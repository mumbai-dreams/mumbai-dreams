"""Arjun in plain clay, bent by the game's own vertex code (NV_MESH of src/13bb_near.js): for looking at arms, hands and the cloth they press, without a browser. Under 250 MB, a few seconds a picture.
from look_arms import *; A = Arjun(); M = A.arms(L=dict(up=(.3,-.9,.3), fore=(-.7,.4,.5), roll=20, bend=10, fist=.3), R=dict(...)); A.picture(M, 'x.png', [(turn, height angle, distance, (x, y, z), lens)], press=True)
up, fore = where upper arm and forearm point (x to his left, y up, z ahead); roll + = palm down, bend + = towards the palm, side + = towards the thumb, all in degrees
"""

import sys, os, re, json, base64, gzip, subprocess, numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = HERE + '/../../'
import gl as _gl
from gl import GL, G, look

nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
JR = lambda j: np.where(j < 22, j, j + 5)
COL = dict(
    trunk=(0.52, 0.30, 0.18),
    vest=(0.80, 0.78, 0.72),
    hems=(0.80, 0.78, 0.72),
    shirt=(0.04, 0.30, 0.29),
    trim=(0.05, 0.36, 0.34),
    buttons=(0.8, 0.75, 0.6),
    chain=(0.80, 0.55, 0.12),
    kada=(0.6, 0.6, 0.62),
    legs=(0.10, 0.16, 0.28),
    rag=(0.5, 0.2, 0.15),
)
DRAW = ['trunk', 'legs', 'vest', 'hems', 'shirt', 'trim', 'buttons', 'chain', 'kada']
PRESS = dict(trunk=1.006, vest=1.003, hems=1.003, chain=1.0015, shirt=1, trim=1, buttons=1)


def axis(a, t):
    a = nz(np.array(a, float))
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K


def turn(a, b):
    a = nz(np.array(a, float))
    b = nz(np.array(b, float))
    v = np.cross(a, b)
    c = a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c)


def glsl():
    a, b = [open(ROOT + 'src/' + f, encoding='utf8').read() for f in ('13b_humans.js', '13bb_near.js')]

    def cut(s, n):
        i = s.index('const ' + n + ' = ')
        return s[i : s.index('`;\n', i) + 2]

    js = (
        'const NJ = 68, NSL = 16, NJN = 100;\n'
        + cut(a, 'HFLESH')
        + '\n'
        + cut(b, 'NV_BONES')
        + '\n'
        + cut(b, 'NV_MESH')
        + '\nprocess.stdout.write(NV_MESH);'
    )
    return subprocess.run(['node', '--max-old-space-size=60', '-e', js], capture_output=True, text=True, check=True).stdout


