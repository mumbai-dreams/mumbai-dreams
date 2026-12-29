"""Things built here for the drawings: boxes, posts, rails, arches, with their edges as lines of their own (hidden parts are left out by looking at the picture of distances)"""

from pr_ink import *


class Set(Scene):
    def quad(s, a, b, c, d, tone=0.9, hd=None, e='', w=1.0, reg=None, obj=None):
        """four corners in order; e = which sides get a line: 0123 (a-b b-c c-d d-a)"""
        a, b, c, d = [np.array(q, float) for q in (a, b, c, d)]
        hd = (b - a) if hd is None else hd
        s.add([[a, b, c], [a, c, d]], tone=tone, hd=hd, reg=reg, obj=obj or s.cur)
        P = [a, b, c, d]
        for i in e:
            i = int(i)
            s.line([P[i], P[(i + 1) % 4]], w)

    cur = 1

    def thing(s):
        s.no += 1
        s.cur = s.no
        return s

    def box(s, x0, y0, z0, x1, y1, z1, tone=0.9, w=1.0, faces='xXyYzZ', edges=True, top=None, M=None, hd=None):
        P = np.array([[x, y, z] for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], float)
        P = P if M is None else P @ M[:3, :3].T + M[:3, 3]
        F = dict(x=(0, 1, 3, 2), X=(5, 4, 6, 7), y=(0, 4, 5, 1), Y=(3, 7, 6, 2), z=(4, 0, 2, 6), Z=(1, 5, 7, 3))
        vd = P[2] - P[0]
        for k in faces:
            q = F[k]
            t = tone if top is None or k != 'Y' else top
            s.quad(*P[list(q)], tone=t, hd=vd if k in 'xXzZ' and hd is None else (P[4] - P[0] if hd is None else hd))
        if edges:
            for a, b in ((0, 1), (0, 2), (0, 4), (1, 3), (1, 5), (2, 3), (2, 6), (3, 7), (4, 5), (4, 6), (5, 7), (6, 7)):
                s.line([P[a], P[b]], w)
        return P

    def tube(s, pts, r, seg=8, tone=0.8, caps=True, r1=None, hd=None, line=False, w=1.0):
        p = np.array(pts, float)
        n = len(p)
        R = np.linspace(r, r if r1 is None else r1, n) if np.isscalar(r) else np.array(r)
        T = nrm(np.gradient(p, axis=0))
        u = nrm(np.cross(T[0], [0, 1, 0] if abs(T[0][1]) < 0.9 else [1, 0, 0]))
        K = []
        Nn = []
        a = np.arange(seg) / seg * 2 * np.pi
        for i in range(n):
            u = nrm(u - T[i] * (u @ T[i]))
            v = np.cross(T[i], u)
            d = np.cos(a)[:, None] * u + np.sin(a)[:, None] * v
            K.append(p[i] + d * R[i])
            Nn.append(d)
        tr, nn = [], []
        for i in range(n - 1):
            for j in range(seg):
                k = (j + 1) % seg
                q = (K[i][j], K[i][k], K[i + 1][k], K[i + 1][j])
                m = (Nn[i][j], Nn[i][k], Nn[i + 1][k], Nn[i + 1][j])
                tr += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
                nn += [(m[0], m[1], m[2]), (m[0], m[2], m[3])]
        if caps:
            for i, sg in ((0, -1), (n - 1, 1)):
                for j in range(seg):
                    tr.append((p[i], K[i][j], K[i][(j + 1) % seg]))
                    nn.append((T[i] * sg,) * 3)
        tr = np.array(tr)
        h = (
            np.repeat((T[0] if hd is None else np.array(hd, float))[None], len(tr), 0)
            if hd is not None
            else np.cross(T[0], [0.3, 0.2, 1.0])[None].repeat(len(tr), 0)
        )
        s.add(tr, np.array(nn), tone, hd=h, obj=s.cur)
        if line:
            s.line(p, w)

    def lathe(s, c, prof, seg=20, tone=0.85, a0=0.0, a1=2 * math.pi, hd=None):
        """prof = [(r, y)...] turned round a standing axis through c"""
        c = np.array(c, float)
        pr = np.array(prof, float)
        a = np.linspace(a0, a1, seg + 1)
        d = np.gradient(pr, axis=0)
        nr_ = nrm(np.stack([d[:, 1], -d[:, 0]], 1))
        P = c + np.stack([pr[:, None, 0] * np.sin(a), np.repeat(pr[:, 1:2], seg + 1, 1), pr[:, None, 0] * np.cos(a)], -1)
        N = np.stack([nr_[:, None, 0] * np.sin(a), np.repeat(nr_[:, 1:2], seg + 1, 1), nr_[:, None, 0] * np.cos(a)], -1)
        i, j = np.meshgrid(np.arange(len(pr) - 1), np.arange(seg), indexing='ij')
        i, j = i.ravel(), j.ravel()
        g = lambda A: np.concatenate(
            [np.stack([A[i, j], A[i, j + 1], A[i + 1, j + 1]], 1), np.stack([A[i, j], A[i + 1, j + 1], A[i + 1, j]], 1)]
        )
        t = g(P)
        s.add(t, g(N), tone, hd=nrm(np.cross(t.mean(1) - c, [0, 1, 0])) if hd is None else hd, obj=s.cur)
        return P

    def poly(s, pts, tone=0.9, hd=None, w=1.0, edge=True, reg=None):
        """a flat face with any outline (fan from its middle: only for shapes that see their middle)"""
        p = np.array(pts, float)
        m = p.mean(0)
        s.add(
            [[m, p[i], p[(i + 1) % len(p)]] for i in range(len(p))], tone=tone, hd=(p[1] - p[0]) if hd is None else hd, obj=s.cur, reg=reg
        )
        if edge:
            s.line(np.vstack([p, p[:1]]), w)

    def ground(s, x0, z0, x1, z1, y=0.0, tone=0.95, hd=(1, 0, 0), n=1):
        s.quad((x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1), tone=tone, hd=hd)


