"""The smallest renderer for looks: real GLSL ES 3.00 on Mesa's software card, no Node, no browser, no queue. Under 250 MB, a few seconds.
from gl import GL; g = GL(W, H, msaa=4); p = g.prog(vs, fs); m = g.mesh(tri, position=..., uv=...); t = g.tex(array); g.target(); g.draw(p, m, uName=value, uTex=t); g.save('x.png')
"""

import ctypes as C, os, numpy as np

os.environ['EGL_PLATFORM'] = 'surfaceless'
os.environ['LIBGL_ALWAYS_SOFTWARE'] = '1'
os.environ['GALLIUM_DRIVER'] = 'llvmpipe'
os.environ.setdefault('LP_NUM_THREADS', '2')
P = C.c_void_p
F = C.c_float
I = C.c_int
E = C.CDLL('libEGL.so.1')
G = C.CDLL('libGLESv2.so.2')
FMT = {
    ('u1', 3, 1): (0x8C41, 0x1907, 0x1401),
    ('u1', 4, 1): (0x8C43, 0x1908, 0x1401),
    ('u1', 1, 0): (0x8229, 0x1903, 0x1401),
    ('u1', 2, 0): (0x822B, 0x8227, 0x1401),
    ('u1', 3, 0): (0x8051, 0x1907, 0x1401),
    ('u1', 4, 0): (0x8058, 0x1908, 0x1401),
    ('f4', 4, 0): (0x8814, 0x1908, 0x1406),
    ('f4', 3, 0): (0x8815, 0x1907, 0x1406),
    ('f4', 1, 0): (0x822E, 0x1903, 0x1406),
    ('f4', 2, 0): (0x8230, 0x8227, 0x1406),
    ('f2', 4, 0): (0x881A, 0x1908, 0x140B),
}


