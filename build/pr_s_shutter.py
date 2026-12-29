"""His father's garage: the shutter is down, a notice is on it, an old man keeps watch, the old cab waits. The only colour of the whole story is its roof"""

from pr_cab import *


def make(K=1.5):
    R = np.random.default_rng(22)
    cam = Cam((0, 1.45, 8.2), (0, 1.45, 0), 36.5, K=K, shift=(0, 74))
    H, W = cam.H, cam.W
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    key = (0.45, 0.80, 0.60)
    # ---- the front of the house
    S = Set()
    S.org = set()
    sx0, sx1, sh = -1.45, 2.05, 2.62
    q = lambda x0, y0, x1, y1, z=0.0, **k: S.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), **k)
    S.thing()
    q(-9, 0, sx0, 6, tone=0.90, hd=(0, 1, 0), reg=8000)
    q(sx1, 0, 9, 6, tone=0.90, hd=(0, 1, 0), reg=8000)
    q(sx0, sh, sx1, 6, tone=0.90, hd=(0, 1, 0), reg=8000)
    S.thing()
    q(sx0, 0, sx1, sh, z=-0.09, tone=0.70, hd=(1, 0, 0), reg=8001)
    S.line([(sx0, 0, 0), (sx0, sh, 0), (sx1, sh, 0), (sx1, 0, 0)], 2.0)
    S.line([(sx0 - 0.10, 0, 0), (sx0 - 0.10, sh + 0.10, 0), (sx1 + 0.10, sh + 0.10, 0), (sx1 + 0.10, 0, 0)], 1.0)
    for y in np.arange(0.16, sh, 0.088):
        S.line([(sx0, y, -0.085), (sx1, y, -0.085)], 1.0 if R.random() < 0.3 else 0.65)
        S.line([(sx0, y + 0.022, -0.085), (sx1, y + 0.022, -0.085)], 0.3)
    S.thing()
    S.box(sx0, 0, -0.10, sx1, 0.13, -0.03, tone=0.45, w=1.4)
    [(S.thing(), S.box(x_ - 0.07, 0.16, -0.08, x_ + 0.07, 0.27, -0.02, tone=0.3, w=1.2)) for x_ in (sx0 + 0.35, sx1 - 0.35)]
    S.thing()
    S.box(0.24, 0.10, -0.03, 0.36, 0.24, 0.03, tone=0.35, w=1.5)
    S.thing()
    S.box(-2.05, 2.86, 0, 2.70, 3.52, 0.10, tone=1.0, w=2.0, top=0.6)
    S.line([(-1.99, 2.92, 0.11), (2.64, 2.92, 0.11), (2.64, 3.46, 0.11), (-1.99, 3.46, 0.11), (-1.99, 2.92, 0.11)], 0.8)
    S.thing()
    S.quad((-2.5, 3.98, 0), (3.15, 3.98, 0), (3.15, 3.74, 1.05), (-2.5, 3.74, 1.05), tone=0.55, hd=(0, 0, 1), e='0123', w=1.5)
    [S.line([(x_, 3.98, 0.0), (x_, 3.74, 1.05)], 0.8) for x_ in np.arange(-2.3, 3.1, 0.19)]
    S.thing()
    S.quad((-2.5, 3.74, 1.05), (3.15, 3.74, 1.05), (3.15, 3.60, 1.05), (-2.5, 3.60, 1.05), tone=0.6, hd=(1, 0, 0), e='02', w=1.0)
    S.thing()
    S.org.add(S.cur)
    S.tube([(0.32, 3.72, 0.55), (0.32, 3.62, 0.62), (0.32, 3.60, 0.74)], 0.018, 6, tone=0.2)
    S.thing()
    S.org.add(S.cur)
    S.lathe((0.32, 3.50, 0.78), [(0.02, 0.12), (0.05, 0.10), (0.16, 0.0), (0.17, -0.01), (0.001, 0.02)], 14, tone=0.2)
    lampy = np.array([0.32, 3.46, 0.80])
    for x0, y0, w_, h_ in ((2.62, 1.15, 0.36, 0.52), (3.05, 1.05, 0.30, 0.44), (-1.98, 1.60, 0.28, 0.36)):
        S.thing()
        S.box(x0, y0, 0, x0 + w_, y0 + h_, 0.10, tone=0.55, w=1.2)
        S.line([(x0 + w_ / 2, y0 + h_, 0.05), (x0 + w_ / 2 + R.normal(0, 0.05), 6, 0.02)], 0.9)
    for x0, y0, w_, h_, a_ in (
        (2.55, 1.86, 0.42, 0.58, 0.03),
        (3.02, 1.70, 0.38, 0.5, -0.05),
        (3.46, 1.85, 0.4, 0.55, 0.02),
        (-2.45, 1.75, 0.36, 0.5, -0.03),
        (3.60, 1.1, 0.36, 0.5, 0.06),
    ):
        S.thing()
        c, s_ = math.cos(a_), math.sin(a_)
        r = lambda u, v: (x0 + u * c - v * s_, y0 + u * s_ + v * c, 0.012)
        S.quad(r(0, 0), r(w_, 0), r(w_, h_), r(0, h_), tone=R.uniform(0.62, 0.95), hd=(1, 0, 0), e='0123', w=0.9)
        [S.line([r(0.05, h_ * k), r(w_ * R.uniform(0.6, 0.9), h_ * k)], 0.6) for k in (0.2, 0.32, 0.44)]
    for k in range(26):
        x, y = (R.uniform(-4.5, sx0 - 0.2) if R.random() < 0.4 else R.uniform(sx1 + 0.2, 5.0)), R.uniform(1.0, 4.4)
        l = R.uniform(0.3, 1.1)
        a_ = R.normal(0, 0.10)
        S.line([(x + a_ * i / 9 + 0.010 * math.sin(i * 1.9 + k), y - l * i / 9, 0.008) for i in range(10)], 0.5)  # cracks, water marks
    for x_, r_, a_ in ((3.25, 0.33, 0.18), (3.62, 0.33, 0.30)):
        S.thing()
        S.org.add(S.cur)
        a = np.linspace(0, 2 * np.pi, 27)
        S.tube(
            [
                (
                    x_ + 0.10 * math.sin(a_) + (r_ - 0.09) * math.cos(b),
                    r_ + (r_ - 0.09) * math.sin(b) * math.cos(a_),
                    0.28 + a_ * 0.3 - (r_ - 0.09) * math.sin(b) * math.sin(a_) * 0.6,
                )
                for b in a
            ],
            0.09,
            9,
            tone=0.10,
            caps=False,
        )
    S.thing()
    S.ground(-14, 0, 14, 8, 0, tone=0.96, hd=(1, 0, 0))
    [S.line([(x_, 0.004, 0), (x_ * 0.55, 0.004, 7.0)], 0.5) for x_ in (-5, -2.4, 0.4, 3.1, 6)]
    S.line([(-9, 0.004, 1.75), (9, 0.004, 1.75)], 1.2)
    S.line([(-9, 0.004, 1.95), (9, 0.004, 1.95)], 0.8)

    def light(B, k, a, loc):
        v = lampy - B['pos']
        r = np.linalg.norm(v, axis=-1)
        q_ = np.maximum((B['N'] * v).sum(-1) / r, 0) / (1 + (r / 2.6) ** 2) ** 0.8 * (B['pos'][:, 1] < 3.70)
        return np.clip((0.14 * a + 0.30 * k + 1.55 * q_) * (0.40 + 0.60 * loc), 0, 1.2)

    P = paint(
        S,
        cam,
        key=key,
        c=(0, 2, 1),
        R=6,
        L=light,
        sky=10,
        res=2200,
        o=dict(
            w0=1.9,
            w1=0.95,
            det=0,
            wl=1.35,
            over=2.2,
            wob=0.45,
            t0=0.47,
            t1=0.80,
            s=(7.6, 3.2),
            w=(0.5, 1.4),
            ln=(12, 130),
            dep=0.45,
            zref=8.2,
            eps=0.003,
        ),
    )
    m0 = P['mask']
    say('wall', len(P['ink']))
    # ---- the notice, a paper of its own
    nq = np.array([[0.02, 1.18], [0.60, 1.20], [0.585, 1.985], [0.015, 1.96]])
    n2 = cam.pr(np.column_stack([nq, np.full(4, -0.06)]))[0]
    pi = Ink()
    n2 = n2[[3, 2, 1, 0]]
    fill(pi, n2, 7, 1.0)
    [
        brush(pi, [n2[i], n2[(i + 1) % 4]], w_, cl=0, seed=20 + i, wob=0.5, taper=(0.01, 0.01), n=16)
        for i, w_ in enumerate((2.2, 2.8, 3.0, 2.2))
    ]
    c_ = n2.mean(0)
    [brush(pi, [n2[i] + (c_ - n2[i]) * 0.02, n2[i] + (c_ - n2[i]) * 0.16 + [4, -3]], 1.1, cl=1, seed=30 + i) for i in range(4)]
    bx = lambda e: [
        (n2[0] + (c_ - n2[0]) * e).tolist(),
        (n2[1] + (c_ - n2[1]) * e).tolist(),
        (n2[3] + (c_ - n2[3]) * e).tolist(),
        (n2[2] + (c_ - n2[2]) * e).tolist(),
    ]
    # ---- the old cab at the kerb, dusty, its nose towards the shutter
    C_ = Set()
    C_.org = set()
    ids, gl, s, Wc = put_cab(C_, at=(-2.55, 0, 1.75), yaw=math.radians(63), steer=0.12)
    B = C_.draw(cam, near=0.3)
    full = lambda v_, z_=0.0: B['full'](np.asarray(v_, np.float32), z_).reshape(H, W)
    k = lamp(B, (0.62, 0.70, 0.28), (-2.5, 0.7, 1.7), 3.0, 1700)
    a = skylight(B, (-2.5, 0.7, 1.7), 3.0, n=14)
    L, yel = cab_light(B, ids, k, a, Wc, key=(0.62, 0.70, 0.28), amb=0.12, ks=0.72)
    ink = Ink()
    cab_lines(B, ink, ids, np.clip(k + 0.2 * a, 0, 1), w0=2.4, w1=1.2, zref=5.8)
    T = G(np.clip(full(1 - L), 0, 1), 1.0)
    T[B['Z'] > 1e8] = 0
    Nc = B['N'] @ cam.R.T.astype(np.float32)
    an = G(full(-0.35 + 0.9 * Nc[:, 0] - 0.3 * Nc[:, 1]), 2)
    rg = full(B['reg'], -1).astype(np.int32)
    hatching(B, ink, T, an, rg, t0=0.50, s=(5.8, 2.4), w=(0.55, 1.7), ln=(8, 90), seed=2)
    hatching(B, ink, T, an + 1.1, rg, t0=0.80, s=(5.0, 2.5), w=(0.6, 1.6), ln=(6, 46), seed=5, cl=3)
    cm = small((B['Z'] < 1e8).astype(np.float32))
    ym = small(full(yel))
    wc = np.clip(small(T) * 1.08 - 0.20, 0, 1) * 0.95 * (1 - ym * 0.8)
    say('cab', len(ink), 'yellow', float(ym.mean()))
    G_ = Set()
    G_.add(gl, tone=0.8, obj=1)
    Bg = G_.draw(cam, near=0.3)
    g = (Bg['Z'] < B['Z'] + 0.03) & (Bg['Z'] < 1e8)
    [ink.add(np.column_stack([z_, np.full(len(z_), 0.35)]), 1) for z_ in poly_of(g.astype(np.float32), 1.0, 260)[:7]]
    # ---- the old mechanic on his box
    O_ = Set()
    O_.org = set()
    at = (2.42, 0, 2.05)
    O_.people('om_sit', yaw=-0.62, at=at)
    M = rot(-0.62, at)
    O_.thing()
    O_.box(-0.24, 0, -0.22, 0.24, 0.44, 0.20, tone=0.5, w=1.6, M=M)
    O_.line(tf(M, [(-0.24, 0.22, 0.201), (0.24, 0.22, 0.201)]), 1.0)
    O_.line(tf(M, [(-0.06, 0.30, 0.202), (0.06, 0.30, 0.202)]), 2.0)
    o_ = paint(
        O_,
        cam,
        key=(-0.62, 0.70, 0.42),
        c=(2.6, 0.8, 2.0),
        R=1.3,
        amb=0.20,
        ks=1.08,
        sky=16,
        o=dict(w0=2.5, w1=1.25, det=1.5, th=0.005, t0=0.45, s=(6.2, 2.6), w=(0.6, 1.6), ln=(8, 52), wl=1.4, zref=6.1),
    )
    say('old man', len(o_['ink']))
    # ---- wet road: what stands on it stands in it upside down
    rd = Ink()
    tm = np.maximum(cm, o_['mask'])
    by = lambda x_, z_: cam.pr([(x_, 0, z_)])[0][0][1]
    y0 = by(0, 1.9)
    for y in np.arange(y0 - 40, SH + 6, 6.2):
        x = -10.0
        while x < SW:
            l = R.uniform(16, 74)
            fy = 2 * (y0 + 62) - y
            j, i = int(np.clip((fy - (y - y0) * 0.55) / 2, 0, WH - 1)), int(np.clip((x + l / 2) / 2, 0, WW - 1))
            u = np.linspace(-1, 1, 5)
            if tm[j, i] > 0.5 and R.random() < 0.62:
                rd.add(
                    np.column_stack(
                        [
                            x + l / 2 + u * l / 2,
                            y + np.sin(u * 2 + R.uniform(0, 6)) * 0.9,
                            np.maximum(0.15, (1 - u * u) * R.uniform(0.7, 1.7)),
                        ]
                    ),
                    2,
                    0.8,
                )
            elif R.random() < 0.10:
                rd.add(np.column_stack([x + l + u * l, y + 0 * u, np.maximum(0.13, 0.6 * (1 - u * u))]), 2, 0.7)
            x += l * R.uniform(0.7, 1.4)
    us = np.zeros((WH, WW), np.float32)
    c0 = cam.pr([tf(Wc, [x_, 0, z_]) for x_, z_ in ((-0.9, 2.2), (0.9, 2.2), (0.9, -2.2), (-0.9, -2.2))])[0]
    cv2.fillPoly(us, [(c0 / 2).astype(np.int32)], 1.0)
    c1 = cam.pr([tf(M, [x_, 0, z_]) for x_, z_ in ((-0.4, 0.6), (0.4, 0.6), (0.4, -0.3), (-0.4, -0.3))])[0]
    cv2.fillPoly(us, [(c1 / 2).astype(np.int32)], 0.8)
    T0 = small(P['T'])
    w0 = np.where(m0 > 0.5, np.clip(T0 * 1.05 - 0.30, 0, 1) * 0.88, 0.2)
    w0 = np.clip(w0 + 0.42 * G(us, 3.0) + 0.16 * sm(y0 + 40, SH, Y) + 0.035 * noise2(WH, WW, 50, 7), 0, 0.95)
    KEEP.update(shop=cam.pr([(-1.96, 3.42, 0.11), (2.61, 3.42, 0.11), (-1.96, 2.95, 0.11), (2.61, 2.95, 0.11)])[0].tolist(), note=bx(0.10))
    say('note', bx(0.1))
    P['ink'].L += rd.L
    ntm = np.zeros((WH, WW), np.uint8)
    cv2.fillPoly(ntm, [(n2 / 2 * 16).astype(np.int32)], 1, cv2.LINE_8, 4)
    return [
        Layer('shutter', 0.08, P['ink'], w0),
        Layer('paper', 0.09, pi, None, None),
        Layer('cab', 0.30, ink, wc, cm),
        Layer('yellow', 0.30, Ink(), ym * np.clip(0.74 + 0.26 * small(T), 0, 1), None, tint=YEL.tolist()),
        Layer('old', 0.42, o_['ink'], np.clip(small(o_['T']) * 1.15 - 0.42, 0, 1) * 0.92, o_['mask']),
    ]


KEEP = {}
