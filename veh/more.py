from cars import *

CANOPY = Mat('#e8a90f', 0.52, t='canvas')
LINER = Mat('#4a443c', 0.85, t='canvas', g=0)
RED = Mat('#b3111a', 0.18, 0, 0.8)
CREAM = Mat('#efe3c2', 0.28, 0, 0.8)
SEATB = Mat('#1f4f7c', 0.55, t='rexine', g=0)
SEATM = Mat('#7a1c24', 0.5, t='rexine', g=0)
FLOOR = Mat('#8d8a84', 0.55, 0.6, t='chequer', g=0.6)
LIT = Mat('#fff0cc', 0.5, 0, 0, 8)
WOOD = Mat('#8a6a48', 0.75, t='planks')
JUTE = Mat('#b59c70', 0.95, t='jute')
POLEY = Mat('#e0b02a', 0.35, 0.1, t='steel', w=0.9, g=0)
PIPEW = Mat('#d8c9a0', 0.5, t='trim', g=0)


def spline2(P, n=5):
    return [(q.x, q.y) for q in spline([(a, b, 0) for a, b in P], n)]


def auto():
    md = Model()
    L = [
        (0.30, 0.62, -1.20, 0.49),
        (0.37, 0.78, -1.29, 0.565),
        (0.50, 0.925, -1.335, 0.620),
        (0.66, 0.985, -1.345, 0.65),
        (0.82, 0.965, -1.35, 0.655),
        (0.92, 0.90, -1.35, 0.652),
        (1.00, 0.83, -1.35, 0.645),
        (1.22, 0.735, -1.345, 0.635),
        (1.45, 0.60, -1.30, 0.605),
        (1.57, 0.49, -1.22, 0.555),
    ]
    rows = [sring(*l, tp=0.15, nf=3.6) for l in L]
    y, zf, zr, w = L[-1]
    for k, h in ((0.93, 0.45), (0.72, 0.82), (0.36, 0.98)):
        rows.append([(x * k, y + 0.075 * h, (zf + zr) / 2 + (z - (zf + zr) / 2) * k) for x, _, z in sring(y, zf, zr, w, tp=0.15, nf=3.6)])
    bm = grid(rows, close=True)
    capbm(bm, lambda h: h > 1.6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    B = keepN(dens(subd(bm, 1), 0.075, 2))
    md.hinge = {}
    md.grime = grimer([(1.0, 0.205), (-0.86, 0.205)], -1.35, 0.30, 0.05, 0.42)
    px, pz = probe(B)
    S = lambda s: side(s, 0.25)
    # front wheel slot
    take(B, carve(B, rnd([(-0.115, 0.2), (0.115, 0.2), (0.10, 0.505), (-0.10, 0.505)], 0.04), 'z', front(0.45)))
    # entry openings, driver and passenger share one long doorway
    lo = [(0.52, 0.385), (0.585, 0.90), (-0.245, 0.90), (-0.20, 0.385)]
    hi = [(0.585, 0.90), (0.44, 1.43), (-0.60, 1.43), (-0.66, 0.90)]
    for s in (1, -1):
        E = [
            (z, y)
            for z, y in rnd([(0.52, 0.385), (0.60, 0.90), (0.44, 1.43), (-0.60, 1.43), (-0.66, 0.92), (-0.27, 0.90), (-0.20, 0.385)], 0.045)
        ]
        P = [(s * (px(z, y, s) + 0.001), y, z) for z, y in E]
        take(B, carve(B, lo, 'x', S(s)))
        take(B, carve(B, hi, 'x', S(s)))
        md.add(tube(P, 0.0125, 8, True), TRIM)
    window(md, B, [(-0.535, 1.015), (0.535, 1.015), (0.50, 1.455), (-0.50, 1.455)], 'z', front(0.3), TRIM, 0.022, 0.006, glass='g_auto')
    window(md, B, [(-0.30, 1.27), (0.30, 1.27), (0.28, 1.42), (-0.28, 1.42)], 'z', rear(-1), TRIM, 0.016, 0.003, glass='g_rear')
    # headlamp, indicators, front badge strip and horn grille
    lamp(md, B, 0, 0.665, 0.083, 1, CHR, pz)
    for s in (1, -1):
        z = pz(s * 0.33, 0.70, 1)
        m = T(s * 0.33, 0.70, z - 0.004) @ rot('Y', s * 0.35)
        md.add(lathe([(0.036, -0.02), (0.038, 0.008), (0.030, 0.016)], 16, m), TRIM)
        md.add(lathe([(0.031, 0.006), (0.024, 0.026), (0.010, 0.032), (0, 0.033)], 14, m), INDL if s > 0 else INDR)
    md.add(tube([(x, 0.80, pz(x, 0.80, 1) + 0.003) for x in [-0.46 + 0.092 * i for i in range(11)]], 0.007, 6), CHR)
    md.add(tube([(x, 0.955, pz(x, 0.955, 1) + 0.002) for x in [-0.52 + 0.104 * i for i in range(11)]], 0.010, 6), TRIM)
    # rear: engine flap with louvres, lamps, bumper
    gapline(md, B, [(-0.40, 0.47), (0.40, 0.47), (0.40, 0.80), (-0.40, 0.80)], 'z', rear(-1.0))
    for i in range(6):
        for s in (1, -1):
            y = 0.55 + i * 0.036
            md.add(tube([(s * 0.07, y, pz(s * 0.07, y, -1) + 0.002), (s * 0.33, y, pz(s * 0.33, y, -1) + 0.002)], 0.0085, 6), GAP)
    for s in (1, -1):
        for h, mt in ((0.70, TAIL), (0.625, INDL if s > 0 else INDR)):
            z = pz(s * 0.52, h, -1)
            m = T(s * 0.52, h, z + 0.01) @ AX['-z']
            md.add(lathe([(0.040, -0.01), (0.042, 0.012), (0.034, 0.02)], 16, m), TRIM)
            md.add(lathe([(0.035, 0.008), (0.028, 0.026), (0.01, 0.032), (0, 0.033)], 14, m), mt)
    md.cur = 2
    md.hinge[2] = [0.55, 0.37, -1.34]
    md.add(
        tube(
            spline([(-0.58, 0.37, -1.28), (-0.52, 0.37, -1.40), (0, 0.37, -1.42), (0.52, 0.37, -1.40), (0.58, 0.37, -1.28)], 5), 0.020, 10
        ),
        CARR.but(c='#2b2d30'),
    )
    md.cur = 9
    md.add(box(-0.19, 0.345, -1.352, 0.19, 0.495, -1.338, 0.004, 1), TRIM)
    md.cur = 0
    # rear wheel arches
    for s in (1, -1):
        wheelwell(md, -0.86, 0.205, 0.40, 0.635) if s > 0 else None
        take(B, carve(B, circle(-0.86, 0.215, 0.262, 24), 'x', S(s)))
        P = []
        for i in range(17):
            a = -0.35 + i / 16 * (PI + 0.7)
            z, y = -0.86 + math.cos(a) * 0.262, 0.215 + math.sin(a) * 0.262
            P.append((s * (px(z, max(y, 0.33), s) + 0.003), max(y, 0.31), z))
        md.add(tube(P, 0.0135, 8), BLACKP)
        md.add(box(s * 0.57 - 0.075, 0.10, -1.19, s * 0.57 + 0.075, 0.36, -1.175, 0.004, 1), RUB)
    # split colours: black metal below, yellow rexine hood above, black screen frame
    bmesh.ops.bisect_plane(B, geom=B.verts[:] + B.edges[:] + B.faces[:], dist=1e-5, plane_co=V((0, 0.925, 0)), plane_no=V((0, 1, 0)))
    up = take(B, [f for f in B.faces if f.calc_center_median().y > 0.925])
    bmesh.ops.bisect_plane(
        up, geom=up.verts[:] + up.edges[:] + up.faces[:], dist=1e-5, plane_co=V((0, 1.2, 0.50)), plane_no=V((0, 0.42, 1)).normalized()
    )
    fr = take(up, [f for f in up.faces if (f.calc_center_median() - V((0, 1.2, 0.50))).dot(V((0, 0.42, 1))) > 0])
    lining(up, 0.010, LINER, md)
    lining(fr, 0.012, TRIM, md)
    lining(B, 0.012, Mat('#1b1c1e', 0.6, g=0.4), md)
    # the owner's own words across the back of the hood, permit lines and stickers below
    decal(md, up, 'auto_back', 'z', -1, (0, 1.085), 0.92, 0.23, CANOPY, rear(-1.0))
    decal(md, up, 'cng', 'z', -1, (0.42, 1.33), 0.10, 0.10, CANOPY, rear(-1.0))
    for s in (1, -1):
        decal(md, B, 'auto_side', 'x', s, (-0.62, 0.70), 0.52, 0.13, BLACKP, side(s, 0.25))
        decal(md, B, 'stick2' if s > 0 else 'stick1', 'x', s, (-0.45, 0.52), 0.12, 0.12, BLACKP, side(s, 0.25))
    decal(md, B, 'stick3', 'z', -1, (-0.47, 0.86), 0.13, 0.13, BLACKP, rear(-1.0))
    decal(md, B, 'auto_nose', 'z', 1, (0, 0.875), 0.42, 0.105, BLACKP, front(0.4))
    md.add(up, CANOPY, 180, 'N')
    md.add(fr, BLACKP, 180, 'N')
    md.add(B, BLACKP, 180, 'N')
    for y in (0.932,):
        for s in (1, -1):
            md.add(tube([(s * (px(z, y, s) + 0.002), y, z) for z in [-1.28 + 0.07 * i for i in range(9)]], 0.008, 6), TRIM)
    tree = BVHTree.FromBMesh(up)

    def gy(x, z):
        h = tree.ray_cast(V((x, 3, z)), V((0, -1, 0)), 4)
        return h[0].y if h[0] else None

    for z in (0.20, -0.25, -0.70, -1.08):  # hood bows show through the rexine
        Q = [(x, gy(x, z), z) for x in [-0.52 + 0.104 * i for i in range(11)]]
        Q = [q for q in Q if q[1]]
        if len(Q) > 3:
            md.add(tube([(x, y_ + 0.001, z_) for x, y_, z_ in Q], 0.012, 6, flat=1, uv=strip('piping')), CANOPY.but(t='trim'))
            md.add(tube([(x, y_ - 0.030, z_) for x, y_, z_ in Q], 0.011, 8), STEEL.but(g=0))
    # rain curtains rolled up under the hood edge, strapped twice
    for s in (1, -1):
        Q = [(s * (0.545 + 0.0 * z), 1.445, z) for z in [0.40 - 0.09 * i for i in range(12)]]
        md.add(tube(Q, 0.030, 9, uv=strip('fins', 0.2)), Mat('#26415c', 0.6, t='trim', g=0))
        for z in (0.22, -0.38):
            md.add(
                tube(
                    [(s * 0.545 + math.cos(a) * 0.034, 1.445 + math.sin(a) * 0.034, z) for a in [i / 10 * 2 * PI for i in range(10)]],
                    0.006,
                    5,
                    True,
                ),
                VINYLB,
            )
    # floor, seats, handlebar, dash
    md.add(box(-0.53, 0.34, -0.36, 0.53, 0.375, 0.52, 0.01, 1), FLOOR)
    md.add(box(-0.40, 0.374, -0.02, 0.40, 0.382, 0.46, 0.003, 1), CARPET.but(c='#26262a'))
    md.add(box(-0.34, 0.32, 0.55, 0.34, 0.36, 0.66, 0.0, 1), FLOOR)
    md.add(box(-0.33, 0.375, -0.32, 0.33, 0.60, 0.02, 0.02, 2), BLACKP)
    md.add(box(-0.35, 0.60, -0.34, 0.35, 0.70, 0.05, 0.04, 3), SEATM, uv=clothuv())
    b = box(-0.30, 0, -0.04, 0.30, 0.26, 0.03, 0.03, 3)
    q = T(0, 0.74, -0.34) @ rot('X', -0.15)
    xf(b, q)
    md.add(b, SEATM, uv=clothuv(q))
    md.add(
        tube(
            rnd3([(-0.33, 0.692, -0.32), (0.33, 0.692, -0.32), (0.33, 0.692, 0.03), (-0.33, 0.692, 0.03)], 0.05),
            0.0065,
            5,
            True,
            uv=strip('piping'),
        ),
        PIPEW,
    )
    md.add(tube([(-0.28, 0.60, -0.36), (-0.28, 1.0, -0.40), (0.28, 1.0, -0.40), (0.28, 0.60, -0.36)], 0.012, 8), STEEL)
    md.add(box(-0.56, 0.375, -1.24, 0.56, 0.56, -0.62, 0.01, 1), BLACKP)
    md.add(box(-0.56, 0.56, -1.10, 0.56, 0.69, -0.58, 0.05, 3), SEATM, uv=clothuv())
    b = box(-0.56, 0, -0.06, 0.56, 0.50, 0.05, 0.045, 3)
    q = T(0, 0.66, -1.10) @ rot('X', -0.16)
    xf(b, q)
    md.add(b, SEATM, uv=clothuv(q))
    md.add(
        tube(
            rnd3([(-0.54, 0.682, -1.06), (0.54, 0.682, -1.06), (0.54, 0.682, -0.60), (-0.54, 0.682, -0.60)], 0.06),
            0.0065,
            5,
            True,
            uv=strip('piping'),
        ),
        PIPEW,
    )
    md.add(
        xf(
            tube(
                rnd3([(-0.53, 0.05, 0.047), (0.53, 0.05, 0.047), (0.53, 0.47, 0.047), (-0.53, 0.47, 0.047)], 0.06),
                0.0065,
                5,
                True,
                uv=strip('piping'),
            ),
            q,
        ),
        PIPEW,
    )
    H = spline(
        [(-0.33, 1.01, 0.36), (-0.20, 1.02, 0.46), (-0.06, 0.985, 0.53), (0.06, 0.985, 0.53), (0.20, 1.02, 0.46), (0.33, 1.01, 0.36)], 4
    )
    md.add(tube(H, 0.013, 8), TRIM)
    for s in (1, -1):
        md.add(tube([(s * 0.225, 1.018, 0.445), (s * 0.335, 1.01, 0.355)], 0.019, 10, uv=strip('grip')), RUB.but(t='trim'))
        md.add(tube([(s * 0.20, 1.035, 0.475), (s * 0.33, 1.03, 0.39)], 0.0055, 6), STEEL)
    md.add(tube([(0, 0.985, 0.53), (0, 0.36, 0.80)], 0.026, 10), TRIM)
    md.add(box(-0.13, 0.93, 0.50, 0.13, 1.03, 0.62, 0.03, 3), VINYLB)
    md.add(lathe([(0.055, -0.01), (0.058, 0.012), (0.050, 0.014), (0.047, 0.006), (0, 0.006)], 20, T(0, 1.035, 0.55) @ rot('X', -1.0)), CHR)
    face(md, 'd_auto', T(0, 1.035, 0.55) @ rot('X', -1.0) @ T(0, 0, 0.0095) @ rot('Z', PI), 0.094, 0.094, PIC)
    md.add(box(-0.44, 0.90, 0.60, 0.44, 0.965, 0.76, 0.02, 2), VINYLB)
    # fare meter on its bracket, mirrors, wiper, tassels, photo garland
    md.add(box(0.42, 1.05, 0.44, 0.565, 1.17, 0.53, 0.012, 2), Mat('#1f2327', 0.4, g=0))
    face(md, 'd_meter', T(0.4925, 1.112, 0.4385) @ AX['-z'], 0.136, 0.068, PIC)
    face(md, 'd_tariff', T(-0.40, 1.30, 0.535) @ rot('X', 0.42) @ AX['-z'], 0.10, 0.15, PIC)
    for s in (1, -1):
        md.cur = 5 if s > 0 else 6
        md.add(tube(spline([(s * 0.60, 1.00, 0.64), (s * 0.70, 1.04, 0.68), (s * 0.74, 1.10, 0.67)], 4), 0.007, 6), CHR)
        md.add(xf(box(-0.05, -0.065, -0.012, 0.05, 0.065, 0.012, 0.012, 2), T(s * 0.745, 1.155, 0.665)), TRIM)
        md.add(xf(box(-0.043, -0.057, -0.0135, 0.043, 0.057, -0.0125, 0.0), T(s * 0.745, 1.155, 0.665)), MIRR)
        md.add(
            tube(
                [(s * 0.745, 1.09, 0.668), (s * 0.747, 1.0, 0.665), (s * 0.745, 0.93, 0.66)], [0.004, 0.013, 0.002], 7, uv=strip('thread')
            ),
            Mat('#c01f3a', 0.7, t='trim'),
        )
        md.cur = 0
    wiper(md, None, -0.20, 1.030, 1.33, lambda y: pz(-0.05, y, 1))
    for i in range(21):
        t = i / 20
        garl(md, -0.36 + 0.72 * t, 1.452 - 0.07 * math.sin(t * PI), 0.545, 0.0145, i)
    # leading-link fork, mudguard with stay, front plate
    A = [(0, 0.205 + math.sin(a) * 0.262, 1.0 + math.cos(a) * 0.262) for a in [0.05 + i / 16 * 2.35 for i in range(17)]]
    md.add(
        sweep(
            A,
            [
                (-0.075, -0.030),
                (-0.066, -0.006),
                (-0.035, 0.010),
                (0, 0.015),
                (0.035, 0.010),
                (0.066, -0.006),
                (0.075, -0.030),
                (0.066, -0.026),
                (0.035, -0.004),
                (0, 0.001),
                (-0.035, -0.004),
                (-0.066, -0.026),
            ],
        ),
        BLACKP,
        60,
    )
    for s in (1, -1):
        md.add(tube([(s * 0.072, 0.205, 1.0), (s * 0.075, 0.30, 0.88), (s * 0.05, 0.50, 0.80)], 0.014, 8), TRIM)
        md.add(tube([(s * 0.078, 0.205, 1.0), (s * 0.074, 0.42, 1.12)], 0.006, 6), STEEL)
    md.add(lathe([(0.030, -0.09), (0.030, 0.09)], 12, T(0.10, 0.33, 0.90) @ rot('X', -1.15), uv=strip('fins', 0.06)), STEEL.but(t='trim'))
    md.cur = 8
    md.add(box(-0.115, 0.355, 1.262, 0.115, 0.445, 1.272, 0.003, 1), TRIM)
    md.cur = 0
    md.add(
        lathe([(0.022, -0.20), (0.022, 0.04), (0.016, 0.04), (0.016, -0.02)], 12, T(-0.36, 0.22, -1.28) @ AX['-z']),
        STEEL.but(t='rust', c='#7a6a5c'),
    )
    md.add(box(-0.40, 0.20, -1.20, 0.40, 0.34, -0.55, 0.05, 2), DARK)
    md.add(box(-0.16, 0.14, -1.18, 0.16, 0.26, -0.78, 0.03, 2), ALU)
    for s in (1, -1):
        face(md, 'flap_car', T(s * 0.57, 0.235, -1.1916) @ AX['-z'], 0.13, 0.13, RUB.but(d='decalA', k=2))
    return md


def bus():
    md = Model()
    LL = 4.75
    W = 1.24
    Y = [
        (0.40, 1.20, 0.03, DARK),
        (0.46, 1.235, 0, RED),
        (1.33, 1.24, 0, CREAM),
        (1.38, 1.24, 0, RED),
        (2.36, 1.24, 0, CREAM),
        (2.41, 1.24, 0, RED),
        (2.98, 1.24, 0, CREAM),
        (3.03, 1.24, 0, RED),
        (4.00, 1.24, 0, RED),
        (4.13, 1.225, 0.02, CREAM),
        (4.23, 1.17, 0.07, CREAM),
        (4.30, 1.02, 0.22, CREAM),
        (4.345, 0.70, 0.60, CREAM),
        (4.36, 0.30, 1.4, CREAM),
    ]
    rows = [[(x, y, z) for x, z in rrect(w, LL - i, -LL + i, min(0.24, w * 0.6))] for y, w, i, _ in Y]
    bm = grid(rows, close=True)
    capbm(bm, lambda h: h > 4.3)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    md.lin = keepN(bm.copy())
    [dens(bm, 0.52, 2) for _ in range(2)]
    dens(bm, 0.50, 1)
    dens(bm, 0.52, 0)
    B = keepN(bm)
    px, pz = probe(B)
    md.hinge = {}
    md.grime = grimer([(2.75, 0.5), (-2.75, 0.5)], -4.75, 0.42, 0.10, 0.75)
    AL = Mat('#a9aeb0', 0.35, 0.7)
    S = lambda s: side(s, 1.0)
    zs = [3.42 - i * 0.985 for i in range(9)]  # pillar centres
    for y0, y1 in ((1.44, 2.16), (3.09, 3.80)):
        up = y0 > 3
        for s in (1, -1):
            Z = ([(4.42, 3.52)] if up or s < 0 else []) + [(zs[i] - 0.045, zs[i + 1] + 0.045) for i in range(8)]
            for a, b in Z:
                b = max(b, -4.42)
                if not up and s > 0 and b < -3.3:
                    continue
                window(md, B, [(a, y0), (a, y1), (b, y1), (b, y0)], 'x', S(s), AL, 0.020, 0.012, 'g_win', r=0.045)
                ym = y0 + (y1 - y0) * 0.66
                md.add(tube([(s * (W - 0.012), ym, a - 0.02), (s * (W - 0.012), ym, b + 0.02)], 0.010, 6), AL)
        for a, b in ((-1.05, -0.035), (0.035, 1.05)):
            window(md, B, [(a, y0), (b, y0), (b, y1), (a, y1)], 'z', front(4), TRIM if not up else AL, 0.026, 0.012, 'g_bus', r=0.09)
            None if up else wiper(md, None, a + 0.12, y0 + 0.035, y0 + 0.42, lambda y, x=(a + b) / 2: pz(x, y, 1))
    window(md, B, [(-0.78, 1.50), (0.78, 1.50), (0.78, 2.12), (-0.78, 2.12)], 'z', rear(-4), TRIM, 0.026, 0.012, 'g_rear', r=0.08)
    window(md, B, [(-0.80, 3.11), (0.80, 3.11), (0.80, 3.78), (-0.80, 3.78)], 'z', rear(-4), TRIM, 0.026, 0.012, 'g_rear', r=0.08)
    # open platform door at the rear, folding door by the driver
    D = [(-3.42, 0.52), (-3.42, 2.20), (-4.36, 2.20), (-4.36, 0.52)]
    take(B, carve(B, rnd(D, 0.07), 'x', S(1)))
    take(md.lin, carve(md.lin, rnd(D, 0.07), 'x', S(1)))
    md.add(tube([(W + 0.002, y, z) for z, y in rnd(D, 0.07)], 0.018, 8, True), AL)
    F = [(4.38, 0.52), (4.38, 2.20), (3.56, 2.20), (3.56, 0.52)]
    gapline(md, B, F, 'x', S(1), 0.012, 0.012)
    for a, b in ((4.33, 4.00), (3.94, 3.61)):
        window(md, B, [(a, 0.66), (a, 2.13), (b, 2.13), (b, 0.66)], 'x', S(1), TRIM, 0.022, 0.010, 'g_win', r=0.05)
    for z in (-3.62, -4.14):
        md.add(tube([(W - 0.10, 0.62, z), (W - 0.10, 2.28, z)], 0.017, 8), POLEY)
    # skirt panels, belt mouldings, rain gutters
    for s in (1, -1):
        for z in (3.30, 2.0, 0.9, -0.3, -1.5, -2.0, -3.38):
            (
                gapline(md, B, [(z + 0.004, 0.47), (z + 0.004, 1.32), (z - 0.004, 1.32), (z - 0.004, 0.47)], 'x', S(s), 0.0001, 0.004)
                if 0
                else md.add(
                    box(
                        s * W - 0.001 if s > 0 else s * W - 0.004,
                        0.48,
                        z - 0.004,
                        s * W + 0.004 if s > 0 else s * W + 0.001,
                        1.32,
                        z + 0.004,
                        0,
                    ),
                    GAP,
                )
            )
        for y, r in ((1.355, 0.013), (2.385, 0.011), (3.005, 0.011), (4.02, 0.014)):
            md.add(
                tube(
                    [
                        (s * (W + 0.002), y, 3.50 if y < 2 and s > 0 else LL - 0.25),
                        (s * (W + 0.002), y, -3.36 if y < 2 and s > 0 else -LL + 0.25),
                    ],
                    r,
                    6,
                ),
                AL if y > 4 else CREAM,
            )
        md.add(box(s * (W - 0.004) - 0.008, 1.0, 3.05, s * (W - 0.004) + 0.008, 1.18, 3.25, 0.006, 1), RED)
        md.add(
            tube(
                [
                    (s * (W + 0.006), 2.98, 2.65),
                    (s * (W + 0.006), 2.98, -1.85),
                    (s * (W + 0.006), 2.51, -1.85),
                    (s * (W + 0.006), 2.51, 2.65),
                ],
                0.010,
                6,
                True,
            ),
            AL,
        )
        for z in (3.9, 1.2, -1.6, -4.2):
            z0 = z
            md.add(
                lathe([(0.034, 0), (0.034, 0.012), (0.022, 0.02), (0, 0.021)], 12, T(s * W, 4.07, z0) @ AX['x' if s > 0 else '-x']),
                SIGNL if s > 0 else Mat('#ffb21e', 0.3, 0, 0, 3),
            )
    # nose
    zf = LL
    md.add(box(-0.46, 0.74, zf - 0.02, 0.46, 1.24, zf + 0.03, 0.03, 2), ALU.but(c='#4a4d50', t='mesh'))
    md.add(
        tube([(x, y, zf + 0.034) for x, y in rnd([(-0.46, 0.74), (0.46, 0.74), (0.46, 1.24), (-0.46, 1.24)], 0.05)], 0.016, 8, True), CHR
    )
    for i in range(9):
        md.add(tube([(-0.43, 0.79 + i * 0.05, zf + 0.036), (0.43, 0.79 + i * 0.05, zf + 0.036)], 0.008, 6), CHR)
    for s in (1, -1):
        for x, y, r, mt in ((0.86, 0.88, 0.115, HEAD), (0.60, 0.88, 0.085, HEAD)):
            m = T(s * x, y, zf) @ AX['z']
            md.add(lathe([(r * 1.18, -0.02), (r * 1.18, 0.02), (r * 1.05, 0.036), (r * 0.98, 0.024), (r * 0.96, -0.0)], 26, m), CHR)
            md.add(lathe([(r * 0.97, 0.012), (r * 0.6, 0.004), (r * 0.3, 0.002), (0, 0.002)], 20, m), CHR)
            md.add(lathe([(r * 0.42, 0.004), (r * 0.35, 0.02), (0, 0.028)], 12, m), mt)
            md.add(
                keepN(lathe([(r * 0.98, 0.022), (r * 0.7, 0.042), (r * 0.35, 0.052), (0, 0.054)], 22, m)),
                LENSG,
                180,
                'N',
                lensuv(s * x, y, r),
            )
        md.add(
            lathe([(0.055, -0.01), (0.055, 0.018), (0.044, 0.03), (0, 0.036)], 16, T(s * 1.05, 0.66, zf - 0.01) @ AX['z']),
            INDL if s > 0 else INDR,
        )
        md.add(lathe([(0.045, 0), (0.045, 0.02), (0, 0.03)], 14, T(s * 1.06, 1.18, zf - 0.02) @ AX['z']), Mat('#fff2d8', 0.2, 0, 0, 1))
        md.cur = 5 if s > 0 else 6
        A = spline(
            [
                (s * (W - 0.02), 2.02, LL - 0.12),
                (s * (W + 0.16), 2.06, LL + 0.10),
                (s * (W + 0.22), 1.98, LL + 0.14),
                (s * (W + 0.22), 1.62, LL + 0.14),
            ],
            5,
        )
        md.add(tube(A, 0.013, 8), TRIM)
        md.add(box(s * (W + 0.22) - 0.095, 1.50, LL + 0.10, s * (W + 0.22) + 0.095, 1.90, LL + 0.155, 0.03, 2), TRIM)
        md.add(box(s * (W + 0.22) - 0.08, 1.52, LL + 0.096, s * (W + 0.22) + 0.08, 1.88, LL + 0.0985, 0), MIRR)
        md.cur = 0
        md.add(tube([(s * 0.10, 1.47, zf + 0.02), (s * 0.42, 1.66, zf + 0.03), (s * 0.62, 1.92, zf + 0.026)], 0.007, 6), TRIM)
    md.cur = 1
    md.hinge[1] = [0.95, 0.52, round(zf + 0.03, 3)]
    md.add(dens(box(-1.10, 0.44, zf - 0.02, 1.10, 0.60, zf + 0.075, 0.03, 3), 0.25, 0), Mat('#23262a', 0.4, 0.5, t='steel', w=0.7))
    md.cur = 2
    md.hinge[2] = [0.95, 0.50, round(-LL - 0.03, 3)]
    md.add(dens(box(-1.10, 0.42, -LL - 0.075, 1.10, 0.57, -LL + 0.02, 0.03, 3), 0.25, 0), Mat('#23262a', 0.4, 0.5, t='steel', w=0.7))
    md.cur = 0
    md.add(box(-0.94, 2.50, zf - 0.01, 0.94, 3.0, zf + 0.052, 0.03, 2), TRIM)
    md.add(box(-0.64, 2.54, -LL - 0.052, 0.64, 2.90, -LL + 0.01, 0.03, 2), TRIM)
    md.cur = 8
    md.add(box(-0.30, 0.42, zf + 0.06, 0.30, 0.58, zf + 0.066, 0.0), TRIM)
    md.cur = 0
    # tail: lamps, engine door louvres, ladder rungs, plate box
    for s in (1, -1):
        for y, mt, r in ((0.98, TAIL, 0.062), (0.83, INDL if s > 0 else INDR, 0.055), (0.70, REV, 0.045)):
            m = T(s * 1.02, y, -LL) @ AX['-z']
            md.add(lathe([(r * 1.2, -0.01), (r * 1.2, 0.014), (r * 1.02, 0.022)], 18, m), CHR)
            md.add(lathe([(r * 1.02, 0.012), (r * 0.8, 0.034), (r * 0.3, 0.042), (0, 0.043)], 16, m), mt)
    md.add(box(-0.62, 0.68, -LL - 0.012, 0.62, 1.22, -LL + 0.005, 0.01, 1), RED)
    for i in range(8):
        md.add(box(-0.52, 0.76 + i * 0.052, -LL - 0.020, 0.52, 0.782 + i * 0.052, -LL - 0.010, 0.004, 1), GAP)
    md.cur = 9
    md.add(box(-0.28, 0.53, -LL - 0.09, 0.28, 0.71, -LL - 0.02, 0.012, 1), TRIM)
    md.cur = 0
    for z in (2.75, -2.75):
        wheelwell(md, z, 0.50, 0.86, 1.225)
        for s in (1, -1):
            take(B, carve(B, circle(z, 0.50, 0.60, 28), 'x', S(s)))
            md.add(
                tube(
                    [
                        (s * (W + 0.004), 0.50 + math.sin(a) * 0.60, z + math.cos(a) * 0.60)
                        for a in [-0.06 + i / 20 * (PI + 0.12) for i in range(21)]
                    ],
                    0.020,
                    8,
                ),
                TRIM,
            )
    # words on the panels, an advertisement for a shop that does not exist
    for s in (1, -1):
        decal(md, B, 'bus_ad', 'x', s, (0.35, 1.02) if s > 0 else (-0.35, 1.02), 2.35, 0.56, RED, S(s))
        decal(md, B, 'bus_fleet', 'x', s, (2.95 if s < 0 else 3.0, 1.24), 0.42, 0.10, RED, S(s))
    decal(md, B, 'bus_entry', 'x', 1, (-3.12, 1.22), 0.34, 0.085, RED, S(1))
    decal(md, B, 'bus_seats', 'x', 1, (-3.15, 0.62), 0.44, 0.11, RED, S(1))
    decal(md, B, 'bus_emerg', 'x', -1, (-3.70, 1.24), 0.44, 0.11, RED, S(-1))
    decal(md, B, 'bus_dist', 'z', -1, (-0.86, 0.60), 0.36, 0.09, RED, rear(-4))
    decal(md, B, 'stick2', 'z', -1, (0.86, 1.22), 0.18, 0.18, RED, rear(-4))
    # paint by height
    C = [(Y[i][0], Y[i + 1][0], Y[i][3]) for i in range(len(Y) - 1)]
    md.lin is None or bmesh.ops.delete(md.lin, geom=[f for f in md.lin.faces if max(v.co.y for v in f.verts) < 0.60], context='FACES')
    lining(md.lin, 0.03, Mat('#d8d0ba', 0.6, t='steel', g=0), md)
    for m in (RED, CREAM, DARK):
        f = [x for x in B.faces if next((c[2] for c in C if c[0] - 1e-4 <= x.calc_center_median().y <= c[1] + 1e-4), CREAM) is m]
        if f:
            md.add(
                take(B, f),
                m.but(t='panel') if m is RED else m,
                180,
                'N',
                (
                    (
                        lambda P, N: np.stack(
                            [
                                np.where(np.abs(N[:, 0]) > np.abs(N[:, 2]), P[:, 2] / 0.98 - 0.02, P[:, 0] / 0.98 + 0.5),
                                (P[:, 1] - 0.46) / 0.90,
                            ],
                            1,
                        )
                    )
                    if m is RED
                    else None
                ),
            )
    # decks, ceiling lights, seats, rails, stair
    [
        md.add(box(-ww, 0.56, za, ww, 0.62, zb, 0), FLOOR.but(g=0))
        for ww, za, zb in (
            (W - 0.05, -LL + 0.1, -3.38),
            (0.83, -3.38, -2.12),
            (W - 0.05, -2.12, 2.12),
            (0.83, 2.12, 3.38),
            (W - 0.05, 3.38, LL - 0.1),
        )
    ]
    [md.add(pod(s, 0.83, 1.19, 0.60, 1.16, zw - 0.63, zw + 0.63, 0.05), VINYLB.but(c='#3a3d42')) for s in (1, -1) for zw in (2.75, -2.75)]
    md.add(box(-W + 0.05, 2.28, -LL + 0.1, W - 0.05, 2.34, LL - 0.1, 0), FLOOR.but(g=0))
    [md.add(box(-0.30, yy, -4.2, 0.30, yy + 0.004, 4.0, 0), CARPET.but(c='#3a3632')) for yy in (0.62, 2.34)]
    md.add(box(-W + 0.05, 2.262, -LL + 0.1, W - 0.05, 2.279, LL - 0.1, 0), CREAM.but(t='panel', p=0, g=0))
    for y in (2.250, 4.10):
        for x in (-0.55, 0.55):
            for i in range(7):
                md.add(box(x - 0.045, y - 0.012, -3.9 + i * 1.2, x + 0.045, y + 0.01, -3.9 + i * 1.2 + 0.62, 0.004, 1), LIT)
    for dk, y in enumerate((0.62, 2.34)):
        for i in range(8):
            z = 2.75 - i * 0.90
            for x in (-0.80, 0.80):
                if dk == 0 and x > 0 and z < -3.0:
                    continue
                md.add(box(x - 0.39, y + 0.34, z - 0.02, x + 0.39, y + 0.44, z + 0.38, 0.03, 1), SEATB, uv=clothuv())
                b = box(x - 0.39, 0, -0.035, x + 0.39, 0.50, 0.03, 0.03, 1)
                q = T(0, y + 0.44, z - 0.02) @ rot('X', -0.14)
                xf(b, q)
                md.add(b, SEATB, uv=clothuv(q))
                md.add(box(x - 0.34, y, z + 0.05, x - 0.30, y + 0.34, z + 0.30, 0), STEEL)
                md.add(box(x + 0.30, y, z + 0.05, x + 0.34, y + 0.34, z + 0.30, 0), STEEL)
                md.add(
                    tube(
                        [
                            (x - 0.36, y + 0.90, z - 0.09),
                            (x - 0.34, y + 0.985, z - 0.10),
                            (x + 0.34, y + 0.985, z - 0.10),
                            (x + 0.36, y + 0.90, z - 0.09),
                        ],
                        0.012,
                        6,
                    ),
                    CHR,
                )
        for x in (-0.36, 0.36):
            for z in (2.9, 0.2, -2.5):
                md.add(tube([(x, y, z), (x, y + (1.64 if dk == 0 else 1.74), z)], 0.015, 6), POLEY)
            md.add(tube([(x, y + 1.55, 3.2), (x, y + 1.55, -4.3)], 0.013, 6), CHR)
    md.add(box(-1.10, 0.62, 3.10, 0.10, 1.55, 3.14, 0.01, 1), CREAM)
    md.add(box(-0.98, 0.62, 4.18, -0.20, 1.42, 4.60, 0.05, 2), VINYLB)
    steer(md, -0.62, 1.48, 4.12, 0.24, 0.75)
    face(md, 'd_bus', T(-0.60, 1.36, 4.175) @ rot('X', 0.30) @ AX['-z'], 0.46, 0.197, PIC)
    face(md, 'd_sw', T(-0.60, 1.19, 4.177) @ AX['-z'], 0.36, 0.09, PIC)
    md.add(tube([(-0.22, 0.62, 3.95), (-0.24, 1.12, 3.98)], 0.011, 8), STEEL.but(g=0))
    md.add(
        lathe([(0, -0.03), (0.024, -0.018), (0.030, 0.004), (0.020, 0.024), (0, 0.03)], 12, T(-0.24, 1.14, 3.98) @ AX['y']), TRIM.but(g=0)
    )
    md.add(box(0.02, 0.62, 3.45, 0.55, 1.02, 4.45, 0.08, 2), VINYLB.but(t='rexine'))
    face(md, 'bus_smoke', T(-0.50, 1.40, 3.0995) @ AX['-z'], 0.36, 0.09, CREAM.but(d='decalB', k=2, g=0))
    md.add(box(-0.86, 0.90, 3.42, -0.38, 1.04, 3.86, 0.04, 2), SEATB)
    md.add(box(-0.86, 1.02, 3.38, -0.38, 1.62, 3.48, 0.04, 2), SEATB)
    for i in range(6):
        md.add(box(-1.16, 0.62 + i * 0.28, -4.55 + i * 0.20, -0.42, 0.66 + i * 0.28, -4.30 + i * 0.20, 0.005, 1), STEEL)
    md.add(box(-1.0, 0.42, -4.5, 1.0, 0.56, 4.4, 0), DARK)
    return md


def tempo():
    md = Model()
    L = [
        (0.40, 1.88, 0.66, 0.70),
        (0.50, 1.95, 0.64, 0.745),
        (0.72, 1.965, 0.62, 0.76),
        (1.00, 1.93, 0.62, 0.765),
        (1.10, 1.88, 0.62, 0.76),
        (1.18, 1.83, 0.62, 0.752),
        (1.62, 1.60, 0.62, 0.70),
        (1.74, 1.50, 0.64, 0.66),
    ]
    rows = [sring(*l, N=36, nf=5, nr=12) for l in L]
    y, zf, zr, w = L[-1]
    for k, h in ((0.93, 0.45), (0.72, 0.82), (0.36, 0.98)):
        rows.append([(x * k, y + 0.07 * h, (zf + zr) / 2 + (z - (zf + zr) / 2) * k) for x, _, z in sring(y, zf, zr, w, N=36, nf=5, nr=12)])
    bm = grid(rows, close=True)
    capbm(bm, lambda h: h > 1.76)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    B = keepN(dens(subd(bm, 1), 0.075, 2))
    md.hinge = {}
    md.grime = grimer([(1.28, 0.30), (-1.45, 0.30)], -2.25, 0.45, 0.06, 0.5)
    px, pz = probe(B)
    S = lambda s: side(s, 0.4)
    window(md, B, [(-0.63, 1.13), (0.63, 1.13), (0.57, 1.60), (-0.57, 1.60)], 'z', front(1.0), TRIM, 0.022, glass='g_car')
    window(md, B, [(-0.46, 1.22), (0.46, 1.22), (0.44, 1.58), (-0.44, 1.58)], 'z', rear(0.8), TRIM, 0.018, glass='g_rear')
    for s in (1, -1):
        window(md, B, [(1.60, 1.13), (1.42, 1.58), (0.80, 1.60), (0.80, 1.13)], 'x', S(s), TRIM, 0.018)
        G = [(1.66, 0.62), (1.68, 1.08), (0.76, 1.08), (0.76, 0.46), (1.02, 0.46)]
        gapline(md, B, G, 'x', S(s))
        q = take(B, carve(B, inset(G, 0.0058), 'x', S(s)))
        md.cur = 12 if s > 0 else 13
        md.hinge[md.cur] = [round(s * px(1.5, 0.9, s), 3), 0.8, 1.67]
        lining(q, 0.012, DARK, md)
        decal(md, q, 'goods', 'x', s, (1.12, 0.80), 0.44, 0.11, PAINT, S(s))
        md.parts[-1] = md.parts[-1][:5] + (md.cur,)
        md.add(q, PAINT, 180, 'N')
        handle(md, px, 0.88, 0.99, s, TRIM)
        md.cur = 0
        take(B, carve(B, circle(1.28, 0.31, 0.365, 24), 'x', S(s)))
        md.add(
            tube(
                [
                    (
                        s * (px(1.28 + math.cos(a) * 0.365, max(0.31 + math.sin(a) * 0.365, 0.42), s) + 0.003),
                        max(0.31 + math.sin(a) * 0.365, 0.40),
                        1.28 + math.cos(a) * 0.365,
                    )
                    for a in [i / 16 * PI for i in range(17)]
                ],
                0.014,
                8,
            ),
            TRIM,
        )
        lamp(md, B, s * 0.53, 0.76, 0.088, 1, TRIM, pz)
        z = pz(s * 0.53, 0.60, 1)
        md.add(xf(box(-0.07, -0.030, -0.01, 0.07, 0.030, 0.012, 0.01, 2), T(s * 0.53, 0.60, z)), INDL if s > 0 else INDR)
        md.cur = 5 if s > 0 else 6
        md.add(tube(spline([(s * 0.74, 1.12, 1.70), (s * 0.86, 1.18, 1.80), (s * 0.89, 1.30, 1.80)], 4), 0.008, 6), TRIM)
        md.add(box(s * 0.89 - 0.05, 1.24, 1.77, s * 0.89 + 0.05, 1.44, 1.81, 0.015, 2), TRIM)
        md.add(box(s * 0.89 - 0.042, 1.252, 1.766, s * 0.89 + 0.042, 1.428, 1.7685, 0), MIRR)
        md.cur = 0
    wheelwell(md, 1.28, 0.30, 0.44, 0.74)
    G = [(-0.36, 0.70), (0.36, 0.70), (0.36, 0.82), (-0.36, 0.82)]
    zf = pz(0, 0.76, 1)
    take(B, carve(B, rnd(G, 0.03), 'z', front(1.2)))
    md.add(box(-0.38, 0.68, zf - 0.08, 0.38, 0.84, zf - 0.06, 0), ALU.but(c='#4a4d50', t='mesh'))
    md.add(tube([(a, b, pz(a, b, 1) + 0.003) for a, b in rnd(G, 0.03)], 0.010, 8, True), TRIM)
    for i in range(3):
        md.add(
            tube([(x, 0.73 + i * 0.03, pz(x, 0.73 + i * 0.03, 1) - 0.008) for x in [-0.34 + 0.068 * k for k in range(11)]], 0.006, 6), TRIM
        )
    gapline(md, B, [(-0.60, 0.90), (0.60, 0.90), (0.58, 1.07), (-0.58, 1.07)], 'z', front(1.2))
    lining(B, 0.014, VINYLB, md)
    md.add(B, PAINT, 180, 'N')
    b = Model()
    b.cur = 1
    md.hinge[1] = [0.62, 0.47, 1.97]
    bumper(
        b,
        [(0.74, 1.80), (0.70, 1.95), (0.45, 2.0), (0, 2.01), (-0.45, 2.0), (-0.70, 1.95), (-0.74, 1.80)],
        RB(0.13, 0.06),
        CARR.but(c='#2a2c2f'),
    )
    [xf(q[0], T(0, 0.47, 0)) for q in b.parts]
    md.parts += b.parts
    md.cur = 8
    md.add(box(-0.225, 0.405, 2.030, 0.225, 0.535, 2.044, 0.004, 1), TRIM)
    md.cur = 0
    decal(md, B, 'drive', 'z', 1, (0, 0.985), 0.52, 0.13, PAINT, front(1.2))
    for x in (-0.52, 0.06):
        wiper(md, None, x, 1.150, 1.42, lambda y: pz(0, y, 1))
    # cab interior
    md.add(box(-0.70, 0.44, 0.66, 0.70, 0.50, 1.80, 0), CARPET)
    md.add(box(-0.66, 0.88, 1.52, 0.66, 1.09, 1.80, 0.04, 2), VINYLB)
    face(md, 'd_car', T(-0.32, 1.005, 1.5185) @ AX['-z'], 0.30, 0.112, PIC)
    face(md, 'd_radio', T(0.03, 0.985, 1.5185) @ AX['-z'], 0.18, 0.066, PIC)
    steer(md, -0.32, 1.10, 1.40, 0.17, 0.85)
    md.add(tube([(0, 0.50, 1.20), (0.01, 0.80, 1.16)], 0.009, 6), STEEL.but(g=0))
    md.add(lathe([(0, -0.022), (0.018, -0.012), (0.020, 0.006), (0, 0.022)], 10, T(0.01, 0.81, 1.16) @ AX['y']), TRIM.but(g=0))
    [
        garl(md, -0.50 + 1.0 * i / 28, 1.605 - 0.07 * math.sin(i / 28 * PI), 1.545 - 0.05 * math.sin(i / 28 * PI), 0.0165, i)
        for i in range(29)
    ]
    for x in (-0.34, 0.34):
        md.add(box(x - 0.27, 0.58, 0.74, x + 0.27, 0.76, 1.20, 0.05, 3), SEATM, uv=clothuv())
        q = box(x - 0.26, 0, -0.05, x + 0.26, 0.60, 0.05, 0.045, 3)
        m_ = T(0, 0.72, 0.76) @ rot('X', -0.08)
        xf(q, m_)
        md.add(q, SEATM, uv=clothuv(m_))
    # chassis, bed, pressed-steel sides with ribs, tailgate
    BED = Mat('#14657a', 0.38, 0, 0.8, w=0.55)
    YL = Mat('#f0b41c', 0.4, 0, 0.8, w=0.75)
    RD = Mat('#c22a20', 0.4, 0, 0.8, w=0.4)
    for s in (1, -1):
        md.add(box(s * 0.36 - 0.035, 0.42, -2.10, s * 0.36 + 0.035, 0.56, 1.0, 0.006, 1), DARK)
    for z in (-1.9, -1.1, -0.3, 0.4):
        md.add(box(-0.70, 0.56, z - 0.03, 0.70, 0.66, z + 0.03, 0.004, 1), DARK)
    md.add(box(-0.82, 0.66, -2.24, 0.82, 0.72, 0.56, 0.008, 1), BED)
    for i in range(10):
        md.add(box(-0.76, 0.72, -2.18 + i * 0.27, 0.76, 0.728, -2.18 + i * 0.27 + 0.24, 0.003, 1), WOOD)
    for s in (1, -1):
        q = dens(dens(box(s * 0.80 - 0.018, 0.72, -2.24, s * 0.80 + 0.018, 1.12, 0.54, 0.008, 1), 0.4, 2), 0.2, 2)
        [dens(q, 0.12, 2) for _ in range(2)]
        dens(q, 0.2, 1)
        dens(q, 0.12, 1)
        md.add(q, BED)
        md.add(tube([(s * 0.81, 1.13, -2.24), (s * 0.81, 1.13, 0.54)], 0.020, 8), YL)
        md.add(tube([(s * 0.815, 0.70, -2.24), (s * 0.815, 0.70, 0.54)], 0.016, 8), YL)
        for i in range(8):
            z = -2.08 + i * 0.355
            md.add(box(s * 0.822 - 0.010, 0.75, z - 0.045, s * 0.822 + 0.010, 1.09, z + 0.045, 0.009, 2), BED if i % 2 else YL)
        q = box(s * 0.8215 - 0.002, 0.872, -2.2, s * 0.8215 + 0.002, 0.968, 0.5, 0)
        [dens(q, 0.12, 2) for _ in range(5)]
        md.add(
            q,
            Mat((1, 1, 1), 0.45, 0, 0.8, t='trim'),
            38,
            None,
            lambda P, N: np.stack([P[:, 2] / 0.42, 1 - (13.04 + 0.92 * np.clip((P[:, 1] - 0.872) / 0.096, 0, 1)) / 16], 1),
        )
        for z in (-1.45, -0.35):
            md.add(box(s * 0.835 - 0.012, 0.70, z - 0.02, s * 0.835 + 0.012, 0.80, z + 0.02, 0.004, 1), STEEL)
            md.add(tube([(s * 0.842, 1.06, z), (s * 0.852, 1.02, z), (s * 0.842, 0.98, z)], 0.006, 6), STEEL)
        md.add(tube([(s * 0.77, 0.72, 0.50), (s * 0.77, 1.62, 0.50)], 0.020, 8), BED)
        md.add(
            (
                tube(
                    [
                        (s * 0.60 + 0, 0.30 + math.sin(a) * 0.36, -1.45 + math.cos(a) * 0.36)
                        for a in [0.15 + i / 12 * (PI - 0.3) for i in range(13)]
                    ],
                    0.075,
                    8,
                    flat=1.0,
                )
                if 0
                else sweep(
                    [
                        (s * 0.67, 0.30 + math.sin(a) * 0.35, -1.45 + math.cos(a) * 0.35)
                        for a in [0.10 + i / 12 * (PI - 0.2) for i in range(13)]
                    ],
                    [(-0.12, 0), (0.12, 0), (0.12, 0.008), (-0.12, 0.008)],
                )
            ),
            DARK,
            60,
        )
        md.add(box(s * 0.67 - 0.13, 0.14, -1.88, s * 0.67 + 0.13, 0.52, -1.868, 0.003, 1), RUB)
        face(md, 'flap_big', T(s * 0.67, 0.26, -1.8806) @ AX['-z'], 0.25, 0.125, RUB.but(d='decalB' if 0 else 'decalA', k=2))
        md.add(lathe([(0.045, -0.01), (0.045, 0.016), (0.034, 0.026), (0, 0.03)], 16, T(s * 0.70, 0.60, -2.25) @ AX['-z']), TAIL)
        md.add(
            lathe([(0.036, -0.01), (0.036, 0.016), (0.026, 0.024), (0, 0.027)], 14, T(s * 0.585, 0.60, -2.25) @ AX['-z']),
            INDL if s > 0 else INDR,
        )
        md.add(lathe([(0.030, -0.01), (0.030, 0.014), (0.022, 0.021), (0, 0.024)], 12, T(s * 0.500, 0.60, -2.25) @ AX['-z']), REV)
    md.add(tube([(-0.77, 1.62, 0.50), (0.77, 1.62, 0.50)], 0.020, 8), BED)
    md.add(tube([(-0.77, 1.34, 0.50), (0.77, 1.34, 0.50)], 0.014, 8), BED)
    q = box(-0.80, 0.72, -2.262, 0.80, 1.12, -2.236, 0.008, 1)
    [dens(q, 0.12, 0) for _ in range(4)]
    [dens(q, 0.12, 1) for _ in range(2)]
    md.cur = 4
    md.hinge[4] = [0, 0.72, -2.24]
    q = keepN(q)
    r_ = rear(-2.255)
    decal(md, q, 'lotus', 'z', -1, (-0.60, 0.92), 0.24, 0.24, BED, r_)
    decal(md, q, 'peacock', 'z', -1, (0.60, 0.92), 0.24, 0.24, BED, r_)
    md.parts[-2] = md.parts[-2][:5] + (4,)
    md.parts[-1] = md.parts[-1][:5] + (4,)
    md.add(q, BED, 38)
    md.add(tube([(-0.81 + 0.1158 * i, 1.13, -2.25) for i in range(15)], 0.020, 8), YL)
    md.cur = 2
    md.hinge[2] = [0.70, 0.59, -2.23]
    md.add(dens(dens(box(-0.78, 0.52, -2.25, 0.78, 0.655, -2.215, 0.01, 1), 0.3, 0), 0.3, 0), TRIM.but(t='steel', w=0.5))
    md.add(
        xf(box(-0.42, 0.535, -2.2525, 0.42, 0.585, -2.2505, 0), T(0, 0, 0)),
        Mat((1, 1, 1), 0.4, t='trim'),
        38,
        None,
        lambda P, N: np.stack([P[:, 0] / 0.30, 1 - (12.04 + 0.92 * np.clip((P[:, 1] - 0.535) / 0.05, 0, 1)) / 16], 1),
    )
    md.cur = 9
    md.add(box(-0.24, 0.87, -2.276, 0.24, 1.03, -2.262, 0.004, 1), TRIM)
    md.cur = 0
    # load: jute sacks and crates under a rope
    R = np.random.default_rng(5)
    JT = [Mat(c, 0.95, t='jute') for c in ('#b59a6c', '#c0ab84', '#a5895c', '#cfc6b0')]

    def sack(x, y, z, a, sx, sy, sz, mt):
        q = box(-sx, -sy, -sz, sx, sy, sz, min(sy * 0.7, 0.09), 2)
        q = subd(q, 1)
        for v in q.verts:
            c = v.co
            k = 1 + 0.13 * (1 - (c.x / sx) ** 2) * (1 - (c.z / sz) ** 2) if abs(c.y) > sy * 0.5 else 1
            c.y *= k
            n = math.sin(c.x * 31 + x * 7) * math.cos(c.z * 27 + z * 5) * 0.010
            c.y += n
            c.x += n * 0.6
        for e, u in ((-1, 1), (1, 1)):
            pass
        md.add(xf(q, T(x, y, z) @ rot('Y', a) @ rot('Z', R.uniform(-0.06, 0.06))), mt, 80)
        md.add(
            xf(
                tube([(-sx * 0.98, 0, sz * 0.96), (0, 0.012, sz * 1.02), (sx * 0.98, 0, sz * 0.96)], 0.010, 5, uv=strip('piping')),
                T(x, y, z) @ rot('Y', a),
            ),
            Mat('#c0ab84', 0.95, t='trim'),
        )

    for lay in range(2):
        for i in range(3):
            for x in (-0.38, 0.38):
                sack(
                    x + R.uniform(-0.03, 0.03),
                    0.88 + lay * 0.27,
                    -1.92 + i * 0.50 + lay * 0.10,
                    R.uniform(-0.08, 0.08),
                    0.36,
                    0.135,
                    0.235,
                    JT[int(R.integers(4))],
                )
    sack(0.02, 1.42, -1.60, 0.1, 0.40, 0.13, 0.24, JT[0])
    sack(-0.05, 1.41, -1.08, -0.12, 0.38, 0.125, 0.24, JT[2])
    for x, z, y, c in (
        (-0.40, -0.22, 0.73, '#1d62a8'),
        (0.36, -0.20, 0.73, '#b8301f'),
        (-0.38, 0.24, 0.73, '#b8301f'),
        (0.38, 0.24, 0.73, '#1d62a8'),
        (-0.38, -0.20, 1.04, '#2f7d3a'),
        (0.36, 0.22, 1.04, '#1d62a8'),
        (-0.36, 0.24, 1.04, '#1d62a8'),
    ):
        m = Mat(c, 0.5)
        w, d, h = 0.33, 0.20, 0.29
        for yy in (0.02, 0.10, 0.18, 0.26):
            md.add(
                tube([(x + a * w, y + yy, z + b * d) for a, b in rnd([(-1, -1), (1, -1), (1, 1), (-1, 1)], 0.15, 1)], 0.017, 4, True), m, 20
            )
        for a in (-1, -0.33, 0.33, 1):
            for b_ in (-1, 1):
                md.add(box(x + a * w - 0.014, y, z + b_ * d - 0.008, x + a * w + 0.014, y + h, z + b_ * d + 0.008, 0), m)
        md.add(box(x - w, y, z - d, x + w, y + 0.015, z + d, 0), m)
        for i in range(9):
            q = lathe(
                [(0, -0.055), (0.042, -0.032), (0.055, 0), (0.042, 0.034), (0, 0.055)],
                8,
                T(x - w * 0.72 + (i % 3) * w * 0.72, y + h - 0.02 + R.uniform(-0.01, 0.015), z - d * 0.62 + (i // 3) * d * 0.62),
            )
            md.add(q, Mat('#e08a1a' if c != '#2f7d3a' else '#c8402a', 0.45), 80)
    for z in (-1.75, -1.2):
        md.add(
            tube(
                spline(
                    [
                        (-0.83, 1.02, z),
                        (-0.76, 1.30, z + 0.03),
                        (-0.40, 1.56, z + 0.05),
                        (0, 1.585, z + 0.06),
                        (0.40, 1.56, z + 0.05),
                        (0.76, 1.30, z + 0.02),
                        (0.83, 1.02, z),
                    ],
                    4,
                ),
                0.009,
                6,
                uv=strip('rope', 0.08),
            ),
            Mat('#d9c79a', 0.9, t='trim'),
        )
    return md


def bike():
    md = Model()
    md.hinge = {}
    md.grime = grimer([(0.68, 0.30), (-0.62, 0.30)], -0.98, 0.28, 0.04, 0.34)
    # frame
    for P, r in (
        ([(0, 0.90, 0.44), (0, 0.74, 0.36), (0, 0.52, 0.28), (0, 0.36, 0.22)], 0.021),
        ([(0, 0.93, 0.45), (0, 0.80, 0.10), (0, 0.745, -0.20)], 0.021),
    ):
        md.add(tube(spline(P, 4), r, 10), TRIM)
    for s in (1, -1):
        md.add(tube(spline([(s * 0.03, 0.745, -0.15), (s * 0.11, 0.74, -0.42), (s * 0.115, 0.745, -0.86)], 4), 0.014, 8), TRIM)
        md.add(
            tube(spline([(s * 0.03, 0.36, 0.22), (s * 0.085, 0.30, 0.05), (s * 0.09, 0.33, -0.18), (s * 0.10, 0.72, -0.42)], 4), 0.016, 8),
            TRIM,
        )
        md.add(tube([(s * 0.075, 0.36, -0.14), (s * 0.082, 0.30, -0.62)], 0.017, 8, flat=0.7), TRIM)
    # engine: crankcase, finned barrel, head, carburettor
    md.add(box(-0.105, 0.27, -0.13, 0.105, 0.47, 0.20, 0.045, 3), ALU)
    for s in (1, -1):
        md.add(
            lathe(
                [(0.105, -0.02), (0.108, 0.018), (0.094, 0.034), (0.05, 0.040), (0, 0.041)],
                24,
                T(s * 0.105, 0.365, 0.06) @ AX['x' if s > 0 else '-x'],
            ),
            ALU if s < 0 else Mat('#54585b', 0.4, 0.7, t='cast'),
        )
        [
            md.add(
                lathe(
                    [(0.0055, -0.002), (0.0055, 0.006), (0, 0.007)],
                    6,
                    T(s * (0.105 + 0.034), 0.365 + math.sin(a) * 0.088, 0.06 + math.cos(a) * 0.088) @ AX['x' if s > 0 else '-x'],
                ),
                STEEL.but(t='chrome', g=0),
            )
            for a in [i / 6 * 2 * PI + 0.3 for i in range(6)]
        ]
        md.add(
            lathe(
                [(0.075, -0.02), (0.076, 0.016), (0.062, 0.030), (0, 0.034)], 20, T(s * 0.095, 0.365, -0.07) @ AX['x' if s > 0 else '-x']
            ),
            Mat('#54585b', 0.4, 0.7, t='cast'),
        )
    m = T(0, 0.45, 0.13) @ rot('X', -PI / 2 + 0.30)
    fins = [(0.058, 0)]
    for i in range(8):
        h = 0.012 + i * 0.021
        fins += [(0.060, h), (0.088, h + 0.003), (0.088, h + 0.008), (0.060, h + 0.011)]
    fb = lathe(fins + [(0.058, 0.19)], 20, m)
    md.add(fb, Mat('#4a4c4e', 0.5, 0.6, t='cast'), 30)
    [md.add(lathe([(0.007, 0), (0.007, 0.008), (0, 0.009)], 6, m @ T(a * 0.052, b * 0.052, 0.275)), CHR) for a in (-1, 1) for b in (-1, 1)]
    md.add(xf(box(-0.075, -0.075, 0.185, 0.075, 0.075, 0.245, 0.02, 2), m), ALU)
    md.add(xf(box(-0.055, -0.055, 0.24, 0.055, 0.055, 0.275, 0.02, 2), m), ALU)
    md.add(tube([(0, 0.62, 0.10), (0, 0.64, 0.02), (0, 0.63, -0.05)], 0.026, 10), TRIM)
    md.add(lathe([(0.034, -0.04), (0.038, 0), (0.034, 0.04)], 14, T(0, 0.64, 0.0)), ALU)
    md.add(tube(spline([(0, 0.62, -0.05), (0, 0.60, -0.14), (0, 0.56, -0.22)], 3), 0.036, 10), TRIM)
    # exhaust on the right, chain case on the left
    md.add(
        tube(
            spline([(-0.03, 0.60, 0.23), (-0.075, 0.50, 0.315), (-0.115, 0.33, 0.29), (-0.125, 0.265, 0.12), (-0.135, 0.275, -0.10)], 6),
            0.0185,
            12,
        ),
        CHR,
    )
    md.add(
        tube(
            [(-0.137, 0.275, -0.08), (-0.142, 0.283, -0.16), (-0.150, 0.30, -0.42), (-0.158, 0.33, -0.78), (-0.160, 0.336, -0.86)],
            [0.020, 0.036, 0.043, 0.043, 0.030],
            14,
        ),
        CHR.but(g=0.3),
    )
    md.add(tube([(-0.182, 0.318, -0.22), (-0.196, 0.332, -0.60)], 0.020, 8, flat=0.35, uv=strip('fins', 0.05)), CHR.but(t='trim', g=0.3))
    md.add(tube([(-0.160, 0.336, -0.855), (-0.161, 0.34, -0.90)], 0.015, 10), TRIM)
    A = [(0.108, 0.365, 0.02)]
    C = []
    for i in range(9):
        t = PI / 2 + i / 8 * PI
        C.append((-0.62 + math.cos(t) * 0.085, 0.30 + math.sin(t) * 0.085))
    for i in range(7):
        t = -PI / 2 + i / 6 * PI
        C.append((-0.10 + math.cos(t) * 0.065, 0.365 + math.sin(t) * 0.065))
    bm = new()
    f = bm.faces.new([bm.verts.new((0.108, y, z)) for z, y in C])
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    [setattr(v, 'co', v.co + V((0.030, 0, 0))) for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.008, segments=2, affect='EDGES', clamp_overlap=True)
    md.add(bm, TRIM)
    md.add(
        tube([(0.1385, 0.292, -0.13), (0.1385, 0.262, -0.34), (0.1385, 0.232, -0.58)], 0.0075, 6, flat=0.5, uv=strip('chain')),
        STEEL.but(t='trim', c='#8a8074'),
    )

    # tank, seat, side panels, tail cowl: lofted and subdivided
    def loft(st, mat, sub=2, cut=None):
        rows = []
        for z, yb, yt, wb, wm, wt in st:
            h = yt - yb
            rows.append(
                [
                    (0, yb, z),
                    (wb, yb + 0.004, z),
                    (wm, yb + 0.38 * h, z),
                    (wm * 0.985, yb + 0.66 * h, z),
                    (wt, yb + 0.93 * h, z),
                    (0, yt, z),
                ]
            )
        q = grid(rows, mirror=True)
        bmesh.ops.holes_fill(q, edges=[e for e in q.edges if e.is_boundary], sides=0)
        bmesh.ops.recalc_face_normals(q, faces=q.faces[:])
        q = keepN(subd(q, sub))
        md.add(q, mat, 180, 'N')
        return q.copy() if mat is PAINT else q

    tk = loft(
        [
            (0.40, 0.80, 0.955, 0.03, 0.085, 0.05),
            (0.34, 0.775, 0.985, 0.06, 0.135, 0.085),
            (0.20, 0.755, 1.005, 0.075, 0.158, 0.10),
            (0.05, 0.75, 0.985, 0.07, 0.148, 0.095),
            (-0.07, 0.755, 0.93, 0.06, 0.115, 0.08),
            (-0.12, 0.77, 0.895, 0.04, 0.085, 0.06),
        ],
        PAINT,
    )
    md.add(lathe([(0.034, -0.01), (0.036, 0.010), (0.030, 0.018), (0, 0.020)], 18, T(0, 0.995, 0.18) @ AX['y']), CHR)
    tb = [q for q in md.parts if q[0].is_valid][-2][0]
    for s in (1, -1):
        decal(md, tb, 'bike_tank', 'x', s, (0.10, 0.918), 0.19, 0.071, PAINT, side(s, 0.03))
    for s in (1, -1):
        tpx = probe(tk)[0]
        md.add(
            tube(
                [(s * (tpx(z, y, s) + 0.0005), y, z) for z, y in spline2([(0.36, 0.835), (0.24, 0.865), (0.08, 0.86), (-0.06, 0.835)])],
                0.0035,
                6,
            ),
            Mat('#e8c14a', 0.25, 0.5),
        )
        md.add(
            tube(
                [(s * (tpx(z, y, s) + 0.0005), y, z) for z, y in spline2([(0.34, 0.820), (0.24, 0.848), (0.08, 0.843), (-0.04, 0.822)])],
                0.0022,
                6,
            ),
            Mat('#e8c14a', 0.25, 0.5),
        )
    S_ = loft(
        [
            (-0.04, 0.825, 0.885, 0.05, 0.085, 0.06),
            (-0.12, 0.80, 0.885, 0.075, 0.118, 0.085),
            (-0.30, 0.79, 0.875, 0.085, 0.135, 0.10),
            (-0.48, 0.795, 0.895, 0.085, 0.135, 0.10),
            (-0.66, 0.81, 0.905, 0.075, 0.120, 0.09),
            (-0.76, 0.83, 0.90, 0.05, 0.09, 0.06),
        ],
        VINYLB,
    )
    md.parts[-1] = (S_, VINYLB.but(t='rexine', c='#26262a'), 180, 'N', lambda P, N: np.stack([P[:, 2] / 0.34, P[:, 0] / 0.4 + 0.5], 1), 0)
    md.add(tube([(s * 0.137, 0.835, z) for s, z in ((1, -0.12), (1, -0.30), (1, -0.48), (1, -0.66))], 0.005, 6), CHR)
    md.add(tube([(-0.137, 0.835, z) for z in (-0.12, -0.30, -0.48, -0.66)], 0.005, 6), CHR)
    for s in (1, -1):
        q = grid(
            [
                [(s * x, y, z) for z, y, x in r]
                for r in (
                    [(0.00, 0.74, 0.105), (-0.12, 0.75, 0.112), (-0.26, 0.755, 0.118), (-0.40, 0.75, 0.118)],
                    [(-0.01, 0.66, 0.118), (-0.13, 0.655, 0.134), (-0.27, 0.66, 0.140), (-0.41, 0.68, 0.130)],
                    [(-0.05, 0.56, 0.118), (-0.15, 0.545, 0.132), (-0.27, 0.55, 0.138), (-0.36, 0.60, 0.128)],
                    [(-0.09, 0.50, 0.100), (-0.17, 0.485, 0.110), (-0.26, 0.50, 0.114), (-0.32, 0.54, 0.110)],
                )
            ],
            sub=2,
        )
        q = keepN(q)
        l = q.verts.layers.float_vector['N']
        if q.faces and sum(V(v[l]).x for v in q.verts) * s < 0:
            bmesh.ops.reverse_faces(q, faces=q.faces[:])
            for v in q.verts:
                v[l] = -V(v[l])
        decal(md, q, 'bike_side', 'x', s, (-0.21, 0.655), 0.15, 0.056, PAINT, lambda f: True)
        lining(q, 0.004, TRIM, md)
        md.add(q, PAINT, 180, 'N')
    loft(
        [
            (-0.40, 0.70, 0.80, 0.09, 0.125, 0.10),
            (-0.60, 0.715, 0.825, 0.085, 0.118, 0.09),
            (-0.80, 0.745, 0.835, 0.06, 0.09, 0.065),
            (-0.93, 0.775, 0.83, 0.035, 0.055, 0.04),
        ],
        PAINT,
    )
    md.add(box(-0.055, 0.765, -0.965, 0.055, 0.825, -0.925, 0.014, 3), TAIL)
    md.add(
        tube(
            spline(
                [
                    (0.12, 0.83, -0.55),
                    (0.125, 0.88, -0.72),
                    (0.10, 0.885, -0.86),
                    (-0.10, 0.885, -0.86),
                    (-0.125, 0.88, -0.72),
                    (-0.12, 0.83, -0.55),
                ],
                5,
            ),
            0.011,
            8,
        ),
        CHR,
    )
    # wheels guards
    G = [
        (-0.055, -0.026),
        (-0.050, -0.004),
        (-0.028, 0.008),
        (0, 0.011),
        (0.028, 0.008),
        (0.050, -0.004),
        (0.055, -0.026),
        (0.048, -0.018),
        (0.027, 0),
        (0, 0.003),
        (-0.027, 0),
        (-0.048, -0.018),
    ]
    md.add(
        sweep([(0, 0.30 + math.sin(a) * 0.332, 0.68 + math.cos(a) * 0.332) for a in [0.30 + i / 16 * 2.05 for i in range(17)]], G),
        PAINT,
        60,
    )
    md.add(
        sweep([(0, 0.30 + math.sin(a) * 0.335, -0.62 + math.cos(a) * 0.335) for a in [0.75 + i / 16 * 2.2 for i in range(17)]], G), TRIM, 60
    )
    md.add(box(-0.075, 0.30, -0.985, 0.075, 0.52, -0.972, 0.004, 1), RUB)
    face(md, 'flap_car', T(0, 0.37, -0.9858) @ AX['-z'], 0.12, 0.12, RUB.but(d='decalA', k=2))
    md.cur = 9
    md.add(box(-0.105, 0.565, -0.965, 0.105, 0.675, -0.955, 0.003, 1), TRIM)
    md.cur = 0
    md.add(tube([(0, 0.66, -0.955), (0, 0.76, -0.93)], 0.010, 6), TRIM)
    # fork, headlamp, clocks, bars
    for s in (1, -1):
        md.add(tube([(s * 0.078, 0.30, 0.68), (s * 0.080, 0.62, 0.565)], 0.024, 12), ALU)
        md.add(tube([(s * 0.080, 0.60, 0.572), (s * 0.080, 0.985, 0.432)], 0.0165, 12), CHR)
        md.add(lathe([(0.027, 0), (0.031, 0.03), (0.027, 0.06)], 12, T(s * 0.080, 0.60, 0.572) @ rot('X', -PI / 2 - 0.34 + 0.0)), RUB)
    md.add(xf(box(-0.105, -0.018, -0.03, 0.105, 0.018, 0.03, 0.014, 2), T(0, 0.80, 0.50) @ rot('X', 0.34)), TRIM)
    md.add(xf(box(-0.105, -0.016, -0.03, 0.105, 0.016, 0.03, 0.012, 2), T(0, 0.965, 0.44) @ rot('X', 0.34)), ALU)
    m = T(0, 0.895, 0.565) @ AX['z']
    md.add(lathe([(0, -0.10), (0.055, -0.09), (0.088, -0.04), (0.092, 0.0)], 24, m), PAINT)
    md.add(lathe([(0.092, -0.006), (0.097, 0.008), (0.088, 0.020), (0.083, 0.008)], 26, m), CHR)
    md.add(facing(lathe([(0.084, 0.0), (0.06, -0.03), (0.03, -0.045), (0, -0.047)], 20, m), (0, 0, 1)), BOWL)
    md.add(lathe([(0.028, -0.04), (0.022, -0.01), (0, 0.0)], 12, m), HEAD)
    md.add(keepN(lathe([(0.084, 0.008), (0.06, 0.024), (0.03, 0.031), (0, 0.032)], 22, m)), LENSG, 180, 'N', lensuv(0, 0.895, 0.084))
    for s in (1, -1):
        m = T(s * 0.052, 1.03, 0.475) @ rot('X', -PI / 2 - 0.55 + PI * 0)
        m = T(s * 0.052, 1.03, 0.475) @ rot('X', -PI / 2 + 0.62 * -1)
        md.add(lathe([(0.030, -0.05), (0.046, -0.02), (0.047, 0.012), (0.040, 0.016)], 18, m), TRIM)
        face(md, 'd_bike1' if s < 0 else 'd_bike2', m @ T(0, 0, 0.0118) @ rot('Z', PI), 0.082, 0.082, PIC)
    H = spline(
        [
            (-0.36, 1.005, 0.29),
            (-0.26, 1.035, 0.355),
            (-0.14, 1.04, 0.43),
            (-0.05, 1.0, 0.445),
            (0.05, 1.0, 0.445),
            (0.14, 1.04, 0.43),
            (0.26, 1.035, 0.355),
            (0.36, 1.005, 0.29),
        ],
        4,
    )
    md.add(tube(H, 0.011, 8), CHR)
    for s in (1, -1):
        md.add(tube([(s * 0.25, 1.037, 0.362), (s * 0.37, 1.002, 0.284)], 0.0175, 10, uv=strip('grip')), RUB.but(t='trim'))
        md.add(tube(spline([(s * 0.21, 1.05, 0.405), (s * 0.27, 1.045, 0.40), (s * 0.37, 1.01, 0.335)], 3), 0.0055, 6), ALU)
        md.add(box(s * 0.215 - 0.025, 1.02, 0.365, s * 0.215 + 0.025, 1.062, 0.405, 0.01, 2), TRIM)
        md.cur = 5 if s > 0 else 6
        md.add(tube(spline([(s * 0.20, 1.05, 0.40), (s * 0.24, 1.14, 0.40), (s * 0.31, 1.21, 0.385)], 4), 0.0055, 6), CHR)
        m = T(s * 0.335, 1.245, 0.38) @ rot('Y', PI + s * 0.18)
        md.add(
            lathe([(0, -0.028), (0.035, -0.020), (0.055, -0.004), (0.057, 0.006), (0.052, 0.008)], 20, m @ M.Diagonal((1.15, 0.85, 1, 1))),
            TRIM,
        )
        md.add(lathe([(0.053, 0.005), (0, 0.006)], 20, m @ M.Diagonal((1.15, 0.85, 1, 1))), MIRR)
        md.cur = 0
        for z, y, x in ((0.52, 0.835, 0.17), (-0.86, 0.775, 0.155)):
            md.add(tube([(s * 0.07, y, z), (s * (x - 0.02), y, z)], 0.007, 6), TRIM)
            md.add(lathe([(0.024, -0.024), (0.027, 0), (0.024, 0.012)], 14, T(s * x, y, z) @ (AX['z'] if z > 0 else AX['-z'])), TRIM)
            md.add(
                lathe([(0.024, 0.010), (0.016, 0.024), (0, 0.028)], 12, T(s * x, y, z) @ (AX['z'] if z > 0 else AX['-z'])),
                INDL if s > 0 else INDR,
            )
        # shocks with visible springs
        a, b = V((s * 0.125, 0.31, -0.60)), V((s * 0.125, 0.70, -0.47))
        md.add(tube([a, a.lerp(b, 0.45)], 0.017, 10), CHR)
        md.add(tube([a.lerp(b, 0.4), b], 0.021, 10), TRIM)
        pr = []
        d = (b - a).normalized()
        u = V((1, 0, 0))
        w = d.cross(u)
        for i in range(57):
            t = i / 56
            q = a.lerp(b, 0.16 + t * 0.68)
            an = t * 2 * PI * 7
            pr.append(q + (u * math.cos(an) + w * math.sin(an)) * 0.0265)
        md.add(tube(pr, 0.0042, 5), CHR)
        md.add(tube([(s * 0.04, 0.30, 0.06), (s * 0.20, 0.295, 0.06)], 0.009, 6), TRIM)
        md.add(tube([(s * 0.135, 0.297, 0.06), (s * 0.215, 0.295, 0.06)], 0.0165, 8, uv=strip('grip')), RUB.but(t='trim'))
        md.add(tube([(s * 0.10, 0.40, -0.36), (s * 0.19, 0.405, -0.38)], 0.0145, 8, uv=strip('grip')), RUB.but(t='trim'))
    md.add(
        tube(
            spline([(-0.045, 0.58, 0.315), (-0.23, 0.60, 0.34), (-0.265, 0.44, 0.36), (-0.20, 0.31, 0.33), (-0.05, 0.33, 0.27)], 5),
            0.0115,
            8,
        ),
        CHR,
    )
    md.add(
        tube(spline([(0.045, 0.58, 0.315), (0.23, 0.60, 0.34), (0.265, 0.44, 0.36), (0.20, 0.31, 0.33), (0.05, 0.33, 0.27)], 5), 0.0115, 8),
        CHR,
    )
    md.add(
        tube(
            spline([(0.135, 0.72, -0.42), (0.165, 0.60, -0.44), (0.165, 0.36, -0.62), (0.165, 0.40, -0.84), (0.135, 0.70, -0.86)], 5),
            0.0075,
            8,
        ),
        CHR,
    )
    for i in range(3):
        md.add(tube([(0.166, 0.66 - i * 0.09, -0.45 - i * 0.03), (0.166, 0.67 - i * 0.09, -0.86 + i * 0.012)], 0.005, 6), CHR)
    md.add(tube([(-0.03, 0.985, 0.40), (-0.10, 0.86, 0.50), (-0.05, 0.62, 0.55)], 0.0055, 6), RUB)
    md.add(tube([(0.20, 1.03, 0.39), (0.10, 0.95, 0.52), (0.03, 0.75, 0.40)], 0.0055, 6), RUB)
    md.add(tube([(0.09, 0.27, -0.10), (0.17, 0.05, 0.02)], 0.010, 6), TRIM)
    md.add(tube([(0.05, 0.27, -0.16), (0.12, 0.12, -0.30)], 0.011, 6), TRIM)
    md.add(tube([(-0.05, 0.27, -0.16), (-0.12, 0.12, -0.30)], 0.011, 6), TRIM)
    return md


def wheel(r, w, kind):
    """wheel about the x axis, both faces modelled"""
    md = Model()
    h = w / 2
    m = AX['x']
    TY = Mat('#1c1c1d', 0.86, t='tyreB' if kind in ('bus', 'auto', 'bike', 'cycle') else 'tyreA')
    nu = max(2, round(2 * PI * r / 0.62))
    BD = ALU.but(g=1)

    def tuv(P, k):  # sidewall fills the lower half of the sheet, tread the upper; words read the right way round on both sides
        L = [0]
        [L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1])) for a, b in zip(P, P[1:])]
        ls, lt = L[k], L[-1]

        def f(a, l):
            far = l > lt / 2 + 1e-6
            q = min(l, lt - l)
            v = 0.5 * q / ls if q < ls else 0.5 + 0.5 * min(1, (q - ls) / (lt / 2 - ls))
            return ((a if far else -a) * nu, v)

        return f

    if kind == 'bike':
        P = [(r * 0.80, -h * 0.62), (r * 0.86, -h * 0.95), (r * 0.92, -h), (r * 0.965, -h * 0.78), (r * 0.99, -h * 0.40), (r, 0)]
        P += [(a, -b) for a, b in P[-2::-1]]
        md.add(lathe(P, 44, m, uv=tuv(P, 3)), TY, 50)
        for i in range(36):
            a = i / 36 * 2 * PI
            c = math.cos(a)
            s = math.sin(a)
            for k in (1, -1):
                (
                    md.add(
                        xf(
                            box(-0.004, -0.006, -0.018, 0.004, 0.006, 0.018, 0),
                            rot('X', -a) @ T(k * h * 0.55, 0, r * 0.978) @ rot('Y', k * 0.55) @ rot('X', PI / 2),
                        ),
                        DARK,
                    )
                    if 0
                    else None
                )
        md.add(
            lathe(
                [
                    (r * 0.80, -h * 0.62),
                    (r * 0.84, -h * 0.70),
                    (r * 0.845, -h * 0.52),
                    (r * 0.79, -h * 0.36),
                    (r * 0.785, h * 0.36),
                    (r * 0.845, h * 0.52),
                    (r * 0.84, h * 0.70),
                    (r * 0.80, h * 0.62),
                    (r * 0.775, h * 0.30),
                    (r * 0.775, -h * 0.30),
                    (r * 0.80, -h * 0.62),
                ],
                36,
                m,
            ),
            ALU,
            50,
        )
        for i in range(32):
            a = i / 32 * 2 * PI
            k = 1 if i % 2 else -1
            b = a + (0.32 if (i // 2) % 2 else -0.32)
            md.add(
                tube(
                    [(k * h * 0.62, math.sin(b) * r * 0.24, math.cos(b) * r * 0.24), (0, math.sin(a) * r * 0.785, math.cos(a) * r * 0.785)],
                    0.0024,
                    4,
                ),
                CHR,
            )
        md.add(
            lathe(
                [
                    (0, -h * 1.25),
                    (r * 0.10, -h * 1.2),
                    (r * 0.22, -h * 0.95),
                    (r * 0.26, -h * 0.75),
                    (r * 0.26, h * 0.75),
                    (r * 0.22, h * 0.95),
                    (r * 0.10, h * 1.2),
                    (0, h * 1.25),
                ],
                24,
                m,
            ),
            Mat('#85898c', 0.35, 0.7),
        )
        return md
    if kind == 'cycle':
        P = [(r * 0.908, -h * 0.58), (r * 0.938, -h * 0.95), (r * 0.965, -h), (r * 0.985, -h * 0.74), (r * 0.997, -h * 0.30), (r, 0)]
        P += [(a, -b) for a, b in P[-2::-1]]
        md.add(lathe(P, 40, m, uv=tuv(P, 3)), TY, 50)
        RI = CHR.but(c='#b9bcbd', r=0.24, w=0.6)
        md.add(
            lathe(
                [
                    (r * 0.905, -h * 0.58),
                    (r * 0.934, -h * 0.80),
                    (r * 0.926, -h * 0.52),
                    (r * 0.890, -h * 0.34),
                    (r * 0.884, h * 0.34),
                    (r * 0.926, h * 0.52),
                    (r * 0.934, h * 0.80),
                    (r * 0.905, h * 0.58),
                    (r * 0.872, h * 0.30),
                    (r * 0.872, -h * 0.30),
                    (r * 0.905, -h * 0.58),
                ],
                40,
                m,
            ),
            RI,
            50,
        )
        for i in range(32):
            a = i / 32 * 2 * PI
            k = 1 if i % 2 else -1
            b = a + (0.55 if (i // 2) % 2 else -0.55)
            md.add(
                tube(
                    [(k * 0.027, math.sin(b) * 0.021, math.cos(b) * 0.021), (0, math.sin(a) * r * 0.882, math.cos(a) * r * 0.882)],
                    0.0016,
                    3,
                ),
                CHR.but(c='#c6c9ca'),
            )
        md.add(
            lathe(
                [
                    (0, -0.050),
                    (0.008, -0.050),
                    (0.010, -0.036),
                    (0.022, -0.031),
                    (0.022, -0.025),
                    (0.013, -0.020),
                    (0.013, 0.020),
                    (0.022, 0.025),
                    (0.022, 0.031),
                    (0.010, 0.036),
                    (0.008, 0.050),
                    (0, 0.050),
                ],
                16,
                m,
            ),
            STEEL,
        )
        return md
    if kind == 'cart':  # twelve turned spokes in a wooden felloe, an iron hoop with a strip of old tyre round it
        WD = Mat('#7a5230', 0.7, t='planks', w=0.6)
        IR = STEEL.but(t='rust', c='#5a4a3c')
        md.add(lathe([(r * 0.945, -h), (r, -h * 0.92), (r, h * 0.92), (r * 0.945, h), (r * 0.945, -h)], 40, m), RUB, 40)
        md.add(
            lathe(
                [(r * 0.930, -h * 1.02), (r * 0.950, -h * 1.02), (r * 0.950, h * 1.02), (r * 0.930, h * 1.02), (r * 0.930, -h * 1.02)],
                40,
                m,
            ),
            IR,
            40,
        )
        md.add(
            lathe(
                [(r * 0.80, -h * 0.95), (r * 0.932, -h * 0.95), (r * 0.932, h * 0.95), (r * 0.80, h * 0.95), (r * 0.80, -h * 0.95)], 40, m
            ),
            WD,
            40,
        )
        for i in range(12):
            a = i / 12 * 2 * PI
            md.add(
                xf(
                    tube(
                        [(0, 0, r * 0.16), (0, 0, r * 0.36), (0, 0, r * 0.62), (0, 0, r * 0.83)],
                        [h * 0.62, h * 0.52, h * 0.60, h * 0.50],
                        8,
                    ),
                    rot('X', a),
                ),
                WD,
            )
        md.add(
            lathe(
                [
                    (0, -h * 2.4),
                    (r * 0.07, -h * 2.35),
                    (r * 0.085, -h * 1.9),
                    (r * 0.16, -h * 1.1),
                    (r * 0.185, 0),
                    (r * 0.16, h * 1.1),
                    (r * 0.085, h * 1.9),
                    (r * 0.07, h * 2.35),
                    (0, h * 2.4),
                ],
                20,
                m,
            ),
            WD,
        )
        [
            md.add(
                lathe(
                    [
                        (r * 0.125, -0.006 + s * h * 1.5),
                        (r * 0.135, -0.006 + s * h * 1.5),
                        (r * 0.135, 0.006 + s * h * 1.5),
                        (r * 0.125, 0.006 + s * h * 1.5),
                    ],
                    20,
                    m,
                ),
                IR,
            )
            for s in (1, -1)
        ]
        return md
    ri = {'chrome': 0.64, 'alloy': 0.66, 'steel': 0.62, 'auto': 0.55, 'bus': 0.58, 'lux': 0.735}[kind] * r
    g = 0.010 if r < 0.4 else 0.016
    P = [
        (ri, -h * 0.80),
        (ri + 0.012, -h * 0.96),
        (ri + (r - ri) * 0.45, -h * 1.03),
        (ri + (r - ri) * 0.78, -h * 0.97),
        (r * 0.975, -h * 0.80),
    ]
    T0 = [(-0.72), (-0.70), (-0.36), (-0.34), (-0.02)]
    tr = [
        (r * 0.993, -h * 0.74),
        (r - g * 0, -h * 0.42),
        (r - g, -h * 0.40),
        (r - g, -h * 0.33),
        (r, -h * 0.31),
        (r, -h * 0.05),
        (r - g, -h * 0.03),
        (r - g, h * 0.03),
        (r, h * 0.05),
        (r, h * 0.31),
        (r - g, h * 0.33),
        (r - g, h * 0.40),
        (r, h * 0.42),
        (r * 0.993, h * 0.74),
    ]
    k_ = len(P)
    P = P + tr + [(a, -b) for a, b in P[::-1]]
    md.add(lathe(P, 48, m, uv=tuv(P, k_)), TY, 32)
    n = 0
    for i in range(n):  # shoulder lugs
        a = i / n * 2 * PI
        for k in (1, -1):
            md.add(
                xf(
                    box(-w * 0.10, -0.0035, -g * 0.9, w * 0.10, 0.0035, 0.0012, 0),
                    rot('X', a + (k * 0.04)) @ T(k * h * 0.60, 0, r * 0.9985),
                ),
                DARK,
            )
    rim_ = lambda s, Q, mt, sg=30, sm=40: md.add(lathe([(a, b * s) for a, b in Q], sg, m), mt, sm)
    for s in (1, -1):
        if kind == 'alloy':
            rim_(
                s, [(ri * 1.01, h * 0.80), (ri * 1.03, h * 0.93), (ri * 0.985, h * 0.95), (ri * 0.95, h * 0.70), (ri * 0.93, h * 0.05)], ALU
            )
            rim_(
                s,
                [(ri * 0.93, h * 0.05), (ri * 0.62, h * 0.10), (ri * 0.60, h * 0.22), (ri * 0.20, h * 0.22), (0, h * 0.22)],
                STEEL.but(t='rust', c='#6a5a4c', r=0.5),
            )  # brake disc behind the spokes
            for i in range(5):
                a = i / 5 * 2 * PI
                q = new()
                W0, W1 = ri * 0.17, ri * 0.125
                Q = []
                for t, ww, d in ((0.12, W0 * 1.25, 0.80), (0.40, W0, 0.86), (0.70, W1, 0.80), (0.97, W1 * 1.35, 0.62)):
                    Q.append(
                        [
                            (s * h * (d - 0.16), -ww, ri * t),
                            (s * h * (d - 0.02), -ww * 0.82, ri * t),
                            (s * h * d, 0, ri * t),
                            (s * h * (d - 0.02), ww * 0.82, ri * t),
                            (s * h * (d - 0.16), ww, ri * t),
                        ]
                    )
                md.add(xf(grid(Q), rot('X', a)), ALU, 50)
                b = md.parts[-1][0]
                if sum(f.normal.x for f in b.faces) * s < 0:
                    bmesh.ops.reverse_faces(b, faces=b.faces[:])
                md.add(
                    lathe(
                        [(0.011, h * 0.80 * s), (0.011, h * 0.90 * s), (0, h * 0.91 * s)], 6, rot('X', a + PI / 5) @ T(0, 0, ri * 0.24) @ m
                    ),
                    STEEL,
                )
            md.cur = 11
            rim_(s, [(ri * 0.21, h * 0.70), (ri * 0.20, h * 0.90), (ri * 0.13, h * 0.97), (0, h * 0.98)], ALU, 22)
            md.cur = 0
            rim_(s, [(ri * 0.17, h * 0.66), (0, h * 0.67)], DARK, 12)
        elif kind == 'lux':  # ten slim twin spokes, polished faces, dark in between
            DK = Mat('#2b2e32', 0.35, 0.6, t='cast')
            PO = ALU.but(c='#d3d7db', r=0.18, m=0.95, t='chrome')
            rim_(
                s,
                [(ri * 1.005, h * 0.82), (ri * 1.022, h * 0.95), (ri * 0.985, h * 0.965), (ri * 0.955, h * 0.80), (ri * 0.940, h * 0.05)],
                PO,
                40,
            )
            rim_(
                s,
                [(ri * 0.94, h * 0.05), (ri * 0.66, h * 0.10), (ri * 0.64, h * 0.24), (ri * 0.20, h * 0.24), (0, h * 0.24)],
                STEEL.but(t='rust', c='#6f665c', r=0.45),
            )
            for i in range(20):
                a = i / 20 * 2 * PI + (0.055 if i % 2 else -0.055)
                Q = []
                for t, ww, d in ((0.16, 0.030, 0.86), (0.45, 0.024, 0.90), (0.75, 0.022, 0.86), (0.965, 0.030, 0.70)):
                    ww *= ri * 1.25
                    Q.append(
                        [
                            (s * h * (d - 0.30), -ww, ri * t),
                            (s * h * d, -ww * 0.72, ri * t),
                            (s * h * d, ww * 0.72, ri * t),
                            (s * h * (d - 0.30), ww, ri * t),
                        ]
                    )
                g = xf(grid(Q), rot('X', a))
                if sum(f.normal.x * f.calc_area() for f in g.faces) * s < 0:
                    bmesh.ops.reverse_faces(g, faces=g.faces[:])
                md.add(g, [PO, DK], 25)
                for f in g.faces:
                    f.material_index = 0 if abs(f.normal.x) > 0.55 else 1
            rim_(s, [(ri * 0.235, h * 0.70), (ri * 0.225, h * 0.90), (ri * 0.16, h * 0.94)], DK, 24)
            md.cur = 11
            rim_(s, [(ri * 0.150, h * 0.80), (ri * 0.145, h * 0.985), (ri * 0.10, h * 1.01), (0, h * 1.015)], PO, 22)
            md.cur = 0
            for i in range(5):
                md.add(
                    lathe(
                        [(0.0095, h * 0.84 * s), (0.0095, h * 0.945 * s), (0, h * 0.955 * s)],
                        6,
                        rot('X', (i + 0.5) / 5 * 2 * PI) @ T(0, 0, ri * 0.19) @ m,
                    ),
                    STEEL,
                )
        elif kind == 'bus':
            RDM = Mat('#8a2320', 0.4, 0.1)
            rim_(
                s,
                [
                    (ri * 1.0, h * 0.80),
                    (ri * 1.03, h * 0.92),
                    (ri * 0.97, h * 0.95),
                    (ri * 0.90, h * 0.62),
                    (ri * 0.80, h * 0.50),
                    (ri * 0.60, h * 0.42),
                    (ri * 0.46, h * 0.56),
                ],
                RDM,
            )
            rim_(
                s,
                [
                    (ri * 0.46, h * 0.56),
                    (ri * 0.44, h * 0.95),
                    (ri * 0.34, h * 1.02),
                    (ri * 0.32, h * 1.18),
                    (ri * 0.22, h * 1.24),
                    (0, h * 1.25),
                ],
                STEEL,
                24,
            )
            for i in range(10):
                md.add(
                    lathe(
                        [(0.020, h * 0.45 * s), (0.020, h * 0.66 * s), (0.012, h * 0.74 * s), (0, h * 0.75 * s)],
                        6,
                        rot('X', i / 10 * 2 * PI) @ T(0, 0, ri * 0.60) @ m,
                    ),
                    STEEL,
                )
            for i in range(6):
                md.add(
                    lathe([(ri * 0.085, h * 0.515 * s), (0, h * 0.52 * s)], 14, rot('X', (i + 0.5) / 6 * 2 * PI) @ T(0, 0, ri * 0.76) @ m),
                    DARK,
                )
        else:
            ST = Mat('#7c8083', 0.42, 0.6) if kind != 'chrome' else Mat('#cfd3d6', 0.2, 0.9)
            rim_(
                s,
                [
                    (ri * 1.0, h * 0.80),
                    (ri * 1.03, h * 0.94),
                    (ri * 0.97, h * 0.96),
                    (ri * 0.90, h * 0.66),
                    (ri * 0.80, h * 0.58),
                    (ri * 0.62, h * 0.66),
                    (ri * 0.48, h * 0.80),
                    (ri * 0.36, h * 0.72),
                    (ri * 0.30, h * 0.70),
                ],
                ST,
            )
            for i in range(8 if kind != 'auto' else 5):
                md.add(
                    lathe(
                        [(ri * 0.075, h * 0.632 * s), (0, h * 0.634 * s)],
                        12,
                        rot('X', (i + 0.5) / (8 if kind != 'auto' else 5) * 2 * PI) @ T(0, 0, ri * 0.71) @ m,
                    ),
                    DARK,
                )
            if kind == 'chrome':
                rim_(
                    s,
                    [(ri * 0.52, h * 0.70), (ri * 0.30, h * 0.74), (ri * 0.28, h * 0.95), (0, h * 0.97)],
                    STEEL.but(t='rust', c='#5a5048'),
                    18,
                )
                [
                    md.add(
                        lathe(
                            [(0.010, h * 0.70 * s), (0.010, h * 0.90 * s), (0, h * 0.92 * s)],
                            6,
                            rot('X', i / 4 * 2 * PI) @ T(0, 0, ri * 0.42) @ m,
                        ),
                        STEEL,
                    )
                    for i in range(4)
                ]
                md.cur = 11
                rim_(
                    s,
                    [
                        (ri * 0.56, h * 0.72),
                        (ri * 0.54, h * 0.98),
                        (ri * 0.44, h * 1.16),
                        (ri * 0.24, h * 1.26),
                        (ri * 0.10, h * 1.29),
                        (0, h * 1.30),
                    ],
                    CHR,
                    28,
                    60,
                )
                md.cur = 0
            else:
                rim_(s, [(ri * 0.30, h * 0.70), (ri * 0.28, h * 1.05), (ri * 0.18, h * 1.15), (0, h * 1.17)], Mat('#3a3d40', 0.45, 0.6), 20)
                for i in range(5):
                    md.add(
                        lathe(
                            [(0.011, h * 0.70 * s), (0.011, h * 0.88 * s), (0, h * 0.90 * s)],
                            6,
                            rot('X', i / 5 * 2 * PI) @ T(0, 0, ri * 0.42) @ m,
                        ),
                        STEEL,
                    )
    return md
