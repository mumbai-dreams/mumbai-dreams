"""A small reader for binary FBX, enough for the Rocketbox people: mesh, normals, uv, materials, all 81 bones with their weights. No Blender: 80 MB, about a second.
python3 people/near/fbx.py            writes people/fx/NAME.npz for every avatar on the disk.  Game axes: +x left, +y up, +z forward, metres.
"""

import struct, zlib, sys, os, glob, numpy as np

R = 'assets/microsoft-rocketbox/Assets/Avatars/'
OUT = 'people/fx/'


def parse(b):
    ver = struct.unpack_from('<I', b, 23)[0]
    big = ver >= 7500
    H = '<QQQB' if big else '<IIIB'
    hs = struct.calcsize(H)

    def node(o):
        end, np_, pl, nl = struct.unpack_from(H, b, o)
        if end == 0:
            return None, o + hs
        name = b[o + hs : o + hs + nl].decode('latin1')
        o2 = o + hs + nl
        P = []
        for _ in range(np_):
            t = chr(b[o2])
            o2 += 1
            if t in 'YCIFDL':
                f = {'Y': '<h', 'C': '<B', 'I': '<i', 'F': '<f', 'D': '<d', 'L': '<q'}[t]
                P.append(struct.unpack_from(f, b, o2)[0])
                o2 += struct.calcsize(f)
            elif t in 'fdlibc':
                n, e, c = struct.unpack_from('<III', b, o2)
                o2 += 12
                raw = b[o2 : o2 + c]
                o2 += c
                raw = zlib.decompress(raw) if e else raw
                P.append(np.frombuffer(raw, {'f': '<f4', 'd': '<f8', 'l': '<i8', 'i': '<i4', 'b': 'u1', 'c': 'u1'}[t], n))
            elif t in 'SR':
                n = struct.unpack_from('<I', b, o2)[0]
                o2 += 4
                P.append(b[o2 : o2 + n] if t == 'R' else b[o2 : o2 + n].decode('latin1'))
                o2 += n
        kids = []
        while o2 < end:
            k, o2 = node(o2)
            if k is None:
                break
            kids.append(k)
        return (name, P, kids), end

    o = 27
    top = []
    while o < len(b):
        k, o = node(o)
        if k is None:
            break
        top.append(k)
    return top


kid = lambda n, k: next((x for x in n[2] if x[0] == k), None)
kids = lambda n, k: [x for x in n[2] if x[0] == k]


def props(n):
    p = kid(n, 'Properties70')
    return {q[1][0]: q[1][4:] for q in p[2]} if p else {}


def euler(r):  # degrees, order XYZ -> R = Rz Ry Rx
    x, y, z = np.radians(r)
    cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return (
        np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1.0]])
        @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy.real]])
        @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    )


