"""the rest of the street: scooter, delivery boxes, ambulance, luxury saloon, goods truck, water tanker, handcart. Invented designs and names only"""

from more import *

TINT = Mat((1, 1, 1), 0.82, 0, 0.4, t='canvas')  # paint .4: takes the colour of the instance, but as cloth, without lacquer


def loft2(md, st, mat, sub=2, uv=None):
    """body lofted along z from half sections (z, bottom, top, half width low, middle, high)"""
    rows = []
    for z, yb, yt, wb, wm, wt in st:
        h = yt - yb
        rows.append(
            [(0, yb, z), (wb, yb + 0.004, z), (wm, yb + 0.38 * h, z), (wm * 0.985, yb + 0.66 * h, z), (wt, yb + 0.93 * h, z), (0, yt, z)]
        )
    q = grid(rows, mirror=True)
    bmesh.ops.holes_fill(q, edges=[e for e in q.edges if e.is_boundary], sides=0)
    bmesh.ops.recalc_face_normals(q, faces=q.faces[:])
    q = keepN(subd(q, sub))
    if mat is not None:
        md.add(q, mat, 180, 'N', uv)
    return q


def loopx(x, yc, zc, hy, hz, n=2.6, N=20):
    return [
        (
            x,
            yc + math.copysign(abs(math.sin(a)) ** (2 / n), math.sin(a)) * hy,
            zc + math.copysign(abs(math.cos(a)) ** (2 / n), math.cos(a)) * hz,
        )
        for a in [(i + 0.5) / N * 2 * PI for i in range(N)]
    ]


def plate2(md, C, x0, x1, mat, bev=0.008, seg=2):
    """an outline [(z,y)] given thickness between two x planes"""
    bm = new()
    f = bm.faces.new([bm.verts.new((x0, y, z)) for z, y in C])
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    [setattr(v, 'co', v.co + V((x1 - x0, 0, 0))) for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bev:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, affect='EDGES', clamp_overlap=True)
    md.add(bm, mat)
    return bm


def stadium(z0, y0, r0, z1, y1, r1, n=9):
    a = math.atan2(y1 - y0, z1 - z0)
    return [(z0 + math.cos(t) * r0, y0 + math.sin(t) * r0) for t in [a + PI / 2 + i / (n - 1) * PI for i in range(n)]] + [
        (z1 + math.cos(t) * r1, y1 + math.sin(t) * r1) for t in [a - PI / 2 + i / (n - 1) * PI for i in range(n)]
    ]


def coil(md, a, b, r=0.0265, w=0.0042, turns=7, mat=CHR, t0=0.16, t1=0.84):
    a, b = V(a), V(b)
    d = (b - a).normalized()
    u = V((1, 0, 0))
    q = d.cross(u)
    n = turns * 8
    md.add(
        tube(
            [a.lerp(b, t0 + (t1 - t0) * i / n) + (u * math.cos(i / 8 * 2 * PI) + q * math.sin(i / 8 * 2 * PI)) * r for i in range(n + 1)],
            w,
            5,
        ),
        mat,
    )


def glasslamp(md, B, P, sel, pz, s=1, depth=0.035, bulbs=((0, 0, 0.03),), ring=TRIM, r=0.018):
    """a lamp behind a clear cover that follows the bodywork. bulbs: (x, y, radius)"""
    g = take(B, carve(B, rnd(P, r), 'z', sel))
    dk = take(g, g.faces[:], False)
    push(dk, -depth)
    md.add(dk, Mat('#2a2e33', 0.22, 0.75), 180, 'N')
    rm = take(g, g.faces[:], False)
    rim(rm, depth)
    md.add(rm, Mat('#5a5f64', 0.3, 0.7), 50, None)
    gl = take(g, g.faces[:], False)
    push(gl, -0.0015)
    md.add(gl, CLEARG, 180, 'N', lambda P, N: P[:, :2] * 8)
    md.add(tube([(a, b, pz(a, b, s) + 0.0015 * s) for a, b in rnd(P, r)], 0.0042, 6, True), ring)
    for x, y, k in bulbs:
        m = T(x, y, pz(x, y, s) - 0.010 * s) @ AX['z' if s > 0 else '-z']
        md.add(facing(lathe([(k, -0.002), (k * 0.8, -0.020), (k * 0.4, -0.029), (0, -0.030)], 18, m), (0, 0, s)), BOWL)
        md.add(lathe([(k * 0.55, -0.020), (k * 0.50, -0.002), (k * 0.22, 0.004), (0, 0.006)], 12, m), HEAD)


def cutat(bm, co, no, sel=None):
    """split the skin along a plane, so a change of colour has a clean edge"""
    F = [f for f in bm.faces if sel is None or sel(f)]
    g = set(F)
    [g.update(f.edges) or g.update(f.verts) for f in F]
    bmesh.ops.bisect_plane(bm, geom=list(g), dist=1e-5, plane_co=V(co), plane_no=V(no))
    return bm


def core(md, st, k=0.93, d=0.012):
    """a dark body inside a hollow shell: what you see through seams and slots"""
    loft2(md, [(z * 0.985, yb + d, yt - d, a * k, b * k, c * k) for z, yb, yt, a, b, c in st], DARK.but(g=0), 1)


def thick(md, q, d, mat):
    """the cut edges of a door leaf: a border as deep as the leaf is thick"""
    e = take(q, q.faces[:], False)
    old = e.faces[:]
    rim(e, d)
    bmesh.ops.delete(e, geom=[f for f in old if f.is_valid], context='FACES_ONLY')
    md.add(e, mat, 30, None)


def band(md, bm, ax, sel, x0, x1, y0, y1, mat):
    q = cut_(bm, take(bm, carve(bm, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], ax, sel)))
    if q.faces:
        md.add(q, mat, 180, 'N')


