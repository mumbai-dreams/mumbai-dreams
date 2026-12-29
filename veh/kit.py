"""Blender modelling kit for the game's vehicles. Works directly in game axes: +x left, +y up, +z forward."""

import bpy, bmesh, math, copy, numpy as np
from mathutils import Vector as V, Matrix as M
from mathutils.bvhtree import BVHTree
from atlas import AT, TRIMS

PI = math.pi
TX = [
    'plain',
    'paint',
    'chrome',
    'steel',
    'cast',
    'rubber',
    'plastic',
    'rexine',
    'print',
    'cloth',
    'carpet',
    'canvas',
    'chequer',
    'planks',
    'rust',
    'mesh',
    'lens',
    'jute',
    'tyreA',
    'tyreB',
    'trim',
    'decalA',
    'decalB',
    'dash',
    'glass',
    'panel',
    'beads',
    'crack',
    'decalC',
    'decalD',
    'decalE',
]  # layers of the game's vehicle texture array, drawn in src/04c_vehicle_tex.js


class Mat:  # rgb 0..1, roughness, metal, takes instance paint, light id | t texture layer | k mapping: 0 projected along the nearest axis, 1 its own uv, 2 projected with a painted sheet d on top, 3 picture as it is, 4 painted digits on top | w wear | g takes road dirt
    def __init__(s, c, r=0.5, m=0, p=0, l=0, t=None, k=0, w=0, g=1, d=None):
        s.c = c if isinstance(c, tuple) else tuple(int(c[i : i + 2], 16) / 255 for i in (1, 3, 5))
        s.r = r
        s.m = m
        s.p = p
        s.l = l
        s.k = k
        s.w = w
        s.g = g
        s.d = d
        s.t = t or (
            'paint'
            if p
            else (
                'lens'
                if l in (2, 3, 4, 5, 6, 7)
                else 'chrome' if m >= 0.95 and r < 0.2 else 'steel' if m > 0.4 else 'plain' if l else 'plastic'
            )
        )

    def but(s, **k):
        q = copy.copy(s)
        [setattr(q, a, Mat(b).c if a == 'c' and isinstance(b, str) else b) for a, b in k.items()]
        return q


PAINT = Mat((1, 1, 1), 0.20, 0, 1)
BLACKP = Mat('#0d0d0f', 0.16, 0, 0.8)
YELP = Mat('#f2b10e', 0.20, 0, 0.8)
CHR = Mat('#d9dde0', 0.10, 1)
STEEL = Mat('#8d9296', 0.32, 0.9)
ALU = Mat('#b9bec2', 0.28, 0.85, t='cast')
TRIM = Mat('#17181a', 0.62)
RUB = Mat('#101011', 0.86, t='rubber')
DARK = Mat('#060607', 0.9, t='rust')
GAP = Mat('#020203', 0.95, t='plain')
VINYL = Mat('#4a2a1c', 0.45, t='rexine', g=0)
VINYLB = Mat('#1c1c20', 0.55, g=0)
CLOTH = Mat('#3d4046', 0.9, t='cloth', g=0)
CARPET = Mat('#1b1b1e', 0.95, t='carpet', g=0)
HEAD = Mat('#fff4dc', 0.15, 0, 0, 1)
TAIL = Mat('#e0140c', 0.18, 0, 0, 2)
SIGNL = Mat('#ffb21e', 0.3, 0, 0, 3, t='plain')
INDL = Mat('#ff8a10', 0.2, 0, 0, 4)
INDR = Mat('#ff8a10', 0.2, 0, 0, 5)
SIRR = Mat('#ff2018', 0.2, 0, 0, 6)
SIRB = Mat('#2050ff', 0.2, 0, 0, 7)
WHT = Mat('#f0f0ea', 0.35)
BOWL = Mat('#e8ebee', 0.20, 0.50, t='chrome')
REV = Mat('#eef0ec', 0.18, 0, 0, 9, t='lens')  # reversing lamp

GLASS = Mat((0.04, 0.05, 0.055), 0.04, t='glass', k=5, g=0)
LENSG = Mat((0.5, 0.5, 0.5), 0.04, t='glass', k=6, g=0)
CLEARG = Mat(
    (0.3, 0.3, 0.3), 0.04, t='glass', k=7, g=0
)  # panes carry dust, wiper sweeps and painted strips; lamp glass is fluted; clear covers
for g_ in (GLASS, LENSG, CLEARG):
    g_.gl = 1
MIRR = Mat('#a9b8c4', 0.03, 1, t='plain')