def rot(yaw, at=(0, 0, 0), k=1.0):
    c, q = math.cos(yaw), math.sin(yaw)
    M = np.eye(4)
    M[:3, :3] = np.array([[c, 0, q], [0, 1, 0], [-q, 0, c]]) * k
    M[:3, 3] = at
    return M


def tf(M, p):
    return np.asarray(p, float) @ M[:3, :3].T + M[:3, 3]


def feature(B, ink, w0=1.2, seed=2, wob=0.5, over=0.0, light=None, minl=3, far=None, eps=0.004, brk=0.0, cl=1, dep=0.5, lines=None):
    """the edges of built things as pen lines: only what can be seen, a little unsteady, crossing at the corners when over > 0"""
    cam = B['cam']
    K = cam.K
    H, W = B['H'], B['W']
    R = np.random.default_rng(seed)
    Zm = cv2.dilate(np.where(B['Z'] > 1e8, 1e9, B['Z']), np.ones((3, 3), np.float32))
    li = None if light is None else G(B['full'](light.astype(np.float32), 1.0).reshape(H, W), 4 * K)
    n0 = len(ink)
    med = np.median(B['Z'].ravel()[B['ix']]) if len(B['ix']) else 1.0
    for p, w, kind, o in (B['scene'].lines if lines is None else lines):
        c = cam.to(p)
        if (c[:, 2] <= 0.08).all():
            continue
        if (c[:, 2] <= 0.08).any():  # cut at the lens
            q = []
            for i in range(len(c) - 1):
                a, b = c[i], c[i + 1]
                if a[2] <= 0.08 and b[2] <= 0.08:
                    continue
                if a[2] <= 0.08:
                    a = a + (b - a) * (0.081 - a[2]) / (b[2] - a[2])
                elif b[2] <= 0.08:
                    b = a + (b - a) * (0.081 - a[2]) / (b[2] - a[2])
                q += [a, b]
            c = np.array(q)
            if len(c) < 2:
                continue
        x = cam.cx + cam.f * c[:, 0] / c[:, 2]
        y = cam.cy - cam.f * c[:, 1] / c[:, 2]
        s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))])
        if s[-1] < minl or x.max() < -60 or x.min() > SW + 60 or y.max() < -60 or y.min() > SH + 60:
            continue
        n = min(4000, max(4, int(s[-1] / 1.6)))
        t = np.linspace(0, s[-1], n)
        X, Y, iz = np.interp(t, s, x), np.interp(t, s, y), np.interp(t, s, 1 / c[:, 2])
        z = 1 / iz
        xi, yi = np.round(X * K - 0.5).astype(int), np.round(Y * K - 0.5).astype(int)
        ok = (xi >= 0) & (yi >= 0) & (xi < W) & (yi < H)
        vis = ok.copy()
        vis[ok] = z[ok] <= Zm[yi[ok], xi[ok]] * (1 + eps) + 0.004
        if far is not None:
            vis &= z < far
        L = s[-1]
        ph = R.uniform(0, 6.28, 5)
        tn = np.stack([np.gradient(X), np.gradient(Y)], 1)
        tn /= np.linalg.norm(tn, axis=1, keepdims=True) + 1e-9
        am = wob * min(1.0, 0.25 + L / 220)
        off = am * (np.sin(t / 61 + ph[0]) * 0.8 + np.sin(t / 23 + ph[1]) * 0.45 + np.sin(t / 9 + ph[2]) * 0.12)
        X2, Y2 = X - tn[:, 1] * off, Y + tn[:, 0] * off
        i = 0
        dw = np.clip((med * iz) ** dep, 0.35, 2.2)
        while i < n:
            if not vis[i]:
                i += 1
                continue
            j = i
            while j < n and vis[j]:
                j += 1
            a, b = i, j
            i = j
            if t[b - 1] - t[a] < minl:
                continue
            # small gaps are lost pixels, not hidden places
            px, py, hw = X2[a:b], Y2[a:b], w0 * w * dw[a:b]
            tt = t[a:b] - t[a]
            l = tt[-1]
            if over and l > 24:
                e = over * R.uniform(0.3, 1.2) * min(1, l / 80)
                if a == 0 or True:
                    px = np.concatenate([[px[0] - tn[a, 0] * e], px])
                    py = np.concatenate([[py[0] - tn[a, 1] * e], py])
                    hw = np.concatenate([[hw[0] * 0.5], hw])
                    tt = np.concatenate([[0], tt + e])
                    l += e
            f = 1.0
            if li is not None:
                q = li[np.clip(py * K, 0, H - 1).astype(int), np.clip(px * K, 0, W - 1).astype(int)]
                f = 0.62 + 0.75 * (1 - np.clip(q, 0, 1))
            pr = np.minimum(1, np.minimum(tt, l - tt) / 7 + 0.30) * (1 + 0.22 * np.sin(tt / 37 + ph[3]) + 0.12 * np.sin(tt / 11 + ph[4]))
            h = np.maximum(hw * f * pr * 0.5, 0.13)
            q = np.column_stack([px, py, h])
            if brk and li is not None:
                on = (1 - f) * 0 + (np.sin(tt / 47 + ph[2]) + np.sin(tt / 19 + ph[0]) * 0.6) > -1.6 + brk * 2.2 * (
                    1 - (np.broadcast_to(f, tt.shape) - 0.62) / 0.75
                )
                u = 0
                m = len(q)
                while u < m:
                    if not on[u]:
                        u += 1
                        continue
                    v = u
                    while v < m and on[v]:
                        v += 1
                    if v - u > 4:
                        ink.add(thin_(q[u:v], 0.12), cl)
                    u = v
            else:
                ink.add(thin_(q, 0.12), cl)
    return len(ink) - n0


