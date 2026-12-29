"""The loading screen: real pictures of the game, one sentence of the story each, a thin line that fills.
python3 build/load_page.py [FOLDER]    FOLDER (build/load) holds station wall garage debt rani bazaar fort, each as .avif (or .jpg, .png); a picture can bring its own
                                       place line, sentence and focus point: NAME.json {"at": "60% 40%", "w": [english, hindi, marathi], "t": [[two lines], [..], [..]]}
  -> build/posters.html   the first picture and the small player, goes into the page at {{POSTERS}}
  -> build/pack/load.json the other pictures as text, beside the page
python3 build/load_page.py --tpl FILE  puts style and elements into an older index.tpl.html (exact old pieces, stops when one is missing)"""

import base64, json, os, re, sys

D = os.path.dirname(os.path.abspath(__file__)) + '/'
U = lambda s: re.sub(r'@(-?[\d.]+)', lambda m: f'calc(var(--u)*{m.group(1)})', s)
F = '"Barlow Condensed","Teko","Baloo 2",sans-serif'
# the first one is always shown first and lies in the page. Place and hour, the sentence in two lines; English, Hindi, Marathi. at: which point of the picture stays in sight in every window shape, go: which way it drifts
P = [
    dict(
        k='station',
        at='54% 44%',
        go=-1,
        w=['Churchgate, evening rush', 'चर्चगेट, शाम की भीड़', 'चर्चगेट, संध्याकाळची गर्दी'],
        t=[
            ['Millions come home on the evening local.', 'For one of them it took five years.'],
            ['शाम की लोकल से लाखों लोग घर लौटते हैं।', 'उनमें से एक को पाँच साल लगे।'],
            ['संध्याकाळच्या लोकलने लाखो लोक घरी परततात.', 'त्यातल्या एकाला पाच वर्षं लागली.'],
        ],
    ),
    dict(
        k='wall',
        at='62% 38%',
        go=1,
        w=['Marine Drive, a quarter past six', 'मरीन ड्राइव, सवा छह बजे', 'मरीन ड्राइव्ह, सव्वासहा'],
        t=[
            ['Mumbai gives everyone a dream.', 'Then it sends them the bill.'],
            ['मुंबई हर किसी को एक सपना देती है।', 'फिर उसका बिल भेजती है।'],
            ['मुंबई प्रत्येकाला एक स्वप्न देते.', 'मग त्याचं बिल पाठवते.'],
        ],
    ),
    dict(
        k='garage',
        at='58% 44%',
        go=-1,
        w=['Rathod Motors, first rain', 'राठोड मोटर्स, पहली बारिश', 'राठोड मोटर्स, पहिला पाऊस'],
        t=[
            ['His father left the light on for the whole lane.', 'Somebody has to pay for it now.'],
            ['उसके पिता पूरी गली के लिए बत्ती जलती छोड़ते थे।', 'अब उसका बिल किसी को तो भरना है।'],
            ['त्याचे वडील अख्ख्या गल्लीसाठी दिवा चालू ठेवायचे.', 'आता त्याचं बिल कुणीतरी भरायलाच हवं.'],
        ],
    ),
    dict(
        k='debt',
        at='90% 50%',
        go=1,
        w=[
            'Outside Marine Lines station, ten to seven',
            'मरीन लाइन्स स्टेशन के बाहर, सात बजने में दस',
            'मरीन लाईन्स स्टेशनबाहेर, सातला दहा कमी',
        ],
        t=[
            ['Arjun comes home with ₹2,500.', 'The debt was here first.'],
            ['अर्जुन ₹2,500 लेकर घर लौटा है।', 'क़र्ज़ उससे पहले पहुँच चुका था।'],
            ['अर्जुन ₹2,500 घेऊन घरी परतलाय.', 'कर्ज त्याच्या आधीच पोचलं होतं.'],
        ],
    ),
    dict(
        k='rani',
        at='56% 46%',
        go=1,
        w=['Marine Drive, half past eight', 'मरीन ड्राइव, साढ़े आठ बजे', 'मरीन ड्राइव्ह, साडेआठ'],
        t=[
            ["His father’s old cab is called Rani.", 'She starts when she feels like it.'],
            ['पिता की पुरानी टैक्सी का नाम रानी है।', 'मन हो, तभी चालू होती है।'],
            ['वडिलांच्या जुन्या टॅक्सीचं नाव राणी.', 'मूड असला, तरच सुरू होते.'],
        ],
    ),
    dict(
        k='bazaar',
        at='50% 46%',
        go=-1,
        w=['The bazaar, after ten', 'बाज़ार, रात दस के बाद', 'बाजार, रात्री दहानंतर'],
        t=[
            ['His father wrote down everyone who owed him.', 'Then he crossed their names out.'],
            ['जिस-जिस पर उधार था, उसके पिता ने सबका नाम लिखा।', 'फिर एक-एक नाम काट दिया।'],
            ['ज्यांच्याकडे उधारी होती, त्यांची नावं त्याच्या वडिलांनी लिहिली.', 'मग एकेक नाव खोडून टाकलं.'],
        ],
    ),
    dict(
        k='fort',
        at='56% 48%',
        go=1,
        w=['Fort, near midnight', 'फ़ोर्ट, आधी रात के आसपास', 'फोर्ट, मध्यरात्रीच्या सुमारास'],
        t=[
            ['In this city a whole house can disappear.', 'All it needs is a stamp.'],
            ['इस शहर में पूरा मकान ग़ायब हो सकता है।', 'बस एक मुहर चाहिए।'],
            ['या शहरात अख्खं घर गायब होऊ शकतं.', 'फक्त एक शिक्का पुरतो.'],
        ],
    ),
]
CSS = U(
    '''/* loading: real pictures of the game, one sentence each (posters.html, made by build/load_page.py). --u = one unit of a picture 1096 high */
#load{--u:max(.6px,min(100vw/1360,100vh/1096));--m:max(@64,(100vw - 197vh)/2);background:#05060c;z-index:9;overflow:hidden;color:#fff;font-family:FF;-webkit-font-smoothing:antialiased}#load .lp{position:absolute;inset:-5%;opacity:0;will-change:transform,opacity}#load .lp img{display:block;width:100%;height:100%;object-fit:cover}
#load .ls{position:absolute;inset:0;background:linear-gradient(0deg,rgba(5,6,14,.93) 0,rgba(5,6,14,.66) 24%,rgba(5,6,14,0) 58%),linear-gradient(180deg,rgba(5,6,14,.46) 0,rgba(5,6,14,0) 22%)}#load .ln{position:absolute;left:var(--m);top:@52;font:400 @34/1 "Anton",FF;letter-spacing:.30em;text-shadow:0 @1 @14 rgba(0,0,0,.5)}
#load .lt{position:absolute;left:var(--m);right:var(--m);bottom:@144;will-change:opacity}#load .lpl{display:block;font:600 @23/1.2 FF;letter-spacing:.16em;text-transform:uppercase;color:#ffcf73;margin-bottom:@16;text-shadow:0 @1 @10 rgba(0,0,0,.6)}#load .lst{margin:0;font:600 @47/1.12 FF;letter-spacing:.005em;text-shadow:0 @2 @18 rgba(0,0,0,.55)}#load .lst i{display:block;font-style:normal}#load.dv .lpl{letter-spacing:.03em;font-size:@27}#load.dv .lst{font-size:@52;line-height:1.16}
#load .track{position:absolute;left:var(--m);right:var(--m);bottom:@98;height:max(2px,@3);background:rgba(255,255,255,.22)}#load #bar{height:100%;width:0;background:#ffb62e;transition:width .4s}
#lmsg,#ltip{position:absolute;bottom:@52;font:500 @21/1.3 FF;letter-spacing:.03em}#lmsg{left:var(--m);color:rgba(255,255,255,.62)}#ltip{right:var(--m);max-width:62%;text-align:right;color:rgba(255,255,255,.84)}#load.dv #lmsg,#load.dv #ltip{font-size:@24}@media(max-width:760px){#ltip{display:none}}
'''
).replace('FF', F)
HTML = '''<div id="load" class="scr on"><div id="lpp" aria-hidden="true"></div><div class="ls" aria-hidden="true"></div><div class="ln">MUMBAI DREAMS</div><div class="track"><div id="bar"></div></div><div id="lmsg">Loading</div><div id="ltip"></div>{{POSTERS}}</div>'''
JS = '''/* The loading screen. A picture comes slowly closer while its sentence stands below. The next one is laid over it out of sight, unpacked and painted; only then it comes up, and the old one goes when the new one covers it.
   Nothing is ever empty in between: only opacity and transform move, which the graphics thread does alone while the game is busy loading. If the next picture is not ready, the present one stays */
(function(){var L=document.getElementById('load'),B=document.getElementById('lpp'),E=document.getElementById('bar'),R=E.parentNode,T=%s,n=T.length,STAY=7600,live=1,busy=0,cur=null,at=0,wait=[],got={},calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ui=0,next=0,now=0;
try{ui={hi:1,mr:2}[(JSON.parse(localStorage.getItem('kaali-peeli.set'))||{}).ui]||0}catch(e){}if(ui)L.classList.add('dv');
/* the first picture is always the same, it lies in the page; the others take turns from start to start */try{next=(+localStorage.getItem('mumbai-dreams.poster')||0)%%(n-1)}catch(e){}for(var i=0;i<n-1;i++)wait.push(1+(next+i)%%(n-1));
/* shortly before the game opens nothing changes any more */function late(){return parseFloat(E.style.width)>=92}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function show(i,im){var p=T[i],d=el('div','lp'),w=el('div','lt'),s=el('p','lst'),old=cur;im.alt='';im.style.objectPosition=p.at;d.appendChild(im);w.appendChild(el('span','lpl',p.w[ui]));p.t[ui].forEach(function(l){s.appendChild(el('i','',l))});w.appendChild(s);
d.style.opacity=w.style.opacity=old?'.001':'1';B.appendChild(d);L.insertBefore(w,R);if(!calm)d.animate([{transform:'scale(.93) translateX('+-.7*p.go+'%%)'},{transform:'scale(1) translateX('+.7*p.go+'%%)'}],{duration:15000,fill:'both'});
if(!old){cur={d:d,w:w};at=performance.now();return}
requestAnimationFrame(function(){requestAnimationFrame(function(){if(!live)return;if(late()){d.remove();w.remove();busy=0;return}
var f=d.animate([{opacity:0},{opacity:1}],{duration:1100,fill:'both',easing:'ease-in-out'});w.animate([{opacity:0},{opacity:1}],{duration:700,delay:250,fill:'both',easing:'ease-in-out'});old.w.animate([{opacity:1},{opacity:0}],{duration:800,fill:'both',easing:'ease-in'});
now=i;wait.splice(wait.indexOf(i),1);wait.push(i);cur={d:d,w:w};at=performance.now();try{localStorage.setItem('mumbai-dreams.poster',i%%(n-1))}catch(e){}
f.onfinish=function(){d.style.opacity=w.style.opacity='1';old.d.remove();old.w.remove();busy=0}})})}
function tick(){if(!live||busy||!cur||performance.now()-at<STAY||late())return;var i=wait.find(function(k){return k!==now&&got[k]&&got[k]!=='-'});if(i===undefined)return;busy=1;var im=got[i];(im.decode?im.decode():Promise.resolve()).then(function(){if(live)show(i,im)},function(){got[i]='-';busy=0})}
/* the other pictures: a file beside the page, or a block further down in it. One is unpacked at a time, the next one to be shown first */
function fetch_(){var t=0;(function look(){if(!live)return;var g=window.GRAB&&window.PACKS&&PACKS.load?GRAB('load'):document.getElementById('a:load')&&Promise.resolve(document.getElementById('a:load').textContent);if(!g){if(t++<600)setTimeout(look,500);return}
g.then(function(s){var J=typeof s==='string'?JSON.parse(s):s,Q=wait.slice();(function one(){if(!live||!Q.length)return;var i=Q.shift(),im=new Image();im.decoding='sync';im.src=J[T[i].k];(im.decode?im.decode():new Promise(function(r){im.onload=r})).then(function(){got[i]=im},function(){got[i]='-'}).then(function(){setTimeout(one,300)})})()}).catch(function(){})})()}
var I=setInterval(tick,200);window.LOADPIC=function(u){var im=new Image();im.decoding='sync';im.src=u;show(0,im);fetch_()};
/* the game is there: give the memory back */new MutationObserver(function(){if(live&&!L.classList.contains('on')){live=0;clearInterval(I);setTimeout(function(){B.textContent='';got={}},1000)}}).observe(L,{attributes:true,attributeFilter:['class']})})();'''


