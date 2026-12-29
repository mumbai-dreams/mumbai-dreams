"""Strands for the heads of the crowd: python3 crowd_hair.py [set ...]  ->  build/pack/fuzz.json   (about 60 s of work, 300 MB)
The older heads carry their hair as a photograph on the skull, some with a few flat cards over it. From one metre that is a cap. Here every kind of head gets about a thousand
broad strands that follow the way its hair is combed, and fine single hairs along the hairline. 13bb_near.js draws them for the few people who stand close by
"""

import sys, os, io, json, base64, gzip, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = HERE + '/../../'
import numpy as np, cv2
from PIL import Image
from mesh import *
from strands import *
import person as PS, pack_hero as PH

sm = PS.sm
U0 = 6.2564e-5
LAMP = np.array([0.2126, 0.7152, 0.0722])
# of = who wears it (same mesh, other photograph), then the way it is combed (person.scalp), L and vol in millimetres; beard: length, how many
SETS = dict(
    biz=dict(of=['h_biz', 'h_mx1', 'h_mx4'], hair=dict(kind='short', k=6, L=34, side=0.48, vol=5.5, n=1500, part=34, locks=230, curl=0.7)),
    a11=dict(of=['h_a11', 'h_mx5'], hair=dict(kind='short', k=6, L=26, side=0.55, vol=4.0, n=1500, part=-30, locks=260, curl=0.6)),
    a14=dict(of=['h_a14', 'h_mx3'], hair=dict(kind='short', k=6, L=20, side=0.75, vol=3.2, n=1400, part=30, locks=300, curl=0.6)),
    poln=dict(of=['h_poln'], hair=dict(kind='short', k=6, L=15, side=0.55, vol=2.6, n=1500, part=28, locks=420, curl=0.4), beard=(9, 700)),
    a08=dict(of=['h_a08'], hair=dict(kind='short', k=6, L=34, side=0.32, vol=6.0, n=1500, part=-32, locks=190, curl=0.9)),
    med=dict(of=['h_med', 'h_mx2', 'h_mx6'], hair=dict(kind='short', k=6, L=46, side=0.40, vol=6.5, n=1600, part=36, locks=170, curl=2.0)),
    a09=dict(of=['h_a09'], hair=dict(kind='slick', L=85, vol=4.5, n=1400, part=0, locks=200, curl=1.6, k=8)),
    a15=dict(of=['h_a15'], hair=dict(kind='crop', L=13, vol=3.0, n=600, locks=160, curl=0.8), beard=(15, 1500)),
    a17=dict(of=['h_a17'], bare=1, hair=dict(kind='crop', L=13, vol=3.0, n=500, locks=160, curl=0.8), beard=(12, 900)),
    wood=dict(of=['h_wood'], hair=dict(kind='crop', L=13, vol=3.0, n=500, locks=160, curl=0.8), beard=(12, 900)),
    f05=dict(of=['h_f05', 'h_fx3'], hair=dict(kind='long', L=190, vol=5.0, n=1300, part=20, locks=170, curl=5.0, k=8)),
    f08=dict(of=['h_f08', 'h_fx4'], hair=dict(kind='long', L=300, vol=5.0, n=1300, part=-14, locks=170, curl=6.0, k=9)),
    fmed=dict(
        of=['h_fmed', 'h_fx1', 'h_fx2', 'h_fx5', 'h_fx6'],
        hair=dict(kind='tied', fly=0.02, vol=2.2, n=1500, part=0, locks=260, curl=0.35, k=8, at=(0, -0.018, -0.112), knot='none'),
    ),
    fmedn=dict(
        of=['h_fmedn', 'h_fx2n', 'h_fx6n'],
        hair=dict(kind='tied', fly=0.02, vol=1.8, n=700, part=0, locks=200, curl=0.3, k=7, at=(0, -0.018, -0.108), knot='none'),
    ),
)
D = json.load(open(ROOT + 'build/people.json'))
raw = gzip.decompress(base64.b64decode(D['bin']))
PT = {p['n']: p for p in D['h']['parts']}
LC, LR = D['h']['lay']['c'], D['h']['lay']['r']


def und(T, o, n, c):
    a = np.cumsum(np.frombuffer(raw, T, n * c, o).reshape(c, n).astype(np.int64), 1)
    b = np.iinfo(T).bits
    s = np.iinfo(T).min < 0
    a = (a + (1 << b - 1)) % (1 << b) - (1 << b - 1) if s else a % (1 << b)
    return a.T


