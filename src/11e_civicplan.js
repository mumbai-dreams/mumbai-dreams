/* ============================================================
   11e  WHERE THE CITY'S OWN CORNERS ARE: shrines, water stands, public toilets, bins, road works, the tankers' water point, drain slabs, covers, patches
        and potholes. Planned before the stalls (11d), so that those keep their distance. What lies flat in the road goes into RASTA.flat, the rest into RASTA.list.
        Holes are real: the asphalt is left out over them near the player (HOLES, read by the road shader in 04_render.js) and the hollow is modelled below.
        The potholes come from potholes() in 14g_handling.js, so a wheel drops where one sees it; rain fills them, and then tyres and shoes splash.
   ============================================================ */
const HOLES = { d: new Uint8Array(512 * 1024 * 4), t: { value: null }, r: { value: 20 }, n: 0, lost: 0 };
HOLES.t.value = new THREE.DataTexture(HOLES.d, 512, 1024, THREE.RGBAFormat, THREE.UnsignedByteType);
HOLES.t.value.minFilter = HOLES.t.value.magFilter = THREE.NearestFilter;
HOLES.t.value.wrapS = HOLES.t.value.wrapT = THREE.RepeatWrapping;
HOLES.t.value.generateMipmaps = false;
HOLES.t.value.needsUpdate = true;
/* one hole, at most a metre in radius. The table is a map of the ground in squares of 2 m that starts over every 1024 m; a square holds two holes, each with the number of its own kilometre.
   round: a shaft or a missing slab, cut as a clean circle (odd radius in the table); otherwise broken asphalt, whose edge holeE() draws inside the circle */
function cutHole(x, z, r, round) {
  const T = [];
  for (let i = Math.floor((x - r) / 2); i <= Math.floor((x + r) / 2); i++)
    for (let j = Math.floor((z - r) / 2); j <= Math.floor((z + r) / 2); j++) {
      const id = 1 + (Math.floor(i / 512) + 8) * 16 + Math.floor(j / 512) + 8;
      let k = ((j & 511) * 512 + (i & 511)) * 4;
      if (HOLES.d[k + 3]) k += 512 * 512 * 4;
      if (HOLES.d[k + 3]) {
        HOLES.lost++;
        return false;
      }
      T.push([
        k,
        Math.round((x - (i + 0.5) * 2) * 63 + 128),
        Math.round((z - (j + 0.5) * 2) * 63 + 128),
        round ? Math.round((r / 1.275) * 255) | 1 : Math.round((r / 1.275) * 255) & 254,
        id,
      ]);
    }
  for (const [k, a, b, c, id] of T) {
    HOLES.d[k] = clamp(a, 0, 255);
    HOLES.d[k + 1] = clamp(b, 0, 255);
    HOLES.d[k + 2] = clamp(c, 1, 255);
    HOLES.d[k + 3] = id;
  }
  HOLES.n++;
  HOLES.t.value.needsUpdate = true;
  return true;
}
/* how far a broken edge reaches in the direction (dx, dz), as a share of the circle; its bends come from the place. Word for word the sum in 04_render.js */
const holePh = (x, z) => {
    const v = x * 0.731 + z * 0.477;
    return (v - Math.floor(v)) * 6.2832;
  },
  holeE = (dx, dz, p) => {
    const a = Math.atan2(dx, dz);
    return (
      0.68 +
      0.09 * Math.sin(a * 2 + p) +
      0.055 * Math.sin(a * 3 - p * 2.3) +
      0.032 * Math.sin(a * 7 + p * 1.7) +
      0.016 * Math.sin(a * 17 + p * 3.1)
    );
  };
