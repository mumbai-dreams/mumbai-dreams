/* ============================================================
   10e  STALLS: tea, paan, vada pav, pani puri, sandwich, cane juice and corn sellers, hand barrows and hawkers' mats.
        Each build is modelled once, whole and light, and stamped into the street cells (11d_streetplan.js says where).
        Own frame: customers stand at +z, the seller at -z, x along the street. Tints: 1 paint, 2 roof or umbrella, 3 cloth or its second colour.
        A pattern also carries shut = how it looks after hours, sg = boards [x, y, z, half width, yaw, glow], hw / hd = half its footprint, at = where the seller stands [x, z, yaw], bulbs = 1 if it is lit
   ============================================================ */
let THELA = null;
const STEEL_ = [0.92, 0.94, 0.96],
  IRON_ = 0x2a2623;
/* wrap one picture cell round the tube or lathe drawn since corner b: seg corners round, n rings along it */
function cellOn(g, b, seg, c, turns = 1) {
  const U = g.uv.a,
    m = g.v - b,
    w = seg + 1,
    n = m / w;
  for (let i = 0; i < m; i++) {
    const j = i % w,
      k = (i / w) | 0;
    U[(b + i) * 2] = c[0] + c[2] * (((j / seg) * turns) % 1.0001);
    U[(b + i) * 2 + 1] = c[1] + c[3] * (1 - k / Math.max(1, n - 1));
  }
}
/* a mound of something loose, its skin from one cell */
function mound(g, lay, tint, x, y, z, r, h, c, k = 0.12, seg = 9, rings = 3) {
  g.mat(lay, tint, 0.6);
  const b = g.v;
  g.ball(x, y, z, r, h, seg, rings, c, 0, x * 7);
  if (k) tuft(g, b, x, y, z, k);
}
/* open steel bowl or tub, filled to the brim */
function bowlAt(g, x, y, z, r, h, lay, tint, c, seg = 9) {
  g.mat(K.brass, STEEL_, 0.7, 0.85);
  g.lathe(
    x,
    z,
    [
      [r * 0.62, y],
      [r * 0.92, y + h * 0.5],
      [r, y + h],
      [r * 0.93, y + h * 0.96],
    ],
    seg,
  );
  if (lay !== undefined) mound(g, lay, tint, x, y + h * 0.8, z, r * 0.93, h * 0.34, c, 0.05, seg, 2);
}
/* frying pan on the go: black iron, hot oil, what floats in it */
function kadhaiAt(g, R, x, y, z, r, n, seg = 12) {
  g.mat(K.paint, IRON_, 0.8, 0.4);
  g.lathe(
    x,
    z,
    [
      [r * 0.35, y],
      [r * 0.8, y + r * 0.22],
      [r, y + r * 0.52],
      [r * 0.97, y + r * 0.55],
      [r * 0.86, y + r * 0.36],
    ],
    seg,
  );
  g.mat(K.ceramic, [0.42, 0.23, 0.045], 0.5);
  g.disc(x, y + r * 0.4, z, r * 0.9, seg);
  for (const s of [-1, 1]) {
    g.mat(K.paint, IRON_, 0.8, 0.4);
    g.tube(
      [
        [x + s * r * 0.93, y + r * 0.5, z - 0.05],
        [x + s * r * 1.16, y + r * 0.6, z - 0.04],
        [x + s * r * 1.16, y + r * 0.6, z + 0.04],
        [x + s * r * 0.93, y + r * 0.5, z + 0.05],
      ],
      0.007,
      4,
    );
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + 1,
      d = i ? r * 0.56 : r * 0.08;
    g.mat(K.veg, [R.r(0.85, 1.05), R.r(0.78, 0.95), 0.8], 0.5);
    g.ball(x + Math.cos(a) * d, y + r * 0.39, z + Math.sin(a) * d, r * 0.2, r * 0.17, 7, 2, VEG.fried, -0.1, i);
  }
}
/* gas ring in a steel tray: n burners along x, blue flames under them */
function stoveAt(g, x, y, z, n, step = 0.32) {
  const w = n * step;
  g.mat(K.galv, 0xa39d92, 0.7, 0.4);
  g.box(x - w / 2, y, z - 0.16, x + w / 2, y + 0.075, z + 0.16, 'd');
  for (let i = 0; i < n; i++) {
    const X = x + (i - (n - 1) / 2) * step;
    g.mat(K.brass, 0xa8874a, 0.8, 0.7);
    g.lathe(
      X,
      z,
      [
        [0.06, y + 0.075],
        [0.062, y + 0.092],
        [0.02, y + 0.096],
      ],
      8,
    );
    g.mat(K.ceramic, 0x4a9cff, 0.3, 0, 0.5);
    g.lathe(
      X,
      z,
      [
        [0.045, y + 0.09],
        [0.06, y + 0.112],
        [0.03, y + 0.135],
      ],
      7,
    );
    g.mat(K.paint, IRON_, 0.7, 0.3);
    for (let q = 0; q < 3; q++) {
      const a = (q / 3) * TAU + 0.4;
      g.tube(
        [
          [X + Math.cos(a) * 0.125, y + 0.075, z + Math.sin(a) * 0.125],
          [X + Math.cos(a) * 0.1, y + 0.135, z + Math.sin(a) * 0.1],
          [X, y + 0.138, z],
        ],
        0.006,
        3,
      );
    }
  }
}
/* showcase: aluminium edges, steel back and floor, n shelves; the panes are too clean to see */
function caseAt(g, x0, y0, z0, x1, y1, z1, n = 0) {
  g.mat(K.galv, 0xffffff, 0.5, 0.55);
  const e = 0.009,
    L = (a, b, c, d, h, f) => g.box(a - e, b - e, c - e, d + e, h + e, f + e);
  for (const x of [x0, x1]) for (const z of [z0, z1]) L(x, y0, z, x, y1, z);
  for (const y of [y0, y1]) {
    for (const z of [z0, z1]) L(x0, y, z, x1, y, z);
    for (const x of [x0, x1]) L(x, y, z0, x, y, z1);
  }
  g.box(x0, y0, z0 - 0.004, x1, y1, z0 + 0.004);
  g.quad([x0, y1 + e, z1], [x1, y1 + e, z1], [x1, y1 + e, z0], [x0, y1 + e, z0]);
  g.quad([x0, y0 + e, z1], [x1, y0 + e, z1], [x1, y0 + e, z0], [x0, y0 + e, z0]);
  for (let i = 1; i <= n; i++) g.box(x0, y0 + ((y1 - y0) * i) / (n + 1), z0, x1, y0 + ((y1 - y0) * i) / (n + 1) + 0.006, z1, 'lr');
}
/* a slab of pav, a by b buns, still joined at the hip */
function pavAt(g, R, x, y, z, a, b, r = 0.04) {
  for (let i = 0; i < a; i++)
    for (let j = 0; j < b; j++) {
      const k = R.r(0.86, 1.06);
      g.mat(K.food, [k, k, k], 0.5);
      g.ball(x + (i - (a - 1) / 2) * r * 1.86, y + r * 0.55, z + (j - (b - 1) / 2) * r * 1.86, r, r * 0.72, 7, 2, FOOD.pav, -0.55, R() * 6);
    }
}
/* a stack of sliced loaves lying side by side */
function loafAt(g, x, y, z, w, h, d, t = 1) {
  g.mat(K.food, [t, t, t], 0.5);
  g.boxUV(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, {
    f: FOOD.slice,
    b: FOOD.slice,
    l: FOOD.slices,
    r: FOOD.slices,
    t: FOOD.slices,
  });
}
/* ear of corn from a to b; husk: leaves peeled back round the lower half */
function cobAt(g, a, b, r, cell, husk) {
  const m = [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5), lerp(a[2], b[2], 0.5)],
    v = g.v;
  g.mat(K.food, 0xffffff, 0.5);
  g.tube([a, m, b], r, 6, r * 0.55);
  cellOn(g, v, 6, FOOD[cell]);
  if (husk) {
    g.mat(K.food, 0xffffff, 0.6);
    const q = g.v;
    g.tube(
      [
        [lerp(a[0], b[0], -0.18), lerp(a[1], b[1], -0.18), lerp(a[2], b[2], -0.18)],
        a,
        [lerp(a[0], b[0], 0.55), lerp(a[1], b[1], 0.55) + 0.004, lerp(a[2], b[2], 0.55)],
      ],
      r * 0.45,
      6,
      r * 1.3,
    );
    cellOn(g, q, 6, FOOD.husk);
  }
}
/* street umbrella: eight gores in two colours, a scalloped hem that flaps, ribs and pole. y = height of the rim */
function brollyAt(g, x, y, z, r, h, q, foot = 0) {
  const n = 8,
    top = y + h;
  if (q === 2) {
    /* folded for the night, a string round it */ g.mat(K.galv, 0xffffff, 0.5, 0.55);
    g.tube(
      [
        [x, foot, z],
        [x, top + 0.06, z],
      ],
      0.019,
      4,
    );
    g.slot(K.canvas, 2, 0.5);
    g.tube(
      [
        [x, top - r * 0.98, z],
        [x + 0.01, top - r * 0.8, z],
        [x, top - r * 0.38, z],
        [x, top, z],
      ],
      0.095,
      7,
      0.022,
    );
    g.slot(K.canvas, 3, 0.5);
    g.tube(
      [
        [x, top - r * 0.66, z],
        [x, top - r * 0.6, z],
      ],
      0.092,
      7,
    );
    if (!foot) {
      g.mat(K.concrete, 0xa39d92, 0.6);
      g.lathe(
        x,
        z,
        [
          [0.2, 0],
          [0.19, 0.09],
          [0.05, 0.11],
        ],
        7,
      );
    }
    return;
  }
  for (let j = 0; j < n; j++) {
    const a0 = (j / n) * TAU,
      da = TAU / n,
      P = (u, v) => {
        const a = a0 + da * u,
          sag = 1 - 0.055 * Math.sin(u * PI) * v,
          R_ = r * Math.min(v, 1) * sag;
        return v <= 1
          ? [x + Math.sin(a) * R_, top - h * Math.pow(v, 1.55) - 0.03 * Math.sin(u * PI) * v * v, z + Math.cos(a) * R_, 1, 0.03 * v]
          : [
              x + Math.sin(a) * r * 0.985 * sag,
              y - 0.03 * Math.sin(u * PI) - 0.13 * (0.35 + 0.65 * Math.sin(u * PI)),
              z + Math.cos(a) * r * 0.985 * sag,
              0.9,
              0.28,
            ];
      };
    g.slot(K.canvas, j & 1 ? 3 : 2, 0.5);
    if (q)
      g.sheet(
        1,
        1,
        (u, v) => P(u, v),
        (u, v) => [u * r * 0.7, v * r],
        { back: 1 },
      );
    else
      g.sheet(
        2,
        4,
        (u, v) => P(u, v > 0.99 ? 1.2 : v / 0.75),
        (u, v) => [u * r * 0.75, v * r * 1.25],
        { back: 1, vs: [0, 0.28, 0.55, 0.75, 1] },
      );
  }
  g.mat(K.galv, 0xffffff, 0.5, 0.55);
  g.tube(
    [
      [x, foot, z],
      [x, top + 0.06, z],
    ],
    0.019,
    q ? 3 : 6,
  );
  if (q) return;
  for (let j = 0; j < n; j++) {
    const a = (j / n) * TAU,
      s = Math.sin(a),
      c = Math.cos(a);
    g.tube(
      [
        [x + s * r * 0.985, y + 0.012, z + c * r * 0.985],
        [x + s * r * 0.5, top - h * 0.36, z + c * r * 0.5],
        [x, top - 0.03, z],
      ],
      0.0045,
      3,
    );
    g.tube(
      [
        [x + s * r * 0.5, top - h * 0.38, z + c * r * 0.5],
        [x, y - 0.05, z],
      ],
      0.004,
      3,
    );
  }
  if (!foot) {
    g.mat(K.concrete, 0xa39d92, 0.6);
    g.lathe(
      x,
      z,
      [
        [0.2, 0],
        [0.19, 0.09],
        [0.05, 0.11],
      ],
      9,
    );
  }
}
/* tarpaulin on four bamboos: w by d, yb at the back, yf at the front, hangs over at the front */
function tarpRoof(g, R, w, zb, zf, yb, yf, q, lay = K.tarp) {
  const bag = R.r(0.07, 0.13),
    ph = R() * 6,
    P = (u, v) => [
      (u - 0.5) * (w + 0.24),
      lerp(yb, yf, v) - bag * Math.sin(u * PI) * Math.sin(v * PI) - 0.02 * Math.sin(u * 11 + ph) * v,
      lerp(zb - 0.1, zf + 0.12, v),
      1 - 0.1 * Math.sin(v * PI),
      0.1 * Math.sin(v * PI),
    ];
  g.slot(lay, 2, 0.5);
  g.sheet(q ? 2 : 7, q ? 1 : 4, P, (u, v) => [u * w, -v * (zf - zb)], { back: 1 });
  g.sheet(
    q ? 1 : 7,
    1,
    (u, v) => {
      const p = P(u, 1);
      return [p[0], p[1] - v * 0.17 * (0.8 + 0.2 * Math.sin(u * 15 + ph)), p[2] + 0.01 * Math.sin(u * 19 + ph) * v, 0.94, 0.05 + 0.5 * v];
    },
    (u, v) => [u * w, -(zf - zb) - v * 0.17],
    { back: 1 },
  );
  g.mat(K.bamboo, 0xffffff, 0.5);
  for (const s of [-1, 1]) {
    const x = (s * w) / 2;
    g.tube(
      [
        [x, 0, zb],
        [x + 0.01, yb * 0.5, zb],
        [x, yb + 0.06, zb],
      ],
      0.024,
      q ? 3 : 6,
      0.02,
    );
    g.tube(
      [
        [x, 0, zf],
        [x - 0.008, yf * 0.5, zf],
        [x, yf + 0.05, zf],
      ],
      0.024,
      q ? 3 : 6,
      0.02,
    );
  }
  if (!q)
    for (const [z, y] of [
      [zb, yb],
      [zf, yf],
    ])
      g.tube(
        [
          [-w / 2 - 0.14, y - 0.005, z],
          [0, y - 0.02, z],
          [w / 2 + 0.14, y, z],
        ],
        0.018,
        5,
      );
}
/* wavy iron on angle posts */
function tinRoof(g, w, zb, zf, yb, yf, q, posts = 1) {
  const X = w / 2 + 0.12,
    d = zf + 0.16 - zb + 0.08,
    m = q ? 1 : Math.round((X * 4) / WAVE);
  g.slot(K.corrugated, 2, 0.5);
  g.sheet(
    m,
    1,
    (u, v, i) => [lerp(-X, X, u), lerp(yb, yf, v) + (q ? 0 : i & 1 ? -0.011 : 0.011), lerp(zb - 0.08, zf + 0.16, v)],
    (u, v) => [u * X * 2, -v * d],
    { back: 1, cr: q ? 0 : 0.5 },
  );
  if (!posts) return;
  g.mat(K.paint, 0x4a5a5e, 0.6, 0.3);
  for (const s of [-1, 1])
    for (const [z, y] of [
      [zb, yb],
      [zf, yf],
    ])
      g.bx((s * w) / 2, 0, z, 0.034, y - 0.01, 0.034, 'd');
  if (!q) {
    for (const [z, y] of [
      [zb, yb],
      [zf, yf],
    ])
      g.box(-w / 2, y - 0.055, z - 0.015, w / 2, y - 0.018, z + 0.015);
    for (const s of [-1, 1]) g.box((s * w) / 2 - 0.015, lerp(yb, yf, 0.5) - 0.1, zb, (s * w) / 2 + 0.015, lerp(yb, yf, 0.5) - 0.07, zf);
  }
}
/* the working table: painted sheet on three sides, steel top with a rolled edge, a shelf behind */
function counterAt(g, w, d, h, q, slot = 1, lay = K.paint) {
  const x = w / 2,
    z = d / 2;
  g.slot(lay, slot, 0.55, 0.1);
  if (q) {
    g.box(-x, 0.03, -z, x, h, z, 'dt');
    g.mat(K.galv, 0xffffff, 0.5, 0.5);
    g.box(-x - 0.03, h - 0.03, -z - 0.02, x + 0.03, h, z + 0.03, 'd');
    return;
  }
  g.box(-x, 0.07, z - 0.02, x, h - 0.03, z, 'td');
  for (const s of [-1, 1]) g.box(s * x - (s > 0 ? 0.02 : 0), 0.07, -z, s * x + (s > 0 ? 0 : 0.02), h - 0.03, z - 0.02, 'tdf');
  g.mat(K.timber, 0xc0a47c, 0.6);
  g.box(-x + 0.02, 0.3, -z + 0.02, x - 0.02, 0.33, z - 0.02, 'd');
  g.mat(K.rubber, 0x1e1b18, 0.5);
  g.quad([-x + 0.02, 0.33, z - 0.021], [-x + 0.02, h - 0.03, z - 0.021], [x - 0.02, h - 0.03, z - 0.021], [x - 0.02, 0.33, z - 0.021]);
  g.mat(K.paint, 0x40494c, 0.6, 0.3);
  for (const a of [-x, x]) for (const b of [-z, z]) g.bx(a, 0, b, 0.036, h - 0.02, 0.036, 'd');
  g.box(-x, 0.055, z - 0.012, x, 0.085, z + 0.012);
  g.box(-x, h - 0.075, z - 0.008, x, h - 0.03, z + 0.012, 'b');
  g.mat(K.galv, 0xffffff, 0.55, 0.55);
  g.box(-x - 0.04, h - 0.028, -z - 0.03, x + 0.04, h, z + 0.045);
  g.box(-x - 0.04, h - 0.055, z + 0.037, x + 0.04, h - 0.02, z + 0.046);
}
/* flat hand cart on four spoked wheels */
function cartAt(g, w, d, y, q) {
  const x = w / 2,
    z = d / 2;
  g.mat(K.wood, 0xe0bc90, 0.6);
  g.box(-x, y - 0.055, -z, x, y, z, q ? '' : 'd');
  g.slot(K.paint, 1, 0.55);
  for (const s of [-1, 1]) {
    g.box(-x, y - 0.15, s * z - 0.014, x, y + 0.07, s * z + 0.014);
    g.box(s * x - 0.014, y - 0.15, -z, s * x + 0.014, y + 0.07, z);
  }
  if (q) {
    g.mat(K.rubber, 0x26231f, 0.5);
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        g.box(s * x * 0.66 - 0.26, 0.08, t * (z + 0.05) - 0.012, s * x * 0.66 + 0.26, 0.6, t * (z + 0.05) + 0.012, 'td');
    return;
  }
  for (const s of [-1, 1]) for (const t of [-1, 1]) wheelAt(g, s * x * 0.66, 0.33, t * (z + 0.055), 0.31);
  g.mat(K.paint, 0x4a4a48, 0.6, 0.4);
  for (const s of [-1, 1]) {
    g.tube(
      [
        [s * x * 0.66, 0.33, -z - 0.05],
        [s * x * 0.66, 0.33, z + 0.05],
      ],
      0.018,
      5,
    );
    for (const t of [-0.6, 0.6]) g.box(s * x * 0.66 - 0.02, 0.33, t * z - 0.02, s * x * 0.66 + 0.02, y - 0.05, t * z + 0.02, 'td');
  }
  g.mat(K.timber, 0xb89a70, 0.5);
  for (const t of [-0.62, 0.62])
    g.tube(
      [
        [x - 0.04, y - 0.06, t * z],
        [x + 0.42, y - 0.02, t * z],
      ],
      0.02,
      6,
      0.017,
    );
  g.tube(
    [
      [x + 0.41, y - 0.02, -0.66 * z],
      [x + 0.41, y - 0.02, 0.66 * z],
    ],
    0.017,
    5,
  );
}
/* plastic stool, one leg of life left in it */
function stoolAt(g, x, z, slot = 3, q = 0) {
  g.slot(K.plastic, slot, 0.6);
  if (q) {
    g.box(x - 0.13, 0.02, z - 0.13, x + 0.13, 0.4, z + 0.13, 'd');
    return;
  }
  g.lathe(
    x,
    z,
    [
      [0.15, 0.37],
      [0.155, 0.4],
      [0.145, 0.415],
      [0.01, 0.42],
    ],
    10,
  );
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + PI / 4;
    g.tube(
      [
        [x + Math.sin(a) * 0.13, 0.39, z + Math.cos(a) * 0.13],
        [x + Math.sin(a) * 0.185, 0, z + Math.cos(a) * 0.185],
      ],
      0.019,
      4,
      0.015,
    );
  }
}
/* a small printed price on a stick */
function tagAt(g, x, y, z, i) {
  g.mat(K.bamboo, 0xffffff, 0.5);
  g.box(x - 0.003, y, z - 0.003, x + 0.003, y + 0.15, z + 0.003, 'td');
  g.mat(K.print, 0xffffff, 0.5);
  const c = PRT.card(i);
  g.boxUV(x - 0.06, y + 0.11, z + 0.004, x + 0.06, y + 0.168, z + 0.007, { f: c, b: c });
}
/* betel leaf: a heart, a little curled */
function leafAt(g, x, y, z, a, s, k) {
  const b = g.v,
    P = [
      [0, -0.52],
      [0.3, -0.44],
      [0.46, -0.12],
      [0.34, 0.22],
      [0, 0.62],
      [-0.34, 0.22],
      [-0.46, -0.12],
      [-0.3, -0.44],
    ],
    c = Math.cos(a),
    n = Math.sin(a);
  g.mat(K.food, [k, k, k * 0.9], 0.4);
  const f = FOOD.leaf,
    put = (u, v, h) =>
      g.vert(
        x + (u * c + v * n) * s,
        y + h * s,
        z + (-u * n + v * c) * s,
        u * 0.3,
        1,
        v * 0.1,
        f[0] + f[2] * (0.5 + u * 0.3),
        f[1] + f[3] * (0.5 + v * 0.3),
      );
  put(0, 0, 0.02);
  for (const p of P) put(p[0], p[1], 0.1 * Math.abs(p[0]) + 0.05 * p[1] * p[1]);
  for (let i = 0; i < 8; i++) g.tri(b, b + 1 + ((i + 1) % 8), b + 1 + i);
}

