/* ============================================================
   18kb  FILM LIGHT: lamps that only the actors of a scene can see.
        Up to three people get a key (one side, a little above, soft), a rim from behind that lifts hair and shoulders off the background, a weak fill from the lens and a
        glint in the eye. Their share of the street's own flat light is turned down, or a face looks the same from every side. The key throws real shadows: nose, brow, chin, collar.
        Where the lamps stand follows from the place: the sun if it is there, else the street lamps or the sky, and by itself always so that the far side of the face is lit
        and the side towards the lens lies in shade. The direction stays the same in the world through all cuts of a talk.
        A scene may say otherwise: S.lamps({ key: { yaw: 40, el: 30, col: [1, .7, .5], k: 1 }, rim: {...}, fill: .2, amb: .4 }) or lamps: {...} on a single shot
   ============================================================ */
const FLAMP = {
  on: false,
  N: 3,
  rt: null,
  tile: 0,
  sc: null,
  cam: null,
  prox: new Map(),
  chunk: null,
  runs: [],
  want: null,
  box: 0.6,
  u: {
    uFS: { value: new THREE.Vector4(1, 0.4, 0.2, 0) },
    uFQ: { value: new THREE.Vector4(0.011, 0, 0, 0) },
    uFA: { value: [0, 1, 2].map(() => new THREE.Vector4()) },
    uFK: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 1, 0, 0.3)) },
    uFR: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 1, 0, 0)) },
    uFKc: { value: [0, 1, 2].map(() => new V3()) },
    uFRc: { value: [0, 1, 2].map(() => new V3()) },
    uFFc: { value: new V3() },
    uFM: { value: [new M4(), new M4()] },
    uFD: { value: null },
  },
};
/* ---------- what the surface of a person does with these lamps ---------- */
const FLAMP_PARS = /* glsl */ `uniform vec4 uFS,uFQ,uFA[3],uFK[3],uFR[3]; uniform vec3 uFKc[3],uFRc[3],uFFc; uniform mat4 uFM[2]; uniform highp sampler2DShadow uFD;
vec3 fgx_(vec3 L,vec3 V,vec3 N,float r,vec3 f0){ vec3 H=L+V; H*=inversesqrt(max(dot(H,H),1e-6)); float nl=max(dot(N,L),0.),nv=max(dot(N,V),.02),nh=clamp(dot(N,H),0.,1.),vh=1.-clamp(dot(V,H),0.,1.),a=max(r*r,.012),a2=a*a,d=nh*nh*(a2-1.)+1.,k=(r+1.)*(r+1.)*.125,v2=vh*vh; return (f0+(1.-f0)*(v2*v2*vh))*(a2/max(3.14159*d*d,1e-5)*.25/max((nl*(1.-k)+k)*(nv*(1.-k)+k),1e-3))*nl; }
/* the shadow of the key: twelve looks at its picture, on a small disc, so the edge is soft */
float fsh_(vec3 p,vec3 n,int i){ vec4 q=uFM[i]*vec4(p+n*uFQ.y,1.); if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.) return 1.; float s=0.,a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832; for(int k=0;k<12;k++){ float r=sqrt((float(k)+.5)/12.)*uFQ.x,t=float(k)*2.3999632+a; vec2 u=clamp(q.xy+vec2(cos(t),sin(t))*r,vec2(.006),vec2(.994)); s+=textureLod(uFD,vec3((u.x+float(i))*.5,u.y,q.z-uFQ.z),0.); } return s/12.; }
/* for a surface with a light of its own (skin, eyes, hair seen from near): how much this point of the world belongs to actor i (0 = not at all); then the way to his key and to his rim in view space. sh = shadow of the key, wn = the plain normal in the world */
float flWho(int i,vec3 wp){ if(uFA[i].w<=0.) return 0.; float w=max(0.,1.-distance(wp.xz,uFA[i].xz)/uFA[i].w); return w*w; }
vec3 flKey(int i,vec3 wp,vec3 wn,out vec3 col,out float sh){ float g=dot(wn,uFK[i].xyz); sh=i<2&&uFQ.w>.5&&g>-.05?mix(1.,fsh_(wp,wn,i),smoothstep(-.02,.22,g)):1.; col=uFKc[i]; return (viewMatrix*vec4(uFK[i].xyz,0.)).xyz; }
/* the lamp behind him lights the hair on its own side; what lies on the far side of the head (beard, forehead) gets nothing of it. uFR.w = where he looks */
float flBack(int i){ vec3 d=vWPos-uFA[i].xyz+vec3(sin(uFR[i].w),.02,cos(uFR[i].w))*.095; float l=length(d); return mix(smoothstep(-.30,.35,dot(d,uFR[i].xyz)/max(l,1e-3)),1.,smoothstep(.17,.26,l)); }
vec3 flRim(int i,out vec3 col){ col=uFRc[i]*flBack(i); return (viewMatrix*vec4(uFR[i].xyz,0.)).xyz; }
`;
const FLAMP_MAIN = skin => /* glsl */ `
 if(uFS.w>.003){ vec3 fD_=vec3(0.),fP_=vec3(0.),V_=geometryViewDir,wn_=inverseTransformDirection(nonPerturbedNormal,viewMatrix); float fW_=0.,sk_=${skin},rb_=clamp(material.roughness,.2,1.); vec3 f0_=material.specularColor;
  for(int i=0;i<3;i++){ float w=flWho(i,vWPos); if(w<=0.) continue; fW_+=w; vec3 kc,rc; float sh; vec3 K=flKey(i,vWPos,wn_,kc,sh),R=flRim(i,rc); float nk=dot(normal,K);
   /* a soft lamp reaches round the edge; skin lets the red go further than the blue, so the turn into shade is warm */ vec3 wr=vec3(uFK[i].w)+sk_*vec3(.15,.065,.03),d=clamp((vec3(nk)+wr)/(1.+wr),0.,1.); d*=mix(d,vec3(1.),.35); vec3 sc=mix(vec3(sh),vec3(pow(sh+1e-4,.80),sh,sh*(.82+.18*sh)),sk_);
   fD_+=w*(kc*d*sc+rc*clamp(dot(normal,R)*1.1,0.,1.)+uFFc*(.45+.55*clamp(dot(normal,vec3(.0,.30,.95)),0.,1.)));
   fP_+=w*(kc*sh*(sk_>.5?fgx_(K,V_,normal,rb_*.82,f0_)*.75+fgx_(K,V_,normal,rb_*1.35,f0_)*.45:fgx_(K,V_,normal,rb_,f0_))+rc*fgx_(R,V_,normal,max(rb_,.38),f0_+.01)*1.5); }
  if(fW_>0.){ fD_/=fW_; fP_/=fW_; float f=clamp(fW_*4.,0.,1.)*uFS.w; reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,reflectedLight.directDiffuse*(1.-uFS.x)+material.diffuseColor*RECIPROCAL_PI*fD_,f); reflectedLight.directSpecular=mix(reflectedLight.directSpecular,reflectedLight.directSpecular*(1.-uFS.x)+min(fP_,vec3(40.)),f); reflectedLight.indirectDiffuse*=mix(1.,uFS.y,f); reflectedLight.indirectSpecular*=mix(1.,.45+.55*uFS.y,f); totalEmissiveRadiance*=mix(1.,uFS.z,f); } }
`;
FLAMP.pars = FLAMP_PARS;
/* puts the lamps into the text of a surface */
FLAMP.into = (s, key) => {
  const a = '#include <lights_fragment_end>';
  if (!s.fragmentShader.includes(a)) {
    console.warn('film light not applied to', key);
    return;
  }
  Object.assign(s.uniforms, FLAMP.u);
  s.fragmentShader = s.fragmentShader
    .replace('void main() {', FLAMP_PARS + 'void main() {')
    .replace(a, a + FLAMP_MAIN(/\bskn\s*=/.test(s.fragmentShader) ? 'clamp(skn,0.,1.)' : '0.'));
};
{
  const pt = patch;
  patch = function (mat, key, o) {
    const m = pt(mat, key, o);
    if (!/^human/.test(key) || (o && o.lamps === false) /* this one asks FLAMP.pars itself */) return m;
    const f = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      f.call(m, s, r);
      FLAMP.into(s, key);
    };
    return m;
  };
}
/* what somebody holds stands in the same light as his hand: a second copy of the material of such things, with the lamps in it */
FLAMP.held = function () {
  if (FLAMP.prop) return FLAMP.prop;
  const o = MAT.kit2,
    m = (FLAMP.prop = o.clone()),
    f = o.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    f.call(o, s, r);
    FLAMP.into(s, 'things in a hand');
  };
  m.customProgramCacheKey = () => 'human_held';
  return m;
};
{
  const f = CINE.mesh;
  CINE.mesh = function (k) {
    const m = f.call(this, k);
    if (m && MAT.kit2 && m.material === MAT.kit2) m.material = FLAMP.held();
    return m;
  };
}

