"""Arjun for the middle distance and for mirror and street shadow: all his parts in one mesh with few triangles, his hair as one soft shell. python3 far.py  -> out/far.npz"""

import sys, os, ctypes

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = HERE + '/out/'
import numpy as np
from scipy.spatial import cKDTree
from mesh import weld, normals, BVH

lib = ctypes.CDLL(HERE + '/simp.so')


def simp(P, T, uv, want, K=None, keep=None):
    """points with their own picture coordinates (one point per corner) -> fewer triangles; gives which of the points are left and the triangles between them"""
    f, i = weld(P)
    Pw = np.ascontiguousarray(P[f], np.float64)
    Tw = np.ascontiguousarray(i[T], np.int32)
    u = np.round(uv * 8192).astype(np.int64)
    _, c0, c = np.unique(np.c_[i, u], axis=0, return_index=True, return_inverse=True)
    C = np.ascontiguousarray(c.reshape(-1)[T], np.int32)
    K = np.zeros(len(T), np.int32) if K is None else np.ascontiguousarray(K, np.int32)
    kp = np.zeros(len(f)) if keep is None else np.ascontiguousarray(keep[f], np.float64)
    p = lambda a: a.ctypes.data_as(ctypes.c_void_p)
    n = lib.simp(len(Pw), p(Pw), len(Tw), p(Tw), p(C), p(K), int(want), p(kp))
    V = c0[C[:n]]
    o, t = np.unique(V.reshape(-1), return_inverse=True)
    return o, t.reshape(-1, 3), K[:n]


sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def shell(S, H, nt=34, nf=56):
    """the hair as a height above the middle of the head, in every direction"""
    C = np.array([0, 1.690, -0.012])
    X = np.concatenate([S['hair.P'].reshape(-1, 3), S['front.P'][:, :5].reshape(-1, 3)])
    D = X[:, None][:, 0] - C
    r = np.linalg.norm(D, axis=1)
    d = D / r[:, None]
    Tg = np.gradient(S['hair.P'], axis=1).reshape(-1, 3)
    Tg = np.concatenate([Tg, np.gradient(S['front.P'][:, :5], axis=1).reshape(-1, 3)])
    Tg /= np.linalg.norm(Tg, axis=1, keepdims=True) + 1e-9
    t = cKDTree(d)
    hd = H['P'] - C
    hr = np.linalg.norm(hd, axis=1)
    ht = cKDTree(hd / hr[:, None])
    th = np.linspace(0.02, 2.62, nt)
    ph = np.linspace(0, 2 * np.pi, nf + 1)[:-1]
    a, b = np.meshgrid(th, ph, indexing='ij')
    g = np.stack([np.sin(a) * np.sin(b), np.cos(a), np.sin(a) * np.cos(b)], -1)
    G = g.reshape(-1, 3)
    R = np.zeros(len(G))
    TT = np.zeros((len(G), 3))
    on = np.zeros(len(G))
    base = hr[ht.query(G, 6)[1]].mean(1)
    for i, q in enumerate(t.query_ball_point(G, 0.085)):
        if len(q) < 26:
            continue
        q = np.array(q)
        R[i] = np.percentile(r[q], 78)
        TT[i] = Tg[q].mean(0)
        on[i] = min(1, len(q) / 90)
    R = np.where(on > 0, base * (1 - on) + R * on, base - 0.008)
    R = R.reshape(nt, nf)
    for _ in range(2):
        R = 0.5 * R + 0.125 * (np.roll(R, 1, 1) + np.roll(R, -1, 1) + np.vstack([R[:1], R[:-1]]) + np.vstack([R[1:], R[-1:]]))
    P = C + g * R[..., None]
    k = np.arange((nt - 1) * nf).reshape(nt - 1, nf)
    r1 = np.roll(k, -1, 1)
    T = np.concatenate([np.stack([k, k + nf, r1], -1).reshape(-1, 3), np.stack([r1, k + nf, r1 + nf], -1).reshape(-1, 3)])
    P = P.reshape(-1, 3)
    live = on > 0.05
    T = T[live[T].any(1)]
    o, t_ = np.unique(T.reshape(-1), return_inverse=True)
    T = t_.reshape(-1, 3)
    P = P[o]
    TT = TT[o]
    TT /= np.linalg.norm(TT, axis=1, keepdims=True) + 1e-9
    N = normals(dict(P=P, T=T))
    N *= np.sign((N * (P - C)).sum(1).mean() or 1)
    y = P[:, 1]
    return dict(
        P=P,
        T=T,
        N=N,
        uv=np.zeros((len(P), 2)),
        ao=np.clip(0.20 + 0.55 * sm(1.60, 1.78, y), 0, 1) * (0.25 + 0.75 * sm(0.092, 0.070, P[:, 2])),
        tg=TT,
        loose=np.clip((1.640 - y) / 0.11, 0, 1) * 0.8,
    )


