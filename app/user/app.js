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
  const itemCard = (h) => `<a class="card" href="#/items/${h.id}"><div class="body">${glyph(h)}<b>${esc(h.name)}</b><small>${esc(h.one)}</small></div></a>`;
  const classRow = (c) => {
    const h = item(c.item);
    return `<a class="row" href="#/classes/${c.id}">${glyph(h)}<span><span class="tag${c.example ? ' gray' : ''}">${c.example ? '예시' : '모집'}</span><b style="display:block">${esc(c.name)}</b></span></a>`;
  };
  const goodsCard = (p) => `<a class="card" href="#/goods/${p.id}"><img class="thumb" src="${p.images[0]}" alt="${esc(p.name)} 시안"><div class="body"><span class="tag gray">시안</span><b>${esc(p.name)}</b><small>${esc(item(p.item).name)} · 가격 미정</small></div></a>`;
  const back = (href, label) => `<a class="back" href="${href}">‹ ${label}</a>`;

  const pages = {
    home() {
      return `<section class="hero"><h1>내가 무형문화유산이<br>된다면?</h1><p>8개 질문, 3분. 나와 닮은 대구 무형유산을 찾아 보세요.</p><a class="btn red wide" href="#/test">테스트 시작하기</a></section>
      <h2>대구 손 유산 7가지</h2><p class="sub">손으로 만들고 빚는 유산이에요.</p><div class="grid">${D.items.map(itemCard).join('')}</div>
      <h2>원데이 클래스</h2><div class="list">${D.classes.slice(0, 2).map(classRow).join('')}</div>
      <h2>굿즈 시안</h2><div class="grid">${D.products.map(goodsCard).join('')}</div>`;
    },

    items(id) {
      const h = item(id);
      if (!h) return pages.missing();
      const classes = D.classes.filter((c) => c.item === id);
      const goods = D.products.filter((p) => p.item === id);
      const past = D.past.filter((p) => p.item === id);
      return `${back('#/', '홈')}<div class="result">${glyph(h, true)}<h1>${esc(h.name)}</h1><p class="sub">${esc(h.one)}</p><p>${esc(h.desc)}</p></div>
      ${h.alcohol ? '<div class="box">술이라서 이곳에서는 팔지 않고 소개만 해요.</div>' : ''}
      ${classes.length ? `<h2>원데이 클래스</h2><div class="list">${classes.map(classRow).join('')}</div>` : ''}
      ${goods.length ? `<h2>굿즈 시안</h2><div class="grid">${goods.map(goodsCard).join('')}</div>` : ''}
      ${past.length ? `<h2>올해 열렸던 체험</h2><div class="box">${past.map((p) => `${day(p.date)} 대구무형유산전수교육관 토요 무료 체험 (2026년)`).join('<br>')}<br><a href="${D.pastSource}" target="_blank" rel="noopener"><u>출처 보기</u></a></div>` : ''}`;
    },

    classes(id) {
      if (id) {
        const c = D.classes.find((x) => x.id === id);
        if (!c) return pages.missing();
        const h = item(c.item);
        return `${back('#/classes', '클래스')}<span class="tag gray">예시 클래스</span><h1>${esc(c.name)}</h1><p>${esc(c.intro)}</p>
        <div class="box"><b>이런 점이 좋아요</b><ul>${c.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
        <div class="box">일정·장소·정원·가격은 아직 정해지지 않았어요.</div>
        <div class="stack"><button class="btn wide" disabled>신청 접수 준비 중</button><a class="btn wide" href="#/items/${h.id}">${esc(h.name)} 알아보기</a></div>`;
      }
      return `<h1>원데이 클래스</h1><p class="sub">손으로 직접 해 보는 하루. 아래는 화면을 보여 주는 예시예요.</p>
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
        <span class="tag gray">시안</span><h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p>
        <div class="box"><b>가격 미정</b><br>실제 상품과 모습이 다를 수 있어요.<br>결제를 열면 이렇게 낼 수 있게 할 예정이에요.<div class="pays"><span>네이버페이</span><span>토스페이</span><span>카카오페이</span><span>카드</span></div></div>
        <div class="stack"><button class="btn red wide" data-act="like" data-id="${p.id}" aria-pressed="${liked}">${liked ? '♥ 관심 담았어요' : '♡ 관심 있어요'}</button>
        <button class="btn wide" disabled>구매 준비 중</button><a class="btn wide" href="#/items/${h.id}">${esc(h.name)} 알아보기</a></div>`;
      }
      return `<h1>굿즈</h1><p class="sub">무늬와 도구에서 가져온 시안이에요. 아직 팔지 않아요.</p><div class="grid">${D.products.map(goodsCard).join('')}</div>`;
    },

    login() {
      return `<h1>로그인 · 회원가입</h1><p class="sub">테스트와 둘러보기는 로그인 없이 할 수 있어요. 로그인은 굿즈를 살 때 필요해요.</p>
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
        return `<h1>내가 무형문화유산이<br>된다면?</h1><p class="sub">질문 ${total}개, 3분. 결과는 7가지예요. 로그인은 필요 없어요.</p>
        <div class="stack"><button class="btn red wide" data-act="start">시작하기</button>${saved && item(saved) ? `<a class="btn wide" href="#/test/result/${saved}">지난 결과 다시 보기</a>` : ''}</div>`;
      }
      if (n > answers.length + 1) { location.replace('#/test'); return ''; }
      const bar = (i) => `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total + 1}" aria-valuenow="${i}"><i style="width:${(i / (total + 1)) * 100}%"></i></div>`;
      if (n <= total) {
        const q = D.questions[n - 1];
        return `${back(n > 1 ? '#/test/' + (n - 1) : '#/test', '이전')}<p class="sub">${n} / ${total + 1}</p>${bar(n - 1)}<h1>${esc(q.q)}</h1>
        <div class="stack">${q.a.map((o, i) => `<button class="opt" data-act="answer" data-q="${n - 1}" data-i="${i}" aria-pressed="${answers[n - 1] === i}">${esc(o.t)}</button>`).join('')}</div>`;
      }
      const known = store.get('known', []);
      return `${back('#/test/' + total, '이전')}<p class="sub">${total + 1} / ${total + 1}</p>${bar(total)}<h1>들어 본 종목을 모두 골라 주세요</h1><p class="sub">점수에는 들어가지 않아요. 없으면 그냥 결과를 보면 돼요.</p>
      <div class="chips">${D.items.map((h) => `<button class="opt" data-act="known" data-id="${h.id}" aria-pressed="${known.includes(h.id)}">${esc(h.name)}</button>`).join('')}</div>
      <div class="stack"><button class="btn red wide" data-act="finish">결과 보기</button></div>`;
    },

    missing() {
      return '<h1>없는 화면이에요</h1><div class="stack"><a class="btn wide" href="#/">홈으로</a></div>';
    }
  };

  function resultPage(code) {
    const h = item(code);
    if (!h) return pages.missing();
    const classes = D.classes.filter((c) => c.item === code);
    const goods = D.products.filter((p) => p.item === code);
    return `<div class="result">${glyph(h, true)}<p class="sub">나를 닮은 대구 무형유산은</p><h1>${esc(h.type)}<br>${esc(h.name)}</h1>
    <p>${h.words.map((w) => `<span class="tag red">#${esc(w)}</span>`).join('')}</p><p>${esc(h.desc)}</p></div>
    <div class="stack"><button class="btn red wide" data-act="share" data-id="${code}">친구에게 공유하기</button>
    <button class="btn dark wide" data-act="card" data-id="${code}">스토리 카드 저장하기</button></div>
    <h2>${esc(h.name)} 원데이 클래스</h2>${classes.length ? `<div class="list">${classes.map(classRow).join('')}</div>` : `<div class="box">아직 열린 클래스가 없어요.<div class="stack"><a class="btn wide" href="#/items/${h.id}">종목 소개 보기</a></div></div>`}
    <h2>${esc(h.name)} 굿즈</h2>${goods.length ? `<div class="grid">${goods.map(goodsCard).join('')}</div>` : `<div class="box">${h.alcohol ? '술은 이곳에서 팔지 않아요.' : '굿즈를 준비하고 있어요.'}<div class="stack"><a class="btn wide" href="#/items/${h.id}">종목 소개 보기</a></div></div>`}
    <div class="stack"><button class="btn wide" data-act="start">다시 해 보기</button></div>`;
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
    x.fillStyle = '#231d18';
    x.fillRect(0, 0, 1080, 1920);
    x.fillStyle = h.color;
    x.fillRect(340, 330, 400, 400);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    text(h.glyph, 540, 230, '#fff', 500);
    text('나를 닮은 대구 무형유산은', 860, 48, '#cdbfad', 500);
    text(h.type, 970, 66, '#f6f1e9');
    text(h.name, 1130, 170, '#fff', 800);
    text(h.words.map((w) => '#' + w).join('  '), 1300, 52, '#f2b8ae');
    text(h.one, 1420, 42, '#cdbfad', 500);
    text('공명 · 내가 무형문화유산이 된다면?', 1760, 40, '#cdbfad', 500);
    c.toBlob((blob) => {
      if (!blob) return toast('카드를 만들지 못했어요');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `gongmyeong_${h.id}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('카드를 저장했어요');
    }, 'image/png');
  }

  async function share(h) {
    const url = location.href.split('#')[0] + '#/test';
    const textLine = `나는 '${h.type}' ${h.name}! 너는 어떤 무형유산이야?`;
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
      location.hash = '#/test/result/' + result;
    },
    like(el) {
      const set = new Set(store.get('likes', []));
      set.has(el.dataset.id) ? set.delete(el.dataset.id) : set.add(el.dataset.id);
      store.set('likes', [...set]);
      render(false);
    },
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
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && actions[el.dataset.act]) actions[el.dataset.act](el);
  });
  window.addEventListener('hashchange', () => render(true));
  window.GONGMYEONG = { scoreOf };
  render(false);
})();
