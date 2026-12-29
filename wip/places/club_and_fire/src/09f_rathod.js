/* ============================================================
   09f  RATHOD MOTORS: his father's garage in the lanes of Dhobi Talao, a few minutes on foot from Marine Lines station. An old low house of its own between two tall
        chawls: two bays to the lane, a small office, above them a wooden gallery with the family's flat, a yard with a tree, outside stairs, a terrace on top.
        This file: the plot, the walls, stairs and floors, what is seen from the lane. What is inside, and what can be done there: 18w
        Own frame: origin at the foot of the front wall, in the middle of the plot; +v out to the lane (south), +u to the right of somebody who stands in the lane
   ============================================================ */
/* u0 u1 d: the house; y1 the floor of the gallery, y2 the terrace; bays and office front along u; st1 st2: the two flights [u0, u1, v low, v high]; rm: the workshop inside [u0, u1, depth] */
const RTH = {
  yaw: 0.2144,
  u0: -3.5,
  u1: 9.25,
  d: 11.6,
  y1: 4.5,
  y2: 7.7,
  gal: 1.1,
  bays: [
    [-3, 0.5],
    [1, 4.5],
  ],
  bh: 3.2,
  off: [5, 8.7],
  pl: 9.35,
  kerb: 4.8,
  lane: 8.8,
  yard: -9.4,
  rm: [-3.25, 9, 9.5],
  st1: [-4.65, -3.5, -7.2, -0.75],
  st2: [-5.8, -4.65, -6, -0.75],
  tree: [-7.9, 2.1],
  sol: {},
  m: {},
};
RTH.c = Math.cos(RTH.yaw);
RTH.s = Math.sin(RTH.yaw);
RTH.x = 131.575 - 3.2 * RTH.s;
RTH.z = -1082.02 - 3.2 * RTH.c;
const rtW = (u, v) => [RTH.x + u * RTH.c + v * RTH.s, RTH.z - u * RTH.s + v * RTH.c],
  rtL = (x, z) => {
    const a = x - RTH.x,
      b = z - RTH.z;
    return [a * RTH.c - b * RTH.s, a * RTH.s + b * RTH.c];
  };
/* how things stand there (kept in the save by 18w). power: there is current; shut: the second shutter runs; comp: compressed air; rani: 0 under her sheet, 1 uncovered, 2 she runs; grow: 1 = after "Open for Business" */
const RATHOD = {
  st: { power: 1, shut: 1, comp: 1, rani: 2, rustom: 1, scoot: 0, note: 0, grow: 0, flat: 1 },
  sh: [
    { k: 1, w: 1, y: 0 },
    { k: 1, w: 1, y: 0 },
  ],
  use: {},
  near: 1e9,
  u: 0,
  v: 0,
};
LMK.rathod = { x: rtW(0, 1)[0], z: rtW(0, 1)[1], r: 9.5 };
/* no stall, no mat, no barrow in front of the bays: cars come and go there */
{
  const f = keepFree;
  keepFree = put => {
    f(put);
    for (let u = -8.7; u < 9.4; u += 1.45) {
      const [x, z] = rtW(u, 3.9);
      put(x, z, 1.5);
    }
  };
}
/* two houses of the old plan make room; a tree comes instead */
clearPlot(RTH.x, RTH.z, RTH.yaw, -9.2, -11.6, 9.2, 4.2, 0);
{
  const T = MAP.trees,
    [x, z] = rtW(...RTH.tree),
    n = T.n;
  for (const [k, v] of [
    ['x', x],
    ['z', z],
    ['t', 4],
    ['s', 0.86],
  ]) {
    const a = T[k],
      o = new a.constructor(n + 1);
    for (let i = 0; i < n; i++) o[i] = a[i];
    o[n] = v;
    T[k] = o;
  }
  T.n = n + 1;
}

/* the inspection pit goes down through pavement and earth: a hole in both ground sheets, as for the stairs of the metro (16f). Feet and wheels know nothing of it, planks and a chain lie over it */
{
  const P = [
      [-1.66, -6.69],
      [-0.84, -6.69],
      [-0.84, -2.11],
      [-1.66, -2.11],
    ].map(p => rtW(...p)),
    ring = () => Float32Array.from(P.flat()),
    [x, z] = rtW(-1.25, -4.4),
    b = MAP.blocks.find(r => inRing(r, x, z)),
    L = RAIL.gcut.get(MAP.land);
  if (b)
    RAIL.gcut.set(
      b,
      (RAIL.gcut.get(b) || [[b]]).map(p => (inRing(p[0], x, z) ? [...p, ring()] : p)),
    );
  if (L) {
    const p = L.find(p => inRing(p[0], x, z));
    if (p) p.push(ring());
  } else RAIL.gcut.set(MAP.land, [[MAP.land, ring()]]);
}

/* ---------- floors: gallery, both flights, terrace, the ramp of chequer plate over the kerb ---------- */
function rthFloor(u, v, y) {
  if (u < -9.4 || u > 9.6 || v < -12 || v > 6.2) return null;
  const T = RTH,
    h = y - CURB,
    a = T.st1,
    b = T.st2;
  if (v > T.kerb - 0.1) return v < 5.75 && u > -3.4 && u < 4.9 && h < 1.4 ? CURB * (1 - sat((v - T.kerb) / 0.9)) : null;
  if (h < 1.2 && (u > -3.5 || v > 0.6)) return null;
  if (h > T.y2 - 1.2 && v < 0 && v > -T.d && u > (v < b[2] && v > b[2] - 1.15 ? b[0] : T.u0)) return CURB + T.y2;
  if (h > T.y1 - 1.3) {
    if ((u >= a[0] - 0.02 && v > a[3] && v <= T.gal) || (u > T.u0 && v >= -0.02 && v <= T.gal)) return CURB + T.y1;
    if (u > b[0] && v > a[3] && v <= T.gal) return CURB + T.y1;
  }
  if (u >= b[0] && u < b[1] && v <= b[3] && v > b[2]) {
    const q = lerp(T.y2, T.y1, (v - b[2]) / (b[3] - b[2]));
    if (h > q - 0.85) return CURB + q;
  }
  if (u >= a[0] && u < a[1] && v <= a[3] && v > a[2]) {
    const q = lerp(0, T.y1, (v - a[2]) / (a[3] - a[2]));
    if (h > q - 0.85) return CURB + q;
  }
  return null;
}

/* ---------- a beam with a rectangular section between two points: w across, h high ---------- */
function beamAt(g, a, b, w, h) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2],
    l = hyp(dx, dz) || 1,
    sx = Math.abs(dx) + Math.abs(dz) < 1e-6 ? w / 2 : ((-dz / l) * w) / 2,
    sz = Math.abs(dx) + Math.abs(dz) < 1e-6 ? 0 : ((dx / l) * w) / 2,
    P = (p, s, t) => [p[0] + sx * s, p[1] + (h / 2) * t, p[2] + sz * s];
  for (const [s0, t0, s1, t1] of [
    [1, -1, 1, 1],
    [-1, 1, -1, -1],
    [1, 1, -1, 1],
    [-1, -1, 1, -1],
  ])
    g.quad(P(a, s0, t0), P(b, s0, t0), P(b, s1, t1), P(a, s1, t1));
  g.quad(P(a, -1, -1), P(a, 1, -1), P(a, 1, 1), P(a, -1, 1));
  g.quad(P(b, 1, -1), P(b, -1, -1), P(b, -1, 1), P(b, 1, 1));
}
/* plaster has come off: a ragged patch of bare brick, a finger deep, on a wall that looks to +v (or, turned, anywhere) */
function brickPatch(g, x, y, w, h, R, z = 0.006) {
  const P = [],
    n = 13;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      k = R.r(0.68, 1.08);
    P.push([x + ((Math.cos(a) * w) / 2) * k, y + ((Math.sin(a) * h) / 2) * k]);
  }
  g.mat(K.brick, [0.62, 0.56, 0.5], 0.9);
  g.extrude(P, [], z - 0.012, z);
  g.mat(K.plaster, 0xd9d0bc, 0.9);
  const Q = P.map(([a, b]) => [x + (a - x) * 1.07, y + (b - y) * 1.07]);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    g.quad([P[i][0], P[i][1], z], [Q[i][0], Q[i][1], z - 0.005], [Q[j][0], Q[j][1], z - 0.005], [P[j][0], P[j][1], z]);
  }
}

