"""third group: single-decker city bus, mini goods carrier with water jars or cartons, police kit for the motorcycle, an open load for the lorry. Invented designs and names only"""

from fleet2 import *

YLP = Mat('#e8b21c', 0.20, 0, 0.8)
BAR = Mat('#a9aeb0', 0.35, 0.7)


def bus1():
    """the single-decker of the city service. Floor, doors, seats, poles and driver's place are those of the double-decker's lower deck, so whoever can ride one can ride the other"""
    md = Model()
    LL = 4.75
    W = 1.24
    Y = [
        (0.40, 1.20, 0.03, DARK),
        (0.46, 1.235, 0, RED),
        (1.270, 1.24, 0, YLP),
        (1.320, 1.24, 0, RED),
        (1.385, 1.24, 0, CREAM),
        (2.300, 1.24, 0, RED),
        (2.610, 1.235, 0.01, RED),
        (2.740, 1.20, 0.05, CREAM),
        (2.875, 1.09, 0.17, CREAM),
        (2.950, 0.82, 0.48, CREAM),
        (2.975, 0.40, 1.2, CREAM),
    ]
    rows = [[(x, y, z) for x, z in rrect(w, LL - i, -LL + i, min(0.24, w * 0.6))] for y, w, i, _ in Y]
    bm = grid(rows, close=True)
    capbm(bm, lambda h: h > 2.96)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    md.lin = keepN(bm.copy())
    [dens(bm, 0.52, 2) for _ in range(2)]
    dens(bm, 0.50, 1)
    dens(bm, 0.52, 0)
    B = keepN(bm)
    px, pz = probe(B)
    md.hinge = {}
    md.grime = grimer([(2.75, 0.5), (-2.75, 0.5)], -4.75, 0.42, 0.10, 0.75)
    S = lambda s: side(s, 1.0)
    zs = [3.42 - i * 0.985 for i in range(9)]
    y0, y1 = 1.47, 2.21
    for s in (1, -1):
        for a, b in ([(4.42, 3.52)] if s < 0 else []) + [(zs[i] - 0.045, zs[i + 1] + 0.045) for i in range(8)]:
            b = max(b, -4.42)
            if s > 0 and b < -3.3:
                continue
            window(md, B, [(a, y0), (a, y1), (b, y1), (b, y0)], 'x', S(s), TRIM, 0.020, 0.012, 'g_win', r=0.045)
            for y in (y0 + 0.15, y0 + 0.29):
                md.add(
                    tube([(s * (W - 0.034), y, a - 0.01), (s * (W - 0.034), y, b + 0.01)], 0.0075, 5), BAR
                )  # two bars against elbows and heads
            md.add(tube([(s * (W - 0.012), y0 + 0.47, a - 0.02), (s * (W - 0.012), y0 + 0.47, b + 0.02)], 0.010, 6), BAR)
    for a, b in ((-1.07, -0.028), (0.028, 1.07)):
        window(md, B, [(a, 1.365), (b, 1.365), (b, 2.285), (a, 2.285)], 'z', front(4), TRIM, 0.028, 0.012, 'g_bus', r=0.10)
        wiper(md, None, a + 0.14, 1.405, 1.87, lambda y, x=(a + b) / 2: pz(x, y, 1))
    window(md, B, [(-0.86, 1.50), (0.86, 1.50), (0.86, 2.17), (-0.86, 2.17)], 'z', rear(-4), TRIM, 0.026, 0.012, 'g_rear', r=0.08)
    # open door behind, folding door in front
    D = [(-3.42, 0.52), (-3.42, 2.20), (-4.36, 2.20), (-4.36, 0.52)]
    take(B, carve(B, rnd(D, 0.07), 'x', S(1)))
    take(md.lin, carve(md.lin, rnd(D, 0.07), 'x', S(1)))
    md.add(tube([(W + 0.002, y, z) for z, y in rnd(D, 0.07)], 0.018, 8, True), BAR)
    F = [(4.38, 0.52), (4.38, 2.20), (3.56, 2.20), (3.56, 0.52)]
    gapline(md, B, F, 'x', S(1), 0.012, 0.012)
    for a, b in ((4.33, 4.00), (3.94, 3.61)):
        window(md, B, [(a, 0.66), (a, 2.13), (b, 2.13), (b, 0.66)], 'x', S(1), TRIM, 0.022, 0.010, 'g_win', r=0.05)
    for z in (-3.62, -4.14):
        md.add(tube([(W - 0.10, 0.62, z), (W - 0.10, 2.28, z)], 0.017, 8), POLEY)
    # skirt panels, rub rails, gutter, side lamps
    for s in (1, -1):
        for z in (3.30, 2.0, 0.9, -0.3, -1.5, -2.0, -3.38):
            md.add(
                box(
                    s * W - 0.001 if s > 0 else s * W - 0.004,
                    0.48,
                    z - 0.004,
                    s * W + 0.004 if s > 0 else s * W + 0.001,
                    1.26,
                    z + 0.004,
                    0,
                ),
                GAP,
            )
        for y, r, mt in ((1.397, 0.012, BAR), (2.310, 0.011, BAR), (2.655, 0.016, BAR), (0.955, 0.014, TRIM)):
            md.add(
                tube(
                    [
                        (s * (W + (0.002 if y < 2.5 else -0.006)), y, 3.50 if y < 2 and s > 0 else LL - 0.25),
                        (s * (W + (0.002 if y < 2.5 else -0.006)), y, -3.36 if y < 2 and s > 0 else -LL + 0.25),
                    ],
                    r,
                    6,
                ),
                mt,
            )
        for z in (3.9, 1.2, -1.6, -4.2):
            md.add(
                lathe(
                    [(0.034, 0), (0.034, 0.012), (0.022, 0.02), (0, 0.021)], 12, T(s * (W - 0.004), 2.56, z) @ AX['x' if s > 0 else '-x']
                ),
                SIGNL if s > 0 else Mat('#ffb21e', 0.3, 0, 0, 3),
            )
        md.add(box(s * (W - 0.004) - 0.008, 0.99, 3.05, s * (W - 0.004) + 0.008, 1.17, 3.25, 0.006, 1), RED)
    # face: a black band with twin round lamps, bright slats between them, board above the glass
    zf = LL
    BL = Mat('#121315', 0.30, 0, t='plastic')
    md.add(box(-1.09, 0.665, zf - 0.03, 1.09, 1.165, zf + 0.018, 0.045, 3), BL)
    md.add(
        tube(
            [(x, y, zf + 0.020) for x, y in rnd([(-1.085, 0.670), (1.085, 0.670), (1.085, 1.160), (-1.085, 1.160)], 0.06)], 0.0095, 8, True
        ),
        CHR,
    )
    for i in range(5):
        y = 0.745 + i * 0.076
        md.add(box(-0.44, y, zf + 0.012, 0.44, y + 0.030, zf + 0.034, 0.008, 1), ALU)
    md.add(lathe([(0.105, 0.012), (0.108, 0.036), (0.090, 0.046), (0, 0.050)], 28, T(0, 0.915, zf) @ AX['z']), CHR)
    md.add(lathe([(0.078, 0.0485), (0, 0.0510)], 24, T(0, 0.915, zf) @ AX['z']), RED.but(p=0))
    for s in (1, -1):
        for x, r in ((0.92, 0.105), (0.655, 0.085)):
            m = T(s * x, 0.925, zf + 0.010) @ AX['z']
            md.add(lathe([(r * 1.16, -0.02), (r * 1.16, 0.018), (r * 1.05, 0.032), (r * 0.98, 0.020), (r * 0.96, -0.004)], 26, m), CHR)
            md.add(facing(lathe([(r * 0.97, 0.010), (r * 0.80, -0.004), (r * 0.45, -0.014), (0, -0.016)], 20, m), (0, 0, 1)), BOWL)
            md.add(lathe([(r * 0.32, -0.010), (r * 0.28, 0.012), (0, 0.020)], 12, m), HEAD)
            md.add(
                keepN(lathe([(r * 0.98, 0.020), (r * 0.7, 0.040), (r * 0.35, 0.050), (0, 0.052)], 22, m)),
                LENSG,
                180,
                'N',
                lensuv(s * x, 0.925, r),
            )
        md.add(xf(box(-0.125, -0.028, -0.01, 0.125, 0.028, 0.014, 0.010, 2), T(s * 0.79, 0.735, zf + 0.016)), INDL if s > 0 else INDR)
        md.add(lathe([(0.045, 0), (0.045, 0.02), (0, 0.03)], 14, T(s * 1.02, 2.52, zf - 0.016) @ AX['z']), Mat('#fff2d8', 0.2, 0, 0, 1))
        md.cur = 5 if s > 0 else 6
        A = spline(
            [
                (s * (W - 0.02), 2.20, LL - 0.12),
                (s * (W + 0.14), 2.26, LL + 0.10),
                (s * (W + 0.22), 2.16, LL + 0.16),
                (s * (W + 0.22), 1.72, LL + 0.16),
            ],
            5,
        )
        md.add(tube(A, 0.014, 8), TRIM)
        md.add(box(s * (W + 0.22) - 0.10, 1.52, LL + 0.11, s * (W + 0.22) + 0.10, 1.98, LL + 0.17, 0.03, 2), TRIM)
        md.add(box(s * (W + 0.22) - 0.085, 1.54, LL + 0.106, s * (W + 0.22) + 0.085, 1.96, LL + 0.1085, 0), MIRR)
        md.cur = 0
    md.cur = 1
    md.hinge[1] = [0.98, 0.53, round(zf + 0.03, 3)]
    md.add(dens(box(-1.16, 0.42, zf - 0.02, 1.16, 0.615, zf + 0.085, 0.04, 3), 0.25, 0), Mat('#23262a', 0.4, 0.5, t='steel', w=0.7))
    md.cur = 2
    md.hinge[2] = [0.95, 0.50, round(-LL - 0.03, 3)]
    md.add(dens(box(-1.10, 0.42, -LL - 0.075, 1.10, 0.57, -LL + 0.02, 0.03, 3), 0.25, 0), Mat('#23262a', 0.4, 0.5, t='steel', w=0.7))
    md.cur = 0
    md.add(box(-0.82, 2.345, zf - 0.03, 0.82, 2.690, zf + 0.042, 0.03, 2), TRIM)
    md.add(box(-0.62, 2.345, -LL - 0.042, 0.62, 2.650, -LL + 0.02, 0.03, 2), TRIM)
    md.cur = 8
    md.add(box(-0.30, 0.44, zf + 0.080, 0.30, 0.60, zf + 0.086, 0.0), TRIM)
    md.cur = 0
    # tail
    for s in (1, -1):
        for y, mt, r in ((1.00, TAIL, 0.066), (0.85, INDL if s > 0 else INDR, 0.055), (0.72, REV, 0.045)):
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
    for s in (1, -1):
        decal(md, B, 'bus_ad2', 'x', s, (0, 0.870), 2.35, 0.56, RED, S(s))
        decal(md, B, 'bus_fleet', 'x', s, (3.0 if s > 0 else 2.95, 1.195), 0.42, 0.10, RED, S(s))
    decal(md, B, 'bus_entry', 'x', 1, (-3.12, 1.195), 0.34, 0.085, RED, S(1))
    decal(md, B, 'bus_emerg', 'x', -1, (-3.70, 1.195), 0.44, 0.11, RED, S(-1))
    decal(md, B, 'bus_dist', 'z', -1, (-0.86, 0.60), 0.36, 0.09, RED, rear(-4))
    decal(md, B, 'stick2', 'z', -1, (0.86, 1.12), 0.18, 0.18, RED, rear(-4))
    decal(md, B, 'bus_fleet', 'z', 1, (-0.86, 1.215), 0.36, 0.090, RED, front(4))
    C = [(Y[i][0], Y[i + 1][0], Y[i][3]) for i in range(len(Y) - 1)]
    md.lin is None or bmesh.ops.delete(md.lin, geom=[f for f in md.lin.faces if max(v.co.y for v in f.verts) < 0.60], context='FACES')
    lining(md.lin, 0.03, Mat('#d8d0ba', 0.6, t='steel', g=0), md)
    for m in (RED, CREAM, DARK, YLP):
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
    # roof: two ventilators
    for z in (1.9, -1.4):
        md.add(box(-0.36, 2.955, z - 0.32, 0.36, 3.030, z + 0.32, 0.030, 3), CREAM)
        [md.add(box(-0.30, 2.980, z + k * 0.322 - 0.002, 0.30, 3.005, z + k * 0.322 + 0.002, 0), GAP) for k in (1, -1)]
    # inside, as on the lower deck of the double-decker, but with room for tall people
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
    md.add(box(-0.30, 0.62, -4.2, 0.30, 0.624, 4.0, 0), CARPET.but(c='#3a3632'))
    md.add(box(-W + 0.07, 2.690, -LL + 0.14, W - 0.07, 2.708, LL - 0.14, 0), CREAM.but(t='panel', p=0, g=0))
    for x in (-0.55, 0.55):
        for i in range(7):
            md.add(box(x - 0.045, 2.668, -3.9 + i * 1.2, x + 0.045, 2.692, -3.9 + i * 1.2 + 0.62, 0.004, 1), LIT)
    y = 0.62
    for i in range(8):
        z = 2.75 - i * 0.90
        for x in (-0.80, 0.80):
            if x > 0 and z < -3.0:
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
        for z in (2.9, 1.55, 0.2, -1.15, -2.5):
            md.add(tube([(x, y, z), (x, 2.69, z)], 0.015, 6), POLEY)
        md.add(tube([(x, y + 1.55, 3.2), (x, y + 1.55, -4.3)], 0.013, 6), CHR)
        [md.add(tube([(x, y + 1.55, z), (x, 2.69, z)], 0.009, 5), CHR) for z in (3.1, -3.4, -4.2)]
        for i in range(11):  # straps for the standing
            z = 2.60 - i * 0.60
            md.add(tube([(x, y + 1.548, z), (x, y + 1.42, z)], 0.0065, 5), TRIM)
            md.add(
                tube(
                    [
                        (x, y + 1.42 + dy, z + dz)
                        for dz, dy in ((0, 0.004), (0.045, -0.075), (0.030, -0.092), (-0.030, -0.092), (-0.045, -0.075))
                    ],
                    0.0065,
                    5,
                    True,
                ),
                POLEY,
            )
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
    md.add(box(-1.0, 0.42, -4.5, 1.0, 0.56, 4.4, 0), DARK)
    md.S = [
        [0, 2.518, LL + 0.0445, 1, 0.62, 0.148],
        [0, 2.498, -LL - 0.0445, -1, 0.54, 0.128],
        [0, 0.52, LL + 0.0885, 1, 0.270, 0.064],
        [0, 0.62, -LL - 0.0925, -1, 0.25, 0.075],
    ]
    md.head = [0.92, 0.925, LL + 0.07]
    md.tail = [1.02, 1.00, -LL - 0.05]
    md.drv = [-0.62, 1.04, 3.60]
    md.wheelS = [-0.62, 1.48, 4.12, 0.24, 0.62]
    return md


