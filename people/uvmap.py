import sys

N = sys.argv[1:]
sys.argv = ['x']
sys.path.insert(0, '.')
import numpy as np, cv2, tex

R = []
for n in N:
    Z = np.load(f'npz/{n}.npz')
    uv, j, w, m, t = Z['uv0'], Z['j0'], Z['w0'], Z['m0'], Z['t0']
    col = tex.load(n, 'body_color')[..., :3]
    H = 640
    c = cv2.resize(col, (H, H))
    g = np.zeros((H, H, 3), np.uint8)
    pal = {
        'pel': (0, 200, 255),
        'tor': (255, 80, 80),
        'neck': (200, 200, 200),
        'head': (255, 255, 255),
        'uarm': (255, 0, 255),
        'farm': (160, 0, 200),
        'hand': (120, 120, 255),
        'leg': (80, 255, 80),
        'calf': (0, 140, 0),
        'foot': (0, 0, 255),
    }
    for tri in t[m[t[:, 0]] == 0]:
        P = np.stack([(uv[tri, 0] % 1.0001) * H, (1 - uv[tri, 1] % 1.0001) * H], 1)
        W = np.zeros(55)
        for v in tri:
            np.add.at(W, j[v], w[v])
        cv2.fillPoly(g, [np.round(P).astype(np.int32)], pal[tex.grp(int(W.argmax()))])
    mk = cv2.resize(cv2.imread(f'tex/{n}_body_m.png'), (H, H))
    hc = cv2.resize(cv2.imread(f'tex/{n}_head_c.png'), (H, H))
    R.append(np.hstack([c, g, mk, hc]))
cv2.imwrite('../shots/uvmap.jpg', np.vstack(R))
