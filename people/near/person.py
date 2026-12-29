"""The people one meets, built like Arjun from bones, photograph and strands: python3 person.py imran savita ...  -> out/NAME.npz, out/NAME_c/_n/_m.png and build/pack/near_NAME.json
WHO says who they are. Nobody is modelled after a real person. About 280 MB and 40 s each"""

import sys, os, time, resource

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = HERE + '/out/'
import numpy as np, cv2
from mesh import *
import hero_head as HH, hero_tex as X, stage
from strands import *
from facew import weights

back = np.array([0, 0, -1.0])
down = np.array([0, -1.0, 0])
left = np.array([1.0, 0, 0])
sm = lambda a, b, x: (
    (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
    if b > a
    else 1 - (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - b) / (a - b), 0, 1))
)
EYE = dict(m=(np.array([0.032, 1.6861, 0.0941]), 0.0180), f=(np.array([0.030, 1.6127, 0.0291]), 0.01565))
# ---------- outlines of the hair on forehead and temples: the first points of X.HAIRL are the forehead, the rest (ears, nape) stays
REST = X.HAIRL[12:]


def line(*p):
    return list(p) + REST


HL = dict(
    high=line(
        (0.500, 0.118),
        (0.465, 0.120),
        (0.430, 0.126),
        (0.400, 0.134),
        (0.376, 0.146),
        (0.358, 0.166),
        (0.347, 0.190),
        (0.341, 0.215),
        (0.338, 0.242),
        (0.332, 0.272),
        (0.326, 0.302),
        (0.322, 0.320),
    ),
    low=line(
        (0.500, 0.146),
        (0.465, 0.147),
        (0.430, 0.150),
        (0.402, 0.157),
        (0.380, 0.169),
        (0.364, 0.188),
        (0.353, 0.210),
        (0.345, 0.233),
        (0.340, 0.255),
        (0.334, 0.277),
        (0.328, 0.300),
        (0.323, 0.312),
    ),
    back=line(
        (0.500, 0.112),
        (0.470, 0.108),
        (0.438, 0.098),
        (0.408, 0.094),
        (0.384, 0.108),
        (0.366, 0.136),
        (0.352, 0.170),
        (0.343, 0.205),
        (0.338, 0.238),
        (0.332, 0.272),
        (0.326, 0.302),
        (0.322, 0.318),
    ),
    round=line(
        (0.500, 0.130),
        (0.465, 0.131),
        (0.430, 0.135),
        (0.402, 0.143),
        (0.380, 0.157),
        (0.364, 0.178),
        (0.353, 0.203),
        (0.345, 0.228),
        (0.340, 0.252),
        (0.334, 0.276),
        (0.328, 0.300),
        (0.323, 0.312),
    ),
)


