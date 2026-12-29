"""The cab: door open, light on, the only thing in colour"""

from pr_build import *

YEL = np.array([0.965, 0.725, 0.06])


def taxi(door=1.0):
    V = json.load(open(RAW + 'veh.json'))['taxi']
    out = {}
    for k in ('body', 'glass', 'wheelG'):
        q = V[k]
        P = np.array(q['position'][1], np.float32).reshape(-1, 3)
        n = np.array(q['normal'][1], np.float32).reshape(len(P), -1)[:, :3] / 127.0
        c = (np.array(q['aCol'][1], np.float32).reshape(len(P), -1)[:, :3] / 255.0) ** 2
        part = (np.array(q['aTex'][1]).reshape(len(P), -1)[:, 3].astype(int)) & 15
        srf = np.array(q['aSrf'][1]).reshape(len(P), -1)
        ix = np.array(q['ix']).reshape(-1, 3)
        out[k] = [P, n, c, part, srf, ix]
    for k in ('body', 'glass'):  # his door (right side, part 13)
        P, n, c, part, srf, ix = out[k]
        h = V['S']['hinge'].get('13')
        m = part == 13
        if h and m.any():
            R = rot(door)[:3, :3]
            P[m] = (P[m] - h) @ R.T + h
            n[m] = n[m] @ R.T
    return out, V['S']


