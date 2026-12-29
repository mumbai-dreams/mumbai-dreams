/* ============================================================
   05d  CLOUDS WITH A BODY: a slab of real cloud is marched on the graphics card into a picture of the whole sky, a small
        tile each frame, and everything that shows the sky (the sky itself, sea, puddles, car paint, skylight) reads that picture
   ============================================================ */
const CLU = {
  uVol: { value: null },
  uCldA: { value: null },
  uCldB: { value: null },
  uCldK: { value: 0 },
  uCldO: { value: new THREE.Vector4() },
  /* cumulus cover, height of the towers, darkness, high cirrus */ uCl: { value: new THREE.Vector4(0.42, 0.25, 0.4, 0.5) },
  /* drift in metres (x, z), curtains of rain below, haze */ uClW: { value: new THREE.Vector4(0, 0, 0, 1) },
  /* lit from above by the sky, or from below by the city at night */ uCldU: { value: 0 },
};
Object.assign(GU, CLU);
/* one block of cloud stuff, 64 cubed and tiling: r = billows on a soft base, g = finer billows that eat at the edges */
function makeCloudVol() {
  const S = 64,
    N = S * S * S,
    wor = (n, seed) => {
      const P = new Float32Array(n * n * n * 3),
        R = RNG(seed),
        o = new Float32Array(N),
        q = n / S;
      for (let i = 0; i < P.length; i++) P[i] = R();
      const w = i => (i + n) % n;
      for (let z = 0, k = 0; z < S; z++) {
        const fz = z * q,
          cz = Math.floor(fz);
        for (let y = 0; y < S; y++) {
          const fy = y * q,
            cy = Math.floor(fy);
          for (let x = 0; x < S; x++, k++) {
            const fx = x * q,
              cx = Math.floor(fx);
            let m = 9;
            for (let c = -1; c < 2; c++) {
              const zz = w(cz + c) * n * n;
              for (let b = -1; b < 2; b++) {
                const yy = zz + w(cy + b) * n;
                for (let a = -1; a < 2; a++) {
                  const i = (yy + w(cx + a)) * 3,
                    dx = cx + a + P[i] - fx,
                    dy = cy + b + P[i + 1] - fy,
                    dz = cz + c + P[i + 2] - fz,
                    d = dx * dx + dy * dy + dz * dz;
                  if (d < m) m = d;
                }
              }
            }
            o[k] = 1 - Math.min(1, Math.sqrt(m));
          }
        }
      }
      return o;
    };
  const val = (n, seed, o, amp) => {
    const P = new Float32Array(n * n * n),
      R = RNG(seed),
      q = n / S,
      s = t => t * t * (3 - 2 * t);
    for (let i = 0; i < P.length; i++) P[i] = R();
    for (let z = 0, k = 0; z < S; z++) {
      const fz = z * q,
        c0 = Math.floor(fz),
        tz = s(fz - c0),
        c1 = (c0 + 1) % n;
      for (let y = 0; y < S; y++) {
        const fy = y * q,
          b0 = Math.floor(fy),
          ty = s(fy - b0),
          b1 = (b0 + 1) % n;
        for (let x = 0; x < S; x++, k++) {
          const fx = x * q,
            a0 = Math.floor(fx),
            tx = s(fx - a0),
            a1 = (a0 + 1) % n,
            g = (a, b, c) => P[(c * n + b) * n + a],
            l = (a, b, t) => a + (b - a) * t;
          o[k] +=
            amp *
            l(
              l(l(g(a0, b0, c0), g(a1, b0, c0), tx), l(g(a0, b1, c0), g(a1, b1, c0), tx), ty),
              l(l(g(a0, b0, c1), g(a1, b0, c1), tx), l(g(a0, b1, c1), g(a1, b1, c1), tx), ty),
              tz,
            );
        }
      }
    }
  };
  const w4 = wor(4, 71),
    w8 = wor(8, 72),
    w16 = wor(16, 73),
    v = new Float32Array(N);
  val(4, 81, v, 0.53);
  val(8, 82, v, 0.27);
  val(16, 83, v, 0.13);
  val(32, 84, v, 0.07);
  let a = 9,
    b = -9;
  for (const x of v) {
    if (x < a) a = x;
    if (x > b) b = x;
  }
  const d = new Uint8Array(N * 2);
  for (let i = 0; i < N; i++) {
    const p = (v[i] - a) / (b - a),
      f = w4[i] * 0.625 + w8[i] * 0.25 + w16[i] * 0.125,
      r = sat((p - (f - 1)) / (2 - f) /* the soft base swells where the billows are */),
      g = w8[i] * 0.6 + w16[i] * 0.4;
    d[i * 2] = r * 255;
    d[i * 2 + 1] = g * 255;
  }
  const t = new THREE.Data3DTexture(d, S, S, S);
  t.format = THREE.RGFormat;
  t.type = THREE.UnsignedByteType;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}
