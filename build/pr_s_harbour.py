"""First light: boats come in, the first train comes over the water"""

from pr_build import *


def boat(S, M, L=8.4, Wd=2.1, seed=1, mast=True, tone=0.62):
    n = 23
    us = np.linspace(-1, 1, n)
    m = 6
    R = np.random.default_rng(seed)
    top = lambda u: 0.62 + 1.05 * max(0, u) ** 2.3 + 0.34 * max(0, -u) ** 2.6
    hw = lambda u: Wd / 2 * max(0.0, 1 - abs(u) ** 2.9) ** 0.62 + 0.02
    key = lambda u: -0.42 + 0.75 * max(0, u) ** 5 + 0.32 * max(0, -u) ** 5
    P = np.zeros((n, 2 * m - 1, 3))
    for i, u in enumerate(us):
        for j in range(-(m - 1), m):
            v = abs(j) / (m - 1)
            P[i, j + m - 1] = (
                math.copysign(hw(u) * v**0.55, j) if j else 0,
                key(u) + (top(u) - key(u)) * v**1.7,
                u * L / 2 + 0.25 * max(0, u) * v,
            )
    S.thing()
    g = lambda q: tf(M, q)
    tr = []
    for i in range(n - 1):
        for j in range(2 * m - 2):
            a, b, c, d = P[i, j], P[i, j + 1], P[i + 1, j + 1], P[i + 1, j]
            tr += [(a, b, c), (a, c, d)]
    S.add([[g(q) for q in t] for t in tr], tone=tone, obj=S.cur, reg=5000 + S.cur, hd=g((0, 0, 1)) - g((0, 0, 0)))
    S.org.add(S.cur)
    for j, w in ((0, 1.7), (2 * m - 2, 1.7), (1, 0.8), (2 * m - 3, 0.8), (2, 0.5), (2 * m - 4, 0.5)):
        S.line([g(P[i, j] + (0, 0.012, 0)) for i in range(n)], w)
    for u in (-0.55, -0.1, 0.38):
        h = hw(u) * 0.93
        S.thing()
        q = [(-h, 0.42, u * L / 2 - 0.14), (h, 0.42, u * L / 2 - 0.14), (h, 0.42, u * L / 2 + 0.14), (-h, 0.42, u * L / 2 + 0.14)]
        S.quad(*[g(x) for x in q], tone=0.9, hd=(1, 0, 0), e='02', w=1.0)
    if mast:
        S.thing()
        S.org.add(S.cur)
        S.tube([g((0, 0, 0.9)), g((0.05, 4.7, 0.75))], 0.055, 7, tone=0.4, r1=0.03)
        S.line([g((0.05, 4.6, 0.75)), g((0, top(1) + 0.02, L / 2))], 0.5)
        S.line([g((0.05, 4.6, 0.75)), g((-hw(-0.7), top(-0.7), -0.7 * L / 2))], 0.5)
        S.thing()
        f = [(0.05, 4.55, 0.75), (0.05, 4.55, -0.05), (0.05, 4.22, 0.10), (0.05, 4.1, 0.75)]
        S.poly([g(x) for x in f], tone=0.35, w=1.0)
        S.org.add(S.cur)
        S.thing()
        S.tube([g((-0.42, 0.75, -L * 0.33)), g((-0.30, 1.5, L * 0.40))], 0.035, 6, tone=0.5)
        S.org.add(S.cur)
    return top


def heap(S, M, r, h, seed):
    """a net thrown in a heap"""
    R = np.random.default_rng(seed)
    S.thing()
    S.org.add(S.cur)
    a = np.linspace(0, 2 * np.pi, 19)
    rs = np.linspace(1, 0.02, 6)
    P = np.array(
        [
            [
                tf(
                    M,
                    (
                        r * k * math.cos(t) * (1 + 0.13 * math.sin(3 * t + seed)),
                        h * (1 - k * k) * (1 + 0.25 * math.sin(2 * t + k * 5)),
                        r * 0.75 * k * math.sin(t),
                    ),
                )
                for t in a
            ]
            for k in rs
        ]
    )
    tr = []
    for i in range(5):
        for j in range(18):
            tr += [(P[i, j], P[i, j + 1], P[i + 1, j + 1]), (P[i, j], P[i + 1, j + 1], P[i + 1, j])]
    S.add(tr, tone=0.55, obj=S.cur, reg=6000 + S.cur, hd=(1, 0.6, 0))
    [S.line(P[:, j], 0.5) for j in range(0, 18, 2)]
    [S.line(P[i], 0.5) for i in range(1, 5)]


