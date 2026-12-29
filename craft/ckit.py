"""Modelling kit for helicopters and boats. Works directly in game axes: +x left, +y up, +z forward, metres.
Taken from veh/kit.py and extended: every material names what it is made of, and every vertex carries a texture coordinate"""

import bpy, bmesh, math, numpy as np
from mathutils import Vector as V, Matrix as M
from mathutils.bvhtree import BVHTree

PI = math.pi
# what a vertex is made of (last byte of aSrf): a tiling sheet of the city's own texture array, a painted atlas under lacquer, a lamp, a matt atlas, a lit atlas
KIT, SKIN, LAMP, ATLAS, GLOW, CLOTH = 0, 1, 2, 3, 4, 5
LAY = dict(
    plain=0,
    concrete=1,
    sandstone=2,
    basalt=3,
    corrugated=4,
    wood=5,
    tile=6,
    plaster=7,
    brick=8,
    mossy=9,
    stone=10,
    metal=11,
    paver=12,
    promen=13,
    grass=14,
    sand=15,
    bark=16,
    palm=17,
)


class Mat:
    """c colour (sRGB), r roughness, m metal, k kind, l layer name or lamp number, um function (p,n)->(u,v) in the atlas, keep: survives in the far model"""

    def __init__(s, c, r=0.5, m=0, k=KIT, l='metal', um=None, keep=0, rot=0):
        s.c = c if isinstance(c, tuple) else tuple(int(c[i : i + 2], 16) / 255 for i in (1, 3, 5))
        s.r = r
        s.m = m
        s.k = k
        s.l = LAY[l] if isinstance(l, str) else l
        s.um = um
        s.keep = keep
        s.rot = rot


BLACKP = Mat('#121214', 0.32)
STEEL = Mat('#8d9296', 0.32, 0.9)
ALU = Mat('#b9bec2', 0.30, 0.85)
CHR = Mat('#d9dde0', 0.12, 1)
TRIM = Mat('#17181a', 0.62)
RUB = Mat('#141415', 0.88, l='plain')
DARK = Mat('#060607', 0.9, l='plain')
GAP = Mat('#040405', 0.95, l='plain')
VINYLB = Mat('#1c1c20', 0.55, l='plain')
GLASS = 'glass'


class Model:
    def __init__(s):
        s.parts = []
        s.glass = []
        s.info = {}

    def add(s, bm, mat, smooth=38, N=None):
        (s.glass if mat == GLASS else s.parts).append((bm, mat, smooth, N))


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


def lathe(prof, seg=24, m=None):  # prof [(r,h)] about local z
    bm = new()
    R = []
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


