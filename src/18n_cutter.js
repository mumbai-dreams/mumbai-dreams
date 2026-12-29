/* ============================================================
   18n  THE CUTTING TABLE (for people put together from parts): Arjun can wear any man's body from the crowd, and what is
        printed, woven or stitched on it is painted by the graphics card into his own picture. Patterns are laid out on the body
        itself, not on the flat picture, so checks run round the arm and stripes meet at the seams
   ============================================================ */
const CUT = {
  C: null,
  N: null,
  M: null,
  hc: null,
  hn: null,
  hm: null,
  on: ['', ''],
  key: ['', ''],
  sc: null,
  rt: null,
  seq: 0,
  im: {},
  gfx: {},
  buf: null,
};
const PRINTX = { plain: 0, checks: 1, stripes: 2, pin: 3, dots: 4, goa: 5, buti: 6, bandhani: 7, jersey: 8, zari: 9, hoops: 10, camo: 11 },
  PANTX = { plain: 0, pin: 1, denim: 2, checks: 3, track: 4, faded: 5 },
  SHOEN = { canvas: 1, runner: 2, leathers: 3, kolhapuri: 4, hawai: 5, gum: 6 };
const CUTV = `precision highp float; in vec4 position4,aN4,aJ,aW; in vec2 uv; uniform vec2 uO; out vec3 P,N; out vec2 U,A; void main(){ P=position4.xyz*6.2564e-5; N=aN4.xyz; U=uv; A=vec2(0.); for(int i=0;i<4;i++){ float j=aJ[i],w=aW[i]; if(j>6.5&&j<9.5||j>29.5&&j<44.5) A.x+=w; if(j>10.5&&j<13.5||j>44.5) A.y+=w; } gl_Position=vec4(uv*2.-1.+uO,0.,1.); }`;
const CUTF = `precision highp float; precision highp int; in vec3 P,N; in vec2 U,A; out vec4 o; uniform sampler2D tB,tM,tG; uniform vec3 uA,uB,uC,uL,uL2,uSk,uCap,uHair,uSh[4]; uniform int uPr,uLp,uSo,uHd,uGr,uMk,uShv; uniform vec2 uHem;
float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
vec2 h2(vec2 p){ return vec2(h1(p),h1(p+17.7)); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float ln(float x,float w){ float f=abs(fract(x-.5)-.5),a=max(fwidth(x),1e-4)*.8; return 1.-smoothstep(w-a,w+a,f); }
float dsc(float d,float r){ float a=max(fwidth(d),1e-4); return 1.-smoothstep(r-a,r+a,d); }
float st1(float x){ return clamp(x,0.,1.); }
/* cloth measured on the body: x metres round the arm or the trunk, y metres along it */
vec2 lay(out float t){ if(A.x+A.y>.5){ int i=A.x>A.y?0:2; vec3 a=uSh[i],d=normalize(uSh[i+1]-a),q=P-a; t=dot(q,d); vec3 r=q-d*t,e1=normalize(vec3(0.,0.,1.)-d*d.z),e2=cross(d,e1); return vec2(atan(dot(r,e2),dot(r,e1))*.058,t); } t=-1.; return vec2(atan(P.x,P.z+.012)*.165,P.y); }
vec3 flower(vec2 p,vec3 c){ vec2 g=p/.088; for(int l=0;l<2;l++) for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 i=floor(g)+vec2(x,y); vec2 r=h2(i+float(l)*9.); vec2 q=g-i-.5-(r-.5)*.8; float a=atan(q.y,q.x)+r.x*6.28,d=length(q); if(l==0){ float lf=.50*pow(abs(sin(a*1.5)),5.); c=mix(c,uC*(.75+.5*st1(d*2.)),dsc(d-lf,0.)*step(.03,lf)); } else { float R=(.20+.13*r.y)*(.60+.40*pow(abs(cos(a*2.5)),.7)); c=mix(c,mix(uB,uB*.5,smoothstep(.1,.9,1.-d/max(R,.01))*.7),dsc(d-R,0.)); c=mix(c,vec3(.95,.70,.10),dsc(d,.045)); } } return c; }
/* close to the neck: collar and band */ float neck(){ return max(smoothstep(1.505,1.508,P.y),(1.-smoothstep(.088,.090,length(P.xz-vec2(0.,-.005))))*step(1.40,P.y)); }
vec3 weave(int k,vec2 p,float t,vec3 c){
 if(k==1){ float s=.058; c=mix(c,uB,.55*ln(p.x/s,.24)); c=mix(c,uB,.55*ln(p.y/s,.24)); c=mix(c,uC,.8*ln(p.x/s+.5,.035)); c=mix(c,uC,.8*ln(p.y/s+.5,.035)); }
 else if(k==2) c=mix(c,uB,ln(p.x/.026,.21));
 else if(k==3) c=mix(c,uB,.75*ln(p.x/.018,.055));
 else if(k==4){ vec2 q=p/.034; q.x+=.5*mod(floor(q.y),2.); c=mix(c,uB,dsc(length(fract(q)-.5),.20)); }
 else if(k==5) c=flower(p,c);
 else if(k==6){ vec2 q=p/.050; q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q)-.5; f.x*=mod(floor(q.x)+floor(q.y),2.)*2.-1.; /* a small mango, the block printer's favourite */ float b=length(f-vec2(0.,-.06))-.17+.10*smoothstep(-.1,.28,f.y),cur=length(f-vec2(.10,.17))-.055; c=mix(c,uB,dsc(min(b,cur),0.)); c=mix(c,uA,dsc(length(f-vec2(0.,-.08)),.085)); c=mix(c,uC,dsc(length(f-vec2(0.,-.08)),.045)); }
 else if(k==7){ vec2 q=p/.022; float in_=step(abs(fract(p.x/.132)-.5)+abs(fract(p.y/.132)-.5),.44),d=length(fract(q)-.5); c=mix(c,uB,in_*(dsc(d,.30)-dsc(d,.12))); }
 else if(k==8){ /* cricket jersey: side panels, piping, collar */ if(t<0.){ float w=1.-smoothstep(1.25,1.33,P.y); c=mix(c,uB,smoothstep(.125,.131,abs(P.x))*w); c=mix(c,uC,(1.-smoothstep(.0025,.004,abs(abs(P.x)-.128)))*w); c=mix(c,uB,neck()); } else { c=mix(c,uB,smoothstep(.135,.138,t)); c=mix(c,uC,1.-smoothstep(.003,.0045,abs(t-.128))); } }
 else if(k==9){ /* gold thread at the neck, down the front, at cuffs and hem */ vec3 z=mix(uB,uB*.5,ln(p.x/.010+ln(p.y/.010,.25)*.5,.22)); float w=0.; if(t<0.){ if(P.z>0.) w=max(w,(1.-smoothstep(.016,.018,abs(P.x)))*smoothstep(1.20,1.203,P.y)); w=max(w,neck()); w=max(w,1.-smoothstep(uHem.x+.030,uHem.x+.033,P.y)); } else w=smoothstep(uHem.y-.030,uHem.y-.027,t); vec2 q=p/.040; q.x+=.5*mod(floor(q.y),2.); c=mix(c,mix(c,uB,.7),dsc(abs(fract(q.x)-.5)+abs(fract(q.y)-.5),.10)); c=mix(c,z,w); }
 else if(k==10) c=mix(c,uB,ln((t<0.?P.y:t)/.074,.25));
 else if(k==11){ float a=ns(p*26.),b=ns(p*31.+7.),d=ns(p*44.+3.); c=mix(c,uB,smoothstep(.50,.53,a)); c=mix(c,uC,smoothstep(.60,.63,b)); c=mix(c,c*.35,smoothstep(.72,.74,d)); }
 return c; }
vec3 legs(int k){ float s=sign(P.x+1e-5),yk=st1(P.y/.9); vec2 q=vec2(P.x-s*mix(.116,.095,yk),P.z-mix(-.004,.004,yk)); float a=atan(q.x*s,q.y),x=a*.085; vec3 c=uL;
 if(k==1) c=mix(c,uL2,.75*ln(x/.018,.05)); else if(k==3){ c=mix(c,uL2,.6*ln(x/.042,.16)); c=mix(c,uL2,.6*ln(P.y/.042,.16)); }
 else if(k==4){ float m=abs(a-1.5708); c=mix(c,uL2,1.-smoothstep(.17,.19,m)); c=mix(c,uL,1.-smoothstep(.02,.03,m)); }
 else if(k==2||k==5){ /* denim: twill, wash, copper stitching on the outer seam, turned hem */ float tw=ns(vec2(x*900.+P.y*900.,(x-P.y)*160.)),f=k==5?1.:.55,wash=exp(-pow(a/.75,2.))*(smoothstep(.40,.62,P.y)*(1.-smoothstep(.72,.90,P.y))+.6*exp(-pow((P.y-.47)/.06,2.))); c*=.80+.40*tw; c=mix(c,vec3(.52,.60,.68),wash*.42*f*(.7+.6*ns(P.xy*60.))); float m=abs(abs(a-1.5708)*.085-.0045); c=mix(c,vec3(.55,.27,.07),(1.-smoothstep(.0008,.0016,m))*step(.35,fract(P.y/.0085))); c*=1.-.35*(1.-smoothstep(.004,.012,abs(P.y-.105))); }
 return c; }
vec3 shoes(vec3 b){ vec2 q=vec2(abs(P.x)-.112,P.z),d=vec2(.227,.974); float al=dot(q,d),la=q.x*d.y-q.y*d.x,y=P.y,up=N.y,l=dot(b,vec3(.33)),sh=clamp(.62+l*5.,.55,1.25),line; vec3 c=b;
 if(uSo==1||uSo==2){ bool r=uSo==2; vec3 u=r?vec3(.60,.035,.022):vec3(.74,.72,.66),so=r?vec3(.84,.84,.82):vec3(.80,.78,.70); c=u*sh; if(r) c=mix(c,vec3(.84),step(.45,abs(N.x))*ln(clamp((al+y*.9-.045)/.05,-1.4,1.6),.17)*smoothstep(.03,.034,y)*(1.-smoothstep(.075,.08,y))); else { c=mix(c,so*sh,smoothstep(.128,.131,al)); c=mix(c,vec3(.10,.20,.42),.9*(1.-smoothstep(.0008,.0018,abs(al-.1295)))); }
  float lace=step(.45,up)*step(.035,al)*step(al,.115)*step(y,.12); c=mix(c,vec3(.05),lace*(1.-smoothstep(.017,.019,abs(la)))*.75); c=mix(c,vec3(.86,.85,.80),lace*ln(al/.0145,.17)*(1.-smoothstep(.023,.025,abs(la)))); float e=r?.036:.029; c=mix(so*(.85+.3*l),c,smoothstep(e-.0015,e,y)); if(!r) c=mix(c,vec3(.10,.20,.42),1.-smoothstep(.0015,.0026,abs(y-.022))); else c=mix(c,vec3(.60,.035,.022),1.-smoothstep(.001,.002,abs(y-.017))); if(y<.004) c=vec3(.10); }
 else if(uSo==3){ c=vec3(.19,.070,.028)*clamp(.45+l*9.,.4,1.9); c=mix(c,vec3(.05,.018,.01),.8*(1.-smoothstep(.0008,.002,abs(al-.118-.35*la*la*30.)))*step(.2,up)); c=mix(vec3(.022,.016,.013),c,smoothstep(.018,.020,y)); float lace=step(.5,up)*step(.045,al)*step(al,.095); c=mix(c,vec3(.03),lace*ln(al/.013,.16)*(1.-smoothstep(.016,.018,abs(la)))); }
 else if(uSo==6){ c=vec3(.028,.033,.030)*clamp(.6+l*6.,.6,1.8); c=mix(vec3(.55,.47,.20),c,smoothstep(.024,.026,y)); }
 else if(uSo>3){ /* a bare foot, toes, then the straps */ c=uSk*(.80+.35*st1(up))*(.92+.16*ns(P.xz*90.)); float toe=step(.128,al)*step(.1,up); c*=1.-.55*toe*ln((la+.004)/.0155,.09); c=mix(c,uSk*1.35+.05,toe*smoothstep(.166,.170,al)*(1.-smoothstep(.184,.187,al))*(1.-ln((la+.004)/.0155,.26))*.6); vec3 so=uSo==5?vec3(.72,.76,.78):vec3(.20,.085,.032),sc=uSo==5?vec3(.035,.13,.44):vec3(.26,.105,.038); c=mix(so,c,smoothstep(.0175,.019,y)); if(uSo==5) c=mix(c,sc,1.-smoothstep(.001,.002,abs(y-.0095)));
  if(uSo==5){ float v=abs(la-.004)-(.142-al)*.42; line=(1.-smoothstep(.0055,.007,abs(v)))*step(.035,al)*step(al,.146); c=mix(c,sc,line*smoothstep(.02,.024,y)); } else { line=smoothstep(.066,.068,al)*(1.-smoothstep(.108,.110,al)); vec3 lt=mix(sc,vec3(.62,.42,.16),ln(la/.0085,.20)*.55*step(.074,al)*step(al,.102)); lt=mix(lt,vec3(.55,.06,.03),1.-smoothstep(.004,.005,abs(al-.088))); c=mix(c,lt,line*smoothstep(.02,.024,y)); c=mix(c,sc,(1.-smoothstep(.006,.0075,abs(la+.010)))*step(.106,al)*step(al,.140)*step(.1,up)); } }
 return c; }
void main(){ vec3 b=pow(texture(tB,U).rgb,vec3(2.2)),m=texture(tM,U).rgb,c=b; float f=max(0.,1.-m.r-m.g-m.b);
 if(uHd>0){ /* the head: cap cloth and hair */ bool cap=(U.y>.70&&U.x>.19||U.y<.24&&(U.x<.30||U.x>.69))&&length(vec3(abs(P.x),P.yz)-vec3(.0334,1.6916,.1095))>.026; float l=dot(b,vec3(.3,.59,.11)); if(uShv>0&&U.y<.63){ /* a clean shave: cheek skin over moustache and goatee, the lips left alone */ float ax=abs(U.x-.5),w=smoothstep(.345,.353,U.y)*(1.-smoothstep(.505,.522,U.y))*(1.-smoothstep(0.,.016,ax-mix(.098,.168,smoothstep(.40,.47,U.y)))); w=max(w,smoothstep(.2,.6,f)*step(.41,U.y)*step(ax,.21)*step(U.y,.61)); w*=smoothstep(.90,1.10,length((U-vec2(.5,.4045))/vec2(.055,.0195))); vec3 k=pow(texture(tB,vec2(.5+(U.x<.5?-1.:1.)*(.120+ax*.20),.330+(U.y-.345)*.20)).rgb,vec3(2.2)); k*=mix(vec3(.94),vec3(.70,.73,.74),smoothstep(.40,.50,U.y)); c=b=mix(b,k,w); m=mix(m,vec3(0.,0.,1.),smoothstep(.1,.5,w)); f=max(0.,1.-m.r-m.g-m.b); }
 if(uHd==4&&(cap||U.y<.63)){ /* his own short hair: the crown of the cap sunk onto the skull, and a hairline drawn on the forehead, temples and nape */ vec3 q=P-vec3(.012,1.80,-.030); float a=atan(q.x,q.z),r=length(q.xz)+max(0.,-q.y)*.6,st=ns(vec2(a*46.+ns(vec2(a*9.,r*30.))*2.,r*26.))*.6+ns(vec2(a*110.,r*60.))*.4; float w=atan(P.x,P.z-.01),aw=abs(w),ly=1.7445-.034*smoothstep(.55,1.02,aw)-.012*smoothstep(1.4,1.6,aw)-.110*smoothstep(1.75,2.25,aw)+(ns(vec2(w*22.,P.y*50.))-.5)*.013+(ns(vec2(w*90.,P.y*90.))-.5)*.007; float k=cap?1.:smoothstep(ly-.0005,ly+.003,P.y),kc=cap?1.:smoothstep(ly-.008,ly-.003,P.y); vec3 hc=(uHair.r>=0.?uHair:vec3(.020,.017,.015))*(.45+1.5*st*st); if(uMk==1){ o=vec4(max(uHair.r>=0.?f:0.,k),0.,m.b*(1.-k),1.); return; } if(uMk==2){ vec3 n=texture(tB,U).rgb; o=vec4(mix(n,vec3(.5+.30*(st-.5),.5,1.),k),1.); return; } c=mix(c,hc,kc); if(uHair.r>=0.) c=mix(c,hc*1.2,f*(1.-kc)); } else if(uHd>1&&cap){ float k=uHd==3?clamp(l/.42,.25,1.6):clamp(.55+l*16.,.5,1.7); c=uCap*k; } else if(uHair.r>=0.&&!cap&&!(U.x<.32&&U.y>.63)) c=mix(b,uHair*(.35+min(l,.2)*7.),f*step(.02,1.-m.b)); if(uMk==2){ o=vec4(uHd>1&&cap&&uHd<4?texture(tB,U).rgb:texture(tB,U).rgb,1.); return; } if(uMk>0){ if(uHd>1&&cap) m=vec3(1.,0.,0.); else if(uHair.r>=0.&&!cap&&!(U.x<.32&&U.y>.63)) m.r=f; o=vec4(m,1.); return; } o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); return; }
 float t; vec2 p=lay(t); if(m.r>.02){ vec3 w=weave(uPr,p,t,uA); if(uGr>0&&t<0.){ /* a picture on the chest, or a name on the back */ vec2 g=vec2(P.x/.27+.5,(P.y-1.135)/.27); bool fr=N.z>.1&&P.z>0.,bk=N.z<-.1&&P.z<0.; if((uGr==1||uGr==3)&&fr||uGr>1&&bk){ if(bk) g.x=1.-g.x; if(uGr==3) g.x=g.x*.5+(bk?.5:0.); if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.){ vec4 q=texture(tG,vec2(g.x,1.-g.y)); w=mix(w,pow(q.rgb,vec3(2.2)),q.a); } } } c=mix(c,b*2.*w,m.r); }
 if(m.g>.02) c=mix(c,b*2.*legs(uLp),m.g); float sz=uSo>0&&P.y<.134?smoothstep(.45,.75,1.-m.r-m.g):0.; if(sz>0.) c=mix(c,shoes(b),sz); if(uMk>0){ if(sz>.5) m=vec3(0.); o=vec4(m,1.); return; }
 o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`;