def hdir(B):
    """the wished direction of the hatching of built things, as an angle in the picture"""
    cam = B['cam']
    q = (B['pos'] - cam.e.astype(np.float32)) @ cam.R.T.astype(np.float32)
    h = B['hd'] @ cam.R.T.astype(np.float32)
    z = q[:, 2]
    dx = h[:, 0] * z - q[:, 0] * h[:, 2]
    dy = -(h[:, 1] * z - q[:, 1] * h[:, 2])
    a = np.arctan2(dy, dx)
    return a


def ground_shadow(*a):
    pass


# ---------- a drawing in layers ----------
def noise2(h, w, s, seed=1):
    r = np.random.default_rng(seed)
    a = r.normal(size=(int(h / s) + 4, int(w / s) + 4)).astype(np.float32)
    a = cv2.resize(G(a, 0.8), (w, h), interpolation=cv2.INTER_CUBIC)
    return a / (a.std() + 1e-6)


class Layer:
    """z = how near (0 far, 1 at the lens); mask = where this layer covers what lies behind (or None); wash = tone 0..1 laid on with a wet brush; both as pictures 800 x 500"""

    def __init__(s, name, z=0.0, ink=None, wash=None, mask=None, **k):
        s.name, s.z, s.ink, s.wash, s.mask, s.k = name, z, ink or Ink(), wash, mask, k


