"""Arjun's body in the resting pose, metres, x left, y up, z ahead: arms and hands of one man, legs, belt and boots of another, a trunk and shoulders modelled as a fighter's, and a vest cut out of the same surface.
parts() -> dict name -> mesh (smoothed, with weights on the 80 bones of the library)"""

import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from mesh import *

G = lambda d, s: np.exp(-((d / s) ** 2))
nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def piece(M, f):  # triangles whose picture coordinates (middle) satisfy f(u, v, y)
    c = M['U'].mean(1)
    y = M['P'][M['T']][:, :, 1].mean(1)
    return sub(M, f(c[:, 0], c[:, 1], y))


def bone(M, n):
    return M['rest'][M['names'].index(n)][:3, 3]


def wsum(M, *names):
    return sum(M['W'][:, M['names'].index(n)] for n in names)


KY = np.array([0.90, 0.98, 1.05, 1.12, 1.20, 1.28, 1.34, 1.40, 1.46])
KA = np.array([0.168, 0.159, 0.152, 0.160, 0.183, 0.206, 0.212, 0.206, 0.190])
KF = np.array([0.108, 0.105, 0.103, 0.107, 0.114, 0.124, 0.130, 0.122, 0.100])
KB = np.array([0.120, 0.110, 0.101, 0.105, 0.120, 0.133, 0.136, 0.128, 0.110])


def spline(y, K):
    from scipy.interpolate import PchipInterpolator as S

    return S(KY, K)(np.clip(y, KY[0], KY[-1]))


def trunk(P):
    """push the points of a loose T-shirt onto a muscular trunk"""
    x, y, z = P.T
    z0 = np.interp(y, [0.9, 1.05, 1.2, 1.35, 1.46], [0.004, 0.004, 0.002, -0.004, -0.016])
    dx, dz = x, z - z0
    th = np.arctan2(dx, dz)
    r = np.hypot(dx, dz) + 1e-9
    a, bf, bb = spline(y, KA), spline(y, KF), spline(y, KB)
    b = np.where(np.cos(th) > 0, bf, bb)
    n = 2.35
    R = (np.abs(np.sin(th)) ** n / a**n + np.abs(np.cos(th)) ** n / b**n) ** (-1 / n)
    X = np.sin(th) * R
    ax = np.abs(X)
    front = sm(-0.1, 0.45, np.cos(th))
    rear = sm(-0.1, 0.45, -np.cos(th))
    pec = G(ax - 0.080, 0.052) * np.where(y > 1.318, G(y - 1.318, 0.062), G(y - 1.318, 0.030)) * front
    R = (
        R
        + 0.0185 * pec
        - 0.0080 * G(ax, 0.016) * sm(1.20, 1.27, y) * front
        - 0.0045 * G(ax, 0.011) * sm(1.02, 1.10, y) * sm(1.27, 1.22, y) * front
        + 0.0035 * G(ax - 0.035, 0.022) * sm(1.02, 1.08, y) * sm(1.27, 1.21, y) * front
    )
    R = (
        R
        - 0.0110 * G(ax, 0.020) * sm(0.98, 1.10, y) * rear
        + 0.0085 * G(ax - 0.050, 0.030) * sm(1.36, 1.10, y) * rear
        + 0.0105 * G(ax - 0.095, 0.045) * G(y - 1.355, 0.055) * rear
        + 0.0085 * G(ax - 0.150, 0.045) * G(y - 1.27, 0.07) * rear
    )
    return np.stack([np.sin(th) * R, y, z0 + np.cos(th) * R], 1)