def scooter():
    """a gearless family scooter, the horse of every Mumbai household"""
    md = Model()
    md.hinge = {}
    WZ, RZ, R0 = 0.66, -0.60, 0.235
    md.grime = grimer([(WZ, R0), (RZ, R0)], -0.93, 0.27, 0.04, 0.34)
    # leg shield: round nose in front, flat towards the knees
    L = [
        (0.285, 0.490, 0.405, 0.130),
        (0.34, 0.548, 0.395, 0.176),
        (0.46, 0.602, 0.392, 0.214),
        (0.60, 0.616, 0.388, 0.232),
        (0.73, 0.594, 0.380, 0.222),
        (0.83, 0.560, 0.372, 0.186),
        (0.90, 0.530, 0.366, 0.146),
        (0.935, 0.512, 0.368, 0.112),
    ]
    A = grid([sring(*l, N=32, nf=2.3, nr=7) for l in L], close=True)
    capbm(A, lambda h: True)
    bmesh.ops.recalc_face_normals(A, faces=A.faces[:])
    A = keepN(subd(A, 1))
    px, pz = probe(A)
    for s in (1, -1):
        q = [(s * a, b) for a, b in ((0.100, 0.735), (0.178, 0.765), (0.168, 0.822), (0.092, 0.800))]
        g = take(A, carve(A, rnd(q, 0.014), 'z', front(0.42)))
        push(g, 0.0012)
        md.add(g, INDL if s > 0 else INDR, 180, 'N')
        md.add(tube([(a, b, pz(a, b, 1) + 0.0012) for a, b in rnd(q, 0.014)], 0.0036, 6, True), CHR)
    G = [(-0.060, 0.465), (0.060, 0.465), (0.074, 0.555), (-0.074, 0.555)]
    zg = pz(0, 0.51, 1)
    take(A, carve(A, rnd(G, 0.012), 'z', front(0.42)))
    md.add(box(-0.085, 0.45, zg - 0.050, 0.085, 0.57, zg - 0.040, 0), ALU.but(c='#4a4e52', t='mesh'))
    md.add(tube([(a, b, pz(a, b, 1) + 0.001) for a, b in rnd(G, 0.012)], 0.0045, 6, True), TRIM)
    for i in range(3):
        y = 0.487 + i * 0.023
        md.add(tube([(x, y, pz(x, y, 1) - 0.004) for x in [-0.060 + 0.02 * k for k in range(7)]], 0.0042, 6), TRIM)
    # chrome crescent down the nose
    for s in (1, -1):
        md.add(
            tube(
                [(s * x, y, pz(s * x, y, 1) + 0.0012) for x, y in spline2([(0.020, 0.90), (0.055, 0.80), (0.082, 0.69), (0.098, 0.60)], 6)],
                0.0042,
                6,
            ),
            CHR,
        )
    gapline(md, A, [(-0.150, 0.605), (0.150, 0.605), (0.160, 0.800), (-0.160, 0.800)], 'z', rear(0.40), 0.004, 0.006)
    cutat(A, (0, 0, 0.408), (0, 0, 1))
    q = take(A, [f for f in A.faces if f.calc_center_median().z < 0.408])
    md.add(q, TRIM.but(c='#2b2d31'), 180, 'N')
    md.add(A, PAINT, 180, 'N')
    md.add(
        grid(
            [
                sring(y + (0.012 if y < 0.4 else -0.012 if y > 0.92 else 0), zf - 0.014, zr + 0.012, w - 0.014, N=20, nf=2.3, nr=7)
                for y, zf, zr, w in L
            ],
            close=True,
            caps=True,
        ),
        DARK.but(g=0),
        60,
    )
    md.add(
        lathe([(0.016, -0.004), (0.017, 0.006), (0.012, 0.009), (0.004, 0.009), (0, 0.007)], 14, T(-0.085, 0.845, 0.369) @ AX['-z']), CHR
    )
    md.add(tube(spline([(0, 0.575, 0.386), (0, 0.570, 0.355), (0, 0.545, 0.350), (0, 0.548, 0.368)], 4), 0.005, 6), CHR)
    md.add(box(-0.022, 0.692, 0.372, 0.022, 0.706, 0.384, 0.003, 1), CHR)
    # front mudguard, fork
    F_ = [
        (-0.076, -0.080),
        (-0.073, -0.032),
        (-0.056, -0.004),
        (-0.028, 0.008),
        (0, 0.011),
        (0.028, 0.008),
        (0.056, -0.004),
        (0.073, -0.032),
        (0.076, -0.080),
        (0.068, -0.076),
        (0.065, -0.032),
        (0.048, -0.012),
        (0, 0.003),
        (-0.048, -0.012),
        (-0.065, -0.032),
        (-0.068, -0.076),
    ]
    md.add(
        sweep([(0, R0 + math.sin(a) * 0.264, WZ + math.cos(a) * 0.264) for a in [0.22 + i / 18 * 2.55 for i in range(19)]], F_), PAINT, 55
    )
    for s in (1, -1):
        md.add(tube([(s * 0.066, R0, WZ), (s * 0.064, 0.47, 0.578)], 0.0195, 12), ALU)
        md.add(tube([(s * 0.064, 0.40, 0.603), (s * 0.063, 0.56, 0.548)], 0.0245, 10), TRIM)
        md.add(
            lathe([(0.019, -0.004), (0.019, 0.012), (0.010, 0.017), (0, 0.018)], 6, T(s * 0.086, R0, WZ) @ AX['x' if s > 0 else '-x']),
            STEEL,
        )
    # headset: lamp in front, clock towards the rider
    C = [
        (-0.232, 1.000, 0.366, 0.021, 0.022),
        (-0.185, 1.002, 0.372, 0.034, 0.040),
        (-0.135, 1.004, 0.392, 0.052, 0.070),
        (-0.072, 1.002, 0.410, 0.066, 0.094),
        (0, 1.000, 0.416, 0.071, 0.102),
        (0.072, 1.002, 0.410, 0.066, 0.094),
        (0.135, 1.004, 0.392, 0.052, 0.070),
        (0.185, 1.002, 0.372, 0.034, 0.040),
        (0.232, 1.000, 0.366, 0.021, 0.022),
    ]
    H = grid([loopx(*c) for c in C], close=True)
    bmesh.ops.holes_fill(H, edges=[e for e in H.edges if e.is_boundary], sides=0)
    bmesh.ops.recalc_face_normals(H, faces=H.faces[:])
    H = keepN(subd(H, 1))
    hx, hz = probe(H)
    glasslamp(
        md,
        H,
        [(-0.074, 0.955), (0.074, 0.955), (0.112, 1.022), (0.070, 1.040), (-0.070, 1.040), (-0.112, 1.022)],
        front(0.40),
        hz,
        1,
        0.030,
        ((-0.040, 0.998, 0.030), (0.040, 0.998, 0.030)),
        CHR,
        0.014,
    )
    cutat(H, (0, 0, 0.388), (0, 0.55, 1))
    q = take(H, [f for f in H.faces if (f.calc_center_median().z - 0.388) + (f.calc_center_median().y) * 0.55 < 0])
    md.add(q, TRIM.but(c='#25272b'), 180, 'N')
    md.add(H, PAINT, 180, 'N')
    md.add(tube([(0, 0.90, 0.448), (0, 0.955, 0.425)], [0.062, 0.055], 14), TRIM)
    m = T(0, 1.064, 0.345) @ rot('X', -PI / 2 - 0.60)
    md.add(xf(box(-0.078, -0.050, -0.028, 0.078, 0.054, 0.008, 0.014, 2), m), TRIM)
    face(md, 'd_scoot', m @ T(0, 0.002, 0.0086) @ rot('Z', PI), 0.092, 0.092, PIC)
    md.add(xf(box(-0.074, 0.050, -0.02, 0.074, 0.060, 0.030, 0.006, 1), m), TRIM)  # hood over the clock
    for s in (1, -1):
        md.add(tube([(s * 0.226, 1.000, 0.366), (s * 0.352, 0.992, 0.340)], 0.0170, 10, uv=strip('grip')), RUB.but(t='trim'))
        md.add(
            lathe(
                [(0.019, -0.006), (0.020, 0.004), (0.015, 0.012), (0, 0.014)], 12, T(s * 0.352, 0.992, 0.340) @ AX['x' if s > 0 else '-x']
            ),
            TRIM,
        )
        md.add(tube(spline([(s * 0.205, 1.004, 0.404), (s * 0.260, 1.002, 0.402), (s * 0.350, 0.990, 0.386)], 3), 0.0055, 6), ALU)
        md.add(box(s * 0.212 - 0.022, 0.978, 0.352, s * 0.212 + 0.022, 1.024, 0.396, 0.009, 2), TRIM)
        for k, c in ((0, '#c2321e'), (1, '#d8d8d2')):
            md.add(
                box(s * 0.212 - 0.008 + k * 0.012 - 0.004, 1.004, 0.349, s * 0.212 - 0.008 + k * 0.012 + 0.004, 1.014, 0.353, 0.001, 1),
                Mat(c, 0.5, g=0),
            )
        md.cur = 5 if s > 0 else 6
        md.add(tube(spline([(s * 0.170, 1.034, 0.385), (s * 0.196, 1.110, 0.388), (s * 0.262, 1.178, 0.378)], 4), 0.0055, 6), CHR)
        m = T(s * 0.288, 1.206, 0.372) @ rot('Y', PI + s * 0.18)
        md.add(
            lathe([(0, -0.026), (0.034, -0.019), (0.053, -0.004), (0.055, 0.006), (0.050, 0.008)], 20, m @ M.Diagonal((1.22, 0.80, 1, 1))),
            TRIM,
        )
        md.add(lathe([(0.051, 0.005), (0, 0.006)], 20, m @ M.Diagonal((1.22, 0.80, 1, 1))), MIRR)
        md.cur = 0
    # floor with a ribbed rubber mat, painted sills
    md.add(box(-0.166, 0.296, -0.05, 0.166, 0.330, 0.415, 0.012, 2), TRIM.but(c='#2b2d31'))
    md.add(box(-0.142, 0.330, -0.01, 0.142, 0.3345, 0.385, 0.002, 1), RUB)
    for i in range(9):
        z = 0.012 + i * 0.043
        md.add(box(-0.134, 0.3345, z - 0.007, 0.134, 0.3390, z + 0.007, 0.002, 1), RUB)
    for s in (1, -1):
        md.add(
            tube(
                spline(
                    [
                        (s * 0.150, 0.345, 0.440),
                        (s * 0.172, 0.318, 0.395),
                        (s * 0.180, 0.312, 0.22),
                        (s * 0.180, 0.312, 0.02),
                        (s * 0.172, 0.330, -0.10),
                        (s * 0.158, 0.385, -0.17),
                    ],
                    5,
                ),
                0.0265,
                10,
            ),
            PAINT,
        )
        md.add(tube([(s * 0.090, 0.272, 0.40), (s * 0.090, 0.268, -0.08)], 0.015, 8), DARK)
    # hind body: knees' panel, side panels, tail
    BS = [
        (0.082, 0.345, 0.690, 0.092, 0.122, 0.100),
        (0.040, 0.342, 0.728, 0.118, 0.150, 0.126),
        (-0.08, 0.358, 0.744, 0.134, 0.176, 0.148),
        (-0.26, 0.420, 0.750, 0.144, 0.190, 0.154),
        (-0.46, 0.478, 0.756, 0.136, 0.187, 0.146),
        (-0.66, 0.540, 0.764, 0.106, 0.158, 0.122),
        (-0.82, 0.604, 0.772, 0.062, 0.108, 0.088),
        (-0.918, 0.660, 0.764, 0.034, 0.066, 0.054),
    ]
    B = loft2(md, BS, None)
    core(md, BS)
    bx, bz = probe(B)
    sd = lambda s: side(s, 0.03)
    for s in (1, -1):
        q = [(s * a, b) for a, b in ((0.050, 0.672), (0.088, 0.690), (0.090, 0.740), (0.055, 0.742))]
        g = take(B, carve(B, rnd(q, 0.008), 'z', rear(-0.76)))
        push(g, 0.001)
        md.add(g, INDL if s > 0 else INDR, 180, 'N')
        decal(md, B, 'scoot_side', 'x', s, (-0.40, 0.618), 0.215, 0.080, PAINT, sd(s))
        gapline(md, B, [(-0.12, 0.40), (-0.10, 0.70), (-0.66, 0.735), (-0.60, 0.545)], 'x', sd(s), 0.0035, 0.004)
        md.add(
            tube(
                [
                    (s * (bx(z, y, s) + 0.001), y, z)
                    for z, y in spline2([(-0.14, 0.545), (-0.30, 0.566), (-0.52, 0.606), (-0.72, 0.654)], 6)
                ],
                0.0045,
                6,
            ),
            CHR,
        )
        md.add(tube([(s * 0.150, 0.355, -0.205), (s * 0.212, 0.352, -0.215)], 0.0125, 8, uv=strip('grip')), RUB.but(t='trim'))
    q = rnd([(-0.046, 0.676), (0.046, 0.676), (0.050, 0.744), (-0.050, 0.744)], 0.010)
    g = take(B, carve(B, q, 'z', rear(-0.80)))
    push(g, 0.0015)
    md.add(g, TAIL, 180, 'N')
    md.add(
        tube(
            [(a, b, bz(a, b, -1) - 0.001) for a, b in rnd([(-0.092, 0.668), (0.092, 0.668), (0.092, 0.748), (-0.092, 0.748)], 0.014)],
            0.0032,
            6,
            True,
        ),
        CHR,
    )
    g = take(B, carve(B, [(-0.09, 0.40), (0.09, 0.40), (0.088, 0.66), (-0.088, 0.66)], 'z', front(0.055)))
    push(g, 0.001)
    md.add(g, TRIM.but(c='#2b2d31'), 180, 'N')
    md.add(B, PAINT, 180, 'N')
    # seat for two with welting, grab rail behind it
    st = [
        (0.052, 0.732, 0.772, 0.055, 0.095, 0.066),
        (0.010, 0.726, 0.794, 0.085, 0.130, 0.096),
        (-0.15, 0.738, 0.793, 0.104, 0.153, 0.118),
        (-0.33, 0.744, 0.803, 0.104, 0.156, 0.120),
        (-0.45, 0.750, 0.826, 0.100, 0.149, 0.116),
        (-0.61, 0.756, 0.831, 0.085, 0.129, 0.100),
        (-0.692, 0.762, 0.812, 0.050, 0.090, 0.060),
    ]
    loft2(md, st, VINYLB.but(t='rexine', c='#26262a'), 2, lambda P, N: np.stack([P[:, 2] / 0.34, P[:, 0] / 0.4 + 0.5], 1))
    md.add(
        tube(
            spline(
                [(0, 0.765, 0.056)]
                + [(w + 0.001, yb + 0.38 * (yt - yb) + 0.004, z) for z, yb, yt, _, w, _2 in st[1:-1]]
                + [(0, 0.787, -0.700)]
                + [(-w - 0.001, yb + 0.38 * (yt - yb) + 0.004, z) for z, yb, yt, _, w, _2 in st[1:-1]][::-1],
                4,
            ),
            0.0038,
            5,
            True,
        ),
        TRIM,
    )
    md.add(tube([(-0.112 + 0.0224 * i, 0.800 + 0.012 * math.sin(i / 10 * PI), -0.40) for i in range(11)], 0.0035, 5), TRIM)
    md.add(
        tube(
            spline(
                [
                    (0.128, 0.760, -0.50),
                    (0.150, 0.792, -0.63),
                    (0.118, 0.812, -0.785),
                    (0, 0.818, -0.830),
                    (-0.118, 0.812, -0.785),
                    (-0.150, 0.792, -0.63),
                    (-0.128, 0.760, -0.50),
                ],
                5,
            ),
            0.0125,
            10,
        ),
        ALU,
    )
    # engine and belt case swing with the wheel on the left, fan and silencer on the right
    CA = ALU.but(c='#8f9498', r=0.42, g=0.35)
    md.add(box(-0.088, 0.225, -0.300, 0.078, 0.395, -0.075, 0.030, 2), CA)
    C = stadium(-0.205, 0.292, 0.098, RZ, R0 + 0.004, 0.086)
    plate2(md, C, 0.076, 0.146, CA, 0.016, 3)
    plate2(md, [(a * 0.86 - 0.055, b * 0.86 + 0.037) for a, b in C], 0.144, 0.158, CA.but(c='#6d7276'), 0.007, 2)
    for i in range(6):
        z = -0.225 - i * 0.058
        md.add(box(0.156, 0.215, z - 0.004, 0.1605, 0.330 - 0.008 * i, z + 0.004, 0.0015, 1), CA)
    md.add(
        tube(spline([(0.150, 0.262, -0.330), (0.182, 0.270, -0.325), (0.186, 0.330, -0.255), (0.186, 0.392, -0.190)], 4), 0.0085, 8), STEEL
    )
    md.add(tube([(0.182, 0.392, -0.192), (0.226, 0.396, -0.186)], 0.0120, 8, uv=strip('grip')), RUB.but(t='trim'))
    md.add(box(0.066, 0.372, -0.665, 0.148, 0.470, -0.405, 0.028, 2), TRIM.but(c='#1d1e20'))
    md.add(tube(spline([(0.09, 0.42, -0.42), (0.05, 0.42, -0.34), (0.01, 0.40, -0.26)], 3), 0.024, 10), RUB)
    md.add(
        lathe(
            [(0.086, -0.03), (0.090, 0.012), (0.078, 0.030), (0.045, 0.034), (0.040, 0.026), (0, 0.026)],
            24,
            T(-0.086, 0.300, -0.195) @ AX['-x'],
        ),
        TRIM.but(c='#232528'),
    )
    [
        md.add(
            xf(box(-0.0035, 0.012, 0.024, 0.0035, 0.072, 0.036, 0.001, 1), T(-0.086, 0.300, -0.195) @ AX['-x'] @ rot('Z', i / 10 * 2 * PI)),
            TRIM,
        )
        for i in range(10)
    ]
    md.add(
        tube(spline([(-0.03, 0.245, -0.10), (-0.085, 0.205, -0.13), (-0.130, 0.215, -0.24), (-0.146, 0.245, -0.33)], 4), 0.0165, 10),
        STEEL.but(t='rust', c='#7a6a5c'),
    )
    md.add(
        tube(
            [(-0.146, 0.243, -0.315), (-0.150, 0.252, -0.360), (-0.156, 0.278, -0.60), (-0.160, 0.303, -0.830), (-0.160, 0.306, -0.866)],
            [0.022, 0.047, 0.052, 0.050, 0.030],
            16,
        ),
        TRIM.but(c='#3a3c3f', r=0.45, m=0.5, t='steel', g=0.35),
    )
    md.add(tube([(-0.197, 0.272, -0.42), (-0.206, 0.300, -0.74)], 0.0300, 10, flat=0.32, uv=strip('fins', 0.05)), CHR.but(t='trim', g=0.3))
    md.add(tube([(-0.160, 0.306, -0.862), (-0.161, 0.310, -0.902)], 0.0140, 10), STEEL.but(t='rust', c='#5a5048'))
    md.add(tube([(0.108, 0.262, -0.622), (0.104, 0.395, -0.566)], 0.0165, 10), CHR)
    md.add(tube([(0.104, 0.385, -0.570), (0.098, 0.560, -0.498)], 0.0205, 10), TRIM)
    coil(md, (0.108, 0.262, -0.622), (0.098, 0.560, -0.498), 0.0265, 0.0042, 8, Mat('#b01c18', 0.3, 0.3, t='steel'), 0.10, 0.88)
    # hugger, flap with the plate, stand, guards of bent steel that every owner adds
    md.add(
        sweep(
            [(0, R0 + math.sin(a) * 0.262, RZ + math.cos(a) * 0.262) for a in [1.55 + i / 12 * 1.35 for i in range(13)]],
            [
                (-0.062, -0.03),
                (-0.055, -0.004),
                (0, 0.006),
                (0.055, -0.004),
                (0.062, -0.03),
                (0.052, -0.014),
                (0, -0.004),
                (-0.052, -0.014),
            ],
        ),
        TRIM,
        60,
    )
    md.add(xf(box(-0.074, -0.150, -0.005, 0.074, 0.150, 0.005, 0.004, 1), T(0, 0.450, -0.930) @ rot('X', 0.20)), RUB)
    md.add(tube([(0, 0.66, -0.86), (0, 0.60, -0.935)], 0.013, 8), TRIM)
    md.cur = 9
    md.add(box(-0.110, 0.498, -0.966, 0.110, 0.612, -0.956, 0.003, 1), TRIM)
    md.cur = 0
    md.cur = 8
    zf = pz(0, 0.655, 1)
    md.add(box(-0.098, 0.622, zf - 0.006, 0.098, 0.688, zf + 0.010, 0.003, 1), TRIM)
    md.cur = 0
    for s in (1, -1):
        md.add(tube([(s * 0.055, 0.262, -0.245), (s * 0.125, 0.085, -0.395)], 0.0105, 8), TRIM)
        md.add(
            tube(
                spline(
                    [
                        (s * 0.085, 0.300, 0.455),
                        (s * 0.232, 0.306, 0.470),
                        (s * 0.284, 0.372, 0.474),
                        (s * 0.282, 0.520, 0.462),
                        (s * 0.226, 0.640, 0.430),
                    ],
                    6,
                ),
                0.0095,
                8,
            ),
            CHR,
        )
        md.add(tube([(s * 0.283, 0.400, 0.474), (s * 0.283, 0.490, 0.466)], 0.0145, 8, uv=strip('grip')), RUB.but(t='trim'))
    md.add(tube([(-0.125, 0.085, -0.395), (0.125, 0.085, -0.395)], 0.0105, 8), TRIM)
    md.add(tube([(0.095, 0.262, 0.02), (0.185, 0.050, -0.075)], 0.0095, 6), STEEL)
    md.add(tube([(0.198, 0.992, 0.360), (0.150, 0.90, 0.42), (0.05, 0.86, 0.45)], 0.005, 6), RUB)
    md.add(tube([(-0.198, 0.992, 0.360), (-0.150, 0.90, 0.42), (-0.05, 0.86, 0.45)], 0.005, 6), RUB)
    md.S = [[0, 0.555, -0.9672, -1, 0.100, 0.047], [0, 0.655, round(zf + 0.0112, 4), 1, 0.088, 0.0275]]
    md.head = [0, 1.0, 0.525]
    md.tail = [0, 0.71, -0.93]
    md.drv = [0, 0.800, -0.17]
    md.wheelS = [0, 1.0, 0.355, 0.292, 0.339]
    return md