def tune(M, U, inner, d, E, f):
    """d: millimetres. wide face, jaw out, chin down / ahead, cheek full or hollow, nose_w wings, nose_b bridge, nose_t tip ahead, nose_l longer, lips, brow ridge, deep eyes, neck thick, sag of the years"""
    if not d:
        return
    P = M['P']
    g = lambda k: d.get(k, 0.0) * 0.001
    x, y, z = P.T.copy()
    if f:
        y = 1.587 + 0.0275 + (y - 1.522 - 0.0299) * 1.179
        z = z + 0.065
        x = x / 0.9375
    ax = np.abs(x)
    s = np.sign(x)
    fr = sm(0.02, 0.07, z) * ~inner
    N = normals(M)
    q = lambda c, r: np.exp(-(((np.c_[ax, y, z] - c) / r) ** 2).sum(1)) * ~inner
    one = lambda c, r: np.exp(-(((np.c_[x, y, z] - c) / r) ** 2).sum(1)) * ~inner
    mv = np.zeros_like(P)
    G = HH.G
    face = sm(1.56, 1.60, y) * sm(1.76, 1.70, y) * sm(-0.02, 0.05, z) * ~inner
    mv[:, 0] += s * g('wide') * face * sm(0, 0.05, ax)
    j = q([0.060, 1.6015, 0.048], [0.017, 0.020, 0.032])
    mv[:, 0] += s * g('jaw') * (j + 0.5 * q([0.043, 1.5815, 0.088], [0.022, 0.013, 0.026]))
    ch = q([0.013, 1.5735, 0.124], [0.018, 0.014, 0.024])
    mv[:, 1] -= g('chin_d') * ch
    mv[:, 2] += g('chin_a') * ch
    c = q([0.050, 1.668, 0.094], [0.018, 0.013, 0.026])
    h = q([0.046, 1.630, 0.094], [0.018, 0.019, 0.028])
    mv += N * (g('bones') * c + g('cheek') * h)[:, None]
    w = q([0.0165, 1.6455, 0.124], [0.010, 0.008, 0.016])
    mv[:, 0] += s * g('nose_w') * w
    n = G(ax, 0.011) * fr
    mv[:, 2] += g('nose_b') * n * sm(1.650, 1.668, y) * sm(1.703, 1.690, y)
    tip = one([0, 1.6500, 0.141], [0.014, 0.011, 0.018])
    mv[:, 2] += g('nose_t') * tip
    mv[:, 1] -= g('nose_l') * one([0, 1.6490, 0.132], [0.018, 0.012, 0.026])
    for y0, sg in ((1.6205, 1), (1.6060, -1)):
        b = np.exp(-(((ax) / 0.022) ** 2 + ((y - y0) / 0.0055) ** 2)) * sm(0.108, 0.122, z) * ~inner
        mv[:, 2] += g('lips') * b
        mv[:, 1] += sg * g('lips') * 0.45 * b
    mv += N * (g('brow') * q([0.026, 1.7065, 0.118], [0.030, 0.0085, 0.03]) * fr)[:, None]
    mv[:, 2] -= g('deep') * q([0.032, 1.692, 0.112], [0.020, 0.012, 0.02]) * fr
    a = (
        d.get('sag', 0.0) * 0.001
    )  # what thirty years do: cheeks sink beside the mouth, lids hang outside, nose and ears grow, the neck gets strings
    if a:
        mv[:, 1] -= a * (
            1.6 * q([0.040, 1.603, 0.100], [0.016, 0.016, 0.022]) + 0.7 * q([0.045, 1.694, 0.104], [0.012, 0.008, 0.016]) + 0.9 * tip
        )
        mv += (
            N
            * (
                a
                * (
                    0.9 * q([0.036, 1.592, 0.100], [0.013, 0.011, 0.02])
                    - 1.2 * q([0.044, 1.634, 0.096], [0.015, 0.014, 0.022])
                    - 0.8 * q([0.052, 1.700, 0.080], [0.012, 0.016, 0.02])
                    + 0.7 * q([0.031, 1.669, 0.113], [0.013, 0.006, 0.012])
                )
            )[:, None]
        )
    ny = sm(1.590, 1.535, y) * ~inner
    cz = 0.004 + (y - 1.50) * 0.33
    mv[:, 0] += x * ny * d.get('neck', 0.0) * 0.01
    mv[:, 2] += (z - cz) * ny * d.get('neck', 0.0) * 0.01 * np.where(z < cz, 1, 0.5)
    M['P'] = P + mv * ([0.9375, 1 / 1.179, 1.0] if f else [1, 1, 1.0])


