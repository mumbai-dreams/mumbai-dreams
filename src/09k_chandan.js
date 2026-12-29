/* ============================================================
   09k  CHANDAN LANE, or what is left of it. Fifteen old houses stood here on both sides of a dead end off J S S Road; now there are sixty-four metres of
        blue tin, Gate 2 where the lane used to begin, over it a lit board that promises tomorrow to everyone, two cranes, and behind it all a field where
        you can still read the floors. The two neighbours keep the colours of the rooms that hung on their walls. The lane itself is closed in
        00ad_closedlane.js, the firm and its printed sheet are in 09h_surya.js, tools, heaps and cranes in 09i_site.js, the people in 16k_suryalife.js.
        For missions: chandanAt('gate2') and its brothers give [x, z, direction] on the map, chandanGate(0..1) swings the leaves of Gate 2
   ============================================================ */
const SCC = {
  x0: -27.2,
  x1: 37.1,
  z0: -80,
  gate: [-2.9, 2.9],
  gap: [-26.5, -25.25],
  board: { y: 5.0, hw: 6.6, h: 5.775, a: 0.64, z: 0.35 },
  post: [3.3, -2.75],
  far: [],
  m: [],
  on: false,
  gen: null,
  done: false,
  R0: 150,
  R1: 185,
  open: 0,
  leaf: [],
  solid: [],
  /* the two cranes one can see from half the city: x, z, height, how the jib hangs in the wind */ crane: [
    { x: 22.3, z: -69.5, h: 56, a: 2.5 },
    { x: -22.3, z: -44.5, h: 47, a: 0.7 },
  ],
};
/* places that somebody may want to find again: [x, z, where one looks from there], in the frame of the plot */
SCC.at = {
  gate2: [0, 1.15, PI],
  office: [31.4, -10.7, PI],
  generator: [33.4, -17.6, 0.7],
  door9: [4.4, -23.6, PI / 2],
  plate: [4.2, -25.4, PI / 2],
  board: [0, 9.5, PI],
  keys: [-8.2, 0.9, PI],
  notice: [4.7, 0.9, PI],
  gap: [-25.9, 0.9, PI],
  watch: [6.3, 0.62, 0],
  tenant: [-8.9, 1.15, PI],
  tree: [0.9, -54.6, PI],
  rig: [28.6, -41, PI],
  inside: [0, -6, PI],
};
function chandanAt(n) {
  const q = SCC.at[n],
    w = CHANDAN.w(q[0], q[1]);
  return [w[0], w[1], q[2] + CHANDAN.yaw];
}

/* ---------- room for it: the houses and the solid middle of the block behind them go ---------- */
{
  const P = CHANDAN,
    B = SCC;
  clearPlot(P.x, P.z, P.yaw, B.x0, B.z0, B.x1, 0.2, -0.6);
  const Q = [P.w(B.x0, 2), P.w(B.x1, 2), P.w(B.x1, B.z0), P.w(B.x0, B.z0)],
    I = [],
    F = [];
  MAP.infill.forEach((r, q) => {
    const x = r[0] - P.x,
      z = r[1] - P.z,
      L = x * x + z * z < 1.6e5 ? ringCut(r, Q) : [r];
    for (const k of L) {
      I.push(k);
      F.push(MAP.infF[q]);
    }
  });
  MAP.infill = I;
  MAP.infF = Uint8Array.from(F);
  const [x, z] = P.w(5, -40);
  LMK.chandan = { x, z, r: 50 };
  /* one old tree at the end of the lane, everybody sat under it; so far nobody has found the man who may sign for it */ const T =
      MAP.trees,
    w = P.w(0.9, -58),
    n0 = T.n,
    more = { x: w[0], z: w[1], t: 0, s: 1.28 };
  for (const k in T) if (T[k] && T[k].length === n0 && typeof T[k] !== 'string') T[k] = T[k].constructor.from([...T[k], more[k] ?? 0]);
  T.n = n0 + 1;
}
/* the sides of the neighbours that now look into the open: party walls, no windows */
{
  const f = streetFrontage;
  streetFrontage = function () {
    f();
    const P = CHANDAN;
    for (let i = 0; i < MAP.nb; i++) {
      if (Math.abs(MAP.bx[i] - P.x) > 60 || Math.abs(MAP.bz[i] - P.z) > 60) continue;
      const [x, z] = P.l(MAP.bx[i], MAP.bz[i]);
      if (Math.abs(z + 4) > 3) continue;
      if (Math.abs(x + 32.3) < 2) MAP.bg[i] &= ~BF.RR;
      if (Math.abs(x - 42.4) < 2) MAP.bg[i] &= ~BF.RL;
    }
  };
}

/* ---------- the ground plan: x0, x1, z0, z1 of every house; those with x < 0 had their doors to the right, the others to the left ---------- */
const SCFOOT = [
  [-18, -7, -7.2, -1.2],
  [-20, -6.5, -19.3, -7.6],
  [-16.4, -6.2, -30.7, -19.5],
  [-16.4, -5.6, -41.1, -31.1],
  [-15.2, -5.2, -51, -41.4],
  [-15, -4.8, -61.2, -51.4],
  [-15.2, -4.4, -76.8, -61.8],
  [6.3, 17.4, -9.8, -1.2],
  [5.6, 15.3, -18.7, -10.9],
  [5.6, 18.4, -28.5, -18.9],
  [5.8, 17.8, -36.3, -28.7],
  [6, 18.6, -44.5, -36.5],
  [6.4, 18.6, -56, -45],
  [6.8, 19, -65.8, -56.2],
  [7.2, 20.4, -75, -66.2],
];
const scLaneX = z => lerp(-1.35, 1.6, clamp(-z / 76, 0, 1));
/* a wall broken off at knee or shoulder height, plaster still on its inner face (local +z) */
function scStub(g, x0, z0, x1, z1, h, R, col) {
  const L = hyp(x1 - x0, z1 - z0),
    n = Math.max(3, Math.round(L / 0.75)),
    T = [];
  for (let i = 0; i <= n; i++) T.push([(L * i) / n, h * (0.22 + 0.78 * R()) * (i % n ? 1 : 0.7)]);
  g.push();
  g.sub(x0, 0, z0, Math.atan2(-(z1 - z0), x1 - x0));
  g.mat(K.brick, [0.92, 0.82, 0.74], 0.85);
  g.extrude([[0, 0], [L, 0], ...T.slice().reverse()], [], -0.14, 0.14, true);
  if (col) {
    g.mat(K.plaster, col, 0.8);
    g.extrude(
      [[0.05, 0.02], [L - 0.05, 0.02], ...T.map(([x, y]) => [clamp(x, 0.05, L - 0.05), Math.max(0.05, y * R.r(0.55, 0.92))]).reverse()],
      [],
      0.14,
      0.165,
      false,
    );
  }
  g.pop();
  if (h > 0.45) {
    const w = CHANDAN.w((x0 + x1) / 2, (z0 + z1) / 2);
    SCC.solid.push([w[0], w[1], L / 2, 0.16, CHANDAN.yaw + Math.atan2(-(z1 - z0), x1 - x0), h * 0.62 + CURB]);
  }
}
/* sheets of blue tin, none quite as high as the next, a few from another order, every fifth one an old one with rust. From afar they are flat (scTin), close by scWave lays the ridges before them */
const scSheets = (x0, x1, f) => {
  const n = Math.max(1, Math.round((x1 - x0) / 0.9));
  for (let i = 0; i < n; i++) {
    const q = hash(i * 7.7 + x0);
    f(
      lerp(x0, x1, i / n),
      lerp(x0, x1, (i + 1) / n),
      2.6 + 0.1 * hash(i * 3.1 + x0),
      i & 1,
      q < 0.1 ? [0.17, 0.44, 0.72] : q < 0.2 ? [0.05, 0.19, 0.44] : [0.07, 0.27, 0.56],
      hash(i * 5.3 + x0) < 0.2,
    );
  }
};
const scPaint = (g, c, old, m = 0.15) =>
  old
    ? g.mat(
        K.paint,
        c.map(v => v * 1.45),
        0.5,
        m,
      )
    : g.mat(K.plain, c, 0.42, m);
