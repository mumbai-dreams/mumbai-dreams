"""Arjun's printed shirt: cut from the trunk's own surface, open in front, short sleeves turned up once, a soft open collar; then hung on him by a small cloth solver"""

import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, ctypes as C
from mesh import *
from mesh import _g
from hero_body import *


def field(P, T, lo, hi, h=0.010, band=0.045):
    b = BVH(P, T)
    N = np.ascontiguousarray(normals(dict(P=P, T=T)), np.float32)
    n = np.ceil((np.array(hi) - lo) / h).astype(np.int32) + 1
    d = np.zeros(int(np.prod(n)), np.float32)
    lo = np.array(lo, np.float32)
    _g.field_fill(b.b, ptr(N), ptr(n), ptr(lo), C.c_float(h), C.c_float(band), ptr(d))
    return n, lo, h, d


def hang(P, T, im, F, gap, rest=None, steps=90, sub_=6, fr=0.35, bend=0.10, wind=(0, 0, 0), damp=0.985, stretch=1.0):
    E, te, c = edges(T, len(P))
    R = P if rest is None else rest
    opp = {}
    for t in range(3):
        for e, v in zip(te[:, t], T[:, (t + 2) % 3]):
            opp.setdefault(e, []).append(v)
    B = np.array([o for o in opp.values() if len(o) == 2])
    A = np.concatenate([E, B]).astype(np.int32)
    L = np.linalg.norm(R[A[:, 0]] - R[A[:, 1]], axis=1).astype(np.float32)
    K = np.concatenate([np.full(len(E), stretch), np.full(len(B), bend)]).astype(np.float32)
    o = np.random.default_rng(1).permutation(len(A))
    A, L, K = np.ascontiguousarray(A[o]), np.ascontiguousarray(L[o]), np.ascontiguousarray(K[o])
    X = np.ascontiguousarray(P, np.float32).copy()
    im = np.ascontiguousarray(im, np.float32)
    gap = np.ascontiguousarray(np.broadcast_to(gap, len(P)), np.float32).copy()
    n, lo, h, d = F
    w = np.array(wind, np.float32)
    _g.cloth(
        ptr(X),
        ptr(im),
        len(X),
        ptr(A),
        ptr(L),
        ptr(K),
        len(A),
        ptr(n),
        ptr(lo),
        C.c_float(h),
        ptr(d),
        ptr(gap),
        C.c_float(fr),
        steps,
        sub_,
        ptr(w),
        C.c_float(damp),
        C.c_float(0),
    )
    return X.astype(float)


def opening(P):
    """> 0 on the shirt: how far from the front opening, the neck, the hem and the ends of the sleeves"""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    ax = np.abs(x)
    fr = z > 0.0
    w = np.interp(y, [0.88, 1.0, 1.15, 1.30, 1.38, 1.44, 1.50], [0.088, 0.076, 0.064, 0.058, 0.064, 0.078, 0.092])
    f = np.where(fr, ax - w, 1.0)
    nk = np.hypot(x / 1.0, (z + 0.028) / 0.92) - np.interp(y, [1.40, 1.48, 1.56], [0.02, 0.076, 0.092])
    nk = np.where((y > 1.44), nk, 1.0)
    hem = y - np.where(fr, 0.905, 0.890) - 0.012 * sm(0.10, 0.19, ax)
    return np.minimum(np.minimum(f, nk), hem)


def even(P, T, it, lam=0.5, mu=-0.53):
    """smooth without shrinking; open edges are smoothed along themselves"""
    from scipy import sparse as sp

    E, te, c = edges(T, len(P))
    n = len(P)
    b = c == 1
    bv = np.zeros(n, bool)
    bv[E[b]] = True
    A = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr()
    Eb = E[b]
    Ab = sp.coo_matrix((np.ones(len(Eb) * 2), (np.r_[Eb[:, 0], Eb[:, 1]], np.r_[Eb[:, 1], Eb[:, 0]])), shape=(n, n)).tocsr()
    D = sp.diags(np.where(bv, 0, 1.0)) @ A + sp.diags(np.where(bv, 1.0, 0)) @ Ab
    D = sp.diags(1 / np.maximum(np.asarray(D.sum(1)).ravel(), 1)) @ D
    P = P.copy()
    for _ in range(it):
        for w in (lam, mu):
            P = P + w * (D @ P - P)
    return P


