"""models -> two levels of detail -> compact binary for the game"""

import sys, time, json, zlib, base64

sys.path.insert(0, 'veh')
from buses import *

bpy.ops.wm.read_factory_settings(use_empty=True)


def tris(bm):
    return sum(len(f.verts) - 2 for f in bm.faces)


def decim(bm, ratio):
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new('t')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('t', me)
    bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('d', 'DECIMATE')
    s.decimate_type = 'COLLAPSE'
    s.ratio = ratio
    dg = bpy.context.evaluated_depsgraph_get()
    m2 = o.evaluated_get(dg).to_mesh()
    b = bmesh.new()
    b.from_mesh(m2)
    bpy.data.objects.remove(o)
    return b


def lod(md, target, drop=0.05):
    keep = []
    tot = 0
    for bm, mat, sm, nk, uv, pt in md.parts:
        if not bm.verts or pt == 10:
            bm.free()
            continue  # nobody sees wipers from far away
        P = np.array([v.co for v in bm.verts])
        d = np.sort(P.max(0) - P.min(0))
        size = np.linalg.norm(d)
        glow = isinstance(mat, Mat) and mat.l
        if mat is GAP or (size < drop and not glow) or (d[1] < 0.012 and size < 0.5):
            bm.free()
            continue
        if d[1] < 0.03 and len(bm.faces) < 200 and size < 0.12 and not glow:
            bm.free()
            continue
        keep.append([bm, mat, sm, nk, uv, pt, tris(bm), size])
        tot += tris(bm)
    k = min(1, target / max(1, tot))
    out_ = []
    for bm, mat, sm, nk, uv, pt, n, size in keep:
        t = max(8 if size < 0.3 else 24, n * k * (1.35 if size > 1.2 else 0.85))
        r = min(1, t / n)
        out_.append((decim(bm, r) if r < 0.97 and n > 16 else bm, mat, max(sm, 60), nk, uv, pt))
    md.parts = out_
    g = []
    for bm, mat, sm, nk, uv, pt in md.glass:
        g.append((decim(bm, 0.45) if tris(bm) > 40 else bm, mat, sm, nk, uv, pt))
    md.glass = g
    return md


MATS = []
MI = {}


def walk(T, n, NF=15):
    """triangles in the order you would walk over them: each is named by one of the last edges crossed and its far corner. T: m x 3 -> order of new corners, one byte per triangle, numbers of corners seen long ago, and for every new corner the three it is predicted from"""
    m = len(T)
    T = T.tolist()
    E = {}
    for t, (a, b, c) in enumerate(T):
        for x, y in ((a, b), (b, c), (c, a)):
            E.setdefault(x * n + y, []).append(t)
    done = bytearray(m)
    num = [-1] * n
    order = []
    code = bytearray()
    ext = []
    pred = []
    F = []
    seed = 0
    for _ in range(m):
        hit = None
        for k in range(min(NF, len(F))):
            a, b, o = F[-1 - k]
            for t in E.get(b * n + a, ()):
                if not done[t]:
                    hit = t
                    break
            if hit is not None:
                break
        if hit is not None:
            t = hit
            q = T[t]
            c = q[2] if (q[0], q[1]) == (b, a) else q[0] if (q[1], q[2]) == (b, a) else q[1]
            if num[c] < 0:
                num[c] = len(order)
                order.append(c)
                pred.append((num[a], num[b], num[o]))
                code.append(k << 4)
            else:
                code.append(k << 4 | 1)
                ext.append(len(order) - 1 - num[c])
            F.append((a, c, b))
            F.append((c, b, a))
        else:
            while done[seed]:
                seed += 1
            t = seed
            q = 0xF0
            for i, v in enumerate(T[t]):
                if num[v] < 0:
                    q |= 1 << i
                    num[v] = len(order)
                    order.append(v)
                    pred.append((-1, -1, -1))
                else:
                    ext.append(len(order) - 1 - num[v])
            a, b, c = T[t]
            code.append(q)
            F += [(a, b, c), (b, c, a), (c, a, b)]
        done[t] = 1
        if len(F) > 200:
            del F[:-20]
    return np.array(order, np.int64), bytes(code), np.array(ext, np.int64), np.array(pred, np.int64)


