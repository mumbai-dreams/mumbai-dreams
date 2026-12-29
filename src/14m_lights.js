/* ============================================================
   14m  TRAFFIC LIGHTS you can see: a painted post at every stop line, an arm across the wide roads, hooded lamps that change with SIG in 14h,
        and a stop line with a zebra crossing where the road had none. SIG.zeb lists the crossings for whoever walks over them
   ============================================================ */
const TL = { P: [], heads: [], post: [], lens: null, glow: null, t: 0, x: 1e9, z: 1e9, max: 420 };
const LENS_ON = [
    [7.4, 0.34, 0.12],
    [6.8, 2.7, 0.12],
    [0.3, 5.4, 1.9],
  ],
  LENS_OFF = [
    [0.05, 0.01, 0.008],
    [0.05, 0.032, 0.006],
    [0.008, 0.036, 0.018],
  ];
/* one head: black box on a white-edged board, three lamps under hoods. Local +z looks at the drivers */
function lightHead(g, x, y) {
  g.mat(K.paint, 0x15171a, 0.55);
  g.box(x - 0.165, y - 0.49, -0.1, x + 0.165, y + 0.49, 0.1);
  g.mat(K.paint, 0x0f1012, 0.7);
  g.box(x - 0.29, y - 0.62, -0.125, x + 0.29, y + 0.62, -0.1);
  g.mat(K.paint, 0xd9d6cb, 0.5);
  g.box(x - 0.31, y - 0.64, -0.121, x - 0.275, y + 0.64, -0.094);
  g.box(x + 0.275, y - 0.64, -0.121, x + 0.31, y + 0.64, -0.094);
  g.box(x - 0.275, y + 0.605, -0.121, x + 0.275, y + 0.64, -0.094);
  g.box(x - 0.275, y - 0.64, -0.121, x + 0.275, y - 0.605, -0.094);
  g.mat(K.paint, 0x1b1d20, 0.6);
  for (let k = 0; k < 3; k++) {
    const cy = y + 0.31 - k * 0.31,
      n = 7,
      r = 0.122;
    for (let i = 0; i < n; i++) {
      const a = lerp(-1.95, 1.95, i / n),
        b = lerp(-1.95, 1.95, (i + 1) / n),
        p = (q, z) => [x + Math.sin(q) * r, cy + Math.cos(q) * r, z],
        za = 0.1 + 0.21 * (0.42 + 0.58 * Math.cos(a * 0.72)),
        zb = 0.1 + 0.21 * (0.42 + 0.58 * Math.cos(b * 0.72));
      g.quad(p(a, 0.1), p(a, za), p(b, zb), p(b, 0.1));
      g.quad(p(b, 0.1), p(b, zb), p(a, za), p(a, 0.1));
    }
  }
}
/* post 0: a pole at the kerb. 1, 2: with an arm reaching out over the lanes (to local +x, the road side) */
const ARML = [0, 3.4, 4.8];
function lightPost(t) {
  const g = new GB(2400),
    arm = ARML[t],
    h = t ? 5.5 : 3.55,
    r = t ? 0.1 : 0.072;
  g.at(0, 0, 0, 0);
  g.mat(K.concrete, 0xb4aea2, 0.5);
  g.bx(0, -0.03, 0, r * 5, 0.1, r * 5, 'd');
  g.mat(K.galv, 0xffffff, 0.5, 0.5);
  for (const [x, z] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ])
    g.cyl(x * r * 1.7, 0.07, z * r * 1.7, 0.015, 0.07, 0.013, 5);
  /* black and yellow up to a man's height, then grey */ for (let i = 0; i < 8; i++) {
    g.mat(K.paint, i & 1 ? 0xd2a11a : 0x1c1c1b, 0.55);
    g.lathe(
      0,
      0,
      [
        [r * 1.02, 0.07 + i * 0.22],
        [r * 1.02, 0.29 + i * 0.22],
      ],
      9,
    );
  }
  g.mat(K.metal, 0x868c8d, 0.5, 0.35);
  g.lathe(
    0,
    0,
    [
      [r, 1.83],
      [r * 0.86, h],
      [0.004, h + 0.05],
    ],
    9,
  );
  g.mat(K.galv, 0xffffff, 0.5, 0.5);
  for (const y of [2.42, 3.05])
    g.lathe(
      0,
      0,
      [
        [r * 1.15, y - 0.035],
        [r * 1.22, y],
        [r * 1.15, y + 0.035],
      ],
      8,
    );
  g.box(-0.03, 2.4, 0.02, 0.03, 2.44, 0.16);
  g.box(-0.03, 3.03, 0.02, 0.03, 3.07, 0.16);
  g.push();
  g.sub(0, 0, 0.26);
  lightHead(g, 0, 2.74);
  g.pop();
  if (t) {
    g.mat(K.metal, 0x868c8d, 0.5, 0.35);
    g.tube(
      [
        [0, 5.05, 0],
        [arm * 0.25, 5.52, 0],
        [arm * 0.62, 5.72, 0],
        [arm, 5.76, 0],
      ],
      0.062,
      7,
      0.042,
    );
    g.tube(
      [
        [0, 4.35, 0],
        [arm * 0.34, 5.5, 0],
      ],
      0.022,
      5,
    );
    g.push();
    g.sub(0, 0, 0.2);
    lightHead(g, arm - 0.34, 5.42);
    g.pop();
    g.mat(K.galv, 0xffffff, 0.5, 0.5);
    g.box(arm - 0.37, 5.66, -0.05, arm - 0.31, 5.9, 0.06);
  }
  return g.geo();
}
const headsOf = t =>
  t
    ? [
        [0, 2.74, 0.37],
        [ARML[t] - 0.34, 5.42, 0.31],
      ]
    : [[0, 2.74, 0.37]];
