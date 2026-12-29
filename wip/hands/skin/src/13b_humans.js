/* ============================================================
   13b  PEOPLE: full 3D bodies, skinned on the GPU, moved by motion capture.
   A person is put together from parts: a head, a body, clothes and things carried. Up close each part is its own instanced
   draw; everyone further off, and every small thing, goes out in ONE draw that reads its triangles from a texture.
   Meshes, photo textures and motion: Microsoft Rocketbox (MIT), prepared by people/*.py
   ============================================================ */
const NB = 55,
  NJ = 68,
  NX = 27,
  CPUMAX = 150,
  WMAX = 1200,
  CHT = 32,
  FMAX = 48000;
/* joints in a row of the bone texture: 0-21 body, 22-26 grips and seats for things (right hand, left hand, between both hands, on the head, the ground), 27-29 face, 30-59 fingers,
   60-67 loose things that swing (13cc: shirt front left and right, its back, hair at the neck and on the forehead, chain, two free) */
let BKH = 8192; /* rows for prepared poses, four frames to a row */
const BKW = 4,
  HUM = {
    cr: 6,
    cn: 0,
    rb: 0 /* first row of the list being filled */,
    top: 1200 /* rows it may have */,
    gen: 1,
    full: 0,
    parts: {},
    by: {},
    sk: {},
    clip: {},
    ready: false,
    rows: 0,
    /* where the loose things of the men's figure begin to hang (rows 60-65), resting pose, metres, x left, y up, z ahead, and how long they are: read by 13cc_loose.js */
    loose: {
      m: {
        60: [0.086, 1.405, 0.072, 0.48],
        61: [-0.086, 1.405, 0.072, 0.48],
        62: [0, 1.345, -0.128, 0.44],
        63: [0, 1.655, -0.085, 0.16],
        64: [0.004, 1.772, 0.092, 0.09],
        65: [0, 1.478, 0.034, 0.13],
      },
      f: { 63: [0, 1.59, -0.15, 0.17], 64: [0, 1.7, 0.03, 0.09] },
    },
    /* in full precision: 2 km from the middle of the map single numbers step by a quarter of a millimetre, and 13bb needs them finer */ ba: new Float64Array(
      CPUMAX * NJ * 12,
    ),
    bu: new Float32Array(CPUMAX * NJ * 12),
    wa: new Float32Array(WMAX * 24),
    n: 0,
    mv: new Map(),
    bk: 0,
    bn: 0,
    near: [],
    fr: null,
  };
const b64 = s => {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s);
  const a = atob(s),
    n = a.length,
    u = new Uint8Array(n);
  for (let i = 0; i < n; i++) u[i] = a.charCodeAt(i);
  return u;
};
/* ---------- textures: one array for everyone, a sharper pair for the player ---------- */
async function texStack(list, size, srgb, onOne) {
  const gl = renderer.getContext(),
    t = new THREE.DataArrayTexture(null, size, size, list.length);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  t.source.dataReady = false;
  t.needsUpdate = true;
  const im = await Promise.all(
    list.map(async s => {
      if (!s) return null;
      const b = await createImageBitmap(new Blob([b64(s)], { type: 'image/avif' }), {
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
        resizeWidth: size,
        resizeHeight: size,
        resizeQuality: 'high',
      });
      onOne && onOne();
      return b;
    }),
  );
  renderer.initTexture(t);
  const h = renderer.properties.get(t).__webglTexture;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, h);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  im.forEach((b, i) => {
    if (!b) return;
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, b);
    b.close();
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  renderer.resetState();
  return t;
}
async function flatTex(s) {
  const b = await createImageBitmap(new Blob([b64(s)], { type: 'image/avif' }), { colorSpaceConversion: 'none' }),
    t = new THREE.CanvasTexture(b);
  t.flipY = false;
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}
/* the joints at rest for HFLESH, by row of the bone table (JR below) */
function restTex() {
  const t = rowTex(NJ * 3, 2),
    d = t.image.data;
  ['m', 'f'].forEach((s, y) => {
    const r = HUM.sk[s].rest;
    for (let j = 0; j < NB; j++)
      for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) d[(JR(j) * 3 + k + y * NJ * 3) * 4 + e] = r[j * 12 + e * 4 + (k ? k - 1 : 3)];
  });
  t.needsUpdate = true;
  NU.uRJ.value = t;
  return t;
}
/* a plain data texture whose rows are refreshed piece by piece */
function rowTex(w, h, half) {
  const t = new THREE.DataTexture(
    half ? new Uint16Array(w * h * 4) : new Float32Array(w * h * 4),
    w,
    h,
    THREE.RGBAFormat,
    half ? THREE.HalfFloatType : THREE.FloatType,
  );
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  renderer.initTexture(t);
  return t;
}
function putRows(t, x, y, w, h, data) {
  const gl = renderer.getContext(),
    q = renderer.properties.get(t).__webglTexture;
  if (!q || h <= 0 || !renderer.state.activeTexture /* sim.js: no graphics card */) return;
  renderer.state.activeTexture(gl.TEXTURE0);
  renderer.state.bindTexture(gl.TEXTURE_2D, q);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA, data instanceof Uint16Array ? gl.HALF_FLOAT : gl.FLOAT, data);
}
/* ---------- shader: flesh of arm and hand, for everybody near. A, B, C = the turn and place that a point's bones give together; here they become what living flesh does:
   the roll of the forearm is spread evenly from elbow to wrist, however the joints share it; a point between two bones goes round their joint instead of being drawn into it; the point of a bent elbow and the knuckles of a closed hand stand out.
   uRJ: every joint at rest, three points each: place, way of the bone, way its back (elbow) or its palm side (fingers) looks; first row men, second women. FB(j,k) = turn of joint j, line k. build/flesh.js is the same in JavaScript, for tests */
