"""A face sheet for anybody, 1536 points: colour, relief, masks. All library heads have eyes, brows, mouth and ears at the same places of the picture, so one set of outlines serves everybody.
paint(spec, name) -> out/NAME_c.png, NAME_n.png (r g = slope, b = hollows), NAME_m.png (r beard, g hair, b oil and lips as 13bb wants it).   about 260 MB
spec: photo (whose photograph), skin (sRGB), age 0..1 (folds of an older man's face laid into the relief), hairl (outline or None), scalp 0..1 how dark under the hair, beard 0..1, stubble 0..1, lips (sRGB), red, liner (dark line at the lids), brow 0..1 how much of the photo's brow stays, moles
"""

import numpy as np, cv2, glob, os
from PIL import Image
import hero_tex as H

OUT = H.OUT
S = 1536
Q = S // 2
F = S / 2048.0
lin, srgb, sm, TAB = H.lin, H.srgb, H.sm, H.TAB
v, u = np.mgrid[0:Q, 0:Q].astype(np.float32) / Q + 0.5 / Q
au = np.abs(u - 0.5)
blur = H.blur
two = lambda m: np.maximum(m, m[:, ::-1])
both = H.both


def poly(pts, soft):
    m = np.zeros((Q, Q), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(pts) * Q).astype(np.int32)], 255, cv2.LINE_AA)
    return blur(m.astype(np.float32) / 255, max(0.6, soft * F / 2))


def noise(seed, cell, n=1, N=Q):
    r = np.random.default_rng(seed)
    a = np.zeros((N, N), np.float32)
    w = 0
    for i in range(n):
        k = max(2, int(2048 / cell * 2**i))
        q = r.random((k + 3, k + 3)).astype(np.float32)
        a += cv2.resize(q, (N, N), interpolation=cv2.INTER_CUBIC) * 0.5**i
        w += 0.5**i
    return a / w


def sheet(n, k):
    f = glob.glob(H.R + f'*/{n}/Textures/*{k}.tga')[0]
    return np.asarray(Image.open(f).convert('RGB').resize((S, S), Image.BOX))


big = lambda a: cv2.resize(a, (S, S), interpolation=cv2.INTER_LINEAR)
half = lambda a: cv2.resize(a, (Q, Q), interpolation=cv2.INTER_AREA)
GRAIN = {}


def grain(k):
    """the grain of bare skin, from a clean forehead; it fills every place where the photograph shows hair"""
    if not GRAIN:
        g = sheet('Business_Male_06', 'head_color')
        y0, y1, x0, x1 = [int(t * F) for t in (352, 480, 850, 1198)]
        GRAIN.update({i: TAB[g[y0:y1, x0:x1, i]] for i in range(3)})
    return GRAIN[k]


