from kit import *


def side(s, xmin=0.3):
    return lambda f: (f.calc_center_median().x * s > xmin)


front = lambda z: (lambda f: f.calc_center_median().z > z)
rear = lambda z: (lambda f: f.calc_center_median().z < z)
top = lambda y: (lambda f: f.calc_center_median().y > y)


def shell(st, sub=2):
    rows = []
    for z, yb, ys, yc, wb, wm, ws, wt in st:
        h = ys - yb
        rows.append(
            [
                (0, yb, z),
                (wb * 0.6, yb, z),
                (wb, yb + 0.012, z),
                (wm * 0.985, yb + 0.17 * h, z),
                (wm, yb + 0.46 * h, z),
                (wm * 0.994, yb + 0.74 * h, z),
                (ws, ys - 0.018, z),
                (wt, ys + (yc - ys) * 0.42, z),
                (wt * 0.55, ys + (yc - ys) * 0.88, z),
                (0, yc, z),
            ]
        )
    bm = grid(rows, mirror=True)
    E = [e for e in bm.edges if e.is_boundary]
    bmesh.ops.holes_fill(bm, edges=E, sides=0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return subd(bm, sub)


def greenhouse(L, n=5.0, N=28, crown=0.05, sub=1):
    rows = []

    def ring(y, zf, zr, w, k=1):
        zc = (zf + zr) / 2
        hz = (zf - zr) / 2
        R = []
        for i in range(N):
            a = (i + 0.5) / N * 2 * PI
            c, s = math.cos(a), math.sin(a)
            e = 2 / n
            R.append((math.copysign(abs(c) ** e, c) * w * k, y, zc + math.copysign(abs(s) ** e, s) * hz * k))
        return R

    for y, zf, zr, w in L:
        rows.append(ring(y, zf, zr, w))
    y, zf, zr, w = L[-1]
    for k, h in ((0.93, 0.45), (0.72, 0.80), (0.36, 0.97)):
        rows.append(ring(y + crown * h, zf, zr, w, k))
    bm = grid(rows, close=True)
    E = [e for e in bm.edges if e.is_boundary and e.verts[0].co.y > y]
    bmesh.ops.holes_fill(bm, edges=E, sides=0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return subd(bm, sub)


def dens(bm, L=0.075, ax=2):
    """halve the edges that run along one axis where they are longer than L, so dents have something to bend"""
    E = [e for e in bm.edges if e.calc_length() > L and abs((e.verts[0].co - e.verts[1].co)[ax]) > 0.75 * e.calc_length()]
    bmesh.ops.subdivide_edges(bm, edges=E, cuts=1, use_grid_fill=True)
    return bm


def facing(bm, d):
    """turn an open sheet so that it looks along d"""
    bm.normal_update()
    if sum(f.normal.dot(V(d)) * f.calc_area() for f in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return bm


def probe(bm):
    t = BVHTree.FromBMesh(bm)

    def x(z, y, s=1):
        h = t.ray_cast(V((s * 3, y, z)), V((-s, 0, 0)), 4)
        return abs(h[0].x) if h[0] else 0.6

    def zz(x_, y, s=1):
        h = t.ray_cast(V((x_, y, s * 6)), V((0, 0, -s)), 8)
        return h[0].z if h[0] else 0

    return x, zz


def wheelwell(md, z, wr, w0, w1):
    for s in (1, -1):
        P = (
            [(wr + 0.055, -wr * 0.62)]
            + [(math.cos(a) * (wr + 0.055), math.sin(a) * (wr + 0.055)) for a in [i / 14 * PI for i in range(15)]]
            + [(-wr - 0.055, -wr * 0.62)]
        )
        bm = new()
        A = [[bm.verts.new((s * x, wr + 0.02 + y, z + c)) for c, y in P] for x in (w0, w1)]
        for i in range(16):
            bm.faces.new((A[0][i], A[0][i + 1], A[1][i + 1], A[1][i]))
        bm.faces.new(A[0])
        md.add(bm, DARK, 20)
        b2 = new()
        bmesh.ops.create_circle(b2, cap_ends=True, radius=wr * 0.9, segments=16)
        xf(b2, T(s * (w0 + 0.01), wr, z) @ AX['x'])
        md.add(b2, DARK, 20)


def seat(md, x, y, z, w, mat, h=0.62, back=0.12, head=True, pipe=None, s=0.4):
    md.add(box(x - w / 2, y, z - 0.05, x + w / 2, y + 0.15, z + 0.46, 0.045, 3), mat, uv=clothuv(None, s, (-x / s, 0)))
    b = box(x - w / 2 + 0.01, 0, -0.06, x + w / 2 - 0.01, h, 0.07, 0.045, 3, (0.88, 0.8))
    q = T(0, y + 0.08, z - 0.06) @ rot('X', -back)
    xf(b, q)
    md.add(b, mat, uv=clothuv(q, s, (-x / s, 0)))
    if pipe:  # welting sewn round the cushion and the back
        md.add(
            tube(
                rnd3(
                    [
                        (x - w / 2 + 0.02, y + 0.142, z - 0.03),
                        (x + w / 2 - 0.02, y + 0.142, z - 0.03),
                        (x + w / 2 - 0.02, y + 0.142, z + 0.44),
                        (x - w / 2 + 0.02, y + 0.142, z + 0.44),
                    ],
                    0.05,
                ),
                0.0065,
                5,
                True,
                uv=strip('piping'),
            ),
            pipe,
        )
        md.add(
            xf(
                tube(
                    rnd3(
                        [
                            (x - w / 2 + 0.035, 0.06, 0.062),
                            (x + w / 2 - 0.035, 0.06, 0.062),
                            (x + w / 2 - 0.055, h - 0.03, 0.055),
                            (x - w / 2 + 0.055, h - 0.03, 0.055),
                        ],
                        0.05,
                    ),
                    0.0065,
                    5,
                    True,
                    uv=strip('piping'),
                ),
                q,
            ),
            pipe,
        )
    if head:
        b = box(x - 0.12, h + 0.03, -0.05, x + 0.12, h + 0.20, 0.04, 0.035, 3)
        xf(b, T(0, y + 0.08, z - 0.08) @ rot('X', -back))
        md.add(b, mat)
        [
            md.add(
                xf(tube([(x + d, h - 0.03, -0.005), (x + d, h + 0.06, -0.005)], 0.006, 6), T(0, y + 0.08, z - 0.08) @ rot('X', -back)), CHR
            )
            for d in (-0.06, 0.06)
        ]


def rnd3(P, r, n=3):
    """round the corners of a loop in space"""
    out = []
    k = len(P)
    for i in range(k):
        p, a, b = V(P[i]), V(P[i - 1]), V(P[(i + 1) % k])
        s_ = p + (a - p).normalized() * r
        t = p + (b - p).normalized() * r
        for j in range(n + 1):
            u = j / n
            out.append(s_ * (1 - u) ** 2 + p * 2 * u * (1 - u) + t * u * u)
    return out


def steer(md, x, y, z, r=0.18, tilt=1.05):
    m = T(x, y, z) @ rot('X', -(PI / 2 - tilt) + PI)
    md.add(
        xf(
            tube(
                [(math.cos(i / 22 * 2 * PI) * r, math.sin(i / 22 * 2 * PI) * r, 0) for i in range(22)],
                0.012,
                8,
                True,
                uv=strip('grip', 0.4),
            ),
            m,
        ),
        VINYLB,
    )
    for a in (0.0, PI, 1.5 * PI):
        md.add(xf(tube([(0, 0, -0.02), (math.cos(a) * r, math.sin(a) * r, 0)], 0.010, 6), m), VINYLB)
    md.add(xf(lathe([(0, -0.04), (0.04, -0.03), (0.045, 0), (0.03, 0.012), (0, 0.014)], 12), m), VINYLB)
    md.add(tube([(x, y, z), (x, y - 0.22, z + 0.30)], 0.022, 8), VINYLB)


def lamp(md, bm, x, y, r, s=1, ring=CHR, zz=None, ind=None, bulb=HEAD):
    z = zz(x, y, s)
    f = carve(bm, circle(x, y, r * 1.02, 22), 'z', (front(0) if s > 0 else rear(0)))
    take(bm, f)
    m = T(x, y, z) @ AX['z' if s > 0 else '-z']
    md.add(lathe([(r * 1.13, -0.02), (r * 1.16, 0.006), (r * 1.07, 0.018), (r * 0.98, 0.008), (r * 0.96, -0.03)], 28, m), ring)
    md.add(
        facing(lathe([(r * 0.98, -0.012), (r * 0.86, -0.042), (r * 0.55, -0.072), (r * 0.25, -0.085), (0, -0.087)], 24, m), (0, 0, s)),
        BOWL if s > 0 else TAIL,
    )
    md.add(lathe([(r * 0.30, -0.075), (r * 0.26, -0.03), (0, -0.018)], 12, m), bulb)
    md.add(keepN(lathe([(r * 0.97, -0.004), (r * 0.8, 0.016), (r * 0.45, 0.028), (0, 0.032)], 24, m)), LENSG, 180, 'N', lensuv(x, y, r))


def lensuv(x, y, r):
    return lambda P, N: np.stack([(P[:, 0] - x) / r * 0.5 + 0.5, (P[:, 1] - y) / r * 0.5 + 0.5], 1)


def handle(md, px, z, y, s, mat):
    x = px(z, y, s)
    md.add(
        tube(
            spline(
                [
                    (s * (x - 0.004), y, z + 0.055),
                    (s * (x + 0.022), y + 0.002, z + 0.045),
                    (s * (x + 0.026), y + 0.002, z),
                    (s * (x + 0.022), y + 0.002, z - 0.045),
                    (s * (x - 0.004), y, z - 0.055),
                ],
                4,
            ),
            0.0075,
            8,
        ),
        mat,
    )
    md.add(
        lathe(
            [(0.0095, -0.004), (0.0095, 0.003), (0.007, 0.0045), (0.0065, 0.002), (0, 0.002)],
            12,
            T(s * px(z - 0.02, y - 0.035, s), y - 0.035, z - 0.02) @ AX['x' if s > 0 else '-x'],
        ),
        CHR,
    )
    md.add(
        box(
            s * px(z - 0.02, y - 0.035, s) - 0.001,
            y - 0.040,
            z - 0.0215,
            s * px(z - 0.02, y - 0.035, s) + s * 0.0028,
            y - 0.030,
            z - 0.0185,
            0,
        ),
        GAP,
    )  # keyhole


def mirror(md, x, y, z, s, mat, r=False):
    md.add(
        box(
            s * x - 0.005 if s > 0 else s * x - 0.13,
            y - 0.055,
            z - 0.045,
            s * x + 0.13 if s > 0 else s * x + 0.005,
            y + 0.065,
            z + 0.05,
            0.035,
            3,
        ),
        mat,
    )
    b = box(s * x + (0.012 if s > 0 else -0.118), y - 0.04, z - 0.05, s * x + (0.118 if s > 0 else -0.012), y + 0.05, z - 0.043, 0.01, 1)
    md.add(b, MIRR)


def floorpan(md, p, zf, zr, w, y):
    md.add(box(-w, y - 0.02, zr, w, y, zf, 0), CARPET)
    b = p['st'][len(p['st']) // 2][1]
    md.add(box(-w, b - 0.005, p['wb'][1] - p['wr'] + 0.06, w, b + 0.02, p['wb'][0] + p['wr'] - 0.06, 0), DARK)


def car(p):
    md = Model()
    B = keepN(dens(shell(p['st'], p.get('sub', 2))))
    px, pz = probe(B)
    wr = p['wr']
    f, r = p['wb']
    W = max(s[5] for s in p['st'])
    body = p.get('body', PAINT)
    gh = keepN(greenhouse(p['gh'], p.get('n', 5), crown=p.get('crown', 0.05)))
    gx, gz = probe(gh)
    belt = p.get('belt', p['gh'][0][0])
    # wheel arches
    for z in (f, r):
        wheelwell(md, z, wr, W - 0.30, W - 0.01)
        R = wr + p.get('arch', 0.05)
        for s in (1, -1):
            take(B, carve(B, circle(z, wr + 0.015, R, 26), 'x', side(s, W * 0.55)))
            P = []
            for i in range(17):
                a = -0.12 + i / 16 * (PI + 0.24)
                zz_, y = z + math.cos(a) * R, wr + 0.015 + math.sin(a) * R
                y = max(y, p['st'][len(p['st']) // 2][1] + 0.01)
                P.append((s * (px(zz_ + math.copysign(0.012, math.cos(a)), y + 0.012 * max(0, math.sin(a)), s) + 0.002), y, zz_))
            md.add(tube(P, p.get('lip', 0.011), 8), p.get('lipm', body))
    # doors, bonnet, boot: each front door, the bonnet and the boot lid are pieces of their own, so a crash can bend them open
    md.hinge = {}
    D_ = {}
    zfr, zre = p['st'][0][0], p['st'][-1][0]
    yb0 = p['st'][len(p['st']) // 2][1]

    def piece(n, P, ax, sel, under=0.012):
        q = take(B, carve(B, inset(P, 0.0058), ax, sel))
        md.cur = n
        lining(q, under, DARK.but(c='#1a1b1d', g=0), md)
        md.add(q, body, 180, 'N')
        md.cur = 0
        return q

    for k, g in enumerate(p['gaps']):
        for s in (1, -1):
            gapline(md, B, g, 'x', side(s, W * 0.5))
            if k == 0:
                D_[s] = piece(12 if s > 0 else 13, g, 'x', side(s, W * 0.5))
                zh = max(a[0] for a in g)
                md.hinge[12 if s > 0 else 13] = [round(s * px(zh, 0.6, s), 3), 0.6, round(zh, 3)]
    dz0, dz1 = min(a[0] for a in p['gaps'][0]), max(a[0] for a in p['gaps'][0])
    if 'hood' in p:
        hs = lambda f, y=p['hoody']: f.calc_center_median().y > y and f.calc_center_median().z > 0.2
        gapline(md, B, p['hood'], 'y', hs)
        H_ = piece(3, p['hood'], 'y', hs)
        zh = min(a[1] for a in p['hood'])
        yh = probe(H_)[1]
        hy = max((v.co.y for v in H_.verts if v.co.z < zh + 0.06), default=belt)
        md.hinge[3] = [0, round(hy, 3), round(zh, 3)]
        # engine bay, seen when the bonnet stands open
        a, b = zh + 0.10, max(q[1] for q in p['hood']) - 0.10
        yt = hy - 0.17
        md.cur = 14
        md.add(box(-0.50, yt - 0.10, a - 0.06, 0.50, yt - 0.07, b + 0.06, 0), DARK)
        md.add(box(-0.17, yt - 0.08, a + 0.08, 0.15, yt + 0.04, b - 0.18, 0.02, 1), STEEL.but(t='cast', g=0))
        md.add(lathe([(0.10, 0), (0.10, 0.05), (0.09, 0.06), (0, 0.062)], 14, T(-0.02, yt + 0.03, (a + b) / 2) @ AX['y']), TRIM.but(g=0))
        md.add(box(0.26, yt - 0.08, a + 0.04, 0.44, yt + 0.05, a + 0.20, 0.01, 1), TRIM.but(c='#23262b', g=0))
        md.add(box(-0.42, yt - 0.08, b - 0.07, 0.42, yt + 0.02, b - 0.03, 0.004, 1), ALU.but(t='mesh', g=0))
        md.cur = 0
    bs = lambda f: f.normal.y > 0.35 and f.calc_center_median().z < -0.6
    if 'boot' in p:
        gapline(md, B, p['boot'], 'y', bs)
        Q = piece(4, p['boot'], 'y', bs)
        zh = max(a[1] for a in p['boot'])
        md.hinge[4] = [0, round(max((v.co.y for v in Q.verts if v.co.z > zh - 0.06), default=belt), 3), round(zh, 3)]
    if 'hatch' in p:
        gapline(md, B, p['hatch'], 'z', rear(-1.2))
        Q = piece(4, p['hatch'], 'z', rear(-1.2))
        yh = max(a[1] for a in p['hatch'])
        md.hinge[4] = [0, round(yh, 3), round(min((v.co.z for v in Q.verts if v.co.y > yh - 0.06), default=zre), 3)]
    md.grime = grimer([(f, wr), (r, wr)], zre, yb0, p.get('arch', 0.05))
    # grille openings
    for P, bars, mt, dz in p.get('grille', []):
        s = 1
        xs = [a[0] for a in P]
        ys = [a[1] for a in P]
        q = rnd(P, 0.03)
        fz = pz(0, (min(ys) + max(ys)) / 2, 1)
        take(B, carve(B, q, 'z', front(0.8)))
        md.add(box(min(xs) - 0.02, min(ys) - 0.02, fz - 0.10, max(xs) + 0.02, max(ys) + 0.02, fz - 0.07, 0), ALU.but(c='#5a5e60', t='mesh'))
        ed = [(a, b, pz(a, b, 1) + 0.004) for a, b in q]
        md.add(tube(ed, 0.010, 8, True), mt)
        for i in range(bars):
            y = min(ys) + (i + 1) * (max(ys) - min(ys)) / (bars + 1)
            hw = max(xs) - 0.012
            md.add(tube([(x, y, pz(x, y, 1) - 0.012) for x in [hw * (k / 5 - 1) for k in range(11)]], dz, 6, flat=1), mt)
        for i in range(p.get('vbars', 0)):
            x = min(xs) + (i + 1) * (max(xs) - min(xs)) / (p['vbars'] + 1)
            md.add(
                tube([(x, min(ys) + 0.01, pz(x, min(ys) + 0.01, 1) - 0.014), (x, max(ys) - 0.01, pz(x, max(ys) - 0.01, 1) - 0.014)], dz, 6),
                mt,
            )
    # lamps
    for x, y, rr in p.get('round', []):
        for s in (1, -1):
            lamp(md, B, s * x, y, rr, 1, p.get('lring', CHR), pz)
    for P in p.get('hlamp', []):
        for s in (1, -1):
            Q = [(s * a, b) for a, b in P]
            q = rnd(Q, 0.022)
            fz = carve(B, q, 'z', front(0.8))
            g = take(B, fz)
            dk = take(g, g.faces[:], False)
            push(dk, -0.05)
            md.add(dk, Mat('#23272b', 0.25, 0.7), 180, 'N')
            rim_ = take(g, g.faces[:], False)
            rim(rim_, 0.05)
            gl = take(g, g.faces[:], False)
            push(gl, -0.002)
            md.add(gl, CLEARG, 180, 'N', lambda P, N: P[:, :2] * 8)
            cx = sum(a for a, _ in P) / len(P)
            cy = sum(b for _, b in P) / len(P)
            hh = (max(b for _, b in P) - min(b for _, b in P)) / 2
            k = min(0.056, hh * 0.74)
            for dx in ((0,) if abs(max(a for a, _ in P) - min(a for a, _ in P)) < 0.2 else (-0.062, 0.062)):
                zz_ = pz(s * (cx + dx), cy, 1)
                m = T(s * (cx + dx), cy, zz_ - 0.012) @ AX['z']
                md.add(facing(lathe([(k, -0.004), (k * 0.8, -0.03), (k * 0.4, -0.045), (0, -0.047)], 18, m), (0, 0, 1)), BOWL)
                md.add(lathe([(k * 0.62, -0.03), (k * 0.55, -0.004), (k * 0.25, 0.004), (0, 0.006)], 14, m), HEAD)
            md.add(tube([(s * a, b, pz(s * a, b, 1) - 0.008) for a, b in p['drl']], 0.006, 6), HEAD) if 'drl' in p else None
    for P, mt in p.get('tlamp', []):
        for s in (1, -1):
            Q = [(s * a, b) for a, b in P]
            fz = carve(B, rnd(Q, 0.02), 'z', rear(-0.8))
            g = take(B, fz)
            a = take(g, g.faces[:], False)
            push(a, -0.004)
            md.add(a, (INDL if s > 0 else INDR) if mt == 'ind' else mt, 180, 'N')
            md.add(tube([(a, b, pz(a, b, -1) - 0.002) for a, b in rnd(Q, 0.02)], p.get('tfr', 0.0045), 6, True), p.get('tfm', TRIM))
    for P, mt in p.get('tside', []):
        for s in (1, -1):
            g = take(B, carve(B, rnd(P, 0.02), 'x', side(s, W * 0.5)))
            push(g, 0.001)
            md.add(g, mt, 180, 'N')
    for x, y, rr, s_ in p.get('ind', []):
        for s in (1, -1):
            z = pz(s * x, y, s_)
            md.add(
                lathe([(rr * 1.15, -0.01), (rr * 1.18, 0.006), (rr * 0.95, 0.010)], 16, T(s * x, y, z) @ AX['z' if s_ > 0 else '-z']), CHR
            )
            md.add(
                lathe([(rr, 0.0), (rr * 0.8, 0.016), (rr * 0.4, 0.024), (0, 0.026)], 14, T(s * x, y, z) @ AX['z' if s_ > 0 else '-z']),
                INDL if s > 0 else INDR,
            )
    # two-tone lower trim
    if 'clad' in p:
        y0, y1 = p['clad']
        for s in (1, -1):
            c = take(B, carve(B, [(-3, y0), (3, y0), (3, y1), (-3, y1)], 'x', side(s, W * 0.45)))
            push(c, 0.004)
            md.add(c, TRIM, 180, 'N')
    if 'stripe' in p:
        y0, y1, z0, z1, m_ = p['stripe']
        for s in (1, -1):
            c = take(B, carve(B, [(z0, y0), (z1, y0), (z1, y1), (z0, y1)], 'x', side(s, W * 0.6)))
            md.add(c, m_, 180, 'N')
    md.add(B, body, 180, 'N')
    # chrome or rubber side line
    for y, z0, z1, rr, mt in p.get('line', []):
        for s in (1, -1):
            Z = sorted(
                set([z0 + (z1 - z0) * i / 18 for i in range(19)] + [q for q in (dz0, dz1) if min(z0, z1) < q < max(z0, z1)]), reverse=True
            )
            seg = []
            for z in Z + [None]:
                bad = z is None or any(math.hypot(z - w, y - wr) < wr + p.get('arch', 0.05) + 0.01 for w in (f, r))
                if bad:
                    if len(seg) > 1:
                        md.add(tube(seg, rr, 6), mt)
                    seg = []
                    md.cur = 0
                else:
                    seg.append((s * (px(z, y, s) + 0.002), y, z))
                    if z in (dz0, dz1) and dz0 < y + 9:
                        if len(seg) > 1:
                            md.add(tube(seg, rr, 6), mt)
                        seg = seg[-1:]
                        md.cur = (12 if s > 0 else 13) if z == dz1 and p['gaps'][0][0][1] < y < max(a[1] for a in p['gaps'][0]) else 0
    # greenhouse: windows then roof colour
    for P in p['side']:
        for s in (1, -1):
            window(md, gh, P, 'x', side(s, 0.3), p.get('wframe', TRIM), p.get('fw', 0.014))
    window(md, gh, p['ws'], 'z', front(p['wsz']), p.get('wframe', TRIM), 0.018, glass=p.get('gws', 'g_car'))
    window(md, gh, p['rs'], 'z', rear(p['rsz']), p.get('wframe', TRIM), 0.018, glass='g_rear')
    if 'roof' in p:
        y = p['roof'][0]
        bmesh.ops.bisect_plane(gh, geom=gh.verts[:] + gh.edges[:] + gh.faces[:], dist=1e-5, plane_co=V((0, y, 0)), plane_no=V((0, 1, 0)))
        rf = take(gh, [x for x in gh.faces if x.calc_center_median().y > y])
        md.add(rf, p['roof'][1], 180, 'N')
        gut = []
        for i in range(48):
            a = i / 48 * 2 * PI
            d = V((math.sin(a), 0, math.cos(a)))
            h = BVHTree.FromBMesh(rf).ray_cast(V((0, y + 0.004, (p['gh'][-1][1] + p['gh'][-1][2]) / 2)), d, 3)
            gut.append(h[0] + d * 0.004 if h[0] else None)
        gut = [q for q in gut if q is not None]
        md.add(tube([(q.x, y + 0.002, q.z) for q in gut], 0.0075, 6, True), p['roof'][3] if len(p['roof']) > 3 else CHR)
    HL = p.get('lin', CLOTH.but(c='#8f8c84'))
    lining(gh, 0.013, HL, md, 9)
    lining(rf if 'roof' in p else bmesh.new(), 0.013, HL, md, 7)
    md.add(gh, p.get('pillar', body), 180, 'N')
    # the deck under the glasshouse is cut away, so windows show a cabin and not a lid
    y0, zf, zr, w = p['gh'][1]
    n_ = p.get('n', 5)
    O = [
        (
            math.copysign(abs(math.cos(a)) ** (2 / n_), math.cos(a)) * (w - 0.030),
            (zf + zr) / 2 + math.copysign(abs(math.sin(a)) ** (2 / n_), math.sin(a)) * ((zf - zr) / 2 - 0.030),
        )
        for a in [(i + 0.5) / 36 * 2 * PI for i in range(36)]
    ]
    ty = lambda x, z: (lambda h: h[0].y if h[0] else belt)(BT.ray_cast(V((x, 3, z)), V((0, -1, 0)), 4))
    BT = BVHTree.FromBMesh(B)
    E_ = [(x, ty(x, z), z) for x, z in O]
    take(B, carve(B, O, 'y', lambda f: f.calc_center_median().y > belt - 0.16 and abs(f.normal.y) > 0.2))
    sl = new()
    a_ = [sl.verts.new((x, yy + 0.001, z)) for x, yy, z in E_]
    b_ = [sl.verts.new((x * 1.035, belt - 0.09, z + (0.02 if z > 0 else -0.02))) for x, yy, z in E_]
    for i in range(36):
        sl.faces.new((a_[i], b_[i], b_[(i + 1) % 36], a_[(i + 1) % 36]))
    sl.normal_update()
    [f.normal_flip() for f in sl.faces if f.normal.dot(V((-f.calc_center_median().x, 0, (zf + zr) / 2 - f.calc_center_median().z))) < 0]
    md.add(sl, p.get('card', VINYLB))
    y, zf, zr, w = p['gh'][-1]
    # bulkhead and kick panels, so no daylight comes up past the pedals
    zb = max(p['gh'][0][1] - 0.02, p['dash'] + 0.30)
    ys_ = [p['floor'] - 0.03 + (belt - p['floor']) * i / 7 for i in range(8)]
    md.add(facing(grid([[(-px(zb, y_, -1) + 0.004, y_, zb), (px(zb, y_, 1) - 0.004, y_, zb)] for y_ in ys_]), (0, 0, -1)), TRIM.but(g=0))
    md.add(
        facing(grid([[(px(zb, y_, 1) - 0.004, y_, zb + 0.004), (-px(zb, y_, -1) + 0.004, y_, zb + 0.004)] for y_ in ys_]), (0, 0, 1)),
        DARK.but(g=0),
    )
    fy = p['floor']
    floorpan(md, p, p['gh'][0][1] + 0.15, p['gh'][0][2] + 0.05, W * 0.86, fy)
    D = p['dash']
    dw = min(px(D + 0.05, belt - 0.05), gx(D + 0.05, belt + 0.02)) - 0.05
    md.add(box(-dw, fy + 0.30, D, dw, belt + 0.015, D + 0.30, 0.05, 3), p.get('dashm', VINYLB))
    md.add(box(-dw * 0.93, belt - 0.01, D + 0.20, dw * 0.93, belt + 0.012, D + 0.46, 0.01, 1), p.get('dashm', VINYLB))
    md.add(box(p['dx'] - 0.17, belt - 0.055, D - 0.02, p['dx'] + 0.17, belt + 0.058, D + 0.16, 0.03, 2), VINYLB)
    old = 'gws' in p
    face(md, 'd_taxi' if old else 'd_car', T(p['dx'], belt + 0.002, D - 0.0215) @ AX['-z'], 0.29, 0.104, PIC)
    face(md, 'd_radio', T(0.02, belt - 0.155, D - 0.002) @ AX['-z'], 0.18, 0.064, PIC)
    face(md, 'd_heat' if not old else 'd_sw', T(0.02, belt - 0.235, D - 0.002) @ AX['-z'], 0.18, 0.060, PIC)
    for x in ((-p['dx'] - 0.13, -p['dx'] + 0.13, 0.02) if not old else ()):
        face(md, 'd_vent', T(x, belt - 0.075, D - 0.002) @ AX['-z'], 0.115, 0.070, PIC)
    md.add(box(-p['dx'] - 0.17, belt - 0.29, D - 0.004, -p['dx'] + 0.17, belt - 0.15, D + 0.01, 0.012, 1), p.get('dashm', VINYLB))
    md.add(
        box(-p['dx'] - 0.03, belt - 0.185, D - 0.010, -p['dx'] + 0.03, belt - 0.170, D + 0.01, 0.004, 1), CHR if old else VINYLB
    )  # glove box
    for i, (dx, w_) in enumerate(((0.085, 0.030), (0, 0.045), (-0.075, 0.045))):
        md.add(tube([(p['dx'] + dx, fy + 0.20, D + 0.10), (p['dx'] + dx, fy + 0.13, D + 0.02)], 0.007, 6), STEEL)
        md.add(box(p['dx'] + dx - w_ / 2, fy + 0.09, D + 0.005, p['dx'] + dx + w_ / 2, fy + 0.15, D + 0.02, 0.004, 1), RUB.but(g=0))
    if old:
        md.add(
            tube(
                spline(
                    [
                        (p['dx'] + 0.02, belt - 0.03, D + 0.02),
                        (p['dx'] + 0.12, belt - 0.01, D - 0.05),
                        (p['dx'] + 0.20, belt + 0.01, D - 0.08),
                    ],
                    4,
                ),
                0.007,
                6,
            ),
            CHR,
        )
        md.add(
            lathe([(0, -0.016), (0.013, -0.010), (0.016, 0), (0.013, 0.010), (0, 0.016)], 10, T(p['dx'] + 0.205, belt + 0.012, D - 0.082)),
            TRIM,
        )  # column shift
    else:
        md.add(
            lathe([(0.055, 0), (0.045, 0.03), (0.022, 0.07), (0.012, 0.085)], 12, T(0, fy + 0.10, D - 0.20) @ AX['y']),
            VINYLB.but(t='rexine'),
        )
        md.add(tube([(0, fy + 0.17, D - 0.20), (0, fy + 0.30, D - 0.215)], 0.007, 6), CHR)
        md.add(
            lathe([(0, -0.022), (0.016, -0.014), (0.021, 0.004), (0.015, 0.018), (0, 0.022)], 12, T(0, fy + 0.31, D - 0.217) @ AX['y']),
            TRIM,
        )
        md.add(box(-0.09, fy, D - 0.80, 0.09, fy + 0.12, D - 0.08, 0.02, 1), VINYLB)
    md.add(
        tube(
            [(-0.05 if not old else 0.05, fy + 0.14, D - 0.62), (-0.05 if not old else 0.05, fy + 0.20, D - 0.44)],
            0.013,
            8,
            uv=strip('grip'),
        ),
        VINYLB,
    )  # handbrake
    yv = p['ws'][-1][1]
    zv = gz(0, yv - 0.03, 1)
    md.add(box(-0.11, yv - 0.075, zv - 0.10, 0.11, yv - 0.020, zv - 0.085, 0.012, 1), TRIM.but(g=0))
    md.add(box(-0.10, yv - 0.068, zv - 0.1015, 0.10, yv - 0.027, zv - 0.0995, 0), MIRR.but(g=0))
    md.add(tube([(0, yv - 0.02, zv - 0.09), (0, yv + 0.02, zv - 0.05)], 0.006, 6), TRIM.but(g=0))
    for s in (1, -1):
        md.add(
            xf(
                box(-0.16, -0.011, -0.075, 0.16, 0.011, 0.075, 0.010, 1),
                T(s * 0.26, gz(s * 0.26, yv, 1) * 0 + yv + 0.018, gz(s * 0.26, yv + 0.01, 1) - 0.10) @ rot('X', 0.32),
            ),
            p.get('visor', CLOTH.but(c='#77746c')),
        )
    steer(md, p['dx'], belt + 0.015, D - 0.10, 0.18)
    for x in (p['dx'], -p['dx']):
        seat(
            md,
            x,
            fy + 0.12,
            D - 0.72,
            0.48,
            p['seat'],
            p.get('sh', 0.60),
            head=p.get('heads', True),
            pipe=p.get('pipe'),
            s=p.get('ss', 0.4),
        )
    md.add(
        box(-W * 0.78, fy + 0.10, p['bench'], W * 0.78, fy + 0.28, p['bench'] + 0.46, 0.05, 3),
        p['seat'],
        uv=clothuv(None, p.get('ss', 0.4)),
    )
    b = box(-W * 0.76, 0, -0.06, W * 0.76, p.get('bh', 0.56), 0.06, 0.05, 3)
    q = T(0, fy + 0.18, p['bench'] + 0.02) @ rot('X', -0.16)
    xf(b, q)
    md.add(b, p['seat'], uv=clothuv(q, p.get('ss', 0.4)))
    md.add(box(-W * 0.80, belt - 0.05, p['gh'][0][2] + 0.09, W * 0.80, belt - 0.03, p['bench'] - 0.02, 0), p.get('card', VINYLB))
    for s in (1, -1):
        z0, z1 = p['gh'][0][2] + 0.16, p['gh'][0][1] - 0.03
        md.add(
            facing(
                grid(
                    [
                        [
                            (s * (px(z0 + (z1 - z0) * i / 8, y, s) - (0.05 if y < belt - 0.06 else 0.075)), y, z0 + (z1 - z0) * i / 8)
                            for y in (fy, (fy + belt) / 2, belt - 0.07, belt - 0.012)
                        ]
                        for i in range(9)
                    ]
                ),
                (-s, 0, 0),
            ),
            p.get('card', VINYLB),
        )
        md.add(
            lathe(
                [(0.016, 0), (0.016, 0.02), (0, 0.022)], 10, T(s * (W - 0.105), belt - 0.27, p['dash'] - 0.42) @ AX['-x' if s > 0 else 'x']
            ),
            CHR,
        )
        md.add(tube([(s * (W - 0.128), belt - 0.27, p['dash'] - 0.42), (s * (W - 0.135), belt - 0.33, p['dash'] - 0.45)], 0.006, 6), CHR)
        md.add(
            box(s * (W - 0.115) - 0.03, belt - 0.23, p['dash'] - 0.75, s * (W - 0.115) + 0.02, belt - 0.19, p['dash'] - 0.35, 0.015, 2),
            p.get('card', VINYLB),
        )
    for z, yy in p.get('handles', []):
        for s in (1, -1):
            md.cur = (12 if s > 0 else 13) if dz0 < z < dz1 else 0
            handle(md, px, z, yy, s, p.get('hmat', CHR))
            md.cur = 0
    zz_ = lambda yy: gz(-0.2, yy, 1)
    for x in (-0.42, 0.10):
        wiper(md, None, x, p['ws'][0][1] + 0.01, p['ws'][0][1] + 0.23, zz_)
    if 'mir' in p:
        for s in (1, -1):
            md.cur = 5 if s > 0 else 6
            mirror(md, p['mir'][0], p['mir'][1], p['mir'][2], s, p.get('mirm', body))
            md.cur = 0
    if 'extra' in p:
        p['extra'](md, px, pz, gx, gz, B, gh, D_)
    md.S = []
    md.drv = [p['dx'], round(fy + 0.27, 3), round(D - 0.60, 3)]
    md.wheelS = [p['dx'], round(belt + 0.015, 3), round(D - 0.10, 3), 0.18, round(fy, 3)]
    for sg, (y, hw, hh) in ((1, p['plf']), (-1, p['plr'])):
        z = max(sg * pz(x, y + b, sg) for x in (-hw, -hw * 0.5, 0, hw * 0.5, hw) for b in (-hh, 0, hh))
        z = max(z, p.get('plz', {}).get(sg, 0))
        md.cur = 8 if sg > 0 else 9
        md.add(
            box(
                -hw - 0.012,
                y - hh - 0.012,
                min(sg * (z - 0.012), sg * (z + 0.006)),
                hw + 0.012,
                y + hh + 0.012,
                max(sg * (z - 0.012), sg * (z + 0.006)),
                0.004,
                1,
            ),
            TRIM,
        )
        md.cur = 0
        md.S.append([0, round(y, 3), round(sg * (z + 0.0085), 4), sg, hw, hh])
    L = (
        p['round'][0][:2]
        if p.get('round')
        else (sum(a for a, _ in p['hlamp'][0]) / len(p['hlamp'][0]), sum(b for _, b in p['hlamp'][0]) / len(p['hlamp'][0]))
    )
    R = p['tlamp'][0][0]
    R = (sum(a for a, _ in R) / len(R), sum(b for _, b in R) / len(R))
    md.head = [round(L[0], 3), round(L[1], 3), round(pz(L[0], L[1], 1) + 0.03, 3)]
    md.tail = [round(R[0], 3), round(R[1], 3), round(pz(R[0], R[1], -1) - 0.03, 3)]
    md.side = round(px(-0.55, 0.88, 1) + 0.006, 4)
    return md


def garl(md, x, y, z, r, i):
    """one marigold of a garland: a ruffled ball, seen from half a metre away through the windscreen"""
    q = lathe(
        [(0, -r * 0.94), (r * 0.66, -r * 0.78), (r * 1.02, -r * 0.10), (r * 0.84, r * 0.48), (r * 0.40, r * 0.82), (0, r * 0.70)],
        10,
        None,
        uv=strip('mariO' if i % 3 else 'mariY', 0.05),
    )
    for v in q.verts:
        a = math.atan2(v.co.y, v.co.x)
        if v.co.x**2 + v.co.y**2 > 1e-9:
            k = 1 + 0.075 * math.cos(a * 5 + (1.6 if v.co.z > 0 else 0))
            v.co.x *= k
            v.co.y *= k
    md.add(xf(q, T(x, y, z) @ rot('Y', i * 1.7) @ rot('X', i * 0.9)), Mat((1, 1, 1), 0.85, t='trim', g=0), 180)


PIC = Mat((1, 1, 1), 0.35, t='dash', k=3, g=0)
CARR = Mat('#aeb3b5', 0.40, 0.55, t='steel', w=0.8)


def bumper(md, P, prof, mat):
    """sweep a flat profile (list of (out,up)) along a plan curve of (x,z) points"""
    P = spline([(x, 0, z) for x, z in P], 5)
    bm = new()
    R = []
    for i, q in enumerate(P):
        d = (P[min(len(P) - 1, i + 1)] - P[max(0, i - 1)]).normalized()
        n = V((d.z, 0, -d.x))
        R.append([bm.verts.new(q + n * o + V((0, u, 0))) for o, u in prof])
    k = len(prof)
    for a, b in zip(R, R[1:]):
        for i in range(k):
            bm.faces.new((a[i], a[(i + 1) % k], b[(i + 1) % k], b[i]))
    bm.faces.new(R[0][::-1])
    bm.faces.new(R[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    md.add(bm, mat, 50)


RB = lambda h, t: [
    (t * math.cos(a) * 0.5 if math.cos(a) > 0 else t * math.cos(a) * 0.35, h * 0.5 * math.copysign(abs(math.sin(a)) ** 0.7, math.sin(a)))
    for a in [i / 14 * 2 * PI for i in range(14)]
]


def taxi():
    def ex(md, px, pz, gx, gz, B, gh, D_):
        for s, z0, y in ((1, 1.985, 0.405), (-1, -1.945, 0.42)):
            pts = [
                (-0.735, z0 - s * 0.30),
                (-0.725, z0 - s * 0.10),
                (-0.60, z0 + s * 0.035),
                (-0.3, z0 + s * 0.075),
                (0, z0 + s * 0.085),
                (0.3, z0 + s * 0.075),
                (0.60, z0 + s * 0.035),
                (0.725, z0 - s * 0.10),
                (0.735, z0 - s * 0.30),
            ]
            if s > 0:
                pts = pts[::-1]
            b = Model()
            b.cur = md.cur = 1 if s > 0 else 2
            bumper(b, pts, RB(0.105, 0.05), CHR)
            [xf(q[0], T(0, y, 0)) for q in b.parts]
            md.parts += b.parts
            md.hinge[md.cur] = [0.62, y, round(z0 - s * 0.02, 3)]
            for x in (-0.33, 0.33):
                md.add(box(x - 0.025, y - 0.085, z0 + s * 0.09 - 0.02, x + 0.025, y + 0.095, z0 + s * 0.09 + 0.035, 0.018, 3), CHR)
        md.cur = 0
        # carrier
        R = [(-0.46, 0.30), (0.46, 0.30), (0.46, -0.92), (-0.46, -0.92)]
        for h in (1.535, 1.625):
            md.add(tube([(x, h, z) for x, z in rnd(R, 0.06)], 0.0095, 8, True), CARR)
        for x, z in ((-0.46, 0.28), (0.46, 0.28), (-0.46, -0.32), (0.46, -0.32), (-0.46, -0.90), (0.46, -0.90)):
            md.add(tube([(x * 1.13, 1.375, z * (0.98)), (x * 1.02, 1.47, z), (x, 1.64, z)], 0.0095, 8), CARR)
            md.add(box(x * 1.13 - 0.018, 1.355, z * 0.98 - 0.022, x * 1.13 + 0.018, 1.385, z * 0.98 + 0.022, 0.006, 1), STEEL)
        for i in range(6):
            z = 0.18 - i * 0.21
            md.add(tube([(-0.46, 1.535, z), (0.46, 1.535, z)], 0.0085, 6), CARR)
        for x in (-0.30, -0.10, 0.10, 0.30):
            md.add(box(x - 0.032, 1.543, -0.90, x + 0.032, 1.553, 0.28, 0.002, 1), Mat('#8a6a44', 0.8, t='planks'))
        md.cur = 7
        md.add(box(-0.185, 1.455, 0.115, 0.185, 1.60, 0.20, 0.02, 3), SIGNL)
        md.add(box(-0.06, 1.41, 0.13, 0.06, 1.46, 0.19, 0.01), TRIM)
        md.cur = 0
        # meter by the windscreen, incense and garland on the dash
        m = T(0.27, 0.985, 0.44) @ rot('Y', -0.35)
        md.add(xf(box(-0.085, -0.055, -0.03, 0.085, 0.055, 0.05, 0.012, 2), m), TRIM.but(g=0))
        face(md, 'd_meter', m @ T(0, 0, -0.0315) @ AX['-z'], 0.150, 0.075, PIC)
        md.add(xf(tube([(0, -0.05, 0.01), (0, -0.12, 0.03)], 0.010, 6), m), STEEL.but(g=0))
        for i in range(23):
            t = i / 22
            garl(
                md,
                -0.30 + 0.60 * t,
                1.300 - 0.075 * math.sin(t * PI) - 0.02 * math.sin(t * 2 * PI) ** 2,
                0.355 - 0.05 * math.sin(t * PI) * 0.3,
                0.0155,
                i,
            )
        for x in (-0.30, 0.30):
            [garl(md, x, 1.285 - 0.024 * j, 0.352, 0.013, j) for j in range(1, 5)]
        # a brass lotus lamp and a framed harbour picture on the dash, a phone on its cradle
        BR = Mat('#b98a2e', 0.25, 0.95, g=0)
        md.add(
            lathe(
                [
                    (0.030, 0),
                    (0.026, 0.006),
                    (0.008, 0.012),
                    (0.007, 0.022),
                    (0.024, 0.030),
                    (0.034, 0.044),
                    (0.030, 0.044),
                    (0.020, 0.034),
                    (0, 0.032),
                ],
                16,
                T(0.02, 0.876, 0.60) @ AX['y'],
            ),
            BR,
        )
        [
            md.add(
                xf(
                    lathe([(0, 0), (0.010, 0.012), (0.012, 0.024), (0, 0.046)], 6),
                    T(0.02, 0.900, 0.60) @ rot('Y', i / 8 * 2 * PI) @ rot('X', 0.95),
                ),
                BR,
            )
            for i in range(8)
        ]
        m = T(0.13, 0.925, 0.60) @ rot('Y', -0.2) @ rot('X', -0.18)
        md.add(xf(box(-0.036, -0.045, -0.004, 0.036, 0.045, 0.004, 0.003, 1), m), BR)
        face(md, 'd_photo', m @ T(0, 0, -0.0045) @ AX['-z'], 0.060, 0.076, PIC)
        m = T(-0.09, 0.935, 0.44) @ rot('Y', 0.25) @ rot('X', -0.2)
        md.add(xf(box(-0.040, -0.078, -0.005, 0.040, 0.078, 0.005, 0.006, 1), m), TRIM.but(g=0))
        face(md, 'd_phone', m @ T(0, 0, -0.0056) @ AX['-z'], 0.074, 0.148, PIC)
        face(md, 'd_tariff', T(0.50, 1.04, 0.27) @ rot('Y', -1.25) @ AX['-z'], 0.09, 0.135, PIC)
        for s in (1, -1):
            md.cur = 5 if s > 0 else 6
            md.add(
                lathe([(0, -0.03), (0.04, -0.02), (0.055, 0.0), (0.055, 0.012), (0.050, 0.013)], 16, T(s * 0.70, 1.0, 1.02) @ AX['-z']), CHR
            )
            md.add(lathe([(0.051, 0.0125), (0, 0.0135)], 16, T(s * 0.70, 1.0, 1.02) @ AX['-z']), MIRR)
            md.add(tube([(s * 0.66, 0.90, 1.02), (s * 0.70, 0.985, 1.03)], 0.007, 6), CHR)
            md.cur = 0
        # hand lettering on the doors, permit number of its own
        for s in (1, -1):
            sd = side(s, 0.4)
            decal(md, D_[s], 'taxi_round', 'x', s, (0.26, 0.515), 0.27, 0.27, BLACKP, sd, round_=True)
            q = md.parts[-1][0]
            dg = take(
                q,
                carve(q, [(0.26 - 0.068, 0.500), (0.26 + 0.068, 0.500), (0.26 + 0.068, 0.545), (0.26 - 0.068, 0.545)], 'x', lambda f: True),
            )
            md.cur = 12 if s > 0 else 13
            md.parts[-1] = md.parts[-1][:5] + (md.cur,)
            md.add(
                dg,
                BLACKP.but(d='decalA', k=4),
                180,
                'N',
                lambda P, N, s=s: np.stack(
                    [np.clip((0.5 - s * (P[:, 2] - 0.26) / 0.136), 0, 1) * 4, np.clip((P[:, 1] - 0.500) / 0.045, 0, 1)], 1
                ),
            )
            md.cur = 0
            decal(md, B, 'taxi_cap', 'x', s, (-0.50, 0.50), 0.40, 0.10, BLACKP, sd)
        decal(md, B, 'taxi_boot', 'z', -1, (-0.27, 0.795), 0.24, 0.066, BLACKP, rear(-1.5)) if 0 else None
        # mudflaps, filler cap, tailpipe
        for s in (1, -1):
            for z in (0.80, -1.52):
                m = T(s * 0.60, 0.255, z) @ rot('X', -0.06)
                md.add(xf(box(-0.095, -0.125, -0.004, 0.095, 0.125, 0.004, 0.003, 1), m), RUB)
                face(md, 'flap_car', m @ T(0, 0, -0.0046) @ AX['-z'], 0.17, 0.17, RUB.but(d='decalA', k=2))
        x = px(-1.52, 0.80, 1)
        md.add(
            lathe(
                [(0.040, -0.006), (0.042, 0.006), (0.036, 0.012), (0.014, 0.013), (0.012, 0.018), (0, 0.018)],
                18,
                T(x, 0.80, -1.52) @ AX['x'],
            ),
            CHR,
        )
        md.add(
            tube(spline([(-0.40, 0.20, -1.2), (-0.40, 0.19, -1.7), (-0.41, 0.20, -1.99)], 4), [0.018] * 8 + [0.021], 10),
            STEEL.but(t='rust', c='#7a6a5c'),
        )
        md.add(tube([(0.60, 0.88, 1.35), (0.60, 1.55, 1.28)], 0.0035, 5), STEEL)
        for y, z, w in ((0.955, 0.99, 0.0),):
            pass

    P = dict(
        st=[
            (1.955, 0.36, 0.755, 0.775, 0.44, 0.53, 0.49, 0.34),
            (1.86, 0.29, 0.825, 0.855, 0.55, 0.655, 0.60, 0.42),
            (1.62, 0.25, 0.862, 0.915, 0.61, 0.705, 0.645, 0.47),
            (1.15, 0.22, 0.875, 0.945, 0.64, 0.727, 0.665, 0.49),
            (0.70, 0.205, 0.885, 0.955, 0.65, 0.735, 0.675, 0.50),
            (0.10, 0.20, 0.888, 0.93, 0.65, 0.738, 0.675, 0.50),
            (-0.60, 0.20, 0.888, 0.93, 0.65, 0.738, 0.672, 0.50),
            (-1.10, 0.21, 0.885, 0.935, 0.645, 0.732, 0.665, 0.49),
            (-1.55, 0.245, 0.872, 0.918, 0.62, 0.712, 0.645, 0.47),
            (-1.83, 0.30, 0.845, 0.868, 0.56, 0.665, 0.60, 0.42),
            (-1.935, 0.36, 0.795, 0.805, 0.47, 0.57, 0.52, 0.36),
        ],
        wr=0.295,
        wb=(1.18, -1.16),
        body=BLACKP,
        pillar=BLACKP,
        gh=[
            (0.865, 0.80, -1.16, 0.655),
            (0.93, 0.735, -1.125, 0.645),
            (1.15, 0.53, -0.99, 0.605),
            (1.345, 0.335, -0.84, 0.560),
            (1.395, 0.27, -0.78, 0.535),
        ],
        n=4.6,
        crown=0.075,
        gws='g_taxi',
        lin=Mat((1, 1, 1), 0.8, t='print', g=0),
        visor=VINYL,
        pipe=Mat('#c99a2e', 0.5, t='trim', g=0),
        ss=0.46,
        roof=(1.352, YELP, False),
        tfm=CHR,
        tfr=0.006,
        bh=0.44,
        gaps=[
            [(0.66, 0.27), (0.66, 0.862), (-0.16, 0.862), (-0.16, 0.27)],
            [(-0.175, 0.27), (-0.175, 0.862), (-0.90, 0.862), (-0.90, 0.62), (-0.70, 0.27)],
        ],
        hood=[(-0.47, 0.84), (0.47, 0.84), (0.40, 1.84), (-0.40, 1.84)],
        hoody=0.80,
        boot=[(-0.46, -1.16), (0.46, -1.16), (0.42, -1.86), (-0.42, -1.86)],
        booty=0.78,
        grille=[([(-0.37, 0.50), (0.37, 0.50), (0.37, 0.70), (-0.37, 0.70)], 7, CHR, 0.0065)],
        round=[(0.525, 0.655, 0.092)],
        ind=[(0.525, 0.505, 0.030, 1)],
        tlamp=[
            ([(0.525, 0.60), (0.60, 0.60), (0.60, 0.70), (0.525, 0.70)], TAIL),
            ([(0.530, 0.562), (0.595, 0.562), (0.595, 0.594), (0.530, 0.594)], REV),
            ([(0.525, 0.705), (0.60, 0.705), (0.60, 0.765), (0.525, 0.765)], 'ind'),
        ],
        line=[(0.715, 1.80, -1.80, 0.0085, CHR), (0.245, 0.82, -0.80, 0.010, CHR)],
        side=[
            [(0.585, 0.925), (0.255, 1.315), (-0.125, 1.328), (-0.125, 0.925)],
            [(-0.185, 0.925), (-0.185, 1.328), (-0.62, 1.312), (-0.80, 1.12), (-0.845, 0.925)],
        ],
        ws=[(-0.565, 0.935), (0.565, 0.935), (0.475, 1.318), (-0.475, 1.318)],
        wsz=0.25,
        rs=[(-0.52, 0.965), (0.52, 0.965), (0.43, 1.298), (-0.43, 1.298)],
        rsz=-0.72,
        wframe=CHR,
        fw=0.011,
        plf=(0.405, 0.21, 0.066),
        plr=(0.60, 0.21, 0.066),
        plz={1: 2.098},
        floor=0.27,
        dash=0.42,
        dx=-0.32,
        bench=-0.98,
        seat=Mat((1, 1, 1), 0.62, t='print', g=0),
        heads=False,
        sh=0.50,
        dashm=BLACKP,
        card=VINYL,
        handles=[(-0.05, 0.80), (-0.79, 0.80)],
        lip=0.009,
        arch=0.045,
        extra=ex,
    )
    return car(P)


def modern(k):
    def ex(md, px, pz, gx, gz, B, gh, D_):
        # bumper covers with their own seam; they hang and drop after a knock, a beam shows behind
        for s, n in ((1, 1), (-1, 2)):
            zz = k['st'][0][0] if s > 0 else k['st'][-1][0]
            z1 = zz - s * 0.30
            yB = k['st'][len(k['st']) // 2][1] + (0.335 if s > 0 else 0.30)
            if s > 0 and k.get('police'):
                yB -= 0.02
            for co, no in ((V((0, yB, 0)), V((0, 1, 0))), (V((0, 0, z1)), V((0, 0, 1)))):
                F_ = [f for f in B.faces if (f.calc_center_median().z - z1) * s > -0.12 and f.calc_center_median().y < yB + 0.12]
                g = set(F_)
                [g.update(f.edges) or g.update(f.verts) for f in F_]
                bmesh.ops.bisect_plane(B, geom=list(g), dist=1e-5, plane_co=co, plane_no=no)
            q = take(B, [f for f in B.faces if (f.calc_center_median().z - z1) * s > 0 and f.calc_center_median().y < yB])
            if q.faces:
                md.cur = n
                rim(q, 0.016)
                md.add(q, PAINT, 50, None)
                md.cur = 0
                md.hinge[n] = [round(k['st'][3][5] * 0.85, 3), round(yB - 0.12, 3), round(zz - s * 0.12, 3)]
            md.add(
                box(-0.56, yB - 0.20, min(zz - s * 0.17, zz - s * 0.10), 0.56, yB - 0.08, max(zz - s * 0.17, zz - s * 0.10), 0.008, 1),
                STEEL.but(t='rust', c='#4a4d50'),
            )
        nm = k.get('nm')
        if nm:
            decal(
                md,
                B if 'hatch' not in k else [q[0] for q in md.parts if q[5] == 4][-1],
                nm,
                'z',
                -1,
                (0.36, k['belt'] - 0.10 if 'hatch' in k else k['belt'] - 0.115),
                0.20,
                0.025,
                PAINT,
                rear(-1.2),
            )
        for s in (1, -1):
            m = T(s * (k['st'][5][5] - 0.10), k['wr'] * 0.72, k['wb'][1] - k['wr'] - 0.10)
            md.add(xf(box(-0.10, -0.10, -0.003, 0.10, 0.12, 0.003, 0.002, 1), m), RUB)
        for s in (1, -1):
            z = k['wb'][0] - k['wr'] - 0.13
            md.add(
                lathe(
                    [(0.022, -0.004), (0.022, 0.004), (0.016, 0.009), (0, 0.010)],
                    12,
                    T(s * px(z, k['belt'] - 0.22, s), k['belt'] - 0.22, z) @ AX['x' if s > 0 else '-x'] @ M.Diagonal((1, 0.6, 1, 1)),
                ),
                INDL if s > 0 else INDR,
            )  # side repeaters
        for x in k.get('rails', []):
            for s in (1, -1):
                y = k['gh'][-1][0]
                md.add(
                    tube(
                        spline(
                            [
                                (s * x, y + 0.01, k['gh'][-1][1] - 0.10),
                                (s * x, y + 0.075, k['gh'][-1][1] - 0.22),
                                (s * x, y + 0.075, k['gh'][-1][2] + 0.25),
                                (s * x, y + 0.01, k['gh'][-1][2] + 0.12),
                            ],
                            5,
                        ),
                        0.014,
                        8,
                    ),
                    ALU,
                )
        y = k['belt'] - 0.32
        H = [(x, y + 0.115, pz(x, y + 0.115, -1) - 0.006) for x in [-0.30 + 0.06 * i for i in range(11)]]
        md.cur = 4 if 'hatch' in k else 0
        md.add(tube(H, 0.011, 8), CHR if not k.get('police') else TRIM)
        md.cur = 0
        g = [(x, y - 0.085, pz(x, y - 0.085, -1) + 0.002) for x in [-0.27 + 0.054 * i for i in range(11)]]
        md.add(tube(g, 0.006, 6), TRIM)
        yb = k['st'][-1][1] + 0.05
        md.cur = 2
        md.add(tube([(x, yb, pz(x, yb, -1) - 0.001) for x in [-0.45 + 0.09 * i for i in range(11)]], 0.022, 8, flat=0.5), TRIM)
        md.cur = 0
        yt = k['gh'][-1][0] - 0.03
        zt = gz(0, yt, -1)
        md.add(box(-0.13, yt - 0.012, zt - 0.012, 0.13, yt + 0.012, zt + 0.02, 0.006, 1), TAIL)
        if k.get('police'):
            y = k['gh'][-1][0] + 0.05
            md.cur = 7
            md.add(box(-0.58, y, -0.14, 0.58, y + 0.045, 0.14, 0.015), TRIM)
            md.add(box(0.07, y + 0.045, -0.115, 0.57, y + 0.155, 0.115, 0.03, 3), SIRR)
            md.add(box(-0.57, y + 0.045, -0.115, -0.07, y + 0.155, 0.115, 0.03, 3), SIRB)
            md.add(box(-0.06, y + 0.045, -0.10, 0.06, y + 0.13, 0.10, 0.02), STEEL)
            md.cur = 1
            face(md, 'd_set', T(0.0, k['belt'] - 0.02, k['dash'] - 0.02) @ AX['-z'], 0.17, 0.064, PIC) if 0 else None
            for x in (-0.36, 0.36):
                md.add(tube(spline([(x, 0.42, 2.13), (x, 0.62, 2.245), (x, 0.90, 2.235)], 5), 0.026, 10), TRIM)
            for y in (0.56, 0.80):
                md.add(tube([(-0.62, y, 2.205), (0.62, y, 2.205)], 0.022, 10), TRIM)
            md.cur = 0
            md.add(tube([(0.72, 1.12, 1.0), (0.72, 1.95, 0.93)], 0.004, 5), TRIM)
            for s in (1, -1):
                decal(md, B, 'police_side', 'x', s, (-1.50, 0.72), 0.26, 0.13, PAINT, side(s, 0.5))
        md.add(tube([(0, k['gh'][-1][0] + 0.03, k['gh'][-1][2] + 0.25), (0, k['gh'][-1][0] + 0.17, k['gh'][-1][2] + 0.05)], 0.004, 5), TRIM)
        md.add(
            lathe(
                [(0.028, -0.05), (0.028, 0.02), (0.022, 0.02), (0.022, -0.05), (0.026, -0.30)],
                14,
                T(-0.42, k['st'][len(k['st']) // 2][1] + 0.03, k['st'][-1][0] + 0.10) @ AX['-z'],
            ),
            STEEL,
        )

    k = dict(k)
    b = k['gh'][0]
    b1 = k['gh'][1]
    e = b[0] - b1[0]
    k['gh'] = [(b[0] - 0.05, b[1] + (b[1] - b1[1]) * 0.05 / abs(e) * 0.8, b[2] + (b[2] - b1[2]) * 0.05 / abs(e) * 0.8, b[3] + 0.006)] + k[
        'gh'
    ]
    k['belt'] = b[0]
    k['extra'] = ex
    k.setdefault('hmat', PAINT)
    k.setdefault('seat', CLOTH)
    k.setdefault('lipm', TRIM if 'clad' in k else PAINT)
    return car(k)


HATCH = dict(
    st=[
        (1.80, 0.31, 0.66, 0.675, 0.50, 0.62, 0.57, 0.40),
        (1.70, 0.235, 0.755, 0.79, 0.60, 0.71, 0.645, 0.46),
        (1.42, 0.20, 0.845, 0.885, 0.66, 0.765, 0.68, 0.48),
        (1.0, 0.185, 0.905, 0.96, 0.68, 0.785, 0.70, 0.50),
        (0.50, 0.18, 0.925, 0.98, 0.685, 0.79, 0.705, 0.52),
        (-0.20, 0.18, 0.935, 0.98, 0.685, 0.792, 0.705, 0.52),
        (-0.90, 0.18, 0.95, 0.98, 0.685, 0.79, 0.71, 0.53),
        (-1.40, 0.20, 0.965, 0.985, 0.67, 0.775, 0.705, 0.53),
        (-1.68, 0.25, 0.96, 0.975, 0.62, 0.735, 0.685, 0.52),
        (-1.80, 0.33, 0.90, 0.905, 0.54, 0.66, 0.61, 0.46),
    ],
    wr=0.29,
    wb=(1.16, -1.20),
    gh=[
        (0.93, 1.02, -1.72, 0.70),
        (0.99, 0.94, -1.70, 0.69),
        (1.22, 0.62, -1.62, 0.65),
        (1.43, 0.30, -1.50, 0.60),
        (1.475, 0.20, -1.44, 0.57),
    ],
    n=6.2,
    crown=0.05,
    gaps=[
        [(0.74, 0.27), (0.74, 0.915), (-0.12, 0.925), (-0.12, 0.27)],
        [(-0.135, 0.27), (-0.135, 0.925), (-0.98, 0.94), (-0.98, 0.66), (-0.80, 0.27)],
        [(-1.30, 0.80), (-1.30, 0.90), (-1.43, 0.90), (-1.43, 0.80)],
    ],
    hood=[(-0.60, 1.02), (0.60, 1.02), (0.55, 1.72), (-0.55, 1.72)],
    hoody=0.72,
    hatch=[(-0.58, 0.42), (0.58, 0.42), (0.60, 0.955), (-0.60, 0.955)],
    grille=[
        ([(-0.36, 0.595), (0.36, 0.595), (0.38, 0.665), (-0.38, 0.665)], 2, CHR, 0.007),
        ([(-0.46, 0.31), (0.46, 0.31), (0.42, 0.47), (-0.42, 0.47)], 4, TRIM, 0.008),
    ],
    hlamp=[[(0.40, 0.63), (0.66, 0.655), (0.69, 0.80), (0.46, 0.735)]],
    tlamp=[
        ([(0.56, 0.62), (0.68, 0.62), (0.68, 0.84), (0.56, 0.84)], TAIL),
        ([(0.56, 0.575), (0.68, 0.575), (0.68, 0.614), (0.56, 0.614)], REV),
        ([(0.56, 0.845), (0.68, 0.845), (0.68, 0.91), (0.56, 0.91)], 'ind'),
    ],
    line=[(0.52, 0.78, -1.0, 0.013, TRIM)],
    side=[
        [(0.80, 0.985), (0.33, 1.385), (-0.075, 1.405), (-0.075, 0.985)],
        [(-0.145, 0.985), (-0.145, 1.405), (-0.93, 1.40), (-0.93, 0.985)],
        [(-0.985, 1.01), (-0.985, 1.385), (-1.28, 1.36), (-1.42, 1.06)],
    ],
    ws=[(-0.62, 1.0), (0.62, 1.0), (0.52, 1.40), (-0.52, 1.40)],
    wsz=0.25,
    rs=[(-0.56, 1.02), (0.56, 1.02), (0.50, 1.375), (-0.50, 1.375)],
    rsz=-1.35,
    plf=(0.535, 0.21, 0.050),
    plr=(0.615, 0.21, 0.062),
    floor=0.26,
    dash=0.50,
    dx=-0.34,
    bench=-1.02,
    handles=[(-0.02, 0.86), (-0.87, 0.875)],
    mir=(0.76, 1.04, 0.72),
    clad=(0.10, 0.27),
    arch=0.045,
    nm='nm_hatch',
)
SEDAN = dict(
    st=[
        (2.10, 0.32, 0.62, 0.635, 0.50, 0.63, 0.58, 0.40),
        (1.98, 0.24, 0.715, 0.755, 0.62, 0.735, 0.67, 0.47),
        (1.62, 0.205, 0.80, 0.86, 0.69, 0.80, 0.71, 0.50),
        (1.10, 0.185, 0.865, 0.93, 0.71, 0.822, 0.73, 0.52),
        (0.55, 0.18, 0.895, 0.95, 0.715, 0.83, 0.735, 0.54),
        (-0.20, 0.18, 0.905, 0.95, 0.715, 0.832, 0.735, 0.54),
        (-0.95, 0.18, 0.915, 0.955, 0.715, 0.83, 0.735, 0.54),
        (-1.45, 0.195, 0.92, 0.965, 0.70, 0.815, 0.725, 0.54),
        (-1.90, 0.24, 0.905, 0.945, 0.64, 0.77, 0.69, 0.52),
        (-2.08, 0.33, 0.83, 0.84, 0.55, 0.67, 0.61, 0.45),
    ],
    wr=0.30,
    wb=(1.34, -1.28),
    gh=[
        (0.90, 1.02, -1.62, 0.715),
        (0.96, 0.93, -1.55, 0.705),
        (1.18, 0.58, -1.32, 0.66),
        (1.375, 0.24, -1.06, 0.60),
        (1.415, 0.14, -0.96, 0.57),
    ],
    n=5.4,
    crown=0.055,
    gaps=[
        [(0.82, 0.27), (0.82, 0.885), (-0.14, 0.895), (-0.14, 0.27)],
        [(-0.155, 0.27), (-0.155, 0.895), (-1.02, 0.905), (-1.02, 0.66), (-0.84, 0.27)],
        [(-1.50, 0.74), (-1.50, 0.84), (-1.63, 0.84), (-1.63, 0.74)],
    ],
    hood=[(-0.62, 1.04), (0.62, 1.04), (0.56, 1.98), (-0.56, 1.98)],
    hoody=0.68,
    boot=[(-0.58, -1.58), (0.58, -1.58), (0.56, -2.04), (-0.56, -2.04)],
    booty=0.80,
    grille=[
        ([(-0.40, 0.49), (0.40, 0.49), (0.44, 0.62), (-0.44, 0.62)], 4, CHR, 0.007),
        ([(-0.50, 0.29), (0.50, 0.29), (0.46, 0.42), (-0.46, 0.42)], 3, TRIM, 0.008),
    ],
    hlamp=[[(0.46, 0.575), (0.68, 0.60), (0.71, 0.725), (0.50, 0.665)]],
    tlamp=[
        ([(0.44, 0.63), (0.69, 0.63), (0.69, 0.79), (0.44, 0.79)], TAIL),
        ([(0.38, 0.69), (0.435, 0.69), (0.435, 0.77), (0.38, 0.77)], 'ind'),
        ([(0.38, 0.63), (0.435, 0.63), (0.435, 0.684), (0.38, 0.684)], REV),
    ],
    line=[(0.50, 0.86, -1.05, 0.010, CHR)],
    side=[
        [(0.78, 0.965), (0.29, 1.335), (-0.10, 1.352), (-0.10, 0.965)],
        [(-0.17, 0.965), (-0.17, 1.352), (-0.80, 1.335), (-1.05, 1.10), (-1.12, 0.985)],
    ],
    ws=[(-0.63, 0.975), (0.63, 0.975), (0.53, 1.345), (-0.53, 1.345)],
    wsz=0.2,
    rs=[(-0.58, 0.985), (0.58, 0.985), (0.48, 1.325), (-0.48, 1.325)],
    rsz=-0.95,
    plf=(0.455, 0.21, 0.050),
    plr=(0.585, 0.21, 0.062),
    floor=0.25,
    dash=0.50,
    dx=-0.36,
    bench=-0.98,
    handles=[(-0.04, 0.80), (-0.91, 0.815)],
    hmat=CHR,
    mir=(0.80, 1.0, 0.72),
    arch=0.045,
    nm='nm_sedan',
    seat=Mat('#6d6354', 0.85, t='cloth', g=0),
    dashm=Mat('#3a332b', 0.6, g=0),
    card=Mat('#6b6152', 0.6, g=0),
)
SUV = dict(
    st=[
        (2.12, 0.42, 0.80, 0.815, 0.60, 0.72, 0.67, 0.50),
        (2.02, 0.33, 0.92, 0.955, 0.70, 0.81, 0.74, 0.56),
        (1.72, 0.30, 1.03, 1.085, 0.76, 0.875, 0.79, 0.60),
        (1.10, 0.28, 1.075, 1.13, 0.775, 0.89, 0.80, 0.61),
        (0.50, 0.275, 1.095, 1.14, 0.78, 0.895, 0.805, 0.62),
        (-0.25, 0.275, 1.10, 1.14, 0.78, 0.897, 0.805, 0.62),
        (-1.0, 0.275, 1.11, 1.14, 0.78, 0.895, 0.805, 0.62),
        (-1.60, 0.29, 1.12, 1.14, 0.765, 0.88, 0.80, 0.62),
        (-2.0, 0.34, 1.11, 1.125, 0.71, 0.835, 0.775, 0.60),
        (-2.13, 0.43, 1.02, 1.03, 0.62, 0.75, 0.70, 0.54),
    ],
    wr=0.36,
    wb=(1.36, -1.36),
    gh=[
        (1.09, 1.02, -2.04, 0.80),
        (1.15, 0.94, -2.03, 0.79),
        (1.42, 0.62, -1.98, 0.75),
        (1.68, 0.34, -1.90, 0.70),
        (1.735, 0.22, -1.84, 0.665),
    ],
    n=7,
    crown=0.045,
    gaps=[
        [(0.84, 0.38), (0.84, 1.08), (-0.09, 1.09), (-0.09, 0.38)],
        [(-0.105, 0.38), (-0.105, 1.09), (-1.02, 1.10), (-1.02, 0.80), (-0.84, 0.38)],
        [(-1.62, 0.92), (-1.62, 1.04), (-1.76, 1.04), (-1.76, 0.92)],
    ],
    hood=[(-0.70, 1.06), (0.70, 1.06), (0.66, 2.0), (-0.66, 2.0)],
    hoody=0.86,
    hatch=[(-0.66, 0.52), (0.66, 0.52), (0.68, 1.10), (-0.68, 1.10)],
    grille=[
        ([(-0.44, 0.68), (0.44, 0.68), (0.47, 0.86), (-0.47, 0.86)], 4, CHR, 0.009),
        ([(-0.56, 0.42), (0.56, 0.42), (0.52, 0.58), (-0.52, 0.58)], 3, TRIM, 0.010),
    ],
    hlamp=[[(0.53, 0.74), (0.76, 0.76), (0.79, 0.92), (0.55, 0.875)]],
    drl=[(0.56, 0.72), (0.66, 0.725), (0.76, 0.74)],
    tlamp=[
        ([(0.62, 0.74), (0.79, 0.74), (0.79, 1.0), (0.62, 1.0)], TAIL),
        ([(0.62, 0.606), (0.79, 0.606), (0.79, 0.649), (0.62, 0.649)], REV),
        ([(0.62, 0.655), (0.79, 0.655), (0.79, 0.735), (0.62, 0.735)], 'ind'),
    ],
    side=[
        [(0.78, 1.155), (0.36, 1.62), (-0.045, 1.645), (-0.045, 1.155)],
        [(-0.12, 1.155), (-0.12, 1.645), (-0.99, 1.64), (-0.99, 1.155)],
        [(-1.07, 1.17), (-1.07, 1.635), (-1.72, 1.60), (-1.78, 1.19)],
    ],
    ws=[(-0.71, 1.17), (0.71, 1.17), (0.62, 1.64), (-0.62, 1.64)],
    wsz=0.3,
    rs=[(-0.64, 1.19), (0.64, 1.19), (0.58, 1.60), (-0.58, 1.60)],
    rsz=-1.7,
    plf=(0.625, 0.21, 0.056),
    plr=(0.775, 0.21, 0.062),
    floor=0.40,
    dash=0.46,
    dx=-0.38,
    bench=-1.10,
    handles=[(-0.0, 0.99), (-0.90, 1.0)],
    mir=(0.88, 1.23, 0.70),
    clad=(0.15, 0.44),
    arch=0.055,
    rails=[0.60],
    nm='nm_suv',
    seat=Mat('#23252a', 0.5, t='rexine', g=0),
    pipe=Mat('#8a8d90', 0.5, t='trim', g=0),
)
POLICE = dict(SUV)
POLICE.update(
    st=[
        (2.10, 0.44, 0.84, 0.86, 0.64, 0.76, 0.72, 0.56),
        (2.03, 0.36, 0.99, 1.02, 0.73, 0.83, 0.79, 0.62),
        (1.70, 0.33, 1.07, 1.10, 0.78, 0.87, 0.82, 0.65),
        (1.05, 0.31, 1.09, 1.12, 0.79, 0.88, 0.825, 0.66),
        (0.50, 0.31, 1.10, 1.13, 0.79, 0.88, 0.825, 0.66),
        (-0.25, 0.31, 1.10, 1.13, 0.79, 0.88, 0.825, 0.66),
        (-1.0, 0.31, 1.10, 1.13, 0.79, 0.88, 0.825, 0.66),
        (-1.65, 0.32, 1.10, 1.13, 0.78, 0.87, 0.82, 0.65),
        (-2.05, 0.38, 1.09, 1.11, 0.73, 0.84, 0.80, 0.63),
        (-2.13, 0.47, 1.02, 1.03, 0.64, 0.76, 0.73, 0.56),
    ],
    wr=0.37,
    wb=(1.32, -1.34),
    gh=[
        (1.09, 0.94, -2.06, 0.82),
        (1.15, 0.88, -2.06, 0.815),
        (1.42, 0.66, -2.04, 0.79),
        (1.70, 0.44, -2.02, 0.755),
        (1.76, 0.34, -1.97, 0.73),
    ],
    n=9,
    round=[(0.60, 0.80, 0.088)],
    hlamp=[],
    grille=[([(-0.44, 0.66), (0.44, 0.66), (0.44, 0.92), (-0.44, 0.92)], 0, CHR, 0.010)],
    vbars=8,
    stripe=(0.80, 0.98, -1.98, 1.62, Mat('#173f92', 0.25, 0, 0.8)),
    rails=[],
    police=True,
    plf=(0.50, 0.21, 0.056),
    plz={1: 2.235},
    lring=TRIM,
    seat=VINYLB.but(t='rexine'),
)
POLICE.pop('drl', None)
POLICE.pop('nm', None)
POLICE.pop('pipe', None)
