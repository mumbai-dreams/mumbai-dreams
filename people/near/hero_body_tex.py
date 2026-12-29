"""The sheet of Arjun's body, 2048: skin of the arms from a photograph in his own tone, trunk and shoulders painted by place on the body and matched to the neck, jeans, belt and boots from the photograph, and a mechanic's hands.
colour out/hero_body_c.png, relief out/hero_body_n.png (b = hollows), kind out/hero_body_m.png (r skin, g denim, b leather, a gloss of skin)
"""

import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, ctypes as C
from PIL import Image
import hero_tex as X
from gl import *
from hero_tex import S, Q, sm, blur, noise, lin, srgb, src8, TAB, HERE, OUT


def where(P, T, U, N=1024):
    """a picture of the body laid flat: which place on the body each point of the sheet shows"""
    g = GL(N, N, 0)
    pr = g.prog(
        'in vec3 position; in vec2 uv; uniform vec2 uO; out vec3 p; void main(){ p=position; gl_Position=vec4(uv.x*2.-1.+uO.x,uv.y*2.-1.+uO.y,0.,1.); }',
        'in vec3 p; out vec4 o; void main(){ o=vec4(p,1.); }',
    )
    f = g.fbo(N, N, 0, 0x8814, tex=True)
    g.target(f, (0, 0, 0, 0))
    G.glDisable(0x0B71)
    m = g.mesh(np.arange(len(T) * 3).reshape(-1, 3), position=P[T.reshape(-1)], uv=U.reshape(-1, 2))
    for r in (6, 4, 2, 1, 0):
        for a in range(8 if r else 1):
            g.draw(pr, m, uO=(np.cos(a * 0.7854) * r * 2 / N, np.sin(a * 0.7854) * r * 2 / N))
    return g.read(f)[::-1].copy()


