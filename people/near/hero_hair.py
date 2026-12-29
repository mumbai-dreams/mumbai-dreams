"""Arjun's hair, beard, brows and lashes. make(A, N) -> dict of strand sets. A = his skin after two steps of smoothing"""

import numpy as np, cv2, os
from strands import *
import hero_tex as X

back = np.array([0, 0, -1.0])
down = np.array([0, -1.0, 0])
left = np.array([1.0, 0, 0])


def hair(sk, n=10500, seed=11, k=11):
    m = X.hair_mask(10).astype(float)
    inm = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 13).astype(float)
    wide = np.clip(X.hair_mask(34).astype(float) * 1.25, 0, 1) ** 1.6
    R, N, t, b, u = sk.roots(np.clip(wide, 0, 1), n, seed)
    edge = 1 - sm(0.55, 0.97, inm[np.clip((u[:, 1] * 1024).astype(int), 0, 1023), np.clip((u[:, 0] * 1024).astype(int), 0, 1023)])
    n = len(R)
    r = np.random.default_rng(seed)
    x, y, z = R.T
    ax = np.abs(x)
    sx = np.sign(x)
    side = sm(0.045, 0.070, ax)
    top = sm(1.735, 1.775, y)
    front = sm(0.045, 0.095, z) * top
    nape = sm(1.665, 1.625, y) * sm(0.0, -0.03, z)
    temple = side * sm(-0.005, 0.035, z)
    L = 0.148 - 0.030 * side - 0.012 * nape - 0.034 * temple + 0.010 * front
    L = L * np.where(r.random(n) < 0.35, r.uniform(0.55, 0.95, n), r.uniform(0.88, 1.12, n))
    L = L * (1 + 0.10 * sm(-0.02, -0.07, z))
    L = L * (1 - edge * r.uniform(0.05, 0.80, n) * (1 - 0.45 * front))
    sweep = 0.10 + 0.07 * np.sin(x * 40 + 1.0)  # not combed with a ruler

    def flow(p, t):
        q = p[:, 2]
        w = (
            0.16
            + 1.75 * sm(0.0, -0.085, q)
            + 1.25 * sm(1.73, 1.64, p[:, 1]) * sm(0.045, -0.02, q)
            + 0.5 * sm(0.045, 0.070, np.abs(p[:, 0])) * sm(0.02, -0.03, q)
        )
        f = back * (1 - 0.82 * sm(-0.045, -0.10, q))[:, None] + down * w[:, None]
        f = (
            f
            + left
            * (
                0.12 * np.sign(p[:, 0]) * (1 - side) * front * (1 - t)
                + 0.20 * np.sign(p[:, 0]) * sm(1.63, 1.56, p[:, 1]) * sm(0.010, 0.045, np.abs(p[:, 0]))
            )[:, None]
        )
        free = sm(1.625, 1.575, p[:, 1])
        f = f + back * (0.35 * free * sm(0.55, 1.0, t))[:, None]
        return f

    vol = 0.0105 + 0.0170 * front + 0.0085 * top * (1 - front) + 0.0085 * sm(-0.04, -0.09, z) - 0.0060 * temple - 0.001 * nape
    lay = r.random(n)  # 0 = lies close to the skull, 1 = outermost

    def height(p, t):
        a = 1 - np.exp(-t * 7)
        return (vol * (0.30 + 0.85 * lay)) * a + 0.016 * t * sm(1.66, 1.56, p[:, 1]) + 0.004 * t

    first = N * (0.55 + 0.85 * front)[:, None] + flow(R, 0.0) * 0.9 + np.array([0, 0.55, 0]) * front[:, None]
    first = nz(first) + r.normal(0, 0.12 + 0.55 * edge[:, None], (n, 3))
    vol = vol * (1 - 0.75 * edge * (1 - front))
    P = grow(sk, R, N, flow, height, L, 18, 0.58, first)
    low0 = sm(1.660, 1.600, grow_end(P))
    L = L * (1 - low0 * r.uniform(-0.04, 0.34, n) ** 1.0)  # in the neck it was cut by hand: no two ends at the same height
    P = resample(P, L, k)
    Q = P
    P, g = locks(P, 260, seed + 1, 0.66, 1.2, curl=0.0062, turns=0.85)
    low = low0[:, None, None] * r.uniform(0.25, 0.75, n)[:, None, None]
    P = P + (Q + (P - Q).mean(1, keepdims=True) * 0.3 - P) * low * 0.8
    Q = P
    P, g2 = locks(P, 1200, seed + 2, 0.50, 1.5, curl=0.0016, turns=0.95)
    P = P + (Q - P) * low * 0.7
    fly = r.random(n) < 0.08
    P = frizz(P, np.where(fly, 0.0065, 0.0010) + 0.0022 * edge + 0.0016 * low0, seed + 3)
    P = clearof(sk, P, np.linspace(0.0008, 0.0030, k))
    w = r.uniform(0.00075, 0.00125, n)
    w[fly] *= 0.45
    w = w * (1 - (0.66 - 0.12 * front) * edge)
    keep = r.random(n) > 1.02 * sm(0.22, 0.66, edge) * (1 - 0.80 * front)
    P, w, t, b, edge = P[keep], w[keep], t[keep], b[keep], edge[keep]
    F = fine(sk, X, flow, seed + 7, k)
    P = np.concatenate([P, F[0]])
    w = np.concatenate([w, F[1]])
    t = np.concatenate([t, F[2]])
    b = np.concatenate([b, F[3]])
    g_ = np.concatenate([np.zeros(len(edge)), np.ones(len(F[1]))])
    n = len(P)
    S = dict(
        P=P,
        w=w,
        seed=r.random(n),
        tri=t,
        bar=b,
        tip=0.10,
        one=g_,
        loose=np.clip((1.640 - P[..., 1]) / 0.11, 0, 1) * np.linspace(0, 1, k) ** 0.8,
    )
    S['ao'] = np.clip(0.10 + 0.95 * shade(sk, P, w, k=1.15), 0, 1)
    return S


