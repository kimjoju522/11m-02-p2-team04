# v114: "첫 화면" 버튼 이름을 "홈"으로 바꾼다.
# v113: 장인 이름 줄 맨 앞에 "첫 화면" 버튼을 넣는다.
# v112: v111에서 첫 화면→방도 확대 없이 문 앞으로 바로 바뀌게 한다.
# v111: v110에서 이동 방식을 v107(창호 확대 전환)로 되돌리고 비교 고르개를 뺀다.
# v110: v109에서 "한지 새로 바르기"가 떠 있는 동안에는 "버튼을 눌러 장인 분들의 방을 구경해 보세요"를 숨긴다.
# v109: v108의 먹선 전환을 걷어내고 두루마리·병풍·장지문 전환을 비교해 고르게 한다.
# v108: v107에서 방으로 가는 장면을 '먹선이 풀려 문으로 다시 짜이기'로 바꾼다.
# v107: v106에서 방으로 가는 길만 바꾼다(날아가지 않고 창호를 확대해 바로 넘어간다).
# v106: v103(흑백)에서 첫 화면 한옥을 받은 시안의 구성으로 새로 짓는다. 모델은 blender/madang106.py 가 만드는 models/madang106.glb.
# v103: v99에서(v101·v102의 사진 벽 변경은 빼고) "장인분들의 방을 구경해 보세요"를 "버튼을 눌러 장인 분들의 방을 구경해 보세요"로 바꿔 아래 장인 탭 바로 위로 옮긴다.
# v99: v98에서 윗줄 메뉴 맨 앞에 장인 소개를 두고, 장인 소개 사진 벽의 세 장을 같은 크기로 맞추며 장인 사진을 가운데에 둔다.
# v98: v97에서 "장인 소개"를 따로 된 화면(#/jangin)으로 만든다. 일곱 장인 카드에서 바로 소개(자세히 보기)를 연다.
# v97: v96에서 윗줄 메뉴에 "장인 소개"를 넣는다. 누르면 첫 화면의 일곱 장인 이야기로 내려간다.
# v96: v95에서 한지를 뚫은 뒤에도 문 옆 안내가 계속 뜨게 한다.
# v95: v94에서 문 옆 안내("창호지를 뚫어 보세요")가 흔들리지 않게 고정한다.
# v94: v93에서 안내 문구를 제목 아래로 옮기고, 한지 반짝임 대신 문 앞에 서면 문 옆에 "창호지를 뚫어 보세요"를 띄운다.
# v93: v92에서 안내 문구의 "각"을 뺀다(장인분들의 방을 구경해 보세요).
# v92: v91에서 첫 화면 버튼 아래에 "각 장인분들의 방을 구경해 보세요" 한 줄을 넣는다.
# v91: v90에서 휴대폰 첫 화면의 문을 가운데로 맞추고, 한지 새로 바르기 버튼이 버튼 줄과 겹치지 않게 올리며, 뚫어 볼 한지 칸이 반짝인다.
# v90: v89에서 신청·주문 칸에 지난번 이름·연락처를 다시 채우지 않는다. 저장해 둔 값도 지운다.
# v89: v88에서 원데이 클래스 상세 페이지를 자세하게 다시 짠다(v89-classdetail.js): 한눈에 보기·소개·진행 순서·누가 무엇을·다른 점·만나는 장인·안전·관리법·자주 묻는 것.
# v88: v87에서 장인 소개 화면의 사진(사진 벽·걸어온 길)을 흑백이 아닌 원래 색으로 보여 준다.
# v87: v86에서 홈 소개 글을 "장인을 만나고 걸어온 길을 보는 곳"으로 다시 쓰고, 걸어온 길을 길게 쓰며 글 사이에 작업 장면 사진을 넣는다(v87-room.js).
# v86: v85에서 소개 글을 다시 쓰고, 장인 소개 화면에 사진 벽과 걸어온 길을 넣는다(v87-room.js).
# v85: v84에서 원데이 클래스 내용을 팀 기획 자료(HYUNHEE 브랜치 one-day-class)에 맞춘다(v85-classes.js).
#   홈(버튼 세 개 · 소개 · 7종목 카드 · 인스타 모아 보기) → 01 원데이 클래스 · 02 굿즈샵 · 03 MBTI 테스트
#   → 상세 → 신청·주문(이름·연락처·인원/수량·동의) → 완료 → 마이페이지
# 쓰는 법(사이트 폴더에서):  python _작업용/make-drafts.py  →  python _작업용/mk-v114.py  →  python build-single.py 114
import io, os, re
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here)
rd = lambda p: io.open(p, encoding='utf-8').read()
h = rd('공명v114.html')

import base64
_PH = {'모필장': 'mopil', '조각장': 'jogak', '소목장': 'somok', '대고장': 'daego', '단청장': 'dancheong', '창호장': 'changho', '하향주': 'hahyang'}
PHOTOS = '  const PHOTO = {' + ', '.join("'%s': 'data:image/jpeg;base64,%s'" % (k_, base64.b64encode(open('../images/jangin/%s.jpg' % v_, 'rb').read()).decode()) for k_, v_ in _PH.items()) + '};\n'

def sub(a, b, n=1):
    global h
    assert h.count(a) == n, (h.count(a), a[:60])
    h = h.replace(a, b)

def cut(a, b, new=''):
    """a로 시작해서 b 바로 앞까지를 new로 바꾼다"""
    global h
    i = h.index(a); j = h.index(b, i)
    h = h[:i] + new + h[j:]

# 1) 스타일
sub('</head>', '<style>' + rd('v42.css').replace('hx-42', 'hx-114') + rd('v114-hero.css') + '</style>\n</head>')
h = re.sub(r'<meta name="claude:search" content="[^"]*"', '<meta name="claude:search" content="공명(孔明)은 대구에서 무형유산을 이어가는 공명인의 원데이 클래스와 굿즈를 2030이 찾고 신청하는 웹입니다. 조각장·소목장·창호장·단청장·대고장·모필장·하향주 일곱 종목을 다룹니다."', h, count=1)

