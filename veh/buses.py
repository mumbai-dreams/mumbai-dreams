"""fourth group: the buses of an Indian city and its highways. One way of building the skin (ring by ring, the window edges are lines of the mesh, so hardly anything has to be cut) and several bodies made with it. Invented operators, names and liveries only"""

from fleet3 import *

SEATX = Mat((1, 1, 1), 0.55, 0, 0.4, t='rexine', g=0)
BLK = Mat('#08090b', 0.07, 0, 0.8)
FRAME = Mat('#a4a9ab', 0.38, 0.7)
CEIL = Mat('#d6d3c6', 0.6, t='panel', g=0)
CEIL.amin = 0.30
STR = Mat('#a01b15', 0.24, 0, 0.8)
STY = Mat('#e6c878', 0.28, 0, 0.8)
ROOF = Mat('#c9c6ba', 0.5, 0, 0.8)
EVR = Mat('#b4121c', 0.16, 0, 0.8)
BRD = Mat((1, 1, 1), 0.42, t='decalE', k=3, g=0.3)  # a painted board with a lamp behind it
PAINT = PAINT.but(amin=0.76)
YELP = YELP.but(amin=0.76)
CREAM = CREAM.but(amin=0.70)  # occlusion belongs to single points here: on a coarse skin it must not smear over half a metre of panel
for m_ in (STR, STY, ROOF, EVR):
    m_.amin = 0.74


def wellx(md, z, wr, R, w0, w, yb):
    """inside of a wheel arch: exactly as wide as the hole in the skin, closed towards the middle"""
    for s in (1, -1):
        P = [(R, yb)] + [(math.cos(a) * R, wr + math.sin(a) * R) for a in [i / 12 * PI for i in range(13)]] + [(-R, yb)]
        bm = new()
        A = [[bm.verts.new((s * x, y, z + c)) for c, y in P] for x in (w0, w)]
        for i in range(len(P) - 1):
            bm.faces.new((A[0][i], A[0][i + 1], A[1][i + 1], A[1][i]))
        bm.normal_update()
        c = V((0, wr, z))
        (
            bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
            if sum((V((f.calc_center_median().x, wr, z)) - f.calc_center_median()).dot(f.normal) for f in bm.faces) < 0
            else None
        )
        q = new()
        q.faces.new([q.verts.new((s * w0, y, z + c_)) for c_, y in P])
        md.add(bm, DARK.but(c='#121214'), 30)
        md.add(facing(q, (s, 0, 0)), DARK, 20)


def mask_(B, ys, sel):
    """straight edges for a change of colour"""
    for y in ys:
        cutat(B, (0, y, 0), (0, 1, 0), sel)


def ring_(r, xs, xr, zs, kf, kr):
    """one line round the body: left front corner, front, right front corner, right side, back, left side. r = height, half width, front, back, corner radii, bow of the front"""
    y, w, zf, zr, rf, rr, bow = r
    zb = lambda x: zf - bow * (abs(x) / w) ** 2.4
    sl = lambda x: bow * 2.4 * (abs(x) / w) ** 1.4 / w * (1 if x > 0 else -1)
    cx = w - rf
    cz = zb(cx) - rf
    L = []
    for i in range(kf + 1):
        a = i / kf * PI / 2
        L.append((cx + math.cos(a) * rf, cz + math.sin(a) * rf, math.cos(a), math.sin(a)))
    for x in xs:
        n = V((sl(x), 0, 1)).normalized()
        L.append((x, zb(x), n.x, n.z))
    for i in range(kf + 1):
        a = PI / 2 + i / kf * PI / 2
        L.append((-cx + math.cos(a) * rf, cz + math.sin(a) * rf, math.cos(a), math.sin(a)))
    for z in zs:
        L.append((-w, z, -1, 0))
    for i in range(kr + 1):
        a = PI + i / kr * PI / 2
        L.append((-(w - rr) + math.cos(a) * rr, zr + rr + math.sin(a) * rr, math.cos(a), math.sin(a)))
    for x in xr:
        L.append((x, zr, 0, -1))
    for i in range(kr + 1):
        a = 1.5 * PI + i / kr * PI / 2
        L.append((w - rr + math.cos(a) * rr, zr + rr + math.sin(a) * rr, math.cos(a), math.sin(a)))
    for z in reversed(zs):
        L.append((w, z, 1, 0))
    return [(x, y, z) for x, z, _, _ in L], [(a, b) for _, _, a, b in L]


def corner_(r):
    y, w, zf, zr, rf, rr, bow = r
    return zf - bow * (abs(w - rf) / w) ** 2.4 - rf


def lean_(r, zs, k):
    """lines of the side for one height: where the front slopes, the first k of them lean back with it"""
    e = corner_(r) - 0.05
    q = r[3] + r[5] + 0.04
    z = list(zs)
    while z[k] > e - 0.15 and k < len(z) - 3:
        k += 1
    a = z[k]
    if z[0] > e:
        z = [a + (v - a) * (e - a) / (z[0] - a) if v > a else v for v in z]
    if z[-1] < q:
        b = z[-3]
        z = [b + (v - b) * (q - b) / (z[-1] - b) if v < b else v for v in z]
    return z


def skin_(rows, xs, xr, zs, kf=4, kr=2, lid=True, k=3):
    """the whole skin with exact normals. xs: lines of the front from left to right, xr: of the back from right to left, zs: of the sides from front to back"""
    R = [ring_(r, xs, xr, lean_(r, zs, k), kf, kr) for r in rows]
    bm = new()
    l = bm.verts.layers.float_vector.new('N')
    G = [[bm.verts.new(p) for p in P] for P, _ in R]
    m = len(G[0])
    n = len(G)
    O = V((0, 0, 0))
    U = V((0, 1, 0))
    for i in range(n):
        for j in range(m):
            p = G[i][j].co
            h = R[i][1][j]
            h = V((h[0], 0, h[1])).normalized()
            a = (p - G[i - 1][j].co).normalized() if i else O
            b = (G[i + 1][j].co - p).normalized() if i < n - 1 else O
            t = (a + b).normalized()
            G[i][j][l] = (h * t.y - U * t.dot(h)).normalized()
    for i in range(n - 1):
        for j in range(m):
            k = (j + 1) % m
            bm.faces.new((G[i][j], G[i][k], G[i + 1][k], G[i + 1][j]))
    if lid:
        g = G[-1]
        a0 = 2 * (kf + 1) + len(xs)
        nz = len(zs)
        b0 = a0 + nz + 2 * (kr + 1) + len(xr)
        L = [b0 + nz - 1 - i for i in range(nz)]
        for i in range(nz - 1):
            bm.faces.new((g[L[i]], g[a0 + i], g[a0 + i + 1], g[L[i + 1]]))
        bm.faces.new([g[L[0]]] + g[:a0] + [g[a0]])
        bm.faces.new([g[a0 + nz - 1]] + g[a0 + nz : b0] + [g[L[-1]]])
        for v in g:
            v[l] = U
    bm.normal_update()
    bad = [f for f in bm.faces if sum((V(v[l]) for v in f.verts), V((0, 0, 0))).dot(f.normal) < 0]
    if bad:
        bmesh.ops.reverse_faces(bm, faces=bad)
    bm.normal_update()
    return bm


def knock(bm, L):
    """old knocks, hammered out badly: (x, y, z, radius, depth)"""
    l = bm.verts.layers.float_vector['N']
    for v in bm.verts:
        n = V(v[l])
        d = 0
        g = V((0, 0, 0))
        for x, y, z, r, h in L:
            q = v.co - V((x, y, z))
            e = q.length_squared / (r * r)
            if e < 6:
                k = h * math.exp(-e)
                d += k
                g += q * (-2 * k / (r * r))
        if d:
            g -= n * g.dot(n)
            v.co -= n * d
            v[l] = (n + g).normalized()
    return bm


def win(md, B, s, z0, z1, y0, y1, x, frame=FRAME, fw=0.026, dp=0.014, glass='g_win', bars=(), mid=True, zt=None, flush=0):
    """a side window in its frame: sliding halves with a rail between them, iron bars against elbows and heads"""
    window(md, B, [(z0, y0), (z0 if zt is None else zt, y1), (z1, y1), (z1, y0)], 'x', side(s, 0.5), frame, fw, dp, glass, r=0, flush=flush)
    zm = (z0 + z1) / 2  # zt: a leaning front post
    if mid:
        md.add(box(s * (x - 0.012) - 0.007, y0 + 0.01, zm - 0.015, s * (x - 0.012) + 0.007, y1 - 0.01, zm + 0.015, 0), frame)
    for y in bars:
        md.add(tube([(s * (x + 0.004), y, z0 + 0.005), (s * (x + 0.004), y, z1 - 0.005)], 0.0075, 5), BAR)


def polyz(P, z):
    q = new()
    q.faces.new([q.verts.new((x, y, z)) for x, y in P])
    return q


def pane(md, x, za, zb, ya, yb, s=1, glass='g_side', mat=GLASS):
    q = new()
    q.faces.new([q.verts.new((s * x, b, a)) for a, b in ((za, ya), (zb, ya), (zb, yb), (za, yb))])
    md.add(facing(q, (s, 0, 0)), mat, 180, None, paneuv([(za, ya), (za, yb), (zb, yb), (zb, ya)], 'x', glass))


def leaf_(md, x, za, zb, ya, yb, part, frame, low=0, kick=None, s=1):
    """a door leaf of glass in its frame, za..zb along the bus (za behind). low: height of a closed panel at the bottom"""
    c0, md.cur = md.cur, part
    t = 0.034
    X = lambda a, b: (min(s * (x - a), s * (x - b)), max(s * (x - a), s * (x - b)))
    xa, xb = X(0, t)
    w = 0.042
    yl = max(ya + 0.07, low)
    for a, b, c, d in ((za, zb, yb - w, yb), (za, za + w, yl, yb - w), (zb - w, zb, yl, yb - w)):
        md.add(box(xa, c, a, xb, d, b, 0), frame)
    md.add(box(xa, ya, za, xb, yl, zb, 0.006, 1), kick or frame)
    pane(md, x - 0.016, za + w, zb - w, yl, yb - w, s)
    md.add(tube([(s * (x - t - 0.03), ya + 0.75, zb - 0.10), (s * (x - t - 0.03), ya + 1.30, zb - 0.10)], 0.011, 6), POLEY)
    md.cur = c0


def rl(md, x, y, z, r, s=1, kind='head', ring=CHR):
    """a round lamp, light enough to be used by the dozen"""
    m = T(x, y, z) @ AX['z' if s > 0 else '-z']
    if kind == 'head':
        md.add(lathe([(r * 1.16, -0.02), (r * 1.16, 0.016), (r * 1.04, 0.030), (r * 0.96, 0.014), (r * 0.95, -0.004)], 18, m), ring)
        md.add(facing(lathe([(r * 0.97, 0.008), (r * 0.72, -0.008), (0, -0.016)], 16, m), (0, 0, s)), BOWL)
        md.add(lathe([(r * 0.32, -0.010), (r * 0.28, 0.010), (0, 0.018)], 10, m), HEAD)
        md.add(keepN(lathe([(r * 0.98, 0.018), (r * 0.55, 0.042), (0, 0.050)], 16, m)), LENSG, 180, 'N', lensuv(x, y, r))
    else:
        md.add(lathe([(r * 1.2, -0.01), (r * 1.2, 0.014), (r * 1.02, 0.022)], 14, m), ring)
        md.add(
            lathe([(r * 1.02, 0.012), (r * 0.7, 0.036), (0, 0.042)], 12, m),
            {'tail': TAIL, 'ind': INDL if x > 0 else INDR, 'rev': REV, 'mark': SIGNL}[kind],
        )


def arches(md, B, Z, wr, w, lip=0.10, inner=0.86, mat=TRIM):
    for z in Z:
        wellx(md, z, wr, wr + lip, inner, w - 0.004, min(v.co.y for v in B.verts) + 0.01)
        for s in (1, -1):
            take(B, carve(B, circle(z, wr, wr + lip, 20), 'x', side(s, 0.5)))
            md.add(
                tube(
                    [
                        (s * (w + 0.003), max(wr + math.sin(a) * (wr + lip), 0.24), z + math.cos(a) * (wr + lip))
                        for a in [-0.10 + i / 14 * (PI + 0.20) for i in range(15)]
                    ],
                    0.018,
                    6,
                ),
                mat,
            )


