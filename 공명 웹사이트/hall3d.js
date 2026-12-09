// 공명 히어로: 3D 대문 → 먹빛 전시실
// 모델 파일 없이 전부 코드로 그린다. 받은 3D 모델(GLB)은 MODELS에 적으면 좌대 위에 올라간다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const GM = window.GM;
const hero = document.getElementById('gate-hero');
const canvas = document.getElementById('hall3d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(max-width: 720px)');

// 받은 3D 모델. 파일을 models/ 폴더에 넣고 여기에 적는다. (없으면 사진 판이 대신 선다)
const MODELS = {
  // 0: { url: 'models/jogak.glb',   h: 0.62 },
  // 1: { url: 'models/somok.glb',   h: 0.95 },
  // 4: { url: 'models/daego.glb',   h: 2.5 },
  // 6: { url: 'models/hahyang.glb', h: 0.8 },
};

// ---------- 색 ----------
const C = {
  paper: 0xf4f3ef, ink: 0x060505,
  wood: 0x2b2622, woodDark: 0x1a1715, tile: 0x2a2c2f, tileDark: 0x17181a,
  stone: 0xd6d2ca, stoneDark: 0xb9b4aa, plaster: 0xefece5, iron: 0x121212, brass: 0x9c8250,
  warm: 0xffe4c0,
};

// ---------- 렌더러 ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, small.matches ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(C.paper);
scene.fog = new THREE.Fog(C.paper, 24, 80);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

const camera = new THREE.PerspectiveCamera(42, 1.6, 0.1, 300);

