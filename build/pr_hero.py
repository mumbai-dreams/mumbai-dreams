"""The hero in ink: a young man of the game in vest and jeans, made broader in the shoulders, and over him everything that says who he is: hair combed back down to the collar,
a full short beard, the open printed shirt that the wind takes, chain, steel bangle, the scar in the brow"""

import sys, pickle
from pr_build import *


def parts(a):
    """what every triangle of an exported person is, by the mask of its picture: 1 hair and head, 2 as photographed, 3 shirt, 4 trousers, 5 skin"""
    k = a[:, 0, 8].astype(int)
    kk, ly = k // 256, k % 256
    c = np.zeros(len(a), int)
    uv = a[..., 6:8]
    for L in np.unique(ly[kk < 2]):
        f = np.flatnonzero((kk < 2) & (ly == L))
        pm = sum(samp(tx('m')[L], uv[f, i, 0], uv[f, i, 1]) for i in range(3)) / 3
        fx = np.clip(1 - pm.sum(-1, keepdims=True), 0, 1)
        c[f] = np.array([2, 3, 4, 5])[np.concatenate([fx, pm], 1).argmax(1)]
        c[f[(kk[f] == 1) & (c[f] == 2)]] = 1
    c[kk == 2] = 1
    c[kk == 3] = 5
    c[kk == 4] = 6
    c[kk >= 5] = 7
    return c


def cut(a, s):
    """triangles (n x 3 x k, with everything their corners carry) cut off cleanly where the number s (n x 3) is below zero"""
    ok = (s > 0).all(1)
    out = [a[ok]]
    m = (s > 0).any(1) & ~ok
    for t, v in zip(a[m], s[m]):
        P = []
        for i in range(3):
            j = (i + 1) % 3
            if v[i] > 0:
                P.append(t[i])
            if (v[i] > 0) != (v[j] > 0):
                f = v[i] / (v[i] - v[j])
                P.append(t[i] + (t[j] - t[i]) * f)
        out += [np.stack([P[0], P[i], P[i + 1]])[None] for i in range(1, len(P) - 1)]
    return np.concatenate(out)


def finer(a):
    """every triangle into four"""
    m = (a + np.roll(a, -1, 1)) / 2
    return np.concatenate(
        [np.stack([a[:, 0], m[:, 0], m[:, 2]], 1), np.stack([m[:, 0], a[:, 1], m[:, 1]], 1), np.stack([m[:, 2], m[:, 1], a[:, 2]], 1), m]
    )


def normals(P, key=None):
    """round shading: corners that share a place share a direction"""
    q = np.round((P if key is None else key).reshape(-1, 3) * 4e3).astype(np.int64)
    _, iv = np.unique(q, axis=0, return_inverse=True)
    iv = iv.ravel()
    g = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
    N = np.zeros((iv.max() + 1, 3))
    np.add.at(N, iv, np.repeat(g, 3, 0))
    return nrm(N[iv]).reshape(-1, 3, 3).astype(np.float32)


def print_(n=1200, seed=5):
    """half a metre of his shirt, repeating both ways: big leaves in two halves, flowers of five petals. 0 ground, 1 2 leaf, 3..7 petals, 8 heart"""
    f = RAW + 'print.npy'
    if os.path.exists(f):
        return np.load(f)
    lab, occ = np.zeros((n, n), np.uint8), np.zeros((n, n), np.uint8)
    R = np.random.default_rng(seed)
    U = n / 0.5
    of = [(i * n, j * n) for i in (-1, 0, 1) for j in (-1, 0, 1)]

    def put(shapes, x, y, r, gap):
        c, s = math.cos(r), math.sin(r)
        M = np.array([[c, -s], [s, c]])
        Q = [(np.asarray(p) @ M.T * U + [x, y], v) for p, v in shapes]
        m = np.zeros((n, n), np.uint8)
        for p, _ in Q:
            for o in of:
                cv2.fillPoly(m, [np.round((p + o) * 8).astype(np.int32)], 1, cv2.LINE_8, 3)
        if (cv2.dilate(m, np.ones((gap, gap), np.uint8)) & occ).any():
            return False
        occ[m > 0] = 1
        for p, v in Q:
            for o in of:
                cv2.fillPoly(lab, [np.round((p + o) * 8).astype(np.int32)], v, cv2.LINE_8, 3)
        return True

    def leaf(l, w, b, cuts):
        t = np.linspace(0, 1, 60)
        mid = np.stack([l * (t - 0.5), b * l * (t - t * t) * 4 - b * l * 0.6], 1)
        h = w / 2 * np.sin(np.pi * t**0.82) ** 0.85
        g = np.ones_like(t)
        if cuts:
            for k in np.linspace(0.2, 0.86, cuts):
                g *= 1 - 0.62 * np.exp(-(((t - k) / 0.016) ** 2))
        T = nrm(np.gradient(mid, axis=0))
        nn = np.stack([-T[:, 1], T[:, 0]], 1)
        back = -0.35 * h[:, None] * T
        a = mid + nn * (h * g)[:, None] + back, mid - nn * (h * np.roll(g, 2))[:, None] + back
        return [(np.vstack([mid, a[0][::-1]]), 1), (np.vstack([mid, a[1][::-1]]), 2)]

    def flower(r):
        o = []
        for i in range(5):
            a = i * 2 * np.pi / 5
            t = np.linspace(0, 1, 26)
            w = r * 0.50 * np.sin(np.pi * np.clip(t, 0, 1) ** 1.25) ** 0.7
            x = r * (0.10 + 0.90 * t)
            ed = 1 + 0.05 * np.sin(t * 40)
            p = np.vstack([np.stack([x, w * ed], 1), np.stack([x, -w * ed], 1)[::-1]])
            c, s = math.cos(a), math.sin(a)
            o.append((p @ np.array([[c, s], [-s, c]]), 3 + i))
        q = np.linspace(0, 2 * np.pi, 20)
        o.append((np.stack([np.cos(q), np.sin(q)], 1) * r * 0.17, 8))
        return o

    c = [0, 0, 0]
    for k in range(70):
        c[0] += c[0] < 6 and put(flower(R.uniform(0.040, 0.050)), *R.uniform(0, n, 2), R.uniform(0, 6.3), 19)
    for k in range(420):
        c[1] += c[1] < 17 and put(
            leaf(R.uniform(0.125, 0.165), R.uniform(0.046, 0.058), R.uniform(-0.10, 0.10), 5), *R.uniform(0, n, 2), R.uniform(0, 6.3), 13
        )
    for k in range(700):
        l = R.uniform(0.045, 0.075)
        put(leaf(l, l * 0.36, R.uniform(-0.14, 0.14), 0), *R.uniform(0, n, 2), R.uniform(0, 6.3), 11)
    say('print', c, 'covered', float((lab > 0).mean()))
    np.save(f, lab)
    return lab


