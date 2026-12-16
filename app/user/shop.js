/* 공명 사용자 웹: 굿즈 주문·로그인·문의(Supabase).
   api/config 가 값을 줄 때만 켜진다. 서버 없이 파일만 열면 app.js 의 둘러보기만 된다. */
(function () {
  'use strict';
  const G = window.GM, D = window.DATA, { esc, item, glyph, back, toast, store } = G;
  const $ = (s) => document.querySelector(s);
  const won = (n) => Number(n).toLocaleString('ko-KR') + '원';
  const STATUS = { ordered: '주문 접수', paid: '결제 확인', preparing: '배송 준비', shipped: '발송', delivered: '배송 완료', canceled: '취소', refunded: '환불' };
  let policyText = {}, cfg = { url: '', key: '', ai: false }, external = {}, products = [], dbOk = false, myOrders = null, myApps = null, myReviews = [], myProfile;   /* myProfile: undefined=아직 안 읽음, null=가입 마무리 전 */
  const APPLY = { applied: '신청 접수', contacted: '연락드림', confirmed: '확정', attended: '참여 완료', canceled: '취소' };
  const ACTIVE_APP = ['applied', 'contacted', 'confirmed'];          // 아직 다녀오지 않은 신청
  const ACTIVE_ORDER = ['ordered', 'paid', 'preparing', 'shipped'];  // 아직 받지 않은 주문

  const session = {
    get: () => store.get('session', null),
    set: (v) => { store.set('session', v); header(); }
  };

  /* 무형유산 보유자 사진이 있는 종목 (goods/<종목>_artisan.webp) */
  const HOLDER_PIC = ['jogakjang', 'somokjang', 'changhojang', 'daegojang', 'dancheongjang', 'mopiljang', 'hahyangju'];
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
    /* 오른쪽 위: 로그인 전엔 로그인·회원가입, 뒤엔 '마이'. 숫자는 진행 중인 신청과 주문 수 */
    const n = $('#my-n');
    const on = !!session.get();
    const count = on ? (myApps || []).filter((a) => ACTIVE_APP.includes(a.status)).length + (myOrders || []).filter((o) => ACTIVE_ORDER.includes(o.status)).length : 0;
    $('#auth-out').hidden = on;
    $('#my-btn').hidden = !on;
    n.textContent = count;
    n.toggleAttribute('data-zero', count === 0);
  }

  /* ── 굿즈 ── */
  const tx = (v) => esc(v == null ? '' : String(v)).replace(/\n/g, '<br>');
  const isLiquor = (p) => p.product_type === '술' || p.item_id === 'hahyangju';
  /* 견본(기획 예시) 상품은 주문서·결제 수단까지 미리 보여 주고, 마지막 결제는 막는다. 정식 판매(is_sample 해제) 뒤에만 실제 주문·결제. 술은 미리보기도 하지 않는다 */
  const demoBuy = (p) => !!(p && p.is_sample && p.price && !isLiquor(p));
  const priceText = (p) => (p.price ? won(p.price) : p.is_sample ? '판매 준비 중' : '가격 미정');
  const offOf = (p) => (p.list_price && p.price && p.list_price > p.price ? Math.round((1 - p.price / p.list_price) * 100) : 0);
  /* 목록 카드 가격: 할인하면 할인 전 가격(줄 긋기) · 할인율 · 할인가, 아니면 판매가만 */
  const priceHtml = (p) => { const off = offOf(p); return off ? `<s class="pr-was">${won(p.list_price)}</s><span class="gd-off">${off}%</span> <b>${esc(priceText(p))}</b>` : esc(priceText(p)); };
  const card = (p) => G.shopItem({ href: `#/goods/${esc(p.id)}`, img: p.images && p.images[0] ? esc(p.images[0]) : '', alt: esc(p.title), id: p.item_id, tag: p.is_sample ? '' : '판매 중', kicker: `${esc(item(p.item_id).name)} 굿즈`, name: esc(p.title), price: priceHtml(p), like: p.id });

  /* 종목 화면 '곁에 두기'에 쓰는 DB 상품 카드 */
  /* 종목 화면·전생 결과의 굿즈 카드. DB를 읽었으면 DB에 게시된 것만 (내린 상품은 예전 시안 카드로도 안 보인다).
     읽는 중이면 '불러오는 중', DB를 못 읽었을 때만 null 을 돌려 app.js 가 시안 카드를 쓴다 */
  G.goodsCards = (itemId) => {
    if (!goodsReady) return ulimiAlley.html('상품을 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp');
    return dbOk ? products.filter((p) => p.item_id === itemId).map(card).join('') : null;
  };

  /* 상세페이지: DB 칸(Minji 설계, data/goods/README.md 2장 순서)을 그대로 그린다. 빈 칸은 건너뛴다 */
  const rowsOf = (v) => (Array.isArray(v) ? v : []).filter((r) => r && typeof r === 'object');
  const sec = (title, body) => (body ? `<section class="gd-sec">${title ? `<h3 class="gd-t">${tx(title)}</h3>` : ''}${body}</section>` : '');
  /* 글 문단: 빈 줄로 나뉜 덩어리는 문단(<p>)으로, 문장은 <span class="sn">으로 감싼다.
     가운데 정렬 칸(.gd-c)에서는 문장마다 한 줄씩 끊어 읽기 쉽게(style.css), 다른 곳은 그대로 이어서 보인다 */
  const sents = (line) => line.split(/(?<=[.!?…]["'”’」』)\]]*)\s+/).filter(Boolean).map((t) => `<span class="sn">${esc(t)}</span>`).join(' ');
  const para = (v) => (v ? String(v).split(/\n\s*\n+/).map((b) => b.trim()).filter(Boolean).map((b) => `<p>${b.split('\n').map(sents).join('<br>')}</p>`).join('') : '');
  const table = (pairs) => {
    const rows = pairs.filter(([, v]) => v != null && v !== '');
    return rows.length ? `<table class="gd-table"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${tx(k)}</th><td>${tx(v)}</td></tr>`).join('')}</tbody></table>` : '';
  };
  const weight = (g) => (g ? (g >= 1000 ? `약 ${(g / 1000).toLocaleString('ko-KR')}kg` : `약 ${g}g`) : '');
  const shipLine = (p) => [p.ship_fee === 0 ? '무료 배송' : p.ship_fee ? `배송비 ${won(p.ship_fee)}` : '',
    p.lead_days ? (p.ship_type === '주문 제작' ? `주문 제작 · 주문 후 약 ${p.lead_days}일 안에 출고` : `결제 후 ${p.lead_days}일 안에 출고`) : p.ship_type || ''].filter(Boolean).join(' · ');
  const noticeLine = (s) => (/^※ ?경고/.test(s) ? `<p class="gd-warn">${tx(s)}</p>`
    : /^19세 미만/.test(s) ? `<p class="gd-adult"><span class="gd-19" aria-label="19세 이상">19</span>${tx(s)}</p>` : `<p>${tx(s)}</p>`);

  /* 고를 수 있는 구성(예: 새김의 '이름 각인 +10,000원'). 고른 값은 상품마다 기억해서 상세 → 주문하기로 이어 간다.
     금액은 화면에 보여 주기만 하고, 실제 합계는 DB(fill_order)가 상품의 options 에서 다시 계산한다. */
  const optList = (p) => rowsOf(p.options).filter((o) => o['이름']).map((o) => ({ ...o, extra: Number(o['추가 금액']) || 0 }));
  /* 기획안 칸(page_extra): 칸별 작은 제목·제목·사진, 옵션 이름 등 */
  const extraOf = (p) => (p.page_extra && typeof p.page_extra === 'object' && !Array.isArray(p.page_extra) ? p.page_extra : {});
  /* 옵션 이름이 '끈 색 / 포장'처럼 둘 이상이고, 모든 구성이 '하엽 / 선물 포장' 모양일 때만 단계별로 고른다 */
  const optSteps = (p) => {
    const n = extraOf(p)['옵션 이름'], list = optList(p);
    return Array.isArray(n) && n.length > 1 && list.length && list.every((o) => o['이름'].split(' / ').length === n.length) ? n : [];
  };
  const safeColor = (c) => (/^#[0-9a-f]{3,8}$/i.test(String(c || '')) ? c : 'transparent');
  const optPick = (p) => {
    const list = optList(p), saved = store.get('opt_' + p.id, {});
    const o = list.find((x) => x['이름'] === saved.label) || null;
    return { o, text: o && o['입력'] ? saved.text || '' : '', agreed: !!(o && o['입력'] && saved.agreed) };
  };
  function optionBox(p) {
    const list = optList(p);
    if (!list.length) return '';
    const { o: on, text, agreed } = optPick(p);
    const need = !!(on && on['입력']);
    const inOpt = list.find((o) => o['입력']);
    /* 두 단계 옵션(예: 끈 색 → 포장): 네이버 쇼핑처럼 칸을 차례로 고르면, 숨긴 칸에 '하엽 / 선물 포장' 조합이 들어간다 */
    const names = optSteps(p), now = on ? on['이름'].split(' / ') : [];
    const stepSel = names.map((nm, i) => {
      const vals = [...new Set(list.map((o) => o['이름'].split(' / ')[i]))];
      const ex = (v) => { const o = list.find((x) => x['이름'].split(' / ')[i] === v); return i && o && o.extra ? ` (+${won(o.extra)})` : ''; };
      return `<select class="opt-sel opt-step" aria-label="${esc(nm)} 선택"${i && !now[i - 1] ? ' disabled' : ''}><option value="">${esc(nm)} 선택</option>${vals.map((v) => `<option value="${esc(v)}"${now[i] === v ? ' selected' : ''}>${esc(v)}${ex(v)}</option>`).join('')}</select>`;
    }).join('');
    return `<fieldset class="optbox" data-id="${esc(p.id)}"><legend>${names.length ? '옵션' : '구성'}</legend>${stepSel}
      <select name="option_label" class="opt-sel" aria-label="구성 선택"${names.length ? ' hidden' : ''}><option value="">구성 선택</option>${list.map((o) => `<option value="${esc(o['이름'])}" data-extra="${o.extra}" data-need="${o['입력'] ? 1 : 0}"${on && o['이름'] === on['이름'] ? ' selected' : ''}>${esc(o['이름'])}${o.extra ? ` (+${won(o.extra)})` : ''}</option>`).join('')}</select>
      <p class="opt-desc">${on && on['설명'] ? tx(on['설명']) : ''}</p>
      ${inOpt ? `<div class="opt-in"${need ? '' : ' hidden'}>
        <label class="opt-t"><span>${tx(inOpt['입력'])} <small>(8자까지)</small></span><input name="engrave_text" maxlength="8" placeholder="예: 김공명" autocomplete="off" value="${esc(text)}"${need ? ' required' : ''}></label>
        ${inOpt['안내'] ? `<p class="opt-warn">${tx(inOpt['안내'])}</p><label class="check"><input type="checkbox" name="option_agreed"${agreed ? ' checked' : ''}${need ? ' required' : ''}> 위 안내를 확인했어요</label>` : ''}</div>` : ''}
    </fieldset>`;
  }
  /* 구성을 바꾸거나 이름을 적으면 설명·입력칸·담긴 상품을 바로 고치고 기억한다 */
  function optSync(box) {
    const sel = box.querySelector('select[name="option_label"]');
    if (!sel) return;
    const steps = [...box.querySelectorAll('.opt-step')];
    if (steps.length) {
      steps.forEach((s, i) => { if (i) { s.disabled = !steps[i - 1].value; if (s.disabled) s.value = ''; } });
      sel.value = steps.every((s) => s.value) ? steps.map((s) => s.value).join(' / ') : '';
    }
    const r = sel.selectedOptions[0], picked = !!(r && r.value);
    const need = picked && r.dataset.need === '1', inBox = box.querySelector('.opt-in');
    if (inBox) {
      inBox.hidden = !need;
      inBox.querySelectorAll('input').forEach((i) => { i.required = need; });
    }
    const p = products.find((x) => x.id === box.dataset.id), o = p && optList(p).find((x) => picked && x['이름'] === r.value);
    box.querySelector('.opt-desc').innerHTML = o && o['설명'] ? tx(o['설명']) : '';
    optPhoto(o);
    document.querySelectorAll('.bs-msg').forEach((m) => { m.textContent = ''; });
    const t = box.querySelector('input[name="engrave_text"]'), c = box.querySelector('input[name="option_agreed"]');
    store.set('opt_' + box.dataset.id, { ...store.get('opt_' + box.dataset.id, {}), label: picked ? r.value : '', text: t ? t.value : '', agreed: c ? c.checked : false });
    buySync(box.dataset.id);
  }
  /* 고른 옵션에 사진이 있으면(예: 끈 색) 맨 앞 상품 사진을 그 사진으로 바꾼다. 사진을 못 불러오면 원래 사진으로 */
  function optPhoto(o) {
    const g = document.querySelector('.gd .gallery'), im = g && g.querySelector('img');
    if (!im) return;
    im.dataset.src0 = im.dataset.src0 || im.getAttribute('src');
    const want = (o && o['사진']) || im.dataset.src0;
    if (im.getAttribute('src') === want) return;
    const th = document.querySelector('.gd .g-th[data-gi="0"] img');
    im.onerror = () => { im.onerror = null; im.src = im.dataset.src0; if (th) th.src = im.dataset.src0; };
    im.src = want;
    if (th) th.src = want;
    if (g.scrollLeft) g.scrollTo({ left: 0, behavior: 'smooth' });
  }
  ['change', 'input'].forEach((ev) => document.addEventListener(ev, (e) => {
    const box = e.target.closest && e.target.closest('.optbox');
    if (box) optSync(box);
  }));

  /* 고른 상품 줄(구성 · 새길 이름 · 수량 −/+ · 금액)과 총 금액. 네이버 쇼핑처럼 상세에서 다 고르고 주문서로 간다.
     수량도 구성과 같이 상품마다 기억한다(1~10개, DB 규칙과 같음). */
  const pick = (p) => ({ ...optPick(p), qty: Math.min(10, Math.max(1, Number(store.get('opt_' + p.id, {}).qty) || 1)) });
  const lineSum = (p, o, qty) => ((Number(p.price) || 0) + (o ? o.extra : 0)) * qty;
  const pickName = (o, text) => (o ? esc(o['이름']) + (o['입력'] && text ? ` · ${esc(text)}` : '') : '');
  function buyInner(p) {
    const { o, text, qty } = pick(p), hasOpt = optList(p).length > 0;
    const label = '총 상품 금액';
    if (hasOpt && !o) return `<p class="buy-empty">${optSteps(p).length ? '옵션' : '구성'}을 선택하면 여기에 담겨요</p><p class="buy-total"><span>${label}</span><b>0원</b></p>`;
    const sum = won(lineSum(p, o, qty));
    return `<div class="buy-line"><div class="buy-top"><p class="buy-name">${pickName(o, text) || tx(p.title)}</p>${hasOpt ? '<button type="button" class="buy-x" data-unpick aria-label="담은 구성 빼기">✕</button>' : ''}</div>
      <div class="buy-row"><span class="qty" role="group" aria-label="수량"><button type="button" data-q="-1" aria-label="하나 빼기"${qty <= 1 ? ' disabled' : ''}>−</button><output aria-live="polite">${qty}</output><button type="button" data-q="1" aria-label="하나 더하기"${qty >= 10 ? ' disabled' : ''}>+</button></span><b class="buy-sum">${sum}</b></div></div>
      <p class="buy-total"><span>${label} <small>(총 수량 ${qty}개)</small></span><b>${sum}</b></p>`;
  }
  const buyBox = (p) => (p.price ? `<div class="buybox" data-id="${esc(p.id)}">${buyInner(p)}</div>` : '');
  function buySync(id) {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    document.querySelectorAll(`.buybox[data-id="${CSS.escape(id)}"]`).forEach((b) => { b.innerHTML = buyInner(p); });
  }
  /* 구매하기 전에 새길 이름과 안내 확인을 먼저 챙긴다 (DB도 다시 막는다) */
  function buyReady(id) {
    const box = document.querySelector(`.optbox[data-id="${CSS.escape(id)}"]`);
    if (!box) return true;
    const sel = box.querySelector('select[name="option_label"]'), r = sel.selectedOptions[0];
    const need = r && r.value && r.dataset.need === '1';
    const t = box.querySelector('input[name="engrave_text"]'), c = box.querySelector('input[name="option_agreed"]');
    const stepMiss = [...box.querySelectorAll('.opt-step')].find((s) => !s.value);
    const miss = !sel.value ? (stepMiss ? [stepMiss, stepMiss.getAttribute('aria-label').replace(/ 선택$/, '') + ' 선택이 필요해요'] : [sel, '구성을 선택해 주세요']) : need && t && !t.value.trim() ? [t, '새길 이름을 적어 주세요'] : need && c && !c.checked ? [c, '각인 안내를 확인해 주세요'] : null;
    if (!miss) return true;
    const sheet = document.querySelector('.buysheet[open]');
    if (sheet) sheet.querySelector('.bs-msg').textContent = miss[1]; else toast(miss[1]);
    miss[0].scrollIntoView({ block: 'center', behavior: 'smooth' });
    miss[0].focus({ preventScroll: true });
    return false;
  }
  document.addEventListener('close', (e) => {
    if (!e.target.matches || !e.target.matches('.buysheet')) return;
    e.target.querySelectorAll('.bs-body>*').forEach((n) => { if (n.__home && n.__home.isConnected) n.__home.replaceWith(n); });
  }, true);
  document.addEventListener('click', (e) => {
    const q = e.target.closest('.buybox [data-q]');
    if (q) {
      const id = q.closest('.buybox').dataset.id, saved = store.get('opt_' + id, {});
      store.set('opt_' + id, { ...saved, qty: Math.min(10, Math.max(1, (Number(saved.qty) || 1) + Number(q.dataset.q))) });
      buySync(id);
      return;
    }
    if (e.target.closest('[data-unpick]')) {
      const id = e.target.closest('.buybox').dataset.id, box = document.querySelector(`.optbox[data-id="${CSS.escape(id)}"]`);
      store.set('opt_' + id, { ...store.get('opt_' + id, {}), label: '', qty: 1 });
      if (box) { box.querySelectorAll('select').forEach((s) => { s.value = ''; }); optSync(box); } else buySync(id);
      return;
    }
    const go = e.target.closest('[data-buy]');
    if (go && !buyReady(go.dataset.buy)) { e.preventDefault(); return; }
    /* 휴대폰 아래 막대: 네이버 쇼핑처럼 아래에서 구성 고르기 창이 올라온다.
       같은 칸을 두 번 그리지 않도록, 오른쪽 상자의 구성·수량 칸을 창으로 옮겼다가 닫으면 제자리로 돌린다 */
    if (e.target.closest('[data-buyto]')) {
      const d = document.querySelector('.buysheet'), panel = document.querySelector('.dt-wrap>.panel');
      if (!d || !panel) return;
      d.querySelector('.bs-msg').textContent = '';
      [panel.querySelector('.optbox'), panel.querySelector('.buybox')].filter(Boolean).forEach((n) => {
        n.__home = document.createComment('buy');
        n.before(n.__home);
        d.querySelector('.bs-body').append(n);
      });
      d.showModal();
      return;
    }
    if (e.target.closest('[data-bsclose]') || (e.target.matches && e.target.matches('.buysheet'))) { e.target.closest('.buysheet').close(); return; }
    if (e.target.closest('[data-mytab]')) mpTab = e.target.closest('[data-mytab]').dataset.mytab;
    const tab = e.target.closest('[data-pane]');
    if (tab) {
      const el = document.getElementById(tab.dataset.pane);
      if (!el) return;
      /* 내려가는 동안 위쪽 사진이 늦게 뜨면 자리가 밀려서, 다 내려간 뒤 한 번 더 맞춘다 */
      [...document.querySelectorAll('.gd img[loading="lazy"]')].forEach((i) => { i.loading = 'eager'; });
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => el.scrollIntoView({ block: 'start' }), 900);
    }
  });
  /* 상세 탭: 지금 읽는 칸의 탭에 밑줄. 사진 넘김: 아래 점 */
  addEventListener('scroll', () => {
    const tabs = document.querySelectorAll('.gd-tabs [data-pane]');
    if (!tabs.length) return;
    const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 0) + 80;
    let now = tabs[0].dataset.pane;
    tabs.forEach((b) => { const el = document.getElementById(b.dataset.pane); if (el && el.getBoundingClientRect().top <= line) now = b.dataset.pane; });
    /* 맨 아래까지 내려 마지막 칸이 위에 닿지 못해도, 화면에 보이면 그 탭에 밑줄 */
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) tabs.forEach((b) => { const el = document.getElementById(b.dataset.pane); if (el && el.getBoundingClientRect().top < innerHeight * 0.6) now = b.dataset.pane; });
    tabs.forEach((b) => b.setAttribute('aria-current', String(b.dataset.pane === now)));
  }, { passive: true });
  const gIdx = (g) => Math.round(g.scrollLeft / Math.max(1, g.clientWidth));
  const gGo = (g, i) => { const n = g.children.length; g.scrollTo({ left: ((i % n) + n) % n * g.clientWidth, behavior: 'smooth' }); };
  document.addEventListener('scroll', (e) => {
    const g = e.target.classList && e.target.classList.contains('gallery') ? e.target : null;
    const w = g && g.closest('.g-wrap');
    if (!w) return;
    const i = gIdx(g);
    w.querySelectorAll('.g-th').forEach((t, k) => (k === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
  }, true);
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.g-th, .g-arrow');
    const g = b && b.closest('.g-wrap') && b.closest('.g-wrap').querySelector('.gallery');
    if (!g) return;
    gGo(g, b.dataset.gi != null ? Number(b.dataset.gi) : gIdx(g) + Number(b.dataset.gstep));
  });
  document.addEventListener('mouseover', (e) => {
    const b = e.target.closest && e.target.closest('.g-th');
    if (!b || !matchMedia('(hover: hover) and (min-width: 901px)').matches) return;
    const g = b.closest('.g-wrap').querySelector('.gallery');
    if (gIdx(g) !== Number(b.dataset.gi)) gGo(g, Number(b.dataset.gi));
  });
  /* 종목 화면 '만드는 과정': Supabase heritage_steps(누구나 읽기)를 그린 뒤 채운다. 못 읽거나 비어 있으면 칸을 숨긴 채 둔다.
     사진은 images/heritage/<종목>-<번호>.jpg|png 에 있는 것만 보이고(없으면 글만), 출처·이용허락을 사진 밑에 적는다. */
  G.after.push(async (name) => {
    if (name !== 'items') return;
    const box = document.getElementById('room-steps');
    if (!box) return;
    const id = box.dataset.item;
    let rows = [];
    try { rows = await api('/rest/v1/heritage_steps?select=*&item_id=eq.' + encodeURIComponent(id) + '&order=step_no'); } catch (e) { return; }
    if (!rows.length || !document.body.contains(box)) return;
    const e = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    /* 조각장은 사진 경로가 heritage/jogakjang/… 라서(공공누리 제1유형 교체분) 경로 앞부분을 따지지 않는다. 파일이 없으면 figure 를 지운다 */
    const photo = (r) => (r.image_path
      ? `<figure><img src="images/heritage/${e(id)}-${r.step_no}.jpg" alt="${e(r.image_alt)}" loading="lazy" onerror="if(!this.dataset.t){this.dataset.t=1;this.src='images/heritage/${e(id)}-${r.step_no}.png'}else{this.closest('figure').remove()}"><figcaption>${e(r.image_credit)}${r.image_license ? ' · ' + e(r.image_license) : ''}</figcaption></figure>` : '');
    box.innerHTML = `<h3>만드는 과정</h3><ol class="dt-steps">${rows.map((r) => `<li><div><b>${e(r.easy_title)}${r.term ? ` <small>(${e(r.term)})</small>` : ''}</b><p>${e(r.body)}</p>${photo(r)}</div></li>`).join('')}</ol>`;
    box.hidden = false;
  });
  /* 탭이 머리줄 바로 밑에 붙도록 머리줄 높이를 잰다 */
  G.after.push((name) => {
    if (name !== 'goods') return;
    const t = document.querySelector('.topbar');
    document.documentElement.style.setProperty('--hdr', (t ? t.offsetHeight : 0) + 'px');
    /* 전에 고른 옵션에 사진이 있으면 첫 사진을 그 사진으로 */
    const ob = document.querySelector('.optbox'), op = ob && products.find((x) => x.id === ob.dataset.id);
    if (op) optPhoto(optPick(op).o);
  });

  /* 상세페이지 배치는 민주 기획안 미리보기(굿즈기획/preview, 2026-12-12)를 따른다:
     맨 위 사진 → 이름·가격·배송 → 공감 → 전통의 의미 → 대표 사진 → 셀링 포인트(사진과 함께) → 문양·모양 → 만든 사람 → 과정
     → 사용 장면 → 이런 분께 → 상자를 열면 → 한눈에 보는 제품 → 사용 방법 / 상품정보 / 문의 / 배송·교환.
     칸마다 작은 제목·두 줄 제목·사진은 page_extra 에서 가져오고, 없으면 기본 제목을 쓴다. 빈 칸은 건너뛴다 */
  /* 상품별로 붙는 규정 문구 (policies.id). 식품(하향주)은 일반 교환·환불 문구를 빼고 주류 문구를 붙인다.
     radio_dung(인증번호 미확정)·refund_custom(주문 제작)은 해당 상품이 올라올 때 이 표에 넣는다 */
  const POLICY_OF = { 'window-lamp': ['refund_goods', 'kc_salbit'], 'hahyang-set': ['liquor'] };
  function autoPolicies(p) {
    const keys = POLICY_OF[p.id] || ['refund_goods'];
    const rows = keys.map((k) => policyText[k]).filter(Boolean);
    return rows.length ? `<h4 class="gd-sub">공명이 안내하는 규정</h4>${rows.map((x) => `<p>${tx(x)}</p>`).join('')}` : '';
  }

  function goodsDetail(p) {
    const h = item(p.item_id), cls = D.classes.find((c) => c.item === p.item_id);
    /* '만든 사람' 사진은 그 종목의 무형유산 보유자 사진(Minji 브랜치 data/goods/사진 → goods/<종목>_artisan.webp)을 먼저 쓴다.
       DB maker_photo 가 아직 예전 사진이어도(배포 때 바뀜) 보유자 사진이 보이게. 사진이 없는 종목만 DB 값을 쓴다 */
    const maker = HOLDER_PIC.includes(p.item_id)
      ? { src: `goods/${p.item_id}_artisan.webp`, alt: `${h.name} ${h.who || ''} 무형유산 보유자`.replace(/\s+/g, ' '), cap: `${h.name} ${h.who || ''} 무형유산 보유자`.replace(/\s+/g, ' ') }
      : { src: p.maker_photo || '', alt: `${h.name} 보유자의 작업 모습`, cap: p.maker_photo_credit || '' };
    const liked = G.likes().includes(p.id);
    const adult = isLiquor(p), ok = adult && G.adultOk && G.adultOk();
    const can = (!p.is_sample && p.price && (!adult || ok)) || demoBuy(p);
    const X = extraOf(p);
    const steps = (list, head, body) => (list.length ? `<ol class="gd-steps">${list.map((r) => `<li>${head && r[head] ? `<b>${tx(r[head])}</b>` : ''}${body && r[body] ? `<span>${tx(r[body])}</span>` : ''}</li>`).join('')}</ol>` : '');
    const cards = (list, key) => (list.length ? `<ul class="gd-cards">${list.map((r) => `<li>${tx(r[key])}</li>`).join('')}</ul>` : '');
    const usage = rowsOf(p.install_steps);
    const figure = (src) => `<figure class="gd-img gd-pic"><img src="${esc(src)}" alt="${esc(p.title)} 사진" loading="lazy"></figure>`;
    /* 기획안에 칸별 사진이 정해져 있으면 그 자리에만 넣고, 없으면 예전처럼 둘째 사진부터 글 사이에 하나씩 넣는다 */
    const placed = !!X['보여 주기 사진'] || rowsOf(p.selling_points).some((r) => r['사진']);
    const pics = placed ? [] : (p.images || []).slice(1);
    const pic = () => (pics.length ? figure(pics.shift()) : '');
    const hx = (key) => (X[key] && typeof X[key] === 'object' && !Array.isArray(X[key]) ? X[key] : {});
    const photos = (v) => (Array.isArray(v) ? v : v ? [v] : []).filter((s) => typeof s === 'string');
    const block = (key, title, body, tone) => {
      if (!body) return '';
      const x = hx(key), ph = photos(x['사진']), t = x['제목'] || title;
      return `<section class="gd-sec gd-c${tone ? ' gd-' + tone : ''}">${x['작은 제목'] ? `<p class="gd-eb">${tx(x['작은 제목'])}</p>` : ''}${t ? `<h3 class="gd-t">${tx(t)}</h3>` : ''}${x['글'] ? `<p class="gd-lead">${tx(x['글'])}</p>` : ''}${ph.length ? `<div class="gd-ph${ph.length > 1 ? ' many' : ''}">${ph.map((s) => `<img src="${esc(s)}" alt="${esc(p.title)} 사진" loading="lazy">`).join('')}</div>` : ''}${body}</section>`;
    };
    const points = rowsOf(p.selling_points).map((r, i) => `<div class="gd-point">${r['사진'] ? `<img src="${esc(r['사진'])}" alt="${esc(r['제목'] || p.title)}" loading="lazy">` : ''}<p class="gd-k">POINT ${String(i + 1).padStart(2, '0')}</p><h4>${tx(r['제목'])}</h4>${para(r['설명'])}</div>`).join('');
    const swatch = rowsOf(X['색 고르기']).map((c) => `<li><i style="background:${safeColor(c['색'])}"></i><div><p><b>${tx(c['이름'])}</b>${c['별칭'] ? ` <small>${tx(c['별칭'])}</small>` : ''}</p>${c['뜻'] ? `<p class="gd-wish">${tx(c['뜻'])}</p>` : ''}${para(c['설명'])}</div></li>`).join('');
    const motifs = rowsOf(p.motifs).map((m, i) => {
      const [nm, sub] = String(m['문양'] || '').split(/ \((.*)\)$/);
      return `<div class="gd-motif">${m['색'] ? `<i class="gd-sw" style="background:${safeColor(m['색'])}"></i>` : `<span class="gd-n">${i + 1}</span>`}<div><h4>${tx(nm)}${sub ? ` <small>${tx(sub)}</small>` : ''}</h4>${para(m['뜻'])}${m['바람'] && m['바람'] !== '-' ? `<p class="gd-wish">“${tx(m['바람'])}”</p>` : ''}</div></div>`;
    }).join('');
    const box = rowsOf(p.box_contents).map((r) => `<li><b>${tx(r['구성품'])}${r['수량'] ? ` <small>× ${tx(r['수량'])}</small>` : ''}</b>${r['설명'] ? `<span>${tx(r['설명'])}</span>` : ''}</li>`).join('');
    const useBody = usage.length ? `<ol class="gd-steps">${usage.filter((r) => r['순서'] !== '-').map((r) => `<li><span>${tx(r['방법'])}</span></li>`).join('')}</ol>${usage.filter((r) => r['순서'] === '-').map((r) => `<p class="gd-note">${tx(r['방법'])}</p>`).join('')}` : '';
    const off = offOf(p);
    const imgs = p.images || [];
    /* 가격·배송 칸: 네이버 쇼핑처럼 할인 전 가격 → 할인율·판매가, 그 아래 배송 줄 */
    const priceBlk = (cls) => `<div class="${cls}">${off ? `<s>${won(p.list_price)}</s>` : ''}<p>${off ? `<span class="gd-off">${off}%</span>` : ''}<b>${esc(priceText(p))}</b></p></div>`;
    const infoRows = (shipLine(p) || p.is_sample) ? `<dl class="gd-dl">${shipLine(p) ? `<div><dt>배송</dt><dd>${tx(shipLine(p))}${X['배송 덧붙임'] ? `<small>${tx(X['배송 덧붙임'])}</small>` : ''}</dd></div>` : ''}${p.is_sample ? '<div><dt>판매</dt><dd>기획 예시라 아직 팔지 않아요</dd></div>' : ''}</dl>` : '';
    const parts = [
      imgs.length ? `<div class="g-wrap${imgs.length > 1 ? ' many' : ''}"><div class="g-stage"><div class="gallery">${imgs.map((src, i) => `<img src="${esc(src)}" alt="${esc(p.title)} 사진 ${i + 1}">`).join('')}</div>${imgs.length > 1 ? '<button type="button" class="g-arrow prev" data-gstep="-1" aria-label="이전 사진">‹</button><button type="button" class="g-arrow next" data-gstep="1" aria-label="다음 사진">›</button>' : ''}</div>${imgs.length > 1 ? `<div class="g-thumbs" aria-label="사진 미리보기">${imgs.map((src, i) => `<button type="button" class="g-th" data-gi="${i}" aria-label="사진 ${i + 1} 보기"${i ? '' : ' aria-current="true"'}><img src="${esc(src)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div>` : '',
      `<div class="gd-sum"><p class="gd-store">${esc(h.name)} × 공명</p><h2 class="gd-sum-t">${tx(p.title)}</h2>${p.full_name ? `<p class="gd-full">${tx(p.full_name)}</p>` : ''}${p.subtitle ? `<p class="gd-sum-s">${tx(p.subtitle)}</p>` : ''}
        ${priceBlk('gd-price')}${infoRows}</div>`,
      `<nav class="gd-tabs" aria-label="상품 안내"><button type="button" data-pane="gd-info" aria-current="true">상세정보</button><button type="button" data-pane="gd-spec">상품정보</button><button type="button" data-pane="gd-qna">문의</button><button type="button" data-pane="gd-ship">배송/교환</button></nav>`,
      '<div class="gd-pane" id="gd-info">',
      `<header class="gd-top"><p>${tx(X['영문'] || h.name + ' × 공명')}</p><h2 class="gd-h">${tx(p.title)}</h2>${p.full_name ? `<p class="gd-full">${tx(p.full_name)}</p>` : ''}${para(p.subtitle)}${p.hook ? `<p class="gd-hook">${tx(p.hook)}</p>` : ''}</header>`,
      block('공감', '', para(p.intro_scene) || para(p.description)), pic(),
      block('전통', '전통의 의미', para(p.story_tradition), 'dark'),
      X['보여 주기 사진'] ? figure(X['보여 주기 사진']) : pic(),
      block('포인트', '이 물건만의 이야기', points + (swatch ? `<ul class="gd-swatch">${swatch}</ul>` : '')), pic(),
      block('문양', '담긴 무늬와 뜻', motifs, 'cream'),
      block('만든 사람', '만든 사람', (maker.src ? `<figure class="gd-img"><img src="${esc(maker.src)}" alt="${esc(maker.alt)}" loading="lazy">${maker.cap ? `<figcaption class="gd-cap">${tx(maker.cap)}</figcaption>` : ''}</figure>` : '') + para(p.story_maker)),
      /* 2026-12-15 사용자 요청: 굿즈 상세에서는 '만드는 과정' 칸을 뺀다 */
      block('사용 장면', '이럴 때 곁에', cards(rowsOf(p.use_scenes), '장면'), 'cream'), pic(),
      block('추천', '이런 분께 권해요', cards(rowsOf(p.recommend_for), '내용')),
      block('상자', '상자를 열면', box ? `<ol class="gd-steps gd-box">${box}</ol>` : '', 'cream'),
      optSteps(p).length ? '' : block('구성', '고를 수 있는 구성', table(rowsOf(p.options).map((o) => [o['이름'] || o['순서'] || '', [o['추가 금액'] != null ? (Number(o['추가 금액']) ? '+' + won(o['추가 금액']) : '추가 금액 없음') : '',
        ...Object.entries(o).filter(([k]) => !['순서', '이름', '추가 금액', '입력', '안내', '사진'].includes(k)).map(([k, v]) => (k === '설명' ? v : `${k}: ${v}`)), o['안내'] || ''].filter(Boolean).join(' · ')]))),
      block('한눈에', '한눈에 보는 제품', (p.size_image ? `<div class="gd-img"><img src="${esc(p.size_image)}" alt="${esc(p.title)} 크기" loading="lazy"></div>` : '') + table(rowsOf(p.product_details).map((r) => [r['부분'], r['설명']]))),
      block('사용 방법', '사용 방법', useBody),
      pics.splice(0).map(figure).join(''),
      '</div><div class="gd-pane" id="gd-spec">',
      sec('제품 정보', table([['크기', p.size], ['무게', weight(p.weight_g)], ['소재', p.materials],
        ['구성', (p.package_items || []).join(', ')], ['만든 곳', p.maker], ['제조국', p.origin_country], ['품질 보증', p.warranty],
        ...Object.entries(p.specs && typeof p.specs === 'object' ? p.specs : {})])
        + (p.care ? `<h4 class="gd-sub">관리법</h4>${para(p.care)}` : '')),
      sec('알아 두세요', (p.notice || []).map(noticeLine).join('')),
      '</div><div class="gd-pane" id="gd-qna">',
      sec('자주 묻는 질문', rowsOf(p.faq).map((r) => `<details class="gd-faq"><summary>${tx(r['질문'])}</summary>${para(r['답'])}</details>`).join('')),
      `<a class="cta line gd-ask" href="#/ask/product/${esc(p.id)}">이 상품 문의하기</a>`,
      '</div><div class="gd-pane" id="gd-ship">',
      sec('배송·교환', (shipLine(p) ? `<p><b>${tx(shipLine(p))}</b></p>` : '') + para(p.shipping_info) + (p.warranty ? `<h4 class="gd-sub">교환·환불·A/S</h4>${para(p.warranty)}` : '') + autoPolicies(p)),
      '</div>',
      p.is_sample ? '<p class="gd-note">이 페이지는 공명 프로젝트의 기획 예시이며, 실제 판매 상품이 아닙니다.</p>' : '',
    ].join('');
    const buy = adult && !ok ? `<a class="cta" href="#/adult/${esc(p.id)}">성인 인증하고 구매하기</a>`
      : can ? `<a class="cta" href="#/order/${esc(p.id)}" data-buy="${esc(p.id)}">구매하기</a>` : '<button class="cta" disabled>구매 준비 중</button>';
    const likeBtn = `<button type="button" class="cta line like" data-act="like" data-id="${esc(p.id)}" aria-pressed="${liked}" aria-label="${liked ? '찜 풀기' : '찜하기'}"><span aria-hidden="true">${liked ? '♥' : '♡'}</span> 찜</button>`;
    /* 오른쪽 구매 칸 (네이버 쇼핑처럼): 이름 → 가격 → 배송 → 옵션 고르기 → 고른 상품·수량 → 총 상품 금액 → 구매하기 → 찜·문의 */
    return `<div class="svc"><div class="dt-wrap"><article>${back('#/goods', '굿즈샵')}<div class="gd">${parts}</div></article>
      <aside class="panel"><p class="dt-k">${esc(h.name)} · 굿즈</p><h2 class="pname">${tx(p.title)}</h2>${p.full_name ? `<p class="p-full">${tx(p.full_name)}</p>` : ''}${p.hook ? `<p class="plain">${tx(p.hook)}</p>` : ''}
      ${priceBlk('p-price')}${infoRows}
      ${optionBox(p)}${buyBox(p)}
      ${adult ? `<p class="gd-adult small"><span class="gd-19" aria-label="19세 이상">19</span>${ok ? '성인 인증을 마쳤어요.' : '성인 인증 후 구매할 수 있어요. 19세 미만에게는 팔지 않아요.'}</p>` : ''}
      <div class="buy-btns">${buy}</div>
      <div class="buy-sub">${likeBtn}<a class="cta line" href="#/ask/product/${esc(p.id)}">문의하기</a></div>
      ${cls ? `<div class="btns"><a class="cta line" href="#/classes/${esc(cls.id)}">직접 만들어 보기</a></div>` : ''}</aside></div>
      ${p.price ? `<div class="buybar"><button type="button" class="bb-like" data-act="like" data-id="${esc(p.id)}" aria-pressed="${liked}" aria-label="${liked ? '찜 풀기' : '찜하기'}">${liked ? '♥' : '♡'}<small>찜</small></button><button type="button" class="cta" data-buyto>${can || (adult && !ok) ? '구매하기' : '구매 준비 중'}</button></div>
      <dialog class="buysheet" aria-label="옵션 선택"><span class="bs-grip" aria-hidden="true"></span><div class="bs-head"><b>${optList(p).length ? (optSteps(p).length ? '옵션 선택' : '구성 선택') : '수량 선택'}</b><button type="button" class="bs-x" data-bsclose aria-label="닫기">✕</button></div>
        <div class="bs-body"></div><div class="bs-foot"><p class="bs-msg" role="alert"></p>${buy}</div></dialog>` : ''}</div>`;
  }

  const base = { goods: G.pages.goods, login: G.pages.login, home: G.pages.home, classes: G.pages.classes };

  /* 처음 화면 '인스타 모아 보기'에 매니저가 게시한 홍보물을 채운다. 없으면 app.js 의 예시가 남는다 */
  G.instaTiles = () => posts.slice(0, 6).map(newsTile).join('');
  G.pages.classes = (id) => base.classes(id) + (id ? related(id) : '');
  G.pages.news = (id) => {
    const p = posts.find((x) => x.id === id);
    if (!p) return `<div class="svc">${G.head('새 소식')}${posts.length ? `<div class="insta">${posts.map(newsTile).join('')}</div>` : '<p class="empty">아직 올라온 소식이 없어요.</p>'}</div>`;
    return `<div class="svc narrow">${back('#/', '홈')}${G.head(esc((p.body || {}).title))}${postHtml(p)}</div>`;
  };

  /* DB를 다 읽기 전에는 예전 시안 화면을 잠깐 보였다가 바꾸지 않고, 불러오는 중이라고만 보인다 */
  let goodsReady = false;
  G.pages.goods = (id) => {
    if (!goodsReady) return `<div class="svc">${id ? back('#/goods', '굿즈샵') : G.head('굿즈샵')}${ulimiAlley.html('상품을 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp')}</div>`;
    const p = products.find((x) => x.id === id);
    if (p) return goodsDetail(p) + (p.price ? `<div class="svc">${G.payHtml('goods', p.price, p.is_sample ? '1개 {w}에 팔리면' : '1개 {w}을 결제하면')}</div>` : '');
    if (id) return dbOk ? G.pages.missing() : base.goods(id);   /* DB에서 내린 상품은 예전 시안 상세로도 열리지 않게 */
    const ids = products.map((x) => x.id).concat(dbOk ? D.products.map((x) => x.id) : []);   /* DB를 읽었으면 시안 카드는 하나도 안 붙인다 */
    return base.goods(undefined, products.map(card).join(''), { ids, sample: products.length > 0 && products.every((x) => x.is_sample) });
  };

  const goodsPage = G.pages.goods;
  G.pages.goods = (id) => goodsPage(id) + (id ? related(id) : '');

  const MEMO = ['문 앞에 놓아 주세요', '경비실에 맡겨 주세요', '택배함에 넣어 주세요', '배송 전에 연락 주세요'];
  G.pages.order = (id) => {
    const p = products.find((x) => x.id === id);
    const demo = demoBuy(p);
    if (!p || (p.is_sample && !demo) || !p.price) return G.pages.missing();
    if (!session.get()) {   /* 견본 상품도 로그인·회원가입을 해야 주문서가 열린다(사용자 결정 2026-12-14) */
      store.set('after', '#/order/' + id);
      return `<div class="svc narrow">${G.head('로그인하면 주문할 수 있어요')}<div class="stack"><a class="cta" href="#/login">로그인 · 회원가입</a></div></div>`;
    }
    const pf = myProfile || {}, { o, text, qty } = pick(p), need = !!(o && o['입력']);
    if (optList(p).length && !o) return `<div class="svc narrow">${back('#/goods/' + esc(id), '상품')}${G.head('구성을 먼저 골라 주세요', '상품 페이지에서 구성을 선택한 뒤 구매하기를 눌러 주세요.')}<div class="stack"><a class="cta" href="#/goods/${esc(id)}">상품으로 돌아가기</a></div></div>`;
    if (need && !text) return `<div class="svc narrow">${back('#/goods/' + esc(id), '상품')}${G.head('새길 이름을 먼저 적어 주세요', '상품 페이지에서 구성과 새길 이름을 고른 뒤 구매하기를 눌러 주세요.')}<div class="stack"><a class="cta" href="#/goods/${esc(id)}">상품으로 돌아가기</a></div></div>`;
    const itemSum = (Number(p.price) || 0) * qty, extra = (o ? o.extra : 0) * qty, ship = Number(p.ship_fee) || 0, total = itemSum + extra + ship;
    const hasAddr = /^[0-9]{5}$/.test(pf.zipcode || '') && (pf.address || '').length >= 5;
    const row = (k, v, cls) => `<p class="o-row${cls ? ' ' + cls : ''}"><span>${k}</span><b>${v}</b></p>`;
    return `<div class="svc">${back('#/goods/' + esc(id), '상품')}${G.head('주문서', demo ? '견본 상품이라 주문·결제 화면을 미리 보여 드려요. 실제로 주문되거나 결제되지 않아요.' : '받는 곳과 금액을 확인하고 주문해 주세요.')}
    <form id="orderForm" class="form order" data-id="${esc(p.id)}"${demo ? ' data-demo="1"' : ''}>
      <input type="hidden" name="qty" value="${qty}">
      ${o ? `<input type="hidden" name="option_label" value="${esc(o['이름'])}">${need ? `<input type="hidden" name="engrave_text" value="${esc(text)}">` : ''}` : ''}
      <div class="o-main">
        <section class="obox"><h3>배송지</h3>
          <label>받는 분<input name="receiver" maxlength="40" autocomplete="name" value="${esc(pf.nickname || '')}" required></label>
          <label>연락처<input name="phone" inputmode="tel" autocomplete="tel" pattern="[0-9\\-]{9,20}" placeholder="010-0000-0000" value="${esc(pf.phone || '')}" required></label>
          ${hasAddr ? `<div class="addr-card"><p><small>내 정보에 저장한 주소</small>[${esc(pf.zipcode)}] ${esc(pf.address)}${pf.address_detail ? ' ' + esc(pf.address_detail) : ''}</p><button type="button" class="cta line" data-addr>변경</button></div>
          <div class="addr-in" hidden>${addrFields(pf, true)}</div>` : addrFields(pf, true)}
          <label>배송 요청사항<select name="memo_pick"><option value="">선택 안 함</option>${MEMO.map((m) => `<option>${m}</option>`).join('')}<option value="direct">직접 적기</option></select></label>
          <label class="memo-in" hidden>요청사항 직접 적기<input name="memo" maxlength="200"></label>
        </section>
        <section class="obox"><h3>주문 상품</h3>
          <div class="o-item">${(o && o['사진']) || (p.images && p.images[0]) ? `<img src="${esc((o && o['사진']) || p.images[0])}" alt="" loading="lazy">` : '<span class="o-thumb" aria-hidden="true"></span>'}
            <div><b>${tx(p.title)}</b><p>${o ? pickName(o, text) + ' / ' : ''}${qty}개</p></div><b class="o-sum">${won(itemSum + extra)}</b></div>
          <a class="o-change" href="#/goods/${esc(id)}">구성·수량 바꾸기</a>
        </section>
      </div>
      <div class="o-side">
        <section class="obox"><h3>결제 금액</h3>
          ${row('상품 금액', won(itemSum))}${extra ? row(esc(o['이름']), '+' + won(extra)) : ''}${row('배송비', ship ? won(ship) : p.ship_fee === 0 ? '무료' : '별도 안내')}
          ${row('최종 금액', won(total), 'o-total')}
        </section>
        <section class="obox o-pay"><h3>결제 수단</h3>
          ${demo ? `<label class="check"><input type="radio" name="pay" value="card" checked> 카드 결제 <small>토스페이먼츠 결제창에서 카드·간편결제로 결제해요</small></label>
          <label class="check"><input type="radio" name="pay" value="bank"> 계좌이체 <small>주문을 접수하면 담당자가 입금 계좌를 안내해요</small></label>` : `${cfg.pay ? `<label class="check"><input type="radio" name="pay" value="card" checked> 카드 결제 <small>${cfg.pay.test ? '시험 결제예요. 결제창은 진짜처럼 뜨지만 실제로 청구되지 않아요' : '토스페이먼츠 결제창에서 결제해요'}</small></label>` : ''}
          <label class="check"><input type="radio" name="pay" value="bank"${cfg.pay ? '' : ' checked'}> 계좌이체 <small>주문을 접수하면 담당자가 입금 계좌를 안내해요</small></label>
          ${cfg.pay ? '' : '<label class="check off"><input type="radio" name="pay" disabled> 카드 결제 <small>준비 중</small></label>'}`}
        </section>
        <section class="obox o-agree">
          <label class="check all"><input type="checkbox" data-agall> 전체 동의</label>
          <label class="check"><input type="checkbox" data-ag required> 주문 상품과 금액을 확인했어요 (필수)</label>
          <label class="check"><input type="checkbox" data-ag required> 개인정보 수집·이용 (필수)${pol('privacy')}</label>
          <p class="sub">취소·반품은 ${pol('refund').trim().replace('자세히 보기', '환불 규정')}을 따라요.</p>
          <p class="sub">주문 처리와 배송을 위해 받는 분·연락처·주소를 저장하고, 담당 직원만 봐요.</p>
          ${need && o['안내'] ? `<label class="check"><input type="checkbox" name="option_agreed" data-ag required> 각인 상품 환불 안내 (필수)</label><p class="sub">${tx(o['안내'])}</p>` : ''}
        </section>
        <button class="cta o-go" data-won="${won(total)}">${won(total)} ${cfg.pay || demo ? '결제하기' : '주문하기'}</button>
        ${demo ? '<p class="o-demo">미리보기예요. 눌러도 주문·결제되지 않아요.</p>' : ''}
      </div>
    </form></div>`;
  };
  /* 주문서: 주소 '변경', 요청사항 '직접 적기', 전체 동의 */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-addr]');
    if (!b) return;
    const box = b.closest('.obox').querySelector('.addr-in');
    box.hidden = false;
    b.closest('.addr-card').remove();
    box.querySelector('input[name="address_detail"]').focus();
  });
  document.addEventListener('change', (e) => {
    const f = e.target.form;
    if (!f || f.id !== 'orderForm') return;
    if (e.target.name === 'pay') {
      const go = f.querySelector('.o-go');
      go.textContent = go.dataset.won + (e.target.value === 'card' ? ' 결제하기' : ' 주문하기');
    }
    if (e.target.name === 'memo_pick') {
      const m = f.querySelector('.memo-in');
      m.hidden = e.target.value !== 'direct';
      if (!m.hidden) m.querySelector('input').focus();
    }
    const ags = [...f.querySelectorAll('[data-ag]')], all = f.querySelector('[data-agall]');
    if (e.target === all) ags.forEach((c) => { c.checked = all.checked; });
    else if (e.target.matches('[data-ag]')) all.checked = ags.every((c) => c.checked);
  });

  /* 주문 진행 단계. 손으로 만드는 물건은 '제작 중'으로 보인다 */
  const STEP = { ordered: 0, paid: 1, preparing: 1, shipped: 2, delivered: 3 };
  function flowBar(o) {
    if (!(o.status in STEP)) return '';
    const p = products.find((x) => x.id === o.product_id), at = STEP[o.status];
    return `<ol class="flow" aria-label="주문 진행">${['주문 접수', p && p.ship_type === '주문 제작' ? '제작 중' : '준비 중', '배송 중', '받음']
      .map((t, i) => `<li class="${i <= at ? 'on' : ''}"${i === at ? ' aria-current="step"' : ''}>${t}</li>`).join('')}</ol>`;
  }
  const orderNo = (o) => 'GM-' + new Date(o.created_at).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }).replace(/-/g, '') + '-' + String(o.id).slice(0, 4).toUpperCase();

  /* 기획안 3-5 '결제 이야기': 이 주문·신청에서 보유자께 가는 몫 (app.js 의 paySplit 규칙) */
  const PAID_ORDER = ['paid', 'preparing', 'shipped', 'delivered'], PAID_APP = ['confirmed', 'attended'];
  const orderShare = (o) => {
    const p = products.find((x) => x.id === o.product_id), ship = (p && Number(p.ship_fee)) || 0, s = G.paySplit('goods', (Number(o.amount) || 0) - ship);
    return s ? s.holder : 0;
  };
  const appShare = (a) => { const s = G.paySplit('class', a.classes && a.classes.price); return s ? s.holder * (Number(a.people) || 1) : 0; };
  const maekLine = (o) => {
    const v = orderShare(o);
    if (!v || ['canceled', 'refunded'].includes(o.status)) return '';
    return `<p class="done-maek">${PAID_ORDER.includes(o.status) ? `무형유산 보유자께 <b>${won(v)}</b>이 전해졌어요` : `결제가 확인되면 무형유산 보유자께 <b>${won(v)}</b>이 전해져요`}</p>`;
  };

  /* 기획안 5-9: 클래스가 없는 종목에 '클래스 열리면 알림 받기'. 표 class_alerts(item_id, user_id, created_at).
     알림 신청 수(class_alert_counts)는 매니저 웹이 다음 클래스를 고르는 근거로 읽는다 */
  let alertMine = new Set(), alertCount = {};
  async function loadAlerts() {
    if (!cfg.url) return;
    try { alertCount = Object.fromEntries((await api('/rest/v1/rpc/class_alert_counts', { method: 'POST', body: {} })).map((r) => [r.item_id, Number(r.alerts)])); } catch (e) { alertCount = {}; }
    if (!session.get()) { alertMine = new Set(); return; }
    try { alertMine = new Set((await api('/rest/v1/class_alerts?select=item_id&user_id=eq.' + encodeURIComponent(session.get().id), { auth: true })).map((r) => r.item_id)); } catch (e) { /* 표가 없으면 버튼만 보인다 */ }
  }
  G.alertBtn = (id) => {
    if (!cfg.url) return '';
    const now = new Date(), open = D.classes.some((c) => c.item === id && !c.example && !(c.startsAt && new Date(c.startsAt) < now));
    if (open) return '';
    const on = alertMine.has(id), n = alertCount[id] || 0;
    return `<div class="alert-box"><button type="button" class="cta line alert-btn" data-act="classAlert" data-item="${esc(id)}" aria-pressed="${on}">${on ? '알림 신청했어요 · 취소' : '클래스 열리면 알림 받기'}</button>
      <p class="fine">${n ? `${n}명이 이 종목 클래스를 기다리고 있어요. ` : ''}${on ? '클래스가 열리면 알려 드려요.' : '신청이 많은 종목부터 클래스를 열어요.'}</p></div>`;
  };

  /* 주문 완료: 주문번호, 금액, 구성, 받는 곳, 진행 단계 */
  let lastOrder = null, doneMiss = null;
  G.pages.done = (id) => {
    if (!session.get()) return G.pages.login();
    const o = lastOrder && lastOrder.id === id ? lastOrder : (myOrders || []).find((x) => x.id === id);
    if (!o) {
      if (doneMiss === id) return G.pages.missing();
      api('/rest/v1/orders?select=*,products(title)&id=eq.' + encodeURIComponent(id), { auth: true })
        .then((r) => { if (r && r[0]) lastOrder = r[0]; else doneMiss = id; })
        .catch(() => { doneMiss = id; })
        .then(() => { if (location.hash === '#/done/' + id) G.render(false); });
      return '<div class="svc narrow">' + ulimiAlley.html('주문 내역을 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp') + '</div>';
    }
    const p = products.find((x) => x.id === o.product_id), title = (o.products && o.products.title) || (p && p.title) || '굿즈';
    const row = (k, v) => `<p class="o-row"><span>${k}</span><b>${v}</b></p>`;
    return `<div class="svc narrow"><div class="done">
      <p class="done-ic" aria-hidden="true">✓</p><h2>${o.status === 'paid' ? '결제가 끝났어요' : '주문이 접수됐어요'}</h2><p class="sub">주문번호 ${esc(orderNo(o))}</p>
      <section class="obox">${row('상품', tx(title) + ` · ${o.qty}개`)}${o.option_label ? row('구성', esc(o.option_label) + (o.engrave_text ? ` · ${esc(o.engrave_text)}` : '')) : ''}${row('주문 금액', won(o.amount))}${row('받는 곳', esc(o.address))}</section>
      ${maekLine(o)}
      <section class="obox"><h3>주문 진행</h3>${flowBar(o)}<p class="sub">${o.status === 'paid' ? '결제를 확인했어요.' + (cfg.pay && cfg.pay.test ? ' 시험 결제라 실제로 청구되지 않았어요.' : '') : '담당자가 결제 방법을 안내드려요.'}${p && p.ship_type === '주문 제작' ? ' 장인이 만드는 동안 ‘제작 중’으로 보여요.' : ''}</p></section>
      <div class="stack"><a class="cta" href="#/orders" data-mytab="order">내 주문 보기</a><a class="cta line" href="#/goods">굿즈 더 둘러보기</a></div>
    </div></div>`;
  };

  /* 예전 '#/orders' 주소(로그인 뒤, 주문·신청 뒤)로 오면 처음 화면 위에 마이페이지 서랍을 연다 */
  G.pages.orders = () => {
    if (!session.get()) return G.pages.login();
    setTimeout(() => { location.replace(location.pathname + location.search + '#/'); openMy(); }, 0);
    return '';
  };

  /* 간편 로그인. 카카오·구글은 Supabase 기본 제공, 네이버는 Supabase 의 사용자 지정 공급자(custom:naver).
     카카오·구글은 Supabase 설정에서 켜면 버튼이 저절로 살아난다. 네이버는 설정 목록에 안 보여서 NAVER_ON 으로 켠다. */
  const NAVER_ON = true;
  const SOCIAL = [['kakao', '카카오'], ['custom:naver', '네이버'], ['google', '구글']];
  /* 간편 로그인 버튼 앞 로고 — 각 회사 안내서의 모양과 색을 그대로 쓴다 */
  const SNS_ICON = {
    kakao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M12 3.2c-5.2 0-9.4 3.3-9.4 7.4 0 2.6 1.7 4.9 4.3 6.2l-1.1 4c-.1.3.3.6.6.4l4.7-3.1c.3 0 .6.1.9.1 5.2 0 9.4-3.3 9.4-7.5S17.2 3.2 12 3.2z"/></svg>',
    naver: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M15.6 12.8 8.2 2H2v20h6.4V11.2L15.8 22H22V2h-6.4z"/></svg>',
    google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.6 5.9c4.4-4.1 6.7-10.1 6.7-17.2z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.2 1.5-4.9 2.3-8.3 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>',
  };
  const isOn = (id) => (id === 'custom:naver' ? NAVER_ON : !!external[id]);

  /* 약관 화면(policy.js) 링크. 가입 동의는 간편 가입 버튼과 이메일 가입에 함께 걸린다 (form="loginForm") */
  const pol = (k) => (G.policyLink ? ' ' + G.policyLink(k) : '');
  const joinAgree = () => `<fieldset class="join-ag"><legend>가입 동의</legend>
      <label class="check all"><input type="checkbox" data-jall> 전체 동의</label>
      <label class="check"><input type="checkbox" form="loginForm" data-jag required> 이용약관 동의 (필수)${pol('terms')}</label>
      <label class="check"><input type="checkbox" form="loginForm" data-jag required> 개인정보 수집·이용 동의 (필수)${pol('privacy')}</label>
      <label class="check"><input type="checkbox" form="loginForm" data-jag required> 만 14세 이상이에요 (필수)</label></fieldset>`;
  document.addEventListener('change', (e) => {
    const box = e.target.closest('.join-ag');
    if (!box) return;
    const ags = [...box.querySelectorAll('[data-jag]')], all = box.querySelector('[data-jall]');
    if (e.target === all) ags.forEach((c) => { c.checked = all.checked; });
    else all.checked = ags.every((c) => c.checked);
  });
  /* 로그인과 회원가입은 같은 칸을 쓰고, 어느 쪽으로 왔느냐에 따라 앞 버튼만 바뀐다 */
  const authPage = (join) => {
    if (!cfg.url) return base.login();
    if (session.get()) return G.pages.orders();
    const social = SOCIAL.map(([id, name]) => {
      const on = isOn(id);
      const k = id.replace('custom:', '');
      return `<button type="button" class="cta line sns sns-${k}" data-act="oauth" data-provider="${id}" ${on ? '' : 'disabled'}><i class="sns-ic">${SNS_ICON[k] || ''}</i><span>${name}로 ${join ? '가입하기' : '로그인'}${on ? '' : ' (준비 중)'}</span></button>`;
    }).join('');
    return `<div class="svc narrow">${G.head(join ? '회원가입' : '로그인', '둘러보기와 전생 테스트는 그냥 할 수 있어요. 로그인은 살 때와 문의할 때만 하면 돼요.')}
    <div class="panel">${join ? joinAgree() : ''}<div class="btns">${social}</div><p class="or"><span>또는 이메일로</span></p>
    <form id="loginForm" class="form">
      <label>이메일<input name="email" type="email" autocomplete="${join ? 'email' : 'username'}" required></label>
      <label>비밀번호 (8자 이상)<input name="password" type="password" minlength="8" autocomplete="${join ? 'new-password' : 'current-password'}" required></label>
      ${join ? '<label>비밀번호 확인<input name="again" type="password" minlength="8" autocomplete="new-password" required></label>' : ''}
      <p class="fine">구글·네이버 등 다른 사이트에서 쓰는 비밀번호와 다르게 정해 주세요. 공명 비밀번호만 따로 쓰는 게 안전해요.</p>
      ${join ? '<button class="cta" name="mode" value="signup">이메일로 가입하기</button>' : '<button class="cta" name="mode" value="login">로그인</button>'}
    </form>
    <p class="fine">${join ? '이미 가입했다면 <a href="#/login">로그인</a>' : '처음이라면 <a href="#/signup">회원가입</a> · <a href="#/forgot">비밀번호를 잊었어요</a>'}</p></div></div>`;
  };

  /* ── 비밀번호 찾기 ── 메일로 받은 링크를 누르면 #/reset 에서 새 비밀번호를 정한다 */
  G.pages.forgot = () => {
    if (!cfg.url) return base.login();
    return `<div class="svc narrow">${back('#/login', '로그인')}${G.head('비밀번호 찾기', '가입한 이메일을 적으면 비밀번호를 새로 정하는 링크를 보내 드려요.')}
    <div class="panel"><form id="forgotForm" class="form">
      <label>이메일<input name="email" type="email" autocomplete="email" required></label>
      <button class="cta">링크 받기</button>
    </form><p class="fine">메일이 안 보이면 스팸함도 확인해 주세요. 링크는 한 번만, 1시간 안에 쓸 수 있어요.</p></div></div>`;
  };
  G.pages.reset = () => {
    if (!cfg.url) return base.login();
    if (!session.get()) return `<div class="svc narrow">${G.head('링크가 만료됐어요', '비밀번호 찾기를 다시 해 주세요.')}<div class="stack"><a class="cta" href="#/forgot">비밀번호 찾기</a></div></div>`;
    return `<div class="svc narrow">${G.head('새 비밀번호 정하기', esc(session.get().email || ''))}
    <div class="panel"><form id="resetForm" class="form">
      <label>새 비밀번호 (8자 이상)<input name="password" type="password" minlength="8" autocomplete="new-password" required></label>
      <label>한 번 더<input name="again" type="password" minlength="8" autocomplete="new-password" required></label>
      <button class="cta">비밀번호 바꾸기</button>
    </form></div></div>`;
  };
  G.pages.login = () => authPage(false);
  G.pages.signup = () => authPage(true);

  /* ── 가입 마무리 · 내 정보 ── 처음 로그인하면(이메일 인증 버튼, 간편 로그인) 닉네임과 연락처·주소를 받는다.
     연락처·주소는 고르기: 적어 두면 주문서와 클래스 신청서에 미리 채워진다. 우편번호는 다음(카카오) 우편번호 검색. */
  function addrFields(pf, need) {
    const r = need ? ' required' : '', opt = need ? '' : ' (선택)';
    return `<label>우편번호${opt}<span class="zip"><input name="zipcode" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" value="${esc(pf.zipcode || '')}"${r}><button type="button" class="cta line" data-act="findAddr">주소 찾기</button></span></label>
      <label>주소${opt}<input name="address" minlength="5" maxlength="200" autocomplete="address-line1" value="${esc(pf.address || '')}"${r}></label>
      <label>상세 주소${opt}<input name="address_detail" maxlength="100" autocomplete="address-line2" value="${esc(pf.address_detail || '')}"></label>`;
  }
  const profilePage = (first) => {
    if (!cfg.url) return base.login();
    if (!session.get()) return G.pages.login();
    if (myProfile === undefined) { loadProfile().then(() => G.render(false)); return '<div class="svc narrow">' + ulimiAlley.html('내 정보를 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp') + '</div>'; }
    const pf = myProfile || {};
    /* 간편 로그인(구글 등)으로 처음 들어온 사람은 가입 화면의 동의 칸을 거치지 않았으니 여기서 받는다 */
    const prov = session.get().prov, social = first && prov && prov !== 'email';
    const SNS = { google: '구글', kakao: '카카오', 'custom:naver': '네이버' };
    const lead = !first ? esc(session.get().email || '') : social ? `${SNS[prov] || '간편 로그인'} 계정으로 들어왔어요. 약관에 동의하고 공명에서 쓸 닉네임을 정해 주세요.` : '이메일 인증이 끝났어요. 공명에서 쓸 닉네임을 정해 주세요.';
    return `<div class="svc narrow">${first ? '' : back('#/', '처음')}${G.head(first ? '가입을 마무리해요' : '내 정보', lead)}
    <div class="panel"><form id="profileForm" class="form" data-first="${first ? 1 : ''}">
      ${social ? joinAgree().replace(/ form="loginForm"/g, '') : ''}
      <label>닉네임 (1~20자)<input name="nickname" maxlength="20" autocomplete="nickname" value="${esc(myProfile ? pf.nickname : '')}" required></label>
      <p class="sub">아래는 적지 않아도 돼요. 적어 두면 굿즈 주문서와 클래스 신청서에 미리 채워져요.</p>
      <label>연락처 (선택)<input name="phone" inputmode="tel" autocomplete="tel" pattern="[0-9\\-]{9,20}" placeholder="010-0000-0000" value="${esc(pf.phone || '')}"></label>
      ${addrFields(pf, false)}
      <p class="sub">연락처·주소는 주문서·신청서를 미리 채우는 데만 쓰고, 나만 볼 수 있어요. '내 정보'에서 언제든 고치거나 지울 수 있어요.</p>
      <label class="check"><input type="checkbox" name="agree" ${pf.agreed_at ? 'checked' : ''}> 연락처·주소 저장에 동의해요 (적을 때만 필요해요)</label>
      <button class="cta">${first ? '가입 마치기' : '저장하기'}</button>
    </form></div></div>`;
  };
  G.pages.welcome = () => profilePage(true);
  G.pages.profile = () => profilePage(false);
  async function loadProfile() {
    if (!session.get()) { myProfile = undefined; return; }
    try {
      const rows = await api('/rest/v1/profiles?select=*&user_id=eq.' + encodeURIComponent(session.get().id), { auth: true });
      myProfile = rows[0] || null;
    } catch (e) { myProfile = undefined; }
  }
  /* 다음 우편번호 검색: 쓸 때만 불러온다 */
  function postcode() {
    if (window.daum && daum.Postcode) return Promise.resolve();
    return new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = 'https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
      s.onload = ok; s.onerror = () => no(new Error('주소 검색을 불러오지 못했어요. 직접 적어 주세요'));
      document.head.appendChild(s);
    });
  }

  /* ── 문의 ── 답변은 직원이 inquiries.answer 에 적으면 '내 문의'에 보인다 */
  const ASK = { product: '상품', shipping: '배송', refund: '환불·취소', class: '원데이 클래스', etc: '기타' };
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

  /* 상품이나 클래스 화면에서 왔으면 이름을 내용 앞에 적어 준다 */
  function askAbout(cat, ref) {
    if (cat === 'product') {
      const p = products.find((x) => x.id === ref) || D.products.find((x) => x.id === ref);
      return p ? p.title || p.name : '';
    }
    if (cat === 'class') return (D.classes.find((x) => x.id === ref) || {}).name || '';
    return '';
  }

  G.pages.ask = (cat, ref) => {
    if (!cfg.url) return `<div class="svc narrow">${G.head('문의하기', '문의 접수를 준비하고 있어요. 곧 이 화면에서 남길 수 있어요.')}</div>`;
    if (!session.get()) {
      store.set('after', location.hash);
      return `<div class="svc narrow">${G.head('문의하기', '답변을 이 화면에서 보여 드리려고 로그인이 필요해요.')}<div class="stack"><a class="cta" href="#/login">로그인 · 회원가입</a></div></div>`;
    }
    const order = cat === 'shipping' && UUID.test(ref || '') ? ref : '';
    const about = askAbout(cat, ref);
    const prefix = about ? `[${about}] ` : '';
    return `<div class="svc narrow">${G.head('문의하기')}
    <div class="panel"><form id="askForm" class="form" data-order="${order}" data-prefix="${esc(prefix)}">
      <label>어떤 문의인가요?<select name="category" required><option value="">골라 주세요</option>${Object.entries(ASK).map(([k, v]) => `<option value="${k}"${k === cat ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      ${order ? '<p class="sub">주문 내역에서 연 문의예요. 어떤 주문인지 함께 전달돼요.</p>' : ''}
      <label>내용 (1,000자까지)<textarea name="body" rows="6" maxlength="1000" required>${esc(prefix)}</textarea></label>
      <p class="sub">남긴 내용은 저장되고 담당 직원이 봐요. 답변은 아래 '내 문의'에 보여요. 계좌·카드번호는 적지 마세요.</p>
      <button class="cta">문의 보내기</button>
    </form></div>
    <h3 class="part">내 문의</h3><div id="myAsks" class="recs"><p class="empty">불러오는 중이에요…</p></div></div>`;
  };

  /* 목록만 따로 채운다. 화면 전체를 다시 그리면 쓰던 글이 지워진다 */
  async function fillAsks() {
    const box = $('#myAsks');
    if (!box || !session.get()) return;
    let rows;
    try {
      /* 직원 계정은 모든 문의를 읽을 수 있어서 내 것만 고른다 */
      rows = await api('/rest/v1/inquiries?select=category,body,answer,created_at&user_id=eq.' + encodeURIComponent(session.get().id) + '&order=created_at.desc', { auth: true });
    } catch (e) { box.innerHTML = '<p class="empty">문의를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>'; return; }
    box.innerHTML = rows.length ? rows.map((q) => `<div class="rec"><span class="k">${esc(String(q.created_at).slice(0, 10))}</span><span class="st${q.answer ? ' on' : ' off'}">${q.answer ? '답변 완료' : '답변 대기'}</span><h4>${esc(ASK[q.category] || q.category)}</h4><p class="pre">${esc(q.body)}</p>${q.answer ? `<p class="pre answer">${esc(q.answer)}</p>` : ''}</div>`).join('') : '<p class="empty">아직 남긴 문의가 없어요.</p>';
  }
  /* ── 성인 인증 ── 술(하향주)은 휴대폰 본인인증으로 19세 이상임을 확인한 회원만 산다.
     cfg.portone(상점 아이디·채널 키)이 있으면 PortOne 본인인증 창을 열고, 결과는 api/adult 가 PortOne 에 직접 물어 확인·저장한다.
     키가 아직 없으면 화면을 보여 주는 시연용(생년월일 입력)만 된다. 인증은 1년 동안 유지한다. */
  const ADULT_MS = 365 * 864e5;
  let adultAt = null;   /* 서버에 적힌 인증 시각(ms) */
  const demoKey = () => 'adult_demo_' + ((session.get() || {}).id || '');
  async function loadAdult() {
    adultAt = null;
    if (!cfg.url || !session.get()) return;
    try {
      const rows = await api('/rest/v1/adult_verifications?select=verified_at&user_id=eq.' + encodeURIComponent(session.get().id), { auth: true });
      if (rows && rows[0]) adultAt = Date.parse(rows[0].verified_at);
    } catch (e) { /* 표가 아직 없거나 못 읽으면 인증 전으로 본다 */ }
  }
  G.adultOk = () => {
    if (!session.get()) return false;
    if (adultAt && Date.now() - adultAt < ADULT_MS) return true;
    if (cfg.portone) return false;   /* 진짜 인증이 켜지면 시연용 기록은 쓰지 않는다 */
    const d = store.get(demoKey(), null);
    return !!d && Date.now() - d.at < ADULT_MS;
  };
  const backTo = (ref) => (ref ? '#/goods/' + ref : '#/goods');

  G.pages.adult = (ref) => {
    ref = ref && /^[a-z0-9-]+$/.test(ref) ? ref : '';
    if (!session.get()) {
      store.set('after', '#/adult/' + ref);
      return `<div class="svc narrow">${G.head('성인 인증', '술은 성인 인증을 마친 회원만 살 수 있어요. 먼저 로그인해 주세요.')}<div class="stack"><a class="cta" href="#/login">로그인</a><a class="cta line" href="#/signup">회원가입</a></div></div>`;
    }
    const trial = !!(cfg.portone && cfg.portone.test);   /* 무료 테스트 채널: 실제 성인 확인으로 믿지 않는다 */
    if (G.adultOk()) return `<div class="svc narrow">${G.head('성인 인증을 마쳤어요', '1년 동안 다시 인증하지 않아도 돼요.' + (trial ? ' 지금은 시험 중인 인증이에요.' : ''))}<div class="stack"><a class="cta" href="${backTo(ref)}">상품으로 돌아가기</a></div></div>`;
    const real = !!cfg.portone;
    return `<div class="svc narrow">${back(backTo(ref), '상품')}${G.head('성인 인증', '하향주는 술이라 19세 이상만 살 수 있어요. 한 번 인증하면 1년 동안 유지돼요.')}
    <div class="panel"><p class="gd-adult small"><span class="gd-19" aria-label="19세 이상">19</span>19세 미만 미성년자에게 판매할 수 없습니다.</p>
      <div class="btns"><button class="cta" data-act="adultPass" data-ref="${esc(ref)}" ${real ? '' : 'disabled'}>휴대폰 본인인증${real ? '하기' : ' · 연결 준비 중'}</button></div>
      ${real ? `${trial ? '<p class="adult-trial">시험 중인 인증이에요. 정식 계약 전 무료 테스트 연결이라, 실제 성인 확인으로 쓰지 않아요.</p>' : ''}<p class="fine">통신사 본인확인(PASS·문자)으로 생년월일만 확인해요. 이름·전화번호·생년월일은 저장하지 않고, 인증한 날짜만 남겨요.</p>` : `
      <p class="or"><span>시연용 확인</span></p>
      <form id="adultForm" class="form" data-ref="${esc(ref)}">
        <label>생년월일<input name="birth" type="date" min="1900-01-01" max="${new Date().toISOString().slice(0, 10)}" required></label>
        <label class="check"><input type="checkbox" required> 본인의 생년월일이 맞아요</label>
        <button class="cta">시연용으로 확인하기</button>
      </form>
      <p class="fine">휴대폰 본인인증을 연결하기 전이라 생년월일로만 확인하는 시연 화면이에요. 생년월일은 저장하지 않아요.</p>`}</div></div>`;
  };

  /* 시연용: 생년월일(청소년보호법 연 나이 기준) */
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f.id !== 'adultForm' || cfg.portone) return;
    e.preventDefault();
    const y = Number(String(new FormData(f).get('birth')).slice(0, 4));
    if (!(y > 1900 && new Date().getFullYear() - y >= 19)) { toast('19세 미만은 살 수 없어요'); return; }
    store.set(demoKey(), { at: Date.now() });
    toast('성인 인증을 마쳤어요 (시연용)');
    location.hash = backTo(f.dataset.ref);
  });

  /* 진짜: PortOne 창을 열고, 끝나면 인증 번호만 api/adult 로 보낸다 */
  let sdk;
  const loadSdk = () => sdk || (sdk = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.portone.io/v2/browser-sdk.js';
    s.onload = () => ok(window.PortOne);
    s.onerror = () => { sdk = null; no(new Error('본인인증 창을 불러오지 못했어요')); };
    document.head.appendChild(s);
  }));
  async function finishAdult(id) {
    await api('/auth/v1/user', { auth: true });   /* 로그인 토큰이 낡았으면 여기서 새로 받는다 */
    const res = await fetch('api/adult', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.get().access }, body: JSON.stringify({ id }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || '성인 인증을 마치지 못했어요');
    await loadAdult();
    toast(cfg.portone && cfg.portone.test ? '성인 인증을 마쳤어요 (시험 인증)' : '성인 인증을 마쳤어요');
  }
  G.actions.adultPass = async (el) => {
    const ref = el.dataset.ref || '';
    el.disabled = true;
    try {
      const PortOne = await loadSdk();
      const id = 'iv-' + crypto.randomUUID();
      store.set('adult_back', ref);
      /* 휴대폰에서는 창 대신 페이지가 넘어갔다가 redirectUrl 로 돌아온다(start 에서 마무리) */
      const r = await PortOne.requestIdentityVerification({ storeId: cfg.portone.storeId, channelKey: cfg.portone.channelKey, identityVerificationId: id, redirectUrl: here(),
        bypass: { inicisUnified: { flgFixedUser: 'N' } } });   /* KG이니시스 통합인증은 이 값이 꼭 있어야 한다(N: 고객이 직접 입력) */
      if (!r || r.code) throw new Error((r && r.message) || '본인인증을 마치지 않았어요');
      await finishAdult(id);
      location.hash = backTo(ref);
    } catch (e) { toast(e.message); el.disabled = false; }
  };
  /* ── 카드 결제 ── 주문(금액은 DB 가 정함)을 먼저 만들고 PortOne 결제창을 연다.
     끝나면 주문 번호만 api/pay 로 보내고, 서버가 PortOne 에 직접 물어 금액이 맞으면 '결제 확인'으로 바꾼다. */
  async function askPay(o) {
    const p = products.find((x) => x.id === o.product_id);
    try {
      const PortOne = await loadSdk();
      /* 휴대폰에서는 창 대신 페이지가 넘어갔다가 redirectUrl 로 돌아온다(start 에서 마무리) */
      const r = await PortOne.requestPayment({
        storeId: cfg.pay.storeId, channelKey: cfg.pay.channelKey, paymentId: 'pay-' + o.id,
        orderName: ((o.products && o.products.title) || (p && p.title) || '공명 굿즈') + (o.option_label ? ' · ' + o.option_label : ''),
        totalAmount: Number(o.amount) + (Number(p && p.ship_fee) || 0), currency: 'CURRENCY_KRW', payMethod: 'CARD',
        customer: { fullName: o.receiver, phoneNumber: String(o.phone || '').replace(/\D/g, '') },
        redirectUrl: here() + '?pay_order=' + o.id
      });
      return !r || r.code ? (r && r.message) || '결제를 마치지 않았어요.' : '';
    } catch (e) { return e.message; }
  }
  async function finishPay(id) {
    await api('/auth/v1/user', { auth: true });   /* 로그인 토큰이 낡았으면 여기서 새로 받는다 */
    const res = await fetch('api/pay', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.get().access }, body: JSON.stringify({ orderId: id }) });
    const data = await res.json().catch(() => ({}));
    myOrders = null;
    if (!res.ok) throw new Error(data.error || '결제를 확인하지 못했어요. 문의를 남겨 주세요.');
    if (lastOrder && lastOrder.id === id) lastOrder = { ...lastOrder, status: 'paid', payment_ref: 'pay-' + id };
    toast('결제를 마쳤어요');
  }
  /* 카드 결제에서 페이지째 돌아온 경우 */
  async function fromPayRedirect() {
    const q = new URLSearchParams(location.search);
    const id = q.get('pay_order');
    if (!id || !q.get('paymentId')) return;
    history.replaceState(null, '', location.pathname + location.hash);
    if (q.get('code')) {
      await api('/rest/v1/rpc/cancel_order', { method: 'POST', auth: true, body: { p_id: id } }).catch(() => {});
      myOrders = null;
      toast((q.get('message') || '결제를 마치지 않았어요.') + ' 주문은 취소했어요.');
      location.hash = '#/goods';
      return;
    }
    await finishPay(id).catch((e) => toast(e.message));
    lastOrder = null;
    location.hash = '#/done/' + id;
  }

  /* 휴대폰 본인인증에서 페이지째 돌아온 경우 */
  async function fromAdultRedirect() {
    const q = new URLSearchParams(location.search);
    const id = q.get('identityVerificationId');
    if (!id) return;
    history.replaceState(null, '', location.pathname + location.hash);
    const ref = store.get('adult_back', '');
    if (q.get('code')) { toast(q.get('message') || '본인인증을 마치지 않았어요'); location.hash = '#/adult/' + ref; return; }
    try { await finishAdult(id); location.hash = backTo(ref); } catch (e) { toast(e.message); location.hash = '#/adult/' + ref; }
  }

  G.after.push((name) => { if (name === 'ask') fillAsks(); });

  async function loadProducts() {
    try { products = await api('/rest/v1/products?status=eq.published&select=*&order=created_at.desc'); dbOk = true; } catch (e) { products = []; }
    /* 기획안 5-6 ③ '규정은 자동으로': 환불·KC·주류 문구는 DB policies 표의 screen_text 를 그대로 붙인다. 못 읽으면 붙이지 않는다 */
    try { policyText = Object.fromEntries((await api('/rest/v1/policies?select=id,screen_text')).map((r) => [r.id, r.screen_text])); } catch (e) { policyText = {}; }
    /* 같은 때 올린 상품은 사용자 웹 시안 순서(data.js)대로, 새로 올린 상품은 맨 앞에 */
    const at = (p) => { const i = D.products.findIndex((x) => x.id === p.id); return i < 0 ? -1 : i; };
    products = products.map((p, i) => [p, i]).sort((a, b) => (a[0].created_at === b[0].created_at ? at(a[0]) - at(b[0]) : a[1] - b[1])).map(([p]) => p);
  }

  /* ── 클래스·홍보물 ── 운영 매니저 웹에서 게시한 것(id가 gm- 로 시작)과, 아래 SHOW_CLASSES 에 적은 DB 클래스만 보여 준다 */
  let posts = [];
  const examples = D.classes;
  /* 시연 클래스 '나만의 은반지 만들기'(c-jogak)는 2026-12-13 사용자 요청으로 내림. 다시 보이려면 id 를 넣는다.
     원데이 클래스 6개는 2026-12-13 사용자 요청("신청할 수 있게 열어줘")으로 DB 클래스로 열었다(supabase/migrations/20261213220200_open_oneday_classes.sql).
     신청은 applications 표에 들어가 운영 매니저 웹 '클래스 신청'에 뜬다 */
  /* 2026-12-15 사용자 요청: 대고장 클래스는 내리고, 조각장 '나만의 은반지 만들기'(c-jogak)는 다시 올림 */
  /* 2026-12-16 사용자 요청: 매니저 웹에서 은반지 클래스를 새로 만들어(gm-c2sgurz) 같은 클래스가 두 번 보여서, 원래 c-jogak 은 내림 */
  const SHOW_CLASSES = ['c-somokjang', 'c-changhojang', 'c-dancheongjang', 'c-mopiljang', 'c-hahyangju'];
  async function loadClasses() {
    let rows = [];
    const taken = {};
    const which = SHOW_CLASSES.length ? `or=(id.like.gm-*,id.in.(${SHOW_CLASSES.join(',')}))` : 'id=like.gm-*';
    try { rows = await api(`/rest/v1/classes?status=eq.published&${which}&select=*&order=starts_at`); } catch (e) { /* 못 받으면 예시만 */ }
    /* 남은 자리: 개인정보 없이 신청 인원 합계만 받는다 */
    try { (await api('/rest/v1/rpc/public_counts', { method: 'POST', body: {} })).forEach((r) => { if (r.kind === 'class') taken[r.id] = r.n; }); } catch (e) { /* 모르면 남은 자리를 안 보여 준다 */ }
    const real = rows.filter((r) => D.items.some((h) => h.id === r.item_id)).map((r) => {
      /* note 의 '준비물: / 안전: / 환불: …' 줄을 나눠 쓴다. 괄호 줄(시연용 값 안내)은 화면에 안 보인다 */
      const lines = String(r.note || '').split('\n').map((s) => s.trim()).filter(Boolean);
      const pick = (k) => { const l = lines.find((s) => s.startsWith(k + ':')); return l ? l.slice(k.length + 1).trim() : ''; };
      const bring = pick('준비물');
      return {
        id: r.id, item: r.item_id, name: r.title, intro: r.activity, points: lines.filter((s) => !/^[(（]/.test(s) && !/^(준비물|안전|환불):/.test(s)), detail: r.detail && typeof r.detail === 'object' ? r.detail : null,
        startsAt: r.starts_at, minutes: r.duration_min, place: r.place, price: r.price, capacity: r.capacity, takeaway: r.takeaway,
        minPeople: r.min_people, level: r.level, target: r.target, steps: Array.isArray(r.steps) ? r.steps : [],
        give: Array.isArray(r.materials) ? r.materials : [], bring: bring ? [bring] : [], refund: pick('환불'),
        left: r.capacity && r.id in taken ? Math.max(0, r.capacity - taken[r.id]) : null
      };
    });
    D.classes = real.concat(examples.filter((c) => !real.some((x) => x.item === c.item)));
  }
  async function loadPosts() {
    try { posts = await api('/rest/v1/rpc/published_posts', { method: 'POST', body: {} }); } catch (e) { posts = []; }
  }
  const postHtml = (p) => {
    const b = p.body || {};
    return `<div class="slides">${(b.slides || []).map((x) => `<div class="slide"><b>${esc(x.h)}</b><p class="pre">${esc(x.t)}</p></div>`).join('')}</div><p class="pre">${esc(b.post || '')}</p>`;
  };
  const newsTile = (p) => {
    const h = D.items.find((x) => x.id === (p.body || {}).item);
    return `<a href="#/news/${esc(p.id)}">${h ? G.motif(h.id) : ''}<span class="t">${esc((p.body || {}).title)}</span><span class="m">소식 · ${esc(String(p.created_at).slice(0, 10))}</span></a>`;
  };
  const related = (ref) => {
    const list = posts.filter((p) => (p.body || {}).ref === ref);
    return list.length ? `<div class="svc">${list.map((p) => `<h3 class="part">카드뉴스</h3>${postHtml(p)}`).join('')}</div>` : '';
  };

  G.pages.apply = (id) => {
    const c = D.classes.find((x) => x.id === id);
    if (!c || c.example) return G.pages.missing();
    /* 자리가 찼거나 지난 클래스로 들어온 경우: '없는 화면' 대신 까닭과 갈 곳을 알려 준다 */
    const past = c.startsAt && new Date(c.startsAt) < new Date();
    if (past || c.left === 0) return `${back('#/classes/' + esc(id), '클래스')}<h1>${past ? '이미 끝난 클래스예요' : '자리가 다 찼어요'}</h1>
      <p class="sub">${esc(c.name)}</p>
      <div class="stack"><a class="btn red wide" href="#/classes">다른 클래스 보기</a>${G.alertBtn && c.item ? G.alertBtn(c.item) : ''}</div>`;
    if (!session.get()) {
      store.set('after', '#/apply/' + id);
      return `<div class="svc narrow">${back('#/classes/' + esc(id), '클래스')}${G.head('로그인하면 신청할 수 있어요', esc(c.name))}<div class="stack"><a class="cta" href="#/login">로그인</a><a class="cta line" href="#/signup">회원가입</a></div></div>`;
    }
    /* 신청서: 주문서처럼 가운데 좁은 칸(최대 760px). 휴대폰에서는 화면 폭에 맞춘다 */
    const when = c.startsAt ? new Date(c.startsAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' }) : '';
    return `<div class="svc narrow apply">${back('#/classes/' + esc(id), '클래스')}${G.head('클래스 신청', '담당자가 연락해서 확정해요. 결제는 아직 받지 않아요.')}
    <div class="ap-cls"><b>${esc(c.name)}</b><span>${[when, c.place, c.price != null ? Number(c.price).toLocaleString('ko-KR') + '원' : ''].filter(Boolean).map(esc).join(' · ')}</span></div>
    <form id="applyForm" class="form ap-form" data-id="${esc(c.id)}">
      <label class="ap-n">인원<input name="people" type="number" min="1" max="${Math.min(10, c.left == null ? 10 : c.left)}" value="1" required></label>
      <div class="ap-two"><label>이름<input name="name" maxlength="40" autocomplete="name" required></label>
      <label>연락처<input name="phone" inputmode="tel" autocomplete="tel" pattern="[0-9\\-]{9,20}" placeholder="010-0000-0000" value="${esc((myProfile && myProfile.phone) || '')}" required></label></div>
      <label>남길 말 (선택)<textarea name="message" maxlength="500" rows="3" placeholder="궁금한 점이나 미리 알려 줄 것을 적어 주세요"></textarea></label>
      <div class="ap-agree"><p class="sub">클래스 안내와 연락을 위해 이름·연락처를 저장하고, 담당 직원만 봐요.</p>
      <label class="check"><input type="checkbox" required> 위 내용에 동의해요 (필수)${pol('privacy')}</label>
      ${c.item === 'hahyangju' ? '<label class="check"><input type="checkbox" required> 참가하는 사람 모두 만 19세 이상이에요 (필수)</label>' : ''}
      <p class="sub">취소와 환불은 ${pol('refund').trim().replace('자세히 보기', '환불 규정')}을 따라요.</p></div>
      <button class="cta">신청하기</button>
    </form></div>`;
  };
  /* ── 마이페이지 (v48 의 오른쪽 서랍) ── 신청한 클래스 · 들은 클래스 · 주문한 굿즈 · 찜(2026-12-14) */
  let mpTab = 'upcoming';
  const mp = () => $('#mypage');
  const md = (v) => esc(String(v).slice(5, 10).replace('-', '.'));
  const seoulWhen = (v) => new Date(v).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' });
  const EMPTY = {
    upcoming: '아직 신청한 클래스가 없어요.<br><a href="#/classes">원데이 클래스 보러 가기</a>',
    attended: '다녀온 클래스가 여기에 쌓여요.<br>담당자가 참여 완료로 바꾸면 후기를 남길 수 있어요.',
    order: '아직 주문한 굿즈가 없어요.<br><a href="#/goods">굿즈샵 보러 가기</a>',
    like: '아직 찜한 게 없어요.<br>클래스나 굿즈 사진의 ♡ 를 누르면 여기 모여요.<br><a href="#/classes">원데이 클래스</a> · <a href="#/goods">굿즈샵</a>'
  };
  /* 찜 한 칸: 찜한 id 가 클래스인지 굿즈인지 찾아 이름·종목·금액을 보여 준다. 내려간 상품이면 목록에서 뺀다 */
  function likeRec(id) {
    const c = D.classes.find((x) => x.id === id && !x.example);
    if (c) return `<div class="rec"><span class="k">원데이 클래스 · ${esc(item(c.item).name)}</span><span class="st">${c.price != null ? won(c.price) : '금액 미정'}</span>
      <h4>${esc(c.name)}</h4><div class="acts"><a href="#/classes/${esc(c.id)}">클래스 보기</a><button type="button" data-mp="unlike" data-id="${esc(c.id)}">찜 풀기</button></div></div>`;
    const p = products.find((x) => x.id === id);
    if (p) return `<div class="rec"><span class="k">굿즈 · ${esc(item(p.item_id).name)}</span><span class="st">${esc(priceText(p))}</span>
      <h4>${esc(p.title)}</h4><div class="acts"><a href="#/goods/${esc(p.id)}">상품 보기</a><button type="button" data-mp="unlike" data-id="${esc(p.id)}">찜 풀기</button></div></div>`;
    return '';
  }
  function appRec(a) {
    const c = a.classes || {}, gone = a.status === 'canceled', rv = myReviews.find((r) => r.application_id === a.id);
    let acts = '';
    if (ACTIVE_APP.includes(a.status)) acts = `<button type="button" data-mp="cancelApply" data-id="${esc(a.id)}">신청 취소</button><a href="#/ask/class/${esc(a.class_id)}">이 클래스 문의하기</a>`;
    if (a.status === 'attended' && !rv) acts = `<button type="button" data-mp="review" data-id="${esc(a.id)}">후기 남기기</button>`;
    return `<div class="rec${gone ? ' gone' : ''}" data-rid="${esc(a.id)}"><span class="k">원데이 클래스 · ${md(a.created_at)} 신청</span><span class="st${a.status === 'attended' ? ' on' : gone ? ' off' : ''}">${APPLY[a.status] || esc(a.status)}</span>
      <h4>${esc(c.title || '클래스')}</h4><p>${c.starts_at ? esc(seoulWhen(c.starts_at)) : '날짜 미정'} · ${a.people}명${c.place ? ' · ' + esc(c.place) : ''}${a.status === 'applied' ? ' · 담당자가 연락드려요' : ''}</p>
      ${rv ? `<blockquote>${esc(rv.body)}</blockquote>` : ''}${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;
  }
  function orderRec(o) {
    const gone = ['canceled', 'refunded'].includes(o.status);
    return `<div class="rec${gone ? ' gone' : ''}"><span class="k">굿즈 · ${md(o.created_at)} 주문</span><span class="st${o.status === 'delivered' ? ' on' : gone ? ' off' : ''}">${STATUS[o.status] || esc(o.status)}</span>
      <h4>${esc((o.products && o.products.title) || '굿즈')}</h4><p>${o.option_label ? esc(o.option_label) + (o.engrave_text ? ` ‘${esc(o.engrave_text)}’` : '') + ' · ' : ''}${o.qty}개 · ${won(o.amount)}${o.tracking_no ? ' · ' + esc((o.courier || '') + ' ' + o.tracking_no) : ''}${o.status === 'ordered' ? ' · 담당자가 연락드려요' : ''}</p>${flowBar(o)}
      <div class="acts">${o.status === 'ordered' ? `<button type="button" data-mp="cancelOrder" data-id="${esc(o.id)}">주문 취소</button>` : ''}<a href="#/ask/shipping/${esc(o.id)}">이 주문 문의하기</a></div></div>`;
  }
  function paintMy() {
    const d = mp();
    if (!d) return;
    const apps = myApps || [], orders = myOrders || [];
    const c = { upcoming: apps.filter((a) => ACTIVE_APP.includes(a.status)).length, attended: apps.filter((a) => a.status === 'attended').length, order: orders.filter((o) => !['canceled', 'refunded'].includes(o.status)).length, like: G.likes().map(likeRec).filter(Boolean).length };
    Object.keys(c).forEach((k) => { $('#c-' + k).textContent = c[k]; });
    d.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === mpTab)));
    const maek = myApps && myOrders ? orders.filter((o) => PAID_ORDER.includes(o.status)).reduce((t, o) => t + orderShare(o), 0) + apps.filter((a) => PAID_APP.includes(a.status)).reduce((t, a) => t + appShare(a), 0) : 0;
    const mk = $('#mp-maek');
    if (mk) mk.innerHTML = `<span>내가 이은 맥<small>지금까지 무형유산 보유자께 전한 금액</small></span><b>${won(maek)}</b>`;
    $('#mp-who').textContent = (myProfile && myProfile.nickname ? myProfile.nickname + ' · ' : '') + ((session.get() || {}).email || '');
    if (mpTab === 'like') { const l = G.likes().map(likeRec).filter(Boolean); $('#mp-list').innerHTML = l.length ? l.join('') : `<div class="mp-empty">${EMPTY.like}</div>`; return; }
    if (!myApps || !myOrders) { $('#mp-list').innerHTML = ulimiAlley.html('신청·주문 내역을 가져오는 중이에요', '울림이가 들고 오고 있어요…', 'images/ulimi-run.webp'); return; }
    const list = mpTab === 'order' ? orders.map(orderRec) : apps.filter((a) => (mpTab === 'attended') === (a.status === 'attended')).map(appRec);
    $('#mp-list').innerHTML = list.length ? list.join('') : `<div class="mp-empty">${EMPTY[mpTab]}</div>`;
  }
  function openMy(tab) {
    if (!session.get()) { location.hash = '#/login'; return; }
    if (tab) mpTab = tab;
    paintMy();
    if (!mp().open) mp().showModal();
    loadMine();
  }
  async function loadMine() {
    if (!session.get()) return;
    /* 직원 계정은 모든 신청·주문을 읽을 수 있어서 내 것만 고른다 */
    const mine = 'user_id=eq.' + encodeURIComponent(session.get().id) + '&order=created_at.desc';
    const [apps, orders, reviews] = await Promise.all([
      api('/rest/v1/applications?select=id,class_id,people,status,created_at,classes(title,starts_at,place,price)&' + mine, { auth: true }).catch(() => []),
      api('/rest/v1/orders?select=*,products(title)&' + mine, { auth: true }).catch((e) => { toast(e.message); return []; }),
      api('/rest/v1/reviews?select=application_id,body&' + mine, { auth: true }).catch(() => [])
    ]);
    myApps = apps; myOrders = orders; myReviews = reviews;
    loadAlerts().then(() => { if (/^#\/(items|classes)\//.test(location.hash)) G.render(false); });
    if (myProfile === undefined) await loadProfile();
    header();
    paintMy();
  }
  const mpBox = mp();
  if (mpBox) {
    $('#my-btn').addEventListener('click', () => openMy());
    mpBox.addEventListener('click', async (e) => {
      if (e.target === mpBox || e.target.closest('[data-mp-close]') || e.target.closest('a[href^="#/"]')) return mpBox.close();
      const tb = e.target.closest('[data-tab]');
      if (tb) { mpTab = tb.dataset.tab; return paintMy(); }
      const b = e.target.closest('[data-mp]');
      if (!b) return;
      const id = b.dataset.id, act = b.dataset.mp;
      if (act === 'logout') { mpBox.close(); return G.actions.logout(); }
      if (act === 'unlike') { G.store.set(G.likeKey(), G.likes().filter((x) => x !== id)); toast('찜을 풀었어요'); paintMy(); return G.render(false); }
      if (act === 'review') {
        const box = document.createElement('textarea');
        box.placeholder = '어땠나요? 한두 줄이면 충분해요';
        box.maxLength = 300;
        box.setAttribute('aria-label', '후기');
        const ok = document.createElement('button');
        ok.type = 'button'; ok.textContent = '후기 저장'; ok.dataset.mp = 'saveReview'; ok.dataset.id = id;
        b.parentElement.replaceChildren(ok);
        ok.parentElement.before(box);
        return box.focus();
      }
      b.disabled = true;
      try {
        if (act === 'cancelApply') {
          if (!window.confirm('클래스 신청을 취소할까요?')) { b.disabled = false; return; }
          await api('/rest/v1/applications?id=eq.' + encodeURIComponent(id), { method: 'PATCH', auth: true, headers: { Prefer: 'return=minimal' }, body: { status: 'canceled' } });
          toast('신청을 취소했어요');
          await loadClasses();
          G.render(false);
        }
        if (act === 'cancelOrder') {
          if (!window.confirm('주문을 취소할까요?')) { b.disabled = false; return; }
          await api('/rest/v1/rpc/cancel_order', { method: 'POST', auth: true, body: { p_id: id } });
          toast('주문을 취소했어요');
        }
        if (act === 'saveReview') {
          const body = (b.closest('.rec').querySelector('textarea').value || '').trim();
          if (!body) { toast('후기를 적어 주세요'); b.disabled = false; return; }
          await api('/rest/v1/reviews', { method: 'POST', auth: true, headers: { Prefer: 'return=minimal' }, body: { application_id: id, user_id: session.get().id, body } });
          toast('후기를 남겼어요');
        }
      } catch (err) { toast(err.message); b.disabled = false; return; }
      loadMine();
    });
  }

  async function enter() {
    myProfile = undefined;
    await loadProfile();
    /* 처음 로그인(가입 마무리 전)이면 가던 곳은 남겨 두고 먼저 '가입 마무리'로 */
    const next = myProfile === null ? '#/welcome' : store.get('after', '#/orders');
    if (myProfile !== null) store.set('after', '#/orders');
    loadMine();
    await loadAdult();
    if (location.hash === next) G.render(false); else location.hash = next;
  }

  Object.assign(G.actions, {
    async cancelApply(el) {
      if (!window.confirm('클래스 신청을 취소할까요?')) return;
      el.disabled = true;
      try {
        await api('/rest/v1/applications?id=eq.' + encodeURIComponent(el.dataset.id), { method: 'PATCH', auth: true, headers: { Prefer: 'return=minimal' }, body: { status: 'canceled' } });
        toast('신청을 취소했어요');
        await loadClasses();
      } catch (e) { toast(e.message); }
      loadMine();
      G.render(false);
    },
    oauth(el) {
      const miss = [...document.querySelectorAll('.join-ag [data-jag]')].find((c) => !c.checked);
      if (miss) { toast('가입하려면 필수 항목에 동의해 주세요'); miss.focus(); return; }
      location.href = cfg.url + '/auth/v1/authorize?provider=' + encodeURIComponent(el.dataset.provider) + '&redirect_to=' + encodeURIComponent(here());
    },
    logout() { session.set(null); myOrders = null; myApps = null; myReviews = []; myProfile = undefined; adultAt = null; alertMine = new Set(); header(); location.hash = '#/'; },
    async classAlert(el) {
      if (!session.get()) { store.set('after', location.hash); toast('로그인하면 알림을 받을 수 있어요'); location.hash = '#/login'; return; }
      const id = el.dataset.item, on = alertMine.has(id);
      el.disabled = true;
      try {
        if (on) await api('/rest/v1/class_alerts?item_id=eq.' + encodeURIComponent(id) + '&user_id=eq.' + encodeURIComponent(session.get().id), { method: 'DELETE', auth: true, headers: { Prefer: 'return=minimal' } });
        else await api('/rest/v1/class_alerts?on_conflict=item_id,user_id', { method: 'POST', auth: true, headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: { item_id: id, user_id: session.get().id } });
        toast(on ? '알림 신청을 취소했어요' : '알림을 신청했어요. 클래스가 열리면 알려 드려요');
        await loadAlerts();
      } catch (e) { toast(e.message); }
      G.render(false);
    },
    async findAddr(el) {
      const f = el.closest('form');
      try { await postcode(); } catch (e) { toast(e.message); return; }
      new daum.Postcode({
        oncomplete(d) {
          f.zipcode.value = d.zonecode;
          f.address.value = d.roadAddress || d.jibunAddress;
          f.address_detail.focus();
        }
      }).open();
    },
    async cancelOrder(el) {
      try { await api('/rest/v1/rpc/cancel_order', { method: 'POST', auth: true, body: { p_id: el.dataset.id } }); toast('주문을 취소했어요'); }
      catch (e) { toast(e.message); }
      loadMine();
    }
  });

  /* 내 주문은 열 때마다 새로 받는다 (매니저가 바꾼 상태가 보이게) */

  document.addEventListener('submit', async (e) => {
    const f = e.target;
    if (!['orderForm', 'loginForm', 'askForm', 'applyForm', 'forgotForm', 'resetForm', 'profileForm'].includes(f.id)) return;
    e.preventDefault();
    if (f.dataset.demo) {   /* 견본 상품 주문서: 결제 흐름만 보여 주고 주문·결제는 하지 않는다 */
      toast(f.pay && f.pay.value === 'bank' ? '정식 판매 때는 여기서 주문이 접수되고, 담당자가 입금 계좌를 안내해요. 지금은 견본이라 주문되지 않았어요.' : '정식 판매 때는 여기서 토스페이먼츠 결제창이 열려요. 지금은 견본이라 결제되지 않았어요.');
      return;
    }
    const fd = new FormData(f);
    const button = e.submitter || f.querySelector('button');
    button.disabled = true;
    try {
      if (f.id === 'loginForm') {
        const body = { email: String(fd.get('email')).trim(), password: String(fd.get('password')) };
        if (button.value === 'signup') {
          if (fd.get('password') !== fd.get('again')) { toast('두 비밀번호가 달라요'); button.disabled = false; return; }
          const data = await api('/auth/v1/signup?redirect_to=' + encodeURIComponent(here()), { method: 'POST', body });
          /* 이미 가입된 메일이면 Supabase 는 메일을 보내지 않고 빈 identities 를 돌려준다 */
          if (!data.access_token && Array.isArray(data.identities) && !data.identities.length) {
            toast('이미 가입된 메일이에요. 로그인하거나 비밀번호 찾기를 해 주세요');
            button.disabled = false;
            return;
          }
          if (!data.access_token) {
            f.outerHTML = `<p class="plain"><b>${esc(body.email)}</b> 로 인증 메일을 보냈어요.<br>메일의 <b>[이메일 인증하기]</b> 버튼을 누르면 가입을 마무리하는 화면으로 넘어가요.<br><small>메일이 안 보이면 스팸함도 확인해 주세요.</small></p>`;
            return;
          }
          keep(data);
        } else {
          await token('password', body);
        }
        enter();
      } else if (f.id === 'profileForm') {
        const v = (k) => String(fd.get(k) || '').trim() || null;
        const row = { nickname: v('nickname'), phone: v('phone'), zipcode: v('zipcode'), address: v('address'), address_detail: v('address_detail') };
        const personal = row.phone || row.zipcode || row.address || row.address_detail;
        if (!row.nickname) { toast('닉네임을 적어 주세요'); button.disabled = false; return; }
        if (personal && !fd.get('agree')) { toast('연락처·주소를 저장하려면 동의에 체크해 주세요'); button.disabled = false; return; }
        if ((row.zipcode || row.address) && !(row.zipcode && row.address)) { toast('우편번호와 주소를 같이 적어 주세요'); button.disabled = false; return; }
        row.agreed_at = personal ? (myProfile && myProfile.agreed_at) || new Date().toISOString() : null;
        row.updated_at = new Date().toISOString();
        const mine = 'user_id=eq.' + encodeURIComponent(session.get().id);
        const saved = myProfile
          ? await api('/rest/v1/profiles?' + mine, { method: 'PATCH', auth: true, headers: { Prefer: 'return=representation' }, body: row })
          : await api('/rest/v1/profiles', { method: 'POST', auth: true, headers: { Prefer: 'return=representation' }, body: { user_id: session.get().id, ...row } });
        myProfile = saved[0];
        if (f.dataset.first) {
          toast('가입을 마쳤어요. 반가워요, ' + myProfile.nickname + '님');
          const next = store.get('after', '#/orders');
          store.set('after', '#/orders');
          location.hash = next === '#/orders' ? '#/' : next;
        } else {
          /* 저장되면 버튼에 '저장했어요 ✓'를 잠깐 보여 주고, 화면은 그대로 둔 채 그 위에 마이페이지를 연다
             (처음 화면으로 갔다가 여는 방식은 홈이 잠깐 비쳐서 어색했다) */
          toast('내 정보를 저장했어요');
          button.textContent = '저장했어요 ✓';
          setTimeout(() => { if (location.hash === '#/profile') { openMy(); button.textContent = '저장하기'; button.disabled = false; } }, 700);
        }
      } else if (f.id === 'forgotForm') {
        await api('/auth/v1/recover?redirect_to=' + encodeURIComponent(here()), { method: 'POST', body: { email: String(fd.get('email')).trim() } });
        f.outerHTML = '<p class="plain"><b>메일을 보냈어요.</b><br>메일함의 링크를 누르면 새 비밀번호를 정할 수 있어요.</p>';
      } else if (f.id === 'resetForm') {
        if (fd.get('password') !== fd.get('again')) { toast('두 비밀번호가 달라요'); button.disabled = false; return; }
        await api('/auth/v1/user', { method: 'PUT', auth: true, body: { password: String(fd.get('password')) } });
        toast('비밀번호를 바꿨어요');
        location.hash = '#/';
      } else if (f.id === 'applyForm') {
        await api('/rest/v1/applications', {
          method: 'POST', auth: true, headers: { Prefer: 'return=minimal' },
          body: {
            class_id: f.dataset.id, user_id: session.get().id, people: Number(fd.get('people')),
            name: String(fd.get('name')).trim(), phone: String(fd.get('phone')).trim(), message: String(fd.get('message')).trim() || null
          }
        });
        toast('신청했어요. 담당자가 연락드려요');
        await loadClasses();
        myOrders = null;
        location.hash = '#/orders';
      } else if (f.id === 'askForm') {
        const body = String(fd.get('body')).trim();
        if (!body || body === f.dataset.prefix.trim()) { toast('문의 내용을 적어 주세요'); button.disabled = false; return; }
        await api('/rest/v1/inquiries', {
          method: 'POST', auth: true, headers: { Prefer: 'return=minimal' },
          body: { user_id: session.get().id, category: fd.get('category'), body, order_id: f.dataset.order || null }
        });
        toast('문의를 보냈어요');
        f.reset();
        button.disabled = false;
        fillAsks();
      } else {
        const pickMemo = String(fd.get('memo_pick') || '');
        const made = await api('/rest/v1/orders?select=*,products(title)', {
          method: 'POST', auth: true, headers: { Prefer: 'return=representation' },
          body: {
            user_id: session.get().id, product_id: f.dataset.id, qty: Number(fd.get('qty')),
            receiver: String(fd.get('receiver')).trim(), phone: String(fd.get('phone')).trim(), zipcode: String(fd.get('zipcode')).trim(),
            address: [fd.get('address'), fd.get('address_detail')].map((x) => String(x || '').trim()).filter(Boolean).join(' '),
            memo: (pickMemo === 'direct' ? String(fd.get('memo') || '').trim() : pickMemo) || null,
            ...(fd.get('option_label') ? { option_label: String(fd.get('option_label')), engrave_text: String(fd.get('engrave_text') || '').trim() || null, option_agreed: !!fd.get('option_agreed') } : {})
          }
        });
        myOrders = null;
        lastOrder = Array.isArray(made) && made[0] ? made[0] : null;
        if (lastOrder) store.set('opt_' + f.dataset.id, {});   /* 다음 주문은 처음부터 고른다 */
        if (lastOrder && cfg.pay && fd.get('pay') === 'card') {
          const why = await askPay(lastOrder);
          if (why) {   /* 결제창을 닫았거나 실패하면 방금 만든 주문은 취소해 재고를 돌려놓는다 */
            await api('/rest/v1/rpc/cancel_order', { method: 'POST', auth: true, body: { p_id: lastOrder.id } }).catch(() => {});
            lastOrder = null;
            throw new Error(why + ' 주문은 취소했어요.');
          }
          await finishPay(lastOrder.id).catch((e) => toast(e.message));
        }
        location.hash = lastOrder ? '#/done/' + lastOrder.id : '#/orders';
      }
    } catch (err) {
      toast(err.message);
      button.disabled = false;
    }
  });

  /* 카카오 로그인이나 메일 확인 뒤에 돌아오면 주소에 토큰이 붙어 온다 */
  async function fromRedirect() {
    /* 간편 로그인을 취소했거나 메일 인증 링크가 만료되면 #error=… 로 돌아온다 */
    if (/^#error/.test(location.hash) || /[?&]error=/.test(location.search)) {
      const q = new URLSearchParams(location.hash.slice(1) || location.search.slice(1));
      history.replaceState(null, '', location.pathname + '#/login');
      toast(/expired/.test(q.get('error_code') || q.get('error_description') || '') ? '인증 링크가 만료됐어요. 다시 가입하거나 로그인해 주세요' : '로그인하지 못했어요. 다시 해 주세요');
      return false;
    }
    if (!location.hash.startsWith('#access_token=')) return false;
    const q = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + '#/');
    session.set({ access: q.get('access_token'), refresh: q.get('refresh_token') });
    try {
      const user = await api('/auth/v1/user', { auth: true });
      session.set({ ...session.get(), id: user.id, email: user.email, prov: (user.app_metadata && user.app_metadata.provider) || 'email' });
    } catch (e) { session.set(null); toast('로그인하지 못했어요'); return false; }
    if (q.get('type') === 'recovery') store.set('after', '#/reset');   /* 비밀번호 찾기 메일의 링크 */
    return true;
  }

  async function start() {
    header();   /* 저장된 로그인이 있으면 처음부터 '마이'를 보인다 */
    try {
      const res = await fetch('api/config');
      if (res.ok) cfg = { ...cfg, ...(await res.json()) };
    } catch (e) { /* 서버 함수가 없으면 둘러보기만 */ }
    if (cfg.url) {
      const back_ = await fromRedirect();
      try { external = (await api('/auth/v1/settings')).external || {}; } catch (e) { external = {}; }
      await Promise.all([loadProducts(), loadClasses(), loadPosts(), loadAlerts()]);
      goodsReady = true;
      header();
      if (back_) return enter();
      if (session.get()) {
        await loadProfile();
        if (myProfile === null && !['#/welcome', '#/reset'].includes(location.hash)) location.hash = '#/welcome';
      }
      loadMine();   /* 오른쪽 위 숫자 */
      await loadAdult();
      if (session.get()) await fromAdultRedirect();
      if (session.get()) await fromPayRedirect();
    }
    goodsReady = true;   /* DB 주소가 없거나 못 읽었으면 예전 시안 화면으로 */
    G.render(false);
  }
  if (/^#\/(goods|items)/.test(location.hash)) G.render(false);   /* app.js 가 먼저 그린 시안 화면을 바로 '불러오는 중'으로 */
  start();
})();

/* 맨 위 줄 왼쪽 '뒤로' 버튼 (2026-12-15): 공명 안에서 옮겨 다닌 적이 있으면 바로 전 화면으로,
   처음 들어온 화면이면(인스타 링크 등으로 바로 들어옴) 공명 밖으로 나가지 않고 위 단계(상세 → 목록, 목록 → 처음 화면)로 */
(() => {
  const btn = document.getElementById('back-btn');
  if (!btn) return;
  let depth = Number(sessionStorage.getItem('gm_depth')) || 0, going = false;
  addEventListener('hashchange', () => {
    depth = going ? Math.max(0, depth - 1) : depth + 1;
    going = false;
    sessionStorage.setItem('gm_depth', String(depth));
  });
  const up = () => {
    const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
    return parts.length > 1 ? '#/' + parts[0] : '#/';
  };
  btn.addEventListener('click', () => {
    if (depth > 0 && history.length > 1) { going = true; history.back(); } else location.hash = up();
  });
})();

