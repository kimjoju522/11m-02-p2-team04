"""DB_구조.json(실제 DB)과 DB_설명.py(사람이 쓴 뜻)로 DB_설계서.html 을 만든다.
사용법: python DB_설계서_만들기.py  →  이어서 python pdf_만들기.py DB_설계서
고칠 때는 HTML 말고 DB_설명.py 나 이 파일을 고친다. DB가 바뀌면 DB_구조.json 을 새로 받는다."""
import html, json, pathlib, re, subprocess, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from DB_설명 import *

here = pathlib.Path(__file__).resolve().parent
D = json.loads((here / 'DB_구조.json').read_text(encoding='utf8'))
arch = (here / '시스템_아키텍처_설계서.html').read_text(encoding='utf8')
NAME = 'DB 설계도'
e = html.escape

# ── 작업 정보 (바뀌면 여기만 고친다) ──
BASIS = '실제 DB 구조: 2026-12-16 12:01 조회, 클래스 신청 규칙은 2026-12-16 17:56 반영<br>코드: 2026-12-16 12:21 (커밋 ee4655c)<br>공명 기획안 최종본: 2026-12-15 22:07 (main 브랜치)'
HISTORY = [('2026-12-16 12:28', '처음 작성'), ('2026-12-16 14:13', '옛 표 6개의 데이터를 비운 결과 반영 (24쪽)'), ('2026-12-16 15:30', '작성 기준과 확인할 것의 담당 고침 (2쪽)'), ('2026-12-16 17:56', '클래스 신청을 로그인한 손님만 넣도록 바꾼 규칙 반영 (22쪽)'), ('2026-12-16 21:47', '점검 결과 반영: 결과 공유 기록, 직원 역할 함수, 울림이 대화 권한 (4, 17, 22, 23쪽)')]
CHECKS = [   # 끝남, 담당, 내용, 고칠 곳
    (1, '현희', 'DB 정리표를 실제 DB에 맞게 고치기. 정리표에는 접근 규칙이 꺼진 표가 7개로 적혀 있지만 실제로는 모두 켜져 있다', '{s5}'),
    (1, '현희', '클래스 신청 규칙을 로그인한 사람만 넣도록 고치기', '{s5}'),
    (0, '현희', 'DB가 바뀌면 구조를 다시 조회해 비교하기', '전체'),
    (0, '현희', '제출 전에 이 목록 지우기. 4종을 합칠 때 표지는 한 장만 남기기', '1, 2쪽'),
]

# ── 실제 구조 정리 ──
cols = {}
for c in D['columns']:
    cols.setdefault(c['t'], []).append(c)
pk, uq, fk = {}, {}, {}
for k in D['keys']:
    names = lambda s: [x.strip() for x in s.split(',')]
    if k['type'] == 'p':
        pk[k['t']] = names(re.search(r'\((.*?)\)', k['rule'])[1])
    elif k['type'] == 'u':
        uq.setdefault(k['t'], []).append(names(re.search(r'\((.*?)\)', k['rule'])[1]))
    elif k['type'] == 'f':
        m = re.match(r'FOREIGN KEY \((\w+)\) REFERENCES ([\w.]+)\((\w+)\)(?: ON DELETE (.*))?', k['rule'])
        fk.setdefault(k['t'], []).append((m[1], m[2], m[4] or ''))
# 글자 수 제한은 설명에 없으면 DB 규칙에서 가져와 붙인다
for k in D['keys']:
    if k['type'] == 'c' and k['t'] in T:
        for c, v in re.findall(r'length\((\w+)\) <= (\d+)', k['rule']):
            x = T[k['t']][3]
            if v not in x[c].replace(',', ''): x[c] += f'. {int(v):,}자까지'