// ---------- 캔버스 질감 ----------
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// 나뭇결: 세로 결 + 널 사이 틈
function woodTex(planks, base, repeat) {
  return canvasTex(512, 1024, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      const x = rnd() * w, a = 0.03 + rnd() * 0.09;
      g.strokeStyle = rnd() > 0.5 ? `rgba(255,240,220,${a * 0.6})` : `rgba(0,0,0,${a * 1.6})`;
      g.lineWidth = 0.6 + rnd() * 1.8;
      g.beginPath(); g.moveTo(x, 0);
      let xx = x;
      for (let y = 0; y <= h; y += 64) { xx += (rnd() - 0.5) * 5; g.lineTo(xx, y); }
      g.stroke();
    }
    for (let p = 0; p < planks; p++) {
      const x = (p / planks) * w;
      g.fillStyle = `rgba(255,255,255,${rnd() * 0.035})`; g.fillRect(x, 0, w / planks, h);
      g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(x - 2, 0, 4, h);
      g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x + 2, 0, 2, h);
    }
  }, repeat);
}
// 돌: 잔 얼룩
function stoneTex(base, repeat) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${rnd() * 0.07})` : `rgba(60,55,50,${rnd() * 0.08})`;
      const s = 1 + rnd() * 5; g.fillRect(rnd() * w, rnd() * h, s, s);
    }
  }, repeat);
}

const M = {
  wood: new THREE.MeshStandardMaterial({ color: 0xffffff, map: woodTex(1, '#2b2622'), roughness: 0.78 }),
  door: new THREE.MeshStandardMaterial({ color: 0xffffff, map: woodTex(5, '#2e2823'), roughness: 0.7 }),
  beam: new THREE.MeshStandardMaterial({ color: C.woodDark, roughness: 0.8 }),
  tile: new THREE.MeshStandardMaterial({ color: C.tile, roughness: 0.62, metalness: 0.05 }),
  tileBase: new THREE.MeshStandardMaterial({ color: C.tileDark, roughness: 0.8, side: THREE.DoubleSide }),
  stone: new THREE.MeshStandardMaterial({ color: 0xffffff, map: stoneTex('#d6d2ca', [3, 1]), roughness: 0.92 }),
  stoneDark: new THREE.MeshStandardMaterial({ color: 0xffffff, map: stoneTex('#bdb8ae', [6, 1]), roughness: 0.95 }),
  plaster: new THREE.MeshStandardMaterial({ color: C.plaster, roughness: 0.96 }),
  iron: new THREE.MeshStandardMaterial({ color: C.iron, roughness: 0.5, metalness: 0.7 }),
  brass: new THREE.MeshStandardMaterial({ color: C.brass, roughness: 0.38, metalness: 0.9 }),
  end: new THREE.MeshStandardMaterial({ color: 0xd9d3c5, roughness: 0.8 }),
};

const outside = new THREE.Group(); scene.add(outside);
const hall = new THREE.Group(); scene.add(hall);
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent = outside) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true; parent.add(o); return o;
};
const cyl = (r, h, m, x, y, z, parent = outside, seg = 28) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true; parent.add(o); return o;
};

// =====================================================================
// 1) 바깥: 솟을대문
// =====================================================================
const GROUND = -0.9;            // 마당 높이 (기단 윗면 = 전시실 바닥 = 0)
const DOOR_W = 4.2, DOOR_H = 4.4;
const BACK_Z = -3.0;            // 대문 뒤 하늘 벽(전시실을 가림)

// 마당
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(400, 140), new THREE.MeshStandardMaterial({ color: 0xf1efea, roughness: 1 }));
  g.rotation.x = -Math.PI / 2; g.position.set(0, GROUND, 67); g.receiveShadow = true; outside.add(g);
}
// 하늘 벽: 흰 종이 + 수묵 산. 문 자리만 뚫려 있어 문이 열려야 안이 보인다
const backdropTex = canvasTex(2048, 1024, (g, w, h) => { g.fillStyle = '#f4f3ef'; g.fillRect(0, 0, w, h); });
{
  const W = 110, H = 55, y0 = GROUND - 1;
  const s = new THREE.Shape();
  s.moveTo(-W / 2, y0); s.lineTo(W / 2, y0); s.lineTo(W / 2, y0 + H); s.lineTo(-W / 2, y0 + H); s.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-DOOR_W / 2 - 0.15, 0); hole.lineTo(-DOOR_W / 2 - 0.15, DOOR_H + 0.1); hole.lineTo(DOOR_W / 2 + 0.15, DOOR_H + 0.1); hole.lineTo(DOOR_W / 2 + 0.15, 0); hole.closePath();
  s.holes.push(hole);
  const geo = new THREE.ShapeGeometry(s);
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) - y0) / H);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: backdropTex, fog: false }));
  m.position.z = BACK_Z; outside.add(m);
  // 수묵 산: 회색 바탕 사진에서 먹만 뽑아 흰 종이에 얹는다
  const img = new Image();
  img.onload = () => {
    const c = backdropTex.image, g = c.getContext('2d');
    const t = document.createElement('canvas'); t.width = img.width; t.height = img.height;
    const tg = t.getContext('2d'); tg.drawImage(img, 0, 0);
    const d = tg.getImageData(0, 0, t.width, t.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const lum = a[i], x = (i / 4) % t.width, y = Math.floor(i / 4 / t.width);
      const edge = Math.min(1, x / 260, (t.width - x) / 260) * Math.min(1, y / 60, (t.height - y) / 90);
      const ink = Math.max(0, Math.min(1, (190 - lum) / 150));
      a[i] = a[i + 1] = a[i + 2] = 40; a[i + 3] = ink * edge * 150;
    }
    tg.putImageData(d, 0, 0);
    // 화면 가운데 띠에, 담장 위로 산이 솟도록
    const dw = c.width * 0.62, dh = dw * (img.height / img.width);
    g.drawImage(t, (c.width - dw) / 2, 705, dw, dh);
    backdropTex.needsUpdate = true; dirty = true;
  };
  img.src = 'images/mountain_pano.jpg';
}

// 기단과 계단
box(14.4, 0.9, 6.6, M.stone, 0, GROUND + 0.45, 0.2);
box(14.7, 0.12, 6.9, M.stoneDark, 0, -0.06, 0.2).material = M.stone;
for (let i = 0; i < 3; i++) box(6.4 - i * 0.0, 0.3, 0.5, M.stone, 0, GROUND + 0.15 + i * 0.3, 3.5 + (2 - i) * 0.5 + 0.25);
box(0.45, 1.1, 1.9, M.stoneDark, -3.45, GROUND + 0.45, 4.3); box(0.45, 1.1, 1.9, M.stoneDark, 3.45, GROUND + 0.45, 4.3);

// 기둥 (주춧돌 위 둥근 기둥)
const PX = [-5.3, -2.42, 2.42, 5.3], PH = 5.3;
PX.forEach((x) => {
  cyl(0.42, 0.22, M.stoneDark, x, 0.11, 0).scale.set(1, 1, 1);
  cyl(0.27, PH, M.wood, x, 0.22 + PH / 2, 0);
});
// 창방(가로 들보)과 도리
box(11.4, 0.42, 0.34, M.beam, 0, DOOR_H + 0.26, 0);
box(11.6, 0.3, 0.3, M.beam, 0, PH + 0.1, 0);
{ const d = cyl(0.2, 12.6, M.wood, 0, PH + 0.42, 0.55); d.rotation.z = Math.PI / 2; }
{ const d = cyl(0.2, 12.6, M.wood, 0, PH + 0.42, -0.55); d.rotation.z = Math.PI / 2; }
// 문 위 살창(홍살)
for (let i = -9; i <= 9; i++) box(0.06, PH - DOOR_H - 0.45, 0.06, M.beam, i * 0.22, (DOOR_H + 0.47 + PH - 0.05) / 2 + 0.02, 0);
box(4.6, 0.5, 0.08, new THREE.MeshStandardMaterial({ color: 0x0c0b0a, roughness: 1 }), 0, DOOR_H + 0.75, -0.12);
// 문지방, 문설주
box(DOOR_W + 0.2, 0.14, 0.4, M.beam, 0, 0.07, 0);
box(0.2, DOOR_H, 0.3, M.beam, -DOOR_W / 2 - 0.1, DOOR_H / 2, 0); box(0.2, DOOR_H, 0.3, M.beam, DOOR_W / 2 + 0.1, DOOR_H / 2, 0);

// 양옆 칸: 아래는 돌 화방벽, 위는 흰 회벽 + 나무 틀
[-1, 1].forEach((s) => {
  const cx = s * 3.86, w = 2.34;
  box(w, 1.5, 0.5, M.stoneDark, cx, 0.75, 0);
  box(w, 0.14, 0.56, M.beam, cx, 1.57, 0);
  box(w, DOOR_H - 1.64, 0.16, M.plaster, cx, 1.64 + (DOOR_H - 1.64) / 2, 0);
  box(0.12, DOOR_H - 1.64, 0.2, M.beam, cx, 1.64 + (DOOR_H - 1.64) / 2, 0);
  box(w, 0.12, 0.2, M.beam, cx, 3.05, 0);
  box(w, PH - DOOR_H - 0.45, 0.14, M.plaster, cx, (DOOR_H + 0.47 + PH - 0.05) / 2 + 0.02, 0);
});

// 담장: 양옆으로 멀리 이어지다 안개에 묻힌다
[-1, 1].forEach((s) => {
  const L = 60, cx = s * (5.6 + L / 2);
  box(L, 1.1, 0.7, M.stoneDark, cx, GROUND + 0.55, 0);
  box(L, 2.0, 0.56, M.plaster, cx, GROUND + 2.1, 0);
  // 담장 기와
  const capGeo = new THREE.CylinderGeometry(0.62, 0.62, L, 3, 1);
  const cap = new THREE.Mesh(capGeo, M.tile); cap.rotation.z = Math.PI / 2; cap.rotation.x = Math.PI; cap.scale.set(0.55, 1, 1);
  cap.position.set(cx, GROUND + 3.3, 0); cap.castShadow = true; outside.add(cap);
  const rg = cyl(0.11, L, M.tile, cx, GROUND + 3.66, 0); rg.rotation.z = Math.PI / 2;
  for (let i = 0; i < L / 0.34; i++) {
    const x = s * (5.7 + i * 0.34);
    [-1, 1].forEach((f) => { const t = cyl(0.07, 0.74, M.tile, x, GROUND + 3.38, f * 0.3, outside, 8); t.rotation.x = f * 1.03; });
  }
});

// ---------- 지붕 (맞배, 처마 끝이 들린 곡선) ----------
const RW = 7.9, RIDGE_Y = 8.5, RIDGE_Z = 0, EAVE_Y = 5.55;
function roofPoint(x, s, front, out) {
  const ez = front ? 3.35 : -2.75;
  const k = Math.pow(Math.abs(x) / RW, 2.6);
  const drop = RIDGE_Y - EAVE_Y;
  const y = RIDGE_Y - drop * (1 - Math.pow(1 - s, 1.75)) + 0.85 * k * Math.pow(s, 1.5) + 0.12 * k;
  const z = RIDGE_Z + s * (ez - RIDGE_Z) + (front ? 1 : -1) * 0.35 * k * s;
  return (out || new THREE.Vector3()).set(x, y, z);
}
[true, false].forEach((front) => {
  // 암키와 바탕
  const geo = new THREE.PlaneGeometry(1, 1, 64, 18), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    roofPoint(p.getX(i) * 2 * RW, 0.5 - p.getY(i), front, v); p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const base = new THREE.Mesh(geo, M.tileBase); base.castShadow = base.receiveShadow = true; outside.add(base);
  // 수키와 줄 + 막새
  const step = 0.36, n = Math.floor((RW * 2) / step);
  for (let k = 0; k <= n; k++) {
    const x = -RW + 0.08 + k * ((RW * 2 - 0.16) / n);
    const pts = []; for (let j = 0; j <= 14; j++) { const q = roofPoint(x, j / 14 * 1.0, front); q.y += 0.06; pts.push(q); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.088, 7, false), M.tile);
    tube.castShadow = true; outside.add(tube);
    if (front) {
      const e = pts[14], cap = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.07, 14), M.tile);
      cap.rotation.x = Math.PI / 2 - 0.35; cap.position.copy(e); cap.position.z += 0.03; outside.add(cap);
    }
  }
});
// 용마루: 양 끝이 살짝 들림
{
  const pts = []; for (let j = 0; j <= 24; j++) { const x = -RW - 0.15 + (j / 24) * (RW * 2 + 0.3); pts.push(new THREE.Vector3(x, RIDGE_Y + 0.26 + 0.55 * Math.pow(Math.abs(x) / RW, 2.6), 0)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const r1 = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.3, 10), M.tile); r1.scale.set(1, 1, 0.8); r1.castShadow = true; outside.add(r1);
  const r2 = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.12, 8), M.tile); r2.position.y = 0.36; outside.add(r2);
  const white = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.31, 10), new THREE.MeshStandardMaterial({ color: 0xe6e2da, roughness: 0.9 }));
  white.scale.set(1, 0.36, 0.84); white.position.y = (RIDGE_Y + 0.26) * 0.64 - 0.16; outside.add(white);
}
// 서까래: 처마 밑으로 내민 둥근 나무, 끝은 흰 마구리
{
  const v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let x = -RW + 0.3; x <= RW - 0.3; x += 0.42) {
    [true, false].forEach((front) => {
      roofPoint(x, 0.96, front, v); roofPoint(x, 0.42, front, w);
      v.y -= 0.2; w.y -= 0.2;
      const len = v.distanceTo(w), r = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, len, 10), M.wood);
      r.position.copy(v).add(w).multiplyScalar(0.5);
      r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().sub(w).normalize());
      r.castShadow = true; outside.add(r);
      if (front) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.02, 12), M.end); e.position.copy(v); e.quaternion.copy(r.quaternion); outside.add(e); }
    });
  }
  // 박공(옆면 삼각 널)
  [-1, 1].forEach((s) => {
    const sh = new THREE.Shape(); sh.moveTo(-2.3, PH + 0.3); sh.lineTo(2.9, PH + 0.3); sh.lineTo(0, RIDGE_Y - 0.1); sh.closePath();
    const g = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: C.woodDark, roughness: 0.9, side: THREE.DoubleSide }));
    g.rotation.y = -Math.PI / 2; g.position.x = s * 5.9; outside.add(g);
  });
}

// ---------- 현판 孔明 ----------
const plaqueTex = canvasTex(1024, 440, (g, w, h) => drawPlaque(g, w, h));
function drawPlaque(g, w, h) {
  g.fillStyle = '#0b0a09'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d9d2c2'; g.lineWidth = 5; g.strokeRect(30, 30, w - 60, h - 60);
  g.lineWidth = 1.5; g.strokeRect(44, 44, w - 88, h - 88);
  g.fillStyle = '#efe9dc'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '500 250px "Noto Serif KR", "Nanum Myeongjo", serif';
  g.fillText('孔', w * 0.29, h * 0.53); g.fillText('明', w * 0.71, h * 0.53);
}
{
  const p = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.08, 0.1), [M.beam, M.beam, M.beam, M.beam, new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.55 }), M.beam]);
  board.castShadow = true; p.add(board);
  p.position.set(0, DOOR_H + 1.02, 0.5); p.rotation.x = 0.2; outside.add(p);
  document.fonts.load('500 250px "Noto Serif KR"', '孔明').then(() => {
    const c = plaqueTex.image; drawPlaque(c.getContext('2d'), c.width, c.height); plaqueTex.needsUpdate = true; dirty = true;
  }).catch(() => {});
}

// ---------- 문짝 ----------
const leaves = [];
[-1, 1].forEach((s) => {
  const pivot = new THREE.Group(); pivot.position.set(s * DOOR_W / 2, 0.14, 0); outside.add(pivot);
  const W = DOOR_W / 2 - 0.012, H = DOOR_H - 0.16, T = 0.13;
  const leaf = new THREE.Group(); leaf.position.x = -s * W / 2; pivot.add(leaf);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), M.door); slab.position.y = H / 2; slab.castShadow = slab.receiveShadow = true; leaf.add(slab);
  slab.userData.door = true;
  // 테두리 널
  [[W, 0.16, 0, 0.08], [W, 0.16, 0, H - 0.08]].forEach(([w, h, x, y]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, T + 0.03), M.beam); b.position.set(x, y, 0); leaf.add(b); });
  // 띠쇠 세 줄 + 광두정
  [0.72, H / 2, H - 0.72].forEach((y) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 0.19, T + 0.035), M.iron); band.position.set(0, y, 0); band.castShadow = true; leaf.add(band);
    for (let k = 0; k < 6; k++) {
      const st = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.brass);
      st.rotation.x = Math.PI / 2; st.position.set(-W / 2 + 0.2 + k * ((W - 0.4) / 5), y, T / 2 + 0.017); leaf.add(st);
    }
  });
  // 문고리: 국화정 + 둥근 고리
  const hx = s * (W / 2 - 0.3); // -hx = 안쪽(가운데) 가장자리
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.03, 20), M.brass); base.rotation.x = Math.PI / 2; base.position.set(-hx, H * 0.47, T / 2 + 0.03); leaf.add(base);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.brass); dome.rotation.x = Math.PI / 2; dome.position.set(-hx, H * 0.47, T / 2 + 0.045); leaf.add(dome);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.024, 12, 40), M.brass); ring.position.set(-hx, H * 0.47 - 0.2, T / 2 + 0.07); ring.castShadow = true; leaf.add(ring);
  leaf.traverse((o) => { if (o.isMesh) o.userData.door = true; });
  leaves.push({ pivot, s });
});
// 문간(문 뒤 짧은 통로): 열린 문 옆으로 하늘 벽 뒤가 보이지 않게
{
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0a09, roughness: 1 });
  const d = Math.abs(BACK_Z) + 0.2;
  box(0.1, DOOR_H + 0.2, d, dark, -DOOR_W / 2 - 0.2, DOOR_H / 2, -d / 2 - 0.1);
  box(0.1, DOOR_H + 0.2, d, dark, DOOR_W / 2 + 0.2, DOOR_H / 2, -d / 2 - 0.1);
  box(DOOR_W + 0.5, 0.1, d, dark, 0, DOOR_H + 0.15, -d / 2 - 0.1);
}

// 바깥 빛
const hemi = new THREE.HemisphereLight(0xffffff, 0xd9d4c8, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff6ea, 2.1);
sun.position.set(-9, 16, 13); sun.target.position.set(0, 3, 0); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -4, near: 1, far: 50 });
// 문 틈으로 새어 나오는 따뜻한 빛
const spill = new THREE.PointLight(C.warm, 0, 14, 1.6); spill.position.set(0, 2.6, -2.2); scene.add(spill);

// =====================================================================
// 2) 안: 넓고 어두운 전시실
// =====================================================================
const HZ0 = BACK_Z - 0.1, HZ1 = -33, HW = 15, HH = 8.2;
const slatTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#1b1613'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, 0, 5, h); g.fillStyle = 'rgba(255,235,210,.035)'; g.fillRect(x + 5, 0, 3, h); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,240,220,${rnd() * 0.03})`; g.fillRect(rnd() * w, rnd() * h, 1, 6 + rnd() * 18); }
}, [1, 1]);
const wallMat = (rx) => { const t = slatTex.clone(); t.needsUpdate = true; t.repeat.set(rx, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.96, side: THREE.DoubleSide }); };
const floorTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#14110f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(255,255,255,${0.008 + rnd() * 0.02})`; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, i * 64, w, 2); }
}, [6, 10]);
{
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HZ0 - HZ1), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.34, metalness: 0.1 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (HZ0 + HZ1) / 2); fl.receiveShadow = true; hall.add(fl);
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HZ0 - HZ1), new THREE.MeshStandardMaterial({ color: 0x070606, roughness: 1 }));
  ce.rotation.x = Math.PI / 2; ce.position.set(0, HH, (HZ0 + HZ1) / 2); hall.add(ce);
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HH), wallMat(15)); bk.position.set(0, HH / 2, HZ1); hall.add(bk);
  [-1, 1].forEach((s) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(HZ0 - HZ1, HH), wallMat(15)); w.rotation.y = s * -Math.PI / 2; w.position.set(s * HW, HH / 2, (HZ0 + HZ1) / 2); hall.add(w); });
  // 앞벽(문 자리만 뚫림)
  const s = new THREE.Shape(); s.moveTo(-HW, 0); s.lineTo(HW, 0); s.lineTo(HW, HH); s.lineTo(-HW, HH); s.closePath();
  const ho = new THREE.Path(); ho.moveTo(-DOOR_W / 2 - 0.2, 0); ho.lineTo(-DOOR_W / 2 - 0.2, DOOR_H + 0.15); ho.lineTo(DOOR_W / 2 + 0.2, DOOR_H + 0.15); ho.lineTo(DOOR_W / 2 + 0.2, 0); ho.closePath(); s.holes.push(ho);
  const fr = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: 0x0d0b0a, roughness: 1, side: THREE.DoubleSide })); fr.position.z = HZ0; hall.add(fr);
  // 통로 바닥
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W + 0.4, 3.4), new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.6 }));
  pf.rotation.x = -Math.PI / 2; pf.position.set(0, 0.001, -1.55); pf.receiveShadow = true; hall.add(pf);
}

