"""Everything the firm Surya Cityworks prints, on one sheet: posters made from pictures of the game itself, fence signs, boards of the building site, what the neighbours painted themselves.
python3 build/surya_art.py            -> art/surya/sheet.png and build/pack/surya.txt (base64 AVIF)
The places on the sheet are read from src/09h_surya.js (SCPLACES), so that code and picture cannot disagree. NOMAN=1 leaves the man on the poster out, ONLY=s0,plate prints these parts anew on the sheet that is there.
"""

import base64, io, json, math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = D + '/art/surya/'
G = os.environ.get('POPPINS', '/usr/share/fonts/truetype/google-fonts/')
L = A + 'fonts/'
src = open(D + '/src/09h_surya.js', encoding='utf8').read()
m = re.search(r"SCPLACES =\s*'([^']+)'", src)
P = {}
for q in m[1].split('|'):
    n, *v = q.split(' ')
    P[n] = tuple(map(int, v))
S, T = P.pop('sheet')[:2]
ONLY = [q for q in os.environ.get('ONLY', '').split(',') if q]
sheet = Image.open(A + 'sheet.png').convert('RGB') if ONLY else Image.new('RGB', (S, T), (9, 28, 48))
NAVY, GOLD, WARM = (9, 28, 48), (255, 196, 92), (255, 214, 138)
pic = lambda f: Image.open(f).convert('RGB')
COAST, MARINE, HOUSE, DAY = (pic(A + n + '.jpg') for n in ('coast', 'marine', 'house_dusk', 'house_day'))


def pop(w):
    return ImageFont.truetype(G + 'Poppins-%s.ttf' % w[0].replace('Semi', ''), int(w[1]))


def hand(fam, z, dev=False):
    return ImageFont.truetype(L + {'yatra': 'YatraOne-400', 'baloo': 'Baloo2-700'}[fam] + ('-dev' if dev else '-lat') + '.ttf', int(z))


def runs(t):
    o = []
    for c in t:
        d = '\u0900' <= c <= '\u097f' or c in '\u200c\u200d'
        d = o[-1][0] if o and c in ' .' else d
        if not o or o[-1][0] != d:
            o.append([d, ''])
        o[-1][1] += c
    return o


def mixed(d, xy, t, fam, z, col, w=1e9, anchor='m'):
    """letters of both scripts in one line, never wider than w; middle, or left with anchor 'l'"""
    while True:
        R = [(hand(fam, z, dv), s) for dv, r in runs(t) for s in re.split('( )', r) if s]
        adv = lambda f, s: z * 0.26 if s == ' ' else f.getlength(s)
        W = sum(adv(f, s) for f, s in R)
        if W <= w or z < 8:
            break
        z *= max(0.5, w / W * 0.995)
    x = xy[0] - (W / 2 if anchor == 'm' else 0)
    for f, s in R:
        (s == ' ') or d.text((x, xy[1] + z * 0.33), s, font=f, fill=col, anchor='ls')
        x += adv(f, s)


def line(d, xy, t, w, z, col, anchor='ls', track=0, maxw=1e9):
    f = pop((w, z))
    W = d.textlength(t, font=f) + track * max(0, len(t) - 1)
    if W > maxw:
        z *= maxw / W
        track *= maxw / W
        f = pop((w, z))
        W = d.textlength(t, font=f) + track * max(0, len(t) - 1)
    if not track:
        d.text(xy, t, font=f, fill=col, anchor=anchor)
        return W
    x = xy[0] - (W if anchor[0] == 'r' else W / 2 if anchor[0] == 'm' else 0)
    for ch in t:
        d.text((x, xy[1]), ch, font=f, fill=col, anchor='l' + anchor[1])
        x += d.textlength(ch, font=f) + track
    return W


def cover(im, w, h, cx=0.5, cy=0.5, k=1.0):
    r = max(w / im.width, h / im.height) * k
    W, H = w / r, h / r
    x = min(max(im.width * cx - W / 2, 0), im.width - W)
    y = min(max(im.height * cy - H / 2, 0), im.height - H)
    return im.crop((int(x), int(y), int(x + W), int(y + H))).resize((w, h), Image.LANCZOS)


