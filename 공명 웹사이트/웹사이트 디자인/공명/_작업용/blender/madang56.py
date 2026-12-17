# 공명 v55 — 근정전 권역의 질서(중심축 · 월대 · 좌우 행각) 아래로 깊이가 다른 세 마당이 내려가는 공방. 선 그림용 모델.
# 좌표(블렌더): X 가로, -Y 가 보는 쪽(정면), Z 위. 단위 m.
# 내보내는 것(models/hanok53.glb): House(면), Hard(꺾이는 모서리 선), Soft(같은 면 안의 줄눈 · 격자 선)
import bpy, bmesh, math, os
import numpy as np

ROOT = r'C:\Users\admin\Desktop\실전 AX프로젝트\공명 웹사이트\웹사이트 디자인\공명'
BAKE = globals().get('BAKE', True)
SAMPLES = globals().get('SAMPLES', 96)
G = 0.5                                   # 면을 나누는 격자 크기
B = 0.55                                  # 기단 높이
V = []; F = []

def Q(pts, want=None):
    pts = [tuple(float(c) for c in p) for p in pts]
    if want is not None:
        a = np.array(pts[1]) - np.array(pts[0]); b = np.array(pts[-1]) - np.array(pts[0])
        if np.dot(np.cross(a, b), want) < 0: pts = pts[::-1]
    n = len(V); V.extend(pts); F.append(tuple(range(n, n + len(pts))))

def cuts(a0, a1, extra=(), g=None):
    g = G if g is None else g
    ks = sorted(set([a0, a1] + [e for e in extra if a0 < e < a1])); out = [ks[0]]
    for p, q in zip(ks, ks[1:]):
        n = max(1, math.ceil((q - p) / g - 1e-6)) if g else 1
        out += [p + (q - p) * (i + 1) / n for i in range(n)]
    return out

def wall(n, c, a0, a1, b0, b1, sg, holes=(), g=None):
    """축 n(0=x,1=y,2=z)에 수직인 판. 나머지 두 축(오름차순) a, b 범위. holes=[(a0,a1,b0,b1)] 는 뚫는다. sg=바깥 방향 부호."""
    ax = [i for i in range(3) if i != n]
    As = cuts(a0, a1, [h[0] for h in holes] + [h[1] for h in holes], g); Bs = cuts(b0, b1, [h[2] for h in holes] + [h[3] for h in holes], g)
    want = [0, 0, 0]; want[n] = sg
    for i in range(len(As) - 1):
        for j in range(len(Bs) - 1):
            ca, cb = (As[i] + As[i + 1]) / 2, (Bs[j] + Bs[j + 1]) / 2
            if any(h[0] < ca < h[1] and h[2] < cb < h[3] for h in holes): continue
            c4 = []
            for (u, v) in ((As[i], Bs[j]), (As[i + 1], Bs[j]), (As[i + 1], Bs[j + 1]), (As[i], Bs[j + 1])):
                p = [0, 0, 0]; p[n] = c; p[ax[0]] = u; p[ax[1]] = v; c4.append(p)
            Q(c4, want)

def box(x0, x1, y0, y1, z0, z1, skip=(), only=None, g=None):
    for name, n, c, sg in (('-x', 0, x0, -1), ('+x', 0, x1, 1), ('-y', 1, y0, -1), ('+y', 1, y1, 1), ('-z', 2, z0, -1), ('+z', 2, z1, 1)):
        if name in skip or (only is not None and name not in only): continue
        r = [(x0, x1), (y0, y1), (z0, z1)]; a, b = [r[i] for i in range(3) if i != n]
        wall(n, c, a[0], a[1], b[0], b[1], sg, g=g)

def frame(d):
    d = np.array(d, float); d /= np.linalg.norm(d)
    up = np.array((0, 0, 1.0)) if abs(d[2]) < 0.9 else np.array((1.0, 0, 0))
    s = np.cross(d, up); s /= np.linalg.norm(s); return d, s, np.cross(s, d)

def tube(p0, p1, r0, r1, seg=10, n=1, fr=None):
    p0, p1 = np.array(p0, float), np.array(p1, float); d, s, u = fr or frame(p1 - p0)
    def pt(a, t): return p0 + (p1 - p0) * t + (s * math.cos(a) + u * math.sin(a)) * (r0 + (r1 - r0) * t)
    for k in range(seg):
        a0, a1 = 2 * math.pi * k / seg, 2 * math.pi * (k + 1) / seg
        for j in range(n):
            t0, t1 = j / n, (j + 1) / n
            q = [pt(a0, t0), pt(a1, t0), pt(a1, t1), pt(a0, t1)]
            Q(q, np.mean(q, axis=0) - (p0 + (p1 - p0) * (t0 + t1) / 2))