/* the picture: across = compass, up = height above the horizon, finer towards the horizon where clouds crowd together */
const GLSL_PANO = /* glsl */ `
vec2 panoUV(vec3 d){ return vec2(atan(d.x,d.z)*.15915494+.5,pow(asin(clamp(d.y,0.,1.))*.63661977,.58)); }
vec3 panoDir(vec2 u){ float a=(u.x*2.-1.)*3.14159265,e=pow(clamp(u.y,0.,1.),1./.58)*1.57079633; return vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e)); }
`;
const CLOUD_FS =
  /* glsl */ `
uniform highp sampler3D uVol; uniform sampler2D uNoise; uniform vec3 uSun,uSunCol,uCloudL,uCloudD; uniform vec4 uCl,uClW; uniform float uCldU; varying vec2 vUv;` +
  GLSL_PANO +
  `
const float HB=760.,RE=6.371e6; float HT;
float hg(float c,float g){ float k=1.+g*g-2.*g*c; return (1.-g*g)/(12.566*k*sqrt(k)); }
/* how far along a ray that leaves the ground at height sine s until it is H metres up, on a round earth */
float shellT(float s,float H){ float b=RE*s; return -b+sqrt(b*b+2.*RE*H+H*H); }
/* where clouds gather: the weather map, 0..1 */
float field(vec2 p){ float a=textureLod(uNoise,p/52000.+.13,0.).r,b=textureLod(uNoise,p.yx/15000.+.41,0.).g; float f=a*.56+b*.44; return smoothstep(.74-uCl.x*.62,.94-uCl.x*.50,f); }
/* 0..1: how much cloud is in the air at p; cv = the weather map there */
float body(vec3 p,float cv,float lod){ float h=(p.y-HB)/(HT-HB); if(h<=0.||h>=1.||cv<=0.) return 0.; float top=mix(.20+.10*uCl.x,1.,uCl.y*smoothstep(.35,1.,cv)+smoothstep(.75,1.,uCl.x)*.35); if(h>=top) return 0.; float x=h/top,pr=smoothstep(0.,.10,x)*(1.-x*x*.80); float w=textureLod(uVol,p/vec3(1900.,1700.,1900.),lod).r; float k=cv*(.80+.16*smoothstep(.85,1.,uCl.x)); return clamp((w*pr-(1.-k))/(k+.02)*1.6,0.,1.); }
float dens(vec3 p,float cv,float lod){ float d=body(p,cv,lod); if(d<=0.) return 0.; float h=(p.y-HB)/(HT-HB),e=textureLod(uVol,p/vec3(480.,430.,480.)+.31,lod).g; if(lod<2.6) e=mix(e,textureLod(uVol,p.zxy/vec3(163.,150.,163.)+.17,lod+.6).g,.34*(1.-smoothstep(1.4,2.6,lod))); e=mix(e,1.-e,.12+.70*smoothstep(0.,.10,h)); float r=e*.58*(1.-d*.45); return clamp((d-r)/(1.-r)*1.5,0.,1.); }
void main(){ vec3 d=panoDir(vUv); float s=max(d.y,.0008); HT=mix(2500.,8600.,uCl.y); vec3 col=vec3(0.); float T=1.,mu=dot(d,uSun); vec3 L=normalize(vec3(uSun.x,max(uSun.y,.045),uSun.z));
 /* high ice cloud: long combed streaks */
 vec3 hi; float Thi; { float t=shellT(s,8600.); vec2 p=d.xz*t+uClW.xy*1.7; vec2 w=vec2(textureLod(uNoise,p/61000.,0.).g,textureLod(uNoise,p/53000.+.5,0.).r)-.5; vec2 q=mat2(.82,.57,-.57,.82)*(p+w*9000.); q.y+=sin(q.x/7300.)*900.; float a=textureLod(uNoise,q*vec2(1./90000.,1./15000.),0.).r*.62+textureLod(uNoise,q*vec2(1./41000.,1./5200.)+.3,1.).g*.30+textureLod(uNoise,q*vec2(1./15000.,1./1900.)+.7,1.5).g*.14; float band=smoothstep(.30,.72,textureLod(uNoise,p/118000.+.21,0.).r); float c=smoothstep(.76-uCl.w*.36,1.10-uCl.w*.24,a)*uCl.w*band; c*=.70*exp(-t/90000.); hi=uCloudL*(.50+.30*pow(max(mu,0.),6.)+1.1*pow(max(mu,0.),60.))*c+uCloudD*.35*c; Thi=1.-c; }
 float shut=smoothstep(.70,1.,uCl.x); float t0=shellT(s,HB),t1=min(shellT(s,HT),t0+60000.),h0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); float t=t0,dist=0.,wsum=0.; int idle=0; bool fine=false,out_=true;
 float ph=mix(hg(mu,.82)*2.2+hg(mu,.35),hg(mu,-.18)*1.4,.38)*3.6; ph=mix(ph,.42,shut*.9); float sg=mix(.034,.042,uCl.z),sl=mix(.0095,.015,uCl.z);
 /* long strides through clear air, short ones inside */
 for(int i=0;i<NSTEP;i++){ if(T<.012||t>t1) break; float st=max(38.,t*.0125); vec3 p=d*t; p.y+=t*t/(2.*RE); p.xz+=uClW.xy; float lod=clamp(log2(t*.00055),0.,5.),cv=field(p.xz);
  if(!fine){ if(body(p,cv,lod)>0.){ fine=true; idle=0; t-=st*(2.6-h0*.45); t=max(t,t0); continue; } t+=st*(cv<=0.?5.:3.2); continue; }
  float r=dens(p,cv,lod); if(r<=.003){ if(++idle>7) fine=false; out_=true; t+=st; continue; } idle=0;
  /* the skin of a cloud: halve the last stride until the ray stands right on it, or the strides show as terraces */ if(out_){ out_=false; float a=t-st,b=t; for(int k=0;k<4;k++){ float m=.5*(a+b); vec3 q=d*m; q.y+=m*m/(2.*RE); q.xz+=uClW.xy; if(dens(q,field(q.xz),lod)>.003) b=m; else a=m; } t=b+st*.30; p=d*t; p.y+=t*t/(2.*RE); p.xz+=uClW.xy; cv=field(p.xz); r=max(dens(p,cv,lod),.02); }
  float od=0.,ls=55.; vec3 lp=p; for(int k=0;k<5;k++){ lp+=L*ls*(k==0?.6:1.); float c2=field(lp.xz); od+=(k<2?dens(lp,c2,lod+.6):body(lp,c2,lod+1.)*.8)*ls; ls*=1.95; }
  float tau=od*sl,sun=exp(-tau)+.40*exp(-tau*.28)+.13*exp(-tau*.07),pw=1.-.60*exp(-r*9.)*(1.-smoothstep(.2,.9,mu)),h=(p.y-HB)/(HT-HB);
  vec3 c=uCloudL*sun*ph*pw+uCloudD*mix(mix(.42+.80*smoothstep(0.,.35,h),.92+.55*h,shut),1.25-.85*smoothstep(0.,.5,h),uCldU)*mix(1.,.60,uCl.z*r); float a=1.-exp(-r*mix(sg,sl,shut)*st); col+=c*a*T; dist+=t*a*T; wsum+=a*T; T*=1.-a; t+=st; }
 float op=1.-T; if(op>.001){ dist/=max(wsum,1e-4); float hz=exp(-pow(dist*uClW.w/38000.,1.25)); col*=hz; op*=hz; }
 /* curtains of rain hanging from the heavy ones */
 if(uClW.z>.01&&d.y<.30){ float tr=0.; for(int i=0;i<7;i++){ float q=3000.+float(i)*2600.; vec3 p=d*q; if(p.y>HB+200.) break; vec2 g=p.xz+uClW.xy; g+=vec2(.32,.14)*(HB-p.y); float f=field(g); float str=textureLod(uNoise,g/2100.,0.).a*.5+textureLod(uNoise,g/5200.,0.).g*.5; tr+=smoothstep(.55,1.,f)*(.35+1.1*str)*smoothstep(HB+200.,HB-250.,p.y)*exp(-q/16000.); } float a=1.-exp(-tr*uClW.z*1.1); vec3 c=uCloudD*.62+uCloudL*.05; col=mix(col,c,a*.85); op=mix(op,1.,a*.85); }
 col+=hi*(1.-op); op=1.-(1.-op)*Thi; float f0=smoothstep(.0,.012,d.y); gl_FragColor=vec4(min(max(col,vec3(0.)),vec3(3e4))*f0,clamp(op*f0,0.,1.)); }`;
