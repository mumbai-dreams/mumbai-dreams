import bpy, sys, os, numpy as np

sys.path.insert(0, 'people')
from bake_mesh import BONES, IDX, C, parent_of

OUT = 'people/anim/'
os.makedirs(OUT, exist_ok=True)


def m2q(R):
    from mathutils import Matrix

    return np.array(Matrix(R.tolist()).to_quaternion())  # w,x,y,z


for path in sys.argv[1:]:
    n = os.path.basename(path).replace('.max.fbx', '')
    if os.path.exists(OUT + n + '.npz'):
        continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=path)
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    act = [a for a in bpy.data.actions if a.name.startswith('Bip01|')][0]
    f0, f1 = [int(round(x)) for x in act.frame_range]
    sc = bpy.context.scene
    [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type == 'MESH']
    par = [parent_of(arm, b) if 'Bip01 ' + b in arm.data.bones else -2 for b in BONES]
    hp = bpy.data.objects.get('MotionExtractionHelper')
    F = f1 - f0 + 1
    Q = np.zeros((F, len(BONES), 4), np.float32)
    P = np.zeros((F, 3), np.float32)
    H = np.zeros((F, 3), np.float32)
    W = np.zeros((F, len(BONES), 3), np.float32)
    for k in range(F):
        sc.frame_set(f0 + k)
        A = np.array(arm.matrix_world)
        Rw = [None] * len(BONES)
        for i, b in enumerate(BONES):
            pb = arm.pose.bones.get('Bip01 ' + b)
            if pb is None:
                Rw[i] = Rw[IDX['Head']] if Rw[IDX['Head']] is not None else np.eye(3)
                Q[k, i] = (1, 0, 0, 0)
                continue
            B = A @ np.array(pb.matrix)
            r = B[:3, :3] / np.linalg.norm(B[:3, :3], axis=0)
            Rw[i] = C @ r
            W[k, i] = C @ B[:3, 3]
        for i in range(len(BONES)):
            p = par[i]
            if p == -2:
                continue
            q = m2q(Rw[i] if p < 0 else Rw[p].T @ Rw[i])
            if k and np.dot(q, Q[k - 1, i]) < 0:
                q = -q
            Q[k, i] = q
        P[k] = W[k, 0]
        if hp is not None:
            H[k] = C @ np.array(hp.matrix_world)[:3, 3]
    np.savez_compressed(
        OUT + n + '.npz',
        q=Q,
        p=P,
        h=H,
        w=W[:, [IDX['L Foot'], IDX['R Foot'], IDX['L Hand'], IDX['R Hand'], IDX['Head'], IDX['L Toe0'], IDX['R Toe0']]],
        par=np.array(par),
    )
    d = P[-1] - P[0]
    print(
        f'{n:32s} F{F:4d} pel {P[0].round(2)} drift {d.round(2)} helper {(H[-1]-H[0]).round(2)} footL y {W[:,IDX["L Foot"],1].min():.2f} face {(Rw[IDX["Pelvis"]]@np.eye(3)).round(1).tolist() if k<2 else ""}',
        flush=True,
    )