real = [t['t'] for t in D['tables'] if t['kind'] == 'r']
used = [t for _, g in GROUPS for t in g]
unused = [t for _, g in UNUSED for t, _ in g]
assert sorted(used + unused) == sorted(real), set(real) ^ set(used + unused)
for t in used:
    assert [c['c'] for c in cols[t]] and {c['c'] for c in cols[t]} == set(T[t][3]), (t, {c['c'] for c in cols[t]} ^ set(T[t][3]))
assert all(t['rls'] for t in D['tables'] if t['kind'] == 'r')
assert sorted(x for r in ACCESS for x in r[0].split(', ')) == sorted(used)

TYPE = {'timestamp with time zone': 'timestamptz'}
def default(c, t):
    d = c['def']
    if d is None:
        return '자동 번호' if c['type'] == 'bigint' and c['c'] == 'id' else ''
    for pat, out in ((r'gen_random_uuid', '자동 생성'), (r'^now\(\)', '현재 시각'), (r'^auth\.uid\(\)', '로그인한 사람'), (r"^''::", '빈 글'), (r"^'\[\]'", '빈 목록'), (r"^'\{\}'::jsonb", '빈 값'), (r"^'\{\}'", '빈 목록')):
        if re.search(pat, d):
            return out
    return re.sub(r"^'(.*)'::\w+$", r'\1', d)
def keys(t, c):
    out = []
    if c in pk[t]: out.append('PK')
    if any(f[0] == c for f in fk.get(t, [])): out.append('FK')
    if any(c in u for u in uq.get(t, [])): out.append('UK')
    return ', '.join(out)
def many(t, c):   # 부모 한 줄에 자식이 하나뿐인가
    return not (pk[t] == [c] or [c] in uq.get(t, []))

HEAD = f'<div class="h"><span>공명 프로젝트</span><span>{NAME}</span></div>'
def table(head, rows, widths=None, cls=''):
    w = widths or [None] * len(head)
    return f'<table class="{cls}"><tr>' + ''.join(f'<th{f" style=width:{x}%" if x else ""}>{h}</th>' for h, x in zip(head, w)) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</table>'
code = lambda s: f'<code>{e(s)}</code>'
codes = lambda s: ', '.join(code(x) for x in s.split(', '))

# ── ERD 그리기 ──
TT = lambda t: {'auth.users': '회원 계정'}.get(t) or (T[t][0] if t in T else t)
def box(x, y, t, fields, w=176):
    h = 40 + 17 * len(fields) + (6 if fields else 0)
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="#fff" stroke="#3c474c"/><path d="M{x+4} {y}h{w-8}a4 4 0 0 1 4 4v34h-{w}v-34a4 4 0 0 1 4-4z" fill="{"#f3f5f5" if t == "auth.users" else "#e6f1ef"}" stroke="#3c474c"/><text class="b m" x="{x+w/2}" y="{y+17}">{TT(t)}</text><text class="s m" x="{x+w/2}" y="{y+32}">{t}</text>'
    for i, f in enumerate(fields):
        k = 'PK' if t == 'auth.users' else keys(t, f).replace(', ', ' ').replace(' UK', '') .replace('UK', '')
        s += f'<text class="k" x="{x+8}" y="{y+57+17*i}">{k}</text><text class="s" x="{x+44}" y="{y+57+17*i}">{f}</text>'
    return s
def line(pts, n=True):   # 부모 쪽에서 자식 쪽으로
    d = 'M' + ' L'.join(f'{a} {b}' for a, b in pts)
    return f'<path class="r" d="{d}" marker-start="url(#one)" marker-end="url(#{"many" if n else "one2"})"/>'
