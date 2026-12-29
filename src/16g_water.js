/* ============================================================
   16g  WATER ON EVERYTHING: rain with depth, splashes where it lands, threads running off roofs and awnings, streams in the
        gutters, first drops, puddles that fill and drain. A map of the roofs overhead keeps all of it out from under cover
   ============================================================ */
/* ---------- what is overhead: heights of everything near the camera, drawn from above into a small picture, only when you have moved ---------- */
const LIDS = { rt: null, S: 512, R: 36, x: 1e9, z: 1e9, t: 0, cam: null, mat: null, h: -9, wait: false, n: 0 };
function roofSetup() {
  if (NOGL || CHEAP || LIDS.rt) return;
  if (!Q.level) LIDS.S = 256;
  const mk = d =>
    new THREE.WebGLRenderTarget(LIDS.S, LIDS.S, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      generateMipmaps: false,
      depthBuffer: d,
    });
  LIDS.rt = mk(false);
  LIDS.raw = mk(true);
  const c = (LIDS.cam = new THREE.OrthographicCamera(-LIDS.R, LIDS.R, LIDS.R, -LIDS.R, 1, 170));
  c.up.set(0, 0, -1);
  c.layers.set(0);
  c.layers.enable(LAYER_NOREF);
  /* the sea is drawn by a shader of its own and would leave a hole at height nought: a plain floor that only this camera sees (layer 5) */ c.layers.enable(
    5,
  );
  const q = new THREE.PlaneGeometry(90, 90);
  q.rotateX(-PI / 2);
  LIDS.floor = new THREE.Mesh(q, MAT.kit);
  LIDS.floor.layers.set(5);
  LIDS.floor.position.y = SEA_Y;
  LIDS.floor.frustumCulled = false;
  scene.add(LIDS.floor);
  LIDS.mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    toneMapped: false,
    vertexShader:
      'varying float vY; void main(){ vec4 w=vec4(position,1.);\n#ifdef USE_INSTANCING\n w=instanceMatrix*w;\n#endif\n w=modelMatrix*w; vY=w.y; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'varying float vY; void main(){ gl_FragColor=vec4(vY,0.,0.,1.); }',
  });
  /* cables, poles and washing lines keep nobody dry: whatever has lower ground a hand and a half away on both sides is taken out, or every wire would draw a dry line on the wet road */
  LIDS.fix = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: { t: { value: LIDS.raw.texture }, px: { value: (Q.level ? 2 : 1) / LIDS.S } },
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader:
        'varying vec2 vU; uniform highp sampler2D t; uniform float px; float H(float x,float y){ return texture2D(t,vU+vec2(x,y)*px).r; } void main(){ float h=H(0.,0.),m=min(min(max(H(1.,0.),H(-1.,0.)),max(H(0.,1.),H(0.,-1.))),min(max(H(.8,.8),H(-.8,-.8)),max(H(.8,-.8),H(-.8,.8)))); gl_FragColor=vec4(h-m>1.1?m:h,0.,0.,1.); }',
    }),
  );
  LIDS.fix.frustumCulled = false;
  LIDS.fs = new THREE.Scene();
  LIDS.fs.add(LIDS.fix);
}
function roofFrame() {
  if (!LIDS.rt) return;
  const x = camera.position.x,
    z = camera.position.z,
    st = 2.25,
    far = Math.max(Math.abs(x - LIDS.x), Math.abs(z - LIDS.z));
  /* what streams in later (awnings, stalls) is picked up by looking again now and then */ if (far < 9 && GU.uTime.value < LIDS.t) return;
  LIDS.t = GU.uTime.value + (WX.rain > 0.01 || WX.drip > 0.01 ? 5 : 20);
  LIDS.x = Math.round(x / st) * st;
  LIDS.z = Math.round(z / st) * st;
  const c = LIDS.cam;
  LIDS.floor.position.set(LIDS.x, SEA_Y, LIDS.z);
  LIDS.floor.updateMatrixWorld();
  c.position.set(LIDS.x, 150, LIDS.z);
  c.lookAt(LIDS.x, 0, LIDS.z);
  c.updateMatrixWorld();
  const off = [];
  /* lights, glows, glass, leaves, the sea and boards placed by a shader of their own do not keep anybody dry */ scene.traverse(o => {
    if (
      o.visible &&
      (o.isMesh || o.isPoints || o.isLine) &&
      (!o.material.isMeshStandardMaterial ||
        o.material.transparent ||
        o.material === MAT.leaf ||
        o.userData.noRoof ||
        (o.geometry.isInstancedBufferGeometry && !o.isInstancedMesh))
    ) {
      off.push(o);
      o.visible = false;
    }
  });
  const r = renderer,
    bg = scene.background,
    cc = r.getClearColor(_rc),
    ca = r.getClearAlpha(),
    ac = r.autoClear,
    sh = r.shadowMap.needsUpdate;
  r.shadowMap.needsUpdate = false;
  r.autoClear = true;
  scene.background = null;
  r.setClearColor(0x000000, 1);
  scene.overrideMaterial = LIDS.mat;
  r.setRenderTarget(LIDS.raw);
  r.clear();
  r.render(scene, c);
  scene.overrideMaterial = null;
  r.setRenderTarget(LIDS.rt);
  r.render(LIDS.fs, c);
  r.setRenderTarget(null);
  scene.background = bg;
  r.setClearColor(cc, ca);
  r.autoClear = ac;
  r.shadowMap.needsUpdate = sh;
  for (const o of off) o.visible = true;
  GU.uRoof.value = LIDS.rt.texture;
  GU.uRoofB.value.set(LIDS.x, LIDS.z, LIDS.R, 1);
  LIDS.n++;
}
const _rc = new C3();
/* the height above the camera is read back without holding up the card: is he under a roof? */
function roofAsk() {
  if (!LIDS.rt || LIDS.wait || !LIDS.n || !renderer.readRenderTargetPixelsAsync) return;
  const u = (camera.position.x - LIDS.x) / LIDS.R,
    v = (camera.position.z - LIDS.z) / LIDS.R;
  if (Math.max(Math.abs(u), Math.abs(v)) > 0.98) return;
  LIDS.wait = true;
  const b = LIDS.b || (LIDS.b = new Uint16Array(4));
  renderer
    .readRenderTargetPixelsAsync(
      LIDS.rt,
      clamp(((u * 0.5 + 0.5) * LIDS.S) | 0, 0, LIDS.S - 1),
      clamp(((-v * 0.5 + 0.5) * LIDS.S) | 0, 0, LIDS.S - 1),
      1,
      1,
      b,
    )
    .then(() => {
      LIDS.h = THREE.DataUtils.fromHalfFloat(b[0]);
      LIDS.wait = false;
    })
    .catch(() => {
      LIDS.wait = false;
    });
  /* Three leaves its read-back buffer bound while it waits, and any ordinary read of a picture would fail until then */ const gl =
    renderer.getContext();
  if (gl.PIXEL_PACK_BUFFER) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
}
/* ---------- moving lids: car roofs and umbrellas near you. They are not in the roof map (it is seconds old), so the splashes get a short list of them ----------
   [share of the half width, share of the half length, how far the middle of the roof sits behind the middle of the car] */
