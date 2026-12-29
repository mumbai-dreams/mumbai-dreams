/* ============================================================
   14g  HANDLING: tyres that grip, slide, spin and lock; a body riding on springs; an engine with gears;
        and whatever lies under each wheel: kerbs, bumps, potholes, puddles, a flooded street.
        Takes over driveVeh, bodyMotion, settle, dynAI, hitSolids, hitBridge and crash from 14_sim.js.
        Boats and aircraft (S.craft) and types without wheels keep whatever was there before
   ============================================================ */
const GRAV = 9.81,
  SUBSTEP = 1 / 120; /* the tyres are worked out 120 times a second or more, whatever the frame rate */
/* m kilos, ld extra when fully loaded · fw weight on the front axle · hc height of the centre of mass · gv road speed at the red line in each gear, m/s · top m/s · a pull at launch, m/s²
   fd share of the drive in front · tq where the torque peaks, 0..1 of the red line · mu grip sideways, mx along, both dry · pf pr slip angle at the peak, front and rear
   br braking m/s², bf its front share, bl lag of the pedal, abs 0..1 · lock steering at walking pace, sr how fast the wheel is turned · hz zh ride frequency and damping
   rg fr zr roll at 1 g, frequency, damping · pg fp zp the same for pitch · rf share of the roll stiffness in front · iz yaw inertia · sh gear change, s · esc how much the car helps you out of a slide */
const HX = {
  taxi: {
    m: 950,
    ld: 0.28,
    fw: 0.53,
    hc: 0.54,
    gv: [9.4, 16.2, 23.6, 31.5],
    top: 24,
    a: 6.6,
    fd: 0,
    tq: 0.55,
    mu: 1.0,
    mx: 1.24,
    pf: 0.17,
    pr: 0.15,
    br: 9.4,
    bf: 0.74,
    bl: 0.07,
    abs: 0.35,
    lock: 0.6,
    sr: 3.1,
    hz: 1.45,
    zh: 0.27,
    rg: 0.14,
    fr: 1.45,
    zr: 0.26,
    pg: 0.046,
    fp: 1.4,
    zp: 0.28,
    rf: 0.6,
    iz: 0.98,
    sh: 0.3,
    esc: 1.4,
  },
  auto: {
    m: 400,
    ld: 0.5,
    fw: 0.38,
    hc: 0.6,
    gv: [5.8, 9.8, 14, 19],
    top: 15.4,
    a: 6.8,
    fd: 0,
    tq: 0.52,
    mu: 0.94,
    mx: 1.18,
    pf: 0.165,
    pr: 0.15,
    br: 7.8,
    bf: 0.42,
    bl: 0.06,
    abs: 0.3,
    lock: 0.82,
    sr: 4.4,
    hz: 1.75,
    zh: 0.24,
    rg: 0.13,
    fr: 1.55,
    zr: 0.24,
    pg: 0.05,
    fp: 1.6,
    zp: 0.26,
    rf: 0,
    iz: 1.05,
    sh: 0.26,
    esc: 0.8,
  },
  bus: {
    m: 9800,
    ld: 0.35,
    fw: 0.42,
    hc: 1.45,
    gv: [4.8, 8.4, 13, 20],
    top: 16,
    a: 3.5,
    fd: 0,
    tq: 0.45,
    mu: 0.7,
    mx: 0.92,
    pf: 0.13,
    pr: 0.11,
    br: 6.4,
    bf: 0.56,
    bl: 0.26,
    abs: 0.7,
    lock: 0.62,
    sr: 2.3,
    hz: 1.05,
    zh: 0.24,
    rg: 0.125,
    fr: 0.72,
    zr: 0.22,
    pg: 0.026,
    fp: 0.85,
    zp: 0.26,
    rf: 0.52,
    iz: 1.2,
    sh: 0.55,
    esc: 1.2,
  },
  hatch: {
    m: 900,
    ld: 0.3,
    fw: 0.6,
    hc: 0.53,
    gv: [12, 20.5, 29, 37, 46],
    top: 32,
    a: 8.3,
    fd: 0.7,
    tq: 0.6,
    mu: 1.06,
    mx: 1.36,
    pf: 0.145,
    pr: 0.122,
    br: 10.6,
    bf: 0.76,
    bl: 0.05,
    abs: 1,
    lock: 0.6,
    sr: 3.9,
    hz: 1.8,
    zh: 0.4,
    rg: 0.074,
    fr: 1.95,
    zr: 0.38,
    pg: 0.034,
    fp: 1.9,
    zp: 0.38,
    rf: 0.57,
    iz: 0.95,
    sh: 0.18,
    esc: 2.6,
  },
  sedan: {
    m: 1120,
    ld: 0.3,
    fw: 0.57,
    hc: 0.52,
    gv: [12.5, 21.5, 30.5, 39.5, 49],
    top: 34.5,
    a: 8.7,
    fd: 0.65,
    tq: 0.6,
    mu: 1.07,
    mx: 1.36,
    pf: 0.142,
    pr: 0.12,
    br: 10.6,
    bf: 0.74,
    bl: 0.05,
    abs: 1,
    lock: 0.57,
    sr: 3.6,
    hz: 1.55,
    zh: 0.38,
    rg: 0.07,
    fr: 1.75,
    zr: 0.36,
    pg: 0.034,
    fp: 1.6,
    zp: 0.36,
    rf: 0.57,
    iz: 0.98,
    sh: 0.18,
    esc: 2.6,
  },
  suv: {
    m: 1500,
    ld: 0.3,
    fw: 0.55,
    hc: 0.7,
    gv: [11.6, 20, 28.5, 37, 46],
    top: 33,
    a: 8.0,
    fd: 0.5,
    tq: 0.55,
    mu: 1.02,
    mx: 1.3,
    pf: 0.15,
    pr: 0.128,
    br: 10.2,
    bf: 0.74,
    bl: 0.05,
    abs: 1,
    lock: 0.56,
    sr: 3.3,
    hz: 1.5,
    zh: 0.33,
    rg: 0.102,
    fr: 1.5,
    zr: 0.3,
    pg: 0.044,
    fp: 1.45,
    zp: 0.32,
    rf: 0.58,
    iz: 1.0,
    sh: 0.2,
    esc: 2.5,
  },
  police: {
    m: 1650,
    ld: 0.2,
    fw: 0.53,
    hc: 0.74,
    gv: [12.2, 21, 30, 39, 48],
    top: 36,
    a: 9.8,
    fd: 0.3,
    tq: 0.55,
    mu: 1.07,
    mx: 1.34,
    pf: 0.15,
    pr: 0.128,
    br: 10.6,
    bf: 0.73,
    bl: 0.05,
    abs: 0.9,
    lock: 0.58,
    sr: 3.7,
    hz: 1.6,
    zh: 0.34,
    rg: 0.092,
    fr: 1.6,
    zr: 0.32,
    pg: 0.042,
    fp: 1.5,
    zp: 0.33,
    rf: 0.58,
    iz: 0.98,
    sh: 0.18,
    esc: 2.3,
  },
  tempo: {
    m: 1350,
    ld: 0.6,
    fw: 0.47,
    hc: 0.74,
    gv: [7, 11.8, 17.4, 25],
    top: 20,
    a: 5.0,
    fd: 0,
    tq: 0.48,
    mu: 0.88,
    mx: 1.06,
    pf: 0.155,
    pr: 0.135,
    br: 8.0,
    bf: 0.68,
    bl: 0.09,
    abs: 0.3,
    lock: 0.6,
    sr: 2.7,
    hz: 1.55,
    zh: 0.25,
    rg: 0.102,
    fr: 1.35,
    zr: 0.24,
    pg: 0.036,
    fp: 1.4,
    zp: 0.26,
    rf: 0.55,
    iz: 1.05,
    sh: 0.38,
    esc: 1.0,
  },
  bike: {
    m: 210,
    ld: 0.3,
    fw: 0.47,
    hc: 0.62,
    gv: [12, 18.5, 25, 31.5, 38],
    top: 30.5,
    a: 9.2,
    fd: 0,
    tq: 0.62,
    mu: 1.02,
    mx: 1.2,
    pf: 0.14,
    pr: 0.13,
    br: 9.6,
    bf: 0.66,
    bl: 0.05,
    abs: 0.4,
    lock: 0.6,
    sr: 4.6,
    hz: 1.9,
    zh: 0.32,
    rg: 0,
    fr: 1.2,
    zr: 0.9,
    pg: 0.05,
    fp: 1.8,
    zp: 0.34,
    rf: 0,
    iz: 1,
    sh: 0.13,
    esc: 1,
    lean: 0.82,
  },
  scooter: {
    m: 185,
    ld: 0.4,
    fw: 0.42,
    hc: 0.56,
    gv: [12, 18.5, 27],
    top: 22,
    a: 6.8,
    fd: 0,
    tq: 0.5,
    mu: 0.98,
    mx: 1.1,
    pf: 0.14,
    pr: 0.13,
    br: 8.4,
    bf: 0.6,
    bl: 0.05,
    abs: 0.3,
    lock: 0.66,
    sr: 5,
    hz: 2.0,
    zh: 0.3,
    rg: 0,
    fr: 1.3,
    zr: 0.9,
    pg: 0.048,
    fp: 1.9,
    zp: 0.32,
    rf: 0,
    iz: 1,
    sh: 0.05,
    esc: 1,
    lean: 0.68,
  },
  truck: {
    m: 9000,
    ld: 0.9,
    fw: 0.4,
    hc: 1.45,
    gv: [4.6, 7.8, 12, 17.4, 24],
    top: 18.5,
    a: 3.3,
    fd: 0,
    tq: 0.42,
    mu: 0.7,
    mx: 0.92,
    pf: 0.13,
    pr: 0.112,
    br: 6.0,
    bf: 0.56,
    bl: 0.28,
    abs: 0.5,
    lock: 0.62,
    sr: 2.2,
    hz: 1.35,
    zh: 0.22,
    rg: 0.1,
    fr: 0.85,
    zr: 0.2,
    pg: 0.022,
    fp: 1.0,
    zp: 0.24,
    rf: 0.5,
    iz: 1.2,
    sh: 0.55,
    esc: 1.2,
  },
  trike: {
    m: 430,
    ld: 1.0,
    fw: 0.36,
    hc: 0.62,
    gv: [5, 8.6, 12.4, 17],
    top: 13,
    a: 5.0,
    fd: 0,
    tq: 0.5,
    mu: 0.9,
    mx: 1.05,
    pf: 0.165,
    pr: 0.15,
    br: 7.0,
    bf: 0.4,
    bl: 0.07,
    abs: 0.2,
    lock: 0.78,
    sr: 3.8,
    hz: 1.8,
    zh: 0.24,
    rg: 0.12,
    fr: 1.5,
    zr: 0.24,
    pg: 0.045,
    fp: 1.6,
    zp: 0.26,
    rf: 0,
    iz: 1.05,
    sh: 0.28,
    esc: 0.8,
  },
  ambulance: {
    m: 2100,
    ld: 0.2,
    fw: 0.5,
    hc: 0.82,
    gv: [10.4, 18, 26, 34, 43],
    top: 31,
    a: 7.4,
    fd: 0,
    tq: 0.5,
    mu: 0.98,
    mx: 1.2,
    pf: 0.15,
    pr: 0.128,
    br: 9.6,
    bf: 0.72,
    bl: 0.06,
    abs: 1,
    lock: 0.58,
    sr: 3.1,
    hz: 1.5,
    zh: 0.32,
    rg: 0.1,
    fr: 1.4,
    zr: 0.3,
    pg: 0.04,
    fp: 1.4,
    zp: 0.32,
    rf: 0.57,
    iz: 1.05,
    sh: 0.22,
    esc: 2.4,
  },
};
/* a type nobody has tuned yet starts from the nearest relative, then takes the old table's speed and pull */
const hxOf = v => {
  if (v.X) return v.X;
  let X = HX[v.type];
  if (!X) {
    const S = v.S,
      H = v.H || {},
      k = S.two ? 'bike' : S.three ? 'auto' : S.hl > 3.2 ? 'truck' : 'sedan';
    X = HX[v.type] = Object.assign(
      {},
      HX[k],
      H.mass ? { m: HX.taxi.m * H.mass } : {},
      H.a ? { a: H.a * 1.15 } : {},
      H.st ? { lock: H.st } : {},
      H.vmax ? { top: H.vmax * 0.84, gv: HX[k].gv.map(g => (g * H.vmax * 0.84) / HX[k].top) } : {},
    );
  }
  return (v.X = hxReady(X, v.S));
};
/* what follows from the figures: axle distances, air drag that stops the pull exactly at the top speed */
function hxReady(X, S) {
  if (X.L) return X;
  const L = (X.L = S.wb[0] - S.wb[1]);
  X.la = L * (1 - X.fw);
  X.lb = L * X.fw;
  X.I = X.m * X.la * X.lb * X.iz;
  X.tr = S.tr || 0.3;
  X.N = X.gv.length;
  X.rv = Math.max(3.4, X.top * 0.27);
  const T = r => Math.max(0, 1 - 1.1 * (r - X.tq) ** 2);
  X.T = T;
  const g = X.gv[X.N - 1];
  X.cd = Math.max(1e-4, (((X.a * X.gv[0]) / g) * T(X.top / g) - 0.16) / (X.top * X.top));
  X.wh = TAU * X.hz;
  X.wr = TAU * X.fr;
  X.wp = TAU * X.fp;
  X.droop = S.two ? 0.05 : S.hl > 3 ? 0.1 : 0.075;
  X.W = S.three
    ? [
        [0, S.wb[0]],
        [S.tr, S.wb[1]],
        [-S.tr, S.wb[1]],
      ]
    : S.two
      ? [
          [0, S.wb[0]],
          [0, S.wb[1]],
        ]
      : [
          [S.tr, S.wb[0]],
          [-S.tr, S.wb[0]],
          [S.tr, S.wb[1]],
          [-S.tr, S.wb[1]],
        ];
  X.nw = X.W.length;
  X.nf = S.three || S.two ? 1 : 2;
  /* tipping: how hard you can corner before the inner wheel hangs in the air */ X.tip = S.two
    ? 99
    : S.three
      ? (X.tr * (1 - X.fw)) / X.hc
      : X.tr / X.hc;
  return X;
}
/* how side force builds with slip: steep, a rounded peak at 1, then most of it stays, so a slide can be held and caught */
const hxTyre = s => Math.sin(1.35 * Math.atan(2.32 * s));