/* ---- the table itself ---- */
/* the pictures pass by here while the people load; only the men's are kept, still packed */
{
  const ts = texStack;
  texStack = async function (list, size, srgbF, one) {
    const men = list.length > 20 ? list.map((s, i) => (i < 10 || (i > 14 && i < 25) ? s : null)) : null;
    if (men) {
      if (srgbF) CUT.C = men;
      else if (size === 256) CUT.M = men;
      else CUT.N = men;
    }
    const own = list.length === 2 ? list.slice() : null,
      t = await ts(list, size, srgbF, one);
    if (own && srgbF) CUT.hc = own;
    else if (own && size === 256) CUT.hm = own;
    else if (own) {
      CUT.hn = own;
      HP.nor = t;
    }
    return t;
  };
}
/* a part drawn by its own mesh, two at most: hero and mirror */
function cutMesh(name, g0, idx, mat, over) {
  const g = new THREE.InstancedBufferGeometry();
  for (const a in g0.attributes) if (a !== 'iR') g.setAttribute(a, (over && over[a]) || g0.attributes[a]);
  g.setIndex(idx);
  const a = new THREE.InstancedBufferAttribute(new Float32Array(8), 4);
  a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iR', a);
  g.instanceCount = 0;
  const m = new THREE.Mesh(g, mat);
  m.customDepthMaterial = HUM.parts.b_hero.lod[0].m.m.customDepthMaterial;
  m.frustumCulled = false;
  m.castShadow = m.receiveShadow = true;
  m.visible = false;
  m.layers.set(LAYER_DYN);
  scene.add(m);
  const q = { m, g, a, n: 0, mx: 2 };
  HUM.near.push(q);
  return (HUM.parts[name] = {
    n: name,
    s: 'm',
    k: 'hero',
    i: Object.keys(HUM.parts).length,
    tris: [idx.length / 3],
    small: 0,
    lod: [{ m: q }],
  });
}
/* a second cut of a body or head, drawn with his own two pictures; whatever hangs on it from other pictures (a neck, sandals) stays with the shared ones and is called r + name */
function ownPart(n) {
  if (n.endsWith('_hero')) return n;
  const id = 'x' + n;
  if (HUM.parts[id]) return id;
  const P = HUM.parts[n],
    M = P && P.lod[0].m;
  if (!M) return null;
  const lay = n[0] === 'h' ? 1 : 0,
    p4 = M.g.attributes.position4.array,
    ix = M.g.index.array,
    c = {};
  for (let i = 3; i < p4.length; i += 4) if (p4[i] >> 8 === lay) c[p4[i]] = (c[p4[i]] || 0) + 1;
  const K = +Object.keys(c).sort((a, b) => c[b] - c[a])[0],
    A = [],
    B = [];
  for (let i = 0; i < ix.length; i += 3) (p4[ix[i] * 4 + 3] === K ? A : B).push(ix[i], ix[i + 1], ix[i + 2]);
  const q4 = p4.slice();
  for (let i = 3; i < q4.length; i += 4) if (q4[i] === K) q4[i] = lay * 257;
  cutMesh(id, M.g, A, HUM.matHero, { position4: new THREE.BufferAttribute(q4, 4) }).lay = K & 255;
  if (B.length) cutMesh('r' + n, M.g, B, HUM.mat);
  return id;
}
/* Arjun without his cap: peak, button and rim go; the crown's edge is laid onto the forehead, the top sinks a little, and the painter makes it hair */
function bareHead() {
  if (HUM.parts.xh_bare) return 'xh_bare';
  const g0 = HUM.parts.h_hero.lod[0].m.g,
    SC = 6.2564e-5,
    q = g0.attributes.position4.array,
    N = g0.attributes.aN4.array,
    U = g0.attributes.uv.array,
    ix = g0.index.array,
    n = q.length / 4,
    par = Int32Array.from({ length: n }, (_, i) => i),
    f = a => {
      while (par[a] !== a) {
        par[a] = par[par[a]];
        a = par[a];
      }
      return a;
    };
  for (let i = 0; i < ix.length; i += 3) {
    par[f(ix[i])] = f(ix[i + 1]);
    par[f(ix[i + 1])] = f(ix[i + 2]);
  }
  const isl = new Map();
  for (let i = 0; i < n; i++) {
    const r = f(i);
    if (!isl.has(r)) isl.set(r, []);
    isl.get(r).push(i);
  }
  const L = [...isl.values()].sort((a, b) => b.length - a.length),
    main = new Set(L[0]),
    uy = i => U[i * 2 + 1] / 65535,
    ux = i => U[i * 2] / 65535,
    gone = new Set();
  let crown = null;
  for (const s of L.slice(1)) {
    let x0 = 1,
      y0 = 1,
      y1 = 0;
    for (const i of s) {
      x0 = Math.min(x0, ux(i));
      y0 = Math.min(y0, uy(i));
      y1 = Math.max(y1, uy(i));
    }
    if ((y0 > 0.7 && x0 > 0.19) || y1 < 0.24) {
      if (s.length > 100) crown = s;
      else s.forEach(i => gone.add(i));
    }
  }
  if (!crown) return null;
  const P = i => [q[i * 4] * SC, q[i * 4 + 1] * SC, q[i * 4 + 2] * SC],
    S = [];
  for (let i = 0; i < ix.length; i += 3) {
    if (!main.has(ix[i])) continue;
    const a = P(ix[i]),
      b = P(ix[i + 1]),
      c = P(ix[i + 2]);
    if (a[1] < 1.6) continue;
    const m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2];
    S.push(a, b, c, m(a, b), m(b, c), m(a, c), [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]);
  }
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2,
    ring = crown
      .filter(i => uy(i) > 0.945)
      .map(i => {
        const p = P(i);
        let b = S[0],
          e = 1;
        for (const s of S) {
          const d = d2(p, s);
          if (d < e) {
            e = d;
            b = s;
          }
        }
        return [p, [b[0] - p[0], b[1] - p[1], b[2] - p[2]]];
      }),
    q4 = q.slice(),
    n4 = N.slice(),
    C0 = [0, 1.715, 0.005];
  for (const i of crown) {
    const p = P(i),
      mv = [0, 0, 0];
    let W = 1e-9,
      near = 1,
      hit = null;
    for (const [r, v] of ring) {
      const d = d2(p, r),
        w = Math.exp(-d / 0.000256);
      if (d < near) {
        near = d;
        hit = v;
      }
      W += w;
      for (let k = 0; k < 3; k++) mv[k] += v[k] * w;
    }
    let x = sat(Math.sqrt(near) / 0.045);
    x = x * x * (3 - 2 * x);
    const o = near < 1e-10 ? hit : mv.map(v => v / W);
    let r = [p[0] + o[0] * (1 - x) * 1.04, p[1] + o[1] * (1 - x) * 1.04, p[2] + o[2] * (1 - x) * 1.04];
    const v = [r[0] - C0[0], r[1] - C0[1], r[2] - C0[2]],
      l = Math.hypot(...v);
    for (let k = 0; k < 3; k++) {
      q4[i * 4 + k] = Math.round((r[k] - (v[k] / l) * 0.0055 * x) / SC);
      n4[i * 4 + k] = Math.round((v[k] / l) * 127);
    }
  }
  const cs = new Set(crown),
    idx = [];
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i],
      b = ix[i + 1],
      c = ix[i + 2];
    if (gone.has(a) || (cs.has(a) && (uy(a) + uy(b) + uy(c)) / 3 > 0.972)) continue;
    idx.push(a, b, c);
  }
  cutMesh('xh_bare', g0, idx, HUM.matHero, { position4: new THREE.BufferAttribute(q4, 4), aN4: new THREE.BufferAttribute(n4, 4, true) });
  return 'xh_bare';
}
/* a picture by name, unpacked when first needed */
const cutPic = (list, i) => {
  const k = list + i;
  return (
    CUT.im[k] ||
    (CUT.im[k] = createImageBitmap(new Blob([b64(CUT[list][i])], { type: 'image/avif' }), {
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    }).then(b => {
      const t = new THREE.Texture(b);
      t.flipY = false;
      t.colorSpace = THREE.NoColorSpace;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.needsUpdate = true;
      return t;
    }))
  );
};
/* paint one of his two pictures (0 body, 1 head): colour, tint mask and relief */
function cutPaint(slot, part, T, o) {
  if (!CUT.sc) {
    const u = {};
    for (const k of [
      'tB',
      'tM',
      'tG',
      'uA',
      'uB',
      'uC',
      'uL',
      'uL2',
      'uSk',
      'uCap',
      'uHair',
      'uSh',
      'uPr',
      'uLp',
      'uSo',
      'uHd',
      'uGr',
      'uMk',
      'uShv',
      'uHem',
      'uO',
    ])
      u[k] = { value: null };
    u.uO.value = new THREE.Vector2();
    u.uHem.value = new THREE.Vector2();
    const R = HUM.sk.m.rest;
    u.uSh.value = [7, 8, 11, 12].map(b => new V3(R[b * 12 + 3], R[b * 12 + 7], R[b * 12 + 11]));
    const M = (v, f) =>
      new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        uniforms: u,
        vertexShader: v,
        fragmentShader: f,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NoBlending,
      });
    CUT.u = u;
    CUT.mat = M(CUTV, CUTF);
    CUT.cam = new THREE.Camera();
    CUT.sc = new THREE.Scene();
    CUT.mesh = new THREE.Mesh(new THREE.BufferGeometry(), CUT.mat);
    CUT.mesh.frustumCulled = false;
    CUT.sc.add(CUT.mesh);
    CUT.s0 = new THREE.Scene();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const c = new THREE.Mesh(
      g,
      M(
        'precision highp float; in vec3 position; out vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
        'precision highp float; in vec2 v; out vec4 o; uniform sampler2D tB; void main(){ o=vec4(texture(tB,v).rgb,1.); }',
      ),
    );
    c.frustumCulled = false;
    CUT.s0.add(c);
    CUT.none = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    CUT.none.needsUpdate = true;
  }
  const u = CUT.u,
    g0 = HUM.parts[part].lod[0].m.g,
    g = new THREE.BufferGeometry();
  for (const a of ['position4', 'aN4', 'uv', 'aJ', 'aW']) g.setAttribute(a, g0.attributes[a]);
  g.setIndex(g0.index);
  CUT.mesh.geometry = g;
  const p4 = g0.attributes.position4.array,
    ii = g0.index.array;
  const V = (k, c) => {
    u[k].value = new V3(...(c || [1, 1, 1]));
  };
  V('uA', o.a);
  V('uB', o.b);
  V('uC', o.c);
  V('uL', o.l);
  V('uL2', o.l2);
  V('uSk', HERO.skin);
  V('uCap', o.cap);
  V('uHair', o.hair || [-1, 0, 0]);
  u.uPr.value = PRINTX[o.pr] || 0;
  u.uLp.value = PANTX[o.lp] || 0;
  u.uSo.value = SHOEN[o.so] || 0;
  u.uHd.value = o.hd || 0;
  u.uShv.value = o.shv ? 1 : 0;
  u.uGr.value = o.gr || 0;
  u.tG.value = o.gfx || CUT.none;
  u.tM.value = T[1];
  u.uHem.value.set(sampleY(p4, ii), o.cuff || 0.5);
  const was = renderer.getRenderTarget(),
    ac = renderer.autoClear;
  renderer.autoClear = false;
  for (const [k, S, tex] of [
    [0, HP.size, HP.tex],
    [1, 256, HP.mask],
    [2, HP.size, HP.nor],
  ]) {
    if (k === 2 && !tex) continue;
    const rt = CUT['rt' + S] || (CUT['rt' + S] = new THREE.WebGLRenderTarget(S, S, { depthBuffer: false, colorSpace: THREE.NoColorSpace }));
    u.tB.value = T[k];
    u.uMk.value = k;
    renderer.setRenderTarget(rt);
    renderer.render(CUT.s0, CUT.cam);
    if (k < 2 || o.hd === 4)
      for (const [x, y] of [
        [-1.6, 0],
        [1.6, 0],
        [0, -1.6],
        [0, 1.6],
        [-1.2, -1.2],
        [1.2, 1.2],
        [-1.2, 1.2],
        [1.2, -1.2],
        [0, 0],
      ]) {
        u.uO.value.set((x * 2) / S, (y * 2) / S);
        renderer.render(CUT.sc, CUT.cam);
      }
    const B = CUT['bf' + S] || (CUT['bf' + S] = new Uint8Array(S * S * 4));
    renderer.readRenderTargetPixels(rt, 0, 0, S, S, B);
    cutLoad(tex, slot, S, B);
  }
  renderer.setRenderTarget(was);
  renderer.autoClear = ac;
  g.dispose();
}
const sampleY = (p, ix) => {
  let m = 1e9;
  for (let i = 0; i < ix.length; i++) m = Math.min(m, p[ix[i] * 4 + 1]);
  return m * 6.2564e-5;
};
function cutLoad(tex, i, S, B) {
  const gl = renderer.getContext(),
    h = renderer.properties.get(tex).__webglTexture;
  if (!h) return;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, h);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, B);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  renderer.resetState();
}
/* pictures for the chest and the back, drawn once each */
const GFX = {
  horn: [
    3,
    g => {
      g.textAlign = 'center';
      g.fillStyle = '#ffd23c';
      g.font = '400 74px "Yatra One"';
      g.fillText('हॉर्न', 128, 92);
      g.fillStyle = '#e5432e';
      g.font = '700 58px "Khand"';
      g.fillText('HORN OK', 128, 152);
      g.fillStyle = '#fff3d6';
      g.fillText('PLEASE', 128, 204);
      g.strokeStyle = '#ffd23c';
      g.lineWidth = 6;
      g.strokeRect(14, 18, 228, 206);
    },
    g => {
      g.textAlign = 'center';
      g.fillStyle = '#ffd23c';
      g.font = '700 46px "Khand"';
      g.fillText('KEEP', 128, 90);
      g.fillText('DISTANCE', 128, 136);
      g.fillStyle = '#e5432e';
      g.beginPath();
      g.arc(128, 188, 26, 0, 7);
      g.fill();
    },
  ],
  taxi: [
    1,
    g => {
      g.fillStyle = '#111';
      g.beginPath();
      g.moveTo(24, 150);
      g.quadraticCurveTo(26, 118, 66, 114);
      g.lineTo(92, 78);
      g.lineTo(168, 78);
      g.lineTo(198, 114);
      g.quadraticCurveTo(234, 116, 234, 150);
      g.closePath();
      g.fill();
      g.fillStyle = '#f5b400';
      g.fillRect(88, 72, 84, 12);
      g.fillRect(114, 56, 32, 14);
      g.fillStyle = '#cfe0e8';
      g.fillRect(98, 90, 30, 22);
      g.fillRect(134, 90, 36, 22);
      for (const x of [74, 188]) {
        g.fillStyle = '#111';
        g.beginPath();
        g.arc(x, 152, 19, 0, 7);
        g.fill();
        g.fillStyle = '#ddd';
        g.beginPath();
        g.arc(x, 152, 8, 0, 7);
        g.fill();
      }
      g.textAlign = 'center';
      g.fillStyle = '#111';
      g.font = '400 46px "Yatra One"';
      g.fillText('काली-पीली', 128, 222);
    },
  ],
  local: [
    1,
    g => {
      g.fillStyle = '#141414';
      g.fillRect(10, 64, 236, 118);
      g.fillStyle = '#ffb020';
      g.textAlign = 'center';
      g.font = '700 58px "Khand"';
      g.fillText('9:04  F', 128, 116);
      g.font = '700 40px "Khand"';
      g.fillText('CHURCHGATE', 128, 162);
    },
  ],
  chai: [
    1,
    g => {
      g.fillStyle = '#b5652a';
      g.beginPath();
      g.moveTo(86, 84);
      g.lineTo(170, 84);
      g.lineTo(158, 178);
      g.lineTo(98, 178);
      g.fill();
      g.fillStyle = '#e8d8c0';
      g.fillRect(86, 66, 84, 20);
      g.strokeStyle = '#fff3d6';
      g.lineWidth = 6;
      for (const x of [108, 130, 152]) {
        g.beginPath();
        g.moveTo(x, 52);
        g.quadraticCurveTo(x - 10, 38, x, 26);
        g.stroke();
      }
      g.textAlign = 'center';
      g.fillStyle = '#fff3d6';
      g.font = '700 50px "Khand"';
      g.fillText('CUTTING', 128, 226);
    },
  ],
  raghu: [
    3,
    g => {
      g.textAlign = 'center';
      g.fillStyle = '#fff';
      g.font = '700 128px "Khand"';
      g.fillText('7', 128, 170);
    },
    g => {
      g.textAlign = 'center';
      g.fillStyle = '#fff';
      g.font = '700 54px "Khand"';
      g.fillText('ARJUN', 128, 76);
      g.font = '700 150px "Khand"';
      g.fillText('7', 128, 206);
    },
  ],
};
function gfxOf(k) {
  if (!GFX[k]) return null;
  if (CUT.gfx[k]) return CUT.gfx[k];
  const [m, a, b] = GFX[k],
    c = cv(b ? 512 : 256, 256),
    g = c.getContext('2d');
  a(g);
  if (b) {
    g.save();
    g.translate(256, 0);
    b(g);
    g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.colorSpace = THREE.NoColorSpace;
  return (CUT.gfx[k] = { m, t });
}
/* cut, paint and put on: the change shows only when everything is ready */
HOOK.load.push(() => {
  if (HUM.parts && CUT.C) lookApply();
});
async function cutApply(L) {
  const n = ++CUT.seq,
    W = L.top || 'shirt',
    low = L.low || 'pant',
    bn = low === 'lungi' ? 'b_a11s' : (TOPX[W] || TOPX.shirt)[1],
    hn = L.head === 'khaki' ? 'h_wood' : L.head === 'bare' ? 'h_bare' : 'h_hero',
    body = ownPart(bn) || 'b_hero',
    head = hn === 'h_bare' ? bareHead() || 'h_hero' : ownPart(hn) || 'h_hero',
    own = body === 'b_hero',
    ownH = head === 'h_hero' || head === 'xh_bare',
    open = L.shoes === 'kolhapuri' || L.shoes === 'hawai';
  const A = L.shirt || HERO0.shirt,
    kb = JSON.stringify([body, A, L.pr, L.sb, L.sc, L.gfx, L.pant || HERO0.pant, L.pp, L.pb, L.shoes, open ? HERO.skin : 0]),
    kh = JSON.stringify([head, L.capc, L.hair, L.shave ? 1 : 0]),
    P = [];
  if (kb !== CUT.key[0]) {
    const i = own ? 0 : HUM.parts[body].lay;
    P[0] = Promise.all(own ? [cutPic('hc', 0), cutPic('hm', 0), cutPic('hn', 0)] : [cutPic('C', i), cutPic('M', i), cutPic('N', i)]);
  }
  if (kh !== CUT.key[1]) {
    const i = ownH ? 0 : HUM.parts[head].lay;
    P[1] = Promise.all(ownH ? [cutPic('hc', 1), cutPic('hm', 1), cutPic('hn', 1)] : [cutPic('C', i), cutPic('M', i), cutPic('N', i)]);
  }
  const T = await Promise.all(P);
  if (n !== CUT.seq || !HUM.ready) return;
  const gf = gfxOf(L.gfx);
  if (T[0]) {
    cutPaint(0, body, T[0], {
      a: A,
      b: L.sb,
      c: L.sc,
      pr: L.pr,
      l: L.pant || HERO0.pant,
      l2: L.pb,
      lp: L.pp,
      so: L.shoes,
      gr: gf ? gf.m : 0,
      gfx: gf && gf.t,
      cuff: W === 'half' || W === 'tee' ? 0.3 : 0.5,
    });
    CUT.key[0] = kb;
  }
  if (T[1]) {
    cutPaint(1, head, T[1], {
      hd: head === 'xh_bare' ? 4 : L.capc && head !== 'xh_bare' ? (hn === 'h_wood' ? 3 : 2) : hn === 'h_wood' ? 3 : 1,
      cap: L.capc || srgb('#a88a55'),
      hair: L.hair,
      shv: ownH && L.shave,
    });
    CUT.key[1] = kh;
  }
  HERO.ty = 'raghu';
  HERO.body = body;
  HERO.head = head;
  HERO.shirt = HERO.pant = [0.5, 0.5, 0.5];
  HERO.g = wornOver(L, bn);
  for (const p of [PL.person, PL.on && PL.on.hd]) if (p) p.wear = p.wo = null;
  if (PL.on) PL.on.driver = A;
}
/* everything that is worn over or beside the body */
function wornOver(L, bn) {
  const G = [],
    has = n => !!HUM.parts[n],
    c = (v, d) => v || srgb(d);
  if (HUM.parts['r' + bn]) G.push(['r' + bn]);
  if (L.low === 'lungi') {
    if (has('lungi')) G.push(['lungi', c(L.lc, '#2f5f9a'), c(L.lb, '#e8e6dc'), L.lf || 'madras'], ['calf_m']);
  }
  if (L.over === 'bandi' && has('bandi')) G.push(['bandi', c(L.oc, '#3a2a20'), null, 'cotton']);
  if (L.over === 'gamcha' && has('gamcha')) G.push(['gamcha', c(L.oc, '#b02a20'), srgb('#efe6d8'), 'gamcha']);
  if (L.over === 'towel' && has('towel')) G.push(['towel', c(L.oc, '#b02a20'), srgb('#efe6d8'), 'gamcha']);
  if (L.back === 'pack' && has('pack')) G.push(['pack', c(L.bc, '#24406a'), srgb('#30343c')]);
  if (L.hat && has(L.hat)) G.push([L.hat, c(L.hatc, '#efece2'), srgb('#2a2a30')]);
  if (L.beard === 4 && has('beardS')) G.push(['beardS']);
  if (L.beard === 5 && has('beardL')) G.push(['beardL']);
  return G;
}