/* the hollow under a pothole of circle R: a hand of broken asphalt, below it the brown bed of stones, crumbs on the road around */
function holeBowl(g, x, z, R) {
  const p = holePh(x, z),
    Q = RNG(Math.floor((x + 5000) * 97) * 31 + Math.floor((z + 5000) * 89)),
    dv = 0.04 + 0.085 * R,
    n = R > 0.6 ? 26 : 20,
    K_ = [
      [1.05, -0.004],
      [1.004, -0.006],
      [0.985, -0.42 * dv],
    ];
  for (const r of [0.88, 0.74, 0.55, 0.32]) K_.push([r, -dv * (1 - 0.58 * Math.pow(r / 0.985, 2.4))]);
  K_.push([0, -dv]);
  const at = (k, a) => {
      const [r, y] = K_[k],
        t = ((a % n) / n) * TAU,
        s = Math.sin(t),
        c = Math.cos(t),
        e = holeE(s, c, p) * R * r,
        w = k > 2 && r ? 0.012 * Math.sin((a % n) * 2.7 + k * 1.9 + p) + 0.007 * Math.sin((a % n) * 5.1 - k * 2.3) : 0;
      return [s * e, y + Math.min(w, -y * 0.4), c * e];
    },
    /* worn asphalt, broken asphalt, then stones and dirt that the rain has washed in: grey with a little earth in it */ col = [
      [0.115, 0.112, 0.108],
      [0.095, 0.092, 0.088],
      [0.2, 0.186, 0.168],
      [0.235, 0.216, 0.192],
      [0.255, 0.232, 0.202],
      [0.235, 0.212, 0.182],
      [0.21, 0.188, 0.16],
    ];
  g.at(x, 0, z, 0);
  for (let k = 0; k < K_.length - 1; k++) {
    g.mat(K.concrete, col[k], 0.75);
    const b = g.v,
      c0 = g.col;
    for (const i of [k, k + 1]) {
      const u = K_[Math.max(0, i - 1)],
        v = K_[Math.min(K_.length - 1, i + 1)],
        dr = (u[0] - v[0]) * R * 0.7,
        dy = u[1] - v[1],
        l = hyp(dr, dy) || 1;
      for (let a = 0; a <= n; a++) {
        const P = at(i, a),
          t = (a / n) * TAU,
          j = i > 2 ? 0.22 : 0.08,
          w = 0.8 + 0.42 * hash((a % n) * 7 + i * 31 + Math.floor(p * 97));
        g.col = [c0[0] * w, c0[1] * w, c0[2] * w * (1.04 - 0.1 * w)];
        g.vert(
          P[0],
          P[1],
          P[2],
          (-Math.sin(t) * dy) / l + j * Math.sin((a % n) * 3.7 + i),
          dr / l + 0.04,
          (-Math.cos(t) * dy) / l + j * Math.cos((a % n) * 2.9 - i),
          P[0] * 4.3,
          P[2] * 4.3 + P[1],
        );
      }
    }
    g.col = c0;
    for (let a = 0; a < n; a++) {
      const u = b + a,
        v = u + n + 1;
      g.tri(u, u + 1, v);
      g.tri(u + 1, v + 1, v);
    }
  }
  for (let i = 0; i < 24; i++) {
    const t = Q() * TAU,
      s = Math.sin(t),
      c = Math.cos(t),
      e = holeE(s, c, p) * R,
      r = i < 13 ? e * Q.r(0.1, 0.86) : e * Q.r(1.02, 1.8),
      z = Q.r(0.3, 0.5);
    g.mat(K.concrete, i % 3 ? [0.12, 0.116, 0.11] : [z, z * 0.93, z * 0.82], 0.75);
    rockAt(g, Q, s * r, i < 13 ? -dv * (1 - 0.5 * Math.pow(Math.min(1, r / e), 2.4)) : 0, c * r, Q.r(0.01, i % 5 ? 0.024 : 0.042));
  }
}
const HOLY = []; /* where the shrines stand: nothing silly happens near them */
RASTA.holy = (x, z, r = 7) => HOLY.some(q => Math.abs(q.x - x) < r && Math.abs(q.z - z) < r);
RASTA.first.push(({ R, clear, put, along, house, near, add, zoneAt, railed }) => {
  const C = h => srgb(h),
    WALLS = ['#e8c88a', '#a9cfd8', '#e6b8a8', '#b9d3a4', '#ece4d0', '#d8c0dc'].map(C),
    DOORS = ['#2a5a8a', '#7a2a22', '#1f6a4a', '#5a3a24', '#36424a'].map(C),
    BAR = [
      ['#e2ac18', '#1a1917'],
      ['#d8481c', '#1a1917'],
      ['#2a5fa8', '#e8e2d0'],
      ['#e8e2d6', '#a3241c'],
    ].map(p => p.map(C)),
    SKIP = ['#c89a1a', '#2f6a3a', '#a8481c', '#37606e'].map(C);
  const SHR = [
    [
      ['#e8a83a', '#c23a22'],
      ['#e6d8b8', '#b8481c'],
      ['#e07a3a', '#e8e2d0'],
      ['#d8929a', '#8a1f2a'],
    ],
    [
      ['#d8703a', '#2f7a5c'],
      ['#e8c23a', '#a8301c'],
      ['#c84a3a', '#e8d8b0'],
    ],
    [
      ['#1f7a4a', '#e8e2d0'],
      ['#2a8a7a', '#e8e2d0'],
      ['#0f6a3a', '#d8c890'],
    ],
    [['#e8e2d0', '#2f6fae']],
    [['#e8e2d0', '#2f6fae']],
    [['#d8d0c0', '#3a7ab8']],
  ].map(l => l.map(p => [C(p[0]), C(p[1]), C('#0d5f30')]));
  const p = {},
    q = {},
    n = {},
    inn = {},
    B = MAP.blocks.length,
    free = (x, z, yaw, hw, hd, w, y) =>
      along(
        x,
        z,
        yaw,
        hw + w,
        hd + w,
        (a, b, r) => clear(a, b, r) && house(a, b, 0.25) < 0 && (y > 0.1 ? blockAt(a, b) >= 0 : blockAt(a, b) < 0 && LAND(a, b)),
      );
  /* try places along the kerbs until n are found. o: k, builds, depth of paving it needs, zones with their share, gap to the next of its kind, road = stands in the road by the kerb, tint(v) */
  const seek = o => {
    let made = 0;
    for (let t = 0; t < o.tries && made < o.n; t++) {
      const b = R.i(0, B - 1);
      if (MAP.btype[b] === 1) continue;
      const L = ringInfo(b).L;
      if (L < 40) continue;
      const s = R.r(8, L - 8);
      ringAt(b, s, 0, p);
      const zn = zoneAt(p.x, p.z),
        w = zn ? o.zones[zn] || 0 : 0;
      if (R() > w) continue;
      if (blockIsProm(MAP.blocks[b]) && !o.prom) continue;
      const v = o.pick ? o.pick(zn) : R.i(0, THELA[o.k].length - 1),
        P = THELA[o.k][v],
        hw = P.hw,
        hd = P.hd;
      ringAt(b, s - hw - 2.5, 0, q);
      ringAt(b, s + hw + 2.5, 0, n);
      if (q.dx * n.dx + q.dz * n.dz < 0.985) continue;
      const ix = p.dz,
        iz = -p.dx,
        e = nearestEdge(p.x - ix * 2, p.z - iz * 2, 13, a => a.cls < 6);
      if (!e || e.e.quay || e.d > e.e.hw + 1.2 || Math.min(e.s, e.e.len - e.s) < (o.road ? 24 : 10) + hw || bridgeAt(p.x, p.z).on) continue;
      if (near(p.x, p.z, o.gap, a => a.k === o.k) || (o.away && near(p.x, p.z, o.away, a => a.k === 'shrine'))) continue;
      /* how far the houses stand back, and how far the nearest shop door does: nothing of this sort goes before an open door unless two people can pass between */
      let dep = 9,
        door = 9;
      for (const u of [-1, -0.5, 0, 0.5, 1]) {
        let d = 0.5,
          h = -1;
        for (; d < 9; d += 0.25) if ((h = house(p.x + p.dx * u * hw + ix * d, p.z + p.dz * u * hw + iz * d)) >= 0) break;
        if (h < 0) continue;
        dep = Math.min(dep, d);
        if (d < door && bayBehind(h, p.x + p.dx * u * hw + ix * (d - 0.3), p.z + p.dz * u * hw + iz * (d - 0.3)) >= 0) door = d;
      }
      if (door < (o.road ? 0 : hd * 2 + 0.28) + 2.45) continue;
      let ins,
        yaw = Math.atan2(ix, iz),
        y = CURB - 0.02;
      if (o.road) {
        if (e.e.cls > 4 || e.e.hw < (o.road + hd * 2) / (e.e.two ? 1 : 1.35) || e.e.cls < (o.cls || 0)) continue;
        ins = -(hd + 0.14);
        y = 0;
        yaw += PI;
      } else {
        const park = PARKLAY[MAP.btype[b]];
        if (park && dep > 6) {
          /* beside a park: behind the paving, facing the street */ ins = 3.35 + hd;
          yaw += PI;
          y = CURB;
        } else {
          if (dep < hd * 2 + o.way + 0.3) continue;
          ins = hd + 0.28;
          if (o.out) yaw += PI;
        }
      }
      const x = p.x + ix * ins,
        z = p.z + iz * ins;
      if (
        !free(x, z, yaw, hw, hd, 0.12, y) ||
        distSolid(x, z, Math.min(hw, 1.2)) ||
        (y > 0.1 &&
          [-1, -0.5, 0, 0.5, 1].some(u =>
            [0.85, 1.4, 1.9, 2.3].some(d => {
              const X = x + p.dx * u * hw + ix * (hd + d),
                Z = z + p.dz * u * hw + iz * (hd + d),
                h = house(X, Z);
              return h >= 0 && (d < 0.9 || bayBehind(h, X - ix * 0.35, Z - iz * 0.35) >= 0);
            }),
          ))
      )
        continue;
      const a = add(o.k, v, x, z, yaw, y, { T: o.tint(v) });
      made++;
      if (P.cut && y < 0.1)
        for (const c of P.cut)
          cutHole(x + c[0] * Math.cos(yaw) + c[1] * Math.sin(yaw), z - c[0] * Math.sin(yaw) + c[1] * Math.cos(yaw), c[2], 1);
      if (o.then) o.then(a, P);
    }
    return made;
  };
  const got = {};
  got.fill = seek({
    k: 'fill',
    n: 4,
    tries: 9000,
    gap: 600,
    way: 1.4,
    zones: { dock: 1, back: 0.4, bazaar: 0.3, cuffe: 0.7, opera: 0.3 },
    tint: () => [C('#8a9a3a'), R.p(['#2a5fa0', '#3a7a4a', '#b84a22', '#c8a02a'].map(C)), C('#888888')],
  });
  got.toilet = seek({
    k: 'toilet',
    n: 26,
    tries: 26000,
    gap: 240,
    way: 1.5,
    zones: {
      bazaar: 0.9,
      back: 0.9,
      dock: 0.6,
      fort: 0.8,
      church: 0.8,
      marine: 0.5,
      opera: 0.8,
      colaba: 0.9,
      cuffe: 0.7,
      nariman: 0.5,
      malabar: 0.5,
      ballard: 0.7,
    },
    pick: () => (R.b(0.4) ? 0 : 1),
    tint: () => [R.p(WALLS), R.p(DOORS), C('#888888')],
  });
  /* shrines: which faith where follows the old quarters; two of a kind never within 200 m */
  const FAITH = {
    bazaar: [3, 1.2, 2.6, 0.2, 0.3, 1.6],
    back: [3, 1.6, 2, 0.4, 0.7, 1.2],
    fort: [1.4, 0.5, 0.7, 0.5, 0.2, 2.4],
    ballard: [1, 0.4, 1, 0.5, 0.3, 1.4],
    dock: [2.2, 0.8, 2.4, 0.5, 1.2, 0.8],
    church: [1.4, 0.6, 0.5, 0.5, 0.3, 1.8],
    nariman: [1.4, 0.5, 0.3, 0.3, 0.3, 1],
    colaba: [1.6, 0.9, 1, 2, 0.5, 1.1],
    opera: [2.6, 1.8, 0.5, 2.4, 0.4, 1.4],
    malabar: [2, 1.4, 0.2, 0.4, 0.2, 0.8],
    cuffe: [1.8, 1.2, 0.6, 2, 0.7, 0.6],
  };
  got.shrine = seek({
    k: 'shrine',
    n: 78,
    tries: 60000,
    gap: 95,
    way: 1.35,
    zones: {
      bazaar: 1,
      back: 1,
      fort: 0.6,
      ballard: 0.5,
      dock: 0.7,
      church: 0.5,
      nariman: 0.25,
      colaba: 0.8,
      opera: 1,
      malabar: 0.5,
      cuffe: 0.7,
    },
    pick: zn => {
      const W = FAITH[zn] || FAITH.fort;
      let t = 0;
      for (const w of W) t += w;
      t *= R();
      for (let i = 0; i < 6; i++) if ((t -= W[i]) < 0) return i;
      return 0;
    },
    tint: v => R.p(SHR[v]),
    then: a => HOLY.push(a),
  });
  const dirt = {
      bazaar: 1,
      back: 1,
      dock: 0.7,
      opera: 0.7,
      colaba: 0.6,
      fort: 0.35,
      church: 0.25,
      ballard: 0.3,
      cuffe: 0.5,
      malabar: 0.25,
    },
    bars = v => {
      const b = R.p(BAR);
      return [b[0], b[1], C('#888888')];
    };
  got.dig = seek({
    k: 'dig',
    n: 34,
    tries: 30000,
    gap: 190,
    away: 25,
    road: 4.1,
    zones: {
      bazaar: 0.7,
      back: 0.8,
      fort: 0.9,
      ballard: 0.7,
      dock: 0.8,
      church: 0.9,
      nariman: 0.8,
      colaba: 0.9,
      opera: 0.9,
      malabar: 0.7,
      cuffe: 0.8,
    },
    pick: () => R.p([0, 0, 1, 1, 2, 3]),
    tint: bars,
  });
  got.dig2 = seek({ k: 'dig', n: 26, tries: 22000, gap: 150, away: 20, way: 1.4, zones: dirt, pick: () => R.p([0, 2, 3, 3]), tint: bars });
  got.dump = seek({
    k: 'dump',
    n: 95,
    tries: 50000,
    gap: 85,
    away: 28,
    way: 1.35,
    zones: dirt,
    pick: () => R.p([0, 0, 1]),
    tint: () => [R.p(SKIP), R.p(DOORS), C('#888888')],
  });
  got.dump2 = seek({
    k: 'dump',
    n: 60,
    tries: 40000,
    gap: 85,
    away: 28,
    road: 3.4,
    cls: 2,
    zones: dirt,
    pick: () => R.p([0, 1, 1, 2]),
    tint: () => [R.p(SKIP), R.p(DOORS), C('#888888')],
  });
  got.pillar = seek({
    k: 'pillar',
    n: 150,
    tries: 26000,
    gap: 110,
    way: 1.2,
    zones: {
      bazaar: 1,
      back: 1,
      dock: 0.6,
      opera: 0.9,
      colaba: 0.9,
      fort: 0.9,
      church: 0.9,
      ballard: 0.8,
      cuffe: 0.7,
      nariman: 0.7,
      malabar: 0.6,
      marine: 0.3,
    },
    tint: () => [R.p(['#8a2f22', '#7a8288', '#5f6f62', '#9a9484', '#4a5f78'].map(C)), C('#888888'), C('#888888')],
  });
  /* ---------- flat in the road ---------- */
  const flat = (k, i, x, z, yaw, w, sy) => {
      const c = Math.floor(x / 72) + ',' + Math.floor(z / 72);
      let a = RASTA.flat.get(c);
      if (!a) RASTA.flat.set(c, (a = []));
      a.push([k, i, x, z, yaw, w, sy]);
    },
    a = {},
    c = {},
    RUN = {
      bazaar: 0.62,
      back: 0.6,
      opera: 0.42,
      dock: 0.45,
      colaba: 0.34,
      fort: 0.22,
      cuffe: 0.3,
      malabar: 0.2,
      church: 0.15,
      ballard: 0.2,
    };
  let slabs = 0,
    lids = 0,
    open = 0;
  for (const e of MAP.edges) {
    if (e.cls > 4 || e.len < 24 || e.quay) continue;
    const Q = RNG(e.i * 4447 + 13);
    edgeAt(e, e.len / 2, a);
    if (bridgeAt(a.x, a.z).on) continue;
    const zn = zoneAt(a.x, a.z);
    if (!zn) continue;
    /* drain slabs along one kerb */ if (e.cls >= 2 && Q.b(RUN[zn] || 0)) {
      const sd = Q.b(0.5) ? 1 : -1,
        m = Math.min(Math.floor((e.len - 18) / 3), Q.i(3, 14));
      let s = 9 + Q() * Math.max(0, e.len - 18 - m * 3) + 1.5;
      for (let k = 0; k < m; k++, s += 3) {
        edgeAt(e, s, a);
        const o = (e.hw - 0.29) * sd,
          x = a.x + a.dz * o,
          z = a.z - a.dx * o;
        if (blockAt(x, z) >= 0 || !LAND(x, z) || blockAt(a.x + a.dz * (e.hw + 0.3) * sd, a.z - a.dx * (e.hw + 0.3) * sd) < 0) continue;
        let v = Q.b(0.1) ? 1 + Q.i(0, 1) : Q.b(0.16) ? 3 : 0;
        const yaw = Math.atan2(-a.dz * sd, a.dx * sd),
          P = THELA.drain[v];
        if (P.cut)
          for (const h of P.cut) {
            const hx = x + h[0] * Math.cos(yaw) + h[1] * Math.sin(yaw),
              hz = z - h[0] * Math.sin(yaw) + h[1] * Math.cos(yaw);
            if (!cutHole(hx, hz, h[2], 1)) {
              v = 0;
              break;
            }
            open++;
            if (typeof addPothole === 'function') {
              potholes();
              addPothole(hx, hz, h[2] * 1.3, 0.055, { mine: 1 });
            }
          }
        flat('drain', v, x, z, yaw);
        slabs++;
      }
    }
    /* iron covers in the lanes, squares of newer asphalt */ for (let s = 10 + Q() * 25; s < e.len - 9; s += Q.r(26, 62)) {
      edgeAt(e, s, a);
      const o = Q.r(-0.62, 0.62) * e.hw,
        x = a.x + a.dz * o,
        z = a.z - a.dx * o,
        t = Q(),
        yaw = Math.atan2(a.dx, a.dz) + (t < 0.5 ? 0 : PI / 2);
      if (blockAt(x, z) >= 0 || !LAND(x, z) || !clear(x, z, 0.3)) continue;
      flat('lid', t < 0.42 ? 0 : t < 0.52 ? 1 : t < 0.8 ? 2 : 3, x, z, yaw, t < 0.52 ? 1 : Q.r(0.7, 1.25));
      lids++;
    }
  }
  /* ---------- the potholes of the road map ---------- */
  let holes = 0;
  if (typeof potholes === 'function')
    for (const h of potholes()) {
      if (h.mine) continue;
      const r = Math.min(1, h.r / 0.7);
      if (railed(h.x, h.z, 0.6) || !cutHole(h.x, h.z, r)) {
        h.d = h.r = 0;
        continue;
      }
      flat('hole', 0, h.x, h.z, 0, r);
      holes++;
    }
  RASTA.got = Object.assign(got, { slabs, open, lids, holes, cut: HOLES.n, lost: HOLES.lost });
});
/* the road opens only as far as the hollows below it are really built: after a jump that takes a moment */
HOOK.draw.push(() => {
  const S = STREAM.near,
    cs = S.cs,
    x = camera.position.x,
    z = camera.position.z,
    ci = Math.floor(x / cs),
    cj = Math.floor(z / cs);
  let r = S.whole[Q.level] * 0.6;
  for (let i = ci - 1; i < ci + 2; i++)
    for (let j = cj - 1; j < cj + 2; j++) {
      const c = S.cells.get(i + ',' + j);
      if (!c || !c.whole)
        r = Math.min(r, hyp(Math.max(0, Math.abs((i + 0.5) * cs - x) - cs / 2), Math.max(0, Math.abs((j + 0.5) * cs - z) - cs / 2)) - 1.3);
    }
  HOLES.r.value = Math.max(0, r);
});
/* a filled pothole is a puddle to tyres and shoes (14g, 17e) */
HOOK.load.push(() => {
  if (typeof puddleAt !== 'function' || typeof dipAt !== 'function') return;
  const f = puddleAt;
  puddleAt = function (x, z) {
    const p = f(x, z);
    return p < 1 && WX.pool > 0.2 && GU.uWet.value > 0.12 && dipAt(x, z) > 0.012 ? Math.max(p, smooth(0.2, 0.45, WX.pool)) : p;
  };
});
