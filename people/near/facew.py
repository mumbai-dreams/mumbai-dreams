"""How much every point of a face follows each of its 28 joints. The library's own weights are too weak for acting (a lower lid follows with a quarter), so only its jaw and the parting of the lips are kept;
lids, cheeks, folds, corners, lips and brows get soft regions of their own. weights(P, W, names, fu, fl) -> (n, 28) in the order of FB"""

import numpy as np

FB = 'MJaw MBottomLip MTongue LMouthBottom RMouthBottom LMasseter RMasseter MUpperLip LCaninus RCaninus LEyeBlinkBottom REyeBlinkBottom LUpperlip RUpperlip LMouthCorner RMouthCorner LCheek RCheek LEyeBlinkTop REyeBlinkTop LInnerEyebrow RInnerEyebrow MMiddleEyebrow LOuterEyebrow ROuterEyebrow MNose LEye REye'.split()
I = {n: i for i, n in enumerate(FB)}
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def blob(P, c, r, up=1.0):
    """1 in the middle, 0 at the rim; up = how much further it reaches upwards"""
    d = (P - np.array(c)) / np.array(r)
    d[:, 1] = np.where(d[:, 1] > 0, d[:, 1] / up, d[:, 1])
    q = np.sqrt((d * d).sum(1))
    return 1 - sm(0.18, 1.0, q)