/* ---------- walls, floors and roofs: small enough to be drawn from everywhere ---------- */
const RTC = { lime: 0x9dbcc2, low: 0x5c8794, cream: 0xe9dfc6, wood: 0x6b4a31, green: 0x4d7568, rust: 0x8a4a2c };
function rthWalls(g) {
  const T = RTH,
    O = homeTools(g),
    { u0, u1, d, y1, y2, gal, bh } = T,
    B = (...a) => g.box(...a),
    R = RNG(77),
    V = -d;
  /* forecourt and yard: cement that has drunk forty years of oil */ for (let i = 0; i < 12; i++)
    for (let j = 0; j < 2; j++) {
      const a = -9.35 + i * 1.5583,
        k = 0.88 + R() * 0.2;
      g.mat(K.concrete, [0.3 * k, 0.285 * k, 0.26 * k], 0.62);
      g.quad([a, 0.012, 3.2 - j * 1.6], [a + 1.5583, 0.012, 3.2 - j * 1.6], [a + 1.5583, 0.012, 1.6 - j * 1.6], [a, 0.012, 1.6 - j * 1.6]);
    }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++) {
      const a = -9.35 + i * 1.4625,
        b = -j * 1.58,
        k = 0.8 + R() * 0.3;
      g.mat((i + j) & 1 ? K.concrete : K.mossy, (i + j) & 1 ? [0.22 * k, 0.205 * k, 0.18 * k] : [0.42 * k, 0.4 * k, 0.34 * k], 0.8);
      g.quad([a, 0.011, b], [a + 1.4625, 0.011, b], [a + 1.4625, 0.011, b - 1.58], [a, 0.011, b - 1.58]);
    }
  /* a ramp of chequer plate over the kerb, one before each bay */ for (const [a, b] of T.bays) {
    g.mat(K.galv, 0x6d6a64, 0.5, 0.6);
    const y = 0.008,
      w = -CURB + 0.012,
      p = [a + 0.1, y, 4.72],
      q = [b - 0.1, y, 4.72],
      r = [b - 0.1, w, 5.66],
      s = [a + 0.1, w, 5.66];
    g.quad(s, r, q, p);
    g.quad([p[0], -CURB, 4.8], s, p, [p[0], y, 4.8]);
    g.quad(r, [q[0], -CURB, 4.8], [q[0], y, 4.8], q);
    g.mat(K.metal, 0x8b877f, 0.4, 0.7);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 4; j++) {
        const x = a + 0.3 + i * 0.36 + (j & 1) * 0.16,
          t = 0.16 + j * 0.2,
          m = lerp(y, w, t) + 0.002,
          z = lerp(4.72, 5.66, t);
        if (x < b - 0.25)
          g.quad(
            [x, m - 0.012, z + 0.06],
            [x + 0.1, m - 0.01, z + 0.045],
            [x + 0.11, m + 0.012, z - 0.03],
            [x + 0.01, m + 0.01, z - 0.015],
          );
      }
  }
  /* ground floor: four piers of black stone, plaster over them, the beam that hides the drums of the shutters */ const pier = [
    [u0, T.bays[0][0]],
    [T.bays[0][1], T.bays[1][0]],
    [T.bays[1][1], T.off[0]],
    [T.off[1], u1],
  ];
  g.mat(K.basalt, [0.36, 0.385, 0.43], 0.8);
  for (const [a, b] of pier) B(a, 0, -0.45, b, 3.62, 0, 'dt');
  g.mat(K.stone, 0xb8ad98, 0.7);
  for (const [a, b] of pier) B(a - 0.05, 0, -0.05, b + 0.05, 0.34, 0.05, 'db');
  for (const [a, b] of pier) B(a - 0.03, 3.02, -0.04, b + 0.03, 3.18, 0.04, 'b');
  g.mat(K.timber, 0x5a4636, 0.7);
  B(T.bays[0][0], bh, -0.42, T.bays[1][1], 3.62, 0.035, 'lr');
  B(T.off[0], 3.14, -0.3, T.off[1], 3.62, 0.02, 'lr');
  g.mat(K.plaster, RTC.lime, 0.9);
  O.wall([u0, 0], [u1, 0], 3.62, 4.32, [], 1.6);
  /* west side: seen from the station end of the lane, over the yard */ g.mat(K.basalt, [0.33, 0.355, 0.4], 0.85);
  O.wall([u0, V], [u0, 0], 0, 1.05, [], 1.7);
  g.mat(K.plaster, RTC.lime, 0.9);
  O.wall([u0, V], [u0, 0], 1.05, y1, [], 1.7);
  g.mat(K.plaster, RTC.cream, 0.9);
  O.wall([u0, V], [u0, -0.02], y1, y2, [], 1.7);
  g.mat(K.stone, 0xcfc4ac, 0.7);
  B(u0 - 0.05, 1.02, V, u0, 1.12, 0, 'rb');
  B(u0 - 0.06, y1 - 0.16, V, u0, y1 + 0.02, -0.75, 'r');
  g.mat(K.plaster, 0xb9ab90, 0.92);
  O.wall([u1, 0], [u1, V], 0, y2, [], 2.4);
  O.wall([u1, V], [u0, V], 0, y2, [], 2.4);
  /* the floor between garage and flat, the terrace with its wall and coping */ g.mat(K.timber, 0x6d5440, 0.75);
  B(u0, 4.3, V, u1, 4.38, -0.02, 'lrb');
  g.mat(K.concrete, 0x9d9382, 0.8);
  B(u0, 4.38, V, u1, y1 - 0.004, -0.02, 'lrb');
  g.mat(K.plaster, 0xcdc2a8, 0.9);
  B(u0 - 0.06, 7.42, V - 0.05, u1 + 0.05, 7.62, 0.06, 'r');
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const w = (u1 - u0) / 5,
        h = d / 4,
        k = 0.86 + R() * 0.2,
        a = u0 + i * w,
        b = -j * h;
      g.mat((j + i) & 1 ? K.terra : K.mossy, (j + i) & 1 ? [0.4 * k, 0.2 * k, 0.13 * k] : [0.4 * k, 0.38 * k, 0.33 * k], 0.85);
      g.quad([a, y2, b], [a + w, y2, b], [a + w, y2, b - h], [a, y2, b - h]);
    }
  const par = (a, b, c, e) => {
    g.mat(K.plaster, RTC.cream, 0.9);
    B(a, 7.6, b, c, 8.52, e, 'd');
    g.mat(K.stone, 0xb6ab96, 0.7);
    B(a - 0.03, 8.52, b - 0.03, c + 0.03, 8.59, e + 0.03);
  };
  par(u0, -0.12, u1, 0.06);
  par(u1 - 0.16, V, u1, -0.12);
  par(u0, V - 0.03, u1, V + 0.13);
  par(u0 - 0.04, T.st2[2], u0 + 0.12, -0.12);
  par(u0 - 0.04, V, u0 + 0.12, T.st2[2] - 1.15);
  /* first floor: the wall behind the gallery with doors and windows (measures in RTH.fl), a skirting where backs lean */ const holes =
    Object.values(RTH.fl).map(q => [q[0] - u0, q[1] - u0, y1 + q[2], y1 + q[3]]);
  g.mat(K.plaster, RTC.low, 0.8);
  O.wall([u0, 0], [u1, 0], y1, y1 + 0.95, holes, 1.5);
  g.mat(K.plaster, RTC.cream, 0.9);
  O.wall([u0, 0], [u1, 0], y1 + 0.95, 7.44, holes, 1.5);
  g.mat(K.wood, RTC.rust, 0.6);
  {
    let a = u0;
    for (const q of Object.values(RTH.fl)
      .sort((p, r) => p[0] - r[0])
      .concat([[u1, u1]])) {
      if (q[0] > a + 0.02) B(a, y1 + 0.93, 0, q[0], y1 + 0.97, 0.012, 'b');
      a = q[1];
    }
  }
  g.mat(K.plaster, 0xd9cfb6, 0.9);
  for (const q of Object.values(RTH.fl)) O.reveal(q[0], q[1], y1 + q[2], y1 + q[3], 0.22, q[2] > 0.1);
  /* gallery floor, roof of country tiles over it on rafters */ g.mat(K.timber, 0x7a5a40, 0.6);
  B(u0 - 0.02, y1 - 0.1, -0.02, u1, y1, gal, 'b');
  B(T.st2[0], y1 - 0.1, T.st1[3], u0, y1, gal, '');
  g.mat(K.wood, 0x54392a, 0.6);
  B(u0 - 2.3, y1 - 0.26, gal - 0.1, u1, y1 - 0.08, gal + 0.015, 'b');
  const e0 = 7.56,
    e1 = 6.98,
    ev = gal + 0.42,
    L0 = u0 - 0.3,
    L1 = u1 + 0.05;
  g.mat(K.tile, [0.6, 0.34, 0.24], 0.8);
  for (let i = 0; i < 8; i++) {
    const a = lerp(L0, L1, i / 8),
      b = lerp(L0, L1, (i + 1) / 8);
    g.quad([a, e1, ev], [b, e1, ev], [b, e0, 0.02], [a, e0, 0.02]);
  }
  g.mat(K.timber, 0x5e4735, 0.8);
  g.quad([L1, e1 - 0.05, ev], [L0, e1 - 0.05, ev], [L0, e0 - 0.05, 0.02], [L1, e0 - 0.05, 0.02]);
  B(L0, e1 - 0.14, ev - 0.03, L1, e1 + 0.01, ev + 0.005, '');
}
/* doors and windows of the first floor: [u0, u1, sill, top] over its floor. Half room, main room (door and window), the neighbour (door and window) */
RTH.fl = {
  wh: [-2.95, -1.55, 0.82, 2.1],
  dm: [-0.62, 0.36, 0, 2.12],
  wm: [1.15, 3.05, 0.78, 2.12],
  dn: [5.15, 6.05, 0, 2.1],
  wn: [6.75, 8.45, 0.82, 2.1],
};