def disc(c, axis, r, seg, rings=1):
    c = np.array(c, float); d, s, u = frame(axis)
    for k in range(seg):
        a0, a1 = 2 * math.pi * k / seg, 2 * math.pi * (k + 1) / seg
        e = lambda a, rr: c + (s * math.cos(a) + u * math.sin(a)) * rr
        Q([c, e(a0, r / rings), e(a1, r / rings)], d)
        for i in range(1, rings): Q([e(a0, r * i / rings), e(a1, r * i / rings), e(a1, r * (i + 1) / rings), e(a0, r * (i + 1) / rings)], d)

def lathe(c, axis, prof, seg=14):
    c = np.array(c, float); fr = frame(axis)
    for (r0, t0), (r1, t1) in zip(prof, prof[1:]): tube(c + fr[0] * t0, c + fr[0] * t1, r0, r1, seg, 1, fr)

def blob(c, rx, ry, rz, seg=10, rings=5):
    c = np.array(c, float)
    def pt(i, k):
        th = math.pi * i / rings; ph = 2 * math.pi * k / seg
        return c + np.array((rx * math.sin(th) * math.cos(ph), ry * math.sin(th) * math.sin(ph), rz * math.cos(th)))
    for i in range(rings):
        for k in range(seg):
            q = [pt(i, k), pt(i, k + 1), pt(i + 1, k + 1), pt(i + 1, k)]
            if i == 0: q = [q[0], q[2], q[3]]
            if i == rings - 1: q = [q[0], q[1], q[2]]
            Q(q, np.mean(q, axis=0) - c)

def beam(p0, p1, w, h, caps=True):
    p0, p1 = np.array(p0, float), np.array(p1, float); d, s, u = frame(p1 - p0); c = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    for k in range(4):
        (a0, b0), (a1, b1) = c[k], c[(k + 1) % 4]
        q = [p0 + s * a0 + u * b0, p1 + s * a0 + u * b0, p1 + s * a1 + u * b1, p0 + s * a1 + u * b1]
        Q(q, np.mean(q, axis=0) - (p0 + p1) / 2)
    if caps:
        Q([p0 + s * a + u * b for a, b in c], -d); Q([p1 + s * a + u * b for a, b in c], d)

def lattice(x0, x1, z0, z1, y, nv, hz, t=0.028, d=0.045):
    """정면(-y)을 보는 살창: 세로 살 nv 개, 가로 살은 hz 높이(0~1)에. 뒤에 종이 한 장."""
    for i in range(nv):
        x = x0 + (x1 - x0) * (i + 1) / (nv + 1); box(x - t / 2, x + t / 2, y, y + d, z0, z1, only=('-y', '-x', '+x'), g=0)
    for h in hz:
        z = z0 + (z1 - z0) * h; box(x0, x1, y - 0.004, y + d, z - t / 2, z + t / 2, only=('-y', '-z', '+z'), g=0)
    wall(1, y + d, x0, x1, z0, z1, -1)

def sash(x0, x1, z0, z1, y, nv=7, panel=0.0, f=0.07):
    """문짝 한 장: 울거미 + 살 (+ 아래 청판)."""
    box(x0, x0 + f, y - 0.03, y + 0.06, z0, z1, skip=('+y',), g=0); box(x1 - f, x1, y - 0.03, y + 0.06, z0, z1, skip=('+y',), g=0)
    box(x0 + f, x1 - f, y - 0.03, y + 0.06, z1 - f, z1, skip=('+y', '-x', '+x'), g=0); box(x0 + f, x1 - f, y - 0.03, y + 0.06, z0, z0 + f, skip=('+y', '-x', '+x'), g=0)
    zb = z0 + f
    if panel:
        zb = z0 + f + panel
        wall(1, y, x0 + f, x1 - f, z0 + f, zb - f, -1, g=0); box(x0 + f, x1 - f, y - 0.03, y + 0.06, zb - f, zb, skip=('+y', '-x', '+x'), g=0)
    lattice(x0 + f, x1 - f, zb, z1 - f, y, nv, (0.12, 0.2, 0.46, 0.54, 0.8, 0.88))
import random
# ================= v53: 전통 장인의 집 =================
# 축대 위 마당(YD), 돌담과 대문, 왼쪽 작업채, 가운데 팔작지붕 안채(왼쪽 두 칸 대청, 오른쪽 두 칸 방과 툇마루), 평상·디딤돌·소나무.
YD, KB, FL, CT = 0.6, 1.2, 1.7, 4.2        # 마당, 기단 윗면, 마루, 기둥 머리
XM = 1.6                                     # 안채 가운데

