"""One of the seven into a package for the page: build/pack/near_NAME.json. Same columns as Arjun's; besides: aK (tone and weight where the neck goes under the clothes of the older figures)"""

import os, io, json, gzip, base64
import numpy as np
from PIL import Image
import pack_hero as PH

OUT = PH.OUT
ROOT = PH.ROOT
sm = PH.sm
NECK = dict(m=[1.587, 0.0025, 0.37, 0.875, 0.19, 0, 0.012], f=[1.522, -0.063, 0.25, 0.93, 0.045, 2.9, 0.033])


def neck(P, N, s):
    """as 13b does with the older heads: the lower rim dives under the body's, tone and normals become those of a leaning cylinder, so no edge shows"""
    K = NECK[s]
    x, y, z = P.T.copy()
    y = y - K[0]
    z = z - (K[1] + (y + 0.05) * K[2])
    r = np.hypot(x, z) + 1e-9
    c = z / r
    q = 1 + K[2] ** 2
    T = K[3] + K[4] * c + K[5] * (np.clip(y, -0.10, -0.03) + 0.065)
    on = (y < -0.026) & (r < 0.125)
    k = np.where(on, 1 - 0.14 * sm(-0.050, -0.085, y), 1) if False else np.where(on, 1 - 0.14 * (1 - sm(-0.085, -0.050, y)), 1)
    P = P.copy()
    P[:, 0] *= k
    P[:, 2] += z * (k - 1)
    w = np.where(on, (1 - sm(-0.045, -0.027, y)) * sm(-0.120, -0.088, y), 0)
    w = np.where(y < -0.088, 1.0, w) * on
    C = np.stack([x, -z * K[2] / q, z / q], 1)
    C /= np.linalg.norm(C, axis=1, keepdims=True) + 1e-9
    N = N * (1 - w)[:, None] + C * w[:, None]
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    return P, N, np.clip(T * 0.8, 0, 1), np.clip(w * 0.882, 0, 1)


def lean(Z, D, t, wv, uv, s):
    """fewer triangles where nobody looks: under dense hair, inside the mouth, low on the neck. Points stay original points"""
    from scipy.spatial import cKDTree
    from far import simp

    P = Z['P']
    H = D['hair']['P'][:, 0]
    n = np.array([len(q) for q in cKDTree(H).query_ball_point(P, 0.010)])
    base = NECK[s][0]
    nose = 1.648 if s == 'm' else 1.578
    mouth = (uv[:, 0] < 0.24) & (uv[:, 1] > 0.60)
    cov = (n > 16)[wv] & (P[wv][:, 1] > nose)
    low = P[wv][:, 1] < base - 0.055
    prot = np.where(cov, 0.0, np.where(mouth, 0.12, np.where(low, 0.10, 1.0)))
    f = lambda m: int(m[t].all(1).sum())
    nt = len(t)
    want = nt - int(f(cov) * 0.93) - int(f(mouth) * 0.55) - int(f(low & ~cov) * 0.55)
    o, t2, _ = simp(P[wv], t, uv, want, keep=prot * 1e6)
    print('   triangles %d -> %d, points %d -> %d' % (nt, len(t2), len(wv), len(o)))
    return t2, wv[o], uv[o]


