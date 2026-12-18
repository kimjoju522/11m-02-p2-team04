"""화면설계도 원본(HTML)을 만든다.  실행: python 화면설계서_만들기.py  다음에  python pdf_만들기.py 화면설계서
화면 설명은 화면_내용.py, 문서 정보와 확인할 것은 여기서 고친다. HTML은 직접 고치지 않는다.
번호를 붙인 캡처는 화면/번호 폴더, 유저플로우 그림은 유저플로우 폴더(Minji 브랜치 flow)에서 가져온다."""
import pathlib, re, sys
sys.dont_write_bytecode = True
here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here))
from 화면_내용 import S, LIST_USER, LIST_MANAGER
from PIL import Image

TITLE = '화면설계도'
BASIS = '코드: 2026-12-17 12:46 (커밋 e94d5e5)<br>유저플로우: 2026-12-16 15:03 (Minji 브랜치, 커밋 ee8390a)<br>화면 캡처: 2026-12-16 19:48~20:40 (첫 화면은 2026-12-17 19:08)<br>공명 기획안 최종본: 2026-12-15 22:07 (main 브랜치)'
HISTORY = [('2026-12-16 20:43', '처음 작성'), ('2026-12-16 21:49', '점검 결과 반영: 화면 흐름 그림을 크게 나눔, 캡처의 번호 위치 고침'), ('2026-12-17 00:56', '사용자 웹 화면 흐름을 세로 한 쪽으로 다시 배치'), ('2026-12-17 01:06', '운영 매니저 웹 화면 흐름을 세로 한 쪽으로 다시 배치'), ('2026-12-17 19:08', '12월 17일에 배포된 새 첫 화면으로 그림과 설명을 바꿈')]
CHECKS = [  # (끝났는지, 담당, 내용, 고칠 곳)
 (True, '현희', '두 웹의 최신 버전으로 캡처하기 (12월 17일 12:46 코드 기준 완료)', '전체'),
 (True, '현희', '공명 테스팅 담당자에게 일부 버튼이 보이지 않는다는 설명을 아키텍처 10쪽과 API 5쪽에 넣기 (12월 16일 완료)', '다른 설계도'),
 (False, '현희', '제출 직전에 웹이 또 바뀌었는지 한 번 더 보기', '전체'),
 (False, '현희', '제출 전에 이 목록 지우기. 4종을 합칠 때 표지는 한 장만 남기기', '1, 2쪽'),
]
base = (here / '시스템_아키텍처_설계서.html').read_text(encoding='utf8')
css = re.search(r'<style>(.*?)</style>', base, re.S)[1] + '''
h3{margin:0 0 7px}.sub2{margin-top:18px}.sc{height:252mm;display:flex;flex-direction:column;gap:8px;overflow:hidden}.sc>*{flex:none}.sc h2{margin:0}.sc h3{font-size:17px;margin:0;display:flex;gap:8px;align-items:baseline}.no1{color:#2c7a6f}
.mt{font-size:11.5px;line-height:1.45;table-layout:fixed}.mt th,.mt td{padding:3px 8px}.mt td:first-child{font-weight:400}.mt th{width:13%}
.shot{text-align:center;line-height:0}.shot img,.exs img{border:1px solid #bfc8cb;max-width:100%}.mk{font-size:12px;line-height:1.45;table-layout:fixed}.mk th,.mk td{padding:3px 8px}.mk td:first-child{text-align:center}.mk td:nth-child(2){font-weight:600}
.nb1{display:inline-block;width:18px;height:18px;border-radius:50%;background:#c8231b;color:#fff;font-size:11px;line-height:18px;text-align:center}.nt3{font-size:12px;line-height:1.5;color:#3f4a50}
.exs{display:flex;gap:10px;justify-content:center}.exs figure{margin:0;width:49%;font-size:11.5px;line-height:1.4;color:#3f4a50}.exs img{display:block;width:100%;margin-bottom:3px}
.ls{font-size:12px;line-height:1.45}.ls th,.ls td{padding:4px 8px}
.tree{display:grid;gap:8px}.root{border:1.5px solid #1d2327;border-radius:5px;text-align:center;font-weight:700;padding:5px}.br{display:grid;gap:8px}.br>div{border:1px solid #bfc8cb;border-radius:5px;padding:7px 9px;font-size:12px;line-height:1.5}.br b{display:block;font-size:12.5px;border-bottom:1px solid #d5dbdd;margin-bottom:4px;padding-bottom:3px}.br span{display:block}.br i{font-style:normal;color:#2c7a6f;font-size:11px}.br .g span{display:inline}
.ov th,.ov td{padding:4px 9px}.ov table{font-size:12.5px;line-height:1.5}.ov .sub2{margin-top:13px}
#s7 .mt th,#s7 .mt td,#s7 .mk th,#s7 .mk td{padding:3px 8px}#s7 h3{margin:0}.nw{white-space:nowrap}
.wide{padding-left:12mm;padding-right:12mm}.wide .h,.wide .f{left:12mm;right:12mm}.lg{display:flex;gap:16px;font-size:11.5px;list-style:none;padding:0;margin:6px 0}.lg li{display:flex;gap:5px;align-items:center}.lg svg{width:26px;height:15px}.fw{border:1px solid #d5dbdd;margin-top:6px}
.fw svg text{fill:#111;font-size:14px;text-anchor:middle;dominant-baseline:middle}.fw svg .z-n{fill:#fff;stroke:#111;stroke-width:1.6}.fw svg .z-d{fill:#fbe9e7;stroke:#c8231b;stroke-width:1.8}.fw svg .z-se{fill:#111}.fw svg text.z-w{fill:#fff;font-weight:700}.fw svg text.z-b{font-weight:700}.fw svg text.z-s,.fw svg text.z-m{font-size:12px;fill:#666}.fw svg text.z-lab{font-size:12.5px;font-weight:700;fill:#c8231b}.fw svg text.z-h{font-size:15px;font-weight:700;text-anchor:start}.fw svg .z-l{fill:none;stroke:#111;stroke-width:1.6;stroke-linejoin:round}.fw svg .z-ld,.fw svg .z-memo{fill:none;stroke:#666;stroke-width:1.4;stroke-dasharray:6 5}
@page land{size:297mm 210mm;margin:0}.wide{page:land;width:297mm;height:209.8mm;padding-top:19mm;padding-bottom:14mm}.wide .h{top:9mm}.wide .f{bottom:6mm}.wide h2{font-size:20px;margin-bottom:3px}.wide .fw svg text{font-size:15.5px}.wide .fw svg text.z-s,.wide .fw svg text.z-m{font-size:13.5px}.wide .fw svg text.z-lab{font-size:13.5px}
'''