// 빛기둥 질감
const coneTex = canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const pedMat = new THREE.MeshStandardMaterial({ color: 0x1d1b19, roughness: 0.55, metalness: 0.05 });
const pedTop = new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.4 });

// 작품 자리 (HALL 번호 → 위치·좌대)
const SLOTS = [
  { i: 1, x: -6.3, z: -17.5, ped: [2.0, 0.5, 1.3], h: 1.05 },         // 소목장: 낮은 대
  { i: 5, x: 6.3, z: -17.5, ped: [1.0, 1.0, 1.0], h: 0.9 },          // 모필장
  { i: 0, x: -3.7, z: -22, ped: [0.95, 1.05, 0.95], h: 0.7 },       // 조각장
  { i: 6, x: 3.7, z: -22, ped: [0.95, 1.05, 0.95], h: 0.95 },        // 하향주
  { i: 4, x: 0, z: -26.5, ped: [2.8, 0.3, 2.2], h: 2.6 },              // 대고장: 가운데 깊숙이
  { i: 2, x: -9.4, z: HZ1 + 0.5, wall: true, h: 4.3 },               // 창호장: 뒷벽
  { i: 3, x: 9.4, z: HZ1 + 0.5, wall: true, h: 4.0 },                // 단청장: 뒷벽
];
const texLoader = new THREE.TextureLoader();
const exhibits = [];   // { i, group, hit, light, label, top, view }
const spots = [];