def build():
    Z = np.load(HERE + '/out/body_parts.npz')
    g = lambda k: {a: Z[f'{k}.{a}'] for a in ('P', 'T', 'U', 'K', 'W') if f'{k}.{a}' in Z.files}
    tr, ve, le = g('trunk'), g('vest'), g('legs')
    names = [str(n) for n in Z['names']]
    rest = Z['rest']
    A = avatar('Male_Adult_09', (0,))
    side = lambda u: (u < 0.31) | (u > 0.69)
    T = piece(A, lambda u, v, y: (~side(u) & (v < 0.87) & (y > 0.84)) | side(u) & (v > 0.43) & (v < 0.57) & (y > 1.2))
    q = T['P'][T['T']]
    n_ = nz(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]))
    c_ = q.mean(1)
    bad = np.zeros(len(c_), bool)
    for sd, s in (('L ', 1), ('R ', -1)):
        S, E = bone(A, sd + 'UpperArm'), bone(A, sd + 'Forearm')
        d = nz(E - S)
        r_ = c_ - S
        ax_ = r_ @ d
        r_ = nz(r_ - np.outer(ax_, d))
        bad |= (c_[:, 0] * s > 0.24) & ((n_ * r_).sum(1) < 0.45)
    mid_ = c_ * [1, 0, 1]
    bad |= (c_[:, 1] < 1.02) & ((n_ * nz(mid_)).sum(1) < 0.35)
    T = sub(T, ~bad)
    M = loop(loop(T, 0.5), 0.0)
    # onto the new body with room to move: from the chest down it falls straight
    full = dict(
        P=np.concatenate([tr['P'], ve['P'], le['P']]),
        T=np.concatenate([tr['T'], ve['T'] + len(tr['P']), le['T'] + len(tr['P']) + len(ve['P'])]),
    )
    F = field(full['P'], full['T'], (-0.42, 0.80, -0.26), (0.42, 1.62, 0.30))
    B = BVH(full['P'], full['T'])
    P = M['P'].copy()
    y = P[:, 1]
    ax = np.abs(P[:, 0])
    body = np.clip(1 - wsum(dict(M, names=A['names']), 'L UpperArm', 'R UpperArm', 'L Forearm', 'R Forearm'), 0, 1)
    tk = trunk(P)
    z0 = 0.0
    rad = np.hypot(tk[:, 0], tk[:, 2])
    th = np.arctan2(tk[:, 0], tk[:, 2])
    ys = np.linspace(0.86, 1.34, 25)
    best = np.zeros(len(P))
    for yy in ys:
        q = trunk(np.c_[np.sin(th) * 0.2, np.full(len(P), yy), np.cos(th) * 0.2])
        best = np.maximum(best, np.where(yy >= y - 0.01, np.hypot(q[:, 0], q[:, 2]), 0))
    goal = np.maximum(best, rad) + 0.012 + 0.010 * sm(1.2, 0.95, y)
    w = sm(1.40, 1.28, y) * sm(0.24, 0.17, ax)
    P = P * (1 - w[:, None]) + np.c_[np.sin(th) * goal, y, np.cos(th) * goal] * w[:, None]
    q, t, b = B.near(P, 0.3)
    N = normals(dict(P=full['P'], T=full['T']))
    nb = nz((N[full['T'][t]] * b[..., None]).sum(1))
    ht = ((P - q) * nb).sum(1)
    up = 1 - w
    need = 0.007 + 0.007 * sm(0.19, 0.27, ax)
    P = (
        P
        + nb * (np.maximum(need - ht, 0) * up)[:, None]
        - nb * (np.maximum(ht - need - 0.002, 0) * up * sm(1.40, 1.46, y) * sm(0.20, 0.15, ax))[:, None]
    )
    for sd, s in (('L ', 1), ('R ', -1)):
        S, E = bone(A, sd + 'UpperArm'), bone(A, sd + 'Forearm')
        d = nz(E - S)
        L = np.linalg.norm(E - S)
        t_ = (P - S) @ d / L
        C_ = S + np.outer(t_ * L, d)
        r = P - C_
        R = np.linalg.norm(r, axis=1)
        k = sm(0.05, 0.40, t_) * (P[:, 0] * s > 0.19)
        P = C_ + r * (1 + k * (0.012 + 0.012 * sm(0.3, 0.6, t_)) / np.maximum(R, 1e-3))[:, None]
        P = P + d * (0.035 * sm(0.30, 0.55, t_) * (P[:, 0] * s > 0.22))[:, None]
    M['P'] = P

    def ends(X):
        o = opening(X)
        for sd, s in (('L ', 1), ('R ', -1)):
            S, E = bone(A, sd + 'UpperArm'), bone(A, sd + 'Forearm')
            d = nz(E - S)
            L = np.linalg.norm(E - S)
            o = np.minimum(o, np.where(X[:, 0] * s > 0.24, 0.600 * L - (X - S) @ d, 1.0))
        return o

    M, seg = clip(M, ends)
    T2, inv = np.unique(M['T'], return_inverse=True)
    M = dict(M, P=M['P'][T2], W=M['W'][T2], T=inv.reshape(-1, 3))
    M['P'] = even(M['P'], M['T'], 14)
    print('shirt', len(M['P']), len(M['T']))
    rest_ = M['P'] * 1.0
    ry = rest_[:, 1]
    ease = 1 + 0.060 * sm(1.40, 1.12, ry)
    rest_[:, 0] *= ease
    rest_[:, 2] *= ease
    rest_[:, 1] = 1.42 + (ry - 1.42) * (1 + 0.012 * sm(1.42, 1.2, ry))
    pin = (ry > 1.455) & (np.abs(M['P'][:, 0]) < 0.15)
    im = np.where(pin, 0.0, 1.0)
    r = np.random.default_rng(4)
    wv = np.sin(np.arctan2(M['P'][:, 0], M['P'][:, 2]) * 9 + 1.3 * np.sin(ry * 7)) * 0.0035 * sm(1.36, 1.1, ry)
    X = M['P'] + (nz(M['P'] * [1, 0, 1]) * wv[:, None] + r.normal(0, 0.0010, M['P'].shape)) * im[:, None]
    X = hang(X, M['T'], im, F, 0.0045, rest_, 80, 6, 0.30, 0.06, (0, 0, 0.0))
    M['P'] = X
    M['names'] = names
    M['rest'] = rest
    return M, F, full


