/* ============================================================
   13bb  PEOPLE FROM CLOSE UP: skin, eyes, strands of hair and cloth with a light of their own (13ba_light.js) and a shadow picture of their own.
         First of them is Arjun (build/pack/hero.json, made by people/near/pack_hero.py). 13b hands his parts over in emitPart; without the package, or on a weak
         machine from afar, the older figure is drawn as before.
         All places are kept relative to the person's own feet: two kilometres from the middle of the map a number in the graphics card steps by a quarter of a millimetre, and a face would tremble
   ============================================================ */
const NSL = 16,
  NJN = 104; /* so many people at once; joints in a row of the near table: 0-67 as in 13b, 68-95 the acting face (13bc), in the space of the resting pose */
const NEARP = {
  on: false,
  M: {},
  kits: [],
  hero: null,
  S: [],
  X: [],
  hairM: [],
  steps: [6, 10, 13, 18] /* metres at the usual lens, by quality: beyond them one mesh of 11,000 triangles does */,
  cur: null,
  who: null,
  far: 900,
  B: new Float32Array(NSL * NJN * 12),
  n: 0,
  px: 1e-3,
  tile: 0,
  log: '',
};
const _v4s = (n, a = [0, 0, 0, 0]) => Array.from({ length: n }, () => new THREE.Vector4(...a)),
  _v3s = n => Array.from({ length: n }, () => new V3());
const NU = {
  uNB: { value: null },
  uRJ: { value: null } /* joints at rest, 13b */,
  uNO: { value: _v3s(NSL) },
  uNC: { value: _v3s(NSL) },
  uNP: { value: _v4s(NSL) },
  uNQ: { value: _v4s(NSL) },
  uNW: { value: _v4s(NSL) },
  uNK: { value: _v4s(NSL, [0, 1, 0, 0]) },
  uNKc: { value: _v3s(NSL) },
  uNT: { value: Array.from({ length: NSL * 2 }, () => new M4()) },
  uNR: { value: _v4s(NSL * 2) },
  uTD: { value: null },
  uTS: { value: new THREE.Vector4(0.005, 0.003, 12, 0) },
  uPore: { value: null },
  uNx: { value: 1e-3 },
  uNoA: { value: 0 } /* 1: the picture has no smooth edges, so half-covered points are left out by lot */,
  uShift: { value: new V3() },
  uSky: { value: 1.5 } /* how much the light of the sky counts on skin, see 13ba */,
  uNight: { value: 0 } /* 1 when the lamps light people, not the sun */,
  uBiY: { value: 1.64 } /* height of a bindi */,
  uPress: { value: 0 } /* 1 and more: cloth that gives way to his hands, 0: does not */,
};
/* ---------- shader, points: bones, the acting face, flesh ---------- */
const NV_BONES = /* glsl */ `uniform highp sampler2D uNB; uniform vec3 uNO[${NSL}],uNC[${NSL}]; uniform vec4 uNP[${NSL}]; uniform mat4 uNT[${NSL * 2}]; uniform float uFaceK;
attribute vec4 aP,aA,aB,iR; vec3 nRp,nNo; int nSl;
/* the face acts first, in the resting pose: every one of its 28 joints moves the points that hang on it */
void nearFace(inout vec3 p,inout vec3 n){ vec4 p4=vec4(p,1.); vec3 d=vec3(0.),e=vec3(0.); for(int i=0;i<4;i++){ float w=aB[i]; if(w<.004) continue; int j=(68+int(aA[i]*255.+.5))*3; vec4 a=texelFetch(uNB,ivec2(j,nSl),0),b=texelFetch(uNB,ivec2(j+1,nSl),0),c=texelFetch(uNB,ivec2(j+2,nSl),0); d+=w*(vec3(dot(a,p4),dot(b,p4),dot(c,p4))-p); e+=w*(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n))-n); } p+=d; n+=e; }
void nearBone(int j,float w,inout vec4 A,inout vec4 B,inout vec4 C){ j*=3; A+=w*texelFetch(uNB,ivec2(j,nSl),0); B+=w*texelFetch(uNB,ivec2(j+1,nSl),0); C+=w*texelFetch(uNB,ivec2(j+2,nSl),0); }
#define FB(j,k) texelFetch(uNB,ivec2((j)*3+(k),nSl),0).xyz
`;
const NV_MESH =
  NV_BONES +
  HFLESH +
  /* glsl */ `attribute vec2 aN; attribute vec4 aX,aJ,aW,aK;
vec3 octN(vec2 e){ vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); float t=max(-n.z,0.); n.x+=n.x>=0.?-t:t; n.y+=n.y>=0.?-t:t; return n*inversesqrt(max(dot(n,n),1e-6)); }
/* loose cloth, chain, vest and the skin below give way to his own arms and hands: whatever lies in the arm, or up to five centimetres before it, is pressed against the body, all layers the same way, so that they stay in order.
   Rows 96 to 103 of the table, twelve points for each arm: upper arm, elbow, wrist, palm, then knuckle, middle and last joint of forefinger and little finger, then the way to the middle of the body at elbow and hand (NEARP.arms).
   An arm is a bundle of rods: h = how far the cloth lies behind the middle of a rod, y = how far beside it, R = how thick it is */
uniform float uPress; vec3 aR[12]; vec3 nz_(vec3 v){ return v*inversesqrt(max(dot(v,v),1e-8)); }
float rod(vec3 p,vec3 a,vec3 b,float ra,float rb,vec3 d){ vec3 x=b-a,q=p-a; float L=max(length(x),1e-3); x/=L; float u=dot(q,x),R=mix(ra,rb,clamp(u/L,0.,1.)); vec3 z=d-x*dot(d,x); float k=length(z); z/=max(k,1e-3); float h=dot(q,z),y=sqrt(max(dot(q,q)-u*u-h*h,0.)),g=max(R*exp(-.9*y*y/(R*R))-h,0.);
 return g*smoothstep(-.075,-.05,h)*(1.-smoothstep(1.2*R,1.2*R+.012+.9*g,y))*(1.-smoothstep(0.,R,max(-u,u-L)))*smoothstep(.15,.45,k)/max(k,.45); }
float push(vec3 p,vec3 d,float e){ vec3 S=aR[4]-aR[5],o=.5*(aR[4]+aR[5]),M=mix(aR[1],aR[2],.45); float c=dot(S,d)/max(length(S),1e-3),s=max(rod(p,aR[0],aR[1],.050+e,.043+e,d),max(rod(p,aR[1],M,.043+e,.040+e,d),rod(p,M,aR[2],.040+e,mix(.022,.033,c*c)+e,d))); if(dot(p-aR[3],p-aR[3])>.030) return s;
 for(int i=0;i<4;i++){ float m=float(i)/3.,l=i==1||i==2?1.3:1.; vec3 K=mix(aR[4],aR[5],m),J=mix(aR[6],aR[7],m),T=mix(aR[8],aR[9],m)-J,W=K-o,O=aR[3]+W*.85; J=K+(J-K)*l; T=J+T*1.9*l; W=aR[2]+W*.45; s=max(s,max(max(rod(p,W,O,.022+e,.022+e,d),rod(p,O,K,.022+e,.015+e,d)),max(rod(p,K,J,.014+e,.0095+e,d),max(rod(p,J,T,.0085+e,.007+e,d),rod(p,T,T,.007+e,.007+e,d))))); } return s; }
float onJ(float a,float b){ return dot(aW,step(vec4(a-.5),aJ)*step(aJ,vec4(b+.5))); }
vec3 both(vec4 a,vec4 b){ vec3 v=a.xyz*a.w+b.xyz*b.w; return v*(max(a.w,b.w)/max(length(v),1e-6)); }
void press(inout vec3 p,inout vec3 n){ float e=uPress-1.,wl=onJ(7.,9.)+onJ(30.,44.),wr=onJ(11.,13.)+onJ(45.,59.); if(e>.005){ if(wl+wr>.1) return; if(aP.y*2.05>1.36) e=0.; }
 vec3 x=nz_(cross(n,abs(n.y)<.8?vec3(0.,1.,0.):vec3(1.,0.,0.))),y=cross(n,x); vec4 A[2],B[2],C[2]; float any_=0.;
 for(int i=0;i<2;i++){ A[i]=B[i]=C[i]=vec4(0.); int r=288+i*12; vec4 t=texelFetch(uNB,ivec2(r,nSl),0); float k=1.-smoothstep(.05,.30,i<1?wl:wr); if(t.w<.5||k<=0.) continue; aR[0]=t.xyz; for(int j=1;j<4;j++) aR[j]=texelFetch(uNB,ivec2(r+j,nSl),0).xyz;
  vec3 a=p-aR[0],b=p-aR[1],c=p-aR[2],q=p-aR[3],f=aR[2]-aR[1]; if(min(min(dot(a,a),dot(b,b)),min(min(dot(c,c),dot(q,q)),dot(b-f*.5,b-f*.5)))>.035) continue; for(int j=4;j<12;j++) aR[j]=texelFetch(uNB,ivec2(r+j,nSl),0).xyz; vec3 d=nz_(mix(aR[10],aR[11],clamp(dot(b,f)/max(dot(f,f),1e-4),0.,1.)));
  float s=push(p,d,e),l=wl+wr>.05?.012:.055; if(s<1e-5) continue; any_=1.; A[i]=vec4(d,min(s,l)*k); B[i]=vec4(d,min(push(p+x*.006,d,e),l)*k); C[i]=vec4(d,min(push(p+y*.006,d,e),l)*k); }
 if(any_<.5) return; vec3 v=both(A[0],A[1]),m=cross(x+(both(B[0],B[1])-v)/.006,y+(both(C[0],C[1])-v)/.006); p+=v; m*=inversesqrt(max(dot(m,m),1e-8)); n=nz_(mix(n,m,smoothstep(-.1,.3,dot(m,n)))); }
void nearV(){ nSl=int(iR.y+.5); vec3 p=aP.xyz*2.05,n=octN(aN); p+=n*aX.w*.12850*uNP[nSl].x; if(uFaceK>.5) nearFace(p,n); vec4 A=vec4(0.),B=A,C=A; for(int i=0;i<4;i++) if(aW[i]>.002) nearBone(int(aJ[i]+.5),aW[i],A,B,C); flesh(p,n,aJ,aW,0,A,B,C); vec4 p4=vec4(p,1.); nRp=vec3(dot(A,p4),dot(B,p4),dot(C,p4)); nNo=vec3(dot(A.xyz,n),dot(B.xyz,n),dot(C.xyz,n)); nNo*=inversesqrt(max(dot(nNo,nNo),1e-8)); if(uPress>.5) press(nRp,nNo); }
`;
/* a strand is a ribbon that always shows its broad side. v = towards the viewer (or the lamp, for the shadow). Far off there are fewer and broader ones: never thinner than a point of the screen, or they glitter */
const NV_HAIR =
  NV_BONES +
  /* glsl */ `attribute vec4 aT,aH; uniform vec4 uH; uniform vec2 uHB; uniform float uTime; vec3 nTa; float nSd,nWa,nAl;
void nearH(vec3 cam,bool para){ nSl=int(iR.y+.5); vec3 p=aP.xyz*2.05,t=aT.xyz; nAl=aT.w; nSd=aP.w<0.?-1.:1.; if(uFaceK>.5) nearFace(p,t); float lo=aH.z; /* each strand has a little life of its own */ float w_=uNP[nSl].y,ph=aH.x*40.+uTime*(2.1+aH.x*1.7); p+=vec3(sin(ph),0.,cos(ph*.83))*lo*lo*(.0012+.006*w_);
 vec4 A=vec4(0.),B=A,C=A,p4=vec4(p,1.); nearBone(5,1.-lo,A,B,C); if(lo>.002) nearBone(int(uH.y+.5),lo,A,B,C); nRp=vec3(dot(A,p4),dot(B,p4),dot(C,p4)); nTa=vec3(dot(A.xyz,t),dot(B.xyz,t),dot(C.xyz,t)); nTa*=inversesqrt(max(dot(nTa,nTa),1e-8));
 vec3 v=para?cam:cam-nRp; float d=para?0.:sqrt(max(dot(v,v),1e-8)); vec3 s=cross(nTa,v); s*=inversesqrt(max(dot(s,s),1e-12)); float w=abs(aP.w)*uH.x*uH.z*mix(1.,.55,uNQw())*(uNP[nSl].z>.5?1.-clamp(uNP[nSl].x,0.,1.):1.),m=uNx*d*1.15; nWa=clamp(w/max(m,1e-6),0.,1.); nRp+=s*nSd*max(w,m)*.5; if(uHB.x>.5&&(uHB.x>1.5||aH.w<.5)||uNP[nSl].w>.5&&fract(aH.w*1.9922)>.4) nRp=vec3(0.,-9.,0.); nNo=s; }
`;
/* ---------- shader, surface: what all four kinds share ---------- */
const NF_SKY = '\n#define SKYK uSky\nuniform float uSky;\n';
const NF_ALL = /* glsl */ `uniform highp sampler2D uTD; uniform vec4 uTS,uNQ[${NSL}],uNW[${NSL}],uNK[${NSL}],uNR[${NSL * 2}]; uniform vec3 uNKc[${NSL}]; uniform mediump sampler2D uPore;
flat varying int nI; varying vec3 nT0,nT1;
vec3 gA,gNs,gNd,gN,gV,gThru,gKey; float gR,gBend,gAO,gHol,gGloss,gWet,gSh,gSeed,gX0,gX1;
float ignN(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
/* a small relief out of a picture. Worked out in millimetres: in metres the squares of these steps are lost, and from close by every pore and fold would fade away */
vec3 bumpG(vec3 N,vec3 P,vec2 uv,vec2 m,float k){ vec3 dp1=dFdx(P)*1e3,dp2=dFdy(P)*1e3; vec2 du1=dFdx(uv)*1e3,du2=dFdy(uv)*1e3; vec3 a=cross(dp2,N),b=cross(N,dp1),T=a*du1.x+b*du2.x,B=a*du1.y+b*du2.y; float i=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); return nz(N+(T*i*m.x+B*i*m.y)*k); }
/* the close shadow: x = how much light arrives, y = how many millimetres of him it has crossed on the way */
vec2 tileSh(vec3 q,vec4 o,float soft,float zr,float bias){ int n=int(uTS.z); float s=0.,t=0.,a=gSeed*6.2832,z=q.z-bias,c=cos(a),e=sin(a); mat2 R=mat2(c,e,-e,c); for(int i=0;i<16;i++){ if(i>=n) break; float f=sqrt((float(i)+.5)/uTS.z),b=float(i)*2.39996; vec2 u=clamp(q.xy+R*(vec2(cos(b),sin(b))*f)*soft,vec2(.004),vec2(.996)); float d=textureLod(uTD,o.xy+u*o.zw,0.).r; s+=step(z,d); t+=max(0.,q.z-d); } return vec2(s,t*2.*zr*1000.)/uTS.z; }
bool inTile(vec3 q,vec4 o){ vec2 e=abs(q.xy-.5); return o.z>0.&&max(e.x,e.y)<.49&&q.z>.001&&q.z<.999; }
vec2 nearSh(){ if(nI<0) return vec2(1.,99.); vec4 a=uNR[nI*2],b=uNR[nI*2+1]; /* the fine picture of the head goes over into the one of the body without an edge */ vec2 e=abs(nT0.xy-.5); float k=inTile(nT0,a)?1.-smoothstep(.36,.485,max(e.x,e.y)):0.; if(k>.998) return tileSh(nT0,a,uTS.x,.45,.0011); vec2 s=inTile(nT1,b)?tileSh(nT1,b,uTS.y,1.4,.0014):vec2(1.,99.); return k>.002?mix(s,tileSh(nT0,a,uTS.x,.45,.0011),k):s; }
/* hair lets light through: the deeper a hair lies under the others the darker */
float hairSh(vec3 q,vec4 o,float soft,float zr){ float t=0.,a=gSeed*6.2832,c=cos(a),e=sin(a); mat2 R=mat2(c,e,-e,c); for(int i=0;i<5;i++){ float f=sqrt((float(i)+.5)*.2),b=float(i)*2.39996; vec2 u=clamp(q.xy+R*(vec2(cos(b),sin(b))*f)*soft*1.6,vec2(.004),vec2(.996)); float d=textureLod(uTD,o.xy+u*o.zw,0.).r; t+=exp(-max(0.,(q.z-d)*2.*zr-.0014)*165.); } return t*.2; }
`;
/* light of all kinds goes through one pair of functions per surface: nearLamp (one lamp) and nearAll (what comes from all round). three.js calls them for its own lamps and for the light of the sky */
const NF_RE = /* glsl */ `
#undef RE_Direct
#undef RE_IndirectDiffuse
#undef RE_IndirectSpecular
vec3 gIrr=vec3(0.);
void RE_Direct_Near(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){ bool k=dot(directLight.direction,gKey)>.9995; reflectedLight.directDiffuse+=nearLamp(directLight.direction,directLight.color,k?gSh:1.,k?gThru:vec3(0.)); }
void RE_IndirectDiffuse_Near(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){ gIrr=irradiance; }
void RE_IndirectSpecular_Near(const in vec3 radiance,const in vec3 irradiance,const in vec3 clearcoatRadiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){ reflectedLight.indirectDiffuse+=nearAll(max(gIrr+irradiance,vec3(0.)),max(radiance,vec3(0.))); }
#define RE_Direct RE_Direct_Near
#define RE_IndirectDiffuse RE_IndirectDiffuse_Near
#define RE_IndirectSpecular RE_IndirectSpecular_Near
`;
/* the street lamp or shop window that lights him at night, and the lamps of the film scenes (18kb) */
const NF_LAMPS = film =>
  /* glsl */ `
 if(uNK[nI].w>.004){ reflectedLight.directDiffuse+=nearLamp(gKey,uNKc[nI],gSh,gThru); }
` +
  (film
    ? /* glsl */ ` if(uFS.w>.003){ vec3 fD_=vec3(0.),wn_=inverseTransformDirection(gN,viewMatrix); float fW_=0.; for(int i=0;i<3;i++){ float w=flWho(i,vWPos); if(w<=0.) continue; fW_+=w; vec3 kc,rc; float sh; vec3 K=flKey(i,vWPos,wn_,kc,sh),R=flRim(i,rc); fD_+=w*(nearLamp(K,kc,sh,vec3(0.))+nearLamp(R,rc,1.,vec3(0.))+nearAll(uFFc*(1.2+1.6*clamp(dot(gNd,vec3(0.,.30,.95)),0.,1.)),vec3(0.))); }
  if(fW_>0.){ fD_/=fW_; float f=clamp(fW_*4.,0.,1.)*uFS.w; reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,reflectedLight.directDiffuse*(1.-uFS.x)+min(fD_,vec3(60.)),f); reflectedLight.indirectDiffuse*=mix(1.,uFS.y,f); } }
`
    : '');
