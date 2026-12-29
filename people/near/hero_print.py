"""The pattern of Arjun's shirt, ours: deep teal ground, palm fronds and broad leaves in darker teal, ochre and dark red, five-petalled flowers. One tile of 36 cm that repeats without a seam.
python3 people/near/hero_print.py -> out/hero_print.png (1024)"""

import numpy as np, cv2, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
S = 2048
r = np.random.default_rng(23)
hexc = lambda h: tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))
GROUND, DEEP, MID, OCHRE, SAND, RED, WINE, CREAM = map(
    hexc, ('0f4a4e', '0a3336', '1d6a66', 'b9802c', 'd3a95a', '8a2320', '5c1518', 'e3d2ab')
)
im = np.zeros((S, S, 3), np.uint8)
im[:] = GROUND


def fill(p, c):  # a shape, drawn also where it leaves the tile
    p = np.asarray(p, float)
    for dx in (-S, 0, S):
        for dy in (-S, 0, S):
            q = p + [dx, dy]
            if q[:, 0].max() < 0 or q[:, 1].max() < 0 or q[:, 0].min() > S or q[:, 1].min() > S:
                continue
            cv2.fillPoly(im, [np.round(q * 16).astype(np.int32)], c, cv2.LINE_AA, 4)


def line(p, c, w):
    p = np.asarray(p, float)
    d = np.gradient(p, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    w = (np.asarray(w) * np.ones(len(p)))[:, None] / 2
    fill(np.concatenate([p + n * w, (p - n * w)[::-1]]), c)


rot = lambda p, a: np.asarray(p) @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
mix = lambda a, b, k: tuple(int(x + (y - x) * k) for x, y in zip(a, b))


def leaf(c, a, L, W, col, vein, bend=0.2, split=0):
    """a leaf with a midrib; split > 0 cuts it into fingers like a monstera"""
    t = np.linspace(0, 1, 60)
    mid = np.stack([t * L, bend * L * t * t], 1)
    w = W * np.sin(np.pi * t**0.78) ** 0.9 * (1 - 0.25 * t)
    d = np.gradient(mid, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    e = 1.0
    if split:
        e = 1 - 0.55 * np.clip(np.sin(t * np.pi * split * 2) - 0.15, 0, 1) * (t > 0.12) * (t < 0.93)
    up, lo = mid + n * (w * e)[:, None], mid - n * (w * (np.roll(e, 3) if split else 1.0))[:, None]
    f = lambda p: rot(p, a) + c
    fill(f(np.concatenate([up, lo[::-1]])), col)
    fill(f(np.concatenate([mid, lo[::-1]])), mix(col, DEEP, 0.16))
    line(f(mid), vein, np.linspace(L * 0.020, L * 0.005, 60))
    for i in range(8, 54, 5):
        for s, q in ((1, up), (-1, lo)):
            b = min(59, i + 7)
            line(f(np.linspace(mid[i], mid[i] + (q[b] - mid[i]) * 0.86, 8)), vein, np.linspace(L * 0.009, L * 0.002, 8))


def frond(c, a, L, col, n=17, bend=0.35):
    t = np.linspace(0, 1, 40)
    mid = np.stack([t * L, bend * L * t * t], 1)
    f = lambda p: rot(p, a) + c
    for i in range(n):
        u = 0.10 + 0.88 * i / (n - 1)
        k = int(u * 39)
        d = mid[min(39, k + 1)] - mid[max(0, k - 1)]
        an = np.arctan2(d[1], d[0])
        l = L * 0.36 * np.sin(np.pi * (0.18 + 0.74 * u)) + L * 0.05
        for s in (-1, 1):
            x = np.linspace(0, 1, 14)
            w = l * 0.070 * np.sin(np.pi * x**0.7)
            q = np.stack([x * l, s * 0.16 * l * x * x], 1)
            b = np.concatenate([q + np.stack([0 * x, w], 1), (q - np.stack([0 * x, w], 1))[::-1]])
            fill(f(rot(b, an + s * (0.95 - 0.45 * u)) + mid[k]), col if s > 0 else mix(col, DEEP, 0.20))
    line(f(mid), mix(col, DEEP, 0.35), np.linspace(L * 0.018, L * 0.004, 40))


def flower(c, a, R, col, dark, heart):
    for k in range(5):
        t = a + k * 2 * np.pi / 5
        x = np.linspace(0, 1, 40)
        w = R * 0.40 * np.sin(np.pi * x**0.62) ** 0.8 * (1 + 0.05 * np.sin(x * 23 + k))
        q = np.stack([x * R, 0.10 * R * np.sin(x * 2.6)], 1)
        up, lo = q + np.stack([0 * x, w], 1), q - np.stack([0 * x, w], 1)
        up[-6:, 0] -= R * 0.05 * np.linspace(0, 1, 6)
        f = lambda p: rot(p, t) + c
        fill(f(np.concatenate([up, lo[::-1]])), mix(col, dark, 0.18 * (k % 2)))
        fill(f(np.concatenate([q[:26], lo[:26][::-1]])), mix(col, dark, 0.38))
        for j in (-0.45, -0.18, 0.10, 0.38):
            line(f(np.stack([x[4:33] * R, q[4:33, 1] + j * w[4:33] * 1.5], 1)), mix(col, dark, 0.62), np.linspace(R * 0.024, R * 0.004, 29))
        line(f(q[2:36]), mix(col, CREAM, 0.30), np.linspace(R * 0.016, R * 0.003, 34))
    for i in range(26):
        t = i * 2.39996
        d = R * 0.17 * np.sqrt(i / 26)
        q = c + d * np.array([np.cos(t), np.sin(t)])
        u = np.linspace(0, 6.283, 14)
        fill(q + np.stack([np.cos(u), np.sin(u)], 1) * R * 0.030, heart if i % 3 else CREAM)


def spray(c, a, L, col):
    for i in range(9):
        t = i / 8
        p = c + rot([[t * L, 0.18 * L * t * t]], a)[0]
        u = np.linspace(0, 6.283, 18)
        fill(p + rot(np.stack([np.cos(u) * L * 0.050, np.sin(u) * L * 0.028], 1) + [0, (-1) ** i * L * 0.055], a + (-1) ** i * 0.8), col)
    t = np.linspace(0, 1, 20)
    line(c + rot(np.stack([t * L, 0.18 * L * t * t], 1), a), mix(col, DEEP, 0.3), L * 0.010)


if __name__ == '__main__':
    P = np.array([(i + 0.5 + r.uniform(-0.24, 0.24), j + 0.5 + r.uniform(-0.24, 0.24)) for i in range(4) for j in range(4)]) * S / 4
    o = r.permutation(16)
    for i in range(16):
        frond(P[i], r.uniform(0, 6.28), r.uniform(520, 720), [DEEP, MID][i % 2], 15, r.uniform(-0.4, 0.4))
    for k, i in enumerate(o[:9]):
        leaf(
            P[i] + r.uniform(-60, 60, 2),
            r.uniform(0, 6.28),
            r.uniform(430, 560),
            r.uniform(110, 150),
            [MID, OCHRE, WINE][k % 3],
            [DEEP, SAND, RED][k % 3],
            r.uniform(-0.3, 0.3),
            [0, 4, 0][k % 3],
        )
    for k, i in enumerate(o[4:14]):
        frond(
            P[i] + r.uniform(-90, 90, 2),
            r.uniform(0, 6.28),
            r.uniform(330, 440),
            [OCHRE, RED, SAND, OCHRE][k % 4],
            13,
            r.uniform(-0.5, 0.5),
        )
    for k, i in enumerate(o[9:16]):
        spray(P[i] + r.uniform(-120, 120, 2), r.uniform(0, 6.28), 260, [CREAM, SAND][k % 2])
    for k, (x, y, R, c, d, h) in enumerate(
        (
            (330, 420, 235, RED, WINE, OCHRE),
            (1330, 300, 205, OCHRE, WINE, RED),
            (880, 1050, 250, RED, WINE, SAND),
            (1780, 1010, 220, SAND, OCHRE, RED),
            (350, 1540, 215, OCHRE, WINE, RED),
            (1340, 1660, 240, RED, WINE, OCHRE),
        )
    ):
        leaf(np.array([x, y], float), k * 1.9 + 1, 400, 105, MID, SAND, 0.25)
        leaf(np.array([x, y], float), k * 1.9 + 3.4, 370, 95, DEEP, MID, -0.25)
        flower(np.array([x, y], float), k * 0.7, R, c, d, h)
    # printed on cotton: colour a little uneven, edges a little soft
    a = cv2.GaussianBlur(im, (0, 0), 1.6).astype(np.float32)
    n = cv2.resize(r.random((64, 64)).astype(np.float32), (S, S), interpolation=cv2.INTER_CUBIC)
    a *= (1 + (n - 0.5) * 0.10)[..., None]
    a = cv2.resize(a, (1024, 1024), interpolation=cv2.INTER_AREA)
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(HERE + '/out/hero_print.png')
    b = np.tile(a, (2, 2, 1))
    Image.fromarray(cv2.resize(b, (1100, 1100), interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8)).save(
        'shots/ref/print.jpg', quality=90
    )
