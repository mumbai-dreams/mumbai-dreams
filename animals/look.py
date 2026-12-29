import sys

sys.path.insert(0, 'animals')
from gait import *
import anim


def shot(frames, tex, path, cols=4, W=360, H=260, sc=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 8
    s.cycles.use_denoising = True
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.75, 0.8, 0.9, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.8
    l = bpy.data.lights.new('s', 'SUN')
    l.energy = 3
    o = bpy.data.objects.new('s', l)
    o.rotation_euler = (0.7, 0.3, 0.4)
    s.collection.objects.link(o)
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    t = m.node_tree
    i = t.nodes.new('ShaderNodeTexImage')
    i.image = bpy.data.images.load(tex)
    t.links.new(i.outputs[0], t.nodes['Principled BSDF'].inputs['Base Color'])
    t.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.8
    n = len(frames)
    rows = -(-n // cols)
    for k, (P, D) in enumerate(frames):
        P = P[D['src']]
        me = bpy.data.meshes.new('a')
        q = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)
        me.from_pydata(q.tolist(), [], D['t'].tolist())
        uv = me.uv_layers.new()
        idx = np.array([v for f in D['t'] for v in f])
        uv.data.foreach_set('uv', D['uv'][idx].reshape(-1))
        me.materials.append(m)
        [setattr(p, 'use_smooth', True) for p in me.polygons]
        o = bpy.data.objects.new('a', me)
        o.rotation_euler = (0, 0, math.radians(58))
        o.location = ((k % cols) * 3.1 * sc, (k // cols) * 3.4 * sc, 0)
        s.collection.objects.link(o)
    bpy.ops.mesh.primitive_plane_add(size=80)
    c = bpy.data.cameras.new('c')
    c.type = 'ORTHO'
    c.ortho_scale = 3.1 * sc * cols
    co = bpy.data.objects.new('c', c)
    co.location = ((cols - 1) * 1.55 * sc, -22, 9 * sc + (rows - 1) * 0.5)
    d = __import__('mathutils').Vector(((cols - 1) * 1.55 * sc, (rows - 1) * 1.7 * sc, 0.55 * sc)) - co.location
    co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    s.collection.objects.link(co)
    s.camera = co
    s.render.resolution_x = W * cols
    s.render.resolution_y = int(W * cols * (0.36 * rows + 0.12) / cols * 1.0 * 4 / 4) if 0 else H * rows + 40
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    for k in sys.argv[1:]:
        A = anim.ANIM[k]
        D = load(A['d'], k)
        F = []
        for name, us in (('walk', (0, 0.25, 0.5, 0.75)), ('idle', (0.1, 0.6)), ('lie', (0.1, 0.6))):
            for u in us:
                r, rt = A[name](D, u)
                P, _ = pose(D, r, rt)
                print(k, name, u, 'min y', P[:, 1].min().round(3))
                F.append((P, D))
        shot(F, glob.glob(R + A['d'] + '/Textures/*color.tga')[0], f'shots/an_{k}.png', sc=A['sc'])