pic = lambda s, m='RGB': np.asarray(Image.open(io.BytesIO(base64.b64decode(s))).convert(m)).astype(np.float32) / 255
lin = lambda x: np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def masks(i, S=512):
    """hair on the skull and hair of the beard, out of the photograph: what is dark where the coarse mask of the page has no skin. Every hair at the edge counts for itself"""
    c = cv2.resize(pic(D['img']['c'][i]), (S * 2, S * 2), interpolation=cv2.INTER_AREA)
    l = (lin(c) @ LAMP).astype(np.float32)
    o = combed(c.mean(2), S)
    l = cv2.resize(l, (S, S), interpolation=cv2.INTER_AREA)
    m = np.clip(1 - cv2.resize(pic(D['img']['m'][i]), (S, S), interpolation=cv2.INTER_LINEAR).sum(2), 0, 1)
    dark = 1 - sm(0.05, 0.22, l)
    b = cv2.GaussianBlur(m, (0, 0), 7.5)
    a = np.clip((b - 0.5) * 1.5 + 0.5 + (dark - 0.5) * 1.0, 0, 1)
    v, u = (np.mgrid[0:S, 0:S] + 0.5) / S
    w = np.abs(u - 0.5)
    face = (1 - sm(0.135, 0.165, w)) * sm(0.185, 0.215, v)
    h = a * (1 - face) * (1 - sm(0.44, 0.47, v))
    chin = a * (1 - sm(0.18, 0.21, w)) * sm(0.345, 0.365, v) * (1 - sm(0.56, 0.58, v))
    global LUM
    LUM = float(np.minimum(l[(h > 0.9) & (v < 0.30)], 0.17).mean() * 0.62)
    return cv2.GaussianBlur(h.astype(np.float32), (0, 0), 1.5), cv2.GaussianBlur(chin.astype(np.float32), (0, 0), 1.5), o


def combed(g, S):
    """which way the painted hairs run: the direction in which the picture changes least, and how sure that is (dx, dy, 0..1)"""
    g = np.log(g.astype(np.float32) + 0.02)
    gx = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3)
    q = lambda a: cv2.resize(cv2.GaussianBlur(a, (0, 0), 11), (S, S), interpolation=cv2.INTER_AREA)
    xx, yy, xy = q(gx * gx), q(gy * gy), q(gx * gy)
    d = np.sqrt((xx - yy) ** 2 + 4 * xy**2)
    an = 0.5 * np.arctan2(2 * xy, xx - yy) + np.pi / 2
    return np.stack([np.cos(an), np.sin(an), sm(0.12, 0.45, d / (xx + yy + 1e-5))], 2).astype(np.float32)


