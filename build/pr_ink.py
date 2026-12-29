"""The ink painter. Triangles (people of the game, or things built here) -> pictures of distance, shape, bare tone and light -> pen lines, hatching and washes as curves.
All lengths of a drawing are in its own units: the sheet is 1600 x 1000. K = pixels of the working pictures per unit."""

import numpy as np, cv2, json, os, ctypes, base64, io, math

cv2.setNumThreads(1)
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
RAW = D + 'art/raw/'
SW, SH = 1600, 1000
C = ctypes.CDLL(D + 'build/pr_c.so')
vp = ctypes.c_void_p
F_, I_ = ctypes.c_float, ctypes.c_int
C.raster.argtypes = [vp, I_, I_, F_, F_, F_, I_, F_, I_, I_, vp, vp, vp, vp, vp, vp, vp, I_, I_]
C.lit.argtypes = [vp, vp, I_, vp, vp, I_, I_, F_, F_, vp]
C.hatch.argtypes = [vp, vp, vp, vp, vp, I_, I_, F_, F_, F_, F_, F_, ctypes.c_uint, F_, vp, I_, vp, I_]
C.hatch.restype = I_
C.chains.argtypes = [vp, I_, I_, vp, I_, vp, I_]
C.chains.restype = I_
C.ribbons.argtypes = [vp, I_, I_, vp, vp, vp, I_]
p_ = lambda a: None if a is None else a.ctypes.data
f32 = lambda a: np.ascontiguousarray(a, np.float32)
G = lambda a, s: cv2.GaussianBlur(a, (0, 0), s) if s > 0.05 else a
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lum = lambda c: c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722
nrm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)


class Cam:
    """eye, target, vertical field of view for the 1000 units of the sheet; roll and a shift of the picture in units"""

    def __init__(s, eye, at, fov=40, roll=0, shift=(0, 0), K=1.5):
        s.e = np.array(eye, float)
        f = nrm(np.array(at, float) - s.e)
        r = nrm(np.cross(f, [0, 1, 0]))
        u = np.cross(r, f)
        c, q = math.cos(roll), math.sin(roll)
        s.R = np.stack([r * c + u * q, u * c - r * q, f])
        s.K = K
        s.W, s.H = round(SW * K), round(SH * K)
        s.f = SH / 2 / math.tan(math.radians(fov) / 2)
        s.cx, s.cy = SW / 2 + shift[0], SH / 2 + shift[1]

    def to(s, P):
        return (np.asarray(P, float) - s.e) @ s.R.T

    def pr(s, P):
        """points of the world -> units of the sheet and distance"""
        q = s.to(P)
        z = np.maximum(q[..., 2], 1e-3)
        return np.stack([s.cx + s.f * q[..., 0] / z, s.cy - s.f * q[..., 1] / z], -1), q[..., 2]


class Mesh:
    """P n x 3 x 3 corners, N the same, uv n x 3 x 2, tone (bare colour, light 0..1) per triangle, obj number of the thing, reg number of the plane, hd = 3D direction of its hatching"""

    def __init__(s):
        s.P, s.N, s.o, s.t, s.r, s.hd = [], [], [], [], [], []
        s.L = []
        s.ppl = []
        s.no = 0
        s.nr = 1


_T = {}


def people_tex():
    """photographs of skin, clothes and hair, as light 0..1 (and the masks that say where cloth is dyed)"""
    if _T:
        return _T
    f = D + 'art/raw/tex.npz'
    if not os.path.exists(f):
        from PIL import Image

        J = json.load(open(D + 'build/people.json'))
        I = J['img']
        im = lambda s, m, z: np.asarray(Image.open(io.BytesIO(base64.b64decode(s))).convert(m).resize((z, z), Image.LANCZOS))
        c = np.stack([im(q, 'RGB', 1024) for q in I['c']])
        hc = np.stack([im(q, 'RGB', 2048) for q in I['hc']])
        m = np.stack([im(q, 'RGB', 256) for q in I['m']])
        r = np.stack([im(q, 'RGBA', 512) for q in I['r']])
        n = np.stack([im(q, 'RGB', 1024)[..., :2] for q in I['n']])
        np.savez(f, c=c, hc=hc, m=m, r=r, n=n, hero=np.array(J['h']['hero']))
    z = np.load(f)
    _T.update({k: z[k] for k in z.files})
    return _T


