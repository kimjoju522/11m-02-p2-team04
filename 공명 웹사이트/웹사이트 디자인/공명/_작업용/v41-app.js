    // ===== v41: 사용자 웹 흐름 (공명_웹기능정리 v07) =====
    // 홈 → 01 원데이 클래스 · 02 굿즈샵 · 03 MBTI 테스트 → 상세 → 신청·주문(이름·연락처·인원/수량·동의) → 완료 → 마이페이지
    // 가입 없음 · AI 없음 · 게시된 것만 보임. 지금은 시연이라 아래 예시를 보여 주고, 신청·주문은 이 브라우저에 저장한다(실제로는 Supabase의 applications · orders).
    // 클래스 이름·하는 일, 굿즈 이름·구성은 초안이고 날짜·금액·정원·재고는 시연용 예시.
    const PLACE = '대구 무형유산 전수교육관 공방';
    const CLASSES = [
      { id: 'c-jogak',   h: '조각장', t: '은반지에 무늬 새기기', d: '은반지에 정으로 무늬를 새깁니다.', k: '무늬를 새긴 은반지', when: '2026-12-19T14:00', price: 45000, cap: 8, taken: 5,
        steps: ['반지를 고르고 새길 무늬 정하기', '정으로 선을 쪼아 새기기', '다듬고 닦아 마무리하기'] },
      { id: 'c-somok',   h: '소목장', t: '못 없이 짜는 받침', d: '나무를 짜 맞춰 작은 받침을 만듭니다.', k: '짜 맞춘 나무 받침', when: '2026-12-20T11:00', price: 30000, cap: 10, taken: 3,
        steps: ['나뭇결을 보고 나무 고르기', '홈과 촉을 맞춰 끼우기', '갈고 기름 먹이기'] },
      { id: 'c-changho', h: '창호장', t: '작은 창살 액자', d: '살을 짜 맞춰 한 뼘 크기 창살을 만듭니다.', k: '한 뼘 창살 액자', when: '2026-12-27T14:00', price: 30000, cap: 10, taken: 4,
        steps: ['살 길이를 맞춰 자르기', '홈을 파서 살 짜 맞추기', '틀에 끼워 액자로 마무리하기'] },
      { id: 'c-dancheong', h: '단청장', t: '단청 무늬 받침', d: '단청 무늬에 다섯 색을 올려 봅니다.', k: '다섯 색을 올린 받침', when: '2027-01-09T11:00', price: 25000, cap: 12, taken: 12,
        steps: ['밑그림을 받침에 옮기기', '다섯 색을 차례로 올리기', '먹선으로 테두리 긋기'] },
      { id: 'c-daego',   h: '대고장', t: '작은 북 메우기', d: '북통에 가죽을 메워 봅니다.', k: '직접 메운 작은 북', when: '2027-01-10T14:00', price: 35000, cap: 8, taken: 2,
        steps: ['불린 가죽 살펴보기', '북통에 가죽 메우기', '조여서 소리 맞추기'] },
      { id: 'c-mopil',   h: '모필장', t: '내 붓 한 자루', d: '털을 고르고 붓대에 매어 봅니다.', k: '직접 맨 붓 한 자루', when: '2027-01-17T14:00', price: 35000, cap: 10, taken: 2,
        steps: ['털을 고르고 가지런히 하기', '털을 묶어 붓촉 만들기', '붓대에 끼워 매기'] },
      { id: 'c-hahyang', h: '하향주', t: '하향주 빚기·시음', d: '찹쌀과 누룩으로 술 빚는 과정을 보고 맛봅니다. 만 19세 이상.', k: '빚기 기록 카드', note: '체험 가능 여부 확인 중',
        steps: ['재료와 누룩 살펴보기', '빚는 과정 보기', '맛보기'] },
    ];
    const GOODS = [
      { id: 'g-dancheong', h: '단청장', t: '단청 무늬 마스킹테이프', d: '다섯 색 무늬를 일상 문구로.', price: 9000, stock: 34, parts: '테이프 3롤',
        story: '청·적·황·백·흑 다섯 색으로 올리는 단청 무늬를 띠로 옮겼습니다. 선만 긋는 긋기단청부터 화려한 금단청까지, 무늬마다 쓰이는 자리가 다릅니다.' },
      { id: 'g-changho', h: '창호장', t: '창살 무늬 코스터', d: '살 짜임 무늬를 나무 코스터에.', price: 15000, stock: 12, parts: '나무 코스터 2개',
        story: '문과 창의 살은 정밀한 이음과 정확한 비례로 짜입니다. 그 짜임의 비례를 그대로 줄여 코스터에 옮겼습니다.' },
      { id: 'g-mopil',   h: '모필장', t: '작은 붓과 쓰는 법 카드', d: '붓 한 자루와 쓰는 법 카드.', price: 22000, stock: 8, parts: '붓 1자루 · 쓰는 법 카드 1장',
        story: '족제비 꼬리털로 만든 황모붓, 노루 겨드랑이털로 만든 장액붓처럼 털에 따라 붓의 쓰임이 달라집니다. 3대에 걸쳐 이어 온 기법입니다.' },
      { id: 'g-somok',   h: '소목장', t: '짜맞춤 펜꽂이', d: '못 없이 짜 맞춘 나무 펜꽂이.', price: 26000, stock: 11, parts: '펜꽂이 1개',
        story: '소목은 무늬 있는 나뭇결을 그대로 살리고 못 없이 짜 맞춥니다. 장롱과 문갑을 짜는 맞춤을 작은 물건에 담았습니다.' },
      { id: 'g-jogak',   h: '조각장', t: '은 무늬 책갈피', d: '정으로 새긴 무늬를 책갈피에.', price: 28000, stock: 0, parts: '책갈피 1개 · 보관 봉투',
        story: '정으로 쪼아 새기는 평각, 무늬만 남기고 오려 내는 투각. 금속 겉면에 무늬를 새기는 기법을 책갈피에 옮겼습니다.' },
      { id: 'g-daego',   h: '대고장', t: '작은 북 오브제', d: '가죽을 메운 작은 북.', price: 32000, stock: 6, parts: '작은 북 1개 · 받침',
        story: '큰북은 생가죽을 불려 두께를 맞추고, 오동이나 육송으로 북통을 짜서 칠과 단청을 올려 완성합니다. 그 차례를 작은 북에 담았습니다.' },
      { id: 'g-hahyang', h: '하향주', t: '하향주 빚는 날 엽서', d: '빚는 과정을 그린 엽서 묶음.', price: 8000, stock: 21, parts: '엽서 4장',
        story: '국화·찹쌀·누룩과 비슬산 물로 빚어 연꽃 향이 난다는 술입니다. 시어머니에서 며느리로 이어 온 빚는 날을 그림으로 옮겼습니다.' },
    ];
    const byName = Object.fromEntries(HERITAGE.map((h) => [h.name, h]));
    const won = (n) => n.toLocaleString('ko-KR') + '원';
    const DAY = ['일', '월', '화', '수', '목', '금', '토'];
    const fmtDay = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1}.${d.getDate()} (${DAY[d.getDay()]})`; };
    const fmtWhen = (iso) => `${fmtDay(iso)}${iso.includes('T') ? ' ' + iso.slice(11, 16) : ''}`;
    const esc = (t) => String(t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const $ = (id) => document.getElementById(id);

    // 굿즈 사진 자리: 팀이 시안을 등록하기 전까지 종목의 무늬를 선으로 그려 둔다
    const MOTIF = {
      창호장: '<rect x="14" y="8" width="72" height="84"/><path d="M38 8v84M62 8v84M14 30h72M14 50h72M14 70h72"/>',
      단청장: '<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="27"/><circle cx="50" cy="50" r="13"/><path d="M50 10v80M10 50h80M22 22l56 56M78 22L22 78"/>',
      모필장: '<path d="M50 6v52"/><path d="M43 58h14l-2 12c-1 10-3 18-5 24c-2-6-4-14-5-24z"/><path d="M44 12h12"/>',
      소목장: '<path d="M12 30h46v18h30v40H42V70H12z"/><path d="M58 30v18M42 70V48h16"/>',
      조각장: '<circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="24"/><path d="M50 12v14M50 74v14M12 50h14M74 50h14M23 23l10 10M67 67l10 10M77 23L67 33M33 67L23 77"/>',
      대고장: '<ellipse cx="50" cy="24" rx="36" ry="12"/><path d="M14 24v52c0 7 16 12 36 12s36-5 36-12V24"/><path d="M26 40v40M38 44v42M50 45v43M62 44v42M74 40v40"/>',
      하향주: '<path d="M40 8h20v10c16 8 24 22 24 38c0 22-14 36-34 36S16 78 16 56c0-16 8-30 24-38z"/><path d="M40 18h20M22 48h56"/>',
    };
    const motif = (h) => `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${MOTIF[h] || ''}</svg>`;

    // ===== 내 기록: 가입이 없어 이 브라우저(localStorage)에 저장 =====
    const KEY = 'gongmyeong.my.v2';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
    let my = load() || { records: [], who: null };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(my)); } catch {} };
    const classOf = (r) => CLASSES.find((c) => c.id === r.item);
    const goodsOf = (r) => GOODS.find((g) => g.id === r.item);
    function classState(r) {
      if (r.canceled) return 'canceled';
      if (r.type === 'notify') return 'upcoming';
      if (r.attended || new Date(classOf(r).when) < new Date()) return 'attended';
      return 'upcoming';
    }
    const myClass = (id) => my.records.find((r) => r.type === 'class' && r.item === id && !r.canceled);
    const myNotify = (id) => my.records.find((r) => r.type === 'notify' && r.item === id && !r.canceled);
    const takenNow = (c) => c.taken + (myClass(c.id) ? myClass(c.id).qty : 0);
    const stockNow = (g) => g.stock - my.records.filter((r) => r.type === 'order' && r.item === g.id && !r.canceled).reduce((a, r) => a + r.qty, 0);
    const closed = (c) => !!c.when && new Date(c.when) < new Date();

    // ===== 01 원데이 클래스 목록 =====
    function renderClassList() {
      $('class-list').innerHTML = CLASSES.map((c) => {
        const mine = myClass(c.id), left = c.cap ? c.cap - takenNow(c) : 0;
        if (!c.when) return `<li><a class="soon" href="#/class/${c.id}">
          <span class="dt">날짜 미정<small>${esc(c.note)}</small></span>
          <span class="nm"><b>${c.t}</b><span>${c.h} · ${c.d}</span></span><span class="pl">장소 미정</span><span class="seat">—</span><span class="pr">—</span>
          <span class="go${myNotify(c.id) ? ' mine' : ''}">${myNotify(c.id) ? '알림 신청함' : '열리면 알림 받기'}</span></a></li>`;
        const go = mine ? ['mine', '신청함'] : closed(c) ? ['off', '지난 회차'] : left <= 0 ? ['off', '마감'] : ['', '신청하기'];
        return `<li><a href="#/class/${c.id}">
          <span class="dt">${fmtDay(c.when)}<small>${c.when.slice(11, 16)} · 두 시간</small></span>
          <span class="nm"><b>${c.t}</b><span>${c.h} · ${c.d}</span></span>
          <span class="pl">${PLACE}</span>
          <span class="seat">${left > 0 ? `남은 자리 ${left} / ${c.cap}` : `정원 ${c.cap}명이 찼어요`}<i><b style="width:${Math.min(100, takenNow(c) / c.cap * 100)}%"></b></i></span>
          <span class="pr">${won(c.price)}</span>
          <span class="go ${go[0]}">${go[1]}</span></a></li>`;
      }).join('');
    }

    // ===== 02 굿즈샵 목록 =====
    function renderShop() {
      $('shop-list').innerHTML = GOODS.map((g) => {
        const out = stockNow(g) <= 0;
        return `<a href="#/goods/${g.id}"${out ? ' class="out"' : ''}>
          <div class="pic">${motif(g.h)}${out ? '<span class="tag">품절</span>' : ''}<span class="cap">시안 자리</span></div>
          <p class="n">${g.h}</p><h3>${g.t}</h3><p class="p">${won(g.price)}</p></a>`;
      }).join('');
    }

    // ===== 신청·주문 폼 (이름 · 연락처 · 인원/수량 · 동의) =====
    let flash = null;                               // 방금 낸 신청·주문: 완료 화면을 한 번 보여 준다
    function formHTML(o) {
      const w = my.who || {};
      return `<form novalidate id="f">
        <div class="fld"><label for="f-name">이름</label><input id="f-name" type="text" autocomplete="name" maxlength="20" value="${esc(w.name || '')}" aria-describedby="e-name"><span class="err" id="e-name" role="alert"></span></div>
        <div class="fld"><label for="f-tel">연락처</label><input id="f-tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="13" placeholder="010-0000-0000" value="${esc(w.tel || '')}" aria-describedby="e-tel"><span class="err" id="e-tel" role="alert"></span></div>
        ${o.unit ? `<div class="qty"><span class="lb">${o.unit}</span><div><button type="button" data-q="-1" aria-label="하나 줄이기">−</button><output id="f-qty" aria-live="polite">1</output><button type="button" data-q="1" aria-label="하나 늘리기">+</button></div></div>` : ''}
        <div class="fld"><label class="agree"><input type="checkbox" id="f-ok" aria-describedby="e-ok"><span>이름과 연락처를 ${o.why} 연락에 쓰는 데 동의합니다.</span></label><span class="err" id="e-ok" role="alert"></span></div>
        ${o.price ? `<div class="sum"><span>합계</span><b id="f-sum"></b></div>` : ''}
        <button class="cta" type="submit">${o.ok}</button>
        <p class="fine">${o.fine}</p></form>`;
    }
    function bindForm(o) {
      const f = $('f'); if (!f) return;
      let qty = 1;
      const paint = () => {
        if (!o.unit) return;
        $('f-qty').textContent = qty; if (o.price) $('f-sum').textContent = won(o.price * qty);
        f.querySelector('[data-q="-1"]').disabled = qty <= 1; f.querySelector('[data-q="1"]').disabled = qty >= o.max;
      };
      f.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => { qty = Math.max(1, Math.min(o.max, qty + Number(b.dataset.q))); paint(); }));
      const tel = $('f-tel');
      tel.addEventListener('input', () => {                    // 숫자만 받아 010-0000-0000 꼴로
        const n = tel.value.replace(/\D/g, '').slice(0, 11);
        tel.value = n.length > 7 ? `${n.slice(0, 3)}-${n.slice(3, n.length - 4)}-${n.slice(-4)}` : n.length > 3 ? `${n.slice(0, 3)}-${n.slice(3)}` : n;
      });
      const setErr = (id, msg) => { $('e-' + id).textContent = msg; const el = $('f-' + id); el.setAttribute('aria-invalid', String(!!msg)); el.closest('.fld').classList.toggle('bad', !!msg); };
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('f-name').value.trim(), t = tel.value.replace(/\D/g, '');
        setErr('name', name ? '' : '이름을 적어 주세요.');
        setErr('tel', /^0\d{8,10}$/.test(t) ? '' : '연락받을 번호를 숫자로 적어 주세요. 예: 010-1234-5678');
        setErr('ok', $('f-ok').checked ? '' : `동의해야 ${o.ok.replace('하기', '')}할 수 있어요.`);
        const bad = f.querySelector('[aria-invalid="true"]'); if (bad) return bad.focus();
        my.who = { name, tel: tel.value };
        const r = { id: Date.now().toString(36), type: o.type, item: o.item, qty, name, tel: tel.value, at: new Date().toISOString() };
        my.records.unshift(r); flash = r.id; save(); paintBadge(); o.after();
        const h = document.querySelector('.done h3'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      });
      paint();
    }
    const dl = (rows) => `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
    function doneHTML(o) {
      return `<div class="done"><div class="seal" aria-hidden="true">鳴</div><h3>${o.h}</h3><p>${o.p}</p>${dl(o.rows)}
        <div class="btns"><button class="cta" type="button" data-my="${o.tab}">마이페이지에서 확인</button><a class="cta line" href="${o.back[0]}" style="display:grid;place-items:center;text-decoration:none">${o.back[1]}</a></div></div>`;
    }

    // ===== 클래스 상세 → 신청 → 완료 =====
    function renderClass(id) {
      const c = CLASSES.find((x) => x.id === id), p = HALL.find((x) => x.name === c.h), h = byName[c.h];
      const mine = myClass(id), note = myNotify(id), left = c.cap ? c.cap - takenNow(c) : 0;
      const info = c.when
        ? [['날짜', `${fmtWhen(c.when)} · 두 시간`], ['장소', PLACE], ['금액', `1명 ${won(c.price)}`], ['남은 자리', left > 0 ? `${left} / ${c.cap}` : `정원 ${c.cap}명이 찼어요`]]
        : [['날짜', '미정'], ['회차', c.note]];
      let panel, form = null;
      if (mine && flash === mine.id) {
        panel = doneHTML({ h: '신청을 받았어요', p: `이틀 안에 ${esc(mine.tel)}로 연락드려요. 날짜와 준비물을 그때 다시 알려 드립니다.`, tab: 'upcoming', back: ['#/class', '다른 클래스 보기'],
          rows: [['클래스', c.t], ['날짜', fmtWhen(c.when)], ['인원', `${mine.qty}명`], ['합계', won(c.price * mine.qty)], ['신청한 분', esc(mine.name)]] });
      } else if (note && flash === note.id) {
        panel = doneHTML({ h: '알림을 신청했어요', p: `회차가 열리면 ${esc(note.tel)}로 알려 드려요.`, tab: 'upcoming', back: ['#/class', '다른 클래스 보기'], rows: [['클래스', c.t], ['신청한 분', esc(note.name)]] });
      } else if (mine) {
        panel = `${dl(info)}<div class="done" style="margin-top:18px;padding-top:18px;border-top:1px solid rgba(27,18,10,.16)"><h3 style="margin:0">이미 신청한 클래스예요</h3><p>${mine.qty}명 · ${won(c.price * mine.qty)} · ${esc(mine.name)}</p>
          <div class="btns"><button class="cta" type="button" data-my="upcoming">마이페이지에서 확인</button></div></div>`;
      } else if (!c.when) {
        panel = dl(info) + (note ? `<div class="done" style="margin-top:18px"><p>알림을 신청해 두었어요. 회차가 열리면 ${esc(note.tel)}로 알려 드려요.</p><div class="btns"><button class="cta line" type="button" data-my="upcoming">마이페이지에서 확인</button></div></div>`
          : formHTML(form = { type: 'notify', item: id, why: '회차 알림', ok: '열리면 알림 받기', fine: '아직 열리는 날이 정해지지 않았어요. 정해지면 한 번만 연락드립니다. 시연 화면이라 이 브라우저에만 저장됩니다.' }));
      } else if (closed(c) || left <= 0) {
        panel = `${dl(info)}<div style="margin-top:18px"><button class="cta" type="button" disabled>${closed(c) ? '지난 회차예요' : '마감됐어요'}</button><p class="fine" style="margin-top:12px">다음 회차는 매니저가 게시하면 목록에 뜹니다.</p></div>`;
      } else {
        panel = dl(info) + formHTML(form = { type: 'class', item: id, unit: '인원', max: Math.min(4, left), price: c.price, why: '신청 확인', ok: '신청하기',
          fine: '신청하면 이틀 안에 연락드려요. 한 번에 4명까지 신청할 수 있어요. 시연 화면이라 결제는 하지 않고, 적은 내용은 이 브라우저에만 저장됩니다.' });
      }
      $('class-d').innerHTML = `<div class="dt-wrap"><article>
          <p class="dt-k">${c.h} · ${h.nat ? '국가무형유산' : '대구광역시 무형유산'} · 원데이 클래스</p>
          <h2>${c.t}</h2><p class="dt-lede">${c.d}</p>
          <figure class="dt-ph"><img src="${p.img}" alt="${c.h} 유형 예시 — ${p.work}"><figcaption>유형 예시 · ${p.work} · ${p.from} 소장 · 공공누리 제1유형</figcaption></figure>
          <section class="dt-sec"><h3>하는 일</h3><ol class="dt-steps">${c.steps.map((s) => `<li>${s}</li>`).join('')}</ol></section>
          <section class="dt-sec"><h3>남는 것</h3><p>${c.k}. 만든 것은 그날 들고 갑니다.</p></section>
          <section class="dt-sec"><h3>공명인 이야기</h3><div class="dt-wait"><b>공명인에게 확인한 뒤 싣습니다</b>${p.story}</div></section>
          <p class="dt-note"><button type="button" class="cta line" style="width:auto;min-height:44px;padding:0 16px;font-size:15px;font-weight:500" data-room="${c.h}">${c.h} 소개 보기</button></p>
          <p class="dt-note">클래스 이름과 하는 일은 초안이고, 날짜·금액·정원은 시연용 예시입니다. 실제로는 매니저가 공명인에게 확인하고 게시한 것만 보입니다.</p>
        </article><aside class="panel" aria-label="클래스 신청">${panel}</aside></div>`;
      if (form) { form.after = () => { renderClass(id); }; bindForm(form); }
    }

    // ===== 상품 상세 → 주문 → 완료 =====
    function renderGoods(id) {
      const g = GOODS.find((x) => x.id === id), left = stockNow(g), cls = CLASSES.find((c) => c.h === g.h);
      const last = my.records.find((r) => r.id === flash && r.type === 'order' && r.item === id);
      const info = [['가격', won(g.price)], ['구성', g.parts], ['남은 수량', left > 0 ? `${left}개` : '품절']];
      let panel, form = null;
      if (last) {
        panel = doneHTML({ h: '주문을 받았어요', p: `이틀 안에 ${esc(last.tel)}로 연락드려요. 결제와 받는 방법은 그때 안내합니다.`, tab: 'order', back: ['#/goods', '다른 굿즈 보기'],
          rows: [['굿즈', g.t], ['수량', `${last.qty}개`], ['합계', won(g.price * last.qty)], ['주문한 분', esc(last.name)]] });
      } else if (left <= 0) {
        panel = `${dl(info)}<div style="margin-top:18px"><button class="cta" type="button" disabled>품절됐어요</button><p class="fine" style="margin-top:12px">다시 들어오면 굿즈샵 목록에서 주문할 수 있어요.</p></div>`;
      } else {
        panel = dl(info) + formHTML(form = { type: 'order', item: id, unit: '수량', max: Math.min(5, left), price: g.price, why: '주문 확인', ok: '주문하기',
          fine: '주문하면 이틀 안에 연락드려요. 결제와 배송 방식은 아직 정하는 중이라, 연락드릴 때 안내합니다. 시연 화면이라 적은 내용은 이 브라우저에만 저장됩니다.' });
      }
      $('goods-d').innerHTML = `<div class="dt-wrap"><article>
          <p class="dt-k">${g.h} · 굿즈</p><h2>${g.t}</h2><p class="dt-lede">${g.d}</p>
          <figure class="dt-ph">${motif(g.h)}<figcaption>시안 자리 · 팀이 굿즈 사진을 등록하면 이 자리에 보입니다</figcaption></figure>
          <section class="dt-sec"><h3>무늬 이야기</h3><p>${g.story}</p></section>
          <section class="dt-sec"><h3>디자인 시안</h3><div class="dt-sians"><div class="pic">${motif(g.h)}</div><div class="pic">${motif(g.h)}</div><div class="pic">${motif(g.h)}</div></div>
            <p class="dt-note">시안은 팀이 만들어 등록합니다. 지금은 종목의 무늬를 선으로 그려 둔 자리 표시입니다.</p></section>
          <section class="dt-sec"><h3>구성</h3><p>${g.parts}</p></section>
          <p class="dt-note"><button type="button" class="cta line" style="width:auto;min-height:44px;padding:0 16px;font-size:15px;font-weight:500" data-room="${g.h}">${g.h} 소개 보기</button>
            ${cls ? `&nbsp; <a href="#/class/${cls.id}" style="color:inherit;text-underline-offset:4px">직접 만들어 보기 — ${cls.t}</a>` : ''}</p>
          <p class="dt-note">굿즈 이름과 구성은 초안이고, 가격과 수량은 시연용 예시입니다. 사진이 공공누리 제4유형(변경금지·상업적 이용금지)인 종목은 사진을 굿즈에 쓰지 않고 무늬를 새로 그려 씁니다.</p>
        </article><aside class="panel" aria-label="굿즈 주문">${panel}</aside></div>`;
      if (form) { form.after = () => { renderGoods(id); }; bindForm(form); }
    }

    // ===== 홈: 7종목 카드 · 인스타 모아 보기 =====
    function renderHome() {
      $('h7').innerHTML = HALL.map((p, i) => {
        const c = CLASSES.find((x) => x.h === p.name);
        return `<button type="button" data-room="${p.name}" aria-label="${p.name} 소개 보기"><span class="hj" aria-hidden="true">${p.hj}</span>
          <span class="hp"><img src="${p.img}" alt="" loading="lazy"></span><b>${p.name}</b><small>${c && c.when ? `${fmtDay(c.when)} 클래스` : '클래스 날짜 미정'}</small></button>`;
      }).join('');
      const posts = [
        ['#/class/c-changho', '살을 짜 맞춰 만드는 한 뼘 창살', '창호장 · 클래스 홍보', '창호장'],
        ['#/goods/g-dancheong', '다섯 색 단청을 책상 위에', '단청장 · 굿즈 홍보', '단청장'],
        ['#/class/c-mopil', '털을 골라 매는 내 붓 한 자루', '모필장 · 클래스 홍보', '모필장'],
        ['#/mbti', '나와 닮은 무형유산은?', 'MBTI 테스트 홍보 · 준비 중', '조각장'],
        ['#/class/c-daego', '북통에 가죽을 메우는 두 시간', '대고장 · 클래스 홍보', '대고장'],
        ['#/goods/g-somok', '못 없이 짜 맞춘 펜꽂이', '소목장 · 굿즈 홍보', '소목장'],
      ];
      $('insta').innerHTML = posts.map(([href, t, m, h]) => `<a href="${href}">${motif(h)}<span class="t">${t}</span><span class="m">${m}</span></a>`).join('');
    }
    function paintRoomGoods(name) {
      const g = GOODS.find((x) => x.h === name), el = $('room-goods');
      el.hidden = !g; if (!g) return;
      el.innerHTML = `<p class="k">굿즈</p><a href="#/goods/${g.id}"><b style="font-weight:500">${g.t}</b><span>${stockNow(g) > 0 ? won(g.price) : '품절'}</span></a>`;
      el.querySelector('a').addEventListener('click', () => closeRoom());
    }
    // 종목 상세의 신청 버튼: 신청은 클래스 상세 화면에서 받는다
    function applyClass(c) {
      if (myClass(c.id)) return openMy('upcoming');
      if (!room.hidden) closeRoom();
      location.hash = '#/class/' + c.id;
    }

    // ===== 마이페이지: 신청한 클래스 · 취소 · 들은 클래스 · 후기 · 주문한 굿즈 =====
    const mp = $('mypage'), mpList = $('mp-list'), myBtn = $('my-btn');
    let tab = 'upcoming';
    function counts() {
      const cls = my.records.filter((r) => r.type === 'class');
      return { upcoming: cls.filter((r) => classState(r) === 'upcoming').length + my.records.filter((r) => r.type === 'notify' && !r.canceled).length,
        attended: cls.filter((r) => classState(r) === 'attended').length, order: my.records.filter((r) => r.type === 'order' && !r.canceled).length };
    }
    function paintBadge() {
      const c = counts(), n = c.upcoming + c.order, el = $('my-n');
      el.textContent = n; el.toggleAttribute('data-zero', n === 0);
      myBtn.setAttribute('aria-label', `마이페이지 열기 — 신청한 클래스 ${c.upcoming}개, 주문한 굿즈 ${c.order}개`);
    }
    function recHTML(r) {
      const at = new Date(r.at), atS = `${at.getMonth() + 1}.${at.getDate()}`, who = `<p class="who">${esc(r.name)} · ${esc(r.tel)}</p>`;
      if (r.type === 'notify') {
        const c = classOf(r);
        return `<div class="rec${r.canceled ? ' gone' : ''}" data-rid="${r.id}"><span class="k">${c.h} · 열리면 알림 · ${atS} 신청</span><span class="st ${r.canceled ? 'off' : ''}">${r.canceled ? '취소함' : '알림 대기'}</span>
          <h4>${c.t}</h4><p>회차가 열리면 연락드려요.</p>${who}${r.canceled ? '' : '<div class="acts"><button data-act="cancel">알림 취소</button></div>'}</div>`;
      }
      if (r.type === 'class') {
        const c = classOf(r), st = classState(r);
        const stT = { upcoming: '신청 접수', attended: '수강 완료', canceled: '취소함' }[st];
        let acts = '';
        if (st === 'upcoming') acts = `<button data-act="cancel">신청 취소</button><button data-act="attend" class="demo">시연: 다녀온 것으로 표시</button>`;
        if (st === 'attended' && !r.review) acts = `<button data-act="review">후기 남기기</button>`;
        return `<div class="rec${st === 'canceled' ? ' gone' : ''}" data-rid="${r.id}">
          <span class="k">${c.h} · 원데이 클래스 · ${atS} 신청</span><span class="st ${st === 'attended' ? 'on' : st === 'canceled' ? 'off' : ''}">${stT}</span>
          <h4>${c.t}</h4>
          <p>${fmtWhen(c.when)} · ${r.qty}명 · ${won(c.price * r.qty)}${st === 'upcoming' ? ' · 이틀 안에 연락드려요' : ''}</p>${who}
          ${r.review ? `<blockquote>${esc(r.review)}</blockquote>` : ''}
          ${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;
      }
      const g = goodsOf(r);
      return `<div class="rec${r.canceled ? ' gone' : ''}" data-rid="${r.id}">
        <span class="k">${g.h} · 굿즈 · ${atS} 주문</span><span class="st ${r.canceled ? 'off' : ''}">${r.canceled ? '취소함' : '주문 접수'}</span>
        <h4>${g.t}</h4><p>${r.qty}개 · ${won(g.price * r.qty)}${r.canceled ? '' : ' · 이틀 안에 연락드려요'}</p>${who}
        ${r.canceled ? '' : `<div class="acts"><button data-act="cancel">주문 취소</button></div>`}</div>`;
    }
    const EMPTY = {
      upcoming: '아직 신청한 클래스가 없어요.<br><a href="#/class" data-mp-close>원데이 클래스 보러 가기</a>',
      attended: '들은 클래스가 여기에 쌓여요.<br>다녀온 뒤 후기를 남길 수 있어요.',
      order: '아직 주문한 굿즈가 없어요.<br><a href="#/goods" data-mp-close>굿즈샵 보러 가기</a>',
    };
    function paintMy() {
      const c = counts();
      ['upcoming', 'attended', 'order'].forEach((k) => { $('c-' + k).textContent = c[k]; });
      mp.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
      const recs = my.records.filter((r) => tab === 'order' ? r.type === 'order'
        : r.type !== 'order' && (tab === 'attended' ? classState(r) === 'attended' : classState(r) !== 'attended'));
      mpList.innerHTML = recs.length ? recs.map(recHTML).join('') : `<div class="mp-empty">${EMPTY[tab]}</div>`;
    }
    function openMy(t) { if (t) tab = t; paintMy(); if (!mp.open) mp.showModal(); }
    function toast(msg, t) {
      $('toast-t').textContent = msg; const to = $('toast');
      to.classList.add('show'); clearTimeout(to._t); to._t = setTimeout(() => to.classList.remove('show'), 4200);
      $('toast-go').onclick = () => { to.classList.remove('show'); openMy(t); };
    }
    function commit(msg, t) { save(); paintBadge(); if (mp.open) paintMy(); rerender(); if (msg) toast(msg, t); }
    myBtn.addEventListener('click', () => openMy());
    mp.addEventListener('click', (e) => {
      if (e.target === mp || e.target.closest('[data-mp-close]')) return mp.close();
      const tb = e.target.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; return paintMy(); }
      const b = e.target.closest('[data-act]'); if (!b) return;
      const r = my.records.find((x) => x.id === b.closest('[data-rid]').dataset.rid);
      if (b.dataset.act === 'cancel') { r.canceled = true; commit(); }
      if (b.dataset.act === 'attend') { r.attended = true; tab = 'attended'; commit('들은 클래스로 옮겼어요', 'attended'); }
      if (b.dataset.act === 'review') {
        const box = document.createElement('textarea'); box.placeholder = '어땠나요? 한두 줄이면 충분해요'; box.maxLength = 300; box.setAttribute('aria-label', '후기');
        const ok = document.createElement('button'); ok.textContent = '후기 저장'; ok.type = 'button';
        b.parentElement.replaceChildren(ok); ok.parentElement.before(box); box.focus();
        ok.addEventListener('click', () => { if (box.value.trim()) { r.review = box.value.trim(); commit('후기를 남겼어요', 'attended'); } });
      }
    });
    // 공유 페이지에서는 confirm()이 막혀 있어, 두 번 눌러야 지워지게 함
    const clr = $('mp-clear');
    clr.addEventListener('click', () => {
      if (!clr.dataset.arm) { clr.dataset.arm = '1'; clr.textContent = '한 번 더 누르면 모두 지워져요'; clearTimeout(clr._t); clr._t = setTimeout(() => { delete clr.dataset.arm; clr.textContent = '기록 지우기'; }, 3500); return; }
      delete clr.dataset.arm; clr.textContent = '기록 지우기';
      my = { records: [], who: null }; commit();
    });

    // ===== 화면 이동: #/ · #/class · #/class/아이디 · #/goods · #/goods/아이디 · #/mbti =====
    const MENU = { class: '원데이 클래스', goods: '굿즈샵', mbti: 'MBTI 테스트' };
    const menuLinks = [...document.querySelectorAll('.menu a')];
    function parse(h) {
      const [a, b] = (h || '').replace(/^#\/?/, '').split('/');
      if (a === 'class' && b && CLASSES.some((c) => c.id === b)) return { v: 'class-d', menu: 'class', id: b, name: CLASSES.find((c) => c.id === b).t };
      if (a === 'goods' && b && GOODS.some((g) => g.id === b)) return { v: 'goods-d', menu: 'goods', id: b, name: GOODS.find((g) => g.id === b).t };
      return MENU[a] ? { v: a, menu: a } : { v: 'home' };
    }
    let now = { v: 'home' };
    function rerender() {
      if (now.v === 'class') renderClassList();
      if (now.v === 'goods') renderShop();
      if (now.v === 'class-d') renderClass(now.id);
      if (now.v === 'goods-d') renderGoods(now.id);
      if (!room.hidden && cur >= 0) paintRoom(cur);
    }
    function show(r) {
      if (r.v !== now.v || r.id !== now.id) flash = null;
      if (now.v === 'home' && r.v !== 'home' && window.GM && GM.chBack) { try { GM.chBack(); } catch (_) {} }   // 방 안을 들여다보던 중이면 눈을 뗀다
      now = r;
      ['class-d', 'goods-d'].forEach((k) => { if (k !== r.v) $(k).innerHTML = ''; });   // 폼은 한 번에 하나만 둔다
      document.body.dataset.view = r.v;
      document.querySelectorAll('main > .svc').forEach((el) => el.classList.toggle('is-view', el.id === r.v));
      menuLinks.forEach((l) => parse(l.getAttribute('href')).menu === r.menu ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
      $('crumb-t').innerHTML = !r.menu ? '' : r.id ? `<a href="#/${r.menu}">${MENU[r.menu]}</a><span aria-hidden="true"> / </span>${esc(r.name)}` : MENU[r.menu];
      document.title = (r.name || MENU[r.menu] || '사라지기 전에, 알려지게') + ' — 공명:孔明';
      rerender();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    document.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-room]'); if (rm) { const i = HALL.findIndex((p) => p.name === rm.dataset.room); if (i >= 0) openRoom(i, null); return; }
      const mb = e.target.closest('[data-my]'); if (mb) return openMy(mb.dataset.my);
      const a = e.target.closest('a[href^="#/"]'); if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      if (mp.open) mp.close();
      try { if (location.hash !== a.getAttribute('href')) history.pushState(null, '', a.getAttribute('href')); } catch (_) {}
      show(parse(a.getAttribute('href')));
    });
    window.addEventListener('popstate', () => show(parse(location.hash)));
    window.addEventListener('hashchange', () => { const r = parse(location.hash); if (r.v !== now.v || r.id !== now.id) show(r); });
    function bootV41() { renderHome(); paintBadge(); show(parse(location.hash)); }