def dbox(kind=0):
    """insulated bag on a rack behind the rider, in the motorbike's own space, with a phone on the bars"""
    md = Model()
    md.hinge = {}
    W, D, Hh = ((0.225, 0.215, 0.44), (0.205, 0.200, 0.52))[kind]
    Y, Z = 0.925, -0.745
    BLKC = Mat('#17181b', 0.85, t='canvas')
    q = box(-W, Y, Z - D, W, Y + Hh, Z + D, 0.030, 3)
    [dens(q, 0.14, ax) for ax in (0, 1, 2)]
    for v in q.verts:  # a filled bag is never square
        c = v.co
        t = (c.y - Y) / Hh
        k = 0.016 * math.sin(t * PI)
        c.x += math.copysign(k * (1 - ((c.z - Z) / D) ** 2), c.x) if abs(c.x) > W * 0.9 else 0
        c.z += math.copysign(k * (1 - (c.x / W) ** 2), c.z - Z) if abs(c.z - Z) > D * 0.9 else 0
        c.y += 0.010 * (1 - (c.x / W) ** 2) * (1 - ((c.z - Z) / D) ** 2) if t > 0.95 else 0
    q = keepN(q)
    n = 'bag_a' if kind == 0 else 'bag_b'
    decal(md, q, n, 'z', -1, (0, Y + Hh * 0.47), W * 1.45, W * 1.45, TINT, rear(Z - D * 0.6))
    [decal(md, q, n, 'x', s, (Z, Y + Hh * 0.47), D * 1.45, D * 1.45, TINT, side(s, W * 0.6)) for s in (1, -1)]
    md.add(q, TINT, 180, 'N')
    lid = box(-W - 0.007, Y + Hh - 0.075, Z - D - 0.007, W + 0.007, Y + Hh + 0.016, Z + D + 0.007, 0.022, 2)
    md.add(lid, TINT)
    md.add(
        tube(
            rnd3(
                [
                    (-W - 0.008, Y + Hh - 0.078, Z - D - 0.008),
                    (W + 0.008, Y + Hh - 0.078, Z - D - 0.008),
                    (W + 0.008, Y + Hh - 0.078, Z + D + 0.008),
                    (-W - 0.008, Y + Hh - 0.078, Z + D + 0.008),
                ],
                0.03,
            ),
            0.0050,
            6,
            True,
            uv=strip('thread'),
        ),
        BLKC.but(t='trim', c='#3a3c40'),
    )  # the zip
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        md.add(
            tube(
                [
                    (a * (W - 0.006), Y + 0.02, Z + b * (D - 0.006)),
                    (a * (W - 0.002), Y + Hh * 0.5, Z + b * (D - 0.002)),
                    (a * (W - 0.006), Y + Hh - 0.03, Z + b * (D - 0.006)),
                ],
                0.0075,
                6,
            ),
            BLKC,
        )
    for y in (Y + 0.045,):
        [
            md.add(xf(box(-l, -0.013, -0.0015, l, 0.013, 0.0015, 0), T(x, y, z) @ rot('Y', a)), Mat('#e8ebe6', 0.25, 0.2, t='plain'))
            for l, x, z, a in ((W * 0.90, 0, Z - D - 0.012, 0), (D * 0.90, W + 0.012, Z, PI / 2), (D * 0.90, -W - 0.012, Z, PI / 2))
        ]  # reflective tape
    for x in (-W * 0.55, W * 0.55):
        md.add(xf(box(-0.014, -0.05, -0.004, 0.014, 0.05, 0.004, 0.002, 1), T(x, Y + Hh - 0.075, Z - D - 0.012)), BLKC)
        md.add(box(x - 0.019, Y + Hh - 0.125, Z - D - 0.021, x + 0.019, Y + Hh - 0.100, Z - D - 0.010, 0.004, 1), TRIM)
    md.add(
        tube(
            spline([(-0.07, Y + Hh + 0.016, Z), (-0.05, Y + Hh + 0.052, Z), (0.05, Y + Hh + 0.052, Z), (0.07, Y + Hh + 0.016, Z)], 4),
            0.009,
            6,
        ),
        BLKC,
    )
    # rack and elastic cords with steel hooks
    for s in (1, -1):
        md.add(tube([(s * 0.150, Y - 0.012, Z + 0.235), (s * 0.150, Y - 0.012, Z - 0.235)], 0.0105, 8), TRIM)
        md.add(tube([(s * 0.150, Y - 0.012, Z + 0.10), (s * 0.110, 0.775, Z + 0.16)], 0.009, 8), TRIM)
        md.add(tube([(s * 0.150, Y - 0.012, Z - 0.12), (s * 0.085, 0.79, Z - 0.10)], 0.009, 8), TRIM)
        md.add(
            tube(
                spline(
                    [
                        (s * 0.152, Y - 0.02, Z + 0.19),
                        (s * (W + 0.014), Y + 0.10, Z + 0.17),
                        (s * (W * 0.6), Y + Hh + 0.022, Z + 0.03),
                        (-s * (W * 0.6), Y + Hh + 0.024, Z - 0.05),
                        (-s * (W + 0.014), Y + 0.12, Z - 0.17),
                        (-s * 0.152, Y - 0.02, Z - 0.19),
                    ],
                    5,
                ),
                0.0050,
                6,
                uv=strip('rope', 0.05),
            ),
            Mat('#3a78c2' if s > 0 else '#c4452a', 0.7, t='trim'),
        )
    for z in (-0.20, -0.07, 0.07, 0.20):
        md.add(tube([(-0.150, Y - 0.012, Z + z), (0.150, Y - 0.012, Z + z)], 0.0080, 8), TRIM)
    m = T(-0.115, 1.080, 0.372) @ rot('X', -PI / 2 - 0.95)
    md.add(xf(box(-0.040, -0.080, -0.005, 0.040, 0.080, 0.005, 0.006, 1), m), TRIM)
    face(md, 'd_phone', m @ T(0, 0, 0.0056) @ rot('Z', PI), 0.074, 0.148, PIC)
    md.add(tube([(-0.115, 1.074, 0.385), (-0.115, 1.040, 0.410)], 0.007, 6), TRIM)
    return md


FROST = Mat('#dfe7e8', 0.38, t='plain', g=0.5)
WALL = Mat('#cfd3d2', 0.7, t='panel', g=0)
WALL.amin = 0.45