def strip(rows, W, k, u0=(0, 0), du=1.0, closed=False):
    """a sheet from rows of points (r, n, 3), all rows with the same count"""
    R = np.asarray(rows)
    r, n, _ = R.shape
    P = R.reshape(-1, 3)
    m = n if closed else n - 1
    I, J = np.meshgrid(np.arange(r - 1), np.arange(m), indexing='ij')
    a, b, c, d = I * n + J, I * n + (J + 1) % n, (I + 1) * n + J, (I + 1) * n + (J + 1) % n
    T = np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([b, d, c], -1).reshape(-1, 3)])
    s_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(R[0], axis=0), axis=1))])
    h = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(R, axis=0), axis=2).mean(1))])
    uv = np.stack([np.tile(s_, (r, 1)), np.tile(h[:, None], (1, n))], -1).reshape(-1, 2) * du + u0
    return dict(P=P, T=T, U=uv[T], K=np.full(len(T), k), W=np.tile(W, (r, 1)))


def walk(Q, n, closed):
    Q = np.concatenate([Q, Q[:1]]) if closed else Q
    l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))])
    t = np.linspace(0, l[-1], n, endpoint=not closed)
    return np.stack([np.interp(t, l, Q[:, i]) for i in range(Q.shape[1])], 1)


def ease_(Q, k, closed):
    for _ in range(k):
        Q = (
            0.5 * Q + 0.25 * (np.roll(Q, 1, 0) + np.roll(Q, -1, 0))
            if closed
            else np.concatenate([Q[:1], 0.5 * Q[1:-1] + 0.25 * (Q[2:] + Q[:-2]), Q[-1:]])
        )
    return Q