def main():
    H = np.load(OUT + 'head.npz')
    B = np.load(OUT + 'body.npz')
    S = np.load(OUT + 'hair.npz')
    wv = H['wv']
    HX = B['headX']
    h = shell(S, H)
    D = {}
    nb = H['W'].shape[1]
    names = [str(n) for n in B['names']]
    hw = np.zeros((len(h['P']), nb))
    hw[:, names.index('Head')] = 1
    # skin under vest and shirt is left out: with so few triangles it would come through the cloth
    tP = B['trunk.P'].astype(float)
    tN = B['trunk.N'].astype(float)
    cl = [(B[k + '.P'].astype(float), B[k + '.T']) for k in ('vest', 'hems', 'shirt', 'legs')]
    o = np.cumsum([0] + [len(p) for p, _ in cl])
    bv = BVH(np.concatenate([p for p, _ in cl]), np.concatenate([t + q for (_, t), q in zip(cl, o)]))
    d, _ = bv.rays(tP - tN * 0.006, tN, 0, 0.05)
    cov = (d < 0.0499) * 1.0
    kt = cKDTree(tP)
    nb = kt.query_ball_point(tP, 0.014)
    c2 = np.array([cov[q].mean() for q in nb])
    deep = c2 > 0.985
    tT = B['trunk.T'][~deep[B['trunk.T']].all(1)]
    tP = tP - tN * (0.006 * np.clip(c2 * 1.6, 0, 1))[:, None]
    print('skin triangles under the clothes left out:', len(B['trunk.T']) - len(tT))
    Z = [
        ('head', H['P'][wv], H['wt'], H['N'][wv], H['wuv'], HX[wv, 0], H['W'][wv], 0),
        ('hair', h['P'], h['T'], h['N'], h['uv'], h['ao'], hw, 4),
    ] + [
        (
            k,
            tP if k == 'trunk' else B[k + '.P'],
            tT if k == 'trunk' else B[k + '.T'],
            B[k + '.N'],
            B[k + '.uv'],
            B[k + '.ao'][:, 0],
            B[k + '.W'],
            z,
        )
        for k, z in (('trunk', 1), ('legs', 5), ('boots', 5), ('shirt', 2), ('trim', 2), ('vest', 3), ('hems', 3))
    ]
    for lod, want in (
        ('far1', dict(head=2300, hair=900, trunk=2400, legs=1000, boots=700, shirt=2300, trim=900, vest=600, hems=700)),
        ('far2', dict(head=420, hair=260, trunk=760, legs=380, boots=260, shirt=620, trim=0, vest=160, hems=140)),
    ):
        A = []
        o0 = 0
        for n, P, T, N, uv, ao, W, z in Z:
            if not want[n]:
                continue
            if n == 'head':  # the inside of the mouth is never seen from there
                inn = (uv[:, 0] < 0.30) & (uv[:, 1] > 0.595)
                T = T[~inn[T].any(1)]
            P = np.asarray(P, float)
            if n == 'hair':
                c_ = np.array([0, 1.690, -0.012])
                v_ = P - c_
                P = P - v_ / np.linalg.norm(v_, axis=1, keepdims=True) * (
                    0.0070 if lod == 'far1' else 0.0015
                )  # strands lie over the first one
            o, t, _ = simp(P, np.asarray(T), np.asarray(uv, float), want[n])
            A.append(
                dict(
                    P=P[o],
                    N=np.asarray(N, float)[o],
                    uv=np.asarray(uv, float)[o],
                    ao=np.asarray(ao, float)[o],
                    W=np.asarray(W, float)[o],
                    z=np.full(len(o), z),
                    T=t + o0,
                    tg=h['tg'][o] if n == 'hair' else np.zeros((len(o), 3)),
                    lo=h['loose'][o] if n == 'hair' else np.zeros(len(o)),
                )
            )
            o0 += len(o)
        for k in A[0]:
            D[lod + '.' + k] = np.concatenate([a[k] for a in A])
        print(lod, 'points', o0, 'triangles', len(D[lod + '.T']))
    np.savez(OUT + 'far.npz', **D)


if __name__ == '__main__':
    import resource, time

    t = time.process_time()
    main()
    print('%.1f s, %d MB' % (time.process_time() - t, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