def ambulance():
    """a high-roofed van: cab in front, frosted windows behind, red and blue lights on the roof"""
    md = Model()
    md.hinge = {}
    WZ, RZ, R0 = 1.78, -1.38, 0.35
    md.grime = grimer([(WZ, R0), (RZ, R0)], -2.55, 0.42, 0.05, 0.55)
    OR = Mat('#e2571f', 0.25, 0, 0.8)
    NV = Mat('#17396f', 0.25, 0, 0.8)
    L = [
        (0.36, 2.42, -2.49, 0.80),
        (0.46, 2.52, -2.540, 0.915),
        (0.72, 2.555, -2.550, 0.955),
        (0.98, 2.535, -2.550, 0.965),
        (1.10, 2.47, -2.550, 0.962),
        (1.17, 2.32, -2.550, 0.958),
        (1.225, 2.08, -2.550, 0.955),
        (1.90, 1.72, -2.540, 0.915),
        (2.20, 1.53, -2.530, 0.885),
        (2.36, 1.38, -2.510, 0.850),
    ]
    rows = [sring(*l, N=44, nf=5.5, nr=14) for l in L]
    y, zf, zr, w = L[-1]
    for k, h in ((0.93, 0.45), (0.72, 0.82), (0.36, 0.98)):
        rows.append(
            [(x * k, y + 0.085 * h, (zf + zr) / 2 + (z - (zf + zr) / 2) * k) for x, _, z in sring(y, zf, zr, w, N=44, nf=5.5, nr=14)]
        )
    B = grid(rows, close=True)
    capbm(B, lambda h: h > 2.38)
    bmesh.ops.recalc_face_normals(B, faces=B.faces[:])
    B = keepN(dens(subd(B, 1), 0.16, 2))
    px, pz = probe(B)
    S = lambda s: side(s, 0.5)
    window(md, B, [(-0.80, 1.275), (0.80, 1.275), (0.745, 1.90), (-0.745, 1.90)], 'z', front(1.3), TRIM, 0.024, glass='g_car')
    for s in (1, -1):
        window(md, B, [(1.90, 1.265), (1.62, 1.84), (0.92, 1.84), (0.92, 1.265)], 'x', S(s), TRIM, 0.020)
        # cab door, hung on its front edge
        G = [(1.955, 0.865), (1.955, 1.205), (0.80, 1.205), (0.80, 0.49), (1.36, 0.49)]
        gapline(md, B, G, 'x', S(s))
        q = take(B, carve(B, inset(G, 0.0058), 'x', S(s)))
        n = md.cur = 12 if s > 0 else 13
        md.hinge[n] = [round(s * px(1.9, 1.0, s), 3), 0.85, 1.95]
        lining(q, 0.012, DARK, md)
        d0 = len(md.parts)
        decal(md, q, 'amb_door', 'x', s, (1.13, 0.985), 0.36, 0.36, PAINT, S(s))
        band(md, q, 'x', S(s), 0.7, 2.1, 0.655, 0.775, OR)
        band(md, q, 'x', S(s), 0.7, 2.1, 0.790, 0.812, NV)
        md.parts[d0:] = [a[:5] + (n,) for a in md.parts[d0:]]
        md.add(q, PAINT, 180, 'N')
        handle(md, px, 0.90, 1.10, s, TRIM)
        md.cur = 0
        # patients' side: a sliding door towards the kerb, blind windows with film
        if s > 0:
            gapline(md, B, [(0.70, 0.47), (0.70, 2.02), (-0.62, 2.02), (-0.62, 0.47)], 'x', S(s))
            md.add(tube([(s * (px(z, 1.215, s) + 0.001), 1.215, z) for z in [-0.66 - 0.17 * i for i in range(9)]], 0.008, 6), TRIM)
            handle(md, px, 0.56, 1.10, s, TRIM)
        for P in (
            [(0.58, 1.285), (0.58, 1.84), (-0.50, 1.84), (-0.50, 1.285)],
            [(-0.76, 1.285), (-0.76, 1.84), (-2.30, 1.84), (-2.30, 1.285)],
        ):
            q = window(md, B, P, 'x', S(s), TRIM, 0.022, glass=None)
            push(q, -0.010)
            md.add(q, FROST, 180, 'N')
            g = take(q, q.faces[:], False)
            push(g, -0.014)
            bmesh.ops.reverse_faces(g, faces=g.faces[:])
            md.add(g, FROST.but(amin=0.55), 180, None)
        decal(md, B, 'amb_side', 'x', s, (-0.92, 1.005), 2.60, 0.406, PAINT, S(s))
        band(md, B, 'x', S(s), -2.50, 2.50, 0.655, 0.775, OR)
        band(md, B, 'x', S(s), -2.50, 2.50, 0.790, 0.812, NV)
        for z in (WZ, RZ):
            take(B, carve(B, circle(z, R0 + 0.01, R0 + 0.062, 26), 'x', S(s)))
            md.add(
                tube(
                    [
                        (
                            s * (px(z + math.cos(a) * (R0 + 0.062), max(R0 + 0.01 + math.sin(a) * (R0 + 0.062), 0.45), s) + 0.003),
                            max(R0 + 0.01 + math.sin(a) * (R0 + 0.062), 0.43),
                            z + math.cos(a) * (R0 + 0.062),
                        )
                        for a in [i / 16 * PI for i in range(17)]
                    ],
                    0.013,
                    8,
                ),
                TRIM,
            )
        glasslamp(
            md,
            B,
            [(s * a, b) for a, b in ((0.555, 0.715), (0.835, 0.735), (0.850, 0.930), (0.545, 0.900))],
            front(1.6),
            pz,
            1,
            0.055,
            ((s * 0.64, 0.815, 0.062), (s * 0.765, 0.830, 0.050)),
            TRIM,
            0.03,
        )
        q = [(s * a, b) for a, b in ((0.555, 0.630), (0.800, 0.645), (0.812, 0.700), (0.555, 0.685))]
        g = take(B, carve(B, rnd(q, 0.012), 'z', front(1.6)))
        push(g, 0.001)
        md.add(g, INDL if s > 0 else INDR, 180, 'N')
        for (y0, y1), mt in (((0.700, 0.850), TAIL), ((0.858, 0.945), INDL if s > 0 else INDR), ((0.640, 0.692), REV)):
            q = [(s * 0.775, y0), (s * 0.905, y0), (s * 0.905, y1), (s * 0.775, y1)]
            g = take(B, carve(B, rnd(q, 0.012), 'z', rear(-2.2)))
            push(g, 0.002)
            md.add(g, mt, 180, 'N')
        md.add(
            tube(
                [
                    (a, b, pz(a, b, -1) - 0.003)
                    for a, b in rnd([(s * 0.765, 0.630), (s * 0.915, 0.630), (s * 0.915, 0.955), (s * 0.765, 0.955)], 0.015)
                ],
                0.0055,
                6,
                True,
            ),
            TRIM,
        )
        # rear doors: two leaves hung on their outer edges
        R2 = rear(-2.0)
        K = lambda x0, x1: [(x0, 0.5058), (x1, 0.5058), (x1, 2.0242), (x0, 2.0242)]
        if s > 0:
            gapline(md, B, [(-0.80, 0.50), (0.80, 0.50), (0.80, 2.03), (-0.80, 2.03)], 'z', R2)
            take(B, carve(B, K(-0.0016, 0.0016), 'z', R2))
            md.add(
                tube(
                    rnd3(
                        [(x, y, pz(x, y, -1) + 0.010) for x, y in ((-0.803, 0.505), (0.803, 0.505), (0.803, 2.032), (-0.803, 2.032))], 0.03
                    ),
                    0.013,
                    8,
                    True,
                ),
                TRIM,
            )  # the seal round the opening
        q = take(B, carve(B, K(s * 0.0016, s * 0.7942), 'z', R2))
        md.cur = 15
        g = window(md, q, [(s * 0.12, 1.30), (s * 0.70, 1.30), (s * 0.70, 1.84), (s * 0.12, 1.84)], 'z', R2, TRIM, 0.022, glass=None)
        push(g, -0.010)
        md.add(g, FROST, 180, 'N')
        g = take(g, g.faces[:], False)
        push(g, -0.012)
        bmesh.ops.reverse_faces(g, faces=g.faces[:])
        md.add(g, FROST, 180, None)
        lining(q, 0.030, WALL, md)
        thick(md, q, 0.030, TRIM)
        decal(md, q, 'amb_rear', 'z', -1, (0, 1.115), 1.02, 0.255, PAINT, R2)
        band(md, q, 'z', R2, -0.76, 0.76, 0.655, 0.775, OR)
        md.add(q, PAINT, 180, 'N')
        if s > 0:
            x = 0.055
            md.add(
                tube(
                    spline(
                        [
                            (x, 0.98, pz(x, 0.98, -1) - 0.002),
                            (x, 1.00, pz(x, 1.0, -1) - 0.030),
                            (x, 1.12, pz(x, 1.12, -1) - 0.030),
                            (x, 1.14, pz(x, 1.14, -1) - 0.002),
                        ],
                        4,
                    ),
                    0.009,
                    8,
                ),
                TRIM,
            )
        md.add(
            box(s * 0.40 - 0.22, 0.95, pz(s * 0.4, 1.0, -1) + 0.030, s * 0.40 + 0.22, 1.01, pz(s * 0.4, 1.0, -1) + 0.055, 0.008, 1),
            Mat('#e8c020', 0.5, g=0),
        )
        md.cur = 0
        for y in (0.72, 1.15, 1.95):
            md.add(
                tube([(s * 0.835, y - 0.035, pz(s * 0.80, y, -1) - 0.012), (s * 0.835, y + 0.035, pz(s * 0.80, y, -1) - 0.012)], 0.011, 8),
                STEEL,
            )
        # mirrors on long arms
        md.cur = 5 if s > 0 else 6
        x = px(1.95, 1.22, s)
        md.add(
            tube(
                spline(
                    [
                        (s * (x - 0.02), 1.16, 1.99),
                        (s * (x + 0.12), 1.20, 2.04),
                        (s * (x + 0.16), 1.34, 2.04),
                        (s * (x + 0.02), 1.50, 1.93),
                    ],
                    5,
                ),
                0.011,
                8,
            ),
            TRIM,
        )
        md.add(box(s * (x + 0.16) - 0.085, 1.24, 2.005, s * (x + 0.16) + 0.085, 1.60, 2.065, 0.022, 2), TRIM)
        md.add(box(s * (x + 0.16) - 0.070, 1.26, 1.999, s * (x + 0.16) + 0.070, 1.585, 2.006, 0), MIRR)
        md.cur = 0
        md.add(box(s * 0.62 - 0.12, 0.20, RZ - 0.475, s * 0.62 + 0.12, 0.52, RZ - 0.465, 0.003, 1), RUB)
    wheelwell(md, WZ, R0, 0.58, 0.93)
    wheelwell(md, RZ, R0, 0.58, 0.93)
    # nose: grille, mirrored lettering, plastic bumper with fog lamps
    G = rnd([(-0.47, 0.700), (0.47, 0.700), (0.50, 0.905), (-0.50, 0.905)], 0.03)
    zg = pz(0, 0.80, 1)
    take(B, carve(B, G, 'z', front(1.6)))
    md.add(box(-0.53, 0.68, zg - 0.10, 0.53, 0.93, zg - 0.08, 0), ALU.but(c='#3a3d40', t='mesh'))
    md.add(tube([(a, b, pz(a, b, 1) + 0.003) for a, b in G], 0.011, 8, True), TRIM)
    for i in range(3):
        y = 0.745 + i * 0.055
        md.add(tube([(x, y, pz(x, y, 1) - 0.010) for x in [-0.47 + 0.094 * k for k in range(11)]], 0.0115, 8), CHR if i == 1 else TRIM)
    decal(md, B, 'amb_front', 'z', 1, (0, 1.035), 0.96, 0.144, PAINT, front(1.6))
    decal(md, B, 'amb_side', 'z', -1, (0, 2.150), 1.30, 0.203, PAINT, rear(-2.0))
    lining(B, 0.014, WALL, md, 12)
    md.add(B, PAINT, 180, 'N')
    for s, n in ((1, 1), (-1, 2)):
        b = Model()
        b.cur = n
        z = 2.50 if s > 0 else -2.52
        pts = [
            (0.93, z - s * 0.40),
            (0.92, z - s * 0.10),
            (0.72, z + s * 0.075),
            (0, z + s * 0.105),
            (-0.72, z + s * 0.075),
            (-0.92, z - s * 0.10),
            (-0.93, z - s * 0.40),
        ]
        bumper(b, pts if s > 0 else pts[::-1], RB(0.24, 0.09), TRIM.but(c='#26282b', g=0.35))
        [xf(q[0], T(0, 0.475, 0)) for q in b.parts]
        md.parts += b.parts
        md.hinge[n] = [0.80, 0.47, round(z - s * 0.05, 3)]
    md.cur = 1
    [
        md.add(
            lathe([(0.050, -0.01), (0.050, 0.006), (0.040, 0.012), (0, 0.014)], 18, T(s * 0.66, 0.475, 2.622) @ AX['z']),
            HEAD.but(l=0, c='#dfe6ea', m=0.6),
        )
        for s in (1, -1)
    ]
    md.cur = 2
    md.add(box(-0.70, 0.585, -2.66, 0.70, 0.612, -2.50, 0.004, 1), FLOOR)
    md.cur = 8
    md.add(box(-0.262, 0.415, 2.655, 0.262, 0.545, 2.668, 0.004, 1), TRIM)
    md.cur = 9
    md.add(box(-0.262, 0.405, -2.688, 0.262, 0.535, -2.675, 0.004, 1), TRIM)
    # roof: light bar, two small ones behind, air box, aerial
    yr = lambda x, z: BT.ray_cast(V((x, 4, z)), V((0, -1, 0)), 4)[0].y
    BT = BVHTree.FromBMesh(B)
    y = yr(0, 1.02)
    md.cur = 7
    md.add(box(-0.66, y - 0.03, 0.88, 0.66, y + 0.045, 1.17, 0.012, 1), TRIM)
    md.add(box(0.10, y + 0.045, 0.90, 0.64, y + 0.165, 1.15, 0.035, 3), SIRR)
    md.add(box(-0.64, y + 0.045, 0.90, -0.10, y + 0.165, 1.15, 0.035, 3), SIRB)
    md.add(box(-0.09, y + 0.045, 0.91, 0.09, y + 0.150, 1.14, 0.02, 2), STEEL.but(c='#c9ced2'))
    md.cur = 0
    for s, mt in ((1, SIRR), (-1, SIRB)):
        yy = yr(s * 0.55, -2.32)
        md.add(box(s * 0.55 - 0.13, yy - 0.02, -2.40, s * 0.55 + 0.13, yy + 0.02, -2.24, 0.006, 1), TRIM)
        md.add(box(s * 0.55 - 0.115, yy + 0.02, -2.385, s * 0.55 + 0.115, yy + 0.095, -2.255, 0.025, 3), mt)
    y = yr(0, -0.6)
    md.add(box(-0.42, y - 0.03, -1.05, 0.42, y + 0.115, -0.25, 0.045, 3), WHT)
    [md.add(box(-0.36, y + 0.02 + i * 0.028, -0.248, 0.36, y + 0.030 + i * 0.028, -0.240, 0), GAP) for i in range(3)]
    md.add(tube([(0.60, yr(0.60, 0.5) - 0.01, 0.5), (0.60, yr(0.60, 0.5) + 0.42, 0.36)], 0.0040, 5), TRIM)
    for x in (-0.62, 0.08):
        wiper(md, None, x, 1.290, 1.62, lambda y: pz(0, y, 1))
    # cab
    md.add(box(-0.88, 0.48, 0.60, 0.88, 0.53, 2.02, 0), CARPET)
    md.add(box(-0.84, 0.84, 1.66, 0.84, 1.245, 2.08, 0.06, 3), VINYLB)
    md.add(box(-0.62, 1.20, 1.60, -0.22, 1.330, 1.80, 0.04, 3), VINYLB)
    face(md, 'd_car', T(-0.42, 1.262, 1.5985) @ AX['-z'], 0.31, 0.112, PIC)
    face(md, 'd_radio', T(0.02, 1.13, 1.6585) @ AX['-z'], 0.18, 0.066, PIC)
    face(md, 'd_heat', T(0.02, 1.04, 1.6585) @ AX['-z'], 0.18, 0.064, PIC)
    face(md, 'd_set', T(0.02, 0.95, 1.6585) @ AX['-z'], 0.17, 0.064, PIC)
    steer(md, -0.42, 1.225, 1.50, 0.195, 0.80)
    for x in (-0.42, 0.42):
        seat(md, x, 0.66, 1.02, 0.52, VINYLB.but(t='rexine'), h=0.66, back=0.10)
    md.add(box(-0.90, 0.50, 0.56, 0.90, 2.26, 0.60, 0), Mat('#cfd3d2', 0.6, t='panel', g=0))
    face(md, 'd_photo', T(-0.30, 1.20, 1.655) @ AX['-z'], 0.0001, 0.0001, PIC) if 0 else None
    # the patients' room: seen when the rear doors stand open
    WH = Mat('#e6e9e8', 0.45, t='panel', g=0)
    GR = Mat('#7f8a8c', 0.55, t='rubber', g=0)
    BLU = Mat('#2f6f9a', 0.55, t='rexine', g=0)
    ST = STEEL.but(g=0)
    n0 = len(md.parts)
    md.add(box(-0.90, 0.50, -2.46, 0.90, 0.535, 0.54, 0), GR)
    md.add(box(-0.86, 2.20, -2.40, 0.86, 2.225, 0.52, 0), WH)
    [md.add(box(s * 0.57, 0.53, RZ - 0.45, s * 0.91, 0.79, RZ + 0.45, 0.03, 2), WH) for s in (1, -1)]
    [
        md.add(box(x - 0.05, 2.188, -1.9, x + 0.05, 2.202, 0.2, 0.004, 1), Mat('#fff4e0', 0.3, 0, 0, 8, t='plain', g=0))
        for x in (-0.30, 0.30)
    ]
    md.add(box(-0.86, 0.535, -1.55, -0.50, 0.86, 0.30, 0.02, 1), WH)
    md.add(box(-0.86, 0.86, -1.55, -0.48, 0.945, 0.30, 0.03, 2), BLU)
    md.add(box(-0.87, 1.00, -1.50, -0.80, 1.40, 0.25, 0.03, 2), BLU)
    md.add(box(-0.88, 1.52, -1.7, -0.60, 2.02, 0.35, 0.015, 1), WH)
    [md.add(box(-0.602, 1.56, z, -0.596, 1.98, z + 0.60, 0.006, 1), Mat('#c9d6da', 0.2, g=0)) for z in (-1.62, -0.96, -0.30)]
    # stretcher on its folding frame: mattress, sheet, pillow, two belts, a red blanket
    X = 0.22
    [md.add(tube([(X + a * 0.25, 0.70, -2.05), (X + a * 0.25, 0.70, -0.12)], 0.016, 8), ST) for a in (1, -1)]
    [md.add(tube([(X - 0.25, 0.70, z), (X + 0.25, 0.70, z)], 0.014, 6), ST) for z in (-2.05, -1.1, -0.12)]
    for z in (-1.85, -0.40):
        [md.add(tube([(X + a * 0.24, 0.70, z), (X + a * 0.20, 0.585, z + 0.10)], 0.012, 6), ST) for a in (1, -1)]
        [
            md.add(
                lathe(
                    [(0, -0.014), (0.046, -0.014), (0.050, 0), (0.046, 0.014), (0, 0.014)], 14, T(X + a * 0.20, 0.585, z + 0.10) @ AX['x']
                ),
                RUB,
            )
            for a in (1, -1)
        ]
    md.add(box(X - 0.27, 0.71, -2.02, X + 0.27, 0.80, -0.70, 0.03, 2), BLU)
    md.add(xf(box(-0.27, -0.045, 0, 0.27, 0.045, 0.62, 0.03, 2), T(X, 0.765, -0.72) @ rot('X', -0.42)), BLU)
    md.add(box(X - 0.275, 0.785, -2.03, X + 0.275, 0.812, -0.95, 0.010, 1), Mat('#f2f2ee', 0.9, t='cloth', g=0))
    md.add(
        xf(box(-0.18, -0.04, -0.10, 0.18, 0.05, 0.13, 0.04, 3), T(X, 0.985, -0.40) @ rot('X', -0.42)), Mat('#f6f6f2', 0.9, t='cloth', g=0)
    )
    md.add(box(X - 0.285, 0.795, -2.04, X + 0.285, 0.835, -1.55, 0.018, 2), Mat('#b3261c', 0.95, t='cloth', g=0))
    [
        md.add(box(X - 0.283, 0.806, z - 0.025, X + 0.283, 0.842, z + 0.025, 0.004, 1), Mat('#1a1c20', 0.8, t='trim', g=0))
        for z in (-1.42, -1.0)
    ]
    # oxygen, first-aid box, drip on its hook
    for x in (0.70, 0.84):
        md.add(
            lathe(
                [(0, 0), (0.066, 0.004), (0.070, 0.03), (0.070, 0.62), (0.050, 0.70), (0.022, 0.73), (0.022, 0.77), (0, 0.775)],
                16,
                T(x, 0.535, 0.38) @ AX['y'],
            ),
            Mat('#1c1d20', 0.35, 0.2, g=0),
        )
        md.add(lathe([(0.071, 0.50), (0.0715, 0.60), (0.062, 0.665)], 16, T(x, 0.535, 0.38) @ AX['y']), Mat('#f0f0ec', 0.4, g=0))
        md.add(tube([(x, 1.31, 0.38), (x, 1.36, 0.38), (x - 0.05, 1.38, 0.38)], 0.012, 8), Mat('#a9853a', 0.35, 0.9, g=0))
    md.add(box(0.72, 1.30, -0.90, 0.87, 1.62, -0.50, 0.02, 2), WH)
    md.add(box(0.712, 1.40, -0.72, 0.722, 1.52, -0.68, 0), Mat('#c42132', 0.4, g=0))
    md.add(box(0.712, 1.44, -0.76, 0.722, 1.48, -0.64, 0), Mat('#c42132', 0.4, g=0))
    md.add(tube([(0.42, 2.19, -1.2), (0.42, 2.10, -1.2), (0.45, 2.085, -1.2)], 0.006, 6), ST)
    md.add(box(0.385, 1.80, -1.225, 0.475, 2.06, -1.175, 0.020, 2), Mat('#d6e6ea', 0.12, g=0))
    md.add(
        tube(spline([(0.43, 1.80, -1.2), (0.42, 1.45, -1.15), (0.36, 1.10, -0.95), (X + 0.18, 0.90, -0.80)], 4), 0.0035, 5),
        Mat('#e6eef0', 0.2, g=0),
    )
    md.parts[n0:] = [(q[0], q[1].but(amin=0.42) if isinstance(q[1], Mat) else q[1]) + q[2:] for q in md.parts[n0:]]
    md.hinge[15] = [0.80, 0.50, round(pz(0.80, 1.0, -1), 3)]
    zf, zb = max(pz(x, 0.48, 1) for x in (-0.2, 0, 0.2)) + 0.0, min(pz(x, 0.47, -1) for x in (-0.2, 0, 0.2))
    md.S = [[0, 0.48, 2.6695, 1, 0.250, 0.056], [0, 0.47, -2.6895, -1, 0.250, 0.056]]
    md.head = [0.70, 0.82, round(pz(0.70, 0.82, 1) + 0.02, 3)]
    md.tail = [0.84, 0.775, round(pz(0.84, 0.775, -1) - 0.02, 3)]
    md.drv = [-0.42, 0.835, 1.03]
    md.wheelS = [-0.42, 1.225, 1.50, 0.195, 0.53]
    return md