const NF_FILL = 'irradiance+=uFillC*3.14159*(.40+.60*n1(dot(gNd,nz(gV+vec3(0.,.35,0.))))); gIrr=vec3(0.);';
const NF_PHYS =
  'material.roughness=clamp(gR,.05,1.); gV=normalize(vViewPosition+vec3(1e-7)); gKey=normalize((viewMatrix*vec4(uNK[nI].xyz,0.)).xyz+vec3(1e-7));';
/* ---------- skin ---------- */
const NS_SKIN = {
  vp: 'varying vec2 nKv; varying vec3 nFo; flat varying vec4 nBi;\n',
  vb: 'nKv=aK.xy; nFo=aP.xyz*2.05; { float b_=floor(iR.w+.5); nBi=vec4(floor(b_/65536.),mod(floor(b_/256.),256.),mod(b_,256.),b_>.5?255.:0.)/255.; nBi.rgb*=nBi.rgb; }',
  fp:
    'varying vec2 nKv; varying vec3 nFo; flat varying vec4 nBi; uniform float uBiY; uniform vec3 uSkinA;\n' +
    NG.skin +
    /* glsl */ `uniform sampler2D uNc,uNn,uNm; uniform float uBody; uniform vec3 uSkinT,uHairC; vec3 nearLamp(vec3 L,vec3 col,float sh,vec3 thru){ return skinLamp(gA,gNs,gNd,gV,L,col,sh,gBend,gR,gGloss,gWet,gHol,thru); } vec3 nearAll(vec3 irr,vec3 rad){ return skinAll(gA,irr,rad,max(dot(gNs,gV),.02),gR,gAO,gHol,gGloss,gWet); }\n`,
  map: /* glsl */ `gSeed=ignN(gl_FragCoord.xy); vec3 nt_=texture2D(uNn,nUv).rgb,mk_=texture2D(uNm,nUv).rgb; gA=texture2D(uNc,nUv).rgb*uSkinT; vec4 sq_=uNQ[nI]; float bd_=1.-uBody,lip_=bd_*smoothstep(.62,.86,mk_.b),oil_=mix(bd_*min(mk_.b*1.6667,1.)*(1.-lip_),.32,uBody),inn_=bd_*step(nUv.x,.36)*step(max(.595,.60+(nUv.x-.10)*.70),nUv.y);
 /* the beard's shade is painted into the picture: a razor takes it off again */ if(sq_.x<.99) gA/=max(vec3(1.)-mk_.r*bd_*vec3(.62,.60,.56)*(1.-sq_.x),vec3(.25)); gA=mix(gA,uHairC*2.4+gA*.22,mk_.r*sq_.x*bd_*(1.-lip_)*.46); gX0=lip_; gX1=inn_; /* between the roots one sees shade and short hair, not red skin */ gA=mix(gA,uHairC*2.6,bd_*smoothstep(.25,1.,mk_.g)*.62);
 vec2 u1_=mix(vec2(9.),vec2(17.),uBody),u2_=mix(vec2(21.),vec2(38.),uBody); vec3 pr_=texture2D(uPore,nUv*u1_).rgb*.62+texture2D(uPore,nUv.yx*u2_).rgb*.38; float pk_=mix(.62,.45,uBody)*(1.-lip_)*(1.-inn_);
 gHol=1.-.62*n1((nt_.b-.5)*2.2); gHol*=1.-.35*pk_*n1((pr_.b-.5)*2.); gAO=nX.x*mix(1.,gHol,.45); if(inn_>.5) gAO*=.35; gR=mix(mix(.56,.45,oil_),.36,lip_); gGloss=mix(.45,1.1,oil_)*mix(1.,1.3,lip_); gBend=nX.y*1.3+.4; gWet=max(sq_.y*(1.-inn_),lip_*.55); gA*=1.-.20*sq_.y; /* a bindi lies on the skin itself, whatever the forehead is shaped like */ if(nBi.a>.5&&uBody<.5&&nFo.z>0.){ float b_=1.-smoothstep(.0036,.0044,length(nFo.xy-vec2(0.,uBiY))); gA=mix(gA,nBi.rgb,b_); gR=mix(gR,.62,b_); gGloss*=1.-.8*b_; } /* where the neck goes under the clothes of the older figures it takes the tone they have there */ if(nKv.y>.002){ gA=mix(gA,uSkinA*nKv.x*1.25,nKv.y); gAO=mix(gAO,.80,nKv.y); gR=mix(gR,.50,nKv.y); gGloss=mix(gGloss,.80,nKv.y); gBend=mix(gBend,.62,nKv.y); gHol=mix(gHol,1.,nKv.y); } diffuseColor=vec4(gA,1.);`,
  rough: 'roughnessFactor=gR;',
  norm: /* glsl */ `{ vec3 P_=-vViewPosition; vec2 nm_=nt_.xy*2.-1.; nm_.y=-nm_.y; gN=normal; float nk_=1.-.85*nKv.y; gNd=bumpG(gN,P_,nUv,nm_,.62*nk_); gNs=bumpG(gN,P_,nUv,(nm_*.95+(pr_.xy-.5)*pk_*.80)*nk_,1.); normal=nz(gNd+gNs); }`,
  phys: NF_PHYS + ' { vec2 s_=nearSh(); gSh=s_.x; gThru=throughSkin(max(s_.y,.4)*.55)*n1(.35-dot(gN,gKey))*nX.z*gA*1.6; }',
};
/* ---------- eyes ---------- */
const NS_EYE = {
  vp: 'attribute vec4 aQ; uniform vec3 uEyeC; flat varying float nSide; varying vec3 nQ,nVl,nHp;\n',
  vb: 'nQ=aQ.xyz; nSide=aQ.w; { int j_=(68+(aQ.w>0.?26:27))*3; vec4 a_=texelFetch(uNB,ivec2(j_,nSl),0),b_=texelFetch(uNB,ivec2(j_+1,nSl),0),c_=texelFetch(uNB,ivec2(j_+2,nSl),0),p_=vec4(aP.xyz*2.05,1.); nHp=vec3(dot(a_,p_),dot(b_,p_),dot(c_,p_))-vec3(uEyeC.x*aQ.w,uEyeC.yz); vec4 A_=vec4(0.),B_=A_,C_=A_; nearBone(5,1.,A_,B_,C_); vec3 v_=-(nRp+uNC[nSl]); v_=v_.x*vec3(A_.xyz)+v_.y*vec3(B_.xyz)+v_.z*vec3(C_.xyz); nVl=v_.x*a_.xyz+v_.y*b_.xyz+v_.z*c_.xyz; }',
  fp:
    NG.eye +
    /* glsl */ `flat varying float nSide; varying vec3 nQ,nVl,nHp; uniform vec3 uIris; uniform vec4 uLidU,uLidL; float gLid,gCap; vec3 nearLamp(vec3 L,vec3 col,float sh,vec3 thru){ return eyeLamp(gA,gNs,gNd,gV,L,col,sh,mix(gLid,1.,.35),gCap); } vec3 nearAll(vec3 irr,vec3 rad){ float nv=n1(dot(gNd,gV)); return gA*irr*gLid*.31831*mix(1.,1.15,gCap)+rad*(.026+.974*p5(1.-nv))*mix(.25,1.,smoothstep(.15,.75,gLid)); }\n`,
  map: /* glsl */ `gSeed=ignN(gl_FragCoord.xy); vec4 sq_=uNQ[nI],sw_=uNW[nI]; gA=eyeCol(nz(nQ),nz(nVl),uIris,sw_.x,3.7+nSide,sw_.y,gCap); { vec2 h=nHp.xy*1000.; float x=h.x*nSide,k=nSide>0.?sq_.z:sq_.w,s=nSide>0.?sw_.z:sw_.w,u=uLidU.x+x*(uLidU.y+x*(uLidU.z+x*uLidU.w)),l=uLidL.x+x*(uLidL.y+x*(uLidL.z+x*uLidL.w))+s; u=mix(u,l+.3,clamp(k,-.4,1.)); gX0=u-h.y; gX1=h.y-l; gLid=lidShade(gX0,gX1); } gR=.12; gAO=1.; gHol=1.; diffuseColor=vec4(gA,1.);`,
  rough: 'roughnessFactor=gR;',
  norm: /* glsl */ `{ vec3 up_=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; gN=gNs=normal; gNd=nz(normal+up_*.9*(1.-smoothstep(.1,1.,gX1))-up_*.35*(1.-smoothstep(0.,.8,gX0))); gNd=relief(gNd,-vViewPosition,nn2(nQ.xy*90.)*.00006*(1.-gCap),1.); normal=gNd; }`,
  phys: NF_PHYS + ' gSh=nearSh().x; gThru=vec3(0.);',
};
/* ---------- hair ---------- */
const NS_HAIR = {
  fp:
    NG.hair +
    /* glsl */ `varying vec3 nTv; varying vec4 nHs; flat varying float nSeed; uniform vec3 uHairC,uHairG; uniform vec4 uHS; uniform float uNoA,uNx; vec3 gT; float gSf,gBack; vec3 nearLamp(vec3 L,vec3 col,float sh,vec3 thru){ return hairLamp(gA,gT,gV,L,col,sh,gR,gSf,gBack*sh,gAO); } vec3 nearAll(vec3 irr,vec3 rad){ return hairAll(gA,irr*(.86+.14*gN.y),rad,gR,gAO,n1(dot(gN,gV))*.6+.2); }\n`,
  /* uHS: x hairs across one ribbon, y share of grey, z light let through, w where it is cut off (stubble) */
  map: /* glsl */ `gSeed=ignN(gl_FragCoord.xy); float s_=nHs.x,al_=nHs.y,wa_=nHs.z,e_=1.; bool one_=uHS.x<1.5||nX.y>.5; if(!one_){ /* a few hairs across the ribbon, each ending in its own place */ float x=(s_*.5+.5)*uHS.x,i=floor(x),f=fract(x)-.5,h=nh1(vec2(i+nSeed*97.,nSeed*31.)),h2=nh1(vec2(i*3.1+nSeed*41.,7.)),aa=max(fwidth(s_)*.5*uHS.x,1e-3); float en=.55+.45*h,wd=.62-.30*smoothstep(en-.30,en,al_); wd*=step(al_,en+.01); f+=.22*sin(al_*5.+h2*6.3); e_=n1((wd*.87-abs(f))/max(aa,.12)+.5); e_=mix(e_,1.,n1(aa*1.5-.45)); } else e_=1.-smoothstep(.55,1.,abs(s_));
 /* thin where it leaves the skin, thin where it ends */ float ap_=e_*wa_*(uHS.x>1.5?(1.-.75*smoothstep(.78,1.,al_))*smoothstep(-.03,.17,al_)*(one_?.80:1.):.92)*step(al_,uHS.w); ap_=n1(ap_+(nh1(vec2(nSeed*91.7,nSeed*13.1))-.5)*.30*step(ap_,.97)); if(ap_<.06) discard;
 float sd_=nh1(vec2(nSeed*57.3,floor((s_*.5+.5)*max(uHS.x,1.))+3.)); gA=uHairC*(.70+.65*sd_); float gr_=uHS.y; if(uHS.x>1.5) gr_=max(gr_,nX.z); float gq_=nh1(vec2(nSeed*13.7,sd_)); gA=mix(gA,uHairG*(.75+.5*sd_),nX.w>.5?clamp(gr_+(gq_-.5)*.55,0.,1.)*step(.02,gr_):step(1.-gr_,gq_)); gWet=uNQ[nI].y; gA*=1.-.45*gWet; gAO=nHs.w; gSf=(sd_-.5)*.10; gR=mix(uHS.x>1.5?.30:.36,.17,gWet); /* the few strands of a passer-by stand for many: from further away their shine is broad and soft, or it sparkles */ if(nX.w>.5) gR=mix(gR,.62,.9*smoothstep(.0005,.0032,uNx*length(vViewPosition))); gBack=uHS.z; if(uNoA>.5&&ap_<.30+.50*gSeed) discard; diffuseColor=vec4(gA,uNoA>.5?1.:ap_);`,
  rough: 'roughnessFactor=.45;',
  norm: 'gT=nz(nTv); { vec3 v_=normalize(vViewPosition+vec3(1e-7)); gN=nz(v_-gT*dot(v_,gT)); gNs=gNd=gN; normal=nz(gN+gT*gSf*2.); }',
  phys:
    NF_PHYS +
    ' { vec4 a_=uNR[nI*2],b_=uNR[nI*2+1]; gSh=inTile(nT0,a_)?hairSh(nT0,a_,uTS.x,.45):inTile(nT1,b_)?hairSh(nT1,b_,uTS.y,1.4):1.; gThru=vec3(0.); }',
};
/* ---------- cloth, leather, metal. uKind: 0 jeans, belt and boots (pictures), 1 printed shirt, 2 ribbed vest, 3 gold, 4 steel, 5 rag, 6 plain cotton, 7 buttons ---------- */
const NS_CLOTH = {
  fp:
    NG.cloth +
    /* glsl */ `uniform sampler2D uNc,uNn,uNm; uniform vec3 uTint,uDye; uniform float uKind; varying vec3 nRest; float gFz,gF0,gThin,gMe; vec3 nearLamp(vec3 L,vec3 col,float sh,vec3 thru){ if(gMe>.5){ vec3 H=nz(gV+L); float a=gR*gR,nl=n1(dot(gNs,L)),nv=max(dot(gNs,gV),.02); return col*(gA+(1.-gA)*p5(1.-n1(dot(gV,H))))*min(ggx(n1(dot(gNs,H)),a)*vis(nl,nv,a),40.)*nl*sh; } return clothLamp(gA,gNs,gV,L,col,sh,gR,gFz,gF0,gThin); }
vec3 nearAll(vec3 irr,vec3 rad){ float nv=max(dot(gNs,gV),.02); if(gMe>.5){ vec2 AB=envAB(gR,nv); return rad*(gA*AB.x+AB.y)*mix(.35,1.,gAO); } return clothAll(gA,irr,rad,nv,gR,gAO,gFz,gF0); }\n`,
  map: /* glsl */ `gSeed=ignN(gl_FragCoord.xy); gAO=gl_FrontFacing?nX.x:nX.y; gA=uTint; gR=.82; gFz=.35; gF0=.04; gThin=0.; gMe=0.; gHol=1.; gWet=uNQ[nI].y; float px_=max(length(fwidth(vViewPosition)),1e-6),hh_=0.,hk_=0.; vec3 nt_=vec3(.5); float nk_=0.;
 if(uKind<.5){ gA=texture2D(uNc,nUv).rgb*uTint; nt_=texture2D(uNn,nUv).rgb; vec3 m_=texture2D(uNm,nUv).rgb; nk_=1.; gAO*=1.-.55*n1((nt_.b-.5)*2.); gR=mix(.86,.46,m_.b); gFz=mix(.22,.02,m_.b); if(m_.b<.5){ float a=fract((nUv.x+nUv.y)*640.); hk_=1.-smoothstep(.0003,.0011,px_); hh_=abs(a-.5)*.00022; } }
 else if(uKind<1.5){ gA=texture2D(uNc,nUv).rgb; if(uDye.x>=0.) gA=uDye*(.35+1.9*dot(gA,vec3(.3,.59,.11))); vec2 q=nUv*560.; hk_=1.-smoothstep(.00025,.0010,px_); float h=sin(q.x*3.14159)*sin(q.y*3.14159)*.5+.5; hh_=h*.00009; gA*=mix(1.,.86+.26*h,hk_); if(!gl_FrontFacing) gA=mix(gA,vec3(dot(gA,vec3(.3,.6,.1))),.25)*1.05+.012; gR=.74; gFz=.42; gThin=.22; }
 else if(uKind<2.5){ float a=nUv.x*2.4-.6,rib=.0027; hk_=1.-smoothstep(.26,.46,fwidth(a)/rib); float s=abs(fract(a/rib)-.5)*2.,h=sqrt(max(1.-s*s,0.)),kn=sin(nUv.y*4800.)*.5+.5; hh_=h*.00045; gA*=mix(1.,.80+.24*h,hk_)*mix(1.,.94+.08*kn,1.-smoothstep(.0002,.0007,px_)); gR=.88; gFz=.5; gThin=.10; }
 else if(uKind<4.5){ gMe=1.; gF0=1.; gR=uKind<3.5?.24:.20; }
 else if(uKind<5.5){ vec2 g=fract(nUv*3.6); float l=max(step(.86,g.x),step(.86,g.y)); gA=mix(vec3(.50,.46,.38),vec3(.42,.07,.05),l*.85); gA*=.55+.6*nn2(nUv*9.); gA=mix(gA,vec3(.03,.027,.024),smoothstep(.55,.85,nn2(nUv*4.+7.))*.8); gR=.9; }
 else if(uKind<6.5){ gR=.88; gFz=.5; } else { gR=.34; gFz=0.; gF0=.045; }
 gA*=1.-.35*gWet*step(gMe,.5); gR=mix(gR,gR*.72,gWet); diffuseColor=vec4(gA,1.);`,
  rough: 'roughnessFactor=gR;',
  norm: /* glsl */ `{ vec3 P_=-vViewPosition; vec2 nm_=nt_.xy*2.-1.; nm_.y=-nm_.y; gN=normal; gNs=nk_>.5?bumpG(gN,P_,nUv,nm_,.85):gN; if(hk_>.01) gNs=relief(gNs,P_,hh_*hk_,1.); gNd=gN; normal=gNs; }`,
  phys: NF_PHYS + ' gSh=nearSh().x; gThru=vec3(0.);',
};
/* ---------- everybody else who stands near (13b, HUM.mat): the same light on the older figures. The kind of every point is known there: kd, skn skin, hrl hair, mtl metal.
   Eyes: all men have the same eyeballs in the same place, all women too, so iris, white and look are worked out instead of painted ---------- */