/* on the pavement beside the line, clear of what stands there already */
function postSpot(e, d, s) {
  const o = laneAt(e, d, s, 0, {}),
    w = widthAt(e, d, s),
    lx = o.dz,
    lz = -o.dx,
    l = w.l,
    r = w.r;
  for (const [side, w0] of [
    [1, l],
    [-1, r],
  ])
    for (let t = 0.4; t < 3.4; t += 0.25)
      for (const ds of [0, 1.2, -1.2, 2.4]) {
        const q = side * (w0 + t),
          x = o.x + lx * q + o.dx * ds,
          z = o.z + lz * q + o.dz * ds,
          b = blockAt(x, z);
        if (b < 0 || (side > 0 && b >= medOff)) continue;
        if (blockAt(x + lx * side * 0.25, z + lz * side * 0.25) < 0 || distSolid(x, z, 0.3)) continue;
        return { x, z, side, yaw: Math.atan2(-o.dx, -o.dz) };
      }
  return null;
}
function buildLights() {
  const P = new Buf(Float32Array, 9000),
    M = new Buf(Float32Array, 9000),
    I = new Buf(Uint32Array, 5000),
    Wh = [0.62, 0.62, 0.6],
    Y = 0.0125;
  let v = 0;
  const strip = (x0, z0, x1, z1, w) => {
    const dx = x1 - x0,
      dz = z1 - z0,
      l = hy2(dx, dz);
    if (l < 0.05) return;
    const nx = ((dz / l) * w) / 2,
      nz = ((-dx / l) * w) / 2;
    P.p3(x0 + nx, Y, z0 + nz);
    P.p3(x0 - nx, Y, z0 - nz);
    P.p3(x1 - nx, Y, z1 - nz);
    P.p3(x1 + nx, Y, z1 + nz);
    for (let k = 0; k < 4; k++) M.p3(Wh[0], Wh[1], Wh[2]);
    I.p3(v, v + 1, v + 2);
    I.p3(v, v + 2, v + 3);
    v += 4;
  };
  for (const J of SIG.J)
    for (const a of J.A) {
      const e = a.e,
        d = a.d,
        back = e.len > 45 ? Math.max(a.back, stopLine(e, d)) : stopLine(e, d),
        painted = d > 0 && e.cls <= 1 && e.len > 34 && DEG[e.b] > 2 && hash(e.i * 13) < 0.75,
        s = e.len - back + 0.35,
        o = laneAt(e, d, s, 0, {}),
        w = widthAt(e, d, s),
        l = w.l - 0.15,
        r = e.two ? -0.12 : w.r - 0.15;
      a.line = s;
      if (!painted || back > 15) strip(o.x + o.dz * l, o.z - o.dx * l, o.x - o.dz * r, o.z + o.dx * r, 0.32);
      if (!painted && back > 6.6 && e.cls < 5) {
        const c = laneAt(e, d, s + 2.7, 0, {}),
          q = widthAt(e, d, s + 2.7),
          A = -q.r + 0.4,
          B = q.l - 0.35;
        for (let k = A; k <= B; k += 0.95) {
          const x = c.x + c.dz * k,
            z = c.z - c.dx * k;
          strip(x - c.dx * 1.45, z - c.dz * 1.45, x + c.dx * 1.45, z + c.dz * 1.45, 0.48);
        }
      }
      {
        const c = laneAt(e, d, painted ? e.len - 10.5 : s + 2.7, 0, {}),
          q = widthAt(e, d, painted ? e.len - 10.5 : s + 2.7);
        if (painted || (back > 6.6 && e.cls < 5)) SIG.zeb.push({ a, J, ph: a.ph, x: c.x, z: c.z, dx: c.dx, dz: c.dz, l: q.l, r: q.r });
      }
      const p = postSpot(e, d, s + 0.3);
      if (!p) continue;
      const wide = p.side > 0 && !e.two && w.l + w.r > 7.4,
        t = wide ? (w.l + w.r > 9.6 ? 2 : 1) : 0;
      TL.P.push({ a, J, t, x: p.x, y: groundAt(p.x, p.z), z: p.z, yaw: p.yaw, c: Math.cos(p.yaw), s: Math.sin(p.yaw), sg: 0 });
      addPost(p.x, p.z, t ? 0.12 : 0.09, 5);
    }
  if (v) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P.out(), 3));
    g.setAttribute('aMark', new THREE.BufferAttribute(M.out(), 3));
    const nn = new Int8Array(v * 4);
    for (let i = 0; i < v; i++) nn[i * 4 + 1] = 127;
    g.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true));
    g.setIndex(new THREE.BufferAttribute(I.out(), 1));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT.paint);
    m.receiveShadow = true;
    m.layers.set(LAYER_NOREF);
    m.renderOrder = 7;
    scene.add(m);
  }
  TL.post = [0, 1, 2].map(t => {
    const s = new Scatter([{ geo: lightPost(t), mat: MAT.kit, cast: true }], 90, 0, 240);
    for (const p of TL.P) if (p.t === t) s.add(p.x, p.y, p.z, p.yaw);
    return s;
  });
  /* the glass: a shallow dome, one instance per lamp, its colour says whether it burns */ const q = new THREE.SphereGeometry(
    0.17,
    12,
    3,
    0,
    TAU,
    0,
    0.66,
  );
  q.rotateX(PI / 2);
  q.translate(0, 0, -0.135);
  q.deleteAttribute('uv');
  const L = (TL.lens = new THREE.InstancedMesh(q, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), TL.max));
  L.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(TL.max * 3), 3);
  L.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  L.instanceColor.setUsage(THREE.DynamicDrawUsage);
  L.frustumCulled = false;
  L.count = 0;
  scene.add(L);
  TL.glow = new Glows(240, { dynamic: true, min: 0.0011, soft: 1 });
  TL.glow.mesh.layers.enable(LAYER_DYN);
  TL.glow.mesh.layers.disable(0);
  scene.add(TL.glow.mesh);
}
/* a few times a second: which lamps burn, and which posts are near enough to draw */
function stepLights(dt) {
  if (!TL.lens) return;
  if ((TL.t -= dt) > 0) return;
  TL.t = 0.12;
  const cx = camera.position.x,
    cz = camera.position.z;
  for (const s of TL.post) s.update(cx, cz);
  const M = TL.lens.instanceMatrix.array,
    C = TL.lens.instanceColor.array,
    G = TL.glow,
    blink = TR.t % 1.1 < 0.55;
  let n = 0;
  G.clear();
  for (const p of TL.P) {
    const dx = p.x - cx,
      dz = p.z - cz;
    if (dx * dx + dz * dz > 230 * 230) continue;
    const st = sigState(p.J, p.a.ph),
      on = st === 0 ? 0 : st === 1 ? 1 : st === 2 ? 2 : blink ? 1 : -1;
    for (const h of headsOf(p.t))
      for (let k = 0; k < 3 && n < TL.max; k++) {
        const y = p.y + h[1] + 0.31 - k * 0.31,
          x = p.x + h[0] * p.c + h[2] * p.s,
          z = p.z - h[0] * p.s + h[2] * p.c,
          o = n * 16,
          c = k === on ? LENS_ON[k] : LENS_OFF[k];
        M[o] = p.c;
        M[o + 1] = 0;
        M[o + 2] = -p.s;
        M[o + 3] = 0;
        M[o + 4] = 0;
        M[o + 5] = 1;
        M[o + 6] = 0;
        M[o + 7] = 0;
        M[o + 8] = p.s;
        M[o + 9] = 0;
        M[o + 10] = p.c;
        M[o + 11] = 0;
        M[o + 12] = x;
        M[o + 13] = y;
        M[o + 14] = z;
        M[o + 15] = 1;
        C[n * 3] = c[0];
        C[n * 3 + 1] = c[1];
        C[n * 3 + 2] = c[2];
        n++;
        if (k === on && -dx * p.s - dz * p.c > 0) G.add(x + p.s * 0.08, y, z + p.c * 0.08, 0.42, c[0] * 0.22, c[1] * 0.22, c[2] * 0.22);
      }
  }
  TL.lens.count = n;
  TL.lens.visible = n > 0;
  for (const a of [TL.lens.instanceMatrix, TL.lens.instanceColor]) {
    a.clearUpdateRanges();
    a.addUpdateRange(0, n * a.itemSize);
    a.needsUpdate = true;
  }
  G.commit();
}
/* on foot over the zebra: only while that side has red, and only if there is time enough to get across. Somebody who has waited for ever looks for a gap, as everywhere else */
const zebraAt = (x, z, ox, oz, r = 10) => {
  let b = r * r,
    f = null;
  for (const q of SIG.zeb) {
    const dx = q.x - x,
      dz = q.z - z,
      d = dx * dx + dz * dz;
    if (d < b && Math.abs(q.dx * ox + q.dz * oz) < 0.55) {
      b = d;
      f = q;
    }
  }
  return f;
};
if (typeof gapOK === 'function')
  gapOK = (old =>
    function (G) {
      const z = zebraAt(G.x + (G.ox * G.K) / 2, G.z + (G.oz * G.K) / 2, G.ox, G.oz),
        st = z ? sigState(z.J, z.ph) : 3;
      if (st === 3) return old(G);
      if (st !== 0) return G.t > 45 && old(G);
      return sigRed(z.J, z.ph) > Math.min(5, G.K / 2.6) && old(G);
    })(gapOK);
HOOK.load.push(buildLights);
HOOK.draw.push(stepLights);