def sew(M, F, full):
    """cuffs, collar, rounded edges, buttons on the shirt as it hangs"""
    P, T, W = M['P'], M['T'], M['W']
    N = normals(M)
    b = BVH(P, T)
    at = lambda X: (lambda q, t, w: (q, nz((N[T[t]] * w[..., None]).sum(1)), (W[T[t]] * w[..., None]).sum(1)))(*b.near(X, 0.3))
    R = rims(T)
    out = []
    L = {}
    print('rings', [(len(r), np.round(P[r].mean(0), 2).tolist()) for r in R][:6])
    for r in R:
        x = P[r]
        if len(r) < 20:
            continue
        if np.abs(x[:, 0].mean()) > 0.15:
            L['L' if x[:, 0].mean() > 0 else 'R'] = r
        elif 'body' not in L:
            L['body'] = r
    names, rest = M['names'], M['rest']
    bn = lambda n: rest[names.index(n)][:3, 3]
    for sd in 'LR':  # the sleeve turned up once
        Q = walk(ease_(P[L[sd]], 4, True), 64, True)
        d = nz(bn(sd + ' UpperArm') - bn(sd + ' Forearm'))
        q, n, w = at(Q)
        rows = [q - n * 0.0016, q - d * 0.0018 + n * 0.0008]
        for k, o in ((0.0, 0.0038), (0.010, 0.0046), (0.022, 0.0046), (0.031, 0.0042), (0.0335, 0.0030), (0.0325, 0.0012)):
            e, ne, _ = at(Q + d * k)
            rows.append(e + ne * o)
        out.append(strip(np.stack(rows), w, 1, (0, 0), 2.78, True))
    r = L['body']
    X = P[r]
    top = X[:, 1] > 1.405
    # the neck: from one front edge round the back to the other
    i0 = np.argmax(np.where(np.roll(top, 1) != top, top, False))
    r = np.roll(r, -i0)
    X = P[r]
    top = X[:, 1] > 1.405
    m = np.argmax(~top) if (~top).any() else len(r)
    neck = X[:m]
    neck = neck if neck[0, 0] > 0 else neck[::-1]
    neck = walk(ease_(neck, 6, False), 58, False)
    q, n, w = at(neck)
    T_ = nz(np.gradient(q, axis=0))
    o = nz(np.cross(n, T_))
    c = np.array([0, 1.50, -0.025])
    o = o * np.sign((o * (q - c)).sum(1))[:, None]
    s_ = np.linspace(-1, 1, 58)
    a = np.abs(s_)
    wd = 0.050 + 0.014 * a + 0.034 * sm(0.80, 1.0, a)
    st = 0.020 * sm(1.02, 0.55, a) + 0.002
    up = nz(np.array([0, 1.0, 0]) - n * n[:, 1:2] * 0)
    fw = nz(np.sign(-s_)[:, None] * T_ * -1)
    lean = sm(0.72, 1.0, a)[:, None] * 0.55
    dr = nz(o + np.array([0, -1.0, 0]) * lean)
    rows = [q + n * 0.001]
    rows += [q + up * (st * k)[:, None] - o * (0.004 * k * (1 - a))[:, None] for k in (0.45, 0.85)]
    crest = q + up * st[:, None] * 1.05 + o * 0.0022
    rows.append(crest)
    for k in np.linspace(0.12, 1, 7):
        e = q + dr * (wd * k)[:, None]
        e2, ne, _ = at(e)
        lift = 0.0052 + 0.0080 * (1 - k) ** 2 * (1 - a * 0.6)
        rows.append(e2 + ne * lift[:, None])
    rows.append(rows[-1] - at(rows[-1])[1] * 0.0022)
    col = strip(np.stack(rows), w, 1, (0.13, 0.41), 2.78)
    out.append(col)
    # the outer edges get the thickness of a turned hem
    ed_ = walk(ease_(P[L['body']], 3, True), 460, True)
    q, n, w = at(ed_)
    inn = nz(np.cross(np.roll(q, -1, 0) - np.roll(q, 1, 0), n))
    si = np.sign(((at(q + inn * 0.02)[0] - q) * inn).sum())
    inn = inn * si
    hem = [
        q + inn * 0.021 - n * 0.0004,
        q + inn * 0.020 - n * 0.0019,
        q + inn * 0.003 - n * 0.0021,
        q - inn * 0.0009 - n * 0.0009,
        q + inn * 0.0002 + n * 0.0009,
        q + inn * 0.0030 + n * 0.0007,
    ]
    out.append(strip(np.stack(hem), w, 1, (0, 0.2), 2.78, True))
    for y in (1.355, 1.262, 1.169, 1.076, 0.983):  # buttons on his right edge
        k = np.argmin(np.where((q[:, 0] < 0) & (q[:, 2] > 0), np.abs(q[:, 1] - y), 9))
        c = q[k] + inn[k] * 0.014 + n[k] * 0.0012
        e = inn[k]
        f = np.cross(n[k], e)
        th = np.arange(16) / 16 * 6.2832
        ring = lambda rr, h: c + (np.cos(th)[:, None] * e + np.sin(th)[:, None] * f) * rr + n[k] * h
        out.append(
            strip(
                np.stack([ring(0.0056, 0), ring(0.0058, 0.0012), ring(0.0050, 0.0021), ring(0.0040, 0.0017), ring(0.0002, 0.0016)]),
                np.repeat(w[k : k + 1], 16, 0),
                2,
                (0, 0),
                1.0,
                True,
            )
        )
    return out


