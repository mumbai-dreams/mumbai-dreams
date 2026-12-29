"""A light single-turbine helicopter, five seats, skids: nobody's product, everybody's shape. python3 craft/heli.py writes craft/heli.pkl"""

import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ckit import *
import atlas

R = atlas.HELI
UC, UB, UW, UF, UT, UP, US, UM = [atlas.at(R, n) for n in ('cab', 'boom', 'cowl', 'fin', 'text', 'panel', 'stab', 'misc')]
#        z     yb     yc     yt     w    ntop nbot
ROWS = [
    (2.615, 1.035, 1.060, 1.085, 0.030, 2.0, 2.0),
    (2.585, 0.955, 1.060, 1.165, 0.155, 2.0, 2.0),
    (2.50, 0.860, 1.055, 1.270, 0.300, 2.1, 2.1),
    (2.34, 0.775, 1.045, 1.395, 0.425, 2.2, 2.2),
    (2.10, 0.705, 1.040, 1.545, 0.540, 2.3, 2.35),
    (1.80, 0.650, 1.045, 1.715, 0.640, 2.4, 2.5),
    (1.45, 0.620, 1.060, 1.880, 0.706, 2.5, 2.7),
    (1.05, 0.605, 1.080, 1.985, 0.740, 2.6, 2.9),
    (0.60, 0.600, 1.090, 2.030, 0.750, 2.7, 3.0),
    (0.15, 0.600, 1.095, 2.045, 0.750, 2.7, 3.0),
    (-0.30, 0.605, 1.100, 2.045, 0.742, 2.7, 3.0),
    (-0.72, 0.625, 1.120, 2.040, 0.712, 2.6, 2.8),
    (-1.10, 0.690, 1.180, 2.030, 0.645, 2.5, 2.6),
    (-1.48, 0.815, 1.280, 2.012, 0.545, 2.4, 2.4),
    (-1.86, 0.980, 1.420, 1.985, 0.428, 2.3, 2.3),
    (-2.25, 1.150, 1.530, 1.955, 0.325, 2.2, 2.2),
    (-2.70, 1.300, 1.615, 1.930, 0.258, 2.1, 2.1),
    (-3.30, 1.395, 1.655, 1.915, 0.222, 2.0, 2.0),
    (-4.10, 1.460, 1.680, 1.900, 0.193, 2.0, 2.0),
    (-5.00, 1.530, 1.712, 1.895, 0.165, 2.0, 2.0),
    (-5.80, 1.590, 1.737, 1.885, 0.140, 2.0, 2.0),
    (-6.25, 1.620, 1.748, 1.876, 0.124, 2.0, 2.0),
    (-6.40, 1.650, 1.750, 1.850, 0.095, 2.0, 2.0),
    (-6.45, 1.715, 1.750, 1.785, 0.030, 2.0, 2.0),
]


def sec(z):
    """cross-section at z, by the same smooth curves the skin was made with"""
    lo, hi = 0.0, len(ROWS) - 1.0
    for _ in range(30):
        m = (lo + hi) / 2
        if cat(ROWS, m)[0] > z:
            lo = m
        else:
            hi = m
    return cat(ROWS, (lo + hi) / 2)


def pt(r, a):
    z, yb, yc, yt, w, nt, nb = r
    c, s = math.cos(a), math.sin(a)
    n = nt if s > 0 else nb
    return (math.copysign(abs(c) ** (2 / n), c) * w, yc + math.copysign(abs(s) ** (2 / n), s) * ((yt - yc) if s > 0 else (yc - yb)), z)


_arc = {}


def arc(z):
    k = round(z, 2)
    if k not in _arc:
        r = sec(k)
        A = []
        for sg in (1, -1):
            L = [0]
            p = pt(r, 0)
            for i in range(1, 33):
                q = pt(r, sg * i / 32 * PI / 2)
                L.append(L[-1] + math.hypot(q[0] - p[0], q[1] - p[1]))
                p = q
            A.append(L)
        _arc[k] = (r, A)
    return _arc[k]


def girth(p):
    """metres up (or down) the skin from the widest line"""
    r, A = arc(p[2])
    z, yb, yc, yt, w, nt, nb = r
    up = p[1] >= yc
    n = nt if up else nb
    h = (yt - yc) if up else (yc - yb)
    s = min(1, abs(p[1] - yc) / h) ** (n / 2)
    c = min(1, abs(p[0]) / w) ** (n / 2)
    a = math.atan2(s, c) / (PI / 2) * 32
    L = A[0 if up else 1]
    i = min(31, int(a))
    v = L[i] + (L[i + 1] - L[i]) * (a - i)
    return v if up else -v, L[32]


ZB = -1.70


def umcab(p, n):
    return UC(p[2], girth(p)[0])


def umboom(p, n):
    v, m = girth(p)
    return UB(p[2], v * min(1, 0.57 / m if v > 0 else 0.47 / m))


SK = lambda um, r=0.24, keep=0: Mat((1, 1, 1), r, 0, SKIN, 0, um, keep)
CAB, BOOM = SK(umcab), SK(umboom)


def cowlrow(r, k=9):
    z, w, yt = r
    yb = 1.86
    return [
        (math.copysign(abs(math.cos(a)) ** (2 / 2.5), math.cos(a)) * w, yb + math.sin(a) ** (2 / 2.5) * (yt - yb), z)
        for a in [i / (2 * k) * PI for i in range(2 * k + 1)]
    ]


CROWS = [
    (1.04, 0.06, 1.99),
    (1.00, 0.16, 2.045),
    (0.86, 0.265, 2.165),
    (0.60, 0.345, 2.32),
    (0.22, 0.395, 2.445),
    (-0.25, 0.415, 2.50),
    (-0.78, 0.412, 2.50),
    (-1.24, 0.378, 2.44),
    (-1.64, 0.310, 2.315),
    (-2.00, 0.220, 2.165),
    (-2.28, 0.130, 2.045),
    (-2.42, 0.045, 1.965),
]


def cw(z):
    for a, b in zip(CROWS, CROWS[1:]):
        if a[0] >= z >= b[0]:
            f = (a[0] - z) / (a[0] - b[0])
            return a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f
    return CROWS[0][1:] if z > 0 else CROWS[-1][1:]


def umcowl(p, n):
    w, yt = cw(p[2])
    h = yt - 1.86
    a = math.atan2(max(0, (p[1] - 1.86) / h) ** 1.25, min(1, abs(p[0]) / max(w, 0.02)) ** 1.25) / (PI / 2)
    return UW(p[2], a * min(1.06, (w + h) * 0.86))


