"""Folded notes change hands over a shop counter. The ledger with its six columns lies open"""

from pr_build import *


def make(K=1.5):
    ya, yb = 1.40, -1.42
    pa = (-0.60, 0, 0.02)
    q = palm('hd_give', ya, pa) + np.array([0.150, -0.030, 0.02])
    pb = tuple(q - palm('hd_take', yb, (0, 0, 0)))
    lampo = (0.02, 2.05, 0.45)
    cam = Cam((0.06, 1.46, 2.45), (-0.02, 1.115, 0), 23.5, K=K, shift=(0, -10))
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    R = np.random.default_rng(5)
    sp = [(lampo, 1.5, 1.75, True)]
    o = dict(w0=2.8, w1=1.35, det=1.4, th=0.0052, t0=0.43, s=(8.2, 3.2), w=(0.7, 2.0), ln=(9, 66), wl=1.5, over=2.0)
    # the shelf behind: jars, tins, strings of packets
    B_ = Set()
    B_.thing()
    B_.quad((-3, 0, -1.3), (3, 0, -1.3), (3, 3.2, -1.3), (-3, 3.2, -1.3), tone=0.8, hd=(0.2, 1, 0))
    B_.org = set()
    for y in (0.95, 1.36, 1.77):
        B_.thing().box(-2.4, y, -1.3, 2.4, y + 0.025, -1.02, tone=0.8, w=1.2)
        x = -1.6
        while x < 1.6:
            r = R.uniform(0.045, 0.075)
            h = R.uniform(0.16, 0.30)
            B_.thing()
            B_.org.add(B_.cur)
            B_.lathe(
                (x, y + 0.025, -1.14),
                [(0.001, 0), (r, 0), (r, h * 0.78), (r * 0.7, h * 0.86), (r * 0.74, h * 0.88), (r * 0.74, h), (0.001, h)],
                14,
                tone=R.uniform(0.55, 0.95),
            )
            x += r * 2 + R.uniform(0.012, 0.06)
    b = paint(
        B_,
        cam,
        key=None,
        spots=[(lampo, 1.8, 1.6, False)],
        amb=0.12,
        sky=0,
        o=dict(o, w0=1.3, w1=0.8, det=0, wl=1.0, t0=0.50, s=(7.5, 3.6), w=(0.5, 1.05)),
    )
    # the shopkeeper, his counter and his book
    S = Set()
    S.people('hd_give', yaw=ya, at=pa)
    S.org = set()
    S.thing().box(-0.36, -0.2, -1.2, 0.33, 0.905, 1.0, tone=0.78, w=1.7, hd=(0, 0, 1))
    S.thing().box(-0.385, 0.905, -1.2, 0.355, 0.935, 1.0, tone=0.9, w=1.8, hd=(0, 0, 1))
    Mb = rot(0.16, (-0.045, 0.936, 0.52))
    book(S, Mb, w=0.235, h=0.30, lw=1.0)
    S.thing()
    S.org.add(S.cur)
    S.tube([(0.17, 0.945, 0.34), (0.285, 0.950, 0.46)], 0.0045, 6, tone=0.2)
    for i in range(6):
        S.thing()
        S.org.add(S.cur)
        S.lathe(
            (0.22 + 0.03 * (i % 2), 0.9355 + 0.0035 * i, 0.72 + 0.01 * (i % 3)),
            [(0.001, 0), (0.016, 0), (0.016, 0.003), (0.001, 0.003)],
            14,
            tone=0.8,
        )
    A = palm('hd_give', ya, pa)
    f = np.array([1.0, 0.02, 0.05])
    up = np.array([0, 1.0, 0])
    sd = np.array([0, 0.0, 1.0])
    a = paint(S, cam, key=None, spots=sp, amb=0.13, sky=10, R=2.2, o=dict(o, brk=0.0))
    say('palm', A)
    # the notes, a layer of their own
    N = Set()
    for i, (r_, d) in enumerate(((0.10, 0), (0.02, 0.012), (-0.07, 0.022))):
        c = A + np.array([0.075 + d, 0.010 + 0.006 * i, 0.012])
        u = np.array([math.cos(r_), math.sin(r_) * 0.4, math.sin(r_)]) * 0.085
        v = np.array([-math.sin(r_) * 0.3, 0.55, 0.8])
        v = v / np.linalg.norm(v) * 0.034
        N.thing()
        N.quad(c - u - v, c + u - v, c + u + v, c - u + v, tone=0.95, hd=v, e='0123', w=1.3)
        N.line([c - u * 0.8 - v * 0.6, c + u * 0.8 - v * 0.6], 0.6)
        N.line([c - u * 0.8 + v * 0.6, c + u * 0.8 + v * 0.6], 0.6)
        a_ = np.linspace(0, 6.3, 13)
        N.line([c + u * 0.22 * math.cos(q) + v * 0.5 * math.sin(q) for q in a_], 0.7)
    n = paint(N, cam, key=None, spots=[(lampo, 1.6, 1.7, False)], amb=0.5, sky=0, o=dict(o, wl=1.4, over=0.0))
    T = Set()
    T.people('hd_take', yaw=yb, at=pb)
    t = paint(T, cam, key=None, spots=sp, amb=0.10, sky=10, R=2.2, o=dict(o, w0=3.0, gain=1.0))
    pool = np.exp(-(((X - 800) / 620) ** 2 + ((Y - 560) / 430) ** 2))
    dk = lambda P, k=1.2, c=0.34: np.clip(small(P['T']) * k - c, 0, 1) * 0.95
    w0 = np.clip(0.66 - 0.62 * pool + 0.02 * noise2(WH, WW, 50, 2), 0, 1) * sm(-60, 120, Y + 20 * noise2(WH, WW, 36, 4))
    hatching(
        b['B'],
        b['ink'],
        np.clip(cv2.resize(w0, (b['B']['W'], b['B']['H'])) * 1.12, 0, 1).astype(np.float32),
        np.full((b['B']['H'], b['B']['W']), -0.75, np.float32),
        None,
        t0=0.52,
        s=(8.5, 4.2),
        w=(0.6, 1.2),
        ln=(16, 90),
        seed=31,
    )
    return [
        Layer('shelf', 0.0, b['ink'], w0),
        Layer('give', 0.35, a['ink'], dk(a), a['mask']),
        Layer('take', 0.5, t['ink'], dk(t, 1.25, 0.30), t['mask']),
        Layer('notes', 0.42, n['ink'], None, n['mask']),
    ]
