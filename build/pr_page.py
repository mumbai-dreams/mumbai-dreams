"""a small page with nothing but the prologue, for a look at it: python3 build/pr_page.py -> out/prologue.html   (VOICE=1: with the voice of the game, for pr_playear.js)
GAME = folder of a game that has 00c_assets.js, 03a_fonts.js and 19l_voice.js in src/ (this one, if nothing is said)
FILM=picture.jpg: with a stand-in for the first film, which takes over the last drawing; the picture lies below in place of the game"""

import os, base64

B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
G = os.environ.get('GAME', B).rstrip('/') + '/'
r = lambda p: open(p, encoding='utf8').read()
V = os.environ.get('VOICE')
F = os.environ.get('FILM')
STUB = """const PI=Math.PI,hyp=Math.hypot,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sat=x=>clamp(x,0,1),tune={volume:1},HOOK={draw:[],load:[],sim:[]},camera={position:{x:0,y:0,z:0},matrixWorld:{elements:Array.from({length:16},(_,i)=>i%5?0:1)}},PL={person:{o:{k:'m'}}},SET={voice:1},CAST={raghu:{f0:118,seed:7,rate:6},any:{}},SND={init(){},vol(){},suspend(){},volume:()=>.8};
"""  # what the voice maker of the game wants to find
FILMJS = """const PI=Math.PI,GAME={paused:false},HOOK={draw:[]},OPTIC={scissor:true},CINE={fade:0,S:null,shot:null,on:false},SCN={M01_train:{ink(S,sec){window.INKED=(window.INKED||[]).concat(sec)}}};document.body.insertAdjacentHTML('afterbegin','<style>#cine{position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden}#cine .bar{position:absolute;left:0;right:0;height:var(--bar);background:#000;transition:transform .5s cubic-bezier(.3,0,.1,1)}#cine .bar.t{top:0;transform:translateY(-102%)}#cine .bar.b{bottom:0;transform:translateY(102%)}.cine #cine .bar{transform:none}</style><img id="c" style="position:fixed;inset:0;width:100%;height:100%;object-fit:cover"><div id="cine"><div class="bar t"></div><div class="bar b"></div></div>');document.documentElement.style.setProperty('--bar',(100*Math.max(.092,(1-innerWidth/innerHeight/2.35)/2)).toFixed(2)+'vh');
function filmStep(dt){if(!CINE.S)return;CINE.fade=Math.max(0,CINE.fade-dt*4.2);if(!CINE.shot)CINE.shot={n:0};CINE.shot.n++;}
"""  # as much of the film engine of the game as the hand-over asks for
js = (
    '\n'.join(r(G + 'src/' + f) for f in ('00c_assets.js', '03a_fonts.js'))
    + '\n'
    + (STUB + r(G + 'src/19l_voice.js') + '\n' if V else '')
    + (FILMJS if F else '')
    + r(B + 'src/19u_inkstage.js')
    + '\n'
    + r(B + 'src/19v_prologue.js')
)
out = B + 'out/prologue' + ('_v' if V else '_f' if F else '') + '.html'
os.makedirs(B + 'out', exist_ok=True)
open(out, 'w', encoding='utf8').write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>'
    + r(B + 'build/fonts.css')
    + '</style><style>html,body{margin:0;height:100%;background:#333}</style></head><body><script>window.TESTING=1;window.ASSETS={prologue:'
    + repr(r(B + 'build/pack/prologue.txt'))
    + '};</script><script>'
    + js.replace('</script', '<\\/script')
    + '</script>'
    + (
        '<script>document.getElementById("c").src="data:image/'
        + F.rsplit('.', 1)[1].replace('jpg', 'jpeg')
        + ';base64,'
        + base64.b64encode(open(F, 'rb').read()).decode()
        + '"</script>'
        if F
        else ''
    )
    + '</body></html>'
)
print('page', os.path.getsize(out) // 1024, 'KB')
