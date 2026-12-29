"""bake frames + tint-friendly textures -> build/animals.json"""

import sys, json, zlib, base64, subprocess, os

sys.path.insert(0, 'animals')
from anim import *
from PIL import Image
import cv2, io


def tex(k, D):
    im = np.asarray(Image.open(glob.glob(R + ANIM[k]['d'] + '/Textures/*color.tga')[0]).convert('RGB'))
    im = cv2.resize(im, (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    if k == 'dog':  # shepherd saddle -> short fawn coat of an Indian street dog; the head keeps its own markings
        L = im @ np.array([0.3, 0.59, 0.11], np.float32)
        lo = cv2.GaussianBlur(L, (0, 0), 22)
        de = np.clip(L / (lo + 0.03), 0.55, 1.7)
        t = np.clip((lo - 0.06) / 0.42, 0, 1)[..., None]
        base = np.array([0.50, 0.31, 0.16]) * (1 - t) + np.array([0.78, 0.60, 0.40]) * t
        coat = (base * de[..., None]).clip(0, 1)
        m = np.zeros((1024, 1024), np.float32)
        hb = (
            [D['ix'][b] for b in D['names'] if b in ('Head', 'Xtra Mouth', 'Xtra Eye L', 'Xtra Eye R', 'Ear L', 'Ear R')]
            if 0
            else [i for n, i in D['ix'].items() if n in ('Head', 'Xtra Mouth', 'Xtra Eye L', 'Xtra Eye R')]
        )
        for f in D['t']:
            if D['w'][D['src'][f]][:, hb].sum(1).mean() > 0.6:
                cv2.fillConvexPoly(m, np.round(np.stack([D['uv'][f, 0] * 1024, (1 - D['uv'][f, 1]) * 1024], 1)).astype(np.int32), 1.0)
        m = cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9))), (0, 0), 7)[..., None]
        im = im * m + coat * (1 - m)
    o = io.BytesIO()
    Image.fromarray((im.clip(0, 1) * 255).astype(np.uint8)).save(o, 'AVIF', quality=58, speed=4)
    Image.fromarray((im.clip(0, 1) * 255).astype(np.uint8)).resize((512, 512)).save(f'shots/tx_{k}.png')
    return base64.b64encode(o.getvalue()).decode()


H = {}
blob = b''
for k, A in ANIM.items():
    D = load(A['d'], k)
    F = []
    seg = {}
    for name, n in (('walk', 16), ('idle', 24), ('lie', 12)):
        seg[name] = [len(F), n]
        for i in range(n):
            r, rt = A[name](D, i / n)
            F.append(pose(D, r, rt)[0])
    F = np.array(F)
    sc = float(np.abs(F).max()) / 32700
    q = np.round(F / sc).astype(np.int32)
    d = np.diff(q, axis=0, prepend=np.zeros_like(q[:1]))
    d[0] = np.diff(q[0], axis=0, prepend=0)
    d = ((d + 32768) & 65535) - 32768
    z = ((d << 1) ^ (d >> 31)).astype(np.uint16)
    b = (z & 255).astype(np.uint8).transpose(2, 0, 1).tobytes() + (z >> 8).astype(np.uint8).transpose(2, 0, 1).tobytes()
    uv = np.round(D['uv'].clip(0, 1) * 65535).astype(np.uint16)
    H[k] = dict(o=len(blob), nv=F.shape[1], nf=len(F), s=sc, seg=seg, n=len(D['src']), nt=len(D['t']), tex=tex(k, D))
    blob += b + D['src'].astype(np.uint16).tobytes() + uv.tobytes() + D['t'].astype(np.uint16).tobytes()
    if len(blob) % 2:
        blob += b'\0'
    print(k, F.shape, 'tex', len(H[k]['tex']) // 1024, 'KB')
z = zlib.compressobj(9, zlib.DEFLATED, -15)
c = z.compress(blob) + z.flush()
H['bin'] = base64.b64encode(c).decode()
js = json.dumps(H, separators=(',', ':'))
open('build/animals.json', 'w').write(js)
print('packed', len(c) // 1024, 'KB json', len(js) // 1024, 'KB')
