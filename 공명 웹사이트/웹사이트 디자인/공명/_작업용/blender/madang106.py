# 공명 v106 — 받은 흑백 시안의 한옥 구성 그대로: 정면 이층 전각과 두 단 월대, 박석마당, 좌우 긴 행각, 오른쪽 아래로 꺼진 ㄱ자 공방.
# 돌리는 법:  blender.exe -b --python madang106.py            (모양 + 그림자 굽기 + models/madang106.glb)
#             blender.exe -b --python madang106.py -- draft   (그림자를 굽지 않는 빠른 확인용)
# 좌표(블렌더): 카메라는 (0, 0, EYE) 에서 +Y 를 본다. X 좌우, Z 위, 단위 m. 웹(three)에서는 (x, z, -y).
# 치수는 시안 그림의 소실점과 기둥 간격을 재서 거꾸로 구했다.
# 내보내는 것: House(면) / Hard(굵게 읽힐 선) / Mid(기와 · 공포 · 문살) / Soft(줄눈)
import bpy, bmesh, math, os, sys, random, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
DRAFT = 'draft' in sys.argv
exec(compile(open(os.path.join(HERE, 'madang56.py'), encoding='utf-8').read().split('# ================= v55:')[0], 'madang56', 'exec'), globals())   # 상자 · 기와 · 돌쌓기 도구는 그대로 쓴다

# ---------- 면마다 재질 꼬리표 ----------
#            바탕 밝기, 선 굵기(H/M/S), 같은 면 안의 선도 긋나
KIND = {'wood': (.68, 'H', 0), 'woodD': (.52, 'H', 0), 'sash': (.40, 'M', 0), 'paper': (1.0, None, 0), 'wall': (.99, 'H', 0), 'dark': (.42, 'M', 0), 'col': (.97, 'M', 0),
        'tileV': (.54, 'M', 0), 'tileS': (.76, 'M', 0), 'tileT': (.95, 'M', 0), 'ridge': (.95, 'H', 0), 'eave': (.90, 'M', 0), 'soffit': (.68, None, 0), 'rafter': (.86, 'M', 0),
        'brk': (.80, 'M', 0), 'stone': (.97, 'H', 1), 'stoneS': (.93, 'M', 1), 'bal': (.97, 'M', 0), 'pave': (.99, 'S', 1), 'plank': (.60, 'M', 1), 'round': (.95, None, 0)}
TG = []; CURK = ['wall']
class tag:
    def __init__(s, k): s.k = k
    def __enter__(s): CURK.append(s.k)
    def __exit__(s, *a): CURK.pop()
_Q = Q
def Q(pts, want=None):
    _Q(pts, want); TG.append(CURK[-1])
def tiles(P, xa, xb, sa0, sa1, sb0, sb1, w):
    """기왓골 한 칸: 어두운 골(암키와) + 볼록한 수키와."""
    up = (0, 0, 1); xc = (xa + xb) / 2; h = 0.24 * w
    with tag('tileV'): Q([P(xa, sa0), P(xb, sb0), P(xb, sb1), P(xa, sa1)], up)
    pr = [(-0.31 * w, 0.0), (-0.17 * w, h), (0.17 * w, h), (0.31 * w, 0.0)]
    for n, ((da, ha), (db, hb)) in enumerate(zip(pr, pr[1:])):
        ta, tb = (da + w / 2) / w, (db + w / 2) / w
        a0, a1 = sa0 + (sb0 - sa0) * ta, sa1 + (sb1 - sa1) * ta; b0, b1 = sa0 + (sb0 - sa0) * tb, sa1 + (sb1 - sa1) * tb
        with tag('tileT' if n == 1 else 'tileS'): Q([P(xc + da, a0, ha), P(xc + db, b0, hb), P(xc + db, b1, hb), P(xc + da, a1, ha)], up)

EYE = 2.8
DS = {'up': 0.92, 'low': 0.72}                                         # 문 크기(웹의 문 2.9 × 2.78m 에 곱하는 배율)
ROOMS = {}                                                             # 이름 → 문 아래 가운데(x, y, z), 바라보는 쪽, 배율. 웹으로 그대로 넘긴다

def flip(n0, k):
    """한쪽(-Y 정면)으로 지은 채를 돌려 세운다. k=1: 왼쪽 채(+X 를 본다, 지은 x = 실제 Y) / k=3: 오른쪽 채(-X 를 본다, 지은 x = -실제 Y)"""
    for q in range(n0, len(V)):
        x, y, z = V[q]
        V[q] = (x, y, z) if k == 0 else (-y, x, z) if k == 1 else (y, -x, z)