DEFS = '''<defs><marker id="one" viewBox="0 0 14 14" refX="0" refY="7" markerWidth="14" markerHeight="14" orient="auto" markerUnits="userSpaceOnUse"><path d="M8 1V13" stroke="#1d2327" stroke-width="1.5"/></marker>
<marker id="one2" viewBox="0 0 14 14" refX="14" refY="7" markerWidth="14" markerHeight="14" orient="auto" markerUnits="userSpaceOnUse"><path d="M6 1V13" stroke="#1d2327" stroke-width="1.5"/></marker>
<marker id="many" viewBox="0 0 14 14" refX="14" refY="7" markerWidth="14" markerHeight="14" orient="auto" markerUnits="userSpaceOnUse"><path d="M14 1L3 7L14 13" stroke="#1d2327" stroke-width="1.4" fill="none"/></marker></defs>'''
def legend(y):
    return f'<path class="r" d="M1 {y}H50" marker-start="url(#one)" marker-end="url(#many)"/><text class="s" x="60" y="{y+4}">1:N (하나에 여러 개)</text><path class="r" d="M200 {y}H249" marker-start="url(#one)" marker-end="url(#one2)"/><text class="s" x="259" y="{y+4}">1:1 (하나에 하나)</text><rect x="385" y="{y-7}" width="13" height="13" fill="#f3f5f5" stroke="#3c474c"/><text class="s" x="405" y="{y+4}">로그인 서비스(Supabase Auth)가 관리하는 표</text>'
svg = lambda h, label, body: f'<svg viewBox="0 0 661 {h}" role="img" aria-label="{label}">{DEFS}{body}{legend(h-12)}</svg>'

LX, CX, RX = 1, 242, 484
erd1 = svg(826, '원데이 클래스와 굿즈를 중심으로 본 핵심 ERD',
    line([(CX, 60), (LX + 88, 60), (LX + 88, 160)]) + line([(CX + 176, 60), (RX + 88, 60), (RX + 88, 160)]) + line([(330, 137), (330, 210)])
    + line([(LX + 88, 342), (LX + 88, 400)]) + line([(LX + 88, 582), (LX + 88, 640)], False) + line([(RX + 88, 342), (RX + 88, 400)]) + line([(RX + 88, 599), (RX + 88, 640)])
    + line([(330, 420), (330, 324)]) + line([(CX, 450), (LX + 176, 450)]) + line([(CX + 176, 450), (RX, 450)])
    + line([(CX + 40, 483), (CX + 40, 690), (LX + 176, 690)]) + line([(CX + 136, 483), (CX + 136, 690), (RX, 690)])
    + box(CX, 40, 'heritage_items', ['id', 'name', 'holder_name']) + box(LX, 160, 'classes', ['id', 'item_id', 'title', 'starts_at', 'place', 'price', 'capacity', 'status']) + box(RX, 160, 'products', ['id', 'item_id', 'title', 'price', 'stock', 'is_sample', 'options', 'status'])
    + box(CX, 210, 'class_alerts', ['id', 'item_id', 'user_id', 'created_at']) + box(CX, 420, 'auth.users', ['id'])
    + box(LX, 400, 'applications', ['id', 'class_id', 'user_id', 'name', 'phone', 'people', 'status', 'created_at']) + box(RX, 400, 'orders', ['id', 'product_id', 'user_id', 'qty', 'amount', 'address', 'status', 'payment_ref', 'paid_at'])
    + box(LX, 640, 'reviews', ['id', 'application_id', 'user_id', 'body']) + box(RX, 640, 'inquiries', ['id', 'user_id', 'order_id', 'category', 'body', 'answer']))

def hub(root, kids, y0, rows):   # 왼쪽 부모 하나, 오른쪽 자식 여럿(두 줄로)
    w, hs = 205, [40 + 17 * len(f) + 6 for _, f in kids]
    X = [215, 455]; out, ys = '', [y0, y0]
    place = []
    for i, ((t, f), h) in enumerate(zip(kids, hs)):
        c = i % 2; place.append((c, ys[c], h)); ys[c] += h + 20
    mid = y0 + 60; H = max(ys) - 20 - y0
    ry = y0 + (H - 63) / 2
    for (t, f), (c, y, h) in zip(kids, place):
        col = next(a for a, p, _ in fk[t] if p == root)
        n = many(t, col); yy = y + 20
        lane = 196 if c == 0 else 438
        out += f'<path class="r" d="M{X[c]-19 if c==0 else lane} {yy}H{X[c]}" marker-end="url(#{"many" if n else "one2"})"/>' + box(X[c], y, t, f, w)
    for c in (0, 1):
        yy = [y + 20 for cc, y, h in place if cc == c]
    L = [y + 20 for c, y, h in place if c == 0]; R = [y + 20 for c, y, h in place if c == 1]
    top = y0 - 14
    out += f'<path class="r" d="M196 {top}V{max(max(L), ry+20)}"/><path class="r" d="M196 {top}H438V{max(R)}"/><path class="r" d="M162 {ry+20}H196" marker-start="url(#one)"/>'
    return out + box(1, ry, root, ['id'] if root == 'auth.users' else ['id', 'name'], 161), y0 + H