def make(K=1.5):
    R = np.random.default_rng(3)
    cam = Cam((0, 2.35, 9.6), (0.0, 2.75, -20), 40, K=K, shift=(0, 74))
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    hz = cam.pr([[0, 2.35, -1e5]])[0][0][1]
    say('horizon', hz)
    sun = (560, hz - 118)
    key = (-0.35, 0.55, -0.75)
    # the far shore: chimneys, domes, a few towers, all in one pale tone
    F = Set()
    F.org = set()
    x = -190.0
    while x < 210:
        w = R.uniform(7, 20)
        h = R.uniform(7, 24) if R.random() < 0.82 else R.uniform(34, 62)
        F.thing().box(x, 0, -330, x + w, h, -318, tone=0.8, w=0.9)
        if h < 24 and R.random() < 0.25:
            F.line([(x + w * 0.5, h, -318), (x + w * 0.5, h + R.uniform(12, 26), -318)], 2.2)
        x += w * R.uniform(0.7, 1.15)
    F.thing()
    F.org.add(F.cur)
    F.lathe((62, 26, -316), [(14, 0), (14.5, 3), (13, 9), (9, 14), (3.5, 17.5), (1.2, 19), (1.0, 24), (0.05, 27)], 22, tone=0.85)
    F.thing().box(46, 0, -330, 78, 26, -302, tone=0.85, w=1.0)
    f = paint(
        F,
        cam,
        key=None,
        L=lambda B, k, a, l: 0.62 + 0.30 * np.abs(B['N'][:, 0]),
        sky=0,
        near=1.0,
        o=dict(w0=0.9, w1=0.6, det=0, wl=0.75, over=1.0, t0=0.12, t1=0.9, s=(7, 5), w=(0.3, 0.5), ln=(5, 26), zref=300.0, eps=0.001),
    )
    sk = f['ink']
    fm = f['mask']
    # the sun, and light in long strokes round it
    u = np.linspace(0.2, 6.4, 50)
    sk.add(np.column_stack([sun[0] + 62 * np.cos(u), sun[1] + 62 * np.sin(u), 0.45 + 0.35 * np.sin(u / 2)]), 1)
    d = np.hypot(X - sun[0], Y - sun[1])
    T = (
        np.clip(0.40 * sm(hz - 60, -40, Y) + 0.14 * noise2(WH, WW, 80, 3) * sm(hz, 200, Y) + 0.10 - 0.55 * np.exp(-((d / 260) ** 2)), 0, 1)
        * (Y < hz)
        * (1 - fm)
    )
    HW = (f['B']['H'], f['B']['W'])
    hatching(
        f['B'],
        sk,
        cv2.resize(T.astype(np.float32), HW[::-1]),
        (0.05 + 0.12 * cv2.resize(noise2(WH, WW, 170, 5), HW[::-1])).astype(np.float32),
        None,
        t0=0.24,
        s=(12, 6.5),
        w=(0.35, 0.75),
        ln=(40, 260),
        seed=8,
        bend=0.0004,
    )
    w0 = (
        np.clip(0.26 * sm(hz - 40, -60, Y) + 0.055 * noise2(WH, WW, 100, 6) * sm(hz + 10, 0, Y) - 0.34 * np.exp(-((d / 230) ** 2)), 0, 0.6)
        * (Y < hz)
        * sm(59, 63, d)
    )
    w0 = np.maximum(w0, fm * (0.15 + 0.08 * sm(300, 1500, np.abs(X - sun[0]))) * sm(60, 64, d))
    # the bridge over the creek: arches of stone, wires, and the train as a layer of its own
    V = Set()
    V.org = set()
    zv, dk, sp = -112.0, 7.4, 11.5
    for i in range(-9, 6):
        x0 = i * sp
        V.thing()
        a = np.linspace(np.pi, 0, 15)
        ar = [(x0 + sp / 2 + (sp / 2 - 1.1) * math.cos(q), 1.6 + 3.6 * math.sin(q), zv) for q in a]
        pts = [(x0, 0, zv), (x0 + 1.1, 0, zv)] + ar + [(x0 + sp - 1.1, 0, zv), (x0 + sp, 0, zv), (x0 + sp, dk, zv), (x0, dk, zv)]
        T_ = []
        for j in range(len(ar) - 1):
            p, q = ar[j], ar[j + 1]
            T_ += [((p[0], dk, zv), p, q), ((p[0], dk, zv), q, (q[0], dk, zv))]
        T_ += [
            ((x0, 0, zv), (x0 + 1.1, 0, zv), (x0 + 1.1, dk, zv)),
            ((x0, 0, zv), (x0 + 1.1, dk, zv), (x0, dk, zv)),
            ((x0 + sp - 1.1, 0, zv), (x0 + sp, 0, zv), (x0 + sp, dk, zv)),
            ((x0 + sp - 1.1, 0, zv), (x0 + sp, dk, zv), (x0 + sp - 1.1, dk, zv)),
        ]
        V.add(T_, tone=0.72, obj=V.cur, reg=800, hd=(1, 0, 0))
        V.line([(x0 + 1.1, 0, zv)] + ar + [(x0 + sp - 1.1, 0, zv)], 1.1)
        V.thing()
        T2 = [((p[0], p[1], zv), (q[0], q[1], zv), (q[0], q[1], zv - 6)) for p, q in zip(ar[:-1], ar[1:])] + [
            ((p[0], p[1], zv), (q[0], q[1], zv - 6), (p[0], p[1], zv - 6)) for p, q in zip(ar[:-1], ar[1:])
        ]
        V.add(T2, tone=0.25, obj=V.cur, reg=801, hd=(0, 0, 1))
    V.thing().box(-9 * sp, dk, zv - 0.2, 6 * sp, dk + 0.8, zv + 0.4, tone=0.8, w=1.2)
    v = paint(
        V,
        cam,
        key=(-0.2, 0.5, 0.8),
        c=(0, 4, zv),
        R=75,
        amb=0.10,
        ks=0.62,
        sky=0,
        near=1.0,
        o=dict(w0=1.0, det=0, wl=0.95, over=1.5, t0=0.36, t1=0.8, s=(5.4, 3.0), w=(0.4, 0.9), ln=(6, 50), zref=120.0, eps=0.0015),
    )
    Tn = Set()
    Tn.org = set()
    for c in range(7):
        x0 = -64 + c * 19.6
        Tn.thing().box(x0, dk + 0.9, zv - 3.6, x0 + 19, dk + 4.35, zv - 0.9, tone=0.72, w=1.2, hd=(1, 0, 0))
        [
            Tn.thing().quad(
                (x0 + 0.9 + j * 1.5, dk + 2.45, zv - 0.85),
                (x0 + 1.95 + j * 1.5, dk + 2.45, zv - 0.85),
                (x0 + 1.95 + j * 1.5, dk + 3.5, zv - 0.85),
                (x0 + 0.9 + j * 1.5, dk + 3.5, zv - 0.85),
                tone=0.12,
                hd=(0, 1, 0),
                e='0123',
                w=0.5,
            )
            for j in range(12)
            if j not in (3, 8)
        ]
        [
            Tn.thing().quad(
                (x0 + 0.75 + j * 1.5, dk + 1.05, zv - 0.84),
                (x0 + 2.1 + j * 1.5, dk + 1.05, zv - 0.84),
                (x0 + 2.1 + j * 1.5, dk + 3.7, zv - 0.84),
                (x0 + 0.75 + j * 1.5, dk + 3.7, zv - 0.84),
                tone=0.05,
                hd=(0, 1, 0),
            )
            for j in (3, 8)
        ]
        Tn.line([(x0, dk + 2.2, zv - 0.84), (x0 + 19, dk + 2.2, zv - 0.84)], 0.6)
        if c in (2, 5):
            Tn.line([(x0 + 8, dk + 4.4, zv - 2), (x0 + 9.4, dk + 5.6, zv - 2), (x0 + 8.2, dk + 6.5, zv - 2)], 0.9)
    tr = paint(
        Tn,
        cam,
        key=(-0.2, 0.6, 0.75),
        c=(0, 9, zv),
        R=80,
        amb=0.25,
        ks=0.8,
        sky=0,
        near=1.0,
        o=dict(w0=1.0, det=0, wl=0.95, over=1.0, t0=0.42, t1=0.8, s=(4.6, 2.2), w=(0.4, 0.95), ln=(4, 60), zref=110.0, eps=0.0015),
    )
    mst = Ink()
    for i in range(-9, 7):
        p, _ = cam.pr([(i * sp, dk + 0.8, zv - 4), (i * sp, dk + 7.2, zv - 4), (i * sp + 2.4, dk + 6.9, zv - 2)])
        v['ink'].add(np.column_stack([p[:2], [0.55, 0.4]]), 1)
        v['ink'].add(np.column_stack([p[1:], [0.4, 0.3]]), 1)
    p, _ = cam.pr([(-9.4 * sp, dk + 6.6, zv - 2), (6.4 * sp, dk + 6.6, zv - 2)])
    v['ink'].add(np.column_stack([np.linspace(p[0, 0], p[1, 0], 40), np.linspace(p[0, 1], p[1, 1], 40), np.full(40, 0.28)]), 1)
    # water
    wt = Ink()
    vm = v['mask']
    for k in range(560):
        q = R.random() ** 1.7
        y = hz + 5 + (SH - hz) * q
        x = R.uniform(-20, SW + 20)
        s = (6 + 78 * q**0.9) * R.uniform(0.5, 1.6)
        t = np.linspace(-1, 1, 6)
        near_sun = abs(x - sun[0]) < 40 + 190 * q
        if near_sun and R.random() < 0.55:
            continue
        wt.add(
            np.column_stack(
                [
                    x + t * s,
                    y + np.sin(t * 2.4 + R.uniform(0, 6)) * s * 0.045,
                    np.maximum(0.13, (0.35 + 1.2 * q) * (1 - t * t) * R.uniform(0.5, 1.1)),
                ]
            ),
            2,
            0.92,
        )
    for i in range(-9, 6):  # the piers stand on their heads in it
        p, _ = cam.pr([(i * sp + 0.5, 0, zv)])
        x, y = p[0]
        for j in range(7):
            l = R.uniform(8, 17) * (1 - j * 0.08)
            wt.add(
                np.column_stack([[x - l + R.normal(0, 3), x + l * 0.4, x + l], np.full(3, y + 5 + j * 6.4), [0.2, 1.1 - j * 0.1, 0.2]]),
                2,
                0.85,
            )
    w1 = np.clip(
        0.10 + 0.26 * sm(hz, SH, Y) + 0.035 * noise2(WH, WW, 70, 8) - 0.40 * np.exp(-(((X - sun[0]) / (50 + 0.42 * (Y - hz))) ** 2)), 0, 1
    ) * (Y > hz + 1)
    w1 = np.maximum(w1, vm * np.clip(small(v['T']) * 0.8 - 0.1, 0, 1))
    v['ink'].L += wt.L
    # boats
    S = Set()
    S.org = set()
    M = rot(-0.98, (2.85, 0.02, 1.15))
    boat(S, M, seed=2)
    g = lambda x, y, z: tuple(tf(M, (x, y, z)))
    S.people('net', yaw=-0.98 + 2.5, at=g(0.05, 0.42, -0.35))
    S.people('sq_fish', yaw=-0.98 - 0.6, at=g(-0.1, 0.36, 2.1))
    heap(S, M @ rot(0, (0.05, 0.30, -1.9)), 0.72, 0.62, 2)
    n_ = json.load(open(RAW + 'net.json'))['who'][0]['S']
    at = g(0.05, 0.42, -0.35)
    h1, h2 = tf(rot(-0.98 + 2.5, at), n_[:3]), tf(rot(-0.98 + 2.5, at), n_[4:7])
    e = np.array(g(-1.9, -0.15, -1.4))
    S.line([h2, h1, (h1 + e) / 2 + (0, -0.16, 0), e], 1.5)
    a = paint(
        S,
        cam,
        key=key,
        fill=(0.5, 0.5, 0.75),
        fs=0.40,
        c=(2.8, 1, 1),
        R=5.2,
        amb=0.16,
        ks=1.0,
        sky=14,
        o=dict(w0=2.4, w1=1.15, det=1.2, wl=1.4, over=0.0, t0=0.42, t1=0.66, s=(6.4, 2.7), w=(0.6, 1.6), ln=(8, 60), zref=8.0),
    )
    by = cam.pr([g(0, 0, 0)])[0][0]
    ref = a['ink']
    for k in range(75):
        p, _ = cam.pr([g(R.uniform(-1.0, 1.0), 0.0, R.uniform(-4.0, 4.3))])
        x, y = p[0]
        y += R.uniform(4, 60)
        l = R.uniform(10, 46)
        t = np.linspace(-1, 1, 5)
        ref.add(
            np.column_stack([x + t * l, y + np.sin(t * 2 + k) * 1.2, np.maximum(0.15, 1.5 * (1 - t * t) * R.uniform(0.5, 1.2))]), 2, 0.85
        )
    S2 = Set()
    S2.org = set()
    for x, z, yw, sd, L_ in ((-4.6, -9.0, 1.25, 5, 7.8), (-10.5, -24, 0.9, 6, 8.5), (5.5, -30, -1.3, 7, 8.5), (14.5, -22, 1.5, 8, 8)):
        M2 = rot(yw, (x, 0.02, z))
        boat(S2, M2, L=L_, seed=sd, tone=0.5)
        S2.people('pole' if sd in (5, 8) else 'net', yaw=yw + (0.3 if sd == 5 else 2), at=tuple(tf(M2, (0, 0.4, -1.2))))
        heap(S2, M2 @ rot(0, (0, 0.3, 1.0)), 0.6, 0.5, sd)
    pl = json.load(open(RAW + 'pole.json'))['who'][0]['S']
    M2 = rot(1.25, (-4.6, 0.02, -9.0))
    q = tuple(tf(M2, (0, 0.4, -1.2)))
    c1, c2 = tf(rot(1.55, q), pl[:3]), tf(rot(1.55, q), pl[4:7])
    d_ = (c1 - c2) / np.linalg.norm(c1 - c2)
    S2.thing()
    S2.org.add(S2.cur)
    S2.tube([c1 + d_ * 1.1, c2 - d_ * 2.4], 0.028, 6, tone=0.3)
    b = paint(
        S2,
        cam,
        key=key,
        fill=(0.5, 0.5, 0.75),
        fs=0.35,
        c=(0, 1, -16),
        R=20,
        amb=0.14,
        ks=0.9,
        sky=0,
        res=2400,
        o=dict(w0=1.7, w1=0.85, det=0.8, wl=1.0, over=0.0, t0=0.40, t1=0.7, s=(5.0, 2.4), w=(0.5, 1.25), ln=(6, 46), zref=20.0, dep=0.45),
    )
    for x, z in ((-4.6, -9), (-10.5, -24), (5.5, -30), (14.5, -22)):
        for k in range(9):
            p, _ = cam.pr([(x + R.uniform(-3.2, 3.2), 0, z)])
            y = p[0][1] + R.uniform(3, 420 / (10 - z))
            l = R.uniform(90, 260) / (10 - z) * 2.2
            t = np.linspace(-1, 1, 4)
            b['ink'].add(np.column_stack([p[0][0] + t * l, y + 0 * t, np.maximum(0.14, 14 / (10 - z) * (1 - t * t))]), 2, 0.85)
    dk_ = lambda P, k=1.15, c=0.38: np.clip(small(P['T']) * k - c, 0, 1) * 0.92
    return [
        Layer('sky', 0.0, sk, w0),
        Layer('train', 0.07, tr['ink'], dk_(tr, 0.9, 0.30), tr['mask']),
        Layer('bridge', 0.08, v['ink'], w1, vm),
        Layer('boats', 0.22, b['ink'], dk_(b), b['mask']),
        Layer('boat', 0.62, a['ink'], dk_(a), a['mask']),
    ]
