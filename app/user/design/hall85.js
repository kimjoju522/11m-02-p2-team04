// 공명 사용자 웹 첫 화면 3D: 킹(king) 브랜치 v85 히어로를 옮김 (2026-12-13). 유튜브 영상·장인 실루엣은 뺐다.
// 2026-12-15 킹 v103 에서 더함: 휴대폰에서 문을 제목과 버튼 사이 가운데에 맞추고(fitTall), 문 앞에 서면 '창호지를 뚫어 보세요'를 띄운다(placePoke).

// 공명 v85 — 근정전 권역의 질서(중심 전각 · 월대 · 좌우 행각) 아래로 세 마당이 내려가는 공방(models/madang55.glb)을 v54의 흑백 선 그대로 그린다. 문 · 한지 · 방 들여다보기는 v40 그대로. 첫 화면은 가운데 축에 서서 전각을 마주 보는 구도(레퍼런스 사진).
// 공명 v40 히어로(레퍼런스 구도): 빈 공간을 사이에 둔 층층 회랑(models/hoerang.glb, 등불 빛은 블렌더에서 구워 넣음). 문은 오른쪽 벽에 비스듬히 보이고, 복도를 따라 다음 방으로 간다. 한지를 뚫으면 문 정면으로 다가선 뒤 들여다본다.
// 공명 v39 히어로(v35의 공방 배치 그대로. 문 앞을 가리던 집만 뒤로 물리고, 이동이 끊기지 않게 가까운 집만 정밀 모델로 그린다)
// 이전: v36 히어로(v35를 가볍게: 가까운 집만 정밀 모델, 나머지는 가벼운 모델을 한꺼번에 그린다. 이동 길은 집을 피해 잡는다) (v33 바탕): 블렌더로 지은 한옥 공방(models/gongbang.glb)을 층층이 놓은 3D 장면. 아래에서 장인을 고르면 카메라가 그 방 앞으로 날아간다.
// 문짝은 예전처럼 2D 캔버스에 그리고(한지 뚫기 그대로), 그 캔버스를 3D 문에 입힌다. 뚫린 구멍은 3D 화면에서도 진짜로 뚫려서 그 뒤의 '방 안' 장면이 보인다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';   // 집 모형은 meshopt 로 줄여 둠 (2.4MB → 0.76MB)
// 공명 v33 히어로(v32 바탕): 레퍼런스 톤 — 따뜻한 갈색 나무, 호박빛 오래된 한지, 한 화면에 다 들어오는 구성.
// 공명 v32 히어로(v28 낮의 창호 바탕): 한지에 비치던 그림자를 모두 없앴다.
// 공명 v28·v29 히어로(v27 바탕): 첫 화면 시안 둘 — v28 낮의 창호(밝은 한지), v29 저녁의 창호(등불빛).
// 공명 v27 히어로(v26 바탕): 일곱 종목 영상을 모두 미리 불러 둬서 한지를 뚫으면 바로 재생된다.
// 공명 v26 히어로(v25 바탕): 구멍 너머 글 위에 그 종목의 작품 사진을 놓는다.
// 공명 v25 히어로(v24 바탕): 하향주 영상 추가 (일곱 종목 모두 영상).
// 공명 v24 히어로(v23 바탕): 모필장 영상 추가.
// 공명 v23 히어로(v22 바탕): 대고장 영상 추가.
// 공명 v22 히어로(v21 바탕): 단청장 영상 추가.
// 공명 v21 히어로(v20 바탕): 소목장·창호장 영상 추가.
// 공명 v20 히어로(v19 바탕): 구멍을 조금 덜 벌려 찢긴 한지 가장자리가 화면 귀퉁이에 남게 한다(훔쳐보는 느낌).
// 공명 v19 히어로(v16 바탕): 영상이 있는 종목은 구멍이 화면 전체로 벌어지고, 영상이 글 뒤 배경으로 화면 가득 흐른다. 글 배치는 그대로.
// 공명 v16 히어로(v15 바탕): 영상은 끊지 않고 한 구간(약 20초)을 그대로 재생하고 미리 불러 둔다. 영상이 있는 종목은 구멍 안에 그림자 장인을 보이지 않는다.
// 공명 v15 히어로(v14 바탕): 구멍 너머로 유튜브 원본 영상의 장면들을 골라 20초쯤 이어 보여 준다(내려받지 않고 유튜브 플레이어로 재생). 자막 없음.
// 공명 v14 히어로(v13 바탕): 구멍 너머 장면이 20초짜리 짧은 영화처럼 흐른다 — 컷마다 화면이 바뀌고 자막으로 장인의 사연이 나온다.
// 공명 v13 히어로(v12 바탕): 구멍 너머로 실제 장인 작업 영상이 재생된다. 영상은 HTML 옆 '영상/종목이름.mp4'. 없으면 그림자 장인이 나온다.
// 공명 v12 히어로(v11 바탕): 눈을 구멍에 갖다 대듯 끊김 없이 확대되고, 장인마다 자세와 연장이 다르다.
// 공명 v11 히어로: 창호 — 한지 한 칸을 누르면 그 칸만 뚫리고, 그 구멍으로 빨려 들어가듯 확대되어 방 안을 들여다본다.
// (v10 바탕) 한지 바른 문짝 일곱 장 뒤로 유산의 그림자가 촛불에 일렁인다.
// 마우스가 닿은 칸은 손가락으로 뚫은 듯 찢어지고, 그 구멍으로 안쪽의 실제 모습이 색으로 보인다. 문을 누르면 미닫이로 열린다.
const GM = window.GM, HALL = GM.HALL;
const hero = document.getElementById('gate-hero');
// 시안 색: 낮의 창호(day) / 저녁의 창호(eve)
const TH = ({
  day: { paper: ['#fffdf6', '#fbf3e0', '#efe0c2'], fib: ['255,252,240', '150,118,74'], stain: '150,118,74', wood: ['#d9b98c', '#c29a68', '#9c7548'], base: '#b98f5f', panel: ['#d2b083', '#bd9667'], grain: ['236,206,160', '120,84,44'], line: 0.16, dark: '120,92,56', dk: [0.5, 0.0], flick: 0, fig: 0.62 },
  ref: { paper: ['#ffeec4', '#f6cd88', '#c98a44'], fib: ['255,244,214', '130,84,38'], stain: '120,74,30', wood: ['#7a4a26', '#553016', '#2e1709'], base: '#3b2110', panel: ['#5c361b', '#3a200f'], grain: ['170,108,58', '0,0,0'], line: 0.45, dark: '24,11,4', dk: [0.9, 0], flick: 1, fig: 1, aged: 1 },
  mono: { paper: ['#ffffff', '#fcfcfc', '#f0f0f0'], fib: ['255,255,255', '0,0,0'], stain: '0,0,0', wood: ['#222222', '#111111', '#000000'], base: '#ffffff', panel: ['#ffffff', '#f2f2f2'], grain: ['255,255,255', '0,0,0'], line: 0.5, dark: '0,0,0', dk: [0, 0], flick: 0, fig: 0.6 },
  eve: { paper: ['#fff8de', '#ffdf9c', '#e2a058'], fib: ['255,246,222', '120,82,40'], stain: '120,80,36', wood: ['#3b2114', '#24130b', '#0e0705'], base: '#170c07', panel: ['#2a170d', '#150b06'], grain: ['96,56,30', '0,0,0'], line: 0.5, dark: '20,10,5', dk: [0.9, 0], flick: 1, fig: 0.6 },
})[(document.getElementById('ch-theme') || {}).dataset?.theme || 'eve'];
const rail = document.getElementById('ch-rail');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const SERIF = '"Noto Serif KR", serif';
const SIL = {}; /* 사용자 웹: 킹 v90 처럼 보유자 실루엣을 한지 뒤에 비춘다(data-artisan.js, 사용자 결정 2026-12-14) */ Object.entries(window.GM_SIL || {}).forEach(([k, u]) => { const im = new Image(); im.src = u; SIL[k] = im; });   /* 한지 뒤에 비치는 장인 실루엣(종목 이름 → 그림) */
const SHADOWS = false;                           /* 한지에 비치던 장인·작품 그림자를 뺀다: 한지와 문살만 남긴다 */
const COLS = 8, ROWS = 9, FOOT = 0.17;          // 살 칸 수, 아래 궁판(나무판) 높이 비율
let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// ---------- 방 안에서 일하는 장인: 촛불을 등진 실루엣 ----------
const MOVE = { '조각장': { k: 'tap', sp: 6.5 }, '소목장': { k: 'push', sp: 2.3 }, '창호장': { k: 'saw', sp: 4.2 }, '단청장': { k: 'paint', sp: 1.3 }, '대고장': { k: 'drum', sp: 4.6 }, '모필장': { k: 'comb', sp: 2.2 }, '하향주': { k: 'stir', sp: 1.7 } };
function figure(g, cx, by, U, t0, mv) {
  const k = mv.k, t = t0 * mv.sp, S = Math.sin(t), C = Math.cos(t);
  const X = (x) => cx + x * U, Y = (y) => by + y * U, W = (w) => { g.lineWidth = w * U; };
  const line = (a, b, c, d, w) => { W(w); g.beginPath(); g.moveTo(X(a), Y(b)); g.lineTo(X(c), Y(d)); g.stroke(); };
  const blob = (x, y, rx, ry, rot) => { g.beginPath(); g.ellipse(X(x), Y(y), rx * U, ry * U, rot || 0, 0, 7); g.fill(); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  // 자세: 몸 기울기, 고개, 두 손 자리
  let lean = 0, bow = 0, L, R, wide = 0.52;
  if (k === 'tap') { bow = 0.1; lean = 0.02; L = [-0.05, -0.2]; R = [0.24, -0.3 - Math.sqrt(Math.abs(S)) * 0.15]; }
  else if (k === 'push') { lean = S * 0.06; bow = 0.05; L = [-0.12 + S * 0.17, -0.17]; R = [0.1 + S * 0.17, -0.17]; }
  else if (k === 'saw') { lean = -0.07 + S * 0.03; bow = 0.06; L = [-0.24, -0.13]; R = [0.16 + S * 0.16, -0.32 - S * 0.07]; }
  else if (k === 'paint') { bow = -0.03; lean = 0.03; L = [-0.24, -0.3]; R = [0.33 + S * 0.08, -0.8 + Math.sin(t * 1.7) * 0.07]; }
  else if (k === 'drum') { L = [-0.27, -0.36 - Math.abs(S) * 0.26]; R = [0.27, -0.36 - Math.abs(C) * 0.26]; bow = Math.abs(S * C) * 0.03; }
  else if (k === 'comb') { bow = 0.03; lean = -0.02; L = [-0.07, -0.5]; R = [0.1 + S * 0.03, -0.58 + S * 0.08]; }
  else { lean = C * 0.05; bow = 0.04; wide = 0.62; L = [C * 0.1 - 0.05, -0.46 + S * 0.03]; R = [C * 0.1 + 0.05, -0.4 + S * 0.03]; }
  // 다리(앉은 자리)와 몸통
  blob(0, -0.08, wide, 0.13);
  if (k === 'push') blob(0.36, -0.2, 0.15, 0.22, 0.2);                          // 한쪽 무릎을 세우고 대패질
  g.beginPath(); g.moveTo(X(-0.34), Y(-0.05)); g.quadraticCurveTo(X(-0.37 + lean * 0.4), Y(-0.5), X(-0.21 + lean), Y(-0.64 + bow * 0.4)); g.quadraticCurveTo(X(lean), Y(-0.73 + bow * 0.4), X(0.21 + lean), Y(-0.64 + bow * 0.4)); g.quadraticCurveTo(X(0.37 + lean * 0.4), Y(-0.5), X(0.34), Y(-0.05)); g.closePath(); g.fill();
  const hx = lean * 1.5 + (k === 'comb' ? -0.03 : 0), hy = -0.82 + bow;
  blob(hx, hy, 0.118, 0.125);
  if (k === 'stir') blob(hx - 0.1, hy + 0.06, 0.06, 0.05);                       // 쪽진 머리
  else if (k === 'drum' || k === 'saw') { line(hx - 0.12, hy - 0.05, hx + 0.12, hy - 0.05, 0.035); line(hx + 0.11, hy - 0.04, hx + 0.19, hy + 0.05, 0.022); }   // 머릿수건
  else blob(hx, hy - 0.145, 0.04, 0.055);                                       // 상투
  const arm = (sx, h, out) => { W(0.115); g.beginPath(); g.moveTo(X(sx + lean), Y(-0.58 + bow * 0.4)); g.quadraticCurveTo(X(sx + lean + out * 0.2), Y((h[1] - 0.58) * 0.5 + 0.04), X(h[0]), Y(h[1])); g.stroke(); };
  arm(-0.24, L, -1); arm(0.24, R, 1);
  // 연장
  if (k === 'tap') { line(L[0], L[1], L[0] + 0.01, L[1] + 0.15, 0.028); line(R[0], R[1], R[0] - 0.2, R[1] + 0.01, 0.03); line(R[0] - 0.21, R[1] - 0.05, R[0] - 0.21, R[1] + 0.06, 0.075); }
  else if (k === 'push') { const m = (L[0] + R[0]) / 2; g.fillRect(X(m - 0.2), Y(-0.15), 0.4 * U, 0.075 * U); line(m + 0.04, -0.15, m - 0.02, -0.24, 0.04); }
  else if (k === 'saw') { const a = 2.72, l = 0.5, ex = R[0] + Math.cos(a) * l, ey = R[1] + Math.sin(a) * l, ox = 0.03, oy = -0.085; line(R[0], R[1], ex, ey, 0.014); line(R[0] + ox, R[1] + oy, ex + ox, ey + oy, 0.026); line(R[0] - ox * 0.4, R[1] - oy * 0.4, R[0] + ox * 1.3, R[1] + oy * 1.3, 0.03); line(ex - ox * 0.4, ey - oy * 0.4, ex + ox * 1.3, ey + oy * 1.3, 0.03); }
  else if (k === 'paint') { line(R[0], R[1], R[0] + 0.07, R[1] - 0.17, 0.022); line(R[0] + 0.07, R[1] - 0.17, R[0] + 0.085, R[1] - 0.215, 0.045); g.beginPath(); g.ellipse(X(L[0] - 0.02), Y(L[1] - 0.03), 0.085 * U, 0.05 * U, 0, 0, 3.15); g.fill(); }
  else if (k === 'drum') { line(L[0], L[1], L[0] + 0.15, L[1] + 0.2, 0.026); blob(L[0] + 0.16, L[1] + 0.21, 0.03, 0.03); line(R[0], R[1], R[0] - 0.15, R[1] + 0.2, 0.026); blob(R[0] - 0.16, R[1] + 0.21, 0.03, 0.03); }
  else if (k === 'comb') { line(L[0], L[1] + 0.05, L[0], L[1] - 0.1, 0.03); g.beginPath(); g.moveTo(X(L[0] - 0.035), Y(L[1] - 0.1)); g.quadraticCurveTo(X(L[0] - 0.05), Y(L[1] - 0.2), X(L[0]), Y(L[1] - 0.28)); g.quadraticCurveTo(X(L[0] + 0.05), Y(L[1] - 0.2), X(L[0] + 0.035), Y(L[1] - 0.1)); g.closePath(); g.fill(); g.fillRect(X(R[0] - 0.07), Y(R[1] - 0.035), 0.1 * U, 0.05 * U); }
  else { line((L[0] + R[0]) / 2, -0.5 + S * 0.03, C * 0.03, 0.03, 0.04); }
  if (k === 'tap' && Math.abs(S) < 0.3) {                                        // 정을 때리는 순간 튀는 불티
    const a = 1 - Math.abs(S) / 0.3, keep = g.fillStyle, n0 = Math.floor(t / 3.1416);
    g.fillStyle = `rgba(255,196,96,${a.toFixed(2)})`;
    for (let n = 0; n < 6; n++) { const an = n * 1.3 + n0 * 2.1, r = 0.03 + 0.1 * (1 - a); g.beginPath(); g.arc(X(L[0] + 0.01 + Math.cos(an) * r), Y(L[1] + 0.15 - Math.abs(Math.sin(an)) * r), 0.008 * U, 0, 7); g.fill(); }
    g.fillStyle = keep;
  }
}

// ---------- 문짝과 그 안쪽 방을 만든다 ----------
rail.innerHTML = HALL.map((p, i) => `
  <div class="ch-bay" data-i="${i}">
    <div class="ch-in">
      <canvas class="ch-fig" aria-hidden="true"></canvas>
      <img src="${p.img}" alt="${p.name} 유형 예시 — ${p.work}">
      <div class="ch-txt">
        <p class="ch-hj" aria-hidden="true">${p.hj}</p>
        <h2>${p.name}</h2>
        <p class="ch-k"></p>
      </div>
      <div class="ch-btns"><button type="button" class="ch-more">자세히 보기</button><button type="button" class="ch-shut">문 닫기</button></div>
    </div>
    <button type="button" class="ch-door" aria-label="${p.name} 방 들여다보기"><canvas></canvas><span class="ch-plate"><b>${p.name}</b><i>${p.hj}</i></span></button>
  </div>`).join('');
const bays = [...rail.querySelectorAll('.ch-bay')].map((el, i) => ({
  el, i, door: el.querySelector('.ch-door'), cv: el.querySelector('.ch-door canvas'), fig: el.querySelector('.ch-fig'), img: el.querySelector('img'),
  holes: [], cells: new Uint8Array(COLS * ROWS), scraps: [], lit: calm.matches ? 1 : 0, ph: rnd() * 6.28, open: false,
}));
bays.forEach((b) => {
  b.g = b.cv.getContext('2d'); b.fg = b.fig.getContext('2d'); b.mv = MOVE[HALL[b.i].name] || MOVE['소목장'];
  b.el.querySelector('.ch-k').textContent = GM.info(b.i).k;
  b.el.querySelector('.ch-more').addEventListener('click', () => GM.openRoom(b.i));
  b.el.querySelector('.ch-shut').addEventListener('click', () => { setOpen(b, false); b.door.focus({ preventScroll: true }); });
  b.door.addEventListener('click', (e) => {
    const q = b.q; if (!q || peekOn || home) return;                              // 첫 전경에서는 문을 못 뚫는다: 아래 버튼으로 방 앞에 가야 뚫린다
    const lp = railXY(e); let x = lp.x * dpr, y = lp.y * dpr;
    if (e.detail === 0 || x < q.px || y < q.py || x > q.px + q.pw || y > q.py + q.ph) { x = q.px + q.cw * 1.5; y = q.py + q.ch * 5.5; }   // 키보드·이름판은 가운데 칸
    const c = Math.min(COLS - 1, Math.floor((x - q.px) / q.cw)), r = Math.min(ROWS - 1, Math.floor((y - q.py) / q.ch)), fresh = !b.cells[r * COLS + c];
    tear(b, c, r, x, y);
    clearTimeout(peekT); peekT = setTimeout(() => approach(b, c, r), 0);   // 뚫리는 걸 잠깐 보고 눈을 갖다 댄다
  });
  b.img.addEventListener('load', () => { b.shadow = null; build(b); });
});
function setOpen(b, on) {
  bays.forEach((o) => { if (o !== b && o.open) setOpen(o, false); });
  b.open = on; b.el.classList.toggle('open', on); b.door.setAttribute('aria-expanded', on); b.door.setAttribute('aria-label', `${HALL[b.i].name} 문 ${on ? '닫기' : '열기'}`);
  hero.classList.toggle('has-open', bays.some((o) => o.open));
  if (on) hero.classList.add('touched');
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !GM.roomOpen()) { const b = bays.find((o) => o.open); if (b) { setOpen(b, false); b.door.focus({ preventScroll: true }); } } });

