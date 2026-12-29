/* ============================================================
   14e  THE SEA AND BOATS: one swell for the picture and for everything that floats, the sand running down into it,
        jetties, speedboats, wakes
   ============================================================ */
/* ---------- the swell: [direction x, z, wave length, height]; monsoon seas come in from the south-west ---------- */
const SWELL = [
  [0.8, -0.6, 34, 0.095],
  [0.6, -0.8, 21, 0.07],
  [0.95, -0.31, 12.5, 0.042],
  [0.35, -0.94, 7.7, 0.025],
  [-0.25, -0.97, 4.9, 0.013],
].map(([x, z, L, a]) => ({ x, z, L, a, k: TAU / L, w: Math.sqrt((9.8 * TAU) / L) }));
const seaAmp = x => (1 - 0.5 * smooth(-100, 700, x)) * (1 + 1.9 * GU.uRain.value);
function seaY(x, z) {
  const t = GU.uTime.value,
    A = seaAmp(x);
  let h = 0;
  for (const s of SWELL) h += s.a * Math.sin((x * s.x + z * s.z) * s.k - t * s.w);
  return SEA_Y + h * A;
}
/* a sheet of water that is fine near the eye and coarse far away, bent by the same swell */
const SEAG = { far: { value: 1 }, on: false };
function seaSetup() {
  const c = [0];
  for (let i = 1; i <= 80; i++) c.push((0.6 * (Math.pow(1.055, i) - 1)) / 0.055);
  c.push(4500);
  const X = c
      .slice(1)
      .reverse()
      .map(v => -v)
      .concat(c),
    n = X.length,
    p = new Float32Array(n * n * 3),
    ix = new Uint16Array((n - 1) * (n - 1) * 6);
  let k = 0;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      p[k++] = X[i];
      p[k++] = 0;
      p[k++] = X[j];
    }
  k = 0;
  for (let j = 0; j < n - 1; j++)
    for (let i = 0; i < n - 1; i++) {
      const a = j * n + i;
      ix[k++] = a;
      ix[k++] = a + n;
      ix[k++] = a + 1;
      ix[k++] = a + 1;
      ix[k++] = a + n;
      ix[k++] = a + n + 1;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  const m = seaMesh.material,
    f = m.fragmentShader,
    N0 = 'vec3 N=normalize(vec3(n.x*k,1.,n.y*k));';
  if (!f.includes(N0)) return; /* somebody changed the water: leave it alone */
  const sw =
    'vec3 swell(vec2 p,float d,float r){ float A=mix(1.,.5,smoothstep(-100.,700.,p.x))*(1.+1.9*r),q,f; vec3 o=vec3(0.); ' +
    SWELL.map(
      s =>
        `q=dot(p,vec2(${s.x.toFixed(3)},${s.z.toFixed(3)}))*${s.k.toFixed(5)}-uTime*${s.w.toFixed(5)}; f=${s.a.toFixed(4)}*(1.-smoothstep(${(s.L * 4).toFixed(1)},${(s.L * 15).toFixed(1)},d)); o+=f*vec3(sin(q),cos(q)*${(s.k * s.x).toFixed(5)},cos(q)*${(s.k * s.z).toFixed(5)});`,
    ).join(' ') +
    ' return o*A; }';
  SEAG.glsl = sw;
  m.uniforms.uSeaFar = SEAG.far;
  m.vertexShader =
    'uniform float uTime,uRain,uSeaFar; varying vec3 vWPos; varying vec3 vSw; ' +
    sw +
    ' void main(){ vec3 p=position; if(max(abs(p.x),abs(p.z))>1500.) p.xz*=uSeaFar; vec4 w=modelMatrix*vec4(p,1.); vSw=swell(w.xz,distance(w.xz,cameraPosition.xz),uRain); w.y+=vSw.x; vWPos=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
  m.side = THREE.DoubleSide;
  m.fragmentShader = f
    .replace(
      'uniform vec3 uSea; void main(){',
      `uniform vec3 uSea; varying vec3 vSw; vec3 belowSea(){ vec3 V=normalize(cameraPosition-vWPos); vec2 p=vWPos.xz; float t=uTime; vec3 a=texture2D(uWaterN,p/8.3+t*vec2(.03,.04)).xyz,b=texture2D(uWaterN,p/2.9-t*vec2(.05,.035)).xyz; vec2 n=(a.xy+b.xy-1.)*.62-vSw.yz; vec3 N=normalize(vec3(n.x,1.,n.y)); float c=abs(dot(V,N)),k=smoothstep(.58,.80,c); vec3 T=normalize(vec3(-V.x*1.5+n.x*.4,max(-V.y,.05),-V.z*1.5+n.y*.4)); vec3 sk=skyBase(T)*vec3(.42,.70,.66)+uSunCol*(pow(max(dot(T,uSun),0.),30.)*1.6+.05*max(uSun.y,0.)); return mix(uFogA*(1.1+1.4*smoothstep(.55,.8,a.z*.5+b.z*.5)),sk,k*.85); } void main(){ if(!gl_FrontFacing){ gl_FragColor=vec4(applyHaze(belowSea(),vWPos),1.); return; }`,
    )
    .replace(N0, 'n*=1.-.35*smoothstep(20.,160.,cameraPosition.y); vec3 N=normalize(vec3(n.x*k-vSw.y,1.,n.y*k-vSw.z));')
    .replace(
      'float crest=smoothstep(.62,.95,a.z*.6+c.z*.5);',
      'float hi_=smoothstep(14.,90.,cameraPosition.y-vWPos.y); float crest=smoothstep(.62,.95,mix(a.z*.6+c.z*.5,texture2D(uWaterN,p/53.+t*vec2(.008,.005)).z*.35+texture2D(uWaterN,p.yx/137.-t*.003).z*.45+e.z*.25,hi_))*(1.-.55*hi_)+.10*smoothstep(.05,.22,vSw.x);',
    )
    .replace(
      'float foam=smoothstep(.80,.97,a.z*.55+b.z*.5)',
      'float foam=smoothstep(.80-.10*uRain,.97,a.z*.55+b.z*.5+vSw.x*.25)*(1.-.7*hi_)',
    );
  m.needsUpdate = true;
  seaMesh.geometry.dispose();
  seaMesh.geometry = g;
  seaMesh.scale.set(1, 1, 1);
  SEAG.on = true;
}
/* called just before each picture: the fine part of the sheet follows the eye */
function seaStep() {
  if (!SEAG.on) return;
  seaMesh.position.x = Math.round(camera.position.x / 1.2) * 1.2;
  seaMesh.position.z = Math.round(camera.position.z / 1.2) * 1.2;
  SEAG.far.value = HIGH.a > 0.02 ? 6 : 1;
}

/* ---------- where land runs down into the water: Chowpatty's sand, the Gateway's steps ---------- */
const SHORE = { seg: [], box: null, W: 30, m: null },
  CHOW = MAP.beach[0];