const NS_FOLK = {
  vp: `flat varying int nI; varying vec3 nT0,nT1,nVo; flat varying vec3 nG; uniform mat4 uNT[${NSL * 2}]; uniform vec3 uShift; uniform float uNight,uLampK,uLampOn; uniform sampler2D uLamp; uniform vec4 uNK[${NSL}]; uniform vec3 uNKc[${NSL}]; flat varying vec4 nK0; flat varying vec3 nK1;
/* the same rule as NEARP.key: where the lamp map is brighter, there his lamp stands */
void nearLampOf(vec3 o){ nK0=vec4(0.,1.,0.,0.); nK1=vec3(0.); float K=uLampK*uLampOn; if(uNight<.5||K<.01) return; vec2 g=vec2(0.); vec3 c=vec3(0.); float s=1e-5; for(int a=0;a<4;a++){ float t=float(a)*1.5708+.4; vec2 d=vec2(sin(t),cos(t)); vec4 q=textureLod(uLamp,(o.xz+d*5.5-vec2(${LM.x0.toFixed(1)},${LM.z0.toFixed(1)}))/vec2(${LM.w.toFixed(1)},${LM.h.toFixed(1)}),0.); q=q*q*4.; float m=max(q.r,max(q.g,q.b)); g+=d*m; c+=q.rgb; s+=m; } if(s<.02) return; float l=length(g),h=clamp(l/s*1.5,0.,.72); if(h<.01) return; g/=max(l,1e-5); nK0=vec4(g.x*.6967,.7174,g.y*.6967,h); nK1=c*h*.525*K; }
`,
  vb: ' nI=int(iR.y+.5)-1; nVo=hV; nG=mod(h2.w,2.)>.5?vec3(0.,0.,.35):h1.xyz; if(nI>=0){ nT0=(uNT[nI*2]*vec4(hR+hN*.0018,1.)).xyz; nT1=(uNT[nI*2+1]*vec4(hR+hN*.0032,1.)).xyz; } else { nT0=vec3(-1.); nT1=nT0; } if(nI>=0){ nK0=uNK[nI]; nK1=uNKc[nI]; } else nearLampOf(h0.xyz);',
  fp:
    NG.base +
    NF_SKY +
    NG.skin +
    NG.eye +
    NG.hair +
    NG.cloth +
    NF_ALL +
    /* glsl */ `varying vec3 nVo; flat varying vec3 nG; flat varying vec4 nK0; flat varying vec3 nK1; uniform float uNoA; float gFz,gThin,gLid,gCap,gSf,gMe; vec3 gT;
vec3 nearLamp(vec3 L,vec3 col,float sh,vec3 thru){ if(gX0<.5) return skinLamp(gA,gNs,gNd,gV,L,col,sh,gBend,gR,gGloss,gWet,gHol,thru); if(gX0<1.5) return eyeLamp(gA,gNs,gNd,gV,L,col,sh,mix(gLid,1.,.35),gCap); if(gX0<2.5) return hairLamp(gA,gT,gV,L,col,sh,gR,gSf,.45*sh,gAO);
 if(gMe>.4){ vec3 H=nz(gV+L); float a=gR*gR,nl=n1(dot(gNs,L)),nv=max(dot(gNs,gV),.02); return col*(gA+(1.-gA)*p5(1.-n1(dot(gV,H))))*min(ggx(n1(dot(gNs,H)),a)*vis(nl,nv,a),40.)*nl*sh; } return clothLamp(gA,gNs,gV,L,col,sh,gR,gFz,.04,gThin); }
vec3 nearAll(vec3 irr,vec3 rad){ float nv=max(dot(gNs,gV),.02); if(gX0<.5) return skinAll(gA,irr,rad,nv,gR,gAO,gHol,gGloss,gWet); if(gX0<1.5){ nv=n1(dot(gNd,gV)); return gA*irr*gLid*.31831*mix(1.,1.15,gCap)+rad*(.026+.974*p5(1.-nv))*mix(.25,1.,smoothstep(.15,.75,gLid)); } if(gX0<2.5) return hairAll(gA,irr,rad,gR,gAO,nv*.6+.2);
 if(gMe>.4){ vec2 AB=envAB(gR,nv); return rad*(gA*AB.x+AB.y); } return clothAll(gA,irr,rad,nv,gR,gAO,gFz,.04); }
`,
  map: /* glsl */ ` gSeed=ignN(gl_FragCoord.xy); gA=col; gAO=kd<2.5||kd>3.5&&kd<4.5?max(vC.g,.20):1.; if(kd>3.5&&!gl_FrontFacing) gAO*=.6; gHol=1.; gBend=.62; gGloss=.8; gThin=0.; gFz=.34; gSf=0.; gMe=mtl; gR=rgh; gWet=clamp(uRain*.8,0.,.6); gX0=3.; gX1=0.; float ear_=0.,hd_=step(.5,kd)*step(kd,1.5),fw_=step(1.5,vLay.z);
 { vec3 ec_=mix(vec3(.0320,.0992,.0741),vec3(.0300,.0907,.0741),fw_),e_=vO-vec3(vO.x<0.?-ec_.x:ec_.x,ec_.yz); float er_=mix(.0180,.01565,fw_);
 if(hd_>.5&&vPu.x<.325&&vPu.y>.63&&dot(e_,e_)<er_*er_*1.13&&e_.z>0.){ gX0=1.; gX1=1.; float cx=cos(nG.x),sx=sin(nG.x),cy=cos(nG.y),sy=sin(nG.y); vec3 q=nz(e_),v=nz(nVo); q=vec3(q.x*cx-q.z*sx,q.y,q.x*sx+q.z*cx); q=vec3(q.x,q.y*cy-q.z*sy,q.y*sy+q.z*cy); v=vec3(v.x*cx-v.z*sx,v.y,v.x*sx+v.z*cx); v=vec3(v.x,v.y*cy-v.z*sy,v.y*sy+v.z*cy);
  float sd=fract(dot(vK.rgb,vec3(91.7,37.3,53.1))*43.7),h_=e_.x*1000.; h_*=h_; vec3 ir=mix(vec3(.050,.022,.010),vec3(.105,.052,.020),sd*sd); gA=eyeCol(q,v,ir,clamp(nG.z,.15,.9),3.7+sd*9.+(vO.x<0.?-1.:1.),.20+.45*fract(sd*7.),gCap); gLid=lidShade(3.4-e_.y*1000.-h_*.020,e_.y*1000.+5.1-h_*.022)*.88; gR=.12; gAO=1.; }
 else if(hrl>.5){ gX0=2.; gR=.40; gAO*=mix(.55,.92,fract(vS.w+.001)); float st=nn2(vec2(vPu.x*520.,vPu.y*14.))*.6+nn2(vec2(vPu.x*1300.,vPu.y*31.))*.4; gSf=(st-.5)*.22; gA*=.72+.56*st; }
 else if(skn>.5){ gX0=0.; gR=.50; gAO=mix(gAO,.80,nk); if(hd_>.5){ vec3 a=vec3(abs(vO.x),vO.yz),b=(a-vec3(0.,.060,.122))/vec3(.016,.030,.03),c=(a-vec3(0.,.140,.090))/vec3(.045,.018,.04); float oil=.35+.65*max(exp(-dot(b,b)),.8*exp(-dot(c,c))); gR=mix(.55,.43,oil); gGloss=mix(.5,1.1,oil); ear_=smoothstep(.060,.068,a.x)*smoothstep(.02,.04,vO.y)*(1.-smoothstep(.13,.16,vO.y))*(1.-smoothstep(.034,.050,vO.z+.066*step(1.5,vLay.z))); gBend=mix(gBend,1.3,ear_); } else gA*=.97; }
 else if(mtl<.4){ gThin=.06; } gA*=1.-.25*gWet*step(gX1,.5); if(kd>1.5&&kd<2.5){ if(uNoA>.5&&ha_<.35) discard; diffuseColor.a=ha_; } diffuseColor.rgb=gA; }`,
  norm: /* glsl */ `{ vec3 P_=-vViewPosition; gN=normal; gNs=normal; gNd=normal; if(gX1>.5){ vec3 up_=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; gNd=relief(normal,P_,nn2(vPu*900.)*.00005*(1.-gCap),1.); normal=gNd; }
 else if(kd<1.5){ vec2 nt=textureGrad(uPN,vec3(vPu,ly),dx_,dy_).xy*2.-1.; nt.y=-nt.y; float ag=fract(vS.w+.001)*skn,pk=step(gX0,.5)*.50; vec3 pr=vec3(.5); if(pk>0.) pr=texture2D(uPore,vPu*mix(17.,9.,hd_)).rgb*.62+texture2D(uPore,vPu.yx*mix(38.,21.,hd_)).rgb*.38; float cl_=step(2.5,gX0); gNd=bumpG(normal,P_,vPu,nt,(.60+.25*cl_+ag*.9)*(1.-.85*nk)); gNs=bumpG(normal,P_,vPu,nt*(.92+.38*cl_+ag*1.2)*(1.-.85*nk)+(pr.xy-.5)*pk,1.); gHol*=1.-.35*pk*n1((pr.b-.5)*2.); normal=nz(gNd+gNs); }
 else if(kd>3.5){ gNs=relief(normal,P_,bmp*.0011,1.); normal=gNs; }
 if(gX0>1.5&&gX0<2.5){ vec3 px=dFdx(P_)*1e3,py=dFdy(P_)*1e3; vec2 ux=dFdx(vPu)*1e3,uy=dFdy(vPu)*1e3; gT=px*uy.x-py*ux.x; gT=nz(gT-normal*dot(gT,normal)+vec3(0.,1e-4,0.)); vec3 dn_=(viewMatrix*vec4(0.,-1.,0.,0.)).xyz; dn_=nz(dn_-normal*dot(dn_,normal)+vec3(1e-4,0.,0.)); gT=nz(mix(gT*(dot(gT,dn_)<0.?-1.:1.),dn_,smoothstep(3.,6.5,-P_.z))+vec3(0.,1e-5,0.)); gSf*=1.-.7*smoothstep(3.,6.5,-P_.z); gNs=gNd=normal; } }`,
  phys: ' gR=clamp(gR,.08,1.); material.roughness=gR; gV=normalize(vViewPosition+vec3(1e-7)); gKey=normalize((viewMatrix*vec4(nI<0&&nK0.w<.004?uSun:nK0.xyz,0.)).xyz+vec3(1e-7)); gThru=vec3(0.); gSh=1.; if(nI>=0){ if(gX0>1.5&&gX0<2.5){ vec4 a_=uNR[nI*2],b_=uNR[nI*2+1]; gSh=inTile(nT0,a_)?hairSh(nT0,a_,uTS.x,.45):inTile(nT1,b_)?hairSh(nT1,b_,uTS.y,1.4):1.; } else { vec2 s_=nearSh(); gSh=s_.x; /* bare skin in a wide neckline lies a little behind the throat: it does not count as shaded by it */ if(kd>2.5&&kd<3.5&&ly<.5) gSh=max(gSh,1.-smoothstep(18.,40.,s_.y)); if(ear_>.01) gThru=throughSkin(max(s_.y,.4)*.55)*n1(.35-dot(gN,gKey))*ear_*gA*1.6; } } /* what sees little of the sky sees the lamp only when it looks straight at it: folds, sockets and throats keep their shade without a shadow picture */ if(gX0<.5||gX0>2.5) gSh*=mix(.25,1.,clamp(abs(dot(gN,gKey))+2.*gAO*gAO-1.,0.,1.));',
  env: NF_FILL,
  lampMul: '*(1.-nK0.w)',
  last: s => {
    s.vertexShader = s.vertexShader.replace(
      '#include <shadowmap_vertex>',
      '#include <shadowmap_vertex>\n#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0\n if(nI>=0) vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(transformed+uShift,1.);\n#endif\n',
    );
    s.fragmentShader = s.fragmentShader
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + NF_RE)
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\n if(nK0.w>.004) reflectedLight.directDiffuse+=nearLamp(gKey,nK1,gSh,gThru);\n',
      );
  },
  mat: m => {
    m.alphaToCoverage = Q.msaa > 0;
    NEARP.hairM.push(m);
  },
};
/* ---------- all of him in one piece, for the middle distance, the puddles and the shadow on the street. Zones: 0 head, 1 skin, 2 shirt, 3 vest, 4 hair, 5 jeans and boots ---------- */
const NS_FAR = {
  vp: 'flat varying float nZ; varying vec3 nTv;\n',
  vb: 'nZ=floor(aA.x*255.+.5); { vec4 A_=vec4(0.),B_=A_,C_=A_; nearBone(5,1.,A_,B_,C_); vec3 t_=aB.xyz*2.-1.; nTv=mat3(viewMatrix)*vec3(dot(A_.xyz,t_),dot(B_.xyz,t_),dot(C_.xyz,t_))+vec3(1e-5); }',
  fp:
    NG.skin +
    NG.hair +
    NG.cloth +
    /* glsl */ `flat varying float nZ; varying vec3 nTv; uniform sampler2D uNc,uNm,uBc,uPr; uniform vec3 uSkinT,uHairC,uHairG,uVest,uDye,uDen; uniform vec4 uHS; vec3 gT; float gFz,gThin,gSf; vec3 nearLamp(vec3 L,vec3 col,float sh,vec3 thru){ if(gX0>3.5&&gX0<4.5) return hairLamp(gA,gT,gV,L,col,sh,gR,gSf,.4*sh,gAO); if(gX0<1.5) return skinLamp(gA,gNs,gNd,gV,L,col,sh,gBend,gR,gGloss,gWet,gHol,thru); return clothLamp(gA,gNs,gV,L,col,sh,gR,gFz,.04,gThin); }
vec3 nearAll(vec3 irr,vec3 rad){ float nv=max(dot(gNs,gV),.02); if(gX0>3.5&&gX0<4.5) return hairAll(gA,irr,rad,gR,gAO,nv*.6+.2); if(gX0<1.5) return skinAll(gA,irr,rad,nv,gR,gAO,gHol,gGloss,gWet); return clothAll(gA,irr,rad,nv,gR,gAO,gFz,.04); }\n`,
  map: /* glsl */ `gSeed=ignN(gl_FragCoord.xy); gX0=nZ; gAO=gl_FrontFacing?nX.x:nX.y; gHol=1.; gGloss=.7; gBend=.6; gWet=uNQ[nI].y; gFz=.3; gThin=0.; gSf=0.; gR=.5; vec3 h_=texture2D(uNc,nUv).rgb,k_=texture2D(uNm,nUv).rgb,b_=texture2D(uBc,nUv).rgb,q_=texture2D(uPr,nUv).rgb;
 if(nZ<.5) gA=mix(h_*uSkinT,uHairC*1.7,min(k_.r*.80*uNQ[nI].x+k_.g*.9,1.)); else if(nZ<1.5) gA=b_*uSkinT; else if(nZ<2.5){ gA=uDye.x>=0.?uDye*(.35+1.9*dot(q_,vec3(.3,.59,.11))):q_; gR=.74; gFz=.42; gThin=.22; } else if(nZ<3.5){ gA=uVest; gR=.88; gFz=.5; } else if(nZ<4.5){ float n=nn2(vec2(atan(nT0.x-.5,nT0.y-.5+1e-5)*30.,3.)); gA=mix(uHairC,uHairG,uHS.y)*(.7+.6*n); gR=.42; gSf=(n-.5)*.16; } else { gA=b_*uDen; gR=.80; } gA*=1.-.25*gWet; diffuseColor=vec4(gA,1.);`,
  rough: 'roughnessFactor=gR;',
  norm: 'gN=gNs=gNd=normal; gT=nz(nTv); if(nZ>3.5&&nZ<4.5){ gT=nz(gT-normal*dot(gT,normal)); }',
  phys: NF_PHYS + ' gSh=nearSh().x; gThru=vec3(0.);',
};
/* ---------- a material out of these pieces ---------- */
function nearMat(kind, u, o = {}) {
  const S = { skin: NS_SKIN, eye: NS_EYE, hair: NS_HAIR, cloth: NS_CLOTH, far: NS_FAR }[kind],
    hair = kind === 'hair',
    film = typeof FLAMP !== 'undefined' && !!FLAMP.pars;
  const vp = hair
    ? 'uniform float uNx;\nuniform vec4 uNQ[' +
      NSL +
      '];\nfloat uNQw();\n' +
      NV_HAIR +
      'float uNQw(){ return uNQ[nSl].y; }\nvarying vec3 nTv; varying vec4 nHs; flat varying float nSeed;\n'
    : NV_MESH;
  const tiles =
    'nI=nSl; nT0=(uNT[nSl*2]*vec4(nRp' +
    (hair ? '' : '+nNo*.0012') +
    ',1.)).xyz; nT1=(uNT[nSl*2+1]*vec4(nRp' +
    (hair ? '' : '+nNo*.0022') +
    ',1.)).xyz;';
  const press = { value: 0 },
    m = patch(std({ side: o.side ?? THREE.FrontSide }), 'near_' + kind + (film ? 'F' : ''), {
      u: Object.assign({}, NU, { uFaceK: { value: 0 }, uPress: press }, film ? FLAMP.u : {}, u),
      lamps: false,
      tinted: true,
      vp:
        'uniform vec3 uShift;\n' +
        vp +
        'flat varying int nI; varying vec3 nT0,nT1; varying vec2 nUv; varying vec4 nX;\n' +
        (kind === 'cloth' ? 'varying vec3 nRest;\n' : '') +
        (S.vp || ''),
      vb:
        'transformed=uNO[nSl]+nRp; ' +
        tiles +
        (hair
          ? ' nUv=vec2(0.); nX=vec4(1.,step(.5,aH.w),uNP[nSl].z>.5?uNP[nSl].z-1.:(aH.w*255.-128.*step(.5,aH.w))/127.,step(.5,uNP[nSl].z)); nTv=mat3(viewMatrix)*nTa; nHs=vec4(nSd,nAl,nWa,aH.y); nSeed=aH.x;'
          : ' nUv=uv; nX=aX;') +
        (kind === 'cloth' ? ' nRest=aP.xyz*2.05;' : '') +
        (S.vb || ''),
      fp: NG.base + NF_SKY + NF_ALL + 'varying vec2 nUv; varying vec4 nX;\n' + S.fp,
      map: S.map,
      rough: S.rough,
      norm: S.norm,
      phys: S.phys,
      env: NF_FILL,
      lampMul: '*(1.-uNK[nI].w)',
    });
  const f = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    f.call(m, s, r);
    s.vertexShader = s.vertexShader
      .replace('#include <beginnormal_vertex>', (hair ? 'nearH(-uNC[int(iR.y+.5)],false);' : 'nearV();') + ' vec3 objectNormal=nNo;')
      .replace('#include <begin_vertex>', 'vec3 transformed;')
      .replace(
        '#include <project_vertex>',
        'vec4 mvPosition=vec4(mat3(viewMatrix)*(nRp+uNC[nSl]),1.); gl_Position=projectionMatrix*mvPosition;',
      )
      /* the city's own shadow of him is made of blocks nine centimetres wide: he looks past himself, a little towards the sun */ .replace(
        '#include <shadowmap_vertex>',
        '#include <shadowmap_vertex>\n#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0\n vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(transformed+uShift,1.);\n#endif\n',
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + NF_RE)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + NF_LAMPS(film));
    if (film) s.fragmentShader = s.fragmentShader.replace('void main() {', FLAMP.pars + 'void main() {');
  };
  if (hair) {
    m.alphaToCoverage = Q.msaa > 0;
    NEARP.hairM.push(m);
  }
  PROBE.mats.push(m);
  if (PROBE.on && PROBE.out) m.envMap = PROBE.out.texture;
  m.press = press;
  return m;
}
/* depth only: for the city's shadow and the film lamps (their camera is the lamp) */
function nearDepth(hair, u, side, push) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side }),
    U = Object.assign({}, NU, { uFaceK: { value: 0 }, uTime: GU.uTime, uSun: GU.uSun }, u);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\n' + (hair ? 'const float uNx=0.; float uNQw();\n' + NV_HAIR + 'float uNQw(){ return 0.; }\n' : NV_MESH),
      )
      .replace(
        '#include <begin_vertex>',
        (hair ? 'nearH(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]),true);' : 'nearV();') +
          ' vec3 transformed=uNO[nSl]+nRp;' +
          (push
            ? /* his shadow for the street starts an arm's length behind him: so it never falls on himself in blocks */ ' transformed-=uSun*min(.40,max(0.,nRp.y)*.8);'
            : ''),
      );
    if (push) s.vertexShader = s.vertexShader.replace('uniform highp sampler2D uNB;', 'uniform vec3 uSun; uniform highp sampler2D uNB;');
  };
  m.customProgramCacheKey = () => 'near_depth' + (hair ? 'H' : push ? 'P' : '');
  return m;
}
/* the same for his own shadow picture: relative to his feet, so without rounding */
const nearTile = (hair, u, side) =>
  new THREE.ShaderMaterial({
    side,
    uniforms: Object.assign({}, NU, { uFaceK: { value: 0 }, uTime: GU.uTime, uTL: NEARP.uTL, uTV: NEARP.uTV }, u),
    vertexShader:
      'uniform mat4 uTL; uniform vec4 uTV;\n' +
      (hair ? 'const float uNx=0.; float uNQw();\n' + NV_HAIR + 'float uNQw(){ return 0.; }\n' : NV_MESH) +
      'void main(){ ' +
      (hair ? 'nearH(uTV.xyz,true);' : 'nearV();') +
      ' gl_Position=abs(iR.y-uTV.w)<.5?uTL*vec4(nRp,1.):vec4(2.,2.,2.,1.); }',
    fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }',
  });