// ---------- 미리 그려 두는 것: 한지, 살, 그림자 ----------
let dpr = 1;
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
function geom(b) {
  const W = b.cv.width, H = b.cv.height, fr = Math.round(W * 0.042), top = Math.round(fr * 1.1);
  const px = fr, py = top, pw = W - fr * 2, ph = Math.round(H * (1 - FOOT)) - top - Math.round(fr * 0.5);
  return { W, H, fr, px, py, pw, ph, cw: pw / COLS, ch: ph / ROWS, bar: Math.max(3, Math.round(W * 0.011)) };
}
function build(b) {
  const r = { width: b.door.offsetWidth, height: b.door.offsetHeight }; if (!r.width) return;      // 문이 비스듬히 놓여도 문짝 그림의 크기는 정면 크기 그대로
  dpr = Math.min(devicePixelRatio || 1, 1.25);
  b.fig.width = b.cv.width = Math.round(r.width * dpr); b.fig.height = b.cv.height = Math.round(r.height * dpr);
  const q = b.q = geom(b), { W, H } = q;
  // 한지: 뒤에서 불빛을 받아 가운데가 환하다. 닥 섬유가 비친다
  const paper = b.paper = mk(W, H), g = paper.getContext('2d');
  const gr = g.createRadialGradient(W * 0.5, q.py + q.ph * 0.56, 0, W * 0.5, q.py + q.ph * 0.56, q.ph * 0.72);
  gr.addColorStop(0, TH.paper[0]); gr.addColorStop(0.45, TH.paper[1]); gr.addColorStop(1, TH.paper[2]);
  g.fillStyle = gr; g.fillRect(q.px, q.py, q.pw, q.ph);
  seed = 31 + b.i * 7;
  for (let k = 0; k < 420; k++) { g.strokeStyle = `rgba(${rnd() > 0.45 ? TH.fib[0] : TH.fib[1]},${0.04 + rnd() * 0.1})`; g.lineWidth = (0.5 + rnd()) * dpr; g.beginPath(); const x = q.px + rnd() * q.pw, y = q.py + rnd() * q.ph, a = rnd() * 6.28, l = (8 + rnd() * 34) * dpr; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (rnd() - 0.5) * 8, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let k = 0; k < 5; k++) { const x = q.px + rnd() * q.pw, y = q.py + rnd() * q.ph, rr = (30 + rnd() * 70) * dpr, s = g.createRadialGradient(x, y, 0, x, y, rr); s.addColorStop(0, `rgba(${TH.stain},.1)`); s.addColorStop(1, `rgba(${TH.stain},0)`); g.fillStyle = s; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  if (TH.aged) {                                                  // 오래된 문: 덧댄 한지 조각, 위아래로 바랜 자리
    for (let k = 0; k < 3; k++) { const w = q.cw * (0.55 + rnd() * 0.5), h2 = q.ch * (0.7 + rnd() * 0.7), x = q.px + rnd() * (q.pw - w), y = q.py + q.ph * (0.1 + rnd() * 0.78); g.save(); g.translate(x + w / 2, y + h2 / 2); g.rotate((rnd() - 0.5) * 0.16); g.fillStyle = 'rgba(255,242,210,.36)'; g.fillRect(-w / 2, -h2 / 2, w, h2); g.strokeStyle = 'rgba(110,70,30,.24)'; g.lineWidth = dpr; g.strokeRect(-w / 2, -h2 / 2, w, h2); g.restore(); }
    const eg = g.createLinearGradient(0, q.py, 0, q.py + q.ph); eg.addColorStop(0, 'rgba(96,52,18,.3)'); eg.addColorStop(0.2, 'rgba(96,52,18,0)'); eg.addColorStop(0.78, 'rgba(96,52,18,0)'); eg.addColorStop(1, 'rgba(96,52,18,.36)'); g.fillStyle = eg; g.fillRect(q.px, q.py, q.pw, q.ph);
  }
  // 살과 문틀: 정자살. 살마다 한쪽이 밝고 한쪽이 어둡다
  const frame = b.frame = mk(W, H), f = frame.getContext('2d');
  const wood = (x, y, w, h, vert) => { const wg = vert ? f.createLinearGradient(x, 0, x + w, 0) : f.createLinearGradient(0, y, 0, y + h); wg.addColorStop(0, TH.wood[0]); wg.addColorStop(0.35, TH.wood[1]); wg.addColorStop(1, TH.wood[2]); f.fillStyle = wg; f.fillRect(x, y, w, h); };
  f.fillStyle = TH.base; f.fillRect(0, 0, W, H); f.clearRect(q.px, q.py, q.pw, q.ph);
  wood(0, 0, q.px, H, true); wood(W - q.px, 0, q.px, H, true); wood(0, 0, W, q.py, false); wood(0, q.py + q.ph, W, q.fr * 0.5, false);
  // 궁판
  const fy = q.py + q.ph + q.fr * 0.5, fh = H - fy;
  const pg = f.createLinearGradient(0, fy, 0, H); pg.addColorStop(0, TH.panel[0]); pg.addColorStop(1, TH.panel[1]); f.fillStyle = pg; f.fillRect(q.px, fy, q.pw, fh - q.fr * 0.6);
  for (let k = 0; k < 90; k++) { f.fillStyle = `rgba(${rnd() > 0.5 ? TH.grain[0] : TH.grain[1]},${rnd() * 0.12})`; f.fillRect(q.px + rnd() * q.pw, fy + rnd() * fh, (20 + rnd() * 90) * dpr, 1.2 * dpr); }
  wood(0, H - q.fr * 0.6, W, q.fr * 0.6, false);
  f.strokeStyle = `rgba(0,0,0,${TH.line})`; f.lineWidth = (TH.flick ? 2 : 1) * dpr; f.strokeRect(q.px + 6 * dpr, fy + 6 * dpr, q.pw - 12 * dpr, fh - q.fr * 0.6 - 12 * dpr);
  for (let c = 1; c < COLS; c++) wood(Math.round(q.px + c * q.cw - q.bar / 2), q.py, q.bar, q.ph, true);
  for (let r2 = 1; r2 < ROWS; r2++) wood(q.px, Math.round(q.py + r2 * q.ch - q.bar / 2), q.pw, q.bar, false);
  wood(Math.round(W / 2 - q.fr * 0.55), 0, Math.round(q.fr * 1.1), H, true);                 // 두 짝이 만나는 가운데 문선
  f.fillStyle = `rgba(0,0,0,${TH.line * 0.6})`; f.fillRect(q.px, q.py, q.pw, 3 * dpr); f.fillRect(q.px, q.py, 3 * dpr, q.ph);
  if (TH.aged) { f.save(); f.globalCompositeOperation = 'source-atop'; for (let k = 0; k < 220; k++) { f.fillStyle = `rgba(${rnd() > 0.6 ? '214,150,88' : '18,8,2'},${0.05 + rnd() * 0.13})`; f.fillRect(rnd() * W, rnd() * H, (0.6 + rnd() * 1.2) * dpr, (30 + rnd() * 160) * dpr); } f.restore(); }   // 나뭇결
  // 구멍 판과 찢긴 가장자리 판 (구멍은 다시 그린다)
  b.mask = mk(W, H); b.edge = mk(W, H);
  b.holes = []; b.cells.fill(0); b.scraps = [];                 // 크기가 바뀌면 새 한지
  shadowOf(b);
}
// 그림자: 안쪽에 놓인 실물과 같은 자리, 조금 크게, 흐리게
function place(b) {
  const q = b.q, im = b.img; if (!im.naturalWidth) return null;
  const bw = q.pw * 0.6, bh = q.ph * 0.24, k = Math.min(bw / im.naturalWidth, bh / im.naturalHeight);
  const w = im.naturalWidth * k, h = im.naturalHeight * k;
  return { x: q.px + (q.pw - w) / 2, y: q.py + q.ph * 0.93 - h, w, h };
}
function shadowOf(b) {
  const pl = place(b); if (!pl) return;
  const pad = Math.round(40 * dpr), c = mk(Math.round(pl.w) + pad * 2, Math.round(pl.h) + pad * 2), g = c.getContext('2d');
  g.shadowColor = 'rgba(34,18,8,1)'; g.shadowBlur = 5 * dpr; g.shadowOffsetX = 20000;
  g.drawImage(b.img, pad - 20000, pad, pl.w, pl.h);
  const soft = mk(c.width, c.height), s = soft.getContext('2d');
  s.shadowColor = 'rgba(34,18,8,1)'; s.shadowBlur = 30 * dpr; s.shadowOffsetX = 20000; s.drawImage(b.img, pad - 20000, pad, pl.w, pl.h);
  b.shadow = { hard: c, soft, pad, pl };
  const q = b.q; b.seat = { cx: q.px + q.pw / 2, by: pl.y + q.ph * 0.05, U: q.ph * 0.4 };
  // 안쪽 실물도 같은 자리에 놓는다
  const sc = 1 / dpr; Object.assign(b.img.style, { left: pl.x * sc + 'px', top: pl.y * sc + 'px', width: pl.w * sc + 'px', height: pl.h * sc + 'px' });
}

// ---------- 한지 뚫기 ----------
function tear(b, c, r, fx, fy) {
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS || b.cells[r * COLS + c]) return;
  b.cells[r * COLS + c] = 1;
  const q = b.q, x0 = q.px + c * q.cw + q.bar * 0.5, y0 = q.py + r * q.ch + q.bar * 0.5, w = q.cw - q.bar, h = q.ch - q.bar;
  const cx = Math.min(x0 + w * 0.72, Math.max(x0 + w * 0.28, fx)), cy = Math.min(y0 + h * 0.72, Math.max(y0 + h * 0.28, fy));
  const n = 13, pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.283 + (Math.random() - 0.5) * 0.3, dx = Math.cos(a), dy = Math.sin(a);
    const tx = dx > 0 ? (x0 + w - cx) / dx : dx < 0 ? (x0 - cx) / dx : 1e9, ty = dy > 0 ? (y0 + h - cy) / dy : dy < 0 ? (y0 - cy) / dy : 1e9;
    const lim = Math.min(tx, ty), rad = lim * (0.5 + Math.random() * 0.46);      // 칸 밖으로는 찢어지지 않는다
    pts.push([dx * rad, dy * rad]);
  }
  b.holes.push({ cx, cy, pts, t: calm.matches ? 1 : 0, drawn: 0, flap: Math.random() * 6.28 });
  for (let k = 0; k < 4; k++) b.scraps.push({ x: cx + (Math.random() - 0.5) * w * 0.5, y: cy, vx: (Math.random() - 0.5) * 60 * dpr, vy: (-20 - Math.random() * 60) * dpr, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 9, s: (3 + Math.random() * 5) * dpr, life: 1 });
  hero.classList.add('touched');
}
function drawHole(b, h) {
  const k = 1 - Math.pow(1 - h.t, 3); if (k <= h.drawn) return; h.drawn = k;
  const m = b.mask.getContext('2d'), e = b.edge.getContext('2d');
  const shape = (g, s) => { g.beginPath(); h.pts.forEach(([x, y], i) => { const X = h.cx + x * k * s, Y = h.cy + y * k * s; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  // 가장자리: 찢겨 일어난 한지의 흰 속살과 그 아래 그늘
  e.save(); e.globalCompositeOperation = 'source-over'; shape(e, 1.12); e.fillStyle = 'rgba(255,248,230,.95)'; e.fill(); e.strokeStyle = 'rgba(90,56,22,.4)'; e.lineWidth = 1.5 * dpr; e.stroke();
  e.globalCompositeOperation = 'destination-out'; shape(e, 1); e.fill(); e.restore();
  m.fillStyle = '#000'; shape(m, 1); m.fill();
  // 접혀 넘어간 종이 조각 하나
  if (h.t >= 1) { const [x, y] = h.pts[(h.flap * 2 | 0) % h.pts.length], [x2, y2] = h.pts[((h.flap * 2 | 0) + 2) % h.pts.length]; e.fillStyle = 'rgba(246,230,196,.95)'; e.beginPath(); e.moveTo(h.cx + x, h.cy + y); e.lineTo(h.cx + x2, h.cy + y2); e.lineTo(h.cx + (x + x2) * 0.82, h.cy + (y + y2) * 0.82); e.closePath(); e.fill(); e.strokeStyle = 'rgba(90,56,22,.3)'; e.stroke(); }
}
function poke(b, e) {
  if (b.open || !b.q) return;
  const lp = railXY(e), x = lp.x * dpr, y = lp.y * dpr, q = b.q;
  if (x < q.px || y < q.py || x > q.px + q.pw || y > q.py + q.ph) return;
  tear(b, Math.floor((x - q.px) / q.cw), Math.floor((y - q.py) / q.ch), x, y);
}
document.getElementById('ch-reset').addEventListener('click', () => {
  bays.forEach((b) => { b.holes = []; b.cells.fill(0); b.scraps = []; if (b.mask) { b.mask.getContext('2d').clearRect(0, 0, b.q.W, b.q.H); b.edge.getContext('2d').clearRect(0, 0, b.q.W, b.q.H); } if (b.open) setOpen(b, false); });
  hero.classList.remove('touched'); endPeek();
});

// ---------- 구멍으로 들여다보기: 문은 크게, 방은 천천히 다가온다 ----------
const pk = document.getElementById('ch-peek'), scene = document.getElementById('pk-scene'), pkBg = scene.querySelector('.pk-bg'), ui = document.getElementById('pk-ui');
const pkCv = document.getElementById('pk-cv'), pkG = pkCv.getContext('2d'), pkImg = document.getElementById('pk-img');
const pkVid = document.getElementById('pk-vid'), sndBtn = ui.querySelector('.pk-snd');
let peekOn = null, peekT = 0, Z = null, zLast = 0;
// 구멍 너머 이야기: 컷마다 d=길이(초), k=확대, x·y=화면 가운데에 올 곳(장인이 앉은 자리 기준), c=자막
const STORY = {
  _: [{ d: 5, k: 1, x: 0, y: -0.5 }, { d: 4, k: 2.2, x: 0.05, y: -0.28 }, { d: 4, k: 2.4, x: 0, y: 0.08 }, { d: 5, k: 1.05, x: 0, y: -0.5 }],
};
// 유튜브 영상에서 쓰는 구간: [시작초, 끝초]. 건너뛰면 다시 불러오느라 멈추므로 이어진 한 구간을 쓴다
/* 킹 v90 과 같은 구간. 영상은 내려받지 않고 유튜브 공식 플레이어로 그 자리에서 재생한다(소리 꺼짐으로 시작) */
const CLIPS = {
  '조각장': { id: 'soJGNikn22Q', cuts: [[168.3, 185.7]] },              // 완성작 → 들여다보는 얼굴 → 정으로 새기는 손 (약 18초)
  '소목장': { id: 'FnmPqAT3SD4', cuts: [[96.3, 110.5]], k: 1.24 },      // 끌질·톱질하는 손과 얼굴 (한국학중앙연구원 '대구 동구의 장인')
  '창호장': { id: 'FnmPqAT3SD4', cuts: [[366.4, 379.7]], k: 1.24 },     // 문살을 짜 맞추는 손 (같은 영상)
  '단청장': { id: 'EWxrpTHRFnk', cuts: [[146.3, 166.3]], k: 1.2 },      // 엎드려 붓으로 문양을 칠하는 장면 (KBS 대구 '문화공감' 전연호 단청장)
  '대고장': { id: '_FX8g0XEiLI', cuts: [[440, 460]], k: 1.02 },         // 북통 쪽나무를 다듬는 손 (대구무형유산전수교육관 2021 대고장 실연)
  '모필장': { id: 'FxSGVAxha-k', cuts: [[1447, 1467]], k: 1.25 },       // 털을 고르고 빗는 손 (모필장 이인훈 제작 영상)
  '하향주': { id: '9cAnnRYMl9w', cuts: [[1172, 1192]], k: 1.02 },       // 누룩 반죽을 두 손으로 눌러 빚는 장면 (대구무형유산전수교육관 2021 하향주 실연)
};
const ytw = document.getElementById('pk-ytw'), ytCover = ytw.querySelector('.pk-ytc');
// 종목마다 플레이어를 두고 첫 화면에서 미리 불러 둔다. 유튜브는 재생·탐색 명령을 받으면 화면 가운데에 재생 버튼을 몇 초 띄우는데(안쪽이라 지울 수 없다),
// 그 동안은 보여 주지 않는다: 방 앞에 서면 미리 돌려 두고(ytWarm), 구간이 끝나기 전에 둘째 플레이어를 처음 자리에서 돌려 두었다가 버튼이 사라진 뒤 넘겨받는다
const PL = {}, PL2 = {}, HIDE = 4500;
let ytReady = false, ytI = 0, ytClip = null, ytApi = null, ytDip = 0, ytKick = 0, ytName = '', ytV = null, ytO = null, warmName = '', warmAt = 0;
const ytBad = (name) => !!(PL[name] && PL[name].bad);
function ytLoad() {
  return ytApi || (ytApi = new Promise((res) => {
    if (window.YT && window.YT.Player) return res();
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  }));
}
function ytMake(name, second) {
  const S = second ? PL2 : PL; if (S[name]) return S[name];
  const clip = CLIPS[name], wrap = document.createElement('div'), el = document.createElement('div'), o = S[name] = { ready: false, state: -1, bad: false, wrap, want: false, cmd: 0, since: 0 };
  wrap.className = 'pk-ytp'; wrap.appendChild(el); ytw.insertBefore(wrap, ytCover);
  o.go = () => { o.cmd = performance.now(); o.p.mute(); o.p.seekTo(clip.cuts[0][0], true); o.p.playVideo(); };          // 처음 자리에서 재생. cmd = 명령을 내린 때
  o.p = new YT.Player(el, { videoId: clip.id, width: '100%', height: '100%',
    playerVars: { autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, modestbranding: 1, start: Math.floor(clip.cuts[0][0]) },
    events: {
      onReady: () => { o.ready = true; o.p.mute(); if (o.want) o.go(); else o.p.playVideo(); },
      onStateChange: (e) => {
        if (e.data === 1 && o.state !== 1) o.since = performance.now();                               // v83: 재생이 '실제로' 시작된 때. 유튜브 재생 표시는 명령 때가 아니라 이때 뜬다
        o.state = e.data;
        if (e.data === 1 && !o.want) { o.p.pauseVideo(); o.p.seekTo(clip.cuts[0][0], true); }      // 쓰이지 않는 플레이어는 불러 두기만 하고 시작 자리에 멈춰 둔다
        else if (e.data === 1 && o === ytV && peekOn) hero.classList.add('has-yt');
      },
      onError: () => { o.bad = true; if (!second && ytName === name) { ytClip = null; hero.classList.remove('has-yt', 'yt-craft'); ytw.style.opacity = 0; } },   // 재생이 막히면 그림자 장인으로
    } });
  return o;
}
const ytLive = (o) => { try { return o.p.getPlayerState(); } catch (e) { return -1; } };
const ytClean = (o, now) => o.state === 1 && ytLive(o) === 1 && now - o.cmd > HIDE && now - o.since > HIDE;   // 재생 표시가 확실히 사라진 뒤인가
// v84: 기다림을 없앤다. 지금 문과 양옆 문의 영상을 늘 보이지 않는 곳에서 돌려 두고(재생 표시는 이미 지나간 상태),
// 지금 문은 플레이어 둘을 번갈아 돌려서 언제 들어가도 '표시가 사라진 지 오래된' 쪽이 하나는 있게 한다
const LEAD = {};                                                                     // 방마다 지금 앞서 도는 플레이어
let warmSet = [];
function ytWarm(name) {
  name = name && CLIPS[name] && !ytBad(name) ? name : '';
  const i = name ? HALL.findIndex((p) => p.name === name) : 0;
  const set = [i, i + 1, i - 1].filter((k) => k >= 0 && k < HALL.length).map((k) => HALL[k].name).filter((n) => CLIPS[n] && !ytBad(n));
  warmName = name; warmSet = set;
  ytLoad().then(() => {
    if (warmSet !== set) return;
    Object.keys(PL).forEach((n) => { if (set.includes(n) || (peekOn && ytName === n)) return; [PL[n], PL2[n]].forEach((o) => { if (o && o.want) { o.want = false; if (o.ready) o.p.pauseVideo(); } }); });
    set.forEach((n) => { const o = LEAD[n] || (LEAD[n] = ytMake(n)); if (!o.want) { o.want = true; if (o.ready) o.go(); } });
  });
}
function warmTick(now) {                                                             // 미리 도는 영상도 구간 안에서만 돈다
  if (now - warmAt < 400) return; warmAt = now;
  warmSet.forEach((n) => {
    if (peekOn && ytName === n) return;                                               // 보고 있는 방은 ytTick 이 맡는다
    const A = LEAD[n]; if (!A || !A.ready) return;
    if (!A.want) { A.want = true; A.go(); return; }
    if (now - A.cmd < 1500) return;
    if (A.state !== 1 && A.state !== 3) { A.go(); return; }
    const c = CLIPS[n].cuts[0], t = A.p.getCurrentTime(), end = t >= c[1] - 0.4 || t < c[0] - 1.5, B = A === PL[n] ? PL2[n] : PL[n];
    if (n === warmName) {                                                             // 지금 문: 둘을 번갈아
      const B2 = B || ytMake(n, true);
      if (B2.ready && !B2.bad) {
        if (!B2.want && (t >= c[1] - 7 || end)) { B2.want = true; B2.go(); }
        if (end && B2.want && ytClean(B2, now)) { A.want = false; A.p.pauseVideo(); LEAD[n] = B2; }
        return;
      }
    } else if (B && B.want) { B.want = false; if (B.ready) B.p.pauseVideo(); }          // 옆 문은 하나만 돌린다
    if (end) A.go();
  });
}
function startYt(b, name, hf, D) {
  const clip = CLIPS[name]; hero.classList.remove('has-yt', 'yt-craft'); ytClip = null; ytName = ''; ytV = ytO = null; ytReady = false; ytw.style.opacity = 0; ytCover.style.opacity = 1;
  Object.values(PL).concat(Object.values(PL2)).forEach((o) => o.wrap.classList.remove('on'));
  if (!clip || ytBad(name)) return;
  const R = hero.getBoundingClientRect(), k = clip.k || 1.13, vh = Math.max(R.height, R.width * 9 / 16) * k, vw = vh * 16 / 9;   // 화면을 가득 덮고, 원본 아래쪽 자막 줄은 화면 밖으로 밀어낸다
  Object.assign(ytw.style, { left: (R.width - vw) / 2 + 'px', top: R.height * 1.005 - vh * (1 / k - 0.01) + 'px', width: vw + 'px', height: vh + 'px' });
  ytClip = clip; ytName = name; ytI = 0; ytDip = performance.now(); hero.classList.add('yt-craft');
  ytLoad().then(() => {
    if (peekOn !== b || ytName !== name) return;
    const A = LEAD[name] || ytMake(name), B = A === PL[name] ? ytMake(name, true) : PL[name], n0 = performance.now(), c = clip.cuts[0];
    const ok = (p) => { if (!p.ready || !p.want || !ytClean(p, n0)) return false; const t = p.p.getCurrentTime(); return t >= c[0] - 1.5 && t < c[1] - 1.5; };   // 표시가 이미 사라졌고 구간이 넉넉히 남은 쪽
    const o = ok(A) ? A : ok(B) ? B : A; ytV = o; ytO = o === A ? B : A; LEAD[name] = o; o.wrap.classList.add('on'); o.want = true; ytReady = true;
    if (o.ready && o.state !== 1 && o.state !== 3) o.go();      // 미리 돌고 있지 않았다면 지금 건다(준비 전이면 onReady 에서 건다)
    if (o.state === 1) hero.classList.add('has-yt');
  });
}
function ytTick() {
  if (!Z || !ytClip || !ytReady || !ytV || !ytV.ready) return;
  const now = performance.now(), c = ytClip.cuts[0], V = ytV, O = ytO, t = V.p.getCurrentTime();
  if (V.state !== 1 && V.state !== 3 && now - ytKick > 700 && now - V.cmd > 700) { ytKick = now; V.cmd = now; V.p.playVideo(); }   // 멈춰 있으면 다시 재생
  if (!hero.classList.contains('has-yt')) return;
  if (O && O.ready && !O.bad) {
    if (!O.want && t >= c[1] - HIDE / 1000 - 2.5) { O.want = true; O.go(); }                    // 끝나기 전에 둘째를 처음 자리에서 돌려 둔다
    if (O.want && ytClean(O, now) && (t >= c[1] - 0.05 || t < c[0] - 1.5)) {  // 버튼이 사라진 둘째에게 넘긴다
      O.wrap.classList.add('on'); V.wrap.classList.remove('on'); V.want = false; V.p.mute(); V.p.pauseVideo();
      if (!pkVid.muted) O.p.unMute(); ytV = O; ytO = V; LEAD[ytName] = O; ytDip = now; ytCover.style.opacity = 1; return;
    }
  } else if ((t >= c[1] || t < c[0] - 1.5) && now - V.cmd > 1500) { V.go(); ytDip = now; ytCover.style.opacity = 1; return; }   // 둘째를 못 쓰면 되감아 다시(가려 둔 채로)
  if (t >= c[1] - 0.05 || t < c[0] - 1.5) { ytCover.style.opacity = 1; return; }                // 넘겨받을 쪽이 아직 준비되지 않았으면 가린 채로 기다린다
  ytw.style.opacity = Math.min(1, Math.max(0, (zE() - 0.12) / 0.4)).toFixed(3);              // 다가가는 동안 영상이 드러난다
  const f = V.state === 1 && ytLive(V) === 1 ? Math.min(1, (now - ytDip - 120) / 400, (now - V.cmd - HIDE) / 400, (now - V.since - HIDE) / 400, (c[1] - t) / 0.5) : 0;        // 버튼이 떠 있는 동안과 구간의 처음·끝은 가린다
  ytCover.style.opacity = (1 - Math.max(0, f)).toFixed(3);
}
function stopYt() {
  hero.classList.remove('has-yt', 'yt-craft'); const n = ytName; ytClip = null; ytName = ''; ytw.style.opacity = 0;
  [PL[n], PL2[n]].forEach((o) => { if (!o) return; o.wrap.classList.remove('on'); if (o.ready) o.p.mute(); });      // v84: 멈추지 않고 소리만 끈 채 계속 돌린다(다시 들어가도 바로 보인다)
  ytV = ytO = null; ytReady = false;
  setTimeout(() => { if (!peekOn) ytWarm(home ? '' : HALL[cur].name); }, 60);               // 문 앞으로 물러나면 다시 미리 돌려 둔다
}
// 첫 화면이 뜨면 일곱 종목 영상을 차례로 미리 불러 둔다
/* 영상 플레이어 일곱 개는 첫 화면을 처음 만지거나(마우스를 올리거나 누름) 종목 탭을 누를 때 불러 둔다.
   페이지를 열자마자 모두 받으면 휴대폰에서 첫 화면이 느려진다 */
let ytPre = false;
const ytPreload = () => { if (ytPre) return; ytPre = true; ytLoad().then(() => { Object.keys(CLIPS).forEach((name, i) => setTimeout(() => ytMake(name), i * 600)); ytWarm(home ? '' : HALL[cur].name); }); };
['pointerenter', 'pointerdown', 'focusin'].forEach((t) => hero.addEventListener(t, ytPreload, { once: true, passive: true }));
const capEl = ui.querySelector('.pk-cap'), byEl = ui.querySelector('.pk-credit'), caps = ui.querySelector('.pk-caps');
function storyTick(dt) {
  const shots = STORY[HALL[Z.b.i].name] || STORY._, st = Z.st || (Z.st = { t: 0, i: -1, loop: 0 }), total = shots.reduce((a, o) => a + o.d, 0);
  st.t += dt; if (st.t > total + 3) { st.t = 0; st.loop++; }
  const tt = Math.min(st.t, total - 0.001), last = shots.length - 1; let acc = 0, i = 0;
  while (tt >= acc + shots[i].d) acc += shots[i++].d;
  const o = shots[i], u = tt - acc, held = i === last ? 9 : 0;                     // 마지막 컷은 어두워지지 않고 머문다
  if (i !== st.i) { st.i = i; capEl.textContent = o.c || ''; byEl.textContent = o.by || ''; }
  const Sx = Z.Sf * o.k * (1 + 0.05 * u / o.d), px = Z.hf.x - o.x * Z.U0 * Sx, py = Z.hf.y - o.y * Z.U0 * Sx;   // 컷 안에서도 아주 천천히 다가간다
  scene.style.transform = `translate(${px - Z.s0.x}px, ${py - Z.s0.y}px) scale(${Sx})`;
  scene.style.opacity = Math.max(0, Math.min(1, i === 0 && !st.loop ? 1 : u / 0.35, (o.d - u) / 0.25 + held)).toFixed(3);   // 컷 사이는 짧게 암전
  caps.style.opacity = Math.max(0, Math.min(1, (u - 0.25) / 0.5, (o.d - u) / 0.3 + held)).toFixed(3);
}
function storyOff() { scene.style.opacity = ''; caps.style.opacity = 0; capEl.textContent = byEl.textContent = ''; if (Z) Z.st = null; }
const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const AP_T = 1.3, AP_K = 2.6, ZM_T = 2.5;                                             // 다가서는 시간 · 가속 지수 · 빨려드는 시간
const easeIn = (p) => (Z ? Z.S : 1) * p * (1 - p) * (1 - p) + p * p * (3 - 2 * p),   // 다가서던 속도로 출발해 끝에서 천천히 멎는 곡선
      zE = () => (Z.dir > 0 ? easeIn(Z.p) : ease(Z.p));   // 들어갈 때는 다가서던 속도를 그대로 이어받아 멈추지 않고 들어간다
function peek(b, c, r) {
  const q = b.q, st = b.seat, pl = b.shadow && b.shadow.pl; GM.pkWhy = [!!peekOn, !!q, !!st, !!pl, b.holes.length, c, r]; if (peekOn || !q || !st || !pl) return;
  const x0 = q.px + c * q.cw, y0 = q.py + r * q.ch, h = b.holes.find((o) => o.cx >= x0 && o.cx < x0 + q.cw && o.cy >= y0 && o.cy < y0 + q.ch); if (!h) return;
  const p = HALL[b.i], inf = GM.info(b.i), hr = hero.getBoundingClientRect(), dr = b.cv.getBoundingClientRect(), rr = rail.getBoundingClientRect();
  const rad = h.pts.reduce((a, [x, y]) => a + Math.hypot(x, y), 0) / h.pts.length / dpr, W = hr.width, H = hr.height, narrow = W < 760;
  const full = !!CLIPS[p.name] && !ytBad(p.name), AX = full ? W / H : 1.6;                       // 영상이 있으면 구멍이 화면 전체를 삼킨다
  const D = full ? H * 1.6 : narrow ? Math.min(W * 0.94 / AX, H * 0.4) : Math.min(H * 0.7, W * 0.6 / AX), hf = full ? { x: W * 0.5, y: H * 0.5 } : narrow ? { x: W * 0.5, y: H * 0.3 } : { x: W * 0.31, y: H * 0.5 };
  const bx = dr.left - hr.left, by = dr.top - hr.top, U0 = st.U / dpr, sx = st.cx / dpr, sy = st.by / dpr, Ub = D * 0.56;
  Z = { b, w: W, h: H, U0, ax: AX, p: calm.matches ? 1 : 0, dir: 1, h0: { x: bx + h.cx / dpr, y: by + h.cy / dpr }, hf, Sdf: D / (rad * 2), s0: { x: bx + sx, y: by + sy }, sf: { x: hf.x, y: hf.y + Ub * 0.5 }, Sf: Ub / U0 };
  { // 다가서던 끝 속도(문이 커지는 빠르기)를 재서, 구멍이 커지는 첫 속도를 거기에 맞춘다 — 두 동작의 이음매에서 속도가 튀지 않는다
    const fp = frontOf(cur), dist = zRef ? Math.hypot(zRef.x - fp.x, zRef.y - fp.y, zRef.z - fp.z) : 2.4, v = 0.78 * (AP_K / AP_T) * dist / DF, total = Math.log(Z.Sdf) + 0.5 * Math.log(Z.ax);
    Z.S = calm.matches ? 1 : Math.max(0.25, Math.min(1.4, v * ZM_T / Math.max(1, total))); GM.pkRate = [+v.toFixed(2), +total.toFixed(2), +Z.S.toFixed(2)];
  }
  // 방 장면은 문 안쪽 방과 똑같이 놓고 시작한다 — 그래서 바뀌는 순간이 보이지 않는다
  Object.assign(scene.style, { left: bx + 'px', top: by + 'px', width: dr.width + 'px', height: dr.height + 'px', transformOrigin: `${sx}px ${sy}px` });
  pkBg.style.background = `radial-gradient(${dr.width * 0.9}px ${dr.height * 0.6}px at ${dr.width * 3.5}px ${dr.height * 2.66}px, #f8dca0, #c98a48 46%, #4a2612 78%, #1c0e07)`;
  const fw = 1.8 * U0, fh = 1.6 * U0, d = Math.min((devicePixelRatio || 1) * Z.Sf * 1.6, 3000 / fw);   // 가까운 컷에서도 덜 뭉개지게
  pkCv.width = Math.round(fw * d); pkCv.height = Math.round(fh * d);
  Object.assign(pkCv.style, { left: sx - 0.9 * U0 + 'px', top: sy - 1.35 * U0 + 'px', width: fw + 'px', height: fh + 'px' });
  Z.fig = { cx: 0.9 * U0 * d, by: 1.35 * U0 * d, U: U0 * d };
  pkImg.src = p.img; pkImg.alt = `${p.name} 유형 예시 — ${p.work}`;
  Object.assign(pkImg.style, { left: pl.x / dpr + 'px', top: pl.y / dpr + 'px', width: pl.w / dpr + 'px', height: pl.h / dpr + 'px' });
  ui.style.setProperty('--cx', hf.x + 'px'); ui.style.setProperty('--cy', hf.y + D * 0.3 + 'px'); ui.style.setProperty('--cw', D * 0.94 + 'px'); storyOff();
  // 영상은 다 다가갔을 때 구멍 한가운데를 채우는 자리에 둔다
  const vh = 1.1 * D / Z.Sf, vw = vh * 16 / 9;                 // 가로 영상 기준: 위아래는 다 보이고 양옆만 구멍에 가려진다
  Object.assign(pkVid.style, { left: sx - vw / 2 + 'px', top: sy - 0.5 * U0 - vh / 2 + 'px', width: vw + 'px', height: vh + 'px' });
  startVid(b, p.name); startYt(b, p.name, hf, D);
  const wk = ui.querySelector('.pk-work'); wk.querySelector('img').src = p.img; wk.querySelector('img').alt = `${p.name} 유형 예시 — ${p.work}`; wk.querySelector('figcaption').textContent = p.work;
  ui.querySelector('.pk-hj').textContent = p.hj; ui.querySelector('h2').textContent = p.name; ui.querySelector('.pk-k').textContent = inf.k; ui.querySelector('.pk-desc').textContent = inf.desc;
  rail.style.transformOrigin = `${Z.h0.x - (rr.left - hr.left)}px ${Z.h0.y - (rr.top - hr.top)}px`; stage.style.transformOrigin = `${Z.h0.x}px ${Z.h0.y}px`;
  peekOn = b; zLast = 0; b.el.classList.add('pk-on'); hero.classList.add('peeking', 'touched'); ui.setAttribute('aria-hidden', 'false');
  applyZoom(); drawPeek(performance.now());
  if (Z.p === 1) ui.querySelector('.pk-back').focus({ preventScroll: true });
}
function setSnd(on) { if (ytV && ytV.ready) { if (on && hero.classList.contains('has-yt')) ytV.p.unMute(); else ytV.p.mute(); } pkVid.muted = !on; sndBtn.textContent = on ? '소리 끄기' : '소리 켜기'; sndBtn.setAttribute('aria-pressed', on); }
function startVid(b, name) {
  hero.classList.remove('has-vid'); setSnd(false);
  return;   /* 사용자 웹: 영상 파일 없음 */
  pkVid.onplaying = () => { if (peekOn === b) hero.classList.add('has-vid'); };
  pkVid.onerror = () => { b.noVid = true; };                                   // 영상 파일이 없는 종목은 그림자 장인 그대로
  pkVid.src = `영상/${encodeURIComponent(name)}.mp4`;
  const pr = pkVid.play(); if (pr) pr.catch(() => {});
}
function stopVid() { pkVid.onplaying = pkVid.onerror = null; pkVid.pause(); pkVid.removeAttribute('src'); pkVid.load(); hero.classList.remove('has-vid'); }
sndBtn.addEventListener('click', () => setSnd(pkVid.muted));
function applyZoom() {
  const e = zE(), Sd = Math.exp(e * Math.log(Z.Sdf)), Ss = Math.exp(e * Math.log(Z.Sf));
  rail.style.transform = `translate(${(Z.hf.x - Z.h0.x) * e}px, ${(Z.hf.y - Z.h0.y) * e}px) scale(${Sd * (1 + (Z.ax - 1) * e)}, ${Sd})`;
  rail.style.filter = e > 0.01 ? `brightness(${(1 - 0.5 * e).toFixed(3)}) blur(${(e * 1.1).toFixed(2)}px)` : '';      // 눈앞의 한지는 어둡고 흐리다
  stage.style.transform = rail.style.transform; stage.style.filter = rail.style.filter;
  scene.style.transform = `translate(${(Z.sf.x - Z.s0.x) * e}px, ${(Z.sf.y - Z.s0.y) * e}px) scale(${Ss})`;
  scene.style.setProperty('--ve', Math.min(1, Math.max(0, (e - 0.12) / 0.4)).toFixed(3));           // 다가갈수록 그림자가 실제 영상으로 바뀐다
  hero.style.setProperty('--pe', e.toFixed(3)); hero.style.setProperty('--te', Math.max(0, (e - 0.72) / 0.28).toFixed(3));
}
function zoomTick(now) {
  if (!Z) return;
  const dt = zLast ? Math.max(0, Math.min(0.1, (now - zLast) / 1000)) : 0; zLast = now;
  ytTick();
  if (Z.dir > 0 && Z.p < 1) { Z.p = Math.min(1, Z.p + dt / ZM_T); applyZoom(); if (Z.p === 1) ui.querySelector('.pk-back').focus({ preventScroll: true }); }
  else if (Z.dir > 0 && !hero.classList.contains('has-vid') && !hero.classList.contains('has-yt')) storyTick(dt);
  else if (Z.dir < 0) { Z.p = Math.max(0, Z.p - dt / 1.1); applyZoom(); if (Z.p === 0) endPeek(); }
}
function endPeek() {
  const b = peekOn; if (!b) return;
  clearTimeout(peekT); stopVid(); stopYt(); storyOff(); b.el.classList.remove('pk-on'); hero.classList.remove('peeking'); ui.setAttribute('aria-hidden', 'true');
  rail.style.transform = ''; rail.style.filter = ''; stage.style.transform = ''; stage.style.filter = ''; hero.style.setProperty('--pe', 0); hero.style.setProperty('--te', 0);
  peekOn = null; Z = null; b.door.focus({ preventScroll: true }); retreat();      // 눈을 떼면 복도에 선 자리로 물러난다
}
function unpeek() { if (!Z) return; if (calm.matches) return endPeek(); storyOff(); if (Z.dir > 0 && Z.p < 1) { const e0 = easeIn(Z.p); let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (ease(m) < e0) lo = m; else hi = m; } Z.p = lo; } Z.dir = -1; b_focusOut(); }
function b_focusOut() { if (ui.contains(document.activeElement)) document.activeElement.blur(); }
const pkSize = () => { if (!Z) return; const r = hero.getBoundingClientRect(); if (Math.abs(r.width - Z.w) > 24 || Math.abs(r.height - Z.h) > 24) endPeek(); };                  // 창 크기가 바뀌면 문 앞으로 돌아온다
ui.querySelector('.pk-back').addEventListener('click', unpeek);
ui.querySelector('.pk-more').addEventListener('click', () => { if (!peekOn) return; const i = peekOn.i; endPeek(); GM.openRoom(i); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && peekOn && !GM.roomOpen()) unpeek(); });
function drawPeek(now) {
  const f = Z && Z.fig; if (!f) return;
  pkG.clearRect(0, 0, pkCv.width, pkCv.height); pkG.fillStyle = pkG.strokeStyle = '#1e0f07';
  figure(pkG, f.cx, f.by, f.U, calm.matches ? 1 : now / 1000 + peekOn.ph, peekOn.mv);
}

// ---------- 그리기: 촛불에 일렁이는 그림자 ----------
let t0 = performance.now(), last = t0, visible = true, raf = 0, prevDraw = 0;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 }).observe(hero);
function draw(b, now, dt) {
  const q = b.q, g = b.g; if (!q || !b.paper) return;
  const want = now - t0 > 250 + b.i * 170 ? 1 : 0; b.lit += (want - b.lit) * Math.min(1, dt * 2.4);
  const fl = calm.matches || !TH.flick ? 0 : Math.sin(now * 0.0031 + b.ph) * 0.5 + Math.sin(now * 0.0077 + b.ph * 2) * 0.3 + Math.sin(now * 0.013 + b.ph) * 0.2;   // 촛불 깜박임
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, q.W, q.H);
  g.drawImage(b.paper, 0, 0);
  const s = b.shadow;
  if (s && SHADOWS) {
    const f = b.fg, st = b.seat, tt = calm.matches ? 1 : now / 1000 + b.ph;
    f.clearRect(0, 0, q.W, q.H); f.fillStyle = f.strokeStyle = '#1e0f07'; figure(f, st.cx, st.by, st.U, tt, b.mv);
    g.save(); g.beginPath(); g.rect(q.px, q.py, q.pw, q.ph); g.clip();
    g.globalAlpha = 0.5 * b.lit; g.shadowColor = 'rgba(34,18,8,1)'; g.shadowBlur = 8 * dpr; g.shadowOffsetX = 20000;
    const fw = q.W * 1.06, fh = q.H * 1.06; g.drawImage(b.fig, -20000 - (fw - q.W) / 2 + fl * 3 * dpr, -(fh - q.H) * 0.62, fw, fh);
    g.restore(); g.globalAlpha = 1;
    const sw = fl * 2.2 * dpr, sc = 1.07 + fl * 0.012, w = s.hard.width * sc, h = s.hard.height * sc;
    const x = s.pl.x - s.pad + (s.hard.width - w) / 2 + sw, y = s.pl.y - s.pad + (s.hard.height - h) * 0.9 - 4 * dpr;
    g.save(); g.beginPath(); g.rect(q.px, q.py, q.pw, q.ph); g.clip();
    g.globalAlpha = 0.34 * b.lit * TH.fig; g.drawImage(s.soft, x - sw * 2, y, w, h);
    g.globalAlpha = (0.6 + fl * 0.05) * b.lit * TH.fig; g.drawImage(s.hard, x, y, w, h);
    g.restore(); g.globalAlpha = 1;
  }
  // 한지 뒤의 장인(v80): 받은 실루엣 그림을 그대로 비춘다. 문마다 그 방의 장인이 늘 보인다
  const sil = SIL[HALL[b.i].name];
  if (sil && sil.complete && sil.naturalWidth) {
    const k = Math.min(q.pw * 0.9 / sil.naturalWidth, q.ph * 0.8 / sil.naturalHeight), w = sil.naturalWidth * k, h2 = sil.naturalHeight * k;
    g.save(); g.beginPath(); g.rect(q.px, q.py, q.pw, q.ph); g.clip();
    // v81: 가만한 그림에 숨을 넣는다. 바닥은 붙박이고 위로 갈수록 조금 더 흔들린다(숨 + 일하는 몸의 미세한 기울임). 촛불처럼 그림자 크기와 짙기도 아주 조금 일렁인다
    const x0 = q.px + (q.pw - w) / 2, yB = q.py + q.ph - q.ph * 0.035, tt = calm.matches ? 0 : now / 1000 + b.ph, live = calm.matches ? 0 : 1;
    const breath = Math.sin(tt * 1.75) * 0.006 * live, sway = (Math.sin(tt * 0.9) * 0.6 + Math.sin(tt * 2.3 + 1.3) * 0.4) * w * 0.007 * live, N = 28, sh = sil.naturalHeight / N;
    const cand = calm.matches ? 0 : Math.sin(now * 0.0031 + b.ph) * 0.5 + Math.sin(now * 0.0077 + b.ph * 2) * 0.3 + Math.sin(now * 0.013 + b.ph) * 0.2;
    g.globalAlpha = b.lit * 0.7 * (0.96 + cand * 0.04);   // v82: 조금 더 연하게(그림은 더 흐린 판을 쓴다)
    for (let n = 0; n < N; n++) {
      const u = 1 - (n + 0.5) / N, dh = h2 * (1 + breath) / N, dy = yB - (N - n) * dh, dx = sway * Math.pow(u, 1.6) + cand * w * 0.0025 * u;
      g.drawImage(sil, 0, n * sh, sil.naturalWidth, sh, x0 + dx, dy, w, dh + 0.6);
    }
    g.restore(); g.globalAlpha = 1;
  }
  // 불이 켜지기 전에는 어둡다 + 깜박임
  const dark = (1 - b.lit) * TH.dk[0] + (TH.dk[1] + 0.04 * TH.flick - fl * 0.05) * b.lit;
  g.fillStyle = `rgba(${TH.dark},${Math.max(0, dark).toFixed(3)})`; g.fillRect(q.px, q.py, q.pw, q.ph);
  b.holes.forEach((h) => { if (h.t < 1) h.t = Math.min(1, h.t + dt * 4.5); drawHole(b, h); });
  g.globalCompositeOperation = 'destination-out'; g.drawImage(b.mask, 0, 0);
  g.globalCompositeOperation = 'source-over'; g.drawImage(b.edge, 0, 0); g.drawImage(b.frame, 0, 0);
  // 떨어지는 종이 부스러기
  if (b.scraps.length) {
    b.scraps = b.scraps.filter((p) => p.life > 0);
    b.scraps.forEach((p) => { p.life -= dt * 1.1; p.vy += 520 * dpr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = Math.max(0, p.life); g.fillStyle = '#f6e6c4'; g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); g.restore(); });
  }
}
function frame(now) { raf = requestAnimationFrame(frame); step(now); g3Frame(now); }
function step(now) {
  now = now ?? performance.now();
  zoomTick(now);
  if (!visible || GM.roomOpen() || now - prevDraw < 30) return;
  const dt = Math.min(0.06, (now - last) / 1000); last = now; prevDraw = now;
  bays.forEach((b) => draw(b, now, dt));
  if (peekOn) drawPeek(now);
}