def body(sp):
    f = sp.get('sex', 'm') == 'f'
    C, R = EYE['f' if f else 'm']
    M, U, inner = HH.head(
        sp['bones'],
        sp.get('sculpt', 0),
        BASE='Medical_Female_01' if f else HH.BASE,
        skull=None if f else 'Male_Adult_14',
        lids=sp.get('lids', 0.8),
    )
    tune(M, U, inner, sp.get('tune'), C, f)
    A = loop(loop(M, 0.6))
    N = normals(A)
    w = wedge(A)
    B = BVH(A['P'], A['T'])
    ao, _ = B.shade(A['P'], N, 96, 0.0010, 0.16)
    p = A['P']
    o = p - C + EYE['m'][0] * [1, 1, 1] - [0, 0, 0] if f else p
    thin = np.maximum(
        ((np.abs(o[:, 0]) > (0.062 if f else 0.066)) & (o[:, 1] > 1.61) & (o[:, 1] < 1.73) & (o[:, 2] < 0.05)) * 1.0,
        np.exp(-(((o - [0 if not f else o[:, 0].mean() * 0, 1.648, 0.135]) / [0.02, 0.012, 0.02]) ** 2).sum(1)),
    )
    fu, fl = stage.lids(B, list(C), R)
    F = weights(A['P'], A['W'], M['names'], fu, fl, tuple(C), R)
    return (
        dict(
            P=A['P'],
            T=A['T'],
            U=A['U'],
            N=N,
            X=np.stack([ao, stage.bends(A['P'], A['T'], N), thin, thin * 0], 1),
            wv=w['v'],
            wuv=w['uv'],
            wt=w['t'],
            fu=fu,
            fl=fl,
            W=A['W'],
            K=A['K'],
            F=F,
        ),
        M['names'],
        M['rest'] if 'rest' in M else None,
        C,
        R,
    )


