"""An open sports boat with an outboard, painted like the city's cabs, and the wooden launch that carries people across the harbour. The origin sits on the waterline amidships"""

import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ckit import *
import atlas

SK = lambda um, r=0.22, keep=0: Mat((1, 1, 1), r, 0, SKIN, 0, um, keep)
VIN = Mat('#ece7da', 0.55, l='plain')
VIND = Mat('#1a1a1b', 0.55, l='plain')
VINY = Mat('#e0a512', 0.5, l='plain')
STN = Mat('#cfd4d7', 0.16, 0.95)
ROPE = Mat('#cfc3a2', 0.95, l='plain')
BLK = Mat('#101012', 0.5, l='plain')
GEL = Mat('#e9e6dc', 0.32, l='plain')


def cleat(md, x, y, z, yaw=0, m=STN):
    q = T(x, y, z) @ rot('Y', yaw)
    md.add(
        xf(
            tube(
                spline([(0, 0.045, -0.085), (0, 0.050, -0.04), (0, 0.045, 0), (0, 0.050, 0.04), (0, 0.045, 0.085)], 3),
                [0.006] + [0.011] * 11 + [0.006],
                8,
            ),
            q,
        ),
        m,
    )
    [md.add(xf(box(-0.012, 0, s * 0.03 - 0.012, 0.012, 0.045, s * 0.03 + 0.012, 0.004, 1), q), m) for s in (1, -1)]
    md.add(xf(box(-0.022, -0.002, -0.055, 0.022, 0.006, 0.055, 0.004, 1), q), m)


def coil(md, x, y, z, r, n=4, m=ROPE, h=0.022):
    P = [
        (x + math.cos(a) * (r - 0.012 * (i % 9) * 0.3), y + h * 0.5 + h * (i / 22) * 0.9, z + math.sin(a) * (r - 0.012 * (i % 7) * 0.3))
        for i, a in enumerate([k / 22 * 2 * PI for k in range(22 * n)])
    ]
    md.add(tube(P, h * 0.52, 6), m)


#        z      keel   chine-x chine-y sheer-x sheer-y flare
SST = [
    (-2.75, -0.42, 0.98, -0.02, 1.10, 0.70, 0.030),
    (-1.70, -0.44, 1.02, -0.02, 1.15, 0.70, 0.032),
    (-0.40, -0.44, 1.02, 0.00, 1.17, 0.72, 0.032),
    (0.85, -0.40, 0.92, 0.06, 1.12, 0.77, 0.018),
    (1.75, -0.28, 0.70, 0.16, 0.97, 0.83, -0.012),
    (2.45, -0.08, 0.43, 0.29, 0.72, 0.89, -0.035),
    (2.95, 0.18, 0.20, 0.44, 0.45, 0.94, -0.035),
    (3.22, 0.52, 0.07, 0.63, 0.17, 0.965, -0.015),
    (3.31, 0.78, 0.02, 0.80, 0.05, 0.975, 0),
]


def ss(z):
    lo, hi = 0.0, len(SST) - 1.0
    for _ in range(26):
        m = (lo + hi) / 2
        if cat(SST, m)[0] < z:
            lo = m
        else:
            hi = m
    return cat(SST, (lo + hi) / 2)


