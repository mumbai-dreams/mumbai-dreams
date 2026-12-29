import json, math, random, collections, sqlite3
import numpy as np
from shapely.geometry import *
from shapely.ops import unary_union, nearest_points
from shapely.strtree import STRtree
from shapely import affinity
from shapely.prepared import prep

rnd = random.Random(11)
L = shape(json.load(open('map/land0.json')))
L = max(getattr(L, 'geoms', [L]), key=lambda g: g.area)
curves = json.load(open('map/curves.json'))
Rall = shape(json.load(open('map/roads_union.json')))
# ---------------- names
KX = 111320 * math.cos(math.radians(18.935))
KY = 110574
c = sqlite3.connect('file:assets/osm-mumbai-mmr-map/app/data/mmr_poi.db?mode=ro', uri=True)
mr = [
    (r[0], (r[2] - 72.825) * KX, (r[1] - 18.935) * KY)
    for r in c.execute(
        "select name,lat,lon from poi where cat='main_road' and lat between 18.905 and 18.965 and lon between 72.785 and 72.853"
    )
]
fix = {
    "P D' Mello Road": "P D'Mello Road",
    "P D Mello Road": "P D'Mello Road",
    "J. J. Flyover": "Mohammed Ali Road",
    "J.J. Flyover": "Mohammed Ali Road",
    "Dr Dadabhai Naoroji Road": "D N Road",
    "Shahid Bhagat Singh Marg": "S B Singh Marg",
    "Shahid Bhagat Singh Road": "S B Singh Marg",
    "Hughes Road (N Saptkar Marg)": "Hughes Road",
    "N Spatkar Marg": "Hughes Road",
    "Hughes Road (N Spatkar Marg)": "Hughes Road",
    "Kemps Corner Flyover": "Kemps Corner",
    "Dr N A Purandare Marg": "Marine Drive",
    "Wellington Circus": "Regal Circle",
    "Walchand Hirachand Road": "Walchand Hirachand Marg",
    "Karmaveer Bhaurao Patil Road": "K B Patil Marg",
}
mr = [(fix.get(a, a), x, n) for a, x, n in mr if a and 'Coastal' not in a and 'Freeway' not in a]
manual = {  # approx centre-lines (x east, n north) of well known roads
    'Veer Nariman Road': [(-140, -150), (330, -235), (660, -268), (800, -300), (950, -300)],
    'Maharshi Karve Road': [
        (340, -900),
        (330, -240),
        (250, 300),
        (230, 480),
        (100, 850),
        (0, 1080),
        (-250, 1450),
        (-500, 1720),
        (-800, 1990),
    ],
    'M G Road': [(700, -1000), (665, -600), (660, -270), (600, 50), (520, 500), (450, 900)],
    'Mahapalika Marg': [(600, 850), (800, 700), (1030, 520)],
    'Princess Street': [(0, 1080), (250, 1150), (450, 1260)],
    'Kalbadevi Road': [(470, 930), (450, 1260), (480, 1700), (500, 1920)],
    'J S S Road': [(460, 1000), (100, 1330), (-300, 1900), (-560, 2260)],
    'S V P Road': [(-1300, 2300), (-560, 2540), (300, 2570), (750, 2580)],
    'Lokmanya Tilak Marg': [(450, 1200), (900, 1480), (1300, 1550), (1640, 1530)],
    'Walkeshwar Road': [(-1830, 2230), (-2250, 1880), (-2500, 1650), (-2850, 1430), (-3000, 1550), (-3080, 1700)],
    'Ridge Road': [(-2360, 1940), (-2700, 2330), (-2640, 2420)],
    'Colaba Causeway': [(780, -1090), (700, -1350), (560, -1620), (300, -1870), (80, -2140), (-160, -2330)],
    'Wodehouse Road': [(210, -930), (190, -1330), (130, -1560), (60, -1790)],
    'Cuffe Parade': [(60, -1800), (-200, -2150), (-420, -2330)],
    'Jamshedji Tata Road': [(330, -260), (100, -500), (-20, -660)],
    'Dinshaw Vachha Road': [(-210, -380), (100, -500)],
    'Apollo Bunder': [(870, -1330), (860, -1540), (700, -1840)],
    'Barrack Road': [(1080, 1500), (1270, 1540)],
    'A Road': [(-120, -90), (210, -120)],
    'B Road': [(-100, 20), (210, -10)],
    'C Road': [(-90, 110), (200, 80)],
    'D Road': [(-90, 220), (60, 200)],
    'Ballard Road': [(1290, -60), (1800, -160)],
}
man = []
for k, p in manual.items():
    man.append((k, LineString(p)))
