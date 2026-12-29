"""Mends the older figures in build/people.json where one sees it from two or three metres:
1. men in a sleeveless vest (b_ganji, b_ganjis): the upper arm was a shirt sleeve painted like skin. It now has the width of the arm below it, no ledge; its upper end runs in under the vest, so nobody looks into the body through the arm hole; two slivers of skin at the waist are cloth again
2. the end of the sari (saree_pallu): its pleats lie flat over the shoulder instead of standing up like a paper crown
3. the wrapped cloth of the porters (lungi, lungi_half): wide enough for the hips under it
python3 folk_mend.py [out.json]   each part once, running it again changes nothing. Afterwards folk_ao.py   (about 6 s, 150 MB)"""

import sys, os, json, base64, gzip

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = HERE + '/../../'
import numpy as np
from mesh import BVH, weld, rims, normals

U = 6.2564e-5
nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
F = ROOT + 'build/people.json'
D = json.load(open(F))
raw = bytearray(gzip.decompress(base64.b64decode(D['bin'])))
PP = {p['n']: p for p in D['h']['parts']}
COL = dict(p=(np.int16, 3), k=(np.int16, 1), n=(np.int8, 4), u=(np.uint16, 2), j=(np.uint8, 4), w=(np.uint8, 4), c=(np.uint8, 4))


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
    {c: und(T, l[c], l['v'], m) for c, (T, m) in COL.items() if c in l},
    (und(np.int16, l['t'], l['i'], 1)[:, 0] % 65536).reshape(-1, 3),
)


def write(l, A, T_):
    """the same length again: in the old place. Longer: at the end of the file"""
    same = len(A['p']) == l['v'] and T_.size == l['i']
    for c_ in A:
        b = dl(A[c_], COL[c_][0])
        if not same:
            while len(raw) % 4:
                raw.append(0)
            l[c_] = len(raw)
            raw.extend(b)
        else:
            raw[l[c_] : l[c_] + len(b)] = b
    b = dl(T_.reshape(-1), np.int16)
    if same:
        raw[l['t'] : l['t'] + len(b)] = b
    else:
        while len(raw) % 4:
            raw.append(0)
        l['t'] = len(raw)
        raw.extend(b)
    l['i'] = int(T_.size)
    l['v'] = len(A['p'])


def tone(P, T, Pn, A):  # new points hang on the same bones as the old surface below them
    b = BVH(P, T)
    q, t, w = b.near(Pn, 0.2)
    W = np.zeros((len(P), 60))
    np.add.at(W, (np.arange(len(P))[:, None].repeat(4, 1), A['j']), A['w'] / 255.0)
    return (W[T[t]] * w[..., None]).sum(1), T[t][np.arange(len(t)), w.argmax(1)]


def top4(W):
    j = np.argsort(-W, 1)[:, :4]
    w = np.take_along_axis(W, j, 1)
    w /= w.sum(1, keepdims=True)
    w = np.floor(w * 255 + 0.5)
    w[:, 0] += 255 - w.sum(1)
    return j, w


