"""find the eyeball triangles of every avatar (weighted to the eye bones) and save a UV mask"""

import sys

sys.path.insert(0, 'people')
from bake_mesh import *
import cv2, glob, json

names = [os.path.basename(f)[:-4] for f in sorted(glob.glob('people/npz/*.npz'))]
for n in names:
    fb = glob.glob(R + f'*/{n}/Export/{n}.fbx')
    if not fb:
        print('no fbx', n)
        continue
    arm, me = load(fb[0])
    g = {x.index: x.name for x in me.vertex_groups}
    E = set(i for i, x in g.items() if 'Eye' in x and 'Blink' not in x and 'brow' not in x.lower())
    m = me.data
    ev = set(v.index for v in m.vertices if sum(k.weight for k in v.groups if k.group in E) > 0.5)
    m.calc_loop_triangles()
    uv = m.uv_layers[0].data
    M = np.zeros((2048, 2048), np.uint8)
    c = 0
    for t in m.loop_triangles:
        if all(v in ev for v in t.vertices):
            P = np.array([[uv[l].uv[0] % 1.0001 * 2048, (1 - uv[l].uv[1] % 1.0001) * 2048] for l in t.loops])
            cv2.fillConvexPoly(M, np.round(P).astype(np.int32), 255)
            c += 1
    cv2.imwrite(f'people/enc/eye_{n}.png', M)
    ys, xs = np.nonzero(M)
    print(n, 'eye tris', c, 'box', (xs.min(), ys.min(), xs.max(), ys.max()) if c else None, [g[i] for i in E][:4])