/* houses stay off the sand: the circles are what the open-land builder keeps clear */ if (CHOW) {
  const [x0, z0, x1, z1] = [-1818, -2310, -960, -1877];
  let n = 0;
  for (let x = x0; x < x1; x += 27) for (let z = z0; z < z1; z += 27) if (inRing(CHOW, x, z)) LMK['sand' + n++] = { x, z, r: 14 };
}
function shoreSetup() {
  if (!CHOW) return;
  /* edges of the sand with water on the other side */ const S = SHORE.seg,
    n = CHOW.length / 2;
  let ar = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    ar += CHOW[i * 2] * CHOW[j * 2 + 1] - CHOW[j * 2] * CHOW[i * 2 + 1];
  }
  const sg = ar > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      ax = CHOW[i * 2],
      az = CHOW[i * 2 + 1],
      bx = CHOW[j * 2],
      bz = CHOW[j * 2 + 1],
      l = hyp(bx - ax, bz - az);
    if (l < 3) continue;
    const nx = ((bz - az) / l) * sg,
      nz = (-(bx - ax) / l) * sg,
      mx = (ax + bx) / 2 + nx * 9,
      mz = (az + bz) / 2 + nz * 9;
    if (LAND(mx, mz) || blockAt(mx, mz) >= 0 || inRing(CHOW, mx, mz)) continue;
    S.push([ax, az, bx, bz, nx, nz, l]);
  }
  if (!S.length) return;
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9;
  for (const s of S) {
    a = Math.min(a, s[0], s[2]);
    c = Math.max(c, s[0], s[2]);
    b = Math.min(b, s[1], s[3]);
    d = Math.max(d, s[1], s[3]);
  }
  const W = SHORE.W;
  SHORE.box = [a - W, b - W, c + W, d + W];
}
const sandY = d => (d > SHORE.W ? -3.84 - (d - SHORE.W) * 0.14 : 0.06 - 3.9 * Math.pow(sat(d / SHORE.W), 0.82));
function shoreAt(x, z, deep) {
  const W = deep ? 62 : SHORE.W,
    m = W - SHORE.W;
  let g = -99;
  const B = SHORE.box;
  if (B && x > B[0] - m && x < B[2] + m && z > B[1] - m && z < B[3] + m) {
    let d = 1e9;
    for (const s of SHORE.seg) {
      const ex = s[2] - s[0],
        ez = s[3] - s[1],
        t = sat(((x - s[0]) * ex + (z - s[1]) * ez) / (s[6] * s[6])),
        q = hyp(s[0] + ex * t - x, s[1] + ez * t - z);
      if (q < d) d = q;
    }
    if (d < W) g = sandY(d);
  }
  /* the stone steps in front of the arch */ const dx = x - 1009,
    dz = z - 1438;
  if (dx * dx + dz * dz < 1300) {
    const c = Math.cos(0.672),
      s = Math.sin(0.672),
      u = dx * c - dz * s,
      v = dx * s + dz * c;
    if (Math.abs(u) < 15 && v > 19 && v < 26.9) g = Math.max(g, CURB - 0.08 - Math.max(0, Math.floor((v - 20) / 0.42)) * 0.22);
  }
  return g;
}
const seaBed = (x, z) => {
  const g = dryAt(x, z);
  if (g > -1) return g;
  return Math.max(
    shoreAt(x, z, 1),
    -7.5 - 1.2 * Math.sin(x * 0.021) * Math.sin(z * 0.017) - 0.5 * Math.sin(x * 0.11 + z * 0.06) * Math.sin(z * 0.09),
  );
};
function buildShore() {
  if (!SHORE.seg.length) return;
  const P = [],
    N = [],
    G = [],
    I = [],
    R = 12;
  /* join the edges into a strip with mitred corners */ for (const s of SHORE.seg) {
    const n = Math.max(1, Math.round(s[6] / 9)),
      nb = q =>
        SHORE.seg.find(
          o =>
            o !== s &&
            (q
              ? hyp(o[0] - s[2], o[1] - s[3]) < 0.5 || hyp(o[2] - s[2], o[3] - s[3]) < 0.5
              : hyp(o[2] - s[0], o[3] - s[1]) < 0.5 || hyp(o[0] - s[0], o[1] - s[1]) < 0.5),
        ),
      A = nb(0),
      B = nb(1),
      mit = o => {
        if (!o) return [s[4], s[5]];
        let x = s[4] + o[4],
          z = s[5] + o[5];
        const l = hyp(x, z) || 1;
        x /= l;
        z /= l;
        const k = Math.min(1.7, 1 / Math.max(0.4, x * s[4] + z * s[5]));
        return [x * k, z * k];
      },
      ma = mit(A),
      mb = mit(B),
      b = P.length / 3;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = lerp(s[0], s[2], t),
        z = lerp(s[1], s[3], t),
        ox = lerp(ma[0], mb[0], t),
        oz = lerp(ma[1], mb[1], t);
      for (let j = 0; j <= R; j++) {
        const d = SHORE.W * (j / R) ** 1.25 - (j ? 0 : 0.4),
          y = j ? sandY(d) : 0.062;
        P.push(x + ox * d, y, z + oz * d);
        const sl = ((0.82 * 3.9) / SHORE.W) * Math.pow(Math.max(0.02, d / SHORE.W), -0.18),
          l = Math.hypot(sl, 1);
        N.push((s[4] * sl) / l, 1 / l, (s[5] * sl) / l);
        const wet = smooth(-2.0, -2.6, y);
        G.push(K.sand, (KIT_M[K.sand] / 8) * 255, (lerp(1.05, 0.52, wet) * 255) / 1.6, 0);
      }
      if (i)
        for (let j = 0; j < R; j++) {
          const a = b + (i - 1) * (R + 1) + j,
            c = a + R + 1,
            e = (s[2] - s[0]) * s[5] - (s[3] - s[1]) * s[4];
          if (e > 0) I.push(a, a + 1, c, a + 1, c + 1, c);
          else I.push(a, c, a + 1, a + 1, c, c + 1);
        }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute(
    'aGr',
    new THREE.BufferAttribute(
      Uint8Array.from(G, v => clamp(Math.round(v), 0, 255)),
      4,
      true,
    ),
  );
  g.setIndex(I);
  g.computeBoundingSphere();
  const m = (SHORE.m = new THREE.Mesh(g, MAT.ground));
  m.receiveShadow = true;
  m.layers.set(LAYER_NOREF);
  m.renderOrder = 9;
  scene.add(m);
}

/* ---------- jetties ---------- */
const JETTY = { x: 944, z: 1445, yaw: 0.06, L: 50, W: 2.6 },
  LINKJ = { x: -684, z: 1000, yaw: -2.255 },
  MOOR = [];
/* tyres, bollards, planks and piles for a low stage at the water's edge. Current frame, stairs run towards +z */
function stairsDown(g, x0, x1, z0, z1, ya, yb) {
  const n = Math.ceil(Math.abs(ya - yb) / 0.19);
  g.mat(K.stone, 0xcabfa6, 0.6);
  for (let i = 0; i < n; i++) {
    const a = lerp(z0, z1, i / n),
      b = lerp(z0, z1, (i + 1) / n),
      y = lerp(ya, yb, (i + 1) / n);
    g.box(x0, y - 0.5, Math.min(a, b), x1, y, Math.max(a, b));
  }
  deckIn(g, x0, Math.min(z0, z1), x1, Math.max(z0, z1), z1 > z0 ? ya : yb, z1 > z0 ? yb : ya);
}
function tyre(g, x, y, z, ax) {
  const P = [];
  for (let k = 0; k <= 10; k++) {
    const a = (k / 10) * TAU;
    P.push([0.27 + Math.cos(a) * 0.1, Math.sin(a) * 0.09]);
  }
  g.push();
  g.mtx(ax === 'x' ? new M4().makeRotationZ(PI / 2).setPosition(x, y, z) : new M4().makeRotationX(PI / 2).setPosition(x, y, z));
  g.mat(K.plain, 0x1a1a1b, 0.92);
  g.lathe(0, 0, P, 18);
  g.pop();
  g.mat(K.plain, 0xb8a988, 0.9);
  g.tube(
    [
      [x, y + 0.27, z],
      [x, y + 0.75, z],
    ],
    0.012,
    4,
  );
}
function bollard(g, x, y, z) {
  g.mat(K.metal, 0x23282c, 0.6, 0.4);
  g.lathe(
    x,
    z,
    [
      [0.17, y],
      [0.15, y + 0.05],
      [0.09, y + 0.1],
      [0.085, y + 0.27],
      [0.15, y + 0.31],
      [0.15, y + 0.36],
      [0.09, y + 0.4],
      [0.01, y + 0.41],
    ],
    12,
  );
}
function lowStage(g, x0, z0, x1, z1, y, side) {
  g.mat(K.concrete, 0xa9a397, 0.8);
  g.box(x0, y - 0.42, z0, x1, y - 0.05, z1);
  g.mat(K.wood, 0xa58a68, 0.85);
  for (let v = z0; v < z1 - 0.02; v += 0.18)
    g.box(x0, y - 0.05, v, x1, y - 0.001 * (Math.round(v / 0.18) & 1), Math.min(z1, v + 0.165), 'd');
  g.mat(K.mossy, 0xffffff, 0.5);
  for (const x of [x0 + 0.4, x1 - 0.4])
    for (let v = z0 + 0.5; v < z1; v += Math.max(1.5, (z1 - z0 - 1) / Math.max(1, Math.round((z1 - z0) / 3))))
      g.cyl(x, -8, v, 0.19, y - 0.4, 0.19, 10, false);
  for (let v = z0 + 0.8; v < z1 - 0.3; v += 1.5) tyre(g, side > 0 ? x1 + 0.1 : x0 - 0.1, y - 0.35, v, 'x');
  for (const v of [z0 + 0.6, z1 - 0.6]) bollard(g, side > 0 ? x1 - 0.3 : x0 + 0.3, y, v);
  deckIn(g, x0, z0, x1, z1, y);
}
function landingStage(g, x, z, y) {
  /* on the side of the helipad pier */ g.mat(K.wood, 0xb8966f, 0.8);
  for (let v = z; v < z + 1.68; v += 0.17) g.box(x, y - 0.05, v, x + 1.9, y, v + 0.155);
  g.mat(K.metal, 0x59656b, 0.5, 0.5);
  for (const v of [z + 0.05, z + 1.6]) g.box(x - 0.1, y - 0.25, v - 0.05, x + 1.9, y - 0.05, v + 0.05);
  deckIn(g, x - 0.1, z, x + 1.9, z + 1.7, y);
  railing(g, x + 1.86, z, z + 1.7, y);
  g.push();
  g.pop();
  stairsDown(g, x + 0.25, x + 1.8, z + 1.7, z + 8.2, y, -1.86);
  railing(g, x + 1.86, z + 1.7, z + 8.2, y, -1.86);
  railing(g, x + 0.2, z + 1.7, z + 8.2, y, -1.86);
  lowStage(g, x + 0.15, z + 8.2, x + 6.4, z + 14.8, -1.86, 1);
  g.mat(K.metal, 0x59656b, 0.5, 0.5);
  for (const v of [z + 3.4, z + 6.2]) g.box(x + 0.3, -2.4, v - 0.08, x + 1.75, lerp(y, -1.86, (v - z - 1.7) / 6.5) - 0.5, v + 0.08);
  PIERS.push([...inFr(PIER, x + 1, z + 4.8), 0.8]);
  const p = inFr(PIER, x + 6.4 + 1.62, z + 11.4);
  MOOR.push({ t: 'speed', x: p[0], z: p[1], yaw: PIER.yaw });
}
function buildHarbour() {
  const W = g => (x, z) => [g.ox + x * g.cs + z * g.sn, g.oz - x * g.sn + z * g.cs],
    add = g => {
      const m = new THREE.Mesh(g.geo(), MAT.kit);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      SITES.push(m);
    };
  {
    /* Apollo Bunder: a long stone jetty with a stage on either side, in front of the Taj */ const J = JETTY,
      g = new GB(30000),
      y = CURB + 0.03;
    g.at(J.x, 0, J.z, J.yaw);
    g.W = W(g);
    const L = J.L,
      w = J.W;
    g.mat(K.stone, 0xd9ccb2, 0.6);
    g.box(-w, y - 0.06, -3, w, y, L);
    g.mat(K.concrete, 0xb0a998, 0.8);
    g.box(-w + 0.1, y - 0.75, -1, w - 0.1, y - 0.06, L - 0.05, 't');
    for (const s of [-1, 1]) {
      g.mat(K.basalt, 0xd8cbb0, 0.6);
      for (const [a, b] of [
        [1, 18.2],
        [20.3, L],
      ])
        g.box(s > 0 ? w - 0.32 : -w, y - 0.001, a, s > 0 ? w : -w + 0.32, y + 0.14, b);
      const a = s > 0 ? w : -w - 1.7;
      g.mat(K.stone, 0xcabfa6, 0.6);
      g.box(a, -3.2, 18.2, a + 1.7, y, 20.02);
      deckIn(g, a, 18.2, a + 1.7, 20.02, y);
      railing(g, s > 0 ? w + 1.64 : -w - 1.64, 18.2, 20, y);
    }
    deckIn(g, -w, -3, w, L, y);
    for (let v = 4; v < L; v += 5.6)
      for (const s of [-1, 1]) {
        g.mat(K.concrete, 0xb3ac9c, 0.8);
        g.cyl(s * 1.75, -1.6, v, 0.3, y - 0.7, 0.3, 12, false);
        g.mat(K.mossy, 0xffffff, 0.5);
        g.cyl(s * 1.75, -8, v, 0.32, -1.6, 0.31, 12, false);
        PIERS.push([...g.W(s * 1.75, v), 0.45]);
      }
    /* the head */ g.mat(K.stone, 0xd9ccb2, 0.6);
    g.box(-9, y - 0.06, L, 9, y, L + 7);
    g.mat(K.concrete, 0xb0a998, 0.8);
    g.box(-8.9, y - 0.8, L + 0.05, 8.9, y - 0.06, L + 6.95, 't');
    deckIn(g, -9, L, 9, L + 7, y);
    for (const u of [-7.6, -2.6, 2.6, 7.6])
      for (const v of [L + 1.2, L + 5.8]) {
        g.mat(K.concrete, 0xb3ac9c, 0.8);
        g.cyl(u, -1.6, v, 0.34, y - 0.75, 0.34, 12, false);
        g.mat(K.mossy, 0xffffff, 0.5);
        g.cyl(u, -8, v, 0.36, -1.6, 0.35, 12, false);
        PIERS.push([...g.W(u, v), 0.5]);
      }
    /* low stages with steps, one each side, and tyres on the head */ for (const s of [-1, 1]) {
      const a = s > 0 ? w : -w - 1.7,
        b = s > 0 ? w + 1.7 : -w;
      stairsDown(g, a, b, 20, 28, y, -1.86);
      lowStage(g, s > 0 ? w : -w - 4.4, 28, s > 0 ? w + 4.4 : -w, 40, -1.86, s);
      railing(g, s > 0 ? b - 0.06 : a + 0.06, 20, 28, y, -1.86);
      g.mat(K.stone, 0xcabfa6, 0.6);
      g.box(a, -3.2, 20.1, b, -1.9, 28);
      PIERS.push([...g.W((a + b) / 2, 22), 0.8], [...g.W((a + b) / 2, 26), 0.8]);
    }
    for (let u = -7.5; u < 8; u += 2.5) tyre(g, u, y - 0.55, L + 7.1, 'z');
    for (const u of [-7.8, 0, 7.8]) bollard(g, u, y, L + 6.4);
    for (const s of [-1, 1]) for (const v of [L + 1.5, L + 5.5]) bollard(g, s * 8.4, y, v);
    for (const [u, v] of [
      [-2.2, 6],
      [2.2, 17],
      [-2.2, 43],
      [6.5, L + 3.5],
      [-6.5, L + 3.5],
    ])
      lampPost(g, u, y, v);
    /* waiting benches, a ticket hut with a tiled roof */ g.mat(K.wood, 0x8a6a48, 0.7);
    for (const v of [9, 14, 46]) {
      g.box(-2.25, y + 0.42, v, -1.75, y + 0.48, v + 1.8);
      for (const q of [0.2, 1.6]) g.bx(-2.0, y, v + q, 0.4, 0.42, 0.08, 'd');
    }
    g.mat(K.plaster, 0xf0dfb8, 0.7);
    g.box(-3.2, y, L + 2.2, -0.8, y + 2.3, L + 4.6, 'd');
    g.mat(K.wood, 0x2f5f7c, 0.6);
    g.box(-2.6, y + 0.95, L + 4.6, -1.4, y + 1.75, L + 4.66);
    g.mat(K.wood, 0x6b4a2e, 0.7);
    g.box(-2.75, y + 0.85, L + 4.6, -1.25, y + 0.93, L + 4.95);
    g.mat(K.tile, 0xffffff, 0.6);
    g.hip(-3.2, L + 2.2, -0.8, L + 4.6, y + 2.3, 0.9, 0.35);
    solidIn(g, -3.2, L + 2.2, -0.8, L + 4.6, y + 2.3);
    add(g);
    for (const [s, v, t, q] of [
      [1, 34, 'speed', 0],
      [-1, 34, 'speed', PI],
    ]) {
      const p = g.W(s * (w + 4.4 + 1.62), v);
      MOOR.push({ t, x: p[0], z: p[1], yaw: J.yaw + q });
    }
  }
  {
    /* a plank jetty on trestles beside the foot of the Sea Link */ const g = new GB(9000),
      J = LINKJ,
      y = 0.22;
    g.at(J.x, 0, J.z, J.yaw);
    g.W = W(g);
    g.mat(K.wood, 0xa58a68, 0.85);
    for (let v = -4; v < 27; v += 0.2) g.box(-1.2, y - 0.06, v, 1.2, y - 0.002 * (Math.round(v / 0.2) & 1), v + 0.182);
    deckIn(g, -1.2, -4, 1.2, 27, y);
    for (let v = 1; v < 27; v += 4.2)
      for (const s of [-1, 1]) {
        g.mat(K.bark, 0xb8a58c, 0.85);
        g.tube(
          [
            [s * 1.05, y + 0.9 * (Math.round(v / 4.2) & 1), v],
            [s * 1.35, -8, v],
          ],
          0.13,
          8,
        );
        g.tube(
          [
            [s * 1.2, y - 0.15, v],
            [-s * 1.3, -2.4, v],
          ],
          0.06,
          6,
        );
        PIERS.push([...g.W(s * 1.2, v), 0.22]);
      }
    for (const s of [-1.05, 1.05]) {
      g.mat(K.wood, 0x7c6248, 0.85);
      g.box(s - 0.06, y - 0.26, -2, s + 0.06, y - 0.06, 27);
    }
    stairsDown(g, 1.2, 2.5, 15, 21.5, y, -1.86);
    lowStage(g, 1.2, 21.5, 4.6, 27, -1.86, 1);
    railing(g, -1.15, 2, 27, y, y, 0xb9a88a);
    lampPost(g, -1.0, y, 26.4);
    add(g);
    const p = g.W(4.6 + 1.62, 24.4);
    MOOR.push({ t: 'speed', x: p[0], z: p[1], yaw: J.yaw });
  }
  /* stone steps over the parapet, so the sand can be reached and left on foot */ const g9 = new GB(9000);
  g9.W = W(g9);
  for (const S of SHORE.seg) {
    if (S[6] < 50) continue;
    const n = Math.max(1, Math.round(S[6] / 75));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        g = g9;
      g.at(lerp(S[0], S[2], t), 0, lerp(S[1], S[3], t), Math.atan2(S[4], S[5]));
      g.mat(K.stone, 0xd2c6ac, 0.6);
      const top = 0.93,
        h = 1.5;
      for (let k = 0; k < 5; k++) {
        g.box(-h, -1.4, 0.15 + k * 0.34, h, top - (k + 1) * 0.235, 0.15 + (k + 1) * 0.34 + 0.02);
        if (k < 4) g.box(-h, 0.05, -1.3 - (k + 1) * 0.33 - 0.02, h, top - (k + 1) * 0.19, -1.3 - k * 0.33);
      }
      g.box(-h - 0.06, -0.4, -1.3, h + 0.06, top, 0.17);
      deckIn(g, -h, 0.15, h, 1.87, top, -0.26);
      deckIn(g, -h, -1.32, h, 0.17, top);
      deckIn(g, -h, -2.62, h, -1.3, CURB, top);
    }
  }
  if (SHORE.seg.length) add(g9);
  /* off the beach: one run up on the sand, one riding to a buoy */ const S = SHORE.seg.slice().sort((a, b) => b[6] - a[6])[0];
  if (S) {
    const mx = (S[0] + S[2]) / 2,
      mz = (S[1] + S[3]) / 2,
      y = Math.atan2(-S[4], -S[5]);
    MOOR.push({ t: 'speed', x: mx + S[4] * 23.2, z: mz + S[5] * 23.2, yaw: y + 0.2 });
  }
  /* the bridge stands in the water: footings to steer round */ const L = BR.L;
  for (let s = 60; s < L - 60; s += 52) {
    const i = Math.round(s / 10),
      p = BR.P[i];
    if (p.y < 4 || Math.abs(s - (L * 0.47 - 128)) < 60 || Math.abs(s - (L * 0.47 + 128)) < 60 || Math.abs(s - L * 0.47) < 130) continue;
    for (const q of [-6, 0, 6]) PIERS.push([p.x + p.dz * q, p.z - p.dx * q, 3.1]);
  }
  for (const p of BR.pyl) {
    const i = BR.P.reduce((a, q, k) => (hyp(q.x - p.x, q.z - p.z) < hyp(BR.P[a].x - p.x, BR.P[a].z - p.z) ? k : a), 0),
      Q = BR.P[i];
    for (const q of [-20, -12, -4, 4, 12, 20]) PIERS.push([p.x + Q.dz * q, p.z - Q.dx * q, 7]);
  }
  PIERS.forEach((p, i) => PIERG.addBox(p[0] - p[2], p[1] - p[2], p[0] + p[2], p[1] + p[2], i));
  for (const m of MOOR) {
    m.v = moorBoat(m);
    marker(m.x, m.z, { icon: 'B', label: 'Speedboat', r: 0.001, col: [0.2, 0.8, 1.4], flat: true });
  }
}
const PIERG = new Grid(24);
function moorBoat(m) {
  const v = newCraft(m.t, m.x, seaY(m.x, m.z), m.z, m.yaw, { lv: m.t === 'speed' ? 2 : 3, lights: 0, moor: m });
  VEHS.push(v);
  return v;
}

