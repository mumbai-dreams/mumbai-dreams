/* ============================================================
   05  ENGINE: renderer, planar mirror pass, bloom, ACES grade, lamp map
   ============================================================ */
const TEX = {};
let renderer,
  scene,
  camera,
  composer,
  bloomPass,
  finalPass,
  renderPass,
  sunLight,
  ambLight,
  pmrem,
  envRT,
  envScene,
  reflectRT,
  mirrorCam,
  aoPass = null;
const Q = { level: 2, scale: 1, reflect: 0.5, shadow: 2048, msaa: 4, names: ['Low', 'Medium', 'High', 'Ultra'], view: 1 };
function initEngine(canvas) {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    preserveDrawingBuffer: !!window.TESTING || CHEAP || MANUAL,
    powerPreference: 'high-performance',
    stencil: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.info.autoReset = false;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(58, 1, 0.12, 5200);
  camera.layers.enable(LAYER_NOREF);
  camera.layers.enable(LAYER_DYN);
  camera.layers.enable(LAYER_FX);
  mirrorCam = new THREE.PerspectiveCamera();
  sunLight = new THREE.DirectionalLight(0xffffff, 3);
  sunLight.castShadow = true;
  const s = sunLight.shadow;
  s.mapSize.set(Q.shadow, Q.shadow);
  s.camera.near = 5;
  s.camera.far = 620;
  s.bias = -0.0004;
  s.normalBias = 0.06;
  s.radius = 2.2;
  scene.add(sunLight, sunLight.target);
  ambLight = new THREE.HemisphereLight(0x8fa6d8, 0x4a3a2c, 0.12);
  scene.add(ambLight);
  pmrem = new THREE.PMREMGenerator(renderer);
}
/* ---- composer ---- */
const FINAL = {
  vs: 'precision highp float; uniform mat4 modelViewMatrix,projectionMatrix; attribute vec3 position; attribute vec2 uv; varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fs: `precision highp float; uniform sampler2D tDiffuse,tHalo; uniform float uT,uRainL,uHurt,uFade,uSpeed,uHalo,uTone,uSoft; uniform vec2 uPx;
#include <tonemapping_pars_fragment>
#include <colorspace_pars_fragment>
varying vec2 vUv; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
/* toe, straight line, shoulder. Bright colours go pale on the way up, as they do on film */
float dl(float x){ const float m=.20,a=1.02,l0=.30; float S0=m+l0,S1=m+a*l0,C=a/(1.-S1); float t=m*pow(max(x,0.)/m,1.17),L=m+a*(x-m),S=1.-(1.-S1)*exp(-C*(x-S0)); float w0=1.-smoothstep(0.,m,x),w2=step(S0,x); return t*w0+L*(1.-w0-w2)+S*w2; }
vec3 daylight(vec3 x){ float p=max(x.r,max(x.g,x.b)); x=mix(x,vec3(dot(x,vec3(.2126,.7152,.0722))),.55*smoothstep(.7,3.2,p)); return vec3(dl(x.r),dl(x.g),dl(x.b)); }
/* beads of rain on the lens */
vec2 drops(vec2 uv){ vec2 o=vec2(0.); float asp=uPx.y/uPx.x; for(int i=0;i<2;i++){ vec2 g=vec2(uv.x/asp,uv.y)*(7.+float(i)*6.); float col=floor(g.x); g.y+=uT*(.10+.12*h(vec2(col,float(i))))*step(.6,h(vec2(col,9.))); vec2 id=floor(g),f=fract(g)-.5; float r=h(id+float(i)*17.); vec2 c=(vec2(h(id+3.),h(id+5.))-.5)*.6; float life=fract(uT*.11+r*9.); float sz=.10*step(.72,r)*smoothstep(0.,.1,life)*(1.-smoothstep(.5,1.,life)); vec2 d=f-c; float m=sz>.002?1.-smoothstep(sz*.3,sz,length(d)):0.; o-=d*m*.55; } return o; }
void main(){ vec2 uv=vUv; vec2 c=uv-.5; if(uRainL>.01) uv+=drops(uv)*uRainL*.35; 
 vec3 col; float ca=.0011*dot(c,c)*4.*(1.+uSpeed*2.); col.r=texture2D(tDiffuse,uv+c*ca).r; col.g=texture2D(tDiffuse,uv).g; col.b=texture2D(tDiffuse,uv-c*ca).b; col=vec3(col.r>=0.?col.r:0.,col.g>=0.?col.g:0.,col.b>=0.?col.b:0.);
 if(uSpeed>.02){ vec3 s=col; float w=1.; for(int i=1;i<5;i++){ float k=float(i)*.010*uSpeed*smoothstep(.12,.55,length(c)); s+=texture2D(tDiffuse,uv-c*k).rgb; w+=1.; } col=s/w; }
 col+=texture2D(tHalo,uv).rgb*uHalo; float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,1.10);
 col=mix(col,mix(col*vec3(.90,.99,1.13),col*vec3(1.06,1.,.93),smoothstep(.02,.75,l)),uTone);             /* teal shadows, amber lights: a dusk and night taste, almost none of it at noon */
 /* two films: a deep one for dusk and night, a gentle one for daylight that keeps something in the shade */ vec3 dn=ACESFilmicToneMapping(col); if(uSoft>.01){ vec3 x=col*toneMappingExposure*1.04; dn=mix(dn,daylight(x),uSoft); } col=dn; col*=1.-.55*smoothstep(.35,.98,length(c*vec2(1.05,1.)))*.75;
 col=mix(col,vec3(.45,.02,.02)*(.3+l),uHurt*smoothstep(.15,.75,length(c)));
 col+=(h(uv*uPx+fract(uT)*61.)-.5)*.006; col*=1.-uFade; gl_FragColor=sRGBTransferOETF(vec4(max(col,0.),1.)); }`,
};
function buildComposer(w, h) {
  if (composer) {
    composer.renderTarget1.dispose();
    composer.renderTarget2.dispose();
    bloomPass && bloomPass.dispose();
  }
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: w * h > 3.6e6 ? Math.min(4, Q.msaa) : Q.msaa });
  if (Q.ao) rt.depthTexture = new THREE.DepthTexture(w, h);
  composer = new THREE.EffectComposer(renderer, rt);
  composer.setPixelRatio(1);
  composer.setSize(w, h);
  /* only the buffer the city is drawn into (the second one, see renderFrame) needs smooth edges and depth. The other just hands the finished picture on: on a large screen that saves more than a gigabyte */ {
    const a = composer.renderTarget1;
    a.dispose();
    a.samples = 0;
    a.depthBuffer = false;
    if (a.depthTexture) {
      a.depthTexture.dispose();
      a.depthTexture = null;
    }
  }
  renderPass = new THREE.RenderPass(scene, camera);
  composer.addPass(renderPass);
  if (aoPass) aoPass.dispose();
  aoPass = Q.ao ? new AOPass(w, h, Q.level > 2 ? 6 : 4, Q.level > 2 ? 6 : 4) : null;
  if (aoPass) composer.addPass(aoPass);
  bloomPass = new HaloPass(w, h);
  composer.addPass(bloomPass);
  const m = new THREE.RawShaderMaterial({
    uniforms: {
      tDiffuse: { value: null },
      toneMappingExposure: { value: 1 },
      uT: GU.uTime,
      uRainL: { value: 0 },
      uHurt: { value: 0 },
      uFade: { value: finalPass ? finalPass.uniforms.uFade.value : 0 },
      uSpeed: { value: 0 },
      tHalo: { value: bloomPass.out },
      uHalo: HALO.k,
      uTone: HALO.tone,
      uSoft: HALO.soft,
      uPx: { value: new THREE.Vector2(w, h) },
    },
    vertexShader: FINAL.vs,
    fragmentShader: FINAL.fs,
    depthTest: false,
    depthWrite: false,
  });
  finalPass = new THREE.ShaderPass(m, 'tDiffuse');
  composer.addPass(finalPass);
  if (reflectRT) reflectRT.dispose();
  if (Q.reflect > 0) {
    reflectRT = new THREE.WebGLRenderTarget(Math.max(64, (w * Q.reflect) | 0), Math.max(64, (h * Q.reflect) | 0), {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
    });
    GU.uReflect.value = reflectRT.texture;
  } else {
    reflectRT = null;
    GU.uReflect.value = TEX.black;
  }
  GU.uReflOn.value = Q.reflect > 0 ? 1 : 0;
}
/* ---- light that spills in the eye and in damp air: the picture halved again and again, then blurred back up. One tap of each corner counts less the brighter it is, so a lone glint cannot flicker ---- */
const HALO = { k: { value: 0.05 }, tone: { value: 1 }, soft: { value: 0 }, wide: { value: 0.62 } };
class HaloPass {
  constructor(w, h) {
    this.enabled = true;
    this.needsSwap = false;
    this.renderToScreen = false;
    this.clear = false;
    const rt = (a, b) =>
      new THREE.WebGLRenderTarget(a, b, {
        type: THREE.HalfFloatType,
        depthBuffer: false,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
    this.d = [];
    this.u = [];
    let a = w,
      b = h;
    for (let i = 0; i < 7 && Math.min(a, b) > 10; i++) {
      a = Math.max(2, a >> 1);
      b = Math.max(2, b >> 1);
      this.d.push(rt(a, b));
      this.u.push(rt(a, b));
    }
    this.u.pop();
    this.out = this.u[0].texture;
    this.sc = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.q.frustumCulled = false;
    this.sc.add(this.q);
    const mk = (u, fs) =>
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
        fragmentShader: 'varying vec2 vU; uniform sampler2D tA,tB; uniform vec2 uP; uniform float uF,uW,uE;\n' + fs,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });
    this.mD = mk(
      { tA: { value: null }, uP: { value: new THREE.Vector2() }, uF: { value: 0 }, uE: { value: 1 } },
      `vec3 g(vec2 o){ vec3 c=texture2D(tA,vU+o*uP).rgb; return vec3(c.r>=0.?min(c.r,uF>.5?40.:1e4):0.,c.g>=0.?min(c.g,uF>.5?40.:1e4):0.,c.b>=0.?min(c.b,uF>.5?40.:1e4):0.); } float kw(vec3 c){ return uF>.5?1./(1.+dot(c,vec3(.25,.5,.25))*.5):1.; }
