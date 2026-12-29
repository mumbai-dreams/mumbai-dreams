"""Avatar textures -> 1024 colour (cloth and skin normalised so the game can tint them), normal, region mask (R shirt, G trousers, B skin) and hair cards."""

import numpy as np, cv2, os, sys, glob, json
from PIL import Image

R = 'assets/microsoft-rocketbox/Assets/Avatars/'
S = 2048
BODY = [
    'Pelvis',
    'Spine',
    'Spine1',
    'Spine2',
    'Neck',
    'Head',
    'L Clavicle',
    'L UpperArm',
    'L Forearm',
    'L Hand',
    'R Clavicle',
    'R UpperArm',
    'R Forearm',
    'R Hand',
    'L Thigh',
    'L Calf',
    'L Foot',
    'L Toe0',
    'R Thigh',
    'R Calf',
    'R Foot',
    'R Toe0',
]
GR = {
    'Pelvis': 'pel',
    'Spine': 'tor',
    'Spine1': 'tor',
    'Spine2': 'tor',
    'Neck': 'neck',
    'Head': 'head',
    'Clavicle': 'tor',
    'UpperArm': 'uarm',
    'Forearm': 'farm',
    'Hand': 'hand',
    'Thigh': 'leg',
    'Calf': 'calf',
    'Foot': 'foot',
    'Toe0': 'foot',
}


def grp(j):
    return GR[BODY[j].replace('L ', '').replace('R ', '')] if j < 22 else 'head' if j < 25 else 'hand'


lin = lambda x: np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
srgb = lambda x: np.where(x <= 0.0031308, x * 12.92, 1.055 * np.clip(x, 0, None) ** (1 / 2.4) - 0.055)


def load(n, k):
    f = glob.glob(R + f'*/{n}/Textures/*{k}.tga')
    if not f:
        return None
    a = np.asarray(Image.open(f[0]))
    return a[..., [2, 1, 0] + ([3] if a.shape[2] == 4 else [])].copy()


def isskin(c):  # c: bgr 0..255 float rows
    b, g, r = c[..., 0], c[..., 1], c[..., 2]
    mx = np.maximum(r, 1e-3)
    sat = (mx - np.minimum(np.minimum(r, g), b)) / mx
    hue = np.degrees(np.arctan2(1.732 * (g - b), 2 * r - g - b))
    return (r > 70) & (r >= g) & (g >= b - 4) & (hue > 4) & (hue < 37) & (sat > 0.17) & (sat < 0.72)


CFG = json.load(open('people/cfg.json'))


def islands(uv, T):  # which separate piece of the flat pattern each triangle belongs to
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components

    _, ids = np.unique(np.round(uv * 4096).astype(int), axis=0, return_inverse=True)
    q = ids.reshape(-1)[T]
    n = int(q.max()) + 1
    e = np.concatenate([q[:, :2], q[:, 1:]])
    return connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)[1][q[:, 0]]


