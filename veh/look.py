"""quick Cycles preview of a modelled vehicle"""

import sys, pickle

sys.path.insert(0, 'veh')
import bpy, numpy as np, math
from mathutils import Vector as V


def load(n):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    d = pickle.load(open(f'veh/{n}.pkl', 'rb'))
    sc = bpy.context.scene

    def mk(p, nn, name):
        me = bpy.data.meshes.new(name)
        q = np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1)
        k = len(p)
        me.vertices.add(k)
        me.vertices.foreach_set('co', q.reshape(-1))
        me.loops.add(k)
        me.loops.foreach_set('vertex_index', np.arange(k))
        me.polygons.add(k // 3)
        me.polygons.foreach_set('loop_start', np.arange(0, k, 3))
        me.update()
        me.validate()
        N = np.stack([nn[:, 0], -nn[:, 2], nn[:, 1]], 1)
        me.normals_split_custom_set([tuple(x) for x in N])
        o = bpy.data.objects.new(name, me)
        sc.collection.objects.link(o)
        return o

    o = mk(d['p'], d['n'], 'body')
    me = o.data
    c = me.color_attributes.new('C', 'FLOAT_COLOR', 'CORNER')
    paint = np.array(PAINTC)
    col = d['c'].copy()
    w = d['s'][:, 3] > 0.95
    col[w] *= paint
    lin = np.where(col <= 0.04045, col / 12.92, ((col + 0.055) / 1.055) ** 2.4)
    c.data.foreach_set(
        'color', np.concatenate([lin * (d['a'][:, None] * 0.6 + 0.4), np.ones((len(col), 1))], 1).astype(np.float32).reshape(-1)
    )
    s = me.color_attributes.new('S', 'FLOAT_COLOR', 'CORNER')
    s.data.foreach_set(
        'color',
        np.concatenate([d['s'][:, 1:2], d['s'][:, 2:3], (d['s'][:, 0:1] > 0) * 1.0, np.ones((len(col), 1))], 1)
        .astype(np.float32)
        .reshape(-1),
    )
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    a = t.nodes.new('ShaderNodeVertexColor')
    a.layer_name = 'C'
    e = t.nodes.new('ShaderNodeVertexColor')
    e.layer_name = 'S'
    x = t.nodes.new('ShaderNodeSeparateColor')
    t.links.new(a.outputs[0], b.inputs['Base Color'])
    t.links.new(e.outputs[0], x.inputs[0])
    t.links.new(x.outputs[0], b.inputs['Roughness'])
    t.links.new(x.outputs[1], b.inputs['Metallic'])
    t.links.new(a.outputs[0], b.inputs['Emission Color'])
    mu = t.nodes.new('ShaderNodeMath')
    mu.operation = 'MULTIPLY'
    mu.inputs[1].default_value = 0.35
    t.links.new(x.outputs[2], mu.inputs[0])
    t.links.new(mu.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Coat Weight'].default_value = 0.6
    b.inputs['Coat Roughness'].default_value = 0.03
    me.materials.append(m)
    if len(d['gp']):
        g = mk(d['gp'], d['gn'], 'glass')
        mg = bpy.data.materials.new('g')
        mg.use_nodes = True
        tt = mg.node_tree
        bb = tt.nodes['Principled BSDF']
        bb.inputs['Base Color'].default_value = (0.02, 0.03, 0.03, 1)
        bb.inputs['Roughness'].default_value = 0.02
        bb.inputs['Alpha'].default_value = 0.38
        g.data.materials.append(mg)
    return d


def scene(res=(900, 560), spp=24):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = spp
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.view_settings.view_transform = 'AgX'
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    n = w.node_tree
    g = n.nodes.new('ShaderNodeTexGradient')
    mp = n.nodes.new('ShaderNodeMapping')
    tc = n.nodes.new('ShaderNodeTexCoord')
    r = n.nodes.new('ShaderNodeValToRGB')
    mp.inputs['Rotation'].default_value = (0, math.radians(90), 0)
    n.links.new(tc.outputs['Generated'], mp.inputs[0])
    n.links.new(mp.outputs[0], g.inputs[0])
    n.links.new(g.outputs[0], r.inputs[0])
    r.color_ramp.elements[0].color = (0.9, 0.95, 1, 1)
    r.color_ramp.elements[1].color = (0.05, 0.05, 0.06, 1)
    r.color_ramp.elements[1].position = 0.62
    n.links.new(r.outputs[0], n.nodes['Background'].inputs[0])
    n.nodes['Background'].inputs[1].default_value = 0.9
    bpy.ops.mesh.primitive_plane_add(size=40)
    m = bpy.data.materials.new('f')
    m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.12, 0.12, 0.13, 1)
    m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.35
    bpy.context.object.data.materials.append(m)
    l = bpy.data.lights.new('k', 'AREA')
    l.energy = 700
    l.size = 5
    o = bpy.data.objects.new('k', l)
    o.location = (4, -4, 6)
    o.rotation_euler = (V((0, 0, 0.6)) - V((4, -4, 6))).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(o)


def cam(p, t, f=50):
    sc = bpy.context.scene
    c = bpy.data.cameras.new('c')
    c.lens = f
    o = bpy.data.objects.new('c', c)
    a = V((p[0], -p[2], p[1]))
    b = V((t[0], -t[2], t[1]))
    o.location = a
    o.rotation_euler = (b - a).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(o)
    sc.camera = o


PAINTC = (0.55, 0.08, 0.07)


def wheels(tr, wb, wr, w=0.16):
    for z in wb:
        for s in (1, -1):
            bpy.ops.mesh.primitive_cylinder_add(radius=wr, depth=w, vertices=36, location=(s * tr, -z, wr), rotation=(0, math.pi / 2, 0))
            m = bpy.data.materials.get('ty') or bpy.data.materials.new('ty')
            m.use_nodes = True
            m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.02, 0.02, 0.02, 1)
            bpy.context.object.data.materials.append(m)


