"""npz + textures -> build/people.json (header) , people.bin.gz , images. Everything the game needs to show and move people."""

import numpy as np, json, gzip, io, os, base64, cv2
from PIL import Image

P = 'npz/'
TX = 'tex/'
TYPES = [
    ('raghu', 'Male_Adult_17', 'Male_Adult_08', 'm'),
    ('office', 'Business_Male_06', 'Business_Male_06', 'm'),
    ('uncle', 'Male_Adult_14', 'Male_Adult_14', 'm'),
    ('kurta', 'Male_Adult_15', 'Male_Adult_15', 'm'),
    ('youth', 'Male_Adult_17', 'Male_Adult_11', 'm'),
    ('cap', 'Wood_Male_01', 'Wood_Male_01', 'm'),
    ('longhair', 'Medical_Male_01', 'Male_Adult_09', 'm'),
    ('police', 'Police_Male_01', 'Police_Male_01', 'm'),
    ('mouche', 'Police_Male_01#', 'Male_Adult_14', 'm'),
    ('clerk', 'Medical_Male_01', 'Business_Male_06', 'm'),
    ('shop', 'Business_Male_06', 'Male_Adult_08', 'm'),
    ('salwar', 'Female_Adult_06', 'Female_Adult_06', 'f'),
    ('tee', 'Female_Adult_08', 'Female_Adult_08', 'f'),
    ('kurti', 'Medical_Female_01', 'Medical_Female_01', 'f'),
    ('burqa', 'Female_Adult_10', 'Female_Adult_10', 'f'),
    ('jacket', 'Female_Adult_05', 'Female_Adult_05', 'f'),
]
buf = io.BytesIO()
H = dict(types=[], clips={}, sk={})


def put(a):
    while buf.tell() % 4:
        buf.write(b'\0')
    o = buf.tell()
    buf.write(a.tobytes())
    return o


bodies = []
heads = []
hairs = []


def lay(l, n):
    if n not in l:
        l.append(n)
    return l.index(n)


def part(Z, l, head, cap):
    p, n, uv, j, w, m, t = [Z[f'{k}{l}'] for k in ('p', 'n', 'uv', 'j', 'w', 'm', 't')]
    k = m[t[:, 0]]
    sel = (k > 0) if head else (k == 0)
    if cap:  # drop the officer's cap for the civilian version: its triangles live in the cap part of the head sheet
        c = uv[t].mean(1)
        sel &= ~((c[:, 0] > 0.13) & ((1 - c[:, 1]) > 0.55) & ~((c[:, 0] < 0.33) & ((1 - c[:, 1]) > 0.82)))
    t = t[sel]
    u, inv = np.unique(t, return_inverse=True)
    return p[u], n[u], uv[u], j[u], w[u], m[u], inv.reshape(-1, 3)


for name, hd, bd, sex in TYPES:
    cap = hd.endswith('#')
    hd = hd.rstrip('#')
    A = np.load(P + hd + '.npz')
    B = np.load(P + bd + '.npz')
    T = dict(n=name, s=sex, lod=[])
    has = False
    for l in range(3):
        a = part(B, l, False, False)
        b = part(A, l, True, cap)
        off = len(a[0])
        cat = [np.concatenate([x, y]) for x, y in zip(a[:6], b[:6])]
        t = np.concatenate([a[6], b[6] + off]).astype(np.uint16)
        p, n, uv, j, w, m = cat
        has |= bool((m == 2).any())
        # opaque first, hair cards last
        o = np.argsort((m[t[:, 0]] == 2), kind='stable')
        t = t[o]
        W = np.round(w * 255).astype(int)
        W[:, 0] += 255 - W.sum(1)
        T['lod'].append(
            dict(
                v=len(p),
                i=int(t.size),
                p=put(np.concatenate([np.clip(np.round(p / 2.05 * 32767), -32767, 32767), m[:, None].astype(float)], 1).astype(np.int16)),
                n=put(np.concatenate([np.round(n * 127), np.zeros((len(n), 1))], 1).astype(np.int8)),
                u=put(np.round(np.clip(uv, 0, 1) * 65535).astype(np.uint16)),
                j=put(j.astype(np.uint8)),
                w=put(W.astype(np.uint8)),
                t=put(t),
            )
        )
    T['b'] = lay(bodies, bd)
    T['h'] = lay(heads, hd)
    T['r'] = lay(hairs, hd) if has and os.path.exists(TX + hd + '_hair.png') else -1
    H['types'].append(T)
    if sex not in H['sk']:
        H['sk'][sex] = dict(rest=put(B['rest'][:, :3, :].astype(np.float32)), par=[int(x) for x in B['parent']])