def weights(P, W, names, fu, fl, C=(0.032, 1.6861, 0.0941), R=0.018):
    """C, R = eyeball. The soft regions are given for the men's head; a woman's is laid over it by eyes and mouth"""
    P0 = P
    f_ = R < 0.017
    if f_:
        P = np.c_[P[:, 0] / 0.9375, 1.587 + 0.0275 + (P[:, 1] - 1.522 - 0.0299) * 1.179, P[:, 2] + 0.065]
    n = len(P)
    F = np.zeros((n, 28))
    g = lambda *b: sum(W[:, names.index(k)] for k in b if k in names)
    ax = np.abs(P[:, 0])
    L = P[:, 0] >= 0
    Q = np.c_[ax, P[:, 1:]]
    low = g('MJaw', 'MBottomLip', 'LMouthBottom', 'RMouthBottom', 'MTongue')
    upp = g('MUpperLip', 'LUpperlip', 'RUpperlip', 'LCaninus', 'RCaninus') + 0.02
    lam = low / (low + upp)
    head = sm(1.545, 1.565, P[:, 1])
    mid = 1 - sm(0.0, 0.0065, ax)  # lam: 1 = moves with the jaw's lip

    def two(name, w):
        F[:, I['L' + name]] += np.where(L, w, 0)
        F[:, I['R' + name]] += np.where(L, 0, w)

    # lids: angle about the middle of the eyeball, counted from the edge of the lid
    e = (np.c_[np.abs(P0[:, 0]), P0[:, 1:]] - np.array(C)) * (0.018 / R)
    r = np.linalg.norm(e, axis=1)
    X = np.clip(e[:, 0] * 1000, -13, 13)
    pw = np.stack([X**k for k in range(4)], 1)
    ang = np.degrees(np.arctan2(e[:, 1], np.maximum(e[:, 2], 1e-4)))
    edge = lambda f: np.degrees(np.arcsin(np.clip((pw @ np.asarray(f)) / 18.3, -1, 1)))
    au, al = edge(fu), edge(fl)
    shell_ = sm(0.0155, 0.0172, r) * (1 - sm(0.0212, 0.0262, r)) * sm(0.0, 0.006, e[:, 2])
    wide = 1 - sm(0.0118, 0.0168, np.abs(e[:, 0] - 0.0008))
    mid_ = (au + al) / 2
    two('EyeBlinkTop', shell_ * wide * sm(mid_ - 1.5, mid_ + 1.5, ang) * (1 - sm(au + 13, au + 44, ang)))
    two(
        'EyeBlinkBottom',
        shell_ * (1 - sm(0.0118, 0.0175, np.abs(e[:, 0] - 0.0010))) * (1 - sm(mid_ - 1.5, mid_ + 1.5, ang)) * sm(al - 46, al - 9, ang),
    )
    lid = F.sum(1)
    rest = 1 - np.clip(lid, 0, 1)
    two('Cheek', 0.92 * blob(Q, (0.0425, 1.6560, 0.1105), (0.0250, 0.0215, 0.040)) * rest)
    two('Caninus', 0.80 * blob(Q, (0.0275, 1.6350, 0.1225), (0.0165, 0.0185, 0.030)) * (1 - lam) * rest)
    two('MouthCorner', 0.96 * blob(Q, (0.0277, 1.6115, 0.1195), (0.0185, 0.0165, 0.030)))
    two('Masseter', 0.8 * blob(Q, (0.0580, 1.6210, 0.0880), (0.0210, 0.0250, 0.035)))
    two('Upperlip', 0.95 * blob(Q, (0.0145, 1.6200, 0.1295), (0.0140, 0.0125, 0.026)) * (1 - lam) * (1 - mid))
    F[:, I['MUpperLip']] = 0.95 * blob(P, (0, 1.6205, 0.1325), (0.0125, 0.0125, 0.026)) * (1 - lam)
    two('MouthBottom', 0.92 * blob(Q, (0.0145, 1.6060, 0.1275), (0.0140, 0.0130, 0.028)) * lam)
    F[:, I['MBottomLip']] = 0.92 * blob(P, (0, 1.6050, 0.1300), (0.0125, 0.0135, 0.028)) * lam
    two('InnerEyebrow', 0.95 * blob(Q, (0.0205, 1.7035, 0.1215), (0.0170, 0.0120, 0.030), 2.2) * rest)
    two('OuterEyebrow', 0.95 * blob(Q, (0.0465, 1.7010, 0.1080), (0.0190, 0.0130, 0.035), 2.0) * rest)
    F[:, I['MMiddleEyebrow']] = 0.85 * blob(P, (0, 1.7000, 0.1265), (0.0135, 0.0150, 0.030), 1.6)
    F[:, I['MNose']] = 0.80 * blob(P, (0, 1.6500, 0.1330), (0.0230, 0.0190, 0.035)) * (1 - lam)
    F *= head[:, None]
    t = g('MTongue')
    F[t > 0.3] = 0
    F[:, I['MTongue']] = t
    lipl = F[:, I['MBottomLip']] + F[:, I['LMouthBottom']] + F[:, I['RMouthBottom']] + F[:, I['MTongue']]
    oth = F.sum(1) - lipl
    k = np.minimum(1, 0.98 / np.maximum(F.sum(1), 1e-6))
    F *= k[:, None]
    lipl *= k
    oth *= k
    J = np.clip(np.minimum(low, 1.0) - lipl, 0, None)
    J = np.minimum(J, np.clip(1 - oth - lipl, 0, None))
    F[:, I['MJaw']] = J
    return F


if __name__ == '__main__':
    import os, sys

    H = np.load(os.path.dirname(os.path.abspath(__file__)) + '/out/head.npz')
    P = H['P']
    F = weights(P, H['W'], [str(q) for q in H['names']], H['fu'], H['fl'])
    print('largest sum %.2f, joints on one point up to %d' % (F.sum(1).max(), (F > 0.02).sum(1).max()))
    C = np.array([0.032, 1.6861, 0.0941])
    for x in (-0.008, -0.004, 0, 0.004, 0.008):
        X = x * 1000
        o = []
        for f in (H['fu'], H['fl']):
            y = (f * [1, X, X * X, X**3]).sum() / 1000
            c = C + [x, y, np.sqrt(0.0185**2 - x * x - y * y)]
            k = np.linalg.norm(P - c, axis=1) < 0.0022
            o.append(
                (round(float(F[k][:, I['LEyeBlinkTop']].mean()), 2), round(float(F[k][:, I['LEyeBlinkBottom']].mean()), 2), int(k.sum()))
            )
        print('x %+.0f mm: at the upper edge (top, bottom, points)' % X, o[0], ' at the lower edge', o[1])
