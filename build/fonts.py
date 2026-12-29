import re, base64, subprocess, glob

src = ''.join(open(f, encoding='utf8').read() for f in sorted(glob.glob('src/*.js')) + glob.glob('src/*.html') + glob.glob('src/*.css'))
dev = ''.join(sorted({c for c in src if '\u0900' <= c <= '\u097f'} | set('\u200c\u200d')))
lat = ''.join(chr(i) for i in range(32, 127)) + '·₹–—−’‘“”•…é×©→←↑↓\u00a0'
F = 'build/node_modules/@fontsource/'
jobs = [
    ('Yatra One', 400, F + 'yatra-one/files/yatra-one-latin-400-normal.woff2', lat, 'U+0020-02FF,U+2000-20FF'),
    ('Yatra One', 400, F + 'yatra-one/files/yatra-one-devanagari-400-normal.woff2', dev, 'U+0900-097F,U+200C-200D'),
    ('Baloo 2', 700, F + 'baloo-2/files/baloo-2-latin-700-normal.woff2', lat, 'U+0020-02FF,U+2000-20FF'),
    ('Baloo 2', 700, F + 'baloo-2/files/baloo-2-devanagari-700-normal.woff2', dev, 'U+0900-097F,U+200C-200D'),
    ('Baloo 2', 500, F + 'baloo-2/files/baloo-2-latin-500-normal.woff2', lat, 'U+0020-02FF,U+2000-20FF'),
    ('Baloo 2', 500, F + 'baloo-2/files/baloo-2-devanagari-500-normal.woff2', dev, 'U+0900-097F,U+200C-200D'),
    ('Khand', 700, F + 'khand/files/khand-latin-700-normal.woff2', lat, 'U+0020-02FF,U+2000-20FF'),
]
css = '/* Fonts embedded under the SIL Open Font License 1.1: Yatra One (c) Catherine Leigh Schmidt; Baloo 2 (c) The Baloo 2 Project Authors; Khand (c) Indian Type Foundry */\n'
for fam, w, p, txt, ur in jobs:
    out = 'build/tmp.woff2'
    subprocess.run(
        ['pyftsubset', p, '--text=' + txt, '--layout-features=*', '--flavor=woff2', '--output-file=' + out, '--no-hinting'], check=True
    )
    if (
        fam == 'Yatra One'
    ):  # its own rules for Marathi leave out most joined letters (रे, र्च, त्मा fall apart on a page in Marathi): the general rules serve both languages
        from fontTools.ttLib import TTFont

        f = TTFont(out)
        for tag in ('GSUB', 'GPOS'):
            if tag in f:
                for s in f[tag].table.ScriptList.ScriptRecord:
                    s.Script.LangSysRecord = [r for r in s.Script.LangSysRecord if r.LangSysTag.strip() != 'MAR']
                    s.Script.LangSysCount = len(s.Script.LangSysRecord)
        f.flavor = 'woff2'
        f.save(out)
    b = base64.b64encode(open(out, 'rb').read()).decode()
    print(fam, w, len(b) // 1024, 'KB')
    css += f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:block;unicode-range:{ur};src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
open('build/fonts.css', 'w').write(css)