def mini():
    """the smallest lorry there is: two seats, a flat nose, a steel tray, everywhere at once"""
    md = Model()
    md.hinge = {}
    WZ, RZ, R0 = 1.22, -1.08, 0.27
    md.grime = grimer([(WZ, R0), (RZ, R0)], -1.88, 0.36, 0.05, 0.46)
    BD = PAINT.but(r=0.36, w=0.55)
    GR = Mat('#3c4044', 0.45, 0.6, t='steel', g=0.5)
    L = [
        (0.30, 1.70, 0.34, 0.55),
        (0.40, 1.815, 0.32, 0.690),
        (0.62, 1.855, 0.315, 0.735),
        (0.86, 1.835, 0.315, 0.742),
        (0.96, 1.79, 0.315, 0.740),
        (1.04, 1.71, 0.315, 0.735),
        (1.50, 1.40, 0.315, 0.680),
        (1.66, 1.27, 0.33, 0.635),
    ]
    rows = [sring(*l, N=36, nf=4.8, nr=12) for l in L]
    y, zf, zr, w = L[-1]
    for k, h in ((0.93, 0.45), (0.72, 0.82), (0.36, 0.98)):
        rows.append(
            [(x * k, y + 0.075 * h, (zf + zr) / 2 + (z - (zf + zr) / 2) * k) for x, _, z in sring(y, zf, zr, w, N=36, nf=4.8, nr=12)]
        )
    B = grid(rows, close=True)
    capbm(B, lambda h: h > 1.70)
    bmesh.ops.recalc_face_normals(B, faces=B.faces[:])
    B = keepN(dens(subd(B, 1), 0.085, 2))
    px, pz = probe(B)
    S = lambda s: side(s, 0.4)
    window(md, B, [(-0.60, 1.060), (0.60, 1.060), (0.545, 1.555), (-0.545, 1.555)], 'z', front(1.0), TRIM, 0.020, glass='g_car')
    window(md, B, [(-0.42, 1.14), (0.42, 1.14), (0.40, 1.53), (-0.40, 1.53)], 'z', rear(0.45), TRIM, 0.016, glass='g_rear')
    for s in (1, -1):
        window(md, B, [(1.43, 1.050), (1.14, 1.550), (0.50, 1.550), (0.50, 1.050)], 'x', S(s), TRIM, 0.017)
        G = [(1.54, 0.635), (1.54, 0.985), (0.46, 0.985), (0.46, 0.635)]
        gapline(md, B, G, 'x', S(s))
        q = take(B, carve(B, inset(G, 0.0055), 'x', S(s)))
        md.cur = 12 if s > 0 else 13
        md.hinge[md.cur] = [round(s * px(1.45, 0.8, s), 3), 0.75, 1.53]
        lining(q, 0.011, DARK, md)
        decal(md, q, 'mini_side', 'x', s, (1.00, 0.815), 0.46, 0.115, PAINT, S(s))
        md.add(q, PAINT, 180, 'N')
        handle(md, px, 0.58, 0.905, s, TRIM)
        md.cur = 0
        take(B, carve(B, circle(WZ, R0 + 0.01, 0.328, 24), 'x', S(s)))
        md.add(
            tube(
                [
                    (
                        s * (px(WZ + math.cos(a) * 0.328, max(R0 + 0.01 + math.sin(a) * 0.328, 0.40), s) + 0.003),
                        max(R0 + 0.01 + math.sin(a) * 0.328, 0.36),
                        WZ + math.cos(a) * 0.328,
                    )
                    for a in [i / 16 * PI for i in range(17)]
                ],
                0.012,
                8,
            ),
            TRIM,
        )
        glasslamp(
            md,
            B,
            [(s * a, b) for a, b in ((0.395, 0.655), (0.640, 0.675), (0.650, 0.800), (0.410, 0.792))],
            front(1.2),
            pz,
            1,
            0.045,
            ((s * 0.530, 0.728, 0.044),),
            TRIM,
            0.022,
        )
        q = [(s * a, b) for a, b in ((0.41, 0.600), (0.630, 0.612), (0.635, 0.648), (0.41, 0.640))]
        g = take(B, carve(B, rnd(q, 0.010), 'z', front(1.2)))
        push(g, 0.001)
        md.add(g, INDL if s > 0 else INDR, 180, 'N')
        md.cur = 5 if s > 0 else 6
        md.add(tube(spline([(s * 0.725, 1.050, 1.52), (s * 0.835, 1.110, 1.60), (s * 0.865, 1.220, 1.60)], 4), 0.008, 6), TRIM)
        md.add(box(s * 0.865 - 0.050, 1.165, 1.572, s * 0.865 + 0.050, 1.355, 1.612, 0.015, 2), TRIM)
        md.add(box(s * 0.865 - 0.042, 1.177, 1.568, s * 0.865 + 0.042, 1.343, 1.5705, 0), MIRR)
        md.cur = 0
    wheelwell(md, WZ, R0, 0.42, 0.72)
    G = rnd([(-0.345, 0.665), (0.345, 0.665), (0.360, 0.785), (-0.360, 0.785)], 0.03)
    zg = pz(0, 0.72, 1)
    take(B, carve(B, G, 'z', front(1.2)))
    md.add(box(-0.38, 0.64, zg - 0.08, 0.38, 0.81, zg - 0.06, 0), ALU.but(c='#3a3d40', t='mesh'))
    md.add(tube([(a, b, pz(a, b, 1) + 0.003) for a, b in G], 0.009, 8, True), TRIM)
    for i in range(2):
        y = 0.700 + i * 0.048
        md.add(tube([(x, y, pz(x, y, 1) - 0.006) for x in [-0.34 + 0.068 * k for k in range(11)]], 0.0085, 8), CHR if i else TRIM)
    G = rnd([(-0.44, 0.455), (0.44, 0.455), (0.42, 0.545), (-0.42, 0.545)], 0.02)
    zg = pz(0, 0.50, 1)
    take(B, carve(B, G, 'z', front(1.2)))
    md.add(box(-0.46, 0.44, zg - 0.07, 0.46, 0.56, zg - 0.05, 0), ALU.but(c='#33363a', t='mesh'))
    md.add(tube([(a, b, pz(a, b, 1) + 0.002) for a, b in G], 0.007, 6, True), TRIM)
    decal(md, B, 'mini_name', 'z', 1, (0, 0.915), 0.46, 0.115, PAINT, front(1.2))
    lining(B, 0.013, VINYLB, md, 12)
    md.add(B, PAINT, 180, 'N')
    b = Model()
    b.cur = 1
    md.hinge[1] = [0.62, 0.40, 1.86]
    bumper(
        b,
        [(0.725, 1.60), (0.700, 1.79), (0.46, 1.870), (0, 1.892), (-0.46, 1.870), (-0.700, 1.79), (-0.725, 1.60)],
        RB(0.15, 0.07),
        TRIM.but(c='#25272a', g=0.4),
    )
    [xf(q[0], T(0, 0.400, 0)) for q in b.parts]
    md.parts += b.parts
    md.cur = 8
    md.add(box(-0.225, 0.345, 1.930, 0.225, 0.465, 1.943, 0.004, 1), TRIM)
    md.cur = 0
    for x in (-0.50, 0.06):
        wiper(md, None, x, 1.080, 1.37, lambda y: pz(0, y, 1))
    # cab
    md.add(box(-0.68, 0.40, 0.35, 0.68, 0.44, 1.62, 0), CARPET)
    md.add(box(-0.63, 0.80, 1.29, 0.63, 1.015, 1.60, 0.04, 2), VINYLB)
    face(md, 'd_car', T(-0.33, 0.925, 1.2885) @ AX['-z'], 0.28, 0.105, PIC)
    face(md, 'd_radio', T(0.02, 0.910, 1.2885) @ AX['-z'], 0.17, 0.062, PIC)
    steer(md, -0.33, 1.000, 1.17, 0.17, 0.80)
    md.add(tube([(0, 0.44, 1.00), (0.01, 0.72, 0.96)], 0.009, 6), STEEL.but(g=0))
    md.add(lathe([(0, -0.022), (0.018, -0.012), (0.020, 0.006), (0, 0.022)], 10, T(0.01, 0.73, 0.96) @ AX['y']), TRIM.but(g=0))
    [
        garl(md, -0.47 + 0.94 * i / 22, 1.555 - 0.060 * math.sin(i / 22 * PI), 1.335 - 0.04 * math.sin(i / 22 * PI), 0.0165, i)
        for i in range(23)
    ]
    for x in (-0.33, 0.33):
        seat(md, x, 0.50, 0.56, 0.50, SEATM, h=0.56, back=0.08)
    # chassis and tray: chequered floor, drop side at the back, ladder frame behind the cab
    for s in (1, -1):
        md.add(box(s * 0.33 - 0.03, 0.40, -1.82, s * 0.33 + 0.03, 0.52, 0.90, 0.005, 1), DARK)
    for z in (-1.65, -1.05, -0.45, 0.10):
        md.add(box(-0.62, 0.52, z - 0.025, 0.62, 0.60, z + 0.025, 0.004, 1), DARK)
    md.add(box(-0.735, 0.60, -1.86, 0.735, 0.635, 0.285, 0.005, 1), FLOOR)
    md.add(dens(box(-0.735, 0.62, 0.262, 0.735, 1.10, 0.288, 0.006, 1), 0.3, 0), BD)
    md.add(
        tube(
            [(-0.70, 1.09, 0.272)]
            + rnd3([(-0.70, 1.09, 0.272), (-0.70, 1.66, 0.272), (0.70, 1.66, 0.272), (0.70, 1.09, 0.272)], 0.06)[4:12]
            + [(0.70, 1.09, 0.272)],
            0.018,
            8,
        ),
        GR,
    )
    md.add(tube([(-0.70, 1.36, 0.272), (0.70, 1.36, 0.272)], 0.013, 8), GR)
    [md.add(tube([(x, 1.09, 0.272), (x, 1.66, 0.272)], 0.012, 6), GR) for x in (-0.24, 0.24)]
    for s in (1, -1):
        q = box(s * 0.735 - 0.013, 0.60, -1.86, s * 0.735 + 0.013, 0.965, 0.285, 0.006, 1)
        [dens(q, 0.12, 2) for _ in range(5)]
        dens(q, 0.13, 1)
        q = keepN(q)
        decal(md, q, 'load', 'x', s, (-0.62, 0.800), 0.60, 0.180, BD, side(s, 0.72))
        md.add(q, BD, 38)
        md.add(tube([(s * 0.740, 0.975, -1.86), (s * 0.740, 0.975, 0.285)], 0.016, 8), GR)
        for z in (-1.72, -1.36, -1.00, -0.24, 0.12):
            md.add(box(s * 0.751 - 0.008, 0.625, z - 0.032, s * 0.751 + 0.008, 0.950, z + 0.032, 0.006, 1), BD)
        for z in (-1.52, -0.30):
            md.add(tube([(s * 0.758, 0.70, z - 0.05), (s * 0.790, 0.665, z), (s * 0.758, 0.70, z + 0.05)], 0.006, 6), GR)
        md.add(
            sweep(
                [(s * 0.605, R0 + math.sin(a) * 0.322, RZ + math.cos(a) * 0.322) for a in [0.15 + i / 12 * (PI - 0.3) for i in range(13)]],
                [(-0.105, 0), (0.105, 0), (0.105, 0.006), (-0.105, 0.006)],
            ),
            DARK,
            60,
        )
        m = T(s * 0.605, 0.285, RZ - 0.350)
        md.add(xf(box(-0.10, -0.13, -0.003, 0.10, 0.15, 0.003, 0.002, 1), m), RUB)
        for x, mt, r in ((0.640, TAIL, 0.040), (0.545, INDL if s > 0 else INDR, 0.034), (0.462, REV, 0.028)):
            md.add(lathe([(r * 1.2, -0.01), (r * 1.2, 0.012), (r, 0.018)], 16, T(s * x, 0.548, -1.872) @ AX['-z']), TRIM)
            md.add(lathe([(r, 0.010), (r * 0.8, 0.026), (r * 0.3, 0.032), (0, 0.033)], 14, T(s * x, 0.548, -1.872) @ AX['-z']), mt)
        md.add(box(s * 0.555 - 0.13, 0.505, -1.872, s * 0.555 + 0.13, 0.592, -1.850, 0.005, 1), TRIM)
    md.cur = 4
    md.hinge[4] = [0, 0.612, -1.872]
    q = box(-0.735, 0.605, -1.885, 0.735, 0.965, -1.860, 0.006, 1)
    [dens(q, 0.12, 0) for _ in range(5)]
    dens(q, 0.13, 1)
    q = keepN(q)
    decal(md, q, 'drive', 'z', -1, (0, 0.785), 0.92, 0.230, BD, rear(-1.87))
    md.add(q, BD, 38)
    md.add(tube([(-0.735, 0.975, -1.872), (0.735, 0.975, -1.872)], 0.016, 8), GR)
    [md.add(box(s * 0.62 - 0.022, 0.63, -1.896, s * 0.62 + 0.022, 0.94, -1.884, 0.004, 1), GR) for s in (1, -1)]
    md.cur = 0
    md.cur = 2
    md.hinge[2] = [0.62, 0.44, -1.88]
    q = box(-0.70, 0.395, -1.900, 0.70, 0.470, -1.862, 0.01, 1)
    [dens(q, 0.25, 0) for _ in range(3)]
    rim_strip(md, q, 'hazard', 'x', 0.42, 0.395, 0.470, Mat((1, 1, 1), 0.42, 0.1, 0.8, t='trim', w=0.2, g=0.35))
    md.cur = 9
    md.add(box(-0.215, 0.492, -1.894, 0.215, 0.598, -1.882, 0.004, 1), TRIM)
    md.cur = 0
    md.add(tube([(-0.60, R0, RZ), (0.60, R0, RZ)], 0.036, 10), DARK)
    md.add(
        lathe([(0, -0.12), (0.07, -0.10), (0.105, -0.03), (0.105, 0.03), (0.07, 0.10), (0, 0.12)], 14, T(0, R0, RZ) @ AX['z']),
        DARK.but(c='#2a2622'),
    )
    md.add(
        tube(
            spline([(-0.16, 0.34, 0.40), (-0.24, 0.32, -0.20), (-0.30, 0.33, -1.00), (-0.42, 0.35, -1.55), (-0.44, 0.35, -1.90)], 4),
            0.021,
            10,
        ),
        STEEL.but(t='rust', c='#6a5a4c'),
    )
    md.add(box(0.40, 0.28, -0.62, 0.70, 0.54, -0.02, 0.04, 2), TRIM.but(c='#1c1d1f'))
    md.add(box(-0.70, 0.34, -0.44, -0.44, 0.56, -0.10, 0.01, 1), TRIM)
    md.add(box(-0.26, 0.26, 0.45, 0.26, 0.48, 1.00, 0.05, 2), DARK.but(c='#2a2826'))
    [md.add(tube([(s * 0.36, 0.34, WZ), (s * 0.60, R0, WZ)], 0.022, 8), DARK) for s in (1, -1)]
    m = T(0, 0.330, -1.50) @ AX['y']
    md.add(lathe([(0.14, -0.07), (0.24, -0.075), (0.265, 0), (0.24, 0.075), (0.14, 0.07)], 26, m), RUB)
    md.add(lathe([(0, -0.03), (0.145, -0.03), (0.145, -0.055)], 20, m), GR)
    md.S = [[0, 0.405, 1.9445, 1, 0.205, 0.054], [0, 0.545, -1.8955, -1, 0.195, 0.047]]
    md.head = [0.53, 0.728, 1.86]
    md.tail = [0.64, 0.548, -1.91]
    md.drv = [-0.33, 0.655, 0.70]
    md.wheelS = [-0.33, 1.000, 1.17, 0.17, 0.46]
    return md


