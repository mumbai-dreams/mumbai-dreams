"""Cuts the man for the poster out of two pictures of him, one before a black and one before a white wall: vik_cut.py black.png white.png out.png
What the wall adds between the two pictures shows how much of it is seen in every point; his own colour is what is left before the black wall.
"""

import sys
import numpy as np
from PIL import Image, ImageFilter

B = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255
W = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32) / 255
H, V = B.shape[:2]
d = (W - B).mean(2)
# the bare wall: brightest difference of every neighbourhood, smoothed over the man (the edge of the picture is darker)
yy, xx = np.mgrid[0:H, 0:V].astype(np.float32)
u, v = xx / V - 0.5, yy / H - 0.5
free = d > np.percentile(d, 90) * 0.86
M = np.stack([np.ones_like(u), u, v, u * u, v * v, u * v, u**4, v**4], -1)
c, *_ = np.linalg.lstsq(M[free], d[free], rcond=None)
bg = np.clip(M @ c, 0.05, 2)
a = np.clip(1 - d / bg, 0, 1)
a = np.clip((a - 0.16) / 0.82, 0, 1)
a[a > 0.985] = 1
# single stray points out, holes inside shut
A = Image.fromarray((a * 255).astype(np.uint8))
hard = A.point(lambda q: 255 if q > 128 else 0).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
near = np.asarray(hard.filter(ImageFilter.MaxFilter(9))).astype(np.float32) / 255
core = np.asarray(hard.filter(ImageFilter.MinFilter(13))).astype(np.float32) / 255
a = np.maximum(a * near, core)
col = np.clip(B / np.maximum(a, 0.08)[..., None], 0, 1)
bgb = np.median(B[free], axis=0)
col = np.clip((B - bgb * (1 - a[..., None])) / np.maximum(a, 0.08)[..., None], 0, 1)
o = np.dstack([col, a])
im = Image.fromarray((o * 255 + 0.5).astype(np.uint8), 'RGBA')
bb = im.split()[3].point(lambda q: 255 if q > 40 else 0).getbbox()
im = im.crop(bb)
im.save(sys.argv[3])
print('cut', im.size, 'of', (V, H), 'wall in the middle %.2f' % bg[H // 2, V // 2])
