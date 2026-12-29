import bpy, sys, os

p = sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=p)
for o in bpy.data.objects:
    if o.type == 'MESH':
        m = o.data
        print(
            'MESH',
            o.name,
            len(m.vertices),
            'v',
            len(m.polygons),
            'f',
            [s.material.name if s.material else None for s in o.material_slots],
            'uv',
            [u.name for u in m.uv_layers],
            'vg',
            len(o.vertex_groups),
            'dim',
            [round(x, 2) for x in o.dimensions],
            'scale',
            [round(x, 3) for x in o.scale],
        )
        for mi, s in enumerate(o.material_slots):
            print('   mat', s.material.name, sum(1 for f in m.polygons if f.material_index == mi))
    elif o.type == 'ARMATURE':
        print('ARM', o.name, len(o.data.bones), [round(x, 3) for x in o.scale], [round(x, 2) for x in o.rotation_euler])
        print(' '.join(b.name + '<' + (b.parent.name if b.parent else '-') for b in o.data.bones))
    else:
        print(o.type, o.name)
for a in bpy.data.actions:
    print('ACTION', a.name, [round(x) for x in a.frame_range])
print('fps', bpy.context.scene.render.fps)