function scTin(g, x0, x1) {
  scSheets(x0, x1, (a, b, h, o, c, r) => {
    const z = -0.366 + o * 0.004;
    scPaint(g, c, r);
    g.quad([a, 0.05, z], [b, 0.05, z], [b, h, z], [a, h, z]);
    g.quad([b, 0.05, z - 0.012], [a, 0.05, z - 0.012], [a, h, z - 0.012], [b, h, z - 0.012]);
  });
  scZinc(g, 0.72);
  const m = Math.max(1, Math.round((x1 - x0) / 2.7));
  for (let i = 0; i <= m; i++) {
    const x = lerp(x0 + 0.06, x1 - 0.06, i / m);
    g.box(x - 0.035, 0, -0.47, x + 0.035, 2.84, -0.4, 'd');
  }
  for (const y of [0.45, 1.5, 2.45]) g.box(x0, y - 0.03, -0.415, x1, y + 0.03, -0.375, 'lr');
}
function scWave(g, x0, x1) {
  scSheets(x0, x1, (a, b, h, o, c, r) => {
    const n = 36,
      w = (b - a) / 9,
      z = -0.356 + o * 0.004,
      v = g.v;
    scPaint(g, c, r);
    for (let i = 0; i <= n; i++) {
      const t = (i / 4) * TAU,
        x = lerp(a, b, i / n),
        d = z + 0.011 * (1 - Math.cos(t)),
        s = (-0.011 * Math.sin(t) * TAU) / w,
        l = Math.sqrt(1 + s * s);
      for (const y of [0.05, h]) g.vert(x, y, d, s / l, 0, 1 / l, x, y);
    }
    for (let i = 0; i < n; i++) {
      const q = v + i * 2;
      g.tri(q, q + 2, q + 3);
      g.tri(q, q + 3, q + 1);
    }
  });
}
/* a steel cabin 2.4 m deep: door, window with a grille, cooler. Its long side looks along +z */
function scCabin(g, x, y, z, a, w, c, lit) {
  g.push();
  g.sub(x, y, z, a);
  g.mat(K.plain, c, 0.5, 0.1);
  g.box(-w / 2, 0.12, -1.22, w / 2, 2.62, 1.22, 'd');
  scZinc(g, 0.6);
  for (const s of [-w / 2, w / 2]) for (const q of [-1.22, 1.22]) g.box(s - 0.06, 0.1, q - 0.06, s + 0.06, 2.66, q + 0.06, 'd');
  for (const q of [-1.24, 1.24]) {
    g.box(-w / 2, 0.08, q - 0.05, w / 2, 0.2, q + 0.05);
    g.box(-w / 2, 2.56, q - 0.05, w / 2, 2.68, q + 0.05);
  }
  g.mat(K.plain, 0xe4e7e6, 0.4, 0.1);
  g.box(0.5, 0.14, 1.21, 1.42, 2.26, 1.255, 'b');
  g.mat(K.brass, 0xffffff, 0.3, 0.8);
  g.box(0.6, 1.12, 1.255, 0.74, 1.16, 1.31);
  if (lit) scLite(g, 0.42, 0xffe2ac);
  else g.mat(K.plain, 0x10161a, 0.15, 0.3);
  g.quad([-1.75, 1.05, 1.235], [-0.35, 1.05, 1.235], [-0.35, 2.05, 1.235], [-1.75, 2.05, 1.235]);
  g.mat(K.plain, 0xdfe3e2, 0.4, 0.1);
  for (const [p, q, r, s] of [
    [-1.83, 0.97, -0.27, 1.05],
    [-1.83, 2.05, -0.27, 2.13],
    [-1.83, 1.05, -1.75, 2.05],
    [-0.35, 1.05, -0.27, 2.05],
  ])
    g.box(p, q, 1.21, r, s, 1.27, 'b');
  scZinc(g, 0.5);
  for (let i = 1; i < 7; i++) g.box(-1.75 + i * 0.2 - 0.008, 1.05, 1.27, -1.75 + i * 0.2 + 0.008, 2.05, 1.284);
  g.mat(K.plain, 0xf0f0ec, 0.5);
  g.box(1.75, 1.5, 1.22, 2.55, 2.08, 1.52);
  g.mat(K.metal, 0x30363a, 0.6, 0.3);
  g.box(1.84, 1.56, 1.52, 2.32, 2.02, 1.532);
  g.mat(K.concrete, 0xbab2a2, 0.7);
  g.box(0.35, 0, 1.24, 1.57, 0.16, 1.75);
  g.pop();
}
/* four lamps on a trailer, looking at (tx, tz) */
function scMast(g, x, z, tx, tz) {
  scSteel(g);
  g.box(x - 0.8, 0.35, z - 0.5, x + 0.8, 0.85, z + 0.5);
  for (const s of [-0.85, 0.85]) scWheel(g, x + s, 0.3, z, 0.3, 0.16);
  g.tube(
    [
      [x, 0.85, z],
      [x, 9.2, z],
    ],
    0.07,
    6,
    0.045,
  );
  g.tube(
    [
      [x - 1.1, 9.2, z],
      [x + 1.1, 9.2, z],
    ],
    0.04,
    4,
  );
  const a = Math.atan2(tx - x, tz - z);
  for (let i = 0; i < 4; i++) {
    g.push();
    g.sub(x - 0.9 + i * 0.6, 9.4, z, a);
    g.mat(K.metal, 0x23282c, 0.5, 0.4);
    g.box(-0.24, -0.18, -0.14, 0.24, 0.2, 0.05);
    scLite(g, 1);
    g.quad([-0.2, -0.14, 0.055], [0.2, -0.14, 0.055], [0.2, 0.16, 0.055], [-0.2, 0.16, 0.055]);
    g.pop();
  }
}
/* the machine that has come to drill for the new foundations: crawler, house with cab, a mast of nineteen metres, the long square rod and its screw */
const SCRIG = { x: 28.6, z: -47, a: -0.45, h: 19 };
function scRig(g) {
  const Y = () => g.mat(K.paint, 0xe2a516, 0.45, 0.15),
    D = () => g.mat(K.metal, 0x26292b, 0.55, 0.45),
    B = () => g.mat(K.paint, 0x2f6d9e, 0.45, 0.1);
  for (const s of [-1, 1]) {
    g.push();
    g.sub(s * 1.55, 0, 0, -PI / 2);
    g.mat(K.rubber, 0x1c1c1d, 0.8);
    g.extrude(
      [
        [-1.9, 0],
        [1.9, 0],
        [2.3, 0.22],
        [2.42, 0.5],
        [2.3, 0.78],
        [1.9, 1],
        [-1.9, 1],
        [-2.3, 0.78],
        [-2.42, 0.5],
        [-2.3, 0.22],
      ],
      [],
      -0.35,
      0.35,
      true,
    );
    D();
    for (let i = 0; i < 6; i++) g.box(-1.85 + i * 0.66, 0.24, -0.37, -1.35 + i * 0.66, 0.74, 0.37, 'td');
    g.pop();
  }
  D();
  g.box(-1.3, 0.42, -1.2, 1.3, 0.95, 1.2);
  g.lathe(
    0,
    0,
    [
      [1.05, 0.95],
      [1.05, 1.22],
    ],
    18,
  );
  Y();
  g.push();
  g.sub(0, 0, 0, -PI / 2);
  g.extrude(
    [
      [-3.1, 1.25],
      [1.7, 1.25],
      [1.7, 2.2],
      [1.35, 3.0],
      [-2.7, 3.0],
      [-3.1, 2.6],
    ],
    [],
    -1.35,
    0.45,
    true,
  );
  g.pop();
  B();
  g.box(-0.46, 1.62, -3.0, 1.362, 1.98, 1.4, 'td');
  D();
  for (let i = 0; i < 6; i++) g.box(1.352, 2.15 + i * 0.11, -2.5, 1.375, 2.2 + i * 0.11, -0.8);
  /* cab */ Y();
  g.box(-1.42, 1.25, 0.1, -0.5, 1.75, 1.95);
  for (const x of [-1.42, -0.56]) for (const z of [0.1, 1.86]) g.box(x, 1.75, z, x + 0.07, 3.05, z + 0.08, 'td');
  g.box(-1.48, 3.0, 0.02, -0.46, 3.1, 2.02);
  g.mat(K.plain, 0x0d1214, 0.08, 0.3);
  g.box(-1.39, 1.75, 0.14, -0.54, 3.0, 1.91, 'td');
  /* foot, mast in lattice, head with two wheels, struts, rope */ Y();
  g.box(-0.55, 0.9, 1.6, 0.55, 1.5, 3.0);
  const H = SCRIG.h,
    z0 = 3.0,
    w = 0.42;
  D();
  for (const x of [-w, w]) for (const z of [z0, z0 + 0.7]) g.box(x - 0.055, 0.35, z - 0.055, x + 0.055, H, z + 0.055, 'd');
  Y();
  for (let i = 0; i < 15; i++) {
    const y = 0.6 + i * 1.22,
      s = i & 1 ? 1 : -1;
    g.tube(
      [
        [s * w, y, z0],
        [-s * w, y + 1.22, z0],
      ],
      0.028,
      3,
    );
    g.tube(
      [
        [-w, y, z0 + (s > 0 ? 0 : 0.7)],
        [-w, y + 1.22, z0 + (s > 0 ? 0.7 : 0)],
      ],
      0.028,
      3,
    );
    g.tube(
      [
        [w, y, z0 + (s > 0 ? 0.7 : 0)],
        [w, y + 1.22, z0 + (s > 0 ? 0 : 0.7)],
      ],
      0.028,
      3,
    );
  }
  B();
  g.box(-0.62, H, z0 - 0.3, 0.62, H + 0.75, z0 + 1.35);
  D();
  for (const z of [z0 + 0.1, z0 + 1.1]) {
    g.push();
    g.sub(0, H + 0.8, z, 0);
    g.mtx(null);
    g.box(-0.09, -0.32, -0.32, 0.09, 0.32, 0.32);
    g.pop();
  }
  g.mat(K.metal, 0xb9bfc2, 0.25, 0.85);
  for (const x of [-0.9, 0.9])
    g.tube(
      [
        [x, 2.9, -0.6],
        [x * 0.5, 11.4, z0 - 0.02],
      ],
      0.075,
      6,
    );
  g.mat(K.cable, 0x18191a, 0.6);
  g.tube(
    [
      [0.2, 3.0, -1.6],
      [0.1, H + 0.9, z0 + 0.2],
    ],
    0.018,
    3,
  );
  g.tube(
    [
      [0, H + 0.9, z0 + 1.15],
      [0, 14.9, z0 + 1.15],
    ],
    0.02,
    3,
  );
  /* rod, drive, screw with earth on it */ g.mat(K.metal, 0x8a8f90, 0.35, 0.8);
  g.box(-0.13, 2.4, z0 + 1.02, 0.13, 14.9, z0 + 1.28);
  B();
  g.box(-0.5, 3.3, z0 + 0.7, 0.5, 4.3, z0 + 1.65);
  D();
  g.lathe(
    0,
    z0 + 1.15,
    [
      [0.34, 2.9],
      [0.34, 3.3],
    ],
    12,
  );
  g.lathe(
    0,
    z0 + 1.15,
    [
      [0.1, 0.35],
      [0.1, 2.9],
    ],
    8,
  );
  g.mat(K.sand, [0.55, 0.44, 0.34], 0.95);
  {
    const b = g.v,
      n = 40;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU * 3.5,
        y = 0.45 + (i / n) * 2.0;
      g.vert(Math.sin(a) * 0.09, y, z0 + 1.15 + Math.cos(a) * 0.09, 0, 1, 0, 0, i * 0.1);
      g.vert(Math.sin(a) * 0.56, y - 0.04, z0 + 1.15 + Math.cos(a) * 0.56, 0, 1, 0, 0.5, i * 0.1);
    }
    for (let i = 0; i < n; i++) {
      const q = b + i * 2;
      g.tri(q, q + 1, q + 3);
      g.tri(q, q + 3, q + 2);
      g.tri(q, q + 3, q + 1);
      g.tri(q, q + 2, q + 3);
    }
  }
}
/* one leaf of the gate, hinge at x = 0 */
function scGateLeaf() {
  const g = new GB(900),
    w = 2.84;
  scBlue(g);
  for (const y of [0.12, 1.28, 2.42]) g.box(0, y, -0.035, w, y + 0.08, 0.035);
  for (const x of [0, w / 2 - 0.03, w - 0.07]) g.box(x, 0.12, -0.035, x + 0.07, 2.5, 0.035, 'd');
  g.mat(K.plain, [0.07, 0.27, 0.56], 0.42, 0.15);
  g.box(0.05, 0.16, -0.014, w - 0.05, 2.44, 0.014);
  for (const s of [0, PI]) {
    g.push();
    g.sub(w / 2, 1.46, Math.cos(s) * 0.05, s);
    scCrest(g, 0.72, 0);
    g.pop();
  }
  return g.geo();
}
const scgm = new THREE.Matrix4(),
  scgr = new THREE.Matrix4();
