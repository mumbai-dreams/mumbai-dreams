"""More motion for 13ca: people/anim/*.npz -> build/pack/motion.txt (base64 of gzip of: u32 length of the header, header as JSON, numbers).
Hips keep the way they really travel (the first clips had them pinned to an even speed, so planted feet slid 5 to 12 cm). Microsoft Rocketbox (MIT).   python3 people/mo_pack.py
"""

import numpy as np, json, gzip, io, os, base64, struct

A = 'people/anim/'
OUT = 'build/pack/motion.txt'
buf = io.BytesIO()
H = {}


def put(a):
    while buf.tell() % 4:
        buf.write(b'\0')
    o = buf.tell()
    buf.write(a.tobytes())
    return o


def qmean(q):
    r = q[0]
    q = np.where((q @ r)[:, None] < 0, -q, q)
    m = q.mean(0)
    return m / np.linalg.norm(m)


def load(src):
    Z = np.load(A + src + '.npz')
    return Z['q'].astype(float), Z['p'].astype(float), Z['h'].astype(float), Z['w'].astype(float)


def fit(q, p, extra, a, b, fps):  # frames a..b (of 30) at another rate
    N = b - a
    M = max(2, int(round(N / 30 * fps)) + 1)
    ts = np.linspace(a, b, M)
    i = np.floor(ts).astype(int).clip(0, len(q) - 2)
    f = ts - i
    mix = lambda X: X[i] * (1 - f)[(...,) + (None,) * (X.ndim - 1)] + X[i + 1] * f[(...,) + (None,) * (X.ndim - 1)]
    for k in range(1, len(q)):
        s = np.sign((q[k] * q[k - 1]).sum(1))
        q[k][s < 0] *= -1
    Q = mix(q)
    Q /= np.linalg.norm(Q, axis=2, keepdims=True)
    return Q, mix(p), [mix(e) for e in extra]


def store(name, Q, P, d, v, loop, **o):
    M = len(Q)
    body = np.round(Q[:, :22] * 32767).astype(np.int16)
    dl = body.copy()
    dl[1:] = (body[1:].astype(int) - body[:-1]).astype(np.int16)
    R = np.round(P * 10000).astype(np.int16)
    dr = R.copy()
    dr[1:] = (R[1:].astype(int) - R[:-1]).astype(np.int16)
    fing = np.stack([qmean(Q[:, b]) for b in range(25, 55)])
    e = dict(
        f=M,
        d=round(float(d), 4),
        v=round(float(v), 4),
        l=int(loop),
        q=put(np.ascontiguousarray(dl.transpose(1, 2, 0))),
        r=put(np.ascontiguousarray(dr.T)),
        g=put(np.round(fing * 32767).astype(np.int16)),
    )
    for k, x in o.items():
        e[k] = x
    H[name] = e


def plant(w, k, v, t):  # is the ball or the heel of this foot down and still?  w: L foot, R foot, hands, head, L toe, R toe
    toe = w[:, 5 + k]
    ank = w[:, k]
    tv = np.hypot(np.gradient(toe[:, 2]), np.gradient(toe[:, 0])) * 30
    av = np.hypot(np.gradient(ank[:, 2]), np.gradient(ank[:, 0])) * 30
    lim = 0.18 * max(v, 0.8) + 0.12
    return ((toe[:, 1] < 0.030) & (tv < lim)) | ((ank[:, 1] < 0.125) & (av < lim))


def cyc(name, src):
    q, p, h, w = load(src)
    N = len(q)
    d = (N - 1) / 30
    v = (h[-1] - h[0])[2] / d
    t = np.arange(N) / 30
    P = p.copy()
    P[:, 2] -= h[0, 2] + v * t
    P[:, 0] -= h[:, 0].mean()
    P[:, 2] -= P[:, 2].mean()
    on = [plant(w, k, v, t)[:-1] for k in (0, 1)]  # the last frame is the first again
    ev = []
    for k in (0, 1):  # moment of touching down and of leaving, in parts of the cycle: the longest stretch on the ground
        o = on[k]
        n = len(o)
        best = (0, 0)
        for s in range(n):
            if o[s] and not o[s - 1]:
                l = 0
                while l < n and o[(s + l) % n]:
                    l += 1
                if l > best[0]:
                    best = (l, s)
        l, s = best
        ev += [round(s / n, 4), round(((s + l) % n) / n, 4)]
    Q, P, _ = fit(q, P, [], 0, N - 1, 30)
    store(name, Q, P, d, v, 1, ev=ev)
    print(
        f'{name:9s} {src:20s} v {v:.2f} d {d:.3f} stride {v*d:.2f}  L down {ev[0]:.2f}-{ev[1]:.2f}  R down {ev[2]:.2f}-{ev[3]:.2f}  hips x {np.ptp(P[:,0])*100:.1f} y {np.ptp(P[:,1])*100:.1f} z {np.ptp(P[:,2])*100:.1f} cm'
    )


