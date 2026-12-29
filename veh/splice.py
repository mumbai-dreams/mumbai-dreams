"""splice.py veh.json name...: put freshly modelled pieces (from the cache of pack_veh.py) into an existing file, without Blender and without touching the others"""

import sys, json, zlib, base64, pickle, os, numpy as np

src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pack_veh.py')).read()
a = src.index('def walk(')
b = src.index("if __name__=='__main__':")
MATS = []
MI = {}
exec(src[a:b])
F = sys.argv[1]
H = json.load(open(F))
old = zlib.decompress(base64.b64decode(H['bin']), -15)
MATS += [tuple(m) for m in H['mats']]
MI.update({tuple(np.round(np.array(m, np.float32), 4).tolist()): i for i, m in enumerate(MATS)})
blob = []
at = 0
CD = '/tmp/v/cache/'
size = lambda e: e['ni'] // 3 + 3 * e['nx'] + 16 * e['nv']


def put(m, B):
    global at
    m['o'] = at
    blob.append(B)
    at += len(B)
    return m


def enc(R, step, glass):
    m, B = pack(*[R[k] for k in ('p', 'n', 'c', 's', 'k', 'u', 'a', 'g')], None, step)
    e = [put(m, B)]
    if glass and len(R['gp']):
        k = len(R['gp'])
        e.append(
            put(
                *pack(
                    R['gp'],
                    R['gn'],
                    R['gc'],
                    R['gs'],
                    R['gk'],
                    R['gu'],
                    np.ones(k, np.float32),
                    np.zeros((k, 2), np.float32),
                    R['gq'],
                    step,
                )
            )
        )
    return e


here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
from atlas import AT, TRIMS
import re

H['tex'] = eval(re.search(r"^TX=(\[.*?\])", open(os.path.join(here, 'kit.py')).read(), re.M).group(1))
H['at'] = {k: list(v) for k, v in AT.items()}
H['trim'] = TRIMS  # a new sheet or a new place on one comes along
for k in sys.argv[2:]:  # names the file does not know yet are added at the end
    w = k.startswith('wheels_')
    H['wheels' if w else 'items'].setdefault(k[7:] if w else k, {})
for g in ('items', 'wheels'):
    for n, v in H[g].items():
        w = g == 'wheels'
        k = ('wheels_' if w else '') + n
        if k in sys.argv[2:]:
            q = pickle.load(open(CD + k + '.pkl', 'rb'))
            near, far = (q[0], q[1]) if w else (q[0], q[2])
            n0 = len(blob)
            v['lod'] = [enc(near, 0.00016, not w), enc(far, 0.0004 if w else 0.0005, not w)]
            if not w:
                v.update(q[1])
            print(k, 'triangles', [e['ni'] // 3 for l in v['lod'] for e in l], 'raw', sum(len(b) for b in blob[n0:]) // 1024, 'KB')
        else:
            for l in v['lod']:
                for e in l:
                    put(e, old[e['o'] : e['o'] + size(e)])
H['mats'] = [[round(x, 4) for x in m] for m in MATS]
from squeeze import deflate

B = b''.join(blob)
H['bin'] = base64.b64encode(deflate(B)).decode()
js = json.dumps(H, separators=(',', ':'))
open(F, 'w').write(js)
print('raw', len(old) // 1024, '->', len(B) // 1024, 'KB, json', len(js) // 1024, 'KB, materials', len(MATS))