/* k = 0 shut, 1 wide open into the yard */
function chandanGate(k) {
  SCC.open = clamp(k, 0, 1);
  const P = CHANDAN;
  SCC.leaf.forEach((m, i) => {
    const [x, z] = P.w(i ? SCC.gate[1] - 0.06 : SCC.gate[0] + 0.06, -0.3),
      a = P.yaw + (i ? PI - SCC.open * 1.75 : SCC.open * 1.75);
    m.matrix.copy(scgm.makeTranslation(x, CURB, z)).multiply(scgr.makeRotationY(a));
    m.matrixWorldNeedsUpdate = true;
  });
  if (SCC.gsol !== undefined) SOLID.h[SCC.gsol] = SCC.open > 0.5 ? -9 : 2.5 + CURB;
}

/* ---------- always there: ground, floors, fence, board, cabins, the machine ---------- */
function scLaneFar() {
  const P = CHANDAN,
    B = SCC,
    g = new GB(26000).at(P.x, CURB, P.z, P.yaw),
    S = new SB(),
    R = RNG(2323),
    D = B.board;
  /* earth, darker where lorries went from the gate to the machine and where water stands */ const way = [
      [0, 0],
      [-0.2, -5],
      [9, -4.6],
      [20, -6],
      [24, -16],
      [26, -32],
      [25, -60],
    ],
    wd = (x, z) => {
      let d = 1e9;
      for (let i = 0; i + 1 < way.length; i++) {
        const [a, b] = way[i],
          u = way[i + 1][0] - a,
          v = way[i + 1][1] - b,
          t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1);
        d = Math.min(d, hyp(x - a - u * t, z - b - v * t));
      }
      return d;
    };
  {
    const nx = 26,
      nz = 32,
      b = g.v;
    g.mat(K.sand, 0xffffff, 0.92);
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = lerp(B.x0, B.x1, i / nx),
          z = lerp(B.z0, -0.42, j / nz),
          n = scNoise(x + 40, z),
          w = 1 - smooth(1.6, 4.4, wd(x, z)),
          k = (0.52 + 0.36 * n) * (1 - 0.32 * w);
        g.col = [k * lerp(0.9, 0.7, w), k * lerp(0.76, 0.6, w), k * lerp(0.62, 0.5, w)];
        g.vert(x, 0.03 + (n - 0.5) * 0.03, z, 0, 1, 0, x, z);
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = b + j * (nx + 1) + i,
          c = a + nx + 1;
        g.tri(a, c, c + 1);
        g.tri(a, c + 1, a + 1);
      }
  }
  /* the lane itself: its worn surface with holes in it, kerb stones left and right */ for (let i = 0; i < 26; i++) {
    const z0 = -0.5 - i * 2.9,
      z1 = z0 - 2.9;
    if (hash(i * 5.7) < 0.16) continue;
    const a = 3.5 + 0.35 * hash(i * 2.1),
      b = 3.5 + 0.35 * hash(i * 3.3 + 1),
      c = 3.5 + 0.35 * hash((i + 1) * 2.1),
      d = 3.5 + 0.35 * hash((i + 1) * 3.3 + 1),
      k = 0.4 + 0.1 * hash(i * 9.1);
    g.mat(K.concrete, [k, k * 0.98, k * 0.95], 0.75);
    g.quad([scLaneX(z0) - a, 0.052, z0], [scLaneX(z0) + b, 0.052, z0], [scLaneX(z1) + d, 0.052, z1], [scLaneX(z1) - c, 0.052, z1]);
    for (const s of [-1, 1])
      if (R() < 0.8) {
        g.mat(K.stone, [0.62, 0.6, 0.56], 0.7);
        const x = scLaneX(z0 - 1.4) + s * 3.98;
        g.box(x - 0.09, 0, z1 + 0.05, x + 0.09, R.r(0.1, 0.2), z0 - 0.05, 'd');
      }
  }
  /* floors: every room had its own */ const TILE = [
    [K.concrete, [0.62, 0.25, 0.19]],
    [K.stone, [0.66, 0.6, 0.5]],
    [K.paver, [0.86, 0.62, 0.52]],
    [K.concrete, [0.3, 0.44, 0.39]],
    [K.wtile, [0.62, 0.58, 0.5]],
    [K.concrete, [0.66, 0.58, 0.46]],
    [K.promen, [0.7, 0.66, 0.6]],
    [K.stone, [0.5, 0.52, 0.5]],
  ];
  SCFOOT.forEach(([x0, x1, z0, z1], h) => {
    g.mat(K.concrete, [0.58, 0.55, 0.5], 0.8);
    g.box(x0, 0, z0, x1, 0.075, z1, 'd');
    const nx = 2 + (h % 3 === 1),
      nz = z1 - z0 > 9 ? 2 : 1,
      col = SCPAST[h % 7],
      cx = lerp(x0, x1, x0 < 0 ? 0.55 : 0.45),
      door = x0 < 0 ? x1 : x0;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const a = lerp(x0, x1, i / nx) + 0.16,
          b = lerp(x0, x1, (i + 1) / nx) - 0.16,
          c = lerp(z0, z1, j / nz) + 0.16,
          d = lerp(z0, z1, (j + 1) / nz) - 0.16,
          t = TILE[(h * 3 + i * 2 + j * 5) % 8];
        g.mat(t[0], t[1], 0.7);
        g.quad([a, 0.082, d], [b, 0.082, d], [b, 0.082, c], [a, 0.082, c]);
      }
    /* what still stands of the walls: back, one side, an inner one; the step before the door */ const bk = x0 < 0 ? x0 : x1,
      flat = h === 7;
    /* the lorries drive over the first house on the right */ if (flat) return;
    if (h !== 9) {
      scStub(g, bk, x0 < 0 ? z1 - 1 : z0 + 1, bk, x0 < 0 ? z0 + 0.4 : z1 - 0.4, R.r(0.5, 1.35), R, col);
      if (R() < 0.75) scStub(g, x0 + 0.3, z0, lerp(x0, x1, R.r(0.45, 0.8)), z0, R.r(0.35, 1.1), R, col);
    }
    if (nz > 1 || R() < 0.6) scStub(g, cx, z0 + 0.2, cx, lerp(z0, z1, 0.55), R.r(0.3, 0.9), R, SCPAST[(h + 3) % 7]);
    g.mat(K.stone, [0.66, 0.62, 0.55], 0.6);
    const m = lerp(z0, z1, 0.5);
    g.box(door - (x0 < 0 ? 0 : 0.5), 0, m - 0.8, door + (x0 < 0 ? 0.5 : 0), 0.24, m + 0.8, 'd');
    /* rubble nobody has fetched yet */ for (let i = 0; i < 2; i++) {
      const r = R.r(0.8, 1.9);
      scHeap(
        g,
        R.r(x0 + 2, x1 - 2),
        R.r(z0 + 1.5, z1 - 1.5),
        r,
        r * R.r(0.28, 0.46),
        i ? K.sand : K.brick,
        i ? [0.62, 0.54, 0.45] : [0.86, 0.76, 0.68],
        R,
      );
    }
  });
  scHeap(g, -22.6, -33, 3.6, 2.1, K.brick, [0.84, 0.74, 0.66], R, 1.5);
  scHeap(g, -21.4, -58.5, 3.2, 1.7, K.sand, [0.66, 0.56, 0.46], R, 1.2);
  scHeap(g, 32.4, -66, 3.4, 1.8, K.sand, [0.52, 0.42, 0.33], R, 1.1);
  /* the fence with the gap at its far left, prints on it, the gate */ const [g0, g1] = B.gate;
  scTin(g, B.x0, B.gap[0]);
  scTin(g, B.gap[1], g0 - 0.15);
  scTin(g, g1 + 0.15, B.x1);
  g.push();
  g.sub(B.gap[1], 0, -0.4, 2.4);
  g.mat(K.paint, [0.09, 0.38, 0.8], 0.45, 0.15);
  g.quad([0, 0.05, 0], [1.15, 0.1, 0.1], [1.0, 2.5, 0.42], [0, 2.62, 0]);
  g.quad([1.15, 0.1, 0.088], [0, 0.05, -0.012], [0, 2.62, -0.012], [1.0, 2.5, 0.408]);
  g.pop();
  const face = (x, y, z, a, hw, h, c, o) => {
    const q = P.w(x, z);
    scFace(S, q[0], y + CURB, q[1], a + P.yaw, hw, h, c, Object.assign({ lamps: 0, glow: 0.22 }, o));
  };
  [
    [-21.8, 'f0'],
    [-15.4, 'f1'],
    [10.5, 'f2'],
    [16.3, 'f3'],
    [29.8, 'f0'],
  ].forEach(([x, c]) => {
    face(x, 0.26, -0.318, 0, 2.42, 2.2, c);
    scBlue(g);
    g.box(x - 2.46, 0.22, -0.345, x + 2.46, 0.26, -0.31);
    g.box(x - 2.46, 2.46, -0.345, x + 2.46, 2.5, -0.31);
  });
  face(23.0, 1.62, -0.318, 0, 2.6, 0.65, 'name');
  scBlue(g);
  for (const x of [g0 - 0.08, g1 + 0.08]) {
    g.box(x - 0.11, 0, -0.42, x + 0.11, 3.95, -0.18, 'd');
  }
  g.box(g0, 3.0, -0.36, g1, 3.12, -0.24);
  g.box(g0, 3.82, -0.36, g1, 3.94, -0.24);
  face((g0 + g1) / 2, 3.16, -0.225, 0, 2.0, 0.64, 'gate2', { glow: 0.75 });
  face((g0 + g1) / 2, 3.16, -0.375, PI, 2.0, 0.64, 'gate2');
  g.box((g0 + g1) / 2 - 2.04, 3.12, -0.365, (g0 + g1) / 2 + 2.04, 3.84, -0.235, 'fb');
  /* the board over the place where the lane began: two faces like an open book, one for each direction of the road */ for (const s of [
    -1, 1,
  ]) {
    const a = s * D.a,
      cx = s * (0.1 + Math.cos(D.a) * D.hw),
      cz = D.z - Math.sin(D.a) * D.hw;
    face(cx, D.y, cz, a, D.hw, D.h, 'big', { lamps: 4, glow: 0.95 });
    g.push();
    g.sub(cx, D.y, cz, a);
    scFrame(g, D.hw, D.h, true);
    scLamps(g, D.hw, D.h, 4);
    scWalk(g, D.hw, 6);
    g.push();
    g.sub(0, D.h + 0.1, -0.1);
    scCrest(g, 1.9, 0.08);
    g.pop();
    g.pop();
    const ex = s * (Math.cos(D.a) * D.hw * 1.84),
      ez = D.z - Math.sin(D.a) * D.hw * 1.84 - 0.5,
      [px, pz] = [s * B.post[0], B.post[1]];
    scBlue(g);
    for (const [x, z] of [
      [ex, ez],
      [px, pz],
    ])
      g.lathe(
        x,
        z,
        [
          [0.42, 0],
          [0.42, 0.4],
          [0.24, 0.5],
          [0.22, D.y + D.h * 0.9],
        ],
        12,
      );
    for (const [y, r] of [
      [D.y - 0.3, 0.1],
      [D.y + D.h * 0.7, 0.08],
    ])
      g.tube(
        [
          [0, y, D.z - 0.45],
          [px, y, pz],
          [ex, y, ez],
        ],
        r,
        5,
      );
    g.tube(
      [
        [px, 0.6, pz],
        [ex, D.y - 0.3, ez],
      ],
      0.06,
      4,
    );
  }
  scCabin(g, 30.4, 0, -13.4, 0, 6, [0.07, 0.25, 0.5], true);
  scCabin(g, 30.4, 2.62, -13.4, 0, 6, [0.62, 0.64, 0.65], false);
  face(30.4, 2.3, -12.09, 0, 1.0, 0.32, 'office', { glow: 0.45 });
  {
    const q = SCRIG;
    g.push();
    g.sub(q.x, 0.02, q.z, q.a);
    scRig(g);
    g.pop();
  }
  for (const q of B.crane) scCraneMast(g, q.x, q.z, q.h);
  const add = (geo, mat, n, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.userData.lm = 'chandan far ' + n;
    onceOnGPU(geo);
    scene.add(m);
    B.far.push(m);
    return m;
  };
  for (const q of B.crane) {
    q.top = add(SCK.grp.geometry, MAT.kit, 'crane');
    q.hook = add(SCK.hook.geometry, MAT.kit, 'hook');
  }
  add(g.geo(), MAT.kit, 'plot');
  add(S.geo(), SCW.print, 'prints', false);
  {
    const q = scGateLeaf();
    for (let i = 0; i < 2; i++) B.leaf.push(add(q, MAT.kit, 'gate leaf'));
    chandanGate(0);
  }
}