def speed():
    R = atlas.SPEED
    US, UD, UBO, UTR, UT, UDA, UC = [atlas.at(R, n) for n in ('side', 'deck', 'bottom', 'transom', 'text', 'dash', 'cowl')]
    md = Model()
    SIDE = SK(lambda p, n: US(p[2], p[1]))
    BOT = SK(lambda p, n: UBO(p[2], math.copysign(abs(p[0]) * 1.02, 1)), 0.34)
    DECK = SK(lambda p, n: UD(p[2], p[0]), 0.36)
    TR = SK(lambda p, n: UTR(-p[0], p[1]))
    COWL = SK(lambda p, n: UC(p[2], p[1]), 0.18)
    # hull: vee bottom, hard chine, flared topsides
    ts = [i * 0.25 for i in range(4 * (len(SST) - 1) + 1)]
    rows = []
    NB, NT = 4, 6
    for t in ts:
        z, k, cx, cy, sx, sy, fl = cat(SST, t)
        H = (
            [(cx * i / NB, k + (cy - k) * (i / NB) ** 1.06) for i in range(NB + 1)]
            + [(cx + 0.045 * min(1, cx / 0.4), cy + 0.010)]
            + [
                (
                    cx + 0.045 * min(1, cx / 0.4) + (sx - cx - 0.045 * min(1, cx / 0.4)) * (j / NT) + fl * math.sin(j / NT * PI),
                    cy + 0.010 + (sy - cy - 0.010) * (j / NT),
                )
                for j in range(1, NT + 1)
            ]
        )
        rows.append([(x, y, z) for x, y in H[::-1]] + [(-x, y, z) for x, y in H[1:]])
    B = grid(rows)
    n = len(rows[0])
    for f in B.faces:
        c = f.calc_center_median()
        s = ss(c.z)
        f.material_index = 1 if c.y < s[3] + 0.004 else 0
    for s in (1, -1):  # the name, readable from both sides
        q = take(
            keepN(B) if not B.verts.layers.float_vector.get('N') else B,
            carve(B, [(-0.26, 0.285), (1.62, 0.36), (1.62, 0.62), (-0.26, 0.545)], 'x', side(s, 0.3)),
        )
        md.add(
            q,
            SK(
                (
                    lambda s: lambda p, n: UT(
                        ((1.62 - p[2]) if s > 0 else (p[2] + 0.26)) + 0.02, 0.19 + (p[1] - (0.418 + (p[2] + 0.26) * 0.040))
                    )
                )(s)
            ),
            180,
            'N',
        )
    md.add(B, [SIDE, BOT], 40)
    z = -2.75
    s = ss(z)
    P = [(x, y) for x, y, _ in rows[0]]
    b = new()
    vs = [b.verts.new((x, y, z)) for x, y in P]
    b.faces.new(vs)
    bmesh.ops.recalc_face_normals(b, faces=b.faces[:])
    if b.faces[:][0].normal.z > 0:
        bmesh.ops.reverse_faces(b, faces=b.faces[:])
    md.add(b, TR, 20)
    for sd in (1, -1):  # spray rails
        for fr in (0.40, 0.72):
            md.add(
                sweep(
                    [
                        (sd * ss(z)[2] * fr, ss(z)[1] + (ss(z)[3] - ss(z)[1]) * fr**1.06 - 0.006, z)
                        for z in [-2.72 + i * 0.30 for i in range(17)]
                    ],
                    [(-0.026, 0.004), (0.026, 0.010), (0.024, -0.018)],
                ),
                BOT,
                20,
            )
        md.add(
            tube(
                [(sd * (ss(z)[4] + 0.004), ss(z)[5] - 0.004, z) for z in [-2.75 + i * 0.225 for i in range(27)]]
                + [(sd * 0.05, 0.975, 3.315)],
                0.026,
                8,
            ),
            RUB,
        )
        md.add(tube([(sd * (ss(z)[4] + 0.026), ss(z)[5] - 0.004, z) for z in [-2.73 + i * 0.235 for i in range(25)]], 0.0075, 6), VINY)
    # side decks, coaming, inside skin
    for sd in (1, -1):
        rows = []
        for z in [-2.75 + i * 0.215 for i in range(21)]:
            _, _, _, _, sx, sy, _ = ss(z)
            rows.append(
                [
                    (sd * x, y, z)
                    for x, y in (
                        (sx, sy),
                        (sx + 0.004, sy + 0.022),
                        (sx - 0.018, sy + 0.040),
                        (sx - 0.155, sy + 0.046),
                        (sx - 0.185, sy + 0.040),
                        (sx - 0.200, sy + 0.012),
                        (sx - 0.205, sy - 0.10),
                        (sx - 0.225, 0.34),
                        (sx - 0.245, 0.09),
                        (sx - 0.30, 0.052),
                    )
                ]
            )
        md.add(grid(rows), DECK, 42)
    b = grid([[(x * (ss(z)[4] - 0.29), 0.05, z) for x in (-1, -0.5, 0, 0.5, 1)] for z in [-2.18 + i * 0.33 for i in range(12)]])
    for f in b.faces:
        if f.normal.y < 0:
            f.normal_flip()
    md.add(b, DECK, 20)
    # foredeck with its crown, hatch, breasthook
    rows = []
    for z in [1.40 + i * 0.12 for i in range(16)] + [3.29]:
        _, _, _, _, sx, sy, _ = ss(z)
        rows.append(
            [
                (sx * x, sy + 0.018 * min(1, (1 - abs(x)) * 14) + 0.085 * (1 - x * x) * min(1, sx), z)
                for x in (1, 0.985, 0.96, 0.8, 0.6, 0.35, 0, -0.35, -0.6, -0.8, -0.96, -0.985, -1)
            ]
        )
    F = keepN(grid(rows))
    for f in F.faces:
        if f.normal.y < 0:
            f.normal_flip()
    F.normal_update()
    l = F.verts.layers.float_vector['N']
    for v in F.verts:
        v[l] = v.normal
    gapline(md, F, rnd([(-0.24, 1.92), (0.24, 1.92), (0.20, 2.40), (-0.20, 2.40)], 0.05), 'y', lambda f: True, 0.006, 0.007)
    px, pz, py = probe(F)
    md.add(F, DECK, 180, 'N')
    md.add(xf(box(-0.030, 0, -0.014, 0.030, 0.012, 0.014, 0.004, 1), T(0, py(0, 2.36), 2.36)), STN)
    b = new()
    sx, sy = ss(1.40)[4:6]
    P = [
        (sx - 0.02, sy + 0.03),
        (sx * 0.6, sy + 0.075),
        (0, sy + 0.10),
        (-sx * 0.6, sy + 0.075),
        (-sx + 0.02, sy + 0.03),
        (-sx + 0.27, 0.05),
        (sx - 0.27, 0.05),
    ]
    b.faces.new([b.verts.new((x, y, 1.40)) for x, y in P])
    bmesh.ops.recalc_face_normals(b, faces=b.faces[:])
    if b.faces[:][0].normal.z > 0:
        bmesh.ops.reverse_faces(b, faces=b.faces[:])
    md.add(b, GEL, 20)
    # dash: a moulded shelf, a dark panel with clocks, wheel, throttle box, glove tray
    zb = 1.40
    md.add(
        sweep(
            [(-0.93, 0.80, 1.24), (0.93, 0.80, 1.24)],
            [(-0.20, 0.085), (0.14, 0.10), (0.17, 0.02), (0.17, -0.16), (-0.10, -0.16), (-0.22, -0.06)],
            side=(0, 0, 1),
        ),
        VIND,
        45,
    )
    m = T(-0.45, 0.79, 1.030) @ rot('X', -0.42)
    f = new()
    w, h = 0.40, 0.150
    f.faces.new([f.verts.new(p) for p in ((w, -h, 0), (-w, -h, 0), (-w, h, 0), (w, h, 0))][::-1])
    xf(f, m)
    bmesh.ops.recalc_face_normals(f, faces=f.faces[:])
    if f.faces[:][0].normal.z > 0:
        bmesh.ops.reverse_faces(f, faces=f.faces[:])
    mi = m.inverted()
    md.add(f, Mat((1, 1, 1), 0.35, 0, GLOW, 0, lambda p, n: (lambda q: UDA((w - q.x) * 1.06, 0.03 + (q.y + h) * 1.24))(mi @ V(p))), 20)
    md.add(xf(box(-w - 0.02, -h - 0.02, 0.004, w + 0.02, h + 0.02, 0.06, 0.015, 2), m), BLK)
    m = T(-0.45, 0.70, 0.90) @ rot('X', -0.62)
    md.add(
        xf(tube([(math.cos(i / 26 * 2 * PI) * 0.175, math.sin(i / 26 * 2 * PI) * 0.175, 0) for i in range(26)], 0.013, 8, True), m), VIND
    )
    md.add(xf(lathe([(0, -0.02), (0.045, -0.016), (0.050, 0.012), (0, 0.02)], 16, m), M.Identity(4)), BLK)
    [
        md.add(
            xf(tube([(math.cos(a) * 0.03, math.sin(a) * 0.03, 0), (math.cos(a) * 0.17, math.sin(a) * 0.17, 0)], [0.012, 0.008], 7), m), STN
        )
        for a in (PI / 2, PI * 7 / 6, PI * 11 / 6)
    ]
    md.add(tube([(-0.45, 0.70, 0.90), (-0.45, 0.77, 1.06)], 0.024, 8), BLK)
    md.add(box(-0.92, 0.46, 0.40, -0.86, 0.70, 0.66, 0.015, 2), BLK)
    md.add(tube([(-0.845, 0.60, 0.53), (-0.835, 0.74, 0.60)], 0.010, 7), STN)
    md.add(xf(box(-0.022, -0.02, -0.035, 0.022, 0.02, 0.035, 0.012, 2), T(-0.832, 0.755, 0.607)), RUB)
    # windscreen: one sheet of smoked acrylic bent round the crew, stainless edge
    A = spline(
        [
            (1.02, 0.745, 0.62),
            (0.98, 0.80, 1.05),
            (0.80, 0.875, 1.42),
            (0.42, 0.925, 1.60),
            (0, 0.94, 1.65),
            (-0.42, 0.925, 1.60),
            (-0.80, 0.875, 1.42),
            (-0.98, 0.80, 1.05),
            (-1.02, 0.745, 0.62),
        ],
        4,
    )
    G_ = []
    for k in range(5):
        q = k / 4
        G_.append([(p.x * (1 - 0.10 * q), p.y + (0.38 - 0.10 * max(0, (1.0 - p.z)) * 1.6) * q, p.z - 0.30 * q) for p in A])
    g = keepN(grid(G_))
    md.add(g, GLASS, 180, 'N')
    md.add(tube(G_[-1], 0.011, 8), STN)
    md.add(tube(G_[0], 0.012, 8), BLK)
    [md.add(tube([G_[k][i] for k in range(5)], 0.009, 6), STN) for i in (0, 8, 24, 32)]

    # seats, bench, upholstery in strips; engine well
    def pad(x0, x1, y0, y1, z0, z1, m1=VIN, n=3, mt=None):
        for i in range(n):
            a = x0 + (x1 - x0) * i / n + 0.004
            b = x0 + (x1 - x0) * (i + 1) / n - 0.004
            q = box(a, y0, z0, b, y1, z1, 0.022, 3)
            md.add(xf(q, mt) if mt else q, VINY if n == 3 and i == 1 else m1)

    for x in (-0.45, 0.45):
        md.add(lathe([(0.16, 0.05), (0.15, 0.07), (0.045, 0.09), (0.045, 0.36), (0.13, 0.40)], 18, T(x, 0, 0.12) @ AX['y']), STN)
        md.add(box(x - 0.25, 0.40, -0.13, x + 0.25, 0.47, 0.37, 0.03, 2), VIND)
        pad(x - 0.24, x + 0.24, 0.46, 0.55, -0.11, 0.36)
        m = T(0, 0.52, -0.10) @ rot('X', -0.16)
        md.add(xf(box(x - 0.255, 0.0, -0.085, x + 0.255, 0.56, -0.02, 0.03, 3, (0.9, 1)), m), VIND)
        pad(x - 0.235, x + 0.235, 0.03, 0.52, -0.03, 0.045, VIN, 3, m)
        [
            md.add(tube(spline([(x + s * 0.255, 0.60, -0.10), (x + s * 0.285, 0.70, 0.0), (x + s * 0.285, 0.70, 0.20)], 3), 0.018, 8), VIND)
            for s in (1, -1)
        ]
    md.add(box(-0.88, 0.05, -2.02, 0.88, 0.42, -1.46, 0.02, 1), GEL)
    pad(-0.87, 0.87, 0.42, 0.52, -1.98, -1.44, VIN, 5)
    m = T(0, 0.50, -1.98) @ rot('X', -0.12)
    pad(-0.87, 0.87, 0.0, 0.42, -0.06, 0.03, VIN, 5, m)
    md.add(box(-0.90, 0.05, -2.24, 0.90, 0.74, -2.06, 0.03, 2), GEL)
    md.add(box(-0.48, 0.40, -2.74, 0.48, 0.56, -2.24, 0.03, 2), GEL)
    [md.add(box(min(s * 0.50, s * 0.93), 0.20, -2.73, max(s * 0.50, s * 0.93), 0.742, -2.22, 0.03, 2), GEL) for s in (1, -1)]
    # arch with the riding light, bow rail, cleats, fenders, rope, a boat hook
    for s in (1, -1):
        P = spline(
            [(s * 0.99, 0.75, -1.62), (s * 0.985, 1.20, -1.45), (s * 0.93, 1.60, -1.22), (s * 0.70, 1.80, -1.06), (0, 1.845, -1.0)], 6
        )
        md.add(tube(P, 0.022, 10), STN)
        P = spline([(s * 0.99, 0.755, -0.78), (s * 0.985, 1.10, -0.88), (s * 0.945, 1.45, -1.04), (s * 0.93, 1.60, -1.22)], 5)
        md.add(tube(P, 0.019, 8), STN)
        [
            md.add(lathe([(0.045, 0), (0.045, 0.012), (0.024, 0.018)], 12, T(s * 0.99, ss(z)[5] + 0.044, z) @ AX['y']), STN)
            for z in (-1.62, -0.78)
        ]
        P = spline(
            [(s * 0.92, 0.86, 1.62), (s * 0.86, 1.08, 1.82), (s * 0.70, 1.14, 2.35), (s * 0.40, 1.185, 2.92), (s * 0.10, 1.20, 3.20)], 5
        )
        md.add(tube(P, 0.0145, 8), STN)
        for zq, xq in ((2.05, 0.79), (2.62, 0.565)):
            md.add(tube([(s * xq * 0.985, ss(zq)[5] + 0.02, zq), (s * xq * 0.985, 1.145 + (zq - 2.3) * 0.055, zq)], 0.011, 7), STN)
        for z in (-2.45, -0.25, 1.72):
            cleat(md, s * (ss(z)[4] - 0.085 if z < 1 else ss(z)[4] * 0.86), ss(z)[5] + (0.046 if z < 1 else 0.052), z)
        md.add(
            lathe(
                [
                    (0, -0.31),
                    (0.05, -0.30),
                    (0.105, -0.23),
                    (0.115, -0.10),
                    (0.115, 0.10),
                    (0.105, 0.23),
                    (0.05, 0.30),
                    (0.03, 0.34),
                    (0, 0.345),
                ],
                16,
                T(s * 1.285, 0.33, -1.05) @ AX['y'],
            ),
            Mat('#f1efe8', 0.45, l='plain'),
        )
        md.add(lathe([(0.116, -0.05), (0.1165, 0.05)], 16, T(s * 1.285, 0.33, -1.05) @ AX['y']), Mat('#d79a12', 0.45, l='plain'))
        md.add(tube(spline([(s * 1.285, 0.67, -1.05), (s * 1.20, 0.785, -1.05), (s * 1.07, 0.775, -1.05)], 3), 0.008, 6), ROPE)
    md.add(tube([(0.10, 1.20, 3.20), (0, 1.205, 3.225), (-0.10, 1.20, 3.20)], 0.0145, 8), STN)
    cleat(md, 0, ss(2.95)[5] + 0.035, 2.86)
    coil(md, 0, ss(2.60)[5] + 0.055, 2.60, 0.13, 3)
    md.add(lathe([(0.012, 0), (0.012, 0.30), (0.022, 0.305), (0.022, 0.335)], 10, T(0, 1.86, -1.0) @ AX['y']), STN)
    md.add(
        lathe([(0.020, 0.335), (0.028, 0.35), (0.028, 0.385), (0.016, 0.40), (0, 0.402)], 14, T(0, 1.86, -1.0) @ AX['y']),
        Mat('#fff6e6', 0.2, 0, LAMP, 6, keep=1),
    )
    for s, mt in ((1, Mat('#ff1a12', 0.2, 0, LAMP, 1, keep=1)), (-1, Mat('#10ff50', 0.2, 0, LAMP, 2, keep=1))):
        md.add(xf(box(-0.03, 0, -0.035, 0.03, 0.045, 0.035, 0.012, 2), T(s * 0.10, ss(3.02)[5] + 0.025, 3.02) @ rot('Y', s * 0.5)), mt)
    md.add(tube([(-0.985, 0.80, -0.9), (-0.985, 0.80, 0.55)], 0.012, 7), Mat('#c98a2a', 0.5, l='wood'))
    md.add(box(0.52, 0.055, -1.40, 0.86, 0.33, -1.08, 0.03, 2), Mat('#c33a1c', 0.5, l='plain'))
    md.add(box(0.50, 0.325, -1.42, 0.88, 0.365, -1.06, 0.015, 2), Mat('#f1efe8', 0.5, l='plain'))
    coil(md, -0.62, 0.055, -1.18, 0.14, 4)

    # outboard: cowling, swivel bracket, leg, plate, gear case, propeller
    def ell(y, a, b, zc, n=26, e=2.6):
        return [
            (
                math.copysign(abs(math.cos(t)) ** (2 / e), math.cos(t)) * a,
                y,
                zc + math.copysign(abs(math.sin(t)) ** (2 / e), math.sin(t)) * b,
            )
            for t in [i / n * 2 * PI for i in range(n)]
        ]

    zc = -3.13
    C = grid(
        [
            ell(y, a, b, zc + d)
            for y, a, b, d in (
                (0.56, 0.15, 0.24, 0),
                (0.58, 0.185, 0.285, 0),
                (0.70, 0.215, 0.325, -0.005),
                (0.88, 0.222, 0.335, -0.015),
                (1.04, 0.212, 0.320, -0.03),
                (1.16, 0.185, 0.275, -0.05),
                (1.225, 0.13, 0.20, -0.065),
                (1.245, 0.05, 0.09, -0.07),
            )
        ],
        close=True,
        caps=True,
    )
    md.add(keepN(C), COWL, 180, 'N')
    md.add(
        grid([ell(y, a, b, zc + 0.0) for y, a, b in ((0.575, 0.192, 0.293), (0.598, 0.196, 0.297), (0.612, 0.192, 0.293))], close=True),
        RUB,
        60,
    )
    md.add(box(-0.07, 1.02, zc + 0.27, 0.07, 1.10, zc + 0.315, 0.02, 2), BLK)
    md.add(
        grid(
            [
                ell(y, a, b, zc + d, 18, 2.2)
                for y, a, b, d in (
                    (0.57, 0.135, 0.215, 0.0),
                    (0.40, 0.105, 0.175, 0.01),
                    (0.10, 0.075, 0.150, 0.02),
                    (-0.12, 0.062, 0.150, 0.02),
                    (-0.30, 0.046, 0.135, 0.01),
                    (-0.40, 0.050, 0.140, 0.0),
                )
            ],
            close=True,
            caps=True,
        ),
        Mat('#17181a', 0.35),
        60,
    )
    md.add(box(-0.13, -0.135, zc - 0.30, 0.13, -0.122, zc + 0.17, 0.004, 1, (1, 1)), Mat('#17181a', 0.35))
    md.add(
        lathe(
            [(0, 0.24), (0.030, 0.21), (0.062, 0.10), (0.070, -0.02), (0.060, -0.17), (0.045, -0.24), (0, -0.245)],
            16,
            T(0, -0.43, zc - 0.02),
        ),
        Mat('#17181a', 0.35),
    )
    md.add(
        grid(
            [
                [(x, y, z) for x, z in ((-0.010, zc + 0.10 + d), (0.010, zc + 0.10 + d), (0.006, zc - 0.16), (-0.006, zc - 0.16))]
                for y, d in ((-0.44, 0.0), (-0.58, -0.03), (-0.68, -0.10))
            ],
            close=True,
            caps=True,
        ),
        Mat('#17181a', 0.35),
        30,
    )
    for k in range(3):
        a = k * 2 * PI / 3
        r = []
        for t, ch, tw in ((0.045, 0.10, 0.9), (0.10, 0.15, 0.75), (0.155, 0.15, 0.62), (0.190, 0.09, 0.5)):
            r.append(
                [
                    (
                        math.cos(a) * t - math.sin(a) * u * math.cos(tw),
                        math.sin(a) * t + math.cos(a) * u * math.cos(tw),
                        u * math.sin(tw) + q,
                    )
                    for u, q in ((-ch / 2, -0.002), (0, -0.006), (ch / 2, -0.002), (ch / 2, 0.002), (0, 0.006), (-ch / 2, 0.002))
                ]
            )
        md.add(xf(grid(r, close=True, caps=True), T(0, -0.43, zc - 0.30)), STN, 50)
    md.add(lathe([(0.045, -0.07), (0.050, 0.02), (0.046, 0.06), (0, 0.065)], 14, T(0, -0.43, zc - 0.30)), STN)
    for s in (1, -1):
        md.add(box(s * 0.12 - 0.018, 0.22, -2.90, s * 0.12 + 0.018, 0.74, -2.72, 0.01, 1), BLK)
        md.add(tube([(s * 0.12, 0.30, -2.84), (s * 0.05, 0.44, -2.98)], 0.022, 8), STN)
    md.add(tube([(-0.13, 0.62, -2.86), (0.13, 0.62, -2.86)], 0.028, 10), STN)
    md.add(tube(spline([(0.05, 0.72, -2.86), (0.20, 0.80, -2.70), (0.30, 0.62, -2.40), (0.32, 0.50, -2.26)], 5), 0.024, 8), BLK)
    md.add(tube(spline([(-0.04, 0.70, -2.86), (-0.16, 0.76, -2.66), (-0.26, 0.60, -2.38)], 5), 0.016, 7), BLK)
    md.info = dict(L=3.3)
    return md


