"""Hair as strands: roots spread over the skin where a mask says so, grown step by step along a flow, held at a height above the skull, gathered into locks.
A set S: P points (n,k,3), w width (n,), g group, seed, tri and bar = where each root sits, ao soft shade (n,k)"""

import numpy as np
from mesh import *

nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


class Skin:
    def __init__(s, A, N):
        s.A = A
        s.P = A['P']
        s.T = A['T']
        s.N = N
        s.U = A['U']
        s.b = BVH(s.P, s.T)

    def at(s, X):  # nearest point of the skin, its smooth normal, signed height
        q, t, w = s.b.near(X, 0.5)
        n = nz((s.N[s.T[t]] * w[..., None]).sum(1))
        return q, n, ((X - q) * n).sum(1)

    def roots(s, mask, n, seed=1, H=None):
        """n roots, as many as the mask (picture, 0..1) is bright"""
        r = np.random.default_rng(seed)
        a = s.P[s.T]
        ar = np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1)
        S = mask.shape[0]
        look = lambda u: mask[np.clip((u[:, 1] * S).astype(int), 0, S - 1), np.clip((u[:, 0] * S).astype(int), 0, S - 1)]
        md = look(s.U.mean(1))
        p = ar * np.maximum(md, look(s.U.reshape(-1, 2)).reshape(-1, 3).max(1))
        m = int(n * 2.2) + 50
        t = r.choice(len(p), m, p=p / p.sum())
        b = r.random((m, 2))
        f = b.sum(1) > 1
        b[f] = 1 - b[f]
        w = np.stack([1 - b.sum(1), b[:, 0], b[:, 1]], 1)
        u = (s.U[t] * w[..., None]).sum(1)
        k = r.random(m) < look(u) / np.maximum(1e-6, np.maximum(md, look(s.U.reshape(-1, 2)).reshape(-1, 3).max(1))[t])
        t, w, u = t[k][:n], w[k][:n], u[k][:n]
        return (s.P[s.T[t]] * w[..., None]).sum(1), nz((s.N[s.T[t]] * w[..., None]).sum(1)), t, w, u


def resample(P, L, k):
    """cut every path at its own length and put k points on it, evenly"""
    d = np.linalg.norm(np.diff(P, axis=1), axis=2)
    c = np.concatenate([np.zeros((len(P), 1)), np.cumsum(d, 1)], 1)
    L = np.minimum(L, c[:, -1] * 0.999)
    t = np.linspace(0, 1, k)[None] * L[:, None]
    i = np.clip((c[:, None, :] <= t[..., None]).sum(2) - 1, 0, P.shape[1] - 2)
    j = np.arange(len(P))[:, None]
    f = ((t - c[j, i]) / np.maximum(c[j, i + 1] - c[j, i], 1e-9))[..., None]
    return P[j, i] * (1 - f) + P[j, i + 1] * f


def grow(sk, R, N, flow, height, L, steps=16, stiff=0.55, first=None, clear=0.0012):
    """from the roots: flow(p, t) = wished direction, height(p, t) = wished distance from the skin"""
    P = [R.copy()]
    d = nz(N * 0.8 + flow(R, 0.0) * 0.6) if first is None else nz(first)
    h = L / steps
    p = R.copy()
    for i in range(steps):
        t = (i + 0.5) / steps
        q, n, a = sk.at(p)
        f = flow(p, t)
        f = nz(f - n * (f * n).sum(1, keepdims=True) * 0.92)
        g = height(p, t)
        up = np.clip((g - a) / np.maximum(h, 1e-5) * 0.55, -0.9, 1.2)
        d = nz(d * stiff + nz(f + n * up[:, None]) * (1 - stiff))
        p = p + d * h[:, None]
        q, n, a = sk.at(p)
        lo = clear + 0.0
        bad = a < lo
        p[bad] = q[bad] + n[bad] * lo
        P.append(p.copy())
    return np.stack(P, 1)