def load(f):
    T = parse(open(f, 'rb').read())
    obj = next(x for x in T if x[0] == 'Objects')
    con = next(x for x in T if x[0] == 'Connections')
    C = [(c[1][1], c[1][2]) for c in con[2] if c[1][0] in ('OO', 'OP')]
    up = {}
    for a, b in C:
        up.setdefault(a, []).append(b)
    models = {m[1][0]: m for m in kids(obj, 'Model')}
    nm = lambda m: m[1][1].split('\x00')[0]
    geo = {g[1][0]: g for g in kids(obj, 'Geometry')}
    mats = {m[1][0]: m for m in kids(obj, 'Material')}
    # bones by their cluster's own rest matrix (TransformLink), which is what the mesh was bound with
    clusters = {d[1][0]: d for d in kids(obj, 'Deformer') if d[1][2] == 'Cluster'}
    gid, g = next((i, g) for i, g in geo.items() if kid(g, 'Vertices'))
    V = kid(g, 'Vertices')[1][0].reshape(-1, 3).astype(float)
    PI = kid(g, 'PolygonVertexIndex')[1][0].astype(int)
    mesh = next(models[b] for b in up[gid] if b in models)
    mid = mesh[1][0]
    bones = {}
    link = {}
    for a, b in C:
        if b in clusters and a in models:
            link[b] = a
    W = [[] for _ in range(len(V))]
    TL = {}
    TM = None
    for cid, c in clusters.items():
        if cid not in link:
            continue
        bn = nm(models[link[cid]]).replace('Bip01 ', '')
        L = kid(c, 'TransformLink')[1][0].reshape(4, 4).T
        TL[bn] = L
        q = kid(c, 'Transform')
        if TM is None:
            TM = L @ q[1][0].reshape(4, 4).T  # mesh to world at bind time
        ix = kid(c, 'Indexes')
        if ix is None:
            continue
        for i, w in zip(ix[1][0], kid(c, 'Weights')[1][0]):
            if w > 0:
                W[i].append((bn, float(w)))

    # local transforms give the bones that carry no weight
    def world(mid_):
        m = models[mid_]
        p = props(m)
        t = np.array(p.get('Lcl Translation', [0, 0, 0])[:3], float)
        r = np.array(p.get('Lcl Rotation', [0, 0, 0])[:3], float)
        pr = np.array(p.get('PreRotation', [0, 0, 0])[:3], float)
        s = np.array(p.get('Lcl Scaling', [1, 1, 1])[:3], float)
        M = np.eye(4)
        M[:3, :3] = euler(pr) @ euler(r) @ np.diag(s)
        M[:3, 3] = t
        q = [b for b in up.get(mid_, []) if b in models]
        return world(q[0]) @ M if q else M

    names = []
    par = []
    for i, m in models.items():
        n = nm(m)
        if n.startswith('Bip01 ') and 'Footsteps' not in n and m[1][2] in ('LimbNode', 'Limb', 'Null', 'Root'):
            names.append((n.replace('Bip01 ', ''), i))
    ids = {i: k for k, (_, i) in enumerate(names)}
    par = [next((ids[b] for b in up.get(i, []) if b in ids), -1) for _, i in names]
    names = [n for n, _ in names]
    ix = {n: k for k, n in enumerate(names)}
    XW = TM if TM is not None else np.eye(4)
    P0 = V @ XW[:3, :3].T + XW[:3, 3]
    # triangles
    poly = []
    cur = []
    for k, v in enumerate(PI):
        cur.append(k)
        if v < 0:
            poly.append(cur)
            cur = []
    vi = np.where(PI < 0, -PI - 1, PI)

    def layer(name, arr, idx, n):
        L = kid(g, name)
        mp = kid(L, 'MappingInformationType')[1][0]
        rf = kid(L, 'ReferenceInformationType')[1][0]
        A = kid(L, arr)[1][0].reshape(-1, n).astype(float)
        I = kid(L, idx)
        I = I[1][0].astype(int) if I and rf != 'Direct' else None
        if mp == 'ByPolygonVertex':
            return A[I] if I is not None else A
        if mp in ('ByVertice', 'ByVertex'):
            return A[I[vi]] if I is not None else A[vi]
        raise ValueError(mp)

    N = layer('LayerElementNormal', 'Normals', 'NormalsIndex', 3)
    U = layer('LayerElementUV', 'UV', 'UVIndex', 2)
    Lm = kid(g, 'LayerElementMaterial')
    mi = kid(Lm, 'Materials')[1][0].astype(int)
    mp = kid(Lm, 'MappingInformationType')[1][0]
    mlist = [nm(mats[a]) for a, b in C if b == mid and a in mats]
    kind = [0 if 'body' in n else 1 if 'head' in n else 2 for n in mlist]
    N3 = np.linalg.inv(XW[:3, :3]).T
    N = N @ N3.T
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    tri = []
    tk = []
    for p, c in enumerate(poly):
        k = kind[mi[p] if mp != 'AllSame' else mi[0]]
        for a in range(1, len(c) - 1):
            tri.append((c[0], c[a], c[a + 1]))
            tk.append(k)
    tri = np.array(tri)
    tk = np.array(tk)
    return dict(
        P0=P0, W=W, names=names, par=par, ix=ix, TL=TL, world={n: world(i) for i, n in zip(ids, names)}, tri=tri, tk=tk, vi=vi, N=N, U=U
    )