#        z     keel   bilge-x bilge-y sheer-x sheer-y : a round-bilged wooden hull, planked fore and aft
LST = [
    (-6.05, -0.10, 0.92, 0.14, 1.32, 1.30),
    (-5.2, -0.52, 1.26, -0.12, 1.57, 1.20),
    (-3.0, -0.84, 1.54, -0.36, 1.80, 1.08),
    (0, -0.90, 1.62, -0.42, 1.87, 1.04),
    (2.6, -0.86, 1.42, -0.34, 1.77, 1.16),
    (4.4, -0.66, 0.92, -0.10, 1.36, 1.38),
    (5.6, -0.26, 0.40, 0.28, 0.78, 1.60),
    (6.25, 0.46, 0.11, 0.84, 0.28, 1.75),
    (6.55, 1.50, 0.02, 1.64, 0.05, 1.85),
]


def ls(z):
    lo, hi = 0.0, len(LST) - 1.0
    for _ in range(26):
        m = (lo + hi) / 2
        if cat(LST, m)[0] < z:
            lo = m
        else:
            hi = m
    return cat(LST, (lo + hi) / 2)


def lsec(q, n=5):  # half section keel to sheer
    z, k, bx, by, sx, sy = q
    return [
        (p.x, p.y)
        for p in spline(
            [(0, k, 0), (bx * 0.52, k + (by - k) * 0.30, 0), (bx, by, 0), (bx + (sx - bx) * 0.72, by + (sy - by) * 0.40, 0), (sx, sy, 0)], n
        )
    ]