NEARP.uTL = { value: new M4() };
NEARP.uTV = { value: new THREE.Vector4() };
/* ---------- loading ---------- */
const unzipB = s => new Response(new Blob([b64(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
async function nearPic(s, size, srgb, rep) {
  const b = await createImageBitmap(new Blob([b64(s)], { type: 'image/avif' }), {
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
      resizeWidth: size,
      resizeHeight: size,
      resizeQuality: 'high',
    }),
    t = b.data ? new THREE.DataTexture(b.data, size, size) : new THREE.Texture(b);
  t.flipY = false;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  renderer.initTexture(t);
  if (b.close) b.close();
  return t;
}
function porePic() {
  const S = 512,
    rt = new THREE.WebGLRenderTarget(S, S, {
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      anisotropy: 4,
    }),
    m = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader:
        NG.pores +
        'varying vec2 v; void main(){ float e=1./512.,h=porH(v),x=porH(v+vec2(e,0.)),y=porH(v+vec2(0.,e)); gl_FragColor=vec4(clamp((h-x)*2.2+.5,0.,1.),clamp((h-y)*2.2+.5,0.,1.),clamp(.5-h*.6,0.,1.),1.); }',
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
    s = new THREE.Scene(),
    q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
  q.frustumCulled = false;
  s.add(q);
  const old = renderer.getRenderTarget(),
    su = renderer.shadowMap.needsUpdate;
  renderer.shadowMap.needsUpdate = false;
  renderer.setRenderTarget(rt);
  renderer.render(s, new THREE.Camera());
  renderer.setRenderTarget(old);
  renderer.shadowMap.needsUpdate = su;
  q.geometry.dispose();
  m.dispose();
  return rt.texture;
}
/* columns of differences -> points for the card */
function nearGeo(raw, l) {
  const U = (T, o, c) => undelta(raw, T, o, l.v, c),
    g = new THREE.InstancedBufferGeometry(),
    v = l.v,
    p = U(Int16Array, l.p, 3),
    P = new Int16Array(v * 4),
    x = U(Uint8Array, l.x, 4),
    f = l.f === undefined ? null : U(Uint8Array, l.f, 1);
  for (let i = 0; i < v; i++) {
    P[i * 4] = p[i * 3];
    P[i * 4 + 1] = p[i * 3 + 1];
    P[i * 4 + 2] = p[i * 3 + 2];
    x[i * 4 + 3] = f ? f[i] : 0;
  }
  g.setAttribute('aP', new THREE.BufferAttribute(P, 4, true));
  g.setAttribute('aN', new THREE.BufferAttribute(U(Int16Array, l.n, 2), 2, true));
  const u = U(Uint16Array, l.u, 2);
  if (l.us === 1 && !l.uo) g.setAttribute('uv', new THREE.BufferAttribute(u, 2, true));
  else {
    const w = new Float32Array(v * 2);
    for (let i = 0; i < v * 2; i++) w[i] = (u[i] / 65535) * l.us + l.uo;
    g.setAttribute('uv', new THREE.BufferAttribute(w, 2));
  }
  g.setAttribute('aX', new THREE.BufferAttribute(x, 4, true));
  g.setAttribute('aJ', new THREE.BufferAttribute(U(Uint8Array, l.j, 4), 4));
  g.setAttribute('aW', new THREE.BufferAttribute(U(Uint8Array, l.w, 4), 4, true));
  if (l.k !== undefined) g.setAttribute('aK', new THREE.BufferAttribute(U(Uint8Array, l.k, 4), 4, true));
  if (l.a !== undefined) {
    g.setAttribute('aA', new THREE.BufferAttribute(U(Uint8Array, l.a, 4), 4, true));
    g.setAttribute('aB', new THREE.BufferAttribute(U(Uint8Array, l.b, 4), 4, true));
  }
  g.setIndex(
    new THREE.BufferAttribute(
      v < 65536 ? Uint16Array.from(undelta(raw, Int16Array, l.t, l.i, 1)) : Uint32Array.from(undelta(raw, Int32Array, l.t, l.i, 1)),
      1,
    ),
  );
  return g;
}
/* h.fine: a soft bend is laid through the points of every strand, twice as many as the package has; else a curl shows its corners */
const nearPer = h => ((h.fine ? h.k * 2 - 1 : h.k) - 1) * 6;
function nearStrands(raw, h, sc, face) {
  const n = h.n,
    K0 = h.k,
    N0 = n * K0,
    k = h.fine ? K0 * 2 - 1 : K0,
    N = n * k,
    D = new Int16Array(raw, h.p, 3 * N0),
    wd = new Uint8Array(raw, h.w, n),
    sd = new Uint8Array(raw, h.s, n),
    ao = new Uint8Array(raw, h.o, N0),
    lo = new Uint8Array(raw, h.l, N0),
    at = (a, j, i) => (k === K0 ? a[j * n + i] : (a[(j >> 1) * n + i] + a[((j + 1) >> 1) * n + i]) >> 1),
    tg = new Uint8Array(raw, h.g, n),
    fa = new Uint8Array(raw, h.a, 4 * n),
    fb = new Uint8Array(raw, h.b, 4 * n),
    P = new Int16Array(N * 8),
    T = new Int8Array(N * 8),
    H = new Uint8Array(N * 8),
    A = face && new Uint8Array(N * 8),
    B = face && new Uint8Array(N * 8),
    I = new Uint32Array(n * (k - 1) * 6),
    q = new Int32Array(k * 3);
  let o = 0,
    x = 0;
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) {
      let v = 0;
      const s = k === K0 ? 1 : 2;
      for (let j = 0; j < K0; j++) {
        v = ((v + D[(c * K0 + j) * n + i]) << 16) >> 16;
        q[j * s * 3 + c] = v;
      }
      if (s > 1)
        for (let j = 1; j < k; j += 2) {
          const a = q[(j - 1) * 3 + c],
            b = q[(j + 1) * 3 + c];
          q[j * 3 + c] = Math.round(
            (9 * (a + b) - (j > 1 ? q[(j - 3) * 3 + c] : 2 * a - b) - (j < k - 2 ? q[(j + 3) * 3 + c] : 2 * b - a)) / 16,
          );
        }
    }
    for (let j = 0; j < k; j++) {
      const a = Math.max(0, j - 1) * 3,
        b = Math.min(k - 1, j + 1) * 3,
        tx = q[b] - q[a],
        ty = q[b + 1] - q[a + 1],
        tz = q[b + 2] - q[a + 2],
        l = 127 / (Math.hypot(tx, ty, tz) || 1),
        u = j / (k - 1),
        W = Math.max(
          130,
          Math.round(
            (wd[i] / 255) * 32767 * (u < 0.55 ? 1 : 1 - (1 - h.tip) * Math.pow((u - 0.55) / 0.45, 1.3)) * Math.min(1, 0.55 + u * 6),
          ),
        );
      for (let s = 0; s < 2; s++) {
        const e = o * 4;
        P[e] = q[j * 3];
        P[e + 1] = q[j * 3 + 1];
        P[e + 2] = q[j * 3 + 2];
        P[e + 3] = s ? W : -W;
        T[e] = tx * l;
        T[e + 1] = ty * l;
        T[e + 2] = tz * l;
        T[e + 3] = Math.round(u * 127);
        H[e] = sd[i];
        H[e + 1] = at(ao, j, i);
        H[e + 2] = at(lo, j, i);
        H[e + 3] = tg[i];
        if (A)
          for (let c = 0; c < 4; c++) {
            A[e + c] = fa[c * n + i];
            B[e + c] = fb[c * n + i];
          }
        o++;
      }
      if (j < k - 1) {
        const z = (i * k + j) * 2;
        I[x++] = z;
        I[x++] = z + 1;
        I[x++] = z + 2;
        I[x++] = z + 2;
        I[x++] = z + 1;
        I[x++] = z + 3;
      }
    }
  }
  /* last number of a strand. Scalp: 128 = a single hair, below that its share of grey; beard: his moustache; lashes: the upper ones */ if (
    !h.g7
  ) {
    const on = h.k === 11 ? 128 : 255;
    /* Arjun's older numbering */ for (let i = 3; i < H.length; i += 4) H[i] = H[i] ? on : 0;
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('aP', new THREE.BufferAttribute(P, 4, true));
  g.setAttribute('aT', new THREE.BufferAttribute(T, 4, true));
  g.setAttribute('aH', new THREE.BufferAttribute(H, 4, true));
  if (A) {
    g.setAttribute('aA', new THREE.BufferAttribute(A, 4, true));
    g.setAttribute('aB', new THREE.BufferAttribute(B, 4, true));
  }
  g.setIndex(new THREE.BufferAttribute(I, 1));
  return g;
}
/* both eyeballs, 18 mm, with the clear cap in front; they look along z and are turned by joints 94 and 95 */
function nearEyes(C, sc, R = 0.018) {
  const th = [],
    m = 40,
    P = [],
    Nn = [],
    Qd = [],
    I = [];
  for (let i = 0; i < 15; i++) th.push((i / 14) * 0.36);
  for (let i = 1; i <= 18; i++) th.push(0.36 + (i / 18) * 0.99);
  const at = (t, f) => {
    const s = Math.sin(t),
      x = s * Math.cos(f),
      y = s * Math.sin(f),
      z = Math.cos(t),
      r = s * R,
      b = Math.pow(Math.max(0, 1 - (r / (R * 0.3444)) ** 2), 1.6) * R * 0.061;
    return [x * R, y * R, z * R + b, x, y, z];
  };
  for (const sd of [1, -1]) {
    const o = P.length / 4;
    for (let i = 0; i < th.length; i++)
      for (let j = 0; j <= m; j++) {
        const f = (j / m) * TAU,
          a = at(th[i], f),
          e = 0.004,
          b = at(th[i] + e, f),
          c = at(th[i], f + 0.02),
          t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
          u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = t[1] * u[2] - t[2] * u[1],
          ny = t[2] * u[0] - t[0] * u[2],
          nz = t[0] * u[1] - t[1] * u[0],
          l = Math.hypot(nx, ny, nz);
        if (l < 1e-12) {
          nx = a[3];
          ny = a[4];
          nz = a[5];
          l = 1;
        }
        if (nx * a[3] + ny * a[4] + nz * a[5] < 0) l = -l;
        nx /= l;
        ny /= l;
        nz /= l;
        const q = Math.abs(nx) + Math.abs(ny) + Math.abs(nz);
        let ox = nx / q,
          oy = ny / q;
        if (nz < 0) {
          const s = ox;
          ox = (1 - Math.abs(oy)) * (s >= 0 ? 1 : -1);
          oy = (1 - Math.abs(s)) * (oy >= 0 ? 1 : -1);
        }
        P.push(Math.round((C[0] * sd + a[0]) / sc), Math.round((C[1] + a[1]) / sc), Math.round((C[2] + a[2]) / sc), 0);
        Nn.push(Math.round(ox * 32767), Math.round(oy * 32767));
        Qd.push(a[3], a[4], a[5], sd);
      }
    for (let i = 0; i < th.length - 1; i++)
      for (let j = 0; j < m; j++) {
        const a = o + i * (m + 1) + j,
          b = a + m + 1;
        if (i) I.push(a, b, a + 1);
        I.push(a + 1, b, b + 1);
      }
  }
  const n = P.length / 4,
    g = new THREE.InstancedBufferGeometry(),
    J = new Uint8Array(n * 4),
    W = new Uint8Array(n * 4),
    X = new Uint8Array(n * 4),
    A = new Uint8Array(n * 4),
    B = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    J[i * 4] = 5;
    W[i * 4] = 255;
    X[i * 4] = 255;
    A[i * 4] = Qd[i * 4 + 3] > 0 ? 26 : 27;
    B[i * 4] = 255;
  }
  g.setAttribute('aP', new THREE.BufferAttribute(new Int16Array(P), 4, true));
  g.setAttribute('aN', new THREE.BufferAttribute(new Int16Array(Nn), 2, true));
  g.setAttribute('uv', new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true));
  g.setAttribute('aX', new THREE.BufferAttribute(X, 4, true));
  g.setAttribute('aJ', new THREE.BufferAttribute(J, 4));
  g.setAttribute('aW', new THREE.BufferAttribute(W, 4, true));
  g.setAttribute('aA', new THREE.BufferAttribute(A, 4, true));
  g.setAttribute('aB', new THREE.BufferAttribute(B, 4, true));
  g.setAttribute('aQ', new THREE.BufferAttribute(new Float32Array(Qd), 4));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1));
  return g;
}
/* one surface: its mesh in the scene, its twin for the shadow picture */
/* K = the kit it belongs to: everything of one person (Arjun, or somebody of the cast) */
NEARP.add = function (name, g, mat, o = {}, K = this.hero) {
  const hair = !!o.hair,
    side = o.side ?? THREE.FrontSide,
    a = new THREE.InstancedBufferAttribute(new Float32Array(NSL * 4), 4);
  a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iR', a);
  g.instanceCount = 0;
  g.boundingSphere = new THREE.Sphere(new V3(), 1e5);
  const du = Object.assign(
      { uFaceK: { value: o.face ? 1 : 0 }, uPress: { value: o.press || 0 } },
      hair ? { uH: o.hair.t, uHB: o.hair.b } : {},
    ),
    m = new THREE.Mesh(g, mat);
  if (o.press) mat.press.value = o.press;
  m.frustumCulled = false;
  m.receiveShadow = true;
  m.castShadow = true;
  m.visible = false;
  m.renderOrder = o.order || 0;
  m.layers.set(o.mirror ? LAYER_DYN : LAYER_FX);
  m.customDepthMaterial = nearDepth(hair, du, hair ? THREE.DoubleSide : side, o.mirror);
  const M = (K.M[name] = {
    name,
    K,
    m,
    g,
    a,
    n: 0,
    mx: NSL,
    near: true,
    hair: o.hair || null,
    big: o.big || 0,
    cnt: g.index.count,
    keep: 1,
  });
  m.onBeforeRender = (r, s, cam) => {
    NEARP.look(cam);
    if (hair) g.setDrawRange(0, M.dr || Infinity);
  };
  if (o.first) g.setDrawRange(0, o.first);
  scene.add(m);
  if (o.mirror) this.X.push(M);
  else HUM.near.push(M);
  if (!o.noShadow) {
    const t = (M.t = new THREE.Mesh(g, nearTile(hair, du, hair ? THREE.DoubleSide : side)));
    t.frustumCulled = false;
    t.matrixAutoUpdate = false;
    t.visible = false;
    t.onBeforeRender = () => {
      if (hair) g.setDrawRange(0, M.dt || Infinity);
    };
    this.ts.add(t);
  }
  return M;
};
/* where the eye is, seen from each of them, in full precision */
NEARP.look = function (cam) {
  const e = cam.matrixWorld.elements;
  for (const S of this.S) if (S.used) NU.uNC.value[S.i].set(S.o[0] - e[12], S.o[1] - e[13], S.o[2] - e[14]);
};
/* the light for the older figures, asked for by 13b while the people are loading; nothing on the weakest setting */
NEARP.folk = function () {
  if (CHEAP || NOGL || !Q.level) return null;
  this.ts = new THREE.Scene();
  this.ts.matrixWorldAutoUpdate = false;
  this.cam = new THREE.Camera();
  if (!NU.uPore.value) NU.uPore.value = porePic();
  this.tiles();
  this.fl = this.live = true;
  NS_FOLK.u = NU;
  return NS_FOLK;
};
/* their twins for the shadow picture: one for every mesh of 13b */
NEARP.twins = function () {
  if (this.fm === undefined) {
    const u = HUM.base;
    this.fm = u
      ? new THREE.ShaderMaterial({
          side: THREE.DoubleSide,
          uniforms: Object.assign({}, u, { uTL: this.uTL, uTV: this.uTV }),
          vertexShader:
            'uniform float uHT; uniform mat4 uTL; uniform vec4 uTV;\n' +
            HSKIN +
            'void main(){ hum_(); gl_Position=abs(iR.y-1.-uTV.w)<.5&&(hK<512.||hK>=768.)?uTL*vec4(hR,1.):vec4(2.,2.,2.,1.); }',
          fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }',
        })
      : null;
  }
  if (this.fm)
    for (const M of HUM.near)
      if (!M.near && !M.t) {
        const t = (M.t = new THREE.Mesh(M.g, this.fm));
        t.frustumCulled = false;
        t.matrixAutoUpdate = false;
        t.visible = false;
        this.ts.add(t);
      }
};
async function loadNear() {
  const D = JSON.parse(await asset('hero')),
    H = D.h,
    K0 = (NEARP.hero = { name: 'hero', H: D.h, M: (NEARP.M = {}), sex: 'm', used: 0, on: true });
  NEARP.kits.push(K0);
  const raw = await unzipB(D.bin),
    I = D.img,
    N = NEARP,
    big = Q.level > 1 ? 2048 : 1024,
    V = v => ({ value: v });
  N.H = H;
  N.X = [];
  if (!N.ts) {
    N.ts = new THREE.Scene();
    N.ts.matrixWorldAutoUpdate = false;
    N.cam = new THREE.Camera();
  }
  const [hc, hn, hm, bc, bn, bm, pr] = await Promise.all([
    nearPic(I.hc, big, true),
    nearPic(I.hn, big, false),
    nearPic(I.hm, 512, false),
    nearPic(I.bc, big, true),
    nearPic(I.bn, 1024, false),
    nearPic(I.bm, 512, false),
    nearPic(I.pr, 1024, true, true),
  ]);
  if (!NU.uPore.value) NU.uPore.value = porePic();
  NU.uNB.value = N.bt = rowTex(NJN * 3, NSL);
  const face = { value: 1 },
    skT = (N.skT = V(N.skin0.clone())),
    G = k => nearGeo(raw, H.mesh[k]),
    none = V(new V3(-1, 0, 0)),
    dye = (N.dye = V(new V3(-1, 0, 0))),
    den = (N.den = V(new V3(1, 1, 1))),
    cl = (kind, tint, o = {}) =>
      nearMat(
        'cloth',
        Object.assign({ uNc: V(bc), uNn: V(bn), uNm: V(bm), uTint: V(new V3(...tint)), uDye: none, uKind: V(kind) }, o.u || {}),
        o,
      ),
    DS = { side: THREE.DoubleSide };
  N.hc = V(new V3(0.0105, 0.008, 0.0065));
  N.hg = V(new V3(0.42, 0.4, 0.37));
  N.add(
    'head',
    G('head'),
    nearMat('skin', { uFaceK: face, uNc: V(hc), uNn: V(hn), uNm: V(hm), uBody: V(0), uSkinT: skT, uSkinA: skT, uHairC: N.hc }),
    { face: 1, big: 2 },
  );
  N.add(
    'eyes',
    nearEyes(H.eye, H.sc),
    nearMat('eye', {
      uFaceK: face,
      uEyeC: V(new V3(...H.eye)),
      uIris: V(new V3(0.075, 0.032, 0.013)),
      uLidU: V(new THREE.Vector4(...H.lidU)),
      uLidL: V(new THREE.Vector4(...H.lidL)),
    }),
    { face: 1, noShadow: 1 },
  );
  N.add('trunk', G('trunk'), nearMat('skin', { uNc: V(bc), uNn: V(bn), uNm: V(bm), uBody: V(1), uSkinT: skT, uSkinA: skT, uHairC: N.hc }), {
    big: 2,
    press: 1.006,
  });
  const vest = [0.6, 0.565, 0.49];
  for (const [k, kind, tint, o, big_] of [
    ['vest', 2, vest, {}, 0],
    ['hems', 6, vest, {}, 0],
    ['legs', 0, [1, 1, 1], { u: { uTint: den } }, 1],
    ['boots', 0, [1, 1, 1], {}, 1],
    ['shirt', 1, [1, 1, 1], Object.assign({ u: { uNc: V(pr), uDye: dye } }, DS), 2],
    ['trim', 1, [1, 1, 1], Object.assign({ u: { uNc: V(pr), uDye: dye } }, DS), 2],
    ['buttons', 7, [0.55, 0.5, 0.42], {}, 0],
    ['chain', 3, [1, 0.71, 0.29], {}, 1],
    ['kada', 4, [0.62, 0.61, 0.6], {}, 0],
    ['rag', 5, [1, 1, 1], DS, 1],
  ])
    N.add(k, G(k), cl(kind, tint, o), {
      big: big_,
      side: o.side,
      /* the layers keep their order: shirt, chain, vest, skin */ press: {
        shirt: 1,
        trim: 1,
        buttons: 1,
        chain: 1.0015,
        vest: 1.003,
        hems: 1.003,
      }[k],
    });
  for (const [k, hairs, j, f] of [
    ['hair', 4, 63, 0],
    ['front', 3, 64, 0],
    ['beard', 1, 63, 1],
    ['brows', 1, 63, 1],
    ['lashes', 1, 63, 1],
  ]) {
    const h = H.hair[k];
    if (k === 'hair' && Q.level > 2) h.fine = 1;
    const u = V(new THREE.Vector4(h.ws, j, 1, 0)),
      t = V(new THREE.Vector4(h.ws, j, 1.15, 0)),
      b = V(new THREE.Vector2()),
      s = V(new THREE.Vector4(hairs, 0, 0.8, 1.01));
    N.add(
      k,
      nearStrands(raw, h, H.sc, !!f),
      nearMat('hair', { uFaceK: V(f), uH: u, uHB: b, uHS: s, uHairC: N.hc, uHairG: N.hg }, { side: THREE.DoubleSide }),
      { face: f, order: 1, big: k === 'hair' ? 1 : 0, hair: { h, u, t, b, s, per: nearPer(h) } },
    );
  }
  /* the far steps: two in the picture, and a third that only puddles and the street's shadow see (the last one without a body, for clothes of the older kind) */ {
    const u = {
        uNc: V(hc),
        uNm: V(hm),
        uBc: V(bc),
        uPr: V(pr),
        uSkinT: skT,
        uHairC: N.hc,
        uHairG: N.hg,
        uHS: N.M.hair.hair.s,
        uVest: V(new V3(...vest)),
        uDye: dye,
        uDen: den,
      },
      fm = nearMat('far', u, DS),
      g1 = G('far1'),
      g2 = G('far2'),
      twin = g => {
        const q = new THREE.InstancedBufferGeometry();
        for (const k in g.attributes) if (k !== 'iR') q.setAttribute(k, g.attributes[k]);
        q.setIndex(g.index);
        return q;
      },
      o = { side: THREE.DoubleSide, noShadow: 1 };
    N.add('far1', g1, fm, o);
    N.add('far2', g2, fm, o);
    N.add('mir', twin(g2), fm, Object.assign({ mirror: 1 }, o));
    N.add('mirh', twin(g2), fm, Object.assign({ mirror: 1, first: H.mesh.far2.hh }, o));
  }
  const HS = ['head', 'eyes', 'hair', 'front', 'beard', 'brows', 'lashes'],
    BS = ['trunk', 'vest', 'hems', 'legs', 'boots', 'shirt', 'trim', 'buttons', 'chain', 'kada', 'rag'];
  {
    const h = { K: K0, head: true, L: HS },
      b = { K: K0, head: false, L: BS };
    N.sets = { h_hero: h, xh_bare: h, xh_wood: h, b_hero: b };
  }
  if (!N.rt) N.tiles();
  N.on = N.live = true;
}
/* room for the shadow pictures: head and body of the nearest large, of the others small */
NEARP.tiles = function () {
  const T = (this.tile = CHEAP || NOGL ? 0 : [0, 512, 1024, 1024][Q.level]);
  if (this.rt) {
    this.rt.depthTexture.dispose();
    this.rt.dispose();
    this.rt = null;
  }
  this.lv = Q.level;
  if (!T) return;
  const d = new THREE.DepthTexture(T * 2, T * 1.5, THREE.UnsignedIntType);
  d.minFilter = d.magFilter = THREE.NearestFilter;
  this.rt = new THREE.WebGLRenderTarget(T * 2, T * 1.5, {
    depthTexture: d,
    format: THREE.RedFormat,
    generateMipmaps: false,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });
  NU.uTD.value = d;
  NU.uTS.value.z = [4, 8, 12, 16][Q.level];
};
{
  const lh = loadHumans;
  loadHumans = async function (p) {
    await lh(p);
    if (CHEAP || !asset.has('hero')) return;
    try {
      await loadNear();
      NEARP.cast();
      if (NEARP.fl && asset.has('fuzz')) await loadFuzz();
    } catch (e) {
      NEARP.on = false;
      NEARP.log = String(e && e.message);
      console.warn('close-up people', e);
    }
  };
}
/* ---------- people of the cast with a head of their own: build/pack/near_NAME.json (people/near/person.py). Each is a part h_NAME that clothes lists can name; from afar, and until his package has arrived, one of the older heads stands in for him */
const NEARCAST = {
  imran: 'h_mx2',
  savita: 'h_fx5',
  kavya: 'h_f08',
  baban: 'h_a11',
  meera: 'h_f05',
  rustom: 'h_a14',
  vikram: 'h_mx4',
  tai: 'h_fmed',
  suresh: 'h_biz',
  sultan: 'h_mx3',
  patil: 'h_mx1',
  neha: 'h_fx1',
  chintu: 'h_med',
  lata: 'h_fx3',
};
NEARP.cast = function () {
  for (const n in NEARCAST) {
    const P = HUM.parts[NEARCAST[n]];
    if (!P || !asset.has('near_' + n)) continue;
    const K = { name: n, on: false, M: {}, used: 0 };
    this.kits.push(K);
    this.cast_.push(K);
    this.byHead['h_' + n] = K;
    HUM.parts['h_' + n] = Object.assign({}, P, {
      n: 'h_' + n,
      near: { K, head: true, L: ['head', 'eyes', 'hair', 'rim', 'beard', 'brows', 'lashes', 'stud'] },
    });
    /* whoever has a head of his own wears it, whatever the cast list (18l) names for him */ const C =
      typeof CAST !== 'undefined' && CAST[n];
    if (C && C.wear) {
      const w = C.wear;
      C.wear = () => {
        const o = w();
        o.head = 'h_' + n;
        if (!K.on) K.need = true;
        return o;
      };
    }
  }
  if (typeof CAST !== 'undefined')
    for (const n in CAST) {
      const C = CAST[n],
        w = C && C.wear;
      if (typeof w === 'function')
        C.wear = () => {
          const o = w();
          if (o) o.plain = 1;
          return o;
        };
    }
};
NEARP.cast_ = [];
NEARP.byHead = {};
/* When whose package comes. Nobody before the game runs, nothing begins in the middle of a film (only while its picture is black). First the packages of the first mission's people are fetched, one after the other, and kept. On the graphics card comes who has just
   been dressed for a scene (CAST.name.wear was called), who was asked for (NEARP.want('imran', 'savita')) or who stands within sixty metres. NEARP.ready('imran', 'savita') says whether they are there, NEARP.waiting() whether anybody dressed for a scene is still on his way: a film may wait for that behind its black, a second or two */