def locks(P, n, seed, pull, power=1.4, spread=0.35, curl=0.0, turns=1.1, size=None):
    """gather the paths into n locks: the ends come together, each lock with its own slow wave"""
    from scipy.spatial import cKDTree

    r = np.random.default_rng(seed)
    k = P.shape[1]
    n = min(n, max(1, len(P) // 4))
    c = r.choice(len(P), n, replace=False)
    mid = P[:, k // 3]
    feat = np.concatenate([P[:, 0], mid * 0.7], 1)
    _, g = cKDTree(feat[c]).query(feat)
    G = P[c][g]
    t = np.linspace(0, 1, k)[None, :, None]
    st = np.clip(pull * r.uniform(0.55, 1.25, n)[g], 0, 0.96)[:, None, None] * t**power
    off = P - G
    O = G + off * (1 - st) + off * 0
    O = O * 1.0
    if curl:
        a = r.uniform(0, 6.28, n)[g][:, None]
        T = nz(np.gradient(G, axis=1))
        up = nz(np.cross(T, np.broadcast_to([0.3, 0.2, 1.0], T.shape)))
        si = np.cross(T, up)
        am = (curl * r.uniform(0.3, 1.6, n)[g])[:, None] * t[..., 0] ** 0.9
        f = r.uniform(0.75, 1.35, n)[g][:, None] * turns * 6.283
        O = O + up * (am * np.sin(f * t[..., 0] + a))[..., None] + si * (am * 0.8 * np.cos(f * t[..., 0] * 0.83 + a * 1.7))[..., None]
    return O, g


def frizz(P, amp, seed):
    r = np.random.default_rng(seed)
    n, k, _ = P.shape
    t = np.linspace(0, 1, k)
    O = np.zeros_like(P)
    # never more waves than the points of a strand can carry, or it turns into a zigzag
    for f, a in (((1.3, 1.0), (2.9, 0.5), (5.1, 0.25)) if k > 24 else ((0.75, 1.0), (1.65, 0.45))):
        O += np.sin(t[None, :, None] * f * 6.283 + r.uniform(0, 6.283, (n, 1, 3))) * a
    return P + O * (amp[:, None, None] if np.ndim(amp) else amp) * t[None, :, None] ** 0.8


def clearof(sk, P, d):
    s = P.shape
    q, n, a = sk.at(P.reshape(-1, 3))
    dd = np.broadcast_to(np.asarray(d, float), s[:2]).reshape(-1)
    k = a < dd
    X = P.reshape(-1, 3).copy()
    X[k] += (n * (dd - a)[:, None])[k]
    return X.reshape(s)


def shade(sk, P, w, cell=0.004, reach=6, k=1.0):
    """how deep each point lies inside the hair: hair counted in small boxes, then looked through outwards"""
    from scipy.ndimage import gaussian_filter, map_coordinates

    lo = P.reshape(-1, 3).min(0) - 0.02
    hi = P.reshape(-1, 3).max(0) + 0.02
    n = np.ceil((hi - lo) / cell).astype(int)
    m = P[:, 1:] * 0.5 + P[:, :-1] * 0.5
    l = np.linalg.norm(P[:, 1:] - P[:, :-1], axis=2) * w[:, None]
    i = ((np.concatenate([m, P[:, 1:]], 1) - lo) / cell).astype(int).reshape(-1, 3)
    D = np.zeros(n)
    np.add.at(D, tuple(i.T), np.tile(l, (1, 2)).reshape(-1) * 0.5)
    D = gaussian_filter(D / cell**3 * 1.0, 0.9)
    X = P.reshape(-1, 3)
    _, nr, a = sk.at(X)
    s = np.zeros(len(X))
    for j in range(reach):
        s += map_coordinates(D, ((X + nr * cell * (j + 0.8) - lo) / cell).T, order=1)
    return np.exp(-s * cell * k).reshape(P.shape[:2])


def ribbon(S, side=2):
    """what the graphics card gets: two points for every point of a strand"""
    P = S['P']
    n, k, _ = P.shape
    T = nz(np.gradient(P, axis=1))
    r = lambda a: np.repeat(a.reshape(n * k, -1), 2, 0)
    t = np.linspace(0, 1, k)
    sd = np.tile([-1.0, 1.0], n * k)
    w = S['w'][:, None] * np.ones(k)
    tp = S.get('tip', 0.25)
    w = w * np.where(t < 0.55, 1, 1 - (1 - tp) * np.maximum((t - 0.55) / 0.45, 0) ** 1.3) * np.minimum(1, 0.55 + t * 6)
    i = np.arange(n)[:, None] * k + np.arange(k - 1)[None]
    i = i.reshape(-1) * 2
    tri = np.concatenate([np.stack([i, i + 1, i + 2], 1), np.stack([i + 1, i + 3, i + 2], 1)], 1).reshape(-1, 3)
    return tri, r(P), np.c_[r(T), sd], np.c_[r(w), r(np.tile(t, (n, 1))), r(np.tile(S['seed'][:, None], (1, k))), r(S['ao'])]