def arms(P, M, w):
    """thicker round the bones: shoulder cap, biceps in front, triceps behind, a full forearm, the wrist hardly at all"""
    Q = P.copy()
    for sd, s in (('L ', 1), ('R ', -1)):
        S, E, H = bone(M, sd + 'UpperArm'), bone(M, sd + 'Forearm'), bone(M, sd + 'Hand')
        on = P[:, 0] * s > 0.12
        d1 = nz(E - S)
        L1 = np.linalg.norm(E - S)
        d2 = nz(H - E)
        L2 = np.linalg.norm(H - E)
        q = P - S
        t1 = q @ d1 / L1
        t2 = (P - E) @ d2 / L2
        up = t2 < 0
        c1 = S + np.outer(np.clip(t1, -0.3, 1.2) * L1, d1)
        c2 = E + np.outer(np.clip(t2, -0.2, 1.4) * L2, d2)
        k = sm(-0.10, 0.10, t2)[:, None]
        C = c1 * (1 - k) + c2 * k
        r = P - C
        R = np.linalg.norm(r, axis=1) + 1e-9
        fwd = r[:, 2] / R
        g1 = np.interp(t1, [-0.3, 0, 0.18, 0.36, 0.55, 0.75, 0.92, 1.05], [1.10, 1.22, 1.33, 1.32, 1.36, 1.32, 1.16, 1.12]) * (
            1 + 0.045 * np.maximum(fwd, 0) * G(t1 - 0.58, 0.22) + 0.06 * np.maximum(-fwd, 0) * G(t1 - 0.48, 0.24)
        )
        g2 = np.interp(t2, [-0.1, 0.08, 0.22, 0.38, 0.60, 0.82, 0.97, 1.10, 1.5], [1.13, 1.22, 1.30, 1.27, 1.16, 1.07, 1.05, 1.06, 1.05])
        g = g1 * (1 - k[:, 0]) + g2 * k[:, 0]
        g = 1 + (g - 1) * w
        Q = np.where(on[:, None], C + r * g[:, None], Q)
    return Q


def neckline(P, c=0.0):
    """> 0 inside the vest: a deep scoop in front, a shallower one behind, wide openings for the arms. c = move the edge outwards, metres"""
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
    mid = np.interp(y, [1.35, 1.52], [-0.004, -0.045])
    fr = sm(-0.016, 0.016, z - mid)
    n0 = 1.372 * fr + 1.418 * (1 - fr)
    h = np.clip((y - n0) / (1.505 - n0), 0, 1.3)
    xn = 0.082 * h ** (0.40 * fr + 0.46 * (1 - fr))
    f = (x - xn) * np.where(y > n0, 1 / np.sqrt(1 + (0.055 / np.maximum(h, 0.06)) ** 1.2), 1) + np.maximum(n0 - y, 0) * 0.9
    ya = [1.235, 1.262, 1.30, 1.35, 1.41, 1.47, 1.53]
    a = np.interp(y, ya, [0.24, 0.172, 0.148, 0.130, 0.121, 0.122, 0.124]) * fr + np.interp(
        y, ya, [0.24, 0.186, 0.160, 0.140, 0.126, 0.122, 0.124]
    ) * (1 - fr)
    return np.minimum(f, a - x) + c


def clip(M, F, iters=1):
    """cut the mesh along F = 0, keep F > 0. Returns the mesh and the cut as a list of edges"""
    P, T, U, K, W = M['P'], M['T'], M['U'], M['K'], M['W']
    f = F(P)
    f = np.where(np.abs(f) < 1e-7, 1e-7, f)
    s = f > 0
    n = s[T].sum(1)
    keep = n == 3
    nP = [P]
    nW = [W]
    cnt = [len(P)]
    cache = {}
    TT = [T[keep]]
    UU = [U[keep]]
    KK = [K[keep]]
    seg = []

    def pt(a, b):
        k = (min(a, b), max(a, b))
        if k not in cache:
            t = f[a] / (f[a] - f[b])
            nP.append((P[a] + (P[b] - P[a]) * t)[None])
            nW.append((W[a] + (W[b] - W[a]) * t)[None])
            cache[k] = cnt[0]
            cnt[0] += 1
        return cache[k], f[a] / (f[a] - f[b])

    for i in np.nonzero((n == 1) | (n == 2))[0]:
        t, u = T[i], U[i]
        if n[i] == 1:
            j = np.nonzero(s[t])[0][0]
            a, b, c = t[j], t[(j + 1) % 3], t[(j + 2) % 3]
            ua, ub, uc = u[j], u[(j + 1) % 3], u[(j + 2) % 3]
            p, tp = pt(a, b)
            q, tq = pt(a, c)
            TT.append([[a, p, q]])
            UU.append([[ua, ua + (ub - ua) * tp, ua + (uc - ua) * tq]])
            KK.append([K[i]])
            seg.append((p, q))
        else:
            j = np.nonzero(~s[t])[0][0]
            a, b, c = t[j], t[(j + 1) % 3], t[(j + 2) % 3]
            ua, ub, uc = u[j], u[(j + 1) % 3], u[(j + 2) % 3]
            p, tp = pt(b, a)
            q, tq = pt(c, a)
            up = ub + (ua - ub) * tp
            uq = uc + (ua - uc) * tq
            TT.append([[b, c, p], [c, q, p]])
            UU.append([[ub, uc, up], [uc, uq, up]])
            KK.append([K[i], K[i]])
            seg.append((q, p))
    O = dict(M)
    O.update(
        P=np.concatenate(nP),
        W=np.concatenate(nW),
        T=np.concatenate([np.asarray(x).reshape(-1, 3) for x in TT]).astype(int),
        U=np.concatenate([np.asarray(x, float).reshape(-1, 3, 2) for x in UU]),
        K=np.concatenate([np.asarray(x).reshape(-1) for x in KK]),
    )
    return O, seg


