"""API 설계도 원본(API_설계서.html)을 만든다. 실행: python API_설계서_만들기.py  다음에  python pdf_만들기.py API_설계서
문서 정보와 확인할 것은 여기서, API 내용은 API_내용_서버.py 와 API_내용_DB와외부.py 에서 고친다.
쪽 나누기: 덩어리마다 실제 높이를 Chrome으로 잰 뒤 한 쪽에 들어가는 만큼 채운다."""
import html, json, pathlib, re, subprocess, tempfile
from API_내용_서버 import USER_API, MAN_API, AGENTS
from API_내용_DB와외부 import DB_API, DB_SIMPLE, DB_SERVER, EXT, FLOWS

here = pathlib.Path(__file__).resolve().parent
TITLE = '인터페이스(API) 설계도'
BASIS = '코드: 2026-12-16 12:21 (커밋 ee4655c)<br>실제 DB 구조: 2026-12-16 12:01 조회<br>공명 기획안 최종본: 2026-12-15 22:07 (main 브랜치)'
HISTORY = [('2026-12-16 15:45', '처음 작성'), ('2026-12-16 18:08', '네이버 로그인은 등록한 아이디만 된다는 내용 추가 (D-03, X-05)'), ('2026-12-16 21:01', '공명 테스팅 담당자의 권한 설명 추가'), ('2026-12-16 21:47', '서버가 부르는 Supabase 목록 추가 (3-4)')]
CHECKS = [  # (끝났는지, 담당, 내용, 고칠 곳)
    (1, '현희', '클래스 신청 DB 규칙을 로그인한 사람만 넣도록 고치기', 'D-06'),
    (1, '승희', 'Cloudflare로 만드는 시안 그림이 실제로 나오나?', 'M-02, X-11'),
    (0, '현희', '제출 직전에 웹이 또 바뀌었는지 한 번 더 보기', '전체'),
    (0, '현희', '제출 전에 이 목록 지우기. 4종을 합칠 때 표지는 한 장만 남기기', '1, 2쪽')]
PAGE_H = 962   # 한 쪽에 넣을 수 있는 높이(px)

e = html.escape
code = lambda s: f'<code>{e(s)}</code>'


def table(head, rows, widths=None, cls=''):
    w = (widths or []) + [None] * (len(head) - len(widths or []))
    th = ''.join(f'<th{f" style=width:{x}%" if x else ""}>{h}</th>' for h, x in zip(head, w))
    return f'<table class="{cls}"><tr>{th}</tr>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</table>'


def url(s):   # 긴 주소는 / 와 ? 앞에서 줄을 바꿀 수 있게
    return '<code class="u">' + re.sub(r'(?<=.)([/?&])', r'<wbr>\1', e(s)) + '</code>'


def method(m):
    return ' '.join(f'<span class="me {x.strip().lower()}">{x.strip()}</span>' for x in m.split(','))


def values(send, get):
    """보내는 값과 받는 값을 한 표에. '-' 하나뿐인 줄은 설명만 적는다."""
    out = '<tr><th style=width:9%>구분</th><th style=width:25%>이름</th><th style=width:10%>종류</th><th style=width:10%>필수</th><th>설명</th></tr>'
    for side, rows in (('보냄', send), ('받음', get)):
        rows = rows or [('-', '-', '-', '없음')]
        for i, (n, t, r, d) in enumerate(rows):
            first = f'<td rowspan="{len(rows)}" class="sd">{side}</td>' if i == 0 else ''
            if (n, t) == ('-', '-'):
                out += f'<tr>{first}<td colspan="4" class="n0">{e(d)}</td></tr>'
            else:
                out += f'<tr>{first}<td><code>{e(n)}</code></td><td>{t}</td><td>{r}</td><td>{e(d)}</td></tr>'
    return f'<table class="v">{out}</table>'


