"""The walkers of the station: fourteen people, four moments of a step each, drawn small and bold, with a paper shape behind each"""

from pr_build import *

KEEP = {}


def lighter(L, q=0.25):
    """they are only ever seen small: a quarter of the size, fewer points, no crumbs"""
    for l in L:
        l.ink.L = [
            (p, cl, d, od)
            for p, cl, d, od in (
                (thin_(np.asarray(p, float) * q, 0.30 if cl < 7 else 0.5).astype(np.float32), cl, d, od) for p, cl, d, od in l.ink.L
            )
            if len(p) > 1 and not (cl in (2, 3) and np.hypot(*(p[-1, :2] - p[0, :2])) < 2.2)
        ]
    KEEP['foot'] = [[round(a * q, 2), round(b * q, 2)] for a, b in KEEP['foot']]
    KEEP['m'] *= q
    return L


def make(K=0.55):
    L = []
    o = dict(w0=8.5, w1=4.6, det=0.55, th=0.012, t0=0.50, t1=0.80, s=(34, 13), w=(2.6, 6.0), ln=(30, 210), eyes=0, zref=6.0)
    for k in 'abcdefghij':
        for i in range(4):
            S = Set()
            S.people('cw_%s%d' % (k, i), yaw=0.0)
            cam = Cam((-0.6, 1.5, 6.0), (0, 1.02, 0), 23.5, K=K, shift=(0, 20))
            p = paint(S, cam, key=(-0.62, 0.72, 0.50), c=(0, 1, 0), R=1.7, amb=0.24, ks=1.05, sky=6, res=500, o=o)
            f, _ = cam.pr([(0, 0, 0), (0, 1, 0)])
            q = poly_of(p['mask'], 3.0, 900)
            [fill(p['ink'], a, 7, 1.0) for a in q]
            L.append(Layer(k + str(i), 0.0, p['ink'], None, None))
            KEEP.setdefault('foot', []).append([round(float(f[0, 0]), 1), round(float(f[0, 1]), 1)])
            KEEP['m'] = round(float(f[0, 1] - f[1, 1]), 1)
    return lighter(L)
