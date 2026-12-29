"""A file goes from desk to desk. It walks only when it is fed"""

from pr_build import *


def desk(S, M, R, piles=2):
    b = lambda *a, **k: S.box(*a, M=M, **k)
    S.thing()
    b(-0.72, 0.73, -0.36, 0.72, 0.765, 0.36, tone=0.86, w=1.4, hd=(1, 0, 0))
    S.thing()
    b(-0.70, 0.10, -0.34, -0.66, 0.73, 0.34, tone=0.7, w=1.0)
    b(0.66, 0.10, -0.34, 0.70, 0.73, 0.34, tone=0.7, w=1.0)
    b(-0.66, 0.24, 0.28, 0.66, 0.73, 0.31, tone=0.72, w=1.1)
    for x in (-0.68, 0.68):
        b(x - 0.02, 0, 0.27, x + 0.02, 0.12, 0.31, tone=0.6, w=0.8, edges=False)
    for k in range(piles):
        pile(S, M @ rot(0, ((-0.48, 0.46)[k], 0.765, -0.05 + 0.1 * k)), R, R.integers(5, 13))


def pile(S, M, R, n, w=0.125, d=0.17):
    y = 0.0
    for i in range(int(n)):
        h = R.uniform(0.016, 0.038)
        m = M @ rot(R.normal(0, 0.10), (R.normal(0, 0.010), y, R.normal(0, 0.010)))
        S.thing()
        S.box(-w, 0, -d, w, h, d, tone=R.uniform(0.72, 1.0), w=0.75, M=m, hd=(1, 0, 0))
        S.line(tf(m, [[-w * 0.1, h * 0.5, d + 0.003], [w * 0.1, h * 0.5, d + 0.003]]), 0.8)
        y += h
    return y