def pack(name, sp, Z, D, names, C, R):
    PH.buf = io.BytesIO()
    s = sp.get('sex', 'm')
    wv, wt = Z['wv'], Z['wt']
    P, N, T, w = neck(Z['P'], Z['N'], s)
    y0 = NECK[s][0] - 0.125
    keep = P[wt if False else wv][wt][:, :, 1].max(1) > y0
    t = wt[keep]
    u_, inv = np.unique(t.reshape(-1), return_inverse=True)
    t = inv.reshape(-1, 3)
    wv = wv[u_]
    uv = Z['wuv'][u_]
    t, wv, uv = lean(Z, D, t, wv, uv, s)
    o, t2 = PH.order(t, len(wv))
    v = wv[o]
    X = np.c_[Z['X'][v, 0], (Z['X'][v, 1] - 0.4) / 1.3, Z['X'][v, 2], np.zeros(len(v))]
    W = Z['W'][v]
    q = dict(
        v=len(v),
        i=int(t2.size),
        p=PH.dl(np.clip(np.round(P[v] / PH.SC), -32767, 32767), np.int16),
        n=PH.dl(PH.oct_(N[v]), np.int16),
        u=PH.dl(np.round(np.clip(uv[o], 0, 1) * 65535), np.uint16),
        x=PH.dl(np.round(np.clip(X, 0, 1) * 255), np.uint8),
        t=PH.dl(t2.reshape(-1), np.int16),
        uo=0.0,
        us=1.0,
    )
    q['f'] = PH.dl(np.round(PH.fat(P[v], W, names) * 127), np.uint8)
    j, ww = PH.joints(W, names)
    q['j'] = PH.dl(j, np.uint8)
    q['w'] = PH.dl(ww, np.uint8)
    a, c = PH.face(Z['F'][v])
    q['a'] = PH.dl(a, np.uint8)
    q['b'] = PH.dl(c, np.uint8)
    q['k'] = PH.dl(np.round(np.c_[T[v], w[v], T[v] * 0, T[v] * 0] * 255), np.uint8)
    H = dict(
        who=name,
        sex=s,
        mesh=dict(head=q),
        hair={},
        face=[],
        sc=PH.SC,
        eye=[round(float(e), 5) for e in C],
        r=R,
        lidU=[round(float(e), 5) for e in Z['fu']],
        lidL=[round(float(e), 5) for e in Z['fl']],
        look=sp['look'],
        skin=[round(float(e), 5) for e in np.asarray(lin(np.array(sp['skin'], float) / 255))],
        grey=sp['hair'].get('grey', 0.0),
        beard_grey=sp.get('beard_grey', sp['hair'].get('grey', 0.0)),
        stud=sp.get('stud', 0),
        long=int(sp['hair']['kind'] == 'long'),
        plait=int(sp['hair'].get('knot') == 'plait'),
    )
    if sp.get('stud'):  # on the left wing of the nose, just above the skin
        q = (
            np.array([0.0165 * 0.9375, 1.522 + 0.0299 + (1.6462 - 1.587 - 0.0275) / 1.179, 0.124 - 0.065])
            if s == 'f'
            else np.array([0.0165, 1.6462, 0.124])
        )
        i = np.argmin(np.linalg.norm(Z['P'] + Z['N'] * 0.004 - q - np.array([0.004, 0, 0.003]), axis=1))
        H['stud'] = [round(float(e), 5) for e in Z['P'][i] + Z['N'][i] * 0.0004]
    fx = np.load(HX(s))
    rest = fx['rest']
    fn = [str(a) for a in fx['names']]
    for b in PH.FB:
        H['face'].append([round(float(e), 5) for e in rest[fn.index(b)][:3, 3]])
    HT = Z['T']
    for k in ('hair', 'rim', 'beard', 'brows', 'lashes'):
        if k not in D:
            continue
        S = D[k]
        P = S['P']
        n, m, _ = P.shape
        r = np.random.default_rng(9).permutation(n)
        lo = S.get('loose', np.zeros((n, m)))
        a, c = PH.face((Z['F'][HT[S['tri']]] * S['bar'][..., None]).sum(1))
        wd = S['w']
        ws = float(wd.max())
        g = S.get('g', np.zeros(n))
        tag = (
            np.round(np.clip(g, 0, 1) * 127) + 128 * S['one']
            if k in ('hair', 'rim')
            else (S['up'] if k == 'lashes' else S.get('g', np.zeros(n)))
        )
        P, wd, lo, a, c, tag = P[r], wd[r], lo[r], a[r], c[r], tag[r]
        Q = np.round(P / PH.SC).astype(np.int64)
        dl = np.diff(Q, axis=1, prepend=np.zeros((n, 1, 3), np.int64))
        H['hair'][k] = dict(
            n=n,
            k=m,
            ws=ws,
            tip=float(S['tip']),
            p=PH.put(dl.transpose(2, 1, 0).astype(np.int16)),
            w=PH.put(np.round(wd / ws * 255).astype(np.uint8)),
            s=PH.put(np.round(S['seed'][r] * 255).astype(np.uint8)),
            o=PH.put(np.round(np.clip(S['ao'][r], 0, 1) * 255).astype(np.uint8).T),
            l=PH.put(np.round(np.clip(lo, 0, 1) * 255).astype(np.uint8).T),
            a=PH.put(a.astype(np.uint8).T),
            b=PH.put(c.astype(np.uint8).T),
            g=PH.put(tag.astype(np.uint8)),
        )
    gz = gzip.compress(PH.buf.getvalue(), 9)

    def enc(f, size, q, ss):
        im = Image.open(OUT + f).convert('RGB')
        im = im.resize((size, size), Image.LANCZOS) if im.size[0] != size else im
        o = io.BytesIO()
        im.save(o, 'AVIF', quality=q, subsampling=ss, speed=6)
        return base64.b64encode(o.getvalue()).decode()

    img = dict(
        hc=enc(name + '_c.png', 1536, 62, '4:2:0'), hn=enc(name + '_n.png', 1024, 60, '4:4:4'), hm=enc(name + '_m.png', 512, 80, '4:4:4')
    )
    f = ROOT + 'build/pack/near_' + name + '.json'
    json.dump(dict(h=H, bin=base64.b64encode(gz).decode(), img=img), open(f, 'w'), separators=(',', ':'))
    print(
        '   numbers %d KB, pictures' % (len(gz) // 1024),
        {k: len(v) * 3 // 4 // 1024 for k, v in img.items()},
        'package %d KB' % (os.path.getsize(f) // 1024),
        'head',
        len(v),
        'points',
        {k: q['n'] for k, q in H['hair'].items()},
    )


lin = lambda x: np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
HX = lambda s: PH.HERE + '/../fx/' + ('Medical_Female_01' if s == 'f' else 'Business_Male_06') + '.npz'