def miniload(kind=0):
    """twenty-litre water jars for the offices, or cartons and sacks for the shops"""
    md = Model()
    md.hinge = {}
    R = np.random.default_rng(31 + kind)
    RP = Mat('#cdb98a', 0.9, t='trim', g=0)
    if kind == 0:
        JB = Mat('#7dbbec', 0.10, 0, t='plastic', g=0)
        CP = [Mat('#e9ecee', 0.4, g=0), Mat('#1d4f9a', 0.4, g=0)]

        def jar(m, k, top=False):
            P = [
                (0.126, 0.002),
                (0.134, 0.018),
                (0.134, 0.150),
                (0.127, 0.165),
                (0.134, 0.180),
                (0.133, 0.320),
                (0.085, 0.395),
                (0.034, 0.414),
                (0.031, 0.440),
            ]
            md.add(lathe(P[4:] if top else P if k >= 0 else [(0, 0)] + P, 12, m, None), JB, 70)
            md.add(lathe([(0.036, 0.424), (0.037, 0.458), (0, 0.467)], 8, m), CP[k % 2])

        for i in range(7):
            for j in range(5):
                jar(
                    T(-0.560 + j * 0.280 + R.uniform(-0.006, 0.006), 0.638, -1.68 + i * 0.283) @ rot('Y', R.uniform(0, 6)) @ AX['y'],
                    i + j,
                    0 < i < 6 and 0 < j < 4,
                )
        for i in range(5):
            z = -1.45 + i * 0.292
            [
                jar(T(x, 1.222, z) @ rot('Y', R.uniform(-0.1, 0.1)) @ AX['x' if (i + k) % 2 else '-x'], -1 - i)
                for k, x in enumerate((-0.33 if i % 2 else 0.10,))
            ]
        for z in (-1.35, -0.60):
            ltube(
                md,
                spline(
                    [
                        (0.735, 0.96, z),
                        (0.62, 1.16, z + 0.02),
                        (0.30, 1.375, z + 0.05),
                        (-0.30, 1.375, z + 0.05),
                        (-0.62, 1.16, z + 0.02),
                        (-0.735, 0.96, z),
                    ],
                    5,
                ),
                0.0085,
                5,
                'rope',
                0.07,
                RP,
                1.6,
            )
    else:
        CT = [Mat(c, 0.85, t='canvas', g=0) for c in ('#b58a56', '#a87c48', '#c29a68')]
        TP = Mat('#d8c9a0', 0.35, t='plain', g=0)
        for x, y, z, w, h, d, k in (
            (-0.44, 0.637, -0.02, 0.27, 0.36, 0.24, 0),
            (0.08, 0.637, -0.02, 0.23, 0.42, 0.24, 1),
            (0.52, 0.637, -0.02, 0.19, 0.32, 0.24, 2),
            (-0.42, 0.637, -0.52, 0.29, 0.40, 0.22, 1),
            (0.18, 0.637, -0.52, 0.27, 0.34, 0.22, 2),
            (-0.42, 1.040, -0.50, 0.25, 0.30, 0.20, 0),
            (0.14, 0.980, -0.50, 0.24, 0.32, 0.20, 1),
            (-0.40, 1.000, -0.03, 0.24, 0.34, 0.22, 2),
            (0.12, 1.060, -0.02, 0.22, 0.26, 0.22, 0),
            (-0.18, 1.345, -0.27, 0.24, 0.24, 0.20, 1),
        ):
            a = R.uniform(-0.05, 0.05)
            m = T(x, y, z) @ rot('Y', a)
            md.add(xf(box(-w, 0, -d, w, h, d, 0.010, 1), m), CT[k])
            md.add(xf(box(-0.026, 0.001, -d - 0.001, 0.026, h + 0.0012, d + 0.001, 0), m), TP)
            md.add(
                xf(box(-w * 0.6, h * 0.30, -d - 0.0015, -w * 0.1, h * 0.62, -d + 0.001, 0), m),
                Mat('#7a2a1c' if k else '#1d4a7a', 0.7, t='plain', g=0),
            )
        for lay in range(2):
            [
                sackat(
                    md,
                    -0.37 + j * 0.37,
                    0.755 + lay * 0.235,
                    -1.02 + R.uniform(-0.02, 0.02) - lay * 0.03,
                    1.57 + R.uniform(-0.07, 0.07),
                    0.30,
                    0.115,
                    0.170,
                    j + lay,
                    R,
                )
                for j in range(3)
            ]
        [sackat(md, -0.36 + j * 0.72, 0.755, -1.52, R.uniform(-0.06, 0.06), 0.33, 0.115, 0.24, j + 1, R) for j in range(2)]
        for z in (-1.02, -0.28):
            ltube(
                md,
                spline(
                    [
                        (0.738, 0.96, z),
                        (0.66, 1.12, z),
                        (0.36, 1.42 if z > -0.5 else 1.14, z + 0.02),
                        (-0.20, 1.60 if z > -0.5 else 1.15, z + 0.02),
                        (-0.62, 1.34 if z > -0.5 else 1.10, z),
                        (-0.738, 0.96, z),
                    ],
                    5,
                ),
                0.0085,
                5,
                'rope',
                0.07,
                RP,
                1.6,
            )
    return md