def table(head, rows, widths=None, cls=''):
    w = widths or []
    th = ''.join(f'<th{f" style=width:{w[i]}%" if i < len(w) and w[i] else ""}>{h}</th>' for i, h in enumerate(head))
    return f'<table class="{cls}"><tr>{th}</tr>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</table>'

def flow(name, uid, top, bottom, left=0):   # 그림을 top~bottom(그림 안의 세로 위치)만 잘라 가로 쪽에 크게 넣는다. left 왼쪽은 자른다
    t = (here / '유저플로우' / f'flow_{name}.html').read_text(encoding='utf8')
    legend = re.search(r'<ul class="legend">(.*?)</ul>', t, re.S)[1]
    svg = max(re.findall(r'<svg.*?</svg>', t, re.S), key=len)
    fix = lambda s: s.replace('var(--redsoft)', '#fbe9e7').replace('var(--red)', '#c8231b').replace('var(--bg)', '#fff').replace('var(--ink)', '#111').replace('var(--mut)', '#666').replace('var(--line)', '#d9d9d9')
    svg = re.sub(r'class="([^"]+)"', lambda m: 'class="' + ' '.join('z-' + c for c in m[1].split()) + '"', svg)
    svg = re.sub(r'id="([^"]+)"', rf'id="{uid}\1"', svg); svg = re.sub(r'url\(#([^)]+)\)', rf'url(#{uid}\1)', svg)
    svg = re.sub(r' · 결제는 카드\(온라인 결제 PG\)로만', '', svg)   # 주문서에는 계좌이체도 있다
    svg = re.sub(r'<text[^>]*>③ 올리기 · ④[^<]*</text>', '', svg)   # 선에 걸리는 구역 제목. 쪽 제목이 대신한다
    for s in ('업무 현황 4칸', '바로가기는 왼쪽', '다음 홍보 추천', '주제를 골라 둔', '팀이 넣어 둔'):   # 자리가 좁은 글
        svg = re.sub(r'<text([^>]*>[^<]*' + s + ')', r'<text style="font-size:11.8px"\1', svg)
    w = int(re.search(r'viewBox="0 0 (\d+)', svg)[1]) - left
    svg = re.sub(r'viewBox="[^"]*"', f'viewBox="{left} {top} {w} {bottom - top}"', svg, count=1)
    return f'<ul class="lg">{fix(legend)}</ul><div class="fw" style="color:#111;width:{min(273, round(148 * w / (bottom - top)))}mm;margin-left:auto;margin-right:auto">{fix(svg)}</div>'

