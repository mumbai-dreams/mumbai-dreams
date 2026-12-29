"""python3 build/title_pics.py FOLDER : build/pack/title.json, the real pictures of the game on the title's mission card (name -> AVIF as base64 text), 1000 x 515 each, as sharp as the card on a large screen"""

import base64, io, json, os, sys
from PIL import Image

S = sys.argv[1].rstrip('/') + '/'
D = os.path.dirname(os.path.abspath(__file__))
W, H = 1000, 515
# name: file, box in parts of the picture (left, top, right, bottom); the cut keeps the shape of the card
L = {
    'marine': ('marine0.jpg', (0, 0, 1, 1)),
    'bazaar': ('bazaar.jpg', (0.03, 0.06, 1, 1)),
    'station': ('csmt.jpg', (0.555, 0.06, 1, 0.5)),
    'taj': ('taj.jpg', (0, 0, 1, 1)),
    'night': ('night.jpg', (0.08, 0.14, 0.92, 1)),
    'rain': ('rain.jpg', (0.1, 0.1, 1, 1)),
    'auto': ('bg_auto.jpg', (0.02, 0.1, 0.98, 1)),
    'fort': ('bg_fort.jpg', (0.04, 0.1, 1, 1)),
    'gateway': ('bg_gateway.jpg', (0.1, 0.04, 0.92, 0.86)),
}
out = {}
os.makedirs(D + '/pack', exist_ok=True)
sheet = Image.new('RGB', (W // 2 * 3, H // 2 * 3))
for i, (n, (f, b)) in enumerate(L.items()):
    im = Image.open(S + f).convert('RGB')
    w, h = im.size
    x0, y0, x1, y1 = b[0] * w, b[1] * h, b[2] * w, b[3] * h
    a = W / H
    if (x1 - x0) / (y1 - y0) > a:
        k = (x1 - x0 - (y1 - y0) * a) / 2
        x0 += k
        x1 -= k
    else:
        k = (y1 - y0) - (x1 - x0) / a
        y0 += k * 0.55
        y1 -= k * 0.45
    q = im.resize((W, H), Image.LANCZOS, (x0, y0, x1, y1))
    o = io.BytesIO()
    q.save(o, 'AVIF', quality=52, speed=4)
    out[n] = base64.b64encode(o.getvalue()).decode()
    print(n, f, round(x1 - x0), 'x', round(y1 - y0), '->', len(o.getvalue()) // 1024, 'KB')
    sheet.paste(Image.open(io.BytesIO(o.getvalue())).convert('RGB').resize((W // 2, H // 2)), (i % 3 * W // 2, i // 3 * (H // 2)))
json.dump(out, open(D + '/pack/title.json', 'w'))
sheet.save(os.path.dirname(D) + '/out/title_pics.jpg', quality=85)
print('pack/title.json', os.path.getsize(D + '/pack/title.json') // 1024, 'KB')