def stones(y, x0, x1, rows, wmin, wmax, seed=1, sg=-1):
    """y 에 선 돌쌓기 면. 줄(rows)마다 돌 너비가 달라 줄눈이 어긋난다."""
    rn = random.Random(seed); js = []
    for _ in rows:
        xs = [x0]
        while True:
            nx_ = xs[-1] + rn.uniform(wmin, wmax)
            if nx_ > x1 - wmin * 0.6: break
            xs.append(nx_)
        xs.append(x1); js.append(xs)
    for r, (z0, z1) in enumerate(rows):
        xs = js[r]; below = js[r - 1] if r > 0 else []; above = js[r + 1] if r + 1 < len(rows) else []
        for a, b in zip(xs, xs[1:]):
            bot = [a] + [j for j in below if a + 1e-4 < j < b - 1e-4] + [b]
            top = [b] + [j for j in reversed(above) if a + 1e-4 < j < b - 1e-4] + [a]
            Q([(x, y, z0) for x in bot] + [(x, y, z1) for x in top], (0, sg, 0))

def planks(x0, x1, z0, z1, y, n, sg=-1):
    for i in range(n):
        xa, xb = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        Q([(xa, y, z0), (xb, y, z0), (xb, y, z1), (xa, y, z1)], (0, sg, 0))

def leaf(hx, hy, ang, w, z0, z1, n=4):
    """열린 판문 한 짝(돌쩌귀 hx,hy 에서 ang 방향으로)."""
    d = np.array((math.cos(ang), math.sin(ang)))
    for i in range(n):
        a = np.array((hx, hy)) + d * w * i / n; b = np.array((hx, hy)) + d * w * (i + 1) / n
        Q([(a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1), (a[0], a[1], z1)])
    nrm = np.array((d[1], -d[0])) * 0.03
    for zz in (z0 + (z1 - z0) * 0.22, z0 + (z1 - z0) * 0.78):                      # 띠장
        a = np.array((hx, hy)) + d * 0.04 + nrm; b = np.array((hx, hy)) + d * (w - 0.04) + nrm
        Q([(a[0], a[1], zz - 0.05), (b[0], b[1], zz - 0.05), (b[0], b[1], zz + 0.05), (a[0], a[1], zz + 0.05)])

def gable(x, sg, yc, D, ze, zr, y0, y1, zb, p=1.55, n=8):
    def rz(y):
        s = min(1.0, abs(y - yc) / D); return zr - (zr - ze) * (1 - (1 - s) ** p) - 0.16
    for i in range(n):
        ya, yb = y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n
        Q([(x, ya, zb), (x, yb, zb), (x, yb, max(zb, rz(yb))), (x, ya, max(zb, rz(ya)))], (sg, 0, 0))

def tiles(P, xa, xb, sa0, sa1, sb0, sb1, w):
    """기왓골 한 칸: 암키와 바닥 + 볼록한 수키와."""
    up = (0, 0, 1); xc = (xa + xb) / 2; h = 0.078 * w / 0.34
    Q([P(xa, sa0), P(xb, sb0), P(xb, sb1), P(xa, sa1)], up)
    pr = [(-0.3 * w, 0.0), (-0.17 * w, h), (0.17 * w, h), (0.3 * w, 0.0)]
    f = lambda d, s0_, s1_: None
    for (da, ha), (db, hb) in zip(pr, pr[1:]):
        ta, tb = (da + w / 2) / w, (db + w / 2) / w
        a0, a1 = sa0 + (sb0 - sa0) * ta, sa1 + (sb1 - sa1) * ta; b0, b1 = sa0 + (sb0 - sa0) * tb, sa1 + (sb1 - sa1) * tb
        Q([P(xc + da, a0, ha), P(xc + db, b0, hb), P(xc + db, b1, hb), P(xc + da, a1, ha)], up)