/* a stall put to bed: tarpaulin over the table with everything on it, tied round with rope, bricks on the hem. w, d, y = the table, h = how high the goods stand on it */
function coverAt(g, R, w, d, y, h, q) {
  const X = w / 2 + 0.06,
    Z = d / 2 + 0.1,
    y0 = 0.26,
    ph = R() * 6,
    side = t => {
      const a = Math.abs(t);
      return a < 0.6 ? [t / 0.6, 0] : [Math.sign(t), (a - 0.6) / 0.4];
    };
  g.slot(K.tarp, 2, 0.5);
  g.sheet(
    q ? 5 : 15,
    q ? 5 : 10,
    (u, v) => {
      const [a, p] = side(u * 2 - 1),
        [b, s] = side(v * 2 - 1),
        k = Math.max(p, s),
        hill = 0.9 + 0.16 * Math.sin((a * 0.5 + 0.5) * 5.2 + ph) - 0.1 * b * b,
        fold = q ? 0 : 0.024;
      return [
        a * (X + 0.05 * p) + Math.sign(a) * fold * Math.sin(b * Z * 21 + ph) * p,
        lerp(y + 0.05 + h * hill, y0 + (q ? 0 : 0.02 * Math.sin((a * X + b * Z) * 9 + ph)), k),
        b * (Z + 0.05 * s) + Math.sign(b) * fold * Math.sin(a * X * 21 + ph) * s,
        1 - 0.12 * k,
      ];
    },
    (u, v) => [u * (w + 1.5), -v * (d + 1.5)],
    { back: 1 },
  );
  g.nearOnly(() => {
    if (q) return;
    g.mat(K.rope, 0xd0b888, 0.5);
    for (const Y of [y0 + 0.22, y - 0.1]) {
      const e = 0.055,
        E = [
          [-X - e, Y, -Z - e],
          [X + e, Y - 0.02, -Z - e],
          [X + e, Y, Z + e],
          [-X - e, Y + 0.02, Z + e],
          [-X - e, Y, -Z - e],
        ];
      g.tube(E, 0.008, 4);
    }
    g.mat(K.brick, 0xffffff, 0.6);
    for (const s of [-1, 1]) g.bx(s * (X - 0.08), 0, Z + 0.16, 0.21, 0.07, 0.1, 'd');
    g.bx(X * 0.35, y + 0.03 + h * 0.55, 0, 0.21, 0.07, 0.1, 'd');
  });
}
/* boards across an opening, an iron bar and a padlock over them */
function boardUp(g, x0, x1, y0, y1, z, q, n) {
  g.slot(K.paint, 1, 0.55, 0, 0.8);
  g.box(x0, y0, z, x1, y1, z + 0.026, 'b');
  if (q) return;
  g.mat(K.rubber, 0x1c1916, 0.7);
  for (let a = 1; a < n; a++) {
    const X = lerp(x0, x1, a / n);
    g.box(X - 0.0035, y0, z + 0.026, X + 0.0035, y1, z + 0.0285, 'btd');
  }
  const Y = lerp(y0, y1, 0.46);
  g.mat(K.paint, 0x4a4742, 0.5, 0.4);
  g.box(x0 - 0.02, Y - 0.022, z + 0.026, x1 + 0.02, Y + 0.022, z + 0.036, 'b');
  g.mat(K.brass, 0xc8a050, 0.8, 0.8);
  g.box(-0.03, Y - 0.095, z + 0.036, 0.03, Y - 0.035, z + 0.058);
  g.mat(K.galv, 0xffffff, 0.6, 0.6);
  g.tube(
    [
      [-0.018, Y - 0.04, z + 0.047],
      [-0.016, Y + 0.006, z + 0.047],
      [0.016, Y + 0.006, z + 0.047],
      [0.018, Y - 0.04, z + 0.047],
    ],
    0.004,
    4,
  );
}