const HFLESH = /* glsl */ `uniform highp sampler2D uRJ;
vec3 fM(vec3 a,vec3 b,vec3 c,vec3 v){ return vec3(dot(a,v),dot(b,v),dot(c,v)); }
/* by how much joint b is turned against joint a about the way x */
float fTwist(int i,int j,vec3 x){ vec3 a=FB(i,0),b=FB(i,1),c=FB(i,2),d=FB(j,0),e=FB(j,1),f=FB(j,2),u=normalize(cross(x,vec3(0.,0.,1.))+vec3(1e-6,0.,0.)),v=cross(x,u),p=fM(a,b,c,u),q=fM(a,b,c,v),r=fM(d,e,f,u),s=fM(d,e,f,v); return atan(dot(q,r)-dot(p,s),dot(p,r)+dot(q,s)+1e-9); }
void flesh(inout vec3 p,inout vec3 n,vec4 J_,vec4 W,int sx,inout vec4 A,inout vec4 B,inout vec4 C){
 int J[4]; J[0]=int(J_.x+.5); J[1]=int(J_.y+.5); J[2]=int(J_.z+.5); J[3]=int(J_.w+.5); int lo=99,ch=-1; float wm=0.,sum=0.,wF=0.; vec3 c=vec3(0.);
 for(int i=0;i<4;i++) if(W[i]>.002){ int j=J[i]; if(j<7||j==10||(j>13&&j<30)||j>59) return; lo=min(lo,j); }
 if(lo>59) return; bool l=lo<10||(lo>29&&lo<45); int f=l?8:12;
 for(int i=0;i<4;i++) if(W[i]>.002){ int j=J[i]; if(j==f) wF=W[i]; if(j>lo){ float w=W[i]; c+=w*texelFetch(uRJ,ivec2(j*3,sx),0).xyz; sum+=w; if(w>wm){ wm=w; ch=j; } } }
 if(wF<=.002&&sum<=.01) return;
 float z2=max(dot(FB(lo,0),FB(lo,0)),1e-6),z=sqrt(z2) /* his size */; vec3 e=texelFetch(uRJ,ivec2(f*3,sx),0).xyz;
 if(wF>.002){ vec3 x=texelFetch(uRJ,ivec2(f*3+3,sx),0).xyz-e; float L=length(x); x/=L; float t=clamp((dot(p-e,x)/L-.04)/.92,0.,1.); t=mix(t,t*t*(3.-2.*t),.35); float g=fTwist(f,f+1,x)*t-fTwist(f-1,f,x)*(1.-t),cg=cos(g),sg=sin(g);
  for(int k=0;k<3;k++){ vec3 r=FB(f,k),q=r*cg-cross(x,r)*sg+x*dot(x,r)*(1.-cg); vec4 d=wF*vec4(q-r,dot(r-q,e)); if(k==0) A+=d; else if(k==1) B+=d; else C+=d; } }
 if(sum<=.01) return; c/=sum;
 { /* bone under the skin */ int k=ch>44?ch-45:ch-30,pa=ch==f?f-1:k%3==0?f+1:ch-1; vec4 T=ch==f?vec4(.0120,.016,.032,-.012):k>2&&k%3==0?vec4(.0030,.0075,-.0085,0.):k>0&&k%3==1?vec4(.0016,.0065,-.0065,0.):vec4(0.);
  if(T.x>0.){ T*=sx>0?.88:1.; vec3 x=texelFetch(uRJ,ivec2(ch*3+1,sx),0).xyz; float co=dot(fM(FB(pa,0),FB(pa,1),FB(pa,2),x),fM(FB(ch,0),FB(ch,1),FB(ch,2),x))/z2,h=T.x*(1.-(ch==f?smoothstep(-.25,.90,co):smoothstep(.10,.96,co)));
   if(h>1e-5){ vec3 d=p-texelFetch(uRJ,ivec2(ch*3,sx),0).xyz-texelFetch(uRJ,ivec2(ch*3+2,sx),0).xyz*T.z-x*T.w; h*=exp(-dot(d,d)/(T.y*T.y)); p+=n*h; n=normalize(n+(d-n*dot(d,n))*(2.*h/(T.y*T.y))+vec3(1e-7)); } } }
 /* round the joint: the pure turn that lies nearest to the mixture of the bones */
 mat3 X=mat3(A.xyz,B.xyz,C.xyz)*(1./z); for(int i=0;i<3;i++){ vec3 a=cross(X[1],X[2]),b=cross(X[2],X[0]),d=cross(X[0],X[1]); X=.5*(X+mat3(a,b,d)*(1./max(dot(X[0],a),1e-3))); } X*=z;
 vec4 q=vec4(c,1.); vec3 m=vec3(dot(A,q),dot(B,q),dot(C,q)); float k=lo==f-1?.35:1. /* an elbow is no ball */; A=mix(A,vec4(X[0],m.x-dot(X[0],c)),k); B=mix(B,vec4(X[1],m.y-dot(X[1],c)),k); C=mix(C,vec4(X[2],m.z-dot(X[2],c)),k); }
`;
/* ---------- shader: the skeleton comes from this frame's own row or from a baked pose ---------- */
const HSKIN = /* glsl */ `uniform highp sampler2D uBones,uBake,uWho; attribute vec4 iR;
#ifdef HFAR
uniform highp sampler2D uMesh;
#else
attribute vec4 position4,aN4,aJ,aW,aC4;
#endif
vec4 h0,h1,h2,h3,h4,h5,hW,hC,hJ;
#ifndef HFAR
#define FB(j,k) texelFetch(uBones,ivec2((j)*3+(k),int(h2.x+.5)),0).xyz
${HFLESH}#endif
vec3 hP,hN,oP,hR /* place measured from his own feet: far from the middle of the map the place in the world is too coarse for a face */,hV; vec2 hU; float hK,hF,hX;
float d4(float v){ v=mod(floor(v),16.); return (v>7.5?v-16.:v)/7.; }
vec3 u24(float f){ float r=floor(f/65536.); f-=r*65536.; float g=floor(f/256.); return vec3(r,g,f-g*256.)/255.; }
vec3 qrot(vec4 q,vec3 v){ vec3 t=2.*cross(q.xyz,v); return v+q.w*t+cross(q.xyz,t); }
void hum_(){
 float fb=floor(iR.x/4096.); int y=int(iR.x-fb*4096.+.5); h0=texelFetch(uWho,ivec2(0,y),0); h1=texelFetch(uWho,ivec2(1,y),0); h2=texelFetch(uWho,ivec2(2,y),0); h3=texelFetch(uWho,ivec2(3,y),0); h4=texelFetch(uWho,ivec2(4,y),0); h5=texelFetch(uWho,ivec2(5,y),0); hX=floor(h2.w*.25+.001); h2.w-=hX*4.;
#ifdef HFAR
 int v=int(iR.y+.5)*${CHT * 3}+gl_VertexID; ivec2 q=ivec2((v%672)*3,v/672); vec4 a=texelFetch(uMesh,q,0),b=texelFetch(uMesh,q+ivec2(1,0),0),c=texelFetch(uMesh,q+ivec2(2,0),0);
 hP=a.xyz; hK=a.w; float u=floor(b.x/4096.); hU=vec2(u,b.x-u*4096.)/4095.; hN=b.yzw; float j=c.x; hJ=vec4(0.); hJ.x=floor(j/4096.); j-=hJ.x*4096.; hJ.y=floor(j/64.); hJ.z=j-hJ.y*64.; hW.x=floor(c.y/256.); hW.y=c.y-hW.x*256.; hW.xy/=255.; hW.z=max(0.,1.-hW.x-hW.y); hW.w=0.; float s=floor(c.w/256.); hC=vec4(u24(c.z),s/255.); hF=(c.w-s*256.-128.)/127.;
#else
 hP=position4.xyz*6.2564e-5; hK=position4.w; hU=uv; hN=aN4.xyz; hF=aN4.w; hJ=aJ; hW=aW; hC=aC4;
#endif
 if(hK>1023.5){ if(hK<1279.5) hK+=fb; hU=hU*8.-2.; }
 oP=hP-(h2.w>1.5?vec3(0.,1.522,-.045):vec3(0.,1.587,.02));   /* measured from the head */
 hP+=hN*hF*.064*max(-.10,h3.w);
 if(hK<767.5&&hK>255.5&&oP.y>-.07){ /* no two faces alike: width, jaw, nose */ vec3 f=vec3(floor(h5.w/65536.),mod(floor(h5.w/256.),256.),mod(h5.w,256.))/127.5-1.; float up=smoothstep(-.07,-.01,oP.y); hP.x*=1.+up*(f.x*.045+f.y*.07*(1.-smoothstep(.0,.075,oP.y))); vec3 n=(oP-vec3(0.,.062,.128))/vec3(.022,.026,.03); float g=exp(-dot(n,n)); hP.x*=1.+f.z*.20*g; hP.z+=f.z*.004*g; hP.y+=up*f.y*-.004*(1.-smoothstep(-.02,.04,oP.y)); }
 if(hK>255.5&&hK<511.5&&oP.z>.075&&abs(oP.x)<.034){ /* lips that touch while he is silent */ float lo=0.; for(int i=0;i<4;i++) if(abs(hJ[i]-27.)<.5) lo+=hW[i]; float f_=h2.w>1.5?1.:0.,q=(oP.y-mix(.0275,.0299,f_))/.0055,w=exp(-q*q)*(1.-smoothstep(.016,.032,abs(oP.x))),sh_=1.-clamp(d4(hX/4096.),0.,1.); hP.yz+=w*sh_*mix(vec2(-.0006,.0002),vec2(.0011,.0008),smoothstep(.25,.75,lo)); }
 if(hX>.5&&hK>255.5&&hK<767.5&&oP.z>.03){ /* the face moves: corners of the mouth, cheeks, brows, inner brows, jaw, lids. Every head has these places within 4 mm of each other */
  float f_=h2.w>1.5?1.:0.,sm=d4(hX),br=d4(hX/16.),wo=d4(hX/256.),op=d4(hX/4096.),li=d4(hX/65536.),b_=.115-.0065*f_,sx=sign(oP.x),g,g2; vec3 q=vec3(abs(oP.x),oP.yz),e=(q-mix(vec3(.024,.023,.100),vec3(.022,.0275,.091),f_))/vec3(.015,.013,.024);
  g=exp(-dot(e,e)); hP+=g*vec3(sx*sm*.0060,sm*.0062,-max(sm,0.)*.0035); e=(q-vec3(.046,.052,.086-.006*f_))/vec3(.020,.017,.026); g=exp(-dot(e,e))*max(sm,0.); hP.yz+=g*vec2(.0040,.0030);
  g=(q.y-b_)/.013; hP.y+=exp(-g*g)*(1.-smoothstep(.050,.070,q.x))*smoothstep(.045,.070,q.z)*br*.0080; e=(q-vec3(.013,b_,.103))/vec3(.015,.012,.026); g=exp(-dot(e,e)); hP.y+=g*wo*(wo>0.?.0075:.0060); hP.x-=sx*g*max(-wo,0.)*.0030;
  float jw=0.; for(int i=0;i<4;i++) if(abs(hJ[i]-27.)<.5) jw+=hW[i]; hP.yz-=jw*max(op,0.)*vec2(.0150,.0040); g=(q.x-.032)/.017; g2=(q.y-b_+.0075)/.0055; hP.y-=exp(-g*g-g2*g2)*smoothstep(.060,.075,q.z)*li*.0055; }
 vec4 A=vec4(0.),B=A,C=A; bool bk=mod(h2.w,2.)>.5; int r0=int(h2.x+.5),r1=int(h2.y+.5);
 for(int i=0;i<4;i++){ float w=hW[i]; if(w<.002) continue; int j=int(hJ[i]+.5);
  if(!bk){ ivec2 q=ivec2(j*3,r0); vec4 a=texelFetch(uBones,q,0),b=texelFetch(uBones,q+ivec2(1,0),0),c=texelFetch(uBones,q+ivec2(2,0),0); a.w-=h0.x; b.w-=h0.y; c.w-=h0.z; A+=w*a; B+=w*b; C+=w*c; }
  else {
#ifndef HFAR
   if(j>26) j=j<30?5:j<45?9:j<60?13:j==63||j==64?5:3;
#endif
   ivec2 q=ivec2((r0%${BKW})*${NX * 3}+j*3,r0/${BKW}),p=ivec2((r1%${BKW})*${NX * 3}+j*3,r1/${BKW}); A+=w*mix(texelFetch(uBake,q,0),texelFetch(uBake,p,0),h2.z); B+=w*mix(texelFetch(uBake,q+ivec2(1,0),0),texelFetch(uBake,p+ivec2(1,0),0),h2.z); C+=w*mix(texelFetch(uBake,q+ivec2(2,0),0),texelFetch(uBake,p+ivec2(2,0),0),h2.z); } }
#ifndef HFAR
 if(!bk&&hK<1279.5) flesh(hP,hN,hJ,hW,h2.w>1.5?1:0,A,B,C);
#endif
 vec4 p4=vec4(hP,1.); hP=vec3(dot(A,p4),dot(B,p4),dot(C,p4)); hN=vec3(dot(A.xyz,hN),dot(B.xyz,hN),dot(C.xyz,hN)); hR=hP; vec3 cv=cameraPosition-h0.xyz; if(bk){ hR=qrot(h1,hP*h0.w); hN=qrot(h1,hN); vec4 qi=vec4(-h1.xyz,h1.w); cv=qrot(qi,cv-hR); } else cv-=hR; hV=cv.x*A.xyz+cv.y*B.xyz+cv.z*C.xyz; hR.xz*=1.+.17*min(0.,h3.w); hN=normalize(hN+vec3(1e-6));   /* the slim ones are narrower all round */
 if(hK>1023.5&&hK<1279.5&&hC.a>.01){ /* loose cloth stirs in the sea breeze */ float t=uHT*2.3+h0.x*.7; hR+=hC.a*vec3(sin(t+oP.y*6.),0.,cos(t*.83+oP.y*5.+oP.x*4.))*.022; }
 hP=h0.xyz+hR;
}
`;
const hdef = (m, far) => {
  if (far) m.defines = Object.assign(m.defines || {}, { HFAR: 1 });
  return m;
};
/* shirts that are not plain (the kind travels in front of the age, see NEARP.cloth in 13bb): the second colour of the cloth, then the pattern */
const HWEAVE = /* glsl */ `vec3 weaveB(vec3 a,float pt){ float l=dot(a,vec3(.3,.59,.11)),h=fract(l*91.7+dot(a,vec3(13.1,7.7,31.3))); if(pt>4.5&&pt<5.5) return l>.16?a*vec3(.35,.30,.38):vec3(.60,.52,.40); if(l>.38) return mix(a,h<.32?vec3(.035,.075,.21):h<.52?vec3(.21,.035,.045):h<.68?vec3(.06,.13,.09):h<.84?vec3(.13,.085,.045):vec3(.06),.82); return l>.14?a*vec3(.42,.40,.44):a*.55+vec3(.16,.155,.15); }
/* how much of a point of the screen a line covers: x from its middle, h half its width, w the point of the screen, all in repeats of the pattern */
float weaveL(float x,float h,float w){ w=max(w,1e-3); return clamp((h-x)/w+.5,0.,1.)*min(1.,2.*h/w); }
/* fine stripes, checks, window panes, broad stripes, small flowers, bands across a T-shirt. All bodies have front and back in the middle of the picture, 1.6 metres to its width; what gets too fine fades into the mean of both colours, near and far alike */
vec3 weave(vec3 a,float pt,vec2 uv,vec2 fw,float ly){ vec2 m=uv*vec2(1.6,1.75); fw*=vec2(1.6,1.75); float w=max(fw.x,fw.y); vec3 b=weaveB(a,pt),c=a;
 if(pt<1.5){ float p=.0085,k=1.-smoothstep(.30,.60,w/p); c=mix(a,b,mix(.30,weaveL(.5-abs(fract(m.x/p)-.5),.15,w/p),k)*.75); }
 else if(pt<2.5){ float p=.021+.012*fract(dot(a,vec3(11.1,23.7,37.))),k=1.-smoothstep(.30,.60,w/p); vec2 q=.5-abs(fract(m/p)-.5); float s=weaveL(q.x,.25,w/p)+weaveL(q.y,.25,w/p); c=mix(a,b,mix(.50,s*.5,k)*.64); q=.5-abs(fract(m/p+.25)-.5); c=mix(c,vec3(.55,.52,.48),k*.30*max(weaveL(q.x,.014,w/p),weaveL(q.y,.014,w/p))); }
 else if(pt<3.5){ float p=.030,k=1.-smoothstep(.25,.55,w/p); vec2 q=.5-abs(fract(m/p)-.5); c=mix(a,b,mix(.135,max(weaveL(q.x,.036,w/p),weaveL(q.y,.036,w/p)),k)*.84); }
 else if(pt<4.5){ float p=.034,k=1.-smoothstep(.30,.60,w/p); c=mix(a,b,mix(.5,weaveL(.5-abs(fract(m.x/p)-.5),.25,w/p),k)*.6); }
 else if(pt<5.5){ float p=.036,k=1.-smoothstep(.12,.34,w/p); vec2 q=m/p,i=floor(q),f=fract(q)-.5; f.x+=.5*(mod(i.y,2.)-.5); f.x-=floor(f.x+.5); float r=length(f)+1e-4,g=atan(f.y,f.x+1e-5); c=mix(a,b,mix(.14,1.-smoothstep(.17,.23,r*(1.35-.35*cos(g*5.))),k)*.85); c=mix(c,vec3(.62,.50,.18),k*(1.-smoothstep(.05,.075,r))*.8); }
 else { /* the sleeves of the women's bodies lie across the picture */ float p=.078,k=1.-smoothstep(.30,.60,w/p); c=mix(a,b,mix(.41,weaveL(.5-abs(fract((ly>9.5&&abs(uv.x-.5)>.15?m.x:m.y)/p)-.5),.205,w/p),k)*.88); }
 return c; }
`;
/* N = the light of 13bb for people seen from near (skin, eyes, hair, cloth), or nothing */
function humanMat(u, far, N) {
  const m = hdef(
    patch(std({ side: THREE.DoubleSide }), 'human' + (far ? 'F' : N ? 'N' : ''), {
      u: N ? Object.assign({}, N.u, u) : u,
      tinted: true,
      vp:
        'uniform float uHT;\n/* the darkest skins get a little of their light back: at night and in the shade a face must stay a face */\nvec3 skinTone(vec3 c){ float l=dot(c,vec3(.2126,.7152,.0722)); return c*(max(l,.062+.45*l)/max(l,1e-3)); }\n' +
        HSKIN +
        (N ? N.vp : '') +
        'varying vec2 vPu; varying vec4 vLay; varying vec4 vS,vP,vK,vC; varying vec3 vO;',
      vb:
        'transformed=hP; vPu=hU; vLay=vec4(floor(hK/256.),mod(hK,256.),h2.w,0.); vC=hC; vO=oP; if(hK<1023.5){ vS=vec4(h3.rgb,h4.w); vP=vec4(h4.rgb,0.); vK=vec4(skinTone(h5.rgb),h3.w); } else { vec3 a=u24(iR.z),b=u24(iR.w); vS=vec4(a*a,0.); vP=vec4(b*b,0.); vK=vec4(0.); }' +
        (N ? N.vb : ''),
      fp:
        `precision highp sampler2DArray; uniform sampler2DArray uPC,uPN,uPM,uPR,uSt; varying vec2 vPu; varying vec4 vLay; varying vec4 vS,vP,vK,vC; varying vec3 vO;` +
        COTAN +
        HWEAVE +
        (N ? N.fp : ''),
      map:
        /* glsl */ `float ha_=1.,kd=floor(vLay.x+.5),ly=floor(vLay.y+.5),nk=0.,skn=0.,rgh=.8,mtl=0.,hrl=0.,bmp=0.; vec2 dx_=dFdx(vPu),dy_=dFdy(vPu); vec3 pm=vec3(0.),col=vec3(1.);
 if(kd<1.5){ vec4 pc=textureGrad(uPC,vec3(vPu,ly),dx_,dy_); pm=textureGrad(uPM,vec3(vPu,ly),dx_,dy_).rgb; float fx_=max(0.,1.-pm.r-pm.g-pm.b); ${
   N
     ? `/* the hairline: the mask is coarse and runs in teeth, the photograph knows every hair. What is dark there, and near the hair, is hair */
  if(kd>.5&&vPu.y<.47&&pm.r+pm.g<.05){ float w_=abs(vPu.x-.5),q_=1.-dot(textureLod(uPM,vec3(vPu,ly),3.4).rgb,vec3(1.)),k_=1.-smoothstep(.05,.22,dot(pc.rgb,vec3(.2126,.7152,.0722))),f_=mix(clamp(q_*1.5+k_-.75,0.,1.),fx_,max((1.-smoothstep(.135,.165,w_))*smoothstep(.185,.215,vPu.y),smoothstep(.43,.47,vPu.y))); pm.b=clamp(1.-f_-pm.r-pm.g,0.,1.); fx_=f_; }`
     : ''
 } vec3 fc=pc.rgb; float bs=mod(floor(vS.w+.001),8.),age=fract(vS.w+.001);
  if(kd>.5&&!(vPu.x<.32&&vPu.y>.63)){ /* hair, brows and stubble: black, or grey with the years */ float l=dot(pc.rgb,vec3(.3,.59,.11)),l2=min(l,.17); fc=mix(vec3(l2)*vec3(1.05,.93,.84)*.62,vec3(.10+l2*2.1),age); hrl=fx_; if(bs>.5&&pm.b>.3){ vec3 bm=texture(uBrd,(vPu-vec2(.25,.22))/vec2(.5,.40)).rgb; float b_=bs<1.5?bm.r:bs<2.5?bm.g:bm.b; pc.rgb=mix(pc.rgb,mix(vec3(.020,.015,.012),vec3(.34),age)*(.7+.6*texture2D(uNoise,vPu*37.).r),b_*step(.25,vPu.x)*step(vPu.x,.75)*step(.22,vPu.y)*step(vPu.y,.62)*step(.27,1.-abs(vPu.x-.5)*1.2)); } }
  vec3 sh_=vS.rgb; float pt_=floor((vS.w+.001)/8.); if(pt_>.5&&kd<.5) sh_=weave(sh_,pt_,vPu,abs(dx_)+abs(dy_),ly); col=fc*fx_+pc.rgb*(pm.r*sh_*2.+pm.g*vP.rgb*2.+pm.b*vK.rgb*2.2222); ${N ? '' : '/* the lips of the coarser steps have too few points to cover the teeth: a white dot from far away */ if(kd>.5&&vPu.x<.36&&vPu.y>.595&&abs(vO.y-.026)<.034&&vO.z>.02) col*=vec3(.22,.12,.10); '}skn=pm.b; rgh=mix(mix(.62,.88,min(1.,pm.r+pm.g)),.47,skn); /* two of the women's bodies had shoes in the colour of the trousers: brown, tan or black leather instead */ if(kd<.5&&pm.g>.2&&vPu.y<.30&&(abs(ly-14.)<.5||abs(ly-10.)<.5)){ float h_=fract(dot(vP.rgb,vec3(17.3,41.7,29.1))*7.); col=mix(col,pc.rgb*(h_<.4?vec3(.060,.036,.024):h_<.7?vec3(.26,.14,.070):vec3(.022))*1.6,pm.g); rgh=.45; } }
 else if(kd<2.5){ vec4 pc=textureGrad(uPR,vec3(vPu,ly),dx_*.7,dy_*.7); float a_=clamp((pc.a-.42)*3.2+.5,0.,1.); if(a_<${N ? '.10' : '.35'}) discard; ha_=a_; float l=min(.22,dot(pc.rgb,vec3(.3,.59,.11))),ag_=fract(vS.w+.001); ${N ? '/* lashes do not turn grey */ if(abs(vO.x)<.058&&abs(vO.y-mix(.0992,.0907,step(1.5,vLay.z)))<.028&&vO.z>.055) ag_=0.;' : ''} col=abs(ly-uScarf)<.5?pc.rgb*vP.rgb*1.15:mix(vec3(l)*vec3(1.05,.93,.84)*.7,vec3(.10+l*1.8),ag_); hrl=1.; rgh=.5; }
 else if(kd<3.5){ skn=1.; col=vK.rgb*(.90+.2*texture2D(uNoise,vPu*3.).r)*vC.rgb; rgh=.48; }
 else if(kd<4.5){ /* cloth: red = first colour, green = second, blue = gold thread */ vec3 q=textureGrad(uSt,vec3(vPu,ly),dx_,dy_).rgb; col=(q.r*vS.rgb+q.g*vP.rgb+q.b*vec3(.86,.56,.17))*vC.r; mtl=q.b*.75; rgh=mix(.78,.36,q.b); if(abs(ly-uOil)<.5) rgh=.24; bmp=dot(q,vec3(.6)); }
 else { float tc=floor(ly/64.); ly-=tc*64.; vec3 q=textureGrad(uSt,vec3(vPu,ly),dx_,dy_).rgb,ti=tc<.5?vec3(1.):tc<1.5?vS.rgb:vP.rgb; if(ly<${INKS}.-.5) q=tc>.5&&tc<1.5?q.r*vS.rgb+q.g*vP.rgb+q.b*vec3(.86,.56,.17):(q.r+q.g+q.b)*ti; else q=pow(q,vec3(2.2))*ti; col=q*vC.rgb*vC.rgb; mtl=step(.5,vC.a); rgh=max(.06,(vC.a-.5*mtl)*2.); mtl*=.85; bmp=dot(q,vec3(.6)); }
 if(kd>.5&&kd<3.5&&abs(kd-2.)>.5&&(kd<1.5||ly>.5)){ /* where two necks cross */ nk=vC.a*skn; if(nk>.002) col=mix(col,vK.rgb*vC.r*1.25*(.95+.10*texture2D(uNoise,vO.xy*7.+vO.z*5.).r),nk); }
 diffuseColor.rgb=col; diffuseColor.a=1.;` + (N ? N.map : ''),
      rough: 'roughnessFactor=rgh*mix(1.,.80,uWet*.8);',
      metal: 'metalnessFactor=mtl;',
      norm: N
        ? N.norm
        : 'if(kd<1.5){ vec2 nt=textureGrad(uPN,vec3(vPu,ly),dx_,dy_).xy*2.-1.; nt.y=-nt.y; normal=bumpN(normal,-vViewPosition,vPu,nt,(1.15+fract(vS.w+.001)*skn*1.5)*(1.-.85*nk)); } else if(kd>3.5){ vec2 dh=vec2(dFdx(bmp),dFdy(bmp))*.0016; vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1); vec3 g_=sign(dt)*(dh.x*r1+dh.y*r2); normal=normalize(abs(dt)*normal-g_); }',
      /* the painted scalp and the strands over it must shine alike */ phys:
        'material.specularColor=mix(mix(vec3(.036)*(1.-.6*hrl),vec3(.030),skn),material.specularColor,step(.01,mtl));' + (N ? N.phys : ''),
      env: N ? N.env : '',
      lampMul: N ? N.lampMul : '',
      emis: N
        ? ''
        : `vec3 vv_=normalize(vViewPosition); vec3 nw_=inverseTransformDirection(normal,viewMatrix); float sn_=dot(nw_,uSun); float wr_=clamp((sn_+.5)/1.5,0.,1.)-clamp(sn_,0.,1.); totalEmissiveRadiance+=diffuseColor.rgb*(uFillC*(.40+.60*clamp(dot(normal,normalize(vv_+vec3(.35,.6,0.))),0.,1.))+skn*vec3(1.,.36,.18)*uSunCol*wr_*.30); float rim=pow(clamp(1.-dot(vv_,normal),0.,1.),3.5); totalEmissiveRadiance+=(diffuseColor.rgb*.7+.02)*uSunCol*rim*.42*max(0.,dot(normalize(vWPos-cameraPosition),uSun)+.25);`,
    }),
    far,
  );
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    s.fragmentShader = s.fragmentShader.replace(
      'uniform sampler2DArray uPC',
      'uniform float uScarf,uOil; uniform sampler2D uBrd; uniform sampler2DArray uPC',
    );
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'hum_(); vec3 objectNormal=hN;');
    if (!far)
      s.vertexShader = s.vertexShader.replace(
        '#include <project_vertex>',
        'vec4 mvPosition=vec4(mat3(viewMatrix)*(hR+(h0.xyz-cameraPosition)),1.); gl_Position=projectionMatrix*mvPosition;',
      );
    if (N) N.last(s);
  };
  if (N) N.mat(m);
  return m;
}
/* in the city's shadow everybody starts an arm's length behind himself: its points are nine centimetres wide, and he would throw blocks onto his own face. Other passes that use this material get him in his place */
const SHPUSH = { value: 0 },
  shadowPush = m => {
    m.onBeforeShadow = () => {
      SHPUSH.value = 0.4;
    };
    m.onAfterShadow = () => {
      SHPUSH.value = 0;
    };
  };