def samp(tex, u, v, bil=True):
    s = tex.shape[0]
    x, y = (u % 1) * s - 0.5, (v % 1) * s - 0.5
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    a, b = (x - i)[..., None], (y - j)[..., None]
    t = lambda p, q: tex[q % s, p % s].astype(np.float32)
    return ((t(i, j) * (1 - a) + t(i + 1, j) * a) * (1 - b) + (t(i, j + 1) * (1 - a) + t(i + 1, j + 1) * a) * b) / 255


def load(name):
    a = np.fromfile(RAW + name + '.tri', np.float32).reshape(-1, 3, 24)
    return a


_M = {}


def tx(k):
    if k not in _M:
        _M[k] = np.load(RAW + 'tex_' + k + '.npy', mmap_mode='r')
    return _M[k]


FP = np.ctypeslib.ndpointer(np.float32, flags='C')
C.along.argtypes = [FP, FP, FP, I_, I_, F_, F_, FP]
C.across.argtypes = [FP, FP, FP, I_, I_, F_, F_, F_, FP]


def along(a, tx_, ty, s, step=1.0):
    o = np.empty(a.shape, np.float32)
    C.along(f32(a), f32(tx_), f32(ty), *a.shape, s, step, o)
    return o


def flow(g, s=6.0, pre=1.0):
    """direction along the edges of a picture, and how clear it is"""
    L = g if g.ndim == 3 else g[..., None]
    E = F = K = 0
    for i in range(L.shape[2]):
        q = G(L[..., i], pre)
        gx, gy = cv2.Sobel(q, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(q, cv2.CV_32F, 0, 1, ksize=3)
        E, F, K = E + gx * gx, F + gx * gy, K + gy * gy
    E, F, K = G(E, s), G(F, s), G(K, s)
    d = np.sqrt((E - K) ** 2 + 4 * F * F)
    th = 0.5 * np.arctan2(2 * F, E - K) + np.pi / 2
    return np.cos(th).astype(np.float32), np.sin(th).astype(np.float32), (d / (E + K + 1e-9)).astype(np.float32)


def fdog(g, tx_, ty, sc=1.4, s=6.0, tau=0.985):
    o = np.empty(g.shape, np.float32)
    C.across(f32(g), f32(tx_), f32(ty), *g.shape, sc, sc * 1.6, tau, o)
    return along(o, tx_, ty, s)


class Scene:
    def __init__(s):
        s.P, s.N, s.A, s.lines, s.no = [], [], [], [], 1
        s.nr = 1

    def add(s, P, N=None, tone=1.0, obj=None, reg=None, hd=None, two=True):
        """things built here: P n x 3 x 3; tone, reg, hd per triangle or one for all"""
        P = np.asarray(P, np.float32).reshape(-1, 3, 3)
        n = len(P)
        g = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
        g = nrm(g)
        if N is None:
            N = np.repeat(g[:, None], 3, 1)
        if obj is None:
            obj = s.no
            s.no += 1
        if reg is None:
            reg = s.nr
            s.nr += 1
        o = np.zeros((n, 6), np.float32)
        o[:, 0] = tone
        o[:, 1] = obj
        o[:, 2] = reg
        o[:, 3:6] = 0 if hd is None else hd
        s.P.append(P)
        s.N.append(np.asarray(N, np.float32).reshape(-1, 3, 3))
        s.A.append(('b', o))
        return obj

    def people(s, name, pick=None, at=(0, 0, 0), yaw=0.0, k=1.0, obj=None):
        a = load(name) if isinstance(name, str) else name
        a = a if pick is None else a[np.isin(a[:, 0, 22].astype(int), pick)]
        c, q = math.cos(yaw), math.sin(yaw)
        R = np.array([[c, 0, q], [0, 1, 0], [-q, 0, c]], np.float32)
        P = a[..., :3] * k @ R.T + np.array(at, np.float32)
        N = a[..., 3:6] @ R.T
        b = a.copy()
        b[..., 22] += s.no
        n0 = s.no
        s.no += int(a[:, 0, 22].max()) + 2
        s.P.append(P.astype(np.float32))
        s.N.append(N.astype(np.float32))
        s.A.append(('p', b))
        return n0

    def line(s, pts, w=1.0, cl='edge', **k):
        s.lines.append((np.asarray(pts, float), w, cl, k))

    # ---------- pictures ----------
    def draw(s, cam, near=0.05):
        ib = [i for i, q in enumerate(s.A) if q[0] == 'b']
        if len(ib) > 1:  # many small things: one list
            P, N, A = np.concatenate([s.P[i] for i in ib]), np.concatenate([s.N[i] for i in ib]), np.concatenate([s.A[i][1] for i in ib])
            ip = [i for i, q in enumerate(s.A) if q[0] != 'b']
            s.P, s.N, s.A = [P] + [s.P[i] for i in ip], [N] + [s.N[i] for i in ip], [('b', A)] + [s.A[i] for i in ip]
        W, H = cam.W, cam.H
        Z = np.full((H, W), 1e9, np.float32)
        T = np.full((H, W), -1, np.int32)
        U = np.zeros((H, W), np.float32)
        V = np.zeros((H, W), np.float32)
        i0 = 0
        ts = 512
        R = tx('r') if any(a[0] == 'p' for a in s.A) else None
        for P, (kd, A) in zip(s.P, s.A):
            q = f32(cam.to(P.reshape(-1, 3))).reshape(-1, 9)
            n = len(q)
            uv = lay = tex = None
            if kd == 'p':
                k = A[:, 0, 8]
                hr = (k >= 512) & (k < 768)
                if hr.any():
                    uv = f32(A[:, :, 6:8]).reshape(-1, 6)
                    lay = np.where(hr, k % 256, -1).astype(np.int32)
                    tex = np.ascontiguousarray(R[..., 3])
            C.raster(
                p_(q),
                n,
                i0,
                cam.f * cam.K,
                cam.cx * cam.K,
                cam.cy * cam.K,
                1,
                near,
                W,
                H,
                p_(Z),
                p_(T),
                p_(U),
                p_(V),
                p_(uv),
                p_(lay),
                p_(tex),
                ts,
                128,
            )
            i0 += n
        s.Pa = np.concatenate(s.P)
        s.Na = np.concatenate(s.N)
        return s.look(cam, Z, T, U, V)

    def look(s, cam, Z, T, U, V):
        H, W = Z.shape
        ix = np.flatnonzero(T.ravel() >= 0)
        t = T.ravel()[ix]
        u = U.ravel()[ix][:, None]
        v = V.ravel()[ix][:, None]
        w = 1 - u - v
        n = len(ix)
        B = dict(cam=cam, Z=Z, ix=ix, H=H, W=W, t=t, uvw=np.concatenate([u, v, w], 1))
        Pq = s.Pa[t]
        pos = Pq[:, 0] * u + Pq[:, 1] * v + Pq[:, 2] * w
        gn = nrm(np.cross(Pq[:, 1] - Pq[:, 0], Pq[:, 2] - Pq[:, 0])).astype(np.float32)
        Nq = s.Na[t]
        N = nrm(Nq[:, 0] * u + Nq[:, 1] * v + Nq[:, 2] * w).astype(np.float32)
        del Nq
        view = nrm(cam.e.astype(np.float32) - pos).astype(np.float32)
        fl = np.sign((gn * view).sum(-1, keepdims=True))
        fl[fl == 0] = 1
        gn *= fl
        fl = np.where((N * gn).sum(-1, keepdims=True) < 0, -1, 1)
        N = N * fl
        alb = np.ones(n, np.float32)
        obj = np.zeros(n, np.int32)
        reg = np.zeros(n, np.int32)
        cls = np.zeros(n, np.int32)
        hd = np.zeros((n, 3), np.float32)
        i0 = 0
        for P, (kd, A) in zip(s.P, s.A):
            m = np.flatnonzero((t >= i0) & (t < i0 + len(P)))
            tt = t[m] - i0
            i0 += len(P)
            if not len(m):
                continue
            if kd == 'b':
                a = A[tt]
                alb[m] = a[:, 0]
                obj[m] = a[:, 1]
                reg[m] = a[:, 2]
                hd[m] = a[:, 3:6]
                continue
            uu, vv, ww = u[m], v[m], w[m]
            a = A[tt]
            at = lambda i, j: a[:, 0, i:j] * uu + a[:, 1, i:j] * vv + a[:, 2, i:j] * ww
            uv = at(6, 8)
            k = a[:, 0, 8].astype(int)
            kk, ly = k // 256, k % 256
            vS, vP, vK, vC, wear = a[:, 0, 9:12], a[:, 0, 12:15], a[:, 0, 15:18], at(18, 22), a[:, 0, 23]
            col = np.ones((len(m), 3), np.float32) * 0.5
            c = np.zeros(len(m), np.int32)
            hero = list(np.load(RAW + 'tex_hero.npy'))
            q = Pq[m]
            duv = a[:, 1:, 6:8] - a[:, :1, 6:8]
            e1, e2 = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]
            det = duv[:, 0, 0] * duv[:, 1, 1] - duv[:, 0, 1] * duv[:, 1, 0]
            det = np.where(np.abs(det) < 1e-12, 1e-12, det)[:, None]
            tu = (e1 * duv[:, 1, 1:2] - e2 * duv[:, 0, 1:2]) / det
            tv = (e2 * duv[:, 0, 0:1] - e1 * duv[:, 1, 0:1]) / det
            for L in np.unique(ly[kk < 2]):
                f = np.flatnonzero((kk < 2) & (ly == L))
                pc = samp(tx('hc')[hero.index(L)] if L in hero else tx('c')[L], uv[f, 0], uv[f, 1])
                pm = samp(tx('m')[L], uv[f, 0], uv[f, 1])
                pc = np.where(pc < 0.04045, pc / 12.92, ((pc + 0.055) / 1.055) ** 2.4)
                fx = np.clip(1 - pm.sum(-1, keepdims=True), 0, 1)
                fc = pc.copy()
                hd_ = (kk[f] == 1) & ~((uv[f, 0] < 0.32) & (uv[f, 1] > 0.63))
                age = (wear[f] % 1)[:, None]
                l_ = lum(pc)[:, None]
                l2 = np.minimum(l_, 0.17)
                fc = np.where(hd_[:, None], (l2 * 0.55) * (1 - age) + (0.10 + l2 * 2.1) * age, fc)
                col[f] = fc * fx + pc * (pm[:, :1] * vS[f] * 2 + pm[:, 1:2] * vP[f] * 2 + pm[:, 2:3] * vK[f] * 2.22)
                am = np.concatenate([fx, pm], 1).argmax(1)
                c[f] = np.where((am == 0) & hd_, 1, np.array([2, 3, 4, 5])[am])
                nt = samp(tx('n')[L], uv[f, 0], uv[f, 1])[:, :2] * 2 - 1
                g = nt[:, :1] * nrm(tu[f]) - (-nt[:, 1:2]) * nrm(tv[f]) * 1.0
                N[m[f]] = nrm(N[m[f]] + s.bump * g).astype(np.float32)
            f = np.flatnonzero(kk == 2)
            if len(f):
                pc = np.zeros((len(f), 3), np.float32)
                L_ = ly[f]
                age = (wear[f] % 1)[:, None]
                [pc.__setitem__(L_ == L, samp(tx('r')[L][..., :3], uv[f][L_ == L, 0], uv[f][L_ == L, 1])) for L in np.unique(L_)]
                l_ = np.minimum(0.22, lum(pc**2.2))[:, None]
                col[f] = l_ * 0.6 * (1 - age) + (0.10 + l_ * 1.8) * age
                c[f] = 1
            f = kk == 3
            col[f] = vK[f] * vC[f, :1]
            c[f] = 5
            f = kk == 4
            col[f] = vS[f] * vC[f, :1]
            c[f] = 6
            f = kk >= 5
            tc = ly // 64
            col[f] = (np.where(tc[:, None] == 1, vS, np.where(tc[:, None] == 2, vP, 1.0)) * vC[:, :3] ** 2)[f]
            c[f] = 7 + (ly[f] % 64) % 8
            alb[m] = np.clip(lum(col), 0, 1)
            obj[m] = a[:, 0, 22]
            cls[m] = c
            reg[m] = 100000 + obj[m] * 32 + c
        full = lambda q, fill=0.0: (lambda o: (o.reshape(H * W, -1).__setitem__(ix, q.reshape(n, -1)), o)[1])(
            np.full((H, W) + q.shape[1:], fill, q.dtype)
        )
        B.update(pos=pos, N=N, gn=gn, view=view, alb=alb, obj=obj, reg=reg, cls=cls, hd=hd, full=full, scene=s)
        return B

    bump = 0.9


