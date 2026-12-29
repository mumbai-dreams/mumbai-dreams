/* ============================================================
   10f  THE CITY'S OWN CORNERS: small roadside shrines of several faiths and a drinking-water stand, public toilets, bins and rubbish corners,
        dug-up streets with their barriers, heaps and pipes, the place where water tankers fill up, drain slabs and iron covers.
        Built like the stalls (10e): once whole, once light, then stamped into the street cells; the street plan (11d, 11e) says where.
        Own frame: the street side is +z, the wall behind is -z. Tints: 1 main paint, 2 second paint, 3 cloth.
        so = solid parts [x, z, half width, half depth, height] if the whole footprint is not; hh = height of the footprint; cut = round holes in the ground [x, z, radius]
   ============================================================ */
const FLAGS5 = ['#1f3f9a', '#e8b81c', '#c42a22', '#f2efe6', '#e0761c'].map(srgb);
/* a small flame that burns day and night; the bloom makes it glow */
function flameAt(g, x, y, z, s = 1) {
  g.mat(K.ceramic, [1, 0.52, 0.12], 0.4, 0, 0.5);
  g.lathe(
    x,
    z,
    [
      [0.001, y],
      [0.007 * s, y + 0.01 * s],
      [0.005 * s, y + 0.024 * s],
      [0.001, y + 0.04 * s],
    ],
    5,
  );
}
/* clay lamp with a flame */
function diyaAt(g, x, y, z, s = 1) {
  g.mat(K.terra, 0xffffff, 0.6);
  g.lathe(
    x,
    z,
    [
      [0.012 * s, y],
      [0.032 * s, y + 0.008 * s],
      [0.04 * s, y + 0.022 * s],
      [0.034 * s, y + 0.02 * s],
      [0.004, y + 0.01 * s],
    ],
    8,
  );
  flameAt(g, x, y + 0.016 * s, z + 0.022 * s, s);
}
/* string of marigolds through points */
function garland(g, P, r = 0.022, c = 0xe07a10, seg = 5) {
  g.mat(K.flower, c, 0.6);
  const b = g.v;
  g.tube(P, r, seg);
}
/* cloth on a pole: w wide, h high, colours side by side; tri = a pennant */
function flagAt(g, x, y, z, w, h, cols, tri, q) {
  const n = cols.length * (q ? 1 : 2);
  cols.forEach((c, k) => {
    g.mat(K.cotton, c, 0.55);
    const a = k / cols.length,
      b = (k + 1) / cols.length;
    g.sheet(
      q ? 1 : 3,
      q ? 1 : 2,
      (u, v) => {
        const t = lerp(a, b, u);
        return [
          x + t * w,
          y - (tri ? h * (v * (1 - t) + t * 0.5) : v * h) - 0.05 * t * t,
          z + 0.05 * Math.sin(t * 7) * t,
          1 - 0.1 * Math.sin(t * 9),
          0.1 + 0.75 * t,
        ];
      },
      (u, v) => [lerp(a, b, u) * w, -v * h],
      { back: 1 },
    );
  });
  return n;
}
/* steel barrier: painted sheet on a frame with splayed feet, yellow and black at the foot. The words go on it as a board (sg) */
function barrierAt(g, x, z, yaw, w, h, q, lamp = 0) {
  g.push();
  g.sub(x, 0, z, yaw);
  const X = w / 2,
    y0 = 0.16;
  if (lamp && !q) redLamp(g, lamp * (X - 0.05), h + 0.025, 0);
  g.slot(K.paint, 1, 0.55, 0.1);
  g.box(-X, y0 + 0.34, -0.012, X, h, 0.012, q ? 'dt' : 'd');
  const n = q ? 2 : Math.round(w / 0.16);
  for (let i = 0; i < n; i++) {
    g.mat(K.paint, i & 1 ? 0x1a1917 : 0xe2ac18, 0.55, 0.1);
    const a = lerp(-X, X, i / n),
      b = lerp(-X, X, (i + 1) / n),
      s = q ? 0 : 0.09;
    g.quad([a, y0, 0.012], [b, y0, 0.012], [Math.min(b + s, X), y0 + 0.34, 0.012], [Math.min(a + s, X), y0 + 0.34, 0.012]);
    if (!q && i === 0) g.tri(g.v - 4, g.v - 1, g.v - 1);
    g.quad([b, y0, -0.012], [a, y0, -0.012], [Math.min(a + s, X), y0 + 0.34, -0.012], [Math.min(b + s, X), y0 + 0.34, -0.012]);
  }
  if (!q) {
    g.mat(K.paint, 0xe2ac18, 0.55, 0.1);
    g.quad([-X, y0, 0.0125], [-X + 0.001, y0, 0.0125], [-X + 0.09, y0 + 0.34, 0.0125], [-X, y0 + 0.34, 0.0125]);
    g.mat(K.paint, 0x5a5c5a, 0.5, 0.3);
    for (const s of [-1, 1]) {
      g.tube(
        [
          [s * X, 0, 0],
          [s * X, h + 0.03, 0],
        ],
        0.02,
        5,
      );
      g.tube(
        [
          [s * X, 0.3, 0],
          [s * X, 0.02, -0.24],
        ],
        0.014,
        4,
      );
      g.tube(
        [
          [s * X, 0.3, 0],
          [s * X, 0.02, 0.24],
        ],
        0.014,
        4,
      );
      g.tube(
        [
          [s * X, 0.015, -0.26],
          [s * X, 0.015, 0.26],
        ],
        0.016,
        4,
      );
    }
    g.tube(
      [
        [-X, h + 0.01, 0],
        [X, h + 0.01, 0],
      ],
      0.018,
      5,
    );
    g.tube(
      [
        [-X, y0, 0],
        [X, y0, 0],
      ],
      0.014,
      4,
    );
  }
  g.pop();
}
/* a warning lamp that stays on: red glass on a tin box */
function redLamp(g, x, y, z) {
  g.mat(K.paint, 0xd8a01c, 0.5, 0.2);
  g.box(x - 0.05, y, z - 0.035, x + 0.05, y + 0.09, z + 0.035, 'd');
  g.mat(K.ceramic, 0xff2a12, 0.3, 0, 0.55);
  g.lathe(
    x,
    z,
    [
      [0.036, y + 0.09],
      [0.04, y + 0.13],
      [0.024, y + 0.165],
      [0.001, y + 0.172],
    ],
    8,
  );
}
/* loose heap with a broken outline: earth, sand, rubble. Its foot lies flat on the ground */
function heapAt(g, R, x, z, rx, rz, h, lay, tint, q, lumps = 0) {
  const seg = q ? 7 : 15,
    rings = q ? 2 : 5,
    ph = R() * 9,
    P = [],
    b = g.v;
  g.mat(lay, tint, 0.6);
  for (let k = 0; k <= rings; k++)
    for (let j = 0; j <= seg; j++) {
      const t = k / rings,
        a = ((j % seg) / seg) * TAU,
        w = 1 + 0.1 * Math.sin(a * 3 + ph) + 0.07 * Math.sin(a * 5 - ph * 2),
        r = t * w,
        y = h * Math.pow(1 - t, 1.15) * (1 + 0.16 * Math.sin(a * 2 + ph) * t) * (1 + 0.1 * Math.sin(a * 7 + k * 2 + ph)),
        X = Math.sin(a) * r * rx,
        Z = Math.cos(a) * r * rz;
      const n = [(Math.sin(a) * h) / rx, 0.75, (Math.cos(a) * h) / rz],
        L = hyp(n[0], n[1], n[2]) || 1;
      g.vert(x + X, y + 0.004, z + Z, k ? n[0] / L : 0, k ? n[1] / L : 1, k ? n[2] / L : 0, X, Z);
    }
  for (let k = 0; k < rings; k++)
    for (let j = 0; j < seg; j++) {
      const i = b + k * (seg + 1) + j,
        m = i + seg + 1;
      if (k) g.tri(i, m, i + 1);
      g.tri(i + 1, m, m + 1);
    }
  if (!q)
    for (let i = 0; i < lumps; i++) {
      const a = R() * TAU,
        r = R.r(0.35, 1.12);
      rockAt(
        g,
        R,
        x + Math.sin(a) * r * rx,
        Math.max(0, h * Math.pow(Math.max(0, 1 - r), 1.15) - 0.02),
        z + Math.cos(a) * r * rz,
        R.r(0.03, 0.075),
      );
    }
}
/* one broken stone: eight corners pulled about */
function rockAt(g, R, x, y, z, s) {
  const c = [],
    a = R() * TAU,
    n = Math.cos(a) * s,
    m = Math.sin(a) * s,
    d = () => R.r(0.6, 1.05);
  for (const [u, v] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const k = d();
    c.push([x + (u * n + v * m) * k, y, z + (-u * m + v * n) * k * 0.8]);
  }
  const t = c.map(p => [lerp(x, p[0], R.r(0.55, 0.85)), y + s * d() * 0.95, lerp(z, p[2], R.r(0.55, 0.85))]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    g.quad(c[j], c[i], t[i], t[j]);
  }
  g.quad(t[3], t[2], t[1], t[0]);
}
/* tied rubbish bag */
function binbag(g, R, x, y, z, r, c, q) {
  g.mat(K.plastic, c, 0.46);
  const b = g.v;
  g.ball(x, y + r * 0.72, z, r, r * 0.8, q ? 5 : 8, q ? 2 : 4, null, -0.95, R() * 6);
  if (!q) {
    tuft(g, b, x, y + r * 0.7, z, 0.2);
    g.lathe(
      x,
      z,
      [
        [r * 0.16, y + r * 1.42],
        [r * 0.07, y + r * 1.56],
        [r * 0.2, y + r * 1.74],
        [0.001, y + r * 1.62],
      ],
      6,
    );
  }
}
/* round hole lining: a wall going down from the rim, and a floor */
function wellAt(g, x, z, r, y0, y1, lay, tint, q) {
  const seg = q ? 8 : 16,
    b = g.v;
  g.mat(lay, tint, 0.7);
  for (let k = 0; k < 2; k++)
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * TAU,
        s = Math.sin(a),
        c = Math.cos(a);
      g.vert(x + s * r, k ? y1 : y0, z + c * r, -s, 0, -c, a * r, k ? y1 : y0);
    }
  for (let j = 0; j < seg; j++) {
    const i = b + j,
      m = i + seg + 1;
    g.tri(i, i + 1, m);
    g.tri(i + 1, m + 1, m);
  }
  g.mat(K.ceramic, [0.014, 0.013, 0.01], 0.12);
  g.disc(x, y1, z, r, seg);
}

