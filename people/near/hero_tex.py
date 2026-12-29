"""Arjun's head sheet, 2048: colour (his skin, scalp under the hair, scar) and relief (normal x y, small hollows). About 250 MB, a few seconds.
python3 people/near/hero_tex.py -> people/near/out/hero_head_c.png, hero_head_n.png (r g = normal, b = hollows), hero_head_m.png (r beard, g hair, b oil, a wet)
"""

import numpy as np, cv2, glob, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE + '/out/'
os.makedirs(OUT, exist_ok=True)
R = 'assets/microsoft-rocketbox/Assets/Avatars/'
S = 2048
lin = lambda x: np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4).astype(np.float32)
srgb = lambda x: np.where(x <= 0.0031308, x * 12.92, 1.055 * np.clip(x, 1e-9, None) ** (1 / 2.4) - 0.055).astype(np.float32)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)).astype(np.float32)
blur = lambda a, s: (
    cv2.GaussianBlur(a, (0, 0), s)
    if s < 25
    else cv2.resize(
        cv2.GaussianBlur(cv2.resize(a, None, fx=0.125, fy=0.125, interpolation=cv2.INTER_AREA), (0, 0), s / 8),
        (a.shape[1], a.shape[0]),
        interpolation=cv2.INTER_CUBIC,
    )
)


def src(n, k):
    f = glob.glob(R + f'*/{n}/Textures/*{k}.tga')[0]
    return np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255


Q = S // 2
v, u = np.mgrid[0:Q, 0:Q].astype(np.float32) / Q + 0.5 / Q
au = np.abs(u - 0.5)  # everything that is only a shape is worked out at half size


def poly(pts, soft):  # filled shape with a soft edge (in points of the full sheet)
    m = np.zeros((Q, Q), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(pts) * Q).astype(np.int32)], 255, cv2.LINE_AA)
    return blur(m.astype(np.float32) / 255, max(0.6, soft / 2))


both = lambda pts: pts + [(1 - x, y) for x, y in pts[::-1]]
two = lambda m: np.maximum(m, m[:, ::-1])


def noise(seed, cell, n=1, N=Q):
    r = np.random.default_rng(seed)
    a = np.zeros((N, N), np.float32)
    w = 0
    for i in range(n):
        k = max(2, int(S / cell * 2**i))
        q = r.random((k + 3, k + 3)).astype(np.float32)
        a += cv2.resize(q, (N, N), interpolation=cv2.INTER_CUBIC) * 0.5**i
        w += 0.5**i
    return a / w


# the outline of his hair on the forehead and temples, sideburns, behind the ears, nape. The strand maker reads the same outlines
HAIRL = [
    (0.500, 0.128),
    (0.470, 0.126),
    (0.440, 0.123),
    (0.412, 0.126),
    (0.390, 0.136),
    (0.372, 0.150),
    (0.357, 0.168),
    (0.347, 0.190),
    (0.341, 0.215),
    (0.338, 0.242),
    (0.332, 0.272),
    (0.326, 0.302),
    (0.321, 0.335),
    (0.306, 0.342),
    (0.292, 0.318),
    (0.283, 0.300),
    (0.262, 0.290),
    (0.235, 0.290),
    (0.214, 0.302),
    (0.202, 0.325),
    (0.196, 0.352),
    (0.188, 0.382),
    (0.170, 0.402),
    (0.140, 0.412),
    (0.100, 0.416),
    (0.050, 0.416),
    (0.0, 0.414),
    (0.0, 0.0),
    (0.5, 0.0),
]
BEARDL = [
    (0.500, 0.592),
    (0.440, 0.588),
    (0.390, 0.574),
    (0.345, 0.548),
    (0.312, 0.515),
    (0.292, 0.478),
    (0.284, 0.445),
    (0.287, 0.412),
    (0.298, 0.380),
    (0.309, 0.345),
    (0.315, 0.318),
    (0.332, 0.318),
    (0.339, 0.350),
    (0.348, 0.388),
    (0.361, 0.424),
    (0.380, 0.448),
    (0.402, 0.456),
    (0.420, 0.448),
    (0.429, 0.428),
    (0.436, 0.406),
    (0.447, 0.389),
    (0.463, 0.377),
    (0.482, 0.371),
    (0.500, 0.374),
]
MOUTH = [
    (0.500, 0.3885),
    (0.486, 0.3855),
    (0.473, 0.3895),
    (0.462, 0.3965),
    (0.4515, 0.4035),
    (0.4555, 0.4065),
    (0.467, 0.4125),
    (0.482, 0.4175),
    (0.500, 0.4190),
]
BROW = [
    (0.384, 0.262),
    (0.396, 0.248),
    (0.415, 0.2385),
    (0.440, 0.236),
    (0.462, 0.2405),
    (0.4775, 0.249),
    (0.477, 0.2605),
    (0.462, 0.2590),
    (0.440, 0.2550),
    (0.415, 0.2550),
    (0.397, 0.2600),
]
EYEH = [
    (0.399, 0.290),
    (0.410, 0.277),
    (0.425, 0.270),
    (0.443, 0.270),
    (0.456, 0.277),
    (0.4615, 0.287),
    (0.452, 0.2935),
    (0.435, 0.2985),
    (0.417, 0.2985),
    (0.406, 0.2955),
]
NOSTR = [(0.473, 0.357), (0.474, 0.350), (0.482, 0.3465), (0.492, 0.350), (0.4925, 0.357), (0.483, 0.3605)]
NECKL = [(0, 0.452), (0.14, 0.490), (0.29, 0.575), (0.43, 0.645), (0.5, 0.662)]  # below this the photograph is only stretched
hair_mask = lambda soft=7: poly(both(HAIRL), soft)
lips = lambda soft=3: poly(both(MOUTH), soft)