def spec(a):
    no, name, m, path, caller, who, what, send, get, req, res, err = a
    er = ''
    if err:
        rows = [('', x) if c == '200' else (c, x) for c, x in err]
        er = '<div class="vh">오류가 나는 경우</div><div class="er">' + ''.join(f'<p>{f"<b>{c}</b>" if c else ""}<span>{e(x)}</span></p>' for c, x in rows) + '</div>'
    answer = f'<div class="vh">응답 예시</div><pre>{e(res)}</pre>'
    if req and req != '{}':                                   # 왼쪽에 요청, 오른쪽에 응답과 오류
        ex = f'<div class="ex"><div><div class="vh">요청 예시</div><pre>{e(req)}</pre></div><div>{answer}{er}</div></div>'
    else:
        ex = f'<div class="ex"><div>{answer}</div><div>{er}</div></div>'
    return (f'<div class="sp" id="{no}"><h4><span class="no1">{no}</span> {name}<span class="ln">{method(m)} {url(path)}</span></h4>'
            f'<p class="wh">{e(what)}</p><p class="wo"><b>부르는 곳</b> {caller}<b>권한</b> {who}</p>{values(send, get)}{ex}</div>')


def listing(rows, server=True):
    return table(['번호', '기능', 'METHOD', '주소', '부르는 곳', '권한'],
                 [[a[0], a[1], method(a[2]), url(a[3].split('?')[0] if not server else a[3]), a[4], a[5].split(' (')[0]] for a in rows], [7, 23, 11, 24, 14], 'ls')


def simple(rows):
    full = lambda p: p if p.startswith('/') else '/rest/v1/' + p
    return table(['부르는 곳', 'METHOD', '주소', '하는 일'], [[c, m if '가지' in m else method(m), ', '.join(f'<code class="u nb">{full(p)}</code>' for p in ps), w] for c, m, ps, w in rows], [14, 14, 43], 'ls')


def external(rows):
    return table(['번호', '서비스', '부르는 곳', '방식', '주소', '보내는 것', '받는 것', '키 이름'],
                 [[n, s, re.sub(r'([MUD]-\d+)', r'<span class="nb">\1</span>', c.replace('사용자 웹 화면', '사용자 웹')), m if '화면' in m else method(m), '<br>'.join(f'<span class="u2">{e(x)}</span>' for x in (re.split(r' (?=[/:{p])|(?<=,) ', p) if '.' in p else [p])), a, b, '<br>'.join(f'<span class="u2">{x}</span>' for x in k.split(', '))] for n, s, c, m, p, a, b, k in rows],
                 [6, 12, 9, 9, 25, 12, 11], 'xt')


PICTURE = '''<svg viewBox="0 0 661 300" role="img" aria-label="두 웹이 서버, DB, 외부 서비스를 부르는 네 가지 길"><defs><marker id="a" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="#3c474c"/></marker></defs>
<rect x="1" y="85" width="160" height="130" rx="6" fill="#e6f1ef" stroke="#2c7a6f"/><text class="b m" x="81" y="135">두 웹의 화면</text><text class="s m" x="81" y="154">사용자 웹</text><text class="s m" x="81" y="171">운영 매니저 웹</text>
<rect x="270" y="20" width="160" height="76" rx="6" fill="#e6f1ef" stroke="#2c7a6f"/><text class="b m" x="350" y="52">웹마다의 서버</text><text class="s m" x="350" y="71">U, M으로 시작</text>
<rect x="270" y="204" width="160" height="76" rx="6" fill="#fff" stroke="#3c474c"/><text class="b m" x="350" y="236">Supabase</text><text class="s m" x="350" y="255">D로 시작</text>
<rect x="520" y="85" width="140" height="130" rx="6" fill="#f6f1e6" stroke="#a5813a"/><text class="b m" x="590" y="145">외부 서비스</text><text class="s m" x="590" y="164">X로 시작</text>
<g class="d"><path class="l" d="M163 110L268 62"/><path class="l" d="M163 190L268 238"/><path class="l" d="M432 62L518 110"/><path class="l" d="M350 98V202"/></g><g class="d"><path class="l" d="M163 150H518"/></g>
<text class="n1 m" x="205" y="72">①</text><text class="n1 m" x="205" y="236">②</text><text class="n1 m" x="486" y="72">③</text><text class="n1 m" x="228" y="143">④</text></svg>'''

doc = []   # (종류, 장 번호, 제목, HTML). 종류 h = 장이나 묶음의 첫머리(다음 덩어리와 붙여 둔다), b = 본문
chapter = lambda n, t, lead: doc.append(('h', n, t, f'<h2>{n}. {t}</h2><p class="lead">{lead}</p>'))
part = lambda n, t, lead='': doc.append(('h', n, t, f'<h3 class="pt">{n}. {t}</h3>' + (f'<p class="pl">{lead}</p>' if lead else '')))
add = lambda s: doc.append(('b', '', '', s))
sub = lambda t: f'<h3>{t}</h3>'