# ---------- 맞배지붕 (작업채 · 대문 · 담장 기와) ----------
def roof(x0, x1, yc, D, ze, zr, liftL=0.5, liftR=0.5, p=1.55, tile=0.34, ns=6, rs=1.0, caps=True):
    xm, hw = (x0 + x1) / 2, (x1 - x0) / 2
    def lift(x):
        t = (x - xm) / hw; return (liftR if t > 0 else liftL) * abs(t) ** 2.6
    nx = max(1, round((x1 - x0) / tile)); w = (x1 - x0) / nx; k = w / 0.34
    for sg in (-1, 1):
        P = lambda x, s, dz=0.0: (x, yc + sg * s * D, zr - (zr - ze) * (1 - max(0.0, 1 - s) ** p) + lift(x) * (0.3 + 0.7 * s) + dz)
        for i in range(nx):
            xa, xb = x0 + w * i, x0 + w * (i + 1); xc = (xa + xb) / 2
            for j in range(ns): tiles(P, xa, xb, j / ns, (j + 1) / ns, j / ns, (j + 1) / ns, w)
            e = np.array(P(xc, 1)); disc(e + np.array((0, sg * 0.012, 0.045 * k)), (0, sg, 0), 0.105 * k, 6)      # 수막새
            Q([P(xa, 1), P(xb, 1), P(xb, 1, -0.13 * k), P(xa, 1, -0.13 * k)], (0, sg, 0))
        for xe, sx in ((x0, -1), (x1, 1)):                                                                    # 박공널
            for j in range(ns):
                s0, s1 = j / ns, (j + 1) / ns
                Q([P(xe, s0, 0.06 * rs), P(xe, s1, 0.06 * rs), P(xe, s1, -0.3 * rs), P(xe, s0, -0.3 * rs)], (sx, 0, 0))
    nr = max(3, nx // 3)                                                                                      # 용마루
    for i in range(nr):
        xa, xb = x0 - 0.1 * rs + (x1 - x0 + 0.2 * rs) * i / nr, x0 - 0.1 * rs + (x1 - x0 + 0.2 * rs) * (i + 1) / nr
        za, zb = zr + lift(min(max(xa, x0), x1)) * 0.3 + 0.19 * rs, zr + lift(min(max(xb, x0), x1)) * 0.3 + 0.19 * rs
        beam((xa, yc, za), (xb, yc, zb), 0.3 * rs, 0.36 * rs, caps=(i in (0, nr - 1)))
        beam((xa, yc, za + 0.22 * rs), (xb, yc, zb + 0.22 * rs), 0.2 * rs, 0.09 * rs, caps=(i in (0, nr - 1)))
    if caps:
        for xe, sx, lf in ((x0, -1, liftL), (x1, 1, liftR)):                                                  # 망와
            box(xe - 0.18 * rs + sx * 0.05, xe + 0.18 * rs + sx * 0.05, yc - 0.18 * rs, yc + 0.18 * rs, zr + lf * 0.3 + 0.3 * rs, zr + lf * 0.3 + 0.7 * rs, g=0)

# ---------- 팔작지붕 (안채): 위는 맞배, 아래는 네 귀로 벌어지고 추녀가 들린다 ----------
def paljak(xm, yc, hwR, D, ze, zr, s0=0.5, L=0.75, p=1.5, tile=0.36, ns=6):
    nR = max(1, round(hwR / tile)); w = hwR / nR
    nE = max(1, round((1 - s0) * D / w)); flare = nE * w; hwE = hwR + flare
    m0 = max(1, round(s0 * D / tile)); wy = s0 * D / m0; mT = round(D / wy)
    zf = lambda s: zr - (zr - ze) * (1 - max(0.0, 1 - s) ** p)
    lf = lambda x, y: L * (min(1.0, abs(x - xm) / hwE) * min(1.0, abs(y - yc) / D)) ** 2.6
    st = lambda x: max(0.0, s0 + (abs(x - xm) - hwR) / flare * (1 - s0)) if abs(x - xm) > hwR + 1e-9 else 0.0
    su = lambda y: max(s0, abs(y - yc) / D)
    k = w / 0.34
    for sg in (-1, 1):                                                                                        # 앞 · 뒤 물매
        def P(x, s, dz=0.0, sg=sg):
            y = yc + sg * s * D; return (x, y, zf(s) + lf(x, y) + dz)
        for i in range(-(nR + nE), nR + nE):
            xa, xb = xm + w * i, xm + w * (i + 1); xc = (xa + xb) / 2
            a, b = st(xa), st(xb); n = max(1, round(ns * (1 - st(xc))))
            for j in range(n): tiles(P, xa, xb, a + (1 - a) * j / n, a + (1 - a) * (j + 1) / n, b + (1 - b) * j / n, b + (1 - b) * (j + 1) / n, w)
            e = np.array(P(xc, 1)); disc(e + np.array((0, sg * 0.012, 0.045 * k)), (0, sg, 0), 0.105 * k, 6)
            Q([P(xa, 1), P(xb, 1), P(xb, 1, -0.14), P(xa, 1, -0.14)], (0, sg, 0))
    for sx in (-1, 1):                                                                                        # 양 옆 물매
        xu = lambda u: xm + sx * (hwR + (u - s0) / (1 - s0) * flare)
        def PS(y, u, dz=0.0, sx=sx):
            x = xu(u); return (x, y, zf(u) + lf(x, y) + dz)
        ky = wy / 0.34
        for j in range(-mT, mT):
            ya, yb = yc + wy * j, yc + wy * (j + 1); ym = (ya + yb) / 2
            a, b = su(ya), su(yb); n = max(1, round(ns * (1 - su(ym))))
            tiles(PS, ya, yb, a, 1, b, 1, wy) if n == 1 else [tiles(PS, ya, yb, a + (1 - a) * q / n, a + (1 - a) * (q + 1) / n, b + (1 - b) * q / n, b + (1 - b) * (q + 1) / n, wy) for q in range(n)]
            e = np.array(PS(ym, 1)); disc(e + np.array((sx * 0.012, 0, 0.045 * ky)), (sx, 0, 0), 0.105 * ky, 6)
            Q([PS(ya, 1), PS(yb, 1), PS(yb, 1, -0.14), PS(ya, 1, -0.14)], (sx, 0, 0))
        xg = xm + sx * hwR; zb = zf(s0) + 0.02                                                                # 합각벽
        for sg in (-1, 1):
            for q in range(4):
                sa, sb = s0 * q / 4, s0 * (q + 1) / 4
                Q([(xg, yc + sg * sa * D, zb), (xg, yc + sg * sb * D, zb), (xg, yc + sg * sb * D, max(zb, zf(sb) - 0.1)), (xg, yc + sg * sa * D, zf(sa) - 0.1)], (sx, 0, 0))
            pts = [np.array((xg, yc + sg * s * D, zf(s) + 0.13)) for s in (0.04, 0.2, 0.36, s0)]              # 내림마루
            for a, b in zip(pts, pts[1:]): beam(a, b, 0.24, 0.26)
            hp = [np.array((xu(u), yc + sg * u * D, zf(u) + lf(xu(u), yc + sg * u * D) + 0.13)) for u in (s0, s0 + (1 - s0) * 0.3, s0 + (1 - s0) * 0.6, s0 + (1 - s0) * 0.86, 1.0)]   # 추녀마루
            for a, b in zip(hp, hp[1:]): beam(a, b, 0.22, 0.24)
        box(xg - 0.19 + sx * 0.05, xg + 0.19 + sx * 0.05, yc - 0.19, yc + 0.19, zr + 0.3, zr + 0.72, g=0)         # 망와
    nr = 8                                                                                                    # 용마루
    for i in range(nr):
        xa, xb = xm - hwR - 0.1 + (2 * hwR + 0.2) * i / nr, xm - hwR - 0.1 + (2 * hwR + 0.2) * (i + 1) / nr
        beam((xa, yc, zr + 0.2), (xb, yc, zr + 0.2), 0.3, 0.38, caps=(i in (0, nr - 1)))
        beam((xa, yc, zr + 0.43), (xb, yc, zr + 0.43), 0.2, 0.09, caps=(i in (0, nr - 1)))

# ================= v55: 근정전 권역의 질서 + 아래로 내려가는 세 마당 =================
# 좌표: X 좌우, Y 진입부(0)에서 중심 전각(22~)을 바라보는 방향, Z 위. 기준층 Z=0, 마당은 -3.2 / -6.4 / -9.6.
BW = 3.2
def turn(n0, cx, cy, k):
    for q in range(n0, len(V)):
        x, y, z = V[q]
        for _ in range(k % 4): x, y = -y, x
        V[q] = (x + cx, y + cy, z)

def wing(cx, cy, k, nb, z0, fl=0.0, CW=2.6, RD=3.4, H=3.15, doors=(), rail=True, rise=1.5, lift=0.35):
    """한옥 한 채(칸 nb). 앞벽 가운데가 (cx,cy), 앞은 -Y(k=0) / +X(k=1) / -X(k=3). 앞에 회랑(툇마루) CW, 뒤로 방 RD."""
    n0 = len(V); L = nb * BW; zf = z0 + fl; zt = zf + H
    if fl > 0: box(-L / 2 - 0.3, L / 2 + 0.3, -CW - 0.3, RD + 0.2, z0, zf, skip=('-z',), g=0)
    else:
        for j in range(4): Q([(-L / 2, -CW + CW * j / 4, zf), (L / 2, -CW + CW * j / 4, zf), (L / 2, -CW + CW * (j + 1) / 4, zf), (-L / 2, -CW + CW * (j + 1) / 4, zf)], (0, 0, 1))
    for i in range(nb + 1):
        x = -L / 2 + BW * i
        box(x - 0.22, x + 0.22, -CW - 0.22, -CW + 0.22, zf, zf + 0.12, skip=('-z',), g=0)
        tube((x, -CW, zf + 0.12), (x, -CW, zt), 0.14, 0.13, 8, 1)
        box(x - 0.12, x + 0.12, -0.12, 0.12, zf, zt, skip=('+z', '-z'), g=0)
        box(x - 0.08, x + 0.08, -CW, 0, zt - 0.22, zt - 0.02, skip=('-y', '+y'), g=0)
    box(-L / 2 - 0.15, L / 2 + 0.15, -CW - 0.1, -CW + 0.1, zt - 0.24, zt, g=0); box(-L / 2 - 0.15, L / 2 + 0.15, -0.1, 0.1, zt - 0.24, zt, g=0)
    wall(1, 0, -L / 2, L / 2, zf, zt, -1, g=0)
    for i in range(nb):
        xc = -L / 2 + BW * (i + 0.5)
        if i in doors:
            box(xc - 1.48, xc + 1.48, -0.06, 0, zf, zf + 0.1, skip=('+y', '-z'), g=0); box(xc - 1.48, xc + 1.48, -0.06, 0, zf + 2.92, zf + 3.02, skip=('+y',), g=0)
        else:
            box(xc - 1.2, xc + 1.2, -0.05, 0, zf + 0.5, zf + 0.62, skip=('+y',), g=0)
            sash(xc - 1.1, xc, zf + 0.62, zf + 2.5, -0.08, nv=5); sash(xc, xc + 1.1, zf + 0.62, zf + 2.5, -0.08, nv=5)
        if rail:
            xa, xb = xc - BW / 2 + 0.14, xc + BW / 2 - 0.14
            box(xa, xb, -CW - 0.04, -CW + 0.04, zf + 0.78, zf + 0.86, skip=('-x', '+x'), g=0); box(xa, xb, -CW - 0.03, -CW + 0.03, zf + 0.3, zf + 0.36, skip=('-x', '+x'), g=0)
            for t in (1 / 3, 2 / 3):
                x_ = xa + (xb - xa) * t; box(x_ - 0.03, x_ + 0.03, -CW - 0.03, -CW + 0.03, zf + 0.36, zf + 0.78, skip=('+z', '-z'), g=0)
    wall(1, RD, -L / 2, L / 2, zf, zt, 1, g=0); wall(0, -L / 2, 0, RD, zf, zt, -1, g=0); wall(0, L / 2, 0, RD, zf, zt, 1, g=0)
    yc = (RD - CW) / 2; D = (RD + CW) / 2 + 0.8; ze = zt + 0.1; zr = ze + rise
    gable(-L / 2, -1, yc, D, ze, zr, 0, RD, zt); gable(L / 2, 1, yc, D, ze, zr, 0, RD, zt)
    roof(-L / 2 - 0.7, L / 2 + 0.7, yc, D, ze, zr, lift, lift, tile=0.45, ns=4)
    turn(n0, cx, cy, k)

def swall(x0, x1, y, z0, z1, sg, seed, k=0, cx=0, cy=0):
    """돌로 쌓은 석축 면."""
    n0 = len(V); n = max(1, round((z1 - z0) / 0.53)); rows = [(z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n) for i in range(n)]
    stones(y, x0, x1, rows, 0.7, 1.3, seed, sg); turn(n0, cx, cy, k)

def stair(x0, x1, ytop, zt, zb, n=15, run=0.32):
    """ytop 에서 -Y 쪽으로 내려가는 돌계단. 첫 단은 위 바닥(zt), 마지막 단은 아래 바닥(zb)에 닿는다."""
    r = (zt - zb) / (n + 1)
    for q in range(n): box(x0, x1, ytop - run * (q + 1), ytop - run * q, zb, zt - r * (q + 1), skip=('-z', '+y'), g=0)

def parapet(x0, x1, y, z):
    box(x0, x1, y - 0.13, y + 0.13, z + 0.5, z + 0.72, g=0)
    n = max(1, round((x1 - x0) / 3.0))
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n; box(x - 0.24, x + 0.24, y - 0.24, y + 0.24, z, z + 0.95, skip=('-z',), g=0)

Z1, Z2, Z3 = -3.2, -6.4, -9.6
# 진입 마루(돌) · 마당 바닥 · 월대 앞 마당
box(-13.6, 13.6, -7, 0, -0.5, 0, skip=('+y',), g=0)
wall(2, 0, -7, 7, 19, 22.4, 1, g=1.6); wall(2, Z1, -7, 7, 11, 19, 1, g=1.6); wall(2, Z2, -7, 7, 6, 11, 1, g=1.6); wall(2, Z3, -7, 7, 0, 6, 1, g=1.6)
# 석축: 앞(진입부 아래) · 마당 사이 · 좌우
swall(-7, 7, 0, Z3, 0, 1, 11); swall(-7, 7, 6, Z3, Z2, -1, 12); swall(-7, 7, 11, Z2, Z1, -1, 13); swall(-7, 7, 19, Z1, 0, -1, 14)
for sx, k in ((-1, 1), (1, 3)):
    for (ya, yb, zb), sd in zip(((0, 6, Z3), (6, 11, Z2), (11, 19, Z1)), (21, 22, 23)):
        # 옆 석축: y 면으로 쌓은 뒤 돌려 세운다
        if k == 1: swall(ya, yb, 7, zb, 0, 1, sd, 1, 0, 0)        # 왼쪽 (x=-9, 안쪽 +X 를 본다)
        else: swall(-yb, -ya, -7, zb, 0, 1, sd + 5, 3, 0, 0)     # 오른쪽 (x=+9, 안쪽 -X 를 본다)
# 돌계단: 기준층 → 첫 마당(왼쪽 석축), 첫 마당 → 둘째 마당(오른쪽 석축), 둘째 → 셋째(왼쪽 석축)
stair(-7, -5.2, 19, 0, Z1); stair(5.2, 7, 11, Z1, Z2); stair(-7, -5.2, 6, Z2, Z3)
# 돌난간: 계단 입구는 열어 둔다
parapet(-7, 7, -0.13, 0); parapet(-5.0, 7, 19.13, 0); parapet(-7, 5.0, 11.13, Z1); parapet(-5.0, 7, 6.13, Z2)

# 좌우 행각(회랑 + 방 일곱 칸). 조각장: 오른쪽 가까운 칸 / 소목장: 왼쪽 맞은편 칸 / 단청장: 왼쪽 뒤편
wing(9.6, 11.2, 3, 7, 0, doors=(4,)); wing(-9.6, 11.2, 1, 7, 0, doors=(2, 5))
# 아래 마당의 공방: 창호장(첫 마당 안쪽) · 대고장(첫 마당 오른쪽) · 모필장(둘째 마당 왼쪽) · 하향주(셋째 마당 안쪽)
wing(0, 16.0, 0, 3, Z1, fl=0.4, CW=1.3, RD=2.5, doors=(1,), rail=False, rise=1.2)
wing(4.3, 12.9, 3, 1, Z1, fl=0.4, CW=0.8, RD=2.5, doors=(0,), rail=False, rise=1.0, lift=0.2)
wing(-4.3, 8.5, 1, 1, Z2, fl=0.4, CW=0.8, RD=2.5, doors=(0,), rail=False, rise=1.0, lift=0.2)
wing(0, 4.2, 0, 3, Z3, fl=0.4, CW=1.3, RD=1.6, doors=(1,), rail=False, rise=1.1)

# 중심 전각: 두 단 월대 위 다섯 칸, 팔작지붕
box(-10.5, 10.5, 22.4, 35, 0, 0.5, skip=('-z',), g=0); box(-9.6, 9.6, 23.4, 34.4, 0.5, 1.0, skip=('-z',), g=0)
for q in range(3): box(-2.6, 2.6, 21.6 + 0.27 * q, 22.4, 0.167 * q, 0.167 * (q + 1), skip=('-z', '+y'), g=0); box(-2.6, 2.6, 22.6 + 0.27 * q, 23.4, 0.5 + 0.167 * q, 0.5 + 0.167 * (q + 1), skip=('-z', '+y'), g=0)
parapet(-10.5, -2.9, 22.53, 0.5); parapet(2.9, 10.5, 22.53, 0.5)
HF, HT = 1.0, 5.2
for i in range(6):
    x = -8 + BW * i
    box(x - 0.3, x + 0.3, 24.9, 25.5, HF, HF + 0.16, skip=('-z',), g=0); tube((x, 25.2, HF + 0.16), (x, 25.2, HT), 0.2, 0.18, 10, 1)
    box(x - 0.15, x + 0.15, 26.65, 26.95, HF, HT, skip=('+z', '-z'), g=0); box(x - 0.1, x + 0.1, 25.2, 26.8, HT - 0.28, HT - 0.04, skip=('-y', '+y'), g=0)
box(-8.25, 8.25, 25.08, 25.32, HT - 0.3, HT, g=0); box(-8.25, 8.25, 26.68, 26.92, HT - 0.3, HT, g=0)
wall(1, 26.8, -8, 8, HF, HT, -1, g=0); wall(0, -8, 26.8, 32.5, HF, HT, -1, g=0); wall(0, 8, 26.8, 32.5, HF, HT, 1, g=0); wall(1, 32.5, -8, 8, HF, HT, 1, g=0)
for i in range(5):
    xc = -6.4 + BW * i
    box(xc - 1.45, xc + 1.45, 26.74, 26.8, HF, HF + 0.3, skip=('+y', '-z'), g=0); box(xc - 1.45, xc + 1.45, 26.74, 26.8, HF + 3.3, HF + 3.44, skip=('+y',), g=0)
    for q in range(4): sash(xc - 1.4 + 0.7 * q, xc - 0.7 + 0.7 * q, HF + 0.3, HF + 3.3, 26.72, nv=4)
paljak(0, 28.85, 6.9, 5.2, 5.5, 9.4, s0=0.5, L=1.0, tile=0.45, ns=5)

# 월대 앞 마당의 소나무 두 그루
TR = [(-5.15, -0.5, 0.55, 0.17), (-5.0, -0.55, 1.0, 0.16), (-5.45, -0.6, 1.45, 0.145), (-5.95, -0.5, 1.85, 0.13), (-5.7, -0.4, 2.35, 0.115), (-5.1, -0.4, 2.65, 0.1), (-4.55, -0.45, 2.85, 0.07)]
BL = (((-4.45, -0.45, 3.05), (1.05, 0.8, 0.3)), ((-5.55, -0.35, 2.95), (0.8, 0.7, 0.26)), ((-6.7, -0.6, 2.72), (0.75, 0.6, 0.24)), ((-5.0, -0.6, 3.42), (0.62, 0.5, 0.2)))
for bx, by, m in ((4.6, 20.9, 1), (-3.8, 21.0, -1)):
    TF = lambda p: (bx + m * (p[0] + 5.15), by + (p[1] + 0.5), (p[2] - 0.55))
    for a, b in zip(TR, TR[1:]): tube(TF(a), TF(b), a[3], b[3], 8, 2)
    for c, r in BL: blob(TF(c), r[0], r[1], r[2], seg=10, rings=4)

# ================= 메쉬 =================
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for blk in (bpy.data.meshes, bpy.data.materials, bpy.data.lights):
    for m in list(blk): blk.remove(m)
me = bpy.data.meshes.new('House'); me.from_pydata(V, [], F); me.update()
white = bpy.data.materials.new('White'); white.use_nodes = True
white.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (0.8, 0.8, 0.8, 1); white.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value = 1.0
me.materials.append(white)
house = bpy.data.objects.new('House', me); bpy.context.scene.collection.objects.link(house)

# 선: 겹친 꼭짓점을 합친 뒤, 면이 꺾이는 모서리(Hard)와 같은 면 안의 격자(Soft)로 가른다
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.verts.index_update()
hard, soft = [], []
for e in bm.edges:
    lf = e.link_faces
    if len(lf) == 2 and e.calc_face_angle(0.0) < math.radians(40): soft.append((e.verts[0].index, e.verts[1].index))
    else: hard.append((e.verts[0].index, e.verts[1].index))
co = [tuple(v.co) for v in bm.verts]; bm.free()
def lines(name, edges):
    used = sorted({i for e in edges for i in e}); ix = {v: k for k, v in enumerate(used)}
    m = bpy.data.meshes.new(name); m.from_pydata([co[i] for i in used], [(ix[a], ix[b]) for a, b in edges], []); m.update()
    o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o); return o