# 2) 메뉴 세 칸
sub('<a href="#/goods"><span class="mi">02</span>굿즈·펀딩</a>', '<a href="#/goods"><span class="mi">02</span>굿즈샵</a>')
sub('<a href="#/play"><span class="mi">03</span>게임·테스트</a>', '<a href="#/mbti"><span class="mi">03</span>MBTI 테스트</a>')

# 3) 첫 화면: 제목 아래 버튼 세 개
sub('<p class="ch-title">문살 너머,<br>일곱 장인의 방</p></div>',
    '<p class="ch-title">문살 너머,<br>일곱 장인의 방</p></div><div class="ch-cta"><a href="#/class">클래스 신청하기</a><a href="#/goods">굿즈 보러 가기</a><a href="#/mbti">MBTI 테스트 시작</a></div>')

# 4) 홈 아래 구역 (옛 소개 글 자리)
HOME = '''    <section class="home-sec story" id="story" aria-labelledby="story-h">
      <header class="ls-head">
        <h2 id="story-h">이 선들은 손에서 손으로<br>이어져 왔습니다</h2>
        <p class="sub">집을 이룬 선 하나하나는 누군가 평생 그어 온 선입니다. 일곱 장인의 선이 어디서 와서, 지금 어디까지 이어져 있는지 따라가 봅니다.</p>
      </header>
      <div class="ls-list" id="ls-list"></div>
      <div class="ls-end">
        <div class="brk" aria-hidden="true"></div>
        <div>
          <h3>다음 한 줄은,<br>배우러 오는 사람이 긋습니다</h3>
          <p class="stat">국가무형유산 보유자 평균 나이는 75.8세이고, 보유자가 한 사람뿐인 종목이 34개입니다. 두 시간짜리 원데이 클래스는 그 선 끝에 서 보는 가장 가까운 방법입니다.</p>
          <a class="go" href="#/class">원데이 클래스 보기</a>
          <p class="fine">사람 이름과 숫자는 국가유산포털, 대구무형유산전수교육관, 언론 보도에 공개된 내용을 따랐습니다(평균 나이와 종목 수: 연합뉴스 2026.02.13). 시안이므로 실제로 올리기 전에 당사자와 전수교육관의 확인이 필요합니다.</p>
        </div>
      </div>
    </section>
    <section class="home-sec about" aria-labelledby="about-h">
      <div><h2 id="about-h">장인은 가까이 있고,<br>만날 길이 여기 있습니다</h2></div>
      <div class="tx">
        <p>공명은 대구에서 무형유산을 이어가는 사람, 공명인의 공방으로 가는 길입니다. 전수교육관에서 이미 열리는 체험을 날짜와 남은 자리까지 한눈에 보고, 그 자리에서 신청합니다.</p>
        <p>공명인의 무늬와 솜씨를 옮긴 굿즈도 함께 둡니다. 가입은 없습니다. 연락처는 신청하거나 주문할 때만 받습니다.</p>
        <p>다루는 종목은 조각장·소목장(국가무형유산), 창호장·단청장·대고장·모필장·하향주(대구광역시 무형유산) 일곱 가지입니다.</p>
      </div>
    </section>
    <section class="home-sec" aria-labelledby="insta-h">
      <h2 id="insta-h">인스타 모아 보기</h2>
      <p class="sub">매니저가 공명인에게 확인하고 올린 홍보물이 이곳에 모입니다. 지금 보이는 것은 자리를 잡아 둔 예시입니다.</p>
      <div class="insta" id="insta"></div>
    </section>

'''
cut('    <section class="intro">', '    <!-- 작품 상세', HOME)

# 5) 종목 상세: 굿즈 칸, 말 바꾸기
sub('전시실로 돌아가기</button>', '돌아가기</button>')
sub('<b>보존회 확인 뒤 싣습니다</b>', '<b>공명인에게 확인한 뒤 싣습니다</b>')
sub('          <div class="room-next">', '          <div class="room-goods" id="room-goods" hidden></div>\n          <div class="room-next">')

# 6) 메뉴 화면 다섯 개 (옛 클래스·펀딩·게임 구역과 기획 설명 구역 자리)
VIEWS = '''    <!-- 01 원데이 클래스: 목록 → 상세 → 신청 → 완료 -->
    <section class="svc" id="class" aria-labelledby="class-h">
      <div class="svc-head"><h2 id="class-h">원데이 클래스<small>두 시간, 공명인의 공방에서 직접 만들고 들고 갑니다. 날짜와 남은 자리를 보고 고르세요.</small></h2></div>
      <hr class="rule" />
      <ul class="cls" id="class-list"></ul>
      <p class="svc-note">새로 만든 수업이 아니라 전수교육관 등에서 이미 하는 체험을 모았습니다. 클래스 이름과 하는 일은 초안이고, 날짜·금액·정원은 시연용 예시입니다. 실제로는 매니저가 게시한 것만 보입니다.</p>
    </section>
    <section class="svc" id="class-d" aria-label="클래스 상세"></section>

    <!-- 02 굿즈샵: 목록 → 상품 상세 → 주문 → 완료 -->
    <section class="svc" id="goods" aria-labelledby="goods-h">
      <div class="svc-head"><h2 id="goods-h">굿즈샵<small>공명인의 무늬와 솜씨를 일상 물건으로 옮겼습니다.</small></h2></div>
      <div class="shop" id="shop-list"></div>
      <p class="svc-note" style="margin-top:32px">굿즈 시안과 상품 상세는 팀이 직접 만들어 등록합니다. 지금은 사진 자리에 종목의 무늬를 선으로 그려 두었고, 이름·가격·수량은 시연용 예시입니다. 결제와 배송 방식은 아직 정하는 중입니다.</p>
    </section>
    <section class="svc" id="goods-d" aria-label="상품 상세"></section>

    <!-- 03 MBTI 테스트: 아직 만들지 않음 — 자리만 -->
    <section class="svc" id="mbti" aria-labelledby="mbti-h">
      <div class="svc-head"><h2 id="mbti-h">MBTI 테스트<small>나와 닮은 무형유산을 찾는 테스트입니다. 지금 만드는 중입니다.</small></h2></div>
      <div class="mbti">
        <ol class="flow">
          <li><b>여덟 문항에 답하기</b><span>진행 막대를 보며 3분 안에 끝납니다. 이름은 받지 않습니다.</span></li>
          <li><b>결과 유형 보기</b><span>내 유형과 어울리는 종목이 나옵니다.</span></li>
          <li><b>결과 카드 공유하기</b><span>인스타 스토리에 올릴 수 있는 카드로 저장합니다.</span></li>
          <li><b>클래스나 굿즈로 가기</b><span>해 보고 싶다면 클래스, 갖고 싶다면 굿즈샵으로 이어집니다. 아직 없는 종목은 열리면 알림을 받습니다.</span></li>
        </ol>
        <div class="side">
          <p>문항과 결과 유형을 정하는 중이라 아직 시작할 수 없습니다.</p>
          <button class="cta" type="button" disabled>준비 중</button>
          <a class="cta line" href="#/class" style="display:grid;place-items:center;text-decoration:none">먼저 클래스 보기</a>
          <a class="cta line" href="#/goods" style="display:grid;place-items:center;text-decoration:none">굿즈샵 보기</a>
        </div>
      </div>
    </section>

'''
cut('    <!-- 메뉴 01 : 원데이 클래스', '    <dialog class="info" id="info"', VIEWS)