function photoPanel(i, height, lit = true) {
  const tex = texLoader.load(GM.HALL[i].img, (t) => {
    const a = t.image.width / t.image.height; mesh.scale.set(height * a, height, 1); dirty = true;
  });
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.35, roughness: 0.85, side: THREE.DoubleSide }));
  mesh.scale.set(height, height, 1);
  return mesh;
}
// 붓 한 자루
function brush(len, hair) {
  const g = new THREE.Group();
  const bamboo = new THREE.MeshStandardMaterial({ color: 0xb9975c, roughness: 0.5 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, len, 12), bamboo); shaft.position.y = -len / 2; g.add(shaft);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.017, 0.045, 12), new THREE.MeshStandardMaterial({ color: 0x2a211b, roughness: 0.5 })); cap.position.y = -len - 0.02; g.add(cap);
  const pts = [[0.0, 0], [0.019, 0.004], [0.024, 0.03], [0.02, 0.075], [0.008, 0.12], [0.0, 0.14]].map(([r, y]) => new THREE.Vector2(r, -y));
  const tip = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 })); tip.position.y = -len - 0.04; g.add(tip);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 6, 16), new THREE.MeshStandardMaterial({ color: 0x8a2f25, roughness: 0.8 })); loop.position.y = 0.018; g.add(loop);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function brushStand() {
  const g = new THREE.Group(), wd = new THREE.MeshStandardMaterial({ color: 0x3a2a20, roughness: 0.55 });
  const b = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wd); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
  b(0.62, 0.035, 0.2, 0, 0.018, 0); b(0.03, 0.56, 0.03, -0.27, 0.3, 0); b(0.03, 0.56, 0.03, 0.27, 0.3, 0); b(0.7, 0.03, 0.035, 0, 0.56, 0);
  [[-0.16, 0.3, 0xe9e2d2], [-0.03, 0.36, 0x6b4a2e], [0.1, 0.27, 0xe9e2d2], [0.2, 0.22, 0x2b2623]].forEach(([x, len, hair]) => { const br = brush(len, hair); br.position.set(x, 0.52, 0); g.add(br); });
  g.scale.setScalar(1.5);
  return g;
}