def cab(md, X, fl, zd, hump=0, dash='d_bus'):
    """driver's place for a floor at height fl: cowl, dials, wheel, seat, lever. zd: the face of the cowl"""
    md.add(box(X - 0.40, fl, zd, X + 0.42, fl + 0.80, zd + 0.40, 0.05, 2), VINYLB)
    steer(md, X, fl + 0.86, zd - 0.06, 0.24, 0.75)
    face(md, dash, T(X + 0.02, fl + 0.74, zd - 0.005) @ rot('X', 0.30) @ AX['-z'], 0.46, 0.197, PIC)
    face(md, 'd_sw', T(X + 0.02, fl + 0.57, zd - 0.003) @ AX['-z'], 0.36, 0.09, PIC)
    md.add(box(X - 0.24, fl + 0.28, zd - 0.76, X + 0.24, fl + 0.42, zd - 0.32, 0.04, 2), SEATB)
    md.add(box(X - 0.24, fl + 0.40, zd - 0.80, X + 0.24, fl + 1.02, zd - 0.70, 0.04, 2), SEATB)
    md.add(box(X - 0.10, fl, zd - 0.62, X + 0.10, fl + 0.28, zd - 0.42, 0), DARK)
    if hump:
        md.add(box(0.02, fl, zd - 0.73, 0.56, fl + hump, zd + 0.28, 0.08, 2), VINYLB.but(t='rexine'))
        md.add(tube([(X + 0.40, fl, zd - 0.23), (X + 0.38, fl + 0.50, zd - 0.20)], 0.011, 6), STEEL.but(g=0))
        md.add(
            lathe([(0, -0.03), (0.028, -0.005), (0.020, 0.024), (0, 0.03)], 8, T(X + 0.38, fl + 0.52, zd - 0.20) @ AX['y']), TRIM.but(g=0)
        )
    md.drv = [X, round(fl + 0.42, 3), round(zd - 0.58, 3)]
    md.wheelS = [X, round(fl + 0.86, 3), round(zd - 0.06, 3), 0.24, 0.62]


def mirrors(md, w, y, z, arm=0.24, h=0.44, drop=0.10, mat=TRIM):
    for s in (1, -1):
        md.cur = 5 if s > 0 else 6
        A = spline(
            [(s * (w - 0.03), y + drop, z - 0.10), (s * (w + arm * 0.6), y + drop + 0.05, z + 0.10), (s * (w + arm), y - 0.02, z + 0.15)], 4
        )
        md.add(tube(A, 0.014, 6), mat)
        x = s * (w + arm)
        md.add(box(x - 0.10, y - h, z + 0.11, x + 0.10, y, z + 0.17, 0.028, 2), mat)
        md.add(box(x - 0.085, y - h + 0.02, z + 0.106, x + 0.085, y - 0.02, z + 0.1085, 0), MIRR)
        md.cur = 0


def poly_(md, B, P, sel, mat, ax='z', d=0.0):  # a flat patch of the skin in another material
    q = cut_(B, take(B, carve(B, P, ax, sel)))
    if d:
        push(q, d)
    if q.faces:
        md.add(q, mat, 180, 'N')


def floor_(md, xa, xb, fl, za, zb, wb, R, mat, inner=0.60, d=0.05):
    """the floor from za (back) to zb, xa..xb, narrow where the wheels turn"""
    c = [za] + [v for z in sorted(wb) for v in (z - R - 0.03, z + R + 0.03) if za < v < zb] + [zb]
    for a, b in zip(c, c[1:]):
        n = any(abs((a + b) / 2 - z) < R for z in wb)
        u, v = (max(xa, -inner), min(xb, inner)) if n else (xa, xb)
        if v - u > 0.05:
            md.add(box(u, fl - d, a, v, fl, b, 0), mat)


def pods(md, L, ya, yb, r, xo, mat=None):
    """the boxes over the wheels, seen from inside: [(z, where they begin)]. No wall towards the street and no bottom, or they would hide the wheels"""
    for z, x in L:
        for s in (1, -1):
            md.add(pod(s, x, xo, ya, yb, z - r, z + r), mat or VINYLB.but(c='#3a3d42'))


def hole(md, B, P, ax, sel):
    """an opening, in the skin and in its lining"""
    take(B, carve(B, P, ax, sel))
    take(md.lin, carve(md.lin, P, ax, sel))


def inner(md, d, mat, y0):
    """the lining, from the clean copy of the skin; nobody sees it below the floor"""
    F = [f for f in md.lin.faces if max(v.co.y for v in f.verts) < y0]
    bmesh.ops.delete(md.lin, geom=F, context='FACES')
    lining(md.lin, d, mat, md)


def paint_(md, B, f):
    """give every face left in the skin its colour: f(centre) -> material"""
    G = {}
    for x in B.faces:
        G.setdefault(id(f(x.calc_center_median())), (f(x.calc_center_median()), []))[1].append(x)
    for m, F in G.values():
        md.add(take(B, [x for x in F if x.is_valid]), m, 180, 'N')


def strip_(md, x, y, z0, z1, n, w=0.05, mat=LIT):
    for i in range(n):
        a = z0 + (z1 - z0) * (i + 0.12) / n
        b = z0 + (z1 - z0) * (i + 0.88) / n
        md.add(box(x - w, y, min(a, b), x + w, y + 0.02, max(a, b), 0), mat)


def rails(md, X, y, zs, za, zb, top):
    """rail along the ceiling, poles, a few straps"""
    for x in X:
        md.add(tube([(x, y, za), (x, y, zb)], 0.013, 6), CHR)
        for z in zs:
            md.add(tube([(x, y - 1.52, z), (x, top, z)], 0.015, 6), POLEY)
        n = int(abs(za - zb) / 0.9)
        for i in range(n):
            z = za + (zb - za) * (i + 0.5) / n
            md.add(tube([(x, y, z), (x, y - 0.13, z)], 0.007, 4), TRIM)
            md.add(tube([(x, y - 0.13 + dy, z + dz) for dz, dy in ((0, 0.004), (0.045, -0.075), (-0.045, -0.075))], 0.007, 4, True), POLEY)


def bseat():
    """two rows of two and two on a frame of tubes, floor at height 0. Every bus takes as many blocks as it is long, in its own colour"""
    md = Model()
    md.hinge = {}
    for i in range(2):
        z = -0.86 * i
        for s in (1, -1):
            x = s * 0.775
            md.add(box(x - 0.385, 0.34, z - 0.02, x + 0.385, 0.455, z + 0.40, 0.03, 1), SEATX, uv=clothuv())
            b = box(x - 0.385, 0, -0.045, x + 0.385, 0.60, 0.035, 0.035, 1)
            q = T(0, 0.44, z - 0.02) @ rot('X', -0.17)
            xf(b, q)
            md.add(b, SEATX, uv=clothuv(q))
            md.add(box(x - 0.012, 0.44, z + 0.02, x + 0.012, 0.462, z + 0.38, 0), GAP)
            for d in (-0.33, 0.33):
                md.add(box(x + d - 0.016, 0, z + 0.06, x + d + 0.016, 0.34, z + 0.30, 0), STEEL)
            md.add(
                tube(
                    [(x - 0.34, 0.92, z - 0.12), (x - 0.32, 1.08, z - 0.15), (x + 0.32, 1.08, z - 0.15), (x + 0.34, 0.92, z - 0.12)],
                    0.012,
                    5,
                ),
                CHR,
            )
    return md


def base(L, W, y, wb):
    md = Model()
    md.hinge = {}
    md.grime = None
    md.add(box(-W + 0.24, y, -L + 0.35, W - 0.24, y + 0.14, L - 0.45, 0), DARK)
    return md


