"""python3 build/fonts_title.py : the lettering of the title, cut down to the letters it needs, added at the end of build/fonts.css (run it after build/fonts.py; running it twice does no harm).
Barlow Condensed 500 600 700 and Teko 600 700 (Devanagari) from build/fonts_title/, all under the SIL Open Font License 1.1. Anton for the two words of the name alone: the loading screen needs it from the first moment (all its letters come later with src/03a_fonts.js)
"""

import base64, subprocess, os, glob, re

D = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(D, 'fonts_title')
os.chdir(os.path.dirname(D))
src = ''.join(open(f, encoding='utf8').read() for f in sorted(glob.glob('src/*.js')) + glob.glob('src/*.html') if '03a_' not in f)
dev = ''.join(sorted({c for c in src if '\u0900' <= c <= '\u097f'} | set('०१२३४५६७८९\u200c\u200d')))
lat = ''.join(chr(i) for i in range(32, 127)) + '·–—−’‘“”•…é×©\u00a0'
L = 'U+0020-02FF,U+2000-20B8,U+20BA-20FF'
jobs = (
    [('Anton', 400, 'anton-latin-400-normal.woff2', 'MUMBAI DREAMS', 'U+0020,U+0041-0042,U+0044-0045,U+0049,U+004D,U+0052-0053,U+0055')]
    + [('Barlow Condensed', w, f'barlow-condensed-latin-{w}-normal.woff2', lat, L) for w in (500, 600, 700)]
    + [('Barlow Condensed', w, f'teko-devanagari-{max(600, w)}-normal.woff2', '₹', 'U+20B9') for w in (600, 700)]
    + [('Teko', w, f'teko-devanagari-{w}-normal.woff2', dev, 'U+0900-097F,U+200C-200D') for w in (600, 700)]
)
css = '/* title */ /* Anton (c) The Anton Project Authors, Barlow Condensed (c) The Barlow Project Authors, Teko (c) The Teko Project Authors, SIL Open Font License 1.1 */\n'
tot = 0
for fam, w, f, txt, ur in jobs:
    o = os.path.join(D, 'tmp_t.woff2')
    subprocess.run(
        [
            'pyftsubset',
            os.path.join(S, f),
            '--text=' + txt,
            '--layout-features=' + ('*' if 'teko' in f and len(txt) > 1 else 'kern,liga'),
            '--flavor=woff2',
            '--no-hinting',
            '--desubroutinize',
            '--output-file=' + o,
        ],
        check=True,
    )
    b = base64.b64encode(open(o, 'rb').read()).decode()
    os.remove(o)
    tot += len(b)
    print(fam, w, ur, len(b) // 1024, 'KB')
    css += f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:block;unicode-range:{ur};src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
p = 'build/fonts.css'
s = open(p, encoding='utf8').read()
s = re.sub(r'/\* title \*/.*?/\* end title \*/\n', '', s, flags=re.S)
open(p, 'w', encoding='utf8').write(s + css + '/* end title */\n')
print('title lettering', tot // 1024, 'KB')
