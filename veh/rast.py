"""rast.py out.jpg "name[+piece@dx,dy,dz..]:view,view" ... : looks at cached models without Blender or a browser. Back faces are violet, places for lettering are bluish. env W H COLS PAINT (hex) LOD (0 near 1 far)"""

import sys, os, pickle, math, numpy as np
from PIL import Image

CD = '/tmp/v/cache/'
W, H = int(os.environ.get('W', 560)), int(os.environ.get('H', 380))
SS = int(os.environ.get('SS', 2))
LOD = int(os.environ.get('LOD', 0))
CULL = int(os.environ.get('CULL', 1))
TURN = {int(q.split(':')[0]): float(q.split(':')[1]) for q in os.environ.get('TURN', '').split(',') if q}
TX = 30
WH = {
    'stbus': [(1.05, 3.0, 0.5), (-1.05, 3.0, 0.5), (1.07, -2.55, 0.5), (-1.07, -2.55, 0.5)],
    'scbus': [(1.05, 2.35, 0.45), (-1.05, 2.35, 0.45), (1.07, -2.05, 0.45), (-1.07, -2.05, 0.45)],
    'edd': [(1.08, 2.62, 0.48), (-1.08, 2.62, 0.48), (1.08, -2.62, 0.48), (-1.08, -2.62, 0.48)],
    'emidi': [(0.92, 1.86, 0.41), (-0.92, 1.86, 0.41), (0.92, -2.06, 0.41), (-0.92, -2.06, 0.41)],
    'bus1': [(1.04, 2.75, 0.5), (-1.04, 2.75, 0.5), (1.04, -2.75, 0.5), (-1.04, -2.75, 0.5)],
    'slbus': [(1.08, 3.3, 0.5), (-1.08, 3.3, 0.5), (1.08, -2.9, 0.5), (-1.08, -2.9, 0.5)],
    'apbus': [(1.08, 3.3, 0.5), (-1.08, 3.3, 0.5), (1.08, -2.9, 0.5), (-1.08, -2.9, 0.5)],
    'tour': [(1.04, 2.75, 0.5), (-1.04, 2.75, 0.5), (1.04, -2.75, 0.5), (-1.04, -2.75, 0.5)],
    'ttvan': [(0.80, 1.92, 0.35), (-0.80, 1.92, 0.35), (0.80, -1.72, 0.35), (-0.80, -1.72, 0.35)],
    'cycle': [(0, 0.62, 0.345), (0, -0.5, 0.345)],
    'trike': [(0, 1.02, 0.205), (0.57, -0.92, 0.205), (-0.57, -0.92, 0.205)],
    'mini': [(0.605, 1.22, 0.27), (-0.605, 1.22, 0.27), (0.605, -1.08, 0.27), (-0.605, -1.08, 0.27)],
    'bike': [(0, 0.68, 0.30), (0, -0.62, 0.30)],
    'truck': [(1.02, 2.7, 0.5), (-1.02, 2.7, 0.5), (1.04, -1.75, 0.5), (-1.04, -1.75, 0.5)],
    'ambulance': [(0.80, 1.78, 0.35), (-0.80, 1.78, 0.35), (0.80, -1.38, 0.35), (-0.80, -1.38, 0.35)],
}
WK = {
    'cycle': ('cycle', 0.345),
    'trike': ('auto', 0.205),
    'ambulance': ('steel', 0.33),
    'ttvan': ('steel', 0.33),
    'mini': ('steel', 0.33),
    'bike': ('bike', 0.30),
}
VW = {
    'fl': (0.62, 0.30, 0.78, 0, 0.42, 0.04),
    'fr': (-0.62, 0.30, 0.78, 0, 0.42, 0.04),
    'rl': (0.60, 0.34, -0.80, 0, 0.42, -0.04),
    'rr': (-0.60, 0.34, -0.80, 0, 0.42, -0.04),
    'left': (1.15, 0.22, 0, 0, 0.45, 0),
    'right': (-1.15, 0.22, 0, 0, 0.45, 0),
    'front': (0.10, 0.18, 1.15, 0, 0.45, 0.3),
    'rear': (-0.10, 0.22, -1.15, 0, 0.45, -0.3),
    'top': (0.35, 0.95, 0.15, 0, 0.4, 0),
    'face': (0.34, 0.16, 0.80, 0.0, 0.33, 0.42),
    'tail': (-0.32, 0.24, -0.80, 0, 0.42, -0.42),
}
SHN = ['decalA', 'decalB', 'decalC', 'decalD', 'decalE', 'dash']
TXN = [
    'plain',
    'paint',
    'chrome',
    'steel',
    'cast',
    'rubber',
    'plastic',
    'rexine',
    'print',
    'cloth',
    'carpet',
    'canvas',
    'chequer',
    'planks',
    'rust',
    'mesh',
    'lens',
    'jute',
    'tyreA',
    'tyreB',
    'trim',
    'decalA',
    'decalB',
    'dash',
    'glass',
    'panel',
    'beads',
    'crack',
    'decalC',
    'decalD',
    'decalE',
]
SHR = (
    np.fromfile('/tmp/v/sheets.raw', np.uint8).reshape(len(SHN), 1024, 1024, 4).astype(np.float32) / 255
    if os.path.exists('/tmp/v/sheets.raw')
    else None
)


