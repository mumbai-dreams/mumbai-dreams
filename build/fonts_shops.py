"""Extra sign-writing faces for the shop boards, subset and packed into src/03a_fonts.js. All under the SIL Open Font License 1.1.
Reads the Devanagari letters actually used in src/, so run it again (after build/fonts.py) when boards get new words."""

import glob, base64, subprocess, os, tempfile
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst

G = '/usr/share/fonts/truetype/google-fonts'
O = G + '/ofl'
K = 'build/node_modules/@fontsource/khand/files'
T = tempfile.mkdtemp()
src = ''.join(open(f, encoding='utf8').read() for f in glob.glob('src/*.js') + glob.glob('src/*.html') if '03a_' not in f)
dev = ''.join(sorted({c for c in src if '\u0900' <= c <= '\u097f'} | set('०१२३४५६७८९\u200c\u200d')))
lat = ''.join(chr(i) for i in range(32, 127)) + '·₹–—’‘“”•é'
inst(TTFont(O + '/bitter/Bitter[wght].ttf'), {'wght': 800}).save(T + '/bitter.ttf')
inst(TTFont(G + '/Lora-Italic-Variable.ttf'), {'wght': 700}).save(T + '/lora.ttf')
jobs = [
    ('Anton', '400', 'normal', O + '/anton/Anton-Regular.ttf', lat, 0),
    ('Bitter', '800', 'normal', T + '/bitter.ttf', lat, 0),
    ('Board Italic', '700', 'italic', T + '/lora.ttf', lat, 0),
    ('Comic Relief', '700', 'normal', O + '/comicrelief/ComicRelief-Bold.ttf', lat, 0),
    ('Archivo Black', '400', 'normal', O + '/archivoblack/ArchivoBlack-Regular.ttf', lat, 0),
    ('Poppins', '700', 'normal', G + '/Poppins-Bold.ttf', lat, 0),
    ('Poppins', '700', 'normal', G + '/Poppins-Bold.ttf', dev, 1),
    ('Khand', '700', 'normal', K + '/khand-devanagari-700-normal.woff2', dev, 1),
]
# of the hundreds of joined letters in a Devanagari typeface the boards need about three hundred: ask the text shaper itself, and check every word afterwards
import re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
W = sorted(set(re.findall('[\u0900-\u097f\u200c\u200d]+', src)))


def needed(p):
    try:
        import hb
    except Exception as e:
        print('no HarfBuzz here, taking every joined letter:', e)
        return None
    q = T + '/full.ttf'
    f = TTFont(p)
    f.flavor = None
    f.save(q)
    F = hb.Font(q)
    N = f['maxp'].numGlyphs
    S = {g for w in W for g in F.steps(w) if g < N}
    o = T + '/try.ttf'
    subprocess.run(
        [
            'pyftsubset',
            q,
            '--text=' + dev,
            '--gids=' + ','.join(map(str, sorted(S))),
            '--no-layout-closure',
            '--retain-gids',
            '--layout-features=*',
            '--no-hinting',
            '--desubroutinize',
            '--output-file=' + o,
        ],
        check=True,
    )
    G = hb.Font(o)
    bad = [w for w in W if G.shape(w) != F.shape(w)]
    print(len(S), 'glyphs,', len(W), 'words,', len(bad), 'look different')
    return None if bad else S


out = []
tot = 0
for fam, w, st, p, txt, d in jobs:
    S = needed(p) if d else None
    o = T + '/x.woff2'
    subprocess.run(
        ['pyftsubset', p, '--text=' + txt]
        + (['--gids=' + ','.join(map(str, sorted(S))), '--no-layout-closure'] if S else [])
        + ['--layout-features=' + ('*' if d else 'kern,liga'), '--flavor=woff2', '--no-hinting', '--desubroutinize', '--output-file=' + o],
        check=True,
    )
    b = base64.b64encode(open(o, 'rb').read()).decode()
    tot += len(b)
    print(fam, w, 'dev' if d else 'latin', len(b) // 1024, 'KB')
    out.append(f"  ['{fam}', '{w}', '{st}', '{'U+0900-097F,U+200C-200D' if d else 'U+0020-02FF,U+2000-20FF'}', '{b}']")
open('src/03a_fonts.js', 'w', encoding='utf8').write(
    """/* ============================================================
   03a  MORE LETTERING for the shop boards: Anton, Bitter, Lora, Comic Relief, Archivo Black, Poppins and Khand,
        all under the SIL Open Font License 1.1 (each (c) its project authors). Made by build/fonts_shops.py
   ============================================================ */
const SIGNFONTS = [
"""
    + ',\n'.join(out)
    + """
];
/* ready before the first board is painted; boards painted too early are done again (03c) */
const signFonts = { ok: false, p: null }; signFonts.p = Promise.all(SIGNFONTS.map(([f, weight, style, unicodeRange, d]) => { try { const x = new FontFace(f, 'url(data:font/woff2;base64,' + d + ')', { weight, style, unicodeRange }); return x.load().then(q => { document.fonts.add(q); }, () => { }); } catch (e) { return null; } })).then(() => { signFonts.ok = true; SIGNFONTS.length = 0; });
"""
)
print('total', tot // 1024, 'KB; letters', dev)