def make(K=1.5):
    O, s = taxi(-1.02)
    say('hinge', s['hinge'], 'wheels', s['wb'], s['tr'], s['wr'])
    S = Set()
    S.org = set()
    yl = []

    def put(P, n, c, part, ix, M=None):
        P = P if M is None else tf(M, P).astype(np.float32)
        n = n if M is None else n @ M[:3, :3].T.astype(np.float32)
        t = c[ix].mean(1)
        tone = lum(t)
        S.thing()
        S.org.add(S.cur)
        yel = (t[:, 0] > 0.35) & (t[:, 1] > 0.20) & (t[:, 2] < 0.25 * t[:, 0] + 0.05)
        S.add(P[ix], n[ix], tone=np.clip(tone, 0, 1), obj=S.cur, reg=300000 + part[ix[:, 0]] * 4 + yel)
        S.A[-1][1][:, 3:6] = 0
        S.A[-1][1][:, 3] = np.where(yel, 9.0, 0)
        return S.cur

    P, n, c, part, srf, ix = O['body']
    bo = put(P, n, c, part, ix)
    w = O['wheelG']
    k = s['wr'] / 1.0
    k = 1.0
    for x, z, st in ((s['tr'], s['wb'][0], -0.36), (-s['tr'], s['wb'][0], -0.36), (s['tr'], s['wb'][1], 0), (-s['tr'], s['wb'][1], 0)):
        put(w[0], w[1], w[2], w[3], w[5], rot(st, (x, s['wr'], z)))
    cam = Cam((-3.15, 1.28, 4.55), (-0.28, 0.66, 0.15), 27.5, K=K, shift=(20, 60))
    B = S.draw(cam, near=0.1)
    H, W = B['H'], B['W']
    yel = B['hd'][:, 0] > 5
    B['hd'][:] = 0
    B['hd'][:, 1] = 1.0
    full = lambda q, v=0.0: B['full'](np.asarray(q, np.float32), v).reshape(H, W)
    inside = (
        (np.abs(B['pos'][:, 0]) < 0.60)
        & (B['pos'][:, 2] < 0.75)
        & (B['pos'][:, 2] > -1.1)
        & (B['pos'][:, 1] > 0.32)
        & (B['pos'][:, 1] < 1.32)
    )
    k = lamp(B, (-0.35, 0.85, 0.55), (0, 0.7, 0), 3.0, 1600)
    bulb = np.array([0.0, 1.27, 0.05])
    v = bulb - B['pos']
    r = np.linalg.norm(v, axis=-1)
    q = np.maximum((B['N'] * v).sum(-1) / r, 0) / (1 + (r / 0.7) ** 2)
    q = q * shadowP(B, bulb, bias=0.05)
    a = skylight(B, (0, 0.7, 0), 3.0, n=16)
    al = np.clip(B['alb'], 0, 1) ** 0.5
    Nn = B['N']
    h = nrm(np.array([-0.35, 0.85, 0.55]) + B['view'])
    spec = np.maximum((Nn * h).sum(-1), 0) ** 40
    L = (
        (0.12 * a + 0.75 * k) * (0.35 + 0.75 * al)
        + 1.5 * q * (0.5 + 0.6 * al)
        + 0.9 * spec * (al < 0.5)
        + 0.30 * np.clip(Nn[:, 1], 0, 1) ** 3 * (al < 0.3)
    )
    L = np.where(yel, np.maximum(L, 0.62 + 0.35 * k), L)
    ink = Ink()
    lw = np.clip(k + 0.2 * a + q, 0, 1)
    contours(
        B,
        ink,
        lw,
        w0=2.6,
        w1=1.3,
        det=0.9,
        o=dict(th=0.008, only=full(np.ones(len(B['ix']))) > 0.5, step=0.004, crease=0.16, zref=4.6, min2=6, brk2=0.0),
    )
    T = G(np.clip(full(1 - L), 0, 1), 1.0)
    T[B['Z'] > 1e8] = 0
    Nc = Nn @ cam.R.T.astype(np.float32)
    an = G(full(-0.35 + 0.9 * Nc[:, 0] - 0.3 * Nc[:, 1]), 2)
    rg = full(B['reg'], -1).astype(np.int32)
    hatching(B, ink, T, an, rg, t0=0.50, s=(5.4, 2.1), w=(0.55, 1.7), ln=(8, 90), seed=2)
    hatching(B, ink, T, an + 1.1, rg, t0=0.78, s=(4.6, 2.1), w=(0.6, 1.6), ln=(6, 46), seed=5, cl=3)
    say('cab', len(ink))
    glass = Set()
    P, n, c, part, srf, ix = O['glass']
    glass.add(P[ix], n[ix], tone=0.8, obj=1)
    Bg = glass.draw(cam, near=0.1)
    g = (Bg['Z'] < B['Z'] + 0.02) & (Bg['Z'] < 1e8)
    gm = small(g.astype(np.float32))
    hi = Ink()
    for p in poly_of(g.astype(np.float32), 1.0, 300)[:8]:  # a gleam across every pane
        x0, x1 = p[:, 0].min(), p[:, 0].max()
        y0, y1 = p[:, 1].min(), p[:, 1].max()
        hi.add(np.column_stack([p, np.full(len(p), 0.35)]).astype(np.float32), 1)
    ink.L += hi.L
    m = B['mask'] = small((B['Z'] < 1e8).astype(np.float32))
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    ym = small(full(yel))
    wt = np.clip(small(T) * 1.05 - 0.20, 0, 1) * 0.95 * (1 - ym * 0.75)
    foot, _ = cam.pr([[0, 0, 0]])
    foot = foot[0]
    say('foot', foot)
    # the wet road: his cab upside down in it, broken by ripples
    rf = Ink()
    R = np.random.default_rng(4)
    M2 = Set()
    Pm = np.concatenate(S.P).copy()
    Pm[..., 1] *= -1
    at_ = np.concatenate([a_[1] for a_ in S.A])
    M2.add(Pm, tone=at_[:, 0], obj=1)
    M2.A[-1][1][:, 3] = at_[:, 3]
    Br = M2.draw(cam, near=0.1)
    rm = (Br['Z'] < 1e8) & (B['Z'] > 1e8)
    ra = Br['full']((1 - Br['alb'] ** 0.5).astype(np.float32), 0.0).reshape(H, W)
    ry = Br['full'](((Br['hd'][:, 0] > 5)).astype(np.float32), 0.0).reshape(H, W)
    y0 = foot[1]
    for y in np.arange(y0 - 150, SH + 6, 5.2):
        x = -10.0
        while x < SW:
            l = R.uniform(14, 70)
            i, j = int(np.clip(y * K, 0, H - 1)), int(np.clip((x + l / 2) * K, 0, W - 1))
            if rm[i, j] and R.random() < 0.80:
                d = ra[i, j]
                yq = ry[i, j] > 0.5
                t = np.linspace(-1, 1, 5)
                rf.add(
                    np.column_stack(
                        [
                            x + l / 2 + t * l / 2,
                            y + np.sin(t * 2 + R.uniform(0, 6)) * 0.9,
                            np.maximum(0.15, (1 - t * t) * (1.9 if yq else 0.6 + 1.5 * d)),
                        ]
                    ),
                    6 if yq else 2,
                    0.85,
                )
            elif R.random() < 0.06:
                t = np.linspace(-1, 1, 5)
                rf.add(np.column_stack([x + l + t * l, y + 0 * t, np.maximum(0.13, 0.5 * (1 - t * t))]), 2, 0.7)
            x += l * R.uniform(0.7, 1.3)
    sh = np.zeros((WH, WW), np.float32)
    so = [(-0.95, 0, 2.2), (0.95, 0, 2.2), (0.95, 0, -2.2), (-0.95, 0, -2.2)]
    pg, _ = cam.pr(so)
    cv2.fillPoly(sh, [(pg / 2).astype(np.int32)], 1.0)
    rx = small(rm.astype(np.float32))
    w0 = np.clip(0.52 * G(sh, 3) + 0.20 * G(rx, 4) + 0.05, 0, 1) * sm(y0 - 260, y0 - 120, Y) + 0.0
    pud = sm(0.2, 1.3, noise2(WH, WW, 80, 5) + 0.6) * sm(y0 - 210, y0 - 60, Y) * 0.12
    w0 = np.maximum(w0, pud)
    # behind it only a wall by the sea, a lamp and the line of the water
    bk = Ink()
    hz = cam.pr([[-3.15 + 1000 * 0.55, 1.28, 4.55 - 1000 * 0.85]])[0][0][1]
    say('horizon', hz)
    for y, w_ in ((hz, 0.9), (hz + 3, 0.5), (y0 - 208, 1.5), (y0 - 176, 1.2)):
        brush(bk, [(-20, y + 2), (500, y), (1100, y + 1), (SW + 20, y - 1)], w_, cl=1, seed=int(y), wob=0.8, taper=(0.01, 0.01), n=60)
    lit = Ink()
    return [
        Layer('road', 0.1, rf, w0),
        Layer('sea', 0.05, bk, None),
        Layer('cab', 0.3, ink, wt, m),
        Layer('yellow', 0.3, Ink(), ym * np.clip(0.72 + 0.28 * small(T), 0, 1), None, tint=YEL.tolist()),
    ]
