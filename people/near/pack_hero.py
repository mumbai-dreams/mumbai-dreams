"""Everything of Arjun into one package for the page: build/pack/hero.json = { h: tables, bin: packed numbers, img: pictures }.
python3 people/near/pack_hero.py [nopics]     about 250 MB, 20 s with pictures"""

import sys, os, io, json, gzip, base64, hashlib

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from facew import weights

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE + '/out/'
ROOT = HERE + '/../../'
SC = 2.05 / 32767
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
FING = [f'{s} Finger{f}{k}' for s in 'LR' for f in range(5) for k in ('', '1', '2')]  # rows 30..59 of the bone table
FB = 'MJaw MBottomLip MTongue LMouthBottom RMouthBottom LMasseter RMasseter MUpperLip LCaninus RCaninus LEyeBlinkBottom REyeBlinkBottom LUpperlip RUpperlip LMouthCorner RMouthCorner LCheek RCheek LEyeBlinkTop REyeBlinkTop LInnerEyebrow RInnerEyebrow MMiddleEyebrow LOuterEyebrow ROuterEyebrow MNose LEye REye'.split()  # rows 68..95
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
buf = io.BytesIO()


def put(a):
    while buf.tell() % 4:
        buf.write(b'\0')
    o = buf.tell()
    buf.write(np.ascontiguousarray(a).tobytes())
    return o


def dl(a, T):  # columns of differences pack far better
    a = np.asarray(a).astype(np.int64)
    a = a[:, None] if a.ndim == 1 else a
    d = np.diff(a, axis=0, prepend=np.zeros((1, a.shape[1]), np.int64))
    return put(d.T.astype(T, casting='unsafe'))


def oct_(n):
    n = n / (np.abs(n).sum(1, keepdims=True) + 1e-9)
    x, y, z = n.T
    k = z < 0
    a, b = x.copy(), y.copy()
    a[k] = ((1 - np.abs(y)) * np.where(x >= 0, 1, -1))[k]
    b[k] = ((1 - np.abs(x)) * np.where(y >= 0, 1, -1))[k]
    return np.round(np.stack([a, b], 1) * 32767)


def order(T, n):  # points in the order in which the triangles ask for them
    u, i = np.unique(T.reshape(-1), return_index=True)
    o = u[np.argsort(i)]
    inv = np.zeros(n, int)
    inv[o] = np.arange(len(o))
    return o, inv[T]


def joints(W, names, k=4, extra=None):
    """weights on all bones of the library -> four joints of the game's table; face bones count as head"""
    n = len(W)
    M = np.zeros((n, 68))
    par = {}
    for i, b in enumerate(names):
        if b in BODY:
            j = BODY.index(b)
        elif b in FING:
            j = 30 + FING.index(b)
        elif b in FB:
            j = 5
        else:
            j = 5 if 'Eye' in b or b[0] in 'M' else 0
        M[:, j] += W[:, i]
    if extra is not None:
        L = np.clip(extra.sum(1), 0, 1)
        M *= (1 - L)[:, None]
        M[:, 60:68] = extra
    o = np.argsort(-M, 1)[:, :k]
    w = np.take_along_axis(M, o, 1)
    w = w / np.maximum(w.sum(1, keepdims=True), 1e-9)
    q = np.round(w * 255).astype(int)
    q[:, 0] += 255 - q.sum(1)
    return o, q


def face(M):
    o = np.argsort(-M, 1)[:, :4]
    w = np.take_along_axis(M, o, 1)
    return o, np.round(np.clip(w, 0, 1) * 255).astype(int)


