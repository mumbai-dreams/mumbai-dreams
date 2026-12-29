/* ============================================================
   09e  MEGH MAHAL FROM NEAR: hall with chandeliers, stone peacocks, garage with cars, rails, furniture and flowers in the gardens, fountain,
        gate, the bars and eyes of the lattice. Built in slices when somebody comes within a few hundred metres (see twNear)
   ============================================================ */
const TWF = { R0: 330, R1: 380, m: [], on: false, gen: null, done: false, cars: null };
/* a stone peacock with inlaid eyes, facing +z, about 3.2 m high */
function twPeacock(g, s = 1) {
  const S = (x, y, z) => [x * s, y * s, z * s],
    st = (k = 1) => g.mat(K.sandstone, [0.95 * k, 0.9 * k, 0.8 * k], 0.5),
    sc = (x, y, z, a, b, c, rx, n, m) => {
      g.mtx(
        new M4().compose(
          new V3(...S(x, y, z)),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)),
          new V3(a * s, b * s, c * s),
        ),
      );
      g.ball(0, 0, 0, 1, 1, n, m, null, -0.999);
      g.mtx(null);
    };
  st();
  sc(0, 1.42, 0, 0.4, 0.46, 0.86, -0.22, 16, 9);
  g.tube(
    [S(0, 1.55, 0.42), S(0, 1.8, 0.74), S(0, 2.12, 0.9), S(0, 2.46, 0.86), S(0, 2.74, 0.74), S(0, 2.94, 0.8)],
    0.27 * s,
    10,
    0.115 * s,
  );
  sc(0, 2.98, 0.86, 0.135, 0.135, 0.18, 0.1, 10, 6);
  g.tube([S(0, 2.97, 0.98), S(0, 2.93, 1.24)], 0.055 * s, 6, 0.008 * s);
  for (const q of [-1, 1]) {
    g.tube([S(q * 0.17, 1.12, 0.1), S(q * 0.18, 0.62, 0.16), S(q * 0.19, 0.02, 0.1)], 0.075 * s, 7, 0.05 * s);
    for (const a of [-0.35, 0, 0.35])
      g.tube([S(q * 0.19, 0.05, 0.12), S(q * 0.19 + Math.sin(a) * 0.26, 0.03, 0.12 + Math.cos(a) * 0.28)], 0.035 * s, 5, 0.015 * s);
    st(0.93);
    sc(q * 0.36, 1.5, -0.1, 0.1, 0.32, 0.7, -0.3, 10, 6);
    for (let i = 0; i < 4; i++)
      g.tube(
        [S(q * 0.45, 1.66 - i * 0.09, 0.3 - i * 0.06), S(q * 0.47, 1.5 - i * 0.09, -0.35), S(q * 0.38, 1.3 - i * 0.07, -0.78)],
        0.03 * s,
        5,
        0.012 * s,
      );
    st();
  }
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.24,
      P = [S(0, 3.08, 0.84), S(Math.sin(a) * 0.2, 3.28, 0.74), S(Math.sin(a) * 0.36, 3.46, 0.6)];
    g.mat(K.brass, 0xd8a848, 0.4, 0.85);
    g.tube(P, 0.012 * s, 4);
    g.ball(P[2][0], P[2][1], P[2][2], 0.045 * s, 0.055 * s, 6, 3, null, -0.9);
  }
  /* the train: folded, long, down over the edge of the plinth */ st(0.98);
  const T = (u, v) => {
    const w = 0.34 + 1.02 * Math.pow(v, 0.75),
      a = (u - 0.5) * 2,
      y = 1.62 - 1.05 * Math.pow(v, 1.25) - 0.62 * smooth(0.62, 1, v) + 0.1 * Math.sin(v * PI) - 0.3 * a * a * w,
      z = -0.5 - 2.75 * v,
      f = Math.cos((a * 11 * PI) / 2) * 0.025;
    return [a * w * s, (y + f) * s, z * s, 0.82 + 0.22 * Math.abs(Math.cos((a * 11 * PI) / 2))];
  };
  g.sheet(22, 14, T, (u, v) => [u * 2 * s, v * 3 * s], { back: 1, cr: 0.4 });
  for (let r = 0; r < 6; r++)
    for (let i = 0, n = 5 + r; i < n; i++) {
      const v = 0.18 + r * 0.145,
        u = (i + 0.5 + (r & 1) * 0.25) / (n + 0.5),
        p = T(u, v);
      g.mat(K.brass, 0xd8a848, 0.4, 0.85);
      g.push();
      g.sub(p[0], p[1], p[2], 0);
      g.mtx(new M4().makeRotationX(-0.42 - 0.5 * v));
      const q = (0.055 + 0.025 * v) * s;
      g.lathe(
        0,
        0,
        [
          [q * 1.5, 0.004 * s],
          [q * 1.35, 0.034 * s],
          [q, 0.036 * s],
        ],
        9,
      );
      g.mat(K.ceramic, TTEAL, 0.3, 0, 0.012);
      g.lathe(
        0,
        0,
        [
          [q, 0.034 * s],
          [q * 0.5, 0.046 * s],
          [0.001, 0.05 * s],
        ],
        9,
      );
      g.mtx(null);
      g.pop();
    }
}
/* brass hoops hung with drops of glass */
function twChandelier(g, x, y, z, R, top) {
  g.mat(K.brass, 0xe0b050, 0.35, 0.9);
  g.tube(
    [
      [x, top, z],
      [x, y - R * 0.9, z],
    ],
    0.03,
    5,
  );
  const T = [
    [1, 0],
    [0.74, -0.42],
    [0.46, -0.8],
    [0.22, -1.12],
  ];
  for (const [r, d] of T) {
    const P = [],
      n = 22;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      P.push([x + Math.sin(a) * R * r, y + d * R, z + Math.cos(a) * R * r]);
    }
    g.mat(K.brass, 0xe0b050, 0.35, 0.9);
    g.tube(P, 0.028 * R, 4);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + d;
      g.tube(
        [
          [x, y + d * R + 0.32 * R, z],
          [x + Math.sin(a) * R * r, y + d * R, z + Math.cos(a) * R * r],
        ],
        0.015 * R,
        3,
      );
    }
    g.mat(K.ceramic, 0xffe6bc, 0.12, 0, 0.42);
    const m = Math.max(6, Math.round(26 * r)),
      h = 0.2 * R,
      w = 0.042 * R;
    for (let i = 0; i < m; i++) {
      const a = (i / m) * TAU,
        X = x + Math.sin(a) * R * r,
        Z = z + Math.cos(a) * R * r,
        Y = y + d * R - 0.03 * R,
        b = g.v;
      g.vert(X, Y, Z, 0, 1, 0, 0, 0);
      for (let k = 0; k < 4; k++) {
        const q = (k / 4) * TAU;
        g.vert(X + Math.sin(q) * w, Y - h * 0.55, Z + Math.cos(q) * w, Math.sin(q), 0, Math.cos(q), k, 0.5);
      }
      g.vert(X, Y - h, Z, 0, -1, 0, 0, 1);
      for (let k = 0; k < 4; k++) {
        const e = b + 1 + k,
          f = b + 1 + ((k + 1) % 4);
        g.tri(b, e, f);
        g.tri(b + 5, f, e);
      }
    }
  }
  g.mat(K.ceramic, 0xffe0a8, 0.3, 0, 0.6);
  g.ball(x, y - 1.2 * R, z, 0.12 * R, 0.16 * R, 8, 4, null, -0.95);
}
const twPot = (g, x, y, z, r, h, c = 0xf0e8d8) => {
  g.mat(K.stone, c, 0.4);
  g.lathe(
    x,
    z,
    [
      [r * 0.62, y],
      [r * 0.66, y + h * 0.08],
      [r * 0.9, y + h * 0.45],
      [r, y + h * 0.8],
      [r * 1.12, y + h * 0.9],
      [r * 1.12, y + h],
      [r * 0.94, y + h],
      [r * 0.9, y + h * 0.9],
      [0.01, y + h * 0.9],
    ],
    14,
  );
};
const twBush = (g, x, y, z, r, h, R, flower) => {
  const b = g.v,
    NL = TWF.nl;
  /* real leaves stand out of the round heart of it */ if (NL)
    for (let i = 0; i < 5; i++) {
      const a = R() * TAU,
        e = R.r(-0.15, 1.3),
        q = R.r(0.72, 1.02);
      NL.card(
        [x + Math.cos(a) * Math.cos(e) * r * q, y + Math.sin(e) * h * q, z + Math.sin(a) * Math.cos(e) * r * q],
        [x, y - h * 0.4, z],
        r * R.r(0.55, 0.8),
        R,
        i % 2 === 0,
        0.4,
      );
    }
  g.mat(K.veg, [R.r(0.34, 0.47), R.r(0.48, 0.62), R.r(0.27, 0.37)], 0.75);
  g.ball(x, y, z, r, h, 8, 4, VEG.greens, -0.45, R() * 6);
  twTuft(g, b, x, y, z, 0.28);
  if (flower) twBloom(g, x, y, z, r * 0.98, h, flower, 7, R);
};
const twBloom = (g, x, y, z, r, h, c, n, R) => {
  g.mat(K.flower, c, 0.6);
  for (let i = 0; i < n; i++) {
    const a = R() * TAU,
      e = R.r(-0.1, 1.2),
      q = R.r(0.055, 0.1);
    g.lathe(
      x + Math.cos(e) * Math.cos(a) * r,
      z + Math.cos(e) * Math.sin(a) * r,
      [
        [q, y + Math.sin(e) * h * 0.96],
        [0.004, y + Math.sin(e) * h * 0.96 + q * 0.8],
      ],
      5,
    );
  }
};
const BOUGAIN = [0xd8327e, 0xe85a9c, 0xf08a3a, 0xf4e6ee, 0xc2247a];
/* a lantern on a low post */
const twLamp = (g, x, y, z, h = 0.7) => {
  g.mat(K.metal, [0.2, 0.12, 0.06], 0.4, 0.85);
  g.lathe(
    x,
    z,
    [
      [0.11, y],
      [0.11, y + 0.05],
      [0.05, y + 0.08],
      [0.045, y + h - 0.2],
      [0.1, y + h - 0.18],
    ],
    8,
  );
  g.mat(K.ceramic, 0xffc878, 0.4, 0, 0.5);
  g.lathe(
    x,
    z,
    [
      [0.075, y + h - 0.18],
      [0.085, y + h - 0.02],
    ],
    8,
  );
  g.mat(K.metal, [0.2, 0.12, 0.06], 0.4, 0.85);
  g.lathe(
    x,
    z,
    [
      [0.13, y + h - 0.02],
      [0.1, y + h + 0.03],
      [0.01, y + h + 0.08],
    ],
    8,
  );
};
const twSeat = (g, x, y, z, yaw, w, c) => {
  g.push();
  g.sub(x, y, z, yaw);
  g.mat(K.timber, 0xa8784a, 0.5);
  g.box(-w / 2, 0.12, -0.42, w / 2, 0.24, 0.42);
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.bx(a * (w / 2 - 0.08), 0, b * 0.34, 0.07, 0.13, 0.07, 'td');
  g.mat(K.canvas, c, 0.7);
  g.box(-w / 2 + 0.03, 0.24, -0.3, w / 2 - 0.03, 0.42, 0.44, 'd');
  g.box(-w / 2 + 0.03, 0.3, -0.46, w / 2 - 0.03, 0.82, -0.26, 'd');
  for (const a of [-1, 1]) g.box(a * (w / 2 - 0.1) - 0.09, 0.3, -0.4, a * (w / 2 - 0.1) + 0.09, 0.6, 0.42, 'd');
  g.pop();
};
/* a door of the guests' lift, with a small lit arrow */
const twLift = (g, x, y, z, up) => {
  g.push();
  g.sub(x, y, z, 0);
  g.mat(K.metal, [0.22, 0.125, 0.058], 0.34, 0.85);
  for (const s of [-1, 1]) g.box(s * 0.87 - 0.11, 0, 0, s * 0.87 + 0.11, 2.5, 0.16, 'bd');
  g.box(-1.06, 2.5, 0, 1.06, 2.78, 0.2, 'b');
  g.mat(K.brass, 0xd6a24a, 0.35, 0.9);
  for (const s of [-1, 1]) g.box(s < 0 ? -0.76 : 0.008, 0.02, 0, s < 0 ? -0.008 : 0.76, 2.5, 0.05, 'bd');
  for (const s of [-1, 1]) {
    g.push();
    g.sub(s * 0.38, 1.45, 0.055, 0);
    twEye(g, 0.24, 14);
    g.pop();
  }
  g.mat(K.ceramic, 0xbff5d8, 0.4, 0, 0.8);
  const a = up ? 1 : -1;
  const v = [
    [-0.13, 2.64 - a * 0.07, 0.205],
    [0.13, 2.64 - a * 0.07, 0.205],
    [0, 2.64 + a * 0.08, 0.205],
  ];
  g.tri(...(up ? v : [v[1], v[0], v[2]]).map(q => g.vert(q[0], q[1], q[2], 0, 0, 1, 0, 0)));
  g.mat(K.ceramic, 0xffd9a0, 0.5, 0, 0.6);
  g.box(-0.7, 2.8, 0.02, 0.7, 2.84, 0.12, 'bt');
  g.pop();
};
/* the bars of the wound lattice, and an eye of a peacock's feather on every other crossing */
function* twSariFine(g) {
  const T = twRibSteps(2.35),
    n = T.length - 1,
    M = 5,
    P = (i, j, o = 0) => {
      const q = twRib(T[clamp(i, 0, n)], (j / M) * 2 - 1, o);
      return [q[0], q[1], q[2]];
    };
  for (let i = 0; i < n; i++) {
    g.mat(K.metal, [0.36, 0.2, 0.085], 0.3, 0.9);
    for (let j = 0; j < M; j++) {
      g.tube([P(i, j), P(i + 1, j + 1)], 0.085, 3);
      g.tube([P(i, j + 1, 0.12), P(i + 1, j, 0.12)], 0.085, 3);
    }
    if (i)
      for (let j = 0; j < M; j++) {
        if ((i + j) % 2) continue;
        const q = twRib((T[i] + T[i - 1]) / 2, ((j + 0.5) / M) * 2 - 1, 0.16),
          a = Math.atan2(q[3], q[4]),
          r = 0.4 * Math.min(1, Math.max(0.35, smooth(0, 0.12, T[i]) * smooth(0, 0.1, 1 - T[i]) * 1.2));
        g.push();
        g.sub(q[0], q[1], q[2], a);
        twEye(g, r, 10);
        g.pop();
      }
    if (i % 10 === 9) yield 0;
  }
}
function* twFine(add) {
  const R = RNG(4177);
  TWF.nl = new LB();
  const at = g => g.at(TWR.x, CURB, TWR.z, TWR.yaw),
    mk = n => at(new GB(n));
  let g = mk(60000);
  const G = mk(4000),
    bronze = (k = 1) => g.mat(K.metal, [0.155 * k, 0.085 * k, 0.04 * k], 0.34, 0.85),
    stone = (c = TSTONE, r = 0.5) => g.mat(K.stone, c, r),
    warm = (em, c = TGOLD) => g.mat(K.ceramic, c, 0.5, 0, em);
  G.mat(0, 0xffffff, 0.5);
  /* ---- hall ---- */
  {
    const y = 0.97;
    g.mat(K.stone, 0xf8f2e6, 0.13);
    g.quad([-8, y, 12], [18, y, 12], [18, y, -10.2], [-8, y, -10.2]);
    for (const [x, r] of [
      [-2.6, 2.3],
      [5, 3.2],
      [12.6, 2.3],
    ]) {
      g.mat(K.stone, 0x5a2f24, 0.12);
      g.lathe(
        x,
        1,
        [
          [r, y + 0.006],
          [r - 0.5, y + 0.006],
        ],
        40,
      );
      g.mat(K.brass, 0xe0b050, 0.25, 0.95);
      g.lathe(
        x,
        1,
        [
          [r + 0.06, y + 0.008],
          [r, y + 0.008],
        ],
        40,
      );
      g.lathe(
        x,
        1,
        [
          [r - 0.5, y + 0.008],
          [r - 0.56, y + 0.008],
        ],
        40,
      );
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU,
          s = Math.sin(a),
          c = Math.cos(a),
          q = r - 0.62;
        g.quad(
          [x + s * 0.2 - c * 0.05, y + 0.008, 1 + c * 0.2 + s * 0.05],
          [x + s * 0.2 + c * 0.05, y + 0.008, 1 + c * 0.2 - s * 0.05],
          [x + s * q, y + 0.008, 1 + c * q],
          [x + s * q * 0.999, y + 0.008, 1 + c * q * 0.999],
        );
      }
    }
    twChandelier(g, -2.6, 8.7, 1, 1.35, 11);
    twChandelier(g, 5, 8.5, 1, 1.9, 11);
    twChandelier(g, 12.6, 8.7, 1, 1.35, 11);
    yield 0;
    /* the wall at the back: a fan of feathers in gold on dark stone */ g.mat(K.stone, 0x2c4a4c, 0.35, 0, 0.006);
    g.box(-2, y, -5.4, 12, 9.9, -5.0, 'd');
    g.mat(K.brass, 0xe8b850, 0.3, 0.9);
    g.box(-2.08, 9.9, -5.46, 12.08, 10.02, -4.92);
    for (let i = 0; i < 15; i++) {
      const a = ((i / 14) * 2 - 1) * 1.36,
        l = 7.4 - 1.1 * Math.abs(i / 7 - 1),
        P = [];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6,
          q = a * (0.7 + 0.3 * t);
        P.push([5 + Math.sin(q) * (1 + l * t), y + 0.9 + Math.cos(q) * (1 + l * t) * 0.98, -4.94]);
      }
      g.mat(K.brass, 0xe8b850, 0.3, 0.9, 0.008);
      g.tube(P, 0.045, 4);
      const e = P[6];
      g.push();
      g.sub(e[0], e[1], -4.9, 0);
      twEye(g, 0.44, 14);
      g.pop();
      for (let k = 2; k < 6; k++)
        for (const s of [-1, 1]) {
          const p = P[k],
            q = a + s * 0.5;
          g.mat(K.brass, 0xd0a040, 0.35, 0.9, 0.006);
          g.tube([p, [p[0] + Math.sin(q) * 0.62, p[1] + Math.cos(q) * 0.62, p[2]]], 0.018, 3);
        }
    }
    yield 0;
    /* two flights of stairs to a gallery */ for (const s of [-1, 1]) {
      const X = 5 + s * 9.6;
      for (let i = 0; i < 22; i++) {
        if (i % 6 === 5) yield 0;
        const h = y + (i + 1) * 0.192,
          z = -1.2 - i * 0.305;
        stone(0xf4ecdc, 0.3);
        g.box(X - 1.15, h - 0.24, z - 0.305, X + 1.15, h, z, 'b');
        if (i % 2 === 0) {
          g.mat(K.brass, 0xe0b050, 0.35, 0.9);
          for (const e of [-1.08, 1.08])
            g.tube(
              [
                [X + e, h, z - 0.15],
                [X + e, h + 0.92, z - 0.15],
              ],
              0.016,
              4,
            );
        }
      }
      g.mat(K.brass, 0xe0b050, 0.35, 0.9);
      for (const e of [-1.08, 1.08])
        g.tube(
          [
            [X + e, y + 1.1, -1.2],
            [X + e, y + 5.3, -7.9],
          ],
          0.03,
          5,
        );
      g.mat(K.canvas, [0.42, 0.03, 0.05], 0.9);
      for (let i = 0; i < 22; i++) {
        const h = y + (i + 1) * 0.192 + 0.006,
          z = -1.2 - i * 0.305;
        g.quad([X - 0.75, h, z], [X + 0.75, h, z], [X + 0.75, h, z - 0.305], [X - 0.75, h, z - 0.305]);
      }
    }
    stone(0xf4ecdc, 0.35);
    g.box(-7.6, 5.0, -10.1, 17.6, 5.2, -7.9);
    g.mat(K.brass, 0xe0b050, 0.35, 0.9);
    g.tube(
      [
        [-7.5, 6.15, -8.0],
        [17.5, 6.15, -8.0],
      ],
      0.035,
      6,
    );
    yield 0;
    for (let i = 0; i < 64; i++)
      g.tube(
        [
          [-7.4 + i * 0.395, 5.2, -8.0],
          [-7.4 + i * 0.395, 6.13, -8.0],
        ],
        0.013,
        3,
      );
    warm(0.5, 0xffd8a0);
    for (const x of [-6.5, -3, 0.5, 9.5, 13, 16.5]) g.ball(x, 3.2, -9.9, 0.16, 0.24, 8, 4, null, -0.9);
    yield 0;
    for (const [x, z, a] of [
      [-4.6, 6.4, 0],
      [-1.2, 6.4, 0],
      [10.6, 6.4, 0],
      [14.6, 6.4, 0],
      [-4.6, 9.4, PI],
      [14.6, 9.4, PI],
      [15.8, -2, -PI / 2],
    ])
      twSeat(g, x, y, z, a, 2.5, [0.62, 0.16, 0.14]);
    g.mat(K.stone, 0x3a2a22, 0.12);
    for (const x of [-2.9, 12.6]) g.box(x - 0.6, y + 0.38, 7.4, x + 0.6, y + 0.44, 8.4);
    for (const [x, z] of [
      [-7.2, 11],
      [17.2, 11],
      [1.6, -7.2],
      [8.4, -7.2],
      [17.2, -6],
    ]) {
      twPot(g, x, y, z, 0.42, 1.1, 0x2f6f74);
      twBush(g, x, y + 1.7, z, 0.75, 0.95, R, BOUGAIN[3]);
    }
    g.mat(K.timber, 0x8a5a34, 0.35);
    g.box(12.6, y, -4.2, 16.4, y + 1.05, -3.4);
    g.mat(K.stone, 0xf8f2e6, 0.15);
    g.box(12.5, y + 1.05, -4.3, 16.5, y + 1.12, -3.3);
  }
  yield 0;
  /* ---- glass front of the hall: bronze posts, doors, canopy over the steps ---- */
  bronze(1.4);
  for (let i = 0; i <= 13; i++) {
    const x = -8 + i * 2;
    g.box(x - 0.05, 0.95, 11.86, x + 0.05, 11, 12.16, 'td');
  }
  for (let i = 1; i <= 11; i++) g.box(17.86, 0.95, 12 - i * 2 - 0.05, 18.16, 11, 12 - i * 2 + 0.05, 'td');
  for (const y of [4.1, 7.6]) {
    g.box(-8, y, 11.9, 18, y + 0.1, 12.1, 'b');
    g.box(17.9, y, -10.2, 18.1, y + 0.1, 12, 'l');
  }
  g.mat(K.brass, 0xdca648, 0.3, 0.9);
  for (const x of [4, 6])
    for (const s of [-1, 1]) {
      g.box(x + s * 0.9 - 0.05, 0.97, 12.0, x + s * 0.9 + 0.05, 4.1, 12.2, 'd');
      g.tube(
        [
          [x + s * 0.16, 1.5, 12.3],
          [x + s * 0.16, 3.0, 12.3],
        ],
        0.03,
        6,
      );
    }
  {
    const y = 7.0,
      z0 = 14.4,
      z1 = 21.2;
    bronze(1.5);
    for (let i = 0; i <= 10; i++) {
      const u = (i / 10) * 2 - 1,
        x = 4.5 + u * 5.8,
        P = [];
      for (let k = 0; k <= 7; k++) {
        const t = k / 7;
        P.push([
          4.5 + u * (5.0 + 1.3 * t),
          y + 1.5 - 1.7 * (1 - t) * (1 - t) * 0.2 + 0.55 * Math.sin(t * PI) - 1.0 * u * u * t,
          lerp(12.2, z1 - 1.6 * u * u, t),
        ]);
      }
      void x;
      g.tube(P, 0.075, 5, 0.045);
    }
    for (const t of [0.25, 0.5, 0.75, 1]) {
      const L = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 6 - 1;
        L.push([
          4.5 + u * (5.0 + 1.3 * t),
          y + 1.5 - 0.34 * (1 - t) * (1 - t) + 0.55 * Math.sin(t * PI) - u * u * t,
          lerp(12.2, z1 - 1.6 * u * u, t),
        ]);
      }
      g.tube(L, 0.05, 4);
    }
    G.sheet(
      10,
      6,
      (u, v) => {
        const a = u * 2 - 1,
          t = v;
        return [
          4.5 + a * (5.0 + 1.3 * t),
          y + 1.55 - 0.34 * (1 - t) * (1 - t) + 0.55 * Math.sin(t * PI) - a * a * t,
          lerp(12.2, z1 - 1.6 * a * a, t),
        ];
      },
      (u, v) => [u * 10, v * 9],
    );
    for (const s of [-1, 1]) twLotus(g, 4.5 + s * 5.5, 0.1, z0 + 5.0, 7.2, 0.26, 8);
    warm(0.6, 0xffd8a0);
    for (const s of [-0.6, 0, 0.6]) g.ball(4.5 + s * 5.4, 7.55, 17.4, 0.13, 0.13, 7, 4, null, -0.95);
  }
  /* carpet, vases, the two birds */ g.mat(K.canvas, [0.42, 0.03, 0.05], 0.9);
  g.quad([3.2, 0.985, 12], [6.8, 0.985, 12], [6.8, 0.985, 4.4], [3.2, 0.985, 4.4]);
  for (let i = 0; i < 5; i++) {
    const h = 0.95 - i * 0.16;
    g.box(3.2, h - 0.16, 12.9 + (i - 1) * 0.42, 6.8, h + 0.008, 12.9 + i * 0.42 + 0.012, 'bdlr');
  }
  g.quad([3.2, 0.05, 21], [6.8, 0.05, 21], [6.8, 0.05, 14.6], [3.2, 0.05, 14.6]);
  for (const s of [-1, 1]) {
    g.push();
    g.sub(4.5 + s * 9.2, 0, 17.2, -s * 0.3);
    stone(0xe2d4ba, 0.45);
    g.box(-1.25, 0, -1.7, 1.25, 0.28, 1.5, 'd');
    g.box(-1.05, 0.28, -1.5, 1.05, 1.15, 1.3, 'd');
    g.box(-1.2, 1.15, -1.65, 1.2, 1.35, 1.45);
    g.mat(K.brass, 0xdca648, 0.35, 0.9);
    g.box(-1.06, 0.62, -1.51, 1.06, 0.68, 1.31, 'td');
    g.sub(0, 1.35, 0.35, 0);
    twPeacock(g, 1.12);
    g.pop();
    yield 0;
  }
  for (const x of [-3.2, 12.4]) {
    twPot(g, x, 0.05, 15.0, 0.55, 1.2);
    twBush(g, x, 1.95, 15.0, 0.8, 1.0, R, BOUGAIN[0]);
  }
  add(g, 'hall');
  g = mk(60000);
  yield 0;
  /* ---- the door of the car lift ---- */ {
    bronze(1.6);
    for (const x of [-16.35, -10.45]) g.box(x - 0.16, 0, 13, x + 0.16, 4.75, 13.28, 'bd');
    g.box(-16.5, 4.6, 13, -10.3, 4.95, 13.34, 'b');
    warm(0.7, 0xffe2b8);
    g.box(-15.9, 4.56, 13.02, -10.9, 4.6, 13.2, 't');
    g.mat(K.paint, 0xe8c040, 0.6);
    for (const x of [-16.7, -10.1])
      g.lathe(
        x,
        14.6,
        [
          [0.13, 0],
          [0.13, 0.85],
          [0.02, 0.92],
        ],
        8,
      );
    /* a cloud and rays in low relief over it */ stone(0xf6efe0, 0.45);
    for (let i = 0; i < 9; i++) {
      const a = ((i / 8) * 2 - 1) * 1.2;
      g.tube(
        [
          [-13.4 + Math.sin(a) * 1.2, 5.9 + Math.cos(a) * 1.2, 13.06],
          [-13.4 + Math.sin(a) * 4.0, 5.9 + Math.cos(a) * 4.0, 13.06],
        ],
        0.07,
        4,
        0.03,
      );
    }
    for (const [x, y, r] of [
      [-15, 6.0, 0.55],
      [-14.1, 6.35, 0.75],
      [-13.0, 6.45, 0.85],
      [-12.0, 6.2, 0.65],
      [-11.4, 5.95, 0.45],
    ]) {
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, y, 13.0));
      g.lathe(
        0,
        0,
        [
          [r, 0],
          [r * 0.9, 0.16],
          [r * 0.5, 0.24],
          [0.01, 0.26],
        ],
        16,
      );
      g.mtx(null);
      g.pop();
    }
  }
  /* ---- garage: turntables, ceiling lights, posts, a dark wall with lines of light ---- */ {
    const v = TV_.garage;
    for (let f = 0; f < 4; f++) {
      const y = v.y0 + f * 4 + 0.03;
      for (let i = 0; i < 4; i++) {
        const x = -13.2 + i * 8.8;
        g.mat(K.metal, 0xb8bcc0, 0.22, 0.9);
        g.lathe(
          x,
          9.2,
          [
            [3.0, y + 0.05],
            [2.88, y + 0.07],
            [2.88, y + 0.02],
          ],
          34,
        );
        g.mat(K.stone, 0x2a2a2c, 0.15);
        g.lathe(
          x,
          9.2,
          [
            [2.88, y + 0.05],
            [0.01, y + 0.05],
          ],
          28,
        );
        warm(0.42, 0xfff2e0);
        g.lathe(
          x,
          9.2,
          [
            [1.5, y + 3.4],
            [1.62, y + 3.4],
          ],
          28,
        );
      }
      warm(0.5, 0xffd0a0);
      for (const h of [0.5, 1.7, 2.9]) g.box(-18, y + h, -4.6, 18, y + h + 0.05, -4.57, 'btdlr');
      bronze(1.2);
      for (let i = 0; i < 5; i++) {
        const x = -17.6 + i * 8.8;
        g.cyl(x, y, 12.6, 0.2, y + 3.6, 0.2, 10, false);
        g.cyl(x, y, 4.4, 0.24, y + 3.6, 0.24, 10, false);
      }
    }
    bronze(1.3);
    for (let i = 0; i < 19; i++) {
      const x = -14.4 + i * 1.6;
      g.box(x - 0.035, v.y0 + 0.16, 14.5, x + 0.035, v.y1 - 0.34, 14.68, 'btd');
    }
  }
  yield 0;
  /* ---- closed storeys: posts, rails, screens ---- */
  for (const k of ['A', 'B', 'C']) {
    const v = TV_[k],
      bay = { A: 3.3, B: 2.9, C: 2.6 }[k],
      Q = twO(v),
      L = Q[Q.length - 1][4],
      n = Math.round(L / bay),
      fh = (v.y1 - v.y0) / v.nf,
      P = s => {
        let i = 0;
        while (i < Q.length - 2 && Q[i + 1][4] < s) i++;
        const a = Q[i],
          b = Q[i + 1],
          t = (s - a[4]) / (b[4] - a[4] || 1);
        return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
      };
    for (let i = 0; i < n; i++) {
      if (i % 5 === 4) yield 0;
      const p = P((i / n) * L),
        a = Math.atan2(p[2], p[3]);
      g.push();
      g.sub(p[0], 0, p[1], a);
      if (k === 'A') {
        bronze(1.5);
        g.box(-0.045, v.y0 + 0.1, 0, 0.045, v.y1 - 0.3, 0.26, 'btd');
      } else if (k === 'B') {
        stone(0xf4ecdc, 0.5);
        g.box(-0.14, v.y0 + 0.1, 0, 0.14, v.y1 - 0.3, 0.3, 'btd');
      } else {
        bronze(1.5);
        g.box(-0.035, v.y0 + 0.1, 0, 0.035, v.y1 - 0.3, 0.34, 'btd');
        if (i % 3 === 1)
          for (let f = 0; f < v.nf; f++) {
            /* pierced screens */ const w = L / n,
              y0 = v.y0 + f * fh + 0.2,
              y1 = y0 + fh - 0.8;
            g.mat(K.metal, [0.36, 0.2, 0.085], 0.32, 0.9);
            const m = 5;
            for (let q = 0; q < m; q++) {
              const h0 = lerp(y0, y1, q / m),
                h1 = lerp(y0, y1, (q + 1) / m);
              for (const [a0, a1] of [
                [0, w / 2],
                [w / 2, w],
                [w / 2, 0],
                [w, w / 2],
              ])
                g.tube(
                  [
                    [a0, h0, 0.32],
                    [a1, h1, 0.32],
                  ],
                  0.028,
                  3,
                );
            }
          }
      }
      g.pop();
    }
    /* balconies of glass between the leaves of B, with a rail and flowers */ if (k === 'B')
      for (let f = 1; f < v.nf; f += 2) {
        const y = v.y0 + f * fh + 0.14;
        twBand(G, Q, 1.08, y, 1.08, y + 1.02);
        g.mat(K.brass, 0xd8a848, 0.35, 0.9);
        twBand(g, Q, 1.12, y + 1.02, 1.12, y + 1.09);
        twBand(g, Q, 1.12, y + 1.09, 1.03, y + 1.09);
        twBand(g, Q, 1.03, y + 1.02, 1.03, y + 1.09, true);
        for (let i = 0; i < 12; i++) {
          const s = R() * L,
            p = P(s);
          if (R.b(0.6)) {
            twPot(g, p[0] + p[2] * 0.72, y, p[1] + p[3] * 0.72, 0.24, 0.42, [0xb86a44, 0x2f6f74, 0xefe6d4][i % 3]);
            twBush(g, p[0] + p[2] * 0.72, y + 0.72, p[1] + p[3] * 0.72, 0.36, 0.46, R, R.p(BOUGAIN));
          }
        }
      }
    yield 0;
  }
  add(g, 'storeys');
  g = mk(60000);
  yield 0;
  /* ---- the gardens: paths, lamps, seats, a swing, loungers, a pergola; flowers over every edge ---- */
  for (const d of TD_) {
    const y = d.y + 0.01,
      cx = d.cx || 0,
      cz = d.cz || 0,
      Q = twRing(d.hw - 0.1, d.hd - 0.1, d.r, { cx, cz, bay: 1.2 }),
      L = Q[Q.length - 1][4],
      IN = twRing(d.hw - 1.4, d.hd - 1.4, Math.max(1, d.r - 1.3), { cx, cz, bay: 2.4 });
    if (d.k !== 'pool') {
      g.mat(K.grass, 0xffffff, 0.9);
      twBand(g, IN, 0, y + 0.03, -2.3, y + 0.03);
    }
    for (let i = 0; i < IN.length - 1; i += 2) {
      const p = IN[i];
      if (d.k === 'pool' && p[0] < -7 && p[1] > 8) continue;
      twLamp(g, p[0] - p[2] * 0.4, y, p[1] - p[3] * 0.4, 0.62);
    }
    let cn = 0;
    for (let s = 0; s < L; s += 0.85) {
      if (++cn % 9 === 0) yield 0;
      let i = 0;
      while (i < Q.length - 2 && Q[i + 1][4] < s) i++;
      const a = Q[i],
        b = Q[i + 1],
        t = (s - a[4]) / (b[4] - a[4] || 1),
        x = lerp(a[0], b[0], t),
        z = lerp(a[1], b[1], t),
        nx = lerp(a[2], b[2], t),
        nz = lerp(a[3], b[3], t);
      if (d.k === 'pool' && x < -7 && z > 9) continue;
      twBush(
        g,
        x - nx * R.r(0.3, 0.7),
        y + R.r(0.75, 1.0),
        z - nz * R.r(0.3, 0.7),
        R.r(0.45, 0.7),
        R.r(0.45, 0.8),
        R,
        R.b(0.45) ? R.p(BOUGAIN) : 0,
      );
      if (R.b(0.5)) {
        const c = R.p(BOUGAIN),
          n = R.i(2, d.k === 'hang' ? 7 : 4);
        for (let q = 0; q < n; q++) twBloom(g, x + nx * 0.35, y - 0.1 - q * 0.5, z + nz * 0.35, 0.28, 0.3, c, 4, R);
      }
    }
    yield 0;
    if (d.k === 'court') {
      twSeat(g, -13.5, y, 3, PI / 2, 2.4, [0.86, 0.8, 0.66]);
      twSeat(g, 13.8, y, 3, -PI / 2, 2.4, [0.86, 0.8, 0.66]);
      /* a swing seat on brass chains */ g.push();
      g.sub(-4.6, y, 9.2, 0.2);
      g.mat(K.timber, 0x9a6a3c, 0.4);
      for (const s of [-1, 1]) {
        g.box(s * 1.5 - 0.09, 0, -0.09, s * 1.5 + 0.09, 2.7, 0.09, 'd');
      }
      g.box(-1.7, 2.7, -0.1, 1.7, 2.92, 0.1);
      g.box(-1.05, 0.52, -0.34, 1.05, 0.6, 0.34);
      g.mat(K.brass, 0xdca648, 0.35, 0.9);
      for (const s of [-1, 1])
        for (const e of [-0.3, 0.3])
          g.tube(
            [
              [s * 0.98, 0.58, e],
              [s * 0.98, 2.7, 0],
            ],
            0.018,
            4,
          );
      g.mat(K.canvas, [0.7, 0.22, 0.16], 0.8);
      g.box(-1.0, 0.6, -0.32, 1.0, 0.72, 0.32, 'd');
      g.pop();
      /* a rill of water */ g.mat(K.ceramic, 0x2f8a98, 0.06, 0, 0.02);
      g.quad([2, y + 0.035, 9.4], [12, y + 0.035, 9.4], [12, y + 0.035, 8.6], [2, y + 0.035, 8.6]);
      stone(0xf4ecdc, 0.4);
      g.box(1.8, y, 9.4, 12.2, y + 0.12, 9.6, 'd');
      g.box(1.8, y, 8.4, 12.2, y + 0.12, 8.6, 'd');
    }
    if (d.k === 'pool') {
      for (let i = 0; i < 4; i++) {
        const x = -20 + i * 2.6,
          z = 7.4;
        g.push();
        g.sub(x, y, z, PI);
        g.mat(K.timber, 0xb88a5a, 0.5);
        g.box(-0.36, 0.18, -0.95, 0.36, 0.26, 0.95);
        for (const e of [-0.8, 0.8]) for (const s of [-0.3, 0.3]) g.bx(s, 0, e, 0.06, 0.18, 0.06, 'td');
        g.mat(K.canvas, 0xf6f0e2, 0.8);
        g.box(-0.33, 0.26, -0.2, 0.33, 0.36, 0.93, 'd');
        g.quad([-0.33, 0.36, -0.2], [0.33, 0.36, -0.2], [0.33, 0.82, -0.92], [-0.33, 0.82, -0.92]);
        g.quad([0.33, 0.26, -0.2], [-0.33, 0.26, -0.2], [-0.33, 0.74, -0.92], [0.33, 0.74, -0.92]);
        g.pop();
      }
      for (const x of [-18.7, -13.5]) {
        g.mat(K.timber, 0xb88a5a, 0.5);
        g.tube(
          [
            [x, y, 6.9],
            [x, y + 2.7, 6.9],
          ],
          0.04,
          6,
        );
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU,
            b = ((i + 1) / 8) * TAU;
          g.mat(K.canvas, i & 1 ? 0xf2a43a : 0xfaf4e6, 0.8);
          g.quad(
            [x + Math.sin(a) * 1.7, y + 2.25, 6.9 + Math.cos(a) * 1.7],
            [x + Math.sin(b) * 1.7, y + 2.25, 6.9 + Math.cos(b) * 1.7],
            [x + Math.sin(b) * 0.03, y + 2.75, 6.9 + Math.cos(b) * 0.03],
            [x + Math.sin(a) * 0.03, y + 2.75, 6.9 + Math.cos(a) * 0.03],
          );
          g.quad(
            [x + Math.sin(b) * 1.7, y + 2.24, 6.9 + Math.cos(b) * 1.7],
            [x + Math.sin(a) * 1.7, y + 2.24, 6.9 + Math.cos(a) * 1.7],
            [x + Math.sin(a) * 0.03, y + 2.74, 6.9 + Math.cos(a) * 0.03],
            [x + Math.sin(b) * 0.03, y + 2.74, 6.9 + Math.cos(b) * 0.03],
          );
        }
      }
      twSeat(g, 5, y, 10.6, PI, 2.4, [0.86, 0.8, 0.66]);
      twSeat(g, 9, y, 6, -PI / 2, 2.4, [0.86, 0.8, 0.66]);
    }
    if (d.k === 'hang') {
      bronze(1.4);
      for (let i = 0; i < 7; i++) {
        const z = -6 + i * 2.0;
        for (const s of [-1, 1])
          g.tube(
            [
              [cx + s * 12.2, y, z],
              [cx + s * 12.2, y + 2.7, z],
              [cx + s * 9.6, y + 3.1, z],
            ],
            0.05,
            5,
          );
      }
      for (const s of [-1, 1])
        for (const [a, b] of [
          [12.2, 2.7],
          [10.9, 2.92],
          [9.6, 3.1],
        ])
          g.tube(
            [
              [cx + s * a, y + b, -6],
              [cx + s * a, y + b, 6],
            ],
            0.035,
            4,
          );
      yield 0;
      for (let i = 0; i < 22; i++) {
        if (i === 11) yield 0;
        const s = R.b() ? 1 : -1,
          z = R.r(-6, 6);
        twBush(g, cx + s * R.r(9.8, 12.2), y + 3.05, z, 0.6, 0.28, R, R.p(BOUGAIN));
      }
    }
    if (d.k === 'shrine') {
      const Y = d.y,
        z = 7.4;
      g.mat(K.brass, 0xe0aa44, 0.3, 0.9);
      for (let i = 0; i < 5; i++) {
        const x = -0.8 + i * 0.4,
          h = Y + 3.55 - Math.abs(i - 2) * 0.32;
        g.tube(
          [
            [x, h + 0.3, z + 0.02],
            [x, h, z + 0.02],
          ],
          0.008,
          3,
        );
        g.lathe(
          x,
          z + 0.02,
          [
            [0.075, h - 0.15],
            [0.06, h - 0.08],
            [0.045, h - 0.02],
            [0.01, h],
          ],
          8,
        );
      }
      for (const s of [-1, 1]) {
        g.lathe(
          s * 1.5,
          z + 0.75,
          [
            [0.16, Y + 0.8],
            [0.05, Y + 0.86],
            [0.035, Y + 1.7],
            [0.13, Y + 1.78],
            [0.13, Y + 1.82],
          ],
          10,
        );
        g.mat(K.ceramic, 0xffb050, 0.4, 0, 0.8);
        g.ball(s * 1.5, Y + 1.92, z + 0.75, 0.05, 0.1, 6, 4, null, -0.9);
        g.mat(K.brass, 0xe0aa44, 0.3, 0.9);
      }
      /* marigolds: strings over the arch and down its sides */ const gar = P => {
          for (let i = 0; i < P.length; i++) {
            g.mat(K.flower, i % 3 ? 0xf59a1c : 0xf2c02a, 0.7);
            g.ball(P[i][0], P[i][1], P[i][2], 0.062, 0.055, 6, 3, null, -0.8, i);
          }
        },
        C = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26,
          a = PI * t;
        C.push([Math.cos(a) * 1.32, Y + 2.55 + Math.sin(a) * 1.45, z + 0.32]);
      }
      gar(C);
      for (const s of [-1, 1]) {
        const D = [];
        for (let i = 0; i < 13; i++) D.push([s * 1.32, Y + 2.5 - i * 0.115, z + 0.32]);
        gar(D);
      }
      for (const s of [-1, 1]) {
        twPot(g, s * 3.4, Y, z + 0.4, 0.42, 0.7);
        twBush(g, s * 3.4, Y + 1.2, z + 0.4, 0.6, 0.7, R, 0xf59a1c);
      }
    }
    if (d.k === 'crown') {
      twBand(G, IN, 0.9, y + 0.6, 0.9, y + 1.5);
      g.mat(K.brass, 0xd8a848, 0.35, 0.9);
      twBand(g, IN, 0.94, y + 1.5, 0.94, y + 1.57);
      twBand(g, IN, 0.94, y + 1.57, 0.86, y + 1.57);
      twBand(g, IN, 0.86, y + 1.5, 0.86, y + 1.57, true);
      twSeat(g, 9.8, y, 5, -PI * 0.75, 2.4, [0.86, 0.8, 0.66]);
      twSeat(g, -7.4, y, 5.6, PI * 0.75, 2.4, [0.86, 0.8, 0.66]);
    }
    if (d.top) {
      twLift(g, -7.1, d.y, -5.6, true);
      twLift(g, 7, d.y, -5.4, false);
    }
    yield 0;
    add(g, 'garden ' + d.k);
    g = mk(40000);
    yield 0;
  }
  /* ---- the ballroom ---- */ {
    const v = TV_.drum;
    for (const [x, z, r] of [
      [-7, 2, 1.7],
      [0.4, 3.2, 2.5],
      [7.6, 2, 1.7],
    ])
      twChandelier(g, x, v.y1 - 3.0, z, r, v.y1 - 0.5);
    g.mat(K.brass, 0xe0b050, 0.3, 0.9, 0.004);
    for (let i = 0; i < 13; i++) {
      const x = -8.6 + i * 1.43;
      g.box(x - 0.05, v.y0 + 0.1, -4.98, x + 0.05, v.y1 - 0.6, -4.9, 'btd');
    }
    g.mat(K.canvas, [0.44, 0.05, 0.07], 0.8);
    const Q = twO(v);
    for (let i = 0; i < Q.length - 1; i += 4) {
      const q = Q[i];
      if (q[1] < -4) continue;
      const a = Math.atan2(q[2], q[3]);
      g.push();
      g.sub(q[0] - q[2] * 0.5, 0, q[1] - q[3] * 0.5, a);
      g.sheet(
        9,
        3,
        (u, w) => [(u - 0.5) * (1.5 - 0.8 * Math.sin(w * PI * 0.8)), lerp(v.y1 - 0.5, v.y0 + 0.1, w), 0.1 * Math.sin(u * 28)],
        (u, w) => [u * 2.2, w * 13],
        { back: 1, cr: 0.7 },
      );
      g.pop();
    }
  }
  yield 0;
  yield* twSariFine(g);
  yield 0;
  /* barbs of the feathers on the roof */ for (const [P, ang] of TWR.fan) {
    g.mat(K.brass, 0xc99a44, 0.4, 0.85);
    for (let k = 0; k < 13; k++) {
      const t = 0.36 + (k / 12) * 0.56,
        m = t * 9,
        j = Math.min(8, Math.floor(m)),
        p = [0, 1, 2].map(c => lerp(P[j][c], P[j + 1][c], m - j)),
        w = 1.45 * Math.sin(smooth(0.2, 1.05, t) * PI * 0.72) + 0.25;
      for (const s of [-1, 1])
        g.tube(
          [
            p,
            [p[0] + (Math.cos(ang) * s * w + Math.sin(ang) * w * 0.85), p[1] + (-Math.sin(ang) * s * w + Math.cos(ang) * w * 0.85), p[2]],
          ],
          0.045,
          3,
          0.02,
        );
    }
  }
  yield 0;
  /* the crown: pad stairs and lounge posts */ bronze(1.4);
  {
    const Q = twRing(9.4, 7.6, 0, { ell: 1, cx: 0.4, cz: -1 });
    for (let i = 0; i < Q.length - 1; i += 2) {
      const q = Q[i];
      g.tube(
        [
          [q[0] + q[2] * 0.06, 145.3, q[1] + q[3] * 0.06],
          [q[0] + q[2] * 0.06, 150.9, q[1] + q[3] * 0.06],
        ],
        0.06,
        4,
      );
    }
  }
  for (const s of [-1, 1]) {
    g.mat(K.brass, 0xd8a848, 0.35, 0.9);
    g.tube(
      [
        [s * 1.8, TPAD.y + 1.05, -7.5],
        [s * 1.8, TPAD.y + 1.05, -6.0],
      ],
      0.03,
      6,
    );
    for (const z of [-7.4, -6.7, -6.05])
      g.tube(
        [
          [s * 1.8, TPAD.y, z],
          [s * 1.8, TPAD.y + 1.05, z],
        ],
        0.022,
        5,
      );
  }
  add(g, 'ballroom, lattice');
  g = mk(40000);
  yield 0;
  /* ---- the ground: fountain, kerbs, clipped hedges, lamps, guard's house, gate posts with lanterns ---- */
  {
    const zc = 25.6;
    stone(0xf2e8d4, 0.4);
    g.lathe(
      0,
      zc,
      [
        [5.0, 0],
        [5.0, 0.55],
        [5.12, 0.6],
        [5.12, 0.74],
        [4.6, 0.74],
        [4.6, 0.3],
      ],
      48,
    );
    g.mat(K.ceramic, 0x1f7f8c, 0.05, 0, 0.012);
    g.lathe(
      0,
      zc,
      [
        [4.6, 0.52],
        [0.01, 0.52],
      ],
      40,
    );
    stone(0xf8f0e0, 0.4);
    g.lathe(
      0,
      zc,
      [
        [1.0, 0.2],
        [0.7, 0.7],
        [0.45, 1.2],
        [0.5, 1.5],
        [1.5, 1.95],
        [2.0, 2.25],
        [2.05, 2.32],
        [1.9, 2.3],
        [0.4, 2.1],
        [0.3, 2.8],
        [0.7, 3.1],
        [1.0, 3.3],
        [0.95, 3.33],
        [0.2, 3.2],
        [0.12, 3.7],
        [0.2, 3.85],
        [0.01, 4.0],
      ],
      28,
    );
    for (const [m, r0, len, up, o] of [
      [12, 1.05, 1.75, 0.85, 0],
      [12, 0.8, 1.15, 1.15, 0.5],
    ])
      for (let i = 0; i < m; i++) {
        const a = ((i + o) / m) * TAU,
          s = Math.sin(a),
          c = Math.cos(a);
        g.mat(K.sandstone, 0xfff2e0, 0.5);
        g.push();
        g.sub(s * r0, 0, zc + c * r0, a);
        g.sheet(
          4,
          5,
          (u, v) => {
            const w = 0.5 * Math.pow(Math.sin((v * 0.93 + 0.07) * PI), 0.65),
              q = u * 2 - 1;
            return [q * w, 0.45 + up * Math.pow(v, 1.7) + 0.1 * q * q * (1 - v), len * v - 0.1 * q * q, 1 - 0.25 * (1 - v)];
          },
          (u, v) => [u, v * 1.6],
          { back: 1 },
        );
        g.pop();
      }
    warm(0.6, 0x8fe8f0);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * TAU;
      g.lathe(
        Math.sin(a) * 4.2,
        zc + Math.cos(a) * 4.2,
        [
          [0.1, 0.5],
          [0.1, 0.56],
          [0.01, 0.57],
        ],
        8,
      );
    }
    /* threads of falling water */ G.mat(0, 0xffffff, 0.5);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU,
        s = Math.sin(a),
        c = Math.cos(a),
        P = [];
      for (let k = 0; k <= 5; k++) {
        const t = k / 5;
        P.push([s * (2.0 + 0.55 * t), 2.28 - 1.76 * t * t, zc + c * (2.0 + 0.55 * t)]);
      }
      G.tube(P, 0.02, 3, 0.035);
    }
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * TAU,
        s = Math.sin(a),
        c = Math.cos(a),
        P = [];
      for (let k = 0; k <= 7; k++) {
        const t = k / 7;
        P.push([s * lerp(4.3, 1.6, t), 0.52 + 2.9 * t * (1 - t * 0.55) * 1.35, zc + c * lerp(4.3, 1.6, t)]);
      }
      G.tube(P, 0.012, 3, 0.02);
    }
  }
  yield 0;
  {
    const kerb = (x0, z0, x1, z1) => {
      const l = hyp(x1 - x0, z1 - z0);
      g.push();
      g.sub((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0));
      stone(0xefe4cf, 0.5);
      g.box(-l / 2, 0, -0.1, l / 2, 0.17, 0.1, 'd');
      g.pop();
    };
    for (const [a, b, c, d] of [
      [-31, 17, -13.4, 36],
      [13.4, 15.5, 31, 36],
      [-31, -32, -20.5, 13],
      [20.5, -32, 31, 12],
    ]) {
      kerb(a, b, c, b);
      kerb(a, d, c, d);
      kerb(a, b, a, d);
      kerb(c, b, c, d);
    }
    /* hedges */ const hedge = (x0, z0, x1, z1, h) => {
      const l = hyp(x1 - x0, z1 - z0),
        n = Math.round(l / 0.62);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        twBush(g, lerp(x0, x1, t) + R.r(-0.05, 0.05), h * 0.5, lerp(z0, z1, t) + R.r(-0.05, 0.05), 0.46, h * 0.56, R, 0);
      }
    };
    hedge(-30.4, 36.6, -13.8, 36.6, 1.1);
    yield 0;
    hedge(13.8, 36.6, 30.4, 36.6, 1.1);
    yield 0;
    hedge(-13.9, 20.5, -13.9, 35, 0.7);
    yield 0;
    hedge(13.9, 16, 13.9, 35, 0.7);
    yield 0;
    for (let i = 0; i < 10; i++) {
      if (i > 2) twLamp(g, -12.4, 0, 18 + i * 1.9, 0.8);
      twLamp(g, 12.6, 0, 18 + i * 1.9, 0.8);
    }
    for (const [x, z, c] of [
      [-22, 27, 0],
      [22, 27, 1],
      [-22, 21, 4],
      [22, 20.5, 2],
    ])
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          r = i ? 1.5 : 0;
        twBush(g, x + Math.sin(a) * r, 0.35, z + Math.cos(a) * r, 0.62, 0.5, R, BOUGAIN[c]);
      }
  }
  yield 0;
  {
    const z = TWR.zf;
    for (const x of [-5.2, 5.2]) {
      stone(0xf4ead6, 0.45);
      g.box(x - 0.72, 0, z - 0.72, x + 0.72, 0.5, z + 0.72, 'd');
      g.box(x - 0.58, 0.5, z - 0.58, x + 0.58, 3.3, z + 0.58, 'd');
      g.box(x - 0.74, 3.3, z - 0.74, x + 0.74, 3.55, z + 0.74);
      g.mat(K.brass, 0xdca648, 0.35, 0.9);
      g.lathe(
        x,
        z,
        [
          [0.34, 3.55],
          [0.34, 3.62],
          [0.1, 3.7],
          [0.1, 3.85],
          [0.3, 3.92],
        ],
        10,
      );
      g.mat(K.ceramic, 0xffc878, 0.4, 0, 0.5);
      g.lathe(
        x,
        z,
        [
          [0.27, 3.92],
          [0.34, 4.2],
          [0.3, 4.5],
        ],
        10,
      );
      g.mat(K.brass, 0xdca648, 0.35, 0.9);
      g.lathe(
        x,
        z,
        [
          [0.4, 4.5],
          [0.3, 4.62],
          [0.12, 4.78],
          [0.03, 5.05],
        ],
        10,
      );
    }
    /* the rails the gate runs on */ g.mat(K.metal, 0x8c8478, 0.35, 0.8);
    for (const q of [0.91, 1.05]) g.box(-9.2, 0.03, z - q - 0.014, 4.7, 0.062, z - q + 0.014, 'd');
    /* guard's house beside the gate */ stone(0xf4ead6, 0.45);
    g.box(6.6, 0, z - 2.6, 9.6, 0.16, z + 0.3, 'd');
    for (const [a, b, c, d] of [
      [6.7, z - 2.5, 6.9, z - 0.1],
      [9.2, z - 2.5, 9.4, z - 0.1],
      [6.7, z - 2.5, 9.4, z - 2.3],
    ])
      g.box(a, 0.16, b, c, 2.75, d, 'd');
    g.box(6.9, 0.16, z - 0.3, 9.2, 1.0, z - 0.1, 'd');
    g.box(6.4, 2.75, z - 2.9, 9.7, 2.95, z + 0.5);
    g.mat(K.tile, 0xffffff, 0.55);
    g.hip(6.4, z - 2.9, 9.7, z + 0.5, 2.95, 1.0, 0.12);
    bronze(1.4);
    g.box(6.9, 1.0, z - 0.24, 9.2, 1.06, z - 0.16);
    g.box(8.0, 1.06, z - 0.23, 8.06, 2.75, z - 0.17);
    G.quad([6.9, 1.06, z - 0.2], [9.2, 1.06, z - 0.2], [9.2, 2.75, z - 0.2], [6.9, 2.75, z - 0.2]);
    warm(0.6, 0xfff0d0);
    g.box(7.6, 2.7, z - 1.6, 8.6, 2.74, z - 1.2, 't');
    g.mat(K.timber, 0x8a5a34, 0.5);
    g.box(7.0, 0.98, z - 1.0, 9.1, 1.04, z - 0.3);
  }
  yield 0;
  {
    const w = TWR.w,
      zf = TWR.zf,
      zb = TWR.zb;
    /* posts with a stone bud, a tile frieze between them */ const post = (x, z) => {
      g.mat(K.stone, 0xf0e6d2, 0.5);
      g.box(x - 0.34, 0, z - 0.34, x + 0.34, 2.72, z + 0.34, 'd');
      g.box(x - 0.42, 2.72, z - 0.42, x + 0.42, 2.86, z + 0.42);
      g.lathe(
        x,
        z,
        [
          [0.16, 2.86],
          [0.27, 3.02],
          [0.2, 3.24],
          [0.02, 3.42],
        ],
        7,
      );
    };
    const row = (x0, z0, x1, z1) => {
      const l = hyp(x1 - x0, z1 - z0),
        n = Math.round(l / 5.2),
        tx = (x1 - x0) / l,
        tz = (z1 - z0) / l;
      for (let i = 0; i <= n; i++) post(lerp(x0, x1, i / n), lerp(z0, z1, i / n));
      for (let i = 0; i < n; i++)
        for (const s of [-1, 1]) {
          const a = (i + 0.5) / n;
          g.push();
          g.sub(lerp(x0, x1, a) - tz * 0.2 * s, 0, lerp(z0, z1, a) + tx * 0.2 * s, Math.atan2(-tz * s, tx * s));
          g.mat(K.ceramic, 0x1c6f72, 0.3);
          g.box(-l / n / 2 + 0.5, 1.62, 0, l / n / 2 - 0.5, 2.02, 0.03, 'bd');
          g.mat(K.stone, 0xf0e6d2, 0.5);
          g.box(-l / n / 2 + 0.4, 0.22, 0, l / n / 2 - 0.4, 1.5, 0.05, 'bd');
          g.pop();
        }
    };
    row(-w, zf, -6.3, zf);
    row(9.9, zf, w, zf);
    row(-w, zb, -w, zf);
    row(w, zb, w, zf);
    row(-w, zb, w, zb);
  }
  yield 0;
  add(g, 'forecourt');
  {
    const q = G.geo(),
      m = new THREE.Mesh(q, TWR.glass);
    m.renderOrder = 29;
    m.castShadow = false;
    m.userData.lm = 'tower near glass';
    add(m);
  }
  yield 0;
  {
    const m = new THREE.Mesh(twLeaves(TWF.nl), MAT.leaf);
    TWF.nl = null;
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'tower near leaves';
    add(m);
  }
  yield 0;
}
/* lay down what is ready: a builder becomes a mesh of the city's own material */
function twAdd(q, n) {
  if (q instanceof GB) {
    if (!q.v) return;
    const m = new THREE.Mesh(q.geo(), MAT.kit);
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'tower near ' + n;
    q = m;
  }
  if (q.geometry.index) onceOnGPU(q.geometry);
  q.matrixAutoUpdate = false;
  q.visible = TWF.on;
  scene.add(q);
  TWF.m.push(q);
}