// ---------- 3D: 회랑 — 빈 공간을 사이에 두고 마주 선 층층 복도. 문은 오른쪽 벽에 비스듬히 보이고, 복도를 따라 다음 방으로 미끄러져 간다 ----------
const stage = document.getElementById('g3d'), nav = document.getElementById('g3-nav');
const R3 = new THREE.WebGLRenderer({ canvas: stage, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
R3.toneMapping = THREE.NoToneMapping;
const S3 = new THREE.Scene(); S3.background = new THREE.Color(0xffffff); S3.fog = new THREE.FogExp2(0xffffff, 0.0085);
const cam = new THREE.PerspectiveCamera(70, 1, 0.1, 260); cam.rotation.order = 'YXZ';
// 방 일곱 칸의 문: c = 문 아래 가운데(three 좌표), n = 문이 바라보는 쪽(x,z), rest = 그 방을 고르면 서는 자리. 블렌더(madang55.py)의 배치와 같다
const DOOR = { y0: 0.12, y1: 2.9, hw: 1.45 }, DF = 3.2;
const ROOMS = [
  { c: [9.6, 0, -8.0], n: [-1, 0], dT: 5.2, rest: { x: 0, y: 2.7, z: 1.7, yaw: 0, pitch: -0.1 } },      // 조각장: 기준층 오른쪽 가까운 행각 (첫 화면)
  { c: [-9.6, 0, -8.0], n: [1, 0], dT: 5.2, rest: { x: -3.0, y: 2.4, z: -1.0, yaw: 0.45, pitch: -0.13 } },     // 소목장: 기준층 왼쪽 맞은편 칸
  { c: [0, -2.8, -16.0], n: [0, 1], dT: 5.0, so: 1.32, rest: { x: 2.6, y: -0.6, z: -10.0, yaw: 0.2, pitch: -0.12 } },     // 창호장: 첫 번째 아래 마당 안쪽
  { c: [-9.6, 0, -17.6], n: [1, 0], dT: 5.2, rest: { x: -3.0, y: 2.4, z: -11.5, yaw: 0.5, pitch: -0.13 } },    // 단청장: 기준층 왼쪽 뒤편
  { c: [4.3, -2.8, -12.9], n: [-1, 0], dT: 5.0, so: 0.82, rest: { x: -1.5, y: -0.6, z: -12.2, yaw: -1.3, pitch: -0.12 } },  // 대고장: 첫 번째 마당 오른쪽
  { c: [-4.3, -6.0, -8.5], n: [1, 0], dT: 5.0, so: 0.82, rest: { x: 1.2, y: -3.8, z: -7.6, yaw: 1.3, pitch: -0.12 } },   // 모필장: 두 번째 마당 왼쪽
  { c: [0, -9.2, -4.2], n: [0, 1], dT: 3.4, rest: { x: 2.4, y: -7.0, z: -0.5, yaw: 0.3, pitch: -0.1 } },        // 하향주: 세 번째 마당 안쪽
];
ROOMS.forEach((R) => { R.yawF = Math.atan2(R.n[0], R.n[1]); R.r = [R.n[1], -R.n[0]]; });                          // r = 문을 마주 봤을 때 오른쪽
let TALL = 0, home = true;                                                                // home: 처음 들어온 전경. 종목을 한 번 누르면 그 방 앞으로 간다
const HOME = { x: 0, y: 2.7, z: 1.7, yaw: 0, pitch: -0.1 };
function nearOf(i) {                                                                 // 문 앞 5m 남짓, 문패가 보이게 조금 오른쪽에 서서 문을 본다
  const R = ROOMS[i], d = Math.min(5.4, R.dT + 0.4), x = R.c[0] + R.n[0] * d + R.r[0] * 0.9, z = R.c[2] + R.n[1] * d + R.r[1] * 0.9, tx = R.c[0] + R.r[0] * 0.55, tz = R.c[2] + R.r[1] * 0.55;
  return { x, y: R.c[1] + 1.75, z, yaw: Math.atan2(x - tx, z - tz), pitch: -0.04 };
}
const lerpA = (a, b, t) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };
const mixP = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, yaw: lerpA(a.yaw, b.yaw, t), pitch: a.pitch + (b.pitch - a.pitch) * t });
function restOf(i) {                                                                 // 세로로 긴 화면에서는 문 쪽으로 더 돌아서서 문이 가운데 오게 한다
  const R = ROOMS[i], base = home && i === 0 ? HOME : nearOf(i); if (!TALL) return base;
  return mixP(base, fitTall(i, { x: R.c[0] + R.n[0] * R.dT + R.r[0] * 2.6, y: R.c[1] + 2.25, z: R.c[2] + R.n[1] * R.dT + R.r[1] * 2.6, yaw: R.yawF + 0.716, pitch: -0.1 }), TALL);
}
const _fc = new THREE.PerspectiveCamera(70, 1, 0.1, 260); _fc.rotation.order = 'YXZ';
function fitTall(i, p) {                                                             // v91: 문 네 귀를 재서, 문이 제목 아래·버튼 줄 위의 빈자리 한가운데에 알맞은 크기로 오게 돌아서고 물러선다
  const R = ROOMS[i], hr = hero.getBoundingClientRect(); if (!hr.height) return p;
  const tEl = hero.querySelector('.ch-lintel'), bEl = hero.querySelector('.ch-cta');
  const top = tEl ? Math.max(0.1, (tEl.getBoundingClientRect().bottom - hr.top) / hr.height + 0.02) : 0.28;
  const rEl = document.getElementById('ch-reset'), tops = [bEl, rEl].filter((e) => e && e.offsetHeight).map((e) => e.getBoundingClientRect().top).filter((y) => y > hr.top + hr.height * 0.5);
  const bot = tops.length ? Math.min(0.95, (Math.min(...tops) - hr.top) / hr.height - 0.02) : 0.86;     // 버튼 줄과 '한지 새로 바르기' 위까지
  if (bot - top < 0.25) return p;
  const tH = Math.tan(cam.fov * Math.PI / 360), tW = tH * cam.aspect, cy = (top + bot) / 2, band = bot - top;
  const D = { x: R.c[0], y: R.c[1] + (DOOR.y0 + DOOR.y1) / 2, z: R.c[2] }, q = { ...p };
  _fc.fov = cam.fov; _fc.aspect = cam.aspect; _fc.updateProjectionMatrix();
  for (let k = 0; k < 6; k++) {
    _fc.position.set(q.x, q.y, q.z); _fc.rotation.set(q.pitch, q.yaw, 0); _fc.updateMatrixWorld();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const s of [-1, 1]) for (const yy of [DOOR.y0, DOOR.y1]) {
      _v.set(R.c[0] + R.r[0] * s * DOOR.hw * 1.06, R.c[1] + yy, R.c[2] + R.r[1] * s * DOOR.hw * 1.06).applyMatrix4(_fc.matrixWorldInverse).applyMatrix4(_fc.projectionMatrix);
      x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y);
    }
    const mx = (x0 + x1) / 2, sy = (1 - (y0 + y1) / 2) / 2, w = (x1 - x0) / 2, h = (y1 - y0) / 2;
    q.yaw -= Math.atan(mx * tW); q.pitch -= Math.atan((sy - cy) * 2 * tH);
    const f = Math.max(0.7, Math.min(1.4, Math.min(0.84 / w, band * 0.94 / h)));         // 문이 너무 작으면 다가서고, 넘치면 물러선다
    q.x = D.x + (q.x - D.x) / f; q.y = D.y + (q.y - D.y) / f; q.z = D.z + (q.z - D.z) / f;
  }
  q.pitch = Math.max(-0.5, Math.min(0.3, q.pitch));
  return q;
}
const frontOf = (i) => { const R = ROOMS[i]; return { x: R.c[0] + R.n[0] * DF, y: R.c[1] + 1.51, z: R.c[2] + R.n[1] * DF, yaw: R.yawF, pitch: 0 }; };
function route(a, b) {                                                               // 높이가 다른 방으로 갈 때는 열린 마당 위로 올라섰다가 건너가서 내려선다(벽을 지나지 않는다)
  const pts = [a], top = Math.max(a.y, b.y);
  if (Math.abs(a.y - b.y) > 0.5) { if (a.y < top - 0.01) pts.push({ ...a, y: top }); if (b.y < top - 0.01) pts.push({ ...b, y: top }); }
  pts.push(b); const len = [0]; for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y, pts[k].z - pts[k - 1].z));
  return { pts, len, total: len[len.length - 1] };
}
function along(rt, e) {
  const s = e * rt.total; let k = 1; while (k < rt.pts.length - 1 && rt.len[k] < s) k++;
  const u = rt.len[k] > rt.len[k - 1] ? (s - rt.len[k - 1]) / (rt.len[k] - rt.len[k - 1]) : 1, p = mixP(rt.pts[k - 1], rt.pts[k], u), q = mixP(rt.pts[0], rt.pts[rt.pts.length - 1], e);
  p.yaw = q.yaw; p.pitch = q.pitch; return p;
}
let cur = 0, fly = null, vw = 0, vh = 0, g3Last = 0, g3N = 0, zRef = null, sway = 0, front = 0, fr = null, W0 = 1, H0 = 1, HM = null, lockAt = null, mx = 0, my = 0, px = 0, py = 0, posed = false;
const SLC = [];
const arc = (e) => Math.sin(Math.PI * e) ** 2, sm = (t) => t * t * (3 - 2 * t);
function poseAt(ref, f, now) {                                                     // f: 0=그 방 앞에 선 자리, 1=문 정면
  const e = fr && fr.dir > 0 ? Math.pow(f, AP_K) : sm(f), k = 1 - e, live = calm.matches ? 0 : k, p = e ? mixP(ref, frontOf(cur), e) : ref;
  const bx = Math.sin(now * 0.00021) * 0.035 * live, by = Math.sin(now * 0.00033) * 0.012 * live;                            // 서 있을 때의 아주 느린 흔들림
  cam.position.set(p.x + (bx + px * 0.1 * live) * Math.cos(p.yaw), p.y + by, p.z - (bx + px * 0.1 * live) * Math.sin(p.yaw));
  cam.rotation.set(p.pitch - py * 0.018 * live, p.yaw + sway * k - px * 0.03 * live, 0);
  cam.updateMatrixWorld(); posed = true;
}
function setLod() {}
function sizeStage() {
  const bar = document.querySelector('.topbar'); if (bar) document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px');
  const r = hero.getBoundingClientRect(); vw = Math.max(1, Math.round(r.width)); vh = Math.max(1, Math.round(r.height));
  R3.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); R3.setSize(vw, vh, false);
  cam.aspect = vw / vh; cam.updateProjectionMatrix();
  const wide = sm(Math.max(0, Math.min(1, (cam.aspect - 1.2) / 0.5)));                                                           // 넓은 화면: 왼쪽은 제목 자리로 비우고 장면을 오른쪽으로 민다
  const boxW = 1 - 0.3 * wide; hero.style.setProperty('--veil', (100 * (1 - boxW)).toFixed(2) + '%');                             // 장면은 오른쪽 상자 안에 가운데 축을 맞춰 그린다
  cam.aspect = vw * boxW / vh; cam.updateProjectionMatrix();
  if (wide > 0) cam.setViewOffset(Math.round(vw * boxW), vh, -Math.round(vw * (1 - boxW)), 0, vw, vh); else cam.clearViewOffset();
  TALL = sm(Math.max(0, Math.min(1, (1.5 - vw / vh) / 0.8))); if (!fly) zRef = restOf(cur);
  const ppm = vh / (2 * DF * Math.tan(cam.fov * Math.PI / 360));                                                                 // 문 정면에 섰을 때 1m가 몇 px인가
  W0 = Math.round(DOOR.hw * 2 * ppm); H0 = Math.round((DOOR.y1 - DOOR.y0) * ppm);
}
const _v = new THREE.Vector3();
const pokeEl = hero.querySelector('.ch-poke'); let pokeKey = '';
function placePoke(q, ok) {                                                         // v94: 방을 골라 문 앞에 서면 문 옆(자리가 없으면 문 아래)에 안내 글
  if (!pokeEl) return;
  const show = ok && !home && !fly && !fr && !peekOn; pokeEl.classList.toggle('on', show); if (!show) { pokeKey = ''; return; }
  const tch = hero.classList.contains('touched'), key = cur + ':' + vw + 'x' + vh + ':' + tch; if (key === pokeKey) return; pokeKey = key;      // v95: 한 번 자리를 잡으면 움직이지 않는다
  const xs = [q[0], q[2], q[4], q[6]], ys = [q[1], q[3], q[5], q[7]], L = Math.min(...xs), Rt = Math.max(...xs), T = Math.min(...ys), B = Math.max(...ys), w = pokeEl.offsetWidth, h = pokeEl.offsetHeight;
  const minX = vw > 720 ? vw * 0.3 : 8;
  let x, y;
  if (L - w - 34 >= minX) { x = L - w - 34; y = T + (B - T) * 0.42 - h / 2; } else { x = (L + Rt) / 2 - w / 2; y = B + 12; }
  x = Math.max(8, Math.min(vw - w - 8, x)); y = Math.max(8, Math.min(vh - h - 8, y));
  if (tch && vw <= 720) {                                                          // v96: 휴대폰에서 '한지 새로 바르기'가 떠 있으면 그 왼쪽에 나란히
    const rb = document.getElementById('ch-reset'), hr = hero.getBoundingClientRect();
    if (rb && rb.offsetHeight) { const r = rb.getBoundingClientRect(); x = 12; y = r.top - hr.top + (r.height - h) / 2; }
  }
  pokeEl.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}
