import json, math, collections, random
import numpy as np
from shapely.geometry import *
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely import prepared, set_precision
import networkx as nx

random.seed(7)
d = json.load(open('map/crop.json'))
N = {k: (v[0], -v[1]) for k, v in d['nodes'].items()}
L = shape(json.load(open('map/land0.json')))
L = max(getattr(L, 'geoms', [L]), key=lambda g: g.area)


def keep_node(p):
    x, n = p
    if n > (2640 if x > -1350 else 2720):
        return False
    if n < -2330 or x > 1860 or x < -3600:
        return False
    if x > 1665 and n > 420:
        return False
    return True


D = {}  # directed
for a, b, ln, t in d['edges']:
    if 'motorway' in t:
        continue
    if not (keep_node(N[a]) and keep_node(N[b])):
        continue
    D[(a, b)] = (ln, t)
Lb = L.buffer(3)
und = {}
for (a, b), (ln, t) in D.items():
    k = (a, b) if a < b else (b, a)
    if k in und:
        continue
    s = LineString([N[a], N[b]])
    if s.length < 0.5:
        continue
    if s.difference(Lb).length > 0.12 * s.length + 2:
        continue
    if ln > 1.9 * s.length and s.length < 60:
        continue
    two = ((a, b) in D) and ((b, a) in D)
    und[k] = dict(two=two, t=t, len=ln, d=(a, b))
G = nx.Graph()
G.add_edges_from(und.keys())
cc = max(nx.connected_components(G), key=len)
und = {k: v for k, v in und.items() if k[0] in cc}
# drop short dead-end residential stubs (<26 m) repeatedly -> cleaner blocks
for it in range(3):
    deg = collections.Counter(n for k in und for n in k)
    rm = [
        k
        for k, v in und.items()
        if (deg[k[0]] == 1 or deg[k[1]] == 1) and v['t'] in ('residential', 'living_street') and math.dist(N[k[0]], N[k[1]]) < 34
    ]
    for k in rm:
        del und[k]
# keep directed strongly connected part usable by traffic
print('nodes', len({n for k in und for n in k}), 'edges', len(und))
json.dump(
    {'N': {n: N[n] for k in und for n in k}, 'E': [[a, b, v['two'], v['t'], list(v['d'])] for (a, b), v in und.items()]},
    open('map/net.json', 'w'),
)
# ---- hermite smoothing
adj = collections.defaultdict(list)
for a, b in und:
    adj[a].append(b)
    adj[b].append(a)
cls = {
    'trunk': 'primary',
    'trunk_link': 'link',
    'primary_link': 'link',
    'secondary_link': 'link',
    'tertiary_link': 'link',
    'unclassified': 'residential',
}
C = lambda t: cls.get(t, t)


def tang(a, b):
    "unit tangent at a for edge a->b, using best straight continuation behind a"
    pa, pb = np.array(N[a]), np.array(N[b])
    u = (pb - pa) / np.linalg.norm(pb - pa)
    best = None
    bd = 0.84
    for c in adj[a]:
        if c == b:
            continue
        w = pa - np.array(N[c])
        l = np.linalg.norm(w)
        if l < 1:
            continue
        w /= l
        dt = float(w @ u)
        same = C(und[(a, c) if a < c else (c, a)]['t']) == C(und[(a, b) if a < b else (b, a)]['t'])
        if dt + (0.03 if same else 0) > bd:
            bd = dt + (0.03 if same else 0)
            best = w
    if best is None:
        return u
    t = u + best
    return t / np.linalg.norm(t)


