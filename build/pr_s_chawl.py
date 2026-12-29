"""A chawl: four floors of galleries round a yard, washing on the lines, everybody knows everybody"""

from pr_build import *


def cloth(S, x0, x1, y, z, h, kind, R, axis='x', tone=0.93):
    """something hung over a line: a sheet that sags, with folds"""
    n = 9
    m = 6
    S.thing()
    us = np.linspace(0, 1, n)
    vs = np.linspace(0, 1, m)
    ph = R.uniform(0, 6)
    P = np.zeros((m, n, 3))
    for j, v in enumerate(vs):
        for i, u in enumerate(us):
            s = x0 + (x1 - x0) * u
            d = 0.05 * math.sin(u * 13 + ph) * (0.3 + v) + 0.10 * v * math.sin(ph + u * 2)
            yy = y - h * v * (1 + 0.05 * math.sin(u * 7 + ph)) - 0.03 * math.sin(math.pi * u)
            P[j, i] = (s, yy, z + d) if axis == 'x' else (z + d, yy, s)
    if kind == 'shirt':  # two sleeves and a body
        P[..., 0 if axis == 'x' else 2] = P[..., 0 if axis == 'x' else 2]
    for j in range(m - 1):
        for i in range(n - 1):
            S.quad(P[j, i], P[j, i + 1], P[j + 1, i + 1], P[j + 1, i], tone=tone, hd=P[j + 1, i] - P[j, i], reg=70000 + S.cur)
    for a in (P[0], P[-1], P[:, 0], P[:, -1]):
        S.line(a, 1.2)
    for i in (2, 4, 6):
        S.line(P[1:, i] if i % 4 else P[:-1, i], 0.55)
    if kind == 'sari':
        [S.line(P[k], 0.7) for k in (m - 2,)]


def gallery(S, L, floors=4, fh=3.1, dp=1.35, bay=2.45, R=None, side=0, base=0.0):
    """one wing. L = function (along, up, out) -> world; along 0..n*bay"""
    n = L.n
    wd = n * bay

    def bx(a0, u0, o0, a1, u1, o1, tone, w=1.0, **k):
        P = np.array([L(a, u, o) for a in (a0, a1) for u in (u0, u1) for o in (o0, o1)])
        F = dict(x=(0, 1, 3, 2), X=(5, 4, 6, 7), y=(0, 4, 5, 1), Y=(3, 7, 6, 2), z=(4, 0, 2, 6), Z=(1, 5, 7, 3))
        for q in F.values():
            S.quad(*P[list(q)], tone=tone, hd=P[2] - P[0] if q[0] != 3 else P[4] - P[0])
        for a, b in k.get('E', ((0, 4), (1, 5), (2, 6), (3, 7), (0, 2), (1, 3), (4, 6), (5, 7))):
            S.line([P[a], P[b]], w)

    S.thing()
    S.quad(
        L(0, 0, 0), L(wd, 0, 0), L(wd, floors * fh + 0.6, 0), L(0, floors * fh + 0.6, 0), tone=0.78, hd=np.array(L(0, 1, 0)) - L(0, 0, 0)
    )
    for f in range(floors):
        y = f * fh
        for b in range(n):  # doors and windows
            a = b * bay
            S.thing()
            d0 = a + 0.35
            if R.random() < 0.75:
                S.quad(
                    L(d0, y, 0.01),
                    L(d0 + 0.85, y, 0.01),
                    L(d0 + 0.85, y + 2.05, 0.01),
                    L(d0, y + 2.05, 0.01),
                    tone=0.10 if R.random() < 0.6 else 0.5,
                    hd=(0, 1, 0),
                    e='123',
                    w=0.9,
                )
            S.thing()
            w0 = a + 1.45
            S.quad(
                L(w0, y + 0.95, 0.01),
                L(w0 + 0.75, y + 0.95, 0.01),
                L(w0 + 0.75, y + 2.0, 0.01),
                L(w0, y + 2.0, 0.01),
                tone=0.22,
                hd=(0, 1, 0),
                e='0123',
                w=0.8,
            )
            [S.line([L(w0 + 0.75 * k / 4, y + 0.95, 0.02), L(w0 + 0.75 * k / 4, y + 2.0, 0.02)], 0.45) for k in (1, 2, 3)]
        if f:
            S.thing()
            bx(0, y - 0.16, 0, wd, y, dp, 0.9, 1.1, E=((1, 5), (3, 7)))
        S.thing()
        for b in range(n + 1):
            bx(b * bay - 0.06, y, dp - 0.13, b * bay + 0.06, y + fh - 0.16, dp - 0.01, 0.8, 0.8, E=((1, 3), (5, 7), (0, 2)))
        for b in range(n):
            S.thing()
            S.quad(
                L(b * bay + 0.06, y + fh - 0.42, dp - 0.05),
                L((b + 1) * bay - 0.06, y + fh - 0.42, dp - 0.05),
                L((b + 1) * bay - 0.06, y + fh - 0.16, dp - 0.05),
                L(b * bay + 0.06, y + fh - 0.16, dp - 0.05),
                tone=0.72,
                hd=np.array(L(1, 0, 0)) - L(0, 0, 0),
                e='0',
                w=0.8,
            )
        if f:
            S.thing()
            bx(0, y + 0.96, dp - 0.10, wd, y + 1.02, dp - 0.02, 0.85, 0.9, E=((1, 5), (3, 7)))
            bx(0, y + 0.10, dp - 0.09, wd, y + 0.14, dp - 0.03, 0.85, 0.5, E=((3, 7),))
            k = 0.0
            while k < wd:
                S.line([L(k, y + 0.12, dp - 0.06), L(k, y + 0.97, dp - 0.06)], 0.62)
                k += 0.27
    S.thing()
    bx(-0.3, floors * fh, -0.2, wd + 0.3, floors * fh + 0.14, dp + 0.55, 0.55, 1.4, E=((1, 5), (3, 7), (0, 4)))
    k = 0.0
    while k < wd:
        S.line([L(k, floors * fh + 0.14, dp + 0.5), L(k, floors * fh + 0.75, -0.1)], 0.5)
        k += 0.6


