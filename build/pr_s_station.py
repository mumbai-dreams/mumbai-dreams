"""A great station lets out its people. One of them has just seen the city for the first time"""

from pr_build import *


def arch(S, x, y, z, w, h, dark=0.08, lw=1.0, mull=0, ring=True):
    """an opening with a round head: dark inside, a ring of stone round it"""
    r = w / 2
    a = np.linspace(np.pi, 0, 13)
    top = [(x + r * math.cos(q), y + h - r + r * math.sin(q), z) for q in a]
    p = [(x - r, y, z)] + top + [(x + r, y, z)]
    S.thing()
    m = (x, y + h * 0.5, z)
    S.add([[m, p[i], p[(i + 1) % len(p)]] for i in range(len(p))], tone=dark, obj=S.cur, hd=(0, 1, 0))
    S.line(p, lw)
    if ring:
        S.line([(x + (r + 0.22) * math.cos(q), y + h - r + (r + 0.22) * math.sin(q), z) for q in a], lw * 0.6)
    for i in range(1, mull + 1):
        q = x - r + w * i / (mull + 1)
        S.line([(q, y, z + 0.02), (q, y + h - r + math.sqrt(max(0, r * r - (q - x) ** 2)), z + 0.02)], lw * 0.5)


def turret(S, x, z, y0, y1, r, cap=3.4, lw=1.0):
    S.thing()
    S.org.add(S.cur)
    S.lathe((x, 0, z), [(r, y0), (r, y1 - 0.4), (r * 1.18, y1 - 0.2), (r * 1.18, y1)], 14, tone=0.88, hd=(0, 1, 0))
    S.thing()
    S.org.add(S.cur)
    S.lathe(
        (x, 0, z),
        [
            (r * 1.1, y1),
            (r * 0.95, y1 + cap * 0.28),
            (r * 0.55, y1 + cap * 0.62),
            (r * 0.16, y1 + cap * 0.82),
            (r * 0.10, y1 + cap),
            (0.01, y1 + cap * 1.3),
        ],
        14,
        tone=0.62,
    )
    for q in np.linspace(-1.2, 1.2, 4):
        S.line(
            [(x + r * math.sin(q), y1 - 2.3, z + r * math.cos(q) + 0.02), (x + r * math.sin(q), y1 - 0.8, z + r * math.cos(q) + 0.02)],
            lw * 1.6,
        )