/* ---------- what is under a wheel ---------- */
/* Potholes: {x, z, r, d} in metres. The street decides where they are, the same every time; whoever models them reads the list from potholes() and may add more with addPothole() */
const POTHOLES = [],
  phGrid = new Grid(16);
let phLaid = false;
function addPothole(x, z, r = 0.45, d = 0.07, o) {
  const p = Object.assign({ x, z, r, d }, o),
    i = POTHOLES.push(p) - 1;
  phGrid.addBox(x - r, z - r, x + r, z + r, i);
  return p;
}
function potholes() {
  if (phLaid) return POTHOLES;
  phLaid = true;
  const o = {};
  for (const e of MAP.edges) {
    if (e.cls > 4 || e.len < 24) continue;
    const R = RNG(e.i * 7717 + 91),
      n = (e.len / 100) * [0.35, 0.7, 1.3, 1.7, 1.2][e.cls];
    for (let k = Math.floor(n + R()); k > 0; k--) {
      const s = R.r(9, e.len - 9);
      if (!(s > 0)) continue;
      edgeAt(e, s, o);
      /* worn by wheels, or eaten in from the gutter */ const off = R.b(0.3)
          ? (R.b(0.5) ? 1 : -1) * (e.hw - R.r(0.5, 1.1))
          : R.r(-0.72, 0.72) * e.hw,
        r = R.r(0.28, 0.62) * (e.cls > 1 ? 1.1 : 0.9);
      const x = o.x + o.dz * off,
        z = o.z - o.dx * off;
      if (blockAt(x, z) >= 0 || !LAND(x, z)) continue;
      addPothole(x, z, r, R.r(0.035, 0.085) * (0.7 + r * 0.6), { e: e.i, yaw: R() * TAU, seed: Math.floor(R() * 1e6) });
      if (R.b(0.34)) {
        const a = R() * TAU,
          q = r * R.r(1.3, 2.2);
        addPothole(x + Math.sin(a) * q, z + Math.cos(a) * q, r * R.r(0.45, 0.8), R.r(0.025, 0.055), {
          e: e.i,
          yaw: R() * TAU,
          seed: Math.floor(R() * 1e6),
        });
      }
    }
  }
  return POTHOLES;
}
function dipAt(x, z) {
  const l = phGrid.at(x, z);
  if (!l) return 0;
  let b = 0;
  for (const i of l) {
    const p = POTHOLES[i],
      dx = x - p.x,
      dz = z - p.z,
      q = dx * dx + dz * dz;
    if (q < p.r * p.r) b = Math.max(b, p.d * (1 - smooth(0.62, 1, Math.sqrt(q) / p.r)));
  }
  return b;
}
/* patched, sunken, never quite flat */
const BUMP = [0.0065, 0.005, 0.02, 0.022, 0.0022],
  bumpAt = (x, z) =>
    0.5 * Math.sin(x * 1.31 + z * 0.47) * Math.sin(z * 1.73 - x * 0.39) +
    0.3 * Math.sin(x * 3.9 - z * 2.1) * Math.sin(z * 4.3 + x * 1.2) +
    0.2 * Math.sin(x * 0.31 + z * 0.23) * Math.sin(z * 0.37 - x * 0.19) * 2;