const NEARMAIN = ['imran', 'savita', 'kavya', 'baban', 'rustom'];
NEARP.want = function (...L) {
  for (const n of L.flat()) {
    const K = this.byHead['h_' + n];
    if (K && !K.on) K.need = true;
  }
};
NEARP.ready = function (...L) {
  return L.flat().every(n => {
    const K = this.byHead['h_' + n];
    return !K || K.on || K.bad || !Q.level;
  });
};
NEARP.waiting = function () {
  return !!Q.level && this.cast_.some(k => k.need && !k.on && !k.bad);
};
NEARP.bring = async function (K, card) {
  this.busy = true;
  try {
    if (!K.txt) K.txt = await asset('near_' + K.name);
    /* kept: a package can be asked for only once */ if (card) {
      await loadKit(K);
      K.on = K.hold = true;
      K.need = false;
      K.last = K.used = GU.uTime.value;
    }
  } catch (e) {
    K.bad = true;
    console.warn('close-up', K.name, e && e.message);
  }
  this.busy = false;
};
NEARP.tick = function () {
  const t = performance.now();
  if (t < (this.next || 0)) return;
  this.next = t + 250;
  if (this.busy || !Q.level || !GAME.on || (typeof CINE !== 'undefined' && CINE.on && !(CINE.fade >= 1))) return;
  if (!this.since) this.since = t;
  const now = GU.uTime.value;
  let K = null,
    d = 1e9;
  for (const k of this.cast_)
    if (!k.on && !k.bad) {
      const e = k.need ? 0 : now - (k.at ?? -9) < 1.5 && k.dist < 60 ? k.dist : 1e9;
      if (e < d) {
        d = e;
        K = k;
      }
    }
  if (K) {
    this.bring(K, true);
    return;
  }
  if (t - this.since > 4000)
    for (const n of NEARMAIN) {
      const k = this.byHead['h_' + n];
      if (k && !k.txt && !k.bad) {
        this.bring(k);
        return;
      }
    }
};
/* only so many at a time on the graphics card: whoever has not been seen for longest goes */
NEARP.room = function () {
  const top = [0, 3, 5, 7][Q.level],
    L = this.cast_.filter(k => k.on).sort((a, b) => a.used - b.used);
  while (L.length >= top) {
    const K = L.shift();
    if (GU.uTime.value - K.used < 3) break;
    for (const k in K.M) {
      const M = K.M[k];
      scene.remove(M.m);
      if (M.t) {
        this.ts.remove(M.t);
        M.t.material.dispose();
      }
      M.g.dispose();
      M.m.material.dispose();
      M.m.customDepthMaterial.dispose();
      HUM.near.splice(HUM.near.indexOf(M), 1);
      const i = PROBE.mats.indexOf(M.m.material);
      if (i >= 0) PROBE.mats.splice(i, 1);
    }
    for (const t of K.tex) t.dispose();
    K.M = {};
    K.on = false;
  }
};
async function loadKit(K) {
  const D = JSON.parse(K.txt),
    H = (K.H = D.h),
    raw = await unzipB(D.bin),
    N = NEARP,
    V = v => ({ value: v }),
    DS = { side: THREE.DoubleSide };
  N.room();
  const [hc, hn, hm] = (K.tex = await Promise.all([
    nearPic(D.img.hc, Q.level > 1 ? 1536 : 1024, true),
    nearPic(D.img.hn, Q.level > 1 ? 1024 : 512, false),
    nearPic(D.img.hm, 512, false),
  ]));
  const rest = () => new Promise(r => setTimeout(r, 0)),
    one = { value: 1 };
  K.M = {};
  K.sex = H.sex;
  K.skT = V(new V3(1, 1, 1));
  K.skA = V(new V3(...H.skin));
  const hcol = V(new V3(0.0105, 0.008, 0.0065)),
    hg = V(H.grey < 0.6 ? new V3(0.21, 0.2, 0.185) : new V3(0.42, 0.4, 0.37));
  N.add(
    'head',
    nearGeo(raw, H.mesh.head),
    nearMat('skin', {
      uFaceK: one,
      uBiY: V(K.sex === 'm' ? 1.72 : 1.64),
      uNc: V(hc),
      uNn: V(hn),
      uNm: V(hm),
      uBody: V(0),
      uSkinT: K.skT,
      uSkinA: K.skA,
      uHairC: H.grey > 0.6 ? V(new V3(0.11, 0.1, 0.09)) : hcol,
    }),
    { face: 1, big: 2 },
    K,
  );
  await rest();
  N.add(
    'eyes',
    nearEyes(H.eye, H.sc, H.r),
    nearMat('eye', {
      uFaceK: one,
      uEyeC: V(new V3(...H.eye)),
      uIris: V(new V3(...H.look)),
      uLidU: V(new THREE.Vector4(...H.lidU)),
      uLidL: V(new THREE.Vector4(...H.lidL)),
    }),
    { face: 1, noShadow: 1 },
    K,
  );
  for (const [k, hairs, f] of [
    ['hair', 4, 0],
    ['rim', 4, 0],
    ['beard', 1, 1],
    ['brows', 1, 1],
    ['lashes', 1, 1],
  ]) {
    const h = H.hair[k];
    if (!h) continue;
    await rest();
    const top = k === 'hair' || k === 'rim';
    if (top) h.g7 = 1;
    if (k === 'hair' && h.k < 9 && Q.level > 1) h.fine = 1;
    const j = H.plait ? 3 : 63,
      u = V(new THREE.Vector4(h.ws, j, 1, 0)),
      t = V(new THREE.Vector4(h.ws, j, 1.15, 0)),
      b = V(new THREE.Vector2()),
      g = V(new THREE.Vector4(hairs, top ? H.grey : k === 'lashes' ? 0 : H.beard_grey * (k === 'brows' ? 0.8 : 1), 0.8, 1.01));
    N.add(
      k,
      nearStrands(raw, h, H.sc, !!f),
      nearMat('hair', { uFaceK: V(f), uH: u, uHB: b, uHS: g, uHairC: hcol, uHairG: hg }, DS),
      { face: f, order: 1, big: k === 'hair' ? 1 : 0, hair: { h, u, t, b, s: g, per: nearPer(h) } },
      K,
    );
  }
  if (H.stud) {
    /* a small gold stud in the left wing of the nose */ const s = new THREE.IcosahedronGeometry(0.0011, 2),
      p = s.attributes.position,
      n = p.count,
      g = new THREE.InstancedBufferGeometry(),
      P = new Int16Array(n * 4),
      Nn = new Int16Array(n * 2),
      J = new Uint8Array(n * 4),
      W = new Uint8Array(n * 4),
      X = new Uint8Array(n * 4).fill(255),
      I = new Uint16Array(n);
    for (let i = 0; i < n; i++) {
      I[i] = i;
      const v = [p.getX(i), p.getY(i), p.getZ(i)],
        l = Math.hypot(...v),
        q = Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]) || 1;
      let ox = v[0] / q,
        oy = v[1] / q;
      if (v[2] < 0) {
        const a = ox;
        ox = (1 - Math.abs(oy)) * (a >= 0 ? 1 : -1);
        oy = (1 - Math.abs(a)) * (oy >= 0 ? 1 : -1);
      }
      for (let e = 0; e < 3; e++) P[i * 4 + e] = Math.round((H.stud[e] + v[e]) / H.sc);
      Nn[i * 2] = ox * 32767;
      Nn[i * 2 + 1] = oy * 32767;
      J[i * 4] = 5;
      W[i * 4] = 255;
      X[i * 4 + 3] = 0;
    }
    g.setAttribute('aP', new THREE.BufferAttribute(P, 4, true));
    g.setAttribute('aN', new THREE.BufferAttribute(Nn, 2, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true));
    g.setAttribute('aX', new THREE.BufferAttribute(X, 4, true));
    g.setAttribute('aJ', new THREE.BufferAttribute(J, 4));
    g.setAttribute('aW', new THREE.BufferAttribute(W, 4, true));
    g.setIndex(new THREE.BufferAttribute(I, 1));
    N.add(
      'stud',
      g,
      nearMat('cloth', { uNc: V(hc), uNn: V(hn), uNm: V(hm), uTint: V(new V3(1, 0.71, 0.29)), uDye: V(new V3(-1, 0, 0)), uKind: V(3) }),
      { noShadow: 1 },
      K,
    );
  }
}
/* ---------- strands for the crowd (build/pack/fuzz.json, people/near/crowd_hair.py): whoever stands close by gets real hair over the photographed one. One set for every kind of head, made when it is first needed ---------- */
NEARP.mob = [0, 3, 7, 9];
/* so many of the crowd, by quality */ NEARP.fuzzAt = [0, 4.5, 8, 10]; /* metres */
async function loadFuzz() {
  const D = JSON.parse(await asset('fuzz'));
  NEARP.fz = { H: D.h, raw: await unzipB(D.bin), kits: {} };
  if (!NU.uNB.value) NU.uNB.value = NEARP.bt = rowTex(NJN * 3, NSL);
}
NEARP.fuzzKit = function (n) {
  const F = this.fz;
  let K = F.kits[n];
  if (K) return K;
  const h = F.H.sets[n],
    V = v => ({ value: v }),
    l = h.c,
    u = V(new THREE.Vector4(h.ws, 63, 1, 0)),
    t = V(new THREE.Vector4(h.ws, 63, 1.15, 0)),
    b = V(new THREE.Vector2()),
    s = V(new THREE.Vector4(4, 0, 0.8, 1.01));
  K = F.kits[n] = { name: 'fuzz_' + n, fuzz: true, long: h.long, on: true, M: {}, used: 0, d: 1e9 };
  this.add(
    'hair',
    nearStrands(F.raw, h, F.H.sc, false),
    nearMat(
      'hair',
      {
        uFaceK: V(0),
        uH: u,
        uHB: b,
        uHS: s,
        uHairC: V(new V3(l * 1.05, l * 0.93, l * 0.84)),
        uHairG: V(new V3(1.05, 1.02, 0.97).multiplyScalar(0.1 + (l / 0.62) * 2.1)),
      },
      { side: THREE.DoubleSide },
    ),
    { order: 1, big: 1, hair: { h, u, t, b, s, per: nearPer(h) } },
    K,
  );
  this.kits.push(K);
  return K;
};
NEARP.fuzz = function (P, S, row, a, b) {
  const n = this.fz.H.of[P.n],
    top = this.fuzzAt[Q.level];
  if (!n || S.dl > top || S.fz) return;
  const g = S.c.o && S.c.o.g;
  S.cap = 0;
  if (g) {
    this.cover ??= new Set(Object.keys(TH).filter(k => TH[k].at === HEADO));
    for (const e of g)
      if (e && this.cover.has(e[0])) {
        if (e[0] === 'hood' || e[0] === 'jata' || e[0] === 'turban' || e[0] === 'helmetB') return;
        S.cap = 1;
      }
  }
  const K = this.fuzzKit(n),
    M = K.M.hair;
  if (M.n >= NSL) return;
  const i = M.n++ * 4,
    A = M.a.array;
  A[i] = row;
  A[i + 1] = S.i;
  A[i + 2] = a;
  A[i + 3] = b;
  S.fz = K;
  S.thin = sat((S.dl - top * 0.75) / (top * 0.22));
};
/* his head and shoulders into the near table, measured from his feet */
NEARP.lend = function (S) {
  const A = HUM.ba,
    B = this.B,
    r = S.r * NJ * 12,
    o = S.i * NJN * 12,
    age = HUM.wa[(S.y - HUM.rb) * 24 + 19] % 1;
  for (const [from, to] of [
    [3, 3],
    [5, 5],
    [S.fz.long ? 3 : 5, 63],
  ]) {
    const a = r + from * 12,
      b = o + to * 12;
    for (let k = 0; k < 12; k++) B[b + k] = A[a + k];
    for (let e = 0; e < 3; e++) B[b + 3 + e * 4] = A[a + 3 + e * 4] - S.o[e];
  }
  NU.uNP.value[S.i].set(S.thin, typeof WX !== 'undefined' ? sat(WX.wind || 0) : 0.2, 1 + clamp(age, 0, 0.98), S.cap);
};
/* ---------- drawing ---------- */
NEARP.wrap = function () {
  const dp = drawPerson;
  drawPerson = function (c, l) {
    const w = NEARP.who,
      k_ = c.o && NEARP.byHead[c.o.head];
    if (k_) {
      k_.at = GU.uTime.value;
      k_.dist = Math.hypot(c.x - camera.position.x, c.z - camera.position.z);
    }
    NEARP.who = c;
    NEARP.cur = null;
    const o = c.o,
      a = o && o.age,
      t = o && o.shirt && w !== c ? NEARP.cloth(o) : 0;
    if (t) o.age = ((a || 0) % 8) + t;
    dp(c, l);
    if (t) o.age = a;
    NEARP.who = w;
    NEARP.cur = null;
  };
};
NEARP.wrap();
for (let i = 0; i < NSL; i++)
  NEARP.S.push({
    i,
    used: false,
    old: false,
    y: -1,
    c: null,
    r: 0,
    o: [0, 0, 0],
    d: 0,
    f: null,
    kd: [0, 1, 0],
    kc: [0, 0, 0],
    ks: 0,
    kt: -9,
  });