/* ---------- what is only seen from near ---------- */
function rthFine(g) {
  const T = RTH,
    O = homeTools(g),
    { u0, u1, d, y1, y2, gal, bh } = T,
    B = (...a) => g.box(...a),
    R = RNG(131),
    P = K.plain,
    M = K.metal,
    V = -d,
    wood = (c = RTC.wood, r = 0.55) => g.mat(K.wood, c, r),
    paint = (c, r = 0.5) => g.mat(K.paint, c, r, 0.15),
    pw = (c, r = 0.6) =>
      g.mat(
        K.timber,
        srgb(c).map(v => v * 1.9),
        r,
      ),
    iron = (c = 0x3b3d3e) => g.mat(M, c, 0.55, 0.55);
  /* old wounds: brick shows, a patch of newer cement, damp under the gutter */ g.push();
  g.sub(u0, 0, -5.2, -PI / 2);
  brickPatch(g, -1.9, 1.9, 1.5, 0.9, R);
  brickPatch(g, 3.1, 5.2, 1.1, 0.8, R);
  brickPatch(g, 2.0, 1.6, 0.7, 0.5, R);
  g.pop();
  brickPatch(g, 8.95, 3.9, 0.5, 0.5, R);
  brickPatch(g, -0.2, 5.05, 0.55, 0.5, R);
  brickPatch(g, 4.35, 6.75, 0.6, 0.42, R);
  /* steel guides of the shutters, sills worn bright */ for (const [a, b] of T.bays) {
    iron(0x55524d);
    for (const [x, s] of [
      [a, 1],
      [b, -1],
    ]) {
      B(Math.min(x, x + s * 0.07), 0.01, -0.23, Math.max(x, x + s * 0.07), bh, -0.1, 'd');
    }
    g.mat(M, 0x8c8a84, 0.3, 0.8);
    B(a, 0.004, -0.24, b, 0.022, -0.09, 'db');
  }
  /* office front: door of glass and teak, a window as wide as his patience, a fanlight over both */ const [oa, ob] = T.off,
    dr = [5.1, 6.0],
    wi = [6.2, 8.62];
  pw(RTC.green);
  B(oa, 0, -0.16, dr[0], 3.14, -0.02, 'd');
  B(dr[1], 0, -0.16, wi[0], 3.14, -0.02, 'd');
  B(wi[1], 0, -0.16, ob, 3.14, -0.02, 'd');
  B(oa, 2.16, -0.16, ob, 2.3, -0.02, '');
  B(oa, 3.02, -0.16, ob, 3.14, -0.02, '');
  B(wi[0], 0, -0.14, wi[1], 0.92, -0.05, 'd');
  pw(0x5f8879);
  B(wi[0] + 0.1, 0.14, -0.05, (wi[0] + wi[1]) / 2 - 0.06, 0.78, -0.035, 'b');
  B((wi[0] + wi[1]) / 2 + 0.06, 0.14, -0.05, wi[1] - 0.1, 0.78, -0.035, 'b');
  wood(0x7a5638, 0.5);
  B(wi[0] - 0.06, 0.9, -0.18, wi[1] + 0.06, 0.955, 0.06, '');
  pw(RTC.green);
  for (const u of [0.333, 0.667]) {
    const x = lerp(wi[0], wi[1], u);
    B(x - 0.022, 0.95, -0.12, x + 0.022, 2.16, -0.05, '');
  }
  B(wi[0], 1.62, -0.11, wi[1], 1.655, -0.06, '');
  for (const x of [5.55, 6.4, 7.25, 8.1]) B(x - 0.02, 2.3, -0.12, x + 0.02, 3.02, -0.05, '');
  /* the office door itself */ pw(0x466c60);
  B(dr[0], 0.02, -0.12, dr[1], 0.9, -0.075, '');
  B(dr[0], 2.04, -0.12, dr[1], 2.16, -0.075, '');
  for (const x of [dr[0], dr[1] - 0.1]) B(x, 0.9, -0.12, x + 0.1, 2.04, -0.075, '');
  g.mat(K.brass, 0xb08a3e, 0.3, 0.9);
  g.tube(
    [
      [5.86, 1.02, -0.07],
      [5.86, 1.02, -0.02],
      [5.76, 1.02, -0.02],
    ],
    0.012,
    6,
  );
  g.mat(K.brass, 0xb08a3e, 0.35, 0.9);
  B(5.28, 0.56, -0.074, 5.82, 0.6, -0.066, '');
  g.mat(K.stone, 0x9c937f, 0.6);
  B(dr[0] - 0.12, 0, -0.05, dr[1] + 0.12, 0.1, 0.34, 'd');
  /* carved brackets carry the gallery: two curves and a drop */ for (const x of [-3.25, 0.75, 4.75, 8.98]) {
    wood(0x5d402c, 0.55);
    g.push();
    g.sub(x, 0, 0, PI / 2);
    const q = [];
    for (let i = 0; i <= 8; i++) {
      const a = ((i / 8) * PI) / 2;
      q.push([-(0.92 * Math.sin(a)) - 0.04, 3.62 + 0.62 * (1 - Math.cos(a)) * 0.98]);
    }
    g.extrude([[-0.0, 4.4], [-0.0, 3.5], [-0.05, 3.5], ...q, [-1.0, 4.4]], [], -0.055, 0.055, true);
    g.pop();
    B(x - 0.07, 3.36, 0, x + 0.07, 3.52, 0.09, 'b');
    g.ball(x, 3.33, 0.05, 0.045, 0.05, 7, 4);
  }
  /* joists under the gallery, its rail: turned balusters between posts, a handrail that forty years of elbows have polished */ wood(
    0x4f392a,
    0.7,
  );
  for (let x = u0 + 0.2; x < u1; x += 0.52) B(x, y1 - 0.22, 0, x + 0.07, y1 - 0.1, gal - 0.1, 'bt');
  const rail = (a, b, turn) => {
    const n = Math.max(1, Math.round(Math.abs(b - a) / 0.15)),
      at = t => (turn ? [turn, lerp(a, b, t)] : [lerp(a, b, t), gal - 0.045]);
    wood(0x8a6442, 0.32);
    const p = at(0),
      q = at(1);
    beamAt(g, [p[0], y1 + 0.94, p[1]], [q[0], y1 + 0.94, q[1]], 0.085, 0.05);
    wood(0x6d4c33, 0.5);
    beamAt(g, [p[0], y1 + 0.11, p[1]], [q[0], y1 + 0.11, q[1]], 0.06, 0.045);
    for (let i = 1; i < n; i++) {
      const [x, z] = at(i / n);
      wood(i % 7 === 3 ? 0x8c7a62 : 0x5f7f74, 0.55);
      g.lathe(
        x,
        z,
        [
          [0.014, y1 + 0.13],
          [0.026, y1 + 0.26],
          [0.012, y1 + 0.36],
          [0.022, y1 + 0.52],
          [0.012, y1 + 0.72],
          [0.018, y1 + 0.92],
        ],
        6,
      );
    }
  };
  const post = [-5.72, -3.42, -1.3, 0.75, 2.85, 4.75, 6.95, 9.16];
  for (let i = 0; i + 1 < post.length; i++) rail(post[i] + 0.055, post[i + 1] - 0.055);
  rail(-0.7, gal - 0.1, -5.74);
  wood(0x5d402c, 0.55);
  for (const x of post) {
    const top = x < -4 ? y1 + 1.05 : 7.02;
    B(x - 0.055, y1, gal - 0.1, x + 0.055, top, gal + 0.01, 'd');
    if (top > 7) {
      B(x - 0.075, y1, gal - 0.12, x + 0.075, y1 + 0.12, gal + 0.03, 'd');
      B(x - 0.08, 6.72, gal - 0.125, x + 0.08, 6.8, gal + 0.035, '');
      for (const s of [-1, 1]) {
        const q = [
          [0, 6.99],
          [0, 6.62],
        ];
        for (let k = 0; k <= 5; k++) {
          const a = ((k / 5) * PI) / 2;
          q.push([s * (0.04 + 0.34 * Math.sin(a)), 6.62 + 0.37 * (1 - Math.cos(a))]);
        }
        if (x + s * 0.4 > u0 - 0.4 && x + s * 0.4 < u1 + 0.1)
          g.extrude(
            q.map(([a, b]) => [x + s * 0.05 + a, b]),
            [],
            gal - 0.07,
            gal - 0.025,
            true,
          );
      }
    } else g.ball(x, top + 0.05, gal - 0.045, 0.065, 0.065, 8, 5);
  }
  /* the edge of the roof: round tiles, and a board sawn like a row of drops */ g.mat(K.terra, [0.42, 0.19, 0.11], 0.85);
  for (let x = u0 - 0.28; x < u1 + 0.02; x += 0.205) {
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2 + 0.39).setPosition(x + 0.1, 6.995, gal + 0.47));
    g.lathe(
      0,
      0,
      [
        [0.072, -0.02],
        [0.078, 0.3],
      ],
      7,
      -PI / 2 - 0.35,
      PI / 2 + 0.35,
    );
    g.mtx(null);
    g.pop();
  }
  wood(0x6f8f80, 0.6);
  for (let x = u0 - 0.28; x < u1; x += 0.205)
    g.extrude(
      [
        [x, 6.86],
        [x + 0.195, 6.86],
        [x + 0.195, 6.74],
        [x + 0.13, 6.69],
        [x + 0.0975, 6.62],
        [x + 0.065, 6.69],
        [x, 6.74],
      ],
      [],
      gal + 0.385,
      gal + 0.405,
      true,
    );
  wood(0x4f392a, 0.7);
  for (let x = u0 - 0.1; x < u1; x += 0.62) beamAt(g, [x, 7.46, 0.03], [x, 6.93, gal + 0.36], 0.055, 0.09);
  /* a gutter of tin with a bend in it, the pipe down to a drum */ g.mat(K.galv, 0x9a958a, 0.5, 0.6);
  g.tube(
    [
      [u1 - 0.1, 6.92, gal + 0.5],
      [2, 6.9, gal + 0.5],
      [-3.4, 6.87, gal + 0.5],
      [-3.72, 6.7, gal + 0.42],
      [-3.74, 5.6, gal + 0.25],
      [-3.74, 4.2, gal + 0.2],
      [-3.74, 0.9, 0.32],
    ],
    0.045,
    7,
  );
  /* flat: frames, louvred shutters folded back, bars, doors; washing and pots on the gallery */ const F = T.fl,
    frame = (q, c) => {
      pw(c);
      const a = y1 + q[2],
        b = y1 + q[3];
      B(q[0] - 0.075, a - (q[2] ? 0.06 : 0), -0.05, q[0], b + 0.075, 0.035, '');
      B(q[1], a - (q[2] ? 0.06 : 0), -0.05, q[1] + 0.075, b + 0.075, 0.035, '');
      B(q[0], b, -0.05, q[1], b + 0.075, 0.035, '');
      if (q[2]) {
        B(q[0] - 0.12, a - 0.06, -0.05, q[1] + 0.12, a, 0.1, '');
      }
    },
    louv = (x0, x1, a, b, z, c) => {
      pw(c);
      B(x0, a, z, x1, b, z + 0.03, 'b');
      pw(c, 0.6);
      const n = Math.round((b - a - 0.16) / 0.062);
      for (let i = 0; i < n; i++) {
        const y = a + 0.08 + i * 0.062;
        g.quad([x0 + 0.05, y, z + 0.046], [x1 - 0.05, y, z + 0.046], [x1 - 0.05, y + 0.046, z + 0.031], [x0 + 0.05, y + 0.046, z + 0.031]);
      }
    };
  for (const k of ['wh', 'wm', 'wn']) {
    const q = F[k],
      w = (q[1] - q[0]) / 2,
      c = k === 'wn' ? 0x8a5f3c : RTC.green;
    frame(q, c);
    louv(q[0] - 0.1 - w * 0.96, q[0] - 0.1, y1 + q[2], y1 + q[3], 0.012, c);
    louv(q[1] + 0.1, q[1] + 0.1 + w * 0.96, y1 + q[2], y1 + q[3], 0.012, c);
    O.bars(q[0], q[1], y1 + q[2], y1 + q[3], -0.09);
  }
  frame(F.dm, RTC.green);
  frame(F.dn, 0x8a5f3c);
  O.pm = K.timber;
  O.leaf(F.dn[0], (F.dn[0] + F.dn[1]) / 2 - 0.003, y1 + 0.01, y1 + F.dn[3], -0.03, 0.04, 0x8a5f3c, 0x74502f);
  O.leaf((F.dn[0] + F.dn[1]) / 2 + 0.003, F.dn[1], y1 + 0.01, y1 + F.dn[3], -0.03, 0.04, 0x8a5f3c, 0x74502f);
  {
    const q = F.wn;
    g.mat(P, 0xe8b878, 0.8, 0, 0.3);
    g.quad([q[0], y1 + q[2], -0.12], [q[1], y1 + q[2], -0.12], [q[1], y1 + q[3], -0.12], [q[0], y1 + q[3], -0.12]);
    for (let i = 0; i < 12; i++) {
      const a = lerp(q[0], q[1], i / 12),
        b = lerp(q[0], q[1], (i + 0.5) / 12),
        c = lerp(q[0], q[1], (i + 1) / 12);
      g.mat(K.cotton, 0xa9563a, 0.95);
      g.quad([a, y1 + q[2], -0.115], [b, y1 + q[2], -0.095], [b, y1 + q[3], -0.095], [a, y1 + q[3], -0.115]);
      g.quad([b, y1 + q[2], -0.095], [c, y1 + q[2], -0.115], [c, y1 + q[3], -0.115], [b, y1 + q[3], -0.095]);
    }
  }
  const pot = (x, z, r, c, k = 0) => {
    g.mat(K.terra, c, 0.85);
    g.lathe(
      x,
      z,
      [
        [r * 0.7, y1],
        [r, y1 + r * 1.7],
        [r * 1.12, y1 + r * 1.75],
        [r * 1.12, y1 + r * 2],
        [r * 0.9, y1 + r * 2],
        [0.001, y1 + r * 1.85],
      ],
      14,
    );
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        q = 0.04 + (i % 4) * r * 0.28,
        h = r * 2 + 0.1 + (i % 5) * 0.055;
      g.mat(P, k ? 0x4a8a3a : 0x2f6e34, 0.75);
      g.tube(
        [
          [x, y1 + r * 1.9, z],
          [x + Math.sin(a) * q, y1 + h, z + Math.cos(a) * q],
        ],
        0.006,
        4,
        0.003,
      );
      g.ball(x + Math.sin(a) * q, y1 + h + 0.01, z + Math.cos(a) * q, 0.034, 0.02, 6, 3);
      if (k && i % 3 === 0) {
        g.mat(P, 0xd8482c, 0.7);
        g.ball(x + Math.sin(a) * q, y1 + h + 0.04, z + Math.cos(a) * q, 0.018, 0.014, 6, 3);
      }
    }
  };
  pot(-1.02, 0.22, 0.12, 0x9a5030);
  pot(3.48, 0.24, 0.13, 0xa86038, 1);
  pot(3.86, 0.22, 0.1, 0x8a4a2c);
  pot(8.82, 0.8, 0.12, 0xa0522c, 1);
  O.line(
    [-3.3, y1 + 2.3, 0.82],
    [-1.42, y1 + 2.3, 0.82],
    [
      [0.15, 0.58, 0.74, 0xe8e2d0, 0xa5201c],
      [0.92, 0.44, 0.6, 0x7fa6c8],
    ],
  );
  O.line(
    [4.95, y1 + 2.3, 0.82],
    [9.0, y1 + 2.3, 0.82],
    [
      [0.2, 0.5, 0.62, 0xefe9da],
      [0.85, 0.44, 0.55, 0xc98a3a],
      [1.5, 0.62, 0.84, 0x8a2f3c, 0xe0b23a],
      [2.4, 0.42, 0.56, 0x3a5a78],
      [3.0, 0.5, 0.5, 0xd9dfe2],
    ],
  );
  /* ---- outside stairs: timber treads on steel, painted rails ---- */ const flight = (q, ya, yb, up) => {
    const n = Math.round((yb - ya) / 0.18),
      zs = up ? q[2] : q[3],
      ze = up ? q[3] : q[2],
      run = (ze - zs) / n,
      ri = (yb - ya) / n;
    for (let i = 0; i < n; i++) {
      const y = ya + (i + 1) * ri,
        z = zs + i * run,
        a = Math.min(z, z + run * 1.12),
        b = Math.max(z, z + run * 1.12);
      g.mat(K.timber, [0.3 + R() * 0.06, 0.215 + R() * 0.04, 0.145], 0.7);
      B(q[0] + 0.05, y - 0.045, a, q[1] - 0.05, y, b, '');
    }
    iron(0x4a5a5e);
    for (const x of [q[0] + 0.03, q[1] - 0.03]) beamAt(g, [x, ya + 0.02, zs], [x, yb - 0.06, ze], 0.05, 0.2);
    const o = q[0] + 0.03;
    paint(0x5f8c8c, 0.45);
    g.tube(
      [
        [o, ya + 0.98, zs],
        [o, yb + 0.92, ze],
      ],
      0.021,
      7,
    );
    g.tube(
      [
        [o, ya + 0.54, zs],
        [o, yb + 0.48, ze],
      ],
      0.012,
      5,
    );
    for (let i = 0; i <= 5; i++) {
      const t = i / 5,
        z = lerp(zs, ze, t),
        y = lerp(ya, yb, t);
      g.tube(
        [
          [o, y, z],
          [o, y + 0.96, z],
        ],
        0.015,
        6,
      );
    }
    return o;
  };
  flight(T.st1, 0, y1, true);
  flight(T.st2, y1, y2, false);
  g.mat(K.timber, 0x7a5f48, 0.7);
  B(T.st2[0], y2 - 0.09, T.st2[2] - 1.15, u0, y2, T.st2[2], '');
  iron(0x4a5a5e);
  for (const z of [T.st2[2] - 1.08, T.st2[2] - 0.07]) B(T.st2[0], y2 - 0.24, z - 0.03, u0, y2 - 0.09, z + 0.03, '');
  for (const [x, z] of [
    [-5.73, -7.05],
    [-4.68, -7.08],
    [-5.73, -0.72],
    [-5.7, 1.0],
  ])
    g.tube(
      [
        [x, 0, z],
        [x, z < -2 && x < -5 ? y2 - 0.1 : y1 - 0.1, z],
      ],
      0.045,
      8,
    );
  paint(0x5f8c8c, 0.45);
  {
    const a = T.st2[0] + 0.03,
      z = T.st2[2] - 1.12;
    for (const h of [0.48, 0.94])
      g.tube(
        [
          [a, y2 + h, T.st2[2]],
          [a, y2 + h, z],
          [u0 + 0.02, y2 + h, z],
        ],
        h > 0.9 ? 0.021 : 0.012,
        6,
      );
    for (const [x, q] of [
      [a, T.st2[2]],
      [a, z],
      [-4.65, z],
    ])
      g.tube(
        [
          [x, y2, q],
          [x, y2 + 0.94, q],
        ],
        0.015,
        6,
      );
  }
  /* ---- the yard: tap and trough, scrap, tyres, a car body on bricks, corrugated wall at the back ---- */ g.mat(
    K.corrugated,
    0xb5a08c,
    0.6,
  );
  {
    const z = T.yard;
    for (let i = 0; i < 6; i++) {
      const a = -9.38 + i * 0.98;
      g.mat(K.corrugated, [0xc8b8a4, 0xa89078, 0x9fb0b0][i % 3], 0.6);
      g.quad([a, 0, z + 0.03], [a + 1.0, 0, z + 0.03], [a + 1.0, 2.35 + (i & 1) * 0.07, z + 0.03], [a, 2.35 + (i & 1) * 0.07, z + 0.03]);
      g.quad([a + 1.0, 0, z], [a, 0, z], [a, 2.35 + (i & 1) * 0.07, z], [a + 1.0, 2.35 + (i & 1) * 0.07, z]);
    }
    wood(0x6d5340, 0.8);
    for (const x of [-9.2, -7.4, -5.6, -3.7]) B(x, 0, z - 0.07, x + 0.08, 2.5, z, 'd');
  }
  g.mat(K.brick, [0.6, 0.55, 0.5], 0.9);
  B(-9.3, 0, -5.2, -8.55, 0.46, -4.2, 'd');
  g.mat(K.stone, 0x8d8878, 0.4);
  B(-9.33, 0.46, -5.24, -8.5, 0.53, -4.16, '');
  g.mat(K.wtile, 0xdfe7e4, 0.3);
  B(-9.36, 0.53, -5.2, -9.3, 1.25, -4.2, 'l');
  g.mat(K.brass, 0xb8923e, 0.3, 0.9);
  g.tube(
    [
      [-9.3, 0.98, -4.7],
      [-9.16, 0.98, -4.7],
      [-9.13, 0.92, -4.7],
    ],
    0.016,
    7,
  );
  B(-9.24, 1.0, -4.73, -9.18, 1.02, -4.67);
  g.mat(K.galv, 0xa9a59a, 0.4, 0.7);
  g.lathe(
    -8.92,
    -4.55,
    [
      [0.12, 0.53],
      [0.16, 0.78],
      [0.168, 0.79],
      [0.155, 0.79],
      [0.115, 0.55],
      [0.001, 0.55],
    ],
    16,
  );
  g.mat(K.galv, 0x8f8b80, 0.5, 0.6);
  g.tube(
    [
      [-9.33, 3.6, -4.7],
      [-9.32, 1.0, -4.7],
    ],
    0.018,
    6,
  );
  const tyre = (x, y, z, r, m) => {
    g.mat(K.rubber, 0x232326, 0.85);
    const Q = [];
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * TAU;
      Q.push([r * 0.74 + Math.cos(a) * r * 0.26, y + r * 0.28 + Math.sin(a) * r * 0.28]);
    }
    if (m) {
      g.push();
      g.mtx(m);
      g.lathe(
        0,
        0,
        Q.map(([a, b]) => [a, b - y - r * 0.28]),
        20,
      );
      g.mtx(null);
      g.pop();
    } else g.lathe(x, z, Q, 20);
  };
  for (let i = 0; i < 4; i++) tyre(-8.85 + (i & 1) * 0.04, i * 0.165, -7.9, 0.31);
  for (let i = 0; i < 2; i++) tyre(-8.2, i * 0.165, -8.35 + i * 0.05, 0.33);
  tyre(0, 0, 0, 0.32, new M4().makeRotationX(PI / 2 - 0.2).setPosition(-7.5, 0.32, -9.05));
  /* under the stairs */ tyre(0, 0, 0, 0.3, new M4().makeRotationZ(PI / 2 + 0.16).setPosition(-3.78, 0.3, -2.3));
  tyre(0, 0, 0, 0.3, new M4().makeRotationZ(PI / 2 + 0.2).setPosition(-3.95, 0.3, -2.1));
  rthWreck(g, -7.15, -5.6);
  /* the stone seat round the tree, where the evening meets */ {
    const [tx, tz] = T.tree;
    g.mat(K.basalt, [0.33, 0.355, 0.4], 0.85);
    g.lathe(
      tx,
      tz,
      [
        [1.14, 0],
        [1.14, 0.4],
      ],
      8,
      0,
      TAU,
      false,
    );
    g.mat(K.stone, 0xb9ae98, 0.45);
    g.lathe(
      tx,
      tz,
      [
        [1.1, 0.4],
        [1.22, 0.4],
        [1.22, 0.47],
        [0.62, 0.475],
        [0.6, 0.4],
      ],
      8,
      0,
      TAU,
      false,
    );
    g.mat(K.sand, [0.26, 0.19, 0.12], 0.95);
    g.disc(tx, 0.42, tz, 0.62, 10);
    g.mat(P, 0xb8371f, 0.7);
    g.tube(
      [
        [tx - 0.2, 1.05, tz + 0.19],
        [tx + 0.24, 1.07, tz + 0.15],
        [tx + 0.25, 1.06, tz - 0.16],
        [tx - 0.19, 1.05, tz - 0.19],
        [tx - 0.2, 1.05, tz + 0.19],
      ],
      0.012,
      4,
    );
  }
  /* things by the piers: jerrycan, broom, a bench of planks, the meter box, two enamel plates */ g.mat(K.timber, 0x8a6a4a, 0.6);
  B(4.62, 0.4, 0.16, 4.62 + 0.02, 0.41, 0.17);
  g.mat(P, 0x2c4a66, 0.5);
  B(4.56, 1.35, 0.002, 4.94, 1.8, 0.13, 'b');
  g.mat(P, 0xdfe7e6, 0.15);
  B(4.62, 1.56, 0.13, 4.88, 1.74, 0.133, 'b');
  g.mat(K.rubber, 0x1c1a19, 0.6);
  g.tube(
    [
      [4.7, 1.8, 0.06],
      [4.7, 2.9, 0.05],
      [4.72, 3.3, 0.06],
    ],
    0.014,
    5,
  );
  g.tube(
    [
      [u0 + 0.2, 3.52, 0.06],
      [1.2, 3.47, 0.07],
      [4.7, 3.5, 0.06],
      [u1, 3.56, 0.06],
    ],
    0.013,
    5,
  );
  g.mat(K.plastic, 0xc9a03a, 0.5);
  B(0.62, 0, 0.06, 0.9, 0.36, 0.24, 'd');
  g.mat(K.plastic, 0x20242a, 0.5);
  B(0.66, 0.36, 0.1, 0.72, 0.4, 0.2);
  g.cyl(0.84, 0.36, 0.15, 0.022, 0.4, 0.022, 8);
  /* terrace: water tank on bricks, aerials, a rope cot, washing, pots, a kite caught on the wire */ g.mat(K.brick, [0.6, 0.55, 0.5], 0.9);
  B(6.9, y2, -10.9, 8.7, y2 + 0.5, -9.3, 'd');
  g.mat(K.plastic, 0x17191b, 0.55);
  {
    const q = [[0.8, y2 + 0.5]];
    for (let i = 0; i < 6; i++) q.push([0.82, y2 + 0.56 + i * 0.2], [0.85, y2 + 0.62 + i * 0.2], [0.82, y2 + 0.68 + i * 0.2]);
    q.push([0.8, y2 + 1.75], [0.62, y2 + 1.95], [0.26, y2 + 2.02], [0.26, y2 + 2.1], [0.001, y2 + 2.11]);
    g.lathe(7.8, -10.1, q, 22);
  }
  g.mat(K.galv, 0x9a958a, 0.45, 0.6);
  g.tube(
    [
      [6.98, y2 + 0.62, -10.1],
      [6.5, y2 + 0.62, -10.1],
      [6.5, y2 + 0.1, -10.1],
      [6.5, y2 + 0.1, -11.4],
    ],
    0.022,
    6,
  );
  iron(0x8a8d8c);
  for (const [x, z, h] of [
    [1.4, -10.9, 2.5],
    [4.9, -11.2, 1.9],
  ]) {
    g.tube(
      [
        [x, y2, z],
        [x + 0.02, y2 + h, z],
      ],
      0.016,
      5,
    );
    g.tube(
      [
        [x - 0.5, y2 + h - 0.1, z],
        [x + 0.55, y2 + h - 0.1, z],
      ],
      0.009,
      4,
    );
    for (let i = 0; i < 7; i++)
      g.tube(
        [
          [x - 0.45 + i * 0.16, y2 + h - 0.1, z - 0.34 + i * 0.03],
          [x - 0.45 + i * 0.16, y2 + h - 0.1, z + 0.34 - i * 0.03],
        ],
        0.005,
        4,
      );
  }
  {
    const x = 1.0,
      z = -4.3;
    wood(0x7d5a3c, 0.5);
    for (const a of [-0.95, 0.95])
      for (const b of [-0.42, 0.42])
        g.lathe(
          x + a,
          z + b,
          [
            [0.022, y2],
            [0.034, y2 + 0.2],
            [0.026, y2 + 0.4],
            [0.036, y2 + 0.47],
            [0.001, y2 + 0.5],
          ],
          8,
        );
    for (const b of [-0.42, 0.42])
      g.tube(
        [
          [x - 0.95, y2 + 0.4, z + b],
          [x + 0.95, y2 + 0.4, z + b],
        ],
        0.026,
        7,
      );
    for (const a of [-0.95, 0.95])
      g.tube(
        [
          [x + a, y2 + 0.4, z - 0.42],
          [x + a, y2 + 0.4, z + 0.42],
        ],
        0.026,
        7,
      );
    g.mat(K.jute, 0xd8c49a, 0.95);
    for (let i = 0; i < 9; i++) {
      const a = x - 0.88 + i * 0.2;
      g.quad(
        [a, y2 + 0.405 - 0.02 * Math.sin((i / 8) * PI), z + 0.4],
        [a + 0.15, y2 + 0.405 - 0.02 * Math.sin((i / 8) * PI), z + 0.4],
        [a + 0.15, y2 + 0.405 - 0.02 * Math.sin((i / 8) * PI), z - 0.4],
        [a, y2 + 0.405 - 0.02 * Math.sin((i / 8) * PI), z - 0.4],
      );
    }
    for (let i = 0; i < 4; i++) {
      const b = z - 0.33 + i * 0.19;
      g.quad([x - 0.92, y2 + 0.398, b + 0.13], [x + 0.92, y2 + 0.398, b + 0.13], [x + 0.92, y2 + 0.398, b], [x - 0.92, y2 + 0.398, b]);
    }
  }
  iron(0x55585a);
  for (const x of [-2.6, 6.2])
    g.tube(
      [
        [x, y2, -7.8],
        [x, y2 + 1.95, -7.8],
      ],
      0.02,
      6,
    );
  O.line(
    [-2.6, y2 + 1.9, -7.8],
    [6.2, y2 + 1.9, -7.8],
    [
      [0.4, 0.9, 1.25, 0x2f6a78, 0xe0b23a],
      [1.6, 0.6, 0.8, 0xefe9da],
      [2.5, 0.5, 0.62, 0xb8562f],
      [3.3, 0.5, 0.6, 0xe4e6e2],
      [4.1, 1.0, 1.3, 0x7a2f52, 0xd8b04a],
      [5.5, 0.62, 0.85, 0x92a7b0],
      [6.5, 0.8, 0.55, 0xe8d9b0],
    ],
  );
  for (const [x, z, c] of [
    [-2.9, -0.5, 0x9a5030],
    [-2.5, -0.45, 0xa86038],
    [8.6, -0.6, 0x8a4a2c],
    [8.7, -1.2, 0xa05a34],
  ]) {
    g.mat(K.terra, c, 0.85);
    g.lathe(
      x,
      z,
      [
        [0.1, y2],
        [0.15, y2 + 0.24],
        [0.168, y2 + 0.25],
        [0.168, y2 + 0.29],
        [0.001, y2 + 0.27],
      ],
      12,
    );
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        q = 0.05 + (i % 4) * 0.04;
      g.mat(P, 0x3f7a38, 0.75);
      g.tube(
        [
          [x, y2 + 0.27, z],
          [x + Math.sin(a) * q * 1.6, y2 + 0.42 + (i % 5) * 0.06, z + Math.cos(a) * q * 1.6],
        ],
        0.008,
        4,
        0.003,
      );
      g.ball(x + Math.sin(a) * q * 1.6, y2 + 0.44 + (i % 5) * 0.06, z + Math.cos(a) * q * 1.6, 0.04, 0.024, 6, 3);
    }
  }
  /* lamps on goose necks over the board: tin shades; the bulbs are another mesh, there is not always current */ T.bulb = [];
  for (const x of [-0.4, 2.875, 6.15]) {
    iron(0x33413f);
    g.tube(
      [
        [x, 4.36, gal + 0.04],
        [x, 4.66, gal + 0.2],
        [x, 4.72, gal + 0.46],
        [x, 4.6, gal + 0.58],
      ],
      0.014,
      6,
    );
    paint(0x3f6a66, 0.4);
    g.lathe(
      x,
      gal + 0.6,
      [
        [0.17, 4.46],
        [0.13, 4.55],
        [0.04, 4.61],
        [0.03, 4.66],
      ],
      14,
    );
    g.mat(P, 0xf2ead8, 0.6);
    g.lathe(
      x,
      gal + 0.6,
      [
        [0.03, 4.605],
        [0.125, 4.545],
        [0.165, 4.46],
      ],
      14,
    );
    T.bulb.push([x, 4.47, gal + 0.6]);
  }
  T.bulb.push([-3.9, 3.05, 0.2]);
  iron(0x33413f);
  g.tube(
    [
      [-3.5, 3.28, 0.1],
      [-3.8, 3.3, 0.2],
      [-3.9, 3.18, 0.2],
    ],
    0.012,
    6,
  );
  g.lathe(
    -3.9,
    0.2,
    [
      [0.12, 3.06],
      [0.04, 3.15],
      [0.02, 3.18],
    ],
    12,
  );
}
/* ---- the tea stall under the landing: planks and a dented steel top, two flames, the big kettle, glasses in their wire, a cloth against the sun; beside it a green iron chair that was his father's place ---- */
function rthTapri(g) {
  const B = (...a) => g.box(...a),
    M = K.metal,
    P = K.plain,
    x0 = -5.36,
    x1 = -3.94,
    z0 = 1.42,
    z1 = 2.04,
    h = 0.86;
  g.mat(K.timber, [0.46, 0.33, 0.22], 0.7);
  for (let i = 0; i < 9; i++) B(lerp(x0, x1, i / 9) + 0.004, 0.06, z1 - 0.03, lerp(x0, x1, (i + 1) / 9) - 0.004, h - 0.04, z1, 'b');
  for (const x of [x0, x1 - 0.03]) B(x, 0.06, z0, x + 0.03, h - 0.04, z1 - 0.03);
  for (const x of [x0 + 0.02, x1 - 0.08]) for (const z of [z0 + 0.02, z1 - 0.1]) B(x, 0, z, x + 0.06, h - 0.04, z + 0.06, 'd');
  g.mat(K.paint, 0x2c67a0, 0.55, 0.1);
  g.quad(
    [x0 + 0.05, 0.16, z1 + 0.004],
    [x1 - 0.05, 0.16, z1 + 0.004],
    [x1 - 0.05, h - 0.12, z1 + 0.004],
    [x0 + 0.05, h - 0.12, z1 + 0.004],
  );
  g.mat(M, 0xa9aca8, 0.35, 0.8);
  B(x0 - 0.04, h - 0.04, z0 - 0.03, x1 + 0.04, h, z1 + 0.05, '');
  g.mat(K.timber, [0.4, 0.29, 0.19], 0.75);
  B(x0 + 0.04, 0.34, z0 + 0.03, x1 - 0.04, 0.37, z1 - 0.06);
  /* stove, kettle, the pan with the ladle in it */ g.mat(M, 0x5c5f60, 0.5, 0.6);
  B(-4.42, h, 1.52, -4.02, h + 0.1, 1.92, 'd');
  g.mat(P, 0x141416, 0.6);
  for (const x of [-4.32, -4.12])
    g.lathe(
      x,
      1.72,
      [
        [0.05, h + 0.1],
        [0.055, h + 0.118],
        [0.03, h + 0.12],
        [0.001, h + 0.115],
      ],
      12,
    );
  g.mat(M, 0xc3c6c6, 0.3, 0.9);
  g.lathe(
    -4.3,
    1.74,
    [
      [0.085, h + 0.125],
      [0.118, h + 0.16],
      [0.112, h + 0.27],
      [0.06, h + 0.33],
      [0.058, h + 0.345],
      [0.02, h + 0.365],
      [0.001, h + 0.37],
    ],
    18,
  );
  g.tube(
    [
      [-4.4, h + 0.2, 1.8],
      [-4.47, h + 0.27, 1.86],
      [-4.49, h + 0.33, 1.88],
    ],
    0.014,
    6,
    0.008,
  );
  g.tube(
    [
      [-4.36, h + 0.3, 1.66],
      [-4.36, h + 0.43, 1.7],
      [-4.25, h + 0.43, 1.79],
      [-4.24, h + 0.3, 1.82],
    ],
    0.006,
    5,
  );
  g.mat(M, 0xaeb0ae, 0.4, 0.85);
  g.lathe(
    -4.08,
    1.7,
    [
      [0.075, h + 0.125],
      [0.088, h + 0.2],
      [0.092, h + 0.2],
      [0.08, h + 0.128],
      [0.001, h + 0.128],
    ],
    16,
  );
  g.mat(P, 0xb0703c, 0.25);
  g.disc(-4.08, h + 0.18, 1.7, 0.083, 14);
  g.mat(M, 0xaeb0ae, 0.4, 0.85);
  g.tube(
    [
      [-4.05, h + 0.17, 1.73],
      [-3.94, h + 0.33, 1.86],
    ],
    0.0045,
    4,
  );
  g.tube(
    [
      [-4.16, h + 0.19, 1.67],
      [-4.33, h + 0.235, 1.6],
    ],
    0.008,
    5,
  );
  /* glasses in a wire carrier, some washed and upside down; jars: rusk, biscuits, sugar; the tin with the money */ g.mat(
    M,
    0x9b9a94,
    0.4,
    0.8,
  );
  for (const y of [h + 0.012, h + 0.055])
    g.tube(
      [
        [-5.24, y, 1.86],
        [-4.98, y, 1.86],
        [-4.98, y, 1.7],
        [-5.24, y, 1.7],
        [-5.24, y, 1.86],
      ],
      0.0035,
      4,
    );
  g.tube(
    [
      [-5.24, h + 0.05, 1.78],
      [-5.24, h + 0.2, 1.78],
      [-4.98, h + 0.2, 1.78],
      [-4.98, h + 0.05, 1.78],
    ],
    0.0045,
    4,
  );
  for (let i = 0; i < 6; i++) {
    const x = -5.2 + (i % 3) * 0.085,
      z = 1.74 + ((i / 3) | 0) * 0.08;
    g.mat(P, i % 2 ? 0xa86a34 : 0xb7743c, 0.18);
    g.lathe(
      x,
      z,
      [
        [0.022, h + 0.012],
        [0.027, h + 0.065],
        [0.001, h + 0.066],
      ],
      10,
    );
    g.mat(P, 0xd4dcd4, 0.08);
    g.lathe(
      x,
      z,
      [
        [0.028, h + 0.066],
        [0.031, h + 0.092],
        [0.029, h + 0.092],
      ],
      10,
    );
  }
  for (let i = 0; i < 5; i++) {
    g.mat(P, 0xd4dcd4, 0.08);
    g.lathe(
      -4.86 + (i % 3) * 0.07,
      1.58 + ((i / 3) | 0) * 0.075,
      [
        [0.031, h + 0.001],
        [0.023, h + 0.085],
        [0.001, h + 0.087],
      ],
      10,
    );
  }
  for (const [x, c, l] of [
    [-5.2, 0xc9924a, 0xb3281c],
    [-5.03, 0xd8b06a, 0x23486e],
    [-4.7, 0xe9e4d6, 0x3f6a4a],
  ]) {
    g.mat(P, c, 0.3);
    g.lathe(
      x,
      1.54,
      [
        [0.052, h + 0.002],
        [0.056, h + 0.02],
        [0.056, h + 0.13],
        [0.001, h + 0.131],
      ],
      14,
    );
    g.mat(P, 0xcfd8d2, 0.08);
    g.lathe(
      x,
      1.54,
      [
        [0.0575, h + 0.13],
        [0.0575, h + 0.165],
        [0.044, h + 0.18],
      ],
      14,
    );
    g.mat(K.plastic, l, 0.4);
    g.lathe(
      x,
      1.54,
      [
        [0.05, h + 0.178],
        [0.05, h + 0.205],
        [0.001, h + 0.206],
      ],
      14,
    );
  }
  g.mat(K.paint, 0xb0891e, 0.5, 0.2);
  B(-4.62, h, 1.82, -4.48, h + 0.07, 1.94, 'd');
  /* a cloth in stripes on bamboo, patched once; under the counter a drum of water and a crate */ g.mat(K.bamboo, 0xd8b56a, 0.7);
  for (const [x, z, t] of [
    [-5.62, 2.92, 2.16],
    [-3.68, 2.92, 2.14],
  ])
    g.tube(
      [
        [x, 0, z],
        [x + 0.01, t + 0.06, z],
      ],
      0.022,
      7,
    );
  g.tube(
    [
      [-5.72, 2.2, 2.92],
      [-3.58, 2.18, 2.92],
    ],
    0.02,
    6,
  );
  const cl = (u, v) => [
    lerp(-5.72, -3.58, u),
    2.56 - 0.37 * v - 0.05 * Math.sin(u * PI) * Math.sin(v * PI) - 0.02 * Math.sin(u * 9),
    lerp(1.06, 3.12, v),
    1,
  ];
  for (let i = 0; i < 10; i++) {
    g.mat(K.canvas, i & 1 ? 0xe9dfc4 : 0x2f7a80, 0.9);
    gsheet(
      g,
      1,
      6,
      (u, v) => cl((i + u) / 10, v),
      (u, v) => [(i + u) * 0.2, v * 2],
      { back: 1 },
    );
    g.mat(K.canvas, i & 1 ? 0xe9dfc4 : 0x2f7a80, 0.9);
    const a = cl(i / 10, 1),
      b = cl((i + 1) / 10, 1);
    g.quad([a[0], a[1] - 0.11, a[2]], [b[0], b[1] - 0.11, b[2]], b.slice(0, 3), a.slice(0, 3));
    g.quad([b[0], b[1] - 0.11, b[2]], [a[0], a[1] - 0.11, a[2]], a.slice(0, 3), b.slice(0, 3));
  }
  g.mat(K.plastic, 0x2a5f94, 0.5);
  g.lathe(
    -5.12,
    1.18,
    [
      [0.17, 0],
      [0.185, 0.26],
      [0.18, 0.27],
      [0.185, 0.29],
      [0.17, 0.52],
      [0.001, 0.52],
    ],
    16,
  );
  g.mat(K.timber, [0.42, 0.3, 0.19], 0.8);
  B(-4.95, 0, 1.6, -4.55, 0.24, 1.92, 'd');
  /* the chair: angle iron and a seat of straps, painted green every spring by the same hand; the last coat is five years old */ g.push();
  g.sub(-3.42, 0, 1.92, 0.22);
  g.mat(K.paint, 0x2f7a4c, 0.45, 0.25);
  for (const x of [-0.2, 0.2]) {
    g.tube(
      [
        [x, 0, 0.2],
        [x, 0.44, 0.19],
        [x, 0.45, -0.19],
      ],
      0.013,
      6,
    );
    g.tube(
      [
        [x, 0, -0.26],
        [x, 0.45, -0.19],
        [x, 0.9, -0.28],
      ],
      0.013,
      6,
    );
    g.tube(
      [
        [x, 0.44, 0.19],
        [x * 1.05, 0.66, 0.18],
        [x * 1.05, 0.67, -0.22],
      ],
      0.011,
      6,
    );
  }
  for (const z of [0.19, -0.19])
    g.tube(
      [
        [-0.2, 0.445, z],
        [0.2, 0.445, z],
      ],
      0.012,
      6,
    );
  for (let i = 0; i < 6; i++) B(-0.21, 0.452, -0.18 + i * 0.064, 0.21, 0.46, -0.135 + i * 0.064, '');
  for (const [y, z] of [
    [0.9, -0.28],
    [0.78, -0.262],
    [0.66, -0.236],
  ])
    g.tube(
      [
        [-0.2, y, z],
        [0, y + 0.012, z - 0.012],
        [0.2, y, z],
      ],
      y > 0.85 ? 0.014 : 0.01,
      6,
    );
  g.pop();
}
/* ---- the farewell: a blue tarpaulin from wall to stairs, white chairs, one of them empty, a small table with his picture, white flowers, a lamp. No more is shown ---- */
function rthFarewell(g) {
  const P = K.plain,
    tp = (u, v) => {
      const x = lerp(-9.3, -4.75, u),
        z = lerp(-3.55, 1.25, v);
      return [
        x,
        3.05 -
          0.26 * Math.sin(u * PI) * (0.6 + 0.4 * Math.sin(v * PI)) +
          0.22 * (1 - v) -
          0.06 * Math.sin(u * 13 + v * 5) * Math.sin(v * PI) -
          0.1 * Math.exp(-((u - 0.42) ** 2 + (v - 0.62) ** 2) * 26),
        z,
        0.85 + 0.15 * Math.sin(u * 13 + v * 5 + 1),
      ];
    };
  g.mat(K.tarp, 0x2a62a8, 0.35);
  gsheet(g, 14, 14, tp, (u, v) => [u * 4.5, v * 4.8], { back: 1 });
  g.mat(K.rope, 0xd8cda8, 0.9);
  for (const [u, v, x, y, z] of [
    [0, 0, -9.38, 3.6, -3.6],
    [1, 0, -4.68, 4.0, -3.4],
    [0, 1, -9.38, 3.5, 1.5],
    [1, 1, -5.7, 3.6, 1.0],
  ]) {
    const p = tp(u, v);
    g.tube([p.slice(0, 3), [x, y, z]], 0.008, 4);
  }
  /* the table under a white cloth, the frame leaning on its stand, a garland of white flowers round it, a small brass lamp */ const tx =
      -7.1,
    tz = -3.0;
  g.mat(K.cotton, 0xf1ede2, 0.95);
  g.box(tx - 0.42, 0.66, tz - 0.27, tx + 0.42, 0.74, tz + 0.27);
  gsheet(
    g,
    26,
    4,
    (u, v) => {
      const s = (u * 4) % 4,
        i = Math.floor(s) % 4,
        f = s - i,
        A = [
          [-0.42, 0.27],
          [0.42, 0.27],
          [0.42, -0.27],
          [-0.42, -0.27],
        ],
        a = A[i],
        b = A[(i + 1) % 4],
        x = lerp(a[0], b[0], f),
        z = lerp(a[1], b[1], f),
        o = 1 + v * 0.05 + 0.02 * Math.sin(u * 60) * v;
      return [tx + x * o, 0.73 - v * 0.55, tz + z * o, 0.92 + 0.08 * Math.sin(u * 60)];
    },
    (u, v) => [u * 2.8, v * 0.55],
    { back: 1 },
  );
  g.push();
  g.mtx(new M4().makeRotationX(-0.16).setPosition(tx, 0.75, tz - 0.02));
  g.mat(K.wood, 0x3a2416, 0.4);
  g.box(-0.185, 0, -0.02, 0.185, 0.47, 0);
  g.box(-0.03, 0, -0.1, 0.03, 0.3, -0.02);
  g.mat(K.cotton, 0xfaf6ea, 0.9);
  for (let i = 0; i <= 34; i++) {
    const t = i / 34,
      a = -1.0 + t * 5.28,
      x = Math.sin(a) * 0.215,
      y = 0.3 + Math.cos(a) * 0.235;
    g.ball(x, y - 0.02 * Math.sin(t * PI), 0.028, 0.021, 0.018, 7, 4);
  }
  g.mtx(null);
  g.pop();
  g.mat(K.brass, 0xc09038, 0.3, 0.9);
  g.lathe(
    tx + 0.3,
    tz + 0.1,
    [
      [0.03, 0.742],
      [0.034, 0.75],
      [0.01, 0.757],
      [0.01, 0.8],
      [0.032, 0.815],
      [0.034, 0.826],
      [0.028, 0.822],
    ],
    12,
  );
  g.mat(P, 0xffc04a, 0.3, 0, 1);
  g.lathe(
    tx + 0.3,
    tz + 0.1,
    [
      [0.006, 0.825],
      [0.007, 0.835],
      [0.001, 0.857],
    ],
    7,
  );
  /* chairs of white plastic; the third in the second row stays empty */ const chair = (x, z, a) => {
    g.push();
    g.sub(x, 0, z, a);
    g.mat(K.plastic, 0xeeede8, 0.4);
    gsheet(
      g,
      4,
      6,
      (u, v) => {
        const c = u * 2 - 1,
          k = [
            [0.88, -0.27],
            [0.72, -0.25],
            [0.52, -0.225],
            [0.42, -0.17],
            [0.425, 0.02],
            [0.435, 0.2],
            [0.41, 0.235],
          ][Math.round(v * 6)];
        return [c * (v < 0.3 ? 0.185 : 0.215), k[0] - (v > 0.4 ? 0.012 * (1 - c * c) : 0), k[1], 1];
      },
      (u, v) => [u * 0.4, v],
      { back: 1 },
    );
    for (const s of [-1, 1]) {
      for (const z of [-0.2, 0.2])
        g.tube(
          [
            [s * 0.19, 0.42, z],
            [s * 0.235, 0, z * 1.18],
          ],
          0.021,
          5,
          0.016,
        );
      g.tube(
        [
          [s * 0.2, 0.43, 0.2],
          [s * 0.235, 0.64, 0.19],
          [s * 0.235, 0.65, -0.12],
          [s * 0.19, 0.66, -0.235],
        ],
        0.017,
        6,
      );
    }
    g.pop();
  };
  for (const [x, z, a] of RTH.chairs) chair(x, z, a);
}
RTH.chairs = [
  [-8.55, -0.9, PI],
  [-7.75, -0.85, PI],
  [-5.95, -0.85, -2.9],
  [-8.6, 0.05, PI],
  [-7.65, 0.1, PI],
  [-6.75, 0.15, PI],
];
/* what is left of a car that he never gave up: shell on bricks, no wheels, no glass, a bush in the engine room. A shape of its own, no make */
function rthWreck(g, cx, cz) {
  g.push();
  g.sub(cx, 0, cz, 0.06);
  const S = [
      [-2.05, 0.52, 0.3, 0.62],
      [-1.95, 0.9, 0.72, 0.66],
      [-1.3, 0.98, 0.78, 0.7],
      [-0.95, 1.0, 0.78, 0.72],
      [-0.45, 1.42, 0.6, 0.74],
      [0.55, 1.46, 0.6, 0.74],
      [1.05, 1.02, 0.78, 0.72],
      [1.75, 0.97, 0.76, 0.7],
      [2.02, 0.86, 0.7, 0.66],
      [2.08, 0.5, 0.6, 0.62],
    ],
    c = q => (q ? [0.3, 0.17, 0.1] : [0.33, 0.4, 0.36]);
  g.mat(K.galv, 0xffffff, 0.8, 0.2);
  /* sides from sill to waist, then the skin over the top; the doors' openings are dark */ for (const s of [-1, 1])
    for (let i = 0; i + 1 < S.length; i++) {
      const a = S[i],
        b = S[i + 1],
        ya = Math.min(a[1], 0.92),
        yb = Math.min(b[1], 0.92),
        A = [s * a[3] * 1.04, 0.34, a[0]],
        B_ = [s * b[3] * 1.04, 0.34, b[0]],
        C = [s * 0.76, yb, b[0]],
        D = [s * 0.76, ya, a[0]];
      g.mat(K.galv, c(i % 3 === 1), 0.85, 0.25);
      s > 0 ? g.quad(B_, A, D, C) : g.quad(A, B_, C, D);
    }
  for (let i = 0; i + 1 < S.length; i++) {
    const a = S[i],
      b = S[i + 1];
    g.mat(K.galv, i === 4 ? [0.36, 0.42, 0.38] : c(i & 1), 0.8, 0.25);
    if (i === 3 || i === 5) {
      /* window frames only */ for (const s of [-1, 1]) beamAt(g, [s * a[2], a[1], a[0]], [s * b[2], b[1], b[0]], 0.06, 0.05);
      continue;
    }
    g.quad(
      [-b[2], b[1], b[0]],
      [b[2], b[1], b[0]],
      [a[2], a[1], a[0]],
      [-a[2], a[1], a[0]].map(v => v),
    );
  }
  g.mat(K.galv, c(1), 0.85, 0.25);
  g.quad([-0.6, 0.34, 2.08], [0.6, 0.34, 2.08], [0.62, 0.84, 2.05], [-0.62, 0.84, 2.05]);
  g.quad([0.6, 0.34, -2.05], [-0.6, 0.34, -2.05], [-0.64, 0.84, -2.0], [0.64, 0.84, -2.0]);
  for (const s of [-1, 1]) for (const z of [-0.45, 0.05, 0.55]) beamAt(g, [s * 0.74, 0.92, z], [s * 0.61, 1.42, z], 0.05, 0.05);
  g.mat(K.plain, 0x14110d, 0.95);
  for (const s of [-1, 1]) {
    const x = s * 0.72;
    s > 0
      ? g.quad([x, 0.4, 1.0], [x, 0.4, -0.9], [x, 0.92, -0.9], [x, 0.92, 1.0])
      : g.quad([x, 0.4, -0.9], [x, 0.4, 1.0], [x, 0.92, 1.0], [x, 0.92, -0.9]);
  }
  g.quad([-0.7, 0.5, 1.0], [0.7, 0.5, 1.0], [0.7, 0.5, -0.9], [-0.7, 0.5, -0.9]);
  for (const s of [-1, 1]) {
    g.mat(K.metal, 0x9a958a, 0.4, 0.7);
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(s * 0.52, 0.7, 2.06));
    g.lathe(
      0,
      0,
      [
        [0.1, 0],
        [0.105, 0.03],
        [0.085, 0.035],
      ],
      14,
    );
    g.mat(K.plain, 0x0c0b0a, 0.9);
    g.disc(0, 0.01, 0, 0.085, 12);
    g.mtx(null);
    g.pop();
  }
  g.mat(K.brick, [0.6, 0.55, 0.5], 0.9);
  for (const s of [-1, 1]) for (const z of [-1.35, 1.35]) g.box(s * 0.55 - 0.14, 0, z - 0.12, s * 0.55 + 0.14, 0.34, z + 0.12, 'dt');
  /* the bush has the engine now */ for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      q = 0.1 + (i % 5) * 0.09,
      h = 1.02 + (i % 6) * 0.08;
    g.mat(K.plain, i % 4 ? 0x3f7434 : 0x5c8a3a, 0.75);
    g.ball(Math.sin(a) * q, h, -1.45 + Math.cos(a) * q, 0.09, 0.05, 6, 3);
  }
  g.pop();
}
/* the street's builder and the rooms' builder (10g) both have a sheet, with different ways of asking: this is always the street's */
const gsheet = (g, ...a) => GB.prototype.sheet.apply(g, a);
/* the curtain of a shutter: curved slats, a bar at the foot. back: seen from inside. Its corners are moved by rthRise */
/* a rolling shutter of forty-three slats. Eight of them, above a man's head, are punched with slots for air: that is where the light comes in when it is down */
RTH.slot = { n: 43, a: 24, b: 32, m: 34, w: 0.0275, h: 0.36 };
function rthCurtain(g, a, b, back) {
  const S = RTH.slot,
    n = S.n,
    p = RTH.bh / n,
    w = Math.max(1, Math.round((b - a) / 1.8)),
    c = (b - a) / S.m,
    lo = 0.5 - S.h / 2,
    hi = 0.5 + S.h / 2,
    z = v => (back ? -0.006 - 0.015 * Math.sin(v * PI) : 0.016 * Math.sin(v * PI));
  for (let i = 0; i < n; i++) {
    const y = i * p,
      k = 0.82 + 0.22 * hash(i * 7 + (back ? 3 : 0)),
      strip = (v0, v1, m) =>
        gsheet(
          g,
          w,
          m,
          (u, v) => {
            const q = lerp(v0, v1, v);
            return [back ? lerp(b, a, u) : lerp(a, b, u), y + p * (1 - q), z(q)];
          },
          (u, v) => [lerp(a, b, u), y + p * (1 - lerp(v0, v1, v))],
        );
    g.mat(back ? K.galv : K.paint, back ? [0.34 * k, 0.34 * k, 0.32 * k] : [0.3 * k, 0.42 * k, 0.41 * k], 0.55, back ? 0.5 : 0.25);
    if (i < S.a || i >= S.b) {
      strip(0, 1, 3);
      continue;
    }
    strip(0, lo, 1);
    strip(hi, 1, 1);
    const y0 = y + p * lo,
      y1 = y + p * hi,
      z0 = z(lo),
      z1 = -0.04;
    for (let q = 0; q <= S.m; q++) {
      const x0 = q ? a + (q - 0.5) * c + S.w : a,
        x1 = q < S.m ? a + (q + 0.5) * c - S.w : b;
      if (back) g.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
      else g.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]);
    }
    /* the edge of each slot, so that nobody looks between the two skins */ if (!back) {
      g.mat(K.metal, 0x4c4f4d, 0.55, 0.5);
      for (let q = 0; q < S.m; q++) {
        const x = a + (q + 0.5) * c,
          l = x - S.w,
          r = x + S.w;
        g.quad([l, y0, z0], [r, y0, z0], [r, y0, z1], [l, y0, z1]);
        g.quad([r, y1, z0], [l, y1, z0], [l, y1, z1], [r, y1, z1]);
        g.quad([l, y1, z0], [l, y0, z0], [l, y0, z1], [l, y1, z1]);
        g.quad([r, y0, z0], [r, y1, z0], [r, y1, z1], [r, y0, z1]);
      }
    }
  }
  g.mat(K.metal, 0x5a544c, 0.5, 0.5);
  if (back) g.quad([b, 0, -0.03], [a, 0, -0.03], [a, 0.09, -0.03], [b, 0.09, -0.03]);
  else {
    g.quad([a, 0, 0.024], [b, 0, 0.024], [b, 0.09, 0.024], [a, 0.09, 0.024]);
    for (const x of [lerp(a, b, 0.28), lerp(a, b, 0.72)]) {
      g.tube(
        [
          [x - 0.07, 0.13, 0.02],
          [x - 0.07, 0.14, 0.055],
          [x + 0.07, 0.14, 0.055],
          [x + 0.07, 0.13, 0.02],
        ],
        0.009,
        5,
      );
    }
  }
  g.quad(
    ...(back
      ? [
          [b, 0, 0.024],
          [a, 0, 0.024],
          [a, 0, -0.03],
          [b, 0, -0.03],
        ].reverse()
      : [
          [a, 0, -0.03],
          [b, 0, -0.03],
          [b, 0, 0.024],
          [a, 0, 0.024],
        ]),
  );
}
/* k: 0 down, 1 up. What is above the beam is wound on the drum: those rows are folded together behind it */
const rthRise = (y, k) => Math.min(y + k * (RTH.bh - 0.06), RTH.bh + 0.05);