# 7) 옛 신청·펀딩 창은 쓰지 않는다 (신청은 상세 화면의 폼에서)
cut('    <!-- 클래스 신청 / 펀딩 참여 창 -->', '    <!-- 마이페이지', '')

# 8) 마이페이지: 가입이 없으니 이름 칸을 빼고, 펀딩 → 주문
cut('      <div class="mp-me">', '      <div class="mp-sum"', '      <p class="mp-lead">신청한 클래스와 주문한 굿즈를 여기서 확인하고 취소할 수 있어요.</p>\n')
sub('<button role="tab" data-tab="fund" aria-selected="false"><b id="c-fund">0</b><span>펀딩한 굿즈</span></button>',
    '<button role="tab" data-tab="order" aria-selected="false"><b id="c-order">0</b><span>주문한 굿즈</span></button>')
sub('기록은 이 브라우저에 저장되어 다시 열어도 남아 있습니다. 실제 서비스에서는 로그인하면 어느 기기에서나 보입니다.',
    '가입이 없어 기록은 이 브라우저에만 남습니다. 다른 기기에서는 보이지 않아요.')

# 9) 스크립트: 옛 카드·신청 창·마이페이지·메뉴 이동을 새 흐름으로
a = h.index('    // ===== 메뉴 01·02 카드 ====='); end = '    show(viewOf(location.hash));\n'; b = h.index(end, a) + len(end)
h = h[:a] + rd('v41-app.js') + h[b:]
sub("    sheet.addEventListener('close', () => { if (!room.hidden) setTimeout(() => paintRoom(cur), 0); });\n", '')
sub("seat.hidden = true; go.disabled = true; go.textContent = '회차 준비 중';", "seat.hidden = true; go.disabled = false; go.textContent = myNotify(c.id) ? '알림 신청함 — 클래스에서 보기' : '열리면 알림 받기';")
sub("      go.onclick = () => applyClass(c);", "      go.onclick = () => applyClass(c);\n      paintRoomGoods(p.name);")
sub("go.textContent = mine ? '신청함 — 마이페이지에서 보기' : left <= 0 ? '마감' : `${c.t} 신청하기`;", "go.textContent = mine ? '신청함 — 마이페이지에서 보기' : left <= 0 ? '마감' : '클래스 보고 신청하기';")
x = "    openInfo = (h) => { const i = HALL.findIndex((p) => p.name === h.name); if (i >= 0) openRoom(i, null); };\n"
sub(x, x + '    bootV41();\n')
h = h.replace('보유자의', '공명인의').replace('<p class="fine">날짜·금액·정원은 시연용 예시입니다.</p>', '<p class="fine">날짜·금액·정원은 시연용 예시입니다. 신청은 클래스 화면에서 받습니다.</p>')

# v50) 이야기 구역: 스타일과 스크립트를 넣고, 사라진 7종목 카드 칸을 찾지 않게 한다
sub('</head>', '<style>' + rd('v50-story.css') + '</style>\n</head>')
sub("$('h7').innerHTML = HALL.map", "($('h7') || {}).innerHTML = HALL.map")
i = h.rindex('</body>'); h = h[:i] + '<script>\n' + rd('v50-story.js').split("  const box = document.getElementById('ls-list')")[0] + PHOTOS + "  { const ORDER = ['조각장', '소목장', '창호장', '단청장', '대고장', '모필장', '하향주']; STORY.sort((a, b) => ORDER.indexOf(a.h) - ORDER.indexOf(b.h)); }   // 첫 화면의 장인 줄과 같은 순서\n" + rd('v72-path.js') + '</script>\n' + h[i:]

# v51) 한자 이름: 孔明 → 共鳴 (로고 그림은 _작업용/mk-logo51.py 로 만든 images/logo-v51.png)
sub('src="logo.png"', 'src="images/logo-v51.png"')
assert '孔明' in h; h = h.replace('孔明', '共鳴')

# v52) 윗줄(로고·메뉴): 아래로 스크롤하면 위로 올라가 숨고, 위로 스크롤하면 다시 내려온다
sub('</head>', '''<style>
  .topbar { transition: transform .34s cubic-bezier(.3, .7, .2, 1); will-change: transform; }
  body.bar-up .topbar { transform: translateY(-102%); }
  @media (prefers-reduced-motion: reduce) { .topbar { transition: none; } }
</style>
</head>''')
i = h.rindex('</body>'); h = h[:i] + '''<script>
(() => {
  const bar = document.querySelector('.topbar'); if (!bar) return;
  let last = window.scrollY, tick = false;
  const set = (up) => document.body.classList.toggle('bar-up', up);
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = window.scrollY, d = y - last;
      if (y < bar.offsetHeight) set(false);            // 맨 위 근처에서는 늘 보인다
      else if (d > 6) set(true);                       // 내리는 중: 숨긴다
      else if (d < -6) set(false);                     // 올리는 중: 다시 내린다
      if (Math.abs(d) > 6) last = y;
      tick = false;
    });
  }, { passive: true });
  bar.addEventListener('focusin', () => set(false));   // 키보드로 메뉴에 들어오면 보이게
  addEventListener('hashchange', () => { set(false); last = window.scrollY; });
})();
</script>
''' + h[i:]