chapter('1', '개요', '공명의 두 웹이 서버, 데이터베이스, 외부 서비스와 주고받는 약속을 한 문서에 정리한다.')
add(sub('API란') + '<p>API는 프로그램끼리 정보를 주고받는 창구다. 손님이 ‘신청하기’를 누르면 화면이 정해진 주소로 신청 내용을 보내고, 저장됐는지 답을 받는다. 이 문서는 그 주소와, 보내고 받는 값을 설명한다.</p>')
add(sub('문서 범위') + table(['구분', '내용'], [['이 문서에서 다룸', '내부와 외부 연계 목록, 요청과 응답의 값, 오류, 대표 호출 순서'], ['다른 설계도에서 다룸', '전체 구성은 시스템 아키텍처 설계도, 표와 칸의 뜻은 DB 설계도, 화면과 버튼은 화면설계도']], [28]))
add(sub('용어') + table(['용어', '뜻'], [['요청, 응답', '화면이 보내는 것이 요청, 되돌아오는 것이 응답'], ['METHOD', '요청의 종류. GET 받기, POST 새로 저장하거나 일을 맡기기, PATCH 일부 고치기, PUT 바꾸기, DELETE 지우기'],
    ['JSON', '이름과 값을 짝지어 적는 형식. 이 문서의 예시는 대부분 JSON이다'], ['묶음, 목록', '묶음은 { } 안에 여러 값을 담은 것, 목록은 [ ] 안에 같은 모양을 늘어놓은 것'],
    ['상태 코드', '요청이 잘 됐는지 알려 주는 세 자리 숫자. 200번대는 성공, 400번대는 요청이 잘못됨, 500번대는 서버나 외부 서비스의 문제'],
    ['로그인 토큰', '로그인하면 받는 긴 글자. 요청에 붙여 누구인지 알린다'], ['공개 키, 비밀 키', '공개 키는 화면에 보여도 되는 키, 비밀 키는 서버에만 두는 키'], ['UUID', '겹치지 않게 만든 36자리 번호'], ['화면 도구', '외부 회사가 만든 프로그램을 화면에 불러와 쓰는 방식 (SDK)']], [22]))

chapter('2', '연계 구성과 공통 규칙', '화면이 정보를 주고받는 길은 네 가지다.')
add(PICTURE + table(['길', '쓰는 때', '예'], [['① 화면 ↔ 서버', '비밀 키가 필요하거나, 화면의 말을 그대로 믿으면 안 되는 일', '결제 금액 확인, AI 글쓰기, 인스타그램 게시'], ['② 화면 ↔ Supabase', '로그인, 조회, 저장처럼 DB의 접근 규칙으로 지킬 수 있는 일', '클래스 신청, 굿즈 주문, 문의'],
    ['③ 서버 ↔ 외부 서비스', '비밀 키로 외부 서비스에 묻거나 맡기는 일', 'PortOne 결제 조회, Gemini'], ['④ 화면 ↔ 외부 서비스', '외부 회사의 창이나 영상을 화면에 띄우는 일', '결제창, 주소 찾기, 유튜브']], [23, 42]) + '<p class="nt2">서버도 직원인지 확인하거나 주문을 고칠 때 Supabase를 부른다. 그림에서 서버와 Supabase를 잇는 화살표다.</p>')