COWL = SK(umcowl)
PAD = Mat('#26282c', 0.86, l='plain')
PADT = Mat('#5a2a1c', 0.7, l='plain')
PLAST = Mat('#3a3d41', 0.7, l='plain')
PLASL = Mat('#6d7074', 0.72, l='plain')
CARP = Mat('#202226', 0.96, l='plain')
BELT = Mat('#3b4048', 0.8, l='plain')
SKIDM = Mat('#2a2c2f', 0.42)
YEL = Mat('#e9b411', 0.42)
RED = Mat('#b3171b', 0.38)
GREY = Mat('#7e848a', 0.45)
HOT = Mat('#6b5a4c', 0.42, 0.85)
COMP = Mat('#24262a', 0.55)
BLKM = Mat('#0c0c0d', 0.7, l='plain')
L_NAVR = Mat('#ff1a12', 0.2, 0, LAMP, 1, keep=1)
L_NAVG = Mat('#10ff50', 0.2, 0, LAMP, 2, keep=1)
L_BEAC = Mat('#ff2416', 0.2, 0, LAMP, 3, keep=1)
L_LAND = Mat('#fff3dc', 0.12, 0, LAMP, 4, keep=1)
L_STRB = Mat('#f4f8ff', 0.2, 0, LAMP, 5, keep=1)
L_TAIL = Mat('#fff6e6', 0.2, 0, LAMP, 6, keep=1)
L_CAB = Mat('#ffd9a0', 0.4, 0, LAMP, 7)


def airfoil(ch, th, k=7, camber=0):
    """closed outline, leading edge at +ch*.3, x along chord"""
    U = []
    for i in range(k + 1):
        t = (1 - math.cos(i / k * PI)) / 2
        y = 5 * th * (0.2969 * math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t**3 - 0.1036 * t**4)
        U.append((ch * (0.3 - t), y * ch + camber * ch * 4 * t * (1 - t) * 0.02))
    return U + [(x, -y * 0.9) for x, y in U[-2:0:-1]]


