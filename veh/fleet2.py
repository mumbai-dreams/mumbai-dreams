"""next group: goods three-wheeler with gas cylinders or vegetables, roadster bicycle with milk cans or tiffins"""

from fleet import *

CYL = Mat('#c02a1c', 0.32, 0.2, 0.8, w=0.35)
GREY = Mat('#4a4e52', 0.42, 0.6, t='steel', g=0.5)


def trike():
    """a closed cab on one front wheel and a steel tray behind: what brings gas and onions into the lanes"""
    md = Model()
    md.hinge = {}
    WZ, RZ, R0 = 1.02, -0.92, 0.205
    md.grime = grimer([(WZ, R0), (RZ, R0)], -1.55, 0.32, 0.05, 0.46)
    L = [
        (0.31, 1.16, 0.14, 0.44),
        (0.40, 1.24, 0.13, 0.555),
        (0.55, 1.285, 0.12, 0.600),
        (0.78, 1.265, 0.12, 0.615),
        (0.92, 1.205, 0.12, 0.615),
        (1.02, 1.135, 0.12, 0.610),
        (1.42, 0.900, 0.12, 0.575),
        (1.60, 0.790, 0.13, 0.540),
    ]
    rows = [sring(*l, N=36, nf=3.6, nr=12) for l in L]
    y, zf, zr, w = L[-1]
    for k, h in ((0.93, 0.45), (0.72, 0.82), (0.36, 0.98)):
        rows.append(
            [(x * k, y + 0.065 * h, (zf + zr) / 2 + (z - (zf + zr) / 2) * k) for x, _, z in sring(y, zf, zr, w, N=36, nf=3.6, nr=12)]
        )
    B = grid(rows, close=True)
    capbm(B, lambda h: h > 1.62)
    bmesh.ops.recalc_face_normals(B, faces=B.faces[:])
    B = keepN(dens(subd(B, 1), 0.09, 2))
    px, pz = probe(B)
    S = lambda s: side(s, 0.3)
    take(B, carve(B, rnd([(-0.125, 0.2), (0.125, 0.2), (0.110, 0.500), (-0.110, 0.500)], 0.04), 'z', front(0.6)))
    window(md, B, [(-0.50, 1.055), (0.50, 1.055), (0.455, 1.500), (-0.455, 1.500)], 'z', front(0.5), TRIM, 0.020, 0.008, glass='g_auto')
    window(md, B, [(-0.36, 1.12), (0.36, 1.12), (0.34, 1.48), (-0.34, 1.48)], 'z', rear(0.3), TRIM, 0.016, 0.006, glass='g_rear')
    for s in (1, -1):
        window(md, B, [(1.02, 1.045), (0.80, 1.500), (0.24, 1.500), (0.24, 1.045)], 'x', S(s), TRIM, 0.016)
        G = [(1.04, 0.60), (1.04, 0.985), (0.20, 0.985), (0.20, 0.42), (0.86, 0.42)]
        gapline(md, B, G, 'x', S(s))
        q = take(B, carve(B, inset(G, 0.0052), 'x', S(s)))
        n = md.cur = 12 if s > 0 else 13
        md.hinge[n] = [round(s * px(1.0, 0.8, s), 3), 0.7, 1.03]
        lining(q, 0.010, DARK, md)
        d0 = len(md.parts)
        decal(md, q, 'goods', 'x', s, (0.62, 0.74), 0.42, 0.105, PAINT, S(s))
        md.parts[d0:] = [a[:5] + (n,) for a in md.parts[d0:]]
        md.add(q, PAINT, 180, 'N')
        handle(md, px, 0.32, 0.90, s, TRIM)
        md.cur = 0
        z = pz(s * 0.36, 0.60, 1)
        m = T(s * 0.36, 0.60, z - 0.002) @ rot('Y', s * 0.35)
        md.add(lathe([(0.034, -0.02), (0.036, 0.008), (0.028, 0.014)], 16, m), TRIM)
        md.add(lathe([(0.029, 0.006), (0.022, 0.024), (0.010, 0.030), (0, 0.031)], 14, m), INDL if s > 0 else INDR)
        md.cur = 5 if s > 0 else 6
        md.add(tube(spline([(s * 0.60, 1.02, 1.02), (s * 0.72, 1.06, 1.06), (s * 0.75, 1.14, 1.05)], 4), 0.007, 6), TRIM)
        md.add(box(s * 0.75 - 0.050, 1.12, 1.030, s * 0.75 + 0.050, 1.28, 1.056, 0.012, 2), TRIM)
        md.add(box(s * 0.75 - 0.042, 1.130, 1.0265, s * 0.75 + 0.042, 1.270, 1.0305, 0), MIRR)
        md.cur = 0
    lamp(md, B, 0, 0.760, 0.078, 1, CHR, pz)
    decal(md, B, 'auto_nose', 'z', 1, (0, 0.925), 0.40, 0.10, PAINT, front(0.9))
    wiper(md, None, -0.18, 1.065, 1.33, lambda y: pz(-0.05, y, 1))
    lining(B, 0.012, VINYLB, md, 12)
    md.add(B, PAINT, 180, 'N')
    md.add(
        tube(spline([(-0.40, 0.40, 1.12), (-0.36, 0.40, 1.30), (0, 0.40, 1.345), (0.36, 0.40, 1.30), (0.40, 0.40, 1.12)], 5), 0.017, 10),
        GREY,
    )
    md.cur = 8
    md.add(box(-0.115, 0.440, 1.300, 0.115, 0.525, 1.312, 0.003, 1), TRIM)
    md.cur = 0
    # cab inside: a bench, bars like a scooter's, a dial
    md.add(box(-0.47, 0.365, 0.16, 0.47, 0.395, 0.98, 0), FLOOR.but(g=0))
    md.add(box(-0.50, 0.62, 0.18, 0.50, 0.76, 0.56, 0.045, 3), SEATM, uv=clothuv())
    md.add(xf(box(-0.50, 0, -0.04, 0.50, 0.46, 0.04, 0.04, 3), T(0, 0.76, 0.20) @ rot('X', -0.10)), SEATM)
    md.add(box(-0.43, 0.84, 0.82, 0.43, 0.985, 1.02, 0.03, 2), VINYLB)
    face(md, 'd_auto', T(0, 0.930, 0.8185) @ AX['-z'], 0.10, 0.10, PIC)
    md.add(tube([(0, 0.42, 1.00), (0, 1.00, 0.72)], 0.024, 10), TRIM)
    md.add(
        tube(
            spline([(-0.31, 1.000, 0.555), (-0.18, 1.020, 0.66), (0, 1.010, 0.70), (0.18, 1.020, 0.66), (0.31, 1.000, 0.555)], 4), 0.013, 8
        ),
        TRIM,
    )
    [md.add(tube([(s * 0.21, 1.018, 0.640), (s * 0.325, 0.998, 0.545)], 0.0185, 10, uv=strip('grip')), RUB.but(t='trim')) for s in (1, -1)]
    # chassis, tray of pressed steel with a chequered floor, drop side at the back
    BD = Mat('#e8b41c', 0.38, 0, 0.8, w=0.6)
    for s in (1, -1):
        md.add(box(s * 0.30 - 0.03, 0.40, -1.46, s * 0.30 + 0.03, 0.50, 0.30, 0.005, 1), DARK)
    for z in (-1.35, -0.75, -0.15):
        md.add(box(-0.60, 0.50, z - 0.025, 0.60, 0.58, z + 0.025, 0.004, 1), DARK)
    md.add(box(-0.70, 0.58, -1.52, 0.70, 0.610, 0.07, 0.005, 1), FLOOR)
    md.add(box(-0.70, 0.60, 0.045, 0.70, 1.18, 0.075, 0.006, 1), BD)
    md.add(tube([(-0.69, 1.19, 0.06), (0.69, 1.19, 0.06)], 0.017, 8), GREY)
    for s in (1, -1):
        q = box(s * 0.70 - 0.014, 0.58, -1.52, s * 0.70 + 0.014, 0.93, 0.07, 0.006, 1)
        [dens(q, 0.12, 2) for _ in range(4)]
        q = keepN(q)
        decal(md, q, 'load', 'x', s, (-1.12, 0.755), 0.52, 0.156, BD, side(s, 0.69))
        md.add(q, BD, 38)
        md.add(tube([(s * 0.705, 0.94, -1.52), (s * 0.705, 0.94, 0.07)], 0.016, 8), GREY)
        for i in range(5):
            z = -1.42 + i * 0.35
            md.add(box(s * 0.716 - 0.008, 0.60, z - 0.030, s * 0.716 + 0.008, 0.92, z + 0.030, 0.006, 1), BD)
        md.add(
            sweep(
                [(s * 0.57, R0 + math.sin(a) * 0.245, RZ + math.cos(a) * 0.245) for a in [0.15 + i / 12 * (PI - 0.3) for i in range(13)]],
                [(-0.09, 0), (0.09, 0), (0.09, 0.006), (-0.09, 0.006)],
            ),
            DARK,
            60,
        )
        m = T(s * 0.57, 0.235, RZ - 0.265)
        md.add(xf(box(-0.085, -0.10, -0.003, 0.085, 0.12, 0.003, 0.002, 1), m), RUB)
        for x, mt, r in ((0.60, TAIL, 0.036), (0.50, INDL if s > 0 else INDR, 0.030)):
            md.add(lathe([(r * 1.2, -0.01), (r * 1.2, 0.012), (r, 0.018)], 16, T(s * x, 0.515, -1.525) @ AX['-z']), TRIM)
            md.add(lathe([(r, 0.010), (r * 0.8, 0.026), (r * 0.3, 0.032), (0, 0.033)], 14, T(s * x, 0.515, -1.525) @ AX['-z']), mt)
    q = box(-0.70, 0.585, -1.545, 0.70, 0.93, -1.515, 0.006, 1)
    [dens(q, 0.12, 0) for _ in range(4)]
    q = keepN(q)
    decal(md, q, 'drive', 'z', -1, (0, 0.765), 0.86, 0.215, BD, rear(-1.53))
    md.cur = 4
    md.hinge[4] = [0, 0.59, -1.53]
    md.add(q, BD, 38)
    md.cur = 2
    md.hinge[2] = [0.60, 0.43, -1.50]
    md.add(tube([(-0.66, 0.43, -1.50), (0.66, 0.43, -1.50)], 0.020, 10), GREY)
    md.cur = 9
    md.add(box(-0.150, 0.440, -1.560, 0.150, 0.560, -1.548, 0.003, 1), TRIM)
    md.cur = 0
    md.add(tube(spline([(-0.18, 0.26, -0.55), (-0.30, 0.24, -0.90), (-0.36, 0.27, -1.35)], 4), 0.020, 10), STEEL.but(t='rust', c='#6a5a4c'))
    md.add(box(-0.26, 0.20, -0.78, 0.26, 0.42, -0.40, 0.05, 2), ALU.but(c='#6d7276', g=0.4))
    md.add(tube([(-0.52, R0, RZ), (0.52, R0, RZ)], 0.030, 10), DARK)
    for s in (1, -1):
        md.add(tube([(s * 0.075, R0, WZ), (s * 0.060, 0.52, 0.93)], 0.018, 10), GREY)
    md.add(
        sweep(
            [(0, R0 + math.sin(a) * 0.235, WZ + math.cos(a) * 0.235) for a in [0.35 + i / 14 * 2.3 for i in range(15)]],
            [(-0.070, -0.03), (-0.060, 0), (0, 0.008), (0.060, 0), (0.070, -0.03), (0.055, -0.010), (0, -0.002), (-0.055, -0.010)],
        ),
        PAINT,
        60,
    )
    md.S = [[0, 0.4825, 1.3132, 1, 0.105, 0.034], [0, 0.500, -1.5612, -1, 0.140, 0.052]]
    md.head = [0, 0.760, round(pz(0, 0.760, 1) + 0.03, 3)]
    md.tail = [0.60, 0.515, -1.56]
    md.drv = [0, 0.715, 0.36]
    md.wheelS = [0, 1.002, 0.62, 0.27, 0.40]
    return md