def jpg(name):   # 파일이 너무 커지지 않게 JPEG로 바꿔 넣는다
    f = here / '화면' / '번호'; j = f / 'jpg' / f'{name}.jpg'; j.parent.mkdir(exist_ok=True)
    if not j.exists() or j.stat().st_mtime < (f / f'{name}.png').stat().st_mtime:
        Image.open(f / f'{name}.png').convert('RGB').save(j, quality=88)
    return f'화면/번호/jpg/{name}.jpg'

pages = []          # (id, 큰 제목, 안의 HTML, 넓은 쪽인지)
def page(body, sid='', wide=False):
    pages.append((sid, body, wide))

def screen(x, head=''):
    img = here / '화면' / '번호' / f"{x['no']}.png"
    w, h = Image.open(img).size
    marks = ''.join(f'<tr><td><span class="nb1">{i}</span></td><td>{n}</td><td>{d}</td></tr>' for i, (_, n, d) in enumerate(x['marks'], 1))
    ex = ''.join(f'<figure><img src="{jpg(f)}" alt="{c}">{c}</figure>' for f, c in x['extra'])
    return (f'<div class="sc">{head}<h3 id="{x["no"]}"><span class="no1">{x["no"]}</span>{x["name"]}</h3>'
            f'<table class="mt"><tr><th>주소</th><td>{x["addr"]}</td><th>로그인</th><td>{x["login"]}</td></tr><tr><th>들어오는 길</th><td colspan="3">{x["way"]}</td></tr><tr><th>관련 API</th><td colspan="3">{x["api"]}</td></tr></table>'
            f'<div class="shot"><img src="{jpg(x["no"])}" alt="{x["name"]} 화면" data-r="{h / w:.5f}"></div>'
            f'<table class="mk"><tr><th style="width:7%">번호</th><th style="width:25%">이름</th><th>설명</th></tr>{marks}</table>'
            + (f'<p class="nt3">{x["note"]}</p>' if x['note'] else '') + (f'<div class="exs">{ex}</div>' if ex else '') + '</div>')

def listing(rows):
    return table(['번호', '화면', '주소', '로그인', '쪽'], [(x['no'], x['name'], x['addr'], x['login'], f'PG_{x["no"]}') for x in rows], [10, 34, 32, 14], 'ls')

SU, SM = [x for x in S if x['no'].startswith('SU')], [x for x in S if x['no'].startswith('SM')]
tree = lambda root, rows: '<div class="tree"><div class="root">' + root + '</div>' + ''.join(f'<div class="br" style="grid-template-columns:repeat({len(r)},1fr)">' + ''.join(f'<div><b>{a}</b>{"".join(f"<span>{s}</span>" for s in b)}</div>' for a, b in r) + '</div>' for r in rows) + '</div>'