def fat(P, W, names):  # how far each point moves out on a heavier man, in 1/127 of 64 mm
    x, y, z = P.T
    g = lambda c, s: np.exp(-(((y - c) / s) ** 2))
    w = lambda *b: sum(W[:, names.index(k)] for k in b)
    a = np.arctan2(x, z + 0.02)
    f = (
        w('Pelvis', 'Spine', 'Spine1', 'Spine2')
        * (
            g(1.07, 0.15) * (56 * np.clip(np.cos(a), 0, 1) ** 0.7 + 17 * np.abs(np.sin(a)) + 14 * np.clip(-np.cos(a), 0, 1))
            + g(1.30, 0.12) * 14
            + g(0.90, 0.10) * 17
        )
        + w('L Thigh', 'R Thigh') * 12
        + w('L UpperArm', 'R UpperArm') * 8
        + w('L Forearm', 'R Forearm') * 4
        + w('Neck') * 6
    )
    return np.clip(f / 64, 0, 1)


def loose_shirt(P):
    """how far each point of the shirt swings: 0 at yoke and seams, 1 at the free edge. joints 60 his left panel, 61 his right one, 62 the back"""
    x, y, z = P.T
    E = np.zeros((len(P), 8))
    fr = sm(-0.045, 0.045, z)
    sl = 1 - sm(0.200, 0.235, np.abs(x)) * sm(1.18, 1.24, y)
    edge = sm(0.185, 0.07, np.abs(x))
    lf = sm(1.375, 1.02, y) * (0.42 + 0.58 * edge) * fr * sl
    lb = sm(1.31, 0.93, y) * (0.62 + 0.38 * edge) * (1 - fr) * sl
    k = sm(-0.012, 0.012, x)
    E[:, 0] = lf * k
    E[:, 1] = lf * (1 - k)
    E[:, 2] = lb
    return E * 0.96