def chains(seg):
    nx = {}
    for a, b in seg:
        nx.setdefault(a, []).append(b)
        nx.setdefault(b, []).append(a)
    seen = set()
    L = []
    for s in sorted(nx, key=lambda k: len(nx[k])):
        if s in seen:
            continue
        c = [s]
        seen.add(s)
        while True:
            q = [b for b in nx[c[-1]] if b not in seen]
            if not q:
                break
            c.append(q[0])
            seen.add(q[0])
        L.append((np.array(c), len(nx[c[0]]) == 2))
    return [l for l in L if len(l[0]) > 6]


def tube(Q, N, r0, W, m=8, closed=True, flat=1.0, k=0, uv=(0, 0)):
    """a band along a line of points Q lying on a surface with normals N"""
    n = len(Q)
    T = nz(np.roll(Q, -1, 0) - np.roll(Q, 1, 0)) if closed else nz(np.gradient(Q, axis=0))
    B = nz(np.cross(T, N))
    N = np.cross(B, T)
    a = np.arange(m) / m * 2 * np.pi
    P = (Q[:, None] + (np.cos(a)[None, :, None] * B[:, None] + np.sin(a)[None, :, None] * N[:, None] * flat) * r0).reshape(-1, 3)
    i = np.arange(n if closed else n - 1)
    j = np.arange(m)
    I, J = np.meshgrid(i, j, indexing='ij')
    A = I * m + J
    Bb = I * m + (J + 1) % m
    C = ((I + 1) % n) * m + J
    D = ((I + 1) % n) * m + (J + 1) % m
    T_ = np.concatenate([np.stack([A, C, Bb], -1).reshape(-1, 3), np.stack([Bb, C, D], -1).reshape(-1, 3)])
    return dict(P=P, T=T_, U=np.tile(np.array(uv, float), (len(T_), 3, 1)), K=np.full(len(T_), k), W=np.repeat(W, m, 0))


def zipper(P, a, b, axis):
    """triangles between two closed rings of points, walked round together by their angle about an axis"""
    ang = lambda r: np.arctan2(P[r, 0] - axis[0], P[r, 2] - axis[1])

    def order(r):
        t = np.unwrap(ang(r))
        r = r if t[-1] > t[0] else r[::-1]
        t = np.mod(ang(r), 2 * np.pi)
        i = np.argmin(t)
        r = np.roll(r, -i)
        return r, np.mod(ang(r), 2 * np.pi)

    a, ta = order(a)
    b, tb = order(b)
    i = j = 0
    T = []
    na, nb = len(a), len(b)
    ta = np.append(ta, ta[0] + 2 * np.pi)
    tb = np.append(tb, tb[0] + 2 * np.pi)
    while i < na or j < nb:
        if j >= nb or (i < na and ta[i + 1] <= tb[j + 1]):
            T.append((a[i % na], a[(i + 1) % na], b[j % nb]))
            i += 1
        else:
            T.append((a[i % na], b[(j + 1) % nb], b[j % nb]))
            j += 1
    return np.array(T)


