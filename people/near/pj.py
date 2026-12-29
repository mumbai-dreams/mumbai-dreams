"""people.json reader: parts('b_ganji') -> dict with p n uv j w k c f t for level 0"""

import json, base64, gzip, numpy as np


def undelta(raw, T, o, n, c):
    a = np.frombuffer(raw, T, n * c, o).reshape(c, n)
    return np.cumsum(a.astype(np.int64), 1).astype(T).T


class PJ:
    def __init__(s, f='build/people.json'):
        D = json.load(open(f))
        s.H = D['h']
        s.raw = gzip.decompress(base64.b64decode(D['bin']))
        s.img = D['img']
        s.P = {p['n']: p for p in s.H['parts']}

    def part(s, n, l=0):
        L = s.P[n]['lod'][l]
        g = lambda k, T, c: undelta(s.raw, T, L[k], L['v'], c)
        u = g('u', np.uint16, 2) / 65535.0
        k = g('k', np.int16, 1)[:, 0]
        u = np.where(k[:, None] > 1023, u * 8 - 2, u)
        q = g('n', np.int8, 4)
        return dict(
            p=g('p', np.int16, 3) * 2.05 / 32767,
            n=q[:, :3] / 127.0,
            f=q[:, 3] / 127.0,
            uv=u,
            k=k,
            j=g('j', np.uint8, 4),
            w=g('w', np.uint8, 4) / 255.0,
            c=g('c', np.uint8, 4) if 'c' in L else None,
            t=undelta(s.raw, np.int16, L['t'], L['i'], 1).reshape(-1, 3).astype(np.uint16).astype(int),
        )
