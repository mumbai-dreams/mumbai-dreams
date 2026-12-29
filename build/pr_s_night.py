"""The driver from behind, looking down over the bay and the long curve of lamps"""

from pr_build import *
from pr_hero import Hero
import pr_map as M


def city(eye, at, fov, K=1.5, shift=(0, 0), hk=1.25, near=250, wide=1.15):
    cam = Cam(eye, at, fov, K=K, shift=shift)
    S = Set()
    R = np.random.default_rng(4)
    d = np.array(at, float) - eye
    d = d[[0, 2]] / np.hypot(*d[[0, 2]])
    r = np.stack([M.bx - eye[0], M.bz - eye[2]], 1)
    f = r @ d
    side = np.abs(r @ np.array([-d[1], d[0]]))
    ok = (f > near) & (side < f * wide + 60)
    i = np.flatnonzero(ok)
    h = (M.bf[i] * 3.3 + 2) * hk * R.uniform(0.85, 1.2, len(i))
    c, s = np.cos(M.byaw[i]), np.sin(M.byaw[i])
    hw, hd_ = M.bw[i] / 2, M.bd[i] / 2
    X = np.stack(
        [
            np.stack([M.bx[i] + a * hw * c + b * hd_ * s, M.bz[i] - a * hw * s + b * hd_ * c], -1)
            for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))
        ],
        1,
    )
    lo = np.concatenate([X[..., :1], np.zeros(X.shape[:2] + (1,)), X[..., 1:]], -1)
    hi = lo.copy()
    hi[..., 1] = h[:, None]
    tr, tn, rg = [], [], []
    for a in range(4):
        b = (a + 1) % 4
        tr += [np.stack([lo[:, a], lo[:, b], hi[:, b]], 1), np.stack([lo[:, a], hi[:, b], hi[:, a]], 1)]
        rg += [i * 8 + a] * 2
        tn += [np.full(len(i), 0.8)] * 2
    tr += [np.stack([hi[:, 0], hi[:, 1], hi[:, 2]], 1), np.stack([hi[:, 0], hi[:, 2], hi[:, 3]], 1)]
    rg += [i * 8 + 5] * 2
    tn += [np.full(len(i), 0.6)] * 2
    S.add(np.concatenate(tr), tone=np.concatenate(tn), obj=0, reg=np.concatenate(rg), hd=(0, 1, 0))
    S.A[-1][1][:, 1] = np.concatenate(rg) // 8 + 10
    return cam, S, dict(i=i, lo=lo, hi=hi, h=h, X=X)


def dab(ink, x, y, r, cl=5, d=1.0, o=0.0, dx=0.35, dy=0.0):
    ink.add([[x - dx, y - dy, r], [x + dx, y + dy, r]], cl, d, o)