CP = {'primary': 0, 'secondary': 1, 'tertiary': 2, 'residential': 3, 'living_street': 4, 'link': 5}
edges = []
names = []


def nameof(k, cv):
    m = LineString(cv).interpolate(0.5, normalized=True)
    if k in ('primary', 'link'):
        best = min(mr, key=lambda r: (r[1] - m.x) ** 2 + (r[2] - m.y) ** 2)
        if math.hypot(best[1] - m.x, best[2] - m.y) < 48:
            return best[0]
    bd = 26
    bn = ''
    for nm, ls in man:
        dd = ls.distance(m)
        if dd < bd and k not in ('living_street',):
            # direction agreement
            s = ls.project(m)
            a = ls.interpolate(max(0, s - 8))
            b = ls.interpolate(min(ls.length, s + 8))
            u = np.array([b.x - a.x, b.y - a.y])
            v = np.array(cv[-1]) - np.array(cv[0])
            if abs(u @ v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9) > 0.8:
                bd = dd
                bn = nm
    return bn


E = []
for a, b, two, t, fwd, cv in curves:
    nm = nameof(t, cv)
    E.append(dict(a=a if fwd else b, b=b if fwd else a, two=two, t=t, cv=cv if fwd else cv[::-1], nm=nm))
print(collections.Counter(e['nm'] for e in E).most_common(60))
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
for e in E:
    e['hw'] = HW[(e['t'], 1 if e['two'] else 0)]
    e['ls'] = LineString(e['cv'])
# Marine drive polyline set
MD = [e for e in E if e['nm'] == 'Marine Drive' and e['ls'].centroid.x < 0]
mdu = unary_union([e['ls'] for e in MD])
print('marine drive edges', len(MD), round(mdu.length))
for e in MD:
    e['hw'] = 6.1
R = unary_union([e['ls'].buffer(e['hw'], quad_segs=5) for e in E])
# ---------------- seawall / tetrapods: strip W of marine drive
bay = Polygon(
    [
        (-760, -1090),
        (-300, -560),
        (-60, 0),
        (-60, 500),
        (-100, 900),
        (-300, 1350),
        (-700, 1850),
        (-1010, 1985),
        (-1300, 1900),
        (-1300, -1090),
    ]
)
mdroad = unary_union([e['ls'].buffer(e['hw']) for e in MD])
prom = mdroad.buffer(11.5, quad_segs=6)
west = L.difference(prom)
# tetra strip = land pieces that lie seaward of promenade
coast = LineString(L.exterior.coords)
strip = [g for g in getattr(west.intersection(bay), 'geoms', [west.intersection(bay)]) if g.area > 30]
# seaward test: point must be west of the drive (closer to bay centre)
bc = Point(-1000, 600)
strip = [g for g in strip if LineString([g.representative_point(), bc]).distance(mdroad) > 1]
tet = unary_union(strip)
print('tetra strip', tet.geom_type, round(tet.area))
L2 = L.difference(tet.buffer(0.05))
L2 = max(getattr(L2, 'geoms', [L2]), key=lambda g: g.area)
# beach (Chowpatty)
chow = Polygon([(-1850, 2120), (-1850, 2330), (-1250, 2330), (-960, 2010), (-960, 1880), (-1100, 1860)])
bp = chow.intersection(L).difference(R.buffer(5.5))
cand = [g for g in getattr(bp, 'geoms', [bp]) if g.area > 500]
beach = max(cand, key=lambda g: -g.representative_point().distance(Point(-1000, 600)))
print('beach', round(beach.area), [round(v) for v in beach.bounds])
# ---------------- blocks
B = L2.difference(R)
raw = [g for g in getattr(B, 'geoms', [B]) if g.area > 6]
med = []
blocks = []
for g in raw:
    q = g.buffer(-1.0, join_style='mitre').buffer(1.0, join_style='mitre')
    rest = g.difference(q.buffer(0.05)) if not q.is_empty else g
    for h in getattr(rest, 'geoms', [rest]):
        h2 = h.buffer(-0.32, join_style='mitre').buffer(0.32, join_style='round', quad_segs=2)
        for k in getattr(h2, 'geoms', [h2]):
            if k.area > 9 and k.minimum_rotated_rectangle.length > 26:
                med.append(k.simplify(0.12))
    for h in getattr(q, 'geoms', [q]):
        r = 3.4 if h.area > 900 else (1.3 if h.area > 60 else 0.7)
        o = h.buffer(-r, join_style='mitre').buffer(r, join_style='round', quad_segs=3)
        for k in getattr(o, 'geoms', [o]):
            if k.area > 14:
                blocks.append(k.simplify(0.25))
