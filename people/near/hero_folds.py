"""Folds for Arjun's printed shirt: the finished shirt (out/shirt.npz) is cut wider and hung on him once more, first coarse, then fine; cuffs, collar, hems and buttons follow it.
python3 hero_folds.py [picture.png]   (about 10 s of work, 200 MB)   -> out/shirt.npz (the smooth one stays as out/shirt_flat.npz)"""

import sys, os, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = HERE + '/out/'
import numpy as np, cv2
from mesh import *
from hero_shirt import field, hang, even

nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def coarse(T, n):
    """the mesh before its last subdivision: its points come first, its triangles are the first three quarters"""
    m = len(T) // 4
    return np.stack([T[:m, 0], T[m : 2 * m, 0], T[2 * m : 3 * m, 0]], 1)


def wide(P, names, rest, body, sleeve, tall):
    """how the cloth would like to lie: body = wider all round from the chest down, sleeve = wider round the arm"""
    R = P * 1.0
    y = P[:, 1]
    bn = lambda n: rest[names.index(n)][:3, 3]
    arm = np.zeros(len(P))
    for sd, s in (('L ', 1), ('R ', -1)):
        S, E = bn(sd + 'UpperArm'), bn(sd + 'Forearm')
        d = nz(E - S)
        L = np.linalg.norm(E - S)
        t = (P - S) @ d / L
        k = sm(0.18, 0.42, t) * (P[:, 0] * s > 0.17)
        C = S + np.outer(t * L, d)
        R = R + (P - C) * (sleeve * k)[:, None] + d * ((t - 0.3) * L * tall * k)[:, None]
        arm = np.maximum(arm, k)
    w = 1 - arm
    e = body * sm(1.43, 1.16, y) * w
    R[:, 0] += P[:, 0] * e
    R[:, 2] += (P[:, 2] + 0.01) * e
    R[:, 1] += (y - 1.44) * tall * sm(1.44, 1.25, y) * w
    return R


sm = lambda a, b, x: (
    (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
    if b > a
    else 1 - (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - b) / (a - b), 0, 1))
)


def relax(P, T, deg, it, open_=True):
    """where the cloth has folded over on itself it is smoothed until it lies as a soft fold"""
    from scipy import sparse as sp

    E, te, c = edges(T, len(P))
    n = len(P)
    A = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr()
    D = sp.diags(1 / np.asarray(A.sum(1)).ravel()) @ A
    two = np.zeros((len(E), 2), int) - 1
    ft = np.repeat(np.arange(len(T)), 3)
    o = np.argsort(te.reshape(-1), kind='stable')
    e = te.reshape(-1)[o]
    f = ft[o]
    first = np.r_[True, e[1:] != e[:-1]]
    two[e[first], 0] = f[first]
    two[e[~first], 1] = f[~first]
    inn = two[:, 1] >= 0
    rim = np.zeros(n, bool)
    rim[E[c == 1]] = True
    P = P.copy()
    k = np.cos(np.radians(deg))
    for _ in range(it):
        a = P[T]
        N = nz(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]))
        q = np.zeros(len(E))
        q[inn] = (N[two[inn, 0]] * N[two[inn, 1]]).sum(1) < k
        w = np.zeros(n)
        np.maximum.at(w, E.reshape(-1), np.repeat(q, 2))
        w = np.maximum(w, 0.7 * (D @ w))
        w = np.maximum(w, 0.5 * (D @ w))
        w[rim] *= 0.15
        P = P + (D @ P - P) * (w * 0.8)[:, None]
    return P


