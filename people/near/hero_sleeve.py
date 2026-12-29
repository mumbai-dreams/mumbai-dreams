"""How the points of Arjun's shirt share the bones round shoulder, armpit and sleeve. Cloth that lies on the skin moves exactly as that skin does: a twentieth less, and the shoulder comes through as soon as the arm goes forward. Cloth that hangs free takes its share smoothly from what lies round it. (Below the arm the ribs draw back a little instead: pit in stage.py.)
python3 hero_sleeve.py    after hero_folds.py, before stage.py: changes the bones in out/shirt.npz. It starts from those that hero_folds.py wrote, so it may run again   (about 5 s, 250 MB)
"""

import sys, os, numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = HERE + '/out/'
from mesh import BVH, normals, edges, rims
from scipy import sparse as sp
from scipy.sparse.linalg import splu

nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
if __name__ == '__main__':
    B = np.load(OUT + 'body.npz', allow_pickle=True)
    Z = dict(np.load(OUT + 'shirt.npz', allow_pickle=True))
    P, T = Z['shirt.P'], Z['shirt.T']
    W0 = Z.get('shirt.W0', Z['shirt.W']).astype(float)
    Z['shirt.W0'] = W0.astype(np.float32)
    W = W0 / W0.sum(1, keepdims=True)
    n = len(P)
    # the skin, and the vest over it: both move alike
    Pt, Tt, Wt = B['trunk.P'], B['trunk.T'], B['trunk.W'] / B['trunk.W'].sum(1, keepdims=True)
    up = (Pt[Tt][:, :, 1] > 0.95).all(1) & (np.abs(Pt[Tt][:, :, 0]) < 0.46).all(1)
    Tt = Tt[up]
    body = BVH(Pt, Tt)
    q, t, b = body.near(P, 0.3)
    Ws = (Wt[Tt[t]] * b[..., None]).sum(1)
    d = np.linalg.norm(P - q, axis=1)
    Nc = normals(dict(P=P, T=T))
    Nt = normals(dict(P=Pt, T=Tt))
    ns = nz((Nt[Tt[t]] * b[..., None]).sum(1))
    agree = (Nc * ns).sum(1)
    x = np.abs(P[:, 0])
    here = sm(0.085, 0.125, x) * sm(1.00, 1.08, P[:, 1])  # shoulders, armpits, sleeves and the sides below them
    on = np.where((d < 0.0165) & (agree > 0.35), 1 - sm(0.0115, 0.0165, d), 0.0) ** 2 * 60
    hold = (1 - here) ** 2 * 60 + 2e-3 * (here < 1)  # how firmly a point keeps to the skin, and to the bones it had
    E, _, _ = edges(T, n)
    L = sp.coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr()
    deg = np.asarray(L.sum(1)).ravel()
    K = sp.diags(deg) - L
    S = sp.diags(1 / np.maximum(deg, 1)) @ K
    A = S.T @ S * 0.6 + K * 0.02 + sp.diags(on + hold)
    col = np.flatnonzero((W.sum(0) + Ws.sum(0)) > 1e-3)
    f = splu(A.tocsc())
    X = np.zeros_like(W)
    X[:, col] = f.solve(on[:, None] * Ws[:, col] + hold[:, None] * W[:, col])
    X = np.clip(X, 0, None)
    X /= X.sum(1, keepdims=True)
    new = W * (1 - here[:, None]) + X * here[:, None]
    ch = np.abs(new - W).sum(1) / 2
    print(
        'points on the skin %d, hanging free %d, bones changed by %.2f on average round the arms, %.2f at most'
        % ((on > 30).sum(), ((on < 1) & (here > 0.5)).sum(), ch[here > 0.5].mean(), ch.max())
    )
    Z['shirt.W'] = new.astype(np.float32)
    # hems, buttons and what else is sewn to the shirt go with the nearest cloth, as before
    s = BVH(P, T)
    cuff = [c for c in rims(T) if np.abs(P[c][:, 0]).min() > 0.15]
    for k in [k[:-2] for k in Z if k.endswith('.W') and k[0] == 'x']:
        X = Z[k + '.P']
        if (
            np.abs(X[:, 0]).min() > 0.15
        ):  # the turned edge of a sleeve belongs to the end of that sleeve, not to the side of the shirt next to it
            c = min(cuff, key=lambda c: np.linalg.norm(P[c].mean(0) - X.mean(0)))
            D2 = ((X[:, None] - P[c][None]) ** 2).sum(2)
            i = np.argsort(D2, 1)[:, :8]
            w = 1 / (np.take_along_axis(D2, i, 1) + 6e-6)
            w = (new[c][i] * (w / w.sum(1, keepdims=True))[..., None]).sum(1)
        else:
            q, t, b = s.near(X, 0.05)
            w = (new[T[t]] * b[..., None]).sum(1)
        old = Z.get(k + '.W0', Z[k + '.W']).astype(float)
        Z[k + '.W0'] = old.astype(np.float32)
        old = old / old.sum(1, keepdims=True)
        g = sm(0.085, 0.125, np.abs(X[:, 0]))[:, None]
        Z[k + '.W'] = (old * (1 - g) + w * g).astype(np.float32)
    for k in ('dent.trunk', 'dent.vest'):
        Z.pop(k, None)
    np.savez(OUT + 'shirt.npz', **Z)
