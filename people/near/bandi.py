"""Two sleeveless pieces cut anew on the body they are worn over: the waistcoat with a stand-up collar over a kurta (part bandi), with a front edge that lies over the other, collar, buttons, pockets and edges that have a thickness, and the bright vest of builders, sweepers and guards (part vest_hv) with its shining bands.
python3 bandi.py [out.json]   replaces them in build/people.json in four steps of detail; running it again gives the same result   (about 8 s, 150 MB)
"""

import sys, os, json, base64, gzip

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = HERE + '/../../'
import numpy as np
from mesh import BVH, weld, rims, normals

U = 6.2564e-5
nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
F = ROOT + 'build/people.json'
D = json.load(open(F))
raw = bytearray(gzip.decompress(base64.b64decode(D['bin'])))
PP = {p['n']: p for p in D['h']['parts']}
part = PP['bandi']
COL = dict(p=(np.int16, 3), k=(np.int16, 1), n=(np.int8, 4), u=(np.uint16, 2), j=(np.uint8, 4), w=(np.uint8, 4), c=(np.uint8, 4))
if part.get('cut') and part['cut'][1] == len(raw):
    del raw[part['cut'][0] :]  # the last time's arrays, if nothing has been written behind them since


def und(T, o, n, c):
    a = np.cumsum(np.frombuffer(bytes(raw[o : o + n * c * np.dtype(T).itemsize]), T).reshape(c, n).astype(np.int64), 1)
    b = np.iinfo(T).bits
    s = np.iinfo(T).min < 0
    a = (a + (1 << b - 1)) % (1 << b) - (1 << b - 1) if s else a % (1 << b)
    return a.T


def dl(a, T):
    a = np.asarray(a).astype(np.int64).reshape(len(a), -1).T
    d = np.diff(a, axis=1, prepend=0)
    return (d & ((1 << np.iinfo(T).bits) - 1)).astype('u%d' % np.dtype(T).itemsize).tobytes()


def source(name):  # the body below the cloth
    global SRC, P, T, J, W, FAT, WW, body, full, T_full, MESH, MC
    SRC = name
    l = PP[name]['lod'][0]
    v = l['v']
    P = und(np.int16, l['p'], v, 3) * U
    T = (und(np.int16, l['t'], l['i'], 1)[:, 0] % 65536).reshape(-1, 3)
    J = und(np.uint8, l['j'], v, 4)
    W = und(np.uint8, l['w'], v, 4) / 255.0
    FAT = und(np.int8, l['n'], v, 4)[:, 3]
    # bones of arms, legs and head give way to the ones of the trunk; the skirt of the coat goes a little with the thighs
    WW = np.zeros((v, 55))
    np.add.at(WW, (np.arange(v)[:, None].repeat(4, 1), J), W)
    arm = WW[:, [7, 8, 9, 11, 12, 13]].sum(1) + WW[:, 22:].sum(1)
    for a, b in ((7, 6), (8, 6), (9, 6), (11, 10), (12, 10), (13, 10), (4, 3), (5, 3), (15, 14), (19, 18)):
        WW[:, b] += WW[:, a]
        WW[:, a] = 0
    WW[:, 22:] = 0
    WW /= WW.sum(1, keepdims=True) + 1e-9
    tr = T[(arm[T] < 0.5).all(1) & (np.abs(P[T][:, :, 0]) < 0.235).all(1) & (P[T][:, :, 1] > 0.70).all(1)]
    body = BVH(P, tr)
    full = BVH(P, T[(P[T][:, :, 1] > 0.70).all(1)])
    T_full = full.T
    MESH = [body]
    MC = [None] + [coarse(q) for q in (1, 2, 3)]


# the coarser steps of the kurta stand out further here and there: the coat of the same step has to clear them too
def coarse(q):
    m = PP[SRC]['lod'][q]
    n = m['v']
    p = und(np.int16, m['p'], n, 3) * U
    t = (und(np.int16, m['t'], m['i'], 1)[:, 0] % 65536).reshape(-1, 3)
    j = und(np.uint8, m['j'], n, 4)
    w = und(np.uint8, m['w'], n, 4) / 255.0
    a = (w * (np.isin(j, (7, 8, 9, 11, 12, 13)) | (j > 21))).sum(1)
    return BVH(p, t[(a[t] < 0.5).all(1) & (np.abs(p[t][:, :, 0]) < 0.245).all(1) & (p[t][:, :, 1] > 0.60).all(1)])


