"""Meshes for the close-up people: weld, smooth subdivision (Loop) with closed picture seams, normals, soft shade.
A mesh M: P points (n,3)  T triangles (m,3) into P  U picture coordinates per corner (m,3,2)  W weights (n,bones) dense  K kind per triangle
"""

import numpy as np, ctypes as C, os

HERE = os.path.dirname(os.path.abspath(__file__))
_g = C.CDLL(HERE + '/geo.so')
_g.bvh_new.restype = C.c_void_p
ptr = lambda a: a.ctypes.data_as(C.c_void_p)


class BVH:
    def __init__(s, P, T):
        s.P = np.ascontiguousarray(P, np.float32)
        s.T = np.ascontiguousarray(T, np.int32)
        s.b = C.c_void_p(_g.bvh_new(ptr(s.P), len(s.P), ptr(s.T), len(s.T)))

    def __del__(s):
        try:
            _g.bvh_free(s.b)
        except Exception:
            pass

    def near(s, X, r=1.0):  # nearest points: point, triangle, barycentric weights (3)
        X = np.ascontiguousarray(X, np.float32).reshape(-1, 3)
        q = np.zeros_like(X)
        t = np.zeros(len(X), np.int32)
        uv = np.zeros((len(X), 2), np.float32)
        _g.nearest(s.b, ptr(X), len(X), C.c_float(r), ptr(q), ptr(t), ptr(uv))
        return q, t, np.stack([1 - uv.sum(1), uv[:, 0], uv[:, 1]], 1)

    def rays(s, O, D, tmin=0.0, tmax=10.0):
        O = np.ascontiguousarray(O, np.float32).reshape(-1, 3)
        D = np.ascontiguousarray(np.broadcast_to(D, O.shape), np.float32)
        t = np.zeros(len(O), np.float32)
        i = np.zeros(len(O), np.int32)
        _g.rays(s.b, ptr(O), ptr(D), len(O), C.c_float(tmin), C.c_float(tmax), ptr(t), ptr(i))
        return t, i

    def shade(s, X, N, nd=160, bias=0.0008, reach=0.25):
        X = np.ascontiguousarray(X, np.float32)
        N = np.ascontiguousarray(N, np.float32)
        i = np.arange(nd) + 0.5
        z = 1 - 2 * i / nd
        a = np.pi * (1 + 5**0.5) * i
        r = np.sqrt(1 - z * z)
        D = np.ascontiguousarray(np.stack([r * np.cos(a), z, r * np.sin(a)], 1), np.float32)
        ao = np.zeros(len(X), np.float32)
        be = np.zeros_like(X)
        _g.shade(s.b, ptr(X), ptr(N), len(X), ptr(D), nd, C.c_float(bias), C.c_float(reach), ptr(ao), ptr(be))
        return ao, be


def weld(p, tol=2e4):
    k = np.round(np.asarray(p) * tol).astype(np.int64)
    _, f, i = np.unique(k, axis=0, return_index=True, return_inverse=True)
    return f, i.reshape(-1)


def make(p, t, uv, w=None, k=None):
    f, i = weld(p)
    T = i[t]
    ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])
    u = np.unique(T[ok])
    inv = np.full(len(f), -1)
    inv[u] = np.arange(len(u))
    g = f[u]
    return dict(
        P=np.asarray(p, float)[g],
        T=inv[T[ok]],
        U=np.asarray(uv, float)[t][ok],
        W=None if w is None else np.asarray(w, float)[g],
        K=np.zeros(ok.sum(), int) if k is None else np.asarray(k)[ok],
    )


def normals(M, P=None):
    P = M['P'] if P is None else P
    T = M['T']
    a = P[T]
    n = np.zeros_like(P)
    for e in range(3):
        x = a[:, (e + 1) % 3] - a[:, e]
        y = a[:, (e + 2) % 3] - a[:, e]
        c = np.cross(x, y)
        l = np.linalg.norm(c, axis=1)
        ang = np.arctan2(l, (x * y).sum(1))
        np.add.at(n, T[:, e], c / (l[:, None] + 1e-20) * ang[:, None])
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-20)