def press(im, sat=1.2, con=0.5):
    """as printers like it: deeper colours, more contrast"""
    A = np.asarray(im).astype(np.float32) / 255
    g = A @ np.array([0.3, 0.59, 0.11], np.float32)
    A = np.clip((A - g[..., None]) * sat + g[..., None], 0, 1)
    A = A * A * (3 - 2 * A) * con + A * (1 - con)
    return Image.fromarray((np.clip(A, 0, 1) * 255).astype(np.uint8))


def shade(im, cx, cy, rx, ry, k, col=(12, 24, 44)):
    A = np.asarray(im).astype(np.float32)
    h, w = A.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    s = np.exp(-((((x / w - cx) / rx) ** 2) ** 2)) * np.exp(-(((y / h - cy) / ry) ** 2)) * k
    return Image.fromarray((A * (1 - s[..., None]) + np.array(col, np.float32) * s[..., None]).astype(np.uint8))


def mark(d, cx, by, z, col=GOLD, base=(255, 255, 255)):
    """the firm's sign: a sun of five bars over a line; by = foot of the bars, z = height"""
    k = z / 200
    for q in (-2, -1, 0, 1, 2):
        b = 200 * math.sqrt(1 - (q / 2.6) ** 2) * k
        d.rounded_rectangle([cx + (q * 54 - 19) * k, by - b, cx + (q * 54 + 19) * k, by], 13 * k, fill=col)
    d.rounded_rectangle([cx - 134 * k, by + 24 * k, cx + 134 * k, by + 44 * k], 9 * k, fill=base)


def firm(d, x, y, z, a=(255, 255, 255), b=WARM):
    """the name: SURYA bold, CITYWORKS light. x, y = left end of the foot line, z = size"""
    mark(d, x + z * 0.62, y - z * 0.16, z * 0.92, GOLD, a)
    n = line(d, (x + z * 1.55, y), 'SURYA', 'Bold', z, a, track=z * 0.11)
    return line(d, (x + z * 1.55 + n + z * 0.24, y), 'CITYWORKS', 'Light', z, b, track=z * 0.09) + z * 1.79 + n


def put(n, f, ss=2):
    if ONLY and n not in ONLY:
        return
    x, y, w, h = P[n]
    im = Image.new('RGB', (w * ss, h * ss), NAVY)
    im = f(im, w * ss, h * ss) or im
    sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y))


def vinyl(im, seams=(1, 2, 3), n=70, seed=3):
    """printed on cloth and hung in the rain: seams, a little dirt running down from the upper edge"""
    A = np.asarray(im).astype(np.float32)
    H, W = A.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.random.RandomState(seed)
    st = np.zeros(W, np.float32)
    for q in seams:
        A *= (1 - 0.08 * np.exp(-(((xx - W * q / 4) / 1.6) ** 2)))[..., None]
    for i in range(n):
        st += np.exp(-(((np.arange(W) - r.uniform(0, W)) / r.uniform(2, 9)) ** 2)) * r.uniform(0.01, 0.045)
    return Image.fromarray(np.clip(A * (1 - st[None, :] * np.exp(-yy / (H * 0.42)) * 0.8)[..., None], 0, 255).astype(np.uint8))