def hit(O, D_):
    return np.fmax.reduce([hit_(b, O, D_) for b in MESH])


def hit_(body, O, D_):
    t, i = body.rays(O + D_ * 0.8, -D_)
    return np.where(
        (i < 0) | (t > 0.765), np.nan, 0.8 - t
    )  # how far the outermost cloth is from O in the direction D; through the hole of a sleeve one would see the other side of the body


def fill(R):  # where no cloth was met (under the arms): smoothly from what lies round it. Rows run downwards, columns round the body
    m = np.isnan(R)
    X = np.where(m, np.nanmean(R, 1, keepdims=True), R)
    for _ in range(400):
        q = np.pad(X, 1, mode='edge')
        a = (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) / 4
        X = np.where(m, a, X)
    return X


def soften(X, n, k=0.5):
    for _ in range(n):
        q = np.pad(X, ((1, 1), (1, 1)) + ((0, 0),) * (X.ndim - 2), mode='edge')
        X = X * (1 - k) + k * (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) / 4
    return X


CO = np.array([0, 1.30, -0.02])
HEM = 0.855
NECKF = lambda f: np.interp(np.abs(f), np.radians([0, 20, 45, 70, 90, 135, 180]), [1.487, 1.493, 1.516, 1.538, 1.546, 1.551, 1.551])
NZ = 0.003
OFF = 0.0125
LIFT = 0.0