add(sub('주소의 앞부분') + table(['번호', '앞부분'], [['U-01 ~ U-04', code('https://gongmyeong-web.vercel.app')], ['M-01 ~ M-18', code('https://gongmyeong-manager.vercel.app')], ['D-01 ~ D-22', 'Supabase 프로젝트 주소. U-01이나 M-07로 받는다']], [28]))
add(sub('요청에 붙이는 값') + table(['이름', '어디에', '내용'], [[code('Content-Type'), '내용이 있는 요청', 'application/json. 사진을 올릴 때는 image/jpeg'], [code('Authorization'), '로그인이 필요한 요청', 'Bearer 뒤에 로그인 토큰'], [code('apikey'), 'Supabase 요청', 'Supabase 공개 키'], [code('X-Gongmyeong'), '운영 매니저 웹의 POST', '숫자 1을 넣는다. 다른 사이트에서 몰래 보낸 요청을 막는 데 쓴다']], [24, 27]))
add(sub('누가 부를 수 있나') + table(['권한', '누구'], [['누구나', '로그인하지 않은 손님도 됨'], ['로그인한 손님', '사용자 웹에 가입하고 로그인한 사람. 자기 것만 보고 고칠 수 있음'], ['직원 전체', '총괄 관리자, 운영 매니저, 공명 테스팅 담당자 (웹 화면에는 ‘공명 테스터’로 표시). 공명 테스팅 담당자에게는 웹에서 D-19, D-20과 굿즈 고치기(D-18) 버튼이 보이지 않음(화면에서만 숨김. DB 권한은 운영 매니저와 같음)'], ['총괄 관리자', '직원 계정과 외부 서비스 연결까지 관리하는 사람']], [28]))
add(sub('오류의 모양') + table(['어디서', '모양', '화면에서 하는 일'], [['서버 (U, M)', code('{ "error": "로그인해 주세요." }'), 'error의 글을 그대로 보여 준다'], ['Supabase (D)', code('{ "code": "P0001", "message": "…" }'), 'message의 글을 보여 준다. 로그인이 만료됐으면 새 토큰을 받아 한 번 더 보낸다']], [17, 43]) + '<p class="nt2">모르는 주소는 404, 운영 매니저 웹이 아닌 곳에서 M으로 시작하는 POST를 보내면 403이 된다. 이 두 가지는 아래 명세에 되풀이해 적지 않는다.</p>')

chapter('3', '내부 연계 목록', '공명이 직접 만들었거나 공명의 데이터베이스를 부르는 API다. 자세한 값은 5장에 같은 번호로 있다.')
part('3-1', '사용자 웹 서버', 'Vercel에서 Node.js로 실행한다.'); add(listing(USER_API))
part('3-2', '운영 매니저 웹 서버', 'Vercel에서 Python으로 실행한다. M-17과 M-18은 총괄 관리자 컴퓨터에서 켠 서버에서만 된다.'); add(listing(MAN_API))
part('3-3', 'Supabase: 주요 기능', '로그인은 /auth, 표와 함수는 /rest, 사진은 /storage로 시작한다.'); add(listing(DB_API, False))
part('3-4', 'Supabase: 단순한 받기와 저장', '값이 단순해서 명세를 따로 쓰지 않는다. 칸의 뜻은 DB 설계도의 같은 이름 표에 있다.'); add(simple(DB_SIMPLE))
add(sub('서버가 부르는 Supabase') + '<p class="pl">앞의 표는 화면이 바로 부르는 것이고, 이 표는 웹마다의 서버가 일을 처리하면서 부르는 것이다.</p>' + simple(DB_SERVER))

chapter('4', '외부 연계 목록', '다른 회사의 서비스를 부르는 API다. 비밀 키는 이름만 적었고, 값은 서버에만 있다.')
add(sub('결제, 인증, 로그인, 인스타그램') + external(EXT[:8]) + '<p class="nt2">X-05의 네이버 로그인은 개발 중 상태라서 미리 등록한 아이디만 쓸 수 있다. X-06부터 X-08까지의 주소는 지금 쓰는 ‘통합 로그인’ 방식의 주소다.</p>')
add(sub('AI, 근거 자료, 화면에 불러오는 서비스') + external(EXT[8:]))
add('<p class="nt2">X-12와 X-13은 AI가 쓸 종목과 문양의 근거 자료를 찾을 때 부른다.</p>')

chapter('5', '요청과 응답 명세', '번호마다 보내는 값, 받는 값, 예시, 오류를 적었다. 필수 칸의 O는 반드시 있는 값, -는 없을 수도 있는 값이다. 예시는 모두 꾸며 낸 값이다.')
part('5-1', '사용자 웹 서버')
for a in USER_API: add(spec(a))
part('5-2', '운영 매니저 웹 서버')
for a in MAN_API:
    add(spec(a))
    if a[0] == 'M-01':
        add('<div class="sp"><h4>AI에게 맡기는 일 (M-01의 agent)</h4>' + table(['번호', '맡기는 일', '받는 글'], [[str(n), w, g] for n, w, g in AGENTS], [10, 30], 'v') + '<p class="nt2">5번은 쓰지 않는다. 종목의 근거 자료는 공명 DB, 국가유산청, 위키백과에서 찾는다.</p></div>')