page('<div class="ov"><h2>1. 개요</h2><p class="lead">두 웹의 메뉴 구조, 화면 흐름, 화면마다 있는 버튼과 동작을 정리한다.</p>'
 '<h3 class="sub2">두 웹</h3>' + table(['웹', '쓰는 사람', '하는 일'], [('사용자 웹', '2030 손님', '무형유산 보유자를 알아보고, 원데이 클래스를 신청하고, 굿즈를 주문하고, 전생테스트를 한다'), ('운영 매니저 웹', '대구광역시 무형유산 연합회 직원', '클래스와 굿즈를 올리고, 카드뉴스를 만들고, 손님의 신청·주문·문의에 답한다')], [18, 26]) +
 '<h3 class="sub2">문서 범위</h3>' + table(['구분', '내용'], [('자세히 설명하는 화면', f'사용자 웹 {len(SU)}개, 운영 매니저 웹 {len(SM)}개. 캡처에 번호를 붙이고 번호마다 무엇인지, 누르면 어떻게 되는지 적는다'), ('목록에만 쓰는 화면', f'사용자 웹 {len(LIST_USER)}개, 운영 매니저 웹 {len(LIST_MANAGER)}개. 단순한 화면과 작은 창이다'), ('다른 설계도에서 다룸', '서버와 외부 서비스는 시스템 아키텍처 설계도, 저장하는 값은 DB 설계도, 주고받는 값은 API 설계도')], [26]) +
 '<h3 class="sub2">읽는 법</h3>' + table(['표시', '뜻'], [('SU-01, SM-01', '화면 번호. SU는 사용자 웹, SM은 운영 매니저 웹의 화면이다'), ('U-01, M-01, D-01', 'API 번호. API 설계도의 같은 번호에 자세한 내용이 있다. ‘3-4’는 API 설계도 8쪽의 목록이다'), ('<span class="nb1">1</span>', '캡처에 붙인 번호. 아래 표의 같은 번호에 설명이 있다'), ('#/classes', '화면 주소. 웹 주소 뒤에 붙는다. 사용자 웹은 gongmyeong-web.vercel.app, 운영 매니저 웹은 gongmyeong-manager.vercel.app'), ('‘신청하기’', '작은따옴표 안의 글자는 화면에 보이는 그대로다')], [26]) +
 '<h3 class="sub2">용어</h3>' + table(['용어', '뜻'], [('메뉴 구조 (IA)', '어떤 메뉴 아래에 어떤 화면이 있는지 나타낸 것'), ('화면 흐름 (유저플로우)', '사람이 화면을 거쳐 가는 순서를 그린 그림'), ('탭', '한 화면에서 내용을 바꿔 보는 단추'), ('공명 테스팅 담당자', '기능이 잘 되는지 시험하는 공명 팀원. 웹 화면에는 ‘공명 테스터’로 표시된다')], [26]) +
 '<p class="nt3" style="margin-top:10px">캡처의 이름, 연락처, 이메일은 예시 값으로 바꿨다.</p></div>', 's1')

page('<h2>2. 사용자 웹: 메뉴 구조</h2><p class="lead" style="margin-bottom:10px">로그인하지 않아도 모두 둘러볼 수 있고, 신청하거나 살 때만 로그인한다.</p>' + tree('첫 화면 (SU-01)', [
 [('01 무형유산 보유자', ['보유자 목록 <i>SU-02</i>', '└ 종목 소개 <i>SU-03</i>']), ('02 원데이 클래스', ['클래스 목록 <i>SU-04</i>', '└ 클래스 상세 <i>SU-05</i>', '　└ 클래스 신청서 <i>SU-06</i>']), ('03 굿즈샵', ['상품 목록 <i>SU-08</i>', '└ 상품 상세 <i>SU-09</i>', '　└ 주문서 <i>SU-10</i>', '　　└ 주문 완료']), ('04 전생테스트', ['시작 <i>SU-11</i>', '└ 문항 6개', '　└ 결과'])],
 [('오른쪽 위', ['로그인, 회원가입 <i>SU-12</i>', '마이페이지 <i>SU-07</i>', '└ 내 정보, 문의하기 <i>SU-13</i>', '언어 바꾸기']), ('화면 맨 아래', ['이용약관', '개인정보 처리방침', '환불 규정', '문의하기 <i>SU-13</i>'])]]) +
 '<h3 class="sub2">자세히 설명하는 화면</h3>' + listing(SU), 's2')