def make(K=1.5):
    S = Set()
    S.org = set()
    z = -14.0
    H1, H2, H3 = 5.6, 10.6, 14.6
    hw = 25.0

    def b(x0, x1, zf, h, t=0.93):
        S.thing()
        S.box(x0, 0, zf - 7, x1, h, zf, tone=t, w=1.2)

    b(-hw, -7.2, z, H3)
    b(7.2, hw, z, H3)
    b(-7.2, 7.2, z + 1.6, H3 + 3.0)
    b(-hw - 1, -hw + 5.4, z + 1.2, H3 + 1.6)
    b(hw - 5.4, hw + 1, z + 1.2, H3 + 1.6)

    def row(xs, zf, y, w, h, **k):
        [arch(S, x, y, zf + 0.03, w, h, **k) for x in xs]

    L1 = np.arange(-18.2, -7.6, 2.75)
    for X_ in (L1, -L1):
        row(X_, z, 0, 2.0, 4.5, lw=1.1, dark=0.03)
        row(X_, z, H1 + 0.7, 1.5, 3.5, mull=1, dark=0.12)
        row(X_, z, H2 + 0.5, 1.1, 2.6, mull=1, dark=0.15, ring=False)
    row((-4.4, 0, 4.4), z + 1.6, 0, 3.3, 5.4, lw=1.4, dark=0.02)
    row((-4.6, 4.6), z + 1.6, H1 + 1.0, 1.7, 3.8, mull=1)
    row((0,), z + 1.6, H1 + 1.0, 4.2, 5.6, mull=5, lw=1.3, dark=0.2)
    row((-4.6, 4.6), z + 1.6, H2 + 1.0, 1.4, 2.8, mull=1)
    for s in (-1, 1):
        row((s * (hw - 3.4), s * (hw - 0.9)), z + 1.2, 0, 1.7, 4.4)
        row((s * (hw - 2.2),), z + 1.2, H1 + 0.7, 2.6, 4.0, mull=3)
        row((s * (hw - 2.2),), z + 1.2, H2 + 0.7, 1.9, 3.0, mull=1)
    for y in (H1, H1 + 0.35, H2, H2 + 0.3, H3 - 0.3):
        [
            S.line([(x0, y, zf + 0.02), (x1, y, zf + 0.02)], 0.8)
            for x0, x1, zf in (
                (-hw + 5.4, -7.2, z),
                (7.2, hw - 5.4, z),
                (-7.2, 7.2, z + 1.6),
                (-hw - 1, -hw + 5.4, z + 1.2),
                (hw - 5.4, hw + 1, z + 1.2),
            )
        ]

    def gable(x, zf, w, y, h):
        S.thing()
        S.add([[(x - w, y, zf), (x + w, y, zf), (x, y + h, zf)]], tone=0.93, obj=S.cur, hd=(0, 1, 0))
        S.line([(x - w, y, zf + 0.02), (x, y + h, zf + 0.02), (x + w, y, zf + 0.02)], 1.3)
        a = np.linspace(0, 6.3, 25)
        S.line([(x + w * 0.24 * math.cos(q), y + h * 0.36 + w * 0.24 * math.sin(q), zf + 0.03) for q in a], 0.9)

    gable(0, z + 1.6, 5.2, H3 + 3.0, 5.4)
    [gable(s * 13.0, z, 3.0, H3, 3.6) for s in (-1, 1)]
    [gable(s * (hw - 2.2), z + 1.2, 3.0, H3 + 1.6, 4.0) for s in (-1, 1)]
    a = np.linspace(0, 6.3, 33)
    cy = H3 + 1.35
    S.thing()
    S.poly([(1.25 * math.cos(q), cy + 1.25 * math.sin(q), z + 1.66) for q in a[:-1]], tone=1.0, w=1.4)
    S.line([(0, cy, z + 1.7), (0.35, cy + 0.85, z + 1.7)], 1.6)
    S.line([(0, cy, z + 1.7), (0.62, cy - 0.1, z + 1.7)], 1.6)
    S.thing()
    S.org.add(S.cur)
    S.lathe((0, H3 + 3, z - 4.4), [(4.6, 0), (4.6, 3.4), (4.95, 3.7), (4.9, 4.2)], 24, tone=0.9, hd=(0, 1, 0))
    S.thing()
    S.org.add(S.cur)
    S.lathe(
        (0, H3 + 7.2, z - 4.4),
        [
            (4.75, 0),
            (4.6, 1.6),
            (4.0, 3.6),
            (3.0, 5.4),
            (1.6, 6.9),
            (0.7, 7.5),
            (0.62, 9.0),
            (0.8, 9.2),
            (0.5, 9.9),
            (0.12, 10.6),
            (0.05, 13.0),
        ],
        28,
        tone=0.72,
    )
    for q in np.linspace(-1.45, 1.45, 11):
        S.line(
            [
                (r_ * math.sin(q), H3 + 7.2 + y_, z - 4.4 + r_ * math.cos(q) + 0.03)
                for r_, y_ in ((4.76, 0), (4.62, 1.6), (4.02, 3.6), (3.02, 5.4), (1.62, 6.9), (0.72, 7.5))
            ],
            0.7,
        )
        S.line(
            [
                (4.62 * math.sin(q), H3 + 3.4, z - 4.4 + 4.62 * math.cos(q) + 0.02),
                (4.62 * math.sin(q), H3 + 6.2, z - 4.4 + 4.62 * math.cos(q) + 0.02),
            ],
            1.6,
        )
    for x, zf, y1, r in (
        (-7.2, z + 1.6, 21.5, 0.85),
        (7.2, z + 1.6, 21.5, 0.85),
        (-hw - 1, z + 1.2, 19.6, 0.75),
        (hw + 1, z + 1.2, 19.6, 0.75),
        (-hw + 5.4, z + 1.2, 19.0, 0.65),
        (hw - 5.4, z + 1.2, 19.0, 0.65),
    ):
        turret(S, x, zf, 0, y1, r)
    Rn = np.random.default_rng(6)  # courses of stone, here and there; quoins at the corners; teeth under the cornices
    for x0, x1, zf, h in (
        (-hw + 5.4, -7.2, z, H3),
        (7.2, hw - 5.4, z, H3),
        (-7.2, 7.2, z + 1.6, H3 + 3.0),
        (-hw - 1, -hw + 5.4, z + 1.2, H3 + 1.6),
        (hw - 5.4, hw + 1, z + 1.2, H3 + 1.6),
    ):
        for k in range(int((x1 - x0) * 7)):
            x, y = Rn.uniform(x0, x1 - 0.8), round(Rn.uniform(0.3, h - 0.3) / 0.42) * 0.42
            l = Rn.uniform(0.4, 1.5)
            S.line([(x, y, zf + 0.015), (min(x + l, x1), y, zf + 0.015)], 0.55)
            Rn.random() < 0.5 and S.line([(x, y, zf + 0.015), (x, y + 0.42, zf + 0.015)], 0.5)
        for y in np.arange(0.2, h, 0.84):
            S.line(
                [(x0 + 0.02, y, zf + 0.02), (x0 + 0.55, y, zf + 0.02), (x0 + 0.55, y + 0.42, zf + 0.02), (x0 + 0.02, y + 0.42, zf + 0.02)],
                0.7,
            )
            S.line(
                [(x1 - 0.02, y, zf + 0.02), (x1 - 0.55, y, zf + 0.02), (x1 - 0.55, y + 0.42, zf + 0.02), (x1 - 0.02, y + 0.42, zf + 0.02)],
                0.7,
            )
        for x in np.arange(x0 + 0.3, x1 - 0.2, 0.55):
            S.line([(x, h - 0.42, zf + 0.02), (x, h - 0.1, zf + 0.02)], 1.5)
    for x, zf, w_, y, h_ in (
        (0, z + 1.6, 5.2, H3 + 3.0, 5.4),
        (-13.0, z, 3.0, H3, 3.6),
        (13.0, z, 3.0, H3, 3.6),
        (-hw + 2.2, z + 1.2, 3.0, H3 + 1.6, 4.0),
        (hw - 2.2, z + 1.2, 3.0, H3 + 1.6, 4.0),
    ):  # carving round the rose windows, a crest on the slopes
        r = w_ * 0.24
        c = y + h_ * 0.36
        [
            S.line(
                [
                    (x + r * 0.3 * math.cos(q), c + r * 0.3 * math.sin(q), zf + 0.04),
                    (x + r * 0.95 * math.cos(q), c + r * 0.95 * math.sin(q), zf + 0.04),
                ],
                0.7,
            )
            for q in np.arange(0, 6.28, 0.524)
        ]
        S.line([(x + r * 1.28 * math.cos(q), c + r * 1.28 * math.sin(q), zf + 0.04) for q in np.linspace(0, 6.3, 25)], 0.6)
        [
            S.line([(x + s_ * w_ * (1 - f), y + h_ * f, zf), (x + s_ * w_ * (1 - f) + s_ * 0.12, y + h_ * f + 0.42, zf)], 1.4)
            for s_ in (-1, 1)
            for f in np.arange(0.08, 0.97, 0.11)
        ]
        S.line([(x - w_ * 0.86, y + 0.28, zf + 0.03), (x, y + h_ * 0.90, zf + 0.03), (x + w_ * 0.86, y + 0.28, zf + 0.03)], 0.6)
    S.thing()
    S.ground(-60, z, 60, 24, 0, tone=0.97, hd=(1, 0, 0))
    cam = Cam((-3.2, 2.5, 19.5), (-1.4, 6.4, z), 47, K=K, shift=(0, 44))
    a_ = paint(
        S,
        cam,
        key=(-0.62, 0.72, 0.50),
        c=(0, 8, -8),
        R=32,
        amb=0.20,
        ks=0.95,
        sky=12,
        res=2800,
        soft=1.0,
        o=dict(
            w0=1.5,
            w1=0.8,
            det=0,
            wl=1.05,
            over=2.0,
            wob=0.4,
            t0=0.46,
            t1=0.78,
            s=(6.0, 2.6),
            w=(0.42, 1.15),
            ln=(5, 46),
            dep=0.45,
            zref=33.0,
            eps=0.002,
        ),
    )
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    w0 = np.where(
        a_['mask'] > 0.5,
        np.clip(small(a_['T']) * 1.05 - 0.36, 0, 1) * 0.85,
        np.clip(0.16 * sm(500, 0, Y) + 0.07 * noise2(WH, WW, 80, 4), 0, 1),
    )
    gnd = cam.pr([[0, 0, z]])[0][0][1]
    w0 = np.where(Y > gnd + 40, w0 * 0.6 + 0.07 * sm(gnd, SH, Y), w0)
    M = Set()
    M.people('st_case', yaw=-0.28, at=(0, 0, 0))
    c2 = Cam((0.25, 1.35, 5.2), (0, 1.02, 0), 21.5, K=K, shift=(372, 32))
    m = paint(
        M,
        c2,
        key=(-0.62, 0.72, 0.50),
        c=(0, 1, 0),
        R=1.7,
        amb=0.22,
        ks=1.1,
        sky=16,
        o=dict(w0=2.9, w1=1.4, det=1.5, th=0.0052, t0=0.45, s=(6.6, 2.8), w=(0.65, 1.7), ln=(8, 56), zref=5.0),
    )
    KEEP.update(vp=dict(f=cam.f, cx=cam.cx, cy=cam.cy, e=cam.e.tolist(), R=cam.R.tolist()), gnd=float(gnd))
    return [
        Layer('front', 0.08, a_['ink'], w0),
        Layer('crowd', 0.2, Ink()),
        Layer('he', 0.75, m['ink'], np.clip(small(m['T']) * 1.15 - 0.42, 0, 1) * 0.92, m['mask']),
    ]


KEEP = {}