def lamp(B, d, c, R, res=1400, soft=1.2, bias=None, S=None):
    """light from direction d (towards the lamp) on every visible point: share that arrives, shadows included. c, R = middle and radius of what may throw shadows"""
    d = nrm(np.array(d, float))
    x = nrm(np.cross([0, 1, 0] if abs(d[1]) < 0.95 else [1, 0, 0], d))
    y = np.cross(d, x)
    M = np.zeros((3, 4), np.float32)
    k = res / 2 / R
    c = np.array(c, float)
    M[0, :3], M[1, :3], M[2, :3] = x * k, -y * k, -d
    M[0, 3], M[1, 3], M[2, 3] = res / 2 - (x @ c) * k, res / 2 + (y @ c) * k, d @ c
    s = S or B['scene']
    Z = np.full((res, res), 1e9, np.float32)
    q = s.Pa.reshape(-1, 3)
    o = (
        np.stack([q @ M[0, :3] + M[0, 3] - res / 2, -(q @ M[1, :3] + M[1, 3]) + res / 2, q @ M[2, :3] + M[2, 3]], -1)
        .astype(np.float32)
        .reshape(-1, 9)
    )
    C.raster(p_(f32(o)), len(o), 0, 1.0, res / 2.0, res / 2.0, 0, 0.0, res, res, p_(Z), None, None, None, None, None, None, 0, 0)
    w = np.maximum((B['N'] * d).sum(-1), 0).astype(np.float32)
    w[(B['gn'] * d).sum(-1) < 0] = 0
    acc = np.zeros(len(w), np.float32)
    pos = f32(B['pos'] + B['gn'] * (R * 0.004))
    C.lit(p_(pos), p_(w), len(w), p_(f32(M)), p_(Z), res, res, bias if bias is not None else R * 0.006, soft, p_(acc))
    return acc