TAN = Mat('#b08256', 0.48, t='rexine', g=0)
LUXE = dict(
    st=[
        (2.50, 0.37, 0.735, 0.755, 0.56, 0.73, 0.68, 0.48),
        (2.39, 0.265, 0.850, 0.890, 0.71, 0.85, 0.77, 0.56),
        (2.04, 0.220, 0.915, 0.970, 0.77, 0.905, 0.81, 0.59),
        (1.45, 0.200, 0.955, 1.015, 0.79, 0.925, 0.83, 0.60),
        (0.70, 0.195, 0.975, 1.02, 0.795, 0.935, 0.835, 0.62),
        (-0.20, 0.195, 0.985, 1.02, 0.795, 0.937, 0.835, 0.62),
        (-1.10, 0.195, 0.995, 1.03, 0.795, 0.935, 0.835, 0.62),
        (-1.72, 0.210, 0.995, 1.04, 0.78, 0.915, 0.82, 0.61),
        (-2.22, 0.255, 0.975, 1.01, 0.71, 0.865, 0.78, 0.59),
        (-2.47, 0.345, 0.900, 0.910, 0.61, 0.755, 0.70, 0.53),
    ],
    wr=0.345,
    wb=(1.60, -1.50),
    gh=[
        (0.97, 1.12, -1.92, 0.800),
        (1.03, 1.03, -1.86, 0.790),
        (1.235, 0.66, -1.60, 0.740),
        (1.415, 0.29, -1.28, 0.672),
        (1.455, 0.19, -1.18, 0.645),
    ],
    n=5.6,
    crown=0.055,
    gaps=[
        [(0.92, 0.29), (0.92, 0.955), (-0.16, 0.965), (-0.16, 0.29)],
        [(-0.175, 0.29), (-0.175, 0.965), (-1.20, 0.975), (-1.20, 0.72), (-1.02, 0.29)],
        [(-1.80, 0.80), (-1.80, 0.90), (-1.94, 0.90), (-1.94, 0.80)],
    ],
    hood=[(-0.70, 1.14), (0.70, 1.14), (0.62, 2.34), (-0.62, 2.34)],
    hoody=0.76,
    boot=[(-0.66, -1.88), (0.66, -1.88), (0.62, -2.33), (-0.62, -2.33)],
    booty=0.86,
    grille=[
        ([(-0.36, 0.455), (0.36, 0.455), (0.41, 0.790), (-0.41, 0.790)], 0, CHR, 0.0062),
        ([(-0.62, 0.290), (0.62, 0.290), (0.58, 0.400), (-0.58, 0.400)], 3, TRIM, 0.009),
    ],
    vbars=15,
    hlamp=[[(0.500, 0.690), (0.800, 0.720), (0.815, 0.815), (0.505, 0.795)]],
    drl=[(0.515, 0.688), (0.640, 0.697), (0.795, 0.716)],
    tlamp=[
        ([(0.420, 0.748), (0.745, 0.748), (0.755, 0.838), (0.420, 0.838)], TAIL),
        ([(0.0, 0.786), (0.412, 0.786), (0.412, 0.808), (0.0, 0.808)], TAIL),
        ([(0.520, 0.700), (0.735, 0.700), (0.740, 0.740), (0.520, 0.740)], 'ind'),
        ([(0.425, 0.700), (0.514, 0.700), (0.514, 0.740), (0.425, 0.740)], REV),
    ],
    line=[(0.330, 1.14, -1.04, 0.0085, CHR)],
    side=[
        [(0.90, 1.045), (0.345, 1.385), (-0.115, 1.400), (-0.115, 1.045)],
        [(-0.185, 1.045), (-0.185, 1.400), (-0.98, 1.385), (-1.30, 1.150), (-1.38, 1.060)],
    ],
    ws=[(-0.700, 1.050), (0.700, 1.050), (0.590, 1.390), (-0.590, 1.390)],
    wsz=0.25,
    rs=[(-0.645, 1.060), (0.645, 1.060), (0.540, 1.370), (-0.540, 1.370)],
    rsz=-1.15,
    plf=(0.345, 0.250, 0.056),
    plr=(0.640, 0.250, 0.056),
    floor=0.27,
    dash=0.56,
    dx=-0.38,
    bench=-1.12,
    handles=[(-0.05, 0.86), (-1.06, 0.875)],
    hmat=CHR,
    wframe=CHR,
    fw=0.011,
    mir=(0.885, 1.075, 0.80),
    arch=0.050,
    nm='nm_luxe',
    seat=TAN,
    pipe=Mat('#e8dcc8', 0.5, t='trim', g=0),
    dashm=Mat('#221a16', 0.45, t='rexine', g=0),
    card=Mat('#8d6845', 0.5, t='rexine', g=0),
    lin=CLOTH.but(c='#cfc6b8'),
    bh=0.62,
    sh=0.66,
)


def luxe():
    """a long dark saloon that is polished every morning"""
    k = dict(LUXE)
    md = modern(k)
    x0 = max(q[0].verts[0].co.z for q in md.parts if q[0].is_valid and len(q[0].verts)) if 0 else 0
    BT = None
    zg = 2.515
    md.cur = 1
    m = T(0, 0.800, zg - 0.012) @ AX['z']
    md.add(lathe([(0.034, -0.012), (0.036, 0.004), (0.030, 0.010), (0, 0.011)], 20, m @ M.Diagonal((0.80, 1.15, 1, 1))), CHR)
    face(
        md,
        'lux_badge',
        m @ T(0, 0, 0.0112),
        0.052,
        0.076,
        Mat((1, 1, 1), 0.2, 0.3, t='decalC', k=3, g=0) if 0 else CHR.but(d='decalC', k=2, c='#c9ced3'),
    )
    md.cur = 0
    # twin chromed pipes, chauffeur's curtains on the rear glass left out: they hide the cabin
    for s in (1, -1):
        md.cur = 2
        md.add(
            xf(
                lathe([(0.052, -0.03), (0.055, 0.012), (0.047, 0.012), (0.045, -0.03)], 20),
                T(s * 0.58, 0.300, -2.462) @ AX['-z'] @ M.Diagonal((1.35, 0.72, 1, 1)),
            ),
            CHR,
        )
        md.add(xf(lathe([(0.045, -0.012), (0, -0.011)], 16), T(s * 0.58, 0.300, -2.462) @ AX['-z'] @ M.Diagonal((1.35, 0.72, 1, 1))), GAP)
        md.cur = 0
    return md


def rim_strip(md, q, name, ax, l, y0, y1, mat=None):
    """a painted border from the trim sheet laid along a long thin board"""
    i = TRIMS.index(name)
    k = 0 if ax == 'x' else 2
    md.add(
        q,
        mat or Mat((1, 1, 1), 0.42, 0, 0.8, t='trim', w=0.4),
        38,
        None,
        lambda P, N: np.stack([P[:, k] / l, 1 - (i + 0.04 + 0.92 * np.clip((P[:, 1] - y0) / (y1 - y0), 0, 1)) / 16], 1),
    )


def tassel(md, x, y, z, l=0.42, r=0.013):
    """black plaited wool against the evil eye"""
    BL = Mat('#0c0b0b', 0.95, t='trim', g=0.3)
    md.add(
        tube(
            [(x, y, z), (x + 0.004, y - l * 0.35, z + 0.004), (x - 0.003, y - l * 0.75, z), (x, y - l, z)],
            [r * 0.7, r, r, r * 1.2],
            6,
            uv=strip('rope', 0.07),
        ),
        BL,
    )
    [
        md.add(
            lathe([(0, -r * 1.3), (r * 1.5, -r * 0.4), (r * 1.5, r * 0.4), (0, r * 1.3)], 7, T(x, y - l * t, z) @ AX['y']), Mat(c, 0.8, g=0)
        )
        for t, c in ((0.30, '#c4231c'), (0.62, '#e8b820'))
    ]
    md.add(lathe([(r * 0.6, 0), (r * 2.1, -0.05), (r * 2.5, -0.11), (0, -0.115)], 8, T(x, y - l, z) @ AX['y']), BL)


def nimbu(md, x, y, z):
    """a lemon and seven green chillies on a thread, renewed every Saturday"""
    md.add(tube([(x, y, z), (x, y - 0.30, z + 0.004)], 0.0016, 4), TRIM)
    md.add(
        lathe(
            [(0, -0.030), (0.012, -0.025), (0.023, -0.008), (0.023, 0.008), (0.012, 0.025), (0, 0.030)], 10, T(x, y - 0.245, z) @ AX['y']
        ),
        Mat('#e6c51e', 0.35, g=0),
    )
    for i in range(7):
        a = i * 2.4
        q = [
            (x + math.cos(a) * 0.006, y - 0.10 - i * 0.013, z + math.sin(a) * 0.006),
            (x + math.cos(a) * 0.030, y - 0.115 - i * 0.013, z + math.sin(a) * 0.030),
            (x + math.cos(a) * 0.052, y - 0.150 - i * 0.013, z + math.sin(a) * 0.046),
        ]
        md.add(tube(q, [0.0045, 0.0060, 0.0012], 6), Mat('#2f7a24', 0.3, g=0))


def leaf(md, x, z, y, l, h, n=5):
    for i in range(n):
        a = l * (1 - i * 0.17)
        md.add(
            sweep(
                [(x, y + h * (t * t) - i * 0.013, z + t * a) for t in [-1 + j / 5 for j in range(11)]],
                [(-0.038, -0.005), (0.038, -0.005), (0.038, 0.005), (-0.038, 0.005)],
            ),
            STEEL.but(t='rust', c='#4a4440'),
            40,
        )
    md.add(box(x - 0.055, y - 0.075, z - 0.055, x + 0.055, y + 0.02, z + 0.055, 0.008, 1), DARK)


def well2(md, z, R0, r, w0, w1, yb):
    """a wheel arch lined with sheet steel, seen from both sides"""
    for s in (1, -1):
        P = [(z - r, yb)] + [(z - math.cos(a) * r, R0 + math.sin(a) * r) for a in [i / 14 * PI for i in range(15)]] + [(z + r, yb)]
        for d, k in ((0, 1), (0.012, -1)):
            q = grid([[(s * x, y + (d if y > R0 + 0.1 else 0), zz + (math.copysign(d, zz - z))) for zz, y in P] for x in (w0, w1)])
            c = V((0, R0, z))
            q.normal_update()
            inward = sum((c - f.calc_center_median()).dot(f.normal) * f.calc_area() for f in q.faces) > 0
            (bmesh.ops.reverse_faces(q, faces=q.faces[:]) if inward != (k > 0) else None)
            md.add(q, DARK.but(c='#1a1a1c'), 40)