def big(im, w, h):
    band = 0.245
    ph = int(h * (1 - band))
    a = press(cover(COAST, w, ph, 0.5, 0.62), 1.22, 0.55)
    a = shade(a, 0.70, 0.72, 0.34, 0.27, 0.50)
    im.paste(a, (0, 0))
    d = ImageDraw.Draw(im)
    man = A + 'vikram.png'
    if os.path.exists(man) and not os.environ.get('NOMAN'):
        """he stands before the city, the sun of the picture on his cheek; his shadow side takes the blue of the morning"""
        q = Image.open(man).convert('RGBA')
        H = int(ph * 1.02)
        q = q.resize((int(q.width * H / q.height), H), Image.LANCZOS)
        x = int(w * 0.195 - q.width / 2)
        y = ph - H + int(ph * 0.035)
        al = q.split()[3]
        soft = Image.new('L', (w, ph), 0)
        soft.paste(al, (x, y))
        soft = soft.filter(ImageFilter.GaussianBlur(w * 0.012))
        im.paste(Image.new('RGB', (w, ph), (24, 26, 44)), (0, 0), soft.point(lambda v: int(v * 0.34)))
        im.paste(q.convert('RGB'), (x, y), al)
    d.rectangle([0, ph, w, h], fill=NAVY)
    d.rectangle([0, ph - 10, w, ph + 8], fill=(255, 190, 84))
    R = w - 130
    line(d, (R, int(ph * 0.665)), 'Tomorrow belongs', 'Medium', 262, (255, 255, 255), 'rs')
    line(d, (R, int(ph * 0.885)), 'to everyone.', 'Medium', 262, (255, 255, 255), 'rs')
    by = ph + int((h - ph) * 0.70)
    firm(d, 130, by, 214)
    line(d, (R, ph + int((h - ph) * 0.47)), 'उद्या सगळ्यांचा आहे.', 'Medium', 104, (255, 255, 255), 'rs')
    line(d, (R, ph + int((h - ph) * 0.76)), '2, 3 & 4 BHK  ·  Marine Lines', 'Regular', 78, (196, 210, 226), 'rs')
    return vinyl(im)


def small(base, cx, cy, words, dev, left=True, sat=1.2, sh=(0.30, 0.55, 0.36, 0.42, 0.5), k=1.0):
    def f(im, w, h):
        b = int(h * 0.775)
        a = press(cover(base, w, b, cx, cy, k), sat, 0.5)
        a = shade(a, *sh)
        im.paste(a, (0, 0))
        d = ImageDraw.Draw(im)
        X = int(w * (0.05 if left else 0.95))
        an = 'ls' if left else 'rs'
        for i, t in enumerate(words):
            line(d, (X, int(b * (0.50 + 0.30 * i) if len(words) > 1 else b * 0.70)), t, 'Medium', h * 0.205, (255, 255, 255), an)
        d.rectangle([0, b - 3, w, b + 2], fill=(255, 190, 84))
        n = firm(d, int(w * 0.05), int(b + (h - b) * 0.66), h * 0.090)
        line(d, (int(w * 0.95), int(b + (h - b) * 0.66)), dev, 'Medium', h * 0.085, (255, 255, 255), 'rs', maxw=w * 0.86 - n)
        return vinyl(im, (2,), 40, len(dev))

    return f


def fence(kind):
    def f(im, w, h):
        d = ImageDraw.Draw(im)
        if kind == 0:
            im.paste(shade(press(cover(COAST, w, h, 0.62, 0.5, 1.25), 1.2, 0.5), 0.5, 0.5, 0.7, 0.8, 0.55), (0, 0))
            line(d, (w * 0.06, h * 0.44), 'Tomorrow belongs', 'Medium', h * 0.21, (255, 255, 255), maxw=w * 0.88)
            line(d, (w * 0.06, h * 0.70), 'to everyone.', 'Medium', h * 0.21, (255, 255, 255))
            firm(d, w * 0.06, h * 0.90, h * 0.085)
        elif kind == 1:
            mark(d, w * 0.5, h * 0.50, h * 0.36)
            line(d, (w * 0.5, h * 0.82), 'SURYA CITYWORKS', 'SemiBold', h * 0.15, (255, 255, 255), 'ms', track=h * 0.012, maxw=w * 0.88)
        elif kind == 2:
            d.rectangle([0, 0, w, h], fill=GOLD)
            line(d, (w * 0.5, h * 0.50), 'उद्या सगळ्यांचा', 'SemiBold', h * 0.24, NAVY, 'ms', maxw=w * 0.88)
            line(d, (w * 0.5, h * 0.82), 'आहे.', 'SemiBold', h * 0.24, NAVY, 'ms')
        else:
            im.paste(shade(press(cover(HOUSE, w, h, 0.5, 0.45, 1.15), 1.15, 0.45), 0.5, 0.7, 0.8, 0.5, 0.45), (0, 0))
            line(d, (w * 0.5, h * 0.60), 'आने वाला कल', 'SemiBold', h * 0.22, (255, 255, 255), 'ms', maxw=w * 0.88)
            line(d, (w * 0.5, h * 0.88), 'सबका है।', 'SemiBold', h * 0.22, (255, 255, 255), 'ms')
        return vinyl(im, (), 24, kind + 5)

    return f


