"""real rail lines (OpenStreetMap, in the game's map) -> smooth track centre lines, heights, the cuttings under the streets, what has to make way for them.
python3 rail/align.py  writes src/00b_raildata.js ; rail/plan.py draws the plan"""

from al0 import *
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
from scipy.interpolate import make_smoothing_spline
from shapely.geometry import LineString, Polygon, Point, MultiPolygon, box as sbox
from shapely.ops import unary_union
import json


def arc(P):
    return np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]


def smooth(P, lam, st=5, ends=None):
    """smoothing spline through points, evenly resampled"""
    P = res(P, st)
    s = arc(P)
    w = np.ones(len(P))
    w[0] = w[-1] = 50
    fx = make_smoothing_spline(s, P[:, 0], w=w, lam=lam)
    fz = make_smoothing_spline(s, P[:, 1], w=w, lam=lam)
    t = np.linspace(0, s[-1], int(s[-1] / 2))
    return res(np.c_[fx(t), fz(t)], 10)


def frame(P):
    d = np.gradient(P, axis=0)
    d /= np.hypot(*d.T)[:, None]
    return d, np.c_[-d[:, 1], d[:, 0]]  # n = right hand of travel (east when going north)


def radius(P):
    d, _ = frame(P)
    s = arc(P)
    k = np.gradient(np.unwrap(np.arctan2(d[:, 1], d[:, 0]))) / np.gradient(s)
    return 1 / np.maximum(np.abs(k), 1e-6)


def shift(P, o):
    d, n = frame(P)
    return P + n * np.asarray(o)[:, None]


# ---------- western: middle of the four real tracks, Churchgate -> north edge
T = [res(chain(ids, st)[0]) for ids, st in W]
a, b = T[1], T[2]
R = (a + b[cKDTree(b).query(a)[1]]) / 2
RW = smooth(R, 2.5e5)
# ---------- central: middle of the six platform tracks -> throat -> middle of the running pair
P, _ = chain([46, 7, 37], (1081, -622))
P = res(P)
d, n = frame(np.c_[gaussian_filter1d(P[:, 0], 10, mode='nearest'), gaussian_filter1d(P[:, 1], 10, mode='nearest')])
s = arc(P)
P = P + n * np.interp(s, [0, 250, 420, 560, 700], [6.2, 6.2, 8.0, 9.6, 9.8])[:, None]
a, _ = chain([5], (1498, -3080))
b, _ = chain([6, 35, 16], (1506, -3080))
a = res(a)
b = res(b)
kb = cKDTree(b)
M = (a + b[kb.query(a)[1]]) / 2
M = M[M[:, 1] < -1262][::-1]
P = P[P[:, 1] > -1235]
RC = smooth(np.vstack([P, M]), 1.2e5)
if __name__ == '__main__':
    for nme, Rf in (('W', RW), ('C', RC)):
        r = radius(Rf)
        s = arc(Rf)
        print(
            nme,
            'length',
            round(s[-1]),
            'points',
            len(Rf),
            'min R',
            round(r[3:-3].min()),
            'at s',
            s[3 + r[3:-3].argmin()],
            Rf[3 + r[3:-3].argmin()].round(),
        )
        for i in range(0, len(Rf), 10):
            print('  %5d %7.1f %7.1f R %6.0f' % (s[i], *Rf[i], min(r[i], 99999)))

# ---------- the design: everything along a line is a function of s, metres from the buffers. offsets to the right (east) of the reference
from scipy.interpolate import PchipInterpolator


class F:
    def __init__(s, *k):
        s.k = [(float(a), float(b)) for a, b in k]
        s.f = PchipInterpolator([a for a, _ in s.k], [b for _, b in s.k])

    def __call__(s, x):
        return s.f(np.clip(x, s.k[0][0], s.k[-1][0]))