def fold(body=0.060, sleeve=0.030, tall=-0.012, bend=0.30, seed=4):
    f0 = OUT + 'shirt_flat.npz'
    if not os.path.exists(f0):
        open(f0, 'wb').write(open(OUT + 'shirt.npz', 'rb').read())
    S = dict(np.load(f0))
    B = np.load(OUT + 'body_parts.npz')
    names = [str(n) for n in B['names']]
    rest = B['rest']
    P0, T = S['shirt.P'], S['shirt.T']
    Tc = coarse(T, 0)
    n = Tc.max() + 1
    Pc = P0[:n]
    V = vest(B, names, rest)
    full = dict(
        P=np.concatenate([B['trunk.P'], V['P'], B['legs.P']]),
        T=np.concatenate([B['trunk.T'], V['T'] + len(B['trunk.P']), B['legs.T'] + len(B['trunk.P']) + len(V['P'])]),
    )
    F = field(full['P'], full['T'], (-0.46, 0.78, -0.30), (0.46, 1.62, 0.34))
    r = np.random.default_rng(seed)
    pin = lambda P: np.where((P[:, 1] > 1.452) & (np.abs(P[:, 0]) < 0.155), 0.0, 1.0)
    # coarse: the big folds. Slow waves all round give them a place to begin
    a = np.arctan2(Pc[:, 0], Pc[:, 2])
    wv = (
        (np.sin(a * 7 + 1.6 * np.sin(Pc[:, 1] * 6)) + 0.6 * np.sin(a * 12 + 2.2 * np.sin(Pc[:, 1] * 9 + 1)))
        * 0.0045
        * sm(1.38, 1.10, Pc[:, 1])
    )
    X = Pc + (nz(Pc * [1, 0, 1]) * wv[:, None] + r.normal(0, 0.0016, Pc.shape)) * pin(Pc)[:, None]
    X = hang(X, Tc, pin(Pc), F, 0.0048, wide(Pc, names, rest, body, sleeve, tall), 60, 24, 0.34, bend, (0, 0, 0), 0.995)
    X = relax(X, Tc, 48, 30)
    M = dict(P=X, T=Tc, U=np.zeros((len(Tc), 3, 2)), K=np.zeros(len(Tc), int))
    Y = loop(M, 0.5)
    assert len(Y['P']) == len(P0) and (Y['T'] == T).all()
    Y = Y['P']
    # fine: the small ones between them
    Z = hang(Y + r.normal(0, 0.0005, Y.shape) * pin(P0)[:, None], T, pin(P0), F, 0.0042, None, 1, 1) if 0 else Y
    R = wide(P0, names, rest, body + 0.015, sleeve + 0.015, tall + 0.004)
    Z = hang(Z, T, pin(P0), F, 0.0042, R, 14, 24, 0.34, 0.30, (0, 0, 0), 0.99)
    Z = relax(Z, T, 34, 40)
    Z = even(Z, T, 3)
    # hem and front edges are turned over and sewn: stiffer than the rest, they swing in long waves only
    from scipy.spatial import cKDTree

    E, _, c = edges(T, len(Z))
    rim = np.unique(E[c == 1])
    near = np.exp(-((cKDTree(P0[rim]).query(P0)[0] / 0.020) ** 2)) * sm(1.38, 1.25, P0[:, 1])
    Z = Z + (even(Z, T, 60) - Z) * near[:, None]
    Z = even(Z, T, 2)
    S['shirt.P'] = Z
    # an open collar does not cling: round the neck and down the opening the cloth stands a finger's breadth away from the skin, so that the two never cross when he turns his head
    sk_ = dict(P=np.concatenate([full['P'], B['skin_head.P']]), T=np.concatenate([full['T'], B['skin_head.T'] + len(full['P'])]))
    Ns = normals(sk_)
    q, t, w_ = BVH(sk_['P'], sk_['T']).near(Z, 0.15)
    nn = nz((Ns[sk_['T'][t]] * w_[..., None]).sum(1))
    h = ((Z - q) * nn).sum(1)
    dr = cKDTree(P0[rim]).query(P0)[0]
    need = 0.0048 + 0.0062 * np.exp(-((dr / 0.032) ** 2)) * sm(1.20, 1.40, P0[:, 1])
    push = np.clip(need - h, 0, 0.012) * sm(1.05, 1.25, P0[:, 1]) * (h > -0.02)
    from scipy import sparse as sp

    A_ = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(Z),) * 2).tocsr()
    D_ = sp.diags(1 / np.asarray(A_.sum(1)).ravel()) @ A_
    soft = push
    for _ in range(14):
        soft = np.maximum(D_ @ soft, push * 0.85)
    Z = Z + nn * soft[:, None]
    print('collar and opening stand off: up to %.1f mm' % (soft.max() * 1000))
    # what is sewn on goes with it
    bv = BVH(P0, T)
    n1, n2 = normals(dict(P=P0, T=T)), normals(dict(P=Z, T=T))
    for k in [k for k in S if k[0] == 'x' and k.endswith('.P')]:
        Q = S[k]
        q, t, w = bv.near(Q, 0.3)
        o = Q - q
        a = nz((n1[T[t]] * w[..., None]).sum(1))
        b = nz((n2[T[t]] * w[..., None]).sum(1))
        v = np.cross(a, b)
        c_ = (a * b).sum(1)[:, None]
        o2 = o * c_ + np.cross(v, o) + v * (v * o).sum(1, keepdims=True) / np.maximum(1 + c_, 0.2)
        S[k] = (Z[T[t]] * w[..., None]).sum(1) + o2
    r_ = S['rag.P']
    top = r_[:, 1].max()
    r_[:, 1] = top - (top - r_[:, 1]) * 1.62
    S['rag.P'] = r_
    S.update({'vest.' + k: v for k, v in V.items()})
    np.savez(OUT + 'shirt.npz', **S)
    d = np.linalg.norm(Z - P0, axis=1) * 1000
    print('moved: middle %.1f, most %.1f mm, hem %.3f -> %.3f' % (np.median(d), d.max(), P0[:, 1].min(), Z[:, 1].min()))
    return S, full


