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
    en: { '문살 너머,': 'Beyond the lattice,', '일곱 장인의 방': 'rooms of seven artisans', '맥이 끊기면, 역사 하나가 사라집니다': 'When the line breaks, a piece of history disappears', '전생 테스트': 'Past-life test', '전생 테스트 시작': 'Start the past-life test', '로그인': 'Log in', '회원가입': 'Sign up' },
    ja: { '문살 너머,': '格子戸の向こう、', '일곱 장인의 방': '七人の職人の部屋', '맥이 끊기면, 역사 하나가 사라집니다': '受け継ぐ人が途絶えれば、歴史がひとつ消えます', '전생 테스트': '前世テスト', '전생 테스트 시작': '前世テストを始める' },
    'zh-CN': { '문살 너머,': '穿过格子窗，', '일곱 장인의 방': '七位工匠的房间', '맥이 끊기면, 역사 하나가 사라집니다': '传承一旦中断，一段历史就会消失', '전생 테스트': '前世测试', '전생 테스트 시작': '开始前世测试' }
  };
  function fixWords(root) {
    const map = FIX[cur.code];
    if (!map || !root) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const t = n.nodeValue.trim();
      if (map[t] && !(n.parentElement && n.parentElement.closest('.notranslate'))) hits.push(n);
    }
    hits.forEach((n) => {
      const s = document.createElement('span');
      s.className = 'notranslate';
      s.setAttribute('translate', 'no');
      s.textContent = map[n.nodeValue.trim()];
      n.replaceWith(s);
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