b2, h2 = hub('auth.users', [('profiles', ['user_id', 'nickname', 'phone', 'address']), ('staff', ['user_id', 'name', 'role']), ('adult_verifications', ['user_id', 'verification_id', 'verified_at']), ('activity_log', ['id', 'user_id', 'kind', 'summary']), ('ulimi_messages', ['id', 'user_id', 'thread_id', 'text'])], 20, 0)
b3, h3 = hub('heritage_items', [('heritage_steps', ['item_id', 'step_no', 'easy_title']), ('quiz_types', ['id', 'modifier', 'description']), ('quiz_logs', ['id', 'result_type', 'created_at']), ('share_logs', ['id', 'item_id', 'kind']), ('oneday_costs', ['id', 'item_id', 'name', 'amount']), ('ref_benchmarks', ['id', 'item_id', 'price_min', 'capacity'])], 20, 0)
fig = lambda body, h, label: f'<svg viewBox="0 0 661 {h+4}" role="img" aria-label="{label}">{DEFS}{body}</svg>'
erd2 = fig(b2, h2, '회원 계정과 이어진 표의 ERD'); erd3 = fig(b3, h3, '무형유산 종목과 이어진 표의 ERD')
leg = f'<svg viewBox="0 0 661 24">{DEFS}{legend(12)}</svg>'

# ── 본문 ──
counts = (len(real), len(used), len(unused))
DEL = {'CASCADE': '함께 지워짐', 'SET NULL': '연결만 빈 값이 됨', '': '지울 수 없음'}
rel = [(t, *f) for t in used for f in fk.get(t, [])]
who = {'auth.users': 0, 'heritage_items': 1}
rel.sort(key=lambda r: who.get(r[2], 2))
rel_rows = [(f'{TT(p)} {code(p)}' if p in T or p == 'auth.users' else f'{code(p)} (안 쓰는 표)', f'{TT(t)} {code(t + "." + c)}', '1:N' if many(t, c) else '1:1', DEL[d]) for t, c, p, d in rel]