# ---------- hair. Places are counted from the middle of the skull (c), so that men and women share the styles
def scalp(sk, sp, C, R):
    st = sp['hair']
    kind = st['kind']
    k = st.get('k') or dict(short=8, ring=5, crop=5, slick=8, tied=9, long=10)[kind]
    seed = st.get('seed', 5)
    n = st.get('n', 8200)
    hl = HL.get(st.get('line', 'round'), X.HAIRL)
    f = R < 0.017
    c = np.array([0, C[1] + 0.004, C[2] - 0.106])
    m = sp['mask'] if 'mask' in sp else X.poly(X.both(hl), 10).astype(np.float32)
    SZ = m.shape[0]
    if kind == 'ring':
        v_, u_ = np.mgrid[0 : m.shape[0], 0 : m.shape[1]] / m.shape[0]
        m = m * (1 - np.clip(sm(0.175, 0.125, v_ + 0.06 * np.abs(u_ - 0.5)), 0, 1)).astype(np.float32)
    a = cv2.GaussianBlur(m, (0, 0), 10).astype(float) if 'mask' not in sp else m.astype(float)
    own = 'mask' not in sp
    R_, N, t, b, u = sk.roots(np.clip(a * 1.25, 0, 1) ** 1.5, int(n * 1.7) if own else n, seed)
    if own:
        q0 = R_ - c
        dn = np.maximum(
            np.exp(-(((R_[:, 0] - st.get('part', 0.0) * 0.001) / 0.016) ** 2)) * sm(0.045, 0.070, q0[:, 1]),
            sm(0.035, 0.070, q0[:, 2]) * sm(0.018, 0.045, q0[:, 1]),
        )
        pk = np.random.default_rng(seed + 40).random(len(R_)) < 0.50 + 0.50 * dn
        R_, N, t, b, u = R_[pk], N[pk], t[pk], b[pk], u[pk]
    n = len(R_)
    look = a[np.clip((u[:, 1] * SZ).astype(int), 0, SZ - 1), np.clip((u[:, 0] * SZ).astype(int), 0, SZ - 1)]
    edge = 1 - sm(0.55, 0.97, look)
    r = np.random.default_rng(seed)
    x, y, z = (R_ - c).T
    ax = np.abs(x)
    sx = np.where(x >= 0, 1.0, -1.0)
    top = sm(0.045, 0.080, y)
    side = sm(0.045, 0.068, ax) * (1 - top)
    front = sm(0.050, 0.100, z) * top
    nape = sm(-0.022, -0.060, y) * sm(0.02, -0.02, z)
    front = (
        np.maximum(front, sm(0.030, 0.075, z) * sm(0.016, 0.045, y) * (1 - sm(0.050, 0.064, ax)))
        if own and kind in ('tied', 'long')
        else front
    )
    part = st.get('part', 0.0) * 0.001
    L0 = st.get('L', 50) * 0.001
    vol0 = st.get('vol', 6) * 0.001
    lay = r.random(n)
    xs = R_[:, 0] - part
    hang = 0.0
    if kind == 'short':
        L = L0 * (top + (1 - top) * st.get('side', 0.30)) * (1 + 0.20 * front) * (1 - 0.45 * nape)
        way = np.where(xs > 0, 0.55, -1.0)
        vol = vol0 * (0.55 + 1.0 * top + 0.8 * front) * (1 - 0.45 * np.exp(-((xs / 0.014) ** 2)) * top)

        def flow(p, t):
            q = p - c
            tp = sm(0.040, 0.075, q[:, 1])
            return (
                left * (way * tp)[:, None]
                - back * (0.55 * tp * sm(0.02, 0.07, q[:, 2]))[:, None]
                + down * (0.16 + 1.3 * (1 - tp))[:, None]
                + back * (0.45 * (1 - tp))[:, None]
                + np.array([0, 0.35, 0]) * (front * (1 - t))[:, None]
            )

    elif kind == 'slick':
        L = L0 * (0.55 + 0.45 * top) * (1 - 0.30 * nape)
        vol = vol0 * (0.6 + 0.5 * top + 0.9 * front)

        def flow(p, t):
            q = p - c
            return (
                back * (1 - 0.8 * sm(-0.045, -0.10, q[:, 2]))[:, None]
                + down * (0.10 + 1.5 * sm(0.0, -0.085, q[:, 2]) + 1.0 * sm(0.04, -0.03, q[:, 1]))[:, None]
                + left * (0.10 * np.where(xs > 0, 1.0, -1.0) * top * (1 - t))[:, None]
            )

    elif kind == 'tied':  # drawn back from a parting to one point at the back of the head
        T_ = c + np.array(st.get('at', (0, -0.022, -0.108)))
        d0 = nz(R_ - c)
        d1 = nz(T_ - c)
        arc = np.arccos(np.clip((d0 * d1).sum(1), -1, 1)) * 0.098
        L = np.maximum(arc - 0.010, 0.012) * 1.03
        vol = vol0 * (0.5 + 0.7 * top * sm(0, 0.04, ax))
        goal = T_ + r.normal(0, 0.008, (n, 3))
        ps = np.where(xs >= 0, 1.0, -1.0)

        def flow(p, t):
            q = p - c
            near = np.exp(-(((p[:, 0] - part) / 0.008) ** 2)) * sm(0.050, 0.080, q[:, 1])
            return (
                nz(goal - p)
                + left * (ps * 0.20 * near * (1 - t))[:, None]
                + down * (0.35 * sm(0.05, 0.02, np.abs(q[:, 2])) * (1 - t))[:, None]
            )

    elif kind == 'long':
        L = L0 * r.uniform(0.88, 1.04, n) * (1 - 0.20 * nape)
        vol = vol0 * (0.7 + 0.9 * top)
        ps = np.where(xs >= 0, 1.0, -1.0)
        hang = 1.0

        def flow(p, t):
            q = p - c
            tp = sm(0.035, 0.078, q[:, 1])
            low = sm(-0.02, -0.09, q[:, 1])
            return (
                left * (ps * (1.35 * tp + 0.10 * low))[:, None]
                + down * (0.25 + 1.9 * (1 - tp))[:, None]
                + back * (0.55 * sm(0.095, 0.02, q[:, 2]) * (1 - low) + 0.75 * front * (1 - t))[:, None]
            )

    else:  # ring, crop: short, down and back
        L = L0 * r.uniform(0.8, 1.1, n)
        vol = vol0 * np.ones(n)

        def flow(p, t):
            q = p - c
            tp = sm(0.045, 0.080, q[:, 1])
            return down * (0.4 + (1 - tp))[:, None] - back * (0.7 * tp)[:, None] + back * (0.8 * (1 - tp))[:, None]

    if 'comb' in sp:
        flow0 = flow
        flow = lambda p, t: sp['comb'](p, flow0(p, t))  # the way the photograph shows it
    if kind != 'tied':
        L = L * np.where(r.random(n) < 0.3, r.uniform(0.6, 0.95, n), r.uniform(0.88, 1.10, n))
        L = L * (1 - edge * r.uniform(0.05, 0.6, n) * (1 - 0.5 * front) * (0 if hang else 1))
    height = (
        lambda p, t: vol * (0.35 + 0.8 * lay) * (1 - np.exp(-t * 7))
        + (0.010 * t * sm(-0.01, -0.08, p[:, 1] - c[1]) if hang else 0)
        - (vol * 0.5 * sm(0.8, 1.0, t) if kind == 'tied' else 0)
    )
    first = nz(N * (0.45 if kind == 'tied' else 0.75) + flow(R_, 0.0)) + r.normal(0, 0.10, (n, 3))
    P = grow(sk, R_, N, flow, height, L, 18, 0.58, first)
    P = resample(P, L, k)
    P, _ = locks(P, st.get('locks', 260), seed + 1, 0.66 if kind != 'tied' else 0.30, 1.2, curl=st.get('curl', 4) * 0.001, turns=0.85)
    P, _ = locks(P, st.get('fine', 1100), seed + 2, 0.45, 1.5, curl=0.0012, turns=0.95)
    fly = r.random(n) < st.get('fly', 0.06)
    P = frizz(P, np.where(fly, 0.0050, 0.0008), seed + 3)
    P = clearof(sk, P, np.linspace(0.0008, 0.0026, k))
    w = r.uniform(0.00070, 0.00120, n) * (1.15 if hang or kind == 'tied' else 1.0) * st.get('wide', 1.0)
    w[fly] *= 0.45
    w = w * (1 - 0.6 * edge)
    keep = r.random(n) > 1.02 * sm(0.25, 0.70, edge) * (1 - 0.80 * front)
    S = [dict(P=P[keep], w=w[keep], tri=t[keep], bar=b[keep], one=np.zeros(keep.sum()), g=np.zeros(keep.sum()))]
    # the rim: fine single hairs
    band = np.clip(a * 2.4, 0, 1) * np.clip((1.02 - a) * 1.7, 0, 1)
    R2, N2, t2, b2, u2 = sk.roots(band, st.get('rim', 4200 if kind != 'crop' else 6500), seed + 7)
    n2 = len(R2)
    e2 = a[np.clip((u2[:, 1] * SZ).astype(int), 0, SZ - 1), np.clip((u2[:, 0] * SZ).astype(int), 0, SZ - 1)]
    q2 = R2 - c
    fr2 = sm(0.045, 0.085, q2[:, 2]) * sm(0.045, 0.085, q2[:, 1])
    L2 = np.minimum((0.007 + 0.022 * e2 + 0.020 * fr2 * e2) * r.uniform(0.55, 1.25, n2), max(L0 * 1.1, 0.010))
    jit = r.normal(0, 0.18, (n2, 3))
    lie = r.random(n2)
    x_ = R_, vol, L, lay

    def two_(p, tt):  # the same way as the hair behind it
        q = p - c
        tp = sm(0.040, 0.075, q[:, 1])
        s_ = np.where(p[:, 0] - part >= 0, 1.0, -1.0)
        if kind == 'short':
            return (
                left * (np.where(s_ > 0, 0.55, -1.0) * tp)[:, None]
                - back * (0.4 * tp)[:, None]
                + down * (0.2 + 1.2 * (1 - tp))[:, None]
                + back * (0.45 * (1 - tp))[:, None]
            )
        if kind in ('tied', 'slick'):
            return back * 1.0 + down * (0.25 + 0.5 * (1 - tp))[:, None] + left * (s_ * 0.5 * tp * (kind == 'tied'))[:, None]
        if kind == 'long':
            return left * (s_ * 1.2 * tp)[:, None] + down * (0.3 + 1.6 * (1 - tp))[:, None] + back * 0.5
        return down * 1.0 + back * 0.5

    k2 = 5
    P2 = resample(
        grow(
            sk,
            R2,
            N2,
            lambda p, tt: nz(two_(p, tt)) + jit,
            lambda p, tt: 0.0004 + 0.0028 * e2 * tt**0.7 + 0.0010 * lie * tt,
            L2,
            10,
            0.6,
            N2 * 0.4 + nz(two_(R2, 0)) + jit,
            clear=0.0003,
        ),
        L2,
        k2,
    )
    P2 = clearof(sk, frizz(P2, 0.0001 + 0.0003 * r.random(n2), seed + 1), np.linspace(0.0001, 0.0007, k2))
    rim = dict(
        P=P2,
        w=r.uniform(0.00009, 0.00016, n2),
        tri=t2,
        bar=b2,
        one=np.ones(n2),
        g=np.zeros(n2),
        seed=r.random(n2),
        tip=0.2,
        ao=np.clip(np.linspace(0.60, 0.95, k2)[None] * np.ones((n2, 1)), 0, 1),
        loose=np.zeros((n2, k2)),
    )
    if kind == 'tied' and st.get('knot') != 'none':
        B = c + np.array(st.get('at', (0, -0.022, -0.108)))
        E = knot(sk, B, st, seed + 11, k)
        S.append(E)
    if st.get('wisps'):  # a few long ones that have come loose beside the face
        W_ = wisps(sk, c, st['wisps'], seed + 13, k)
        S.append(W_)
    J = {q: np.concatenate([s[q] for s in S]) for q in ('P', 'w', 'tri', 'bar', 'one', 'g')}
    n = len(J['P'])
    J['ao'] = np.clip(0.12 + 0.95 * shade(sk, J['P'], J['w'], k=1.1), 0, 1)
    y_ = J['P'][..., 1]
    tail = np.concatenate([s.get('tail', np.zeros(len(s['P']))) for s in S])
    lo = np.clip((c[1] - 0.050 - y_) / 0.11, 0, 1) * np.linspace(0, 1, k) ** 0.8
    lo = np.where(
        tail[:, None] > 0,
        np.clip((B[1] + 0.02 - y_) / 0.16, 0, 1) if kind == 'tied' and st.get('knot') != 'none' else lo,
        lo * (1.0 if hang or kind in ('short', 'slick') else 0.0),
    )
    J['loose'] = lo
    if st.get('grey_side'):
        for q_ in (J, rim):
            xq = q_['P'][:, 0] - c
            q_['g'] = np.clip(st['grey_side'] * sm(0.036, 0.072, np.abs(xq[:, 0])) * sm(0.078, -0.015, xq[:, 1]) * 1.35, 0, 1)
    J['seed'] = np.random.default_rng(seed + 5).random(n)
    J['tip'] = 0.12
    if own and kind in ('tied', 'long', 'slick'):  # nothing lies across the face
        for q_ in (J, rim):
            X_ = q_['P'][:, 1:] - C * [0, 1, 1]
            bad = ((np.abs(X_[..., 0]) < 0.048) & (X_[..., 1] < 0.040) & (X_[..., 2] > -0.018)).any(1)
            m_ = len(bad)
            for key in list(q_):
                if np.ndim(q_[key]) and len(q_[key]) == m_:
                    q_[key] = q_[key][~bad]
    return J, rim