def trikeload(kind=0):
    """red gas cylinders standing shoulder to shoulder, or the morning's vegetables"""
    md = Model()
    md.hinge = {}
    R = np.random.default_rng(21 + kind)
    RP = Mat('#cdb98a', 0.9, t='trim', g=0)
    if kind == 0:
        for lay, (n0, n1) in enumerate(((4, 5), (3, 4))):
            for i in range(n0):
                for j in range(n1):
                    if lay == 0 and 0 < i < n0 - 1 and 0 < j < n1 - 1:
                        continue  # nobody sees the ones in the middle
                    x = (i - (n0 - 1) / 2) * 0.318
                    z = -0.735 + (j - (n1 - 1) / 2) * 0.308
                    y = 0.612 + lay * 0.62
                    a = R.uniform(0, 6)
                    m = T(x, y, z) @ rot('Y', a) @ AX['y']
                    md.add(lathe([(0.118, 0), (0.120, 0.05)], 12, m), CYL.but(c='#7d1c14'))
                    md.add(
                        lathe(
                            [(0.10, 0.035), (0.147, 0.080), (0.154, 0.12), (0.154, 0.36), (0.140, 0.418), (0.086, 0.454), (0, 0.463)], 14, m
                        ),
                        CYL,
                        60,
                    )
                    md.add(lathe([(0.086, 0.44), (0.086, 0.545), (0.078, 0.546), (0.078, 0.45)], 12, m), CYL.but(c='#7d1c14'))
                    md.add(lathe([(0.020, 0.46), (0.024, 0.50), (0.013, 0.506), (0, 0.526)], 6, m), Mat('#b98a2e', 0.3, 0.9, g=0))
                    md.add(lathe([(0.1547, 0.215), (0.1547, 0.262)], 14, m), Mat('#e9e4d4', 0.5, g=0), 60)
        for z in (-1.15, -0.30):
            ltube(
                md,
                spline([(0.70, 0.93, z), (0.64, 1.55, z), (0, 1.80, z), (-0.64, 1.55, z), (-0.70, 0.93, z)], 5),
                0.0095,
                5,
                'rope',
                0.07,
                RP,
                1.6,
            )
    else:
        for k, (x, z, c, v) in enumerate(
            (
                (-0.445, -1.255, '#2f6fa8', '#2f7a24'),
                (0.00, -1.245, '#c0392b', '#d8452a'),
                (0.445, -1.26, '#2f8a4a', '#7a2c6a'),
                (-0.44, -0.835, '#2f8a4a', '#e08a1a'),
                (0.01, -0.845, '#2f6fa8', '#c9d8a0'),
                (0.445, -0.84, '#c0392b', '#3d8a2c'),
            )
        ):
            for yy in (0, 0.29) if k < 4 else (0,):
                y = 0.612 + yy
                w, d, h = 0.205, 0.19, 0.25
                m = Mat(c, 0.5, g=0)
                md.add(box(x - w, y, z - d, x + w, y + 0.014, z + d, 0), m)
                for t in (0.03, 0.11, 0.19, 0.24):
                    md.add(
                        tube(
                            [(x + a * w, y + t, z + b * d) for a, b in rnd([(-1, -1), (1, -1), (1, 1), (-1, 1)], 0.15, 1)], 0.014, 4, True
                        ),
                        m,
                        20,
                    )
                for a in (-1, 1):
                    [
                        md.add(box(x + a * w - 0.012, y, z + b * d - 0.012, x + a * w + 0.012, y + h, z + b * d + 0.012, 0), m)
                        for b in (-1, 1)
                    ]
                if yy or k >= 4:
                    for i in range(14):
                        md.add(
                            lathe(
                                [(0, -0.045), (0.036, -0.026), (0.046, 0), (0.036, 0.028), (0, 0.045)],
                                7,
                                T(x + R.uniform(-0.75, 0.75) * w, y + h - 0.015 + R.uniform(-0.01, 0.03), z + R.uniform(-0.75, 0.75) * d)
                                @ rot('Z', R.uniform(0, 3)),
                            ),
                            Mat(v, 0.45, g=0),
                            80,
                        )
        for j in range(3):
            sackat(md, -0.30 + 0.30 * j, 0.745, -0.32, 1.57 + R.uniform(-0.1, 0.1), 0.33, 0.125, 0.150, j, R)
        sackat(md, -0.12, 0.985, -0.32, 1.5, 0.34, 0.12, 0.17, 3, R)
    return md