const LIDK = {
    bus: [0.94, 0.96, 0],
    ambulance: [0.9, 0.72, -0.1],
    tempo: [0.88, 0.3, 0.55],
    auto: [0.86, 0.52, -0.1],
    car: [0.72, 0.34, -0.06],
  },
  LIDN = 12,
  LIDU = {
    uLidN: { value: 0 },
    uLidA: { value: Array.from({ length: LIDN }, () => new THREE.Vector4()) },
    uLidB: { value: Array.from({ length: LIDN }, () => new THREE.Vector4()) },
  };
function lidsNear(dt) {
  const W = WATER,
    U = LIDU,
    L = W.lids || (W.lids = []),
    cx = camera.position.x,
    cz = camera.position.z;
  W.lidT = (W.lidT || 0) - dt;
  if (W.lidT <= 0) {
    W.lidT = 0.25;
    L.length = 0;
    const near = (o, d) => {
      const x = o.x - cx,
        z = o.z - cz;
      return x * x + z * z < d * d;
    };
    for (const v of VEHS)
      if (L.length < 6 && v.S && !v.S.two && !v.S.craft && v.type !== 'truck' && v.type !== 'handcart' && near(v, 14)) L.push(v);
    const P = q => {
      if (q && q.o && q.o.umb && !q.noUmb && !q.gone && L.length < LIDN && near(q, 10)) L.push(q);
    };
    P(PL.person && !PL.on ? PL.person : null);
    for (const q of PEDS) P(q);
  }
  let n = 0;
  for (const o of L) {
    const c = Math.cos(o.yaw),
      s = Math.sin(o.yaw),
      a = U.uLidA.value[n],
      b = U.uLidB.value[n];
    if (o.S) {
      const k = LIDK[o.type] || LIDK.car,
        f = o.S.hl * k[2];
      a.set(o.x + s * f, o.y + o.S.h * 0.985, o.z + c * f, 0);
      b.set(c, s, o.S.hw * k[0], o.S.hl * k[1]);
    } else {
      /* held in the left hand, crown a good two metres up */ a.set(o.x + c * 0.17 + s * 0.22, o.y + 2.21, o.z - s * 0.17 + c * 0.22, 1);
      b.set(1, 0, 0.57, 0.57);
    }
    n++;
  }
  U.uLidN.value = n;
}
/* ---------- how wet things are. Called once a frame by the weather ---------- */
const WATER = { fall: new V3(), cam: new V3(), cv: new V3(), rain: null, splash: null, drip: null, gut: null, askT: 0, gx: 1e9, gz: 1e9 };
function waterStep(dt) {
  const r = WX.rain,
    W = WATER,
    wet = GU.uWet.value,
    sun = TODCUR.sunI > 2.8 && DAY.over < 0.5;
  /* first drops mark dry ground one coin at a time, then the film closes */ WX.spot =
    r > 0.02 && wet < 0.9 ? Math.min(1, WX.spot + dt * (0.02 + r * 0.75)) : Math.max(0, WX.spot - dt * (r > 0.02 ? 0.4 : 0.035));
  GU.uSpot.value = WX.spot;
  /* puddles: heavy rain fills them in half a minute, drains and the sun need far longer. An evening street keeps its mirrors */ const fl =
    sun ? 0.12 : 0.5;
  WX.pool = clamp(
    WX.pool + dt * (r * r * 0.034 + r * 0.005 - (WX.pool > fl ? (sun ? 0.0075 : 0.0032) * (1 - r) : r > 0.02 ? 0 : -0.002)),
    0,
    1,
  );
  GU.uPool.value = WX.pool;
  /* roofs and awnings go on dripping for minutes */ WX.drip =
    r > WX.drip ? damp(WX.drip, r, 0.1, dt) : damp(WX.drip, r, r > 0.02 ? 0.08 : 0.022, dt);
  if (WX.drip < 0.01 && r < 0.01) WX.drip = 0;
  /* sun on a soaked street after a shower: it steams */ WX.steam = damp(
    WX.steam,
    sun && wet > 0.42 && r < 0.05 && CLD.veil > 0.5 ? sat((wet - 0.4) * 2.4) : 0,
    0.12,
    dt,
  );
  /* one low mist for three things: spray over the road in a downpour (a hand high), steam in the sun after it (a metre), fog off the sea before sunrise (house high) */ const h =
      DAY.h,
    dawn = smooth(3.6, 5.4, h) * (1 - smooth(6.6, 8.2, h)) * (1 - sat(WIND.s * 1.6 - 0.2)) * (1 - DAY.over * 0.5),
    ms = r * r * 0.075,
    st = WX.steam * 0.03,
    dw = dawn * 0.0042,
    M = GU.uMist.value,
    sm = ms + st + dw;
  M.x = sm;
  if (sm > 1e-5) M.y = Math.exp((ms * Math.log(3.2) + st * Math.log(1.0) + dw * Math.log(0.1)) / sm);
  M.z -= WIND.x * 0.0022 * dt;
  M.w -= WIND.z * 0.0022 * dt;
  W.askT -= dt;
  if (W.askT < 0) {
    W.askT = r > 0.01 || WX.drip > 0.01 ? 0.22 : 0.6;
    roofAsk();
  }
  const y = camera.position.y;
  WX.open = damp(WX.open, LIDS.h > y + 0.5 && LIDS.h < 140 && !PL.on ? 0 : 1, 5, dt);
  if (!W.rain) return;
  if (dt > 0) {
    W.cv.set((camera.position.x - W.cam.x) / dt, (camera.position.y - W.cam.y) / dt, (camera.position.z - W.cam.z) / dt);
    if (W.cv.length() > 60) W.cv.set(0, 0, 0);
    GU.uCamV.value.lerp(W.cv, 1 - Math.exp(-8 * dt));
  }
  W.cam.copy(camera.position);
  const vy = -(7.5 + 4.5 * Math.sqrt(r));
  GU.uFall.value.x += WIND.x * 0.62 * dt;
  GU.uFall.value.y += vy * dt;
  GU.uFall.value.z += WIND.z * 0.62 * dt;
  GU.uFallV.value.set(WIND.x * 0.62, vy, WIND.z * 0.62);
  GU.uPix.value = (2 * Math.tan((camera.fov * PI) / 360)) / Math.max(200, vpH || innerHeight);
  if (r === 0 && Math.abs(GU.uFall.value.y) > 4000) GU.uFall.value.set(0, 0, 0);
  /* your own roof keeps the rain off you */ const v = PL.on,
    A = GU.uCarA.value,
    B = GU.uCarB.value;
  if (v && !v.S.two && !v.S.craft) {
    A.set(v.x, v.z, Math.cos(v.yaw), Math.sin(v.yaw));
    B.set(v.S.hw - 0.04, v.S.hl - 0.1, v.y + v.S.h * 0.97, 1);
  } else B.w = 0;
  W.rain.visible = r > 0.004;
  W.rain.geometry.instanceCount = Math.ceil(W.n * Math.pow(r, 0.72));
  W.splash.visible = r > 0.01;
  W.splash.geometry.instanceCount = Math.ceil(W.ns * Math.pow(r, 0.85));
  if (r > 0.01 || WX.drip > 0.05) lidsNear(dt);
  W.drip.visible = WX.drip > 0.012;
  W.drip.material.uniforms.uDrip.value = WX.drip;
  W.gutK = damp(W.gutK || 0, sat(Math.max(WX.drip * 1.25 - 0.04, WX.pool * 1.6 - 1.05)), 0.25, dt);
  W.gut.visible = W.gutK > 0.02;
  GU.uGut.value = W.gutK;
  if (W.gut.visible) gutterNear(camera.position.x, camera.position.z);
}
/* ---------- shared pieces of shader for things that fall ---------- */
const GLSL_FALL = /* glsl */ `uniform vec3 uFall,uFallV,uCamV; uniform float uPix; uniform vec4 uRoofB,uCarA,uCarB; uniform highp sampler2D uRoof;
/* height of whatever is on top at this place; far below when it is not on the map */
float roofAt(vec2 p){ vec2 q=(p-uRoofB.xy)/uRoofB.z; return uRoofB.w<.5||max(abs(q.x),abs(q.y))>.985?-99.:textureLod(uRoof,vec2(q.x,-q.y)*.5+.5,0.).r; }
bool inCar(vec3 p){ if(uCarB.w<.5) return false; vec2 q=p.xz-uCarA.xy; return abs(q.x*uCarA.z-q.y*uCarA.w)<uCarB.x&&abs(q.x*uCarA.w+q.y*uCarA.z)<uCarB.y&&p.y<uCarB.z; }
`;
/* light on a drop: the grey of the air, the lamp it falls past, the headlamps it falls through */
const GLSL_DROPL = /* glsl */ `uniform vec4 uHeadP; uniform vec3 uHeadD; vec3 dropLight(vec3 p){ vec3 l=mix(uFogA,uFogB,.22)*1.05+lampAt(p.xz)*uLampK*.75*(1.-smoothstep(4.,9.5,p.y))+.012; if(uHeadP.w>.01){ vec3 q=p-uHeadP.xyz; float d=length(q); l+=vec3(1.,.90,.74)*uHeadP.w*smoothstep(.90,.985,dot(q/max(d,.01),uHeadD))/(1.+d*d*.012)*.9; } return l; }
`;
function buildRain() {
  const n = (WATER.n = [3000, 8000, 18000, 32000][Q.level]),
    g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const s = new Float32Array(n * 4);
  for (let i = 0; i < s.length; i++) s[i] = fxr();
  g.setAttribute('iS', new THREE.InstancedBufferAttribute(s, 4));
  g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, GU),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    vertexShader:
      'attribute vec4 iS; uniform float uRain; varying float vA,vX; varying vec3 vWPos;\n' +
      GLSL_FALL +
      `void main(){ /* two crowds of drops: single ones close by, whole sheets of them farther off */ float far=step(.58,iS.w),h=fract(iS.w*13.7); vec3 B=mix(vec3(20.,12.,20.),vec3(70.,26.,70.),far); vec3 p=iS.xyz*B+uFall*vec3(1.,.82+.36*h,1.); p=mod(p-cameraPosition+B*.5,B)-B*.5+cameraPosition;
 float top=roofAt(p.xz); if(p.y<top-.05||inCar(p)) p.y=-90.;
 vec3 vel=uFallV*vec3(1.,.82+.36*h,1.)-uCamV*.8; vec3 d=normalize(vel), t=normalize(cross(d,p-cameraPosition)+1e-5); float dc=length(p-cameraPosition),L=mix(min(length(vel)*mix(.022,.042,uRain),1.1),1.7+1.6*h,far); float wd=mix(.0011+.0004*h,(.006+.0016*dc)*(.45+.9*h),far),wm=dc*uPix*.62; p+=-d*position.y*L+t*position.x*max(wd,wm);
 vX=position.x; vA=(1.-position.y*.85)*mix(.36*(1.-smoothstep(5.,10.,dc))*smoothstep(.40,1.7,dc),.19*smoothstep(7.,13.,dc)*(1.-smoothstep(24.,35.,dc))*uRain,far)*(.55+.45*uRain)*mix(clamp(1.7*wd/max(wd,wm)+.12,0.,1.),1.,far); vWPos=p; gl_Position=p.y<-60.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader:
      GLSL_SHARED + GLSL_DROPL + 'varying float vA,vX; void main(){ gl_FragColor=vec4(dropLight(vWPos)*1.25,vA*max(0.,1.-vX*vX)); }',
  });
  const r = new THREE.Mesh(g, m);
  r.frustumCulled = false;
  r.renderOrder = 95;
  r.layers.set(LAYER_FX);
  r.visible = false;
  scene.add(r);
  FX.rain = WATER.rain = r;
}
/* a crown of water thrown up by a drop: six thin blades, a rim and the bead that jumps from the middle */
function crownGeo() {
  const P = [],
    I = [],
    K = [],
    v = (x, y, z, k) => {
      P.push(x, y, z);
      K.push(k);
      return K.length - 1;
    };
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU,
      b = a + TAU / 12,
      c = a - TAU / 12,
      h = 0.8 + ((i * 37) % 10) / 22;
    const p = v(Math.sin(c) * 0.55, 0, Math.cos(c) * 0.55, 0.5),
      q = v(Math.sin(b) * 0.55, 0, Math.cos(b) * 0.55, 0.5),
      r = v(Math.sin(a) * 1.02, h, Math.cos(a) * 1.02, 1);
    I.push(p, q, r);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      b = ((i + 1) / 8) * TAU;
    const p = v(Math.sin(a) * 0.9, 0.01, Math.cos(a) * 0.9, 0.25),
      q = v(Math.sin(b) * 0.9, 0.01, Math.cos(b) * 0.9, 0.25),
      r = v(Math.sin(b) * 1.25, 0.01, Math.cos(b) * 1.25, 0),
      t = v(Math.sin(a) * 1.25, 0.01, Math.cos(a) * 1.25, 0);
    I.push(p, q, r, p, r, t);
  }
  {
    const y = 1.35,
      s = 0.13,
      a = v(0, y + s, 0, 2),
      b = v(0, y - s, 0, 2),
      c = v(s, y, 0, 2),
      d = v(-s, y, 0, 2),
      e = v(0, y, s, 2),
      f = v(0, y, -s, 2);
    I.push(a, c, e, a, e, d, a, d, f, a, f, c, b, e, c, b, d, e, b, f, d, b, c, f);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1));
  g.setIndex(I);
  return g;
}
function buildWater() {
  Q.water = Q.level;
  roofSetup();
  {
    /* splashes: each lives a quarter of a second on whatever the roof map says is uppermost there, then jumps somewhere else */ const n =
        (WATER.ns = [500, 1800, 4800, 9000][Q.level]),
      g = crownGeo(),
      s = new Float32Array(n * 4);
    for (let i = 0; i < s.length; i++) s[i] = fxr();
    g.setAttribute('iS', new THREE.InstancedBufferAttribute(s, 4));
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({}, LIDU, GU),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
      vertexShader:
        'attribute vec4 iS; attribute float aK; uniform float uTime,uRain,uLidN; uniform vec4 uLidA[' +
        LIDN +
        '],uLidB[' +
        LIDN +
        ']; varying float vA; varying vec3 vWPos;\n' +
        GLSL_FALL +
        `float r1(float a,float b){ return fract(sin(a*127.1+b*311.7)*43758.5453); }