med = []
one = [e for e in E if not e['two'] and e['t'] in ('primary', 'secondary')]
ot = STRtree([e['ls'] for e in one])
et = STRtree([e['ls'] for e in E])
midl = []
for e in one:
    ls = e['ls']
    n = max(2, int(ls.length / 5))
    cur = []
    for i in range(n + 1):
        t = ls.length * i / n
        p = ls.interpolate(t)
        q = ls.interpolate(min(ls.length, t + 1))
        q0 = ls.interpolate(max(0, t - 1))
        u = np.array([q.x - q0.x, q.y - q0.y])
        u /= np.linalg.norm(u) + 1e-9
        best = None
        bd = 19
        for j in ot.query(p.buffer(19)):
            f = one[j]
            if f is e:
                continue
            np_ = f['ls'].interpolate(f['ls'].project(p))
            v = np.array([np_.x - p.x, np_.y - p.y])
            dd = np.linalg.norm(v)
            if dd < 7.5 or dd >= bd:
                continue
            a = f['ls'].project(p)
            a0 = f['ls'].interpolate(max(0, a - 1))
            a1 = f['ls'].interpolate(min(f['ls'].length, a + 1))
            w = np.array([a1.x - a0.x, a1.y - a0.y])
            w /= np.linalg.norm(w) + 1e-9
            if u @ w > -0.9:
                continue
            if u[0] * v[1] - u[1] * v[0] > 0:
                continue  # opposite carriageway must be on the right (drive on the left)
            if abs(u @ v) / dd > 0.3:
                continue
            bd = dd
            best = v
        if best is None:
            if len(cur) > 1:
                midl.append((cur, e))
            cur = []
        else:
            cur.append((p.x + best[0] / 2, p.y + best[1] / 2))
    if len(cur) > 1:
        midl.append((cur, e))
M = []
for pts, e in midl:
    M.append(LineString(pts).buffer(0.62 if e['t'] == 'primary' else 0.5, cap_style='flat'))
M = unary_union(M).buffer(0.5).buffer(-0.5)
cross = unary_union(
    [e['ls'].buffer(e['hw'] + 2.2, cap_style='flat') for e in E if not (not e['two'] and e['t'] in ('primary', 'secondary'))]
)
M = M.difference(cross).intersection(L2)
bu = unary_union(blocks)
M = M.difference(bu.buffer(0.3)).buffer(-0.2).buffer(0.2)
for g in getattr(M, 'geoms', [M]):
    if g.area > 7 and g.minimum_rotated_rectangle.length > 18:
        med.append(g.simplify(0.08))
print('blocks', len(blocks), 'medians', len(med))


# ---------------- split maidan blocks so only the real open ground stays green
def cutblock(pt, cutter):
    global blocks
    for i, b in enumerate(blocks):
        if b.contains(Point(pt)):
            x = b.intersection(cutter)
            y = b.difference(cutter)
            blocks.pop(i)
            for g in (x, y):
                for h in getattr(g, 'geoms', [g]):
                    if h.area > 14:
                        blocks.append(h)
            return


cutblock((420, -60), box(200, -400, 700, 118))
mm = LineString([(560, 860), (800, 700), (1030, 520), (1060, 480)])
cutblock((700, 430), mm.buffer(66))


# ---------------- split the huge coastal block by zones
def zone(x, n):
    if x > 1660 and n > 395:
        return 'dock'
    if x > 1010 and n < -330 and (x - 1010) * 1.0 + (n + 330) * -0.25 > 120:
        return 'dock'
    if x < -1790:
        return 'malabar'
    if n > 2655:
        return 'back'
    if n < -1085:
        if x < 130 and n > -1500:
            return 'nariman'
        if x < 140 - 0.55 * (-1560 - n) and n <= -1500:
            return 'cuffe'
        return 'colaba'
    if n < -590 and x < 215 and (n + 600) < -0.59 * (x + 340) + 40:
        return 'nariman'
    if x > 1285 and -200 < n < 400:
        return 'ballard'
    if x >= 470 and -1085 <= n < 720:
        return 'fort'
    if x < 470 and n < 1040:
        return 'church'
    if x < -900:
        return 'opera'
    return 'bazaar'