/* the same puddles the road shader draws: standing water in the hollows, 0..1 */
let _nz = null;
const puddleNoise = (u, v, c) => {
  const S = 512;
  u = (u - Math.floor(u)) * S;
  v = (v - Math.floor(v)) * S;
  const i = u | 0,
    j = v | 0,
    a = u - i,
    b = v - j,
    i1 = (i + 1) & 511,
    j1 = (j + 1) & 511;
  return (
    ((_nz[(j * S + i) * 4 + c] * (1 - a) + _nz[(j * S + i1) * 4 + c] * a) * (1 - b) +
      (_nz[(j1 * S + i) * 4 + c] * (1 - a) + _nz[(j1 * S + i1) * 4 + c] * a) * b) /
    255
  );
};
function puddleAt(x, z) {
  const wet = GU.uWet.value;
  if (wet < 0.25) return 0;
  if (!_nz) {
    const t = GU.uNoise.value;
    _nz = t && t.image && t.image.data && t.image.data.length >= 512 * 512 * 4 ? t.image.data : 0;
  }
  if (!_nz) return 0;
  return smooth(0.523, 0.59, puddleNoise(x / 83, z / 83, 0) * 0.6 + puddleNoise(x / 23, z / 23, 1) * 0.4) * wet;
}
/* ---------- waterlogging: after long heavy rain the low streets of the old town stand under water ---------- */
/* zones [x, z, radius, how low]; FLOOD.h is the water level in metres at the lowest point, it rises in heavy rain and drains away slowly */
const FLOOD = {
  h: 0,
  max: 0.34,
  rise: 1 / 150,
  fall: 1 / 330,
  Z: [
    [95, -2360, 165, 1],
    [560, -1560, 135, 0.82],
    [1395, -1940, 150, 0.92],
    [-560, -1790, 120, 0.72],
    [40, -800, 120, 0.74],
    [250, 150, 95, 0.62],
    [400, 1730, 125, 0.78],
    [1130, -1010, 110, 0.6],
  ],
  g: new Grid(64),
  mesh: null,
  u: { value: 0 },
};
FLOOD.Z.forEach(([x, z, r], i) => FLOOD.g.addBox(x - r, z - r, x + r, z + r, i));
const lowAt = (x, z) => {
  const l = FLOOD.g.at(x, z);
  if (!l) return 0;
  let b = 0;
  for (const i of l) {
    const q = FLOOD.Z[i],
      d = Math.hypot(x - q[0], z - q[1]) / q[2];
    if (d < 1)
      b = Math.max(b, q[3] * (1 - smooth(0.18, 1, d + 0.1 * Math.sin(x * 0.061 + z * 0.043 + i) + 0.07 * Math.sin(z * 0.097 - x * 0.071))));
  }
  return b;
};
/* depth of standing water over the road at a point, metres */
const floodAt = (x, z) => (FLOOD.h < 0.012 ? 0 : Math.max(0, FLOOD.h * lowAt(x, z) - 0.012));

/* ---------- the moving state of one vehicle ---------- */
const newAxle = u => ({ u, sl: 0, fx: 0, fs: 0, sv: 0 });
function dynOf(v) {
  if (v.D) return v.D;
  const X = hxOf(v),
    y = v.y0 || 0,
    u = (v.vx || 0) * Math.sin(v.yaw) + (v.vz || 0) * Math.cos(v.yaw),
    s = v.spin || 0;
  let gi = 0;
  while (gi < X.N - 1 && u > X.gv[gi] * 0.82) gi++;
  return (v.D = {
    f: newAxle(u),
    r: newAxle(u),
    g: gi,
    rpm: 0.13,
    sh: 0,
    gt: 1,
    rq: 0,
    st: 0,
    bk: 0,
    Y: y,
    Yv: 0,
    lam: 1,
    wy: [y, y, y, y],
    hy: [y, y, y, y],
    gy: [y, y, y, y],
    k: [0, 0, 0, 0],
    sp: [s, s, s, s],
    pu: [0, 0, 0, 0],
    sk: [0, 0, 0, 0],
    ld: [1, 1, 1, 1],
    fl: 0,
    own: 0,
    gm: y,
    hbT: 9,
    ax: 0,
    ay: 0,
    jolt: 0,
    wheel: 0,
    stall: 0,
    wat: 0,
    thr: 0,
    brk: 0,
    hb: 0,
    slip: 0,
    tc: 1,
    lean: v.roll || 0,
    p: v.pitch || 0,
    pr: 0,
    r_: v.roll || 0,
    rr: 0,
  });
}
/* height and kind of ground for one wheel: 0 road, 1 paving, 2 grass, 3 sand, 4 bridge deck */
function wheelGround(D, i, x, z, y) {
  let h = groundAt(x, z, y),
    k = 0;
  if (h > 0.165 && h < 0.175) {
    const b = blockAt(x, z);
    k = b >= 0 && b < medOff && PARKLAY[MAP.btype[b]] ? 2 : 1;
  } else if (h === 0.06) k = 3;
  else if (h > 0.4) k = 4;
  else if (h > 0.3) k = 1;
  D.k[i] = k;
  D.pu[i] = k === 0 ? puddleAt(x, z) : 0;
  if (h > -1) h += bumpAt(x, z) * BUMP[k] - (k === 0 ? dipAt(x, z) : 0);
  D.gy[i] = h;
  return h;
}
/* one axle: takes what the engine and the brakes ask for and gives back what the tyres can do.
   c speed along the wheel, s across it, req drive force, br brake force, cx cl the most the tyres hold along and across, mw what it takes to spin the wheel up, me mass felt at the axle */
function axleStep(A, Fz, cx, cl, c, s, req, br, pk, mw, me, h) {
  if (Fz < 5) {
    A.fx = A.fs = 0;
    const d = req - Math.sign(A.u) * br;
    let u = A.u + (d / mw) * h;
    if (br > Math.abs(req) && u * A.u < 0) u = 0;
    A.u = u;
    A.sl = 1;
    A.sv = 0;
    return;
  }
  const want = req - (Math.abs(c) > 0.02 || Math.abs(req) > br ? Math.sign(c || req) * br : 0);
  if (!A.sl) {
    if (Math.abs(want) <= cx) {
      A.u = c;
      A.fx = want;
      const ux = Math.min(0.94, Math.abs(want) / cx),
        al = Math.atan2(Math.abs(s), Math.abs(c) + 0.3) / pk;
      let fs = cl * hxTyre(al) * Math.sqrt(1 - ux * ux);
      const mxs = ((Math.abs(s) * me) / h) * 0.55;
      if (fs > mxs) fs = mxs;
      A.fs = -Math.sign(s) * fs;
      A.sv = al > 1 ? Math.abs(s) * sat((al - 1) * 1.6) : 0;
      return;
    }
    A.sl = 1;
  }
  /* sliding along: friction points against the slip, whichever way that is */ const vx = A.u - c,
    l = Math.hypot(vx, s) + 0.06,
    kf = 0.88;
  let fx = (kf * cx * vx) / l,
    fs = (-kf * cl * s) / l;
  const mxs = ((Math.abs(s) * me) / h) * 0.55;
  if (Math.abs(fs) > mxs) fs = Math.sign(fs) * mxs;
  const net = req - fx;
  let u;
  if (br >= Math.abs(net) && Math.abs(A.u) < ((br - Math.abs(net)) / mw) * h + 0.02) u = 0;
  else u = A.u + ((net - Math.sign(A.u || net) * br) / mw) * h;
  if (br > 0 && u * A.u < 0) u = 0;
  A.fx = fx;
  A.fs = fs;
  A.sv = l;
  if ((u - c) * (A.u - c) <= 0 || Math.abs(u - c) < 0.35) {
    if (Math.abs(want) <= cx * 0.98) {
      A.sl = 0;
      u = c;
    }
  }
  A.u = u;
}
/* ---------- driving: same call as before, new insides ---------- */
driveVeh = (old =>
  function (v, thr, brk, steerIn, hb, dt) {
    if (v.S.craft) return old(v, thr, brk, steerIn, hb, dt);
    const D = dynOf(v),
      me = v === PL.on,
      n = Math.max(1, Math.ceil(dt / SUBSTEP - 1e-6)),
      h = dt / n;
    D.own = 1;
    D.thr = thr;
    D.brk = brk;
    D.hb = hb ? 1 : 0;
    D.jolt = Math.max(0, D.jolt - dt * 4);
    if (me && GAME.lock > 0) {
      /* held still while a scene plays */ hb = Math.abs(v.v) < 1;
      brk = hb ? 0 : 1;
      thr = 0;
      steerIn = 0;
    }
    for (let i = 0; i < n; i++) (v.S.two ? bikeStep : carStep)(v, D, thr, brk, steerIn, hb, h, me, i === 0 || me);
    dressPose(v, D, dt);
  })(driveVeh);