void main(){ float T=.45+.65*iS.w,q=uTime/T+iS.z*9.,n=floor(q),a=fract(q)*T/.24; vec2 B=vec2(21.),r=vec2(r1(n+iS.x*91.,iS.y),r1(n*1.7+iS.y*57.,iS.x)); vec2 p=mod(r*B-cameraPosition.xz+B*.5,B)-B*.5+cameraPosition.xz; float y; vec3 c; if(iS.x<uLidN*.035){ /* on a car roof or an umbrella */ int k=int(r1(n*2.3+iS.y*31.,iS.z)*uLidN*.9999); vec4 A=uLidA[k],L=uLidB[k]; vec2 q; float dy=0.; if(A.w>.5){ float s=sqrt(r.y); q=vec2(cos(r.x*6.2832),sin(r.x*6.2832))*s*L.z; dy=-.28*s*s*s; } else { q=(r*2.-1.)*L.zw; q=vec2(q.x*L.x+q.y*L.y,q.y*L.x-q.x*L.y); } y=A.y+dy; c=vec3(A.x+q.x,y+.006,A.z+q.y); } else { y=roofAt(p); c=vec3(p.x,y+.012,p.y); } float dc=length(c-cameraPosition),sz=mix(.016,.040,iS.w*iS.w)*(.8+.4*uRain)*(1.+dc*.05); bool no=a>1.||y<-5.||dc>12.||inCar(c-vec3(0.,.1,0.));
 vec3 o=position; float w=a*(2.-a); if(aK>1.5) o=vec3(0.,1.7*4.*a*(1.-a)+.05,0.)+(position-vec3(0.,1.35,0.))*(1.-a*.4); else { o.xz*=.35+w*.95; o.y*=3.4*a*(1.-a)*step(.4,aK); } vA=(1.-a)*(aK<.4?.30*aK*4.*(.4+.6*(1.-a)):.62)*(1.-smoothstep(7.,12.,dc)); vWPos=c+o*sz; gl_Position=no?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(vWPos,1.); }`,
      fragmentShader: GLSL_SHARED + GLSL_DROPL + 'varying float vA; void main(){ gl_FragColor=vec4(dropLight(vWPos)*1.2,vA*.8); }',
    });
    const w = (WATER.splash = new THREE.Mesh(g, m));
    w.frustumCulled = false;
    w.renderOrder = 94;
    w.layers.set(LAYER_FX);
    w.visible = false;
    scene.add(w);
  }
  {
    /* threads of water off every edge the roof map shows: awnings, balconies, parapets, the tin over a stall. A net of points looks for a drop in height beside it */ const c = 0.5,
      k = [24, 34, 44, 52][Q.level],
      near = [0, 2, 3, 3][Q.level],
      kn = 18,
      N0 = k * k + near * kn * kn,
      N = N0 + LIDN * 8,
      g = new THREE.InstancedBufferGeometry(),
      P = [],
      I = [],
      SG = 7;
    for (let i = 0; i <= SG; i++) {
      P.push(-1, i / SG, 0, 1, i / SG, 0);
      if (i < SG) {
        const b = i * 2;
        I.push(b, b + 1, b + 3, b, b + 3, b + 2);
      }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    /* one thread to a cell far off, three or four close by, where a downpour hangs a curtain on every awning */ const s = new Float32Array(
      N * 3,
    );
    for (let i = 0; i < LIDN * 8; i++) s.set([i % 8, i >> 3, 9], (N0 + i) * 3);
    /* and one at each rib of an umbrella */ for (let i = 0; i < N0; i++) {
      const l = i < k * k ? 0 : 1 + Math.floor((i - k * k) / (kn * kn)),
        q = l ? kn : k,
        j = l ? (i - k * k) % (kn * kn) : i;
      s.set([(j % q) - q / 2, Math.floor(j / q) - q / 2, l], i * 3);
    }
    g.setAttribute('iG', new THREE.InstancedBufferAttribute(s, 3));
    g.instanceCount = N;
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uDrip: { value: 0 }, uCell: { value: c } }, LIDU, GU),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
      vertexShader:
        'attribute vec3 iG; uniform float uDrip,uCell,uTime,uLidN; uniform vec4 uWind,uLidA[' +
        LIDN +
        ']; varying float vX,vV,vF,vA,vH; varying vec3 vWPos;\n' +
        GLSL_FALL +
        `float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ gl_Position=vec4(2.,2.,2.,1.); vA=0.; vec2 b,best; float H,low,h,j; bool rib=iG.z>8.;
 if(rib){ if(iG.y>=uLidN) return; vec4 A=uLidA[int(iG.y)]; if(A.w<.5) return; h=h2(iG.xy+3.); j=h2(iG.xy*1.7+8.); if(h>uDrip*1.6) return; best=vec2(sin(iG.x*.7854),cos(iG.x*.7854)); b=A.xz+best*.565; H=A.y-.29; low=roofAt(b); if(low<-3.||H-low<1.) return; }
 else { vec2 id=floor(cameraPosition.xz/uCell)+iG.xy,ih=id+iG.z*23.7; h=h2(ih); j=h2(ih+7.7); if(h>(iG.z>.5?uDrip*1.15-.12:.18+uDrip*.95)) return; vec2 p=(id+vec2(h2(ih+3.1),h2(ih+5.9)))*uCell; H=roofAt(p); if(H<1.7||H>13.) return;
 /* which way does it go over the edge? */ best=vec2(0.); low=H; for(int i=0;i<4;i++){ vec2 o=i==0?vec2(.32,0.):i==1?vec2(-.32,0.):i==2?vec2(0.,.32):vec2(0.,-.32); float q=roofAt(p+o); if(q>-3.&&q<low-1.2){ low=q; best=o; } } if(low>H-1.2) return; /* walk out to the very edge */ vec2 a=p; b=p+best; for(int i=0;i<3;i++){ vec2 m=(a+b)*.5; if(roofAt(m)>H-.6) a=m; else b=m; } }
 float v=position.y,D=H-low,y=D*v*v; vec2 q=b+normalize(best)*(rib?.01:.05*(1.+v*1.6))+uWind.xy*.012*v*v*D; q+=vec2(sin(uTime*3.1+h*40.+v*5.),cos(uTime*2.7+j*50.+v*4.))*.012*v; vec3 w=vec3(q.x,H-y,q.y); if(inCar(w)) return; vec3 t=normalize(cross(vec3(0.,1.,0.),w-cameraPosition)+1e-5); float dc=length(w-cameraPosition),wd=mix(.0026,.0058,uDrip*j)*(1.+.5*sin(v*31.+h*50.+uTime*9.)*v); wd=max(wd,dc*uPix*.6); w+=t*position.x*wd;
 vX=position.x; vV=sqrt(2.*y/9.8); vF=uTime+h*17.; vH=uDrip*(.6+.8*j)*(rib?.6:1.); vA=(rib?1.-smoothstep(7.,10.,dc):iG.z>.5?1.-smoothstep(uCell*6.,uCell*9.,dc):1.-smoothstep(uCell*13.,uCell*21.,dc))*smoothstep(.5,1.4,dc); vWPos=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader:
        GLSL_SHARED +
        GLSL_DROPL +
        `varying float vX,vV,vF,vA,vH; void main(){ /* measured in falling time, so beads spread out as they speed up. A trickle is beads, a downpour a rope that breaks near the ground */ float s=(vF-vV)*mix(3.,15.,vH),c=floor(s),f=fract(s),r=h21(vec2(c,floor(vF*.13))),l=.10+.26*r; float bead=smoothstep(0.,.05,f)*(1.-smoothstep(l*.45,l,f))*step(.34-.34*vH,r)*(.55+.45*r); float rope=smoothstep(.55,1.,vH)*(1.-smoothstep(.10,.40,vV))*(.55+.30*sin(vF*41.-vV*70.)+.15*sin(vF*23.-vV*131.)); float w=1.-vX*vX,a=max(bead,rope)*max(0.,w)*vA; if(a<.012) discard; /* glass, not paint: dark at the sides where it bends the street into view, bright down the middle. So it shows before a wall and before the sky */ gl_FragColor=vec4(dropLight(vWPos)*(.18+1.35*w*w*w),min(1.,a*1.5)*.62); }`,
    });
    const w = (WATER.drip = new THREE.Mesh(g, m));
    w.frustumCulled = false;
    w.renderOrder = 93;
    w.layers.set(LAYER_FX);
    w.visible = false;
    scene.add(w);
  }
  buildGutters();
}
/* ---------- the gutters: a brown stream along every kerb near you, running to the next drain ---------- */
function buildGutters() {
  const N = (WATER.gn = [500, 900, 1500, 2400][Q.level]),
    g = new THREE.BufferGeometry();
  for (const [k, n] of [
    ['position', 3],
    ['uv', 2],
  ]) {
    const a = new THREE.BufferAttribute(new Float32Array(N * 4 * n), n);
    a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(k, a);
  }
  {
    const a = new Float32Array(N * 12);
    for (let i = 1; i < a.length; i += 3) a[i] = 1;
    g.setAttribute('normal', new THREE.BufferAttribute(a, 3));
  }
  const I = new Uint32Array(N * 6);
  for (let i = 0; i < N; i++) I.set([i * 4, i * 4 + 1, i * 4 + 3, i * 4, i * 4 + 3, i * 4 + 2], i * 6);
  g.setIndex(new THREE.BufferAttribute(I, 1));
  g.setDrawRange(0, 0);
  const m = patch(
    std({ transparent: true, roughness: 0.08, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 }),
    'gutter',
    {
      vp: 'varying vec2 vGu;',
      vb: 'vGu=uv;',
      fp: GLSL_WET + 'uniform float uGut; varying vec2 vGu;',
      /* u = metres to the drain, v = 0 at the kerb, 1 at the crown side */
      map: `float run=uTime*(.5+1.1*uGut),sg=sign(vGu.x),u=abs(vGu.x); vec4 na=texture2D(uNoise,vec2((u+run)/3.7,vGu.y*.21+.3)),nb=texture2D(uNoise,vec2((u+run*1.35)/1.15,vGu.y*.5)); float wd=uGut*(.62+.5*texture2D(uNoise,vec2(vGu.x/23.,.7)).r)*(.8+.35*smoothstep(12.,0.,u)); float dep=wd-vGu.y+(nb.r-.5)*.16; if(dep<.004) discard; vec3 mud=mix(vec3(.115,.090,.058),vec3(.060,.048,.032),smoothstep(0.,.5,dep)); float foam=smoothstep(.60,.80,nb.g*.6+na.a*.5)*(smoothstep(.10,.0,dep)*.8+.30*smoothstep(1.6,.0,u)); diffuseColor.rgb=mix(mud*(.7+.6*na.g),vec3(.40,.38,.33),foam*.75); /* the grating it falls into */ float hole=step(u,.22)*step(vGu.y,.34); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006),hole*.9); diffuseColor.a=smoothstep(.0,.05,dep)*(.62+.33*smoothstep(0.,.35,dep))*openSky(vWPos+vec3(0.,.0,0.));`,
      rough: 'roughnessFactor=.07+.35*foam;',
      norm: 'float fd=1./(1.+length(vViewPosition)*.05); vec2 f1=texture2D(uWaterN,vec2((u+run*1.6)/1.3,vGu.y*.45)).xy-.5,f2=texture2D(uWaterN,vec2((u+run*2.3)/.52,vGu.y*1.1+.4)).xy-.5; vec2 wv=(f1*.30+f2*.20)*fd; if(uRain>.01&&fd>.4) wv+=ripples(vWPos.xz)*.14*uRain; vec3 Nw=normalize(vec3(wv.x,1.,wv.y)); normal=normalize((viewMatrix*vec4(Nw,0.)).xyz);',
      env: 'float mk=uReflOn; if(mk>.01){ vec3 pr=mirror(mirrorUV(vWPos,Nw,.08),.10+.3*foam); radiance=mix(radiance,pr*1.05,mk*(1.-foam*.7)); }',
      lampMul: '*1.7',
    },
  );
  const w = (WATER.gut = new THREE.Mesh(g, m));
  w.frustumCulled = false;
  w.renderOrder = 11;
  w.receiveShadow = true;
  w.layers.set(LAYER_NOREF);
  w.visible = false;
  w.userData.noRoof = 1;
  scene.add(w);
}
/* kerbs are the outlines of the blocks: lay a strip outside each one within reach. Only when you have walked forty metres */
function gutterNear(x, z) {
  const W = WATER;
  if (hyp(x - W.gx, z - W.gz) < 40) return;
  W.gx = x;
  W.gz = z;
  const R = 88,
    seen = new Set(),
    g = W.gut.geometry,
    P = g.attributes.position.array,
    U = g.attributes.uv.array,
    wd = 1.05;
  let q = 0;
  for (let i = Math.floor((x - R) / 32); i <= (x + R) / 32; i++)
    for (let j = Math.floor((z - R) / 32); j <= (z + R) / 32; j++) for (const k of blockGrid.cell(i, j) || []) seen.add(k);
  const seg = 5.5,
    gap = 34;
  for (const id of seen) {
    const r = id < medOff ? MAP.blocks[id] : MAP.medians[id - medOff],
      n = r.length / 2;
    let s = hash(id) * gap;
    for (let i = 0; i < n && q < W.gn; i++) {
      const a = i * 2,
        b = ((i + 1) % n) * 2,
        x0 = r[a],
        z0 = r[a + 1],
        x1 = r[b],
        z1 = r[b + 1],
        dx = x1 - x0,
        dz = z1 - z0,
        L = hyp(dx, dz);
      if (L < 0.05) continue;
      const near = hyp(
        x0 + dx * clamp(((x - x0) * dx + (z - z0) * dz) / (L * L), 0, 1) - x,
        z0 + dz * clamp(((x - x0) * dx + (z - z0) * dz) / (L * L), 0, 1) - z,
      );
      if (near > R) {
        s += L;
        continue;
      }
      /* the inside lies on the left when north is up, so the road is this way */ const nx = -dz / L,
        nz = dx / L,
        m = Math.max(1, Math.ceil(L / seg));
      for (let k = 0; k < m && q < W.gn; k++) {
        const u0 = (L * k) / m,
          u1 = (L * (k + 1)) / m,
          ax = x0 + (dx * u0) / L,
          az = z0 + (dz * u0) / L,
          bx = x0 + (dx * u1) / L,
          bz = z0 + (dz * u1) / L;
        if (hyp(ax - x, az - z) > R + 6) continue;
        if (blockAt((ax + bx) / 2 + nx * 0.6, (az + bz) / 2 + nz * 0.6) >= 0) continue;
        const o = q * 12,
          e = q * 8,
          d0 = ((((s + u0) % gap) + gap) % gap) - gap / 2,
          d1 = d0 + u1 - u0;
        P[o] = ax;
        P[o + 2] = az;
        P[o + 3] = ax + nx * wd;
        P[o + 5] = az + nz * wd;
        P[o + 6] = bx;
        P[o + 8] = bz;
        P[o + 9] = bx + nx * wd;
        P[o + 11] = bz + nz * wd;
        P[o + 1] = P[o + 4] = P[o + 7] = P[o + 10] = 0.012;
        U[e] = d0;
        U[e + 1] = 0;
        U[e + 2] = d0;
        U[e + 3] = 1;
        U[e + 4] = d1;
        U[e + 5] = 0;
        U[e + 6] = d1;
        U[e + 7] = 1;
        q++;
      }
      s += L;
    }
  }
  g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true;
  g.setDrawRange(0, q * 6);
  W.gq = q;
}
/* ---------- the finer the preset, the more of it; a change of preset builds it again ---------- */
{
  const f = proSetup;
  proSetup = function () {
    f();
    if (!WATER.rain || Q.water === Q.level) return;
    for (const k of ['rain', 'splash', 'drip', 'gut']) {
      const m = WATER[k];
      if (m) {
        scene.remove(m);
        m.geometry.dispose();
        m.material.dispose();
      }
    }
    WATER.gx = 1e9;
    buildRain();
    buildWater();
  };
}
/* another graphics preset must not move the clock: 20_main.js sets the nearest named hour, so put the real one back */
{
  const f = setQuality;
  setQuality = function (l, live) {
    const h = DAY.h;
    f(l, live);
    if (live) setHour(h);
  };
}
/* the headlamps of what you drive, for the drops that fall through them */
{
  const f = headStep;
  headStep = function () {
    f();
    const H = headSpot,
      on = H && H.visible && H.intensity > 0.5 && PL.on;
    if (on) {
      GU.uHeadP.value.set(H.position.x, H.position.y, H.position.z, Math.min(1.4, H.intensity / 32));
      GU.uHeadD.value.copy(H.target.position).sub(H.position).normalize();
    } else GU.uHeadP.value.w = 0;
  };
}
/* ---------- waterlogged streets (14k_waterlog.js owns the water): what floats on it, and the waves of whatever drives or wades through ---------- */
const FLOT = { M: [], L: [], t: 0, u: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) } };
function buildFlot() {
  if (typeof FLOOD === 'undefined' || FLOT.M.length) return;
  const up = new M4(),
    lay = new M4().makeRotationZ(PI / 2);
  const kinds = [
    /* a leaf, a crushed bottle, a paper cup, a rubber slipper, half a coconut, a marigold */
    g => {
      g.mat(K.plain, 0x6f6a2c, 0.5);
      const n = 5,
        W = [0, 0.03, 0.038, 0.028, 0.012, 0],
        v = [];
      for (let i = 0; i <= n; i++) {
        const z = -0.075 + (0.15 * i) / n,
          y = 0.006 * Math.sin(i * 1.1) + 0.004;
        v.push([
          g.vert(-W[i], y + 0.006, z, -0.3, 1, 0, 0, i),
          g.vert(0, y, z, 0, 1, 0, 0.5, i),
          g.vert(W[i], y + 0.006, z, 0.3, 1, 0, 1, i),
        ]);
      }
      for (let i = 0; i < n; i++)
        for (const [a, b] of [
          [0, 1],
          [1, 2],
        ]) {
          g.tri(v[i][a], v[i + 1][a], v[i + 1][b]);
          g.tri(v[i][a], v[i + 1][b], v[i][b]);
        }
    },
    g => {
      g.mtx(lay);
      g.mat(K.plain, 0xa9c3c4, 0.12);
      g.lathe(
        0,
        0,
        [
          [0.004, -0.115],
          [0.032, -0.11],
          [0.033, -0.04],
          [0.025, -0.01],
          [0.033, 0.02],
          [0.031, 0.055],
          [0.014, 0.085],
          [0.013, 0.098],
        ],
        9,
      );
      g.mat(K.plain, 0x1f6fb2, 0.4);
      g.cyl(0, 0.096, 0, 0.016, 0.112, 0.015, 8);
      g.m = null;
    },
    g => {
      g.mtx(lay);
      g.mat(K.plain, 0xefe9dd, 0.75);
      g.lathe(
        0,
        0,
        [
          [0.02, -0.035],
          [0.029, 0.035],
        ],
        9,
      );
      g.lathe(
        0,
        0,
        [
          [0.027, 0.034],
          [0.018, -0.033],
        ],
        9,
      );
      g.disc(0, -0.034, 0, 0.02, 9, -1);
      g.m = null;
    },
    g => {
      g.mat(K.plain, 0x2c4f8f, 0.7);
      g.bx(0, 0.002, -0.055, 0.072, 0.016, 0.125);
      g.bx(0, 0.002, 0.055, 0.088, 0.016, 0.12);
      g.mat(K.plain, 0xd8d2c4, 0.6);
      g.tube(
        [
          [0.034, 0.018, -0.01],
          [0.016, 0.045, 0.045],
          [0, 0.02, 0.075],
          [-0.016, 0.045, 0.045],
          [-0.034, 0.018, -0.01],
        ],
        0.006,
        5,
      );
    },
    g => {
      g.mat(K.bark, 0x7a5a3a, 0.9);
      g.mtx(new M4().makeRotationX(PI));
      g.ball(0, 0, 0, 0.062, 0.058, 9, 4);
      g.m = null;
      g.mat(K.plain, 0xf2ecdf, 0.6);
      g.disc(0, -0.004, 0, 0.054, 9, 1);
    },
    g => {
      g.mat(K.plain, 0xe88a12, 0.8);
      for (const [r, y] of [
        [0.027, 0.004],
        [0.02, 0.013],
        [0.011, 0.02],
      ])
        g.ball(0, y, 0, r, 0.011, 8, 2);
    },
  ];
  const each = [6, 12, 18, 26][Q.level];
  kinds.forEach((f, k) => {
    const g = new GB(260);
    f(g);
    const n = each * (k === 0 ? 3 : 1),
      m = new THREE.InstancedMesh(g.geo(), MAT.kit, n);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.count = 0;
    m.visible = false;
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.userData.noRoof = 1;
    m.layers.set(LAYER_NOREF);
    scene.add(m);
    FLOT.M.push(m);
    for (let i = 0; i < n; i++)
      FLOT.L.push({ k, x: 1e9, z: 0, yaw: fxr() * TAU, w: 0, vx: 0, vz: 0, ph: fxr() * 9, s: 0.85 + fxr() * 0.4, on: false });
  });
  void up;
  /* wakes: rings pushed out ahead, a V behind, on the drive helper's own water */
  for (const m of FLOOD.meshes) {
    const M = m.material;
    if (M.userData.wake) continue;
    M.userData.wake = 1;
    const f = M.onBeforeCompile,
      a = 'vec3 Nw=normalize(vec3(wv.x,1.,wv.y));';
    M.onBeforeCompile = (q, r) => {
      f.call(M, q, r);
      if (!q.fragmentShader.includes(a)) {
        console.warn('16g: the flood shader has changed, no wakes');
        return;
      }
      q.uniforms.uWk = FLOT.u;
      q.fragmentShader = q.fragmentShader
        .replace(
          'void main() {',
          `uniform vec4 uWk[6];
vec2 wakes(vec2 p){ vec2 s=vec2(0.); for(int i=0;i<6;i++){ vec4 m=uWk[i]; float v=length(m.zw); if(v<.12) continue; vec2 q=p-m.xy; float d=length(q); if(d>11.) continue; vec2 e=m.zw/v,n=vec2(-e.y,e.x); float al=dot(q,e),ac=dot(q,n); s+=q/max(d,.15)*sin(d*6.5-uTime*(3.5+v*2.))*exp(-d*.75)*min(1.,v*.7)*.42; if(al<1.4){ float k=abs(ac)-(.45-al*.40); s+=n*sign(ac)*sin(k*7.)*exp(-k*k*2.5)*exp(al*.20)*min(1.,v*.22)*.55; } } return s; }
void main() {`,
        )
        .replace(a, 'wv+=wakes(gp)*.55*fd; ' + a);
    };
    const ck = M.customProgramCacheKey;
    M.customProgramCacheKey = () => ck.call(M) + 'wake';
    M.needsUpdate = true;
    break;
  }
}
/* they gather where it is deep enough, turn, drift with the wind and are shouldered aside by wheels and legs */
function flotStep(dt) {
  if (!FLOT.M.length) return;
  const on = FLOOD.h > 0.03,
    U = FLOT.u.value;
  if (!on) {
    if (FLOT.on) {
      FLOT.on = false;
      for (const m of FLOT.M) m.visible = false;
      for (const o of FLOT.L) o.on = false;
      for (const u of U) u.set(0, 0, 0, 0);
    }
    return;
  }
  FLOT.on = true;
  const cx = camera.position.x,
    cz = camera.position.z,
    W = [];
  for (const v of VEHS) {
    const d = hyp(v.x - cx, v.z - cz);
    if (d < 45 && !v.S.craft && hyp(v.vx, v.vz) > 0.4 && floodAt(v.x, v.z) > 0.03)
      W.push([d, v.x + Math.sin(v.yaw) * v.S.hl * 0.7, v.z + Math.cos(v.yaw) * v.S.hl * 0.7, v.vx, v.vz, v.S.hw + 0.5]);
  }
  const ps = PL.on ? PEDS : [PL.person, ...PEDS];
  for (const p of ps) {
    if (!p || !(p.sp > 0.3)) continue;
    const d = hyp(p.x - cx, p.z - cz);
    if (d < 26 && floodAt(p.x, p.z) > 0.03) W.push([d + 4, p.x, p.z, Math.sin(p.yaw) * p.sp, Math.cos(p.yaw) * p.sp, 0.35]);
  }
  W.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < 6; i++) W[i] ? U[i].set(W[i][1], W[i][2], W[i][3], W[i][4]) : U[i].set(0, 0, 0, 0);
  const n = FLOT.M.map(() => 0),
    t = GU.uTime.value;
  let tries = 5;
  for (const o of FLOT.L) {
    const far = hyp(o.x - cx, o.z - cz) > 42;
    let dp = o.on && !far ? floodAt(o.x, o.z) : 0;
    if (dp < 0.025) {
      o.on = false;
      if (tries-- > 0) {
        const a = fxr() * TAU,
          r = 6 + 34 * Math.sqrt(fxr()),
          x = cx + Math.sin(a) * r,
          z = cz + Math.cos(a) * r,
          q = floodAt(x, z);
        if (q > 0.04 && !distSolid(x, z, 0.2)) {
          o.x = x;
          o.z = z;
          o.vx = o.vz = 0;
          o.on = true;
          dp = q;
        }
      }
      if (!o.on) continue;
    }
    const e = 1 - Math.exp(-1.6 * dt);
    o.vx += (WIND.x * 0.018 + Math.sin(t * 0.3 + o.ph) * 0.03 - o.vx) * e;
    o.vz += (WIND.z * 0.018 + Math.cos(t * 0.27 + o.ph) * 0.03 - o.vz) * e;
    for (let i = 0; i < W.length && i < 6; i++) {
      const w = W[i],
        dx = o.x - w[1],
        dz = o.z - w[2],
        d = hyp(dx, dz),
        R = w[5] + 0.9;
      if (d < R && d > 0.01) {
        const f = (1 - d / R) * hyp(w[3], w[4]) * dt * 5;
        o.vx += (dx / d) * f;
        o.vz += (dz / d) * f;
        o.w += (fxr() - 0.5) * f * 3;
      }
    }
    const X = o.x + o.vx * dt,
      Z = o.z + o.vz * dt;
    if (floodAt(X, Z) > 0.022 && !distSolid(X, Z, 0.08)) {
      o.x = X;
      o.z = Z;
    } else {
      o.vx *= -0.3;
      o.vz *= -0.3;
    }
    o.w *= Math.exp(-0.8 * dt);
    o.yaw += (o.w + Math.sin(t * 0.2 + o.ph) * 0.15) * dt;
    const M = FLOT.M[o.k];
    mSet(
      MX[9],
      o.x,
      dp + 0.004 + Math.sin(t * 1.7 + o.ph) * 0.006 + (WX.rain > 0.3 ? Math.sin(t * 9 + o.ph * 3) * 0.003 : 0),
      o.z,
      Math.sin(t * 1.3 + o.ph) * 0.07,
      o.yaw,
      Math.cos(t * 1.1 + o.ph) * 0.07,
      o.s,
    );
    M.instanceMatrix.array.set(MX[9], n[o.k]++ * 16);
  }
  FLOT.M.forEach((m, k) => {
    m.count = n[k];
    m.visible = n[k] > 0;
    m.instanceMatrix.needsUpdate = true;
  });
}
HOOK.load.push(buildFlot);
HOOK.sim.push(flotStep);
/* for whoever dresses people: p.wet 0..1, how soaked someone is. An umbrella or a roof keeps most of it off */
{
  let t = 0;
  HOOK.sim.push(dt => {
    if ((t += dt) < 0.5) return;
    const d = t;
    t = 0;
    const r = WX.rain;
    for (const p of [PL.person, ...PEDS]) {
      if (!p) continue;
      const dry = (p.o && p.o.umb && !p.noUmb) || (p === PL.person && (PL.on ? !PL.on.S.two && !PL.on.S.three : WX.open < 0.5));
      p.wet =
        r > 0.04 && !dry ? Math.min(1, (p.wet || 0) + d * r * 0.05) : Math.max(0, (p.wet || 0) - d * (dry && r > 0.04 ? 0.002 : 0.006));
    }
  });
}
/* for tests and scenes: put a kind of weather there at once and keep it. WX.t = 0 lets it run on */
WX.set = (rain, sky = rain > 0.02 ? 1 : 0, wet) => {
  WX.auto = true;
  WX.q = [];
  WX.ep = 'grey';
  WX.t = 1e9;
  WX.kind = rain > 0.8 ? 'burst' : rain > 0.12 ? 'rain' : rain > 0.02 ? 'first' : sky > 0.8 ? 'grey' : sky > 0.5 ? 'build' : 'clear';
  WX.wind = 0.2 + 0.55 * rain;
  WIND.s = WX.wind;
  WX.target = WX.rain = rain;
  WX.sky = sky;
  WX.cover = WX.cv = Math.max(sky, Math.min(1, rain * 1.15));
  DAY.over = Math.max(smooth(0.62, 0.92, WX.cover), 0.95 * smooth(0, 0.35, rain));
  GU.uWet.value = wet ?? (rain > 0.12 ? 1 : 0.34);
  WX.pool = rain > 0.12 ? sat(0.55 + rain * 0.5) : GU.uWet.value > 0.6 ? 0.62 : 0.12;
  WX.drip = rain;
  WX.spot = 0;
  WATER.gutK = sat(rain * 1.25 - 0.04);
};