parks = {'oval': (400, -600), 'cross': (420, -60), 'azad': (690, 430), 'horniman': (1062, -296), 'cooperage': (430, -1080)}
res = {}  # landmark reservations


def rect(cx, cn, w, dp, ang):  # ang= direction (deg) of front normal in (x,n)
    r = box(-w / 2, -dp / 2, w / 2, dp / 2)
    r = affinity.rotate(r, ang - 90 + 180, origin=(0, 0))
    return affinity.translate(r, cx, cn)


res['csmt'] = Polygon([(1040, 440), (1136, 440), (1136, 640), (1040, 640)])
res['bmc'] = Polygon([(1012, 523), (935, 600), (888, 585), (888, 462), (935, 452)])
res['rajabai'] = rect(536, -590, 84, 74, 180)
res['court'] = rect(536, -425, 96, 70, 180)
res['museum'] = rect(800, -880, 120, 90, -60)
res['town'] = rect(1178, -352, 62, 52, 170)
res['wankhede'] = Point(72, 408).buffer(100)
res['brabourne'] = Point(-20, -318).buffer(86)
res['crawford'] = rect(1050, 1310, 110, 80, 190)
res['churchgate'] = rect(258, -120, 46, 70, -90)
gate = Polygon([(884, -1290), (960, -1262), (1060, -1310), (1070, -1500), (884, -1478)]).intersection(L)
res['gateway'] = gate
res['beach'] = chow.difference(mdroad.buffer(13)).intersection(
    Polygon([(-1900, 2100), (-1850, 2290), (-1300, 2262), (-960, 1960), (-960, 1800)])
)
res['csyard'] = Polygon([(1035, 600), (1180, 600), (1420, 1480), (1030, 1480)]).intersection(L.difference(R.buffer(24)))
rail = [LineString(l) for l in json.load(open('map/rail_local.json'))]
railz = unary_union([l.buffer(7.5) for l in rail])
resall = unary_union(list(res.values()) + [railz])
taj = min(blocks, key=lambda b: b.distance(Point(850, -1430)) if b.area < 20000 else 1e9)
print('taj block', taj.area, taj.bounds)
P = dict(
    marine=dict(f=(20, 27), d=(17, 22), fl=(5, 6), gap=(2.2, 3.6), st={'deco': 1}),
    church=dict(f=(17, 25), d=(14, 18), fl=(4, 6), gap=(1.5, 3), st={'deco': 0.7, 'plain': 0.2, 'col': 0.1}),
    nariman=dict(f=(28, 42), d=(24, 32), fl=(12, 26), gap=(9, 16), st={'office': 0.75, 'glass': 0.25}),
    cuffe=dict(f=(22, 30), d=(20, 26), fl=(14, 30), gap=(9, 16), st={'plain': 0.6, 'office': 0.25, 'glass': 0.15}),
    colaba=dict(f=(11, 18), d=(12, 16), fl=(3, 5), gap=(0, 0), st={'col': 0.4, 'deco': 0.25, 'plain': 0.25, 'goth': 0.1}),
    fort=dict(f=(15, 24), d=(13, 18), fl=(4, 5), gap=(0, 0), st={'goth': 0.55, 'col': 0.35, 'office': 0.1}),
    ballard=dict(f=(20, 28), d=(14, 18), fl=(4, 5), gap=(0, 0), st={'col': 0.6, 'goth': 0.4}),
    bazaar=dict(f=(7.5, 12.5), d=(10, 14), fl=(3, 6), gap=(0, 0), st={'chawl': 0.5, 'plain': 0.3, 'col': 0.2}),
    opera=dict(f=(10, 17), d=(12, 16), fl=(4, 7), gap=(0, 0.8), st={'chawl': 0.25, 'plain': 0.4, 'deco': 0.25, 'col': 0.1}),
    malabar=dict(f=(19, 27), d=(16, 22), fl=(8, 28), gap=(8, 15), st={'plain': 0.75, 'glass': 0.12, 'deco': 0.13}),
    dock=dict(f=(26, 44), d=(18, 28), fl=(1, 2), gap=(5, 10), st={'ware': 1}),
    back=dict(f=(15, 26), d=(14, 20), fl=(5, 26), gap=(3, 9), st={'plain': 0.7, 'chawl': 0.15, 'glass': 0.15}),
)
ST = ['deco', 'col', 'goth', 'chawl', 'plain', 'office', 'glass', 'ware']
SW = dict(
    marine=3.6, church=3, nariman=3.4, cuffe=3, colaba=2.6, fort=3.2, ballard=3.2, bazaar=1.7, opera=2.2, malabar=2.4, dock=2.5, back=3
)
infill = []
bl = []  # buildings
Bt = []