def once(name, src, a=0, b=None):
    q, p, h, w = load(src)
    b = len(q) - 1 if b is None else b
    P = p.copy()
    P[:, 2] -= h[:, 2]
    P[:, 0] -= h[a, 0]
    tr = h[:, 2] - h[a, 2]
    on = [plant(w, k, 1.2, None) for k in (0, 1)]
    Q, P, (T,) = fit(q, P, [tr[:, None]], a, b, 30)
    M = len(Q)
    C = np.zeros(M, np.uint8)
    for i in range(M):
        j = min(len(q) - 1, a + i)
        C[i] = on[0][j] | (on[1][j] << 1)
    store(name, Q, P, (b - a) / 30, 0, 0, t=put(np.round(T[:, 0] * 10000).astype(np.int16)), c=put(C))
    print(f'{name:9s} {src:20s} frames {a}-{b} way {T[-1,0]:.2f} m, feet {"".join(str(c) for c in C)}')


for n, s in (
    ('walk1', 'm_walk_neutral_01'),
    ('walk2', 'm_walk_neutral_02'),
    ('stroll', 'm_walk_stroll_01'),
    ('brisk', 'm_walk_fast_01'),
    ('cool', 'm_walk_cool_01'),
    ('jog', 'm_run_neutral_01'),
    ('sprint', 'm_run_fast_01'),
    ('wfast', 'm_walk_fast_02'),
    ('rslow', 'm_run_slow_02'),
    ('run', 'm_run_neutral_02'),
    ('fwalk1', 'f_walk_neutral_01'),
    ('fwalk2', 'f_walk_neutral_02'),
    ('fstroll', 'f_walk_stroll_01'),
    ('frun', 'f_run_neutral_01'),
):
    cyc(n, s)
once('runGo', 'm_run_start')
once('walkGo', 'm_walk_start')
once('runEnd', 'm_run_stop')
once('walkEnd', 'm_walk_stop')


def still(name, src, fps, a=0, b=None):  # standing: hips keep their place, the clip begins and ends in the same resting stance
    q, p, h, w = load(src)
    b = len(q) - 1 if b is None else b
    P = p - h * [1, 0, 1] * 0
    P[:, 0] -= p[0, 0]
    P[:, 2] -= p[0, 2]
    Q, P, _ = fit(q, P, [], a, b, fps)
    store(name, Q, P, (b - a) / 30, 0, 0)
    print(f'{name:9s} {src:26s} {(b-a)/30:5.1f} s at {fps}')


for n, s, f in (
    ('st5', 'm_idle_neutral_05', 12),
    ('st6', 'm_idle_neutral_06', 12),
    ('st7', 'm_idle_neutral_07', 12),
    ('st8', 'm_idle_neutral_08', 12),
    ('stw', 'm_idle_waiting_02', 12),
    ('lk2', 'm_idle_look_around_02', 15),
    ('lk3', 'm_idle_look_around_03', 12),
    ('dust', 'm_idle_dust_01', 20),
    ('hairM', 'm_idle_scratch_head_01', 18),
    ('face1', 'm_idle_touch_face_01', 15),
    ('face2', 'm_idle_touch_face_02', 15),
    ('neck', 'm_idle_roll_head_01', 12),
    ('shLeg', 'm_idle_shake_leg_01', 18),
    ('shArm', 'm_idle_shake_arms_01', 24),
    ('strch', 'm_idle_stretch_arms_01', 15),
):
    still(n, s, f)
raw = buf.getvalue()
j = json.dumps(H, separators=(',', ':')).encode()
j += b' ' * (-len(j) % 4)
gz = gzip.compress(struct.pack('<I', len(j)) + j + raw, 9)
t = base64.b64encode(gz).decode()
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w').write(t)
print('motion.txt', len(t) // 1024, 'KB;', len(raw) // 1024, 'KB unpacked')
