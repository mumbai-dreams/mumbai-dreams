"""joins the pictures of pr_play.js: python3 build/pr_sheet2.py columns width"""

import json, cv2, numpy as np, sys, os

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/shots/'
J = json.load(open(D + 'c/list.json'))
c, w = int(sys.argv[1]), int(sys.argv[2])
T = []
for i, q in enumerate(J['L']):
    a = cv2.imread(D + 'c/%02d.png' % i)
    if a is None:
        continue
    a = cv2.resize(a, (w, round(a.shape[0] * w / a.shape[1])), interpolation=cv2.INTER_AREA)
    cv2.putText(a, q, (6, 16), 0, 0.45, (0, 0, 200), 1, cv2.LINE_AA)
    T.append(a)
while len(T) % c:
    T.append(np.full_like(T[0], 90))
cv2.imwrite(D + J['out'], np.concatenate([np.concatenate(T[i : i + c], 1) for i in range(0, len(T), c)], 0), [cv2.IMWRITE_JPEG_QUALITY, 88])
print(D + J['out'], len(T))