def pick(st):
    r = rnd.random()
    for k, v in st.items():
        r -= v
        if r <= 0:
            return k
    return k


def ringpos(cs):
    s = [0]
    for a, b in zip(cs, cs[1:]):
        s.append(s[-1] + math.dist(a, b))
    return s


def runs(ring, ang=24):
    cs = list(ring.coords)[:-1]
    n = len(cs)
    br = []
    for i in range(n):
        a, b, c = cs[i - 1], cs[i], cs[(i + 1) % n]
        t = math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0])
        t = (t + math.pi) % (2 * math.pi) - math.pi
        if abs(math.degrees(t)) > ang:
            br.append(i)
    if not br:
        br = [0]
    out = []
    for j, i in enumerate(br):
        k = br[(j + 1) % len(br)]
        seq = [cs[i]]
        q = i
        while True:
            q = (q + 1) % n
            seq.append(cs[q])
            if q == k:
                break
        out.append(seq)
    return out


marine_pre = mdu.buffer(34)


def place(poly, zn_force=None, ring2=False, depthmax=None):
    global bl
    local = []
    ip = poly
    for ri, ring in enumerate([ip.exterior] + (list(ip.interiors) if ring2 is False else [])):
        ccw = ring.is_ccw
        for seq in runs(ring):
            if (ri == 0 and not ccw) or (ri > 0 and ccw):
                seq = seq[::-1]
            # inside is on left
            ls = LineString(seq)
            T = ls.length
            if T < 5:
                continue
            s = 0
            while s < T - 4.5:
                m = ls.interpolate(min(T, s + 6))
                z = zn_force or zone(m.x, m.y)
                mar = False
                if z in ('church', 'bazaar', 'opera') and mdu.distance(m) < 17:
                    z = 'marine'
                p = P[z]
                w = rnd.uniform(*p['f'])
                if T - s - w < p['f'][0] * 0.65:
                    w = min(T - s, p['f'][1] * 1.25)
                w = min(w, T - s)
                if w < 4.5 or (z in ('nariman', 'cuffe', 'malabar') and w < 14):
                    break
                a = ls.interpolate(s)
                b = ls.interpolate(s + w)
                u = np.array([b.x - a.x, b.y - a.y])
                lw = np.linalg.norm(u)
                if lw < 4.5:
                    s += 2
                    continue
                u /= lw
                nl = np.array([-u[1], u[0]])  # inward (left)
                # deviation
                dev = 0
                for q in np.linspace(s, s + w, 7):
                    e = ls.interpolate(q)
                    dev = max(dev, (np.array([e.x - a.x, e.y - a.y]) @ nl))
                dmax = rnd.uniform(*p['d'])
                ok = False
                if depthmax:
                    dmax = min(dmax, depthmax)
                for f in (1, 0.8, 0.62, 0.48, 0.38):
                    dd = dmax * f
                    if dd < 5 or (z in ('nariman', 'cuffe') and dd < 15) or (z in ('malabar',) and dd < 11):
                        break
                    o = np.array([a.x, a.y]) + nl * (dev + 0.05)
                    W = lw - 0.06
                    poly4 = Polygon([o, o + u * W, o + u * W + nl * dd, o + nl * dd])
                    sh = poly4.buffer(-0.25)
                    if sh.is_empty or sh.difference(poly).area > 0.015 * sh.area + 0.3:
                        continue
                    if sh.intersects(resall):
                        continue
                    if any(sh.intersects(k) for k in local):
                        continue
                    ok = True
                    break
                if not ok:
                    s += 1.6
                    continue
                fl = rnd.randint(*p['fl'])
                if z == 'back':
                    fl = rnd.choice([5, 6, 7, 7, 8, 12, 18, 24, 30])
                if z == 'malabar' and rnd.random() < 0.45:
                    fl = rnd.randint(4, 8)
                if z == 'marine':
                    fl = rnd.choice([5, 5, 6, 5])
                st = pick(p['st'])
                if st == 'ware':
                    fl = rnd.choice([1, 1, 2])
                ctr = o + u * W / 2 + nl * dd / 2
                front = -nl
                local.append(poly4)
                g = p['gap']
                shop = (z in ('bazaar', 'fort', 'colaba', 'opera') and not ring2) or (z == 'church' and rnd.random() < 0.45 and not ring2)
                bl.append(
                    dict(
                        x=ctr[0], n=ctr[1], a=math.atan2(front[1], front[0]), w=W, d=dd, fl=fl, st=st, z=z, shop=shop, poly=poly4, r2=ring2
                    )
                )
                s += w + rnd.uniform(*g)
    return local


