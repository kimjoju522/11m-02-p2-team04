"""민지 님의 사용자 웹 유저플로우(flow_사용자웹.html)를 세로 한 쪽에 맞게 다시 배치한 그림. 칸, 글, 이어지는 길은 원본과 같다.
인스타 글에서 바로 가는 길은 선이 길어져서 가, 나, 다 표시로 잇는다."""
o = []
def t(x, y, s, c='b', a='middle'): o.append(f'<text x="{x}" y="{y}" class="z-{c}" style="text-anchor:{a}">{s}</text>')
def two(x, y, a, b): (t(x, y - 8, a), t(x, y + 10, b, 's')) if b else t(x, y, a)
def rect(x, y, w, h, a, b='', r=0): o.append(f'<rect class="z-n" x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="{r}"/>'); two(x, y, a, b)
def dia(x, y, w, h, a): o.append(f'<polygon class="z-d" points="{x},{y - h / 2} {x + w / 2},{y} {x},{y + h / 2} {x - w / 2},{y}"/>'); t(x, y, a)
def para(x, y, w, h, a, b): o.append(f'<polygon class="z-n" points="{x - w / 2 + 14},{y - h / 2} {x + w / 2},{y - h / 2} {x + w / 2 - 14},{y + h / 2} {x - w / 2},{y + h / 2}"/>'); t(x, y - 8, a, 's'); t(x, y + 10, b)
def end(x, y, w, a): o.append(f'<ellipse class="z-se" cx="{x}" cy="{y}" rx="{w / 2}" ry="18"/>'); t(x, y, a, 'w')
def line(d, arrow=True): o.append(f'<path class="z-l" d="{d}"' + (' marker-end="url(#vv)"' if arrow else '') + '/>')
def lab(x, y, s, a='middle'): t(x, y, s, 'lab', a)
def mark(x, y, s): o.append(f'<circle cx="{x}" cy="{y}" r="10.5" fill="#c8231b"/><text x="{x}" y="{y + .5}" style="fill:#fff;font-size:12px;font-weight:700">{s}</text>')

for y in (98, 722): o.append(f'<path d="M0,{y} H760" stroke="#d9d9d9" stroke-width="1.4"/>')
t(8, 12, '들어오기', 'h', 'start'); t(8, 116, '둘러보기', 'h', 'start'); t(8, 134, '로그인 없이', 's', 'start'); t(8, 741, '구매·신청', 'h', 'start')
# 들어오기
line('M80,50 H96'); line('M246,50 H293'); line('M421,50 H447')
end(44, 50, 72, '시작'); dia(172, 50, 148, 62, '어디서 알게 됐나?'); rect(358, 50, 126, 40, '인스타 게시물 보기'); dia(514, 50, 132, 62, '어떤 게시물?')
lab(270, 39, '인스타')
for y, s, m in ((22, '전생 테스트 글', '가'), (50, '클래스 글', '나'), (78, '굿즈 글', '다')):
    line(f'M600,50 V{y} H612' if y != 50 else 'M580,50 H612'); lab(620, y, s, 'start'); mark(718, y, m)
line('M172,81 V142 H298'); lab(182, 112, '검색 등으로', 'start'); lab(182, 128, '바로 접속', 'start')
line('M514,81 V142 H452'); lab(524, 124, '프로필 공식 링크', 'start')
# 둘러보기
rect(375, 142, 150, 52, '첫 화면', '종목 엿보기 놀이 안내'); line('M375,168 V187'); dia(375, 218, 132, 60, '어디로?')
line('M375,248 V270', False); line('M75,270 H690', False)
C = {'③': 75, '⑤': 222, '①': 375, '②': 530, '④': 690}
for n, x in C.items(): line(f'M{x},270 V301'); lab(x + 10, 285, n, 'start')
rect(75, 325, 132, 46, '원데이 클래스', '종목별 클래스 목록'); rect(222, 325, 140, 46, '무형유산 보유자 소개', '보유자 소개 목록'); rect(375, 325, 140, 46, '종목 엿보기', '창호지 찢고 영상 보기', 16)
rect(530, 325, 124, 46, '전생 테스트', '엿보기 거치지 않고 바로'); rect(690, 325, 108, 46, '굿즈샵', '종목별 굿즈 목록')
mark(618, 325, '가'); line('M607,325 H594')
line('M530,348 V374'); para(530, 396, 128, 42, '입력', '6문항 답'); line('M530,417 V443'); para(530, 465, 140, 42, '출력', '결과·추천 종목'); line('M530,486 V512'); dia(530, 543, 124, 60, '다음은?')
line('M375,348 V443'); rect(375, 467, 128, 46, '종목 설명', '굿즈·클래스 고름'); line('M222,348 V467 H310'); lab(215, 410, '하나 고름', 'end'); lab(215, 427, '자세히 보기', 'end')
line('M375,490 V512'); dia(375, 543, 132, 60, '무엇을 볼까?')
line('M468,543 H453 V475 H440'); lab(459, 497, '추천 종목', 'start'); lab(459, 512, '설명 보기', 'start')
line('M309,543 H170 V645'); lab(240, 532, '클래스 신청하기'); line('M375,573 V668 H513'); lab(445, 657, '굿즈 보러 가기')
line('M75,348 V645'); lab(84, 500, '하나 고름', 'start'); line('M690,348 V645'); lab(698, 500, '하나 고름', 'start'); line('M530,573 V645'); lab(540, 618, '추천 종목 굿즈', 'start')
rect(130, 668, 184, 44, '클래스 상세페이지'); rect(614, 668, 200, 44, '굿즈 상세페이지')
mark(12, 668, '나'); line('M23,668 H37'); mark(748, 668, '다'); line('M737,668 H715')
# 구매·신청
line('M130,690 V744 H375', False); line('M614,690 V744 H375', False); line('M375,744 V762')
t(490, 734, '굿즈·클래스 모두 같은 과정', 's')
rect(375, 781, 140, 36, '구매·신청 누름', '', 16); line('M375,799 V816'); dia(375, 846, 140, 60, '로그인했나?')
line('M445,846 H468'); lab(455, 833, '예'); para(532, 846, 124, 44, '입력', '결제 정보')
line('M305,846 H272'); lab(289, 833, '아니오'); rect(205, 846, 130, 40, '회원가입·로그인'); line('M205,866 V886 H527 V869')
line('M590,846 H623'); o.append('<path class="z-n" d="M625,826 V866 A55,9 0 0 0 735,866 V826"/><ellipse class="z-n" cx="680" cy="826" rx="55" ry="9"/>'); t(680, 852, '주문·신청 저장')
line('M680,876 V895'); end(680, 914, 110, '결제 완료')
o.append('<rect class="z-memo" x="330" y="896" width="252" height="36"/><path class="z-ld" d="M582,914 H625"/>'); t(456, 907, '클래스 결제는 예정 기능이며,', 's'); t(456, 922, '지금 웹은 신청 후 담당자가 연락해 확정한다', 's')
SVG = ('<svg viewBox="0 0 760 936" role="img" aria-label="사용자 웹 유저플로우"><defs><marker id="vv" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#111"/></marker></defs>'
       + ''.join(o) + '</svg>')