class Model:
    def __init__(s):
        s.parts = []
        s.glass = []
        s.grime = None
        s.lin = None
        s.cur = 0  # cur: loose part being built, 1/2 bumpers 3 bonnet 4 boot 5/6 mirrors 7 roof sign 8/9 plates 11 hubcap 12/13 front doors

    def add(
        s, bm, mat, smooth=38, N=None, uv=None
    ):  # mat: Mat or list indexed by face.material_index; uv: function (points,normals)->uv, or None to use what the shape was built with
        (s.glass if getattr(mat, 'gl', 0) else s.parts).append((bm, mat, smooth, N, uv, s.cur))


def new():
    return bmesh.new()


def xf(bm, m):
    bmesh.ops.transform(bm, matrix=m, verts=bm.verts[:])
    return bm


def rot(ax, a):
    return M.Rotation(a, 4, ax)


def T(x, y, z):
    return M.Translation((x, y, z))


def box(x0, y0, z0, x1, y1, z1, b=0.01, seg=2, taper=None):
    bm = new()
    bmesh.ops.create_cube(bm, size=1)
    xf(bm, T((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2) @ M.Diagonal((abs(x1 - x0), abs(y1 - y0), abs(z1 - z0), 1)))
    if taper:
        for v in bm.verts:
            if v.co.y > (y0 + y1) / 2:
                v.co.x = (x0 + x1) / 2 + (v.co.x - (x0 + x1) / 2) * taper[0]
                v.co.z = (z0 + z1) / 2 + (v.co.z - (z0 + z1) / 2) * taper[1]
    if b:
        bmesh.ops.bevel(
            bm,
            geom=bm.edges[:],
            offset=min(b, 0.48 * min(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))),
            segments=seg,
            profile=0.6,
            affect='EDGES',
            clamp_overlap=True,
        )
    return bm


def pod(s, xa, xb, ya, yb, za, zb, r=0.04):
    """the box over a wheel as one sees it from inside a bus. No wall towards the street and no bottom, or it would hide the wheel"""
    b = box(min(s * xa, s * xb), ya, za, max(s * xa, s * xb), yb, zb, r, 1)
    b.normal_update()
    bmesh.ops.delete(b, geom=[f for f in b.faces if f.normal.x * s > 0.3 or f.normal.y < -0.3], context='FACES')
    return b


def strip(name, l=0.1, n=1):  # one band of the trim layer: repeats every l metres along the shape, n times across it
    i = TRIMS.index(name)
    return lambda a, L: (L / l, 1 - (i + 0.04 + 0.92 * ((a * n) % 1.0001)) / 16)


def putuv(bm, F):  # F: [(face,[(u,v)..])]
    l = bm.loops.layers.uv.new('uv')
    for f, q in F:
        for lp, c in zip(f.loops, q):
            lp[l].uv = c