def eaves(x0, x1, yc, D, ze, zr, lift, tile, ns=4, p=1.45, zin=None, yin=None, ends=(1, 1)):
    """앞 물매만 기와로 깐 맞배지붕. lift=(왼끝, 오른끝) 들림. 처마 밑에는 서까래."""
    xm, hw = (x0 + x1) / 2, (x1 - x0) / 2
    def lf(x):
        t = (x - xm) / hw; return (lift[1] if t > 0 else lift[0]) * max(0.0, abs(t) - 0.35) ** 2.2 * 2.6
    P = lambda x, s, dz=0.0: (x, yc - s * D, zr - (zr - ze) * (1 - max(0.0, 1 - s) ** p) + lf(x) * (0.25 + 0.75 * s) + dz)
    nx = max(1, round((x1 - x0) / tile)); w = (x1 - x0) / nx
    for i in range(nx):
        xa, xb = x0 + w * i, x0 + w * (i + 1); xc = (xa + xb) / 2
        for j in range(ns): tiles(P, xa, xb, j / ns, (j + 1) / ns, j / ns, (j + 1) / ns, w)
        with tag('eave'):
            e = np.array(P(xc, 1)); disc(e + np.array((0, -0.015, 0.10 * w)), (0, -1, 0), 0.30 * w, 8)
            Q([P(xa, 1), P(xb, 1), P(xb, 1, -0.09), P(xa, 1, -0.09)], (0, -1, 0))
        with tag('tileV'): Q([P(xa, 0), P(xb, 0), (xb, yc + D, ze), (xa, yc + D, ze)], (0, 0, 1)) if i % 1 == 0 else None
    if zin is not None:                                                                     # 처마 밑면과 서까래
        nr = max(2, round((x1 - x0) / (tile * 1.15)))
        for i in range(nr):
            xa, xb = x0 + (x1 - x0) * i / nr, x0 + (x1 - x0) * (i + 1) / nr; xc = (xa + xb) / 2
            with tag('soffit'): Q([P(xa, 0.985, -0.1), P(xb, 0.985, -0.1), (xb, yin, zin + lf(xb)), (xa, yin, zin + lf(xa))], (0, 0, -1))
            with tag('rafter'): beam(np.array(P(xc, 0.965, -0.17)), np.array((xc, yin, zin + lf(xc) - 0.06)), 0.1, 0.1)
    n = max(3, nx // 4)
    with tag('ridge'):
        for i in range(n):                                                                  # 용마루
            xa, xb = x0 - 0.08 + (x1 - x0 + 0.16) * i / n, x0 - 0.08 + (x1 - x0 + 0.16) * (i + 1) / n; c = lambda x: zr + lf(min(max(x, x0), x1)) * 0.25
            beam((xa, yc, c(xa) + 0.14), (xb, yc, c(xb) + 0.14), 0.26, 0.3, caps=(i in (0, n - 1)))
            beam((xa, yc, c(xa) + 0.33), (xb, yc, c(xb) + 0.33), 0.34, 0.08, caps=(i in (0, n - 1)))
        for xe, sx, on in ((x0, -1, ends[0]), (x1, 1, ends[1])):
            if not on: continue
            z = zr + lf(xe) * 0.25; lathe((xe, yc - 0.0, z + 0.36), (0, 0, 1), [(0.17, 0), (0.2, 0.12), (0.12, 0.26), (0.0, 0.3)], 8)
            pts = [np.array(P(xe, s, 0.1)) for s in (0.0, 0.25, 0.5, 0.75, 1.0)]             # 내림마루
            for a, b in zip(pts, pts[1:]): beam(a, b, 0.24, 0.22)
            for j in range(ns):                                                             # 박공널
                s0, s1 = j / ns, (j + 1) / ns
                with tag('wood'): Q([P(xe, s0, 0), P(xe, s1, 0), P(xe, s1, -0.26), P(xe, s0, -0.26)], (sx, 0, 0))
            with tag('wall'):
                for sg in (1,):
                    Q([(xe - sx * 0.5, yc, zr - 0.1), (xe - sx * 0.5, yc - D * 0.62, ze + (zr - ze) * 0.2), (xe - sx * 0.5, yc - D * 0.62, ze - 0.3), (xe - sx * 0.5, yc + D * 0.8, ze - 0.3), (xe - sx * 0.5, yc + D * 0.8, ze + 0.1)], (sx, 0, 0))

def grid(x0, x1, z0, z1, y, nv, hz, t=0.03, d=0.05):
    with tag('paper'): wall(1, y + d, x0, x1, z0, z1, -1, g=0)
    with tag('sash'):
        for i in range(nv):
            x = x0 + (x1 - x0) * (i + 1) / (nv + 1); box(x - t / 2, x + t / 2, y, y + d, z0, z1, only=('-y', '-x', '+x'), g=0)
        for h in hz:
            z = z0 + (z1 - z0) * h; box(x0, x1, y - 0.004, y + d, z - t / 2, z + t / 2, only=('-y', '-z', '+z'), g=0)

def leafs(x0, x1, z0, z1, y, n, nv, hz, f=0.06, panel=0.0):
    """문짝 n 장."""
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; zb = z0 + f + panel
        with tag('woodD'):
            box(a, a + f, y - 0.03, y + 0.06, z0, z1, only=('-y', '-x', '+x'), g=0); box(b - f, b, y - 0.03, y + 0.06, z0, z1, only=('-y', '-x', '+x'), g=0)
            box(a + f, b - f, y - 0.03, y + 0.06, z1 - f, z1, only=('-y', '-z', '+z'), g=0); box(a + f, b - f, y - 0.03, y + 0.06, z0, z0 + f, only=('-y', '-z', '+z'), g=0)
            if panel: box(a + f, b - f, y - 0.03, y + 0.06, zb - f, zb, only=('-y', '-z', '+z'), g=0)
        if panel:
            with tag('wood'): wall(1, y, a + f, b - f, z0 + f, zb - f, -1, g=0)
        grid(a + f, b - f, zb, z1 - f, y, nv, hz)

def chae(bays, x0, k, yw, z0, pod, fl, H, CW, RD, over, rise, lift, tile, s, names=(), P_=0.26, edge=0.7, yr=0.2, steps=(), ends=(1, 1), px=(0, 0), maru=True):
    """한옥 한 채. bays=[(칸 너비, 종류)], x0=시작, yw=앞벽 자리(지은 좌표), z0=마당 높이, pod=기단, fl=마루 높이(기단 위), CW=툇마루 깊이."""
    n0 = len(V); xs = [x0]
    for w, *_ in bays: xs.append(xs[-1] + w)
    L0, L1 = xs[0], xs[-1]; zp = z0 + pod; zf = zp + fl; zt = zf + H; yp = yw - CW; m = s / 0.92
    with tag('stone'):
        n = max(1, round((L1 - L0 + px[0] + px[1]) / 1.7)); a = L0 - 0.4 - px[0]; b = L1 + 0.4 + px[1]                              # 기단: 장대석 한 줄
        for i in range(n):
            xa, xb = a + (b - a) * i / n, a + (b - a) * (i + 1) / n
            Q([(xa, yp - edge, z0), (xb, yp - edge, z0), (xb, yp - edge, zp), (xa, yp - edge, zp)], (0, -1, 0));
            with tag('stoneS'):
                Q([(xa, yp - edge, zp), (xb, yp - edge, zp), (xb, yp - edge + 0.34, zp), (xa, yp - edge + 0.34, zp)], (0, 0, 1))
        wall(0, a, yp - edge, yw + RD, z0, zp, -1, g=0); wall(0, b, yp - edge, yw + RD, z0, zp, 1, g=0)
    with tag('pave'): wall(2, zp, a, b, yp - edge + 0.34, yw + 0.3, 1, g=0.6)
    for x in xs:                                                                             # 주춧돌 + 네모 기둥
        with tag('stone'):
            r0, r1, hp = 0.27 * m, 0.19 * m, fl * 0.62
            for (ax, ay), (bx, by) in zip(((-1, -1), (1, -1), (1, 1), (-1, 1)), ((1, -1), (1, 1), (-1, 1), (-1, -1))):
                q = [(x + ax * r0, yp + ay * r0, zp), (x + bx * r0, yp + by * r0, zp), (x + bx * r1, yp + by * r1, zp + hp), (x + ax * r1, yp + ay * r1, zp + hp)]; Q(q, (ax + bx, ay + by, 0))
            Q([(x - r1, yp - r1, zp + hp), (x + r1, yp - r1, zp + hp), (x + r1, yp + r1, zp + hp), (x - r1, yp + r1, zp + hp)], (0, 0, 1))
        with tag('wood'):
            r = 0.125 * m; box(x - r, x + r, yp - r, yp + r, zp + hp, zt, skip=('-z', '+z'), g=0.5)
            box(x - r, x + r, yw - 0.1, yw + 0.02, zf, zt, only=('-y', '-x', '+x'), g=0)
            box(x - 0.07 * m, x + 0.07 * m, yp, yw, zt - 0.2 * m, zt - 0.02, skip=('-y', '+y'), g=0)
            box(x - r * 1.7, x + r * 1.7, yp - r * 1.3, yp + r * 1.3, zt - 0.3 * m, zt - 0.16 * m, g=0)                          # 기둥머리
    with tag('wood'):
        box(L0 - 0.12, L1 + 0.12, yp - 0.08 * m, yp + 0.08 * m, zt - 0.17 * m, zt + 0.06, g=0); box(L0, L1, yw - 0.07, yw + 0.02, zt - 0.16 * m, zt + 0.02, only=('-y', '-z'), g=0)
        box(L0 - 0.05, L1 + 0.05, yp + 0.05 * m, yp + 0.14 * m, zf - 0.13 * m, zf, g=0)                                              # 마루 앞 귀틀
    if maru:
        with tag('plank'):
            n = 4
            for i in range(len(xs) - 1):
                for j in range(n): Q([(xs[i], yp + 0.1 + (CW - 0.1) * j / n, zf), (xs[i + 1], yp + 0.1 + (CW - 0.1) * j / n, zf), (xs[i + 1], yp + 0.1 + (CW - 0.1) * (j + 1) / n, zf), (xs[i], yp + 0.1 + (CW - 0.1) * (j + 1) / n, zf)], (0, 0, 1))
    with tag('dark'): wall(1, yp + CW * 0.45, L0, L1, zp, zf, -1, g=0.5)
    ds = s; dh0, dh1, hw = 0.12 * ds, 2.9 * ds, 1.45 * ds
    it = iter(names)
    for (xa, xb), (w, kd, *of) in zip(zip(xs, xs[1:]), bays):
        xc = (xa + xb) / 2; zl = zf + dh1 + 0.02; r = 0.125 * m
        a, b = xa + r, xb - r
        if kd == 'door':
            xc += of[0] if of else 0; nm = next(it); ROOMS[nm] = [xc, yw, zf, k, ds]
            with tag('wall'):
                wall(1, yw, a, xc - hw - 0.03, zf, zt, -1, g=0.5) if xc - hw - 0.03 > a + 0.02 else None; wall(1, yw, xc + hw + 0.03, b, zf, zt, -1, g=0.5) if b > xc + hw + 0.05 else None
                wall(1, yw, xc - hw - 0.03, xc + hw + 0.03, zl + 0.08, zt, -1, g=0.5) if zt - 0.1 > zl + 0.08 else None
            with tag('paper'): wall(1, yw + 0.02, xc - hw, xc + hw, zf + dh0, zf + dh1, -1, g=0)
            with tag('wood'):
                box(xc - hw - 0.1, xc + hw + 0.1, yw - 0.06, yw + 0.02, zl, zl + 0.09, only=('-y', '-z', '+z'), g=0); box(xc - hw - 0.1, xc + hw + 0.1, yw - 0.06, yw + 0.02, zf, zf + dh0, only=('-y', '+z'), g=0)
                for sg in (-1, 1): box(xc + sg * (hw + 0.05) - 0.05, xc + sg * (hw + 0.05) + 0.05, yw - 0.06, yw + 0.02, zf, zl, only=('-y', '-x', '+x'), g=0)
            continue
        zm = zf + 0.72 * m; zu = zf + 2.12 * m
        with tag('wall'): wall(1, yw, a, b, zf, zt, -1, g=0.5)
        with tag('wood'):
            box(a, b, yw - 0.05, yw, zu + 0.06, zu + 0.17 * m, only=('-y', '-z', '+z'), g=0)
            if kd in ('win', 'shoji'): box(a, b, yw - 0.05, yw, zm - 0.14 * m, zm - 0.03, only=('-y', '-z', '+z'), g=0)
        if kd == 'win':
            hw2 = min((b - a) * 0.42, 0.95 * m); leafs(xc - hw2, xc + hw2, zm + 0.02, zu + 0.02, yw - 0.07, 2, 6, (0.12, 0.2, 0.46, 0.54, 0.8, 0.88), 0.055 * m)
        elif kd == 'shoji':
            leafs(a + 0.1, b - 0.1, zm, zu + 0.04, yw - 0.07, 3, 4, (0.14, 0.28, 0.42, 0.57, 0.71, 0.85), 0.05 * m)
        elif kd == 'plank':
            hw2 = min((b - a) * 0.40, 0.95 * m)
            with tag('wood'):
                for sg in (-1, 1): box(xc + sg * (hw2 + 0.06) - 0.06, xc + sg * (hw2 + 0.06) + 0.06, yw - 0.08, yw, zf, zu + 0.06, only=('-y', '-x', '+x'), g=0)
            with tag('plank'):
                planks(xc - hw2, xc - 0.01, zf + 0.06, zu + 0.06, yw - 0.06, 4); planks(xc + 0.01, xc + hw2, zf + 0.06, zu + 0.06, yw - 0.06, 4)
            with tag('woodD'):
                for h in (0.2, 0.5, 0.8): z = zf + (zu - zf) * h; box(xc - hw2 + 0.04, xc + hw2 - 0.04, yw - 0.1, yw - 0.06, z - 0.05, z + 0.05, only=('-y', '-z', '+z'), g=0)
    with tag('wall'): wall(0, L0, yw, yw + RD, zp, zt, -1, g=0.6); wall(0, L1, yw, yw + RD, zp, zt, 1, g=0.6)
    with tag('stone'):
        for i in steps:                                                                      # 디딤돌
            xc = (xs[i] + xs[i + 1]) / 2
            box(xc - 0.62 * m, xc + 0.62 * m, yp - 0.62 * m, yp - 0.12, zp, zp + fl * 0.5, skip=('-z',), g=0); box(xc - 0.8 * m, xc + 0.8 * m, yp - 1.0 * m, yp - 0.62 * m, zp, zp + fl * 0.25, skip=('-z',), g=0) if edge > 0.8 else None
    D = yw + yr - (yp - over); ze = zt + 0.22 * m
    eaves(L0 - 0.55, L1 + 0.55, yw + yr, D, ze, ze + rise, lift, tile, zin=zt + 0.07, yin=yp + 0.05, ends=ends)
    flip(n0, k); return xs

# ================= 바닥 =================
def pave(x0, x1, y0, y1, z, row, wmin, wmax, seed, kind='pave'):
    rn = random.Random(seed); y = y0; n = max(1, round((y1 - y0) / row)); ys = [y0 + (y1 - y0) * i / n for i in range(n + 1)]
    with tag(kind):
        for a, b in zip(ys, ys[1:]):
            xs = [x0]
            while True:
                nx = xs[-1] + rn.uniform(wmin, wmax)
                if nx > x1 - wmin * 0.5: break
                xs.append(nx)
            xs.append(x1)
            for p, q in zip(xs, xs[1:]): Q([(p, a, z), (q, a, z), (q, b, z), (p, b, z)], (0, 0, 1))

ZL = -3.65                                                                                   # 아랫마당
XE, YB = 1.75, 28.0                                                                          # 윗마당이 끊기는 오른쪽 선, 아랫마당이 끝나는 뒤쪽 선
pave(-1.15, 1.15, 1.5, 43, 0, 1.25, 1.1, 2.0, 3); pave(-1.5, -1.15, 1.5, 43, 0, 1.7, 1, 2, 4); pave(1.15, 1.5, 1.5, 43, 0, 1.7, 1, 2, 5)
pave(-11.2, -1.5, 1.5, 43, 0, 0.82, 0.9, 2.1, 6); pave(1.5, XE, 1.5, YB, 0, 0.82, 0.9, 2.1, 7); pave(1.5, 13.0, YB, 43, 0, 0.82, 0.9, 2.1, 8)
pave(-19, -11.2, 37.2, 46, 0, 1.6, 2, 3, 9); pave(13.0, 19, 39.2, 46, 0, 1.6, 2, 3, 10)
pave(XE, 13.2, 1.5, YB, ZL, 0.82, 0.9, 2.1, 12)
# 윗마당 가장자리의 큰 갓돌, 석축
def coping(x0, x1, y0, y1, z, h, ln, seed, axis):
    rn = random.Random(seed); a, e = (y0, y1) if axis == 'y' else (x0, x1); c = [a]
    while c[-1] + ln * 1.5 < e: c.append(c[-1] + ln * rn.uniform(0.8, 1.2))
    c.append(e)
    with tag('stone'):
        for p, q in zip(c, c[1:]): box(*((x0, x1, p + 0.012, q - 0.012) if axis == 'y' else (p + 0.012, q - 0.012, y0, y1)), z, z + h, skip=('-z',), g=0.6)
coping(XE, XE + 0.46, 1.5, YB, 0, 0.26, 1.35, 21, 'y')
def swall2(x0, x1, y, z0, z1, sg, seed, k=0):
    n0 = len(V); n = max(1, round((z1 - z0) / 0.5)); rows = [(z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n) for i in range(n)]
    with tag('stoneS'): stones(y, x0, x1, rows, 0.6, 1.2, seed, sg)
    flip(n0, k)
swall2(1.5, YB, -(XE + 0.46), ZL, 0, -1, 22, 1)                                              # 윗마당 옆 석축(+X 를 본다)
SX0, SX1 = 2.75, 4.95                                                                        # 돌계단 너비
swall2(XE + 0.46, 13.2, YB, ZL, 0, -1, 23); coping(SX1 + 0.4, 13.0, YB - 0.02, YB + 0.4, 0, 0.26, 1.3, 24, 'x')
swall2(-YB, -8, 13.05, ZL, 0.3, -1, 25, 3)                                                   # 오른쪽 행각 아래 석축
NST = 15; RUN = 0.37; RS = -ZL / (NST + 1)
with tag('stone'):
    for q in range(NST): box(SX0, SX1, YB - RUN * (q + 1), YB - RUN * q, ZL, -RS * (q + 1), skip=('-z', '+y', '-x', '+x'), g=0)
    for xa, xb in ((SX0 - 0.42, SX0), (SX1, SX1 + 0.42)):                                    # 소맷돌: 비스듬한 큰 돌
        yb = YB - RUN * (NST + 0.6); n = 6
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n; ya, yc_ = YB + (yb - YB) * t0, YB + (yb - YB) * t1; za, zb = 0.3 + (ZL + 0.02) * t0, 0.3 + (ZL + 0.02) * t1
            Q([(xa, ya, za), (xb, ya, za), (xb, yc_, zb), (xa, yc_, zb)], (0, 0, 1)); Q([(xa, ya, za), (xa, yc_, zb), (xa, yc_, ZL), (xa, ya, ZL)], (-1, 0, 0)); Q([(xb, ya, za), (xb, yc_, zb), (xb, yc_, ZL), (xb, ya, ZL)], (1, 0, 0))
        box(xa - 0.06, xb + 0.06, yb - 0.5, yb, ZL, ZL + 0.62, skip=('-z',), g=0); box(xa - 0.06, xb + 0.06, YB - 0.05, YB + 0.5, 0, 0.72, skip=('-z',), g=0)

# ================= 좌우 행각 =================
# 왼쪽(앞 → 뒤): 소목장은 첫머리에 보이는 칸, 모필장은 뒤쪽 칸
LB = [(3.2, 'shoji'), (3.2, 'win'), (4.1, 'door', 0.52), (2.8, 'win'), (2.8, 'plank'), (2.5, 'win'), (3.6, 'door', 0.3), (2.4, 'plank')]
chae(LB, 12.0, 1, 12.5, 0, 0.26, 0.5, 2.86, 0.9, 2.6, 1.45, 2.0, (0.0, 0.55), 0.36, DS['up'], names=('소목장', '모필장'), steps=(3, 5), edge=0.85)
# 오른쪽(지은 x = -실제 Y 라 뒤 → 앞으로 적는다): 단청장은 뒤쪽, 조각장은 앞쪽
RB = [(2.4, 'win'), (3.6, 'door', -0.3), (2.8, 'plank'), (4.1, 'door', -0.52), (3.2, 'win'), (3.2, 'shoji'), (3.2, 'win')]
chae(RB, -38.5, 3, 15.0, 0, 0.26, 0.5, 2.86, 0.9, 2.6, 1.45, 2.0, (0.55, 0.0), 0.36, DS['up'], names=('단청장', '조각장'), steps=(2,), edge=0.85)

# ================= 아랫마당 ㄱ자 공방 =================
low = dict(z0=ZL, pod=0.16, fl=0.3, H=2.24, CW=0.8, RD=1.5, over=0.8, rise=0.85, tile=0.3, s=DS['low'], edge=0.45, yr=0.4)
chae([(1.6, 'win'), (2.4, 'door'), (1.5, 'plank')], 6.2, 0, 26.2, lift=(0.0, 0.0), names=('창호장',), ends=(1, 0), px=(0, 0.5), **low)
chae([(0.9, 'wall'), (2.5, 'door'), (1.5, 'win'), (2.4, 'door'), (1.6, 'plank')], -25.4, 3, 12.5, lift=(0.0, 0.0), names=('대고장', '하향주'), ends=(0, 1), steps=(2,), px=(0.0, 0), **low)
# ㄱ자로 만나는 자리의 지붕을 이어 준다(가운데 골에서 두 물매가 저절로 만난다)
def cornerroof():
    zt = ZL + 0.16 + 0.3 + 2.24; m = 0.72 / 0.92; ze = zt + 0.22 * m; D = 2.0
    eaves(12.2, 12.9, 26.6, D, ze, ze + 0.85, (0, 0), 0.3, ends=(0, 0))
    n0 = len(V); eaves(-26.6, -25.9, 12.9, D, ze, ze + 0.85, (0, 0), 0.3, ends=(0, 0)); flip(n0, 3)
cornerroof()

# ================= 월대와 이층 전각 =================
def balus(x0, x1, y, z, spans, h=0.95, r=0.13):
    """돌난간: 둥근 머리의 엄지기둥, 돌란대, 작은 하엽동자."""
    for i in range(spans + 1):
        x = x0 + (x1 - x0) * i / spans
        with tag('stone'): box(x - r, x + r, y - r, y + r, z, z + h, skip=('-z',), g=0)
        with tag('bal'): lathe((x, y, z + h), (0, 0, 1), [(r * 0.75, 0), (r * 0.75, 0.06), (r * 1.25, 0.14), (r * 1.3, 0.26), (r * 0.8, 0.38), (0, 0.42)], 8)
    for i in range(spans):
        xa, xb = x0 + (x1 - x0) * i / spans + r, x0 + (x1 - x0) * (i + 1) / spans - r
        with tag('stone'): box(xa, xb, y - 0.085, y + 0.085, z + h * 0.66, z + h * 0.86, skip=('-x', '+x'), g=0); box(xa, xb, y - 0.11, y + 0.11, z, z + 0.12, skip=('-x', '+x', '-z'), g=0)
        n = max(2, round((xb - xa) / 0.62))
        with tag('bal'):
            for q in range(n): lathe((xa + (xb - xa) * (q + 0.5) / n, y, z + 0.12), (0, 0, 1), [(0.1, 0), (0.055, 0.12), (0.13, 0.3), (0.06, 0.4), (0.12, h * 0.66 - 0.12)], 6)
def tier(hx, y0, y1, z0, z1, seed):
    with tag('stone'):
        box(-hx - 0.1, hx + 0.1, y0 - 0.1, y1, z1 - 0.26, z1, skip=('+y', '+z', '-z'), g=0.8); wall(2, z1 - 0.26, -hx - 0.1, hx + 0.1, y0 - 0.1, y0, -1, g=0)
    nr = max(1, round((z1 - z0 - 0.26) / 0.52)); rows = [(z0 + (z1 - 0.26 - z0) * i / nr, z0 + (z1 - 0.26 - z0) * (i + 1) / nr) for i in range(nr)]
    with tag('stoneS'): stones(y0, -hx, hx, rows, 1.2, 2.0, seed)
    with tag('stoneS'): box(-hx, hx, y0, y1, z0, z1 - 0.26, only=('-x', '+x'), g=1)
    with tag('pave'): wall(2, z1, -hx - 0.1, hx + 0.1, y0 - 0.1, y1, 1, g=1.2)
T1, T2, T3 = 1.45, 3.05, 3.4
Y1, Y2, Y3 = 43.6, 47.0, 49.2
tier(13.4, Y1, 70, 0, T1, 31); tier(12.4, Y2, 69, T1, T2, 32);
with tag('stone'): box(-11.6, 11.6, Y3, 66, T2, T3, skip=('-z',), g=0.9)
def steps(hw, y1, z0, z1, n, run, cheek=0.34, mid=None):
    r = (z1 - z0) / (n + 1)
    with tag('stone'):
        for q in range(n): box(-hw, hw, y1 - run * (q + 1), y1 - run * q, z0, z1 - r * (q + 1), skip=('-z', '+y', '-x', '+x'), g=0)
        for sg in (-1, 1):
            xa, xb = (hw, hw + cheek) if sg > 0 else (-hw - cheek, -hw); yb = y1 - run * (n + 0.4)
            Q([(xa, y1, z1 + 0.16), (xb, y1, z1 + 0.16), (xb, yb, z0 + 0.2), (xa, yb, z0 + 0.2)], (0, 0, 1)); Q([(xa, yb, z0 + 0.2), (xb, yb, z0 + 0.2), (xb, yb, z0), (xa, yb, z0)], (0, -1, 0))
            for x, s in ((xa, -1), (xb, 1)): Q([(x, y1, z1 + 0.16), (x, yb, z0 + 0.2), (x, yb, z0), (x, y1, z0)], (s, 0, 0))
            box(xa - 0.04, xb + 0.04, yb - 0.34, yb, z0, z0 + 0.62, skip=('-z',), g=0); box(xa - 0.04, xb + 0.04, y1 - 0.1, y1 + 0.3, z1, z1 + 1.0, skip=('-z',), g=0)
        for sg in (-1, 1):
            xc = sg * (hw + cheek / 2)
            for y, z in ((y1 + 0.1, z1 + 1.0), (y1 - run * (n + 0.4) - 0.17, z0 + 0.62)):
                with tag('bal'): lathe((xc, y, z), (0, 0, 1), [(0.13, 0), (0.2, 0.1), (0.2, 0.24), (0.1, 0.36), (0, 0.4)], 8)
steps(4.5, Y1 - 0.1, 0, T1, 7, 0.36); steps(2.5, Y2 - 0.1, T1, T2, 8, 0.33)
with tag('stone'):
    box(-3.2, 3.2, Y3 - 0.34, Y3, T2, T2 + 0.18, skip=('-z', '+y'), g=0)
for sg in (-1, 1):
    a, b = (4.95, 13.3); balus(*((a, b) if sg > 0 else (-b, -a)), Y1 + 0.12, T1, 3); a, b = (2.95, 12.3); balus(*((a, b) if sg > 0 else (-b, -a)), Y2 + 0.12, T2, 3)
for sg in (-1, 1): swall2(*((13.4, 19) if sg > 0 else (-19, -13.4)), 45.2, 0, 2.0, -1, 41 + sg); coping(*((13.4, 19) if sg > 0 else (-19, -13.4)), 45.1, 45.6, 2.0, 0.22, 1.4, 43 + sg, 'x')

CX = [-10.6, -6.5, -2.65, 2.65, 6.5, 10.6]; YC, YW = 50.2, 51.9; CH = 6.95                       # 기둥 자리, 기둥 앞줄, 벽, 기둥머리
for x in CX:
    with tag('stone'): box(x - 0.48, x + 0.48, YC - 0.48, YC + 0.48, T3, T3 + 0.14, skip=('-z',), g=0)
    with tag('col'): tube((x, YC, T3 + 0.14), (x, YC, CH), 0.36, 0.32, 16, 5)
    with tag('wood'): box(x - 0.16, x + 0.16, YW - 0.12, YW, T3, CH, only=('-y', '-x', '+x'), g=0); box(x - 0.14, x + 0.14, YC, YW, CH - 0.5, CH - 0.12, only=('-x', '+x', '-z'), g=0)
with tag('wood'):
    box(CX[0] - 0.5, CX[-1] + 0.5, YC - 0.15, YC + 0.15, CH - 0.5, CH - 0.06, g=0.8); box(CX[0] - 0.7, CX[-1] + 0.7, YC - 0.3, YC + 0.3, CH - 0.06, CH + 0.08, g=0.8)
    for x in (CX[0], CX[-1]): box(x - 0.15, x + 0.15, YC, 63.5, CH - 0.5, CH - 0.06, only=('-x', '+x', '-z'), g=0)
with tag('dark'): wall(1, YW, CX[0], CX[-1], T3, CH + 0.1, -1, g=1.0)
with tag('wall'): wall(0, CX[0], YW, 63.5, T3, CH, -1, g=1); wall(0, CX[-1], YW, 63.5, T3, CH, 1, g=1)
for i, (a, b) in enumerate(zip(CX, CX[1:])):
    a, b = a + 0.2, b - 0.2; mid = i in (1, 2, 3); n = 4
    with tag('wood'): box(a, b, YW - 0.1, YW, T3, T3 + 0.32, only=('-y', '+z'), g=0); box(a, b, YW - 0.1, YW, CH - 1.0, CH - 0.82, only=('-y', '-z', '+z'), g=0)
    leafs(a, b, T3 + 0.32, CH - 1.0, YW - 0.09, n, 5 if mid else 7, (0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9) if mid else (0.1, 0.17, 0.46, 0.54, 0.83, 0.9), 0.07, 0.5)
    with tag('sash'):
        for q in range(9): x = a + (b - a) * (q + 0.5) / 9; box(x - 0.03, x + 0.03, YW - 0.05, YW, CH - 0.8, CH - 0.42, only=('-y',), g=0)

def brackets(hx, y, z, h, out, n, side_to=None):
    """공포: 기둥머리 위에서 앞으로 세 번 내밀며 벌어지는 첨차와 살미."""
    with tag('dark'): wall(1, y + 0.02, -hx, hx, z, z + h + 0.25, -1, g=1.2); wall(0, -hx, y, y + 12, z, z + h + 0.25, -1, g=1.5); wall(0, hx, y, y + 12, z, z + h + 0.25, 1, g=1.5)
    def one(T):
        for t in range(3):
            zz = z + h * (t + 0.15) / 3; th = h / 3 * 0.5; yy = out * (t + 1) / 3; ww = 0.34 + 0.13 * t
            T(-0.07, 0.07, -yy - 0.12, 0, zz, zz + th); T(-ww, ww, -yy - 0.02, -yy + 0.11, zz + th * 0.75, zz + th * 1.5)
            for s in (-1, 0, 1): T(s * ww * 0.82 - 0.075, s * ww * 0.82 + 0.075, -yy - 0.04, -yy + 0.12, zz + th * 1.5, zz + th * 2.0)
    with tag('brk'):
        for i in range(n):
            x = -hx + 2 * hx * i / (n - 1); one(lambda a, b, c, d, e, f: box(x + a, x + b, y + c, y + d, e, f, only=('-y', '-x', '+x', '-z'), g=0))
        for i in range(1, 5):
            for sg in (-1, 1): yy = y + 1.5 * i; one(lambda a, b, c, d, e, f: box(*sorted((sg * (hx - c), sg * (hx - d))), yy + a, yy + b, e, f, only=('-y', '-x' if sg < 0 else '+x', '-z'), g=0))
        for t in (1, 2): box(-hx - out * t / 3, hx + out * t / 3, y - out * (t + 1) / 3 - 0.02, y - out * (t + 1) / 3 + 0.08, z + h * (t + 1) / 3 - 0.02, z + h * (t + 1) / 3 + 0.08, only=('-y', '-z'), g=0)

def skirt(hi, yi, ho, yo, yback, zi, ze, L, tile, ns, p=1.35, zin=0, yin=0, hin=0, main=True):
    """처마 한 바퀴(앞 · 양옆). hi/yi: 안쪽 선, ho/yo: 처마 끝. L: 네 귀의 들림."""
    n = round(hi / tile); w = hi / n; ne = round((ho - hi) / w); ho = hi + ne * w; ry = yi - yo; rx = ho - hi; ym = yback
    zf = lambda u: zi - (zi - ze) * (1 - max(0.0, 1 - u) ** p)
    def lf(tx, ty): return L * (max(0, tx) * max(0, ty)) ** 3.2
    def PF(x, u, dz=0.0): return (x, yi - u * ry, zf(u) + lf(abs(x) / ho, u if abs(x) < hi else max(u, (abs(x) - hi) / rx)) + dz)
    for i in range(-(n + ne), n + ne):
        xa, xb = w * i, w * (i + 1); xc = (xa + xb) / 2; su = lambda x: max(0.0, (abs(x) - hi) / rx); a, b = su(xa), su(xb); m = max(1, round(ns * (1 - su(xc))))
        if main or True:
            for j in range(m): tiles(PF, xa, xb, a + (1 - a) * j / m, a + (1 - a) * (j + 1) / m, b + (1 - b) * j / m, b + (1 - b) * (j + 1) / m, w)
        with tag('eave'):
            e = np.array(PF(xc, 1)); disc(e + np.array((0, -0.02, 0.1 * w)), (0, -1, 0), 0.3 * w, 8); Q([PF(xa, 1), PF(xb, 1), PF(xb, 1, -0.2), PF(xa, 1, -0.2)], (0, -1, 0))
        with tag('soffit'):
            q = lambda x: (max(-hin, min(hin, x)), yin, zin); Q([PF(xa, 0.99, -0.18), PF(xb, 0.99, -0.18), q(xb), q(xa)], (0, 0, -1))
        with tag('rafter'): beam(np.array(PF(xc, 0.97, -0.28)), np.array((max(-hin, min(hin, xc)), yin, zin - 0.1)), 0.13, 0.13)
    ny = round((yback - yi) / w)
    for sg in (-1, 1):
        def PS(y, u, dz=0.0): return (sg * (hi + u * rx), y, zf(u) + lf((hi + u * rx) / ho, (yi - y) / ry if y < yi else 0) + dz)
        nf = round(ry / w); wy = ry / nf
        ya_ = [yi - wy * (q + 1) for q in range(nf)][::-1] + [yi + wy * q for q in range(ny)]
        for ya in ya_:
            yb = ya + wy; yc = ya + wy / 2; su = lambda y: max(0.0, (yi - y) / ry); a, b = su(ya), su(yb); m = max(1, round(ns * (1 - su(yc))))
            for j in range(m): tiles(PS, ya, yb, a + (1 - a) * j / m, a + (1 - a) * (j + 1) / m, b + (1 - b) * j / m, b + (1 - b) * (j + 1) / m, wy)
            with tag('eave'): e = np.array(PS(yc, 1)); disc(e + np.array((sg * 0.02, 0, 0.1 * w)), (sg, 0, 0), 0.3 * w, 8); Q([PS(ya, 1), PS(yb, 1), PS(yb, 1, -0.2), PS(ya, 1, -0.2)], (sg, 0, 0))
            with tag('rafter'): beam(np.array(PS(yc, 0.97, -0.28)), np.array((sg * hin, max(yin, yc), zin - 0.1)), 0.13, 0.13)
            with tag('soffit'): q = lambda y: (sg * hin, max(yin, y), zin); Q([PS(ya, 0.99, -0.18), PS(yb, 0.99, -0.18), q(yb), q(ya)], (0, 0, -1))
        with tag('ridge'):                                                                   # 추녀마루
            us = (0, 0.25, 0.5, 0.75, 0.9, 1.02); h = [np.array((sg * (hi + u * rx), yi - u * ry, zf(u) + lf((hi + u * rx) / ho, u) + 0.16)) for u in us]
            for a, b in zip(h, h[1:]): beam(a, b, 0.34, 0.36)
            e = h[-1]; lathe(e + np.array((0, 0, 0.1)), (0, 0, 1), [(0.14, 0), (0.17, 0.1), (0.08, 0.24), (0, 0.28)], 8)
            e = h[2]; lathe(e + np.array((0, 0, 0.12)), (0, 0, 1), [(0.14, 0), (0.18, 0.12), (0.08, 0.28), (0, 0.32)], 8)
    if main:
      with tag('ridge'): beam((-hi - 0.2, yi, zi + 0.16), (hi + 0.2, yi, zi + 0.16), 0.36, 0.36)
    return zf

# 아래층: 공포 → 처마 → 위층 벽 → 공포 → 팔작지붕
brackets(10.6, YC, CH + 0.08, 1.15, 1.35, 19)
skirt(9.5, 52.9, 14.3, 46.6, 62, 11.0, 8.35, 0.95, 0.42, 5, zin=8.5, yin=YC - 1.3, hin=11.9)
YU = 53.3; HU = 9.3
with tag('dark'): wall(1, YU, -HU, HU, 10.6, 12.2, -1, g=1.2); wall(0, -HU, YU, 63, 10.6, 12.2, -1, g=2); wall(0, HU, YU, 63, 10.6, 12.2, 1, g=2)
UX = [-9.3, -5.8, -2.4, 2.4, 5.8, 9.3]
for x in UX:
    with tag('col'): tube((x, YU - 0.12, 10.9), (x, YU - 0.12, 11.95), 0.26, 0.26, 10, 1)
for a, b in zip(UX, UX[1:]): leafs(a + 0.3, b - 0.3, 11.2, 11.85, YU - 0.1, 3, 8, (0.5,), 0.05)
with tag('wood'): box(-HU - 0.3, HU + 0.3, YU - 0.28, YU, 11.88, 12.06, g=0)
brackets(9.3, YU - 0.15, 12.06, 0.85, 1.1, 17)
skirt(7.9, 55.0, 12.9, 50.0, 60, 15.0, 12.6, 0.85, 0.42, 4, main=False, zin=12.75, yin=YU - 1.2, hin=10.3)
# 윗지붕의 윗부분(합각과 용마루)
def cap(hw, y0, yc, z0, z1, tile=0.42, ns=3, p=1.25):
    P = lambda x, s, dz=0.0: (x, yc + (y0 - yc) * s, z1 - (z1 - z0) * (1 - (1 - s) ** p) + dz); n = round(hw * 2 / tile); w = 2 * hw / n
    for i in range(n):
        xa, xb = -hw + w * i, -hw + w * (i + 1)
        for j in range(ns): tiles(P, xa, xb, j / ns, (j + 1) / ns, j / ns, (j + 1) / ns, w)
    with tag('wall'):
        for sg in (-1, 1): Q([(sg * (hw - 0.1), yc, z1), (sg * (hw - 0.1), y0, z0), (sg * (hw - 0.1), 2 * yc - y0, z0)], (sg, 0, 0))
    with tag('ridge'):
        for sg in (-1, 1):
            pts = [np.array(P(sg * hw, s, 0.16)) for s in (0, 0.33, 0.66, 1.0, 1.0)]
            for a, b in zip(pts[:4], pts[1:4]): beam(a, b, 0.36, 0.36)
            lathe(pts[3] + np.array((0, -0.05, 0.1)), (0, 0, 1), [(0.2, 0), (0.24, 0.16), (0.12, 0.36), (0, 0.42)], 8)
        m = 10; c = lambda x: z1 + 0.28 * (abs(x) / hw) ** 2.2
        for i in range(m):
            xa, xb = -hw - 0.1 + (2 * hw + 0.2) * i / m, -hw - 0.1 + (2 * hw + 0.2) * (i + 1) / m
            beam((xa, yc, c(xa) + 0.2), (xb, yc, c(xb) + 0.2), 0.4, 0.46, caps=(i in (0, m - 1))); beam((xa, yc, c(xa) + 0.48), (xb, yc, c(xb) + 0.48), 0.5, 0.1, caps=(i in (0, m - 1)))
        for sg in (-1, 1): lathe((sg * (hw + 0.02), yc, c(hw) + 0.4), (0, 0, 1), [(0.3, 0), (0.36, 0.2), (0.24, 0.5), (0.3, 0.66), (0.1, 0.86), (0, 0.9)], 8)
cap(7.9, 55.0, 57.6, 15.0, 17.1)

# ================= 메쉬 =================
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for blk in (bpy.data.meshes, bpy.data.materials, bpy.data.lights):
    for m in list(blk): blk.remove(m)
sc = bpy.context.scene
me = bpy.data.meshes.new('House'); me.from_pydata(V, [], F); me.update()
white = bpy.data.materials.new('White'); white.use_nodes = True
white.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (0.8, 0.8, 0.8, 1); white.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value = 1.0
me.materials.append(white); house = bpy.data.objects.new('House', me); sc.collection.objects.link(house)

bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); ly = bm.faces.layers.int.new('t'); names = list(KIND)
for f, t in zip(bm.faces, TG): f[ly] = names.index(t)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.verts.index_update()
LN = {'H': [], 'M': [], 'S': []}; rank = {'H': 0, 'M': 1, 'S': 2, None: 9}
for e in bm.edges:
    fs = e.link_faces; ks = [KIND[names[f[ly]]] for f in fs]
    if not ks: continue
    flat = len(fs) == 2 and e.calc_face_angle(0.0) < math.radians(38)
    if flat:
        if ks[0][2] and ks[1][2]: LN['S'].append((e.verts[0].index, e.verts[1].index))
        continue
    k = min((k[1] for k in ks), key=lambda q: rank[q])
    if k: LN[k].append((e.verts[0].index, e.verts[1].index))