NEARP.begin = function () {
  if (!this.live) return;
  if (this.cast_.length) this.tick();
  this.cur = this.cf = null;
  this.n = 0;
  this.crowd.length = 0;
  for (const S of this.S) S.used = false;
  if (!this.on) return;
  for (const M of this.X) M.n = 0;
  const P = HUM.parts;
  for (const k in this.sets) if (P[k] && !P[k].near) P[k].near = this.sets[k];
};
/* 13b asks for every part of everybody near: -1 = he has been taken over by the bodies of this file, else his place in the shadow picture (0 none) */
NEARP.crowd = [];
NEARP._f = { y: -1, s: null };
NEARP.enter = function (P, row, a, b) {
  if (P.near && this.take(P, row, a, b)) return -1;
  if (!this.fl) return 0;
  const y = row % 4096;
  let F = this.cf;
  if (!F || F.y !== y) F = this.cf = this.meet(y);
  const S = F.s;
  if (S && S.old && P.k === 'head' && this.fz) this.fuzz(P, S, row, a, b);
  return S ? S.i + 1 : 0;
};
/* what his shirt is woven like: 0 plain, 1 fine stripes, 2 checks, 3 window panes, 4 broad stripes, 5 small flowers, 6 bands across a T-shirt. Uniforms, the cast and whoever wears khaki stay plain. It travels in front of his age: 8 for each kind */
const PATY = {
    b_biz: 0,
    b_a14: 0,
    b_a08: 0,
    b_a11: 0,
    b_wood: 0,
    b_fmed: 1,
    b_f06: 1,
    b_a09: 2,
    b_f08: 2,
  } /* shirts with buttons, women's long shirts, T-shirts */,
  PATNO = new Set(['police', 'traffic', 'guard', 'coolie', 'dabbawala', 'rider', 'sweeper', 'walker', 'jogger', 'hijab', 'driver']);
