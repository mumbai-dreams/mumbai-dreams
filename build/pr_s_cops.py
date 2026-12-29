"""One officer looks at his shoes. The other one does not."""

from pr_build import *


def make(K=1.5):
    S = Set()
    a = S.people('cop_shoes', yaw=0.34, at=(-0.50, 0, 0.05))
    b = S.people('cop_f', yaw=-0.10, at=(0.47, 0, 0.22))
    Mb = rot(-0.10, (0.47, 0, 0.22))
    F = Mb @ np.array([[0.97, 0.22, 0, 0.03], [-0.22, 0.97, 0, 1.13], [0, 0, 1, 0.150], [0, 0, 0, 1.0]])
    S.thing()
    q = S.box(-0.125, -0.165, -0.012, 0.125, 0.165, 0.012, tone=0.80, w=1.5, M=F, hd=(1, 0, 0))
    S.line(tf(F, [[-0.125, 0.02, 0.014], [0.125, 0.02, 0.014]]), 1.4)
    S.line(tf(F, [[-0.125, 0.035, 0.014], [0.125, 0.035, 0.014]]), 1.4)
    S.line(tf(F, [[-0.02, -0.165, 0.014], [-0.02, 0.165, 0.014]]), 1.4)
    S.line(tf(F, [[-0.10, 0.10, 0.014], [-0.04, 0.10, 0.014]]), 1.0)
    S.line(tf(F, [[-0.10, 0.125, 0.014], [-0.05, 0.125, 0.014]]), 1.0)
    cam = Cam((0.0, 1.42, 5.2), (0.0, 1.33, 0), 13.6, K=K, shift=(0, 28))

    def light(B, k, a, loc):
        face = (B['obj'] == b) & (B['pos'][:, 1] > 1.44)
        fr = np.clip(B['N'] @ nrm(np.array([0.25, 0.1, 1.0])), 0, 1)
        L = (0.22 * a + 1.15 * np.maximum(k, 0) ** 0.8) * (0.38 + 0.62 * loc)
        hat = B['cls'] >= 6
        return np.where(face & ~hat, np.maximum(L, (0.30 + 0.62 * fr**1.5) * (0.38 + 0.62 * loc)), L)

    P = paint(
        S,
        cam,
        key=(0.85, 0.62, 0.75),
        c=(0, 1, 0),
        R=2.2,
        L=light,
        o=dict(w0=2.7, w1=1.3, det=1.5, th=0.0050, t0=0.46, s=(6.4, 2.6), w=(0.6, 1.6), wl=1.5, over=1.0),
    )
    ink = P['ink']
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    X, Y = xx * 2, yy * 2
    W = Set()
    W.thing()
    W.quad((-6, -1, -1.2), (6, -1, -1.2), (6, 4, -1.2), (-6, 4, -1.2), tone=0.95, hd=(1, 0.5, 0))
    W.thing().box(-0.19, 1.56, -1.2, 0.22, 2.02, -1.16, tone=0.55, w=1.4)
    R = np.random.default_rng(3)
    for i in range(5):
        x, y = -0.165 + (i % 3) * 0.125, 1.60 + (i // 3) * 0.205
        W.thing().box(x, y, -1.16, x + 0.10, y + 0.15 + 0.025 * (i % 2), -1.155, tone=0.95, w=1.0)
        [
            W.line([(x + 0.012, y + 0.125 - j * 0.021, -1.15), (x + 0.05 + 0.035 * R.random(), y + 0.125 - j * 0.021, -1.15)], 0.6)
            for j in range(4)
        ]
    W.line([(-6, 1.02, -1.19), (6, 1.02, -1.19)], 1.0)
    W.line([(-6, 0.985, -1.19), (6, 0.985, -1.19)], 0.6)
    Q = paint(W, cam, key=(0.85, 0.72, 0.55), c=(0, 1, 0), R=3.4, amb=0.35, ks=0.9, sky=0, o=dict(t0=0.52, wl=1.1, s=(8, 4), w=(0.4, 0.8)))
    m = P['mask']
    sh = cv2.warpAffine(m, np.float32([[1.02, 0, -58], [0, 1.02, -18]]), (WW, WH))
    HW = (P['B']['H'], P['B']['W'])
    hatching(
        P['B'],
        Q['ink'],
        cv2.resize(sh * 0.62, HW[::-1]).astype(np.float32),
        np.full(HW, -0.62, np.float32),
        None,
        t0=0.4,
        s=(7.5, 5.0),
        w=(0.7, 1.1),
        ln=(12, 80),
        seed=4,
    )
    w0 = (
        0.13
        + 0.26 * sh
        + 0.12 * sm(560, 1000, Y)
        + 0.022 * noise2(WH, WW, 60, 5)
        + 0.24 * np.exp(-(((X - 1480) / 230) ** 2 + ((Y - 40) / 130) ** 2))
    )
    w0 = np.clip(w0, 0, 1) * sm(-40, 150, X + 26 * noise2(WH, WW, 40, 8)) * sm(SW + 40, SW - 150, X + 26 * noise2(WH, WW, 40, 9))
    wf = np.clip(small(P['T']) * 1.15 - 0.42, 0, 1) * 0.9
    return [Layer('wall', 0.0, Q['ink'], w0), Layer('two', 0.55, ink, wf, m)]
