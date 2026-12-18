"""설계서 대화의 컨텍스트가 10% 찰 때마다 기록을 늘린다. Claude Code의 Stop 훅이 답이 끝날 때마다 실행한다.
- 대화_전체.md: 새로 주고받은 말을 이 도구가 바로 덧붙인다.
- 작업_기록.md: 정리가 필요하니 Claude에게 고치라고 알린다.
설계서 대화와 거기서 포크한 대화에서만 움직인다. 손으로 덧붙이기: python 자동_기록.py 지금"""
import datetime, json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
LOG, STATE = HERE / '대화_전체.md', HERE / '자동_기록_상태.json'
WINDOW = 1_000_000                                  # 컨텍스트 전체 크기(토큰). /autocompact 로 바꾸면 여기도 바꾼다
FIRST = '여기 적혀 있는 4개의 설계서를 작성해야해'      # 설계서 대화를 알아보는 첫 말. 포크에도 그대로 남는다
KST = datetime.timezone(datetime.timedelta(hours=9))


def rows(path):
    for line in open(path, encoding='utf8'):
        try:
            yield json.loads(line)
        except ValueError:                          # 쓰는 중이라 덜 적힌 마지막 줄
            pass


def clean(text):
    text = re.sub(r'<system-reminder>.*?</system-reminder>|<local-command-caveat>.*?</local-command-caveat>'
                  r'|<command-name>.*?</command-name>|<command-message>.*?</command-message>|<command-args>.*?</command-args>'
                  r'|<local-command-stdout>.*?</local-command-stdout>|\[Image: source:[^\]]*\]', '', text, flags=re.S)
    return text.strip()


def speech(data):
    """(시각, 누구, 말). 파일을 읽고 고친 과정은 빼고 말만 고른다."""
    for d in data:
        if d.get('isSidechain') or d.get('isMeta'):
            continue
        who, content = None, None
        att = d.get('attachment') or {}
        if d.get('type') == 'assistant':
            who, content = 'Claude', d['message'].get('content')
        elif d.get('type') == 'user' and (d.get('origin') or {}).get('kind') == 'human':
            who, content = '현희', d['message'].get('content')
        elif att.get('type') == 'queued_command' and (att.get('origin') or {}).get('kind') == 'human':
            who, content = '현희', att.get('prompt')
        if not who or not content:
            continue
        parts = [{'type': 'text', 'text': content}] if isinstance(content, str) else content
        said = [clean(x.get('text', '')) if x.get('type') == 'text' else '[사진을 보냄]' if x.get('type') == 'image' else '' for x in parts]
        said = '\n\n'.join(s for s in said if s)
        if said:
            yield d['timestamp'], who, said


def append(state):
    """등록된 설계서 대화 모두에서 아직 안 적은 말을 시간 순서대로 덧붙인다. 포크에 복사된 같은 말은 한 번만 적는다."""
    seen, new = set(state['적은_말']), {}
    for path in state['대화'].values():
        if pathlib.Path(path['파일']).exists():
            for ts, who, said in speech(rows(path['파일'])):
                if ts > state['기준_시각'] and ts not in seen:
                    new[ts] = (who, said)
    out, last = [], state['마지막_제목']
    for ts, (who, said) in sorted(new.items()):
        at = datetime.datetime.fromisoformat(ts.replace('Z', '+00:00')).astimezone(KST)
        day = f'{at:%Y-%m-%d}'
        if day != last[0]:
            out.append(f'# {day}')
            last = [day, '']
        if who == '현희' or who != last[1]:          # Claude가 이어 말한 것은 한 제목 아래 모은다
            out.append(f'## {at:%H:%M} {who}')
            last = [day, who]
        out.append(said)
    if out:
        old = LOG.read_text(encoding='utf8').rstrip('\n')
        LOG.write_text(old + '\n\n' + '\n\n'.join(out) + '\n', encoding='utf8', newline='\n')
    state['적은_말'], state['마지막_제목'] = sorted(seen | set(new)), last
    return len(new)


def save(state):
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')


def main():
    state = json.loads(STATE.read_text(encoding='utf8'))
    if sys.argv[1:] == ['지금']:
        n = append(state)
        save(state)
        return print(f'{n}개를 덧붙였어요.')
    hook = json.loads(sys.stdin.buffer.read().decode('utf8'))
    sid, path = hook['session_id'], hook['transcript_path']
    data = list(rows(path))
    if sid not in state['대화']:
        first = next((s for _, who, s in speech(data) if who == '현희'), '')
        if FIRST not in first:
            return                                  # 다른 일을 하는 대화
    used = next((d['message']['usage'] for d in reversed(data) if d.get('type') == 'assistant' and not d.get('isSidechain')
                 and (d['message'].get('usage') or {}).get('cache_read_input_tokens') is not None
                 and sum(d['message']['usage'].get(k) or 0 for k in ('input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens'))), None)
    if not used:
        return
    pct = 100 * sum(used.get(k) or 0 for k in ('input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens')) / WINDOW
    step = int(pct // 10) * 10
    me = state['대화'].setdefault(sid, {'파일': path, '기록한_단계': step})
    crossed = step > me['기록한_단계']
    me.update({'파일': path, '기록한_단계': step, '지금': f'{pct:.1f}%', '확인한_시각': f'{datetime.datetime.now():%Y-%m-%d %H:%M:%S}'})
    n = append(state) if crossed else 0
    save(state)
    if crossed:
        print(json.dumps({'decision': 'block', 'reason': (
            f'[자동 기록] 컨텍스트가 {step}%를 넘었다(지금 {pct:.0f}%). 대화_전체.md에는 새 말 {n}개를 이미 덧붙였으니 건드리지 않는다. '
            '설계서/기록/작업_기록.md를 읽고, 마지막 정리 뒤에 달라진 것만 고친다: 마지막 정리 시각, 지금 상태, 정한 것과 이유, '
            '바뀐 과정, 확인할 것, 다음에 할 일. 다른 파일은 고치지 않고 새 작업도 시작하지 않는다. '
            f'끝나면 "기록을 업데이트했어요 ({step}%)"라고 한 줄로 알리고, 방금 답에서 현희에게 물은 것이 있으면 그 질문만 다시 적는다.')}))


if __name__ == '__main__':
    main()