S1 = f'''<p class="lead">공명의 두 웹이 함께 쓰는 데이터베이스의 구조를 정리한다.</p><h3>시스템 소개</h3><p>공명은 대구 무형유산을 원데이 클래스와 굿즈로 2030에게 알리는 웹 서비스다. 사용자 웹과 운영 매니저 웹은 Supabase의 데이터베이스(Postgres) 하나를 함께 쓴다. 그래서 직원이 올린 클래스가 손님에게 바로 보이고, 손님의 신청과 주문이 직원에게 바로 보인다.</p>
<h3>문서 범위</h3>''' + table(['구분', '내용'], [('이 문서에서 다룸', '표의 구성, 표끼리의 관계(ERD), 테이블 정의서, 접근 권한, DB가 자동으로 하는 일'), ('다른 설계도에서 다룸', '서버와 외부 서비스는 시스템 아키텍처 설계도, 요청과 응답 형식은 API 설계도, 화면 동작은 화면설계도')], [28, None]) + '<h3>용어</h3>' + table(['용어', '뜻'], [
    ('테이블(표)', '같은 종류의 데이터를 모아 둔 곳. 예: 굿즈 주문 표'), ('컬럼(칸)', '표에 저장하는 항목. 예: 주문 수량'), ('PK (기본 키)', '한 줄을 다른 줄과 구분하는 값. 같은 값이 두 번 나올 수 없음'), ('FK (외래 키)', '다른 표의 줄을 가리키는 값. 예: 주문이 어느 굿즈인지'), ('UK (고유 키)', 'PK는 아니지만 같은 값을 두 번 넣을 수 없는 칸'),
    ('1:N, 1:1', '한 줄에 여러 줄이 이어지면 1:N, 한 줄만 이어지면 1:1'), ('ERD', '표와 표의 관계를 그린 그림'), ('RLS (접근 규칙)', '사람마다 읽고 쓸 수 있는 줄을 DB가 제한하는 규칙'), ('트리거', '주문이 들어오는 것처럼 정해진 일이 생기면 DB가 스스로 하는 처리')], [28, None], 'sm') + '<h3>데이터 타입</h3>' + table(['타입', '담는 값'], [
    ('text', '글자'), ('integer, bigint, numeric', '숫자. bigint는 큰 수, numeric은 소수점이 있는 수'), ('boolean', '예 또는 아니오(true, false)'), ('timestamptz, date', '날짜와 시간, 날짜'), ('uuid', '겹치지 않게 자동으로 만드는 긴 구분값'), ('jsonb', '여러 항목을 묶은 값. 예: 자주 묻는 질문과 답'), ('text[]', '글자 여러 개의 목록')], [28, None], 'sm')
S2 = f'<p class="lead" style="margin-bottom:10px">표는 모두 {counts[0]}개이고, 두 웹이 {counts[1]}개를 쓴다. 나머지 {counts[2]}개는 {{s7}}에 따로 정리했다.</p>' + '<table class="sm grp"><tr><th style="width:11%">묶음</th><th style="width:36%">표</th><th style="width:15%">쓰는 웹</th><th>저장하는 것</th></tr>' + ''.join('<tr>' + (f'<td rowspan="{len(ts)}">{g}</td>' if i == 0 else '') + f'<td>{T[t][0]} {code(t)}</td><td>{T[t][2]}</td><td>{SHORT[t]}</td></tr>' for g, ts in GROUPS for i, t in enumerate(ts)) + '</table>'
S2b = '<h3>이미지 보관함</h3><p style="margin-bottom:8px">이미지 파일은 표가 아니라 Supabase Storage에 두고, 표에는 파일 위치만 저장한다.</p>' + table(['보관함', '공개 여부', '담는 것'], [(code('media'), '누구나 볼 수 있음', '굿즈, 클래스, 카드뉴스 이미지. 한 장에 5MB까지, jpg·png·webp만 가능'), (code('sns-temp'), '볼 수 없음', '인스타그램에 올릴 이미지를 잠시 두는 곳. 올린 뒤에 지움')], [18, 22, None], 'sm')
S3a = '<p class="lead" style="margin-bottom:8px">종목에서 클래스와 굿즈로, 다시 신청과 주문으로 이어진다. 그림에는 주요 칸만 적었다.</p><h3 style="margin-top:0">핵심 ERD: 원데이 클래스와 굿즈</h3>' + erd1.replace('0 0 661 826', '0 36 661 790')
alone = ['quiz_questions', 'manager_items', 'page_templates', 'sns_account', 'ref_cases', 'policies']
assert all(t not in fk for t in alone)
S3b = '<h3 style="margin-top:0">회원 계정과 이어진 표</h3>' + erd2 + '<h3>무형유산 종목과 이어진 표</h3>' + erd3 + '<div style="margin-top:10px">' + leg + '</div><h3>다른 표와 이어지지 않은 표</h3><p>' + ', '.join(f'{T[t][0]} {code(t)}' for t in alone) + '. 모두 혼자 쓰인다. 게시한 홍보물 ' + code('contents') + '은 옛 표 ' + code('requests') + '하고만 이어져 있고, 이 연결은 지금 쓰지 않는다.</p>'
S3c_head, S3c_rows = ['기준이 되는 표', '이어진 표와 칸', '관계', '기준 줄을 지우면'], rel_rows