def chain(full, Z):
    """a curb chain round the neck, his father's oval pendant on the breast bone, and a steel ring on the right wrist"""
    B = BVH(full['P'], full['T'])
    N = normals(dict(P=full['P'], T=full['T']))
    at = lambda X: (lambda q, t, w: (q, nz((N[full['T'][t]] * w[..., None]).sum(1))))(*B.near(X, 0.3))
    t = np.linspace(0, 2 * np.pi, 400, endpoint=False)
    fr = np.cos(t)
    y = np.where(fr > 0, 1.500 - 0.118 * np.maximum(fr, 0) ** 1.75, 1.500 + 0.036 * np.maximum(-fr, 0) ** 1.2)
    x = np.sin(t) * (0.073 - 0.010 * np.maximum(fr, 0) ** 3) * (1 - 0.30 * np.maximum(fr, 0) ** 6)
    zc = np.where(fr > 0, 0.07 * fr, 0.085 * fr) - 0.020
    Q = np.stack([x, y, zc], 1)
    q, n = at(Q)
    for _ in range(30):
        Q = q + n * 0.0024
        Q = ease_(Q, 2, True)
        q, n = at(Q)
    Q = q + n * 0.0021
    Q = walk(ease_(Q, 2, True), 128, True)
    q, n = at(Q)
    T_ = nz(np.roll(Q, -1, 0) - np.roll(Q, 1, 0))
    L = np.linalg.norm(np.roll(Q, -1, 0) - Q, axis=1).mean()
    out = []
    u = np.arange(10) / 10 * 2 * np.pi
    v = np.arange(5) / 5 * 2 * np.pi
    for i in range(128):
        side = np.cross(T_[i], n[i])
        a = 0.62 if i % 2 else -0.62
        s_ = side * np.cos(a) + n[i] * np.sin(a)
        h = np.cross(T_[i], s_)
        U_, V_ = np.meshgrid(u, v, indexing='ij')
        rr = 0.00072
        cx = np.cos(U_) * L * 0.86
        cy = np.sin(U_) * 0.00200
        nx, ny = np.cos(U_), np.sin(U_)
        P = (
            Q[i]
            + T_[i] * (cx + nx * rr * np.cos(V_))[..., None]
            + s_ * (cy + ny * rr * np.cos(V_))[..., None]
            + h * (rr * np.sin(V_))[..., None]
        )
        out.append(P.reshape(-1, 3))
    P = np.concatenate(out)
    I, J, K_ = np.meshgrid(np.arange(128), np.arange(10), np.arange(5), indexing='ij')
    f = lambda j, k: I * 50 + (j % 10) * 5 + k % 5
    T = np.concatenate(
        [
            np.stack([f(J, K_), f(J + 1, K_), f(J, K_ + 1)], -1).reshape(-1, 3),
            np.stack([f(J + 1, K_), f(J + 1, K_ + 1), f(J, K_ + 1)], -1).reshape(-1, 3),
        ]
    )
    i = np.argmin(Q[:, 1])
    c = Q[i] + [0, -0.0165, 0]
    qn, nn = at(c[None])
    c = qn[0] + nn[0] * 0.0034
    e1 = nz(np.cross([0, 1, 0], nn[0]))
    e2 = np.cross(nn[0], e1)
    th = np.arange(28) / 28 * 6.2832
    ring = lambda r, h: c + (np.cos(th)[:, None] * e1 * 0.0092 + np.sin(th)[:, None] * e2 * 0.0128) * r + nn[0] * h
    rows = np.stack(
        [
            ring(0.01, -0.0010),
            ring(0.95, -0.0010),
            ring(1.0, 0),
            ring(0.95, 0.0011),
            ring(0.84, 0.0012),
            ring(0.78, 0.0006),
            ring(0.40, 0.0011),
            ring(0.01, 0.0013),
        ]
    )
    pd = strip(rows, np.zeros((28, 1)), 3, closed=True)
    bl = (
        strip(
            np.stack(
                [c + e2 * 0.0142 + (np.cos(a) * e2 * 0.0024 + np.sin(a) * nn[0] * 0.0024) + e1 * 0.0011 * s for s in (-1, 1) for a in [0]]
            )[:, None].repeat(2, 1),
            np.zeros((2, 1)),
            3,
        )
        if 0
        else None
    )
    V0 = dict(P=np.concatenate([P, pd['P']]), T=np.concatenate([T, pd['T'] + len(P)]))
    # the kada
    nm = [str(x) for x in Z['names']]
    H = Z['rest'][nm.index('R Hand')][:3, 3]
    E = Z['rest'][nm.index('R Forearm')][:3, 3]
    d = nz(H - E)
    c = H - d * 0.030
    e = nz(np.array([0, 0, 1.0]) - d * d[2])
    f = np.cross(d, e)
    a = np.arange(48) / 48 * 6.2832
    O_ = c + (np.cos(a)[:, None] * e + np.sin(a)[:, None] * f) * 0.10
    t_, tr = B.rays(O_, -(O_ - c) / 0.10, 0, 0.1)
    rad = np.where(tr >= 0, 0.10 - t_, 0.03)
    c = c + ((np.cos(a) * rad)[:, None] * e + (np.sin(a) * rad)[:, None] * f).mean(0)
    R0 = rad.max() * 0.5 + rad.min() * 0.5 + 0.0032
    hang_ = np.array([0, -1.0, 0])
    hang_ = nz(hang_ - d * (hang_ @ d)) * 0.0035
    g = np.arange(12) / 12 * 6.2832
    A_, G_ = np.meshgrid(a, g, indexing='ij')
    rd = np.cos(A_)[..., None] * e + np.sin(A_)[..., None] * f
    K = c + hang_ + rd * (R0 * (1 + 0.05 * np.cos(2 * A_)) + 0.0026 * np.cos(G_))[..., None] + d * (0.0036 * np.sin(G_))[..., None]
    ka = strip(K.transpose(1, 0, 2), np.zeros((48, 1)), 4, closed=True)
    ka = dict(
        P=ka['P'],
        T=np.concatenate(
            [
                ka['T'],
                np.stack([(11 * 48 + np.arange(48)), (11 * 48 + (np.arange(48) + 1) % 48), np.arange(48)], 1),
                np.stack([(11 * 48 + (np.arange(48) + 1) % 48), (np.arange(48) + 1) % 48, np.arange(48)], 1),
            ]
        ),
    )
    return V0, ka