WW, WH = 800, 500
small = lambda a, i=cv2.INTER_AREA: cv2.resize(a.astype(np.float32), (WW, WH), interpolation=i)


def sdf(m, r=8.0):
    """a mask as distance to its edge, -1..1 over r of its own pixels (2 units each)"""
    m = (m > 0.5).astype(np.uint8)
    return np.clip((cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)) / r, -1, 1).astype(np.float32)


WASHC = np.array([0.30, 0.285, 0.275], np.float32)
DEEP = [0.055, 0.050, 0.050]  # a wash of diluted ink, and one of nearly pure ink


def wash_look(t, W, H, seed=1, n=4):
    """what the player's machine makes of a wash: it runs softly inside, and has a dark rim where it dried against bare paper or was laid over a first one"""
    t = np.asarray(t, np.float32)
    k = W / SW
    gx, gy = cv2.Sobel(t, cv2.CV_32F, 1, 0, ksize=3, scale=0.125 / 2), cv2.Sobel(t, cv2.CV_32F, 0, 1, ksize=3, scale=0.125 / 2)
    st = cv2.resize(sm(0.004, 0.022, np.hypot(gx, gy)), (W, H), interpolation=cv2.INTER_LINEAR)
    t = cv2.resize(t, (W, H), interpolation=cv2.INTER_LINEAR)
    on = np.minimum(1, np.maximum(t, 0) * 9)
    a = noise2(H, W, 34 * k, seed)
    b = noise2(H, W, 9 * k, seed + 1)
    g = noise2(H, W, 1.7 * k, seed + 2)
    t = t + (0.020 * a + 0.012 * b) * on
    A = sm(0.045, 0.085, t)
    B = sm(0.50, 0.545, t)
    body = A * (0.09 + 0.66 * np.clip(t, 0, 1)) + 0.11 * B
    rim = (np.exp(-(((t - 0.075) / 0.024) ** 2)) * 0.16 + np.exp(-(((t - 0.53) / 0.022) ** 2)) * 0.13) * st
    return np.clip((body + rim) * (1 + 0.055 * g + 0.05 * b), 0, 1)


