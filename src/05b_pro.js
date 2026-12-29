/* ============================================================
   05b  HIGH-END LIGHTING: live street reflections, ambient occlusion, real headlamp
   ============================================================ */

/* ---- a cube camera rides along at bonnet height; one face per frame, then filtered for every roughness ---- */
const PROBE = { rt: null, cam: null, out: null, face: 0, mats: [], size: 0 };
function probeSetup() {
  const n = [0, 128, 256, 512][Q.level];
  if (PROBE.size === n) return;
  PROBE.size = n;
  PROBE.off = 0;
  PROBE.n = 0;
  PROBE.on = false;
  PROBE.good = PROBE.bad = 0;
  if (PROBE.rt) {
    PROBE.rt.dispose();
    PROBE.rt = null;
  }
  if (PROBE.out) {
    PROBE.out.dispose();
    PROBE.out = null;
  }
  PROBE.face = 0;
  for (const m of PROBE.mats)
    if (m.envMap) {
      m.envMap = null;
      m.needsUpdate = true;
    }
  if (!n) return;
  PROBE.rt = new THREE.WebGLCubeRenderTarget(n, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter });
  PROBE.cam = new THREE.CubeCamera(0.3, 900, PROBE.rt);
  PROBE.cam.coordinateSystem = renderer.coordinateSystem;
  PROBE.cam.updateCoordinateSystem();
  for (const c of PROBE.cam.children) {
    c.layers.set(0);
    c.layers.enable(LAYER_NOREF);
  }
}
const _pd = new C3();
/* One broken value (not a number) in the mirror picture would be spread over all of it by the filter, and everything that takes its light from there turns black:
   that happened to every person and vehicle on a Mac. So the filter reads the picture through a sieve, and the result is looked at now and then: if it is broken
   all the same, people and vehicles take their light from the sky picture instead, like the houses do */
