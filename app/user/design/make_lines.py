"""골목 그림(hanok_street.webp)의 선을 뽑아, 팀 디자인 v48(hall3d.js)의 3D 한옥과 똑같은 방식으로 그릴 자료를 만든다.
그림을 바꿨을 때만 다시 돌린다: python3 app/user/design/make_lines.py  (numpy, Pillow 필요)
v48 과 같은 점: 진한 선(Hard)·옅은 선(Soft)을 하나의 그물로 엮고, 13개 줄기가 닿는 점에서부터
선을 타고 간 거리(D)를 잰다. 화면에서는 앞머리가 일정한 빠르기로 D 를 따라가며 선을 긋는다."""
import base64, heapq, math, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
gray = np.asarray(Image.open(os.path.join(HERE, 'hanok_street.webp')).convert('L'), dtype=np.float64)
H, W = gray.shape

# 줄기가 닿을 곳(그림 안의 비율)과 들어오는 쪽. v48 처럼 왼쪽 4, 오른쪽 4, 앞(아래) 5
LEADS = [('l', .14, .27), ('l', .24, .42), ('l', .12, .62), ('l', .30, .80),
         ('r', .86, .27), ('r', .76, .42), ('r', .88, .62), ('r', .70, .80),
         ('b', .20, .95), ('b', .38, .88), ('b', .50, .85), ('b', .62, .88), ('b', .80, .95)]


def edges_of(a, lo=14, hi=38):
    """Canny 가장자리 찾기: 획의 테두리를 한 점 굵기 선으로 남긴다(창살·기왓골까지 선으로 남는다)."""
    s = a
    for ax in (0, 1):
        p = np.pad(s, [(1, 1) if k == ax else (0, 0) for k in (0, 1)], 'edge')
        n = p.shape[ax]
        s = p.take(range(0, n - 2), ax) * .25 + p.take(range(1, n - 1), ax) * .5 + p.take(range(2, n), ax) * .25
    p = np.pad(s, 1, 'edge')
    gx = p[:-2, 2:] + 2 * p[1:-1, 2:] + p[2:, 2:] - p[:-2, :-2] - 2 * p[1:-1, :-2] - p[2:, :-2]
    gy = p[2:, :-2] + 2 * p[2:, 1:-1] + p[2:, 2:] - p[:-2, :-2] - 2 * p[:-2, 1:-1] - p[:-2, 2:]
    mag = np.hypot(gx, gy)
    ang = (np.rad2deg(np.arctan2(gy, gx)) + 180) % 180
    m = np.pad(mag, 1)

    def nb(dy, dx):
        return m[1 + dy:m.shape[0] - 1 + dy, 1 + dx:m.shape[1] - 1 + dx]

    thin = np.zeros(a.shape, bool)
    for pick, (dy, dx) in (((ang < 22.5) | (ang >= 157.5), (0, 1)), ((ang >= 22.5) & (ang < 67.5), (1, 1)),
                           ((ang >= 67.5) & (ang < 112.5), (1, 0)), ((ang >= 112.5) & (ang < 157.5), (1, -1))):
        thin |= pick & (mag >= nb(dy, dx)) & (mag > nb(-dy, -dx))
    weak, out = thin & (mag > lo), thin & (mag > hi)
    while True:
        o = np.pad(out, 1)
        grow = weak & ~out & (o[:-2, :-2] | o[:-2, 1:-1] | o[:-2, 2:] | o[1:-1, :-2] | o[1:-1, 2:] | o[2:, :-2] | o[2:, 1:-1] | o[2:, 2:])
        if not grow.any():
            return out
        out |= grow


def trace(skel):
    """한 줄짜리 점들을 갈림길 사이의 꺾은선으로 잇는다."""
    pts = set(zip(*[v.tolist() for v in np.nonzero(skel)[::-1]]))
    near = {}
    for x, y in pts:
        l = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + dx, y + dy) in pts]
        l += [(x + dx, y + dy) for dx, dy in ((1, 1), (1, -1), (-1, 1), (-1, -1))
              if (x + dx, y + dy) in pts and (x + dx, y) not in pts and (x, y + dy) not in pts]
        near[(x, y)] = l
    used, chains = set(), []

    def walk(a, b):
        used.add(frozenset((a, b)))
        chain = [a, b]
        while len(near[b]) == 2:
            nxt = near[b][0] if near[b][0] != a else near[b][1]
            if frozenset((b, nxt)) in used:
                break
            used.add(frozenset((b, nxt)))
            a, b = b, nxt
            chain.append(b)
        return chain

    for ends_only in (True, False):
        for a in sorted(pts):
            if ends_only and len(near[a]) == 2:
                continue
            for b in near[a]:
                if frozenset((a, b)) not in used:
                    chains.append(walk(a, b))
    return chains, near