def pkit():
    """what makes a police motorcycle out of the commuter bike: panniers, screen, two flashing lamps in front, one on a pole behind, a loudhailer, a radio"""
    md = Model()
    md.hinge = {}
    PW = PAINT.but(r=0.24)
    BLU = Mat('#17397f', 0.30, 0, 0.8)
    RDS = Mat('#c42132', 0.30, 0, 0.8)
    md.grime = grimer([(0.68, 0.30), (-0.62, 0.30)], -1.0, 0.40, 0.03, 0.36)
    for s in (1, -1):
        q = box(s * 0.195, 0.400, -0.930, s * 0.405, 0.775, -0.440, 0.045, 3)
        [dens(q, 0.16, 2) for _ in range(2)]
        dens(q, 0.16, 1)
        q = keepN(q)
        sd = side(s, 0.38)
        decal(md, q, 'police_word', 'x', s, (-0.685, 0.625), 0.36, 0.060, PW, sd)
        g = take(q, carve(q, [(-0.99, 0.500), (-0.40, 0.500), (-0.40, 0.545), (-0.99, 0.545)], 'x', sd))
        md.add(g, BLU, 180, 'N')
        g = take(q, carve(q, [(-0.99, 0.470), (-0.40, 0.470), (-0.40, 0.492), (-0.99, 0.492)], 'x', sd))
        md.add(g, RDS, 180, 'N')
        md.add(q, PW, 38)
        md.add(
            tube(
                rnd3(
                    [(s * 0.190, 0.700, -0.935), (s * 0.411, 0.700, -0.935), (s * 0.411, 0.700, -0.435), (s * 0.190, 0.700, -0.435)], 0.045
                ),
                0.0042,
                6,
                True,
            ),
            TRIM,
        )
        md.add(box(s * 0.300 - 0.030, 0.675, -0.945, s * 0.300 + 0.030, 0.725, -0.928, 0.004, 1), TRIM)
        md.add(box(s * 0.300 - 0.055, 0.430, -0.9345, s * 0.300 + 0.055, 0.462, -0.930, 0.002, 1), TAIL.but(l=0, c='#b3140e'))
        for z in (-0.52, -0.84):
            md.add(tube([(s * 0.105, 0.745, z + 0.03), (s * 0.198, 0.690, z)], 0.0095, 6), TRIM)
        # lamps on the leg guard's upright, red on the left, blue on the right
        md.add(tube([(s * 0.060, 0.845, 0.470), (s * 0.190, 0.905, 0.500)], 0.0085, 6), TRIM)
        m = T(s * 0.205, 0.925, 0.500) @ AX['z']
        md.add(lathe([(0, -0.050), (0.034, -0.044), (0.046, -0.010), (0.046, 0.004)], 18, m), CHR)
        md.add(lathe([(0.045, 0.002), (0.040, 0.016), (0.020, 0.026), (0, 0.028)], 18, m), SIRR if s > 0 else SIRB)
    # clear screen with a painted lower edge
    SC = lambda x, y: 0.505 - (y - 0.960) * 0.42 - (x / 0.25) ** 2 * 0.070
    hw = lambda y: 0.150 + 0.085 * min(1, (y - 0.960) / 0.16) - 0.05 * max(0, (y - 1.30) / 0.12) ** 2
    q = grid(
        [
            [(hw(y) * t, y, SC(hw(y) * t, y)) for t in [-1 + k / 6 for k in range(13)]]
            for y in (1.055, 1.12, 1.18, 1.24, 1.30, 1.36, 1.405, 1.425)
        ]
    )
    q.normal_update()
    (bmesh.ops.reverse_faces(q, faces=q.faces[:]) if sum(f.normal.z for f in q.faces) < 0 else None)
    md.add(keepN(q), CLEARG, 180, 'N', lambda P, N: P[:, :2] * 2)
    q = grid([[(hw(y) * t, y, SC(hw(y) * t, y) + 0.0015) for t in [-1 + k / 8 for k in range(17)]] for y in (0.965, 0.995, 1.025, 1.057)])
    q.normal_update()
    (bmesh.ops.reverse_faces(q, faces=q.faces[:]) if sum(f.normal.z for f in q.faces) < 0 else None)
    q = keepN(q)
    lining(q, 0.005, TRIM, md)
    decal(md, q, 'police_word', 'z', 1, (0, 1.012), 0.300, 0.050, PW, front(0))
    md.add(q, PW, 180, 'N')
    E = [
        (hw(y) * s, y, SC(hw(y) * s, y))
        for s, Y_ in ((1, (0.965, 1.06, 1.18, 1.30, 1.40)), (-1, (1.40, 1.30, 1.18, 1.06, 0.965)))
        for y in Y_
    ]
    md.add(tube(E[:5] + [(x, 1.428, SC(x, 1.428)) for x in (0.12, 0, -0.12)] + E[5:], 0.0048, 6), TRIM)
    [md.add(tube([(s * 0.10, 1.00, SC(0.1, 1.0)), (s * 0.075, 0.985, 0.400)], 0.007, 6), CHR) for s in (1, -1)]
    # radio box, whip aerial, lamp on its pole, loudhailer
    q = box(-0.125, 0.855, -0.945, 0.125, 1.035, -0.735, 0.028, 3)
    md.add(q, PW)
    md.add(box(-0.060, 0.925, -0.9485, 0.060, 0.975, -0.944, 0.004, 1), TRIM)
    md.add(tube([(0.095, 1.03, -0.90), (0.098, 1.45, -0.93), (0.108, 1.86, -1.03)], [0.0040, 0.0026, 0.0016], 5), TRIM)
    md.add(lathe([(0.010, 0), (0.010, 0.035), (0, 0.037)], 8, T(0.095, 1.03, -0.90) @ AX['y']), TRIM)
    [md.add(tube([(x, 0.80, -0.84), (x, 0.86, -0.84)], 0.012, 6), TRIM) for x in (-0.08, 0.08)]
    md.add(tube([(-0.150, 0.780, -0.900), (-0.150, 1.360, -0.940)], 0.0100, 8), CHR)
    m = T(-0.150, 1.355, -0.940) @ AX['y']
    md.add(lathe([(0, 0), (0.052, 0.002), (0.054, 0.018), (0.046, 0.022)], 18, m), TRIM)
    md.add(lathe([(0.046, 0.020), (0.045, 0.080), (0.030, 0.102), (0, 0.106)], 18, m), SIRB)
    m = T(-0.215, 0.560, 0.415) @ AX['z']
    md.add(
        lathe(
            [(0.012, -0.075), (0.020, -0.060), (0.032, -0.010), (0.066, 0.045), (0.070, 0.052), (0.064, 0.050), (0.024, 0.004), (0, 0.002)],
            20,
            m,
        ),
        TRIM.but(c='#2a2c30'),
    )
    md.add(tube([(-0.215, 0.560, 0.350), (-0.170, 0.585, 0.345)], 0.008, 6), TRIM)
    md.S = []
    return md