def rag(full, F, Z):
    """an old checked cloth hanging out of the right back pocket"""
    nu, nv = 13, 17
    x = np.linspace(-0.036, 0.036, nu)
    y = np.linspace(0.055, -0.105, nv)
    X, Y = np.meshgrid(x, y, indexing='ij')
    B = BVH(full['P'], full['T'])
    c = np.array([-0.085, 0.905, -0.14])
    P = np.stack([c[0] + X * (1 + 0.25 * (Y < -0.02)), c[1] + Y, np.full_like(X, -0.20)], -1).reshape(-1, 3)
    q, t, w = B.near(P, 0.3)
    N = normals(dict(P=full['P'], T=full['T']))
    n = nz((N[full['T'][t]] * w[..., None]).sum(1))
    v = Y.reshape(-1)
    P = q + n * (0.005 + 0.012 * sm(0.0, -0.05, v) + 0.006 * np.sin(X.reshape(-1) * 160 + v * 40))[:, None]
    P[:, 0] = c[0] + (P[:, 0] - c[0]) * np.interp(v, [-0.105, -0.03, 0.055], [1.15, 0.92, 0.62])
    I, J = np.meshgrid(np.arange(nu - 1), np.arange(nv - 1), indexing='ij')
    a = (I * nv + J).reshape(-1)
    T = np.concatenate([np.stack([a, a + nv, a + 1], 1), np.stack([a + 1, a + nv, a + nv + 1], 1)])
    im = np.where(v > 0.018, 0.0, 1.0)
    P = hang(P, T, im, F, 0.005, None, 60, 6, 0.3, 0.05)
    U = np.stack([X.reshape(-1) * 7, Y.reshape(-1) * 7], 1)
    M = dict(P=P, T=T, U=U[T], K=np.full(len(T), 1), W=None)
    return loop(loop(M, 0.5), 0.0)