def panel(kind):
    def f(im, w, h):
        d = ImageDraw.Draw(im)
        t = int(h * 0.15)
        if kind < 2:
            im.paste(
                (
                    press(cover(COAST, w, h - t, 0.10, 0.80, 2.6), 1.05, 0.35)
                    if kind == 0
                    else press(cover(DAY, w, h - t, 0.50, 0.48, 1.0), 1.15, 0.4)
                ),
                (0, t),
            )
        else:
            d.rectangle([0, t, w, h], fill=(244, 239, 226) if kind == 2 else (14, 58, 82))
        d.rectangle([0, 0, w, t], fill=NAVY)
        line(d, (w * 0.05, t * 0.70), ['TODAY', 'TOMORROW', 'YOUR NEW HOME', 'FOUR STEPS'][kind], 'SemiBold', t * 0.52, (255, 255, 255))
        line(d, (w * 0.95, t * 0.70), ['आज', 'उद्या', 'नवं घर', 'चार पावलं'][kind], 'Medium', t * 0.44, GOLD, 'rs')
        if kind < 2:
            d.rectangle([0, h * 0.86, w, h], fill=(9, 28, 48))
            line(
                d,
                (w * 0.5, h * 0.945),
                ['96 houses · 640 families · 1 tap in 4', '4 towers · 1 garden · water all day'][kind],
                'Medium',
                h * 0.052,
                (255, 255, 255),
                'ms',
                maxw=w * 0.92,
            )
        elif kind == 2:
            k = w / 340
            C = (9, 28, 48)
            W = lambda a, b, c, e, z=5: d.line([(a * k, b * k), (c * k, e * k)], fill=C, width=int(z * k))
            d.rectangle([44 * k, 74 * k, 296 * k, 288 * k], outline=C, width=int(6 * k))
            for q in ((170, 74, 170, 150), (170, 184, 170, 288), (44, 190, 116, 190), (144, 190, 170, 190), (170, 176, 296, 176)):
                W(*q)
            for q, c in (
                ((292, 96, 300, 154), (120, 180, 196)),
                ((292, 204, 300, 262), (120, 180, 196)),
                ((196, 92, 258, 138), (214, 192, 152)),
                ((200, 214, 274, 254), (214, 192, 152)),
                ((58, 84, 146, 102), (178, 138, 96)),
                ((58, 210, 98, 270), (198, 214, 218)),
            ):
                d.rectangle([v * k for v in q], fill=c)
            for s, x, y in (('bed', 232, 164), ('living', 236, 204), ('kitchen', 104, 128), ('bath', 118, 266)):
                line(d, (x * k, y * k), s, 'Medium', 16 * k, (90, 74, 54), 'ms')
            line(d, (w * 0.5, 320 * k), '405 square feet. Free, if you signed.', 'Medium', 17 * k, (150, 30, 22), 'ms', maxw=w * 0.92)
        else:
            for i, s in enumerate(('You sign', 'You move out, we pay the rent', 'We build', 'You come home')):
                y = h * (0.27 + i * 0.185)
                d.ellipse([w * 0.06, y - h * 0.065, w * 0.19, y + h * 0.065], fill=GOLD)
                line(d, (w * 0.125, y + h * 0.035), str(i + 1), 'Bold', h * 0.09, NAVY, 'ms')
                line(d, (w * 0.24, y + h * 0.025), s, 'Medium', h * 0.068, (255, 255, 255), maxw=w * 0.72)

    return f


def painted(bg, title, L_, col, seed):
    """what the neighbours painted themselves, with a brush and in a hurry"""

    def f(im, w, h):
        im.paste(bg, (0, 0, w, h))
        r = np.random.RandomState(seed)
        lay = Image.new('L', (w, h), 0)
        q = ImageDraw.Draw(lay)
        for i in range(150):
            x, y, z = r.uniform(0, w), r.uniform(0, h), r.uniform(6, 60)
            q.ellipse([x - z, y - z, x + z, y + z], fill=int(r.uniform(6, 26)))
        im.paste((92, 72, 42), (0, 0, w, h), lay.filter(ImageFilter.GaussianBlur(9)))
        d = ImageDraw.Draw(im)
        mixed(d, (w / 2, h * 0.12), title, 'yatra', h * 0.135, col, w * 0.90)
        for i, s in enumerate(L_):
            t = Image.new('RGBA', (w, int(h * 0.13)), (0, 0, 0, 0))
            mixed(
                ImageDraw.Draw(t),
                (w * 0.05, h * 0.062),
                '• ' + s,
                'baloo',
                h * 0.072,
                (74, 31, 12) if i % 2 == 0 else (35, 52, 74),
                w * 0.88,
                'l',
            )
            t = t.rotate(r.uniform(-1.3, 1.3), Image.BICUBIC)
            im.paste(t, (0, int(h * (0.235 + i * 0.143))), t)

    return f