def curve(a, b):
    pa, pb = np.array(N[a]), np.array(N[b])
    l = np.linalg.norm(pb - pa)
    t0 = tang(a, b)
    t1 = -tang(b, a)
    if l < 14 or (t0 @ ((pb - pa) / l) > 0.9995 and t1 @ ((pb - pa) / l) > 0.9995):
        return [tuple(pa), tuple(pb)]
    n = max(2, int(l / 11))
    out = []
    for i in range(n + 1):
        s = i / n
        h00 = 2 * s**3 - 3 * s * s + 1
        h10 = s**3 - 2 * s * s + s
        h01 = -2 * s**3 + 3 * s * s
        h11 = s**3 - s * s
        out.append(tuple(h00 * pa + h10 * l * t0 + h01 * pb + h11 * l * t1))
    return out


CV = {k: curve(*k) for k in und}
HW = {
    ('primary', 0): 6.4,
    ('primary', 1): 7.6,
    ('secondary', 0): 5.4,
    ('secondary', 1): 6.6,
    ('tertiary', 0): 4.6,
    ('tertiary', 1): 5.6,
    ('residential', 0): 3.5,
    ('residential', 1): 3.9,
    ('living_street', 0): 2.9,
    ('living_street', 1): 3.1,
    ('link', 0): 3.6,
    ('link', 1): 4.2,
}


def hw(v):
    return HW[(C(v['t']), 1 if v['two'] else 0)]


roads = []
for k, v in und.items():
    roads.append(LineString(CV[k]).buffer(hw(v), quad_segs=5, cap_style='round', join_style='round'))
R = unary_union(roads)
# ---- Marine drive promenade / tetrapods : strip between road and sea along Back Bay
json.dump(mapping(R), open('map/roads_union.json', 'w'))
B = L.difference(R)
B = B.buffer(-1.0, join_style='mitre').buffer(1.0, join_style='round', quad_segs=3)  # remove slivers
B = B.buffer(3.2, join_style='mitre', mitre_limit=2).intersection(L.difference(R)) if False else B
blocks = []
for g in getattr(B, 'geoms', [B]):
    if g.area < 14:
        continue
    # round convex corners
    r = 3.6 if g.area > 900 else 1.2
    q = g.buffer(-r, join_style='mitre').buffer(r, join_style='round', quad_segs=3)
    for h in getattr(q, 'geoms', [q]):
        if h.is_empty or h.area < 12:
            continue
        h = h.simplify(0.28)
        blocks.append(h)
print(
    'blocks',
    len(blocks),
    'verts',
    sum(len(b.exterior.coords) + sum(len(i.coords) for i in b.interiors) for b in blocks),
    'area',
    sum(b.area for b in blocks) / 1e6,
    'land',
    L.area / 1e6,
)
A = sorted([b.area for b in blocks])
print('areas', [round(x) for x in A[:: max(1, len(A) // 20)]])
json.dump([mapping(b) for b in blocks], open('map/blocks0.json', 'w'))
json.dump(
    [
        [a, b, und[(a, b)]['two'], C(und[(a, b)]['t']), und[(a, b)]['d'][0] == a, [[round(x, 2), round(y, 2)] for x, y in CV[(a, b)]]]
        for (a, b) in und
    ],
    open('map/curves.json', 'w'),
)
import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(20, 20))
for ax, (x0, x1, y0, y1) in zip(
    axs.flat, [(-3600, 1900, -2400, 3100), (-420, 420, -700, 140), (560, 1240, -120, 560), (620, 1120, -1620, -1120)]
):
    ax.set_facecolor('#bcd')
    ax.fill(*L.exterior.xy, color='#556')
    for i, b in enumerate(blocks):
        ax.fill(*b.exterior.xy, color=plt.cm.tab20(i % 20), lw=0)
        for h in b.interiors:
            ax.fill(*h.xy, color='#556')
        c = b.representative_point()
        if x1 - x0 < 2000 and x0 < c.x < x1 and y0 < c.y < y1:
            ax.text(c.x, c.y, str(i), fontsize=6)
    ax.set_xlim(x0, x1)
    ax.set_ylim(y0, y1)
    ax.set_aspect('equal')
plt.tight_layout()
plt.savefig('map/blocks.png', dpi=62)