def edges(T, n):
    E = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1)
    key = E[:, 0] * n + E[:, 1]
    u, i, c = np.unique(key, return_inverse=True, return_counts=True)
    return np.stack([u // n, u % n], 1), i.reshape(3, -1).T, c


def matrix(M, sharp=None):
    """old points -> new points of one Loop step (old ones first, then one for each edge)"""
    from scipy import sparse as sp

    T = M['T']
    n = len(M['P'])
    E, te, c = edges(T, n)
    ne = len(E)
    rows = []
    cols = []
    val = []
    b = c != 2
    if sharp is not None:
        b = b | sharp(E)

    def ad(r, q, v):
        rows.append(r)
        cols.append(q)
        val.append(np.broadcast_to(v, np.shape(r)))

    ei = np.arange(ne)
    ad(n + ei, E[:, 0], np.where(b, 0.5, 0.375))
    ad(n + ei, E[:, 1], np.where(b, 0.5, 0.375))
    for s in range(3):
        e = te[:, s]
        k = ~b[e]
        ad(n + e[k], T[k, (s + 2) % 3], 0.125)
    bv = np.zeros(n, int)
    np.add.at(bv, E[b].reshape(-1), 1)
    deg = np.zeros(n, int)
    np.add.at(deg, E.reshape(-1), 1)
    inn = bv == 0
    cr = bv == 2
    beta = np.where(deg == 3, 3 / 16, 3 / (8 * np.maximum(deg, 1)))
    i = np.arange(n)
    ad(i, i, np.where(inn, 1 - deg * beta, np.where(cr, 0.75, 1.0)))
    for a, d in ((0, 1), (1, 0)):
        k = inn[E[:, a]]
        ad(E[k, a], E[k, d], beta[E[k, a]])
        k = b & cr[E[:, a]]
        ad(E[k, a], E[k, d], 0.125)
    S = sp.csr_matrix((np.concatenate(val), (np.concatenate(rows), np.concatenate(cols))), shape=(n + ne, n))
    return S, E, te


def loop(M, keep=0.0, sharp=None):
    """one step; keep = how far the old points are held in place (0 = plain Loop, 1 = the surface goes through them)"""
    S, E, te = matrix(M, sharp)
    n = len(M['P'])
    P = M['P']
    if keep:
        Q = P.copy()
        L = S[:n]
        for _ in range(6):
            Q = Q + (P - L @ Q) * 0.8
        P = P + (Q - P) * keep
    T = M['T']
    e = te + n
    Tn = np.concatenate(
        [np.stack([T[:, 0], e[:, 0], e[:, 2]], 1), np.stack([T[:, 1], e[:, 1], e[:, 0]], 1), np.stack([T[:, 2], e[:, 2], e[:, 1]], 1), e]
    )
    U = M['U']
    m = [(U[:, 0] + U[:, 1]) / 2, (U[:, 1] + U[:, 2]) / 2, (U[:, 2] + U[:, 0]) / 2]
    Un = np.concatenate(
        [np.stack([U[:, 0], m[0], m[2]], 1), np.stack([U[:, 1], m[1], m[0]], 1), np.stack([U[:, 2], m[2], m[1]], 1), np.stack(m, 1)]
    )
    O = dict(M)
    O.update(P=S @ P, T=Tn, U=Un, K=np.tile(M['K'], 4))
    if M.get('W') is not None:
        O['W'] = S @ M['W']
    for k in M.get('_v', []):
        O[k] = S @ M[k]
    return O


def wedge(M, extra=()):
    """points as the graphics card wants them: one for each pair of point and picture coordinate"""
    T = M['T'].reshape(-1)
    u = np.round(M['U'].reshape(-1, 2) * 65535).astype(np.int64)
    kk = np.repeat(M['K'], 3)
    key = np.stack([T, u[:, 0], u[:, 1], kk], 1)
    _, f, i = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return dict(v=T[f], uv=M['U'].reshape(-1, 2)[f], k=kk[f], t=i.reshape(-1, 3))


def sub(M, keep):
    T = M['T'][keep]
    u = np.unique(T)
    inv = np.full(len(M['P']), -1)
    inv[u] = np.arange(len(u))
    O = dict(M)
    O.update(P=M['P'][u], T=inv[T], U=M['U'][keep], K=M['K'][keep])
    if M.get('W') is not None:
        O['W'] = M['W'][u]
    for k in M.get('_v', []):
        O[k] = M[k][u]
    return O


def join(L, tol=2e4):
    """several meshes into one; points in the same place become one point"""
    P = np.concatenate([m['P'] for m in L])
    o = np.cumsum([0] + [len(m['P']) for m in L])
    T = np.concatenate([m['T'] + o[i] for i, m in enumerate(L)])
    f, i = weld(P, tol)
    O = dict(P=P[f], T=i[T], U=np.concatenate([m['U'] for m in L]), K=np.concatenate([m['K'] for m in L]))
    if all(m.get('W') is not None for m in L):
        O['W'] = np.concatenate([m['W'] for m in L])[f]
    ok = (O['T'][:, 0] != O['T'][:, 1]) & (O['T'][:, 1] != O['T'][:, 2]) & (O['T'][:, 0] != O['T'][:, 2])
    O['T'] = O['T'][ok]
    O['U'] = O['U'][ok]
    O['K'] = O['K'][ok]
    return O


def rims(T):
    """open edges as closed loops of points, in the direction of the triangles"""
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])
    n = T.max() + 1
    k = E[:, 0] * n + E[:, 1]
    r = E[:, 1] * n + E[:, 0]
    o = E[~np.isin(k, r)]
    nx = {}
    for a, b in o:
        nx.setdefault(a, []).append(b)
    L = []
    while nx:
        a = next(iter(nx))
        c = [a]
        while True:
            q = nx.get(c[-1])
            if not q:
                break
            b = q.pop()
            if not q:
                del nx[c[-1]]
            if b == c[0]:
                break
            c.append(b)
        L.append(np.array(c))
    return sorted(L, key=lambda l: -len(l))


def islands(T, n):
    from scipy.sparse.csgraph import connected_components
    from scipy import sparse as sp

    e = np.concatenate([T[:, :2], T[:, 1:]])
    return connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)[1]


sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
FX = os.path.join(HERE, '..', 'fx') + '/'


def avatar(n, kinds):
    Z = np.load(FX + n + '.npz')
    t = Z['t']
    m = Z['m'][t[:, 0]]
    t = t[np.isin(m, kinds)]
    nb = len(Z['names'])
    W = np.zeros((len(Z['p']), nb))
    np.add.at(W, (np.arange(len(W))[:, None].repeat(8, 1), Z['j']), Z['w'])
    uv = Z['uv'] % 1.0001
    M = make(Z['p'], t, np.stack([uv[:, 0], 1 - uv[:, 1]], 1), W, Z['m'][t[:, 0]])
    M['names'] = [str(x) for x in Z['names']]
    M['rest'] = Z['rest']
    M['par'] = Z['par']
    return M