def simplify(chain, eps):
    keep = [False] * len(chain)
    keep[0] = keep[-1] = True
    stack = [(0, len(chain) - 1)]
    while stack:
        i, j = stack.pop()
        (x1, y1), (x2, y2) = chain[i], chain[j]
        dx, dy = x2 - x1, y2 - y1
        d = math.hypot(dx, dy)
        far, at = 0, None
        for k in range(i + 1, j):
            x, y = chain[k]
            off = abs(dy * (x - x1) - dx * (y - y1)) / d if d else math.hypot(x - x1, y - y1)
            if off > far:
                far, at = off, k
        if far > eps:
            keep[at] = True
            stack += [(i, at), (at, j)]
    return [p for p, k in zip(chain, keep) if k]


def rnd(i):
    v = math.sin(i * 127.1 + 311.7) * 43758.5453
    return v - math.floor(v)


pad = np.pad(gray, 1, 'edge')
darkest = np.minimum.reduce([pad[1 + dy:H + 1 + dy, 1 + dx:W + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1)])
chains, near = trace(edges_of(gray))

V, ids, adj, segs = [], {}, [], []


def vid(p):
    if p not in ids:
        ids[p] = len(V)
        V.append(p)
        adj.append([])
    return ids[p]


def link(a, b, f):
    if a != b:
        d = math.dist(V[a], V[b]) * f
        adj[a].append((b, d))
        adj[b].append((a, d))


for chain in chains:
    loose = len(near[chain[0]]) == 1 or len(near[chain[-1]]) == 1
    if len(chain) < 4 or (loose and len(chain) < 8):            # 잔 부스러기는 버린다
        continue
    hard = 1 if np.mean([darkest[y, x] for x, y in chain]) < 160 else 0
    line = simplify(chain, 1.1)
    for (x1, y1), (x2, y2) in zip(line, line[1:]):
        n = max(1, math.ceil(math.hypot(x2 - x1, y2 - y1) / 14))   # 긴 선은 나눠야 앞머리가 고르게 지나간다
        prev = vid((x1, y1))
        for k in range(1, n + 1):
            cur = vid((round(x1 + (x2 - x1) * k / n), round(y1 + (y2 - y1) * k / n)))
            if cur != prev:
                segs.append((prev, cur, hard))
            prev = cur

# v48 weave(): 선마다 빠르기가 조금씩 달라 앞머리가 들쭉날쭉 뻗는다
for i, (a, b, hard) in enumerate(segs):
    link(a, b, (0.9 + rnd(i) * 0.25) if hard else (1.15 + rnd(i + 0.5) * 0.3))
# 떨어져 있는 선으로도 옮겨 붙도록, 가까운 점끼리 보이지 않는 다리를 놓는다
C = 20
cells = {}
for v, (x, y) in enumerate(V):
    key = (x // C, y // C)
    if key in cells:
        link(v, cells[key], 2.2)
    else:
        cells[key] = v
for (cx, cy), v in cells.items():
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            if (dx, dy) > (0, 0) and (cx + dx, cy + dy) in cells:
                link(v, cells[(cx + dx, cy + dy)], 2.2)

hard_v = sorted({a for a, b, h in segs if h} | {b for a, b, h in segs if h})
seeds = []
for side, u, v in LEADS:
    s = min(hard_v, key=lambda i: (V[i][0] - u * W) ** 2 + (V[i][1] - v * H) ** 2)
    seeds.append((side, s))
D = [math.inf] * len(V)
heap = [(0.0, s) for _, s in seeds]
for _, s in seeds:
    D[s] = 0.0
heapq.heapify(heap)
while heap:
    d, a = heapq.heappop(heap)
    if d > D[a]:
        continue
    for b, w in adj[a]:
        if d + w < D[b]:
            D[b] = d + w
            heapq.heappush(heap, (d + w, b))
MAXD = max(d for d in D if d < math.inf)
for v in range(len(V)):
    if D[v] == math.inf:
        D[v] = min(MAXD, min(math.dist(V[v], V[s]) for _, s in seeds) * 1.6)

Q = 50000                     # D 를 MAXD = Q 로 맞춰 담는다
rows = []
for a, b, hard in segs:
    if D[a] > D[b]:
        a, b = b, a
    rows.append((V[a][0], V[a][1], V[b][0], V[b][1], round(D[a] / MAXD * Q), round(D[b] / MAXD * Q), hard))
rows.sort(key=lambda r: (r[6], r[4]))
data = np.array(rows, dtype='<u2')
lead = [[side, V[s][0], V[s][1]] for side, s in seeds]
with open(os.path.join(HERE, 'street_lines.js'), 'w', encoding='utf-8') as f:
    f.write('/* make_lines.py 가 만든 파일. 손으로 고치지 않는다 */\n')
    f.write("window.STREET_LINES = { w: %d, h: %d, q: %d, leads: %s, data: '%s' };\n" % (
        W, H, Q, str(lead).replace("'", '"'), base64.b64encode(data.tobytes()).decode()))
print('segments', len(rows), 'hard', int(data[:, 6].sum()), 'vertices', len(V), 'maxd', round(MAXD))
