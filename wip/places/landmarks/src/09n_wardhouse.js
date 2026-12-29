/* ============================================================
   09n  THE WARD HOUSE: the City Estates Office of Ward C, an old municipal house of 1912 in the blind lane behind Princess Street. Basalt arches with pale voussoirs, a veranda with
        notice boards and fire buckets, green louvred windows, a gable, a tiled roof on brackets. Its back door is the one on Princess Street. What is behind the front door: 18wo_wardoffice.js
        Own frame: origin at the foot of the front, in the middle of the plot; +v out to the lane (north), +u to the right of somebody who stands in the lane and looks at the house
   ============================================================ */
/* fl: height of the floor over the pavement; gal: depth of the veranda; p: from pier to pier; hall, read: middle and half width of the two rooms; holes in the wall behind the veranda: [u0, u1, y0, y1] */
const WHS = {
  x: 365.54,
  z: -1251.19,
  yaw: 3.29384,
  hw: 10.4,
  d: 13.2,
  fl: 0.32,
  gal: 2.35,
  p: 2.86,
  hall: [-1.4, 5.2],
  read: [7.15, 3],
  y1: 4.62,
  y2: 9.12,
  far: [],
  m: [],
  on: false,
  done: false,
  R0: 70,
  R1: 95,
  tex: null,
  door: [-0.95, 0.95, 0.32, 3.32],
  win: [
    [-5.75, -3.85, 1.27, 3.32],
    [1.9, 3.1, 1.27, 3.32],
    [4.85, 6.45, 1.27, 3.32],
    [7.85, 9.45, 1.27, 3.32],
  ],
  shut: [-8.95, -7.95, 0.32, 2.75],
};
WHS.c = Math.cos(WHS.yaw);
WHS.s = Math.sin(WHS.yaw);
WHS.w = (u, v) => [WHS.x + u * WHS.c + v * WHS.s, WHS.z - u * WHS.s + v * WHS.c];
WHS.l = (x, z) => {
  const a = x - WHS.x,
    b = z - WHS.z;
  return [a * WHS.c - b * WHS.s, a * WHS.s + b * WHS.c];
};
LMK.ward = { x: WHS.w(0, -5)[0], z: WHS.w(0, -5)[1], r: 11 };
/* two houses of the plan make room */
clearPlot(WHS.x, WHS.z, WHS.yaw, -10.3, -13.1, 10.3, 0.3, -0.6);
const whU = i => (i - 3.5) * WHS.p,
  whBasalt = (g, k = 1) => g.mat(K.basalt, [0.46 * k, 0.47 * k, 0.5 * k], 0.8),
  whPale = (g, k = 1) => g.mat(K.stone, [0.66 * k, 0.6 * k, 0.47 * k], 0.7),
  whOchre = (g, k = 1) => g.mat(K.plaster, [0.74 * k, 0.6 * k, 0.34 * k], 0.9),
  whCream = (g, k = 1) => g.mat(K.plaster, [0.76 * k, 0.71 * k, 0.58 * k], 0.9),
  whGreen = (g, k = 1) => g.mat(K.plain, [0.055 * k, 0.135 * k, 0.092 * k], 0.5),
  whTeak = (g, k = 1) => g.mat(K.wood, [0.58 * k, 0.37 * k, 0.24 * k], 0.5);
/* windows of the upper floor: seven bays, a door to the balcony in the middle one */
const WHUP = [0, 1, 2, 3, 4, 5, 6].map(i => {
  const m = (whU(i) + whU(i + 1)) / 2,
    d = i === 3;
  return {
    m,
    a: m - (d ? 0.72 : 0.8),
    b: m + (d ? 0.72 : 0.8),
    y0: d ? 4.98 : 5.78,
    ys: 7.62,
    ya: 7.98,
    open: [0.2, 0, 1, 0.55, 0, 0.8, 0.1][i],
  };
});