def cycle():
    """the black roadster: heavy, slow, unbreakable"""
    md = Model()
    md.hinge = {}
    WZ, RZ, R0 = 0.62, -0.50, 0.345
    md.grime = grimer([(WZ, R0), (RZ, R0)], -0.86, 0.30, 0.03, 0.30)
    BK = Mat('#111214', 0.25, 0, 0.8, w=0.4)
    BB = (0, 0.285, -0.05)
    SD = Mat('#3a2416', 0.55, t='rexine', g=0)
    SC, HT, HB = (0, 0.83, -0.235), (0, 0.86, 0.375), (0, 0.70, 0.435)
    md.add(tube([BB, SC], 0.0145, 10), BK)
    md.add(tube([SC, HT], 0.0145, 10), BK)
    md.add(tube([BB, HB], 0.0160, 10), BK)
    md.add(tube([(0, 0.90, 0.36), (0, 0.66, 0.450)], 0.0185, 12), BK)
    for s in (1, -1):
        md.add(tube([(s * 0.012, 0.285, -0.08), (s * 0.055, R0, RZ)], 0.0095, 8), BK)
        md.add(tube([(s * 0.012, 0.80, -0.23), (s * 0.058, R0, RZ)], 0.0080, 8), BK)
        md.add(tube(spline([(s * 0.040, 0.66, 0.455), (s * 0.052, 0.50, 0.52), (s * 0.054, R0, WZ)], 4), 0.0110, 8), BK)
        md.add(lathe([(0.010, 0), (0.010, 0.014), (0.006, 0.020), (0, 0.020)], 6, T(s * 0.056, R0, RZ) @ AX['x' if s > 0 else '-x']), STEEL)
        md.add(lathe([(0.010, 0), (0.010, 0.014), (0.006, 0.020), (0, 0.020)], 6, T(s * 0.054, R0, WZ) @ AX['x' if s > 0 else '-x']), STEEL)
    # mudguards, full chain case, cranks, dynamo lamp
    G = [(-0.030, -0.020), (-0.026, -0.004), (0, 0.006), (0.026, -0.004), (0.030, -0.020), (0.024, -0.010), (0, -0.001), (-0.024, -0.010)]
    md.add(sweep([(0, R0 + math.sin(a) * 0.372, WZ + math.cos(a) * 0.372) for a in [0.25 + i / 14 * 2.2 for i in range(15)]], G), BK, 60)
    md.add(sweep([(0, R0 + math.sin(a) * 0.372, RZ + math.cos(a) * 0.372) for a in [0.65 + i / 16 * 2.55 for i in range(17)]], G), BK, 60)
    md.add(
        sweep(
            [(0, R0 + math.sin(a) * 0.3728, RZ + math.cos(a) * 0.3728) for a in [2.74 + i / 4 * 0.465 for i in range(5)]],
            [(x * 1.03, y) for x, y in G],
        ),
        Mat('#e8e6dc', 0.35, 0, 0.6, w=0.5),
        60,
    )  # the white tail every roadster has
    plate2(md, stadium(-0.05, 0.285, 0.105, RZ, R0, 0.055), -0.062, -0.040, BK, 0.006, 1)
    # leather saddle on coil springs, bars with rod brakes, bell, lamp
    q = loft2(
        md,
        [
            (-0.385, 0.905, 0.940, 0.050, 0.110, 0.070),
            (-0.33, 0.895, 0.952, 0.080, 0.125, 0.090),
            (-0.25, 0.895, 0.945, 0.060, 0.085, 0.060),
            (-0.16, 0.900, 0.938, 0.030, 0.045, 0.032),
            (-0.10, 0.900, 0.930, 0.012, 0.024, 0.016),
        ],
        SD,
    )
    [coil(md, (s * 0.060, 0.835, -0.335), (s * 0.060, 0.905, -0.340), 0.020, 0.0035, 4, CHR, 0.05, 0.95) for s in (1, -1)]
    md.add(tube([(0, 0.80, -0.225), (0, 0.90, -0.250)], 0.0125, 10), CHR)
    H = spline(
        [
            (-0.285, 0.930, 0.150),
            (-0.270, 0.960, 0.260),
            (-0.17, 0.965, 0.345),
            (0, 0.955, 0.360),
            (0.17, 0.965, 0.345),
            (0.270, 0.960, 0.260),
            (0.285, 0.930, 0.150),
        ],
        5,
    )
    md.add(tube(H, 0.0110, 8), CHR)
    md.add(tube([(0, 0.88, 0.366), (0, 0.965, 0.352)], 0.0125, 10), CHR)
    for s in (1, -1):
        md.add(tube([(s * 0.287, 0.928, 0.142), (s * 0.277, 0.952, 0.235)], 0.0160, 10, uv=strip('grip')), RUB.but(t='trim'))
        md.add(
            tube(
                spline([(s * 0.262, 0.930, 0.275), (s * 0.240, 0.935, 0.285), (s * 0.10, 0.925, 0.375), (s * 0.03, 0.90, 0.385)], 3),
                0.0045,
                6,
            ),
            CHR,
        )
    md.add(lathe([(0.026, 0), (0.030, 0.012), (0.022, 0.026), (0, 0.030)], 14, T(0.105, 0.978, 0.335) @ AX['y']), CHR)
    m = T(0, 0.800, 0.470) @ AX['z']
    md.add(lathe([(0, -0.050), (0.030, -0.046), (0.043, -0.012), (0.044, 0)], 16, m), CHR)
    md.add(lathe([(0.043, 0), (0.030, 0.010), (0, 0.014)], 16, m), HEAD)
    md.add(lathe([(0.018, -0.01), (0.018, 0.008), (0.010, 0.013), (0, 0.014)], 12, T(0, 0.560, -0.822) @ AX['-z']), TAIL)
    # carrier, stand, a rag under the saddle
    for s in (1, -1):
        md.add(tube([(s * 0.075, 0.735, -0.255), (s * 0.085, 0.735, -0.80)], 0.0065, 6), BK)
        md.add(tube([(s * 0.085, 0.735, -0.76), (s * 0.062, R0 + 0.01, RZ - 0.01)], 0.0055, 6), BK)
    for z in (-0.33, -0.48, -0.63, -0.80):
        md.add(tube([(-0.085, 0.735, z), (0.085, 0.735, z)], 0.0060, 6), BK)
    md.S = []
    md.head = [0, 0.800, 0.49]
    md.tail = [0, 0.560, -0.838]
    md.drv = [0, 0.930, -0.245]
    md.wheelS = [0, 0.945, 0.185, 0.283, 0.195]
    return md


