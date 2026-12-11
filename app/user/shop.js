/* 공명 사용자 웹: 굿즈 주문·로그인·문의(Supabase)와 AI 복 이야기(api/ai).
   api/config 가 값을 줄 때만 켜진다. 서버 없이 파일만 열면 app.js 의 둘러보기만 된다. */
(function () {
  'use strict';
  const G = window.GM, D = window.DATA, { esc, item, glyph, back, toast, store } = G;
  const $ = (s) => document.querySelector(s);
  const won = (n) => Number(n).toLocaleString('ko-KR') + '원';
  const STATUS = { ordered: '주문 접수', paid: '결제 확인', preparing: '배송 준비', shipped: '발송', delivered: '배송 완료', canceled: '취소', refunded: '환불' };
  let cfg = { url: '', key: '', ai: false }, external = {}, products = [], myOrders = null, myApps = null, myReviews = [], myProfile;   /* myProfile: undefined=아직 안 읽음, null=가입 마무리 전 */
  const APPLY = { applied: '신청 접수', contacted: '연락드림', confirmed: '확정', attended: '참여 완료', canceled: '취소' };
  const ACTIVE_APP = ['applied', 'contacted', 'confirmed'];          // 아직 다녀오지 않은 신청
  const ACTIVE_ORDER = ['ordered', 'paid', 'preparing', 'shipped'];  // 아직 받지 않은 주문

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

  /* 테스트 결과 종류만 남긴다(이름 없음). 통계용이라 실패해도 화면은 그대로 둔다. */
  G.logResult = (type) => {
    if (!cfg.url) return;
    api('/rest/v1/quiz_logs', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { result_type: type } }).catch(() => {});
  };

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
  const picture = (p) => (p.images && p.images.length
    ? `<div class="gallery">${p.images.map((src) => `<img src="${esc(src)}" alt="${esc(p.title)}">`).join('')}</div>`
    : `<div class="dt-ph">${G.motif(p.item_id)}</div>`);
  const priceText = (p) => (p.is_sample ? '시안' : p.price ? won(p.price) : '가격 미정');
  const card = (p) => G.shopItem({ href: `#/goods/${esc(p.id)}`, img: p.images && p.images[0] ? esc(p.images[0]) : '', alt: esc(p.title), id: p.item_id, tag: p.is_sample ? '시안' : '판매 중', kicker: '', name: esc(p.title), price: esc(priceText(p)) });

  const base = { goods: G.pages.goods, login: G.pages.login, home: G.pages.home, classes: G.pages.classes };

  /* 처음 화면 '인스타 모아 보기'에 매니저가 게시한 홍보물을 채운다. 없으면 app.js 의 예시가 남는다 */
  G.instaTiles = () => posts.slice(0, 6).map(newsTile).join('');
  G.pages.classes = (id) => base.classes(id) + (id ? related(id) : '');
  G.pages.news = (id) => {
    const p = posts.find((x) => x.id === id);
    if (!p) return `<div class="svc">${G.head('새 소식')}${posts.length ? `<div class="insta">${posts.map(newsTile).join('')}</div>` : '<p class="empty">아직 올라온 소식이 없어요.</p>'}</div>`;
    return `<div class="svc narrow">${back('#/', '홈')}${G.head(esc((p.body || {}).title))}${postHtml(p)}</div>`;
  };

  G.pages.goods = (id) => {
    const p = products.find((x) => x.id === id);
    if (p) {
      const can = !p.is_sample && p.price;
      return `<div class="svc"><div class="dt-wrap"><article>${back('#/goods', '굿즈')}<h2>${esc(p.title)}</h2><p class="dt-lede">${esc(p.description)}</p>${picture(p)}</article>
      <aside class="panel"><div class="sum first"><b>${esc(priceText(p))}</b></div>
      <div class="btns">${can ? `<a class="cta" href="#/order/${esc(p.id)}">주문하기</a>` : '<button class="cta" disabled>구매 준비 중</button>'}<a class="cta line" href="#/ask/product/${esc(p.id)}">이 상품 문의하기</a></div></aside></div></div>`;
    }
    if (id) return base.goods(id);
    return base.goods(undefined, products.map(card).join(''));
  };

  const goodsPage = G.pages.goods;
  G.pages.goods = (id) => goodsPage(id) + (id ? related(id) : '');

  G.pages.order = (id) => {
    const p = products.find((x) => x.id === id);
    if (!p || p.is_sample || !p.price) return G.pages.missing();
    if (!session.get()) {
      store.set('after', '#/order/' + id);
      return `<div class="svc narrow">${G.head('로그인하면 주문할 수 있어요')}<div class="stack"><a class="cta" href="#/login">로그인 · 회원가입</a></div></div>`;
    }
    const pf = myProfile || {};
    return `<div class="svc narrow">${back('#/goods/' + esc(id), '상품')}${G.head('주문하기', `${esc(p.title)} · ${won(p.price)}`)}
    <div class="panel"><form id="orderForm" class="form" data-id="${esc(p.id)}">
      <label>수량<input name="qty" type="number" min="1" max="10" value="1" required></label>
      <label>받는 분<input name="receiver" maxlength="40" autocomplete="name" required></label>
      <label>연락처<input name="phone" inputmode="tel" autocomplete="tel" pattern="[0-9\\-]{9,20}" placeholder="010-0000-0000" value="${esc(pf.phone || '')}" required></label>
      ${addrFields(pf, true)}
      <label>메모 (선택)<input name="memo" maxlength="200"></label>
      <p class="sub">주문 처리와 배송을 위해 이름·연락처·주소를 저장하고, 담당 직원만 봐요. 결제는 아직 연결 전이라 주문을 접수한 뒤 따로 안내해요.</p>
      <label class="check"><input type="checkbox" required> 위 내용에 동의해요</label>
      <button class="cta">주문 접수하기</button>
    </form></div></div>`;
  };

  /* 예전 '#/orders' 주소(로그인 뒤, 주문·신청 뒤)로 오면 처음 화면 위에 마이페이지 서랍을 연다 */
  G.pages.orders = () => {
    if (!session.get()) return G.pages.login();
    setTimeout(() => { location.replace(location.pathname + location.search + '#/'); openMy(); }, 0);
    return '';
  };

  /* 간편 로그인. 카카오·구글은 Supabase 기본 제공, 네이버는 Supabase 의 사용자 지정 공급자(custom:naver).
     카카오·구글은 Supabase 설정에서 켜면 버튼이 저절로 살아난다. 네이버는 설정 목록에 안 보여서 NAVER_ON 으로 켠다. */
  const NAVER_ON = false;
  const SOCIAL = [['kakao', '카카오'], ['custom:naver', '네이버'], ['google', '구글']];
  const isOn = (id) => (id === 'custom:naver' ? NAVER_ON : !!external[id]);

  /* 로그인과 회원가입은 같은 칸을 쓰고, 어느 쪽으로 왔느냐에 따라 앞 버튼만 바뀐다 */
  const authPage = (join) => {
    if (!cfg.url) return base.login();
    if (session.get()) return G.pages.orders();
    const social = SOCIAL.map(([id, name]) => {
      const on = isOn(id);
      return `<button type="button" class="cta line sns sns-${id.replace('custom:', '')}" data-act="oauth" data-provider="${id}" ${on ? '' : 'disabled'}>${name}로 ${join ? '가입하기' : '로그인'}${on ? '' : ' (준비 중)'}</button>`;
    }).join('');
    return `<div class="svc narrow">${G.head(join ? '회원가입' : '로그인', '둘러보기와 MBTI 테스트는 그냥 할 수 있어요. 로그인은 살 때와 문의할 때만 하면 돼요.')}
    <div class="panel"><div class="btns">${social}</div><p class="or"><span>또는 이메일로</span></p>
    <form id="loginForm" class="form">
      <label>이메일<input name="email" type="email" autocomplete="${join ? 'email' : 'username'}" required></label>
      <label>비밀번호 (8자 이상)<input name="password" type="password" minlength="8" autocomplete="${join ? 'new-password' : 'current-password'}" required></label>
      ${join ? '<label>비밀번호 확인<input name="again" type="password" minlength="8" autocomplete="new-password" required></label>' : ''}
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
    if (myProfile === undefined) { loadProfile().then(() => G.render(false)); return '<div class="svc narrow"><p class="plain">불러오는 중이에요…</p></div>'; }
    const pf = myProfile || {};
    return `<div class="svc narrow">${first ? '' : back('#/', '처음')}${G.head(first ? '가입을 마무리해요' : '내 정보', first ? '이메일 인증이 끝났어요. 공명에서 쓸 닉네임을 정해 주세요.' : esc(session.get().email || ''))}
    <div class="panel"><form id="profileForm" class="form" data-first="${first ? 1 : ''}">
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
    if (G.adultOk()) return `<div class="svc narrow">${G.head('성인 인증을 마쳤어요', '1년 동안 다시 인증하지 않아도 돼요.')}<div class="stack"><a class="cta" href="${backTo(ref)}">상품으로 돌아가기</a></div></div>`;
    const real = !!cfg.portone;
    return `<div class="svc narrow">${back(backTo(ref), '상품')}${G.head('성인 인증', '하향주는 술이라 19세 이상만 살 수 있어요. 한 번 인증하면 1년 동안 유지돼요.')}
    <div class="panel"><p class="gd-adult small"><span class="gd-19" aria-label="19세 이상">19</span>19세 미만 미성년자에게 판매할 수 없습니다.</p>
      <div class="btns"><button class="cta" data-act="adultPass" data-ref="${esc(ref)}" ${real ? '' : 'disabled'}>휴대폰 본인인증${real ? '하기' : ' · 연결 준비 중'}</button></div>
      ${real ? '<p class="fine">통신사 본인확인(PASS·문자)으로 생년월일만 확인해요. 이름·전화번호·생년월일은 저장하지 않고, 인증한 날짜만 남겨요.</p>' : `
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
    toast('성인 인증을 마쳤어요');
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
    try { products = await api('/rest/v1/products?status=eq.published&select=*&order=created_at.desc'); } catch (e) { products = []; }
  }

  /* ── 클래스·홍보물 ── 운영 매니저 웹에서 게시한 것만 보여 준다(id가 gm- 로 시작) */
  let posts = [];
  const examples = D.classes;
  async function loadClasses() {
    let rows = [];
    const taken = {};
    try { rows = await api('/rest/v1/classes?status=eq.published&id=like.gm-*&select=*&order=starts_at'); } catch (e) { /* 못 받으면 예시만 */ }
    /* 남은 자리: 개인정보 없이 신청 인원 합계만 받는다 */
    try { (await api('/rest/v1/rpc/public_counts', { method: 'POST', body: {} })).forEach((r) => { if (r.kind === 'class') taken[r.id] = r.n; }); } catch (e) { /* 모르면 남은 자리를 안 보여 준다 */ }
    const real = rows.filter((r) => D.items.some((h) => h.id === r.item_id)).map((r) => ({
      id: r.id, item: r.item_id, name: r.title, intro: r.activity, points: String(r.note || '').split('\n').filter(Boolean),
      startsAt: r.starts_at, minutes: r.duration_min, place: r.place, price: r.price, capacity: r.capacity, takeaway: r.takeaway,
      left: r.capacity && r.id in taken ? Math.max(0, r.capacity - taken[r.id]) : null
    }));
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
    if (!c || c.example || c.left === 0 || (c.startsAt && new Date(c.startsAt) < new Date())) return G.pages.missing();
    if (!session.get()) {
      store.set('after', '#/apply/' + id);
      return `<h1>로그인하면 신청할 수 있어요</h1><div class="stack"><a class="btn red wide" href="#/login">로그인 · 회원가입</a></div>`;
    }
    return `${back('#/classes/' + esc(id), '클래스')}<h1>클래스 신청</h1><div class="box"><b>${esc(c.name)}</b></div>
    <form id="applyForm" class="form" data-id="${esc(c.id)}">
      <label>인원<input name="people" type="number" min="1" max="${Math.min(10, c.left == null ? 10 : c.left)}" value="1" required></label>
      <label>이름<input name="name" maxlength="40" autocomplete="name" required></label>
      <label>연락처<input name="phone" inputmode="tel" autocomplete="tel" pattern="[0-9\\-]{9,20}" placeholder="010-0000-0000" value="${esc((myProfile && myProfile.phone) || '')}" required></label>
      <label>남길 말 (선택)<input name="message" maxlength="500"></label>
      <p class="sub">클래스 안내와 연락을 위해 이름·연락처를 저장하고, 담당 직원만 봐요. 담당자가 연락해서 확정해요. 결제는 아직 받지 않아요.</p>
      <label class="check"><input type="checkbox" required> 위 내용에 동의해요</label>
      <button class="btn red wide">신청하기</button>
    </form>`;
  };
  /* ── 마이페이지 (v48 의 오른쪽 서랍) ── 신청한 클래스 · 들은 클래스 · 주문한 굿즈 */
  let mpTab = 'upcoming';
  const mp = () => $('#mypage');
  const md = (v) => esc(String(v).slice(5, 10).replace('-', '.'));
  const seoulWhen = (v) => new Date(v).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' });
  const EMPTY = {
    upcoming: '아직 신청한 클래스가 없어요.<br><a href="#/classes">원데이 클래스 보러 가기</a>',
    attended: '다녀온 클래스가 여기에 쌓여요.<br>담당자가 참여 완료로 바꾸면 후기를 남길 수 있어요.',
    order: '아직 주문한 굿즈가 없어요.<br><a href="#/goods">굿즈샵 보러 가기</a>'
  };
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
      <h4>${esc((o.products && o.products.title) || '굿즈')}</h4><p>${o.qty}개 · ${won(o.amount)}${o.tracking_no ? ' · ' + esc((o.courier || '') + ' ' + o.tracking_no) : ''}${o.status === 'ordered' ? ' · 담당자가 연락드려요' : ''}</p>
      <div class="acts">${o.status === 'ordered' ? `<button type="button" data-mp="cancelOrder" data-id="${esc(o.id)}">주문 취소</button>` : ''}<a href="#/ask/shipping/${esc(o.id)}">이 주문 문의하기</a></div></div>`;
  }
  function paintMy() {
    const d = mp();
    if (!d) return;
    const apps = myApps || [], orders = myOrders || [];
    const c = { upcoming: apps.filter((a) => ACTIVE_APP.includes(a.status)).length, attended: apps.filter((a) => a.status === 'attended').length, order: orders.filter((o) => !['canceled', 'refunded'].includes(o.status)).length };
    Object.keys(c).forEach((k) => { $('#c-' + k).textContent = c[k]; });
    d.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === mpTab)));
    $('#mp-who').textContent = (myProfile && myProfile.nickname ? myProfile.nickname + ' · ' : '') + ((session.get() || {}).email || '');
    if (!myApps || !myOrders) { $('#mp-list').innerHTML = '<div class="mp-empty">불러오는 중이에요…</div>'; return; }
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
      api('/rest/v1/applications?select=id,class_id,people,status,created_at,classes(title,starts_at,place)&' + mine, { auth: true }).catch(() => []),
      api('/rest/v1/orders?select=*,products(title)&' + mine, { auth: true }).catch((e) => { toast(e.message); return []; }),
      api('/rest/v1/reviews?select=application_id,body&' + mine, { auth: true }).catch(() => [])
    ]);
    myApps = apps; myOrders = orders; myReviews = reviews;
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
      location.href = cfg.url + '/auth/v1/authorize?provider=' + encodeURIComponent(el.dataset.provider) + '&redirect_to=' + encodeURIComponent(here());
    },
    logout() { session.set(null); myOrders = null; myApps = null; myReviews = []; myProfile = undefined; adultAt = null; header(); location.hash = '#/'; },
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
      <div class="stack"><button class="cta line" data-act="story">${saved ? '다시 써 달라고 하기' : '내 이야기 받기'}</button></div>
      <p class="sub">재미로 보는 글이에요. 무료 AI를 쓰니 이름·연락처는 적지 마세요.</p></div>`;
  }
  G.after.push(fillStory);
  /* 내 주문은 열 때마다 새로 받는다 (매니저가 바꾼 상태가 보이게) */

  document.addEventListener('submit', async (e) => {
    const f = e.target;
    if (!['orderForm', 'loginForm', 'askForm', 'applyForm', 'forgotForm', 'resetForm', 'profileForm'].includes(f.id)) return;
    e.preventDefault();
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
          toast('내 정보를 저장했어요');
          button.disabled = false;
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
        await api('/rest/v1/orders', {
          method: 'POST', auth: true, headers: { Prefer: 'return=minimal' },
          body: {
            user_id: session.get().id, product_id: f.dataset.id, qty: Number(fd.get('qty')),
            receiver: String(fd.get('receiver')).trim(), phone: String(fd.get('phone')).trim(), zipcode: String(fd.get('zipcode')).trim(),
            address: [fd.get('address'), fd.get('address_detail')].map((x) => String(x || '').trim()).filter(Boolean).join(' '), memo: String(fd.get('memo')).trim() || null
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
      session.set({ ...session.get(), id: user.id, email: user.email });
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
      await Promise.all([loadProducts(), loadClasses(), loadPosts()]);
      header();
      if (back_) return enter();
      if (session.get()) {
        await loadProfile();
        if (myProfile === null && !['#/welcome', '#/reset'].includes(location.hash)) location.hash = '#/welcome';
      }
      loadMine();   /* 오른쪽 위 숫자 */
      await loadAdult();
      if (session.get()) await fromAdultRedirect();
    }
    G.render(false);
  }
  start();
})();