# 설명 속 영어 값(예: draft 초안)을 눈에 띄게
mark = lambda s: re.sub(r'(?<![\w:(/.-])([a-z][a-z_]+)(?= [가-힣0-9A-Z])', r'<em>\1</em>', s)
def dt(t):
    n, purpose, web, desc = T[t]
    rows = [(code(c['c']), TYPE.get(c['type'], c['type']), 'O' if c['req'] else '', keys(t, c['c']), e(default(c, t)), mark(e(desc[c['c']]))) for c in cols[t]]
    return dict(t=t, title=f'{n} {code(t)}', web=f'<span class="web">쓰는 곳: {web}</span>', p=purpose, rows=rows)
DH, DW = ['컬럼', '타입', '필수', '키', '기본값', '설명'], [28.5, 13.5, 6, 8.5, 13, None]

S5 = '<p class="lead">' + f'표 {counts[0]}개 모두 접근 규칙(RLS)을 켰다. 규칙에 없는 일은 DB가 막는다.</p>' + table(['표', '로그인하지 않은 손님', '로그인한 손님', '직원'], [(codes(a), b, c, d) for a, b, c, d in ACCESS], [27, 20, 25, None], 'sm') + '<p style="margin-top:8px;font-size:12px">‘-’는 할 수 없다는 뜻이다. 직원은 총괄 관리자, 운영 매니저, 공명 테스팅 담당자이고, 손님으로서 할 수 있는 일도 할 수 있다. 서버 함수는 비밀 키로 이 규칙을 거치지 않고 결제, 성인 인증, 인스타그램 정보를 저장한다.</p>'
S6 = '<p class="lead">금액, 재고, 정원처럼 틀리면 안 되는 일은 화면이 아니라 DB가 처리한다.</p><h3>자동 처리 (트리거)</h3>' + table(['언제', '하는 일', '이유', '이름'], [(a, b, c, codes(d)) for a, b, c, d in AUTO], [23, 31, 26, None], 'sm') + '<h3>웹이 부르는 함수</h3>' + table(['함수', '부르는 웹', '하는 일'], [(code(a), b, c) for a, b, c in FUNCS], [25, 18, None], 'sm')
rows_n = {t['t']: int(t['rows']) for t in D['tables'] if t['kind'] == 'r'}
S7 = f'<p class="lead">아래 {counts[2]}개는 DB에 있지만 두 웹의 코드가 부르지 않는다. 그래서 이름과 용도만 적는다.</p>' + ''.join(f'<h3>{g} ({len(ts)}개)</h3>' + table(['표', '담는 것', '저장된 줄'], [(code(t), d, f'{rows_n[t]}줄' if rows_n[t] else '비어 있음') for t, d in ts], [32, None, 17], 'sm') for g, ts in UNUSED)