function patOf(o) {
  const T = HUM.by[o.ty],
    k = PATY[((!o.ty0 || o.ty0 === o.ty) && o.body) || (T && T.parts[1].n)],
    s = o.shirt;
  if (k === undefined || !s || o.plain || o === HERO || PATNO.has(o.role) || NEARP.byHead[o.head]) return 0;
  const [r, g, b] = s,
    mx = Math.max(r, g, b),
    mn = Math.min(r, g, b);
  if (!k && r > g && g > b * 1.35 && r < g * 1.55 && mx > 0.08 && mx < 0.5) return 0;
  const h = hash(Math.floor((r * 91 + g * 57 + b * 33 + (o.skin ? o.skin[0] * 71 : 0) + (o.size || 1) * 13 + (o.fat || 0) * 7) * 997));
  if (k === 1) return h < 0.42 ? 5 : 0;
  if (k === 2) return h < 0.24 ? 6 : 0;
  return h < 0.38 ? 0 : h < 0.57 ? 1 : h < 0.8 ? 2 : h < 0.9 ? 3 : mx - mn < 0.25 ? 4 : 1;
}
NEARP.cloth = o => {
  if (o.patT !== o.ty) {
    o.patT = o.ty;
    o.pat = patOf(o);
  }
  return o.pat * 8;
};
/* somebody of the older kind stands near: his eyes get a direction, and the two closest get a shadow picture of their own */
NEARP.meet = function (y) {
  const W = HUM.wa,
    i = (y - HUM.rb) * 24,
    c = this.who,
    F = this._f;
  F.y = y;
  F.s = null;
  if (c)
    for (const s of this.S)
      if (s.used && s.c === c && !s.old) {
        /* his head is one of the new ones */ s.folk = true;
        F.s = s;
        return F;
      }
  if (W[i + 11] % 2 >= 1 || !c) return F;
  /* the graphics card poses him from the store: far enough for a straight look */ const p = camera.position,
    d = Math.hypot(W[i] - p.x, W[i + 1] + 1.4 - p.y, W[i + 2] - p.z),
    dl = (d * Math.tan((camera.fov * PI) / 360)) / 0.554;
  /* a long lens brings him near */ if (dl > 11) return F;
  const r = W[i + 8] * NJ * 12 + 60,
    fem = W[i + 11] % 4 >= 2;
  NEARP.gaze(c, d, HUM.ba, r, 0, 0, 0, fem ? 1.6127 : 1.6862, fem ? 0.0291 : 0.0941);
  {
    /* at rest the lids hang a little over the iris: the library has them wide open */ const B = HUM.ba,
      k = (1 - Math.min(1, c.blk || 0)) * 0.0012;
    for (const j of [28, 29]) {
      const q = W[i + 8] * NJ * 12 + j * 12;
      for (let e = 0; e < 3; e++) B[q + 3 + e * 4] += (0.2 * B[r + e * 4 + 2] - B[r + e * 4 + 1]) * k;
    }
  }
  const f = c.nf;
  W[i + 4] = f.ex;
  W[i + 5] = Math.min(f.ey, 0.11);
  /* the lids of the older heads do not go up with the look */ W[i + 6] = f.pup;
  this.crowd.push(c);
  c.nd = d;
  if ((c.nq ?? 99) < this.mob[Q.level] && dl < 10 && this.rt) {
    let S = null;
    for (const s of this.S)
      if (!s.used && s.c === c) {
        S = s;
        break;
      }
    if (!S)
      for (const s of this.S)
        if (!s.used) {
          S = s;
          S.f = null;
          S.kt = -9;
          S.hide = null;
          break;
        }
    if (S) {
      S.used = S.old = S.head = true;
      S.folk = false;
      S.fz = null;
      S.ey = fem ? 1.6127 : 1.6861;
      S.ez = fem ? 0.0291 : 0.0941;
      S.c = c;
      S.y = y;
      S.r = W[i + 8];
      S.o[0] = W[i];
      S.o[1] = W[i + 1];
      S.o[2] = W[i + 2];
      S.d = d;
      S.dl = dl;
      this.n++;
      F.s = S;
    }
  }
  return F;
};
/* one part of somebody who may be drawn from close up. false = 13b does it the old way */
NEARP.take = function (P, row, a, b) {
  if (!this.on) return false;
  const y = row % 4096;
  const K_ = P.near.K;
  if (!K_.on) return false;
  if (K_.hold) {
    /* he has just arrived: from close by nobody shall see the change. It waits until he has been out of the picture for a moment, or stands further away */ const now =
        GU.uTime.value,
      i = (y - HUM.rb) * 24,
      p = camera.position;
    if (now - K_.last > 0.35 || (Math.hypot(HUM.wa[i] - p.x, HUM.wa[i + 2] - p.z) * Math.tan((camera.fov * PI) / 360)) / 0.554 > 9)
      K_.hold = false;
    K_.last = now;
    if (K_.hold) return false;
  }
  let S = this.cur;
  if (!S || S.y !== y) {
    S = this.slot(y, K_);
    if (!S) return false;
    this.cur = S;
  }
  const K = P.near.K,
    body = !P.near.head,
    L = S.lod ? (body ? NEARF0 : S.lod > 1 ? NEARF2 : NEARF1) : P.near.L;
  if (!body && K === this.hero) this.put(S.full ? 'mir' : 'mirh', S, row, a, b);
  const g = !body && this.who && this.who.o && this.who.o.g,
    bi = g && g.find(q => q[0] === 'bindi');
  for (const k of L) {
    const M = K.M[k];
    if (!M || M.n >= NSL || (S.hide && S.hide.has(k))) continue;
    const i = M.n++ * 4,
      A = M.a.array;
    A[i] = row;
    A[i + 1] = S.i;
    A[i + 2] = a;
    A[i + 3] = k === 'head' ? (bi && bi[1] ? packC(bi[1]) : 0) : b;
  }
  return true;
};
const NEARF0 = [],
  NEARF1 = ['far1', 'eyes', 'hair', 'front'] /* the outline of a head is its hair: a few hundred broad strands stay */,
  NEARF2 = ['far2'];