VIEWS = {
    'af': ((1.9, 1.15, 2.9), (0, 0.80, 0.15)),
    'ar': ((-2.1, 1.4, -2.9), (0, 0.80, -0.1)),
    'as': ((3.6, 0.95, 0.2), (0, 0.80, -0.05)),
    'bf': ((6.8, 3.0, 11.0), (0, 2.05, 1.0)),
    'br': ((6.8, 3.2, -11.0), (0, 2.1, -1.0)),
    'tf': ((2.9, 1.6, 4.3), (0, 0.85, 0.15)),
    'tr': ((-2.9, 1.9, -4.6), (0, 0.85, -0.2)),
    'mf': ((1.35, 1.10, 1.75), (0, 0.62, 0.05)),
    'mr': ((-1.35, 1.05, -1.75), (0, 0.62, -0.1)),
    'f': ((2.9, 1.55, 4.0), (0, 0.62, 0.15)),
    'r': ((-3.0, 1.7, -4.1), (0, 0.62, -0.1)),
    's': ((5.4, 1.15, 0), (0, 0.70, 0)),
    'd': ((1.55, 1.35, 1.9), (-0.05, 0.78, 0.45)),
    'l': ((1.0, 0.95, 3.3), (0.35, 0.55, 1.7)),
    'i': ((0, 1.18, -1.3), (0, 0.95, 1)),
}
if __name__ == '__main__':
    n = sys.argv[1]
    dims = {
        'taxi': (0.64, (1.18, -1.16), 0.295),
        'auto': (0.57, (1.0, -0.86), 0.205),
        'bus': (1.04, (2.75, -2.75), 0.5),
        'hatch': (0.70, (1.16, -1.20), 0.29),
        'sedan': (0.74, (1.34, -1.28), 0.30),
        'suv': (0.80, (1.36, -1.36), 0.36),
        'police': (0.78, (1.32, -1.34), 0.37),
        'tempo': (0.66, (1.28, -1.45), 0.30),
        'bike': (0, (0.68, -0.62), 0.30),
    }[n]
    import os

    vs = (sys.argv[2] if len(sys.argv) > 2 else 'f,r,s,d').split(',')
    K = float(os.environ.get('K', '1'))
    load(n)
    scene((int(os.environ.get('W', '800')), int(os.environ.get('HH', '500'))), int(os.environ.get('SPP', '20')))
    if n not in ('auto', 'bike'):
        wheels(*dims)
    for v in vs:
        p, t = VIEWS[v]
        p = tuple(a * K for a in p)
        t = tuple(a * K for a in t)
        cam(p, t, 50 if v != 'i' else 24)
        bpy.context.scene.render.filepath = f'shots/v_{n}_{v}.png'
        bpy.ops.render.render(write_still=True)