/* nobody works on them yet: they turn slowly with the wind, the hook hangs high */
const scmq = new THREE.Matrix4(),
  scrq = new THREE.Matrix4();
function chandanCranes(t) {
  for (let i = 0; i < SCC.crane.length; i++) {
    const q = SCC.crane[i];
    if (!q.top) continue;
    const [x, z] = CHANDAN.w(q.x, q.z),
      a = CHANDAN.yaw + q.a + 0.2 * Math.sin(t * 0.041 + i * 2.3) + 0.06 * Math.sin(t * 0.11 + i),
      y = q.h + CURB;
    scrq.makeRotationY(a);
    q.top.matrix.copy(scmq.makeTranslation(x, y, z)).multiply(scrq);
    q.top.matrixWorldNeedsUpdate = true;
    if (q.lamp) {
      q.lamp.matrix.copy(q.top.matrix);
      q.lamp.matrixWorldNeedsUpdate = true;
    }
    const l = 17 + i * 6;
    q.hook.matrix.copy(scmq.makeTranslation(x + Math.sin(a) * l, y + 1.5 - 8 - i * 3, z + Math.cos(a) * l)).multiply(scrq);
    q.hook.matrixWorldNeedsUpdate = true;
  }
}

/* ============================================================ near: made in slices when you come within a hundred and fifty metres ============================================================ */
/* room nine of Meher Mansion: one piece of wall with a door in it, and nothing behind. The frame looks at the lane */
function scRoomNine(g, R) {
  const out = [
    [-2.5, 0],
    [-0.56, 0],
    [-0.56, 2.12],
    [0.56, 2.12],
    [0.56, 0],
    [2.9, 0],
    [2.9, 1.5],
    [2.45, 1.75],
    [2.2, 2.55],
    [1.5, 2.45],
    [1.1, 3.05],
    [0.2, 3.2],
    [-0.5, 2.95],
    [-1.1, 3.0],
    [-1.5, 2.3],
    [-2.1, 2.2],
    [-2.5, 1.35],
  ];
  g.mat(K.brick, [0.9, 0.8, 0.72], 0.85);
  g.extrude(out, [], -0.17, 0.15, true);
  /* outside: ochre distemper, inside: the blue of the room, a darker dado, a shelf in the wall, a nail with a calendar nobody has turned */ const skin =
    (z0, z1, k, c) => {
      g.mat(K.plaster, c, 0.8);
      g.extrude(
        out.map(([x, y]) => [
          x > -0.6 && x < 0.6 && y < 2.2 ? x : clamp(x * k, -2.5, 2.9),
          y < 0.1 || y === 2.12 ? y : y - 0.07 - 0.16 * hash(x * 7.3 + y),
        ]),
        [],
        z0,
        z1,
        true,
      );
    };
  skin(0.15, 0.172, 0.985, [0.88, 0.7, 0.42]);
  skin(-0.195, -0.17, 0.98, [0.52, 0.7, 0.78]);
  g.mat(K.plaster, [0.26, 0.4, 0.46], 0.7);
  g.quad([-0.62, 0.06, -0.2], [-2.4, 0.06, -0.2], [-2.4, 1.0, -0.2], [-0.62, 1.0, -0.2]);
  g.quad([2.75, 0.06, -0.2], [0.62, 0.06, -0.2], [0.62, 1.05, -0.2], [2.75, 1.05, -0.2]);
  g.mat(K.plaster, [0.22, 0.3, 0.33], 0.9);
  g.quad([1.9, 1.3, -0.202], [1.2, 1.3, -0.202], [1.2, 1.95, -0.202], [1.9, 1.95, -0.202]);
  g.mat(K.timber, 0x7a5436, 0.6);
  g.box(1.14, 1.25, -0.34, 1.96, 1.3, -0.17);
  g.mat(K.brass, 0xffffff, 0.3, 0.8);
  g.lathe(
    1.42,
    -0.26,
    [
      [0.05, 1.3],
      [0.07, 1.33],
      [0.06, 1.42],
      [0.08, 1.45],
      [0.075, 1.45],
      [0.05, 1.42],
    ],
    10,
  );
  g.mat(K.print, 0xffffff, 0.6);
  g.quad([-1.02, 1.45, -0.204], [-1.42, 1.45, -0.204], [-1.42, 2.0, -0.204], [-1.02, 2.0, -0.204]);
  /* the door: frame, two steps, one leaf, green, still on its hinges and half open */ const T = () =>
    g.mat(K.paint, [0.1, 0.34, 0.23], 0.5);
  T();
  g.box(-0.58, 0, -0.12, -0.48, 2.1, 0.2, 'd');
  g.box(0.48, 0, -0.12, 0.58, 2.1, 0.2, 'd');
  g.box(-0.58, 2.02, -0.12, 0.58, 2.12, 0.2);
  g.push();
  g.sub(-0.47, 0.03, 0.02, -2.05 + PI);
  g.box(0, 0, -0.022, 0.93, 1.98, 0.022);
  g.mat(K.paint, [0.07, 0.25, 0.17], 0.55);
  for (const [a, b, c, d] of [
    [0.1, 0.12, 0.42, 0.85],
    [0.51, 0.12, 0.83, 0.85],
    [0.1, 1.0, 0.42, 1.86],
    [0.51, 1.0, 0.83, 1.86],
  ])
    for (const z of [-0.028, 0.022]) g.box(a, b, z, c, d, z + 0.006);
  g.mat(K.brass, 0xffffff, 0.3, 0.8);
  g.box(0.84, 0.92, -0.05, 0.88, 1.1, 0.05);
  g.pop();
  g.mat(K.stone, [0.66, 0.62, 0.55], 0.6);
  g.box(-0.95, 0, 0.15, 0.95, 0.16, 0.95, 'd');
  g.box(-0.75, 0.16, 0.15, 0.75, 0.3, 0.55, 'd');
  /* chips and dust at its foot, a pair of slippers */ scHeap(g, -2.0, 0.3, 0.8, 0.28, K.brick, [0.84, 0.74, 0.66], R);
  scHeap(g, 2.2, -0.5, 0.9, 0.34, K.plaster, [0.6, 0.7, 0.74], R);
  g.mat(K.leather, 0x4a2f1e, 0.7);
  for (const s of [-0.09, 0.07]) {
    g.box(0.3 + s, 0.3, 0.22, 0.38 + s, 0.325, 0.46);
    g.tube(
      [
        [0.3 + s, 0.33, 0.34],
        [0.34 + s, 0.37, 0.32],
        [0.38 + s, 0.33, 0.34],
      ],
      0.01,
      3,
    );
  }
}
function* scLaneFine(add) {
  const P = CHANDAN,
    B = SCC,
    R = RNG(909),
    S = new SB(),
    mk = n => new GB(n).at(P.x, CURB, P.z, P.yaw),
    face = (x, y, z, a, hw, h, c, o) => {
      const q = P.w(x, z);
      scFace(S, q[0], y + CURB, q[1], a + P.yaw, hw, h, c, Object.assign({ lamps: 0, glow: 0.16 }, o));
    };
  let g = mk(30000);
  const fl = (a, h, n) => Array.from({ length: n }, (_, i) => (i ? a + (i - 1) * h : 0)),
    wall = (x, z, a, w, Y, top) => {
      g.push();
      g.sub(x, 0, z, a);
      scGhost(g, w, Y, top, R);
      g.pop();
    };
  /* the walls of the two neighbours, and the beams that keep them from following the others */ wall(
    -27.22,
    -0.1,
    PI / 2,
    12.4,
    fl(3.6, 3.05, 5),
    16.3,
  );
  yield 0;
  wall(37.02, -12.6, -PI / 2, 12.7, fl(3.9, 3.1, 4), 13.8);
  g.mat(K.timber, 0x9a7a54, 0.7);
  for (const [x, s] of [
    [-27.0, 1],
    [36.8, -1],
  ])
    for (const z of [-3.4, -9.6]) {
      g.tube(
        [
          [x + s * 4.2, 0, z],
          [x + s * 0.1, 7.4, z],
        ],
        0.13,
        6,
      );
      g.tube(
        [
          [x + s * 2.6, 0, z],
          [x + s * 0.1, 4.0, z],
        ],
        0.11,
        6,
      );
      g.box(x + s * 0.02 - 0.06, 3.2, z - 0.16, x + s * 0.02 + 0.06, 7.9, z + 0.16);
      g.box(x + s * 4.2 - 0.3, 0, z - 0.3, x + s * 4.2 + 0.3, 0.16, z + 0.3, 'd');
    }
  add(g, 'party walls');
  yield 0;
  g = mk(20000);
  scWave(g, B.x0, B.gap[0]);
  scWave(g, B.gap[1], B.gate[0] - 0.15);
  yield 0;
  scWave(g, B.gate[1] + 0.15, B.x1);
  add(g, 'tin');
  yield 0;
  g = mk(40000);
  /* ---- the fence close by: concrete feet and braces behind, a lamp every seven metres, the post of the old street plate, thirty-six keys on thirty-six nails ---- */
  {
    const seg = [
      [B.x0, B.gap[0]],
      [B.gap[1], B.gate[0] - 0.15],
      [B.gate[1] + 0.15, B.x1],
    ];
    for (const [a, b] of seg) {
      const m = Math.max(1, Math.round((b - a) / 2.7));
      for (let i = 0; i <= m; i++) {
        const x = lerp(a + 0.06, b - 0.06, i / m);
        g.mat(K.concrete, 0xbdb5a6, 0.7);
        g.box(x - 0.22, 0, -1.75, x + 0.22, 0.34, -0.42, 'd');
        scZinc(g, 0.7);
        g.tube(
          [
            [x, 2.3, -0.44],
            [x, 0.34, -1.6],
          ],
          0.026,
          4,
        );
      }
      yield 0;
      g.mat(K.metal, 0x3a3d40, 0.4, 0.7);
      for (let i = 0; i < (b - a) / 0.45; i++)
        for (const y of [0.45, 1.5, 2.45]) {
          const x = a + 0.2 + i * 0.45;
          if (x > b - 0.1) continue;
          g.box(x - 0.012, y - 0.012, -0.346, x + 0.012, y + 0.012, -0.325, 'b');
        }
      yield 0;
    }
    for (let i = 0; i < 9; i++) {
      const x = -23.5 + i * 7.3;
      if (x > B.gate[0] - 0.6 && x < B.gate[1] + 0.6) continue;
      g.mat(K.plastic, 0x2a2c2e, 0.5);
      g.box(x - 0.07, 2.72, -0.46, x + 0.07, 2.8, -0.32);
      scLite(g, 0.8, 0xff4a22);
      g.ball(x, 2.84, -0.39, 0.065, 0.075, 7, 4, null, -0.6);
    }
  }
  yield 0;
  {
    const x = -4.5,
      z = 0.35;
    g.mat(K.metal, 0x2c3034, 0.55, 0.4);
    g.lathe(
      x,
      z,
      [
        [0.09, 0],
        [0.09, 0.3],
        [0.045, 0.36],
        [0.04, 2.75],
        [0.06, 2.78],
        [0.01, 2.9],
      ],
      8,
    );
    face(x, 2.15, z + 0.06, 0, 0.86, 0.252 * 2, 'lane');
    face(x, 2.15, z - 0.06, PI, 0.86, 0.504, 'lane');
    g.mat(K.metal, 0x3a3f44, 0.5, 0.5);
    g.box(x - 0.88, 2.13, z - 0.05, x + 0.88, 2.67, z + 0.05, 'fb');
  }
  for (let i = 0; i < 36; i++) {
    const x = -9.5 + (i % 9) * 0.33 + R.r(-0.05, 0.05),
      y = 1.95 - ((i / 9) | 0) * 0.26 + R.r(-0.03, 0.03),
      z = -0.3;
    g.mat(K.metal, 0x55585a, 0.4, 0.8);
    g.box(x - 0.006, y - 0.006, -0.33, x + 0.006, y + 0.006, z + 0.03);
    g.mat(i % 3 ? K.brass : K.metal, i % 3 ? 0xffffff : 0x8d8f90, 0.35, 0.8);
    const l = R.r(0.055, 0.085),
      a = R.r(-0.2, 0.2),
      c = Math.cos(a),
      s = Math.sin(a),
      q = (u, v) => [x + u * c + v * s, y - v * c + u * s, z + 0.012];
    g.tube([q(0, 0), q(0.018, 0.02), q(0, 0.042), q(-0.018, 0.02), q(0, 0)], 0.0045, 3);
    g.tube([q(0, 0.042), q(0, 0.042 + l)], 0.0045, 3);
    g.quad(q(0, 0.036 + l), q(0.02, 0.036 + l), q(0.02, 0.018 + l), q(0, 0.018 + l));
    g.mat(K.cotton, i % 4 ? 0xefe8d4 : 0xe2c98a, 0.8);
    const w = 0.021,
      y1 = y - 0.075 - l;
    g.quad(
      [x + 0.012 - w, y1 - 0.07, z + 0.016],
      [x + 0.012 + w, y1 - 0.07, z + 0.016],
      [x + 0.012 + w, y1, z + 0.016],
      [x + 0.012 - w, y1, z + 0.016],
    );
  }
  g.mat(K.flower, 0xffffff, 0.7);
  for (let i = 0; i < 24; i++) {
    const u = i / 23;
    g.mat(K.cotton, i % 5 ? 0xd8841c : 0xe8d9b0, 0.9);
    g.ball(-9.65 + u * 2.95, 2.33 - 0.42 * Math.sin(u * PI) + 0.02 * (i & 1), -0.27, 0.038, 0.034, 6, 3, null, -0.9);
  }
  yield 0;
  /* the notice, on a board of its own beside the gate; the watchman's chair, his flask, his bag on a nail; chain and lock */ {
    const x = 4.7;
    face(x, 1.12, -0.29, 0, 0.62, 0.93, 'notice');
    g.mat(K.timber, 0x6a4a30, 0.6);
    for (const [a, b, c, d] of [
      [-0.68, 1.06, 0.68, 1.12],
      [-0.68, 2.05, 0.68, 2.11],
      [-0.68, 1.12, -0.62, 2.05],
      [0.62, 1.12, 0.68, 2.05],
    ])
      g.box(x + a, b, -0.33, x + c, d, -0.27, 'b');
  }
  {
    const [x, z] = B.at.watch;
    g.mat(K.plastic, 0x9c2f26, 0.45);
    g.box(x - 0.22, 0.42, z - 0.22, x + 0.22, 0.46, z + 0.22);
    for (const a of [-0.19, 0.19])
      for (const b of [-0.19, 0.19]) g.box(x + a - 0.02, 0, z + b - 0.02, x + a + 0.02, 0.42, z + b + 0.02, 'td');
    g.sheet(
      5,
      4,
      (u, v) => [x + (u - 0.5) * 0.46, 0.92 - v * 0.48, z - 0.21 - 0.05 * Math.sin(u * PI) - 0.06 * (1 - v)],
      (u, v) => [u * 0.46, v * 0.48],
      { back: 1 },
    );
    for (const s of [-0.23, 0.23])
      g.tube(
        [
          [x + s, 0.74, z - 0.22],
          [x + s, 0.66, z + 0.18],
          [x + s * 0.9, 0.42, z + 0.19],
        ],
        0.018,
        4,
      );
    g.mat(K.metal, [0.55, 0.6, 0.62], 0.25, 0.9);
    g.lathe(
      x + 0.42,
      z + 0.02,
      [
        [0.045, 0],
        [0.045, 0.22],
        [0.03, 0.25],
        [0.035, 0.3],
        [0.01, 0.31],
      ],
      9,
    );
    g.mat(K.canvas, 0x5a6a4a, 0.85);
    g.box(x + 0.55, 1.02, -0.32, x + 0.86, 1.36, -0.22);
    g.tube(
      [
        [x + 0.58, 1.36, -0.27],
        [x + 0.7, 1.72, -0.3],
        [x + 0.83, 1.36, -0.27],
      ],
      0.012,
      3,
    );
  }
  {
    const x = (B.gate[0] + B.gate[1]) / 2;
    g.mat(K.metal, [0.62, 0.63, 0.64], 0.35, 0.9);
    for (let i = 0; i < 9; i++) {
      const u = i / 8,
        y = 1.3 - 0.17 * Math.sin(u * PI);
      g.box(x - 0.17 + u * 0.34 - 0.022, y - 0.012, -0.245, x - 0.17 + u * 0.34 + 0.022, y + 0.012, -0.225);
    }
    g.mat(K.brass, 0xffffff, 0.35, 0.8);
    g.box(x - 0.045, 1.02, -0.25, x + 0.045, 1.12, -0.21);
  }
  for (const s of [B.gate[0] - 0.08, B.gate[1] + 0.08]) {
    scZinc(g, 0.5);
    g.tube(
      [
        [s, 3.95, -0.28],
        [s, 4.25, 0.15],
        [s, 4.2, 0.55],
      ],
      0.025,
      4,
    );
    g.mat(K.metal, 0x23282c, 0.5, 0.4);
    g.box(s - 0.15, 4.06, 0.42, s + 0.15, 4.18, 0.74);
    scLite(g, 0.9);
    g.quad([s - 0.12, 4.055, 0.45], [s + 0.12, 4.055, 0.45], [s + 0.12, 4.055, 0.71], [s - 0.12, 4.055, 0.71]);
  }
  yield 0;
  add(g, 'fence');
  yield 0;
  g = mk(50000);
  /* ---- what the houses left behind: door nine, tiled floors, five steps of a stair, a bath corner in blue tiles, doors in a row for the man who buys doors ---- */
  g.push();
  g.sub(5.62, 0.02, -23.6, -PI / 2);
  scRoomNine(g, R);
  g.pop();
  face(5.38, 2.2, -23.6, -PI / 2, 0.17, 0.345, 'room9');
  face(5.4, 1.58, -25.1, -PI / 2, 0.74, 0.434, 'plate');
  g.mat(K.metal, 0x55585a, 0.5, 0.6);
  for (const s of [-0.68, 0.68]) for (const y of [1.62, 1.97]) g.box(5.36, y - 0.012, -25.1 + s - 0.012, 5.4, y + 0.012, -25.1 + s + 0.012);
  yield 0;
  for (const [x0, z1, nx, nz, a, b, r] of [
    [9.4, -19.4, 11, 13, 0xd8cdb4, 0x7a2f28, 0.3],
    [-17.6, -8.4, 12, 11, 0xe2dccb, 0x2f4f5a, 0.3],
    [-15.8, -20.4, 13, 9, 0xc9b088, 0x4a2a22, 0.3],
    [6.6, -46.2, 12, 10, 0xd9d6c8, 0x3a5a48, 0.3],
  ]) {
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        if (hash(i * 3.7 + j * 11.3 + x0) < 0.13) continue;
        const x = x0 + i * r,
          z = z1 - j * r,
          k = 0.82 + 0.18 * hash(i + j * 7.7),
          q = srgb((i + j) & 1 ? a : b),
          e = R.r(-0.004, 0.006);
        g.mat(K.ceramic, [q[0] * k, q[1] * k, q[2] * k], 0.4);
        g.quad(
          [x + 0.006, 0.092 + e, z - 0.006],
          [x + r - 0.006, 0.092, z - 0.006],
          [x + r - 0.006, 0.092 + e, z - r + 0.006],
          [x + 0.006, 0.092, z - r + 0.006],
        );
      }
    yield 0;
  }
  {
    const x = -14.6,
      z = -13.6;
    g.mat(K.stone, [0.62, 0.58, 0.52], 0.7);
    for (let i = 0; i < 6; i++)
      g.box(x + i * 0.3, 0, z - 0.65, x + i * 0.3 + 0.32, 0.19 * (i + 1), z + 0.65 - (i > 3 ? 0.3 * R() : 0), 'd');
    scRust(g);
    for (let i = 0; i < 5; i++)
      g.tube(
        [
          [x + 1.8, 0.9 + R.r(-0.2, 0.1), z - 0.5 + i * 0.24],
          [x + 2.2 + R.r(0, 0.3), 0.9 + R.r(-0.1, 0.3), z - 0.5 + i * 0.24 + R.r(-0.1, 0.1)],
        ],
        0.009,
        3,
      );
    g.mat(K.paint, [0.1, 0.34, 0.23], 0.6);
    g.tube(
      [
        [x, 0.85, z + 0.6],
        [x + 1.75, 1.95, z + 0.6],
      ],
      0.035,
      5,
    );
    for (let i = 0; i < 6; i++)
      g.tube(
        [
          [x + 0.14 + i * 0.3, 0.19 * (i + 1), z + 0.6],
          [x + 0.14 + i * 0.3, 0.94 + i * 0.188, z + 0.6],
        ],
        0.014,
        4,
      );
  }
  {
    /* corner with tiles, a tap, half a basin */ g.push();
    g.sub(-14.2, 0.08, -28.6, 0.35);
    g.mat(K.brick, [0.9, 0.8, 0.72], 0.85);
    g.extrude(
      [
        [0, 0],
        [2.3, 0],
        [2.3, 0.9],
        [1.7, 1.5],
        [0.9, 1.9],
        [0, 2.1],
      ],
      [],
      -0.2,
      0,
      true,
    );
    g.box(-0.2, 0, -0.2, 0, 1.7, 1.6, 'd');
    g.mat(K.wtile, [0.46, 0.68, 0.8], 0.2);
    g.extrude(
      [
        [0.0, 0.02],
        [2.2, 0.02],
        [2.15, 0.8],
        [1.6, 1.38],
        [0.9, 1.55],
        [0, 1.6],
      ],
      [],
      0,
      0.018,
      false,
    );
    g.quad([0.012, 0.02, 1.5], [0.012, 0.02, 0], [0.012, 1.6, 0], [0.012, 1.3, 1.5]);
    g.mat(K.ceramic, 0xf2f2ec, 0.15);
    g.sheet(
      8,
      4,
      (u, v) => {
        const a = u * PI;
        return [1.15 - Math.cos(a) * 0.27 * (1 - v * 0.45), 0.82 - v * 0.17, 0.02 + Math.sin(a) * 0.36 * (1 - v * 0.45)];
      },
      (u, v) => [u, v],
      { back: 1 },
    );
    g.mat(K.brass, 0xffffff, 0.3, 0.8);
    g.tube(
      [
        [1.15, 1.12, 0.01],
        [1.15, 1.13, 0.12],
        [1.15, 1.06, 0.15],
      ],
      0.014,
      6,
    );
    g.pop();
  }
  yield 0;
  {
    const C = [
      [0.16, 0.36, 0.27],
      [0.48, 0.18, 0.14],
      [0.3, 0.42, 0.55],
      [0.72, 0.58, 0.3],
      [0.36, 0.24, 0.16],
      [0.2, 0.44, 0.46],
      [0.62, 0.6, 0.54],
      [0.34, 0.16, 0.2],
      [0.18, 0.28, 0.44],
    ];
    for (let i = 0; i < 9; i++) {
      g.push();
      g.sub(-27.24 + (i % 3) * 0.02, 0, -15.6 - i * 0.98, PI / 2);
      g.mtx(null);
      const c = C[i],
        h = R.r(1.9, 2.1),
        w = R.r(0.82, 0.92),
        t = 0.42 + R.r(-0.05, 0.05),
        lean = (x, y, z) => [x, y * Math.cos(0.2) + 0.02, z + 0.55 - y * Math.sin(0.2)];
      const bx = (x0, y0, x1, y1, z0, z1, k) => {
        g.mat(K.paint, [c[0] * k, c[1] * k, c[2] * k], 0.6);
        g.quad(lean(x0, y0, z1), lean(x1, y0, z1), lean(x1, y1, z1), lean(x0, y1, z1));
        g.quad(lean(x1, y0, z1), lean(x1, y0, z0), lean(x1, y1, z0), lean(x1, y1, z1));
        g.quad(lean(x0, y0, z0), lean(x0, y0, z1), lean(x0, y1, z1), lean(x0, y1, z0));
        g.quad(lean(x0, y1, z1), lean(x1, y1, z1), lean(x1, y1, z0), lean(x0, y1, z0));
      };
      bx(0, 0, w, h, 0, 0.045, 1);
      for (const [a, b, p, q] of [
        [0.1, 0.12, 0.46, 0.42],
        [0.54, 0.12, 0.9, 0.42],
        [0.1, 0.5, 0.46, 0.92],
        [0.54, 0.5, 0.9, 0.92],
      ])
        bx(w * a, h * b, w * p, h * q, 0.045, 0.056, 0.74);
      g.pop();
    }
  }
  /* window frames, a drum of water, roof tiles in rows, cleaned bricks, old teak beams */ yield 0;
  for (let i = 0; i < 6; i++) {
    g.push();
    g.sub(-27.1 + i * 0.1, 0, -25.8 + 0.05 * (i % 3), PI / 2);
    g.mat(K.paint, i & 1 ? [0.34, 0.24, 0.17] : [0.18, 0.38, 0.34], 0.6);
    for (const [a, b, c, d] of [
      [0, 0.02, 1.1, 0.1],
      [0, 1.24, 1.1, 1.32],
      [0, 0.1, 0.08, 1.24],
      [1.02, 0.1, 1.1, 1.24],
      [0.51, 0.1, 0.59, 1.24],
    ])
      g.box(a, b, -0.03, c, d, 0.03);
    g.pop();
  }
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 16; i++) {
      g.mat(K.tile, [0.92 + R.r(-0.1, 0.05), 0.84, 0.78], 0.7);
      g.box(-23.6 + i * 0.13, r * 0.21, -16.5 + R.r(-0.01, 0.01), -23.6 + i * 0.13 + 0.045, r * 0.21 + 0.2, -16.12, 'd');
    }
  yield 0;
  for (const [x, z, a, n, h] of [
    [21.6, -24.6, 0.1, 6, 8],
    [-23.4, -21.6, 1.5, 5, 6],
  ]) {
    g.push();
    g.sub(x, 0, z, a);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < n; i++) {
        if (j === h - 1 && R() < 0.45) continue;
        g.mat(K.brick, [0.95 + R.r(-0.12, 0.06), 0.82 + R.r(-0.1, 0.05), 0.74], 0.8);
        g.box(
          -n * 0.25 + i * 0.5,
          j * 0.16,
          -0.5 + R.r(-0.02, 0.02),
          -n * 0.25 + i * 0.5 + 0.49,
          j * 0.16 + 0.155,
          0.5 + R.r(-0.02, 0.02),
          'd',
        );
      }
    g.pop();
  }
  g.mat(K.timber, 0x5e3f28, 0.7);
  for (let i = 0; i < 11; i++) {
    const a = R.r(-0.05, 0.05),
      y = i < 5 ? 0.1 : i < 9 ? 0.32 : 0.54,
      x = -21.6 + (i < 5 ? i * 0.34 : i < 9 ? (i - 5) * 0.34 + 0.16 : (i - 9) * 0.36 + 0.3);
    g.push();
    g.sub(x, y - 0.1, -51, a);
    g.box(-0.11, 0, -2.4, 0.11, 0.21, 2.4);
    g.pop();
  }
  add(g, 'remains');
  yield 0;
  g = mk(50000);
  /* ---- machines: digger, generator with its cable to the lamps, steel tubes for the holes, bars, sacks ---- */
  g.push();
  g.sub(-9.6, 0.1, -46.4, 0.7);
  scDigger(g);
  g.pop();
  yield 0;
  scMast(g, 19.4, -30, 4, -34);
  scMast(g, -22.6, -68, 2, -50);
  yield 0;
  {
    const [x, z] = [35.4, -17.4];
    g.push();
    g.sub(x, 0, z, PI / 2);
    scSteel(g, 0x2f7f5a);
    g.box(-1.1, 0.2, -0.7, 1.1, 1.7, 0.7);
    g.mat(K.metal, 0x1c2022, 0.6, 0.4);
    for (let i = 0; i < 7; i++) {
      g.box(1.1, 0.5 + i * 0.14, -0.5, 1.13, 0.57 + i * 0.14, 0.5);
      g.box(-0.9, 0.5 + i * 0.14, -0.73, 0.1, 0.57 + i * 0.14, -0.7);
    }
    for (const q of [-0.6, 0.6]) g.box(-1.3, 0.06, q - 0.07, 1.3, 0.2, q + 0.07);
    g.mat(K.plain, 0xe9e6da, 0.4);
    g.box(0.35, 1.0, -0.73, 0.95, 1.45, -0.7);
    scSteel(g, 0x2f7f5a);
    g.tube(
      [
        [-0.6, 1.7, 0],
        [-0.6, 2.3, 0],
        [-0.8, 2.45, 0],
      ],
      0.06,
      6,
    );
    g.pop();
    g.mat(K.cable, 0x18191a, 0.6);
    g.tube(
      [
        [x - 0.5, 0.4, z - 1.1],
        [x - 2, 0.06, z - 2.4],
        [28, 0.05, -23],
        [21, 0.05, -28.6],
        [19.6, 0.4, -29.8],
      ],
      0.028,
      5,
    );
    g.tube(
      [
        [x - 0.4, 0.4, z + 0.9],
        [34.4, 0.06, -15.4],
        [33.6, 0.06, -14.2],
        [33.44, 0.7, -13.6],
      ],
      0.028,
      5,
    );
    g.mat(K.plain, [0.05, 0.045, 0.04], 0.3, 0.1);
    g.disc(x - 0.9, 0.045, z + 0.4, 0.55, 12);
  }
  for (let i = 0; i < 6; i++) {
    const y = i < 3 ? 0.42 : i < 5 ? 1.12 : 1.82,
      x = 33.4 + (i < 3 ? i * 0.82 : i < 5 ? (i - 3) * 0.82 + 0.41 : 0.82),
      ze = -58,
      zf = -52;
    scRust(g, 1.1);
    const n = 14,
      b = g.v;
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * TAU,
        s = Math.sin(a),
        c = Math.cos(a);
      g.vert(x + s * 0.4, y + c * 0.4, ze, s, c, 0, k * 0.18, 0);
      g.vert(x + s * 0.4, y + c * 0.4, zf, s, c, 0, k * 0.18, 6);
      g.vert(x + s * 0.385, y + c * 0.385, ze, -s, -c, 0, k * 0.18, 0);
      g.vert(x + s * 0.385, y + c * 0.385, zf, -s, -c, 0, k * 0.18, 6);
    }
    for (let k = 0; k < n; k++) {
      const q = b + k * 4;
      g.tri(q, q + 1, q + 5);
      g.tri(q, q + 5, q + 4);
      g.tri(q + 2, q + 7, q + 3);
      g.tri(q + 2, q + 6, q + 7);
    }
  }
  scBars(g, 32.4, -28, 1.5, 9, 26, R, 0.018);
  scBags(g, 34.6, -24.2, 1.5, 4, 5, R);
  yield 0;
  for (const [x, z, r, k] of [
    [22.2, -18, 1.5, 1],
    [26.4, -34, 1.9, 1.4],
    [1.0, -30, 1.1, 1.8],
    [-18.6, -46, 1.3, 1],
  ]) {
    g.mat(K.plain, [0.13, 0.15, 0.15], 0.05, 0.1);
    const b = g.v,
      n = 16,
      c = g.vert(x, 0.062, z, 0, 1, 0, 0, 0);
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        q = r * (1 + 0.22 * Math.sin(a * 3 + x) + 0.12 * Math.sin(a * 5 + z));
      g.vert(x + Math.sin(a) * q, 0.062, z + Math.cos(a) * q * k, 0, 1, 0, Math.sin(a) * q, Math.cos(a) * q);
    }
    for (let i = 0; i < n; i++) g.tri(c, c + 1 + i, c + 2 + i);
  }
  /* a round seat of stone about the tree, swept clean */ {
    const [x, z] = [0.9, -58];
    g.mat(K.stone, [0.7, 0.66, 0.58], 0.6);
    g.lathe(
      x,
      z,
      [
        [2.35, 0],
        [2.35, 0.42],
        [2.42, 0.44],
        [2.42, 0.52],
        [1.85, 0.52],
        [1.85, 0.4],
      ],
      24,
    );
    g.mat(K.sand, [0.42, 0.33, 0.25], 0.95);
    g.disc(x, 0.42, z, 1.86, 20);
  }
  add(g, 'machines');
  {
    const m = new THREE.Mesh(S.geo(), SCW.print);
    m.castShadow = false;
    m.userData.lm = 'chandan near prints';
    add(m);
  }
  yield 0;
}
function scLaneAdd(q, n) {
  if (q instanceof GB) {
    if (!q.v) return;
    const m = new THREE.Mesh(q.geo(), MAT.kit);
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'chandan near ' + n;
    q = m;
  }
  if (q.geometry.index) onceOnGPU(q.geometry);
  q.matrixAutoUpdate = false;
  q.visible = SCC.on;
  scene.add(q);
  SCC.m.push(q);
}