if __name__ == '__main__':
    import time, resource
    from clay import clay

    t0 = time.time()
    M, F, full = build()
    parts_ = sew(M, F, full)
    Z = np.load(HERE + '/out/body_parts.npz')
    ch, ka = chain(full, Z)
    rg = rag(full, F, Z)
    S = loop(M, 0.7)
    print('shirt smoothed', len(S['P']), len(S['T']), 'extras', [len(p['T']) for p in parts_], 'chain', len(ch['T']), 'rag', len(rg['T']))
    print(
        '%.1f s of work, %.0f s, %d MB'
        % (time.process_time(), time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024),
        flush=True,
    )
    D = {'shirt.' + k: S[k] for k in ('P', 'T', 'U', 'K', 'W')}
    D.update({'x%d.%s' % (i, k): p[k] for i, p in enumerate(parts_) for k in p})
    D.update({'chain.' + k: ch[k] for k in ch})
    D.update({'kada.' + k: ka[k] for k in ka})
    D.update({'rag.' + k: rg[k] for k in ('P', 'T', 'U', 'K')})
    np.savez(HERE + '/out/shirt.npz', **D)
    q = lambda k, c: (Z[k + '.P'], Z[k + '.T'], c, Z[k + '.N'] if k + '.N' in Z.files else None)
    te = (0.16, 0.42, 0.44)
    L = [
        q('skin_head', (0.66, 0.46, 0.34)),
        q('trunk', (0.66, 0.46, 0.34)),
        q('vest', (0.82, 0.80, 0.74)),
        q('legs', (0.28, 0.36, 0.48)),
        (S['P'], S['T'], te, None),
        (ch['P'], ch['T'], (0.9, 0.7, 0.2), None),
        (ka['P'], ka['T'], (0.7, 0.7, 0.75), None),
        (rg['P'], rg['T'], (0.8, 0.75, 0.6), None),
    ] + [(p['P'], p['T'], te if p['K'][0] == 1 else (0.9, 0.85, 0.7), None) for p in parts_]
    c = [0, 1.22, 0]
    clay(
        L,
        sys.argv[1],
        [(20, 4, 2.4, c, 24), (180, 6, 2.4, c, 24), (-100, 4, 2.4, c, 24), (12, 14, 0.9, [0, 1.42, 0.02], 26)],
        (520, 620),
        4,
        msaa=2,
    )