def ganji(part):
    for q, l in enumerate(part['lod']):
        A, T = read(l)
        P = A['p'] * U
        N = A['n'][:, :3] / 127.0
        k = A['k'][:, 0]
        v = len(P)
        sk = (k >> 8) == 3
        # slivers at the waist, cut off with the sleeves: back to cloth, back to where they were cut, and shut
        w = sk & (P[:, 1] < 1.2)
        cloth = k[(k >> 8 == 0) & (np.abs(P[:, 0]) < 0.17) & (P[:, 1] > 1.0) & (P[:, 1] < 1.3)]
        k[w] = np.bincount(cloth).argmax()
        for s in (1, -1):
            m = w & (P[:, 0] * s > 0)
            e = np.flatnonzero(m & (np.abs(P[:, 0] * s - 0.190) < 0.0035))
            t = np.flatnonzero(~w & (np.abs(P[:, 0] * s - 0.178) < 0.0012) & (P[:, 1] > 1.0) & (P[:, 1] < 1.15))
            mid = lambda i: (P[i].min(0) + P[i].max(0)) / 2
            go = mid(t) - mid(e) if len(e) > 2 and len(t) > 2 else np.array([-0.012 * s, -0.012, 0])
            P[m] += go
            for i in e:
                if len(t):
                    P[i] = P[t[np.argmin(np.linalg.norm(P[t] - P[i], axis=1))]]
        sk &= ~w
        new = []
        TN = []
        gone = np.zeros(len(T), bool)
        n0 = v
        if q == 0:
            for s in (1, -1):
                """the upper arm anew: rings from under the edge of the vest to under the skin of the bare arm. Near the shoulder they follow the old sleeve, further down the arm itself"""
                L = P[:, 0] * s > 0
                sl = L & sk
                ts = sl[T].all(1)
                bare = L & (k >> 8 == 0) & (P[:, 0] * s > 0.245) & (P[:, 1] > 1.10)
                tb = bare[T].all(1)
                arm = BVH(P, T[tb])
                f, i = weld(P)
                E = [r for r in rims(i[T[tb]]) if (np.abs(P[f][r][:, 0]) < 0.335).all()]
                r = max(E, key=len)
                B = P[f][r]
                cB = (B.min(0) + B.max(0)) / 2
                a1 = np.array([0.4161 * s, 1.2299, -0.0192])
                m = bare & (np.linalg.norm(P - a1, axis=1) < 0.075)
                axis = nz((P[m].min(0) + P[m].max(0)) / 2 * 0.5 + a1 * 0.5 - cB)
                S = P[L & (k >> 8 == 0) & (np.abs(np.abs(P[:, 0]) - 0.178) < 0.0015) & (P[:, 1] > 1.25)]
                cS = (S.min(0) + S.max(0)) / 2
                nt = 20
                th = np.arange(nt) * 2 * np.pi / nt
                ex = np.array([1.0 * s, 0, 0])
                st = np.array([-0.24, -0.02, 0.12, 0.27, 0.42, 0.57, 0.72, 0.86, 0.97, 1.07])
                rows = []

                def ring(c, n):
                    u = nz(np.cross(n, [0, 0, 1.0])) * -s
                    w_ = np.cross(n, u)
                    return np.cos(th)[:, None] * u + np.sin(th)[:, None] * w_

                def width(b, c, d, far=0.16):
                    t, i_ = b.rays(c + d * far, -d)
                    t = np.where(i_ < 0, np.nan, far - t)
                    t = np.where(t < 0.02, np.nan, t)
                    ok = ~np.isnan(t)
                    return np.interp(np.arange(nt), np.flatnonzero(ok), t[ok], period=nt) if ok.sum() > 4 else None

                cE = cB + axis * 0.010
                dE = ring(cE, axis)
                rE = np.median([width(arm, cB + axis * z, dE) for z in (0.008, 0.014, 0.020, 0.026)], 0)
                rE = (np.roll(rE, 1) + 2 * rE + np.roll(rE, -1)) / 4
                dS = ring(cS, ex)
                rel = S - cS
                aS = np.arctan2(rel @ dS[nt // 4], rel @ dS[0]) % (2 * np.pi)
                o = np.argsort(aS)
                rS = np.interp(th, aS[o], np.linalg.norm(rel[:, 1:], axis=1)[o], period=2 * np.pi)
                rS = (np.roll(rS, 1) + 2 * rS + np.roll(rS, -1)) / 4 - 0.0032  # as wide as the arm hole, less the cloth
                rel = B - cB
                aB = np.arctan2(rel @ dE[nt // 4], rel @ dE[0]) % (2 * np.pi)
                o = np.argsort(aB)
                BP = np.stack(
                    [np.interp(th, aB[o], B[o][:, e], period=2 * np.pi) for e in range(3)], 1
                )  # the edge of the bare arm itself: the last rings end in it
                for t in st:
                    n = nz(ex * (1 - sm(0, 1, t)) + axis * sm(0, 1, t))
                    c = cS + (cE - cS) * max(t, 0.0) + ex * min(t, 0.0) * 0.11
                    c = c + np.array([0, 0.012, 0]) * np.sin(np.pi * np.clip(t, 0, 1))
                    d = ring(c, n)
                    up = np.clip(d[:, 1] * 0.5 + 0.5, 0, 1)
                    g = sm(-0.05, 0.62, t) * (1 - up) + sm(0.06, 1.0, t) * up
                    r_ = rS * (1 - g) + rE * (1 + 0.05 * np.sin(np.pi * np.clip(t, 0, 1))) * g  # full over the shoulder, hollow under it
                    if t < 0:
                        r_ = r_ * (1 + t * 0.5)
                    if t > 0.9:
                        r_ = rE + (0.0003 if t < 1 else -0.0045)
                    x = c + d * r_[:, None]
                    x = x + (BP + d * 0.0002 - x) * sm(0.45, 0.96, t) if t < 1 else BP + axis * 0.009 - dE * 0.0045
                    rows.append(x)
                X = np.array(rows)
                m_ = len(st)
                I = np.arange(m_ * nt).reshape(m_, nt)
                a_, b_, c_, d_ = I[:-1], np.roll(I[:-1], -1, 1), np.roll(I[1:], -1, 1), I[1:]
                t_ = np.concatenate([np.stack([a_, b_, c_], -1).reshape(-1, 3), np.stack([a_, c_, d_], -1).reshape(-1, 3)])
                x = X.reshape(-1, 3)
                nn = normals(dict(P=x, T=t_))
                out = (nn * (X - X.mean(1, keepdims=True)).reshape(-1, 3)).sum(1).mean()
                if out < 0:
                    t_ = t_[:, ::-1]
                    nn = -nn
                W, near = tone(P, T[ts | tb], x, A)
                W = W.reshape(m_, nt, -1)
                for _ in range(2):
                    W[1:-1] = 0.5 * W[1:-1] + 0.25 * (W[:-2] + W[2:])
                j, w4 = top4(W.reshape(m_ * nt, -1))
                o = {c: A[c][near].copy() for c in A}
                o['p'] = np.round(x / U)
                o['n'][:, :3] = np.round(nn * 127)
                o['k'][:] = 768
                o['j'] = j
                o['w'] = w4
                new.append(o)
                TN.append(t_ + n0)
                n0 += len(x)
                gone |= ts
                print('  side %+d: old sleeve %d triangles, arm %.0f mm where it begins, new rings %d' % (s, ts.sum(), 1e3 * rE.mean(), m_))
                rel = P - cB
                h = rel @ axis
                a = bare & (h < 0.012) & (h > -0.01)
                rad = nz(rel - h[:, None] * axis)
                N[a] = nz(N[a] * 0.25 + rad[a] * 0.75)
        e = (k >> 8 == 0) & (np.abs(np.abs(P[:, 0]) - 0.178) < 0.0015) & (P[:, 1] > 1.25)
        P[e] -= N[e] * 0.004  # the edge of the vest lies on the skin
        A['p'] = np.round(P / U)
        A['k'][:, 0] = k
        A['n'][:, :3] = np.round(nz(N) * 127)
        if new:
            A = {c: np.concatenate([A[c]] + [o[c] for o in new]) for c in A}
            T = np.concatenate([T[~gone]] + TN)
            keep = np.unique(T)
            r = np.full(len(A['p']), -1)
            r[keep] = np.arange(len(keep))
            A = {c: A[c][keep] for c in A}
            T = r[T]
        # what is still open at the waist gets a point in its middle
        p = A['p'] * U
        f, i = weld(p, 5e3)
        C = i[T]
        good = (C[:, 0] != C[:, 1]) & (C[:, 1] != C[:, 2]) & (C[:, 0] != C[:, 2])
        holes = [
            h
            for h in rims(C[good])
            if 2 < len(h) < 24 and (np.abs(p[f][h][:, 0]) > 0.14).all() and (p[f][h][:, 1] > 0.98).all() and (p[f][h][:, 1] < 1.17).all()
        ]
        for h in holes:
            a = f[h]
            o = {c: A[c][a[:1]].copy() for c in A}
            o['p'] = np.round(A['p'][a].mean(0, keepdims=True))
            m = A['n'][a].astype(float).mean(0)
            o['n'] = np.round(np.r_[nz(m[:3]) * 127, m[3]])[None]
            o['u'] = np.round(A['u'][a].astype(float).mean(0, keepdims=True))
            T = np.concatenate([T, np.stack([np.roll(a, -1), a, np.full(len(a), len(A['p']))], 1)])
            A = {c: np.concatenate([A[c], o[c]]) for c in A}
        write(l, A, T)
        print('  step', q, 'points', v, '->', len(A['p']), 'waist', int(w.sum()), 'holes shut', [len(h) for h in holes])


def pallu(part):
    B, TB = read(PP['b_blouse']['lod'][0])
    body = BVH(B['p'] * U, TB)
    for q, l in enumerate(part['lod'][:2]):
        A, T = read(l)
        P = A['p'] * U
        f, i = weld(P)
        G = P[f]
        uv = A['u'][f] / 65535.0 * 8 - 2
        E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])
        E = i[E]
        E = np.unique(np.sort(E[E[:, 0] != E[:, 1]], 1), axis=0)
        d = np.abs(uv[E[:, 0]] - uv[E[:, 1]])
        X = E[d[:, 0] > 2.2 * d[:, 1]]  # neighbours across the cloth
        w = sm(1.25, 1.35, G[:, 1])[:, None]
        H = G.copy()
        lay = 0.009 if q == 0 else 0.014
        for _ in range(7):
            s = np.zeros_like(H)
            c = np.zeros(len(H))
            np.add.at(s, X[:, 0], H[X[:, 1]])
            np.add.at(s, X[:, 1], H[X[:, 0]])
            np.add.at(c, X.ravel(), 1)
            av = np.where((c > 1)[:, None], s / np.maximum(c, 1)[:, None], H)
            H = H + (av - H) * 0.5 * w
            z, t, b = body.near(H, 0.1)
            tr = body.P[body.T[t]]
            n = nz(np.cross(tr[:, 1] - tr[:, 0], tr[:, 2] - tr[:, 0]))
            h = ((H - z) * n).sum(1)
            H = H + n * (np.clip(lay - h, 0, 0.03) * w[:, 0])[:, None]  # never closer to the blouse than the cloth is thick
        go = H - G
        H = G + go * np.minimum(
            1, (0.024 if q == 0 else 0.014) / (np.linalg.norm(go, axis=1, keepdims=True) + 1e-9)
        )  # nobody walks across the shoulder
        n = normals(dict(P=H, T=i[T]))
        old = A['n'][:, :3] / 127.0
        n = n[i]
        n *= np.sign((n * old).sum(1, keepdims=True) + 1e-9)
        b = w[i]
        N = nz(old * (1 - b) + n * b)
        mv = np.linalg.norm(H - G, axis=1)
        print(
            '  step',
            q,
            'edges across',
            len(X),
            'of',
            len(E),
            'moved most %.1f mm, on the shoulder %.1f mm' % (1e3 * mv.max(), 1e3 * mv[G[:, 1] > 1.36].mean()),
        )
        A['p'] = np.round(H[i] / U)
        A['n'][:, :3] = np.round(N * 127)
        write(l, A, T)


def lungi(part):
    """hips and the hem of the vest came through at the waist: the cloth goes round both kinds of body it is worn with"""
    for q, l in enumerate(part['lod'][:3]):
        A, T = read(l)
        P = A['p'] * U
        f, i = weld(P)
        G = P[f]
        H = G.copy()
        C = i[T]
        E = np.concatenate([C[:, [0, 1]], C[:, [1, 2]], C[:, [2, 0]]])
        E = E[E[:, 0] != E[:, 1]]
        n = np.bincount(E.ravel(), minlength=len(f))
        lay = (0.0072, 0.011, 0.018)[q]
        B = []
        for b in ('b_a11s', 'b_ganjis'):
            a, t = read(PP[b]['lod'][min(q, len(PP[b]['lod']) - 1)])
            p = a['p'] * U
            m = ((p[t][:, :, 1] > 0.45) & (p[t][:, :, 1] < 1.12) & (np.abs(p[t][:, :, 0]) < 0.30)).all(1)
            arm = np.isin(a['j'], (7, 8, 9, 11, 12, 13)) | (a['j'] > 21)
            m &= ~((a['w'] * arm).sum(1) > 100)[t].any(1)
            B.append(BVH(p, t[m]))
        for turn in range(4):
            d = np.zeros(len(H))
            out = nz((H - [0, 0, -0.02]) * [1, 0, 1])
            for b in B:
                z, t, w = b.near(H, 0.08)
                tr = b.P[b.T[t]]
                nn = nz(np.cross(tr[:, 1] - tr[:, 0], tr[:, 2] - tr[:, 0]))
                h = ((H - z) * nn).sum(1)
                ok = ((nn * out).sum(1) > 0.5) & (np.linalg.norm(H - z, axis=1) < 0.035) & (H[:, 1] > 0.62)
                d = np.maximum(d, np.where(ok, np.clip(lay - h, 0, 0.025), 0))
            if not turn:
                print(
                    '  step',
                    q,
                    'too tight at',
                    int((d > 0.001).sum()),
                    'points, by %.1f mm at most, %.1f mm in the middle'
                    % (1e3 * d.max(), 1e3 * np.median(d[d > 0.001]) if (d > 0.001).any() else 0),
                )
            for _ in range(2):
                s = np.zeros(len(H))
                np.add.at(s, E[:, 0], d[E[:, 1]])
                np.add.at(s, E[:, 1], d[E[:, 0]])
                d = np.maximum(d, s / np.maximum(n, 1) * 0.8)
            H = H + out * d[:, None]
            go = ((H - G) * out).sum(1)
            H = G + out * np.clip(go, 0, (0.020, 0.024, 0.028)[q])[:, None]
        mv = np.linalg.norm(H - G, axis=1)
        nn = normals(dict(P=H, T=C))
        old = A['n'][:, :3] / 127.0
        nn = nn[i]
        nn *= np.sign((nn * old).sum(1, keepdims=True) + 1e-9)
        b = np.clip(mv[i] / 0.004, 0, 1)[:, None] * 0.7
        A['p'] = np.round(H[i] / U)
        A['n'][:, :3] = np.round(nz(old * (1 - b) + nn * b) * 127)
        write(l, A, T)
        print('  step', q, 'let out by %.1f mm at most, %d of %d points' % (1e3 * mv.max(), (mv > 0.001).sum(), len(mv)))


for n, f in (('b_ganji', ganji), ('b_ganjis', ganji), ('saree_pallu', pallu), ('lungi', lungi), ('lungi_half', lungi)):
    if PP[n].get('mend'):
        print(n, 'is mended already')
        continue
    print(n)
    f(PP[n])
    PP[n]['mend'] = 1
OUT = sys.argv[1] if len(sys.argv) > 1 else F
D['bin'] = base64.b64encode(gzip.compress(bytes(raw), 9)).decode()
json.dump(D, open(OUT, 'w'), separators=(',', ':'))
print('people.json', os.path.getsize(OUT) // 1024, 'KB')