def load(n):
    r = pickle.load(open(CD + n + '.pkl', 'rb'))
    return (r[0], r[1], r[2]) if len(r) == 3 else (r[0], {}, r[1])


def tri(n, paint=(1, 1, 1), off=(0, 0, 0), k=1, rot=0, sx=1):
    r = load(n)
    H = r[1].get('hinge', {}) if isinstance(r[1], dict) else {}
    r = r[2 * LOD]
    out = []
    if TURN and H:  # doors, lids and bumpers turned as the shader turns them: TURN='12:1.4,13:-1.4'
        r = dict(r)
        for pn, an in TURN.items():
            if pn not in H:
                continue
            h = np.array(H[pn], float)
            c_, s_ = math.cos(an), math.sin(an)
            ax = 2 if pn in (1, 2, 7) else 0 if pn < 5 else 1
            for a, b, q_ in (('p', 'n', 's'), ('gp', 'gn', 'gs')):
                m = np.round(r[q_][:, 7]) == pn
                A = r[a].reshape(-1, 3).astype(float).copy()
                B = r[b].reshape(-1, 3).astype(float).copy()
                for X, o in ((A, h), (B, np.zeros(3))):
                    v = X[m] - o
                    X[m] = (
                        np.stack([v[:, 0], c_ * v[:, 1] - s_ * v[:, 2], s_ * v[:, 1] + c_ * v[:, 2]], 1)
                        if ax == 0
                        else (
                            np.stack([c_ * v[:, 0] + s_ * v[:, 2], v[:, 1], -s_ * v[:, 0] + c_ * v[:, 2]], 1)
                            if ax == 1
                            else np.stack([c_ * v[:, 0] - s_ * v[:, 1], s_ * v[:, 0] + c_ * v[:, 1], v[:, 2]], 1)
                        )
                    ) + o
                r[a] = A
                r[b] = B
    for a, b, c, s in (('p', 'n', 'c', 's'), ('gp', 'gn', 'gc', 'gs')):
        p = r[a].reshape(-1, 3).astype(np.float64) * k * np.array([sx, 1, 1])
        m = r[b].reshape(-1, 3)
        col = r[c].copy().reshape(-1, 3)
        q = r[s]
        if rot:
            p = p * np.array([-1, 1, -1])
            m = m * np.array([-1, 1, -1])
        w = (q[:, 3] > 0.95) | ((q[:, 3] > 0.3) & (q[:, 3] < 0.5))
        col[w] *= np.array(paint)
        if a == 'p':
            ao = r['a'] if 'a' in r else np.ones(len(p))
        else:
            ao = np.ones(len(p))
        sh = np.full(len(p), -1)
        uv = np.zeros((len(p), 2))
        if a == 'p' and SHR is not None:
            kd = r['k'].reshape(-1)
            uv = r['u'].reshape(-1, 2)
            idx = {TXN.index(n): i for i, n in enumerate(SHN)}
            for t, i in idx.items():
                sh[(kd == 2) & (np.round(q[:, 5]) == t)] = i
                sh[(kd == 3) & (np.round(q[:, 4]) == t)] = i + 100
        out.append((p + np.array(off), m, col, np.asarray(ao), q[:, 0], sh, uv))
    return out