def body():
    md = Model()
    N = 48
    ts = []
    dens = {
        0: 3,
        1: 3,
        2: 3,
        3: 4,
        4: 4,
        5: 4,
        6: 4,
        7: 3,
        8: 3,
        9: 3,
        10: 3,
        11: 3,
        12: 3,
        13: 3,
        14: 2,
        15: 2,
        16: 2,
        17: 2,
        18: 2,
        19: 2,
        20: 1,
        21: 1,
        22: 2,
    }
    for i in range(len(ROWS) - 1):
        for k in range(dens[i]):
            ts.append(i + k / dens[i])
    ts.append(len(ROWS) - 1.0)
    rows = [[pt(cat(ROWS, t), (j + 0.5) / N * 2 * PI) for j in range(N)] for t in ts]
    B = grid(rows, close=True, caps=True)
    B = keepN(B)
    px, pz, py = probe(B)
    W = lambda s: side(s, 0.2)
    # break the skin where the two sheets meet
    bmesh.ops.bisect_plane(B, geom=B.verts[:] + B.edges[:] + B.faces[:], dist=1e-5, plane_co=V((0, 0, ZB)), plane_no=V((0, 0, 1)))
    FR = Mat('#1b1c1f', 0.55)
    fz = front(1.25)
    # windscreen in two bubbles, chin windows, skylights
    ws = [(0.024, 1.385), (0.50, 1.25), (0.578, 1.31), (0.578, 1.55), (0.49, 1.80), (0.40, 1.895), (0.024, 1.945)]
    for s in (1, -1):
        window(md, B, [(s * x, y) for x, y in ws], 'z', fz, FR, 0.015, 0.010, r=0.035)
        window(
            md,
            B,
            [(s * x, y) for x, y in [(0.085, 0.815), (0.085, 0.985), (0.33, 0.985), (0.395, 0.905), (0.355, 0.815)]],
            'z',
            front(1.95),
            FR,
            0.012,
            0.008,
            r=0.03,
        )
        window(
            md,
            B,
            [(s * x, z) for x, z in [(0.10, 0.52), (0.10, 1.03), (0.37, 1.03), (0.41, 0.52)]],
            'y',
            top(1.9),
            FR,
            0.013,
            0.008,
            r=0.035,
        )
        # doors with their windows
        window(
            md,
            B,
            [(1.62, 1.275), (1.455, 1.535), (1.12, 1.835), (0.365, 1.90), (0.365, 1.235), (1.50, 1.215)],
            'x',
            W(s),
            FR,
            0.015,
            0.010,
            r=0.05,
        )
        window(md, B, [(0.150, 1.235), (0.150, 1.90), (-0.46, 1.89), (-0.635, 1.70), (-0.635, 1.235)], 'x', W(s), FR, 0.015, 0.010, r=0.055)
        gapline(
            md,
            B,
            rnd([(1.35, 0.74), (1.715, 1.10), (1.665, 1.30), (1.47, 1.60), (1.13, 1.915), (0.30, 1.962), (0.30, 0.74)], 0.05),
            'x',
            W(s),
        )
        gapline(md, B, rnd([(0.225, 0.74), (0.225, 1.962), (-0.54, 1.95), (-0.735, 1.74), (-0.735, 0.96), (-0.60, 0.74)], 0.06), 'x', W(s))
        for z, y in ((0.36, 1.13), (-0.665, 1.13)):  # recessed handles: a cup and a lever
            md.add(
                xf(
                    box(-0.055, -0.022, -0.004, 0.055, 0.022, 0.004, 0.004, 2),
                    T(s * (px(z + 0.0, y, s) + 0.001), y, z) @ rot('Y', s * PI / 2),
                ),
                TRIM,
            )
            md.add(
                tube(
                    spline(
                        [
                            (s * (px(z, y, s) + 0.004), y + 0.004, z + 0.045),
                            (s * (px(z, y, s) + 0.017), y + 0.004, z + 0.02),
                            (s * (px(z, y, s) + 0.017), y + 0.004, z - 0.035),
                        ],
                        3,
                    ),
                    0.0055,
                    7,
                ),
                CHR,
            )
        for z, y in ((1.40, 1.02), (1.36, 1.36) if 0 else (1.60, 1.13), (0.235, 1.75), (0.235, 0.95)):
            md.add(box(s * px(z, y, s) - 0.008, y - 0.045, z - 0.012, s * px(z, y, s) + 0.008, y + 0.045, z + 0.012, 0.005, 1), TRIM)
        # grab handle on the door post and a step
        md.add(
            tube(
                spline(
                    [
                        (s * (px(0.262, 1.40, s) - 0.003), 1.40, 0.262),
                        (s * (px(0.262, 1.42, s) + 0.040), 1.42, 0.262),
                        (s * (px(0.262, 1.62, s) + 0.040), 1.62, 0.262),
                        (s * (px(0.262, 1.64, s) - 0.003), 1.64, 0.262),
                    ],
                    4,
                ),
                0.009,
                8,
            ),
            BLACKP,
        )
    gapline(md, B, rnd([(-0.95, 1.00), (-0.95, 1.52), (-1.36, 1.52), (-1.42, 1.30), (-1.36, 1.12)], 0.04), 'x', W(1))
    md.add(
        xf(box(-0.03, -0.012, -0.004, 0.03, 0.012, 0.006, 0.003, 1), T(px(-1.31, 1.33, 1) + 0.001, 1.33, -1.31) @ rot('Y', PI / 2)), STEEL
    )
    gapline(md, B, [(-0.40, 2.02), (-0.40, 2.30), (-0.05, 2.36), (0.0, 2.30), (0.0, 2.02)], 'x', lambda f: False)
    # nose bay and belly hatches
    gapline(
        md,
        B,
        rnd([(-0.20, 2.36), (0.20, 2.36), (0.26, 2.10), (-0.26, 2.10)], 0.03),
        'y',
        lambda f: f.calc_center_median().y < 0.9 and f.calc_center_median().z > 1.6,
    )
    # landing lamp under the chin, a real bowl behind glass
    for s in (1, -1):
        c = (0, 0.90) if s > 0 else None
        if c:
            z = pz(0, 0.90, 1)
            f = carve(B, circle(0, 0.90, 0.052, 20), 'z', front(1.9))
            take(B, f)
            m = T(0, 0.90, z) @ rot('X', 0.42)
            md.add(lathe([(0.060, -0.012), (0.062, 0.004), (0.052, 0.010), (0.050, -0.03)], 22, m), FR)
            md.add(lathe([(0.050, -0.012), (0.042, -0.034), (0.020, -0.046), (0, -0.048)], 20, m), CHR)
            md.add(lathe([(0.020, -0.040), (0.016, -0.016), (0, -0.010)], 12, m), L_LAND)
            md.add(keepN(lathe([(0.049, 0.002), (0.034, 0.010), (0, 0.013)], 20, m)), GLASS, 180, 'N')
    # inner skin of the cabin, then split the shell between the two sheets
    ins = take(B, [f for f in B.faces if f.calc_center_median().z > -0.86 and f.calc_center_median().z < 2.52], False)
    push(ins, -0.016)
    l = ins.verts.layers.float_vector['N']
    for v in ins.verts:
        v[l] = -V(v[l])
    bmesh.ops.reverse_faces(ins, faces=ins.faces[:])
    lo = take(ins, [f for f in ins.faces if f.calc_center_median().y < 1.21])
    md.add(thin(lo, 5), PLAST, 180, 'N')
    md.add(thin(ins, 5), PLASL, 180, 'N')
    # lettering on the boom has a sheet of its own, so it reads the right way round on both sides
    for s in (1, -1):
        q = take(B, carve(B, [(-2.62, 1.500), (-2.62, 1.770), (-5.20, 1.812), (-5.20, 1.622)], 'x', side(s, 0.05)))
        md.add(
            q,
            SK((lambda s: lambda p, n: UT(-(p[2] + 2.62) if s > 0 else p[2] + 5.20, 0.20 + (p[1] - (1.632 + (p[2] + 2.62) * -0.0305))))(s)),
            180,
            'N',
        )
    bo = take(B, [f for f in B.faces if f.calc_center_median().z < ZB])
    md.add(thin(bo, 0.6), BOOM, 180, 'N')
    md.add(thin(B, 0.9), CAB, 180, 'N')
    # ---- roof: engine housing with intakes, louvres and exhausts
    Crow = [cat(CROWS, i / 2) for i in range(2 * len(CROWS) - 1)]
    C = keepN(grid([cowlrow(r) for r in Crow]))
    cx, cz, cy = probe(C)
    cs = lambda s: side(s, 0.02)
    for s in (1, -1):
        P = rnd([(0.70, 2.085), (0.60, 2.215), (0.27, 2.30), (0.27, 2.085)], 0.035)
        take(C, carve(C, P, 'x', cs(s)))
        ed = [(s * (cx(a, b, s) + 0.003), b, a) for a, b in P]
        md.add(tube(ed, 0.013, 8, True), FR)
        b = box(-0.0, 2.06, 0.25, 0.02, 2.32, 0.72, 0)
        xf(b, T(s * 0.17, 0, 0))
        md.add(b, BLKM)
        for i in range(7):
            a = 0.30 + i * 0.055
            md.add(
                tube(
                    [
                        (s * (cx(a, 2.10, s) - 0.010), 2.088, a),
                        (s * (cx(a, 2.20, s) - 0.012), 2.20, a),
                        (s * (cx(a, 2.27, s) - 0.02), 2.285 - max(0, a - 0.52) * 0.5, a),
                    ],
                    0.0035,
                    5,
                ),
                STEEL,
            )
        for y in (2.13, 2.17, 2.21, 2.25):
            md.add(
                tube(
                    [
                        (s * (cx(0.29, y, s) - 0.012), y, 0.285),
                        (s * (cx(0.45, y, s) - 0.012), y, 0.45),
                        (s * (cx(0.62, y, s) - 0.012), y, 0.60 if y < 2.2 else 0.50),
                    ],
                    0.003,
                    5,
                ),
                STEEL,
            )
        gapline(md, C, rnd([(0.20, 1.98), (0.20, 2.405), (-0.62, 2.45), (-0.62, 1.98)], 0.03), 'x', cs(s), 0.005, 0.006)
        gapline(md, C, rnd([(-0.68, 1.98), (-0.68, 2.45), (-1.50, 2.32), (-1.50, 2.02)], 0.03), 'x', cs(s), 0.005, 0.006)
        for i in range(8):  # louvres over the oil cooler
            y = 2.06 + i * 0.036
            a, b = -0.98, -1.36
            md.add(
                tube(
                    [
                        (s * (cx(a, y, s) + 0.002), y, a),
                        (s * (cx((a + b) / 2, y, s) + 0.004), y, (a + b) / 2),
                        (s * (cx(b, y, s) + 0.002), y, b),
                    ],
                    0.0085,
                    6,
                    flat=0.6,
                ),
                BLKM if i % 2 else COWL,
            )
        for z in (0.12, -0.56, -0.74, -1.42):
            md.add(
                xf(
                    box(-0.012, -0.022, -0.003, 0.012, 0.022, 0.006, 0.003, 1),
                    T(s * (cx(z, 2.06, s) + 0.001), 2.06, z) @ rot('Y', s * PI / 2),
                ),
                STEEL,
            )
        # exhaust stubs, blued by heat
        E = spline([(s * 0.17, 2.26, -1.02), (s * 0.215, 2.40, -1.20), (s * 0.27, 2.51, -1.42), (s * 0.315, 2.575, -1.62)], 4)
        md.add(tube(E, 0.082, 16), HOT)
        d = (E[-1] - E[-2]).normalized()
        q = d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        md.add(lathe([(0.083, -0.004), (0.088, 0.0), (0.083, 0.006), (0.074, 0.004), (0.070, -0.16), (0, -0.165)], 18, T(*E[-1]) @ q), HOT)
        md.add(lathe([(0.068, -0.12), (0, -0.12)], 14, T(*E[-1]) @ q), BLKM)
    md.add(thin(C, 0.9), COWL, 180, 'N')
    md.add(lathe([(0.155, 2.40), (0.150, 2.50), (0.115, 2.545), (0.080, 2.555)], 24, AX['y']), COWL, 60)
    md.add(lathe([(0.044, 2.50), (0.044, 2.93)], 16, AX['y']), STEEL)
    md.add(
        lathe([(0.10, 2.585), (0.135, 2.592), (0.135, 2.622), (0.10, 2.63)], 24, AX['y']), COMP
    )  # mast and the still half of the swashplate
    for a in (0.5, 2.6, 4.7):
        md.add(tube([(math.cos(a) * 0.115, 2.45, math.sin(a) * 0.115), (math.cos(a) * 0.122, 2.60, math.sin(a) * 0.122)], 0.011, 8), STEEL)
    md.add(
        lathe([(0.034, 0), (0.036, 0.022), (0.026, 0.034), (0, 0.037)], 16, T(0, cy(0, -0.95) - 0.004, -0.95) @ AX['y']),
        Mat('#e6e8e6', 0.5, l='plain'),
    )
    md.add(
        sweep(
            [(0, cy(0, -0.42) - 0.01, -0.42), (0, cy(0, -0.42) + 0.17, -0.52)],
            [(-0.011, -0.045), (0.011, -0.045), (0.006, 0.04), (-0.006, 0.04)],
        ),
        TRIM,
        30,
    )

    # ---- tail: drive shaft cover, fin, tail plane, gearbox
    def yb_(z):
        return sec(z)[3]

    P = [(0, yb_(z) - 0.012, z) for z in [-2.28 - i * 0.36 for i in range(11)]]
    md.add(
        sweep(P, [(-0.052, -0.02), (-0.046, 0.030), (-0.026, 0.050), (0, 0.056), (0.026, 0.050), (0.046, 0.030), (0.052, -0.02)]), BOOM, 60
    )
    for i in range(6):
        z = -2.62 - i * 0.62
        md.add(
            sweep(
                [(0, yb_(z) - 0.012, z + 0.014), (0, yb_(z) - 0.012, z - 0.014)],
                [(-0.056, -0.02), (-0.050, 0.033), (-0.028, 0.054), (0, 0.060), (0.028, 0.054), (0.050, 0.033), (0.056, -0.02)],
            ),
            GREY,
            60,
        )
    umf = lambda p, n: UF(p[2], p[1])
    FIN = SK(umf)

    def fin(sts, k=8):
        rows = []
        for y, le, ch, th in sts:
            rows.append([(yy, y, le - ch * 0.3 + xx) for xx, yy in airfoil(ch, th, k)])
        return grid(rows, close=True, caps=True)

    up = keepN(
        fin(
            [
                (1.78, -5.62, 0.88, 0.10),
                (1.95, -5.735, 0.82, 0.095),
                (2.25, -5.94, 0.70, 0.09),
                (2.55, -6.14, 0.585, 0.085),
                (2.72, -6.255, 0.50, 0.08),
                (2.775, -6.32, 0.40, 0.06),
                (2.79, -6.40, 0.24, 0.04),
            ]
        )
    )
    dn = keepN(
        fin(
            [
                (1.72, -5.72, 0.74, 0.10),
                (1.52, -5.83, 0.64, 0.095),
                (1.30, -5.95, 0.52, 0.09),
                (1.17, -6.03, 0.42, 0.08),
                (1.14, -6.10, 0.26, 0.05),
            ]
        )
    )
    for s in (1, -1):  # lettering reads the right way round on both sides: (centre z, y, sheet x)
        for bm, zc, yc, ax in ((up, -6.33, 2.575, 2.79), (dn, -6.10, 1.44, 3.09)):
            md.add(
                take(
                    bm,
                    carve(
                        bm,
                        [(zc - 0.13, yc - 0.055), (zc + 0.13, yc - 0.055), (zc + 0.13, yc + 0.055), (zc - 0.13, yc + 0.055)],
                        'x',
                        side(s, 0.004),
                    ),
                ),
                SK((lambda s, zc, yc, ax: lambda p, n: UT(ax - s * (p[2] - zc), 0.20 + (p[1] - yc)))(s, zc, yc, ax)),
                180,
                'N',
            )
    md.add(up, FIN, 180, 'N')
    md.add(dn, FIN, 180, 'N')
    md.add(tube(spline([(0, 1.36, -6.12), (0, 1.12, -6.30), (0, 1.07, -6.52), (0, 1.115, -6.74)], 5), 0.014, 8), STEEL)
    ums = lambda p, n: US((-4.33 - p[2]) if n[1] >= 0 else (-4.33 - p[2]) + 0.47, abs(p[0]))
    STAB = SK(ums)
    for s in (1, -1):
        rows = [
            [(s * x, 1.655 + yy * (-1), zc + xx) for xx, yy in airfoil(ch, 0.11, 7, -1)]
            for x, zc, ch in ((0.13, -4.48, 0.45), (0.40, -4.485, 0.44), (0.72, -4.49, 0.43), (0.965, -4.495, 0.42))
        ]
        md.add(grid(rows, close=True, caps=True), STAB, 50)
        rows = [
            [(s * (0.975 + yy), y, -4.51 + dz + xx) for xx, yy in airfoil(ch, 0.05, 6)]
            for y, dz, ch in ((1.43, -0.05, 0.30), (1.50, -0.01, 0.42), (1.66, 0, 0.47), (1.84, -0.05, 0.40), (1.92, -0.10, 0.26))
        ]
        md.add(grid(rows, close=True, caps=True), STAB, 50)
        md.add(
            lathe([(0.018, -0.03), (0.021, 0), (0.019, 0.028), (0.010, 0.045), (0, 0.05)], 14, T(s * 0.995, 1.66, -4.31) @ AX['z']),
            L_NAVR if s > 0 else L_NAVG,
        )
        md.add(lathe([(0.014, 0), (0.014, 0.012), (0, 0.02)], 12, T(s * 0.995, 1.70, -4.33) @ AX['z']), L_STRB)
    md.add(lathe([(0.075, 0.02), (0.078, 0.10), (0.060, 0.17), (0.034, 0.19), (0.034, 0.255)], 18, T(0, 1.780, -6.05) @ AX['x']), GREY)
    md.add(lathe([(0.058, 0), (0.058, 0.02), (0, 0.022)], 14, T(-0.10, 1.780, -6.05) @ AX['-x']), GREY)
    md.add(lathe([(0.030, 0), (0.033, 0.012), (0.030, 0.052), (0.016, 0.070), (0, 0.074)], 16, T(0, 2.772, -6.42) @ AX['y']), L_BEAC)
    md.add(lathe([(0.034, -0.004), (0.037, 0.010), (0.031, 0.014)], 16, T(0, 2.772, -6.42) @ AX['y']), TRIM)
    md.add(lathe([(0.016, 0), (0.014, 0.02), (0, 0.03)], 12, T(0, 1.86, -6.52) @ AX['-z']), L_TAIL)
    md.add(
        lathe([(0.030, 0), (0.033, 0.012), (0.030, 0.050), (0.016, 0.066), (0, 0.070)], 16, T(0, 0.612, -0.55) @ rot('X', PI / 2)), L_BEAC
    )
    # ---- skids: two bent tubes on two bowed cross tubes, wear shoes, steps
    for s in (1, -1):
        S_ = spline(
            [
                (s * 1.06, 0.052, -1.42),
                (s * 1.06, 0.050, -1.0),
                (s * 1.06, 0.050, 0.2),
                (s * 1.06, 0.050, 1.55),
                (s * 1.055, 0.075, 1.83),
                (s * 1.045, 0.165, 2.05),
                (s * 1.035, 0.295, 2.18),
            ],
            6,
        )
        md.add(tube(S_, 0.040, 10), SKIDM)
        md.add(lathe([(0.041, 0), (0.030, 0.03), (0, 0.04)], 14, T(*S_[0]) @ AX['-z']), SKIDM)
        for a, b in ((-1.36, -0.70), (-0.45, 0.35), (0.62, 1.42)):
            md.add(
                sweep([(s * 1.06, 0.012, a), (s * 1.06, 0.009, b)], [(-0.026, 0.0), (0.026, 0.0), (0.030, 0.022), (-0.030, 0.022)]),
                STEEL,
                30,
            )
        md.add(box(s * 0.93 - 0.085, 0.300, 0.44, s * 0.93 + 0.085, 0.318, 0.70, 0.006, 1), COMP)
        [
            md.add(
                box(s * 0.93 - 0.080, 0.317, 0.455 + i * 0.030, s * 0.93 + 0.080, 0.3215, 0.466 + i * 0.030, 0),
                Mat('#8d8a80', 0.95, l='concrete'),
            )
            for i in range(8)
        ]
        for z in (0.50, 0.64):
            md.add(tube([(s * 0.93, 0.305, z), (s * 1.04, 0.10, z)], 0.010, 6), SKIDM)
            md.add(tube([(s * 0.88, 0.30, z), (s * 0.70, 0.50, 0.84)], 0.009, 6), SKIDM)
    for z in (0.98, -0.80):
        X = spline(
            [
                (1.055, 0.075, z),
                (1.01, 0.20, z),
                (0.86, 0.41, z),
                (0.58, 0.565, z),
                (0.25, 0.615, z),
                (0, 0.625, z),
                (-0.25, 0.615, z),
                (-0.58, 0.565, z),
                (-0.86, 0.41, z),
                (-1.01, 0.20, z),
                (-1.055, 0.075, z),
            ],
            4,
        )
        md.add(tube(X, 0.031, 9, flat=1), SKIDM)
        for s in (1, -1):
            md.add(lathe([(0.052, -0.055), (0.056, -0.05), (0.056, 0.05), (0.052, 0.055)], 16, T(s * 1.06, 0.052, z) @ AX['z']), COMP)
            md.add(box(s * 0.43 - 0.05, 0.545, z - 0.055, s * 0.43 + 0.05, 0.640, z + 0.055, 0.012, 2), TRIM)
    # ---- bits that stick out: pitot, wipers, wire cutters, aerials, searchlight and hailer under the nose
    zN = pz(-0.16, 1.13, 1)
    md.add(tube([(-0.16, 1.13, zN - 0.02), (-0.16, 1.12, zN + 0.10), (-0.16, 1.12, zN + 0.27)], [0.011, 0.009, 0.0065], 8), ALU)
    for s in (1, -1):
        md.add(
            tube(
                [
                    (s * 0.055, 1.352, pz(s * 0.055, 1.352, 1) + 0.008),
                    (s * 0.27, 1.52, pz(s * 0.27, 1.52, 1) + 0.018),
                    (s * 0.40, 1.70, pz(s * 0.40, 1.70, 1) + 0.012),
                ],
                [0.007, 0.0055, 0.004],
                6,
            ),
            TRIM,
        )
        md.add(
            tube(
                [
                    (s * 0.25, 1.40, pz(s * 0.25, 1.40, 1) + 0.010),
                    (s * 0.29, 1.56, pz(s * 0.29, 1.56, 1) + 0.011),
                    (s * 0.30, 1.72, pz(s * 0.30, 1.72, 1) + 0.010),
                ],
                0.0055,
                5,
                flat=0.5,
            ),
            RUB,
        )
        md.add(
            lathe([(0.020, -0.01), (0.020, 0.016), (0.012, 0.022), (0, 0.022)], 12, T(s * 0.055, 1.352, pz(s * 0.055, 1.352, 1)) @ AX['z']),
            TRIM,
        )
    zc = 1.18
    y0 = py(0, zc)
    md.add(
        tube(
            spline([(0, y0 - 0.01, zc - 0.02), (0, y0 + 0.075, zc + 0.045), (0, y0 + 0.135, zc + 0.135), (0, y0 + 0.150, zc + 0.205)], 4),
            [0.013] * 4 + [0.010] * 4 + [0.008] * 4 + [0.004],
            8,
        ),
        SKIDM,
    )
    md.add(
        sweep(
            [(0, y0 - 0.005, zc - 0.10), (0, y0 + 0.075, zc + 0.03)], [(-0.004, -0.030), (0.004, -0.030), (0.004, 0.026), (-0.004, 0.026)]
        ),
        SKIDM,
        20,
    )
    md.add(
        tube(spline([(0, 0.745, 2.16), (0, 0.690, 2.30), (0, 0.625, 2.38), (0, 0.585, 2.44)], 4), [0.012] * 8 + [0.008] * 4 + [0.004], 8),
        SKIDM,
    )
    md.add(tube([(0, 1.50, -3.0), (0, 1.36, -3.10), (0, 1.33, -3.9), (0, 1.40, -4.7)], [0.010, 0.006, 0.005, 0.003], 6), TRIM)
    md.add(
        sweep([(0, 0.625, -0.95), (0, 0.43, -1.06)], [(-0.010, -0.055), (0.010, -0.055), (0.005, 0.045), (-0.005, 0.045)]),
        Mat('#e8e9e6', 0.5, l='plain'),
        30,
    )
    md.add(
        sweep(
            [(0, 1.60 and yb_(-3.0) - 0.01, -3.0), (0, yb_(-3.0) + 0.0, -3.02)],
            [(-0.01, -0.05), (0.01, -0.05), (0.005, 0.04), (-0.005, 0.04)],
        ),
        TRIM,
        30,
    )
    # searchlight: a drum in a fork that can look down and sideways
    md.add(lathe([(0.05, 0.60), (0.055, 0.555), (0.045, 0.545), (0, 0.545)], 16, T(0.27, 0, 1.52) @ AX['y']), TRIM)
    for s in (1, -1):
        md.add(box(0.27 + s * 0.105 - 0.008, 0.36, 1.49, 0.27 + s * 0.105 + 0.008, 0.55, 1.55, 0.004, 1), TRIM)
    md.add(box(0.165, 0.54, 1.49, 0.375, 0.556, 1.55, 0.004, 1), TRIM)
    m = T(0.27, 0.40, 1.52) @ rot('X', 0.38)
    md.add(
        lathe(
            [(0, -0.125), (0.055, -0.120), (0.078, -0.095), (0.092, 0.02), (0.095, 0.095), (0.099, 0.100), (0.099, 0.118), (0.090, 0.120)],
            24,
            m,
        ),
        BLACKP,
    )
    md.add(lathe([(0.089, 0.105), (0.060, 0.050), (0.026, 0.022), (0, 0.018)], 22, m), CHR)
    md.add(lathe([(0.018, 0.022), (0.015, 0.062), (0, 0.068)], 12, m), L_LAND)
    md.add(keepN(lathe([(0.090, 0.112), (0.05, 0.117), (0, 0.119)], 22, m)), GLASS, 180, 'N')
    [
        md.add(lathe([(0.093 + i * 0.0005, -0.075 + i * 0.022), (0.100, -0.071 + i * 0.022), (0.093, -0.067 + i * 0.022)], 22, m), TRIM)
        for i in range(5)
    ]
    md.add(
        lathe(
            [(0.02, -0.10), (0.055, -0.08), (0.055, -0.01), (0.075, 0.05), (0.095, 0.10), (0.090, 0.10), (0.05, 0.0), (0, -0.02)],
            18,
            T(-0.27, 0.53, 1.55) @ rot('X', 0.18),
        ),
        GREY,
    )
    md.add(box(-0.285, 0.53, 1.48, -0.255, 0.62, 1.56, 0.003, 1), TRIM)
    md.add(
        lathe([(0.030, -0.004), (0.033, 0.004), (0.028, 0.010), (0, 0.011)], 16, T(-(px(-0.98, 1.30, -1) + 0.001), 1.30, -0.98) @ AX['-x']),
        RED,
    )
    md.add(
        lathe([(0.040, -0.002), (0.043, 0.003), (0.040, 0.006)], 18, T(-(px(-0.98, 1.30, -1) + 0.001), 1.30, -0.98) @ AX['-x']), STEEL
    )  # fuel cap
    cabin(md, py)
    return md