/* ---------- what stands in the way, for walkers, cars and rotor blades ---------- */
function rthSolids() {
  const T = RTH,
    add = (u0, v0, u1, v1, h, f = addSolid, b = 0) => {
      const [x, z] = rtW((u0 + u1) / 2, (v0 + v1) / 2);
      return f(x, z, (u1 - u0) / 2, (v1 - v0) / 2, T.yaw, h + CURB, b ? b + CURB : 0);
    },
    body = (a, b, c, d, y0, y1) => add(a, b, c, d, y1, bodySolid, y0),
    [r0, r1, rd] = T.rm,
    D = T.d,
    y1 = T.y1,
    y2 = T.y2;
  /* walls of the workshop up to the floor above; behind its back wall the house goes on */ add(T.u0, -D, r0, 0, 4.4);
  add(r1, -D, T.u1, 0, 4.4);
  /* behind the back wall a small room (18w), its door shut at first */ add(r0, -D, 3.35, -rd, 4.4);
  add(6.25, -D, r1, -rd, 4.4);
  add(3.35, -D, 6.25, -D + 0.14, 4.4);
  add(3.35, -rd - 0.12, 4.32, -rd, 4.4);
  add(5.28, -rd - 0.12, 6.25, -rd, 4.4);
  T.sol.back = add(4.32, -rd - 0.12, 5.28, -rd, 4.4);
  for (const [a, b] of [
    [T.u0, -3],
    [0.5, 1],
    [4.5, 5],
    [8.7, T.u1],
  ])
    add(a, -0.45, b, 0, 4.4);
  T.sol.off = add(5, -0.24, 8.7, -0.02, 3.2);
  T.sol.sh = T.bays.map(([a, b]) => add(a, -0.26, b, -0.02, 3.2));
  /* upstairs: the outer walls of the flat (18wa) with the gap of its door, the two thin walls inside, the neighbour's rooms as a block, what lies behind */ {
    const F = FLT,
      x = q => q + F.u,
      z2 = y2 - 0.3,
      w = (a, b, c, d, t = z2) => body(a, b, c, d, y1, t);
    w(T.u0, -0.24, x(F.dm[0]), 0);
    w(x(F.dm[1]), -0.24, T.u1, 0);
    T.sol.fdoor = w(x(F.dm[0]), -0.2, x(F.dm[1]), -0.06, y1 + 2.2);
    w(T.u0, -D, -3.3, -0.24);
    w(4.5, -D, T.u1, -0.24);
    w(-3.3, -D, 4.5, -F.d);
    w(x(F.xa) - 0.05, F.zb, x(F.xa) + 0.05, F.ga[0]);
    w(x(F.xa) - 0.05, F.ga[1], x(F.xa) + 0.05, -0.24);
    w(-3.3, F.zb - 0.06, x(F.gb[0]), F.zb + 0.06);
    w(x(F.gb[1]), F.zb - 0.06, 4.5, F.zb + 0.06);
  }
  /* rails, parapets */ body(T.st2[0], T.gal - 0.1, T.u1, T.gal + 0.1, y1 - 0.1, y1 + 0.98);
  body(T.st2[0] - 0.06, -0.7, T.st2[0] + 0.08, T.gal, y1 - 0.1, y1 + 0.98);
  body(T.u1 - 0.1, -0.1, T.u1 + 0.2, T.gal, y1 - 0.1, y1 + 2.6);
  body(T.st1[0], -0.86, T.u0, -0.7, y1 - 0.52, y1 - 0.32);
  body(T.u0, -0.2, T.u1, 0.12, y2 - 0.1, y2 + 0.9);
  body(T.u1 - 0.2, -D, T.u1 + 0.1, 0, y2 - 0.1, y2 + 0.9);
  body(T.u0, -D - 0.1, T.u1, -D + 0.2, y2 - 0.1, y2 + 0.9);
  body(T.u0 - 0.06, T.st2[2], T.u0 + 0.14, 0, y2 - 0.1, y2 + 0.9);
  body(T.u0 - 0.06, -D, T.u0 + 0.14, T.st2[2] - 1.15, y2 - 0.1, y2 + 0.9);
  body(T.st2[0] - 0.05, T.st2[2] - 1.25, T.u0, T.st2[2] - 1.1, y2 - 0.1, y2 + 0.95);
  body(T.st2[0] - 0.06, T.st2[2] - 1.2, T.st2[0] + 0.08, T.st2[2], y2 - 0.1, y2 + 0.95);
  /* rails and undersides of both flights, a piece at a time */ for (const [q, a, b, up] of [
    [T.st1, 0, y1, 1],
    [T.st2, y1, y2, 0],
  ])
    for (let i = 0; i < 8; i++) {
      const v0 = lerp(up ? q[2] : q[3], up ? q[3] : q[2], i / 8),
        v1 = lerp(up ? q[2] : q[3], up ? q[3] : q[2], (i + 1) / 8),
        ya = lerp(a, b, i / 8),
        yb = lerp(a, b, (i + 1) / 8),
        lo = Math.min(v0, v1),
        hi = Math.max(v0, v1);
      body(q[0] - 0.06, lo, q[0] + 0.07, hi, Math.max(0.01, ya - 0.1), yb + 0.85);
      /* low enough that whoever climbs does not run into the next piece */ if (ya > 0.5)
        body(q[0], lo, q[1], hi, Math.max(0.01, ya - 0.52), ya - 0.3);
    }
  for (const q of [
    [-5.8, -7.12, -5.66, -6.98],
    [-4.75, -7.15, -4.61, -7.01],
    [-5.8, -0.79, -5.66, -0.65],
    [-5.77, 0.93, -5.63, 1.07],
  ])
    body(...q, 0, y1);
  /* yard */ add(-9.6, T.yard - 0.15, T.u0, T.yard + 0.06, 2.3);
  add(-9.35, -5.25, -8.5, -4.15, 1.2, bodySolid);
  add(-8.0, -7.75, -6.3, -3.45, 1.3);
  add(-9.2, -8.7, -7.8, -7.5, 0.7);
  {
    const [x, z] = rtW(...T.tree);
    addPost(x, z, 1.18, CURB + 0.47);
  }
  /* tea stall, chair; the farewell's table and chairs lie flat until they are wanted */ add(-5.4, 1.4, -3.9, 2.08, 0.9, bodySolid);
  body(-5.65, 2.89, -5.59, 2.95, 0, 2.2);
  body(-3.71, 2.89, -3.65, 2.95, 0, 2.2);
  add(-3.66, 1.64, -3.2, 2.16, 0.8, bodySolid);
  add(-5.3, 1.0, -4.94, 1.36, 0.5, bodySolid);
  T.sol.fare = [[add(-7.55, -3.3, -6.65, -2.7, 0.8, bodySolid), 0.8 + CURB]];
  for (const [x, z] of T.chairs) T.sol.fare.push([add(x - 0.23, z - 0.24, x + 0.23, z + 0.24, 0.8, bodySolid), 0.8 + CURB]);
  for (const [i] of T.sol.fare) SOLID.h[i] = -9;
  add(4.5, 0, 5.0, 0.16, 1.9, bodySolid);
  add(0.6, 0.04, 0.92, 0.26, 0.4, bodySolid);
  add(6.9, -10.9, 8.7, -9.3, y2 + 2, bodySolid, y2);
  add(0.0, -4.8, 2.0, -3.8, y2 + 0.45, bodySolid, y2);
}
{
  const f = landmarkRoofs;
  landmarkRoofs = function () {
    f();
    const T = RTH;
    T.lm = {
      x: T.x,
      z: T.z,
      c: T.c,
      s: T.s,
      R: 15,
      box: [
        [T.u0, -T.d, T.u1, 0, 0, T.y2 + CURB],
        [T.u0 - 0.3, 0, T.u1, 1.5, T.y1 + CURB - 0.3, 7.3],
        [T.st2[0], -7.2, T.u0, 1.1, 0, 4.6],
      ],
      rnd: [],
    };
    ROOF.lm.push(T.lm);
  };
}

