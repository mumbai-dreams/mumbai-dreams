/* ============================================================
   14c  THE COAST: the exact line between land and water, the quay wall seen from a boat, iron ladders out of the water,
        and how far out one may go
   ============================================================ */
const COAST = { g: new Grid(8), bank: new Grid(20), lad: [], ladG: new Grid(16), mesh: [], t: 0, wide: false };
const BOUND = { x0: -4700, z0: -4300, x1: 3500, z1: 3500 };
/* the outline in short pieces: only close to it is the exact test needed, everywhere else the coarse mask is right */
{
  const r = MAP.land,
    n = r.length / 2;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      x0 = r[i * 2],
      z0 = r[i * 2 + 1],
      x1 = r[j * 2],
      z1 = r[j * 2 + 1],
      k = Math.max(1, Math.ceil(hyp(x1 - x0, z1 - z0) / 6));
    for (let q = 0; q < k; q++) {
      const a = q / k,
        b = (q + 1) / k,
        ax = lerp(x0, x1, a),
        az = lerp(z0, z1, a),
        bx = lerp(x0, x1, b),
        bz = lerp(z0, z1, b);
      COAST.g.addBox(Math.min(ax, bx) - 6, Math.min(az, bz) - 6, Math.max(ax, bx) + 6, Math.max(az, bz) + 6, 1);
    }
  }
}
/* corrects a ground height from the 8 m mask: land that is drawn carries, water that is drawn does not; streets always carry */
function coastGround(x, z, g) {
  if (g > 0.01 || !COAST.g.at(x, z)) return g;
  if (inRing(MAP.land, x, z)) return g < -1 ? 0 : g;
  if (g < -1) return g;
  const q = nearestEdge(x, z, 16, () => true);
  return q && q.d < q.e.hw + 1.5 ? g : SEA_Y - 1.2;
}
/* what stands at the water's level: the deck of a bridge overhead does not count */
const dryAt = (x, z) => {
  let g = baseGround(x, z, -99);
  if (g > 0.9) g = quayBy(x, z) ? 0 : SEA_Y - 1.2;
  return coastGround(x, z, g);
};
const SOLIDG = SEA_Y - 1.16; /* anything lower is the open sea, not a floor */
const quayBy = (x, z) => {
  const q = nearestEdge(x, z, 14, e => e.quay);
  return !!q && q.d < q.e.hw + 1.6;
};
function buildCoast() {
  shoreSetup(); /* where sand runs down into the water there is no wall */
  const C = new Map(),
    at = (x, z) => {
      const k = Math.floor(x / 500) + ',' + Math.floor(z / 500);
      let c = C.get(k);
      if (!c) C.set(k, (c = { g: new GB(5000), x: 0, z: 0, n: 0 }));
      c.x += x;
      c.z += z;
      c.n++;
      return c.g;
    },
    beach = (x, z) => MAP.beach.some(r => inRing(r, x, z)),
    wet = (x, z) =>
      !(LAND(x, z) && !COAST.g.at(x, z)) &&
      blockAt(x, z) < 0 &&
      !inRing(MAP.land, x, z) &&
      !beach(x, z) &&
      !quayBy(x, z) &&
      shoreAt(x, z) < -90;
  let run = 22;
  /* iron ladder in the wall's own frame: x along, z out over the water */
  const ladder = (g, top) => {
    g.mat(K.metal, 0x7d5a45, 0.8, 0.5);
    for (const s of [-0.23, 0.23])
      g.tube(
        [
          [s, -4.1, 0.42],
          [s, top - 0.1, 0.36],
        ],
        0.026,
        5,
      );
    for (let y = -3.9; y < top - 0.1; y += 0.3)
      g.tube(
        [
          [-0.23, y, 0.41],
          [0.23, y, 0.41],
        ],
        0.015,
        4,
      );
    g.mat(K.metal, 0xe9b424, 0.5, 0.2);
    for (const s of [-0.23, 0.23])
      g.tube(
        [
          [s, top - 0.5, 0.37],
          [s, top + 0.82, 0.33],
          [s, top + 0.98, 0.16],
          [s, top + 0.82, -0.02],
          [s, top, -0.06],
        ],
        0.028,
        6,
      );
    g.mat(K.metal, 0x59544e, 0.7, 0.5);
    for (const y of [-3, -1.4]) for (const s of [-0.23, 0.23]) g.box(s - 0.03, y - 0.03, 0.0, s + 0.03, y + 0.03, 0.42);
  };
  const tryLadder = (g, x, z, nx, nz, top, h) => {
    const c = SC.tetHi.g;
    for (const d of [2, 5, 9]) {
      const l = c.at(x + nx * d, z + nz * d);
      if (l)
        for (const i of l) {
          const A = SC.tetHi.mats.a;
          if (hyp(A[i * 16 + 12] - x - nx * d, A[i * 16 + 14] - z - nz * d) < 4) return false;
        }
    }
    for (const d of [1.0, 1.6, 2.4]) {
      const sx = x - nx * d,
        sz = z - nz * d;
      if (dryAt(sx, sz) < -1 || distSolid(sx, sz, 0.34)) continue;
      if (dryAt(x + nx * 1.1, z + nz * 1.1) > -1) return false;
      ladder(g, top + h);
      const L = { x, z, nx, nz, top: top + h, sx, sz };
      COAST.ladG.addBox(x - 0.5, z - 0.5, x + 0.5, z + 0.5, COAST.lad.length);
      COAST.lad.push(L);
      return true;
    }
    return false;
  };
  const edge = (x0, z0, x1, z1, sg, top, prom) => {
    const l = hyp(x1 - x0, z1 - z0);
    if (l < 0.05) return;
    const dx = (x1 - x0) / l,
      dz = (z1 - z0) / l,
      nx = dz * sg,
      nz = -dx * sg,
      n = Math.max(1, Math.round(l / 6)),
      yaw = Math.atan2(nx, nz);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        x = lerp(x0, x1, t),
        z = lerp(z0, z1, t),
        h = l / n / 2 + 0.06;
      if (!wet(x + nx * 0.9, z + nz * 0.9)) {
        run = Math.max(run, 14);
        continue;
      }
      const g = at(x, z);
      g.at(x, 0, z, yaw);
      g.mat(K.basalt, 0x8f98a2, 0.55);
      g.quad([-h, -2.1, 0.1], [h, -2.1, 0.1], [h, top - 0.01, 0.0], [-h, top - 0.01, 0.0]);
      g.mat(K.mossy, 0x8c9088, 0.5);
      g.quad([-h, -5, 0.26], [h, -5, 0.26], [h, -2.1, 0.1], [-h, -2.1, 0.1]);
      if (!prom) {
        g.mat(K.stone, 0xc9bda4, 0.6);
        g.box(-h, top - 0.16, -0.42, h, top + 0.16, 0.09);
      }
      if ((run += l / n) > 45 && tryLadder(g, x, z, nx, nz, top, prom ? 0.9 : 0.16)) run = 0;
    }
  };
  const sgn = r => {
      let a = 0;
      const n = r.length / 2;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        a += r[i * 2] * r[j * 2 + 1] - r[j * 2] * r[i * 2 + 1];
      }
      return a > 0 ? 1 : -1;
    },
    ring = (r, top, prom) => {
      const n = r.length / 2,
        s = sgn(r);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        edge(r[i * 2], r[i * 2 + 1], r[j * 2], r[j * 2 + 1], s, top, prom);
      }
    };
  ring(MAP.land, 0, false);
  MAP.blocks.forEach((r, i) => {
    const B = blockBox[i],
      cx = (B[0] + B[2]) / 2,
      cz = (B[1] + B[3]) / 2;
    ring(r, CURB, B[0] <= -60 && blockIsProm(r));
  });
  /* streets that run along or into the water already have a wall: they only need the ladders */ for (const e of MAP.edges)
    if (e.quay)
      for (let s = 6; s < e.len - 3; s += 24) {
        const a = edgeAt(e, s, {});
        for (const k of [1, -1]) {
          const w = e.hw + 1.5,
            x = a.x + a.dz * k * w,
            z = a.z - a.dx * k * w;
          if (dryAt(x + a.dz * k * 1.2, z - a.dx * k * 1.2) > -1) continue;
          const g = at(x, z);
          g.at(x, 0, z, Math.atan2(a.dz * k, -a.dx * k));
          tryLadder(g, x, z, a.dz * k, -a.dx * k, 0, 0.74);
        }
      }
  SEAWALL.forEach((w, i) => {
    if (w.x < -1040) return;
    const s = Math.sin(w.yaw),
      c = Math.cos(w.yaw),
      a = (Math.abs(c) * w.l) / 2,
      b = (Math.abs(s) * w.l) / 2,
      x = w.x + s * 8,
      z = w.z + c * 8;
    COAST.bank.addBox(x - a - 9, z - b - 9, x + a + 9, z + b + 9, i);
  });
  for (const c of C.values()) {
    const m = new THREE.Mesh(c.g.geo(), MAT.kit);
    m.receiveShadow = true;
    m.castShadow = false;
    m.visible = false;
    m.layers.set(LAYER_NOREF);
    m.userData.p = [c.x / c.n, c.z / c.n];
    scene.add(m);
    COAST.mesh.push(m);
  }
}
/* the wall is hidden from the streets, so it is only drawn for somebody on the water, in the air or right at the edge */
function coastStep(dt) {
  if ((COAST.t -= dt) > 0) return;
  COAST.t = 0.35;
  const x = camera.position.x,
    z = camera.position.z,
    y = camera.position.y;
  COAST.wide = y > 14 || groundAt(x, z, y) < -0.9;
  const R = COAST.wide ? (y > 14 ? 3000 : 1900) : 330;
  for (const m of COAST.mesh) m.visible = hyp(m.userData.p[0] - x, m.userData.p[1] - z) < R;
}
const ladderBy = (x, z, r) => {
  let b = r,
    f = null;
  for (const [ox, oz] of [
    [0, 0],
    [r, 0],
    [-r, 0],
    [0, r],
    [0, -r],
  ]) {
    const l = COAST.ladG.at(x + ox, z + oz);
    if (l)
      for (const i of l) {
        const L = COAST.lad[i],
          d = hyp(L.x + L.nx * 0.45 - x, L.z + L.nz * 0.45 - z);
        if (d < b) {
          b = d;
          f = L;
        }
      }
  }
  return f;
};
/* tetrapods can be stood on: height of the pile at a point, never more than a step above y */
function stonesAt(x, z, y) {
  const T = SC.tetHi,
    A = T.mats.a;
  let b = -99;
  for (const [ox, oz] of [
    [0, 0],
    [1.3, 0],
    [-1.3, 0],
    [0, 1.3],
    [0, -1.3],
  ]) {
    const l = T.g.at(x + ox, z + oz);
    if (!l) continue;
    for (const i of l) {
      const o = i * 16,
        dx = x - A[o + 12],
        dz = z - A[o + 14],
        q = dx * dx + dz * dz;
      if (q > 1.9) continue;
      const s = Math.hypot(A[o], A[o + 1], A[o + 2]),
        h = A[o + 13] + s * 0.5 * Math.sqrt(1 - q / 2.1) + 0.08;
      if (h > b && h < y + 0.8) b = h;
    }
    if (!ox && !oz && T.g.at(x + 1.4, z + 1.4) === l && T.g.at(x - 1.4, z - 1.4) === l) break;
  }
  /* the mossy bank under them */ const q = COAST.bank.at(x, z);
  if (q)
    for (const i of q) {
      const w = SEAWALL[i],
        s = Math.sin(w.yaw),
        c = Math.cos(w.yaw),
        dx = x - w.x,
        dz = z - w.z,
        o = dx * s + dz * c - 0.45;
      if (o > 15.4 || o < -0.6 || Math.abs(dx * c - dz * s) > w.l / 2 + 0.8) continue;
      const h = lerp(-1.3, -3.6, sat((o - 0.1) / 15.4));
      if (h > b) b = h;
    }
  return b;
}
/* the edge of the world: craft are turned back, gently at first */
function boundPull(v, dt) {
  const a = Math.max(BOUND.x0 - v.x, v.x - BOUND.x1, BOUND.z0 - v.z, v.z - BOUND.z1);
  if (a < 0) return 0;
  const k = sat(a / 260) * 9 + 1.5;
  if (v.x < BOUND.x0) v.ux += k * dt;
  if (v.x > BOUND.x1) v.ux -= k * dt;
  if (v.z < BOUND.z0) v.uz += k * dt;
  if (v.z > BOUND.z1) v.uz -= k * dt;
  if (a > 380) {
    if (v.x < BOUND.x0) v.ux = Math.max(v.ux, 0);
    if (v.x > BOUND.x1) v.ux = Math.min(v.ux, 0);
    if (v.z < BOUND.z0) v.uz = Math.max(v.uz, 0);
    if (v.z > BOUND.z1) v.uz = Math.min(v.uz, 0);
  }
  if (v === PL.on && !(GAME.t - (COAST.said ?? -99) < 9)) {
    COAST.said = GAME.t;
    UI.toast('That is the end of the city. Turn back');
  }
  return a;
}
HOOK.load.push(() => buildCoast());
HOOK.draw.push(dt => coastStep(dt));
