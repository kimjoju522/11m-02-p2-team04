/* 언어 바꾸기 (사용자 결정 2026-12-14): 로그인·회원가입·마이 옆 지구본 버튼에서 한국어·English·日本語·中文 을 고른다.
   글은 한국어로만 쓰고, 다른 언어는 Google 웹사이트 번역이 화면을 그때그때 옮긴다(DB에서 불러온 클래스·굿즈 글까지).
   고른 언어는 googtrans 쿠키에 두고 새로 불러온다 — 번역기가 그 쿠키를 읽어 처음부터 그 언어로 보여 준다. */
(function () {
  'use strict';
  const LANGS = [
    { code: 'ko', label: '한국어', short: 'KO' },
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'ja', label: '日本語', short: 'JA' },
    { code: 'zh-CN', label: '中文', short: 'ZH' }
  ];
  const now = () => {
    const m = document.cookie.match(/(?:^|;\s*)googtrans=\/ko\/([^;]+)/);
    const c = m ? decodeURIComponent(m[1]) : 'ko';
    return LANGS.find((l) => l.code === c) || LANGS[0];
  };
  const cur = now();

  /* 쿠키는 이 주소(host)와 상위 도메인 양쪽에 남을 수 있어서 지울 때 둘 다 지운다 */
  function setLang(code) {
    const host = location.hostname, past = 'expires=Thu, 01 Jan 1970 00:00:00 GMT';
    ['', '; domain=' + host, '; domain=.' + host].forEach((d) => { document.cookie = 'googtrans=; path=/' + d + '; ' + past; });
    if (code !== 'ko') document.cookie = 'googtrans=/ko/' + code + '; path=/';
    location.reload();
  }

  const globe = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9M12 3c-2.6 2.5-4 5.6-4 9s1.4 6.5 4 9M4.6 7.5h14.8M4.6 16.5h14.8"/></svg>';
  const chev = '<svg class="lg-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  function mount() {
    const right = document.querySelector('.topbar .right');
    if (!right || document.getElementById('lang')) return;
    const box = document.createElement('div');
    box.className = 'lang notranslate';
    box.id = 'lang';
    box.setAttribute('translate', 'no');
    box.innerHTML = `<button type="button" class="lg-btn" aria-haspopup="true" aria-expanded="false" aria-label="언어 바꾸기, 지금 ${cur.label}">${globe}<span class="lg-full">${cur.label}</span><span class="lg-short">${cur.short}</span>${chev}</button>
      <ul class="lg-menu" role="menu" hidden>${LANGS.map((l) => `<li role="none"><button type="button" role="menuitemradio" aria-checked="${l.code === cur.code}" lang="${l.code}" data-lang="${l.code}">${l.label}</button></li>`).join('')}</ul>`;
    right.prepend(box);
    const btn = box.querySelector('.lg-btn'), menu = box.querySelector('.lg-menu');
    const open = (on) => { menu.hidden = !on; btn.setAttribute('aria-expanded', String(on)); if (on) (menu.querySelector('[aria-checked="true"]') || menu.querySelector('button')).focus(); };
    btn.addEventListener('click', () => open(menu.hidden));
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lang]');
      if (!b) return;
      if (b.dataset.lang === cur.code) { open(false); btn.focus(); return; }
      setLang(b.dataset.lang);
    });
    menu.addEventListener('keydown', (e) => {
      const items = [...menu.querySelectorAll('button')], i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) open(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });
  }

  /* 자동 번역이 뜻을 틀리게 옮기는 글은 미리 정한 번역으로 바꾸고, 번역기가 다시 손대지 않게 막는다 */
  const FIX = {
    en: { '처음으로': 'Home', '무형유산 보유자': 'Heritage Holders', '정원': 'Capacity', '진행': 'Led by', '대상': 'For', '금액': 'Price', '장소': 'Place', '날짜': 'Date', '남은 자리': 'Seats left', '들고 가는 것': 'You take home', '가져가는 것': 'You take home', '알아보기': '· Learn more', '소개 보기': '· About', '문살 너머,': 'Beyond the lattice,', '일곱 장인의 방': 'rooms of seven artisans', '맥이 끊기면, 역사 하나가 사라집니다': 'When the line breaks, a piece of history disappears', '전생 테스트': 'Past-life test', '전생 테스트 시작': 'Start the past-life test', '로그인': 'Log in', '회원가입': 'Sign up' },
    ja: { '처음으로': 'ホーム', '정원': '定員', '진행': '講師', '대상': '対象', '금액': '料金', '장소': '場所', '날짜': '日時', '남은 자리': '残り席', '들고 가는 것': '持ち帰るもの', '가져가는 것': '持ち帰るもの', '알아보기': 'について', '소개 보기': 'の紹介', '문살 너머,': '格子戸の向こう、', '일곱 장인의 방': '七人の職人の部屋', '맥이 끊기면, 역사 하나가 사라집니다': '受け継ぐ人が途絶えれば、歴史がひとつ消えます', '전생 테스트': '前世テスト', '전생 테스트 시작': '前世テストを始める' },
    'zh-CN': { '처음으로': '首页', '정원': '名额', '진행': '主讲', '대상': '对象', '금액': '价格', '장소': '地点', '날짜': '日期', '남은 자리': '剩余名额', '들고 가는 것': '带走的作品', '가져가는 것': '带走的作品', '알아보기': '了解更多', '소개 보기': '介绍', '문살 너머,': '穿过格子窗，', '일곱 장인의 방': '七位工匠的房间', '맥이 끊기면, 역사 하나가 사라집니다': '传承一旦中断，一段历史就会消失', '전생 테스트': '前世测试', '전생 테스트 시작': '开始前世测试' }
  };
  /* 장인 이름·종목 이름은 번역기가 엉뚱하게 옮긴다(대고장 → 'Great failure', 소목장 → '牧場', 이종한 → '異種').
     글 속 어디에 있든 정한 표기로 바꿔 끼우고 번역기가 손대지 않게 막는다. 한자만 있는 글(彫刻匠 등)도 그대로 둔다 */
  const RR = { '김용운': 'Kim Yong-un', '엄태조': 'Eom Tae-jo', '이종한': 'Lee Jong-han', '전연호': 'Jeon Yeon-ho', '김종문': 'Kim Jong-mun', '이인훈': 'Lee In-hun', '박환희': 'Park Hwan-hee' };
  const NAMES = {
    en: Object.assign({ '조각장': 'Metal Engraver', '소목장': 'Woodworker', '창호장': 'Lattice Maker', '단청장': 'Dancheong Painter', '대고장': 'Drum Maker', '모필장': 'Brush Maker', '하향주': 'Hahyangju' }, RR),
    ja: { '조각장': '彫刻匠', '소목장': '小木匠', '창호장': '窓戸匠', '단청장': '丹青匠', '대고장': '大鼓匠', '모필장': '毛筆匠', '하향주': '荷香酒', '소목': '小木', '창호': '窓戸', '단청': '丹青', '모필': '毛筆', '김용운': 'キム・ヨンウン', '엄태조': 'オム・テジョ', '이종한': 'イ・ジョンハン', '전연호': 'チョン・ヨンホ', '김종문': 'キム・ジョンムン', '이인훈': 'イ・インフン', '박환희': 'パク・ファニ' },
    'zh-CN': Object.assign({ '조각장': '雕刻匠', '소목장': '小木匠', '창호장': '窗户匠', '단청장': '丹青匠', '대고장': '大鼓匠', '모필장': '毛笔匠', '하향주': '荷香酒', '소목': '小木', '창호': '窗户', '단청': '丹青', '모필': '毛笔' }, RR)
  };
  const keep = (text) => {
    const s = document.createElement('span');
    s.className = 'notranslate gm-nm';
    s.setAttribute('translate', 'no');
    s.textContent = text;
    return s;
  };
  const HANJA = /^[\u3400-\u9FFF\uF900-\uFAFF\s·]+$/;
  function fixWords(root) {
    const map = FIX[cur.code] || {}, names = NAMES[cur.code];
    if (!names || !root) return;
    const keys = Object.keys(names).sort((a, b) => b.length - a.length);
    const re = new RegExp(keys.join('|'), 'g');
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const pe = n.parentElement;
      if (!pe || pe.closest('.notranslate,script,style,textarea,[contenteditable]')) continue;
      const t = n.nodeValue.trim();
      /* 긴 문장 속 이름은 번역기가 앞뒤 맥락으로 더 잘 옮겨서 건드리지 않는다. 짧은 이름표 글에서만 바꾼다 */
      if (t && (map[t] || HANJA.test(t) || (t.length <= 32 && (re.lastIndex = 0, re.test(n.nodeValue))))) hits.push(n);
    }
    hits.forEach((n) => {
      const t = n.nodeValue.trim();
      if (map[t]) { n.replaceWith(keep(map[t])); return; }
      if (HANJA.test(t)) { n.replaceWith(keep(n.nodeValue)); return; }
      const f = document.createDocumentFragment(), v = n.nodeValue;
      let at = 0;
      /* 띄어 쓰는 언어(영어)는 번역기가 고정한 이름 앞뒤 빈칸을 지워서, 빈칸을 고정 글 안에 함께 넣는다 */
      const sp = cur.code === 'en';
      v.replace(re, (m, i) => {
        const lead = v.slice(at, i).trim() !== '';   /* 바로 앞이 다른 이름이면 그 이름 뒤 빈칸이 이미 있다 */
        if (i > at) f.appendChild(document.createTextNode(sp ? v.slice(at, i).replace(/\s+$/, '') : v.slice(at, i)));
        const k = keep(names[m]);
        if (sp && (lead || i + m.length < v.length)) {
          const w = document.createElement('span');
          w.className = 'notranslate'; w.setAttribute('translate', 'no');
          w.append(lead ? '\u00a0' : '', k, i + m.length < v.length ? '\u00a0' : '');   /* 버튼(flex) 안에서도 안 지워지는 빈칸 */
          f.appendChild(w);
        } else f.appendChild(k);
        at = i + m.length; return m;
      });
      if (at < v.length) f.appendChild(document.createTextNode(sp ? v.slice(at).replace(/^\s+/, '') : v.slice(at)));
      /* 남은 조각이 정해 둔 번역(예: '알아보기')이면 그것도 바꾼다 */
      [...f.childNodes].forEach((c) => { if (c.nodeType === 3 && map[c.nodeValue.trim()]) c.replaceWith(keep(map[c.nodeValue.trim()])); });
      /* 버튼(grid·flex) 안에서 조각마다 줄이 갈리지 않게 한 덩어리로 묶는다 */
      const box = document.createElement('span');
      box.appendChild(f);
      n.replaceWith(box);
    });
  }

  /* 한국어가 아니면 번역기를 불러온다. 번역기 자체의 막대·말풍선은 CSS(style.css)로 숨긴다 */
  function loadTranslator() {
    if (cur.code === 'ko') return;
    document.documentElement.lang = cur.code;
    fixWords(document.body);
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) fixWords(n); }))).observe(document.body, { childList: true, subtree: true });
    const holder = document.createElement('div');
    holder.id = 'gt-el';
    holder.hidden = true;
    document.body.appendChild(holder);
    window.gmTranslateInit = () => {
      try { new window.google.translate.TranslateElement({ pageLanguage: 'ko', autoDisplay: false }, 'gt-el'); } catch (e) { /* 번역기를 못 불러와도 한국어 화면은 그대로 쓴다 */ }
    };
    const s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=gmTranslateInit';
    s.async = true;
    document.head.appendChild(s);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { mount(); loadTranslator(); });
  else { mount(); loadTranslator(); }
})();
