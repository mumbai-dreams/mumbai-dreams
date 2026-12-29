"""is PROLOGUE.view() right? The train of the last drawing as a plain shaded picture, seen by an ordinary camera that knows nothing but those numbers: python3 build/pr_match.py view.json out.png"""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, pr_s_train as T, pr_hero
from pr_build import *


class Stop(Exception):
    pass


got = {}


def first(S, cam, **k):
    got['S'] = S
    return dict(ink=[], B=None)


def second(self, *a, **k):
    got['he'] = self
    raise Stop


T.paint = first
pr_hero.Hero.paint = second
T.Hero.paint = second
try:
    T.make(K=0.8)
except Stop:
    pass
v = json.load(open(sys.argv[1]))
e = np.array(v['eye'])
cam = Cam(e, e + np.array(v['dir']) * 10, v['fov'], K=0.8)
H, W = cam.H, cam.W
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
u = yy / H
im = np.stack([0.030 + 0.05 * u, 0.042 + 0.06 * u, 0.085 + 0.08 * u], -1).astype(np.float32)
im = np.where((yy > H * 0.47)[..., None], np.stack([0.05 + 0.03 * u, 0.05 + 0.03 * u, 0.055 + 0.03 * u], -1), im)
Zb = np.full((H, W), 1e9, np.float32)
key = nrm(np.array([0.55, 0.55, 0.75]))
for nm, S in (('coach', got['S']), ('he', got['he'].S)):
    B = S.draw(cam, near=0.25)
    full = B['full']
    k = np.maximum((B['N'] * key).sum(-1), 0)[:, None]
    p, c, al = B['pos'], B['cls'], np.clip(B['alb'], 0, 1)[:, None]
    if nm == 'coach':
        ins = p[:, 2] < -0.03
        col = np.where(
            ins[:, None],
            np.array([1.0, 0.94, 0.80]) * (0.25 + 0.72 * al),
            np.array([0.25, 0.10, 0.13]) * (0.30 + 0.9 * al) * (0.5 + 0.8 * k),
        )
        col = np.where((c > 0)[:, None], np.array([0.30, 0.27, 0.26]) * (0.3 + al) * (0.35 + 0.8 * k), col)
    else:
        base = np.full((len(p), 3), 0.30)
        base[c == 5] = (0.50, 0.31, 0.20)
        base[c == 1] = (0.03, 0.026, 0.026)
        base[c == 4] = (0.11, 0.16, 0.30)
        base[(c == 3) & (B['obj'] == got['he'].n0)] = (0.82, 0.79, 0.70)
        sh = B['obj'] == got['he'].n1 + 40
        base[sh] = (0.06, 0.34, 0.33)
        base[B['obj'] == got['he'].ho] = (0.03, 0.026, 0.026)
        col = base * (0.28 + 0.95 * k)
    f = full(col.astype(np.float32), 0.0).reshape(H, W, 3)
    near = B['Z'] < Zb
    im = np.where(near[..., None], f, im)
    Zb = np.minimum(Zb, B['Z'])
cv2.imwrite(sys.argv[2], (np.clip(im, 0, 1) ** (1 / 1.35) * 255).astype(np.uint8)[..., ::-1])
say('done', im.shape)
