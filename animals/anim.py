from gait import *


def lie_cow(D, u):
    w = 2 * math.pi * u
    dy = -0.52
    rot = {}
    for s, q in (('L', 1), ('R', -1)):
        f = yz(D['head'][D['ix'][s + ' UpperArm']])
        leg(D, rot, *[f'{s} {b}' for b in FR], np.array([0.10 - dy, f[1] - 0.06]), 2.62, q * 0.10)
        rot[s + ' Finger0'] = (-0.7, 0, 0)
        h = yz(D['head'][D['ix'][s + ' Thigh']])
        leg(D, rot, *[f'{s} {b}' for b in HI], np.array([0.09 - dy, h[1] + 0.46]), -1.42, q * 0.42)
        rot[s + ' Toe0'] = (-0.15, 0, 0)
    rot['Neck'] = (-0.16 + 0.02 * math.sin(w), 0.16 + 0.10 * math.sin(w), 0)
    rot['Neck2'] = (-0.05, 0.10 * math.sin(w + 0.4), 0)
    rot['Head'] = (0.16 + 0.04 * math.sin(2 * w), 0.12 * math.sin(w + 0.8), 0)
    rot['Ear L'] = (0, 0.3 * max(0, math.sin(3 * w)) ** 3, -0.15)
    rot['Ear R'] = (0, -0.3 * max(0, math.sin(3 * w + 1.7)) ** 3, 0.15)
    rot['Xtra Mouth'] = (0.05 * (1 + math.sin(6 * w)), 0, 0.06 * math.sin(6 * w))
    rot['Tail'] = (-0.35, 0, 0.5)
    rot['Tail1'] = (-0.55, 0, 0.35 + 0.12 * math.sin(w))
    rot['Tail2'] = (-0.6, 0, 0.15 * math.sin(w - 0.6))
    rot['Pelvis'] = (0, 0, 0.10)
    return rot, (0, dy, 0)


def lie_dog(D, u, sleep=True, dy=-0.262):
    w = 2 * math.pi * u
    b = 0.004 * math.sin(2 * w)
    rot = {}
    for s, q in (('L', 1), ('R', -1)):
        f = yz(D['head'][D['ix'][s + ' UpperArm']])
        leg(D, rot, *[f'{s} {x}' for x in FR], np.array([0.055 - dy, f[1] + 0.27]), -1.45, q * 0.08)
        rot[s + ' Finger0'] = (0.1, 0, 0)
        h = yz(D['head'][D['ix'][s + ' Thigh']])
        leg(D, rot, *[f'{s} {x}' for x in HI], np.array([0.055 - dy, h[1] + 0.20]), -1.50, q * 0.40)
        rot[s + ' Toe0'] = (-0.05, 0, 0)
    if sleep:
        rot['Neck'] = (0.34, 0.10, 0)
        rot['Neck1'] = (0.30, 0.08, 0)
        rot['Neck2'] = (0.22, 0, 0)
        rot['Head'] = (-0.40 + 0.01 * math.sin(2 * w), 0.06, 0.08)
    else:
        rot['Neck'] = (-0.05, 0.2 * math.sin(w), 0)
        rot['Head'] = (0.02 + 0.05 * math.sin(2 * w), 0.25 * math.sin(w + 0.5), 0)
        rot['Xtra Mouth'] = (0.16 + 0.05 * math.sin(12 * w), 0, 0)
    rot['Spine1'] = (-0.02 + b * 4, 0, 0)
    rot['Tail'] = (-0.55, 0, 0.55)
    rot['Tail1'] = (-0.25, 0, 0.35 + 0.1 * math.sin(w))
    rot['Tail2'] = (-0.1, 0, 0.3)
    return rot, (0, dy + b, 0)


ANIM = {
    'cow': dict(
        d='Cow_Brown_01',
        sc=1,
        walk=lambda D, u: walk(D, u, 0.62, 0.11, 0.66, bob=0.012, head=0.05, tail=0.12),
        idle=lambda D, u: idle(D, u, 'cow'),
        lie=lie_cow,
    ),
    'dog': dict(
        d='Dog_GermanShepard_01',
        sc=0.62,
        walk=lambda D, u: walk(D, u, 0.44, 0.085, 0.52, True, bob=0.012, head=0.03, tail=0.22),
        idle=lambda D, u: idle(D, u, 'dog'),
        lie=lambda D, u: lie_dog(D, u),
    ),
    'goat': dict(
        d='Goat_Brown_01',
        sc=0.62,
        walk=lambda D, u: walk(D, u, 0.40, 0.07, 0.62, bob=0.008, head=0.05, tail=0.3),
        idle=lambda D, u: idle(D, u, 'goat'),
        lie=lambda D, u: lie_dog(D, u, False, -0.30),
    ),
}
