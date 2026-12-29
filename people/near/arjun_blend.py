"""Arjun in Blender, for posters: from arjun_blend import arjun; O = arjun()      (bpy 4.2 or newer)
Gives { 'rig': armature, 'mesh': {name: object}, 'hair': {name: object} }. One unit = one metre, he looks along -Y, his left is +X, Z is up, his soles stand on z = 0.
He stands as he was built, arms half lifted; pose him with the bones of the armature (names of the Rocketbox skeleton: Pelvis, Spine2, Head, L UpperArm ... and 28 in the face: MJaw, LMouthCorner, LEyeBlinkTop ...).
hairs = how many hairs for each strand of the game (the game has 10,500 broad strands on the head: 9 gives a head of 95,000)"""

import os
import numpy as np
import bpy
from mathutils import Matrix

OUT = os.path.dirname(os.path.abspath(__file__)) + '/out/'
PAR = [
    -1,
    0,
    1,
    2,
    3,
    4,
    5,
    5,
    5,
    8,
    8,
    8,
    8,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    4,
    34,
    35,
    36,
    37,
    38,
    39,
    37,
    41,
    42,
    37,
    44,
    45,
    37,
    47,
    48,
    37,
    50,
    51,
    4,
    53,
    54,
    55,
    56,
    57,
    58,
    56,
    60,
    61,
    56,
    63,
    64,
    56,
    66,
    67,
    56,
    69,
    70,
    1,
    72,
    73,
    74,
    1,
    76,
    77,
    78,
]
B = lambda P: np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1)  # x left, y up, z ahead -> Blender


def picture(f, data=False):
    i = bpy.data.images.load(OUT + f, check_existing=True)
    i.colorspace_settings.name = 'Non-Color' if data else 'sRGB'
    return i


def material(name, col=None, nor=None, tint=(1, 1, 1), rough=0.5, metal=0.0, sss=0.0, sheen=0.0, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    N = t.nodes
    L = t.links
    p = N['Principled BSDF']
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Base Color'].default_value = (*tint, 1)
    if sss:
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.18)
        p.inputs['Subsurface Scale'].default_value = 0.006
    if sheen:
        p.inputs['Sheen Weight'].default_value = sheen
    if col:
        c = N.new('ShaderNodeTexImage')
        c.image = picture(col)
        L.new(c.outputs['Color'], p.inputs['Base Color'])
    if (
        nor
    ):  # red and green are the slope (green = up), blue is not height but how hollow the place is: so the third number is worked out here
        c = N.new('ShaderNodeTexImage')
        c.image = picture(nor, True)
        s = N.new('ShaderNodeSeparateColor')
        L.new(c.outputs['Color'], s.inputs[0])
        mt = lambda op, *a: (
            lambda q: (
                [L.new(v, q.inputs[i]) if hasattr(v, 'links') else setattr(q.inputs[i], 'default_value', v) for i, v in enumerate(a)],
                setattr(q, 'operation', op),
                q.outputs[0],
            )[2]
        )(N.new('ShaderNodeMath'))
        x = mt('SUBTRACT', mt('MULTIPLY', s.outputs[0], 2.0), 1.0)
        y = mt('SUBTRACT', mt('MULTIPLY', s.outputs[1], 2.0), 1.0)
        z = mt('SQRT', mt('MAXIMUM', mt('SUBTRACT', 1.0, mt('ADD', mt('MULTIPLY', x, x), mt('MULTIPLY', y, y))), 0.01))
        z = mt('ADD', mt('MULTIPLY', z, 0.5), 0.5)
        k = N.new('ShaderNodeCombineColor')
        L.new(s.outputs[0], k.inputs[0])
        L.new(s.outputs[1], k.inputs[1])
        L.new(z, k.inputs[2])
        n = N.new('ShaderNodeNormalMap')
        n.inputs['Strength'].default_value = strength
        L.new(k.outputs[0], n.inputs['Color'])
        L.new(n.outputs[0], p.inputs['Normal'])
    return m