/* ---------- letters: the board over the bays, the old painted wall, the plate over the pavement, the notice. One sheet of canvas for all ---------- */
const RTS = {
  W: 2048,
  H: 1024,
  c: null,
  t: null,
  m: null,
  rc: {
    board: [0, 0, 2048, 208],
    wall: [0, 216, 1180, 560],
    plate: [1190, 216, 420, 420],
    glass: [1190, 640, 850, 136],
    note: [1626, 216, 410, 420],
    small: [0, 784, 1180, 232],
    tag: [1190, 784, 420, 232],
    father: [1622, 784, 182, 232],
  },
};
function rthPaint(fresh = 0) {
  const S = RTS,
    g = S.c.getContext('2d'),
    R = RNG(4711),
    box = k => {
      const [x, y, w, h] = S.rc[k];
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.translate(x, y);
      return [w, h];
    },
    T = (t, x, y, f, c, al = 'center') => {
      g.font = f;
      g.fillStyle = c;
      g.textAlign = al;
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    },
    yat = s => `400 ${s}px "Yatra One"`,
    kh = s => `700 ${s}px "Khand"`,
    ba = s => `700 ${s}px "Baloo 2"`;
  /* years of sun and rain: chalky streaks, bare patches, runs of rust below the nails */ const worn = (w, h, n, base, k) => {
      for (let i = 0; i < n; i++) {
        g.fillStyle = `rgba(${base},${(R.r(0.05, 0.3) * k).toFixed(3)})`;
        const x = R() * w,
          y = R() * h;
        if (i % 3) g.fillRect(x, y, R.r(2, 90), R.r(1, 5));
        else {
          g.beginPath();
          g.ellipse(x, y, R.r(5, 70), R.r(3, 26), R.r(-0.3, 0.3), 0, TAU);
          g.fill();
        }
      }
    },
    runs = (w, h, n) => {
      for (let i = 0; i < n; i++) {
        const x = R() * w,
          l = R.r(0.2, 0.9) * h,
          q = g.createLinearGradient(0, 0, 0, l);
        q.addColorStop(0, 'rgba(96,44,20,.55)');
        q.addColorStop(1, 'rgba(96,44,20,0)');
        g.fillStyle = q;
        g.fillRect(x, 0, R.r(2, 7), l);
      }
    };
  {
    const [w, h] = box('board');
    g.fillStyle = fresh ? '#7a1f1a' : '#8a4438';
    g.fillRect(0, 0, w, h);
    if (!fresh) worn(w, h, 120, '190,140,116', 0.7);
    g.strokeStyle = fresh ? '#f0c45a' : 'rgba(232,196,120,.55)';
    g.lineWidth = 7;
    g.strokeRect(12, 12, w - 24, h - 24);
    const a = fresh ? '#ffe9b0' : 'rgba(248,232,196,.86)',
      b = fresh ? '#ffd96a' : 'rgba(240,206,120,.72)';
    T('राठोड मोटर्स', 520, 112, yat(138), fresh ? '#5a120e' : 'rgba(70,22,16,.55)');
    T('राठोड मोटर्स', 514, 106, yat(138), b);
    T('RATHOD MOTORS', 1392, 92, kh(136), fresh ? '#5a120e' : 'rgba(70,22,16,.5)');
    T('RATHOD MOTORS', 1386, 86, kh(136), a);
    T('SOLID WORK  ·  HONEST BILL  ·  SINCE 1986', 1386, 172, kh(38), a);
    if (!fresh) {
      worn(w, h, 260, '146,84,70', 1);
      worn(w * 0.42, h, 90, '176,120,100', 1.2);
      g.globalCompositeOperation = 'source-over';
      runs(w, h, 26);
    }
    /* smoke of the fire (18wd) */ if (RATHOD.st.burnt) {
      const k = RATHOD.st.burnt > 1 ? 0.68 : 1,
        q = g.createLinearGradient(w * 0.5, 0, w, 0);
      q.addColorStop(0, 'rgba(9,7,6,0)');
      q.addColorStop(0.45, `rgba(9,7,6,${(0.62 * k).toFixed(2)})`);
      q.addColorStop(1, `rgba(9,7,6,${(0.95 * k).toFixed(2)})`);
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = w * (0.45 + 0.55 * Math.sqrt(R()));
        g.fillStyle = `rgba(6,5,4,${(R() * 0.32 * k).toFixed(2)})`;
        g.beginPath();
        g.ellipse(x, R() * h, R.r(20, 120), R.r(10, 60), R.r(-0.4, 0.4), 0, TAU);
        g.fill();
      }
    }
    g.restore();
  }
  {
    const [w, h] = box('wall');
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(238,226,196,.80)';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(134,44,32,.78)';
    g.fillRect(20, 20, w - 40, h * 0.56);
    T('राठोड मोटर्स', w / 2, 130, yat(170), 'rgba(250,232,190,.9)');
    T('RATHOD MOTORS', w / 2, 266, kh(126), 'rgba(250,232,190,.82)');
    T('ENGINE  ·  BRAKE  ·  DENT  ·  PAINT', w / 2, 398, kh(66), 'rgba(40,66,88,.8)');
    T('सर्व गाड्यांची दुरुस्ती  ·  सन १९८६', w / 2, 484, ba(56), 'rgba(40,66,88,.74)');
    g.globalCompositeOperation = 'destination-out';
    worn(w, h, 420, '0,0,0', 2.1);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = 'rgba(0,0,0,.8)';
      g.beginPath();
      const x = R() * w,
        y = R() * h;
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU,
          q = R.r(14, 62);
        k ? g.lineTo(x + Math.cos(a) * q * 1.6, y + Math.sin(a) * q) : g.moveTo(x + q, y);
      }
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    g.restore();
  }
  {
    const [w, h] = box('plate');
    g.fillStyle = '#e8d9ae';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f3f5c';
    g.fillRect(12, 12, w - 24, h - 24);
    T('गॅरेज', w / 2, 128, yat(132), '#f6e6b8');
    T('GARAGE', w / 2, 252, kh(112), '#f6e6b8');
    T('OPEN 8 TO 9', w / 2, 344, kh(48), '#e8b84a');
    worn(w, h, 70, '210,200,180', 0.7);
    runs(w, h, 8);
    g.restore();
  }
  {
    const [w, h] = box('glass');
    g.clearRect(0, 0, w, h);
    T('RATHOD MOTORS', w / 2, 52, kh(84), 'rgba(246,214,130,.92)');
    T('OFFICE  ·  कार्यालय', w / 2, 112, ba(34), 'rgba(246,236,210,.85)');
    g.globalCompositeOperation = 'destination-out';
    worn(w, h, 80, '0,0,0', 1.6);
    g.globalCompositeOperation = 'source-over';
    g.restore();
  }
  {
    const [w, h] = box('small');
    g.fillStyle = '#e9e2cf';
    g.fillRect(0, 0, 580, h);
    g.fillStyle = '#a8241c';
    g.fillRect(8, 8, 564, h - 16);
    T('गाडी समोर उभी करू नये', 290, 76, ba(48), '#fff6e0');
    T('NO PARKING IN FRONT', 290, 160, kh(66), '#fff6e0');
    g.fillStyle = '#1f4a3a';
    g.fillRect(600, 0, 580, h);
    T('चहा नंतर बोलू', 890, 78, yat(66), '#f4e4b0');
    T('TEA FIRST, THEN ENGINE', 890, 164, kh(60), '#f4e4b0');
    worn(w, h, 90, '200,190,170', 0.6);
    g.restore();
  }
  {
    const [w, h] = box('tag');
    g.fillStyle = '#d9c08a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6a4a24';
    g.lineWidth = 5;
    g.strokeRect(10, 10, w - 20, h - 20);
    T('READY', w * 0.5, 78, kh(92), '#7a1f1a');
    T('तयार  ·  paid? ask', w * 0.5, 166, ba(46), '#2a2a50');
    g.restore();
  }
  if (typeof fatherPic === 'function') {
    const [w, h] = box('father');
    g.scale(w / 440, h / 560);
    fatherPic(g, 440, 560, RNG(12));
    g.restore();
  }
  if (typeof rthNote === 'function') {
    const [w, h] = box('note');
    try {
      rthNote(g, w, h);
    } catch (e) {
      console.warn('rathod: notice', e.message);
    }
    g.restore();
  }
}
/* a piece of that sheet on a flat board: k = which, centre, size, turned; back = also from behind */
function rtsPlane(k, x, y, z, w, h, yaw = 0, inset = 2) {
  const [a, b, c, d] = RTS.rc[k],
    g = new THREE.PlaneGeometry(w, h),
    u = g.attributes.uv;
  for (let i = 0; i < 4; i++)
    u.setXY(i, (a + inset + u.getX(i) * (c - inset * 2)) / RTS.W, 1 - (b + inset + (1 - u.getY(i)) * (d - inset * 2)) / RTS.H);
  g.rotateY(yaw);
  g.translate(x, y, z);
  return g;
}

