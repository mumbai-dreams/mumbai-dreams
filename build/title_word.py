"""python3 build/title_word.py : the outlines of the big word of the title, MUMBAI (Anton) and मुंबई (Teko Devanagari 700), as short text for src/19t_title.js.
Height 1000 = the capitals (Latin) or everything from the headline's top to the foot of the letters (Devanagari). Every shape: 'outer|hole|hole', points x,y one after the other
"""

import sys, os, math, tempfile

D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, D)
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely import set_precision
import hb

TOL = 0.35  # how far a straight piece may lie off the curve, in units of 1/2000 of the letters' height


def flat(cmds, ox, oy, k):
    """glyph outline -> list of closed rings; a curve becomes as many straight pieces as its bend needs"""
    R = []
    p = None
    r = []

    def q2(a, b, c):
        n = max(1, math.ceil(math.sqrt(math.hypot(a[0] - 2 * b[0] + c[0], a[1] - 2 * b[1] + c[1]) * k / (4 * TOL))))
        for i in range(1, n + 1):
            t = i / n
            yield ((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1])

    for op, a in cmds:
        if op == 'moveTo':
            r = [a[0]]
            p = a[0]
        elif op == 'lineTo':
            r.append(a[0])
            p = a[0]
        elif op == 'qCurveTo':
            pts = list(a)
            if pts[-1] is None:  # a ring of nothing but off-curve points
                pts = pts[:-1]
                s = ((pts[-1][0] + pts[0][0]) / 2, (pts[-1][1] + pts[0][1]) / 2)
                r = [s]
                p = s
                pts.append(s)
            for i in range(len(pts) - 1):
                b = pts[i]
                c = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                r.extend(q2(p, b, c))
                p = c
        elif op in ('closePath', 'endPath'):
            if len(r) > 2:
                R.append([((x + ox) * k, (y + oy) * k) for x, y in r])
            r = []
        else:
            raise SystemExit('unknown ' + op)
    return R


def rings_to_shape(R):
    """TrueType fills by winding: outer rings one way round, holes the other"""
    A = lambda r: sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r))) / 2
    if not R:
        return None
    big = max(R, key=lambda r: abs(A(r)))
    s = 1 if A(big) > 0 else -1
    pos = [Polygon(r).buffer(0) for r in R if A(r) * s > 0]
    neg = [Polygon(r).buffer(0) for r in R if A(r) * s < 0]
    g = unary_union(pos)
    return g.difference(unary_union(neg)) if neg else g


def polys(g):
    return [g] if g.geom_type == 'Polygon' else [p for p in g.geoms if p.geom_type == 'Polygon' and p.area > 2]


def word(path, text, apart):
    """apart: every letter a shape of its own (so the gaps can grow with the window); else one body, as the headline joins them"""
    f = TTFont(path)
    f.flavor = None
    q = tempfile.mktemp('.ttf')
    f.save(q)
    L = hb.Font(q).shape(text)
    os.remove(q)
    order = f.getGlyphOrder()
    gs = f.getGlyphSet()
    G = []
    x = 0
    for g, adv, dx, dy in L:
        pen = DecomposingRecordingPen(gs)
        gs[order[g]].draw(pen)
        G.append((x + dx, dy, pen.value))
        x += adv
    B = [rings_to_shape(flat(v, ox, oy, 1)) for ox, oy, v in G]
    y0 = min(b.bounds[1] for b in B if b) if not apart else 0
    y1 = max(b.bounds[3] for b in B if b)
    k = 2000 / (y1 - y0)
    B = [rings_to_shape(flat(v, ox, oy - y0, k)) for ox, oy, v in G]
    B = [b for b in B if b]
    if not apart:
        B = [unary_union(B)]
    x0 = min(b.bounds[0] for b in B)
    out = []
    n = 0
    for b in B:
        for p in polys(b.simplify(0.12)):
            rr = []
            for ring in [p.exterior] + list(p.interiors):
                c = [(round(x - x0), round(y)) for x, y in ring.coords[:-1]]
                c = [c[i] for i in range(len(c)) if c[i] != c[i - 1]]
                n += len(c)
                rr.append(','.join(f'{x},{y}' for x, y in c))
            out.append((B.index(b), '|'.join(rr)))
    w = max(b.bounds[2] for b in B) - x0
    print(
        text, 'width/height %.3f' % (w / 2000), len(out), 'shapes', n, 'points', 'foot of the capitals at', 0 if apart else round(-y0 * k)
    )
    return {'w': round(w), 'n': len(B), 's': out}


if __name__ == '__main__':
    E = word(D + '/fonts_title/anton-latin-400-normal.woff2', 'MUMBAI', 1)
    H = word(D + '/fonts_title/teko-devanagari-700-normal.woff2', 'मुंबई', 0)
    js = (
        "const TMW = {\n"
        + ',\n'.join(
            f"  {k}: {{ w: {v['w']}, n: {v['n']}, s: [{', '.join(f'[{i}, {chr(39)}{t}{chr(39)}]' for i, t in v['s'])}] }}"
            for k, v in (('en', E), ('dv', H))
        )
        + "\n};\n"
    )
    open(D + '/title_word.js', 'w', encoding='utf8').write(js)
    print('title_word.js', len(js), 'bytes')