/* one leaf of slats: hinge at x0, w wide (minus = to the left), turned out by a */
function whLeaf(g, x0, w, y0, y1, z, a, k = 1) {
  g.push();
  g.sub(x0, 0, z, w > 0 ? -a : a);
  const x = (p, q) => (w > 0 ? [p, q] : [-q, -p]),
    W = Math.abs(w),
    B = (p, q, y, Y, z0, z1, s = '') => {
      const [c, d] = x(p, q);
      g.box(c, y, z0, d, Y, z1, s);
    };
  whGreen(g, k);
  B(0, 0.07, y0, y1, -0.022, 0.022);
  B(W - 0.07, W, y0, y1, -0.022, 0.022);
  for (const y of [y0, (y0 + y1) / 2 - 0.04, y1 - 0.09]) B(0.07, W - 0.07, y, y + 0.09, -0.02, 0.02, 'lr');
  const n = Math.round((y1 - y0 - 0.3) / 0.085),
    [c, d] = x(0.07, W - 0.07);
  for (let i = 0; i < n; i++) {
    const y = y0 + 0.1 + (i * (y1 - y0 - 0.22)) / n;
    if (Math.abs(y + 0.03 - (y0 + y1) / 2) < 0.05) continue;
    g.quad([c, y, 0.018], [d, y, 0.018], [d, y + 0.062, -0.016], [c, y + 0.062, -0.016]);
    g.quad([d, y - 0.004, 0.018], [c, y - 0.004, 0.018], [c, y + 0.058, -0.016], [d, y + 0.058, -0.016]);
  }
  g.pop();
}
/* ---------- what is seen from the whole neighbourhood ---------- */
function whFar(g) {
  const W = WHS,
    hw = W.hw,
    V = -W.d,
    O = homeTools(g),
    R = RNG(1912),
    arch = [];
  /* arcade: basalt with pale voussoirs, caps and copings. The middle arch goes down to the steps, the others stand on a low wall */
  for (let i = 0; i < 7; i++) arch.push(pointedArch(whU(i) + 0.38, whU(i + 1) - 0.38, i === 3 ? 0.02 : 1.02, 2.55, 3.5, 5));
  whBasalt(g);
  g.extrude(rectPts(-hw, 0, hw, W.y1), arch, -0.55, 0, true);
  whPale(g);
  for (let i = 0; i < 7; i++) {
    const a = whU(i) + 0.38,
      b = whU(i + 1) - 0.38;
    mcBand(g, a, b, 2.55, 0.95, 0.2, 0, 0.045);
    if (i !== 3) g.box(a, 1.0, -0.62, b, 1.09, 0.06, 'lr');
    g.push();
    g.sub(0, 0, -0.55, PI);
    mcBand(g, -b, -a, 2.55, 0.95, 0.14, 0, 0.03);
    g.pop();
    g.bx((a + b) / 2, 3.42, 0.03, 0.2, 0.4, 0.1, 'b');
  }
  for (let i = 0; i < 8; i++) {
    const u = clamp(whU(i), -hw + 0.39, hw - 0.39);
    whPale(g);
    g.box(u - 0.45, 2.41, -0.62, u + 0.45, 2.57, 0.06);
    g.box(u - 0.41, 2.33, -0.58, u + 0.41, 2.41, 0.035, 't');
    whBasalt(g, 0.8);
    g.box(u - 0.44, 0, -0.6, u + 0.44, 0.4, 0.05, 'd');
    whPale(g, 0.9);
    g.box(u - 0.44, 0.4, -0.6, u + 0.44, 0.46, 0.05, 'd');
  }
  /* two steps in the thickness of the wall, slabs of grey-green stone on the veranda, boards over it on joists */
  whPale(g, 0.72);
  {
    const a = whU(3) + 0.38,
      b = whU(4) - 0.38;
    g.box(a, 0, -0.29, b, 0.16, 0, 'dlr');
    g.box(a, 0, -0.6, b, W.fl, -0.29, 'dlr');
  }
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 2; j++) {
      const a = -9.85 + i * 1.407,
        b = -0.55 - j * 0.9,
        k = 0.82 + 0.3 * R();
      g.mat(K.stone, [0.31 * k, 0.35 * k, 0.31 * k], 0.42);
      g.quad([a, W.fl, b], [a + 1.4, W.fl, b], [a + 1.4, W.fl, b - 0.894], [a, W.fl, b - 0.894]);
    }
  g.mat(K.timber, [0.4, 0.34, 0.27], 0.8);
  g.quad([-hw, 4.36, -W.gal], [hw, 4.36, -W.gal], [hw, 4.36, -0.55], [-hw, 4.36, -0.55]);
  g.mat(K.timber, [0.26, 0.19, 0.14], 0.8);
  for (let u = -9.7; u < 9.8; u += 0.81) g.box(u, 4.16, -W.gal, u + 0.09, 4.36, -0.55, 'tfb');
  /* the wall behind the veranda: green oil paint below, cream above */
  {
    const H = [W.door, ...W.win, W.shut].map(q => [q[0] + hw, q[1] + hw, q[2], q[3]]),
      a = [-hw, -W.gal],
      b = [hw, -W.gal];
    g.mat(K.plaster, [0.34, 0.45, 0.38], 0.6);
    O.wall(a, b, W.fl, 1.72, H, 1.5);
    g.mat(K.plaster, [0.3, 0.12, 0.09], 0.6);
    O.wall(a, b, 1.72, 1.76, H, 1.5);
    whCream(g);
    O.wall(a, b, 1.76, 4.36, H, 1.5);
    whCream(g, 0.85);
    for (const q of [W.door, ...W.win, W.shut]) {
      g.push();
      g.sub(0, 0, -W.gal, 0);
      O.reveal(q[0], q[1], q[2], q[3], 0.27, q !== W.door && q !== W.shut);
      g.pop();
    }
  }
  for (const s of [-1, 1]) {
    whCream(g, 0.8);
    const u = s * (hw - 0.3);
    s < 0
      ? g.quad([u, W.fl, -0.55], [u, W.fl, -W.gal], [u, 4.36, -W.gal], [u, 4.36, -0.55])
      : g.quad([u, W.fl, -W.gal], [u, W.fl, -0.55], [u, 4.36, -0.55], [u, 4.36, -W.gal]);
  }
  /* upper floor: ochre plaster, corners of dressed stone, a window in every bay */
  whOchre(g);
  g.extrude(
    rectPts(-hw, W.y1, hw, W.y2),
    WHUP.map(q => pointedArch(q.a, q.b, q.y0, q.ys, q.ya, 4)),
    -0.42,
    0,
  );
  whPale(g);
  g.box(-hw - 0.1, W.y1 - 0.06, -0.3, hw + 0.1, W.y1 + 0.1, 0.14, 'b');
  g.box(-hw - 0.16, W.y1 + 0.1, -0.3, hw + 0.16, W.y1 + 0.24, 0.2, 'b');
  for (const [a, b] of [
    [-hw, -4.9],
    [4.9, hw],
  ])
    dentils(g, a, b, W.y1 - 0.34, -0.06, 0.15, 0.24); /* the board hangs in the gap */
  for (const s of [-1, 1])
    for (let i = 0; i < 11; i++) {
      const y = W.y1 + 0.3 + i * 0.385,
        l = i & 1 ? 0.34 : 0.56;
      g.box(Math.min(s * (hw + 0.02), s * (hw - l)), y, -0.4, Math.max(s * (hw + 0.02), s * (hw - l)), y + 0.355, 0.045, 'b');
    }
  for (const q of WHUP) {
    whPale(g);
    mcBand(g, q.a, q.b, q.ys, q.ya - q.ys, 0.15, 0, 0.07);
    if (q.y0 > 5.5) {
      g.box(q.a - 0.17, q.y0 - 0.15, -0.4, q.b + 0.17, q.y0, 0.17);
      for (const x of [q.a - 0.02, q.b - 0.12]) g.box(x, q.y0 - 0.36, 0, x + 0.14, q.y0 - 0.15, 0.12, 'bt');
    }
    pane(g, q.a, q.b, q.y0, q.ya, -0.4, 0x9fb0ac, 0.006, 0.55);
    const w = (q.b - q.a) / 2 - 0.02,
      y1 = q.ys + 0.02;
    whGreen(g);
    g.box(q.a, y1, -0.3, q.b, y1 + 0.07, -0.22);
    whLeaf(g, q.a + 0.01, w, q.y0 + 0.02, y1, -0.24, q.open * 2.7, 0.95);
    whLeaf(g, q.b - 0.01, -w, q.y0 + 0.02, y1, -0.24, (q.open > 0.3 ? q.open - 0.15 : 0) * 2.7, 1.05);
  }
  /* balcony over the door: slab on two carved stones, rail of cast iron */
  {
    const a = whU(3) + 0.2,
      b = whU(4) - 0.2,
      y = 4.98;
    whPale(g);
    g.box(a, y - 0.14, 0, b, y, 0.95, 'b');
    g.box(a - 0.05, y - 0.05, 0, b + 0.05, y + 0.01, 1.0, 'b');
    for (const u of [a + 0.22, b - 0.22]) {
      g.push();
      g.sub(u, 0, 0, -PI / 2);
      g.extrude(
        [
          [0, 4.3],
          [0.1, 4.32],
          [0.24, 4.46],
          [0.42, 4.58],
          [0.7, 4.7],
          [0.8, 4.84],
          [0, 4.84],
        ],
        [],
        -0.09,
        0.09,
        true,
      );
      g.pop();
    }
    g.mat(K.paint, [0.12, 0.2, 0.17], 0.5, 0.3);
    for (const [p, q] of [
      [
        [a + 0.02, 0.92],
        [b - 0.02, 0.92],
      ],
      [
        [a + 0.02, 0],
        [a + 0.02, 0.92],
      ],
      [
        [b - 0.02, 0.92],
        [b - 0.02, 0],
      ],
    ]) {
      for (const [h, r] of [
        [0.08, 0.018],
        [0.8, 0.016],
        [0.96, 0.03],
      ])
        g.tube(
          [
            [p[0], y + h, p[1]],
            [q[0], y + h, q[1]],
          ],
          r,
          5,
        );
      const n = Math.round(hyp(q[0] - p[0], q[1] - p[1]) / 0.13);
      for (let i = 0; i <= n; i++) {
        const x = lerp(p[0], q[0], i / n),
          z = lerp(p[1], q[1], i / n);
        g.tube(
          [
            [x, y, z],
            [x, y + 0.94, z],
          ],
          i % n ? 0.008 : 0.022,
          4,
        );
        if (i % 2) g.ball(x, y + 0.46, z, 0.032, 0.055, 5, 3, null, -1);
      }
    }
  }
  /* sides and back */ whOchre(g, 0.86);
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const a = -i * 3.3,
        b = Math.max(V, a - 3.3),
        u = s * hw;
      for (const [y0, y1] of [
        [0, 4.6],
        [4.6, W.y2],
      ])
        s < 0 ? g.quad([u, y0, b], [u, y0, a], [u, y1, a], [u, y1, b]) : g.quad([u, y0, a], [u, y0, b], [u, y1, b], [u, y1, a]);
    }
  g.push();
  g.sub(0, 0, V, PI);
  whOchre(g, 0.8);
  const BK = [-7.6, -3.8, 0, 3.8, 7.6].flatMap(u => [
    [u - 0.6, 6.0, u + 0.6, 7.7],
    [u - 0.55, 1.6, u + 0.55, 2.9],
  ]);
  g.extrude(
    rectPts(-hw, 0, hw, W.y2),
    BK.map(q => rectPts(...q)),
    -0.25,
    0,
  );
  for (const q of BK) {
    pane(g, q[0], q[2], q[1], q[3], -0.24, 0x8fa09c, 0.004, 0.6);
    whPale(g, 0.8);
    g.box(q[0] - 0.1, q[1] - 0.1, -0.2, q[2] + 0.1, q[1], 0.08);
  }
  g.pop();
  /* roof: plate, rafters, brackets, tiles in uneven courses, ridges of half-round tiles */
  whTeak(g, 0.8);
  g.box(-hw - 0.06, W.y2, V - 0.06, hw + 0.06, W.y2 + 0.14, 0.06, 'bt');
  g.mat(K.timber, [0.3, 0.24, 0.18], 0.85);
  {
    const e = 0.88,
      y = W.y2 + 0.13,
      a = hw + e,
      b = V - e;
    for (const s of [-1, 1]) g.quad([s < 0 ? -a : 2.0, y, 0], [s < 0 ? -2.0 : a, y, 0], [s < 0 ? -2.0 : a, y, e], [s < 0 ? -a : 2.0, y, e]);
    g.quad([-a, y, b], [a, y, b], [a, y, V], [-a, y, V]);
    g.quad([-a, y, V], [-hw, y, V], [-hw, y, 0], [-a, y, 0]);
    g.quad([hw, y, V], [a, y, V], [a, y, 0], [hw, y, 0]);
  }
  for (let i = 0; i <= 14; i++) {
    const u = lerp(-hw + 0.14, hw - 0.14, i / 14);
    if (Math.abs(u) < 2) continue;
    whTeak(g, 0.9);
    g.box(u - 0.045, W.y2 - 0.02, 0, u + 0.045, W.y2 + 0.12, 0.84, 'b');
    beamAt(g, [u, W.y2 - 0.72, 0.05], [u, W.y2 - 0.02, 0.7], 0.07, 0.09);
    g.box(u - 0.06, W.y2 - 0.92, 0, u + 0.06, W.y2 - 0.6, 0.09, 'b');
  }
  {
    const e = 0.88,
      y = W.y2 + 0.16,
      h = 3.35,
      x0 = -hw - e,
      x1 = hw + e,
      z0 = V - e,
      z1 = e,
      m = (z0 + z1) / 2,
      q = (z1 - z0) / 2,
      A = [x0 + q, y + h, m],
      B = [x1 - q, y + h, m],
      P = [
        [x0, y, z1],
        [x1, y, z1],
        [x1, y, z0],
        [x0, y, z0],
      ],
      F = [
        [P[0], P[1], B, A],
        [P[2], P[3], A, B],
        [P[3], P[0], A, A],
        [P[1], P[2], B, B],
      ],
      L = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    F.forEach(([a, b, c, d], f) => {
      const n = f < 2 ? 22 : 13,
        k = 7;
      for (let j = 0; j < k; j++)
        for (let i = 0; i < n; i++) {
          const p = (s, t) => L(L(a, b, s), L(d, c, s), t),
            s0 = i / n,
            s1 = (i + 1) / n,
            t0 = j / k,
            t1 = (j + 1) / k,
            w = 0.78 + 0.34 * R(),
            mo = R() < 0.1 + 0.1 * (j === 0);
          g.mat(K.tile, mo ? [w * 0.55, w * 0.62, w * 0.55] : [w, w * (0.9 + 0.1 * R()), w * 0.92], 0.7);
          const U = v => [v[0], v[1] + 0.035, v[2]],
            Q = [U(p(s0, t0)), U(p(s1, t0)), p(s1, t1), p(s0, t1)];
          /* every course lies on the one below it */ if (f === 0 && Q[2][2] > -0.75) {
            /* room for the gable */ const s = Q[0][0] + Q[1][0] < 0 ? -1 : 1;
            for (const v of Q) v[0] = s < 0 ? Math.min(-2, v[0]) : Math.max(2, v[0]);
            if (Math.max(Q[1][0] - Q[0][0], Q[2][0] - Q[3][0]) < 0.02) continue;
          }
          g.quad(...Q);
        }
    });
    g.mat(K.tile, [0.8, 0.72, 0.68], 0.7);
    g.tube(
      [A, B].map(v => [v[0], v[1] + 0.03, v[2]]),
      0.13,
      6,
    );
    for (const [p, a] of [
      [P[0], A],
      [P[3], A],
      [P[1], B],
      [P[2], B],
    ])
      g.tube(
        [
          [p[0], p[1] + 0.02, p[2]],
          [a[0], a[1] + 0.03, a[2]],
        ],
        0.11,
        5,
      );
    g.mat(K.paint, [0.3, 0.34, 0.32], 0.6, 0.3);
    whTeak(g, 0.8);
    for (const s of [-1, 1]) {
      const Q = [
        [s * 2, y - 0.05, z1],
        [s * 2, y - 0.05, 0],
        [s * 2, y + 0.43, 0],
        [s * 2, y + 0.04, z1],
      ];
      g.quad(...Q);
      g.quad(...Q.reverse());
    }
    g.mat(K.paint, [0.3, 0.34, 0.32], 0.6, 0.3);
    for (const s of [-1, 1]) g.box(s < 0 ? x0 : 2.0, y - 0.1, z1 - 0.02, s < 0 ? -2.0 : x1, y + 0.02, z1 + 0.09, 'b');
    for (const v of [A, B]) {
      whPale(g);
      g.lathe(
        v[0],
        v[2],
        [
          [0.14, v[1]],
          [0.16, v[1] + 0.12],
          [0.06, v[1] + 0.2],
          [0.12, v[1] + 0.34],
          [0.02, v[1] + 0.62],
          [0.005, v[1] + 0.9],
        ],
        8,
      );
    }
  }
  /* gable over the middle: round light with slats, the year, coping, its own little roof */
  {
    const c = 11.05,
      G = [
        [-2, W.y2 - 0.1],
        [2, W.y2 - 0.1],
        [2, 10.3],
        [0, 12.55],
        [-2, 10.3],
      ];
    whOchre(g, 1.04);
    g.extrude(G, [ring(0, c, 0.48, 18)], -0.95, 0.08, true);
    whPale(g);
    g.extrude(ring(0, c, 0.64, 18), [ring(0, c, 0.48, 18)], 0.08, 0.16);
    g.box(-2.06, W.y2 - 0.06, 0.0, 2.06, W.y2 + 0.12, 0.2, 'b');
    for (const s of [-1, 1]) {
      beamAt(g, [s * 2.16, 10.26, -0.1], [0, 12.7, -0.1], 0.6, 0.14);
      g.box(Math.min(s * 1.78, s * 2.24), 10.04, -0.42, Math.max(s * 1.78, s * 2.24), 10.28, 0.2);
      g.lathe(
        s * 2.02,
        -0.1,
        [
          [0.12, 10.28],
          [0.15, 10.38],
          [0.06, 10.46],
          [0.13, 10.62],
          [0.01, 10.82],
        ],
        8,
      );
    }
    g.lathe(
      0,
      -0.1,
      [
        [0.15, 12.68],
        [0.18, 12.8],
        [0.07, 12.9],
        [0.16, 13.1],
        [0.02, 13.4],
      ],
      8,
    );
    g.box(-0.86, 9.52, 0.08, 0.86, 10.12, 0.13, 'b');
    g.box(-0.94, 9.46, 0.08, 0.94, 9.52, 0.17, 'b');
    g.mat(K.plain, [0.1, 0.08, 0.06], 0.7);
    mcLetters(g, '1912', -0.545, 9.64, 0.132, 0.37);
    whGreen(g, 0.8);
    for (let i = 0; i < 8; i++) {
      const y = c - 0.44 + i * 0.11,
        x = Math.sqrt(Math.max(0, 0.48 * 0.48 - (y + 0.04 - c) ** 2));
      g.quad([-x, y, -0.04], [x, y, -0.04], [x, y + 0.1, -0.18], [-x, y + 0.1, -0.18]);
    }
    g.mat(K.plain, [0.02, 0.02, 0.02], 0.9);
    g.quad([-0.5, c - 0.5, -0.3], [0.5, c - 0.5, -0.3], [0.5, c + 0.5, -0.3], [-0.5, c + 0.5, -0.3]);
    g.mat(K.tile, [0.92, 0.84, 0.8], 0.7);
    const m = -W.d / 2;
    g.quad([2.16, 10.2, -0.3], [2.16, 10.2, -1.6], [0, 12.5, m + 0.4], [0, 12.5, -0.3]);
    g.quad([-2.16, 10.2, -1.6], [-2.16, 10.2, -0.3], [0, 12.5, -0.3], [0, 12.5, m + 0.4]);
    g.tube(
      [
        [0, 12.52, -0.35],
        [0, 12.52, m + 0.4],
      ],
      0.11,
      5,
    );
  }
  /* rain pipes with their heads, the board's frame, dark behind the openings when nobody has built the rooms */
  for (const u of [-9.98, 9.98]) {
    g.mat(K.paint, [0.26, 0.32, 0.28], 0.6, 0.3);
    g.tube(
      [
        [u, 9.05, 0.8],
        [u, 8.75, 0.52],
        [u, 8.45, 0.16],
        [u, 2.8, 0.13],
        [u, 0.36, 0.13],
        [u, 0.22, 0.22],
      ],
      0.05,
      6,
    );
    g.box(u - 0.11, 8.4, 0.05, u + 0.11, 8.62, 0.27);
    for (const y of [7.2, 5.3, 3.3, 1.4]) g.box(u - 0.08, y, 0.02, u + 0.08, y + 0.05, 0.19);
  }
  whTeak(g, 0.8);
  g.box(-4.78, 3.8, 0.02, 4.78, 4.56, 0.085, 'b');
}
/* dark panes in door and windows as long as the rooms behind them are not there */
function whDark(g) {
  const W = WHS;
  g.mat(K.plain, [0.022, 0.024, 0.024], 0.4);
  for (const q of [W.door, ...W.win])
    g.quad([q[0], q[2], -W.gal - 0.262], [q[1], q[2], -W.gal - 0.262], [q[1], q[3], -W.gal - 0.262], [q[0], q[3], -W.gal - 0.262]);
}