def head(n):
    """skull and cards as one surface; the cards' pictures lie to the right in the common mask"""
    p = PT[n]
    l = p['lod'][0]
    v = l['v']
    P = und(np.int16, l['p'], v, 3) * U0
    T = (und(np.int16, l['t'], l['i'], 1)[:, 0] % 65536).reshape(-1, 3)
    k = und(np.int16, l['k'], v, 1)[:, 0]
    NP = und(np.int8, l['n'], v, 4)[:, :3] / 127.0
    uv = und(np.uint16, l['u'], v, 2) / 65535.0
    uv[:, 1] = 1 - uv[:, 1]
    z = k[T[:, 0]] >> 8
    f = p['s'] == 'f'
    C, R = PS.EYE[p['s']]
    i1 = int(k[(k >> 8) == 1][0] & 255)
    hm, bm, o1 = masks(i1)
    A = np.zeros((1024, 1024), np.float32)
    O = np.zeros((1024, 1024, 3), np.float32)
    A[:512, :512] = hm
    O[:512, :512] = o1
    card = z == 2
    if card.any():
        i2 = int(k[(k >> 8) == 2][0] & 255)
        im = cv2.resize(pic(D['img']['r'][i2], 'RGBA'), (1024, 1024), interpolation=cv2.INTER_AREA)
        a = cv2.resize(im[..., 3], (512, 512), interpolation=cv2.INTER_AREA)
        A[:512, 512:] = sm(0.35, 0.75, a)
        O[:512, 512:] = combed(im[..., :3].mean(2) + 0.3 * (1 - im[..., 3]), 512)
        q = uv[T].mean(1)
        al = a[np.clip((q[:, 1] * 512).astype(int), 0, 511), np.clip((q[:, 0] * 512).astype(int), 0, 511)]
        g = P[T].mean(1)
        eye = (np.abs(g[:, 0]) < 0.056) & (np.abs(g[:, 1] - C[1]) < 0.024) & (g[:, 2] > C[2] - 0.012)
        keep = ~card | ((al > 0.55) & ~eye)
        T = T[keep]
        card = card[keep]
    ut = uv[T] * 0.5
    ut[card, :, 0] += 0.5
    mid = P[T].mean(1)
    axis = np.stack([mid[:, 0] * 0, np.minimum(mid[:, 1], C[1] + 0.02), np.where(mid[:, 1] > C[1] - 0.10, C[2] - 0.095, C[2] - 0.085)], 1)
    a = P[T]
    nr = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0])
    flip = np.where(card, (nr * (mid - axis)).sum(1) < 0, (nr * NP[T].mean(1)).sum(1) < 0)
    T[flip] = T[flip][:, ::-1]
    ut[flip] = ut[flip][:, ::-1]
    f_, i_ = weld(P)
    Tw = i_[T]
    ok = (Tw[:, 0] != Tw[:, 1]) & (Tw[:, 1] != Tw[:, 2]) & (Tw[:, 0] != Tw[:, 2])
    M = dict(P=P[f_], T=Tw[ok], U=ut[ok])
    N = normals(M)
    sk = Skin(M, N)
    sk.lum = LUM
    # from a direction in the picture to one on the head
    a = M['P'][M['T']]
    e1, e2 = a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]
    u1, u2 = M['U'][:, 1] - M['U'][:, 0], M['U'][:, 2] - M['U'][:, 0]
    det = u1[:, 0] * u2[:, 1] - u1[:, 1] * u2[:, 0]
    det = np.where(np.abs(det) < 1e-9, 1e9, det)[:, None]
    du = (e1 * u2[:, 1:] - e2 * u1[:, 1:]) / det
    dv = (e2 * u1[:, :1] - e1 * u2[:, :1]) / det

    def comb(p, way):
        q, t, w = sk.b.near(p, 0.1)
        x = np.clip(((M['U'][t] * w[..., None]).sum(1) * 1024).astype(int), 0, 1023)
        o = O[x[:, 1], x[:, 0]]
        d = nz(du[t] * o[:, :1] + dv[t] * o[:, 1:2])
        wy = nz(way)
        s = (d * wy).sum(1, keepdims=True)
        return wy * (1 - 0.72 * o[:, 2:] * np.minimum(1, np.abs(s) * 2.2)) + d * np.sign(s) * o[:, 2:] * np.minimum(1, np.abs(s) * 2.2)

    return sk, A, bm, C, R, f, comb


def beard(sk, bm, C, L, n, seed=5):
    m = np.zeros((1024, 1024), np.float32)
    m[:512, :512] = bm
    R, N, t, b, u = sk.roots(np.clip(m * 1.2, 0, 1), n, seed)
    n = len(R)
    r = np.random.default_rng(seed)
    k = 5
    q = R - [0, C[1], C[2]]
    low = sm(-0.085, -0.115, q[:, 1])
    f = (
        np.array([0, -1.0, 0])
        + np.array([0, 0, 1.0]) * (0.45 * low)[:, None]
        + np.c_[np.sign(R[:, 0]) * 0.12 * sm(0.01, 0.04, np.abs(R[:, 0])), 0 * low, 0 * low]
    )
    f = nz(f + r.normal(0, 0.16, (n, 3)))
    f = nz(f - N * (f * N).sum(1, keepdims=True) * 0.75)
    Ln = L * 0.001 * r.uniform(0.6, 1.15, n) * (0.55 + 0.6 * low)
    tt = np.linspace(0, 1, k)[None, :, None]
    P = R[:, None] + (N[:, None] * (0.50 * tt - 0.30 * tt**2) + f[:, None] * tt) * Ln[:, None, None]
    P = frizz(clearof(sk, P, np.linspace(0, 0.0016, k)), 0.0009, seed + 1)
    return dict(
        P=P,
        w=r.uniform(0.00045, 0.00085, n),
        seed=r.random(n),
        tri=t,
        bar=b,
        one=np.zeros(n),
        g=np.zeros(n),
        ao=np.clip(np.linspace(0.45, 1.05, k)[None] * np.ones((n, 1)), 0, 1),
        loose=np.zeros((n, k)),
        tip=0.25,
    )