SLOTS.forEach((sl) => {
  const g = new THREE.Group(); g.position.set(sl.x, 0, sl.z); hall.add(g);
  let top = 0, center;
  const holder = new THREE.Group(); g.add(holder);
  if (sl.wall) {
    // 벽 전시: 두께 있는 판 + 낮은 받침
    const y0 = 0.95;
    const panel = photoPanel(sl.i, sl.h); panel.position.set(0, y0 + sl.h / 2, 0.12); holder.add(panel);
    const a = sl.i === 2 ? 945 / 1400 : 1146 / 1400;
    const back = new THREE.Mesh(new THREE.BoxGeometry(sl.h * a + (sl.i === 3 ? 0.0 : 0.02), sl.h + 0.02, 0.1), new THREE.MeshStandardMaterial({ color: 0x0c0b0a, roughness: 0.8 }));
    back.position.set(0, y0 + sl.h / 2, 0.05); if (sl.i === 2) holder.add(back);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(sl.h * a + 0.9, 0.9, 0.7), pedMat); sill.position.set(0, 0.45, 0.2); sill.receiveShadow = true; g.add(sill);
    top = y0 + sl.h; center = new THREE.Vector3(sl.x, y0 + sl.h / 2, sl.z + 0.12);
  } else {
    const [pw, ph, pd] = sl.ped;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), pedMat); ped.position.y = ph / 2; ped.castShadow = ped.receiveShadow = true; g.add(ped);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.04, 0.03, pd + 0.04), pedTop); cap.position.y = ph + 0.015; cap.receiveShadow = true; g.add(cap);
    holder.position.y = ph + 0.03;
    if (sl.i === 5) holder.add(brushStand());
    else { const p = photoPanel(sl.i, sl.h); p.position.y = sl.h / 2; p.castShadow = true; holder.add(p); holder.userData.photo = p; }
    top = ph + 0.03 + sl.h; center = new THREE.Vector3(sl.x, ph + sl.h / 2, sl.z);
  }
  // 보이지 않는 누름 영역
  const hw = sl.wall ? 2.6 : Math.max(sl.ped[0], 1.3), hh = top + 0.1;
  const hit = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, sl.wall ? 0.8 : Math.max(sl.ped[2], 1.2)), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(0, hh / 2, 0.1); hit.userData.ex = sl.i; g.add(hit);
  // 위에서 내려오는 조명
  const lp = new THREE.Vector3(sl.x, HH - 0.3, sl.z + (sl.wall ? 4.2 : 1.1));
  const sp = new THREE.SpotLight(C.warm, 0, 16, sl.wall ? 0.46 : (sl.i === 4 ? 0.32 : 0.24), 0.85, 1.7);
  sp.position.copy(lp); sp.target.position.copy(center); scene.add(sp, sp.target);
  sp.userData.base = sl.wall ? 520 : (sl.i === 4 ? 460 : 300);
  if (!small.matches && !sl.wall) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0006; sp.shadow.camera.near = 2; sp.shadow.camera.far = 12; }
  spots.push(sp);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 20), new THREE.MeshBasicMaterial({ color: 0xfff1dc })); lamp.position.set(lp.x, HH - 0.04, lp.z); hall.add(lamp);
  // 빛기둥
  const len = lp.distanceTo(center) + 0.6, rad = Math.tan(sp.angle) * len;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 40, 1, true), new THREE.MeshBasicMaterial({ color: C.warm, map: coneTex, transparent: true, opacity: 0.03, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  cone.position.copy(lp).add(center).multiplyScalar(0.5);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lp.clone().sub(center).normalize());
  hall.add(cone);
  // 가까이 볼 때 카메라 자리
  const dist = sl.wall ? 7.2 : Math.max(2.6, sl.h * 2.6 + 1.2);
  const view = { pos: new THREE.Vector3(sl.x * 0.94, center.y + 0.25, sl.z + dist), look: center.clone() };
  exhibits.push({ i: sl.i, sl, group: g, holder, hit, light: sp, cone, top: new THREE.Vector3(sl.x, top + 0.28, sl.z), center, view, hot: 0 });
});

