/* 공명 사용자 웹: 굿즈 주문·로그인(Supabase)과 AI 복 이야기(api/ai).
   api/config 가 값을 줄 때만 켜진다. 서버 없이 파일만 열면 app.js 의 둘러보기만 된다. */
(function () {
  'use strict';
  const G = window.GM, D = window.DATA, { esc, item, glyph, back, toast, store } = G;
  const $ = (s) => document.querySelector(s);
  const won = (n) => Number(n).toLocaleString('ko-KR') + '원';
  const STATUS = { ordered: '주문 접수', paid: '결제 확인', preparing: '배송 준비', shipped: '발송', delivered: '배송 완료', canceled: '취소', refunded: '환불' };
  let cfg = { url: '', key: '', ai: false }, external = {}, products = [], myOrders = null;

  const session = {
    get: () => store.get('session', null),
    set: (v) => { store.set('session', v); header(); }
  };

  async function api(path, { method = 'GET', body, auth = false, headers = {}, retry = true } = {}) {
    const s = session.get();
    const res = await fetch(cfg.url + path, {
      method,
      headers: { apikey: cfg.key, Authorization: 'Bearer ' + (auth && s ? s.access : cfg.key), 'Content-Type': 'application/json', ...headers },
      body: body && JSON.stringify(body)
    });
    if (res.status === 401 && auth && s && retry) {
      try { await token('refresh_token', { refresh_token: s.refresh }); } catch (e) { session.set(null); throw new Error('다시 로그인해 주세요'); }
      return api(path, { method, body, auth, headers, retry: false });
    }
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error((data && (data.message || data.msg || data.error_description)) || '요청이 실패했어요');
    return data;
  }

  function keep(data) {
    session.set({ access: data.access_token, refresh: data.refresh_token, id: data.user && data.user.id, email: data.user && data.user.email });
  }
  async function token(grant, body) {
    keep(await api('/auth/v1/token?grant_type=' + grant, { method: 'POST', body }));
  }

  const here = () => location.origin + location.pathname;

  function header() {
    const link = $('.login');
    const on = !!session.get();
    link.textContent = on ? '내 주문' : '로그인';
    link.setAttribute('href', on ? '#/orders' : '#/login');
  }

  /* ── 굿즈 ── */
  const picture = (p) => p.images && p.images[0]
    ? `<img class="thumb" src="${esc(p.images[0])}" alt="${esc(p.title)}">`
    : `<div class="thumb nopic">${item(p.item_id) ? glyph(item(p.item_id), true) : ''}</div>`;
  const priceText = (p) => (p.is_sample ? '시안' : p.price ? won(p.price) : '가격 미정');
  const card = (p) => `<a class="card" href="#/goods/${esc(p.id)}">${picture(p)}<div class="body"><span class="tag${p.is_sample ? ' gray' : ' red'}">${p.is_sample ? '시안' : '판매 중'}</span><b>${esc(p.title)}</b><small>${esc(priceText(p))}</small></div></a>`;

  const base = { goods: G.pages.goods, login: G.pages.login };

  G.pages.goods = (id) => {
    const p = products.find((x) => x.id === id);
    if (p) {
      const can = !p.is_sample && p.price;
      return `${back('#/goods', '굿즈')}${p.images && p.images.length ? `<div class="gallery">${p.images.map((src) => `<img src="${esc(src)}" alt="${esc(p.title)}">`).join('')}</div>` : picture(p)}
      <h1>${esc(p.title)}</h1><p class="lead">${esc(priceText(p))}</p><p>${esc(p.description)}</p>
      <div class="stack">${can ? `<a class="btn red wide" href="#/order/${esc(p.id)}">주문하기</a>` : '<button class="btn wide" disabled>구매 준비 중</button>'}</div>`;
    }
    if (id) return base.goods(id);
    return (products.length ? `<h1>지금 올라온 굿즈</h1><div class="grid">${products.map(card).join('')}</div><h2>시안</h2>` : '') + base.goods();
  };

  G.pages.order = (id) => {
    const p = products.find((x) => x.id === id);
    if (!p || p.is_sample || !p.price) return G.pages.missing();
    if (!session.get()) {
      store.set('after', '#/order/' + id);
      return `<h1>로그인하면 주문할 수 있어요</h1><div class="stack"><a class="btn red wide" href="#/login">로그인 · 회원가입</a></div>`;
    }
    return `${back('#/goods/' + esc(id), '상품')}<h1>주문하기</h1><div class="box"><b>${esc(p.title)}</b><br>${won(p.price)}</div>
    <form id="orderForm" class="form" data-id="${esc(p.id)}">
      <label>수량<input name="qty" type="number" min="1" max="10" value="1" required></label>
      <label>받는 분<input name="receiver" maxlength="40" autocomplete="name" required></label>
      <label>연락처<input name="phone" inputmode="tel" autocomplete="tel" pattern="[0-9\\-]{9,20}" placeholder="010-0000-0000" required></label>
      <label>우편번호<input name="zipcode" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" required></label>
      <label>주소<input name="address" minlength="5" maxlength="200" autocomplete="street-address" required></label>
      <label>메모 (선택)<input name="memo" maxlength="200"></label>
      <p class="sub">주문 처리와 배송을 위해 이름·연락처·주소를 저장하고, 담당 직원만 봐요. 결제는 아직 연결 전이라 주문을 접수한 뒤 따로 안내해요.</p>
      <label class="check"><input type="checkbox" required> 위 내용에 동의해요</label>
      <button class="btn red wide">주문 접수하기</button>
    </form>`;
  };

  G.pages.orders = () => {
    if (!session.get()) return base.login ? G.pages.login() : '';
    if (!myOrders) { loadOrders(); return '<h1>내 주문</h1><p class="sub">불러오는 중이에요…</p>'; }
    return `<h1>내 주문</h1><p class="sub">${esc(session.get().email || '')}</p>
    <div class="list">${myOrders.length ? myOrders.map((o) => `<div class="box"><span class="tag red">${STATUS[o.status] || esc(o.status)}</span><br><b>${esc((o.products && o.products.title) || '굿즈')}</b> · ${o.qty}개 · ${won(o.amount)}<br><small>${esc(String(o.created_at).slice(0, 10))}${o.tracking_no ? ' · ' + esc((o.courier || '') + ' ' + o.tracking_no) : ''}</small>${o.status === 'ordered' ? `<div class="stack"><button class="btn wide" data-act="cancelOrder" data-id="${esc(o.id)}">주문 취소</button></div>` : ''}</div>`).join('') : '<div class="box">아직 주문이 없어요.</div>'}</div>
    <div class="stack"><button class="btn wide" data-act="logout">로그아웃</button></div>`;
  };

  G.pages.login = () => {
    if (!cfg.url) return base.login();
    if (session.get()) return G.pages.orders();
    return `<h1>로그인 · 회원가입</h1><p class="sub">내 복 확인과 둘러보기는 그냥 할 수 있어요. 로그인은 살 때만 하면 돼요.</p>
    <div class="stack"><button class="social kakao${external.kakao ? ' on' : ''}" data-act="kakao" ${external.kakao ? '' : 'disabled'}>카카오로 시작하기${external.kakao ? '' : ' (준비 중)'}</button></div>
    <form id="loginForm" class="form">
      <label>이메일<input name="email" type="email" autocomplete="username" required></label>
      <label>비밀번호 (8자 이상)<input name="password" type="password" minlength="8" autocomplete="current-password" required></label>
      <button class="btn dark wide" name="mode" value="login">로그인</button>
      <button class="btn wide" name="mode" value="signup">이메일로 가입하기</button>
    </form>`;
  };

  async function loadProducts() {
    try { products = await api('/rest/v1/products?status=eq.published&select=*&order=created_at.desc'); } catch (e) { products = []; }
  }
  async function loadOrders() {
    try { myOrders = await api('/rest/v1/orders?select=*,products(title)&order=created_at.desc', { auth: true }); } catch (e) { myOrders = []; toast(e.message); }
    G.render(false);
  }
  function enter() {
    const next = store.get('after', '#/orders');
    store.set('after', '#/orders');
    myOrders = null;
    if (location.hash === next) G.render(false); else location.hash = next;
  }

  Object.assign(G.actions, {
    kakao() { location.href = cfg.url + '/auth/v1/authorize?provider=kakao&redirect_to=' + encodeURIComponent(here()); },
    logout() { session.set(null); myOrders = null; location.hash = '#/'; },
    async cancelOrder(el) {
      try { await api('/rest/v1/rpc/cancel_order', { method: 'POST', auth: true, body: { p_id: el.dataset.id } }); toast('주문을 취소했어요'); }
      catch (e) { toast(e.message); }
      loadOrders();
    },
    async story(el) {
      const box = $('#aibox'), code = box.dataset.code, note = ($('#ainote').value || '').trim();
      const picked = store.get('answers', []).map((c, i) => D.questions[i] && D.questions[i].a[c] && D.questions[i].a[c].t).filter(Boolean);
      el.disabled = true;
      el.textContent = '이야기를 쓰는 중이에요…';
      try {
        const res = await fetch('api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, answers: picked, note }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.story) throw new Error(data.error || '지금은 쓰지 못했어요');
        store.set('story_' + code, { story: data.story, tip: data.tip });
        fillStory();
      } catch (e) {
        toast(e.message);
        el.disabled = false;
        el.textContent = 'AI에게 다시 부탁하기';
      }
    }
  });

  function fillStory() {
    const box = $('#aibox');
    if (!box || !cfg.ai) return;
    const saved = store.get('story_' + box.dataset.code, null);
    box.innerHTML = `<div class="box"><b>AI가 써 주는 내 2027년 이야기</b>
      ${saved ? `<p>${esc(saved.story)}</p><p class="lead">${esc(saved.tip)}</p>` : ''}
      <label class="form">요즘 고민 한 줄 (선택)<input id="ainote" maxlength="60" placeholder="예: 새 일을 시작하고 싶어요"></label>
      <div class="stack"><button class="btn wide" data-act="story">${saved ? '다시 써 달라고 하기' : '내 이야기 받기'}</button></div>
      <p class="sub">재미로 보는 글이에요. 무료 AI를 쓰니 이름·연락처는 적지 마세요.</p></div>`;
  }
  G.after.push(fillStory);
  /* 내 주문은 열 때마다 새로 받는다 (매니저가 바꾼 상태가 보이게) */
  G.after.push((name) => { if (name !== 'orders' && name !== 'login') myOrders = null; });

  document.addEventListener('submit', async (e) => {
    const f = e.target;
    if (f.id !== 'orderForm' && f.id !== 'loginForm') return;
    e.preventDefault();
    const fd = new FormData(f);
    const button = e.submitter || f.querySelector('button');
    button.disabled = true;
    try {
      if (f.id === 'loginForm') {
        const body = { email: String(fd.get('email')).trim(), password: String(fd.get('password')) };
        if (button.value === 'signup') {
          const data = await api('/auth/v1/signup?redirect_to=' + encodeURIComponent(here()), { method: 'POST', body });
          if (!data.access_token) { toast('메일함의 확인 링크를 눌러 주세요'); button.disabled = false; return; }
          keep(data);
        } else {
          await token('password', body);
        }
        enter();
      } else {
        await api('/rest/v1/orders', {
          method: 'POST', auth: true, headers: { Prefer: 'return=minimal' },
          body: {
            user_id: session.get().id, product_id: f.dataset.id, qty: Number(fd.get('qty')),
            receiver: String(fd.get('receiver')).trim(), phone: String(fd.get('phone')).trim(), zipcode: String(fd.get('zipcode')).trim(),
            address: String(fd.get('address')).trim(), memo: String(fd.get('memo')).trim() || null
          }
        });
        toast('주문이 접수됐어요');
        myOrders = null;
        location.hash = '#/orders';
      }
    } catch (err) {
      toast(err.message);
      button.disabled = false;
    }
  });

  /* 카카오 로그인이나 메일 확인 뒤에 돌아오면 주소에 토큰이 붙어 온다 */
  async function fromRedirect() {
    if (!location.hash.startsWith('#access_token=')) return false;
    const q = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + '#/');
    session.set({ access: q.get('access_token'), refresh: q.get('refresh_token') });
    try {
      const user = await api('/auth/v1/user', { auth: true });
      session.set({ ...session.get(), id: user.id, email: user.email });
    } catch (e) { session.set(null); toast('로그인하지 못했어요'); return false; }
    return true;
  }

  async function start() {
    try {
      const res = await fetch('api/config');
      if (res.ok) cfg = { ...cfg, ...(await res.json()) };
    } catch (e) { /* 서버 함수가 없으면 둘러보기만 */ }
    if (cfg.url) {
      const back_ = await fromRedirect();
      try { external = (await api('/auth/v1/settings')).external || {}; } catch (e) { external = {}; }
      await loadProducts();
      header();
      if (back_) return enter();
    }
    G.render(false);
  }
  start();
})();