def lampP(B, at, R=1e9):
    """a lamp at a place, without shadows: light by angle and distance"""
    v = np.array(at, np.float32) - B['pos']
    r = np.linalg.norm(v, axis=-1)
    return np.maximum((B['N'] * v).sum(-1) / r, 0) / (1 + (r / R) ** 2)


def skylight(B, c, R, n=20, res=500, up=(0, 1, 0), seed=1):
    """light from everywhere above (and a little from below): 1 = open, 0 = a hollow"""
    a = 0
    tot = 0
    g = (1 + 5**0.5) / 2
    for i in range(n):
        y = 1 - (i + 0.5) / n * 1.25
        r = math.sqrt(max(0, 1 - y * y))
        th = 2 * math.pi * i / g
        d = np.array([math.cos(th) * r, y, math.sin(th) * r])
        w = 0.55 + 0.45 * max(0, y)
        a = a + lamp(B, d, c, R, res, 1.0, R * 0.012) * w
        tot += w * 0.25 * 2
    return np.clip(a / (tot + 1e-6), 0, 1.3)


# ---------- lines ----------
from skimage.morphology import skeletonize
from scipy.spatial import cKDTree


def trace(m, minl=6):
    """a mask -> middle lines as chains of points (pixels), joined where they go straight on"""
    S = np.ascontiguousarray(skeletonize(m), np.uint8)
    H, W = S.shape
    cap = int(S.sum()) * 3 + 1000
    st = np.zeros(cap // 2 + 8, np.int32)
    out = np.zeros((cap, 2), np.int32)
    n = C.chains(p_(S), W, H, p_(st), len(st), p_(out), cap)
    L = [out[st[i] : st[i + 1]].astype(np.float32) for i in range(n)]
    L = [l for l in L if len(l) > 1]
    if not L:
        return []
    E = np.array([[l[0], l[-1]] for l in L]).reshape(-1, 2)
    d = np.array([[l[0] - l[min(len(l) - 1, 7)], l[-1] - l[max(0, len(l) - 8)]] for l in L]).reshape(-1, 2)
    d = d / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-6)
    ln = np.array([len(l) for l in L]).repeat(2)
    prs = cKDTree(E).query_pairs(2.6, output_type='ndarray')
    mate = -np.ones(len(E), int)
    if len(prs):
        prs = prs[prs[:, 0] // 2 != prs[:, 1] // 2]
        c = -(d[prs[:, 0]] * d[prs[:, 1]]).sum(1)
        o = np.argsort(-(c + 0.0008 * np.minimum(ln[prs].min(1), 60)))
        for i in o:
            a, b = prs[i]
            if c[i] < 0.70:
                continue
            if mate[a] < 0 and mate[b] < 0:
                mate[a] = b
                mate[b] = a
    used = np.zeros(len(L), bool)
    R = []
    for i in range(len(L)):
        if used[i]:
            continue
        e = 2 * i  # go back to a free end
        seen = {i}
        while mate[e] >= 0 and mate[e] // 2 not in seen:
            j = mate[e] // 2
            seen.add(j)
            e = mate[e] ^ 1
        ch = []
        k = e // 2
        s = e & 1
        while True:
            used[k] = True
            ch.append(L[k][::-1] if s else L[k])
            f = mate[2 * k + (1 - s)]
            if f < 0 or used[f // 2]:
                break
            k = f // 2
            s = f & 1
        R.append(np.concatenate(ch) if len(ch) > 1 else ch[0])
    return [r for r in R if len(r) >= minl]


def arc(p):
    return np.concatenate([[0], np.cumsum(np.hypot(*(p[1:, :2] - p[:-1, :2]).T))])


def smooth(p, s=2.2):
    """a chain of points drawn with a calmer hand; its ends stay where they are"""
    n = len(p)
    if n < 5:
        return p
    r = int(s * 3)
    q = np.concatenate([2 * p[0] - p[1 : r + 1][::-1], p, 2 * p[-1] - p[-r - 1 : -1][::-1]]) if n > r + 1 else None
    if q is None:
        r = n - 1
        q = np.concatenate([2 * p[0] - p[1:][::-1], p, 2 * p[-1] - p[:-1][::-1]])
    g = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s))
    g /= g.sum()
    return np.stack([np.convolve(q[:, i], g, 'valid') for i in range(p.shape[1])], 1)