def pack(P, N, C, S, K, U, A, G, pane=None, step=0.00016):
    """dedupe vertices, quantise, walk the triangles, keep only what the neighbour does not tell. Each vertex: place 6 bytes, normal 2, material 2, occlusion 1, uv 4 (1/1024 steps), dirt and rust 1"""
    sc = max(step, float(np.abs(P).max()) / 32760)
    q = np.round(P / sc).astype(np.int32)

    def oct_(n):
        n = n / np.maximum(np.abs(n).sum(1, keepdims=True), 1e-9)
        xy = n[:, :2].copy()
        m = n[:, 2] < 0
        s = np.where(xy >= 0, 1.0, -1.0)
        xy[m] = ((1 - np.abs(xy[:, ::-1])) * s)[m]
        return np.round(xy * 127).astype(np.int32)

    o = oct_(N)
    mat = np.empty(len(P), np.int32)
    U_, inv = np.unique(np.concatenate([C, S, K[:, None].astype(np.float32)], 1), axis=0, return_inverse=True)
    inv = inv.reshape(-1)
    for i, u in enumerate(U_):
        k = tuple(np.round(u, 4).tolist())
        if k not in MI:
            MI[k] = len(MATS)
            MATS.append(k)
        mat[inv == i] = MI[k]
    ao = np.round(A * 31).astype(np.int32) * 8
    t = np.round(U * 1024).astype(np.int32)
    t[K == 0] = 0
    assert np.abs(t).max(initial=0) < 32700, 'uv too long'
    g = np.round(np.clip(G, 0, 1) * 15).astype(np.int32)
    g = g[:, 0] * 16 + g[:, 1]
    g = g if pane is None else np.clip(pane, 0, 255)
    Q = np.concatenate([q, o, mat[:, None], ao[:, None], t, g[:, None]], 1)
    u, iv = np.unique(Q, axis=0, return_inverse=True)
    T = iv.reshape(-1, 3)
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    order, code, ext, pr = walk(T, len(u))
    V_ = u[order].astype(np.int64)
    n = len(V_)
    sd = pr[:, 0] < 0
    last = np.maximum(np.arange(n) - 1, 0)

    def lean(c, one=False):  # what is left after guessing from the neighbour: across the shared edge, or simply the same
        w = c[pr[:, 0]] if one else c[pr[:, 0]] + c[pr[:, 1]] - c[pr[:, 2]]
        w = np.where(sd[:, None], c[last], w)
        w[0] = 0
        return c - w

    def d16(c):
        d = ((c + 32768) & 65535) - 32768
        z = ((d << 1) ^ (d >> 15)) & 65535
        return b''.join([(z[:, k] & 255).astype(np.uint8).tobytes() + (z[:, k] >> 8).astype(np.uint8).tobytes() for k in range(c.shape[1])])

    by = lambda a: (a & 255).astype(np.uint8).tobytes()
    dn = lean(V_[:, 3:5], True)
    B = (
        code
        + by(ext)
        + by(ext >> 8)
        + by(ext >> 16)
        + d16(lean(V_[:, :3]))
        + by(dn[:, 0])
        + by(dn[:, 1])
        + by(V_[:, 5])
        + by(V_[:, 5] >> 8)
        + by(V_[:, 6].clip(0, 255))
        + d16(lean(V_[:, 7:9]))
        + by(V_[:, 9])
    )
    assert len(MATS) <= 65535
    return dict(nv=n, ni=len(T) * 3, nx=len(ext), s=sc), B