/* pedals, clutch and gearbox: fills _pt = { fd drive force at the tread, bf br brake forces } */
const _hpt = { fd: 0, b: 0 };
function powertrain(v, D, X, f, thr, brk, h, me, M) {
  const tV = me ? tune.top_speed : 1,
    tA = me ? tune.engine_power : 1,
    dmg = lerp(0.55, 1, sat(v.hp / 60)),
    ud = (X.fd * D.f.u + (1 - X.fd) * D.r.u) / tV;
  D.gt += h;
  let drive = 0,
    brake = 0;
  if (D.g < 0) {
    brake = thr;
    drive = -brk;
    if ((thr > 0 && f > -1.0) || f > 1.5) {
      D.g = 0;
      D.rq = 0;
      D.gt = 0;
    }
  } else {
    drive = thr;
    brake = brk;
    if (brk > 0.1 && f < 0.7 && thr < 0.05 && f > -4) {
      D.rq += h;
      if (D.rq > 0.14) {
        D.g = -1;
        D.gt = 0;
        D.rq = 0;
      }
    } else D.rq = 0;
  }
  if (D.stall > 0 || v.hp <= 0) drive = 0;
  let F = 0,
    r;
  if (D.g < 0) {
    r = Math.abs(ud) / X.rv;
    F = drive * X.a * 0.74 * X.T(Math.max(0.3, r)) * sat((1.04 - r) * 9);
    D.rpm = damp(D.rpm, Math.max(0.13, Math.min(1, r * 0.8), -drive * 0.42), 12, h);
  } else {
    r = Math.max(0, ud) / X.gv[D.g];
    if (D.sh > 0) {
      D.sh -= h;
      D.rpm = damp(D.rpm, r, 9, h);
    } else {
      /* longer in gear with the foot down, early changes when cruising */ const up = lerp(0.6, 0.95, thr),
        dn = lerp(0.4, 0.74, thr);
      if (r > up && D.g < X.N - 1 && D.gt > 0.3 && !(D.r.sl && D.g > 1 && X.fd < 0.5)) {
        D.g++;
        D.sh = X.sh;
        D.gt = 0;
      } else if (D.g > 0 && ud / X.gv[D.g - 1] < dn && D.gt > 0.3) {
        D.g--;
        D.sh = X.sh * 0.7;
        D.gt = 0;
      }
      /* pulling away on a slipping clutch */ const bite = thr > 0 ? Math.max(r, 0.22 + 0.3 * thr) : r;
      D.rpm = damp(D.rpm, Math.max(0.13, Math.min(1.03, bite)), 16, h);
      const k = X.gv[0] / X.gv[D.g];
      F = drive * X.a * k * X.T(Math.max(bite, 0.3)) * sat((1.05 - r) * 14) - (1 - thr) * 0.7 * k * sat(r) * sat(f * 0.8);
    }
  }
  /* the body noses down for a moment as the clutch goes in */ _hpt.fd = F * X.m * tA * dmg;
  D.bk = damp(D.bk, brake, 1 / X.bl, h);
  _hpt.b = X.m * X.br * D.bk;
}
/* surface figures for an axle: grip and water, from its wheels */
const _hsf = { g: 1, p: 0, k: 0 };
function hxSurf(D, a, b, sp) {
  const wet = 1 - 0.16 * GU.uWet.value - 0.1 * GU.uRain.value,
    one = i => {
      const k = D.k[i];
      return (
        (k === 2 ? 0.66 * (1 - 0.22 * GU.uWet.value) : k === 3 ? 0.58 : k === 1 ? 0.97 * wet : wet) *
        (1 - 0.42 * D.pu[i] * sat((sp - 9) / 13))
      );
    };
  _hsf.g = b < 0 ? one(a) : (one(a) + one(b)) / 2;
  _hsf.p = b < 0 ? D.pu[a] : (D.pu[a] + D.pu[b]) / 2;
  _hsf.k = D.k[a];
  return _hsf;
}