def make(K=1.5):
    R = np.random.default_rng(9)
    S = Set()
    S.org = set()
    cam = Cam((-2.15, 1.78, 4.4), (0.62, 0.98, -1.5), 33, K=K, shift=(0, 6))
    yaw = 0.55
    P0 = [(-1.55, 0, 1.55), (-0.10, 0, -0.35), (1.62, 0, -2.6), (3.75, 0, -5.3)]
    who = [('of_tea', 0.10), ('of_sleep', -0.05), ('of_under', 0.05), ('of_write', 0.0)]
    tops = []
    for (x, y, z), (n, dy) in zip(P0, who):
        M = rot(yaw, (x, y, z))
        desk(S, M, R, 2)
        q = tf(M, (0, 0, -0.62))
        S.people(n, yaw=yaw + dy, at=(q[0], 0.03, q[2]))
        S.thing().box(-0.22, 0, -0.92, 0.22, 0.46, -0.48, tone=0.6, w=0.8, M=M)
        S.thing().box(-0.22, 0.46, -0.94, 0.22, 0.95, -0.90, tone=0.6, w=0.9, M=M)
        tops.append(tf(M, (0.05, 0.78, 0.10)))
    # the room: a wall of shelves full of bundles, a window, two fans, a door that says he is out
    Mw = rot(yaw, (0, 0, 0))
    w = lambda x, y, z: tf(Mw, (x, y, z))
    bk = -4.4
    S.thing()
    S.quad(w(-9, 0, bk), w(26, 0, bk), w(26, 4, bk), w(-9, 4, bk), tone=0.9, hd=(0, 1, 0))
    S.thing()
    S.quad(w(-9, 0, -12), w(26, 0, -12), w(26, 0, 7), w(-9, 0, 7), tone=0.95, hd=tf(Mw, (1, 0, 0)))
    for x0 in (-3.9, -1.4, 1.1, 3.6, 6.1, 11.2, 13.7, 16.2):
        for y in (0.05, 0.55, 1.05, 1.55, 2.05):
            S.thing()
            S.box(x0, y, bk, x0 + 2.3, y + 0.035, bk + 0.42, tone=0.7, w=0.9, M=Mw)
        for y in (0.085, 0.585, 1.085, 1.585):
            x = x0 + 0.06
            while x < x0 + 2.1:
                g = R.uniform(0.20, 0.30)
                if R.random() < 0.9:
                    S.thing()
                    S.box(
                        x,
                        y,
                        bk + 0.06,
                        x + g,
                        y + R.uniform(0.26, 0.43),
                        bk + 0.36,
                        tone=R.uniform(0.62, 1.0),
                        w=0.7,
                        M=Mw @ rot(0, (0, 0, 0)),
                    )
                    S.line([w(x + g / 2, y + 0.02, bk + 0.365), w(x + g / 2, y + 0.24, bk + 0.365)], 0.7)
                x += g + R.uniform(0.01, 0.05)
        for x in (x0, x0 + 2.3):
            S.thing()
            S.box(x - 0.02, 0, bk, x + 0.02, 2.1, bk + 0.42, tone=0.6, w=0.9, M=Mw)
    S.thing()
    S.quad(
        w(8.9, 0, bk + 0.02),
        w(10.4, 0, bk + 0.02),
        w(10.4, 2.5, bk + 0.02),
        w(8.9, 2.5, bk + 0.02),
        tone=0.35,
        hd=(0, 1, 0),
        e='123',
        w=1.2,
    )
    S.thing()
    S.box(9.1, 2.62, bk, 10.2, 2.86, bk + 0.03, tone=0.95, w=1.0, M=Mw)
    S.thing()
    S.box(2.10, 0.40, -0.75, 2.62, 0.455, 1.0, tone=0.8, w=1.3, hd=(0, 0, 1))
    [(S.thing(), S.box(x_, 0, z_, x_ + 0.06, 0.40, z_ + 0.06, tone=0.6, w=0.9)) for x_ in (2.14, 2.52) for z_ in (-0.7, 0.88)]
    S.people('of_wait', yaw=-1.25, at=(2.42, 0, 0.52))
    S.people('of_waitf', yaw=-1.42, at=(2.44, 0, -0.30))
    a = paint(
        S,
        cam,
        key=(-0.55, 0.75, 0.60),
        c=(0.6, 1, -1.5),
        R=7.5,
        amb=0.24,
        ks=1.0,
        sky=16,
        res=2400,
        o=dict(w0=2.3, w1=1.1, det=1.25, wl=1.1, over=2.0, t0=0.47, s=(6.8, 2.9), w=(0.55, 1.45), ln=(7, 52), dep=0.6, zref=5.0, sb=1.5),
        near=0.2,
    )
    # who waits: an old man and a woman on a bench, near us, with their backs half turned
    F = Set()
    F.org = set()
    yb = 2.35
    at = (-3.05, 0, 0.62)
    q = lambda x, z: (at[0] + x, 0, at[2] + z)
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    fan = Ink()
    c0, zf = cam.pr([w(-0.3, 3.02, 1.0)])
    say('fan', c0, zf, 'tops', [cam.pr([t])[0][0].round(0).tolist() for t in tops], [round(float(cam.pr([t])[1][0]), 2) for t in tops])
    w0 = np.clip(small(a['T']) * 1.0 - 0.38, 0, 1) * 0.8 + 0.05
    w0 = np.clip(w0 + 0.25 * sm(330, 0, Y) * sm(200, 900, X), 0, 1) * sm(-60, 90, X)
    KEEP['tops'] = [cam.pr([t])[0][0].tolist() for t in tops]
    KEEP['z'] = [float(cam.pr([t])[1][0]) for t in tops]
    # the file itself, drawn once as it lies on the first desk
    f = Set()
    m = rot(yaw + 0.25, tops[0])
    f.thing()
    f.box(-0.125, 0, -0.17, 0.125, 0.045, 0.17, tone=0.98, w=2.0, M=m, hd=(1, 0, 0))
    f.line(tf(m, [[0, 0.046, -0.17], [0, 0.046, 0.17]]), 2.6)
    f.line(tf(m, [[-0.125, 0.046, 0.02], [0.125, 0.046, 0.02]]), 2.6)
    f.line(tf(m, [[0, 0.046, 0.17], [0, 0, 0.17]]), 2.6)
    f.line(tf(m, [[0.0, 0.048, 0.02], [0.05, 0.06, 0.05], [0.09, 0.048, 0.03]]), 1.6)
    f.line(tf(m, [[0.0, 0.048, 0.02], [-0.05, 0.06, 0.05], [-0.085, 0.048, 0.06]]), 1.6)
    g = paint(f, cam, key=(-0.55, 0.75, 0.60), c=tops[0], R=0.4, amb=0.4, sky=0, o=dict(wl=1.7, over=0, s=(6, 3), w=(0.6, 1.2)))
    return [Layer('room', 0.1, a['ink'], w0), Layer('file', 0.12, g['ink'], None, g['mask'])]


KEEP = {}