grow_end = lambda P: P[:, -1, 1]


def fine(sk, X, flow, seed, k, n=6400):
    """the rim of the hair: single short hairs, thin as real ones, more of them the nearer to the hair"""
    m = X.hair_mask(10).astype(np.float32)
    a = cv2.GaussianBlur(m, (0, 0), 9).astype(float)
    band = np.clip(a * 2.4, 0, 1) * np.clip((1.02 - a) * 1.7, 0, 1)
    R, N, t, b, u = sk.roots(band, n, seed)
    r = np.random.default_rng(seed)
    n = len(R)
    x, y, z = R.T
    ax = np.abs(x)
    e = a[np.clip((u[:, 1] * 1024).astype(int), 0, 1023), np.clip((u[:, 0] * 1024).astype(int), 0, 1023)]
    top = sm(1.735, 1.775, y)
    fr = sm(0.045, 0.085, z) * top
    L = (0.0075 + 0.024 * e + 0.030 * fr * (0.4 + e)) * r.uniform(0.55, 1.25, n)
    fl = (
        lambda p, q: nz(
            np.asarray(
                np.nan_to_num(
                    back * 0.8 + down * (0.35 + 1.2 * sm(1.735, 1.66, p[:, 1]))[:, None] + left * (np.sign(p[:, 0]) * 0.10)[:, None]
                )
            )
        )
        + jit
    )
    jit = r.normal(0, 0.20, (n, 3))
    lie = r.random(n)
    ht = lambda p, q: 0.0004 + (0.0030 * e + 0.0075 * fr * lie) * q**0.7 + 0.0010 * lie * q
    first = N * (0.30 + 0.35 * e)[:, None] + fl(R, 0) * 1.0
    P = grow(sk, R, N, fl, ht, L, 10, 0.60, first, clear=0.0003)
    P = resample(P, L, k)
    P = frizz(P, 0.0001 + 0.0003 * r.random(n), seed + 1)
    P = clearof(sk, P, np.linspace(0.0001, 0.0007, k))
    return P, r.uniform(0.00009, 0.00016, n), t, b


def locks_front(sk, seed=5, k=11):
    """a few strands that have fallen out of the sweep, onto the forehead"""
    r = np.random.default_rng(seed)
    out = []
    for x0, L0, m, out_, cl in (
        (0.026, 0.096, 15, 0.030, 1.0),
        (0.012, 0.078, 8, 0.018, -1.0),
        (-0.030, 0.084, 11, -0.030, 1.0),
        (0.040, 0.068, 7, 0.020, -1.0),
    ):
        o = np.array([x0, 1.7685, 0.0890])
        q, n, a = sk.at(np.array([o]))
        base = q[0]
        c = base + r.normal(0, 1, (m, 3)) * [0.0045, 0.0020, 0.0030]
        q, n, a = sk.at(c)
        L = L0 * r.uniform(0.72, 1.05, m)
        lift = r.uniform(0.75, 1.2, m)

        def flow(p, t):
            return (
                np.array([out_ * 9 * (1 - 0.4 * t) + cl * 0.30 * np.sin(t * 5.2), 0.25 - 1.7 * min(1.0, t * 2.6), 0.25 * (1 - t)]) + 0 * p
            )

        def height(p, t):
            return (0.0085 * np.sin(np.pi * min(1, 0.12 + t * 0.92)) + 0.0024) * lift

        P = grow(sk, q, n, flow, height, L, 18, 0.66, n * 1.0 + np.array([0, 0.9, 0.35]))
        P = resample(P, L, k)
        G = P[:1]
        t = np.linspace(0, 1, k)[None, :, None]
        P = G + (P - G) * (1 - 0.72 * t**1.2)
        P = frizz(P, 0.0011, seed + m)
        P = clearof(sk, P, np.linspace(0.0008, 0.0022, k))
        out.append((P, q))
    P = np.concatenate([p for p, _ in out])
    q = np.concatenate([c for _, c in out])
    _, t, b = sk.b.near(q, 0.1)
    w = r.uniform(0.00020, 0.00042, len(P))
    return dict(
        P=P,
        w=w,
        seed=r.random(len(P)),
        tri=t,
        bar=b,
        tip=0.2,
        ao=np.linspace(0.55, 1, k)[None] * np.ones((len(P), 1)),
        loose=np.linspace(0, 1, k)[None] ** 1.1 * np.ones((len(P), 1)),
    )