# ---------------------------------------------------------------- the red bus of the highways, and the school bus on the same kind of chassis
def country(k):
    """flat-nosed body on a lorry chassis: engine in front beside the driver, high floor, small windows with bars. k: 'state' or 'school'"""
    st = k == 'state'
    W = 1.24
    LF, LR = (5.15, -5.15) if st else (4.20, -4.20)
    wb = [3.00, -2.55] if st else [2.35, -2.05]
    wr = 0.50 if st else 0.45
    fl = 1.02 if st else 0.94
    y0, y1 = (1.62, 2.34) if st else (1.50, 2.28)
    top = 2.62 if st else 2.56
    md = base(LF, W, 0.46, wb)
    md.grime = grimer([(wb[0], wr), (wb[1], wr)], LR, 0.46, 0.10, 0.95 if st else 0.60)
    rf, bow = (0.15, 0.06) if st else (0.26, 0.13)
    rk = (0, 0, 0, 0, 0.02, 0.13, 0.17, 0.26, 0.46, 0.78) if st else (0, 0, 0, 0, 0.05, 0.24, 0.31, 0.42, 0.62, 0.95)
    Y = [0.48, 0.84, 1.22, 1.42 if st else 1.36, y0, y1, top, top + 0.17, top + 0.29, top + 0.36]
    HW = [1.21, 1.235, 1.24, 1.24, 1.24, 1.24, 1.235, 1.18, 1.02, 0.66]
    rows = [
        (y, w, LF - 0.03 * (i == 0) - a, LR + 0.02 * (i == 0) + a * 0.35, rf if i < 7 else rf + 0.05, 0.13, bow)
        for i, (y, w, a) in enumerate(zip(Y, HW, rk))
    ]
    n = 8 if st else 6
    p = 1.01 if st else 1.03
    z0 = 3.42 if st else 2.42
    E = [(z0 - p * i, z0 - p * i - p + 0.11) for i in range(n)]
    dz = (4.46, 3.68) if st else (3.50, 2.70)
    F = [LF - 0.46, dz[0], (dz[0] + dz[1]) / 2, dz[1]]
    zs = sorted(set([round(v, 3) for v in F] + [round(v, 3) for a, b in E for v in (a, (a + b) / 2, b)]), reverse=True)
    B = skin_(
        rows,
        [0.98, 0.5, 0.03, -0.03, -0.5, -0.98] if st else [0.86, 0.45, 0, -0.45, -0.86],
        [-0.95, -0.5, 0, 0.5, 0.95],
        zs,
        3 if st else 4,
        2,
    )
    if st:
        knock(
            B,
            [
                (1.24, 0.82, -1.3, 0.5, 0.030),
                (1.24, 1.1, 1.7, 0.55, 0.022),
                (-1.24, 0.8, 0.6, 0.6, 0.034),
                (-1.24, 1.2, -3.6, 0.45, 0.026),
                (1.24, 0.75, -4.3, 0.45, 0.032),
                (-1.24, 2.5, 2.2, 0.6, 0.02),
                (0.7, 0.85, LR, 0.4, 0.030),
                (-0.8, 1.0, LF, 0.38, 0.022),
                (0, 2.98, -2.0, 0.9, 0.03),
            ],
        )
    md.lin = take(B, B.faces[:], False)
    px, pz = probe(B)
    S = lambda s: side(s, 0.5)
    arches(md, B, wb[:1], wr, W)
    arches(md, B, wb[1:], wr, W, inner=0.60)
    cy = lambda y: corner_(rows[max(i for i, q in enumerate(Y) if q <= y + 1e-6)]) - 0.05
    # windows with bars, the driver's own door, the passengers' door in front
    bars = [y0 + 0.15, y0 + 0.29] if st else [y0 + 0.13 + 0.13 * i for i in range(4)]
    for s in (1, -1):
        for a, b in E:
            win(md, B, s, a, b, y0, y1, W, FRAME if st else TRIM, 0.028 if st else 0.022, 0.014, 'g_win', bars)
        md.add(tube([(s * (W + 0.004), 1.22, LF - 0.30 if s < 0 else dz[1] - 0.03), (s * (W + 0.004), 1.22, LR + 0.16)], 0.013, 6), BAR)
        md.add(
            tube([(s * (W + 0.002), 0.86, (LF - 0.30 if s < 0 else dz[1] - 0.03)), (s * (W + 0.002), 0.86, wb[0] + wr + 0.13)], 0.011, 5),
            TRIM,
        )
        md.add(tube([(s * (W + 0.002), 0.86, wb[0] - wr - 0.13), (s * (W + 0.002), 0.86, wb[1] + wr + 0.13)], 0.011, 5), TRIM)
        for z in (wb[0] - 1.0, wb[1] + 1.05):
            gapline(md, B, [(z + 0.36, 0.56), (z + 0.36, 0.82), (z - 0.36, 0.82), (z - 0.36, 0.56)], 'x', S(s), 0.006, 0.008)
        md.add(
            box(s * 0.72 - 0.34 if s > 0 else s * 0.72 - 0.34, 0.20, wb[1] - wr - 0.20, s * 0.72 + 0.34, 0.62, wb[1] - wr - 0.19, 0), RUB
        )
        for z in (LF - 0.9, 0.0, LR + 0.5):
            md.add(
                lathe([(0.028, 0), (0.028, 0.012), (0, 0.022)], 8, T(s * (W - 0.012), top - 0.06, z) @ AX['x' if s > 0 else '-x']),
                SIGNL if s > 0 else Mat('#ffb21e', 0.3, 0, 0, 3),
            )
    s = -1
    f0, f1 = min(F[0], cy(y0)), min(F[0], cy(y1))
    win(md, B, s, f0, F[3], y0, y1, W, FRAME if st else TRIM, 0.026, 0.014, 'g_side', (), True, f1)
    gapline(md, B, [(f0 + 0.02, 0.66), (f0 + 0.02, y0 - 0.03), (F[3] - 0.02, y0 - 0.03), (F[3] - 0.02, 0.66)], 'x', S(s), 0.007, 0.010)
    md.add(
        tube([(s * (W + 0.012), 1.10, F[3] + 0.10), (s * (W + 0.030), 1.10, F[3] + 0.16), (s * (W + 0.012), 1.10, F[3] + 0.22)], 0.008, 5),
        CHR,
    )
    D = [(dz[0], 0.56), (dz[0], 2.30 if st else 2.24), (dz[1], 2.30 if st else 2.24), (dz[1], 0.56)]
    hole(md, B, D, 'x', S(1))
    yd = D[1][1]
    md.add(tube([(W + 0.004, 0.56, dz[0]), (W + 0.004, yd, dz[0]), (W + 0.004, yd, dz[1]), (W + 0.004, 0.56, dz[1])], 0.016, 6), TRIM)
    zm = (dz[0] + dz[1]) / 2
    kick = STR if st else YELP
    leaf_(md, W, zm + 0.004, dz[0] - 0.012, 0.60, yd - 0.02, 12, TRIM, 1.30, kick)
    leaf_(md, W, dz[1] + 0.012, zm - 0.004, 0.60, yd - 0.02, 13, TRIM, 1.30, kick)
    md.hinge[12] = [W - 0.02, 1.4, dz[0] - 0.012]
    md.hinge[13] = [W - 0.02, 1.4, dz[1] + 0.012]
    for i in range(3):
        a = 0.60 + (fl - 0.60) * i / 3
        md.add(box(0.52 + 0.22 * (2 - i) - 0.10, a - 0.03, dz[1] + 0.02, W - 0.05, a + 0.0, dz[0] - 0.02, 0), FLOOR)
    # face
    if st:
        for a, b in ((-0.98, -0.03), (0.03, 0.98)):
            window(
                md,
                B,
                [(a, y0 - 0.02), (b, y0 - 0.02), (b, y1 + 0.02), (a, y1 + 0.02)],
                'z',
                front(3.5),
                TRIM,
                0.030,
                0.012,
                'g_bus',
                r=0.07,
            )
            wiper(md, None, a + 0.12, y0 + 0.02, y0 + 0.46, lambda y, x=(a + b) / 2: pz(x, y, 1))
    else:
        window(
            md,
            B,
            [(-0.93, y0 - 0.10), (0.93, y0 - 0.10), (0.90, y1 + 0.02), (-0.90, y1 + 0.02)],
            'z',
            front(2.6),
            TRIM,
            0.030,
            0.012,
            'g_car',
            r=0.08,
        )
        [wiper(md, None, x, y0 - 0.06, y0 + 0.42, lambda y: pz(0, y, 1)) for x in (-0.70, 0.10)]
    window(md, B, [(-0.62, y0), (0.62, y0), (0.62, y1), (-0.62, y1)], 'z', rear(LR + 1.2), TRIM, 0.026, 0.012, 'g_rear', r=0.05)
    [md.add(tube([(-0.62, y, LR - 0.012), (0.62, y, LR - 0.012)], 0.0075, 5), BAR) for y in bars[:3]]
    zf = pz(0.35, 1.05, 1)
    y = top - 0.03
    zb = pz(0.55, y, 1)
    md.add(box(-0.80, y - 0.02, zb - 0.10, 0.80, y + 0.27, zb + 0.10, 0.025, 1), TRIM if st else YELP)
    face(md, 'st_board' if st else 'sc_board', T(0, y + 0.125, zb + 0.1015) @ AX['z'], 1.30, 0.27, BRD)
    G = [(-0.44, 0.90), (0.44, 0.90), (0.44, 1.30), (-0.44, 1.30)] if st else [(-0.42, 0.92), (0.42, 0.92), (0.38, 1.18), (-0.38, 1.18)]
    zg = pz(0, 1.05, 1)
    take(B, carve(B, rnd(G, 0.03, 1), 'z', front(3)))
    md.add(box(-0.50, 0.86, zg - 0.12, 0.50, 1.34, zg - 0.10, 0), ALU.but(c='#3a3d40', t='mesh'))
    md.add(tube([(a, b, pz(a, b, 1) + 0.004) for a, b in rnd(G, 0.03, 1)], 0.012, 6, True), CHR if st else TRIM)
    for i in range(5 if st else 4):
        yy = G[0][1] + 0.05 + i * (0.075 if st else 0.055)
        md.add(box(-G[1][0] + 0.02, yy, zg - 0.035, G[1][0] - 0.02, yy + 0.030, zg - 0.005, 0), STR if st else ALU)
    for s in (1, -1):
        if st:
            q = [(s * 0.60, 0.90), (s * 1.06, 0.90), (s * 1.06, 1.14), (s * 0.60, 1.14)]
            poly_(md, B, q if s > 0 else q[::-1], front(3), BLK)
            rl(md, s * 0.93, 1.02, pz(s * 0.93, 1.02, 1) + 0.006, 0.088)
            rl(md, s * 0.72, 1.02, pz(s * 0.72, 1.02, 1) + 0.006, 0.072)
            rl(md, s * 0.98, 0.80, pz(s * 0.98, 0.80, 1) + 0.004, 0.040, 1, 'ind')
        else:
            rl(md, s * 0.76, 1.05, pz(s * 0.76, 1.05, 1) + 0.004, 0.105)
            rl(md, s * 0.98, 1.06, pz(s * 0.96, 1.06, 1) - 0.01, 0.050, 1, 'ind')
            rl(md, s * 0.62, top + 0.20, pz(s * 0.5, top + 0.10, 1) - 0.02, 0.050, 1, 'mark')
            rl(md, s * 0.62, top + 0.13, LR + 0.02, 0.050, -1, 'mark')
        for yy, kd, r in ((1.12, 'tail', 0.062), (0.965, 'ind', 0.052), (0.83, 'rev', 0.044)):
            rl(md, s * 1.00, yy, LR + 0.004, r, -1, kd)
        (
            md.add(
                box(s * 0.62 - 0.14, 0.24, wb[0] - wr - 0.20, s * 0.62 + 0.40 if s > 0 else s * 0.62 + 0.14, 0.60, wb[0] - wr - 0.19, 0),
                RUB,
            )
            if 0
            else None
        )
    zf = pz(0, 0.7, 1)
    md.cur = 1
    md.hinge[1] = [0.95, 0.62, round(zf + 0.03, 3)]
    hz = Mat((1, 1, 1), 0.42, 0, 0.8, t='trim', w=0.5)
    q = box(-1.18, 0.50, zf + 0.01, 1.18, 0.70, zf + 0.09, 0.018, 1)
    (
        rim_strip(md, dens(q, 0.4, 0), 'hazard', 'x', 0.30, 0.50, 0.70)
        if st
        else md.add(dens(q, 0.4, 0), Mat('#1b1d20', 0.5, 0.3, t='steel', w=0.6))
    )
    md.add(box(-0.98, 0.52, zf - 0.2, -0.80, 0.64, zf + 0.02, 0), DARK)
    md.add(box(0.80, 0.52, zf - 0.2, 0.98, 0.64, zf + 0.02, 0), DARK)
    md.cur = 2
    md.hinge[2] = [0.92, 0.60, round(LR - 0.03, 3)]
    md.add(dens(box(-1.10, 0.48, LR - 0.075, 1.10, 0.64, LR + 0.02, 0.02, 1), 0.4, 0), Mat('#26292c', 0.45, 0.5, t='steel', w=0.8))
    md.cur = 8
    md.add(box(-0.29, 0.52, zf + 0.088, 0.29, 0.69, zf + 0.096, 0), TRIM)
    md.cur = 9
    md.add(box(-0.29, 0.70, LR - 0.030, 0.29, 0.87, LR + 0.01, 0), TRIM)
    md.cur = 0
    mirrors(md, W, 2.18, LF - 0.18, 0.24, 0.44)
    if st:  # hood of black rexine tied over the radiator, a horn on the roof edge, flag socket, lemon and chillies
        H = grid(
            [
                [
                    (
                        x,
                        yy,
                        zg
                        + 0.022
                        + 0.030 * math.sin((x / 0.5 + 1) * 1.57)
                        + 0.012 * math.sin(x * 23 + yy * 9)
                        + (0.03 if yy < 1.08 else 0),
                    )
                    for x in [-0.50 + 0.1 * i for i in range(11)]
                ]
                for yy in (1.36, 1.24, 1.14, 1.06, 1.03)
            ]
        )
        H.normal_update()
        facing(H, (0, 0, 1))
        md.add(H, VINYLB.but(c='#17181a', t='rexine', g=0.6), 60)
        md.add(
            tube([(x, 1.03, zg + 0.050 + 0.028 * math.sin((x / 0.5 + 1) * 1.57)) for x in [-0.50 + 0.125 * i for i in range(9)]], 0.026, 7),
            VINYLB.but(c='#17181a', t='rexine', g=0.6),
        )
        [
            md.add(
                box(
                    x - 0.016,
                    1.02,
                    zg + 0.060 + (0 if abs(x) > 0.2 else 0.020),
                    x + 0.016,
                    1.38,
                    zg + 0.066 + (0 if abs(x) > 0.2 else 0.020),
                    0,
                ),
                Mat('#6b4a2c', 0.8, t='jute'),
            )
            for x in (-0.36, 0.0, 0.36)
        ]
        nimbu(md, 0.62, 0.62, zf + 0.10)
        decal(md, B, 'st_crest', 'z', 1, (0, 1.475), 0.17, 0.17, STY, front(3))
        decal(md, B, 'st_rear', 'z', -1, (0, 1.40), 1.10, 0.344, STY, rear(LR + 1))
        for s in (1, -1):
            decal(md, B, 'st_name', 'x', s, (0.30, 1.42), 4.60, 0.323, STY, S(s))
            decal(md, B, 'st_crest', 'x', s, (-3.30, 1.42), 0.34, 0.34, STY, S(s))
        # ladder up the back, frame on the roof
        for x in (-1.02, -0.68):
            md.add(
                tube(
                    spline(
                        [(x, 0.86, LR - 0.03), (x, 1.2, LR - 0.075), (x, 2.5, LR - 0.045), (x, 3.02, LR + 0.10), (x, 3.16, LR + 0.42)], 3
                    ),
                    0.015,
                    6,
                ),
                BAR,
            )
        for i in range(7):
            yy = 0.98 + i * 0.29
            md.add(tube([(-1.02, yy, LR - 0.066 + 0.006 * i), (-0.68, yy, LR - 0.066 + 0.006 * i)], 0.011, 5), BAR)
    else:
        decal(md, B, 'sc_board', 'z', -1, (0, 1.31), 1.20, 0.25, YELP, rear(LR + 1))
        for s in (1, -1):
            decal(md, B, 'sc_name', 'x', s, (-0.05, 1.285), 2.90, 0.3625, YELP, S(s))
            decal(md, B, 'sc_crest', 'x', s, (-2.75, 1.03), 0.40, 0.40, YELP, S(s))
        md.add(tube(spline([(0.96, 1.40, LF - 0.12), (1.10, 1.44, LF + 0.20), (1.02, 1.62, LF + 0.34)], 4), 0.012, 6), TRIM)
        md.add(
            facing(lathe([(0.115, 0), (0.08, 0.028), (0, 0.040)], 14, T(1.02, 1.68, LF + 0.33) @ rot('X', 0.5) @ AX['-z']), (0, 0, -1)),
            MIRR,
        )
        md.add(
            lathe([(0.125, 0), (0.10, -0.03), (0, -0.045)], 14, T(1.02, 1.68, LF + 0.33) @ rot('X', 0.5) @ AX['-z']), TRIM
        )  # the round mirror that shows the ground in front
    # colours, lining
    inner(md, 0.03, CEIL, fl)
    if st:
        paint_(
            md,
            B,
            lambda c: (
                DARK if c.y < 0.48 else STR if c.y < 1.22 or 1.62 < c.y < top - 0.02 else STY if c.y < 1.62 else ROOF if c.y > top else STR
            ),
        )
    else:
        BL = Mat('#1d4f8f', 0.2, 0, 0.8)
        paint_(md, B, lambda c: BL if 1.21 < c.y < 1.37 and 0 else YELP)
    # inside: floor, driver, ceiling lamps, racks, a wall behind the driver
    floor_(md, -1.17, 1.17, fl, LR + 0.12, dz[1] - 0.02, wb, wr + 0.10, FLOOR.but(g=0))
    md.add(box(-1.17, fl - 0.05, dz[1] - 0.02, 0.52, fl, LF - 0.20, 0), FLOOR.but(g=0))
    cab(md, -0.62, fl, LF - 0.62 if st else LF - 0.66, 0.44)
    pods(md, [(z, 0.86 if z > 0 else 0.60) for z in wb], fl - 0.02, 2 * wr + 0.17, wr + 0.16, W - 0.04)
    md.add(box(-1.14, fl, dz[1] - 0.30, -0.18, fl + 0.86, dz[1] - 0.27, 0), CREAM.but(p=0, g=0))
    md.add(tube([(-0.18, fl, dz[1] - 0.28), (-0.18, top - 0.05, dz[1] - 0.28)], 0.016, 6), POLEY)
    md.add(tube([(-1.10, fl + 1.30, dz[1] - 0.28), (-0.18, fl + 1.30, dz[1] - 0.28)], 0.013, 5), POLEY)
    strip_(md, 0, top + 0.20, LF - 1.6, LR + 0.6, 5)
    for s in (1, -1):
        for x in (0.80, 0.98):
            md.add(tube([(s * x, fl + 1.44, dz[1] - 0.5), (s * x, fl + 1.44, LR + 0.35)], 0.010, 5), CHR)
        for i in range(4):
            z = dz[1] - 0.8 - i * (dz[1] - LR - 1.3) / 3
            md.add(tube([(s * 0.78, fl + 1.44, z), (s * 1.18, fl + 1.46, z)], 0.009, 4), CHR)
    md.S = [[0, 0.605, round(zf + 0.0985, 4), 1, 0.270, 0.064, 'p'], [0, 0.785, round(LR - 0.0325, 4), -1, 0.270, 0.064, 'p']]
    md.head = [0.93 if st else 0.76, 1.02, round(LF + 0.03, 3)]
    md.tail = [1.0, 1.10, round(LR - 0.05, 3)]
    return md


