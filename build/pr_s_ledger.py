"""Rain on the open ledger. It washes away everything round it, not the names"""

from pr_build import *


def make(K=1.5):
    R = np.random.default_rng(6)
    cam = Cam((0.03, 0.92, 0.42), (0, 0, 0.015), 34, K=K, shift=(0, -34))
    S = Set()
    S.org = set()
    M = rot(0.10, (0, 0.028, 0))
    S.thing().box(-0.245, -0.018, -0.178, 0.245, 0.0, 0.178, tone=0.35, w=2.2, M=M)
    book(S, M, w=0.225, h=0.325, lw=1.0, seed=5, rise=0.022)
    a = paint(
        S,
        cam,
        key=(-0.5, 0.8, -0.3),
        c=(0, 0, 0),
        R=0.5,
        amb=0.35,
        ks=0.95,
        sky=10,
        o=dict(wl=2.0, over=2.0, t0=0.42, s=(7, 3), w=(0.6, 1.5)),
        near=0.05,
    )
    # stones of the pavement, and what the day has left on them: footprints, a kite, a chalk line, spilt tea
    G_ = Set()
    G_.thing()
    G_.quad((-2, 0, -2), (2, 0, -2), (2, 0, 2), (-2, 0, 2), tone=0.96, hd=(1, 0, 0.15))
    z = -1.0
    while z < 0.9:
        x = -1.3 - R.uniform(0, 0.2)
        G_.line([(x_, 0.001, z + 0.008 * math.sin(x_ * 9 + z * 5)) for x_ in np.linspace(-1.4, 1.4, 30)], 1.2)
        while x < 1.3:
            G_.line([(x, 0.001, z + 0.005), (x + R.normal(0, 0.012), 0.001, z + 0.20)], 1.1)
            x += R.uniform(0.20, 0.36)
        z += 0.21
    b = paint(G_, cam, key=(-0.5, 0.8, -0.3), c=(0, 0, 0), R=1.2, amb=0.6, ks=0.5, sky=0, o=dict(wl=1.5, over=0, t0=0.6), near=0.05)
    D_ = Ink()

    def foot(x, y, a, k, left):
        c, s = math.cos(a), math.sin(a)
        f = lambda p: np.array([[x + (px * c - py * s) * k, y + (px * s + py * c) * k] for px, py in p])
        m = -1 if left else 1
        u = np.linspace(0, 2 * np.pi, 18)[:-1]
        fill(D_, f(np.column_stack([m * (np.cos(u) * 20 + 2 * np.sin(u)), np.sin(u) * 26 - 26])), 8, 0.55)
        fill(D_, f(np.column_stack([np.cos(u) * 14, np.sin(u) * 17 + 34])), 8, 0.55)
        [
            fill(
                D_,
                f(np.column_stack([m * (-17 + i * 8.5) + np.cos(u) * (6.2 - i * 0.7), np.sin(u) * (7 - i * 0.8) - 62 + i * i * 1.3])),
                8,
                0.55,
            )
            for i in range(5)
        ]

    for i in range(6):
        foot(1120 + 62 * i + (18 if i % 2 else -18), 980 - 150 * i + (0), 0.42, 1.15, i % 2)
    for i in range(5):
        foot(60 + 40 * i + (20 if i % 2 else -20), 90 + 165 * i, 2.75, 1.0, i % 2)
    for p in ([(150, 830), (340, 700), (520, 760), (330, 900), (150, 830)], [(150, 830), (520, 760)], [(340, 700), (330, 900)]):
        brush(D_, p, 3.2, seed=len(p))  # a kite that came down
    t = np.linspace(0, 1, 30)
    brush(D_, np.column_stack([330 - 190 * t + 26 * np.sin(t * 16), 900 + 120 * t]), 2.2, seed=9)
    u = np.linspace(0, 6.4, 40)
    brush(D_, np.column_stack([1330 + 44 * np.cos(u), 700 + 38 * np.sin(u)]), 5, seed=3, taper=(0.02, 0.3))
    brush(D_, np.column_stack([1385 + 40 * np.cos(u), 745 + 35 * np.sin(u)]), 3.4, seed=4, taper=(0.02, 0.4))
    for i in range(130):
        x, y = R.uniform(0, SW), R.uniform(0, SH)
        r = R.uniform(0.8, 3.2) ** 1.2
        dab(D_, x, y, r, 4, 0.9, dx=R.normal(0, 1.5), dy=R.normal(0, 1.5))
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    w0 = np.clip(0.12 + 0.10 * noise2(WH, WW, 70, 3) + 0.05 * noise2(WH, WW, 26, 4), 0.0, 0.5)
    sh = cv2.warpAffine(a['mask'], np.float32([[1.02, 0, 6], [0, 1.02, 8]]), (WW, WH))
    w0 = np.clip(w0 + 0.42 * G(sh, 2.0), 0, 1)
    w1 = np.clip(
        0.5 * np.exp(-((((xx * 2 - 1390) / 150) ** 2 + ((yy * 2 - 770) / 90) ** 2) ** 2)) + 0.22 * sm(0.3, 1.6, noise2(WH, WW, 60, 9)), 0, 1
    )
    X_ = Ink()
    zc = -0.325 / 2 + 0.045 + 4 * 0.0215 - 0.002
    q, _ = cam.pr(tf(M, [[x_, 0.026, zc + 0.0035 * math.sin(x_ * 60)] for x_ in np.linspace(-0.212, -0.018, 14)]))
    brush(X_, q, 11, seed=6, wob=1.2, taper=(0.04, 0.22), n=26)
    brush(X_, q[::-1] + [3, 7], 5.5, seed=8, wob=1.6, taper=(0.1, 0.3), n=22)
    return [
        Layer('stones', 0.05, b['ink'], w0),
        Layer('dust', 0.08, D_, w1),
        Layer('book', 0.25, a['ink'], np.clip(small(a['T']) - 0.30, 0, 1) * 0.8, a['mask']),
        Layer('cross', 0.25, X_),
    ]


def dab(ink, x, y, r, cl=5, d=1.0, o=0.0, dx=0.35, dy=0.0):
    ink.add([[x - dx, y - dy, r], [x + dx, y + dy, r]], cl, d, o)