/* ---------- letters: the board over the arches, office hours, two notice boards, plates ---------- */
const WHP = {
  W: 1024,
  H: 512,
  rc: {
    board: [0, 0, 1024, 80],
    hours: [0, 88, 200, 280],
    noteA: [208, 88, 360, 250],
    noteB: [576, 88, 360, 250],
    type: [0, 384, 330, 80],
    tour: [340, 384, 220, 80],
    spit: [570, 384, 220, 80],
    ward: [800, 346, 160, 160],
  },
};
/* a typed notice: head, lines, a round stamp and a signature */
function whNotice(g, R, x, y, w, h, head, sub, c = '#efe6cd') {
  g.save();
  g.translate(x + w / 2, y + h / 2);
  g.rotate((R() - 0.5) * 0.05);
  g.translate(-w / 2, -h / 2);
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(2, 3, w, h);
  g.fillStyle = c;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,86,40,.12)';
  g.fillRect(0, h * 0.72, w, h * 0.28);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#2a2420';
  g.font = '700 ' + Math.round(h * 0.105) + 'px "Khand"';
  g.fillText(head, w / 2, h * 0.12, w * 0.92);
  if (sub) {
    g.font = '700 ' + Math.round(h * 0.085) + 'px "Khand"';
    g.fillText(sub, w / 2, h * 0.24, w * 0.92);
  }
  g.fillStyle = 'rgba(40,34,30,.72)';
  for (let i = 0; i < 8; i++) {
    const l = h * (0.33 + i * 0.058);
    let q = w * 0.08;
    const e = w * (i % 4 === 3 ? 0.5 + 0.2 * R() : 0.92);
    while (q < e) {
      const s = w * (0.03 + 0.08 * R());
      g.fillRect(q, l, Math.min(s, e - q), h * 0.02);
      q += s + w * 0.022;
    }
  }
  g.strokeStyle = 'rgba(70,40,130,.55)';
  g.lineWidth = h * 0.012;
  const a = w * (0.25 + 0.1 * R()),
    b = h * 0.86;
  for (const r of [0.095, 0.065]) {
    g.beginPath();
    g.arc(a, b, h * r, 0, TAU);
    g.stroke();
  }
  g.strokeStyle = 'rgba(20,30,110,.8)';
  g.beginPath();
  g.moveTo(w * 0.58, h * 0.9);
  for (let i = 1; i < 9; i++) g.lineTo(w * (0.58 + i * 0.035), h * (0.9 + (i & 1 ? -0.05 : 0.02) * R()));
  g.stroke();
  g.fillStyle = '#b8322a';
  g.beginPath();
  g.arc(w / 2, h * 0.03, h * 0.016 + 1, 0, TAU);
  g.fill();
  g.restore();
}
function whPaint() {
  const S = WHS,
    g = S.cv.getContext('2d'),
    R = RNG(2204),
    box = k => {
      const [x, y, w, h] = WHP.rc[k];
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.translate(x, y);
      return [w, h];
    },
    T = (t, x, y, f, c, al = 'center', mx) => {
      g.font = f;
      g.fillStyle = c;
      g.textAlign = al;
      g.textBaseline = 'middle';
      g.fillText(t, x, y, mx);
    },
    kh = s => `700 ${s}px "Khand"`,
    ba = s => `700 ${s}px "Baloo 2"`,
    wear = (w, h, n, c) => {
      for (let i = 0; i < n; i++) {
        g.fillStyle = `rgba(${c},${(0.05 + 0.16 * R()).toFixed(3)})`;
        if (i % 3) g.fillRect(R() * w, R() * h, 2 + R() * w * 0.06, 1 + R() * 3);
        else {
          g.beginPath();
          const m = Math.min(w, h);
          g.ellipse(R() * w, R() * h, 1 + R() * m * 0.05, 1 + R() * m * 0.03, R() * 3, 0, TAU);
          g.fill();
        }
      }
    };
  g.fillStyle = '#6a6052';
  g.fillRect(0, 0, WHP.W, WHP.H);
  {
    const [w, h] = box('board');
    g.fillStyle = '#1d4a78';
    g.fillRect(0, 0, w, h);
    wear(w, h, 80, '150,176,196');
    g.strokeStyle = '#e9e2cf';
    g.lineWidth = 3;
    g.strokeRect(5, 5, w - 10, h - 10);
    T('शहर मालमत्ता कार्यालय  ·  विभाग सी', w / 2, 29, ba(33), '#f6f0de', 'center', w - 60);
    T('CITY  ESTATES  OFFICE   ·   WARD  C', w / 2, 60, kh(25), '#f6f0de', 'center', w - 60);
    g.restore();
  }
  {
    const [w, h] = box('hours');
    g.fillStyle = '#e9e4d2';
    g.fillRect(0, 0, w, h);
    wear(w, h, 24, '120,90,50');
    g.fillStyle = '#7c1f1b';
    g.fillRect(0, 0, w, 52);
    g.strokeStyle = '#7c1f1b';
    g.lineWidth = 5;
    g.strokeRect(3, 3, w - 6, h - 6);
    T('कार्यालयीन वेळ', w / 2, 18, ba(21), '#fff3dc');
    T('OFFICE HOURS', w / 2, 39, kh(17), '#fff3dc');
    T('सोम ते शुक्र', w / 2, 76, ba(19), '#2a2420');
    T('MON to FRI', w / 2, 96, kh(16), '#2a2420');
    T('10.00 – 5.30', w / 2, 128, kh(38), '#7c1f1b');
    T('जेवणाची सुटी', w / 2, 164, ba(18), '#2a2420');
    T('LUNCH 1.00 – 2.00', w / 2, 184, kh(18), '#2a2420');
    T('शनिवार, रविवार बंद', w / 2, 216, ba(19), '#2a2420');
    T('SAT, SUN CLOSED', w / 2, 238, kh(18), '#2a2420');
    T('टोकन घ्या  ·  TAKE A TOKEN', w / 2, 263, ba(13), '#7c1f1b', 'center', w - 20);
    g.restore();
  }
  for (const [k, L] of [
    [
      'noteA',
      [
        ['जाहीर सूचना', 'PUBLIC NOTICE'],
        ['निविदा सूचना', 'TENDER NOTICE'],
        ['गहाळ फाईल', 'LOST FILE'],
        ['वसुली यादी', 'LIST OF ARREARS'],
      ],
    ],
    [
      'noteB',
      [
        ['नळ जोडणी', 'WATER CONNECTION'],
        ['घरपट्टी २०२६', 'PROPERTY TAX 2026'],
        ['प्रतीक्षा यादी', 'WAITING LIST'],
        ['बदली आदेश', 'TRANSFER ORDERS'],
      ],
    ],
  ]) {
    const [w, h] = box(k);
    g.fillStyle = '#35523f';
    g.fillRect(0, 0, w, h);
    wear(w, h, 40, '20,40,28');
    L.forEach(([a, b], i) =>
      whNotice(
        g,
        R,
        12 + (i % 2) * (w / 2 - 2) + R() * 8,
        8 + (i >> 1) * (h / 2 - 2) + R() * 5,
        w / 2 - 28 - R() * 14,
        h / 2 - 16 - R() * 8,
        a,
        b,
        ['#efe6cd', '#f4f1e6', '#e6d9b4', '#eef0e8'][i],
      ),
    );
    g.restore();
  }
  {
    const [w, h] = box('type');
    g.fillStyle = '#d8b13a';
    g.fillRect(0, 0, w, h);
    wear(w, h, 30, '120,80,20');
    T('टायपिंग · अर्ज · प्रतिज्ञापत्र', w / 2, 27, ba(26), '#6b130f', 'center', w - 16);
    T('TYPING · FORMS · AFFIDAVITS', w / 2, 58, kh(23), '#1c1a16', 'center', w - 16);
    g.restore();
  }
  {
    const [w, h] = box('tour');
    g.fillStyle = '#efe9da';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1c1a16';
    g.lineWidth = 3;
    g.strokeRect(4, 4, w - 8, h - 8);
    T('विभाग अभियंता', w / 2, 20, ba(19), '#1c1a16');
    T('WARD ENGINEER', w / 2, 40, kh(17), '#1c1a16');
    T('दौऱ्यावर · ON TOUR', w / 2, 62, ba(17), '#a3231d');
    g.restore();
  }
  {
    const [w, h] = box('spit');
    g.fillStyle = '#a3231d';
    g.fillRect(0, 0, w, h);
    wear(w, h, 20, '80,20,14');
    T('थुंकू नका', w / 2, 27, ba(30), '#fff3dc');
    T('DO NOT SPIT', w / 2, 58, kh(23), '#fff3dc');
    g.restore();
  }
  {
    const [w, h] = box('ward');
    g.fillStyle = '#6a6052';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d4a78';
    g.beginPath();
    g.arc(w / 2, h / 2, 78, 0, TAU);
    g.fill();
    g.strokeStyle = '#f0ead6';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(w / 2, h / 2, 69, 0, TAU);
    g.stroke();
    T('विभाग', w / 2, 44, ba(27), '#f6f0de');
    T('C', w / 2, 88, kh(66), '#f6f0de');
    T('WARD', w / 2, 127, kh(23), '#f6f0de');
    g.restore();
  }
}
/* boards as flat pieces of one mesh: [which, u, y, v, width, height, turned] */
const WHPL = [
  ['board', 0, 4.18, 0.0885, 9.42, 0.7, 0],
  ['hours', 1.42, 2.55, -2.315, 0.52, 0.73, 0],
  ['noteA', -2.35, 2.42, -2.3, 1.62, 1.12, 0],
  ['noteB', 3.95, 2.42, -2.3, 1.26, 0.88, 0],
  ['tour', -8.45, 2.98, -2.33, 0.74, 0.27, 0],
  ['spit', -6.55, 2.45, -2.335, 0.6, 0.22, 0],
  ['type', 8.45, 1.02, -0.8, 1.24, 0.3, 0],
  ['ward', -1.72, 3.28, 0.066, 0.46, 0.46, 0],
];
function whPlates() {
  const p = [],
    n = [],
    u = [],
    ix = [];
  for (const [k, x, y, z, w, h, a] of WHPL) {
    const [q, r, s, t] = WHP.rc[k],
      c = Math.cos(a),
      d = Math.sin(a),
      b = p.length / 3;
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const X = (i * w) / 2;
      p.push(x + X * c, y + (j * h) / 2, z - X * d);
      n.push(d, 0, c);
      u.push((q + 1.5 + ((i + 1) / 2) * (s - 3)) / WHP.W, 1 - (r + 1.5 + (1 - (j + 1) / 2) * (t - 3)) / WHP.H);
    }
    ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  g.computeBoundingSphere();
  return g;
}