def make(K=1.5, man=True):
    E = np.array([-2450.0, 600.0, -2500.0])
    cam, S, I = city(E, (-900.0, 0.0, -880.0), 52, near=620, K=K)
    R = np.random.default_rng(8)
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    U = SW / WW
    X, Y = xx * U, yy * U
    B = S.draw(cam, near=5.0)
    H, W = B['H'], B['W']
    full = lambda q, f=0.0: B['full'](q.astype(np.float32), f).reshape(H, W)
    hz = cam.pr([[E[0] + 1e5 * (1380 / 2060), 0.0, E[2] + 1e5 * (1540 / 2060)]])[0][0, 1]
    mx, my, mr = 985, 128, 30
    md = np.hypot(X - mx, Y - my)
    # ---- the city: its sides towards the sea catch the lamps, further off everything pales
    ink = Ink()
    d = np.linalg.norm(B['pos'][:, [0, 2]] - E[[0, 2]], axis=1)
    up = B['N'][:, 1] > 0.7
    lit = np.clip(B['N'] @ nrm(np.array([-0.62, 0.1, 0.75])), 0, 1)
    fade = sm(1300, 4300, d)
    L = np.where(up, 0.34, 0.14 + 0.60 * lit)
    L = L + (0.80 - L) * fade
    contours(B, ink, np.clip(L, 0, 0.8), w0=1.05, det=0, o=dict(zmax=1750.0, step=0.006, zref=1300.0, crease=0.4, flat=1, min2=9))
    say('outlines', len(ink))
    T = full(np.clip(1.08 - L * 1.2, 0, 1))
    T[B['Z'] > 1e8] = 0
    an = np.where(full(up.astype(np.float32)) > 0.5, 0.12, 1.52).astype(np.float32)
    n = hatching(B, ink, T, an, full(B['reg'], -1).astype(np.int32), t0=0.44, s=(6.8, 3.0), w=(0.45, 1.15), ln=(4.0, 34), seed=3)
    say('hatch', n)
    P = []
    near = 40.0
    q = cam.to(np.column_stack([M.land[:, 0], 0 * M.land[:, 0], M.land[:, 1]]))
    for i in range(len(q)):
        a, b = q[i], q[(i + 1) % len(q)]
        if a[2] > near:
            P.append(a)
        if (a[2] > near) != (b[2] > near):
            P.append(a + (b - a) * (near - a[2]) / (b[2] - a[2]))
    P = np.array(P)
    pp = np.stack([cam.cx + cam.f * P[:, 0] / P[:, 2], cam.cy - cam.f * P[:, 1] / P[:, 2]], 1) / U
    land = np.zeros((WH, WW), np.uint8)
    cv2.fillPoly(land, [np.clip(pp * 16, -3e5, 3e5).astype(np.int32)], 1, cv2.LINE_8, 4)
    land = land.astype(np.float32)
    sea = (Y > hz) * (1 - land)
    v = M.lt == 2
    lam, z = cam.pr(np.column_stack([M.lx[v], 0 * M.lx[v] + 11, M.lz[v]]))
    lg, _ = cam.pr(np.column_stack([M.lx[v], 0 * M.lx[v], M.lz[v]]))
    ok = (z > 100) & (lam[:, 0] > -40) & (lam[:, 0] < SW + 40) & (lam[:, 1] < SH + 20)
    lam, lg, z = lam[ok], lg[ok], z[ok]
    a0 = np.arctan2(M.lz[v][ok] + 900, M.lx[v][ok] + 1500)
    order = np.argsort(np.argsort(a0)) / len(a0)
    glow = np.zeros((WH, WW), np.float32)
    for (x, y), zz in zip(lam, z):
        cv2.circle(glow, (int(x / U), int(y / U)), max(2, int(4200 / zz)), 1.0, -1)
    glow = np.clip(G(glow, 5) * 0.8 + G(glow, 16) * 0.8, 0, 1)
    far = np.clip((Y - hz) / 520, 0, 1)
    left = sm(1150, 420, X)
    # ---- washes: dark where the lamps are, pale towards the moon and behind the man
    mp = np.exp(-(((X - mx) / (26 + 0.16 * (Y - hz))) ** 2)) * sea
    w1 = sea * np.clip(0.05 + 0.17 * far + left * (0.30 + 0.30 * far) + 0.10 * sm(1250, 1600, X) - 0.30 * mp, 0, 1)
    ci = small(T)
    lf = land * (Y > hz)
    w1 = w1 + lf * (0.34 + 0.34 * sm(hz + 60, hz + 380, Y)) + ci * 0.16 * (1 - sm(1500, 3600, small(full(d.astype(np.float32), 9e3))))
    w1 = np.clip(w1 * (1 - 0.82 * glow), 0, 0.95)
    w1[Y < hz - 70] = 0
    wk = Ink()
    for k in range(520):  # ripples
        y = hz + 5 + (SH - hz) * R.random() ** 1.5
        x = R.uniform(-20, SW + 20)
        i, j = int(np.clip(y / U, 0, WH - 1)), int(np.clip(x / U, 0, WW - 1))
        if land[i, j] or glow[i, j] > 0.5:
            continue
        s = (5 + 46 * ((y - hz) / (SH - hz)) ** 0.9) * R.uniform(0.5, 1.6)
        t = np.linspace(-1, 1, 5)
        dk = w1[i, j] > 0.30
        c = 5 if dk and R.random() < 0.62 else 2
        wk.add(
            np.column_stack(
                [
                    x + t * s,
                    y + np.sin(t * 2 + R.uniform(0, 6)) * s * 0.035,
                    np.maximum(0.12, (0.35 + 0.8 * (y - hz) / (SH - hz)) * (1 - t * t) * R.uniform(0.5, 1.1)),
                ]
            ),
            c,
            0.8 if c == 5 else 0.9,
        )
    for k in range(150):  # the moon's road on the water, black crumbs at its borders
        f = R.random() ** 1.3
        y = hz + 4 + 520 * f
        w = 12 + 100 * f
        x = mx + R.normal(0, 0.55) * w
        s = (4 + 30 * f) * R.uniform(0.5, 1.5)
        t = np.linspace(-1, 1, 4)
        wk.add(
            np.column_stack([x + t * s, y + 0 * t + np.sin(t * 3) * s * 0.03, np.maximum(0.14, (0.45 + 1.3 * f) * (1 - t * t))]),
            5 if abs(x - mx) < w * 0.8 and w1[int(np.clip(y / U, 0, WH - 1)), int(np.clip(x / U, 0, WW - 1))] > 0.1 else 2,
            0.9,
        )
    for (x, y), (gx, gy), zz, o in zip(lam, lg, z, order):
        r = np.clip(2700 / zz, 0.85, 3.6)
        dab(wk, x, y, r, 5, 1.0, 1 + o)
        dab(wk, x, y, r * 2.7, 5, 0.15, 1 + o)
        i, j = int(np.clip((gy + 10) / U, 0, WH - 1)), int(np.clip(gx / U, 0, WW - 1))
        if land[i, j] or R.random() < 0.22:
            continue
        l = np.clip(90000 / zz, 14, 95) * R.uniform(0.45, 1.35)
        n = max(4, int(l / 7))
        t = np.linspace(0, 1, n)
        x_ = gx + np.cumsum(R.normal(0, 1.2, n)) * 0.5
        hw = np.maximum(0.15, r * 0.62 * (1 - t) ** 0.7 * R.uniform(0.35, 1.25, n))
        cut = R.integers(2, n + 1) if n > 5 else n
        wk.add(np.column_stack([x_, gy + 3 + t * l, hw])[:cut], 5, 0.8, 1 + o)
        if n - cut > 2:
            wk.add(
                np.column_stack([x_, gy + 3 + t * l, hw])[cut + 1 :] if n - cut > 3 else np.column_stack([x_, gy + 3 + t * l, hw])[cut:],
                5,
                0.55,
                1 + o,
            )
    nn = len(d)
    pick = R.choice(nn, 12000, replace=False)
    key = set()
    c = 0
    for p_ in pick:  # windows
        x, y, zz = (B['ix'][p_] % W + 0.5) / cam.K, (B['ix'][p_] // W + 0.5) / cam.K, d[p_]
        if up[p_] or R.random() > (0.60 if zz < 2300 else 0.27):
            continue
        g = (int(x / 3.6), int(y / 4.4))
        if g in key:
            continue
        key.add(g)
        r = np.clip(1250 / zz, 0.30, 1.3)
        dab(wk, x, y, r * 0.8, 5, R.uniform(0.6, 1.0), R.uniform(0.3, 2.0), dx=0.1, dy=r * 0.7)
        c += 1
    say('windows', c)
    ink.L += wk.L
    for sgn in (0, 1):
        ink.add(
            np.column_stack(
                [
                    np.linspace(-10, SW + 10, 40),
                    hz + 0.4 + sgn * 1.6 + 0.5 * np.sin(np.linspace(0, 30, 40) + sgn),
                    np.full(40, 0.32 - 0.1 * sgn),
                ]
            ),
            1,
        )
    # ---- sky: night comes in from the left and from above, the moon keeps its corner clear
    sk = Ink()
    cl = noise2(WH, WW, 90, 3) * 0.6 + noise2(WH, WW, 30, 4) * 0.25
    cl = cv2.resize(cl[: WH // 3], (WW, WH), interpolation=cv2.INTER_CUBIC)
    cl = cv2.warpAffine(cl, np.float32([[1, -0.35, 60], [0, 0.5, 0]]), (WW, WH), borderMode=cv2.BORDER_REFLECT)
    w0 = (
        0.30 * sm(hz, -40, Y)
        + 0.34 * sm(900, 60, X) * sm(hz + 40, 60, Y)
        + 0.13 * cl * sm(hz, hz - 90, Y)
        + 0.16 * sm(1330, 1620, X) * sm(hz, 0, Y)
        - 0.42 * np.exp(-((md / 210) ** 2))
    )
    w0 = np.clip(w0, 0, 0.9) * sm(mr - 1.0, mr + 1.0, md) * sm(hz + 2, hz - 40, Y)
    ts = cv2.resize(w0, (W, H))
    hatching(
        B,
        sk,
        np.clip(ts * 1.9, 0, 1).astype(np.float32),
        (-0.10 + 0.16 * cv2.resize(noise2(WH, WW, 160, 9), (W, H))).astype(np.float32),
        None,
        t0=0.34,
        s=(9.5, 4.0),
        w=(0.35, 0.95),
        ln=(26, 190),
        seed=11,
        bend=0.0008,
    )
    say('sky', len(sk))
    a = np.linspace(0.4, 2 * np.pi + 0.1, 40)
    sk.add(np.column_stack([mx + np.cos(a) * mr, my + np.sin(a) * mr, 0.25 + 0.35 * np.sin((a - 1.2) / 2) ** 2]), 1)
    # ---- the man on the ledge
    if man:
        Hb = Hero('back', wind=(-0.11, -0.07), blow=(-0.030, 0.010, -0.030), op=1.1)
        Hb.scene(yaw=2.62)
        c2 = Cam((0, 1.62, 6.1), (0, 0.98, 0), 20.6, K=K, shift=(385, -28))
        hp = Hb.paint(c2, (-0.95, 0.38, -0.35), amb=0.10, ks=1.30, fill_=((-0.2, 0.9, 0.2), 0.18), o=dict(w0=2.7, w1=1.3))
        mi, B2, m2, wm = hp['ink'], hp['B'], hp['mask'], hp['wash']
        shm = B2['full'](((B2['obj'] == Hb.n1 + 40)).astype(np.float32), 0.0).reshape(H, W)
        mi, si = split(mi, shm, K)
        q_ = c2.pr(Hb.W(np.array([Hb.J[7], Hb.J[11], [0, 1.28, 0], [0, 0.80, 0]])))[0]
        box_ = [float(q_[:2, 0].min() - 60), float(q_[2, 1]), float(q_[:2, 0].max() + 120), float(q_[3, 1])]
        say('man', len(mi), 'shirt', len(si), 'loose', box_)
    else:
        mi, si, B2, m2, wm, box_ = Ink(), Ink(), B, np.zeros((WH, WW), np.float32), np.zeros((WH, WW), np.float32), None
    foot = c2.pr([[0, 0, 0]])[0][0] if man else np.array([1230.0, 868.0])
    say('foot', foot)
    xs = np.linspace(-30, SW + 30, 150)
    ed = (
        lambda x: foot[1]
        + 8
        + 34 * sm(foot[0] - 150, 300, x)
        + 14 * np.sin((x - 200) / 170) * sm(foot[0] - 100, foot[0] - 400, x)
        - 30 * sm(foot[0] + 80, SW, x)
        + 5 * np.sin(x / 19)
        + 3 * np.sin(x / 7.7)
    )
    ys = ed(xs)
    rk = np.zeros((WH, WW), np.uint8)
    cv2.fillPoly(rk, [(np.vstack([np.column_stack([xs, ys]), [[SW + 30, SH + 30], [-30, SH + 30]]]) / U).astype(np.int32)], 1)
    rk = rk.astype(np.float32)
    mi.add(np.column_stack([xs, ys, 1.5 + 0.8 * np.sin(xs / 29) + 0.5 * np.sin(xs / 11)]), 4)
    for x in np.concatenate([R.uniform(0, SW, 70), R.normal(foot[0] + 60, 90, 40)]):  # grass on the edge
        y = ed(x) + R.uniform(-2, 6)
        l = R.uniform(10, 44)
        a = R.normal(0, 0.35)
        t = np.linspace(0, 1, 5)
        mi.add(
            np.column_stack(
                [x + np.sin(a) * l * t + a * 14 * t * t, y - l * t * np.cos(a), np.maximum(0.14, R.uniform(0.7, 1.6) * (1 - t))]
            ),
            4,
        )
    Tr = cv2.resize(np.maximum(rk - m2, 0) * np.clip(0.74 + 0.16 * noise2(WH, WW, 24, 6), 0, 1), (W, H))
    hatching(
        B2,
        mi,
        np.clip(Tr, 0, 1).astype(np.float32),
        (0.25 + 0.5 * cv2.resize(noise2(WH, WW, 60, 12), (W, H))).astype(np.float32),
        None,
        t0=0.40,
        s=(7.5, 3.4),
        w=(1.0, 2.4),
        ln=(9, 60),
        seed=21,
    )
    say('rock', len(mi))
    return [
        Layer('sky', 0.0, sk, w0),
        Layer('city', 0.12, ink, w1),
        Layer('man', 0.8, mi, np.where(m2 > 0.5, wm, rk * np.clip(0.86 + 0.06 * noise2(WH, WW, 30, 7), 0, 1)), np.maximum(m2, rk)),
    ] + ([Layer('shirt', 0.8, si, None, None, loose=[box_])] if man else [])


if __name__ == '__main__':
    from pr_pack import save

    L = make()
    save('night', L)
    look(L, 'n3.jpg', 1.25)
    say('done')
