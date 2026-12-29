import pickle, json, math, random, base64, collections
import numpy as np
from shapely.geometry import *
from shapely.ops import unary_union, split
from shapely.strtree import STRtree
from shapely.prepared import prep

d = pickle.load(open('map/city.pkl', 'rb'))
rnd = random.Random(5)
E, blocks, btypes, med, bl, L2, L, R = [d[k] for k in ('E', 'blocks', 'btypes', 'med', 'bl', 'L2', 'L', 'R')]
S = 8.0


def b64(a, t):
    return base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()


Rp = prep(R)
Lp = prep(L2)
polys = [q['poly'] for q in bl]
T = STRtree(polys)
resU = unary_union([v for k, v in d['res'].items() if k not in ('beach', 'gateway', 'csyard')])
resP = prep(resU.buffer(2))
bu = STRtree(blocks)


def nearb(p, r):
    P_ = Point(p)
    return any(polys[i].distance(P_) < r for i in T.query(P_.buffer(r)))


exec(open('map/05_city.py').read().split("def zone(x,n):")[1].join(["def zone(x,n):", ""]).split("parks={")[0])
# --------- edges: only keep the main component as directed graph for traffic
nid = {}
nx_ = []
nn_ = []


def node(k, p):
    if k not in nid:
        nid[k] = len(nx_)
        nx_.append(p[0])
        nn_.append(p[1])
    return nid[k]


names = ['']
ea = []
eb = []
ec = []
enm = []
ecount = []
epts = []
CI = {'primary': 0, 'secondary': 1, 'tertiary': 2, 'residential': 3, 'living_street': 4, 'link': 5, 'bridge': 6}


def addedge(a, b, pa, pb, cls, two, nm, cv, hw):
    if nm not in names:
        names.append(nm)
    ea.append(node(a, pa))
    eb.append(node(b, pb))
    ec.append(CI[cls] | (8 if two else 0))
    enm.append(names.index(nm))
    mid = cv[1:-1]
    ecount.append(len(mid))
    epts.extend([v for p in mid for v in p])


for e in E:
    ls = LineString(e['cv']).simplify(0.12)
    cv = list(ls.coords)
    addedge(e['a'], e['b'], e['cv'][0], e['cv'][-1], e['t'], e['two'], e['nm'], cv, e['hw'])
# --------- Sea Link spline (moved to the mouth of Back Bay)
pos = {}
deg = collections.Counter()
for e in E:
    pos[e['a']] = e['cv'][0]
    pos[e['b']] = e['cv'][-1]
    deg[e['a']] += 1
    deg[e['b']] += 1
NA = min(pos, key=lambda k: math.dist(pos[k], (-620, -965)))
NB = min(pos, key=lambda k: math.dist(pos[k], (-3273, 652)))
print('bridge ends', pos[NA], deg[NA], pos[NB], deg[NB])
A = np.array(pos[NA])
Bb = np.array(pos[NB])
prevA = [e for e in E if NA in (e['a'], e['b'])]
print([(e['nm'], e['t'], e['two'], [tuple(round(v) for v in q) for q in e['cv'][:2]]) for e in prevA])
cp = [
    A,
    A + np.array([-95, -120]),
    np.array([-930, -1215]),
    np.array([-1290, -1262]),
    np.array([-1700, -1090]),
    np.array([-2350, -690]),
    np.array([-2860, -345]),
    np.array([-3190, -20]),
    np.array([-3300, 300]),
    Bb + np.array([-6, -120]),
    Bb,
]


def cr(P):
    P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1 : i + 3]
        n = max(4, int(np.linalg.norm(p2 - p1) / 14))
        t0 = 0
        t1 = t0 + np.linalg.norm(p1 - p0) ** 0.5
        t2 = t1 + np.linalg.norm(p2 - p1) ** 0.5
        t3 = t2 + np.linalg.norm(p3 - p2) ** 0.5
        for j in range(n):
            t = t1 + (t2 - t1) * j / n
            a1 = (t1 - t) / (t1 - t0) * p0 + (t - t0) / (t1 - t0) * p1
            a2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2
            a3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * p3
            b1 = (t2 - t) / (t2 - t0) * a1 + (t - t0) / (t2 - t0) * a2
            b2 = (t3 - t) / (t3 - t1) * a2 + (t - t1) / (t3 - t1) * a3
            out.append(tuple((t2 - t) / (t2 - t1) * b1 + (t - t1) / (t2 - t1) * b2))
    out.append(tuple(P[-2]))
    return out


