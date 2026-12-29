"""python3 build/build.py out/site/index.html [code put before three.js]     one file with everything in it
SPLIT=1 python3 build/build.py out/split/index.html                       the page, and the big data beside it in assets/ (the owner's page: no file above 32 MiB)
LITE=1: without people, vehicles and animals"""

import glob, sys, os, json

r = lambda p: open(p, encoding='utf8').read()
js = '\n'.join(r(f) for f in sorted(glob.glob('src/[0-9][0-9]*_*.js')))
# COMPACT=<path of esbuild>: the same code without spaces and remarks, a third smaller to load; names stay as they are
if os.environ.get('COMPACT'):
    import subprocess

    js = subprocess.run(
        [os.environ['COMPACT'], '--minify-whitespace', '--charset=utf8', '--legal-comments=none', '--loader=js', '--log-level=error'],
        input=js,
        capture_output=True,
        text=True,
        check=True,
    ).stdout
L = os.environ.get('LITE')
SPLIT = os.environ.get('SPLIT')
OUT = sys.argv[1]
pre = sys.argv[2] if len(sys.argv) > 2 else ''
if L:
    js = js.replace('boot().catch(', r('build/lite_stub.js') + '\nboot().catch(')
P = {'veh-data': 'build/veh.json', 'an-data': 'build/animals.json', 'pdata': 'build/people.json'}
# one file: the story's people keep their older, lighter figures; their own heads (near_*.json) lie only beside the split page
if not L:
    P.update(
        {
            os.path.basename(f).rsplit('.', 1)[0]: f
            for f in sorted(glob.glob('build/pack/*.*'))
            if SPLIT or os.environ.get('NEAR') or not os.path.basename(f).startswith('near_')
        }
    )
FILE = lambda k: {'veh-data': 'vehicles', 'an-data': 'animals', 'pdata': 'people'}.get(k, k) + '.json'
head = blocks = ''
size = {}
if SPLIT:
    D = os.path.join(os.path.dirname(OUT) or '.', 'assets')
    os.makedirs(D, exist_ok=True)
    for f in glob.glob(D + '/*'):
        os.remove(f)
    for k, f in P.items():
        t = r(f)
        t = t if f.endswith('.json') else json.dumps(t)
        open(D + '/' + FILE(k), 'w', encoding='utf8').write(t)
        size[k] = len(t.encode())
    # fetching begins with the first line of the page; three tries, then the start says what is wrong
    head = (
        '<script>window.PACKS='
        + json.dumps(
            {k: {'u': 'assets/' + FILE(k), 'n': size[k], 'j': 0 if P[k].endswith('.json') else 1} for k in P}, separators=(',', ':')
        )
        + ''';window.GRABBED={};window.GRAB=(()=>{const M={},wait=m=>new Promise(r=>setTimeout(r,m));async function get(id){const p=PACKS[id];for(let k=0;;k++){try{const r=await fetch(p.u);if(!r.ok)throw new Error(r.status);const R=r.body&&r.body.getReader?r.body.getReader():null;let t;if(R){const D=new TextDecoder(),L=[];GRABBED[id]=0;for(;;){const q=await R.read();if(q.done)break;GRABBED[id]+=q.value.length;L.push(D.decode(q.value,{stream:true}))}L.push(D.decode());t=L.join('')}else t=await r.text();if((R?GRABBED[id]:t.length)<p.n*.98)throw new Error('short');GRABBED[id]=p.n;return p.j?JSON.parse(t):t}catch(e){if(k>2)throw e;await wait(700*(k+1))}}}return id=>M[id]||(M[id]=get(id))})();for(const k of ['pdata','veh-data','an-data'])if(PACKS[k])GRAB(k).catch(()=>{});</script>'''
    )
else:
    for k, f in P.items():
        t = '{}' if L else r(f)
        assert '</script' not in t, f
        blocks += f'<script id="{k if k in ("veh-data","an-data","pdata") else "a:"+k}" type="{"application/json" if f.endswith(".json") else "text/plain"}">{t}</script>\n'
t = r('src/index.tpl.html')
for k in ('HEAD', 'BLOCKS'):
    assert t.count('{{' + k + '}}') == 1, k
out = (
    t.replace('{{FONTS}}', r('build/fonts.css'))
    .replace('{{POSTERS}}', r('build/posters.html'))
    .replace('{{THREE}}', (pre + ';' if pre else '') + r('build/three.bundle.js').replace('</script', '<\\/script'))
    .replace('{{HEAD}}', head)
    .replace('{{BLOCKS}}', blocks)
    .replace('{{DATA}}', r('map/data.json'))
    .replace('{{CONFIG}}', r('src/config.js'))
    .replace('{{JS}}', js.replace('</script', '<\\/script'))
)
open(OUT, 'w', encoding='utf8').write(out)
print(
    OUT, len(out.encode()) // 1024, 'KB; own code', len(js) // 1024, 'KB' + (''.join(f'; {FILE(k)} {n//1024} KB' for k, n in size.items()))
)