part('5-3', 'Supabase: 손님이 쓰는 기능')
for a in DB_API[:15]: add(spec(a))
part('5-4', 'Supabase: 직원이 쓰는 기능')
for a in DB_API[15:]: add(spec(a))

chapter('6', '대표 호출 순서', '세 가지 주요 기능에서 API를 부르는 순서다.')
for name, steps, note in FLOWS:
    add(sub(name) + table(['순서', 'API', '하는 일'], [[str(i), a, w] for i, (a, w) in enumerate(steps, 1)], [9, 22], 'fl') + f'<p class="nt2">{note}</p>')

# ── 모양 ──
base = (here / '시스템_아키텍처_설계서.html').read_text(encoding='utf8')
css = re.search(r'<style>(.*?)</style>', base, re.S)[1] + '''
h3{margin:0 0 7px}.bk{padding-top:16px}.bk.first,.bk.hd.first{padding-top:0}.pt{font-size:17px;margin:0 0 4px}.pl{font-size:12.5px;color:#3f4a50}.nt2{font-size:12px;margin-top:7px;color:#3f4a50}.lead{margin-bottom:0}
.me{display:inline-block;font-size:10px;font-weight:700;line-height:16px;padding:0 5px;border:1px solid #7f8b90;border-radius:3px}.me.get{background:#e6f1ef;border-color:#2c7a6f}.me.post{background:#f6f1e6;border-color:#a5813a}.me.patch,.me.put{background:#eceaf5;border-color:#6b639c}.me.delete{background:#f7e9e7;border-color:#a9564b}
code.u{font-size:11px;background:none;padding:0;white-space:normal;overflow-wrap:anywhere}.u2{font-family:Consolas,Pretendard,monospace;font-size:8.4px;letter-spacing:-.1px;overflow-wrap:anywhere}.nb,code.u.nb{white-space:nowrap}
.ls{font-size:11.5px;line-height:1.45;table-layout:fixed}.ls th,.ls td{padding:4px 6px}.xt{font-size:10.5px;line-height:1.4;table-layout:fixed}.xt th,.xt td{padding:4px 5px}
.sp{border-top:1.5px solid #1d2327;padding-top:6px}.sp h4{font-size:14px;line-height:1.5;display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}.no1{color:#2c7a6f}.ln{margin-left:auto;font-weight:400}.ln code.u{font-size:11.5px;font-weight:600}.wh{font-size:12px;line-height:1.5}.wo{font-size:11px;color:#3f4a50;margin:1px 0 4px}.wo b{margin-right:5px;color:#1d2327}.wo b:nth-of-type(2){margin-left:16px}
.vh{font-size:11px;font-weight:700;margin:5px 0 2px}.v{font-size:11px;line-height:1.35;table-layout:fixed}.v th,.v td{padding:2px 6px}.v td:first-child{font-weight:400}.v td.sd{font-weight:600;background:#f6f8f8}.v code{background:none;padding:0;font-size:10.5px;font-weight:600;white-space:normal}.v td.n0{color:#3f4a50}
.ex{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ex.one{grid-template-columns:1fr}pre{font-family:Consolas,Pretendard,monospace;font-size:10px;line-height:1.35;background:#f3f5f5;border:1px solid #d5dbdd;border-radius:3px;padding:4px 7px;white-space:pre-wrap;overflow-wrap:anywhere}
.er{font-size:11px;line-height:1.45}.er p{display:flex;gap:7px}.er b{color:#8f3b30;flex:none}svg .n1{font-size:15px;font-weight:700}
#toc .sub{font-size:12.5px;padding:0 0 0 18px;color:#3f4a50}'''
head = (f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>공명 {TITLE}</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"><style>{css}</style></head><body>')

# ── 높이 재기 ──
blocks = ''.join(f'<div class="bk{" hd" if d[0] == "h" else ""}" data-i="{i}">{d[3]}</div>' for i, d in enumerate(doc))
script = '<script>document.fonts.ready.then(()=>{const o=document.createElement("pre");o.id="out";o.textContent=JSON.stringify([...document.querySelectorAll(".bk")].map(b=>b.getBoundingClientRect().height));document.body.appendChild(o)})</script>'
chrome = next(p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe') if pathlib.Path(p).exists())
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    f = pathlib.Path(tmp) / 'm.html'
    f.write_text(head + f'<div style="width:170mm">{blocks}</div>{script}</body></html>', encoding='utf8')
    out = subprocess.run([chrome, '--headless=new', '--disable-gpu', f'--user-data-dir={tmp}/c', '--virtual-time-budget=15000', '--dump-dom', f.as_uri()], capture_output=True, timeout=120).stdout.decode('utf8')
H = json.loads(html.unescape(re.search(r'<pre id="out">(.*?)</pre>', out, re.S)[1]))
assert len(H) == len(doc)

# ── 쪽 나누기 ──
pages, cur, used = [], [], 0
i = 0
while i < len(doc):
    group = [i]
    while doc[group[-1]][0] == 'h' and group[-1] + 1 < len(doc):
        group.append(group[-1] + 1)                       # 제목은 다음 덩어리와 같은 쪽에
    need = sum(H[k] for k in group)
    new = doc[i][0] == 'h' and '-' not in doc[i][1]        # 장은 새 쪽에서 시작
    if cur and (new or used + need > PAGE_H):
        pages.append(cur); cur, used = [], 0
    if need > PAGE_H:
        print('한 쪽보다 긴 덩어리:', doc[group[-1]][3][:80])
    cur += group; used += need
    i = group[-1] + 1
pages.append(cur)

where, body = {}, ''
for n, pg in enumerate(pages, 3):
    ids = [doc[k][1] for k in pg if doc[k][0] == 'h']
    for x in ids: where[x] = n
    sid = next((f' id="s{x}"' for x in ids if '-' not in x), '')
    inner = ''.join(f'<div class="bk{" first" if j == 0 else ""}"{f""" id="p{doc[k][1]}" """ if "-" in doc[k][1] else ""}>{doc[k][3]}</div>' for j, k in enumerate(pg))
    body += f'<section class="p"{sid}><div class="h"><span>공명 프로젝트</span><span>{TITLE}</span></div>{inner}<div class="f">{n}</div></section>\n'

toc = ''.join(f'<li><a{" class=sub" if "-" in d[1] else ""} href="#{"p" if "-" in d[1] else "s"}{d[1]}"><span>{d[1]}. {d[2]}</span><i></i><span>{where[d[1]]}</span></a></li>' for d in doc if d[0] == 'h')
checks = ''.join(f'<tr{" data-done" if d else ""}><td>□</td><td>{w}</td><td>{t}</td><td>{p}</td></tr>' for d, w, t, p in CHECKS)
first = (f'<section class="p" id="toc"><div class="h"><span>공명 프로젝트</span><span>{TITLE}</span></div><h2 style="margin-bottom:3mm">목차</h2><ul class="toc">{toc}</ul>'
         f'<h3>문서 정보</h3>{table(["항목", "내용"], [["대상 시스템", "사용자 웹, 운영 매니저 웹, Supabase, 외부 서비스"], ["작성 기준", BASIS]], [28])}'
         f'<h3>변경 이력</h3>{table(["날짜와 시간", "내용"], HISTORY, [28])}'
         f'<!-- 확인목록 시작: 최종 제출 때 삭제 --><h3>확인할 것 <span style="font-weight:400;font-size:12px">(작업용, 최종 제출 때 삭제)</span></h3><table class="ck"><tr><th style="width:8%">확인</th><th style="width:12%">담당</th><th>내용</th><th style="width:16%">고칠 곳</th></tr>{checks}</table><!-- 확인목록 끝 --><div class="f">2</div></section>\n')
cover = re.search(r'<!-- 공통 표지 시작.*?<!-- 공통 표지 끝 -->', base, re.S)[0].replace('<b>시스템 아키텍처 설계도</b>', f'<b>{TITLE}</b>')
(here / 'API_설계서.html').write_text(head + cover + first + body + '</body></html>', encoding='utf8', newline='\n')
print(f'{len(pages) + 2}쪽, 서버 API {len(USER_API) + len(MAN_API)}개, Supabase {len(DB_API)}개, 외부 {len(EXT)}개', where)