def truck():
    """the painted lorry, cab and chassis. What stands on the chassis is a piece of its own: gbody() or tank()"""
    md = Model()
    md.hinge = {}
    WZ, RZ, R0 = 2.70, -1.75, 0.50
    md.grime = grimer([(WZ, R0), (RZ, R0)], -3.6, 0.72, 0.06, 0.80)
    CR = Mat('#efe3c2', 0.25, 0, 0.8, w=0.3)
    RDP = Mat('#b3201a', 0.22, 0, 0.8, w=0.4)
    L = [
        (0.70, 3.44, 1.66, 1.02),
        (0.80, 3.53, 1.64, 1.11),
        (1.15, 3.565, 1.63, 1.145),
        (1.50, 3.545, 1.63, 1.155),
        (1.64, 3.45, 1.63, 1.155),
        (1.73, 3.27, 1.63, 1.150),
        (2.38, 3.03, 1.64, 1.105),
        (2.60, 2.94, 1.66, 1.065),
    ]
    rows = [sring(*l, N=40, nf=5, nr=14) for l in L]
    y, zf, zr, w = L[-1]
    for k, h in ((0.93, 0.45), (0.72, 0.82), (0.36, 0.98)):
        rows.append([(x * k, y + 0.075 * h, (zf + zr) / 2 + (z - (zf + zr) / 2) * k) for x, _, z in sring(y, zf, zr, w, N=40, nf=5, nr=14)])
    B = grid(rows, close=True)
    capbm(B, lambda h: h > 2.62)
    bmesh.ops.recalc_face_normals(B, faces=B.faces[:])
    B = keepN(dens(subd(B, 1), 0.14, 2))
    px, pz = probe(B)
    S = lambda s: side(s, 0.6)
    for s in (1, -1):
        window(
            md,
            B,
            [(s * 0.040, 1.830), (s * 1.00, 1.830), (s * 0.945, 2.345), (s * 0.040, 2.345)],
            'z',
            front(2.5),
            TRIM,
            0.022,
            glass='g_car',
        )
        window(md, B, [(2.95, 1.815), (2.76, 2.345), (1.90, 2.345), (1.90, 1.815)], 'x', S(s), TRIM, 0.020)
        G = [(2.93, 1.13), (2.93, 1.745), (1.80, 1.745), (1.80, 0.815), (2.10, 0.815)]
        gapline(md, B, G, 'x', S(s))
        q = take(B, carve(B, inset(G, 0.0058), 'x', S(s)))
        n = md.cur = 12 if s > 0 else 13
        md.hinge[n] = [round(s * px(2.88, 1.4, s), 3), 1.4, 2.92]
        lining(q, 0.012, DARK, md)
        d0 = len(md.parts)
        decal(md, q, 'truck_door', 'x', s, (2.36, 1.445), 0.66, 0.231, PAINT, S(s))
        c = take(q, carve(q, [(1.7, 1.635), (3.0, 1.635), (3.0, 1.725), (1.7, 1.725)], 'x', S(s)))
        rim_strip(md, c, 'bordA', 'z', 0.42, 1.635, 1.725)
        md.parts[d0:] = [a[:5] + (n,) for a in md.parts[d0:]]
        md.add(q, PAINT, 180, 'N')
        handle(md, px, 1.92, 1.57, s, CHR)
        md.cur = 0
        take(B, carve(B, circle(WZ, R0 + 0.01, 0.548, 28), 'x', S(s)))
        md.add(
            tube(
                [
                    (
                        s * (px(WZ + math.cos(a) * 0.548, max(R0 + 0.01 + math.sin(a) * 0.548, 0.80), s) + 0.012),
                        max(R0 + 0.01 + math.sin(a) * 0.548, 0.76),
                        WZ + math.cos(a) * 0.548,
                    )
                    for a in [i / 18 * PI for i in range(19)]
                ],
                0.022,
                8,
            ),
            RDP,
        )
        # round lamps in chromed bezels, square indicators
        lamp(md, B, s * 0.86, 1.045, 0.105, 1, CHR, pz)
        z = pz(s * 0.86, 1.27, 1)
        md.add(xf(box(-0.085, -0.042, -0.02, 0.085, 0.042, 0.016, 0.012, 2), T(s * 0.86, 1.27, z)), INDL if s > 0 else INDR)
        md.add(
            tube(
                [(s * 0.86 + a * 0.095, 1.27 + b * 0.052, z + 0.004) for a, b in rnd([(-1, -1), (1, -1), (1, 1), (-1, 1)], 0.25)],
                0.006,
                6,
                True,
            ),
            CHR,
        )
        # mirrors, steps, grab rails, tassels
        md.cur = 5 if s > 0 else 6
        x = px(3.05, 1.75, s)
        md.add(
            tube(
                spline(
                    [
                        (s * (x - 0.03), 1.72, 3.12),
                        (s * (x + 0.16), 1.76, 3.20),
                        (s * (x + 0.20), 2.00, 3.20),
                        (s * (x + 0.17), 2.24, 3.18),
                        (s * (x - 0.03), 2.33, 3.02),
                    ],
                    5,
                ),
                0.013,
                8,
            ),
            CHR,
        )
        md.add(box(s * (x + 0.20) - 0.095, 1.86, 3.185, s * (x + 0.20) + 0.095, 2.20, 3.235, 0.018, 2), TRIM)
        md.add(box(s * (x + 0.20) - 0.080, 1.88, 3.179, s * (x + 0.20) + 0.080, 2.18, 3.186, 0), MIRR)
        md.cur = 0
        tassel(md, s * (x + 0.20), 1.80, 3.20, 0.36)
        tassel(md, s * 1.06, 0.60, 3.672, 0.24, 0.011)
        md.add(box(s * 0.86, 0.520, 1.72, s * 1.12, 0.550, 2.08, 0.006, 1), FLOOR)
        [md.add(tube([(s * 1.06, 0.54, z), (s * 1.06, 0.80, z)], 0.012, 6), STEEL) for z in (1.75, 2.05)]
        md.add(tube([(s * (px(1.72, 1.4, s) + 0.03), 1.20, 1.715), (s * (px(1.72, 2.0, s) + 0.03), 2.10, 1.715)], 0.012, 8), CHR)
    well2(md, WZ, R0, 0.545, 0.62, 1.10, 0.42)
    md.add(box(-0.62, 0.55, WZ - 0.56, 0.62, 1.04, WZ - 0.54, 0), DARK)
    md.add(box(-1.0, 0.62, 3.36, 1.0, 0.98, 3.39, 0), DARK)
    # face: wide grille with bright bars, name on the bonnet line, a border round the belt
    G = rnd([(-0.60, 1.015), (0.60, 1.015), (0.63, 1.400), (-0.63, 1.400)], 0.05)
    zg = pz(0, 1.2, 1)
    take(B, carve(B, G, 'z', front(2.5)))
    md.add(box(-0.66, 1.00, zg - 0.12, 0.66, 1.42, zg - 0.10, 0), ALU.but(c='#3a3d40', t='mesh'))
    md.add(tube([(a, b, pz(a, b, 1) + 0.003) for a, b in G], 0.016, 8, True), CHR)
    for i in range(6):
        y = 1.065 + i * 0.056
        md.add(tube([(x, y, pz(x, y, 1) - 0.012) for x in [-0.60 + 0.12 * k for k in range(11)]], 0.0105, 8), CR if i % 2 else RDP)
    decal(md, B, 'truck_name', 'z', 1, (0, 1.505), 0.94, 0.176, PAINT, front(2.5))
    for s in (1, -1):
        c = take(B, carve(B, [(1.60, 1.635), (3.10, 1.635), (3.10, 1.725), (1.60, 1.725)], 'x', S(s)))
        rim_strip(md, c, 'bordA', 'z', 0.42, 1.635, 1.725)
    lining(B, 0.014, Mat('#7a5a38', 0.6, t='planks', g=0), md, 12)
    md.add(B, PAINT, 180, 'N')
    # bumper of ship's steel in warning stripes, plate, lemon and chillies, garland across the grille
    md.cur = 1
    md.hinge[1] = [1.00, 0.60, 3.57]
    q = box(-1.12, 0.470, 3.565, 1.12, 0.730, 3.655, 0.02, 2)
    [dens(q, 0.25, 0) for _ in range(4)]
    rim_strip(md, q, 'hazard', 'x', 0.42, 0.470, 0.730, Mat((1, 1, 1), 0.42, 0.1, 0.8, t='trim', w=0.2, g=0.35))
    [md.add(box(s * 0.55 - 0.04, 0.52, 3.30, s * 0.55 + 0.04, 0.67, 3.58, 0.006, 1), DARK) for s in (1, -1)]
    md.cur = 8
    md.add(box(-0.262, 0.526, 3.657, 0.262, 0.674, 3.669, 0.004, 1), TRIM)
    md.cur = 0
    nimbu(md, 0.46, 0.90, 3.668)
    for i in range(33):
        t = i / 32
        x = -0.64 + 1.28 * t
        yy = 1.46 - 0.13 * math.sin(t * PI) - 0.030 * math.sin(t * 3 * PI) ** 2
        garl(md, x, yy, pz(x, min(yy, 1.5), 1) + 0.020, 0.022, i)
    # crown: the name board over the windscreen, a rack behind it
    m = T(0, 2.735, 3.010) @ rot('X', 0.14)
    md.add(xf(box(-1.03, -0.125, -0.024, 1.03, 0.125, 0.018, 0.008, 1), m), RDP)
    face(md, 'truck_crown', m @ T(0, 0, 0.0186), 2.00, 0.219, RDP.but(d='decalC', k=2))
    [md.add(tube([(s * x, 2.74, 2.985), (s * x, 2.70, 2.72)], 0.012, 6), STEEL) for s in (1, -1) for x in (0.30, 0.95)]
    md.add(tube([(-1.045, 2.615, 3.005), (-1.045, 2.862, 2.975), (1.045, 2.862, 2.975), (1.045, 2.615, 3.005)], 0.014, 8), CHR)
    R = [(-0.98, 2.78), (0.98, 2.78), (0.98, 1.72), (-0.98, 1.72)]
    md.add(tube([(x, 2.80, z) for x, z in rnd(R, 0.08)], 0.014, 8, True), STEEL)
    [
        md.add(tube([(x, 2.62, z), (x, 2.80, z)], 0.011, 6), STEEL)
        for x, z in ((-0.98, 2.7), (0.98, 2.7), (-0.98, 1.8), (0.98, 1.8), (-0.98, 2.25), (0.98, 2.25))
    ]
    [md.add(tube([(-0.98, 2.80, z), (0.98, 2.80, z)], 0.010, 6), STEEL) for z in (2.55, 2.25, 1.95)]
    for x in (-0.86, 0.10):
        wiper(md, None, x, 1.850, 2.22, lambda y: pz(0.3, y, 1))
    # cab inside: planks, a flat dash, the big wheel, garland and lamp over the glass
    md.add(box(-1.04, 0.86, 1.66, 1.04, 0.91, 3.20, 0), FLOOR.but(g=0))
    md.add(box(-1.02, 1.30, 2.72, 1.02, 1.70, 3.18, 0.04, 2), Mat('#5a3a22', 0.45, t='planks', g=0))
    md.add(box(-0.80, 1.62, 2.64, -0.28, 1.80, 2.86, 0.035, 2), VINYLB)
    face(md, 'd_bus', T(-0.54, 1.710, 2.6385) @ AX['-z'], 0.42, 0.150, PIC)
    face(md, 'd_radio', T(0.10, 1.52, 2.7185) @ AX['-z'], 0.19, 0.070, PIC)
    md.add(
        xf(box(-0.072, -0.087, 0.0008, 0.072, 0.087, 0.012, 0.003, 1), T(0.36, 1.80, 2.92) @ rot('X', 0.2)), Mat('#8a6a2e', 0.3, 0.8, g=0)
    )
    face(md, 'd_photo', T(0.36, 1.80, 2.92) @ rot('X', 0.2) @ AX['-z'], 0.13, 0.16, PIC)
    steer(md, -0.54, 1.660, 2.42, 0.245, 0.62)
    seat(md, -0.54, 1.02, 1.98, 0.52, SEATM, h=0.62, head=False)
    md.add(box(-0.12, 1.02, 1.86, 1.00, 1.17, 2.42, 0.05, 3), SEATB, uv=clothuv())
    md.add(box(-0.12, 1.16, 1.74, 1.00, 1.74, 1.86, 0.05, 3), SEATB, uv=clothuv())
    for i in range(41):
        t = i / 40
        garl(md, -0.86 + 1.72 * t, 2.335 - 0.10 * abs(math.sin(t * 3 * PI)), 2.93 + 0.02 * math.sin(t * PI), 0.0175, i)
    md.add(
        lathe([(0.012, 0), (0.055, 0.012), (0.060, 0.03), (0.03, 0.05), (0, 0.052)], 16, T(0, 2.47, 2.45) @ rot('X', PI / 2)), WHT.but(g=0)
    )
    # chassis
    for s in (1, -1):
        md.add(box(s * 0.42 - 0.045, 0.78, -3.55, s * 0.42 + 0.045, 1.02, 3.35, 0.008, 1), DARK.but(c='#1c1a18'))
        leaf(md, s * 0.52, WZ, 0.62, 0.62, 0.09, 5)
        leaf(md, s * 0.56, RZ, 0.64, 0.74, 0.13, 8)
        md.add(tube([(s * 0.42, 0.80, WZ + 0.10), (s * 0.52, 0.52, WZ)], 0.030, 10), TRIM)
        md.add(
            sweep(
                [(s * 0.90, R0 + math.sin(a) * 0.585, RZ + math.cos(a) * 0.585) for a in [0.30 + i / 14 * (PI - 0.6) for i in range(15)]],
                [(-0.31, 0), (0.31, 0), (0.31, 0.010), (-0.31, 0.010)],
            ),
            DARK.but(c='#1a1a1c'),
            60,
        )
        md.add(box(s * 0.90 - 0.29, 0.20, RZ - 0.665, s * 0.90 + 0.29, 0.70, RZ - 0.650, 0.004, 1), RUB)
        face(md, 'flap_big', T(s * 0.90, 0.44, RZ - 0.6656) @ AX['-z'], 0.54, 0.27, RUB.but(d='decalA', k=2))
        # tail lamps on an iron bar
        md.add(lathe([(0.070, -0.02), (0.072, 0.018), (0.058, 0.034), (0, 0.040)], 18, T(s * 0.98, 0.915, -3.665) @ AX['-z']), TAIL)
        md.add(
            lathe([(0.058, -0.02), (0.060, 0.016), (0.046, 0.030), (0, 0.035)], 16, T(s * 0.82, 0.915, -3.665) @ AX['-z']),
            INDL if s > 0 else INDR,
        )
        md.add(lathe([(0.044, -0.02), (0.046, 0.014), (0.034, 0.026), (0, 0.030)], 14, T(s * 0.690, 0.915, -3.660) @ AX['-z']), REV)
        md.add(box(s * 0.90 - 0.27, 0.835, -3.665, s * 0.90 + 0.18, 0.995, -3.640, 0.006, 1), RDP)
    for z in (-3.4, -2.6, -1.75, -0.9, 0, 0.9, 1.6):
        md.add(box(-0.40, 0.82, z - 0.05, 0.40, 0.95, z + 0.05, 0.006, 1), DARK)
    q = box(-1.10, 0.760, -3.655, 1.10, 0.900, -3.600, 0.01, 1)
    [dens(q, 0.25, 0) for _ in range(4)]
    rim_strip(md, q, 'hazard', 'x', 0.42, 0.760, 0.900, Mat((1, 1, 1), 0.42, 0.1, 0.8, t='trim', w=0.2, g=0.35))
    q = box(-1.02, 0.400, -3.560, 1.02, 0.500, -3.500, 0.01, 1)
    rim_strip(md, q, 'hazard', 'x', 0.42, 0.400, 0.500, Mat((1, 1, 1), 0.42, 0.1, 0.8, t='trim', w=0.2, g=0.35))
    [md.add(tube([(s * 0.60, 0.50, -3.53), (s * 0.42, 0.80, -3.45)], 0.022, 8), DARK) for s in (1, -1)]
    md.cur = 9
    md.add(box(-0.262, 0.762, -3.672, 0.262, 0.896, -3.660, 0.004, 1), TRIM)
    md.cur = 0
    md.add(tube([(-0.95, R0, WZ), (0.95, R0, WZ)], 0.050, 10), DARK)
    md.add(tube([(-0.80, R0, RZ), (0.80, R0, RZ)], 0.085, 12), DARK)
    md.add(
        lathe([(0, -0.20), (0.12, -0.17), (0.20, -0.05), (0.205, 0.05), (0.14, 0.17), (0, 0.20)], 18, T(0, R0, RZ) @ AX['z']),
        DARK.but(c='#2a2622'),
    )
    md.add(tube([(0, 0.74, 1.55), (0, 0.60, -1.52)], 0.045, 10), STEEL.but(t='rust', c='#55504a'))
    md.add(box(-0.36, 0.50, 1.80, 0.36, 0.98, 3.05, 0.08, 2), DARK.but(c='#2a2826'))
    md.add(
        lathe([(0, -0.52), (0.19, -0.51), (0.21, -0.48), (0.21, 0.48), (0.19, 0.51), (0, 0.52)], 24, T(-0.86, 0.80, 0.42) @ AX['z']), PAINT
    )
    [
        md.add(lathe([(0.214, -0.03), (0.218, -0.02), (0.218, 0.02), (0.214, 0.03)], 24, T(-0.86, 0.80, 0.42 + d) @ AX['z']), STEEL)
        for d in (-0.30, 0.30)
    ]
    md.add(lathe([(0.05, 0), (0.052, 0.03), (0.03, 0.04), (0, 0.04)], 14, T(-0.86, 1.005, 0.62) @ AX['y']), CHR)
    md.add(box(0.66, 0.62, 0.05, 1.08, 0.98, 0.80, 0.012, 1), CARR.but(c='#3a3d40'))
    md.add(box(0.70, 0.99, 0.10, 1.04, 1.005, 0.75, 0.004, 1), TRIM)
    [
        md.add(
            lathe([(0, -0.32), (0.09, -0.30), (0.105, -0.25), (0.105, 0.25), (0.09, 0.30), (0, 0.32)], 16, T(x, 0.68, -0.55) @ AX['z']),
            STEEL.but(c='#33363a'),
        )
        for x in (0.80, -0.80)
    ]
    md.add(
        tube(spline([(0.30, 0.62, 2.4), (0.46, 0.56, 1.6), (0.60, 0.56, 1.2), (0.74, 0.50, 0.95)], 4), 0.042, 10),
        STEEL.but(t='rust', c='#6a5a4c'),
    )
    md.add(
        lathe([(0.04, -0.42), (0.12, -0.38), (0.12, 0.38), (0.04, 0.42)], 16, T(0.60, 0.56, 1.45) @ AX['z']),
        STEEL.but(t='rust', c='#6a5a4c'),
    )
    md.S = [[0, 0.600, 3.6706, 1, 0.250, 0.066], [0, 0.829, -3.6736, -1, 0.250, 0.060]]
    md.head = [0.86, 1.045, round(pz(0.86, 1.045, 1) + 0.05, 3)]
    md.tail = [0.98, 0.915, -3.71]
    md.drv = [-0.54, 1.190, 1.97]
    md.wheelS = [-0.54, 1.660, 2.42, 0.245, 0.91]
    return md