def banner(bg, t, fam, z, col, seed):
    def f(im, w, h):
        A = np.zeros((h, w, 3), np.float32) + np.array(bg, np.float32)
        x = np.arange(w, dtype=np.float32)
        A *= (1 + 0.035 * np.sin(x / w * 41 + seed) + 0.02 * np.sin(x / w * 97))[None, :, None]
        im.paste(Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)), (0, 0))
        mixed(ImageDraw.Draw(im), (w / 2, h * 0.53), t, fam, z * 2, col, w * 0.95)

    return f


def safe(im, w, h):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, h], fill=(21, 122, 69))
    k = w / 338
    d.rectangle([8 * k, 60 * k, w - 8 * k, h - 8 * k], fill=(255, 255, 255))
    line(d, (w / 2, 42 * k), 'सुरक्षा प्रथम · SAFETY FIRST', 'SemiBold', 27 * k, (255, 255, 255), 'ms', maxw=w * 0.94)
    for i, s in enumerate(('HELMET', 'SHOES', 'BELT')):
        x = (62 + i * 108) * k
        B = lambda *q: d.rectangle([x + q[0] * k, q[1] * k, x + q[2] * k, q[3] * k], fill=(255, 255, 255))
        d.ellipse([x - 38 * k, 70 * k, x + 38 * k, 146 * k], fill=(27, 95, 168))
        if i == 0:
            d.pieslice([x - 22 * k, 90 * k, x + 22 * k, 134 * k], 180, 360, fill=(255, 255, 255))
            B(-27, 112, 27, 118)
        elif i == 1:
            B(-16, 88, -1, 122)
            B(-16, 112, 20, 126)
        else:
            B(-3, 82, 3, 134)
            B(-22, 106, 22, 112)
            B(-22, 84, -16, 134)
            B(16, 84, 22, 134)
        line(d, (x, 172 * k), s, 'SemiBold', 19 * k, (27, 27, 27), 'ms')
    line(d, (w / 2, 196 * k), 'Days without an accident: 12', 'Medium', 16 * k, (142, 28, 20), 'ms')


def strip(bg, rows, edge=None):
    def f(im, w, h):
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, w, h], fill=bg)
        if edge:
            d.rectangle([0, 0, h * 0.15, h], fill=edge)
            d.rectangle([w - h * 0.15, 0, w, h], fill=edge)
        for y, t, wt, z, c in rows:
            line(d, (w / 2, h * y), t, wt, h * z, c, 'ms', maxw=w * 0.90)

    return f


