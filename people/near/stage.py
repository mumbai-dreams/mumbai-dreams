"""Arjun put together and kept on the disk: python3 stage.py head | parts | body | hair works those parts out again. load() gives them back.
Everything from the start: hero_tex.py, stage.py head, stage.py parts, hero_shirt.py, hero_body_tex.py, stage.py body, stage.py hair, far.py, pack_hero.py
"""

import sys, os, time, resource

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = HERE + '/out/'
import numpy as np
from mesh import *


def bends(P, T, N):
    E, te, c = edges(T, len(P))
    d = P[E[:, 1]] - P[E[:, 0]]
    k = ((N[E[:, 1]] - N[E[:, 0]]) * d).sum(1) / np.maximum((d * d).sum(1), 1e-10)
    H = np.zeros(len(P))
    n = np.zeros(len(P))
    np.add.at(H, E[:, 0], k)
    np.add.at(H, E[:, 1], k)
    np.add.at(n, E.reshape(-1), 1)
    H /= np.maximum(n, 1)
    for _ in range(6):
        S = np.zeros_like(H)
        np.add.at(S, E[:, 0], H[E[:, 1]])
        np.add.at(S, E[:, 1], H[E[:, 0]])
        H = 0.5 * H + 0.5 * S / np.maximum(n, 1)
    return np.clip(0.45 + np.maximum(H, 0) * 0.0085, 0.45, 1.6)


def lids(B, C, R=0.018):
    xs = np.linspace(-0.0125, 0.0125, 26)
    up = []
    lo = []
    for x in xs:
        y = np.linspace(-0.012, 0.012, 241)
        O = np.stack([np.full(241, C[0] + x), C[1] + y, np.full(241, 0.2)], 1)
        t, i = B.rays(O, [0, 0, -1.0], 0, 0.2)
        op = (0.2 - t) < C[2] + np.sqrt(np.maximum(R * R - x * x - y * y, 0))
        up.append(y[op].max() * 1000 if op.sum() > 4 else np.nan)
        lo.append(y[op].min() * 1000 if op.sum() > 4 else np.nan)
    up, lo = np.array(up), np.array(lo)
    ok = ~np.isnan(up)
    return np.polyfit(xs[ok] * 1000, up[ok], 3)[::-1], np.polyfit(xs[ok] * 1000, lo[ok], 3)[::-1]


def do_head():
    from hero_head import head

    M, U, inn = head()
    A = loop(loop(M, 0.6))
    N = normals(A)
    w = wedge(A)
    B = BVH(A['P'], A['T'])
    ao, _ = B.shade(A['P'], N, 96, 0.0010, 0.16)
    p = A['P']
    thin = np.maximum(
        ((np.abs(p[:, 0]) > 0.066) & (p[:, 1] > 1.61) & (p[:, 1] < 1.73) & (p[:, 2] < 0.05)) * 1.0,
        np.exp(-(((p - [0, 1.648, 0.135]) / [0.02, 0.012, 0.02]) ** 2).sum(1)),
    )
    fu, fl = lids(B, [0.032, 1.6861, 0.0941])
    np.savez(
        OUT + 'head.npz',
        P=A['P'],
        T=A['T'],
        U=A['U'],
        N=N,
        X=np.stack([ao, bends(A['P'], A['T'], N), thin, thin * 0], 1),
        wv=w['v'],
        wuv=w['uv'],
        wt=w['t'],
        fu=fu,
        fl=fl,
        W=A['W'],
        names=np.array(M['names']),
        K=A['K'],
    )
    np.savez(OUT + 'control.npz', **{k: v for k, v in M.items() if k in ('P', 'T', 'U', 'W', 'K')})


def do_parts():
    """trunk, vest, hems, legs and boots as points, before the shirt is hung on him"""
    from hero_body import parts

    O = parts()
    np.savez(
        OUT + 'body_parts.npz',
        **{k + '.' + a: np.asarray(v[a]) for k, v in O.items() if isinstance(v, dict) for a in ('P', 'T', 'U', 'K', 'W', 'N') if a in v},
        **{'hem%d.%s' % (i, a): h[a] for i, h in enumerate(O['hems']) for a in h},
        names=np.array(O['names']),
        rest=O['rest']
    )


def do_hair():
    from hero_hair import make

    Z = np.load(OUT + 'head.npz')
    S, sk = make(dict(P=Z['P'], T=Z['T'], U=Z['U']), Z['N'])
    D = {}
    for n, s in S.items():
        for k, v in s.items():
            D[n + '.' + k] = np.asarray(v)
    np.savez(OUT + 'hair.npz', **D)