def grid(nf, n1, n2, over):
    """rows from the neckline over shoulders and chest down to the hem, columns from the left front edge round the back to the right one"""
    e = 0.012 * over
    ph = np.linspace(0, 1, nf)
    ph = np.pi * 2 * (ph + 0.035 * np.sin(ph * 2 * np.pi) * 0)
    dirh = lambda f: np.stack([np.sin(f), 0 * f, np.cos(f)], -1)
    yf = NECKF(np.minimum(ph, 2 * np.pi - ph))
    O = np.stack([0 * ph, yf + 0.012, 0 * ph + NZ], 1)
    r = hit(O, dirh(ph))
    r = np.where(np.isnan(r), np.interp(np.arange(nf), np.flatnonzero(~np.isnan(r)), r[~np.isnan(r)]), r)
    r = np.convolve(np.r_[r[-3:-1], r, r[1:3]], [0.1, 0.2, 0.4, 0.2, 0.1], 'valid')
    A = np.stack([0 * ph, yf, 0 * ph + NZ], 1) + dirh(ph) * (r + 0.0075 + LIFT * 0.5)[:, None]
    d0 = nz(A - CO)
    el0 = np.arcsin(np.clip(d0[:, 1], -1, 1))
    az0 = np.unwrap(np.arctan2(d0[:, 0], d0[:, 2]))
    R = []
    Ds = []
    Os = []
    for i in range(1, n1 + n2 + 1):
        if i <= n1:
            t = i / n1
            el = el0 * (1 - t)
            az = az0 * (1 - sm(0, 1, t)) + ph * sm(0, 1, t) if abs(az0[nf // 2] - ph[nf // 2]) < 1 else ph
            d = np.stack([np.cos(el) * np.sin(az), np.sin(el), np.cos(el) * np.cos(az)], 1)
            O = np.tile(CO, (nf, 1))
        else:
            y = 1.30 + (HEM - 1.30) * (i - n1) / n2
            d = dirh(ph)
            O = np.tile([0, y, -0.02], (nf, 1))
        Ds.append(d)
        Os.append(O)
        R.append(hit(O, d))
    Ds = np.array(Ds)
    Os = np.array(Os)
    R = np.array(R)
    far = np.abs((Os + Ds * R[..., None])[..., 0]) > 0.232
    R = np.where(far, np.nan, R)
    R = fill(R)
    lo = R[n1:]
    # it hangs from chest and belly: further down it never comes closer to the body again than a little
    for i in range(1, len(lo)):
        lo[i] = np.maximum(lo[i], lo[i - 1] - 0.0035 * (0.45 / n2) / 0.03)
    R = soften(R, max(1, nf // 24))
    X = Os + Ds * (R + OFF + LIFT)[..., None]
    X[0] = X[0] * 0.6 + 0.4 * (A + X[1]) / 2
    X = np.concatenate([A[None], X])
    return X, ph


def cut(P_, T_, f, A):
    """keeps what has f > 0; the edge runs through the triangles"""
    P_ = list(P_)
    f = list(f)
    A = [list(a) for a in A]
    E = {}
    out = []

    def mid(i, j):
        k = (min(i, j), max(i, j))
        if k not in E:
            t = f[k[0]] / (f[k[0]] - f[k[1]])
            t = min(max(t, 0.02), 0.98)
            E[k] = len(P_)
            P_.append(P_[k[0]] * (1 - t) + P_[k[1]] * t)
            f.append(0.0)
            [a.append(a[k[0]] * (1 - t) + a[k[1]] * t) for a in A]
        return E[k]

    for t in T_:
        s = [f[i] > 0 for i in t]
        n = sum(s)
        if n == 3:
            out.append(list(t))
        elif n == 1:
            a = s.index(True)
            i, j, k = t[a], t[(a + 1) % 3], t[(a + 2) % 3]
            out.append([i, mid(i, j), mid(i, k)])
        elif n == 2:
            a = s.index(False)
            i, j, k = t[a], t[(a + 1) % 3], t[(a + 2) % 3]
            p, q = mid(i, j), mid(i, k)
            out += [[p, j, k], [p, k, q]]
    T_ = np.array(out)
    u = np.unique(T_)
    inv = np.full(len(P_), -1)
    inv[u] = np.arange(len(u))
    return np.array(P_)[u], inv[T_], [np.array(a)[u] for a in A]


def weights_at(X):
    q, t, b = full.near(X, 0.2)
    B = (WW[T_full[t]] * b[..., None]).sum(1)
    return B / B.sum(1, keepdims=True), (FAT[T_full[t]] * b).sum(1)


def panel(X, uv, paint=1.0):  # a sheet of rows and columns
    m, n = X.shape[:2]
    I = np.arange(m * n).reshape(m, n)
    a, b, c, d = I[:-1, :-1].ravel(), I[1:, :-1].ravel(), I[1:, 1:].ravel(), I[:-1, 1:].ravel()
    return (
        X.reshape(-1, 3),
        np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)]),
        uv.reshape(-1, 2),
        np.full(m * n, float(paint)),
    )


def rim(P_, T_, uv, th, paint=0.78):
    """the edge turned in: a narrow strip along every open edge, so that the cloth has a thickness"""
    f, i = weld(P_)
    N = normals(dict(P=P_[f], T=i[T_]))
    out = []
    for r in rims(i[T_]):
        c = P_[f][r]
        n = N[r]
        k = len(r)
        X = np.stack([c, c - n * th])
        a = np.arange(k)
        b = (a + 1) % k
        t = np.concatenate([np.stack([a, b, a + k], 1), np.stack([b, b + k, a + k], 1)])
        u = uv[f][r]
        out.append((X.reshape(-1, 3), t, np.concatenate([u, u + 0.004]), np.full(2 * k, paint)))
    return out


def disc(c, n, r, seg=8, th=0.0028):  # a button, a little domed
    n = nz(n)
    a = nz(np.cross(n, [0, 1, 0.02]))
    b = np.cross(n, a)
    g = np.arange(seg) * 2 * np.pi / seg
    ring = c + (np.cos(g)[:, None] * a + np.sin(g)[:, None] * b) * r
    X = np.concatenate([[c + n * th], ring + n * th * 0.65, ring - n * 0.002])
    i = np.arange(seg)
    j = (i + 1) % seg
    T_ = np.concatenate(
        [np.stack([i * 0, 1 + i, 1 + j], 1), np.stack([1 + i, 1 + seg + i, 1 + j], 1), np.stack([1 + j, 1 + seg + i, 1 + seg + j], 1)]
    )
    return X, T_, np.tile([1.5, 1.5], (len(X), 1)) + X[:, :2] * 0.2, np.full(len(X), 0.30)


def make(nf, n1, n2, fine, bright=False):
    X, ph = grid(nf, n1, n2, fine and not bright)
    L = []
    d = np.zeros((len(X), nf))
    d[:, 1:] = np.cumsum(np.linalg.norm(np.diff(X, axis=1), axis=2), 1)
    s = np.zeros((len(X), nf))
    s[1:] = np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=2), 0)
    mid = d[:, -1:] / 2
    uv = np.stack([(d - mid) / 0.5 + 1.5, (1.5 - s) / 0.5 - 0.5], -1)
    if fine and not bright:  # the left front lies over the right one: both edges go a finger's breadth over the middle
        o = 0.013
        w = np.exp(-((np.minimum(d, d[:, -1:] - d) / 0.03) ** 2))
        X = X.copy()
        X[:, 0, 0] -= o
        X[:, 1, 0] -= o * 0.35
        X[:, -1, 0] += o
        X[:, -2, 0] += o * 0.35
        out = nz((X[:, 0] - [0, 0, -0.02]) * [0, 0, 1])
        X[:, 0] += out * 0.0045
        X[:, 1] += out * 0.0022
        X[:, 2] += out * 0.0012
        X[:, -1] -= out * 0.0025
        X[:, -2] -= out * 0.0018
        X[:, -3] -= out * 0.0006
    p, t, u, c = panel(X, uv)
    x = np.abs(p[:, 0])
    y = p[:, 1]
    g = np.sqrt(((x - 0.235) / 0.075) ** 2 + ((y - 1.405) / 0.172) ** 2) - 1
    g = np.where((x > 0.230) & (y > 1.26), -1.0, g)
    if bright:
        g = np.minimum(
            g,
            np.where(
                y > 1.30,
                np.where(
                    p[:, 2] > 0.0,
                    np.maximum(x / np.maximum((y - 1.305) * 0.50, 1e-3) - 1, np.hypot(x / 0.086, (y - 1.62) / 0.20) - 1),
                    np.hypot(x / 0.086, (p[:, 2] + 0.055) / 0.055) - 1,
                ),
                9.0,
            ),
        )  # cut out in a V in front, round behind
    p, t, (u, c) = cut(p, t, g, [u, c])
    u = np.array(u)
    if fine:  # the edge of the arm hole runs round, not in steps
        f, i = weld(p)
        q = p[f].copy()
        for r in rims(i[t]):
            if os.environ.get('DBG'):
                print(
                    'edge',
                    len(r),
                    q[r].min(0).round(3),
                    q[r].max(0).round(3),
                    'longest step %.3f' % np.linalg.norm(q[r] - np.roll(q[r], 1, 0), axis=1).max(),
                )
            a = np.abs(q[r][:, 0]) > (0.10 if not bright else 0.004)
            a &= q[r][:, 1] > (1.18 if not bright else 1.24)
            for _ in range(6):
                e = q[r]
                q[r] = np.where(a[:, None], e * 0.5 + (np.roll(e, 1, 0) + np.roll(e, -1, 0)) * 0.25, e)
        p = q[i]
    L.append((p, t, u, c))
    if bright:  # the bands lie a millimetre above the cloth, the turned edge below it
        f, i = weld(p)
        n = normals(dict(P=p[f], T=i[t]))[i]
        z = [0]
        for lo, hi, up in ((1.000, 1.050, 0), (1.160, 1.210, 0), (0.082, 0.125, 1)):
            a = p[:, 1] if not up else np.where(p[:, 1] > 1.21, np.abs(p[:, 0]), -9.0)
            q, k, (m, w) = cut(p, t, a - lo, [n, u])
            a = q[:, 1] if not up else np.abs(q[:, 0])
            q, k, (m, w) = cut(q, k, hi - a, [m, w])
            L.append((q + nz(m) * (0.0016 if fine else 0.004), k, w, np.ones(len(q))))
            z.append(1)
        if fine:
            k = rim(p, t, u, 0.006)
            L += k
            z += [0] * len(k)
        P_ = [q[0] for q in L]
        o = np.cumsum([0] + [len(q) for q in P_])
        N_ = []
        for k, q in enumerate(L):
            f, i = weld(q[0])
            m = normals(dict(P=q[0][f], T=i[q[1]]))[i]
            if k < 4 and (m * (q[0] - np.c_[q[0][:, 0] * 0, q[0][:, 1], np.full(len(q[0]), -0.02)])).sum() < 0:
                L[k] = (q[0], q[1][:, ::-1], q[2], q[3])
                m = -m
            N_.append(m)
        return (
            np.concatenate(P_),
            np.concatenate([q[1] + o[k] for k, q in enumerate(L)]),
            np.concatenate([q[2] for q in L]),
            np.concatenate([q[3] for q in L]),
            np.concatenate(N_),
            None,
            np.concatenate([np.full(len(q[0]), 1024 + z[k]) for k, q in enumerate(L)]),
        )
    # collar: a band that stands round the neck, open in front, its corners rounded
    nc = {2: 41, 1: 41, 0: max(9, nf // 2 | 1)}[int(fine) + (nf > 60)]
    f = np.linspace(0.075 if fine else 0.10, 2 * np.pi - (0.075 if fine else 0.10), nc)
    a = np.minimum(f, 2 * np.pi - f)
    yf = NECKF(a) - 0.009
    O = np.stack([0 * f, yf + 0.014, 0 * f + NZ], 1)
    h = np.stack([np.sin(f), 0 * f, np.cos(f)], 1)
    r = hit(O, h)
    ok = ~np.isnan(r)
    r = np.interp(f, f[ok], r[ok])
    r = np.convolve(np.r_[r[1], r, r[-2]], [0.25, 0.5, 0.25], 'valid') + 0.0065 + LIFT * 0.4
    hi = 0.038 * np.sqrt(np.clip(1 - np.clip(1 - (a - f[0]) * 0.075 / 0.016, 0, 1) ** 2, 0, 1)) + 0.002
    rows = 4 if fine else 2
    Y = np.linspace(0, 1, rows)
    C = np.stack([np.stack([0 * f, yf + hi * q, 0 * f + NZ], 1) + h * (r + 0.0035 * (1 - q) ** 2 - 0.0015 * q)[:, None] for q in Y[::-1]])
    uc = np.stack([np.tile((f - np.pi) * 0.075 / 0.5 + 1.5, (rows, 1)), np.tile((Y[::-1] * 0.035 / 0.5 + 1.2)[:, None], (1, nc))], -1)
    L.append(panel(C, uc, 0.97))
    if fine:
        for q in list(L):
            L += rim(q[0], q[1], q[2], 0.0065)
        b = BVH(L[0][0], L[0][1])
        for y in (1.455, 1.355, 1.255, 1.155, 1.055):
            tt, i = b.rays(np.array([[-0.001, y, 1.0]]), np.array([[0, 0, -1.0]]))
            z = 1.0 - tt[0]
            q = L[0][0][L[0][1][i[0]]]
            n = nz(np.cross(q[1] - q[0], q[2] - q[0]))
            n = n if n[2] > 0 else -n
            L.append(disc(np.array([-0.001, y, z]), n, 0.0072))
        # three pockets with a turned edge: one on the heart side, two at the hips
        for cx, cy, wd, tilt in ((0.095, 1.285, 0.088, 0.10), (0.105, 1.02, 0.125, 0.16), (-0.105, 1.02, 0.125, -0.16)):
            m = 6
            s_ = np.linspace(-0.5, 0.5, m)
            xx = cx + s_ * wd
            yy = cy + s_ * wd * tilt
            G = []
            for up, lift in ((0.0075, -0.002), (0.0062, 0.0034), (-0.0062, 0.0034), (-0.0075, -0.002)):
                tt, i = b.rays(np.stack([xx, yy + up, xx * 0 + 1.0], 1), np.array([[0, 0, -1.0]]).repeat(m, 0))
                q = L[0][0][L[0][1][i]]
                n = nz(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]))
                n *= np.sign(n[:, 2:])
                G.append(np.stack([xx, yy + up, 1.0 - tt], 1) + n * lift)
            G = np.array(G)
            L.append(
                panel(
                    G,
                    np.stack(
                        [
                            np.tile(xx / 0.5 + 1.5, (4, 1)),
                            np.tile((np.array([0.0075, 0.006, -0.006, -0.0075]) / 0.5 + 1.4)[:, None], (1, m)),
                        ],
                        -1,
                    ),
                    0.93,
                )
            )
            k = len(L) - 1
            q = L[k]
            c_ = q[3].copy()
            c_[-m:] = 0.45
            L[k] = (q[0], q[1], q[2], c_)
    P_ = []
    T_ = []
    U_ = []
    C_ = []
    N_ = []
    o = 0
    for q in L:  # the outer side is where the normal looks away from the body
        f, i = weld(q[0])
        n = normals(dict(P=q[0][f], T=i[q[1]]))[i]
        P_.append(q[0])
        T_.append(q[1] + o)
        U_.append(q[2])
        C_.append(q[3])
        N_.append(n)
        o += len(q[0])
    # the turned edge of the coat faces the way its own strip does; sheets are turned outwards as a whole
    for k in range(len(P_)):
        e = P_[k] - np.c_[P_[k][:, 0] * 0.0, P_[k][:, 1], np.full(len(P_[k]), -0.02)]
        if (N_[k] * e).sum() < 0 and not (fine and 2 <= k < len(P_) - 8):
            T_[k] = T_[k][:, ::-1]
            N_[k] = -N_[k]
    return (np.concatenate(P_), np.concatenate(T_), np.concatenate(U_), np.concatenate(C_), np.concatenate(N_)) + (
        ((len(P_[0]), len(T_[0])) if fine else None),
    )