co = [tuple(v.co) for v in bm.verts]; bm.free()
def lines(name, edges):
    used = sorted({i for e in edges for i in e}); ix = {v: k for k, v in enumerate(used)}
    m = bpy.data.meshes.new(name); m.from_pydata([co[i] for i in used], [(ix[a], ix[b]) for a, b in edges], []); m.update()
    o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); return o
LO = [lines('Hard', LN['H']), lines('Mid', LN['M']), lines('Soft', LN['S'])]

# ================= 그늘 굽기 + 바탕 밝기 =================
ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = ca; me.color_attributes.render_color_index = 0
n = len(ca.data); lt = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', lt)
tone = np.repeat(np.array([KIND[t][0] for t in TG]), lt); kinds = np.repeat(np.array([names.index(t) for t in TG]), lt)
if DRAFT:
    nr = np.empty(len(me.polygons) * 3, np.float32); me.polygons.foreach_get('normal', nr); nr = np.repeat(nr.reshape(-1, 3), lt, axis=0)
    g = 0.8 + 0.2 * np.clip(nr @ np.array((-0.45, -0.5, 0.75)), 0, 1)
else:
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 96; sc.cycles.max_bounces = 3; sc.cycles.use_adaptive_sampling = False
    w = sc.world or bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    sd = bpy.data.lights.new('Sun', 'SUN'); sd.energy = 2.0; sd.angle = math.radians(14)
    sun = bpy.data.objects.new('Sun', sd); sun.rotation_euler = (math.radians(46), 0, math.radians(-30)); sc.collection.objects.link(sun)
    for o in LO: o.hide_render = True
    for o in bpy.data.objects: o.select_set(False)
    house.select_set(True); bpy.context.view_layer.objects.active = house
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
    a = np.empty(n * 4, np.float32); ca.data.foreach_get('color', a); lum = a.reshape(n, 4)[:, :3].mean(axis=1)
    hi = float(np.percentile(lum, 90)); g = 0.70 + 0.30 * np.clip(lum / hi, 0, 1) ** 0.75
    bpy.data.objects.remove(sun, do_unlink=True)