/* ---------- what is seen from near ---------- */
function* whFine(add) {
  const W = WHS,
    g = new GB(24000),
    O = homeTools(g),
    R = RNG(31),
    z = -W.gal;
  /* door frame, windows with bars and folded shutters, the shut office at the left end */
  whTeak(g);
  for (const q of [W.door, W.shut]) {
    g.box(q[0], q[2], z - 0.2, q[0] + 0.09, q[3], z + 0.02, 'd');
    g.box(q[1] - 0.09, q[2], z - 0.2, q[1], q[3], z + 0.02, 'd');
    g.box(q[0], q[3] - 0.1, z - 0.2, q[1], q[3], z + 0.02);
  }
  g.box(W.door[0], 2.7, z - 0.16, W.door[1], 2.79, z - 0.02);
  for (const u of [-0.45, 0, 0.45]) g.box(u - 0.02, 2.79, z - 0.12, u + 0.02, 3.22, z - 0.06, 'td');
  O.bars(W.door[0] + 0.09, W.door[1] - 0.09, 2.79, 3.22, z - 0.05, 0x2f3432, 12);
  g.push();
  g.sub(0, 0, z - 0.05, 0);
  O.pm = K.timber;
  O.leaf(W.shut[0] + 0.09, W.shut[1] - 0.09, W.shut[2] + 0.02, W.shut[3] - 0.1, -0.02, 0.05, [0.26, 0.17, 0.11], [0.3, 0.2, 0.13]);
  g.pop();
  g.mat(K.brass, [0.7, 0.55, 0.28], 0.35, 0.8);
  g.box(-8.18, 1.36, z - 0.05, -8.08, 1.5, z - 0.02);
  g.mat(K.metal, 0x565a5c, 0.4, 0.8);
  g.box(-8.18, 1.22, z - 0.03, -8.08, 1.34, z + 0.03);
  for (const [a, b, y0, y1] of W.win) {
    whGreen(g, 0.9);
    for (const u of [a, b - 0.07, (a + b) / 2 - 0.035]) g.box(u, y0, z - 0.2, u + 0.07, y1, z - 0.1, 'td');
    for (const y of [y0, y1 - 0.08, y0 + (y1 - y0) * 0.72]) g.box(a, y, z - 0.2, b, y + 0.08, z - 0.1);
    O.bars(a + 0.05, b - 0.05, y0 + 0.05, y1 - 0.05, z - 0.06, 0x343a38);
    whPale(g, 0.9);
    g.box(a - 0.1, y0 - 0.1, z - 0.16, b + 0.1, y0, z + 0.09);
    for (const s of [-1, 1]) {
      const x = s < 0 ? a - 0.02 : b + 0.02,
        w = (b - a) / 2 - 0.04;
      whLeaf(g, x, s * w, y0 + 0.02, y1 - 0.02, z + 0.035, 0, 0.9 + 0.2 * R());
    }
  }
  yield 0;
  /* boards for notices with a wire door, office hours in a frame, four fire buckets on a rail with sand, a gong of rail iron */
  for (const [k, u, y, v, w, h] of WHPL)
    if (k[0] === 'n' || k === 'hours') {
      whTeak(g, 0.9);
      const a = u - w / 2,
        b = u + w / 2,
        c = y - h / 2,
        d = y + h / 2,
        t = 0.055;
      g.box(a - t, c - t, z, b + t, c, z + 0.1);
      g.box(a - t, d, z, b + t, d + t, z + 0.1);
      g.box(a - t, c, z, a, d, z + 0.1, 'td');
      g.box(b, c, z, b + t, d, z + 0.1, 'td');
      if (k !== 'hours') {
        g.mat(K.metal, 0x6d7270, 0.5, 0.6);
        for (let i = 1; i < 14; i++)
          g.tube(
            [
              [lerp(a, b, i / 14), c, z + 0.085],
              [lerp(a, b, i / 14), d, z + 0.085],
            ],
            0.0016,
            3,
          );
        for (let i = 1; i < 10; i++)
          g.tube(
            [
              [a, lerp(c, d, i / 10), z + 0.086],
              [b, lerp(c, d, i / 10), z + 0.086],
            ],
            0.0016,
            3,
          );
        g.box(u - 0.02, c, z + 0.08, u + 0.02, d, z + 0.1, 'td');
      }
    }
  whTeak(g, 0.8);
  g.box(-7.55, 2.02, z, -6.0 + 0.1, 2.12, z + 0.05);
  for (let i = 0; i < 4; i++) {
    const x = -7.35 + i * 0.4;
    g.mat(K.metal, 0x3a3d3c, 0.5, 0.7);
    g.tube(
      [
        [x, 2.06, z + 0.04],
        [x, 2.09, z + 0.13],
        [x, 2.05, z + 0.16],
      ],
      0.008,
      4,
    );
    g.mat(K.paint, [0.52, 0.06, 0.05], 0.45, 0.2);
    g.lathe(
      x,
      z + 0.17,
      [
        [0.085, 1.62],
        [0.135, 1.9],
        [0.142, 1.905],
        [0.128, 1.9],
        [0.09, 1.7],
      ],
      12,
    );
    g.mat(K.sand, [0.62, 0.52, 0.38], 0.95);
    g.disc(x, 1.845, z + 0.17, 0.122, 10);
    g.mat(K.metal, 0x55595a, 0.5, 0.7);
    g.tube(
      [
        [x - 0.135, 1.9, z + 0.17],
        [x - 0.09, 2.03, z + 0.165],
        [x, 2.07, z + 0.16],
        [x + 0.09, 2.03, z + 0.165],
        [x + 0.135, 1.9, z + 0.17],
      ],
      0.005,
      4,
    );
    g.mat(K.plain, [0.85, 0.82, 0.74], 0.6);
    g.push();
    g.sub(x, 0, z + 0.17);
    mcLetters(g, 'FIRE', -0.072, 1.745, 0.122, 0.05);
    g.pop();
  }
  /* two benches worn by elbows, a pot of drinking water on its stand, brass tumbler on a chain */
  for (const [u, l] of [
    [-4.8, 2.0],
    [5.65, 1.7],
  ]) {
    const c = z + 0.42;
    whTeak(g, 1.15);
    for (let i = 0; i < 4; i++) g.box(u - l / 2, W.fl + 0.43, c - 0.2 + i * 0.105, u + l / 2, W.fl + 0.465, c - 0.11 + i * 0.105);
    for (let i = 0; i < 3; i++)
      g.box(u - l / 2, W.fl + 0.6 + i * 0.13, c - 0.29 - i * 0.02, u + l / 2, W.fl + 0.69 + i * 0.13, c - 0.265 - i * 0.02);
    g.mat(K.paint, [0.13, 0.15, 0.14], 0.5, 0.4);
    for (const x of [-l / 2 + 0.15, l / 2 - 0.15]) {
      g.tube(
        [
          [u + x, W.fl, c + 0.22],
          [u + x, W.fl + 0.42, c + 0.16],
          [u + x, W.fl + 0.43, c - 0.2],
          [u + x, W.fl + 0.96, c - 0.33],
        ],
        0.017,
        5,
      );
      g.tube(
        [
          [u + x, W.fl, c - 0.26],
          [u + x, W.fl + 0.43, c - 0.2],
        ],
        0.017,
        5,
      );
    }
  }
  {
    const u = -2.35,
      v = z + 0.3,
      y = W.fl;
    whTeak(g, 0.8);
    for (const [a, b] of [
      [-0.22, -0.2],
      [0.22, -0.2],
      [-0.22, 0.2],
      [0.22, 0.2],
    ])
      g.box(u + a - 0.025, y, v + b - 0.025, u + a + 0.025, y + 0.52, v + b + 0.025, 'd');
    g.box(u - 0.27, y + 0.5, v - 0.25, u + 0.27, y + 0.54, v + 0.25);
    g.mat(K.terra, [0.62, 0.32, 0.2], 0.8);
    g.lathe(
      u,
      v,
      [
        [0.09, y + 0.54],
        [0.21, y + 0.66],
        [0.235, y + 0.78],
        [0.19, y + 0.92],
        [0.095, y + 0.99],
        [0.085, y + 1.03],
        [0.12, y + 1.07],
        [0.1, y + 1.07],
      ],
      16,
    );
    g.mat(K.metal, 0xc4c8ca, 0.25, 0.9);
    g.lathe(
      u,
      v,
      [
        [0.125, y + 1.075],
        [0.12, y + 1.09],
        [0.01, y + 1.1],
      ],
      14,
    );
    g.lathe(
      u + 0.19,
      v + 0.12,
      [
        [0.028, y + 0.54],
        [0.036, y + 0.64],
        [0.032, y + 0.64],
        [0.026, y + 0.55],
      ],
      10,
    );
    g.tube(
      [
        [u + 0.19, y + 0.63, v + 0.155],
        [u + 0.26, y + 0.4, v + 0.2],
        [u + 0.24, y + 0.52, v + 0.08],
      ],
      0.003,
      3,
    );
  }
  yield 0;
  /* the writer of applications: a small table with a typewriter at the last arch, paper under a stone, his stool, a black umbrella */
  {
    const u = 8.45,
      v = -1.12,
      y = W.fl;
    whTeak(g, 1.1);
    g.box(u - 0.62, y + 0.68, v - 0.34, u + 0.62, y + 0.72, v + 0.34);
    for (const [a, b] of [
      [-0.56, -0.28],
      [0.56, -0.28],
      [-0.56, 0.28],
      [0.56, 0.28],
    ])
      g.box(u + a - 0.025, y, v + b - 0.025, u + a + 0.025, y + 0.68, v + b + 0.025, 'td');
    g.box(u - 0.58, y + 0.56, v - 0.3, u + 0.58, y + 0.68, v - 0.27);
    g.mat(K.paint, [0.1, 0.13, 0.12], 0.35, 0.5);
    const Y = y + 0.72;
    g.push();
    g.sub(u - 0.05, Y, v, PI);
    g.box(-0.17, 0, -0.15, 0.17, 0.055, 0.17);
    g.extrude(
      [
        [-0.15, 0.055],
        [0.12, 0.055],
        [0.02, 0.14],
        [-0.15, 0.15],
      ].map(q => [q[0], q[1]]),
      [],
      -0.165,
      0.165,
      true,
    );
    g.mat(K.rubber, [0.06, 0.06, 0.06], 0.6);
    g.tube(
      [
        [-0.2, 0.165, -0.1],
        [0.2, 0.165, -0.1],
      ],
      0.021,
      9,
    );
    g.mat(K.metal, 0xb6babb, 0.3, 0.9);
    g.box(-0.19, 0.135, -0.135, 0.19, 0.15, -0.125);
    g.tube(
      [
        [-0.2, 0.165, -0.1],
        [-0.235, 0.165, -0.1],
      ],
      0.013,
      7,
    );
    g.tube(
      [
        [0.2, 0.165, -0.1],
        [0.235, 0.165, -0.1],
      ],
      0.013,
      7,
    );
    g.tube(
      [
        [-0.19, 0.17, -0.09],
        [-0.225, 0.185, -0.02],
      ],
      0.004,
      4,
    );
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 10; i++) {
        const x = -0.135 + i * 0.028 + r * 0.007,
          zz = 0.04 + r * 0.031,
          h = 0.098 - r * 0.014;
        g.mat(K.plain, [0.8, 0.77, 0.68], 0.4);
        g.disc(x, h, zz, 0.0092, 6);
        g.mat(K.metal, 0x55595a, 0.4, 0.8);
        g.tube(
          [
            [x, 0.055, zz],
            [x, h - 0.001, zz],
          ],
          0.003,
          3,
        );
      }
    g.mat(K.plain, [0.84, 0.81, 0.72], 0.8);
    g.quad([-0.105, 0.15, -0.082], [0.105, 0.15, -0.082], [0.105, 0.33, -0.135], [-0.105, 0.33, -0.135]);
    g.quad([0.105, 0.15, -0.083], [-0.105, 0.15, -0.083], [-0.105, 0.33, -0.136], [0.105, 0.33, -0.136]);
    g.pop();
    for (const [x, zz, a, h] of [
      [-0.42, 0.1, 0.1, 0.06],
      [0.4, 0.16, -0.2, 0.035],
      [0.42, -0.16, 0.15, 0.05],
    ]) {
      g.push();
      g.sub(u + x, Y, v + zz, a);
      g.mat(K.plain, [0.78, 0.73, 0.6], 0.85);
      g.box(-0.105, 0, -0.148, 0.105, h, 0.148, 'd');
      g.mat(K.basalt, [0.5, 0.5, 0.5], 0.8);
      g.ball(0, h + 0.02, 0, 0.045, 0.026, 7, 4, null, -1);
      g.pop();
    }
    g.mat(K.timber, [0.36, 0.24, 0.15], 0.7);
    g.lathe(
      u,
      v - 0.72,
      [
        [0.15, y + 0.42],
        [0.16, y + 0.45],
        [0.005, y + 0.455],
      ],
      12,
    );
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      g.tube(
        [
          [u + Math.sin(a) * 0.09, y + 0.43, v - 0.72 + Math.cos(a) * 0.09],
          [u + Math.sin(a) * 0.17, y, v - 0.72 + Math.cos(a) * 0.17],
        ],
        0.014,
        5,
      );
    }
    g.mat(K.cotton, [0.03, 0.03, 0.035], 0.9);
    g.lathe(
      u + 0.72,
      v - 0.98,
      [
        [0.012, y + 0.06],
        [0.05, y + 0.22],
        [0.035, y + 0.55],
        [0.012, y + 0.74],
      ],
      8,
    );
    g.mat(K.timber, [0.3, 0.19, 0.11], 0.5);
    g.tube(
      [
        [u + 0.72, y + 0.72, v - 0.98],
        [u + 0.72, y + 0.9, v - 0.98],
        [u + 0.755, y + 0.94, v - 0.98],
        [u + 0.79, y + 0.9, v - 0.98],
      ],
      0.01,
      5,
    );
    whTeak(g, 0.7);
    g.box(u - 0.64, y + 0.54, v + 0.3, u + 0.64, y + 0.86, v + 0.335, 'b');
  }
  yield 0;
  /* tube lamps on the wall with their wire in casing, the meter cupboard, three goose-neck lamps over the board, two cooling units with their stains, pots on the low wall */
  for (const u of [-6.4, 5.65]) {
    g.mat(K.paint, [0.7, 0.72, 0.7], 0.5, 0.2);
    g.box(u - 0.64, 3.62, z, u + 0.64, 3.68, z + 0.07);
    g.mat(K.ceramic, 0xf4faf6, 0.2, 0, 0.085);
    g.tube(
      [
        [u - 0.58, 3.6, z + 0.055],
        [u + 0.58, 3.6, z + 0.055],
      ],
      0.017,
      7,
    );
    g.mat(K.plain, [0.55, 0.54, 0.48], 0.7);
    g.box(u - 0.013, 3.68, z, u + 0.013, 4.16, z + 0.02);
  }
  g.mat(K.plain, [0.55, 0.54, 0.48], 0.7);
  g.box(-10.05, 4.06, z, 10.05, 4.09, z + 0.022);
  g.box(-9.62, 1.9, z, -9.59, 4.06, z + 0.02);
  g.mat(K.paint, [0.42, 0.44, 0.42], 0.5, 0.4);
  g.box(-9.95, 1.35, z, -9.3, 2.1, z + 0.2);
  g.mat(K.ceramic, [0.25, 0.28, 0.28], 0.15);
  g.box(-9.86, 1.68, z + 0.2, -9.62, 1.98, z + 0.207, 'b');
  for (const u of [-3.1, 0, 3.1]) {
    g.mat(K.paint, [0.12, 0.15, 0.14], 0.5, 0.4);
    g.tube(
      [
        [u, 4.7, 0.1],
        [u, 5.02, 0.22],
        [u, 5.1, 0.48],
        [u, 4.98, 0.66],
      ],
      0.014,
      5,
    );
    g.lathe(
      u,
      0.7,
      [
        [0.03, 5.0],
        [0.15, 4.88],
        [0.155, 4.86],
        [0.13, 4.875],
        [0.02, 4.96],
      ],
      12,
    );
    g.mat(K.ceramic, 0xffe2b0, 0.3, 0, 0.3);
    g.ball(u, 4.9, 0.7, 0.042, 0.05, 8, 5, null, -1);
  }
  for (const [u, y] of [
    [-7.15, 5.05],
    [4.3, 5.05],
  ]) {
    g.mat(K.plain, [0.72, 0.71, 0.66], 0.6, 0.1);
    g.box(u - 0.4, y, 0.06, u + 0.4, y + 0.56, 0.36);
    g.mat(K.plain, [0.1, 0.1, 0.1], 0.7);
    g.disc(0, 0, 0, 0.001, 3);
    g.push();
    g.sub(u - 0.08, y + 0.28, 0.361);
    g.extrude(ring(0, 0, 0.21, 18), [], 0, 0.004);
    g.mat(K.metal, 0x84898a, 0.5, 0.6);
    for (let i = 0; i < 5; i++) g.extrude(ring(0, 0, 0.2 - i * 0.04, 18), [ring(0, 0, 0.193 - i * 0.04, 18)], 0.004, 0.012);
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 4;
      g.box(-0.21 * Math.abs(Math.cos(a)) - 0.003, -0.003, 0.004, 0.21 * Math.abs(Math.cos(a)) + 0.003, 0.003, 0.01);
    }
    g.pop();
    g.mat(K.paint, [0.25, 0.27, 0.26], 0.6, 0.4);
    for (const s of [-0.3, 0.3]) {
      g.box(u + s - 0.02, y - 0.04, 0, u + s + 0.02, y, 0.38);
      g.tube(
        [
          [u + s, y - 0.3, 0.01],
          [u + s, y - 0.02, 0.34],
        ],
        0.012,
        4,
      );
    }
    g.mat(K.plain, [0.62, 0.62, 0.58], 0.7);
    g.tube(
      [
        [u + 0.33, y + 0.1, 0.1],
        [u + 0.47, y - 0.1, 0.05],
        [u + 0.47, 4.95, 0.05],
        [u + 0.47, 4.88, 0.24],
      ],
      0.011,
      4,
    );
  }
  for (const [u, s, k] of [
    [-9.0, 1, 0],
    [-6.15, 0.8, 1],
    [-5.4, 0.9, 0],
    [5.3, 0.85, 1],
    [6.1, 1, 0],
    [9.1, 0.9, 1],
  ]) {
    const v = -0.28,
      y = 1.09;
    g.mat(K.terra, [0.6, 0.3, 0.19], 0.85);
    g.lathe(
      u,
      v,
      [
        [0.075 * s, y],
        [0.115 * s, y + 0.19 * s],
        [0.128 * s, y + 0.19 * s],
        [0.128 * s, y + 0.22 * s],
        [0.105 * s, y + 0.22 * s],
        [0.1 * s, y + 0.17 * s],
      ],
      12,
    );
    g.mat(K.bark, [0.22, 0.16, 0.11], 0.95);
    g.disc(u, y + 0.175 * s, v, 0.1 * s, 9);
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        t = i / 15,
        l = (0.17 + 0.12 * R()) * s,
        w = (k ? 0.03 : 0.018) * s,
        q = [Math.sin(a), Math.cos(a)],
        h = y + (0.18 + 0.3 * t) * s,
        e = h + (0.1 + 0.1 * R()) * s;
      k ? g.mat(K.palm, [0.55 + 0.5 * R(), 0.62 + 0.2 * R(), 0.22], 0.6) : g.mat(K.palm, [0.28, 0.52 + 0.2 * R(), 0.2], 0.6);
      const p0 = [u, h, v],
        pm = [u + q[0] * l * 0.55, e, v + q[1] * l * 0.55],
        p1 = [u + q[0] * l, e - 0.03 * s, v + q[1] * l],
        n = [q[1] * w, 0, -q[0] * w],
        A = (p, m) => [p[0] + n[0] * m, p[1], p[2] + n[2] * m];
      g.quad(A(p0, -0.2), A(p0, 0.2), A(pm, 1), A(pm, -1));
      g.quad(A(pm, -1), A(pm, 1), A(p1, 0.1), A(p1, -0.1));
      g.quad(A(p0, 0.2), A(p0, -0.2), A(pm, -1), A(pm, 1));
      g.quad(A(pm, 1), A(pm, -1), A(p1, -0.1), A(p1, 0.1));
    }
  }
  /* damp under the sills, plaster that has come off, cable that crosses the front */
  for (const [x, y, w, h] of [
    [-9.4, 5.15, 0.7, 0.5],
    [6.3, 8.55, 0.8, 0.4],
    [-3.0, 5.35, 0.5, 0.35],
  ])
    brickPatch(g, x, y, w, h, R, 0.008);
  g.mat(K.cable, [0.05, 0.05, 0.05], 0.7);
  for (const [y, s] of [
    [4.94, 0.05],
    [4.9, 0.09],
  ]) {
    const P = [];
    for (let i = 0; i <= 22; i++) P.push([lerp(-W.hw, W.hw, i / 22), y - s * Math.abs(Math.sin(i * 1.3)), 0.225 + 0.01 * (i & 1)]);
    g.tube(P, 0.008, 4);
  }
  add(g, 'fine');
  yield 0;
}