def mesh(name, P, T, uv, N, mat, W=None, names=None, rig=None, one=None):
    P = B(np.asarray(P, float))
    T = np.asarray(T)
    d = bpy.data.meshes.new(name)
    d.vertices.add(len(P))
    d.vertices.foreach_set('co', P.astype(np.float32).reshape(-1))
    d.loops.add(T.size)
    d.loops.foreach_set('vertex_index', T.reshape(-1).astype(np.int32))
    d.polygons.add(len(T))
    d.polygons.foreach_set('loop_start', np.arange(0, T.size, 3, dtype=np.int32))
    d.update(calc_edges=True)
    d.polygons.foreach_set('use_smooth', np.ones(len(T), bool))
    if uv is not None:
        u = np.asarray(uv, float)[T.reshape(-1)].copy()
        u[:, 1] = 1 - u[:, 1]
        d.uv_layers.new(name='uv').data.foreach_set('uv', u.astype(np.float32).reshape(-1))
    d.validate()
    d.normals_split_custom_set_from_vertices(B(np.asarray(N, float)).tolist())
    d.materials.append(mat)
    o = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(o)
    if rig:
        for b in range(len(names)):
            if W is None and names[b] != one:
                continue
            w = np.ones(len(P)) if W is None else W[:, b]
            i = np.nonzero(w > 0.002)[0]
            if len(i):
                g = o.vertex_groups.new(name=names[b])
                for v in np.unique(np.round(w[i], 2)):
                    q = i[np.round(w[i], 2) == v]
                    g.add(q.tolist(), float(max(v, 0.01)), 'REPLACE')
        o.parent = rig
        a = o.modifiers.new('rig', 'ARMATURE')
        a.object = rig
    return o