# v67) 원데이 클래스 목록: 줄 목록 → 종목 탭 + 사진 카드 격자
sub('      <hr class="rule" />\n      <ul class="cls" id="class-list"></ul>', '      <div class="cls-tabs" id="class-tabs" role="group" aria-label="종목으로 고르기"></div>\n      <ul class="cgrid" id="class-list"></ul>')
sub('</head>', '<style>' + rd('v67-class.css') + '</style>\n</head>')
cut('    function renderClassList() {', '    // ===== 02 굿즈샵 목록 =====', """    let clsTab = '전체';
    function renderClassList() {
      const tabs = ['전체', ...new Set(CLASSES.map((c) => c.h))], box = $('class-tabs');
      box.innerHTML = tabs.map((t) => `<button type="button" aria-pressed="${t === clsTab}" data-t="${t}">${t}</button>`).join('');
      box.onclick = (e) => { const b = e.target.closest('button'); if (!b || b.dataset.t === clsTab) return; clsTab = b.dataset.t; renderClassList(); const on = box.querySelector('[aria-pressed="true"]'); on.focus(); on.scrollIntoView({ block: 'nearest', inline: 'center' }); };
      const list = CLASSES.filter((c) => clsTab === '전체' || c.h === clsTab);
      $('class-list').innerHTML = list.map((c) => {
        const p = HALL.find((x) => x.name === c.h), mine = myClass(c.id), left = c.cap ? c.cap - takenNow(c) : 0;
        let tag = '', line = '', off = false, when, pr;
        if (!c.when) { tag = myNotify(c.id) ? '알림 신청함' : '날짜 미정'; line = myNotify(c.id) ? '' : ' line'; when = '열리면 알림을 받을 수 있어요'; pr = '금액 미정'; }
        else {
          if (mine) tag = '신청함'; else if (closed(c)) { tag = '지난 회차'; line = ' line'; off = true; } else if (left <= 0) { tag = '마감'; line = ' line'; off = true; } else if (left <= 3) tag = '마감 임박';
          when = `${fmtWhen(c.when)} · ${left > 0 ? `<b>남은 자리 ${left}</b>` : '자리가 찼어요'}`; pr = `${won(c.price)}<small>1명</small>`;
        }
        return `<li><a href="#/class/${c.id}"${off ? ' class="off"' : ''}>
          <div class="ph">${p ? `<img src="${p.img}" alt="" loading="lazy">` : motif(c.h)}${tag ? `<span class="tag${line}">${tag}</span>` : ''}</div>
          <p class="k">원데이 · ${c.h}</p><h3>${c.t}</h3><p class="when">${when}</p><p class="pr">${pr}</p></a></li>`;
      }).join('') || '<li class="none">이 종목은 아직 열린 클래스가 없어요.</li>';
    }

""")

# v68) 찜: 카드의 하트 + 마이페이지 "찜한 클래스"
sub('</head>', '<style>' + rd('v68-like.css') + '</style>\n</head>')
sub("<p class=\"k\">원데이 · ${c.h}</p><h3>${c.t}</h3><p class=\"when\">${when}</p><p class=\"pr\">${pr}</p></a></li>`;",
    "<p class=\"k\">원데이 · ${c.h}</p><h3>${c.t}</h3><p class=\"when\">${when}</p><p class=\"pr\">${pr}</p></a>" +
    "<button class=\"like\" type=\"button\" data-like=\"${c.id}\" aria-pressed=\"${liked(c.id)}\" aria-label=\"${c.t} 찜하기\">${HEART}</button></li>`;")
sub("    let clsTab = '전체';\n", """    let clsTab = '전체';
    const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5c-4.6-3.7-8-6.9-8-10.6C4 7.1 6 5.2 8.4 5.2c1.5 0 2.8.8 3.6 2c.8-1.2 2.1-2 3.6-2C18 5.2 20 7.1 20 9.9c0 3.700-3.400 6.900-8 10.600z"/></svg>';
    const liked = (id) => (my.likes || []).includes(id);
    function toggleLike(id) {                                   // 찜도 가입 없이 이 브라우저에만 남는다
      const on = !liked(id); my.likes = (my.likes || []).filter((x) => x !== id); if (on) my.likes.push(id);
      commit(on ? '찜했어요' : '', 'like');
      const b = document.querySelector(`#class-list [data-like="${id}"]`); if (b && !mp.open) b.focus();
    }
    $('class-list').addEventListener('click', (e) => { const b = e.target.closest('[data-like]'); if (b) toggleLike(b.dataset.like); });
""")
sub('<button role="tab" data-tab="order" aria-selected="false"><b id="c-order">0</b><span>주문한 굿즈</span></button>',
    '<button role="tab" data-tab="order" aria-selected="false"><b id="c-order">0</b><span>주문한 굿즈</span></button>\n        <button role="tab" data-tab="like" aria-selected="false"><b id="c-like">0</b><span>찜한 클래스</span></button>')
sub("order: my.records.filter((r) => r.type === 'order' && !r.canceled).length };", "order: my.records.filter((r) => r.type === 'order' && !r.canceled).length, like: (my.likes || []).length };")
sub("      order: '아직 주문한 굿즈가 없어요.<br><a href=\"#/goods\" data-mp-close>굿즈샵 보러 가기</a>',\n",
    "      order: '아직 주문한 굿즈가 없어요.<br><a href=\"#/goods\" data-mp-close>굿즈샵 보러 가기</a>',\n      like: '찜한 클래스가 없어요. 카드의 하트를 누르면 여기에 모여요.<br><a href=\"#/class\" data-mp-close>원데이 클래스 보러 가기</a>',\n")