def light(c8, hairl, brow=0.0, patch=()):
    """the photograph without its studio light: logarithm of its brightness and of its colours against the mean skin; and where it is only hair or stretched"""
    wl = np.array([0.3, 0.6, 0.1], np.float32)
    C = [half(TAB[c8[..., k]]) for k in range(3)]
    L = C[0] * 0.2126 + C[1] * 0.7152 + C[2] * 0.0722
    inner = (
        (((u < 0.30) & (v > 0.595)) | ((u < 0.36) & (v > 0.83)))
        & (v > np.interp(u, [0, 0.10, 0.17, 0.24, 0.30, 0.36], [0.59, 0.60, 0.625, 0.70, 0.74, 0.80]))
    ).astype(np.float32)
    neck = sm(0, 0.02, v - np.interp(au, [0, 0.07, 0.21, 0.36, 0.5], [0.662, 0.645, 0.575, 0.490, 0.452]).astype(np.float32))
    hair = poly(both(hairl or H.HAIRL), 5)
    eyeh = two(poly(H.EYEH, 3))
    nost = two(poly(H.NOSTR, 3))
    br = two(poly(H.BROW, 4))
    lip = poly(both(H.MOUTH), 3)
    feat = np.clip(np.maximum(np.maximum(br, eyeh), np.maximum(nost, lip)), 0, 1)
    ref = np.median(L[(au < 0.10) & (v > 0.30) & (v < 0.36)])
    dark = sm(0.30 * ref, 0.46 * ref, blur(L, 1.5 * F))
    far = 1 - blur(cv2.dilate((1 - sm(0.45 * ref, 0.66 * ref, blur(L, 3 * F))) * (1 - feat) * (v < 0.47), np.ones((31, 31), np.uint8)), 7)
    pt = 1 - poly(both(list(patch)), 30) if len(patch) else 1.0
    good = dark * far * pt * (1 - hair) * (1 - feat) * (1 - inner) * (1 - neck)
    sml = lambda a: cv2.resize(a, (Q // 2, Q // 2), interpolation=cv2.INTER_AREA)
    gs = sml(good)
    gb, gw = cv2.GaussianBlur(gs, (0, 0), 11), cv2.GaussianBlur(gs, (0, 0), 45)
    lows = []
    mean = np.zeros(3, np.float32)
    for k in range(3):
        x = sml(C[k] * good)
        a, w = cv2.GaussianBlur(x, (0, 0), 11) / np.maximum(gb, 1e-3), cv2.GaussianBlur(x, (0, 0), 45) / np.maximum(gw, 1e-3)
        m = sm(0.02, 0.30, gb)
        lows.append(a * m + w * (1 - m))
        mean[k] = x.sum() / gs.sum()
    shade = np.clip(sum(lows[k] * wl[k] for k in range(3)) / float(mean @ wl), 0.35, 1.6) ** 0.66
    hole = np.clip(
        cv2.dilate(1 - dark, np.ones((17, 17), np.uint8)) * ((v < 0.240) | (au > 0.115))
        + (1 - dark) * (au > 0.02)
        + poly(both(hairl or H.HAIRL), 60) * 1.9
        + sm(0.205, 0.160, v) * sm(0.05, 0.12, au)
        + sm(0.128, 0.150, au) * sm(0.30, 0.25, v),
        0,
        1,
    ) * (1 - np.clip(np.maximum(np.maximum(eyeh, nost), lip) + br * (1 if brow > 0.5 else 0), 0, 1))
    hole = np.maximum(hole, two(poly(H.BROW, 26)) * (1 - brow))
    hole = np.maximum(hole, poly(both(list(patch)), 34)) if len(patch) else hole
    hole = blur(np.maximum(hole, neck), 2.5) * (1 - inner)
    lo = [
        cv2.resize(l / cv2.resize(shade, (Q // 2, Q // 2)) if l.shape != shade.shape else l / shade, (Q, Q), interpolation=cv2.INTER_CUBIC)
        for l in lows
    ]
    shade = cv2.resize(shade, (Q, Q), interpolation=cv2.INTER_CUBIC)
    hb = big(hole)

    def flat(k):
        x = TAB[c8[..., k]]
        p = grain(k)
        p = p / blur(p, 9 * F)
        t = np.concatenate([np.concatenate([p, p[:, ::-1]], 1), np.concatenate([p[::-1], p[::-1, ::-1]], 1)], 0)
        t = np.tile(t, (-(-S // t.shape[0]), -(-S // t.shape[1])))[:S, :S]
        x = x / big(shade)
        x *= 1 - hb
        x += big(lo[k]) * (0.35 + 0.65 * np.clip(t, 0.75, 1.25)) * hb
        np.maximum(x, 1e-4, out=x)
        x /= mean[k]
        return np.log(x, out=x)

    lum = np.zeros((S, S), np.float32)
    for k in range(3):
        lum += flat(k) * wl[k]
    return dict(flat=flat, lum=lum, inner=inner, lip=lip, hole=hole, mean=mean, eyeh=eyeh)


def paint(sp, name):
    c8 = sheet(sp['photo'], 'head_color')
    hl = sp.get('hairl', H.HAIRL)
    A = light(c8, hl, sp.get('brow', 0.0), sp.get('patch', ()))
    lum, inner, lip = A['lum'], A['inner'], A['lip']
    age = sp.get('age', 0.0)
    sex = sp.get('sex', 'm')
    fold = (
        np.clip(sm(0.03, 0.09, v - 0.13) * (1 - sm(0.44, 0.52, v)) * (1 - sm(0.16, 0.22, au)), 0, 1) * (1 - A['eyeh']) * (1 - lip)
    )  # where years show: forehead, round the eyes, beside nose and mouth
    if age > 0.02 and sp['photo'] != 'Male_Adult_14':
        o8 = sheet('Male_Adult_14', 'head_color')
        B = light(o8, None)
        d = B['lum']
        d = d - blur(d, 22 * F)
        lum = lum + big(fold) * np.clip(d, -0.6, 0.3) * age * 0.85
        del B, o8, d
    q = lambda cu, cv_, ru, rv: np.exp(-(((au - cu) / ru) ** 2 + ((v - cv_) / rv) ** 2))
    T = lin(np.array(sp['skin'], np.float32) / 255)
    r_ = sp.get('red', 0.8)
    red = r_ * (0.85 * q(0.095, 0.345, 0.045, 0.040) + 0.8 * q(0, 0.325, 0.030, 0.030) + 0.55 * q(0.255, 0.33, 0.04, 0.06))
    ring = (0.75 + 0.5 * age) * (q(0.070, 0.305, 0.036, 0.014) + 0.55 * q(0.070, 0.270, 0.042, 0.012))
    yel = q(0, 0.195, 0.10, 0.035)
    sd = sp.get('seed', 3)
    b1 = noise(sd, 260, 2) - 0.5
    b2 = noise(sd + 1, 90, 3) - 0.5
    spots = np.clip(noise(sd + 7, 26, 2) - (0.80 - 0.10 * age), 0, 1) * 4 * age
    moles = np.zeros((Q, Q), np.float32)
    for mu, mv, r in sp.get('moles', ()):
        moles = np.maximum(moles, 0.62 * (1 - sm(r * 0.6, r * 1.5, np.hypot((u - mu) * 2048, (v - mv) * 2048))))
    hard = both(sp.get('beardl', H.BEARDL))
    bm = poly(hard, 16) * (1 - poly(both(H.MOUTH), 4)) if sp.get('beard', 0) > 0 else np.zeros((Q, Q), np.float32)
    hm = np.clip((blur(poly(both(hl), 2), 10 * F) - 0.46) * 2.1, 0, 1) ** 1.25 if hl else np.zeros((Q, Q), np.float32)
    if sp['hair']['kind'] == 'ring':
        hm = hm * sm(0.118, 0.205, v + 0.06 * au)  # a bald crown shines like skin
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
    ss = sp.get('stubble', 0.0)
    sc_ = sp.get('scalp', 1.0)
    bd = sp.get('beard', 0.0)
    ln = sp.get('liner', 0.0)
    liner = np.clip(blur(cv2.dilate(A['eyeh'], np.ones((5, 5), np.uint8)), 1.2) - 0.1, 0, 1) * sm(0.330, 0.284, v) if ln else 0
    O = np.zeros((S, S, 3), np.uint8)
    lipc = lin(np.array(sp.get('lips', (134, 78, 66)), np.float32) / 255)
    st = noise(8, 2.2, N=S)
    st = sm(0.35, 0.75, st)
    for k in range(3):
        o = np.exp(lum * 1.05 + (A['flat'](k) - A['lum']) * 0.8)
        o *= T[k]
        o *= big(
            (
                (1 + red * [0.10, -0.045, -0.06][k])
                * (1 - ring * [0.17, 0.21, 0.19][k])
                * (1 + yel * [0.05, 0.06, 0.0][k])
                * (1 + b1 * 0.15 * [1, 0.8, 0.6][k] + b2 * 0.12 * [0.7, 1.0, 1.1][k])
                * (1 - moles * [0.75, 0.9, 1.0][k])
                * (1 - np.clip(spots, 0, 1) * [0.22, 0.30, 0.36][k])
            ).astype(np.float32)
        )
        lb = big(lip) * 0.72
        o = o * (1 - lb) + lipc[k] * np.exp(np.clip(lum + 0.30, -1.2, 0.8) * 0.9) * lb
        o *= 1 - big(bm * bd * [0.62, 0.60, 0.56][k])
        o *= 1 - big(stub * ss) * [0.42, 0.38, 0.33][k] * (0.55 + 0.9 * st)
        o *= 1 - big(hm * sc_ * [0.80, 0.81, 0.82][k]) * (0.86 + 0.28 * st * sc_)
        if ln:
            o *= 1 - big(liner.astype(np.float32)) * ln * 0.8
        ib = big(inner)
        o = o * (1 - ib) + TAB[c8[..., k]] * [0.80, 0.62, 0.60][k] * ib
        np.clip(o, 0.0015, 0.98, out=o)
        O[..., k] = (srgb(o) * 255 + 0.5).astype(np.uint8)
        del o
    Image.fromarray(O).save(OUT + name + '_c.png', compress_level=1)
    del O, st
    oil = np.clip(
        0.22 + 0.34 * q(0, 0.19, 0.11, 0.045) + 0.55 * q(0, 0.31, 0.028, 0.055) + 0.25 * q(0.10, 0.33, 0.05, 0.03) - 0.15 * bm, 0, 1
    ) * sp.get('oil', 1.0)
    lp = np.clip(lip * 0.55 / 0.52, 0, 1)
    Image.fromarray(
        (np.stack([bm * bd, hm, np.maximum(oil * 0.6 * (1 - lp), lp * 0.9)], 2) * 255 + 0.5).clip(0, 255).astype(np.uint8)
    ).save(OUT + name + '_m.png')

    def slopes(n):
        a = sheet(n, 'head_normal')
        return a[..., 0] / np.float32(127.5) - 1, a[..., 1] / np.float32(127.5) - 1

    calm = big((1 - 0.8 * np.maximum(hm, A['hole'])).astype(np.float32))
    nx, ny = slopes(sp['photo'])
    nx *= calm * sp.get('relief', 1.0)
    ny *= calm * sp.get('relief', 1.0)
    if age > 0.02 and sp['photo'] != 'Male_Adult_14':
        ox, oy = slopes('Male_Adult_14')
        w = big(fold.astype(np.float32)) * age * 0.9
        nx += ox * w
        ny += oy * w
        del ox, oy, w
    div = (np.roll(nx, -1, 1) - np.roll(nx, 1, 1)) - (np.roll(ny, -1, 0) - np.roll(ny, 1, 0))
    cav = np.clip(0.5 - (blur(div, 1.2 * F) * 1.5 + blur(div, 4 * F) * 3.5) * F, 0, 1)
    Image.fromarray(
        (np.stack([np.clip(nx, -1, 1) * 0.5 + 0.5, np.clip(ny, -1, 1) * 0.5 + 0.5, cav], 2) * 255 + 0.5).clip(0, 255).astype(np.uint8)
    ).save(OUT + name + '_n.png', compress_level=1)
    return A['mean']