function layoutDoor() {                                                             // 3D 문이 화면에 놓인 네 귀에, 눌리는 문(2D)을 원근까지 맞춰 겹친다
  if (peekOn) return;
  const R = ROOMS[cur], P = [[-1, DOOR.y1], [1, DOOR.y1], [1, DOOR.y0], [-1, DOOR.y0]], q = []; let ok = true;
  P.forEach(([s, py2]) => { _v.set(R.c[0] + R.r[0] * s * DOOR.hw + R.n[0] * 0.03, R.c[1] + py2, R.c[2] + R.r[1] * s * DOOR.hw + R.n[1] * 0.03).applyMatrix4(cam.matrixWorldInverse); if (_v.z > -0.25) ok = false; _v.applyMatrix4(cam.projectionMatrix); q.push((_v.x + 1) / 2 * vw, (1 - _v.y) / 2 * vh); });
  placePoke(q, ok); rail.inert = home; hero.classList.toggle('g3-home', home);
  if (!ok) { rail.style.visibility = 'hidden'; HM = null; lockAt = null; return; }
  rail.style.visibility = '';
  if (front === 1 && !fr) { lockAt = { x: Math.round(q[0]), y: Math.round(q[1]) }; HM = null; Object.assign(rail.style, { left: lockAt.x + 'px', top: lockAt.y + 'px', width: W0 + 'px', height: H0 + 'px', transform: '', transformOrigin: '' }); return; }
  const [x0, y0, x1, y1, x2, y2, x3, y3] = q, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  HM = { a: (x1 - x0 + g * x1) / W0, b: (x3 - x0 + h * x3) / H0, c: x0, d: (y1 - y0 + g * y1) / W0, e: (y3 - y0 + h * y3) / H0, f: y0, g: g / W0, h: h / H0 }; lockAt = null;
  Object.assign(rail.style, { left: '0px', top: '0px', width: W0 + 'px', height: H0 + 'px', transformOrigin: '0 0', transform: `matrix3d(${HM.a},${HM.d},0,${HM.g},${HM.b},${HM.e},0,${HM.h},0,0,1,0,${HM.c},${HM.f},0,1)` });
}
function railXY(e) {                                                                // 화면에서 누른 자리 → 문짝 위의 자리(px)
  const hr = hero.getBoundingClientRect(), X = e.clientX - hr.left, Y = e.clientY - hr.top;
  if (!HM) return lockAt ? { x: X - lockAt.x, y: Y - lockAt.y } : { x: -1, y: -1 };
  const m = HM, A = m.a - m.g * X, B = m.b - m.h * X, C = X - m.c, D = m.d - m.g * Y, E = m.e - m.h * Y, F = Y - m.f, den = A * E - B * D;
  return { x: (C * E - B * F) / den, y: (A * F - C * D) / den };
}
function approach(b, c, r) {                                                        // 한지를 뚫으면 문 정면으로 다가선 다음 구멍에 눈을 댄다
  if (peekOn || fr || fly) return;
  if (calm.matches) { front = 1; poseAt(zRef, 1, 0); layoutDoor(); peek(b, c, r); if (!peekOn) { front = 0; poseAt(zRef, 0, 0); layoutDoor(); } return; }
  fr = { dir: 1, b, c, r }; hero.classList.add('flying');
  try { const p = HALL[b.i]; new Image().src = p.img; ytWarm(p.name); } catch (e) {}      // 들어가는 순간에 끊기지 않게 사진과 영상을 미리 불러 둔다
}
function retreat() { if (!front) return; if (calm.matches) { front = 0; fr = null; poseAt(zRef, 0, 0); layoutDoor(); return; } fr = { dir: -1 }; hero.classList.add('flying'); }
function setAct() {
  bays.forEach((b) => b.el.classList.toggle('act', b.i === cur));
  [...nav.children].forEach((el, i) => i === cur ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current'));
}
nav.innerHTML = HALL.map((p) => `<button type="button">${p.name}</button>`).join('');
[...nav.children].forEach((el, i) => el.addEventListener('click', () => goTo(i)));
function goTo(i) {
  if ((i === cur && !home) || peekOn || fr || front || i < 0 || i >= bays.length) return;
  const dir = i >= cur ? 1 : -1; cur = i; home = false; setAct(); ytWarm(HALL[i].name);
  if (calm.matches) { zRef = restOf(i); sway = 0; poseAt(zRef, 0, 0); layoutDoor(); return; }
  const rt = route(zRef, restOf(i));
  fly = { rt, t: 0, d: Math.min(5.2, 1.6 + rt.total * 0.1), dir, s0: sway }; hero.classList.add('flying');
}
function goHome() {                                                                  // 윗줄의 공명 로고: 어느 방에 있든 처음 전경으로 돌아간다
  if (peekOn) endPeek(); fr = null; front = 0;
  window.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
  if (home && cur === 0) { if (!fly) hero.classList.remove('flying'); return; }
  home = true; cur = 0; setAct();
  if (calm.matches) { fly = null; zRef = restOf(0); sway = 0; poseAt(zRef, 0, 0); layoutDoor(); hero.classList.remove('flying'); return; }
  const rt = route(zRef, restOf(0)); fly = { rt, t: 0, d: Math.min(5.2, 1.6 + rt.total * 0.1), dir: -1, s0: sway }; hero.classList.add('flying');
}
{ const lg = document.querySelector('.topbar .logo'); if (lg) lg.addEventListener('click', goHome); }
hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - 0.5) * 2; my = ((e.clientY - r.top) / r.height - 0.5) * 2; });
hero.addEventListener('pointerleave', () => { mx = my = 0; });