def vest(B, names, rest, seed=8):
    """the vest is tucked in: a little too long and too wide, it gathers over the belt"""
    M = loop(sub(dict(P=B['vest.P'], T=B['vest.T'], U=B['vest.U'], K=B['vest.K'], W=B['vest.W']), np.ones(len(B['vest.T']), bool)), 0.6)
    P, T = M['P'], M['T']
    y = P[:, 1]
    sk = dict(P=np.concatenate([B['trunk.P'], B['legs.P']]), T=np.concatenate([B['trunk.T'], B['legs.T'] + len(B['trunk.P'])]))
    F = field(sk['P'], sk['T'], (-0.30, 0.80, -0.26), (0.30, 1.62, 0.30), 0.008)
    E, _, c = edges(T, len(P))
    rim = np.unique(E[c == 1])
    from scipy.spatial import cKDTree

    dr = cKDTree(P[rim]).query(P)[0]
    free = sm(1.30, 1.22, y) * sm(0.996, 1.012, y)
    pin = np.where((dr < 0.004) | (free < 0.02), 0.0, 1.0)
    r = np.random.default_rng(seed)
    a = np.arctan2(P[:, 0], P[:, 2])
    N = normals(M)
    R = P * 1.0
    e = 0.022 * sm(1.30, 1.15, y)
    R[:, 0] *= 1 + e
    R[:, 2] *= 1 + e
    R[:, 1] = 1.30 + (y - 1.30) * (1 + 0.075 * sm(1.30, 1.16, y))
    wv = (
        np.sin(y * 190 + 2.4 * np.sin(a * 2.3) + 1.1 * np.sin(a * 5 + 1)) * sm(1.20, 1.05, y)
        + 0.6 * np.sin(a * 8 + 3 * np.sin(y * 11)) * sm(1.36, 1.2, y)
    ) * 0.0022
    X = P + (N * wv[:, None] + r.normal(0, 0.0004, P.shape)) * pin[:, None]
    X = hang(X, T, pin, F, 0.0045, R, 24, 24, 0.42, 0.30, (0, 0, 0), 0.99)
    X = relax(X, T, 34, 60)
    X = even(X, T, 4)
    # it stays close to him: at most a finger's breadth away over the belt, and never inside him
    q, t, w = BVH(sk['P'], sk['T']).near(X, 0.2)
    Ns = normals(sk)
    nn = nz((Ns[sk['T'][t]] * w[..., None]).sum(1))
    h = ((X - q) * nn).sum(1)
    q0, t0, w0 = BVH(sk['P'], sk['T']).near(P, 0.2)
    n0 = nz((Ns[sk['T'][t0]] * w0[..., None]).sum(1))
    h0 = ((P - q0) * n0).sum(1)
    X = X + nn * (np.clip(h, np.minimum(h0, 0.0030), h0 + 0.001 + 0.015 * free * sm(1.24, 1.08, y)) - h)[:, None]
    X = relax(X, T, 30, 25)
    X = even(X, T, 5)
    q, t, w = BVH(sk['P'], sk['T']).near(X, 0.2)
    nn = nz((Ns[sk['T'][t]] * w[..., None]).sum(1))
    X = X + nn * np.maximum(np.minimum(h0, 0.0026) - ((X - q) * nn).sum(1), 0)[:, None]
    for _ in range(3):
        X = relax(X, T, 17, 14)
        X = even(X, T, 3)
    X = X * free[:, None] + P * (1 - free[:, None])
    ry = np.arctan2(P[:, 0], P[:, 2] + 0.004)[T]
    ry = np.where((ry.max(1) - ry.min(1) > np.pi)[:, None] & (ry < 0), ry + 2 * np.pi, ry) * 0.165
    UV = np.stack([(ry + 0.6) / 2.4, P[:, 1][T] / 2.0], 2)
    print(
        'vest',
        len(P),
        'moved: middle %.1f, most %.1f mm' % (np.median(np.linalg.norm(X - P, axis=1)) * 1000, np.linalg.norm(X - P, axis=1).max() * 1000),
    )
    return dict(P=X, T=T, U=UV, K=M['K'], W=M['W'])


