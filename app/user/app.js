/* 공명 사용자 웹. 서버 없이 도는 정적 화면. 화면 주소는 #/ 뒤에 붙는다. */
(function () {
  'use strict';
  const D = window.DATA;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const item = (id) => D.items.find((x) => x.id === id);
  const day = (s) => { const [, m, d] = s.split('-').map(Number); return m + '월 ' + d + '일'; };

  const store = {
    get(k, f) {
      try {
        const v = JSON.parse(localStorage.getItem('gm_user_' + k));
        /* '로그인 뒤 갈 곳'은 30분만 기억한다: 며칠 전 문의하기 화면을 봤다고 오늘 가입 뒤 그리로 가지 않게 */
        if (k === 'after') return v && v.t && Date.now() - v.t < 30 * 60 * 1000 ? v.h : f;
        return v ?? f;
      } catch (e) { return f; }
    },
    set(k, v) { try { localStorage.setItem('gm_user_' + k, JSON.stringify(k === 'after' ? { h: v, t: Date.now() } : v)); } catch (e) { /* 저장 못 해도 화면은 돈다 */ } }
  };

  /* 찜은 로그인한 회원만(사용자 결정 2026-12-14). 같은 컴퓨터를 여러 사람이 써도 섞이지 않게 회원마다 따로 둔다 */
  const likeKey = () => 'likes_' + ((store.get('session', null) || {}).id || 'guest');
  const likes = () => store.get(likeKey(), []);

  let toastTimer;
  function toast(m) {
    const t = $('#toast');
    t.textContent = m;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
  }

  /* 종목마다: 한자, 전시 사진(창호장은 2026-12-13 컬러 사진으로 바꿈: e뮤지엄 국립민속박물관 민속 91142 분합문), 선 무늬. 사진은 대구 무형유산 보유자의 작품이 아니라 같은 종류의 '유형 예시'(e뮤지엄, 공공누리 제1유형) */
  const ART = {
    jogakjang: { img: 'jogak', hj: '彫刻匠', work: '청동 은입사 봉황문 향합', from: '국립중앙박물관', line: '<circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="24"/><path d="M50 12v14M50 74v14M12 50h14M74 50h14M23 23l10 10M67 67l10 10M77 23L67 33M33 67L23 77"/>' },
    somokjang: { img: 'somok', hj: '小木匠', work: '반닫이', from: '국립중앙박물관', line: '<path d="M12 30h46v18h30v40H42V70H12z"/><path d="M58 30v18M42 70V48h16"/>' },
    changhojang: { img: 'changho', hj: '窓戶匠', work: '분합문 (띠살문 두 짝)', from: '국립민속박물관', line: '<rect x="14" y="8" width="72" height="84"/><path d="M38 8v84M62 8v84M14 30h72M14 50h72M14 70h72"/>' },
    dancheongjang: { img: 'dancheong', hj: '丹靑匠', work: '서까래 단청문양', from: '국립민속박물관', line: '<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="27"/><circle cx="50" cy="50" r="13"/><path d="M50 10v80M10 50h80M22 22l56 56M78 22L22 78"/>' },
    daegojang: { img: 'daego', hj: '大鼓匠', work: '개량용고', from: '국립국악원', line: '<ellipse cx="50" cy="24" rx="36" ry="12"/><path d="M14 24v52c0 7 16 12 36 12s36-5 36-12V24"/><path d="M26 40v40M38 44v42M50 45v43M62 44v42M74 40v40"/>' },
    mopiljang: { img: 'mopil', hj: '毛筆匠', work: '붓', from: '울주민속박물관', line: '<path d="M50 6v52"/><path d="M43 58h14l-2 12c-1 10-3 18-5 24c-2-6-4-14-5-24z"/><path d="M44 12h12"/>' },
    hahyangju: { img: 'hahyang', hj: '荷香酒', work: '술춘 (술 담는 그릇)', from: '울주민속박물관', line: '<path d="M40 8h20v10c16 8 24 22 24 38c0 22-14 36-34 36S16 78 16 56c0-16 8-30 24-38z"/><path d="M40 18h20M22 48h56"/>' }
  };
  const photo = (h) => `design/${ART[h.id].img}.webp`;
  /* 원데이 클래스 사진: 팀이 만든 클래스 예시 이미지(03_디자인/ 원데이클래스 이미지 → images/class/<종목>.webp).
     이미지가 아직 없는 종목은 예전처럼 종목 유물 사진을 쓴다. 새 종목 이미지를 넣으면 CLASS_PIC 에 '종목: 사진 수'를 더한다.
     첫 장(<종목>.webp)은 목록 카드·상세 큰 사진, 나머지(<종목>-2.webp …)는 상세의 '수업 모습' 사진 */
  const CLASS_PIC = { jogakjang: 3, somokjang: 5, changhojang: 5, dancheongjang: 4, daegojang: 6, mopiljang: 3, hahyangju: 2 };
  /* 매니저 웹에서 클래스마다 올린 사진(detail.photo)이 있으면 그것을, 없으면 종목 예시 사진 (2026-12-15) */
  const ownPic = (c) => (c && c.detail && /^https:\/\//.test(c.detail.photo || '') ? c.detail.photo : '');
  const classPic = (h, c) => ownPic(c) || (CLASS_PIC[h.id] ? `images/class/${h.id}.webp` : '');
  /* 상세의 '수업 모습' 사진: 굿즈 상세처럼 사진 한 장 → 작은 제목·제목·설명 순서로, 알맞은 글 칸 바로 뒤에 놓는다.
     img: images/class/<종목>-<img>.webp, after: intro(이 클래스는) · plan(진행 순서) · who(누가 무엇을) · give(준비물) */
  /* 설명 글은 원래 클래스 내용(진행 순서·준비물·누가 무엇을·가져간 뒤에)에 있는 말로만 쓴다. 클래스 내용이 바뀌면 여기도 맞춘다 */
  const CLASS_SHOTS = {
    jogakjang: [
      { img: 2, after: 'intro', eb: '수업 모습', t: '망치로 두드려 모양을 잡아요', p: '은판을 망치로 두드려 반지 모양을 잡습니다.' },
      { img: 3, after: 'who', eb: '완성', t: '내 손으로 만든 은반지', p: '다듬은 반지를 손가락에 끼워 봅니다.' }],
    somokjang: [
      { img: 2, after: 'intro', eb: '시연', t: '쐐기 짜임을 먼저 봐요', p: '쐐기 짜임과 전통 수공구(톱·끌) 쓰는 법 시연을 먼저 봅니다.' },
      { img: 3, after: 'plan', eb: '수업 모습', t: '톱과 끌로 쐐기 자리를 다듬어요', p: '미리 재단한 부재에 먹금하고, 톱과 끌로 쐐기 자리와 모서리를 다듬습니다.' },
      { img: 4, after: 'give', eb: '준비물', t: '자리마다 놓아 둔 재료', p: '미리 재단한 독서대 부재와 톱·끌·방망이, 사포와 마감 오일, 장갑과 보안경까지 자리마다 놓아 드려요. 따로 가져올 것은 없어요.' },
      { img: 5, after: 'end', eb: '완성', t: '못 없이 짜 맞춘 나무 독서대', p: '쐐기를 박아 못 없이 조립합니다. 책뿐 아니라 태블릿이나 휴대폰을 올려 두는 받침으로도 쓰고, 분해해 포장해서 들고 갑니다.' }],
    changhojang: [
      { img: 2, after: 'intro', eb: '시연', t: '살대 끼우는 법을 먼저 봐요', p: '보유자가 살대를 깎아 못 없이 끼우는 과정을 시연하고, 조립 순서를 안내합니다.' },
      { img: 3, after: 'plan', eb: '수업 모습', t: '핀셋으로 창살 문양을 맞춰요', p: '미리 가공한 살대를 팔각 틀에 끼워 창살 문양을 맞춥니다. 작은 부품은 핀셋으로 끼우고, 본드와 사포로 마감합니다.' },
      { img: 4, after: 'give', eb: '준비물', t: '자리마다 놓아 둔 재료', p: '살대와 팔각 틀, 단청 색 술, 미리 맺어 둔 매듭과 구슬, 개고리까지 자리마다 놓아 드려요. 따로 가져올 것은 없어요.' },
      { img: 5, after: 'end', eb: '완성', t: '창살 문양 단청 술 키링', p: '미리 맺어 둔 매듭과 구슬을 매듭끈에 꿰어 술과 잇고, 개고리를 달아 키링을 완성합니다.' }],
    dancheongjang: [
      { img: 2, after: 'intro', eb: '수업 모습', t: '연한 색부터 차례로 올려요', p: '원목판에 옮긴 꽃문양 밑그림을 따라 연한 색부터 칠하고, 색을 겹쳐 단계를 만듭니다.' },
      { img: 3, after: 'plan', eb: '공방', t: '함께 칠하는 공방', p: '마지막에 테두리에 먹선과 흰 선을 긋고, 수성 바니시를 칠해 마르는 동안 서로의 작품을 보며 문양 이야기를 나눕니다.' },
      { img: 4, after: 'give', eb: '준비물', t: '자리마다 놓아 둔 재료', p: '원형 원목판과 받침대, 꽃문양 밑그림 종이, 안료와 아교 물, 붓과 팔레트를 드려요. 물감이 묻어도 되는 옷만 입고 오세요.' }],
    daegojang: [
      { img: 5, after: 'intro', eb: '시연', t: '줄 조이는 법을 먼저 봐요', p: '장인이 가죽 올리기, 줄 꿰기와 조이기, 소리 맞추기를 먼저 보여 줍니다.' },
      { img: 2, after: 'plan', eb: '수업 모습', t: '통에 가죽을 대고 줄을 꿰어요', p: '통에 가죽을 대고 줄을 꿰어 연결한 뒤, 줄을 당겨 조이고 매듭을 짓습니다. 마지막 조임과 소리 맞추기는 장인이 맡습니다.' },
      { img: 3, after: 'who', eb: '공방', t: '함께 만드는 공방', p: '통 짜기와 가죽 손질은 장인이 맡고, 가죽 올리기부터 매듭 짓기까지는 내가 직접 합니다.' },
      { img: 4, after: 'give', eb: '준비물', t: '자리마다 놓아 둔 장구 키트', p: '오동나무 통과 소가죽 북면, 조임 끈, 열채가 든 키트를 드려요. 따로 가져올 것은 없어요.' },
      { img: 6, after: 'end', eb: '완성', t: '내 손으로 조인 미니 장구', p: '채 잡는 법을 배워 기본 장단을 쳐 보고, 완성한 장구는 들고 갑니다. 소리가 처지면 줄을 다시 조이면 돼요.' }],
    mopiljang: [
      { img: 3, after: 'intro', eb: '시연', t: '장인의 손을 먼저 봐요', p: '붓의 구조와 털 종류를 듣고, 장인이 털을 고르고 가지런히 맞추는 시범을 봅니다.' },
      { img: 2, after: 'plan', eb: '수업 모습', t: '털을 빗고 묶어 붓을 만들어요', p: '미리 준비된 털을 정렬해 쇠빗으로 빗고, 실로 묶어 붓대에 끼운 뒤 풀을 먹입니다.' }],
    hahyangju: [
      { img: 2, after: 'intro', eb: '수업 모습', t: '고두밥과 누룩을 버무려요', p: '미리 쪄서 식힌 고두밥에 누룩과 물을 넣어 버무리고, 용기에 담아 이름표를 붙입니다. 술은 집에 가져가 익힙니다.' }]
  };
  /* 한 클래스 상세에서 쓰는 사진 꺼내기. 아직 안 쓴 사진은 마지막에 rest() 로 모두 붙인다 */
  const classShots = (h) => {
    const list = CLASS_SHOTS[h.id] || [], used = new Set();
    const fig = (s) => `<figure class="cls-shot"><img src="images/class/${h.id}-${s.img}.webp" alt="${esc(s.t)}" loading="lazy"><figcaption><p class="cls-eb">${esc(s.eb)} · 예시 이미지</p><h4>${esc(s.t)}</h4><p>${esc(s.p)}</p></figcaption></figure>`;
    const take = (key) => list.filter((s) => (key === '*' || s.after === key) && !used.has(s)).map((s) => { used.add(s); return fig(s); }).join('');
    return { at: take, rest: () => take('*') };
  };
  const credit = (h) => `유형 예시 · ${ART[h.id].work} · ${ART[h.id].from} 소장 · 공공누리 제1유형`;
  /* 종목 소개(#/items/…) 맨 위 사진: '만드는 과정'에 이미 쓰는 실제 작업 사진 중 그 종목이 한눈에 보이는 것.
     없는 종목(조각장·단청장·창호장)은 박물관 유물 사진을 그대로 쓰되 흑백 대신 컬러로 보여 준다. 출처는 '만드는 과정'과 같게 적는다 */
  const ROOM_PIC = {
    somokjang: { src: 'images/heritage/somokjang-4.jpg', alt: '짜 맞춘 가구를 조임쇠로 잡아 둔 모습', credit: '국가유산청, 소목장 ‘조임쇠로 고정’ · 공공누리 제4유형(출처표시·비상업·변경금지)' },
    daegojang: { src: 'images/heritage/daegojang-5.jpg', alt: '큰북에 씌운 가죽의 가장자리를 손질하는 모습', credit: '국가유산청, 대구 대고장 작업 사진 · 공공누리 제4유형(출처표시·비상업·변경금지)' },
    mopiljang: { src: 'images/heritage/mopiljang-4.jpg', alt: '붓대에 촉을 끼워 완성한 붓 네 자루', credit: '대구무형유산전수교육관, 모필장 페이지 완성한 붓 네 자루 · 재사용 허락 미확인 · 내부 MVP 시연용' },
    hahyangju: { src: 'images/heritage/hahyangju-3.jpg', alt: '찐 쌀을 손으로 헤치는 모습', credit: '하향주 누리집 OUR ORIGIN 사진 · 재사용 허락 미확인 · 내부 MVP 시연용' }
  };
  /* 종목 화면(소개 보기) 맨 위: 킹 v90 처럼 어두운 벽에 건 사진 세 점 — 보유자 사진과 작품 둘 (data-artisan.js, 2026-12-14) */
  const DGMH = '대구무형유산전수교육관';
  const roomFig = (h) => {
    const x = ((D.artisan || {}).room || {})[h.id];
    if (x && x.gal && x.gal.length) {
      const [main, ...rest] = x.gal;
      return `<div class="room-gal"><figure class="gal-main"><span class="gal-mat"><img src="${esc(main[0])}" alt="${esc(main[1])}${main[2] ? ' — ' + esc(main[2]) : ''}"></span><figcaption><b>${esc(main[1])}</b><span>${main[2] ? esc(main[2]) + ' · ' : ''}사진: ${DGMH}</span></figcaption></figure>
        <div class="gal-side">${rest.map(([f, t, d, ex]) => `<figure class="gal-f"><span class="gal-mat"><img src="${esc(f)}" alt="${ex ? esc(h.name) + ' 유형 예시 — ' + esc(t) : esc(x.who) + ' 보유자 작품 — ' + esc(t)}" loading="lazy"></span><figcaption><b>${esc(t)}</b><span>${esc(d)}${ex ? '' : ' · 사진: ' + DGMH}</span></figcaption></figure>`).join('')}</div></div>`;
    }
    const r = ROOM_PIC[h.id];
    return r ? `<figure class="room-ph is-photo"><img src="${r.src}" alt="${esc(r.alt)}"><figcaption>${esc(r.credit)}</figcaption></figure>`
      : `<figure class="room-ph is-color"><img src="${photo(h)}" alt="${esc(h.name)} 유형 예시 — ${esc(ART[h.id].work)}"><figcaption>${credit(h)}</figcaption></figure>`;
  };
  const motif = (id) => `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${(ART[id] || {}).line || ''}</svg>`;
  const glyph = (h, big) => `<span class="glyph${big ? ' big' : ''}" aria-hidden="true">${h.glyph}</span>`;
  const head = (title, sub) => `<div class="svc-head"><h2>${title}${sub ? `<small>${sub}</small>` : ''}</h2></div>`;
  const won = (n) => n.toLocaleString('ko-KR') + '원';

  const isPast = (c) => c.startsAt && new Date(c.startsAt) < new Date();
  const seoul = (v, o) => new Date(v).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', ...o });
  const when = (v) => seoul(v, { month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' });
  const classRow = (c) => {
    const h = item(c.item);
    const tag = c.example ? '예시' : isPast(c) ? '지난 회차' : '모집';
    const dt = c.startsAt
      ? `${seoul(c.startsAt, { month: 'numeric', day: 'numeric', weekday: 'short' })}<small>${seoul(c.startsAt, { hour: 'numeric', minute: '2-digit' })}</small>`
      : esc(h.name);
    return `<li><a href="#/classes/${esc(c.id)}"${c.startsAt ? '' : ' class="soon"'}><span class="dt">${dt}</span>
      <span class="nm"><b>${esc(c.name)}</b><span>${esc(h.one)}</span></span><span class="pl">${esc(c.place || '')}</span>
      <span class="seat">${c.capacity ? '정원 ' + c.capacity + '명' : ''}</span><span class="pr">${c.price != null ? won(c.price) : ''}</span><span class="go${tag === '모집' ? '' : ' off'}">${tag}</span></a></li>`;
  };
  const classList = (list) => `<ul class="cls">${list.map(classRow).join('')}</ul>`;
  /* 카드 사진 오른쪽 위 찜 하트 (킹 브랜치 v84). label 은 이미 esc 한 이름 */
  const heart = (id, label) => {
    const on = likes().includes(id);
    return `<button type="button" class="like" data-act="like" data-id="${esc(id)}" aria-pressed="${on}" aria-label="${label} ${on ? '찜 풀기' : '찜하기'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.7-7.6-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.7c0 5.5-7.6 10.2-7.6 10.2z"/></svg></button>`;
  };
  /* 굿즈 한 칸. 사진이 없으면 종목의 선 무늬를 그린다. o.like 가 있으면 찜 하트를 단다 */
  const shopItem = (o) => `<div class="sitem"><a href="${o.href}"><div class="pic">${o.img ? `<img src="${o.img}" alt="${o.alt}">` : motif(o.id)}</div><p class="n">${o.tag ? `<span class="tag">${o.tag}</span>` : ''}${o.kicker}</p><h3>${o.name}</h3><p class="p">${o.price}</p></a>${o.like ? heart(o.like, o.name) : ''}</div>`;
  const goodsCard = (p) => shopItem({ href: `#/goods/${p.id}`, img: p.images[0], alt: esc(p.name), id: p.item, tag: '', kicker: `${esc(item(p.item).name)} 굿즈`, name: esc(p.name), price: '가격 미정', like: p.id });

  /* 원데이 클래스 사진 카드 (킹 브랜치 v84): 사진 · 딱지 · 종목 · 이름 · 날짜와 남은 자리 · 금액 · 찜 */
  let clsTab = '';
  const classCard = (c) => {
    const h = item(c.item), past = isPast(c);
    let tag = '', line = '', off = false;
    if (c.example) { /* '예시' 표시는 카드에 달지 않는다(사용자 요청 2026-12-13). 상세 화면에는 예시라고 적혀 있다 */ }
    else if (past) { tag = '지난 회차'; line = ' line'; off = true; }
    else if (c.left === 0) { tag = '마감'; line = ' line'; off = true; }
    else if (c.left != null && c.left <= 3) tag = '마감 임박';
    const seat = !past && c.left != null ? (c.left > 0 ? ` · <b style="white-space:nowrap">남은 자리 ${c.left}</b>` : ' · 자리가 찼어요') : '';
    /* 킹 v85 표기: 1.17 (일) 14:00 */
    const at = c.startsAt ? `${seoul(c.startsAt, { month: 'numeric' }).replace(/\D/g, '')}.${seoul(c.startsAt, { day: 'numeric' }).replace(/\D/g, '')} (${seoul(c.startsAt, { weekday: 'short' })}) ${seoul(c.startsAt, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}${seat}` : '날짜 미정 · 곧 열려요';
    return `<li><a href="#/classes/${esc(c.id)}"${off ? ' class="off"' : ''}><div class="ph${classPic(h, c) ? ' pic' : ''}"><img src="${classPic(h, c) || photo(h)}" alt="${classPic(h, c) ? esc(c.name) + ' 예시 이미지' : ''}" loading="lazy"></div>
      <p class="k">원데이 · ${esc(h.name)}${tag ? ` <span class="stat${line}">${tag}</span>` : ''}</p><h3>${esc(c.name)}</h3><p class="when">${at}</p><p class="pr">${c.price != null ? `${won(c.price)}<small>1명</small>` : '금액 미정'}</p></a>${heart(c.id, esc(c.name))}</li>`;
  };
  const classGrid = (list) => {
    const ids = D.items.filter((h) => list.some((c) => c.item === h.id)).map((h) => h.id);
    if (!ids.includes(clsTab)) clsTab = '';
    const shown = list.filter((c) => !clsTab || c.item === clsTab);
    return `<div class="cls-tabs" role="group" aria-label="종목으로 고르기">${['', ...ids].map((t) => `<button type="button" data-act="ctab" data-t="${t}" aria-pressed="${t === clsTab}">${t ? esc(item(t).name) : '전체'}</button>`).join('')}</div>
      <ul class="cgrid">${shown.map(classCard).join('') || '<li class="none">이 종목은 아직 열린 클래스가 없어요.</li>'}</ul>`;
  };

  /* 홈 '장인이 걸어온 길' (킹 브랜치 v84): 가운데 세로선 양옆으로 일곱 종목이 번갈아 놓인다.
     사진은 킹 v90 처럼 무형유산 보유자 사진(대구무형유산전수교육관, data-artisan.js — 사용자 결정 2026-12-14). 없으면 종목의 유형 예시 */
  const chainHtml = (s, h) => `<ol class="pc" aria-label="${esc(h.name)}이 이어져 온 길">${s.chain.map((c) => typeof c === 'string'
    ? `<li class="lk${c[0] === 'd' ? ' dash' : c[0] === 'g' ? ' gap' : ''}"${c[0] === 's' ? ' aria-hidden="true"' : ''}>${c[0] === 'g' ? `<i>${esc(c.slice(2))}</i>` : c[0] === 'd' ? '<i>아직 이어지지 않음</i>' : ''}</li>`
    : `<li class="nd${c[2] ? ' ' + c[2] : ''}"><b>${esc(c[0])}</b>${c[1] ? `<small>${esc(c[1])}</small>` : ''}</li>`).join('')}</ol>`;
  const storyHtml = () => `<section class="home-sec story" aria-labelledby="story-h">
      <header class="ls-head"><h2 id="story-h">이 선들은 손에서 손으로<br>이어져 왔습니다</h2>
        <p class="sub">집을 이룬 선 하나하나는 누군가 평생 그어 온 선입니다. 일곱 장인의 선이 어디서 와서, 지금 어디까지 이어져 있는지 따라가 봅니다.</p></header>
      <div class="path" id="path"><div class="pt-line" aria-hidden="true"><i></i></div>${(D.story || []).slice().sort((a, b) => D.items.findIndex((h) => h.id === a.item) - D.items.findIndex((h) => h.id === b.item)).map((s, i) => {   /* 킹 v90: 첫 화면 종목 줄과 같은 순서 */
        const h = item(s.item);
        return `<article class="pt${i % 2 ? ' r' : ''}">
          ${((D.artisan || {}).story || {})[h.id] ? `<figure class="pt-ph has"><img src="${esc(D.artisan.story[h.id])}" alt="${esc(h.name)} 보유자 ${esc(s.who)}" loading="lazy"><figcaption>${esc(s.who)} ${esc(h.name)} 보유자 · 사진: 대구무형유산전수교육관</figcaption></figure>`
            : `<figure class="pt-ph"><div class="pt-box"><img src="${photo(h)}" alt="${esc(h.name)} 유형 예시 — ${esc(ART[h.id].work)}" loading="lazy"></div><figcaption>${credit(h)}</figcaption></figure>`}
          <div class="pt-mid" aria-hidden="true"><span class="pt-dot"></span><span class="pt-no">${String(i + 1).padStart(2, '0')}</span></div>
          <div class="pt-tx"><p class="pt-k">${esc(s.kind)}</p><div class="nm-row"><h3>${esc(h.name)}</h3><p class="nm-s">${esc(s.who)}</p></div>
            <p class="pt-big">${esc(s.big)}</p>${chainHtml(s, h)}
            <div class="pt-foot"><p class="pt-num"><b>${esc(s.num)}</b><span>${esc(s.cap)}</span></p>${s.say ? `<blockquote class="pt-say"><p>“${esc(s.say[0])}”</p><cite>${esc(s.say[1])}</cite></blockquote>` : ''}</div>
            <p class="pt-more"><a class="pt-go" href="#/items/${h.id}">${esc(h.name)} 소개 보기</a><a href="${esc(s.src[1])}" target="_blank" rel="noopener">출처: ${esc(s.src[0])}</a></p></div>
        </article>`;
      }).join('')}</div>
      <div class="ls-end"><div class="brk" aria-hidden="true"></div><div>
        <h3>다음 한 줄은,<br>배우러 오는 사람이 긋습니다</h3>
        <p class="stat">국가무형유산 보유자 평균 나이는 75.8세이고, 보유자가 한 사람뿐인 종목이 34개입니다. 두 시간짜리 원데이 클래스는 그 선 끝에 서 보는 가장 가까운 방법입니다.</p>
        <span class="gos"><a class="go" href="#/classes">원데이 클래스 보기</a><a class="go line" href="#/goods">굿즈샵 구경하기</a></span>
        <p class="fine">사람 이름과 숫자는 국가유산포털, 대구무형유산전수교육관, 언론 보도에 공개된 내용을 따랐습니다(평균 나이와 종목 수: 연합뉴스 2026.02.13). 실제로 알리기 전에 당사자와 전수교육관의 확인이 필요합니다.</p>
      </div></div></section>`;
  const back = (href, label) => `<a class="back" href="${href}">‹ ${label}</a>`;
  /* 출처 글은 사진 상자 아래에 둔다 (좁은 화면에서 사진에 겹치지 않게) */
  const figure = (h) => `<figure class="dt-fig"><div class="dt-ph"><img src="${photo(h)}" alt="${esc(h.name)} 유형 예시 — ${esc(ART[h.id].work)}"></div><figcaption>${credit(h)}</figcaption></figure>`;

  /* 첫 화면 '인스타그램 최근 게시물': 공명 공식 인스타 계정의 프로필과 최근 게시물 미리보기.
     api/insta 가 운영 매니저 웹이 연결한 계정의 최근 게시물(최대 6개)을 알려 준다. 누르면 인스타그램에서 열린다.
     게시물을 못 받으면 계정으로 가는 버튼과 안내만 보인다 */
  /* 2026-12-15 사용자 요청: 인스타 프로필 화면처럼(프로필 사진·계정 이름·게시물/팔로워/팔로우 수·소개·링크 + 3칸 격자).
     api/insta 가 프로필과 최근 게시물(최대 9개)을 인스타에서 받아 오면 그것을, 못 받으면 아래 저장해 둔 값을 보여 준다.
     계정은 gongmyeong.kr (사용자가 보낸 화면 2026-12-15, 예전 이름 gg_meon) */
  const IG_PROFILE = { username: 'gongmyeong.kr', name: '공명', posts: 3, followers: 4, follows: 4,
    bio: '공명(共鳴) — 손의 울림을 당신에게\n대구 무형유산 전승자의 이야기를 전합니다\n사라지기 전에, 알려지게.',
    website: 'https://gongmyeong-web.vercel.app/past-life', picture: 'design/logo.png' };
  /* 인스타에서 바로 못 받을 때 보여 줄 게시물(최신이 앞). 새 글은 키가 살아 있으면 자동으로 보인다 */
  const IG_SAVED = [
    { link: '', image: 'images/insta/saved-1-somokjang.webp', type: 'carousel', caption: '소목장 보유자 엄태조' },
    { link: '', image: 'images/insta/saved-2-jogakjang.webp', type: 'carousel', caption: '조각장 보유자 김용운' },
    { link: '', image: 'images/insta/saved-3-pastlife.webp', type: 'carousel', caption: '전생의 나는 어떤 장인이었을까?' }
  ];
  let igProfile = IG_PROFILE;
  let igPosts = null;   /* null: 아직 모름 */
  const igUser = () => igProfile.username;
  const igUrl = () => `https://www.instagram.com/${encodeURIComponent(igUser())}/`;
  const igNum = (v) => (v == null ? '' : Number(v).toLocaleString('ko-KR'));
  const igIcon = { carousel: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="14" height="14" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h12"/></svg>', video: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' };
  const igHead = () => {
    const p = igProfile, site = p.website ? p.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '';
    return `<div class="igp-pic"><img src="${esc(p.picture || IG_PROFILE.picture)}" alt="" referrerpolicy="no-referrer"></div>
      <div class="igp-info">
        <div class="igp-top"><h2 id="insta-h" class="igp-user">${esc(p.username)}</h2><a class="igp-follow" href="${igUrl()}" target="_blank" rel="noopener">인스타그램에서 보기</a></div>
        <ul class="igp-nums"><li>게시물 <b>${igNum(p.posts)}</b></li><li>팔로워 <b>${igNum(p.followers)}</b></li><li>팔로우 <b>${igNum(p.follows)}</b></li></ul>
        <div class="igp-bio">${p.name ? `<p class="igp-name">${esc(p.name)}</p>` : ''}${p.bio ? `<p>${esc(p.bio).replace(/\n/g, '<br>')}</p>` : ''}${site ? `<a class="igp-link" href="${esc(p.website)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>${esc(site)}</a>` : ''}</div>
      </div>`;
  };
  const igGrid = () => {
    if (igPosts === null) return '<p class="ig-empty">최근 게시물을 불러오고 있어요.</p>';
    if (!igPosts.length) return `<p class="ig-empty">최근 게시물은 인스타그램 <a href="${igUrl()}" target="_blank" rel="noopener">@${esc(igUser())}</a>에서 볼 수 있어요.</p>`;
    return `<ul class="ig-grid">${igPosts.map((p) => `<li><a href="${esc(p.link || igUrl())}" target="_blank" rel="noopener" aria-label="인스타그램 게시물 열기${p.caption ? ': ' + esc(p.caption) : ''}"><img src="${esc(p.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">${igIcon[p.type] ? `<span class="ig-type">${igIcon[p.type]}</span>` : ''}</a></li>`).join('')}</ul>`;
  };
  const igApply = () => {
    const sec = document.querySelector('[data-insta]');
    if (!sec) return;
    const head = sec.querySelector('.igp');
    if (head) head.innerHTML = igHead();
    const box = sec.querySelector('.ig-box');
    if (box) box.innerHTML = igGrid();
  };
  fetch('api/insta').then((r) => (r.ok ? r.json() : {})).then((j) => {
    const live = j && j.profile && j.profile.username ? j.profile : null;
    if (live) igProfile = { ...IG_PROFILE, ...Object.fromEntries(Object.entries(live).filter(([, v]) => v !== '' && v != null)) };
    igPosts = Array.isArray(j && j.posts) && j.posts.length ? j.posts : IG_SAVED;
    igApply();
  }).catch(() => { igPosts = IG_SAVED; igApply(); });

  const pages = {
    /* v48 처음 화면: 소개 · 일곱 종목 · 인스타 모아 보기 */
    home() {
      /* 킹 v85 순서: 첫 화면 → 이어지는 선 → 인스타 ('장인은 가까이 있고' 소개 칸은 빼기로 함, 2026-12-14) */
      return `${storyHtml()}
      <section class="home-sec ig" aria-labelledby="insta-h" data-insta>
        <div class="igp">${igHead()}</div>
        <div class="igp-tab"><span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>게시물</span></div>
        <div class="ig-box">${igGrid()}</div></section>`;
    },

    /* 킹 v103 '장인 소개' (2026-12-15): 일곱 보유자를 한 화면에 모으고, 사진이나 소개 보기를 누르면 그 종목 화면이 열린다 */
    jangin() {
      const room = (D.artisan || {}).room || {};
      return `<section class="svc jangin" aria-labelledby="jangin-h">${head('무형유산 보유자', '대구에서 무형유산을 이어 온 일곱 분입니다. 사진이나 소개 보기를 누르면 그분이 걸어온 길을 볼 수 있습니다.').replace('<h2>', '<h2 id="jangin-h">')}
        <ul class="jg-list">${D.items.map((h, i) => {
          const x = room[h.id] || {}, ph = x.gal && x.gal[0] && x.gal[0][0], c = D.classes.find((k) => k.item === h.id), bio = ((D.cdet || {})[h.id] || {}).maker;
          return `<li class="jg-card">
            <a class="jg-ph" href="#/items/${h.id}" aria-label="${esc(h.name)} 소개 보기">${ph ? `<img src="${esc(ph)}" alt="" loading="lazy">` : ''}</a>
            <div class="jg-tx">
              <p class="jg-k"><span>${String(i + 1).padStart(2, '0')}</span>${esc(h.kind || '무형유산')}</p>
              <div class="nm-row"><h3>${esc(h.name)}</h3>${h.who ? `<p class="nm-s">${esc(h.who)} 보유자</p>` : ''}</div>
              ${bio ? `<p class="jg-bio">${esc(bio)}</p>` : ''}
              <div class="jg-btns"><a class="cta" href="#/items/${h.id}">${esc(h.name)} 소개 보기</a>${c ? `<a class="cta line" href="#/classes/${esc(c.id)}">원데이 클래스</a>` : ''}</div>
            </div></li>`;
        }).join('')}</ul></section>`;
    },

    items(id) {
      const h = item(id);
      if (!h) return pages.missing();
      /* 킹 v85 '방' 구성: 이 유산은 · 기법과 재료 · 보유자 이야기 + 오른쪽 클래스 카드와 앞뒤 종목 */
      const i = D.items.indexOf(h), prev = D.items[(i + D.items.length - 1) % D.items.length], next = D.items[(i + 1) % D.items.length];
      const c = D.classes.find((x) => x.item === h.id);
      return `${roomFig(h)}
      <div class="room-body"><article>
        ${back('#/', '처음으로')}<div class="room-head"><h2>${esc(h.name)}</h2><span class="hj">${ART[h.id].hj}</span></div><p class="room-k">${esc(h.kind)} · 대구 ${esc(h.gu)}에서 전승</p>
        ${h.status ? `<p class="dt-note">${esc(h.status)}</p>` : ''}
        <section class="room-sec"><h3>이 유산은</h3><p class="lede">${esc(h.about)}</p></section>
        <section class="room-sec"><h3>기법과 재료</h3><ul class="room-tech">${h.tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>
        <section class="room-sec"><h3>보유자 이야기</h3>${sayHtml(h)}</section>
        <section class="room-sec steps" id="room-steps" data-item="${h.id}" hidden></section>
        ${roadHtml(h)}
        <p class="room-src"><a href="${portal(h)}" target="_blank" rel="noopener">국가유산포털에서 자세히 보기</a></p>
        ${makeAndKeep(h)}
      </article><aside class="room-class" aria-labelledby="rc-h">
        ${c ? `<p class="k">원데이 클래스${c.example ? ' · 예시' : ''}</p><h3 id="rc-h">${esc(c.name)}</h3><p class="d">${esc(c.intro)}</p>
        <dl>${[['날짜', c.startsAt && when(c.startsAt)], ['장소', c.place], ['금액', c.price != null && '1명 ' + won(c.price)], ['들고 가는 것', c.takeaway]].filter((f) => f[1]).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        ${c.left != null && c.capacity ? `<div class="room-seat"><span>남은 자리 ${c.left}</span><i><b style="width:${Math.round(100 * (c.capacity - c.left) / c.capacity)}%"></b></i><span>정원 ${c.capacity}</span></div>` : ''}
        <a class="room-go" href="#/classes/${esc(c.id)}">클래스 보고 신청하기</a>${c.example ? '<p class="fine">날짜·금액·정원은 임시값이에요. 신청은 클래스 화면에서 받아요.</p>' : ''}`
        : `<p class="k">원데이 클래스</p><h3 id="rc-h">클래스를 준비하고 있어요</h3>`}
        ${window.GM.alertBtn ? window.GM.alertBtn(h.id) : ''}
        ${h.alcohol ? '<p class="fine">술이라서 휴대폰 본인인증으로 19세 이상임을 확인한 분만 살 수 있어요.</p>' : ''}
        <div class="room-next"><a href="#/items/${prev.id}">← ${esc(prev.name)}</a><a href="#/items/${next.id}">${esc(next.name)} →</a></div>
        <p class="fine"><a href="past-life/">전생 테스트 해 보기</a></p></aside></div>`;
    },

    classes(id) {
      if (id) {
        const c = D.classes.find((x) => x.id === id);
        if (!c) return pages.missing();
        const h = item(c.item);
        /* 킹 v85 클래스 상세 구성 + 현희 원데이 클래스 기획안(하는 일·준비물·대상·환불) */
        const steps = c.steps || [], give = c.give || [], bring = c.bring || [], x = cdetOf(c, h);
        const facts = [['날짜', c.startsAt && when(c.startsAt) + (c.minutes ? ' · ' + c.minutes + '분' : '')], ['장소', c.place], ['진행', h.who && h.who + ' ' + h.name + ' 보유자'],
          ['대상', [c.target, c.level].filter(Boolean).join(' · ')], ['정원', c.capacity && (c.minPeople ? `${c.minPeople}~${c.capacity}명` : c.capacity + '명')],
          ['금액', c.price != null && '1명 ' + won(c.price) + ' · 재료비 포함'], ['남은 자리', c.left != null && !isPast(c) && c.left + '명'], ['들고 가는 것', c.takeaway]].filter((f) => f[1]);
        return `<div class="svc"><div class="dt-wrap"><article>
          ${back('#/classes', '원데이 클래스')}<p class="dt-k">${esc(h.name)} · ${esc(h.kind || '무형유산')} · 원데이 클래스${c.example ? ' · 예시' : isPast(c) ? ' · 지난 회차' : ''}</p>
          <h2>${esc(c.name)}</h2><p class="dt-lede">${esc(c.intro)}</p>
          ${classPic(h, c) ? `<figure class="dt-fig cls-fig"><img src="${classPic(h, c)}" alt="${esc(c.name)}${ownPic(c) ? '' : ' 예시 이미지'}"><figcaption>${ownPic(c) ? '이 클래스 사진이에요.' : '클래스 예시 이미지예요. 실제 수업 모습과 다를 수 있어요.'}</figcaption></figure>` : figure(h)}
          ${classMore(c, h, x, steps, give, bring)}
        </article><aside class="panel">${c.example ? '<p class="plain">날짜·금액·정원은 임시값이에요. 신청은 아직 받지 않아요.</p>' : ''}<dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          <div class="btns">${c.example ? '<button class="cta" disabled>곧 열려요 · 신청 준비 중</button>' + (window.GM.alertBtn ? window.GM.alertBtn(h.id) : '') : isPast(c) ? '<button class="cta" disabled>지난 회차예요</button>' : c.left === 0 ? '<button class="cta" disabled>자리가 다 찼어요</button>' : `<a class="cta" href="#/apply/${esc(c.id)}">신청하기</a>`}<a class="cta line" href="#/ask/class/${esc(c.id)}">이 클래스 문의하기</a><a class="cta line" href="#/items/${h.id}">${esc(h.name)} 알아보기</a></div></aside></div>
          ${!c.example && !isPast(c) && c.left !== 0 ? `<div class="buybar"><p><span>1명${c.left != null ? ' · 남은 자리 ' + c.left : ''}</span><b>${c.price != null ? won(c.price) : ''}</b></p><a class="cta" href="#/apply/${esc(c.id)}">신청하기</a></div>` : ''}</div>`;
      }
      return `<div class="svc">${head('원데이 클래스', `한두 시간, 무형유산 보유자에게 직접 배우고 만든 것을 들고 갑니다. 날짜와 남은 자리를 보고 고르세요. ${D.classes.some((c) => !c.example) ? '' : '아래는 화면을 보여 주는 예시예요.'}`)}<hr class="rule">
      ${classGrid(D.classes)}
</div>`;
    },

    /* live 는 shop.js 가 넘기는 DB 상품 카드, opt.ids 는 그 상품 번호(같은 상품 시안 카드는 빼려고), opt.sample 은 모두 기획 예시인지 */
    goods(id, live, opt = {}) {
      if (id) {
        const p = D.products.find((x) => x.id === id);
        if (!p) return pages.missing();
        if (window.GOODS_DETAIL && window.GOODS_DETAIL[id]) return detailPage(p, window.GOODS_DETAIL[id]);
        const h = item(p.item), liked = likes().includes(p.id);
        const cls = D.classes.find((c) => c.item === h.id);
        return `<div class="svc"><div class="dt-wrap"><article>${back('#/goods', '굿즈샵')}<div class="gallery">${p.images.map((src, i) => `<img src="${src}" alt="${esc(p.name)} 사진 ${i + 1}">`).join('')}</div></article>
        <aside class="panel"><p class="plain"><b>${esc(h.name)} 굿즈</b></p><h2 class="pname">${esc(p.name)}</h2><p class="plain"><b>${esc(p.hook)}</b><br>${esc(p.desc)}</p>
        <p class="plain boxed"><b>가격 미정</b><br>실제 상품과 모습이 다를 수 있어요.<br>결제를 열면 이렇게 낼 수 있게 할 예정이에요.<br>네이버페이 · 토스페이 · 카카오페이 · 카드</p>
        <div class="btns"><button class="cta" data-act="like" data-id="${p.id}" aria-pressed="${liked}">${liked ? '♥ 찜했어요' : '♡ 찜하기'}</button>
        <button class="cta" disabled>구매 준비 중</button>${cls ? `<a class="cta line" href="#/classes/${esc(cls.id)}">직접 만들어 보기</a>` : ''}<a class="cta line" href="#/ask/product/${p.id}">이 상품 문의하기</a></div></aside></div></div>`;
      }
      const rest = D.products.filter((p) => !(opt.ids || []).includes(p.id));
      const lead = '무형유산 보유자의 무늬와 솜씨를 일상 물건으로 옮겼습니다.';
      return `${live ? `<div class="svc">${head('굿즈샵', lead)}<div class="shop">${live}</div></div>` : ''}${rest.length ? `<div class="svc">${live ? '<h3 class="part">준비 중인 굿즈</h3>' : head('굿즈샵', lead + ' 아직은 기획 예시라 팔지 않아요.')}<div class="shop">${rest.map(goodsCard).join('')}</div>
      <p class="svc-note">다른 종목의 굿즈도 준비하고 있어요.</p></div>` : ''}`;
    },

    login() {
      return `<div class="svc narrow">${head('로그인 · 회원가입', '전생 테스트와 둘러보기는 그냥 할 수 있어요. 로그인은 신청·구매·문의할 때만 하면 돼요.')}
      <div class="panel"><div class="btns"><button class="cta line" disabled>카카오로 시작하기</button><button class="cta line" disabled>네이버로 시작하기</button><button class="cta line" disabled>이메일로 가입하기</button></div>
      <p class="fine">아직 연결 전이에요. 다음 단계에서 열려요.</p></div></div>`;
    },

    /* 전생 테스트는 past-life/ (오민주 테스트, 문항·결과는 Supabase quiz_types·quiz_questions). 예전 #/test 주소로 오면 그리로 보낸다 */
    test(step, code) {
      location.replace('past-life/' + (step === 'result' && item(code) ? '#' + code : ''));
      return '';
    },

    signup() { return pages.login(); },
    forgot() { return pages.login(); },
    reset() { return pages.login(); },
    welcome() { return pages.login(); },
    profile() { return pages.login(); },

    missing() {
      return `<div class="svc narrow">${head('없는 화면이에요')}<div class="stack"><a class="cta line" href="#/">처음으로</a></div></div>`;
    }
  };

  /* ── 굿즈 판매 페이지 ── 예진님 JSON(goods/detail.js)을 위에서 아래로 그대로 그린다.
     기획 예시 문구·보유자 사진 출처·19세 표시·과음 경고는 JSON에 있는 그대로 보인다(빼지 않는다). */
  const br = (s) => esc(s).replace(/\n/g, '<br>');
  function block(b) {
    if (b.type === 'heading') return `<h${Math.min(6, b.level + 2)} class="gd-h">${br(b.text)}</h${Math.min(6, b.level + 2)}>`;
    if (b.type === 'image') return `<figure class="gd-img"><img src="${esc(b.src)}" alt="${esc(b.alt)}" loading="lazy"></figure>`;
    if (b.type === 'caption') return `<p class="gd-cap">${br(b.text)}</p>`;
    if (b.type === 'spec') return `<div class="gd-spec"><span>${br(b.label)}</span><b>${br(b.value)}</b></div>`;
    if (b.type === 'list') { const tag = b.ordered ? 'ol' : 'ul'; return `<${tag} class="gd-list">${b.items.map((i) => `<li>${br(i)}</li>`).join('')}</${tag}>`; }
    if (b.type === 'table') return `<table class="gd-table"><tbody>${b.rows.map((r) => Array.isArray(r)
      ? `<tr>${r.map((c) => `<td>${br(c)}</td>`).join('')}</tr>`
      : `<tr><th scope="row">${br(r.label)}</th><td>${br(r.value)}</td></tr>`).join('')}</tbody></table>`;
    const s = String(b.text || '');
    if (/^19\n/.test(s)) return `<p class="gd-adult"><span class="gd-19" aria-label="19세 이상">19</span>${br(s.slice(3))}</p>`;
    if (/^※ ?경고/.test(s)) return `<p class="gd-warn">${br(s)}</p>`;
    if (/기획 예시/.test(s)) return `<p class="gd-note">${br(s)}</p>`;
    return `<p>${br(s)}</p>`;
  }
  const blocks = (list) => (list || []).map(block).join('');
  function detailPage(p, d) {
    const h = item(p.item);
    const cls = D.classes.find((c) => c.item === h.id);
    const parts = Object.keys(d).filter((k) => !['id', 'page_title', 'product_name', 'source_html', 'header'].includes(k)).map((k) => {
      const s = d[k];
      if (Array.isArray(s)) return `<section class="gd-sec gd-foot">${blocks(s)}</section>`;
      return `<section class="gd-sec"><h3 class="gd-t">${br(s.title || '')}</h3>${blocks(s.content || s.sections)}</section>`;
    }).join('');
    return `<div class="svc"><div class="dt-wrap"><article>${back('#/goods', '굿즈샵')}
      <div class="gd">${`<header class="gd-top">${blocks(d.header)}</header>`}${parts}</div></article>
      <aside class="panel"><p class="dt-k">${esc(h.name)} · 굿즈</p><h2 class="pname">${esc(d.product_name)}</h2><p class="plain">${esc(p.hook)}</p>
      ${p.adult ? `<p class="gd-adult small"><span class="gd-19" aria-label="19세 이상">19</span>${window.GM.adultOk && window.GM.adultOk() ? '성인 인증을 마쳤어요.' : '성인 인증 후 구매할 수 있어요. 19세 미만에게는 팔지 않아요.'}</p>` : ''}
      <p class="plain boxed">이 페이지는 공명 프로젝트의 기획 예시이며, 실제 판매 상품이 아닙니다.</p>
      <div class="btns">${p.adult && !(window.GM.adultOk && window.GM.adultOk()) ? `<a class="cta" href="#/adult/${esc(p.id)}">성인 인증하고 구매하기</a>` : '<button class="cta" disabled>구매 준비 중</button>'}${cls ? `<a class="cta line" href="#/classes/${esc(cls.id)}">직접 만들어 보기</a>` : ''}<a class="cta line" href="#/ask/product/${esc(p.id)}">이 상품 문의하기</a></div></aside></div></div>`;
  }

  /* 종목 하나에 직접 만들어 보는 클래스와 곁에 두는 굿즈를 붙인다 */
  /* 기획안 최종(12/13) 3-5 '결제 이야기': 내 결제가 어디로 가는지. AI 가 아니라 아래 규칙으로 계산한다.
     비율은 기획안의 [가정] 값: 결제 수수료 3%, 공명 운영(클래스 5%·굿즈 5.5%), 재료·장소(클래스 25%) 또는 제작비(굿즈 40%),
     남은 금액을 보유자와 연합회가 나눔(클래스 65:35, 굿즈 70:30). 40,000원 클래스 → 보유자 17,420원·연합회 9,380원,
     20,000원 굿즈 → 보유자 7,210원·연합회 3,090원으로 기획안 숫자와 같다. 10원 단위로 맞추고 나머지는 연합회 몫에서 맞춘다 */
  const SPLIT = { class: { cost: ['재료·장소', 0.25], gm: 0.05, holder: 0.65 }, goods: { cost: ['제작비', 0.40], gm: 0.055, holder: 0.70 } };
  function paySplit(kind, price) {
    const r = SPLIT[kind], total = Math.round(Number(price) || 0);
    if (!r || total <= 0) return null;
    const ten = (v) => Math.round(v / 10) * 10;
    const pg = ten(total * 0.03), gm = ten(total * r.gm), cost = ten(total * r.cost[1]), rest = total - pg - gm - cost, holder = ten(rest * r.holder);
    return { total, holder, parts: [['holder', '무형유산 보유자', holder], ['union', '연합회', rest - holder], ['cost', r.cost[0], cost], ['gm', '공명 운영', gm], ['pg', '결제 수수료', pg]] };
  }
  const payHtml = (kind, price, lead) => {
    const s = paySplit(kind, price);
    if (!s) return '';
    const pct = (v) => Math.round((v / s.total) * 1000) / 10 + '%';
    return `<section class="dt-sec pay-use"><h3>내 결제는 이렇게 쓰여요</h3><p class="pay-base">${(lead || '{w}을 결제하면').replace('{w}', won(s.total))}</p>
      <div class="pay-bar" role="img" aria-label="${s.parts.map(([, l, v]) => `${l} ${won(v)}`).join(', ')}">${s.parts.map(([k, , v]) => `<i class="pay-${k}" style="width:${(v / s.total) * 100}%"></i>`).join('')}</div>
      <ul class="pay-list">${s.parts.map(([k, l, v]) => `<li class="pay-${k}"><i aria-hidden="true"></i><span>${l}</span><b>${won(v)}</b><small>${pct(v)}</small></li>`).join('')}</ul>
      <p class="cd-fine">기획안의 가정 비율로 계산한 금액이에요. 연합회·보유자와 정산 비율을 정하면 바뀔 수 있어요.</p></section>`;
  };
  /* 종목 화면 '걸어온 길' (킹 v90 글과 사진, data-artisan.js). 없으면 킹 v87 글만 */
  const roadHtml = (h) => {
    const x = ((D.artisan || {}).room || {})[h.id];
    if (x && x.path) return `<section class="room-sec road"><h3>${esc(x.who)} 보유자가 걸어온 길</h3><div class="room-path">${x.path.map((p) => typeof p !== 'string'
        ? `<figure class="path-ph${p.w ? ' ' + esc(p.w) : ''}"><span>${p.f.map((f) => `<img src="${esc(f)}" alt="${esc(p.c)}" loading="lazy">`).join('')}</span><figcaption>${esc(p.c)}<small>사진: ${esc(p.s)}</small></figcaption></figure>`
        : `<p${p[0] === '“' ? ' class="q"' : ''}>${esc(p)}</p>`).join('')}</div>
      <p class="road-src">출처: ${x.src.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}</p></section>`;
    const r = (D.road || {})[h.id];
    return r ? `<section class="room-sec road"><h3>${esc(r.who)} 보유자가 걸어온 길</h3>${r.path.map((p) => `<p${p[0] === '“' ? ' class="q"' : ''}>${esc(p)}</p>`).join('')}
      <p class="road-src">출처: ${r.src.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}</p></section>` : '';
  };
  /* 클래스 상세 본문: 킹 v89 구성(한눈에 보기·이 클래스는·누가 무엇을·다른 점·만나는 장인·안전·가져간 뒤에·자주 묻는 것).
     진행 순서·준비물·대상·환불은 현희 기획안(DB 또는 data.js) 값 */
  const LVL = ['', '쉬움', '보통', '어려움'];
  /* 운영 매니저 웹이 기획안으로 만든 상세(classes.detail)가 있으면 그 칸을 먼저 쓰고, 빈 칸은 종목 기본 상세(cdet)로 채운다 */
  function cdetOf(c, h) {
    const base = (D.cdet || {})[h.id], d = c.detail;
    if (!d) return base;
    const arr = (v) => (Array.isArray(v) ? v.filter(Boolean) : []), pick = (k) => (arr(d[k]).length ? arr(d[k]) : arr(base && base[k]));
    return { lvl: base && base.lvl, maker: (base && base.maker) || '', intro: pick('intro'), me: pick('me'), help: pick('help'), diff: pick('diff').filter((v) => Array.isArray(v) && v[0]),
      safe: pick('safe'), after: pick('after'), faq: pick('faq').filter((v) => Array.isArray(v) && v[0] && v[1]) };
  }
  function classMore(c, h, x, steps, give, bring) {
    const ul = (a, cls) => `<ul${cls ? ` class="${cls}"` : ''}>${a.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
    /* 단계 시간: '15~20' 처럼 범위로 적힌 값도 있어, 누적(0–15분) 대신 그 단계에 드는 시간(15~20분)을 그대로 보여 준다 */
    const plan = steps.map((s) => { const m = String(s.minutes || '').trim(); return `<li><span class="pl-t">${m ? `${esc(m)}분` : ''}</span><div><b>${esc(s.stage)}</b><p>${esc(s.content)}</p></div></li>`; }).join('');
    /* 난이도: 운영 매니저 웹에서 넣은 글(c.level, 예: 입문)을 먼저 쓰고, 없으면 종목 기본값(x.lvl) */
    const lvText = String(c.level || '').trim(), lvN = lvText ? (/어려|고급|심화|상급/.test(lvText) ? 3 : /보통|중급|중간/.test(lvText) ? 2 : 1) : (x && x.lvl);
    const glance = [['시간', c.minutes && c.minutes + '분'], ['난이도', lvN && `<i class="lv lv${lvN}" aria-hidden="true"><b></b><b></b><b></b></i>${esc(lvText || LVL[lvN])}`, true],
      ['대상', c.target], ['정원', c.capacity && (c.minPeople ? `${c.minPeople}~${c.capacity}명` : c.capacity + '명')], ['가져가는 것', c.takeaway]].filter((g) => g[1]);
    const sh = classShots(h);
    const faq = x ? [...x.faq, ...(D.faqAll || []).map(([q, a]) => (q.startsWith('장소') && c.place ? [q, `${c.place}에서 합니다. 자세한 길은 신청한 분께 따로 알려 드립니다.`] : [q, a]))] : [];
    return `<dl class="cd-glance">${glance.map(([k, v, raw]) => `<div><dt>${k}</dt><dd>${raw ? v : esc(v)}</dd></div>`).join('')}</dl>
      ${x ? `<section class="dt-sec"><h3>이 클래스는</h3>${x.intro.map((p) => `<p class="cd-p">${esc(p)}</p>`).join('')}</section>` : ''}${sh.at('intro')}
      ${plan ? `<section class="dt-sec"><h3>진행 순서</h3><ol class="cd-plan">${plan}</ol><p class="cd-fine">시간은 예정이며 그날 인원에 따라 조금 달라질 수 있습니다.</p></section>`
        : c.points.length ? `<section class="dt-sec"><h3>이런 점이 좋아요</h3><ol class="dt-steps">${c.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ol></section>` : ''}${sh.at('plan')}
      ${x ? `<section class="dt-sec"><h3>누가 무엇을 하나요</h3><div class="cd-two"><div><h4>내가 직접 하는 것</h4>${ul(x.me)}</div><div><h4>장인이 맡는 것</h4>${ul(x.help)}</div></div></section>${sh.at('who')}
      <section class="dt-sec"><h3>이 클래스가 다른 점</h3><div class="cd-diff">${x.diff.map(([a, b]) => `<div><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join('')}</div></section>
      <section class="dt-sec"><h3>만나는 장인</h3><div class="cd-maker"><div class="nm-row"><p class="cd-who">${esc(h.who)}</p><p class="nm-s">${esc(h.name)} 보유자</p></div><p class="cd-p">${esc(x.maker)}</p>
        ${h.say ? sayHtml(h) : ''}<a class="cta line cd-room" href="#/items/${h.id}">${esc(h.who)} 보유자가 걸어온 길 보기</a></div></section>`
        : h.say ? `<section class="dt-sec"><h3>보유자 이야기</h3>${sayHtml(h)}</section>` : ''}
      ${give.length || bring.length ? `<section class="dt-sec"><h3>준비물</h3><dl class="dt-kv">${give.length ? `<dt>드리는 것</dt><dd>${give.map(esc).join(', ')}</dd>` : ''}<dt>가져올 것</dt><dd>${bring.length ? bring.map(esc).join(', ') : '없어요. 몸만 오세요.'}</dd></dl></section>` : ''}${sh.at('give')}
      ${x ? `<section class="dt-sec"><h3>안전하게 하려면</h3>${ul(x.safe, 'cd-list')}</section>
      <section class="dt-sec"><h3>가져간 뒤에</h3>${c.takeaway ? `<p class="cd-p">${esc(c.takeaway)}. 만든 것은 그날 들고 갑니다.</p>` : ''}${ul(x.after, 'cd-list')}</section>` : ''}
      ${sh.rest()}
      <section class="dt-sec"><h3>신청과 환불</h3><p>${esc(c.refund || D.refund)}</p></section>
      ${payHtml('class', c.price, '1명 {w}을 결제하면')}
      ${faq.length ? `<section class="dt-sec"><h3>자주 묻는 것</h3><div class="cd-faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>` : ''}`;
  }
  /* 보유자의 말: 현희 기획안 seed 의 공개 인터뷰 인용(출처 함께) */
  const sayHtml = (h) => h.say ? `<blockquote class="dt-say"><p>“${esc(h.say[0])}”</p><cite>${esc(h.who)} ${esc(h.name)} 보유자 · ${esc(h.say[1])}</cite></blockquote>` : '<p>보유자에게 확인한 뒤 싣습니다.</p>';
  /* 국가유산포털 종목 주소 (국가무형유산 17·ZZ, 대구 무형유산 22·22) */
  const portal = (h) => h.nat
    ? `https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=17&ccbaAsno=${String(h.nat).padStart(6, '0')}0000000&ccbaCtcd=ZZ`
    : `https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=22&ccbaAsno=${String(h.no).padStart(6, '0')}0000000&ccbaCtcd=22`;
  function makeAndKeep(h) {
    const classes = D.classes.filter((c) => c.item === h.id);
    /* DB를 읽었으면 DB 상품 카드만(shop.js, 없으면 '준비하고 있어요'), DB를 못 읽었을 때만 data.js 시안 카드 */
    const live = window.GM.goodsCards ? window.GM.goodsCards(h.id) : null;
    const cards = live != null ? live : D.products.filter((p) => p.item === h.id).map(goodsCard).join('');
    return `<section class="dt-sec" id="make"><h3>직접 만들어 보기 · 원데이 클래스</h3>${classes.length ? classList(classes) : '<p>클래스를 준비하고 있어요.</p>'}</section>
    <section class="dt-sec" id="keep"><h3>곁에 두기 · 굿즈</h3>${cards ? `<div class="shop">${cards}</div>` : `<div class="dt-wait"><b>${esc(h.keep)}</b>준비하고 있어요.</div>`}</section>`;
  }

  /* 로그인 먼저 하라는 창 (사용자 결정 2026-12-14): 클래스 신청·굿즈 구매·찜을 누르면, 로그인 안 했을 때 화면을 넘기지 않고 이 창을 띄운다.
     로그인·회원가입을 마치면 누르려던 곳(after)으로 돌아간다 */
  function askLogin(after, what) {
    store.set('after', after);
    let d = document.getElementById('login-ask');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'login-ask';
      d.className = 'login-ask';
      d.setAttribute('aria-labelledby', 'la-h');
      d.innerHTML = `<h2 id="la-h"></h2><p class="la-sub">공명 회원만 할 수 있어요. 가입은 이메일로 1분이면 끝나요.</p>
        <div class="la-btns"><a class="cta" href="#/login">로그인</a><a class="cta line" href="#/signup">회원가입</a></div>
        <button type="button" class="la-x" aria-label="닫기">닫기</button>`;
      d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.la-x') || e.target.closest('.la-btns a')) d.close(); });
      document.body.appendChild(d);
    }
    d.querySelector('#la-h').textContent = `로그인하면 ${what} 수 있어요`;
    document.querySelectorAll('dialog[open]').forEach((x) => { if (x !== d) x.close(); });
    if (!d.open) d.showModal();
    d.querySelector('.la-btns a').focus();
  }
  /* 클래스 신청·굿즈 구매 링크는 로그인 안 했으면 넘어가지 않고 창을 띄운다(주소로 바로 들어오면 그 화면에서 안내) */
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#/apply/"], a[href^="#/order/"]');
    if (!a || store.get('session', null)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const href = a.getAttribute('href');
    askLogin(href, href.startsWith('#/apply/') ? '클래스를 신청할' : '굿즈를 구매할');
  }, true);

  const actions = {
    go(el) { location.hash = el.dataset.to; },
    like(el) {
      if (!store.get('session', null)) { askLogin(location.hash, '찜할'); return; }
      const id = el.dataset.id, set = new Set(likes());
      const on = !set.has(id);
      on ? set.add(id) : set.delete(id);
      store.set(likeKey(), [...set]);
      render(false);
      if (el.classList.contains('like')) { const b = document.querySelector(`.like[data-id="${CSS.escape(id)}"]`); if (b) b.focus({ preventScroll: true }); }
      toast(on ? '찜했어요' : '찜을 풀었어요');
    },
    ctab(el) {
      clsTab = el.dataset.t;
      render(false);
      const b = document.querySelector(`.cls-tabs [data-t="${CSS.escape(clsTab)}"]`);
      if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    }
  };

  /* 상단 '처음으로 / …' 줄에 쓰는 이름. 둘째 값은 상세 화면 이름 */
  const CRUMB = { jangin: ['무형유산 보유자'], classes: ['원데이 클래스', '클래스 상세'], goods: ['굿즈샵', '상품 상세'], items: ['일곱 종목'], order: ['주문서'], done: ['주문 완료'], orders: ['마이'], login: ['로그인'], signup: ['회원가입'], forgot: ['비밀번호 찾기'], reset: ['새 비밀번호'], welcome: ['가입 마무리'], profile: ['내 정보'], ask: ['문의하기'], adult: ['성인 인증'], news: ['인스타 모아 보기'], apply: ['클래스 신청'], policy: ['약관과 정책'] };
  function render(moved) {
    const [page = '', a, b] = location.hash.replace(/^#\/?/, '').split('/');
    const name = page || 'home';
    const view = $('#view');
    view.innerHTML = (Object.hasOwn(pages, name) ? pages[name] : pages.missing)(a, b);
    /* 한옥 그림은 처음 화면에서만 보인다 */
    document.body.dataset.view = name;
    const crumb = CRUMB[name] && (a && CRUMB[name][1] ? `<a href="#/${name}">${CRUMB[name][0]}</a><span aria-hidden="true"> / </span>${CRUMB[name][1]}` : CRUMB[name][0]);
    { /* 번역기는 이미 옮긴 줄 안의 글이 바뀌면 다시 옮기지 않아서, 위치 표시 줄을 통째로 새로 끼운다 */
      const nav = document.querySelector('.crumb'), nn = nav.cloneNode(true); nn.querySelector('#crumb-t').innerHTML = crumb || ''; nav.replaceWith(nn); }
    document.title = (crumb ? (a && CRUMB[name][1] ? CRUMB[name][1] : CRUMB[name][0]) : '사라지기 전에, 알려지게') + ' — 공명:共鳴';
    document.querySelectorAll('.menu a').forEach((t) => (t.dataset.tab === name ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')));
    if (moved) { window.scrollTo({ top: 0, behavior: 'instant' }); view.focus({ preventScroll: true }); }
    window.GM.after.forEach((f) => f(name, a, b));
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && actions[el.dataset.act]) actions[el.dataset.act](el);
  });
  window.addEventListener('hashchange', () => render(true));
  /* shop.js 가 화면과 동작을 더한다 */
  window.GM = { pages, actions, render, esc, item, glyph, motif, head, shopItem, back, toast, store, likes, likeKey, askLogin, after: [] };
  /* 첫 화면 3D(design/hall85.js, 킹 v85)가 읽는 것: 일곱 종목의 이름·한자·작품 사진, 한 줄 설명. '자세히 보기'는 종목 화면으로 간다 */
  Object.assign(window.GM, {
    paySplit, payHtml,
    HALL: D.items.map((h) => ({ name: h.name, hj: ART[h.id].hj, img: photo(h), work: ART[h.id].work, from: ART[h.id].from, id: h.id })),
    info: (i) => { const h = D.items[i]; return { desc: h.about || h.desc, k: `${h.kind || '무형유산'} · 대구 ${h.gu || ''}에서 전승` }; },
    openRoom: (i) => { location.hash = '#/items/' + D.items[i].id; },
    roomOpen: () => document.body.dataset.view !== 'home',
    onState: () => {}
  });
  document.getElementById('h3-labels').innerHTML = window.GM.HALL.map((p, i) => `<button class="h3-label" type="button" data-i="${i}" aria-label="${p.name} 가까이 보기">${p.name}<span class="hj">${p.hj}</span></button>`).join('');
  /* 3D를 못 쓰면(오프라인 등) 이름표 목록으로 대신한다 */
  setTimeout(() => {
    if (window.GM.ready3d) return;
    const hero = document.getElementById('gate-hero');
    hero.classList.add('no3d');
    hero.querySelectorAll('.h3-label').forEach((b) => b.addEventListener('click', () => window.GM.openRoom(Number(b.dataset.i))));
  }, 9000);
  let pathIo, pathTick = false;
  function pathMeasure() {
    pathTick = false;
    const root = document.getElementById('path');
    if (!root) return;
    const r = root.getBoundingClientRect(), y = innerHeight * 0.6, p = Math.max(0, Math.min(1, (y - r.top) / r.height));
    root.querySelector('.pt-line i').style.transform = `scaleY(${p.toFixed(4)})`;
    root.querySelectorAll('.pt').forEach((el) => el.classList.toggle('hit', el.querySelector('.pt-dot').getBoundingClientRect().top < y));
  }
  window.GM.after.push((name) => {
    if (pathIo) pathIo.disconnect();
    const root = name === 'home' && document.getElementById('path');
    if (!root) return;
    const items = root.querySelectorAll('.pt');
    if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in')); return; }
    pathIo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); pathIo.unobserve(e.target); } }), { threshold: 0.18 });
    items.forEach((el) => pathIo.observe(el));
    pathMeasure();
  });
  addEventListener('scroll', () => { if (!pathTick) { pathTick = true; requestAnimationFrame(pathMeasure); } }, { passive: true });
  addEventListener('resize', pathMeasure);
  if (!/^#\/goods/.test(location.hash)) render(false);   /* 굿즈 화면은 shop.js 가 바로 이어서 그린다 (시안 화면이 잠깐 보이지 않게) */
})();
