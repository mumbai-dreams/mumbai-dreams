"""The light of the game for the small renderer: sun, sky and finish of 05c_daycycle.js and 05_engine.js at a few hours, as numbers and one little picture of the sky in six degrees of blur"""

import numpy as np

C = lambda *a: np.array(a, float)
LOOK = {  # the same figures as TOD / DAY.K
    'noon': dict(
        el=62,
        az=172,
        sun=C(1, 0.95, 0.87),
        I=5.0,
        zen=C(0.105, 0.215, 0.47),
        mid=C(0.25, 0.385, 0.62),
        horS=C(0.70, 0.74, 0.78),
        horO=C(0.57, 0.64, 0.73),
        fogA=C(0.50, 0.565, 0.645),
        fogB=C(0.66, 0.69, 0.72),
        fill=C(0.10, 0.10, 0.10),
        exp=0.80,
        soft=1.0,
        tone=0.10,
        env=1.0,
        grey=0.64,
    ),
    'golden': dict(
        el=7,
        az=246,
        sun=C(1, 0.58, 0.28),
        I=3.9,
        zen=C(0.045, 0.105, 0.24),
        mid=C(0.20, 0.25, 0.40),
        horS=C(1.45, 0.60, 0.20),
        horO=C(0.36, 0.27, 0.37),
        fogA=C(0.20, 0.19, 0.27),
        fogB=C(1.02, 0.46, 0.19),
        fill=C(0.27, 0.225, 0.20),
        exp=1.0,
        soft=0.25,
        tone=1.0,
        env=1.15,
        grey=0.42,
    ),
    'morning': dict(
        el=23,
        az=101,
        sun=C(1, 0.82, 0.60),
        I=4.4,
        zen=C(0.115, 0.195, 0.37),
        mid=C(0.26, 0.345, 0.49),
        horS=C(1.30, 1.04, 0.76),
        horO=C(0.47, 0.49, 0.54),
        fogA=C(0.43, 0.455, 0.50),
        fogB=C(1.02, 0.86, 0.66),
        fill=C(0.15, 0.14, 0.13),
        exp=1.0,
        soft=0.9,
        tone=0.25,
        env=1.0,
        grey=0.6,
    ),
    'night': dict(
        el=24,
        az=205,
        sun=C(1.0, 0.62, 0.30),
        I=2.6,
        zen=C(0.0035, 0.007, 0.018),
        mid=C(0.010, 0.015, 0.034),
        horS=C(0.055, 0.042, 0.046),
        horO=C(0.045, 0.036, 0.042),
        fogA=C(0.026, 0.024, 0.032),
        fogB=C(0.036, 0.031, 0.036),
        fill=C(0.06, 0.05, 0.046),
        exp=1.55,
        soft=0.0,
        tone=1.0,
        env=1.6,
        grey=0.4,
        lamp=1,
    ),
}


def sky(d, p, S):
    ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))[..., None]
    h = np.maximum(d[..., 1], 0)
    xz = d[..., [0, 2]] / (np.linalg.norm(d[..., [0, 2]], axis=-1, keepdims=True) + 1e-9)
    sz = S[[0, 2]] / np.linalg.norm(S[[0, 2]])
    c = xz @ sz
    s2 = np.clip(0.5 + 0.5 * c, 0, 1)[..., None] ** 2.2
    hor = p['horO'] * (1 - s2) + p['horS'] * s2
    k = np.clip(h / (0.20 + 0.16 * s2[..., 0]), 0, 1)
    k = (k * k * (3 - 2 * k))[..., None]
    o = hor * (1 - k) + p['mid'] * k
    k = ss(0.12, 0.95, h)
    o = o * (1 - k) + p['zen'] * k
    m = np.maximum(d @ S, 0)[..., None]
    o = o + (0 if p.get('lamp') else 1) * p['sun'] * (m**26 * 0.30 + m**6 * 0.12)
    s = np.maximum(c, 0)[..., None]
    hz = p['fogA'] + (p['fogB'] - p['fogA']) * np.clip(s**3 * 0.62 + s**18 * 0.38, 0, 1)
    g = 1 - ss(-0.35, 0, d[..., 1])
    lo = hz * (1 - g) + hz * 0.28 * g
    o = np.where(d[..., 1:2] > 0, o, lo)
    b = np.exp(-np.abs(d[..., 1:2]) * 16)
    o = o * (1 - b * 0.78) + hz * b * 0.78
    # a street: houses up to 25 degrees on two sides, sunlit ground
    a = np.arctan2(d[..., 0], d[..., 2])
    wall = (np.abs(np.sin(a - 0.4)) > 0.55) & (d[..., 1] < 0.42) & (d[..., 1] > -0.02)
    o = np.where(wall[..., None], o * 0.35 + p['I'] * 0.035 * p['sun'] * np.maximum(S[1], 0.1) + p['fogA'] * 0.20, o)
    gl = (o @ C(0.30, 0.59, 0.11))[..., None] * C(1.05, 1, 0.94)
    return o * (1 - p['grey']) + gl * p['grey']


