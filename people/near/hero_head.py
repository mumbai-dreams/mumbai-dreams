"""Arjun's head: the bones of several men averaged, a real skull under the hair, then sculpted: strong brow, a nose that was broken once, a fighter's jaw and neck.
Nobody's portrait. head() -> control mesh M (skin island only), eyes = centre and radius"""

import numpy as np
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator
from mesh import *

BASE = 'Business_Male_06'
EYE = np.array([0.0319, 1.686, 0.0935])
G = lambda d, s: np.exp(-((d / s) ** 2))


def fit(P):  # sphere through points
    A = np.c_[2 * P, np.ones(len(P))]
    b = (P**2).sum(1)
    x = np.linalg.lstsq(A, b, rcond=None)[0]
    return x[:3], np.sqrt(x[3] + (x[:3] ** 2).sum())


def skin(n):
    M = avatar(n, (1,))
    I = islands(M['T'], len(M['P']))
    k = np.bincount(I).argmax()
    return sub(M, I[M['T'][:, 0]] == k)


def cornuv(M):  # one picture coordinate for each point (points on a seam keep the one nearer to the middle)
    U = np.full((len(M['P']), 2), 9.0)
    T = M['T'].reshape(-1)
    u = M['U'].reshape(-1, 2)
    o = np.argsort(-np.abs(u[:, 0] - 0.5))
    U[T[o]] = u[o]
    return U


def region(u, v, g=0.0):
    """1 on the face, 0 on scalp, ears, neck"""
    d = np.abs(u - 0.5)
    top = np.interp(d, [0, 0.08, 0.13, 0.17, 0.20, 0.23], [0.150, 0.155, 0.170, 0.205, 0.262, 0.31]) - g
    low = np.interp(d, [0, 0.06, 0.12, 0.18, 0.23], [0.525, 0.520, 0.495, 0.455, 0.41]) + g
    return sm(0.225 + g, 0.165 + g, d) * sm(top - 0.012, top + 0.05, v) * sm(low + 0.02, low - 0.03, v)


def head(parts=((BASE, 0.42), ('Medical_Male_01', 0.30), ('Male_Adult_15', 0.28)), sculpt=1.0, BASE=BASE, skull='Male_Adult_14', lids=1.0):
    M = skin(BASE)
    P = M['P'].copy()
    U = cornuv(M)
    inner = (U[:, 0] < 0.32) & (U[:, 1] > 0.60)  # bag of the mouth, teeth, tongue
    if skull is None:
        inner &= (P[:, 2] > -0.075) & (P[:, 1] > 1.507)  # the women's pictures have hair and neck in the same corner
    f = region(U[:, 0], U[:, 1]) * ~inner
    tot = sum(w for _, w in parts)
    acc = np.zeros_like(P)
    i = np.nonzero(f > 0.001)[0]
    for n, w in parts:
        if n == BASE:
            acc[i] += P[i] * w
            continue
        A = skin(n)
        Ua = cornuv(A)
        r = (np.abs(Ua[:, 0] - 0.5) < 0.30) & (Ua[:, 1] < 0.62)
        a = LinearNDInterpolator(Ua[r], A['P'][r])(U[i])
        b = NearestNDInterpolator(Ua[r], A['P'][r])(U[i])
        acc[i] += np.where(np.isnan(a), b, a) * w
    d = acc[i] / tot - P[i]
    P[i] += d * f[i][:, None]
    # the skull: hair will stand on it, so it must be the bone, not the haircut. The bald crown of an older man gives the measure
    if (
        skull is None
    ):  # a woman: the same bald crown, laid over her by eyes and mouth. Whatever stands off it (the bun of the library's model) goes back to the bone
        B = skin('Male_Adult_14')
        toF = lambda A: np.c_[A[:, 0] * 0.9375, (A[:, 1] - 1.6145) / 1.179 + 1.5519, A[:, 2] - 0.065]
        bv = BVH(toF(B['P']), B['T'])
        C0 = np.array([0, 1.6202, -0.060])
        ym = (P[:, 1] - 1.5519) * 1.179 + 1.6145
        zm = P[:, 2] + 0.065
        D = P - C0
        r = np.linalg.norm(D, axis=1)
        D /= r[:, None]
        t, h = bv.rays(np.broadcast_to(C0, P.shape), D, 0.02, 0.3)
        up = np.maximum(sm(1.655, 1.70, ym), sm(-0.050, -0.075, zm) * sm(1.595, 1.625, ym)) * (1 - region(U[:, 0], U[:, 1], 0.02)) * ~inner
        ear = (np.abs(P[:, 0]) > 0.0625) & (ym < 1.70) & (zm > -0.045) & (zm < 0.045)
        goal = np.minimum(np.where(h >= 0, t, r) + 0.0015, r)
        P += D * ((goal - r) * up * ~ear)[:, None]
    if skull:
        B = skin(skull)
        bv = BVH(B['P'], B['T'])
        C0 = np.array([0, 1.695, 0.005])
        D = P - C0
        r = np.linalg.norm(D, axis=1)
        D /= r[:, None]
        t, h = bv.rays(np.broadcast_to(C0, P.shape), D, 0.02, 0.3)
        up = sm(1.655, 1.70, P[:, 1]) * (1 - region(U[:, 0], U[:, 1], 0.02)) * ~inner
        ear = (np.abs(P[:, 0]) > 0.068) & (P[:, 1] < 1.70) & (P[:, 2] > -0.045) & (P[:, 2] < 0.045)
        goal = np.where(h >= 0, t, r) - 0.004 * sm(1.72, 1.79, P[:, 1])
        goal = np.minimum(goal, r)
        P += D * ((goal - r) * up * ~ear)[:, None]
    M['P'] = P
    if sculpt:
        carve(M, U, inner, sculpt)
    # at rest the lids hang a little lower than the library has them, and the lips touch
    w = lambda n: M['W'][:, M['names'].index(n)][:, None]
    for sd in 'LR':
        M['P'] += w(sd + 'EyeBlinkTop') * [0, -0.0019 * lids, 0.0004 * lids] + w(sd + 'EyeBlinkBottom') * [0, 0.0012 * lids, 0]
    M['P'] += (
        w('MBottomLip') * [0, 0.0011, -0.0002] + w('MUpperLip') * [0, -0.0009, 0] + (w('LMouthBottom') + w('RMouthBottom')) * [0, 0.0007, 0]
    )
    return M, U, inner