# ---- motion
def qmean(q):
    r = q[0]
    q = np.where((q @ r)[:, None] < 0, -q, q)
    m = q.mean(0)
    return m / np.linalg.norm(m)


def clip(name, src, fps, a=None, b=None, loop=True, xf=0.7):
    Z = np.load('anim/' + src + '.npz')
    q = Z['q'].astype(float)
    p = (Z['p'] - Z['h'] * [1, 0, 1]).astype(float)
    dr = float((Z['h'][-1] - Z['h'][0])[2])
    N = len(q)
    dur = (N - 1) / 30
    loco = abs(dr) > 0.3 and loop
    if a is not None:
        i0, i1 = int(a * 30), min(N - 1, int(b * 30))
        q = q[i0 : i1 + 1]
        p = p[i0 : i1 + 1]
        N = len(q)
        dur = (N - 1) / 30
    if loop and not loco and a is not None:  # blend the tail into the head so the loop has no jump
        k = int(xf * 30)
        for i in range(k):
            s = (i + 1) / (k + 1)
            s = s * s * (3 - 2 * s)
            e = N - k + i
            qa = q[e]
            qb = q[max(0, i - k) + 0] if False else q[0]
            sg = np.sign((qa * qb).sum(1, keepdims=True))
            sg[sg == 0] = 1
            m = qa * (1 - s) + qb * sg * s
            q[e] = m / np.linalg.norm(m, axis=1, keepdims=True)
            p[e] = p[e] * (1 - s) + p[0] * s
    M = max(2, int(round(dur * fps)) + 1)
    ts = np.linspace(0, N - 1, M)
    i = np.floor(ts).astype(int).clip(0, N - 2)
    f = (ts - i)[:, None, None]
    Q = q[i] * (1 - f) + q[i + 1] * f
    Q /= np.linalg.norm(Q, axis=2, keepdims=True)
    PP = p[i] * (1 - f[:, 0]) + p[i + 1] * f[:, 0]
    for k in range(1, M):
        sg = np.sign((Q[k] * Q[k - 1]).sum(1))
        Q[k][sg < 0] *= -1
    body = np.round(Q[:, :22] * 32767).astype(np.int16)
    d = body.copy()
    d[1:] = (body[1:].astype(int) - body[:-1]).astype(np.int16)
    fing = np.stack([qmean(Q[:, b]) for b in range(25, 55)])
    H['clips'][name] = dict(
        f=M,
        d=round(dur, 4),
        v=round(dr / dur, 3) if loco else 0,
        l=int(loop),
        q=put(np.ascontiguousarray(d.transpose(1, 2, 0))),
        r=put(PP.astype(np.float32)),
        g=put(np.round(fing * 32767).astype(np.int16)),
    )


L = 30
for n, s in (
    ('walk1', 'm_walk_neutral_01'),
    ('walk2', 'm_walk_neutral_02'),
    ('stroll', 'm_walk_stroll_01'),
    ('brisk', 'm_walk_fast_01'),
    ('cool', 'm_walk_cool_01'),
    ('jog', 'm_run_neutral_01'),
    ('sprint', 'm_run_fast_01'),
    ('fwalk1', 'f_walk_neutral_01'),
    ('fwalk2', 'f_walk_neutral_02'),
    ('fstroll', 'f_walk_stroll_01'),
    ('frun', 'f_run_neutral_01'),
):
    clip(n, s, L)