def cabin(md, py):
    # floor, seats with harness, bench, controls, instrument panel with a glare shield, radios in the pedestal
    md.add(box(-0.60, 0.665, -0.86, 0.60, 0.735, 1.62, 0.01, 1), CARP)
    md.add(box(-0.40, 0.70, 1.60, 0.40, 0.80, 2.20, 0.02, 1), PLAST)
    [md.add(box(-0.58, 0.7352, 0.02 + i * 0.10, 0.58, 0.738, 0.035 + i * 0.10, 0), PLAST) for i in range(16)]

    def shellseat(x, z, w, y=0.735, h=0.70, back=0.17):
        md.add(box(x - w / 2 + 0.03, y, z - 0.02, x + w / 2 - 0.03, y + 0.20, z + 0.36, 0.02, 2), PLAST)
        md.add(box(x - w / 2, y + 0.18, z - 0.04, x + w / 2, y + 0.31, z + 0.45, 0.05, 3), PAD)
        for i in range(3):
            md.add(
                box(
                    x - w / 2 + 0.03 + i * (w - 0.06) / 3,
                    y + 0.296,
                    z + 0.03,
                    x - w / 2 + 0.03 + (i + 1) * (w - 0.06) / 3 - 0.012,
                    y + 0.325,
                    z + 0.40,
                    0.014,
                    2,
                ),
                PADT if i == 1 else PAD,
            )
        b = box(x - w / 2, 0, -0.075, x + w / 2, h, 0.045, 0.05, 3, (0.82, 0.7))
        m = T(0, y + 0.28, z - 0.03) @ rot('X', -back)
        md.add(xf(b, m), PAD)
        for i in range(3):
            md.add(
                xf(
                    box(
                        x - w / 2 + 0.045 + i * (w - 0.09) / 3,
                        0.06,
                        0.03,
                        x - w / 2 + 0.045 + (i + 1) * (w - 0.09) / 3 - 0.012,
                        h - 0.10,
                        0.068,
                        0.016,
                        2,
                        (0.9, 1),
                    ),
                    m,
                ),
                PADT if i == 1 else PAD,
            )
        md.add(xf(box(x - 0.12, h - 0.01, -0.05, x + 0.12, h + 0.17, 0.045, 0.04, 3), m), PAD)
        [md.add(xf(tube([(x + s * 0.06, h - 0.08, -0.02), (x + s * 0.06, h + 0.06, -0.02)], 0.008, 6), m), STEEL) for s in (1, -1)]
        for s in (1, -1):
            md.add(
                sweep(
                    [
                        m @ V((x + s * 0.075, h - 0.06, 0.052)),
                        m @ V((x + s * 0.085, h * 0.55, 0.078)),
                        m @ V((x + s * 0.10, 0.12, 0.078)),
                        V((x + s * 0.12, y + 0.335, z + 0.12)),
                    ],
                    [(-0.022, 0), (0.022, 0), (0.022, 0.003), (-0.022, 0.003)],
                ),
                BELT,
                30,
            )
        md.add(xf(box(-0.03, -0.03, -0.006, 0.03, 0.03, 0.008, 0.004, 1), T(x, y + 0.345, z + 0.12) @ rot('X', -0.9)), STEEL)

    for s in (1, -1):
        shellseat(s * 0.345, 0.30, 0.45)
    md.add(box(-0.60, 0.735, -0.78, 0.60, 0.93, -0.30, 0.02, 1), PLAST)
    md.add(box(-0.60, 0.92, -0.76, 0.60, 1.05, -0.24, 0.045, 3), PAD)
    b = box(-0.60, 0, -0.06, 0.60, 0.66, 0.05, 0.045, 3)
    md.add(xf(b, T(0, 1.02, -0.72) @ rot('X', -0.10)), PAD)
    for x in (-0.40, 0, 0.40):
        md.add(box(x - 0.165, 1.035, -0.70, x + 0.165, 1.072, -0.27, 0.016, 2), PADT)
        b = box(x - 0.165, 0.05, 0.035, x + 0.165, 0.58, 0.068, 0.016, 2)
        md.add(xf(b, T(0, 1.02, -0.72) @ rot('X', -0.10)), PADT)
    r = sec(-0.86)
    r = [r[0], r[1] + 0.02, r[2], r[3] - 0.02, r[4] - 0.02, r[5], r[6]]
    b = grid(
        [[pt(r, (j + 0.5) / 40 * 2 * PI) for j in range(40)]]
        + [[(x, y, -0.835) for x, y, _ in [pt(r, (j + 0.5) / 40 * 2 * PI) for j in range(40)]]],
        close=True,
        caps=True,
    )
    md.add(b, PLASL, 30)
    # panel: face towards the crew, tilted a little
    m = T(0, 1.275, 1.655) @ rot('X', -0.20)
    w, h = 0.47, 0.165
    f = new()
    v = [f.verts.new(p) for p in ((w, -h, -0.001), (-w, -h, -0.001), (-w, h, -0.001), (w, h, -0.001))]
    f.faces.new(v[::-1])
    xf(f, m)
    bmesh.ops.recalc_face_normals(f, faces=f.faces[:])
    if f.faces[:][0].normal.z > 0:
        bmesh.ops.reverse_faces(f, faces=f.faces[:])
    mi = m.inverted()
    ump = lambda p, n: (lambda q: UP((h - q.y) * 1.27, (q.x + w) / (2 * w) * 0.94))(mi @ V(p))
    md.add(f, Mat((1, 1, 1), 0.35, 0, GLOW, 0, ump), 20)
    md.add(xf(box(-w - 0.012, -h - 0.012, 0.0, w + 0.012, h + 0.012, 0.10, 0.012, 2), m), PLAST)
    md.add(
        xf(
            sweep(
                [(-w - 0.03, h + 0.006, 0.0), (w + 0.03, h + 0.006, 0.0)],
                [(-0.13, -0.012), (0.10, -0.012), (0.10, 0.010), (-0.13, 0.022)],
                side=(0, 0, 1),
            ),
            m,
        ),
        BLKM,
        20,
    )
    for x in (-0.40, -0.20, 0, 0.20, 0.40):
        md.add(xf(lathe([(0.008, -0.018), (0.008, 0)], 8, T(x, -h + 0.018, 0)), m), TRIM)
    md.add(box(-0.145, 0.735, 1.12, 0.145, 1.10, 1.70, 0.02, 2, (0.92, 0.7)), PLAST)
    f = new()
    v = [f.verts.new(p) for p in ((0.125, 1.101, 1.20), (-0.125, 1.101, 1.20), (-0.125, 1.101, 1.56), (0.125, 1.101, 1.56))]
    f.faces.new(v)
    bmesh.ops.recalc_face_normals(f, faces=f.faces[:])
    if f.faces[:][0].normal.y < 0:
        bmesh.ops.reverse_faces(f, faces=f.faces[:])
    md.add(f, Mat((1, 1, 1), 0.4, 0, GLOW, 0, lambda p, n: UM((0.125 - p[0]) * 1.55, 1.36 - (1.56 - p[2]) * 1.5)), 20)
    for x in (-0.345, 0.345):
        md.add(tube(spline([(x, 0.74, 1.10), (x, 0.92, 1.13), (x, 1.03, 1.05), (x + 0.01, 1.10, 0.985)], 5), 0.0125, 8), BLACKP)
        md.add(xf(box(-0.021, -0.055, -0.024, 0.021, 0.075, 0.026, 0.014, 3), T(x + 0.01, 1.145, 0.975) @ rot('X', -0.20)), TRIM)
        md.add(xf(box(-0.012, 0.04, -0.030, 0.012, 0.062, -0.02, 0.004, 1), T(x + 0.01, 1.145, 0.975) @ rot('X', -0.20)), RED)
        md.add(lathe([(0.045, 0), (0.05, 0.02), (0.03, 0.05), (0.013, 0.07)], 14, T(x, 0.735, 1.10) @ AX['y']), RUB)
        md.add(tube([(x + 0.255, 0.80, 0.22), (x + 0.255, 0.905, 0.50), (x + 0.255, 1.00, 0.74)], 0.0135, 8), STEEL)
        md.add(tube([(x + 0.255, 0.965, 0.655), (x + 0.255, 1.025, 0.80)], 0.020, 10), TRIM)
        md.add(xf(box(-0.026, -0.015, -0.03, 0.026, 0.03, 0.03, 0.008, 2), T(x + 0.255, 1.036, 0.825) @ rot('X', -0.36)), TRIM)
        for s in (1, -1):
            md.add(xf(box(-0.045, -0.075, -0.008, 0.045, 0.075, 0.008, 0.006, 2), T(x + s * 0.095, 0.90, 1.735) @ rot('X', 0.5)), STEEL)
            md.add(tube([(x + s * 0.095, 0.86, 1.76), (x + s * 0.095, 0.79, 1.86)], 0.009, 6), TRIM)
    md.add(box(-0.13, 1.925, 0.98, 0.13, 1.985, 1.32, 0.015, 2), PLAST)
    [
        md.add(tube([(x, 1.928, z), (x, 1.912, z + 0.004)], 0.004, 6), STEEL)
        for x in (-0.09, -0.045, 0, 0.045, 0.09)
        for z in (1.04, 1.10, 1.16, 1.22)
    ]
    md.add(lathe([(0.028, -0.02), (0.032, 0.0), (0.026, 0.022), (0, 0.026)], 14, T(0, 1.86, 1.36) @ AX['-z']), TRIM)
    md.add(lathe([(0.030, 0), (0.022, -0.012), (0, -0.016)], 12, T(0, 1.972, 0.18) @ AX['y']), L_CAB)
    for x in (-0.10, 0.10):
        md.add(
            tube(
                spline(
                    [(x - 0.075, 1.86, 0.14), (x - 0.07, 1.94, 0.14), (x, 1.965, 0.14), (x + 0.07, 1.94, 0.14), (x + 0.075, 1.86, 0.14)], 4
                ),
                0.006,
                6,
            ),
            TRIM,
        )
        [
            md.add(
                lathe(
                    [(0.030, -0.018), (0.034, 0), (0.030, 0.018), (0, 0.02)], 14, T(x + s * 0.07, 1.84, 0.14) @ AX['x' if s > 0 else '-x']
                ),
                Mat('#2f5d3a', 0.5, l='plain'),
            )
            for s in (1, -1)
        ]