def lx(z, y):  # half breadth at a height
    P = lsec(ls(z), 8)
    for a, b in zip(P, P[1:]):
        if a[1] <= y <= b[1]:
            return a[0] + (b[0] - a[0]) * (y - a[1]) / max(1e-6, b[1] - a[1])
    return P[-1][0]


TEAK = Mat('#a87b4c', 0.72, l='wood')
PLK = Mat('#8d6b46', 0.82, l='wood')
BLUE = Mat('#1d5fa8', 0.5, l='wood')
WHT = Mat('#ece8da', 0.5, l='wood')
GRN = Mat('#2f8a5c', 0.5, l='wood')
RED = Mat('#a5301f', 0.55, l='wood')
IRON = Mat('#5d5148', 0.75, 0.5)
TYRE = Mat('#19191a', 0.93, l='plain')
BUOY = Mat('#e4541c', 0.6, l='plain')


def ringt(md, x, y, z, ax, R, r, m, seg=18, t=8):
    md.add(
        xf(
            tube([(math.cos(i / seg * 2 * PI) * R, math.sin(i / seg * 2 * PI) * R, 0) for i in range(seg)], r, t, True), T(x, y, z) @ AX[ax]
        ),
        m,
    )


def launch():
    R = atlas.LAUNCH
    US, UB, UF, UN, UC, UP = [atlas.at(R, n) for n in ('side', 'bottom', 'fascia', 'name', 'cab', 'plate')]
    md = Model()
    SIDE = SK(lambda p, n: US(p[2], p[1]), 0.46, 1)
    BOT = SK(lambda p, n: UB(p[2], math.copysign(abs(p[0]) * 0.5 + max(0, p[1] + 0.9) * 0.35, 1)), 0.6, 1)
    ts = [i * 0.25 for i in range(4 * (len(LST) - 1) + 1)]
    rows = []
    for t in ts:
        q = cat(LST, t)
        H = lsec(q)
        rows.append([(x, y, q[0]) for x, y in H[::-1]] + [(-x, y, q[0]) for x, y in H[1:]])
    B = keepN(grid(rows))
    for s in (1, -1):  # name on both bows
        md.add(
            take(B, carve(B, [(2.35, 0.60), (4.72, 0.88), (4.72, 1.27), (2.35, 0.985)], 'x', side(s, 0.3))),
            SK(
                (
                    lambda s: lambda p, n: UN(
                        ((4.72 - p[2]) if s > 0 else (p[2] - 2.35)) * 1.05 + 0.06, 0.24 + (p[1] - (0.79 + (p[2] - 2.35) * 0.120))
                    )
                )(s),
                0.46,
                1,
            ),
            180,
            'N',
        )
    for f in B.faces:
        f.material_index = 1 if f.calc_center_median().y < 0.06 else 0
    md.add(B, [SIDE, BOT], 50, 'N')
    b = new()
    b.faces.new([b.verts.new(p) for p in rows[0]])
    bmesh.ops.recalc_face_normals(b, faces=b.faces[:])
    if b.faces[:][0].normal.z > 0:
        bmesh.ops.reverse_faces(b, faces=b.faces[:])
    md.add(b, SK(lambda p, n: US(-6.2 + p[0] * 0.9, p[1]), 0.46, 1), 20)
    # stem, keel, rubbing strakes, cap rail
    md.add(
        sweep(
            [(0, cat(LST, t)[1] - 0.03, cat(LST, t)[0]) for t in [i * 0.5 for i in range(2, 17)]],
            [(-0.05, 0.05), (0.05, 0.05), (0.045, -0.09), (-0.045, -0.09)],
        ),
        PLK,
        20,
    )
    md.add(box(-0.07, 1.55, 6.42, 0.07, 2.02, 6.60, 0.03, 2), PLK)
    ZS = [-6.05 + i * 0.42 for i in range(30)] + [6.50]
    for s in (1, -1):
        md.add(
            sweep(
                [(s * (ls(z)[4] + 0.005), ls(z)[5] + 0.02, z) for z in ZS], [(-0.10, -0.02), (0.055, -0.02), (0.055, 0.045), (-0.10, 0.045)]
            ),
            TEAK,
            20,
        )
        md.add(
            sweep(
                [(s * (lx(z, ls(z)[5] - 0.30) + 0.02), ls(z)[5] - 0.30, z) for z in ZS[:-1]],
                [(-0.02, -0.05), (0.045, -0.035), (0.045, 0.035), (-0.02, 0.05)],
            ),
            BLUE,
            20,
        )
        # inside skin and ribs
        g = grid([[(s * (lx(z, y) - 0.075), y, z) for y in (ls(z)[5] + 0.01, 0.85, 0.52)] for z in ZS[1:27]])
        for f in g.faces:
            if f.normal.x * s > 0:
                f.normal_flip()
        md.add(g, GRN, 40)
        for z in [-5.0 + i * 0.62 for i in range(17)]:
            md.add(tube([(s * (lx(z, 0.50) - 0.10), 0.50, z), (s * (lx(z, ls(z)[5]) - 0.10), ls(z)[5] - 0.01, z)], 0.030, 4), PLK)

    # deck planks, fore deck, after deck
    def deck(z0, z1, y, m, in_=0.09, n=None):
        w = 0.17
        k = int((lx(0, 0.6) * 2) / w)
        for i in range(-k // 2, k // 2 + 1):
            x0, x1 = i * w + 0.004, (i + 1) * w - 0.004
            Z = [z0 + (z1 - z0) * j / 24 for j in range(25)]
            ok = [z for z in Z if max(abs(x0), abs(x1)) < lx(z, y) - in_ + 0.02]
            if len(ok) > 1:
                q = box(x0, y - 0.045, ok[0], x1, y, ok[-1], 0.004, 1)
                md.add(q, m, 20)

    deck(-5.7, 4.2, 0.50, PLK)
    rows = []
    for z in [4.0 + i * 0.25 for i in range(10)] + [6.42]:
        q = ls(z)
        rows.append([(x * (q[4] - 0.05), q[5] - 0.02 + 0.05 * (1 - x * x) * min(1, q[4]), z) for x in (1, 0.5, 0, -0.5, -1)])
    g = grid(rows)
    for f in g.faces:
        if f.normal.y < 0:
            f.normal_flip()
    md.add(g, BLUE, 40)
    q = ls(4.0)
    g = new()
    g.faces.new(
        [
            g.verts.new(p)
            for p in (
                (q[4] - 0.06, q[5] - 0.02, 4.0),
                (-q[4] + 0.06, q[5] - 0.02, 4.0),
                (-lx(4.0, 0.5) + 0.09, 0.5, 4.0),
                (lx(4.0, 0.5) - 0.09, 0.5, 4.0),
            )
        ]
    )
    if g.faces[:][0].normal.z > 0:
        bmesh.ops.reverse_faces(g, faces=g.faces[:])
    md.add(g, WHT, 20)
    # samson posts, grapnel, warp, marigolds at the stem
    for s in (1, -1):
        md.add(box(s * 0.22 - 0.055, 1.50, 4.95, s * 0.22 + 0.055, 1.98, 5.06, 0.012, 1), TEAK)
    md.add(box(-0.40, 1.74, 4.965, 0.40, 1.83, 5.045, 0.012, 1), TEAK)
    coil(md, 0.35, 1.52, 4.45, 0.20, 4, ROPE, 0.036)
    A = T(-0.42, 1.56, 4.55) @ rot('Y', 0.5) @ rot('X', 1.35)
    md.add(xf(tube([(0, -0.36, 0), (0, 0.36, 0)], 0.022, 7), A), IRON)
    [
        md.add(
            xf(
                tube(
                    spline(
                        [(0, -0.34, 0), (math.cos(a) * 0.13, -0.36, math.sin(a) * 0.13), (math.cos(a) * 0.22, -0.20, math.sin(a) * 0.22)], 3
                    ),
                    [0.020] * 6 + [0.008],
                    6,
                ),
                A,
            ),
            IRON,
        )
        for a in (0, PI / 2, PI, PI * 1.5)
    ]
    MG = Mat('#ef8a12', 0.95, l='grass')
    [
        md.add(
            xf(
                lathe([(0, -0.045), (0.035, -0.03), (0.045, 0), (0.035, 0.03), (0, 0.045)], 7),
                T(
                    math.sin(t) * 0.20,
                    2.0 - 0.42 * math.sin(t * 0.5 + 0.25) ** 2 - abs(math.cos(t)) * 0.02,
                    6.52 - 0.12 * (1 - math.cos(t)),
                ),
            ),
            MG,
        )
        for t in [(-1 + i / 8) * PI * 0.95 for i in range(17)]
    ]
    # posts, canopy deck with painted edge, stanchions and rails
    Z0, Z1, XR, YR = -5.15, 3.95, 1.98, 2.56
    PZ = (-4.9, -3.1, -1.3, 0.5, 2.1)
    for s in (1, -1):
        for z in PZ:
            md.add(box(s * (ls(z)[4] - 0.10) - 0.04, ls(z)[5], z - 0.04, s * (ls(z)[4] - 0.10) + 0.04, YR - 0.08, z + 0.04, 0.008, 1), WHT)
            md.add(tube([(s * (ls(z)[4] - 0.10), YR - 0.45, z), (s * (ls(z)[4] - 0.10), YR - 0.10, z + 0.34)], 0.022, 5), BLUE)
        md.add(box(s * (XR - 0.10) - 0.05, YR - 0.14, Z0 + 0.05, s * (XR - 0.10) + 0.05, YR - 0.05, Z1 - 0.4, 0.008, 1), PLK)
    O = rrect(XR, Z1, Z0, 0.55, 5, 6, 3)
    n = len(O)

    def slab(y0, y1, o, m, sm=30):
        md.add(grid([[(x * (1 + o / XR), y, z + (o if z > 0 else -o)) for x, z in O] for y in (y0, y1)], close=True, caps=True), m, sm)

    slab(YR - 0.05, YR + 0.0, 0, PLK)
    for i in range(int(2 * XR / 0.19) + 1):
        x0 = -XR + i * 0.19 + 0.004
        x1 = min(XR, x0 + 0.182)
        mx = max(abs(x0), abs(x1))
        cut = max(0, mx - (XR - 0.55))
        d = 0.55 - math.sqrt(max(0, 0.55**2 - cut * cut))
        md.add(box(x0, YR, Z0 + d + 0.02, x1, YR + 0.022, Z1 - d - 0.02, 0.004, 1), PLK if i % 7 else TEAK, 20)
    per = [0]
    for i in range(n):
        a, b_ = O[i], O[(i + 1) % n]
        per.append(per[-1] + math.hypot(b_[0] - a[0], b_[1] - a[1]))
    g = new()
    for i in range(n):
        a, b_ = O[i], O[(i + 1) % n]
        nx, nz = b_[1] - a[1], -(b_[0] - a[0])
        l = math.hypot(nx, nz) or 1
        if nx * (a[0] + b_[0]) + nz * (a[1] + b_[1] - (Z0 + Z1)) < 0:
            nx, nz = -nx, -nz
        f = g.faces.new(
            [
                g.verts.new(p)
                for p in (
                    (a[0] + nx / l * 0.012, YR - 0.20, a[1] + nz / l * 0.012),
                    (b_[0] + nx / l * 0.012, YR - 0.20, b_[1] + nz / l * 0.012),
                    (b_[0] + nx / l * 0.012, YR + 0.10, b_[1] + nz / l * 0.012),
                    (a[0] + nx / l * 0.012, YR + 0.10, a[1] + nz / l * 0.012),
                )
            ]
        )
        f.normal_update()
        if f.normal.x * nx + f.normal.z * nz < 0:
            f.normal_flip()
    md.add(
        g,
        SK(
            lambda p, n: UF(
                ((p[2] - Z0) if p[0] < 0 else (Z1 - p[2])) if abs(p[0]) > XR - 0.4 else 2.0 + (p[0] + XR) * 0.6,
                0.03 + (p[1] - YR + 0.20) * 1.0,
            ),
            0.5,
            1,
        ),
        20,
    )
    g2 = keepN(grid([[(x * 0.988, y, z * 0.996) for x, z in O] for y in (YR - 0.20, YR + 0.10)], close=True))
    bmesh.ops.reverse_faces(g2, faces=g2.faces[:])
    md.add(g2, WHT, 30)
    md.add(tube([(x, YR + 0.10, z) for x, z in O], 0.028, 6, True), BLUE)
    RZ = [(x * 0.965, z * 0.985) for x, z in O]
    for h, r in ((0.50, 0.013), (0.92, 0.020)):
        md.add(tube([(x, YR + h, z) for x, z in RZ], r, 6, True), Mat('#d9d6cc', 0.45, 0.3))
    acc = 0
    for i in range(n):
        a, b_ = RZ[i], RZ[(i + 1) % n]
        L = math.hypot(b_[0] - a[0], b_[1] - a[1])
        while acc < L:
            t = acc / L
            x = a[0] + (b_[0] - a[0]) * t
            z = a[1] + (b_[1] - a[1]) * t
            md.add(tube([(x, YR + 0.0, z), (x, YR + 0.92, z)], 0.015, 6), Mat('#d9d6cc', 0.45, 0.3))
            acc += 1.18
        acc -= L
    # benches below along the sides, above in rows; stair aft
    for s in (1, -1):
        for z0, z1 in ((-4.4, -0.1), (0.1, 1.95)):
            for i in range(3):
                x = s * (1.24 + i * 0.135)
                md.add(box(x - 0.06, 0.90, z0, x + 0.06, 0.93, z1, 0.006, 1), TEAK)
            for z in (z0 + 0.25, (z0 + z1) / 2, z1 - 0.25):
                md.add(box(s * 1.36 - 0.17, 0.50, z - 0.03, s * 1.36 + 0.17, 0.90, z + 0.03, 0.006, 1), BLUE)
        for z in (-3.0, -1.9, -0.8, 0.3, 1.4):
            for i in range(3):
                md.add(
                    box(
                        s * 0.42 if s > 0 else -1.62,
                        YR + 0.42,
                        z + i * 0.125,
                        1.62 if s > 0 else -0.42,
                        YR + 0.45,
                        z + i * 0.125 + 0.115,
                        0.006,
                        1,
                    ),
                    TEAK if i != 1 else BLUE,
                )
            for i in range(2):
                md.add(
                    box(
                        s * 0.42 if s > 0 else -1.62,
                        YR + 0.62 + i * 0.16,
                        z - 0.06 - i * 0.03,
                        1.62 if s > 0 else -0.42,
                        YR + 0.74 + i * 0.16,
                        z - 0.035 - i * 0.03,
                        0.006,
                        1,
                    ),
                    TEAK if i else BLUE,
                )
            for x in (0.50, 1.54):
                md.add(tube([(s * x, YR + 0.02, z + 0.30), (s * x, YR + 0.43, z + 0.30)], 0.016, 6), IRON)
                md.add(tube([(s * x, YR + 0.02, z - 0.02), (s * x, YR + 0.43, z - 0.02), (s * x, YR + 0.92, z - 0.10)], 0.016, 6), IRON)
    for i in range(9):
        y = 0.62 + i * 0.235
        z = -5.35 + i * 0.115
        md.add(box(0.55, y - 0.02, z - 0.09, 1.12, y + 0.01, z + 0.09, 0.006, 1), TEAK)
    for x in (0.54, 1.13):
        md.add(tube([(x, 0.50, -5.42), (x, YR + 0.02, -4.42)], 0.030, 5), BLUE)
        md.add(tube([(x, YR + 0.02, -4.42), (x, YR + 0.88, -4.30)], 0.018, 6), IRON)
    # engine box, exhaust, wheelhouse with its wheel, lamps, life rings, tyres
    md.add(box(-0.55, 0.50, -1.95, 0.55, 1.02, -0.45, 0.02, 2), GRN)
    md.add(box(-0.60, 1.02, -2.0, 0.60, 1.06, -0.40, 0.012, 1), TEAK)
    md.add(tube(spline([(0.30, 1.04, -1.7), (0.30, 1.5, -1.75), (0.30, 2.2, -1.75), (0.30, YR + 1.5, -1.75)], 3), 0.045, 9), IRON)
    md.add(tube([(0.30, YR + 1.48, -1.75), (0.30, YR + 1.60, -1.83)], 0.052, 9), IRON)
    CAB = SK(lambda p, n: UC(p[0] if abs(n[2]) > 0.5 else (p[2] - 3.0), p[1] - 0.50), 0.5, 1)
    zf, zr, xw = 3.72, 2.45, 0.98
    for x0, z0, x1, z1 in ((-xw, zf, xw, zf), (xw, zf, xw, zr), (-xw, zr, -xw, zf)):
        q = box(
            min(x0, x1) - (0.02 if x0 == x1 else 0),
            0.50,
            min(z0, z1) - (0.02 if z0 == z1 else 0),
            max(x0, x1) + (0.02 if x0 == x1 else 0),
            1.46,
            max(z0, z1) + (0.02 if z0 == z1 else 0),
            0.006,
            1,
        )
        md.add(q, CAB, 20)
        md.add(
            xf(
                box(0, 0, 0, 1, 1, 1, 0),
                T(min(x0, x1) - 0.035, 1.46, min(z0, z1) - 0.035) @ M.Diagonal((abs(x1 - x0) + 0.07, 0.05, abs(z1 - z0) + 0.07, 1)),
            ),
            TEAK,
        )
    for x, z in ((xw, zf), (-xw, zf), (xw, zr), (-xw, zr), (0, zf)):
        md.add(box(x - 0.035, 1.48, z - 0.035, x + 0.035, YR - 0.05, z + 0.035, 0.006, 1), WHT)
    for a, b_ in (((-xw, zf), (0, zf)), ((0, zf), (xw, zf)), ((xw, zf), (xw, zr)), ((-xw, zr), (-xw, zf))):
        g = new()
        g.faces.new([g.verts.new(p) for p in ((a[0], 1.50, a[1]), (b_[0], 1.50, b_[1]), (b_[0], 2.30, b_[1]), (a[0], 2.30, a[1]))])
        g.normal_update()
        md.add(keepN(g), GLASS, 20, 'N')
    md.add(
        xf(
            tube([(math.cos(i / 22 * 2 * PI) * 0.36, math.sin(i / 22 * 2 * PI) * 0.36, 0) for i in range(22)], 0.018, 7, True),
            T(0, 1.42, 3.38),
        ),
        TEAK,
    )
    [
        md.add(xf(tube([(0, 0, 0), (math.cos(a) * 0.47, math.sin(a) * 0.47, 0)], [0.016, 0.013], 6), T(0, 1.42, 3.38)), TEAK)
        for a in [i / 8 * 2 * PI for i in range(8)]
    ]
    md.add(tube([(0, 1.42, 3.38), (0, 1.42, 3.62)], 0.03, 7), IRON)
    md.add(box(-0.45, 1.30, 3.52, 0.45, 1.48, 3.70, 0.01, 1), TEAK)
    for s in (1, -1):
        for z in (-4.6, -2.4, -0.2, 2.0, 4.0):
            x = lx(z, 0.62) + 0.10
            ringt(md, s * x, 0.52, z, 'x', 0.255, 0.095, TYRE, 16, 8)
            md.add(tube([(s * x, 0.74, z - 0.03), (s * (ls(z)[4] + 0.03), ls(z)[5] + 0.05, z - 0.05)], 0.011, 5), ROPE)
            md.add(tube([(s * x, 0.74, z + 0.03), (s * (ls(z)[4] + 0.03), ls(z)[5] + 0.05, z + 0.05)], 0.011, 5), ROPE)
        for z in (-3.4, 1.2):
            ringt(md, s * (XR * 0.965 + 0.05), YR + 0.55, z, 'x', 0.27, 0.062, BUOY, 20, 8)
            [
                md.add(
                    xf(
                        tube([(math.cos(a + d) * 0.27, math.sin(a + d) * 0.27, 0) for d in (-0.16, 0, 0.16)], 0.066, 8),
                        T(s * (XR * 0.965 + 0.05), YR + 0.55, z) @ AX['x'],
                    ),
                    Mat('#f3f0e6', 0.6, l='plain'),
                )
                for a in (PI / 4, PI * 3 / 4, PI * 5 / 4, PI * 7 / 4)
            ]
        md.add(
            xf(box(-0.05, 0, -0.05, 0.05, 0.12, 0.05, 0.012, 2), T(s * 1.86, YR + 0.95, 3.0)),
            Mat('#ff1a12' if s > 0 else '#10ff50', 0.2, 0, LAMP, 1 if s > 0 else 2, keep=1),
        )
        md.add(box(s * 1.84 - 0.01, YR + 0.85, 2.85, s * 1.84 + 0.01, YR + 1.15, 3.15, 0.004, 1), BLK)
    for z in (-3.6, -0.4, 1.4):
        md.add(tube([(0, YR - 0.05, z), (0, YR - 0.16, z)], 0.006, 4), BLK)
        md.add(
            xf(
                lathe([(0, -0.05), (0.035, -0.035), (0.045, 0), (0.03, 0.035), (0.014, 0.06)], 10, T(0, YR - 0.22, z) @ AX['y']),
                M.Identity(4),
            ),
            Mat('#ffd9a0', 0.2, 0, LAMP, 7, keep=1),
        )
    # mast with the riding light, pennant, plate, rudder and screw
    md.add(tube([(0, YR, 2.2), (0, YR + 2.6, 2.1)], [0.045, 0.028], 9), TEAK)
    md.add(
        lathe([(0.030, 0), (0.040, 0.02), (0.040, 0.09), (0.02, 0.12), (0, 0.125)], 12, T(0, YR + 2.6, 2.1) @ AX['y']),
        Mat('#fff6e6', 0.2, 0, LAMP, 6, keep=1),
    )
    md.add(
        grid(
            [
                [(0.012 * math.sin(u * 9), YR + 2.45 - v * (0.30 - 0.27 * u) - 0.03 * u, 2.06 - u * 0.85) for v in (0, 0.5, 1)]
                for u in [i / 8 for i in range(9)]
            ]
        ),
        Mat('#ef7d14', 0.9, l='plain'),
        60,
    )
    [md.add(tube([(0, YR + 2.3, 2.11), (s * 1.88, YR + 0.92, 3.2 if s * k > 0 else 0.6)], 0.005, 4), BLK) for s in (1, -1) for k in (1, -1)]
    for s in (1, -1):
        q = box(s * 1.02 - 0.012, 1.02, 2.62, s * 1.02 + 0.012, 1.36, 3.50, 0.004, 1)
        md.add(
            q,
            SK((lambda s: lambda p, n: UP(((3.50 - p[2]) if s > 0 else (p[2] - 2.62)) * 1.7 + 0.03, 0.03 + (p[1] - 1.02) * 1.0))(s), 0.45),
            20,
        )
    md.add(box(-0.03, -0.80, -6.55, 0.03, 1.05, -6.10, 0.012, 1, (1, 0.8)), RED)
    md.add(tube([(0, 1.05, -6.30), (0, 1.38, -6.28), (0, 1.44, -5.55)], 0.035, 7), TEAK)
    md.add(tube([(0, -0.42, -5.0), (0, -0.42, -5.85)], 0.035, 7), IRON)
    [
        md.add(xf(box(-0.05, 0.05, -0.012, 0.05, 0.30, 0.012, 0.006, 1), T(0, -0.42, -5.80) @ rot('Z', a) @ rot('Y', 0.5)), STN)
        for a in (0, PI * 2 / 3, PI * 4 / 3)
    ]
    md.info = dict(L=6.6)
    return md


if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for n in sys.argv[1:]:
        out(globals()[n](), False, n)