def view(T, cam, tgt, fov=42):
    w, h = W * SS, H * SS
    cam = np.array(cam, float)
    f = np.array(tgt, float) - cam
    f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0])
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    F = h / 2 / math.tan(math.radians(fov / 2))
    y = np.linspace(1, 0, h)[:, None, None]
    img = np.array([0.62, 0.68, 0.74]) * y + np.array([0.86, 0.86, 0.84]) * (1 - y)
    img = np.repeat(img, w, 1)
    zb = np.full((h, w), 1e9)
    L1 = np.array([0.45, 0.75, 0.48])
    L1 /= np.linalg.norm(L1)
    L2 = np.array([-0.6, 0.35, -0.5])
    L2 /= np.linalg.norm(L2)
    # ground
    ys, xs = np.mgrid[0:h, 0:w]
    d = f[None, None] * F + r * (xs - w / 2)[..., None] + u * (h / 2 - ys)[..., None]
    t = np.where(d[..., 1] < -1e-6, -cam[1] / np.minimum(d[..., 1], -1e-6), 1e9)
    g = t < 200
    img[g] = [0.36, 0.36, 0.37]
    zb[g] = t[g] * F
    for ps in (0, 1):
        for part in T:
            p, n, c, a, l, sh, uv = part[ps]
            SH3 = sh.reshape(-1, 3)[:, 0]
            UV3 = uv.reshape(-1, 3, 2)
            if not len(p):
                continue
            q = p - cam
            z = q @ f
            X = w / 2 + q @ r / np.maximum(z, 0.02) * F
            Y = h / 2 - q @ u / np.maximum(z, 0.02) * F
            X, Y, z = X.reshape(-1, 3), Y.reshape(-1, 3), z.reshape(-1, 3)
            P3 = p.reshape(-1, 3, 3)
            N3 = n.reshape(-1, 3, 3)
            C3 = c.reshape(-1, 3, 3)[:, 0]
            A3 = np.asarray(a).reshape(-1, 3)
            L3 = l.reshape(-1, 3)[:, 0]
            gn = np.cross(P3[:, 1] - P3[:, 0], P3[:, 2] - P3[:, 0])
            back = np.einsum('ij,ij->i', gn, cam - P3[:, 0]) < 0
            x0 = np.floor(X.min(1)).astype(int)
            x1 = np.ceil(X.max(1)).astype(int)
            y0 = np.floor(Y.min(1)).astype(int)
            y1 = np.ceil(Y.max(1)).astype(int)
            ok = (z.min(1) > 0.05) & (x1 > 0) & (y1 > 0) & (x0 < w) & (y0 < h) & (x1 - x0 < 4 * w)
            if ps or CULL:
                ok &= ~back
            for i in np.nonzero(ok)[0]:
                a0, a1, b0, b1 = max(0, x0[i]), min(w, x1[i] + 1), max(0, y0[i]), min(h, y1[i] + 1)
                if a1 <= a0 or b1 <= b0:
                    continue
                xa, xb, xc = X[i]
                ya, yb, yc = Y[i]
                D = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc)
                if abs(D) < 1e-9:
                    continue
                gx = np.arange(a0, a1) + 0.5
                gy = (np.arange(b0, b1) + 0.5)[:, None]
                w0 = ((yb - yc) * (gx - xc) + (xc - xb) * (gy - yc)) / D
                w1 = ((yc - ya) * (gx - xc) + (xa - xc) * (gy - yc)) / D
                w2 = 1 - w0 - w1
                m = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
                if not m.any():
                    continue
                zi = 1 / (w0 / z[i, 0] + w1 / z[i, 1] + w2 / z[i, 2])
                zv = zb[b0:b1, a0:a1]
                m &= zi < zv
                if not m.any():
                    continue
                if ps:
                    im = img[b0:b1, a0:a1]
                    im[m] = im[m] * 0.55 + np.array([0.16, 0.21, 0.25]) * 0.45
                    continue
                if back[i]:
                    col = np.array([0.80, 0.12, 0.85])
                    im = img[b0:b1, a0:a1]
                    im[m] = col
                    zv[m] = zi[m]
                    continue
                W0, W1, W2 = w0[m], w1[m], w2[m]
                nn = W0[:, None] * N3[i, 0] + W1[:, None] * N3[i, 1] + W2[:, None] * N3[i, 2]
                nn /= np.maximum(np.linalg.norm(nn, axis=1)[:, None], 1e-6)
                ao = W0 * A3[i, 0] + W1 * A3[i, 1] + W2 * A3[i, 2]
                lam = np.maximum(nn @ L1, 0) * 0.85 + np.maximum(nn @ L2, 0) * 0.22 + 0.42 + 0.12 * nn[:, 1]
                k = (lam * (0.35 + 0.65 * ao))[:, None]
                bc = C3[i][None]
                if SH3[i] >= 0:
                    zz_ = 1 / z[i]
                    wz = W0 * zz_[0] + W1 * zz_[1] + W2 * zz_[2]
                    uu = (W0 * zz_[0] * UV3[i, 0, 0] + W1 * zz_[1] * UV3[i, 1, 0] + W2 * zz_[2] * UV3[i, 2, 0]) / wz
                    vv = (W0 * zz_[0] * UV3[i, 0, 1] + W1 * zz_[1] * UV3[i, 1, 1] + W2 * zz_[2] * UV3[i, 2, 1]) / wz
                    tx = SHR[SH3[i] % 100][np.clip(((1 - vv) * 1024).astype(int), 0, 1023), np.clip((uu * 1024).astype(int), 0, 1023)]
                    al = tx[:, 3:4]
                    bc = tx[:, :3] if SH3[i] >= 100 else np.sqrt(np.clip(bc**2 * (1 - al) + tx[:, :3] ** 2, 0, 1))
                col = (
                    np.sqrt(np.clip((bc**2.0) * k * 1.15, 0, 1))
                    if L3[i] < 0.5
                    else np.minimum(1, C3[i] * 1.1)[None] * np.ones((len(W0), 1))
                )
                img[b0:b1, a0:a1][m] = col
                zv[m] = zi[m]
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    return im.resize((W, H), Image.LANCZOS)