// 질감: 블렌더에서는 모양과 빛만 굽고, 나뭇결·기와·단청·창살은 여기서 그려 입힌다(파일이 가벼워진다). UV는 미터 단위
function cvTex(w, h, draw, rx, ry) { const c = mk(w, h), g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; if (rx) t.repeat.set(rx, ry); return t; }
const streak = (g, w, h, n, dark, light, y0 = 0, hh = h) => { for (let k = 0; k < n; k++) { g.fillStyle = `rgba(${rnd() > 0.45 ? dark : light},${0.04 + rnd() * 0.13})`; const y = y0 + rnd() * hh, l = 60 + rnd() * 420, x = rnd() * w, t = 1 + rnd() * 2.2; g.fillRect(x, y, l, t); if (x + l > w) g.fillRect(x - w, y, l, t); } };
const woodTex = cvTex(1024, 512, (g, w, h) => { g.fillStyle = '#a36a3c'; g.fillRect(0, 0, w, h); seed = 77; streak(g, w, h, 1500, '52,24,8', '255,214,160'); for (let k = 0; k < 6; k++) { const x = rnd() * w, y = rnd() * h, r = 5 + rnd() * 8, gr = g.createRadialGradient(x, y, 0, x, y, r * 2.6); gr.addColorStop(0, 'rgba(44,20,6,.6)'); gr.addColorStop(1, 'rgba(44,20,6,0)'); g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(2.4, 1); g.translate(-x, -y); g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); g.restore(); } }, 1 / 1.7, 1 / 0.85);
const floorTex = cvTex(1024, 512, (g, w, h) => {                                    // 긴 마루널 다섯 장: 널마다 빛깔이 조금씩 다르고, 사이에 틈
  seed = 211; const n = 5, bh = h / n;
  for (let k = 0; k < n; k++) { const v = 150 + rnd() * 34; g.fillStyle = `rgb(${v | 0},${v * 0.62 | 0},${v * 0.34 | 0})`; g.fillRect(0, k * bh, w, bh); streak(g, w, h, 260, '60,28,8', '255,220,170', k * bh, bh); const jx = rnd() * w; g.fillStyle = 'rgba(20,8,2,.7)'; g.fillRect(jx, k * bh, 3, bh); g.fillStyle = 'rgba(16,6,2,.85)'; g.fillRect(0, k * bh, w, 3); g.fillStyle = 'rgba(255,226,180,.16)'; g.fillRect(0, k * bh + 3, w, 2); }
}, 1 / 4.2, 1 / 1.15);
const roofTex = cvTex(512, 512, (g, w, h) => { g.fillStyle = '#5b5550'; g.fillRect(0, 0, w, h); seed = 13; for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '18,16,14' : '225,215,200'},${0.03 + rnd() * 0.11})`; const r = 1 + rnd() * 5; g.fillRect(rnd() * w, rnd() * h, r, r); } for (let y = 0; y < h; y += 128) { g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, y, w, 12); g.fillStyle = 'rgba(255,240,220,.1)'; g.fillRect(0, y + 58, w, 14); } for (let x = 0; x < w; x += 128) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, 0, 4, h); } }, 1 / 1.2, 1 / 1.2);
const plasterTex = cvTex(512, 512, (g, w, h) => { g.fillStyle = '#c9a97c'; g.fillRect(0, 0, w, h); seed = 5; for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '70,44,20' : '255,246,226'},${0.02 + rnd() * 0.07})`; const r = 2 + rnd() * 14; g.fillRect(rnd() * w, rnd() * h, r, r * (0.4 + rnd())); } }, 1 / 2, 1 / 2);
const danTex = cvTex(512, 128, (g, w, h) => {                                       // 단청 띠: 녹색 바탕, 위아래 붉은 띠와 흰 선, 가운데 연화(꽃) 무늬가 되풀이된다
  g.fillStyle = '#1d5c4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#a3321d'; g.fillRect(0, 0, w, 20); g.fillRect(0, h - 20, w, 20); g.fillStyle = '#efe2c4'; g.fillRect(0, 20, w, 4); g.fillRect(0, h - 24, w, 4);
  const cx = w / 2, cy = h / 2;
  [['#efe2c4', 34], ['#b43a22', 30], ['#e4a03c', 21], ['#efe2c4', 13], ['#2c7f8f', 10]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; g.moveTo(cx, cy); g.arc(cx + Math.cos(a) * r * 0.42, cy + Math.sin(a) * r * 0.42, r * 0.62, 0, 6.283); } g.fill(); });
  g.fillStyle = '#b43a22'; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill();
  g.lineWidth = 5; [['#efe2c4', 0], ['#2c7f8f', 9], ['#e4a03c', 18]].forEach(([c, o]) => { g.strokeStyle = c; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(cx + s * (62 + o), 28); g.quadraticCurveTo(cx + s * (150 + o), cy, cx + s * (62 + o), h - 28); g.stroke(); }); });
  g.fillStyle = '#16332a'; g.fillRect(0, 24, 10, h - 48); g.fillRect(w - 10, 24, 10, h - 48);
}, 1, 1);
function lattice(kind) {                                                            // 불 켜진 창: 한지 뒤가 환하고 살이 검게 선다
  return cvTex(256, 400, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.55, 10, w / 2, h * 0.55, h * 0.62); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#fbfbfb'); gr.addColorStop(1, '#eeeeee'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    seed = 300 + kind.length; for (let k = 0; k < 160; k++) { g.strokeStyle = `rgba(255,244,214,${0.04 + rnd() * 0.08})`; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 40, y + (rnd() - 0.5) * 40); g.stroke(); }
    g.fillStyle = '#111111'; const bar = (x, y, bw, bh) => g.fillRect(Math.round(x), Math.round(y), bw, bh);
    if (kind === 'door') {
      [0, w / 2].forEach((x0) => { const lw = w / 2, top = 14, bot = h * 0.8; for (let c = 1; c < 4; c++) bar(x0 + c * lw / 4 - 2, top, 4, bot - top); for (let r2 = 1; r2 < 9; r2++) bar(x0, top + r2 * (bot - top) / 9 - 2, lw, 4); g.fillStyle = '#ffffff'; g.fillRect(x0, bot, lw, h - bot); g.fillStyle = '#111111'; g.strokeStyle = '#111111'; g.lineWidth = 3; g.strokeRect(x0 + 12, bot + 10, lw - 24, h - bot - 22); bar(x0, 0, 9, h); bar(x0 + lw - 9, 0, 9, h); });
      bar(0, 0, w, 14); bar(0, h - 10, w, 10); bar(0, h * 0.8 - 5, w, 10);
    } else if (kind === 'tti') {
      for (let x = 14; x < w - 8; x += 19) bar(x, 0, 4, h); [[0.07, 4], [0.46, 6], [0.86, 4]].forEach(([y, n]) => { for (let k = 0; k < n; k++) bar(0, h * y + k * 17, w, 4); });
      bar(0, 0, 11, h); bar(w - 11, 0, 11, h); bar(0, 0, w, 11); bar(0, h - 11, w, 11);
    } else {
      for (let c = 1; c < 5; c++) bar(c * w / 5 - 2, 0, 5, h); for (let r2 = 1; r2 < 7; r2++) bar(0, r2 * h / 7 - 2, w, 5);
      g.strokeStyle = '#111111'; g.lineWidth = 5; g.strokeRect(w * 0.3, h * 0.36, w * 0.4, h * 0.28);
      bar(0, 0, 11, h); bar(w - 11, 0, 11, h); bar(0, 0, w, 11); bar(0, h - 11, w, 11);
    }
  });
}
const GAIN = 2.5;
const flat = (v) => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(v, v, v), polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 });
const shine = (map) => new THREE.MeshBasicMaterial({ map, color: 0xffffff, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 });
const MAT = {
  Wood: flat(1), WoodDark: flat(0.9), Floor: flat(1), Roof: flat(0.94), Plaster: flat(1), Dancheong: flat(1),
  Paint: flat(0.88), Stone: flat(0.95), PaperA: shine(lattice('tti')), PaperB: shine(lattice('grid')), PaperDoor: shine(lattice('door')), Lantern: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 }),
};
// 선: 면이 꺾이는 모서리만 먹선으로 긋는다. 멀어질수록 흰 안개에 묻힌다
const inkNear = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.85 }), inkFar = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6 });
const seenGeo = new Set();
function mono(geo) {                                                                // 구운 빛을 옅은 그늘(회색)로 바꾼다: 볕 드는 면은 흰색
  if (seenGeo.has(geo)) return; seenGeo.add(geo);
  const c = geo.attributes.color; if (!c) return;
  const n = c.count, lum = new Float32Array(n); for (let k = 0; k < n; k++) lum[k] = (c.getX(k) + c.getY(k) + c.getZ(k)) / 3;
  const hi = Float32Array.from(lum).sort()[Math.floor(n * 0.9)] || 1;
  for (let k = 0; k < n; k++) { const v = 0.55 + 0.45 * Math.pow(Math.min(1, lum[k] / hi), 0.8); c.setXYZ(k, v, v, v); }
  c.needsUpdate = true;
}
function ink(u, mat) {
  const ms = []; u.traverse((o) => { if (o.isMesh) ms.push(o); });
  ms.forEach((o) => { const nm = o.material.name || ''; mono(o.geometry); o.material = MAT[nm] || MAT.Wood; if (/^Paper/.test(nm)) return; const l = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 30), mat); l.raycast = () => {}; o.add(l); });
}
function signOf(name) {                                                             // 세로 현판
  const c = mk(160, 512), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 160, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, 160, 512);
  seed = 91; for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '255,255,255'},${0.05 + rnd() * 0.12})`; g.fillRect(rnd() * 160, rnd() * 512 - 60, 1 + rnd() * 1.6, 40 + rnd() * 200); }
  g.strokeStyle = '#000'; g.lineWidth = 7; g.strokeRect(4, 4, 152, 504); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; g.strokeRect(13, 13, 134, 486);
  g.font = `500 92px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; const ch = [...name], gap = 128; ch.forEach((s, k) => g.fillText(s, 80, 262 + (k - (ch.length - 1) / 2) * gap));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// 문짝 캔버스를 3D 문에 입힌다. 뚫린 자리는 화면까지 그대로 뚫린다(섞지 않고 그대로 쓴다)