/* ---------- cars, buses and three-wheelers ---------- */
function carStep(v, D, thr, brk, sIn, hb, h, me, look) {
  const X = hxOf(v),
    S = v.S,
    W = X.W,
    nw = X.nw,
    nf = X.nf,
    M = X.m * (1 + X.ld * (v.load ?? 0.25)),
    I = (X.I * M) / X.m,
    sy = Math.sin(v.yaw),
    cy = Math.cos(v.yaw);
  let f = v.vx * sy + v.vz * cy,
    l = v.vx * cy - v.vz * sy,
    w = v.w || 0;
  const sp = Math.hypot(f, l),
    dir = f < 0 ? -1 : 1,
    tG = (me ? tune.tyre_grip : 1.08) * (v.flat ? 0.7 : 1);
  if (look) {
    const yy = D.gm + 0.6;
    let s = 0;
    for (let i = 0; i < nw; i++) {
      const q = W[i];
      s += wheelGround(D, i, v.x + q[0] * cy + q[1] * sy, v.z - q[0] * sy + q[1] * cy, yy);
    }
    D.gm = s / nw;
    D.fl = D.k[0] < 2 ? floodAt(v.x, v.z) : 0;
  }
  /* the tyre climbs a kerb over a hand's breadth, not at once */ let climbF = 0,
    climbR = 0;
  for (let i = 0; i < nw; i++) {
    const g = D.gy[i],
      d = g - D.wy[i];
    if (d > 0.03) {
      if (i < nf) climbF = Math.max(climbF, d);
      else climbR = Math.max(climbR, d);
      if (d > 0.09 && sp > 2) D.jolt = Math.max(D.jolt, sat(sp / 14) * sat(d / 0.17));
    }
    D.wy[i] += clamp(d, -(2.2 + sp * 0.45) * h, (0.7 + sp * 0.62) * h);
  }
  powertrain(v, D, X, f, thr, brk, h, me, M);
  /* weight on each wheel: thrown forward, back and outward as fast as the body leans */ const lx =
      clamp(-(D.pr + ((2 * X.zp) / X.wp) * v.pv) / X.pg, -1.3, 1.3) || 0,
    ly = clamp((D.rr + ((2 * X.zr) / X.wr) * v.rv) / X.rg, -1.5, 1.5) || 0,
    Z = M * GRAV * D.lam,
    Ff = Math.max(0, Z * (X.fw - (X.hc / X.L) * lx)),
    Fr = Math.max(0, Z * (1 - X.fw + (X.hc / X.L) * lx)),
    T = (M * GRAV * X.hc * ly) / (2 * X.tr);
  const fL = Math.max(0, Ff / 2 - T * X.rf),
    fR = Math.max(0, Ff / 2 + T * X.rf),
    rL = Math.max(0, Fr / 2 - T * (1 - X.rf)),
    rR = Math.max(0, Fr / 2 + T * (1 - X.rf)),
    f0 = (M * GRAV * X.fw) / 2,
    r0 = (M * GRAV * (1 - X.fw)) / 2,
    sen = (F, F0) => F * (1.1 - 0.1 * Math.min(3, F / F0));
  /* under the brakes the back goes light; most of that is forgiven, or every hard stop in a bend would end facing the wrong way */ const gv_ =
      lx < 0 ? Math.min(0.62, -lx * 0.95) : 0,
    cf0 = nf === 1 ? Ff * (1.1 - 0.1 * Math.min(3, Ff / (2 * f0))) : sen(fL, f0) + sen(fR, f0),
    cr0 = sen(rL, r0) + sen(rR, r0),
    cf = lerp(cf0, 2 * f0 * D.lam, gv_),
    cr = lerp(cr0, 2 * r0 * D.lam, gv_);
  if (nf === 1) {
    D.ld[0] = Ff / (2 * f0);
    D.ld[1] = rL / r0;
    D.ld[2] = rR / r0;
  } else {
    D.ld[0] = fL / f0;
    D.ld[1] = fR / f0;
    D.ld[2] = rL / r0;
    D.ld[3] = rR / r0;
  }
  const s1 = hxSurf(D, 0, nf === 2 ? 1 : -1, sp),
    gf = s1.g * tG,
    pF = s1.p,
    s2 = hxSurf(D, nf, nf + 1, sp),
    gr = s2.g * tG,
    pR = s2.p,
    side = D.pu[nf + 1] - D.pu[nf] + (nf === 2 ? D.pu[1] - D.pu[0] : 0);
  /* steering: the driver eases the wheel over, never asks for more than the front tyres can use, and lets it run back towards where the car is going when the tail comes round */
  const q = sIn * D.st < 0 ? 1.9 : Math.abs(sIn) < Math.abs(D.st) ? 1.7 : 1,
    rate = X.sr * (me ? 1 : 2.4) * q * (1 - 0.42 * sat(sp / 32));
  D.st += clamp(sIn - D.st, -rate * h, rate * h);
  const st = D.st * (0.4 + 0.6 * Math.abs(D.st)),
    tS = me ? tune.steering : 1,
    bf = clamp(Math.atan2(l + X.la * w, Math.max(1, Math.abs(f))), -0.65, 0.65) * dir,
    ka = f > 0 ? 0.74 * sat((sp - 4) / 7) : 0;
  const geo = Math.atan((X.L * 9.0 * X.mu * gf) / (sp * sp + 3)),
    lock = X.lock * Math.min(1.15, tS),
    mxs = Math.min(lock, (X.pf * 1.08 + (1 - ka) * geo) * tS);
  let de = clamp(ka * bf + st * mxs, -lock, lock);
  de += side * 0.016 * sat((sp - 6) / 12);
  v.steer = damp(v.steer, de, 34, h);
  de = v.steer;
  const cd = Math.cos(de),
    sd = Math.sin(de),
    vf = l + X.la * w,
    vr = l - X.lb * w,
    c1 = f * cd + vf * sd,
    s1v = -f * sd + vf * cd;
  /* brakes: hydraulics share it out, the driver (or the box under the bonnet) lets off just before the wheels stop */ let Bf =
      _hpt.b * X.bf,
    Br = _hpt.b * (1 - X.bf);
  const cxf = X.mx * gf * cf0,
    cxr = X.mx * gr * cr0,
    pump = 1.0 - 0.04 * X.abs + (1 - X.abs) * 0.16 * Math.sin((GU.uTime.value + v.id) * 17);
  {
    /* braking into a bend: keep some of each tyre for turning, most of all at the back */ const tn = sat(
      Math.abs(ly) * 1.5 + Math.abs(D.st) * 0.35,
    );
    Bf = Math.min(Bf, cxf * pump * (1 - 0.22 * tn));
    Br = Math.min(Br, cxr * pump * lerp(0.93, 0.34 + (1 - X.abs) * 0.12, tn));
  }
  if (hb) {
    Br = Math.max(Br, cxr * 1.5);
    D.hbT = 0;
  } else D.hbT += h;
  /* the right foot: a learner's caution on a spinning wheel unless he means it */ let Fd = _hpt.fd;
  const burn = thr > 0.5 && (brk > 0.5 || hb) && sp < 5;
  if (!burn) {
    const sl = X.fd > 0.5 ? D.f : D.r;
    const away = Math.abs(l) / (sp + 2);
    D.tc = damp(D.tc, sl.sl && Math.abs(sl.u - f) > 1.2 ? 0.42 : 1, sl.sl ? 7 : 3, h);
    if (D.hbT > 0.6) Fd *= D.tc * (1 - 0.6 * sat((away - 0.28) * 2.6));
  } else {
    Bf = cxf * 0.99;
    Br = hb && X.fd > 0.5 ? cxr * 1.5 : 0;
  }
  const kg = 0.4 + (0.6 * X.gv[0]) / X.gv[Math.max(0, D.g)],
    mf = 1 / (1 / M + (X.la * X.la) / I),
    mr = 1 / (1 / M + (X.lb * X.lb) / I);
  if (hb && X.fd < 0.5 && !burn) Fd = 0;
  axleStep(D.f, Ff, cxf, X.mu * gf * cf, c1, s1v, Fd * X.fd, Bf, X.pf, M * (0.03 + 0.06 * X.fd * kg), mf, h);
  axleStep(D.r, Fr, cxr, X.mu * gr * cr, f, vr, Fd * (1 - X.fd), Br, X.pr, M * (0.03 + 0.06 * (1 - X.fd) * kg), mr, h);
  /* air, rolling, kerbs, water */ let R =
    0.16 * sat(sp * 2) + X.cd * f * f + (D.k[0] === 2 ? 0.55 : D.k[0] === 3 ? 1.7 : 0) * sat(sp) + (climbF + climbR) * 9 * sat(sp);
  const deep = D.fl + 0.018 * (pF + pR);
  if (deep > 0) R += deep * (2.1 * sp + 0.26 * sp * sp);
  let Fx = D.f.fx * cd - D.f.fs * sd + D.r.fx,
    Fl = D.f.fs * cd + D.f.fx * sd + D.r.fs;
  const drag = Math.min(R * M, ((Math.abs(f) * M) / h) * 0.9);
  Fx -= dir * drag;
  if (sp < 0.25 && !thr && D.g >= 0) {
    /* parked is parked */ Fx -= ((f * M) / h) * 0.3;
    Fl -= ((l * M) / h) * 0.3;
  }
  let Mz = X.la * (D.f.fs * cd + D.f.fx * sd) - X.lb * D.r.fs - side * M * 0.22 * sat(sp / 9) * X.tr;
  /* a nudge back into line once the slide has gone further than you asked */ if (D.hbT > 0.45 && !burn && sp > 4) {
    const wr = clamp((f * Math.tan(st * mxs)) / X.L, (-9.4 * X.mu * gf) / sp, (9.4 * X.mu * gf) / sp),
      e = w - wr,
      over = Math.abs(w) > Math.abs(wr) + 0.12 || w * wr < 0;
    if (over) Mz -= X.esc * (me ? 1 : 1.6) * (1 + D.bk * 1.1) * e * I * sat((sp - 4) / 6);
  }
  const ax = Fx / M,
    ay = Fl / M;
  v.vx += (sy * ax + cy * ay) * h;
  v.vz += (cy * ax - sy * ay) * h;
  w += (Mz / I) * h;
  if (sp < 1.2) w *= Math.exp(-(1.2 - sp) * 5 * h);
  v.w = clamp(w, -5.5, 5.5);
  v.yaw += v.w * h;
  v.x += v.vx * h;
  v.z += v.vz * h;
  D.ax = ax;
  D.ay = ay;
  /* the body on its springs */ hxSprings(v, D, X, ax, ay, h);
  const ns = Math.sin(v.yaw),
    nc = Math.cos(v.yaw);
  v.v = v.vx * ns + v.vz * nc;
  for (let i = 0; i < nw; i++) {
    const A = i < nf ? D.f : D.r;
    D.sp[i] += ((A.sl ? A.u : A.u - v.w * W[i][0]) / S.wr) * h;
  }
  v.spin = D.sp[nw - 1];
  const g = Math.max(D.f.sv, D.r.sv);
  D.slip = damp(D.slip, g, 14, h);
}
/* heave, pitch and roll, each with its own frequency; the ground pushes through the wheels, corners and brakes push through the tyres */
function hxSprings(v, D, X, ax, ay, h) {
  const wy = D.wy,
    nf = X.nf,
    nw = X.nw;
  let yf, yr, yl, yR;
  if (nw === 2) {
    yf = wy[0];
    yr = wy[1];
    yl = yR = (yf + yr) / 2;
  } else if (nf === 1) {
    yf = wy[0];
    yr = (wy[1] + wy[2]) / 2;
    yl = wy[1];
    yR = wy[2];
  } else {
    yf = (wy[0] + wy[1]) / 2;
    yr = (wy[2] + wy[3]) / 2;
    yl = (wy[0] + wy[2]) / 2;
    yR = (wy[1] + wy[3]) / 2;
  }
  const gy = yf * X.fw + yr * (1 - X.fw),
    gp = clamp(-Math.atan2(yf - yr, X.L), -0.6, 0.6),
    gr = nw === 2 ? 0 : clamp(Math.atan2(yl - yR, 2 * X.tr), -0.5, 0.5) * (nf === 1 ? 0.75 : 1),
    e = D.Y - gy;
  let a = -X.wh * X.wh * e - 2 * X.zh * X.wh * (D.Yv - (D.gv || 0));
  D.gv = damp(D.gv || 0, clamp((gy - (D.gy0 ?? gy)) / h, -2.5, 2.5), 60, h);
  D.gy0 = gy;
  /* on the bump stops, or hanging in the air */ if (e < -0.075) {
    a += (-0.075 - e) * X.wh * X.wh * 9 - D.Yv * 9;
    if (D.Yv < -0.8) D.jolt = Math.max(D.jolt, sat(-D.Yv / 3));
  }
  a = Math.max(a, -GRAV);
  D.Yv += a * h;
  D.Y += D.Yv * h;
  if (D.Y < gy - 0.16) {
    D.Y = gy - 0.16;
    D.Yv = Math.max(D.Yv, 0);
  }
  D.lam = clamp(1 + a / GRAV, 0, 2.4);
  const tb = v === PL.on ? tune.body_roll : 1,
    tp = gp + clamp(-ax / GRAV, -1.3, 1.3) * X.pg * Math.max(0.2, tb);
  v.pv += (X.wp * X.wp * (tp - D.p) - 2 * X.zp * X.wp * v.pv) * h;
  D.p += v.pv * h;
  {
    /* never deeper than the springs can follow: under the hardest braking the back wheels stay on the road */ const m =
        (X.droop * 0.82) / Math.max(X.la, X.lb),
      o = D.p - gp;
    if (Math.abs(o) > m) {
      D.p = gp + Math.sign(o) * m;
      if (v.pv * o > 0) v.pv *= 0.25;
    }
  }
  D.pr = D.p - gp;
  if (nw > 2) {
    const rl = D.r_ - gr,
      want = clamp(ay / GRAV, -1.5, 1.5),
      lim = X.tip,
      hold = clamp(rl / X.rg, -lim, lim);
    /* past the point where the inner wheel is off the ground only weight pulls it back */ let ra =
      X.wr * X.wr * X.rg * (want - (Math.abs(rl / X.rg) > lim ? hold : rl / X.rg)) - 2 * X.zr * X.wr * v.rv;
    const ex = Math.abs(rl) - Math.max(0.17, X.rg * lim + 0.05);
    if (ex > 0) ra -= Math.sign(rl) * ex * X.wr * X.wr * 0.62 + v.rv * 3;
    v.rv += ra * h;
    D.r_ += v.rv * h;
    D.rr = D.r_ - gr;
  }
  v.y0 = gy;
  v.pitch0 = gp;
  D.gr = gr;
}
/* ---------- two wheels: the rider leans it into the bend, the bars go the other way first ---------- */
function bikeStep(v, D, thr, brk, sIn, hb, h, me, look) {
  const X = hxOf(v),
    S = v.S,
    W = X.W,
    M = X.m,
    sy = Math.sin(v.yaw),
    cy = Math.cos(v.yaw);
  let f = v.vx * sy + v.vz * cy,
    l = v.vx * cy - v.vz * sy;
  const sp = Math.hypot(f, l),
    dir = f < 0 ? -1 : 1,
    tG = me ? tune.tyre_grip : 1.05;
  if (look) {
    const yy = D.gm + 0.6;
    let s = 0;
    for (let i = 0; i < 2; i++) s += wheelGround(D, i, v.x + W[i][1] * sy, v.z + W[i][1] * cy, yy);
    D.gm = s / 2;
    D.fl = D.k[0] < 2 ? floodAt(v.x, v.z) : 0;
  }
  let climb = 0;
  for (let i = 0; i < 2; i++) {
    const d = D.gy[i] - D.wy[i];
    if (d > 0.03) {
      climb = Math.max(climb, d);
      if (d > 0.09 && sp > 2) D.jolt = Math.max(D.jolt, sat(sp / 12) * sat(d / 0.17));
    }
    D.wy[i] += clamp(d, -(2.2 + sp * 0.45) * h, (0.8 + sp * 0.7) * h);
  }
  powertrain(v, D, X, f, thr, brk, h, me, M);
  const gf = hxSurf(D, 0, -1, sp).g * tG,
    pF = _hsf.p,
    gr = hxSurf(D, 1, -1, sp).g * tG,
    lx = clamp(D.ax / GRAV, -1.2, 1.2),
    Z = M * GRAV * D.lam,
    Ff = Math.max(0, Z * (X.fw - (X.hc / X.L) * lx)),
    Fr = Math.max(0, Z * (1 - X.fw + (X.hc / X.L) * lx));
  D.ld[0] = Ff / (M * GRAV * X.fw);
  D.ld[1] = Fr / (M * GRAV * (1 - X.fw));
  const cxf = X.mx * gf * Ff,
    cxr = X.mx * gr * Fr,
    pump = 1 - 0.04 * X.abs + (1 - X.abs) * 0.14 * Math.sin((GU.uTime.value + v.id) * 19);
  let Bf = Math.min(_hpt.b * X.bf, cxf * 0.96),
    Br = Math.min(_hpt.b * (1 - X.bf), cxr * pump);
  if (hb) {
    Br = Math.max(Br, cxr * 1.5);
    D.hbT = 0;
  } else D.hbT += h;
  let Fd = _hpt.fd;
  const burn = thr > 0.5 && brk > 0.5 && sp < 4;
  if (burn) {
    Bf = cxf;
    Br = 0;
  } else {
    D.tc = damp(D.tc, D.r.sl && Math.abs(D.r.u - f) > 1 ? 0.45 : 1, D.r.sl ? 8 : 3, h);
    Fd *= D.tc;
  }
  if (hb && !burn) Fd = 0;
  /* how hard it can turn, and how far over that needs it */ const rate =
    X.sr * (me ? 1 : 2.2) * (sIn * D.st < 0 ? 1.8 : Math.abs(sIn) < Math.abs(D.st) ? 1.6 : 1) * (1 - 0.35 * sat(sp / 30));
  D.st += clamp(sIn - D.st, -rate * h, rate * h);
  const st = D.st * (0.45 + 0.55 * Math.abs(D.st)) * (me ? Math.min(1.2, tune.steering) : 1),
    fast = sat((sp - 1.6) / 3.2),
    use = Math.sqrt(1 - Math.min(0.9, Math.abs(D.f.fx + D.r.fx) / (cxf + cxr + 1)) ** 2),
    aM = Math.min(X.mu * GRAV * Math.min(gf, gr) * 0.93 * (0.35 + 0.65 * use), Math.tan(X.lean) * GRAV),
    aT = clamp(st, -1, 1) * Math.min(aM, (sp * sp * Math.tan(X.lock)) / X.L),
    leanT = -Math.atan2(aT, GRAV) * fast;
  const k = 92,
    c = 16.6;
  D.lv = (D.lv || 0) + ((leanT - D.lean) * k - (D.lv || 0) * c) * h;
  D.lean += D.lv * h;
  const aN = lerp(aT, -Math.tan(D.lean) * GRAV, fast),
    wT = sp > 0.3 ? (aN / Math.max(sp, 1.2)) * dir : 0,
    slide = D.r.sl && Math.abs(D.r.u - f) > 0.8;
  /* a locked or spinning back wheel steps out sideways */ v.w = damp(v.w || 0, wT * (slide ? 1.45 : 1), slide ? 6 : 15, h);
  const gk = slide ? 1.9 : 10 * gr,
    l0 = l;
  l *= Math.exp(-gk * h);
  D.r.sv = slide ? Math.abs(l0) + Math.abs(D.r.u - f) * 0.5 : Math.max(0, Math.abs(l0) - 1);
  axleStep(D.f, Ff, cxf, cxf, f, 0, 0, Bf, X.pf, M * 0.04, M, h);
  axleStep(D.r, Fr, cxr, cxr, f, 0, Fd, Br, X.pr, M * (0.04 + (0.05 * X.gv[0]) / X.gv[Math.max(0, D.g)]), M, h);
  let R =
    0.14 * sat(sp * 2) +
    X.cd * f * f +
    (D.k[0] === 2 ? 0.7 : D.k[0] === 3 ? 2.1 : 0) * sat(sp) +
    climb * 11 * sat(sp) +
    0.5 * Math.abs(aN) * 0.06;
  const deep = D.fl + 0.016 * pF;
  if (deep > 0) R += deep * (2.4 * sp + 0.3 * sp * sp);
  let ax = (D.f.fx + D.r.fx) / M - dir * Math.min(R, (Math.abs(f) / h) * 0.9);
  if (sp < 0.25 && !thr && D.g >= 0) ax -= (f / h) * 0.3;
  f += ax * h;
  v.yaw += v.w * h;
  const ns = Math.sin(v.yaw),
    nc = Math.cos(v.yaw);
  v.vx = ns * f + nc * l;
  v.vz = nc * f - ns * l;
  v.x += v.vx * h;
  v.z += v.vz * h;
  v.v = f;
  D.ax = damp(D.ax, ax, 14, h);
  D.ay = aN;
  hxSprings(v, D, X, D.ax, 0, h);
  /* front wheel paws the air when it is opened up in a low gear, back wheel goes light under the front brake */ const lift =
    thr > 0.7 && D.g <= 1 && D.g >= 0 && f > 1.2 && f < 13 && !D.sh && !D.r.sl
      ? sat(((((D.ax / GRAV) * X.hc) / X.L) * 1.42 - X.fw) * 5) * (1 - sat(Math.abs(D.lean) * 3))
      : 0;
  D.whl = damp(D.whl || 0, lift * 0.26, lift ? 2.6 : 4.4, h);
  const stop = brk > 0.8 && f > 5 && D.ax < -7.4 ? sat((-D.ax - 7.4) / 2) * 0.1 : 0;
  D.stp = damp(D.stp || 0, stop, 6, h);
  /* bars: geometry of the bend, turned the other way while the lean changes */ const geo =
    Math.atan2(X.L * v.w, Math.max(sp, 1.5) * 1) * dir;
  v.steer = damp(v.steer, clamp(lerp(st * X.lock, geo * 1.25 + clamp((D.lv || 0) * 0.1, -0.16, 0.16), fast), -X.lock, X.lock), 16, h);
  D.sp[0] += (D.f.u / S.wr) * h;
  D.sp[1] += (D.r.u / S.wr) * h;
  v.spin = D.sp[1];
  D.slip = damp(D.slip, D.r.sv, 14, h);
}
/* ---------- from numbers to what you see ---------- */
function dressPose(v, D, dt) {
  const X = hxOf(v),
    S = v.S,
    two = S.two,
    t = (D.seen = GU.uTime.value),
    sp = Math.abs(v.v),
    run = v.driver && !(D.stall > 0) && v.hp > 0 ? 1 : 0,
    idle = run * (1 - sat(sp / 5));
  /* a cold, tired engine shakes the whole shell */ const sh =
      { taxi: 0.0026, auto: 0.0062, bus: 0.0016, truck: 0.0022, tempo: 0.0036, trike: 0.006, bike: 0.003, scooter: 0.0024 }[v.type] ||
      0.0006,
    k = sh * (idle + 0.25) * run * (1 + D.thr * 0.8),
    hz = 52 + D.rpm * 90;
  const p = D.p - (D.whl || 0) + (D.stp || 0);
  v.pitch = p + Math.sin(t * hz * 1.31 + v.id) * k * 0.5;
  v.roll = (two ? D.lean : D.r_) + Math.sin(t * hz + v.id * 2) * k;
  v.y = D.Y + (two ? Math.sin(D.whl || 0) * -S.wb[1] + Math.sin(D.stp || 0) * S.wb[0] : 0);
  /* each wheel stays on the ground until its spring has run out, then goes up with the body */ const sr = Math.sin(two ? 0 : v.roll),
    sq = Math.sin(p);
  for (let i = 0; i < X.nw; i++) {
    const q = X.W[i],
      c = v.y + sr * q[0] - sq * q[1];
    D.hy[i] = Math.max(D.wy[i], c - X.droop);
    D.sk[i] = damp(D.sk[i], D.ld[i] > 0.08 && D.hy[i] - D.wy[i] < 0.03 ? sat(((i < X.nf ? D.f : D.r).sv - 0.9) / 3.2) : 0, 18, dt);
  }
  if (v === PL.on) {
    /* the player's indicators see to themselves: a held turn at town speed, off again once it is straight */ const q =
      Math.abs(D.st) > 0.45 && sp < 14 && sp > 0.8 ? Math.sign(D.st) : 0;
    if (q && q === D.iq) D.it = Math.min(1.1, (D.it || 0) + dt);
    else D.it = Math.max(0, (D.it || 0) - dt * 0.8);
    if (q) D.iq = q;
    v.turn = D.it > 0.28 ? (D.iq > 0 ? 1 : 2) : 0;
  }
  v.slip = D.slip;
  v.brake = (D.brk > 0.05 && D.g >= 0 && v.v > 0.3) || D.hb || (D.g < 0 && D.thr > 0.05 && v.v < -0.3) ? 1 : 0;
  D.rev = D.g < 0 ? 1 : 0;
  stallStep(v, D, dt);
}
/* water in the intake: small engines drown first. Hold the accelerator to crank it back to life, sooner if you roll out of the deep part */
const INTAKE = {
  bike: 0.24,
  scooter: 0.19,
  auto: 0.2,
  trike: 0.2,
  taxi: 0.27,
  hatch: 0.28,
  sedan: 0.29,
  tempo: 0.36,
  suv: 0.42,
  police: 0.44,
  ambulance: 0.44,
};
function stallStep(v, D, dt) {
  const lim = INTAKE[v.type] || 0.6,
    d = D.fl,
    sp = Math.abs(v.v),
    wave = d + Math.min(0.1, d * sp * 0.05);
  if (D.stall > 0) {
    if (D.thr > 0.5 || (D.g < 0 && D.brk > 0.5)) {
      D.crank = (D.crank || 0) + dt;
      if (v === PL.on && SND.crank) SND.crank(v);
      if (D.crank > (d > lim ? 3.4 : 1.5)) {
        D.stall = 0;
        D.crank = 0;
        D.wat = 0.35;
        burst('smoke', v.x - Math.sin(v.yaw) * v.S.hl, v.y0 + 0.35, v.z - Math.cos(v.yaw) * v.S.hl, 4);
        if (v === PL.on) UI.toast('She coughs and catches');
      }
    } else D.crank = Math.max(0, (D.crank || 0) - dt * 0.5);
    return;
  }
  D.wat = clamp(D.wat + (wave > lim ? 0.1 + (wave - lim) * 2.2 : -0.12) * dt * (sp > 3 ? 1.5 : 1), 0, 1);
  if (D.wat >= 1 && v.driver) {
    D.stall = 1;
    D.crank = 0;
    D.wat = 0;
    if (v === PL.on) UI.toast('Water in the engine. Hold {gas} to crank it');
  }
}
/* ---------- the rest of the street: lane traffic and parked vehicles share the springs, not the tyres ---------- */
bodyMotion = (old =>
  function (v, ax, ay, dt) {
    if (v.S.craft) return old(v, ax, ay, dt);
    const X = hxOf(v),
      n = Math.max(1, Math.ceil(dt * X.wh * 0.55)),
      h = dt / n,
      tp = clamp(-ax / GRAV, -1.1, 1.1) * X.pg,
      tr = v.S.two ? -Math.atan2(ay, 9.8) * 0.95 : clamp(ay / GRAV, -1.1, 1.1) * X.rg,
      wr = v.S.two ? 6.2 : X.wr,
      zr = v.S.two ? 0.9 : X.zr;
    const pb = v.shk ? v.pitch - v.shk : v.pitch,
      rb = v.shr ? v.roll - v.shr : v.roll;
    let p = pb,
      r = rb;
    for (let i = 0; i < n; i++) {
      v.pv += (X.wp * X.wp * (tp - p) - 2 * X.zp * X.wp * v.pv) * h;
      v.rv += (wr * wr * (tr - r) - 2 * zr * wr * v.rv) * h;
      p += v.pv * h;
      r += v.rv * h;
    }
    v.shr =
      v.driver && v.hp > 0
        ? Math.sin(GU.uTime.value * 61 + v.id * 2) *
          ({ auto: 0.0062, taxi: 0.0026, tempo: 0.0036, bus: 0.0016, truck: 0.0022, trike: 0.006, bike: 0.003 }[v.type] || 0) *
          (1.25 - sat(Math.abs(v.v) / 5))
        : 0;
    v.shk = 0;
    v.pitch = p;
    v.roll = r + v.shr;
  })(bodyMotion);