/* ---------- boats: what they are and how they go ---------- */
CRS.speed = {
  craft: 'sea',
  name: 'Speedboat',
  hw: 1.18,
  hl: 3.0,
  h: 1.2,
  wb: [2, -2],
  tr: 1,
  wr: 0.3,
  drv: [-0.45, 0.56, 0.31],
  head: [[0, 1, 3.2]],
  tail: [],
  pose: 'helm',
  cam: 7.6,
  camY: 1.35,
  eye: [-0.45, 1.37, 0.5],
  keel: 0.44,
  out: [
    [0, 3.2],
    [0.62, 2.4],
    [-0.62, 2.4],
    [1.08, 1.1],
    [-1.08, 1.1],
    [1.17, -0.6],
    [-1.17, -0.6],
    [1.08, -2.7],
    [-1.08, -2.7],
  ],
};
CRH.speed = {
  a: 8.2,
  vmax: 26,
  mass: 1.2,
  K: 0,
  C: 0,
  rl: 0,
  pt: 0,
  br: 4,
  st: 0.5,
  grip: 4,
  eng: 'boat',
  drag: 0.01,
  turn: 0.92,
  bow: 2.3,
  beam: 0.95,
};
/* anything in the way of a hull at this point? _ah tells which way is open water */
function hullBlock(x, z, y = SEA_Y) {
  const l = PIERG.at(x, z);
  if (l)
    for (const i of l) {
      const p = PIERS[i],
        dx = x - p[0],
        dz = z - p[1],
        d = hyp(dx, dz);
      if (d < p[2]) {
        _ah.x = dx / (d || 1);
        _ah.z = dz / (d || 1);
        _ah.d = p[2] - d;
        return 1;
      }
    }
  const land = (a, b) => dryAt(a, b) > -1 || (y > -3.15 && deckAt(a, b, -1.2) > -2.6);
  if (land(x, z)) {
    let nx = 0,
      nz = 0;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        s = Math.sin(a),
        c = Math.cos(a);
      for (const r of [0.7, 1.8, 3.6])
        if (!land(x + s * r, z + c * r)) {
          nx += s / r;
          nz += c / r;
        }
    }
    const n = hyp(nx, nz);
    if (n > 0.01) {
      _ah.x = nx / n;
      _ah.z = nz / n;
      _ah.d = 0.35;
      return 2;
    }
    return 0;
  }
  const T = SC.tetHi.g,
    A = SC.tetHi.mats.a;
  for (const [ox, oz] of [
    [0, 0],
    [1.4, 0],
    [-1.4, 0],
    [0, 1.4],
    [0, -1.4],
  ]) {
    const q = T.at(x + ox, z + oz);
    if (!q) continue;
    for (const i of q) {
      const dx = x - A[i * 16 + 12],
        dz = z - A[i * 16 + 14],
        d = hyp(dx, dz);
      if (d < 1.15 && y < A[i * 16 + 13] + 0.9) {
        _ah.x = dx / (d || 1);
        _ah.z = dz / (d || 1);
        _ah.d = 1.15 - d;
        return 3;
      }
    }
    break;
  }
  return 0;
}
const boatCd = (H, f) => f * (f < 0 ? 0.4 : 0.035) + f * Math.abs(f) * H.drag; /* going astern the flat transom pushes water */
function boatStep(v, u, dt) {
  const S = v.S,
    H = v.H,
    ok = v.hp > 0 && !v.wrecked,
    t = GU.uTime.value;
  let sy = Math.sin(v.yaw),
    cy = Math.cos(v.yaw),
    f = v.ux * sy + v.uz * cy,
    l = v.ux * cy - v.uz * sy;
  v.steer = damp(v.steer, u.s, 4.5, dt);
  v.thr = damp(v.thr || 0, ok ? u.t : 0, u.t > (v.thr || 0) ? 2.6 : 4, dt);
  const wetHull = !(v.fly > 0.12);
  const P = H.disp ? 0 : smooth(H.vmax * 0.27, H.vmax * 0.52, Math.abs(f)),
    sf = H.soft || 1,
    sq = Math.sqrt(sf),
    aground = v.ag || 0;
  if (wetHull) {
    const T = v.thr > 0 ? v.thr * H.a : v.thr * H.a * 0.38;
    f += (T * (1 - aground * (v.thr < 0 ? 0.1 : 0.6)) - boatCd(H, f) - (1 - Math.abs(v.thr)) * f * 0.1) * dt;
    if (aground > 0.02) {
      /* sand: it grips going up, and the slope helps her off again */ const off = v.thr < -0.1 && f < 2;
      f *= Math.exp(-aground * (off ? 0.5 : 2.4) * dt);
      f -= Math.sign(f) * Math.min(Math.abs(f), aground * (off ? 0.5 : 6.5) * dt);
      if (off) f -= aground * 1.6 * dt;
    }
    const l0 = l;
    l *= Math.exp(-(1.1 + 1.9 * P + aground * 3) * dt);
    f += Math.sign(f) * Math.abs(l0 - l) * 0.22;
    const yr =
      v.steer *
      H.turn *
      (sat(Math.abs(f) / 4.5) * (1 - 0.2 * P) * (f < -0.3 ? -0.7 : 1) + Math.abs(v.thr) * 0.22 * (1 - P)) *
      (1 - aground * 0.8);
    v.w = damp(v.w, yr, 3.4, dt);
  } else v.w = damp(v.w, 0, 0.6, dt);
  v.yaw += v.w * dt;
  {
    const wx = sy * f + cy * l,
      wz = cy * f - sy * l;
    v.ux = wx;
    v.uz = wz;
  }
  boundPull(v, dt);
  v.x += v.ux * dt;
  v.z += v.uz * dt;
  v.v = f;
  v.slip = Math.abs(l);
  /* four corners on the swell */ sy = Math.sin(v.yaw);
  cy = Math.cos(v.yaw);
  const b = H.bow,
    m = H.beam,
    hb = seaY(v.x + sy * b, v.z + cy * b),
    hs = seaY(v.x - sy * b, v.z - cy * b),
    hl = seaY(v.x + cy * m, v.z - sy * m),
    hr = seaY(v.x - cy * m, v.z + sy * m);
  let wy = (hb + hs + hl + hr) / 4 + P * 0.16,
    tp = Math.atan((hs - hb) / (2 * b)) * (1 - 0.25 * P),
    tr = Math.atan((hl - hr) / (2 * m)) * (1 - 0.35 * P);
  /* the bow climbs as she gets over her own wave, then settles; she leans into a turn */ const hump = H.disp
    ? 0
    : Math.exp(-Math.pow((f - H.vmax * 0.29) / (H.vmax * 0.13), 2)) * sat(v.thr + 0.2);
  tp -= hump * 0.125 + P * 0.036 + (v.thr - 0.3) * 0.012;
  tr -= clamp(v.w * f * 0.03, -0.42, 0.42);
  /* sand under the keel */ let ag = 0;
  for (const [z, k] of [
    [b, 0.75],
    [0, 1],
    [-b * 0.8, 1],
  ]) {
    const g = seaBed(v.x + sy * z, v.z + cy * z),
      dd = g + S.keel * k - (v.y - Math.sin(v.pitch) * z);
    if (dd > -0.04) {
      const up = g + S.keel * k - 0.04 + Math.sin(v.pitch) * z * 0.5;
      ag = Math.max(ag, sat(0.35 + dd * 3), sat(0.45 + (up - wy) * 1.6));
      wy = Math.max(wy, up);
      if (z > 0) tp -= 0.1 * sat(dd * 3 + 0.4);
    }
  }
  v.ag = damp(aground, ag, 6, dt);
  if (ag > 0.3 && !v.agS && Math.abs(f) > 2) {
    v.agS = 1;
    if (v === PL.on) {
      shake(sat(Math.abs(f) / 16));
      SND.thud(1);
    }
    burst('spray', v.x + sy * b, wy, v.z + cy * b, 12, v.ux * 0.4, v.uz * 0.4);
  }
  if (ag < 0.05) v.agS = 0;
  const d = wy - v.y;
  if (d > -0.05) {
    const vw = clamp((wy - (v.wy0 ?? wy)) / Math.max(dt, 1e-3), -3, 3),
      rel = v.uy - vw;
    if (v.fly > 0.16 && rel < -1.5) boatSlam(v, -rel);
    v.uy += (d * 62 * sf - rel * (8.5 + 4 * sat(-rel)) * sq) * dt;
    v.fly = 0;
  } else {
    v.uy -= 9.8 * dt;
    v.fly = (v.fly || 0) + dt;
  }
  v.wy0 = wy;
  v.y += v.uy * dt;
  const kp = v.fly > 0.1 ? 3 : 24 * sf;
  v.pv += ((tp + (v.fly > 0.1 ? 0.05 : 0) - v.pitch) * kp - v.pv * (v.fly > 0.1 ? 1 : 6.6 * sq)) * dt;
  v.rv += ((tr - v.roll) * (v.fly > 0.1 ? 2 : 22 * sf) - v.rv * (v.fly > 0.1 ? 1 : 5.6 * sq)) * dt;
  v.pitch = clamp(v.pitch + v.pv * dt, -0.6, 0.6);
  v.roll = clamp(v.roll + v.rv * dt, -0.75, 0.75);
  /* walls, stones, piles */ let imp = 0;
  if (Math.abs(f) + Math.abs(l) > 0.05 || v.near) {
    v.near = 0;
    for (const [ox, oz] of S.out) {
      const x = v.x + ox * cy + oz * sy,
        z = v.z - ox * sy + oz * cy;
      if (!hullBlock(x, z)) continue;
      v.near = 1;
      const k = Math.min(0.45, _ah.d);
      v.x += _ah.x * k;
      v.z += _ah.z * k;
      const vn = v.ux * _ah.x + v.uz * _ah.z;
      if (vn < 0) {
        const q = 1.32;
        v.ux -= q * vn * _ah.x;
        v.uz -= q * vn * _ah.z;
        const tx = -_ah.z,
          tz = _ah.x,
          vt = v.ux * tx + v.uz * tz;
        v.ux -= tx * vt * 0.06;
        v.uz -= tz * vt * 0.06;
        v.w += clamp(ox * Math.sign(vt || 1) * vn * 0.02 + (oz > 0 ? 1 : -1) * (_ah.x * cy - _ah.z * sy) * -vn * 0.05, -1.4, 1.4);
        imp = Math.max(imp, -vn);
        if (-vn > 1.4 && (v.hitT || 0) <= 0) {
          v.hitT = 0.3;
          v.hp = Math.max(0, v.hp - Math.pow(-vn - 1, 1.5) * 0.62 * tune.crash_damage);
          burst('spark', x, v.y + 0.6, z, Math.min(18, (-vn * 2) | 0));
          burst('spray', x, v.y + 0.3, z, 8, v.ux * 0.3, v.uz * 0.3);
          SND.crash(sat(-vn / 15));
        }
      }
    }
  }
  v.hitT = Math.max(0, (v.hitT || 0) - dt);
  for (const o of CRAFTS) {
    if (o === v || o.S.craft !== 'sea' || Math.abs(o.x - v.x) + Math.abs(o.z - v.z) > 16) continue;
    if (!obbObb(v.x, v.z, cy, sy, S.hw, S.hl, o.x, o.z, Math.cos(o.yaw), Math.sin(o.yaw), o.S.hw, o.S.hl)) continue;
    const nx = _hit.x,
      nz = _hit.z,
      k = o.H.mass / (H.mass + o.H.mass);
    v.x += nx * _hit.d * k;
    v.z += nz * _hit.d * k;
    o.x -= nx * _hit.d * (1 - k);
    o.z -= nz * _hit.d * (1 - k);
    const rv = (v.ux - o.ux) * nx + (v.uz - o.uz) * nz;
    if (rv < 0) {
      const j = (-1.25 * rv) / (1 / H.mass + 1 / o.H.mass);
      v.ux += (j * nx) / H.mass;
      v.uz += (j * nz) / H.mass;
      o.ux -= (j * nx) / o.H.mass;
      o.uz -= (j * nz) / o.H.mass;
      o.rv += (rng() - 0.5) * Math.min(1.5, -rv * 0.2);
      imp = Math.max(imp, -rv);
      if (-rv > 1.6 && (v.hitT || 0) <= 0) {
        v.hitT = 0.3;
        const dm = Math.pow(-rv - 1, 1.5) * 0.55 * tune.crash_damage;
        v.hp = Math.max(0, v.hp - dm);
        o.hp = Math.max(0, o.hp - dm);
        SND.crash(sat(-rv / 14));
        burst('spark', (v.x + o.x) / 2, v.y + 0.6, (v.z + o.z) / 2, 10);
      }
    }
  }
  if ((v.hp < 45 || v.wrecked) && !v.blown && (v.smT = (v.smT || 0) - dt) < 0) {
    v.smT = v.wrecked ? 0.05 : lerp(0.06, 0.24, v.hp / 45);
    const q = hullPoint(v, [0, 0.95, -S.hl + 0.1]);
    burst('smoke', q[0], q[1], q[2], 1, v.ux * 0.4, v.uz * 0.4);
    if (v.wrecked && fxr() < 0.6) flame(q[0], q[1], q[2], 0.55 + Math.min(0.7, (v.fireT || 0) * 0.12));
  }
  if (v.hp <= 0 && !v.sinkT && v.blown) v.sinkT = 0.01;
  if (v.sinkT) {
    v.sinkT += dt;
    v.y -= v.sinkT * 0.1;
    v.pitch = damp(v.pitch, 0.5, 0.4, dt);
    if (v.sinkT > 9) v.gone = 1;
  }
  v.y0 = v.y + 1.05;
  v.ground = SEA_Y;
  boatWake(v, f, P, wetHull, dt);
  return imp;
}
function boatSlam(v, r) {
  const s = Math.sin(v.yaw),
    c = Math.cos(v.yaw),
    k = Math.min(1, r / 6);
  for (const q of [-1, 1])
    for (let i = 0; i < 10 * k + 3; i++)
      sprayAt(
        v.x + s * (1.2 + fxr()) + c * q * 0.9,
        v.y + 0.15,
        v.z + c * (1.2 + fxr()) - s * q * 0.9,
        c * q * (2 + fxr() * 3.5) + v.ux * 0.55,
        1.6 + fxr() * 3.2,
        -s * q * (2 + fxr() * 3.5) + v.uz * 0.55,
        0.3,
      );
  if (v === PL.on) {
    shake(0.18 + k * 0.5);
    LENS.w = Math.min(1, LENS.w + k * 0.5);
    SND.splash(0.35 + k * 0.7);
  }
  v.uy *= 0.4;
}
const sprayAt = (x, y, z, vx, vy, vz, a = 0.24, sz = 0.16, life = 0.7, gr = 1.5) => {
  if (FX.P.length < 470) FX.P.push({ x, y, z, vx, vy, vz, t: 0, life: life * (0.7 + fxr() * 0.6), sz, gr, a, g: 7.5, c: 1.35 });
};
/* what the hull throws up and leaves behind */
function boatWake(v, f, P, wet, dt) {
  const af = Math.abs(f),
    s = Math.sin(v.yaw),
    c = Math.cos(v.yaw),
    L = v.S.hl;
  if (v !== PL.on && hyp(v.x - camera.position.x, v.z - camera.position.z) > 260) {
    v.trail = null;
    return;
  }
  if (wet && af > 3.2) {
    v.spT = (v.spT || 0) - dt * af * (1.4 + 2.4 * P);
    while (v.spT < 0) {
      v.spT += 1;
      const q = fxr() < 0.5 ? 1 : -1,
        z = lerp(L * 0.62, L * 0.05, P) + (fxr() - 0.5) * 1.2,
        turn = 1 + clamp(-v.w * q * 1.1, -0.6, 1.4),
        w = v.S.hw * 0.92;
      sprayAt(
        v.x + s * z + c * q * w,
        v.y + 0.02,
        v.z + c * z - s * q * w,
        c * q * (1.2 + af * 0.13) * turn * (0.6 + fxr() * 0.8) + v.ux * 0.5,
        (0.8 + af * 0.085) * (0.5 + fxr()) * turn,
        -s * q * (1.2 + af * 0.13) * turn * (0.6 + fxr() * 0.8) + v.uz * 0.5,
        0.4,
        0.14 + P * 0.1,
        0.55 + P * 0.25,
        1.1,
      );
    }
    if (v.thr > 0.3 && fxr() < dt * 26)
      sprayAt(
        v.x - s * (L + 0.35),
        v.y + 0.05,
        v.z - c * (L + 0.35),
        v.ux * 0.35 + (fxr() - 0.5) * 1.2,
        1.2 + P * 1.8 * fxr(),
        v.uz * 0.35 + (fxr() - 0.5) * 1.2,
        0.42,
        0.22,
        0.6,
        1.2,
      );
  }
  const T = v.trail || (v.trail = []),
    x = v.x - s * L * 0.92,
    z = v.z - c * L * 0.92,
    k = T[0];
  for (const p of T) p.a += dt;
  if (!k || hyp(k.x - x, k.z - z) > 0.9 + af * 0.055) T.unshift({ x, z, s, c, a: 0, k: wet ? sat((af - 1) / 6) : 0, p: P });
  while (T.length > 54 || (T.length && T[T.length - 1].a > 13)) T.pop();
  v.wkx = x;
  v.wkz = z;
}