def enamel(L1, L2, L3, ground, ink, edge, seed):
    """enamel on iron: the plate of a house that is said never to have stood, the plate of its lane; chipped, rust running from the screws"""

    def f(im, w, h):
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, w, h], fill=edge)
        d.rounded_rectangle([h * 0.05, h * 0.05, w - h * 0.05, h * 0.95], h * 0.07, fill=ground)
        if L3:
            mixed(d, (w / 2, h * 0.29), L1, 'yatra', h * 0.30, ink, w * 0.8)
            line(d, (w / 2, h * 0.66), L2, 'SemiBold', h * 0.19, ink, 'ms', track=h * 0.02, maxw=w * 0.84)
            line(d, (w / 2, h * 0.87), L3, 'Medium', h * 0.105, ink, 'ms', track=h * 0.012)
        elif L2:
            mixed(d, (w / 2, h * 0.36), L1, 'yatra', h * 0.36, ink, w * 0.84)
            line(d, (w / 2, h * 0.84), L2, 'SemiBold', h * 0.20, ink, 'ms', track=h * 0.02, maxw=w * 0.84)
        else:
            mixed(d, (w / 2, h * 0.42), L1, 'yatra', h * 0.66, ink, w * 0.8)
        A = np.asarray(im).astype(np.float32)
        r = np.random.RandomState(seed)
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        for i in range(26 if L2 else 9):
            cx, cy, z = (
                r.uniform(0, w),
                r.choice([r.uniform(0, h * 0.10), r.uniform(h * 0.92, h), r.uniform(0, h)]),
                r.uniform(0.012, 0.085) * h,
            )
            z *= 0.32 if h * 0.14 < cy < h * 0.88 and h * 0.3 < cx < w - h * 0.3 else 1
            a = np.arctan2(y - cy, x - cx)
            q = np.hypot((x - cx) * r.uniform(0.6, 1.3), y - cy) / (
                z * (1 + 0.16 * np.sin(a * 2 + i) + 0.10 * np.sin(a * 5 + i * 3) + 0.06 * np.sin(a * 11 + i * 7))
            )
            k = np.clip((1.25 - q) * 4, 0, 1)[..., None]
            c = np.clip((1 - q) * 5, 0, 1)[..., None]
            A = A * (1 - k) + np.array([122, 62, 30], np.float32) * k
            A = A * (1 - c * 0.75) + np.array([34, 26, 24], np.float32) * c * 0.75
        for cx in ((h * 0.16, w - h * 0.16) if L2 else (w * 0.5,)):
            run = (
                np.exp(-(((x - cx) / (h * 0.03)) ** 2))
                * np.clip((y - h * 0.16) / h, 0, 1) ** 0.4
                * np.exp(-(y - h * 0.16) / (h * 0.45))
                * (y > h * 0.16)
                * (0.8 if L2 else 0.35)
            )
            A = A * (1 - run[..., None]) + np.array([112, 56, 26], np.float32) * run[..., None]
        return Image.fromarray(np.clip(A, 0, 255).astype(np.uint8))

    return f


def notice(im, w, h):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, h], fill=(240, 236, 222))
    line(d, (w / 2, h * 0.17), 'NOTICE · नोटीस', 'SemiBold', h * 0.12, (30, 30, 34), 'ms', maxw=w * 0.9)
    r = np.random.RandomState(2)
    for i in range(9):
        y = h * (0.29 + i * 0.062)
        d.rectangle([w * 0.09, y, w * (0.91 if i % 4 != 3 else r.uniform(0.4, 0.7)), y + h * 0.013], fill=(70, 70, 76))
    d.ellipse([w * 0.62, h * 0.78, w * 0.86, h * 0.95], outline=(60, 70, 150), width=4)


W3 = (255, 255, 255)
BK = (27, 27, 27)
RD = (184, 40, 26)
put('big', big, 2)
put(
    's0',
    small(HOUSE, 0.5, 0.40, ['Tomorrow has', 'an address.'], 'आने वाले कल का एक पता है।', True, 1.12, (0.26, 0.62, 0.34, 0.5, 0.42)),
    3,
)
put('s1', small(MARINE, 0.30, 0.38, ['The same city.', 'A new sky.'], 'तेच शहर. नवं आकाश.', False, 1.14, (0.72, 0.58, 0.34, 0.5, 0.55)), 3)
put(
    's2',
    small(COAST, 0.72, 0.52, ['Tomorrow belongs', 'to everyone.'], 'उद्या सगळ्यांचा आहे.', True, 1.2, (0.30, 0.62, 0.40, 0.5, 0.5), 1.2),
    3,
)
for i in range(4):
    put('f%d' % i, fence(i), 3)
    put('p%d' % i, panel(i), 3)
put(
    'yes',
    painted(
        (247, 239, 216),
        'होय! · YES!',
        [
            'Water on every floor',
            'A lift for my mother',
            'My roof has leaked since 1981',
            'One toilet for nine rooms? Enough',
            'Show us the keys, then we clap',
        ],
        (27, 107, 58),
        5,
    ),
    3,
)
put(
    'no',
    painted(
        (243, 234, 210),
        'आधी कागद! · PAPER FIRST',
        [
            'My shop is on the ground floor',
            'Where do we live for four years?',
            'Who signed for house number 9?',
            'My father built this wall',
            'Read before you smile',
        ],
        (179, 38, 30),
        8,
    ),
    3,
)