settle = (old =>
  function (v, dt) {
    if (v.S.craft) return old(v, dt);
    const D = v.D;
    if (D && D.own) {
      D.own = 0;
      return D.gm;
    }
    const S = v.S,
      sy = Math.sin(v.yaw),
      cy = Math.cos(v.yaw),
      gf = groundAt(v.x + sy * S.wb[0], v.z + cy * S.wb[0], v.y0 + 0.6),
      gr = groundAt(v.x + sy * S.wb[1], v.z + cy * S.wb[1], v.y0 + 0.6),
      g = (gf + gr) / 2,
      tp = clamp(-Math.atan2(gf - gr, S.wb[0] - S.wb[1]), -0.6, 0.6);
    if (g < v.y0 - 0.02) {
      v.vy -= 16 * dt;
      v.y0 = Math.max(g, v.y0 + v.vy * dt);
      if (v.y0 === g) {
        if (v.vy < -3) v.rv += (rng() - 0.5) * 0.8;
        v.vy = 0;
      }
    } else {
      if (g - v.y0 > 0.05) {
        v.pv -= 0.3;
        v.v *= 0.992;
      }
      v.y0 = damp(v.y0, g, 22, dt);
      v.vy = 0;
    }
    v.pitch0 = damp(v.pitch0, tp, 12, dt);
    v.y = v.y0;
    return g;
  })(settle);