def gbody():
    """the wooden body: painted panels between posts, borders, a tailboard that talks to the driver behind"""
    md = Model()
    md.hinge = {}
    z1, z0, W, FY = 1.50, -3.60, 1.17, 1.20
    YL = Mat('#f0b41c', 0.38, 0, 0.8, w=0.6)
    RD = Mat('#c22a20', 0.38, 0, 0.8, w=0.4)
    WD = Mat('#6b4c2e', 0.8, t='planks')
    md.grime = grimer([(-1.75, 0.50)], z0, 1.0, 0.06, 0.45)
    for i in range(10):
        z = z0 + 0.15 + i * 0.53
        md.add(box(-1.12, 1.02, z - 0.045, 1.12, 1.13, z + 0.045, 0.006, 1), WD)
    for i in range(8):
        x = -1.02 + i * 0.2914
        md.add(
            box(x - 0.140, 1.13, z0 + 0.02, x + 0.140, FY - 0.012 * (i % 2) * 0.4, z1 - 0.02, 0.004, 1),
            WD.but(c=('#6b4c2e', '#74553a', '#5f4329')[i % 3]),
        )
    for s in (1, -1):
        q = box(s * (W - 0.050), FY - 0.04, z0, s * W, 2.02, z1, 0.006, 1)
        [dens(q, 0.16, 2) for _ in range(6)]
        [dens(q, 0.16, 1) for _ in range(3)]
        q = keepN(q)
        sd = side(s, W - 0.02)
        decal(md, q, 'truck_panel', 'x', s, ((z0 + z1) / 2, 1.610), 5.02, 0.740, PAINT, sd)
        md.add(q, PAINT, 38)
        for a, b, n in ((1.985, 2.095, 'bordA'), (FY - 0.075, FY + 0.030, 'bordB')):
            q = box(s * (W - 0.035), a, z0 - 0.01, s * (W + 0.022), b, z1 + 0.01, 0.006, 1)
            [dens(q, 0.3, 2) for _ in range(5)]
            rim_strip(md, q, n, 'z', 0.46, a, b)
        for i in range(5):
            z = z0 + 0.045 + i * (z1 - z0 - 0.09) / 4
            md.add(box(s * (W - 0.02), FY - 0.09, z - 0.045, s * (W + 0.034), 2.10, z + 0.045, 0.008, 1), YL if i % 2 == 0 else RD)
            md.add(tube([(s * (W - 0.02), 2.08, z), (s * (W - 0.02), 2.62, z)], 0.020, 8), STEEL.but(c='#4a4e52'))
        for y in (2.30, 2.60):
            md.add(tube([(s * (W - 0.02), y, z0 + 0.04), (s * (W - 0.02), y, z1 - 0.04)], 0.017, 8), STEEL.but(c='#4a4e52'))
        for i in range(8):
            z = z0 + 0.35 + i * 0.64
            md.add(
                tube(
                    [(s * (W + 0.030), FY - 0.02, z - 0.05), (s * (W + 0.062), FY - 0.055, z), (s * (W + 0.030), FY - 0.02, z + 0.05)],
                    0.008,
                    6,
                ),
                STEEL,
            )
        md.add(tube([(s * (W - 0.02), 0.62, 1.02), (s * (W - 0.02), 0.62, -0.95)], 0.018, 8), YL)
        md.add(tube([(s * (W - 0.02), 0.86, 1.02), (s * (W - 0.02), 0.86, -0.95)], 0.018, 8), RD)
        [md.add(tube([(s * (W - 0.02), 0.60, z), (s * (W - 0.10), 1.08, z)], 0.016, 8), DARK) for z in (0.95, 0, -0.88)]
    q = box(-W, FY - 0.04, z1 - 0.05, W, 2.55, z1, 0.006, 1)
    md.add(q, PAINT)
    [md.add(box(-W - 0.01, y - 0.035, z1 - 0.01, W + 0.01, y + 0.035, z1 + 0.018, 0.006, 1), YL) for y in (1.55, 2.05, 2.52)]
    md.add(tube([(-W + 0.02, 2.60, z0 + 0.04), (W - 0.02, 2.60, z0 + 0.04)], 0.017, 8), STEEL.but(c='#4a4e52'))
    # tailboard, hung on its lower edge
    md.cur = 4
    q = box(-W + 0.01, FY - 0.02, z0 - 0.045, W - 0.01, 2.03, z0, 0.006, 1)
    [dens(q, 0.16, 0) for _ in range(5)]
    [dens(q, 0.16, 1) for _ in range(3)]
    q = keepN(q)
    r_ = rear(z0 - 0.03)
    decal(md, q, 'horn_big', 'z', -1, (0, 1.865), 1.98, 0.309, PAINT, r_)
    decal(md, q, 'sunrise', 'z', -1, (0, 1.460), 0.86, 0.43, PAINT, r_)
    [decal(md, q, 'lotus' if s > 0 else 'peacock', 'z', -1, (s * 0.78, 1.460), 0.42, 0.42, PAINT, r_) for s in (1, -1)]
    md.add(q, PAINT, 38)
    for a, b, n in ((2.015, 2.100, 'bordA'), (1.165, 1.225, 'bordB')):
        q = box(-W, a, z0 - 0.058, W, b, z0 + 0.01, 0.006, 1)
        [dens(q, 0.3, 0) for _ in range(4)]
        rim_strip(md, q, n, 'x', 0.46, a, b)
    for s in (1, -1):
        md.add(
            tube(
                [(s * (W + 0.01), 2.04, z0 - 0.02), (s * (W - 0.02), 1.75, z0 - 0.075), (s * (W - 0.10), 1.30, z0 - 0.070)],
                0.0085,
                6,
                uv=strip('chain'),
            ),
            STEEL.but(t='trim', c='#8a8074'),
        )
        [
            md.add(box(s * x - 0.04, 1.13, z0 - 0.075, s * x + 0.04, 1.26, z0 - 0.045, 0.006, 1), STEEL.but(c='#3a3d40'))
            for x in (0.35, 0.95)
        ]
        tassel(md, s * 1.10, 1.10, z0 - 0.05, 0.30, 0.012)
    md.cur = 0
    return md


def tarp():
    """a full load under a tarpaulin, lashed down"""
    md = Model()
    md.hinge = {}
    R = np.random.default_rng(4)
    z1, z0, W = 1.42, -3.54, 1.145
    rows = []
    nz, nx = 17, 15
    for j in range(nz):
        t = j / (nz - 1)
        z = z1 + (z0 - z1) * t
        e = min(1, min(t, 1 - t) * 7 + 0.0)
        H = 0.62 + 0.34 * e**0.5 + 0.05 * math.sin(t * 9) + 0.035 * math.sin(t * 23 + 1)
        r = []
        for i in range(nx):
            u = i / (nx - 1) * 2 - 1
            a = abs(u)
            x = W * math.copysign(min(1, a * 1.18) ** 0.92, u) if a < 0.86 else W * math.copysign(1, u) * (1.0 + 0.012 * math.sin(z * 7))
            y = (
                2.06 + H * max(0, 1 - (a / 0.86) ** 2.6) ** 0.6
                if a < 0.86
                else 2.06 - (a - 0.86) / 0.14 * (0.20 + 0.05 * math.sin(z * 5 + u))
            )
            y += 0.018 * math.sin(z * 11 + x * 9) * (1 - a * 0.5) + 0.012 * math.sin(z * 27 - x * 5)
            r.append((x, y, z + (0 if 0.02 < t < 0.98 else (0.03 if t < 0.5 else -0.03))))
        rows.append(r)
    rows = [[(x * 0.985, 1.92, z1 + 0.045) for x, _, _z in rows[0]]] + rows + [[(x * 0.985, 1.90, z0 - 0.045) for x, _, _z in rows[-1]]]
    q = grid(rows, sub=1)
    q = keepN(q)
    bt = BVHTree.FromBMesh(q)
    md.add(q, TINT.but(r=0.7), 180, None)
    top = lambda x, z: (lambda h: h[0].y if h[0] else 2.0)(bt.ray_cast(V((x, 5, z)), V((0, -1, 0)), 6))
    RP = Mat('#cdb98a', 0.9, t='trim', g=0)
    for i in range(7):
        z = 1.15 - i * 0.74
        ltube(
            md,
            [(1.185, 1.62, z)]
            + [(x, top(x * 0.985, z + 0.10 * x) + 0.012, z + 0.10 * x) for x in [1.12 - 0.224 * k for k in range(11)]]
            + [(-1.185, 1.62, z)],
            0.0115,
            5,
            'rope',
            0.09,
            RP,
        )
    for s in (1, -1):
        ltube(md, [(s * 0.45, top(s * 0.45, z) + 0.014, z) for z in [1.35 - 0.35 * k for k in range(14)]], 0.0115, 5, 'rope', 0.09, RP)
    return md