sub("['upcoming', 'attended', 'order'].forEach((k) => { $('c-' + k).textContent = c[k]; });", "['upcoming', 'attended', 'order', 'like'].forEach((k) => { $('c-' + k).textContent = c[k]; });")
sub("      const recs = my.records.filter((r) => tab === 'order' ? r.type === 'order'", """      if (tab === 'like') {
        const ls = (my.likes || []).map((id) => CLASSES.find((c) => c.id === id)).filter(Boolean);
        mpList.innerHTML = ls.length ? ls.map((c) => {
          const left = c.cap ? c.cap - takenNow(c) : 0, st = !c.when ? '날짜 미정' : myClass(c.id) ? '신청함' : closed(c) ? '지난 회차' : left <= 0 ? '마감' : `남은 자리 ${left}`;
          return `<div class="rec"><span class="k">${c.h} · 원데이 클래스</span><span class="st${myClass(c.id) ? ' on' : !c.when || closed(c) || left <= 0 ? ' off' : ''}">${st}</span>
            <h4>${c.t}</h4><p>${c.when ? `${fmtWhen(c.when)} · 1명 ${won(c.price)}` : '회차가 열리면 알림을 받을 수 있어요'}</p>
            <div class="acts"><a href="#/class/${c.id}" data-mp-close>클래스 보기</a><button type="button" data-unlike="${c.id}">찜 빼기</button></div></div>`;
        }).join('') : `<div class="mp-empty">${EMPTY.like}</div>`;
        return;
      }
      const recs = my.records.filter((r) => tab === 'order' ? r.type === 'order'""")
sub("      const b = e.target.closest('[data-act]'); if (!b) return;\n", "      const ul = e.target.closest('[data-unlike]'); if (ul) return toggleLike(ul.dataset.unlike);\n      const b = e.target.closest('[data-act]'); if (!b) return;\n")

# v70) 이야기 구역: 길을 따라 내려가기
sub('<div class="ls-list" id="ls-list"></div>', '<div class="path" id="path"></div>')
sub('</head>', '<style>' + rd('v70-path.css') + rd('v72-photo.css') + '</style>\n</head>')

# v71) 메뉴 이름: MBTI 테스트 → 전생테스트 (주소 #/mbti 는 그대로)
b0 = h.index('<body'); print('MBTI', h[b0:].count('MBTI 테스트')); h = h[:b0] + h[b0:].replace('MBTI 테스트', '전생테스트')

# v74) 소개 글: 전수교육관 교육이 아니라 가볍게 들르는 체험형 원데이 클래스
sub('<p>공명은 대구에서 무형유산을 이어가는 사람, 공명인의 공방으로 가는 길입니다. 전수교육관에서 이미 열리는 체험을 날짜와 남은 자리까지 한눈에 보고, 그 자리에서 신청합니다.</p>',
    '<p>공명은 대구에서 무형유산을 이어가는 사람, 공명인의 공방으로 가는 길입니다. 반지 공방에 들르듯 가볍게 와서 두 시간 동안 직접 만들어 보는 원데이 클래스를 엽니다. 날짜와 남은 자리를 한눈에 보고, 그 자리에서 신청합니다.</p>')
sub('<p>공명인의 무늬와 솜씨를 옮긴 굿즈도 함께 둡니다. 가입은 없습니다. 연락처는 신청하거나 주문할 때만 받습니다.</p>',
    '<p>굿즈에서도 장인의 손길을 만날 수 있습니다. 공명인의 무늬와 솜씨를 매일 쓰는 물건에 담았습니다. 가입은 없습니다. 연락처는 신청하거나 주문할 때만 받습니다.</p>')
sub('        <p>다루는 종목은 조각장·소목장(국가무형유산), 창호장·단청장·대고장·모필장·하향주(대구광역시 무형유산) 일곱 가지입니다.</p>\n', '')
sub('새로 만든 수업이 아니라 전수교육관 등에서 이미 하는 체험을 모았습니다. 클래스 이름과 하는 일은 초안이고,', '클래스 이름과 하는 일은 초안이고,')

# v75) 클래스 장소: 아직 정해지지 않음
sub('대구 무형유산 전수교육관 공방', '장소 미정', 2)

# v76) 인스타 모아 보기 빼기
cut('    <section class="home-sec" aria-labelledby="insta-h">', '    <!-- 작품 상세', '')
sub("$('insta').innerHTML = posts.map", "($('insta') || {}).innerHTML = posts.map")
# v76) 굿즈샵 찜
sub('</head>', '<style>' + rd('v76-like.css') + '</style>\n</head>')
sub("""        return `<a href="#/goods/${g.id}"${out ? ' class="out"' : ''}>""", """        return `<div class="sitem"><a href="#/goods/${g.id}"${out ? ' class="out"' : ''}>""")
sub("""<p class="n">${g.h}</p><h3>${g.t}</h3><p class="p">${won(g.price)}</p></a>`;""",
    """<p class="n">${g.h}</p><h3>${g.t}</h3><p class="p">${won(g.price)}</p></a><button class="like" type="button" data-like="${g.id}" aria-pressed="${liked(g.id)}" aria-label="${g.t} 찜하기">${HEART}</button></div>`;""")
sub("    $('class-list').addEventListener('click', (e) => { const b = e.target.closest('[data-like]'); if (b) toggleLike(b.dataset.like); });",
    "    ['class-list', 'shop-list'].forEach((id) => $(id).addEventListener('click', (e) => { const b = e.target.closest('[data-like]'); if (b) toggleLike(b.dataset.like); }));")
sub("const b = document.querySelector(`#class-list [data-like=\"${id}\"]`); if (b && !mp.open) b.focus();", "const b = document.querySelector(`[data-like=\"${id}\"]`); if (b && !mp.open) b.focus();")
sub('<b id="c-like">0</b><span>찜한 클래스</span>', '<b id="c-like">0</b><span>찜</span>')
sub("like: '찜한 클래스가 없어요. 카드의 하트를 누르면 여기에 모여요.<br><a href=\"#/class\" data-mp-close>원데이 클래스 보러 가기</a>',",
    "like: '찜한 것이 없어요. 클래스나 굿즈 카드의 하트를 누르면 여기에 모여요.<br><a href=\"#/class\" data-mp-close>원데이 클래스 보러 가기</a> · <a href=\"#/goods\" data-mp-close>굿즈샵 보러 가기</a>',")