tot0 = 0
btypes = []
for i, b in enumerate(blocks):
    c = b.representative_point()
    typ = 'city'
    for k, (px, pn) in parks.items():
        if b.contains(Point(px, pn)):
            typ = 'park:' + k
    if b.area < 150:
        typ = 'island'
    if b is taj:
        typ = 'taj'
    btypes.append(typ)
    if typ != 'city':
        continue
    zc = zone(c.x, c.y)
    big = b.area > 120000
    inner = b.buffer(-(SW[zc] if not big else 3), join_style='mitre', mitre_limit=2.5)
    if big:
        inner = inner.difference(beach.buffer(2)).difference(L.boundary.buffer(9))
    for ip in getattr(inner, 'geoms', [inner]):
        if ip.area < 40:
            continue
        ip = ip.simplify(0.5)
        got = place(ip)
        occ = unary_union([g.buffer(0.6, join_style='mitre') for g in got]) if got else None
        if occ is not None and not big and zc in ('bazaar', 'fort', 'colaba', 'opera', 'ballard', 'church'):
            rem = ip.buffer(-(9 if zc == 'bazaar' else 12), join_style='mitre').difference(occ).difference(resall.buffer(3))
            rem = rem.buffer(-2.4, join_style='mitre').buffer(1.8, join_style='mitre')
            for q in getattr(rem, 'geoms', [rem]):
                if q.area > 140:
                    infill.append((q.simplify(0.9), rnd.choice([2, 3, 3, 4])))
print('buildings after edges', len(bl))
# grid fill for the large coastal regions
occ = STRtree([q['poly'] for q in bl])
allp = [q['poly'] for q in bl]
big = [b for b in blocks if b.area > 120000]
for b in big:
    pb = prep(b.buffer(-12))
    x0, n0, x1, n1 = b.bounds
    added = []
    x = x0
    while x < x1:
        n = n0
        while n < n1:
            px = x + rnd.uniform(-3, 3)
            pn = n + rnd.uniform(-3, 3)
            z = zone(px, pn)
            n += 36 if z != 'dock' else 44
            p = P[z]
            if z == 'dock' and pn < -300 and rnd.random() < 0.35:
                continue
            if z in ('fort', 'bazaar', 'church', 'marine', 'opera', 'ballard', 'colaba'):
                continue
            if z == 'malabar' and rnd.random() < 0.42:
                continue
            w = rnd.uniform(*p['f'])
            dd = rnd.uniform(*p['d'])
            a = (rnd.choice([0, 1, 2, 3]) * math.pi / 2) + (-0.23 if z in ('back', 'dock') else (0.72 if z == 'malabar' else -0.6))
            pol = affinity.translate(affinity.rotate(box(-dd / 2, -w / 2, dd / 2, w / 2), a, origin=(0, 0), use_radians=True), px, pn)
            if not pb.contains(pol) or pol.intersects(resall) or pol.buffer(5).intersects(beach):
                continue
            if any(allp[i].distance(pol) < 5 for i in occ.query(pol.buffer(5))):
                continue
            if any(q.distance(pol) < 4 for q in added[-90:]):
                continue
            fl = rnd.randint(*p['fl'])
            if z == 'back':
                fl = rnd.choice([5, 6, 7, 8, 10, 14, 20, 28, 34, 42])
            if z == 'malabar':
                fl = rnd.choice([5, 6, 8, 10, 14, 18, 24, 28, 32])
            st = pick(p['st'])
            added.append(pol)
            bl.append(dict(x=px, n=pn, a=a, w=w, d=dd, fl=fl, st=st, z=z, shop=False, poly=pol, r2=True))
        x += 38