pa = np.isin(kinds, [names.index(k) for k in ('paper',)]); g = np.where(pa, np.maximum(g, 0.95), g)
v = (g * tone) ** 2.2; a = np.ones((n, 4), np.float32); a[:, 0] = a[:, 1] = a[:, 2] = v; ca.data.foreach_set('color', a.ravel()); me.update()

out = os.path.join(ROOT, 'models', 'madang106.glb')
for o in bpy.data.objects: o.select_set(o is house or o in LO)
for o in LO: o.hide_render = False
bpy.context.view_layer.objects.active = house
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_normals=False, export_texcoords=False,
                          export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, use_mesh_edges=True)
# 웹에 넘길 방 자리: 이름 → c(three 좌표), n(문이 보는 쪽), s(배율)
R = {}
for nm, (x, y, z, k, s) in ROOMS.items():
    X, Y = (x, y) if k == 0 else (-y, x) if k == 1 else (y, -x); nn = {0: (0, 1), 1: (1, 0), 3: (-1, 0)}[k]
    R[nm] = {'c': [round(X, 3), round(z, 3), round(-Y, 3)], 'n': nn, 's': s}
json.dump(R, open(os.path.join(HERE, 'madang106-rooms.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
try: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'madang106.blend'), copy=True)
except Exception as ex: print(ex)
print('OK', os.path.getsize(out), 'faces', len(F), {k: len(x) for k, x in LN.items()}, R)