/* ---------- at the helm ---------- */
const _bu = { t: 0, s: 0 };
function playerSail(v, dt) {
  IN.horn = false;
  _bu.t = v.hp > 0 ? (IN.thr > 0.02 ? IN.thr : -IN.brk) : 0;
  _bu.s = IN.steer;
  const n = Math.max(1, Math.ceil(dt / 0.017));
  let imp = 0;
  for (let i = 0; i < n; i++) imp = Math.max(imp, boatStep(v, _bu, dt / n));
  v.vx = v.ux;
  v.vz = v.uz;
  if (v.moor) {
    v.moor.gone = 1;
    v.moor = null;
  }
  if (imp > 1.2) {
    shake(sat(imp / 11));
    if (imp > 8) hurtPlayer((imp - 7) * 1.7, 0, 0, false);
    GAME.onCrash && GAME.onCrash(imp);
  }
  if (v !== PL.on) return;
  PL.x = v.x;
  PL.y = v.y + 0.2;
  PL.z = v.z;
  PL.yaw = v.yaw;
  PL.sp = 0;
  PL.st = Math.min(100, PL.st + dt * 14);
  PL.hurt = Math.max(0, PL.hurt - dt * 1.6);
}
/* swinging on her mooring, or drifting after somebody has left her */
function boatIdle(v, dt) {
  const d = hyp(v.x - PL.x, v.z - PL.z),
    m = v.moor;
  if (v.route) return;
  if (d > 700 && !v.sinkT) return;
  if (d > 220 && Math.abs(v.ux) + Math.abs(v.uz) < 0.05) {
    const t = GU.uTime.value;
    v.y = seaY(v.x, v.z);
    v.pitch = Math.sin(t * 0.8 + v.id) * 0.03;
    v.roll = Math.sin(t * 1.1 + v.id * 2) * 0.05;
    v.y0 = v.y + 1.05;
    return;
  }
  if (m) {
    const dx = m.x - v.x,
      dz = m.z - v.z,
      l = hyp(dx, dz),
      t = GU.uTime.value;
    if (l > 0.25) {
      v.ux += dx * 0.5 * dt;
      v.uz += dz * 0.5 * dt;
    }
    v.ux += Math.sin(t * 0.37 + v.id) * 0.05 * dt;
    v.uz += Math.cos(t * 0.29 + v.id) * 0.05 * dt;
    v.yaw = dampA(v.yaw, m.yaw + Math.sin(t * 0.21 + v.id) * 0.035, 0.5, dt);
  }
  boatStep(v, { t: 0, s: 0 }, Math.min(dt, 0.034));
}
/* off the boat: onto a stage, a beach or a quay if one is within a stride, else into the water */
function leaveBoat(v, force) {
  const c = Math.cos(v.yaw),
    s = Math.sin(v.yaw);
  let best = null,
    bd = 9;
  for (const lz of [-0.6, 0.8, -2, 2.2, 3.6])
    for (const q of [-1, 1])
      for (const r of [0.7, 1.2, 1.8, 2.5]) {
        const ox = lz > 3 ? 0 : q * (v.S.hw + r),
          oz = lz > 3 ? v.S.hl + r : lz,
          x = v.x + ox * c + oz * s,
          z = v.z - ox * s + oz * c,
          g = groundAt(x, z, v.y + 2.6);
        if (g < SEA_Y - 0.35 || g > v.y + 3.3 || (distSolid(x, z, 0.3) && g > -0.5 && solidUp(x, z, 0.3, g + 0.3))) continue;
        const k = r + Math.abs(oz) * 0.2 + Math.max(0, g - v.y - 1.2) * 0.5;
        if (k < bd) {
          bd = k;
          best = [x, z, g];
        }
      }
  if (Math.abs(v.v) > 5) best = null;
  const j = hyp(v.ux, v.uz);
  if (best) {
    PL.x = best[0];
    PL.z = best[1];
    PL.y = best[2];
    PL.vx = PL.vz = 0;
    PL.sea = 0;
  } else {
    PL.x = v.x - c * (v.S.hw + 0.9);
    PL.z = v.z + s * (v.S.hw + 0.9);
    PL.y = seaY(PL.x, PL.z) - 0.3;
    PL.vx = v.ux * 0.4;
    PL.vz = v.uz * 0.4;
    PL.sea = 0.4;
    SND.splash(0.6);
    burst('splash', PL.x, SEA_Y, PL.z, 14);
    if (j > 9) hurtPlayer((j - 7) * 0.9, 0, 0, false);
  }
  PL.yaw = best ? Math.atan2(best[0] - v.x, best[1] - v.z) : v.yaw + PI / 2;
  PL.vy = 0;
  PL.air = false;
  PL.on = null;
  v.ai = 'craft';
  v.driver = null;
  v.vx = v.vz = 0;
  v.lights = 0.6;
  v.thr = 0;
  CAM.yaw = CAM.base + CAM.off;
  PL.person.st = 'idle';
  PL.act = null;
  UI.vehicle(null);
  GAME.onExit && GAME.onExit(v);
}
const nearBoat = r => {
  let b = r,
    f = null;
  for (const v of CRAFTS) {
    if (v.S.craft !== 'sea' || v.noEnter || v.gone) continue;
    const [lx, lz] = inFrame(v, PL.x, PL.z),
      d = hyp(Math.max(0, Math.abs(lx) - v.S.hw), Math.max(0, Math.abs(lz) - v.S.hl));
    if (d < b) {
      b = d;
      f = v;
    }
  }
  return f;
};
HOOK.act.push(() => {
  if (PL.on || !(PL.sea > 0)) return;
  const v = nearBoat(1.9);
  if (v) return { txt: 'Climb aboard the ' + v.S.name.toLowerCase(), fn: () => enterVehicle(v) };
});
HOOK.key.push(c => {
  if (c === 'KeyF' && !PL.on && PL.sea > 0 && !PL.dead && !(GAME.lock > 0)) {
    const v = nearBoat(2.4);
    if (v) enterVehicle(v);
    return true;
  }
  return false;
});