def beard(sk, n=11500, seed=21, k=5):
    m = X.beard_mask(13).astype(float)
    fade = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 7).astype(float)
    R, N, t, b, u = sk.roots(np.clip(m * fade * 1.3, 0, 1), n, seed)
    n = len(R)
    r = np.random.default_rng(seed + 1)
    x, y, z = R.T
    ax = np.abs(x)
    sx = np.sign(x)
    chin = np.exp(-((ax / 0.024) ** 2 + ((y - 1.570) / 0.020) ** 2)) * sm(0.07, 0.10, z)
    mou = sm(1.620, 1.625, y) * sm(0.09, 0.105, z) * sm(0.036, 0.030, ax)
    burn = sm(1.645, 1.67, y) * sm(0.055, 0.065, ax)
    under = sm(1.585, 1.565, y) * sm(0.10, 0.06, z)
    e = fade[
        np.clip((u[:, 1] * fade.shape[0]).astype(int), 0, fade.shape[0] - 1),
        np.clip((u[:, 0] * fade.shape[1]).astype(int), 0, fade.shape[1] - 1),
    ]
    L = (
        (0.0060 + 0.0062 * chin + 0.0012 * sm(1.605, 1.585, y) - 0.0002 * mou - 0.0020 * burn - 0.0006 * under)
        * r.uniform(0.6, 1.12, n)
        * np.clip(0.35 + 0.75 * e, 0.3, 1.05)
    )
    f = down * 1.0 + left * (sx * 0.10)[:, None] + np.array([0, 0, 0.25]) * chin[:, None]
    f = f * (1 - mou)[:, None] + (left * (sx * (0.55 + 0.8 * sm(0.004, 0.02, ax)))[:, None] + down * 0.85) * mou[:, None]
    f = f * (1 - under)[:, None] + (down * 0.35 + np.array([0, 0, 0.8]) + left * (sx * 0.1)[:, None]) * under[:, None]
    f = nz(f + r.normal(0, 0.22, (n, 3)))
    ft = nz(f - N * (f * N).sum(1, keepdims=True))
    ang = (0.50 + 0.20 * r.random(n) + 0.15 * chin - 0.16 * under)[:, None]
    tt = np.linspace(0, 1, k)[None, :, None]
    bend = r.normal(0, 0.15, (n, 1, 3))
    d0 = N * np.sin(ang) + ft * np.cos(ang)
    P = R[:, None] + (d0[:, None] * tt + (ft - N * 0.38)[:, None] * 0.36 * tt**2 + bend * tt**2) * L[:, None, None]
    P = clearof(sk, P, np.linspace(0.0, 0.0011, k))
    w = r.uniform(0.00012, 0.00021, n) * (0.70 + 0.30 * sm(0.35, 0.85, e))
    return dict(
        P=P,
        w=w,
        seed=r.random(n),
        tri=t,
        bar=b,
        tip=0.35,
        ao=np.clip(np.linspace(0.42, 1.02, k)[None] * (0.72 + 0.35 * r.random((n, 1))), 0, 1),
    )