def srack():
    """what goes on the roof: a frame of angle iron, tin trunks, sacks, a bundle under a net, a rolled mattress. Height 0 is the roof"""
    md = Model()
    md.hinge = {}
    R = np.random.default_rng(5)
    IR = Mat('#3a3d40', 0.5, 0.6, t='steel', w=0.8)
    JU = [Mat(c, 0.95, t='jute', g=0.4) for c in ('#b59a6c', '#a5895c')]
    for y in (0.06, 0.24):
        for s in (1, -1):
            md.add(tube([(s * 0.92, y, 1.7), (s * 0.92, y, -3.9)], 0.013, 5), IR)
        for z in (1.7, -3.9):
            md.add(tube([(-0.92, y, z), (0.92, y, z)], 0.013, 5), IR)
    for i in range(8):
        z = 1.7 - i * 0.8
        for s in (1, -1):
            md.add(box(s * 0.92 - 0.012, -0.10, z - 0.012, s * 0.92 + 0.012, 0.24, z + 0.012, 0), IR)
        if i < 7:
            md.add(box(-0.92, 0.045, z - 0.44, 0.92, 0.060, z - 0.34, 0), WOOD)
    for x, z, w, h, d, c in (
        (-0.50, 1.05, 0.34, 0.30, 0.24, '#2f5a48'),
        (0.42, 0.95, 0.36, 0.34, 0.26, '#5a2f2a'),
        (0.50, -1.35, 0.30, 0.28, 0.22, '#274a78'),
    ):
        m = Mat(c, 0.42, 0.3, t='steel', w=0.9)
        md.add(box(x - w, 0.06, z - d, x + w, 0.06 + h, z + d, 0.015, 1), m)
        [
            md.add(
                box(x + a * w * 0.6 - 0.02, 0.05, z - d - 0.004, x + a * w * 0.6 + 0.02, 0.066 + h, z + d + 0.004, 0),
                Mat('#a9924a', 0.4, 0.8),
            )
            for a in (1, -1)
        ]
        md.add(box(x - 0.04, 0.06 + h * 0.62, z - d - 0.012, x + 0.04, 0.06 + h * 0.78, z - d, 0), Mat('#a9924a', 0.35, 0.9))
    for i, (x, y, z, a) in enumerate(
        ((-0.45, 0.17, -0.35, 1.5), (0.35, 0.17, -0.30, 1.7), (-0.05, 0.36, -0.33, 1.6), (-0.48, 0.17, -1.35, 0.2))
    ):
        sackat(md, x, y, z, a, 0.34, 0.15, 0.20, i, R)
    q = box(-0.62, 0.06, -3.2, 0.60, 0.52, -1.95, 0.16, 2)
    [
        setattr(v, 'co', v.co + V((R.uniform(-0.03, 0.03), R.uniform(-0.03, 0.03) if v.co.y > 0.1 else 0, R.uniform(-0.03, 0.03))))
        for v in q.verts
    ]
    md.add(q, Mat('#274f7a', 0.8, t='canvas'), 70)
    for z in (-2.9, -2.55, -2.2):
        ltube(
            md,
            [(-0.92, 0.10, z), (-0.60, 0.56, z + 0.03), (0, 0.60, z), (0.58, 0.55, z - 0.03), (0.92, 0.10, z)],
            0.009,
            4,
            'rope',
            0.07,
            Mat('#cdb98a', 0.9, t='trim', g=0),
            1.6,
        )
    md.add(
        xf(lathe([(0, 0), (0.13, 0.004), (0.135, 0.02), (0.135, 1.0), (0.13, 1.016), (0, 1.02)], 12), T(-0.51, 0.19, -3.55) @ AX['x']),
        Mat('#a8452f', 0.95, t='cloth'),
        50,
    )
    [md.add(xf(lathe([(0.139, a), (0.139, a + 0.03)], 12), T(-0.51, 0.19, -3.55) @ AX['x']), JU[0]) for a in (0.25, 0.75)]
    return md