/* ---------- drawing: hero at the wheel, riding lights, wakes ---------- */
const HELM = { speed: { root: [-0.45, 0.03, 0.31], R: [-0.16, 0.71, 0.53], L: [0.16, 0.71, 0.53], foot: [0.13, 0.1, 0.62], lean: 0.19 } };
function drawBoatParts(v, T, d, near, lit) {
  const G = VR.glow,
    me = v === PL.on;
  if (lit && v.type === 'speed') {
    const far = 0.08 + 0.92 * smooth(14, 90, d),
      g = (p, s, r, a, b) => {
        const q = hullPoint(v, p);
        G.add(q[0], q[1], q[2], s, r * far, a * far, b * far);
      };
    g([0, 2.24, -1], 0.7, 1.1, 1.0, 0.8);
    g([0.12, 1.02, 3.05], 0.45, 1.0, 0.05, 0.03);
    g([-0.12, 1.02, 3.05], 0.45, 0.04, 0.9, 0.2);
  }
  if (near && !v.soot && HUM.ready && d < [14, 24, 40, 60][Q.level] && me && CAM.mode !== 2) {
    const F = HELM[v.type],
      c = craftPerson(v, 'P', _cM, _cQ, F, 'helm', HERO);
    const a = (v.steer || 0) * 0.9;
    c.wh = a;
  }
}
{
  const pp = procPost;
  procPost = function (c) {
    pp(c);
    if (c.st === 'helm' && c.wh !== undefined) {
      const s = Math.sin(c.wh),
        k = Math.cos(c.wh);
      reach(c, 'L', 0.172 * k, 0.71 + 0.14 * s, 0.53 - 0.1 * s, 0.7, -1, -0.1);
      reach(c, 'R', -0.172 * k, 0.71 - 0.14 * s, 0.53 + 0.1 * s, -0.7, -1, -0.1);
    }
  };
}
/* foam: a ribbon behind each moving hull. Bright boil in the middle, two crests running outwards */
const WAKE = { m: null, N: 4, S: 56 };
function buildWake() {
  const M = WAKE.N * WAKE.S * 5,
    g = new THREE.BufferGeometry(),
    p = new THREE.BufferAttribute(new Float32Array(M * 3), 3),
    a = new THREE.BufferAttribute(new Float32Array(M * 4), 4);
  p.setUsage(THREE.DynamicDrawUsage);
  a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', p);
  g.setAttribute('aW', a);
  const I = [];
  for (let b = 0; b < WAKE.N; b++)
    for (let i = 0; i < WAKE.S - 1; i++)
      for (let j = 0; j < 4; j++) {
        const q = (b * WAKE.S + i) * 5 + j;
        I.push(q, q + 5, q + 1, q + 1, q + 5, q + 6);
      }
  g.setIndex(I);
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, GU),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -6,
    vertexShader:
      'uniform float uTime,uRain; attribute vec4 aW; varying vec3 vWPos; varying vec4 vW; ' +
      (SEAG.glsl || 'vec3 swell(vec2 p,float d,float r){ return vec3(0.); }') +
      ' void main(){ vW=aW; vec3 p=position; vec3 s=swell(p.xz,distance(p.xz,cameraPosition.xz),uRain); p.y+=s.x+.035+.07*uRain+aW.z*(aW.w<0.?.01:.14)*exp(-pow((abs(aW.x)-.84)*5.,2.))*(1.-aW.y); vWPos=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader:
      GLSL_SHARED +
      'varying vec4 vW; void main(){ float u=abs(vW.x),a=vW.y,W=abs(vW.w),X=u*W,thin=step(vW.w,-1e-4); vec2 p=vWPos.xz; float q=mix(1.,3.2,thin); float n1=texture2D(uNoise,p*.13*q).b,n2=texture2D(uNoise,p*.23*q+.37).a,n3=texture2D(uNoise,p*.06*q+vec2(.2,.7)).r,n4=texture2D(uNoise,p*.41*q+vec2(.1,.6)).b; float f=(n1*.32+n4*.34+n2*.34-.42)*1.75; float w0=mix(1.1+a*4.6,.17+a*.8,thin); float core=(.80+.25*exp(-a*90.))*exp(-a*mix(3.4,2.6,thin))*(1.-smoothstep(w0*.40,w0*1.30,X+(n3-.5)*mix(1.7,.30,thin)*min(1.,.35+a*6.))); float e=(u-.84+(n3-.5)*.22)*6.5; float edge=(1.-thin)*exp(-e*e)*(1.-smoothstep(.02,.40,a))*(.30+.75*smoothstep(.35,.75,n3)); float D=max(core,edge*.85)*vW.z, T=1.-D*.92; float foam=smoothstep(T-.20,T+.26,f)*min(1.,D*2.2), air=max(core*.75,edge*.3)*vW.z*(.55+.45*n1); float fade=(1.-smoothstep(.70,1.,a))*(1.-smoothstep(.93,1.,u)); foam*=fade*.82; air*=fade*.55; vec3 L=uFogA*1.05+uFogB*.30+uSunCol*max(uSun.y,0.)*.22+lampAt(p)*uLampK*.3+.004; float al=foam+air*(1.-foam); vec3 c=(L*vec3(.90,.92,.95)*foam+L*vec3(.34,.44,.52)*air*(1.-foam))/max(al,1e-3); gl_FragColor=vec4(applyHaze(c,vWPos),al); }',
  });
  const o = (WAKE.m = new THREE.Mesh(g, m));
  o.frustumCulled = false;
  o.renderOrder = 24;
  o.layers.set(LAYER_FX);
  o.visible = false;
  scene.add(o);
}
function drawWakes() {
  if (!WAKE.m) return;
  const g = WAKE.m.geometry,
    P = g.attributes.position.array,
    A = g.attributes.aW.array;
  let b = 0;
  const L = [];
  if (PL.trail && PL.trail.length > 2 && PL.swim)
    L.push([0, { trail: PL.trail, yaw: PL.yaw, wkx: PL.swim.wkx, wkz: PL.swim.wkz, S: { hw: 0.3 }, thin: 1 }]);
  for (const v of CRAFTS)
    if (v.trail && v.trail.length > 2 && v.S.craft === 'sea') L.push([hyp(v.x - camera.position.x, v.z - camera.position.z), v]);
  L.sort((p, q) => p[0] - q[0]);
  for (; b < WAKE.N; b++) {
    const v = L[b] && L[b][1],
      T = v && v.trail;
    for (let i = 0; i < WAKE.S; i++) {
      const q = T
          ? i === 0
            ? { x: v.wkx, z: v.wkz, s: Math.sin(v.yaw), c: Math.cos(v.yaw), a: 0, k: T[0].k, p: T[0].p }
            : T[Math.min(i - 1, T.length - 1)]
          : null,
        end = !q || i - 1 >= T.length,
        w = q ? (v.thin ? 0.3 + q.a * 0.06 : Math.min(v.type === 'launch' ? 9 : 7.5, v.S.hw * 0.9 + q.a * (1.1 + 1.0 * (1 - q.p)))) : 0;
      for (let j = 0; j < 5; j++) {
        const k = (b * WAKE.S + i) * 5 + j,
          u = (j - 2) / 2;
        if (!q) {
          P[k * 3] = P[k * 3 + 1] = P[k * 3 + 2] = 0;
          A[k * 4 + 2] = 0;
          continue;
        }
        P[k * 3] = q.x + q.c * u * w;
        P[k * 3 + 1] = SEA_Y;
        P[k * 3 + 2] = q.z - q.s * u * w;
        A[k * 4] = u;
        A[k * 4 + 1] = Math.min(1, q.a / 13);
        A[k * 4 + 2] = end ? 0 : q.k * (1 - smooth(36, WAKE.S - 1, i));
        A[k * 4 + 3] = v.thin ? -w : w;
      }
    }
  }
  WAKE.m.visible = L.length > 0;
  if (L.length) {
    g.attributes.position.needsUpdate = g.attributes.aW.needsUpdate = true;
  }
}
/* the sea is one sheet and would show inside an open hull: an unseen lid over the well goes into the depth just before the water is drawn */
const LID = {
  shape: {
    speed: [
      [-2.72, 0.92],
      [-1.7, 0.97],
      [-0.4, 0.99],
      [0.85, 0.93],
      [1.38, 0.86],
    ],
    launch: [
      [-5.7, 1.2],
      [-5.0, 1.42],
      [-3, 1.66],
      [0, 1.72],
      [2.6, 1.6],
      [4.0, 1.32],
    ],
  },
  y: { speed: 0.5, launch: 0.86 },
  m: {},
};
function drawLids() {
  for (const k in LID.shape) {
    if (!CR.types[k]) continue;
    let m = LID.m[k];
    if (!m) {
      const S = LID.shape[k],
        P = [],
        I = [];
      S.forEach(([z, w], i) => {
        P.push(-w, LID.y[k], z, w, LID.y[k], z);
        if (i) {
          const a = i * 2;
          I.push(a - 2, a, a - 1, a - 1, a, a + 1);
        }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      m = LID.m[k] = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }), 12);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      m.renderOrder = 19;
      m.layers.set(LAYER_NOREF);
      scene.add(m);
    }
    let n = 0;
    for (const v of CRAFTS) {
      if (v.type !== k || v.sinkT || n >= 12 || hyp(v.x - camera.position.x, v.z - camera.position.z) > 260) continue;
      _cE.set(v.pitch, v.yaw, v.roll, 'YXZ');
      _cM2.compose(_cP.set(v.x, v.y, v.z), _q2.setFromEuler(_cE), _cS);
      m.instanceMatrix.array.set(_cM2.elements, n++ * 16);
    }
    m.count = n;
    m.visible = n > 0;
    if (n) m.instanceMatrix.needsUpdate = true;
  }
}
/* spray on the lens after a hard landing in a wave */
const LENS = { w: 0 };
function waterLens(dt, u) {
  LENS.w = Math.max(0, LENS.w - dt * 0.55);
  if (LENS.w > 0.01) u.uRainL.value = Math.max(u.uRainL.value, LENS.w * 1.1);
  if (PL.on && PL.on.S.craft === 'sea') u.uSpeed.value = sat((Math.abs(PL.on.v) - 13) / 24);
  if (typeof underLens === 'function') underLens(dt, u);
}
HOOK.load.push(() => {
  seaSetup();
  if (!SHORE.box) shoreSetup();
  buildShore();
  buildHarbour();
  buildWake();
});
/* a boat that was taken or lost is replaced at its mooring while nobody is near */
let moorT = 0;
HOOK.sim.push(dt => {
  if ((moorT -= dt) > 0) return;
  moorT = 3;
  for (const m of MOOR) {
    const v = m.v,
      there = v && !v.gone && CRAFTS.includes(v) && hyp(v.x - m.x, v.z - m.z) < 12;
    if (there) {
      m.t0 = 0;
      continue;
    }
    m.t0 = (m.t0 || 0) + 3;
    if (m.t0 < 60 || hyp(PL.x - m.x, PL.z - m.z) < 200) continue;
    if (v && v !== PL.on && CRAFTS.includes(v) && hyp(v.x - PL.x, v.z - PL.z) > 260) dropCraft(v);
    m.v = moorBoat(m);
    m.t0 = 0;
  }
});
HOOK.draw.push(() => {
  drawWakes();
  drawLids();
});
