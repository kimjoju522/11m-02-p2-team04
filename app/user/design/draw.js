/* 처음 화면의 골목 그림을 팀 디자인 v48(hall3d.js)의 3D 한옥과 똑같은 방식으로 선만 그어 그린다.
   1) 화면 왼쪽 4·오른쪽 4·아래 5줄기의 곧은 선이 기어 들어와 1.5초에 함께 그림에 닿고
   2) 닿은 점에서부터 앞머리가 선을 타고 일정한 빠르기로 3.4초 동안 그림 전체로 번진다.
      앞머리는 새까맣고, 지나가면 제 농도(진한 선 .92, 옅은 선 .17)로 남는다. 옅은 선은 조금 늦게 따라온다.
   3) 다 번지면 들어온 줄기는 바깥쪽부터 거둬지고 선화만 남는다(명암은 채우지 않는다).
   선과 거리는 make_lines.py 가 그림에서 미리 계산해 둔 street_lines.js 를 쓴다.
   움직임 줄이기를 켠 사람에게는 완성된 선화를 바로 보여 주고, 선 자료가 없으면 원래 그림이 보인다. */
(function () {
  'use strict';
  const hero = document.getElementById('gate-hero');
  const img = hero && hero.querySelector('img.street');
  const L = window.STREET_LINES;
  if (!img || !L) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  hero.classList.add('lined');                       // 그림은 자리만 잡고 보이지 않는다

  /* v48 과 같은 값 */
  const IN = 1.5, RUN = 3.4, DONE = IN + RUN;          // 줄기가 닿기까지, 그림 전체로 번지기까지(초)
  const Q = L.q, TL = Q * 0.34;                         // 거리의 끝값, 들어오는 줄기의 길이
  const HARD = { lag: 0, head: Q * 0.0138, rgb: '17,17,17', alpha: 0.92 };
  const SOFT = { lag: Q * 0.07, head: Q * 0.041, rgb: '0,0,0', alpha: 0.17 };

  /* 선 하나: [x1, y1, x2, y2, 앞 끝의 거리, 뒤 끝의 거리, 진한 선] — 옅은 선 다음 진한 선, 거리 순 */
  const S = new Uint16Array(Uint8Array.from(atob(L.data), (c) => c.charCodeAt(0)).buffer);
  const COUNT = S.length / 7;
  let split = 0;
  while (split < COUNT && !S[split * 7 + 6]) split++;
  SOFT.from = 0; SOFT.to = split; HARD.from = split; HARD.to = COUNT;

  const make = (cls) => {
    const c = document.createElement('canvas');
    c.className = cls;
    c.setAttribute('aria-hidden', 'true');
    return c;
  };
  const ink = make('ink'), wires = make('wires');      // 다 그은 선(쌓임), 앞머리와 줄기(매번 새로)
  img.after(ink, wires);
  const ic = ink.getContext('2d'), wc = wires.getContext('2d');
  let ratio = 1, k = 1, ox = 0, oy = 0, place = '';

  function reset(kind) { kind.next = kind.from; kind.active = []; }

  /* 선이 가늘고 또렷하게 나오도록 화면 점 크기에 맞춰 캔버스를 잡는다 */
  function size() {
    const box = hero.getBoundingClientRect(), pic = img.getBoundingClientRect();
    ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(box.width * ratio), h = Math.round(box.height * ratio);
    k = pic.width / L.w * ratio;
    ox = (pic.left - box.left) * ratio;
    oy = (pic.top - box.top) * ratio;
    const now = [w, h, k, ox, oy].join();
    if (now === place) return;
    place = now;
    ink.width = wires.width = w;
    ink.height = wires.height = h;
    reset(HARD); reset(SOFT);                          // 새 크기로 처음부터 다시 쌓는다
  }

  /* 선 i 를 거리 front 까지만 길에 담는다 */
  function seg(path, i, front) {
    const p = i * 7, da = S[p + 4], db = S[p + 5];
    const u = db > da ? Math.min(1, (front - da) / (db - da)) : 1;
    const x = S[p], y = S[p + 1];
    path.moveTo(ox + x * k, oy + y * k);
    path.lineTo(ox + (x + (S[p + 2] - x) * u) * k, oy + (y + (S[p + 3] - y) * u) * k);
  }

  const smooth = (e, x) => { x = Math.max(0, Math.min(1, x / e)); return x * x * (3 - 2 * x); };

  /* 앞머리가 front 에 있을 때: 지나간 선은 쌓고, 앞머리 근처 선은 새까맣게 그린다 */
  function grow(kind, front) {
    const done = new Path2D(), heads = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    while (kind.next < kind.to && S[kind.next * 7 + 4] <= front) kind.active.push(kind.next++);
    kind.active = kind.active.filter((i) => {
      const da = S[i * 7 + 4], db = S[i * 7 + 5];
      if (db + kind.head <= front) { seg(done, i, front); return false; }
      const mid = (da + Math.min(db, front)) / 2;
      seg(heads[Math.min(3, Math.floor(smooth(kind.head, front - mid) * 4))], i, front);
      return true;
    });
    ic.strokeStyle = 'rgba(' + kind.rgb + ',' + kind.alpha + ')';
    ic.stroke(done);
    heads.forEach((path, n) => {
      wc.strokeStyle = 'rgba(' + kind.rgb + ',' + (1 + (kind.alpha - 1) * (n + 0.5) / 4) + ')';
      wc.stroke(path);
    });
  }

  /* 화면 밖에서 닿는 점까지 곧게 들어오는 줄기. 바깥 끝의 거리 -TL, 닿는 점 0 */
  function leads(front, tail) {
    const from = Math.max(-TL, tail), to = Math.min(0, front);
    if (to <= from) return;
    const path = new Path2D(), out = 40 * ratio;
    L.leads.forEach(([side, sx, sy]) => {
      const x = ox + sx * k, y = oy + sy * k;
      const ex = side === 'l' ? -out : side === 'r' ? wires.width + out : x;
      const ey = side === 'b' ? wires.height + out : y;
      const a = 1 + from / TL, b = 1 + to / TL;       // 바깥 끝에서부터의 비율
      path.moveTo(ex + (x - ex) * a, ey + (y - ey) * a);
      path.lineTo(ex + (x - ex) * b, ey + (y - ey) * b);
    });
    wc.strokeStyle = 'rgba(17,17,17,.92)';
    wc.stroke(path);
  }

  function render(T) {
    const front = T < IN ? -TL * (1 - T / IN) : Q * 1.14 * Math.min(1, (T - IN) / RUN);   // 일정한 빠르기로, 기계처럼
    const tail = T < DONE - 0.6 ? -Infinity : -TL * (1 - Math.min(1, (T - DONE + 0.6) / 1.0)) - 1;
    wc.clearRect(0, 0, wires.width, wires.height);
    [ic, wc].forEach((c) => { c.lineCap = 'round'; c.lineWidth = Math.max(1, ratio * 0.75); });
    grow(SOFT, front - SOFT.lag);
    grow(HARD, front);
    leads(front, tail);
  }

  let last = null, T = 0, drawn = '', finished = false;
  function paint() {
    size();
    const key = Math.min(T, DONE + 0.5) + ':' + place;
    if (key !== drawn) { render(T); drawn = key; }
  }
  function frame(now) {
    /* 화면이 가려져 있던 시간은 건너뛰지 않는다. 다시 보면 이어서 그려진다 */
    if (last !== null) T += Math.min(0.25, (now - last) / 1000);
    last = now;
    paint();
    if (T < DONE + 0.5) return requestAnimationFrame(frame);
    finished = true;
  }

  /* 처음 화면이 보일 때 한 번만 그리고, 크기가 바뀌면 선화를 다시 긋는다 */
  img.decode().then(() => {
    if (calm) { T = DONE + 0.5; finished = true; }
    new ResizeObserver(() => { if (finished) paint(); }).observe(hero);
    if (finished) return paint();
    const seen = new IntersectionObserver((list) => {
      if (!list.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      requestAnimationFrame(frame);
    });
    seen.observe(hero);
  }).catch(() => { ink.remove(); wires.remove(); hero.classList.remove('lined'); });
})();