def build(name, st):
    sk, A, bm, C, R, f, comb = head(st['of'][0])
    bot = sk.P[sk.T[sk.U[..., 0].min(1) >= 0.5]][..., 1].min() + 0.012 if st['hair']['kind'] == 'long' else 0.0
    h = dict(
        st['hair'],
        rim=st['hair'].get('rim', 750),
        fine=300,
        wide=st['hair'].get('wide', 1.75),
        seed=st['hair'].get('seed', 7 + len(name) * 3 + ord(name[0])),
    )
    S, rim = PS.scalp(sk, dict(hair=h, mask=A, comb=comb), C, R)
    O = []
    for s, w in ((S, 1.0), (rim, 1.5)):
        n = len(s['P'])
        k = s['P'].shape[1]
        if bot:  # they end where the cut ends
            y = s['P'][..., 1]
            low = y < bot + np.random.default_rng(3).random(n)[:, None] * 0.022
            L_ = np.linalg.norm(np.diff(s['P'], axis=1), axis=2).sum(1)
            j = np.where(low.any(1), low.argmax(1), k - 1)
            s['P'] = resample(s['P'], L_ * np.maximum(j, 1) / (k - 1), k)
        X = s['P'][:, 1:] - C * [0, 1, 1]
        face = (
            (np.abs(X[..., 0]) < 0.050) & (X[..., 1] < 0.042) & (X[..., 2] > -0.022)
            | (np.abs(X[..., 0]) < 0.062) & (X[..., 1] < 0.010) & (X[..., 2] > -0.040)
        ).any(1)
        r0 = s['P'][:, 0]
        q, nr, _ = sk.at(r0)
        t, _ = sk.b.rays(r0 + nr * 0.0025, nr, 0.0, 0.035)
        free = (t <= 0) | (t >= 0.0349)
        cap = r0[:, 1] > (1.647 if f else 1.712)
        ln = np.linalg.norm(np.diff(s['P'], axis=1), axis=2).sum(1)
        free &= (ln > 0.003) & ~face
        free &= ~((r0[:, 2] < C[2] - 0.196) & (st['hair']['kind'] == 'tied'))
        free &= ~((np.abs(r0[:, 0]) < 0.066) & (r0[:, 2] > 0.035) & ('bare' in st))
        ao = s['ao'] * (np.linspace(0.55, 1.0, k)[None] if s is S else 1.0)
        O.append(
            dict(
                P=s['P'][free],
                w=s['w'][free] * w,
                one=s['one'][free],
                cap=cap[free],
                ao=ao[free],
                loose=s['loose'][free],
                seed=s['seed'][free],
                tip=s['tip'],
            )
        )
    B = None
    if 'beard' in st:
        b = beard(sk, bm, C, *st['beard'])
        b['cap'] = np.zeros(len(b['w']), bool)
        B = b
    return sk, O[0], O[1], B, f


def one(k0, S, k):  # all kinds of a head go into one list with the same number of points
    P = S['P']
    m = P.shape[1]
    if m == k:
        return P, S['ao'], S['loose']
    t = np.linspace(0, m - 1, k)
    i = np.minimum(t.astype(int), m - 2)
    f = t - i
    g = lambda a: a[:, i] * (1 - f)[None] + a[:, i + 1] * f[None]
    return np.stack([g(P[..., c]) for c in range(3)], 2), g(S['ao']), g(S['loose'])


