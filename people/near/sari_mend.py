"""Mends the body under the sari (part b_blouse): 1. its finger ends, which were cut away together with the legs, come back from the body b_f08, made from the same model;
2. from the shoulders of the blouse a soft slope of skin runs up into the neck, so nobody looks into the body from behind.
python3 sari_mend.py   changes build/people.json and build/pack/folk.json; running it twice changes nothing"""

import sys, os, json, base64, gzip

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = HERE + '/../../'
import numpy as np
from mesh import weld, rims, normals

U = 6.2564e-5
nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
F = ROOT + 'build/people.json'
D = json.load(open(F))
raw = bytearray(gzip.decompress(base64.b64decode(D['bin'])))
part = next(p for p in D['h']['parts'] if p['n'] == 'b_blouse')
if part.get('neck'):
    print('already closed')
    sys.exit()
COL = dict(p=(np.int16, 3), k=(np.int16, 1), n=(np.int8, 4), u=(np.uint16, 2), j=(np.uint8, 4), w=(np.uint8, 4))
G = ROOT + 'build/pack/folk.json'
K = json.load(open(G))
full = next(p for p in D['h']['parts'] if p['n'] == 'b_f08')


def und(T, o, n, c):
    a = np.cumsum(np.frombuffer(bytes(raw[o : o + n * c * np.dtype(T).itemsize]), T).reshape(c, n).astype(np.int64), 1)
    b = np.iinfo(T).bits
    s = np.iinfo(T).min < 0
    a = (a + (1 << b - 1)) % (1 << b) - (1 << b - 1) if s else a % (1 << b)
    return a.T


def dl(a, T):
    a = np.asarray(a).astype(np.int64).reshape(len(a), -1).T
    d = np.diff(a, axis=1, prepend=0)
    return (d & ((1 << np.iinfo(T).bits) - 1)).astype('u%d' % np.dtype(T).itemsize).tobytes()


read = lambda l: (
    {c: und(T, l[c], l['v'], m) for c, (T, m) in COL.items()},
    (und(np.int16, l['t'], l['i'], 1)[:, 0] % 65536).reshape(-1, 3),
)


def write(l, A, T_):
    for c_, (T, _) in COL.items():
        while len(raw) % 4:
            raw.append(0)
        l[c_] = len(raw)
        raw.extend(dl(A[c_], T))
    while len(raw) % 4:
        raw.append(0)
    l['t'] = len(raw)
    raw.extend(dl(T_.reshape(-1), np.int16))
    l['i'] = int(T_.size)
    l['v'] = len(A['p'])


# ---------- fingers. Finest step: the triangles that are missing; the coarser ones: the whole hand, a finger's breadth over the wrist
shade = list(base64.b64decode(K['ao']['b_blouse']))
fs = base64.b64decode(K['ao']['b_f08'])
for q in range(3):
    l, m = part['lod'][q], full['lod'][q]
    A, T0 = read(l)
    B, TB = read(m)
    hand = np.abs(B['p'][:, 0] * U) > (0.30 if q == 0 else 0.375)
    if q == 0:
        have = {tuple(sorted(map(tuple, A['p'][t]))) for t in T0}
        new = np.array([t for t in TB if hand[t].all() and tuple(sorted(map(tuple, B['p'][t]))) not in have])
        near = B['p'][new][:, :, 1].max(1) * U < 1.02
        new = new[near]
    else:
        old = np.abs(A['p'][:, 0] * U) > 0.385
        T0 = T0[~old[T0].all(1)]
        new = TB[hand[TB].all(1)]
    u_, i_ = np.unique(new.reshape(-1), return_inverse=True)
    A = {c: np.concatenate([A[c], B[c][u_]]) for c in COL}
    T0 = np.concatenate([T0, i_.reshape(-1, 3) + l['v']])
    if q == 0:
        shade += [fs[k] for k in u_]
    print(
        'step',
        q,
        'fingers:',
        len(new),
        'triangles, lowest point %.3f, picture layers'
        % (A['p'][T0.reshape(-1)][np.abs(A['p'][T0.reshape(-1)][:, 0] * U) > 0.33][:, 1].min() * U),
        sorted(set((B['k'][u_, 0]).tolist())),
    )
    keep = np.unique(T0)
    if q:
        r_ = np.full(len(A['p']), -1)
        r_[keep] = np.arange(len(keep))
        A = {c: A[c][keep] for c in COL}
        T0 = r_[T0]
    write(l, A, T0)