# ---------------------------------------------------------------- the electric ones: smooth skin, one band of black glass, low floor
def ebus(k):
    """'edd': the new air-conditioned double-decker, black and red. 'emidi': the small one for narrow streets. No engine in front, doors that slide, boards of light points"""
    dd = k == 'edd'
    W = 1.275 if dd else 1.10
    LF, LR = (4.95, -4.95) if dd else (3.72, -3.72)
    wb = [2.62, -2.62] if dd else [1.86, -2.06]
    wr = 0.48 if dd else 0.41
    fl = 0.40
    y0, y1 = (1.14, 2.00) if dd else (1.06, 1.98)
    md = base(LF, W, 0.28, wb)
    md.grime = grimer([(wb[0], wr), (wb[1], wr)], LR, 0.28, 0.07, 0.45)
    COL = EVR if dd else Mat('#e9ece8', 0.18, 0, 0.8)
    CO2 = Mat('#0f8a8c', 0.18, 0, 0.8)
    if dd:
        u0, u1 = 2.62, 3.48
        Y = [0.26, 0.62, y0, y1, 2.30, u0, u1, 3.74, 3.93, 4.05]
        HW = [1.235, 1.27, 1.275, 1.275, 1.275, 1.275, 1.262, 1.235, 1.12, 0.80]
        rk = [0.10, 0.02, 0, 0.05, 0.07, 0.10, 0.26, 0.38, 0.62, 1.05]
        rf = 0.36
    else:
        Y = [0.28, 0.62, y0, 1.52, y1, 2.20, 2.50, 2.66, 2.76]
        HW = [1.07, 1.095, 1.10, 1.10, 1.10, 1.10, 1.08, 0.98, 0.70]
        rk = [0.09, 0.02, 0, 0.05, 0.12, 0.17, 0.30, 0.50, 0.86]
        rf = 0.34
    rows = [
        (y, w, LF - a, LR + a * 0.22 + (0.04 if i == 0 else 0), min(rf, w - 0.45), 0.20, 0.15) for i, (y, w, a) in enumerate(zip(Y, HW, rk))
    ]
    if dd:
        D1, D2 = (4.22, 3.28), (0.62, -0.58)
        lo = [(D1[1] - 0.06, wb[0] - 0.62), (1.92, 0.70), (-0.66, -1.96), (-2.04, -3.22), (-3.30, -4.40)]
        hi = [(4.18 - i * 1.24, 4.18 - i * 1.24 - 1.17) for i in range(7)]
        bk = [(4.22, 3.28), (3.20, 2.02), (1.94, 0.68), (0.60, -0.58), (-0.66, -1.96), (-2.04, -3.22), (-3.30, -4.40)]
    else:
        D1, D2 = (3.10, 2.36), (0.72, -0.38)
        lo = [(2.28, 1.50), (1.44, 0.80), (-0.46, -1.42), (-1.48, -2.40), (-2.46, -3.28)]
        hi = []
        bk = [(2.98, 2.36), (2.28, 1.50), (1.44, 0.80), (0.72, -0.38), (-0.46, -1.42), (-1.48, -2.40), (-2.46, -3.28)]
    P = (
        [D1[0], D1[1], D2[0], (D2[0] + D2[1]) / 2, D2[1]]
        + [v for a, b in lo + bk for v in (a, b)]
        + ([v for a, b in hi for v in (a, b)] if dd else [])
    )
    P = sorted(set(round(v, 2) for v in P), reverse=True)
    zs = [P[0]]
    for v in P[1:]:
        if zs[-1] - v > 0.055:
            zs.append(v)
    j = next(i for i, v in enumerate(zs) if v <= D1[1] + 0.03)
    xs = [0.88, 0.45, 0, -0.45, -0.88] if dd else [0.72, 0.36, 0, -0.36, -0.72]
    B = skin_(rows, xs, [-x for x in xs], zs, 4, 3, True, j)
    px, pz = probe(B)
    S = lambda s: side(s, 0.5)
    cy = lambda y: corner_(rows[max(i for i, q in enumerate(Y) if q <= y + 1e-6)]) - 0.05
    md.lin = take(B, B.faces[:], False)
    arches(md, B, wb[:1], wr, W, 0.08, 0.80 if dd else 0.66)
    arches(md, B, wb[1:], wr, W, 0.08, 0.62 if dd else 0.60)
    # glass: single panes glued into the black band, no bars, little frames
    gl = lambda s, a, b, p, q, n='g_side', t=None: win(md, B, s, a, b, p, q, W, BLK, 0.022, 0.006, n, (), False, t, 1)
    for a, b in lo:
        gl(1, a, b, y0, y1)
    for a, b in bk:
        f = min(a, cy(y0)), min(a, cy(y1))
        gl(-1, f[0], b, y0, y1, 'g_side', f[1])
    for a, b in hi:
        f = min(a, cy(u0)), min(a, cy(u1))
        for s in (1, -1):
            gl(s, f[0], b, u0, u1, 'g_side', f[1])
    for (a, b), pt in (
        (D1, (12, 13)),
        (D2, (15, 15)),
    ):  # sliding pairs: the pivot lies a hundred metres away, so a small turn is a straight slide
        a2 = min(a, cy(y1))
        q = [(a2, 0.36), (a2, y1 + 0.04), (b, y1 + 0.04), (b, 0.36)]
        hole(md, B, q, 'x', S(1))
        m = (a2 + b) / 2
        md.add(tube([(W + 0.002, 0.36, a2), (W + 0.002, y1 + 0.04, a2), (W + 0.002, y1 + 0.04, b), (W + 0.002, 0.36, b)], 0.013, 6), TRIM)
        if pt[0] == 12:
            leaf_(md, W + 0.012, m + 0.003, a2 - 0.008, 0.40, y1 + 0.03, 12, BLK)
            leaf_(md, W + 0.012, b + 0.008, m - 0.003, 0.40, y1 + 0.03, 13, BLK)
        else:
            leaf_(md, W + 0.012, b + 0.008, m - 0.003, 0.40, y1 + 0.03, 15, BLK)
            leaf_(md, W + 0.012, m + 0.003, a2 - 0.008, 0.40, y1 + 0.03, 0, BLK)
    md.hinge[12] = [W - 100.0, 1.0, round((D1[0] + D1[1]) / 2, 3)]
    md.hinge[13] = [W - 100.0, 1.0, round((D1[0] + D1[1]) / 2, 3)]
    md.hinge[15] = [W - 100.0, 1.0, round((D2[0] + D2[1]) / 2, 3)]
    # face: a black mask from the bumper line to the roof, two storeys of glass in it
    c = W - rf + 0.04
    f0 = y0 - 0.16
    window(
        md,
        B,
        [(-c, f0), (c, f0), (c - 0.03, y1 if dd else 2.12), (-c + 0.03, y1 if dd else 2.12)],
        'z',
        front(LF - 0.9),
        BLK,
        0.030,
        0.006,
        'g_bus',
        r=0.10,
    )
    [wiper(md, None, x, f0 + 0.04, f0 + 0.50, lambda y: pz(0, y, 1)) for x in (-0.62, 0.12)]
    if dd:
        window(
            md,
            B,
            [(-c, u0 - 0.02), (c, u0 - 0.02), (c - 0.05, u1), (-c + 0.05, u1)],
            'z',
            front(LF - 1.1),
            BLK,
            0.030,
            0.006,
            'g_bus',
            r=0.10,
        )
        md.add(
            tube(
                [
                    (-c + 0.05, u0 + 0.30, pz(c - 0.1, u0 + 0.3, 1) - 0.10),
                    (0, u0 + 0.30, pz(0, u0 + 0.3, 1) - 0.10),
                    (c - 0.05, u0 + 0.30, pz(c - 0.1, u0 + 0.3, 1) - 0.10),
                ],
                0.016,
                6,
            ),
            CHR,
        )
    ry = (2.12, 2.42) if dd else (2.17, 2.45)
    r0 = rear(LR + 0.8)
    if dd:
        window(md, B, [(-0.92, u0), (0.92, u0), (0.90, u1 - 0.02), (-0.90, u1 - 0.02)], 'z', r0, BLK, 0.026, 0.006, 'g_rear', r=0.06)
    window(md, B, [(-0.70, y0 + 0.10), (0.70, y0 + 0.10), (0.70, y1), (-0.70, y1)], 'z', r0, BLK, 0.026, 0.006, 'g_rear', r=0.06)
    # lamps: narrow clusters with rows of light points
    for s in (1, -1):
        a = [(s * (c - 0.42), 0.66), (s * (c + 0.02), 0.72), (s * (c + 0.05), 0.86), (s * (c - 0.36), 0.80)]
        glasslamp(md, B, a, front(LF - 0.9), pz, 1, 0.05, ((s * (c - 0.12), 0.785, 0.045), (s * (c - 0.25), 0.765, 0.042)), BLK, 0.02)
        md.add(
            tube(
                [(s * (c - 0.38 + 0.10 * i), 0.875 + 0.012 * i, pz(c - 0.38 + 0.10 * i, 0.875 + 0.012 * i, 1) + 0.004) for i in range(5)],
                0.010,
                5,
            ),
            HEAD.but(c='#f4f8ff'),
        )
        rl(md, s * (c - 0.52), 0.70, pz(c - 0.52, 0.70, 1) + 0.002, 0.026, 1, 'ind', BLK)
        x = W - 0.17
        for a, b, mt in ((0.86, 1.30, TAIL), (1.33, 1.50, INDL if s > 0 else INDR), (0.74, 0.83, REV)):
            z = pz(x * 0.98, 1.0, -1)
            md.add(box(s * x - 0.035, a, z - 0.016, s * x + 0.035, b, z + 0.02, 0.008, 1), mt)
        for z in (LF - 1.2, 0.1, LR + 1.0):
            md.add(
                box(
                    s * (W + 0.001) - 0.004,
                    0.98,
                    z - 0.05,
                    s * (W + 0.001) + 0.006 if s > 0 else s * (W + 0.001) + 0.004,
                    1.01,
                    z + 0.05,
                    0,
                ),
                Mat('#ffb21e', 0.3, 0, 0, 3),
            )
    # name plates, writing
    if dd:
        decal(md, B, 'e_name', 'x', 1, (1.34, 0.82), 1.38, 0.194, COL, S(1))
        decal(md, B, 'e_name', 'x', -1, (0.0, 0.78), 3.20, 0.45, COL, S(-1))
        decal(md, B, 'e_leaf', 'z', -1, (0.74, 1.02), 0.28, 0.28, COL, r0)
        decal(md, B, 'e_city', 'x', 1, (-2.6, 2.31), 1.7, 0.279, COL, S(1))
        decal(md, B, 'e_city', 'x', -1, (-2.6, 2.31), 1.7, 0.279, COL, S(-1))
    else:
        decal(md, B, 'm_name', 'x', 1, (-0.98, 0.82), 1.06, 0.149, COL, S(1))
        decal(md, B, 'm_name', 'x', -1, (-0.10, 0.80), 2.60, 0.366, COL, S(-1))
        decal(md, B, 'e_leaf', 'z', -1, (0, 0.87), 0.26, 0.26, CO2, r0)
        decal(md, B, 'e_leaf', 'z', 1, (0, 0.78), 0.16, 0.16, BLK, front(LF - 0.9))
    inner(md, 0.035, CEIL, fl)

    def col(c):
        y, z = c.y, c.z
        msk = z > LF - 0.75
        if y < 0.62:
            return TRIM if y < 0.40 else COL if dd else CO2
        if y0 < y < y1:
            return BLK
        if msk and y < (3.55 if dd else 2.50) and y > 0.62:
            return BLK
        if dd:
            return BLK if u0 < y < u1 else COL if y < 3.74 else Mat_R
        return CO2 if z < LR + 1.45 and y < y0 or y > 2.50 else COL

    Mat_R = ROOF
    mask_(B, (0.62, 3.55 if dd else 2.50), front(LF - 0.75))
    paint_(md, B, col)
    # bumper (part of the shape), plates, mirrors like horns, air conditioner
    zf = pz(0, 0.45, 1)
    md.cur = 1
    md.hinge[1] = [W - 0.2, 0.45, round(zf, 3)]
    q = grid(
        [
            [(x, y, pz(x, 0.45, 1) + d) for x in [-(W - 0.30) + (2 * W - 0.60) * i / 8 for i in range(9)]]
            for y, d in ((0.27, -0.02), (0.30, 0.035), (0.46, 0.045), (0.56, 0.030), (0.585, -0.01))
        ]
    )
    q.normal_update()
    facing(q, (0, 0, 1))
    md.add(q, TRIM.but(c='#141518', r=0.4), 50)
    md.cur = 2
    md.hinge[2] = [W - 0.25, 0.45, round(LR - 0.02, 3)]
    md.add(dens(box(-(W - 0.12), 0.28, LR - 0.055, W - 0.12, 0.55, LR + 0.05, 0.03, 1), 0.45, 0), TRIM.but(c='#141518', r=0.4))
    md.cur = 8
    md.add(box(-0.27, 0.32, zf + 0.044, 0.27, 0.46, zf + 0.052, 0), TRIM)
    md.cur = 9
    md.add(box(-0.27, 0.60, LR - 0.026, 0.27, 0.74, LR + 0.02, 0), TRIM)
    md.cur = 0
    for s in (1, -1):
        md.cur = 5 if s > 0 else 6
        y = 2.10 if dd else 1.92
        z = pz(W - 0.2, y, 1)
        A = spline([(s * (W - 0.16), y + 0.16, z - 0.10), (s * (W + 0.06), y + 0.22, z + 0.14), (s * (W + 0.13), y + 0.02, z + 0.26)], 4)
        md.add(tube(A, 0.022, 6), BLK)
        x = s * (W + 0.13)
        md.add(box(x - 0.10, y - 0.42, z + 0.20, x + 0.10, y + 0.04, z + 0.29, 0.04, 2), BLK)
        md.add(box(x - 0.082, y - 0.40, z + 0.196, x + 0.082, y + 0.01, z + 0.1985, 0), MIRR)
        md.cur = 0
    t = Y[-1]
    md.add(box(-0.78, t - 0.05, -3.6 if dd else -2.4, 0.78, t + 0.20, -1.2 if dd else -0.6, 0.09, 3), WHT)
    [
        md.add(
            box(-0.60, t + 0.02 + i * 0.045, (-1.2 if dd else -0.6) - 0.002, 0.60, t + 0.04 + i * 0.045, (-1.2 if dd else -0.6) + 0.004, 0),
            GAP,
        )
        for i in range(3)
    ]
    if dd:
        md.add(box(-0.70, t - 0.05, 0.6, 0.70, t + 0.13, 2.2, 0.07, 2), WHT)
    for i in range(6):
        yy = 0.80 + i * 0.048
        (md.add(box(-0.62, yy, LR - 0.012, 0.62, yy + 0.024, LR + 0.004, 0), GAP) if dd and i < 4 else None)
    # inside
    FL = Mat('#5a6066', 0.6, t='rubber', g=0)
    floor_(md, -W + 0.05, W - 0.05, fl, LR + 0.15, LF - 0.35, wb, wr + 0.08, FL, 0.57)
    pods(md, [(z, (0.77 if dd else 0.63) if z > 0 else 0.57) for z in wb], fl, wr * 2 + 0.12, wr + 0.13, W - 0.05)
    cab(md, -0.58 if dd else -0.50, fl + 0.14, LF - (0.86 if dd else 0.90), 0, 'd_bus')
    md.add(box(-W + 0.06, fl, LF - 1.95, -0.10, fl + 0.14, LF - 0.6, 0), FL)
    zq = -0.98 if dd else -0.52
    floor_(md, -W + 0.05, W - 0.05, 0.70, LR + 0.15, zq, wb, wr + 0.08, FL, 0.57, 0.70 - fl)
    md.add(box(-W + 0.05, 0.66, zq - 0.004, W - 0.05, 0.705, zq + 0.012, 0), YLP.but(p=0, g=0))
    zp = LF - 1.92
    md.add(box(-W + 0.06, fl, zp - 0.03, -0.22, fl + 1.10, zp, 0), Mat('#cfd3d5', 0.5, g=0))
    md.add(tube([(-0.22, fl, zp - 0.015), (-0.22, 2.05 if dd else 2.40, zp - 0.015)], 0.016, 6), POLEY)
    if dd:  # upper floor, stairs behind the driver, two strips of cold light on each deck
        u = 2.13
        md.add(box(-W + 0.05, u - 0.09, LR + 0.12, W - 0.05, u, zp - 1.75, 0), FL)
        md.add(box(-0.15, u - 0.09, zp - 1.75, W - 0.05, u, LF - 0.42, 0), FL)
        md.add(box(-W + 0.05, u - 0.09, zp - 0.15, -0.15, u, LF - 0.42, 0), FL)
        for i in range(8):
            z = zp - 1.70 + i * 0.205
            md.add(box(-W + 0.06, fl + 0.205 * (i + 1) - 0.035, z, -0.32, fl + 0.205 * (i + 1), z + 0.235, 0), FL)
        md.add(tube([(-0.30, fl + 1.0, zp - 1.70), (-0.30, u + 0.90, zp - 0.10)], 0.014, 5), CHR)
        for x in (0.42, -0.42):
            strip_(md, x, u - 0.125, LF - 1.4, LR + 0.6, 5, 0.035, LIT.but(c='#e8f2ff'))
            strip_(md, x, 3.90, LF - 1.6, LR + 0.6, 5, 0.035, LIT.but(c='#e8f2ff'))
        rails(md, (0.34, -0.34), fl + 1.52, (2.0, 0.9, -0.8, -2.0, -3.4), 2.2, -4.3, u - 0.09)
    else:
        for x in (0.40, -0.40):
            strip_(md, x, 2.60, LF - 1.2, LR + 0.6, 4, 0.035, LIT.but(c='#e8f2ff'))
        rails(md, (0.32, -0.32), fl + 1.56, (1.3, 0.85, -0.5, -1.8), 1.4, -3.0, 2.62)
    rz = pz(0, (ry[0] + ry[1]) / 2, 1)
    rr = pz(0, ry[0] + 0.05, -1)
    md.add(box(-0.80 if dd else -0.67, ry[0] - 0.005, rz - 0.07, 0.80 if dd else 0.67, ry[1] + 0.005, rz + 0.002, 0.012, 1), BLK)
    md.add(
        box(-0.56, (ry[0] + 0.17 if dd else 2.32) - 0.15, rr - 0.004, 0.56, (ry[0] + 0.17 if dd else 2.32) + 0.15, rr + 0.05, 0.012, 1), BLK
    )
    md.S = [
        [0, round((ry[0] + ry[1]) / 2, 3), round(rz + 0.004, 3), 1, 0.74 if dd else 0.62, 0.135 if dd else 0.12, 'r'],
        [0, round(ry[0] + 0.17, 3) if dd else 2.32, round(rr - 0.006, 3), -1, 0.52, 0.13 if dd else 0.11, 'r'],
        [round(W + 0.005, 3), 2.31 if dd else 2.09, 0.9 if dd else 1.4, 0, 0.62 if dd else 0.44, 0.115 if dd else 0.085, 's', -1],
        [0, 0.39, round(zf + 0.054, 3), 1, 0.25, 0.056, 'p'],
        [0, 0.67, round(LR - 0.028, 3), -1, 0.25, 0.056, 'p'],
    ]
    md.head = [round(c - 0.15, 3), 0.78, round(pz(c - 0.15, 0.78, 1) + 0.02, 3)]
    md.tail = [round(W - 0.17, 3), 1.08, round(LR - 0.03, 3)]
    return md


# ---------------------------------------------------------------- the long ones of the night: sleeper coach, and the white coach that brings people to the aeroplane
LAMPS = [Mat(c, 0.3, 0, 0, 3, t='plain', g=0.3) for c in ('#ff2a1a', '#18d040', '#2a6cff', '#ffb020', '#f8f8ff')]


def bead(md, x, y, z, n, r, i):
    md.add(xf(lathe([(r, 0), (r * 0.8, r * 0.7), (0, r)], 6), T(x, y, z) @ V(n).to_track_quat('Z', 'Y').to_matrix().to_4x4()), LAMPS[i % 5])