def tank():
    """twelve thousand litres for the housing societies: tank, ladder, hoses, a tap that never quite closes"""
    md = Model()
    md.hinge = {}
    z1, z0, YC, A_, B_ = 1.40, -3.40, 1.985, 1.115, 0.765
    md.grime = grimer([(-1.75, 0.50)], z0, 1.15, 0.06, 0.5)
    N = 36

    def ring(z, k):
        return [
            (
                math.copysign(abs(math.cos(a)) ** 0.86, math.cos(a)) * A_ * k,
                YC + math.copysign(abs(math.sin(a)) ** 0.86, math.sin(a)) * B_ * k,
                z,
            )
            for a in [(i + 0.5) / N * 2 * PI for i in range(N)]
        ]

    st = (
        [(z1 + 0.150, 0.30), (z1 + 0.125, 0.62), (z1 + 0.075, 0.86), (z1, 1.0)]
        + [(z1 + (z0 - z1) * i / 22, 1.0) for i in range(1, 22)]
        + [(z0, 1.0), (z0 - 0.075, 0.86), (z0 - 0.125, 0.62), (z0 - 0.150, 0.30)]
    )
    q = grid([ring(*c) for c in st], close=True, caps=True)
    q = keepN(q)
    px, pz = probe(q)
    for s in (1, -1):
        decal(md, q, 'tank_side', 'x', s, (-0.98, 2.02), 4.05, 0.76, PAINT, side(s, 0.5))
    decal(md, q, 'tank_rear', 'z', -1, (0, 2.05), 0.88, 0.88, PAINT, rear(z0 - 0.02))
    md.add(q, PAINT, 180, 'N')
    for z in (1.10, -0.30, -1.70, -3.10):
        md.add(tube([(x * 1.012, YC + (y - YC) * 1.012, z) for x, y, _ in ring(z, 1)], 0.028, 6, True, flat=0.35), STEEL.but(c='#5a5f64'))
        md.add(box(-0.98, 1.00, z - 0.06, 0.98, 1.34, z + 0.06, 0.012, 1), STEEL.but(t='rust', c='#4a4642'))
    # manhole, gangway and rail on top
    for z in (0.35, -1.85):
        md.add(
            lathe(
                [(0.26, -0.04), (0.26, 0.075), (0.285, 0.080), (0.285, 0.105), (0.10, 0.135), (0, 0.140)],
                24,
                T(0, YC + B_ - 0.01, z) @ AX['y'],
            ),
            STEEL.but(c='#6a7076'),
        )
        md.add(
            tube([(-0.07, YC + B_ + 0.13, z), (-0.07, YC + B_ + 0.18, z), (0.07, YC + B_ + 0.18, z), (0.07, YC + B_ + 0.13, z)], 0.010, 6),
            STEEL,
        )
    md.add(box(0.34, YC + B_ - 0.085, -3.25, 0.62, YC + B_ - 0.055, 1.15, 0.004, 1), FLOOR)
    [md.add(box(0.36, YC + B_ - 0.16, z - 0.02, 0.60, YC + B_ - 0.08, z + 0.02, 0.004, 1), STEEL) for z in (-3.1, -2.0, -0.9, 0.2, 1.05)]
    md.add(tube([(0.66, YC + B_ + 0.26, 1.1), (0.66, YC + B_ + 0.26, -3.2)], 0.013, 8), Mat('#e8c020', 0.4))
    [
        md.add(tube([(0.64, YC + B_ - 0.10, z), (0.66, YC + B_ + 0.26, z)], 0.011, 6), Mat('#e8c020', 0.4))
        for z in (1.05, 0, -1.05, -2.1, -3.15)
    ]
    # ladder at the back, valves, hose on its rack along the side
    for x in (0.42, 0.78):
        md.add(
            tube([(x, 1.02, z0 - 0.30), (x, 2.55, z0 - 0.24), (x, 2.78, z0 - 0.05), (x, 2.70, z0 + 0.15)], 0.015, 8), Mat('#e8c020', 0.4)
        )
    for i in range(8):
        y = 1.12 + i * 0.21
        md.add(tube([(0.42, y, z0 - 0.297 + 0.004 * i), (0.78, y, z0 - 0.297 + 0.004 * i)], 0.011, 6), STEEL)
    BR = Mat('#a9853a', 0.35, 0.9)
    for x in (-0.55, -0.10):
        md.add(tube([(x, 1.42, z0 - 0.05), (x, 1.22, z0 - 0.10), (x, 1.16, z0 - 0.22)], 0.052, 12), STEEL.but(t='rust', c='#5a6a78'))
        md.add(lathe([(0.062, -0.05), (0.066, 0), (0.062, 0.05)], 14, T(x, 1.155, z0 - 0.25) @ AX['z']), BR)
        md.add(
            lathe([(0.075, -0.006), (0.085, 0), (0.075, 0.006), (0.06, 0)], 16, T(x, 1.31, z0 - 0.26) @ rot('X', PI / 2)),
            Mat('#c22a20', 0.4),
        )
        md.add(tube([(x, 1.20, z0 - 0.25), (x, 1.31, z0 - 0.26)], 0.010, 6), BR)
        md.add(lathe([(0.055, 0), (0.060, -0.05), (0.052, -0.052), (0.045, 0)], 14, T(x, 1.150, z0 - 0.30) @ AX['z']), BR)
    HO = Mat('#2f6f9a', 0.55, t='trim')
    for s in (1, -1):
        md.add(box(s * 1.02 - 0.10, 1.08, -3.25, s * 1.02 + 0.10, 1.10, 1.15, 0.004, 1), STEEL.but(t='rust', c='#4a4642'))
        ltube(
            md,
            [(s * 1.02, 1.165, 1.10), (s * 1.02, 1.160, 0.2), (s * 1.03, 1.165, -1.0), (s * 1.02, 1.160, -2.2), (s * 1.02, 1.170, -3.20)],
            0.060,
            10,
            'hose',
            0.10,
            HO if s > 0 else HO.but(c='#3f8a4a'),
        )
        [md.add(tube([(s * 1.12, 1.09, z), (s * 1.13, 1.25, z)], 0.010, 6), STEEL) for z in (0.9, -0.2, -1.4, -2.8)]
    md.add(
        tube(
            spline(
                [
                    (-0.10, 1.13, z0 - 0.34),
                    (-0.16, 0.98, z0 - 0.40),
                    (-0.42, 0.92, z0 - 0.40),
                    (-0.72, 1.02, z0 - 0.34),
                    (-0.95, 1.16, z0 - 0.10),
                ],
                6,
            ),
            0.050,
            10,
            uv=strip('hose', 0.09),
        ),
        HO,
    )
    for s in (1, -1):
        md.add(box(s * 0.86 - 0.22, 1.02, z0 - 0.05, s * 0.86 + 0.22, 1.06, z0 + 0.30, 0.004, 1), FLOOR)
        tassel(md, s * 1.06, 1.02, z0 - 0.06, 0.28, 0.012)
    return md


CS = 0.33


def cart():
    """hathgaadi: two tall wheels, a bed of planks, two shafts and a crossbar worn smooth by hands"""
    md = Model()
    md.hinge = {}
    md.grime = grimer([(0, 0.42)], -1.2, 0.60, 0.04, 0.35)
    BM = Mat('#8a6236', 0.7, t='planks', w=0.5, g=0.6)
    GR = Mat('#2f6a4a', 0.5, 0, 0.8, w=0.9)
    for s in (1, -1):
        md.add(
            tube(
                [(s * 0.44, 0.74, -1.22), (s * 0.44, 0.74, 0.95), (s * 0.40, 0.78, 1.40), (s * 0.37, 0.86, 1.86)],
                [0.042, 0.044, 0.038, 0.030],
                10,
            ),
            BM,
        )
        md.add(box(s * 0.44 - 0.045, 0.62, -0.13, s * 0.44 + 0.045, 0.72, 0.13, 0.012, 2), GR)
        md.add(box(s * 0.44 - 0.012, 0.40, -0.10, s * 0.44 + 0.012, 0.66, 0.10, 0.004, 1), STEEL.but(t='rust', c='#5a4a3c'))
        md.add(box(s * 0.455 - 0.018, 0.79, -1.18, s * 0.455 + 0.018, 0.87, 0.92, 0.006, 1), GR)
        q = box(s * 0.474 - 0.001, 0.795, -1.17, s * 0.474 + 0.001, 0.865, 0.91, 0)
        rim_strip(md, q, 'bordA', 'z', 0.30, 0.795, 0.865)
        for z in (-1.05, -0.35, 0.35, 0.85):
            md.add(box(s * 0.455 - 0.024, 0.70, z - 0.022, s * 0.455 + 0.024, 0.89, z + 0.022, 0.006, 1), BM)
        md.add(tube([(s * 0.36, 0.72, -1.02), (s * 0.36, 0.38, -1.10)], 0.018, 8), BM)
    for i in range(14):
        z = -1.15 + i * 0.152
        md.add(
            box(-0.47, 0.775, z - 0.066, 0.47, 0.797 + 0.004 * (i % 3), z + 0.066, 0.004, 1),
            BM.but(c=('#8a6236', '#7a552e', '#96703f')[i % 3]),
        )
    for z in (-1.0, 0, 0.88):
        md.add(box(-0.46, 0.68, z - 0.035, 0.46, 0.74, z + 0.035, 0.008, 1), BM)
    md.add(tube([(-0.56, 0.42, 0), (0.56, 0.42, 0)], 0.024, 10), STEEL.but(t='rust', c='#5a4a3c'))
    md.add(tube([(-0.42, 0.86, 1.84), (0.42, 0.86, 1.84)], 0.021, 10, uv=strip('rope', 0.05)), BM.but(t='trim', c='#b59a6c'))
    md.add(tube([(-0.40, 0.38, -1.10), (0.40, 0.38, -1.10)], 0.016, 8), BM)
    q = box(-0.46, 0.80, -1.215, 0.46, 0.90, -1.185, 0.006, 1)
    md.add(q, GR)
    face(md, 'cart_name', T(0, 0.85, -1.2156) @ AX['-z'], 0.50, 0.083, GR.but(d='decalC', k=2))
    md.S = []
    [xf(q[0], T(0, 0, -CS)) for q in md.parts]
    md.head = [0, 0.86, 1.8 - CS]
    md.tail = [0, 0.8, -1.2 - CS]
    md.drv = [0, 0, 1.47 - CS]
    md.wheelS = [0, 0.875, 1.84 - CS, 0.25, 0]
    return md  # origin in the middle of bed and shafts: the box round it covers the man


JTS = [Mat(c, 0.95, t='jute', g=0) for c in ('#b59a6c', '#c0ab84', '#a5895c', '#cfc6b0')]


def sackat(md, x, y, z, a, sx, sy, sz, k, R):
    q = box(-sx, -sy, -sz, sx, sy, sz, min(sy * 0.7, 0.09), 1)
    q = subd(q, 1)
    for v in q.verts:
        c = v.co
        f = 1 + 0.13 * (1 - (c.x / sx) ** 2) * (1 - (c.z / sz) ** 2) if abs(c.y) > sy * 0.5 else 1
        c.y *= f
        n = math.sin(c.x * 31 + x * 7) * math.cos(c.z * 27 + z * 5) * 0.010
        c.y += n
        c.x += n * 0.6
    m = T(x, y, z) @ rot('Y', a) @ rot('Z', R.uniform(-0.06, 0.06))
    md.add(xf(q, m), JTS[k % 4], 80)
    md.add(
        xf(
            tube(
                [
                    (-sx * 0.70, 0, sz * 0.955),
                    (-sx * 0.35, 0.008, sz * 0.995),
                    (0, 0.012, sz * 1.0),
                    (sx * 0.35, 0.008, sz * 0.995),
                    (sx * 0.70, 0, sz * 0.955),
                ],
                0.008,
                5,
                uv=strip('piping'),
            ),
            m,
        ),
        Mat('#c0ab84', 0.95, t='trim', g=0),
    )


def cartload(kind=0):
    """what the handcart carries: sacks of onions, or cloth bales and cartons from the wholesale market"""
    md = Model()
    md.hinge = {}
    R = np.random.default_rng(11 + kind)
    RP = Mat('#cdb98a', 0.9, t='trim', g=0)
    if kind == 0:
        for j in range(4):
            sackat(md, R.uniform(-0.02, 0.02), 0.915, -0.95 + j * 0.53, R.uniform(-0.06, 0.06), 0.42, 0.125, 0.245, j, R)
        for j in range(3):
            sackat(md, R.uniform(-0.03, 0.03), 1.155, -0.70 + j * 0.53, R.uniform(-0.08, 0.08), 0.40, 0.120, 0.240, j + 2, R)
        sackat(md, 0.02, 1.385, -0.42, 0.1, 0.38, 0.115, 0.235, 1, R)
        H = [(-0.45, 0.82), (-0.44, 1.10), (-0.30, 1.34), (0, 1.40), (0.30, 1.34), (0.44, 1.10), (0.45, 0.82)]
        for z in (-0.70, -0.10):
            md.add(tube(spline([(x, y, z) for x, y in H], 3), 0.0085, 5, uv=strip('rope', 0.07)), RP)
    else:
        CB = Mat('#a8794a', 0.85, t='plastic', g=0)
        y = 0.80
        BL = [Mat(c, 0.9, t='cloth', g=0) for c in ('#c9bfae', '#7d3a3a', '#33506e', '#4c6b4a')]
        for x, z, w, h, d, mt in (
            (-0.22, -0.88, 0.21, 0.34, 0.26, CB),
            (0.22, -0.88, 0.21, 0.34, 0.26, CB),
            (-0.20, -0.34, 0.22, 0.30, 0.24, CB),
            (0.22, -0.36, 0.20, 0.30, 0.24, CB),
            (0, 0.22, 0.42, 0.26, 0.28, BL[0]),
            (0, 0.70, 0.40, 0.24, 0.18, BL[1]),
        ):
            md.add(box(x - w, y, z - d, x + w, y + h, z + d, 0.022 if mt is CB else 0.06, 2), mt)
            md.add(
                box(x - w - 0.002, y + h * 0.48, z - d - 0.002, x + w + 0.002, y + h * 0.56, z + d + 0.002, 0.022 if mt is CB else 0.05, 1),
                Mat('#c9a878' if mt is CB else '#d8cfae', 0.4, g=0),
            )
        for x, z, w, h, d, mt in (
            (-0.05, -0.82, 0.34, 0.24, 0.24, BL[2]),
            (0.03, -0.28, 0.38, 0.24, 0.22, BL[3]),
            (0, 0.20, 0.36, 0.22, 0.20, CB),
        ):
            md.add(
                box(
                    x - w,
                    y + (0.345 if z < -0.5 else 0.305 if z < 0 else 0.265),
                    z - d,
                    x + w,
                    y + (0.345 if z < -0.5 else 0.305 if z < 0 else 0.265) + h,
                    z + d,
                    0.05 if mt is not CB else 0.02,
                    2,
                ),
                mt,
            )
        for z in (-0.80, -0.25, 0.22):
            md.add(
                tube(
                    spline(
                        [
                            (-0.46, 0.80, z),
                            (-0.45, 1.12, z),
                            (-0.36, 1.38, z + 0.02),
                            (0, 1.42, z + 0.03),
                            (0.40, 1.36, z + 0.02),
                            (0.45, 1.10, z),
                            (0.46, 0.80, z),
                        ],
                        3,
                    ),
                    0.0085,
                    5,
                    uv=strip('rope', 0.07),
                ),
                RP,
            )
    [xf(q[0], T(0, 0, -CS)) for q in md.parts]
    return md