def hair(name, P, w, mat, rig, tip=0.1, hairs=9, r=0.000036, seed=5):
    g = np.random.default_rng(seed)
    n, k, _ = P.shape
    t = np.linspace(0, 1, k)[None, :, None]
    D = np.diff(P, axis=1, append=P[:, -1:] * 2 - P[:, -2:-1])
    D /= np.linalg.norm(D, axis=2, keepdims=True) + 1e-9
    C = P[:, k // 2] - np.array([0, 1.70, 0.0])
    s = np.cross(D, C[:, None])
    s /= np.linalg.norm(s, axis=2, keepdims=True) + 1e-9
    u = np.cross(s, D)
    Q = []
    for _ in range(hairs):
        a = g.normal(0, 0.42, (n, 1, 1)) * w[:, None, None]
        b = g.normal(0, 0.42, (n, 1, 1)) * w[:, None, None]
        f = 0.55 + 0.8 * t
        wob = np.sin(t * g.uniform(3, 9, (n, 1, 1)) + g.uniform(0, 6.3, (n, 1, 1))) * w[:, None, None] * 0.5 * t
        cut = 1 - g.uniform(0, 0.10, (n, 1, 1))
        q = P + s * (a * f + wob) + u * b * f
        i = np.clip(t * cut, 0, 1) * (k - 1)
        i0 = np.minimum(np.floor(i).astype(int), k - 2)
        fr = i - i0
        i0 = np.broadcast_to(i0, (n, k, 1))
        Q.append(np.take_along_axis(q, i0, 1) * (1 - fr) + np.take_along_axis(q, i0 + 1, 1) * fr)
    Q = B(np.concatenate(Q))
    m = len(Q)
    c = bpy.data.hair_curves.new(name)
    c.add_curves([k] * m)
    c.attributes['position'].data.foreach_set('vector', Q.astype(np.float32).reshape(-1))
    rad = np.broadcast_to(r * (1 - (1 - tip) * np.linspace(0, 1, k) ** 3), (m, k))
    (c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT')).data.foreach_set(
        'value', rad.astype(np.float32).reshape(-1)
    )
    c.materials.append(mat)
    o = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(o)
    if rig:
        h = o.constraints.new('CHILD_OF')
        h.target = rig
        h.subtarget = 'Head'
        h.inverse_matrix = (rig.matrix_world @ rig.data.bones['Head'].matrix_local).inverted()
    return o


def hairmat(name, col, rough=0.28):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    h = t.nodes.new('ShaderNodeBsdfHairPrincipled')
    o = t.nodes.new('ShaderNodeOutputMaterial')
    h.parametrization = 'COLOR'
    h.inputs['Color'].default_value = (*col, 1)
    h.inputs['Roughness'].default_value = rough
    h.inputs['Radial Roughness'].default_value = 0.35
    h.inputs['Random Roughness'].default_value = 0.3
    t.links.new(h.outputs[0], o.inputs[0])
    return m


def arjun(hairs=9, rig=True, shirt=True):
    H = np.load(OUT + 'head.npz')
    D = np.load(OUT + 'body.npz')
    S = np.load(OUT + 'hair.npz')
    names = [str(n) for n in D['names']]
    R = None
    if rig:
        a = bpy.data.armatures.new('Arjun')
        R = bpy.data.objects.new('Arjun', a)
        bpy.context.scene.collection.objects.link(R)
        bpy.context.view_layer.objects.active = R
        bpy.ops.object.mode_set(mode='EDIT')
        X = np.array([[1, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, 0], [0, 0, 0, 1.0]])
        E = []
        for i, n in enumerate(names):
            e = a.edit_bones.new(n)
            e.head = (0, 0, 0)
            e.tail = (0, 0.04 if i > 5 and i < 34 else 0.10, 0)
            M = X @ D['rest'][i]
            M[:3, :3] /= np.linalg.norm(M[:3, :3], axis=0)
            e.matrix = Matrix(M.tolist())
            E.append(e)
            if PAR[i] >= 0:
                e.parent = E[PAR[i]]
        bpy.ops.object.mode_set(mode='OBJECT')
    ms = material('Arjun skin head', 'hero_head_c.png', 'hero_head_n.png', rough=0.46, sss=0.25, strength=0.9)
    mb = material('Arjun skin body', 'hero_body_c.png', 'hero_body_n.png', rough=0.50, sss=0.2)
    cl = material('Arjun jeans boots', 'hero_body_c.png', 'hero_body_n.png', rough=0.80, sheen=0.1)
    pr = material('Arjun shirt', 'hero_print.png', rough=0.74, sheen=0.25)
    O = {}
    if hasattr(pr, 'node_tree'):  # the print repeats
        for n in pr.node_tree.nodes:
            if n.type == 'TEX_IMAGE':
                n.extension = 'REPEAT'
    v = material('Arjun vest', tint=(0.60, 0.565, 0.49), rough=0.88, sheen=0.3)
    gold = material('Arjun gold', tint=(1.0, 0.71, 0.29), rough=0.24, metal=1.0)
    steel = material('Arjun steel', tint=(0.62, 0.61, 0.60), rough=0.20, metal=1.0)
    rag = material('Arjun rag', tint=(0.34, 0.28, 0.22), rough=0.9)
    but = material('Arjun buttons', tint=(0.55, 0.50, 0.42), rough=0.34)
    wv = H['wv']
    O['head'] = mesh('Arjun head', H['P'][wv], H['wt'], H['wuv'], H['N'][wv], ms, H['W'][wv], names, R)
    for k, m, one in (
        ('trunk', mb, 0),
        ('vest', v, 0),
        ('hems', v, 0),
        ('legs', cl, 0),
        ('boots', cl, 0),
        ('shirt', pr, 0),
        ('trim', pr, 0),
        ('buttons', but, 0),
        ('chain', gold, 'Spine2'),
        ('kada', steel, 'R Forearm'),
        ('rag', rag, 'R Thigh'),
    ):
        if k in ('shirt', 'trim', 'buttons') and not shirt:
            continue
        O[k] = mesh(
            'Arjun ' + k,
            D[k + '.P'],
            D[k + '.T'],
            D[k + '.uv'],
            D[k + '.N'],
            m,
            D[k + '.W'] if k + '.W' in D.files else None,
            names,
            R,
            one or None,
        )
    em = bpy.data.materials.new('Arjun eye')
    em.use_nodes = True
    t = em.node_tree
    p = t.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = 0.06
    p.inputs['Coat Weight'].default_value = 1.0
    g = t.nodes.new('ShaderNodeTexCoord')
    s = t.nodes.new('ShaderNodeSeparateXYZ')
    t.links.new(g.outputs['Object'], s.inputs[0])
    q = t.nodes.new('ShaderNodeMath')
    q.operation = 'MULTIPLY_ADD'
    t.links.new(s.outputs[1], q.inputs[0])
    q.inputs[1].default_value = -1
    q.inputs[2].default_value = 0
    r = t.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = 0.0
    w = t.nodes.new('ShaderNodeMath')
    w.operation = 'ARCCOSINE'
    d = t.nodes.new('ShaderNodeMath')
    d.operation = 'DIVIDE'
    d.inputs[1].default_value = 0.018
    t.links.new(q.outputs[0], d.inputs[0])
    t.links.new(d.outputs[0], w.inputs[0])
    t.links.new(w.outputs[0], r.inputs[0])
    e = r.color_ramp.elements
    e[0].color = (0.002, 0.002, 0.002, 1)
    e[1].position = 0.125
    e[1].color = (0.075, 0.032, 0.013, 1)  # by the angle from the pupil: pupil, iris, dark rim, white
    for ps, c in (
        (0.110, (0.002, 0.002, 0.002, 1)),
        (0.255, (0.055, 0.022, 0.009, 1)),
        (0.315, (0.012, 0.008, 0.006, 1)),
        (0.36, (0.50, 0.45, 0.40, 1)),
        (0.9, (0.42, 0.30, 0.25, 1)),
    ):
        x = e.new(ps)
        x.color = c
    t.links.new(r.outputs[0], p.inputs['Base Color'])
    for sd, n in ((1, 'LEye'), (-1, 'REye')):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=0.018, location=(0.032 * sd, -0.0941, 1.6861))
        o = bpy.context.active_object
        o.name = 'Arjun ' + n
        o.data.materials.append(em)
        o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool))
        O[n] = o
        if R:
            c = o.constraints.new('CHILD_OF')
            c.target = R
            c.subtarget = n
            c.inverse_matrix = (R.matrix_world @ R.data.bones[n].matrix_local).inverted()
    hm = hairmat('Arjun hair', (0.0105, 0.0080, 0.0065))
    bm = hairmat('Arjun beard', (0.014, 0.0095, 0.0072), 0.34)
    G = {}
    for k, n, m in (('hair', hairs, hm), ('front', 3, hm), ('beard', max(1, hairs // 5), bm), ('brows', 1, bm), ('lashes', 1, hm)):
        G[k] = hair(
            'Arjun ' + k,
            S[k + '.P'],
            S[k + '.w'] if k in ('hair', 'front') else S[k + '.w'] * 0.9,
            m,
            R,
            float(S[k + '.tip']),
            n,
            0.000036 if k in ('hair', 'front') else 0.000045,
        )
    return dict(rig=R, mesh=O, hair=G)


if __name__ == '__main__':
    import sys

    bpy.ops.wm.read_factory_settings(use_empty=True)
    A = arjun()
    print({k: len(v.data.polygons) for k, v in A['mesh'].items()}, {k: len(v.data.curves) for k, v in A['hair'].items()})
    if len(sys.argv) > 1:
        bpy.ops.wm.save_as_mainfile(filepath=sys.argv[1])