print('buildings', len(bl), collections.Counter(q['st'] for q in bl), collections.Counter(q['z'] for q in bl))

# ---------------- exposure flags
polys = [q['poly'] for q in bl]
T = STRtree(polys)
Rp = prep(R)


def inside(p):
    P_ = Point(p)
    return any(polys[i].contains(P_) for i in T.query(P_))


mdn = mdu
for q in bl:
    f = np.array([math.cos(q['a']), math.sin(q['a'])])
    r = np.array([f[1], -f[0]])  # r = right hand side when looking out of the front... world +x' axis
    c0 = np.array([q['x'], q['n']])
    fl = 0
    for bit, (dv, ln) in enumerate(((r, q['w'] / 2), (-r, q['w'] / 2), (-f, q['d'] / 2))):
        if not inside(tuple(c0 + dv * (ln + 1.5))):
            fl |= 1 << bit
        if bit < 2 and any(Rp.contains(Point(*(c0 + dv * (ln + e) + f * q['d'] * 0.2))) for e in (4, 6)):
            fl |= 8 << bit
    if q['shop']:
        fl |= 32
    fr = Point(*(c0 + f * (q['d'] / 2 + 4)))
    q['mar'] = mdn.distance(Point(*(c0 + f * q['d'] / 2))) < 18
    if q['z'] == 'fort':
        dn = min(
            (e['ls'].distance(fr) for e in E if e['nm'] in ('D N Road', 'M G Road', 'S B Singh Marg', 'Veer Nariman Road')), default=99
        )
        if dn < 9 and q['fl'] >= 4:
            fl |= 64
            q['st'] = rnd.choice(['goth', 'goth', 'col'])
    if q['mar']:
        fl |= 128
    q['flag'] = fl
print('marine', sum(q['mar'] for q in bl), 'arcade', sum(1 for q in bl if q['flag'] & 64))
import pickle

pickle.dump(
    dict(
        E=E,
        blocks=blocks,
        btypes=btypes,
        med=med,
        bl=bl,
        infill=infill,
        L2=L2,
        L=L,
        tet=tet,
        beach=beach,
        res=res,
        taj=taj,
        mdu=mdu,
        rail=rail,
        R=R,
    ),
    open('map/city.pkl', 'wb'),
)
import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt

colr = dict(deco='#f3d9a0', col='#c9a27a', goth='#b5803f', chawl='#8fb08a', plain='#b9b9c9', office='#7d93b5', glass='#5ac', ware='#999')
fig, axs = plt.subplots(3, 2, figsize=(22, 33))
for ax, (x0, x1, y0, y1) in zip(
    axs.flat,
    [
        (-3600, 1900, -2400, 3100),
        (-460, 480, -900, 40),
        (480, 1320, -500, 640),
        (520, 1120, -1640, -1040),
        (-1900, -300, 1500, 2700),
        (-300, 560, 40, 1000),
    ],
):
    ax.set_facecolor('#9cc4dd')
    ax.fill(*L.exterior.xy, color='#cbb')
    ax.fill(*L2.exterior.xy, color='#667')
    for b, t in zip(blocks, btypes):
        ax.fill(*b.exterior.xy, color='#7b5' if t.startswith('park') else '#ddd', lw=0)
        for h in b.interiors:
            ax.fill(*h.xy, color='#667')
    for m in med:
        ax.fill(*m.exterior.xy, color='#e0c000')
    ax.fill(*beach.exterior.xy, color='#eda')
    for q in bl:
        if x0 - 30 < q['x'] < x1 + 30 and y0 - 30 < q['n'] < y1 + 30:
            ax.fill(*q['poly'].exterior.xy, color=colr[q['st']], ec='#333', lw=0.2)
    for g, _ in infill:
        ax.fill(*g.exterior.xy, color='#aaa')
    for k, r in res.items():
        for g in getattr(r, 'geoms', [r]):
            ax.plot(*g.exterior.xy, 'r-', lw=0.8)
    for l in rail:
        ax.plot(*l.xy, 'k-', lw=0.6)
    ax.set_xlim(x0, x1)
    ax.set_ylim(y0, y1)
    ax.set_aspect('equal')
plt.tight_layout()
plt.savefig('map/city.png', dpi=60)