class Arjun:
    def __init__(s, W=520, H=560, pack=ROOT + 'build/pack/hero.json'):
        D = json.load(open(ROOT + 'build/people.json'))
        raw = gzip.decompress(base64.b64decode(D['bin']))
        k = D['h']['sk']['m']
        s.rest = np.frombuffer(raw, np.float32, 660, k['rest']).reshape(55, 3, 4).astype(float)
        s.par = list(k['par'])
        del raw, D
        D = json.load(open(pack))
        raw = gzip.decompress(base64.b64decode(D['bin']))
        L = D['h']['mesh']
        del D
        s.g = GL(W, H, 4)
        _gl.ATTR[:] = ['aP', 'aN', 'aX', 'aJ', 'aW', 'aK', 'iR', 'aA', 'aB', 'position']
        s.size = (W, H)
        s.M = {}

        def und(T, o, n, c):
            a = np.stack([np.cumsum(np.frombuffer(raw, T, n, o + q * n * np.dtype(T).itemsize).astype(np.int64)) for q in range(c)], 1)
            b = np.iinfo(T).bits
            return (a + (1 << b - 1)) % (1 << b) - (1 << b - 1) if np.iinfo(T).min < 0 else a % (1 << b)

        for k in DRAW:
            l = L[k]
            v = l['v']
            z = np.zeros((v, 4))
            s.M[k] = s.g.mesh(
                (und(np.int16, l['t'], l['i'], 1)[:, 0] % 65536).reshape(-1, 3),
                aP=np.c_[und(np.int16, l['p'], v, 3) / 32767.0, z[:, 0]],
                aN=und(np.int16, l['n'], v, 2) / 32767.0,
                aX=z,
                aJ=und(np.uint8, l['j'], v, 4),
                aW=und(np.uint8, l['w'], v, 4) / 255.0,
                aK=z,
                iR=z,
                aA=z,
                aB=z,
            )
        s.pr = s.g.prog(
            'uniform mat4 V,P;\n'
            + glsl()
            + '\nout vec3 N,Q; void main(){ nearV(); N=mat3(V)*nNo; vec4 e=V*vec4(nRp,1.); Q=e.xyz; gl_Position=P*e; }',
            'in vec3 N,Q; uniform vec3 uC; out vec4 o; void main(){ vec3 n=normalize(N+vec3(1e-6)); if(!gl_FrontFacing) n=-n; vec3 v=normalize(-Q),l=normalize(vec3(-.5,.65,.55)); float a=max(dot(n,l),0.)*.85+.13+.16*max(dot(n,normalize(vec3(.85,.1,.25))),0.),b=pow(max(dot(n,normalize(v+l)),0.),36.)*.16; o=vec4(pow(uC*a+b,vec3(1./2.2)),1.); }',
            head='#version 300 es\n#define attribute in\nprecision highp float; precision highp int; precision highp sampler2D;\n',
        )
        t = np.zeros((2, 204, 4), np.float32)
        for j in range(55):
            q = int(JR(np.array(j))) * 3
            t[:, q, :3] = s.rest[j][:, 3]
            t[:, q + 1, :3] = s.rest[j][:, 0]
            t[:, q + 2, :3] = s.rest[j][:, 1]
        s.rj = s.g.tex(t, mip=False, near=True)

    def bones(s, Q):
        M = np.zeros((55, 3, 4))
        for j in range(55):
            p = s.par[j]
            q = Q.get(j, np.eye(3))
            c = s.rest[j][:, 3]
            L = np.c_[q, c - q @ c]
            if p < 0:
                M[j] = L
            else:
                M[j][:, :3] = M[p][:, :3] @ L[:, :3]
                M[j][:, 3] = M[p][:, :3] @ L[:, 3] + M[p][:, 3]
        return M

    def arms(s, share=0.5, **A):
        """turns of all joints for one or both arms"""
        r = s.rest
        d = np.pi / 180
        Q = {}
        for side, a in A.items():
            l = side == 'L'
            sd = 1 if l else -1
            ju, jf, jh = (7, 8, 9) if l else (11, 12, 13)
            f = lambda v: np.array(v, float) * [sd, 1, 1]
            U = turn(r[jf][:, 3] - r[ju][:, 3], f(a.get('up', (0.1, -1, 0))))
            x = nz(r[jh][:, 3] - r[jf][:, 3])
            F = turn(U @ x, f(a.get('fore', (0, -1, 0.2)))) @ U
            ro = a.get('roll', 0) * d * sd
            Q[ju] = U
            Q[jf] = U.T @ F @ axis(x, ro * share)
            hy, hz = r[jh][:, 1], r[jh][:, 2]
            Q[jh] = axis(hz, a.get('bend', 0) * d) @ axis(hy, -a.get('side', 0) * d * sd) @ axis(x, ro * (1 - share))
            for n in range(15):
                j = (25 if l else 40) + n
                k = a.get('fist', 0.25)
                Q[j] = axis(r[j][:, 2], (12, 24, 30, 72, 92, 55, 78, 95, 60, 82, 95, 60, 84, 92, 60)[n] * k * d)
        return s.bones(Q)

    def table(s, M):
        """the row of joints as NEARP writes it, with the arms for the cloth at the end"""
        B = np.zeros((100, 3, 4), np.float32)
        B[JR(np.arange(55))] = M
        B[22:27] = M[5]
        B[27:30] = M[5]
        B[60:68] = M[3]
        B[63:65] = M[5]
        X = lambda j: M[j][:, :3] @ s.rest[j][:, 3] + M[j][:, 3]
        w = B.reshape(100 * 3, 4)
        c = X(2)
        for i, j in enumerate((8, 9, 28, 37, 29, 38, 12, 13, 43, 52, 44, 53)):
            w[288 + i, :3] = X(j)
        for i in (0, 6):
            h = w[289 + i, :3] - c
            w[288 + i, 3] = h[0] ** 2 + max(0, abs(h[1] - 0.1) - 0.25) ** 2 + h[2] ** 2 < 0.2
        return w.reshape(1, 300, 4)

    def picture(s, M, file, views, press=True, parts=DRAW):
        from PIL import Image

        W, H = s.size
        nb = s.g.tex(np.repeat(s.table(M), 16, 0), mip=False, near=True)
        out = []
        for az, el, d, at, fov in views:
            a, e = np.radians(az), np.radians(el)
            V, P = look([at[0] + np.sin(a) * np.cos(e) * d, at[1] + np.sin(e) * d, at[2] + np.cos(a) * np.cos(e) * d], at, fov, W / H)
            s.g.target(clear=(0.33, 0.36, 0.40, 1))
            for k in parts:
                s.g.draw(
                    s.pr,
                    s.M[k],
                    V=V,
                    P=P,
                    uNB=nb,
                    uRJ=s.rj,
                    uC=np.array(COL[k], np.float32),
                    uFaceK=0.0,
                    uPress=float(PRESS.get(k, 0) if press else 0),
                    uNP=np.zeros((16, 4), np.float32),
                )
            s.g.resolve()
            out.append((np.clip(s.g.read()[..., :3], 0, 1) * 255).astype(np.uint8))
        i = np.concatenate(out, 1)
        if file:
            Image.fromarray(i).save(file)
        return i
