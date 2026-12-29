"""craft models -> two levels of detail -> src/12d_craftdata.js.  python3 craft/pack_craft.py [heli|speed|launch ...] rebuilds the named ones and packs everything"""

import sys, os, json, zlib, base64, pickle

H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, H)
from ckit import *
import atlas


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


GLF = Mat('#0e1418', 0.05, 0, KIT, 'plain')


def lod(md, target, drop=0.07):
    """the far model: gaps, bolts and small tubes go, big skins are thinned, glass turns into a dark shine"""
    keep = []
    tot = 0
    for bm, mat, sm, nk in md.parts + [(b, GLF, s, n) for b, _, s, n in md.glass]:
        if not bm.verts:
            bm.free()
            continue
        P = np.array([v.co for v in bm.verts])
        d = np.sort(P.max(0) - P.min(0))
        size = np.linalg.norm(d)
        glow = isinstance(mat, Mat) and mat.keep
        if (mat is GAP or size < drop or (d[1] < 0.022 and size < 0.8)) and not glow:
            bm.free()
            continue
        keep.append([bm, mat, sm, nk, tris(bm), size])
        tot += tris(bm)
    k = min(1, target / max(1, tot))
    o = []
    for bm, mat, sm, nk, n, size in keep:
        t = max(8 if size < 0.3 else 24, n * k * (1.35 if size > 1.2 else 0.85))
        r = min(1, t / n)
        o.append((decim(bm, r) if r < 0.97 and n > 16 else bm, mat, max(sm, 60), nk))
    md.parts = o
    md.glass = []
    return md


MATS = []
MI = {}


def pack(R):
    """dedupe vertices, quantise, delta-code"""
    P, N, C, S, A, U = R['p'], R['n'], R['c'], R['s'], R['a'], R['u']
    sc = float(np.abs(P).max()) / 32760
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
    W, inv = np.unique(np.concatenate([C, S], 1), axis=0, return_inverse=True)
    inv = inv.reshape(-1)
    kd = S[:, 3].astype(int)
    at = np.isin(kd, (SKIN, ATLAS, GLOW))
    uq = np.where(at[:, None], np.round(np.clip(U, 0, 1) * 32767), np.round(U * 1024)).astype(np.int32)
    uq[kd == LAMP] = 0
    for i, u in enumerate(W):
        k = tuple(np.round(u, 4).tolist())
        if k not in MI:
            MI[k] = len(MATS)
            MATS.append(k)
        mat[inv == i] = MI[k]
    ao = np.round(A * 31).astype(np.int32) * 8
    K = np.concatenate([q, o, mat[:, None], ao[:, None], uq], 1)
    u, iv = np.unique(K, axis=0, return_inverse=True)
    T = iv.reshape(-1, 3)
    ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])
    fl = T[ok].reshape(-1)
    used, first = np.unique(fl, return_index=True)
    order = used[np.argsort(first)]
    rank = np.full(len(u), -1, np.int64)
    rank[order] = np.arange(len(order))
    V_ = u[order]
    ix = rank[fl]
    hw = -1
    seq = np.empty(len(ix), np.int64)
    for i, a in enumerate(ix):
        a = int(a)
        assert a <= hw + 1
        seq[i] = hw + 1 - a
        hw = max(hw, a)
    zz = lambda a: (lambda d: ((d << 1) ^ (d >> 15)).astype(np.uint16))(np.diff(a, axis=0, prepend=0).astype(np.int16).astype(np.int32))
    z = zz(V_[:, :3])
    w = zz(V_[:, 7:9])
    lo = lambda a: (a & 255).astype(np.uint8).tobytes()
    hi = lambda a: (a >> 8).astype(np.uint8).tobytes()
    B = (
        b''.join([lo(z[:, k]) + hi(z[:, k]) for k in range(3)])
        + V_[:, 3].astype(np.int8).tobytes()
        + V_[:, 4].astype(np.int8).tobytes()
        + V_[:, 5].astype(np.uint8).tobytes()
        + V_[:, 6].clip(0, 255).astype(np.uint8).tobytes()
        + b''.join([lo(w[:, k]) + hi(w[:, k]) for k in range(2)])
    )
    sq = seq.astype(np.uint32)
    B += b''.join([((sq >> (8 * k)) & 255).astype(np.uint8).tobytes() for k in range(3)])
    return dict(nv=len(V_), ni=len(ix), s=sc), B


def glassOf(R):
    k = len(R['gp'])
    return dict(
        p=R['gp'],
        n=R['gn'],
        c=np.zeros((k, 3), np.float32),
        s=np.zeros((k, 4), np.float32),
        a=np.ones(k, np.float32),
        u=np.zeros((k, 2), np.float32),
    )


def build(names):
    if 'heli' in names:
        import heli

        D = {}
        D['body'] = [out(heli.body(), True, 'heli body', 0.8), out(lod(heli.body(), 6500), True, 'heli far', 0.8)]
        D['rotor'] = [out(heli.rotor(), True, 'rotor', reach=0.5)]
        D['tail'] = [out(heli.tailrotor(), True, 'tail rotor', reach=0.3)]
        pickle.dump(D, open(H + '/heli.pkl', 'wb'))
    if 'speed' in names or 'launch' in names:
        import boats

        for n in ('speed', 'launch'):
            if n in names:
                f = getattr(boats, n)
                D = {'body': [out(f(), True, n, 0.0), out(lod(f(), 5200), True, n + ' far', 0.0)]}
                md = f()
                D['info'] = md.info
                pickle.dump(D, open(f'{H}/{n}.pkl', 'wb'))


def packall():
    J = {'items': {}, 'R': {'heli': atlas.HELI, **({k.lower(): getattr(atlas, k) for k in ('SPEED', 'LAUNCH') if hasattr(atlas, k)})}}
    blob = b''
    for n in ('heli', 'speed', 'launch'):
        if not os.path.exists(f'{H}/{n}.pkl'):
            continue
        D = pickle.load(open(f'{H}/{n}.pkl', 'rb'))
        J['items'][n] = {'info': D.get('info', {})}
        for part, L in D.items():
            if part == 'info':
                continue
            e = []
            for R in L:
                m, B = pack(R)
                m['o'] = len(blob)
                blob += B
                q = [m]
                if len(R['gp']):
                    g, B = pack(glassOf(R))
                    g['o'] = len(blob)
                    blob += B
                    q.append(g)
                e.append(q)
            J['items'][n][part] = e
    J['mats'] = [list(m) for m in MATS]
    z = zlib.compressobj(9, zlib.DEFLATED, -15)
    c = z.compress(blob) + z.flush()
    J['bin'] = base64.b64encode(c).decode()
    js = json.dumps(J, separators=(',', ':'))
    open(os.environ.get('CRAFT_OUT', H + '/../src/12d_craftdata.js'), 'w').write(
        '/* ============================================================\n   12d  CRAFT MODELS, packed: helicopter, speedboat, harbour launch. Modelled in Blender (craft/*.py), written by craft/pack_craft.py; do not edit by hand\n   ============================================================ */\nconst CRAFTDATA='
        + js
        + ';\n'
    )
    print('raw', len(blob) // 1024, 'KB  packed', len(c) // 1024, 'KB  file', len(js) // 1024, 'KB  materials', len(MATS))
    [print(n, p, [[(a['nv'], a['ni'] // 3) for a in e] for e in L]) for n, it in J['items'].items() for p, L in it.items() if p != 'info']


if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build(sys.argv[1:])
    packall()
