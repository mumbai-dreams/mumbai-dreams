"""Packs the drawings: strokes as small whole numbers in the order they are drawn, washes and masks as grey pictures. Reads what the pr_s_*.py scripts left in art/dr/, writes build/prologue.bin and the package of the page, build/pack/prologue.txt"""

import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pr_build import *
import pickle, zlib, glob, struct

DR = D + 'art/dr/'
os.makedirs(DR, exist_ok=True)


def save(name, layers, **k):
    """what a drawing script calls: keeps the layers with everything still in it"""
    pickle.dump((layers, k), open(DR + name + '.pkl', 'wb'))
    size(layers)


Q = 4  # quarter units


def order(L, pens, seed=1):
    """strokes -> pens -> the way each pen goes: always to the nearest line not drawn yet. Lines may be turned round when their width is known at every point"""
    if not L:
        return []
    A = np.array([s[0][0, :2] for s in L])
    E = np.array([s[0][-1, :2] for s in L])
    M = (A + E) / 2
    pens = max(1, min(pens, len(L) // 6 + 1))
    _, lb, _ = (
        cv2.kmeans(
            np.ascontiguousarray(M, np.float32),
            pens,
            None,
            (3, 30, 0.5),
            2,
            cv2.KMEANS_PP_CENTERS,
        )
        if pens > 1
        else (0, np.zeros((len(L), 1), int), 0)
    )
    lb = lb.ravel()
    o = []
    for p in range(pens):
        ix = list(np.flatnonzero(lb == p))
        if not ix:
            continue
        a, e = A[ix], E[ix]
        n = len(ix)
        free = np.ones(n, bool)
        cur = a[a[:, 1].argmin()]
        seq = []
        turn = np.array([L[i][1] not in (2, 3, 5, 6) for i in ix])
        for _ in range(n):
            d = np.where(free, ((a - cur) ** 2).sum(1), 1e18)
            d2 = np.where(free & turn, ((e - cur) ** 2).sum(1) + 1, 1e18)
            i, j = d.argmin(), d2.argmin()
            if d2[j] < d[i]:
                seq.append((ix[j], True))
                free[j] = False
                cur = a[j]
            else:
                seq.append((ix[i], False))
                free[i] = False
                cur = e[i]
        o.append(seq)
    return o


zz = lambda v: (v << 1) ^ (v >> 63)


def varint(v):
    """signed whole numbers: one byte up to 63, else two or three"""
    v = np.asarray(v, np.int64)
    u = np.where(v < 0, -v * 2 - 1, v * 2)
    o = bytearray()
    for q in u.tolist():
        while q > 127:
            o.append(q & 127 | 128)
            q >>= 7
        o.append(q)
    return bytes(o)


GR = [(0, 1, 4), (2, 3), (5,), (6,), (8,), (7,), (9,)]  # lines, hatching, white, yellow, black shapes, paper shapes, yellow shapes


def pack_ink(ink, pens=(14, 26)):
    """-> five streams (points per stroke, widths, strengths, starts, steps) and how many strokes every pen has, group by group"""
    n_, w_, a_, st, dl, gr = bytearray(), bytearray(), bytearray(), [], [], []
    px = py = 0
    np_ = 0
    wq = lambda v: int(np.clip(round(math.log(max(v, 0.1) / 0.1) * 48), 0, 255))
    for g, cls in enumerate(GR):
        L = [s for s in ink.L if s[1] in cls]
        if g in (0, 1, 3):
            O = order(L, pens[min(g, 1)])
        elif g == 2:
            q = np.array([[s[3], round(s[0][0, 1] / 60), s[0][0, 0]] for s in L]) if L else np.zeros((0, 3))
            q[:, 0] = np.round(q[:, 0] * 10) if len(q) else 0
            O = [[(int(i), False) for i in np.lexsort((q[:, 2], q[:, 1], q[:, 0]))]] if L else []
        else:
            O = [[(i, False) for i in range(len(L))]] if L else []
        gr.append([len(s) for s in O])
        for seq in O:
            for i, rev in seq:
                p, cl, d, o = L[i]
                p = p[::-1] if rev else p
                xy = np.round(p[:, :2] * Q).astype(int)
                hw = p[:, 2]
                keep = np.ones(len(xy), bool)
                keep[1:-1] = (np.abs(np.diff(xy, axis=0)).sum(1) > 0)[:-1]
                xy, hw = xy[keep], hw[keep]
                if len(xy) > 250:
                    k = np.linspace(0, len(xy) - 1, 250).astype(int)
                    xy, hw = xy[k], hw[k]
                np_ += len(xy)
                n_.append(len(xy) - 1)
                if g == 1:
                    w_.append(wq(hw.max()))
                elif g < 4:
                    w_.extend(wq(v) for v in hw) if len(hw) > 2 else w_.append(wq(hw.max()))
                if g != 1:
                    a_.append(int(np.clip(round(d * 255), 0, 255)))
                if g == 2:
                    a_.append(int(np.clip(round(o * 80), 0, 255)))
                st += [xy[0, 0] - px, xy[0, 1] - py]
                dx = np.diff(xy, axis=0)
                px, py = xy[0] if g else xy[-1]
                dl += dx[0].tolist() + np.diff(dx, axis=0).ravel().tolist() if g == 1 and len(dx) > 1 else dx.ravel().tolist()
    return [bytes(n_), bytes(w_), bytes(a_), varint(st), varint(dl)], gr, np_


def grey(im, q=60):
    from PIL import Image

    b = io.BytesIO()
    Image.fromarray((np.clip(im, 0, 1) * 255 + 0.5).astype(np.uint8), 'L').save(b, 'AVIF', quality=q, speed=2)
    return b.getvalue()


def box(m):
    ys, xs = np.nonzero(m > 0.02)
    return [int(xs.min()) * 2, int(ys.min()) * 2, int(xs.max()) * 2 + 2, int(ys.max()) * 2 + 2] if len(ys) else [0, 0, 2, 2]


def one(nm, qw, qm):
    """one drawing -> its part of the header (places counted from 0) and its bytes. Kept beside the drawing, so only changed ones are worked on again"""
    src, c = DR + nm + '.pkl', DR + nm + '.pk2'
    key = (os.path.getmtime(src), qw, qm, 3)
    if os.path.exists(c):
        q = pickle.load(open(c, 'rb'))
        if q[0] == key:
            return q[1:]
    blob = bytearray()
    L, k = pickle.load(open(src, 'rb'))
    R = []
    ns = 0

    def put(b):
        o = len(blob)
        blob.extend(b)
        return [o, len(b)]

    for l in L:
        s, g, n = pack_ink(l.ink)
        z = zlib.compressobj(9, zlib.DEFLATED, -15, 9)
        d = {'n': l.name, 'z': round(l.z, 3)}
        ns += len(l.ink)
        if len(l.ink):
            d['i'] = put(z.compress(b''.join(s)) + z.flush())
            d['u'] = [len(x) for x in s]
            d['g'] = g
        if l.wash is not None or l.mask is not None:  # tone above, shape below, in one grey picture
            w = l.wash if l.wash is not None else np.zeros((WH, WW), np.float32)
            d['h'] = [int(l.wash is not None), int(l.mask is not None)]
            bx = box(np.maximum(l.mask, 0)) if l.mask is not None else [0, 0, SW, SH]
            x0, y0, x1, y1 = [v // 2 for v in bx]
            p = 8 if l.mask is not None else 0
            x0, y0, x1, y1 = max(0, x0 - p), max(0, y0 - p), min(WW, x1 + p), min(WH, y1 + p)
            d['b'] = [x0 * 2, y0 * 2, x1 * 2, y1 * 2]
            im = w[y0:y1, x0:x1]
            if l.mask is not None:
                im = np.concatenate([im, (sdf(l.mask) * 0.5 + 0.5)[y0:y1, x0:x1]], 0)
            d['p'] = put(grey(im, qw if l.mask is None else qm))
        for q, v in l.k.items():
            d[q] = v
        R.append(d)
    pickle.dump((key, R, bytes(blob), ns, k), open(c, 'wb'))
    return R, bytes(blob), ns, k


def pack(names, out='build/prologue.bin', qw=52, qm=58):
    blob = bytearray()
    H = []
    for nm in names:
        R, b, ns, k = one(nm, qw, qm)
        o = len(blob)
        blob.extend(b)
        R = [dict(d, **{q: [d[q][0] + o, d[q][1]] for q in ('i', 'p') if q in d}) for d in R]
        H.append({'id': nm, 'L': R, 'k': k})
        say(nm, ns, 'strokes', len(R), 'layers', len(b) // 1024, 'KB')
    h = json.dumps({'s': H}, separators=(',', ':'), default=lambda v: round(float(v), 2)).encode()
    f = b'INK1' + struct.pack('<I', len(h)) + h + bytes(blob)
    open(D + out, 'wb').write(f)
    os.makedirs(D + 'build/pack', exist_ok=True)
    open(D + 'build/pack/prologue.txt', 'w').write(base64.b64encode(f).decode())
    say('all', len(f) // 1024, 'KB, as text', len(f) * 4 // 3 // 1024, 'KB', 'header', len(h) // 1024, 'KB')


def also():
    """more work of mine in the same place of the queue: a small script, once"""
    f = D + 'build/also.py'
    if os.path.exists(f):
        q = open(f).read()
        os.remove(f)
        sys.argv = ['also']
        exec(compile(q, f, 'exec'), {'__name__': 'also'})


if __name__ == '__main__':
    pack(sys.argv[1:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(DR + '*.pkl'))])
    also()