NEARP.put = function (k, S, row, a, b) {
  const M = this.M[k];
  if (M.n >= NSL) return;
  const i = M.n++ * 4,
    A = M.a.array;
  A[i] = row;
  A[i + 1] = S.i;
  A[i + 2] = a;
  A[i + 3] = b;
};
NEARP.slot = function (y, K) {
  const W = HUM.wa,
    i = (y - HUM.rb) * 24,
    c = this.who;
  if (W[i + 11] % 2 >= 1) return null;
  const p = camera.position,
    d = Math.hypot(W[i] - p.x, W[i + 1] + 1.3 - p.y, W[i + 2] - p.z);
  if (d > this.far) return null;
  if (K !== this.hero && (d * Math.tan((camera.fov * PI) / 360)) / 0.554 > this.steps[Q.level] * (K.near ? 1.08 : 1)) {
    K.near = false;
    return null;
  }
  K.near = true;
  K.used = GU.uTime.value;
  let S = null;
  for (const s of this.S)
    if (s.used && c && s.c === c) {
      /* he is drawn once more in the same picture (19z): what was handed in before is taken back */ S = s;
      for (const k in K.M) {
        const M = K.M[k];
        if (M.n && M.a.array[(M.n - 1) * 4 + 1] === s.i) M.n--;
      }
      break;
    }
  if (!S) {
    for (const s of this.S)
      if (!s.used && s.c === c) {
        S = s;
        break;
      }
    if (!S)
      for (const s of this.S)
        if (!s.used) {
          S = s;
          S.f = null;
          S.kt = -9;
          S.hide = null;
          break;
        }
    if (!S) return null;
  }
  S.used = true;
  S.old = S.folk = false;
  S.k = K;
  S.ey = K.H.eye[1];
  S.ez = K.H.eye[2];
  S.c = c;
  S.y = y;
  S.r = W[i + 8];
  S.o[0] = W[i];
  S.o[1] = W[i + 1];
  S.o[2] = W[i + 2];
  S.fat = W[i + 15];
  S.d = d;
  S.full = !(c && c.o && c.o.body && c.o.body !== 'b_hero');
  {
    /* how far off he really looks: a long lens brings him near */ const q = (S.dl = (d * Math.tan((camera.fov * PI) / 360)) / 0.554),
      e = this.steps[Q.level] * (S.lod ? 0.92 : 1);
    S.lod = K !== this.hero || !S.full || q < e ? 0 : q < e * 2.3 ? 1 : 2;
  }
  this.n++;
  this.dress(S);
  return S;
};
/* the same as skinTone in 13b */
const toneUp = c => {
  if (!c) return c;
  const l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722,
    f = Math.max(l, 0.062 + 0.45 * l) / Math.max(l, 1e-3);
  return [c[0] * f, c[1] * f, c[2] * f];
};
/* what the barber and the wardrobe have to say about it */
NEARP.dress = function (S) {
  if (S.k !== this.hero) {
    const K = S.k,
      o = (S.c && S.c.o) || {},
      k = toneUp(o.skin),
      b = K.H.skin;
    NU.uNQ.value[S.i].x = 1;
    if (k) {
      K.skA.value.set(k[0], k[1], k[2]);
      K.skT.value.set(k[0] / b[0], k[1] / b[1], k[2] / b[2]).clampScalar(0.3, 2.5);
    }
    return;
  }
  const me = S.c && S.c.o === HERO,
    L = me && typeof LIFE !== 'undefined' ? LIFE.look : null,
    q = NU.uNQ.value[S.i];
  let bk = 1,
    hb = 0,
    cut = 1.01;
  if (L) {
    const b = L.beard || 0;
    if (L.shave && b === 0) {
      bk = 0;
      hb = 2;
    } else if (b === 3) {
      bk = 0.62;
      cut = 0.42;
    } else if (L.shave && b === 1) {
      bk = 0.22;
      hb = 1;
    }
  }
  S.bk = bk;
  q.x = bk;
  const Hb = this.M.beard.hair;
  Hb.b.value.x = hb;
  Hb.s.value.w = cut;
  const h = L && L.hair,
    g = L ? clamp(L.age || 0, 0, 0.95) : 0;
  if (h) this.hc.value.set(Math.max(0.006, h[0]), Math.max(0.005, h[1]), Math.max(0.004, h[2]));
  else this.hc.value.set(0.0105, 0.008, 0.0065);
  for (const k of ['hair', 'front', 'beard', 'brows']) this.M[k].hair.s.value.y = g;
  const s = L && L.shirt,
    p = L && L.pant;
  if (s) this.dye.value.set(s[0], s[1], s[2]);
  else this.dye.value.set(-1, 0, 0);
  if (p) this.den.value.set(p[0] / 0.0436 + 0.05, p[1] / 0.0757 + 0.05, p[2] / 0.1207 + 0.05).clampScalar(0.05, 9);
  else this.den.value.set(1, 1, 1);
  const k = L && L.skin;
  this.skT.value.copy(this.skin0);
  if (k) this.skT.value.multiply(_nrv.set(k[0] / HERO0.skin[0], k[1] / HERO0.skin[1], k[2] / HERO0.skin[2]).clampScalar(0.3, 2.2));
};
const _nrv = new V3();
/* the photographs his skin was painted from were taken in soft light: a little brighter in the sun of the street */ NEARP.skin0 = new V3(
  1.14,
  1.16,
  1.18,
);
/* his bones, measured from his feet; then what swings, then the face */
NEARP.end = function () {
  if (!this.live) return;
  this.cur = this.cf = null;
  if (this.fl) {
    const L = this.crowd;
    L.sort((a, b) => a.nd - b.nd);
    for (let i = 0; i < L.length; i++) L[i].nq = i;
  }
  const A = HUM.ba,
    B = this.B;
  let any = false;
  for (const S of this.S) {
    if (!S.used) continue;
    if (S.old) {
      NU.uNO.value[S.i].set(S.o[0], S.o[1], S.o[2]);
      if (S.fz) {
        any = true;
        this.lend(S);
      }
      continue;
    }
    any = true;
    const r = S.r * NJ * 12,
      o = S.i * NJN * 12,
      x = S.o[0],
      y = S.o[1],
      z = S.o[2],
      own = typeof looseRows === 'function',
      row = (from, to) => {
        const a = r + from * 12,
          b = o + to * 12;
        for (let k = 0; k < 12; k++) B[b + k] = A[a + k];
        B[b + 3] = A[a + 3] - x;
        B[b + 7] = A[a + 7] - y;
        B[b + 11] = A[a + 11] - z;
      };
    for (let j = 0; j < 60; j++) row(j, j);
    for (let j = 60; j < 68; j++) row(own ? j : j === 63 || j === 64 ? 5 : 3, j);
    /* the driver's eye sits where his head is: 14i has taken the head away, and hair and beard go with it */ const h = o + 60,
      gone = B[h] ** 2 + B[h + 4] ** 2 + B[h + 8] ** 2 < 1e-4;
    if (gone)
      for (const k in S.k.M) {
        const M = S.k.M[k];
        if (!NEARHD.has(k)) continue;
        for (let i = 0; i < M.n; i++)
          if (M.a.array[i * 4 + 1] === S.i) {
            M.a.array.copyWithin(i * 4, (i + 1) * 4, M.n * 4);
            M.n--;
            break;
          }
      }
    S.head = !gone;
    if (S.k === this.hero) this.arms(B, o);
    faceRows(S, B, o);
    NU.uNO.value[S.i].set(x, y, z);
    NU.uNP.value[S.i].set(Math.max(-0.1, S.fat), typeof WX !== 'undefined' ? sat(WX.wind || 0) : 0.2, 0, 0);
  }
  for (const M of this.X) {
    M.g.instanceCount = M.n;
    if (M.n) {
      M.a.clearUpdateRanges();
      M.a.addUpdateRange(0, M.n * 4);
      M.a.needsUpdate = true;
    }
    M.m.visible = false;
  }
  if (any) putRows(this.bt, 0, 0, NJN * 3, NSL, B);
};
/* where his arms are, for the cloth they press (rows 96 to 103, see press()) */
NEARP.arms = function (B, o) {
  const T = NU.uRJ.value;
  if (!T) return;
  const R = T.image.data,
    w = o + 1152;
  /* place i: joint j, carried by bone m, y metres towards the palm, where the middle of the flesh is */
  const at = (i, j, m, y) => {
    const a = j * 12,
      q = o + m * 12,
      u = R[a] + R[a + 8] * y,
      v = R[a + 1] + R[a + 9] * y,
      z = R[a + 2] + R[a + 10] * y;
    for (let e = 0; e < 3; e++) B[w + i * 4 + e] = B[q + e * 4] * u + B[q + e * 4 + 1] * v + B[q + e * 4 + 2] * z + B[q + e * 4 + 3];
  };
  at(0, 0, 0, 0);
  at(1, 4, 3, 0);
  const x = B[w],
    y = B[w + 1],
    z = B[w + 2],
    ax = B[w + 4] - x,
    ay = B[w + 5] - y,
    az = B[w + 6] - z,
    aa = Math.max(ax * ax + ay * ay + az * az, 1e-4);
  for (let k = 0; k < 2; k++) {
    const n = k * 12,
      l = k * 4,
      f = k * 15,
      h = 9 + l;
    at(n, 7 + l, 7 + l, 0);
    at(n + 1, 8 + l, 8 + l, 0);
    at(n + 2, h, h, 0.001);
    at(n + 3, h, h, 0.0065);
    at(n + 4, 33 + f, h, 0.006);
    at(n + 5, 42 + f, h, 0.002);
    for (let q = 0; q < 4; q++) at(n + 6 + q, [34, 43, 35, 44][q] + f, [34, 43, 35, 44][q] + f, [0.002, 0.003, 0, 0.002][q]);
    for (let e = 0; e < 3; e++) {
      const g = i => w + (n + i) * 4 + e;
      B[g(0)] = B[g(1)] + (B[g(0)] - B[g(1)]) * 0.45;
      B[g(3)] += ((B[g(4)] + B[g(5)]) * 0.5 - B[g(2)]) * 0.5;
    }
    /* the way to the middle of the trunk, from the elbow and from the hand */ for (const [i, j] of [
      [10, 1],
      [11, 3],
    ]) {
      const p = w + (n + j) * 4,
        q = w + (n + i) * 4,
        t = clamp(((B[p] - x) * ax + (B[p + 1] - y) * ay + (B[p + 2] - z) * az) / aa, 0, 1),
        dx = x + ax * t - B[p],
        dy = y + ay * t - B[p + 1],
        dz = z + az * t - B[p + 2],
        r = 1 / Math.max(Math.hypot(dx, dy, dz), 1e-3);
      B[q] = dx * r;
      B[q + 1] = dy * r;
      B[q + 2] = dz * r;
    }
    B[w + n * 4 + 3] = 1;
  }
};
/* ---------- once a picture, when the camera stands: which lamp lights him, how many strands, and his shadow ---------- */
NEARP.key = function (S) {
  const sun = GU.uSun.value,
    day = sat((sunLight.intensity - 0.2) / 0.5),
    t = GU.uTime.value,
    dt = clamp(t - S.kt, 0, 9);
  S.kt = t;
  if (day > 0.5) {
    S.kd[0] = sun.x;
    S.kd[1] = sun.y;
    S.kd[2] = sun.z;
    S.kc[0] = S.kc[1] = S.kc[2] = S.ks = 0;
    return;
  }
  /* by night: the brighter side of the lamp map round him */ const T = GU.uLamp.value,
    I = T && T.image,
    D = I && I.data,
    k = Math.min(1, dt * 2.5);
  let gx = 0,
    gz = 0,
    sum = 1e-6;
  const c = [0, 0, 0],
    K = GU.uLampK.value * (GU.uLampOn ? GU.uLampOn.value : 1);
  if (D && K > 0.01) {
    const at = (x, z, w, q) => {
      const i = Math.floor(((x - LM.x0) / LM.w) * I.width),
        j = Math.floor(((z - LM.z0) / LM.h) * I.height);
      if (i < 0 || j < 0 || i >= I.width || j >= I.height) return 0;
      const o = (j * I.width + i) * 4;
      let m = 0;
      for (let e = 0; e < 3; e++) {
        const v = D[o + e] / 255,
          l = v * v * 4 * w;
        if (q) q[e] += l;
        m = Math.max(m, l);
      }
      return m;
    };
    for (let a = 0; a < 12; a++) {
      const s = Math.sin((a / 12) * TAU),
        q = Math.cos((a / 12) * TAU),
        m = at(S.o[0] + s * 5.5, S.o[2] + q * 5.5, 1, c);
      gx += s * m;
      gz += q * m;
      sum += m;
    }
  }
  const asym = Math.hypot(gx, gz) / sum,
    share = clamp(asym * 1.5, 0, 0.72) * (sum > 0.02 ? 1 : 0),
    l = Math.hypot(gx, gz) || 1,
    el = 0.8,
    E = (share / 12) * 2.1 * K,
    to = [(gx / l) * Math.cos(el), Math.sin(el), (gz / l) * Math.cos(el)];
  for (let e = 0; e < 3; e++) {
    S.kd[e] += (to[e] - S.kd[e]) * k;
    S.kc[e] += (c[e] * E - S.kc[e]) * k;
  }
  const n = Math.hypot(...S.kd) || 1;
  for (let e = 0; e < 3; e++) S.kd[e] /= n;
  S.ks += (share - S.ks) * k;
};
const NEARHD = new Set(['head', 'eyes', 'hair', 'front', 'rim', 'beard', 'brows', 'lashes', 'stud']),
  _nr = [0, 0, 0],
  _nu = [0, 0, 0],
  NEARST = ['hair', 'front', 'rim', 'beard', 'brows', 'lashes'];
NEARP.frame = function () {
  NU.uNight.value = sunLight.intensity < 0.45 ? 1 : 0;
  if (!this.live || !this.n) return;
  if (this.lv !== Q.level) this.tiles();
  {
    const a = Q.msaa > 0;
    if (this.a2c !== a) {
      this.a2c = a;
      NU.uNoA.value = a ? 0 : 1;
      for (const m of this.hairM)
        if (m.alphaToCoverage !== a) {
          m.alphaToCoverage = a;
          m.needsUpdate = true;
        }
    }
  }
  const C = camera,
    H = renderer.getRenderTarget() ? 1080 : vpH || renderer.domElement.height,
    px = (2 * Math.tan((C.fov * PI) / 360)) / Math.max(200, vpH || H);
  C.updateMatrixWorld();
  NU.uNx.value = px;
  NU.uSky.value = PROBE.on ? 1.06 : 1.5;
  const sun = GU.uSun.value;
  NU.uShift.value.set(sun.x, sun.y, sun.z).multiplyScalar(this.shift(sun));
  for (const K of this.kits) K.d = 1e9;
  for (const S of this.S)
    if (S.used) {
      this.key(S);
      NU.uNK.value[S.i].set(S.kd[0], S.kd[1], S.kd[2], S.ks);
      NU.uNKc.value[S.i].set(...S.kc);
      const k = S.old ? S.fz : S.k;
      if (k) k.d = Math.min(k.d, Math.max(0.05, Math.hypot(S.o[0] - C.position.x, S.o[1] + 1.65 - C.position.y, S.o[2] - C.position.z)));
    }
  /* strands: as many as the screen can show, each at least one point wide */ const few = [0.3, 0.55, 1, 1][Q.level];
  for (const K of this.kits)
    if (K.d < 1e8)
      for (const k of NEARST) {
        const M = K.M[k],
          d = K.d;
        if (!M) continue;
        const h = M.hair,
          w = h.h.ws * 0.8,
          keep = clamp(w / (px * d * 1.25), k === 'hair' ? 0.12 : 0.16, k === 'hair' ? few : 1),
          n = Math.max(1, Math.round(h.h.n * keep)),
          nt = Math.max(1, Math.round(h.h.n * Math.min(keep, k === 'hair' ? 0.42 : 0.5)));
        h.u.value.z = h.h.n / n;
        h.t.value.z = Math.min(6, h.h.n / nt);
        M.dr = n * h.per;
        M.dt = nt * h.per;
        M.m.visible = M.n > 0 && !((k === 'lashes' || k === 'rim') && px * d > 0.0011);
      }
  if (this.rt) this.shadows();
};
/* a wall close by on the side of the sun must still shade him */
NEARP.shift = function (sun) {
  const S = this.S.find(s => s.used);
  if (!S || typeof solidsNear !== 'function') return 0.6;
  const l = Math.hypot(sun.x, sun.z) || 1;
  let r = 0.6;
  for (const s of [0.35, 0.6]) {
    const x = S.o[0] + (sun.x / l) * s,
      z = S.o[2] + (sun.z / l) * s;
    for (const i of solidsNear(x, z, 0.5)) if (SOLID.h[i] > S.o[1] + 1.2 && circleSolid(x, z, 0.06, i)) return Math.max(0.12, s - 0.3);
  }
  return r;
};
NEARP.shadows = function () {
  this.twins();
  const R = renderer,
    T = this.rt,
    N = this.tile,
    old = R.getRenderTarget(),
    ac = R.autoClear,
    su = R.shadowMap.needsUpdate,
    L = this.S.filter(S => S.used).sort((a, b) => a.d - b.d);
  R.autoClear = false;
  R.shadowMap.needsUpdate = false;
  T.scissorTest = false;
  T.viewport.set(0, 0, T.width, T.height);
  R.setRenderTarget(T);
  R.clear(true, true, false);
  for (const V of NU.uNR.value) V.set(0, 0, 0, 0);
  L.forEach((S, q) => {
    if (q > 2 || S.dl > 24) return;
    const o = S.old ? S.r * NJ * 12 : S.i * NJN * 12,
      B = S.old ? HUM.ba : this.B,
      h = NU.uNR.value,
      kd = S.kd;
    for (let k = 0; k < 2; k++) {
      if (!k && (S.dl > 9 || !S.head)) continue;
      const j = k ? 1 : 5,
        b = o + j * 12,
        rp = k ? [0, S.ey * 0.5694, 0.02] : [0, S.ey - 0.031, S.ez - 0.082],
        r = k ? 1.06 : 0.222,
        zr = k ? 1.4 : 0.45,
        c = [0, 1, 2].map(
          e => B[b + e * 4] * rp[0] + B[b + e * 4 + 1] * rp[1] + B[b + e * 4 + 2] * rp[2] + B[b + e * 4 + 3] - (S.old ? S.o[e] : 0),
        ),
        s = q ? N / 2 : N,
        X = q ? (q - 1) * N + (k * N) / 2 : k * N,
        Y = q ? N : 0;
      const w = Math.hypot(kd[0], kd[2]);
      if (w > 0.05) {
        _nr[0] = kd[2] / w;
        _nr[1] = 0;
        _nr[2] = -kd[0] / w;
      } else {
        _nr[0] = 1;
        _nr[1] = 0;
        _nr[2] = 0;
      }
      _nu[0] = kd[1] * _nr[2] - kd[2] * _nr[1];
      _nu[1] = kd[2] * _nr[0] - kd[0] * _nr[2];
      _nu[2] = kd[0] * _nr[1] - kd[1] * _nr[0];
      const D = v => v[0] * c[0] + v[1] * c[1] + v[2] * c[2],
        M = this.uTL.value;
      M.set(
        _nr[0] / r,
        _nr[1] / r,
        _nr[2] / r,
        -D(_nr) / r,
        _nu[0] / r,
        _nu[1] / r,
        _nu[2] / r,
        -D(_nu) / r,
        -kd[0] / zr,
        -kd[1] / zr,
        -kd[2] / zr,
        D(kd) / zr,
        0,
        0,
        0,
        1,
      );
      NU.uNT.value[S.i * 2 + k].set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(M);
      this.uTV.value.set(kd[0], kd[1], kd[2], S.i);
      h[S.i * 2 + k].set(X / T.width, Y / T.height, s / T.width, s / T.height);
      for (const m of HUM.near) if (!m.near && m.t) m.t.visible = (S.old || S.folk) && m.n > 0;
      for (const K of this.kits)
        for (const n in K.M) {
          const m = K.M[n];
          if (m.t)
            m.t.visible =
              K === (S.old ? S.fz : S.k) && m.n > 0 && (k ? m.big > 0 : m.big > 1 || !!m.hair || n === 'chain') && !(n === 'lashes');
        }
      T.viewport.set(X, Y, s, s);
      R.setRenderTarget(T);
      R.render(this.ts, this.cam);
    }
  });
  NU.uTS.value.x = 0.0021 / 0.444;
  NU.uTS.value.y = 0.0046 / 2.12;
  R.setRenderTarget(old);
  R.autoClear = ac;
  R.shadowMap.needsUpdate = su;
};
{
  const rf = renderFrame;
  renderFrame = function (a, b) {
    NEARP.frame();
    rf(a, b);
  };
  const rm = renderMirror;
  renderMirror = function () {
    const X = NEARP.X;
    for (const M of X) M.m.visible = M.n > 0;
    rm();
    for (const M of X) M.m.visible = false;
  };
}