def game(D):
    """to game axes and unique points"""
    P = D['P0']
    h = P.max(0) - P.min(0)
    ax = int(np.argmax(h))
    s = 0.01 if h[ax] > 10 else 1.0
    # find the axes from the skeleton: up from pelvis to head, left from the right hand to the left one
    T = D['TL'] if 'Head' in D['TL'] else D['world']
    W = lambda n: (D['TL'].get(n) if n in D['TL'] else D['world'][n])[:3, 3]
    u = np.zeros(3)
    d = W('Head') - W('L Foot')
    u[np.argmax(np.abs(d))] = np.sign(d[np.argmax(np.abs(d))])
    l = np.zeros(3)
    d = W('L Hand') - W('R Hand')
    l[np.argmax(np.abs(d))] = np.sign(d[np.argmax(np.abs(d))])
    f = np.cross(l, u)
    C = np.stack([l, u, f])
    Cs = C * s
    n = len(D['names'])
    M = np.zeros((n, 4, 4))
    for i, b in enumerate(D['names']):
        L = D['TL'].get(b)
        L = D['world'][b] if L is None else L
        r = L[:3, :3] / np.linalg.norm(L[:3, :3], axis=0)
        X = np.eye(4)
        X[:3, :3] = C @ r
        X[:3, 3] = Cs @ L[:3, 3]
        M[i] = X
    key = {}
    p = []
    nn = []
    uv = []
    j = []
    w = []
    m = []
    src = []
    T3 = np.zeros((len(D['tri']), 3), int)
    K = 8
    PG = P @ Cs.T
    NG = D['N'] @ C.T
    most = 0
    for a, t in enumerate(D['tri']):
        k = D['tk'][a]
        for e in range(3):
            c = t[e]
            v = D['vi'][c]
            q = (v, round(D['U'][c, 0], 5), round(D['U'][c, 1], 5), round(NG[c, 0], 2), round(NG[c, 1], 2), round(NG[c, 2], 2), k)
            i = key.get(q)
            if i is None:
                i = key[q] = len(p)
                p.append(PG[v])
                nn.append(NG[c])
                uv.append(D['U'][c])
                s_ = sorted(D['W'][v], key=lambda t: -t[1])
                most = max(most, len(s_))
                s_ = s_[:K]
                tot = sum(x for _, x in s_) or 1
                j.append([D['ix'][b] for b, _ in s_] + [0] * (K - len(s_)))
                w.append([x / tot for _, x in s_] + [0] * (K - len(s_)))
                m.append(k)
                src.append(v)
            T3[a, e] = i
    return (
        dict(
            names=np.array(D['names']),
            par=np.array(D['par']),
            rest=M,
            p=np.array(p, np.float32),
            n=np.array(nn, np.float32),
            uv=np.array(uv, np.float32),
            j=np.array(j, np.uint8),
            w=np.array(w, np.float32),
            m=np.array(m, np.uint8),
            t=T3.astype(np.int32),
            vi=np.array(src, np.int32),
        ),
        most,
    )


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in sorted(glob.glob(R + '*/*/Export/*.fbx')):
        n = os.path.basename(f)[:-4]
        if len(sys.argv) > 1 and n not in sys.argv[1:]:
            continue
        D, most = game(load(f))
        np.savez_compressed(OUT + n + '.npz', **D)
        q = lambda b: np.round(D['rest'][list(D['names']).index(b)][:3, 3], 3).tolist()
        print(
            n,
            len(D['p']),
            'points',
            len(D['t']),
            'triangles, most weights',
            most,
            'height %.3f low %.3f' % (D['p'][:, 1].max(), D['p'][:, 1].min()),
            'bones',
            len(D['names']),
            'head',
            q('Head'),
            'LArm',
            q('L UpperArm'),
            'LEye',
            q('LEye'),
            flush=True,
        )