/* ---------- put up while the city is loading ---------- */
function rthPut(geo, mat, n, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(RTH.x, CURB, RTH.z);
  m.rotation.y = RTH.yaw;
  m.matrixAutoUpdate = false;
  m.updateMatrix();
  m.castShadow = o.cast !== false;
  m.receiveShadow = true;
  m.userData.lm = 'rathod ' + n;
  if (o.order) m.renderOrder = o.order;
  scene.add(m);
  return (RTH.m[n] = m);
}
function buildRathod() {
  const T = RTH;
  let g = new GB(9000);
  rthWalls(g);
  rthPut(g.geo(), MAT.kit, 'walls');
  g = new GB(70000);
  rthFine(g);
  rthPut(g.geo(), MAT.kit, 'fine');
  g = new GB(800);
  for (const [x, y, z] of T.bulb) {
    g.mat(K.plain, 0xffd79a, 0.3, 0, 1);
    g.ball(x, y - 0.02, z, 0.042, 0.05, 9, 6);
  }
  rthPut(g.geo(), MAT.kit, 'bulbs', { cast: false });
  g = new GB(9000);
  rthTapri(g);
  rthPut(g.geo(), MAT.kit, 'tapri');
  g = new GB(9000);
  rthFarewell(g);
  rthPut(g.geo(), MAT.kit, 'fare').visible = false;
  T.bays.forEach(([a, b], i) => {
    const q = new GB(12000);
    rthCurtain(q, a + 0.02, b - 0.02, 0);
    const m = rthPut(q.geo(), MAT.kit, 'shut' + i);
    m.position.set(...rtW(0, -0.165).reduce((p, v, k) => (k ? [p[0], CURB + 0.012, v] : [v]), []));
    m.updateMatrix();
    m.userData.y = m.geometry.attributes.position.array.slice();
    m.frustumCulled = false;
  });
  /* behind the openings it is dark until the room is there */ g = new GB(60);
  g.mat(K.plain, 0x100d0a, 0.95);
  for (const [a, b, c, d, v] of [
    [...T.bays[0], 0, T.bh, -0.5],
    [...T.bays[1], 0, T.bh, -0.5],
    [T.off[0], T.off[1], 0.3, 3.1, -0.2],
  ])
    g.quad([a - 0.4, c, v], [b + 0.4, c, v], [b + 0.4, d + 0.3, v], [a - 0.4, d + 0.3, v]);
  g.mat(K.concrete, 0x2a2722, 0.8);
  g.quad([T.u0 + 0.3, 0.006, -0.46], [T.u1 - 0.3, 0.006, -0.46], [T.u1 - 0.3, 0.006, -2], [T.u0 + 0.3, 0.006, -2]);
  rthPut(g.geo(), MAT.kit, 'plug', { cast: false });
  g = new GB(60);
  for (const k of ['wh', 'dm', 'wm']) {
    const q = T.fl[k];
    if (k === 'dm') g.mat(K.plain, 0x4a6a5e, 0.6);
    else g.mat(K.cotton, k === 'wm' ? 0xe9dcb8 : 0x8fa6ae, 0.9, 0, k === 'wm' ? 0.22 : 0.06);
    g.quad([q[0], T.y1 + q[2], -0.2], [q[1], T.y1 + q[2], -0.2], [q[1], T.y1 + q[3], -0.2], [q[0], T.y1 + q[3], -0.2]);
  }
  rthPut(g.geo(), MAT.kit, 'plugup', { cast: false });
  /* letters */ RTS.c = cv(RTS.W, RTS.H);
  rthPaint(RATHOD.st.grow);
  const t = (RTS.t = new THREE.CanvasTexture(RTS.c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (typeof signFonts !== 'undefined' && signFonts.p)
    signFonts.p
      .then(() => {
        rthPaint(RATHOD.st.grow);
        t.needsUpdate = true;
      })
      .catch(() => {});
  RTS.m = patch(std({ map: t, roughness: 0.62 }), 'gsign', { emis: 'totalEmissiveRadiance+=diffuseColor.rgb*.22*uGlow;' });
  RTS.mt = patch(
    std({
      map: t,
      roughness: 0.7,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    'gsign',
    { emis: 'totalEmissiveRadiance+=diffuseColor.rgb*.10*uGlow;' },
  );
  g = new GB(400);
  g.mat(K.timber, 0x4a3226, 0.7);
  g.box(-1.38, 3.56, T.gal + 0.02, 7.13, 4.48, T.gal + 0.075, '');
  g.mat(K.metal, 0x4a4540, 0.5, 0.5);
  g.box(T.u0 - 0.03, 3.96, 0.1, T.u0 + 0.01, 4.0, 1.02);
  g.box(T.u0 - 0.03, 3.22, 0.22, T.u0 + 0.01, 3.94, 0.98, '');
  rthPut(g.geo(), MAT.kit, 'frame');
  rthPut(rtsPlane('board', 2.875, 4.02, T.gal + 0.079, 8.42, 0.84), RTS.m, 'board', { cast: false });
  for (const s of [-1, 1])
    rthPut(rtsPlane('plate', T.u0 - 0.01 + s * 0.024, 3.58, 0.6, 0.72, 0.68, (s * PI) / 2), RTS.m, 'plate' + s, { cast: false });
  rthPut(rtsPlane('wall', T.u0 - 0.012, 5.98, -4.0, 5.3, 2.5, -PI / 2), RTS.mt, 'paint', { cast: false, order: 3 });
  rthPut(rtsPlane('glass', 7.41, 1.92, -0.07, 2.1, 0.34), RTS.mt, 'glass', { cast: false, order: 29 });
  {
    const q = rtsPlane('small', 0.75, 2.42, 0.012, 0.42, 0.165),
      u = q.attributes.uv;
    for (let i = 0; i < 4; i++) {
      const v = u.getX(i) * RTS.W;
      u.setX(i, v < 300 ? 3 / RTS.W : 576 / RTS.W);
    }
    rthPut(q, RTS.m, 'nopark', { cast: false });
  }
  {
    /* the sign of the stall hangs from its bar; his father's picture in the frame on the little table */ const q = rtsPlane(
        'small',
        -4.65,
        1.98,
        3.06,
        0.62,
        0.165,
      ),
      u = q.attributes.uv;
    for (let i = 0; i < 4; i++) {
      const v = u.getX(i) * RTS.W;
      u.setX(i, v < 300 ? 604 / RTS.W : 1176 / RTS.W);
    }
    rthPut(q, RTS.m, 'chaha', { cast: false });
    const f = rtsPlane('father', 0, 0, 0, 0.33, 0.42);
    f.rotateX(-0.16);
    f.translate(-7.1, 0.985, -3.0 - 0.057);
    rthPut(f, RTS.m, 'farepic', { cast: false }).visible = false;
  }
  rthSolids();
  /* light of the lamps on the ground, baked with the street's */ for (const [u, v, i, r, w] of [
    [2.9, 2.2, 1.15, 9, 0],
    [-4.4, 0.6, 0.5, 5, 0],
    [2.8, -4, 0.55, 6, 1],
  ]) {
    const q = rtW(u, v);
    EXTRA_LIGHTS.push([q[0], q[1], i, r, w]);
  }
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    buildRathod();
  };
}