def beard_mask(soft=9):
    return poly(both(BEARDL), soft) * (1 - poly(both(MOUTH), 4))


big = lambda a: cv2.resize(a, (S, S), interpolation=cv2.INTER_LINEAR)
half = lambda a: cv2.resize(a, (Q, Q), interpolation=cv2.INTER_AREA)
TAB = lin(np.arange(256, dtype=np.float32) / 255)


def src8(n, k):
    f = glob.glob(R + f'*/{n}/Textures/*{k}.tga')[0]
    return np.asarray(Image.open(f).convert('RGB'))


SKIN = (157, 107, 76)


def main():
    """one colour at a time: three full sheets in floats with everything between them would be a gigabyte"""
    c8 = src8('Business_Male_06', 'head_color')
    wl = np.array([0.3, 0.6, 0.1], np.float32)
    H = [half(TAB[c8[..., k]]) for k in range(3)]
    L = H[0] * 0.2126 + H[1] * 0.7152 + H[2] * 0.0722
    inner = (
        (((u < 0.30) & (v > 0.595)) | ((u < 0.36) & (v > 0.83)))
        & (v > np.interp(u, [0, 0.10, 0.17, 0.24, 0.30, 0.36], [0.59, 0.60, 0.625, 0.70, 0.74, 0.80]))
    ).astype(np.float32)
    neck = sm(0, 0.02, v - np.interp(au, [0, 0.07, 0.21, 0.36, 0.5], [0.662, 0.645, 0.575, 0.490, 0.452]).astype(np.float32))
    hair = hair_mask(5)
    eyeh = two(poly(EYEH, 3))
    nost = two(poly(NOSTR, 3))
    brow = two(poly(BROW, 4))
    lip = lips()
    feat = np.clip(np.maximum(np.maximum(brow, eyeh), np.maximum(nost, lip)), 0, 1)
    dark = sm(0.055, 0.085, blur(L, 1.5))
    far = 1 - blur(cv2.dilate((1 - sm(0.09, 0.14, blur(L, 3))) * (1 - feat) * (v < 0.47), np.ones((45, 45), np.uint8)), 8)
    good = dark * far * (1 - hair) * (1 - feat) * (1 - inner) * (1 - neck)
    sml = lambda a: cv2.resize(a, (Q // 2, Q // 2), interpolation=cv2.INTER_AREA)
    gs = sml(good)
    gb, gw = cv2.GaussianBlur(gs, (0, 0), 15), cv2.GaussianBlur(gs, (0, 0), 60)
    lows = []
    mean = np.zeros(3, np.float32)
    for k in range(3):
        x = sml(H[k] * good)
        a_, w_ = cv2.GaussianBlur(x, (0, 0), 15) / np.maximum(gb, 1e-3), cv2.GaussianBlur(x, (0, 0), 60) / np.maximum(gw, 1e-3)
        m_ = sm(0.02, 0.30, gb)
        lows.append(a_ * m_ + w_ * (1 - m_))
        mean[k] = x.sum() / gs.sum()
    print('mean skin of the photograph', srgb(mean) * 255)
    shade = np.clip(sum(lows[k] * wl[k] for k in range(3)) / float(mean @ wl), 0.35, 1.6) ** 0.66
    hole = (
        np.clip(
            cv2.dilate(1 - dark, np.ones((23, 23), np.uint8)) * (v < 0.232)
            + (1 - dark)
            + poly(both(HAIRL), 60) * 1.9
            + sm(0.205, 0.160, v) * sm(0.05, 0.12, au)
            + sm(0.128, 0.150, au) * sm(0.30, 0.25, v),
            0,
            1,
        )
        * (1 - feat)
        * ((v < 0.235) | (au > 0.12) | (v > 0.55))
    )
    hole = blur(np.maximum(hole, neck), 2.5) * (1 - inner)
    q = lambda cu, cv_, ru, rv: np.exp(-(((au - cu) / ru) ** 2 + ((v - cv_) / rv) ** 2))
    T = lin(np.array(SKIN, np.float32) / 255)
    red = 0.85 * q(0.095, 0.345, 0.045, 0.040) + 0.8 * q(0, 0.325, 0.030, 0.030) + 0.55 * q(0.255, 0.33, 0.04, 0.06)
    ring = q(0.070, 0.305, 0.036, 0.014) + 0.55 * q(0.070, 0.270, 0.042, 0.012)
    yel = q(0, 0.195, 0.10, 0.035)
    b1 = noise(3, 260, 2) - 0.5
    b2 = noise(4, 90, 3) - 0.5
    moles = np.zeros((Q, Q), np.float32)
    for mu, mv, r in ((0.386, 0.352, 3.2), (0.571, 0.452, 2.6), (0.447, 0.195, 2.2), (0.628, 0.585, 3.4), (0.335, 0.60, 2.4)):
        moles = np.maximum(moles, 0.62 * (1 - sm(r * 0.6, r * 1.5, np.hypot((u - mu) * S, (v - mv) * S))))
    bm = beard_mask(16)
    hm = np.clip((blur(hair_mask(2), 10) - 0.46) * 2.1, 0, 1) ** 1.25
    # the shade of the hair begins at its line and is full only 8 mm further in
    stub = blur(
        poly(
            both(
                [
                    (0.5, 0.62),
                    (0.40, 0.612),
                    (0.31, 0.58),
                    (0.265, 0.52),
                    (0.265, 0.44),
                    (0.285, 0.37),
                    (0.312, 0.31),
                    (0.340, 0.32),
                    (0.36, 0.40),
                    (0.385, 0.432),
                    (0.408, 0.438),
                    (0.426, 0.392),
                    (0.46, 0.362),
                    (0.5, 0.360),
                ]
            ),
            14,
        ),
        3,
    ) * (1 - lip)
    d = np.array([0.040, -0.095]) / np.hypot(0.040, 0.095)
    p0 = np.array([0.5830, 0.2700])
    a = (u - p0[0]) * d[0] + (v - p0[1]) * d[1]
    w = np.abs((u - p0[0]) * d[1] - (v - p0[1]) * d[0] + 0.0010 * np.sin(a * 190))
    sc = (sm(-0.004, 0.003, a) * sm(0.050, 0.040, a) * (1 - sm(0.0008, 0.0026, w))).astype(np.float32)
    lo = [lows[k] / shade for k in range(3)]
    up = lambda a: cv2.resize(a, (S, S), interpolation=cv2.INTER_CUBIC)
    hb = big(hole)

    def flat(k):  # the photograph without its studio light; smooth skin with the grain of the forehead where there was hair
        x = TAB[c8[..., k]]
        patch = x[352:480, 850:1198]
        patch = patch / blur(patch, 9)
        t = np.concatenate([np.concatenate([patch, patch[:, ::-1]], 1), np.concatenate([patch[::-1], patch[::-1, ::-1]], 1)], 0)
        t = np.tile(t, (-(-S // t.shape[0]), -(-S // t.shape[1])))[:S, :S]
        x = x / up(shade)
        x *= 1 - hb
        x += up(lo[k]) * (0.35 + 0.65 * np.clip(t, 0.75, 1.25)) * hb
        np.maximum(x, 1e-4, out=x)
        x /= mean[k]
        return np.log(x, out=x)

    lum = np.zeros((S, S), np.float32)
    for k in range(3):
        lum += flat(k) * wl[k]
    O = np.zeros((S, S, 3), np.uint8)
    lipc = lin(np.array([134, 78, 66], np.float32) / 255)
    scol = lin(np.array([186, 138, 110], np.float32) / 255)
    st = noise(8, 2.2, N=S)
    st = sm(0.35, 0.75, st)
    up_ = big
    for k in range(3):
        o = np.exp(lum * 1.10 + (flat(k) - lum))
        o *= T[k]
        o *= up_(
            (1 + red * [0.10, -0.045, -0.06][k])
            * (1 - ring * [0.20, 0.24, 0.22][k])
            * (1 + yel * [0.05, 0.06, 0.0][k])
            * (1 + b1 * 0.16 * [1, 0.8, 0.6][k] + b2 * 0.13 * [0.7, 1.0, 1.1][k])
            * (1 - moles * [0.75, 0.9, 1.0][k]).astype(np.float32)
        )
        lb = up_(lip) * 0.72
        o = o * (1 - lb) + lipc[k] * np.exp(np.clip(lum + 0.30, -1.2, 0.8) * 0.9) * lb
        del lb
        o *= 1 - up_(bm * [0.62, 0.60, 0.56][k])
        o *= 1 - up_(stub * 0.20) * st
        o *= 1 - up_(hm * [0.80, 0.81, 0.82][k]) * (0.86 + 0.28 * st)
        sb = up_(sc) * 0.78
        o = o * (1 - sb) + scol[k] * sb
        del sb
        ib = up_(inner)
        o = o * (1 - ib) + TAB[c8[..., k]] * [0.80, 0.62, 0.60][k] * ib
        del ib
        np.clip(o, 0.0015, 0.98, out=o)
        O[..., k] = (srgb(o) * 255 + 0.5).astype(np.uint8)
        del o
    Image.fromarray(O).save(OUT + 'hero_head_c.png', compress_level=1)
    del O, lum, st
    oil = np.clip(
        0.22 + 0.34 * q(0, 0.19, 0.11, 0.045) + 0.55 * q(0, 0.31, 0.028, 0.055) + 0.25 * q(0.10, 0.33, 0.05, 0.03) - 0.15 * bm, 0, 1
    )
    Image.fromarray((np.stack([bm, hm, oil, lip * 0.55], 2) * 255 + 0.5).clip(0, 255).astype(np.uint8)).save(OUT + 'hero_head_m.png')
    del c8
    # relief: the photograph's, calmer under the hair, plus the scar; hollows from how the relief bends
    n = src8('Business_Male_06', 'head_normal')
    calm = up_(1 - 0.8 * np.maximum(hm, hole))
    h = -up_(sc) * 0.5
    nx = (n[..., 0] / np.float32(127.5) - 1) * calm + (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * 0.9
    ny = (n[..., 1] / np.float32(127.5) - 1) * calm + (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.9
    del n, calm, h
    div = (np.roll(nx, -1, 1) - np.roll(nx, 1, 1)) - (np.roll(ny, -1, 0) - np.roll(ny, 1, 0))
    cav = np.clip(0.5 - (blur(div, 1.2) * 1.5 + blur(div, 4) * 3.5), 0, 1)
    del div
    Image.fromarray((np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, cav], 2) * 255 + 0.5).clip(0, 255).astype(np.uint8)).save(
        OUT + 'hero_head_n.png', compress_level=1
    )


if __name__ == '__main__':
    main()
    import resource

    print(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, 'MB')