sub("        const ls = (my.likes || []).map((id) => CLASSES.find((c) => c.id === id)).filter(Boolean);\n        mpList.innerHTML = ls.length ? ls.map((c) => {\n",
    """        const ls = (my.likes || []).map((id) => CLASSES.find((c) => c.id === id) || GOODS.find((g) => g.id === id)).filter(Boolean);
        mpList.innerHTML = ls.length ? ls.map((c) => {
          if (GOODS.includes(c)) { const out = stockNow(c) <= 0;
            return `<div class="rec"><span class="k">${c.h} · 굿즈</span><span class="st${out ? ' off' : ''}">${out ? '품절' : '판매 중'}</span>
              <h4>${c.t}</h4><p>${won(c.price)} · ${c.parts}</p>
              <div class="acts"><a href="#/goods/${c.id}" data-mp-close>굿즈 보기</a><button type="button" data-unlike="${c.id}">찜 빼기</button></div></div>`; }
""")

# v79) 이야기 구역 끝: 굿즈샵으로 가는 버튼
sub('<a class="go" href="#/class">원데이 클래스 보기</a>', '<span class="gos"><a class="go" href="#/class">원데이 클래스 보기</a><a class="go line" href="#/goods">굿즈샵 구경하기</a></span>')
sub('</head>', """<style>
  .ls-end .gos { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
  .ls-end .gos .go { margin-top: 0; }
  .ls-end .go.line { color: #000; background: #fff; }
  .ls-end .go.line:hover, .ls-end .go.line:focus-visible { color: #fff; background: #000; }
</style>
</head>""")

# v80) 장인 실루엣 그림을 문서에 넣는다(hero-v80.js가 window.GM_SIL로 읽는다)
import base64 as _b64
_SIL = {'조각장': 'jogak', '소목장': 'somok', '창호장': 'changho', '단청장': 'dancheong', '대고장': 'daego', '모필장': 'mopil', '하향주': 'hahyang'}
_sil = ', '.join("'%s': 'data:image/webp;base64,%s'" % (n, _b64.b64encode(open('../images/silhouette-soft/%s.webp' % f, 'rb').read()).decode()) for n, f in _SIL.items())
h = h.replace('</head>', '<script>window.GM_SIL = {' + _sil + '};</script>\n</head>', 1)

# v85) 원데이 클래스 내용: 팀 기획 자료(클래스명·완성품·날짜·시간·대상·참가비·정원·진행 순서·준비물·환불)
cut('const CLASSES = [', '    const GOODS = [', rd('v85-classes.js').rstrip('\n') + '\n')
sub("[['날짜', `${fmtWhen(c.when)} · 두 시간`], ['장소', PLACE], ['금액', `1명 ${won(c.price)}`],",
    "[['날짜', `${fmtWhen(c.when)} · ${fmtMin(c.min)}`], ['장소', PLACE], ['진행', `${c.who} ${c.h} 보유자`], ['대상', c.age], ['금액', `1명 ${won(c.price)} · 재료비 포함`],")
sub("<section class=\"dt-sec\"><h3>남는 것</h3><p>${c.k}. 만든 것은 그날 들고 갑니다.</p></section>",
    """<section class="dt-sec"><h3>남는 것</h3><p>${c.k}. ${c.keep || '만든 것은 그날 들고 갑니다.'}</p></section>
          <section class="dt-sec"><h3>준비물</h3><dl class="dt-kv"><div><dt>드리는 것</dt><dd>${c.give.join(', ')}</dd></div><div><dt>가져올 것</dt><dd>${c.bring.length ? c.bring.join(', ') : '없어요. 몸만 오세요.'}</dd></div></dl></section>
          <section class="dt-sec"><h3>신청과 환불</h3><dl class="dt-kv"><div><dt>신청 마감</dt><dd>클래스 하루 전까지. ${c.cap}명이 차면 먼저 마감합니다.</dd></div><div><dt>여는 인원</dt><dd>3명 이상 모이면 엽니다.</dd></div><div><dt>환불</dt><dd>3일 전까지 전액, 2일 전 90%, 1일 전 70%. 당일 취소와 10분 넘는 지각은 환불하지 않습니다.</dd></div></dl></section>""")
sub("<div class=\"dt-wait\"><b>공명인에게 확인한 뒤 싣습니다</b>${p.story}</div></section>",
    "<blockquote class=\"dt-say\"><p>“${c.say[0]}”</p><cite>${c.who} ${c.h} 보유자 · ${c.say[1]}</cite></blockquote><div class=\"dt-wait\"><b>공명인에게 확인한 뒤 싣습니다</b>${p.story}</div></section>")
sub("클래스 이름과 하는 일은 초안이고, 날짜·금액·정원은 시연용 예시입니다. 실제로는 매니저가 공명인에게 확인하고 게시한 것만 보입니다.",
    "클래스 내용은 팀 기획안 초안입니다. 날짜·금액·정원·환불 기준은 임시값이고 남은 자리는 시연용 숫자입니다. 실제로는 매니저가 공명인에게 확인하고 게시한 것만 보입니다.")
sub("클래스 이름과 하는 일은 초안이고, 날짜·금액·정원은 시연용 예시입니다. 실제로는 매니저가 게시한 것만 보입니다.",
    "클래스 내용은 팀 기획안 초안입니다. 날짜·금액·정원은 임시값이고 남은 자리는 시연용 숫자입니다. 실제로는 매니저가 게시한 것만 보입니다.")
sub("<small>두 시간, 공명인의 공방에서 직접 만들고 들고 갑니다. 날짜와 남은 자리를 보고 고르세요.</small>",
    "<small>한두 시간, 공명인과 함께 직접 만들고 들고 갑니다. 날짜와 남은 자리를 보고 고르세요.</small>")
sub("두 시간짜리 원데이 클래스는 그 선 끝에 서 보는", "한두 시간짜리 원데이 클래스는 그 선 끝에 서 보는")
sub("가볍게 와서 두 시간 동안 직접 만들어 보는", "가볍게 와서 한두 시간 동안 직접 만들어 보는")
sub('</head>', """<style>
  .dt-kv { margin: 0; }
  .dt-kv > div { display: grid; grid-template-columns: 6.5em 1fr; gap: 12px; padding: 11px 0; border-bottom: 1px solid rgba(0,0,0,.12); font-size: clamp(16px, 1.1vw, 18px); line-height: 1.6; }
  .dt-kv dt { color: var(--muted); }
  .dt-kv dd { margin: 0; }
  .dt-say { margin: 0 0 18px; }
  .dt-say p { margin: 0; font-family: var(--serif); font-size: clamp(19px, 1.6vw, 24px); line-height: 1.6; letter-spacing: -.02em; }
  .dt-say cite { display: block; margin-top: 10px; font-style: normal; font-size: 14px; color: var(--muted); }
</style>
</head>""")

