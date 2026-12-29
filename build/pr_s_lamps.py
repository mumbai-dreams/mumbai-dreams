"""Six men under six street lamps"""

from pr_build import *


def lampost(S, x, z, h=4.3, arm=0.9, side=1):
    S.thing()
    S.org.add(S.cur)
    S.tube([(x, 0, z), (x, 0.5, z)], 0.095, 8, tone=0.25)
    S.tube([(x, 0.5, z), (x, h, z)], 0.05, 8, tone=0.25, r1=0.038)
    t = np.linspace(0, 1, 7)
    S.tube(np.column_stack([x + side * arm * np.sin(t * 1.57), h + 0.42 * np.sin(t * 2.6), np.full(7, z)]), 0.03, 6, tone=0.25)
    hx = x + side * arm
    S.thing()
    S.org.add(S.cur)
    S.lathe((hx, h + 0.02, z), [(0.03, 0.20), (0.07, 0.16), (0.20, 0.03), (0.21, 0), (0.001, 0.02)], 14, tone=0.2)
    return (hx, h - 0.02, z)


def make(K=1.5):
    R = np.random.default_rng(7)
    cam = Cam((0.0, 1.55, 0), (0.0, 2.05, 10), 38, K=K, shift=(0, 58))
    z = np.array([8.2, 9.2, 10.6, 12.6, 15.4, 19.2])
    sx = np.array([-0.372, -0.228, -0.078, 0.082, 0.240, 0.392])
    x = sx * z
    # a road that bends away: lens looks to +z, so the picture's right is -x
    fl = -1
    x = fl * x
    who = [('six_lean', 2.75), ('six_fold', 3.35), ('six_pock', 3.0), ('six_smoke', 3.5), ('six_bat', 2.9), ('six_squat', 3.2)]
    S = Set()
    S.org = set()
    H_ = []
    for i in range(6):
        H_.append(lampost(S, x[i] + 0.55 * fl * -1, z[i] + 0.15, side=fl))
    for i, (n, yw) in enumerate(who):
        S.people(n, yaw=yw, at=(x[i] + (0.42 if n == 'six_lean' else 0) * -fl * 1.0 + (-0.0), 0, z[i] - (0.02 if n == 'six_lean' else 0)))
    S.thing()
    S.ground(-30, -2, 30, 60, 0, tone=0.92, hd=(1, 0, 0))
    pass
    # shut shops along the pavement, a few floors above them
    W = [(-14.0, 30.0), (-9.5, 24.0), (-3.0, 17.5), (4.2, 12.2), (9.5, 9.6), (15, 8.6)]
    W = [(-13.5, 27.5), (-7.8, 23.6), (-2.2, 17.4), (2.4, 12.6), (5.6, 9.2), (9.0, 7.6)]
    for (x0, z0), (x1, z1) in zip(W[:-1], W[1:]):
        d = np.array([x1 - x0, z1 - z0])
        l = np.hypot(*d)
        d /= l
        h = R.uniform(6.5, 10.5)
        at = lambda a, y: (x0 + d[0] * a, y, z0 + d[1] * a)
        S.thing()
        S.quad(at(0, 0), at(l, 0), at(l, h), at(0, h), tone=0.75, hd=(0, 1, 0), e='123', w=1.1)
        n = max(1, int(l / 2.3))
        bw = l / n
        for b in range(n):
            a = b * bw + 0.15
            S.thing()
            S.quad(at(a, 0), at(a + bw - 0.3, 0), at(a + bw - 0.3, 2.5), at(a, 2.5), tone=0.6, hd=(1, 0, 0), e='123', w=0.8)
            [S.line([at(a, 0.2 + k * 0.19), at(a + bw - 0.3, 0.2 + k * 0.19)], 0.38) for k in range(12)]
            for f in range(1, int(h / 3)):
                S.thing()
                S.quad(
                    at(a + 0.4, f * 3 + 0.7),
                    at(a + 1.3, f * 3 + 0.7),
                    at(a + 1.3, f * 3 + 2.1),
                    at(a + 0.4, f * 3 + 2.1),
                    tone=0.12,
                    hd=(0, 1, 0),
                    e='0123',
                    w=0.7,
                )
        S.thing()
        q = at(0, 2.62)
        S.quad(at(0, 2.6), at(l, 2.6), at(l, 3.0), at(0, 3.0), tone=0.45, hd=(1, 0, 0), e='02', w=0.9)
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    beams = []
    cone = np.zeros((WH, WW), np.float32)
    for i, h in enumerate(H_):
        top, _ = cam.pr([h])
        a = np.linspace(0, 2 * np.pi, 60)
        rr = 1.35
        g, _ = cam.pr(np.column_stack([h[0] + rr * np.cos(a), 0 * a, h[2] + rr * np.sin(a)]))
        hw = 7 * 9 / z[i]
        poly = cv2.convexHull(np.vstack([[top[0] + [-hw, 2]], g, [top[0] + [hw, 2]]]).astype(np.float32)).reshape(-1, 2)
        beams.append(poly)
        m = np.zeros((WH, WW), np.uint8)
        cv2.fillPoly(m, [(poly / 2 * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        cone = np.maximum(cone, m / 255.0)

    def light(B, k, a, loc):
        s = 0
        for h in H_:
            v = np.array(h, np.float32) - B['pos']
            r = np.linalg.norm(v, axis=-1) + 1e-6
            c = sm(math.cos(math.radians(19.5)), math.cos(math.radians(16.5)), v[:, 1] / r)
            s = s + c * (0.45 + 0.55 * np.maximum((B['N'] * v).sum(-1) / r, 0)) + 0.05 / (1 + (r / 3) ** 2)
        s = np.clip(s * np.where(B['cls'] > 0, 1, 1.25), 0, 1.3)
        front = np.clip(-B['N'][:, 2] * 0.5 + 0.5, 0, 1)
        return np.where(
            B['cls'] > 0,
            (0.05 + s * (0.25 + 0.55 * a) * (0.55 + 0.45 * front) * 1.5) * (0.40 + 0.60 * loc),
            0.10 + 0.07 * a * loc + 0.95 * s,
        )

    P = paint(
        S,
        cam,
        key=None,
        sky=12,
        c=(0, 2, 12),
        R=13,
        L=light,
        o=dict(
            w0=2.3,
            w1=1.1,
            det=1.2,
            wl=1.05,
            over=1.5,
            t0=0.40,
            t1=0.66,
            s=(6.6, 2.5),
            w=(0.6, 1.55),
            ln=(8, 60),
            dep=0.55,
            zref=8.0,
            sb=2.3,
        ),
        near=0.3,
    )
    ink = P['ink']
    HW = (P['B']['H'], P['B']['W'])
    # the night above the roofs is hatched too, only the beams stay paper
    sky = (P['mask'] < 0.5) * (1 - cone)
    hatching(
        P['B'],
        ink,
        cv2.resize(sky * 0.86, HW[::-1]).astype(np.float32),
        np.full(HW, -0.16, np.float32) + 0.10 * cv2.resize(noise2(WH, WW, 130, 3), HW[::-1]),
        None,
        t0=0.5,
        s=(12, 7.5),
        w=(0.6, 1.25),
        ln=(20, 190),
        seed=17,
    )
    w0 = np.where(P['mask'] > 0.5, np.clip(small(P['T']) * 1.0 - 0.02, 0, 1), 0.86 - 0.14 * sm(500, 0, Y))
    w0 = np.clip(w0 * (1 - 0.93 * G(cone, 1.2)) + 0.02 * noise2(WH, WW, 50, 6), 0, 0.95)
    w0 = np.where((cone > 0.5) & (P['mask'] > 0.5) & (small(P['full'](P['B']['cls'] > 0)) > 0.5), np.clip(small(P['T']) - 0.35, 0, 1), w0)
    L = [Layer('street', 0.1, ink, w0, None, tint=DEEP)]
    for i, b in enumerate(beams):
        k = Ink()
        fill(k, b, 8, 0.86)
        L.append(Layer('dark%d' % i, 0.1, k, None, None, off=i))
    KEEP['beams'] = [b.tolist() for b in beams]
    KEEP['heads'] = [cam.pr([h])[0][0].tolist() for h in H_]
    return L


KEEP = {}
