"""운영 매니저 웹 로컬 서버. 이 컴퓨터(127.0.0.1)에서만 열린다.

화면(index.html)을 보여 주고, 에이전트 호출을 받아 AI 에 전달한다.
- claude : 이 컴퓨터에 로그인된 Claude Code 명령 (내 계정)
- gpt    : 이 컴퓨터에 로그인된 Codex 명령 (내 ChatGPT 계정)
- free   : 무료 API (Gemini). .env 의 GEMINI_API_KEY 가 있을 때만
실패해도 다른 AI 로 몰래 바꾸지 않는다.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(ROOT / 'agents'))
import prompts  # noqa: E402

PORT = 5173
MAX_BODY = 200_000
# 로그인 항목(LaunchAgent)으로 켜면 PATH 가 짧아서 명령 위치를 더해 준다.
EXTRA_PATH = [str(Path.home() / '.local/bin'), '/opt/homebrew/bin', '/usr/local/bin']
# AI 명령에는 이 환경변수만 넘긴다(.env 의 키는 넘기지 않는다).
KEEP_ENV = ('HOME', 'USER', 'LOGNAME', 'SHELL', 'TERM', 'LANG', 'LC_ALL', 'TMPDIR',
            'CLAUDE_CONFIG_DIR', 'CODEX_HOME', 'HTTPS_PROXY', 'HTTP_PROXY', 'NO_PROXY')
LABEL = {'claude': 'Claude (내 계정)', 'gpt': 'GPT (내 계정)', 'free': '무료 API (Gemini)'}
GATE = threading.BoundedSemaphore(1)   # 한 번에 한 호출
PHONE = re.compile(r'01[016789][-. ]?\d{3,4}[-. ]?\d{4}')
EMAIL = re.compile(r'[\w.+-]+@[\w-]+(\.[\w-]+)+')


class AIError(Exception):
    """화면에 그대로 보여 줄 수 있는 실패 이유."""


def load_env():
    """app/manager/.env 와 저장소 맨 위 .env 를 읽는다. 값은 화면으로 보내지 않는다."""
    values = {}
    for path in (ROOT / '.env', HERE / '.env'):
        if path.is_file():
            for line in path.read_text(encoding='utf-8').splitlines():
                key, sep, value = line.strip().partition('=')
                if sep and not key.startswith('#'):
                    values[key.strip()] = value.strip().strip('"\'')
    return values


def search_path():
    return os.pathsep.join(EXTRA_PATH + [os.environ.get('PATH', '/usr/bin:/bin')])


def command(name):
    return shutil.which(name, path=search_path())


def providers():
    ready = {'claude': bool(command('claude')), 'gpt': bool(command('codex')),
             'free': bool(load_env().get('GEMINI_API_KEY'))}
    return [{'id': k, 'label': LABEL[k], 'ready': ready[k]} for k in LABEL]


def redact(value):
    """전화번호·이메일은 AI 로 보내기 전에 가린다."""
    if isinstance(value, str):
        return EMAIL.sub('[이메일]', PHONE.sub('[전화번호]', value))
    if isinstance(value, list):
        return [redact(v) for v in value]
    if isinstance(value, dict):
        return {k: redact(v) for k, v in value.items()}
    return value


def cli_env():
    env = {k: v for k, v in os.environ.items() if k in KEEP_ENV}
    env['PATH'] = search_path()
    return env


def run(args, text, cwd, timeout=240):
    try:
        done = subprocess.run(args, input=text, cwd=cwd, env=cli_env(), capture_output=True,
                              text=True, encoding='utf-8', timeout=timeout)
    except subprocess.TimeoutExpired:
        raise AIError('AI 답이 너무 오래 걸려 멈췄어요. 다시 해 주세요.')
    except OSError:
        raise AIError('AI 명령을 실행하지 못했어요.')
    if done.returncode:
        sys.stderr.write('[ai] exit %d: %s\n' % (done.returncode, (done.stderr or done.stdout)[-600:]))
    return done


def ask_claude(system, user, schema, tier):
    env = load_env()
    model = env.get('CLAUDE_MODEL_HIGH', 'sonnet') if tier == 'high' else env.get('CLAUDE_MODEL_LIGHT', 'haiku')
    args = [command('claude'), '-p', '--model', model, '--tools', '', '--strict-mcp-config',
            '--setting-sources', '', '--disable-slash-commands', '--no-session-persistence',
            '--output-format', 'json', '--system-prompt', system,
            '--json-schema', json.dumps(schema, ensure_ascii=False)]
    with tempfile.TemporaryDirectory() as tmp:
        done = run(args, user, tmp)
    try:
        out = json.loads(done.stdout)['structured_output']
    except (ValueError, KeyError, TypeError):
        out = None
    if not isinstance(out, dict):
        raise AIError('Claude 에서 답을 받지 못했어요. 터미널에서 claude 로그인과 사용 한도를 확인해 주세요.')
    return out


def ask_gpt(system, user, schema, tier):
    with tempfile.TemporaryDirectory() as tmp:
        schema_file, out_file = os.path.join(tmp, 'schema.json'), os.path.join(tmp, 'out.json')
        Path(schema_file).write_text(json.dumps(schema), encoding='utf-8')
        args = [command('codex'), 'exec', '--skip-git-repo-check', '--ephemeral', '--sandbox', 'read-only',
                '--output-schema', schema_file, '--output-last-message', out_file, '-']
        run(args, system + '\n\n[입력]\n' + user, tmp)
        try:
            out = json.loads(Path(out_file).read_text(encoding='utf-8'))
        except (OSError, ValueError):
            raise AIError('GPT 에서 답을 받지 못했어요. 터미널에서 codex 로그인과 사용 한도를 확인해 주세요.')
    return out


def ask_free(system, user, schema, tier):
    env = load_env()
    key = env.get('GEMINI_API_KEY')
    model = env.get('GEMINI_MODEL') or 'gemini-flash-latest'
    body = {'systemInstruction': {'parts': [{'text': system + '\n\n[답 형식 JSON Schema]\n' + json.dumps(schema, ensure_ascii=False)}]},
            'contents': [{'role': 'user', 'parts': [{'text': user}]}],
            'generationConfig': {'responseMimeType': 'application/json'}}
    req = urllib.request.Request(
        'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent' % model,
        data=json.dumps(body).encode('utf-8'),
        headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    try:
        with urllib.request.urlopen(req, timeout=120) as res:
            data = json.load(res)
        text = ''.join(p.get('text', '') for p in data['candidates'][0]['content']['parts'])
        return json.loads(text)
    except urllib.error.HTTPError as e:
        sys.stderr.write('[ai] gemini http %d\n' % e.code)
        if e.code == 429:
            raise AIError('무료 API 의 사용 한도를 넘었어요. 잠시 뒤에 다시 해 주세요.')
        raise AIError('무료 API 가 요청을 거절했어요 (%d). .env 의 키와 모델 이름을 확인해 주세요.' % e.code)
    except (urllib.error.URLError, OSError):
        raise AIError('무료 API 에 연결하지 못했어요. 인터넷을 확인해 주세요.')
    except (ValueError, KeyError, IndexError, TypeError):
        raise AIError('무료 API 의 답을 읽지 못했어요. 다시 해 주세요.')


ASK = {'claude': ask_claude, 'gpt': ask_gpt, 'free': ask_free}


def check(value, schema):
    """받은 답이 약속한 형식인지 확인한다."""
    kind = schema['type']
    if kind == 'object':
        if not isinstance(value, dict):
            raise AIError('AI 답의 형식이 달라요. 다시 해 주세요.')
        return {k: check(value.get(k), s) for k, s in schema['properties'].items()}
    if kind == 'array':
        if not isinstance(value, list):
            raise AIError('AI 답의 형식이 달라요. 다시 해 주세요.')
        return [check(v, schema['items']) for v in value[:20]]
    if kind == 'integer':
        if not isinstance(value, int):
            raise AIError('AI 답의 형식이 달라요. 다시 해 주세요.')
        return value
    if not isinstance(value, str) or ('enum' in schema and value not in schema['enum']):
        raise AIError('AI 답의 형식이 달라요. 다시 해 주세요.')
    return value[:2000]


def call_agent(provider, agent, data):
    spec = prompts.AGENTS.get(agent)
    if spec is None or provider not in ASK:
        raise AIError('요청이 올바르지 않아요.')
    if not any(p['id'] == provider and p['ready'] for p in providers()):
        raise AIError('%s 가 아직 연결되지 않았어요.' % LABEL[provider])
    system = prompts.COMMON + '\n\n' + spec['task']
    user = json.dumps(redact(data), ensure_ascii=False)
    if not GATE.acquire(timeout=1):
        raise AIError('다른 만들기가 진행 중이에요. 끝난 뒤에 다시 해 주세요.')
    try:
        return check(ASK[provider](system, user, spec['schema'], spec['tier']), spec['schema'])
    finally:
        GATE.release()


class Handler(BaseHTTPRequestHandler):
    server_version = 'gongmyeong'

    def log_message(self, fmt, *args):
        sys.stderr.write('%s %s\n' % (self.log_date_time_string(), fmt % args))

    def reply(self, status, body, kind='application/json; charset=utf-8'):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def local_host(self):
        # 다른 주소 이름으로 이 컴퓨터를 가리키는 요청(DNS 바꿔치기)을 막는다.
        port = self.server.server_port
        return self.headers.get('Host') in ('localhost:%d' % port, '127.0.0.1:%d' % port)

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        if not self.local_host():
            return self.reply(403, {'error': '이 컴퓨터에서만 열 수 있어요.'})
        path = self.path.split('?')[0]
        if path in ('/', '/index.html'):   # 이 파일 말고는 내주지 않는다 (.env, 소스)
            return self.reply(200, (HERE / 'index.html').read_bytes(), 'text/html; charset=utf-8')
        if path == '/api/providers':
            return self.reply(200, {'providers': providers()})
        return self.reply(404, {'error': '없는 주소예요.'})

    def do_POST(self):
        # 다른 웹사이트가 내 구독을 쓰지 못하게, 이 화면이 보낸 요청만 받는다.
        origin = self.headers.get('Origin')
        if (not self.local_host() or self.headers.get('X-Gongmyeong') != '1'
                or not (self.headers.get('Content-Type') or '').startswith('application/json')
                or (origin and origin != 'http://' + self.headers.get('Host'))):
            return self.reply(403, {'error': '허용되지 않은 요청이에요.'})
        if self.path != '/api/agent':
            return self.reply(404, {'error': '없는 주소예요.'})
        try:
            size = int(self.headers.get('Content-Length') or 0)
            if not 0 < size <= MAX_BODY:
                raise ValueError
            body = json.loads(self.rfile.read(size))
            provider, agent, data = body['provider'], int(body['agent']), body['data']
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {'error': '요청이 올바르지 않아요.'})
        try:
            return self.reply(200, {'result': call_agent(provider, agent, data)})
        except AIError as e:
            return self.reply(502, {'error': str(e)})


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    server = ThreadingHTTPServer(('127.0.0.1', port), Handler)
    print('http://localhost:%d' % port, flush=True)
    server.serve_forever()


if __name__ == '__main__':
    main()