def pack(X, T_, uv, c, n, big=None, zone=1024):
    B, fat = weights_at(X)
    if (
        big is not None
    ):  # big = points and triangles of the coat itself, they come first: buttons, pockets and collar take bones, fullness and most of their direction from the cloth they are sewn to
        m, k = big
        b = BVH(X[:m], T_[:k])
        q, t, w = b.near(X[m:], 0.05)
        B[m:] = (B[T_[:k][t]] * w[..., None]).sum(1)
        fat = fat.astype(float)
        fat[m:] = (fat[T_[:k][t]] * w).sum(1)
        nn = nz((n[T_[:k][t]] * w[..., None]).sum(1))
        d = np.linalg.norm(X[m:] - q, axis=1)
        small = (d < 0.006)[:, None]
        n = n.copy()
        n[m:] = np.where(small, nz(n[m:] * 0.45 + nn * 0.55), n[m:])
    if len(X) > 150:  # neighbours go together
        f, i = weld(X)
        E = np.concatenate([i[T_][:, [0, 1]], i[T_][:, [1, 2]], i[T_][:, [2, 0]]])
        G = B[f]
        for _ in range(4):
            s = np.zeros_like(G)
            m = np.zeros(len(G))
            np.add.at(s, E[:, 0], G[E[:, 1]])
            np.add.at(s, E[:, 1], G[E[:, 0]])
            np.add.at(m, E.ravel(), 1)
            G = 0.5 * G + 0.5 * s / np.maximum(m, 1)[:, None]
        B = G[i]
    j = np.argsort(-B, 1)[:, :4]
    w = np.take_along_axis(B, j, 1)
    w /= w.sum(1, keepdims=True)
    w = np.floor(w * 255 + 0.5)
    w[:, 0] += 255 - w.sum(1)
    c = np.clip(np.sqrt(np.clip(c, 0, 1)) * 0 + c, 0, 1) * 255
    return (
        dict(
            p=np.round(X / U),
            k=np.full((len(X), 1), 1) * np.reshape(zone, (-1, 1)),
            n=np.c_[np.round(n * 127), np.round(np.clip(fat, 0, 127))],
            u=np.round(np.clip((uv + 2) / 8, 0, 1) * 65535),
            j=j,
            w=w,
            c=np.c_[c, c, c, c * 0].round(),
        ),
        T_,
    )