def brows(sk, n=1150, seed=31, k=5, dy=0.0, thin=1.0, cut=None):
    """dy: how much lower the eyes lie than Arjun's; cut: True a plucked brow, False a whole one, None his own with the scar"""
    m = X.two(X.poly(X.BROW, 5)).astype(float)
    m = cv2.erode(m.astype(np.float32), np.ones((9, 5), np.uint8)).astype(float) if cut else m
    S = m.shape[0]
    v, u_ = np.mgrid[0:S, 0:S] / S
    gap = np.exp(-((((u_ - 0.5830) * 0.9216 + (v - 0.2700) * 0.388 - 0) / 0.0042) ** 2)) * (u_ > 0.55)
    m = m * (1 - 0.97 * gap * (cut is None))
    R, N, t, b, u = sk.roots(m**1.2, n, seed)
    n = len(R)
    r = np.random.default_rng(seed)
    ax = np.abs(R[:, 0])
    sx = np.sign(R[:, 0])
    q = sm(0.012, 0.048, ax)
    f = left * (sx * (0.35 + 0.9 * q))[:, None] + np.array([0, 1.0, 0]) * (0.46 - 0.86 * q)[:, None]
    lowr = sm(1.7045 + dy, 1.7015 + dy, R[:, 1])
    f = f + np.array([0, 0.34, 0]) * (lowr * (1 - q))[:, None]
    f = nz(f + r.normal(0, 0.14, (n, 3)))
    ft = nz(f - N * (f * N).sum(1, keepdims=True))
    mb = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 6 * S / 1024)
    core = sm(0.35, 0.80, mb[np.clip((u[:, 1] * S).astype(int), 0, S - 1), np.clip((u[:, 0] * S).astype(int), 0, S - 1)])
    L = (0.0074 - 0.0012 * q) * r.uniform(0.65, 1.1, n) * (0.62 + 0.38 * core)
    tt = np.linspace(0, 1, k)[None, :, None]
    P = R[:, None] + (N[:, None] * (0.15 * tt - 0.10 * tt**2) + ft[:, None] * tt + r.normal(0, 0.06, (n, 1, 3)) * tt**2) * L[:, None, None]
    P = clearof(sk, P, np.linspace(0, 0.0005, k))
    return dict(
        P=P,
        w=r.uniform(0.00010, 0.00016, n) * (0.60 + 0.40 * core) * thin,
        seed=r.random(n),
        tri=t,
        bar=b,
        tip=0.25,
        ao=np.linspace(0.6, 1, k)[None] * np.ones((n, 1)),
    )


def lashes(sk, C, R0=0.018, seed=41, k=6):
    """rooted on the rim of the lids, found by looking from the front"""
    r = np.random.default_rng(seed)
    out = []
    for sd in (1, -1):
        c = np.array(C) * [sd, 1, 1]
        for up, num, L0 in ((1, 84, 0.0082), (0, 46, 0.0046)):
            xs = np.sort(r.uniform(-0.0098, 0.0132, num))
            ys = np.linspace(-0.010, 0.010, 401)
            pts = []
            ok = []
            for x in xs:
                O = np.stack([np.full(401, c[0] + sd * x), c[1] + ys, np.full(401, 0.2)], 1)
                t, i = sk.b.rays(O, [0, 0, -1.0], 0, 0.2)
                zz = 0.2 - t
                ez = c[2] + np.sqrt(np.maximum(R0**2 - x * x - ys * ys, 0))
                op = np.nonzero(zz < ez)[0]
                if len(op) < 6:
                    ok.append(False)
                    pts.append([0, 0, 0])
                    continue
                j = min(400, op.max() + 3) if up else max(0, op.min() - 3)
                pts.append([c[0] + sd * x, c[1] + ys[j], zz[j]])
                ok.append(True)
            pts = np.array(pts)[ok]
            x = xs[ok]
            n = len(x)
            f = np.clip((x + 0.0098) / 0.023, 0, 1)
            q, t, b = sk.b.near(pts, 0.1)
            L = L0 * (0.62 + 0.55 * np.sin(np.pi * np.clip(0.12 + 0.80 * f, 0, 1)) ** 1.0) * r.uniform(0.78, 1.08, n)
            fan = (f - 0.42) * 1.15 + r.normal(0, 0.10, n)
            d = np.stack([sd * np.sin(fan) * 0.9, np.full(n, -0.10 if up else -0.42), np.cos(fan)], 1) + r.normal(0, 0.05, (n, 3))
            d = nz(d)
            tt = np.linspace(0, 1, k)[None, :, None]
            cu = np.array([0, 0.78 if up else -0.30, 0])
            P = pts[:, None] + (d[:, None] * (tt - 0.22 * tt**2) + cu * tt**1.9) * L[:, None, None]
            out.append(
                dict(
                    P=P,
                    w=r.uniform(0.00011, 0.00017, n) * (1.15 if up else 0.8),
                    seed=r.random(n),
                    tri=t,
                    bar=b,
                    tip=0.2,
                    ao=np.full((n, k), 0.8),
                    up=np.full(n, float(up)),
                )
            )
    S = {q: np.concatenate([o[q] for o in out]) for q in ('P', 'w', 'seed', 'tri', 'bar', 'ao', 'up')}
    S['tip'] = 0.2
    return S


def make(A, N, C=(0.032, 1.6861, 0.0941)):
    sk = Skin(A, N)
    return dict(hair=hair(sk), front=locks_front(sk), beard=beard(sk), brows=brows(sk), lashes=lashes(sk, C)), sk