def coach(k):
    """'slbus': two storeys of berths behind dark glass and curtains, painted sides, coloured lamps, a garland. 'apbus': one row of tall panes, white, for airport and staff"""
    sl = k == 'slbus'
    W = 1.28
    LF, LR = 5.75, -5.65
    wb = [3.30, -2.90]
    wr = 0.50
    fl = 1.30
    md = base(LF, W, 0.34, wb)
    md.grime = grimer([(wb[0], wr), (wb[1], wr)], LR, 0.32, 0.09, 0.55)
    rf = 0.42
    c = W - rf + 0.10
    if sl:
        Y = [0.32, 0.72, 1.16, 1.50, 2.04, 2.40, 2.92, 3.20, 3.38, 3.48]
        HW = [1.22, 1.27, 1.28, 1.28, 1.278, 1.27, 1.255, 1.22, 1.10, 0.75]
        rk = [0.12, 0.02, 0, 0.04, 0.20, 0.32, 0.52, 0.72, 1.0, 1.5]
        R_ = [(1.50, 2.04), (2.40, 2.92)]
        E = [(3.84 - 1.53 * i, 3.84 - 1.53 * i - 1.41) for i in range(6)]
        wt = 2.86
    else:
        Y = [0.32, 0.72, 1.16, 1.62, 2.16, 2.74, 2.98, 3.16, 3.27]
        HW = [1.22, 1.27, 1.28, 1.28, 1.27, 1.25, 1.22, 1.10, 0.75]
        rk = [0.12, 0.02, 0, 0.06, 0.25, 0.47, 0.60, 0.88, 1.4]
        R_ = [(1.62, 2.74)]
        E = [(3.84 - 1.31 * i, 3.84 - 1.31 * i - 1.24) for i in range(7)]
        wt = 2.70
    rows = [
        (y, w, LF - a, LR + a * 0.16 + (0.05 if i == 0 else 0), min(rf, w - 0.40), 0.16, 0.20) for i, (y, w, a) in enumerate(zip(Y, HW, rk))
    ]
    D = (4.80, 4.02)
    P = [4.94, D[0], 4.41, D[1]] + [v for a, b in E for v in (a, (a + b) / 2, b)]
    zs = sorted(set(round(v, 3) for v in P), reverse=True)
    B = skin_(rows, [0.80, 0.42, 0, -0.42, -0.80], [-1.0, -0.5, 0, 0.5, 1.0], zs, 4, 2, True, 3)
    px, pz = probe(B)
    S = lambda s: side(s, 0.5)
    r0 = rear(LR + 1.0)
    f0 = front(LF - 1.2)
    cy = lambda y: corner_(rows[max(i for i, q in enumerate(Y) if q <= y + 1e-6)]) - 0.05
    md.lin = take(B, B.faces[:], False)
    arches(md, B, wb[:1], wr, W)
    arches(md, B, wb[1:], wr, W, inner=0.60)
    DG = Mat('#0c0e12', 0.05, 0, 0, t='plain', g=0.6).but(d='decalE', k=2)
    for s in (1, -1):
        for y0, y1 in R_:
            for a, b in E:
                if sl:
                    q = window(md, B, [(a, y0), (a, y1), (b, y1), (b, y0)], 'x', S(s), BLK, 0.022, 0.006, None, r=0, flush=1)
                    push(q, -0.006)
                    md.add(q, DG, 180, 'N', planuv('curtain', (0, (y0 + y1) / 2, (a + b) / 2), RIGHT[('x', s)], (0, 1, 0), a - b, y1 - y0))
                else:
                    win(md, B, s, a, b, y0, y1, W, BLK, 0.022, 0.006, 'g_side', (), False, None, 1)
        for z in (2.30, 0.72, -0.86):
            gapline(md, B, [(z, 0.44), (z, 1.08), (z - 1.50, 1.08), (z - 1.50, 0.44)], 'x', S(s), 0.006, 0.008)
            md.add(box(s * (W - 0.006) - 0.012, 0.60, z - 0.82, s * (W - 0.006) + 0.012, 0.66, z - 0.68, 0.004, 1), TRIM)
        md.add(box(s * 0.72 - 0.34, 0.20, wb[1] - wr - 0.20, s * 0.72 + 0.34, 0.62, wb[1] - wr - 0.19, 0), RUB)
        md.add(
            tube(
                [(s * (px(LR + 1.0, 1.16, s) + 0.003), 1.13, D[1] - 0.05 if s > 0 else LF - 0.75), (s * (W + 0.003), 1.13, LR + 0.2)],
                0.010,
                5,
            ),
            CHR if sl else TRIM,
        )
    y0, y1 = R_[0]
    s = -1
    a = min(4.94, cy(y0)), min(4.94, cy(2.04 if sl else 2.16))
    yy = 2.04 if sl else 2.16
    win(md, B, s, a[0], D[1], y0 if sl else 1.40, yy, W, BLK, 0.024, 0.006, 'g_side', (), True, a[1])
    # door: one leaf with a tall pane, folds inwards
    yd = 2.24
    hole(md, B, [(D[0], 0.42), (D[0] - 0.06, yd), (D[1], yd), (D[1], 0.42)], 'x', S(1))
    md.add(tube([(W + 0.002, 0.42, D[0]), (W + 0.002, yd, D[0] - 0.06), (W + 0.002, yd, D[1]), (W + 0.002, 0.42, D[1])], 0.014, 6), TRIM)
    leaf_(md, W, D[1] + 0.012, D[0] - 0.075, 0.45, yd - 0.02, 12, BLK, 0.95, PAINT)
    md.hinge[12] = [W - 0.02, 1.3, D[0] - 0.075]
    for i in range(4):
        u = 0.46 + (fl - 0.46) * i / 4
        md.add(box(0.44 + 0.17 * (3 - i), u - 0.03, D[1] + 0.02, W - 0.05, u, D[0] - 0.08, 0), FLOOR)
    # face
    window(md, B, [(-c, 1.28), (c, 1.28), (c - 0.06, wt), (-c + 0.06, wt)], 'z', f0, BLK, 0.034, 0.006, 'g_bus', r=0.14)
    [wiper(md, None, x, 1.34, 1.92, lambda y: pz(0, y, 1)) for x in (-0.70, 0.12)]
    zb = pz(0, wt - 0.24, 1) - 0.09
    sp = math.atan2(pz(0, wt - 0.40, 1) - pz(0, wt - 0.10, 1), 0.30)
    face(
        md, 'sl_name' if sl else 'air_name', T(0, wt - 0.24, zb) @ rot('X', -sp) @ AX['z'], 1.24 if sl else 1.70, 0.31 if sl else 0.279, BRD
    )
    for s in (1, -1):
        q = [(s * 0.52, 0.80), (s * (c + 0.04), 0.90), (s * (c + 0.10), 1.12), (s * 0.62, 0.99)]
        glasslamp(md, B, q, f0, pz, 1, 0.06, ((s * 0.88, 0.965, 0.062), (s * 0.72, 0.925, 0.052)), BLK, 0.03)
        rl(md, s * 0.93, 0.80, pz(s * 0.93, 0.80, 1) + 0.002, 0.034, 1, 'ind', BLK)
        rl(md, s * 0.70, 0.58, pz(s * 0.70, 0.58, 1) + 0.05, 0.050)
        x = 1.03
        for yy, kd, r in ((1.36, 'tail', 0.066), (1.20, 'tail', 0.058), (1.05, 'ind', 0.056), (0.91, 'rev', 0.048)):
            rl(md, s * x, yy, LR + 0.004, r, -1, kd)
        for z in (LF - 1.3, 1.2, -1.2, LR + 0.6):
            md.add(box(s * (W + 0.001) - 0.005, 1.20, z - 0.05, s * (W + 0.001) + 0.005, 1.23, z + 0.05, 0), Mat('#ffb21e', 0.3, 0, 0, 3))
    q = grid(
        [
            [(x, y, pz(x, 0.55, 1) + d) for x in [-0.98 + 0.245 * i for i in range(9)]]
            for y, d in ((0.33, -0.03), (0.36, 0.05), (0.56, 0.07), (0.70, 0.045), (0.735, -0.01))
        ]
    )
    q.normal_update()
    facing(q, (0, 0, 1))
    md.cur = 1
    zf = pz(0, 0.55, 1)
    md.hinge[1] = [1.0, 0.55, round(zf, 3)]
    md.add(q, PAINT, 50)
    md.add(box(-0.46, 0.40, zf + 0.045, 0.46, 0.66, zf + 0.075, 0.02, 1), ALU.but(c='#26282b', t='mesh'))
    md.cur = 8
    md.add(box(-0.27, 0.36, zf + 0.080, 0.27, 0.50, zf + 0.090, 0), TRIM)
    md.cur = 2
    md.hinge[2] = [1.0, 0.50, round(LR - 0.02, 3)]
    md.add(dens(box(-1.14, 0.34, LR - 0.07, 1.14, 0.62, LR + 0.06, 0.035, 1), 0.45, 0), TRIM.but(c='#1a1b1e', r=0.4))
    md.cur = 9
    md.add(box(-0.27, 0.66, LR - 0.028, 0.27, 0.80, LR + 0.02, 0), TRIM)
    md.cur = 0
    md.add(box(-0.60, 0.84, LR - 0.014, 0.60, 1.30, LR + 0.01, 0.01, 1), BLK)
    [md.add(box(-0.54, 0.89 + i * 0.075, LR - 0.022, 0.54, 0.92 + i * 0.075, LR - 0.010, 0), ALU.but(c='#3a3d40')) for i in range(5)]
    if sl:
        for s in (1, -1):  # one painting over the whole side, in two halves; whoever stands beside it reads it from left to right
            for nm, z in (('sl_a', 2.55 * s - 0.05), ('sl_b', -2.60 * s - 0.05 if s > 0 else 2.55)):
                decal(md, B, nm, 'x', s, (z, 1.185), 5.20, 0.60, PAINT, S(s))
        decal(md, B, 'sl_rear', 'z', -1, (0, 2.30), 1.92, 1.44, PAINT, r0)
        decal(md, B, 'sl_tags', 'z', 1, (0, 1.04), 0.64, 0.28, PAINT, f0)
        for s in (1, -1):
            for i in range(11):
                z = 4.1 - i * 0.92
                x = px(z, 3.08, s)
                bead(md, s * (x + 0.002), 3.08, z, (s, 0.25, 0), 0.026, i)
        for i in range(7):
            x = -0.78 + 0.26 * i
            bead(md, x, 3.02, pz(x, 3.02, 1) + 0.002, (0, 0.5, 1), 0.026, i + 2)
        for i in range(5):
            bead(md, -0.8 + 0.4 * i, 3.12, LR + 0.10, (0, 0.1, -1), 0.026, i + 1)
        for i in range(15):
            t = i / 14 * 2 - 1
            x = t * 0.86
            yy = wt - 0.52 - 0.16 * (1 - t * t)
            garl(md, x, yy, pz(x, yy, 1) + 0.022, 0.030, i)
    else:
        window(md, B, [(-0.90, 1.72), (0.90, 1.72), (0.86, 2.70), (-0.86, 2.70)], 'z', r0, BLK, 0.030, 0.006, 'g_rear', r=0.10)
        for s in (1, -1):
            decal(md, B, 'air_name', 'x', s, (-0.10, 1.355), 2.90, 0.4757, PAINT, S(s))
            decal(md, B, 'air_plane', 'x', s, (-3.90, 1.33), 0.52, 0.52, PAINT, S(s))
    inner(md, 0.035, CEIL, fl)
    SK = Mat('#23262b', 0.4, 0, 0.8)
    BLU = Mat('#14467c', 0.2, 0, 0.8)

    def col(p):
        y = p.y
        if y < 0.34:
            return TRIM
        for a, b in R_:
            if a < y < b and p.z > LR + 0.12:
                return BLK
        if p.z > LF - 1.0 and 1.25 < y < wt + 0.03:
            return BLK
        if sl:
            return SK if y < 0.70 else PAINT
        return BLU if y < 0.70 else PAINT

    mask_(B, (1.25, wt + 0.03), front(LF - 1.0))
    paint_(md, B, col)
    # mirrors like the horns of a bull, air conditioner, inside
    for s in (1, -1):
        md.cur = 5 if s > 0 else 6
        y = 2.52 if sl else 2.42
        z = pz(0.95, y, 1)
        A = spline([(s * 1.02, y + 0.18, z - 0.12), (s * 1.22, y + 0.24, z + 0.16), (s * 1.36, y + 0.02, z + 0.34)], 4)
        md.add(tube(A, 0.028, 6), BLK)
        x = s * 1.36
        md.add(box(x - 0.12, y - 0.52, z + 0.26, x + 0.12, y + 0.04, z + 0.38, 0.05, 2), BLK)
        md.add(box(x - 0.10, y - 0.50, z + 0.256, x + 0.10, y + 0.0, z + 0.2585, 0), MIRR)
        md.cur = 0
    t = Y[-1]
    md.add(box(-0.88, t - 0.06, -2.7, 0.88, t + 0.15, 0.4, 0.08, 2), WHT)
    floor_(md, -W + 0.06, W - 0.06, fl, LR + 0.15, D[1] - 0.02, wb, 0.2, FLOOR.but(g=0))
    md.add(box(-W + 0.06, fl - 0.05, D[1] - 0.02, 0.42, fl, LF - 0.55, 0), FLOOR.but(g=0))
    cab(md, -0.60, fl - 0.10, LF - 1.02, 0)
    if sl:  # a wall with a curtain, behind it two storeys of berths that nobody sees from the street
        z = D[1] - 0.12
        [
            md.add(facing(q, (0, 0, 1)), CREAM.but(p=0, g=0, t='panel'))
            for q in [
                polyz([(s * 0.34, fl), (s * 1.21, fl), (s * 1.20, 2.95), (s * 1.14, 3.16), (s * 1.02, 3.30), (s * 0.34, 3.30)], z)
                for s in (1, -1)
            ]
            + [polyz([(-0.34, 3.0), (0.34, 3.0), (0.34, 3.30), (-0.34, 3.30)], z)]
        ]
        C = grid([[(-0.36 + 0.72 * i / 12, y, z - 0.05 + 0.022 * math.sin(i * 1.9)) for i in range(13)] for y in (fl + 0.05, 3.02)])
        C.normal_update()
        facing(C, (0, 0, 1))
        md.add(C, Mat('#7a1c2c', 0.9, t='cloth', g=0), 60)
        for yy in (fl + 0.30, fl + 1.12):
            md.add(box(-W + 0.08, yy, LR + 0.3, -0.40, yy + 0.12, z - 0.06, 0), SEATM)
            md.add(box(0.40, yy, LR + 0.3, W - 0.08, yy + 0.12, z - 0.06, 0), SEATM)
    strip_(md, 0, 3.32 if sl else 3.16, LF - 1.9, LF - 2.6 if sl else LR + 0.8, 1 if sl else 6, 0.06, LIT.but(c='#cfe0ff'))
    md.S = [[0, 0.43, round(zf + 0.092, 3), 1, 0.25, 0.056, 'p'], [0, 0.73, round(LR - 0.030, 3), -1, 0.25, 0.056, 'p']]
    md.head = [0.88, 0.965, round(pz(0.88, 0.965, 1) + 0.02, 3)]
    md.tail = [1.03, 1.30, round(LR - 0.04, 3)]
    return md


