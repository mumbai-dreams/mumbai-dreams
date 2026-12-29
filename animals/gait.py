from rig import *

yz = lambda v: np.array([v[1], v[2]])


def ang(v):
    return math.atan2(v[1], v[0])


def ik(D, b1, b2, b3, tgt, off=0):
    h, k, e = [yz(D['head'][D['ix'][b]]) for b in (b1, b2, b3)]
    v1, v2, r = k - h, e - k, e - h
    l1, l2 = np.linalg.norm(v1), np.linalg.norm(v2)
    d = tgt - h
    q = np.clip(np.linalg.norm(d), abs(l1 - l2) + 0.01, (l1 + l2) * 0.998)
    A = math.acos(np.clip((l1 * l1 + q * q - l2 * l2) / (2 * l1 * q), -1, 1))
    wr = lambda a: (a + math.pi) % (2 * math.pi) - math.pi
    s = 1 if wr(ang(v1) - ang(r)) > 0 else -1
    th1 = ang(d) + s * A
    a1 = wr(th1 - ang(v1))
    kn = h + l1 * np.array([math.cos(th1), math.sin(th1)])
    e2 = h + d / np.linalg.norm(d) * q
    a12 = wr(ang(e2 - kn) - ang(v2))
    return a1, wr(a12 - a1), a12


def leg(D, rot, b1, b2, b3, b4, toe, meta, splay=0):
    """toe: where the pastern joint goes; meta: pitch of the cannon bone in the world"""
    e, t = yz(D['head'][D['ix'][b3]]), yz(D['head'][D['ix'][b4]])
    v = t - e
    c, s = math.cos(meta), math.sin(meta)
    w = np.array([v[0] * c - v[1] * s, v[0] * s + v[1] * c])
    a1, a2, a12 = ik(D, b1, b2, b3, toe - w)
    rot[b1] = (a1, 0, splay)
    rot[b2] = (a2, 0, 0)
    rot[b3] = (meta - a12, 0, 0)
    rot[b4] = (-meta, 0, 0)


FR = ('UpperArm', 'Forearm', 'Hand', 'Finger0')
HI = ('Thigh', 'Calf', 'Foot', 'Toe0')


def rest_toe(D, side, ch):
    return yz(D['head'][D['ix'][f'{side} {ch[3]}']])


def walk(D, u, stride, lift, duty=0.62, trot=False, bob=0.01, head=0.05, tail=0.15):
    rot = {}
    ph = {'L': (0, 0.25), 'R': (0.5, 0.75)} if not trot else {'L': (0, 0.5), 'R': (0.5, 0)}
    for s in 'LR':
        for ch, o in ((HI, ph[s][0]), (FR, ph[s][1])):
            f = (u + o) % 1
            r = rest_toe(D, s, ch)
            if f < duty:
                x = 0.5 - f / duty
                y = 0
                m = (-0.16 + 0.40 * (f / duty)) if ch is HI else (0.10 - 0.02 * f / duty) * 0 + 0.18 * (f / duty - 0.4)
            else:
                k = (f - duty) / (1 - duty)
                e = k * k * (3 - 2 * k)
                x = -0.5 + e
                y = math.sin(k * math.pi) ** 0.9
                m = (0.24 + 0.55 * math.sin(k * math.pi) - 0.40 * k) if ch is HI else (1.05 * math.sin(k * math.pi * 0.92) + 0.06)
            leg(D, rot, *[f'{s} {b}' for b in ch], r + np.array([y * lift, x * stride]), m)
    c = math.cos(4 * math.pi * u)
    rot['Neck'] = (head * c, 0, 0)
    rot['Head'] = (-head * 0.6 * c, 0, 0)
    rot['Tail'] = (0.10, 0, tail * math.sin(2 * math.pi * u))
    rot['Tail1'] = (0, 0, tail * math.sin(2 * math.pi * u - 0.8))
    rot['Spine1'] = (0, 0.035 * math.sin(2 * math.pi * u), 0)
    return rot, (0, bob * c, 0)


def idle(D, u, kind):
    w = 2 * math.pi * u
    rot = {
        'Neck': (0.05 * math.sin(w) + 0.03, 0.10 * math.sin(w + 0.6), 0),
        'Neck2': (0.05 * math.sin(w + 0.9), 0.12 * math.sin(w + 0.3), 0),
        'Head': (0.07 * math.sin(2 * w + 1), 0.10 * math.sin(w), 0),
        'Ear L': (0, 0.35 * max(0, math.sin(3 * w)) ** 3, -0.12),
        'Ear R': (0, -0.35 * max(0, math.sin(3 * w + 2)) ** 3, 0.12),
    }
    for i, b in enumerate(('Tail', 'Tail1', 'Tail2', 'Tail3', 'Tail4')):
        rot[b] = (0, 0, (0.30 if kind == 'cow' else 0.22) * math.sin((2 if kind == 'cow' else 3) * w - i * 0.7) * (0.5 + 0.5 * math.sin(w)))
    rot['Xtra Mouth'] = (0.05 * (1 + math.sin(6 * w)) * (kind != 'dog'), 0, 0.05 * math.sin(6 * w) * (kind != 'dog'))
    r = (0, 0.003 * math.sin(2 * w), 0)
    for s in 'LR':
        for ch in (HI, FR):
            leg(D, rot, *[f'{s} {b}' for b in ch], rest_toe(D, s, ch) - np.array([r[1], 0]), 0)
    return rot, r