def cstand():
    """the hoop the parked bicycle stands on; nobody rides with it down"""
    md = Model()
    md.hinge = {}
    BK = Mat('#111214', 0.25, 0, 0.8, w=0.4)
    [md.add(tube([(s * 0.070, 0.335, -0.50), (s * 0.105, 0.030, -0.59)], 0.0075, 6), BK) for s in (1, -1)]
    md.add(tube([(-0.105, 0.030, -0.59), (0.105, 0.030, -0.59)], 0.0075, 6), BK)
    return md


def crank():
    """axle, cranks and pedals, about their own axis: the game turns them with the wheels, the feet follow"""
    md = Model()
    md.hinge = {}
    md.add(tube([(-0.078, 0, 0), (0.064, 0, 0)], 0.011, 8), STEEL)
    for s, x in ((1, 0.066), (-1, -0.080)):
        md.add(tube([(x, 0, 0), (x + s * 0.006, s * 0.17, 0)], [0.0095, 0.0070], 6), CHR)
        a, b = sorted((x + s * 0.008, x + s * 0.092))
        md.add(box(a, s * 0.17 - 0.012, -0.036, b, s * 0.17 + 0.012, 0.036, 0.004, 1), RUB)
        md.add(box(a + 0.012, s * 0.17 - 0.014, -0.038, b - 0.012, s * 0.17 + 0.014, 0.038, 0.002, 1), STEEL)
    return md


