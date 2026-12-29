"""a small page with the game's own renderer and nothing but a floor: python3 craft/studio.py  ->  build/studio.html"""

import glob, os

os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
r = lambda p: open(p, encoding='utf8').read()
js = '\n'.join(r(f) for f in sorted(glob.glob('src/[0-9][0-9]*_*.js')))
i = js.rindex('boot().catch')
js = js[:i] + r('craft/studio.js') + "\nstudio().catch(e => { console.error(e); showError(e.stack || String(e)); });"
t = r('src/index.tpl.html')
t = (
    t.replace('{{FONTS}}', r('build/fonts.css'))
    .replace('{{THREE}}', 'window.TESTING=1;window.STOP=1;' + r('build/three.bundle.js').replace('</script', '<\\/script'))
    .replace('{{PEOPLE}}', '{}')
    .replace('{{VEH}}', '{}')
    .replace('{{ANIMALS}}', '{}')
    .replace('{{DATA}}', r('map/data.json'))
    .replace('{{CONFIG}}', r('src/config.js'))
    .replace('{{JS}}', js.replace('</script', '<\\/script'))
)
open('build/studio.html', 'w', encoding='utf8').write(t)
print('studio', len(t) // 1024, 'KB')
