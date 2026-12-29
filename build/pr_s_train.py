"""The local train in the rain. Light behind him, the open door, and he leans out towards the city that he left five years ago"""

from pr_build import *
from pr_hero import Hero


def coach(S, x0, x1, doors, z=0.0, near=None):
    """the side of a carriage of the suburban line: grooves, barred windows, wide doors without leaves"""
    y0, y1, D0, D1, dw = 1.02, 3.62, 1.15, 3.20, 0.66
    cuts = sorted([(d - dw, d + dw) for d in doors])
    a = x0
    seg = []
    for l, r in cuts:
        seg.append((a, l))
        a = r
    seg.append((a, x1))
    wins = []
    for l, r in seg:
        if r - l < 0.2:
            continue
        S.thing()
        n = max(1, round((r - l) / 1.32))
        w = (r - l) / n
        xs = [l]
        for i in range(n):
            c = l + w * (i + 0.5)
            xs += [c - 0.43, c + 0.43]
            wins.append(c)
        xs.append(r)
        f = lambda a, b, u, v, t=0.62: S.quad((a, u, z), (b, u, z), (b, v, z), (a, v, z), tone=t, hd=(1, 0, 0), reg=7100)
        f(l, r, y0, 2.02)
        f(l, r, 2.90, y1)
        [f(p, q, 2.02, 2.90) for p, q in zip(xs[::2], xs[1::2])]
        [
            S.line([(l, y, z), (r, y, z)], w_)
            for y, w_ in ((y0, 1.5), (1.32, 0.5), (1.40, 0.5), (1.62, 0.8), (1.70, 0.8), (2.98, 0.6), (3.30, 0.5), (3.38, 0.5), (y1, 1.4))
        ]
    for d in doors:
        S.line(
            [
                (d - dw, y0, z),
                (d - dw, D1 - 0.12, z),
                (d - dw + 0.10, D1, z),
                (d + dw - 0.10, D1, z),
                (d + dw, D1 - 0.12, z),
                (d + dw, y0, z),
            ],
            1.7,
        )
        S.line([(d - dw - 0.06, y0, z), (d - dw - 0.06, D1 + 0.05, z), (d + dw + 0.06, D1 + 0.05, z), (d + dw + 0.06, y0, z)], 0.8)
        S.thing()
        S.quad((d - dw, D1, z), (d + dw, D1, z), (d + dw, y1, z), (d - dw, y1, z), tone=0.62, hd=(1, 0, 0), reg=7100)
        S.line([(d - dw, y1, z), (d + dw, y1, z)], 1.4)
        S.thing()
        S.box(d - dw, 0.90, z - 0.02, d + dw, 0.95, z + 0.20, tone=0.5, w=1.1)
        S.thing()
        S.quad((d - dw, 1.02, z), (d + dw, 1.02, z), (d + dw, D0, z), (d - dw, D0, z), tone=0.4, hd=(1, 0, 0), e='02', w=1.2)
    for c in wins:
        P = [(c - 0.43, 2.02, z), (c + 0.43, 2.02, z), (c + 0.43, 2.90, z), (c - 0.43, 2.90, z)]
        S.line(P + P[:1], 1.3)
        [S.line([(c - 0.43, y, z + 0.012), (c + 0.43, y, z + 0.012)], 1.1) for y in np.linspace(2.02, 2.90, 7)[1:-1]]
        S.line([(c - 0.46, 1.98, z + 0.03), (c + 0.46, 1.98, z + 0.03)], 0.9)
    S.thing()
    [
        S.quad(
            (x0, y1 + 0.0 + a_, z - b_),
            (x1, y1 + a_, z - b_),
            (x1, y1 + c_, z - d_),
            (x0, y1 + c_, z - d_),
            tone=0.45,
            hd=(1, 0, 0),
            reg=7300 + i,
        )
        for i, (a_, b_, c_, d_) in enumerate(((0, 0, 0.16, 0.12), (0.16, 0.12, 0.27, 0.42), (0.27, 0.42, 0.33, 1.2)))
    ]
    S.line([(x0, y1 + 0.16, z - 0.12), (x1, y1 + 0.16, z - 0.12)], 0.9)
    S.line([(x0, y1 + 0.33, z - 1.2), (x1, y1 + 0.33, z - 1.2)], 0.8)
    S.thing()
    S.quad((x0, 0.30, z - 0.25), (x1, 0.30, z - 0.25), (x1, y0, z - 0.25), (x0, y0, z - 0.25), tone=0.06, hd=(1, 0, 0), reg=7400)