def collarbones(P, N):
    """what shows between shirt and vest: collar bones with the hollows above and below, the pit of the throat, the notch where shoulder and chest meet"""
    ax = np.abs(P[:, 0])
    y, z = P[:, 1], P[:, 2]
    fr = sm(-0.035, 0.0, z)
    t = np.clip((ax - 0.018) / 0.150, 0, 1)
    cy = 1.4400 + 0.030 * t + 0.006 * np.sin(t * np.pi * 2)
    d = y - cy
    on = sm(0.010, 0.024, ax) * sm(0.185, 0.150, ax) * fr * (1 - 0.9 * sm(0.046, 0.062, ax) * sm(0.134, 0.122, ax))
    o = 0.0050 * G(d, 0.0075) * on - 0.0042 * G(d - 0.019, 0.011) * on * sm(0.03, 0.06, ax) - 0.0030 * G(d + 0.020, 0.012) * on
    o -= 0.0055 * G(ax, 0.011) * G(y - 1.447, 0.012) * fr
    o -= 0.0045 * G(ax - 0.142, 0.012) * sm(1.45, 1.42, y) * sm(1.34, 1.38, y) * fr
    return P + N * o[:, None]


def parts():
    A = avatar('Male_Adult_09', (0,))
    L = avatar('Wood_Male_01', (0,))
    O = {}
    names, rest = A['names'], A['rest']
    side = lambda u: (u < 0.31) | (u > 0.69)
    legs = piece(L, lambda u, v, y: side(u) & (v < 0.44))
    x, y, z = legs['P'].T
    cx = np.sign(x) * np.interp(y, [0.05, 0.5, 0.9], [0.135, 0.112, 0.095])
    k = 0.05 * sm(0.40, 0.62, y) * sm(0.98, 0.80, y) + 0.02 * sm(0.12, 0.3, y) * sm(0.5, 0.35, y)
    legs['P'][:, 0] += (x - cx) * k
    legs['P'][:, 2] += z * k
    # the waistband sits on his own waist
    q = trunk(legs['P'] * [1, 1, 1])
    g = sm(0.86, 0.955, legs['P'][:, 1])[:, None]
    o = nz((legs['P'] - np.c_[np.zeros(len(q)), legs['P'][:, 1], np.full(len(q), 0.004)]))
    legs['P'] = legs['P'] * (1 - g) + (q + o * np.array([1, 0, 1]) * 0.0095) * g
    O['legs'] = loop(legs, 0.75)
    boots = piece(L, lambda u, v, y: (y < 0.14) & (v > 0.70) & (np.abs(u - 0.5) > 0.10) & (np.abs(u - 0.5) < 0.30))
    O['boots'] = loop(boots, 0.75)
    arm = piece(A, lambda u, v, y: side(u) & (v > 0.565) & (y > 0.5))
    arm['P'] = arms(arm['P'], A, np.ones(len(arm['P'])))
    T = piece(A, lambda u, v, y: (~side(u) & (v < 0.87) & (y > 0.84)) | side(u) & (v > 0.43) & (v < 0.57) & (y > 1.2))
    q = T['P'][T['T']]
    n_ = nz(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]))
    c_ = q.mean(1)
    bad = np.zeros(len(c_), bool)
    for sd, s in (('L ', 1), ('R ', -1)):
        S, E = bone(A, sd + 'UpperArm'), bone(A, sd + 'Forearm')
        d = nz(E - S)
        r_ = c_ - S
        ax_ = r_ @ d
        r_ = nz(r_ - np.outer(ax_, d))
        bad |= (c_[:, 0] * s > 0.24) & (
            ((n_ * r_).sum(1) < 0.45) | (ax_ > np.percentile(ax_[c_[:, 0] * s > 0.24], 97))
        )  # the turned-in hem of the sleeve
    T = sub(T, ~bad)
    P = T['P']
    N = normals(T)
    wb = sm(0.235, 0.165, np.abs(P[:, 0])) * sm(1.475, 1.40, P[:, 1])
    P1 = P - N * 0.0055
    P1 = P1 + (trunk(P) - P1) * wb[:, None]
    w2 = 1 - sm(0.24, 0.17, np.abs(P[:, 0]))
    P2 = arms(P1, A, w2)
    # upper arm: from the shoulder down its girth turns into that of the arm it meets
    for sd, s in (('L ', 1), ('R ', -1)):
        S, E = bone(A, sd + 'UpperArm'), bone(A, sd + 'Forearm')
        d = nz(E - S)
        Ln = np.linalg.norm(E - S)
        f = nz(np.array([0, 0, 1.0]) - d * d[2])
        e = np.cross(d, f)
        po = lambda X: ((X - S) @ d / Ln, np.arctan2((X - S) @ e, (X - S) @ f), np.linalg.norm((X - S) - np.outer((X - S) @ d, d), axis=1))
        ta, fa, ra = po(arm['P'])
        on = arm['P'][:, 0] * s > 0
        top = on & (ta > np.percentile(ta[on], 1) - 0.01) & (ta < 0.60) & (ta > 0.44)
        fs = np.linspace(-np.pi, np.pi, 25)
        rr = np.array([np.average(ra[top], weights=np.exp(-((np.angle(np.exp(1j * (fa[top] - q))) / 0.30) ** 2)) + 1e-9) for q in fs])
        t, f_, r = po(P2)
        m = P2[:, 0] * s > 0.19
        pr = np.interp(t, [0.1, 0.25, 0.40, 0.52, 0.7], [1.10, 1.09, 1.04, 1.00, 1.0])
        goal = np.interp(f_, fs, rr) * pr
        k = sm(0.14, 0.42, t) * m
        C = S + np.outer((P2 - S) @ d, d)
        P2 = P2 + (C + (P2 - C) * (goal / np.maximum(r, 1e-6))[:, None] - P2) * k[:, None]
    ax = np.abs(P2[:, 0])
    sg = np.sign(P2[:, 0])
    trap = G(ax - 0.085, 0.040) * sm(1.43, 1.49, P2[:, 1])
    P2[:, 1] += 0.010 * trap
    P2[:, 0] += sg * 0.008 * sm(0.10, 0.20, ax) * sm(1.30, 1.40, P2[:, 1]) * sm(0.30, 0.24, ax)
    T['P'] = P2
    R = rims(T['T'])
    hems = [r for r in R if np.abs(T['P'][r, 0]).min() > 0.22]
    Tq = lambda X, sd: (X - bone(A, sd + 'UpperArm')) @ nz(bone(A, sd + 'Forearm') - bone(A, sd + 'UpperArm'))
    keep = np.ones(len(arm['T']), bool)
    for r in hems:
        sd = 'L ' if T['P'][r, 0].mean() > 0 else 'R '
        lim = Tq(T['P'][r], sd).max() + 0.022
        keep &= ~((Tq(arm['P'], sd)[arm['T']].min(1) < lim) & (arm['P'][arm['T'], 0].mean(1) * (1 if sd == 'L ' else -1) > 0))
    arm = sub(arm, keep)
    # neck and trunk become one skin: the ring of the neck and the ring of the collar are sewn together before both are smoothed
    H = dict(np.load(HERE + '/out/control.npz'))
    T = join([T, dict(arm, K=arm['K'] * 0 + 1)])
    nT, nH = len(T['P']), len(H['P'])
    R = rims(T['T'])
    J = dict(
        P=np.concatenate([T['P'], H['P']]),
        T=np.concatenate([T['T'], H['T'] + nT]),
        U=np.concatenate([T['U'], H['U']]),
        K=np.concatenate([T['K'], H['K'] * 0 + 5]),
        W=np.concatenate([T['W'], H['W']]),
    )
    col = max((r for r in R if np.abs(T['P'][r, 0]).max() < 0.16 and T['P'][r, 1].mean() > 1.4), key=len)
    nk = [r for r in rims(H['T']) if H['P'][r, 1].mean() < 1.56][0] + nT
    print('rings', len(col), len(nk), 'collar y %.3f..%.3f' % (T['P'][col, 1].min(), T['P'][col, 1].max()))
    c0 = np.array([0, -0.020])
    Pj = J['P']
    Z = zipper(Pj, nk, col, c0)
    n_ = np.cross(Pj[Z[:, 1]] - Pj[Z[:, 0]], Pj[Z[:, 2]] - Pj[Z[:, 0]])
    out = Pj[Z].mean(1) - np.array([0, 1.50, -0.02])
    Z = Z if (n_ * (out + [0, 0.05, 0])).sum() > 0 else Z[:, [0, 2, 1]]
    uvc = {}
    tt, uu = T['T'].reshape(-1), T['U'].reshape(-1, 2)
    for v, u in zip(tt, uu):
        uvc.setdefault(v, u)
    cen = np.mean([uvc[v] for v in col], 0)
    an = lambda v: np.arctan2(Pj[v, 0] - c0[0], Pj[v, 2] - c0[1])
    ca = np.array([an(v) for v in col])
    cu = np.array([uvc[v] for v in col])
    near = lambda v: cu[np.argmin(np.abs(np.angle(np.exp(1j * (ca - an(v))))))]
    colset = set(col.tolist())
    UZ = np.array([[uvc[v] if v in colset else cen + (near(v) - cen) * 0.45 for v in t] for t in Z])
    J.update(T=np.concatenate([J['T'], Z]), U=np.concatenate([J['U'], UZ]), K=np.concatenate([J['K'], np.zeros(len(Z), int)]))
    # shoulders and arms the same way
    for sd, sg_ in (('L ', 1), ('R ', -1)):
        rs = [r for r in R if 0.2 < (Pj[r, 0] * sg_).mean() < 0.42]
        rs.sort(key=lambda r: (Pj[r, 0] * sg_).mean())
        S, E = bone(A, sd + 'UpperArm'), bone(A, sd + 'Forearm')
        d = nz(E - S)
        f = nz(np.array([0, 0, 1.0]) - d * d[2])
        e = np.cross(d, f)
        F = np.c_[(Pj - S) @ e, (Pj - S) @ d, (Pj - S) @ f]
        Z2 = zipper(F, rs[1], rs[0], (0, 0))
        n_ = np.cross(Pj[Z2[:, 1]] - Pj[Z2[:, 0]], Pj[Z2[:, 2]] - Pj[Z2[:, 0]])
        c_ = Pj[Z2].mean(1) - S
        c_ -= np.outer(c_ @ d, d)
        Z2 = Z2 if (n_ * c_).sum() > 0 else Z2[:, [0, 2, 1]]
        h_ = set(rs[0].tolist())
        hu = {v: uvc[v] for v in rs[0]}
        ph = lambda v: np.arctan2(F[v, 0], F[v, 2])
        hp = np.array([ph(v) for v in rs[0]])
        ha = np.array([hu[v] for v in rs[0]])
        nr = lambda v: ha[np.argmin(np.abs(np.angle(np.exp(1j * (hp - ph(v))))))] + [0, 0.013]
        J.update(
            T=np.concatenate([J['T'], Z2]),
            U=np.concatenate([J['U'], np.array([[hu[v] if v in h_ else nr(v) for v in t] for t in Z2])]),
            K=np.concatenate([J['K'], np.zeros(len(Z2), int)]),
        )
        sew = set(rs[0].tolist()) | set(rs[1].tolist()) | (sew if sg_ < 0 else set())
    # the collar's ring gives way: it lies on a smooth way between neck and shoulder
    E_, _, _ = edges(J['T'], len(Pj))
    nb = {}
    ring = set(col.tolist())
    for a, b in E_:
        nb.setdefault(a, []).append(b)
        nb.setdefault(b, []).append(a)
    ring |= set(nk.tolist())
    grow_ = lambda q: {b for a in q for b in nb[a]} | q
    f1 = grow_(ring)
    f2 = grow_(f1)
    for it in range(16):
        for fs_, w_ in ((f2, 0.16), (f1, 0.40)):
            fr_ = sorted(fs_)
            Pj[fr_] = (1 - w_) * Pj[fr_] + w_ * np.array([Pj[nb[a]].mean(0) for a in fr_])
    s1 = grow_(sew)
    for it in range(6):  # there and back again: smooth without getting thinner
        for w_ in (0.5, -0.53):
            fr_ = sorted(s1)
            Pj[fr_] = (1 - w_) * Pj[fr_] + w_ * np.array([Pj[nb[a]].mean(0) for a in fr_])
    J['P'] = Pj
    J = loop(loop(J, 0.5), 0.0)
    hd = J['K'] == 5
    NJ = normals(J)
    J['P'] = np.where((wsum(dict(J, names=names), 'Head', 'MJaw') > 0.5)[:, None], J['P'], collarbones(J['P'], NJ))
    NJ = normals(J)
    body = sub(dict(J, N=NJ, _v=['N']), ~hd)
    O['skin_head'] = sub(dict(J, N=NJ, _v=['N']), hd)
    O['trunk'] = body
    vest0 = sub(body, body['K'][:] == 0)
    # the vest: the same surface, a little outside, cut along its hems and bound
    N = vest0['N']
    V = dict(vest0)
    V.pop('_v')
    y = V['P'][:, 1]
    V['P'] = V['P'] + N * (0.0020 + 0.0014 * sm(1.30, 1.10, y) * sm(1.0, 1.05, y))[:, None]
    V, seg = clip(V, lambda p: np.minimum(neckline(p), p[:, 1] - 0.978))
    V['K'] = V['K'] * 0 + 1
    NV = normals(V)
    ok = [e for e in seg if V['P'][list(e), 1].mean() > 1.0]
    B = []
    for c, closed in chains(ok):
        Q = V['P'][c]
        for _ in range(8):
            Q = 0.5 * Q + 0.25 * (np.roll(Q, 1, 0) + np.roll(Q, -1, 0))
        l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.concatenate([Q, Q[:1]]), axis=0), axis=1))])
        m = max(24, int(l[-1] / 0.0065))
        t = np.linspace(0, l[-1], m, endpoint=False)
        g = lambda a: np.stack([np.interp(t, l, np.append(a[:, i], a[0, i])) for i in range(a.shape[1])], 1)
        Qn = g(Q)
        Nn = nz(g(NV[c]))
        In = nz(np.cross(nz(np.roll(Qn, -1, 0) - np.roll(Qn, 1, 0)), Nn))
        si = np.sign((neckline(Qn + In * 0.003) - neckline(Qn - In * 0.003)).mean())
        B.append(tube(Qn + In * si * 0.0042, Nn, 0.0052, g(V['W'][c]), 10, True, 0.34, 2))
    nl = neckline(body['P'])
    see = (nl < 0.010) | (np.abs(body['P'][:, 0]) > 0.25)
    O['trunk'] = sub(body, see[body['T']].any(1) & (body['P'][body['T']][:, :, 1].min(1) > (0.975 if False else 0)))
    O['vest'] = V
    O['hems'] = B
    O['names'] = names
    O['rest'] = rest
    return O


if __name__ == '__main__':
    import time, resource, sys
    from clay import clay

    t0 = time.time()
    O = parts()
    sk, cl, je, le = (0.66, 0.46, 0.34), (0.82, 0.80, 0.74), (0.28, 0.36, 0.48), (0.42, 0.25, 0.14)
    q = lambda k, c: (O[k]['P'], O[k]['T'], c, O[k].get('N'))
    L = [q('skin_head', sk), q('trunk', sk), q('vest', cl), q('legs', je), q('boots', le)] + [
        (b['P'], b['T'], (0.88, 0.86, 0.80), None) for b in O['hems']
    ]
    print({k: (len(v['P']), len(v['T'])) for k, v in O.items() if isinstance(v, dict)}, [len(b['P']) for b in O['hems']])
    c = [0, 0.93, 0]
    clay(
        L,
        sys.argv[1],
        [(20, 4, 4.4, c, 25), (180, 4, 4.4, c, 25), (12, 6, 1.5, [0, 1.42, 0], 26), (-50, 8, 1.5, [-0.12, 1.38, 0], 26)],
        (420, 800),
        msaa=2,
    )
    print(
        '%.1f s of work, %.0f s, %d MB'
        % (time.process_time(), time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024)
    )