# ---------- the man ----------
class Hero:
    """pose: am_<pose>_v and _s of the exporter. wind = (x, z) in his own space, metres a hem moves at most; op = how far the shirt stands open; twist of the head comes with the pose"""

    def __init__(s, pose, wind=(0.0, 0.0), op=1.0, hair=1.0, seed=3, blow=(0.0, 0.0, 0.0)):
        s.R = np.random.default_rng(seed)
        w = json.load(open(RAW + 'am_%s_v.json' % pose))['who'][0]
        s.J = np.array(w['J'], float).reshape(-1, 3)
        H = np.array(w['HD'], float)
        s.O = H[0]
        s.M = np.stack([(H[i] - H[0]) * 10 for i in (1, 2, 3)], 1)
        s.Mi = np.linalg.inv(s.M)
        J = s.J
        x = nrm((J[7] - J[11]) * [1, 0, 1])
        z = np.cross(x, [0, 1, 0])
        s.F = np.stack([x, [0, 1, 0], z])
        s.c0, s.c1 = J[0], J[4]  # his left, up, ahead
        b_ = load('am_%s_v' % pose).copy()
        hq = (b_[..., :3].astype(float) - s.O) @ s.Mi.T
        hm = hq.mean(1)
        s.body = s.bulk(b_[~((b_[:, 0, 8] >= 512) & (b_[:, 0, 8] < 768) & (hm[:, 2] > 0.02) & (hm[:, 1] < 0.19))])
        s.wind, s.op, s.blow = np.array(wind, float), op, np.array(blow, float)
        s.shirt, s.uv, s.sl, s.cuffs = s.shell(load('am_%s_s' % pose).copy())
        s.comb(hair)

    def axis(s, y):
        t = np.clip((y - s.c0[1]) / (s.c1[1] - s.c0[1]), -0.3, 1.25)[..., None]
        return s.c0 + (s.c1 - s.c0) * t

    def tor(s, P):
        """place in the space of his chest: left, height, ahead"""
        q = P - s.axis(P[..., 1])
        o = q @ s.F.T
        o[..., 1] = P[..., 1]
        return o

    def wor(s, q):
        p = np.array(q, float)
        y = p[..., 1].copy()
        p[..., 1] = 0
        o = p @ s.F
        o = o + s.axis(y)
        o[..., 1] = y
        return o

    def head(s, q):
        return np.asarray(q, float) @ s.M.T + s.O

    def inh(s, P):
        return (np.asarray(P, float) - s.O) @ s.Mi.T

    def bulk(s, a):
        """a fighter: shoulders, arms, neck; the waist stays"""
        P = a[..., :3].astype(float)
        q = s.tor(P)
        J = s.J
        for i, j, r, k in ((7, 8, 0.115, 0.15), (11, 12, 0.115, 0.15), (8, 9, 0.085, 0.13), (12, 13, 0.085, 0.10)):
            d = J[j] - J[i]
            l = np.linalg.norm(d)
            d = d / l
            v = P - J[i]
            t = v @ d
            ra = v - t[..., None] * d
            m = sm(-0.02, 0.06, t) * sm(l + 0.005, l - 0.05, t) * (np.linalg.norm(ra, axis=-1) < r)
            P += ra * (k * m)[..., None]
        ne = sm(1.45, 1.52, q[..., 1]) * sm(1.63, 1.57, q[..., 1]) * (np.hypot(q[..., 0], q[..., 2]) < 0.11)
        P[..., [0, 2]] += ((P - s.axis(P[..., 1]))[..., [0, 2]]) * (0.12 * ne)[..., None]
        g = (0.095 * sm(1.02, 1.34, q[..., 1]) * sm(1.60, 1.50, q[..., 1]))[..., None]
        P += (q[..., :1] * g) * s.F[0]
        back = sm(1.10, 1.34, q[..., 1]) * sm(1.56, 1.46, q[..., 1]) * (q[..., 2] < 0) * (np.abs(q[..., 0]) < 0.22)
        P += (-0.012 * back)[..., None] * s.F[2]
        a[..., :3] = P
        return a

    def shell(s, a):
        c = parts(a)
        y = a[..., 1].min(1)
        a = a[(c == 3) & (y > 0.86)]
        a = finer(a) if len(a) < 1500 else a
        key = a[..., :3].copy()
        q0 = s.tor(key.astype(float))
        J = s.J
        y = q0[..., 1]
        th = np.arctan2(q0[..., 0], -q0[..., 2])  # 0 = the middle of his back
        ce = q0.mean(1)
        arm = (np.abs(ce[:, 0]) > 0.192) & (ce[:, 1] > 1.18)
        uv = np.stack([th * 0.165, y], -1)
        push = np.zeros(y.shape)
        ends = []
        for sd, i, j in ((1, 7, 8), (-1, 11, 12)):
            m = arm & (ce[:, 0] * sd > 0)
            d = J[j] - J[i]
            l = np.linalg.norm(d)
            d /= l
            v = key - J[i]
            t = v @ d
            ra = v - t[..., None] * d
            r = np.linalg.norm(ra, axis=-1)
            e1 = nrm(np.cross(d, s.F[2]))
            e2 = np.cross(d, e1)
            an = np.arctan2(ra @ e1, ra @ e2)
            w = an[m]
            w = np.where(np.ptp(w, axis=1, keepdims=True) > np.pi, w % (2 * np.pi), w)
            uv[m] = np.stack([w * 0.066 + sd * 1.13, t[m] + 0.77], -1)
            ends.append(
                (i, j, sd, float(np.percentile(t[m], 98)), float(np.percentile(r[m & (t.mean(1) > 0.5 * np.percentile(t[m], 98))], 90)))
            )
        k = np.clip((1.30 - y) / 0.42, 0, 1) ** 1.5 * ~arm[:, None]
        rd = nrm(np.stack([q0[..., 0], 0 * y, q0[..., 2]], -1))
        w = np.array([s.wind[0], 0, s.wind[1]])
        lee = rd @ w
        op = (
            np.interp(y, [0.86, 1.0, 1.1, 1.2, 1.3, 1.38, 1.44, 1.50, 1.6], [0.150, 0.128, 0.110, 0.096, 0.084, 0.073, 0.062, 0.055, 0.052])
            * s.op
        )
        side = q0[..., 0] - 0.012
        edge = np.abs(side) - op
        fr = q0[..., 2] > 0
        near = np.exp(-((np.maximum(edge, 0) / 0.055) ** 2)) * fr
        f = (
            0.013
            + 0.020 * k
            + k * (0.010 * np.sin(th * 6.5 + 1.0) + 0.007 * np.sin(th * 13.0 + 2.2 + y * 6))
            + np.maximum(lee, 0) * k * 1.0
            + 0.25 * np.minimum(lee, 0) * k * 0.0
            + near * (0.008 + 0.030 * k + 0.45 * max(0.0, np.abs(w).max()) * k * (np.sign(side) * w[0] > 0))
        )
        f = np.where(arm[:, None], 0.012 + 0.010 * sm(0.05, 0.2, 1.42 - y), f)
        P = q0.copy()
        P[..., [0, 2]] += rd[..., [0, 2]] * f[..., None]
        P[..., 1] = np.where(~arm[:, None] & (y < 1.25), 1.25 - (1.25 - y) * 1.20, y) + (np.maximum(lee, 0) * k * 0.55)
        P[..., [0, 2]] += w[[0, 2]] * (0.35 * k * (1 + 0.3 * np.sin(th * 3)))[..., None]
        W = s.bulk(np.concatenate([s.wor(P), a[..., 3:]], -1))
        W[..., 3:6] = normals(W[..., :3], key)
        al = np.concatenate([W, uv, arm[:, None, None].repeat(3, 1)], -1)
        al = cut(al, np.where(fr, edge, 1.0))
        al = cut(al, al[..., 1] * 0 + 1)
        W = al[..., :24].astype(np.float32)
        W[..., 22] = 40
        return W, al[..., 24:26], al[:, 0, 26] > 0.5, ends

    # ---------- hair ----------
    HL = (
        [0, 0.03, 0.05, 0.065, 0.078, 0.09, 0.11],
        [0.170, 0.172, 0.165, 0.148, 0.118, 0.088, 0.070],
    )  # the line where the hair begins: distance from the middle, height

    def way(s, u, v=0.0, n=30, end=None, ph=0.0, wv=1.0):
        """one lock: up from the brow, back over the crown, down to the collar in loose waves, in the space of the head. u = -1.2 (his right) .. 1.2"""
        C = np.array([0, 0.112, -0.004])
        rx, ry, rz = 0.104 + v, 0.108 + v, 0.114 + v
        cu, su = math.cos(u), math.sin(u)
        a0 = math.asin(np.clip((np.interp(abs(rx * su), *s.HL) - 0.112) / (ry * max(cu, 0.2)), -0.85, 0.75))
        a = np.linspace(a0, math.pi * 1.02, n)
        q = 0.024 * np.exp(-(((np.degrees(a) - 58) / 27) ** 2)) * cu**1.2
        top = (
            np.stack([(rx + 0.3 * q) * su * (1 - 0.10 * sm(2.2, 3.2, a)), (ry + q) * cu * np.sin(a), (rz + 0.7 * q) * cu * np.cos(a)], 1)
            + C
        )
        P1 = top[-1]
        e = (
            np.array([su * 0.068, -0.046 + 0.016 * math.sin(u * 11 + 1) + 0.010 * math.sin(u * 23), -0.076 - 0.014 * cu - v])
            if end is None
            else np.array(end, float)
        )
        t = np.linspace(0, 1, n)[1:, None]
        c1 = P1 + [0, -0.062, 0.004]
        c2 = e + [0, 0.040, 0.012]
        low = P1 * (1 - t) ** 3 + 3 * c1 * t * (1 - t) ** 2 + 3 * c2 * t * t * (1 - t) + e * t**3
        low = low + np.array([0.0065 * math.cos(u * 2 + ph), 0, -0.005]) * wv * np.sin(t * 6.5 + u * 3 + ph) * t + s.blow * (t**1.7)
        return np.vstack([top, low])

    def comb(s, k):
        U = np.linspace(-1.2, 1.2, 41)
        G = np.stack([s.way(u, 0.001) for u in U])
        W = s.head(G)
        i, j = np.meshgrid(np.arange(len(U) - 1), np.arange(G.shape[1] - 1), indexing='ij')
        i, j = i.ravel(), j.ravel()
        T = np.concatenate([np.stack([W[i, j], W[i + 1, j], W[i + 1, j + 1]], 1), np.stack([W[i, j], W[i + 1, j + 1], W[i, j + 1]], 1)])
        s.hs = T.astype(np.float32)
        s.locks = []
        R = s.R
        for q in range(int(520 * k)):
            g = round(R.uniform(-1.2, 1.2) * 7) / 7
            u = float(np.clip(g + R.normal(0, 0.045), -1.2, 1.2))
            e = np.array(
                [
                    math.sin(g) * 0.072 + R.normal(0, 0.005),
                    -0.052 + 0.020 * math.sin(g * 11 + 1) - 0.034 * R.random() ** 2,
                    -0.076 - 0.016 * math.cos(g) + R.normal(0, 0.007),
                ]
            )
            p = s.way(u, 0.002 + 0.005 * R.random(), 30, end=e, ph=g * 5, wv=1.3)
            p[:, 0] += 0.0025 * np.sin(np.linspace(0, 11, len(p)) + R.uniform(0, 6))
            s.locks.append(s.head(p))
        s.loose = []
        for u, e, a0, n_ in (
            (0.12, (0.040, 0.116, 0.120), 42, 4),
            (0.30, (0.066, 0.112, 0.098), 40, 3),
            (-0.08, (0.004, 0.126, 0.127), 41, 2),
        ):  # locks that have come loose and fall into the forehead
            C = np.array([0, 0.112, -0.004])
            a = math.radians(a0)
            for h_ in range(n_):
                d = np.array([R.normal(0, 0.003), R.normal(0, 0.006), R.normal(0, 0.002)])
                p0 = C + [0.106 * math.sin(u) + d[0], 0.124 * math.cos(u) * math.sin(a), 0.124 * math.cos(u) * math.cos(a)]
                e_ = np.array(e) + d * 2 + s.blow * 0.5
                t = np.linspace(0, 1, 16)[:, None]
                c1 = p0 + [0.010, 0.016, 0.020]
                c2 = e_ + [0.012, 0.034, 0.012]
                s.loose.append(s.head(p0 * (1 - t) ** 3 + 3 * c1 * t * (1 - t) ** 2 + 3 * c2 * t * t * (1 - t) + e_ * t**3))

    def lean(s, a, side=0.0):
        """the whole man leans from his feet: ahead (a) and to his left (side), radians"""
        c, q = math.cos(a), math.sin(a)
        X = np.array([[1, 0, 0], [0, c, -q], [0, q, c]])
        c, q = math.cos(side), math.sin(side)
        Z = np.array([[c, q, 0], [-q, c, 0], [0, 0, 1]])
        R = Z @ X
        r = lambda p: (np.asarray(p, float) @ R.T)
        for A in (s.body, s.shirt):
            A[..., :3] = r(A[..., :3])
            A[..., 3:6] = r(A[..., 3:6])
        s.J = r(s.J)
        s.O = r(s.O)
        s.M = R @ s.M
        s.Mi = np.linalg.inv(s.M)
        s.hs = r(s.hs).astype(np.float32)
        s.locks = [r(p) for p in s.locks]
        s.loose = [r(p) for p in s.loose]
        s.F = s.F @ R.T
        s.c0, s.c1 = r(s.c0), r(s.c1)
        s.tilt = R
        return s

    tilt = None

    # ---------- on the sheet ----------
    def scene(s, yaw=0.0, at=(0, 0, 0)):
        S = Set()
        S.org = set()
        s.yaw, s.at = yaw, np.array(at, float)
        s.Ry = rot(yaw, at)
        W = lambda p: tf(s.Ry, p)
        s.W = W
        s.n0 = S.people(s.body, yaw=yaw, at=at)
        s.n1 = S.people(s.shirt, yaw=yaw, at=at)
        s.idx = [('p', 0), ('p', 1)]
        S.no += 60
        J = s.J
        S.thing()
        s.ho = S.cur
        hp = W(s.hs.reshape(-1, 3)).reshape(-1, 3, 3)
        S.add(hp, normals(hp), tone=0.01, obj=s.ho)
        S.org.add(s.ho)
        s.cu = []
        for i, j, sd, t1, r in s.cuffs:  # the sleeve turned up once
            q = s.bulkp(np.array([J[i], J[j]])) if s.tilt is None else np.array([J[i], J[j]])
            d = nrm(q[1] - q[0])
            P = s.shirt[s.sl][..., :3].reshape(-1, 3).astype(float)
            v = P - q[0]
            ta = v @ d
            ra = v - ta[:, None] * d
            me = (np.linalg.norm(ra, axis=1) < 0.16) & (ta > 0.10)
            te = np.percentile(ta[me], 97)
            m = me & (ta > te - 0.045)
            c0 = ra[m].mean(0)
            rr = np.linalg.norm(ra[m] - c0, axis=1)
            rc = np.percentile(rr, 72)
            c = q[0] + c0
            S.thing()
            s.cu.append(S.cur)
            S.org.add(S.cur)
            S.tube(
                W(np.array([c + d * (te + b) for b in (-0.036, -0.032, -0.004, 0.003)])),
                np.array([rc + 0.001, rc + 0.0065, rc + 0.0085, rc + 0.004]),
                22,
                tone=0.62,
                caps=False,
            )
        q = s.bulkp(np.array([J[12], J[13]])) if s.tilt is None else np.array([J[12], J[13]])
        d = nrm(q[1] - q[0])
        c = q[1] - d * 0.030
        e1 = nrm(np.cross(d, [0, 0, 1.0]))
        e2 = np.cross(d, e1)
        a = np.linspace(0, 2 * np.pi, 25)
        S.thing()
        S.org.add(S.cur)
        s.ka = S.cur
        S.tube(W(np.array([c + (e1 * math.cos(b) + e2 * math.sin(b)) * 0.0385 for b in a])), 0.0042, 8, tone=0.95, caps=False)
        f = s.front()
        y = lambda x: 1.335 + (abs(x) / 0.078) ** 1.7 * 0.175
        xs = np.linspace(-0.078, 0.078, 41)
        ch = np.array([[x, y(x), f(x, y(x)) + 0.006] for x in xs])
        s.chain = W(s.wor(ch))
        p0 = np.array([0, 1.335 - 0.020, f(0, 1.31) + 0.007])
        b = np.linspace(0, 2 * np.pi, 26)
        S.thing()
        S.org.add(S.cur)
        s.pe = S.cur
        S.poly(W(s.wor(np.array([p0 + [0.0105 * math.cos(q_), 0.0155 * math.sin(q_), 0.003] for q_ in b[:-1]]))), tone=0.95, edge=False)
        s.S = S
        return S

    def bulkp(s, p):
        a = np.zeros((1, len(p), 24))
        a[0, :, :3] = p
        return s.bulk(a)[0, :, :3]

    def front(s):
        P = s.body[..., :3].reshape(-1, 3).astype(float)
        q = s.tor(P)
        q = q[(q[:, 2] > 0.0) & (np.abs(q[:, 0]) < 0.17) & (q[:, 1] > 1.1) & (q[:, 1] < 1.56)]
        T = cKDTree(q[:, :2])
        return lambda x, y: float((lambda d, i: (q[i, 2] / (d + 0.004)).sum() / (1 / (d + 0.004)).sum())(*T.query([x, y], 7)))

    def paint(
        s, cam, key, amb=0.2, ks=1.1, o=None, light=None, res=1800, fill_=None, wash=(1.18, 0.42), rim=None, face=1.0, seed=1, pw=0.95
    ):
        S = s.S
        B = S.draw(cam)
        H, W = B['H'], B['W']
        full = lambda q, v=0.0: B['full'](np.asarray(q, np.float32), v).reshape(H, W)
        K = cam.K
        obj = B['obj']
        P0 = (B['pos'] - s.at) @ s.Ry[:3, :3]
        q = s.tor(P0)
        h = s.inh(P0)
        nb = sum(len(p) for p, a in zip(S.P, S.A) if a[0] == 'b')
        # the vest: a deep round neck and wide holes for the arms; what lies outside is skin
        body = obj == s.n0
        ve = body & (B['cls'] == 3)
        xx_ = np.abs(q[:, 0])
        nk = np.where(q[:, 2] > 0, 1.385, 1.475) + np.clip(xx_ / 0.098, 0, 1.4) ** 2.6 * 0.12
        sk = ve & ((q[:, 1] > nk) | ((xx_ > 0.128 + 0.5 * np.maximum(0, 1.33 - q[:, 1])) & (q[:, 1] > 1.22)))
        B['cls'][sk] = 5
        B['reg'][sk] += 2
        skin = B['alb'][body & (B['cls'] == 5) & ~sk]
        st = float(np.median(skin)) if len(skin) else 0.16
        B['alb'][sk] = st
        ve &= ~sk
        # the printed shirt
        sh = obj == s.n1 + 40
        lab = print_()
        n = len(lab)
        pat = np.zeros(len(obj), np.int32)
        if sh.any():
            ti = B['t'][sh]
            o0 = nb + len(s.body)
            uv = s.uv[ti - o0]
            w = B['uvw'][sh]
            c = (uv * w[..., None]).sum(1) / 0.5 * n
            pat[sh] = lab[np.floor(c[:, 1]).astype(int) % n, np.floor(c[:, 0]).astype(int) % n]
            B['cls'][sh] = 3
            B['reg'][sh] = 500000 + pat[sh]
        far_ = B['gn'][sh]
        inner = np.zeros(len(obj), bool)
        B['alb'][sh] = np.where(pat[sh] == 0, 0.055, np.where(pat[sh] < 3, 0.62, np.where(pat[sh] == 8, 0.03, 0.40)))
        # beard and brows
        x, y, z = h[:, 0], h[:, 1], h[:, 2]
        he = body & (np.abs(x) < 0.1) & (y > -0.06) & (y < 0.15) & (z > -0.02)
        no = noise2(H, W, 3.2 * K, 5).ravel()[B['ix']] * 0.0035
        ck = np.interp(z, [0.00, 0.022, 0.040, 0.060, 0.085, 0.105, 0.13], [0.118, 0.112, 0.070, 0.052, 0.043, 0.046, 0.051])
        under = np.interp(z, [0.0, 0.03, 0.07, 0.12], [0.012, -0.018, -0.036, -0.045])
        lips = (np.abs(x) < 0.029 - 0.55 * np.abs(y - 0.024)) & (y > 0.0115) & (y < 0.0345) & (z > 0.08)
        mo = (np.abs(x) < 0.012) & (y > 0.0445) & (z > 0.1)
        be = he & (z > 0.012) & (y < ck + no) & (y > under + no) & ~lips & ~mo
        B['alb'][be] = 0.022
        br = he & (y > 0.106) & (y < 0.128) & (np.abs(x) > 0.010) & (np.abs(x) < 0.062) & (z > 0.05) & (B['alb'] < 0.80 * st)
        B['alb'][br] *= 0.22
        B['alb'][lips & he] *= 0.72
        hl = np.interp(np.abs(x), *s.HL)
        bare = body & (B['cls'] == 1) & (z > 0.03) & (y < hl + 0.004)
        B['cls'][bare] = 5
        B['alb'][bare] = st
        B['reg'][bare] = (
            np.median(B['reg'][body & (B['cls'] == 5) & (y > 0.05) & (y < 0.1) & (z > 0.08)])
            if (body & (B['cls'] == 5) & (y > 0.05) & (y < 0.1) & (z > 0.08)).any()
            else 1
        )
        hr = (obj == s.ho) | (body & (B['cls'] == 1) & (y > 0.02) & ((z < 0.03) | (y > hl)))

        def L(B_, k, a, loc):
            v = (
                amb * a
                + ks * np.power(np.maximum(k, 0), 0.8)
                + (0 if fill_ is None else fill_[1] * np.maximum((B['N'] * nrm(np.array(fill_[0], float))).sum(-1), 0))
            ) * (0.38 + 0.62 * loc)
            v = v * np.where(sh & (pat == 0), 0.62, 1.0) * np.where(body & (B['cls'] == 5), face, 1.0)
            v = np.where(be, np.minimum(v, 0.16), v)
            v = np.where(hr, 0.02, v)
            if rim is not None:
                rr = (
                    np.maximum((B['N'] * nrm(np.array(rim[0], float))).sum(-1), 0)
                    * np.clip(1 - np.abs((B['N'] * B['view']).sum(-1)), 0, 1) ** 1.5
                    * rim[1]
                )
                v = v + rr * ~hr
            return v

        P = paint(
            S,
            cam,
            key=key,
            c=s.at + [0, 1, 0],
            R=1.5,
            L=L,
            sky=16,
            res=res,
            cut=B,
            seed=seed,
            o=dict(
                dict(
                    w0=2.5,
                    w1=1.15,
                    det=1.3,
                    th=0.0055,
                    t0=0.46,
                    t1=0.72,
                    s=(6.2, 2.6),
                    w=(0.6, 1.5),
                    ln=(7, 50),
                    zref=float(np.percentile(B['Z'].ravel()[B['ix']], 20)),
                ),
                **(o or {})
            ),
        )
        ink = P['ink']
        R = np.random.default_rng(seed + 50)
        pr = lambda p: cam.pr(s.W(p))
        Zm = cv2.dilate(np.where(B['Z'] > 1e8, 1e9, B['Z']), np.ones((3, 3), np.float32))
        uh = cam.f / float(np.linalg.norm(cam.e - s.W(s.O)))  # units per metre at the head
        # hair: black, with the shine where the light runs across the locks
        m = full(hr) > 0.5
        m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
        [fill(ink, p, 8, 0.97) for p in poly_of(m.astype(np.float32), 0.35, 8)]
        ld = nrm(np.array(key, float))
        vd = nrm(cam.e - s.W(s.O))
        hv = nrm(ld + vd)

        def vis(p, eps=0.02):
            xy, zz = pr(p)
            i, j = np.round(xy[:, 0] * K - 0.5).astype(int), np.round(xy[:, 1] * K - 0.5).astype(int)
            ok = (i >= 0) & (j >= 0) & (i < W) & (j < H)
            v = np.zeros(len(p), bool)
            v[ok] = zz[ok] < Zm[j[ok], i[ok]] + eps
            return xy, v, ok, i, j

        c_ = s.W(s.head([0, 0.10, -0.01]))
        lw = np.clip(uh / 450, 0.7, 2.4)
        for k, p in enumerate(s.locks):
            xy, v, ok, i, j = vis(p)
            T = nrm(np.gradient(s.W(p), axis=0))
            nn = nrm(s.W(p) - c_)
            sp = (
                np.sqrt(np.clip(1 - (T @ hv) ** 2, 0, 1)) ** 22
                * np.clip(nn @ ld * 0.8 + 0.35, 0, 1)
                * np.clip((nn * nrm(cam.e - s.W(p))).sum(1) * 2.2, 0, 1)
            )
            sp += 0.22 * np.clip(nn @ ld, 0, 1) ** 2
            on = v & (sp > R.uniform(0.12, 0.75))
            a = 0
            n_ = len(p)
            while a < n_ and k % 5 < 3:
                if not on[a]:
                    a += 1
                    continue
                b = a
                while b < n_ and on[b]:
                    b += 1
                if b - a > 2:
                    t = np.linspace(0, 1, b - a)
                    ink.add(
                        np.column_stack([xy[a:b], np.maximum(0.12, 0.40 * lw * np.sin(np.pi * t) ** 0.7 * np.clip(sp[a:b] * 1.3, 0.3, 1))]),
                        5,
                        0.82,
                    )
                a = b
            if k % 4 == 1:  # long lines that say which way it was combed
                a, b = sorted(R.integers(1, n_ - 2, 2))
                b = min(n_ - 1, max(b, a + 9))
                g = np.flatnonzero(v[a:b]) + a
                if len(g) > 6 and np.all(np.diff(g) == 1):
                    t = np.linspace(0, 1, len(g))
                    ink.add(np.column_stack([xy[g], np.maximum(0.12, 0.27 * lw * np.sin(np.pi * t) ** 0.6)]), 5, 0.62)
            if k % 5 == 4 or k % 7 == 1:  # single hairs that leave the outline
                a = int(R.integers(26, 46))
                q_ = xy[a:]
                v2 = v[a:]
                if v2.any() and len(q_) > 4:
                    d = np.cumsum(np.full((len(q_), 2), [R.normal(0, 0.10), R.normal(0.05, 0.06)]), 0) * lw
                    t = np.linspace(0, 1, len(q_))
                    w_ = np.maximum(0.14, (0.62 if k % 3 else 1.5) * lw * (1 - t**1.5))
                    f_ = v2 | (np.arange(len(q_)) > len(q_) * 0.6)
                    g = np.flatnonzero(f_)
                    ink.add(np.column_stack([(q_ + d)[g[0] : g[-1] + 1], w_[g[0] : g[-1] + 1]]), 4) if len(g) > 3 else None
        for p in s.loose:
            xy, v, ok, i, j = vis(p, 0.03)
            if v.mean() > 0.6:
                for e in range(3):
                    d = R.normal(0, 0.5, 2) * lw
                    t = np.linspace(0, 1, len(xy))
                    ink.add(np.column_stack([xy + d * t[:, None] * 2, np.maximum(0.16, lw * (0.95 - 0.25 * e) * (1 - t**1.4))]), 4)
        # beard: short hairs, thick on the chin, thin on the cheek
        bm = cv2.morphologyEx((full(be) > 0.5).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        g = G(bm.astype(np.float32), 2.2 * K * lw)
        inside = np.clip((g - 0.5) * 2, 0, 1)
        if bm.any():
            bx, by = np.nonzero(bm)[1], np.nonzero(bm)[0]
            dn = nrm(cam.R @ (s.Ry[:3, :3] @ s.M @ np.array([0, -1.0, 0.25])))[:2] * [1, -1]
            nb_ = int(min(1500, bm.sum() / K / K / (2.6 * lw)))
            pk = R.choice(len(bx), min(len(bx), nb_), replace=False)
            cxm = bx.mean()
            for i, j in zip(bx[pk], by[pk]):
                l = R.uniform(2.2, 5.0) * lw
                an = math.atan2(dn[1], dn[0]) + R.normal(0, 0.32) - (i - cxm) / (np.ptp(bx) + 1) * 0.9
                d = np.array([math.cos(an), math.sin(an)])
                c = np.array([i, j]) / K
                b = R.normal(0, 0.5) * lw
                n2 = np.array([-d[1], d[0]])
                w_ = lw * R.uniform(0.34, 0.62) * (0.55 + 0.45 * inside[j, i])
                ink.add([[*(c - d * l * 0.5), w_ * 0.8], [*(c + n2 * b), w_], [*(c + d * l * 0.5), 0.14]], 4, 0.95)
            ed = cv2.dilate(bm, np.ones((3, 3), np.uint8)) - bm
        # scar, chain
        f = s.face()
        t = np.linspace(0, 1, 7)
        sc = np.array([[0.043 - 0.010 * a + 0.002 * math.sin(a * 5), 0.134 - 0.036 * a, 0] for a in t])
        sc[:, 2] = [f(*q_[:2]) + 0.002 for q_ in sc]
        xy, v, *_ = vis(s.head(sc), 0.012)
        if v.mean() > 0.7:
            ink.add(np.column_stack([xy, np.full(7, 0.62 * lw) * np.sin(np.pi * np.clip(t, 0.06, 0.94)) ** 0.5]), 5, 1.0)
            ink.add(np.column_stack([xy + [0.9 * lw, 0], np.full(7, 0.2)]), 1, 0.8)
        xy, zz = cam.pr(s.chain)
        i, j = np.clip(np.round(xy[:, 0] * K - 0.5).astype(int), 0, W - 1), np.clip(np.round(xy[:, 1] * K - 0.5).astype(int), 0, H - 1)
        v = zz < Zm[j, i] + 0.022
        a = 0
        lc = cam.f / float(np.median(zz)) / 450
        while a < len(v):
            if not v[a]:
                a += 1
                continue
            b = a
            while b < len(v) and v[b]:
                b += 1
            if b - a > 2:
                q_ = xy[a:b]
                ink.add(np.column_stack([q_, np.full(b - a, 1.15 * lc)]), 4)
                L_ = arc(q_)
                m_ = max(2, int(L_[-1] / (3.1 * lc)))
                for e in np.linspace(0, L_[-1], m_)[:-1]:
                    p = np.array([np.interp(e, L_, q_[:, 0]), np.interp(e, L_, q_[:, 1])])
                    p2 = np.array([np.interp(e + 1.5 * lc, L_, q_[:, 0]), np.interp(e + 1.5 * lc, L_, q_[:, 1])])
                    ink.add([[*p, 0.58 * lc], [*p2, 0.58 * lc]], 5, 1.0)
            a = b
        # ribs of the vest: thin lines that follow his body
        vm = (full(ve) > 0.5).astype(np.uint8)
        vm = cv2.erode(vm, np.ones((3, 3), np.uint8))
        if vm.any():
            hatching(
                B,
                ink,
                vm * 0.75,
                np.full((H, W), 1.571, np.float32),
                None,
                t0=0.5,
                s=(6.2 * lc, 5.2 * lc),
                w=(0.28, 0.40),
                ln=(16, 70),
                seed=seed + 31,
                cl=3,
            )
        T = P['T']
        T = np.where(m, 1.0, np.where(bm > 0, np.maximum(T, 0.80), T)).astype(np.float32)
        w0 = np.clip(small(T) * wash[0] - wash[1], 0, 1) * pw
        return dict(P, T=T, wash=w0, mask=small((B['Z'] < 1e8).astype(np.float32)), hair=m)

    def face(s):
        P = s.inh(s.body[..., :3].reshape(-1, 3))
        q = P[(P[:, 2] > 0.03) & (np.abs(P[:, 0]) < 0.09) & (P[:, 1] > 0.0) & (P[:, 1] < 0.18)]
        T = cKDTree(q[:, :2])
        return lambda x, y: float((lambda d, i: (q[i, 2] / (d + 0.002)).sum() / (1 / (d + 0.002)).sum())(*T.query([x, y], 5)))


if __name__ == '__main__':
    if os.environ.get('KP_BOOKED') and 'alone' not in sys.argv and os.path.exists(D + 'build/batch.txt'):
        import pr_batch

        pr_batch.run()
        sys.exit()
    K = 1.0
    say('start')
    Hb = Hero('back', wind=(0.10, -0.05), blow=(0.03, 0.02, -0.01))
    S = Hb.scene(yaw=2.75)
    c = Cam((0, 1.45, 6.1), (0, 1.02, 0), 19.5, K=K, shift=(-430, 0))
    a = Hb.paint(c, (-0.95, 0.55, -0.1), amb=0.16, ks=1.15)
    say('back', len(a['ink']))
    Hf = Hero('front', wind=(-0.06, -0.02), blow=(-0.02, 0.01, 0))
    Hf.scene(yaw=-0.32)
    c = Cam((0, 1.45, 6.1), (0, 1.02, 0), 19.5, K=K, shift=(0, 0))
    b = Hf.paint(c, (-0.62, 0.72, 0.55))
    say('front', len(b['ink']))
    c3 = Cam((0, 1.62, 2.6), (0, 1.47, 0), 19.5, K=K, shift=(450, 0))
    d = Hf.paint(c3, (-0.62, 0.72, 0.55))
    say('near', len(d['ink']))
    LL = [Layer(n_, 0.1, q_['ink'], q_['wash'], q_['mask']) for n_, q_ in zip('abd', (a, b, d))]
    pickle.dump(LL, open(D + 'art/hero_test.pkl', 'wb'))
    look(LL, sys.argv[1] if len(sys.argv) > 1 else 'hero1.jpg', 1.25)
    say('done')
