import cv2, numpy as np, glob, os

ns = [os.path.basename(f)[:-4] for f in sorted(glob.glob('npz/*.npz'))]
W = 190
R = -(-len(ns) // 5)
S = np.zeros((R * 2 * W, 5 * 2 * W, 3), np.uint8)
for i, n in enumerate(ns):
    for k, nn in enumerate(('body', 'head')):
        if not os.path.exists(f'tex/{n}_{nn}_m.png'):
            continue
        m = cv2.resize(cv2.imread(f'tex/{n}_{nn}_m.png'), (W, W))
        c = cv2.resize(cv2.imread(f'tex/{n}_{nn}_c.png'), (W, W))
        x = (i % 5) * 2 * W + k * W
        y = (i // 5) * 2 * W
        S[y : y + W, x : x + W] = c
        S[y + W : y + 2 * W, x : x + W] = m
    cv2.putText(S, n, ((i % 5) * 2 * W + 4, (i // 5) * 2 * W + 16), 0, 0.45, (80, 255, 255), 1)
cv2.imwrite('shots/masks.jpg', S)