def main(pics=True):
    H = np.load(OUT + 'head.npz')
    B = np.load(OUT + 'body.npz')
    S = np.load(OUT + 'hair.npz')
    names = [str(n) for n in B['names']]
    T_ = dict(mesh={}, hair={}, face=[], sc=SC)
    rest = B['rest']
    for b in FB:
        T_['face'].append([round(float(v), 5) for v in rest[names.index(b)][:3, 3]])

    def mesh(name, P, N, uv, T, X, W=None, one=None, ex=None, fw=None, uo=0.0, us=1.0):
        o, t = order(T, len(P))
        P, N, uv, X = P[o], N[o], uv[o], X[o]
        q = dict(
            v=len(o),
            i=int(t.size),
            p=dl(np.clip(np.round(P / SC), -32767, 32767), np.int16),
            n=dl(oct_(N), np.int16),
            u=dl(np.round(np.clip((uv - uo) / us, 0, 1) * 65535), np.uint16),
            x=dl(np.round(np.clip(X, 0, 1) * 255), np.uint8),
            t=dl(t.reshape(-1), np.int16 if len(o) < 65536 else np.int32),
            uo=uo,
            us=us,
        )
        if W is not None:
            W = W[o]
            j, w = joints(W, names, 4, None if ex is None else ex[o])
            q['f'] = dl(np.round(fat(P, W, names) * 127), np.uint8)
        else:
            j = np.zeros((len(o), 4), int)
            j[:, 0] = one
            w = np.zeros((len(o), 4), int)
            w[:, 0] = 255
        q['j'] = dl(j, np.uint8)
        q['w'] = dl(w, np.uint8)
        if fw is not None:
            a, c = face(fw[o])
            q['a'] = dl(a, np.uint8)
            q['b'] = dl(c, np.uint8)
        T_['mesh'][name] = q

    FW = weights(H['P'], H['W'], names, H['fu'], H['fl'])
    hx = B['headX']
    wv = H['wv']
    X = np.c_[hx[wv, 0], (hx[wv, 1] - 0.4) / 1.3, hx[wv, 2], np.zeros(len(wv))]
    mesh('head', H['P'][wv], H['N'][wv], H['wuv'], H['wt'], X, H['W'][wv], fw=FW[wv])
    g = lambda k, a: B[f'{k}.{a}']
    for k in ('trunk', 'vest', 'hems', 'legs', 'boots', 'shirt', 'trim', 'buttons', 'chain', 'kada', 'rag'):
        P = g(k, 'P').astype(float)
        ao = g(k, 'ao')
        X = np.c_[ao, ao[:, :1] * 0 + (0.6 - 0.4) / 1.3, ao[:, :1] * 0]
        W = g(k, 'W').astype(float) if k + '.W' in B.files else None
        ex = None
        one = None
        if k in (
            'shirt',
            'trim',
            'buttons',
        ):  # the cloth hangs from chest and back: what lies below the ribs follows the chest, not the hip
            s2 = names.index('Spine2')
            for low, f in (('Pelvis', 0.75), ('Spine', 0.55), ('L Thigh', 0.9), ('R Thigh', 0.9)):
                i = names.index(low)
                W[:, s2] += W[:, i] * f
                W[:, i] *= 1 - f
            ex = loose_shirt(P)
        if k == 'chain':
            from scipy.spatial import cKDTree

            tp = g('trunk', 'P').astype(float)
            W = g('trunk', 'W').astype(float)[cKDTree(tp).query(P)[1]]
            ex = np.zeros((len(P), 8))
            ex[:, 5] = 0.92 * sm(1.470, 1.40, P[:, 1]) * sm(0.0, 0.03, P[:, 2])
        if k == 'kada':
            one = 12
        if k == 'rag':
            one = 18
        u = g(k, 'uv').astype(float)
        big_ = k in ('shirt', 'trim', 'rag')
        mesh(k, P, g(k, 'N').astype(float), u, g(k, 'T'), X, W, one, ex, uo=-3.0 if big_ else 0.0, us=14.0 if big_ else 1.0)
    F = np.load(
        OUT + 'far.npz'
    )  # all of him in one piece with few triangles: zone in the first of the face columns, the way of the hair in the second
    for k in ('far1', 'far2'):
        f = lambda n: F[k + '.' + n]
        P = f('P')
        z = f('z')
        W = f('W').copy()
        s2 = names.index('Spine2')
        sh = z == 2
        ex = np.where(sh[:, None], loose_shirt(P), 0.0)
        ex[:, 3] = np.where(z == 4, f('lo'), 0.0)
        for low, g_ in (('Pelvis', 0.75), ('Spine', 0.55), ('L Thigh', 0.9), ('R Thigh', 0.9)):
            i = names.index(low)
            W[sh, s2] += W[sh, i] * g_
            W[sh, i] *= 1 - g_
        X = np.c_[f('ao'), f('ao') * 0.7, f('ao') * 0 + 0.154, f('ao') * 0]
        mesh(k, P, f('N'), f('uv'), f('T'), X, W, None, ex, uo=-3.0, us=14.0)
        o, _ = order(f('T'), len(P))
        T_['mesh'][k]['a'] = dl(np.c_[z, z * 0, z * 0, z * 0][o], np.uint8)
        T_['mesh'][k]['b'] = dl(np.round(np.c_[f('tg') * 0.5 + 0.5, z * 0.0] * 255)[o], np.uint8)
        T_['mesh'][k]['hh'] = int(np.isin(z[f('T')[:, 0]], (0, 4)).sum() * 3)
    HW = H['W']
    HT = H['T']
    for k in ('hair', 'front', 'beard', 'brows', 'lashes'):
        P = S[k + '.P']
        n, m, _ = P.shape
        r = np.random.default_rng(9).permutation(n)
        lo = S[k + '.loose'] if k + '.loose' in S.files else np.zeros((n, m))
        a, c = face((FW[HT[S[k + '.tri']]] * S[k + '.bar'][..., None]).sum(1))
        wd = S[k + '.w']
        ws = float(wd.max())
        y0 = P[:, 0, 1]
        tag = np.zeros(n) if k != 'beard' else ((y0 > 1.6195) & (np.abs(P[:, 0, 0]) < 0.037) & (P[:, 0, 2] > 0.09)) * 1.0
        if k == 'lashes':
            tag = S[k + '.up']
        if k == 'hair':
            tag = S['hair.one']
        P, wd, lo, a, c, tag = P[r], wd[r], lo[r], a[r], c[r], tag[r]
        Q = np.round(P / SC).astype(np.int64)
        D = np.diff(Q, axis=1, prepend=np.zeros((n, 1, 3), np.int64))
        T_['hair'][k] = dict(
            n=n,
            k=m,
            ws=ws,
            tip=float(S[k + '.tip']),
            p=put(D.transpose(2, 1, 0).astype(np.int16)),
            w=put(np.round(wd / ws * 255).astype(np.uint8)),
            s=put(np.round(S[k + '.seed'][r] * 255).astype(np.uint8)),
            o=put(np.round(np.clip(S[k + '.ao'][r], 0, 1) * 255).astype(np.uint8).T),
            l=put(np.round(np.clip(lo, 0, 1) * 255).astype(np.uint8).T),
            a=put(a.astype(np.uint8).T),
            b=put(c.astype(np.uint8).T),
            g=put(tag.astype(np.uint8)),
        )
    T_['eye'] = [0.032, 1.6861, 0.0941]
    T_['lidU'] = [round(float(v), 5) for v in H['fu']]
    T_['lidL'] = [round(float(v), 5) for v in H['fl']]
    raw = buf.getvalue()
    gz = gzip.compress(raw, 9)
    img = {}

    def enc(f, size, q, ss, bands=3):
        key = '/tmp/fc_enc_' + hashlib.md5(open(OUT + f, 'rb').read() + repr((size, q, ss, bands)).encode()).hexdigest()
        if not os.path.exists(key):
            im = Image.open(OUT + f)
            im = im.convert('RGBA') if bands == 4 else im.convert('RGB')
            im = im.resize((size, size), Image.LANCZOS) if im.size[0] != size else im
            o = io.BytesIO()
            im.save(o, 'AVIF', quality=q, subsampling=ss, speed=6)
            open(key, 'wb').write(o.getvalue())
        return base64.b64encode(open(key, 'rb').read()).decode()

    def mask(
        n,
    ):  # three channels only: the fourth is lost in this picture format. Head: beard, hair, gloss (0 to .6 oil, .8 and more lips). Body: skin, denim, leather
        a = np.asarray(Image.open(OUT + n + '.png')).astype(float) / 255
        b = a[..., :3].copy()
        if 'head' in n:
            lip = np.clip(a[..., 3] / 0.52, 0, 1)
            b[..., 2] = np.maximum(a[..., 2] * 0.6 * (1 - lip), lip * 0.9)
        Image.fromarray((b * 255 + 0.5).astype(np.uint8)).save(OUT + n + '3.png')
        return n + '3.png'

    if pics:
        img = dict(
            hc=enc('hero_head_c.png', 2048, 70, '4:4:4'),
            hn=enc('hero_head_n.png', 2048, 62, '4:4:4'),
            hm=enc(mask('hero_head_m'), 512, 82, '4:4:4'),
            bc=enc('hero_body_c.png', 2048, 66, '4:2:0'),
            bn=enc('hero_body_n.png', 1024, 60, '4:4:4'),
            bm=enc(mask('hero_body_m'), 512, 82, '4:4:4'),
            pr=enc('hero_print.png', 1024, 72, '4:4:4'),
        )
    os.makedirs(ROOT + 'build/pack', exist_ok=True)
    f = ROOT + 'build/pack/hero.json'
    json.dump(dict(h=T_, bin=base64.b64encode(gz).decode(), img=img), open(f, 'w'), separators=(',', ':'))
    print(
        'numbers %d KB, packed %d KB; pictures' % (len(raw) // 1024, len(gz) // 1024),
        {k: len(v) * 3 // 4 // 1024 for k, v in img.items()},
        'package %d KB' % (os.path.getsize(f) // 1024),
    )
    print({k: (q['v'], q['i'] // 3) for k, q in T_['mesh'].items()}, {k: q['n'] for k, q in T_['hair'].items()})


if __name__ == '__main__':
    main('nopics' not in sys.argv)
    import resource

    print(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, 'MB')