UP, DN = 0.58, -5.35  # rail level at street height and in the cuttings
LINES = dict(
    W=dict(
        ref=RW,
        end=2897,
        T=dict(
            T1=F(
                (0, -18.3),
                (140, -18.3),
                (282, -15.6),
                (400, -10.9),
                (470, -10.9),
                (680, -7.05),
                (985, -7.05),
                (1085, -6.0),
                (1150, -6.3),
                (1250, -10.3),
                (1500, -10.3),
                (1640, -7.05),
                (2010, -7.05),
                (2114, -9.7),
                (2388, -9.7),
                (2500, -7.05),
                (3630, -7.05),
            ),
            T2=F(
                (0, -6.1),
                (282, -6.1),
                (400, -5.3),
                (470, -5.3),
                (680, -2.35),
                (985, -2.35),
                (1085, -1.3),
                (1140, -1.5),
                (1240, -5.6),
                (1500, -5.6),
                (1640, -2.35),
                (2010, -2.35),
                (2114, -5),
                (2388, -5),
                (2500, -2.35),
                (3630, -2.35),
            ),
            T3=F(
                (0, 6.1),
                (282, 6.1),
                (400, 5.3),
                (470, 5.3),
                (680, 2.35),
                (985, 2.35),
                (1085, 3.4),
                (1140, 3.6),
                (1240, 5.6),
                (1500, 5.6),
                (1640, 2.35),
                (2010, 2.35),
                (2114, 5),
                (2388, 5),
                (2500, 2.35),
                (3630, 2.35),
            ),
            T4=F(
                (0, 18.3),
                (140, 17.6),
                (282, 15.6),
                (400, 10.9),
                (470, 10.9),
                (680, 7.05),
                (985, 7.05),
                (1085, 8.1),
                (1140, 8.3),
                (1250, 10.3),
                (1500, 10.3),
                (1640, 7.05),
                (2010, 7.05),
                (2114, 9.7),
                (2388, 9.7),
                (2500, 7.05),
                (3630, 7.05),
            ),
        ),
        R=((0, UP), (905, UP), (1175, DN), (1510, DN), (1780, UP), (2425, UP), (2695, DN), (3630, DN)),
        cover=((1185.6, 1232), (2897, 3630)),
        side=('T1', 'T4'),
        plat=((1232, 1501, 4.3, 4.1), (2113, 2386, 4.3, 4.1)),
    ),  # side platforms: from, to, width west, width east
    C=dict(
        ref=RC,
        end=1491,
        T=dict(
            T1=F((0, -6.2), (300, -6.2), (500, -2.6), (900, -2.6), (1045, -5.2), (1490, -5.2), (1620, -2.6), (2570, -2.6)),
            T2=F((0, 6.2), (300, 6.2), (500, 2.6), (900, 2.6), (1045, 5.2), (1490, 5.2), (1620, 2.6), (2570, 2.6)),
            P1=F((0, -26.3), (230, -26.3), (330, -25.2), (520, -13.4), (640, -13.4), (728, -13.4)),
            P2=F((0, -16.2), (270, -16.2), (480, -8.6), (640, -8.6), (728, -8.6)),
            P5=F((0, 18.2), (262, 18.2), (452, 3.05)),
            P6=F((0, 26.9), (255, 26.9), (390, 16.2), (452, 9.0), (575, 2.6)),
        ),
        R=((0, UP), (740, UP), (1010, DN), (2570, DN)),
        cover=((1016, 1061), (1491, 2570)),
        side=(('P1', 735, 'T1'), ('P6', 575, 'T2')),
        plat=((0, 268, 4.2, 4.2),),
    ),
)
CL = 2.5  # track centre to wall


def wall(ln, sgn):
    """inner face of the boundary on the west (-1) or east (+1) side"""
    Lk = LINES[ln]
    q = Lk['side'][0 if sgn < 0 else 1]

    def f(s):
        s = np.asarray(s, float)
        o = (
            Lk['T'][q](s)
            if isinstance(q, str)
            else np.where(s < q[1], Lk['T'][q[0]](s), Lk['T'][q[2]](s)) if sgn < 0 else np.maximum(Lk['T'][q[0]](s), Lk['T'][q[2]](s))
        )
        w = np.full_like(s, CL)
        if not isinstance(q, str) and sgn < 0:
            k = np.clip((s - q[1]) / 18, 0, 1)
            o = np.where(s < q[1], o, (1 - k) * Lk['T'][q[0]](q[1]) + k * o)  # the sidings end at a wall
        for a, b, ww, we in Lk['plat']:
            k = np.clip(np.minimum((s - a) / 4 + 1, (b - s) / 4 + 1), 0, 1)
            w = np.maximum(w, CL + k * (1.75 + (ww if sgn < 0 else we) - CL))
        return o + sgn * w

    return f


def prof(K, s):
    s = np.asarray(s, float)
    y = np.full_like(s, K[0][1])
    for (a, ya), (b, yb) in zip(K, K[1:]):
        t = np.clip((s - a) / (b - a), 0, 1)
        e = 0.2
        m = 1 / (1 - e)
        h = np.where(t < e, m * t * t / (2 * e), np.where(t > 1 - e, 1 - m * (1 - t) ** 2 / (2 * e), m * (t - e / 2)))
        y = np.where(s >= a, ya + (yb - ya) * h, y)
    return y


def at(ln, s, o):
    Rf = LINES[ln]['ref']
    S = arc(Rf)
    d, n = frame(Rf)
    s = np.asarray(s, float)
    f = lambda A: np.c_[np.interp(s, S, A[:, 0]), np.interp(s, S, A[:, 1])]
    return f(Rf) + f(n) * np.asarray(o, float).reshape(-1, 1)


def strip(ln, a, b, l, e, st=5):
    """polygon between two offsets from s=a to s=b"""
    s = np.unique(np.r_[np.arange(a, b, st), b] + 0.0)
    return Polygon(np.vstack([at(ln, s, l(s)), at(ln, s[::-1], e(s[::-1]))])).buffer(0)