/* ---------- where the lamps stand ---------- */
const dirOf = (yaw, el) => [Math.sin(yaw) * Math.cos(el), Math.sin(el), Math.cos(yaw) * Math.cos(el)],
  paleC = (c, k) => {
    const m = Math.max(c.r ?? c[0], c.g ?? c[1], c.b ?? c[2], 1e-4),
      v = [(c.r ?? c[0]) / m, (c.g ?? c[1]) / m, (c.b ?? c[2]) / m];
    return v.map(q => lerp(q, 1, k));
  },
  mulC = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
  lerpC = (a, b, k) => a.map((q, i) => lerp(q, b[i], k));
/* does the sun reach this place, or does a house stand in its way? */
FLAMP.sunAt = function (x, y, z) {
  const S = GU.uSun.value,
    l = hyp(S.x, S.z) || 1,
    dx = S.x / l,
    dz = S.z / l,
    tn = S.y / l;
  if (S.y < 0.01) return false;
  for (let s = 4; s < 150; s += 4) for (const i of solidsNear(x + dx * s, z + dz * s, 1)) if (SOLID.h[i] > y + s * tn + 0.4) return false;
  return true;
};
/* the brightest side of the street lamps round a place, read from their map: [yaw, colour, strength] */
FLAMP.lampAt = function (x, z) {
  const T = GU.uLamp.value,
    I = T && T.image,
    D = I && I.data;
  if (!D) return null;
  let b = 0,
    r = null;
  const get = (px, pz) => {
    const i = Math.floor(((px - LM.x0) / LM.w) * I.width),
      j = Math.floor(((pz - LM.z0) / LM.h) * I.height);
    if (i < 0 || j < 0 || i >= I.width || j >= I.height) return null;
    const k = (j * I.width + i) * 4,
      q = v => {
        v = D[k + v] / 255;
        return v * v * 4;
      };
    return [q(0), q(1), q(2)];
  };
  for (let a = 0; a < 12; a++) {
    const w = (a / 12) * TAU,
      c = get(x + Math.sin(w) * 6, z + Math.cos(w) * 6);
    if (!c) continue;
    const m = Math.max(...c);
    if (m > b) {
      b = m;
      r = [w, c, m];
    }
  }
  return r;
};
/* a plan for one shot. Directions are set when the picture begins and stay where they are while the actor moves in their light */
FLAMP.plan = function (s, S) {
  const P = (s.plan = { L: [], n: 0 }),
    o = Object.assign({}, FLAMP.want, s.o && s.o.lamps),
    C = camera.position,
    sun = GU.uSun.value,
    sy = Math.atan2(sun.x, sun.z),
    se = Math.asin(clamp(sun.y, -1, 1)),
    I = TODCUR.sunI,
    day = sat(I / 3),
    sunC = paleC(TODCUR.sun, 0.64),
    skyC = paleC(TODCUR.mid, 0.55),
    night = 1 - sat(I / 1.4),
    D2 = PI / 180;
  const who = [s.a, s.b].filter(Boolean);
  /* a picture of hands: the lamps of those to whom the hands belong */ if (S && !who.length && s.lampsOn && s.point) {
    const p = s.point();
    Object.values(S.A)
      .filter(a => CINE.all.has(a))
      .map(a => [hyp(a.x - p[0], a.z - p[2]), a])
      .filter(q => q[0] < 1.3)
      .sort((a, b) => a[0] - b[0])
      .slice(0, 2)
      .forEach(q => who.push(q[1]));
  }
  if (S)
    for (const a of Object.values(S.A))
      if (!who.includes(a) && CINE.all.has(a) && who.length < 3) {
        const e = a.eye(),
          q = OPTIC.at(e);
        if (q[2] > 0.3 && q[2] < 14 && Math.abs(q[0]) < 1.3 && Math.abs(q[1]) < 2.2) who.push(a);
      }
  who.forEach((a, i) => {
    const e = a.eye(),
      V = Math.atan2(C.x - e[0], C.z - e[2]),
      d = a.dir,
      fy = a.hn > CINE.n - 9 && hyp(d[0], d[2]) > 0.2 ? Math.atan2(d[0], d[2]) : a.b.yaw,
      ph = wrapA(V - fy),
      back = Math.abs(ph) > 1.75,
      lit = I > 0.8 && FLAMP.sunAt(e[0], e[1], e[2]),
      off = wrapA(sy - V),
      aoff = Math.abs(off),
      lm = night > 0.25 ? FLAMP.lampAt(e[0], e[2]) : null;
    /* the far side of the face: from where he looks to, beyond the line of his eyes */ let sg =
      Math.abs(ph) > 0.14 && !back
        ? -Math.sign(ph)
        : (S && S.keySg) || (lit ? Math.sign(off) || 1 : lm ? Math.sign(wrapA(lm[0] - V)) || 1 : 1);
    if (o.flip) sg = -sg;
    if (S && !S.keySg && i === 0) S.keySg = sg;
    let ky = V + sg * 1.02,
      ke = 0.56,
      kc = lerpC(skyC, sunC, 0.45),
      kk = 1,
      soft = 0.3,
      ry = V + PI - sg * 0.66,
      re = 0.62,
      rc = skyC,
      rk = 0.55;
    if (lit) {
      if (aoff > 2.0) {
        /* the sun stands behind him: it draws the edge, and what it throws back from the ground and the walls lights the face */ ry = sy;
        re = Math.max(0.16, se);
        rc = paleC(TODCUR.sun, 0.45);
        rk = 1.5;
        kc = lerpC(sunC, skyC, 0.25);
        kk = 0.92;
        soft = 0.42;
      } else if (aoff > 0.5) {
        /* it comes from the side: it is the key itself */ ky = sy;
        ke = Math.max(0.24, se);
        kc = sunC;
        kk = 1.1;
        soft = 0.16;
        ry = V + PI + Math.sign(off) * 0.55;
      } else {
        /* it stands behind the lens and would make the face flat: the lamp goes round to the side */ ky =
          V + (Math.sign(off) || sg) * 0.95;
        ke = Math.max(0.35, se);
        kc = sunC;
        kk = 1.05;
        soft = 0.24;
        ry = V + PI - (Math.sign(off) || sg) * 0.7;
      }
    } else if (night > 0.3) {
      const c = lm && lm[2] > 0.02 ? paleC(lm[1], 0.62) : [1, 0.88, 0.74];
      if (lm && lm[2] > 0.05) {
        const q = wrapA(lm[0] - V);
        if (Math.abs(q) > 0.45 && Math.abs(q) < 1.75) ky = lm[0];
      }
      kc = lerpC(kc, c, night);
      ke = 0.72;
      kk = 0.82;
      soft = 0.26;
      rc = lerpC(skyC, [0.46, 0.72, 1], night);
      rk = 0.62;
    }
    if (back) {
      kk *= 0.3;
      rk *= 1.25;
      ry = V + PI * 0.8 * (sg || 1);
    }
    const K = o.key || {},
      R = o.rim || {},
      m = i === 0 ? 1 : 0.9;
    if (K.yaw !== undefined) ky = K.yaw * D2;
    if (K.cam !== undefined) ky = V + K.cam * D2;
    if (K.loc !== undefined) ky = STAGE.yaw + K.loc * D2;
    if (R.loc !== undefined) ry = STAGE.yaw + R.loc * D2;
    if (K.el !== undefined) ke = K.el * D2;
    if (K.col) kc = K.col;
    if (K.soft !== undefined) soft = K.soft;
    kk *= K.k ?? 1;
    if (R.yaw !== undefined) ry = R.yaw * D2;
    if (R.cam !== undefined) ry = V + R.cam * D2;
    if (R.el !== undefined) re = R.el * D2;
    if (R.col) rc = R.col;
    rk *= R.k ?? 1;
    /* a dark skin takes more light, a pale one less, so that both keep their drawing */ const sk = a.p.o.skin || [0.28, 0.13, 0.07],
      lum = Math.max(0.02, sk[0] * 0.3 + sk[1] * 0.59 + sk[2] * 0.11),
      ex = clamp(Math.pow(0.135 / lum, 0.42), 0.72, 1.6);
    P.L.push({ a, kd: dirOf(ky, ke), rd: dirOf(ry, re), kc: mulC(kc, kk * m * ex), rc: mulC(rc, rk), soft });
  });
  P.fc = lerpC(skyC, kcOf(P), 0.3);
  P.fill = o.fill ?? lerp(0.15, 0.11, night);
  P.amb = o.amb ?? lerp(0.34, 0.42, night);
  P.k = o.k ?? 1;
  return P;
};
const kcOf = P => (P.L.length ? paleC(P.L[0].kc, 0) : [1, 1, 1]);
/* ---------- the shadow of the key: two small pictures, side by side, of nothing but people ---------- */
FLAMP.setup = function () {
  const N = (FLAMP.tile = [0, 384, 512, 1024][Q.level]),
    on = N && !CHEAP,
    W = on ? N : 4;
  for (const q of [FLAMP.rt, FLAMP.blank])
    if (q) {
      q.dispose();
      q.depthTexture && q.depthTexture.dispose();
    }
  FLAMP.rt = FLAMP.blank = null;
  const d = new THREE.DepthTexture(W * 2, W, THREE.UnsignedIntType);
  d.compareFunction = THREE.LessEqualCompare;
  d.minFilter = d.magFilter = THREE.LinearFilter;
  const T = new THREE.WebGLRenderTarget(W * 2, W, {
    depthTexture: d,
    generateMipmaps: false,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });
  /* drawn empty once, and there even when no lamp throws shadows: every person's surface asks for this picture, and without a real one the graphics card draws nobody at all */ const t0 =
    renderer.getRenderTarget();
  renderer.setRenderTarget(T);
  renderer.clear();
  renderer.setRenderTarget(t0);
  FLAMP.u.uFD.value = d;
  if (!on) {
    FLAMP.blank = T;
    return;
  }
  FLAMP.rt = T;
  if (!FLAMP.sc) {
    FLAMP.sc = new THREE.Scene();
    FLAMP.sc.matrixWorldAutoUpdate = false;
    FLAMP.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4.2);
  }
};
FLAMP.shadows = function (P) {
  const T = FLAMP.rt;
  if (!T || !HUM.ready || !HUM.fr) {
    FLAMP.u.uFQ.value.w = 0;
    return;
  }
  const F = HUM.fr,
    sc = FLAMP.sc;
  for (const M of HUM.near) {
    let p = FLAMP.prox.get(M.m);
    if (!p) {
      const mt = M.m.customDepthMaterial;
      if (!mt) continue;
      p = new THREE.Mesh(M.g, mt);
      p.frustumCulled = false;
      p.matrixAutoUpdate = false;
      FLAMP.prox.set(M.m, p);
      sc.add(p);
    }
    p.visible = M.n > 0;
  }
  /* caps, sari ends, beards: small parts of the actors, picked out of the one large draw of all people */ let C = FLAMP.chunk;
  if (!C) {
    const g = new THREE.InstancedBufferGeometry(),
      a = new THREE.InstancedBufferAttribute(new Float32Array(1400 * 4), 4);
    a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', new THREE.BufferAttribute(new Int8Array(CHT * 9), 3));
    g.setAttribute('iR', a);
    const m = new THREE.Mesh(g, F.m.customDepthMaterial);
    m.frustumCulled = false;
    m.matrixAutoUpdate = false;
    sc.add(m);
    C = FLAMP.chunk = { g, a, m };
  }
  let n = 0;
  for (const [i, j] of FLAMP.runs) {
    const k = Math.min(j - i, 1400 - n);
    if (k <= 0) break;
    C.a.array.set(F.A.subarray(i * 4, (i + k) * 4), n * 4);
    n += k;
  }
  C.g.instanceCount = n;
  C.m.visible = n > 0;
  C.a.needsUpdate = true;
  const r = renderer,
    old = r.getRenderTarget(),
    ac = r.autoClear,
    su = r.shadowMap.needsUpdate,
    N = FLAMP.tile,
    h = FLAMP.box,
    cam = FLAMP.cam;
  r.autoClear = false;
  r.shadowMap.needsUpdate = false;
  T.viewport.set(0, 0, N * 2, N);
  r.setRenderTarget(T);
  r.clear();
  for (let i = 0; i < 2; i++) {
    const L = P.L[i];
    if (!L) continue;
    const e = L.a.eye(),
      y = e[1] - 0.16;
    cam.left = -h;
    cam.right = h;
    cam.top = h;
    cam.bottom = -h;
    cam.updateProjectionMatrix();
    cam.position.set(e[0] + L.kd[0] * 2.1, y + L.kd[1] * 2.1, e[2] + L.kd[2] * 2.1);
    cam.up.set(0, 1, 0);
    cam.lookAt(e[0], y, e[2]);
    cam.updateMatrixWorld();
    T.viewport.set(i * N, 0, N, N);
    r.setRenderTarget(T);
    r.render(sc, cam);
    FLAMP.u.uFM.value[i]
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(cam.projectionMatrix)
      .multiply(cam.matrixWorldInverse);
  }
  r.setRenderTarget(old);
  r.autoClear = ac;
  r.shadowMap.needsUpdate = su;
  FLAMP.u.uFQ.value.set(0.0085 / FLAMP.box, 0.0045, 0.0012, 1);
};
/* once a frame, before the picture is drawn */
FLAMP.frame = function (s) {
  const u = FLAMP.u;
  if (FLAMP.off || !s || !HUM.ready || !(s.a || s.b || s.two || s.lampsOn)) {
    u.uFS.value.w = 0;
    FLAMP.on = false;
    FLAMP.runs.length = 0;
    return;
  }
  if (!s.plan || s.plan.at !== s.cutId || s.n < 4) {
    FLAMP.plan(s, CINE.S);
    s.plan.at = s.cutId;
  }
  const P = s.plan,
    ex = 1 / Math.max(0.5, finalPass.uniforms.toneMappingExposure.value),
    E = 3.7 * ex * P.k;
  for (let i = 0; i < 3; i++) {
    const L = P.L[i],
      A = u.uFA.value[i];
    if (!L || !CINE.all.has(L.a)) {
      A.w = 0;
      continue;
    }
    const e = L.a.eye(),
      add = CINE.S && CINE.S.passing ? CINE.S.passing() : null;
    /* lamps, signs, headlights that go by: S.passing = () => [r, g, b], added to the key */ A.set(
      e[0],
      e[1],
      e[2],
      L.a.seat ? 0.75 : 1.05,
    );
    u.uFK.value[i].set(L.kd[0], L.kd[1], L.kd[2], L.soft);
    {
      const d = L.a.dir;
      u.uFR.value[i].set(L.rd[0], L.rd[1], L.rd[2], d && hyp(d[0], d[2]) > 0.2 ? Math.atan2(d[0], d[2]) : L.a.b.yaw);
    }
    u.uFKc.value[i].set((L.kc[0] + (add ? add[0] : 0)) * E, (L.kc[1] + (add ? add[1] : 0)) * E, (L.kc[2] + (add ? add[2] : 0)) * E);
    {
      const nk = E * (CINE.S && CINE.S.neon !== undefined ? CINE.S.neon : 1);
      /* a tube that flickers: S.neon = 0..1 */ u.uFRc.value[i].set(L.rc[0] * nk, L.rc[1] * nk, L.rc[2] * nk);
    }
  }
  u.uFFc.value.set(P.fc[0] * E * P.fill, P.fc[1] * E * P.fill, P.fc[2] * E * P.fill);
  /* when a film goes over into play the lamps go down with it */ u.uFS.value.set(
    1,
    P.amb,
    0.1,
    P.L.length ? 1 - (s.settle ? s.settle.k || 0 : 0) : 0,
  );
  FLAMP.on = P.L.length > 0;
  FLAMP.shadows(P);
  FLAMP.runs.length = 0;
};
/* lamps for all shots of this scene from now on; null = by themselves again. exp: how open the lens is, 1 = as in play. The lamps make up for it, so .65 leaves the faces as they are and lets the room behind them sink back */
Film.prototype.lamps = function (o) {
  FLAMP.want = o;
  this.expK = o && o.exp;
  this.keySg = 0;
  for (const s of [CINE.shot]) if (s) s.plan = null;
};

