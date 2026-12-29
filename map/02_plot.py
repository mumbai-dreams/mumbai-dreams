import sqlite3, math, json, collections
import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection

KX = 111320 * math.cos(math.radians(18.935))
KY = 110574
c = sqlite3.connect('file:assets/osm-mumbai-mmr-map/app/data/mmr_poi.db?mode=ro', uri=True)
P = lambda la, lo: ((lo - 72.825) * KX, (la - 18.935) * KY)
q = "select rowid,cat,name,lat,lon from poi where cat=? and lat between 18.89 and 18.975 and lon between 72.78 and 72.86 order by rowid"
coast = [(r[0],) + P(r[3], r[4]) for r in c.execute(q, ('coastline',))]
segs = []
cur = []
for r in coast:
    if cur and (r[0] != cur[-1][0] + 1 or math.hypot(r[1] - cur[-1][1], r[2] - cur[-1][2]) > 220):
        segs.append(cur)
        cur = []
    cur.append(r)
segs.append(cur)
print('coast segs', [len(s) for s in segs])
json.dump([[(round(p[1], 1), round(p[2], 1)) for p in s] for s in segs], open('map/coast_raw.json', 'w'))
d = json.load(open('map/crop.json'))
N = d['nodes']
fig, ax = plt.subplots(figsize=(18, 18))
ax.add_collection(
    LineCollection(
        [[(N[a][0], -N[a][1]), (N[b][0], -N[b][1])] for a, b, _, t in d['edges'] if 'motorway' not in t], colors='#999', linewidths=0.5
    )
)
for i, s in enumerate(segs):
    ax.plot([p[1] for p in s], [p[2] for p in s], '-', lw=1.6)
    m = s[len(s) // 2]
    ax.text(m[1], m[2], str(i), fontsize=11, color='b')
for cat, co in (('garden', 'g'), ('water_body', 'c')):
    for r in c.execute(q, (cat,)):
        x, y = P(r[3], r[4])
        ax.plot(x, y, co + '.', ms=3)
        if cat == 'garden' and r[2]:
            ax.text(x, y, r[2][:22], fontsize=5, color='g')
ax.set_xlim(-3700, 2300)
ax.set_ylim(-2700, 3400)
ax.set_aspect('equal')
ax.grid(alpha=0.3)
ax.set_xticks(range(-3500, 2300, 500))
ax.set_yticks(range(-2500, 3500, 500))
plt.tight_layout()
plt.savefig('map/coast.png', dpi=85)