# ---------------------------------------------------------------- open to the sky: the sightseeing double-decker
def take2(q):  # the same sheet seen from behind
    o = new()
    [o.faces.new([o.verts.new(v.co) for v in reversed(f.verts)]) for f in q.faces]
    return o


def tour():
    """lower deck, floor, open platform and stairs like the old double-decker's; above it benches, a low windscreen, a rail and a striped awning"""
    md = base(4.75, 1.25, 0.42, None)
    W = 1.25
    LF, LR = 4.75, -4.75
    wb = [2.75, -2.75]
    wr = 0.50
    fl = 0.62
    u = 2.46
    md.grime = grimer([(wb[0], wr), (wb[1], wr)], LR, 0.42, 0.08, 0.5)
    y0, y1 = 1.40, 2.10
    TE = Mat('#0e7c86', 0.18, 0, 0.8)
    SA = Mat('#f0a51e', 0.2, 0, 0.8)
    TE.amin = SA.amin = 0.82
    Y = [0.42, 0.84, y0, y1, 2.36, 2.62, 3.26]
    HW = [1.215, 1.245, 1.25, 1.25, 1.25, 1.25, 1.25]
    rk = [0.02, 0, 0, 0.05, 0.08, 0.09, 0.14]
    rows = [(y, w, LF - a, LR, 0.24, 0.14, 0.10) for y, w, a in zip(Y, HW, rk)]
    E = [(3.36 - 0.985 * i, 3.36 - 0.985 * i - 0.90) for i in range(8)]
    P = [4.34, 3.86, 3.42] + [v for a, b in E for v in (a, b)]
    zs = sorted(set(round(v, 3) for v in P), reverse=True)
    B = skin_(rows, [0.92, 0.46, 0.03, -0.03, -0.46, -0.92], [-1.0, -0.5, 0, 0.5, 1.0], zs, 4, 2, False, 2)
    px, pz = probe(B)
    S = lambda s: side(s, 0.5)
    f0 = front(LF - 1.0)
    r0 = rear(LR + 1.0)
    md.lin = take(B, B.faces[:], False)
    arches(md, B, wb[:1], wr, W)
    arches(md, B, wb[1:], wr, W, inner=0.60)
    for s in (1, -1):
        for i, (a, b) in enumerate(E):
            if s > 0 and i >= 7:
                continue
            win(md, B, s, a, b, y0, y1, W, CHR, 0.022, 0.012, 'g_win', (), False)
        md.add(
            tube([(s * (W + 0.004), 1.31, LF - 0.30 if s < 0 else 3.40), (s * (W + 0.004), 1.31, LR + 0.18 if s < 0 else -3.36)], 0.012, 6),
            CHR,
        )
        md.add(tube([(s * (W + 0.004), 2.33, LF - 0.32), (s * (W + 0.004), 2.33, LR + 0.16)], 0.014, 6), CHR)
        for z in (3.9, 1.3, -1.3, -4.2):
            md.add(
                lathe([(0.030, 0), (0.030, 0.012), (0, 0.022)], 8, T(s * (W - 0.006), 2.22, z) @ AX['x' if s > 0 else '-x']),
                SIGNL if s > 0 else Mat('#ffb21e', 0.3, 0, 0, 3),
            )
    win(md, B, -1, 4.34, 3.42, y0, y1, W, CHR, 0.022, 0.012, 'g_side', (), True)
    D = [(-3.42, 0.52), (-3.42, 2.24), (-4.36, 2.24), (-4.36, 0.52)]
    hole(md, B, D, 'x', S(1))
    md.add(tube([(W + 0.002, y, z) for z, y in D], 0.016, 6, True), CHR)
    F = [(4.36, 0.52), (4.36, 2.20), (3.54, 2.20), (3.54, 0.52)]
    hole(md, B, F, 'x', S(1))
    md.add(tube([(W + 0.002, y, z) for z, y in F], 0.014, 6, True), TRIM)
    leaf_(md, W, 3.955, 4.35, 0.55, 2.18, 12, CHR, 1.2, TE)
    leaf_(md, W, 3.55, 3.945, 0.55, 2.18, 13, CHR, 1.2, TE)
    md.hinge[12] = [W - 0.02, 1.3, 4.35]
    md.hinge[13] = [W - 0.02, 1.3, 3.55]
    for z in (-3.60, -4.16):
        md.add(tube([(W - 0.10, fl, z), (W - 0.10, 2.36, z)], 0.017, 6), POLEY)
    # face: round and friendly
    for a, b in ((-0.98, -0.03), (0.03, 0.98)):
        window(md, B, [(a, 1.32), (b, 1.32), (b, y1 + 0.10), (a, y1 + 0.10)], 'z', f0, CHR, 0.026, 0.012, 'g_bus', r=0.10)
        wiper(md, None, a + 0.12, 1.37, 1.80, lambda y, x=(a + b) / 2: pz(x, y, 1))
    G = [(-0.36, 0.74), (0.36, 0.74), (0.44, 1.16), (-0.44, 1.16)]
    zg = pz(0, 0.95, 1)
    take(B, carve(B, rnd(G, 0.10, 2), 'z', f0))
    md.add(box(-0.48, 0.70, zg - 0.10, 0.48, 1.20, zg - 0.08, 0), ALU.but(c='#2e3134', t='mesh'))
    md.add(tube([(a, b, pz(a, b, 1) + 0.004) for a, b in rnd(G, 0.10, 2)], 0.017, 6, True), CHR)
    for i in range(9):
        x = -0.34 + 0.085 * i
        md.add(tube([(x, 0.76, zg - 0.012), (x * 1.12, 1.14, zg - 0.012)], 0.010, 5), CHR)
    md.add(lathe([(0.085, 0.01), (0.09, 0.03), (0.07, 0.042), (0, 0.046)], 18, T(0, 1.24, pz(0, 1.24, 1)) @ AX['z']), CHR)
    for s in (1, -1):
        rl(md, s * 0.78, 0.98, pz(s * 0.78, 0.98, 1) + 0.006, 0.115)
        rl(md, s * 0.54, 0.62, pz(s * 0.54, 0.62, 1) + 0.03, 0.058)
        rl(md, s * 1.0, 0.76, pz(s * 0.98, 0.76, 1) - 0.006, 0.046, 1, 'ind')
    for s in (1, -1):
        for yy, kd, r in ((1.12, 'tail', 0.066), (0.96, 'ind', 0.056), (0.82, 'rev', 0.046)):
            rl(md, s * 1.0, yy, LR + 0.004, r, -1, kd)
    window(md, B, [(-0.72, 1.46), (0.72, 1.46), (0.72, y1), (-0.72, y1)], 'z', r0, CHR, 0.024, 0.012, 'g_rear', r=0.07)
    zf = pz(0, 0.6, 1)
    md.cur = 1
    md.hinge[1] = [0.98, 0.55, round(zf + 0.03, 3)]
    md.add(dens(box(-1.16, 0.44, zf - 0.02, 1.16, 0.62, zf + 0.075, 0.05, 2), 0.4, 0), CHR)
    md.cur = 2
    md.hinge[2] = [0.95, 0.52, round(LR - 0.03, 3)]
    md.add(dens(box(-1.10, 0.44, LR - 0.075, 1.10, 0.58, LR + 0.02, 0.04, 2), 0.4, 0), CHR)
    md.cur = 8
    md.add(box(-0.28, 0.46, zf + 0.072, 0.28, 0.60, zf + 0.080, 0), TRIM)
    md.cur = 9
    md.add(box(-0.28, 0.64, LR - 0.03, 0.28, 0.80, LR + 0.01, 0), TRIM)
    md.cur = 0
    mirrors(md, W, 2.22, LF - 0.16, 0.22, 0.40, 0.10, CHR)
    y = 2.50
    zb = pz(0.5, y, 1)
    md.add(box(-0.82, y - 0.15, zb - 0.10, 0.82, y + 0.15, zb + 0.10, 0.03, 2), TE)
    face(md, 'tour_name', T(0, y, zb + 0.1015) @ AX['z'], 1.52, 0.25, BRD)
    face(md, 'tour_name', T(0, 2.50, LR - 0.006) @ AX['-z'], 1.52, 0.25, BRD)
    for s in (1, -1):
        decal(md, B, 'tour_side', 'x', s, (-0.35, 2.86), 4.80, 0.75, SA, S(s))
        decal(md, B, 'tour_name', 'x', s, (0.0, 1.08), 2.40, 0.394, TE, S(s))
    inner(md, 0.03, CREAM.but(p=0, g=0, t='panel'), fl)
    paint_(md, B, lambda c: TE if c.y < y0 or y1 < c.y < 2.36 else CREAM if c.y < 2.36 else SA)
    # top of the panel: a padded edge and a chrome rail; a low windscreen in front
    ring = [
        (x, y, z)
        for (x, y, z) in ring_(
            (3.26, W - 0.02, LF - 0.14, LR + 0.01, 0.24, 0.14, 0.10), [0.6, 0, -0.6], [-0.6, 0, 0.6], [3.4, 1.0, -1.4, -3.8], 3, 2
        )[0]
    ]
    md.add(tube(ring, 0.030, 6, True), VINYLB.but(c='#7a1c24', t='rexine'))
    md.add(tube([(x * 0.985, 3.46, z * 0.99) for x, y, z in ring], 0.016, 6, True), CHR)
    [md.add(tube([(x * 0.985, 3.26, z * 0.99), (x * 0.985, 3.46, z * 0.99)], 0.011, 5), CHR) for x, y, z in ring[::2]]
    for i in range(4):
        a, b = -1.12 + 0.56 * i, -1.12 + 0.56 * (i + 1)
        za, zc = LF - 0.20 - 0.10 * (abs(a) / W) ** 2.4, LF - 0.20 - 0.10 * (abs(b) / W) ** 2.4
        q = new()
        q.faces.new(
            [q.verts.new(p) for p in ((a + 0.02, 3.30, za), (b - 0.02, 3.30, zc), (b - 0.02, 3.86, zc - 0.16), (a + 0.02, 3.86, za - 0.16))]
        )
        md.add(facing(q, (0, 0, 1)), GLASS, 180, None, paneuv([(a, 3.30), (b, 3.30), (b, 3.86), (a, 3.86)], 'z', 'g_car'))
        md.add(
            tube([(a + 0.01, 3.28, za), (a + 0.01, 3.88, za - 0.165), (b - 0.01, 3.88, zc - 0.165), (b - 0.01, 3.28, zc)], 0.013, 6), CHR
        )
    # floors, stairs, benches come from the shared block, awning over the last rows
    floor_(md, -W + 0.05, W - 0.05, fl, -3.38, LF - 0.25, wb, wr + 0.10, FLOOR.but(g=0), 0.80, 0.06)
    md.add(box(-W + 0.05, fl - 0.06, LR + 0.1, W - 0.05, fl, -3.38, 0), FLOOR.but(g=0))
    pods(md, [(z, 0.83 if z > 0 else 0.57) for z in wb], 0.60, 1.16, 0.64, 1.20)
    cab(md, -0.62, fl, LF - 0.60, 0.42)
    md.add(box(-1.10, fl, 3.10, 0.10, 1.60, 3.14, 0), CREAM.but(p=0, g=0))
    md.add(box(-W + 0.05, u - 0.07, -3.20, W - 0.05, u, LF - 0.26, 0), WOOD.but(g=0))
    md.add(box(-0.10, u - 0.07, LR + 0.08, W - 0.05, u, -3.20, 0), WOOD.but(g=0))
    for i in range(8):
        md.add(
            box(-W + 0.10, fl + 0.21 * (i + 1) - 0.035, -4.62 + 0.20 * i, -0.34, fl + 0.21 * (i + 1), -4.62 + 0.20 * i + 0.24, 0),
            FLOOR.but(g=0),
        )
    md.add(tube([(-0.18, u, -3.24), (-0.18, 3.36, -3.24), (-0.18, 3.36, LR + 0.2), (-0.18, u, LR + 0.2)], 0.014, 6), CHR)
    strip_(md, 0, u - 0.10, 3.6, -3.2, 6, 0.05)
    STP = [Mat('#1c7f88', 0.9, t='canvas', g=0), Mat('#f2ead6', 0.9, t='canvas', g=0)]
    for i in range(9):
        a = -3.05 + 0.0 * i
        x0 = -1.26 + 0.28 * i
        x1 = x0 + 0.28
        H = lambda x: 4.62 - 0.16 * (x / 1.26) ** 2
        for d in (0, -0.012):
            q = grid(
                [
                    [(x0, H(x0) + d, z) for z in (-1.05, -2.0, -3.0, -4.0, -4.72)],
                    [(x1, H(x1) + d, z) for z in (-1.05, -2.0, -3.0, -4.0, -4.72)],
                ]
            )
            q.normal_update()
            facing(q, (0, 1 if d == 0 else -1, 0))
            md.add(q, STP[i % 2], 60)
        for z, n in ((-1.05, 1), (-4.72, -1)):
            q = new()
            q.faces.new(
                [
                    q.verts.new(p)
                    for p in (
                        (x0, H(x0), z),
                        (x1, H(x1), z),
                        ((x0 + x1) / 2 + 0.10, H(x1) - 0.15, z),
                        ((x0 + x1) / 2 - 0.10, H(x0) - 0.15, z),
                    )
                ]
            )
            md.add(facing(q, (0, 0, n)), STP[i % 2], 20)
            md.add(take2(q), STP[i % 2], 20)
    for s in (1, -1):
        for z in (-1.15, -2.9, -4.62):
            md.add(tube([(s * (W - 0.06), 3.26, z), (s * (W - 0.03), 4.48, z)], 0.016, 6), CHR)
        md.add(tube([(s * (W - 0.01), 4.46, -1.0), (s * (W - 0.01), 4.46, -4.76)], 0.016, 6), CHR)
    md.S = [[0, 0.53, round(zf + 0.082, 3), 1, 0.26, 0.062, 'p'], [0, 0.72, round(LR - 0.032, 3), -1, 0.26, 0.062, 'p']]
    md.head = [0.78, 0.98, round(pz(0.78, 0.98, 1) + 0.04, 3)]
    md.tail = [1.0, 1.10, round(LR - 0.05, 3)]
    return md