/* ---------- the sky you see: air, sun or moon, stars, then the picture of the clouds slid along with the wind ---------- */
/* everything the weather tells the shaders: wind (x, z, strength, metres run), water in puddles, first drops, the roof map (05d because materials are made before 16 runs), falling water, headlamps in rain, mist near the ground */
{
  const t = new THREE.DataTexture(new Float32Array([-99, 0, 0, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType);
  t.needsUpdate = true;
  Object.assign(GU, {
    uWind: { value: new THREE.Vector4(2, -1, 0.2, 0) },
    uPool: { value: 0.62 },
    uSpot: { value: 0 },
    uGut: { value: 0 },
    uRoof: { value: t },
    uRoofB: { value: new THREE.Vector4(0, 0, 36, 0) },
    uFall: { value: new V3() },
    uFallV: { value: new V3(0, -9, 0) },
    uCamV: { value: new V3() },
    uPix: { value: 0.003 },
    uCarA: { value: new THREE.Vector4() },
    uCarB: { value: new THREE.Vector4() },
    uHeadP: { value: new THREE.Vector4() },
    uHeadD: { value: new V3(0, 0, 1) },
    uMist: { value: new THREE.Vector4(0, 0.5, 0, 0) },
  });
}
Object.assign(GU, {
  uDisc: { value: new C3(0, 0, 0) },
  uMie: { value: new THREE.Vector4(0.3, 0.12, 0.55, 0) },
  uMoonK: { value: 0 },
  /* how much the eye sees clouds as at night: 1 = in the dark */ uCldN: { value: 0 },
  uLampOn: { value: 1 },
  uFlash: { value: new THREE.Vector4(0, 1, 0, 0) },
});
const GLSL_SKY2 =
  /* glsl */ `
uniform vec3 uZen,uMid,uHorS,uHorO,uCloudL,uCloudD,uDisc; uniform float uStars,uCldK,uMoonK,uCov,uCldN; uniform vec4 uMie,uCldO,uFlash; uniform sampler2D uCldA,uCldB;` +
  GLSL_PANO +
  `
/* air alone. uMie = wide glow, very wide glow, tight glow round the sun; hazy mornings have a lot of it */
vec3 skyBase(vec3 d){ float h=max(d.y,0.); float s=.5+.5*dot(normalize(d.xz+1e-5),normalize(uSun.xz)); float s2=pow(clamp(s,0.,1.),2.2); vec3 hor=mix(uHorO,uHorS,s2); vec3 c=mix(hor,uMid,smoothstep(0.,mix(.20,.36,s2),h)); c=mix(c,uZen,smoothstep(.12,.95,h)); float m=max(dot(d,uSun),0.); c+=uSunCol*(pow(m,900.)*uMie.z*1.6+pow(m,120.)*uMie.z*.5+pow(m,20.)*uMie.x+pow(m,5.)*uMie.y); return c; }
/* by night the eye sees clouds as warm grey shapes lit by the city; the light they give to the street (the picture of the sky for the shade, gEye 0) stays as it is */ float gEye=1.;
/* the cloud picture was painted a moment ago: look up where that piece of sky was then */
vec4 cloudTap(sampler2D t,vec3 d,vec2 o){ vec2 q=d.xz/(d.y+.10)+o; float s=dot(q,q),y=(-s*.10+sqrt(max(1.+s-s*.01,0.)))/(1.+s); q*=y+.10; return texture2D(t,panoUV(vec3(q.x,y,q.y))); }
vec4 cloudAt(vec3 d){ if(d.y<.001) return vec4(0.); float e0=d.y;
 /* billows finer than the picture can hold: the look-up itself is crinkled, so an edge stays an edge */ if(uCov<.9){ vec2 o=uCldO.xy*.12; vec4 a=texture2D(uNoise,d.xy*2.3+o),b=texture2D(uNoise,d.zy*2.3+.37+o),n=mix(a,b,smoothstep(.35,.65,abs(d.x)/(abs(d.x)+abs(d.z)+1e-4))); vec2 k=(vec2(n.a,n.g)-.5)*.0125*(1.-uCov)*smoothstep(.01,.12,e0); vec3 X=normalize(vec3(d.z,0.,-d.x)+1e-5); d=normalize(d+X*k.x+vec3(0.,1.,0.)*k.y); d.y=max(d.y,.001); } vec4 c=uCldK<.999?cloudTap(uCldA,d,uCldO.xy):vec4(0.); if(uCldK>.001) c=mix(c,cloudTap(uCldB,d,uCldO.zw),uCldK);
 c.rgb*=mix(vec3(1.),vec3(.31,.27,.245),uCldN*gEye); return c; }
/* a gibbous moon with its seas */
vec3 moonDisc(vec3 d,float occ){ vec3 X=normalize(cross(vec3(0.,1.,0.),uSun)),Y=cross(uSun,X); vec2 p=vec2(dot(d,X),dot(d,Y))/.0115; float r=length(p); if(dot(d,uSun)<.9||r>1.02) return vec3(0.); vec3 n=vec3(p,sqrt(max(0.,1.-r*r))); float l=smoothstep(-.05,.35,dot(n,normalize(vec3(-.72,.22,.66)))); float sea=texture2D(uNoise,p*.11+.23).r*.6+texture2D(uNoise,p*.27+.6).g*.4; return vec3(1.,.95,.84)*l*mix(.45,1.,smoothstep(.36,.60,sea))*(1.-smoothstep(.93,1.01,r))*occ; }
vec3 skyFull(vec3 d){ vec3 c=skyBase(d); vec4 k=cloudAt(d); float cl=1.-k.a; float m=dot(d,uSun);
 if(uDisc.r>.001&&m>.999){ /* the sun as a ball: soft white glare when high, a clean orange coin in the evening haze */ float r=acos(min(m,1.))/.0062; c+=uDisc*(1.-smoothstep(.90,1.08,r))*(.55+.45*sqrt(max(0.,1.-r*r*.9))); }
 if(uMoonK>.01){ c+=moonDisc(d,uMoonK)*2.6; c+=vec3(.50,.62,.85)*uMoonK*(pow(max(m,0.),1500.)*.16+pow(max(m,0.),160.)*.05+pow(max(m,0.),18.)*.018); }
 if(uStars>.01){ vec2 g=d.xz/(d.y+.35)*150.; vec2 id=floor(g); float r=h21(id); vec2 o=vec2(h21(id+7.1),h21(id+3.7))*.6+.2; float b=fract(r*7919.); c+=mix(vec3(1.,.86,.70),vec3(.78,.88,1.),fract(r*313.))*step(.985,r)*(1.-smoothstep(.0,.16+.10*b,length(fract(g)-o)))*uStars*(.10+.9*b*b*b*b)*(.8+.2*sin(uTime*(3.+5.*b)+b*40.))*smoothstep(.12,.65,d.y); }
 c=c*cl+k.rgb;
 if(uFlash.w>.001){ /* lightning inside the cloud: the bolt is hidden, what you see is how thick the cloud is in front of it */ float f=max(dot(d,uFlash.xyz),0.); vec2 q=d.xz/(d.y+.22); float n=smoothstep(.30,.70,texture2D(uNoise,q*.13+uFlash.xz).r*.62+texture2D(uNoise,q*.41-uFlash.zx).g*.38); c+=vec3(.75,.82,1.)*uFlash.w*(k.a*(pow(f,34.)*1.15+pow(f,7.)*.32)*mix(.14,1.55,n)+.025*pow(f,3.)); }
 return c; }
`;
/* hangs together with applyHaze: the last degrees above the horizon are the same air the far buildings fade into */
const SKY_MAIN =
  'uniform float uEnvG; varying vec3 vD; void main(){ gEye=uEnvG>.001?0.:1.; vec3 d=normalize(vD); vec3 c; if(d.y>-.002) c=skyFull(d); else c=mix(hazeColor(d),hazeColor(d)*.28,(1.-smoothstep(-.35,0.,d.y))); float b=exp(-abs(d.y)*mix(16.,9.,uRain)); c=mix(c,hazeColor(d),b*.78); if(uEnvG>.001){ /* what lights the shade: a cloud edge blazing beside the sun must not make a second sun of the sky */ float l=dot(c,vec3(.30,.59,.11)); c*=min(1.,2.6/max(l,.01)); c=mix(c,l*min(1.,2.6/max(l,.01))*vec3(1.05,1.,.94),uEnvG); } gl_FragColor=vec4(min(max(c,vec3(0.)),vec3(3e4)),1.); }';
/* ---------- painting the clouds: two pictures take turns, one is shown while the other is filled in tile by tile, then they cross-fade ---------- */
const CLD = {
    rt: null,
    lvl: null,
    cur: 0,
    i: 0,
    n: 1,
    k: 0,
    fade: false,
    t: -1,
    drift: new THREE.Vector2(2600, 8800),
    at: [new THREE.Vector2(), new THREE.Vector2()],
    veil: 1,
    vt: 0,
  },
  NOGL = typeof navigator !== 'undefined' && navigator.userAgent === 'sim';
const CLOUDQ = [
  [1024, 256, 44, 8, 4],
  [2048, 512, 64, 8, 8],
  [3072, 768, 84, 12, 6],
  [4096, 1024, 100, 16, 8],
]; /* width, height, steps, tiles */
function cloudSetup() {
  if (NOGL || CHEAP) return;
  const C = CLD,
    lv = window.TESTING ? 9 : Q.level;
  if (C.lvl === lv) return;
  C.lvl = lv;
  const [W, H, N, nx, ny] = window.TESTING ? window.CLOUDT || [1024, 256, 64, 8, 4] : CLOUDQ[Q.level];
  if (C.rt) C.rt.forEach(r => r.dispose());
  C.rt = [0, 1].map(
    () =>
      new THREE.WebGLRenderTarget(W, H, {
        type: THREE.HalfFloatType,
        depthBuffer: false,
        wrapS: THREE.RepeatWrapping,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        generateMipmaps: false,
      }),
  );
  C.nx = nx;
  C.ny = ny;
  C.n = nx * ny;
  C.i = 0;
  if (!C.sc) {
    C.sc = new THREE.Scene();
    C.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    C.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    C.q.frustumCulled = false;
    C.sc.add(C.q);
    C.u = {
      uVol: GU.uVol,
      uNoise: GU.uNoise,
      uSun: { value: new V3() },
      uSunCol: { value: new C3() },
      uCloudL: { value: new C3() },
      uCloudD: { value: new C3() },
      uCl: { value: new THREE.Vector4() },
      uClW: { value: new THREE.Vector4() },
      uCldU: { value: 0 },
      uTile: { value: new THREE.Vector4(0, 0, 1, 1) },
    };
  }
  if (C.q.material) C.q.material.dispose();
  C.q.material = new THREE.ShaderMaterial({
    uniforms: C.u,
    vertexShader:
      'varying vec2 vUv; uniform vec4 uTile; void main(){ vUv=uTile.xy+(position.xy*.5+.5)*uTile.zw; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: CLOUD_FS.replace('NSTEP', String(N)),
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  C.fresh = true;
}
/* the light and the weather are held still while one picture is painted, or its tiles would not match */
function cloudHold(j) {
  const u = CLD.u;
  for (const k of ['uSun', 'uSunCol', 'uCloudL', 'uCloudD', 'uCl', 'uClW']) u[k].value.copy(GU[k].value);
  u.uCldU.value = GU.uCldU.value;
  u.uClW.value.x = CLD.drift.x;
  u.uClW.value.y = CLD.drift.y;
  CLD.at[j].copy(CLD.drift);
}
function cloudPaint(j, i0, n) {
  const C = CLD,
    r = C.rt[j],
    w = r.width / C.nx,
    h = r.height / C.ny,
    o = renderer.getRenderTarget(),
    ac = renderer.autoClear;
  renderer.autoClear = false;
  r.scissorTest = true;
  for (let i = i0; i < i0 + n; i++) {
    const x = i % C.nx,
      y = (i / C.nx) | 0;
    r.viewport.set(x * w, y * h, w, h);
    r.scissor.copy(r.viewport);
    C.u.uTile.value.set(x / C.nx, y / C.ny, 1 / C.nx, 1 / C.ny);
    renderer.setRenderTarget(r);
    renderer.render(C.sc, C.cam);
  }
  renderer.setRenderTarget(o);
  renderer.autoClear = ac;
}
/* everything at once: after a jump in time or place in the day */
function cloudNow() {
  const C = CLD;
  if (!C.rt) return;
  C.cur = 0;
  C.k = 0;
  C.i = 0;
  C.fade = false;
  C.fresh = false;
  cloudHold(0);
  cloudPaint(0, 0, C.n);
  GU.uCldA.value = GU.uCldB.value = C.rt[0].texture;
  GU.uCldK.value = 0;
  GU.uCldO.value.set(0, 0, 0, 0);
}
function cloudFrame() {
  const C = CLD;
  if (!C.rt) return;
  const t = GU.uTime.value,
    dt = C.t < 0 ? 0 : Math.min(0.25, Math.max(0, t - C.t));
  C.t = t;
  const o = C.at[C.cur];
  if (C.fresh || hyp(C.drift.x - o.x, C.drift.y - o.y) > 420) cloudNow();
  const nx = C.cur ^ 1;
  if (C.fade) {
    C.k += dt / 1.1;
    if (C.k >= 1) {
      C.cur = nx;
      C.k = 0;
      C.i = 0;
      C.fade = false;
    }
  } else if (dt > 0) {
    if (C.i === 0) cloudHold(nx);
    cloudPaint(nx, C.i, 1);
    if (++C.i >= C.n) {
      C.fade = true;
      C.k = 0;
    }
  }
  const a = C.at[C.cur],
    b = C.at[C.cur ^ 1],
    H = 1050;
  GU.uCldA.value = C.rt[C.cur].texture;
  GU.uCldB.value = C.rt[C.cur ^ 1].texture;
  GU.uCldK.value = C.fade ? smooth(0, 1, C.k) : 0;
  GU.uCldO.value.set((C.drift.x - a.x) / H, (C.drift.y - a.y) / H, (C.drift.x - b.x) / H, (C.drift.y - b.y) / H);
}
/* is there a cloud between you and the sun? The same cloud as in the picture, worked out on the processor a few times a second */
function sunVeil() {
  const N = GU.uNoise.value && GU.uNoise.value.image,
    V = GU.uVol.value && GU.uVol.value.image;
  if (!N || !V || !V.data || !N.data || N.width < 64) return 1;
  const nd = N.data,
    S = N.width,
    vd = V.data,
    L = GU.uSun.value,
    c = GU.uCl.value,
    ly = Math.max(L.y, 0.06),
    HT = lerp(2500, 8600, c.y);
  let od = 0;
  const n2 = (u, v, ch) => {
    u = (u - Math.floor(u)) * S - 0.5;
    v = (v - Math.floor(v)) * S - 0.5;
    const x = Math.floor(u),
      y = Math.floor(v),
      fx = u - x,
      fy = v - y,
      g = (i, j) => nd[(((y + j + S) % S) * S + ((x + i + S) % S)) * 4 + ch] / 255;
    return lerp(lerp(g(0, 0), g(1, 0), fx), lerp(g(0, 1), g(1, 1), fx), fy);
  };
  const n3 = (x, y, z) => {
    const q = a => Math.floor((a - Math.floor(a)) * 64);
    return vd[((q(z) * 64 + q(y)) * 64 + q(x)) * 2] / 255;
  };
  for (let i = 0; i < 9; i++) {
    const y = 800 + i * 210,
      t = Math.min(y / ly, 26000),
      x = L.x * t + CLD.drift.x,
      z = L.z * t + CLD.drift.y,
      f = n2(x / 52000 + 0.13, z / 52000 + 0.13, 0) * 0.56 + n2(z / 15000 + 0.41, x / 15000 + 0.41, 1) * 0.44,
      cv = smooth(0.74 - c.x * 0.62, 0.94 - c.x * 0.5, f);
    if (cv <= 0) continue;
    const h = (y - 760) / (HT - 760),
      top = lerp(0.2 + 0.1 * c.x, 1, c.y * smooth(0.35, 1, cv) + smooth(0.75, 1, c.x) * 0.35);
    if (h >= top) continue;
    const q = h / top,
      pr = smooth(0, 0.1, q) * (1 - q * q * 0.8),
      k = cv * (0.8 + 0.16 * smooth(0.85, 1, c.x));
    od += clamp(((n3(x / 1900, y / 1700, z / 1900) * pr - (1 - k)) / (k + 0.02)) * 1.6, 0, 1) * 210;
  }
  return Math.exp(-od * 0.009);
}
/* what the weather asks of the clouds. sky 0 clear .. 1 closed, rain 0 .. 1 */
const cloudWant = (sky, rain, o) => {
  const s = sat(Math.max(sky, rain > 0.02 ? 0.78 + 0.3 * rain : 0)),
    brew = smooth(0.35, 0.75, s) * (1 - smooth(0.86, 1, s));
  o.x = 0.375 + 0.235 * smooth(0, 0.7, s) + 0.39 * smooth(0.7, 0.95, s);
  o.y = 0.1 + 0.8 * brew + 0.55 * smooth(0.6, 1, rain) + 0.15 * s;
  o.z = 0.25 + 0.45 * s + 0.3 * rain;
  o.w = 0.55 * (1 - smooth(0.3, 0.8, s));
  return o;
};
const _cwt = new THREE.Vector4();
function cloudWeather(dt, now) {
  const c = GU.uCl.value,
    w = GU.uClW.value;
  const sky = (WX.auto ? WX.sky : WX.cover) || 0;
  cloudWant(sky, WX.rain || 0, _cwt);
  const k = now ? 1 : 1 - Math.exp(-0.055 * dt);
  c.lerp(_cwt, k);
  w.z = now ? sat((WX.rain - 0.02) * 1.6) : damp(w.z, Math.max(sat((WX.rain - 0.02) * 1.6), 0.55 * smooth(0.6, 0.85, sky)), 0.1, dt);
}
/* ---------- the dome and the sea use the new sky ---------- */
makeSky = function () {
  GU.uVol.value = NOGL ? null : makeCloudVol();
  const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  blank.needsUpdate = true;
  GU.uCldA.value = GU.uCldB.value = blank;
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, GU),
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
    vertexShader:
      'varying vec3 vWPos; varying vec3 vD; void main(){ vD=position; vWPos=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }',
    fragmentShader: GLSL_SHARED + GLSL_SKY2 + SKY_MAIN,
  });
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(4200, 48, 24), m);
  skyMesh.frustumCulled = false;
  skyMesh.renderOrder = 50;
  return skyMesh;
};
/* ---------- the sea: wind ripples in gusty patches, silt, whitecaps when it blows, the sun's road. The swell itself is real geometry and belongs to 14e_boats.js,
   which finds four lines in this text (uSea + main, vec3 N, float crest, float foam) and bends them: keep those exactly as they are ---------- */
