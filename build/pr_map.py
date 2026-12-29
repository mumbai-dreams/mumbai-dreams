"""The map of the city in numpy: coast, houses, lamps, trees. x east, z south, metres"""

import json, base64, numpy as np

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
J = json.load(open(D + 'map/data.json'))
S = J['S']
dc = lambda s, t: np.frombuffer(base64.b64decode(s), t)


def rings(c, s):
    p = dc(s, '<i2').reshape(-1, 2) / S * np.array([1, -1])
    o = []
    k = 0
    for n in c:
        o.append(p[k : k + n])
        k += n
    return o


land = rings(J['land'][0], J['land'][1])[0]
tetra = rings(J['tet'][0], J['tet'][1])
beach = rings(J['beach'][0], J['beach'][1])
blocks = rings(dc(J['blk'][0], '<u2'), J['blk'][1])
b = J['bld']
bx = dc(b['x'], '<i2') / S
bz = -dc(b['n'], '<i2') / S
byaw = dc(b['a'], '<u2') / 65536 * 2 * np.pi + np.pi / 2
bw = dc(b['w'], 'u1') / 4
bd = dc(b['d'], 'u1') / 4
bf = dc(b['f'], 'u1').astype(int)
sz = dc(b['s'], 'u1')
bs = sz & 15
bzn = sz >> 4
lx = dc(J['lamp']['x'], '<i2') / S
lz = -dc(J['lamp']['n'], '<i2') / S
lt = dc(J['lamp']['t'], 'u1')
tx = dc(J['tree']['x'], '<i2') / S
tz = -dc(J['tree']['n'], '<i2') / S
tt = dc(J['tree']['t'], 'u1')
ts = dc(J['tree']['s'], 'u1') / 100
rails = []
_p = dc(J['rail'][1], '<i2').reshape(-1, 2) / S * np.array([1, -1])
_k = 0
for n in J['rail'][0]:
    rails.append(_p[_k : _k + n])
    _k += n
g = J['gr']
nx = dc(g['x'], '<i2') / S
nz = -dc(g['n'], '<i2') / S
ea, eb, ec, em, ek, ep = (
    dc(g['a'], '<u2'),
    dc(g['b'], '<u2'),
    dc(g['c'], 'u1'),
    dc(g['m'], 'u1'),
    dc(g['k'], '<u2'),
    dc(g['p'], '<i2').reshape(-1, 2) / S * np.array([1, -1]),
)
edges = []
_k = 0
for i in range(len(ea)):
    n = ek[i]
    edges.append((np.vstack([[nx[ea[i]], nz[ea[i]]], ep[_k : _k + n], [nx[eb[i]], nz[eb[i]]]]), ec[i] & 7, J['names'][em[i]]))
    _k += n