def make(name, turn=0.0, over=None):
    p = dict(LOOK[name], **(over or {}))
    az, el = np.radians(p['az'] + turn), np.radians(p['el'])
    S = C(np.sin(az) * np.cos(el), np.sin(el), -np.cos(az) * np.cos(el))
    W, H = 64, 32

    def dirs(w, h):
        v, u = np.mgrid[0:h, 0:w]
        t = (v + 0.5) / h * np.pi
        f = (u + 0.5) / w * 2 * np.pi
        return np.stack([np.sin(t) * np.sin(f), np.cos(t), np.sin(t) * np.cos(f)], -1), np.sin(t)

    D, w = dirs(W, H)
    E = sky(D, p, S) * p['env']
    d = D.reshape(-1, 3)
    e = E.reshape(-1, 3) * w.reshape(-1, 1)
    wi = w.reshape(-1)
    L = []
    c = d @ d.T
    for r in (0.12, 0.28, 0.45, 0.65, 0.9):
        a = r * r
        nh = np.sqrt(np.clip(0.5 + 0.5 * c, 0, 1))
        D_ = a * a / (nh * nh * (a * a - 1) + 1) ** 2 * np.maximum(c, 0)
        L.append((D_ @ e) / (D_ @ wi)[:, None])
    k = np.maximum(c, 0)
    L.append((k @ e) / (k @ wi)[:, None])
    T = np.concatenate([x.reshape(H, W, 3) for x in L]).astype(np.float32)
    bn = p['sun'] * p['I'] * 0.22 * (np.sin(el) * 0.7 + np.cos(el) * 0.35) * np.clip((p['el'] - 3) / 15, 0, 1)
    return dict(p, S=S, sunc=p['sun'] * p['I'], tex=np.concatenate([T, T[..., :1]], -1), bounce=bn if not p.get('lamp') else bn * 0)


GLSL = '''
uniform sampler2D uEnv; uniform vec3 uSunV,uSunC,uFill,uBounce;
vec2 envUV(vec3 d,float l){ float u=atan(d.x,d.z)*.1591549; float v=acos(clamp(d.y,-1.,1.))*.3183099; return vec2(u,(clamp(v,.02,.98)+l)/6.); }
vec3 envR(vec3 d,float r){ float R[5]=float[5](.12,.28,.45,.65,.9); int i=r<.28?0:r<.45?1:r<.65?2:3; float k=clamp((r-R[i])/(R[i+1]-R[i]),0.,1.); return mix(textureLod(uEnv,envUV(d,float(i)),0.).rgb,textureLod(uEnv,envUV(d,float(i+1)),0.).rgb,k); }
vec3 envI(vec3 d){ return textureLod(uEnv,envUV(d,5.),0.).rgb*3.14159; }
'''


def finish(a, E, exp=None):
    """tone mapping and taste of the final pass"""
    x = np.nan_to_num(np.maximum(a[..., :3].astype(np.float64), 0), posinf=1e4)
    W = C(0.2126, 0.7152, 0.0722)
    l = (x @ W)[..., None]
    x = l + (x - l) * 1.10
    l = l[..., 0]
    k = np.clip((l - 0.02) / 0.73, 0, 1)
    k = (k * k * (3 - 2 * k))[..., None]
    g = x * (C(0.90, 0.99, 1.13) * (1 - k) + C(1.06, 1, 0.93) * k)
    x = np.maximum(x + (g - x) * E['tone'], 0)
    ex = exp or E['exp']
    q = x * ex / 0.6
    A = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
    B = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
    v = q @ A.T
    v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081)
    ac = np.clip(v @ B.T, 0, 1)
    y = x * ex * 1.04
    pk = y.max(-1, keepdims=True)
    t = np.clip((pk - 0.7) / 2.5, 0, 1)
    t = 0.55 * t * t * (3 - 2 * t)
    y = y + ((y @ W)[..., None] - y) * t
    m, a_, l0 = 0.20, 1.02, 0.30
    S0, S1 = m + l0, m + a_ * l0
    c = a_ / (1 - S1)
    T = m * (y / m) ** 1.17
    Ln = m + a_ * (y - m)
    Sh = 1 - (1 - S1) * np.exp(-c * (y - S0))
    w0 = np.clip(y / m, 0, 1)
    w0 = 1 - w0 * w0 * (3 - 2 * w0)
    w2 = (y >= S0) * 1.0
    dl = T * w0 + Ln * (1 - w0 - w2) + Sh * w2
    o = np.clip(ac + (dl - ac) * E['soft'], 0, 1)
    return np.where(o <= 0.0031308, o * 12.92, 1.055 * np.maximum(o, 1e-9) ** (1 / 2.4) - 0.055)