for n, s, f, a, b in (
    ('idle1', 'm_idle_neutral_01', 10, 0, 11.6),
    ('idle2', 'm_idle_neutral_03', 10, 4, 16),
    ('look', 'm_idle_look_around_01', 12, 0, 4.6),
    ('wait', 'm_idle_waiting_01', 10, 3, 17),
    ('angry', 'm_idle_angry_01', 12, 2, 12),
    ('breathe', 'm_idle_breathe_01', 15, 0, 2.7),
    ('talk1', 'm_gestic_talk_neutral_01', 15, 2, 14),
    ('talk2', 'm_gestic_talk_excited_01', 15, 2, 14),
    ('talk3', 'm_gestic_talk_angry_01', 15, 3, 15),
    ('listen', 'm_gestic_listen_neutral_01', 12, 2, 14),
    ('laugh', 'm_gestic_laugh_loud', 15, 2, 12),
    ('photo', 'm_take_picture', 12, 1.2, 7.2),
    ('call', 'm_cell_phone_talk_01', 12, 4, 16),
    ('text', 'm_cell_phone_textmessage', 12, 6, 16),
    ('umb', 'm_umbrella_idle_01', 10, 4, 14),
    ('wave', 'm_wave_01', 20, 0.3, 2.6),
    ('drink', 'm_drink_drinking', 12, 4, 14),
    ('sit1', 'm_sit_table_idle_neutral_01', 10, 4, 16),
    ('sit2', 'm_sit_table_idle_look_around', 10, 0, 8.6),
    ('crouch', 'm_crouch_idle', 10, 0, 6.8),
    ('cheer', 'm_cheer_01', 15, 3, 12),
    ('dance', 'm_dancing_cool', 20, 4, 16),
    ('fidle1', 'f_idle_neutral_01', 10, 0, 13),
    ('fwait', 'f_idle_waiting_01', 10, 3, 15),
    ('flook', 'f_idle_look_around_01', 12, 0, 4.4),
    ('ftalk1', 'f_gestic_talk_neutral_01', 15, 2, 14),
    ('ftalk2', 'f_gestic_talk_excited_01', 15, 2, 14),
    ('flisten', 'f_gestic_listen_neutral_01', 12, 2, 14),
    ('fphoto', 'f_take_picture', 12, 1.2, 7.2),
    ('fcall', 'f_cell_phone_talk_01', 12, 4, 16),
    ('fumb', 'f_umbrella_idle_01', 10, 4, 14),
    ('fwave', 'f_wave_01', 20, 0.6, 4.6),
    ('fsit', 'f_sit_table_idle_neutral_01', 10, 4, 16),
    ('fdance', 'f_dancing_neutral', 20, 4, 14),
):
    clip(n, s, f, a, b)
for n, s, f in (('crin', 'm_crouch_in', 20), ('crout', 'm_crouch_out', 20)):
    clip(n, s, f, loop=False)
raw = buf.getvalue()
gz = gzip.compress(raw, 9)


def enc(path, size, q, alpha=False, ss='4:2:0', f='AVIF'):
    import hashlib

    os.makedirs('enc', exist_ok=True)
    key = 'enc/' + hashlib.md5(open(path, 'rb').read() + repr((size, q, alpha, ss, f)).encode()).hexdigest()
    if os.path.exists(key):
        return open(key, 'rb').read()
    im = Image.open(path)
    im = im.convert('RGBA' if alpha else 'RGB')
    im = im.resize(size if isinstance(size, tuple) else (size, size), Image.LANCZOS)
    o = io.BytesIO()
    im.save(o, f, quality=q, subsampling=ss, speed=6)
    open(key, 'wb').write(o.getvalue())
    return o.getvalue()


img = {'c': [], 'n': [], 'm': [], 'r': []}
for k, l in (('body', bodies), ('head', heads)):
    for n in l:
        img['c'].append(enc(f'{TX}{n}_{k}_c.png', 1024, 60))
        img['n'].append(enc(f'{TX}{n}_{k}_n.png', 1024, 48, ss='4:4:4'))
        img['m'].append(enc(f'{TX}{n}_{k}_m.png', 256, 80, ss='4:4:4'))
for n in hairs:
    if os.path.exists(TX + n + '_hair.png'):
        img['r'].append(enc(f'{TX}{n}_hair.png', 512, 62, alpha=True))
    else:
        img['r'].append(b'')
hero = [('Male_Adult_08', 'body'), ('Male_Adult_17', 'head')]
img['hc'] = [enc(f'{TX}{n}_{k}_c.png', 2048, 62) for n, k in hero]
img['hn'] = [enc(f'{TX}{n}_{k}_n.png', 2048, 50, ss='4:4:4') for n, k in hero]
H['nb'] = len(bodies)
H['nh'] = len(heads)
H['nr'] = len(hairs)
print('types', len(TYPES), 'bodies', len(bodies), 'heads', len(heads), 'hair', len(hairs))
print('bin', len(raw) // 1024, 'KB gz', len(gz) // 1024, 'KB', {k: sum(map(len, v)) // 1024 for k, v in img.items()})
os.makedirs('../build', exist_ok=True)
json.dump(
    dict(h=H, bin=base64.b64encode(gz).decode(), img={k: [base64.b64encode(x).decode() for x in v] for k, v in img.items()}),
    open('../build/people.json', 'w'),
    separators=(',', ':'),
)
print('people.json', os.path.getsize('../build/people.json') // 1024, 'KB')