# 사용자 웹 흐름은 세로 한 쪽에 맞게 다시 배치한 그림(유저플로우/사용자웹_세로.py)을 쓴다 (현희 요청)
from importlib import util as _u; _s = _u.spec_from_file_location('세로', here / '유저플로우' / '사용자웹_세로.py'); _m = _u.module_from_spec(_s); _s.loader.exec_module(_m)
legend = re.search(r'<ul class="lg">.*?</ul>', flow('사용자웹', 'fu', 0, 857), re.S)[0]
page('<h2>3. 사용자 웹: 화면 흐름</h2><p class="lead" style="margin-bottom:0">손님이 들어와서 둘러보고 신청하거나 구매하기까지의 길이다.</p>' + legend + '<div class="fw" style="color:#111;border:0">' + _m.SVG + '</div>'
 '<p class="nt3" style="margin-top:4px">인스타 글을 누르면 같은 글자(<b>가</b>, <b>나</b>, <b>다</b>)가 붙은 화면으로 바로 간다.</p>', 's3')
for i, x in enumerate(SU):
    page(screen(x, '<h2>4. 사용자 웹: 화면별 설명</h2>' if not i else ''), 's4' if not i else '')
page('<h3 style="font-size:17px">목록에만 쓰는 사용자 웹 화면</h3><p class="lead" style="margin-bottom:10px">괄호 안은 관련 API 번호다.</p>' + table(['화면', '주소', '로그인', '하는 일'], LIST_USER, [20, 20, 13], 'ls'))
page('<h2>5. 운영 매니저 웹: 메뉴 구조</h2><p class="lead" style="margin-bottom:10px">직원 계정으로 로그인해야 쓸 수 있다. 왼쪽 메뉴는 일하는 순서대로 묶었다.</p>' + tree('로그인 → 홈 (SM-01)', [
 [('만들기', ['클래스 개설·올리기 <i>SM-02</i>', '├ 클래스 개설 <i>SM-03</i>', '└ 올리기 전 검토 <i>SM-04</i>', '굿즈 판매 등록 <i>SM-05</i>', '카드뉴스 만들기 <i>SM-06</i>', '├ 원데이 클래스 <i>SM-07</i>', '├ 굿즈', '├ 전생테스트', '└ 기타 공지']), ('확인·올리기', ['카드뉴스 확인·올리기 <i>SM-08</i>', '├ 기획안, 신청 상세페이지 <i>SM-09</i>', '└ 인스타 게시 창', '판매·재고 관리 <i>SM-10</i>']), ('답하기', ['신청·주문·문의 답하기 <i>SM-11</i>', '├ 클래스 신청', '│　└ 수료서 만들기', '├ 굿즈 주문', '└ 문의'])],
 [('성과', ['일정·할 일 <i>SM-12</i>', '성과·통계 <i>SM-13</i>']), ('설정 (총괄 관리자만)', ['활동 기록 보기', 'AI·인스타 연결']), ('모든 화면에 있는 것', ['사용 설명서', '울림이에게 묻기', '내 계정'])]]) +
 '<h3 class="sub2">자세히 설명하는 화면</h3>' + listing(SM), 's5')
# 운영 매니저 웹 흐름도 세로 한 쪽에 맞게 다시 배치한 그림(유저플로우/운영자웹_세로.py)을 쓴다 (현희 요청)
_s = _u.spec_from_file_location('세로2', here / '유저플로우' / '운영자웹_세로.py'); _n = _u.module_from_spec(_s); _s.loader.exec_module(_n)
legend = re.search(r'<ul class="lg">.*?</ul>', flow('운영자웹', 'fm', 0, 638), re.S)[0]
page('<h2>6. 운영 매니저 웹: 화면 흐름</h2><div style="margin-top:-8px">' + legend + '</div><div class="fw" style="color:#111;border:0;margin-top:2px">' + _n.SVG + '</div>', 's6')
for i, x in enumerate(SM):
    page(screen(x, '<h2>7. 운영 매니저 웹: 화면별 설명</h2>' if not i else ''), 's7' if not i else '')
