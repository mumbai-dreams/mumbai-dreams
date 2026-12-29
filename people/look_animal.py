import bpy, sys, glob

for d in ('Cow_Brown_01', 'Dog_GermanShepard_01', 'Goat_Brown_01'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    f = glob.glob(f'assets/microsoft-rocketbox/Assets/Animals/{d}/Export/*.fbx')[0]
    bpy.ops.import_scene.fbx(filepath=f)
    for o in bpy.data.objects:
        if o.type == 'MESH':
            print(
                d,
                o.name,
                'v',
                len(o.data.vertices),
                'p',
                len(o.data.polygons),
                'dim',
                [round(x, 2) for x in o.dimensions],
                'groups',
                len(o.vertex_groups),
                'uv',
                [u.name for u in o.data.uv_layers],
                'mats',
                [m.name for m in o.data.materials],
            )
        elif o.type == 'ARMATURE':
            print(
                d,
                'ARM',
                o.name,
                len(o.data.bones),
                [b.name for b in o.data.bones][:60],
                'actions',
                [(a.name, tuple(a.frame_range)) for a in bpy.data.actions][:4],
                'scale',
                tuple(o.scale),
            )