Object.assign(GU, { uSeaK: { value: 0.25 } /* 0 oil-smooth .. 1 monsoon gale */ });
const SEA_FS = /* glsl */ `uniform float uSeaK; uniform vec3 uSea; void main(){ vec3 V=cameraPosition-vWPos; float dist=length(V); V/=dist; vec2 p=vWPos.xz; float t=uTime,far=smoothstep(40.,1400.,dist),near=1.-smoothstep(25.,240.,dist);
 vec4 pat=texture2D(uNoise,p/670.+t*.0006); float puff=smoothstep(.30,.72,pat.g*.65+texture2D(uNoise,p/190.-t*.0021).r*.35); /* cat's paws: gusts roughen the water in patches */
 vec3 a=texture2D(uWaterN,p/23.+t*vec2(.016,-.012)).xyz,b=texture2D(uWaterN,p/8.7+t*vec2(.030,-.019)).xyz,c=texture2D(uWaterN,p.yx/71.+t*vec2(-.004,.007)).xyz,e=texture2D(uWaterN,p/190.+t*.0022).xyz; vec2 g2=near>.01?texture2D(uWaterN,p/2.9+t*vec2(.05,-.034)).xy-.5:vec2(0.);
 vec2 n=(a.xy-.5)*1.1+(b.xy-.5)*.8*(1.-smoothstep(30.,260.,dist))+(c.xy-.5)*1.2+(e.xy-.5)*.8+g2*.7*near; float k=mix(.34,.13,smoothstep(20.,900.,dist))*(.45+.62*puff+.55*uSeaK); vec3 N=normalize(vec3(n.x*k,1.,n.y*k));
 float nv=max(dot(N,V),0.); float F=.02+.98*pow(clamp(1.-nv,0.,1.),5.); /* far off you see the waves' faces, not their tops: the glancing mirror never gets whole */ F=min(F,mix(.86,.52+.10*(1.-uSeaK),far));
 vec3 R=reflect(-V,N); R.y=abs(R.y)+.015+.10*far; R=normalize(R); vec3 sk=skyBase(R); vec4 ck=cloudAt(R); sk=sk*(1.-ck.a)+ck.rgb; vec3 rf=mix(sk,mirror(mirrorUV(vWPos,N,.13),.10+.18*(1.-smoothstep(60.,1500.,dist))),uReflOn*mix(.86,.60,far));
 /* the sun's road: close by it breaks into sparks, far off it is one sheet */ vec3 H=normalize(V+uSun); float nh=max(dot(N,H),0.),fh=max(H.y,0.),a2=.010+.030*uSeaK+.010*puff; float gl=pow(nh,700.)*16.+pow(nh,90.)*.55; float sheet=exp(-(1.-fh*fh)/(fh*fh*a2+1e-5)*.55)*.55; gl=mix(gl,gl*.35+sheet,far); vec3 sun=uSunCol*gl*smoothstep(0.,.03,uSun.y)*clamp(uDisc.r*.14+uMoonK*.5,0.,1.6);
 float crest=smoothstep(.62,.95,a.z*.6+c.z*.5); float day=clamp(dot(uMid,vec3(.33)),0.,1.); vec3 silt=vec3(.105,.098,.066)*day; vec3 body=mix(uSea*(.75+.8*crest),silt*(.55+.5*crest),.30+.35*uSeaK*pat.b); body+=uSunCol*vec3(.010,.028,.020)*crest*max(0.,1.-dot(V.xz,normalize(uSun.xz)))*smoothstep(.02,.3,uSun.y);
 vec3 col=mix(body,rf,F)+sun;
 /* foam: old lace on the ripples, whitecaps running with the wind when it blows */ float lace=texture2D(uNoise,p/3.1+t*.006).a*.5+texture2D(uNoise,p/9.7-t*.004).g*.5; float foam=smoothstep(.80,.97,a.z*.55+b.z*.5)*(1.-smoothstep(40.,260.,dist)); foam*=.34*smoothstep(.40,.66,lace); float cap=smoothstep(1.02-.42*uSeaK,1.25-.36*uSeaK,crest*.62+a.z*.52+puff*.18)*smoothstep(.30,.62,lace+.12); foam=max(foam,cap*mix(.95,.45,far)); vec3 fc=uFogA*.95+uSunCol*.32*clamp(uSun.y*4.,0.,1.)*clamp(uDisc.r,0.,1.); col=mix(col,fc,clamp(foam,0.,.92));
 col+=lampAt(p)*.05*uLampK; gl_FragColor=vec4(applyHaze(col,vWPos),1.); }`;
makeSea = function () {
  const g = new THREE.PlaneGeometry(1, 1, 1, 1);
  g.rotateX(-PI / 2);
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, GU),
    toneMapped: false,
    vertexShader:
      'varying vec3 vWPos; void main(){ vec4 w=modelMatrix*vec4(position,1.); vWPos=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: GLSL_SHARED + GLSL_WET + GLSL_SKY2 + SEA_FS,
  });
  seaMesh = new THREE.Mesh(g, m);
  seaMesh.scale.set(9000, 1, 9000);
  seaMesh.position.y = SEA_Y;
  seaMesh.layers.set(LAYER_NOREF);
  seaMesh.frustumCulled = false;
  seaMesh.renderOrder = 20;
  return seaMesh;
};