# ---------- shoulders
l = part['lod'][0]
v = l['v']
A, T0 = read(l)
P = A['p'] * U
N = A['n'][:, :3] / 127.0
zone = A['k'][:, 0] >> 8
# the neckline of the cloth: the open edge of the cloth alone that lies round the neck
cl = T0[(zone[T0] == 0).all(1)]
f, i = weld(P, 8e3)
C = i[cl]
C = C[(C[:, 0] != C[:, 1]) & (C[:, 1] != C[:, 2]) & (C[:, 0] != C[:, 2])]
L = [r for r in rims(C) if P[f][r][:, 1].mean() > 1.36]
print('open edges of the cloth up there:', [(len(r), P[f][r].mean(0).round(3).tolist()) for r in L])
r = max(L, key=lambda r: np.ptp(P[f][r][:, 0]) if abs(P[f][r][:, 0].mean()) < 0.02 else 0)
R = P[f][r]
Rn = N[f][r]
axis = lambda y: np.stack([y * 0, y, -0.063 + (y - 1.522 + 0.05) * 0.25], 1)
# two runs: from the front of each shoulder to the corner at the back. Between the corners the older patch of skin lies as it did
side = (np.abs(R[:, 0]) > 0.046) & (R[:, 2] < axis(R[:, 1])[:, 2] + 0.040) & (R[:, 2] > -0.128)
X = []
Tn = []
Nn = []
m = 5
runs = []
for k0 in [k for k in range(len(r)) if side[k] and not side[k - 1]]:
    run = []
    k = k0
    while side[k % len(r)] and len(run) < len(r):
        run.append(k % len(r))
        k += 1
    if len(run) < 3:
        continue
    Q = R[run]
    Qn = Rn[run]
    low = np.clip((-0.075 - Q[:, 2]) / 0.04, 0, 1)[:, None]
    A0 = Q - Qn * (0.0035 + 0.0025 * low)
    y1 = np.maximum(Q[:, 1] + 0.006, 1.446)
    d = nz((Q - axis(Q[:, 1])) * [1, 0, 1])
    B0 = axis(y1) + d * 0.046
    rows = []
    for t in np.linspace(0, 1, m):
        bow = np.sin(np.pi * t)
        rows.append(
            A0 * (1 - t) + B0 * t - np.array([0, 1.0, 0]) * bow * 0.004 - d * bow * (0.002 + 0.010 * low)
        )  # a little hollow, like the slope between neck and shoulder; towards the back it lies under the older patch
    x = np.stack(rows).reshape(-1, 3)
    n = len(run)
    I, J = np.meshgrid(np.arange(m - 1), np.arange(n - 1), indexing='ij')
    a, b, e, g = (I * n + J).ravel(), (I * n + J + 1).ravel(), ((I + 1) * n + J).ravel(), ((I + 1) * n + J + 1).ravel()
    tn = np.concatenate([np.stack([a, b, e], 1), np.stack([b, g, e], 1)])
    nn = normals(dict(P=x, T=tn))
    if (nn * (x - axis(x[:, 1]) + [0, 0.05, 0])).sum(1).mean() < 0:
        tn = tn[:, ::-1]
        nn = -nn
    Tn.append(tn + sum(len(q) for q in X))
    X.append(x)
    Nn.append(nn)
    runs.append((n, x.min(0).round(3).tolist(), x.max(0).round(3).tolist()))
print('neckline', len(r), 'points; slopes:', runs)
X = np.concatenate(X)
Tn = np.concatenate(Tn)
Nn = np.concatenate(Nn)
n = 9
# it hangs on the same bones as what lies next to it
near = np.array([np.argmin(np.linalg.norm(P - x, axis=1) + (zone == 0) * (0.02 if q >= n * 2 else 0)) for q, x in enumerate(X)])
new = dict(
    p=np.round(X / U),
    k=np.full((len(X), 1), 769),
    n=np.round(np.c_[Nn, np.zeros(len(X))] * 127),
    u=A['u'][near],
    j=A['j'][near],
    w=A['w'][near],
)
write(l, {c: np.concatenate([A[c], new[c]]) for c in COL}, np.concatenate([T0, Tn + v]))
part['neck'] = 1
assert len(shade) == v
K['ao']['b_blouse'] = base64.b64encode(bytes(shade) + bytes([200]) * len(X)).decode()
json.dump(K, open(G, 'w'), separators=(',', ':'))
D['bin'] = base64.b64encode(gzip.compress(bytes(raw), 9)).decode()
json.dump(D, open(F, 'w'), separators=(',', ':'))
print('added', len(X), 'points', len(Tn), 'triangles; people.json', os.path.getsize(F) // 1024, 'KB')
