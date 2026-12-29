import sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pr_ink import *


def sheet(names, out, views=(0.45, 2.7), cols=10, zoom=1.0, ty=0.95, K=0.36, half=95):
    T = []
    for n in names:
        S = Scene()
        S.people(n)
        R = []
        for a in views:
            cam = Cam((math.sin(a) * 6, 1.25, math.cos(a) * 6), (0, ty, 0), 19 / zoom, K=K)
            B = S.draw(cam)
            d = nrm(cam.R[0] * -0.6 + np.array([0, 0.8, 0]) - cam.R[2] * 0.7)
            k = np.maximum((B['N'] * d).sum(-1), 0)
            L = np.clip(B['alb'] ** 0.45 * (0.35 + 0.75 * k), 0, 1)
            im = B['full'](L.astype(np.float32), 0.93).reshape(B['H'], B['W'])
            c = B['W'] // 2
            R.append(im[:, c - half : c + half])
        im = np.concatenate(R, 1)
        im = (im * 255).astype(np.uint8)
        im = np.ascontiguousarray(im)
        cv2.putText(im, n, (4, 12), 0, 0.42, 0, 1, cv2.LINE_AA)
        T.append(im)
    while len(T) % cols:
        T.append(np.full_like(T[0], 240))
    cv2.imwrite(
        D + 'shots/' + out,
        np.concatenate([np.concatenate(T[i : i + cols], 1) for i in range(0, len(T), cols)], 0),
        [cv2.IMWRITE_JPEG_QUALITY, 88],
    )


if __name__ == '__main__':
    import glob

    N = sorted(os.path.basename(f)[:-4] for f in glob.glob(RAW + '*.tri') if not os.path.basename(f).startswith('t_'))
    pre = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] else None
    N = [n for n in N if not pre or any(n.startswith(p) for p in pre)]
    k = int(sys.argv[3]) if len(sys.argv) > 3 else 10
    sheet(N, sys.argv[2] if len(sys.argv) > 2 else 'sheet.jpg', cols=k)
    print(len(N), N)