function probeSieve() {
  if (PROBE.sieve || !pmrem.compileCubemapShader) return;
  PROBE.sieve = 1;
  try {
    pmrem.compileCubemapShader();
    const m = pmrem._cubemapMaterial,
      a = 'gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );';
    if (m && m.fragmentShader.includes(a)) {
      m.fragmentShader = m.fragmentShader.replace(
        a,
        'vec4 q_ = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) ); gl_FragColor = vec4( min( max( q_.rgb, vec3( 0. ) ), vec3( 3e4 ) ), 1. );',
      );
      m.needsUpdate = true;
    } else console.warn('mirror sieve not applied');
  } catch (e) {
    console.warn('mirror sieve', e.message);
  }
}
const halfBad = v => (v & 0x7c00) === 0x7c00;
function readHalf(rt, x, y, w, h, then) {
  if (!renderer.readRenderTargetPixelsAsync) return;
  const b = new Uint16Array(w * h * 4),
    gl = renderer.getContext();
  try {
    renderer
      .readRenderTargetPixelsAsync(rt, x, y, w, h, b)
      .then(() => then(b))
      .catch(() => {});
  } catch (e) {}
  if (gl.PIXEL_PACK_BUFFER) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
}
function probeLook() {
  const S = PROBE.size,
    t = PROBE.out;
  if (!t || typeof renderer.readRenderTargetPixelsAsync !== 'function') return;
  /* the two roughest layers: there every face of the picture has been mixed in */ for (const k of [4, 6])
    readHalf(t, 48 * k + 4, 4 * (S - 16) + 4, 24, 16, b => {
      let n = 0,
        sum = 0;
      for (let i = 0; i < b.length; i++) {
        if (i % 4 === 3) continue;
        if (halfBad(b[i])) n++;
        else sum += b[i] ? 1 : 0;
      }
      PROBE.seen = [n, sum];
      if (PROBE.off || t !== PROBE.out) return;
      if (!n) {
        if (sum > 200 && ++PROBE.good >= 2) probeUse(true);
        return;
      }
      PROBE.good = 0;
      probeUse(false);
      console.warn('The mirror picture holds broken values (' + n + '). People and vehicles use the light of the sky.');
      if (++PROBE.bad >= 2) {
        PROBE.off = 1;
        PROBE.hunt = 1;
      }
    });
}
/* the mirror picture lights people and vehicles only after it has been found clean twice; until then, and if it ever breaks, the sky does */
function probeUse(on) {
  if (!!PROBE.on === on) return;
  PROBE.on = on;
  for (const m of PROBE.mats) {
    m.envMap = on ? PROBE.out.texture : null;
    m.needsUpdate = true;
  }
}
/* which surface makes the broken value? Each material alone, very small, once, only after it has happened. The answer stands in the pause menu */
function probeHunt() {
  PROBE.hunt = 0;
  const G = new Map(),
    all = [];
  scene.traverse(o => {
    if (o.visible && (o.isMesh || o.isPoints || o.isLine) && o.layers.mask & (1 | (1 << LAYER_NOREF))) {
      all.push(o);
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      let a = G.get(m);
      if (!a) G.set(m, (a = []));
      a.push(o);
    }
  });
  const nameOf = m => {
      for (const k in MAT) if (MAT[k] === m) return k;
      if (skyMesh && m === skyMesh.material) return 'sky';
      if (seaMesh && m === seaMesh.material) return 'sea';
      return m.name || (m.customProgramCacheKey ? String(m.customProgramCacheKey()).slice(0, 14) : m.type);
    },
    S = 64,
    rt = new THREE.WebGLCubeRenderTarget(S, { type: THREE.HalfFloatType, generateMipmaps: false }),
    C = new THREE.CubeCamera(0.3, 900, rt),
    bad = [];
  C.coordinateSystem = renderer.coordinateSystem;
  C.updateCoordinateSystem();
  C.position.copy(PROBE.cam.position);
  C.updateMatrixWorld(true);
  for (const c of C.children) {
    c.layers.set(0);
    c.layers.enable(LAYER_NOREF);
  }
  const on = GU.uReflOn.value;
  GU.uReflOn.value = 0;
  for (const o of all) o.visible = false;
  const gl = renderer.getContext(),
    buf = new Uint16Array(S * S * 4);
  for (const [m, L] of G) {
    for (const o of L) o.visible = true;
    let n = 0;
    for (let f = 0; f < 6; f++) {
      renderer.setRenderTarget(rt, f);
      renderer.clear();
      renderer.render(scene, C.children[f]);
      try {
        gl.readPixels(0, 0, S, S, gl.RGBA, gl.HALF_FLOAT, buf);
        for (let i = 0; i < buf.length; i++) if (halfBad(buf[i])) n++;
      } catch (e) {}
    }
    if (n) bad.push(nameOf(m) + ' ' + n);
    for (const o of L) o.visible = false;
  }
  for (const o of all) o.visible = true;
  renderer.setRenderTarget(null);
  GU.uReflOn.value = on;
  rt.dispose();
  PROBE.note = bad.length ? 'mirror off: ' + bad.slice(0, 6).join(', ') : 'mirror off: cause not found';
  console.warn(PROBE.note);
}
function probeStep(x, y, z, all) {
  if (PROBE.hunt && PROBE.cam) probeHunt();
  if (!PROBE.rt || PROBE.off) return;
  probeSieve();
  const C = PROBE.cam;
  let k = all ? 6 : Q.level > 2 ? 2 : 1;
  const on = GU.uReflOn.value,
    tx = GU.uReflect.value,
    sd = _pd.copy(GU.uDisc.value);
  GU.uReflOn.value = 0;
  GU.uReflect.value = TEX.black;
  GU.uDisc.value.setRGB(0, 0, 0);
  /* the sun already shines on the paint as a lamp */ cullCity(x, z, 0.42);
  while (k-- > 0) {
    if (PROBE.face === 0) {
      C.position.set(x, y, z);
      C.updateMatrixWorld(true);
    }
    renderer.setRenderTarget(PROBE.rt, PROBE.face);
    renderer.clear();
    renderer.render(scene, C.children[PROBE.face]);
    if (++PROBE.face === 6) {
      PROBE.face = 0;
      const fresh = !PROBE.out;
      PROBE.out = pmrem.fromCubemap(PROBE.rt.texture, PROBE.out);
      PROBE.n = (PROBE.n || 0) + 1;
      if (PROBE.n < 6 || PROBE.n % 40 === 0) probeLook();
      if (fresh && window.TESTING && !PROBE.on) probeUse(true);
    }
  }
  renderer.setRenderTarget(null);
  cullCity(camera.position.x, camera.position.z, 1);
  GU.uReflOn.value = on;
  GU.uReflect.value = tx;
  GU.uDisc.value.copy(sd);
  for (const m of PROBE.mats) m.envMapIntensity = TODCUR.env * (m.userData.env || 1);
}
/* ---- ambient occlusion from the depth buffer: horizon search at half size, two edge-aware blurs, multiplied before bloom ---- */
const AO_COMMON = `precision highp float; varying vec2 vU; uniform sampler2D tD; uniform vec2 uR,uP; uniform float uN,uF; float lz(vec2 u){ return uN*uF/(uF-texture2D(tD,u).x*(uF-uN)); } vec3 vp(vec2 u){ float z=lz(u); return vec3((u*2.-1.)*uP*z,-z); }`;
class AOPass {
  constructor(w, h, dirs, steps) {
    this.enabled = true;
    this.needsSwap = false;
    this.renderToScreen = false;
    this.clear = false;
    const W = Math.max(2, w >> 1),
      H = Math.max(2, h >> 1),
      rt = () =>
        new THREE.WebGLRenderTarget(W, H, {
          type: THREE.HalfFloatType,
          depthBuffer: false,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
        });
    this.a = rt();
    this.b = rt();
    this.sc = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.q.frustumCulled = false;
    this.sc.add(this.q);
    const u = (this.u = {
      tD: { value: null },
      tA: { value: null },
      uR: { value: new THREE.Vector2(1 / w, 1 / h) },
      uH: { value: new THREE.Vector2(1 / W, 1 / H) },
      uP: { value: new THREE.Vector2() },
      uN: { value: 0.1 },
      uF: { value: 1000 },
      uDir: { value: new THREE.Vector2() },
      uK: { value: 1 },
    });
    const mk = (fs, o = {}) =>
      new THREE.ShaderMaterial(
        Object.assign(
          {
            uniforms: u,
            vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
            fragmentShader: AO_COMMON + fs,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
          },
          o,
        ),
      );
    this.mA =
      mk(`uniform vec2 uH; void main(){ vec2 u0=(floor(vU/uR-.25)+.5)*uR; vec3 P=vp(u0); float z=-P.z; if(z>240.){ gl_FragColor=vec4(1.,z,0.,1.); return; }
 vec2 dx=vec2(uR.x,0.),dy=vec2(0.,uR.y); vec3 l=P-vp(u0-dx),r=vp(u0+dx)-P,b=P-vp(u0-dy),t=vp(u0+dy)-P; vec3 N=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
 float R=1.5,rad=clamp(R/(z*uP.y)*.5,uH.y*3.,.16),n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),n2=fract(n*7.13+.37),o=0.; vec2 asp=vec2(uP.y/uP.x,1.);
 for(int i=0;i<${dirs};i++){ float a=(float(i)+n)*${((2 * Math.PI) / dirs).toFixed(6)}; vec2 d=vec2(cos(a),sin(a))*asp*rad; for(int j=0;j<${steps};j++){ float s=(float(j)+n2+.15)/${steps}.; s*=.35+.65*s; vec2 w=(floor((u0+d*s)/uR)+.5)*uR; if(w.x<.001||w.y<.001||w.x>.999||w.y>.999) continue; vec3 D=vp(w)-P; float q=dot(D,D); o+=max(0.,dot(N,D)*inversesqrt(q+1e-5)-.09)*max(0.,1.-q/(R*R)); } }
 float ao=clamp(1.-o*${(4.2 / (dirs * steps)).toFixed(5)},0.,1.); gl_FragColor=vec4(ao*ao*(1.6-.6*ao),z,0.,1.); }`);
    this.mB = mk(
      `uniform sampler2D tA; uniform vec2 uDir; void main(){ vec4 c=texture2D(tA,vU); float s=c.x*.22,w=.22,k=1./(.06+c.y*.018); for(int i=1;i<5;i++){ float g=exp(-float(i*i)*.11)*.2; for(int e=-1;e<2;e+=2){ vec4 q=texture2D(tA,vU+uDir*float(i*e)); float t=g*exp(-abs(q.y-c.y)*k); s+=q.x*t; w+=t; } } gl_FragColor=vec4(s/w,c.y,0.,1.); }`,
    );
    this.mC = mk(
      `uniform sampler2D tA; uniform vec2 uH; uniform float uK; void main(){ float z=lz(vU),s=0.,w=0.,k=1./(.05+z*.02); for(int i=0;i<4;i++){ vec2 o=(vec2(mod(float(i),2.),floor(float(i)*.5))-.5)*uH; vec4 q=texture2D(tA,vU+o); float t=exp(-abs(q.y-z)*k)+1e-4; s+=q.x*t; w+=t; } float ao=mix(1.,s/w,uK*(1.-smoothstep(70.,230.,z))); gl_FragColor=vec4(pow(vec3(ao),vec3(1.,1.04,1.10)),1.); }`,
      {
        transparent: true,
        blending: THREE.CustomBlending,
        blendEquation: THREE.AddEquation,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.SrcColorFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.OneFactor,
      },
    );
  }
  draw(r, m, t) {
    this.q.material = m;
    r.setRenderTarget(t);
    r.render(this.sc, this.cam);
  }
  render(r, wb, rb) {
    if (!rb.depthTexture) return;
    const u = this.u,
      ac = r.autoClear,
      su = r.shadowMap.needsUpdate;
    r.autoClear = false;
    r.shadowMap.needsUpdate = false;
    u.tD.value = rb.depthTexture;
    u.uN.value = camera.near;
    u.uF.value = camera.far;
    const t = Math.tan((camera.fov * PI) / 360);
    u.uP.value.set(t * camera.aspect, t);
    this.draw(r, this.mA, this.a);
    u.tA.value = this.a.texture;
    u.uDir.value.set(u.uH.value.x, 0);
    this.draw(r, this.mB, this.b);
    u.tA.value = this.b.texture;
    u.uDir.value.set(0, u.uH.value.y);
    this.draw(r, this.mB, this.a);
    u.tA.value = this.a.texture;
    this.draw(r, this.mC, rb);
    r.autoClear = ac;
    r.shadowMap.needsUpdate = su;
  }
  setSize() {}
  dispose() {
    this.a.dispose();
    this.b.dispose();
    this.mA.dispose();
    this.mB.dispose();
    this.mC.dispose();
    this.q.geometry.dispose();
  }
}
/* ---- the headlamps of the vehicle you drive light walls, people and traffic ahead ---- */
let headSpot = null;
function headSetup() {
  const on = Q.level >= 2;
  if (on && !headSpot) {
    headSpot = new THREE.SpotLight(0xffe6c2, 0, 70, 0.52, 0.8, 1.55);
    headSpot.shadow.mapSize.set(1024, 1024);
    headSpot.shadow.camera.near = 0.6;
    headSpot.shadow.camera.far = 60;
    headSpot.shadow.bias = -0.002;
    headSpot.shadow.normalBias = 0.05;
    scene.add(headSpot, headSpot.target);
  }
  if (headSpot) {
    headSpot.visible = on;
    headSpot.castShadow = Q.level > 2;
  }
}
function headStep() {
  if (!headSpot || !headSpot.visible) return;
  const v = PL.on;
  if (!v || (v.lights ?? 1) < 0.1 || v.dead || lampsOut(v)) {
    headSpot.intensity = 0;
    return;
  }
  const s = Math.sin(v.yaw),
    c = Math.cos(v.yaw),
    S = v.S,
    h = S.head[0][1];
  headSpot.position.set(v.x + s * (S.hl + 0.12), v.y + h, v.z + c * (S.hl + 0.12));
  headSpot.target.position.set(v.x + s * (S.hl + 16), v.y + h - 0.75, v.z + c * (S.hl + 16));
  headSpot.intensity = (S.two ? 26 : 44) * TODCUR.beam;
}
function proSetup() {
  probeSetup();
  headSetup();
  cloudSetup();
}
/* ---- eye adaptation: the camera opens up a little when buildings hide the low sun ---- */
const EYE = { t: 0, a: 1, w: 1 };
function eyeStep(dt) {
  EYE.t -= dt;
  if (EYE.t < 0) {
    EYE.t = 0.3;
    const p = TODCUR,
      sh = p.shade || 1;
    let hid = 0;
    if (sh > 1) {
      const x = camera.position.x,
        z = camera.position.z,
        S = GU.uSun.value,
        l = hyp(S.x, S.z) || 1,
        dx = S.x / l,
        dz = S.z / l,
        tn = S.y / l;
      for (let s = 5; s < 150 && !hid; s += 5)
        for (const i of solidsNear(x + dx * s, z + dz * s, 1.2))
          if (SOLID.h[i] > camera.position.y + s * tn + 1) {
            hid = 1;
            break;
          }
    }
    /* under a roof by day the eye opens further: WX.open comes from the roof map in 16g_water.js */ EYE.w =
      (hid ? sh : 1) * (1 + 0.3 * (1 - WX.open) * sat(TODCUR.sunI / 3));
  }
  EYE.a = damp(EYE.a, EYE.w, 1.1, dt);
  finalPass.uniforms.toneMappingExposure.value = TODCUR.exp * EYE.a;
}