def knot(sk, B, st, seed, k):
    """a bun, or a plait that hangs down the back"""
    r = np.random.default_rng(seed)
    q, t, b = sk.b.near(B[None], 0.2)
    on = q[0]
    ax_ = nz(np.array([0, (on - B)[1] * 0 - 0.18, -1.0]))
    e1 = np.array([1.0, 0, 0])
    e2 = nz(np.cross(ax_, e1))
    e2 = e2 * np.sign(e2[1])  # it sits on the head, tilted a little downwards
    if st.get('knot', 'bun') == 'bun':
        n = 2600
        rad = st.get('bun', 31) * 0.001
        M = on + ax_ * 0.009
        a0 = r.uniform(0, 6.283, n)
        th = np.sqrt(r.random(n))
        s = np.linspace(0, 1, k)[None]
        turn = r.uniform(1.6, 3.4, n)[:, None] * s
        ring = rad * (0.06 + 0.94 * th)[:, None] * (1 + 0.05 * np.sin(5 * (a0[:, None] + turn)))
        hgt = rad * 0.80 * np.sqrt(np.clip(1 - (th[:, None] * 0.97) ** 2, 0, 1)) * (0.86 + 0.14 * r.random(n))[:, None]
        w3 = 0.0022 * np.sin(3 * (a0[:, None] + turn) + 4 * th[:, None])
        P = (
            (ring * np.cos(a0[:, None] + turn))[..., None] * e1
            + (ring * np.sin(a0[:, None] + turn) * 1.05)[..., None] * e2
            + (hgt + w3)[..., None] * ax_
            + M
        )
        tail = np.zeros(n)
        loose_ = r.random(n) < 0.03
        P[loose_] += np.linspace(0, 1, k)[None, :, None] ** 2 * r.normal(0, 0.010, (loose_.sum(), 1, 3))
    else:
        Ln = st.get('plait', 300) * 0.001
        seg = 7
        n0 = 95
        Ps = []
        s0 = np.linspace(0, 1, k)
        for rope in range(3):
            for i in range(int(Ln / 0.030)):
                y0 = i * 0.030
                s = (y0 + s0 * 0.046) / Ln
                keep = s <= 1.04
                ph = rope * 2.094 + (y0 + s0 * 0.046) / 0.046 * 3.1416
                rr = 0.0115 * (1 - 0.45 * np.clip(s, 0, 1) ** 1.5)
                cx = 0.013 * np.sin(ph) * (1 - 0.4 * s)
                cz = -0.0065 * np.cos(2 * ph)
                base = np.stack([cx, -(y0 + s0 * 0.046), cz - 0.018 - 0.020 * np.exp(-(y0 + s0 * 0.046) / 0.05)], 1) + B
                an = r.uniform(0, 6.283, (n0, 1))
                ra = np.sqrt(r.random((n0, 1))) * 0.35 + 0.65
                off = np.stack([np.cos(an + s0 * 1.4) * ra * rr, np.zeros((n0, k)), np.sin(an + s0 * 1.4) * ra * rr], 2)
                Ps.append(base[None] + off)
        P = np.concatenate(Ps)
        n = len(P)
        tail = np.ones(n)
        fr_ = r.random(n) < 0.05
        P[fr_] += np.linspace(0, 1, k)[None, :, None] ** 2 * r.normal(0, 0.007, (fr_.sum(), 1, 3))
    return dict(
        P=P, w=r.uniform(0.00080, 0.00135, n), tri=np.full(n, t[0]), bar=np.tile(b[0], (n, 1)), one=np.zeros(n), g=np.zeros(n), tail=tail
    )