/* ---------- solid for walkers, cars, rotor blades ---------- */
function scLaneSolids() {
  const P = CHANDAN,
    B = SCC,
    add = (x0, z0, x1, z1, h, a = 0) => {
      const [x, z] = P.w((x0 + x1) / 2, (z0 + z1) / 2);
      return addSolid(x, z, Math.abs(x1 - x0) / 2, Math.abs(z1 - z0) / 2, P.yaw + a, h + CURB);
    },
    post = (x, z, r, h) => {
      const q = P.w(x, z);
      return addPost(q[0], q[1], r, h + CURB);
    },
    [g0, g1] = B.gate,
    D = B.board;
  add(B.x0, -0.5, B.gap[0], -0.3, 2.7);
  add(B.gap[1], -0.5, g0, -0.3, 2.7);
  add(g1, -0.5, B.x1, -0.3, 2.7);
  B.gsol = add(g0, -0.42, g1, -0.18, 2.5);
  for (const x of [g0 - 0.08, g1 + 0.08]) post(x, -0.3, 0.14, 3.9);
  for (const s of [-1, 1]) post(s * B.post[0], B.post[1], 0.42, D.y + D.h);
  for (const q of B.crane) {
    add(q.x - 3, q.z - 3, q.x + 3, q.z + 3, 1);
    add(q.x - 0.95, q.z - 0.95, q.x + 0.95, q.z + 0.95, q.h);
  }
  for (const s of [-1, 1]) post(s * Math.cos(D.a) * D.hw * 1.84, D.z - Math.sin(D.a) * D.hw * 1.84 - 0.5, 0.42, D.y + D.h);
  for (const s of B.solid) addSolid(...s);
  /* what stands of room nine */ add(5.45, -26.5, 5.78, -24.2, 2.6);
  add(5.45, -23.0, 5.78, -20.7, 2.4);
  add(27.3, -14.7, 33.5, -12.1, 5.3);
  add(34.6, -18.6, 36.2, -16.2, 1.8);
  {
    const q = P.w(SCRIG.x, SCRIG.z),
      a = P.yaw + SCRIG.a,
      f = d => [q[0] + Math.sin(a) * d, q[1] + Math.cos(a) * d];
    addSolid(q[0], q[1], 1.95, 3.0, a, 3.1 + CURB);
    const m = f(3.5);
    addSolid(m[0], m[1], 0.6, 0.7, a, SCRIG.h + CURB);
  }
  {
    const q = P.w(-9.6, -46.4);
    addSolid(q[0], q[1], 1.1, 2.9, P.yaw + 0.7, 2.7 + CURB);
  }
  for (const [x, z, r, h] of [
    [-22.6, -33, 2.8, 1.2],
    [-21.4, -58.5, 2.4, 1.0],
    [32.4, -66, 2.6, 1.0],
    [19.4, -30, 0.8, 9],
    [-22.6, -68, 0.8, 9],
    [0.9, -58, 1.9, 0.5],
    [-4.5, 0.35, 0.08, 2.8],
  ])
    post(x, z, r, h);
  add(-27.2, -24.6, -26.4, -15.4, 2);
  add(-27.2, -27.1, -26.4, -25.6, 1.3);
  add(-23.7, -16.6, -21.5, -16.0, 0.8);
  add(-22.0, -53.4, -20.0, -48.6, 0.6);
  add(20.0, -25.2, 23.2, -24.0, 1.2);
  add(33.0, -58, 35.5, -52, 1.6);
  add(-14.6, -14.25, -12.7, -12.9, 0.9);
  add(-14.4, -28.9, -12.0, -28.4, 1.5);
  add(-24.0, -23.0, -22.8, -20.3, 1);
  for (const x of [-27.2, 37.1]) for (const z of [-3.4, -9.6]) post(x + (x < 0 ? 2.4 : -2.4), z, 0.16, 3);
}
{
  const f = landmarkRoofs;
  landmarkRoofs = function () {
    f();
    const P = CHANDAN,
      D = SCC.board,
      c = Math.cos(SCRIG.a),
      s = Math.sin(SCRIG.a),
      rx = SCRIG.x + s * 3.5,
      rz = SCRIG.z + c * 3.5;
    ROOF.lm.push({
      x: P.x,
      z: P.z,
      c: P.c,
      s: P.s,
      R: 92,
      box: [
        [-11.2, -8.4, 11.2, 0.6, D.y + CURB, D.y + D.h + 1.8 + CURB],
        [27.3, -14.7, 33.5, -12.1, 0, 5.4 + CURB],
        [rx - 0.9, rz - 0.9, rx + 0.9, rz + 0.9, 0, SCRIG.h + 1 + CURB],
        [SCRIG.x - 2.2, SCRIG.z - 3, SCRIG.x + 2.2, SCRIG.z + 3, 0, 3.2 + CURB],
        ...SCC.crane.map(q => [q.x - 1, q.z - 1, q.x + 1, q.z + 1, 0, q.h + 9 + CURB]),
      ],
      rnd: [],
    });
  };
}
/* light on road and ground: under the board, at the gate, round the lamps of the yard */
for (const [x, z, i, r] of [
  [-5, 3, 1.1, 17],
  [5, 3, 1.1, 17],
  [14, 2, 0.7, 14],
  [6, -34, 1.0, 22],
  [16, -33, 0.8, 18],
  [-8, -58, 0.9, 22],
  [30, -9, 0.6, 10],
]) {
  const q = CHANDAN.w(x, z);
  EXTRA_LIGHTS.push([q[0], q[1], i, r]);
}
function scLaneGlows() {
  const P = CHANDAN,
    D = SCC.board,
    G = (SCC.glow = new Glows(60, { min: 0.0013 })),
    at = (x, y, z, s, r, g, b) => {
      const q = P.w(x, z);
      G.add(q[0], y + CURB, q[1], s, r, g, b);
    };
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const a = s * D.a,
        u = (((i + 0.5) / 4) * 2 - 1) * D.hw,
        sn = Math.sin(a),
        c = Math.cos(a),
        cx = s * (0.1 + Math.cos(D.a) * D.hw),
        cz = D.z - Math.sin(D.a) * D.hw;
      at(cx + sn * 2.1 + c * u, D.y + D.h + 0.4, cz + c * 2.1 - sn * u, 0.7, 1.1, 1.0, 0.78);
    }
  for (const [x, z] of [
    [19.4, -30],
    [-22.6, -68],
  ])
    for (let i = 0; i < 4; i++) at(x - 0.9 + i * 0.6, 9.4, z, 1.6, 1.0, 1.05, 1.1);
  for (const x of SCC.gate) at(x, 4.05, 0.58, 0.6, 1.1, 0.95, 0.65);
  for (let i = 0; i < 9; i++) {
    const x = -23.5 + i * 7.3;
    if (x > SCC.gate[0] - 0.6 && x < SCC.gate[1] + 0.6) continue;
    at(x, 2.84, -0.39, 0.34, 1.5, 0.22, 0.08);
  }
  at(SCRIG.x + Math.sin(SCRIG.a) * 3.5, SCRIG.h + 1.2, SCRIG.z + Math.cos(SCRIG.a) * 3.5, 0.8, 1.8, 0.1, 0.06);
  at(29.4, 1.55, -12.0, 0.9, 0.9, 0.62, 0.3);
  G.commit();
  scene.add(G.mesh);
  /* the lamps of the cranes are those of the first one, seen twice more */ if (SCS.jgl)
    for (const q of SCC.crane) {
      const s = SCS.jgl.mesh,
        m = (q.lamp = new THREE.Mesh(s.geometry, s.material));
      m.frustumCulled = s.frustumCulled;
      m.renderOrder = s.renderOrder;
      m.matrixAutoUpdate = false;
      m.layers.mask = s.layers.mask;
      scene.add(m);
    }
  chandanCranes(0);
}
function buildChandan() {
  scSign();
  scLaneFar();
  scLaneSolids();
  scLaneGlows();
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    buildChandan();
  };
}
HOOK.load.push(() => {
  if (typeof closeStreet === 'function') closeStreet(CHANDAN.edge);
});