def thin_(p, tol=0.22):
    """fewest points whose smooth curve stays within tol units (Douglas and Peucker)"""
    n = len(p)
    if n < 3:
        return p
    keep = np.zeros(n, bool)
    keep[[0, -1]] = True
    st = [(0, n - 1)]
    while st:
        a, b = st.pop()
        if b - a < 2:
            continue
        q = p[a + 1 : b, :2] - p[a, :2]
        v = p[b, :2] - p[a, :2]
        l = np.hypot(*v)
        d = np.abs(q[:, 0] * v[1] - q[:, 1] * v[0]) / l if l > 1e-6 else np.hypot(*q.T)
        i = int(d.argmax())
        if d[i] > tol or b - a > 60 and i:
            k = a + 1 + i
            keep[k] = True
            st += [(a, k), (k, b)]
    return p[keep]


class Ink:
    """the strokes of one drawing (or one layer): pts n x 3 = x, y, half width in units of the sheet; cl = what kind (0 outline, 1 inner line, 2 hatching, 3 crossed hatching, 4 brush), d = ink 0..1, o = order hint"""

    def __init__(s):
        s.L = []

    def add(s, p, cl=0, d=1.0, o=0.0):
        s.L.append((np.asarray(p, np.float32), cl, d, o))

    def __len__(s):
        return len(s.L)