def wisps(sk, c, w, seed, k):
    r = np.random.default_rng(seed)
    O = []
    for sd in (1, -1):
        m = w.get('n', 14)
        o = c + np.array([sd * 0.062, 0.040, 0.058])
        q, n_, _ = sk.at(o + r.normal(0, 1, (m, 3)) * [0.004, 0.008, 0.006])
        L = w.get('L', 110) * 0.001 * r.uniform(0.6, 1.1, m)
        fl = lambda p, t: down * 1.2 + left * (sd * 0.18 * np.sin(t * 5 + sd)) - back * 0.20 * (1 - t)
        P = resample(
            grow(
                sk,
                q,
                n_,
                fl,
                lambda p, t: 0.0025 + 0.0045 * np.sin(np.pi * min(1, 0.2 + t * 0.8)),
                L,
                18,
                0.62,
                n_ * 0.5 + down * 0.6 - back * 0.2,
            ),
            L,
            k,
        )
        P = P[:1] + (P - P[:1]) * (1 - 0.6 * np.linspace(0, 1, k)[None, :, None])
        _, t, b = sk.b.near(q, 0.1)
        O.append(dict(P=frizz(P, 0.0015, seed), w=r.uniform(0.00012, 0.00024, m), tri=t, bar=b))
    J = {a: np.concatenate([o[a] for o in O]) for a in ('P', 'w', 'tri', 'bar')}
    J['one'] = np.ones(len(J['w']))
    J['g'] = np.zeros(len(J['w']))
    return J


