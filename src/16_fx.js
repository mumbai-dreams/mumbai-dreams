/* ============================================================
   16  WEATHER, PARTICLES, BIRDS, BOATS, TRAINS
   ============================================================ */
const FX = { soft: null, spark: null, P: [], rain: null, flash: 0, next: 9, birds: [], boats: [], trains: [] };
class SoftSprites {
  constructor(max) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.p = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.c = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.p.setUsage(THREE.DynamicDrawUsage);
    this.c.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iP', this.p);
    g.setAttribute('iC', this.c);
    g.instanceCount = 0;
    this.g = g;
    this.max = max;
    this.n = 0;
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uMap: { value: TEX.smoke } }, GU),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      vertexShader:
        'attribute vec4 iP,iC; varying vec2 vU; varying vec4 vC; varying vec3 vWPos; void main(){ vec4 mv=viewMatrix*vec4(iP.xyz,1.); float a=iC.w*37.; vec2 q=vec2(position.x*cos(a)-position.y*sin(a),position.x*sin(a)+position.y*cos(a)); mv.xy+=q*iP.w; vU=position.xy*.5+.5; vC=iC; vWPos=iP.xyz; gl_Position=projectionMatrix*mv; }',
      fragmentShader:
        GLSL_SHARED +
        'varying vec2 vU; varying vec4 vC; uniform sampler2D uMap; void main(){ float a=texture2D(uMap,vU).a*vC.a; vec3 l=mix(uFogA,uFogB,.25)*.9+lampAt(vWPos.xz)*uLampK*.45+.02; gl_FragColor=vec4(applyHaze(vC.rgb*l,vWPos),a); }',
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 90;
    this.mesh.layers.set(LAYER_FX);
    scene.add(this.mesh);
  }
  clear() {
    this.n = 0;
  }
  add(x, y, z, s, r, g, b, a) {
    if (this.n >= this.max) return;
    this.p.setXYZW(this.n, x, y, z, s);
    this.c.setXYZW(this.n++, r, g, b, a);
  }
  commit() {
    this.g.instanceCount = this.n;
    this.p.needsUpdate = this.c.needsUpdate = true;
  }
}
function burst(kind, x, y, z, n, vx = 0, vz = 0) {
  if (FX.P.length > 460) return;
  const R = fxr;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU,
      s = R();
    let p;
    if (kind === 'spray')
      p = {
        vx: vx + (R() - 0.5) * 1.4,
        vy: 0.8 + R() * 1.5,
        vz: vz + (R() - 0.5) * 1.4,
        life: 0.55 + R() * 0.3,
        sz: 0.16,
        gr: 1.5,
        a: 0.2,
        g: 4,
        c: 0.85,
      };
    else if (kind === 'drip')
      p = { vx: Math.sin(a) * s, vy: 1 + R(), vz: Math.cos(a) * s, life: 0.35, sz: 0.05, gr: 0.3, a: 0.4, g: 8, c: 1 };
    else if (kind === 'splash')
      p = {
        vx: Math.sin(a) * s * 3.4,
        vy: 3 + R() * 6.5,
        vz: Math.cos(a) * s * 3.4,
        life: 1.1 + R() * 0.6,
        sz: 0.4,
        gr: 1.4,
        a: 0.5,
        g: 10,
        c: 1.1,
      };
    else if (kind === 'wave')
      p = {
        vx: vx * (0.5 + R()) + (R() - 0.5) * 2,
        vy: 3.5 + R() * 6,
        vz: vz * (0.5 + R()) + (R() - 0.5) * 2,
        life: 1.3 + R() * 0.7,
        sz: 0.5 + R() * 0.5,
        gr: 1.5,
        a: 0.42,
        g: 9,
        c: 1.15,
      };
    else if (kind === 'hit')
      p = { vx: Math.sin(a) * 1.4, vy: 1 + R(), vz: Math.cos(a) * 1.4, life: 0.28, sz: 0.09, gr: 1.1, a: 0.38, g: 1, c: 1.2 };
    else if (kind === 'blood')
      p = {
        vx: vx * (0.4 + R() * 0.9) + (R() - 0.5) * 1.6,
        vy: 0.6 + R() * 2.0,
        vz: vz * (0.4 + R() * 0.9) + (R() - 0.5) * 1.6,
        life: 0.32 + R() * 0.3,
        sz: 0.028 + R() * 0.03,
        gr: 0.22,
        a: 0.8,
        g: 9,
        c: 1,
        tint: [0.23, 0.012, 0.01],
      };
    else if (kind === 'smoke')
      p = {
        vx: (R() - 0.5) * 0.4 + vx,
        vy: 0.9 + R() * 0.6,
        vz: (R() - 0.5) * 0.4 + vz,
        life: 1.8 + R(),
        sz: 0.3,
        gr: 0.8,
        a: 0.3,
        g: -0.2,
        c: 0.28,
      };
    else if (kind === 'steam')
      p = {
        vx: (R() - 0.5) * 0.12,
        vy: 0.45 + R() * 0.3,
        vz: (R() - 0.5) * 0.12,
        life: 1.7 + R(),
        sz: 0.1,
        gr: 0.3,
        a: 0.16,
        g: -0.05,
        c: 1.2,
      };
    else if (kind === 'spark')
      p = {
        vx: Math.sin(a) * s * 5,
        vy: 1.5 + R() * 4,
        vz: Math.cos(a) * s * 5,
        life: 0.3 + R() * 0.35,
        sz: 0.05,
        gr: 0,
        a: 1,
        g: 12,
        sp: 1,
      };
    else if (kind === 'fw') {
      const e = Math.acos(2 * R() - 1),
        q = 15 + R() * 4;
      p = {
        vx: Math.sin(e) * Math.cos(a) * q,
        vy: Math.cos(e) * q,
        vz: Math.sin(e) * Math.sin(a) * q,
        life: 1.6 + R() * 0.8,
        sz: 0.55,
        gr: 0,
        a: 1,
        g: 5,
        sp: 1,
        col: vx,
        drag: 1.4,
      };
    }
    p.x = x + (R() - 0.5) * 0.3;
    p.y = y;
    p.z = z + (R() - 0.5) * 0.3;
    p.t = 0;
    FX.P.push(p);
  }
}
function updateFX(dt) {
  const S = FX.soft,
    G = FX.spark;
  S.clear();
  G.clear();
  for (let i = FX.P.length - 1; i >= 0; i--) {
    const p = FX.P[i];
    p.t += dt;
    if (p.t > p.life) {
      FX.P[i] = FX.P[FX.P.length - 1];
      FX.P.pop();
      continue;
    }
    p.vy -= p.g * dt;
    if (p.drag) {
      const f = Math.exp(-p.drag * dt);
      p.vx *= f;
      p.vy *= f;
      p.vz *= f;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    const k = p.t / p.life;
    if (p.sp) {
      const f = (1 - k) * (p.col ? 1.6 : 1.2),
        c = p.col || SPK;
      G.add(p.x, p.y, p.z, p.sz * (p.col ? 1 : 1.6), c[0] * f, c[1] * f, c[2] * f);
    } else
      p.tint
        ? S.add(p.x, p.y, p.z, p.sz + p.gr * p.t, p.tint[0], p.tint[1], p.tint[2], p.a * (1 - k))
        : S.add(p.x, p.y, p.z, p.sz + p.gr * p.t, p.c, p.c, p.c * 1.03, p.a * (1 - k) * Math.min(1, k * 8 + 0.3));
  }
  S.commit();
  G.commit();
}
const SPK = [2.6, 1.3, 0.35],
  FWC = [
    [2.6, 0.5, 0.3],
    [0.4, 1.3, 2.8],
    [2.6, 1.8, 0.4],
    [0.5, 2.4, 0.8],
    [2.3, 0.6, 2.2],
    [2.4, 2.2, 1.9],
  ];
/* ----- the weather. Rain comes the way it does in the monsoon: towers build, the wind drops, a gust runs ahead, a few fat drops, then the downpour, and it tails off again -----
   rain, sky, cover 0..1, target = where the rain is heading, t = seconds left of this phase, kind = its name. Setting auto = false and a target (the R key, scenes, missions) takes over by hand.
   film = GU.uWet; pool = water standing in puddles; spot = first drops on dry ground; drip = water still running off roofs; open = 1 under the sky, 0 under a roof */
const WX = {
  rain: 0,
  target: 0,
  sky: 0,
  cover: 0,
  auto: true,
  t: 70,
  wet: 1,
  kind: 'clear',
  q: [],
  wind: 0.2,
  flash: 0,
  pool: 0.62,
  spot: 0,
  drip: 0,
  open: 1,
  steam: 0,
};
const WEP = {
  /* what a spell of weather is made of: [name, sky, rain, wind, shortest, longest seconds] */
  fair: [['clear', 0, 0, 0.18, 90, 200]],
  grey: [
    ['grey', 0.86, 0, 0.22, 50, 90],
    ['drizzle', 0.92, 0.16, 0.25, 45, 80],
    ['grey', 0.8, 0, 0.2, 30, 60],
    ['clearing', 0.35, 0, 0.2, 40, 70],
  ],
  shower: [
    ['build', 0.58, 0, 0.1, 30, 50],
    ['first', 0.74, 0.07, 0.62, 10, 16],
    ['rain', 0.88, 0.52, 0.42, 40, 80],
    ['easing', 0.7, 0.08, 0.25, 14, 24],
    ['clearing', 0.35, 0, 0.2, 45, 80],
  ],
  burst: [
    ['build', 0.66, 0, 0.08, 35, 55],
    ['first', 0.82, 0.09, 0.75, 8, 14],
    ['burst', 1, 1, 0.7, 45, 80],
    ['rain', 0.92, 0.45, 0.45, 30, 50],
    ['easing', 0.72, 0.08, 0.25, 15, 25],
    ['clearing', 0.35, 0, 0.2, 45, 80],
  ],
  storm: [
    ['build', 0.72, 0, 0.06, 40, 60],
    ['first', 0.9, 0.1, 0.95, 8, 12],
    ['storm', 1, 0.95, 1, 70, 120],
    ['rain', 0.95, 0.5, 0.55, 35, 60],
    ['easing', 0.75, 0.08, 0.3, 15, 25],
    ['clearing', 0.35, 0, 0.22, 45, 80],
  ],
};
function weatherNext() {
  if (!WX.q.length) {
    const r = fxr(),
      last = WX.ep || 'fair',
      ep = last !== 'fair' ? (r < 0.8 ? 'fair' : 'grey') : r < 0.42 ? 'shower' : r < 0.62 ? 'burst' : r < 0.76 ? 'storm' : 'grey';
    WX.ep = ep;
    WX.q = WEP[ep].slice();
  }
  const [k, sky, rain, wind, a, b] = WX.q.shift();
  WX.kind = k;
  WX.sky = sky;
  WX.target = rain ? clamp(rain * (0.85 + fxr() * 0.3), 0, 1) : 0;
  WX.wind = wind;
  WX.flash = k === 'storm' ? 1 : k === 'burst' ? 0.3 : 0;
  WX.t = (a + fxr() * (b - a)) / (k === 'clear' ? Math.max(0.05, tune.shower_chance) : 1);
  if (k !== 'clear' && tune.shower_chance <= 0) {
    WX.q = [];
    WX.ep = 'grey';
    WX.t = 0;
    WX.target = 0;
  }
}
/* one wind for everything: x, z in metres a second near the ground, g = how gusty this moment is 0..1, s = mean strength 0..1. It blows in from the sea, south-west */
const WIND = { x: 2, z: -1, g: 0, s: 0.2, k: 0.2, a: 0, run: 0 };
function windStep(dt) {
  const t = GU.uTime.value,
    want = WX.auto ? Math.max(WX.wind, WX.rain * 0.5) : 0.2 + 0.5 * WX.rain;
  WIND.s = damp(WIND.s, want, 0.25, dt);
  const n = 0.5 + 0.25 * Math.sin(t * 0.41 + 1) + 0.17 * Math.sin(t * 0.93 + 2.1) + 0.08 * Math.sin(t * 2.3 + 0.4);
  WIND.g = damp(WIND.g, n * n * (3 - 2 * n), 2, dt);
  WIND.a = damp(WIND.a, 0.35 * Math.sin(t * 0.047) + 0.22 * Math.sin(t * 0.13 + 2), 0.4, dt);
  const v = (1.2 + 12.5 * WIND.s) * (0.55 + 0.95 * WIND.g),
    d = 1.1 + WIND.a;
  WIND.x = Math.sin(d) * v;
  WIND.z = -Math.cos(d) * v;
  WIND.k = sat(v / 16);
  WIND.run += v * dt;
  GU.uWind.value.set(WIND.x, WIND.z, WIND.k, WIND.run);
  /* clouds ride a faster wind than we do */ CLD.drift.x -= (3 + WIND.x * 1.4) * dt;
  CLD.drift.y -= (-1.6 + WIND.z * 1.4) * dt;
  GU.uSeaK.value = damp(GU.uSeaK.value, 0.16 + 0.84 * WIND.s, 0.06, dt);
}
function updateWeather(dt) {
  if (WX.auto) {
    WX.t -= dt;
    if (WX.t < 0) weatherNext();
  } else {
    WX.kind = WX.target > 0.8 ? 'burst' : WX.target > 0.02 ? 'rain' : 'clear';
    WX.flash = WX.target > 0.8 ? 0.6 : 0;
  }
  /* a scene that asks for so much cloud keeps it until the weather runs by itself again */ if (WX.cover !== WX.cv) WX.hold = WX.cover;
  if (WX.auto || WX.rain > 0.02) WX.hold = 0;
  WX.cover = WX.cv = Math.max(WX.auto ? WX.sky || 0 : WX.hold || 0, Math.min(1, WX.rain * 1.15));
  const up = WX.target > WX.rain;
  WX.rain = damp(WX.rain, WX.target, WX.auto ? (up ? 0.17 : 0.12) : 0.5, dt);
  if (WX.rain < 0.004 && WX.target === 0) WX.rain = 0;
  const r = WX.rain;
  GU.uRain.value = r;
  windStep(dt);
  dayStep(dt);
  GU.uFogD.value = TODCUR.fogD * (1 + r * 0.5 + r * r * 1.9);
  SND.rain(r);
  waterStep(dt);
  finalPass.uniforms.uRainL.value = r * (PL.on && !(PL.on.S.two || PL.on.type === 'auto') ? 0.55 : 0.9) * WX.open;
  /* sheet lightning in the heavier showers; the setting for fewer flashes dims it */ FX.next -= dt;
  if ((WX.flash > 0 ? r > 0.5 : r > 0.85) && FX.next < 0) {
    FX.next = 9 + (fxr() * 18) / Math.max(0.3, WX.flash || 0.3);
    FX.flash = 1;
    const a = fxr() * TAU,
      e = 0.1 + fxr() * 0.35;
    GU.uFlash.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e), 0);
    FX.far = 1 + fxr() * 2.2;
    SND.thunder(FX.far);
  }
  FX.flash = Math.max(0, FX.flash - dt * 2.6);
  const f = (FX.flash > 0 ? FX.flash * (0.6 + 0.4 * Math.sin(FX.flash * 40)) : 0) * (typeof CONFIG.flashes === 'object' ? tune.flashes : 1);
  GU.uFlash.value.w = f * 1.6;
  ambLight.intensity = 0.3 + f * 2.4;
}
/* ----- monsoon swell bursting over the sea wall near the player ----- */
let waveT = 2;
function updateWaves(dt, x, z) {
  waveT -= dt;
  if (waveT > 0) return;
  waveT = 1.4 + fxr() * 3.2;
  const c = SEAWALL.filter(s => {
    const d = hyp(s.x - x, s.z - z);
    return d > 4 && d < 75;
  });
  if (!c.length) return;
  const s = c[Math.floor(fxr() * c.length)],
    nx = Math.sin(s.yaw),
    nz = Math.cos(s.yaw),
    n = fxr() < 0.25 ? 46 : 20;
  for (let i = 0; i < 5; i++)
    burst(
      'wave',
      s.x + nx * (5 + fxr() * 3) + Math.cos(s.yaw) * (i - 2) * 1.3,
      -1.2,
      s.z + nz * (5 + fxr() * 3) - Math.sin(s.yaw) * (i - 2) * 1.3,
      (n / 5) | 0,
      -nx * 2.2,
      -nz * 2.2,
    );
  SND.wave(s.x, s.z, n > 30 ? 1 : 0.55);
}
/* ----- pigeons, kites ----- */
function buildBirds() {
  const g = new THREE.BufferGeometry(),
    p = [],
    b = [],
    ix = [];
  const q = (a, w) => {
    const i = p.length / 3;
    for (const v of a) {
      p.push(v[0], v[1], v[2]);
      b.push(w);
    }
    ix.push(i, i + 1, i + 2);
    if (a.length > 3) ix.push(i, i + 2, i + 3);
  };
  q(
    [
      [0, 0.02, 0.16],
      [0.045, 0, 0],
      [0, 0.03, -0.05],
      [-0.045, 0, 0],
    ],
    0,
  );
  q(
    [
      [0.045, 0, 0],
      [0.03, 0.01, -0.18],
      [-0.03, 0.01, -0.18],
      [-0.045, 0, 0],
    ],
    0,
  );
  q(
    [
      [0, -0.05, 0.02],
      [0.045, 0, 0],
      [0, 0.02, 0.16],
    ],
    0,
  );
  q(
    [
      [0, -0.05, 0.02],
      [0, 0.02, 0.16],
      [-0.045, 0, 0],
    ],
    0,
  );
  q(
    [
      [0.03, 0.02, 0.07],
      [0.32, 0.02, -0.02],
      [0.26, 0.02, -0.09],
      [0.03, 0.02, -0.07],
    ],
    1,
  );
  q(
    [
      [-0.03, 0.02, 0.07],
      [-0.03, 0.02, -0.07],
      [-0.26, 0.02, -0.09],
      [-0.32, 0.02, -0.02],
    ],
    1,
  );
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('aW', new THREE.Float32BufferAttribute(b, 1));
  g.setIndex(ix);
  const n = 150,
    st = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  st.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iB', st);
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, GU),
    side: THREE.DoubleSide,
    toneMapped: false,
    vertexShader:
      'attribute float aW; attribute vec4 iB; varying vec3 vWPos; varying float vD; uniform float uTime; void main(){ vec3 p=position; float f=sin(uTime*iB.y+iB.z)*iB.x; if(aW>.5){ p.y+=abs(p.x)*f*1.5; p.x*=mix(.25,1.,smoothstep(0.,.3,iB.x)); p.z-=.06*(1.-smoothstep(0.,.3,iB.x)); } vD=iB.w; vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); vWPos=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader:
      GLSL_SHARED +
      'varying float vD; void main(){ vec3 c=mix(vec3(.10,.11,.13),vec3(.30,.31,.34),vD)*(uFogA*2.2+uFogB*.5+lampAt(vWPos.xz)*uLampK*.5); gl_FragColor=vec4(applyHaze(c,vWPos),1.); }',
  });
  const M = new THREE.InstancedMesh(g, m, n);
  M.frustumCulled = false;
  M.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(M);
  FX.birdM = M;
  FX.birdS = st;
  const R = RNG(5);
  const homes = [
    [962, 1388, 17],
    [1010, -470, 9],
    [560, 505, 18],
    [-1420, -2170, 24],
  ];
  for (let i = 0; i < 138; i++) {
    const h = homes[i < 62 ? 0 : i < 82 ? 1 : i < 110 ? 2 : 3],
      a = R() * TAU,
      r = Math.sqrt(R()) * h[2];
    FX.birds.push({
      h,
      x: h[0] + Math.sin(a) * r,
      z: h[1] + Math.cos(a) * r,
      y: CURB,
      yaw: R() * TAU,
      st: 0,
      t: R() * 5,
      ph: R() * 9,
      tone: R(),
    });
  }
  for (let i = 0; i < 12; i++)
    FX.birds.push({
      kite: 1,
      h: [
        [960, 1400],
        [-200, 300],
        [1000, -500],
      ][i % 3],
      r: R.r(25, 80),
      y: R.r(35, 85),
      ph: R() * TAU,
      w: R.r(0.08, 0.16) * (R.b(0.5) ? 1 : -1),
      tone: 0.1,
    });
}
function updateBirds(dt, px, pz) {
  const A = FX.birdM.instanceMatrix.array,
    m = MX[6];
  let k = 0;
  const t = GU.uTime.value,
    vsp = PL.on ? Math.abs(PL.on.v) : PL.sp;
  for (const b of FX.birds) {
    if (b.kite) {
      const a = b.ph + t * b.w,
        x = b.h[0] + Math.sin(a) * b.r,
        z = b.h[1] + Math.cos(a) * b.r;
      if (hyp(x - px, z - pz) > 420) continue;
      mSet(m, x, b.y + Math.sin(t * 0.4 + b.ph) * 4, z, 0, a + (b.w > 0 ? PI / 2 : -PI / 2), b.w > 0 ? -0.35 : 0.35, 3.4);
      A.set(m, k * 16);
      FX.birdS.setXYZW(k++, 0.1, 2.2, b.ph, 0.1);
      continue;
    }
    if (hyp(b.h[0] - px, b.h[1] - pz) > 170) continue;
    b.t -= dt;
    const d = hyp(b.x - px, b.z - pz);
    if (b.st === 0) {
      if (d < 3.4 + vsp * 0.9) {
        b.st = 1;
        b.t = 5 + fxr() * 5;
        const a = Math.atan2(b.x - px, b.z - pz) + (fxr() - 0.5);
        b.vx = Math.sin(a) * 5;
        b.vz = Math.cos(a) * 5;
        b.vy = 3.4 + fxr() * 1.5;
        if (fxr() < 0.2) SND.flap();
      } else if (b.t < 0) {
        b.t = 0.6 + fxr() * 3;
        b.go = fxr() < 0.5;
        b.yaw += (fxr() - 0.5) * 2;
      } else if (b.go) {
        b.x += Math.sin(b.yaw) * 0.35 * dt;
        b.z += Math.cos(b.yaw) * 0.35 * dt;
        if (hyp(b.x - b.h[0], b.z - b.h[1]) > b.h[2]) b.yaw += PI;
      }
    } else {
      const tx = b.h[0] - b.x,
        tz = b.h[1] - b.z;
      b.vx += (-tz * 0.22 + tx * 0.1) * dt;
      b.vz += (tx * 0.22 + tz * 0.1) * dt;
      const s = hyp(b.vx, b.vz);
      if (s > 8) {
        b.vx *= 8 / s;
        b.vz *= 8 / s;
      }
      b.vy = b.t > 0 ? damp(b.vy, (7 - b.y) * 0.5, 1.5, dt) : damp(b.vy, -2.4, 2, dt);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      b.yaw = Math.atan2(b.vx, b.vz);
      if (b.y < CURB) {
        b.y = CURB;
        b.st = 0;
        b.t = 1;
      }
    }
    mSet(m, b.x, b.y + 0.06, b.z, b.st ? -0.15 : Math.sin(t * 5 + b.ph) > 0.6 && !b.go ? 0.7 : 0, b.yaw, 0, 1);
    A.set(m, k * 16);
    FX.birdS.setXYZW(k++, b.st ? 0.55 : 0, 26, b.ph, b.tone);
  }
  FX.birdM.count = k;
  FX.birdM.instanceMatrix.needsUpdate = true;
  FX.birdS.needsUpdate = true;
}
/* ----- harbour launches and fishing boats ----- */
function buildBoats() {
  const mk = kind => {
    const g = new VGB(2500),
      hull = [0x1f5f86, 0xa8362a, 0x2c6b4a][kind % 3];
    g.raw(hull, 0.5);
    const L = kind === 2 ? 3.4 : 5.6,
      W = kind === 2 ? 0.85 : 1.5;
    g.loft([
      { z: -L, w: W * 0.7, b: -0.1, t: 1.0, rs: 0.05, rb: 0.3 },
      { z: -L * 0.6, w: W, b: -0.45, t: 0.9, rs: 0.05, rb: 0.5 },
      { z: 0, w: W, b: -0.5, t: 0.86, rs: 0.05, rb: 0.5 },
      { z: L * 0.55, w: W * 0.8, b: -0.4, t: 1.05, rs: 0.05, rb: 0.4 },
      { z: L * 0.9, w: W * 0.3, b: 0, t: 1.4, rs: 0.05, rb: 0.15 },
      { z: L, w: 0.08, b: 0.5, t: 1.55, rs: 0.03, rb: 0.03 },
    ]);
    g.raw(0xf0e6cf, 0.5);
    for (const s of [-1, 1])
      g.tube(
        [
          [s * W * 0.72, 1.02, -L],
          [s * (W + 0.03), 0.92, -L * 0.6],
          [s * (W + 0.03), 0.88, 0],
          [s * W * 0.83, 1.08, L * 0.55],
          [s * W * 0.3, 1.42, L * 0.9],
        ],
        0.05,
        5,
      );
    g.raw(0x8a6b48, 0.7);
    g.box(-W * 0.85, 0.5, -L * 0.9, W * 0.85, 0.56, L * 0.6);
    if (kind !== 2) {
      g.raw(0xe9e3d2, 0.5);
      for (const z of [-L * 0.8, -L * 0.3, L * 0.25])
        for (const s of [-1, 1])
          g.tube(
            [
              [s * W * 0.8, 0.6, z],
              [s * W * 0.78, 2.3, z],
            ],
            0.035,
            5,
          );
      g.paint(kind ? 0xd9a32c : 0x2f77b5, 0.5);
      g.loft([
        { z: -L * 0.88, w: W * 0.92, b: 2.28, t: 2.4, rs: 0.05, rb: 0.04 },
        { z: L * 0.32, w: W * 0.92, b: 2.28, t: 2.4, rs: 0.05, rb: 0.04 },
      ]);
      g.raw(0x6b4a2c, 0.7);
      for (let i = 0; i < 4; i++) g.box(-W * 0.7, 0.9, -L * 0.7 + i * 1.4, W * 0.7, 0.96, -L * 0.7 + i * 1.4 + 0.35);
      g.light(8, 0xffc070);
      for (let i = 0; i < 5; i++) g.dome(0, 2.16, -L * 0.75 + i * 1.3, 0.05, 0.08, 5, 2);
    } else {
      g.raw(0x5a4632, 0.7);
      g.tube(
        [
          [0, 0.5, 0.4],
          [0, 4.2, 0.2],
        ],
        0.05,
        5,
        0.03,
      );
      g.raw(0x2f6b4a, 0.8);
      g.box(-0.5, 0.56, -2.2, 0.5, 0.85, -1.0);
    }
    return g.geo();
  };
  const R = RNG(77);
  [
    [1046, 1404, 0, 2.2],
    [1058, 1382, 1, 2.1],
    [1062, 1450, 0, 0.8],
    [1036, 1484, 1, 0.5],
    [1075, 1420, 0, 2.6],
    [1096, 1398, 1, 2.4],
    [1088, 1470, 0, 1],
    [1130, 1440, 1, 1.9],
    [1012, 1510, 0, 0.3],
    [1160, 1500, 0, 2.7],
    [-420, -250, 2, 1],
    [-520, -420, 2, 2],
    [-380, 80, 2, 0.4],
    [-760, -700, 2, 1.4],
    [-900, -1100, 2, 2.4],
    [-1300, -1750, 2, 0.9],
    [-640, 500, 2, 2.8],
  ].forEach(([x, z, k, y], i) => {
    FX.bg = FX.bg || {};
    const g = FX.bg[k] || (FX.bg[k] = mk(k)),
      m = new THREE.Mesh(g, MAT.veh);
    m.position.set(x, SEA_Y + 0.25, z);
    m.rotation.y = y;
    m.castShadow = false;
    scene.add(m);
    FX.boats.push({ m, ph: R() * 9, y });
  });
}
/* ----- suburban trains ----- */
function buildTrains() {
  const lines = MAP.rails.map(r => {
      let L = 0;
      const s = [0];
      for (let i = 2; i < r.length; i += 2) {
        L += hyp(r[i] - r[i - 2], r[i + 1] - r[i - 1]);
        s.push(L);
      }
      return { r, s, L };
    }),
    g = new GB(30000);
  const at = (l, t, o) => {
    let i = 1;
    while (i < l.s.length - 1 && l.s[i] < t) i++;
    const k = clamp((t - l.s[i - 1]) / (l.s[i] - l.s[i - 1] || 1), 0, 1),
      a = l.r;
    o.x = lerp(a[i * 2 - 2], a[i * 2], k);
    o.z = lerp(a[i * 2 - 1], a[i * 2 + 1], k);
    const L = l.s[i] - l.s[i - 1] || 1;
    o.dx = (a[i * 2] - a[i * 2 - 2]) / L;
    o.dz = (a[i * 2 + 1] - a[i * 2 - 1]) / L;
    return o;
  };
  FX.railAt = at;
  const A = {},
    B = {};
  for (const l of lines) {
    for (let t = 0; t < l.L - 1; t += 14) {
      at(l, t, A);
      at(l, Math.min(l.L, t + 14), B);
      if ((A.z < -1060 && A.x < 700) || A.z < -1470) continue;
      const w = 1.75;
      g.mat(K.sand, 0x8f857a, 0.8);
      g.quad(
        [A.x + A.dz * w, 0.2, A.z - A.dx * w],
        [B.x + B.dz * w, 0.2, B.z - B.dx * w],
        [B.x - B.dz * w, 0.2, B.z + B.dx * w],
        [A.x - A.dz * w, 0.2, A.z + A.dx * w],
      );
      const rl = o => {
        g.mat(K.metal, 0x9a8f86, 0.3, 0.8);
        const h = 0.34,
          q = 0.04;
        g.quad(
          [A.x + A.dz * (o + q), h, A.z - A.dx * (o + q)],
          [B.x + B.dz * (o + q), h, B.z - B.dx * (o + q)],
          [B.x + B.dz * (o - q), h, B.z - B.dx * (o - q)],
          [A.x + A.dz * (o - q), h, A.z - A.dx * (o - q)],
        );
      };
      rl(0.84);
      rl(-0.84);
      if (Math.round(t / 14) % 4 === 0) {
        g.mat(K.metal, 0x8d9395, 0.5, 0.4);
        g.at(A.x + A.dz * 2.6, 0.1, A.z - A.dx * 2.6, Math.atan2(A.dx, A.dz));
        g.box(-0.09, 0, -0.09, 0.09, 7, 0.09);
        g.box(-2.7, 6.2, -0.04, 0.1, 6.3, 0.04);
        g.at(0, 0, 0, 0);
      }
    }
  }
  const m = new THREE.Mesh(g.geo(), MAT.kit);
  m.receiveShadow = true;
  m.layers.set(LAYER_NOREF);
  scene.add(m);
  /* coach: cream and violet EMU, open doorways, lit inside */ const c = new VGB(4000),
    gl = new VGB(400);
  const H = 10.1,
    W = 1.6;
  c.raw(0xe9e4d8, 0.4);
  c.loft(
    [
      { z: -H, w: W, b: 0.95, t: 3.75, rs: 0.5, rb: 0.06 },
      { z: H, w: W, b: 0.95, t: 3.75, rs: 0.5, rb: 0.06 },
    ],
    3,
  );
  c.raw(0x5b2f86, 0.4);
  for (const s of [-1, 1]) {
    c.box(s * (W + 0.006) - 0.006, 1.05, -H, s * (W + 0.006) + 0.006, 1.75, H);
    c.box(s * (W + 0.006) - 0.006, 2.9, -H, s * (W + 0.006) + 0.006, 3.1, H);
  }
  for (const s of [-1, 1]) {
    c.raw(0x0e0c0a, 0.6);
    for (const z of [-7, -2.4, 2.4, 7]) c.box(s * (W + 0.012) - 0.008, 1.0, z - 0.75, s * (W + 0.012) + 0.008, 2.86, z + 0.75);
    c.light(8, 0xffe9bd);
    for (const z of [-9, -5.4, -4.2, -0.7, 0.7, 4.2, 5.4, 9])
      c.box(s * (W + 0.012) - 0.008, 1.95, z - 0.5, s * (W + 0.012) + 0.008, 2.7, z + 0.5);
    for (const z of [-7, -2.4, 2.4, 7]) c.box(s * (W + 0.02) - 0.008, 2.45, z - 0.7, s * (W + 0.02) + 0.008, 2.8, z + 0.7);
  }
  c.raw(0x23201e, 0.7);
  c.box(-1.2, 0.5, -H + 1, 1.2, 0.95, H - 1);
  for (const z of [-7.4, -5.2, 5.2, 7.4]) for (const s of [-1, 1]) c.axle(s * 0.7, s * 0.88, 0.72, z, 0.42, 10);
  c.raw(0x121417, 0.3);
  for (const d of [-1, 1]) c.box(-1.2, 2.1, d * H - 0.02, 1.2, 3.0, d * H + 0.02);
  const geo = c.geo();
  FX.car = new THREE.InstancedMesh(geo, MAT.veh, 40);
  geo.setAttribute('aState', new THREE.InstancedBufferAttribute(new Float32Array(160).fill(1), 4));
  FX.car.frustumCulled = false;
  FX.car.count = 0;
  FX.car.castShadow = true;
  scene.add(FX.car);
  const W1 = lines.filter(l => l.L > 700).sort((a, b) => b.L - a.L);
  const put = (l, len, sp, ph) => FX.trains.push({ l, n: len, s: 0, sp, ph, dir: 1, v: 0, wait: ph });
  const west = W1.filter(
    l => Math.max(...l.r.filter((v, i) => i & 1)) > -520 && l.r[0] < 900 && Math.min(...l.r.filter((v, i) => i & 1)) < -900,
  );
  if (west[0]) put(west[0], 9, 15, 3);
  if (west[1]) put(west[1], 9, 14, 22);
  const cst = lines.filter(l => l.r[0] > 900 && l.L > 420 && Math.max(...l.r.filter((v, i) => i & 1)) > -640);
  if (cst[0]) put(cst[0], 9, 11, 8);
  if (cst[2]) put(cst[2], 9, 11, 30);
  for (const t of FX.trains) {
    /* usable stretch of line, clear of road crossings */ const l = t.l;
    let a = 0,
      b = l.L;
    const o = {};
    const ok = s => {
      at(l, s, o);
      return !(o.z < -1040 && o.x < 700) && o.z > -1440;
    };
    while (a < l.L && !ok(a)) a += 5;
    while (b > a && !ok(b)) b -= 5;
    t.a = a + 1;
    t.b = b - 1;
    t.s = t.a + t.n * 20.6;
    if (t.b - t.a < t.n * 20.6 + 60) t.n = Math.max(3, Math.floor(((t.b - t.a) / 20.6) * 0.55));
    t.s = t.a + t.n * 20.6;
  }
}
const _tr = {},
  _tr2 = {};