function stalls() {
  if (!STOCK) STOCK = stock();
  if (!WASH) WASH = garments();
  let shut = 0;
  const T = {},
    mk = (k, n, f) => {
      T[k] = [];
      for (let i = 0; i < n; i++) {
        const sd = k.length * 811 + k.charCodeAt(0) * 67 + k.charCodeAt(k.length - 1) * 13 + i * 5003,
          two = (a, b, end) => {
            const g = new GB(5000),
              o = f(g, RNG(sd), i, a) || {};
            if (end) end(g, o, 0);
            const h = g.ix.n;
            g.lite = true;
            f(g, RNG(sd), i, b);
            if (end) end(g, o, 1);
            return Object.assign(g.proto(h), { k, i }, o);
          },
          P = two(0, 1);
        T[k].push(P);
        /* the same after hours (P.shut): no goods, no light, covered or boarded up. ct = table and height of the goods, up = the opening of a cabin; without either it is carried home */ if (
          !P.ct &&
          !P.up
        )
          continue;
        shut = 1;
        P.shut = two(2, 2, (g, o, q) => {
          if (P.ct) coverAt(g, RNG(sd + 1), ...P.ct, q);
          else boardUp(g, ...P.up, q, i === 1 && k === 'paan' ? 2 : 7);
        });
        shut = 0;
        P.shut.sg = P.sg.filter(s => s[1] > 1.6).map(s => s.slice(0, 5).concat(0));
      }
    };
  const glow = (g, v0, y0, y1, n = 5) => (shut ? 0 : lit(g, v0, y0, y1, n)),
    lamp = (g, x, y, z, up = 0.22) => (shut ? 0 : bulb(g, x, y, z, up, 0xffb75a, 1, 9)),
    tray = (g, x, y, z, r, seg = 12) => {
      g.mat(K.brass, STEEL_, 0.7, 0.85);
      g.lathe(
        x,
        z,
        [
          [r * 0.92, y],
          [r, y + 0.022],
          [r * 0.97, y + 0.024],
          [r * 0.9, y + 0.006],
          [0.01, y + 0.006],
        ],
        seg,
      );
    },
    box = (g, i, x0, y0, z0, w, h, d, c, t = 1) => {
      g.mat(i, [t, t, t], 0.5);
      g.boxUV(x0, y0, z0, x0 + w, y0 + h, z0 + d, { f: c, l: c, r: c, t: c, b: c });
    },
    paper = (g, x, y, z, a, k = 4) => {
      g.push();
      g.sub(x, y, z, a);
      g.mat(K.print, 0xe8e4d8, 0.6);
      g.boxUV(-0.1, 0, -0.09, 0.1, 0.022, 0.09, { t: PRT.card(k), f: PRT.card(k), l: PRT.card(k), r: PRT.card(k) });
      g.pop();
    };
  /* bottles of sauce, a row of glasses */
  const squeezy = (g, x, y, z, c) => {
    g.mat(K.plastic, c, 0.5);
    g.lathe(
      x,
      z,
      [
        [0.03, y],
        [0.032, y + 0.11],
        [0.022, y + 0.135],
        [0.006, y + 0.18],
        [0.001, y + 0.182],
      ],
      7,
    );
  };

  /* ---------- vada pav: fryer, showcase, chutneys. 0 under a tarpaulin, 1 under an umbrella, 2 a cart with a tin roof ---------- */
  mk('vada', 3, (g, R, i, q) => {
    const w = [1.7, 1.45, 1.8][i],
      d = 0.74,
      y = i === 2 ? 0.84 : 0.88,
      v0 = g.v;
    if (i === 2) cartAt(g, w, d, y, q);
    else counterAt(g, w, d, y, q);
    const X = -w / 2;
    if (q) {
      g.mat(K.galv, 0x9a9890, 0.5, 0.3);
      g.box(X + 0.06, y, -0.22, X + 0.68, y + 0.48, 0.24, 'd');
      g.mat(K.veg, 0xb0906a, 0.5);
      g.box(X + 0.09, y + 0.03, 0.2, X + 0.65, y + 0.2, 0.246, 'dbtlr');
      g.mat(K.paint, IRON_, 0.7);
      g.box(w / 2 - 0.6, y, -0.22, w / 2 - 0.14, y + 0.24, 0.2, 'd');
      g.mat(K.food, [0.8, 0.5, 0.3], 0.5);
      g.box(-0.1, y, 0.02, w / 2 - 0.66, y + 0.07, 0.3, 'd');
    } else {
      caseAt(g, X + 0.06, y + 0.005, -0.22, X + 0.68, y + 0.49, 0.24, 1);
      for (let n = 0; n < 17; n++) {
        const r = n < 11 ? 0 : 1,
          a = n < 11 ? n : n - 11,
          u = n < 11 ? 4 : 3;
        g.mat(K.veg, [R.r(0.88, 1.06), R.r(0.8, 1), 0.85], 0.5);
        g.ball(
          X + 0.37 + ((a % u) - (u - 1) / 2) * 0.125 + R.r(-0.008, 0.008),
          y + 0.045 + r * 0.06,
          0.13 - Math.floor(a / u) * 0.11 + r * -0.05,
          0.044,
          0.04,
          7,
          2,
          VEG.fried,
          -0.4,
          n,
        );
      }
      pavAt(g, R, X + 0.37, y + 0.26, 0.04, 7, 4);
      pavAt(g, R, X + 0.3, y + 0.315, 0.02, 4, 3);
      stoveAt(g, w / 2 - 0.37, y, -0.04, 1, 0.46);
      kadhaiAt(g, R, w / 2 - 0.37, y + 0.135, -0.04, 0.23, 7);
      g.mat(K.galv, 0xffffff, 0.6, 0.6);
      g.lathe(
        w / 2 - 0.1,
        0.2,
        [
          [0.01, y + 0.008],
          [0.062, y + 0.016],
          [0.07, y + 0.028],
        ],
        8,
      );
      g.tube(
        [
          [w / 2 - 0.12, y + 0.03, 0.18],
          [w / 2 - 0.34, y + 0.1, -0.02],
          [w / 2 - 0.52, y + 0.28, -0.2],
        ],
        0.006,
        4,
      );
      const c0 = X + 0.84;
      bowlAt(g, c0, y, 0.19, 0.085, 0.075, K.food, 0xffffff, FOOD.red);
      bowlAt(g, c0 + 0.19, y, 0.19, 0.085, 0.075, K.food, 0xffffff, FOOD.green);
      bowlAt(g, c0 + 0.02, y, -0.02, 0.1, 0.08, K.food, 0xffffff, FOOD.onionmix);
      tray(g, c0 + 0.24, y, -0.02, 0.1);
      for (let n = 0; n < 9; n++) {
        const a = n * 0.7;
        g.mat(K.ceramic, [0.1, 0.24 + 0.05 * (n % 3), 0.05], 0.6);
        g.tube(
          [
            [c0 + 0.24 + Math.cos(a) * 0.07, y + 0.02 + (n % 3) * 0.01, -0.02 + Math.sin(a) * 0.07],
            [c0 + 0.24, y + 0.035 + (n % 3) * 0.012, -0.02],
            [c0 + 0.24 - Math.cos(a + 0.4) * 0.06, y + 0.022 + (n % 3) * 0.01, -0.02 - Math.sin(a + 0.4) * 0.06],
          ],
          0.0065,
          4,
          0.003,
        );
      }
      paper(g, c0 + 0.1, y, 0.33, 0.2, 3);
      mound(g, K.ceramic, [0.86, 0.62, 0.18], w / 2 - 0.74, y + 0.07, -0.24, 0.1, 0.02, null, 0, 10, 1);
      g.mat(K.brass, STEEL_, 0.7, 0.85);
      g.lathe(
        w / 2 - 0.74,
        -0.24,
        [
          [0.09, y],
          [0.125, y + 0.09],
          [0.118, y + 0.09],
          [0.1, y + 0.06],
        ],
        10,
      );
      tagAt(g, X + 0.52, y + 0.5, 0.22, 1);
    }
    g.stamp(STOCK.lpg[0], w / 2 + 0.24, 0, -0.12, 0.4, 1);
    if (!q) {
      if (i !== 2) {
        pavAt(g, R, -0.35, 0.335, -0.1, 8, 4);
        g.stamp(STOCK.buckets[1], X - 0.24, 0, -0.1, 0.3, 0.9, [
          [0.55, 0.06, 0.04],
          [0.05, 0.16, 0.42],
          [0.05, 0.28, 0.1],
        ]);
      } else g.stamp(STOCK.sackshut[0], X - 0.2, 0, -0.1, 0.3, 0.8);
    }
    const sg = [];
    if (i === 0) {
      tarpRoof(g, R, w + 0.1, -0.52, 0.62, 2.42, 2.12, q);
      sg.push([0, 2.2, 0.665, 0.88, 0, 0.35]);
      if (!q) {
        g.mat(K.timber, 0x9a8468, 0.5);
        g.box(-0.9, 2.02, 0.64, 0.9, 2.375, 0.662, 'b');
      }
    } else if (i === 1) {
      brollyAt(g, 0.05, 2.05, -0.05, 1.18, 0.42, q, y);
      sg.push([0, 0.52, d / 2 + 0.004, 0.62, 0, 0]);
    } else {
      tinRoof(g, w - 0.1, -0.36, 0.38, 2.2, 2.05, q, 0);
      g.mat(K.galv, 0xffffff, 0.5, 0.5);
      for (const s of [-1, 1])
        for (const z of [-0.33, 0.33])
          g.tube(
            [
              [s * (w / 2 - 0.05), y, z],
              [s * (w / 2 - 0.05), z < 0 ? 2.19 : 2.06, z],
            ],
            0.014,
            q ? 3 : 5,
          );
      sg.push([0, 1.93, 0.4, 0.8, 0, 0.3], [0, y - 0.035, d / 2 + 0.018, 0.56, 0, 0]);
    }
    if (!q) {
      lamp(g, -0.25, 1.8, 0.1);
      lamp(g, 0.45, 1.82, 0.05);
    }
    glow(g, v0, y - 0.02, 1.75);
    return { hw: w / 2 + 0.3, hd: 0.5, at: [0.05, -0.78, 0], bulbs: 1, sg, bd: [0, 1], ct: [w, d, y, 0.52] };
  });

  /* ---------- pani puri and bhel. 0 a table in a cloth skirt with a tower of puris, 1 a cane stand on the sea front, 2 a cart ---------- */
  const puris = (g, R, x, y, z, nx, ny, nz, r) => {
      for (let b = 0; b < ny; b++)
        for (let a = 0; a < nx; a++)
          for (let c = 0; c < nz; c++) {
            if (c < nz - 1 && a < nx - 1 && b < ny - 1) continue;
            const k = R.r(0.82, 1.08);
            g.mat(K.food, [k, k, k], 0.5);
            g.ball(
              x + (a - (nx - 1) / 2) * r * 1.9 + (b & 1) * r * 0.5 + R.r(-0.004, 0.004),
              y + r * 0.8 + b * r * 1.5,
              z + (c - (nz - 1) / 2) * r * 1.9 + R.r(-0.004, 0.004),
              r,
              r * 0.86,
              6,
              2,
              FOOD.puri,
              -0.7,
              R() * 6,
            );
          }
    },
    matka = (g, x, y, z, r, cloth) => {
      g.mat(K.brass, STEEL_, 0.7, 0.85);
      g.lathe(
        x,
        z,
        [
          [r * 0.5, y],
          [r * 0.95, y + r * 0.5],
          [r, y + r * 0.95],
          [r * 0.72, y + r * 1.45],
          [r * 0.6, y + r * 1.55],
          [r * 0.74, y + r * 1.68],
          [r * 0.66, y + r * 1.66],
          [r * 0.56, y + r * 1.5],
        ],
        12,
      );
      g.slot(K.cotton, cloth, 0.5);
      g.lathe(
        x,
        z,
        [
          [r * 0.99, y + r * 0.6],
          [r * 1.05, y + r * 0.85],
          [r * 1.02, y + r * 1.1],
          [r * 0.86, y + r * 1.32],
        ],
        12,
      );
      g.mat(K.ceramic, [0.1, 0.2, 0.05], 0.35);
      g.disc(x, y + r * 1.48, z, r * 0.6, 10);
      g.mat(K.brass, STEEL_, 0.7, 0.85);
      g.tube(
        [
          [x + r * 0.3, y + r * 1.5, z],
          [x + r * 0.75, y + r * 2.5, z + 0.02],
          [x + r * 0.95, y + r * 2.55, z + 0.02],
        ],
        0.006,
        4,
      );
    },
    donas = (g, x, y, z, n) => {
      for (let i = 0; i < n; i++) {
        g.mat(K.leather, [0.3, 0.33 - (i % 2) * 0.04, 0.12], 0.5);
        g.lathe(
          x,
          z,
          [
            [0.022, y + i * 0.009],
            [0.05, y + 0.028 + i * 0.009],
          ],
          7,
        );
      }
    };
  mk('pani', 3, (g, R, i, q) => {
    const v0 = g.v,
      sg = [];
    if (i === 1) {
      /* cane stand like an hour glass, broad basket on top */ const H = 0.74,
        n = q ? 0 : 11;
      g.mat(K.bamboo, 0xf0e0bc, 0.5);
      if (q)
        g.lathe(
          0,
          0,
          [
            [0.27, 0],
            [0.15, H * 0.5],
            [0.27, H],
          ],
          6,
        );
      for (let a = 0; a < n; a++)
        for (const s of [-1, 1]) {
          const b = (a / n) * TAU,
            c = b + s * 2.0;
          g.tube(
            [
              [Math.sin(b) * 0.28, 0, Math.cos(b) * 0.28],
              [Math.sin(c) * 0.28, H, Math.cos(c) * 0.28],
            ],
            0.0085,
            3,
          );
        }
      if (!q)
        for (const [r, y] of [
          [0.285, 0.012],
          [0.155, H * 0.5],
          [0.285, H - 0.01],
        ]) {
          const P = [];
          for (let a = 0; a <= 14; a++) P.push([Math.sin((a / 14) * TAU) * r, y, Math.cos((a / 14) * TAU) * r]);
          g.tube(P, 0.012, 4);
        }
      g.mat(K.coir, 0xe0c898, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.3, H],
          [0.46, H + 0.1],
          [0.47, H + 0.13],
          [0.44, H + 0.12],
          [0.3, H + 0.04],
          [0.01, H + 0.04],
        ],
        q ? 7 : 16,
      );
      if (q) mound(g, K.food, 0xffffff, 0, H + 0.09, 0, 0.4, 0.2, FOOD.puri, 0, 6, 2);
      else {
        let n2 = 0;
        for (const [rr, cnt, y] of [
          [0.36, 21, 0.13],
          [0.27, 15, 0.19],
          [0.18, 10, 0.245],
          [0.07, 4, 0.29],
        ])
          for (let a = 0; a < cnt; a++) {
            const b = (a / cnt) * TAU + rr * 9,
              k = R.r(0.82, 1.08);
            g.mat(K.food, [k, k, k], 0.5);
            g.ball(Math.sin(b) * rr, H + y, Math.cos(b) * rr, 0.044, 0.038, 6, 2, FOOD.puri, -0.4, n2++);
          }
      }
      g.push();
      g.sub(0.72, 0, -0.05);
      g.mat(K.timber, 0xc0a47c, 0.6);
      g.box(-0.24, 0, -0.2, 0.24, 0.52, 0.2, 'd');
      if (q) {
        g.mat(K.brass, STEEL_, 0.7, 0.8);
        g.lathe(
          0,
          0,
          [
            [0.1, 0.52],
            [0.18, 0.68],
            [0.12, 0.8],
          ],
          6,
        );
      } else {
        matka(g, -0.06, 0.52, 0, 0.165, 3);
        donas(g, 0.16, 0.52, 0.1, 7);
        bowlAt(g, 0.16, 0.52, -0.1, 0.075, 0.06, K.food, 0xffffff, FOOD.sev);
      }
      g.pop();
      brollyAt(g, 0.3, 2.02, -0.42, 1.25, 0.44, q);
      if (!q) lamp(g, 0.3, 1.8, 0.06, 0.5);
      glow(g, v0, 0.5, 1.7);
      return { hw: 0.85, hd: 0.55, at: [0.35, -0.8, 0], bulbs: 1, sg, bd: [2, 3] };
    }
    const w = i ? 1.65 : 1.4,
      d = 0.74,
      y = i ? 0.84 : 0.86;
    if (i) cartAt(g, w, d, y, q);
    else {
      g.mat(K.timber, 0xb89a74, 0.6);
      g.box(-w / 2, y - 0.03, -d / 2, w / 2, y, d / 2);
      for (const a of [-1, 1]) for (const b of [-1, 1]) g.bx(a * (w / 2 - 0.04), 0, b * (d / 2 - 0.04), 0.05, y - 0.03, 0.05, 'td');
      const L = d + w + d,
        P = (u, v) => {
          const t = u * L,
            f = q ? 0 : 0.014 * Math.sin(u * 150) + 0.01 * Math.sin(u * 67),
            e = 0.02 + 0.035 * v + f * (0.3 + v);
          return t < d
            ? [-w / 2 - e, y - 0.005 - v * (y - 0.06), -d / 2 + t, 1 + f * 9, 0.1 * v]
            : t < d + w
              ? [-w / 2 + t - d, y - 0.005 - v * (y - 0.06), d / 2 + e, 1 + f * 9, 0.1 * v]
              : [w / 2 + e, y - 0.005 - v * (y - 0.06), d / 2 - (t - d - w), 1 + f * 9, 0.1 * v];
        };
      g.slot(K.cotton, 1, 0.5);
      g.sheet(
        q ? 5 : 58,
        1,
        (u, v) => (q ? P([0, d / L, d / L + 0.0001, (d + w) / L, (d + w) / L + 0.0001, 1][Math.round(u * 5)], v) : P(u, v)),
        (u, v) => [u * L, -v * y],
      );
      g.slot(K.cotton, 3, 0.5);
      g.box(-w / 2 - 0.03, y - 0.1, d / 2 + 0.022, w / 2 + 0.03, y + 0.004, d / 2 + 0.03, 'b');
      g.slot(K.cotton, 3, 0.5);
      g.quad(
        [-w / 2 - 0.02, y + 0.004, d / 2 + 0.03],
        [w / 2 + 0.02, y + 0.004, d / 2 + 0.03],
        [w / 2 + 0.02, y + 0.004, -d / 2],
        [-w / 2 - 0.02, y + 0.004, -d / 2],
      );
    }
    const X = -w / 2 + 0.05;
    if (q) {
      g.mat(K.food, [0.9, 0.9, 0.9], 0.5);
      g.boxUV(X, y, -0.26, X + 0.6, y + 0.68, 0.26, { f: FOOD.puri, l: FOOD.puri, r: FOOD.puri });
      g.mat(K.galv, 0xffffff, 0.5, 0.5);
      g.box(X - 0.01, y + 0.68, -0.27, X + 0.61, y + 0.7, 0.27);
      g.slot(K.cotton, 3, 0.5);
      g.lathe(
        0.18,
        -0.05,
        [
          [0.12, y],
          [0.19, y + 0.18],
          [0.11, y + 0.3],
        ],
        6,
      );
      g.lathe(
        w / 2 - 0.2,
        -0.05,
        [
          [0.12, y],
          [0.18, y + 0.17],
          [0.11, y + 0.28],
        ],
        6,
      );
    } else {
      caseAt(g, X, y + 0.005, -0.26, X + 0.6, y + 0.7, 0.26, 0);
      g.mat(K.food, [0.62, 0.62, 0.62], 0.5);
      g.boxUV(X + 0.03, y + 0.01, -0.24, X + 0.54, y + 0.56, 0.13, { f: FOOD.puri, r: FOOD.puri, t: FOOD.puri, l: FOOD.puri });
      puris(g, R, X + 0.28, y + 0.01, -0.02, 6, 9, 5, 0.046);
      matka(g, 0.16, y, -0.06, 0.19, 3);
      matka(g, w / 2 - 0.22, y, -0.08, 0.165, 3);
      bowlAt(g, 0.02, y, 0.24, 0.08, 0.07, K.food, 0xffffff, FOOD.sev);
      bowlAt(g, 0.2, y, 0.25, 0.08, 0.07, K.food, [0.9, 0.8, 0.55], FOOD.onionmix);
      bowlAt(g, 0.38, y, 0.24, 0.08, 0.07, K.ceramic, [0.26, 0.09, 0.03], null);
      donas(g, w / 2 - 0.12, y, 0.22, 9);
      donas(g, w / 2 - 0.24, y, 0.26, 6);
      tagAt(g, X + 0.3, y + 0.7, 0.24, 2);
    }
    if (i) {
      tarpRoof(g, R, w, -0.4, 0.55, 2.36, 2.14, q, K.canvas);
      sg.push([0, 2.06, 0.585, 0.78, 0, 0.3]);
    } else {
      brollyAt(g, 0.02, 2.06, -0.18, 1.2, 0.42, q, y);
      sg.push([0, 0.45, d / 2 + 0.075, 0.56, 0, 0]);
    }
    if (!q) lamp(g, 0.15, 1.78, 0.12);
    glow(g, v0, y - 0.02, 1.8);
    return { hw: w / 2 + 0.1, hd: 0.5, at: [0.12, -0.75, 0], bulbs: 1, sg, bd: [2, 3], ct: [w, d, y, 0.72] };
  });

  /* ---------- sandwich: loaves, cut vegetables, butter, irons on the gas. 0 a steel table under tin, 1 a cart under an umbrella ---------- */
  mk('sand', 2, (g, R, i, q) => {
    const w = i ? 1.55 : 1.75,
      d = 0.72,
      y = i ? 0.84 : 0.9,
      v0 = g.v,
      sg = [],
      X = -w / 2;
    if (i) cartAt(g, w, d, y, q);
    else counterAt(g, w, d, y, q, 1, K.paint);
    if (q) {
      loafAt(g, X + 0.32, y, -0.12, 0.52, 0.28, 0.26, 0.95);
      g.mat(K.food, 0xffffff, 0.5);
      g.boxUV(-0.18, y, -0.02, 0.32, y + 0.07, 0.3, { t: FOOD.tomato, f: FOOD.cucumber });
      g.mat(K.galv, 0x9a9890, 0.5, 0.4);
      g.box(w / 2 - 0.56, y, -0.22, w / 2 - 0.08, y + 0.16, 0.14, 'd');
    } else {
      for (let n = 0; n < 7; n++)
        loafAt(
          g,
          X + 0.13 + (n % 4) * 0.132 + (n > 3 ? 0.06 : 0),
          y + (n > 3 ? 0.125 : 0),
          -0.18 + R.r(-0.01, 0.01),
          0.125,
          0.12,
          0.27,
          R.r(0.92, 1.04),
        );
      g.mat(K.plastic, 0xf4f2ea, 0.5);
      /* a cut pile on paper */ for (let n = 0; n < 3; n++) {
        g.push();
        g.sub(X + 0.18 + n * 0.19, y + 0.004, 0.2, 0.3 + n * 0.5);
        g.mat(K.print, 0xf0ece0, 0.6);
        g.box(-0.085, 0, -0.075, 0.085, 0.004, 0.075, 'd');
        for (let t = 0; t < 3; t++)
          for (const s of [-1, 1]) {
            const z0 = s * 0.006;
            g.mat(K.food, [1, 1, 1], 0.5);
            const b = g.v,
              h0 = 0.004 + t * 0.028,
              P =
                s > 0
                  ? [
                      [-0.055, z0 + 0.05],
                      [0.055, z0],
                      [0.055, z0 + 0.05],
                    ]
                  : [
                      [-0.055, z0 - 0.05],
                      [0.055, z0 - 0.05],
                      [-0.055, z0],
                    ];
            g.prism(P, h0, h0 + 0.024);
            const U = g.uv.a,
              c = FOOD.slice,
              e = FOOD.slice;
            for (let m = b; m < g.v; m++) {
              const top = g.nr.a[m * 4 + 1] > 60,
                f = top ? e : c;
              U[m * 2] = f[0] + f[2] * (top ? 0.25 + 0.4 * (((U[m * 2] % 1) + 1) % 1) : 0.5 + 0.2 * ((m - b) & 1));
              U[m * 2 + 1] = f[1] + f[3] * (top ? 0.5 : 0.3 + 0.3 * ((m - b) % 4 > 1));
            }
          }
        g.pop();
      }
      const T_ = [
        ['tomato', -0.3],
        ['cucumber', -0.08],
        ['onionmix', 0.14],
      ];
      for (const [c, x] of T_) {
        g.mat(K.brass, STEEL_, 0.7, 0.85);
        g.box(x - 0.1, y, 0.06, x + 0.1, y + 0.035, 0.32, 't');
        g.mat(K.food, 0xffffff, 0.5);
        g.boxUV(x - 0.092, y + 0.005, 0.068, x + 0.092, y + 0.045, 0.312, { t: FOOD[c] });
      }
      bowlAt(g, -0.24, y, -0.14, 0.085, 0.08, K.food, 0xffffff, FOOD.green);
      g.mat(K.ceramic, [0.92, 0.8, 0.42], 0.8);
      g.box(-0.1, y, -0.2, 0.04, y + 0.07, -0.08);
      g.mat(K.galv, 0xffffff, 0.5, 0.6);
      g.box(-0.11, y, -0.21, 0.05, y + 0.025, -0.07, 'td');
      squeezy(g, 0.13, y, -0.1, 0xb5231c);
      squeezy(g, 0.21, y, -0.13, 0x3f7a34);
      squeezy(g, 0.17, y, -0.2, 0xe0b52a);
      stoveAt(g, w / 2 - 0.34, y, -0.06, 2, 0.25);
      for (const s of [-1, 1]) {
        const x = w / 2 - 0.34 + s * 0.125;
        g.mat(K.paint, 0x33302c, 0.8, 0.4);
        g.box(x - 0.075, y + 0.135, -0.14, x + 0.075, y + 0.15, 0.02);
        g.box(x - 0.075, y + 0.156, -0.14, x + 0.075, y + 0.172, 0.02);
        g.tube(
          [
            [x - 0.012, y + 0.15, 0.02],
            [x - 0.014, y + 0.155, 0.3],
          ],
          0.006,
          4,
        );
        g.tube(
          [
            [x + 0.012, y + 0.165, 0.02],
            [x + 0.014, y + 0.172, 0.29],
          ],
          0.006,
          4,
        );
        g.mat(K.timber, 0xb08a5c, 0.5);
        g.tube(
          [
            [x - 0.014, y + 0.155, 0.22],
            [x - 0.015, y + 0.157, 0.34],
          ],
          0.011,
          5,
        );
        g.mat(K.food, 0xffffff, 0.5);
        g.boxUV(x - 0.066, y + 0.15, -0.13, x + 0.066, y + 0.157, 0.012, { f: FOOD.slices, l: FOOD.slices, r: FOOD.slices });
      }
      tagAt(g, X + 0.62, y, 0.3, 0);
      g.stamp(STOCK.lpg[0], w / 2 + 0.22, 0, -0.14, 1.1, 0.95);
      if (!i) {
        for (let n = 0; n < 5; n++) loafAt(g, -0.55 + n * 0.17, 0.335, -0.08, 0.15, 0.12, 0.3, 0.95);
      }
      g.stamp(STOCK.cartons[2], X - 0.3, 0, -0.12, 0.2, 0.75);
    }
    if (!i) {
      tinRoof(g, w, -0.44, 0.52, 2.36, 2.16, q);
      if (!q) {
        g.mat(K.paint, 0x3a4448, 0.5, 0.2);
        g.box(-0.88, 2.1, 0.535, 0.88, 2.45, 0.555, 'b');
      }
      sg.push([0, 2.275, 0.558, 0.86, 0, 0.4]);
    } else {
      brollyAt(g, -0.05, 2.04, -0.12, 1.2, 0.42, q, y);
      sg.push([0, y - 0.035, d / 2 + 0.018, 0.52, 0, 0]);
    }
    if (!q) {
      lamp(g, -0.35, 1.85, 0.12);
      lamp(g, 0.42, 1.86, 0.08);
    }
    glow(g, v0, y - 0.02, 1.8);
    return { hw: w / 2 + 0.28, hd: 0.5, at: [0.05, -0.76, 0], bulbs: 1, sg, bd: [4, 5], ct: [w, d, y, 0.34] };
  });

  /* ---------- cane juice: the press with its flywheel, a sheaf of cane, glasses. 0 the big wheel under tin, 1 a motor press under an umbrella ---------- */
  const cane = (g, R, a, b, r = 0.019) => {
    const P = [],
      n = 4;
    for (let k = 0; k <= n; k++)
      P.push([
        lerp(a[0], b[0], k / n) + (k % n ? R.r(-0.012, 0.012) : 0),
        lerp(a[1], b[1], k / n),
        lerp(a[2], b[2], k / n) + (k % n ? R.r(-0.012, 0.012) : 0),
      ]);
    const p = R();
    g.mat(K.bamboo, p < 0.5 ? [0.62, 0.74, 0.34] : p < 0.8 ? [0.8, 0.84, 0.48] : [0.52, 0.3, 0.3], 0.5);
    g.tube(P, r, 5, r * 0.9);
    g.mat(K.timber, 0xf0e8c8, 0.6);
    g.push();
    g.pop();
  };
  mk('juice', 2, (g, R, i, q) => {
    const w = i ? 1.3 : 1.35,
      d = 0.74,
      y = 0.8,
      v0 = g.v,
      sg = [];
    counterAt(g, w, d, y, q);
    const X = -w / 2 + 0.32;
    if (q) {
      g.slot(K.paint, 3, 0.5);
      g.box(X - 0.22, y, -0.24, X + 0.22, y + 0.56, 0.16, 'd');
      if (!i) {
        g.mat(K.paint, 0x8a1f18, 0.5);
        g.lathe(0, 0, [], 3);
        g.box(-w / 2 - 0.1, 0.45, -0.45, -w / 2 - 0.05, 1.33, 0.43);
      }
      g.mat(K.bamboo, [0.6, 0.7, 0.34], 0.5);
      g.box(w / 2 + 0.1, 0, -0.26, w / 2 + 0.3, 1.95, 0.02);
    } else {
      /* press: cheeks, three rollers, gears, hopper, spout */ g.slot(K.paint, 3, 0.5, 0.2);
      for (const z of [-0.24, 0.12]) {
        g.box(X - 0.2, y, z, X + 0.2, y + 0.07, z + 0.035);
        g.extrude(
          [
            [X - 0.19, y + 0.05],
            [X + 0.19, y + 0.05],
            [X + 0.15, y + 0.5],
            [X, y + 0.58],
            [X - 0.15, y + 0.5],
          ],
          [],
          z,
          z + 0.035,
          true,
        );
      }
      const roll = (x, Y, r) => {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, Y, 0));
        g.mat(K.galv, 0xd8d8d2, 0.6, 0.75);
        g.lathe(
          0,
          0,
          [
            [r, -0.205],
            [r, 0.12],
          ],
          10,
        );
        g.mat(K.brass, 0x9a8a5a, 0.8, 0.7);
        g.lathe(
          0,
          0,
          [
            [r * 0.3, 0.155],
            [r * 0.95, 0.16],
            [r * 0.95, 0.185],
            [r * 0.3, 0.19],
          ],
          10,
        );
        g.mtx(null);
        g.pop();
      };
      roll(X - 0.085, y + 0.2, 0.078);
      roll(X + 0.085, y + 0.2, 0.078);
      roll(X, y + 0.355, 0.078);
      g.mat(K.galv, 0xffffff, 0.5, 0.6);
      g.quad([X - 0.2, y + 0.045, 0.11], [X + 0.24, y + 0.012, 0.11], [X + 0.24, y + 0.012, -0.2], [X - 0.2, y + 0.045, -0.2]);
      g.box(X + 0.2, y + 0.008, -0.06, X + 0.33, y + 0.018, 0.02);
      if (!i) {
        /* flywheel on the left with its handle */ const cx = -w / 2 - 0.09,
          cy = y + 0.2,
          r = 0.44;
        const ring = (rr, t, c) => {
          const P = [];
          for (let a = 0; a <= 20; a++) P.push([cx, cy + Math.cos((a / 20) * TAU) * rr, Math.sin((a / 20) * TAU) * rr - 0.05]);
          if (c) g.mat(K.paint, c, 0.5, 0.2);
          g.tube(P, t, 5);
        };
        ring(r, 0.024, 0xa3241c);
        for (let a = 0; a < 6; a++) {
          const b = (a / 6) * TAU + 0.2;
          g.tube(
            [
              [cx, cy, -0.05],
              [cx, cy + Math.cos(b) * r * 0.5, -0.05 + Math.sin(b + 0.1) * r * 0.5],
              [cx, cy + Math.cos(b) * r, -0.05 + Math.sin(b) * r],
            ],
            0.014,
            4,
            0.011,
          );
        }
        g.push();
        g.mtx(new M4().makeRotationZ(PI / 2).setPosition(cx, cy, -0.05));
        g.lathe(
          0,
          0,
          [
            [0.055, -0.16],
            [0.055, 0.05],
            [0.02, 0.06],
          ],
          8,
        );
        g.mtx(null);
        g.pop();
        g.mat(K.timber, 0xb08a5c, 0.5);
        g.tube(
          [
            [cx - 0.02, cy + 0.33, 0.18],
            [cx - 0.15, cy + 0.33, 0.18],
          ],
          0.017,
          6,
        );
        /* bells */ for (let a = 0; a < 6; a++) {
          g.mat(K.brass, 0xd8a848, 0.8, 0.85);
          const b = (a / 6) * TAU + 0.7;
          g.ball(cx + 0.02, cy + Math.cos(b) * (r - 0.06), -0.05 + Math.sin(b) * (r - 0.06), 0.022, 0.022, 6, 2, null, -0.9);
        }
      } else {
        g.mat(K.paint, 0x33424a, 0.6, 0.3);
        g.box(X - 0.16, y + 0.58, -0.16, X + 0.16, y + 0.78, 0.06);
        g.mat(K.rubber, 0x1c1a18, 0.5);
        g.box(X + 0.17, y + 0.3, -0.1, X + 0.19, y + 0.7, -0.04);
      }
      cane(g, R, [X - 0.02, y + 0.285, 0.02], [X - 0.06, y + 0.95, 0.55], 0.017);
      cane(g, R, [X + 0.03, y + 0.285, -0.04], [X + 0.16, y + 1.02, 0.46], 0.017);
      for (let n = 0; n < 15; n++) {
        const a = n * 1.1;
        cane(
          g,
          R,
          [w / 2 + 0.16 + (n % 5) * 0.055, 0.01, -0.24 + ((n / 5) | 0) * 0.06],
          [w / 2 + 0.1 + (n % 5) * 0.045 + R.r(-0.03, 0.03), R.r(1.75, 2.15), -0.3 + ((n / 5) | 0) * 0.05 + R.r(-0.03, 0.03)],
          R.r(0.016, 0.022),
        );
      }
      g.mat(K.rope, 0xc8b48a, 0.5);
      g.tube(
        [
          [w / 2 + 0.07, 1.02, -0.17],
          [w / 2 + 0.43, 1.04, -0.13],
          [w / 2 + 0.44, 1.03, -0.36],
          [w / 2 + 0.06, 1.01, -0.36],
          [w / 2 + 0.07, 1.02, -0.17],
        ],
        0.01,
        4,
      );
      g.mat(K.brass, STEEL_, 0.7, 0.85);
      g.lathe(
        X + 0.42,
        0.0,
        [
          [0.09, y],
          [0.115, y + 0.16],
          [0.12, y + 0.165],
          [0.108, y + 0.13],
        ],
        11,
      );
      g.mat(K.ceramic, [0.52, 0.56, 0.18], 0.4);
      g.disc(X + 0.42, y + 0.13, 0, 0.108, 10);
      tray(g, w / 2 - 0.22, y, 0.14, 0.19);
      for (let n = 0; n < 7; n++) {
        const a = (n / 6) * TAU,
          r = n < 6 ? 0.115 : 0,
          x = w / 2 - 0.22 + Math.cos(a) * r,
          z = 0.14 + Math.sin(a) * r;
        g.mat(K.ceramic, [0.66, 0.72, 0.3], 0.35);
        g.lathe(
          x,
          z,
          [
            [0.022, y + 0.008],
            [0.03, y + 0.098],
          ],
          7,
        );
        g.mat(K.ceramic, [0.86, 0.9, 0.84], 0.35);
        g.lathe(
          x,
          z,
          [
            [0.03, y + 0.098],
            [0.032, y + 0.118],
            [0.028, y + 0.118],
            [0.027, y + 0.1],
          ],
          7,
        );
        g.mat(K.ceramic, [0.82, 0.84, 0.52], 0.5);
        g.disc(x, y + 0.101, z, 0.028, 7);
      }
      for (let n = 0; n < 8; n++) {
        g.mat(K.fruit, [0.78, 0.74, 0.18], 0.5);
        g.ball(
          X + 0.22 + (n % 4) * 0.052,
          y + 0.022 + (n > 3 ? 0.035 : 0),
          0.27 - (n > 3 ? 0.02 : 0),
          0.026,
          0.023,
          6,
          2,
          FRU.citrus,
          -0.7,
          n,
        );
      }
      g.mat(K.plastic, 0x2a63a8, 0.6);
      g.box(w / 2 - 0.42, y, -0.34, w / 2 - 0.06, y + 0.26, -0.1, 'd');
      g.mat(K.jute, 0xffffff, 0.5);
      g.box(w / 2 - 0.43, y + 0.26, -0.35, w / 2 - 0.05, y + 0.285, -0.09, 'd');
      mound(g, K.food, 0xffffff, X - 0.1, 0, -0.62, 0.32, 0.24, FOOD.fibre, 0.22, 10, 3);
      g.stamp(STOCK.toran[0], 0, i ? y + 0.02 : 2.02, d / 2 + (i ? 0.05 : 0.16), 0, 0.95, [], { sy: 0.5 });
    }
    if (!i) {
      tinRoof(g, w + 0.1, -0.42, 0.5, 2.34, 2.16, q);
      if (!q) {
        g.mat(K.paint, 0x2f4a34, 0.5, 0.2);
        g.box(-0.78, 2.1, 0.515, 0.78, 2.41, 0.535, 'b');
      }
      sg.push([0, 2.255, 0.538, 0.76, 0, 0.35], [0.1, 0.44, d / 2 + 0.004, 0.5, 0, 0]);
    } else {
      brollyAt(g, 0.1, 2.05, -0.2, 1.15, 0.42, q, y);
      sg.push([0, 0.44, d / 2 + 0.004, 0.58, 0, 0]);
    }
    if (!q) lamp(g, 0.15, 1.86, 0.06);
    glow(g, v0, y - 0.02, 1.7);
    return { hw: w / 2 + 0.42, hd: 0.52, at: [0.18, -0.78, 0], bulbs: 1, sg, bd: [6, 7], ct: [w, d, y, 0.62] };
  });

  /* ---------- corn on the coals. 0 a brazier on a crate under an umbrella, 1 the same on a cart ---------- */
  mk('corn', 2, (g, R, i, q) => {
    const v0 = g.v,
      sg = [],
      y = i ? 0.82 : 0.44;
    if (i) cartAt(g, 1.45, 0.78, y, q);
    else if (q) {
      g.mat(K.timber, 0xb89a70, 0.5);
      g.box(-0.24, 0, -0.22, 0.24, y, 0.22, 'd');
    } else
      for (const a of [0, 1]) {
        g.mat(K.timber, 0xe0c8a0, 0.6);
        for (let k = 0; k < 3; k++)
          for (const s of [-1, 1]) {
            g.box(-0.26, a * 0.22 + 0.01 + k * 0.07, s * 0.22 - 0.008, 0.26, a * 0.22 + 0.062 + k * 0.07, s * 0.22 + 0.008);
            g.box(s * 0.26 - 0.008, a * 0.22 + 0.01 + k * 0.07, -0.22, s * 0.26 + 0.008, a * 0.22 + 0.062 + k * 0.07, 0.22);
          }
        g.box(-0.26, a * 0.22 + 0.195, -0.22, 0.26, a * 0.22 + 0.212, 0.22);
      }
    const bx = i ? -0.38 : 0;
    /* brazier */ g.mat(K.paint, 0x3a332d, 0.85, 0.3);
    g.lathe(
      bx,
      0,
      [
        [0.13, y],
        [0.14, y + 0.05],
        [0.21, y + 0.12],
        [0.25, y + 0.22],
        [0.24, y + 0.23],
        [0.21, y + 0.15],
      ],
      q ? 7 : 13,
    );
    g.mat(K.food, [1, 0.34, 0.07], 0.9, 0, 0.16);
    {
      const b = g.v;
      g.ball(bx, y + 0.165, 0, 0.215, 0.05, q ? 6 : 11, q ? 1 : 3, FOOD.coal, 0, 0);
      if (!q) tuft(g, b, bx, y + 0.165, 0, 0.1);
    }
    if (!q) {
      g.mat(K.galv, 0x6a655e, 0.7, 0.5);
      for (let n = -3; n <= 3; n++)
        g.tube(
          [
            [bx + n * 0.058, y + 0.238, -0.2],
            [bx + n * 0.058, y + 0.238, 0.2],
          ],
          0.004,
          3,
        );
      for (let n = 0; n < 4; n++)
        cobAt(g, [bx - 0.13 + n * 0.085, y + 0.268, -0.12 + (n & 1) * 0.02], [bx - 0.12 + n * 0.085, y + 0.268, 0.14], 0.026, 'cornhot');
    }
    /* raw ears heaped in a basket, husks on; a plate of roasted ones; lime, salt and chilli */ const kx = i ? 0.3 : 0.58,
      ky = i ? y : 0;
    g.mat(K.coir, 0xd8bc88, 0.5);
    g.lathe(
      kx,
      0,
      [
        [0.2, ky],
        [0.29, ky + 0.16],
        [0.3, ky + 0.19],
        [0.27, ky + 0.17],
        [0.19, ky + 0.05],
      ],
      q ? 7 : 14,
    );
    if (q) mound(g, K.food, 0xffffff, kx, ky + 0.14, 0, 0.26, 0.2, FOOD.husk, 0, 6, 2);
    else {
      mound(g, K.food, [0.8, 0.8, 0.8], kx, ky + 0.13, 0, 0.24, 0.1, FOOD.husk, 0.1, 9, 2);
      for (let n = 0; n < 15; n++) {
        const a = n * 2.4,
          r = n < 9 ? 0.15 : 0.07,
          h = ky + (n < 9 ? 0.2 : 0.28) + (n % 3) * 0.015,
          t = a + R.r(-0.5, 0.5);
        cobAt(
          g,
          [kx + Math.cos(a) * r - Math.cos(t) * 0.11, h, Math.sin(a) * r - Math.sin(t) * 0.11],
          [kx + Math.cos(a) * r + Math.cos(t) * 0.12, h + R.r(-0.02, 0.05), Math.sin(a) * r + Math.sin(t) * 0.12],
          0.027,
          'corn',
          n % 4 !== 1,
        );
      }
    }
    if (!q) {
      const tx = i ? 0.05 : -0.55,
        ty = i ? y : 0.34;
      if (!i) {
        g.mat(K.timber, 0xb89a70, 0.6);
        g.box(-0.72, 0, -0.16, -0.38, 0.34, 0.16, 'd');
      }
      tray(g, tx, ty, 0.1, 0.12);
      for (let n = 0; n < 5; n++) {
        g.mat(K.fruit, [0.8, 0.76, 0.2], 0.5);
        g.ball(tx - 0.03 + (n % 3) * 0.045, ty + 0.025 + (n > 2 ? 0.03 : 0), 0.1 + (n & 1) * 0.03, 0.024, 0.021, 6, 2, FRU.citrus, -0.7, n);
      }
      bowlAt(g, tx + 0.02, ty, -0.09, 0.055, 0.045, K.food, 0xffffff, FOOD.red, 8);
      g.mat(K.bamboo, 0xf0e0b8, 0.5);
      g.push();
      g.sub(i ? -0.66 : -0.3, i ? y + 0.01 : y + 0.02, 0.25, 0.5);
      g.box(-0.09, 0, -0.09, 0.09, 0.006, 0.09);
      g.tube(
        [
          [0.09, 0.004, 0],
          [0.24, 0.006, 0],
        ],
        0.008,
        4,
      );
      g.pop();
      g.stamp(STOCK.sackshut[1], i ? 0.95 : -1.02, 0, -0.1, 0.6, 0.8);
      mound(g, K.food, [0.9, 0.9, 0.9], i ? -0.95 : 0.25, 0, -0.52, 0.24, 0.13, FOOD.husk, 0.25, 9, 2);
    }
    if (i) {
      tarpRoof(g, R, 1.45, -0.42, 0.52, 2.34, 2.12, q);
      sg.push([0, 2.04, 0.555, 0.7, 0, 0.3], [0, y - 0.035, 0.39 + 0.018, 0.5, 0, 0]);
    } else brollyAt(g, 0.22, 1.98, -0.38, 1.22, 0.44, q);
    if (!q) lamp(g, i ? 0 : 0.2, 1.72, i ? 0.1 : 0, 0.42);
    glow(g, v0, 0.3, 1.6);
    return {
      hw: i ? 0.85 : 0.95,
      hd: 0.48,
      at: [i ? 0 : 0.12, -0.74, 0],
      bulbs: 1,
      sg,
      bd: [8],
      fire: [bx, y + 0.25],
      ct: i ? [1.45, 0.78, y, 0.3] : null,
    };
  });

  /* ---------- paan. 0 the painted cabin with its lit niche, 1 a shallow cupboard against a wall, 2 a brass-topped table under an umbrella ---------- */
  const paanTop = (g, R, x, y, z, s = 1) => {
    /* leaves on wet cloth, pots of lime, katha, gulkand, supari, silver foil */ g.mat(K.brass, 0xd0a048, 0.8, 0.85);
    g.lathe(
      x,
      z,
      [
        [0.17 * s, y],
        [0.2 * s, y + 0.035],
        [0.19 * s, y + 0.035],
        [0.165 * s, y + 0.008],
        [0.01, y + 0.008],
      ],
      14,
    );
    g.slot(K.cotton, 3, 0.5);
    g.disc(x, y + 0.013, z, 0.165 * s, 12);
    for (let n = 0; n < 15; n++) {
      const a = n * 2.4,
        r = 0.03 + 0.1 * Math.sqrt(n / 15);
      leafAt(g, x + Math.cos(a) * r * s, y + 0.02 + (14 - n) * 0.0032, z + Math.sin(a) * r * s, a + 1, 0.1 * s, R.r(0.75, 1.1));
    }
    const P = [
      [[0.93, 0.92, 0.86], null, K.ceramic],
      [[0.3, 0.07, 0.03], null, K.ceramic],
      [0xffffff, FOOD.red, K.food],
      [[0.55, 0.32, 0.18], null, K.grain],
      [[0.62, 0.1, 0.16], null, K.ceramic],
      [[0.86, 0.8, 0.66], null, K.grain],
    ];
    P.forEach(([t, c, l], n) => {
      const X = x + 0.27 * s + (n % 3) * 0.1 * s,
        Z = z + ((n / 3) | 0) * 0.11 * s - 0.05 * s;
      g.mat(K.brass, 0xd0a048, 0.8, 0.85);
      g.lathe(
        X,
        Z,
        [
          [0.03, y],
          [0.044, y + 0.03],
          [0.04, y + 0.055],
          [0.036, y + 0.05],
        ],
        8,
      );
      mound(g, l, t, X, y + 0.042, Z, 0.037, 0.012, c, 0, 8, 1);
    });
  };
  const packs = (g, R, x0, x1, y, z, h) => {
    let x = x0;
    while (x < x1 - 0.05) {
      const w = R.r(0.055, 0.085),
        hh = h * R.r(0.78, 1);
      box(g, K.packet, x, y, z, w - 0.006, hh, 0.035, PKT(R.i(0, 15)), R.r(0.85, 1));
      x += w;
    }
  };
  mk('paan', 3, (g, R, i, q) => {
    const v0 = g.v,
      sg = [];
    if (i === 0) {
      const w = 1.42,
        d = 1.08,
        H = 2.28,
        x = w / 2,
        z = d / 2,
        y = 0.98;
      g.mat(K.timber, 0x8a7458, 0.6);
      if (!q) for (const a of [-1, 1]) for (const b of [-1, 1]) g.bx(a * (x - 0.08), 0, b * (z - 0.08), 0.1, 0.14, 0.1, 'td');
      g.slot(K.paint, 1, 0.55);
      g.box(-x, 0.12, z - 0.03, x, y - 0.02, z, q ? 'd' : '');
      g.box(-x, 0.12, -z, x, H, -z + 0.03);
      for (const s of [-1, 1]) g.box(s * x - (s > 0 ? 0.03 : 0), 0.12, -z + 0.03, s * x + (s > 0 ? 0 : 0.03), H, z - 0.03);
      g.box(-x, 1.96, z - 0.03, x, H, z);
      g.mat(K.timber, 0xb09070, 0.6);
      g.box(-x, 0.12, -z, x, 0.15, z, 'd');
      g.box(-x + 0.03, H - 0.03, -z + 0.03, x - 0.03, H, z - 0.03, 't');
      if (q) {
        g.mat(K.packet, [0.8, 0.8, 0.8], 0.5);
        g.boxUV(-x + 0.04, 1.02, -z + 0.1, x - 0.04, 1.94, -z + 0.12, { f: [0, 0, 1, 1] });
        g.mat(K.brass, 0xc8a050, 0.7, 0.6);
        g.box(-x - 0.02, y - 0.03, z - 0.12, x + 0.02, y + 0.02, z + 0.2);
      } else {
        /* yellow lines and a lotus of dots on the front, counter board, posts of the opening */ g.mat(K.paint, 0xe0b03a, 0.5);
        for (const [a, b] of [
          [0.2, 0.215],
          [0.86, 0.875],
        ])
          g.box(-x + 0.08, a, z, x - 0.08, b, z + 0.004, 'b');
        for (const s of [-1, 1]) g.box(s * (x - 0.08) - 0.0075, 0.2, z, s * (x - 0.08) + 0.0075, 0.875, z + 0.004, 'b');
        g.slot(K.paint, 1, 0.55);
        g.box(-x, y - 0.02, z - 0.1, -x + 0.07, 1.96, z);
        g.box(x - 0.07, y - 0.02, z - 0.1, x, 1.96, z);
        g.mat(K.timber, 0xc8a880, 0.5);
        g.box(-x - 0.02, y - 0.035, z - 0.22, x + 0.02, y, z + 0.24);
        g.mat(K.galv, 0xffffff, 0.5, 0.5);
        g.box(-x + 0.02, y, z - 0.2, x - 0.02, y + 0.006, z + 0.22, 'd');
        paanTop(g, R, -0.34, y + 0.006, z + 0.02, 0.98);
        for (let n = 0; n < 3; n++)
          jarAt(g, 0.42 + n * 0.15, y + 0.006, z - 0.08, 0.058, 0.17, [1, 4, 5][n], [0xb8372c, 0x2a63a8, 0][n], 8);
        g.stamp(STOCK.packs[0], 0, -5, 0);
        /* back wall: mirror, shelves of packets, a lamp for the gods of trade: a garland on a plain framed print */ g.mat(
          K.ceramic,
          [0.55, 0.62, 0.66],
          0.3,
          0.6,
        );
        g.quad([-0.62, 1.52, -z + 0.034], [-0.12, 1.52, -z + 0.034], [-0.12, 1.9, -z + 0.034], [-0.62, 1.9, -z + 0.034]);
        g.mat(K.timber, 0xb09070, 0.5);
        for (const Y of [1.04, 1.28, 1.5]) g.box(-x + 0.03, Y - 0.014, -z + 0.03, x - 0.03, Y, -z + 0.2);
        packs(g, R, -x + 0.06, x - 0.06, 1.04, -z + 0.13, 0.19);
        packs(g, R, -x + 0.06, x - 0.06, 1.28, -z + 0.13, 0.17);
        for (let n = 0; n < 5; n++)
          jarAt(g, 0.02 + n * 0.135, 1.5, -z + 0.12, 0.052, 0.16, n % 7, [0, 0xb8372c, 0xd8b23a, 0, 0x3f7a5c][n], 7);
        for (const s of [-1, 1])
          for (let n = 0; n < 3; n++) {
            g.push();
            g.sub(s * (x - 0.035), 0, -0.12 + n * 0.22, (-s * PI) / 2);
            g.stamp(STOCK.strip[n % 3], 0, 1.93, 0.02, 0, 0.9);
            g.pop();
          }
        for (let n = 0; n < 6; n++) g.stamp(STOCK.strip[(n + 1) % 3], -0.55 + n * 0.22, 1.95, z + 0.012, R.r(-0.25, 0.25), R.r(0.62, 0.8));
        g.stamp(STOCK.toran[1], 0, 2.02, z + 0.03, 0, 1.34, [], { sy: 0.6 });
        g.mat(K.ceramic, 0xf4fbff, 0.3, 0, 0.5);
        g.tube(
          [
            [-0.42, 1.93, -0.05],
            [0.42, 1.93, -0.05],
          ],
          0.014,
          5,
        );
        g.mat(K.food, [1, 0.3, 0.06], 0.9, 0, 0.2);
        g.box(x - 0.1, 1.3, z + 0.24, x - 0.094, 1.42, z + 0.246);
      }
      g.slot(K.corrugated, 2, 0.5);
      {
        const X = x + 0.22,
          m = q ? 1 : Math.round((X * 4) / WAVE);
        g.sheet(
          m,
          1,
          (u, v, n) => [lerp(-X, X, u), lerp(H + 0.16, H + 0.03, v) + (q ? 0 : n & 1 ? -0.011 : 0.011), lerp(-z - 0.1, z + 0.52, v)],
          (u, v) => [u * X * 2, -v * 1.7],
          { back: 1, cr: q ? 0 : 0.5 },
        );
      }
      if (!q) {
        g.mat(K.paint, 0x4a4238, 0.6, 0.3);
        for (const s of [-1, 1])
          g.tube(
            [
              [s * (x + 0.02), H + 0.04, z + 0.46],
              [s * (x - 0.02), H - 0.32, z],
            ],
            0.01,
            4,
          );
      }
      sg.push([0, 2.12, z + 0.006, 0.66, 0, 0.6]);
      glow(g, v0, y - 0.04, 1.95, 5);
      return {
        hw: x + 0.05,
        hd: z + 0.12,
        at: [0.12, -0.12, 0],
        inside: 1,
        bulbs: 1,
        sg,
        bd: [9, 10, 11],
        up: [-x + 0.02, x - 0.02, y - 0.02, 1.97, z],
      };
    }
    if (i === 1) {
      const w = 1.1,
        x = w / 2,
        z = 0.24,
        y = 0.92;
      g.slot(K.paint, 1, 0.55);
      g.box(-x, 0.1, -z, x, y, z, q ? 'd' : 'dt');
      g.box(-x, y, -z, x, 2.05, -z + 0.025);
      for (const s of [-1, 1]) g.box(s * x - (s > 0 ? 0.025 : 0), y, -z, s * x + (s > 0 ? 0 : 0.025), 2.05, z - 0.05);
      g.box(-x, 2.03, -z, x, 2.06, z + 0.05);
      g.mat(K.timber, 0xc0a07a, 0.5);
      g.box(-x - 0.01, y, -z, x + 0.01, y + 0.02, z + 0.1);
      if (q) {
        g.mat(K.packet, [0.8, 0.8, 0.8], 0.5);
        g.boxUV(-x + 0.04, y + 0.05, -z + 0.06, x - 0.04, 2.0, -z + 0.08, { f: [0, 0, 1, 1] });
      } else {
        paanTop(g, R, -0.24, y + 0.02, 0.06, 0.82);
        for (const Y of [1.26, 1.52, 1.77]) {
          g.mat(K.timber, 0xb09070, 0.5);
          g.box(-x + 0.025, Y - 0.012, -z + 0.025, x - 0.025, Y, -z + 0.19);
          packs(g, R, -x + 0.04, x - 0.04, Y, -z + 0.12, 0.19);
        }
        /* the two doors stand open, more packets on them */ for (const s of [-1, 1]) {
          g.push();
          g.sub(s * x, 0, z - 0.06, s * -0.42);
          g.slot(K.paint, 1, 0.55);
          g.box(s > 0 ? 0 : -0.5, 0.98, -0.012, s > 0 ? 0.5 : 0, 2.02, 0.012);
          for (let n = 0; n < 3; n++) g.stamp(STOCK.strip[n], s * (0.12 + n * 0.13), 1.94, 0.03, 0, 0.9);
          g.pop();
        }
        g.mat(K.ceramic, 0xf4fbff, 0.3, 0, 0.5);
        g.tube(
          [
            [-0.34, 1.99, 0.02],
            [0.34, 1.99, 0.02],
          ],
          0.012,
          5,
        );
      }
      sg.push([0, 2.19, z + 0.06, 0.56, 0, 0.5]);
      if (!q) {
        g.mat(K.paint, 0x4a4238, 0.6, 0.2);
        g.box(-0.58, 2.07, z + 0.02, 0.58, 2.31, z + 0.052, 'b');
      }
      glow(g, v0, y - 0.02, 2.0, 5);
      return {
        hw: x + (q ? 0 : 0.1),
        hd: z + 0.06,
        at: [x + 0.55, 0.12, 0.3],
        bulbs: 1,
        sg,
        bd: [9, 10, 11],
        wall: 1,
        up: [-x, x, y + 0.02, 2.03, z - 0.05],
      };
    }
    const w = 0.98,
      y = 0.84;
    g.slot(K.paint, 1, 0.55);
    if (q) g.box(-w / 2, 0, -0.29, w / 2, y, 0.29, 'd');
    else {
      g.box(-w / 2, y - 0.16, -0.29, w / 2, y - 0.01, 0.29, 'd');
      g.mat(K.timber, 0xa08460, 0.6);
      for (const s of [-1, 1]) {
        g.tube(
          [
            [s * 0.42, 0, -0.25],
            [s * 0.4, y - 0.1, 0.22],
          ],
          0.02,
          5,
        );
        g.tube(
          [
            [s * 0.42, 0, 0.25],
            [s * 0.4, y - 0.1, -0.22],
          ],
          0.02,
          5,
        );
      }
      g.tube(
        [
          [-0.41, 0.3, 0.08],
          [0.41, 0.3, 0.08],
        ],
        0.014,
        4,
      );
    }
    g.mat(K.brass, 0xc89a48, 0.75, 0.75);
    g.box(-w / 2 - 0.02, y - 0.012, -0.31, w / 2 + 0.02, y, 0.31, 'd');
    if (!q) {
      paanTop(g, R, -0.24, y, 0.03, 0.95);
      for (let n = 0; n < 4; n++)
        jarAt(g, -0.36 + n * 0.135, y, -0.21, 0.05, 0.15, (n * 2 + 1) % 7, [0xd8b23a, 0, 0xb8372c, 0x2a63a8][n], 7);
      box(g, K.packet, 0.14, y, -0.26, 0.3, 0.16, 0.1, PKT(8));
      g.stamp(STOCK.strip[1], w / 2 + 0.02, y - 0.02, 0.2, PI / 2, 0.8);
      stoolAt(g, -0.85, -0.25, 3);
      g.stamp(STOCK.buckets[0], 0.72, 0, -0.2, 0, 0.7, [
        [0.55, 0.06, 0.04],
        [0.05, 0.16, 0.42],
        [0.05, 0.28, 0.1],
      ]);
    }
    brollyAt(g, 0.05, 1.98, -0.1, 1.02, 0.38, q, y);
    sg.push([0, y - 0.085, 0.292, 0.4, 0, 0]);
    if (!q) lamp(g, 0.05, 1.72, 0.1);
    glow(g, v0, y - 0.02, 1.6);
    return { hw: 0.62, hd: 0.42, at: [0.05, -0.68, 0], bulbs: 1, sg, bd: [9, 10, 11], ct: [w, 0.62, y, 0.24] };
  });

  /* ---------- tea. 0 a tin cabin with its flap propped open, 1 a push cart, 2 a neat counter with a big boiler. (The plank stall under the leaky roof is in 11_scatter.js) ---------- */
  const brew = (g, R, x, y, z) => {
      stoveAt(g, x, y, z, 2, 0.31);
      g.mat(K.brass, [0.86, 0.87, 0.88], 0.8, 0.85);
      const a = x - 0.155,
        b = x + 0.155;
      g.lathe(
        a,
        z,
        [
          [0.1, y + 0.138],
          [0.15, y + 0.165],
          [0.16, y + 0.24],
          [0.135, y + 0.31],
          [0.08, y + 0.35],
          [0.075, y + 0.365],
          [0.02, y + 0.39],
          [0.016, y + 0.41],
          [0.001, y + 0.415],
        ],
        11,
      );
      g.tube(
        [
          [a - 0.14, y + 0.22, z],
          [a - 0.215, y + 0.28, z],
          [a - 0.25, y + 0.36, z],
        ],
        0.021,
        5,
        0.012,
      );
      g.tube(
        [
          [a - 0.11, y + 0.32, z],
          [a - 0.07, y + 0.47, z],
          [a + 0.07, y + 0.47, z],
          [a + 0.11, y + 0.32, z],
        ],
        0.008,
        4,
      );
      g.lathe(
        b,
        z,
        [
          [0.11, y + 0.138],
          [0.135, y + 0.15],
          [0.14, y + 0.27],
          [0.15, y + 0.275],
          [0.132, y + 0.27],
        ],
        11,
      );
      g.mat(K.ceramic, 0xa8703c, 0.5);
      g.disc(b, y + 0.245, z, 0.133, 10);
      g.mat(K.brass, STEEL_, 0.7, 0.85);
      g.tube(
        [
          [b, y + 0.24, z],
          [b + 0.12, y + 0.42, z + 0.05],
        ],
        0.006,
        4,
      );
      g.tube(
        [
          [b + 0.14, y + 0.25, z],
          [b + 0.33, y + 0.28, z + 0.06],
        ],
        0.009,
        4,
      );
    },
    glasses = (g, x, y, z, nx, nz, full) => {
      for (let a = 0; a < nx; a++)
        for (let b = 0; b < nz; b++)
          if (full || (a + b) % 3)
            jarAt(g, x + (a - (nx - 1) / 2) * 0.078, y, z + (b - (nz - 1) / 2) * 0.078, 0.031, 0.082, 7, undefined, 6);
    };
  mk('tap', 3, (g, R, i, q) => {
    const v0 = g.v,
      sg = [];
    if (i === 0) {
      const w = 1.9,
        d = 1.3,
        x = w / 2,
        z = d / 2,
        H = 2.18,
        y = 0.9;
      g.slot(K.corrugated, 1, 0.5, 0, 1.9);
      {
        const wall = (a, b, y0, y1) => {
          const L = hyp(b[0] - a[0], b[1] - a[1]),
            m = q ? 1 : Math.round(L / WAVE);
          g.sheet(
            m,
            1,
            (u, v, n) => {
              const k = q ? 0 : n & 1 ? 0.01 : -0.01,
                nx = (b[1] - a[1]) / L,
                nz = -(b[0] - a[0]) / L;
              return [lerp(a[0], b[0], u) - nx * k, lerp(y1, y0, v), lerp(a[1], b[1], u) - nz * k];
            },
            (u, v) => [u * L, -v * (y1 - y0)],
            { back: 1, cr: q ? 0 : 0.5 },
          );
        };
        wall([-x, -z], [-x, z], 0.04, H);
        wall([x, z], [x, -z], 0.04, H);
        wall([x, -z], [-x, -z], 0.04, H + 0.1);
        wall([-x, z], [x, z], 0.04, y - 0.06);
      }
      g.mat(K.timber, 0x9a8468, 0.6);
      for (const s of [-1, 1]) for (const b of [-1, 1]) g.bx(s * x, 0, b * z, 0.06, b > 0 ? H : H + 0.1, 0.06, 'd');
      if (!q) g.box(-x, H - 0.06, z - 0.03, x, H, z + 0.03);
      /* counter, flap up on two sticks */ g.mat(K.galv, 0xffffff, 0.55, 0.55);
      g.box(-x - 0.04, y - 0.05, z - 0.52, x + 0.04, y, z + 0.16);
      if (q !== 2) {
        g.slot(K.paint, 1, 0.55);
        g.push();
        g.mtx(new M4().makeRotationX(-0.35).setPosition(0, H - 0.04, z + 0.02));
        g.box(-x, -0.012, 0, x, 0.012, 0.92);
        g.mtx(null);
        g.pop();
      }
      if (!q) {
        g.mat(K.bamboo, 0xffffff, 0.5);
        for (const s of [-1, 1])
          g.tube(
            [
              [s * (x - 0.12), y, z + 0.12],
              [s * (x - 0.1), 2.36, z + 0.72],
            ],
            0.014,
            5,
          );
      }
      tinRoof(g, w + 0.1, -z, z, H + 0.24, H + 0.06, q, 0);
      g.mat(K.rubber, 0x1b1816, 0.5);
      g.box(-x + 0.02, 0.04, -z + 0.02, x - 0.02, 0.06, z - 0.02, 'd');
      if (q) {
        g.mat(K.jar, [0.8, 0.8, 0.8], 0.5);
        g.boxUV(-x + 0.08, 1.34, -z + 0.1, x - 0.08, 1.92, -z + 0.12, { f: [0, 0.5, 1, 0.5] });
        g.mat(K.brass, STEEL_, 0.6, 0.7);
        g.box(-0.78, y, z - 0.42, -0.2, y + 0.34, z - 0.12, 'd');
      } else {
        brew(g, R, -0.46, y, z - 0.24);
        g.mat(K.timber, 0xb09070, 0.6);
        for (const Y of [1.32, 1.66]) {
          g.box(-x + 0.04, Y - 0.022, -z + 0.03, x - 0.04, Y, -z + 0.26);
          for (let n = 0; n < 9; n++)
            jarAt(
              g,
              -0.78 + n * 0.195,
              Y,
              -z + 0.15,
              0.072,
              0.21,
              (n * 3 + (Y > 1.5 ? 2 : 0)) % 7,
              [0xb8372c, 0, 0x2a63a8, 0xd8b23a, 0][(n + (Y > 1.5 ? 2 : 0)) % 5],
              7,
            );
        }
        tray(g, 0.22, y, z - 0.1, 0.19);
        glasses(g, 0.22, y + 0.008, z - 0.1, 3, 3, 1);
        tray(g, 0.66, y, z - 0.16, 0.17);
        for (let n = 0; n < 9; n++) {
          const a = n * 2.4,
            r = n < 6 ? 0.1 : 0.03;
          g.mat(K.food, 0xffffff, 0.5);
          g.ball(0.66 + Math.cos(a) * r, y + 0.035 + (n < 6 ? 0 : 0.035), z - 0.16 + Math.sin(a) * r, 0.04, 0.028, 7, 2, FOOD.pav, -0.4, n);
        }
        for (let n = 0; n < 5; n++) g.stamp(STOCK.strip[n % 3], 0.2 + n * 0.15, H - 0.06, z + 0.035, R.r(-0.3, 0.3), 0.75);
        g.stamp(STOCK.sackshut[1], 0.55, 0.06, -0.25, 0.4, 0.9);
        g.mat(K.timber, 0xc8ac84, 0.5);
        for (const dz of [0, 0.13, 0.26]) g.box(-0.85, 0.4, z + 0.62 + dz, 0.65, 0.43, z + 0.73 + dz);
        for (const a of [-0.72, 0.52]) for (const b of [0.66, 0.94]) g.bx(a, 0, z + b, 0.05, 0.4, 0.05, 'td');
        g.stamp(WASH.gamcha[0], x + 0.03, 1.92, z - 0.3, PI / 2, 0.55, [srgb('#a8402e')]);
        lamp(g, -0.4, 1.86, z - 0.22, 0.26);
        lamp(g, 0.5, 1.86, z - 0.18, 0.26);
      }
      sg.push([0, H + 0.16, z + 0.22, 0.8, 0, 0.4]);
      if (!q) {
        g.mat(K.timber, 0x9a8468, 0.5);
        g.box(-0.84, H - 0.01, z + 0.185, 0.84, H + 0.33, z + 0.214, 'b');
      }
      glow(g, v0, y - 0.06, 2.05, 5);
      return {
        hw: x + 0.06,
        hd: z + 0.1,
        at: [0, -0.15, 0],
        inside: 1,
        bulbs: 1,
        steam: [-0.46, y + 0.4, z - 0.24],
        sg,
        bd: [12, 13, 14],
        up: [-x + 0.03, x - 0.03, y, H - 0.05, z - 0.035],
      };
    }
    if (i === 1) {
      const w = 1.5,
        d = 0.74,
        y = 0.82;
      cartAt(g, w, d, y, q);
      if (q) {
        g.mat(K.brass, STEEL_, 0.6, 0.7);
        g.box(-0.66, y, -0.18, -0.06, y + 0.38, 0.14, 'd');
        g.mat(K.jar, [0.8, 0.8, 0.8], 0.5);
        g.boxUV(0.1, y, -0.28, 0.68, y + 0.24, -0.1, { f: [0, 0.5, 1, 0.5], t: [0, 0.5, 0.2, 0.1] });
      } else {
        brew(g, R, -0.36, y, -0.02);
        for (let n = 0; n < 4; n++) jarAt(g, 0.16 + n * 0.16, y, -0.22, 0.066, 0.2, (n * 2) % 7, [0, 0xb8372c, 0xd8b23a, 0x2a63a8][n], 7);
        g.mat(K.galv, 0x8a8a86, 0.5, 0.6);
        /* wire carrier of glasses */ for (const X of [0.14, 0.44]) {
          glasses(g, X, y + 0.02, 0.16, 3, 2, X > 0.3);
          g.box(X - 0.13, y + 0.012, 0.06, X + 0.13, y + 0.018, 0.26);
          g.tube(
            [
              [X - 0.13, y + 0.015, 0.16],
              [X - 0.12, y + 0.2, 0.16],
              [X + 0.12, y + 0.2, 0.16],
              [X + 0.13, y + 0.015, 0.16],
            ],
            0.0045,
            3,
          );
        }
        g.stamp(STOCK.drum[0], -w / 2 - 0.32, 0, -0.08, 0, 0.62, [[0.12, 0.3, 0.52]]);
        g.stamp(STOCK.lpg[0], 0.3, 0.02, -0.1, 0, 0.95);
        stoolAt(g, -0.35, 0.92, 3);
        stoolAt(g, 0.25, 1.02, 3);
        g.stamp(STOCK.strip[0], w / 2 - 0.06, 1.72, 0.3, 0, 0.8);
        lamp(g, 0.05, 1.74, 0.08);
      }
      tarpRoof(g, R, w - 0.08, -0.34, 0.4, 2.22, 2.02, q);
      sg.push([0, y - 0.035, d / 2 + 0.018, 0.54, 0, 0], [0, 1.93, 0.455, 0.6, 0, 0.3]);
      glow(g, v0, y - 0.02, 1.7);
      return {
        hw: w / 2 + 0.1,
        hd: 0.5,
        at: [0.05, -0.76, 0],
        bulbs: 1,
        steam: [-0.36, y + 0.4, -0.02],
        sg,
        bd: [12, 13, 14],
        ct: [w, d, y, 0.44],
      };
    }
    const w = 1.6,
      d = 0.7,
      y = 0.92;
    counterAt(g, w, d, y, q);
    if (q) {
      g.mat(K.brass, 0xc88a4a, 0.7, 0.7);
      g.lathe(
        -0.45,
        -0.04,
        [
          [0.17, y],
          [0.17, y + 0.42],
          [0.02, y + 0.52],
        ],
        7,
      );
      g.mat(K.food, [0.8, 0.8, 0.8], 0.5);
      g.box(0.15, y, -0.12, 0.62, y + 0.22, 0.2, 'd');
    } else {
      /* copper boiler with a tap, cups, buns under a net */ g.mat(K.brass, 0xc8824a, 0.8, 0.88);
      g.lathe(
        -0.45,
        -0.04,
        [
          [0.15, y + 0.03],
          [0.175, y + 0.06],
          [0.175, y + 0.4],
          [0.165, y + 0.43],
          [0.06, y + 0.5],
          [0.05, y + 0.53],
          [0.03, y + 0.54],
          [0.001, y + 0.56],
        ],
        14,
      );
      g.mat(K.brass, 0xd8b060, 0.8, 0.85);
      for (const Y of [0.1, 0.24, 0.38])
        g.lathe(
          -0.45,
          -0.04,
          [
            [0.177, y + Y],
            [0.183, y + Y + 0.01],
            [0.177, y + Y + 0.02],
          ],
          14,
        );
      g.tube(
        [
          [-0.45, y + 0.12, 0.13],
          [-0.45, y + 0.12, 0.2],
          [-0.45, y + 0.07, 0.215],
        ],
        0.013,
        6,
      );
      g.box(-0.462, y + 0.125, 0.165, -0.438, y + 0.165, 0.175);
      stoveAt(g, -0.05, y, -0.08, 1, 0.3);
      g.mat(K.brass, STEEL_, 0.7, 0.85);
      g.lathe(
        -0.05,
        -0.08,
        [
          [0.1, y + 0.138],
          [0.125, y + 0.15],
          [0.13, y + 0.26],
          [0.14, y + 0.265],
          [0.123, y + 0.26],
        ],
        11,
      );
      g.mat(K.ceramic, 0xa8703c, 0.5);
      g.disc(-0.05, y + 0.235, -0.08, 0.123, 10);
      tray(g, 0.1, y, 0.2, 0.16);
      glasses(g, 0.1, y + 0.008, 0.2, 3, 2, 1);
      caseAt(g, 0.28, y + 0.005, -0.24, 0.74, y + 0.36, 0.22, 1);
      pavAt(g, R, 0.51, y + 0.02, 0.02, 5, 4, 0.042);
      for (let n = 0; n < 8; n++)
        loafAt(g, 0.34 + (n % 4) * 0.11, y + 0.19 + (n > 3 ? 0.035 : 0), 0.02, 0.09, 0.033, 0.24, R.r(0.72, 0.92));
      for (let n = 0; n < 6; n++) {
        g.mat(K.ceramic, 0xf4efe2, 0.5);
        g.lathe(
          -0.72 + (n % 2) * 0.075,
          0.2,
          [
            [0.02, y + (n >> 1) * 0.035],
            [0.032, y + 0.05 + (n >> 1) * 0.035],
            [0.029, y + 0.05 + (n >> 1) * 0.035],
          ],
          7,
        );
      }
      lamp(g, -0.3, 1.86, 0.06);
      lamp(g, 0.42, 1.86, 0.04);
      stoolAt(g, -0.45, 0.86, 3);
      stoolAt(g, 0.48, 0.92, 3);
    }
    tinRoof(g, w, -0.42, 0.5, 2.36, 2.18, q);
    if (!q) {
      g.mat(K.paint, 0x3a332c, 0.5, 0.2);
      g.box(-0.84, 2.12, 0.515, 0.84, 2.46, 0.535, 'b');
    }
    sg.push([0, 2.29, 0.538, 0.82, 0, 0.5], [0, 0.48, d / 2 + 0.004, 0.56, 0, 0]);
    glow(g, v0, y - 0.02, 1.85);
    return {
      hw: w / 2 + 0.05,
      hd: 0.5,
      at: [0.05, -0.76, 0],
      bulbs: 1,
      steam: [-0.05, y + 0.3, -0.08],
      sg,
      bd: [12, 13, 14],
      ct: [w, d, y, 0.56],
    };
  });

  /* ---------- two-wheeled hand barrows, parked with the shafts down. 0 empty, 1 sacks, 2 cartons under rope, 3 rolls of cloth ---------- */
  mk('barrow', 4, (g, R, i, q) => {
    const L = 1.15,
      W = 0.5,
      yb = 0.72,
      tilt = -0.13,
      r = 0.46,
      up = (x, y, z) => [x, yb + y + x * tilt, z],
      seg = q ? 8 : 18;
    for (const s of [-1, 1]) {
      const z = s * (W + 0.1);
      if (q) {
        g.mat(K.timber, 0x8a7050, 0.6);
        g.box(0.05 - r, 0.04, z - 0.02, 0.05 + r, 0.88, z + 0.02, 'td');
        continue;
      }
      const P = [],
        Q = [];
      for (let a = 0; a <= seg; a++) {
        const b = (a / seg) * TAU;
        P.push([0.05 + Math.cos(b) * r, r + Math.sin(b) * r, z]);
        Q.push([0.05 + Math.cos(b) * (r - 0.045), r + Math.sin(b) * (r - 0.045), z]);
      }
      g.mat(K.rubber, 0x26231f, 0.6);
      g.tube(P, 0.02, 5);
      g.mat(K.timber, 0x9a7c58, 0.6);
      g.tube(Q, 0.032, 4);
      for (let a = 0; a < 10; a++) {
        const b = (a / 10) * TAU;
        g.tube(
          [
            [0.05 + Math.cos(b) * 0.05, r + Math.sin(b) * 0.05, z],
            [0.05 + Math.cos(b) * (r - 0.05), r + Math.sin(b) * (r - 0.05), z],
          ],
          0.017,
          4,
          0.013,
        );
      }
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(0.05, r, z));
      g.lathe(
        0,
        0,
        [
          [0.03, -0.09],
          [0.075, -0.06],
          [0.075, 0.06],
          [0.03, 0.09],
          [0.001, 0.092],
        ],
        9,
      );
      g.mtx(null);
      g.pop();
    }
    g.mat(K.paint, 0x3a3632, 0.7, 0.4);
    g.tube(
      [
        [0.05, r, -W - 0.14],
        [0.05, r, W + 0.14],
      ],
      0.022,
      q ? 3 : 6,
    );
    g.mat(K.timber, 0xb0946c, 0.6);
    const beam = (z, a, b) => {
      const A = up(a, -0.045, z),
        B = up(b, -0.045, z);
      g.quad([A[0], A[1] - 0.04, z + 0.03], [B[0], B[1] - 0.04, z + 0.03], [B[0], B[1] + 0.04, z + 0.03], [A[0], A[1] + 0.04, z + 0.03]);
      g.quad([B[0], B[1] - 0.04, z - 0.03], [A[0], A[1] - 0.04, z - 0.03], [A[0], A[1] + 0.04, z - 0.03], [B[0], B[1] + 0.04, z - 0.03]);
      g.quad([A[0], A[1] + 0.04, z + 0.03], [B[0], B[1] + 0.04, z + 0.03], [B[0], B[1] + 0.04, z - 0.03], [A[0], A[1] + 0.04, z - 0.03]);
    };
    for (const s of [-1, 1]) beam(s * W * 0.84, -L, L + 0.95);
    if (!q) {
      g.tube([up(L + 0.92, -0.03, -W * 0.9), up(L + 0.92, -0.03, W * 0.9)], 0.022, 5);
      g.bx(0.05, r, 0, 0.06, yb - r - 0.06, W * 1.4, 'td');
    }
    const n = q ? 1 : 11;
    for (let a = 0; a < n; a++) {
      const x0 = lerp(-L, L, a / n) + (q ? 0 : 0.008),
        x1 = lerp(-L, L, (a + 1) / n) - (q ? 0 : 0.008),
        k = R.r(0.8, 1.08),
        A = up(x0, 0, 0),
        B = up(x1, 0, 0);
      g.mat(K.timber, [0.72 * k, 0.58 * k, 0.42 * k], 0.6);
      const z = W + (q ? 0 : R.r(-0.02, 0.02));
      g.quad([A[0], A[1] + 0.02, z], [B[0], B[1] + 0.02, z], [B[0], B[1] + 0.02, -z], [A[0], A[1] + 0.02, -z]);
      g.quad([A[0], A[1] - 0.01, z], [B[0], B[1] - 0.01, z], [B[0], B[1] + 0.02, z], [A[0], A[1] + 0.02, z]);
      g.quad([B[0], B[1] - 0.01, -z], [A[0], A[1] - 0.01, -z], [A[0], A[1] + 0.02, -z], [B[0], B[1] + 0.02, -z]);
    }
    const load = (P, x, y, z, a, k, t) => {
      const u = up(x, 0.02 + y, z);
      g.stamp(P, u[0], u[1], u[2], a, k, t);
    };
    if (i === 1) {
      for (let a = 0; a < 4; a++) load(STOCK.sackshut[a % 2], -0.8 + a * 0.44, 0, a % 2 ? -0.14 : 0.16, a * 0.7, 1.05);
      for (let a = 0; a < 2; a++) load(STOCK.sackshut[a], -0.55 + a * 0.46, 0.36, 0, a + 2, 0.95);
    }
    if (i === 2) {
      for (let a = 0; a < 3; a++) load(STOCK.cartons[[0, 1, 4][a]], -0.72 + a * 0.62, 0, 0, 0.1 * a, 1.1);
      if (!q) {
        g.mat(K.rope, 0xd0b888, 0.5);
        for (const x of [-0.75, 0.1, 0.62])
          g.tube(
            [up(x, -0.02, W + 0.02), up(x + 0.02, 0.55, 0.22), up(x, 0.7, 0), up(x - 0.02, 0.55, -0.22), up(x, -0.02, -W - 0.02)],
            0.008,
            4,
          );
      }
    }
    if (i === 3)
      for (let a = 0; a < (q ? 1 : 9); a++) {
        const y = q ? 0.14 : 0.085 + (a > 5 ? 0.13 : 0),
          z = q ? 0 : a > 5 ? (a - 7) * 0.19 : (a - 2.5) * 0.165,
          u = up(-0.9, 0.02 + y, z),
          v = up(0.9, 0.02 + y, z);
        g.slot(K.cotton, 1 + (a % 3), 0.5, 0, R.r(0.8, 1.05));
        g.tube([u, v], q ? 0.22 : 0.078, q ? 6 : 8);
        if (!q) {
          g.mat(K.carton, [0.8, 0.7, 0.5], 0.5);
          for (const [w, e] of [
            [u, -1],
            [v, 1],
          ]) {
            g.push();
            g.mtx(new M4().makeRotationZ((-e * PI) / 2).setPosition(w[0], w[1], w[2]));
            g.disc(0, 0.002, 0, 0.078, 8);
            g.mtx(null);
            g.pop();
          }
        }
      }
    if (i === 0 && !q) load(STOCK.coil[0], -0.5, 0, 0.1, 0, 0.9);
    if (!q) {
      g.mat(K.brick, 0xffffff, 0.6);
      g.bx(0.05 + r + 0.08, 0, W + 0.1, 0.11, 0.07, 0.2, 'd');
    }
    return { hw: 1.45, hd: 0.62, sg: [], y0: 0 };
  });

  /* ---------- goods on a sheet on the ground ---------- */
  const ground = (g, R, w, d, lay, slot, q) => {
    const ph = R() * 9;
    g.slot(lay, slot, 0.5);
    g.sheet(
      q ? 1 : 8,
      q ? 1 : 5,
      (u, v) => {
        const e = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
        return [
          (u - 0.5) * w * (1 + 0.02 * Math.sin(v * 9 + ph)),
          0.012 +
            (q
              ? 0
              : 0.01 * Math.sin(u * 13 + ph) * Math.sin(v * 11) * (e > 0.7 ? 1 : 0.3) +
                (e > 0.98 ? 0.01 * Math.sin((u + v) * 21) + 0.008 : 0)),
          (v - 0.5) * d * (1 + 0.02 * Math.sin(u * 8 + ph)),
        ];
      },
      (u, v) => [u * w, -v * d],
    );
  };
  const slip = (g, x, y, z, a, s, slot) => {
      /* a slipper: sole, strap */ g.push();
      g.sub(x, y, z, a);
      g.mat(K.rubber, 0x2a2624, 0.6);
      g.prism(
        [
          [-0.035 * s, -0.12 * s],
          [0.03 * s, -0.12 * s],
          [0.036 * s, 0],
          [0.045 * s, 0.09 * s],
          [0.01 * s, 0.13 * s],
          [-0.04 * s, 0.08 * s],
        ],
        0,
        0.018,
      );
      g.slot(K.leather, slot, 0.5);
      g.sheet(
        3,
        1,
        (u, v) => [lerp(-0.042, 0.044, u) * s, 0.016 + 0.046 * Math.sin(u * PI), (0.075 - v * 0.055) * s],
        (u, v) => [u * 0.15, v * 0.06],
        { back: 1 },
      );
      g.pop();
    },
    folded = (g, R, x, y, z, w, d, n, cell, tint) => {
      for (let a = 0; a < n; a++) {
        const s = tint === undefined ? 1 + ((a + R.i(0, 2)) % 3) : tint;
        g.slot(K.cotton, s, 0.5, 0, R.r(0.82, 1.05));
        g.box(
          x - w / 2 + R.r(-0.006, 0.006),
          y + a * 0.026,
          z - d / 2,
          x + w / 2,
          y + a * 0.026 + 0.024,
          z + d / 2,
          a < n - 1 ? 'dt' : 'd',
        );
        if (a === n - 1) {
          g.slot(K.wares, s, 0.5);
          g.boxUV(x - w / 2 + 0.004, y + n * 0.026 - 0.01, z - d / 2 + 0.004, x + w / 2 - 0.004, y + n * 0.026 + 0.003, z + d / 2 - 0.004, {
            t: WCELL(cell),
          });
        }
      }
    },
    ringset = (g, x, y, z, n, c) => {
      /* a roll of bangles on a rod: a ribbed sleeve, rib by rib in turn */ g.push();
      g.mtx(new M4().makeRotationZ(-PI / 2).setPosition(x, y + 0.034, z));
      for (let a = 0; a < n; a++) {
        g.mat(K.brass, c[a % c.length], 0.5, 0.5);
        g.lathe(
          0,
          0,
          [
            [0.029, a * 0.02],
            [0.034, a * 0.02 + 0.01],
            [0.029, a * 0.02 + 0.02],
          ],
          7,
        );
      }
      g.mtx(null);
      g.pop();
    };
  mk('mat', 9, (g, R, i, q) => {
    const w = [1.7, 1.6, 1.6, 1.8, 1.4, 1.5, 1.4, 1.5, 1.5][i],
      d = [1.0, 0.95, 0.9, 0.95, 0.85, 0.95, 0.85, 0.9, 0.85][i],
      v0 = g.v;
    ground(g, R, w, d, [K.jute, K.tarp, K.tarp, K.sheet, K.tarp, K.cotton, K.cotton, K.tarp, K.sheet][i], 2, q);
    const X = -w / 2;
    if (i !== 8) {
      /* a bulb on a bamboo, fed by a battery */ const lx = X + 0.09,
        lz = -d / 2 + 0.02;
      if (q) {
        g.mat(K.ceramic, 0xffb75a, 0.4, 0, 1);
        g.box(lx + 0.19, 0.95, lz + 0.05, lx + 0.27, 1.06, lz + 0.13, 'd');
      } else {
        g.mat(K.bamboo, 0xffffff, 0.5);
        g.tube(
          [
            [lx, 0, lz],
            [lx + 0.012, 0.6, lz],
            [lx + 0.03, 1.18, lz],
          ],
          0.012,
          4,
          0.009,
        );
        g.tube(
          [
            [lx + 0.028, 1.13, lz],
            [lx + 0.23, 1.21, lz + 0.09],
          ],
          0.006,
          3,
        );
        lamp(g, lx + 0.23, 1.07, lz + 0.09, 0.13);
        g.mat(K.rubber, 0x1b1c1f, 0.5);
        g.tube(
          [
            [lx + 0.022, 1.12, lz + 0.012],
            [lx + 0.018, 0.55, lz + 0.016],
            [lx, 0.14, lz - 0.05],
          ],
          0.0035,
          3,
        );
        g.mat(K.plastic, 0x24272c, 0.6);
        g.box(lx - 0.09, 0, lz - 0.15, lx + 0.07, 0.15, lz - 0.04, 'd');
        g.mat(K.brass, 0xb8b0a0, 0.6, 0.7);
        for (const s of [-0.05, 0.03]) g.box(lx + s - 0.01, 0.15, lz - 0.105, lx + s + 0.01, 0.17, lz - 0.085, 'd');
      }
    }
    const far = (lay, t, c) => {
      g.mat(lay, t, 0.5);
      if (c) g.boxUV(X + 0.1, 0.01, -d / 2 + 0.12, -X - 0.1, 0.14, d / 2 - 0.1, { t: c, f: c, l: c, r: c });
      else g.box(X + 0.1, 0.01, -d / 2 + 0.12, -X - 0.1, 0.13, d / 2 - 0.1, 'd');
    };
    if (i === 0) {
      /* vegetables in heaps, a balance */ if (q) {
        for (let n = 0; n < 6; n++)
          mound(
            g,
            [K.fruit, K.food, K.veg, K.fruit, K.veg, K.fruit][n],
            [[0.62, 0.14, 0.05], 0xffffff, 0xffffff, [0.36, 0.12, 0.2], 0xffffff, [0.2, 0.07, 0.17]][n],
            -0.56 + (n % 3) * 0.56,
            0.01,
            n < 3 ? 0.2 : -0.22,
            0.2,
            0.15,
            [FRU.apple, FOOD.leaf, VEG.greens, FRU.onion, VEG.greens, FRU.mango][n],
            0,
            6,
            2,
          );
        return { hw: w / 2, hd: d / 2, at: [0.1, -0.75, 0], sg: [], lamp: 1 };
      }
      const pile = (x, z, r, c, T, n = 21, sq = 0.9) => {
        let m = 0;
        for (const [rr, k, y] of [
          [r, 9, 0],
          [r * 0.55, 6, 0.7],
          [r * 0.3, 4, 1.45],
          [0, 1, 2.05],
        ])
          for (let a = 0; a < k && m < n; a++, m++) {
            const b = (a / k) * TAU + rr * 20,
              s = R.r(0.03, 0.036),
              t = R.p(T);
            g.mat(K.fruit, t, 0.5);
            g.ball(x + Math.sin(b) * rr, 0.018 + s * (0.8 + y), z + Math.cos(b) * rr, s, s * sq, 7, 2, c, -0.6, R() * 6);
          }
      };
      pile(-0.6, 0.2, 0.105, FRU.apple, [srgb('#c42a18'), srgb('#d23c1c')]);
      pile(-0.28, 0.22, 0.105, FRU.onion, [srgb('#8a3a4e'), srgb('#a8605a')]);
      pile(
        0.05,
        0.2,
        0.1,
        FRU.mango,
        [
          [0.7, 0.62, 0.42],
          [0.62, 0.53, 0.34],
        ],
        20,
        0.8,
      );
      pile(0.36, 0.22, 0.095, FRU.citrus, [
        [0.8, 0.76, 0.2],
        [0.72, 0.74, 0.22],
      ]);
      for (let n = 0; n < 9; n++) {
        /* brinjal */ const a = n * 0.7,
          x = 0.64 + Math.cos(a) * 0.07,
          z = 0.16 + Math.sin(a) * 0.08,
          y = 0.05 + (n % 3) * 0.035;
        g.mat(K.ceramic, [0.1, 0.025, 0.1], 0.8);
        g.ball(x, y, z, 0.036, 0.033, 7, 3, null, -0.95, a);
        g.mat(K.food, 0xffffff, 0.5);
        g.ball(x + 0.024, y + 0.02, z, 0.018, 0.014, 5, 1, FOOD.green, 0, 0);
      }
      for (let n = 0; n < 10; n++) {
        const x = -0.62 + (n % 5) * 0.15,
          z = -0.12 - ((n / 5) | 0) * 0.17,
          t = R.r(0.8, 1.1),
          B = g.v;
        g.mat(K.veg, [t, t, t * 0.85], 0.6);
        g.ball(x, 0.045, z, 0.075, 0.05, 7, 2, VEG.greens, -0.3, n);
        tuft(g, B, x, 0.045, z, 0.28);
        g.mat(K.food, 0xffffff, 0.5);
        g.tube(
          [
            [x, 0.04, z - 0.06],
            [x, 0.035, z - 0.15],
          ],
          0.02,
          5,
          0.014,
        );
      }
      for (let n = 0; n < 26; n++) {
        const a = R() * TAU,
          r = 0.11 * Math.sqrt(R()),
          x = 0.32 + Math.cos(a) * r,
          z = -0.18 + Math.sin(a) * r;
        g.mat(K.ceramic, [0.1, 0.26, 0.05], 0.6);
        g.tube(
          [
            [x - 0.03, 0.025 + n * 0.0016, z],
            [x, 0.034 + n * 0.0018, z + 0.008],
            [x + 0.034, 0.022 + n * 0.0016, z],
          ],
          0.0062,
          3,
          0.003,
        );
      }
      g.mat(K.brass, 0x8a8478, 0.8, 0.6);
      g.box(0.5, 0.012, -0.38, 0.72, 0.03, -0.26);
      g.tube(
        [
          [0.61, 0.03, -0.32],
          [0.61, 0.2, -0.32],
        ],
        0.01,
        5,
      );
      g.tube(
        [
          [0.42, 0.205, -0.32],
          [0.8, 0.195, -0.32],
        ],
        0.008,
        4,
      );
      for (const s of [0.42, 0.8]) {
        tray(g, s, 0.2, -0.32, 0.085, 9);
      }
      for (let n = 0; n < 4; n++) {
        g.mat(K.paint, 0x2f2b28, 0.7, 0.5);
        g.lathe(
          0.4 + n * 0.05,
          -0.18 - n * 0.035,
          [
            [0.02 - n * 0.003, 0.012],
            [0.02 - n * 0.003, 0.05 - n * 0.006],
            [0.008, 0.055 - n * 0.006],
          ],
          6,
        );
      }
    }
    if (i === 1) {
      /* shirts, folded and in a loose heap */ if (q) far(K.cotton, [0.45, 0.42, 0.42]);
      else {
        for (let a = 0; a < 5; a++)
          for (let b = 0; b < 2; b++) folded(g, R, -0.6 + a * 0.275, 0.014, 0.22 - b * 0.3, 0.235, 0.27, R.i(3, 6), 6 + ((a + b) % 2));
        for (let n = 0; n < 7; n++) {
          const x = 0.36 + R.r(-0.22, 0.22),
            z = -0.3 + R.r(-0.06, 0.08),
            ph = R() * 6,
            s = 1 + (n % 3);
          g.slot(n % 3 ? K.cotton : K.check, s, 0.5);
          g.sheet(
            6,
            4,
            (u, v) => {
              const a = (u - 0.5) * 2,
                b = (v - 0.5) * 2,
                r = 1 - (a * a + b * b) * 0.4;
              return [
                x + a * 0.2 + 0.03 * Math.sin(v * 9 + ph),
                0.02 + n * 0.022 + 0.055 * sat(r) + 0.018 * Math.sin(u * 14 + ph) * Math.sin(v * 11 + ph),
                z + b * 0.16 + 0.02 * Math.sin(u * 8 + ph),
                1 + 0.15 * Math.sin(u * 14 + ph),
              ];
            },
            (u, v) => [u * 0.4, -v * 0.32],
          );
        }
        g.mat(K.carton, 0xffffff, 0.5);
        tagAt(g, -0.05, 0.16, 0.3, 3);
        tagAt(g, 0.45, 0.18, 0.1, 5);
      }
    }
    if (i === 2) {
      /* slippers and sandals in pairs */ if (q) {
        for (let n = 0; n < 3; n++) {
          g.slot(K.leather, 1 + n, 0.5);
          g.box(X + 0.1, 0.012, -0.3 + n * 0.26, -X - 0.1, 0.055, -0.14 + n * 0.26, 'd');
        }
      } else
        for (let a = 0; a < 7; a++)
          for (let b = 0; b < 3; b++) {
            const x = -0.66 + a * 0.22,
              z = 0.28 - b * 0.28,
              s = b === 2 ? 0.82 : 1;
            for (const e of [-1, 1]) slip(g, x + e * 0.046, 0.014, z, e * 0.06 + R.r(-0.08, 0.08), s, 1 + ((a + b) % 3));
          }
    }
    if (i === 3) {
      /* old books: rows standing, piles lying */ const c = n => WCELL(n % 4);
      if (q) far(K.wares, [0.8, 0.8, 0.8], WCELL(0));
      else {
        for (let b = 0; b < 2; b++) {
          let x = -0.8;
          while (x < 0.55) {
            const t = R.r(0.016, 0.04),
              h = R.r(0.17, 0.235);
            box(g, K.wares, x, 0.014, -0.36 + b * 0.27, t - 0.002, h, 0.15, c(R.i(0, 3)), R.r(0.7, 1));
            x += t;
          }
        }
        for (let a = 0; a < 6; a++) {
          let y = 0.014;
          for (let n = R.i(3, 9); n > 0; n--) {
            const h = R.r(0.014, 0.032),
              y0 = y;
            g.push();
            g.sub(-0.68 + a * 0.27, y0, 0.3, R.r(-0.16, 0.16));
            const k = R.r(0.72, 1),
              e = WCELL(R.p([0, 1, 2, 3, 15]));
            g.mat(K.print, [0.84, 0.8, 0.7], 0.8);
            g.box(-0.066, 0.002, -0.093, 0.066, h - 0.003, 0.093, 'td');
            g.mat(K.wares, [k, k, k], 0.5);
            g.boxUV(-0.07, h - 0.003, -0.097, 0.07, h, 0.097, { t: e, f: e, l: e, r: e });
            g.box(-0.072, 0, -0.097, -0.068, h, 0.097, 'td');
            g.pop();
            y += h;
          }
        }
        tagAt(g, 0.66, 0.014, -0.25, 1);
      }
    }
    if (i === 4) {
      /* covers, chargers, cables on a leaning board */ g.push();
      g.mtx(new M4().makeRotationX(0.95).setPosition(0, 0.26, -0.05));
      g.mat(K.carton, [0.8, 0.8, 0.8], 0.5);
      g.box(X + 0.06, -0.3, -0.012, -X - 0.06, 0.3, 0);
      if (q) {
        g.mat(K.wares, [0.85, 0.85, 0.85], 0.5);
        g.boxUV(X + 0.1, -0.26, 0, -X - 0.1, 0.26, 0.012, { f: WCELL(4) });
      } else
        for (let a = 0; a < 8; a++)
          for (let b = 0; b < 3; b++) {
            const x = -0.56 + a * 0.155,
              y = -0.2 + b * 0.19,
              c = R.p([4, 4, 5, 5, 14, 12]),
              e = WCELL(c),
              h = c < 6 ? [e[0] + (R.b(0.5) ? 0 : e[2] / 2), e[1], e[2] / 2, e[3]] : e;
            g.mat(K.wares, 0xffffff, 0.5);
            g.boxUV(x - (c < 6 ? 0.04 : 0.062), y - 0.078, 0.001, x + (c < 6 ? 0.04 : 0.062), y + 0.078, 0.012, {
              f: h,
              l: [h[0], h[1], 0.01, h[3]],
              r: [h[0], h[1], 0.01, h[3]],
              t: [h[0], h[1], h[2], 0.01],
            });
          }
      g.mtx(null);
      g.pop();
      if (!q) {
        g.mat(K.timber, 0xa08460, 0.6);
        g.tube(
          [
            [-0.4, 0.012, -0.38],
            [-0.4, 0.48, -0.2],
          ],
          0.012,
          4,
        );
        g.tube(
          [
            [0.4, 0.012, -0.38],
            [0.4, 0.48, -0.2],
          ],
          0.012,
          4,
        );
        for (let n = 0; n < 7; n++) {
          const x = -0.52 + n * 0.17,
            P = [];
          for (let k = 0; k <= 11; k++) {
            const t = (k / 11) * TAU * 1.6;
            P.push([x + Math.cos(t) * (0.038 + k * 0.001), 0.018 + k * 0.002, 0.34 + Math.sin(t) * 0.038]);
          }
          g.mat(K.rubber, [0xf0efe8, 0x1c1c20, 0xb8372c, 0x2a63a8][n % 4], 0.5);
          g.tube(P, 0.0035, 3);
        }
      }
    }
    if (i === 5) {
      /* pots, ladles, tiffins in steel and aluminium */ if (q) {
        g.mat(K.brass, STEEL_, 0.6, 0.8);
        for (let n = 0; n < 4; n++)
          g.lathe(
            -0.5 + n * 0.33,
            n % 2 ? 0.1 : -0.1,
            [
              [0.1, 0.01],
              [0.13, 0.1],
              [0.12, 0.17],
            ],
            6,
          );
      } else {
        let n = 0;
        for (const [x, z, r, k] of [
          [-0.58, -0.26, 0.13, 0],
          [-0.27, -0.28, 0.11, 1],
          [0.02, -0.26, 0.12, 0],
          [0.32, -0.28, 0.1, 1],
          [0.58, -0.24, 0.11, 0],
          [-0.6, 0.06, 0.08, 2],
          [-0.4, 0.08, 0.08, 2],
          [-0.18, 0.06, 0.075, 2],
          [0.05, 0.1, 0.1, 3],
          [0.3, 0.08, 0.1, 3],
          [0.56, 0.1, 0.09, 3],
        ]) {
          g.mat(K.brass, n++ % 4 === 3 ? 0xc89a58 : STEEL_, 0.65, 0.88);
          if (k === 0)
            for (let a = 0; a < 3; a++) {
              const s = 1 - a * 0.2,
                y = 0.012 + a * r * 0.92;
              g.lathe(
                x,
                z,
                [
                  [r * 0.55 * s, y],
                  [r * s, y + r * 0.42 * s],
                  [r * 0.82 * s, y + r * 0.95 * s],
                  [r * 0.95 * s, y + r * 1.02 * s],
                  [r * 0.85 * s, y + r * s],
                ],
                11,
              );
            }
          else if (k === 1) {
            g.lathe(
              x,
              z,
              [
                [r * 0.9, 0.012],
                [r, 0.03],
                [r, 0.15],
                [r * 1.06, 0.155],
                [r * 0.95, 0.15],
              ],
              11,
            );
            g.lathe(
              x,
              z,
              [
                [r * 1.04, 0.158],
                [r * 0.5, 0.185],
                [0.012, 0.19],
                [0.016, 0.205],
                [0.001, 0.21],
              ],
              10,
            );
          } else if (k === 2) {
            for (let a = 0; a < 3; a++)
              g.lathe(
                x,
                z,
                [
                  [r * 0.92, 0.012 + a * 0.056],
                  [r, 0.02 + a * 0.056],
                  [r, 0.062 + a * 0.056],
                  [r * 0.92, 0.066 + a * 0.056],
                ],
                10,
              );
            g.disc(x, 0.178, z, r * 0.92, 10);
            g.tube(
              [
                [x - r - 0.006, 0.02, z],
                [x - r - 0.004, 0.2, z],
                [x, 0.235, z],
                [x + r + 0.004, 0.2, z],
                [x + r + 0.006, 0.02, z],
              ],
              0.005,
              4,
            );
          } else
            for (let a = 0; a < 6; a++)
              g.lathe(
                x,
                z,
                [
                  [r * 0.62, 0.014 + a * 0.013],
                  [r, 0.034 + a * 0.013],
                  [r * 0.97, 0.037 + a * 0.013],
                ],
                10,
              );
        }
        for (let a = 0; a < 9; a++) {
          const x = -0.6 + a * 0.15;
          g.mat(K.brass, STEEL_, 0.65, 0.88);
          g.tube(
            [
              [x, 0.02, 0.4],
              [x + 0.015, 0.024, 0.24],
            ],
            0.005,
            3,
          );
          g.ball(x, 0.016, 0.41, 0.028, 0.016, 6, 1, null, 0, 0);
        }
      }
    }
    if (i === 6) {
      /* bangles, clips, ear-rings */ if (q) far(K.wares, [0.8, 0.7, 0.8], WCELL(8));
      else {
        for (let a = 0; a < 5; a++) {
          g.mat(K.timber, 0x7a3a4a, 0.5);
          g.box(-0.6, 0.012, -0.3 + a * 0.095, 0.1, 0.02, -0.29 + a * 0.095);
          for (let b = 0; b < 5; b++)
            ringset(
              g,
              -0.58 + b * 0.135,
              0.014,
              -0.295 + a * 0.095,
              5,
              [
                [srgb('#c22a3a'), srgb('#e0b84a')],
                [srgb('#1f7a5c'), srgb('#e0b84a')],
                [srgb('#2a4aa8')],
                [srgb('#e0b84a')],
                [srgb('#8a2a7a'), srgb('#e8d8a0')],
              ][(a + b) % 5],
            );
        }
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 5; b++) {
            const e = WCELL([8, 13, 8, 13, 12][(a * 2 + b) % 5]);
            g.push();
            g.sub(0.22 + a * 0.15, 0.014, -0.3 + b * 0.145, R.r(-0.06, 0.06));
            g.mat(K.wares, 0xffffff, 0.5);
            g.boxUV(-0.062, 0, -0.062, 0.062, 0.008, 0.062, { t: e, f: e });
            g.pop();
          }
        for (let a = 0; a < 8; a++) {
          g.mat(K.wares, [0.9, 0.9, 0.9], 0.5);
          box(g, K.wares, -0.62 + a * 0.15, 0.014, 0.25, 0.12, 0.05, 0.09, WCELL(11));
        }
      }
    }
    if (i === 7) {
      /* toys, plastic and bright */ if (q) far(K.plastic, [0.7, 0.45, 0.2]);
      else {
        for (let a = 0; a < 6; a++)
          for (let b = 0; b < 2; b++)
            box(g, K.wares, -0.68 + a * 0.22, 0.014, -0.38 + b * 0.02, 0.17, 0.15 - b * 0.03, 0.1, WCELL(10), R.r(0.85, 1));
        for (let a = 0; a < 7; a++) {
          const x = -0.6 + a * 0.2,
            z = -0.02 + (a & 1) * 0.05,
            s = 1 + (a % 3);
          g.slot(K.plastic, s, 0.5);
          g.box(x - 0.045, 0.034, z - 0.085, x + 0.045, 0.062, z + 0.085);
          g.box(x - 0.036, 0.062, z - 0.045, x + 0.036, 0.092, z + 0.035);
          g.mat(K.rubber, 0x1c1a18, 0.5);
          for (const e of [-1, 1])
            for (const f of [-0.055, 0.055]) {
              g.push();
              g.mtx(new M4().makeRotationZ(PI / 2).setPosition(x + e * 0.046, 0.032, z + f));
              g.lathe(
                0,
                0,
                [
                  [0.02, -0.008],
                  [0.02, 0.008],
                ],
                7,
              );
              g.disc(0, 0.008, 0, 0.02, 7);
              g.disc(0, -0.008, 0, 0.02, 7, -1);
              g.mtx(null);
              g.pop();
            }
        }
        for (let a = 0; a < 8; a++) {
          g.slot(K.plastic, 1 + (a % 3), 0.4);
          g.ball(-0.58 + a * 0.165, 0.072, 0.22, 0.06, 0.06, 9, 5, null, -0.98, a);
        }
        for (let a = 0; a < 6; a++) {
          const x = -0.52 + a * 0.2;
          g.mat(K.bamboo, 0xffffff, 0.5);
          g.tube(
            [
              [x, 0.014, 0.37],
              [x + 0.1, 0.05, 0.36],
            ],
            0.004,
            3,
          );
          g.slot(K.plastic, 1 + ((a + 1) % 3), 0.5);
          for (let k = 0; k < 6; k++) {
            const t = (k / 6) * TAU;
            g.push();
            g.mtx(new M4().makeRotationZ(-1.2).setPosition(x + 0.1, 0.06, 0.36));
            g.quad(
              [0, 0.003, 0],
              [Math.cos(t) * 0.045, 0.01, Math.sin(t) * 0.045],
              [Math.cos(t + 0.7) * 0.05, 0.002, Math.sin(t + 0.7) * 0.05],
              [0, 0.003, 0],
            );
            g.mtx(null);
            g.pop();
          }
        }
      }
    }
    if (i === 8) {
      /* umbrellas for the season, folded, and one open for show; belts, purses */ if (q) {
        far(K.canvas, [0.1, 0.11, 0.14]);
      } else {
        for (let a = 0; a < 13; a++) {
          const x = -0.62 + a * 0.085,
            s = a % 4 === 3 ? 1 : 0;
          g.push();
          if (s) g.slot(K.canvas, 1 + (a % 3), 0.5);
          else g.mat(K.canvas, [0.055, 0.058, 0.072], 0.5);
          g.tube(
            [
              [x, 0.035, -0.34],
              [x + 0.01, 0.04, -0.06],
              [x + 0.012, 0.038, 0.16],
            ],
            0.024,
            6,
            0.011,
          );
          g.mat(K.galv, 0xffffff, 0.5, 0.6);
          g.tube(
            [
              [x + 0.012, 0.038, 0.16],
              [x + 0.013, 0.036, 0.22],
            ],
            0.004,
            3,
          );
          g.mat(K.timber, 0x5a3a22, 0.5);
          g.tube(
            [
              [x, 0.035, -0.34],
              [x - 0.002, 0.034, -0.42],
              [x + 0.02, 0.03, -0.45],
              [x + 0.045, 0.03, -0.43],
            ],
            0.009,
            5,
          );
          g.pop();
        }
        for (let a = 0; a < 4; a++) {
          g.slot(K.leather, 1 + (a % 3), 0.5);
          g.box(-0.55 + a * 0.2, 0.014, 0.25, -0.4 + a * 0.2, 0.05, 0.35);
          g.mat(K.brass, 0xc89a48, 0.7, 0.8);
          g.box(-0.49 + a * 0.2, 0.028, 0.35, -0.46 + a * 0.2, 0.044, 0.354);
        }
        g.push();
        g.mtx(new M4().makeRotationX(-1.15).setPosition(0.54, 0.4, -0.16));
        for (let j = 0; j < 8; j++) {
          const a0 = (j / 8) * TAU;
          g.slot(K.canvas, 1 + (j & 1), 0.5);
          g.sheet(
            1,
            3,
            (u, v) => {
              const a = a0 + (u * TAU) / 8;
              return [Math.sin(a) * 0.4 * v, 0.17 * (1 - v * v), Math.cos(a) * 0.4 * v];
            },
            (u, v) => [u * 0.3, v * 0.4],
            { back: 1 },
          );
        }
        g.mat(K.galv, 0xffffff, 0.5, 0.6);
        g.tube(
          [
            [0, 0.19, 0],
            [0, -0.42, 0],
          ],
          0.006,
          4,
        );
        g.mtx(null);
        g.pop();
      }
    }
    return { hw: w / 2, hd: d / 2, at: [0.1, -d / 2 - 0.32, 0], sg: [], lamp: 1 };
  });
  return T;
}