def lathe(prof, seg=24, m=None, uv=None):  # prof [(r,h)] about local z; uv(a 0..1 round the axis, metres along the profile)
    bm = new()
    R = []
    if uv:
        return lathe_uv(prof, seg, m, uv)
    for r, h in prof:
        R.append(
            [bm.verts.new((math.cos(i / seg * 2 * PI) * r, math.sin(i / seg * 2 * PI) * r, h)) for i in range(seg)]
            if r > 1e-5
            else [bm.verts.new((0, 0, h))]
        )
    for a, b in zip(R, R[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                bm.faces.new((a[0], b[i], b[j]))
            elif len(b) == 1:
                bm.faces.new((a[i], a[j], b[0]))
            else:
                bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return xf(bm, m) if m is not None else bm


def lathe_uv(prof, seg, m, uv):
    bm = new()
    R = []
    F = []
    L = [0]
    for a, b in zip(prof, prof[1:]):
        L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    for r, h in prof:
        R.append(
            [bm.verts.new((math.cos(i / seg * 2 * PI) * r, math.sin(i / seg * 2 * PI) * r, h)) for i in range(seg)]
            if r > 1e-5
            else [bm.verts.new((0, 0, h))]
        )
    for k, (a, b) in enumerate(zip(R, R[1:])):
        for i in range(seg):
            j = (i + 1) % seg
            u0, u1 = i / seg, (i + 1) / seg
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                F.append((bm.faces.new((a[0], b[i], b[j])), [uv(u0, L[k]), uv(u0, L[k + 1]), uv(u1, L[k + 1])]))
            elif len(b) == 1:
                F.append((bm.faces.new((a[i], a[j], b[0])), [uv(u0, L[k]), uv(u1, L[k]), uv(u0, L[k + 1])]))
            else:
                F.append((bm.faces.new((a[i], a[j], b[j], b[i])), [uv(u0, L[k]), uv(u1, L[k]), uv(u1, L[k + 1]), uv(u0, L[k + 1])]))
    putuv(bm, F)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return xf(bm, m) if m is not None else bm


AX = {'x': rot('Y', PI / 2), '-x': rot('Y', -PI / 2), 'y': rot('X', -PI / 2), 'z': M.Identity(4), '-z': rot('Y', PI)}


def spline(P, n=6):
    P = [V(p) for p in P]
    out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return out + [P[-1]]


def tube(P, r, seg=10, closed=False, flat=1, up=V((0, 1, 0)), uv=None):
    P = [V(p) for p in P]
    bm = new()
    R = []
    n = len(P)
    L = [0]
    F = []
    for i in range(n):
        L.append(L[-1] + (P[(i + 1) % n] - P[i]).length)
    for i, p in enumerate(P):
        d = ((P[(i + 1) % n] - P[i - 1]) if closed else (P[min(n - 1, i + 1)] - P[max(0, i - 1)])).normalized()
        u = up if abs(d.dot(up)) < 0.95 else V((1, 0, 0))
        s = d.cross(u).normalized()
        t = s.cross(d).normalized()
        rr = r[i] if isinstance(r, (list, tuple)) else r
        R.append([bm.verts.new(p + s * math.cos(k / seg * 2 * PI) * rr * flat + t * math.sin(k / seg * 2 * PI) * rr) for k in range(seg)])
    for i in range(n if closed else n - 1):
        a, b = R[i], R[(i + 1) % n]
        for k in range(seg):
            f = bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
            if uv:
                F.append((f, [uv(k / seg, L[i]), uv((k + 1) / seg, L[i]), uv((k + 1) / seg, L[i + 1]), uv(k / seg, L[i + 1])]))
    if not closed:
        for r_ in (R[0][::-1], R[-1]):
            f = bm.faces.new(r_)
            if uv:
                F.append((f, [uv(0.5, 0)] * len(r_)))
    if uv:
        putuv(bm, F)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def ltube(md, P, r, seg, name, l, mat, most=2.0):
    """a long rope or hose: cut into lengths, because one piece can only repeat its picture some thirty times"""
    P = [V(p) for p in P]
    run = [P[0]]
    d = 0
    for a, b in zip(P, P[1:]):
        n = max(1, math.ceil((b - a).length / most))
        for i in range(n):
            q = a.lerp(b, (i + 1) / n)
            d += (q - run[-1]).length
            run.append(q)
            if d >= most:
                md.add(tube(run, r, seg, uv=strip(name, l)), mat)
                run = [q]
                d = 0
    if len(run) > 1:
        md.add(tube(run, r, seg, uv=strip(name, l)), mat)


def wiper(md, zz, x, y0, y1, z, k=1):
    """arm and blade parked along the bottom of the glass. Part 10 turns about its spindle in the shader when it rains: uv = the spindle in the plane of the glass. z(y): depth of the glass at a height"""
    L = (y1 - y0) * k
    al = max(0.0, math.atan2(z(y0 + 0.02) - z(y0 + 0.30), 0.28))
    ca, sa = math.cos(al), math.sin(al)
    f = lambda a, b, o: (x + a, y0 + b * ca + o * sa, z(y0) - b * sa + o * ca)
    md.add(lathe([(0.014, -0.006), (0.014, 0.010), (0.009, 0.016), (0, 0.017)], 10, T(*f(0, -0.005, 0.004)) @ AX['z']), TRIM)
    s0 = y0 * ca - z(y0) * sa
    at = lambda P, N: np.tile([x, s0], (len(P), 1))
    A, R_ = TRIM.but(g=0), RUB.but(g=0, t='plastic')
    A.al = R_.al = al
    c0, md.cur = md.cur, 10
    md.add(tube([f(0, 0, 0.016), f(L * 0.45, 0.026, 0.026), f(L * 0.80, 0.044, 0.020)], [0.006, 0.0045, 0.0035], 6), A, 38, None, at)
    md.add(tube([f(L * (0.05 + 1.5 * i / 8), 0.028 + 0.014 * i / 8, 0.0085) for i in range(9)], 0.0055, 5, flat=0.55), R_, 38, None, at)
    md.cur = c0


def grid(rows, close=False, sub=0, mirror=False, caps=False, crease=None):
    """quad cage from rows of points, optional Catmull-Clark subdivision"""
    bm = new()
    G = [[bm.verts.new(p) for p in r] for r in rows]
    m = len(rows[0])
    cl = bm.edges.layers.float.new('crease_edge')
    for i in range(len(G) - 1):
        for j in range(m if close else m - 1):
            k = (j + 1) % m
            bm.faces.new((G[i][j], G[i][k], G[i + 1][k], G[i + 1][j]))
    if caps:
        bm.faces.new(G[0][::-1])
        bm.faces.new(G[-1])
    if mirror:
        g = bm.verts[:] + bm.edges[:] + bm.faces[:]
        r = bmesh.ops.duplicate(bm, geom=g)
        for v in [x for x in r['geom'] if isinstance(x, bmesh.types.BMVert)]:
            v.co.x *= -1
        bmesh.ops.reverse_faces(bm, faces=[x for x in r['geom'] if isinstance(x, bmesh.types.BMFace)])
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
    if crease:
        for e in bm.edges:
            c = crease(e)
            if c:
                e[cl] = c
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if sub:
        bm = subd(bm, sub)
    return bm


def subd(bm, n):
    me = bpy.data.meshes.new('t')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('t', me)
    bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('s', 'SUBSURF')
    s.levels = n
    s.subdivision_type = 'CATMULL_CLARK'
    dg = bpy.context.evaluated_depsgraph_get()
    m2 = o.evaluated_get(dg).to_mesh()
    b = bmesh.new()
    b.from_mesh(m2)
    bpy.data.objects.remove(o)
    return b


def keepN(bm):
    bm.normal_update()
    l = bm.verts.layers.float_vector.new('N')
    for v in bm.verts:
        v[l] = v.normal.copy()
    return bm


PJ = {'x': lambda c: (c.z, c.y), 'z': lambda c: (c.x, c.y), 'y': lambda c: (c.x, c.z)}


def carve(bm, poly, ax, sel):
    """cut a convex 2D outline (seen along an axis) into the skin; returns the faces inside it. sel(face) limits it to one side."""
    pj = PJ[ax]
    xs = [p[0] for p in poly]
    ys = [p[1] for p in poly]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    ar = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(poly, poly[1:] + poly[:1]))
    P = poly if ar > 0 else poly[::-1]
    e = 1e-6

    def cand():
        o = []
        for f in bm.faces:
            if not sel(f):
                continue
            q = [pj(v.co) for v in f.verts]
            if (
                max(a[0] for a in q) < x0 - e
                or min(a[0] for a in q) > x1 + e
                or max(a[1] for a in q) < y0 - e
                or min(a[1] for a in q) > y1 + e
            ):
                continue
            o.append(f)
        return o

    for a, b in zip(P, P[1:] + P[:1]):
        n2 = (b[1] - a[1], a[0] - b[0])
        l = math.hypot(*n2)
        n2 = (n2[0] / l, n2[1] / l)
        co = {'x': V((0, a[1], a[0])), 'z': V((a[0], a[1], 0)), 'y': V((a[0], 0, a[1]))}[ax]
        no = {'x': V((0, n2[1], n2[0])), 'z': V((n2[0], n2[1], 0)), 'y': V((n2[0], 0, n2[1]))}[ax]
        F = cand()
        g = set(F)
        for f in F:
            g.update(f.edges)
            g.update(f.verts)
        bmesh.ops.bisect_plane(bm, geom=list(g), dist=1e-5, plane_co=co, plane_no=no)

    def inside(f):
        c = pj(f.calc_center_median())
        return all((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > -1e-7 for a, b in zip(P, P[1:] + P[:1]))

    return [f for f in cand() if inside(f)]


def rnd(poly, r, n=3):
    """round the corners of an outline"""
    out = []
    k = len(poly)
    for i in range(k):
        p, a, b = V(poly[i]), V(poly[i - 1]), V(poly[(i + 1) % k])
        da = a - p
        db = b - p
        rr = min(r, da.length * 0.45, db.length * 0.45)
        s = p + da.normalized() * rr
        t = p + db.normalized() * rr
        for j in range(n + 1):
            u = j / n
            q = s * (1 - u) ** 2 + p * 2 * u * (1 - u) + t * u * u
            out.append((q[0], q[1]))
    return out


def inset(poly, d):
    k = len(poly)
    ar = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(poly, poly[1:] + poly[:1]))
    s = 1 if ar > 0 else -1
    L = []
    for i in range(k):
        a, b = V(poly[i]), V(poly[(i + 1) % k])
        t = (b - a).normalized()
        n = V((-t[1], t[0])) * s * d
        L.append((a + n, t))
    out = []
    for i in range(k):
        (p, r), (q, s2) = L[i - 1], L[i]
        den = r[0] * s2[1] - r[1] * s2[0]
        if abs(den) < 1e-6:
            out.append((q[0], q[1]))
            continue
        t = ((q[0] - p[0]) * s2[1] - (q[1] - p[1]) * s2[0]) / den
        o = p + r * t
        out.append((o[0], o[1]))
    return out


def circle(cx, cy, r, n=20):
    return [(cx + math.cos(i / n * 2 * PI) * r, cy + math.sin(i / n * 2 * PI) * r) for i in range(n)]


def take(bm, faces, delete=True):
    """copy faces out into their own bmesh (keeps the smooth normals), optionally removing them from the skin"""
    l = bm.verts.layers.float_vector.get('N')
    o = new()
    lo = o.verts.layers.float_vector.new('N')
    mp = {}
    for f in faces:
        vs = []
        for v in f.verts:
            if v not in mp:
                w = o.verts.new(v.co)
                w[lo] = v[l] if l else v.normal
                mp[v] = w
            vs.append(mp[v])
        try:
            o.faces.new(vs)
        except ValueError:
            pass
    if delete:
        bmesh.ops.delete(bm, geom=faces, context='FACES')
    return o


def join(L):
    """several pieces of skin sewn together again, normals kept: the lining of a wall needs the panels that were cut out for lettering and stripes"""
    o = new()
    lo = o.verts.layers.float_vector.new('N')
    for bm in L:
        l = bm.verts.layers.float_vector.get('N')
        mp = {}
        for f in bm.faces:
            vs = []
            for v in f.verts:
                if v not in mp:
                    w = o.verts.new(v.co)
                    w[lo] = v[l] if l else v.normal
                    mp[v] = w
                vs.append(mp[v])
            try:
                o.faces.new(vs)
            except ValueError:
                pass
    bmesh.ops.remove_doubles(o, verts=o.verts[:], dist=0.0006)
    return o


def push(bm, d):
    l = bm.verts.layers.float_vector['N']
    for v in bm.verts:
        v.co += V(v[l]).normalized() * d
    return bm


def rim(bm, depth, out=0):
    """turn the open border of a panel inwards so cut edges have thickness"""
    l = bm.verts.layers.float_vector['N']
    E = [e for e in bm.edges if e.is_boundary]
    r = bmesh.ops.extrude_edge_only(bm, edges=E)
    for v in [x for x in r['geom'] if isinstance(x, bmesh.types.BMVert)]:
        v.co -= V(v[l]).normalized() * depth
    return bm


def gapline(md, bm, poly, ax, sel, w=0.0055, d=0.007):
    ring = carve(bm, poly, ax, sel)
    ins = set(carve(bm, inset(poly, w), ax, sel))
    ring = [f for f in carve(bm, poly, ax, sel) if f not in ins and f.is_valid]
    md.add(push(take(bm, ring), -d), GAP, 180, 'N')


def window(md, bm, poly, ax, sel, frame=TRIM, fw=0.016, depth=0.012, glass='g_side', r=0.03, flip=0, flush=0):
    P = rnd(poly, r) if r else poly
    f = carve(bm, P, ax, sel)
    g = take(bm, f)
    q = take(g, [x for x in g.faces], False)
    if md.lin is not None:
        take(md.lin, carve(md.lin, P, ax, sel))
    # rubber or chrome surround: the ring between the opening and its inset, raised a touch
    ins = carve(g, rnd(inset(poly, fw), max(0.006, r - fw)) if r else inset(poly, fw), ax, lambda f: True)
    s = set(ins)
    ring = take(g, [x for x in g.faces if x not in s], False)
    if md.lin is not None:
        k_ = take(ring, ring.faces[:], False)
        push(k_, -0.036)
        bmesh.ops.reverse_faces(k_, faces=k_.faces[:])
        md.add(k_, frame, 50, None)
    if flush:
        pass  # glued in: no frame outside
    else:
        push(ring, 0.004)
        rim(ring, 0.018 if md.lin is None else 0.040)
        md.add(ring, frame, 50, None)
    if glass:
        gl = take(g, [x for x in (g.faces if flush else ins) if x.is_valid], False)
        push(gl, -depth)
        md.add(gl, GLASS, 180, 'N', paneuv(poly, ax, glass, flip))
    return q


def reg(name):
    L, x, y, w, h = AT[name]
    return x / 1024, 1 - (y + h) / 1024, w / 1024, h / 1024  # u0, v0 (bottom), du, dv


def paneuv(poly, ax, name, flip=0):
    """a pane fills its piece of the sheet: sloping sides are straightened, so dirt hugs every edge. Seen from outside, left to right"""
    k = {'x': (2, 1), 'z': (0, 1), 'y': (0, 2)}[ax]
    q = np.array(poly)
    y0, y1 = q[:, 1].min(), q[:, 1].max()
    u0, v0, du, dv = reg(name)
    ed = [(a, b) for a, b in zip(poly, poly[1:] + poly[:1]) if abs(a[1] - b[1]) > 1e-4]

    def f(P, N):
        a = P[:, k[0]]
        b = np.clip(P[:, k[1]], y0, y1)
        lo = np.full(len(P), 1e9)
        hi = np.full(len(P), -1e9)
        for (xa, ya), (xb, yb) in ed:
            m = (b >= min(ya, yb) - 1e-6) & (b <= max(ya, yb) + 1e-6)
            x = xa + (xb - xa) * (b - ya) / (yb - ya)
            lo = np.where(m, np.minimum(lo, x), lo)
            hi = np.where(m, np.maximum(hi, x), hi)
        t = np.clip((a - lo) / np.maximum(hi - lo, 1e-4), 0, 1)
        s = np.sign(N[:, k[0] if ax == 'y' else {'x': 0, 'z': 2}[ax]].mean() or 1)
        right = (-s if ax == 'x' else s) * (-1 if flip else 1)
        t = t if right > 0 else 1 - t
        return np.stack([u0 + t * du, v0 + np.clip((b - y0) / (y1 - y0), 0, 1) * dv], 1)

    return f


def planuv(name, o, right, up, w, h):
    """flat projection of a w x h m patch round o onto a named piece of a sheet"""
    u0, v0, du, dv = reg(name)
    o, right, up = np.array(o, float), np.array(right, float), np.array(up, float)
    return lambda P, N: np.stack([u0 + np.clip((P - o) @ right / w + 0.5, 0, 1) * du, v0 + np.clip((P - o) @ up / h + 0.5, 0, 1) * dv], 1)


RIGHT = {
    ('x', 1): (0, 0, -1),
    ('x', -1): (0, 0, 1),
    ('z', 1): (1, 0, 0),
    ('z', -1): (-1, 0, 0),
}  # which way is right for somebody looking at that side


def clothuv(m=None, s=0.4, o=(0, 0)):
    """upholstery: across the seat and along it, folded over the edges; m = the piece's own frame"""
    R_ = np.array(m.inverted()) if m is not None else np.eye(4)

    def f(P, N):
        p = P @ R_[:3, :3].T + R_[:3, 3]
        n = np.abs(N @ R_[:3, :3].T)
        ax = n.argmax(1)
        u = np.where(ax == 0, p[:, 2], p[:, 0])
        v = np.where(ax == 1, p[:, 2], p[:, 1])
        return np.stack([u / s + o[0], v / s + o[1]], 1)

    return f


def quad(M_, w, h):
    bm = new()
    bm.faces.new([bm.verts.new(M_ @ V((x * w / 2, y * h / 2, 0))) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    return bm


def face(md, name, M_, w, h, mat):
    """a small printed or painted panel; M_ puts it in place, its front looks along local +z"""
    r, u = M_.to_3x3() @ V((1, 0, 0)), M_.to_3x3() @ V((0, 1, 0))
    md.add(quad(M_, w, h), mat, 180, None, planuv(name, M_.translation, r, u, w, h))


CUTS = {}  # skin -> (skin, panels cut out of it for lettering and stripes): its lining must not have holes there


def cut_(bm, q):
    if q.faces:
        CUTS.setdefault(id(bm), (bm, []))[1].append(take(q, q.faces[:], False))
    return q


def decal(md, bm, name, ax, s, c, w, h, mat, sel, lift=0, round_=False, tilt=0):
    """hand-painted lettering cut into the skin itself, so it lies exactly on the panel. c = centre in the plane seen along ax"""
    P = (
        circle(c[0], c[1], w / 2, 28)
        if round_
        else [(c[0] - w / 2, c[1] - h / 2), (c[0] + w / 2, c[1] - h / 2), (c[0] + w / 2, c[1] + h / 2), (c[0] - w / 2, c[1] + h / 2)]
    )
    q = take(bm, carve(bm, P, ax, sel))
    if not q.faces:
        print('decal missed', name)
        return
    cut_(bm, q)
    if lift:
        push(q, lift)
    o = {'x': (0, c[1], c[0]), 'z': (c[0], c[1], 0)}[ax]
    md.add(q, mat.but(d=AT[name][0], k=2), 180, 'N', planuv(name, o, RIGHT[(ax, s)], (0, 1, 0), w, h))


def rust_(P, wheels, R, yb):
    """0..1 where paint gives way first: sills and the lips of the wheel arches"""
    x, y, z = P.T
    r = np.clip((yb + 0.13 - y) / 0.13, 0, 1) * 0.9
    for zw, wr in wheels:
        e = np.abs(np.hypot(z - zw, y - wr) - (wr + R))
        r = np.maximum(r, np.clip(1 - e / 0.055, 0, 1) * np.clip((y - 0.05) / 0.1, 0, 1))
    return r


def grimer(wheels, zr, yb, arch=0.05, hi=0.55, xs=None):
    """road dirt on a body: a fan thrown back by every wheel, a film along the sills and up the tail. wheels [(z,radius)]"""

    def f(P, N):
        x, y, z = P.T
        m = np.clip((yb + 0.24 - y) / 0.26, 0, 1) * 0.7
        for zw, wr in wheels:
            d = zw - z
            a = np.clip((d - wr * 0.35) / (wr * 0.9), 0, 1) * np.clip((wr * 3.9 - d) / (wr * 2.4), 0, 1)
            h = yb + hi * (0.35 + 0.65 * np.exp(-(((d - wr * 1.5) / (wr * 1.3)) ** 2)))
            m = np.maximum(m, a * np.clip((h - y) / (hi * 0.75), 0, 1))
        m = np.maximum(m, np.clip((zr + 0.40 - z) / 0.40, 0, 1) * np.clip((yb + hi * 1.25 - y) / (hi * 1.1), 0, 1) * 0.75)
        return m, rust_(P, wheels, arch, yb)

    return f


def out(md, ao=True, name=''):
    """gather everything into flat arrays; ambient occlusion, dirt and rust-prone places baked per vertex"""

    def tri(L):
        P = []
        N = []
        M_ = []
        K = []
        UV_ = []
        Q = []
        for ip, (bm, mat, sm, nk, uv, pt) in enumerate(L):
            p0 = len(P)
            bm.normal_update()
            bmesh.ops.triangulate(bm, faces=bm.faces[:])
            cs = math.cos(math.radians(sm))
            nl = bm.verts.layers.float_vector.get('N') if nk == 'N' else None
            ul = bm.loops.layers.uv.get('uv') if uv is None else None
            T_ = []
            for f in bm.faces:
                if f.calc_area() < 1e-9:
                    continue
                m = mat[f.material_index] if isinstance(mat, list) else mat
                for lp in f.loops:
                    v = lp.vert
                    if nl:
                        n = V(v[nl]).normalized()
                    else:
                        n = V((0, 0, 0))
                        for g in v.link_faces:
                            if g.normal.dot(f.normal) >= cs:
                                n += g.normal * g.calc_area()
                        n = n.normalized() if n.length > 1e-9 else f.normal
                    P.append(v.co[:])
                    N.append(n[:])
                    M_.append(m)
                    T_.append(lp[ul].uv[:] if ul else (0, 0))
            k = len(P) - p0
            if not k:
                continue
            U_ = np.array(T_, np.float64).reshape(-1, 2)
            if uv is not None:
                U_ = uv(np.array(P[p0:], np.float64), np.array(N[p0:], np.float64))
            UV_.append(U_)
            Q += [(pt, ip + 1)] * k
            K += [max(m.k, 1) if (uv is not None or ul) and m.k < 1 else m.k for m in M_[p0:]]
        return (
            np.array(P, np.float32).reshape(-1, 3),
            np.array(N, np.float32).reshape(-1, 3),
            M_,
            np.array(K, np.int32),
            (np.concatenate(UV_) if UV_ else np.zeros((0, 2))).astype(np.float32),
            np.array(Q, np.int32).reshape(-1, 2),
        )

    P, N, MT, K, U_, PT = tri(md.parts)
    GP, GN, GM, GK, GU, GQ = tri(md.glass)
    A = np.ones(len(P), np.float32)
    if ao:
        key = np.round(np.concatenate([P, N * 0.5], 1), 3)
        u, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
        inv = inv.reshape(-1)
        t = BVHTree.FromPolygons([tuple(p) for p in P], [(i, i + 1, i + 2) for i in range(0, len(P), 3)])
        rng = np.random.default_rng(3)
        D = rng.normal(size=(26, 3))
        D /= np.linalg.norm(D, axis=1)[:, None]
        a = np.empty(len(u))
        for k, i in enumerate(ix):
            p, n = V(P[i]), V(N[i])
            h = 0
            w = 0
            for d in D:
                d = V(d)
                c = d.dot(n)
                if c < 0:
                    d = -d
                    c = -c
                w += c
                q = p + n * 0.006 + d * 0.004
                hit = t.ray_cast(q, d, 1.1)
                if hit[0] is not None:
                    h += c * (1 - 0.55 * hit[3] / 1.1)
                elif d.y < -0.05 and p.y < 0.9:
                    h += c * 0.55 * min(1, -d.y * 1.6) * max(0, 1 - p.y / 0.95)  # the road darkens the underside
            a[k] = 1 - h / w
        A = np.clip(a[inv], 0.04, 1).astype(np.float32)
        mn = np.array([getattr(m, 'amin', 0.0) for m in MT], np.float32)
        A = np.maximum(A, mn)  # amin: lit by a lamp of its own, or seen when a door opens
    G = np.zeros((len(P), 2), np.float32)
    if md.grime is not None:
        mu, ru = md.grime(P.astype(np.float64), N.astype(np.float64))
        g = np.array([m.g for m in MT], np.float32)
        G = np.stack([mu * g, ru * g * np.array([1.0 if m.p else 0.0 for m in MT])], 1).astype(np.float32)
    al = np.array([getattr(m, 'al', -1.0) for m in MT], np.float32)
    w = al >= 0
    b = np.clip(np.round(al[w] / (PI / 2) * 255), 0, 255)
    G[w] = np.stack([np.floor(b / 16) / 15, (b % 16) / 15], 1)  # wipers carry the slope of their glass where others carry dirt
    print(name, 'tris', len(P) // 3, 'glass', len(GP) // 3, 'ao mean', round(float(A.mean()), 2), flush=True)
    C = lambda L: np.array([m.c for m in L], np.float32).reshape(-1, 3)
    S = lambda L, q: np.array(
        [(m.l, m.r, m.m, m.p, TX.index(m.t), TX.index(m.d) if m.d else 0, m.w, k) for m, k in zip(L, q)], np.float32
    ).reshape(-1, 8)
    return dict(
        p=P, n=N, c=C(MT), s=S(MT, PT[:, 0]), k=K, u=U_, a=A, g=G, gp=GP, gn=GN, gc=C(GM), gs=S(GM, GQ[:, 0] * 0), gk=GK, gu=GU, gq=GQ[:, 1]
    )  # gq: pane number, from 1


def thinner(bm, ratio):
    me = bpy.data.meshes.new('t')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('t', me)
    bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('d', 'DECIMATE')
    s.decimate_type = 'COLLAPSE'
    s.ratio = ratio
    m2 = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    b = bmesh.new()
    b.from_mesh(m2)
    bpy.data.objects.remove(o)
    return b


def lining(bm, d, mat, md, thin=0):
    """inner skin, so open shells look solid from inside. thin: merge faces that differ by less than so many degrees"""
    if not bm.faces:
        return
    if id(bm) in CUTS:
        bm = join([bm] + CUTS[id(bm)][1])
    c = take(bm, bm.faces[:], False)
    if thin:  # merging flat parts loses walls that have windows in them: then thin the mesh by collapsing edges instead
        c.normal_update()
        a0 = sum(f.calc_area() for f in c.faces)
        bmesh.ops.dissolve_limit(c, angle_limit=math.radians(thin), verts=c.verts[:], edges=c.edges[:], use_dissolve_boundaries=False)
        bmesh.ops.triangulate(c, faces=c.faces[:])
        a1 = sum(f.calc_area() for f in c.faces)
        if a1 < 0.985 * a0:
            n0 = len(c.faces)
            c.free()
            c = take(bm, bm.faces[:], False)
            bmesh.ops.triangulate(c, faces=c.faces[:])
            n1 = len(c.faces)
            c = thinner(c, max(0.12, min(0.5, 700 / n1)))
            print(
                'lining: walls were lost by merging (%.0f%% left), collapsed instead: %d -> %d triangles'
                % (a1 / a0 * 100, n1, len(c.faces)),
                flush=True,
            )
    push(c, -d)
    l = c.verts.layers.float_vector['N']
    for v in c.verts:
        v[l] = -V(v[l])
    bmesh.ops.reverse_faces(c, faces=c.faces[:])
    md.add(c, mat, 180, 'N')


def rrect(w, zf, zr, r, k=5, mz=8, mx=4):
    P = []
    c = lambda x, z, a: [(x + math.cos(a + i / k * PI / 2) * r, z + math.sin(a + i / k * PI / 2) * r) for i in range(k + 1)]

    def seg(a, b, n):
        return [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n)]

    A, B, C, D = c(w - r, zf - r, 0), c(-w + r, zf - r, PI / 2), c(-w + r, zr + r, PI), c(w - r, zr + r, 1.5 * PI)
    for a, b, n in ((A, B, mx), (B, C, mz), (C, D, mx), (D, A, mz)):
        P += a + seg(a[-1], b[0], n)
    return P


def sring(y, zf, zr, w, N=40, nf=3.0, nr=6.0, tp=0.0):
    zc = (zf + zr) / 2
    hz = (zf - zr) / 2
    R = []
    for i in range(N):
        a = (i + 0.5) / N * 2 * PI
        c, s = math.cos(a), math.sin(a)
        n = nf if s > 0 else nr
        k = math.copysign(abs(s) ** (2 / n), s)
        x = math.copysign(abs(c) ** (2 / n), c) * w
        if k > 0:
            x *= 1 - tp * k * k
        R.append((x, y, zc + k * hz))
    return R


def sweep(P, prof, closed=False, side=None):
    """sweep a 2D profile [(across,out)] along points; 'side' is the constant across direction"""
    P = [V(p) for p in P]
    n = len(P)
    bm = new()
    R = []
    for i, p in enumerate(P):
        d = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized()
        s = V(side or (1, 0, 0))
        o = s.cross(d).normalized()
        R.append([bm.verts.new(p + s * a + o * b) for a, b in prof])
    k = len(prof)
    for a, b in zip(R, R[1:]):
        for i in range(k):
            bm.faces.new((a[i], a[(i + 1) % k], b[(i + 1) % k], b[i]))
    bm.faces.new(R[0][::-1])
    bm.faces.new(R[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def capbm(bm, yk):
    E = [e for e in bm.edges if e.is_boundary and yk(e.verts[0].co.y)]
    bmesh.ops.holes_fill(bm, edges=E, sides=0)
    return bm