def carve(M, U, inner, k):
    """places measured in the resting pose, metres: x left, y up, z ahead"""
    P = M['P']
    x, y, z = P.T.copy()
    ax = np.abs(x)
    s = np.sign(x)
    fr = sm(0.02, 0.07, z) * ~inner
    N = normals(M)
    q = lambda c, r: np.exp(-(((np.c_[ax, y, z] - c) / r) ** 2).sum(1)) * ~inner
    one = lambda c, r: np.exp(-(((P - c) / r) ** 2).sum(1)) * ~inner
    mv = np.zeros_like(P)
    # brow ridge, heavier to the outside; the forehead leans back a little
    b = q([0.026, 1.7065, 0.118], [0.030, 0.0085, 0.03]) * fr
    mv += N * (b * 0.0032)[:, None]
    mv[:, 2] -= 0.0025 * sm(1.72, 1.765, y) * fr
    # eyes set a touch deeper under it
    e = q([0.032, 1.692, 0.112], [0.020, 0.012, 0.02]) * fr
    mv[:, 2] -= 0.0010 * e
    # nose: broader at the root, a bump where it was broken, then the bridge runs a little to his left
    n = G(ax, 0.012) * fr
    bump = n * G(y - 1.6765, 0.0085)
    mv[:, 2] += 0.0026 * bump
    mv[:, 0] += 0.0026 * G(ax, 0.016) * fr * sm(1.640, 1.668, y) * sm(1.703, 1.684, y)
    mv[:, 0] += s * 0.0012 * q([0.0085, 1.678, 0.125], [0.007, 0.016, 0.02])
    mv[:, 0] -= 0.0010 * G(ax, 0.018) * fr * G(y - 1.648, 0.010)
    w = q([0.0165, 1.6455, 0.124], [0.010, 0.008, 0.016])
    mv[:, 0] += s * 0.0010 * w
    # cheekbones forward and out, cheeks lean below them
    c = q([0.050, 1.668, 0.094], [0.018, 0.013, 0.026])
    mv += N * (c * 0.0026)[:, None]
    h = q([0.047, 1.630, 0.092], [0.016, 0.017, 0.026])
    mv -= N * (h * 0.0030)[:, None]
    # jaw: wide at the corner, square chin
    j = q([0.060, 1.6015, 0.048], [0.017, 0.020, 0.032])
    mv[:, 0] += s * 0.0058 * j
    j2 = q([0.043, 1.5815, 0.088], [0.022, 0.013, 0.026])
    mv[:, 0] += s * 0.0030 * j2
    mv[:, 1] -= 0.0010 * j2
    ch = q([0.013, 1.5735, 0.124], [0.016, 0.012, 0.02])
    mv[:, 2] += 0.0030 * ch
    mv[:, 1] -= 0.0012 * ch
    cl = one([0, 1.574, 0.131], [0.0035, 0.008, 0.012])
    mv[:, 2] -= 0.0010 * cl
    # the neck of a wrestler: thicker all round, more so at the sides and the nape
    ny = sm(1.590, 1.535, y) * ~inner * sm(0.135, 0.10, np.hypot(x, z - 0.0))
    nape = sm(1.625, 1.56, y) * sm(0.0, -0.05, z)
    cz = 0.004 + (y - 1.50) * 0.33
    dx, dz = x, z - cz
    a = np.arctan2(ax, dz)
    g = 1 + ny * (0.10 + 0.075 * np.sin(np.clip(a, 0, np.pi)) ** 2)
    mv[:, 0] += dx * (g - 1)
    mv[:, 2] += dz * (g - 1) * np.where(dz < 0, 1.0, 0.55) - 0.006 * nape
    # ears a wrestler has: rims a little thick
    er = (ax > 0.070) & (np.abs(z - 0.003) < 0.035) & (y > 1.63) & (y < 1.715)
    mv[er] += (N * 0.0007)[er]
    P += mv * k
    M['P'] = P


def eyes(n=BASE):
    M = avatar(n, (1,))
    I = islands(M['T'], len(M['P']))
    k = [i for i in np.unique(I) if (I == i).sum() < 200]
    return [fit(M['P'][I == i]) for i in k]
