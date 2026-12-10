/* 공명 사용자 웹. 서버 없이 도는 정적 화면. 화면 주소는 #/ 뒤에 붙는다. */
(function () {
  'use strict';
  const D = window.DATA;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const item = (id) => D.items.find((x) => x.id === id);
  const day = (s) => { const [, m, d] = s.split('-').map(Number); return m + '월 ' + d + '일'; };

  const store = {
    get(k, f) { try { return JSON.parse(localStorage.getItem('gm_user_' + k)) ?? f; } catch (e) { return f; } },
    set(k, v) { try { localStorage.setItem('gm_user_' + k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } }
  };

  let toastTimer;
  function toast(m) {
    const t = $('#toast');
    t.textContent = m;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 2000);
  }

  /* 같은 점수면 답을 늦게 고른 종목이 앞선다 */
  function scoreOf(answers) {
    const score = {}, last = {};
    answers.forEach((choice, qi) => {
      const opt = D.questions[qi] && D.questions[qi].a[choice];
      if (!opt) return;
      opt.s.forEach((id, rank) => {
        score[id] = (score[id] || 0) + (rank ? 1 : 2);
        last[id] = qi * 2 + (rank ? 0 : 1);
      });
    });
    return Object.keys(score).sort((a, b) => score[b] - score[a] || last[b] - last[a])[0];
  }

  const glyph = (h, big) => `<span class="glyph${big ? ' big' : ''}" style="background:${h.color}" aria-hidden="true">${h.glyph}</span>`;
  const itemCard = (h) => `<a class="card" href="#/items/${h.id}"><div class="body">${glyph(h)}<b>${esc(h.bok)}</b><small>${esc(h.name)} · ${esc(h.line)}</small></div></a>`;
  const classRow = (c) => {
    const h = item(c.item);
    return `<a class="row" href="#/classes/${c.id}">${glyph(h)}<span><span class="tag${c.example || isPast(c) ? ' gray' : ''}">${c.example ? '예시' : isPast(c) ? '지난 회차' : '모집'}</span><small class="hook">${esc(h.bok)} 만들기</small><b style="display:block">${esc(c.name)}</b></span></a>`;
  };
  const isPast = (c) => c.startsAt && new Date(c.startsAt) < new Date();
  const when = (v) => new Date(v).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' });
  const factsOf = (c) => [['일정', c.startsAt && when(c.startsAt)], ['장소', c.place], ['걸리는 시간', c.minutes && c.minutes + '분'], ['정원', c.capacity && c.capacity + '명'], ['가격', c.price != null && c.price.toLocaleString('ko-KR') + '원'], ['가져가는 것', c.takeaway]]
    .filter((f) => f[1]).map(([k, v]) => `<b>${k}</b> ${esc(v)}`).join('<br>');
  const goodsCard = (p) => `<a class="card" href="#/goods/${p.id}"><img class="thumb" src="${p.images[0]}" alt="${esc(p.name)} 시안"><div class="body"><span class="tag gray">시안</span><small class="hook">${esc(item(p.item).bok)} 지니기</small><b>${esc(p.name)}</b><small>${esc(item(p.item).name)} · 가격 미정</small></div></a>`;
  const back = (href, label) => `<a class="back" href="${href}">‹ ${label}</a>`;

  const pages = {
    home() {
      return `<section class="hero"><h1>2027년, 당신이<br>챙겨야 할 복은?</h1><p>내 복은 내 손으로. 질문 8개, 딱 3분.</p><a class="btn red wide" href="#/test">내 복 확인하기</a></section>
      <h2>2027년의 일곱 가지 복</h2><p class="sub">끌리는 복부터 눌러 보세요.</p><div class="grid">${D.items.map(itemCard).join('')}</div>
      <h2>내 복 만들기 · 원데이 클래스</h2><div class="list">${D.classes.slice(0, 3).map(classRow).join('')}</div><div class="stack"><a class="btn wide" href="#/classes">클래스 모두 보기</a></div>
      <h2>내 복 지니기 · 굿즈</h2><div class="grid">${D.products.map(goodsCard).join('')}</div>`;
    },

    items(id) {
      const h = item(id);
      if (!h) return pages.missing();
      const past = D.past.filter((p) => p.item === id);
      return `${back('#/', '홈')}<div class="result">${glyph(h, true)}<p class="lead">${esc(h.bok)}</p><h1>${esc(h.name)}</h1><p class="sub">${esc(h.one)}</p><p>${esc(h.desc)}</p></div>
      <div class="stack"><a class="btn red wide" href="#/test">나는 어떤 복을 챙겨야 할까?</a></div>
      ${h.alcohol ? '<div class="box">술이라서 이곳에서는 팔지 않아요. 이야기와 소품으로 만나요.</div>' : ''}
      ${makeAndKeep(h)}
      ${past.length ? `<h2>2026년에 열린 체험</h2><div class="box">${past.map((p) => `${day(p.date)} 대구무형유산전수교육관 토요 무료 체험 (2026년)`).join('<br>')}<br><a href="${D.pastSource}" target="_blank" rel="noopener"><u>출처 보기</u></a></div>` : ''}`;
    },

    classes(id) {
      if (id) {
        const c = D.classes.find((x) => x.id === id);
        if (!c) return pages.missing();
        const h = item(c.item);
        return `${back('#/classes', '클래스')}${c.example ? '<span class="tag gray">예시 클래스</span>' : `<span class="tag${isPast(c) ? ' gray' : ' red'}">${isPast(c) ? '지난 회차' : '모집'}</span>`}<h1>${esc(h.bok)},<br>내 손으로 만들기</h1><p class="lead">${esc(c.name)}</p><p>${esc(c.intro)}</p>
        <div class="box"><b>이런 점이 좋아요</b><ul>${c.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
        <div class="box">${c.example ? '일정·장소·정원·가격은 아직 정해지지 않았어요.' : factsOf(c)}</div>
        <div class="stack"><button class="btn wide" disabled>곧 열려요 · 신청 준비 중</button><a class="btn wide" href="#/ask/class/${c.id}">이 클래스 문의하기</a><a class="btn wide" href="#/items/${h.id}">${esc(h.name)} 알아보기</a></div>`;
      }
      return `<h1>내 복은<br>내 손으로</h1><p class="sub">직접 만든 건 오래 남아요. ${D.classes.some((c) => !c.example) ? '‘예시’ 표시는 화면을 보여 주는 보기예요.' : '아래는 화면을 보여 주는 예시예요.'}</p>
      <div class="list">${D.classes.map(classRow).join('')}</div>
      <h2>2026년에 실제로 열린 체험</h2><p class="sub">대구무형유산전수교육관 토요 무료 체험이에요. 올해 일정은 끝났어요.</p>
      <div class="box">${D.past.map((p) => `<a href="#/items/${p.item}">${day(p.date)} · <b>${esc(item(p.item).name)}</b></a>`).join('<br>')}<br><a href="${D.pastSource}" target="_blank" rel="noopener"><u>출처 보기</u></a></div>`;
    },

    goods(id) {
      if (id) {
        const p = D.products.find((x) => x.id === id);
        if (!p) return pages.missing();
        const h = item(p.item), liked = store.get('likes', []).includes(p.id);
        return `${back('#/goods', '굿즈')}<div class="gallery">${p.images.map((src, i) => `<img src="${src}" alt="${esc(p.name)} 시안 ${i + 1}">`).join('')}</div>
        <span class="tag gray">시안</span><p class="lead">${esc(h.bok)} 지니기</p><h1>${esc(p.name)}</h1><p><b>${esc(p.hook)}</b><br>${esc(p.desc)}</p>
        <div class="box"><b>가격 미정</b><br>실제 상품과 모습이 다를 수 있어요.<br>결제를 열면 이렇게 낼 수 있게 할 예정이에요.<div class="pays"><span>네이버페이</span><span>토스페이</span><span>카카오페이</span><span>카드</span></div></div>
        <div class="stack"><button class="btn red wide" data-act="like" data-id="${p.id}" aria-pressed="${liked}">${liked ? '♥ 내 복으로 담았어요' : '♡ 이 복 담아 두기'}</button>
        <button class="btn wide" disabled>구매 준비 중</button><a class="btn wide" href="#/classes/${(D.classes.find((c) => c.item === h.id) || {}).id || ''}">직접 만들어 보기</a><a class="btn wide" href="#/ask/product/${p.id}">이 상품 문의하기</a></div>`;
      }
      return `<h1>내 복,<br>곁에 지니기</h1><p class="sub">매일 보는 물건에 담아요. 아직은 시안이라 팔지 않아요.</p><div class="grid">${D.products.map(goodsCard).join('')}</div>
      <div class="box">다른 복의 굿즈는 시안을 준비하고 있어요.</div>`;
    },

    login() {
      return `<h1>로그인 · 회원가입</h1><p class="sub">내 복 확인과 둘러보기는 그냥 할 수 있어요. 로그인은 신청·구매·문의할 때만 하면 돼요.</p>
      <div class="stack"><button class="social kakao" disabled>카카오로 시작하기</button><button class="social naver" disabled>네이버로 시작하기</button><button class="social mail" disabled>이메일로 가입하기</button></div>
      <div class="box">아직 연결 전이에요. 다음 단계에서 열려요.</div>`;
    },

    test(step, code) {
      if (step === 'result') return resultPage(code);
      const answers = store.get('answers', []);
      const total = D.questions.length;
      const n = Math.min(Number(step) || 0, total + 1);
      if (!n) {
        const saved = store.get('result', null);
        return `<h1>2027년, 당신이<br>챙겨야 할 복은?</h1><p class="sub">질문 ${total}개만 답하면 내 복이 나와요. 3분, 로그인 없이.<br><small>재미로 보는 이야기예요.</small></p>
        <div class="stack"><button class="btn red wide" data-act="start">내 복 알아보기</button>${saved && item(saved) ? `<a class="btn wide" href="#/test/result/${saved}">지난번에 나온 내 복</a>` : ''}</div>`;
      }
      if (n > answers.length + 1) { location.replace('#/test'); return ''; }
      const bar = (i) => `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total + 1}" aria-valuenow="${i}"><i style="width:${(i / (total + 1)) * 100}%"></i></div>`;
      if (n <= total) {
        const q = D.questions[n - 1];
        return `${back(n > 1 ? '#/test/' + (n - 1) : '#/test', '이전')}<p class="sub">내 복 찾는 중 · ${n} / ${total + 1}</p>${bar(n - 1)}<h1>${esc(q.q)}</h1>
        <div class="stack">${q.a.map((o, i) => `<button class="opt" data-act="answer" data-q="${n - 1}" data-i="${i}" aria-pressed="${answers[n - 1] === i}">${esc(o.t)}</button>`).join('')}</div>`;
      }
      const known = store.get('known', []);
      return `${back('#/test/' + total, '이전')}<p class="sub">${total + 1} / ${total + 1}</p>${bar(total)}<h1>들어 본 이름이 있나요?</h1><p class="sub">점수에는 들어가지 않아요. 없으면 바로 확인하세요.</p>
      <div class="chips">${D.items.map((h) => `<button class="opt" data-act="known" data-id="${h.id}" aria-pressed="${known.includes(h.id)}">${esc(h.name)}</button>`).join('')}</div>
      <div class="stack"><button class="btn red wide" data-act="finish">내 복 보기</button></div>`;
    },

    missing() {
      return '<h1>없는 화면이에요</h1><div class="stack"><a class="btn wide" href="#/">홈으로</a></div>';
    }
  };

  /* 복 하나에 만들 것(클래스)과 지닐 것(굿즈)을 붙인다 */
  function makeAndKeep(h) {
    const classes = D.classes.filter((c) => c.item === h.id);
    const goods = D.products.filter((p) => p.item === h.id);
    return `<h2 id="make">${esc(h.bok)} 만들기</h2>${classes.length ? `<div class="list">${classes.map(classRow).join('')}</div>` : '<div class="box">클래스를 준비하고 있어요.</div>'}
    <h2 id="keep">${esc(h.bok)} 지니기</h2>${goods.length ? `<div class="grid">${goods.map(goodsCard).join('')}</div>` : `<div class="box"><b>${esc(h.keep)}</b><br>시안을 준비하고 있어요.</div>`}`;
  }

  function resultPage(code) {
    const h = item(code);
    if (!h) return pages.missing();
    return `<div class="result"><p class="sub">2027년, 당신이 챙겨야 할 복은</p>${glyph(h, true)}<h1 class="bok">${esc(h.bok)}</h1><p class="story">${esc(h.line)}</p>
    <p>${esc(h.story)}</p><p>${h.words.map((w) => `<span class="tag red">#${esc(w)}</span>`).join('')}</p><p><b>${esc(h.name)}</b>의 손에서 빌린 복이에요. ${esc(h.desc)}</p>
    <p class="note">복과 종목의 연결은 재미로 붙인 비유예요. 전통에서 정해진 뜻은 아니에요.</p></div>
    <div id="aibox" data-code="${esc(code)}"></div>
    <div class="stack two"><button class="btn red" data-act="jump" data-to="make">내 복 만들기</button><button class="btn dark" data-act="jump" data-to="keep">내 복 지니기</button></div>
    <div class="stack"><button class="btn wide" data-act="share" data-id="${code}">친구는 무슨 복인지 물어보기</button>
    <button class="btn wide" data-act="card" data-id="${code}">내 복 부적 저장하기</button></div>
    ${makeAndKeep(h)}
    <div class="stack"><button class="btn wide" data-act="start">다른 복도 궁금하다면 다시 해 보기</button></div>`;
  }

  /* 인스타 스토리 크기(1080x1920) 결과 카드 */
  function saveCard(h) {
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1920;
    const x = c.getContext('2d');
    const font = '"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    const text = (t, y, size, color, weight) => {
      x.fillStyle = color;
      x.font = `${weight || 700} ${size}px ${font}`;
      x.fillText(t, 540, y);
    };
    /* 부적처럼: 어두운 바탕에 종이 한 장, 붉은 겹테두리 */
    x.fillStyle = '#231d18';
    x.fillRect(0, 0, 1080, 1920);
    x.fillStyle = '#f6f1e9';
    x.fillRect(90, 150, 900, 1500);
    x.strokeStyle = '#b8332a';
    x.lineWidth = 14;
    x.strokeRect(125, 185, 830, 1430);
    x.lineWidth = 4;
    x.strokeRect(150, 210, 780, 1380);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    text('2027년 내가 챙길 복', 330, 52, '#756a5f', 600);
    text(h.bok, 500, 170, '#b8332a', 800);
    x.fillStyle = h.color;
    x.beginPath();
    x.arc(540, 870, 210, 0, Math.PI * 2);
    x.fill();
    text(h.glyph, 875, 230, '#fff', 500);
    text(h.line, 1190, 56, '#231d18', 700);
    text(h.words.map((w) => '#' + w).join('  '), 1300, 44, '#b8332a', 600);
    text(h.name + '의 손에서 빌린 복', 1460, 42, '#756a5f', 500);
    text('너는 무슨 복?  · 공명', 1760, 44, '#cdbfad', 600);
    c.toBlob((blob) => {
      if (!blob) return toast('카드를 만들지 못했어요');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `gongmyeong_2027_${h.id}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('부적을 저장했어요');
    }, 'image/png');
  }

  async function share(h) {
    const url = location.href.split('#')[0] + '#/test';
    const textLine = `나 2027년엔 ${h.bok} 챙겨야 한대. 너는? #2027복챙기기`;
    try {
      if (navigator.share) { await navigator.share({ title: '공명', text: textLine, url }); return; }
      await navigator.clipboard.writeText(textLine + '\n' + url);
      toast('초대 글과 링크를 복사했어요');
    } catch (e) {
      if (e.name !== 'AbortError') toast('공유하지 못했어요');
    }
  }

  const actions = {
    start() { store.set('answers', []); store.set('known', []); location.hash = '#/test/1'; },
    answer(el) {
      const answers = store.get('answers', []);
      const q = Number(el.dataset.q);
      answers[q] = Number(el.dataset.i);
      store.set('answers', answers);
      location.hash = '#/test/' + (q + 2);
    },
    known(el) {
      const set = new Set(store.get('known', []));
      set.has(el.dataset.id) ? set.delete(el.dataset.id) : set.add(el.dataset.id);
      store.set('known', [...set]);
      el.setAttribute('aria-pressed', set.has(el.dataset.id));
    },
    finish() {
      const result = scoreOf(store.get('answers', []));
      if (!result) { location.hash = '#/test'; return; }
      store.set('result', result);
      window.GM.logResult?.(result);
      location.hash = '#/test/result/' + result;
    },
    like(el) {
      const set = new Set(store.get('likes', []));
      set.has(el.dataset.id) ? set.delete(el.dataset.id) : set.add(el.dataset.id);
      store.set('likes', [...set]);
      render(false);
    },
    jump(el) { document.getElementById(el.dataset.to).scrollIntoView({ behavior: 'smooth' }); },
    share(el) { share(item(el.dataset.id)); },
    card(el) { saveCard(item(el.dataset.id)); }
  };

  function render(moved) {
    const [page = '', a, b] = location.hash.replace(/^#\/?/, '').split('/');
    const name = page || 'home';
    const view = $('#view');
    view.innerHTML = (Object.hasOwn(pages, name) ? pages[name] : pages.missing)(a, b);
    document.querySelectorAll('.tabs a').forEach((t) => t.classList.toggle('on', t.dataset.tab === name));
    if (moved) { window.scrollTo(0, 0); view.focus({ preventScroll: true }); }
    window.GM.after.forEach((f) => f(name, a, b));
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && actions[el.dataset.act]) actions[el.dataset.act](el);
  });
  window.addEventListener('hashchange', () => render(true));
  window.GONGMYEONG = { scoreOf };
  /* shop.js 가 화면과 동작을 더한다 */
  window.GM = { pages, actions, render, esc, item, glyph, back, toast, store, after: [] };
  render(false);
})();
