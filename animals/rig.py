"""Street animals: Rocketbox cow, dog and goat posed in code, baked to per-frame vertex tables (walk, idle, lying)."""

import bpy, sys, glob, numpy as np, pickle, math

R = 'assets/microsoft-rocketbox/Assets/Animals/'
C = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)


def load(d, pre):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=glob.glob(R + d + '/Export/*.fbx')[0])
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    me = [o for o in bpy.data.objects if o.type == 'MESH'][0]
    arm.data.pose_position = 'REST'
    bpy.context.view_layer.update()
    A = np.array(arm.matrix_world)
    B = [b.name for b in arm.data.bones]
    ix = {b: i for i, b in enumerate(B)}
    head = np.array([C @ (A @ np.append(np.array(arm.data.bones[b].head_local), 1))[:3] for b in B])
    par = [ix[arm.data.bones[b].parent.name] if arm.data.bones[b].parent else -1 for b in B]
    m = me.data
    m.calc_loop_triangles()
    W = np.array(me.matrix_world)
    co = np.array([v.co for v in m.vertices]) @ W[:3, :3].T + W[:3, 3]
    co = co @ C.T
    w = np.zeros((len(co), len(B)))
    g = {x.index: ix.get(x.name, 0) for x in me.vertex_groups}
    for v in m.vertices:
        for k in v.groups:
            w[v.index, g[k.group]] += k.weight
    w /= w.sum(1, keepdims=True) + 1e-9
    uv = m.uv_layers[0].data
    cn = m.corner_normals
    N3 = np.linalg.inv(W[:3, :3]).T
    key = {}
    src = []
    U = []
    T = []
    Nn = []
    for t in m.loop_triangles:
        tr = []
        for vi, li in zip(t.vertices, t.loops):
            u = uv[li].uv
            q = (vi, round(u[0], 4), round(u[1], 4))
            if q not in key:
                key[q] = len(src)
                src.append(vi)
                U.append((u[0], u[1]))
            tr.append(key[q])
        T.append(tr)
    names = [b.replace(pre + ' ', '') for b in B]
    return dict(
        names=names,
        head=head,
        par=par,
        co=co,
        w=w,
        src=np.array(src),
        uv=np.array(U),
        t=np.array(T),
        ix={n: i for i, n in enumerate(names)},
    )


def rm(ax, a):
    c, s = math.cos(a), math.sin(a)
    return np.array(
        {'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax]
    )


def pose(D, rots, root=(0, 0, 0), rr=None):
    """rots: bone -> (pitch about x, yaw about y, roll about z) in the rest frame; parents carry children"""
    n = len(D['names'])
    G = [None] * n
    for i in range(n):
        p = rots.get(D['names'][i], (0, 0, 0))
        Rm = rm('y', p[1]) @ rm('x', p[0]) @ rm('z', p[2]) if any(p) else np.eye(3)
        h = D['head'][i]
        X = np.eye(4)
        X[:3, :3] = Rm
        X[:3, 3] = h - Rm @ h
        if D['par'][i] < 0:
            Y = np.eye(4)
            Y[:3, 3] = root
            X = Y @ X
        G[i] = G[D['par'][i]] @ X if D['par'][i] >= 0 else X
    H = np.concatenate([D['co'], np.ones((len(D['co']), 1))], 1)
    P = np.einsum('vb,bij,vj->vi', D['w'], np.array(G), H)[:, :3]
    J = np.array([(G[i] @ np.append(D['head'][i], 1))[:3] for i in range(n)])
    return P, J


def normals(P, T):
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    N = np.zeros_like(P)
    for k in range(3):
        np.add.at(N, T[:, k], f)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