def moustache(sk, sp, C):
    """long ones over the lip; cut with the beard if there is one"""
    q = sp['moust']
    r = np.random.default_rng(71)
    n = q.get('n', 2600)
    wd = q.get('wide', 34) * 0.001
    m = X.poly(
        X.both(
            [
                (0.500, 0.366),
                (0.470, 0.364),
                (0.448, 0.374),
                (0.432, 0.392),
                (0.440, 0.399),
                (0.455, 0.390),
                (0.472, 0.384),
                (0.487, 0.381),
                (0.500, 0.3845),
            ]
        ),
        6,
    ).astype(float)
    R, N, t, b, u = sk.roots(m, n, 71)
    n = len(R)
    k = 5
    ax = np.abs(R[:, 0])
    sx = np.where(R[:, 0] >= 0, 1.0, -1.0)
    out = sm(0.0, 0.020, ax)
    f = left * (sx * (0.30 + 1.2 * out))[:, None] + down * (1.0 - 0.45 * out)[:, None]
    f = nz(f + r.normal(0, 0.12, (n, 3)))
    f = nz(f - N * (f * N).sum(1, keepdims=True) * 0.9)
    L = q.get('L', 11) * 0.001 * r.uniform(0.7, 1.1, n) * (0.75 + 0.6 * out)
    tt = np.linspace(0, 1, k)[None, :, None]
    P = R[:, None] + (N[:, None] * (0.42 * tt - 0.34 * tt**2) + f[:, None] * tt + down * 0.10 * tt**2) * L[:, None, None]
    P = clearof(sk, P, np.linspace(0, 0.0016, k))
    return dict(
        P=P,
        w=r.uniform(0.00016, 0.00028, n),
        seed=r.random(n),
        tri=t,
        bar=b,
        ao=np.clip(np.linspace(0.45, 1.05, k)[None] * np.ones((n, 1)), 0, 1),
        g=np.ones(n),
    )