# v86) 홈 소개 글: 비유를 빼고 있는 그대로
sub('<p>공명은 대구에서 무형유산을 이어가는 사람, 공명인의 공방으로 가는 길입니다. 반지 공방에 들르듯 가볍게 와서 한두 시간 동안 직접 만들어 보는 원데이 클래스를 엽니다. 날짜와 남은 자리를 한눈에 보고, 그 자리에서 신청합니다.</p>',
    '<p>공명은 대구에서 무형유산을 이어 온 장인을 만나는 곳입니다. 열몇 살에 처음 연장을 잡던 날부터 오늘까지, 일곱 분이 걸어온 길을 사진과 글로 따라가 볼 수 있습니다.</p>')
sub('<p>굿즈에서도 장인의 손길을 만날 수 있습니다. 공명인의 무늬와 솜씨를 매일 쓰는 물건에 담았습니다. 가입은 없습니다. 연락처는 신청하거나 주문할 때만 받습니다.</p>',
    '<p>그 길 끝에서는 장인을 직접 뵐 수 있습니다. 장인이 진행하는 원데이 클래스에서 한두 시간, 그 손길을 곁에서 보고 따라 만들어 봅니다.</p>')

# v86) 장인 소개 화면: 큰 그림 한 장 → 사진 벽(보유자 + 작품), 장인 이야기 자리 → 걸어온 길
sub('<figure class="room-ph"><img id="room-img" alt="" /><figcaption id="room-credit"></figcaption></figure>',
    '<div class="room-gal"><figure class="gal-main"><span class="gal-mat"><img id="room-img" alt="" /></span><figcaption id="room-credit"></figcaption></figure><div class="gal-side" id="room-gal"></div></div>')
cut('          <section class="room-sec"><h3>장인 이야기</h3>', '          <p class="room-src">',
    '          <section class="room-sec"><h3>걸어온 길</h3>\n            <div class="room-path"><div id="room-path"></div><p class="room-psrc" id="room-psrc"></p><p class="room-pnote">전수교육관 자료와 언론 보도를 바탕으로 정리했습니다. 공명인께 확인받은 뒤 고쳐 싣겠습니다.</p></div>\n          </section>\n')
sub('    // ===== 작품 상세 (누르면 확대) =====', rd('v87-room.js') + '    // ===== 작품 상세 (누르면 확대) =====')
sub("roomImg.src = p.img; roomImg.alt = `${p.name} 유형 예시 — ${p.work}`;",
    "const gm = paintRoomX(p.name); roomImg.src = gm[0]; roomImg.alt = gm[1] + (gm[2] ? ' — ' + gm[2] : '');")
cut("      document.getElementById('room-credit').textContent = `유형 예시", "      document.getElementById('room-name').textContent", '')
sub("      document.getElementById('room-story').textContent = p.story;\n", '')
sub('fly(fromImg, roomImg, () =>', 'fly(null, roomImg, () =>')
sub('</head>', """<style>
  /* v86 — 장인 소개: 어두운 벽에 건 사진 세 점 */
  .room-gal { position: relative; overflow: hidden; background: var(--night); color: var(--white);
    padding: clamp(96px, 12svh, 132px) var(--pad) clamp(36px, 5svh, 60px);
    display: flex; justify-content: center; align-items: flex-end; gap: clamp(28px, 4.5vw, 84px); }
  .room-gal::before { content: ""; position: absolute; inset: 0; background: radial-gradient(60% 70% at 50% 30%, rgba(255,255,255,.13), transparent 72%); pointer-events: none; }
  .room-gal figure { position: relative; margin: 0; }
  .gal-side { display: flex; align-items: flex-end; gap: clamp(24px, 3.5vw, 64px); }
  .gal-mat { display: block; background: #fff; padding: clamp(8px, 1vw, 16px); box-shadow: 0 34px 70px rgba(0,0,0,.7); }
  .gal-mat img { display: block; width: auto; height: auto; filter: grayscale(1) contrast(1.04); }
  .gal-main img { max-height: 50svh; max-width: 32vw; }
  .gal-f img { max-height: 27svh; max-width: 22vw; }
  .gal-f:first-child { margin-bottom: clamp(18px, 5svh, 56px); }
  .room-gal figcaption { margin-top: 14px; font-size: 13px; line-height: 1.55; color: rgba(255,255,255,.6); max-width: 22em; }
  .room-gal figcaption b { display: block; font-size: 15px; font-weight: 500; color: var(--white); }
  .room.zooming #room-img { visibility: hidden; }
  .room-path p { margin-bottom: 1.15em; }
  .room-path p.q { font-family: var(--serif); font-weight: 300; padding-left: 18px; border-left: 2px solid var(--black); }
  .room-sec .room-psrc, .room-sec .room-pnote { margin: 0; font-size: 14px; line-height: 1.7; color: var(--muted); }
  .room-psrc a { color: var(--black); text-underline-offset: 3px; }
  @media (max-width: 860px) {
    .room-gal { flex-direction: column; align-items: center; gap: 28px; padding-top: 92px; }
    .gal-main img { max-height: 44svh; max-width: 74vw; }
    .gal-side { gap: 16px; align-items: flex-start; }
    .gal-f img { max-height: 24svh; max-width: 36vw; }
    .gal-f:first-child { margin-bottom: 0; }
    .room-gal figcaption { max-width: 36vw; }
    .gal-main figcaption { max-width: 74vw; }
  }
</style>
</head>""")