/* knocked about: the tyres scrub it to a stop with the driver standing on the brake, then it finds its lane again. A bike with nobody up goes down on its side */
dynAI = (old =>
  function (v, dt) {
    if (v.S.craft) return old(v, dt);
    v.dt = (v.dt || 0) + dt;
    const sp = hyp(v.vx, v.vz);
    if (v.S.two && !v.driver) {
      const s = v.down || (v.down = (v.w || rng() - 0.5) > 0 ? 1 : -1),
        f = Math.max(0, 1 - (5.6 * dt) / Math.max(sp, 0.1));
      v.vx *= f;
      v.vz *= f;
      v.w = (v.w || 0) * Math.exp(-1.8 * dt);
      v.yaw += v.w * dt;
      v.x += v.vx * dt;
      v.z += v.vz * dt;
      v.v = v.vx * Math.sin(v.yaw) + v.vz * Math.cos(v.yaw);
      v.stand = damp(v.stand || v.roll || 0, s * 1.22, 6, dt);
      hitSolids(v);
      if (v.D) v.D.own = 0;
      settle(v, dt);
      v.roll = v.stand;
      v.y = v.y0 + 0.09 * sat(Math.abs(v.stand));
      if (sp > 2 && rng() < dt * 22) burst('spark', v.x, v.y0 + 0.08, v.z, 2, v.vx * 0.4, v.vz * 0.4);
      if (sp < 0.4 && v.dt > 1.1) {
        v.dt = 0;
        v.ai = 'parked';
      }
      return;
    }
    const D = dynOf(v);
    if (D.wake !== 1) {
      D.wake = 1;
      D.f.u = D.r.u = v.v || 0;
      D.Y = v.y0;
      D.p = v.pitch;
      D.r_ = D.lean = v.roll;
    }
    const dz = v.driver ? sat(v.dt * 3) : 0.25;
    driveVeh(v, 0, v.v > 0.8 ? dz : 0, 0, v.v <= 0.8, dt);
    hitSolids(v);
    settle(v, dt);
    v.brake = v.driver ? 1 : 0;
    if (hyp(v.vx, v.vz) < 0.5 && v.dt > 1.3) {
      v.dt = 0;
      D.wake = 0;
      v.w = 0;
      if (v.e && v.driver && v.hp > 8) {
        const q = nearestEdge(v.x, v.z, 40, e => e.cls < 6);
        if (v.e.cls === 6) v.ai = 'lane';
        else if (q && q.d < 12) {
          v.e = q.e;
          const o = edgeAt(q.e, q.s, {}),
            al = Math.sin(v.yaw) * o.dx + Math.cos(v.yaw) * o.dz;
          v.d = q.e.two ? (al >= 0 ? 1 : -1) : 1;
          v.s = v.d > 0 ? q.s : q.e.len - q.s;
          v.k = 0;
          v.nx = nextLane(v.e, v.d);
          v.off = v.tOff = laneOff(v.e, 0);
          v.ai = 'lane';
          v.v = 0;
          v.stuck = 0;
        } else v.ai = 'parked';
      } else v.ai = 'parked';
    }
  })(dynAI);

/* ---------- knocks: an impulse at the point of contact, so a glancing blow turns you and a square one stops you ---------- */
const _hcn = { x: 0, z: 0 },
  hxCorners = (x, z, c, s, hw, hl, o) => {
    let k = 0;
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        o[k++] = x + i * hw * c + j * hl * s;
        o[k++] = z - i * hw * s + j * hl * c;
      }
    return o;
  },
  _hcA = new Float64Array(8),
  _hcB = new Float64Array(8);