def make_hair(sp, Z, C, R):
    import hero_hair as HR

    sk = Skin(dict(P=Z['P'], T=Z['T'], U=Z['U']), Z['N'])
    hr, rm = scalp(sk, sp, C, R)
    D = dict(hair=hr, rim=rm)
    bd = sp.get('beard_n', 0)
    B = []
    if bd:
        h = HR.beard(sk, bd)
        h['g'] = np.zeros(len(h['w']))
        h['P'] = h['P'][:, :1] + (h['P'] - h['P'][:, :1]) * sp.get('beard_L', 1.0)
        B.append(h)
    if 'moust' in sp:
        B.append(moustache(sk, sp, C))
    if B:
        D['beard'] = {q: np.concatenate([h[q] for h in B]) for q in ('P', 'w', 'seed', 'tri', 'bar', 'ao', 'g')}
        D['beard']['tip'] = 0.3
    br = sp.get('brows', (1000, 1.0, 1.0))
    dy = C[1] - EYE['m'][0][1]
    w = HR.brows(sk, int(br[0]), dy=dy, thin=br[1], cut=sp.get('sex', 'm') == 'f')
    w['P'] = w['P'][:, :1] + (w['P'] - w['P'][:, :1]) * br[2]
    D['brows'] = w
    la = HR.lashes(sk, C, R0=R)
    la['P'] = la['P'][:, :1] + (la['P'] - la['P'][:, :1]) * sp.get('lash', 1.0)
    D['lashes'] = la
    return D


if __name__ == '__main__':
    from people7 import WHO
    import face_tex, pack_person

    for name in [a for a in sys.argv[1:] if a in WHO]:
        t0 = time.time()
        c0 = time.process_time()
        sp = dict(WHO[name])
        step = lambda s: print(
            '%s %s, %.1f s of work, %.0f s, %d MB'
            % (name, s, time.process_time() - c0, time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024),
            flush=True,
        )
        if 'hairl' not in sp and sp['hair']['kind'] != 'x':
            sp['hairl'] = HL.get(sp['hair'].get('line', 'round'), X.HAIRL)
        if 'notex' not in sys.argv:
            face_tex.paint(sp, name)
            step('painted')
        Z, names, rest, C, R = body(sp)
        step('shaped')
        D = make_hair(sp, Z, C, R)
        step('hair')
        pack_person.pack(name, sp, Z, D, names, C, R)
        step('packed')