def tube(P, r, seg=10, closed=False, flat=1, up=V((0, 1, 0))):
    P = [V(p) for p in P]
    bm = new()
    R = []
    n = len(P)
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
            bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    if not closed:
        bm.faces.new(R[0][::-1])
        bm.faces.new(R[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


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


def window(md, bm, poly, ax, sel, frame=TRIM, fw=0.016, depth=0.012, glass=True, r=0.03):
    P = rnd(poly, r) if r else poly
    f = carve(bm, P, ax, sel)
    g = take(bm, f)
    q = take(g, [x for x in g.faces], False)
    # rubber or chrome surround: the ring between the opening and its inset, raised a touch
    ins = carve(g, rnd(inset(poly, fw), max(0.006, r - fw)) if r else inset(poly, fw), ax, lambda f: True)
    s = set(ins)
    ring = take(g, [x for x in g.faces if x not in s], False)
    push(ring, 0.004)
    rim(ring, 0.018)
    md.add(ring, frame, 50, None)
    if glass:
        gl = take(g, [x for x in ins if x.is_valid], False)
        push(gl, -depth)
        md.add(gl, GLASS, 180, 'N')
    return q


def boxuv(p, n, rot=0):
    """metres, projected along the dominant axis: the game divides by the sheet's own size"""
    a = abs(n[0])
    b = abs(n[1])
    c = abs(n[2])
    u, v = (p[2], p[1]) if a >= b and a >= c else ((p[2], p[0]) if b >= c else (p[0], p[1]))
    return (v, u) if rot else (u, v)


def flat(L):
    """parts -> flat triangle arrays"""
    P = []
    N = []
    C = []
    S = []
    U = []
    F = []
    for bm, mat, sm, nk in L:
        bm.normal_update()
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        cs = math.cos(math.radians(sm))
        nl = bm.verts.layers.float_vector.get('N') if nk == 'N' else None
        for f in bm.faces:
            if f.calc_area() < 1e-9:
                continue
            m = mat[f.material_index] if isinstance(mat, list) else mat
            fn = f.normal
            for v in f.verts:
                if nl:
                    n = V(v[nl]).normalized()
                else:
                    n = V((0, 0, 0))
                    for g in v.link_faces:
                        if g.normal.dot(fn) >= cs:
                            n += g.normal * g.calc_area()
                    n = n.normalized() if n.length > 1e-9 else fn
                P.append(v.co[:])
                N.append(n[:])
                if m != GLASS:
                    C.append(m.c)
                    S.append((m.l, m.r, m.m, m.k))
                    U.append(m.um(v.co, n) if m.um else boxuv(v.co, fn, m.rot))
    return P, N, C, S, U


def out(md, ao=True, name='', ground=0, reach=1.1, rays=26):
    P, N, C, S, U = flat(md.parts)
    GP, GN, _, _, _ = flat(md.glass)
    P = np.array(P, np.float32)
    N = np.array(N, np.float32)
    C = np.array(C, np.float32)
    S = np.array(S, np.float32)
    U = np.array(U, np.float32)
    A = np.ones(len(P), np.float32)
    if ao:
        key = np.round(np.concatenate([P, N * 0.5], 1), 3)
        u, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
        inv = inv.reshape(-1)
        t = BVHTree.FromPolygons([tuple(p) for p in P], [(i, i + 1, i + 2) for i in range(0, len(P), 3)])
        rng = np.random.default_rng(3)
        D = rng.normal(size=(rays, 3))
        D /= np.linalg.norm(D, axis=1)[:, None]
        a = np.empty(len(u))
        D = [V(d) for d in D]
        for k, i in enumerate(ix):
            p, n = V(P[i]), V(N[i])
            h = 0
            w = 0
            for d in D:
                c = d.dot(n)
                if c < 0:
                    d = -d
                    c = -c
                w += c
                hit = t.ray_cast(p + n * 0.006 + d * 0.004, d, reach)
                if hit[0] is not None:
                    h += c * (1 - 0.55 * hit[3] / reach)
                elif ground and d.y < -0.05 and p.y < ground:
                    h += c * 0.45 * min(1, -d.y * 1.6) * max(0, 1 - p.y / ground)
            a[k] = 1 - h / w
        A = np.clip(a[inv], 0.05, 1).astype(np.float32)
    print(name, 'tris', len(P) // 3, 'glass', len(GP) // 3, 'ao mean', round(float(A.mean()), 2), flush=True)
    return dict(p=P, n=N, c=C, s=S, a=A, u=U, gp=np.array(GP, np.float32).reshape(-1, 3), gn=np.array(GN, np.float32).reshape(-1, 3))


def loft(rows, caps=True, close=True, sub=0):
    return grid(rows, close=close, caps=caps, sub=sub)


def joinbm(L):
    """several meshes in one"""
    o = new()
    for b in L:
        me = bpy.data.meshes.new('j')
        b.to_mesh(me)
        o.from_mesh(me)
        bpy.data.meshes.remove(me)
        b.free()
    return o


def cat(P, t):
    """Catmull-Rom through rows of numbers at t in 0..n-1"""
    n = len(P)
    i = min(n - 2, max(0, int(math.floor(t))))
    f = t - i
    a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(n - 1, i + 2)]
    return [
        0.5 * ((2 * q) + (r - p) * f + (2 * p - 5 * q + 4 * r - s) * f * f + (3 * q - p - 3 * r + s) * f**3)
        for p, q, r, s in zip(a, b, c, d)
    ]


def interp(T, x):
    """piecewise linear table [(x,y..)]"""
    if x <= T[0][0]:
        return T[0][1:]
    for a, b in zip(T, T[1:]):
        if x <= b[0]:
            f = (x - a[0]) / (b[0] - a[0])
            return tuple(p + (q - p) * f for p, q in zip(a[1:], b[1:]))
    return T[-1][1:]


def side(s, xmin=0.3):
    return lambda f: (f.calc_center_median().x * s > xmin)


front = lambda z: (lambda f: f.calc_center_median().z > z)
rear = lambda z: (lambda f: f.calc_center_median().z < z)
top = lambda y: (lambda f: f.calc_center_median().y > y)
below = lambda y: (lambda f: f.calc_center_median().y < y)


def probe(bm):
    t = BVHTree.FromBMesh(bm)

    def x(z, y, s=1):
        h = t.ray_cast(V((s * 3, y, z)), V((-s, 0, 0)), 4)
        return abs(h[0].x) if h[0] else 0.6

    def zz(x_, y, s=1):
        h = t.ray_cast(V((x_, y, s * 8)), V((0, 0, -s)), 16)
        return h[0].z if h[0] else 0

    def yy(x_, z, s=1):
        h = t.ray_cast(V((x_, s * 6, z)), V((0, -s, 0)), 12)
        return h[0].y if h[0] else 0

    return x, zz, yy


def lining(bm, d, mat, md):
    """inner skin, so open shells look solid from inside"""
    if not bm.faces:
        return
    c = take(bm, bm.faces[:], False)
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


def thin(bm, deg=1.0):
    """merge the slivers that cutting leaves behind: faces that lie flat together become one; edges and smooth normals stay"""
    a = sum(len(f.verts) - 2 for f in bm.faces)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(deg), use_dissolve_boundaries=False, verts=bm.verts[:], edges=bm.edges[:])
    return bm