function humanDepth(u, far) {
  const m = hdef(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), far);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uPush: SHPUSH, uSun: GU.uSun });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uHT,uPush; uniform vec3 uSun;\n' + HSKIN)
      .replace('#include <begin_vertex>', 'hum_(); vec3 transformed=hP-uSun*min(uPush,max(0.,hR.y)*2.*uPush);');
  };
  m.customProgramCacheKey = () => 'humanD' + (far ? 'F' : '');
  return m;
}
/* ---------- load ---------- */
const JR = j => (j < 22 ? j : j + 5),
  JF = j =>
    j < 27
      ? j
      : j < 30
        ? 5
        : j < 45
          ? 9
          : j < 60
            ? 13
            : j === 63 || j === 64
              ? 5
              : 3; /* old joint number -> row, row -> the short list used far away */
function undelta(raw, T, o, n, c) {
  const s = new T(raw, o, n * c),
    r = new T(n * c);
  for (let k = 0; k < c; k++) {
    let v = 0;
    for (let i = 0; i < n; i++) {
      v += s[k * n + i];
      r[i * c + k] = v;
      v = r[i * c + k];
    }
  }
  return r;
}
const flipV = (u, k) => {
  for (let i = 0; i < k.length; i++) if (k[i] < 1024) u[i * 2 + 1] = 65535 - u[i * 2 + 1];
  return u;
}; /* photographs hang upside down, painted cloth does not */
/* round things (caps, bottles, handles) come as flat faces: where two faces meet at less than 38 degrees they get one soft normal, sharper edges stay edges */
function softThing(l) {
  const M = new Map(),
    n = l.v,
    q = l.n,
    p = l.p,
    out = new Int8Array(q);
  for (let i = 0; i < n; i++) {
    const k = Math.round(p[i * 3] * 8e3) + ',' + Math.round(p[i * 3 + 1] * 8e3) + ',' + Math.round(p[i * 3 + 2] * 8e3);
    let a = M.get(k);
    if (!a) M.set(k, (a = []));
    a.push(i);
  }
  for (const a of M.values())
    if (a.length > 1)
      for (const i of a) {
        const x = q[i * 4],
          y = q[i * 4 + 1],
          z = q[i * 4 + 2];
        let X = 0,
          Y = 0,
          Z = 0;
        for (const j of a) {
          const u = q[j * 4],
            v = q[j * 4 + 1],
            w = q[j * 4 + 2];
          if (x * u + y * v + z * w > 0.79 * 16129) {
            X += u;
            Y += v;
            Z += w;
          }
        }
        const s = 127 / (Math.hypot(X, Y, Z) || 1);
        out[i * 4] = Math.round(X * s);
        out[i * 4 + 1] = Math.round(Y * s);
        out[i * 4 + 2] = Math.round(Z * s);
      }
  l.n = out;
}
async function loadHumans(progress) {
  const D = JSON.parse(assetText('pdata')),
    H = D.h;
  const raw = await new Response(new Blob([b64(D.bin)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
    I = D.img,
    S = Q.level ? 1024 : 512;
  let n = 0;
  const tot = I.c.length + I.n.length + I.hc.length * 2,
    one = () => progress && progress(++n / tot);
  const [pc, pn, pm, pr] = [
    await texStack(I.c, S, true, one),
    await texStack(I.n, S, false, one),
    await texStack(I.m, 256, false),
    await texStack(I.r, 512, true),
  ];
  const HS =
      Q.level > 1 && !asset.has('hero') ? 2048 : 1024 /* the hero's older figure is only worn under clothes the new one has not got yet */,
    hc = await texStack(I.hc, HS, true, one),
    hn = await texStack(I.hn, HS, false, one),
    hm = await texStack(
      H.hero.map(i => I.m[i]),
      256,
      false,
    );
  HUM.bt = rowTex(NJ * 3, CPUMAX);
  BKH = Math.min(BKH, renderer.capabilities.maxTextureSize || 4096);
  HUM.kt = rowTex(BKW * NX * 3, BKH, true);
  HUM.wt = rowTex(6, WMAX);
  for (const [k, s] of Object.entries(H.sk)) {
    const r = new Float32Array(raw, s.rest, NB * 12),
      par = s.par,
      lt = new Float32Array(NB * 3),
      ib = new Float32Array(NB * 12),
      rq = new Float32Array(NB * 4),
      M = i => r.subarray(i * 12, i * 12 + 12);
    for (let i = 0; i < NB; i++) {
      const m = M(i),
        p = par[i];
      if (p >= 0) {
        const q = M(p),
          dx = m[3] - q[3],
          dy = m[7] - q[7],
          dz = m[11] - q[11];
        lt[i * 3] = q[0] * dx + q[4] * dy + q[8] * dz;
        lt[i * 3 + 1] = q[1] * dx + q[5] * dy + q[9] * dz;
        lt[i * 3 + 2] = q[2] * dx + q[6] * dy + q[10] * dz;
        const L = new Array(9);
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) L[a * 3 + b] = q[a] * m[b] + q[4 + a] * m[4 + b] + q[8 + a] * m[8 + b];
        qFromM(rq, i * 4, L);
      } else {
        lt[0] = m[3];
        lt[1] = m[7];
        lt[2] = m[11];
        qFromM(rq, 0, [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
      }
      /* inverse of a rigid matrix */ for (let a = 0; a < 3; a++) {
        ib[i * 12 + a * 4] = m[a];
        ib[i * 12 + a * 4 + 1] = m[4 + a];
        ib[i * 12 + a * 4 + 2] = m[8 + a];
        ib[i * 12 + a * 4 + 3] = -(m[a] * m[3] + m[4 + a] * m[7] + m[8 + a] * m[11]);
      }
    }
    HUM.sk[k] = { k, par, lt, ib, rq, rest: r };
  }
  for (const [k, c] of Object.entries(H.clips)) {
    const d = new Int16Array(raw, c.q, 22 * 4 * c.f),
      q = new Float32Array(c.f * 88);
    for (let b = 0; b < 22; b++)
      for (let e = 0; e < 4; e++) {
        let v = 0;
        const o = (b * 4 + e) * c.f;
        for (let f = 0; f < c.f; f++) {
          v = ((v + d[o + f]) << 16) >> 16;
          q[f * 88 + b * 4 + ((e + 3) % 4)] = v / 32767;
        }
      }
    const g = new Int16Array(raw, c.g, 120),
      fg = new Float32Array(120);
    for (let i = 0; i < 30; i++) for (let e = 0; e < 4; e++) fg[i * 4 + ((e + 3) % 4)] = g[i * 4 + e] / 32767;
    HUM.clip[k] = { n: k, f: c.f, d: c.d, v: c.v, l: c.l, q, r: new Float32Array(raw, c.r, c.f * 3).slice(), g: fg };
  }
  /* parts from the file, then the things people carry, built in 13_props */
  const G = [];
  for (const p of H.parts)
    G.push({
      n: p.n,
      s: p.s,
      k: p.k,
      lod: p.lod.map(l => {
        const u = (T, f, c) => undelta(raw, T, l[f], l.v, c),
          j = u(Uint8Array, 'j', 4);
        for (let i = 0; i < j.length; i++) j[i] = JR(j[i]);
        return {
          v: l.v,
          p: u(Int16Array, 'p', 3),
          k: u(Int16Array, 'k', 1),
          n: u(Int8Array, 'n', 4),
          u: flipV(u(Uint16Array, 'u', 2), u(Int16Array, 'k', 1)),
          j,
          w: u(Uint8Array, 'w', 4),
          c: l.c === undefined ? null : u(Uint8Array, 'c', 4),
          t: Uint16Array.from(undelta(raw, Int16Array, l.t, l.i, 1)),
        };
      }),
    });
  /* what is worn on top stands off what is under it, in units of 8 mm along its normals: else pockets, shirt tails and trousers show through */
  const OFF = {
    raincoat_m: 1,
    raincoat_f: 1,
    towel: 1.5,
    gamcha: 1.5,
    apron: 2.1,
    lungi: 0.9,
    lungi_half: 1.1,
    bandi: 0.5,
    vest_hv: 0.5,
    dupatta: 1.2,
    stole: 1.4,
    saree_pallu: 0.7,
  };
  for (const p of G)
    if (OFF[p.n])
      for (const l of p.lod)
        for (let i = 0; i < l.v; i++) for (let a = 0; a < 3; a++) l.p[i * 3 + a] += Math.round(l.n[i * 4 + a] * OFF[p.n]);
  /* the necks. Heads and bodies both bring the throat of the avatar they came from, 1-2 mm apart. The lower rim of the head's piece dives under the body's, the upper rim of the body's under the head's, and where they cross both have
     one tone (the average of all the photographs there) and the same normals, those of a leaning cylinder: so no edge shows. The weight of that goes in the vertex colour's alpha, the tone in its red. Long hair keeps its place */
  const NECK = { m: [1.587, 0.0025, 0.37, 0.875, 0.19, 0, 0.012], f: [1.522, -0.063, 0.25, 0.93, 0.045, 2.9, 0.033] },
    neckAt = (N, x, y, z) => {
      y -= N[0];
      z -= N[1] + (y + 0.05) * N[2];
      const r = Math.hypot(x, z) || 1,
        c = z / r,
        q = 1 + N[2] * N[2];
      return [y, z, r, c, N[3] + N[4] * c + N[5] * (clamp(y, -0.1, -0.03) + 0.065), x, (-z * N[2]) / q, z / q];
    };
  for (const p of G)
    if (p.k === 'head' || p.k === 'body' || p.k === 'hero')
      for (const l of p.lod) {
        if (!l.c) l.c = new Uint8Array(l.v * 4).fill(255);
        for (let a = 3; a < l.v * 4; a += 4) l.c[a] = 0;
        if (p.k === 'hero' || /_f(06|10)$/.test(p.n)) continue; /* those are whole people */
        const N = NECK[p.s],
          U = 6.2564e-5,
          hd = p.k === 'head',
          open = /_f(08|x4)$/.test(p.n) && hd ? 0.72 : 1;
        for (let i = 0; i < l.v; i++) {
          if ((l.k[i] === 768 || l.k[i] === 769) && l.p[i * 3 + 1] * U > N[0] - 0.2) {
            /* bare skin in a wide neckline; its front half stays behind the throat */ const T = Math.round((N[3] - N[4]) * 255);
            l.c[i * 4] = l.c[i * 4 + 1] = l.c[i * 4 + 2] = T;
            if (
              N === NECK.f &&
              l.k[i] === 768 &&
              Math.abs(l.p[i * 3]) * U < 0.1 &&
              l.p[i * 3 + 1] * U > N[0] - 0.115 &&
              l.p[i * 3 + 2] * U > -0.08
            )
              l.p[i * 3 + 2] -= Math.round(0.014 / U);
          }
          if (l.k[i] < 256 || l.k[i] > 511) continue;
          const X = l.p[i * 3] * U,
            Q = neckAt(N, X, l.p[i * 3 + 1] * U, l.p[i * 3 + 2] * U),
            [y, z, r, c, T] = Q;
          if (y > -0.026 || y < -0.125 || r > (0.095 + Math.min(0, c) * N[6]) * open) continue;
          const k = hd ? 1 - 0.14 * smooth(-0.05, -0.085, y) : 1 - 0.09 * smooth(-0.07, -0.045, y);
          l.p[i * 3] = Math.round((X * k) / U);
          l.p[i * 3 + 2] += Math.round((z * (k - 1)) / U);
          const w = smooth(-0.027, -0.045, y) * (1 - smooth(-0.088, -0.12, y)),
            a = i * 4;
          if (w < 0.01) continue;
          l.c[a] = l.c[a + 1] = l.c[a + 2] = Math.round(T * 204);
          l.c[a + 3] = Math.round(w * 225);
          const m = Math.hypot(Q[5], Q[6], Q[7]) || 1,
            v = [0, 1, 2].map(e => lerp(l.n[a + e] / 127, Q[5 + e] / m, w)),
            g = Math.hypot(...v) || 1;
          for (let e = 0; e < 3; e++) l.n[a + e] = Math.round((v[e] / g) * 127);
        }
      }
  /* soft shade in eye sockets, ears, under chin and arms and in loose clothes, worked out beforehand (people/near/folk_ao.py); it travels in the green of the vertex colour, which heads and bodies do not use and clothes have three times over */ if (
    asset.has('folk')
  )
    try {
      const A = JSON.parse(await asset('folk')).ao;
      for (const p of G)
        if (p.k === 'gar') {
          const l = p.lod[0],
            q = A[p.n] && b64(A[p.n]);
          if (l.c) for (let i = 0; i < l.v; i++) l.c[i * 4 + 1] = q && q.length === l.v ? q[i] : 255;
        }
      for (const p of G)
        if (A[p.n] && p.k !== 'gar') {
          const l = p.lod[0],
            q = b64(A[p.n]);
          if (l.c && q.length === l.v)
            for (let i = 0; i < l.v; i++)
              if (l.k[i] >> 8 < 3) l.c[i * 4 + 1] = q[i]; /* plain skin (3) is multiplied by this colour: it would turn red */
        }
    } catch (e) {
      console.warn('soft shade', e.message);
    }
  /* the coarser steps have so few points that the turned-in edge of a shirt darkens its whole lower half: there the cloth looks outwards */ for (const p of G)
    if (p.k === 'body')
      for (let q = 1; q < p.lod.length; q++) {
        const l = p.lod[q],
          U = 6.2564e-5;
        for (let i = 0; i < l.v; i++) {
          const a = i * 4,
            x = l.p[i * 3] * U,
            y = l.p[i * 3 + 1] * U;
          if (l.k[i] > 255 || l.n[a + 1] > -44 || y < 0.7 || y > 1.12 || Math.abs(x) > 0.27) continue;
          const z = l.p[i * 3 + 2] * U + 0.02,
            r = Math.hypot(x, z) || 1,
            h = Math.hypot(l.n[a], l.n[a + 2]) / 127,
            X = l.n[a] / 127 + (x / r) * (1 - h),
            Z = l.n[a + 2] / 127 + (z / r) * (1 - h),
            g = 125 / (Math.hypot(X, 0.12, Z) || 1);
          l.n[a] = Math.round(X * g);
          l.n[a + 1] = Math.round(-0.12 * g);
          l.n[a + 2] = Math.round(Z * g);
        }
      }
  const things = thingParts(HUM.sk);
  for (const t of things) {
    G.push(t);
    if (t.lod[0].v < 9000) softThing(t.lod[0]);
    if (t.n.startsWith('neckp'))
      for (const l of t.lod)
        for (let i = 0; i < l.v; i++) {
          /* the inner neck: the wearer's skin in the same tone. Its base follows the upper back, so that a bent head does not swing it out of the collar */ const Q =
              neckAt(NECK[t.s], l.p[i * 3], l.p[i * 3 + 1], l.p[i * 3 + 2]),
            a = i * 4,
            low = Math.round(255 * smooth(-0.066, -0.1, Q[0]));
          l.j[a + 1] = HUM.sk[t.s].par[l.j[a]];
          l.w[a] = 255 - low;
          l.w[a + 1] = low;
          l.k[i] = 769;
          l.c[a] = l.c[a + 1] = l.c[a + 2] = Math.round(Q[4] * 204);
          l.c[a + 3] = 255;
          const m = Math.hypot(Q[5], Q[6], Q[7]) || 1,
            w = smooth(-0.1, -0.07, Q[0]),
            v = [0, 1, 2].map(e => lerp(l.n[a + e] / 127, Q[5 + e] / m, w)),
            g = Math.hypot(...v) || 1;
          for (let e = 0; e < 3; e++) l.n[a + e] = Math.round((v[e] / g) * 127);
        }
  }
  /* every level that is not drawn on its own is cut into blocks of 32 triangles and written to one texture */
  const big = p => p.k !== 'thing' && p.lod[0].t.length > 2700;
  let nc = 0;
  for (const p of G)
    p.lod.forEach((l, i) => {
      if (!i && big(p)) return;
      l.c0 = nc;
      nc += Math.ceil(l.t.length / 3 / CHT);
      l.c1 = nc;
    });
  const mh = Math.ceil((nc * CHT * 3) / 672),
    MT = rowTex(2016, mh),
    M = MT.image.data;
  for (const p of G)
    p.lod.forEach((l, i) => {
      if (l.c0 === undefined) return;
      let o = l.c0 * CHT * 36;
      for (let q = 0; q < l.t.length; q++, o += 12) {
        const v = l.t[q],
          a = v * 4;
        const sc = l.sc || 6.2564e-5;
        M[o] = l.p[v * 3] * sc;
        M[o + 1] = l.p[v * 3 + 1] * sc;
        M[o + 2] = l.p[v * 3 + 2] * sc;
        M[o + 3] = l.k[v];
        M[o + 4] = Math.round((l.u[v * 2] / 65535) * 4095) * 4096 + Math.round((l.u[v * 2 + 1] / 65535) * 4095);
        M[o + 5] = l.n[a] / 127;
        M[o + 6] = l.n[a + 1] / 127;
        M[o + 7] = l.n[a + 2] / 127;
        const J = [0, 1, 2].map(e => JF(l.j[a + e]));
        M[o + 8] = J[0] * 4096 + J[1] * 64 + J[2];
        const s = l.w[a] + l.w[a + 1] + l.w[a + 2] || 1;
        M[o + 9] = Math.round((l.w[a] / s) * 255) * 256 + Math.round((l.w[a + 1] / s) * 255);
        const c = l.c;
        M[o + 10] = c ? c[a] * 65536 + c[a + 1] * 256 + c[a + 2] : 16777215;
        M[o + 11] = (c ? c[a + 3] : 0) * 256 + l.n[a + 3] + 128;
      }
    });
  putRows(MT, 0, 0, 2016, mh, M);
  HUM.chunks = nc;
  const V = t => ({ value: t }),
    sc = V(H.lay.r.indexOf('Female_Adult_06')) /* a dupatta's fringe takes the scarf's colour */,
    base = {
      uScarf: sc,
      uOil: V(ST.oil),
      uBones: V(HUM.bt),
      uRJ: V(restTex()),
      uBake: V(HUM.kt),
      uWho: V(HUM.wt),
      uMesh: V(MT),
      uHT: GU.uTime,
      uSt: V(makeStuff()),
      uPR: V(pr),
      uBrd: V(await flatTex(I.b)),
    },
    ord = Object.assign({}, base, { uPC: V(pc), uPN: V(pn), uPM: V(pm) });
  HUM.base = base;
  const NL = NEARP.folk();
  HUM.mat = humanMat(ord, false, NL);
  HUM.matF = humanMat(ord, true);
  HUM.matHero = humanMat(Object.assign({}, base, { uPC: V(hc), uPN: V(hn), uPM: V(hm) }), false, NL);
  PROBE.mats.push(HUM.mat, HUM.matF, HUM.matHero);
  const dm = humanDepth(base),
    dmF = humanDepth(base, true);
  for (const p of G) {
    const P = (HUM.parts[p.n] = {
      n: p.n,
      s: p.s,
      k: p.k,
      i: Object.keys(HUM.parts).length,
      tris: p.lod.map(l => l.t.length / 3),
      small: p.small || 0,
      lod: p.lod.map(l => ({ c0: l.c0, c1: l.c1, m: null })),
    });
    if (P.lod[0].c0 !== undefined) continue;
    const l = p.lod[0],
      hero = p.n.endsWith('_hero'),
      g = new THREE.InstancedBufferGeometry(),
      p4 = new Int16Array(l.v * 4),
      mx = hero ? 2 : 96;
    for (let i = 0; i < l.v; i++) {
      p4[i * 4] = l.p[i * 3];
      p4[i * 4 + 1] = l.p[i * 3 + 1];
      p4[i * 4 + 2] = l.p[i * 3 + 2];
      p4[i * 4 + 3] = hero && l.k[i] < 512 ? (l.k[i] & 256) + H.hero.indexOf(l.k[i] & 255) : l.k[i];
    }
    g.setAttribute('position4', new THREE.BufferAttribute(p4, 4));
    g.setAttribute('position', new THREE.BufferAttribute(new Int8Array(l.v * 3), 3));
    g.setAttribute('aN4', new THREE.BufferAttribute(l.n, 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(l.u, 2, true));
    g.setAttribute('aJ', new THREE.BufferAttribute(l.j, 4));
    g.setAttribute('aW', new THREE.BufferAttribute(l.w, 4, true));
    g.setAttribute('aC4', new THREE.BufferAttribute(l.c || new Uint8Array(l.v * 4).fill(255), 4, true));
    g.setIndex(new THREE.BufferAttribute(l.t, 1));
    const a = new THREE.InstancedBufferAttribute(new Float32Array(mx * 4), 4);
    a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iR', a);
    g.instanceCount = 0;
    const m = new THREE.Mesh(g, hero ? HUM.matHero : HUM.mat);
    m.customDepthMaterial = dm;
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.visible = false;
    m.layers.set(LAYER_DYN);
    shadowPush(m);
    scene.add(m);
    P.lod[0].m = { m, g, a, n: 0, mx };
    HUM.near.push(P.lod[0].m);
  }
  {
    const g = new THREE.InstancedBufferGeometry(),
      a = new THREE.InstancedBufferAttribute(new Float32Array(FMAX * 4), 4);
    a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', new THREE.BufferAttribute(new Int8Array(CHT * 9), 3));
    g.setAttribute('iR', a);
    g.instanceCount = 0;
    const m = new THREE.Mesh(g, HUM.matF);
    m.customDepthMaterial = dmF;
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.visible = false;
    m.layers.set(LAYER_DYN);
    shadowPush(m);
    scene.add(m);
    HUM.fr = { m, g, a, A: a.array, n: 0 };
  }
  buildTypes();
  HUM.ready = true;
  prebake();
}
function qFromM(o, k, m) {
  const t = m[0] + m[4] + m[8];
  let x, y, z, w;
  if (t > 0) {
    const s = Math.sqrt(t + 1) * 2;
    w = s / 4;
    x = (m[7] - m[5]) / s;
    y = (m[2] - m[6]) / s;
    z = (m[3] - m[1]) / s;
  } else if (m[0] > m[4] && m[0] > m[8]) {
    const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2;
    w = (m[7] - m[5]) / s;
    x = s / 4;
    y = (m[1] + m[3]) / s;
    z = (m[2] + m[6]) / s;
  } else if (m[4] > m[8]) {
    const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2;
    w = (m[2] - m[6]) / s;
    x = (m[1] + m[3]) / s;
    y = s / 4;
    z = (m[5] + m[7]) / s;
  } else {
    const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2;
    w = (m[3] - m[1]) / s;
    x = (m[2] + m[6]) / s;
    y = (m[5] + m[7]) / s;
    z = s / 4;
  }
  o[k] = x;
  o[k + 1] = y;
  o[k + 2] = z;
  o[k + 3] = w;
}
/* a colour in one number for the instance stream (stored as square roots, so darks keep their steps) */
const packC = c =>
  Math.round(Math.sqrt(sat(c[0])) * 255) * 65536 + Math.round(Math.sqrt(sat(c[1])) * 255) * 256 + Math.round(Math.sqrt(sat(c[2])) * 255);
/* one part of one person (or a loose thing) into this frame's lists */
function emitPart(P, lv, row, a, b) {
  if (NEARP.cur && P.k === 'thing' && P.n.startsWith('bindi') && NEARP.cur.y === row % 4096) return;
  /* the new heads have it on their skin */ let nr = 0;
  if (NEARP.live && lv === 0 && P.k !== 'thing') {
    nr = NEARP.enter(P, row, a, b);
    if (nr < 0) return;
  } /* seen from close up: 13bb draws some of them with a body of their own (-1); for the others it lends a place in its shadow picture */
  const L = P.lod[lv < P.lod.length ? lv : P.lod.length - 1],
    M = L.m;
  if (M) {
    if (M.n >= M.mx) return;
    const i = M.n++ * 4,
      A = M.a.array;
    A[i] = row;
    A[i + 1] = nr;
    A[i + 2] = a;
    A[i + 3] = b;
    return;
  }
  const F = HUM.fr,
    A = F.A,
    top = A.length >> 2;
  let n = F.n;
  for (let k = L.c0; k < L.c1; k++) {
    if (n >= top) break;
    const i = n++ * 4;
    A[i] = row;
    A[i + 1] = k;
    A[i + 2] = a;
    A[i + 3] = b;
  }
  F.n = n;
}
/* ---------- people beyond 40 m: a third of them is worked out anew each frame, the other two thirds are drawn from what was worked out one or two frames ago ---------- */
const FARP = { on: true, in: 42, out: 39, all: true, g: [], x: 1e9, z: 0, y: 0, f: 0, d0: 0, d1: 0 },
  FARN = 200;
function farBegin() {
  if (!FARP.g.length)
    for (let i = 0; i < 3; i++)
      FARP.g.push({
        wa: new Float32Array(FARN * 24),
        A: new Float32Array(5000 * 4),
        n: 0,
        w: 0,
        base: WMAX - FARN * (3 - i),
        dirty: false,
      });
  HUM.top = FARP.on ? WMAX - FARN * 3 : WMAX;
  /* a cut, a leap or a fast turn of the camera: everybody at once */ const p = camera.position,
    e = camera.matrixWorld.elements,
    a = e[8],
    b = e[10];
  FARP.all =
    !FARP.on ||
    Math.abs(p.x - FARP.x) + Math.abs(p.z - FARP.z) > 5 ||
    Math.abs(camera.fov - FARP.f) > 4 ||
    a * FARP.d0 + b * FARP.d1 < 0.985 * (a * a + b * b);
  FARP.x = p.x;
  FARP.z = p.z;
  FARP.f = camera.fov;
  FARP.d0 = a;
  FARP.d1 = b;
  for (let i = 0; i < 3; i++) {
    const G = FARP.g[i];
    G.dirty = FARP.all || i === FN % 3;
    if (G.dirty) G.n = G.w = 0;
  }
}
function farEnd() {
  if (!FARP.on) return;
  const F = HUM.fr;
  for (const G of FARP.g) {
    const n = Math.min(G.n, FMAX - F.n);
    if (n > 0) {
      F.A.set(G.A.subarray(0, n * 4), F.n * 4);
      F.n += n;
    }
    if (G.dirty) putRows(HUM.wt, 0, G.base, 6, G.w, G.wa);
  }
}
function peopleBegin() {
  FN++;
  HUM.fx = Math.tan((camera.fov * PI) / 360) * camera.aspect * 1.04;
  HUM.n = HUM.rows = HUM.rb = 0;
  farBegin();
  HUM.budget = 60;
  if (HUM.full) {
    /* a long evening has filled the store: start it afresh with what is in view */ HUM.full = 0;
    HUM.bk = 0;
    HUM.gen++;
    HUM.budget = 1e9;
    for (const k in HUM.clip) HUM.clip[k].mv = null;
    for (const G of FARP.g) {
      G.dirty = true;
      G.n = G.w = 0;
    }
  }
  const q = Q.level;
  HUM.cr = clamp(HUM.cr * (HUM.cn > CPN[q] ? 0.95 : HUM.cn < CPN[q] * 0.8 ? 1.03 : 1), 2.4, HCP[q]);
  HUM.cn = 0;
  for (const M of HUM.near) M.n = 0;
  if (HUM.fr) HUM.fr.n = 0;
  NEARP.begin();
}
function peopleEnd() {
  if (!HUM.ready) return;
  NEARP.end();
  const fin = (g, m, a, n) => {
    g.instanceCount = n;
    m.visible = n > 0;
    if (n) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * 4);
      a.needsUpdate = true;
    }
  };
  for (const M of HUM.near) fin(M.g, M.m, M.a, M.n);
  farEnd();
  fin(HUM.fr.g, HUM.fr.m, HUM.fr.a, HUM.fr.n);
  {
    const n = HUM.rows * NJ * 12,
      a = HUM.ba,
      b = HUM.bu;
    for (let i = 0; i < n; i++) b[i] = a[i];
  }
  putRows(HUM.bt, 0, 0, NJ * 3, HUM.rows, HUM.bu);
  putRows(HUM.wt, 0, 0, 6, HUM.n, HUM.wa);
}
/* everybody is born with the same fields in the same order, used or not: the engine reads such objects several times faster than ones that grow differently.
   undefined means what a missing field would mean; plain numbers start as 0 */
let _pid = 1;
function newPerson(R, kind, x, y, z, yaw) {
  const o = outfit(R, kind),
    U = undefined;
  o.ty0 = o.ty;
  return {
    id: _pid++,
    role: o.role,
    o,
    x,
    y,
    z,
    yaw,
    st: 'idle',
    sp: 0,
    ph: R(),
    t: R() * 10,
    at: 0,
    q: null,
    q0: null,
    rp: null,
    rp0: null,
    bl: 1,
    cl: null,
    ct: R() * 8,
    var: Math.floor(R() * 97),
    hv: 0,
    hp_: 0,
    mv: null,
    fb: 1,
    fr: 0,
    dr: null,
    /* motion */ lr: 0,
    b0: false,
    qn: -9,
    mvh: '',
    wear: null,
    wo: null,
    hu: 0,
    ht: 0,
    dip: 0,
    blk: 0,
    ho: null,
    sh: U,
    clip: U,
    cad: 0,
    gy: U,
    rd: null,
    up: U,
    ko: U,
    vx: 0,
    vz: 0,
    weapon: U,
    rootQ: U,
    dyaw: 0,
    lean: U,
    wheel: U,
    lathi: U,
    noUmb: U,
    pre: U,
    mine: U,
    /* far away */ fg: 0,
    fd: 0,
    fs: -1,
    da: 0,
    /* face */ fcT: null,
    fcK: 1,
    fcE: 0,
    fcV: null,
    fcB: null,
    /* leaning with the vehicle he stands in: see swayOf */ tl: null,
    sl: 0,
    sf: 0,
    /* place in the crowd */ cr: 0,
    hp: U,
    dl: 0,
    nth: 1,
    wsp: U,
    ub: null,
    b: U,
    mode: U,
    tm: 0,
    dir: U,
    w: null,
    ins: U,
    insn: 0,
    lo: 0,
    hi: 0,
    tk: U,
    tk0: 0,
    rt: 0,
    jit: 0,
    wb: 0,
    av: 0,
    bad: 0,
    onWalk: U,
    edge: false,
    lead: null,
    side: 0,
    bk: 0,
    back: 0,
    cross: false,
    cx: 0,
    cz: 0,
    cb: U,
    csp: 0,
    ct2: 0,
    kg: null,
    kx: 0,
    kz: 0,
    kt: 0,
    kt2: 0,
    grp: null,
    gi: 0,
    go: null,
    gt: 0,
    hx: U,
    hz: U,
    ky: 0,
    act: null,
    fix: 0,
    piece: null,
    sc: null,
    fled: 0,
    fx: 0,
    fz: 0,
    cart: 0,
    roll_: 0,
    oi: 0,
    occ: U,
    ox: U,
    goods: null,
    pass: 0,
    sq: 0,
    stall: 0,
    lw: 0,
    /* what other files hang on people */ hot: U,
    free: U,
    tx: 0,
    tz: 0,
    rtm: 0,
    fixed: 0,
    kid: U,
    hold: U,
    keep: U,
    gone: U,
    brain: U,
    foe: U,
    cop: U,
    friend: U,
    life: U,
    turf: U,
    mad: U,
    cd: U,
    stun: U,
    stuck: U,
    body: U,
    mind: U,
    mg: U,
    waits: U,
    inV: U,
    limp: U,
    ro: U,
    lx: U,
    ly: U,
    lz: U,
    rf: U,
    s: U,
    o_: U,
    L: U,
    S: U,
    px: U,
    pz: U,
    spot: U,
    homing: U,
  };
}
