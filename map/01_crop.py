import csv, math, json, collections
import numpy as np

LON0, LAT0 = 72.8250, 18.9350
KX = 111320 * math.cos(math.radians(LAT0))
KY = 110574
W, S, E, N = 72.786, 18.893, 72.852, 18.972
nodes = {}
for r in csv.DictReader(open('map/mumbai_nodes.csv')):
    la, lo = float(r['latitude']), float(r['longitude'])
    if S <= la <= N and W <= lo <= E:
        nodes[r['id']] = ((lo - LON0) * KX, -(la - LAT0) * KY, float(r['elevation_m'] or 0))
edges = []
for r in csv.DictReader(open('map/mumbai_edges.csv')):
    a, b = r['source'], r['destination']
    if a in nodes and b in nodes:
        edges.append((a, b, float(r['distance_meters']), r['road_type']))
print(len(nodes), len(edges))
c = collections.Counter(e[3] for e in edges)
print(c)
# curvature: compare straight vs real length
bad = []
for a, b, d, t in edges:
    s = math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1])
    if d > s * 1.03 + 3:
        bad.append((d - s, d, s, t, a, b))
bad.sort(reverse=True)
print('curved edges', len(bad), 'of', len(edges))
print([(round(x[0]), round(x[1]), x[3]) for x in bad[:20]])
json.dump({'nodes': nodes, 'edges': edges}, open('map/crop.json', 'w'))
import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(14, 17))
col = {
    'trunk': '#d33',
    'trunk_link': '#d33',
    'primary': '#e80',
    'primary_link': '#e80',
    'secondary': '#cc0',
    'secondary_link': '#cc0',
    'tertiary': '#0a0',
    'tertiary_link': '#0a0',
}
from matplotlib.collections import LineCollection

L = collections.defaultdict(list)
for a, b, d, t in edges:
    L[col.get(t, '#888')].append([(nodes[a][0], -nodes[a][1]), (nodes[b][0], -nodes[b][1])])
for k, v in L.items():
    ax.add_collection(LineCollection(v, colors=k, linewidths=0.7 if k == '#888' else 1.6))
B = [(nodes[e[4]][0], -nodes[e[4]][1], nodes[e[5]][0], -nodes[e[5]][1]) for e in bad]
ax.add_collection(LineCollection([[(p[0], p[1]), (p[2], p[3])] for p in B], colors='#00f', linewidths=1, linestyles=':'))
ax.set_xlim(-4000, 2900)
ax.set_ylim(-4500, 4000)
ax.set_aspect('equal')
ax.grid(alpha=0.3)
ax.set_xticks(range(-4000, 3000, 500))
ax.set_yticks(range(-4500, 4001, 500))
plt.tight_layout()
plt.savefig('map/net.png', dpi=95)