def pit(P):
    """a hollow below the arm: when an arm reaches forward the shirt is drawn tight there, and the ribs would come through it"""
    s = np.sign(P[:, 0])
    g = np.exp(-(((np.abs(P[:, 0]) - 0.207) / 0.036) ** 2) - ((P[:, 2] + 0.014) / 0.060) ** 2 - ((P[:, 1] - 1.280) / 0.040) ** 2)
    return g[:, None] * np.stack([-0.0195 * s, np.full(len(P), 0.006), np.zeros(len(P))], 1)


def do_body():
    """all that is not head and hair, ready for the card: points, normals, picture coordinates, soft shade"""
    B = np.load(OUT + 'body_parts.npz')
    S = np.load(OUT + 'shirt.npz')
    H = dict(np.load(OUT + 'head.npz'))
    L = {}
    M = dict(P=B['skin_head.P'], T=B['skin_head.T'], U=B['skin_head.U'], K=B['skin_head.K'], W=B['skin_head.W'])
    w = wedge(M)
    q, t, b_ = BVH(H['P'], H['T']).near(M['P'], 0.05)
    X0 = (H['X'][H['T'][t]] * b_[..., None]).sum(1)
    H.update(P=M['P'], T=M['T'], U=M['U'], N=B['skin_head.N'], W=M['W'], K=M['K'], X=X0, wv=w['v'], wuv=w['uv'], wt=w['t'])
    np.savez(OUT + 'head.npz', **H)
    # skin under the shirt draws back a little, softly towards the edges, so that it never comes through the cloth when he turns his head
    from scipy.spatial import cKDTree

    B = {k: B[k] for k in B.files}
    cl = BVH(np.concatenate([S['shirt.P']]), S['shirt.T'])
    PH, NH, PT, NT = H['P'], H['N'], B['trunk.P'], B['trunk.N']
    PT = PT + pit(PT)
    A = np.concatenate([PH, PT])
    An = np.concatenate([NH, NT])
    hi = A[:, 1] > 1.36
    cov = np.zeros(len(A))
    t_, _i = cl.rays(A[hi] - An[hi] * 0.004, An[hi], 0, 0.024)
    cov[hi] = (t_ < 0.0239) * 1.0
    kt = cKDTree(A[hi])
    near = kt.query_ball_point(A[hi], 0.011)
    c2 = np.array([cov[hi][q].mean() for q in near])
    c2 = np.array([c2[q].mean() for q in near])
    full = np.zeros(len(A))
    full[hi] = c2
    A = A - An * (0.0055 * np.clip(full * 1.5, 0, 1))[:, None]
    H['P'] = A[: len(PH)]
    B['trunk.P'] = A[len(PH) :]
    np.savez(OUT + 'head.npz', **H)
    print('skin drawn back under the shirt: %d points, up to %.1f mm' % ((full > 0.05).sum(), 5.5 * np.clip(full * 1.5, 0, 1).max()))

    def put(name, P, T, U=None, N=None, W=None, kind=0):
        L[name] = dict(
            P=np.asarray(P, float),
            T=np.asarray(T),
            U=np.zeros((len(T), 3, 2)) if U is None else U,
            N=normals(dict(P=np.asarray(P, float), T=T)) if N is None else N,
            W=W,
            K=np.full(len(T), kind),
        )

    put('trunk', B['trunk.P'], B['trunk.T'], B['trunk.U'], B['trunk.N'], B['trunk.W'])
    V_ = S if 'vest.P' in S.files else B
    put('vest', V_['vest.P'], V_['vest.T'], V_['vest.U'], None, V_['vest.W'])
    hs = [k[:-2] for k in B if k.startswith('hem') and k.endswith('.P')]
    J = join([dict(P=B[h + '.P'], T=B[h + '.T'], U=B[h + '.U'], K=B[h + '.K'], W=B[h + '.W']) for h in hs], 1e6)
    put('hems', J['P'], J['T'], J['U'], None, J['W'])
    for k in ('legs', 'boots'):
        put(k, B[k + '.P'], B[k + '.T'], B[k + '.U'], None, B[k + '.W'])
    put('shirt', S['shirt.P'], S['shirt.T'], S['shirt.U'] * 4.4, None, S['shirt.W'])
    xs = sorted([k[:-2] for k in S.files if k[0] == 'x' and k.endswith('.P')], key=lambda k: int(k[1:]))
    g = lambda k: dict(P=S[k + '.P'], T=S[k + '.T'], U=S[k + '.U'], K=S[k + '.K'], W=S[k + '.W'])
    J = [g(k) for k in xs]
    bs = BVH(S['shirt.P'], S['shirt.T'])
    ns = normals(dict(P=S['shirt.P'], T=S['shirt.T']))
    for j in J:  # every added piece shows its right side outwards
        q, t, w_ = bs.near(j['P'], 0.3)
        n_ = (ns[S['shirt.T'][t]] * w_[..., None]).sum(1)
        h = ((j['P'] - q) * n_).sum(1)
        o_ = h > np.percentile(h, 55)
        e = (normals(j)[o_] * n_[o_]).sum(1).mean()
        if e < 0:
            j['T'] = j['T'][:, [0, 2, 1]]
            j['U'] = j['U'][:, [0, 2, 1]]
    A = [j for j in J if j['K'][0] == 1]
    Bt = [j for j in J if j['K'][0] == 2]
    cat = lambda A: dict(
        P=np.concatenate([a['P'] for a in A]),
        T=np.concatenate([a['T'] + o for a, o in zip(A, np.cumsum([0] + [len(a['P']) for a in A]))]),
        U=np.concatenate([a['U'] for a in A]),
        W=np.concatenate([a['W'] for a in A]),
    )
    a = cat(A)
    put('trim', a['P'], a['T'], a['U'], None, a['W'])
    a = cat(Bt)
    put('buttons', a['P'], a['T'], a['U'], None, a['W'])
    put('chain', S['chain.P'], S['chain.T'])
    put('kada', S['kada.P'], S['kada.T'])
    put('rag', S['rag.P'], S['rag.T'], S['rag.U'])
    allP = [H['P']] + [m['P'] for m in L.values()]
    allT = [H['T']] + [m['T'] for m in L.values()]
    o = np.cumsum([0] + [len(p) for p in allP])
    b = BVH(np.concatenate(allP), np.concatenate([t + q for t, q in zip(allT, o)]))
    D = {}
    sel = [0] + [i + 1 for i, k in enumerate(L) if k not in ('chain', 'kada', 'rag')]
    o2 = np.cumsum([0] + [len(allP[i]) for i in sel])
    bs_ = BVH(
        np.concatenate([allP[i] for i in sel]), np.concatenate([allT[i] + q for i, q in zip(sel, o2)])
    )  # chain and ring move: they darken the skin by their live shadow, not by a baked one
    for n, m in L.items():
        m['_v'] = []
        two = n in ('shirt', 'trim', 'rag')
        ao, _ = (bs_ if n in ('trunk', 'vest') else b).shade(
            m['P'], m['N'], 48 if len(m['P']) > 9000 else 72, 0.0022 if n in ('shirt', 'trim') else 0.0015, 0.28
        )
        ai = b.shade(m['P'], -m['N'], 40, 0.0022, 0.28)[0] if two else ao
        T = m['T'].reshape(-1)
        U = m['U'].reshape(-1, 2)
        q = np.round(np.c_[T, U * 16384]).astype(np.int64)
        _, f, i = np.unique(q, axis=0, return_index=True, return_inverse=True)
        v = T[f]
        D.update(
            {
                n + '.P': m['P'][v].astype(np.float32),
                n + '.N': m['N'][v].astype(np.float32),
                n + '.uv': U[f].astype(np.float32),
                n + '.T': i.reshape(-1, 3),
                n + '.ao': np.stack([ao[v], ai[v]], 1).astype(np.float32),
            }
        )
        if m['W'] is not None:
            D[n + '.W'] = m['W'][v].astype(np.float32)
    # what the shirt takes from the light on the neck
    X = H['X'].copy()
    X[:, 0] = bs_.shade(H['P'], H['N'], 96, 0.0010, 0.18)[0]
    D['headX'] = X
    D['names'] = B['names']
    D['rest'] = B['rest']
    np.savez(OUT + 'body.npz', **D)
    print({n: len(D[n + '.T']) for n in L})


def load():
    Z = np.load(OUT + 'head.npz')
    H = np.load(OUT + 'hair.npz') if os.path.exists(OUT + 'hair.npz') else {}
    S = {}
    for k in getattr(H, 'files', []):
        n, q = k.split('.')
        S.setdefault(n, {})[q] = H[k] if H[k].ndim else float(H[k])
    return Z, S


if __name__ == '__main__':
    t = time.time()
    c = time.process_time()
    for a in sys.argv[1:] or ('head', 'hair'):
        globals()['do_' + a]()
        print(
            a,
            'done, %.1f s of work, %.0f s by the clock' % (time.process_time() - c, time.time() - t),
            resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024,
            'MB',
            flush=True,
        )