/* ---------- put up while the city is loading ---------- */
function whPut(q, n, o = {}) {
  const m = q instanceof THREE.Object3D ? q : new THREE.Mesh(q.geo(), MAT.kit);
  m.matrixAutoUpdate = false;
  m.position.set(WHS.x, CURB, WHS.z);
  m.rotation.y = WHS.yaw;
  m.updateMatrix();
  m.castShadow = o.cast !== false;
  m.receiveShadow = true;
  m.userData.lm = 'ward house ' + n;
  if (m.geometry.index) onceOnGPU(m.geometry);
  scene.add(m);
  return m;
}
function whAdd(g, n) {
  if (!g.v) return;
  const m = whPut(g, n);
  m.visible = WHS.on;
  WHS.m.push(m);
}
function whSolids() {
  const W = WHS,
    y0 = CURB,
    add = (u0, v0, u1, v1, h) => {
      const [x, z] = W.w((u0 + u1) / 2, (v0 + v1) / 2);
      return addSolid(x, z, Math.abs(u1 - u0) / 2, Math.abs(v1 - v0) / 2, W.yaw, h + y0);
    },
    hw = W.hw,
    a = W.hall,
    b = W.read,
    z = -W.gal,
    D = z - 0.27;
  for (let i = 0; i < 8; i++) {
    const u = clamp(whU(i), -hw + 0.39, hw - 0.39);
    add(u - 0.39, -0.56, u + 0.39, 0.02, W.y1);
  }
  for (let i = 0; i < 7; i++) if (i !== 3) add(whU(i) + 0.38, -0.56, whU(i + 1) - 0.38, 0, 1.09);
  /* the wall with the door in it, outer walls, what lies behind and beside the rooms */ add(-hw, D, W.door[0], z, W.y1);
  add(W.door[1], D, hw, z, W.y1);
  for (const s of [-1, 1]) add(s < 0 ? -hw : hw - 0.25, -W.d, s < 0 ? -hw + 0.25 : hw, 0, W.y2);
  add(-hw, D - 8.4 - 0.1, a[0] - a[1], D, W.y1);
  add(-hw, -W.d, hw, D - 8.4, W.y1);
  /* between hall and reading room: a wall with a doorway */ const p0 = a[0] + a[1],
    p1 = b[0] - b[1];
  add(p0, D - 3.1, p1, D, W.y1);
  add(p0, D - 8.4, p1, D - 4.3, W.y1);
  W.leaf = add(W.door[0], z - 0.16, W.door[1], z - 0.04, 3.2);
  SOLID.h[W.leaf] = -9;
  const deck = (u0, v0, u1, v1, y) => {
    const [x, zz] = W.w((u0 + u1) / 2, (v0 + v1) / 2);
    addDeck(x, zz, Math.abs(u1 - u0) / 2, Math.abs(v1 - v0) / 2, W.yaw, y + y0);
  };
  deck(-hw + 0.2, D - 8.4, hw - 0.2, -0.29, W.fl);
  deck(whU(3) + 0.3, -0.32, whU(4) - 0.3, 0, 0.16);
}
function buildWardHouse() {
  const W = WHS;
  let g = new GB(52000);
  whFar(g);
  W.far.push(whPut(g, 'walls'));
  g = new GB(60);
  whDark(g);
  W.dark = whPut(g, 'dark', { cast: false });
  whSolids();
  W.cv = cv(WHP.W, WHP.H);
  whPaint();
  const t = (W.tex = new THREE.CanvasTexture(W.cv));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (typeof signFonts !== 'undefined' && signFonts.p)
    signFonts.p
      .then(() => {
        whPaint();
        t.needsUpdate = true;
      })
      .catch(() => {});
  W.sign = patch(std({ map: t, roughness: 0.62 }), 'gsign', { emis: 'totalEmissiveRadiance+=diffuseColor.rgb*.22*uGlow;' });
  W.far.push(whPut(new THREE.Mesh(whPlates(), W.sign), 'boards', { cast: false }));
}
for (const [u, v, i, r] of [
  [-6.4, -1.2, 0.5, 7],
  [5.65, -1.2, 0.5, 7],
  [0, 1.6, 0.8, 11],
]) {
  const q = WHS.w(u, v);
  EXTRA_LIGHTS.push([q[0], q[1], i, r]);
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    buildWardHouse();
  };
}
{
  const f = landmarkRoofs;
  landmarkRoofs = function () {
    f();
    const W = WHS;
    ROOF.lm.push({
      x: W.x,
      z: W.z,
      c: W.c,
      s: W.s,
      R: 14,
      box: [
        [-W.hw - 0.9, -W.d - 0.9, W.hw + 0.9, 0.9, 0, W.y2 + 1.2 + CURB],
        [-7, -10.5, 7, -2.6, 9, 12.4 + CURB],
      ],
      rnd: [],
    });
  };
}