// 받은 GLB를 좌대 위에 올린다
const gltf = new GLTFLoader();
Object.entries(MODELS).forEach(([i, m]) => {
  const ex = exhibits.find((e) => e.i === Number(i)); if (!ex) return;
  gltf.load(m.url, (res) => {
    const o = res.scene, bb = new THREE.Box3().setFromObject(o), size = bb.getSize(new THREE.Vector3());
    const k = m.h / size.y; o.scale.setScalar(k);
    bb.setFromObject(o); const c = bb.getCenter(new THREE.Vector3());
    o.position.x -= c.x; o.position.z -= c.z; o.position.y -= bb.min.y;
    if (m.rot) o.rotation.y = m.rot;
    o.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    if (ex.holder.userData.photo) ex.holder.remove(ex.holder.userData.photo);
    ex.holder.add(o); ex.model = o; dirty = true;
  }, undefined, () => {});
});

const hallAmb = new THREE.AmbientLight(0xfff0e0, 0); scene.add(hallAmb);

// =====================================================================
// 3) 카메라와 흐름
// =====================================================================
const cam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
const VIEW = {
  out: () => {
    const a = camera.aspect, half = a < 1 ? 4.7 : 8.6;
    const d = Math.max(17.5, half / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a));
    return { pos: new THREE.Vector3(0, 0.75, d), look: new THREE.Vector3(0, a < 1 ? 3.5 : 3.75, 0) };
  },
  door: () => ({ pos: new THREE.Vector3(0, 1.65, 1.4), look: new THREE.Vector3(0, 1.75, -14) }),
  hall: () => (camera.aspect < 0.8
    ? { pos: new THREE.Vector3(0, 1.9, -4.3), look: new THREE.Vector3(0, 2.6, -26) }   // 세로 화면: 뒤로 물러서 양옆 작품까지
    : { pos: new THREE.Vector3(0, 1.8, -8.6), look: new THREE.Vector3(0, 2.0, -26) }),
};
let state = 'out';              // out | entering | in | focus | exiting
let dirty = true, tw = null, doorT = 0, doorV = 0, doorTarget = 0, focusI = -1;
const mouse = new THREE.Vector2(), sway = new THREE.Vector2();
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function setView(v) { cam.pos.copy(v.pos); cam.look.copy(v.look); }
// 여러 지점을 부드럽게 지나는 카메라 이동
function travel(views, dur, done) {
  if (calm.matches) { setView(views[views.length - 1]); tw = null; done && done(); dirty = true; return; }
  const pc = new THREE.CatmullRomCurve3(views.map((v) => v.pos), false, 'catmullrom', 0.3);
  const lc = new THREE.CatmullRomCurve3(views.map((v) => v.look), false, 'catmullrom', 0.3);
  tw = { t0: performance.now(), dur, pc, lc, done };
}
function fit() {
  const w = hero.clientWidth, h = hero.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = state === 'out' ? 42 : THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(40)) / camera.aspect)), 46, 96);
  camera.updateProjectionMatrix();
  if (!tw) { if (state === 'out') setView(VIEW.out()); else if (state === 'in') setView(VIEW.hall()); }
  dirty = true;
}
function setState(s) {
  state = s; hero.dataset.state = s;
  hero.classList.toggle('entered', s === 'in' || s === 'focus');
  GM.onState && GM.onState(s);
}