def cycleload(kind=0):
    """two milk cans and a measure, or the dabbawala's long tray and hooks full of tiffins"""
    md = Model()
    md.hinge = {}
    TIN = Mat('#b9bec2', 0.30, 0.85, t='cast', g=0)

    def dabba(x, y, z, c, top=False):
        r = 0.055
        P = [
            (r, 0),
            (r, 0.044),
            (r * 0.93, 0.047),
            (r * 0.93, 0.050),
            (r, 0.053),
            (r, 0.094),
            (r * 0.93, 0.097),
            (r * 0.93, 0.100),
            (r, 0.103),
            (r, 0.148),
        ]
        md.add(lathe(P[5:] if top else P, 12, T(x, y, z) @ AX['y']), TIN, 50)
        md.add(lathe([(r * 1.03, 0.146), (r * 1.03, 0.162), (r * 0.5, 0.172), (0, 0.174)], 12, T(x, y, z) @ AX['y']), Mat(c, 0.4, 0.3, g=0))
        md.add(
            tube(
                spline(
                    [
                        (x - r - 0.006, y + (0.10 if top else 0.02), z),
                        (x - r - 0.006, y + 0.16, z),
                        (x, y + 0.215, z),
                        (x + r + 0.006, y + 0.16, z),
                        (x + r + 0.006, y + (0.10 if top else 0.02), z),
                    ],
                    2,
                ),
                0.0036,
                4,
            ),
            CHR.but(g=0),
            60,
        )

    if kind == 0:
        for s in (1, -1):
            m = T(s * 0.205, 0.395, -0.52) @ AX['y']
            md.add(
                lathe(
                    [
                        (0, 0),
                        (0.115, 0.002),
                        (0.122, 0.02),
                        (0.122, 0.285),
                        (0.085, 0.355),
                        (0.062, 0.375),
                        (0.062, 0.415),
                        (0.078, 0.425),
                        (0.078, 0.442),
                        (0, 0.450),
                    ],
                    20,
                    m,
                ),
                TIN,
            )
            md.add(lathe([(0.1235, 0.07), (0.1235, 0.085)], 20, m), STEEL)
            md.add(tube([(s * 0.075, 0.745, -0.52), (s * 0.205, 0.800, -0.52), (s * 0.205, 0.835, -0.52)], 0.008, 6), STEEL)
        md.add(lathe([(0.035, 0), (0.036, 0.075), (0.032, 0.076), (0.031, 0.004), (0, 0.003)], 12, T(0.03, 0.745, -0.42) @ AX['y']), TIN)
        md.add(tube([(-0.21, 0.750, -0.52), (0.21, 0.750, -0.52)], 0.010, 8), STEEL)
    else:
        WD = Mat('#8a6236', 0.75, t='planks', g=0)
        C = ['#b3261c', '#1f5f9a', '#2c7a4a', '#e0a21c', '#5a2f6a']
        md.add(box(-0.26, 0.745, -0.98, 0.26, 0.765, -0.26, 0.004, 1), WD)
        [md.add(box(s * 0.26 - 0.010, 0.765, -0.98, s * 0.26 + 0.010, 0.850, -0.26, 0.004, 1), WD) for s in (1, -1)]
        [md.add(box(-0.26, 0.765, z - 0.010, 0.26, 0.850, z + 0.010, 0.004, 1), WD) for z in (-0.97, -0.27)]
        for i in range(4):
            for j in range(6):
                dabba(-0.189 + i * 0.126, 0.766, -0.900 + j * 0.112, C[(i * 2 + j * 3) % 5], 0 < i < 3 and 0 < j < 5)
        for s in (1, -1):
            [dabba(s * (0.33 + 0.0 * k), 0.70, 0.235 - 0.12 * k, C[(k + (s > 0) * 2) % 5]) for k in range(2)]
            md.add(tube([(s * 0.285, 0.932, 0.16), (s * 0.33, 0.925, 0.17)], 0.005, 5), CHR)
    return md
