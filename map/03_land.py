import json, math
from shapely.geometry import *
from shapely.ops import polygonize, unary_union, linemerge
import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt

KX = 111320 * math.cos(math.radians(18.935))
KY = 110574
segs = [LineString(s) for s in json.load(open('map/coast_raw.json')) if len(s) > 1]
box_ = box(-3650, -2380, 2380, 3080)
# join nearby loose ends
ends = []
for i, s in enumerate(segs):
    ends += [(i, 0, s.coords[0]), (i, 1, s.coords[-1])]
extra = []
used = set()
cand = sorted(
    (math.dist(a[2], b[2]), ia, ib)
    for ia, a in enumerate(ends)
    for ib, b in enumerate(ends)
    if ia < ib and math.dist(a[2], b[2]) < 260 and not (a[0] == b[0] and segs[a[0]].length < 400)
)
for d, ia, ib in cand:
    if ia in used or ib in used:
        continue
    used |= {ia, ib}
    if d > 0:
        extra.append(LineString([ends[ia][2], ends[ib][2]]))
lines = unary_union(segs + extra + [box_.exterior])
faces = [f for f in polygonize(lines) if f.area > 400]
d = json.load(open('map/crop.json'))
N = d['nodes']
pts = [Point(v[0], -v[1]) for v in N.values() if box_.contains(Point(v[0], -v[1]))]
from shapely.strtree import STRtree

t = STRtree(pts)
land = []
for f in faces:
    k = sum(f.contains(pts[i]) for i in t.query(f))
    print(round(f.area), k, [round(c) for c in f.representative_point().coords[0]])
    if k >= 3 or (f.area < 4e5 and k >= 1):
        land.append(f)
L = unary_union(land)
print(L.geom_type, L.area)
json.dump(mapping(L), open('map/land0.json', 'w'))
rail = json.load(open('map/rail.geojson'))
R = []
for f in rail['features']:
    g = f['geometry']
    cs = [g['coordinates']] if g['type'] == 'LineString' else (g['coordinates'] if g['type'] == 'MultiLineString' else [])
    for c in cs:
        q = [((p[0] - 72.825) * KX, (p[1] - 18.935) * KY) for p in c]
        ls = LineString(q) if len(q) > 1 else None
        if ls is not None and ls.intersects(box_):
            R.append((f['properties'], ls))
print('rail lines', len(R))
if R:
    print(list(R[0][0].items())[:12])
json.dump(
    [[[round(a, 1), round(b, 1)] for a, b in l.intersection(box_).coords] for _, l in R if l.intersection(box_).geom_type == 'LineString'],
    open('map/rail_local.json', 'w'),
)
fig, ax = plt.subplots(figsize=(17, 15))
for g in getattr(L, 'geoms', [L]):
    ax.fill(*g.exterior.xy, color='#f3ead8')
    for h in g.interiors:
        ax.fill(*h.xy, color='#9cf')
for a, b, _, c in d['edges']:
    if 'motorway' in c:
        continue
    ax.plot([N[a][0], N[b][0]], [-N[a][1], -N[b][1]], color='#777', lw=0.4)
for _, l in R:
    ax.plot(*l.xy, color='r', lw=1)
ax.set_xlim(-3700, 2400)
ax.set_ylim(-2450, 3150)
ax.set_aspect('equal')
ax.set_xticks(range(-3500, 2400, 500))
ax.set_yticks(range(-2000, 3100, 500))
ax.grid(alpha=0.3)
plt.tight_layout()
plt.savefig('map/land.png', dpi=75)