def rotor(spin=0):
    """main rotor about its own hub at the origin; blade one points ahead (+z), leading edges to the left (+x)"""
    md = Model()
    G = Mat('#33363a', 0.5, 0.2)
    md.add(
        lathe(
            [
                (0.0, -0.10),
                (0.050, -0.10),
                (0.052, -0.03),
                (0.13, -0.028),
                (0.15, -0.012),
                (0.15, 0.022),
                (0.12, 0.034),
                (0.055, 0.040),
                (0.050, 0.085),
                (0.032, 0.105),
                (0, 0.108),
            ],
            24,
            AX['y'],
        ),
        G,
    )
    md.add(lathe([(0.100, -0.345), (0.135, -0.340), (0.135, -0.315), (0.10, -0.31), (0.055, -0.305), (0.055, -0.33)], 24, AX['y']), STEEL)
    dk, yl, le = Mat('#2b2e32', 0.48, 0.0), Mat('#e8b008', 0.45), Mat('#a9afb3', 0.30, 0.9)
    for b in range(3):
        m = rot('Y', b * 2 * PI / 3)
        L = []
        L.append((box(-0.075, -0.020, 0.09, 0.075, 0.024, 0.46, 0.012, 2, None), G))
        L.append((box(-0.062, -0.040, 0.40, 0.062, 0.046, 0.78, 0.022, 3), COMP))
        L.append((lathe([(0.05, -0.055), (0.06, -0.045), (0.06, 0.045), (0.05, 0.055)], 14, T(0, 0, 0.40) @ AX['y']), STEEL))
        L.append((lathe([(0.030, -0.075), (0.034, -0.06), (0.034, 0.06), (0.030, 0.075)], 12, T(0.0, 0, 0.70) @ AX['y']), STEEL))
        L.append((lathe([(0.014, 0.0), (0.022, 0.004), (0.022, 0.05), (0.014, 0.054)], 10, T(0.0, 0.046, 0.60) @ AX['y']), STEEL))
        L.append((box(0.05, -0.018, 0.45, 0.165, 0.010, 0.53, 0.010, 2), STEEL))
        L.append((tube([(0.145, -0.01, 0.49), (0.128, -0.16, 0.33), (0.118, -0.32, 0.12)], 0.0095, 8), STEEL))
        L.append((lathe([(0.016, -0.018), (0.019, 0), (0.016, 0.018)], 10, T(0.145, -0.012, 0.49) @ AX['z']), TRIM))
        L.append((tube([(-0.105, -0.0, 0.30), (-0.095, 0.0, 0.62)], [0.026, 0.017], 10), COMP))
        st = [
            (0.74, 0.10, 0.0, 0.42),
            (0.86, 0.14, 0.0, 0.34),
            (1.02, 0.235, -0.012, 0.20),
            (1.20, 0.30, -0.02, 0.135),
            (1.8, 0.30, -0.02, 0.125),
            (2.6, 0.30, -0.02, 0.12),
            (3.4, 0.30, -0.02, 0.115),
            (4.2, 0.30, -0.02, 0.11),
            (4.46, 0.30, -0.02, 0.11),
            (4.47, 0.30, -0.02, 0.11),
            (4.72, 0.30, -0.02, 0.11),
            (4.73, 0.30, -0.02, 0.11),
            (4.90, 0.295, -0.024, 0.10),
            (5.00, 0.26, -0.045, 0.09),
            (5.05, 0.19, -0.075, 0.07),
        ]
        rows = []
        for r, ch, dx, th in st:
            tw = 0.19 - 0.035 * r + 0.0
            c, s = math.cos(tw), math.sin(tw)
            rows.append([(dx + (x + 0.0) * c - y * s, (x * s + y * c), r) for x, y in airfoil(ch, th, 7, 1)])
        bl = grid(rows, close=True, caps=True)
        fc = {}
        for f in bl.faces:
            c = f.calc_center_median()
            f.material_index = 1 if 4.465 < c.z < 4.725 else 0
            if c.x > 0.055 and 1.2 < c.z < 4.465:
                f.material_index = 2
        L.append((bl, [dk, yl, le]))
        L.append((box(-0.20, -0.004, 3.62, -0.155, 0.002, 3.86, 0), dk))
        for bm, mt in L:
            md.add(xf(bm, m), mt, 50 if bm is bl else 38)
    return md