function updateTrains(dt, px, pz) {
  let k = 0;
  const A = FX.car.instanceMatrix.array,
    m = MX[7];
  for (const t of FX.trains) {
    const len = t.n * 20.6;
    if (t.wait > 0) {
      t.wait -= dt;
      t.v = 0;
    } else {
      const rem = t.dir > 0 ? t.b - t.s : t.s - len - t.a,
        tv = Math.min(t.sp, Math.sqrt(Math.max(0, rem) * 1.4));
      t.v = Math.min(tv, t.v + 0.8 * dt);
      t.s += t.dir * t.v * dt;
      if (rem < 0.6) {
        t.dir *= -1;
        t.wait = 10 + fxr() * 10;
        if (hyp(_tr.x - px, _tr.z - pz) < 300) SND.train();
      }
    }
    for (let c = 0; c < t.n; c++) {
      const s = t.s - 10.3 - c * 20.6;
      FX.railAt(t.l, s - 7, _tr2);
      FX.railAt(t.l, s + 7, _tr);
      const x = (_tr.x + _tr2.x) / 2,
        z = (_tr.z + _tr2.z) / 2;
      if (hyp(x - px, z - pz) > 900 || k >= 40) continue;
      mSet(m, x, 0.34 - 0.3, z, 0, Math.atan2(_tr.x - _tr2.x, _tr.z - _tr2.z), 0);
      A.set(m, k++ * 16);
    }
  }
  FX.car.count = k;
  FX.car.instanceMatrix.needsUpdate = true;
}
function updateBoats() {
  const t = GU.uTime.value;
  for (const b of FX.boats) {
    b.m.position.y = SEA_Y + 0.22 + Math.sin(t * 0.9 + b.ph) * 0.16;
    b.m.rotation.set(Math.sin(t * 0.8 + b.ph) * 0.05, b.y + Math.sin(t * 0.2 + b.ph) * 0.1, Math.sin(t * 1.1 + b.ph * 2) * 0.07);
  }
}
let steamT = 0;
function updateSteam(dt, x, z) {
  steamT -= dt;
  if (steamT > 0) return;
  steamT = 0.22;
  for (const t of TAPRIS)
    if (hyp(t.x - x, t.z - z) < 24 && (!t.o || RASTA.open(t.o))) {
      const s = t.st || [-0.48, 1.45, 0],
        c = Math.cos(t.yaw),
        n = Math.sin(t.yaw);
      burst('steam', t.x + s[0] * c + s[2] * n, CURB + s[1], t.z - s[0] * n + s[2] * c, 1);
    }
}
function buildFX() {
  TEX.smoke = makeSmoke();
  FX.soft = new SoftSprites(500);
  FX.spark = new Glows(500, { dynamic: true });
  FX.spark.mesh.layers.set(LAYER_DYN);
  scene.add(FX.spark.mesh);
  buildRain();
  buildWater();
  buildBirds();
  buildBoats();
  buildTrains();
}