# ── 높이 재기 ──
CSS = re.search(r'<style>(.*?)</style>', arch, re.S)[1] + '''
.sm{font-size:12px}.sm th,.sm td{padding:4px 8px}code{white-space:nowrap}.grp td{font-weight:400!important;padding:3px 8px!important}.grp td[rowspan]{font-weight:600!important}
.d{font-size:11.5px;line-height:1.45;table-layout:fixed}.d th,.d td{padding:2.5px 7px;overflow-wrap:anywhere}.d td:nth-child(3),.d td:nth-child(4),.d th:nth-child(3),.d th:nth-child(4){text-align:center;padding-left:3px;padding-right:3px}.d code{background:none;padding:0;font-size:10.5px;font-weight:600;white-space:nowrap}
.b1{display:flow-root;padding-top:14px}.b1 h4{font-size:14px;margin-bottom:4px}.b1 h4 code{font-weight:400;margin-left:4px}.b1 p{font-size:12px;margin-bottom:6px;color:#3f4a50}.web{float:right;font-size:12px;font-weight:400;color:#3f4a50}.d em{font-style:normal;font-family:Consolas,monospace;font-size:11px;color:#1f655b;font-weight:600}
.g{font-size:16px;font-weight:700;margin:0;padding:16px 0 0}svg .k{font-size:10px;font-weight:700;fill:#2c7a6f}.r{stroke:#1d2327;stroke-width:1.2;fill:none}
#toc .sub{font-size:12.5px;padding:0 0 0 18px;color:#3f4a50}'''
LINK = re.search(r'<link rel="stylesheet"[^>]+>', arch)[0]
top = lambda title, b: f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>{title}</title>{LINK}<style>{CSS}</style></head><body>{b}</body></html>'
def dtab(rows): return table(DH, rows, DW, 'd')
blocks = {t: dt(t) for t in used}
chrome = next(p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe') if pathlib.Path(p).exists())
probe = '<div style="width:170mm">' + ''.join(f'<div class="b1" data-k="{t}|head"><h4>{b["title"]}{b["web"]}</h4><p>{b["p"]}</p></div><div data-k="{t}|rows">{dtab(b["rows"])}</div>' for t, b in blocks.items()) + f'</div><pre id="o"></pre><script>document.fonts.ready.then(()=>{{const r={{}};document.querySelectorAll("[data-k]").forEach(d=>{{r[d.dataset.k]=d.dataset.k.endsWith("rows")?[...d.querySelectorAll("tr")].map(x=>x.getBoundingClientRect().height):d.getBoundingClientRect().height}});o.textContent="@@"+JSON.stringify(r)+"@@"}})</script>'
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    f = pathlib.Path(tmp) / 'probe.html'; f.write_text(top('probe', probe), encoding='utf8')
    dom = subprocess.run([chrome, '--headless=new', '--disable-gpu', f'--user-data-dir={tmp}/c', '--virtual-time-budget=15000', '--dump-dom', f.as_uri()], capture_output=True, timeout=120).stdout.decode('utf8')
H = json.loads(html.unescape(re.findall(r'@@(\{.*?\})@@', dom, re.S)[-1]))
ROOM = 1122 - 91 - 66   # A4 한 쪽에서 본문이 들어갈 높이(px)

# ── 테이블 정의서를 쪽에 나눠 담기 ──
pages, cur, left = [], '', ROOM - 100
group_page = {}
def flush():
    global cur, left
    pages.append(cur); cur, left = '', ROOM
for gi, (g, ts) in enumerate(GROUPS, 1):
    for i, t in enumerate(ts):
        b, hh, rh = blocks[t], H[f'{t}|head'], H[f'{t}|rows']
        gh = 42 if i == 0 else 0
        whole = gh + hh + sum(rh) + 2
        # 통째로 들어가면 그대로, 아니면 남은 자리가 넉넉할 때만 나눔
        if whole > left and (whole <= ROOM * .3 or left < 260):
            flush()
        if i == 0:
            cur += f'<p class="g">4-{gi}. {g}</p>'; left -= gh; group_page[gi] = len(pages)
        rows, hs, first = b['rows'], rh[1:], True
        while rows:
            use, n = hh + rh[0] + 2, 0
            while n < len(rows) and use + hs[n] <= left:
                use += hs[n]; n += 1
            if 0 < len(rows) - n < 3: n = max(n - 3, 1)   # 한두 줄만 넘어가지 않게
            cur += f'<div class="b1"><h4>{b["title"]}{b["web"] if first else " (이어서)"}</h4>' + (f'<p>{b["p"]}</p>' if first else '') + dtab(rows[:n]) + '</div>'
            left -= use
            rows, hs, first = rows[n:], hs[n:], False
            if rows: flush()
pages.append(cur)
lead4 = f'<p class="lead" style="margin-bottom:0">두 웹이 쓰는 표 {counts[1]}개의 칸을 모두 적었다. 필수의 O는 빈 값으로 둘 수 없다는 뜻이다.</p>'

# ── 쪽 매기기 ──
sect = []   # (번호, 제목, 본문)
def add(num, title, body): sect.append((num, title, body))
add(1, '개요', S1)
add(2, 'DB 구성', S2 + S2b)
add(3, 'ERD', S3a); add(None, '', S3b)
add(None, '', '<h3 style="margin-top:0">표끼리의 관계</h3><p style="margin-bottom:8px">FK로 이어진 관계를 모두 적었다. 회원 계정을 지우면 주문, 신청, 문의 기록은 남고 회원 정보와 후기는 함께 지워진다. ‘지울 수 없음’은 이어진 줄이 남아 있을 때다.</p>' + table(S3c_head, S3c_rows, [32, 40, 8, None], 'sm'))
add(4, '테이블 정의서', lead4 + pages[0])
for p in pages[1:]: add(None, '', p)
add(5, '접근 권한', S5); add(6, '자동 처리', S6); add(7, '웹이 쓰지 않는 표', S7)
no = {f's{n}': i for i, (n, _, _) in enumerate(sect, 3) if n}
ref = {**{k: f'{v}쪽' for k, v in no.items()}, 'unused': f'{no["s7"]}쪽'}
put = lambda s: re.sub(r'\{(s\d|unused)\}', lambda m: ref[m[1]], s)

cover = re.search(r'<!-- 공통 표지 시작.*?<!-- 공통 표지 끝 -->', arch, re.S)[0].replace('<b>시스템 아키텍처 설계도</b>', f'<b>{NAME}</b>')
toc = ''
for n, title, _ in sect:
    if n:
        toc += f'<li><a href="#s{n}"><span>{n}. {title}</span><i></i><span>{no[f"s{n}"]}</span></a></li>'
        if n == 4:
            toc += ''.join(f'<li><a class="sub" href="#p{no["s4"]+group_page[g]}"><span>4-{g}. {GROUPS[g-1][0]}</span><i></i><span>{no["s4"]+group_page[g]}</span></a></li>' for g in group_page)
ck = ''.join(f'<tr{" data-done" if d else ""}><td>□</td><td>{w}</td><td>{put(c)}</td><td>{put(x)}</td></tr>' for d, w, c, x in CHECKS)
body = cover + f'<section class="p" id="toc">{HEAD}<h2 style="margin-bottom:3mm">목차</h2><ul class="toc">{toc}</ul><h3>문서 정보</h3>' + table(['항목', '내용'], [('대상 시스템', '사용자 웹과 운영 매니저 웹이 함께 쓰는 데이터베이스'), ('작성 기준', BASIS)], [28, None]) + '<h3>변경 이력</h3>' + table(['날짜와 시간', '내용'], HISTORY, [28, None]) + f'<!-- 확인목록 시작: 최종 제출 때 삭제 --><h3>확인할 것 <span style="font-weight:400;font-size:12px">(작업용, 최종 제출 때 삭제)</span></h3><table class="ck"><tr><th style="width:8%">확인</th><th style="width:11%">담당</th><th>내용</th><th style="width:12%">고칠 곳</th></tr>{ck}</table><!-- 확인목록 끝 --><div class="f">2</div></section>'
for i, (n, title, b) in enumerate(sect, 3):
    body += f'\n<section class="p" id="{f"s{n}" if n else f"p{i}"}">{HEAD}' + (f'<h2>{n}. {title}</h2>' if n else '') + put(b) + f'<div class="f">{i}</div></section>'
(here / 'DB_설계서.html').write_text(top('공명 DB 설계도', body), encoding='utf8', newline='\n')
print(f'{len(sect)+2}쪽, 표 {counts}, 칸 {sum(len(cols[t]) for t in used)}개, 관계 {len(rel)}개', ref)