while len(raw) % 4:
    raw.append(0)
part['cut'] = [len(raw), 0]
for name, src, HEM, OFF, steps in (
    ('bandi', 'b_a15', 0.855, 0.0125, ((49, 11, 15, 1), (21, 4, 4, 0), (13, 3, 2, 0), (8, 2, 1, 0))),
    ('vest_hv', 'b_a11', 0.935, 0.0125, ((49, 11, 12, 1), (21, 4, 4, 0), (13, 3, 2, 0), (8, 2, 1, 0))),
):
    source(name=src)
    PP[name]['lod'] = []
    info = []
    for st, (nf, n1, n2, fine) in enumerate(steps):
        LIFT = [0, 0.006, 0.012, 0.016][st]
        MESH = [body] + [MC[st]] * (st > 0)
        A, T_ = pack(*make(nf, n1, n2, fine, name == 'vest_hv'))
        q = {}
        for c_, (Ty, _) in COL.items():
            while len(raw) % 4:
                raw.append(0)
            q[c_] = len(raw)
            raw.extend(dl(A[c_], Ty))
        while len(raw) % 4:
            raw.append(0)
        q['t'] = len(raw)
        raw.extend(dl(T_.reshape(-1), np.int16))
        q['i'] = int(T_.size)
        q['v'] = len(A['p'])
        PP[name]['lod'].append(q)
        info.append((q['v'], q['i'] // 3))
    print(name, 'points and triangles of the four steps', info)
part['cut'][1] = len(raw)
OUT = sys.argv[1] if len(sys.argv) > 1 else F
D['bin'] = base64.b64encode(gzip.compress(bytes(raw), 9)).decode()
json.dump(D, open(OUT, 'w'), separators=(',', ':'))
print('people.json', os.path.getsize(OUT) // 1024, 'KB')
