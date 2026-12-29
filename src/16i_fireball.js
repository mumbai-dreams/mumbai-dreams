/* ============================================================
   16i  FIRE AND SMOKE WITH VOLUME. A blast is a few dozen round clouds ("puffs"); every one is marched through on the graphics card, so it has
        depth, creases and an inside that is hotter than its skin. White-yellow, orange, dark red, then soot that really darkens what is behind it.
        They are drawn into a picture of half the size that knows the depth of the scene (so nothing is cut off hard by road or wall), laid over the
        finished street before the halo, and once more, coarser, into the puddle mirror. Nothing is drawn, sorted or sent while nothing burns
        BLZ.burst(x, y, z, { size, wet, dirs })       the ball, the dust ring, flying fire
        BLZ.fire(key, { x, y, z, yaw, hw, hl, h, k, smoke, size })   keeps something burning: call it every step, k = 0..1. Stops by itself when no longer called
        BLZ.light(i, x, y, z, r, g, b)                light from fire on walls, road, people and vehicles: every material made by patch() feels it
        BLZ.puff({...})                               a single cloud: dust, steam, smoke
        How it moves and what it does to anybody is not decided here: see 15m_blast.js
   ============================================================ */
/* ---------- fire light: three lamps without a lamp. Added once to the shared shader, costs one comparison while nothing burns ---------- */
const BLZU = {
  uBlN: { value: 0 },
  uBlP: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
  uBlC: { value: [new V3(), new V3(), new V3()] },
};
const GLSL_BLZ = /* glsl */ `uniform float uBlN; uniform vec4 uBlP[3]; uniform vec3 uBlC[3];
vec3 blzLight(vec3 p,vec3 n){ vec3 s=vec3(0.); if(uBlN<.5) return s; for(int i=0;i<3;i++){ if(float(i)>=uBlN) break; vec3 q=uBlP[i].xyz-p; float d=dot(q,q); s+=uBlC[i]*max(0.,.22+.78*dot(n,q)*inversesqrt(d+.05))/(1.+d*max(uBlP[i].w,.001)); } return min(max(s,vec3(0.)),vec3(400.)); }
`;
{
  const pt = patch;
  patch = function (mat, key, o) {
    const m = pt(mat, key, o),
      f = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      f.call(m, s, r);
      const a = 'irradiance+=lmp_+uBnc*(.5-.42*wN_.y);';
      if (!s.fragmentShader.includes(a)) return;
      Object.assign(s.uniforms, BLZU);
      s.fragmentShader = s.fragmentShader
        .replace(a, a + ' irradiance+=blzLight(vWPos,wN_);')
        .replace('void main() {', GLSL_BLZ + 'void main() {');
    };
    return m;
  };
}