def view(sk, L, yaw, px=0.00055, W=360, H=430, f=False):
    a = np.radians(yaw)
    Rm = np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]])
    C = np.array([0, 1.61 if f else 1.69, -0.03 if f else 0.0])
    pr = lambda P: (lambda q: (np.stack([q[..., 0] / px + W / 2, -q[..., 1] / px + H * 0.42], -1), q[..., 2]))((P - C) @ Rm.T)
    im = np.full((H, W, 3), (168, 162, 156), np.uint8)
    c, z = pr(sk.P)
    n = sk.N @ Rm.T
    T = sk.T
    Tk = T[np.argsort(z[T].mean(1))]
    sh = np.clip(n[Tk].mean(1) @ nz(np.array([0.45, 0.6, 0.66])), 0, 1) * 0.75 + 0.3
    zb = np.full((H, W), -9.0, np.float32)
    hair = sk.hm
    for j, t in enumerate(Tk):
        v = sh[j]
        h = hair[t].mean()
        col = np.array([118, 156, 206]) * v * (1 - h) + np.array([44, 38, 34]) * (0.6 + 0.8 * v) * h
        cv2.fillConvexPoly(im, np.round(c[t] * 16).astype(np.int32), tuple(float(x) for x in col), cv2.LINE_8, 4)
        cv2.fillConvexPoly(zb, np.round(c[t] * 16).astype(np.int32), float(z[t].mean()), cv2.LINE_8, 4)
    it = []
    for S in L:
        if S is None:
            continue
        q, zz = pr(S['P'])
        it += [(zz[i].mean(), q[i], S['w'][i]) for i in range(len(q))]
    it.sort(key=lambda e: e[0])
    r = np.random.default_rng(3)
    for zm, q, w in it:
        x, y = np.clip(q[len(q) // 2], 0, [W - 1, H - 1]).astype(int)
        g = r.uniform(30, 92)
        if zb[y, x] > zm + 0.006:
            continue
        cv2.polylines(
            im, [np.round(q * 16).astype(np.int32)], False, (g * 0.9, g * 0.95, g), max(1, int(round(w / px * 0.8))), cv2.LINE_AA, 4
        )
    return im


if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if a in SETS] or list(SETS)
    PH.buf = io.BytesIO()
    H = dict(sc=PH.SC, of={}, sets={})
    rows = []
    t0 = time.process_time()
    full = len(want) == len(SETS)
    for name in want:
        st = SETS[name]
        sk, S, rim, B, f = build(name, st)
        L = [s for s in (S, rim, B) if s is not None]
        k = max(S['P'].shape[1], 5)
        u = np.zeros(len(sk.P))
        np.maximum.at(u, sk.T.reshape(-1), 0)
        sk.hm = None
        A = head(st['of'][0])[1]
        q = np.clip((sk.U * 1024).astype(int), 0, 1023)
        a = A[q[..., 1], q[..., 0]]
        hv = np.zeros(len(sk.P))
        np.maximum.at(hv, sk.T.reshape(-1), a.reshape(-1))
        sk.hm = hv
        if 'pic' in sys.argv:
            rows.append(np.concatenate([view(sk, [], 12, f=f)] + [view(sk, L, y, f=f) for y in (12, 60, 130)], 1))
        X = [one(name, s, k) for s in L]
        P = np.concatenate([x[0] for x in X])
        ao = np.concatenate([x[1] for x in X])
        lo = np.concatenate([x[2] for x in X])
        wd = np.concatenate([s['w'] for s in L])
        ws = float(wd.max())
        sd = np.concatenate([s['seed'] for s in L])
        tag = np.concatenate([s['one'] * 128 + s['cap'] * 64 for s in L])
        n = len(P)
        r = np.random.default_rng(9).permutation(n)
        Q = np.round(P[r] / PH.SC).astype(np.int64)
        dl = np.diff(Q, axis=1, prepend=np.zeros((n, 1, 3), np.int64))
        H['sets'][name] = dict(
            n=n,
            k=k,
            ws=ws,
            tip=0.25,
            g7=1,
            c=round(sk.lum, 4),
            long=int(st['hair']['kind'] == 'long'),
            p=PH.put(dl.transpose(2, 1, 0).astype(np.int16)),
            w=PH.put(np.round(wd[r] / ws * 255).astype(np.uint8)),
            s=PH.put(np.round(sd[r] * 255).astype(np.uint8)),
            o=PH.put(np.round(np.clip(ao[r], 0, 1) * 255).astype(np.uint8).T),
            l=PH.put(np.round(np.clip(lo[r], 0, 1) * 255).astype(np.uint8).T),
            g=PH.put(tag[r].astype(np.uint8)),
        )
        for h in st['of']:
            H['of'][h] = name
        print(
            name,
            'strands',
            len(S['P']),
            'rim',
            len(rim['P']),
            'beard',
            0 if B is None else len(B['P']),
            'points',
            k,
            'broad %.2f mm' % (ws * 1000),
            '%.1f s' % (time.process_time() - t0),
            flush=True,
        )
    gz = gzip.compress(PH.buf.getvalue(), 9)
    print('packed', len(gz) // 1024, 'KB of', PH.buf.tell() // 1024)
    if full:
        json.dump(dict(h=H, bin=base64.b64encode(gz).decode()), open(ROOT + 'build/pack/fuzz.json', 'w'), separators=(',', ':'))
    if rows:
        cv2.imwrite('/tmp/fc_fuzz.png', np.concatenate(rows, 0))
    import resource

    print('%d MB, %.1f s of work' % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, time.process_time()))