/* where two boxes touch: (nx, nz) pushes A away from B. The meeting stretch of A's nearest face and B's */
function hxContact(A, B, nx, nz) {
  const tx = -nz,
    tz = nx,
    span = (P, sg) => {
      let m = 1e9;
      for (let i = 0; i < 8; i += 2) m = Math.min(m, sg * (P[i] * nx + P[i + 1] * nz));
      let a = 1e9,
        b = -1e9;
      for (let i = 0; i < 8; i += 2)
        if (sg * (P[i] * nx + P[i + 1] * nz) < m + 0.16) {
          const t = P[i] * tx + P[i + 1] * tz;
          a = Math.min(a, t);
          b = Math.max(b, t);
        }
      return [a, b, m * sg];
    };
  const p = span(A, 1),
    q = span(B, -1);
  let t;
  if (p[1] - p[0] < 0.2) t = (p[0] + p[1]) / 2;
  else if (q[1] - q[0] < 0.2) t = clamp((q[0] + q[1]) / 2, p[0], p[1]);
  else {
    const a = Math.max(p[0], q[0]),
      b = Math.min(p[1], q[1]);
    t = a < b ? (a + b) / 2 : clamp((q[0] + q[1]) / 2, p[0], p[1]);
  }
  _hcn.x = nx * p[2] + tx * t;
  _hcn.z = nz * p[2] + tz * t;
  return _hcn;
}
/* bounce off something that does not move; returns the closing speed */
function hxBounce(v, nx, nz, px, pz, e = 0.16, fr = 0.24) {
  const X = hxOf(v),
    M = X.m * (1 + X.ld * (v.load ?? 0.25)),
    I = (X.I * 1.35 * M) / X.m,
    rx = px - v.x,
    rz = pz - v.z,
    w = v.w || 0,
    vx = v.vx + w * rz,
    vz = v.vz - w * rx,
    vn = vx * nx + vz * nz;
  if (vn >= 0) return 0;
  const rn = nx * rz - nz * rx,
    j = (-(1 + e) * vn) / (1 / M + (rn * rn) / I),
    tx = -nz,
    tz = nx,
    rt = tx * rz - tz * rx,
    vt = vx * tx + vz * tz,
    jt = clamp(-vt / (1 / M + (rt * rt) / I), -fr * j, fr * j);
  v.vx += (nx * j + tx * jt) / M;
  v.vz += (nz * j + tz * jt) / M;
  v.w = clamp(w + (rn * j + rt * jt) / I, -4.5, 4.5);
  return -vn;
}
hitSolids = (old =>
  function (v) {
    if (v.S.craft) return old(v);
    const S = v.S,
      r = hyp(S.hw, S.hl),
      c = Math.cos(v.yaw),
      s = Math.sin(v.yaw);
    let imp = 0,
      nx = 0,
      nz = 0;
    for (const i of solidsNear(v.x, v.z, r)) {
      if (v.y0 > SOLID.h[i] - 0.15) continue;
      let px, pz;
      if (SOLID.r[i]) {
        const dx = SOLID.x[i] - v.x,
          dz = SOLID.z[i] - v.z,
          lx = dx * c - dz * s,
          lz = dx * s + dz * c,
          qx = clamp(lx, -S.hw, S.hw),
          qz = clamp(lz, -S.hl, S.hl),
          ax = lx - qx,
          az = lz - qz,
          d = hyp(ax, az),
          R = SOLID.r[i];
        if (d >= R) continue;
        let ux = ax / (d || 1),
          uz = az / (d || 1);
        if (d < 1e-4) {
          ux = 0;
          uz = Math.sign(lz) || 1;
        }
        _hit.x = -(ux * c + uz * s);
        _hit.z = -(-ux * s + uz * c);
        _hit.d = R - d;
        px = v.x + qx * c + qz * s;
        pz = v.z - qx * s + qz * c;
      } else {
        if (hyp(SOLID.x[i] - v.x, SOLID.z[i] - v.z) > r + hyp(SOLID.hw[i], SOLID.hd[i])) continue;
        if (!obbObb(v.x, v.z, c, s, S.hw, S.hl, SOLID.x[i], SOLID.z[i], SOLID.c[i], SOLID.s[i], SOLID.hw[i], SOLID.hd[i])) continue;
        const q = hxContact(
          hxCorners(v.x, v.z, c, s, S.hw, S.hl, _hcA),
          hxCorners(SOLID.x[i], SOLID.z[i], SOLID.c[i], SOLID.s[i], SOLID.hw[i], SOLID.hd[i], _hcB),
          _hit.x,
          _hit.z,
        );
        px = q.x;
        pz = q.z;
      }
      const k = hxBounce(v, _hit.x, _hit.z, px, pz);
      v.x += _hit.x * _hit.d;
      v.z += _hit.z * _hit.d;
      if (k > imp) {
        imp = k;
        nx = _hit.x;
        nz = _hit.z;
      }
    }
    if (imp > 0) {
      _hit.x = nx;
      _hit.z = nz;
    }
    return imp;
  })(hitSolids);
/* the parapet of the bridge, corner by corner */
hitBridge = (old =>
  function (v, r) {
    if (v.S.craft) return old(v, r);
    const b = bridgeAt(v.x, v.z);
    if (!b.on || b.y < 1.2 || v.y0 < b.y - 2.6) return 0;
    if (Math.abs(b.lat) + hyp(v.S.hw, v.S.hl) < 9.2) return 0;
    const S = v.S,
      c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      sg = Math.sign(b.lat),
      nx = -b.dz * sg,
      nz = b.dx * sg,
      C = hxCorners(v.x, v.z, c, s, S.hw, S.hl, _hcA),
      dx = b.dz,
      dz = -b.dx,
      l0 = b.lat - (v.x * dx + v.z * dz);
    let d = 0,
      px = 0,
      pz = 0,
      n = 0;
    for (let i = 0; i < 8; i += 2) {
      const o = (l0 + C[i] * dx + C[i + 1] * dz) * sg - 9.2;
      if (o > d + 0.05) {
        d = o;
        px = C[i];
        pz = C[i + 1];
        n = 1;
      } else if (o > d - 0.05 && o > 0) {
        px += C[i];
        pz += C[i + 1];
        n++;
      }
    }
    if (!n) return 0;
    const k = hxBounce(v, nx, nz, px / n, pz / n, 0.12, 0.16);
    v.x += nx * d;
    v.z += nz * d;
    _hit.x = nx;
    _hit.z = nz;
    return k;
  })(hitBridge);
/* two vehicles meet: both are pushed and both are turned */
crash = (old =>
  function (a, b) {
    if (a.S.craft || b.S.craft) return old(a, b);
    if (Math.abs(a.y0 - b.y0) > 2.4 || hyp(a.x - b.x, a.z - b.z) > hyp(a.S.hw, a.S.hl) + hyp(b.S.hw, b.S.hl)) return 0;
    const ac = Math.cos(a.yaw),
      as = Math.sin(a.yaw),
      bc = Math.cos(b.yaw),
      bs = Math.sin(b.yaw);
    if (!obbObb(a.x, a.z, ac, as, a.S.hw, a.S.hl, b.x, b.z, bc, bs, b.S.hw, b.S.hl)) return 0;
    const A = hxOf(a),
      B = hxOf(b),
      ma = A.m * (1 + A.ld * (a.load ?? 0.25)),
      mb = B.m * (1 + B.ld * (b.load ?? 0.25)),
      Ia = (A.I * 1.3 * ma) / A.m,
      Ib = (B.I * 1.3 * mb) / B.m,
      nx = _hit.x,
      nz = _hit.z,
      d = _hit.d,
      k = mb / (ma + mb),
      q = hxContact(hxCorners(a.x, a.z, ac, as, a.S.hw, a.S.hl, _hcA), hxCorners(b.x, b.z, bc, bs, b.S.hw, b.S.hl, _hcB), nx, nz),
      ax = q.x - a.x,
      az = q.z - a.z,
      bx = q.x - b.x,
      bz = q.z - b.z;
    a.x += nx * d * k;
    a.z += nz * d * k;
    b.x -= nx * d * (1 - k);
    b.z -= nz * d * (1 - k);
    const wa = a.w || 0,
      wb = b.ai === 'lane' ? 0 : b.w || 0,
      bvx = b.vx || 0,
      bvz = b.vz || 0,
      vx = a.vx + wa * az - bvx - wb * bz,
      vz = a.vz - wa * ax - bvz + wb * bx,
      vn = vx * nx + vz * nz;
    if (vn >= 0) return 0;
    const ra = nx * az - nz * ax,
      rb = nx * bz - nz * bx,
      e = 0.12 + 0.14 * sat(1 + vn / 8),
      j = (-(1 + e) * vn) / (1 / ma + 1 / mb + (ra * ra) / Ia + (rb * rb) / Ib),
      tx = -nz,
      tz = nx,
      ta = tx * az - tz * ax,
      tb = tx * bz - tz * bx,
      vt = vx * tx + vz * tz,
      jt = clamp(-vt / (1 / ma + 1 / mb + (ta * ta) / Ia + (tb * tb) / Ib), -0.28 * j, 0.28 * j);
    a.vx += (nx * j + tx * jt) / ma;
    a.vz += (nz * j + tz * jt) / ma;
    a.w = clamp(wa + (ra * j + ta * jt) / Ia, -4.5, 4.5);
    b.vx = bvx - (nx * j + tx * jt) / mb;
    b.vz = bvz - (nz * j + tz * jt) / mb;
    b.w = clamp(wb - (rb * j + tb * jt) / Ib, -4.5, 4.5);
    /* thrown on its springs */ const hit = sat(-vn / 12);
    b.rv += clamp(nx * bc - nz * bs, -1, 1) * hit * 1.1;
    b.pv -= clamp(nx * bs + nz * bc, -1, 1) * hit * 0.6;
    a.rv -= clamp(nx * ac - nz * as, -1, 1) * hit * 0.8;
    a.pv += clamp(-(nx * as + nz * ac), -1, 1) * hit * 0.5;
    if (b.ai !== 'player' && b.ai !== 'chase' && b.ai !== 'rocky' && -vn > 1.0) {
      if (b.ai !== 'dyn' && b.D) b.D.wake = 0;
      b.ai = 'dyn';
      b.dt = 0;
    }
    _hit.x = nx;
    _hit.z = nz;
    return -vn;
  })(crash);