const BLZ = (() => {
  const CAP = [90, 170, 260, 340],
    P = [],
    POOL = [],
    TH = [],
    BITS = [],
    LATER = [],
    FIRES = new Map(),
    D = {
      n: 0,
      tex: null,
      on: false,
      sun: new V3(),
      amT: new V3(),
      amB: new V3(),
      pass: null,
      mir: null,
      geo: null,
      A: [],
      t: 0,
      quiet: 9,
    };
  /* ---------- a small cube of noise that repeats. r: heaped lumps of three sizes, g: slow drift (heat), b: the same again, a: fine lumps ---------- */
  function cube(S) {
    const n = S * S * S,
      d = new Uint8Array(n * 4),
      R = RNG(4711),
      lay = (c, inv) => {
        const q = new Float32Array(c * c * c * 3).map(() => R()),
          o = new Float32Array(n),
          k = c / S;
        let j = 0;
        for (let z = 0; z < S; z++)
          for (let y = 0; y < S; y++)
            for (let x = 0; x < S; x++) {
              const px = (x + 0.5) * k,
                py = (y + 0.5) * k,
                pz = (z + 0.5) * k,
                ix = px | 0,
                iy = py | 0,
                iz = pz | 0;
              let m = 9;
              for (let a = -1; a < 2; a++) {
                const cz = ((iz + a + c) % c) * c * c,
                  wz = iz + a - pz;
                for (let b = -1; b < 2; b++) {
                  const cy = cz + ((iy + b + c) % c) * c,
                    wy = iy + b - py;
                  for (let e = -1; e < 2; e++) {
                    const i = (cy + ((ix + e + c) % c)) * 3,
                      dx = ix + e + q[i] - px,
                      dy = wy + q[i + 1],
                      dz = wz + q[i + 2],
                      l = dx * dx + dy * dy + dz * dz;
                    if (l < m) m = l;
                  }
                }
              }
              o[j++] = Math.max(0, 1 - Math.sqrt(m) * inv);
            }
        return o;
      };
    const val = c => {
      const q = new Float32Array(c * c * c).map(() => R()),
        o = new Float32Array(n),
        k = c / S,
        s = v => v * v * (3 - 2 * v);
      let j = 0;
      for (let z = 0; z < S; z++)
        for (let y = 0; y < S; y++)
          for (let x = 0; x < S; x++) {
            const X = x * k,
              Y = y * k,
              Z = z * k,
              a = X | 0,
              b = Y | 0,
              e = Z | 0,
              u = s(X - a),
              v = s(Y - b),
              w = s(Z - e),
              a1 = (a + 1) % c,
              b1 = ((b + 1) % c) * c,
              e1 = ((e + 1) % c) * c * c,
              b0 = b * c,
              e0 = e * c * c;
            o[j++] = lerp(
              lerp(lerp(q[a + b0 + e0], q[a1 + b0 + e0], u), lerp(q[a + b1 + e0], q[a1 + b1 + e0], u), v),
              lerp(lerp(q[a + b0 + e1], q[a1 + b0 + e1], u), lerp(q[a + b1 + e1], q[a1 + b1 + e1], u), v),
              w,
            );
          }
      return o;
    };
    const a = lay(4, 1.05),
      b = lay(8, 1.05),
      e = lay(16, 1.0),
      f = val(4),
      g = val(9),
      h = val(5),
      i2 = val(11);
    for (let i = 0; i < n; i++) {
      d[i * 4] = 255 * sat((a[i] * 0.56 + b[i] * 0.29 + e[i] * 0.15) * 1.55 - 0.12);
      d[i * 4 + 1] = 255 * sat((f[i] * 0.62 + g[i] * 0.38 - 0.5) * 1.7 + 0.5);
      d[i * 4 + 2] = 255 * sat((h[i] * 0.62 + i2[i] * 0.38 - 0.5) * 1.7 + 0.5);
      d[i * 4 + 3] = 255 * sat((b[i] * 0.6 + e[i] * 0.4) * 1.5 - 0.1);
    }
    return d;
  }
  /* ---------- the shader. One quad per puff, turned to the eye and just as big as the ball inside it; the ball is walked through in a few steps ---------- */
  const VS =
    'attribute vec4 iA,iB,iC,iD,iE; ' +
    /* glsl */ `uniform vec4 uBlP[3]; uniform vec3 uBlC[3]; uniform float uBlN,uTexK; flat varying vec4 vA,vB,vC,vD,vE; flat varying vec3 vG,vGd; flat varying float vL; varying vec3 vP,vWPos;
vec3 sn(vec3 v){ return v*inversesqrt(max(dot(v,v),1e-8)); }
void main(){ vec3 c=iA.xyz,V=cameraPosition-c; float d=length(V+vec3(0.,1e-4,0.)),r=max(iA.w,.01),R=r*max(1.,iB.w); vA=iA; vB=iB; vC=iC; vD=iD; vE=iE; vWPos=c;
 /* how much fire shines on this puff, and from where */ vG=vec3(0.); vGd=vec3(0.,-1e-3,0.); for(int i=0;i<3;i++){ if(float(i)>=uBlN) break; vec3 q=uBlP[i].xyz-c; float e=dot(q,q); vec3 l=uBlC[i]/(1.+e*max(uBlP[i].w,.001)); vG+=l; vGd+=sn(q)*(l.r+l.g); } vGd=sn(vGd);
 vL=clamp(log2(max(1e-3,d*uTexK/r)),0.,8.);
 if(d<R*1.3){ /* the eye is in it or close to it: the whole picture */ vP=cameraPosition+transpose(mat3(viewMatrix))*vec3(position.x/max(1e-3,projectionMatrix[0][0]),position.y/max(1e-3,projectionMatrix[1][1]),-1.); gl_Position=vec4(position.xy,.0,1.); return; }
 vec3 f=V/d,x=sn(cross(abs(f.y)<.985?vec3(0.,1.,0.):vec3(1.,0.,0.),f)),y=cross(f,x); float k=1.03*inversesqrt(max(.05,1.-R*R/(d*d))); vP=c+x*position.x*(iB.w>1.?r:R)*k+y*position.y*R*k; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
  const FS = steps =>
    GLSL_SHARED +
    /* glsl */ `
uniform highp sampler3D uN3; uniform highp sampler2D tD; uniform vec4 uCam; uniform vec2 uPx; uniform vec3 uFwd,uSunL,uAmT,uAmB; uniform float uEm;
flat varying vec4 vA,vB,vC,vD,vE; flat varying vec3 vG,vGd; flat varying float vL; varying vec3 vP;
vec3 qr(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
/* glowing soot: dull red, orange, yellow, and nearly white where it is hottest */
vec3 glowing(float h){ return vec3(1.,.085,.006)*(smoothstep(.16,.50,h)*.95)+vec3(1.,.27,.018)*(smoothstep(.38,.86,h)*1.9)+vec3(1.,.52,.09)*(smoothstep(.78,1.25,h)*3.2)+vec3(1.,.80,.40)*(smoothstep(1.2,1.8,h)*9.)+vec3(1.,.94,.80)*(smoothstep(1.7,2.2,h)*26.); }
void main(){
 vec3 rd=vP-cameraPosition; rd*=inversesqrt(max(dot(rd,rd),1e-8)); vec3 s=1./(max(vA.w,.01)*vec3(1.,max(vB.w,.1),1.)),o=(cameraPosition-vA.xyz)*s,e=rd*s; float a=max(dot(e,e),1e-8),b=dot(o,e),h=b*b-a*(dot(o,o)-1.); if(h<=0.) discard; h=sqrt(max(h,0.)); float t0=max((-b-h)/a,.12),t1=(-b+h)/a,wall=1e5;
#ifdef FWD
 if(cameraPosition.y<0.) t0=max(t0,-cameraPosition.y/max(rd.y,1e-3));
#else
 { float z=texture2D(tD,gl_FragCoord.xy*uPx).x; wall=uCam.x*uCam.y/max(1e-3,uCam.y-clamp(z,0.,1.)*(uCam.y-uCam.x))/max(.05,dot(rd,uFwd)); t1=min(t1,wall); }
#endif
 if(t1<=t0) discard;
 float st=(t1-t0)/${steps}.,t=t0+st*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uCam.w),T=1.,up=vE.z*uTime; vec3 col=vec3(0.),sd=vec3(vB.z,fract(vB.z*7.13),fract(vB.z*3.71));
 for(int i=0;i<${steps};i++){ vec3 q=o+e*t; float R=length(q);
  if(R<1.){ vec3 w=q*vec3(1.,vB.w,1.); w.y-=up; vec3 u=qr(vC,w); vec4 n=textureLod(uN3,u*.27+sd,vL-1.9),m=textureLod(uN3,u*.94+sd.yzx,vL-.1); float bl=n.r*.62+m.r*.38;
   /* no puff is round: the slow noise pulls it out of shape first. A flame is torn towards its tip */ R=length(q+(vec3(n.g,n.b,m.b)-.5)*.62*min(1.,2.2*(1.-R)))+.06; float er=vD.w*(vE.z>0.?.55+.85*smoothstep(-.75,.75,q.y):1.),dd=1.-er*(1.-bl)-R;
   if(dd>0.){ float den=max(vB.y,0.)*smoothstep(0.,max(vE.y,.02),dd)*smoothstep(.10,1.3,t)*smoothstep(0.,.45,wall-t),ab=clamp(1.-exp(-den*st),0.,1.);
    /* hot inside, cool outside: you look into the heat through the creases */ float ht=vB.x*(.30+.70*smoothstep(0.,.40,dd)+.55*(1.-R)-.25*smoothstep(.45,.85,m.r)*(1.-smoothstep(0.,.3,dd)))*(.45+1.1*n.g);
    vec3 N=q/max(length(q),.05); float cr=.30+.70*smoothstep(.25,.80,bl); vec3 c=vD.rgb*(uSunL*vE.x*cr*smoothstep(-.35,1.,dot(N,uSun)+(bl-.55)*.9)+mix(uAmB,uAmT,.5+.5*N.y)*cr+vG*(.18+.82*max(0.,dot(N,vGd)))*(.5+.5*bl));
    col+=T*ab*(c+glowing(ht)*uEm); T*=1.-ab; if(T<.02) break; } }
  t+=st; }
 float al=clamp(1.-T,0.,1.); if(al<.004) discard; gl_FragColor=vec4(min(max(applyHaze(min(max(col,vec3(0.)),vec3(3e3))/max(al,.004),vA.xyz)*al,vec3(0.)),vec3(3e3)),al); }`;
  const PREM = {
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  };
  const U = {
    uN3: { value: null },
    tD: { value: null },
    uCam: { value: new THREE.Vector4(0.12, 5200, 0, 0) },
    uPx: { value: new THREE.Vector2(1, 1) },
    uFwd: { value: new V3() },
    uSunL: { value: D.sun },
    uAmT: { value: D.amT },
    uAmB: { value: D.amB },
    uTexK: { value: 0.1 },
    uEm: { value: 1 },
  };
  function build() {
    const S = Q.level ? 64 : 48,
      t = (U.uN3.value = new THREE.Data3DTexture(cube(S), S, S, S));
    t.format = THREE.RGBAFormat;
    t.type = THREE.UnsignedByteType;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
    t.generateMipmaps = true;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    const g = (D.geo = new THREE.InstancedBufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    D.A = ['iA', 'iB', 'iC', 'iD', 'iE'].map(k => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(CAP[3] * 4), 4);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(k, a);
      return a;
    });
    g.instanceCount = 0;
    const mk = (fwd, st) => {
      const m = new THREE.Mesh(
        g,
        new THREE.ShaderMaterial(
          Object.assign(
            {
              uniforms: Object.assign({}, GU, BLZU, U),
              defines: fwd ? { FWD: 1 } : {},
              vertexShader: VS,
              fragmentShader: FS(st),
              depthTest: !!fwd,
            },
            PREM,
          ),
        ),
      );
      m.frustumCulled = false;
      return m;
    };
    D.vol = mk(0, [6, 9, 12, 16][Q.level]);
    D.sc = new THREE.Scene();
    D.sc.add(D.vol);
    D.sc.matrixWorldAutoUpdate = false;
    D.mir = mk(1, 5);
    D.mir.layers.set(LAYER_DYN);
    D.mir.visible = false;
    D.mir.renderOrder = 91;
    scene.add(D.mir);
  }
  /* ---------- the pass: half-size picture, then over the street with edges kept where somebody stands in front ---------- */
  class Pass {
    constructor(w, h) {
      this.enabled = false;
      this.needsSwap = false;
      this.renderToScreen = false;
      this.clear = false;
      this.w = w;
      this.h = h;
      const k = Math.min([0.34, 0.5, 0.5, 0.5][Q.level], Math.sqrt([3e5, 5e5, 7.5e5, 1.2e6][Q.level] / (w * h)));
      this.t = new THREE.WebGLRenderTarget(Math.max(8, (w * k) | 0), Math.max(8, (h * k) | 0), {
        type: THREE.HalfFloatType,
        depthBuffer: false,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
      this.sc = new THREE.Scene();
      this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.u = {
        tB: { value: this.t.texture },
        tD: { value: null },
        uH: { value: new THREE.Vector2(1 / this.t.width, 1 / this.t.height) },
        uCam: U.uCam,
      };
      this.q = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial(
          Object.assign(
            {
              uniforms: this.u,
              depthTest: false,
              vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
              fragmentShader: `varying vec2 vU; uniform sampler2D tB; uniform highp sampler2D tD; uniform vec2 uH; uniform vec4 uCam; float lz(vec2 u){ return uCam.x*uCam.y/max(1e-3,uCam.y-clamp(textureLod(tD,u,0.).x,0.,1.)*(uCam.y-uCam.x)); }
void main(){ vec4 s=texture2D(tB,vU+uH*vec2(.5,.25))+texture2D(tB,vU+uH*vec2(-.25,.5))+texture2D(tB,vU+uH*vec2(-.5,-.25))+texture2D(tB,vU+uH*vec2(.25,-.5)); s*=.25; if(s.a<.002) discard; if(uCam.z>.5){ float z=lz(vU),W=0.; vec2 f=vU/uH-.5,b=floor(f); f-=b; vec4 c=vec4(0.); float far=0.; for(int i=0;i<4;i++){ vec2 k=vec2(float(i&1),float(i>>1)),u=(b+k+.5)*uH; float q=abs(lz(u)-z)/max(z,.01),w=mix(1.-f.x,f.x,k.x)*mix(1.-f.y,f.y,k.y)/(.01+q); far=max(far,q); c+=texture2D(tB,u)*w; W+=w; } s=mix(s,c/max(W,1e-4),smoothstep(.04,.12,far)); } gl_FragColor=vec4(min(max(s.rgb,vec3(0.)),vec3(3e3)),clamp(s.a,0.,1.)); }`,
            },
            PREM,
          ),
        ),
      );
      this.q.frustumCulled = false;
      this.sc.add(this.q);
    }
    render(r, wb, rb) {
      if (!rb.depthTexture || !D.n) return;
      const ac = r.autoClear,
        su = r.shadowMap.needsUpdate,
        cc = r.getClearColor(_blc),
        ca = r.getClearAlpha();
      r.shadowMap.needsUpdate = false;
      r.autoClear = false;
      U.tD.value = rb.depthTexture;
      U.uPx.value.copy(this.u.uH.value);
      r.setRenderTarget(this.t);
      r.setClearColor(0x000000, 0);
      r.clear(true, false, false);
      r.render(D.sc, camera);
      r.setClearColor(cc, ca);
      this.u.tD.value = U.uCam.value.z > 0.5 ? rb.depthTexture : TEX.black;
      r.setRenderTarget(rb);
      r.render(this.sc, this.cam);
      U.tD.value = null;
      r.autoClear = ac;
      r.shadowMap.needsUpdate = su;
    }
    setSize() {}
    dispose() {
      this.t.dispose();
      this.q.geometry.dispose();
      this.q.material.dispose();
    }
  }
  const _blc = new C3();
  {
    const bc = buildComposer;
    buildComposer = function (w, h) {
      bc(w, h);
      if (CHEAP) return;
      if (D.pass) D.pass.dispose();
      /* the city is always drawn into the second buffer (05_engine.js); the first one has no depth, to save memory */ const t =
        composer.renderTarget2;
      if (!t.depthTexture) t.depthTexture = new THREE.DepthTexture(w, h);
      D.pass = new Pass(w, h);
      composer.insertPass(D.pass, composer.passes.indexOf(bloomPass));
      warm();
      depthOn();
    };
  }
  /* the finished depth is only copied out while something burns (the soft shade in corners needs it anyway, on High and Ultra) */
  const depthOn = () => {
    if (!composer) return;
    const on = D.on || !!Q.ao;
    composer.renderTarget2.resolveDepthBuffer = on;
    if (D.pass) D.pass.enabled = D.on && D.n > 0;
  };
  {
    const rm = renderMirror;
    renderMirror = function () {
      if (D.mir) D.mir.visible = D.n > 0;
      rm();
      if (D.mir) D.mir.visible = false;
    };
  }
  /* one puff is drawn into a scrap of picture while the loading screen still stands, so that nothing has to be built at the first bang */
  function warm() {
    if (!D.vol || D.warm) return;
    D.warm = 1;
    const r = renderer,
      t = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }),
      s = new THREE.Scene(),
      m = D.mir,
      p = m.parent,
      cp = camera.position,
      f = camera.getWorldDirection(new V3()),
      set = (a, v) => D.A[a].array.set(v, 0);
    set(0, [cp.x + f.x * 6, cp.y + f.y * 6, cp.z + f.z * 6, 1]);
    set(1, [1, 2, 0.3, 1]);
    set(2, [0, 0, 0, 1]);
    set(3, [0.1, 0.1, 0.1, 0.5]);
    set(4, [1, 0.2, 0, 0]);
    for (const a of D.A) a.needsUpdate = true;
    D.geo.instanceCount = 1;
    m.visible = true;
    m.layers.enable(0);
    s.add(m);
    const ac = r.autoClear,
      su = r.shadowMap.needsUpdate;
    r.autoClear = false;
    r.shadowMap.needsUpdate = false;
    try {
      r.setRenderTarget(t);
      r.render(D.sc, camera);
      r.render(s, camera);
      r.render(D.pass.sc, D.pass.cam);
    } catch (e) {
      console.warn('fire shaders', e.message);
    }
    r.setRenderTarget(null);
    r.autoClear = ac;
    r.shadowMap.needsUpdate = su;
    D.geo.instanceCount = 0;
    m.visible = false;
    m.layers.set(LAYER_DYN);
    if (p) p.add(m);
    t.dispose();
  }

  /* ---------- puffs: how each one lives ---------- */
  const rnd = (a, b) => a + (b - a) * fxr(),
    BLACK = [0.052, 0.047, 0.043],
    GREY = [0.16, 0.155, 0.15],
    TAN = [0.4, 0.335, 0.26],
    WHITE_ = [0.72, 0.74, 0.76];
  /* x y z, vx vy vz, r = radius now, r0 + gr * life^.8, T = life, h = heat and hc = how fast it cools, s = how thick (per metre), er = how torn, sh = softness of its skin, st = height to width, sc = flames run upwards this fast */
  function puff(o) {
    if (P.length >= CAP[Q.level]) {
      /* full: the faintest old smoke makes room */ let b = -1,
        w = 1e9;
      for (let i = 0; i < P.length; i += 3) {
        const p = P[i],
          k = p.T - p.t + p.h * 20 + (p.keep || 0) * 50;
        if (k < w) {
          w = k;
          b = i;
        }
      }
      if (b < 0 || (o.h !== undefined && o.h < 0.1 && w > 6)) return null;
      POOL.push(P[b]);
      P[b] = P[P.length - 1];
      P.pop();
    }
    const p = POOL.pop() || {};
    Object.assign(
      p,
      {
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        r: 0.5,
        r0: 0.5,
        gr: 0.5,
        t: 0,
        T: 3,
        h: 0,
        hc: 1,
        h0: 0,
        s: 1,
        s1: 0,
        er: 0.55,
        e1: 0.15,
        sh: 0.16,
        st: 1,
        sc: 0,
        dr: 1,
        bu: 0,
        wd: 1,
        c: BLACK,
        sun: 1,
        seed: fxr(),
        ax: 0,
        ay: 1,
        az: 0,
        an: fxr() * TAU,
        w: 0,
        th: null,
        keep: 0,
        gy: null,
        fl: 0,
        at: 0,
        k: 1,
        j1: undefined,
        stem: null,
        flat: 0,
        late: 0,
      },
      o,
    );
    p.h0 = p.h;
    {
      const a = fxr() * TAU,
        y = fxr() * 2 - 1,
        q = Math.sqrt(1 - y * y);
      if (!o.w || o.ax === undefined) {
        p.ax = Math.sin(a) * q;
        p.ay = y;
        p.az = Math.cos(a) * q;
      }
    }
    P.push(p);
    return p;
  }
  /* ---------- a burst: a hot bubble that swells, rises and rolls itself into a ring, with fire thrown sideways under it ---------- */
  function ball(x, y, z, o = {}) {
    const S = o.size || 1,
      wet = o.wet ?? GU.uWet.value,
      rain = GU.uRain.value,
      q = [0.55, 0.75, 1, 1.15][Q.level],
      g = o.g ?? y,
      dry = 1 - sat((wet - 0.45) * 3);
    D.quiet = 0;
    const th = {
      x,
      y: y + 0.75 * S,
      z,
      x0: x,
      z0: z,
      y0: y + 0.75 * S,
      S,
      t: 0,
      R: 0,
      a: 0,
      sd: fxr() * TAU,
      lob: rnd(0.12, 0.3),
      hot: 1 - 0.35 * rain,
    };
    TH.push(th);
    /* the first tenth of a second: nearly white, thin, twice the size of the car */ const fl =
      typeof CONFIG.flashes === 'object' ? tune.flashes : 1;
    for (let i = 0; i < 2; i++)
      puff({
        x,
        y: y + (0.8 + i * 0.5) * S,
        z,
        r: 0.8 * S,
        r0: 0.8 * S,
        gr: 13 * S,
        T: 0.15 + i * 0.05,
        h: 1.45 + 0.55 * fl,
        hc: 5,
        s: 1.7,
        s1: 0.3,
        er: 0.35,
        sh: 0.5,
        dr: 3,
        keep: 1,
        wd: 0,
      });
    const ring = Math.round(7 * q),
      rows = 3;
    for (let i = 0; i < ring * rows + Math.round(8 * q); i++) {
      const cap = i >= ring * rows;
      puff({
        th,
        ph: cap ? fxr() * TAU : (((i % ring) + rnd(0.1, 0.9)) / ring) * TAU,
        te: cap ? rnd(1.8, 3.4) : ((((i / ring) | 0) + rnd(-0.3, 0.3)) / rows) * TAU,
        ro: cap ? rnd(0.1, 0.55) : rnd(0.55, 1.05),
        k: rnd(0.78, 1.28),
        at: 0,
        x,
        y: th.y,
        z,
        r: 0.3,
        T: rnd(12, 17),
        h: rnd(1.25, 1.55),
        hc: rnd(0.62, 1.15) * (cap ? 0.8 : 1) + rain * 0.25,
        s: rnd(2.0, 3.0),
        s1: 0.05,
        er: rnd(0.5, 0.66),
        e1: 0.3,
        sh: 0.1,
        w: 1.4,
        keep: 1,
      });
    }
    /* soot on the outside of the ball: dark from the first moment, it eats the fire from the rim inwards */ for (
      let i = 0, n = Math.round(15 * q);
      i < n;
      i++
    )
      puff({
        th,
        ph: ((i + fxr()) / n) * TAU,
        te: rnd(-0.6, 2.6),
        ro: rnd(1.05, 1.42),
        k: rnd(0.7, 1.15),
        at: rnd(0.12, 0.5),
        late: 1,
        x,
        y: th.y,
        z,
        r: 0.3,
        T: rnd(11, 16),
        h: rnd(0.45, 0.75),
        hc: rnd(1.4, 2.4),
        s: rnd(1.6, 2.6),
        s1: 0.05,
        er: rnd(0.55, 0.7),
        e1: 0.28,
        sh: 0.13,
        w: 1.4,
        keep: 1,
      });
    /* fire that shoots out through doors and windows, low over the road, and is gone in half a second */ for (
      let i = 0, n = Math.round(9 * q);
      i < n;
      i++
    ) {
      const a = o.yaw !== undefined && i % 2 ? o.yaw + (i % 4 > 1 ? PI / 2 : -PI / 2) + rnd(-0.45, 0.45) : fxr() * TAU,
        v = rnd(6, 13) * Math.sqrt(S);
      puff({
        x: x + Math.sin(a) * S,
        y: y + rnd(0.35, 1.2) * S,
        z: z + Math.cos(a) * S,
        vx: Math.sin(a) * v,
        vy: rnd(0.5, 3),
        vz: Math.cos(a) * v,
        r: 0.4 * S,
        r0: 0.4 * S,
        gr: 1.5 * S,
        T: rnd(1.1, 2.4),
        h: rnd(1.1, 1.4),
        hc: rnd(1.5, 2.6),
        s: 2.4,
        s1: 0.1,
        er: 0.62,
        e1: 0.3,
        sh: 0.12,
        dr: 4.2,
        bu: 3.2,
        w: rnd(1, 3),
        gy: g,
      });
    }
    /* the stem: what is sucked in under the rising ball and follows it */ for (let i = 0, n = Math.round(22 * q); i < n; i++) {
      const a = fxr() * TAU,
        r = rnd(0.1, 1.3) * S,
        dk = i % 3 === 2;
      puff({
        at: 0.1 + i * 0.085 + fxr() * 0.06,
        stem: th,
        x: x + Math.sin(a) * r,
        y: y + rnd(0.3, 1.1) * S,
        z: z + Math.cos(a) * r,
        vx: 0,
        vy: rnd(4.6, 6.2) * Math.sqrt(S),
        vz: 0,
        r: rnd(0.5, 0.75) * S,
        r0: rnd(0.5, 0.75) * S,
        gr: 0.72 * S,
        T: rnd(7, 12),
        h: dk ? 0.4 : 1.28 - i * 0.026,
        hc: rnd(0.75, 1.25),
        s: 2.6,
        s1: 0.05,
        er: 0.6,
        e1: 0.28,
        sh: 0.12,
        dr: 0.42,
        bu: 0,
        w: rnd(0.6, 1.6),
      });
    }
    /* the ring: dust off a dry road, spray off a wet one. It runs out flat, faster than anybody */ for (
      let i = 0, n = Math.round((dry > 0.5 ? 24 : 18) * q);
      i < n;
      i++
    ) {
      const a = ((i + fxr()) / n) * TAU,
        v = rnd(11, 17) * Math.pow(S, 0.6);
      if (dry > 0.35)
        puff({
          x: x + Math.sin(a) * 1.3 * S,
          y: g + rnd(0.15, 0.45),
          z: z + Math.cos(a) * 1.3 * S,
          vx: Math.sin(a) * v,
          vy: rnd(0.1, 0.9),
          vz: Math.cos(a) * v,
          r: 0.5,
          r0: 0.5,
          gr: rnd(0.95, 1.35) * Math.sqrt(S),
          T: rnd(3, 6),
          s: 2.6 * dry,
          s1: 0,
          er: 0.62,
          e1: 0.34,
          sh: 0.35,
          dr: 2.5,
          bu: 0.1,
          c: TAN,
          w: 0.8,
          gy: g,
          flat: 1,
        });
      else
        puff({
          x: x + Math.sin(a) * 1.3 * S,
          y: g + 0.2,
          z: z + Math.cos(a) * 1.3 * S,
          vx: Math.sin(a) * v,
          vy: rnd(1.4, 4.2),
          vz: Math.cos(a) * v,
          r: 0.34,
          r0: 0.34,
          gr: 1.5,
          T: rnd(0.9, 1.7),
          s: 2.4,
          s1: 0.1,
          er: 0.74,
          e1: 0.25,
          sh: 0.3,
          dr: 2.3,
          bu: -4.5,
          c: WHITE_,
          w: 1,
          gy: g,
          flat: 1,
        });
    }
    if (rain > 0.15)
      for (let i = 0, n = Math.round(10 * q * rain); i < n; i++) {
        const a = fxr() * TAU,
          r = rnd(0.5, 3) * S;
        puff({
          at: 0.3 + i * 0.16,
          x: x + Math.sin(a) * r,
          y: g + 0.3,
          z: z + Math.cos(a) * r,
          vy: rnd(1.2, 2.4),
          r: 0.5,
          r0: 0.5,
          gr: 1.0,
          T: rnd(2.4, 4),
          s: 1.5,
          s1: 0.05,
          er: 0.6,
          e1: 0.3,
          sh: 0.35,
          dr: 0.6,
          bu: 0.3,
          c: WHITE_,
          w: 0.4,
        });
      }
    /* burning bits: they fly in arcs, trail smoke, bounce and go out on the road */ for (
      let i = 0, n = Math.round((o.bits ?? 13) * q);
      i < n;
      i++
    ) {
      const a = fxr() * TAU,
        v = rnd(4, 13) * Math.sqrt(S);
      BITS.push({
        x,
        y: y + rnd(0.6, 1.4) * S,
        z,
        vx: Math.sin(a) * v,
        vy: rnd(5, 13) * Math.sqrt(S),
        vz: Math.cos(a) * v,
        t: 0,
        T: rnd(1.6, 3.6),
        s: rnd(0.05, 0.13),
        e: 0,
        g: null,
        big: i < 5 * q,
      });
    }
    light(0, x, y + 1.6 * S, z, 60 * fl, 38 * fl, 17 * fl, 0.05);
    th.li = 1;
    return th;
  }
  /* ---------- light ---------- */
  const LI = [0, 1, 2].map(() => ({ x: 0, y: 0, z: 0, r: 0, g: 0, b: 0, f: 0.06, used: 0 }));
  function light(i, x, y, z, r, g, b, f = 0.06) {
    if (!Number.isFinite(x + y + z + r + g + b + f)) return;
    const l = LI[i];
    l.x = x;
    l.y = y;
    l.z = z;
    l.r = r;
    l.g = g;
    l.b = b;
    l.f = f;
    l.used = 2;
    D.quiet = 0;
  }
  /* ---------- something that keeps burning ---------- */
  function fire(key, o) {
    let f = FIRES.get(key);
    if (!f) FIRES.set(key, (f = { a: 0, b: 0, t: 0, seed: fxr() * 9 }));
    Object.assign(f, o);
    f.live = 0.3;
    D.quiet = 0;
    return f;
  }
  function fireStep(f, dt) {
    f.t += dt;
    const S = f.size || 1,
      c = Math.cos(f.yaw || 0),
      s = Math.sin(f.yaw || 0),
      k = f.k,
      at = (lx, ly, lz) => [f.x + lx * c + lz * s, f.y + ly, f.z - lx * s + lz * c],
      n = [0.55, 0.8, 1, 1.2][Q.level],
      rain = GU.uRain.value;
    if (k > 0.02) {
      f.a += dt * (6 + 20 * k) * n * Math.sqrt(f.wide || 1);
      while (f.a > 1) {
        f.a--;
        const p = f.spots ? f.spots[(fxr() * f.spots.length) | 0] : [0, 0, 0, 1],
          q = at(p[0] + rnd(-0.5, 0.5) * p[3], p[1], p[2] + rnd(-0.5, 0.5) * p[3]),
          r = rnd(0.2, 0.4) * (0.45 + 0.75 * k) * S * (p[4] || 1);
        puff({
          x: q[0],
          y: q[1] + r * 0.8,
          z: q[2],
          vx: (f.vx || 0) * 0.75 + WIND.x * 0.1,
          vy: rnd(1.1, 2.1) * (0.6 + 0.6 * k),
          vz: (f.vz || 0) * 0.75 + WIND.z * 0.1,
          r,
          r0: r,
          gr: 0.22 * S,
          T: rnd(0.42, 0.8) * (0.7 + 0.5 * k),
          h: rnd(0.98, 1.22),
          hc: 0.55,
          s: rnd(3.6, 5.4) / Math.sqrt(S),
          er: rnd(0.66, 0.84),
          e1: 0.38,
          sh: 0.22,
          st: rnd(1.7, 2.5),
          sc: (rnd(1.0, 1.7) / Math.max(0.3, r)) * 0.34,
          dr: 0.2,
          bu: 1.6,
          wd: 0.25,
          fl: 1,
        });
      }
    }
    const sm = f.smoke ?? k;
    if (sm > 0.01) {
      f.b += dt * (1.8 + 3.4 * sm) * Math.min(1.1, n + 0.1);
      while (f.b > 1) {
        f.b--;
        const q = at(
            rnd(-0.6, 0.6) * (f.hw || 0.7),
            (f.h || 1) * 0.8,
            (f.ez || 0) * (1 - sm * 0.6) + rnd(-0.45, 0.45) * (f.hl || 1.5) * sm,
          ),
          r = rnd(0.34, 0.58) * (0.4 + 0.8 * sm) * S;
        puff({
          x: q[0],
          y: q[1] + r * 0.5,
          z: q[2],
          vx: (f.vx || 0) * 0.5 + rnd(-0.4, 0.4),
          vy: rnd(2.1, 3.3) * (0.6 + 0.5 * sm),
          vz: (f.vz || 0) * 0.5 + rnd(-0.4, 0.4),
          r,
          r0: r,
          gr: rnd(0.46, 0.72) * (0.5 + 0.6 * sm) * S,
          T: lerp(4, 11.5, sm) * rnd(0.8, 1.2),
          h: k > 0.25 ? 0.62 * k : 0,
          hc: 1.5,
          s: lerp(0.8, 3.0, sm),
          s1: 0.04,
          er: rnd(0.55, 0.7),
          e1: 0.26,
          sh: 0.18,
          dr: 0.1,
          bu: 0.1,
          w: rnd(0.4, 1.1) * (fxr() < 0.5 ? -1 : 1),
          c: f.pale ? GREY : BLACK,
        });
      }
      if (rain > 0.2 && fxr() < dt * 2.2 * rain * sm) {
        const q = at(rnd(-1, 1) * (f.hw || 0.7), (f.h || 1) * 0.8, rnd(-1, 1) * (f.hl || 1.5));
        puff({
          x: q[0],
          y: q[1],
          z: q[2],
          vy: 1.5,
          r: 0.3,
          r0: 0.3,
          gr: 0.7,
          T: 2.6,
          s: 1.5,
          s1: 0.05,
          er: 0.6,
          e1: 0.3,
          sh: 0.35,
          bu: 0.2,
          dr: 0.4,
          c: WHITE_,
          w: 0.5,
        });
      }
    }
  }
  /* the two nearest fires light the street, each with its own flicker */
  function fireLight() {
    let a = null,
      b = null;
    for (const f of FIRES.values()) {
      if (!(f.li > 0) || f.k < 0.05) continue;
      f.d = hyp(f.x - camera.position.x, f.z - camera.position.z) / Math.sqrt(f.li * f.k);
      if (!a || f.d < a.d) {
        b = a;
        a = f;
      } else if (!b || f.d < b.d) b = f;
    }
    [a, b].forEach((f, i) => {
      if (!f) return;
      const w = 0.8 + 0.13 * Math.sin(D.t * 11 + f.seed) + 0.07 * Math.sin(D.t * 27.3 + f.seed * 3),
        I = f.li * Math.pow(f.k, 0.8) * w;
      light(
        i + 1,
        f.x + (f.lx || 0) + 0.25 * Math.sin(D.t * 5 + f.seed),
        f.y + (f.h || 1) + 0.55,
        f.z + (f.lz || 0),
        8.5 * I,
        3.2 * I,
        0.6 * I,
        0.075,
      );
    });
  }
  const later = (t, fn) => {
    LATER.push([t, fn]);
    D.quiet = 0;
  };
  /* ---------- one step ---------- */
  const _e = new V3();
  function tick(dt) {
    if (!D.geo) return;
    D.t += dt;
    if (!P.length && !TH.length && !BITS.length && !FIRES.size && !LATER.length && D.quiet > 0.5) {
      if (D.n || D.on) {
        D.n = 0;
        D.geo.instanceCount = 0;
        BLZU.uBlN.value = 0;
        D.on = false;
        for (const l of LI) l.used = 0;
        depthOn();
      }
      return;
    }
    D.quiet += dt;
    if (!D.on) {
      D.on = true;
      depthOn();
    }
    const wx = WIND.x,
      wz = WIND.z,
      rain = GU.uRain.value;
    for (const [k, f] of FIRES) {
      f.live -= dt;
      if (f.live < 0) FIRES.delete(k);
      else fireStep(f, dt);
    }
    if (FIRES.size) fireLight();
    for (let i = LATER.length - 1; i >= 0; i--)
      if ((LATER[i][0] -= dt) < 0) {
        const f = LATER[i][1];
        LATER.splice(i, 1);
        f();
      }
    for (let i = TH.length - 1; i >= 0; i--) {
      const h = TH[i],
        t = (h.t += dt),
        S = h.S,
        q = Math.sqrt(S),
        k = Math.pow(t, 0.7);
      h.R = S * (0.95 * (1 - Math.exp(-12 * t)) + 0.52 * k);
      h.a = S * (1.3 * (1 - Math.exp(-14 * t)) + 0.42 * k);
      const y = h.y0 + 15 * q * (1 - Math.exp(-t / 2.5)) + 0.32 * t,
        up = sat((y - h.y0) / 14);
      h.vy = (y - h.y) / Math.max(dt, 1e-4);
      h.y = y;
      h.x += wx * (0.22 + 0.55 * up) * dt;
      h.z += wz * (0.22 + 0.55 * up) * dt;
      h.om = 3.4 * Math.exp(-t / 2.3) + 0.12;
      h.e = 1 - Math.exp(-17 * t);
      if (h.li) {
        /* what the ball throws on the street: a crack of light, then a flicker that dies with it */ const fl =
            typeof CONFIG.flashes === 'object' ? 0.35 + 0.65 * tune.flashes : 1,
          I =
            q *
            (46 * Math.exp(-t * 26) * fl + 17 * Math.exp(-t * 1.75) * (0.86 + 0.14 * Math.sin(t * 23 + h.sd) * Math.sin(t * 37))) *
            h.hot;
        if (t > 2.6) h.li = 0;
        else
          light(
            0,
            h.x,
            h.y - 0.6 * S * sat(t),
            h.z,
            I,
            I * lerp(0.6, 0.33, sat(t * 2)),
            I * lerp(0.27, 0.075, sat(t * 2)),
            lerp(0.05, 0.03, sat(t)),
          );
      }
      if (t > 18) TH.splice(i, 1);
    }
    for (let i = BITS.length - 1; i >= 0; i--) {
      const b = BITS[i];
      b.t += dt;
      if (b.t > b.T) {
        BITS[i] = BITS[BITS.length - 1];
        BITS.pop();
        continue;
      }
      b.vy -= 9.8 * dt;
      const f = Math.exp(-0.35 * dt);
      b.vx *= f;
      b.vz *= f;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      if (b.vy < 0) {
        if (b.g === null || b.y < 1.2) b.g = groundAt(b.x, b.z, b.y);
        if (b.y < b.g + 0.05) {
          b.y = b.g + 0.05;
          b.vy *= -0.34;
          b.vx *= 0.55;
          b.vz *= 0.55;
          if (Math.abs(b.vy) > 1) burst('spark', b.x, b.y, b.z, 3);
        }
      }
      const k = 1 - b.t / b.T,
        hot = Math.min(1, k * 1.6);
      FX.spark && fxGlow(b.x, b.y, b.z, b.s * (1.6 + fxr()), 3.4 * hot, 1.25 * hot, 0.22 * hot);
      if (b.big && (b.e -= dt) < 0 && b.t < b.T * 0.8) {
        b.e = 0.055;
        puff({
          x: b.x,
          y: b.y,
          z: b.z,
          vx: b.vx * 0.15,
          vy: b.vy * 0.15 + 0.4,
          vz: b.vz * 0.15,
          r: b.s * 1.5,
          r0: b.s * 1.5,
          gr: 0.34,
          T: rnd(0.9, 1.7),
          h: 0.95 * hot,
          hc: 4.2,
          s: 3.2,
          s1: 0,
          er: 0.6,
          e1: 0.3,
          sh: 0.25,
          dr: 1.4,
          bu: 0.5,
        });
      }
    }
    let n = 0;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      if (p.at > 0) {
        p.at -= dt;
        continue;
      }
      p.t += dt;
      if (p.t > p.T) {
        POOL.push(p);
        P[i] = P[P.length - 1];
        P.pop();
        continue;
      }
      const t = p.t,
        u = t / p.T;
      if (p.th) {
        /* carried round and up by the ring, each with a little way of its own */ const h = p.th;
        if (p.j1 === undefined) {
          p.j1 = rnd(-1, 1);
          p.j2 = rnd(-1, 1);
          p.j3 = rnd(-1, 1);
        }
        p.te -= h.om * dt * (1.15 - 0.3 * p.ro);
        const co = Math.cos(p.te),
          si = Math.sin(p.te),
          m = 1 + h.lob * Math.sin(p.ph * 2 + h.sd) + 0.12 * Math.sin(p.ph * 3 + h.sd * 2),
          R = Math.max(0.05, h.R * m + h.a * p.ro * co) * h.e,
          jk = h.S * Math.pow(t, 0.85) * 0.38,
          X = h.x + Math.sin(p.ph) * R + p.j1 * jk,
          Z = h.z + Math.cos(p.ph) * R + p.j3 * jk,
          Y = h.y + h.a * p.ro * si * 0.86 * h.e + p.j2 * h.S * Math.pow(t, 0.85) * 0.55;
        if (u < 0.75) {
          p.vx = (X - p.x) / Math.max(dt, 1e-4);
          p.vy = (Y - p.y) / Math.max(dt, 1e-4);
          p.vz = (Z - p.z) / Math.max(dt, 1e-4);
        }
        p.x = X;
        p.y = Y;
        p.z = Z;
        p.r = h.S * p.k * (0.42 + 0.9 * (1 - Math.exp(-11 * t)) + 0.32 * Math.pow(t, 0.75));
        /* it rolls with the ring: about the tangent */ p.ax = Math.cos(p.ph);
        p.ay = 0;
        p.az = -Math.sin(p.ph);
        p.an += h.om * dt * 1.1;
      } else {
        const f = Math.exp(-p.dr * dt),
          up = sat((p.y - 1) / 14);
        p.vx = p.wd ? wx * p.wd * (0.25 + 0.6 * up) + (p.vx - wx * p.wd * (0.25 + 0.6 * up)) * f : p.vx * f;
        p.vz = p.wd ? wz * p.wd * (0.25 + 0.6 * up) + (p.vz - wz * p.wd * (0.25 + 0.6 * up)) * f : p.vz * f;
        p.vy = p.vy * f + p.bu * dt * (p.h > 0.1 ? 1 : 0.8);
        if (p.stem) {
          /* drawn in towards the axis */ const h = p.stem,
            k = 1 - Math.exp(-1.3 * dt),
            q = sat((p.y - h.y0) / Math.max(1, h.y - h.y0));
          p.x += (lerp(h.x0, h.x, q) - p.x) * k * 0.8;
          p.z += (lerp(h.z0, h.z, q) - p.z) * k * 0.8;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        if (p.gy !== null) {
          const lo = p.gy + p.r * (p.flat ? 0.3 : 0.45);
          if (p.y < lo) {
            p.y = lo;
            if (p.vy < 0) p.vy = 0;
          }
        }
        p.r = p.r0 + p.gr * Math.pow(t, 0.8);
        p.an += p.w * dt;
      }
      p.h = p.h0 * Math.exp(-p.hc * t);
      if (!Number.isFinite(p.x + p.y + p.z + p.r + p.h)) {
        P[i] = P[P.length - 1];
        P.pop();
        continue;
      }
      n++;
    }
    /* everything is laid down from the farthest to the nearest */ const cx = camera.position.x,
      cy = camera.position.y,
      cz = camera.position.z,
      L = D.L || (D.L = []);
    L.length = 0;
    for (const p of P) {
      if (p.at > 0) continue;
      const dx = p.x - cx,
        dy = p.y - cy,
        dz = p.z - cz;
      p.d = dx * dx + dy * dy + dz * dz;
      if (p.d > 420 * 420) continue;
      if (dx * camF.x + dz * camF.z < -p.r - 2 && p.d > p.r * p.r * 4 + 9) {
        p.d = -1;
      }
      L.push(p);
    }
    L.sort((a, b) => b.d - a.d);
    const [A, B, C, E, F] = D.A.map(a => a.array);
    let j = 0;
    for (const p of L) {
      const u = p.t / p.T,
        i = j * 4,
        S = p.st > 1 ? 1 : 1,
        sn = Math.sin(p.an * 0.5),
        fade = p.fl ? smooth(0, 0.12, u) * (1 - smooth(0.55, 1, u)) : Math.min(1, p.t * 12) * (1 - smooth(0.45, 1, u));
      A[i] = p.x;
      A[i + 1] = p.y;
      A[i + 2] = p.z;
      A[i + 3] = p.r * S;
      B[i] = p.h;
      B[i + 1] = (p.s1 + (p.s - p.s1) * Math.pow(p.r0 / Math.max(p.r, p.r0), p.th || p.stem ? 0.55 : 1.0)) * fade;
      B[i + 2] = p.seed;
      B[i + 3] = p.st;
      C[i] = p.ax * sn;
      C[i + 1] = p.ay * sn;
      C[i + 2] = p.az * sn;
      C[i + 3] = Math.cos(p.an * 0.5);
      E[i] = p.c[0];
      E[i + 1] = p.c[1];
      E[i + 2] = p.c[2];
      E[i + 3] = Math.min(0.97, p.er + p.e1 * u);
      F[i] = p.sun;
      F[i + 1] = p.sh * (1 + 1.6 * u);
      F[i + 2] = p.sc;
      F[i + 3] = 0;
      if (B[i + 1] > 0.003) j++;
    }
    D.n = j;
    D.geo.instanceCount = j;
    for (const a of D.A) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, j * 4);
      a.needsUpdate = true;
    }
    depthOn();
    /* light: the strongest first */ let k = 0;
    for (const l of LI) {
      if (l.used > 0) {
        l.used -= dt * 20;
        BLZU.uBlP.value[k].set(l.x, l.y, l.z, l.f);
        BLZU.uBlC.value[k++].set(l.r, l.g, l.b);
      }
    }
    BLZU.uBlN.value = k;
    U.uCam.value.set(camera.near, camera.far, Q.msaa > 0 ? 1 : 0, (D.t * 7.77) % 1);
    camera.getWorldDirection(_e);
    U.uFwd.value.copy(_e);
    U.uTexK.value = ((2 * Math.tan((camera.fov * PI) / 360)) / Math.max(200, (vpH || innerHeight) * 0.5)) * 0.29 * 64;
    const c = TODCUR.sun,
      I = TODCUR.sunI || 0;
    if (c) D.sun.set(c.r, c.g, c.b).multiplyScalar(I * 0.34 * (CLD ? lerp(0.2, 1, CLD.veil ?? 1) : 1));
    const a = GU.uFogA.value,
      m = GU.uMid.value;
    D.amT.set(a.r + m.r, a.g + m.g, a.b + m.b).multiplyScalar(0.75);
    D.amB.copy(D.amT).multiplyScalar(0.42);
    D.amB.x += TODCUR.lampK * 0.035;
    D.amB.y += TODCUR.lampK * 0.02;
    D.amB.z += TODCUR.lampK * 0.006;
    U.uEm.value = 1 / Math.pow(Math.max(0.7, TODCUR.exp || 1), 0.55);
    void rain;
  }
  /* a glowing speck for one frame, in the sparks of 16_fx.js */ const fxGlow = (x, y, z, s, r, g, b) => {
    if (FX.P.length < 480)
      FX.P.push({ x, y, z, vx: 0, vy: 0, vz: 0, t: 0, life: 0.075, sz: s, gr: 0, a: 1, g: 0, sp: 1, col: [r / 1.6, g / 1.6, b / 1.6] });
  };
  HOOK.load.push(() => {
    if (renderer && !CHEAP) build();
  });
  HOOK.draw.push(dt => tick(dt));
  return {
    P,
    TH,
    BITS,
    FIRES,
    D,
    U,
    cube,
    puff,
    burst: ball,
    fire,
    light,
    later,
    clear() {
      P.length = TH.length = BITS.length = LATER.length = 0;
      FIRES.clear();
      D.quiet = 9;
    },
    tick,
    build,
    VS,
    FS,
    get n() {
      return D.n;
    },
    get busy() {
      return P.length;
    },
  };
})();