def main():
    ims = []
    for q in sys.argv[2:]:
        nm, vs = q.split(':')
        P = nm.split('+')
        base = P[0]
        pc = tuple(int(os.environ.get('PAINT', 'ffffff')[i : i + 2], 16) / 255 for i in (0, 2, 4))
        T = [tri(base, pc)]
        for x in P[1:]:
            a = x.split('@')
            o = [float(v) for v in a[1].split(',')] if len(a) > 1 else [0, 0, 0]
            col = (1, 1, 1)
            if len(a) > 2:
                col = tuple(int(a[2][i : i + 2], 16) / 255 for i in (0, 2, 4))
            T.append(tri('+' + a[0], col, o[:3], 1, 0, o[3] if len(o) > 3 else 1))
        k, R0 = WK.get(base, ('bus', 0.5))
        for x, z, r in WH.get(base, []):
            T.append(tri('wheels_' + k, (1, 1, 1), (x, r, z), r / R0, 1 if x > 0 else 0))
        p = np.concatenate([t[0][0] for t in T])
        L = float(np.ptp(p[:, 2]))
        Ht = float(np.percentile(p[:, 1], 99.7))
        K = max(L * 0.92, Ht * 1.15) * float(os.environ.get('Z', '.74'))
        for v in vs.split(','):
            if v.startswith('('):
                a = [float(t) for t in v[1:-1].split(';')]
                ims.append(view(T, a[:3], a[3:6], a[6] if len(a) > 6 else 42))
            else:
                a = VW[v]
                ims.append(view(T, (a[0] * K * 1.35, a[1] * K + 0.35 * Ht, a[2] * K * 1.35), (a[3] * K, a[4] * Ht * 1.05, a[5] * K)))
    n = int(os.environ.get('COLS', 3))
    r = -(-len(ims) // n)
    g = Image.new('RGB', (W * n, H * r))
    [g.paste(m, ((i % n) * W, (i // n) * H)) for i, m in enumerate(ims)]
    g.save(sys.argv[1], quality=88)


main()