# ---------------------------------------------------------------- the van that takes a whole family to the temple
def ttvan():
    """high-roofed minibus with a short nose, four windows a side with little curtains, a rack on the roof"""
    md = Model()
    md.hinge = {}
    W = 0.96
    LF, LR = 2.95, -2.95
    wb = [1.92, -1.72]
    wr = 0.35
    fl = 0.68
    md.grime = grimer([(wb[0], wr), (wb[1], wr)], LR, 0.30, 0.05, 0.5)
    y0, y1 = 1.34, 1.90
    Y = [0.30, 0.56, 0.88, 1.06, 1.20, y0, 1.62, y1, 2.14, 2.34, 2.44]
    HW = [0.90, 0.95, 0.96, 0.955, 0.95, 0.945, 0.93, 0.91, 0.875, 0.77, 0.50]
    rk = [0.14, 0.02, 0.05, 0.24, 0.50, 0.66, 0.88, 1.10, 1.38, 1.78, 2.45]
    rf = [0.28, 0.30, 0.30, 0.30, 0.30, 0.24, 0.22, 0.20, 0.22, 0.26, 0.22]
    rows = [
        (y, w, LF - a, LR + (0.04 if i == 0 else 0.02 * max(0, y - 1.3)), r, 0.12, 0.16)
        for i, (y, w, a, r) in enumerate(zip(Y, HW, rk, rf))
    ]
    E = [(0.86 - 0.90 * i, 0.86 - 0.90 * i - 0.83) for i in range(4)]
    P = [1.86, 1.42, 0.98] + [v for a, b in E for v in (a, (a + b) / 2, b)]
    zs = sorted(set(round(v, 3) for v in P), reverse=True)
    B = skin_(rows, [0.55, 0.28, 0, -0.28, -0.55], [-0.7, -0.35, 0, 0.35, 0.7], zs, 4, 2, True, 2)
    md.lin = take(B, B.faces[:], False)
    px, pz = probe(B)
    S = lambda s: side(s, 0.4)
    f0 = front(1.2)
    r0 = rear(LR + 0.6)
    for s in (1, -1):
        for z in wb:
            take(B, carve(B, circle(z, wr, wr + 0.075, 18), 'x', S(s)))
            md.add(
                tube(
                    [
                        (
                            s * (px(z + math.cos(a) * (wr + 0.075), max(wr + math.sin(a) * (wr + 0.075), 0.46), s) + 0.003),
                            max(wr + math.sin(a) * (wr + 0.075), 0.32),
                            z + math.cos(a) * (wr + 0.075),
                        )
                        for a in [i / 12 * PI for i in range(13)]
                    ],
                    0.012,
                    6,
                ),
                TRIM,
            )
        window(md, B, [(1.70, y0), (1.34, y1), (0.98, y1), (0.98, y0)], 'x', S(s), TRIM, 0.018, 0.010, 'g_side', r=0.03)
        G = [(1.88, 0.92), (1.86, 1.27), (0.94, 1.27), (0.94, 0.44), (1.42, 0.44)]
        gapline(md, B, G, 'x', S(s), 0.005, 0.007)
        take(md.lin, carve(md.lin, G, 'x', S(s)))
        q = take(B, carve(B, inset(G, 0.0055), 'x', S(s)))
        n = md.cur = 12 if s > 0 else 13
        md.hinge[n] = [round(s * px(1.80, 1.0, s), 3), 0.85, 1.86]
        lining(q, 0.012, DARK, md)
        md.add(q, PAINT, 180, 'N')
        handle(md, px, 1.06, 1.12, s, TRIM)
        md.cur = 0
        for a, b in E:
            win(md, B, s, a, b, y0, y1, 0.93, TRIM, 0.018, 0.010, 'g_side', (), True)
            [
                md.add(
                    facing(
                        (lambda q: (q.normal_update(), q)[1])(
                            grid(
                                [
                                    [(s * (0.875 - 0.010 * math.sin(j * 2.1)), yy, z + d * j * 0.028) for j in range(5)]
                                    for yy in (y0 + 0.02, y1 - 0.02)
                                ]
                            )
                        ),
                        (s, 0, 0),
                    ),
                    Mat('#c8a04a', 0.9, t='cloth', g=0),
                    60,
                )
                for z, d in ((a - 0.02, -1), (b + 0.02, 1))
            ]
    gapline(md, B, [(0.90, 0.44), (0.90, 1.98), (-0.06, 1.98), (-0.06, 0.44)], 'x', S(1), 0.005, 0.007)
    md.add(tube([(px(z, 1.24, 1) + 0.001, 1.24, z) for z in (-0.10, -0.7, -1.4, -2.0)], 0.008, 5), TRIM)
    handle(md, px, 0.06, 1.10, 1, TRIM)
    window(md, B, [(-0.70, 1.30), (0.70, 1.30), (0.62, 1.93), (-0.62, 1.93)], 'z', f0, TRIM, 0.024, 0.008, 'g_car', r=0.07)
    [wiper(md, None, x, 1.35, 1.72, lambda y: pz(0, y, 1)) for x in (-0.52, 0.06)]
    window(md, B, [(-0.62, 1.36), (0.62, 1.36), (0.58, 1.90), (-0.58, 1.90)], 'z', r0, TRIM, 0.022, 0.008, 'g_rear', r=0.06)
    G = rnd([(-0.42, 0.74), (0.42, 0.74), (0.46, 0.96), (-0.46, 0.96)], 0.04, 2)
    zg = pz(0, 0.85, 1)
    take(B, carve(B, G, 'z', f0))
    md.add(box(-0.50, 0.70, zg - 0.10, 0.50, 1.0, zg - 0.08, 0), ALU.but(c='#2e3134', t='mesh'))
    md.add(tube([(a, b, pz(a, b, 1) + 0.003) for a, b in G], 0.010, 6, True), CHR)
    for i in range(3):
        md.add(box(-0.42, 0.775 + i * 0.058, zg - 0.022, 0.42, 0.800 + i * 0.058, zg - 0.004, 0), CHR if i == 1 else TRIM)
    for s in (1, -1):
        glasslamp(
            md,
            B,
            [(s * 0.50, 0.74), (s * 0.80, 0.76), (s * 0.84, 0.97), (s * 0.53, 0.95)],
            f0,
            pz,
            1,
            0.05,
            ((s * 0.62, 0.85, 0.052), (s * 0.74, 0.86, 0.044)),
            TRIM,
            0.02,
        )
        rl(md, s * 0.62, 0.50, pz(s * 0.62, 0.50, 1) + 0.045, 0.042)
        for yy, kd, r in ((1.06, 'tail', 0.052), (0.94, 'ind', 0.044), (0.84, 'rev', 0.036)):
            rl(md, s * 0.80, yy, LR + 0.012, r, -1, kd, TRIM)
        md.cur = 5 if s > 0 else 6
        md.add(tube(spline([(s * 0.92, 1.36, 1.72), (s * 1.05, 1.42, 1.80), (s * 1.12, 1.46, 1.80)], 3), 0.012, 6), TRIM)
        md.add(box(s * 1.12 - 0.075, 1.34, 1.765, s * 1.12 + 0.075, 1.62, 1.825, 0.02, 2), TRIM)
        md.add(box(s * 1.12 - 0.062, 1.355, 1.7615, s * 1.12 + 0.062, 1.605, 1.7645, 0), MIRR)
        md.cur = 0
        decal(md, B, 'van_name', 'x', s, (-0.35, 0.92), 1.75, 0.574, PAINT, S(s))
    for z, s in ((wb[1] - wr - 0.12, 1), (wb[1] - wr - 0.12, -1)):
        md.add(box(s * 0.64 - 0.12, 0.18, z, s * 0.64 + 0.12, 0.50, z + 0.01, 0), RUB)
    q = grid(
        [
            [(x, y, pz(x, 0.48, 1) + d) for x in [-0.80 + 0.2 * i for i in range(9)]]
            for y, d in ((0.32, -0.03), (0.35, 0.05), (0.54, 0.065), (0.64, 0.045), (0.67, -0.01))
        ]
    )
    q.normal_update()
    facing(q, (0, 0, 1))
    zf = pz(0, 0.5, 1)
    md.cur = 1
    md.hinge[1] = [0.78, 0.48, round(zf, 3)]
    md.add(q, TRIM.but(c='#25272a', r=0.45), 50)
    md.cur = 8
    md.add(box(-0.255, 0.40, zf + 0.062, 0.255, 0.52, zf + 0.074, 0), TRIM)
    md.cur = 2
    md.hinge[2] = [0.78, 0.46, round(LR, 3)]
    md.add(dens(box(-0.90, 0.36, LR - 0.07, 0.90, 0.54, LR + 0.05, 0.03, 1), 0.4, 0), TRIM.but(c='#25272a', r=0.45))
    md.cur = 9
    md.add(box(-0.255, 0.72, LR - 0.018, 0.255, 0.84, LR + 0.02, 0), TRIM)
    md.cur = 0
    inner(md, 0.022, CEIL, fl)
    mask_(B, (0.42,), lambda f: True)
    paint_(md, B, lambda c: TRIM if c.y < 0.42 else PAINT)
    md.add(box(-0.86, fl - 0.05, LR + 0.15, 0.86, fl, 1.95, 0), CARPET)
    md.add(box(-0.80, 0.28, LR + 0.2, 0.80, 0.40, 2.3, 0), DARK)
    wellx(md, wb[0], wr, wr + 0.075, 0.55, 0.93, 0.32)
    wellx(md, wb[1], wr, wr + 0.075, 0.55, 0.94, 0.32)
    md.add(box(-0.86, 0.72, 1.62, 0.86, 1.24, 2.02, 0.05, 2), VINYLB)
    steer(md, -0.40, 1.30, 1.50, 0.19, 0.72)
    face(md, 'd_car', T(-0.40, 1.19, 1.616) @ AX['-z'], 0.36, 0.135, PIC)
    face(md, 'd_radio', T(0.02, 1.08, 1.616) @ AX['-z'], 0.18, 0.066, PIC)
    for x in (-0.42, 0.42):
        md.add(box(x - 0.24, 0.80, 0.68, x + 0.24, 0.94, 1.16, 0.04, 2), SEATB.but(c='#5a5148'))
        md.add(box(x - 0.24, 0.92, 0.62, x + 0.24, 1.52, 0.72, 0.04, 2), SEATB.but(c='#5a5148'))
    strip_(md, 0, 2.36, 0.9, -2.4, 3, 0.05)
    IR = Mat('#c8ccce', 0.3, 0.8)  # rack with bedding rolls and bags
    for s in (1, -1):
        md.add(tube([(s * 0.66, 2.62, 0.70), (s * 0.66, 2.62, -2.60)], 0.013, 5), IR)
        [md.add(tube([(s * 0.66, 2.40, z), (s * 0.66, 2.62, z)], 0.011, 5), IR) for z in (0.66, -0.4, -1.5, -2.56)]
    for z in (0.70, -0.12, -0.95, -1.78, -2.60):
        md.add(tube([(-0.66, 2.50, z), (0.66, 2.50, z)], 0.011, 5), IR)
    for z in (0.70, -2.60):
        md.add(tube([(-0.66, 2.62, z), (0.66, 2.62, z)], 0.013, 5), IR)
    R = np.random.default_rng(8)
    for x0, z0, w, h, d, c in (
        (-0.30, -1.95, 0.28, 0.26, 0.36, '#7a2430'),
        (0.32, -2.0, 0.26, 0.30, 0.34, '#274a6a'),
        (0.05, -1.2, 0.44, 0.22, 0.26, '#4c5a3a'),
    ):
        q = box(x0 - w, 2.51, z0 - d, x0 + w, 2.51 + h, z0 + d, 0.07, 2)
        [setattr(v, 'co', v.co + V((R.uniform(-0.02, 0.02), R.uniform(-0.02, 0.02), R.uniform(-0.02, 0.02)))) for v in q.verts]
        md.add(q, Mat(c, 0.85, t='canvas', g=0.3), 70)
    md.S = [[0, 0.46, round(zf + 0.076, 3), 1, 0.24, 0.054, 'p'], [0, 0.78, round(LR - 0.020, 3), -1, 0.24, 0.054, 'p']]
    md.head = [0.68, 0.86, round(pz(0.68, 0.86, 1) + 0.02, 3)]
    md.tail = [0.80, 1.02, round(LR - 0.03, 3)]
    md.drv = [-0.40, 0.94, 0.98]
    md.wheelS = [-0.40, 1.30, 1.50, 0.19, 0.50]
    return md
