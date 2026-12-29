"""Soft shade for every older head and body and for the clothes over them, one number for each point of the finest step: build/pack/folk.json = { ao: { name: base64 } }. python3 folk_ao.py    (about 30 s, 250 MB)"""

import sys, os, json, base64, gzip, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from mesh import BVH, normals, weld

D = json.load(open(HERE + '/../../build/people.json'))
raw = gzip.decompress(base64.b64decode(D['bin']))
U = 6.2564e-5
out = {}


def und(T, o, n, c):
    a = np.cumsum(np.frombuffer(raw, T, n * c, o).reshape(c, n).astype(np.int64), 1)
    b = np.iinfo(T).bits
    s = np.iinfo(T).min < 0
    a = (a + (1 << b - 1)) % (1 << b) - (1 << b - 1) if s else a % (1 << b)
    return a.T


P_ = {}
for p in D['h']['parts']:
    if p['k'] not in ('head', 'body', 'hero', 'gar') or p['n'] in ('beardL', 'beardS', 'gloves_m', 'calf_m', 'calf_f'):
        continue
    l = p['lod'][0]
    v = l['v']
    P = und(np.int16, l['p'], v, 3) * U
    T = (und(np.int16, l['t'], l['i'], 1)[:, 0] % 65536).reshape(-1, 3)
    N = und(np.int8, l['n'], v, 4)[:, :3] / 127.0
    k = und(np.int16, l['k'], v, 1)[:, 0]
    P_[p['n']] = (p, P, T, N, k)
# who wears it and what else is worn with it
WITH = dict(
    saree_skirt=['b_blouse', 'saree_pallu', 'h_fmedn'],
    saree_pallu=['b_blouse', 'saree_skirt', 'h_fmedn'],
    odhni=['b_f06', 'h_fmedn'],
    dupatta=['b_f06', 'h_fmedn'],
    stole=['b_fmed', 'h_fmedn'],
    nauvari=['b_blouse', 'h_fmedn'],
    lungi=['b_a11s', 'h_poln'],
    lungi_half=['b_a11s', 'h_poln'],
    vest_hv=['b_a11', 'h_poln'],
    bandi=['b_a15', 'h_poln'],
    apron=['b_a14', 'h_poln'],
    towel=['b_ganji', 'h_poln'],
    gamcha=['b_ganji', 'h_poln'],
    raincoat_m=['b_a09', 'h_poln'],
    raincoat_f=['b_f08', 'h_fmedn'],
)
for n, (p, P, T, N, k) in P_.items():
    if p['k'] != 'gar':
        continue
    L = [P_[m] for m in WITH[n]]
    at = np.cumsum([len(P)] + [len(q[1]) for q in L])
    f, i = weld(P)
    i = i.reshape(-1)
    C = i[T]
    g = np.arange(len(f))
    for _ in range(
        400
    ):  # buttons and pockets are too small to shade the cloth: at its few points they would leave dark patches as wide as a hand
        h = g.copy()
        m = np.minimum.reduce([g[C[:, 0]], g[C[:, 1]], g[C[:, 2]]])
        [np.minimum.at(h, C[:, e], m) for e in range(3)]
        if (h == g).all():
            break
        g = h
    x = P[T]
    area = np.bincount(g[C[:, 0]], np.linalg.norm(np.cross(x[:, 1] - x[:, 0], x[:, 2] - x[:, 0]), axis=1) / 2, len(f))
    big = area[g[C[:, 0]]] > 0.004
    b = BVH(np.concatenate([P] + [q[1] for q in L]), np.concatenate([T[big]] + [q[2] + at[i_] for i_, q in enumerate(L)]))
    q = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6)
    a, _ = b.shade(P, q, 128, 0.004, 0.30)
    s = np.zeros(len(f))
    m = np.zeros(len(f))
    np.add.at(s, i, a)
    np.add.at(m, i, 1)
    a = 0.3 * a + 0.7 * (s / m)[i]
    out[n] = np.clip(np.round(np.clip(a, 0.30, 1) * 255), 0, 255).astype(np.uint8)
    print('%-12s mean %.2f, tenth %.2f, least %.2f' % (n, a.mean(), np.quantile(a, 0.1), a.min()))
for n, (p, P, T, N, k) in P_.items():
    if p['k'] == 'gar':
        continue
    # a head stands on shoulders, a body carries a head: each is shaded with the usual other half beside it
    mate = ('b_a14' if p['s'] == 'm' else 'b_fmed') if n[0] == 'h' else ('h_poln' if p['s'] == 'm' else 'h_fmedn')
    _, Pm, Tm, _, _ = P_[mate]
    b = BVH(np.concatenate([P, Pm]), np.concatenate([T, Tm + len(P)]))
    q = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6)
    a, _ = b.shade(P, q, 96, 0.0022, 0.20)
    c, _ = b.shade(P, -q, 64, 0.0022, 0.20)
    hair = (k >> 8) == 2
    a = np.where(hair, np.maximum(a, c), a)
    f, i = weld(P)
    i = i.reshape(-1)
    s = np.zeros(len(f))
    m = np.zeros(len(f))
    np.add.at(s, i, a)
    np.add.at(m, i, 1)
    a = np.where(hair, a, 0.5 * a + 0.5 * (s / m)[i])
    out[n] = np.clip(np.round(np.clip(a, 0.06, 1) * 255), 0, 255).astype(np.uint8)
f = HERE + '/../../build/pack/folk.json'
json.dump(dict(ao={k: base64.b64encode(v.tobytes()).decode() for k, v in out.items()}), open(f, 'w'), separators=(',', ':'))
print(len(out), 'parts', sum(len(v) for v in out.values()), 'points', os.path.getsize(f) // 1024, 'KB')
print({k: (round(float(v.mean()) / 255, 2), int(v.min())) for k, v in list(out.items())[:6]})