/* ---------- last touches before the picture is drawn: is anything in the way, fade, focus, lamps, finish ---------- */
CINE.develop = function () {
  if (!this.on || !this.shot) OPER.through(null); /* whatever ends a film: he has his head again */
  /* behind the loading picture (19x draws four pictures there) lens, lamps and their shadows are made ready, or the first cut would give a jerk */ if (
    this.warming > 0 &&
    !this.on
  ) {
    this.warming--;
    const D = this.dof;
    if (D) {
      D.enabled = true;
      D.z = 3;
      D.mm = 50;
      D.T = 2;
    }
    if (HUM.ready) FLAMP.shadows({ L: [0, 1].map(i => ({ a: { eye: () => [PL.x + i, PL.y + 1.6, PL.z] }, kd: [0.5, 0.5, 0.5] })) });
    if (!this.warming) {
      if (D) D.enabled = false;
      FLAMP.u.uFQ.value.w = 0;
    }
    return;
  }
  const s = this.on && this.shot,
    dt = clamp(GU.uTime.value - (this.tD ?? 0), 0, 0.1);
  this.tD = GU.uTime.value;
  if (s && !s.seen && s.n > 0 && this.fade < 0.98) {
    s.seen = true;
    const L = s.list,
      m = L && s.face ? L.length : 0;
    for (let i = 0; i < m; i++) {
      if (i) {
        const n = s.n;
        s.use(i);
        s.n = 0;
        this.camera(0);
        s.n = n;
      }
      if (this.peek(s.face())) {
        if (i) this.log.push([this.S ? this.S.name : '', 'moved ' + s.name + ' ' + i, 0]);
        break;
      }
      if (i === m - 1 && m > 1) {
        s.use(0);
        s.n = 0;
        this.camera(0);
        this.log.push([this.S ? this.S.name : '', 'COVERED ' + s.name, 0]);
      }
    }
  }
  const u = finalPass.uniforms.uFade;
  if (this.fade > 0.002 || this.faded) {
    u.value = Math.max(GAME.fade || ATTRACT.on ? u.value : 0, this.fade);
    this.faded = this.fade > 0.002;
  }
  OPTIC.step(dt);
  const D = this.dof;
  if (D) {
    let e = null;
    if (s && s.k > 0 && s.foc) {
      e = 1;
    }
    D.enabled = !!e && BOKEH.on && SET.dof !== 0;
    if (e) {
      D.z = OPTIC.focus(s, dt);
      D.T = (s.T || 3.4 / clamp(s.k, 0.25, 2)) * (s.settle ? 1 + 40 * (s.settle.k || 0) : 1);
      D.mm = s.settle ? lerp(OPER.mm, 24, s.settle.k || 0) : OPER.mm;
    }
  }
  /* no drops of water on the lens of a film: each of them shows a small upside-down picture, and sooner or later one sits on a face. They come back when play takes over */ if (
    s
  ) {
    const r = finalPass.uniforms.uRainL;
    if (r) r.value *= s.settle ? s.settle.k || 0 : 0;
  }
  /* S.airK: how much of the haze of heavy rain a film lets into its pictures, 0 to 1. A long lens looks through a lot of air */ if (
    s &&
    this.S &&
    this.S.airK !== undefined
  ) {
    const r = GU.uRain.value,
      k = s.settle ? lerp(this.S.airK, 1, s.settle.k || 0) : this.S.airK;
    GU.uFogD.value = TODCUR.fogD * (1 + (r * 0.5 + r * r * 1.9) * k);
  }
  {
    const k = s && this.S && this.S.expK;
    if (k) finalPass.uniforms.toneMappingExposure.value *= s.settle ? lerp(k, 1, s.settle.k || 0) : k;
  }
  FLAMP.frame(s);
  GRADE.step(!!s && !s.settle, dt);
};
/* the headlamp of the car you drive is free during a film. o.lamp of a shot turns it into a light on a thing; else it stays dark while the film lamps burn */
CINE.light = function () {
  if (!headSpot || !headSpot.visible) return false;
  const s = this.shot;
  if (s && s.lamp) {
    const [p, q, k = 2] = s.lamp;
    this.lit = true;
    headSpot.position.set(...p);
    headSpot.target.position.set(...q);
    headSpot.angle = 1.0;
    headSpot.color.setRGB(1, 0.84, 0.6);
    headSpot.intensity = (Math.pow(Math.max(0.2, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])), 1.55) * k) / Math.max(0.6, TODCUR.exp);
    return true;
  }
  if (!s || !(s.a || s.b)) return false;
  this.lit = true;
  headSpot.intensity = 0;
  return true;
};
{
  let id = 0;
  const c = Film.prototype.cut;
  Film.prototype.cut = function (s) {
    if (s) {
      s.cutId = ++id;
      s.plan = null;
      s.seen = false;
      s.rack = null;
    }
    return c.call(this, s);
  };
}
if (typeof warmUp === 'function') {
  const f = warmUp;
  warmUp = async say => {
    CINE.warming = 4;
    await f(say);
    CINE.warming = 0;
    if (CINE.dof && !CINE.on) CINE.dof.enabled = false;
  };
}
{
  const c = CINE.close;
  CINE.close = function (S) {
    FLAMP.want = null;
    GRADE.want = null;
    OPTIC.slim = 0;
    OPTIC.t = 0;
    FLAMP.u.uFS.value.w = 0;
    FLAMP.on = false;
    if (this.dof) this.dof.enabled = false;
    return c.call(this, S);
  };
}
HOOK.load.push(() => {
  FLAMP.setup();
  {
    const f = proSetup;
    proSetup = function () {
      f();
      FLAMP.setup();
    };
  }
  /* which triangles of the large draw belong to the actors */ {
    const f = drawPerson;
    drawPerson = function (c, l) {
      if (!c.cine || !CINE.on || !HUM.fr) return f(c, l);
      const F = HUM.fr,
        n = F.n;
      f(c, l);
      if (HUM.fr === F && F.n > n) FLAMP.runs.push([n, F.n]);
    };
  }
});
