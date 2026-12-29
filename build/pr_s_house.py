"""An old house, and what grows up round it"""

from pr_build import *


def tower(S, x, z, w, d, h, R, unfinished=0, fh=3.2):
    top = int(h / fh)
    h = top * fh
    S.thing()
    S.box(x - w / 2, 0, z - d, x + w / 2, h, z, tone=0.86, w=1.3, hd=(0, 1, 0))
    nb = max(3, int(w / 3.2))
    for f in range(top - unfinished):
        y = f * fh
        S.line([(x - w / 2, y, z + 0.02), (x + w / 2, y, z + 0.02)], 0.5)
        for b in range(nb):
            bw = w / nb
            x0 = x - w / 2 + b * bw
            S.thing()
            if (b + (f // 7)) % 3 == 2:
                S.quad(
                    (x0 + 0.25, y + 0.35, z + 0.04),
                    (x0 + bw - 0.25, y + 0.35, z + 0.04),
                    (x0 + bw - 0.25, y + 2.75, z + 0.04),
                    (x0 + 0.25, y + 2.75, z + 0.04),
                    tone=0.12,
                    hd=(0, 1, 0),
                    e='02',
                    w=0.6,
                )
            else:
                S.quad(
                    (x0 + 0.4, y + 1.0, z + 0.04),
                    (x0 + bw - 0.4, y + 1.0, z + 0.04),
                    (x0 + bw - 0.4, y + 2.5, z + 0.04),
                    (x0 + 0.4, y + 2.5, z + 0.04),
                    tone=0.25,
                    hd=(1, 0, 0),
                    e='0123' if f % 2 else '02',
                    w=0.5,
                )
    if unfinished:  # bare floors and columns, rods against the sky
        for f in range(top - unfinished, top):
            y = f * fh
            S.thing()
            S.quad(
                (x - w / 2 + 0.2, y + 0.3, z + 0.05),
                (x + w / 2 - 0.2, y + 0.3, z + 0.05),
                (x + w / 2 - 0.2, y + fh - 0.1, z + 0.05),
                (x - w / 2 + 0.2, y + fh - 0.1, z + 0.05),
                tone=0.06,
                hd=(1, 0, 0),
            )
            S.line([(x - w / 2, y + 0.3, z + 0.06), (x + w / 2, y + 0.3, z + 0.06)], 0.9)
            [S.line([(x - w / 2 + w * k / nb, y, z + 0.07), (x - w / 2 + w * k / nb, y + fh, z + 0.07)], 1.2) for k in range(nb + 1)]
        [
            S.line([(x - w / 2 + w * k / 16, h, z), (x - w / 2 + w * k / 16 + R.normal(0, 0.15), h + R.uniform(1.2, 2.6), z)], 0.6)
            for k in range(17)
        ]
        [
            S.line([(x - w / 2 - 0.9, y, z + 0.6), (x + w / 2 + 0.9, y, z + 0.6)], 0.5)
            for y in np.arange((top - unfinished - 3) * fh, h, 1.7)
        ]
        [
            S.line([(q, (top - unfinished - 3) * fh, z + 0.6), (q, h + 0.8, z + 0.6)], 0.5)
            for q in np.linspace(x - w / 2 - 0.9, x + w / 2 + 0.9, 9)
        ]


def lattice(ink, a, b, w, n, lw):
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    q = np.array([-d[1], d[0]]) / np.hypot(*d) * w / 2
    ink.add(np.column_stack([[a + q, b + q], [lw, lw]]), 1)
    ink.add(np.column_stack([[a - q, b - q], [lw, lw]]), 1)
    p = [a + d * i / n + q * (1 if i % 2 else -1) for i in range(n + 1)]
    ink.add(np.column_stack([p, np.full(n + 1, lw * 0.55)]), 1)


def make(K=1.5):
    R = np.random.default_rng(21)
    cam = Cam((0, 1.75, 21), (0, 7.2, 0), 46, K=K, shift=(0, 118))
    key = (-0.7, 0.75, 0.55)
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    o = dict(
        w0=1.4,
        w1=0.8,
        det=0,
        wl=1.0,
        over=2.5,
        wob=0.45,
        t0=0.44,
        t1=0.76,
        s=(7.6, 3.4),
        w=(0.45, 1.3),
        ln=(12, 110),
        sb=1.25,
        dep=0.4,
        zref=40.0,
        eps=0.002,
    )

    def tw(name, z, T, amb=0.18, ks=0.8, dark=0.0, off=0.36):
        S = Set()
        S.org = set()
        [tower(S, *q[:5], R, *(q[5:])) for q in T]
        c = [np.mean([q[0] for q in T]), 20, np.mean([q[1] for q in T])]
        p = paint(S, cam, key=key, c=c, R=50, amb=amb, ks=ks, sky=8, near=0.5, res=2000, o=o, dark=dark)
        return Layer(name, z, p['ink'], np.clip(small(p['T']) * 1.05 - off, 0, 1) * 0.9, p['mask'])

    far = tw(
        'far',
        0.06,
        [(-30, -52, 13, 10, 62), (-9, -60, 11, 10, 80, 5), (13, -56, 12, 10, 70), (33, -50, 13, 10, 58, 4)],
        amb=0.35,
        ks=0.75,
        off=0.44,
    )
    left = tw('left', 0.22, [(-20.5, -16, 12.5, 9, 58)], amb=0.14)
    right = tw('right', 0.24, [(20.0, -13, 12.0, 9, 64, 6)], amb=0.12, ks=0.62, dark=0.04)
    c1 = Ink()
    lattice(c1, (560, 640), (560, 118), 15, 26, 0.95)
    J_ = Ink()
    lattice(J_, (470, 112), (930, 112), 11, 30, 0.85)
    [J_.add(np.array([[560, 78, 0.5], [x_, 108, 0.35]]), 1) for x_ in (480, 700, 880)]
    J_.add(np.array([[560, 112, 1.1], [560, 76, 0.7]]), 1)
    fill(J_, [(466, 104), (492, 104), (492, 134), (466, 134)], 8, 0.95)
    J_.add(np.array([[820, 114, 0.35], [820, 318, 0.3]]), 1)
    J_.add(np.array([[806, 336, 0.8], [820, 318, 0.5], [834, 336, 0.8]]), 1)
    fill(J_, [(786, 336), (854, 336), (854, 343), (786, 343)], 8, 0.95)
    # the house: two floors, tiles, a balcony of old wood, a tree beside it
    H = Set()
    H.org = set()
    w, d, h = 7.4, 5.2, 5.7
    H.thing()
    H.box(-w / 2, 0, -d, w / 2, h, 0, tone=0.96, w=1.5, hd=(0, 1, 0))
    e = 0.75
    rh = 2.5
    A = [
        np.array(q, float)
        for q in ((-w / 2 - e, h - 0.25, e), (w / 2 + e, h - 0.25, e), (w / 2 - 1.2, h + rh, -d / 2), (-w / 2 + 1.2, h + rh, -d / 2))
    ]
    H.thing()
    H.quad(*A, tone=0.62, hd=(0, 1, -1), e='0123', w=1.7)
    q = (w / 2 + e, h - 0.25, -d - e)
    H.thing()
    H.add([[A[1], q, A[2]]], tone=0.5, obj=H.cur, hd=(0, 1, 0))
    H.line([A[1], q, A[2]], 1.4)
    for i in range(1, 9):
        t = i / 9
        p0, p1 = A[0] + (A[3] - A[0]) * t, A[1] + (A[2] - A[1]) * t
        n = 34
        H.line([p0 + (p1 - p0) * k / n + np.array([0, 0.035 * (k % 2), 0.02]) for k in range(n + 1)], 0.7)
    H.thing()
    H.box(-w / 2 - 0.1, 2.75, 0, w / 2 + 0.1, 2.92, 1.25, tone=0.85, w=1.3)
    for x_ in np.linspace(-w / 2, w / 2, 5):
        H.thing()
        H.box(x_ - 0.07, 2.92, 1.08, x_ + 0.07, h - 0.2, 1.2, tone=0.7, w=1.0)
        H.thing()
        H.box(x_ - 0.08, 0, 1.06, x_ + 0.08, 2.75, 1.22, tone=0.75, w=1.0)
    H.thing()
    H.box(-w / 2, 3.78, 1.09, w / 2, 3.88, 1.19, tone=0.8, w=1.0)
    [H.line([(x_, 2.95, 1.15), (x_, 3.8, 1.15)], 0.7) for x_ in np.linspace(-w / 2 + 0.15, w / 2 - 0.15, 42)]
    for x_, y, ww, hh, t in (
        (-2.5, 3.0, 0.95, 2.05, 0.08),
        (0, 3.0, 0.95, 2.05, 0.1),
        (2.5, 3.0, 0.95, 2.05, 0.4),
        (-2.6, 0.9, 1.0, 1.25, 0.12),
        (2.6, 0.9, 1.0, 1.25, 0.12),
        (0, 0.15, 1.25, 2.3, 0.04),
    ):
        H.thing()
        H.quad(
            (x_ - ww / 2, y, 0.03),
            (x_ + ww / 2, y, 0.03),
            (x_ + ww / 2, y + hh, 0.03),
            (x_ - ww / 2, y + hh, 0.03),
            tone=t,
            hd=(0, 1, 0),
            e='0123',
            w=1.1,
        )
    H.thing()
    H.box(-1.1, 0, 0.0, 1.1, 0.16, 1.9, tone=0.9, w=1.0)
    H.thing()
    H.org.add(H.cur)
    H.tube([(-5.7, 0, 0.4), (-5.6, 1.6, 0.3), (-5.9, 3.2, 0.2), (-5.5, 4.6, 0.1)], 0.26, 8, tone=0.35, r1=0.12)
    for q in ([(-5.7, 2.6, 0.25), (-6.8, 4.2, 0.3), (-7.4, 5.2, 0.2)], [(-5.85, 3.0, 0.2), (-4.9, 4.4, 0.2), (-4.5, 5.6, 0.2)]):
        H.thing()
        H.org.add(H.cur)
        H.tube(q, 0.10, 6, tone=0.35, r1=0.04)
    for x_, y, r in ((-6.6, 5.6, 1.25), (-5.4, 6.5, 1.35), (-4.5, 5.7, 1.0), (-7.3, 5.0, 0.8), (-5.8, 5.2, 1.0)):
        H.thing()
        H.org.add(H.cur)
        th = np.linspace(-np.pi / 2, np.pi / 2, 9)
        H.lathe(
            (x_, y, 0.2),
            [(max(0.01, r * math.cos(q) * (1 + 0.12 * math.sin(q * 9 + x_))), r * 0.82 * math.sin(q)) for q in th],
            13,
            tone=0.42,
        )
    for n, at, yw in (('ho_man', (1.05, 0, 3.3), 2.9), ('ho_woman', (2.0, 0, 3.0), 3.3), ('ho_aaji', (0.25, 0, 3.0), 3.0)):
        H.people(n, yaw=yw, at=at)
    H.thing()
    H.ground(-40, -6, 40, 20, 0, tone=0.97, hd=(1, 0, 0))
    h_ = paint(
        H,
        cam,
        key=key,
        c=(-1, 3, 0),
        R=11,
        amb=0.22,
        ks=1.05,
        sky=14,
        res=2400,
        o=dict(o, w0=2.0, w1=1.0, det=1.1, wl=1.25, dep=0.5, zref=20.0, t0=0.44, s=(6.0, 2.6), w=(0.5, 1.4)),
        near=0.3,
    )
    p = h_['B']['pos']
    hm = small(h_['full'](np.where((p[:, 1] > 0.02) | (p[:, 2] > -1.2), 1.0, 0.0)))
    w0 = np.clip(0.14 * sm(700, 0, Y) + 0.05 * noise2(WH, WW, 90, 4), 0, 1)
    sk = Ink()
    HW = (h_['B']['H'], h_['B']['W'])
    hatching(
        h_['B'],
        sk,
        cv2.resize(np.clip(0.5 * sm(420, -80, Y) + 0.12 * noise2(WH, WW, 90, 9), 0, 1).astype(np.float32), HW[::-1]),
        np.full(HW, -0.12, np.float32),
        None,
        t0=0.30,
        s=(12, 7),
        w=(0.35, 0.7),
        ln=(40, 240),
        seed=8,
    )
    bq = np.array([[1092.0, 572.0], [1556.0, 546.0], [1556.0, 812.0], [1092.0, 800.0]])
    bd = Ink()
    [brush(bd, [bq[i], bq[(i + 1) % 4]], w_, cl=0, seed=i, wob=0.5, taper=(0.01, 0.01), n=24) for i, w_ in enumerate((3.4, 2.8, 4.2, 2.6))]
    iq = bq + [[9, 9], [-9, 9], [-9, -9], [9, -9]]
    brush(bd, np.vstack([iq, iq[:1]]), 1.2, cl=1, wob=0.3, taper=(0.01, 0.01), n=60)
    pc = Cam((-0.75, 1.53, 4.9), (0, 1.47, 0), 34.0, K=K, shift=(1186 - 800, 704 - 500))
    Pm = Set()
    Pm.people('dv_smile', yaw=-0.05)
    pp = paint(
        Pm,
        pc,
        key=(-0.6, 0.6, 0.6),
        c=(0, 1.3, 0),
        R=1.2,
        amb=0.34,
        ks=0.95,
        sky=12,
        o=dict(w0=2.0, w1=1.0, det=1.5, th=0.0048, t0=0.50, s=(5.0, 2.4), w=(0.5, 1.3), ln=(6, 36), zref=4.8),
    )
    fr = np.zeros((WH, WW), np.uint8)
    cv2.fillPoly(fr, [(np.array([[1101, 581], [1276, 571], [1276, 803], [1101, 791]]) / 2).astype(np.int32)], 1)
    big = cv2.resize(fr, (pp['B']['W'], pp['B']['H'])) > 0.5
    for q in clip_ink(pp['ink'], big, K).L:
        bd.L.append(q)
    pm = np.zeros((WH, WW), np.uint8)
    cv2.fillPoly(pm, [(bq / 2).astype(np.int32)], 1)
    for x_ in (1150, 1500):
        cv2.rectangle(pm, (x_ // 2 - 3, 400), (x_ // 2 + 4, 500), 1, -1)
        [brush(bd, [(x_ + d_, 806), (x_ + d_ * 1.1, 1004)], 2.2, cl=0, seed=x_ + d_, wob=0.4, taper=(0.01, 0.01), n=20) for d_ in (-6, 7)]
        [bd.add([[x_ - 4 + k_, 812 + k_ * 14, 0.5], [x_ + 1 + k_ * 0.5, 830 + k_ * 14, 0.3]], 2) for k_ in range(0, 9)]
    bw = (
        np.where(cv2.resize(pp['mask'], (WW, WH)) * fr > 0.5, np.clip(small(pp['T']) * 1.1 - 0.40, 0, 1) * 0.85, 0)
        + pm * (np.arange(WH)[:, None] > 402) * 0.35
        + fr * (pp['mask'] < 0.5) * 0.16
    )
    KEEP.update(sign=[[1288, 584], [1538, 570], [1288, 788], [1538, 794]])
    KEEP.update(pivot=cam.pr([(0, 0, 1.2)])[0][0].tolist(), jib=[560, 112])
    return [
        Layer('sky', 0.0, sk, w0),
        far,
        Layer('mast', 0.1, c1),
        Layer('jib', 0.1, J_),
        left,
        right,
        Layer('board', 0.34, bd, np.clip(bw, 0, 0.9), pm.astype(np.float32)),
        Layer('house', 0.5, h_['ink'], np.clip(small(h_['T']) * 1.1 - 0.40, 0, 1) * 0.9, hm),
    ]


KEEP = {}