def pics(folder):
    out = {}
    for p in P:
        f = next((q for q in (os.path.join(folder, p['k'] + e) for e in ('.avif', '.jpg', '.png')) if os.path.exists(q)), None)
        assert f, 'no picture ' + p['k'] + ' in ' + folder
        out[p['k']] = ({'avif': 'avif', 'jpg': 'jpeg', 'png': 'png'}[f.rsplit('.', 1)[1]], open(f, 'rb').read())
    return out


def edits(t):
    a = t.index('/* loading: painted posters')
    b = t.index('/* title: words and one card')
    E = [(t[a:b], CSS)]
    a = t.index('<div id="load"')
    b = t.index('<canvas id="c"')
    E.append((t[a:b], HTML + '\n'))
    for o, w in (
        ('#together .go{font:700', '#together .tg_ .go{font:700'),
        ('#together .go:hover{background:#ffdf9a}', '#together .tg_ .go:hover{background:#ffdf9a}'),
        (
            '<h2>आभार</h2><div class="tabs"></div><button class="go alt x" id="crback"',
            '<h2 data-t>Credits</h2><div class="tabs"></div><button class="go alt x" id="crback"',
        ),
    ):
        assert t.count(o) == 1, o
        E.append((o, w))
    return E


if __name__ == '__main__':
    A = sys.argv[1:]
    if A and A[0] == '--tpl':
        s = open(A[1], encoding='utf8').read()
        E = edits(s)
        for o, w in E:
            assert s.count(o) == 1
            s = s.replace(o, w)
        open(A[1], 'w', encoding='utf8').write(s)
        print(A[1], len(s), 'characters; style', len(CSS))
        sys.exit()
    F = A[0] if A else D + 'load'
    for p in P:
        f = os.path.join(F, p['k'] + '.json')
        if os.path.exists(f):
            p.update(json.load(open(f, encoding='utf8')))
    I = pics(F)
    T = [{k: p[k] for k in ('k', 'at', 'go', 'w', 't')} for p in P]
    uri = lambda k: 'data:image/' + I[k][0] + ';base64,' + base64.b64encode(I[k][1]).decode()
    open(D + 'posters.html', 'w', encoding='utf8').write(
        '<script>' + JS % json.dumps(T, ensure_ascii=False, separators=(',', ':')) + "LOADPIC('" + uri(P[0]['k']) + "')</script>"
    )
    json.dump({p['k']: uri(p['k']) for p in P[1:]}, open(D + 'pack/load.json', 'w'))
    print(
        'posters.html',
        os.path.getsize(D + 'posters.html') // 1024,
        'KB, pack/load.json',
        os.path.getsize(D + 'pack/load.json') // 1024,
        'KB',
    )