def make(K=1.5):
    R = np.random.default_rng(12)
    S = Set()
    S.org = set()
    X0, Zb = 5.2, -13.0

    def wing(f, n):
        f.n = n
        return f

    A = wing(lambda a, u, o: (-X0 - 1.35 + o, u, 6.0 - a), 8)
    B_ = wing(lambda a, u, o: (X0 + 1.35 - o, u, Zb + a), 8)
    C_ = wing(lambda a, u, o: (-X0 - 0.9 + a, u, Zb - 0.3 + o - 1.35 + 1.35), 5)
    for f, s_ in ((A, 0), (B_, 1), (C_, 2)):
        gallery(S, f, R=R, side=s_)
    S.thing()
    S.ground(-12, -16, 12, 12, 0, tone=0.96, hd=(1, 0, 0))
    for i in range(-5, 6):
        S.line([(i * 1.02, 0.005, -11.5), (i * 1.02, 0.005, 6)], 0.35)
    fh = 3.1
    P = lambda n, w, at, yaw: S.people(n, yaw=yaw, at=at)
    rl = lambda f, a, off=0: (-X0 - 0.53 + off, f * fh, 6.0 - a)  # at the left rail, looking into the yard
    P('ch_rail', 0, rl(1, 10.6), 1.57)
    P('ch_chin', 0, rl(1, 13.3), 1.25)
    P('ch_call', 0, rl(2, 9.4, -0.35), 1.1)
    P('ch_railf', 0, rl(2, 12.4), 1.75)
    r2 = lambda f, a, off=0: (X0 + 0.53 - off, f * fh, Zb + a)
    P('ch_railf', 0, r2(1, 6.4), -1.5)
    P('ch_tea', 0, r2(1, 9.0, -0.3), -1.9)
    P('ch_talk', 0, r2(2, 7.8, -0.35), -1.1)
    P('ch_man', 0, r2(2, 6.8, -0.35), -2.2)
    P('ch_chin', 0, r2(3, 5.2), -1.4)
    P('ch_rail', 0, (-1.9, fh, Zb + 0.52), 0.15)
    P('ch_matka', 0, (1.5, 0, -5.4), 0.5)
    P('ch_paper', 0, (-2.3, 0, -4.2), 0.55)
    S.thing().box(-2.62, 0.0, -4.52, -2.0, 0.46, -3.95, tone=0.6, w=0.8, M=None)
    P('ch_xleg', 0, (-1.6, 2 * fh, Zb + 0.6), 0.1)
    P('st_ajoba', 0, (0.2, 0, -8.6), -0.4)
    P('ch_man', 0, (3.1, 0, -7.4), -0.9)
    P('ch_talk', 0, (2.35, 0, -7.6), 1.1)
    # a bicycle's worth of pots at the tap
    for x, z in ((3.7, -3.1), (4.05, -3.5), (4.3, -3.0)):
        S.thing()
        S.org.add(S.cur)
        S.lathe((x, 0, z), [(0.001, 0), (0.12, 0.01), (0.19, 0.13), (0.17, 0.24), (0.09, 0.30), (0.12, 0.34), (0.001, 0.33)], 14, tone=0.85)
    # the lines across the yard
    for y, z, n in ((5.35, -3.2, 5), (8.5, -5.6, 6), (5.6, -8.2, 6), (8.6, -9.8, 6), (11.5, -7.5, 5)):
        t = np.linspace(-1, 1, 15)
        S.line(np.column_stack([t * X0, y - 0.22 * (1 - t * t), np.full(15, z)]), 0.55)
        x = -X0 + 0.5 + R.uniform(0, 1)
        while x < X0 - 1.0:
            w = R.choice([0.75, 0.95, 1.5, 1.9])
            h = {0.75: 0.85, 0.95: 1.2, 1.5: 1.5, 1.9: 2.2}[float(w)] * R.uniform(0.85, 1.1)
            if x + w > X0 - 0.3:
                break
            u = (x + w / 2) / X0
            cloth(
                S,
                x,
                x + w,
                y - 0.22 * (1 - u * u) - 0.02,
                z,
                h,
                'sari' if w > 1.4 else 'towel',
                R,
                tone=float(R.choice([0.96, 0.92, 0.62, 0.35, 0.8])),
            )
            x += w + R.uniform(0.12, 0.9)
    cam = Cam((0.55, 4.9, 7.6), (0.15, 5.35, -8), 58, K=K, shift=(0, -20))
    a = paint(
        S,
        cam,
        key=(0.35, 1.0, 0.50),
        c=(0, 5, -4),
        R=13,
        amb=0.12,
        ks=1.0,
        sky=18,
        res=2600,
        soft=1.0,
        o=dict(
            w0=1.7,
            w1=0.8,
            det=1.0,
            wl=1.15,
            over=1.5,
            wob=0.35,
            t0=0.52,
            t1=0.78,
            s=(6.4, 3.1),
            w=(0.5, 1.25),
            ln=(9, 96),
            sb=2.0,
            dep=0.55,
            zref=9.0,
            eps=0.003,
        ),
        near=0.3,
    )
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    w0 = np.clip(small(a['T']) * 1.0 - 0.36, 0, 1) * 0.85
    w0 = np.where(a['mask'] > 0.5, w0, 0.10 * sm(0, 1, (300 - Y) / 300))
    sk = Ink()
    # near the lens: somebody's own washing, and the hand rail she leans over
    N = Set()
    N.people('ch_hang', yaw=2.55, at=(-1.32, 3.18, 4.75))
    N.thing()
    t = np.linspace(-1, 1, 15)
    N.line(np.column_stack([t * 3.2 - 0.3, 5.05 - 0.10 * (1 - t * t), np.full(15, 5.05)]), 0.9)
    cloth(N, -1.0, -0.25, 4.97, 5.05, 1.25, 'sari', R, tone=0.95)
    cloth(N, -2.9, -2.05, 5.0, 5.05, 1.0, 'towel', R, tone=0.7)
    n = paint(
        N,
        cam,
        key=(0.35, 1.0, 0.50),
        c=(-1, 4.4, 4.9),
        R=2.6,
        amb=0.20,
        ks=1.0,
        sky=12,
        o=dict(w0=2.5, w1=1.2, det=1.3, wl=1.5, over=0, t0=0.46, s=(6.2, 2.6), w=(0.55, 1.45), zref=3.0),
        near=0.2,
    )
    return [Layer('yard', 0.1, a['ink'], w0), Layer('near', 0.7, n['ink'], np.clip(small(n['T']) * 1.1 - 0.40, 0, 1) * 0.85, n['mask'])]
