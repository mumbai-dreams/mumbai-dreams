"""which parts of a model are heavy: python3 craft/count.py heli body"""

import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ckit import *

m = __import__(sys.argv[1])
bpy.ops.wm.read_factory_settings(use_empty=True)
md = getattr(m, sys.argv[2])()
L = []
for i, (b, mt, sm, nk) in enumerate(md.parts + md.glass):
    if not b.verts:
        continue
    P = np.array([v.co for v in b.verts])
    L.append(
        (
            sum(len(f.verts) - 2 for f in b.faces),
            i,
            [round(float(x), 2) for x in P.mean(0)],
            [round(float(x), 2) for x in np.ptp(P, axis=0)],
        )
    )
L.sort(reverse=True)
print('total', sum(l[0] for l in L), 'parts', len(L))
[print(*l) for l in L[: int(sys.argv[3]) if len(sys.argv) > 3 else 46]]
