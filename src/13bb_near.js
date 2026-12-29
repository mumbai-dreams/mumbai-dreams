/* ============================================================
   13bb  PEOPLE FROM CLOSE UP: skin, eyes, strands of hair and cloth with a light of their own (13ba_light.js) and a shadow picture of their own.
         First of them is Arjun (build/pack/hero.json, made by people/near/pack_hero.py). 13b hands his parts over in emitPart; without the package, or on a weak
         machine from afar, the older figure is drawn as before.
         All places are kept relative to the person's own feet: two kilometres from the middle of the map a number in the graphics card steps by a quarter of a millimetre, and a face would tremble
   ============================================================ */
const NSL = 4,
  NJN = 96; /* so many people at once; joints in a row of the near table: 0-67 as in 13b, 68-95 the acting face (13bc), in the space of the resting pose */
const NEARP = {
  on: false,
  M: {},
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
};
/* ---------- shader, points: bones, the acting face, flesh ---------- */
const NV_BONES = /* glsl */ `uniform highp sampler2D uNB; uniform vec3 uNO[${NSL}],uNC[${NSL}]; uniform vec4 uNP[${NSL}]; uniform mat4 uNT[${NSL * 2}]; uniform float uFaceK;
attribute vec4 aP,aA,aB,iR; vec3 nRp,nNo; int nSl;
/* the face acts first, in the resting pose: every one of its 28 joints moves the points that hang on it */
void nearFace(inout vec3 p,inout vec3 n){ vec4 p4=vec4(p,1.); vec3 d=vec3(0.),e=vec3(0.); for(int i=0;i<4;i++){ float w=aB[i]; if(w<.004) continue; int j=(68+int(aA[i]*255.+.5))*3; vec4 a=texelFetch(uNB,ivec2(j,nSl),0),b=texelFetch(uNB,ivec2(j+1,nSl),0),c=texelFetch(uNB,ivec2(j+2,nSl),0); d+=w*(vec3(dot(a,p4),dot(b,p4),dot(c,p4))-p); e+=w*(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n))-n); } p+=d; n+=e; }
void nearBone(int j,float w,inout vec4 A,inout vec4 B,inout vec4 C){ j*=3; A+=w*texelFetch(uNB,ivec2(j,nSl),0); B+=w*texelFetch(uNB,ivec2(j+1,nSl),0); C+=w*texelFetch(uNB,ivec2(j+2,nSl),0); }
`;
const NV_MESH =
  NV_BONES +
  /* glsl */ `attribute vec2 aN; attribute vec4 aX,aJ,aW;
vec3 octN(vec2 e){ vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); float t=max(-n.z,0.); n.x+=n.x>=0.?-t:t; n.y+=n.y>=0.?-t:t; return n*inversesqrt(max(dot(n,n),1e-6)); }
void nearV(){ nSl=int(iR.y+.5); vec3 p=aP.xyz*2.05,n=octN(aN); p+=n*aX.w*.12850*uNP[nSl].x; if(uFaceK>.5) nearFace(p,n); vec4 A=vec4(0.),B=A,C=A,p4=vec4(p,1.); for(int i=0;i<4;i++) if(aW[i]>.002) nearBone(int(aJ[i]+.5),aW[i],A,B,C); nRp=vec3(dot(A,p4),dot(B,p4),dot(C,p4)); nNo=vec3(dot(A.xyz,n),dot(B.xyz,n),dot(C.xyz,n)); nNo*=inversesqrt(max(dot(nNo,nNo),1e-8)); }
`;
/* a strand is a ribbon that always shows its broad side. v = towards the viewer (or the lamp, for the shadow). Far off there are fewer and broader ones: never thinner than a point of the screen, or they glitter */
const NV_HAIR =
  NV_BONES +
  /* glsl */ `attribute vec4 aT,aH; uniform vec4 uH; uniform vec2 uHB; uniform float uTime; vec3 nTa; float nSd,nWa,nAl;
void nearH(vec3 cam,bool para){ nSl=int(iR.y+.5); vec3 p=aP.xyz*2.05,t=aT.xyz; nAl=aT.w; nSd=aP.w<0.?-1.:1.; if(uFaceK>.5) nearFace(p,t); float lo=aH.z; /* each strand has a little life of its own */ float w_=uNP[nSl].y,ph=aH.x*40.+uTime*(2.1+aH.x*1.7); p+=vec3(sin(ph),0.,cos(ph*.83))*lo*lo*(.0012+.006*w_);
 vec4 A=vec4(0.),B=A,C=A,p4=vec4(p,1.); nearBone(5,1.-lo,A,B,C); if(lo>.002) nearBone(int(uH.y+.5),lo,A,B,C); nRp=vec3(dot(A,p4),dot(B,p4),dot(C,p4)); nTa=vec3(dot(A.xyz,t),dot(B.xyz,t),dot(C.xyz,t)); nTa*=inversesqrt(max(dot(nTa,nTa),1e-8));
 vec3 v=para?cam:cam-nRp; float d=para?0.:sqrt(max(dot(v,v),1e-8)); vec3 s=cross(nTa,v); s*=inversesqrt(max(dot(s,s),1e-12)); float w=abs(aP.w)*uH.x*uH.z*mix(1.,.55,uNQw()),m=uNx*d*1.15; nWa=clamp(w/max(m,1e-6),0.,1.); nRp+=s*nSd*max(w,m)*.5; if(uHB.x>.5&&(uHB.x>1.5||aH.w<.5)) nRp=vec3(0.,-9.,0.); nNo=s; }
`;
/* ---------- shader, surface: what all four kinds share ---------- */
const NF_ALL = /* glsl */ `uniform highp sampler2D uTD; uniform vec4 uTS,uNQ[${NSL}],uNW[${NSL}],uNK[${NSL}],uNR[${NSL * 2}]; uniform vec3 uNKc[${NSL}]; uniform mediump sampler2D uPore;
flat varying int nI; varying vec3 nT0,nT1; varying vec2 nUv; varying vec4 nX;
vec3 gA,gNs,gNd,gN,gV,gThru,gKey; float gR,gBend,gAO,gHol,gGloss,gWet,gSh,gSeed,gX0,gX1;
float ignN(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
/* a small relief out of a picture. Worked out in millimetres: in metres the squares of these steps are lost, and from close by every pore and fold would fade away */
vec3 bumpG(vec3 N,vec3 P,vec2 uv,vec2 m,float k){ vec3 dp1=dFdx(P)*1e3,dp2=dFdy(P)*1e3; vec2 du1=dFdx(uv)*1e3,du2=dFdy(uv)*1e3; vec3 a=cross(dp2,N),b=cross(N,dp1),T=a*du1.x+b*du2.x,B=a*du1.y+b*du2.y; float i=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); return nz(N+(T*i*m.x+B*i*m.y)*k); }
/* the close shadow: x = how much light arrives, y = how many millimetres of him it has crossed on the way */
vec2 tileSh(vec3 q,vec4 o,float soft,float zr,float bias){ int n=int(uTS.z); float s=0.,t=0.,a=gSeed*6.2832,z=q.z-bias,c=cos(a),e=sin(a); mat2 R=mat2(c,e,-e,c); for(int i=0;i<16;i++){ if(i>=n) break; float f=sqrt((float(i)+.5)/uTS.z),b=float(i)*2.39996; vec2 u=clamp(q.xy+R*(vec2(cos(b),sin(b))*f)*soft,vec2(.004),vec2(.996)); float d=textureLod(uTD,o.xy+u*o.zw,0.).r; s+=step(z,d); t+=max(0.,q.z-d); } return vec2(s,t*2.*zr*1000.)/uTS.z; }
bool inTile(vec3 q,vec4 o){ vec2 e=abs(q.xy-.5); return o.z>0.&&max(e.x,e.y)<.49&&q.z>.001&&q.z<.999; }
vec2 nearSh(){ vec4 a=uNR[nI*2],b=uNR[nI*2+1]; if(inTile(nT0,a)) return tileSh(nT0,a,uTS.x,.45,.0011); if(inTile(nT1,b)) return tileSh(nT1,b,uTS.y,1.4,.0014); return vec2(1.,99.); }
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
  fp:
    NG.skin +
    /* glsl */ `uniform sampler2D uNc,uNn,uNm; uniform float uBody; uniform vec3 uSkinT,uHairC; vec3 nearLamp(vec3 L,vec3 col,float sh,vec3 thru){ return skinLamp(gA,gNs,gNd,gV,L,col,sh,gBend,gR,gGloss,gWet,gHol,thru); } vec3 nearAll(vec3 irr,vec3 rad){ return skinAll(gA,irr,rad,max(dot(gNs,gV),.02),gR,gAO,gHol,gGloss,gWet); }\n`,
  map: /* glsl */ `gSeed=ignN(gl_FragCoord.xy); vec3 nt_=texture2D(uNn,nUv).rgb,mk_=texture2D(uNm,nUv).rgb; gA=texture2D(uNc,nUv).rgb*uSkinT; vec4 sq_=uNQ[nI]; float bd_=1.-uBody,lip_=bd_*smoothstep(.62,.86,mk_.b),oil_=mix(bd_*min(mk_.b*1.6667,1.)*(1.-lip_),.32,uBody),inn_=bd_*step(nUv.x,.36)*step(max(.595,.60+(nUv.x-.10)*.70),nUv.y);
 /* the beard's shade is painted into the picture: a razor takes it off again */ if(sq_.x<.99) gA/=max(vec3(1.)-mk_.r*bd_*vec3(.62,.60,.56)*(1.-sq_.x),vec3(.25)); gX0=lip_; gX1=inn_; /* between the roots one sees shade and short hair, not red skin */ gA=mix(gA,uHairC*2.6,bd_*smoothstep(.25,1.,mk_.g)*.62);
 vec2 u1_=mix(vec2(9.),vec2(17.),uBody),u2_=mix(vec2(21.),vec2(38.),uBody); vec3 pr_=texture2D(uPore,nUv*u1_).rgb*.62+texture2D(uPore,nUv.yx*u2_).rgb*.38; float pk_=mix(.62,.45,uBody)*(1.-lip_)*(1.-inn_);
 gHol=1.-.62*n1((nt_.b-.5)*2.2); gHol*=1.-.35*pk_*n1((pr_.b-.5)*2.); gAO=nX.x*mix(1.,gHol,.45); if(inn_>.5) gAO*=.35; gR=mix(mix(.56,.45,oil_),.36,lip_); gGloss=mix(.45,1.1,oil_)*mix(1.,1.3,lip_); gBend=nX.y*1.3+.4; gWet=max(sq_.y*(1.-inn_),lip_*.55); gA*=1.-.20*sq_.y; diffuseColor=vec4(gA,1.);`,
  rough: 'roughnessFactor=gR;',
  norm: /* glsl */ `{ vec3 P_=-vViewPosition; vec2 nm_=nt_.xy*2.-1.; nm_.y=-nm_.y; gN=normal; gNd=bumpG(gN,P_,nUv,nm_,.62); gNs=bumpG(gN,P_,nUv,nm_*.95+(pr_.xy-.5)*pk_*.80,1.); normal=nz(gNd+gNs); }`,
  phys: NF_PHYS + ' { vec2 s_=nearSh(); gSh=s_.x; gThru=throughSkin(max(s_.y,.4)*.55)*n1(.35-dot(gN,gKey))*nX.z*gA*1.6; }',
};
/* ---------- eyes ---------- */
const NS_EYE = {
  vp: 'attribute vec4 aQ; flat varying float nSide; varying vec3 nQ,nVl,nHp;\n',
  vb: 'nQ=aQ.xyz; nSide=aQ.w; { int j_=(68+(aQ.w>0.?26:27))*3; vec4 a_=texelFetch(uNB,ivec2(j_,nSl),0),b_=texelFetch(uNB,ivec2(j_+1,nSl),0),c_=texelFetch(uNB,ivec2(j_+2,nSl),0),p_=vec4(aP.xyz*2.05,1.); nHp=vec3(dot(a_,p_),dot(b_,p_),dot(c_,p_))-vec3(.032*aQ.w,1.6861,.0941); vec4 A_=vec4(0.),B_=A_,C_=A_; nearBone(5,1.,A_,B_,C_); vec3 v_=-(nRp+uNC[nSl]); v_=v_.x*vec3(A_.xyz)+v_.y*vec3(B_.xyz)+v_.z*vec3(C_.xyz); nVl=v_.x*a_.xyz+v_.y*b_.xyz+v_.z*c_.xyz; }',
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
    /* glsl */ `varying vec3 nTv; varying vec4 nHs; flat varying float nSeed; uniform vec3 uHairC,uHairG; uniform vec4 uHS; uniform float uNoA; vec3 gT; float gSf,gBack; vec3 nearLamp(vec3 L,vec3 col,float sh,vec3 thru){ return hairLamp(gA,gT,gV,L,col,sh,gR,gSf,gBack*sh,gAO); } vec3 nearAll(vec3 irr,vec3 rad){ return hairAll(gA,irr*(.86+.14*gN.y),rad,gR,gAO,n1(dot(gN,gV))*.6+.2); }\n`,
  /* uHS: x hairs across one ribbon, y share of grey, z light let through, w where it is cut off (stubble) */
  map: /* glsl */ `gSeed=ignN(gl_FragCoord.xy); float s_=nHs.x,al_=nHs.y,wa_=nHs.z,e_=1.; bool one_=uHS.x<1.5||nX.y>.5; if(!one_){ /* a few hairs across the ribbon, each ending in its own place */ float x=(s_*.5+.5)*uHS.x,i=floor(x),f=fract(x)-.5,h=nh1(vec2(i+nSeed*97.,nSeed*31.)),h2=nh1(vec2(i*3.1+nSeed*41.,7.)),aa=max(fwidth(s_)*.5*uHS.x,1e-3); float en=.55+.45*h,wd=.62-.30*smoothstep(en-.30,en,al_); wd*=step(al_,en+.01); f+=.22*sin(al_*5.+h2*6.3); e_=n1((wd*.87-abs(f))/max(aa,.12)+.5); e_=mix(e_,1.,n1(aa*1.5-.45)); } else e_=1.-smoothstep(.55,1.,abs(s_));
 /* thin where it leaves the skin, thin where it ends */ float ap_=e_*wa_*(uHS.x>1.5?(1.-.75*smoothstep(.78,1.,al_))*smoothstep(-.03,.17,al_)*(one_?.80:1.):.92)*step(al_,uHS.w); ap_=n1(ap_+(nh1(vec2(nSeed*91.7,nSeed*13.1))-.5)*.30*step(ap_,.97)); if(ap_<.06) discard;
 float sd_=nh1(vec2(nSeed*57.3,floor((s_*.5+.5)*max(uHS.x,1.))+3.)); gA=uHairC*(.70+.65*sd_); gA=mix(gA,uHairG,step(1.-uHS.y,nh1(vec2(nSeed*13.7,sd_)))); gWet=uNQ[nI].y; gA*=1.-.45*gWet; gAO=nHs.w; gSf=(sd_-.5)*.10; gR=mix(uHS.x>1.5?.30:.36,.17,gWet); gBack=uHS.z; if(uNoA>.5&&ap_<.30+.50*gSeed) discard; diffuseColor=vec4(gA,uNoA>.5?1.:ap_);`,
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
 else if(uKind<2.5){ float a=atan(nRest.x,nRest.z+.004)*.165,rib=.0027; hk_=1.-smoothstep(.0006,.0022,px_); float s=abs(fract(a/rib)-.5)*2.,h=sqrt(max(1.-s*s,0.)),kn=sin(nRest.y*2400.)*.5+.5; hh_=h*.00045; gA*=mix(1.,.80+.24*h,hk_)*mix(1.,.94+.08*kn,1.-smoothstep(.0002,.0007,px_)); gR=.88; gFz=.5; gThin=.10; }
 else if(uKind<4.5){ gMe=1.; gF0=1.; gR=uKind<3.5?.24:.20; }
 else if(uKind<5.5){ vec2 g=fract(nUv*3.6); float l=max(step(.86,g.x),step(.86,g.y)); gA=mix(vec3(.50,.46,.38),vec3(.42,.07,.05),l*.85); gA*=.55+.6*nn2(nUv*9.); gA=mix(gA,vec3(.03,.027,.024),smoothstep(.55,.85,nn2(nUv*4.+7.))*.8); gR=.9; }
 else if(uKind<6.5){ gR=.88; gFz=.5; } else { gR=.34; gFz=0.; gF0=.045; }
 gA*=1.-.35*gWet*step(gMe,.5); gR=mix(gR,gR*.72,gWet); diffuseColor=vec4(gA,1.);`,
  rough: 'roughnessFactor=gR;',
  norm: /* glsl */ `{ vec3 P_=-vViewPosition; vec2 nm_=nt_.xy*2.-1.; nm_.y=-nm_.y; gN=normal; gNs=nk_>.5?bumpG(gN,P_,nUv,nm_,.85):gN; if(hk_>.01) gNs=relief(gNs,P_,hh_*hk_,1.); gNd=gN; normal=gNs; }`,
  phys: NF_PHYS + ' gSh=nearSh().x; gThru=vec3(0.);',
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
  const m = patch(std({ side: o.side ?? THREE.FrontSide }), 'near_' + kind + (film ? 'F' : ''), {
    u: Object.assign({}, NU, { uFaceK: { value: 0 } }, film ? FLAMP.u : {}, u),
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
        ? ' nUv=vec2(0.); nX=vec4(1.,aH.w,0.,0.); nTv=mat3(viewMatrix)*nTa; nHs=vec4(nSd,nAl,nWa,aH.y); nSeed=aH.x;'
        : ' nUv=uv; nX=aX;') +
      (kind === 'cloth' ? ' nRest=aP.xyz*2.05;' : '') +
      (S.vb || ''),
    fp: NG.base + NF_ALL + S.fp,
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
function nearStrands(raw, h, sc, face) {
  const n = h.n,
    k = h.k,
    N = n * k,
    D = new Int16Array(raw, h.p, 3 * N),
    wd = new Uint8Array(raw, h.w, n),
    sd = new Uint8Array(raw, h.s, n),
    ao = new Uint8Array(raw, h.o, N),
    lo = new Uint8Array(raw, h.l, N),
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
      for (let j = 0; j < k; j++) {
        v = ((v + D[(c * k + j) * n + i]) << 16) >> 16;
        q[j * 3 + c] = v;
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
        H[e + 1] = ao[j * n + i];
        H[e + 2] = lo[j * n + i];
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
  for (let i = 3; i < H.length; i += 4) H[i] = H[i] ? 255 : 0;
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
function nearEyes(C, sc) {
  const R = 0.018,
    th = [],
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
      b = Math.pow(Math.max(0, 1 - (r / 0.0062) ** 2), 1.6) * 0.0011;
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
NEARP.add = function (name, g, mat, o = {}) {
  const hair = !!o.hair,
    side = o.side ?? THREE.FrontSide,
    a = new THREE.InstancedBufferAttribute(new Float32Array(NSL * 4), 4);
  a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iR', a);
  g.instanceCount = 0;
  g.boundingSphere = new THREE.Sphere(new V3(), 1e5);
  const du = Object.assign({ uFaceK: { value: o.face ? 1 : 0 } }, hair ? { uH: o.hair.t, uHB: o.hair.b } : {}),
    m = new THREE.Mesh(g, mat);
  m.frustumCulled = false;
  m.receiveShadow = true;
  m.castShadow = true;
  m.visible = false;
  m.renderOrder = o.order || 0;
  m.layers.set(o.mirror ? LAYER_DYN : LAYER_FX);
  m.customDepthMaterial = nearDepth(hair, du, hair ? THREE.DoubleSide : side, o.mirror);
  const M = (this.M[name] = {
    name,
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
async function loadNear() {
  const D = JSON.parse(await asset('hero')),
    H = D.h,
    raw = await new Response(new Blob([b64(D.bin)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
    I = D.img,
    N = NEARP,
    big = Q.level > 1 ? 2048 : 1024,
    V = v => ({ value: v });
  N.H = H;
  N.X = [];
  N.hairM = [];
  N.ts = new THREE.Scene();
  N.ts.matrixWorldAutoUpdate = false;
  N.cam = new THREE.Camera();
  const [hc, hn, hm, bc, bn, bm, pr] = await Promise.all([
    nearPic(I.hc, big, true),
    nearPic(I.hn, big, false),
    nearPic(I.hm, 512, false),
    nearPic(I.bc, big, true),
    nearPic(I.bn, 1024, false),
    nearPic(I.bm, 512, false),
    nearPic(I.pr, 1024, true, true),
  ]);
  NU.uPore.value = porePic();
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
  N.add('head', G('head'), nearMat('skin', { uFaceK: face, uNc: V(hc), uNn: V(hn), uNm: V(hm), uBody: V(0), uSkinT: skT, uHairC: N.hc }), {
    face: 1,
    big: 2,
  });
  N.add(
    'eyes',
    nearEyes(H.eye, H.sc),
    nearMat('eye', {
      uFaceK: face,
      uIris: V(new V3(0.075, 0.032, 0.013)),
      uLidU: V(new THREE.Vector4(...H.lidU)),
      uLidL: V(new THREE.Vector4(...H.lidL)),
    }),
    { face: 1, noShadow: 1 },
  );
  N.add('trunk', G('trunk'), nearMat('skin', { uNc: V(bc), uNn: V(bn), uNm: V(bm), uBody: V(1), uSkinT: skT, uHairC: N.hc }), { big: 2 });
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
    N.add(k, G(k), cl(kind, tint, o), { big: big_, side: o.side });
  for (const [k, hairs, j, f] of [
    ['hair', 4, 63, 0],
    ['front', 3, 64, 0],
    ['beard', 1, 63, 1],
    ['brows', 1, 63, 1],
    ['lashes', 1, 63, 1],
  ]) {
    const h = H.hair[k],
      u = V(new THREE.Vector4(h.ws, j, 1, 0)),
      t = V(new THREE.Vector4(h.ws, j, 1.15, 0)),
      b = V(new THREE.Vector2()),
      s = V(new THREE.Vector4(hairs, 0, 0.8, 1.01));
    N.add(
      k,
      nearStrands(raw, h, H.sc, !!f),
      nearMat('hair', { uFaceK: V(f), uH: u, uHB: b, uHS: s, uHairC: N.hc, uHairG: N.hg }, { side: THREE.DoubleSide }),
      { face: f, order: 1, big: k === 'hair' ? 1 : 0, hair: { h, u, t, b, s, per: (h.k - 1) * 6 } },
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
  N.sets = { h_hero: HS, xh_bare: HS, xh_wood: HS, b_hero: BS };
  for (let i = 0; i < NSL; i++)
    N.S.push({ i, used: false, y: -1, c: null, r: 0, o: [0, 0, 0], d: 0, f: null, kd: [0, 1, 0], kc: [0, 0, 0], ks: 0, kt: -9 });
  N.tiles();
  N.on = true;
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
    } catch (e) {
      NEARP.on = false;
      NEARP.log = String(e && e.message);
      console.warn('close-up people', e);
    }
  };
}
/* ---------- drawing ---------- */
NEARP.wrap = function () {
  const dp = drawPerson;
  drawPerson = function (c, l) {
    const w = NEARP.who;
    NEARP.who = c;
    NEARP.cur = null;
    dp(c, l);
    NEARP.who = w;
    NEARP.cur = null;
  };
};
NEARP.wrap();
NEARP.begin = function () {
  if (!this.on) return;
  this.cur = null;
  this.n = 0;
  for (const S of this.S) S.used = false;
  for (const M of this.X) M.n = 0;
  const P = HUM.parts;
  for (const k in this.sets) if (P[k] && !P[k].near) P[k].near = this.sets[k];
};
/* one part of somebody who may be drawn from close up. false = 13b does it the old way */
NEARP.take = function (P, row, a, b) {
  if (!this.on) return false;
  const y = row % 4096;
  let S = this.cur;
  if (!S || S.y !== y) {
    S = this.slot(y);
    if (!S) return false;
    this.cur = S;
  }
  const body = P.near === this.sets.b_hero,
    L = S.lod ? (body ? FARNONE : S.lod > 1 ? FAR2 : FAR1) : P.near;
  if (!body) this.put(S.full ? 'mir' : 'mirh', S, row, a, b);
  for (const k of L) {
    const M = this.M[k];
    if (!M || M.n >= NSL || (S.hide && S.hide.has(k))) continue;
    const i = M.n++ * 4,
      A = M.a.array;
    A[i] = row;
    A[i + 1] = S.i;
    A[i + 2] = a;
    A[i + 3] = b;
  }
  return true;
};
const FARNONE = [],
  FAR1 = ['far1', 'eyes', 'hair', 'front'] /* the outline of a head is its hair: a few hundred broad strands stay */,
  FAR2 = ['far2'];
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
NEARP.slot = function (y) {
  const W = HUM.wa,
    i = (y - HUM.rb) * 24,
    c = this.who;
  if (W[i + 11] % 2 >= 1) return null;
  const p = camera.position,
    d = Math.hypot(W[i] - p.x, W[i + 1] + 1.3 - p.y, W[i + 2] - p.z);
  if (d > this.far) return null;
  let S = null;
  for (const s of this.S)
    if (s.used && c && s.c === c) {
      /* he is drawn once more in the same picture (19z): what was handed in before is taken back */ S = s;
      for (const k in this.M) {
        const M = this.M[k];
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
    /* how far off he really looks: a long lens brings him near */ const q = (d * Math.tan((camera.fov * PI) / 360)) / 0.554,
      e = this.steps[Q.level] * (S.lod ? 0.92 : 1);
    S.lod = !S.full || q < e ? 0 : q < e * 2.3 ? 1 : 2;
  }
  this.n++;
  this.dress(S);
  return S;
};
/* what the barber and the wardrobe have to say about it */
NEARP.dress = function (S) {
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
  if (!this.on) return;
  this.cur = null;
  const A = HUM.ba,
    B = this.B;
  let any = false;
  for (const S of this.S) {
    if (!S.used) continue;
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
      for (const k of this.sets.h_hero) {
        const M = this.M[k];
        for (let i = 0; i < M.n; i++)
          if (M.a.array[i * 4 + 1] === S.i) {
            M.a.array.copyWithin(i * 4, (i + 1) * 4, M.n * 4);
            M.n--;
            break;
          }
      }
    S.head = !gone;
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
const _nr = [0, 0, 0],
  _nu = [0, 0, 0];
NEARP.frame = function () {
  if (!this.on || !this.n) return;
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
  const sun = GU.uSun.value;
  NU.uShift.value.set(sun.x, sun.y, sun.z).multiplyScalar(this.shift(sun));
  let d = 1e9;
  for (const S of this.S)
    if (S.used) {
      this.key(S);
      NU.uNK.value[S.i].set(S.kd[0], S.kd[1], S.kd[2], S.ks);
      NU.uNKc.value[S.i].set(...S.kc);
      d = Math.min(d, Math.hypot(S.o[0] - C.position.x, S.o[1] + 1.65 - C.position.y, S.o[2] - C.position.z));
    }
  /* strands: as many as the screen can show, each at least one point wide */ const few = [0.3, 0.55, 1, 1][Q.level];
  for (const k of ['hair', 'front', 'beard', 'brows', 'lashes']) {
    const M = this.M[k],
      h = M.hair,
      w = h.h.ws * 0.8,
      keep = clamp(w / (px * d * 1.25), k === 'hair' ? 0.12 : 0.16, k === 'hair' ? few : 1),
      n = Math.max(1, Math.round(h.h.n * keep)),
      nt = Math.max(1, Math.round(h.h.n * Math.min(keep, k === 'hair' ? 0.42 : 0.5)));
    h.u.value.z = h.h.n / n;
    h.t.value.z = Math.min(6, h.h.n / nt);
    M.dr = n * h.per;
    M.dt = nt * h.per;
    M.m.visible = M.n > 0 && !(k === 'lashes' && px * d > 0.0011);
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
    if (q > 2 || S.d > 24) return;
    const o = S.i * NJN * 12,
      B = this.B,
      h = NU.uNR.value,
      kd = S.kd;
    for (let k = 0; k < 2; k++) {
      if (!k && (S.d > 9 || !S.head)) continue;
      const j = k ? 1 : 5,
        b = o + j * 12,
        rp = k ? [0, 0.96, 0.02] : [0, 1.655, 0.012],
        r = k ? 1.06 : 0.222,
        zr = k ? 1.4 : 0.45,
        c = [0, 1, 2].map(e => B[b + e * 4] * rp[0] + B[b + e * 4 + 1] * rp[1] + B[b + e * 4 + 2] * rp[2] + B[b + e * 4 + 3]),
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
      for (const n in this.M) {
        const m = this.M[n];
        if (m.t) m.t.visible = m.n > 0 && (k ? m.big > 0 : m.big > 1 || !!m.hair || n === 'chain') && !(n === 'lashes');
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