def main():
    Z = np.load(OUT + 'body_parts.npz')
    H = np.load(OUT + 'head.npz')
    W = where(Z['trunk.P'], Z['trunk.T'], Z['trunk.U'])
    on = W[..., 3] > 0.5
    p = W[..., :3]
    v, u = np.mgrid[0:Q, 0:Q].astype(np.float32) / Q + 0.5 / Q
    side = (u < 0.30) | (u > 0.70)
    armz = side & (v > 0.606) & on
    handz = armz & (v > 0.795)
    T = lin(np.array(X.SKIN, np.float32) / 255)
    big, half = X.big, X.half
    wl = np.array([0.3, 0.6, 0.1], np.float32)
    # arms: the photograph of a man with hair on his forearms, studio light evened out
    a11 = src8('Male_Adult_11', 'body_color')
    w11 = src8('Wood_Male_01', 'body_color')
    L = half(TAB[a11[..., 0]] * 0.3 + TAB[a11[..., 1]] * 0.6 + TAB[a11[..., 2]] * 0.1)
    az = armz.astype(np.float32) * (L > 0.12)
    mean = np.array([half(TAB[a11[..., k]])[az > 0].mean() for k in range(3)])
    lw = blur(L * az, 40) / np.maximum(blur(az, 40), 1e-3)
    shade = np.where(blur(az, 40) > 0.05, lw / L[az > 0].mean(), 1.0)
    shade = np.clip(shade, 0.4, 1.8) ** 0.7
    # the colour the neck has where it runs into the trunk
    hc = X.half(TAB[np.asarray(Image.open(OUT + 'hero_head_c.png'))[..., 0]])
    ring = np.unique(H['T'][:0])
    P = H['P']
    from_ = (P[:, 1] < 1.545) & (P[:, 1] > 1.44)
    uvv = np.zeros((len(P), 2))
    uvv[H['T'].reshape(-1)] = H['U'].reshape(-1, 2)
    idx = np.nonzero(from_)[0][::3]
    hs = np.asarray(Image.open(OUT + 'hero_head_c.png').resize((256, 256), Image.BOX)).astype(np.float32) / 255
    ui = (np.clip(uvv[idx], 0, 0.999) * 256).astype(int)
    rc = lin(hs[ui[:, 1], ui[:, 0]])
    rp = P[idx]
    tr = on & ~armz & (p[..., 1] > 1.30) & (np.abs(p[..., 0]) < 0.26)
    q = p[tr]
    near = np.zeros((len(q), 3))
    sw = np.zeros(len(q))
    for i in range(0, len(q), 700):
        d = np.linalg.norm(q[i : i + 700, None] - rp[None], axis=2)
        w = np.exp(-((d / 0.018) ** 2)) + 1e-12
        near[i : i + 700] = (w @ rc) / w.sum(1)[:, None]
        sw[i : i + 700] = np.exp(-np.maximum(d.min(1) - 0.004, 0) / 0.030)
    x, y, z = [p[..., k] for k in range(3)]
    b1 = noise(13, 300, 2) - 0.5
    b2 = noise(14, 80, 3) - 0.5
    st = noise(15, 2.4, N=S)
    O = np.zeros((S, S, 3), np.uint8)
    # a mechanic: grease in the folds and round the nails, scars on the knuckles, an old burn on the left forearm
    n11 = src8('Male_Adult_11', 'body_normal')
    nx, ny = n11[..., 0] / np.float32(127.5) - 1, n11[..., 1] / np.float32(127.5) - 1
    dv = (np.roll(nx, -2, 1) - np.roll(nx, 2, 1)) - (np.roll(ny, -2, 0) - np.roll(ny, 2, 0))
    cav = np.clip(0.5 - blur(dv, 1.6) * 1.9, 0, 1)
    hz = big(blur(handz.astype(np.float32), 8))
    gr = hz * np.clip((cav - 0.60) * 3.2, 0, 1) * (0.30 + 0.30 * big(noise(17, 60, 2))) + hz * 0.10 * sm(0.45, 0.75, big(noise(18, 140, 3)))
    sc = np.zeros((S, S), np.uint8)
    r = np.random.default_rng(6)
    for cx, cy in (
        (0.813, 0.903),
        (0.829, 0.907),
        (0.846, 0.906),
        (0.861, 0.902),
    ):  # knuckles of the left hand on the sheet; the right hand's lie mirrored
        for m in (0, 1):
            for _ in range(3):
                a = r.uniform(0, 3.14)
                l = r.uniform(5, 13)
                c = (np.array([(1 - cx) if m else cx, cy]) + r.normal(0, 0.0045, 2)) * S
                d = np.array([np.cos(a), np.sin(a)]) * l
                cv2.line(sc, tuple((c - d).astype(int).tolist()), tuple((c + d).astype(int).tolist()), 255, 2, cv2.LINE_AA)
    sc = blur(sc.astype(np.float32) / 255, 0.9)
    bu, bv = (u - 0.868) / 0.030, (v - 0.700) / 0.021
    burn = sm(1.15, 0.75, np.hypot(bu, bv) + (noise(19, 40, 2) - 0.5) * 0.9) * armz
    bur = big(burn.astype(np.float32))
    for k in range(3):
        ph = TAB[a11[..., k]] / big(shade.astype(np.float32)) / mean[k]
        lu = (TAB[a11[..., 0]] * 0.3 + TAB[a11[..., 1]] * 0.6 + TAB[a11[..., 2]] * 0.1) / big(shade.astype(np.float32)) / float(mean @ wl)
        ph = np.exp(np.log(np.maximum(lu, 1e-3)) * 1.10) * np.clip(ph / np.maximum(lu, 1e-3), 0.6, 1.6) ** 0.7
        arm = ph * T[k] * 0.93
        tk = np.full((Q, Q), T[k], np.float32) * (1 + b1 * 0.15 * [1, 0.8, 0.6][k] + b2 * 0.12 * [0.7, 1, 1.1][k])
        w = np.zeros((Q, Q), np.float32)
        w[tr] = sw
        m_ = np.zeros((Q, Q), np.float32)
        m_[tr] = near[:, k]
        tk = tk * (1 - w) + m_ * w
        tan = sm(0.20, 0.30, np.abs(x))
        tk *= 1 - 0.07 * tan
        skin_ = big(tk) * (0.94 + 0.12 * st)
        am = big(blur(armz.astype(np.float32), 9))
        skin_ = skin_ * (1 - am) + arm * am
        red = big(np.exp(-(((v - 0.905) / 0.02) ** 2)).astype(np.float32) * handz)
        skin_ *= 1 + red * [0.10, -0.05, -0.06][k]
        skin_ = skin_ * (1 - gr * [0.72, 0.74, 0.74][k])
        skin_ = skin_ * (1 - sc * 0.55) + sc * 0.55 * lin(np.float32([190, 140, 112][k] / 255))
        skin_ = skin_ * (1 - bur * 0.62) + bur * 0.62 * lin(np.float32([171, 104, 84][k] / 255)) * (0.85 + 0.3 * st)
        je = TAB[w11[..., k]] * [0.60, 0.62, 0.70][k]
        bo = TAB[w11[..., k]] * [0.70, 0.66, 0.62][k]
        belt = big(((v < 0.0285) & side).astype(np.float32))
        je = je * (1 - belt) + TAB[w11[..., k]] * [0.62, 0.60, 0.60][k] * belt
        jz = big((side & (v < 0.4385)).astype(np.float32))
        bz = big((((np.abs(u - 0.5) > 0.085) & (np.abs(u - 0.5) < 0.305) & (v > 0.715)) & ~armz).astype(np.float32))
        o = skin_ * (1 - jz) + je * jz
        o = o * (1 - bz) + bo * bz
        O[..., k] = (srgb(np.clip(o, 0.0015, 0.98)) * 255 + 0.5).astype(np.uint8)
        del o, skin_, je, bo, arm, ph, lu
    Image.fromarray(O).save(OUT + 'hero_body_c.png', compress_level=1)
    del O
    nw = src8('Wood_Male_01', 'body_normal')
    am = big(blur(armz.astype(np.float32), 9))
    cl = np.clip(jz + bz, 0, 1)
    f = lambda c, i: (n11[..., i] / np.float32(127.5) - 1) * am * 0.9 + (nw[..., i] / np.float32(127.5) - 1) * cl
    h = sc * 0.45 + bur * (st - 0.5) * 0.30
    nx = f(0, 0) + (np.roll(h, 1, 1) - np.roll(h, -1, 1))
    ny = f(0, 1) + (np.roll(h, -1, 0) - np.roll(h, 1, 0))
    dv = (np.roll(nx, -1, 1) - np.roll(nx, 1, 1)) - (np.roll(ny, -1, 0) - np.roll(ny, 1, 0))
    cav = np.clip(0.5 - (blur(dv, 1.2) * 1.4 + blur(dv, 4) * 3.0), 0, 1)
    Image.fromarray((np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, cav], 2) * 255 + 0.5).clip(0, 255).astype(np.uint8)).save(
        OUT + 'hero_body_n.png', compress_level=1
    )
    le = np.clip(bz + belt, 0, 1)
    sk_ = np.clip(1 - np.clip(jz + bz, 0, 1), 0, 1)
    glo = np.clip(0.35 + 0.5 * bur, 0, 1)
    M = np.stack([half(sk_), half(np.clip(jz - belt, 0, 1)), half(le), half(glo.astype(np.float32))], 2)
    Image.fromarray((M * 255 + 0.5).clip(0, 255).astype(np.uint8)).save(OUT + 'hero_body_m.png')


if __name__ == '__main__':
    main()
    import resource

    print(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, 'MB')
    a = Image.open(OUT + 'hero_body_c.png').resize((900, 900), Image.LANCZOS)
    a.save('shots/ref/hero_body_tex.png')