def spots(e, lo, hi):
    """keep weak places of a line only where they hang on to strong ones"""
    n, lb = cv2.connectedComponents((e > lo).astype(np.uint8), connectivity=8)
    ok = np.zeros(n, bool)
    ok[np.unique(lb[e > hi])] = True
    ok[0] = False
    return ok[lb]


def contours(B, ink, light=None, w0=1.5, w1=0.75, det=1.0, seed=1, o=None):
    """outlines where one thing ends before another, folds, seams and features inside. light 0..1 per visible point: lines are heavier on the dark side and break off in the light"""
    o = o or {}
    K = B['cam'].K
    f = B['full']
    H, W = B['H'], B['W']
    R = np.random.default_rng(seed)
    iz = 1 / B['Z']
    L = np.abs(cv2.Laplacian(iz, cv2.CV_32F, ksize=1)) / np.maximum(cv2.dilate(iz, np.ones((3, 3))), 1e-9)
    reg = f(B['reg'], -1).reshape(H, W)
    obj = f(B['obj'], -1).reshape(H, W)
    near = lambda q: ((q != np.roll(q, 1, 0)) | (q != np.roll(q, 1, 1)))
    li = f((light if light is not None else np.ones(len(B['ix']))).astype(np.float32), 1.0).reshape(H, W)
    ls = G(li, 5 * K)
    step = L > o.get('step', 0.012)
    out_ = step | (near(obj) & (L > 0.002))
    out_ &= B['Z'] < o['zmax'] if 'zmax' in o else True
    only = o.get('only')
    keep = None if only is None else cv2.dilate(only.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    out_ = out_ if keep is None else out_ & keep
    m1 = cv2.morphologyEx(out_.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0
    ch = trace(m1, int(5 * K))
    near_far = np.maximum(cv2.dilate(iz, np.ones((3, 3))), 1e-9)
    done = np.zeros((H, W), np.uint8)
    zref = o.get('zref', np.percentile(B['Z'].ravel()[B['ix']], 20))
    n0 = len(ink)

    def put(c, w, cl, brk=0.0, sg=2.2):
        c = smooth(c, sg * K / 1.5)
        s = arc(c)
        l = s[-1]
        if l < 3 * K:
            return
        n = max(4, int(l / (2.2 * K)))
        t = np.linspace(0, l, n)
        q = np.stack([np.interp(t, s, c[:, i]) for i in (0, 1)], 1)
        xi, yi = np.clip(q[:, 0].astype(int), 0, W - 1), np.clip(q[:, 1].astype(int), 0, H - 1)
        dk = 1 - np.clip(ls[yi, xi], 0, 1)
        zz = near_far[yi, xi]
        dep = np.clip((zz * zref) ** 0.6, 0.35, 1.6)
        ph = R.uniform(0, 6.28, 3)
        nz = 0.16 * np.sin(t / K / 23 + ph[0]) + 0.12 * np.sin(t / K / 9 + ph[1])
        prof = np.minimum(1, np.minimum(t, l - t) / (K * min(16, 0.3 * l / K + 1e-3)) * 0.82 + 0.18)
        hw = w * dep * (0.50 + 0.95 * dk + nz) * prof
        q = (q + 0.5) / K
        hw = np.maximum(hw * 0.5, 0.16)
        if brk > 0:  # the pen leaves the paper where the light is strong
            on = dk + 0.25 * np.sin(t / K / 31 + ph[2]) > brk
            i = 0
            while i < n:
                if not on[i]:
                    i += 1
                    continue
                j = i
                while j < n and on[j]:
                    j += 1
                if j - i > 3:
                    a = hw[i:j].copy()
                    m = j - i
                    e = np.minimum(np.arange(m), np.arange(m)[::-1]) / 3.0
                    a *= np.clip(e * 0.8 + 0.2, 0, 1)
                    ink.add(np.column_stack([q[i:j], np.maximum(a, 0.15)]), cl)
                i = j
        else:
            ink.add(np.column_stack([q, hw]), cl)

    for c in ch:
        put(c, w0, 0)
        cv2.polylines(done, [c.astype(np.int32).reshape(-1, 1, 2)], False, 1, max(1, int(2.6 * K)))
    # borders of cloth, skin and hair on one body, folds of built things
    N = f(B['N'].astype(np.float32))
    cr = lambda q: np.maximum(1 - (q * np.roll(q, 2, 0)).sum(-1), 1 - (q * np.roll(q, 2, 1)).sum(-1))
    nn = f(B['gn'].astype(np.float32)) if o.get('flat') else N
    e = (near(reg) & (obj >= 0) & (np.roll(obj, 1, 0) == obj) & (np.roll(obj, 1, 1) == obj)) | (
        (cr(nn) > o.get('crease', 0.30)) & (obj >= 0) & (np.roll(obj, 2, 0) == obj) & (np.roll(obj, 2, 1) == obj)
    )
    e = e if only is None else e & only
    e = cv2.morphologyEx(e.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    e[done > 0] = 0
    for c in trace(e > 0, int(o.get('min2', 7) * K)):
        put(c, w1 * 1.15, 1, o.get('brk2', 0.08))
        cv2.polylines(done, [c.astype(np.int32).reshape(-1, 1, 2)], False, 1, max(1, int(2.0 * K)))
    if det > 0:  # what a face, a shirt and a hand show by themselves
        key = o.get('fk', (-0.5, 0.55, 0.75))
        kd = nrm(np.array(key) @ np.stack([B['cam'].R[0], B['cam'].R[1], -B['cam'].R[2]]))
        sh = np.clip((B['N'] * kd).sum(-1) * 0.5 + 0.5, 0, 1)
        al = B['alb'] ** 0.5
        sk = (B['cls'] % 32 == 5) | (B['cls'] == 1)
        g = f((np.where(sk, al * 1.25, 0.62 + 0.25 * al) * (0.45 + 0.55 * sh)).astype(np.float32), 1.0).reshape(H, W)
        u = K / 1.5
        tx_, ty, A = flow(g, 3.4 * u)
        d = fdog(g, tx_, ty, o.get('sc', 1.25) * u, 6 * u, 0.985)
        th = o.get('th', 0.0065) / det
        r = sm(-th * 0.35, -th * 1.6, d + 0.004) if False else np.clip(-(d - 0.0008) / th, 0, 2)
        m = spots(r, 0.55, 1.0)
        m[obj < 0] = False
        m[done > 0] = False
        m = m if only is None else m & only
        for c in trace(m, int(o.get('min3', 6) * K)):
            put(c, w1 * o.get('w3', 0.85), 1, o.get('brk3', 0.0), 1.6)
    return ink


def tone_map(B, L, o=None):
    """light 0..1 -> how much ink, 0..1, as a full picture"""
    return B['full'](np.clip(1 - L, 0, 1).astype(np.float32), 0.0).reshape(B['H'], B['W'])


def hatching(
    B,
    ink,
    T,
    ang,
    reg=None,
    t0=0.30,
    s=(7.5, 2.6),
    w=(0.45, 1.1),
    ln=(8, 60),
    seed=1,
    cl=2,
    g=1.0,
    bend=0.0,
    sub=1.0,
    dt=0.62,
    tol=0.22,
    step=1.3,
    mul=None,
):
    """parallel pen strokes where T > t0: further apart and thinner where it is light. ang = direction (radians) as a picture; s, w = distance and width from light to dark, units"""
    K = B['cam'].K
    H, W = T.shape
    q = max(1, round(K * sub / 1.0)) if False else 1
    k = np.clip((T - t0) / (1 - t0), 0, 1) ** g
    S = ((s[0] + (s[1] - s[0]) * k) * K * (1.0 if mul is None else mul)).astype(np.float32)
    st = np.zeros(200000, np.int32)
    out = np.zeros((3000000, 3), np.float32)
    tx_, ty = np.cos(ang).astype(np.float32), np.sin(ang).astype(np.float32)
    r = None if reg is None else np.ascontiguousarray(reg, np.int32)
    n = C.hatch(
        p_(f32(T)),
        p_(f32(tx_)),
        p_(f32(ty)),
        p_(r),
        p_(f32(S)),
        W,
        H,
        t0,
        step,
        ln[0] * K,
        ln[1] * K,
        dt,
        seed,
        bend,
        p_(st),
        len(st),
        p_(out),
        len(out),
    )
    R = np.random.default_rng(seed)
    for i in range(n):
        p = out[st[i] : st[i + 1]]
        m = len(p)
        if m < 3:
            continue
        t = np.linspace(0, 1, m)
        kk = np.clip((p[:, 2] - t0) / (1 - t0), 0, 1) ** g
        hw = (w[0] + (w[1] - w[0]) * kk) * (0.82 + 0.36 * R.random())
        fl = R.random() < 0.5
        tt = 1 - t if fl else t
        prof = np.minimum(1, tt * 7 + 0.25) * (1 - 0.62 * tt**2.2) * np.minimum(1, (1 - tt) * 9 + 0.2)
        xy = p[:, :2] / K
        c = np.column_stack([xy, np.maximum(hw * prof * 0.5, 0.13)])
        c = thin_(c[:: max(1, m // 40)] if m > 80 else c, tol)
        ink.add(c[::-1] if fl else c, cl, 0.92 + 0.08 * R.random())
    return n


def spline(p, seg=2.5):
    """the points as the player's machine will draw them: a smooth curve through all of them"""
    n = len(p)
    if n < 3:
        return p
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    o = []
    for i in range(n - 1):
        a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]
        m = max(1, int(np.hypot(*(c - b)[:2]) / seg))
        t = (np.arange(m) / m)[:, None]
        o.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    r = np.vstack(o + [p[-1:]])
    r[:, 2] = np.maximum(r[:, 2], 0.1)
    return r


def paper(W, H, seed=3):
    r = np.random.default_rng(seed)
    n = lambda s: (lambda a: a / a.std())(
        cv2.resize(
            G(r.normal(size=(max(4, int(H / s) + 3), max(4, int(W / s) + 3))).astype(np.float32), 0.9),
            (W, H),
            interpolation=cv2.INTER_CUBIC,
        )
    )
    g = 0.5 * n(2) + 0.35 * n(5) + 0.5 * n(60) + 0.6 * n(260)
    b = np.array([0.937, 0.902, 0.824], np.float32)
    return np.clip(b * (1 + 0.010 * g[..., None] * np.array([0.9, 1.0, 1.25], np.float32)), 0, 1)


INKC = np.array([0.075, 0.065, 0.062], np.float32)


def show(ink, path, k=1.25, wash=None, crop=None, cls=None, under=None):
    """a look at the drawing: k pixels per unit"""
    W, H = round(SW * k), round(SH * k)
    L = [s for s in ink.L if cls is None or s[1] in cls]
    P = [spline(s[0]) * k for s in L]
    st = np.concatenate([[0], np.cumsum([len(p) for p in P])]).astype(np.int32)
    M = np.ones((H, W), np.float32)
    if P:
        q = f32(np.vstack(P))
        d = f32(np.array([s[2] for s in L]))
        C.ribbons(p_(M), W, H, p_(q), p_(st), p_(d), len(P))
    c = paper(W, H) if under is None else under
    if wash is not None:
        c = c * cv2.resize(wash, (W, H), interpolation=cv2.INTER_CUBIC)[..., None]
    c = c * M[..., None] + INKC * (1 - M[..., None])
    if crop:
        x, y, w, h = [int(v * k) for v in crop]
        c = c[y : y + h, x : x + w]
    cv2.imwrite(path, (np.clip(c, 0, 1) * 255 + 0.5).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 92])
    return c