def name(im, w, h):
    d = ImageDraw.Draw(im)
    q = Image.new('RGB', (10, 10))
    n = firm(ImageDraw.Draw(q), 0, 0, h * 0.52)
    z = h * 0.52 * min(1, w * 0.93 / n)
    n = n * z / (h * 0.52)
    firm(d, (w - n) / 2, h * 0.5 + z * 0.35, z)


put('name', name)
put(
    'one',
    strip(
        GOLD,
        [
            (0.52, 'SURYA ONE · EXHIBITION', 'Bold', 0.42, NAVY),
            (0.86, 'प्रदर्शन · सर्वांना मोफत प्रवेश · ALL WELCOME', 'Medium', 0.21, (74, 31, 12)),
        ],
    ),
)
put('safe', safe, 3)
put(
    'gate',
    strip(
        W3,
        [
            (0.50, 'GATE 1 · वाहनांसाठी · LORRIES ONLY', 'SemiBold', 0.36, BK),
            (0.86, 'Sound the horn. Wait for the flag.', 'Medium', 0.24, RD),
        ],
        (194, 50, 30),
    ),
)
put('hq', strip(NAVY, [(0.70, 'सूर्या सिटीवर्क्स', 'SemiBold', 0.52, WARM)]))
put('gate2', strip(GOLD, [(0.70, 'GATE 2 · गेट क्र. २', 'Bold', 0.56, NAVY)]))
put('office', strip(GOLD, [(0.70, 'SITE OFFICE · साइट ऑफिस', 'Bold', 0.50, NAVY)]))
put('six', strip((242, 194, 26), [(0.68, 'SCL-7 · 6 T', 'Bold', 0.50, BK)]))
put('nine', strip((29, 63, 143), [(0.70, 'घर क्र. ९', 'SemiBold', 0.52, W3)]))


def mk(im, w, h):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, h], fill=W3)
    mark(d, w / 2, h * 0.56, h * 0.42, (224, 138, 30), NAVY)
    line(d, (w / 2, h * 0.88), 'SURYA', 'Bold', h * 0.19, NAVY, 'ms', track=h * 0.012)


put('mark', mk, 3)
put('live', banner((244, 239, 226), 'आम्ही इथेच राहतो · WE STILL LIVE HERE', 'yatra', 72, (163, 24, 15), 1))
put('lift', banner((222, 233, 238), 'पाणी आणि लिफ्ट हवी · WE WANT LIFTS AND WATER', 'baloo', 62, (23, 69, 122), 4))
put('plate', enamel('मेहर मॅन्शन', 'MEHER MANSION', 'CHANDAN LANE  ·  1931', (24, 60, 132), (244, 242, 232), (238, 236, 224), 31), 2)
put('lane', enamel('चंदन गल्ली', 'CHANDAN LANE', '', (240, 237, 226), (26, 28, 34), (30, 32, 38), 12), 2)
put('room9', enamel('९', '', '', (24, 60, 132), (244, 242, 232), (238, 236, 224), 9), 2)
put('notice', notice, 2)
sheet.save(A + 'sheet.png')
b = io.BytesIO()
sheet.save(b, 'AVIF', quality=int(os.environ.get('QUAL', 62)), speed=4)
s = base64.b64encode(b.getvalue()).decode()
x, y, w, h = P['big']
sheet.crop((x, y, x + w, y + h)).resize((1536, 672), Image.LANCZOS).save(A + 'board_1536.png')
b2 = io.BytesIO()
sheet.crop((x, y, x + w, y + h)).resize((1536, 672), Image.LANCZOS).save(b2, 'AVIF', quality=62, speed=4)
open(D + '/build/pack/surya.txt', 'w').write(s)
open(A + 'board_1536.avif', 'wb').write(b2.getvalue())
json.dump({'board': base64.b64encode(b2.getvalue()).decode()}, open(A + 'board.json', 'w'))
print('sheet', sheet.size, len(s) // 1024, 'KB as text; board', len(b2.getvalue()) // 1024, 'KB')