class GL:
    def __init__(s, W, H, msaa=4):
        E.eglGetProcAddress.restype = P
        f = E.eglGetProcAddress(b'eglGetPlatformDisplayEXT')
        d = P(C.CFUNCTYPE(P, C.c_uint, P, P)(f)(0x31DD, None, None))
        a, b, n, cfg = I(), I(), I(), P()
        E.eglInitialize(d, C.byref(a), C.byref(b))
        E.eglBindAPI(0x30A0)
        E.eglChooseConfig(d, (I * 5)(0x3033, 1, 0x3040, 0x40, 0x3038), C.byref(cfg), 1, C.byref(n))
        E.eglCreateContext.restype = P
        c = E.eglCreateContext(d, cfg if n.value else None, None, (I * 5)(0x3098, 3, 0x30FB, 0, 0x3038))
        assert c and E.eglMakeCurrent(d, None, None, P(c))
        s.W, s.H = W, H
        s.ms = msaa
        s.pic = s.fbo(W, H, msaa, 0x881A)
        s.res = s.fbo(W, H, 0, 0x881A, tex=True)
        G.glEnable(0x0B71)
        G.glPixelStorei(0x0CF5, 1)
        G.glPixelStorei(0x0D05, 1)

    def gen(s, k):
        v = C.c_uint()
        getattr(G, 'glGen' + k + 's')(1, C.byref(v))
        return v.value

    def fbo(s, W, H, ms=0, fmt=0x881A, tex=False, depthtex=False):
        f = s.gen('Framebuffer')
        G.glBindFramebuffer(0x8D40, f)
        o = dict(f=f, W=W, H=H)
        if fmt:
            if tex:
                t = s.gen('Texture')
                G.glBindTexture(0x0DE1, t)
                G.glTexStorage2D(0x0DE1, 1, fmt, W, H)
                [G.glTexParameteri(0x0DE1, a, b) for a, b in ((0x2801, 0x2601), (0x2800, 0x2601), (0x2802, 0x812F), (0x2803, 0x812F))]
                G.glFramebufferTexture2D(0x8D40, 0x8CE0, 0x0DE1, t, 0)
                o['t'] = (0x0DE1, t)
            else:
                r = s.gen('Renderbuffer')
                G.glBindRenderbuffer(0x8D41, r)
                G.glRenderbufferStorageMultisample(0x8D41, ms, fmt, W, H) if ms else G.glRenderbufferStorage(0x8D41, fmt, W, H)
                G.glFramebufferRenderbuffer(0x8D40, 0x8CE0, 0x8D41, r)
        if depthtex:
            t = s.gen('Texture')
            G.glBindTexture(0x0DE1, t)
            G.glTexStorage2D(0x0DE1, 1, 0x8CAC, W, H)
            [G.glTexParameteri(0x0DE1, a, b) for a, b in ((0x2801, 0x2600), (0x2800, 0x2600), (0x2802, 0x812F), (0x2803, 0x812F))]
            G.glFramebufferTexture2D(0x8D40, 0x8D00, 0x0DE1, t, 0)
            o['d'] = (0x0DE1, t)
        else:
            r = s.gen('Renderbuffer')
            G.glBindRenderbuffer(0x8D41, r)
            G.glRenderbufferStorageMultisample(0x8D41, ms, 0x81A6, W, H) if ms else G.glRenderbufferStorage(0x8D41, 0x81A6, W, H)
            G.glFramebufferRenderbuffer(0x8D40, 0x8D00, 0x8D41, r)
        q = G.glCheckFramebufferStatus(0x8D40)
        assert q == 0x8CD5, hex(q)
        return o

    def prog(s, vs, fs, head='#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n'):
        p = G.glCreateProgram()
        for k, src in ((0x8B31, vs), (0x8B30, fs)):
            h = G.glCreateShader(k)
            b = (head + src).encode()
            q = C.c_char_p(b)
            G.glShaderSource(h, 1, C.byref(q), C.byref(I(len(b))))
            G.glCompileShader(h)
            v = I()
            G.glGetShaderiv(h, 0x8B81, C.byref(v))
            if not v.value:
                buf = C.create_string_buffer(9999)
                G.glGetShaderInfoLog(h, 9999, None, buf)
                L = (head + src).split('\n')
                print('\n'.join('%d: %s' % (i + 1, l) for i, l in enumerate(L[:0])))
                raise SystemExit(
                    'SHADER '
                    + buf.value.decode()[:1500]
                    + '\n'
                    + '\n'.join(
                        '%d: %s' % (i + 1, L[i][:300])
                        for m in __import__('re').findall(r'0:(\d+)', buf.value.decode())[:3]
                        for i in [int(m) - 1]
                        if i < len(L)
                    )
                )
            G.glAttachShader(p, h)
        for i, n in enumerate(ATTR):
            G.glBindAttribLocation(p, i, n.encode())
        G.glLinkProgram(p)
        v = I()
        G.glGetProgramiv(p, 0x8B82, C.byref(v))
        if not v.value:
            buf = C.create_string_buffer(9999)
            G.glGetProgramInfoLog(p, 9999, None, buf)
            raise SystemExit('LINK ' + buf.value.decode()[:1500])
        U = {}
        n = I()
        G.glGetProgramiv(p, 0x8B86, C.byref(n))
        for i in range(n.value):
            l, z, t = I(), I(), C.c_uint()
            b = C.create_string_buffer(200)
            G.glGetActiveUniform(p, i, 200, C.byref(l), C.byref(z), C.byref(t), b)
            nm = b.value.decode()
            U[nm.replace('[0]', '')] = (G.glGetUniformLocation(p, nm.encode()), t.value, z.value)
        return p, U

    def mesh(s, tri, **A):
        v = s.gen('VertexArray')
        G.glBindVertexArray(v)
        for n, a in A.items():
            i = ATTR.index(n)
            a = np.ascontiguousarray(a, np.float32)
            a = a[:, None] if a.ndim == 1 else a
            b = s.gen('Buffer')
            G.glBindBuffer(0x8892, b)
            G.glBufferData(0x8892, C.c_ssize_t(a.nbytes), a.ctypes.data_as(P), 0x88E4)
            G.glEnableVertexAttribArray(i)
            G.glVertexAttribPointer(i, a.shape[1], 0x1406, 0, 0, P(0))
        t = np.ascontiguousarray(tri, np.uint32).reshape(-1)
        b = s.gen('Buffer')
        G.glBindBuffer(0x8893, b)
        G.glBufferData(0x8893, C.c_ssize_t(t.nbytes), t.ctypes.data_as(P), 0x88E4)
        G.glBindVertexArray(0)
        return v, t.size

    def tex(s, a, srgb=False, mip=True, wrap='clamp', near=False, aniso=8):
        a = a if isinstance(a, np.memmap) else np.ascontiguousarray(a)
        a = a[..., None] if a.ndim == 2 else a
        a = np.concatenate([a, np.full(a.shape[:2] + (1,), 255, a.dtype)], -1) if srgb and a.shape[2] == 3 else a
        k = {'uint8': 'u1', 'float32': 'f4', 'float16': 'f2'}[a.dtype.name]
        f = FMT[(k, a.shape[2], int(srgb))]
        t = s.gen('Texture')
        G.glActiveTexture(0x84C0 + 15)
        G.glBindTexture(0x0DE1, t)
        G.glTexImage2D(0x0DE1, 0, f[0], a.shape[1], a.shape[0], 0, f[1], f[2], a.ctypes.data_as(P))
        if mip and not near:
            G.glGenerateMipmap(0x0DE1)
        w = 0x2901 if wrap == 'repeat' else 0x812F
        [
            G.glTexParameteri(0x0DE1, x, y)
            for x, y in (
                (0x2801, 0x2600 if near else 0x2703 if mip else 0x2601),
                (0x2800, 0x2600 if near else 0x2601),
                (0x2802, w),
                (0x2803, w),
            )
        ]
        if not near:
            G.glTexParameterf(0x0DE1, 0x84FE, F(aniso))
        return 0x0DE1, t

    def target(s, o=None, clear=(0, 0, 0, 1)):
        o = o or s.pic
        G.glBindFramebuffer(0x8D40, o['f'])
        G.glViewport(0, 0, o['W'], o['H'])
        if clear is not None:
            G.glDepthMask(1)
            G.glColorMask(1, 1, 1, 1)
            G.glClearColor(*[F(v) for v in clear])
            G.glClear(0x4100)

    def draw(s, pr, m, a2c=False, cull=None, blend=False, depthwrite=True, **U):
        p, L = pr
        G.glUseProgram(p)
        G.glEnable(0x809E) if a2c else G.glDisable(0x809E)
        G.glDepthMask(1 if depthwrite else 0)
        unit = 0
        if cull:
            G.glEnable(0x0B44)
            G.glCullFace({'back': 0x0405, 'front': 0x0404}[cull])
        else:
            G.glDisable(0x0B44)
        if blend:
            G.glEnable(0x0BE2)
            G.glBlendFuncSeparate(0x0302, 0x0303, 1, 0x0303)
        else:
            G.glDisable(0x0BE2)
        for n, v in U.items():
            if n not in L:
                continue
            l, t, z = L[n]
            if isinstance(v, tuple) and len(v) == 2 and v[0] in (0x0DE1, 0x8C1A) and t in (0x8B5E, 0x8DC1, 0x8B62):
                G.glActiveTexture(0x84C0 + unit)
                G.glBindTexture(v[0], v[1])
                G.glUniform1i(l, unit)
                unit += 1
                continue
            a = np.ascontiguousarray(v, np.int32 if t in (0x1404, 0x8B56) else np.float32).reshape(-1)
            q = a.ctypes.data_as(P)
            if t == 0x1406:
                G.glUniform1fv(l, a.size, q)
            elif t == 0x8B50:
                G.glUniform2fv(l, a.size // 2, q)
            elif t == 0x8B51:
                G.glUniform3fv(l, a.size // 3, q)
            elif t == 0x8B52:
                G.glUniform4fv(l, a.size // 4, q)
            elif t in (0x1404, 0x8B56):
                G.glUniform1iv(l, a.size, q)
            elif t == 0x8B5C:
                G.glUniformMatrix4fv(l, a.size // 16, 1, q)
            elif t == 0x8B5B:
                G.glUniformMatrix3fv(l, a.size // 9, 1, q)
            else:
                raise ValueError((n, hex(t)))
        G.glBindVertexArray(m[0])
        G.glDrawElements(4, m[1], 0x1405, P(0))
        G.glBindVertexArray(0)

    def quad(s, pr, **U):
        if not hasattr(s, 'q'):
            s.q = s.mesh([[0, 1, 2]], position=[[-1, -1, 0], [3, -1, 0], [-1, 3, 0]])
        G.glDisable(0x0B71)
        s.draw(pr, s.q, depthwrite=False, **U)
        G.glEnable(0x0B71)

    def resolve(s):
        G.glBindFramebuffer(0x8CA8, s.pic['f'])
        G.glBindFramebuffer(0x8CA9, s.res['f'])
        G.glBlitFramebuffer(0, 0, s.W, s.H, 0, 0, s.W, s.H, 0x4000, 0x2600)
        return s.res['t']

    def read(s, o=None, f=True):
        o = o or s.res
        G.glBindFramebuffer(0x8CA8, o['f'])
        b = np.zeros((o['H'], o['W'], 4), np.float32 if f else np.uint8)
        G.glReadPixels(0, 0, o['W'], o['H'], 0x1908, 0x1406 if f else 0x1401, b.ctypes.data_as(P))
        e = G.glGetError()
        if e:
            print('GL error', hex(e))
        return b[::-1]


ATTR = ['position', 'normal', 'uv', 'color', 'aJ', 'aW', 'aFJ', 'aFW', 'aT', 'aX', 'aY', 'aZ']


def look(eye, at, fov, asp, near=0.03, far=50, up=(0, 1, 0)):
    eye = np.array(eye, float)
    z = eye - np.array(at, float)
    z /= np.linalg.norm(z)
    x = np.cross(up, z)
    x /= np.linalg.norm(x)
    y = np.cross(z, x)
    V = np.eye(4)
    V[:3, :3] = np.stack([x, y, z])
    V[:3, 3] = -V[:3, :3] @ eye
    f = 1 / np.tan(np.radians(fov) / 2)
    Pm = np.zeros((4, 4))
    Pm[0, 0] = f / asp
    Pm[1, 1] = f
    Pm[2, 2] = (far + near) / (near - far)
    Pm[2, 3] = 2 * far * near / (near - far)
    Pm[3, 2] = -1
    return V, Pm


def ortho(d, c, r, zr=2.0):
    """view-projection of a light shining from direction d on a box of half size r round c"""
    d = np.array(d, float)
    d /= np.linalg.norm(d)
    x = np.cross((0, 1, 0) if abs(d[1]) < 0.95 else (1, 0, 0), d)
    x /= np.linalg.norm(x)
    y = np.cross(d, x)
    M = np.eye(4)
    M[0, :3] = x / r
    M[1, :3] = y / r
    M[2, :3] = -d / zr
    M[:3, 3] = -M[:3, :3] @ np.array(c, float)
    return M


def save(a, f, q=92):
    from PIL import Image

    a = np.clip(a[..., :3], 0, 1)
    Image.fromarray((a * 255 + 0.5).astype(np.uint8)).save(f, quality=q)