# v87) 걸어온 길 글 사이에 들어가는 작업 장면 사진
sub('</head>', """<style>
  .room-path .path-ph { margin: 1.9em 0 2.1em; max-width: 40em; }
  .path-ph > span { display: flex; gap: 12px; }
  .path-ph img { display: block; width: 100%; height: auto; filter: grayscale(1) contrast(1.04); }
  .path-ph.mid { max-width: 22em; }
  .path-ph.pair { max-width: 26em; }
  .path-ph.pair img { width: calc(50% - 6px); }
  .path-ph figcaption { margin-top: 10px; padding-left: 12px; border-left: 1px solid var(--black); font-size: 14px; line-height: 1.6; color: rgba(0,0,0,.78); }
  .path-ph figcaption small { display: block; font-size: 13px; color: var(--muted); }
</style>
</head>""")

# v88) 장인 소개 화면 사진: 흑백 필터를 빼고 원래 색으로
sub('</head>', '<style>\n  .gal-mat img, .path-ph img { filter: none; }\n</style>\n</head>')

# v89) 원데이 클래스 상세: 팀 기획안 조사를 바탕으로 자세히
sub('    function renderClass(id) {', rd('v89-classdetail.js') + '    function renderClass(id) {')
cut('<figure class="dt-ph"><img src="${p.img}"', '          <p class="dt-note">클래스 내용은 팀 기획안 초안입니다.', '${classDetailHTML(c)}\n')
sub('<p class="dt-note">클래스 내용은 팀 기획안 초안입니다. 날짜·금액·정원·환불 기준은 임시값이고 남은 자리는 시연용 숫자입니다. 실제로는 매니저가 공명인에게 확인하고 게시한 것만 보입니다.</p>', '<section class="dt-sec"><h3>신청과 환불</h3><dl class="dt-kv"><div><dt>신청 마감</dt><dd>클래스 하루 전까지. ${c.cap}명이 차면 먼저 마감합니다.</dd></div><div><dt>여는 인원</dt><dd>3명 이상 모이면 엽니다.</dd></div><div><dt>환불</dt><dd>3일 전까지 전액, 2일 전 90%, 1일 전 70%. 당일 취소와 10분 넘는 지각은 환불하지 않습니다.</dd></div></dl></section>\n          <p class="dt-note">클래스 내용은 팀 기획안 초안을 바탕으로 정리했습니다. 날짜·금액·정원·환불 기준은 임시값이고 남은 자리는 시연용 숫자입니다. 진행 시간, 안전, 관리법은 비슷한 수업 사례를 참고한 초안이라 장인께 확인한 뒤 고쳐 싣습니다.</p>')
sub('</head>', '<style>\n' + rd('v89-classdetail.css') + '</style>\n</head>')

# v90) 신청 칸 비우기: 이름·연락처를 기억해 다시 채우지 않고, 이미 저장된 값도 지운다
sub("    let my = load() || { records: [], who: null };", "    let my = load() || { records: [], who: null };\n    if (my.who) { my.who = null; try { localStorage.setItem(KEY, JSON.stringify(my)); } catch {} }   // v90: 지난번 이름·연락처는 남기지 않는다")
sub("      const w = my.who || {};\n", "")
sub('autocomplete="name" maxlength="20" value="${esc(w.name || \'\')}"', 'autocomplete="off" maxlength="20"')
sub('autocomplete="tel" maxlength="13" placeholder="010-0000-0000" value="${esc(w.tel || \'\')}"', 'autocomplete="off" maxlength="13" placeholder="010-0000-0000"')
sub("        my.who = { name, tel: tel.value };\n", "")

# v91) 반짝이는 칸, 휴대폰 버튼 자리
sub('</head>', '<style>\n' + rd('v114-add.css') + '</style>\n</head>')

# v92·v94) 첫 화면 안내 한 줄(v94: 제목 아래), 문 옆 안내
sub('일곱 장인의 방</p></div>', '일곱 장인의 방</p></div>')
sub('<a href="#/mbti">전생테스트 시작</a></div>', '<a href="#/mbti">전생테스트 시작</a></div><p class="ch-poke">창호지를 뚫어 보세요</p>')

# v97·v98) 윗줄 메뉴 "04 장인 소개" → 장인 소개 화면(#/jangin)
sub('<a href="#/class"><span class="mi">01</span>원데이 클래스</a>\n        <a href="#/goods"><span class="mi">02</span>굿즈샵</a>\n        <a href="#/mbti"><span class="mi">03</span>전생테스트</a>\n      </nav>', '<a href="#/jangin"><span class="mi">01</span>장인 소개</a>\n        <a href="#/class"><span class="mi">02</span>원데이 클래스</a>\n        <a href="#/goods"><span class="mi">03</span>굿즈샵</a>\n        <a href="#/mbti"><span class="mi">04</span>전생테스트</a>\n      </nav>')
sub("const MENU = { class: '원데이 클래스', goods: '굿즈샵', mbti: '전생테스트' };", "const MENU = { class: '원데이 클래스', goods: '굿즈샵', mbti: '전생테스트', jangin: '장인 소개' };")
sub('    <!-- 01 원데이 클래스: 목록 → 상세 → 신청 → 완료 -->', """    <!-- 04 장인 소개: 일곱 장인을 모아 보고, 누르면 그 장인의 방이 열린다 (v98) -->
    <section class="svc" id="jangin" aria-labelledby="jangin-h">
      <div class="svc-head"><h2 id="jangin-h">장인 소개<small>대구에서 무형유산을 이어 온 일곱 분입니다. 사진이나 소개 보기를 누르면 그분이 걸어온 길을 볼 수 있습니다.</small></h2></div>
      <ul class="jg-list" id="jangin-list"></ul>
    </section>

    <!-- 01 원데이 클래스: 목록 → 상세 → 신청 → 완료 -->""")
sub('    function renderClass(id) {', rd('v98-jangin.js') + '    function renderClass(id) {')
sub("      if (now.v === 'class') renderClassList();", "      if (now.v === 'class') renderClassList();\n      if (now.v === 'jangin') renderJangin();")

# v103) 안내 문구를 장인 탭 위로
sub('<div class="ch-sill"><nav class="g3-nav"', '<div class="ch-sill"><p class="ch-tabhint">버튼을 눌러 장인 분들의 방을 구경해 보세요</p><nav class="g3-nav"')

for bad in ['펀딩', '미니게임', '운영관리자', 'joinFund', 'openSheet']:
    assert bad not in h[h.index('<body'):], bad
io.open('공명v114.html', 'w', encoding='utf-8').write(h)
print('v114 ok', len(h))