if __name__ == '__main__':
    out = {}
    WT = 0.45  # thickness of a retaining wall, outside its inner face
    corr = {}
    deep = {}
    for k, Lk in LINES.items():
        l, e = wall(k, -1), wall(k, 1)
        # checks
        s = np.arange(0, Lk['end'], 5.0)
        rr = prof(Lk['R'], s)
        print(k, 'steepest 1 in', round(1 / np.abs(np.gradient(rr, 5)).max()))
        for t, f in Lk['T'].items():
            q = np.arange(0, min(Lk['end'], f.k[-1][0]), 5.0)
            P = at(k, q, f(q))
            r = radius(P)
            gl, ge = f(q) - l(q), e(q) - f(q)
            print(
                '  ',
                t,
                'min radius',
                round(r[4:-4].min()),
                'at s',
                q[4 + r[4:-4].argmin()],
                ' wall gaps %.2f at %d, %.2f at %d' % (gl.min(), q[gl.argmin()], ge.min(), q[ge.argmin()]),
            )
        cov = [tuple(c) for c in Lk['cover']]
        segs = []
        a = -0.0
        for c0, c1 in cov:
            segs.append((a, c0))
            a = c1
        C_ = [strip(k, a, b, lambda s: l(s) - WT, lambda s: e(s) + WT) for a, b in segs if b - a > 1]
        corr[k] = unary_union(C_)
        # deep part: where the bed lies below the street sheet
        S = np.arange(0, Lk['end'], 1.0)
        y = prof(Lk['R'], S)
        dp = S[y < 0.5]
        D_ = []
        for a, b in segs:
            m = dp[(dp >= a) & (dp <= b)]
            if len(m):
                for g in np.split(m, np.where(np.diff(m) > 1.5)[0] + 1):
                    D_.append(strip(k, g[0], b if g[-1] >= b - 1.1 else g[-1], lambda s: l(s) - WT + 0.02, lambda s: e(s) + WT - 0.02))
                    print('   cut', g[0], g[-1])
        deep[k] = unary_union(D_)
    allc = unary_union(list(corr.values()))
    alld = unary_union(list(deep.values()))
    roadu = unary_union([LineString(e['p']).buffer(e['hw']) for e in edges if e['cls'] != 6])
    g = allc.intersection(roadu)
    print(
        'corridor on a road: m2',
        round(g.area, 1),
        [tuple(np.round(q.centroid.coords[0])) for q in getattr(g, 'geoms', [g]) if q.area > 0.3],
    )
    near = roadu.intersection(allc.buffer(1.6)).area
    print('road within 1.6 m of the walls: m2', round(near, 1))

    # ---- ground sheets with holes
    def rg(p):
        return [[round(x * 16) for x in np.asarray(r.coords)[:-1].reshape(-1)] for r in [p.exterior] + list(p.interiors)]

    def parts(p):
        p = p.buffer(0)
        return [q for q in getattr(p, 'geoms', [p]) if q.geom_type == 'Polygon' and q.area > 0.5]

    simp = lambda p: p.simplify(0.02)
    cuts = {}
    for i, r in enumerate(blocks):
        P_ = Polygon(r).buffer(0)
        if not P_.intersects(allc):
            continue
        cuts[i] = [rg(q) for q in parts(P_.difference(simp(allc)))]
    L_ = [rg(q) for q in parts(Polygon(land).buffer(0).difference(simp(alld)))]
    print(
        'blocks cut',
        {i: [(len(q), sum(len(a) // 2 for a in q)) for q in v] for i, v in cuts.items()},
        'land pieces',
        [(len(q), len(q[0]) // 2) for q in L_],
    )
    drop = [i for i in range(len(bx)) if Polygon(bcorn(i, 0.4)).intersects(allc)]
    print('buildings in the way', [(i, round(bx[i]), round(bz[i])) for i in drop])
    j = dict(
        L={
            k: dict(
                p=[round(float(v), 2) for v in Lk['ref'].reshape(-1)],
                end=Lk['end'],
                R=[list(q) for q in Lk['R']],
                cover=[list(c) for c in Lk['cover']],
                T={t: [list(map(float, q)) for q in f.k] for t, f in Lk['T'].items()},
                side=Lk['side'],
                plat=[list(q) for q in Lk['plat']],
            )
            for k, Lk in LINES.items()
        },
        cut={str(i): v for i, v in cuts.items()},
        land=L_,
        drop=drop,
    )
    t = json.dumps(j, separators=(',', ':'))
    t = t.replace('.0,', ',').replace('.0]', ']')
    open('/tmp/rl/rail.json', 'w').write(t)
    print('data', len(t) // 1024, 'KB')
    open('src/00b_raildata.js', 'w').write(
        '/* ============================================================\n   00b  RAILWAY PLAN, written by rail/align.py (never edit by hand): the real lines (c) OpenStreetMap contributors, smoothed. Every 10 m a point of the reference\n        line; tracks and walls as distances beside it, rail level along it, the road bridges over it, and the city blocks with the railway cut out (1/16 m)\n   ============================================================ */\nconst RAILDATA='
        + t
        + ';\n'
    )