const doorGeo = new THREE.PlaneGeometry(DOOR.hw * 2, DOOR.y1 - DOOR.y0);
function doorTex(b) { const t = new THREE.CanvasTexture(b.cv); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 8; b.texW = b.cv.width; b.texH = b.cv.height; return t; }
bays.forEach((b) => { b.mat = new THREE.MeshBasicMaterial({ map: null, transparent: true, blending: THREE.NoBlending, toneMapped: false, color: 0x000000 }); });
// 등불 둘레의 빛무리: 점 하나를 둥글게 번지는 빛으로 그린다
const haloMat = new THREE.PointsMaterial({ size: 3.6, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffa252 });
haloMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_particle_fragment>', 'float hd = clamp(1.0 - length(gl_PointCoord - 0.5) * 2.0, 0.0, 1.0); diffuseColor.a *= 0.7 * pow(hd, 4.0) + 0.3 * pow(hd, 1.6);'); };
const motes = (() => {
  const n = 380, p = new Float32Array(n * 3); seed = 401; for (let k = 0; k < n; k++) { p[k * 3] = -9.3 + rnd() * 8.6; p[k * 3 + 1] = (rnd() - 0.62) * 22; p[k * 3 + 2] = 10 - rnd() * 100; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffc27a, size: 0.06, transparent: true, opacity: 0.7, depthWrite: false })); m.frustumCulled = false; S3.add(m); return m;
})();
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), loadGlb = (u) => new Promise((ok, no) => loader.load(u, (g) => ok(g.scene), undefined, no));
const inkSoft = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2 });
const faceMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 });
loadGlb(new URL('models/madang55.glb', import.meta.url).href).then((u) => {
  u.traverse((o) => { if (o.name === 'House') o.material = faceMat; if (o.name === 'Hard') { o.material = inkNear; o.frustumCulled = false; } if (o.name === 'Soft') { o.material = inkSoft; o.frustumCulled = false; } });
  S3.add(u); motes.visible = false;
  const signBox = new THREE.BoxGeometry(0.36, 1.16, 0.06), signFace = new THREE.PlaneGeometry(0.33, 1.1), signWood = new THREE.MeshBasicMaterial({ color: 0x111111 });
  bays.forEach((b, i) => {
    const R = ROOMS[i]; if (!R) return;
    const d = new THREE.Mesh(doorGeo, b.mat); d.position.set(R.c[0] + R.n[0] * 0.03, R.c[1] + (DOOR.y0 + DOOR.y1) / 2, R.c[2] + R.n[1] * 0.03); d.rotation.y = R.yawF; d.renderOrder = 2; S3.add(d);
    const so = R.so || 0, sx = R.c[0] + R.r[0] * 1.6 + R.n[0] * so, sz = R.c[2] + R.r[1] * 1.6 + R.n[1] * so;   // 한 칸짜리 집(so)은 벽이 없어 툇기둥 앞에 문패를 건다
    const sb = new THREE.Mesh(signBox, signWood); sb.position.set(sx + R.n[0] * 0.17, R.c[1] + 1.85, sz + R.n[1] * 0.17); sb.rotation.y = R.yawF; S3.add(sb);
    const sf = new THREE.Mesh(signFace, new THREE.MeshBasicMaterial({ map: signOf(HALL[i].name), toneMapped: false, color: 0xffffff })); sf.position.set(sx + R.n[0] * 0.205, R.c[1] + 1.85, sz + R.n[1] * 0.205); sf.rotation.y = R.yawF; S3.add(sf);
  });
  hero.classList.add('g3-ready');
}).catch((err) => { console.error(err); hero.classList.add('g3-fail'); });
function g3Frame(now) {
  const dt = g3Last ? Math.max(0, Math.min(0.1, (now - g3Last) / 1000)) : 0; g3Last = now;
  if (fly) {
    fly.t = Math.min(1, fly.t + dt / fly.d); const e = sm(fly.t);
    zRef = along(fly.rt, e); sway = fly.s0 * (1 - Math.min(1, fly.t * 4)) + arc(e) * 0.07 * fly.dir;                    // 가는 쪽으로 고개만 조금 돌린다
    if (fly.t === 1) { fly = null; sway = 0; hero.classList.remove('flying'); ytWarm(home ? '' : HALL[cur].name); }
  }
  warmTick(now);
  let done = null;
  if (fr) { front = Math.max(0, Math.min(1, front + fr.dir * dt / (fr.dir > 0 ? AP_T : 0.95))); if ((fr.dir > 0 && front === 1) || (fr.dir < 0 && front === 0)) { done = fr; fr = null; } }
  px += (mx - px) * Math.min(1, dt * 2.2); py += (my - py) * Math.min(1, dt * 2.2);
  if (!peekOn) { poseAt(zRef, front, now); setLod(); layoutDoor(); }
  if (done) { hero.classList.remove('flying'); if (done.dir > 0) { peek(done.b, done.c, done.r); if (!peekOn) retreat(); } }
  if (!visible || GM.roomOpen() || (Z && Z.p >= 1 && Z.dir > 0)) return;                           // 방 안을 보고 있을 때는 그리지 않는다
  bays.forEach((b) => {                                                                           // 문 그림 올리기: 지금 문만, 바뀐 때에만. 이동하는 동안에는 올리지 않는다(끊김의 원인)
    if (!b.paper) return;
    if (!b.mat.map || b.texW !== b.cv.width || b.texH !== b.cv.height) { if (b.mat.map) b.mat.map.dispose(); b.mat.map = doorTex(b); b.mat.color.setRGB(1, 1, 1); b.mat.needsUpdate = true; }
    else if (!fly && (b.i === cur ? (b.scraps.length || b.lit < 0.995 || b.holes.some((h) => h.drawn < 1) || g3N % (calm.matches ? 6 : 2) === 0) : (g3N % 20 === 0 && b.i === (g3N / 20) % bays.length))) b.mat.map.needsUpdate = true;   // 다른 방 문은 가끔 한 장씩
  });
  g3N++;
  if (!calm.matches) { const mp = motes.geometry.attributes.position; for (let k = 0; k < mp.count; k++) { let y = mp.getY(k) + dt * (0.1 + (k % 7) * 0.018); if (y > 8) y -= 22; mp.setY(k, y); } mp.needsUpdate = true; }
  R3.render(S3, cam);
}
sizeStage(); poseAt(zRef, 0, 0); setAct(); layoutDoor();
new ResizeObserver(() => { sizeStage(); if (!peekOn) { poseAt(zRef, front, performance.now()); layoutDoor(); } }).observe(hero);
let rz = 0;
new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { if (Z) return pkSize(); bays.forEach(build); pkSize(); step(performance.now() + 100); }, 80); }).observe(rail);
bays.forEach(build);
Object.assign(GM, { ready3d: true, step, g3Go: goTo, g3Home: goHome, ytDbg: () => { const n = performance.now(), d = (o) => o && [o.state, Math.round(n - o.cmd), o.want, o.ready && +o.p.getCurrentTime().toFixed(1), o.wrap.classList.contains('on')]; return { warmName, ytName, clean: ytV ? ytClean(ytV, n) : null, since: ytV ? Math.round(n - ytV.since) : null, V: d(ytV), O: d(ytO), W: d(PL[warmName]), cover: ytCover.style.opacity }; }, g3Hit: () => false, g3: () => ({ cur, flying: !!fly, front, fr: !!fr, ready: hero.classList.contains('g3-ready'), rail: rail.getBoundingClientRect().toJSON(), warp: !!HM, size: [W0, H0], cam: [cam.position.x, cam.position.y, cam.position.z, cam.rotation.x, cam.rotation.y], calls: R3.info.render.calls, tris: R3.info.render.triangles }), g3Tick: (now) => { step(now); g3Frame(now); }, g3Scene: () => ({ S3, cam, R3, MAT }), chTear: (i, c, r) => { const b = bays[i], q = b.q; tear(b, c, r, q.px + (c + 0.5) * q.cw, q.py + (r + 0.5) * q.ch); }, chPeek: (i, c, r) => { const b = bays[i], q = b.q; tear(b, c, r, q.px + (c + 0.5) * q.cw, q.py + (r + 0.5) * q.ch); approach(b, c, r); }, chBack: unpeek, chPl: () => Object.keys(PL).map((n) => n + ':' + PL[n].ready + '/' + PL[n].state + (PL[n].bad ? '/bad' : '')).join(' '), chYt: () => ({ state: ytV ? ytV.state : -1, i: ytI, t: ytV && ytV.ready ? ytV.p.getCurrentTime() : null, op: ytw.style.opacity }), chZ: (v) => { if (Z && v != null) { Z.p = v; applyZoom(); drawPeek(performance.now()); } return Z && Z.p; } });
hero.classList.add('ready');
raf = requestAnimationFrame(frame);

// 파일을 바로 더블클릭해 열면(file://) 유튜브가 재생을 막는다. '공명 열기'로 띄운 주소가 살아 있으면 그쪽으로 옮기고, 아니면 여는 법을 알려 준다.
if (location.protocol === 'file:') {
  const name = decodeURIComponent(location.pathname.split('/').pop()), url = 'http://localhost:8750/' + encodeURIComponent(name);
  fetch(url, { mode: 'no-cors' }).then(() => location.replace(url)).catch(() => {
    const n = document.createElement('p');
    n.textContent = "장인들의 영상은 같은 폴더의 '공명 열기' 파일로 열어야 재생됩니다.";
    n.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:50;margin:0;padding:10px 18px;background:rgba(20,9,4,.88);color:#f6e2b8;font-size:14px;letter-spacing:.04em;border:1px solid rgba(246,226,184,.35)';
    document.body.appendChild(n);
  });
}

  