def gload():
    """the same lorry without its tarpaulin: jute sacks piled above the sides"""
    md = Model()
    md.hinge = {}
    R = np.random.default_rng(77)
    RP = Mat('#cdb98a', 0.9, t='trim', g=0)
    u = lambda a: R.uniform(-a, a)
    for j in range(6):
        z = -3.05 + j * 0.80
        [
            sackat(md, x + u(0.02), 1.925 + u(0.015), z + u(0.02), u(0.05), 0.50, 0.150, 0.385, j + k, R)
            for k, x in enumerate((-0.545, 0.545))
        ]
    for j in range(5):
        z = -2.72 + j * 0.78
        [
            sackat(md, x + u(0.03), 2.215 + u(0.015), z + u(0.03), 1.571 + u(0.08), 0.375, 0.145, 0.40, j + k + 1, R)
            for k, x in enumerate((-0.44, 0.44))
        ]
    for j in range(4):
        z = -2.35 + j * 0.80
        sackat(md, u(0.05), 2.495, z, u(0.12), 0.52, 0.145, 0.375, j, R)
    for y in (1.36, 1.64):
        [sackat(md, x + u(0.02), y, -3.20, u(0.04), 0.36, 0.140, 0.30, k, R) for k, x in enumerate((-0.75, 0, 0.75))]
    for z in (-2.95, -1.55, -0.15):
        ltube(
            md,
            spline(
                [
                    (1.18, 1.62, z),
                    (1.08, 2.05, z),
                    (0.60, 2.42, z + 0.03),
                    (0, 2.68 if z > -2.7 else 2.42, z + 0.05),
                    (-0.60, 2.42, z + 0.03),
                    (-1.08, 2.05, z),
                    (-1.18, 1.62, z),
                ],
                5,
            ),
            0.0115,
            5,
            'rope',
            0.09,
            RP,
            1.6,
        )
    return md
