"""The cab of the game as a thing in a drawing: where it stands, how far the driver's door is open, its light"""

from pr_build import *
from pr_s_cab import taxi, YEL


def put_cab(S, at=(0, 0, 0), yaw=0.0, door=0.0, steer=0.0):
    """-> numbers of its parts in the scene. Yellow places carry 9 in the first number of their hatching direction"""
    O, s = taxi(door)
    W = rot(yaw, at)
    ids = []

    def one(P, n, c, part, ix, M=None):
        M = W if M is None else W @ M
        P = tf(M, P).astype(np.float32)
        n = n @ M[:3, :3].T.astype(np.float32)
        t = c[ix].mean(1)
        S.thing()
        S.org.add(S.cur)
        ids.append(S.cur)
        yel = (t[:, 0] > 0.35) & (t[:, 1] > 0.20) & (t[:, 2] < 0.25 * t[:, 0] + 0.05)
        S.add(P[ix], n[ix], tone=np.clip(lum(t), 0, 1), obj=S.cur, reg=300000 + part[ix[:, 0]] * 4 + yel)
        S.A[-1][1][:, 3:6] = 0
        S.A[-1][1][:, 3] = np.where(yel, 9.0, 0)

    P, n, c, part, srf, ix = O['body']
    one(P, n, c, part, ix)
    w = O['wheelG']
    for x, z, st in ((s['tr'], s['wb'][0], steer), (-s['tr'], s['wb'][0], steer), (s['tr'], s['wb'][1], 0), (-s['tr'], s['wb'][1], 0)):
        one(w[0], w[1], w[2], w[3], w[5], rot(st, (x, s['wr'], z)))
    P, n, c, part, srf, ix = O['glass']
    return ids, tf(W, P)[ix], s, W


def cab_light(B, ids, k, a, W, bulb=0.0, key=(-0.35, 0.85, 0.55), amb=0.12, ks=0.75):
    """light on enamel: dark paint, chrome, a gleam, and the little lamp under the roof"""
    al = np.clip(B['alb'], 0, 1) ** 0.5
    N = B['N']
    yel = B['hd'][:, 0] > 5
    h = nrm(nrm(np.array(key, float)) + B['view'])
    sp = np.maximum((N * h).sum(-1), 0) ** 40
    L = (amb * a + ks * k) * (0.35 + 0.75 * al) + 0.9 * sp * (al < 0.5) + 0.30 * np.clip(N[:, 1], 0, 1) ** 3 * (al < 0.3)
    if bulb:
        b = tf(W, [0.0, 1.27, 0.05])
        v = b - B['pos']
        r = np.linalg.norm(v, axis=-1)
        q = np.maximum((N * v).sum(-1) / r, 0) / (1 + (r / 0.7) ** 2)
        q = q * shadowP(B, b, bias=0.05) * bulb
        L = L + 1.5 * q * (0.5 + 0.6 * al)
    return np.where(yel, np.maximum(L, 0.62 + 0.35 * k), L), yel


def cab_lines(B, ink, ids, lw, w0=2.4, w1=1.2, zref=None, seed=1):
    m = B['full'](np.isin(B['obj'], ids).astype(np.float32), 0.0).reshape(B['H'], B['W']) > 0.5
    contours(
        B,
        ink,
        lw,
        w0=w0,
        w1=w1,
        det=0.9,
        seed=seed,
        o=dict(th=0.008, only=m, step=0.004, crease=0.16, min2=6, brk2=0.0, **({} if zref is None else dict(zref=zref))),
    )
    return m