def run(n):
    Z = np.load(f'npz/{n}.npz')
    uv, j, w, m, t = Z['uv0'], Z['j0'], Z['w0'], Z['m0'], Z['t0']
    cfg = CFG.get(n, {})
    res = {}
    lay = []
    for k, name in ((0, 'body'), (1, 'head')):
        col = load(n, name + '_color')
        for x0, y0, x1, y1 in (cfg.get('erase', []) if k == 0 else []):
            q = np.zeros(col.shape[:2], np.uint8)
            h = col.shape[0]
            q[int(y0 * h) : int(y1 * h), int(x0 * h) : int(x1 * h)] = 255
            small = cv2.resize(col, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
            ip = cv2.resize(
                cv2.inpaint(small, cv2.resize(q, None, fx=0.25, fy=0.25), 5, cv2.INPAINT_TELEA), (h, h), interpolation=cv2.INTER_CUBIC
            )
            grain = col.astype(np.float32) - cv2.GaussianBlur(col.astype(np.float32), (0, 0), 6)
            src = np.roll(grain, int(0.12 * h), 0)
            col = np.where(q[..., None] > 0, np.clip(ip + src, 0, 255), col).astype(np.uint8)
        col = col.astype(np.float32)
        if k == 1 and os.path.exists(f'enc/eye_{n}.png'):  # dark brown irises for everyone; reflections and pupils stay
            em = cv2.imread(f'enc/eye_{n}.png', 0)
            ys, xs = np.nonzero(em)
            q = col.shape[0] / 2048
            cx, cy, r = (xs.min() + xs.max()) / 2 * q, (ys.min() + ys.max()) / 2 * q, (xs.max() - xs.min()) * 0.160 * q
            Y, X = np.mgrid[0 : col.shape[0], 0 : col.shape[1]].astype(np.float32)
            d = np.hypot(X - cx, Y - cy)
            a = np.clip((r - d) / (r * 0.10), 0, 1)
            L = (col @ np.array([0.114, 0.587, 0.299], np.float32)) / 255
            hi = np.clip((L - 0.60) / 0.12, 0, 1)
            br = np.stack([L * 0.30, L * 0.52, L * 0.88], 2) * 255 * 0.62
            a = (a * (1 - hi))[..., None]
            col = (col * (1 - a) + br * a).astype(np.float32)
        nrm = load(n, name + '_normal')
        H = col.shape[0]
        T = t[m[t[:, 0]] == k]
        bl = cv2.blur(col, (9, 9))
        cat = np.zeros((H, H), np.uint8)
        info = []
        for tri in T:
            P = np.stack([(uv[tri, 0] % 1.0001) * H, (1 - uv[tri, 1] % 1.0001) * H], 1)
            c = P.mean(0)
            q = np.vstack([c[None], (P + c) / 2, P * 0.8 + c * 0.2]).astype(int).clip(0, H - 1)
            a = np.median(bl[q[:, 1], q[:, 0]], 0)
            W = np.zeros(55)
            for v in tri:
                np.add.at(W, j[v], w[v])
            info.append((P, a, grp(int(W.argmax()))))
        I = islands(uv, T)
        isl = {}
        for i, (P, a, g) in zip(I, info):
            d = isl.setdefault(int(i), dict(c=np.zeros(2), n=0, g={}, ar=0.0))
            u_, v_ = P[1] - P[0], P[2] - P[0]
            ar = abs(u_[0] * v_[1] - u_[1] * v_[0]) + 1e-6
            d['c'] += P.mean(0) / H * ar
            d['ar'] += ar
            d['n'] += 1
            d['g'][g] = d['g'].get(g, 0) + 1
        for d in isl.values():
            d['c'] /= d['ar']
        lay.append((col, nrm, H, info, I, isl))
        if os.environ.get('SHOW'):
            [
                print(n, name, [round(float(x), 2) for x in d['c']], round(d['ar'] / H / H / 2, 4), d['g'])
                for d in sorted(isl.values(), key=lambda d: -d['ar'])
            ]
    lab = lambda c: cv2.cvtColor((np.array(c, np.float32) / 255).reshape(-1, 1, 3), cv2.COLOR_BGR2LAB).reshape(-1, 3)
    B = lay[0][3]
    ns = [i for i in B if not isskin(i[1])]
    sh = [i[1] for i in ns if i[2] in ('tor', 'uarm')]
    pt = [i[1] for i in ns if i[2] == 'calf']
    Ls = np.median(lab(sh), 0)
    Lp = np.median(lab(pt), 0) if pt else Ls
    one = cfg.get('one', False)
    for k, (col, nrm, H, info, I, isl) in enumerate(lay):
        M = np.zeros((H, H), np.uint8)  # 0 fixed 1 shirt 2 trousers 3 skin 4 hair
        for i_, (P, a, g) in zip(I, info):
            D_ = isl[int(i_)]
            ic = D_['c']
            leg = D_['g'].get('calf', 0) > 3
            sk = bool(isskin(a))
            L = lab([a])[0]
            ds = np.linalg.norm((L - Ls) * [0.6, 1, 1])
            dp = np.linalg.norm((L - Lp) * [0.6, 1, 1])
            uvc = P.mean(0) / H
            if k == 0:
                cen = cfg.get('cen')
                far = cfg.get('far', 34)
                bx = [b[4] for b in cfg.get('boxes', []) if b[0] < ic[0] < b[2] and b[1] < ic[1] < b[3]]
                if bx:
                    c = bx[0]
                elif g == 'foot' and leg and 'foot' not in cfg.get('skinx', []) or g == 'foot' and leg and one:
                    c = 1 if one else 2
                elif (
                    sk
                    and g in ('hand', 'farm', 'neck', 'foot', 'head')
                    and g not in cfg.get('noskin', [])
                    or sk
                    and g in cfg.get('skinx', [])
                ):
                    c = 3
                elif g == 'hand' and a[2] > a[0] * 1.10 and a[2] > 95 and not cfg.get('stricthand'):
                    c = 3
                elif g == 'foot':
                    c = 2 if (dp < 24 and not one and L[0] > 24) else 0
                elif one:
                    c = 1 if ds < far else 0
                elif cfg.get('fixtop') and g not in ('leg', 'calf'):
                    c = 0
                elif cen and cen[0] < ic[0] < cen[1]:
                    c = 1 if ds < far + 30 else 0
                elif cen:
                    c = 2 if g in ('leg', 'calf', 'pel') else 1
                elif g == 'hand':
                    c = 1
                else:
                    ds2 = ds - (14 if g in ('tor', 'uarm', 'farm') else 0)
                    dp2 = dp - (16 if g == 'calf' else 6 if g == 'leg' else 0)
                    c = 1 if ds2 <= dp2 else 2
                    if min(ds, dp) > cfg.get('far', 34):
                        c = 0
            else:
                eq = ic if cfg.get('face') else uvc
                eye = eq[0] < cfg.get('eu', 0.31) and eq[1] > cfg.get('ev', 0.64)
                hb = [b[4] for b in cfg.get('hboxes', []) if b[0] < ic[0] < b[2] and b[1] < ic[1] < b[3]]
                if hb:
                    c = hb[0]
                elif eye or any(x0 < uvc[0] < x1 and y0 < uvc[1] < y1 for x0, y0, x1, y1 in cfg.get('fixuv', [])):
                    c = 0
                elif cfg.get('face') and np.hypot(*(ic - np.array(cfg['face']))) > 0.08:
                    c = cfg['headcloth']
                elif sk:
                    c = 3
                elif cfg.get('headcloth') and L[0] > cfg.get('hl', 0):
                    c = cfg['headcloth']
                else:
                    c = 4
            cv2.fillPoly(M, [np.round(P).astype(np.int32)], int(c))
        # grow each region a little so mip levels do not bleed the black background
        known = (M > 0) | (cv2.dilate((np.zeros_like(M) + 1) * 0, None) > 0)
        fill = np.zeros((H, H), np.uint8)
        for P, a, g in info:
            cv2.fillPoly(fill, [np.round(P).astype(np.int32)], 1)
        C = lin(col / 255.0)
        D = cv2.distanceTransformWithLabels(1 - fill, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        lbl = D[1]
        ys, xs = np.nonzero(fill)
        lut = np.zeros(lbl.max() + 1, np.int64)
        lut[lbl[ys, xs]] = ys * H + xs
        idx = lut[lbl]
        near = D[0] < 28
        M = np.where(near, M.reshape(-1)[idx], 0).astype(np.uint8)
        C = np.where(near[..., None], C.reshape(-1, 3)[idx], C.mean((0, 1)))
        lum = C @ np.array([0.0722, 0.7152, 0.2126])
        X = C.copy()
        st = {}
        for r in (1, 2):
            q = M == r
            if q.sum() > 200:
                md = np.median(lum[q & (fill > 0)]) if (q & (fill > 0)).any() else np.median(lum[q])
                dt = np.clip(lum / max(md, 1e-4), 0.10, 1.9) * 0.5
                dt = np.clip(dt, 0.05, 0.98)
                X[q] = dt[q][:, None]
                st[r] = md
        q = M == 3
        if q.sum() > 200:
            av = np.array([np.median(C[..., c][q & (fill > 0)]) for c in range(3)])
            st[3] = av.tolist()
            X[q] = np.clip(C / np.maximum(av, 1e-4) * 0.45, 0, 1)[q]
        q = M == 4
        X[q] = C[q] * cfg.get('hair', 0.62)
        soft = [cv2.GaussianBlur((M == r).astype(np.float32), (0, 0), 1.6) for r in (3, 2, 1)]
        out = (srgb(X) * 255 + 0.5).clip(0, 255).astype(np.uint8)
        mk = (np.stack(soft, 2) * 255).astype(np.uint8)
        nn = 'body' if k == 0 else 'head'
        cv2.imwrite(f'tex/{n}_{nn}_c.png', out)
        cv2.imwrite(f'tex/{n}_{nn}_m.png', cv2.resize(mk, (512, 512), interpolation=cv2.INTER_AREA))
        cv2.imwrite(f'tex/{n}_{nn}_n.png', nrm)
        res[nn] = {int(r): round(float((M == r)[fill > 0].mean()), 2) for r in range(5)}
    o = load(n, 'opacity_color')
    if o is not None:
        cv2.imwrite(f'tex/{n}_hair.png', o)
    print(n, res, None if o is None else o.shape, flush=True)


if __name__ == '__main__':
    for n in sys.argv[1:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob('npz/*.npz'))]:
        run(n)
