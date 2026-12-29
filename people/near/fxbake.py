"""Avatar FBX -> npz with ALL bones (face bones too): same vertex order as people/bake_mesh.py, eight weights a vertex.
heavy.sh 900 python3 people/near/fxbake.py            (all fifteen, about a minute)"""

import sys, os, glob, numpy as np, bpy

sys.path.insert(0, 'people')
import bake_mesh as B

R = B.R
OUT = 'people/fx/'
os.makedirs(OUT, exist_ok=True)
for f in sorted(glob.glob(R + '*/*/Export/*.fbx')):
    n = os.path.basename(f)[:-4]
    if n.endswith('_facial') or os.path.exists(OUT + n + '.npz') and '--all' not in sys.argv:
        continue
    arm, o = B.load(f)
    names = [b.name.replace('Bip01 ', '') for b in arm.data.bones]
    ix = {b: i for i, b in enumerate(names)}
    A = np.array(arm.matrix_world)
    M = np.zeros((len(names), 4, 4))
    par = np.full(len(names), -1)
    for i, b in enumerate(arm.data.bones):
        Bm = A @ np.array(b.matrix_local)
        X = np.eye(4)
        r = Bm[:3, :3]
        r = r / np.linalg.norm(r, axis=0)
        X[:3, :3] = B.C @ r
        X[:3, 3] = B.C @ Bm[:3, 3]
        M[i] = X
        if b.parent is not None:
            par[i] = ix[b.parent.name.replace('Bip01 ', '')]
    m = o.data
    m.calc_loop_triangles()
    W = np.array(o.matrix_world)
    uv = m.uv_layers[0].data
    cn = m.corner_normals
    nv = len(m.vertices)
    co = np.empty(nv * 3)
    m.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]
    gm = {g.index: ix.get(g.name.replace('Bip01 ', ''), 0) for g in o.vertex_groups}
    K = 8
    J = np.zeros((nv, K), np.uint8)
    Wt = np.zeros((nv, K))
    most = 0
    for v in m.vertices:
        d = {}
        for g in v.groups:
            if g.weight > 0:
                d[gm[g.group]] = d.get(gm[g.group], 0) + g.weight
        s = sorted(d.items(), key=lambda t: -t[1])
        most = max(most, len(s))
        s = s[:K]
        t = sum(w for _, w in s) or 1
        for k, (j, w) in enumerate(s):
            J[v.index, k] = j
            Wt[v.index, k] = w / t
    kind = [0 if 'body' in s.material.name else 1 if 'head' in s.material.name else 2 for s in o.material_slots]
    N3 = np.linalg.inv(W[:3, :3]).T
    key = {}
    P = []
    N = []
    U = []
    JJ = []
    WW = []
    MM = []
    T = []
    VI = []
    for t in m.loop_triangles:
        k = kind[t.material_index]
        tri = []
        for vi, li in zip(t.vertices, t.loops):
            u = uv[li].uv
            nn = cn[li].vector
            q = (vi, round(u[0], 5), round(u[1], 5), round(nn[0], 2), round(nn[1], 2), round(nn[2], 2), k)
            i = key.get(q)
            if i is None:
                i = key[q] = len(P)
                P.append(co[vi] @ B.C.T)
                x = N3 @ np.array(nn)
                x /= np.linalg.norm(x) + 1e-9
                N.append(B.C @ x)
                U.append((u[0], u[1]))
                JJ.append(J[vi])
                WW.append(Wt[vi])
                MM.append(k)
                VI.append(vi)
            tri.append(i)
        T.append(tri)
    np.savez_compressed(
        OUT + n + '.npz',
        names=np.array(names),
        par=par,
        rest=M,
        p=np.array(P, np.float32),
        n=np.array(N, np.float32),
        uv=np.array(U, np.float32),
        j=np.array(JJ, np.uint8),
        w=np.array(WW, np.float32),
        m=np.array(MM, np.uint8),
        t=np.array(T, np.int32),
        vi=np.array(VI, np.int32),
    )
    Z = B.OUT
    print(n, 'points', len(P), 'triangles', len(T), 'most weights on one point', most, 'height %.3f' % np.array(P)[:, 1].max(), flush=True)