br = cr(cp)
print('bridge length', round(LineString(br).length))
addedge(NA, NB, pos[NA], pos[NB], 'bridge', True, 'Sea Link', br if False else [br[0]] + br[1:-1] + [br[-1]], 8)
print('graph nodes', len(nx_), 'edges', len(ea), 'names', len(names), 'pts', len(epts) // 2)
# --------- lamps / trees / props
lamps = []
trees = []
props = []


def left(u):
    return np.array([-u[1], u[0]])


def sample(ls, t):
    p = ls.interpolate(t)
    a = ls.interpolate(max(0, t - 0.8))
    b = ls.interpolate(min(ls.length, t + 0.8))
    u = np.array([b.x - a.x, b.y - a.y])
    return np.array([p.x, p.y]), u / (np.linalg.norm(u) + 1e-9)


for e in E:
    ls = e['ls']
    t = e['t']
    Ln = ls.length
    md = e in [] or e['nm'] == 'Marine Drive'
    step = {'primary': 24, 'secondary': 27, 'tertiary': 29, 'residential': 36, 'living_street': 40, 'link': 40}[t]
    if md:
        step = 22
    k = max(1, round(Ln / step))
    if Ln < 11:
        continue
    for i in range(k):
        s = Ln * (i + 0.5) / k
        p, u = sample(ls, s)
        l = left(u)
        sides = [1]
        if e['two']:
            sides = [1 if i % 2 else -1]
        if e['two'] and t in ('primary', 'secondary'):
            sides = [1, -1]
        for sd in sides:
            q = p + l * sd * (e['hw'] + 0.5)
            if Rp.contains(Point(q)) or not Lp.contains(Point(q)):
                continue
            z = zone(*q)
            ty = (
                2 if md else (3 if z in ('fort', 'ballard') and t != 'residential' else (4 if t in ('residential', 'living_street') else 0))
            )
            lamps.append((q[0], q[1], math.atan2(-l[1] * sd, -l[0] * sd), ty))
            # tree between lamps
            s2 = Ln * (i + 0.98) / k
            p2, u2 = sample(ls, min(Ln - 5, s2))
            q2 = p2 + left(u2) * sd * (e['hw'] + 1.15)
            pr = dict(
                church=0.75,
                malabar=0.8,
                colaba=0.42,
                fort=0.3,
                ballard=0.4,
                nariman=0.5,
                cuffe=0.5,
                opera=0.3,
                bazaar=0.07,
                dock=0.1,
                back=0.2,
            )[z]
            if md:
                pr = 0.36
            if t == 'living_street':
                pr *= 0.4
            if (
                rnd.random() < pr
                and not Rp.contains(Point(q2))
                and Lp.contains(Point(q2))
                and not resP.contains(Point(q2))
                and not nearb(q2, 1.1)
            ):
                ty2 = (
                    2
                    if md
                    else rnd.choice(
                        {
                            'church': [0, 0, 4, 3],
                            'malabar': [0, 4, 3, 2],
                            'fort': [1, 0, 4],
                            'colaba': [0, 4, 1, 2],
                            'ballard': [0, 0, 4],
                            'nariman': [2, 4, 0],
                            'cuffe': [2, 4],
                        }.get(z, [4, 3, 1])
                    )
                )
                if md and mdsea(q2) if False else False:
                    pass
                trees.append((q2[0], q2[1], ty2, rnd.uniform(0.75, 1.2)))
print('lamps', len(lamps), collections.Counter(l[3] for l in lamps), 'trees', len(trees))
# parks: ring of tall palms round the Oval, rain trees elsewhere, scattered inside gardens
for b, t in zip(blocks, btypes):
    if t.startswith('park'):
        r = b.buffer(-5).exterior if b.buffer(-5).geom_type == 'Polygon' else None
        if r is None:
            continue
        s = 0
        while s < r.length:
            p = r.interpolate(s)
            s += 11 if t == 'park:oval' else 15
            if resP.contains(p):
                continue
            trees.append((p.x, p.y, 2 if t == 'park:oval' else rnd.choice([0, 4, 1, 0]), rnd.uniform(0.9, 1.3)))
        if t in ('park:horniman', 'park:cooperage'):
            for _ in range(int(b.area / 260)):
                x0, y0, x1, y1 = b.bounds
                p = Point(rnd.uniform(x0, x1), rnd.uniform(y0, y1))
                if b.buffer(-8).contains(p):
                    trees.append((p.x, p.y, rnd.choice([0, 4, 2]), rnd.uniform(0.7, 1.1)))
# malabar hill greenery + courtyards
for b, t in zip(blocks, btypes):
    if t != 'city':
        continue
    c = b.representative_point()
    x0, y0, x1, y1 = b.bounds
    n = 0
    if zone(c.x, c.y) == 'malabar' or b.area > 120000:
        n = int(min(b.area, 1.6e6) / 1500)
    for _ in range(n):
        p = Point(rnd.uniform(x0, x1), rnd.uniform(y0, y1))
        if not b.contains(p):
            continue
        z = zone(p.x, p.y)
        if z not in ('malabar',) and not (z in ('back',) and rnd.random() < 0.2):
            continue
        if nearb((p.x, p.y), 3.2):
            continue
        trees.append((p.x, p.y, rnd.choice([0, 4, 2, 0]), rnd.uniform(0.8, 1.35)))
# beach palms
bch = d['beach']
for _ in range(400):
    x0, y0, x1, y1 = bch.bounds
    p = Point(rnd.uniform(x0, x1), rnd.uniform(y0, y1))
    if bch.contains(p) and p.distance(R) < 34 and rnd.random() < 0.6:
        trees.append((p.x, p.y, 2, rnd.uniform(0.8, 1.2)))
print('trees', len(trees))
# stalls, barricades, parked vehicles
Tt = STRtree([Point(t[0], t[1]) for t in trees])
Tl = STRtree([Point(t[0], t[1]) for t in lamps])
placed = []


def free(p, r):
    P_ = Point(p)
    if len(Tt.query(P_.buffer(r + 0.5))) or len(Tl.query(P_.buffer(r))):
        return False
    if any(math.dist(p, q) < r + qr for q, qr in placed):
        return False
    return True


PT = dict(tapri=0, barr=1, taxi=2, car=3, bikes=4, auto=5, busstop=6, postbox=7, cart=8, bench=9, closed=10, bin=11, umbrella=12)


def put(p, a, k, r):
    props.append((p[0], p[1], a, PT[k]))
    placed.append((tuple(p), r))


for e in E:
    ls = e['ls']
    Ln = ls.length
    if Ln < 24:
        continue
    t = e['t']
    md = e['nm'] == 'Marine Drive'
    s = 12
    while s < Ln - 10:
        p, u = sample(ls, s)
        for sd in ([1, -1] if e['two'] else [1]):
            l = left(u) * sd
            z = zone(*p)
            r = rnd.random()
            face = math.atan2(-l[1], -l[0])
            along = math.atan2(u[1], u[0])
            walk = p + l * (e['hw'] + 1.25)
            road = p + l * (e['hw'] - 1.15)
            okw = not Rp.contains(Point(walk)) and Lp.contains(Point(walk)) and not nearb(walk, 1.0) and not resP.contains(Point(walk))
            if md:
                if sd == 1 and okw and r < 0.12:
                    put(walk, face, rnd.choice(['cart', 'bin', 'bench', 'postbox']), 1.8)
                elif r < 0.2 and p[1] > -560 and free(road, 4) and sd == 1:
                    put(road, along, rnd.choice(['taxi', 'car', 'car']), 2.9)
                continue
            if okw and z in ('fort', 'colaba', 'bazaar', 'church', 'opera', 'ballard'):
                if r < 0.085 and free(walk, 2.4):
                    put(walk, face, 'tapri', 2.4)
                    continue
                if r < 0.14 and free(walk, 1.8):
                    put(walk, face, 'cart', 1.8)
                    continue
                if r < 0.24 and free(walk, 2.6) and t != 'living_street':
                    put(walk, face, 'bikes', 2.6)
                    continue
                if r < 0.255 and free(walk, 1):
                    put(walk, face, 'postbox', 0.8)
                    continue
                if r < 0.275 and free(walk, 1):
                    put(walk, face, 'bin', 0.9)
                    continue
                if r < 0.295 and t in ('primary', 'secondary') and free(walk, 3):
                    put(walk, face, 'busstop', 3.2)
                    continue
            if t in ('secondary', 'tertiary') and (e['two'] or t == 'secondary') and r > 0.72 and free(road, 3.4):
                put(road, along if sd == 1 else along + math.pi, rnd.choice(['taxi', 'taxi', 'car', 'car', 'car', 'auto']), 3.1)
        s += rnd.uniform(9, 14)


# barricades around landmarks and big junctions
def deg_nodes():
    dg = collections.defaultdict(list)
    for e in E:
        dg[e['a']].append(e)
        dg[e['b']].append(e)
    return dg


dg = deg_nodes()
for k, es in dg.items():
    p = pos[k]
    if len(es) == 1:
        e = es[0]
        edge_of_map = p[1] > 2560 or p[1] < -2270 or (p[0] > 1560 and p[1] > 500) or (p[0] < -1350 and p[1] > 2620)
        if edge_of_map:
            cv = e['cv'] if e['b'] == k else e['cv'][::-1]
            u = np.array(cv[-1]) - np.array(cv[-2])
            u /= np.linalg.norm(u)
            put(np.array(p) - u * 2.0, math.atan2(-u[1], -u[0]), 'closed', 4)
            props[-1] = props[-1] + (e['hw'],)
    elif len(es) >= 3 and any(e['t'] in ('primary', 'secondary') for e in es) and rnd.random() < 0.42:
        e = rnd.choice([e for e in es if e['t'] in ('primary', 'secondary')])
        cv = e['cv'] if e['a'] == k else e['cv'][::-1]
        ls = LineString(cv)
        if ls.length < 30:
            continue
        q, u = sample(ls, 17)
        sd = 1 if e['a'] == k or e['two'] else -1
        l = left(u) * (1 if rnd.random() < 0.5 else -1)
        w = q + l * (e['hw'] - 0.75)
        if free(w, 3):
            put(w, math.atan2(u[1], u[0]), 'barr', 2.6)
print('props', len(props), collections.Counter(p[3] for p in props))


# --------- rings
def rings(plist):
    cnt = []
    pts = []
    for g in plist:
        cs = list(g.exterior.coords)[:-1]
        if not g.exterior.is_ccw:
            cs = cs[::-1]
        cnt.append(len(cs))
        for x, y in cs:
            pts += [x, y]
    return cnt, pts


def cutholes(g):
    out = [g]
    for _ in range(14):
        nxt = []
        ch = False
        for h in out:
            if h.interiors:
                c = h.interiors[0].centroid
                x0, y0, x1, y1 = h.bounds
                ch = True
                try:
                    parts = [k for k in split(h, LineString([(c.x, y0 - 5), (c.x, y1 + 5)])).geoms if k.area > 2]
                except Exception:
                    parts = [Polygon(h.exterior)]
                nxt += parts
            else:
                nxt.append(h)
        out = nxt
        if not ch:
            break
    return [Polygon(o.exterior) for o in out]


BT = {'city': 0, 'island': 1, 'taj': 2, 'park:oval': 3, 'park:cross': 3, 'park:azad': 3, 'park:horniman': 4, 'park:cooperage': 3}
bk = []
bty = []
holes = 0
for b, t in zip(blocks, btypes):
    for g in cutholes(b.difference(d['beach'].buffer(0.3)) if b.area > 120000 else b):
        if g.area > 12:
            bk.append(g)
            bty.append(BT[t])
bc, bp = rings(bk)
mc, mp = rings([Polygon(m.exterior) for m in med])
inf = []
inff = []
for g, f in d['infill']:
    for h in cutholes(g):
        if h.area > 90:
            inf.append(h.simplify(0.6))
            inff.append(f)
ic, ip = rings(inf)
land = L2.simplify(0.4)
lc, lp = rings([Polygon(land.exterior)])
tets = [g.simplify(0.6) for g in getattr(d['tet'], 'geoms', [d['tet']]) if g.area > 60]
tc, tp = rings([Polygon(g.exterior) for g in tets])
bcg = cutholes(d['beach'].simplify(0.8))
bec, bep = rings(bcg)
STY = ['deco', 'col', 'goth', 'chawl', 'plain', 'office', 'glass', 'ware']
ZN = ['marine', 'church', 'nariman', 'cuffe', 'colaba', 'fort', 'ballard', 'bazaar', 'opera', 'malabar', 'dock', 'back']
rl = [LineString(l).simplify(0.25) for l in d['rail']]
rl = [l for l in rl if l.length > 30]
out = dict(
    S=S,
    names=names,
    land=[lc, b64(np.array(lp) * S, '<i2')],
    tet=[tc, b64(np.array(tp) * S, '<i2')],
    beach=[bec, b64(np.array(bep) * S, '<i2')],
    blk=[b64(bc, '<u2'), b64(np.array(bp) * S, '<i2'), b64(bty, 'u1')],
    med=[b64(mc, '<u2'), b64(np.array(mp) * S, '<i2')],
    inf=[b64(ic, '<u2'), b64(np.array(ip) * S, '<i2'), b64(inff, 'u1')],
    bld=dict(
        x=b64([q['x'] * S for q in bl], '<i2'),
        n=b64([q['n'] * S for q in bl], '<i2'),
        a=b64([round((q['a'] % (2 * math.pi)) / (2 * math.pi) * 65536) % 65536 for q in bl], '<u2'),
        w=b64([min(255, round(q['w'] * 4)) for q in bl], 'u1'),
        d=b64([min(255, round(q['d'] * 4)) for q in bl], 'u1'),
        f=b64([q['fl'] for q in bl], 'u1'),
        s=b64([STY.index(q['st']) | (ZN.index('marine' if q['mar'] and q['st'] == 'deco' else q['z']) << 4) for q in bl], 'u1'),
        g=b64([q['flag'] for q in bl], 'u1'),
    ),
    gr=dict(
        x=b64(np.array(nx_) * S, '<i2'),
        n=b64(np.array(nn_) * S, '<i2'),
        a=b64(ea, '<u2'),
        b=b64(eb, '<u2'),
        c=b64(ec, 'u1'),
        m=b64(enm, 'u1'),
        k=b64(ecount, '<u2'),
        p=b64(np.array(epts) * S, '<i2'),
    ),
    lamp=dict(
        x=b64([l[0] * S for l in lamps], '<i2'),
        n=b64([l[1] * S for l in lamps], '<i2'),
        a=b64([round((l[2] % (2 * math.pi)) / (2 * math.pi) * 256) % 256 for l in lamps], 'u1'),
        t=b64([l[3] for l in lamps], 'u1'),
    ),
    tree=dict(
        x=b64([l[0] * S for l in trees], '<i2'),
        n=b64([l[1] * S for l in trees], '<i2'),
        t=b64([l[2] for l in trees], 'u1'),
        s=b64([round(l[3] * 100) for l in trees], 'u1'),
    ),
    prop=dict(
        x=b64([l[0] * S for l in props], '<i2'),
        n=b64([l[1] * S for l in props], '<i2'),
        a=b64([round((l[2] % (2 * math.pi)) / (2 * math.pi) * 65536) % 65536 for l in props], '<u2'),
        t=b64([l[3] for l in props], 'u1'),
        w=b64([round(l[4] * 10) if len(l) > 4 else 0 for l in props], 'u1'),
    ),
    rail=[[len(l.coords) for l in rl], b64(np.array([v for l in rl for p in l.coords for v in p]) * S, '<i2')],
)
js = json.dumps(out, separators=(',', ':'))
open('map/data.json', 'w').write(js)
print('data KB', len(js) // 1024, {k: len(json.dumps(v)) // 1024 for k, v in out.items()})
print('blocks', len(bk), 'infill', len(inf), 'rails', len(rl))