function enter() {
  if (state !== 'out') return;
  setState('entering'); doorTarget = 1;
  const fovFrom = camera.fov; fit(); const fovTo = camera.fov; camera.fov = fovFrom; camera.updateProjectionMatrix();
  setTimeout(() => {
    travel([VIEW.out(), VIEW.door(), VIEW.hall()], 3600, () => { setState('in'); document.getElementById('ms-exit').focus({ preventScroll: true }); });
    if (tw) tw.fov = [fovFrom, fovTo];
    else { camera.fov = fovTo; camera.updateProjectionMatrix(); }
  }, calm.matches ? 0 : 700);
}
function leave() {
  if (state !== 'in') return;
  setState('exiting');
  const fovFrom = camera.fov;
  travel([VIEW.hall(), VIEW.door(), VIEW.out()], 3000, () => { doorTarget = 0; setState('out'); fit(); document.getElementById('h3-enter').focus({ preventScroll: true }); });
  if (tw) tw.fov = [fovFrom, 42];
}
function focus(i) {
  if (state !== 'in') return;
  const ex = exhibits.find((e) => e.i === i); if (!ex) return;
  setState('focus'); focusI = i;
  travel([{ pos: cam.pos.clone(), look: cam.look.clone() }, ex.view], 1300, () => GM.openRoom(i));
}
addEventListener('gm:roomclose', () => {
  if (state !== 'focus') return;
  focusI = -1;
  travel([{ pos: cam.pos.clone(), look: cam.look.clone() }, VIEW.hall()], 1200, () => setState('in'));
  dirty = true;
});
GM.enter = enter; GM.leave = leave; GM.focus = focus; GM.step = () => step(performance.now());
GM.peek = (k, door = 1) => {   // 확인용: 들어가는 길의 k(0~1) 지점을 바로 본다
  const vs = [VIEW.out(), VIEW.door(), VIEW.hall()];
  new THREE.CatmullRomCurve3(vs.map((v) => v.pos), false, 'catmullrom', 0.3).getPoint(k, cam.pos);
  new THREE.CatmullRomCurve3(vs.map((v) => v.look), false, 'catmullrom', 0.3).getPoint(k, cam.look);
  doorT = doorTarget = door; doorV = 0; tw = null; dirty = true;
};

// ---------- 누르기·올리기 ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const doorMeshes = []; leaves.forEach((l) => l.pivot.traverse((o) => { if (o.isMesh) doorMeshes.push(o); }));
let hoverEx = -1, hoverDoor = false;
function pick(e) {
  const r = canvas.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  mouse.copy(ptr);
  ray.setFromCamera(ptr, camera);
  if (state === 'out') { hoverDoor = ray.intersectObjects(doorMeshes, false).length > 0; hoverEx = -1; }
  else if (state === 'in') { const h = ray.intersectObjects(exhibits.map((x) => x.hit), false)[0]; hoverEx = h ? h.object.userData.ex : -1; hoverDoor = false; }
  else { hoverEx = -1; hoverDoor = false; }
  canvas.style.cursor = hoverDoor || hoverEx >= 0 ? 'pointer' : '';
  dirty = true;
}
canvas.addEventListener('pointermove', pick);
canvas.addEventListener('pointerleave', () => { hoverEx = -1; hoverDoor = false; mouse.set(0, 0); });
canvas.addEventListener('click', (e) => { pick(e); if (hoverDoor) enter(); else if (hoverEx >= 0) focus(hoverEx); });