void main(){ vec3 a=g(vec2(-2.,2.)),b=g(vec2(0.,2.)),c=g(vec2(2.,2.)),d=g(vec2(-2.,0.)),e=g(vec2(0.)),f=g(vec2(2.,0.)),h=g(vec2(-2.,-2.)),i=g(vec2(0.,-2.)),j=g(vec2(2.,-2.)),k=g(vec2(-1.,1.)),l=g(vec2(1.,1.)),m=g(vec2(-1.,-1.)),n=g(vec2(1.,-1.)); vec3 q0=(k+l+m+n)*.25,q1=(a+b+d+e)*.25,q2=(b+c+e+f)*.25,q3=(d+e+h+i)*.25,q4=(e+f+i+j)*.25; float w0=.5*kw(q0),w1=.125*kw(q1),w2=.125*kw(q2),w3=.125*kw(q3),w4=.125*kw(q4); vec3 q=(q0*w0+q1*w1+q2*w2+q3*w3+q4*w4)/(w0+w1+w2+w3+w4); /* walls and faces leave only a faint veil; lamps, lit signs and the sun throw a halo */ if(uF>.5) q*=mix(.10,1.,smoothstep(.75,2.6,max(q.r,max(q.g,q.b))*uE)); gl_FragColor=vec4(q,1.); }`,
    );
    this.mU = mk(
      { tA: { value: null }, tB: { value: null }, uP: { value: new THREE.Vector2() }, uW: HALO.wide },
      `vec3 g(vec2 o){ return texture2D(tB,vU+o*uP).rgb; } void main(){ vec3 s=g(vec2(0.))*4.+(g(vec2(1.,0.))+g(vec2(-1.,0.))+g(vec2(0.,1.))+g(vec2(0.,-1.)))*2.+g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)); gl_FragColor=vec4(mix(texture2D(tA,vU).rgb,s/16.,uW),1.); }`,
    );
  }
  draw(r, m, t) {
    this.q.material = m;
    r.setRenderTarget(t);
    r.render(this.sc, this.cam);
  }
  render(r, wb, rb) {
    const ac = r.autoClear,
      su = r.shadowMap.needsUpdate,
      D = this.d,
      U = this.u,
      a = this.mD.uniforms,
      b = this.mU.uniforms;
    r.autoClear = false;
    r.shadowMap.needsUpdate = false;
    for (let i = 0; i < D.length; i++) {
      const s = i ? D[i - 1] : rb;
      a.tA.value = s.texture;
      a.uP.value.set(1 / s.width, 1 / s.height);
      a.uF.value = i ? 0 : 1;
      a.uE.value = finalPass ? finalPass.uniforms.toneMappingExposure.value : 1;
      this.draw(r, this.mD, D[i]);
    }
    for (let i = U.length - 1; i >= 0; i--) {
      const s = i === U.length - 1 ? D[i + 1] : U[i + 1];
      b.tA.value = D[i].texture;
      b.tB.value = s.texture;
      b.uP.value.set(1 / s.width, 1 / s.height);
      this.draw(r, this.mU, U[i]);
    }
    r.autoClear = ac;
    r.shadowMap.needsUpdate = su;
  }
  setSize() {}
  dispose() {
    for (const t of this.d) t.dispose();
    for (const t of this.u) t.dispose();
    this.mD.dispose();
    this.mU.dispose();
    this.q.geometry.dispose();
  }
}
let vpW = 0,
  vpH = 0;
function resize(force) {
  const w = innerWidth,
    h = innerHeight,
    pr = CHEAP ? 0.5 : Math.min(devicePixelRatio || 1, [1, 1.25, 1.5, 2][Q.level]) * Q.scale,
    W = Math.max(320, Math.round(w * pr)),
    H = Math.max(200, Math.round(h * pr));
  if (!force && W === vpW && H === vpH) return;
  vpW = W;
  vpH = H;
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  buildComposer(W, H);
}
/* ---- planar mirror about y = 0 (every road, puddle and the bay read from it) ---- */
const _pl = new THREE.Plane(),
  _n = new V3(0, 1, 0),
  _cw = new V3(),
  _rm = new M4(),
  _la = new V3(),
  _cp = new THREE.Vector4(),
  _vw = new V3(),
  _tg = new V3(),
  _q4 = new THREE.Vector4();
function renderMirror() {
  if (!reflectRT) return;
  _cw.setFromMatrixPosition(camera.matrixWorld);
  if (_cw.y < 0.02) return;
  _rm.extractRotation(camera.matrixWorld);
  _la.set(0, 0, -1).applyMatrix4(_rm).add(_cw);
  _vw.set(_cw.x, -_cw.y, _cw.z);
  _tg.set(_la.x, -_la.y, _la.z);
  const v = mirrorCam;
  v.position.copy(_vw);
  v.up.set(0, 1, 0).applyMatrix4(_rm);
  v.up.y *= 1;
  v.up.reflect(_n);
  v.lookAt(_tg);
  v.near = camera.near;
  v.far = camera.far;
  v.layers.set(0);
  v.layers.enable(LAYER_DYN);
  v.updateMatrixWorld();
  v.projectionMatrix.copy(camera.projectionMatrix);
  GU.uReflM.value
    .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    .multiply(v.projectionMatrix)
    .multiply(v.matrixWorldInverse);
  _pl.setFromNormalAndCoplanarPoint(_n, _la.set(0, -0.02, 0)).applyMatrix4(v.matrixWorldInverse);
  _cp.set(_pl.normal.x, _pl.normal.y, _pl.normal.z, _pl.constant);
  const P = v.projectionMatrix.elements;
  _q4.set((Math.sign(_cp.x) + P[8]) / P[0], (Math.sign(_cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]);
  _cp.multiplyScalar(2 / _cp.dot(_q4));
  P[2] = _cp.x;
  P[6] = _cp.y;
  P[10] = _cp.z + 1;
  P[14] = _cp.w;
  v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
  const on = GU.uReflOn.value;
  GU.uReflOn.value = 0;
  const tx = GU.uReflect.value;
  GU.uReflect.value = TEX.black;
  cullCity(camera.position.x, camera.position.z, 0.55);
  renderer.setRenderTarget(reflectRT);
  renderer.clear();
  renderer.render(scene, v);
  renderer.setRenderTarget(null);
  cullCity(camera.position.x, camera.position.z, 1);
  GU.uReflect.value = tx;
  GU.uReflOn.value = on;
}
/* ---- bake street lamps + shop light into a top-down light map ---- */
function bakeLampMap() {
  const S = LM.S,
    A = new Float32Array(S * S),
    B = new Float32Array(S * S),
    Fl = new Float32Array(S * S),
    sx = S / LM.w,
    sz = S / LM.h;
  const add = (F, x, z, I, r, soft) => {
    const cx = (x - LM.x0) * sx,
      cz = (z - LM.z0) * sz,
      rx = r * sx,
      rz = r * sz;
    for (let j = Math.max(0, Math.ceil(cz - rz)); j <= Math.min(S - 1, cz + rz); j++)
      for (let i = Math.max(0, Math.ceil(cx - rx)); i <= Math.min(S - 1, cx + rx); i++) {
        const dx = (i + 0.5 - cx) / sx,
          dz = (j + 0.5 - cz) / sz,
          d2 = dx * dx + dz * dz,
          w = 1 - d2 / (r * r);
        if (w > 0) F[j * S + i] += (I * w * w) / (1 + d2 / soft);
      }
  };
  const L = MAP.lamps;
  for (let i = 0; i < L.n; i++) {
    const t = L.t[i],
      ox = Math.sin(L.yaw[i]) * 1.8,
      oz = Math.cos(L.yaw[i]) * 1.8;
    add(A, L.x[i] + ox, L.z[i] + oz, [1.0, 1, 1.25, 0.95, 0.62][t], t === 4 ? 17 : 27, t === 4 ? 30 : 62);
  }
  for (let i = 0; i < MAP.nb; i++)
    if (MAP.bg[i] & 32) {
      const f = MAP.bd[i] / 2 + 1.4,
        n = Math.max(1, Math.round(MAP.bw[i] / 6)),
        c = Math.cos(MAP.bYaw[i]),
        q = Math.sin(MAP.bYaw[i]);
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) / n - 0.5) * MAP.bw[i];
        add(B, MAP.bx[i] + q * f + c * u, MAP.bz[i] + c * f - q * u, 0.85, 10, 16);
      }
    }
  const P = MAP.props;
  for (let i = 0; i < P.n; i++) if (P.t[i] === 0 || P.t[i] === 8) add(B, P.x[i], P.z[i], P.t[i] ? 0.4 : 0.85, 9, 9);
  for (const e of window.EXTRA_LIGHTS || []) {
    add(e[4] ? B : A, e[0], e[1], e[2] * 0.8, e[3], e[3] * 2.2);
    add(Fl, e[0], e[1], e[2] * 0.62, e[3] * 1.25, 400);
  }
  const d = new Uint8Array(S * S * 4);
  for (let i = 0; i < S * S; i++) {
    const a = A[i],
      b = B[i];
    d[i * 4] = Math.min(255, Math.sqrt((a * 1.0 + b * 1.0) / 4) * 255);
    d[i * 4 + 1] = Math.min(255, Math.sqrt((a * 0.46 + b * 0.72) / 4) * 255);
    d[i * 4 + 2] = Math.min(255, Math.sqrt((a * 0.115 + b * 0.42) / 4) * 255);
    d[i * 4 + 3] = Math.min(255, Math.sqrt(Fl[i] / 4) * 255);
  }
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
/* ---- time of day ---- */
let todIndex = 0;
const TODCUR = {};
function setTOD(i) {
  todIndex = i;
  const p = TOD[i];
  Object.assign(TODCUR, p);
  const el = (p.sunEl * PI) / 180,
    az = (p.sunAz * PI) / 180;
  GU.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  const s = (u, c) => GU[u].value.copy(c);
  s('uSunCol', p.sun);
  s('uZen', p.zen);
  s('uMid', p.mid);
  s('uHorS', p.horS);
  s('uHorO', p.horO);
  s('uCloudL', p.cl);
  s('uCloudD', p.cd);
  s('uFogA', p.fogA);
  s('uFogB', p.fogB);
  s('uSea', p.sea);
  s('uFillC', p.fill);
  GU.uFogD.value = p.fogD;
  GU.uLampK.value = p.lampK;
  GU.uLit.value = p.lit;
  GU.uGlow.value = p.glow;
  GU.uStars.value = p.stars;
  {
    const b = VR.beam;
    if (b) b.m.material.color.setRGB(0.42 * p.beam, 0.33 * p.beam, 0.2 * p.beam);
  }
  sunLight.color.copy(p.sun);
  sunLight.intensity = p.sunI;
  finalPass && (finalPass.uniforms.toneMappingExposure.value = p.exp);
  renderer.toneMappingExposure = p.exp;
  if (!envScene) {
    envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), skyMesh.material));
  }
  const t = GU.uTime.value,
    d = GU.uFogD.value;
  const rt = pmrem.fromScene(envScene, 0.01, 0.1, 9000);
  if (envRT) envRT.dispose();
  envRT = rt;
  scene.environment = rt.texture;
  scene.environmentIntensity = p.env;
}
/* ---- one frame ---- */
const _sr = new V3(),
  _su = new V3(),
  _sf = new V3();
let renderFrame = function (fx, fz) {
  if (CHEAP) {
    /* headless checks: straight to the canvas, no shadows, mirror or post */ skyMesh.position.set(camera.position.x, 0, camera.position.z);
    camera.updateMatrixWorld();
    renderer.shadowMap.enabled = false;
    renderer.info.reset();
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
    return;
  }
  /* keep the sun's shadow box centred on the action, snapped to texels so edges do not crawl */
  const R = 95,
    sc = sunLight.shadow.camera;
  if (sc.right !== R) {
    sc.left = -R;
    sc.right = R;
    sc.top = R * 0.62;
    sc.bottom = -R * 0.62;
    sc.updateProjectionMatrix();
  }
  _sf.copy(GU.uSun.value);
  _sr.set(_sf.z, 0, -_sf.x).normalize();
  _su.crossVectors(_sf, _sr);
  const tx = (2 * R) / Q.shadow,
    a = Math.round((fx * _sr.x + fz * _sr.z) / tx) * tx,
    b = Math.round((fx * _su.x + fz * _su.z) / tx) * tx,
    c = fx * _sf.x + fz * _sf.z;
  sunLight.target.position.set(_sr.x * a + _su.x * b + _sf.x * c, _su.y * b + _sf.y * c, _sr.z * a + _su.z * b + _sf.z * c);
  sunLight.position.copy(sunLight.target.position).addScaledVector(_sf, 300);
  skyMesh.position.set(camera.position.x, 0, camera.position.z);
  seaMesh.position.x = Math.round(camera.position.x / 100) * 100;
  seaMesh.position.z = Math.round(camera.position.z / 100) * 100;
  camera.updateMatrixWorld();
  renderer.info.reset();
  cloudFrame();
  roofFrame();
  renderer.shadowMap.needsUpdate = Q.shadow > 0;
  headStep();
  renderMirror();
  probeStep(PL.x, PL.y + (PL.on ? 1.1 : 1.35), PL.z);
  composer.readBuffer = composer.renderTarget2;
  composer.writeBuffer = composer.renderTarget1;
  composer.render();
};