def look(layers, path=None, k=1.25, crop=None, q=92, pap=None):
    W, H = round(SW * k), round(SH * k)
    P = paper(W, H) if pap is None else pap
    c = P.copy()
    for i, l in enumerate(layers):
        if l.mask is not None:
            m = np.clip(cv2.resize(sdf(l.mask), (W, H), interpolation=cv2.INTER_CUBIC) * 8 * 2 * k * 0.5 + 0.5, 0, 1)[..., None]
            c = c * (1 - m) + P * m
        if l.wash is not None:
            w = wash_look(l.wash, W, H, 7 * i + 3)
            a = np.clip(w, 0, 1)[..., None]
            c = c * (1 - a * (1 - (np.array(l.k['tint'], np.float32) if 'tint' in l.k else WASHC)) * (1.25 if 'tint' in l.k else 1.0))
        for s in l.ink.L:
            if s[1] in (7, 8, 9):
                m = np.zeros((H, W), np.uint8)
                cv2.fillPoly(m, [np.round(s[0][:, :2] * k * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
                a = (m / 255.0 * s[2])[..., None]
                c = c * (1 - a) + {7: P, 8: INKC, 9: np.array([0.965, 0.725, 0.06], np.float32)}[s[1]] * a
        for col, cl in (
            (INKC, lambda q: q < 5),
            (np.array([0.955, 0.925, 0.85], np.float32), lambda q: q == 5),
            (np.array([0.96, 0.70, 0.03], np.float32), lambda q: q == 6),
        ):
            L = [s for s in l.ink.L if cl(s[1])]
            if not L:
                continue
            Q = [spline(s[0]) * k for s in L]
            st = np.concatenate([[0], np.cumsum([len(p) for p in Q])]).astype(np.int32)
            M = np.ones((H, W), np.float32)
            qq = f32(np.vstack(Q))
            d = f32(np.array([s[2] for s in L]))
            C.ribbons(p_(M), W, H, p_(qq), p_(st), p_(d), len(Q))
            c = c * M[..., None] + col * (1 - M[..., None])
    if crop:
        x, y, w, h = [int(v * k) for v in crop]
        c = c[y : y + h, x : x + w]
    if path:
        cv2.imwrite(D + 'shots/' + path, (np.clip(c, 0, 1) * 255 + 0.5).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, q])
    return c


import time as _t

_t0 = _t.time()


def say(*a):
    print(f'{_t.time() - _t0:6.1f}s', *a, flush=True)


def size(layers):
    n = sum(len(l.ink) for l in layers)
    p = sum(sum(len(s[0]) for s in l.ink.L) for l in layers)
    say('strokes', n, 'points', p, {l.name: len(l.ink) for l in layers})


# ---------- a whole picture at once: people of the game and things built here, one light over all ----------
def paint(
    S,
    cam,
    key=(-0.6, 0.8, 0.7),
    c=(0, 1, 0),
    R=2.5,
    amb=0.22,
    ks=1.1,
    fill=None,
    fs=0.3,
    sky=14,
    res=1400,
    soft=1.4,
    o=None,
    L=None,
    near=0.05,
    spots=None,
    dark=0.0,
    cut=None,
    seed=1,
):
    """-> dict with ink (Ink), T (darkness 0..1, 2400 x 1600), mask, B. o = weights: w0 w1 det th t0 t1 s w s2 ln wl (weight of the lines of built things) lift"""
    o = dict(
        dict(
            w0=2.0,
            w1=1.05,
            det=1.2,
            th=0.0058,
            t0=0.46,
            t1=0.72,
            s=(6.2, 2.6),
            w=(0.55, 1.35),
            ln=(7, 48),
            wl=1.25,
            over=3.0,
            wob=0.55,
            g=1.0,
            loc=0.62,
            brk=0.0,
            gain=1.05,
            eps=0.004,
            dep=0.5,
            hs=0.8,
        ),
        **(o or {}),
    )
    B = S.draw(cam, near=near) if cut is None else cut
    H, W = B['H'], B['W']
    full = lambda q, v=0.0: B['full'](np.asarray(q, np.float32), v).reshape(H, W)
    k = np.zeros(len(B['ix']), np.float32)
    if key is not None:
        k = lamp(B, key, c, R, res, soft)
    if spots:  # lamps at a place: (x y z, reach, strength, throws a shadow)
        for at, rr, st_, sh in spots:
            v = np.array(at, np.float32) - B['pos']
            r = np.linalg.norm(v, axis=-1)
            q = np.maximum((B['N'] * v).sum(-1) / r, 0) / (1 + (r / rr) ** 2) * st_
            if sh:
                q = q * shadowP(B, at)
            k = k + q
    f = lamp(B, fill, c, R, res // 2, soft) * fs if fill is not None else 0
    a = skylight(B, c, R, n=sky, seed=seed) if sky else np.ones(len(k), np.float32)
    al = np.clip(B['alb'], 0, 1) ** 0.5
    ppl = B['cls'] > 0
    hair = B['cls'] == 1
    loc = np.where(ppl, np.clip((al - 0.16) / 0.42, 0, 1), np.clip(al, 0, 1))
    L = (amb * a + ks * np.power(np.maximum(k, 0), 0.8) + f) * (1 - o['loc'] + o['loc'] * loc) if L is None else L(B, k, a, loc)
    L = np.where(hair, np.clip(al - 0.24 + 0.5 * k + 0.1 * a, 0, 1), L)
    ink = Ink()
    org = np.isin(B['obj'], list(getattr(S, 'org', []))) if getattr(S, 'org', None) else np.zeros(len(ppl), bool)
    only = full(ppl | org) > 0.5
    lw = np.clip(k * 1.2 + 0.25 * a, 0, 1)
    if only.any():
        contours(
            B,
            ink,
            lw,
            w0=o['w0'],
            w1=o['w1'],
            det=o['det'],
            o=dict(o.get('c', {}), th=o['th'], only=only, zref=o.get('zref', np.percentile(B['Z'].ravel()[B['ix']], 30))),
            seed=seed,
        )
    if S.lines:
        feature(
            B,
            ink,
            w0=o['wl'],
            light=np.clip(L, 0, 1),
            over=o['over'],
            wob=o['wob'],
            brk=o['brk'],
            eps=o['eps'],
            dep=o['dep'],
            seed=seed + 1,
        )
    T = G(np.clip(full(1 - L * o['gain']) + dark, 0, 1), 1.2)
    T[B['Z'] > 1e8] = 0
    Nc = B['N'] @ cam.R.T.astype(np.float32)
    base = np.where(B['cls'] == 5, -0.9, np.where(B['cls'] == 3, -1.2, -0.7))
    an = np.where(ppl, base + 0.85 * Nc[:, 0] - 0.25 * Nc[:, 1], hdir(B))
    an = np.where(only, G(full(an), 2), full(an)).astype(np.float32)
    rg = full(B['reg'].astype(np.float64), -1).astype(np.int64) % 2000000
    rg = rg.astype(np.int32)
    th = full(hair) > 0.5
    if th.any():
        g = full(B['alb'] ** 0.5, 1.0)
        a_, b_, _ = flow(g, 4 * cam.K / 1.5)
        hatching(
            B,
            ink,
            np.where(th, T, 0).astype(np.float32),
            np.arctan2(b_, a_),
            rg,
            t0=0.42,
            s=(3.6, 1.7),
            w=(0.9, 1.7),
            ln=(5, 34),
            seed=seed + 7,
        )
    if ppl.any() and o.get(
        'eyes', 1
    ):  # pupils, brows, nostrils, the line between the lips: small places much darker than the skin around them
        fa = full((al * 0.5 + 0.5 * np.power(np.clip(lum_(B), 0, 1), 0.5)), 1.0) if False else full(al, 1.0)
        sk = full((B['cls'] == 5) | (B['cls'] == 2)) > 0.5
        bl = G(np.where(sk, fa, 0).astype(np.float32), 9 * cam.K) / np.maximum(G(sk.astype(np.float32), 9 * cam.K), 0.05)
        dk = np.where(sk, fa / np.maximum(bl, 0.02), 1.0)
        dk = G(dk.astype(np.float32), 0.7 * cam.K)
        q = (dk < o.get('eye', 0.70)) & sk
        for p in poly_of(q, 0.25, 2.2):
            if np.ptp(p[:, 0]) < 60 and np.ptp(p[:, 1]) < 40:
                ink.add(np.column_stack([p, np.full(len(p), 0.2)]), 8, 0.94)
    T1 = np.where(th, 0, T).astype(np.float32)
    mul = None if 'sb' not in o else np.where(full(ppl) > 0.5, 1.0, o['sb']).astype(np.float32)
    hatching(B, ink, T1, an, rg, t0=o['t0'], s=o['s'], w=o['w'], ln=o['ln'], seed=seed + 2, g=o['g'], mul=mul)
    hatching(
        B,
        ink,
        T1 if 'sb' not in o else np.where(full(ppl) > 0.5, T1, 0).astype(np.float32),
        an + 1.0,
        rg,
        t0=o['t1'],
        s=(o['s'][0] * 0.9, o['s'][1]),
        w=(o['w'][0], o['w'][1] * 0.95),
        ln=(6, o['ln'][1] * 0.7),
        seed=seed + 5,
        cl=3,
        g=o['g'],
    )
    say('painted', len(ink))
    return dict(ink=ink, T=T, mask=small((B['Z'] < 1e8).astype(np.float32)), B=B, L=L, full=full, k=k, a=a)


def shadowP(B, at, res=700, bias=0.03):
    """does the light of a lamp at a place reach the points? six pictures round the lamp"""
    s = B['scene']
    at = np.array(at, np.float32)
    o = np.zeros(len(B['ix']), np.float32)
    q = s.Pa.reshape(-1, 3) - at
    p = B['pos'] + B['gn'] * 0.01 - at
    ax = np.abs(p)
    m = ax.argmax(1)
    sg = np.sign(p[np.arange(len(p)), m])
    for a in range(3):
        for g in (1, -1):
            ix = np.flatnonzero((m == a) & (sg == g))
            if not len(ix):
                continue
            u, v = (a + 1) % 3, (a + 2) % 3
            t = np.stack([q[:, u], q[:, v], q[:, a] * g], -1).reshape(-1, 9)
            Z = np.full((res, res), 1e9, np.float32)
            C.raster(
                p_(f32(t)), len(t), 0, res / 2.0, res / 2.0, res / 2.0, 1, 0.05, res, res, p_(Z), None, None, None, None, None, None, 0, 0
            )
            w = p[ix]
            z = w[:, a] * g
            x = res / 2 + res / 2 * w[:, u] / z
            y = res / 2 - res / 2 * w[:, v] / z
            c = 0
            for dx, dy in ((0, 0), (1.4, 0.6), (-0.6, 1.4), (-1.4, -0.6), (0.6, -1.4)):
                i, j = np.clip(x + dx, 0, res - 1).astype(int), np.clip(y + dy, 0, res - 1).astype(int)
                c = c + (Z[j, i] >= z - bias)
            o[ix] = c / 5.0
    return o


def poly_of(m, tol=0.8, amin=60, hole=False):
    """a mask in units/2 (800 x 500) or larger -> outlines in units"""
    k = SW / m.shape[1]
    c, _ = cv2.findContours((m > 0.5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    o = []
    for q in c:
        if cv2.contourArea(q) * k * k < amin:
            continue
        a = cv2.approxPolyDP(q, tol / k, True).reshape(-1, 2)
        if len(a) > 3:
            o.append((a + 0.5) * k)
    return o


def fill(ink, pts, cl=8, d=1.0, o=0.0):
    p = np.asarray(pts, np.float32)
    ink.add(np.column_stack([p, np.full(len(p), 0.2)]), cl, d, o)


def brush(ink, pts, w, cl=4, d=1.0, seed=1, wob=0.6, taper=(0.2, 0.05), n=None, o=0.0):
    """one pull of a loaded brush: w units broad, thin at its ends, never quite even"""
    p = np.array(pts, float)
    s = arc(p)
    R = np.random.default_rng(seed)
    n = n or max(5, int(s[-1] / 9))
    t = np.linspace(0, s[-1], n)
    q = np.stack([np.interp(t, s, p[:, i]) for i in (0, 1)], 1)
    u = t / s[-1]
    ph = R.uniform(0, 6.28, 4)
    h = (
        w
        / 2
        * np.minimum(1, np.minimum(u / max(taper[0], 1e-3), (1 - u) / max(taper[1], 1e-3)) * 0.85 + 0.15)
        * (1 + 0.22 * np.sin(u * 9 + ph[0]) + 0.14 * np.sin(u * 23 + ph[1]))
    )
    T = np.gradient(q, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    q += np.stack([-T[:, 1], T[:, 0]], 1) * (wob * (np.sin(t / 31 + ph[2]) + 0.5 * np.sin(t / 12 + ph[3])))[:, None]
    ink.add(np.column_stack([q, np.maximum(h, 0.12)]), cl, d, o)


def clip_ink(ink, m, K):
    """a drawing seen through a window: only what lies inside the mask stays, lines are cut at its edge"""
    o = Ink()
    H, W = m.shape
    for p, cl, d, od in ink.L:
        if cl in (7, 8, 9):
            i, j = np.clip((p[:, 0] * K).astype(int), 0, W - 1), np.clip((p[:, 1] * K).astype(int), 0, H - 1)
            m[j, i].all() and o.L.append((p, cl, d, od))
            continue
        L = arc(p)
        n = max(len(p), int(L[-1] / 2.5) + 2)
        t = np.linspace(0, L[-1], n) if L[-1] > 0 else np.zeros(n)
        q = np.stack([np.interp(t, L, p[:, k]) for k in range(3)], 1) if L[-1] > 0 else p
        i, j = np.clip((q[:, 0] * K).astype(int), 0, W - 1), np.clip((q[:, 1] * K).astype(int), 0, H - 1)
        on = m[j, i] & (q[:, 0] > 0) & (q[:, 1] > 0)
        if on.all():
            o.L.append((p, cl, d, od))
            continue
        a = 0
        while a < len(q):
            if not on[a]:
                a += 1
                continue
            b = a
            while b < len(q) and on[b]:
                b += 1
            if b - a > 2:
                o.L.append((thin_(q[a:b], 0.15).astype(np.float32), cl, d, od))
            a = b
    return o


def split(ink, m, K, part=0.6):
    """the strokes of one thing, taken out of a drawing by its mask -> (the rest, that thing)"""
    a, b = Ink(), Ink()
    H, W = m.shape
    for s in ink.L:
        q = np.clip((s[0][:, :2] * K).astype(int), 0, [W - 1, H - 1])
        (b if m[q[:, 1], q[:, 0]].mean() > part and s[1] not in (7, 8, 9) else a).L.append(s)
    return a, b


def palm(name, yaw, at, left=False):
    """where the hollow of a hand is, once the person has been turned and put somewhere"""
    s = json.load(open(RAW + name + '.json'))['who'][0]['S']
    i = 4 if left else 0
    return tf(rot(yaw, at), s[i : i + 3])


def book(S, M, w=0.21, h=0.29, tone=0.97, cols=6, seed=1, names=True, lw=0.7, rise=0.018):
    """an open ledger: two pages, six columns, names and sums as quick marks"""
    R = np.random.default_rng(seed)
    S.thing()
    f = lambda x: rise * (1 - (np.abs(np.abs(x) / w - 0.28) / 0.72) ** 2) if True else 0
    n = 10
    xs = np.linspace(-w, w, 2 * n + 1)
    P = lambda x, z: tf(M, [x, float(f(x)) + 0.003, z])
    for i in range(2 * n):
        S.quad(
            P(xs[i], -h / 2),
            P(xs[i + 1], -h / 2),
            P(xs[i + 1], h / 2),
            P(xs[i], h / 2),
            tone=tone,
            hd=(0, 0, 1),
            reg=9000 + S.cur * 2 + (i >= n),
        )
    e = lambda z, a=-1.0, b=1.0, d=0.0045: [tf(M, [x, float(f(x)) + d, z]) for x in np.linspace(a * w, b * w, 21)]
    S.line(e(-h / 2), 1.5)
    S.line(e(h / 2), 1.6)
    S.line([P(-w, -h / 2), P(-w, h / 2)], 1.5)
    S.line([P(w, -h / 2), P(w, h / 2)], 1.5)
    S.line([P(0, -h / 2), P(0, h / 2)], 1.4)
    for d in (0.004, 0.009):
        S.line([tf(M, [x, float(f(x)) - d, h / 2 + d]) for x in np.linspace(-w, w, 21)], 0.6)
    cx = [(-1 + (i + 0.5) / cols * 2) for i in range(cols)]
    for i in range(1, cols):
        if i != cols // 2:
            S.line([P(w * (-1 + 2 * i / cols), z) for z in (-h / 2 + 0.02, h / 2 - 0.012)], 0.55)
    S.line(e(-h / 2 + 0.030, -0.97, -0.03), 0.8)
    S.line(e(-h / 2 + 0.030, 0.03, 0.97), 0.8)
    if names:
        for i in range(cols):
            for j in range(11):
                if R.random() < 0.1:
                    continue
                x0, z0 = w * (cx[i] - 0.8 / cols), -h / 2 + 0.045 + j * 0.0215
                l = w * R.uniform(0.7, 1.45) / cols
                t = np.linspace(0, 1, 9)
                S.line([P(x0 + l * u, z0 + 0.0042 * math.sin(u * 19 + i * 3 + j * 7) + 0.002 * math.sin(u * 41 + j)) for u in t], 0.62)
    return P