if __name__ == '__main__':
    F = {
        'taxi': (taxi, 4600),
        'auto': (auto, 4200),
        'bus': (bus, 6500, 0.12),
        'hatch': (lambda: modern(HATCH), 4200),
        'sedan': (lambda: modern(SEDAN), 4200),
        'suv': (lambda: modern(SUV), 4200),
        'police': (lambda: modern(POLICE), 4600),
        'tempo': (tempo, 6000),
        'bike': (bike, 3200),
        'scooter': (scooter, 3400),
        '+bagA': (lambda: dbox(0), 420),
        '+bagB': (lambda: dbox(1), 420),
        'ambulance': (ambulance, 5600),
        'luxe': (luxe, 4600),
        'truck': (truck, 6500),
        '+gbody': (gbody, 2200),
        '+tarp': (tarp, 700),
        '+tank': (tank, 1700),
        'handcart': (cart, 700),
        '+sacks': (lambda: cartload(0), 620),
        '+bales': (lambda: cartload(1), 420),
        'trike': (trike, 3600),
        '+gas': (lambda: trikeload(0), 700),
        '+veg': (lambda: trikeload(1), 700),
        'cycle': (cycle, 1100),
        '+crank': (crank, 60),
        '+cstand': (cstand, 40),
        '+milk': (lambda: cycleload(0), 240),
        '+dabba': (lambda: cycleload(1), 520),
        'bus1': (bus1, 4200, 0.14),
        'mini': (mini, 4200),
        '+jars': (lambda: miniload(0), 700),
        '+cartons': (lambda: miniload(1), 600),
        '+pkit': (pkit, 520),
        '+gload': (gload, 900),
        'stbus': (lambda: country('state'), 2300, 0.17),
        'scbus': (lambda: country('school'), 2100, 0.17),
        'edd': (lambda: ebus('edd'), 2500, 0.17),
        'emidi': (lambda: ebus('emidi'), 1900, 0.17),
        'slbus': (lambda: coach('slbus'), 2300, 0.17),
        'apbus': (lambda: coach('apbus'), 2100, 0.17),
        'tour': (tour, 2400, 0.17),
        'ttvan': (ttvan, 1900, 0.12),
        '+bseat': (bseat, 150, 0.09),
        '+srack': (srack, 420),
    }  # a plus in front: something carried, drawn in the space of the vehicle under it
    WH = {
        'chrome': (0.295, 0.15),
        'alloy': (0.30, 0.19),
        'steel': (0.33, 0.2),
        'auto': (0.205, 0.1),
        'bus': (0.50, 0.26),
        'bike': (0.30, 0.085),
        'lux': (0.345, 0.235),
        'cart': (0.42, 0.055),
        'cycle': (0.345, 0.036),
    }
    H = {'items': {}, 'wheels': {}}
    blob = b''

    def put(d, name, R, glass=True, step=0.00016):  # places are kept to a sixth of a millimetre, far models to half a millimetre
        global blob
        m, B = pack(*[R[k] for k in ('p', 'n', 'c', 's', 'k', 'u', 'a', 'g')], None, step)
        m['o'] = len(blob)
        blob += B
        e = [m]
        if glass and len(R['gp']):
            k = len(R['gp'])
            g, GB = pack(
                R['gp'], R['gn'], R['gc'], R['gs'], R['gk'], R['gu'], np.ones(k, np.float32), np.zeros((k, 2), np.float32), R['gq'], step
            )
            g['o'] = len(blob)
            blob += GB
            e.append(g)
        d.setdefault(name, {}).setdefault('lod', []).append(e)

    CD = '/tmp/v/cache'
    import os, pickle

    os.makedirs(CD, exist_ok=True)
    only = sys.argv[1:]

    def cached(n, f):  # pack_veh.py taxi wheels: re-model only those, take the others from the last run
        q = f'{CD}/{n}.pkl'
        if os.path.exists(q) and only and not any(n == o or n.startswith(o + '_') for o in only):
            return pickle.load(open(q, 'rb'))
        t = time.time()
        r = f()
        pickle.dump(r, open(q, 'wb'))
        print(' ', n, round(time.time() - t, 1), 's', flush=True)
        return r

    def model(n, f, t, d=0.05):
        a = f()
        r = out(a, True, n)
        return (
            r,
            {k: getattr(a, k) for k in ('S', 'head', 'tail', 'side', 'drv', 'wheelS', 'hinge') if hasattr(a, k)},
            out(lod(f(), t, d), True, n + ' far'),
        )

    for n, q in F.items():
        r, at, r1 = cached(n, lambda: model(n, *q))
        put(H['items'], n, r)
        H['items'][n].update(at)
        put(H['items'], n, r1, step=0.0005)
    for n, (r, w) in WH.items():
        a, b = cached(
            'wheels_' + n, lambda: (out(wheel(r, w, n), True, 'wheel ' + n), out(lod(wheel(r, w, n), 420, 0.03), True, 'wheel far ' + n))
        )
        put(H['wheels'], n, a, False)
        put(H['wheels'], n, b, False, 0.0004)
    H['mats'] = [[round(v, 4) for v in m] for m in MATS]
    H['tex'] = TX
    H['at'] = {k: list(v) for k, v in AT.items()}
    H['trim'] = TRIMS
    from squeeze import deflate

    c = deflate(blob)
    H['bin'] = base64.b64encode(c).decode()
    js = json.dumps(H, separators=(',', ':'))
    open(os.environ.get('VEH_OUT', 'build/veh.json'), 'w').write(js)
    print('raw', len(blob) // 1024, 'KB  packed', len(c) // 1024, 'KB  json', len(js) // 1024, 'KB  materials', len(MATS))