oH, oS = lines('Hard', hard), lines('Soft', soft)

# ================= 옅은 그림자 굽기 =================
stats = []
if BAKE:
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.max_bounces = 3; sc.cycles.use_adaptive_sampling = False
    w = sc.world or bpy.data.worlds.new('W'); sc.world = w
    try: w.use_nodes = True
    except Exception: pass
    w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    sd = bpy.data.lights.new('Sun', 'SUN'); sd.energy = 2.2; sd.angle = math.radians(9)
    sun = bpy.data.objects.new('Sun', sd); sun.rotation_euler = (math.radians(52), 0, math.radians(-34)); sc.collection.objects.link(sun)
    gm = bpy.data.meshes.new('Ground'); gm.from_pydata([(-60, -60, -9.7), (60, -60, -9.7), (60, 60, -9.7), (-60, 60, -9.7)], [], [(0, 1, 2, 3)]); gm.materials.append(white)
    ground = bpy.data.objects.new('Ground', gm); sc.collection.objects.link(ground)
    oH.hide_render = True; oS.hide_render = True
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = ca; me.color_attributes.render_color_index = 0
    for o in bpy.data.objects: o.select_set(False)
    house.select_set(True); bpy.context.view_layer.objects.active = house
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
    n = len(ca.data); a = np.empty(n * 4, np.float32); ca.data.foreach_get('color', a); a = a.reshape(n, 4)
    lum = a[:, :3].mean(axis=1); stats = [float(np.percentile(lum, q)) for q in (2, 25, 50, 75, 95, 100)]
    hi = float(np.percentile(lum, 92)); t = np.clip(lum / hi, 0, 1) ** 0.8
    g = 0.66 + 0.34 * t                                                     # 그늘은 옅은 회색(0.66), 볕 드는 면은 흰색(1.0)
    a[:, 0] = a[:, 1] = a[:, 2] = g; a[:, 3] = 1; ca.data.foreach_set('color', a.ravel()); me.update()
    bpy.data.objects.remove(sun, do_unlink=True); bpy.data.objects.remove(ground, do_unlink=True)

out = os.path.join(ROOT, 'models', 'madang56.glb')
for o in bpy.data.objects: o.select_set(o in (house, oH, oS))
bpy.context.view_layer.objects.active = house
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_normals=False, export_texcoords=False,
                          export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, use_mesh_edges=True)
try: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, '_작업용', 'blender', 'madang56.blend'), copy=True)
except Exception as ex: stats.append(str(ex))
result = {'out': out, 'size': os.path.getsize(out), 'faces': len(F), 'tris': sum(len(f) - 2 for f in F), 'hard': len(hard), 'soft': len(soft), 'stats': stats}