def make(K=1.5):
    R = np.random.default_rng(14)
    eye = np.array([3.4, 2.42, 1.93])
    cam = Cam(eye, eye + np.array([-0.939, 0, -0.344]) * 10, 36.9, K=K, shift=(0, -62))
    H, W = cam.H, cam.W
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    hz = float(cam.cy)
    vp_ = np.array([cam.cx - cam.f * 0.344 / 0.939, hz])
    say('vanishing point', vp_)
    he = Hero('door', wind=(-0.13, -0.10), blow=(-0.060, 0.024, -0.034), op=1.06, seed=4)
    he.lean(0.13, 0.05)
    at = np.array([0.05, 1.15, 0.0])
    hand = tf(rot(math.radians(33), at), he.J[13] + (he.J[13] - he.J[12]) * 0.30)
    say('hand', hand)
    # ---- the carriage and the light in it
    S = Set()
    S.org = set()
    coach(S, -30.0, 3.0, [0.0, -6.6, -13.2, -19.8])
    zi = -2.75
    S.thing()
    S.quad((-30, 1.15, 0), (3, 1.15, 0), (3, 1.15, zi), (-30, 1.15, zi), tone=0.9, hd=(1, 0, 0), reg=7500)
    S.thing()
    S.quad((-30, 3.42, 0), (3, 3.42, 0), (3, 3.42, zi), (-30, 3.42, zi), tone=1.0, hd=(1, 0, 0), reg=7501)
    S.thing()
    S.quad((-30, 1.15, zi), (3, 1.15, zi), (3, 3.42, zi), (-30, 3.42, zi), tone=1.0, hd=(0, 1, 0), reg=7502)
    for d in (0.0, -6.6):
        S.line([(d - 0.66, 1.15, zi + 0.01), (d - 0.66, 3.15, zi + 0.01), (d + 0.66, 3.15, zi + 0.01), (d + 0.66, 1.15, zi + 0.01)], 1.2)
        S.thing()
        S.quad(
            (d - 0.66, 1.15, zi + 0.01),
            (d + 0.66, 1.15, zi + 0.01),
            (d + 0.66, 3.15, zi + 0.01),
            (d - 0.66, 3.15, zi + 0.01),
            tone=0.30,
            hd=(0, 1, 0),
        )
        S.line([(d, 1.15, zi + 0.3), (d, 3.42, zi + 0.3)], 2.0)
    for x_ in np.arange(-3.2, 2.6, 0.42):  # the row of handles
        for z_ in (-0.95, -1.8):
            S.line([(x_, 3.16, z_), (x_, 2.96, z_)], 0.8)
            a = np.linspace(0, 2 * np.pi, 11)
            S.line([(x_ + 0.055 * math.cos(q), 2.90 + 0.06 * math.sin(q), z_) for q in a], 1.4)
    for z_ in (-0.95, -1.8):
        S.line([(-8, 3.18, z_), (3, 3.18, z_)], 1.2)
    S.thing()
    S.org.add(S.cur)
    S.tube(
        [
            (-0.60, 1.96, 0.01),
            (hand[0] - 0.05, 1.99, hand[2] - 0.03),
            (hand[0], 2.06, hand[2]),
            (hand[0], 3.04, hand[2]),
            (hand[0] - 0.05, 3.11, hand[2] - 0.03),
            (-0.60, 3.14, 0.01),
        ],
        0.015,
        8,
        tone=0.9,
    )
    folk = [('six_pock', -0.95, -1.55, 2.6), ('of_tea', 0, 0, 0), ('gn_hips', 0.75, -2.05, 0.4), ('six_fold', -1.9, -0.75, 1.1)]
    for n, x_, z_, yw in folk:
        if n != 'of_tea':
            S.people(n, yaw=yw, at=(x_, 1.15, z_))
    for n, x_, yw in (('gn_hips', -6.75, 0.75), ('six_pock', -6.25, 1.2), ('six_fold', -13.1, 1.0)):
        S.people(n, yaw=yw, at=(x_, 1.15, -0.16))
    B = S.draw(cam, near=0.25)
    ins = B['pos'][:, 2] < -0.03
    ppl = B['cls'] > 0

    def light(B_, k, a, loc):
        d = np.linalg.norm(B['pos'] - np.array([0, 2.4, -1.2]), axis=1)
        inn = np.where(
            ppl,
            0.30 + 0.45 * loc * (0.5 + 0.5 * np.clip(-B['N'][:, 0] * 0.4 + B['N'][:, 1] * 0.5 + 0.4, 0, 1)),
            0.97 * loc + 0.03 - 0.10 * np.clip(-B['pos'][:, 0] / 6, 0, 1),
        )
        out = np.where(
            ppl,
            0.16 + 0.5 * loc * np.clip(B['N'][:, 1] * 0.5 + 0.5, 0, 1),
            0.30 + 0.20 * np.clip((B['pos'][:, 1] - 1.0) / 2.6, 0, 1) + 0.12 * np.exp(-(((B['pos'][:, 0]) / 1.4) ** 2)),
        ) * (0.35 + 0.75 * loc)
        return np.where(ins, inn, out)

    zr = 5.0
    P = paint(
        S,
        cam,
        key=None,
        c=(0, 2, 0),
        R=4,
        sky=0,
        L=light,
        cut=B,
        o=dict(
            w0=1.7,
            w1=0.85,
            det=0.7,
            eyes=0,
            wl=1.35,
            over=1.5,
            wob=0.4,
            t0=0.44,
            t1=0.78,
            s=(7.2, 3.0),
            w=(0.55, 1.5),
            ln=(14, 150),
            zref=zr,
            dep=0.6,
            eps=0.004,
            sb=1.35,
        ),
    )
    say('coach', len(P['ink']))
    # ---- he
    he.scene(yaw=math.radians(33), at=at)
    hp = he.paint(
        cam,
        (0.35, 0.75, 0.85),
        amb=0.20,
        ks=0.98,
        rim=((-0.55, 0.35, -0.75), 0.85),
        fill_=((-0.8, 0.2, 0.5), 0.14),
        o=dict(w0=2.9, w1=1.4, det=1.6, th=0.0048, s=(6.6, 2.7), w=(0.65, 1.7), ln=(8, 60)),
        wash=(1.16, 0.40),
    )
    own = hp['B']['Z']
    far_ = cv2.dilate((own > P['B']['Z'] + 0.02).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    vis = (own < 1e8) & ~far_
    say('seen of him', float(vis.sum() / max(1, (own < 1e8).sum())))
    ki = clip_ink(hp['ink'], cv2.dilate(vis.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0, K)
    shm = hp['B']['full']((hp['B']['obj'] == he.n1 + 40).astype(np.float32), 0.0).reshape(H, W)
    mi, si = split(ki, shm, K)
    mk = small(vis.astype(np.float32))
    q_ = cam.pr(he.W(np.array([he.J[7], he.J[11], he.J[2], he.J[0]])))[0]
    box_ = [float(q_[:, 0].min() - 150), float(q_[2, 1]), float(q_[:, 0].max() + 60), float(q_[3, 1] + 60)]
    head = cam.pr([he.W(he.head([0, 0.10, 0]))])[0][0]
    say('he', len(mi), len(si), 'head', head, box_)
    # ---- the city that slides by: towers with cranes, wet roofs, the big board
    fr = Ink()
    sil = np.zeros((WH, WW), np.float32)

    def tower(x, w, h, un=0, d=1.0):
        y1 = hz + 26
        y0 = y1 - h
        cv2.rectangle(sil, (int(x / 2), int(y0 / 2)), (int((x + w) / 2), int(y1 / 2)), d, -1)
        fr.add([[x, y1, 0.5], [x, y0, 0.6]], 1)
        fr.add([[x, y0, 0.5], [x + w, y0, 0.5]], 1)
        fr.add([[x + w, y0, 0.7], [x + w, y1, 0.5]], 1)
        n = max(2, int(h / 9))
        [fr.add([[x, y0 + h * i / n, 0.3], [x + w, y0 + h * i / n, 0.3]], 1) for i in range(1, n)]
        for i in range(n):
            for j in range(max(2, int(w / 8))):
                if i < un:
                    continue
                if R.random() < 0.34:
                    xx_ = x + 4 + j * 8
                    yq = y0 + h * (i + 0.5) / n
                    fr.add([[xx_, yq - 1.4, 1.0], [xx_, yq + 1.4, 1.0]], 5, R.uniform(0.6, 1.0))
        if un:
            [fr.add([[x + w * j / 4, y0, 0.7], [x + w * j / 4, y0 + h * un / n, 0.7]], 1) for j in range(1, 4)]
            [fr.add([[x + w * j / 6, y0, 0.4], [x + w * j / 6 + R.normal(0, 1), y0 - R.uniform(5, 11), 0.3]], 1) for j in range(7)]

    for x, w, h, u in (
        (-30, 44, 250, 5),
        (24, 34, 170, 0),
        (330, 40, 230, 6),
        (384, 30, 150, 0),
        (424, 46, 205, 0),
        (486, 30, 120, 3),
        (530, 44, 90, 0),
        (590, 36, 62, 0),
        (640, 50, 40, 0),
    ):
        tower(x, w, h, u)
    for x, y, a_, b_ in ((352, 208, 118, -50), (0, 188, 170, -60)):
        fr.add([[x, hz + 20, 0.9], [x, y - 14, 0.7]], 1)
        fr.add([[x + b_, y, 0.7], [x + a_, y, 0.5]], 1)
        fr.add([[x, y - 14, 0.4], [x + a_ * 0.8, y, 0.3]], 1)
        fr.add([[x, y - 14, 0.4], [x + b_, y, 0.3]], 1)
        fr.add([[x + a_ * 0.7, y, 0.3], [x + a_ * 0.7, y + 60, 0.3]], 1)
        [fr.add([[x + k, y, 0.3], [x + k + 5, y - 6, 0.3], [x + k + 10, y, 0.3]], 1) for k in range(int(b_), int(a_) - 10, 10)]
    bq = np.array([[70.0, 214.0], [306.0, 252.0], [306.0, 356.0], [70.0, 346.0]])
    fill(fr, bq, 7, 1.0)
    [brush(fr, [bq[i], bq[(i + 1) % 4]], w_, cl=0, seed=i, wob=0.3, taper=(0.01, 0.01), n=18) for i, w_ in enumerate((2.6, 2.0, 3.0, 2.6))]
    [fr.add([[x_, 346 + (x_ - 70) * 0.04, 1.1], [x_, hz + 30, 1.1]], 1) for x_ in (96, 104, 268, 276)]
    [fr.add([[x_, 214 + (x_ - 70) * 0.16 - 3, 1.0], [x_ + 5, 214 + (x_ - 70) * 0.16 - 15, 0.7]], 1) for x_ in range(90, 300, 34)]
    for k in range(26):
        x = R.uniform(-40, 760)
        w = R.uniform(26, 80)
        y = hz + R.uniform(2, 26)
        fr.add([[x, y + 14, 0.4], [x, y, 0.5], [x + w * 0.5, y - R.uniform(4, 12), 0.5], [x + w, y, 0.5], [x + w, y + 14, 0.4]], 1)
        cv2.fillPoly(sil, [(np.array([[x, y + 24], [x, y], [x + w * 0.5, y - 8], [x + w, y], [x + w, y + 24]]) / 2).astype(np.int32)], 0.8)
    n1 = noise2(WH, WW, 80, 3) * 0.6 + noise2(WH, WW, 26, 4) * 0.3
    m = np.maximum(P['mask'], mk)
    bm = np.zeros((WH, WW), np.uint8)
    cv2.fillPoly(bm, [(bq / 2).astype(np.int32)], 1)
    w0 = np.clip(0.74 * sm(hz + 20, 40, Y) + 0.16 + 0.07 * n1, 0, 0.95) * (Y < hz + 30)
    w0 = np.maximum(w0, sil * (0.52 - 0.10 * sm(120, 20, hz - Y))) * (1 - 0.92 * G(bm.astype(np.float32), 1.0))
    ts = cv2.resize((np.where(m > 0.5, 0, w0) * (Y < hz) * (1 - bm)).astype(np.float32), (W, H))
    hatching(
        P['B'],
        fr,
        ts,
        (-0.20 + 0.12 * cv2.resize(noise2(WH, WW, 150, 8), (W, H))).astype(np.float32),
        None,
        t0=0.42,
        s=(11, 6),
        w=(0.5, 1.2),
        ln=(26, 180),
        seed=17,
    )
    # ---- ballast and rails that run to one point
    gr = Ink()
    g = lambda x_, z_, y_=0.0: cam.pr([[x_, y_, z_]])[0][0]
    for z_, w_ in ((1.0, 0), (2.6, 2.2), (4.2, 2.2), (6.2, 1.8), (7.8, 1.8), (10.5, 1.2)):
        if w_:
            xs = -np.geomspace(1.2, 400, 40)
            q = np.array([g(x_, z_, 0.16) for x_ in xs])
            ok = (q[:, 0] > -200) & (q[:, 0] < 1700) & (q[:, 1] < 1100)
            q = q[ok]
            len(q) > 2 and gr.add(
                np.column_stack(
                    [
                        q,
                        np.clip(
                            1600 * w_ / np.linalg.norm(np.column_stack([xs, np.full(40, z_)]) - [3.4, 1.93], axis=1)[ok] / 420, 0.25, 3.4
                        ),
                    ]
                ),
                0,
            )
    for k in range(520):  # the ground is a blur: strokes towards the point where everything ends
        d = R.uniform(0.04, 1.0) ** 1.6
        a_ = R.uniform(-0.10, 1.75)
        r0 = 60 + 1000 * d
        l = R.uniform(0.05, 0.22) * r0
        u = np.array([math.cos(a_ + 1.0), math.sin(a_ + 1.0)])
        p0 = vp_ + u * r0
        p1 = vp_ + u * (r0 + l)
        if p0[1] > hz + 24 and p0[0] < 980:
            gr.add([[*p0, 0.3], [*((p0 + p1) / 2), R.uniform(0.5, 1.9) * d + 0.3], [*p1, 0.25]], 2, 0.85)
    w1 = (Y > hz + 20) * np.clip(0.50 + 0.10 * sm(hz, SH, Y) + 0.06 * noise2(WH, WW, 40, 11), 0, 1)
    # ---- a mast that flies past: drawn once, near; it shrinks into the distance by itself
    ms = Ink()
    vx, vy = vp_
    mx = -190.0
    brush(ms, [(mx, 1100), (mx, -120)], 26, cl=0, seed=3, wob=0.8, taper=(0.01, 0.01), n=20)
    brush(ms, [(mx + 46, 1100), (mx + 46, -120)], 9, cl=0, seed=4, wob=0.8, taper=(0.01, 0.01), n=20)
    [ms.add([[mx + 8, y_, 2.4], [mx + 44, y_ + 46, 2.4]], 1) for y_ in range(-60, 1000, 92)]
    brush(ms, [(mx, 60), (mx + 330, 128)], 9, cl=0, seed=5, taper=(0.01, 0.1))
    brush(ms, [(mx, -40), (mx + 330, 128)], 5, cl=0, seed=6, taper=(0.01, 0.1))
    w2 = np.clip(small(P['T']) * 1.05 - 0.16, 0, 1) * 0.92
    KEEP.update(vp=vp_.tolist(), sign=[[80, 224], [296, 258], [80, 338], [296, 348]], head=head.tolist())
    return [
        Layer('far', 0.02, fr, w0, None, tint=DEEP, sign=1),
        Layer('ground', 0.06, gr, w1),
        Layer('mid', 0.1, ms),
        Layer('coach', 0.34, P['ink'], w2, P['mask']),
        Layer('man', 0.46, mi, hp['wash'] * mk, mk),
        Layer('shirt', 0.46, si, None, None, loose=[box_]),
    ]


KEEP = {}
