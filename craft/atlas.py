"""Where each piece of a craft's skin sits on its painted sheet. The game reads the same table (R in 12d_craftdata.js) and paints into it, in metres."""

S = 2048.0
# name: x, y of the top left corner in pixels, pixels per metre, a0 = metres at the left edge, b1 = metres at the top edge, w, h in pixels
HELI = {
    'cab': (4, 4, 400, -1.72, 1.46, 1736, 1020),
    'boom': (4, 1030, 400, -6.52, 0.60, 1936, 440),
    'cowl': (4, 1476, 368, -2.46, 1.10, 1300, 404),
    'fin': (1312, 1476, 370, -6.92, 2.86, 568, 566),
    'text': (4, 1884, 400, 0, 0.40, 1300, 160),
    'panel': (1744, 4, 700, 0, 0.94, 300, 660),
    'stab': (1744, 668, 320, 0, 0.95, 300, 304),
    'misc': (1884, 1476, 400, 0, 1.40, 160, 560),
    'blade': (1948, 1030, 88, 0, 5.1, 96, 440),
}


def at(R, n):
    x, y, D, a0, b1, w, h = R[n]

    def f(a, b):
        return ((x + min(max((a - a0) * D, 0.8), w - 0.8)) / S, (y + min(max((b1 - b) * D, 0.8), h - 0.8)) / S)

    return f


SPEED = {
    'side': (4, 4, 318, -2.95, 1.06, 2036, 344),
    'deck': (4, 356, 318, -2.95, 1.24, 2036, 790),
    'bottom': (4, 1154, 318, -2.95, 1.10, 2036, 356),
    'transom': (4, 1518, 318, -1.18, 0.86, 752, 430),
    'text': (764, 1518, 372, 0, 0.38, 720, 144),
    'dash': (764, 1670, 640, 0, 0.42, 560, 270),
    'cowl': (1492, 1518, 520, -3.55, 1.36, 540, 460),
}
LAUNCH = {
    'side': (4, 4, 150, -6.7, 2.05, 2036, 330),
    'bottom': (4, 340, 150, -6.7, 1.0, 2036, 330),
    'fascia': (4, 676, 214, 0, 0.36, 2036, 80),
    'name': (4, 764, 380, 0, 0.44, 1000, 170),
    'cab': (1012, 764, 330, -1.0, 1.16, 680, 390),
    'plate': (4, 942, 400, 0, 0.40, 640, 164),
}
