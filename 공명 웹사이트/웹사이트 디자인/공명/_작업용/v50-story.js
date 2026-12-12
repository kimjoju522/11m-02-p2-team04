// v50 — 홈 아래 "이어지는 선".
// 내용은 _작업용/자료조사/무형유산-7종목-조사-2026-12-10.md (국가유산포털·전수교육관·언론 보도)에서 가져왔다. 지어낸 것은 없다.
// 큰 문장(big)은 그 사실을 우리 말로 쓴 것이고, 장인이 직접 한 말(say)은 본인 확인을 거친 것만 싣는다(지금은 한 종목만 예시로 넣음).
// chain: [이름, 설명, 종류] 와 선 종류('s' 이어짐 / 'd' 불확실 / 'g:글자' 비어 있음)를 번갈아 적는다. 종류 me = 지금의 보유자, none = 아직 없는 자리
(() => {
  const STORY = [
    { h: '모필장', hj: '毛筆匠', kind: '대구광역시 무형유산', who: '이인훈',
      big: '붓 한 자루에 백오십 번 넘게 손이 갑니다. 할아버지가 하던 일을, 이제 아들이 받고 있습니다.',
      chain: [['이달호', '할아버지'], 's', ['이상재', '아버지'], 's', ['이인훈', '열여섯에 시작', 'me'], 's', ['이석현', '아들 · 전승교육사']],
      num: '150여 번', cap: '붓 한 자루에 가는 손길',
      say: ['붓은 만들수록 더 어려워져요.', '이인훈 · 매일신문 2010.08.12'],
      src: ['매일신문 2010.08.12', 'https://www.imaeil.com/page/view/2010081209500832074'] },
    { h: '조각장', hj: '彫刻匠', kind: '국가무형유산', who: '김용운',
      big: '금속에 무늬 하나를 새겨 넣는 데, 짧으면 한두 달, 길면 한 해가 넘게 걸립니다.',
      chain: [['송재환', '스승'], 's', ['김용운', '1973년 입문', 'me'], 's', ['두 자녀', '곁에서 기술을 받는 중']],
      num: '1~3점', cap: '한 해에 완성하는 작품',
      src: ['매일신문 2020.10.11', 'https://www.imaeil.com/page/view/2020101115413319072'] },
    { h: '소목장', hj: '小木匠', kind: '국가무형유산', who: '엄태조',
      big: '먹감나무는 개흙에 삼 년을 묻고, 다시 사오 년을 말린 뒤에야 가구가 됩니다.',
      chain: [['강대규', '스승'], 's', ['엄태조', '1944년생', 'me'], 's', ['엄동환', '아들 · 이수자']],
      num: '7~8년', cap: '나무가 쓰이기까지 기다리는 시간',
      src: ['월간원광 2021.10.13', 'http://www.m-wonkwang.org/news/articleView.html?idxno=5120'] },
    { h: '대고장', hj: '大鼓匠', kind: '대구광역시 무형유산', who: '김종문',
      big: '북통이 될 나무는 두 해 넘게 볕에 말립니다. 그 북을 만드는 사람은 아흔을 넘겼습니다.',
      chain: [['이수봉', ''], 's', ['이원석', '스승'], 's', ['김종문', '1947년 입문', 'me'], 's', ['김기웅 · 권태숙', '아들과 며느리 · 전승교육사']],
      num: '1947년', cap: '북 만드는 일을 시작한 해',
      src: ['대구무형유산전수교육관', 'https://dgmh.co.kr/~daegojang'] },
    { h: '단청장', hj: '丹靑匠', kind: '대구광역시 무형유산', who: '전연호',
      big: '앞선 보유자가 세상을 떠난 뒤, 이 자리는 여덟 해 동안 비어 있었습니다.',
      chain: [['조정우', '2012년 별세'], 'g:8년 동안 보유자 없음', ['전연호', '2020년 보유자 인정', 'me'], 's', ['박현수', '전승교육사']],
      num: '8년', cap: '보유자 자리가 비어 있던 시간',
      src: ['국가유산포털 전승자 정보', 'https://www.heritage.go.kr/heri/cul/selectJunsList.do?ccjuKdcd=22&ccjuAsno=0000140000000&ccjuCtcd=22'] },
    { h: '창호장', hj: '窓戶匠', kind: '대구광역시 무형유산', who: '이종한',
      big: '열두세 살에 잡은 나무를 예순 해 가까이 놓지 않았습니다. 그 뒤를 맡을 사람은 아직 정해지지 않았습니다.',
      chain: [['백상운', '스승 · 15년을 배움'], 's', ['이종한', '1963년 입문', 'me'], 'd', ['전승교육사 없음', '이수자 1명 · 전수생 3명', 'none']],
      num: '0명', cap: '뒤를 이을 전승교육사',
      src: ['대구무형유산전수교육관', 'https://dgmh.co.kr/~changhojang'] },
    { h: '하향주', hj: '荷香酒', kind: '대구광역시 무형유산', who: '박환희',
      big: '한 병이 나오기까지 넉 달이 걸리는 술입니다. 2020년부터는 빚어지지 않고 있습니다.',
      chain: [['김필순', '어머니 · 2008년 작고'], 's', ['박환희', '2010년 보유자 인정', 'me'], 'g:2020년 생산 중단 · 2022년 제조장 매각', ['다시 빚을 자리', '고령에서 준비 중', 'none']],
      num: '120~130일', cap: '술 한 병이 나오는 데',
      src: ['영남일보 2022.07.05', 'https://www.yeongnam.com/web/view.php?key=20220705010000510'] },
  ];
  const box = document.getElementById('ls-list'); if (!box) return;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  box.innerHTML = STORY.map((s) => `
    <article class="ls">
      <div class="ls-id"><h3>${s.h}</h3><span class="hj" aria-hidden="true">${s.hj}</span><p class="who">${s.who}<small>${s.kind} 보유자</small></p></div>
      <div>
        <p class="ls-big">${esc(s.big)}</p>
        <ol class="ln" aria-label="${s.h}이 이어져 온 길">${s.chain.map((c) => typeof c === 'string'
          ? `<li class="lk${c[0] === 'd' ? ' dash' : c[0] === 'g' ? ' gap' : ''}"${c[0] === 's' ? ' aria-hidden="true"' : ''}>${c[0] === 'g' ? `<i>${esc(c.slice(2))}</i>` : c[0] === 'd' ? '<i>아직 이어지지 않음</i>' : ''}</li>`
          : `<li class="nd${c[2] ? ' ' + c[2] : ''}"><b>${esc(c[0])}</b>${c[1] ? `<small>${esc(c[1])}</small>` : ''}</li>`).join('')}</ol>
        <div class="ls-foot">
          <p class="ls-num"><b>${esc(s.num)}</b><span>${esc(s.cap)}</span></p>
          ${s.say ? `<blockquote class="ls-say"><p>“${esc(s.say[0])}”</p><cite>${esc(s.say[1])}</cite></blockquote>`
                  : `<div class="ls-say wait"><p>장인이 직접 한 말 한 줄이 들어갈 자리입니다. 본인 확인을 거친 뒤 싣습니다.</p></div>`}
        </div>
        <p class="ls-more"><button type="button" data-room="${s.h}">${s.h} 소개 보기</button><a href="${s.src[1]}" target="_blank" rel="noopener">출처: ${esc(s.src[0])}</a></p>
      </div>
    </article>`).join('');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.35 });
  box.querySelectorAll('.ls').forEach((el) => io.observe(el));
})();
