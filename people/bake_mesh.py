"""Avatar FBX -> npz: unique vertices, 4 skin weights, rest skeleton, three detail levels. Game axes: +x left, +y up, +z forward, metres."""

import bpy, sys, os, numpy as np
from mathutils import Matrix

R = 'assets/microsoft-rocketbox/Assets/Avatars/'
OUT = 'people/npz/'
os.makedirs(OUT, exist_ok=True)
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
FACE = ['MJaw', 'REyeBlinkTop', 'LEyeBlinkTop']
FING = [f'{s} Finger{f}{k}' for s in 'LR' for f in range(5) for k in ('', '1', '2')]
BONES = BODY + FACE + FING
IDX = {b: i for i, b in enumerate(BONES)}
C = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)  # blender (x,y,z) -> game (x,z,-y)


def parent_of(arm, b):
    p = arm.data.bones['Bip01 ' + b].parent
    while p is not None and p.name.replace('Bip01 ', '') not in IDX:
        p = p.parent
    return IDX[p.name.replace('Bip01 ', '')] if p is not None else -1


def fold(name, arm):
    n = name.replace('Bip01 ', '')
    b = arm.data.bones.get(name)
    while n not in IDX:
        if b is None or b.parent is None:
            return 0
        b = b.parent
        n = b.name.replace('Bip01 ', '')
    return IDX[n]


def grab(o, arm, keep=None):
    m = o.data
    m.calc_loop_triangles()
    W = np.array(o.matrix_world)
    uv = m.uv_layers[0].data
    cn = m.corner_normals
    nv = len(m.vertices)
    co = np.empty(nv * 3)
    m.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]
    gmap = {g.index: fold(g.name, arm) for g in o.vertex_groups}
    J = np.zeros((nv, 4), np.uint8)
    Wt = np.zeros((nv, 4))
    for v in m.vertices:
        d = {}
        for g in v.groups:
            d[gmap[g.group]] = d.get(gmap[g.group], 0) + g.weight
        s = sorted(d.items(), key=lambda t: -t[1])[:4]
        t = sum(w for _, w in s) or 1
        for k, (j, w) in enumerate(s):
            J[v.index, k] = j
            Wt[v.index, k] = w / t
    names = [s.material.name for s in o.material_slots]
    kind = [0 if 'body' in n else 1 if 'head' in n else 2 for n in names]
    N3 = np.linalg.inv(W[:3, :3]).T
    key = {}
    P = []
    N = []
    U = []
    JJ = []
    WW = []
    M = []
    T = []
    for t in m.loop_triangles:
        k = kind[t.material_index]
        tri = []
        for vi, li in zip(t.vertices, t.loops):
            u = uv[li].uv
            n = cn[li].vector
            q = (vi, round(u[0], 5), round(u[1], 5), round(n[0], 2), round(n[1], 2), round(n[2], 2), k)
            i = key.get(q)
            if i is None:
                i = key[q] = len(P)
                P.append(co[vi] @ C.T)
                nn = N3 @ np.array(n)
                nn /= np.linalg.norm(nn) + 1e-9
                N.append(C @ nn)
                U.append((u[0], u[1]))
                JJ.append(J[vi])
                WW.append(Wt[vi])
                M.append(k)
            tri.append(i)
        T.append(tri)
    return dict(
        p=np.array(P, np.float32),
        n=np.array(N, np.float32),
        uv=np.array(U, np.float32),
        j=np.array(JJ, np.uint8),
        w=np.array(WW, np.float32),
        m=np.array(M, np.uint8),
        t=np.array(T, np.uint16),
    )


def load(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=path)
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    me = [o for o in bpy.data.objects if o.type == 'MESH'][0]
    arm.data.pose_position = 'REST'
    bpy.context.view_layer.update()
    return arm, me


def rest(arm):
    A = np.array(arm.matrix_world)
    M = np.zeros((len(BONES), 4, 4))
    for i, b in enumerate(BONES):
        B = A @ np.array(arm.data.bones['Bip01 ' + b].matrix_local)
        X = np.eye(4)
        r = B[:3, :3]
        r = r / np.linalg.norm(r, axis=0)
        X[:3, :3] = C @ r
        X[:3, 3] = C @ B[:3, 3]
        M[i] = X
    return M


if __name__ == '__main__':
    for rel in sys.argv[1:]:
        n = os.path.basename(rel)
        arm, me = load(R + rel + '/Export/' + n + '.fbx')
        M = rest(arm)
        par = np.array([parent_of(arm, b) for b in BONES], np.int16)
        out = dict(rest=M, parent=par)
        L = []
        L.append(grab(me, arm))
        for r in (0.33, 0.095):
            d = me.modifiers.new('d', 'DECIMATE')
            d.ratio = r
            dg = bpy.context.evaluated_depsgraph_get()
            # evaluate without the armature modifier
            am = [x for x in me.modifiers if x.type == 'ARMATURE']
            for x in am:
                x.show_viewport = False
            dg.update()
            ev = me.evaluated_get(dg)
            mm = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
            o2 = bpy.data.objects.new('l', mm)
            bpy.context.scene.collection.objects.link(o2)
            o2.matrix_world = me.matrix_world.copy()
            for g in me.vertex_groups:
                if g.name not in o2.vertex_groups:
                    o2.vertex_groups.new(name=g.name)
            L.append(grab(o2, arm))
            me.modifiers.remove(d)
            bpy.data.objects.remove(o2)
        for i, l in enumerate(L):
            for k, v in l.items():
                out[f'{k}{i}'] = v
        np.savez_compressed(OUT + n + '.npz', **out)
        print(
            n,
            [(len(l['p']), len(l['t'])) for l in L],
            'h',
            round(float(L[0]['p'][:, 1].max()), 3),
            'zfront',
            round(float(M[IDX['L Toe0']][2, 3] - M[IDX['L Foot']][2, 3]), 3),
            'Lx',
            round(float(M[IDX['L Hand']][0, 3]), 2),
            flush=True,
        )