function civics() {
  if (!STOCK) STOCK = stock();
  if (!WASH) WASH = garments();
  const T = {},
    mk = (k, n, f) => {
      T[k] = [];
      for (let i = 0; i < n; i++) {
        const g = new GB(6000),
          sd = k.length * 577 + k.charCodeAt(0) * 91 + k.charCodeAt(k.length - 1) * 17 + i * 7001,
          o = f(g, RNG(sd), i, 0) || {},
          h = g.ix.n;
        g.lite = true;
        f(g, RNG(sd), i, 1);
        T[k].push(Object.assign(g.proto(h), { k, i, sg: [] }, o));
      }
    };
  const WHITE_ = [0.9, 0.89, 0.85],
    tiles = (g, t = [0.92, 0.93, 0.92]) => g.mat(K.wtile, t, 0.5),
    fine = g => {
      g.us *= 2.6;
      return g;
    },
    wash = (g, n, k = 1) => {
      typeof n === 'number' ? g.slot(K.plaster, n, 0.5, 0, k) : g.mat(K.plaster, n, 0.5);
      return fine(g);
    },
    bell = (g, x, y, z, s = 1) => {
      g.mat(K.brass, 0xd8a848, 0.8, 0.85);
      g.lathe(
        x,
        z,
        [
          [0.05 * s, y],
          [0.044 * s, y + 0.012 * s],
          [0.03 * s, y + 0.04 * s],
          [0.026 * s, y + 0.066 * s],
          [0.012 * s, y + 0.078 * s],
          [0.004, y + 0.084 * s],
        ],
        9,
      );
      g.tube(
        [
          [x, y - 0.02 * s, z],
          [x, y + 0.2 * s, z],
        ],
        0.003,
        3,
      );
    };
  const petals = (g, R, x0, z0, x1, z1, y, n) => {
    for (let a = 0; a < n; a++) {
      const x = R.r(x0, x1),
        z = R.r(z0, z1);
      g.mat(K.flower, R.p([0xc21f2a, 0xe07a10, 0xf0c020, 0xc85a7a]), 0.6);
      g.ball(x, y, z, R.r(0.012, 0.022), 0.01, 5, 1, null, 0, a);
    }
  };

  /* ---------- shrines. 0 a small temple with a spire, 1 a tulsi on its pedestal, 2 a saint's tomb under a dome, 3 a wayside cross, 4 a white stupa with the five-coloured flag, 5 a drinking-water stand of a charity ---------- */
  mk('shrine', 6, (g, R, i, q) => {
    if (i === 0) {
      const X = 0.62,
        Z = 0.54,
        y = 0.34,
        H = 1.66;
      tiles(g);
      g.box(-X - 0.14, 0, -Z - 0.1, X + 0.14, y - 0.04, Z + 0.16, 'd');
      g.mat(K.stone, 0xe8e2d6, 0.5);
      g.box(-X - 0.17, y - 0.04, -Z - 0.12, X + 0.17, y, Z + 0.19, 'd');
      if (!q) {
        g.box(-0.42, 0, Z + 0.19, 0.42, 0.19, Z + 0.43, 'd');
        g.box(-0.42, 0, Z + 0.43, 0.42, 0.08, Z + 0.6, 'd');
      }
      wash(g, 1);
      g.push();
      g.sub(0, y, 0);
      const O = roundArch(-0.36, 0.36, 0, 0.7, q ? 4 : 10);
      g.extrude(
        [
          [-X, 0],
          [X, 0],
          [X, H - y],
          [-X, H - y],
        ],
        [O],
        Z - 0.09,
        Z,
      );
      g.pop();
      g.box(-X, y, -Z, X, H, -Z + 0.07);
      for (const s of [-1, 1]) g.box(s * X - (s > 0 ? 0.07 : 0), y, -Z + 0.07, s * X + (s > 0 ? 0 : 0.07), H, Z - 0.09, 'td');
      wash(g, 2);
      g.box(-X - 0.08, H, -Z - 0.08, X + 0.08, H + 0.09, Z + 0.1);
      if (!q) {
        g.box(-X - 0.04, H - 0.07, Z, X + 0.04, H, Z + 0.05);
        for (const s of [-1, 1]) {
          g.lathe(
            s * (X - 0.06),
            Z + 0.045,
            [
              [0.058, y],
              [0.058, y + 0.07],
              [0.04, y + 0.1],
              [0.036, H - 0.2],
              [0.058, H - 0.13],
              [0.058, H - 0.07],
            ],
            10,
          );
        }
      }
      tiles(g, [0.62, 0.78, 0.82]);
      g.box(-X + 0.07, y, -Z + 0.07, X - 0.07, y + 0.012, Z - 0.09, 'd');
      if (!q) {
        g.quad([-X + 0.07, y, -Z + 0.072], [X - 0.07, y, -Z + 0.072], [X - 0.07, H, -Z + 0.072], [-X + 0.07, H, -Z + 0.072]);
        for (const s of [-1, 1]) {
          const x = s * (X - 0.072);
          s > 0
            ? g.quad([x, y, Z - 0.09], [x, y, -Z + 0.07], [x, H, -Z + 0.07], [x, H, Z - 0.09])
            : g.quad([x, y, -Z + 0.07], [x, y, Z - 0.09], [x, H, Z - 0.09], [x, H, -Z + 0.07]);
        }
      }
      /* the spire: storeys drawing in along a curve, ribs on the corners, stone ring and brass pot on top */ const n = q ? 3 : 8,
        h = 1.22;
      for (let k = 0; k < n; k++) {
        const t = k / n,
          t1 = (k + 1) / n,
          r = 0.6 * (1 - Math.pow(t, 1.9) * 0.8),
          r1 = 0.6 * (1 - Math.pow(t1, 1.9) * 0.8),
          a = H + 0.09 + t * h,
          b = H + 0.09 + t1 * h,
          e = q ? 0 : 0.018;
        wash(g, k & 1 ? 1 : 2);
        g.quad([-r, a, r], [r, a, r], [r1, b - e, r1], [-r1, b - e, r1]);
        g.quad([r, a, r], [r, a, -r], [r1, b - e, -r1], [r1, b - e, r1]);
        g.quad([r, a, -r], [-r, a, -r], [-r1, b - e, -r1], [r1, b - e, -r1]);
        g.quad([-r, a, -r], [-r, a, r], [-r1, b - e, r1], [-r1, b - e, -r1]);
        if (!q) {
          g.box(-r1 - 0.012, b - e, -r1 - 0.012, r1 + 0.012, b, r1 + 0.012, 'd');
          for (const [u, v] of [
            [1, 1],
            [-1, 1],
            [1, -1],
            [-1, -1],
          ])
            g.box(u * r1 - 0.045, a, v * r1 - 0.045, u * r1 + 0.045, b, v * r1 + 0.045, 'td');
          g.box(-0.1, a, r1 - 0.01, 0.1, b, r1 + 0.035, 'bd');
        }
      }
      const yt = H + 0.09 + h;
      wash(g, 2);
      g.lathe(
        0,
        0,
        [
          [0.1, yt - 0.02],
          [0.17, yt + 0.03],
          [0.17, yt + 0.08],
          [0.08, yt + 0.12],
        ],
        q ? 6 : 14,
      );
      g.mat(K.brass, 0xd8a848, 0.8, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.03, yt + 0.11],
          [0.075, yt + 0.17],
          [0.075, yt + 0.21],
          [0.03, yt + 0.26],
          [0.045, yt + 0.29],
          [0.012, yt + 0.33],
          [0.001, yt + 0.4],
        ],
        q ? 5 : 11,
      );
      g.mat(K.bamboo, 0xffffff, 0.5);
      g.tube(
        [
          [X - 0.1, H + 0.09, -Z + 0.12],
          [X - 0.08, H + 2.1, -Z + 0.12],
        ],
        0.013,
        q ? 3 : 5,
      );
      flagAt(g, X - 0.08, H + 2.06, -Z + 0.12, 0.62, 0.44, [srgb('#e0641a')], 1, q);
      if (!q) {
        /* inside: a stone under many coats of vermilion, garlands, a brass plate, two lamps */ g.mat(K.stone, 0xf0ece2, 0.4);
        g.box(-0.3, y + 0.012, -0.4, 0.3, y + 0.16, 0.02, 'd');
        g.mat(K.plaster, [0.8, 0.15, 0.018], 0.5);
        {
          const b = g.v;
          g.ball(0, y + 0.36, -0.2, 0.165, 0.27, 13, 7, null, -0.8, 0.3);
          tuft(g, b, 0, y + 0.36, -0.2, 0.05);
        }
        const ring = (r, h0, h1, c, t) => {
          const P = [];
          for (let a = 0; a <= 14; a++) {
            const b = PI * 0.15 + (a / 14) * PI * 1.7 + PI;
            P.push([Math.sin(b) * r, lerp(h0, h1, 0.5 - 0.5 * Math.cos(b)), -0.2 - Math.cos(b + PI) * r * -0.72]);
          }
          garland(g, P, t, c, 5);
        };
        ring(0.17, y + 0.56, y + 0.24, 0xe07a10, 0.024);
        ring(0.18, y + 0.6, y + 0.32, 0xf0ead8, 0.015);
        g.mat(K.brass, 0xd8a848, 0.8, 0.85);
        g.lathe(
          0.16,
          0.1,
          [
            [0.07, y + 0.014],
            [0.095, y + 0.022],
            [0.1, y + 0.034],
            [0.09, y + 0.03],
            [0.01, y + 0.022],
          ],
          11,
        );
        petals(g, R, 0.1, 0.05, 0.22, 0.15, y + 0.034, 7);
        diyaAt(g, -0.17, y + 0.012, 0.1, 1.3);
        diyaAt(g, -0.06, y + 0.012, 0.16, 1.1);
        petals(g, R, -0.28, -0.02, 0.28, 0.26, y + 0.014, 9);
        g.mat(K.food, [1, 0.3, 0.06], 0.9, 0, 0.2);
        g.box(0.255, y + 0.2, 0.02, 0.259, y + 0.28, 0.024);
        bell(g, 0, 1.17, Z - 0.02, 1.3);
        g.stamp(STOCK.toran[0], 0, y + 1.09, Z + 0.02, 0, 0.8, [], { sy: 0.6 });
        garland(
          g,
          [
            [-X - 0.02, H + 0.02, Z + 0.11],
            [-X * 0.5, H - 0.07, Z + 0.12],
            [0, H - 0.02, Z + 0.12],
            [X * 0.5, H - 0.07, Z + 0.12],
            [X + 0.02, H + 0.02, Z + 0.11],
          ],
          0.024,
          0xf0a818,
        );
        /* folding gate, pushed open */ g.mat(K.paint, 0x8a8f90, 0.5, 0.5);
        for (const s of [-1, 1]) {
          for (let a = 0; a < 4; a++)
            g.tube(
              [
                [s * (0.385 + a * 0.035), y, Z + 0.012],
                [s * (0.385 + a * 0.035), y + 1.02, Z + 0.012],
              ],
              0.005,
              3,
            );
          for (const Y of [0.1, 0.55, 1.0]) g.box(s * 0.44 - 0.06, y + Y, Z + 0.006, s * 0.44 + 0.06, y + Y + 0.018, Z + 0.018);
        }
        bulb(g, 0.2, 1.3, -0.05, 0.1, 0xffd8a0, 1, 9);
      }
      return { hw: X + 0.16, hd: Z + 0.22, hh: 2.6, lamp: 1, holy: 1 };
    }
    if (i === 1) {
      tiles(g, [0.86, 0.55, 0.42]);
      g.box(-0.72, 0, -0.62, 0.72, 0.16, 0.62, 'd');
      g.mat(K.stone, 0xe4ddd0, 0.5);
      g.box(-0.75, 0.16, -0.65, 0.75, 0.2, 0.65, 'd');
      const P = [
        [0.4, 0.2],
        [0.4, 0.27],
        [0.33, 0.31],
        [0.27, 0.4],
        [0.27, 0.8],
        [0.32, 0.88],
        [0.38, 0.92],
        [0.38, 1.0],
      ];
      wash(g, 1);
      for (let k = 0; k < P.length - 1; k++) {
        const [r, a] = P[k],
          [s, b] = P[k + 1];
        if (q && k % 2) continue;
        const [s2, b2] = q ? P[Math.min(k + 2, P.length - 1)] : [s, b];
        wash(g, k === 0 || k > 4 ? 2 : 1);
        for (let e = 0; e < 4; e++) {
          const c = Math.round(Math.cos((e * PI) / 2)),
            n = Math.round(Math.sin((e * PI) / 2)),
            W = (u, y, d) => [u * c + d * n, y, -u * n + d * c];
          g.quad(W(-r, a, r), W(r, a, r), W(s2, b2, s2), W(-s2, b2, s2));
        }
      }
      g.mat(K.bark, [0.35, 0.24, 0.16], 0.7);
      g.box(-0.36, 0.985, -0.36, 0.36, 0.99, 0.36, 'd');
      wash(g, 2);
      if (!q)
        for (const [a, b, c, d] of [
          [-0.38, 0.32, 0.38, 0.38],
          [-0.38, -0.38, 0.38, -0.32],
          [-0.38, -0.32, -0.32, 0.32],
          [0.32, -0.32, 0.38, 0.32],
        ])
          g.box(a, 0.99, b, c, 1.03, d, 'd');
      /* the plant */ if (q) mound(g, K.veg, [0.42, 0.55, 0.3], 0, 1.18, 0, 0.26, 0.36, VEG.greens, 0.15, 6, 2);
      else
        for (let a = 0; a < 11; a++) {
          const b = a * 2.4,
            r = 0.03 + 0.21 * Math.sqrt(a / 11),
            h = 0.55 - r * 0.9 + R.r(-0.05, 0.06),
            X = Math.cos(b) * r,
            Y = 0.99,
            Zz = Math.sin(b) * r;
          g.mat(K.bark, [0.55, 0.42, 0.26], 0.6);
          g.tube(
            [
              [X * 0.3, Y, Zz * 0.3],
              [X * 0.8, Y + h * 0.5, Zz * 0.8],
              [X, Y + h, Zz],
            ],
            0.008,
            4,
            0.004,
          );
          for (let c = 0; c < 3; c++) {
            const t = 0.55 + c * 0.24,
              k = R.r(0.75, 1.1),
              B = g.v;
            g.mat(K.veg, [0.5 * k, 0.66 * k, 0.36 * k], 0.6);
            g.ball(X * t, Y + h * t, Zz * t, 0.075 - c * 0.012, 0.085, 7, 3, VEG.greens, -0.7, a + c);
            tuft(g, B, X * t, Y + h * t, Zz * t, 0.28);
          }
        }
      if (!q) {
        /* niche with a lamp, a lotus of dots, garland, rangoli in front */ g.mat(K.plaster, [0.1, 0.06, 0.045], 0.8);
        g.extrude(roundArch(-0.085, 0.085, 0.46, 0.62, 7), [], 0.262, 0.2715);
        diyaAt(g, 0, 0.462, 0.285, 1.2);
        g.mat(K.stone, 0xf0ece2, 0.4);
        g.box(-0.1, 0.445, 0.265, 0.1, 0.462, 0.32);
        g.mat(K.ceramic, [0.95, 0.93, 0.86], 0.5);
        for (const s of [-1, 1])
          for (let a = 0; a < 8; a++) {
            const b = (a / 8) * TAU;
            g.ball(s * 0.175 + Math.sin(b) * 0.04, 0.58 + Math.cos(b) * 0.04, 0.268, 0.009, 0.009, 4, 2, null, -1);
          }
        garland(
          g,
          [
            [-0.38, 0.97, 0.385],
            [-0.2, 0.86, 0.4],
            [0, 0.82, 0.4],
            [0.2, 0.86, 0.4],
            [0.38, 0.97, 0.385],
          ],
          0.022,
          0xf0a818,
        );
        const col = [
          [0.9, 0.28, 0.42],
          [0.95, 0.72, 0.1],
          [0.92, 0.9, 0.84],
          [0.12, 0.52, 0.34],
          [0.2, 0.36, 0.75],
        ];
        for (let r = 0; r < 3; r++)
          for (let a = 0; a < 8; a++) {
            const b = ((a + r * 0.5) / 8) * TAU,
              c = Math.cos(b),
              s = Math.sin(b),
              d0 = 0.05 + r * 0.085,
              d1 = d0 + 0.1,
              w = 0.03 + r * 0.012,
              cx = 0,
              cz = 0.92;
            g.mat(K.ceramic, col[(r + (a & 1) * (r === 1 ? 2 : 0)) % 5], 0.9);
            g.quad(
              [cx + s * d0, 0.004, cz + c * d0],
              [cx + (s * (d0 + d1)) / 2 + c * w, 0.004, cz + (c * (d0 + d1)) / 2 - s * w],
              [cx + s * d1, 0.004, cz + c * d1],
              [cx + (s * (d0 + d1)) / 2 - c * w, 0.004, cz + (c * (d0 + d1)) / 2 + s * w],
            );
          }
        diyaAt(g, 0.52, 0.2, 0.5, 1.2);
        diyaAt(g, -0.52, 0.2, 0.5, 1.2);
        petals(g, R, -0.6, 0.4, 0.6, 0.6, 0.205, 8);
      }
      return { hw: 0.76, hd: 0.66, hh: 1.5, holy: 1, spot: 1 };
    }
    if (i === 2) {
      const X = 1.12,
        Z = 0.76,
        y = 0.32,
        H = 2.12;
      tiles(g, [0.9, 0.92, 0.9]);
      g.box(-X, 0, -Z, X, y - 0.05, Z, 'd');
      g.mat(K.stone, 0xf0ede4, 0.35);
      g.box(-X - 0.04, y - 0.05, -Z - 0.04, X + 0.04, y, Z + 0.04, 'd');
      if (!q) g.box(-0.4, 0, Z + 0.04, 0.4, 0.15, Z + 0.32, 'd');
      /* the tomb under its cloths: green, and a red one laid across */ const cover = (hw, hl, h, lay, sl, k0, e) => {
        g.slot(lay, sl, 0.5);
        if (sl === 0) g.mat(lay, k0, 0.5);
        g.sheet(
          q ? 4 : 12,
          q ? 1 : 4,
          (u, v) => {
            const t = u * 2 - 1,
              a = Math.abs(t),
              yy = a < 0.5 ? 1 - 0.1 * (a / 0.5) ** 2 : lerp(0.9, 0, (a - 0.5) / 0.5),
              z = a < 0.5 ? (t / 0.5) * hw : Math.sign(t) * (hw + e + (q ? 0 : 0.012 * Math.sin(v * 23 + t * 3) * (a - 0.5) * 2));
            return [lerp(-hl, hl, v), y + h * yy + e, -z, 1 - 0.15 * Math.max(0, a - 0.5)];
          },
          (u, v) => [u * (hw * 2 + h * 2), v * hl * 2],
          { back: 1 },
        );
      };
      cover(0.25, 0.78, 0.4, K.saree, 3, 0, 0.014);
      for (const s of [-1, 1]) {
        g.slot(K.saree, 3, 0.5);
        g.box(s * 0.79 - 0.006, y, -0.25, s * 0.79 + 0.006, y + 0.39, 0.25, 'dt');
      }
      cover(0.255, 0.2, 0.405, K.saree, 0, srgb('#a8203a'), 0.026);
      const post = (x, z) => {
        wash(g, 1);
        if (q) {
          g.bx(x, y, z, 0.1, H - y, 0.1, 'td');
          return;
        }
        g.lathe(
          x,
          z,
          [
            [0.07, y],
            [0.07, y + 0.08],
            [0.042, y + 0.13],
            [0.042, H - 0.3],
            [0.072, H - 0.22],
            [0.072, H - 0.16],
          ],
          9,
        );
      };
      for (const a of [-1, 1]) for (const b of [-1, 1]) post(a * (X - 0.12), b * (Z - 0.11));
      wash(g, WHITE_);
      g.box(-X - 0.02, H - 0.16, -Z - 0.01, X + 0.02, H, Z + 0.01);
      wash(g, 1);
      g.box(-X - 0.1, H, -Z - 0.09, X + 0.1, H + 0.07, Z + 0.09);
      if (!q) {
        g.push();
        for (const s of [-1, 1]) {
          const O = [];
          for (let a = 0; a < 3; a++) O.push(pointedArch(-0.92 + a * 0.63, -0.92 + a * 0.63 + 0.5, H - 0.4, H - 0.36, H - 0.19, 4));
          wash(g, WHITE_);
          g.push();
          g.sub(0, 0, s * (Z - 0.11), s > 0 ? 0 : PI);
          g.extrude(
            [
              [-X + 0.12, H - 0.4],
              [X - 0.12, H - 0.4],
              [X - 0.12, H - 0.16],
              [-X + 0.12, H - 0.16],
            ],
            O,
            -0.03,
            0.03,
            true,
          );
          g.pop();
        }
        g.pop();
      }
      wash(g, 1);
      g.lathe(
        0,
        0,
        [
          [0.52, H + 0.07],
          [0.52, H + 0.16],
        ],
        q ? 7 : 18,
      );
      g.lathe(
        0,
        0,
        [
          [0.46, H + 0.16],
          [0.52, H + 0.28],
          [0.5, H + 0.46],
          [0.38, H + 0.64],
          [0.2, H + 0.77],
          [0.05, H + 0.84],
          [0.03, H + 0.88],
        ],
        q ? 7 : 18,
      );
      g.mat(K.brass, 0xd8a848, 0.8, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.03, H + 0.86],
          [0.05, H + 0.92],
          [0.02, H + 0.97],
          [0.012, H + 1.05],
        ],
        7,
      );
      if (!q) {
        const P = [];
        for (let a = 0; a <= 12; a++) {
          const b = -PI * 0.5 + (a / 12 - 0.5) * PI * 1.45;
          P.push([Math.cos(b) * 0.075, H + 1.13 + Math.sin(b) * 0.075, 0]);
        }
        g.tube(P.slice(0, 7), 0.003, 4, 0.011);
        g.tube(P.slice(6), 0.011, 4, 0.003);
        for (const [a, b] of [
          [-1, 1],
          [1, 1],
          [-1, -1],
          [1, -1],
        ]) {
          wash(g, 1);
          g.lathe(
            a * (X - 0.06),
            b * (Z - 0.05),
            [
              [0.05, H + 0.07],
              [0.05, H + 0.22],
              [0.075, H + 0.25],
              [0.06, H + 0.34],
              [0.01, H + 0.44],
            ],
            8,
          );
        }
      }
      /* low rail on three sides, little flags along the front, rose petals, incense, a lamp */ if (!q) {
        g.mat(K.paint, 0xe8e6dc, 0.5, 0.2);
        const rail = (a, b) => {
            const n = Math.round(hyp(b[0] - a[0], b[1] - a[1]) / 0.16);
            for (const Y of [0.1, 0.48])
              g.tube(
                [
                  [a[0], y + Y, a[1]],
                  [b[0], y + Y, b[1]],
                ],
                0.01,
                4,
              );
            for (let k = 1; k < n; k++) {
              const t = k / n;
              g.box(
                lerp(a[0], b[0], t) - 0.005,
                y + 0.1,
                lerp(a[1], b[1], t) - 0.005,
                lerp(a[0], b[0], t) + 0.005,
                y + 0.48,
                lerp(a[1], b[1], t) + 0.005,
                'td',
              );
            }
          },
          x = X - 0.12,
          z = Z - 0.11;
        rail([-x, -z], [x, -z]);
        rail([-x, z], [-x, -z]);
        rail([x, -z], [x, z]);
        rail([-x, z], [-0.42, z]);
        rail([0.42, z], [x, z]);
        for (let a = 0; a < 15; a++) {
          const t = a / 14,
            X0 = lerp(-x, x, t),
            Y = H - 0.24 - 0.1 * Math.sin(t * PI) + 0.03;
          g.mat(K.cotton, a % 3 === 1 ? [0.92, 0.9, 0.84] : a % 3 ? [0.78, 0.6, 0.12] : [0.03, 0.32, 0.12], 0.5);
          const b = g.v;
          g.vert(X0 - 0.05, Y, Z + 0.02, 0, 0, 1, 0, 0);
          g.vert(X0 + 0.05, Y, Z + 0.02, 0, 0, 1, 0.1, 0);
          g.sway(0.5);
          g.vert(X0, Y - 0.13, Z + 0.025, 0, 0, 1, 0.05, -0.13);
          g.sway(0);
          g.tri(b, b + 2, b + 1);
          g.tri(b, b + 1, b + 2);
        }
        petals(g, R, -0.7, -0.2, 0.7, 0.2, y + 0.425, 26);
        petals(g, R, -0.75, 0.26, 0.75, 0.55, y + 0.008, 9);
        g.mat(K.brass, 0xd8a848, 0.8, 0.85);
        g.lathe(
          -0.62,
          0.42,
          [
            [0.05, y],
            [0.03, y + 0.03],
            [0.045, y + 0.1],
            [0.04, y + 0.1],
          ],
          8,
        );
        for (let a = 0; a < 5; a++) {
          g.mat(K.timber, 0x5a4030, 0.5);
          g.tube(
            [
              [-0.62, y + 0.08, 0.42],
              [-0.62 + (a - 2) * 0.025, y + 0.34, 0.42 + (a % 2) * 0.02],
            ],
            0.0025,
            3,
          );
        }
        bulb(g, 0, H - 0.34, 0, 0.16, 0xe8ffe0, 1, 9);
        g.mat(K.bamboo, 0xffffff, 0.5);
        g.tube(
          [
            [X - 0.02, 0, -Z - 0.02],
            [X, H + 1.5, -Z - 0.02],
          ],
          0.014,
          5,
        );
      }
      flagAt(g, X, H + 1.46, -Z - 0.02, 0.6, 0.4, [srgb('#0f6a34')], 1, q);
      return { hw: X + 0.05, hd: Z + 0.08, hh: 2.9, lamp: 1, holy: 1 };
    }
    if (i === 3) {
      wash(g, WHITE_);
      [
        [0.78, 0, 0.17],
        [0.6, 0.17, 0.34],
        [0.43, 0.34, 0.5],
      ].forEach(([r, a, b]) => g.box(-r, a, -r, r, b, r, 'd'));
      if (!q) {
        g.mat(K.paint, 0x3a7ab8, 0.5);
        for (const [r, b] of [
          [0.78, 0.17],
          [0.6, 0.34],
          [0.43, 0.5],
        ])
          for (const s of [-1, 1]) {
            g.box(-r - 0.004, b - 0.03, s * r - 0.004, r + 0.004, b + 0.002, s * r + 0.004, 'd');
            g.box(s * r - 0.004, b - 0.03, -r, s * r + 0.004, b + 0.002, r, 'd');
          }
      }
      wash(g, WHITE_);
      g.box(-0.27, 0.5, -0.27, 0.27, 1.02, 0.27, 'd');
      g.box(-0.32, 1.02, -0.32, 0.32, 1.1, 0.32);
      g.box(-0.2, 1.1, -0.18, 0.2, 1.17, 0.18, 'd');
      const w = 0.085,
        d = 0.065,
        Y = 2.72,
        A = 2.16;
      g.box(-w, 1.17, -d, w, Y, d, 'd');
      for (const s of [-1, 1]) g.box(s > 0 ? w : -0.5, A - w, -d, s > 0 ? 0.5 : -w, A + w, d, s > 0 ? 'l' : 'r');
      if (!q) {
        for (const [x, y] of [
          [0, Y],
          [-0.5, A],
          [0.5, A],
        ])
          g.bx(x, y - (x ? 0.115 : 0.03), 0, x ? 0.06 : 0.23, x ? 0.23 : 0.06, 0.17);
        g.mat(K.paint, 0x3a7ab8, 0.5);
        g.box(-0.012, 1.24, d, 0.012, Y - 0.06, d + 0.004, 'b');
        g.box(-0.44, A - 0.012, d, 0.44, A + 0.012, d + 0.004, 'b');
        /* a glass-fronted niche with candles, garlands, more candles on the step */ g.mat(K.plaster, [0.16, 0.14, 0.12], 0.8);
        g.extrude(pointedArch(-0.15, 0.15, 0.6, 0.78, 0.94, 5), [], 0.268, 0.274);
        wash(g, WHITE_);
        g.box(-0.19, 0.56, 0.27, 0.19, 0.6, 0.36);
        for (let a = 0; a < 3; a++) {
          g.mat(K.ceramic, [0.94, 0.9, 0.78], 0.5);
          g.lathe(
            -0.08 + a * 0.08,
            0.32,
            [
              [0.014, 0.6],
              [0.014, 0.66 + (a % 2) * 0.03],
              [0.001, 0.665 + (a % 2) * 0.03],
            ],
            7,
          );
          flameAt(g, -0.08 + a * 0.08, 0.668 + (a % 2) * 0.03, 0.32, 1);
        }
        for (let a = 0; a < 7; a++) {
          const h = R.r(0.04, 0.1),
            x = -0.33 + a * 0.11;
          g.mat(K.ceramic, [0.94, 0.9, 0.78], 0.5);
          g.lathe(
            x,
            0.52,
            [
              [0.013, 0.34],
              [0.013, 0.34 + h],
              [0.001, 0.345 + h],
            ],
            6,
          );
          if (a % 3) flameAt(g, x, 0.348 + h, 0.52, 0.9);
        }
        garland(
          g,
          [
            [-0.42, A + 0.11, 0.02],
            [-0.3, A - 0.1, 0.1],
            [-0.12, A - 0.3, 0.115],
            [0, A - 0.36, 0.12],
            [0.12, A - 0.3, 0.115],
            [0.3, A - 0.1, 0.1],
            [0.42, A + 0.11, 0.02],
          ],
          0.03,
          0xf0b020,
          6,
        );
        garland(
          g,
          [
            [-0.3, A + 0.1, 0.03],
            [-0.16, A - 0.06, 0.1],
            [0, A - 0.14, 0.11],
            [0.16, A - 0.06, 0.1],
            [0.3, A + 0.1, 0.03],
          ],
          0.022,
          0xf4f0e4,
          5,
        );
        petals(g, R, -0.4, 0.36, 0.4, 0.58, 0.345, 9);
        g.stamp(STOCK.pot[0], -0.62, 0.17, 0.52, 0, 0.9, [[0.42, 0.62, 0.3]]);
        g.stamp(STOCK.pot[2], 0.62, 0.17, 0.52, 1, 0.9, [[0.36, 0.55, 0.28]]);
      } else garlandFar(g);
      return { hw: 0.8, hd: 0.8, hh: 2.5, holy: 1, spot: 1 };
    }
    if (i === 4) {
      const n = q ? 8 : 22,
        W = () => wash(g, [0.93, 0.92, 0.89]);
      W();
      g.lathe(
        0,
        0,
        [
          [0.98, 0],
          [0.98, 0.26],
          [0.9, 0.27],
          [0.86, 0.3],
        ],
        8,
        PI / 8,
        TAU + PI / 8,
      );
      g.disc(0, 0.3, 0, 0.9, 8);
      g.mat(K.paint, 0x2a5aa8, 0.5);
      if (!q)
        g.lathe(
          0,
          0,
          [
            [0.984, 0.16],
            [0.984, 0.22],
          ],
          8,
          PI / 8,
          TAU + PI / 8,
        );
      W();
      g.lathe(
        0,
        0,
        [
          [0.68, 0.3],
          [0.68, 0.5],
          [0.72, 0.51],
          [0.72, 0.56],
          [0.64, 0.57],
          [0.66, 0.7],
          [0.63, 0.88],
          [0.52, 1.06],
          [0.34, 1.19],
          [0.14, 1.25],
        ],
        n,
      );
      g.bx(0, 1.23, 0, 0.26, 0.17, 0.26, 'd');
      g.bx(0, 1.4, 0, 0.32, 0.035, 0.32);
      g.mat(K.brass, 0xd8a848, 0.8, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.02, 1.43],
          [0.02, 1.5],
          [0.12, 1.51],
          [0.115, 1.53],
          [0.02, 1.56],
          [0.085, 1.6],
          [0.08, 1.62],
          [0.02, 1.65],
          [0.05, 1.69],
          [0.045, 1.71],
          [0.001, 1.8],
        ],
        q ? 5 : 11,
      );
      if (!q) {
        W();
        for (let a = 0; a < 16; a++) {
          const b = (a / 16) * TAU;
          g.bx(Math.sin(b) * 0.84, 0.3, Math.cos(b) * 0.84, 0.035, 0.17, 0.035, 'd');
        }
        const P = [];
        for (let a = 0; a <= 16; a++) P.push([Math.sin((a / 16) * TAU) * 0.84, 0.48, Math.cos((a / 16) * TAU) * 0.84]);
        g.tube(P, 0.018, 4);
        g.box(-0.24, 0, 0.94, 0.24, 0.14, 1.16, 'd');
        garland(
          g,
          Array.from({ length: 13 }, (_, a) => {
            const b = (a / 12 - 0.5) * PI;
            return [Math.sin(b) * 0.7, 0.6 - 0.08 * Math.abs(Math.sin((a * PI) / 3)), Math.cos(b) * 0.7];
          }),
          0.02,
          0xf0b020,
        );
        g.mat(K.brass, 0xd8a848, 0.8, 0.85);
        g.lathe(
          0,
          0.86,
          [
            [0.06, 0.3],
            [0.1, 0.35],
            [0.095, 0.35],
            [0.02, 0.32],
          ],
          10,
        );
        for (let a = 0; a < 7; a++) {
          const b = a * 2.4,
            r = a ? 0.045 : 0;
          g.mat(K.flower, a % 2 ? 0xd06a90 : 0xf0c8d4, 0.6);
          g.ball(Math.sin(b) * r, 0.355 + (a ? 0 : 0.02), 0.86 + Math.cos(b) * r, 0.026, 0.03, 6, 2, null, -0.4, a);
        }
        for (const s of [-0.34, 0.34]) diyaAt(g, s, 0.3, 0.78, 1.2);
      }
      g.mat(K.galv, 0xffffff, 0.5, 0.5);
      g.tube(
        [
          [0.8, 0, -0.62],
          [0.8, 3.1, -0.62],
        ],
        0.018,
        q ? 3 : 6,
      );
      flagAt(g, 0.82, 3.04, -0.62, 0.88, 0.56, FLAGS5, 0, q);
      return { hw: 0.92, hd: 0.92, hh: 1.8, holy: 1, spot: 1 };
    }
    /* drinking water for whoever is thirsty: stone front, brass taps over a trough, steel tank, cups on chains */
    const X = 0.86,
      Z = 0.36,
      H = 1.42;
    g.mat(K.stone, 0xd8d0c0, 0.5);
    g.box(-X, 0, -Z, X, 0.62, Z - 0.1, 'd');
    g.box(-X, 0.62, -Z, X, H, -Z + 0.2, 'd');
    for (const s of [-1, 1]) g.box(s * X - (s > 0 ? 0.12 : 0), 0.62, -Z + 0.2, s * X + (s > 0 ? 0 : 0.12), H, Z - 0.04, 'd');
    g.box(-X - 0.05, H, -Z - 0.04, X + 0.05, H + 0.09, Z + 0.04);
    tiles(g, [0.35, 0.6, 0.8]);
    g.box(-X + 0.12, 0.62, -Z + 0.2, X - 0.12, H, -Z + 0.206, 'btdlr');
    g.mat(K.stone, 0xb8b0a2, 0.4);
    g.box(-X, 0.52, Z - 0.1, X, 0.7, Z + 0.06, 'b');
    if (!q) {
      g.mat(K.ceramic, [0.05, 0.07, 0.08], 0.08);
      g.box(-X + 0.16, 0.7, -Z + 0.23, X - 0.16, 0.703, Z - 0.02, 'dlrfb');
      g.mat(K.brass, 0xd0a048, 0.8, 0.85);
      for (let a = 0; a < 3; a++) {
        const x = -0.48 + a * 0.48;
        g.tube(
          [
            [x, 1.06, -Z + 0.2],
            [x, 1.06, -Z + 0.3],
            [x, 1.02, -Z + 0.335],
            [x, 0.98, -Z + 0.335],
          ],
          0.013,
          6,
        );
        g.lathe(
          x,
          -Z + 0.275,
          [
            [0.018, 1.07],
            [0.018, 1.1],
            [0.03, 1.105],
            [0.03, 1.115],
            [0.002, 1.12],
          ],
          8,
        );
        g.mat(K.galv, 0xffffff, 0.6, 0.7);
        g.tube(
          [
            [x + 0.11, 1.18, -Z + 0.215],
            [x + 0.13, 0.96, -Z + 0.25],
            [x + 0.12, 0.8, -Z + 0.32],
          ],
          0.003,
          3,
        );
        g.lathe(
          x + 0.12,
          -Z + 0.33,
          [
            [0.026, 0.72],
            [0.034, 0.8],
            [0.03, 0.795],
            [0.022, 0.725],
          ],
          9,
        );
        g.mat(K.brass, 0xd0a048, 0.8, 0.85);
      }
    }
    g.mat(K.brass, STEEL_, 0.7, 0.85);
    g.lathe(
      0,
      -0.04,
      [
        [0.01, H + 0.09],
        [0.33, H + 0.09],
        [0.33, H + 0.62],
        [0.3, H + 0.66],
        [0.1, H + 0.7],
        [0.09, H + 0.74],
        [0.001, H + 0.74],
      ],
      q ? 8 : 18,
    );
    if (!q) {
      g.lathe(
        0,
        -0.04,
        [
          [0.334, H + 0.24],
          [0.34, H + 0.255],
          [0.334, H + 0.27],
        ],
        18,
      );
      g.mat(K.galv, 0xffffff, 0.5, 0.5);
      g.tube(
        [
          [0.33, H + 0.16, -0.04],
          [0.52, H + 0.16, -0.04],
          [0.6, H + 0.1, -0.1],
        ],
        0.014,
        5,
      );
      g.stamp(STOCK.toran[1], 0, H + 0.02, Z + 0.05, 0, 1.6, [], { sy: 0.35 });
    }
    return { hw: X + 0.04, hd: Z + 0.06, hh: 2.0, holy: 1 };
  });

  /* ---------- public toilets. 0 the brick block with two doors, a pay window and tanks on the roof, 1 the small sheet-metal pair ---------- */
  const tank = (g, x, y, z, r, h, c, q) => {
    g.mat(K.plastic, c, 0.5);
    g.lathe(
      x,
      z,
      q
        ? [
            [r, y],
            [r, y + h * 0.8],
            [r * 0.3, y + h],
          ]
        : [
            [r * 0.98, y],
            [r, y + 0.04],
            [r, y + h * 0.24],
            [r * 0.965, y + h * 0.27],
            [r, y + h * 0.3],
            [r, y + h * 0.5],
            [r * 0.965, y + h * 0.53],
            [r, y + h * 0.56],
            [r, y + h * 0.78],
            [r * 0.82, y + h * 0.9],
            [r * 0.34, y + h * 0.95],
            [r * 0.34, y + h * 1.0],
            [0.01, y + h * 1.01],
          ],
      q ? 7 : 16,
    );
  };
  mk('toilet', 2, (g, R, i, q) => {
    if (i) {
      const X = 1.45,
        Z = 0.74,
        H = 2.42,
        y = 0.14;
      g.mat(K.concrete, 0xb4aea2, 0.6);
      g.box(-X - 0.1, 0, -Z - 0.06, X + 0.1, y, Z + 0.26, 'd');
      g.slot(K.paint, 1, 0.5, 0.1);
      g.box(-X, y, -Z, X, H, -Z + 0.04);
      for (const s of [-1, 1]) g.box(s * X - (s > 0 ? 0.04 : 0), y, -Z + 0.04, s * X + (s > 0 ? 0 : 0.04), H, Z);
      for (const [a, b] of [
        [-X + 0.04, -1.17],
        [-0.28, 0.28],
        [1.17, X - 0.04],
      ])
        g.box(a, y, Z - 0.04, b, H, Z);
      g.box(-1.17, 2.08, Z - 0.04, -0.28, H, Z);
      g.box(0.28, 2.08, Z - 0.04, 1.17, H, Z);
      g.slot(K.paint, 2, 0.5, 0.1);
      g.box(-X - 0.08, H, -Z - 0.08, X + 0.08, H + 0.08, Z + 0.16);
      if (!q) for (let a = -4; a <= 4; a++) g.box((a * X) / 4.5 - 0.012, y + 0.05, -Z - 0.02, (a * X) / 4.5 + 0.012, H - 0.05, -Z);
      tiles(g, [0.86, 0.9, 0.92]);
      g.box(-X + 0.04, y, -Z + 0.04, X - 0.04, y + 0.01, Z - 0.04, 'd');
      g.quad([-X + 0.04, y, -Z + 0.045], [X - 0.04, y, -Z + 0.045], [X - 0.04, H, -Z + 0.045], [-X + 0.04, H, -Z + 0.045]);
      for (const s of [-1, 1]) {
        /* a door ajar, slats at the top, a bolt */ g.push();
        g.sub(s * 1.17, y + 0.04, Z - 0.02, s * (s > 0 ? 0.95 : 0.35));
        const a = s > 0 ? -0.88 : 0;
        g.slot(K.paint, 2, 0.5, 0.1);
        g.box(a, 0.02, -0.018, a + 0.88, 1.88, 0.018, q ? 'd' : 'd');
        if (!q) {
          g.mat(K.rubber, 0x1c1e20, 0.6);
          for (let k = 0; k < 5; k++)
            for (const e of [-1, 1])
              g.box(a + 0.22, 1.55 + k * 0.05, e * 0.019 - 0.002, a + 0.66, 1.572 + k * 0.05, e * 0.019 + 0.002, 'td');
          g.mat(K.galv, 0xffffff, 0.5, 0.6);
          g.box(a + (s > 0 ? 0.06 : 0.72), 0.92, 0.018, a + (s > 0 ? 0.18 : 0.82), 0.95, 0.034);
        }
        g.pop();
      }
      if (!q) {
        tank(g, 0.45, H + 0.08, -0.1, 0.42, 0.86, [0.045, 0.048, 0.052], q);
        g.mat(K.plastic, 0xd8d8d0, 0.4);
        g.tube(
          [
            [0.8, H + 0.2, -0.2],
            [1.36, H + 0.18, -0.3],
            [1.52, H - 0.1, -0.4],
            [1.52, 0.4, -0.4],
          ],
          0.022,
          5,
        );
        g.lathe(
          -1.02,
          0.52,
          [
            [0.1, y],
            [0.13, y + 0.02],
            [0.15, y + 0.26],
            [0.16, y + 0.27],
            [0.14, y + 0.26],
            [0.12, y + 0.04],
          ],
          10,
        );
        bulb(g, 0, 2.1, Z + 0.1, 0.1, 0xf0f8ff, 1, 9);
      } else tank(g, 0.45, H + 0.08, -0.1, 0.42, 0.86, [0.045, 0.048, 0.052], 1);
      return {
        hw: X + 0.1,
        hd: Z + 0.05,
        hh: 2.6,
        bulbs: 1,
        sg: [
          [0, 2.24, Z + 0.012, 0.27, 0, 0.3, 0.135, 0],
          [-0.725, 2.22, Z + 0.012, 0.21, 0, 0.2, 0.105, 2],
          [0.725, 2.22, Z + 0.012, 0.21, 0, 0.2, 0.105, 1],
        ],
      };
    }
    const X = 2.6,
      Z = 1.15,
      H = 2.72,
      y = 0.15,
      m = 1.38;
    g.mat(K.concrete, 0xb4aea2, 0.6);
    g.box(-X - 0.12, 0, -Z - 0.08, X + 0.12, y, Z + 0.42, 'd');
    /* front with two doorways and a window; tiles below, paint above */ const O = [
        [-1.98, -1.08, y, 2.12],
        [-0.52, 0.52, 1.0, 1.86],
        [1.08, 1.98, y, 2.12],
      ],
      wallZ = (a, b, y0, y1) => {
        if (y1 <= m) {
          tiles(g, [0.9, 0.93, 0.95]);
          g.box(a, y0, Z - 0.14, b, y1, Z);
        } else if (y0 >= m) {
          g.slot(K.plaster, 1, 0.5);
          g.box(a, y0, Z - 0.14, b, y1, Z);
        } else {
          wallZ(a, b, y0, m);
          wallZ(a, b, m, y1);
        }
      };
    let x = -X;
    for (const [a, b, c, d] of O) {
      wallZ(x, a, y, H);
      if (c > y) wallZ(a, b, y, c);
      wallZ(a, b, d, H);
      x = b;
    }
    wallZ(x, X, y, H);
    for (const s of [-1, 1]) {
      const a = s * X - (s > 0 ? 0.14 : 0),
        b = a + 0.14;
      tiles(g, [0.9, 0.93, 0.95]);
      g.box(a, y, -Z, b, m, Z - 0.14, 'td');
      g.slot(K.plaster, 1, 0.5);
      g.box(a, m, -Z, b, H, Z - 0.14, 'td');
    }
    g.slot(K.plaster, 1, 0.5);
    g.box(-X, y, -Z, X, H, -Z + 0.14);
    g.slot(K.plaster, 2, 0.5);
    g.box(-X - 0.015, m - 0.02, Z, X + 0.015, m + 0.05, Z + 0.02, 'b');
    g.mat(K.concrete, 0xc4beb2, 0.6);
    g.box(-X - 0.3, H, -Z - 0.25, X + 0.3, H + 0.13, Z + 0.48);
    if (!q) {
      g.box(-X - 0.1, H + 0.13, -Z - 0.05, X + 0.1, H + 0.36, -Z + 0.05, 'd');
      for (const s of [-1, 1]) g.box(s * (X + 0.05) - 0.05, H + 0.13, -Z + 0.05, s * (X + 0.05) + 0.05, H + 0.36, Z, 'd');
      g.box(-X - 0.1, H + 0.13, Z, X + 0.1, H + 0.36, Z + 0.1, 'd');
    }
    /* inside, as far as one sees: tiled wall, basin, a bulb */ tiles(g, [0.86, 0.9, 0.92]);
    g.box(-X + 0.14, y, -Z + 0.14, X - 0.14, y + 0.012, Z - 0.14, 'd');
    for (const s of [-1, 1]) {
      const a = s * 1.53;
      g.quad([a - 0.95, y, -0.05], [a + 0.95, y, -0.05], [a + 0.95, H, -0.05], [a - 0.95, H, -0.05]);
    }
    g.mat(K.concrete, 0x6a665e, 0.7);
    g.box(-X + 0.14, H - 0.02, -Z + 0.14, X - 0.14, H, Z - 0.14, 't');
    g.slot(K.plaster, 1, 0.5, 0, 0.6);
    g.box(-0.62, y, Z - 0.6, 0.62, H, Z - 0.56);
    if (!q) {
      for (const s of [-1, 1]) {
        const a = s * 1.53;
        g.mat(K.ceramic, 0xf0f0ea, 0.3);
        g.lathe(
          a,
          0.06,
          [
            [0.05, y + 0.62],
            [0.16, y + 0.7],
            [0.2, y + 0.8],
            [0.185, y + 0.8],
            [0.12, y + 0.72],
            [0.01, y + 0.7],
          ],
          12,
          -PI / 2,
          PI / 2,
        );
        g.mat(K.brass, STEEL_, 0.7, 0.85);
        g.tube(
          [
            [a, y + 0.92, -0.04],
            [a, y + 0.94, 0.03],
            [a, y + 0.9, 0.06],
          ],
          0.01,
          5,
        );
        bulb(g, a, 2.34, 0.35, 0.2, 0xe8f4ff, 1, 9);
        /* door leaf of sheet iron, standing open */ g.push();
        g.sub(s * 1.98, y, Z - 0.07, s > 0 ? 1.9 : -1.9 + PI);
        g.slot(K.paint, 2, 0.5, 0.1);
        g.box(-0.86, 0.06, -0.018, 0, 1.92, 0.018);
        g.mat(K.galv, 0xffffff, 0.5, 0.5);
        for (const Y of [0.3, 1.0, 1.7]) g.box(-0.85, Y, -0.026, -0.01, Y + 0.04, 0.026);
        g.pop();
      }
      /* pay window: grille, sill with a tray of coins, soap; louvred vents under the roof */ g.mat(K.stone, 0xd8d0c2, 0.5);
      g.box(-0.6, 0.95, Z - 0.16, 0.6, 1.0, Z + 0.2);
      g.mat(K.paint, 0x3f4a52, 0.5, 0.3);
      for (let a = -4; a <= 4; a++)
        g.tube(
          [
            [a * 0.115, 1.16, Z - 0.07],
            [a * 0.115, 1.86, Z - 0.07],
          ],
          0.007,
          4,
        );
      g.box(-0.52, 1.15, Z - 0.078, 0.52, 1.17, Z - 0.062);
      g.mat(K.brass, STEEL_, 0.7, 0.85);
      g.lathe(
        0.2,
        Z + 0.08,
        [
          [0.07, 1.003],
          [0.085, 1.02],
          [0.08, 1.02],
          [0.01, 1.008],
        ],
        10,
      );
      for (let a = 0; a < 6; a++) {
        g.mat(K.brass, a % 2 ? 0xd8c080 : STEEL_, 0.8, 0.85);
        g.lathe(
          0.2 + R.r(-0.04, 0.04),
          Z + 0.08 + R.r(-0.04, 0.04),
          [
            [0.012, 1.012],
            [0.012, 1.016 + a * 0.001],
            [0.001, 1.016 + a * 0.001],
          ],
          7,
        );
      }
      g.mat(K.plastic, 0xe88ab0, 0.4);
      g.box(-0.36, 1.002, Z + 0.02, -0.26, 1.03, Z + 0.08);
      for (const a of [-2.3, -0.8, 0.8, 2.3]) {
        g.mat(K.rubber, 0x141516, 0.7);
        g.box(a - 0.2, 2.3, Z, a + 0.2, 2.56, Z + 0.003, 'b');
        g.mat(K.concrete, 0xc8c2b6, 0.6);
        for (let k = 0; k < 4; k++)
          g.quad(
            [a - 0.2, 2.31 + k * 0.065, Z + 0.035],
            [a + 0.2, 2.31 + k * 0.065, Z + 0.035],
            [a + 0.2, 2.36 + k * 0.065, Z + 0.004],
            [a - 0.2, 2.36 + k * 0.065, Z + 0.004],
          );
        g.box(a - 0.23, 2.27, Z, a - 0.2, 2.59, Z + 0.04, 'b');
        g.box(a + 0.2, 2.27, Z, a + 0.23, 2.59, Z + 0.04, 'b');
      }
      g.mat(K.ceramic, 0xf4fbff, 0.3, 0, 0.5);
      g.tube(
        [
          [-0.55, 2.6, Z + 0.3],
          [0.55, 2.6, Z + 0.3],
        ],
        0.016,
        5,
      );
      tank(g, -1.2, H + 0.14, -0.35, 0.52, 1.12, [0.045, 0.048, 0.052], q);
      tank(g, 0.05, H + 0.14, -0.35, 0.52, 1.12, [0.045, 0.048, 0.052], q);
      g.mat(K.plastic, 0xd8d8d0, 0.4);
      g.tube(
        [
          [-1.2, H + 0.3, 0.16],
          [-1.2, H + 0.2, Z - 0.3],
          [2.2, H + 0.2, Z - 0.3],
          [2.72, H + 0.1, Z - 0.3],
        ],
        0.024,
        5,
      );
      g.mat(K.paint, 0x3a3d3c, 0.6, 0.2);
      g.tube(
        [
          [2.7, H, 0.3],
          [2.7, 0.05, 0.3],
        ],
        0.045,
        6,
      );
      g.tube(
        [
          [2.7, 1.9, 0.3],
          [2.7, 1.9, -0.5],
        ],
        0.035,
        5,
      );
      /* the attendant's table and stool, brooms, a water drum, a ramp with a rail */ g.mat(K.timber, 0xb89a74, 0.6);
      g.box(-0.4, 0.7 + y, Z + 0.3, 0.1, 0.73 + y, Z + 0.4, 'd');
      g.stamp(STOCK.brooms[0], -2.36, y, Z + 0.2, 0, 0.9, [
        [0.55, 0.06, 0.04],
        [0.05, 0.16, 0.42],
        [0.05, 0.28, 0.1],
      ]);
      g.stamp(STOCK.drum[1], 2.34, y, Z + 0.22, 0, 0.95, [
        [0.05, 0.2, 0.46],
        [0.05, 0.2, 0.46],
        [0.05, 0.2, 0.46],
      ]);
      g.mat(K.galv, 0xffffff, 0.5, 0.5);
      g.tube(
        [
          [0.95, y, Z + 0.36],
          [0.95, 0.98, Z + 0.36],
          [0.62, 0.98, Z + 0.36],
          [0.62, y, Z + 0.36],
        ],
        0.018,
        5,
      );
    } else {
      tank(g, -1.2, H + 0.14, -0.35, 0.52, 1.12, [0.045, 0.048, 0.052], 1);
      tank(g, 0.05, H + 0.14, -0.35, 0.52, 1.12, [0.045, 0.048, 0.052], 1);
    }
    return {
      hw: X + 0.14,
      hd: Z + 0.1,
      hh: 3,
      bulbs: 1,
      at: [0, Z + 0.62, 0.4],
      sg: [
        [0, 2.28, Z + 0.025, 0.74, 0, 0.45, 0.37, 0],
        [-1.53, 2.3, Z + 0.025, 0.32, 0, 0.3, 0.16, 2],
        [1.53, 2.3, Z + 0.025, 0.32, 0, 0.3, 0.16, 1],
      ],
    };
  });

  /* ---------- rubbish. 0 the green and blue wheeled containers, 1 a corner where everybody throws it, 2 an iron skip ---------- */
  const COCO = [0.16, 0.22, 0.055],
    shell = (g, R, x, y, z) => {
      g.mat(
        K.leather,
        COCO.map(v => v * R.r(0.7, 1.2)),
        0.6,
      );
      g.ball(x, y + 0.05, z, 0.085, 0.075, 7, 3, null, -0.8, R() * 6);
      g.mat(K.ceramic, [0.8, 0.76, 0.62], 0.7);
      g.disc(x + 0.01, y + 0.112, z, 0.04, 7);
    },
    flat = (g, R, x, y, z, w, d) => {
      g.push();
      g.mtx(new M4().makeRotationFromEuler(new THREE.Euler(R.r(-0.16, 0.16), R() * TAU, R.r(-0.16, 0.16))).setPosition(x, y, z));
      g.mat(K.carton, [R.r(0.75, 1), R.r(0.75, 1), R.r(0.75, 1)], 0.6);
      g.boxUV(-w / 2, 0, -d / 2, w / 2, 0.012, d / 2, {
        t: BOXC[R.b(0.5) ? 'plain' : 'side'],
        f: BOXC.plain,
        l: BOXC.plain,
        r: BOXC.plain,
        b: BOXC.plain,
      });
      g.mtx(null);
      g.pop();
    };
  const BAGS = [
      [0.028, 0.03, 0.034],
      [0.03, 0.032, 0.036],
      [0.62, 0.62, 0.58],
      [0.05, 0.16, 0.36],
      [0.42, 0.4, 0.1],
      [0.034, 0.036, 0.04],
    ],
    bags = (g, R, x, z, n, rx, rz, y, q) => {
      for (let a = 0; a < n; a++) {
        const t = a * 2.4 + R.r(-0.4, 0.4),
          d = Math.sqrt((a + 0.4) / n);
        binbag(g, R, x + Math.cos(t) * d * rx, y * (1 - d * 0.8), z + Math.sin(t) * d * rz, R.r(0.15, 0.25), R.p(BAGS), q);
      }
    };
  mk('dump', 3, (g, R, i, q) => {
    if (i === 0) {
      const cart = (x, yaw, c, open) => {
        g.push();
        g.sub(x, 0, 0, yaw);
        const A = 0.46,
          B = 0.36,
          C = 0.6,
          D = 0.46,
          y0 = 0.22,
          y1 = 1.12;
        g.mat(K.plastic, c, 0.5);
        g.quad([-A, y0, B], [A, y0, B], [C, y1, D], [-C, y1, D]);
        g.quad([A, y0, B], [A, y0, -B], [C, y1, -D], [C, y1, D]);
        g.quad([A, y0, -B], [-A, y0, -B], [-C, y1, -D], [C, y1, -D]);
        g.quad([-A, y0, -B], [-A, y0, B], [-C, y1, D], [-C, y1, -D]);
        if (!q) {
          g.box(-A, y0 - 0.01, -B, A, y0, B, 't');
          for (const [a, b, d, e] of [
            [-C - 0.03, D - 0.02, C + 0.03, D + 0.04],
            [-C - 0.03, -D - 0.04, C + 0.03, -D + 0.02],
            [-C - 0.03, -D, -C + 0.02, D],
            [C - 0.02, -D, C + 0.03, D],
          ])
            g.box(a, y1 - 0.05, b, d, y1 + 0.02, e);
          for (const s of [-0.3, 0, 0.3])
            g.quad(
              [s - 0.02, y0 + 0.03, B + 0.025],
              [s + 0.02, y0 + 0.03, B + 0.025],
              [s * 1.2 + 0.02, y1 - 0.05, D + 0.02],
              [s * 1.2 - 0.02, y1 - 0.05, D + 0.02],
            );
          for (const a of [-1, 1])
            for (const b of [-1, 1]) {
              g.mat(K.rubber, 0x1a1a1a, 0.6);
              g.push();
              g.mtx(new M4().makeRotationZ(PI / 2).setPosition(a * 0.36, 0.1, b * 0.27));
              g.lathe(
                0,
                0,
                [
                  [0.1, -0.025],
                  [0.1, 0.025],
                ],
                10,
              );
              g.disc(0, 0.025, 0, 0.1, 10);
              g.disc(0, -0.025, 0, 0.1, 10, -1);
              g.mtx(null);
              g.pop();
              g.mat(K.galv, 0x9a9a94, 0.6, 0.5);
              g.box(a * 0.36 - 0.02, 0.1, b * 0.27 - 0.05, a * 0.36 + 0.02, y0, b * 0.27 + 0.05, 'td');
            }
        }
        /* lid: thrown back, or resting on what does not fit */ g.mat(
          K.plastic,
          c.map(v => v * 0.82),
          0.5,
        );
        g.push();
        g.mtx(new M4().makeRotationX(open ? -1.9 : -0.34).setPosition(0, y1 + 0.03, -D - 0.01));
        g.sheet(
          q ? 1 : 4,
          q ? 1 : 3,
          (u, v) => [lerp(-C - 0.02, C + 0.02, u), 0.07 * Math.sin(v * PI) + 0.03, v * (D * 2 + 0.04)],
          (u, v) => [u, v],
          { back: 1 },
        );
        g.mtx(null);
        g.pop();
        if (!q) {
          bags(g, R, 0, 0, 5, 0.3, 0.2, y1 - 0.16, q);
          for (let a = 0; a < 2; a++) flat(g, R, R.r(-0.2, 0.2), y1 + 0.1 + a * 0.05, R.r(-0.1, 0.15), 0.42, 0.3);
        } else binbag(g, R, 0, y1 - 0.16, 0, 0.34, BAGS[0], 1);
        g.pop();
      };
      cart(-0.72, 0.05, [0.035, 0.2, 0.075], 0);
      cart(0.7, -0.08, [0.03, 0.11, 0.32], 1);
      if (!q) {
        bags(g, R, 0.05, 0.62, 3, 0.5, 0.16, 0, q);
        shell(g, R, -0.25, 0, 0.72);
        flat(g, R, 0.62, 0.03, 0.72, 0.5, 0.36);
      }
      return { hw: 1.42, hd: 0.56, hh: 1.15 };
    }
    if (i === 1) {
      heapAt(g, R, 0, -0.08, 0.98, 0.56, 0.22, K.sand, [0.3, 0.25, 0.19], q, 0);
      bags(g, R, 0, -0.1, q ? 4 : 11, 0.72, 0.34, 0.2, q);
      if (!q) {
        for (let a = 0; a < 7; a++) shell(g, R, R.r(-0.95, 0.95), R.b(0.4) ? 0.1 : 0, R.r(0.05, 0.52));
        for (let a = 0; a < 5; a++) flat(g, R, R.r(-0.8, 0.8), 0.1 + a * 0.035, R.r(-0.25, 0.42), R.r(0.35, 0.6), R.r(0.25, 0.42));
        garland(
          g,
          [
            [-0.62, 0.2, 0.3],
            [-0.4, 0.16, 0.44],
            [-0.18, 0.2, 0.4],
            [-0.02, 0.15, 0.52],
          ],
          0.024,
          0x7a4a1c,
        );
        garland(
          g,
          [
            [0.36, 0.18, 0.36],
            [0.52, 0.13, 0.5],
            [0.76, 0.1, 0.46],
          ],
          0.022,
          0x8a5a18,
        );
        g.push();
        g.sub(0.62, 0.1, -0.18, 0.7);
        g.mtx(new M4().makeRotationZ(-0.5));
        g.mat(K.plastic, [0.62, 0.6, 0.55], 0.5);
        g.box(-0.2, 0.34, -0.2, 0.2, 0.37, 0.2);
        g.box(-0.2, 0.37, -0.21, 0.2, 0.78, -0.185);
        for (const a of [-1, 1]) for (const b of [-1, 1]) if (a + b < 2) g.bx(a * 0.18, 0, b * 0.18, 0.035, 0.34, 0.035);
        g.mtx(null);
        g.pop();
        g.mat(K.cotton, [0.32, 0.16, 0.12], 0.6);
        g.sheet(
          4,
          3,
          (u, v) => [-0.75 + u * 0.5, 0.2 + 0.05 * Math.sin(u * 9) - v * 0.16 * (0.6 + 0.4 * Math.sin(u * 5)), 0.2 + v * 0.26],
          (u, v) => [u * 0.5, v * 0.3],
          { back: 1 },
        );
        for (let a = 0; a < 9; a++) {
          g.mat(K.packet, 0xffffff, 0.5);
          const x = R.r(-1.05, 1.05),
            z = R.r(0.2, 0.75),
            c = PKT(R.i(0, 15));
          g.push();
          g.sub(x, 0.004, z, R() * 6);
          g.boxUV(-0.05, 0, -0.035, 0.05, 0.012, 0.035, { t: c, f: c });
          g.pop();
        }
      }
      g.mat(K.galv, 0xffffff, 0.5, 0.5);
      g.tube(
        [
          [-0.98, 0, -0.42],
          [-0.98, 1.86, -0.42],
        ],
        0.022,
        q ? 3 : 6,
      );
      g.mat(K.paint, 0xe8e2d2, 0.5, 0.1);
      g.box(-1.29, 1.46, -0.412, -0.67, 1.8, -0.396);
      return { hw: 1.05, hd: 0.58, hh: 0.5, sg: [[-0.98, 1.63, -0.39, 0.3, 0, 0, 0.15, 6]] };
    }
    const A = 0.92,
      C = 1.34,
      B = 0.74,
      y0 = 0.16,
      y1 = 1.22;
    g.slot(K.paint, 1, 0.6, 0.1);
    const S_ = z => [
        [-A, y0, z],
        [A, y0, z],
        [C, y1, z],
        [-C, y1, z],
      ],
      a = S_(B),
      b = S_(-B);
    g.quad(a[0], a[1], a[2], a[3]);
    g.quad(b[1], b[0], b[3], b[2]);
    g.quad(a[1], b[1], b[2], a[2]);
    g.quad(b[0], a[0], a[3], b[3]);
    if (!q) {
      g.quad(a[1], a[0], a[3], a[2]);
      g.quad(b[0], b[1], b[2], b[3]);
      for (const s of [-1, 1])
        for (const x of [-0.72, -0.24, 0.24, 0.72]) {
          const t = 1.18,
            z = s * (B + 0.02);
          g.quad(
            ...(s > 0
              ? [
                  [x - 0.03, y0, z],
                  [x + 0.03, y0, z],
                  [x * t + 0.03, y1, z],
                  [x * t - 0.03, y1, z],
                ]
              : [
                  [x + 0.03, y0, z],
                  [x - 0.03, y0, z],
                  [x * t - 0.03, y1, z],
                  [x * t + 0.03, y1, z],
                ]),
          );
        }
      for (const s of [-1, 1]) {
        g.box(-C - 0.03, y1 - 0.03, s * B - 0.035, C + 0.03, y1 + 0.04, s * B + 0.035);
        g.box(s * C - 0.035, y1 - 0.03, -B, s * C + 0.035, y1 + 0.04, B);
        for (const x of [-0.62, 0.62]) {
          g.mat(K.galv, 0x7a7670, 0.6, 0.5);
          g.push();
          g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 0.84, s * (B + 0.02)));
          g.lathe(
            0,
            0,
            s > 0
              ? [
                  [0.05, 0],
                  [0.05, 0.13],
                  [0.001, 0.13],
                ]
              : [
                  [0.001, -0.13],
                  [0.05, -0.13],
                  [0.05, 0],
                ],
            9,
          );
          g.mtx(null);
          g.pop();
          g.slot(K.paint, 1, 0.6, 0.1);
        }
      }
      for (const s of [-1, 1]) g.box(s * 0.6 - 0.06, 0, -B + 0.1, s * 0.6 + 0.06, y0, B - 0.1, 't');
    }
    g.mat(K.sand, [0.26, 0.22, 0.17], 0.7);
    g.box(-1.16, 0.92, -B + 0.02, 1.16, 0.94, B - 0.02, 'dlrfb');
    bags(g, R, 0, 0, q ? 4 : 12, 0.92, 0.42, 1.1, q);
    if (!q) {
      for (let n = 0; n < 5; n++) flat(g, R, R.r(-0.8, 0.8), 1.1 + n * 0.05, R.r(-0.35, 0.35), R.r(0.4, 0.6), R.r(0.3, 0.4));
      for (let n = 0; n < 5; n++) shell(g, R, R.r(-0.8, 0.8), 0.98, R.r(-0.45, 0.45));
      bags(g, R, 1.45, 0.55, 3, 0.3, 0.16, 0, q);
      shell(g, R, -1.3, 0, 0.72);
      shell(g, R, -1.1, 0, 0.85);
    }
    return { hw: 1.38, hd: 0.8, hh: 1.25 };
  });

  /* ---------- the street dug up. 0 a trench filled in again, earth heaped beside it, 1 an open shaft with ladder and silt, 2 concrete pipes and a cable reel, 3 sand, stone chips and a mixer ---------- */
  const EARTH = [0.36, 0.26, 0.17],
    shovel = (g, x, y, z, a, lean) => {
      g.push();
      g.sub(x, y, z, a);
      g.mtx(new M4().makeRotationX(lean));
      g.mat(K.timber, 0xc0a078, 0.5);
      g.tube(
        [
          [0, 0.22, 0],
          [0, 1.16, 0],
        ],
        0.016,
        5,
      );
      g.mat(K.galv, 0x8a857c, 0.6, 0.6);
      g.sheet(
        3,
        2,
        (u, v) => [(u - 0.5) * 0.24 * (v > 0.8 ? 0.7 : 1), 0.3 - v * 0.3, 0.02 * Math.cos((u - 0.5) * 3)],
        (u, v) => [u * 0.2, v * 0.3],
        { back: 1 },
      );
      g.mtx(null);
      g.pop();
    },
    pan = (g, R, x, y, z, fill) => {
      g.mat(K.galv, 0x6a655c, 0.7, 0.5);
      g.lathe(
        x,
        z,
        [
          [0.05, y],
          [0.15, y + 0.03],
          [0.21, y + 0.1],
          [0.2, y + 0.095],
        ],
        12,
      );
      if (fill) mound(g, K.sand, EARTH, x, y + 0.06, z, 0.19, 0.07, null, 0.1, 9, 2);
    };
  mk('dig', 4, (g, R, i, q) => {
    if (i === 0) {
      /* a scar across paving or asphalt, 5 m long: earth stamped down, higher than the street, broken edges, stones, a new blue pipe, a coil of it */
      const L = 2.3,
        W = 0.52,
        seg = q ? 6 : 26,
        row = q ? 1 : 5,
        ph = R() * 9,
        b = g.v;
      g.mat(K.sand, EARTH, 0.7);
      for (let a = 0; a <= seg; a++)
        for (let c = 0; c <= row; c++) {
          const u = (a / seg) * 2 - 1,
            v = (c / row) * 2 - 1,
            e = 1 + 0.13 * Math.sin(u * 17 + ph) + 0.08 * Math.sin(u * 41 + v * 3),
            end = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 6))),
            y = 0.055 * (1 - v * v * 0.9) * end * (1 + 0.5 * Math.sin(u * 23 + v * 6 + ph)) + 0.004;
          g.vert(u * L, y, 0.2 + v * W * e * Math.max(0.12, end), 0.1 * Math.sin(u * 23 + ph), 0.98, v * 0.2, u * L, v * W);
        }
      for (let a = 0; a < seg; a++)
        for (let c = 0; c < row; c++) {
          const k = b + a * (row + 1) + c;
          g.tri(k, k + 1, k + row + 2);
          g.tri(k, k + row + 2, k + row + 1);
        }
      heapAt(g, R, -0.35, -0.62, 1.35, 0.44, 0.52, K.sand, EARTH, q, 14);
      if (!q) {
        for (let a = 0; a < 26; a++) {
          const u = R.r(-L, L),
            s = R.b(0.5) ? 1 : -1;
          g.mat(K.basalt, [0.26, 0.255, 0.25], 0.7);
          rockAt(g, R, u, 0, 0.2 + s * (W + R.r(-0.05, 0.22)), R.r(0.03, 0.1));
        }
        g.mat(K.plastic, [0.03, 0.17, 0.52], 0.4);
        g.tube(
          [
            [-2.5, 0.05, 0.62],
            [-1.2, 0.07, 0.16],
            [0.6, 0.08, 0.22],
            [1.7, 0.05, 0.18],
            [2.45, 0.16, 0.36],
            [2.6, 0.34, 0.5],
          ],
          0.042,
          7,
        );
        for (let a = 0; a < 5; a++) {
          const P = [],
            r = 0.4 - 0.02 * (a % 2);
          for (let c = 0; c <= 18; c++)
            P.push([1.72 + Math.sin((c / 18) * TAU) * r, 0.045 + a * 0.075, -0.62 + Math.cos((c / 18) * TAU) * r]);
          g.tube(P, 0.036, 5);
        }
        g.mat(K.brick, 0xffffff, 0.6);
        for (let a = 0; a < 14; a++)
          g.bx(-2.12 + (a % 3) * 0.12, ((a / 3) | 0) * 0.07, -0.66 + (((a / 3) | 0) & 1) * 0.03, 0.105, 0.068, 0.22, 'd');
        shovel(g, 0.72, 0, -0.58, 0.5, -0.22);
        pan(g, R, 0.98, 0.02, -0.3, 1);
      }
      barrierAt(g, -1.25, 0.86, 0.05, 1.8, 1.12, q, -1);
      barrierAt(g, 1.2, 0.88, -0.04, 1.8, 1.12, q, 1);
      barrierAt(g, 2.62, 0.15, PI / 2 + 0.1, 1.2, 1.12, q);
      return {
        hw: 2.6,
        hd: 0.95,
        hh: 0.3,
        so: [
          [-1.25, 0.86, 0.92, 0.1, 1.2],
          [1.2, 0.88, 0.92, 0.1, 1.2],
          [2.62, 0.15, 0.1, 0.62, 1.2],
          [-0.35, -0.62, 1.1, 0.32, 0.6],
          [1.72, -0.62, 0.42, 0.42, 0.4],
        ],
        sg: [
          [-1.25, 0.8, 0.876, 0.36, 0.05, 0, 0.18, 3],
          [1.2, 0.8, 0.896, 0.36, -0.04, 0, 0.18, 4],
        ],
      };
    }
    if (i === 1) {
      /* a shaft down to the drains: brick ring, iron rungs, a ladder, a tripod with a bucket on a rope, wet silt in a heap */
      const r = 0.56;
      g.mat(K.concrete, 0xaaa498, 0.6);
      g.lathe(
        0,
        0,
        [
          [r + 0.16, 0.0],
          [r + 0.15, 0.11],
          [r, 0.12],
          [r, 0.0],
        ],
        q ? 8 : 18,
      );
      wellAt(g, 0, 0, r, 0.02, -1.5, K.brick, [0.62, 0.56, 0.5], q);
      if (!q) {
        g.mat(K.galv, 0x6a5a4a, 0.7, 0.5);
        for (let a = 0; a < 4; a++)
          g.tube(
            [
              [-0.13, -0.25 - a * 0.3, -r + 0.01],
              [-0.13, -0.25 - a * 0.3, -r + 0.1],
              [0.13, -0.25 - a * 0.3, -r + 0.1],
              [0.13, -0.25 - a * 0.3, -r + 0.01],
            ],
            0.01,
            4,
          );
        g.mat(K.bamboo, 0xffffff, 0.5);
        for (const s of [-1, 1])
          g.tube(
            [
              [0.16 * s + 0.1, -1.3, 0.15],
              [0.14 * s + 0.12, 1.15, r + 0.1],
            ],
            0.022,
            5,
          );
        for (let a = 0; a < 7; a++)
          g.tube(
            [
              [-0.05, -1.0 + a * 0.32, 0.18 + a * 0.062],
              [0.26, -1.0 + a * 0.32, 0.18 + a * 0.062],
            ],
            0.014,
            4,
          );
        g.mat(K.galv, 0x8a857c, 0.6, 0.6);
        const T3 = [
          [-0.8, 0.55],
          [0.8, 0.55],
          [0, -0.9],
        ];
        for (const [x, z] of T3)
          g.tube(
            [
              [x, 0, z],
              [0, 2.15, 0],
            ],
            0.022,
            5,
          );
        g.mat(K.rope, 0xd0b888, 0.5);
        g.tube(
          [
            [0, 2.12, 0],
            [0, 1.0, 0],
          ],
          0.009,
          4,
        );
        g.mat(K.rubber, 0x26231f, 0.6);
        g.lathe(
          0,
          0,
          [
            [0.09, 0.74],
            [0.13, 0.98],
            [0.125, 0.98],
            [0.09, 0.78],
          ],
          10,
        );
        g.tube(
          [
            [-0.125, 0.98, 0],
            [0, 1.04, 0],
            [0.125, 0.98, 0],
          ],
          0.006,
          4,
        );
      }
      heapAt(g, R, 1.45, -0.3, 0.74, 0.6, 0.42, K.sand, [0.06, 0.055, 0.048], q, 0);
      if (!q) {
        shovel(g, 1.2, 0.1, 0.05, -0.6, -0.3);
        pan(g, R, 0.8, 0, 0.75, 0);
        g.mat(K.rubber, 0x1e1d1b, 0.5);
        g.tube(
          [
            [-0.5, 0.1, -0.3],
            [-0.9, 0.05, -0.55],
            [-1.6, 0.05, -0.45],
            [-2.1, 0.05, -0.75],
          ],
          0.05,
          7,
        );
        g.stamp(STOCK.drum[0], -1.55, 0, -0.72, 0, 1, [[0.55, 0.3, 0.02]]);
      }
      barrierAt(g, -0.02, 1.02, 0, 1.8, 1.12, q, 1);
      barrierAt(g, -1.18, 0.22, -PI / 2 + 0.06, 1.5, 1.12, q, 1);
      return {
        hw: 1.9,
        hd: 1.1,
        hh: 0.3,
        cut: [[0, 0, r]],
        so: [
          [0, 1.02, 0.92, 0.1, 1.2],
          [-1.18, 0.22, 0.1, 0.78, 1.2],
          [0, 0, 0.7, 0.7, 0.9],
          [1.45, -0.3, 0.62, 0.48, 0.5],
        ],
        sg: [
          [-0.02, 0.8, 1.034, 0.36, 0, 0, 0.18, 7],
          [-1.194, 0.8, 0.22, 0.36, -PI / 2 + 0.06, 0, 0.18, 3],
        ],
      };
    }
    if (i === 2) {
      /* three concrete pipes, wedged; a wooden reel of cable; warning tape */
      const pipe = (x, y, z, r, a) => {
        g.push();
        g.sub(x, y, z, a);
        g.mtx(new M4().makeRotationZ(PI / 2));
        g.mat(K.concrete, 0xbab4a8, 0.6);
        const s = q ? 8 : 18,
          w = r * 0.15;
        g.lathe(
          0,
          0,
          [
            [r, -1.2],
            [r, 1.05],
            [r * 1.12, 1.08],
            [r * 1.12, 1.25],
            [r - w, 1.25],
          ],
          s,
        );
        g.lathe(
          0,
          0,
          [
            [r - w, -1.2],
            [r, -1.2],
          ],
          s,
        );
        {
          const b = g.v;
          g.mat(K.concrete, 0x5a564f, 0.7);
          g.lathe(
            0,
            0,
            [
              [r - w, 1.25],
              [r - w, -1.2],
            ],
            s,
          );
        }
        g.mtx(null);
        g.pop();
      };
      pipe(-0.95, 0.44, 0.1, 0.44, 0.02);
      pipe(-0.95, 0.44, -0.86 + 0.04, 0.44, -0.02);
      pipe(-0.88, 1.21, -0.36, 0.44, 0.01);
      g.mat(K.timber, 0xb89a74, 0.6);
      if (!q)
        for (const [x, z] of [
          [-1.7, 0.58],
          [-0.2, 0.58],
          [-1.7, -1.3],
          [-0.2, -1.3],
        ])
          g.prism(
            [
              [x - 0.05, z - 0.1],
              [x + 0.05, z - 0.1],
              [x + 0.05, z + 0.1],
              [x - 0.05, z + 0.1],
            ],
            0,
            0.11,
          );
      /* reel */ g.push();
      g.sub(1.62, 0.62, -0.3, 0.3);
      g.mtx(new M4().makeRotationX(PI / 2));
      for (const s of [-1, 1]) {
        g.mat(K.timber, 0xc8ac84, 0.6);
        g.lathe(
          0,
          0,
          s > 0
            ? [
                [0.62, 0.26],
                [0.62, 0.32],
              ]
            : [
                [0.62, -0.32],
                [0.62, -0.26],
              ],
          q ? 9 : 20,
        );
        g.disc(0, s * 0.32, 0, 0.62, q ? 9 : 20, s);
        g.disc(0, s * 0.26, 0, 0.62, q ? 9 : 20, -s);
      }
      g.mat(K.rubber, 0x24262a, 0.5);
      if (q)
        g.lathe(
          0,
          0,
          [
            [0.46, -0.26],
            [0.46, 0.26],
          ],
          9,
        );
      else
        for (let a = 0; a < 6; a++)
          g.lathe(
            0,
            0,
            [
              [0.44, -0.26 + a * 0.087],
              [0.48, -0.217 + a * 0.087],
              [0.44, -0.173 + a * 0.087],
            ],
            18,
          );
      g.mtx(null);
      g.pop();
      if (!q) {
        g.mat(K.rubber, 0x24262a, 0.5);
        g.tube(
          [
            [1.2, 0.28, -0.05],
            [0.9, 0.06, 0.3],
            [0.4, 0.03, 0.62],
            [-0.6, 0.03, 0.8],
          ],
          0.028,
          6,
        );
        g.mat(K.cotton, [0.85, 0.62, 0.05], 0.5);
        const P = [
          [-2.35, 0.92, 0.9],
          [-0.8, 0.84, 0.96],
          [0.9, 0.86, 0.96],
          [2.4, 0.92, 0.86],
        ];
        for (let a = 0; a < 3; a++) {
          const A = P[a],
            B = P[a + 1];
          g.sheet(
            5,
            1,
            (u, v) => [
              lerp(A[0], B[0], u),
              lerp(A[1], B[1], u) - 0.06 * Math.sin(u * PI) - v * 0.07,
              lerp(A[2], B[2], u),
              1,
              0.25 * Math.sin(u * PI),
            ],
            (u, v) => [u, v * 0.07],
            { back: 1 },
          );
        }
        for (const [x, , z] of P) {
          g.mat(K.bamboo, 0xffffff, 0.5);
          g.tube(
            [
              [x, 0, z],
              [x + 0.02, 1.02, z],
            ],
            0.018,
            5,
          );
          g.mat(K.concrete, 0xaaa498, 0.6);
          g.lathe(
            x,
            z,
            [
              [0.15, 0],
              [0.13, 0.1],
              [0.03, 0.12],
            ],
            8,
          );
        }
      }
      return { hw: 2.35, hd: 1.2, hh: 1.5 };
    }
    /* building stuff before a house front: sand, stone chips under a sheet, bricks, cement bags, the mixer */
    heapAt(g, R, -1.35, -0.15, 0.95, 0.74, 0.6, K.sand, [0.78, 0.62, 0.42], q, 0);
    heapAt(g, R, 0.35, -0.35, 0.7, 0.56, 0.42, K.basalt, [0.55, 0.54, 0.52], q, 22);
    g.mat(K.brick, 0xffffff, 0.6);
    if (q) g.box(1.1, 0, -0.95, 1.9, 0.56, -0.45, 'd');
    else
      for (let a = 0; a < 40; a++) {
        const l = (a / 8) | 0;
        g.bx(1.16 + (a % 4) * 0.115 * 1.8 + R.r(-0.008, 0.008), l * 0.072, -0.82 + ((a % 8) >> 2) * 0.235, 0.2, 0.068, 0.1 * 2.2, 'd');
      }
    if (!q)
      for (let a = 0; a < 5; a++)
        g.stamp(STOCK.sackshut[a % 2], -0.45 + (a % 3) * 0.34 + (a > 2 ? 0.17 : 0), a > 2 ? 0.22 : 0, -0.98, PI / 2 + R.r(-0.1, 0.1), 0.8);
    {
      /* mixer: drum on a frame with two wheels */ g.push();
      g.sub(1.35, 0, 0.38, -0.5);
      g.mat(K.paint, [0.7, 0.26, 0.03], 0.6, 0.2);
      g.push();
      g.mtx(new M4().makeRotationZ(-0.85).setPosition(0, 0.92, 0));
      g.lathe(
        0,
        0,
        [
          [0.1, -0.42],
          [0.34, -0.36],
          [0.42, -0.1],
          [0.42, 0.12],
          [0.25, 0.46],
          [0.24, 0.48],
        ],
        q ? 8 : 16,
      );
      g.mat(K.sand, [0.3, 0.27, 0.23], 0.8);
      g.disc(0, 0.4, 0, 0.25, 10);
      g.mtx(null);
      g.pop();
      if (!q) {
        g.mat(K.paint, 0x3a4a52, 0.6, 0.3);
        for (const s of [-1, 1]) {
          g.tube(
            [
              [-0.45, 0, s * 0.32],
              [0, 0.95, s * 0.48],
              [0.42, 0.3, s * 0.32],
            ],
            0.026,
            5,
          );
          wheelAt(g, 0.42, 0.22, s * 0.38, 0.22);
        }
        g.tube(
          [
            [-0.45, 0.05, -0.32],
            [-0.45, 0.05, 0.32],
          ],
          0.024,
          5,
        );
        g.box(-0.28, 0.12, -0.17, 0.1, 0.44, 0.17);
        g.mat(K.rubber, 0x1c1c1c, 0.5);
        g.tube(
          [
            [0, 0.92, 0.5],
            [0, 0.92, 0.54],
          ],
          0.22,
          12,
        );
      }
      g.pop();
    }
    if (!q) {
      shovel(g, -0.95, 0.22, 0.22, 0.9, -0.28);
      shovel(g, 0.2, 0.16, -0.02, -0.8, -0.25);
      pan(g, R, -0.35, 0, 0.42, 1);
      pan(g, R, -0.3, 0.045, 0.44, 0);
      for (let a = 0; a < 6; a++) {
        g.mat(K.bamboo, 0xffffff, 0.5);
        g.tube(
          [
            [-2.2, 0.05 + ((a / 3) | 0) * 0.075, -0.92 + (a % 3) * 0.08],
            [1.0, 0.05 + ((a / 3) | 0) * 0.075, -0.98 + (a % 3) * 0.08],
          ],
          0.035,
          6,
          0.026,
        );
      }
    }
    return { hw: 2.2, hd: 0.95, hh: 0.8 };
  });

  /* ---------- where the water tankers fill: standpipe with a canvas hose, valve wheel, pump box, a tank on wheels underneath, pots in a row ---------- */
  mk('fill', 1, (g, R, i, q) => {
    g.mat(K.concrete, 0xa8a296, 0.6);
    g.box(-3.3, 0, -1.55, 3.3, 0.07, 1.45, 'd');
    const s = q ? 6 : 12;
    g.mat(K.paint, [0.05, 0.24, 0.5], 0.55, 0.25);
    g.tube(
      [
        [-1.9, 0, -1.15],
        [-1.9, 3.25, -1.15],
        [-1.84, 3.5, -1.1],
        [-1.7, 3.62, -0.98],
        [-1.2, 3.64, -0.55],
        [-0.62, 3.6, -0.08],
        [-0.5, 3.5, 0],
        [-0.47, 3.32, 0.02],
      ],
      0.085,
      s,
    );
    for (const Y of [0.1, 1.2, 2.5])
      g.lathe(
        -1.9,
        -1.15,
        [
          [0.13, Y],
          [0.13, Y + 0.05],
        ],
        s,
      );
    g.mat(K.paint, 0x4a4f50, 0.6, 0.3);
    g.tube(
      [
        [-1.9, 2.4, -1.15],
        [-1.0, 3.54, -0.4],
      ],
      0.03,
      5,
    );
    g.mat(K.canvas, [0.55, 0.52, 0.44], 0.6);
    g.tube(
      [
        [-0.47, 3.36, 0.02],
        [-0.46, 2.7, 0.02],
        [-0.42, 2.32, 0.02],
        [-0.36, 2.08, 0.02],
      ],
      0.1,
      q ? 5 : 9,
      0.085,
    );
    if (!q) {
      /* the wheel of the valve, pressure dial, a second low tap for pots */ const ring = [];
      for (let a = 0; a <= 16; a++) ring.push([-1.9 + Math.cos((a / 16) * TAU) * 0.19, 1.62 + Math.sin((a / 16) * TAU) * 0.19, -0.88]);
      g.mat(K.paint, [0.55, 0.05, 0.03], 0.5, 0.2);
      g.tube(ring, 0.016, 5);
      for (let a = 0; a < 4; a++) {
        const b = (a / 4) * PI;
        g.tube(
          [
            [-1.9 + Math.cos(b) * 0.19, 1.62 + Math.sin(b) * 0.19, -0.88],
            [-1.9 - Math.cos(b) * 0.19, 1.62 - Math.sin(b) * 0.19, -0.88],
          ],
          0.01,
          4,
        );
      }
      g.mat(K.galv, 0xffffff, 0.5, 0.6);
      g.tube(
        [
          [-1.9, 1.62, -1.15],
          [-1.9, 1.62, -0.86],
        ],
        0.028,
        6,
      );
      g.tube(
        [
          [-1.9, 0.72, -1.15],
          [-2.2, 0.72, -1.02],
          [-2.42, 0.72, -0.92],
          [-2.46, 0.62, -0.9],
        ],
        0.026,
        6,
      );
      g.mat(K.brass, 0xd0a048, 0.8, 0.85);
      g.lathe(
        -2.3,
        -0.97,
        [
          [0.02, 0.74],
          [0.045, 0.79],
          [0.045, 0.81],
          [0.01, 0.82],
        ],
        8,
      );
    }
    /* pump box */ g.slot(K.paint, 1, 0.5, 0.15);
    g.box(-3.05, 0.07, -1.45, -2.35, 1.35, -0.98, 'd');
    if (!q) {
      g.mat(K.rubber, 0x15171a, 0.6);
      for (let a = 0; a < 5; a++) g.box(-2.95, 1.0 + a * 0.05, -0.98, -2.45, 1.022 + a * 0.05, -0.976, 'btd');
      g.mat(K.galv, 0xffffff, 0.5, 0.6);
      g.box(-2.46, 0.55, -0.98, -2.42, 0.75, -0.955);
      g.mat(K.cable, 0xffffff, 0.5);
      g.tube(
        [
          [-2.7, 1.35, -1.3],
          [-2.7, 1.9, -1.42],
          [-2.72, 4.2, -1.5],
        ],
        0.02,
        4,
      );
    }
    /* the tank: rolled sheet with rings, on two wheels and a prop, drawbar to the right */ {
      const c = 0.98,
        r = 0.6,
        L = 1.35,
        X = 0.55,
        st = q ? 9 : 22,
        ends = sg => {
          const P = [];
          for (let k = 0; k <= (q ? 1 : 3); k++) {
            const t = k / (q ? 1 : 3);
            P.push([r * Math.cos(((t * PI) / 2) * 0.96), sg * (L + Math.sin((t * PI) / 2) * 0.15)]);
          }
          return sg > 0 ? P : P.reverse();
        };
      g.push();
      g.sub(X, 0.07, 0.02);
      g.mtx(new M4().makeRotationZ(-PI / 2).setPosition(0, c, 0));
      g.slot(K.paint, 2, 0.55, 0.15);
      g.lathe(
        0,
        0,
        ends(-1).concat(
          [
            [r, -L],
            [r, L],
          ],
          ends(1),
        ),
        st,
      );
      if (!q)
        for (const e of [-1.2, -0.4, 0.4, 1.2])
          g.lathe(
            0,
            0,
            [
              [r, e - 0.03],
              [r + 0.022, e - 0.02],
              [r + 0.022, e + 0.02],
              [r, e + 0.03],
            ],
            st,
          );
      g.mtx(null);
      g.mat(K.paint, [0.07, 0.07, 0.075], 0.6, 0.3);
      g.box(-L, 0.32, -0.42, L + 0.2, 0.42, -0.34, q ? 'd' : '');
      g.box(-L, 0.32, 0.34, L + 0.2, 0.42, 0.42, q ? 'd' : '');
      for (const e of [-0.95, 0, 0.95]) g.box(e - 0.06, 0.4, -0.5, e + 0.06, 0.62, 0.5, 'td');
      for (const e of [-1, 1])
        q
          ? (g.mat(K.rubber, 0x1c1c1c, 0.6), g.box(-0.62, 0, e * 0.66 - 0.1, 0.1, 0.72, e * 0.66 + 0.1, 'd'))
          : (g.push(),
            g.sub(-0.26, 0.37, e * 0.68),
            g.mtx(new M4().makeRotationX(PI / 2)),
            g.mat(K.rubber, 0x222120, 0.6),
            g.lathe(
              0,
              0,
              [
                [0.2, -0.11],
                [0.35, -0.11],
                [0.375, -0.07],
                [0.375, 0.07],
                [0.35, 0.11],
                [0.2, 0.11],
              ],
              20,
            ),
            g.mat(K.paint, [0.62, 0.55, 0.12], 0.5, 0.2),
            g.disc(0, 0.06, 0, 0.21, 14),
            g.disc(0, -0.06, 0, 0.21, 14, -1),
            g.mtx(null),
            g.pop());
      g.mat(K.paint, [0.07, 0.07, 0.075], 0.6, 0.3);
      g.tube(
        [
          [L + 0.2, 0.37, 0.3],
          [L + 1.05, 0.4, 0],
          [L + 0.2, 0.37, -0.3],
        ],
        0.035,
        5,
      );
      g.tube(
        [
          [L + 0.95, 0.4, 0],
          [L + 0.95, 0, 0],
        ],
        0.03,
        5,
      );
      if (!q) {
        g.slot(K.paint, 2, 0.55, 0.15);
        g.lathe(
          -0.92,
          0,
          [
            [0.23, c + r - 0.05],
            [0.23, c + r + 0.1],
            [0.26, c + r + 0.11],
            [0.26, c + r + 0.13],
            [0.2, c + r + 0.13],
          ],
          14,
        );
        g.mat(K.rubber, 0x0c0d0e, 0.5);
        g.disc(-0.92, c + r + 0.06, 0, 0.22, 14);
        g.mat(K.paint, 0x3f4446, 0.6, 0.3);
        for (const e of [-1, 1])
          g.tube(
            [
              [-L - 0.17, 0.3, e * 0.17],
              [-L - 0.17, 1.45, e * 0.17],
              [-L + 0.02, 1.62, e * 0.17],
            ],
            0.016,
            5,
          );
        for (let a = 0; a < 5; a++)
          g.tube(
            [
              [-L - 0.17, 0.42 + a * 0.24, -0.17],
              [-L - 0.17, 0.42 + a * 0.24, 0.17],
            ],
            0.013,
            4,
          );
        g.mat(K.brass, 0xd0a048, 0.8, 0.8);
        g.tube(
          [
            [L + 0.13, 0.62, 0.1],
            [L + 0.32, 0.6, 0.1],
            [L + 0.35, 0.5, 0.1],
          ],
          0.035,
          7,
        );
        g.mat(K.ceramic, [0.1, 0.09, 0.07], 0.06);
      }
      g.pop();
    }
    if (!q) {
      /* pots and cans waiting for their turn; the wet ground under the hose */ for (let a = 0; a < 7; a++) {
        const x = -3.05 + a * 0.33,
          z = 1.0 + 0.05 * Math.sin(a * 3);
        if (a % 3 === 1) {
          g.mat(
            K.plastic,
            [
              [0.04, 0.16, 0.42],
              [0.62, 0.6, 0.52],
            ][a % 2],
            0.5,
          );
          g.box(x - 0.11, 0.07, z - 0.08, x + 0.11, 0.37, z + 0.08, 'd');
          g.tube(
            [
              [x - 0.06, 0.37, z],
              [x - 0.05, 0.42, z],
              [x + 0.05, 0.42, z],
              [x + 0.06, 0.37, z],
            ],
            0.01,
            4,
          );
        } else {
          g.mat(K.brass, a % 2 ? 0xd8a858 : STEEL_, 0.7, 0.85);
          g.lathe(
            x,
            z,
            [
              [0.06, 0.07],
              [0.125, 0.12],
              [0.145, 0.21],
              [0.1, 0.3],
              [0.065, 0.33],
              [0.095, 0.37],
              [0.085, 0.37],
              [0.055, 0.33],
            ],
            13,
          );
        }
      }
      g.mat(K.ceramic, [0.045, 0.042, 0.038], 0.05);
      g.sheet(
        12,
        1,
        (u, v) => {
          const a = u * TAU,
            r = v ? 0.62 * (1 + 0.25 * Math.sin(a * 3 + 1) + 0.12 * Math.sin(a * 5)) : 0;
          return [-0.36 + Math.sin(a) * r * 1.5, 0.074, 0.02 + Math.cos(a) * r];
        },
        (u, v) => [u, v],
      );
      for (let a = 0; a < 3; a++)
        g.stamp(STOCK.drum[1], 2.95, 0.07, -1.2 + a * 0.46, 0, 1, [
          [0.04, 0.16, 0.42],
          [0.04, 0.16, 0.42],
          [0.04, 0.16, 0.42],
        ]);
    }
    g.mat(K.galv, 0xffffff, 0.5, 0.5);
    for (const x of [0.55, 2.15])
      g.tube(
        [
          [x, 0.07, -1.42],
          [x, 2.92, -1.42],
        ],
        0.03,
        q ? 3 : 6,
      );
    g.mat(K.paint, [0.05, 0.24, 0.5], 0.5, 0.1);
    g.box(0.45, 2.1, -1.4, 2.25, 2.94, -1.375);
    if (!q) bulb(g, 1.35, 2.98, -1.1, 0.12, 0xffe0b0, 1, 9);
    return { hw: 3.3, hd: 1.5, hh: 1.6, lamp: 1, at: [-2.75, -0.55, 0.2], sg: [[1.35, 2.52, -1.372, 0.84, 0, 0.35, 0.38, 5]] };
  });

  /* ---------- the drain along the kerb, three metres at a time: concrete slabs over black water. 0 whole, 1 one slab broken through, 2 one slab gone, a branch stuck in as a warning, 3 with an iron grating ---------- */
  mk('drain', 4, (g, R, i, q) => {
    const n = 5,
      w = 3 / n,
      D = 0.25,
      slab = (x, hole) => {
        const t = R.r(-0.01, 0.01),
          u = R.r(-0.012, 0.012),
          k = R.r(0.78, 1.05),
          y = 0.03 + R.r(-0.004, 0.01);
        g.mat(K.concrete, [0.62 * k, 0.6 * k, 0.55 * k], 0.7);
        g.push();
        g.mtx(new M4().makeRotationFromEuler(new THREE.Euler(t, R.r(-0.015, 0.015), u)).setPosition(x, y, 0));
        if (hole) {
          g.push();
          const m = g.m,
            r = 0.175,
            H = [];
          for (let a = 0; a < 11; a++) {
            const b = (a / 11) * TAU,
              s = r * (0.8 + 0.35 * hash(a * 7 + 3));
            H.push([Math.cos(b) * s, Math.sin(b) * s]);
          }
          g.mtx(m.clone().multiply(new M4().makeRotationX(-PI / 2)));
          g.extrude(rectPts(-w / 2 + 0.01, -D, w / 2 - 0.01, D), [H], -0.045, 0.012);
          g.mat(K.galv, [0.34, 0.15, 0.07], 0.8, 0.3);
          for (const a of [-0.07, 0.06])
            g.tube(
              [
                [-0.24, a, -0.012],
                [0, a + 0.012, -0.016],
                [0.24, a, -0.01],
              ],
              0.006,
              4,
            );
          g.pop();
        } else {
          g.box(-w / 2 + 0.01, -0.045, -D, w / 2 - 0.01, 0.012, D, 'd');
          if (!q) {
            g.mat(K.rubber, 0x0b0b0a, 0.7);
            for (const s of [-1, 1]) g.box(s * 0.17 - 0.045, 0.0121, -0.016, s * 0.17 + 0.045, 0.0126, 0.016, 'dlrfb');
          }
        }
        g.mtx(null);
        g.pop();
      };
    if (q) {
      g.mat(K.concrete, [0.56, 0.54, 0.5], 0.7);
      g.box(-1.5, 0, -D, 1.5, 0.04, D, 'dlr');
      return { hw: 1.5, hd: D };
    }
    g.mat(K.ceramic, [0.012, 0.011, 0.009], 0.15);
    g.box(-1.5, 0.003, -D, 1.5, 0.0035, D, 'dlrfb');
    const cut = [];
    for (let a = 0; a < n; a++) {
      const x = -1.5 + (a + 0.5) * w;
      if (i === 1 && a === 3) {
        cut.push([x, 0, 0.15]);
        wellAt(g, x, 0, 0.165, 0.02, -0.42, K.mossy, [0.5, 0.48, 0.42], q);
        slab(x, 1);
        continue;
      }
      if (i === 2 && a === 1) {
        cut.push([x, 0, 0.225]);
        wellAt(g, x, 0, 0.235, 0.004, -0.45, K.mossy, [0.5, 0.48, 0.42], q);
        g.mat(K.concrete, [0.4, 0.38, 0.34], 0.7);
        for (const s of [-1, 1]) g.box(-1.5 + w, 0, s * D - (s > 0 ? 0.03 : 0), -1.5 + 2 * w, 0.022, s * D + (s > 0 ? 0 : 0.03), 'd');
        g.mat(K.bark, 0xffffff, 0.6);
        g.tube(
          [
            [x + 0.02, -0.4, 0.03],
            [x, 0.5, 0],
            [x - 0.1, 1.05, -0.04],
            [x - 0.06, 1.48, -0.1],
          ],
          0.02,
          5,
          0.009,
        );
        g.tube(
          [
            [x - 0.04, 0.8, -0.01],
            [x + 0.16, 1.18, 0.05],
            [x + 0.2, 1.42, 0.02],
          ],
          0.01,
          4,
          0.004,
        );
        g.tube(
          [
            [x - 0.09, 1.0, -0.03],
            [x - 0.28, 1.22, 0.06],
          ],
          0.008,
          4,
          0.003,
        );
        g.mat(K.cotton, [0.62, 0.04, 0.03], 0.6);
        g.sheet(
          3,
          2,
          (u, v) => [x - 0.1 + u * 0.3, 1.14 - v * 0.24 - u * 0.08, -0.04 + 0.05 * Math.sin(u * 5), 1, 0.15 + 0.5 * u],
          (u, v) => [u * 0.3, v * 0.24],
          { back: 1 },
        );
        continue;
      }
      if (i === 3 && a === 2) {
        g.mat(K.concrete, [0.55, 0.53, 0.48], 0.7);
        for (const [a0, b0, a1, b1] of [
          [-w / 2, -D, w / 2, -D + 0.06],
          [-w / 2, D - 0.06, w / 2, D],
          [-w / 2, -D + 0.06, -w / 2 + 0.06, D - 0.06],
          [w / 2 - 0.06, -D + 0.06, w / 2, D - 0.06],
        ])
          g.box(x + a0, 0, b0, x + a1, 0.034, b1, 'd');
        g.mat(K.galv, [0.3, 0.26, 0.22], 0.7, 0.6);
        for (let b = 0; b < 9; b++)
          g.box(x - w / 2 + 0.075 + b * 0.054, 0.008, -D + 0.06, x - w / 2 + 0.095 + b * 0.054, 0.03, D - 0.06, 'd');
        g.box(x - w / 2 + 0.06, 0.012, -0.012, x + w / 2 - 0.06, 0.028, 0.012, 'd');
        continue;
      }
      slab(x, 0);
    }
    return { hw: 1.5, hd: D, cut };
  });

  /* ---------- iron in the road, and what was mended. 0 round cover, 1 double telephone cover, 2 and 3 patches of newer asphalt ---------- */
  mk('lid', 4, (g, R, i, q) => {
    if (i === 0) {
      const s = q ? 8 : 20;
      g.mat(K.concrete, [0.42, 0.41, 0.38], 0.7);
      if (q) {
        g.box(-0.44, 0, -0.44, 0.44, 0.008, 0.44, 'd');
      } else {
        const n = 20,
          b = g.v;
        for (let a = 0; a <= n; a++) {
          const t = (a / n) * TAU,
            c = Math.cos(t),
            e = Math.sin(t),
            m = 1 / Math.max(Math.abs(c), Math.abs(e));
          g.vert(e * 0.325, 0.012, c * 0.325, 0, 1, 0, e * 0.325, c * 0.325);
          g.vert(e * 0.46 * m, 0.006, c * 0.46 * m, 0, 1, 0, e * 0.46 * m, c * 0.46 * m);
        }
        for (let a = 0; a < n; a++) {
          const k = b + a * 2;
          g.tri(k, k + 1, k + 3);
          g.tri(k, k + 3, k + 2);
        }
      }
      g.mat(K.galv, [0.2, 0.185, 0.165], 0.75, 0.6);
      g.lathe(
        0,
        0,
        [
          [0.325, 0.004],
          [0.322, 0.016],
          [0.3, 0.016],
          [0.298, 0.01],
          [0.001, 0.012],
        ],
        s,
      );
      if (!q) {
        for (const r of [0.24, 0.15, 0.07])
          g.lathe(
            0,
            0,
            [
              [r + 0.01, 0.011],
              [r + 0.006, 0.018],
              [r - 0.006, 0.018],
              [r - 0.01, 0.011],
            ],
            s,
          );
        for (let a = 0; a < 8; a++) {
          const b = (a / 8) * TAU;
          g.push();
          g.sub(0, 0, 0, b);
          g.box(-0.007, 0.011, 0.08, 0.007, 0.0175, 0.29, 'd');
          g.pop();
        }
      }
      return { hw: 0.46, hd: 0.46 };
    }
    if (i === 1) {
      g.mat(K.concrete, [0.42, 0.41, 0.38], 0.7);
      g.box(-0.74, 0, -0.42, 0.74, 0.006, 0.42, 'd');
      g.mat(K.galv, [0.22, 0.2, 0.18], 0.75, 0.6);
      for (const s of [-1, 1]) {
        g.box(s * 0.335 - 0.325, 0.006, -0.33, s * 0.335 + 0.325, 0.014, 0.33, 'd');
        if (!q) {
          for (let a = 0; a < 6; a++)
            for (let b = 0; b < 6; b++) {
              const x = s * 0.335 - 0.26 + a * 0.104,
                z = -0.26 + b * 0.104,
                e = (a + b) & 1;
              g.push();
              g.sub(x, 0, z, e ? 0.78 : -0.78);
              g.box(-0.034, 0.014, -0.006, 0.034, 0.0185, 0.006, 'd');
              g.pop();
            }
          g.mat(K.rubber, 0x080808, 0.8);
          g.box(s * 0.335 - 0.03, 0.0141, 0.27, s * 0.335 + 0.03, 0.0146, 0.3, 'dlrfb');
          g.mat(K.galv, [0.22, 0.2, 0.18], 0.75, 0.6);
        }
      }
      return { hw: 0.74, hd: 0.42 };
    }
    /* a patch: cut square, rolled a little proud, tar round the edge */ const W = i === 2 ? 0.8 : 1.5,
      D = i === 2 ? 0.7 : 0.55,
      n = q ? 1 : 5,
      ph = R() * 7,
      E = (u, v) => [u * W + 0.035 * Math.sin(v * 9 + ph) * Math.abs(u), v * D + 0.03 * Math.sin(u * 11 + ph) * Math.abs(v)];
    g.mat(K.concrete, [0.27, 0.265, 0.26], 0.85);
    const b = g.v;
    for (let a = 0; a <= n; a++)
      for (let c = 0; c <= n; c++) {
        const u = (a / n) * 2 - 1,
          v = (c / n) * 2 - 1,
          [x, z] = E(u, v),
          e = Math.max(Math.abs(u), Math.abs(v));
        g.vert(x, e > 0.99 ? 0.001 : 0.013 + 0.003 * Math.sin(u * 7 + v * 5), z, e > 0.99 ? u * 0.4 : 0, 1, e > 0.99 ? v * 0.4 : 0, x, z);
      }
    for (let a = 0; a < n; a++)
      for (let c = 0; c < n; c++) {
        const k = b + a * (n + 1) + c;
        g.tri(k, k + 1, k + n + 2);
        g.tri(k, k + n + 2, k + n + 1);
      }
    return { hw: W, hd: D };
  });

  /* ---------- electricity cabinets at the kerb. 0 the broad one with two doors, 1 narrow, its door tied with wire ---------- */
  mk('pillar', 2, (g, R, i, q) => {
    const w = i ? 0.62 : 1.2,
      d = 0.4,
      h = i ? 1.3 : 1.42,
      y = 0.22,
      x = w / 2,
      z = d / 2;
    g.mat(K.concrete, 0xaaa498, 0.6);
    g.box(-x - 0.08, 0, -z - 0.06, x + 0.08, y, z + 0.08, 'd');
    g.slot(K.paint, 1, 0.55, 0.15);
    g.box(-x, y, -z, x, y + h, z, 'd');
    g.box(-x - 0.05, y + h, -z - 0.05, x + 0.05, y + h + 0.05, z + 0.07);
    if (q) return { hw: x + 0.1, hd: z + 0.1, hh: 1.6 };
    g.mat(K.rubber, 0x141414, 0.7);
    for (const s of i ? [0] : [-0.5, 0.5]) {
      const a = s * x - (i ? x : x / 2) + 0.03,
        b = s * x + (i ? x : x / 2) - 0.03;
      g.box(a, y + 0.06, z + 0.0005, a + 0.006, y + h - 0.06, z + 0.003, 'b');
      g.box(b - 0.006, y + 0.06, z + 0.0005, b, y + h - 0.06, z + 0.003, 'b');
      g.box(a, y + h - 0.07, z + 0.0005, b, y + h - 0.064, z + 0.003, 'b');
      for (let k = 0; k < 5; k++)
        g.box((a + b) / 2 - 0.1, y + 0.16 + k * 0.035, z + 0.0005, (a + b) / 2 + 0.1, y + 0.174 + k * 0.035, z + 0.003, 'b');
    }
    g.mat(K.galv, 0xffffff, 0.5, 0.6);
    for (const s of i ? [0.18] : [-0.06, 0.06]) g.box(s - 0.012, y + h * 0.5, z, s + 0.012, y + h * 0.5 + 0.13, z + 0.03, 'b');
    /* the red danger mark: a bolt in a triangle */ {
      const X = i ? 0 : 0.3,
        Y = y + h * 0.72,
        b = g.v;
      g.mat(K.paint, [0.82, 0.6, 0.04], 0.5);
      for (const [u, v] of [
        [-0.13, -0.09],
        [0.13, -0.09],
        [0, 0.14],
      ])
        g.vert(X + u, Y + v, z + 0.004, 0, 0, 1, u, v);
      g.tri(b, b + 1, b + 2);
      g.mat(K.ceramic, [0.02, 0.02, 0.02], 0.5);
      for (const [p0, p1, p2] of [
        [
          [0.028, 0.075],
          [-0.032, -0.005],
          [0.004, -0.002],
        ],
        [
          [-0.028, -0.075],
          [0.034, 0.008],
          [-0.004, 0.004],
        ],
      ]) {
        const c = g.v;
        for (const p of [p0, p1, p2]) g.vert(X + p[0], Y + p[1], z + 0.006, 0, 0, 1, p[0], p[1]);
        g.tri(c, c + 1, c + 2);
        g.tri(c, c + 2, c + 1);
      }
    }
    g.mat(K.rubber, 0x1a1918, 0.5);
    g.tube(
      [
        [x, y + 0.3, -0.05],
        [x + 0.12, y + 0.18, -0.02],
        [x + 0.16, 0.02, 0.02],
      ],
      0.02,
      5,
    );
    g.tube(
      [
        [-x * 0.5, y + h + 0.05, -0.1],
        [-x * 0.5, y + h + 0.5, -0.14],
        [-x * 0.5 + 0.04, y + h + 3.2, -0.2],
      ],
      0.018,
      4,
    );
    if (i) {
      g.mat(K.galv, 0x8a7a66, 0.7, 0.5);
      g.tube(
        [
          [-x - 0.01, y + 0.62, z + 0.012],
          [0, y + 0.6, z + 0.022],
          [x + 0.01, y + 0.63, z + 0.012],
        ],
        0.004,
        3,
      );
    }
    return {
      hw: x + 0.1,
      hd: z + 0.1,
      hh: 1.6,
      sg: i
        ? [[-0.1, 0.72, z + 0.006, 0.15, 0, 0, 0.19, 7, 1]]
        : [
            [-0.32, 1.02, z + 0.006, 0.17, 0, 0, 0.215, 3, 1],
            [0.02, 1.0, z + 0.007, 0.17, 0, 0, 0.215, 3, 1],
          ],
    };
  });

  return T;
}
function garlandFar(g) {
  g.mat(K.flower, 0xf0b020, 0.6);
  g.box(-0.42, 1.82, 0.07, 0.42, 2.1, 0.1, 'b');
}