def tailrotor():
    """tail rotor about its hub, turning in the y-z plane, on the +x side"""
    md = Model()
    G = Mat('#4a4e53', 0.45, 0.4)
    md.add(lathe([(0.034, -0.02), (0.040, 0.0), (0.040, 0.045), (0.026, 0.062), (0, 0.066)], 18, AX['x']), G)
    md.add(box(0.004, -0.13, -0.030, 0.040, 0.13, 0.030, 0.008, 2), G)
    md.add(lathe([(0.060, -0.085), (0.064, -0.08), (0.064, -0.066), (0.060, -0.062), (0.03, -0.062)], 18, AX['x']), STEEL)
    w, rd, bk = Mat('#e6e8e8', 0.42), Mat('#b9181a', 0.42), Mat('#2b2e32', 0.5)
    for b in range(2):
        m = rot('X', b * PI)
        st = [
            (0.11, 0.055, 0.4),
            (0.17, 0.09, 0.22),
            (0.24, 0.135, 0.13),
            (0.40, 0.14, 0.12),
            (0.519, 0.14, 0.115),
            (0.52, 0.14, 0.115),
            (0.619, 0.14, 0.11),
            (0.62, 0.14, 0.11),
            (0.70, 0.14, 0.10),
            (0.765, 0.125, 0.09),
            (0.80, 0.08, 0.06),
        ]
        rows = []
        for r, ch, th in st:
            tw = 0.12
            rows.append(
                [(0.022 + y * math.cos(tw) + x * math.sin(tw), r, x * math.cos(tw) - y * math.sin(tw)) for x, y in airfoil(ch, th, 6)]
            )
        bl = grid(rows, close=True, caps=True)
        for f in bl.faces:
            c = f.calc_center_median()
            f.material_index = 1 if 0.52 < c.y < 0.62 or c.y > 0.70 else 0 if c.y > 0.24 else 2
        md.add(xf(bl, m), [w, rd, bk], 50)
        md.add(xf(tube([(-0.07, 0.05, 0.052), (0.018, 0.14, 0.060)], 0.006, 6), m), STEEL)
    return md


if __name__ == '__main__':
    import pickle

    bpy.ops.wm.read_factory_settings(use_empty=True)
    H = os.path.dirname(os.path.abspath(__file__))
    fast = 'fast' in sys.argv
    pickle.dump(
        {
            'body': out(body(), not fast, 'heli body', 0.8),
            'rotor': out(rotor(), not fast, 'rotor', reach=0.5),
            'tail': out(tailrotor(), not fast, 'tail rotor', reach=0.3),
        },
        open(H + '/heli.pkl', 'wb'),
    )