// ---------- 이름표 (HTML 버튼: 키보드로도 고를 수 있음) ----------
const labels = [...document.querySelectorAll('.h3-label')];
labels.forEach((b) => {
  const i = Number(b.dataset.i);
  b.addEventListener('click', () => focus(i));
  b.addEventListener('pointerenter', () => { hoverEx = i; dirty = true; });
  b.addEventListener('pointerleave', () => { hoverEx = -1; dirty = true; });
  b.addEventListener('focus', () => { hoverEx = i; dirty = true; });
  b.addEventListener('blur', () => { hoverEx = -1; dirty = true; });
});
const pv = new THREE.Vector3();
function placeLabels() {
  const w = hero.clientWidth, h = hero.clientHeight;
  exhibits.forEach((ex) => {
    const b = labels.find((l) => Number(l.dataset.i) === ex.i); if (!b) return;
    pv.copy(ex.top).project(camera);
    b.style.transform = `translate(-50%, -100%) translate(${((pv.x + 1) / 2 * w).toFixed(1)}px, ${((1 - pv.y) / 2 * h).toFixed(1)}px)`;
    b.classList.toggle('hot', hoverEx === ex.i);
  });
}

// ---------- 그리기 ----------
const colPaper = new THREE.Color(C.paper), colInk = new THREE.Color(C.ink);
let visible = true, last = performance.now();
new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true; }, { threshold: 0.02 }).observe(hero);
function frame(now) { requestAnimationFrame(frame); step(now); }
function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!visible || GM.roomOpen()) return;
  let moving = false;
  // 문: 묵직한 스프링 (끝에서 살짝 더 열렸다 자리 잡음)
  if (Math.abs(doorTarget - doorT) > 0.0005 || Math.abs(doorV) > 0.0005) {
    if (calm.matches) { doorT = doorTarget; doorV = 0; }
    else { doorV += ((doorTarget - doorT) * 9 - doorV * 4.6) * dt; doorT += doorV * dt; }
    moving = true;
  }
  const hov = state === 'out' && hoverDoor ? 0.045 : 0;
  leaves.forEach((l) => { l.pivot.rotation.y = -l.s * Math.max(doorT, hov) * 1.78; });
  // 카메라 이동
  if (tw) {
    const t = Math.min(1, (now - tw.t0) / tw.dur), k = ease(t);
    tw.pc.getPoint(k, cam.pos); tw.lc.getPoint(k, cam.look);
    if (tw.fov) { camera.fov = tw.fov[0] + (tw.fov[1] - tw.fov[0]) * k; camera.updateProjectionMatrix(); }
    if (t >= 1) { const d = tw.done; tw = null; d && d(); }
    moving = true;
  }
  // 마우스를 따라 시점이 살짝 움직임
  const amp = state === 'in' ? 0.55 : state === 'out' ? 0.5 : 0;
  const sx = calm.matches ? 0 : mouse.x * amp, sy = calm.matches ? 0 : mouse.y * amp * 0.45;
  if (Math.abs(sx - sway.x) > 0.001 || Math.abs(sy - sway.y) > 0.001) { sway.x += (sx - sway.x) * Math.min(1, dt * 3); sway.y += (sy - sway.y) * Math.min(1, dt * 3); moving = true; }
  camera.position.set(cam.pos.x + sway.x, cam.pos.y + sway.y, cam.pos.z);
  camera.lookAt(cam.look);
  // 바깥(0) ↔ 안(1) 섞기: 안개·빛
  const mix = THREE.MathUtils.smoothstep(-camera.position.z, -9, 2.5);
  scene.fog.color.copy(colPaper).lerp(colInk, mix); scene.background.copy(scene.fog.color);
  scene.fog.near = 24 + (9 - 24) * mix; scene.fog.far = 80 + (64 - 80) * mix;
  hemi.intensity = 1.15 * (1 - mix) + 0.02 * mix; sun.intensity = 2.1 * (1 - mix);
  hallAmb.intensity = 0.2 * mix; scene.environmentIntensity = 0.35 * (1 - mix) + 0.1 * mix;
  spill.intensity = Math.min(1, doorT * 1.4) * (1 - mix) * 26;
  renderer.toneMappingExposure = 1.05 + 0.15 * mix;
  exhibits.forEach((ex) => {
    const want = (hoverEx === ex.i || focusI === ex.i) ? 1 : 0;
    if (Math.abs(want - ex.hot) > 0.002) { ex.hot += (want - ex.hot) * Math.min(1, dt * 6); moving = true; }
    const dim = focusI >= 0 && focusI !== ex.i ? 0.35 : 1;
    ex.light.intensity = ex.light.userData.base * (0.16 + 0.84 * mix) * (1 + 0.55 * ex.hot) * dim;
    ex.cone.material.opacity = (0.026 + 0.03 * ex.hot) * dim;
    if (ex.model && focusI === ex.i && !calm.matches) { ex.model.rotation.y += dt * 0.25; moving = true; }
  });
  if (!moving && !dirty) return;
  dirty = false;
  renderer.render(scene, camera);
  if (state === 'in' || state === 'focus' || state === 'entering' || state === 'exiting') placeLabels();
}

addEventListener('resize', fit);
document.getElementById('h3-enter').addEventListener('click', enter);
document.getElementById('ms-exit').addEventListener('click', leave);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && state === 'in' && !GM.roomOpen() && !document.querySelector('dialog[open]')) leave(); });

setState('out'); fit(); setView(VIEW.out());
renderer.compile(scene, camera);
hero.classList.add('ready3d'); GM.ready3d = true;
requestAnimationFrame(frame);