page('<h3 style="font-size:17px">목록에만 쓰는 운영 매니저 웹 화면</h3><p class="lead" style="margin-bottom:10px">괄호 안은 관련 API 번호다. 로그인 말고는 모두 로그인해야 열린다.</p>' + table(['화면', '주소', '하는 일'], LIST_MANAGER, [24, 18], 'ls'))

num = {}
for n, (sid, body, _) in enumerate(pages, 3):
    if sid: num[sid] = n
    for no in re.findall(r'<h3 id="(S[UM]-\d+)"', body): num[no] = n
toc = ''.join(f'<li><a href="#{sid}"><span>{re.search(r"<h2>(.*?)</h2>", body)[1]}</span><i></i><span>{num[sid]}</span></a></li>' for sid, body, _ in pages if sid)
hd = f'<div class="h"><span>공명 프로젝트</span><span>{TITLE}</span></div>'
checks = ''.join(f'<tr{" data-done" if d else ""}><td>□</td><td>{a}</td><td>{b}</td><td>{c if "PG_" not in c else c + "쪽"}</td></tr>' for d, a, b, c in CHECKS)
first = (f'<section class="p" id="toc">{hd}<h2 style="margin-bottom:3mm">목차</h2><ul class="toc">{toc}</ul><h3>문서 정보</h3>'
         + table(['항목', '내용'], [('대상 시스템', '사용자 웹, 운영 매니저 웹'), ('작성 기준', BASIS)], [28]) + '<h3>변경 이력</h3>' + table(['날짜와 시간', '내용'], HISTORY, [28])
         + '<!-- 확인목록 시작: 최종 제출 때 삭제 --><h3>확인할 것 <span style="font-weight:400;font-size:12px">(작업용, 최종 제출 때 삭제)</span></h3><table class="ck"><tr><th style="width:8%">확인</th><th style="width:14%">담당</th><th>내용</th><th style="width:15%">고칠 곳</th></tr>'
         + checks + '</table><!-- 확인목록 끝 --><div class="f">2</div></section>')
cover = re.search(r'<!-- 공통 표지 시작.*?<!-- 공통 표지 끝 -->', base, re.S)[0].replace('시스템 아키텍처 설계도</b>', f'{TITLE}</b>')
body = ''.join(f'<section class="p{" wide" if w else ""}"{f" id={chr(34)}{sid}{chr(34)}" if sid else ""}>{hd}{b}<div class="f">{n}</div></section>\n' for n, (sid, b, w) in enumerate(pages, 3))
# 쪽에 넘치면 캡처를 줄여 맞춘다
fit = '''<script>addEventListener('load',()=>{document.querySelectorAll('.sc').forEach(s=>{const i=s.querySelector('.shot img');const W=s.clientWidth;i.style.width=W+'px';i.style.height=W*i.dataset.r+'px';const over=s.scrollHeight-s.clientHeight;if(over>0){const h=W*i.dataset.r-over-2;i.style.height=h+'px';i.style.width=h/i.dataset.r+'px'}s.dataset.w=Math.round(i.offsetWidth/W*100)})})</script>'''
html = (f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>공명 {TITLE}</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"><style>{css}</style></head><body>'
        + cover + first + body + fit + '</body></html>')
html = re.sub(r'PG_(S[UM]-\d+)', lambda m: str(num[m[1]]), html)
html = re.sub(r'(?<![\w"#/])((?:[UMDX]|S[UM])-\d\d)(?=[^\d<"]|</td>)', r'<span class="nw">\1</span>', html)
(here / '화면설계서.html').write_text(html, encoding='utf8', newline='\n')
print(f'{TITLE}.html: {len(pages) + 2}쪽')