def view(L, yaw, W=520, H=660, px=0.00125, cy=1.16):
    a = np.radians(yaw)
    Rm = np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]])
    im = np.full((H, W, 3), (150, 146, 142), np.uint8)
    lt = nz(np.array([0.62, 0.55, 0.55]))
    Q = []
    for P, T, c in L:
        p = (P - [0, cy, 0]) @ Rm.T
        n = normals(dict(P=P, T=T)) @ Rm.T
        xy = np.stack([p[:, 0] / px + W / 2, -p[:, 1] / px + H * 0.5], 1)
        z = p[T][:, :, 2].mean(1)
        nn = n[T].mean(1)
        nn = nn * np.where(nn[:, 2:] < 0, -1, 1)
        s = np.clip(nn @ lt, 0, 1) * 0.85 + 0.22
        Q += [(z[i], xy[T[i]], np.array(c) * s[i]) for i in range(len(T))]
    for z, q, c in sorted(Q, key=lambda e: e[0]):
        cv2.fillConvexPoly(im, np.round(q * 16).astype(np.int32), tuple(float(min(255, v)) for v in c), cv2.LINE_8, 4)
    return im


if __name__ == '__main__':
    import resource

    t0 = time.time()
    S, full = fold()
    print(
        '%.1f s of work, %.0f s, %d MB'
        % (time.process_time(), time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024),
        flush=True,
    )
    if len(sys.argv) > 1:
        ex = [(S[k], S[k[:-1] + 'T'], (150, 150, 60)) for k in S if k[0] == 'x' and k.endswith('.P')]
        B = np.load(OUT + 'body_parts.npz')
        L = (
            [(B[k + '.P'], B[k + '.T'], (120, 150, 190)) for k in ('trunk', 'legs')]
            + [(S['vest.P'], S['vest.T'], (205, 215, 225)), (S['shirt.P'], S['shirt.T'], (150, 150, 60))]
            + ex
        )
        cv2.imwrite(
            sys.argv[1],
            np.concatenate(
                [view(L, y) for y in (15, 105, 180)] + [view(L[:3], 8, px=0.00062, cy=1.12), view(L[:3], 150, px=0.00062, cy=1.12)], 1
            ),
        )
        print('%.1f s of work' % time.process_time())
