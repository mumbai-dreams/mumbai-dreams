/* ============================================================
   18w  RATHOD MOTORS from the inside: two bays, the pit, his father's bench with the outlines of tools that are gone, the desk with the ledger, Rani under her sheet.
        The house itself, its stairs and shutters stand in 09f; the room is drawn like the rooms at home (18t) with the shops' light (10h).
        In a free game everything works. The story begins with it shut and dark: RATHOD.begin(), then RATHOD.set() and RATHOD.fix() step by step
   ============================================================ */
/* the room's own origin lies in the middle of its front; inside the builder everything is written in the measures of the house (u, y, v) */
const RTR = {
  u: (RTH.rm[0] + RTH.rm[1]) / 2,
  w: RTH.rm[1] - RTH.rm[0],
  d: RTH.rm[2],
  h: 4.28,
  pit: [-1.67, -0.83, -6.7, -2.1],
  open: -5.0,
  NV: 118000,
};
/* ---------- tools as flat shapes: once in steel, once a little larger in white paint on the board, for those that are gone ----------
   c: circle, r: rectangle, p: outline, h: hole in the steel. m: 0 steel, 1 wood, 2 red, 3 black rubber, 4 brass */
const RTOOL = (() => {
  const ring = (y, r) => [
      ['c', 0, y, r, 0],
      ['h', 0, y, r * 0.55],
    ],
    T = {},
    jaw = (y, s, w) => [
      'p',
      [
        [-w, y],
        [w, y],
        [w * 1.25, y + s * w * 1.5],
        [w * 0.55, y + s * w * 2.7],
        [w * 0.3, y + s * w * 1.2],
        [-w * 0.3, y + s * w * 1.2],
        [-w * 0.55, y + s * w * 2.7],
        [-w * 1.25, y + s * w * 1.5],
      ],
      0,
    ];
  T.open = L => [['r', -0.01, 0.035, 0.01, L - 0.035, 0], jaw(L - 0.042, 1, 0.017), jaw(0.042, -1, 0.015)];
  T.ring = L => [['r', -0.009, 0.03, 0.009, L - 0.03, 0], ...ring(L - 0.015, 0.02), ...ring(0.015, 0.017)];
  T.ham = L => [
    ['r', -0.013, 0, 0.013, L - 0.02, 1],
    ['r', -0.055, L - 0.035, 0.045, L, 0],
    [
      'p',
      [
        [0.045, L - 0.035],
        [0.075, L - 0.024],
        [0.075, L - 0.014],
        [0.045, L],
      ],
      0,
    ],
  ];
  T.mal = L => [
    ['r', -0.014, 0, 0.014, L - 0.05, 1],
    ['r', -0.06, L - 0.07, 0.06, L, 3],
  ];
  T.drv = (L, m = 2) => [
    ['r', -0.0045, 0, 0.0045, L * 0.6, 0],
    [
      'p',
      [
        [-0.012, L * 0.58],
        [0.012, L * 0.58],
        [0.016, L * 0.66],
        [0.016, L * 0.94],
        [0.01, L],
        [-0.01, L],
        [-0.016, L * 0.94],
        [-0.016, L * 0.66],
      ],
      m,
    ],
  ];
  T.pli = L => [
    [
      'p',
      [
        [-0.034, 0],
        [-0.02, 0],
        [0.006, L * 0.6],
        [0.016, L * 0.8],
        [0.006, L],
        [-0.002, L],
        [-0.012, L * 0.66],
        [-0.04, 0.05],
      ],
      2,
    ],
    [
      'p',
      [
        [0.034, 0],
        [0.02, 0],
        [-0.006, L * 0.6],
        [-0.016, L * 0.8],
        [-0.006, L],
        [0.002, L],
        [0.012, L * 0.66],
        [0.04, 0.05],
      ],
      2,
    ],
    ['c', 0, L * 0.62, 0.012, 0],
  ];
  T.adj = L => [
    [
      'p',
      [
        [-0.016, 0],
        [0.016, 0],
        [0.012, L * 0.72],
        [0.036, L * 0.8],
        [0.034, L],
        [0.008, L * 0.96],
        [0.006, L * 0.86],
        [-0.01, L * 0.84],
        [-0.012, L * 0.97],
        [-0.032, L * 0.94],
        [-0.03, L * 0.76],
        [-0.012, L * 0.7],
      ],
      0,
    ],
    ['h', 0, 0.022, 0.008],
  ];
  T.saw = L => [
    ['r', -L / 2, 0, L / 2, 0.012, 0],
    [
      'p',
      [
        [-L / 2, 0.1],
        [L / 2, 0.1],
        [L / 2, 0.112],
        [-L / 2, 0.112],
      ],
      0,
    ],
    ['r', -L / 2, 0, -L / 2 + 0.012, 0.112, 0],
    [
      'p',
      [
        [L / 2 - 0.012, 0],
        [L / 2, 0],
        [L / 2 + 0.05, 0.02],
        [L / 2 + 0.06, 0.11],
        [L / 2 + 0.02, 0.13],
        [L / 2 - 0.012, 0.112],
      ],
      1,
    ],
  ];
  T.fil = L => [
    ['r', -0.011, 0, 0.011, L * 0.7, 0],
    [
      'p',
      [
        [-0.01, L * 0.69],
        [0.01, L * 0.69],
        [0.015, L * 0.85],
        [0.011, L],
        [-0.011, L],
        [-0.015, L * 0.85],
      ],
      1,
    ],
  ];
  T.cla = L => [
    ['r', -0.05, 0, -0.034, L, 0],
    ['r', -0.05, L - 0.018, 0.05, L, 0],
    ['r', -0.05, 0, 0.05, 0.018, 0],
    ['r', 0.03, -0.05, 0.04, L * 0.55, 0],
    ['r', 0.01, -0.056, 0.06, -0.048, 0],
  ];
  T.she = L => [
    [
      'p',
      [
        [-0.04, 0],
        [-0.012, 0.02],
        [0.004, L * 0.5],
        [0.012, L],
        [0.0, L],
        [-0.014, L * 0.52],
        [-0.05, 0.05],
      ],
      3,
    ],
    [
      'p',
      [
        [0.04, 0],
        [0.012, 0.02],
        [-0.004, L * 0.5],
        [-0.012, L],
        [0.0, L],
        [0.014, L * 0.52],
        [0.05, 0.05],
      ],
      3,
    ],
  ];
  T.gun = L => [
    ['r', -0.022, L * 0.35, 0.022, L, 2],
    ['r', -0.005, L, 0.005, L + 0.05, 0],
    ['r', -0.01, 0, 0.01, L * 0.35, 0],
  ];
  T.dial = L => [
    ['c', 0, L * 0.78, L * 0.22, 4],
    ['r', -0.006, 0, 0.006, L * 0.6, 0],
  ];
  T.key = L => [
    ['r', -0.012, 0, 0.012, L, 0],
    ['r', -0.085, L - 0.018, 0.085, L, 0],
    ['r', -0.016, 0, 0.016, 0.035, 0],
  ];
  return T;
})();
const RTMAT = [
  [K.metal, 0xb4b8b8, 0.34, 0.85],
  [K.wood, 0xa8743e, 0.5],
  [K.paint, 0xa62a1e, 0.45],
  [K.rubber, 0x26272a, 0.6],
  [K.brass, 0xc0913a, 0.3, 0.9],
];
function toolFlat(g, S, z, t, ghost) {
  const o = ghost ? 0.0075 : 0,
    disc = (x, y, r, z) => {
      const n = 12,
        c = g.vert(x, y, z, 0, 0, 1, 0, 0);
      for (let i = 0; i <= n; i++) g.vert(x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r, z, 0, 0, 1, 0, 0);
      for (let i = 0; i < n; i++) g.tri(c, c + 1 + i, c + 2 + i);
    };
  for (const s of S) {
    const k = s[0];
    if (k === 'h') {
      if (!ghost) {
        g.mat(K.plain, 0x2d5a5c, 0.8);
        disc(s[1], s[2], s[3], z + t + 0.0006);
      }
      continue;
    }
    ghost ? g.mat(K.plain, 0xe9e6da, 0.8) : g.mat(...RTMAT[s[s.length - 1]]);
    if (k === 'r') g.box(s[1] - o, s[2] - o, z, s[3] + o, s[4] + o, z + t, 'b');
    else if (k === 'c')
      g.extrude(
        Array.from({ length: 12 }, (_, i) => [s[1] + Math.cos((i / 12) * TAU) * (s[3] + o), s[2] + Math.sin((i / 12) * TAU) * (s[3] + o)]),
        [],
        z,
        z + t,
      );
    else {
      const Q = s[1];
      let cx = 0,
        cy = 0;
      for (const p of Q) {
        cx += p[0] / Q.length;
        cy += p[1] / Q.length;
      }
      g.extrude(
        o
          ? Q.map(([a, b]) => {
              const l = hyp(a - cx, b - cy) || 1;
              return [a + ((a - cx) / l) * o, b + ((b - cy) / l) * o];
            })
          : Q,
        [],
        z,
        z + t,
      );
    }
  }
}
/* ---------- machines and parts, each at the origin of the present frame ---------- */
function shopThings(g) {
  const M = K.metal,
    P = K.plain,
    O = { g },
    rotX = (a, x, y, z) => new M4().makeRotationX(a).setPosition(x, y, z),
    rotZ = (a, x, y, z) => new M4().makeRotationZ(a).setPosition(x, y, z),
    M_ = (m, f) => {
      g.push();
      g.mtx(m);
      f();
      g.mtx(null);
      g.pop();
    };
  O.turned = M_;
  O.rotX = rotX;
  O.rotZ = rotZ;
  O.tyre = (r = 0.31, w = 0.09, seg = 18, rim = 0) => {
    g.mat(K.rubber, 0x222225, 0.8);
    const Q = [];
    for (let k = 0; k <= 9; k++) {
      const a = -PI / 2 + (k / 9) * PI;
      Q.push([r - w * 0.45 + Math.cos(a) * w * 0.45, Math.sin(a) * w]);
    }
    Q.unshift([r * 0.66, -w * 0.7], [r * 0.74, -w * 0.98]);
    Q.push([r * 0.74, w * 0.98], [r * 0.66, w * 0.7]);
    g.lathe(0, 0, Q, seg);
    g.mat(K.rubber, 0x17171a, 0.9);
    g.lathe(
      0,
      0,
      [
        [r * 0.66, w * 0.7],
        [r * 0.66, -w * 0.7],
      ],
      seg,
    );
    if (rim) {
      g.mat(M, 0xa9aaa6, 0.4, 0.75);
      g.lathe(
        0,
        0,
        [
          [0.02, -w * 0.15],
          [r * 0.3, -w * 0.15],
          [r * 0.42, w * 0.25],
          [r * 0.62, w * 0.3],
          [r * 0.67, w * 0.72],
        ],
        seg,
      );
    }
  };
  O.drum = (c = 0x1f4c78, h = 0.88, r = 0.285) => {
    g.mat(K.paint, c, 0.5, 0.25);
    g.lathe(
      0,
      0,
      [
        [r, 0.01],
        [r, h * 0.32],
        [r + 0.013, h * 0.335],
        [r, h * 0.35],
        [r, h * 0.65],
        [r + 0.013, h * 0.665],
        [r, h * 0.68],
        [r, h - 0.01],
        [r + 0.008, h],
        [r - 0.02, h + 0.004],
        [r - 0.025, h - 0.018],
        [0.001, h - 0.018],
      ],
      20,
    );
    g.mat(M, 0x9a988f, 0.4, 0.7);
    g.push();
    g.sub(r * 0.55, 0, 0);
    g.lathe(
      0,
      0,
      [
        [0.034, h - 0.018],
        [0.034, h + 0.008],
        [0.001, h + 0.009],
      ],
      10,
    );
    g.pop();
  };
  O.stand = (h = 0.34) => {
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      g.mat(K.paint, 0xb8341e, 0.5, 0.2);
      beamAt(g, [a * 0.13, 0.01, b * 0.13], [a * 0.035, h * 0.72, b * 0.035], 0.028, 0.028);
      g.box(a * 0.13 - 0.035, 0, b * 0.13 - 0.035, a * 0.13 + 0.035, 0.01, b * 0.13 + 0.035, 'd');
    }
    g.mat(M, 0x8f918e, 0.4, 0.8);
    g.lathe(
      0,
      0,
      [
        [0.034, h * 0.62],
        [0.034, h * 0.74],
        [0.021, h * 0.75],
        [0.021, h],
        [0.045, h + 0.004],
        [0.045, h + 0.02],
        [0.001, h + 0.018],
      ],
      10,
    );
  };
  O.jack = () => {
    g.mat(K.paint, 0xb3241a, 0.42, 0.25);
    g.box(-0.13, 0.07, -0.3, -0.09, 0.17, 0.24);
    g.box(0.09, 0.07, -0.3, 0.13, 0.17, 0.24);
    g.box(-0.13, 0.07, -0.33, 0.13, 0.19, -0.22);
    g.mat(M, 0x9c9d99, 0.35, 0.8);
    g.lathe(
      0,
      0.17,
      [
        [0.055, 0.15],
        [0.075, 0.17],
        [0.075, 0.19],
        [0.001, 0.185],
      ],
      12,
    );
    beamAt(g, [0, 0.12, -0.18], [0, 0.165, 0.15], 0.05, 0.05);
    for (const x of [-0.15, 0.15])
      for (const z of [-0.27, 0.2]) {
        g.push();
        g.mtx(rotZ(PI / 2, x + (x > 0 ? 0.012 : -0.036) + 0.024, 0.055, z));
        g.lathe(
          0,
          0,
          [
            [0.001, 0],
            [0.055, 0],
            [0.055, 0.035],
            [0.001, 0.035],
          ],
          12,
        );
        g.mtx(null);
        g.pop();
      }
    g.tube(
      [
        [0, 0.16, -0.27],
        [0, 0.52, -0.52],
        [0, 0.9, -0.78],
      ],
      0.014,
      7,
    );
    g.mat(K.rubber, 0x1c1c1e, 0.7);
    g.tube(
      [
        [0, 0.84, -0.74],
        [0, 0.92, -0.794],
      ],
      0.02,
      7,
    );
  };
  O.toolbox = (c = 0x1f4f7a, open = 1) => {
    g.mat(K.paint, c, 0.45, 0.3);
    g.box(-0.24, 0, -0.11, 0.24, 0.17, 0.11, 't');
    g.mat(P, 0x14161a, 0.8);
    g.box(-0.225, 0.1, -0.1, 0.225, 0.12, 0.1, 'lrfbd');
    if (open)
      for (const s of [-1, 1]) {
        g.mat(K.paint, c, 0.45, 0.3);
        g.box(-0.24, 0.19, s * 0.2 - 0.055, 0.24, 0.26, s * 0.2 + 0.055, 't');
        g.mat(P, 0x14161a, 0.8);
        g.box(-0.23, 0.2, s * 0.2 - 0.045, 0.23, 0.215, s * 0.2 + 0.045, 'lrfbd');
        g.mat(M, 0xb4b6b2, 0.35, 0.85);
        for (let i = 0; i < 5; i++) g.box(-0.2 + i * 0.085, 0.215, s * 0.2 - 0.03, -0.2 + i * 0.085 + 0.014, 0.232, s * 0.2 + 0.035);
        for (const x of [-0.18, 0.18]) beamAt(g, [x, 0.15, s * 0.11], [x, 0.23, s * 0.17], 0.014, 0.006);
      }
    g.mat(M, 0xb4b6b2, 0.35, 0.85);
    for (let i = 0; i < 7; i++) g.box(-0.2 + i * 0.06, 0.12, -0.07 + (i % 2) * 0.05, -0.19 + i * 0.06, 0.135, 0.06 + (i % 2) * 0.03);
  };
  /* an engine out of its car: block, sump, head with rocker cover, manifold, fan, belts, on a cradle of angle iron */
  O.engine = (cover = 0x2f5f4e) => {
    g.mat(M, 0x5a5650, 0.6, 0.5);
    g.box(-0.2, 0.42, -0.34, 0.2, 0.74, 0.34);
    g.box(-0.17, 0.3, -0.3, 0.17, 0.42, 0.26);
    for (let i = 0; i < 5; i++) g.box(-0.215, 0.46, -0.3 + i * 0.14, -0.2, 0.7, -0.24 + i * 0.14, 'r');
    g.mat(M, 0x8c8a82, 0.45, 0.6);
    g.box(-0.19, 0.74, -0.33, 0.19, 0.84, 0.33);
    g.mat(K.paint, cover, 0.4, 0.25);
    g.box(-0.12, 0.84, -0.31, 0.12, 0.92, 0.31);
    for (const z of [-0.2, 0.2]) {
      g.mat(M, 0xb9b9b4, 0.3, 0.85);
      g.lathe(
        0,
        z,
        [
          [0.018, 0.92],
          [0.018, 0.935],
          [0.001, 0.936],
        ],
        8,
      );
    }
    g.mat(K.plastic, 0x1a1a1c, 0.5);
    g.lathe(
      0.02,
      -0.12,
      [
        [0.028, 0.92],
        [0.034, 0.95],
        [0.001, 0.955],
      ],
      10,
    );
    g.mat(K.galv, [0.3, 0.16, 0.09], 0.8, 0.3);
    for (let i = 0; i < 4; i++)
      g.tube(
        [
          [0.19, 0.78, -0.24 + i * 0.16],
          [0.27, 0.76, -0.22 + i * 0.14],
          [0.31, 0.62, -0.06 + i * 0.03],
        ],
        0.026,
        7,
      );
    g.tube(
      [
        [0.31, 0.66, 0],
        [0.31, 0.4, 0.02],
        [0.27, 0.26, 0.12],
      ],
      0.032,
      8,
    );
    g.mat(M, 0x2c2c2e, 0.5, 0.5);
    for (const [y, r, x] of [
      [0.42, 0.085, 0],
      [0.64, 0.06, 0],
      [0.66, 0.045, -0.2],
    ]) {
      g.push();
      g.mtx(rotX(PI / 2, x, y, 0.345));
      g.lathe(
        0,
        0,
        [
          [r, 0],
          [r - 0.012, 0.012],
          [r, 0.024],
          [r * 0.4, 0.026],
          [0.001, 0.026],
        ],
        14,
      );
      g.mtx(null);
      g.pop();
    }
    g.mat(M, 0x9c9a90, 0.4, 0.6);
    g.push();
    g.mtx(rotX(PI / 2, -0.27, 0.62, 0.02));
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.07, 0],
        [0.078, 0.02],
        [0.078, 0.15],
        [0.06, 0.18],
        [0.02, 0.19],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    g.mat(K.rubber, 0x1b1b1d, 0.7);
    g.tube(
      [
        [0, 0.745, 0.36],
        [0.02, 0.7, 0.36],
        [0.08, 0.42, 0.36],
        [0, 0.335, 0.36],
        [-0.08, 0.42, 0.36],
        [-0.02, 0.7, 0.36],
        [0, 0.745, 0.36],
      ],
      0.008,
      4,
    );
    for (let i = 0; i < 4; i++) {
      g.mat(P, 0xe8e6de, 0.4);
      g.box(-0.215, 0.77, -0.235 + i * 0.155, -0.19, 0.79, -0.215 + i * 0.155);
      g.mat(K.rubber, 0x9a2a1c, 0.6);
      g.tube(
        [
          [-0.215, 0.78, -0.225 + i * 0.155],
          [-0.3, 0.84, -0.18 + i * 0.12],
          [-0.26, 0.95, 0.05],
          [-0.14, 0.97, 0.1],
        ],
        0.008,
        5,
      );
    }
    g.mat(P, 0x1f1f22, 0.5);
    g.lathe(
      -0.12,
      0.1,
      [
        [0.045, 0.9],
        [0.05, 0.98],
        [0.02, 1.02],
        [0.001, 1.025],
      ],
      10,
    );
    g.mat(K.paint, 0x8a6a1e, 0.5, 0.2);
    for (const z of [-0.3, 0.3]) {
      g.box(-0.3, 0.24, z - 0.025, 0.3, 0.29, z + 0.025);
      for (const x of [-0.28, 0.28]) g.box(x - 0.025, 0, z - 0.025, x + 0.025, 0.24, z + 0.025, 'td');
    }
    for (const x of [-0.28, 0.28]) g.box(x - 0.02, 0.06, -0.28, x + 0.02, 0.1, 0.28);
  };
  /* the compressor: tank on its feet, motor, two cylinders with fins, belt behind a guard, gauge */
  O.comp = () => {
    const c = 0x2f6a5e;
    g.mat(K.paint, c, 0.42, 0.3);
    g.push();
    g.mtx(rotZ(PI / 2, 0.52, 0.34, 0));
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.1, 0.012],
        [0.18, 0.05],
        [0.2, 0.12],
        [0.2, 0.92],
        [0.18, 0.99],
        [0.1, 1.028],
        [0.001, 1.04],
      ],
      18,
    );
    g.mtx(null);
    g.pop();
    g.mat(M, 0x55544f, 0.5, 0.6);
    for (const x of [-0.36, 0.36]) for (const z of [-0.13, 0.13]) beamAt(g, [x, 0.18, z * 0.8], [x, 0.0, z * 1.25], 0.04, 0.02);
    g.box(-0.42, 0.54, -0.14, 0.4, 0.565, 0.14);
    g.mat(M, 0x6b6a62, 0.5, 0.6);
    g.box(-0.36, 0.565, -0.09, -0.12, 0.7, 0.09);
    for (const x of [-0.31, -0.17])
      for (let i = 0; i < 6; i++)
        g.lathe(
          x,
          0,
          [
            [0.045, 0.7 + i * 0.022],
            [0.066, 0.703 + i * 0.022],
            [0.066, 0.713 + i * 0.022],
            [0.045, 0.716 + i * 0.022],
          ],
          10,
        );
    g.box(-0.36, 0.83, -0.06, -0.12, 0.87, 0.06);
    g.mat(M, 0x37424a, 0.5, 0.4);
    g.push();
    g.mtx(rotX(PI / 2, 0.2, 0.67, -0.13));
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.085, 0.005],
        [0.095, 0.03],
        [0.095, 0.22],
        [0.085, 0.25],
        [0.001, 0.255],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    g.mat(M, 0x3b3b3c, 0.55, 0.5);
    g.push();
    g.mtx(rotX(PI / 2, -0.24, 0.66, 0.15));
    g.lathe(
      0,
      0,
      [
        [0.17, 0],
        [0.18, 0.012],
        [0.17, 0.024],
        [0.14, 0.02],
        [0.14, 0.004],
      ],
      20,
    );
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      g.box(-0.001, 0, -0.001, 0.001, 0.001, 0.001);
      beamAt(g, [Math.sin(a) * 0.02, 0.012, Math.cos(a) * 0.02], [Math.sin(a) * 0.15, 0.012, Math.cos(a) * 0.15], 0.022, 0.012);
    }
    g.mtx(null);
    g.pop();
    g.mat(K.rubber, 0x1a1a1c, 0.7);
    g.tube(
      [
        [-0.24, 0.835, 0.163],
        [0.2, 0.72, 0.163],
        [0.25, 0.67, 0.163],
        [0.2, 0.62, 0.163],
        [-0.24, 0.485, 0.163],
      ],
      0.009,
      4,
    );
    g.mat(K.brass, 0xb98b36, 0.35, 0.9);
    g.tube(
      [
        [-0.24, 0.85, -0.05],
        [-0.1, 0.9, -0.1],
        [0.02, 0.72, -0.17],
        [0.05, 0.52, -0.12],
      ],
      0.01,
      6,
    );
    g.tube(
      [
        [0.46, 0.52, 0],
        [0.46, 0.62, 0],
        [0.5, 0.66, 0],
      ],
      0.012,
      6,
    );
    g.push();
    g.mtx(rotX(PI / 2, 0.46, 0.68, 0.012));
    g.mat(M, 0xc8c8c2, 0.3, 0.85);
    g.lathe(
      0,
      0,
      [
        [0.045, 0],
        [0.047, 0.02],
        [0.04, 0.022],
      ],
      14,
    );
    g.mat(P, 0xf2f0e6, 0.3);
    g.disc(0, 0.0205, 0, 0.04, 14);
    g.mtx(null);
    g.pop();
    g.mat(P, 0xb3241a, 0.5);
    g.box(0.459, 0.682, 0.0335, 0.4615, 0.712, 0.0345);
  };
  /* a pillar drill */ O.drill = () => {
    g.mat(K.paint, 0x3d5c50, 0.45, 0.3);
    g.box(-0.17, 0, -0.24, 0.17, 0.05, 0.2, 'd');
    g.mat(M, 0xa9aaa5, 0.3, 0.85);
    g.lathe(
      0,
      -0.12,
      [
        [0.035, 0.05],
        [0.035, 1.5],
      ],
      12,
    );
    g.mat(K.paint, 0x3d5c50, 0.45, 0.3);
    g.box(-0.1, 1.28, -0.24, 0.1, 1.52, 0.16);
    g.box(-0.085, 1.52, -0.22, 0.085, 1.6, 0.1);
    g.mat(M, 0x8d8c86, 0.4, 0.7);
    g.lathe(
      0,
      0.09,
      [
        [0.03, 0.98],
        [0.034, 1.05],
        [0.026, 1.28],
      ],
      12,
    );
    g.lathe(
      0,
      0.09,
      [
        [0.004, 0.86],
        [0.0045, 0.98],
      ],
      6,
    );
    g.box(-0.13, 0.8, -0.06, 0.13, 0.83, 0.2);
    g.box(-0.03, 0.76, -0.14, 0.03, 0.8, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.4;
      beamAt(g, [0.11, 1.36, 0.02], [0.11, 1.36 + Math.cos(a) * 0.16, 0.02 + Math.sin(a) * 0.16], 0.012, 0.012);
      g.mat(K.plastic, 0x17171a, 0.4);
      g.ball(0.11, 1.36 + Math.cos(a) * 0.165, 0.02 + Math.sin(a) * 0.165, 0.018, 0.018, 7, 4);
      g.mat(M, 0x8d8c86, 0.4, 0.7);
    }
  };
  /* a vice, bolted down, its blue paint gone where it has been hit */ O.vice = () => {
    g.mat(K.paint, 0x2f5f86, 0.5, 0.3);
    g.box(-0.08, 0, -0.1, 0.08, 0.03, 0.08, 'd');
    g.box(-0.055, 0.03, -0.06, 0.055, 0.12, 0.03);
    g.box(-0.075, 0.12, -0.045, 0.075, 0.17, 0.0);
    g.mat(M, 0x9a9994, 0.35, 0.85);
    g.box(-0.08, 0.165, -0.02, 0.08, 0.2, 0.0);
    g.mat(K.paint, 0x2f5f86, 0.5, 0.3);
    g.box(-0.045, 0.05, 0.05, 0.045, 0.1, 0.24);
    g.box(-0.075, 0.06, 0.045, 0.075, 0.17, 0.085);
    g.mat(M, 0x9a9994, 0.35, 0.85);
    g.box(-0.08, 0.165, 0.045, 0.08, 0.2, 0.065);
    g.push();
    g.mtx(rotX(PI / 2, 0, 0.075, 0.24));
    g.lathe(
      0,
      0,
      [
        [0.014, 0],
        [0.014, 0.06],
        [0.024, 0.062],
        [0.024, 0.085],
        [0.001, 0.086],
      ],
      10,
    );
    g.mtx(null);
    g.pop();
    g.tube(
      [
        [-0.11, 0.055, 0.315],
        [0.09, 0.1, 0.315],
      ],
      0.007,
      6,
    );
    for (const [x, y] of [
      [-0.11, 0.055],
      [0.09, 0.1],
    ])
      g.ball(x, y, 0.315, 0.012, 0.012, 7, 4);
  };
  /* a grinder with two wheels */ O.grind = () => {
    g.mat(K.paint, 0x454d50, 0.45, 0.3);
    g.box(-0.08, 0, -0.07, 0.08, 0.03, 0.07, 'd');
    g.push();
    g.mtx(rotZ(PI / 2, 0.11, 0.13, 0));
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.06, 0.004],
        [0.072, 0.03],
        [0.072, 0.19],
        [0.06, 0.216],
        [0.001, 0.22],
      ],
      14,
    );
    g.mat(P, 0x8d8a80, 0.95);
    for (const y of [-0.045, 0.235])
      g.lathe(
        0,
        0,
        [
          [0.001, y],
          [0.085, y],
          [0.085, y + 0.03],
          [0.001, y + 0.03],
        ],
        20,
      );
    g.mtx(null);
    g.pop();
  };
  /* a lead-acid battery */ O.batt = (c = 0x17181b) => {
    g.mat(K.plastic, c, 0.45);
    g.box(-0.13, 0, -0.085, 0.13, 0.17, 0.085, 'd');
    g.mat(K.plastic, 0xa62a1e, 0.5);
    g.box(-0.132, 0.16, -0.087, 0.132, 0.19, 0.087, 'd');
    g.mat(M, 0xa9a9a2, 0.5, 0.6);
    for (const x of [-0.1, 0.1])
      g.lathe(
        x,
        0.05,
        [
          [0.012, 0.19],
          [0.01, 0.215],
          [0.001, 0.216],
        ],
        8,
      );
    g.mat(K.plastic, 0xe6e2d4, 0.5);
    for (let i = 0; i < 6; i++)
      g.lathe(
        -0.1 + i * 0.04,
        -0.03,
        [
          [0.013, 0.19],
          [0.013, 0.2],
          [0.001, 0.201],
        ],
        8,
      );
  };
  /* a caged hand lamp on its cable */ O.cage = (on = 1) => {
    g.mat(K.rubber, 0x1f1f21, 0.6);
    g.lathe(
      0,
      0,
      [
        [0.014, -0.16],
        [0.02, -0.15],
        [0.02, -0.03],
        [0.026, 0],
        [0.001, 0.002],
      ],
      10,
    );
    g.mat(P, 0xffd8a0, 0.3, 0, on ? 0.9 : 0);
    g.lathe(
      0,
      0,
      [
        [0.014, 0.004],
        [0.03, 0.04],
        [0.028, 0.075],
        [0.001, 0.095],
      ],
      10,
    );
    g.mat(M, 0x9a988e, 0.4, 0.8);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.tube(
        [
          [Math.sin(a) * 0.026, 0, Math.cos(a) * 0.026],
          [Math.sin(a) * 0.046, 0.05, Math.cos(a) * 0.046],
          [Math.sin(a) * 0.036, 0.11, Math.cos(a) * 0.036],
          [0, 0.135, 0],
        ],
        0.0022,
        3,
      );
    }
  };
  /* oil can with a long nose */ O.oiler = (s = 1) => {
    g.mat(M, 0xa88a4a, 0.35, 0.8);
    g.lathe(
      0,
      0,
      [
        [0.05 * s, 0],
        [0.052 * s, 0.01],
        [0.045 * s, 0.07 * s],
        [0.016 * s, 0.1 * s],
        [0.01 * s, 0.12 * s],
      ],
      12,
    );
    g.tube(
      [
        [0, 0.11 * s, 0],
        [0.03 * s, 0.2 * s, 0],
        [0.12 * s, 0.27 * s, 0],
      ],
      0.006 * s,
      5,
      0.002,
    );
    g.tube(
      [
        [-0.045 * s, 0.06 * s, 0],
        [-0.085 * s, 0.075 * s, 0],
        [-0.07 * s, 0.02 * s, 0],
        [-0.05 * s, 0.015 * s, 0],
      ],
      0.004,
      4,
    );
  };
  /* a cutting glass of tea, empty since the last evening: a brown ring where it dried */ O.cup = () => {
    g.mat(P, 0x9fae9c, 0.12);
    g.lathe(
      0,
      0,
      [
        [0.02, 0.001],
        [0.021, 0.006],
        [0.026, 0.04],
        [0.03, 0.08],
        [0.0285, 0.08],
      ],
      14,
    );
    g.mat(P, 0x5a3318, 0.3);
    g.lathe(
      0,
      0,
      [
        [0.0195, 0.012],
        [0.022, 0.026],
      ],
      14,
    );
    g.disc(0, 0.012, 0, 0.0205, 12);
    g.mat(P, 0x7a4a24, 0.35);
    g.lathe(
      0,
      0,
      [
        [0.0262, 0.04],
        [0.0268, 0.045],
      ],
      14,
    );
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      g.mat(P, 0xc4d0c0, 0.1);
      g.tube(
        [
          [Math.sin(a) * 0.0265, 0.042, Math.cos(a) * 0.0265],
          [Math.sin(a) * 0.0303, 0.076, Math.cos(a) * 0.0303],
        ],
        0.0016,
        3,
      );
    }
  };
  /* an exhaust with its silencer, along x */ O.pipe = (L = 1.5, c = 0) => {
    g.mat(K.galv, c ? [0.34, 0.2, 0.12] : [0.42, 0.41, 0.38], 0.6, 0.5);
    g.tube(
      [
        [-L / 2, 0.03, 0],
        [-L * 0.2, 0, 0],
        [0, 0, 0],
      ],
      0.022,
      7,
    );
    g.tube(
      [
        [L * 0.28, 0, 0],
        [L * 0.42, 0.01, 0],
        [L / 2, -0.04, 0],
      ],
      0.02,
      7,
    );
    g.push();
    g.mtx(rotZ(-PI / 2, 0, 0, 0));
    g.lathe(
      0,
      0,
      [
        [0.022, 0],
        [0.075, 0.02],
        [0.078, 0.05],
        [0.078, L * 0.25],
        [0.074, L * 0.28],
        [0.022, L * 0.29],
      ],
      14,
      0,
      TAU,
      true,
      0.66,
    );
    g.mtx(null);
    g.pop();
  };
  return O;
}
/* ---------- Rani under her sheet: the cloth lies on the real shape of the cab, hangs over it in folds, and shows only her tyres ---------- */
const RSHEET = { hw: 0.84, z0: -2.2, z1: 2.14, H: null, nx: 10, nz: 28 };
/* how high the cab is there; without the models (tests) a drawn outline: boot, rear window, roof, windscreen, bonnet */
function raniTop(x, z) {
  if (typeof VR !== 'undefined' && VR.types && VR.types.taxi) return skinOf('taxi').top(x, z);
  const L = [
    [-2.2, 0.84],
    [-1.95, 0.96],
    [-1.35, 1.02],
    [-1.02, 1.05],
    [-0.72, 1.4],
    [-0.45, 1.5],
    [0.35, 1.5],
    [0.62, 1.4],
    [1.02, 1.0],
    [1.55, 0.97],
    [2.0, 0.9],
    [2.14, 0.8],
  ];
  let i = 0;
  while (i < L.length - 2 && z > L[i + 1][0]) i++;
  const [a, p] = L[i],
    [b, q] = L[i + 1],
    y = lerp(p, q, sat((z - a) / (b - a))),
    e = Math.max(0, Math.abs(x) - (y > 1.1 ? 0.5 : 0.7));
  return y - e * e * (y > 1.1 ? 4.6 : 3);
}
function* raniSheet(g) {
  const { hw, z0, z1, nx, nz } = RSHEET,
    W = 2 * hw,
    D = z1 - z0;
  let H = RSHEET.H;
  const at = (i, j) => H[j * (nx + 1) + i];
  if (!H) {
    H = [];
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++) H.push(raniTop(-hw + (W * i) / nx, z0 + (D * j) / nz));
      yield;
    }
    /* cloth never falls steeper than it can: what stands high lifts what lies round it */ for (let k = 0; k < 5; k++)
      for (let j = 0; j <= nz; j++)
        for (let i = 0; i <= nx; i++) {
          let m = at(i, j);
          for (const [a, b] of [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ]) {
            const x = i + a,
              z = j + b;
            if (x >= 0 && z >= 0 && x <= nx && z <= nz) m = Math.max(m, at(x, z) - (a ? (W / nx) * 1.5 : (D / nz) * 1.7));
          }
          H[j * (nx + 1) + i] = m;
        }
    RSHEET.H = H;
  }
  const wr = (x, z) => 0.008 * Math.sin(z * 7.3 + x * 3.1) + 0.006 * Math.sin(x * 11 - z * 4.2) + 0.004 * Math.sin(z * 19 + x * 7),
    hAt = (x, z) => {
      const a = clamp(((x + hw) / W) * nx, 0, nx),
        b = clamp(((z - z0) / D) * nz, 0, nz),
        i = Math.min(nx - 1, Math.floor(a)),
        j = Math.min(nz - 1, Math.floor(b));
      return lerp(lerp(at(i, j), at(i + 1, j), a - i), lerp(at(i, j + 1), at(i + 1, j + 1), a - i), b - j) + 0.022 + wr(x, z);
    };
  g.mat(K.sheet, [0.5, 0.47, 0.4], 0.95);
  gsheet(
    g,
    18,
    40,
    (u, v) => {
      const x = lerp(-hw, hw, u),
        z = lerp(z0, z1, v);
      return [x, hAt(x, z), z, 0.93 + 0.07 * Math.sin(z * 9 + x * 4)];
    },
    (u, v) => [u * W, v * D],
  );
  yield;
  /* the hanging part goes round once: folds grow towards the hem, and the hem hangs lower at the corners. ring: a point of the outline, which way is out, how far to the next corner */ const per =
      2 * (W + D),
    ring = t => {
      let s = (t % 1) * per;
      for (const [x, z, dx, dz, l] of [
        [-hw, z1, 1, 0, W],
        [hw, z1, 0, -1, D],
        [hw, z0, -1, 0, W],
        [-hw, z0, 0, 1, D],
      ]) {
        if (s <= l) return [x + dx * s, z + dz * s, -dz, dx, Math.min(s, l - s)];
        s -= l;
      }
      return [-hw, z1, 0, 1, 0];
    };
  gsheet(
    g,
    120,
    8,
    (u, v) => {
      const [x, z, a, b, e] = ring(u),
        top = hAt(x, z),
        cr = Math.max(0, 1 - e / 0.22),
        ph = u * per,
        w = Math.sin(ph * 10.4 + Math.sin(ph * 1.3) * 2),
        q = v * v,
        fold = (0.03 * w + 0.018 * Math.sin(ph * 23 + 1)) * (0.15 + q * 1.35) + 0.02 + 0.1 * q + cr * 0.1 * q;
      return [x + a * fold, lerp(top, 0.27 + 0.05 * Math.sin(ph * 1.7) - cr * 0.16, v), z + b * fold, 0.82 + 0.18 * w * q + 0.08 * (1 - v)];
    },
    (u, v) => [u * per, v * 1.1],
    { wrap: 1, back: 1 },
  );
  yield;
  /* tyres gone flat, the spare one leaning by */ const T = shopThings(g);
  for (const [x, z] of [
    [-0.64, 1.27],
    [0.64, 1.27],
    [-0.64, -1.22],
    [0.64, -1.22],
  ]) {
    g.push();
    g.mtx(new M4().makeRotationZ((-PI / 2) * Math.sign(x)).setPosition(x, 0.275, z));
    T.tyre(0.29, 0.082, 18, 1);
    g.mtx(null);
    g.pop();
  }
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2 - 0.24).setPosition(1.18, 0.3, -2.05));
  T.tyre(0.29, 0.082, 18, 1);
  g.mtx(null);
  g.pop();
}
/* ---------- the workshop. Lamps: a tube over the bench, a shade on a chain between the bays. Written in the measures of the house ---------- */
const RLAMP = {
  tube: [8.28, 2.66, -5.75, 1.15],
  hang: [2.05, 2.62, -3.55],
  desk: [6.86, 1.16, -1.52],
  stool: [7.62, -5.35],
  pit: [-1.6, -0.48, -4.35],
  over: [-1.25, 2.7, -5.35],
};
/* the third lamp, an old bulb over the pit, is worked out corner by corner while the room is made (the shader knows two lamps only) */
function pitLight(b, from, st) {
  if (!b.l || !b.p) return from;
  const [u, y, v] = RLAMP.over,
    x = u - RTR.u,
    k = st.grow ? 1.5 : 1;
  for (let i = from; i < b.nv; i++) {
    const dx = x - b.p[i * 3],
      dy = y - b.p[i * 3 + 1],
      dz = v - b.p[i * 3 + 2],
      q = dx * dx + dy * dy + dz * dz,
      l = Math.sqrt(q) || 1,
      nl = (dx * b.n[i * 4] + dy * b.n[i * 4 + 1] + dz * b.n[i * 4 + 2]) / (127 * l);
    b.l[i * 4 + 2] = Math.min(255, 255 * Math.sqrt((k * (Math.max(nl, 0) * 1.75 + 0.26 * (1 + nl))) / (q + 0.42) / 4));
  }
  return b.nv;
}
function* rathodRoom(f, r) {
  let n = 0;
  for (const _ of rathodThings(f, r)) {
    n = pitLight(f.b, n, RATHOD.st);
    yield;
  }
  pitLight(f.b, n, RATHOD.st);
}
function* rathodThings(f, r) {
  const g = f.g,
    O = homeTools(g),
    T = shopThings(g),
    st = RATHOD.st,
    R = f.R,
    P = K.plain,
    M = K.metal,
    H = RTR.h,
    D = RTR.d,
    [r0, r1] = RTH.rm,
    B = (...a) => g.box(...a),
    sh = (...a) => f.b.shade(...a),
    at = (u, y, v, yaw = 0) => f.fr(u - RTR.u, y, v, yaw),
    U = () => at(0, 0, 0),
    fine = RM.lv > 0,
    ao = (x, y, z, nx, ny) => (ny < -0.5 ? 0.42 : 0.6 + 0.4 * Math.min(1, Math.max(0, y) / 0.5)),
    iron = (c = 0x3c3e3f, ro = 0.5) => g.mat(M, c, ro, 0.6),
    wood = (c = 0x7a5638, ro = 0.5) => g.mat(K.wood, c, ro),
    part = (k, fn) => {
      const v0 = f.b.nv;
      fn();
      f.done(ao);
      r.rg = r.rg || {};
      r.rg[k] = { a: v0, b: f.b.nv, p: f.b.p ? f.b.p.slice(v0 * 3, f.b.nv * 3) : null };
    };
  O.pm = K.timber;
  U();
  /* floor: cement that forty years of oil have polished, lighter where the lane blows its dust in. One picture of light and dark for all its pieces */
  const spot = (x, z, a, b, s) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (s * s)),
    fl = (x, z) =>
      clamp(
        0.9 +
          0.09 * Math.sin(x * 1.9 + z * 1.1) +
          0.07 * Math.sin(x * 3.3 - z * 2.6 + 1) +
          0.05 * Math.sin(x * 7.1 + z * 5.3) -
          0.34 * spot(x, z, -1.25, -3.6, 1.15) -
          0.3 * spot(x, z, 2.7, -5.4, 1.3) -
          0.24 * spot(x, z, 7.5, -6.1, 1.2) -
          0.2 * spot(x, z, 0.6, -8.2, 1) +
          0.3 * Math.exp(z * 1.3),
        0.35,
        1.25,
      ),
    pit = RTR.pit,
    slab = (a, b, c, d) => {
      g.mat(K.concrete, [0.4, 0.37, 0.325], 0.42);
      gsheet(
        g,
        Math.max(1, Math.round((b - a) / 0.42)),
        Math.max(1, Math.round((d - c) / 0.42)),
        (u, v) => {
          const x = lerp(a, b, u),
            z = lerp(c, d, v);
          return [x, 0, z, fl(x, z)];
        },
        (u, v) => [lerp(a, b, u), lerp(c, d, v)],
      );
    };
  slab(r0, pit[0], -D, 0);
  slab(pit[0], pit[1], pit[3], 0);
  slab(pit[0], pit[1], -D, pit[2]);
  slab(pit[1], 5, -D, 0);
  f.done();
  yield;
  slab(5, r1, -D, -3.4);
  /* the office has the tiles of the old shop: oxblood, cream, a star here and there */ for (let i = 0; i < 16; i++)
    for (let j = 0; j < 14; j++) {
      const a = 5 + i * 0.25,
        b = -j * 0.243,
        e = i === 0 || j === 13 || i === 15,
        c = e ? [0.1, 0.1, 0.1] : (i + j) & 1 ? [0.42, 0.1, 0.075] : [0.6, 0.54, 0.4],
        k = 0.86 + R() * 0.2;
      g.mat(
        P,
        c.map(q => q * k),
        0.26,
      );
      g.quad([a + 0.003, 0.002, b - 0.003], [a + 0.247, 0.002, b - 0.003], [a + 0.247, 0.002, b - 0.24], [a + 0.003, 0.002, b - 0.24]);
      if (!e && !((i + j) & 1) && i % 4 === 1) {
        const x = a + 0.125,
          z = b - 0.1215;
        g.mat(P, [0.1, 0.16, 0.2], 0.3);
        g.quad([x - 0.055, 0.004, z], [x, 0.004, z + 0.055], [x + 0.055, 0.004, z], [x, 0.004, z - 0.055]);
      }
    }
  g.mat(K.stone, 0x7d766a, 0.5);
  B(4.94, 0, -3.44, r1, 0.012, -3.36, 'db');
  f.done();
  yield;
  /* worn yellow lines, joints, pools of oil that never dry */ g.mat(P, 0xc89a2c, 0.75);
  for (const x of [-2.72, 0.22, 1.28, 4.22])
    for (let i = 0; i < 9; i++) {
      const z = -0.75 - i * 0.58;
      if (R.b(0.72)) g.quad([x, 0.003, z], [x + 0.07, 0.003, z], [x + 0.07, 0.003, z - R.r(0.2, 0.5)], [x, 0.003, z - R.r(0.2, 0.5)]);
    }
  g.mat(P, 0x0f0d0b, 0.05);
  for (const [x, z, q, s] of [
    [2.55, -4.0, 0.4, 0.7],
    [2.95, -4.55, 0.22, 0.8],
    [-0.35, -3.2, 0.2, 0.7],
    [0.55, -7.9, 0.32, 0.6],
    [3.6, -7.1, 0.18, 0.8],
    [-2.4, -6.3, 0.16, 1],
  ])
    g.lathe(
      x,
      z,
      [
        [q, 0.0035],
        [q * 0.8, 0.005],
        [0.001, 0.0055],
      ],
      16,
      0,
      TAU,
      true,
      s,
    );
  f.done();
  yield;
  /* the pit: brick, a floor black as a well, steel edges, yellow paint, planks, and at the back the ladder and a chain */ const [
      p0,
      p1,
      pb,
      pf,
    ] = pit,
    pd = -1.38;
  g.mat(K.brick, [0.46, 0.4, 0.35], 0.85);
  O.wall([p0, pf], [p0, pb], pd, 0, [], 1.2);
  O.wall([p1, pb], [p1, pf], pd, 0, [], 1.2);
  O.wall([p1, pf], [p0, pf], pd, 0);
  O.wall([p0, pb], [p1, pb], pd, 0);
  g.mat(K.concrete, [0.07, 0.063, 0.055], 0.25);
  g.quad([p0, pd, pf], [p1, pd, pf], [p1, pd, pb], [p0, pd, pb]);
  f.done((x, y) => 0.3 + 0.55 * Math.max(0, 1 + y / 1.38) ** 1.4);
  yield;
  iron(0x6b675f, 0.45);
  for (const x of [p0, p1]) B(x - 0.03, -0.05, pb, x + 0.03, 0.006, pf, 'd');
  for (const z of [pb, pf]) B(p0 - 0.03, -0.05, z - 0.03, p1 + 0.03, 0.006, z + 0.03, 'd');
  for (const x of [p0 - 0.16, p1 + 0.05])
    for (let i = 0; i < 12; i++)
      if (R.b(0.8)) {
        const z = pf - 0.02 - i * 0.385;
        g.mat(P, i & 1 ? 0xc79a28 : 0x201d19, 0.7);
        g.quad([x, 0.004, z], [x + 0.11, 0.004, z], [x + 0.11, 0.004, z - 0.33], [x, 0.004, z - 0.33]);
      }
  for (let z = pf - 0.17; z > RTR.open; z -= 0.315) {
    const k = 0.8 + R() * 0.35;
    g.mat(K.timber, [0.27 * k, 0.185 * k, 0.115 * k], 0.7);
    const t = R.r(-0.012, 0.012);
    g.quad(
      [p0 - 0.04, 0.008, z + 0.12 + t],
      [p1 + 0.04, 0.008, z + 0.12 - t],
      [p1 + 0.04, 0.008, z - 0.12 - t],
      [p0 - 0.04, 0.008, z - 0.12 + t],
    );
    B(p0, -0.045, z - 0.12, p1, 0.007, z + 0.12, 'tlr');
  }
  iron(0x77736b);
  for (const x of [p0 + 0.18, p1 - 0.18])
    g.tube(
      [
        [x, pd, pb + 0.06],
        [x, 0.0, pb + 0.06],
        [x, 0.35, pb + 0.0],
        [x, 0.3, pb - 0.16],
      ],
      0.015,
      6,
    );
  for (let i = 0; i < 5; i++)
    g.tube(
      [
        [p0 + 0.18, pd + 0.16 + i * 0.26, pb + 0.06],
        [p1 - 0.18, pd + 0.16 + i * 0.26, pb + 0.06],
      ],
      0.012,
      5,
    );
  f.done(ao);
  yield;
  at(RLAMP.pit[0], RLAMP.pit[1], RLAMP.pit[2], PI / 2);
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2 - 0.5));
  T.cage(1);
  g.mtx(null);
  g.pop();
  f.done();
  yield;
  at((p0 + p1) / 2, pd, -5.9);
  g.mat(M, 0x5d5a52, 0.5, 0.6);
  g.lathe(
    0,
    0,
    [
      [0.17, 0.001],
      [0.2, 0.09],
      [0.21, 0.09],
      [0.18, 0.012],
      [0.001, 0.012],
    ],
    16,
  );
  g.mat(P, 0x0c0a08, 0.04);
  g.disc(0, 0.055, 0, 0.188, 14);
  f.done(() => 0.5);
  yield;
  U();
  for (const x of [p0 - 0.12, p1 + 0.12])
    for (const z of [RTR.open + 0.02, pb - 0.12]) {
      for (let i = 0; i < 6; i++) {
        g.mat(K.paint, i & 1 ? 0xd8a81e : 0x1c1b19, 0.5, 0.1);
        g.lathe(
          x,
          z,
          [
            [0.018, 0.03 + i * 0.14],
            [0.018, 0.17 + i * 0.14],
          ],
          8,
        );
      }
      g.mat(K.concrete, 0x6c665a, 0.8);
      g.lathe(
        x,
        z,
        [
          [0.12, 0],
          [0.1, 0.05],
          [0.02, 0.06],
        ],
        12,
      );
      g.mat(K.paint, 0xd8a81e, 0.4);
      g.ball(x, 0.885, z, 0.026, 0.026, 8, 5);
    }
  g.mat(M, 0xb9862a, 0.45, 0.6);
  const chain = (a, b, y, s) =>
    g.tube(
      Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        return [lerp(a[0], b[0], t), y - s * Math.sin(t * PI), lerp(a[1], b[1], t)];
      }),
      0.009,
      4,
    );
  for (const y of [0.84, 0.48]) {
    chain([p0 - 0.12, RTR.open + 0.02], [p1 + 0.12, RTR.open + 0.02], y, 0.1);
    chain([p0 - 0.12, RTR.open + 0.02], [p0 - 0.12, pb - 0.12], y, 0.14);
    chain([p1 + 0.12, RTR.open + 0.02], [p1 + 0.12, pb - 0.12], y, 0.14);
  }
  f.solid(p0 - 0.2, RTR.open + 0.06, p1 + 0.2, pb - 0.2, 0.95);
  f.done(ao);
  yield;
  /* over it all: teak boards on beams, two iron pillars from a foundry that no longer exists */ for (let i = 0; i < 34; i++) {
    const a = lerp(r0, r1, i / 34),
      b = lerp(r0, r1, (i + 1) / 34) - 0.01,
      y = H - (i % 3) * 0.005,
      k = 0.8 + R() * 0.4;
    g.mat(K.timber, [0.23 * k, 0.155 * k, 0.1 * k], 0.98);
    g.quad([a, y, -D], [b, y, -D], [b, y, 0], [a, y, 0]);
  }
  g.mat(P, 0x0f0c09, 0.95);
  g.quad([r0, H + 0.003, -D], [r1, H + 0.003, -D], [r1, H + 0.003, 0], [r0, H + 0.003, 0]);
  wood(0x5c4230, 0.9);
  for (let z = -0.62; z > -D; z -= 0.74) B(r0, H - 0.17, z - 0.05, r1, H, z + 0.05, 't');
  wood(0x4f3827, 0.55);
  B(r0, H - 0.42, -5.03, r1, H - 0.15, -4.77, 't');
  f.done();
  yield;
  for (const x of [0.75, 4.75]) {
    g.mat(K.paint, 0x4d5f5c, 0.5, 0.35);
    g.lathe(
      x,
      -4.9,
      [
        [0.17, 0],
        [0.17, 0.08],
        [0.115, 0.12],
        [0.1, 0.2],
        [0.075, 0.26],
        [0.068, 1.9],
        [0.064, H - 0.8],
        [0.08, H - 0.74],
        [0.085, H - 0.66],
        [0.13, H - 0.55],
        [0.15, H - 0.5],
        [0.15, H - 0.42],
      ],
      16,
    );
    g.mat(P, 0xd8a81e, 0.55);
    g.lathe(
      x,
      -4.9,
      [
        [0.076, 0.55],
        [0.076, 0.75],
      ],
      16,
    );
    g.mat(P, 0x1b1a18, 0.6);
    g.lathe(
      x,
      -4.9,
      [
        [0.0765, 0.62],
        [0.0765, 0.68],
      ],
      16,
    );
    f.solid(x - 0.1, -5.0, x + 0.1, -4.8, 4);
  }
  f.done(ao);
  yield;
  /* walls: oil paint to shoulder height, lime above, smoked by winters of exhaust. After the fire soot needs more corners to lie on: bands of thirty centimetres */
  const t = 0.46,
    st1 = st.burnt ? 0.42 : 1.2,
    bands = (y0, y1) => {
      const n = st.burnt && y1 - y0 > 0.4 ? Math.round((y1 - y0) / 0.3) : 1;
      return Array.from({ length: n }, (_, k) => [lerp(y0, y1, k / n), lerp(y0, y1, (k + 1) / n)]);
    };
  for (const [q0, q1, c, ro] of [
    [0, 1.36, 0x3c6266, 0.4],
    [1.36, H, 0xb9b096, 0.9],
  ])
    for (const [y0, y1] of bands(q0, q1)) {
      g.mat(P, c, ro);
      O.wall([r0, 0], [r0, -D], y0, y1, [], st1);
      O.wall(
        [r0, -D],
        [r1, -D],
        y0,
        y1,
        [[4.32 - r0, 5.28 - r0, 0, 2.08], ...[-2.35, 0.55, 3.0].map(a => [a - r0, a + 1.25 - r0, 3.02, 3.72])],
        st.burnt ? 0.42 : 1.4,
      );
      O.wall([r1, -D], [r1, 0], y0, y1, [], st1);
      if (st.burnt) {
        f.done();
        yield;
      }
    }
  g.mat(P, 0x2a3a3c, 0.5);
  for (const [a, b] of [
    [
      [r0, 0],
      [r0, -D],
    ],
    [
      [r0, -D],
      [r1, -D],
    ],
    [
      [r1, -D],
      [r1, 0],
    ],
  ]) {
    const x0 = Math.min(a[0], b[0]),
      x1 = Math.max(a[0], b[0]),
      z0 = Math.min(a[1], b[1]),
      z1 = Math.max(a[1], b[1]);
    x0 === x1 ? B(x0 === r0 ? x0 : x0 - 0.008, 1.35, z0, x0 === r0 ? x0 + 0.008 : x0, 1.385, z1) : B(x0, 1.35, z0, x1, 1.385, z0 + 0.008);
  }
  const bays = RTH.bays.map(q => [q[0], q[1], 0, 3.62]);
  for (const [a, b, q0, q1, holes, z, c] of [
    [r0, 5.0, 0, 1.36, bays, t, 0x3c6266],
    [r0, 5.0, 1.36, H, bays, t, 0xb9b096],
    [5.0, r1, 3.14, H, [], 0.3, 0xb9b096],
    [8.7, r1, 0, 3.14, [], 0.24, 0xb9b096],
  ]) {
    for (const [y0, y1] of bands(q0, q1)) {
      g.mat(P, c, 0.85);
      O.wall(
        [b, -z],
        [a, -z],
        y0,
        y1,
        holes.map(q => [b - q[1], b - q[0], q[2], q[3]]),
        st.burnt ? 0.42 : 1.3,
      );
    }
    if (st.burnt) {
      f.done();
      yield;
    }
  }
  f.done();
  yield;
  /* the housings of the two shutters, each with its chain; the curtains themselves, seen from inside, move with those outside */ for (const [
    i,
    [a, b],
  ] of RTH.bays.entries()) {
    g.mat(K.galv, [0.36, 0.35, 0.32], 0.6, 0.45);
    gsheet(
      g,
      2,
      7,
      (u, v) => {
        const q = (v * PI) / 2;
        return [lerp(b, a, u), 3.22 + 0.62 * Math.cos(q), -0.3 - 0.56 * Math.sin(q)];
      },
      (u, v) => [u * 3.5, v],
    );
    B(a, 3.2, -0.86, b, 3.235, -0.28, 't');
    for (const x of [a, b - 0.015]) {
      g.push();
      g.sub(x, 0, 0, PI / 2);
      g.extrude(
        [
          [0.28, 3.22],
          [0.86, 3.22],
          [0.78, 3.55],
          [0.55, 3.77],
          [0.3, 3.84],
        ],
        [],
        0,
        0.015,
        true,
      );
      g.pop();
    }
    g.mat(M, 0x9a978e, 0.4, 0.8);
    for (const q of [0, 0.07])
      g.tube(
        [
          [b - 0.3 + q, 3.25, -0.8],
          [b - 0.3 + q, 0.95 + q, -0.8],
        ],
        0.006,
        4,
      );
    g.tube(
      [
        [b - 0.3, 0.95, -0.8],
        [b - 0.265, 0.9, -0.8],
        [b - 0.23, 1.02, -0.8],
      ],
      0.006,
      4,
    );
    part('sh' + i, () => {
      g.push();
      g.sub(0, 0, -0.19, 0);
      rthCurtain(g, a + 0.02, b - 0.02, 1);
      g.pop();
    });
    yield;
  }

  /* ---- left wall, from the lane inwards ---- */
  /* the board with the meter, three porcelain fuses and the big switch. Its lever is a part of its own */ at(r0, 0, -0.98, PI / 2);
  wood(0x4d3526, 0.6);
  B(-0.31, 1.1, 0, 0.31, 1.98, 0.03, 'b');
  g.mat(P, 0x23272a, 0.4);
  B(-0.24, 1.6, 0.03, -0.02, 1.9, 0.14, 'b');
  g.mat(P, 0xe6ecea, 0.12);
  B(-0.2, 1.74, 0.14, -0.06, 1.85, 0.143, 'b');
  g.mat(P, 0xb3241a, 0.5);
  B(-0.13, 1.755, 0.143, -0.125, 1.8, 0.144, 'b');
  g.mat(P, 0xe9e5d8, 0.25);
  for (let i = 0; i < 3; i++) {
    B(0.04 + i * 0.085, 1.64, 0.03, 0.11 + i * 0.085, 1.86, 0.085, 'b');
    g.mat(M, 0xb98b36, 0.35, 0.9);
    B(0.055 + i * 0.085, 1.73, 0.085, 0.095 + i * 0.085, 1.75, 0.092, 'b');
    g.mat(P, 0xe9e5d8, 0.25);
  }
  g.mat(K.paint, 0x4a5458, 0.5, 0.3);
  B(-0.22, 1.16, 0.03, 0.06, 1.5, 0.13, 'b');
  g.mat(P, 0xc8a01e, 0.5);
  B(-0.18, 1.42, 0.13, 0.02, 1.47, 0.132, 'b');
  wood(0x5a3a24, 0.5);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      g.mat(P, 0xf0ece0, 0.3);
      B(0.13 + i * 0.08, 1.18 + j * 0.13, 0.03, 0.19 + i * 0.08, 1.28 + j * 0.13, 0.038, 'b');
      B(0.15 + i * 0.08, 1.21 + j * 0.13, 0.038, 0.17 + i * 0.08, 1.245 + j * 0.13, 0.046, 'b');
    }
  g.mat(P, 0x8d8674, 0.7);
  g.tube(
    [
      [-0.13, 1.9, 0.05],
      [-0.13, 3.2, 0.05],
      [-0.1, 3.86, 0.05],
    ],
    0.016,
    6,
  );
  g.tube(
    [
      [0.1, 1.98, 0.03],
      [0.1, 3.7, 0.03],
    ],
    0.013,
    5,
  );
  g.tube(
    [
      [0.18, 1.98, 0.03],
      [0.18, 3.0, 0.03],
      [0.62, 3.05, 0.03],
      [0.9, 3.86, 0.04],
    ],
    0.011,
    5,
  );
  g.mat(P, 0xf4ecc8, 0.8);
  B(-0.3, 2.03, 0, 0.3, 2.2, 0.006, 'b');
  f.done();
  yield;
  part('lever', () => {
    at(r0, 0, -0.98, PI / 2);
    g.mat(M, 0x8d8f8c, 0.35, 0.8);
    B(0.06, 1.31, 0.07, 0.085, 1.35, 0.09);
    B(0.085, 1.315, 0.068, 0.105, 1.47, 0.092);
    g.mat(K.plastic, 0xa3221a, 0.35);
    B(0.078, 1.45, 0.06, 0.112, 1.52, 0.1);
  });
  f.solid(-0.32, 0, 0.32, 0.16, 2);
  yield;
  /* tins of paint on angle iron, drips down their sides */ at(r0, 0, -2.55, PI / 2);
  iron(0x55605c, 0.55);
  for (const x of [-0.98, 0, 0.98]) for (const z of [0.03, 0.36]) B(x - 0.018, 0, z - 0.018, x + 0.018, 2.12, z + 0.018, 'd');
  for (const y of [0.12, 0.62, 1.12, 1.62, 2.08]) B(-1.0, y - 0.02, 0.01, 1.0, y, 0.39, '');
  f.done(ao);
  yield;
  {
    const C = [0xa3241c, 0xd7a21c, 0x1f4f9a, 0xe7e2d2, 0x23262a, 0x2f7a54, 0xc05a1e, 0x7e2a45, 0x8aa5b0];
    for (let k = 0; k < 4; k++) {
      const y = [0.12, 0.62, 1.12, 1.62][k];
      sh(0.45, 1, y, y + 0.45, 0.39, 0.36, 0.45);
      let x = -0.93;
      while (x < 0.9) {
        const q = R.r(0.052, 0.088),
          h = R.r(0.1, 0.21),
          c = R.p(C),
          z = R.r(0.13, 0.27);
        if (x + q * 2 > 0.97) break;
        if (R.b(0.12)) {
          x += 0.12;
          continue;
        }
        g.mat(M, 0xa7a69e, 0.4, 0.75);
        g.lathe(
          x + q,
          z,
          [
            [q, y],
            [q, y + h * 0.93],
            [q * 1.06, y + h * 0.95],
            [q * 1.06, y + h],
            [q * 0.92, y + h - 0.006],
          ],
          14,
        );
        g.mat(P, c, 0.3);
        g.disc(x + q, y + h - 0.008, z, q * 0.92, 14);
        g.lathe(
          x + q,
          z,
          [
            [q * 1.012, y + h * 0.18],
            [q * 1.012, y + h * 0.72],
          ],
          14,
        );
        for (let i = 0; i < 3; i++) {
          const a = R.r(-0.9, 0.9);
          g.mat(P, c, 0.35);
          g.tube(
            [
              [x + q + Math.sin(a) * q * 1.05, y + h, z + Math.cos(a) * q * 1.05],
              [x + q + Math.sin(a) * q * 1.03, y + h * R.r(0.2, 0.7), z + Math.cos(a) * q * 1.03],
            ],
            0.005,
            4,
            0.003,
          );
        }
        x += q * 2 + R.r(0.01, 0.07);
      }
      f.done(ao);
      yield;
    }
  }
  f.put('cart', -0.55, 2.08, 0.2, { sx: 0.5, sy: 0.26, sz: 0.32, yaw: 0.08 });
  f.put('cart', 0.35, 2.08, 0.19, { sx: 0.62, sy: 0.2, sz: 0.34, yaw: -0.06, b: 0.8 });
  f.solid(-1.02, 0, 1.02, 0.4, 2.3);
  /* old exhausts and fan belts on nails, number plates of cars long gone */ at(r0, 0, -4.62, PI / 2);
  f.done();
  yield;
  for (let i = 0; i < 4; i++) {
    g.push();
    g.sub(R.r(-0.04, 0.04), 2.98 - i * 0.27, 0.1 + (i & 1) * 0.05, 0);
    T.pipe(1.55 + (i % 3) * 0.12, i & 1);
    g.pop();
  }
  for (let i = 0; i < 6; i++) {
    const x = -0.62 + i * 0.25,
      l = 0.34 + ((i * 7) % 5) * 0.05;
    g.mat(K.rubber, 0x1b1b1d, 0.7);
    g.tube(
      Array.from({ length: 13 }, (_, k) => {
        const a = (k / 12) * TAU;
        return [x + Math.sin(a) * 0.075 * (1 + 0.3 * Math.cos(a)), 1.86 - l / 2 + (Math.cos(a) * l) / 2, 0.03 + (i & 1) * 0.012];
      }),
      0.0065,
      4,
    );
    iron(0x8f8d86);
    g.tube(
      [
        [x, 1.86, 0],
        [x, 1.865, 0.06],
        [x, 1.88, 0.065],
      ],
      0.004,
      4,
    );
  }
  f.done();
  yield;
  /* tyres in two rows on a rail, more of them flat on the floor */ at(r0, 0, -6.45, PI / 2);
  iron(0x5a4a3c, 0.6);
  for (const x of [-0.78, 0.78]) for (const z of [0.1, 0.52]) B(x - 0.02, 0, z - 0.02, x + 0.02, 1.55, z + 0.02, 'd');
  for (const y of [0.42, 1.18]) for (const z of [0.16, 0.44]) B(-0.8, y - 0.02, z - 0.02, 0.8, y + 0.02, z + 0.02);
  f.done(ao);
  yield;
  for (const [n, y] of [
    [7, 0.42],
    [6, 1.18],
  ])
    for (let i = 0; i < n; i++) {
      if (n === 6 && i === 4) continue;
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2).setPosition(-0.64 + i * (n === 7 ? 0.213 : 0.235), y + 0.225, 0.3));
      T.tyre(0.3, 0.082, 16, i === 2);
      g.mtx(null);
      g.pop();
      if (i % 3 === 2) {
        f.done(ao);
        yield;
      }
    }
  f.solid(-0.84, 0, 0.84, 0.62, 1.7);
  f.done(ao);
  yield;
  /* the corner of the compressor: hose on the wall, spray gun, a mask */ at(r0 + 0.62, 0, -8.62, PI / 2 + 0.04);
  T.comp();
  f.solid(-0.62, -0.26, 0.62, 0.26, 1.0);
  f.done(ao);
  yield;
  at(r0, 0, -7.85, PI / 2);
  g.mat(K.paint, 0xa62a1e, 0.45, 0.25);
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 1.72, 0.05));
  g.lathe(
    0,
    0,
    [
      [0.05, 0],
      [0.05, 0.12],
      [0.17, 0.12],
      [0.17, 0.13],
      [0.001, 0.135],
    ],
    14,
  );
  g.mtx(null);
  g.pop();
  g.mat(K.rubber, 0xb3541e, 0.55);
  for (let i = 0; i < 5; i++)
    g.tube(
      Array.from({ length: 19 }, (_, k) => {
        const a = (k / 18) * TAU;
        return [Math.sin(a) * (0.11 + i * 0.012), 1.72 + Math.cos(a) * (0.11 + i * 0.012), 0.075 + i * 0.018];
      }),
      0.01,
      5,
    );
  g.tube(
    [
      [0.16, 1.7, 0.12],
      [0.18, 1.2, 0.1],
      [0.06, 0.82, 0.22],
      [-0.3, 0.6, 0.5],
      [-0.72, 0.56, 0.46],
    ],
    0.01,
    6,
  );
  f.done();
  yield;

  /* ---- back wall: racks of parts under three barred lights, a door that leads to nothing now ---- */
  U();
  for (const a of [-2.35, 0.55, 3.0]) {
    g.lay = 63;
    g.col = [0.95, 0.92, 0.8];
    g.ro = 0.3;
    g.me = 0;
    g.em = 0;
    g.us = 1;
    g.quad([a, 3.02, -D - 0.12], [a + 1.25, 3.02, -D - 0.12], [a + 1.25, 3.72, -D - 0.12], [a, 3.72, -D - 0.12]);
    g.mat(P, 0xa59c84, 0.9);
    g.push();
    g.sub(0, 0, -D, 0);
    O.reveal(a, a + 1.25, 3.02, 3.72, 0.12);
    g.pop();
    iron(0x3f3a34, 0.6);
    for (let i = 1; i < 6; i++)
      g.tube(
        [
          [a + i * 0.208, 3.02, -D - 0.05],
          [a + i * 0.208, 3.72, -D - 0.05],
        ],
        0.009,
        5,
      );
    wood(0x55402f, 0.6);
    B(a + 0.6, 3.02, -D - 0.11, a + 0.65, 3.72, -D - 0.08);
    B(a, 3.35, -D - 0.11, a + 1.25, 3.39, -D - 0.08);
  }
  wood(0x5d4634, 0.55);
  B(4.24, 0, -D, 4.33, 2.17, -D + 0.04, 'b');
  B(5.27, 0, -D, 5.36, 2.17, -D + 0.04, 'b');
  B(4.24, 2.08, -D, 5.36, 2.18, -D + 0.04, 'b');
  f.done();
  yield;
  /* the back door: planks and two iron straps, once shut, once turned into the little room behind it */ const door = () => {
    g.mat(K.timber, 0x46605c, 0.6);
    B(0, 0, -0.05, 0.96, 2.08, 0, '');
    for (let i = 0; i < 4; i++) {
      g.mat(K.timber, i & 1 ? 0x6d8f86 : 0x5f8078, 0.6);
      B(0.02 + i * 0.235, 0.03, 0, 0.24 + i * 0.235, 2.05, 0.014, 'b');
    }
    iron(0x4a463e);
    for (const y of [0.45, 1.55]) B(0.04, y, 0.012, 0.92, y + 0.07, 0.026, 'b');
    B(0.8, 1.02, 0.01, 0.9, 1.16, 0.05, 'b');
  };
  part('bed0', () => {
    g.push();
    g.sub(4.32, 0, -D - 0.05, 0);
    door();
    g.pop();
    g.mat(P, 0x0c0a08, 0.95);
    g.quad([4.3, 0, -D - 0.13], [5.3, 0, -D - 0.13], [5.3, 2.1, -D - 0.13], [4.3, 2.1, -D - 0.13]);
  });
  part('bed1', () => {
    const x0 = 3.35,
      x1 = 6.25,
      z1 = -RTH.d + 0.14,
      h = 2.45;
    g.push();
    g.sub(4.33, 0, -D - 0.06, PI / 2 - 0.06);
    door();
    g.pop();
    g.mat(K.concrete, [0.34, 0.3, 0.25], 0.6);
    g.quad([x0, 0.004, -D + 0.02], [x1, 0.004, -D + 0.02], [x1, 0.004, z1], [x0, 0.004, z1]);
    g.mat(P, 0xa89a7c, 0.9);
    O.wall([x0, -D - 0.1], [x0, z1], 0, h);
    O.wall([x0, z1], [x1, z1], 0, h);
    O.wall([x1, z1], [x1, -D - 0.1], 0, h);
    O.wall([x1, -D - 0.1], [x0, -D - 0.1], 0, h, [[x1 - 5.28, x1 - 4.32, 0, 2.08]]);
    g.mat(K.timber, 0x6a5440, 0.8);
    g.quad([x0, h, z1], [x1, h, z1], [x1, h, -D - 0.1], [x0, h, -D - 0.1]);
    /* a rope cot, a grey blanket with a red stripe, a pillow; his shirt on a nail, a bulb, a crate for the lamp and the book */ const cz =
        z1 + 0.47,
      c0 = 3.45,
      c1 = 5.32;
    wood(0x7d5a3c, 0.5);
    for (const a of [c0 + 0.04, c1 - 0.04])
      for (const b of [-0.38, 0.38])
        g.lathe(
          a,
          cz + b,
          [
            [0.022, 0],
            [0.034, 0.2],
            [0.026, 0.4],
            [0.036, 0.47],
            [0.001, 0.5],
          ],
          8,
        );
    for (const b of [-0.38, 0.38])
      g.tube(
        [
          [c0, 0.4, cz + b],
          [c1, 0.4, cz + b],
        ],
        0.026,
        7,
      );
    for (const a of [c0 + 0.04, c1 - 0.04])
      g.tube(
        [
          [a, 0.4, cz - 0.38],
          [a, 0.4, cz + 0.38],
        ],
        0.026,
        7,
      );
    f.solid(c0 - 0.02, cz - 0.42, c1 + 0.02, cz + 0.42, 0.5);
    f.solid(5.4, cz - 0.24, 5.82, cz + 0.2, 0.45);
    g.mat(K.jute, 0xd8c49a, 0.95);
    g.quad([c0, 0.405, cz + 0.37], [c1, 0.405, cz + 0.37], [c1, 0.405, cz - 0.37], [c0, 0.405, cz - 0.37]);
    g.mat(K.cotton, 0xd9d2c0, 0.95);
    B(c0 + 0.02, 0.41, cz - 0.36, c1 - 0.03, 0.47, cz + 0.36, 'd');
    O.cover(c0 + 0.52, 0.485, cz - 0.37, c1 - 0.02, cz + 0.37, 0x5f666b, 0x9a2c22, 0x5f666b, true, 0);
    g.mat(K.cotton, 0xe6dfcc, 0.95);
    g.push();
    g.sub(c0 + 0.26, 0, cz, 0);
    g.lathe(
      0,
      0,
      [
        [0.001, 0.47],
        [0.2, 0.48],
        [0.24, 0.52],
        [0.2, 0.575],
        [0.001, 0.59],
      ],
      16,
      0,
      TAU,
      true,
      1.35,
    );
    g.pop();
    iron(0x8a8678);
    g.tube(
      [
        [x1 - 0.001, 1.78, cz + 0.35],
        [x1 - 0.06, 1.79, cz + 0.35],
        [x1 - 0.07, 1.82, cz + 0.35],
      ],
      0.005,
      5,
    );
    g.push();
    g.sub(x1 - 0.02, 1.76, cz + 0.35, -PI / 2);
    O.shirt(0x2f6a6a, 0x24504f);
    g.pop();
    g.mat(P, 0x23211f, 0.7);
    g.tube(
      [
        [4.85, 1.98, cz + 0.5],
        [4.85, h, cz + 0.5],
      ],
      0.004,
      4,
    );
    g.mat(P, 0xffd9a0, 0.3, 0, 0.9);
    g.ball(4.85, 1.94, cz + 0.5, 0.034, 0.042, 9, 6);
    wood(0x8a6a48, 0.6);
    B(5.42, 0, cz - 0.22, 5.8, 0.42, cz + 0.18, 'd');
    g.mat(K.cotton, 0x7a3a2a, 0.9);
    B(5.5, 0.42, cz - 0.1, 5.66, 0.445, cz + 0.1);
  });
  yield;
  /* four bays of slotted angle: boxes with the names of cars, gaskets, brake shoes, starters, bearings, bulbs */ at(1.85, 0, -D, 0);
  iron(0x6b7a78, 0.5);
  const bay = 1.05,
    x0 = -2.1;
  for (let i = 0; i <= 4; i++)
    for (const z of [0.03, 0.4]) B(x0 + i * bay - 0.018, 0, z - 0.018, x0 + i * bay + 0.018, 2.3, z + 0.018, 'd');
  const ys = [0.14, 0.56, 0.98, 1.4, 1.82, 2.24];
  for (const y of ys) {
    B(x0, y - 0.022, 0.01, x0 + 4 * bay, y, 0.43, '');
  }
  f.done(ao);
  yield;
  f.solid(x0 - 0.03, 0, x0 + 4 * bay + 0.03, 0.45, 2.5);
  yield;
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 5; k++) {
      const y = ys[k],
        hm = 0.4;
      let x = x0 + i * bay + 0.04;
      const e = x0 + (i + 1) * bay - 0.04;
      sh(0.36, 1, y, y + hm, 0.42, 0.4, 0.5);
      const kind = (i * 3 + k * 5) % 7;
      while (x < e - 0.06) {
        const q = kind === 0 || kind === 5 ? 0 : kind === 1 ? 1 : kind === 2 ? 2 : kind === 3 ? 3 : kind === 4 ? 4 : 5;
        if (R.b(0.1)) {
          x += 0.1;
          continue;
        }
        if (q === 0) {
          const w = R.r(0.13, 0.26),
            h = R.r(0.1, 0.22),
            n = R.i(1, 2);
          if (x + w > e) break;
          let yy = y;
          for (let j = 0; j < n && yy + h < y + hm - 0.02; j++) {
            const c = R.p([0x2f5a86, 0xa8301f, 0xd5b03a, 0x3f7a56, 0xb8a684, 0xd8d2c2]);
            f.put('box', x + w / 2, yy, 0.24 + R.r(-0.03, 0.03), {
              sx: w - 0.012,
              sy: h,
              sz: 0.26,
              yaw: R.r(-0.06, 0.06),
              t1: tcol('#' + c.toString(16).padStart(6, '0')),
              b: R.r(0.7, 0.95),
            });
            yy += h;
          }
          x += w + 0.01;
        } else if (q === 1) {
          /* round gaskets and brake shoes in a row */ const w = 0.11;
          if (x + w > e) break;
          g.mat(M, R.b(0.5) ? 0x6b665c : 0x8f8b80, 0.5, 0.6);
          g.push();
          g.mtx(new M4().makeRotationX(PI / 2 - 0.25).setPosition(x + 0.055, y + 0.12, 0.24));
          g.lathe(
            0,
            0,
            [
              [0.075, 0],
              [0.115, 0],
              [0.115, 0.028],
              [0.075, 0.028],
              [0.075, 0],
            ],
            14,
            0.5,
            PI + 1.6,
          );
          g.mtx(null);
          g.pop();
          x += w * R.r(0.45, 0.9);
        } else if (q === 2) {
          /* open bins of bolts */ const w = 0.24;
          if (x + w > e) break;
          g.mat(K.plastic, R.p([0x2a5a8a, 0xb03a22, 0x3f7a56]), 0.5);
          B(x, y, 0.08, x + w - 0.015, y + 0.005, 0.4);
          B(x, y, 0.08, x + 0.008, y + 0.13, 0.4);
          B(x + w - 0.023, y, 0.08, x + w - 0.015, y + 0.13, 0.4);
          B(x, y, 0.392, x + w - 0.015, y + 0.075, 0.4);
          B(x, y, 0.08, x + w - 0.015, y + 0.13, 0.088);
          g.mat(M, R.p([0x9a9890, 0x7d7566, 0xb0894a]), 0.45, 0.75);
          for (let j = 0; j < (fine ? 14 : 5); j++) {
            const X = x + R.r(0.03, w - 0.05),
              Z = R.r(0.13, 0.36),
              a = R() * TAU;
            beamAt(
              g,
              [X, y + 0.05 + R() * 0.03, Z],
              [X + Math.cos(a) * 0.05, y + 0.055 + R() * 0.03, Z + Math.sin(a) * 0.05],
              0.012,
              0.012,
            );
          }
          x += w;
        } else if (q === 3) {
          /* a starter or a dynamo */ const w = 0.2;
          if (x + w > e) break;
          g.push();
          g.mtx(new M4().makeRotationX(PI / 2).setPosition(x + 0.09, y + 0.075, 0.1));
          g.mat(M, R.p([0x55514a, 0x3f4a4c, 0x7a7468]), 0.5, 0.6);
          g.lathe(
            0,
            0,
            [
              [0.001, 0],
              [0.055, 0],
              [0.072, 0.02],
              [0.072, 0.17],
              [0.05, 0.19],
              [0.022, 0.2],
              [0.022, 0.25],
              [0.001, 0.25],
            ],
            12,
          );
          g.mtx(null);
          g.pop();
          x += w;
        } else if (q === 4) {
          /* filters and tins */ const c = R.p([0xd9b52c, 0xd8d4c6, 0x2a5a8a]),
            rr = 0.045,
            h = 0.13;
          if (x + rr * 2 > e) break;
          for (const z of [0.14, 0.3]) {
            g.mat(P, c, 0.4);
            g.lathe(
              x + rr,
              z,
              [
                [rr, y],
                [rr, y + h - 0.012],
                [rr * 0.9, y + h],
                [0.001, y + h],
              ],
              12,
            );
            g.mat(P, 0x23262a, 0.5);
            g.lathe(
              x + rr,
              z,
              [
                [rr * 1.01, y + 0.035],
                [rr * 1.01, y + 0.075],
              ],
              12,
            );
          }
          x += rr * 2 + 0.012;
        } else {
          /* folded gunny, rolls of cable */ const w = 0.22;
          if (x + w > e) break;
          g.mat(P, R.p([0xa62a1e, 0x23262a, 0xc99a2c, 0x2f5a86]), 0.5);
          for (let j = 0; j < 4; j++)
            g.tube(
              Array.from({ length: 13 }, (_, m) => {
                const a = (m / 12) * TAU;
                return [x + 0.1 + Math.sin(a) * 0.085, y + 0.015 + j * 0.018, 0.24 + Math.cos(a) * 0.085];
              }),
              0.009,
              4,
            );
          x += w;
        }
      }
      f.done(ao);
      yield;
    }
  sh(0.8, 1);
  for (const [x, w, h] of [
    [-1.7, 0.55, 0.34],
    [-1.05, 0.42, 0.42],
    [-0.3, 0.6, 0.28],
    [0.5, 0.44, 0.38],
    [1.75, 0.5, 0.3],
  ])
    f.put('cart', x, 2.24, 0.23, { sx: w, sy: h, sz: 0.4, yaw: R.r(-0.08, 0.08), b: R.r(0.7, 0.95) });
  g.push();
  g.sub(1.1, 2.3, 0.25, 0.1);
  T.pipe(1.2, 1);
  g.pop();
  f.done();
  yield;

  /* ---- right wall: his bench, and over it the board with the outlines of tools ---- */
  const bz = -6.2;
  at(r1, 0, bz, -PI / 2);
  g.mat(K.timber, 0x8a6646, 0.55);
  for (let i = 0; i < 4; i++) B(-2.02, 0.84, 0.02 + i * 0.188, 2.02, 0.9, 0.2 + i * 0.188, '');
  wood(0x5d422c, 0.6);
  for (const x of [-1.92, -0.62, 0.62, 1.92]) for (const z of [0.08, 0.68]) B(x - 0.045, 0, z - 0.045, x + 0.045, 0.84, z + 0.045, 'td');
  B(-1.95, 0.72, 0.64, 1.95, 0.84, 0.7);
  B(-1.95, 0.2, 0.06, 1.95, 0.235, 0.72);
  for (const x of [-1.27, 0, 1.27]) {
    wood(0x6b4c33, 0.5);
    B(x - 0.5, 0.735, 0.7, x + 0.5, 0.828, 0.715, 'b');
    g.mat(K.brass, 0xa87f36, 0.4, 0.9);
    B(x - 0.06, 0.77, 0.715, x + 0.06, 0.79, 0.735);
  }
  f.done(ao);
  yield;
  f.solid(-2.04, 0, 2.04, 0.78, 0.92);
  yield;
  g.mat(P, 0x2d5a5c, 0.75);
  B(-1.74, 1.16, 0, 1.7, 2.46, 0.024, 'b');
  wood(0x5d422c, 0.5);
  for (const q of [
    [-1.78, 1.12, 1.74, 1.17],
    [-1.78, 2.45, 1.74, 2.5],
    [-1.78, 1.12, -1.73, 2.5],
    [1.69, 1.12, 1.74, 2.5],
  ])
    B(q[0], q[1], 0, q[2], q[3], 0.034, 'b');
  {
    /* name, length, where, how high it hangs, turned, 1 = still there. What is missing he sold, one by one: the board remembers */ const L =
      [];
    [1, 0, 1, 0, 0, 1, 1, 0].forEach((k, i) => L.push(['open', 0.27 - i * 0.021, -1.6 + i * 0.098, 2.38, 0, k]));
    [0, 1, 0, 0, 1, 0].forEach((k, i) => L.push(['ring', 0.26 - i * 0.022, -0.74 + i * 0.098, 2.38, 0, k]));
    L.push(
      ['ham', 0.32, 0.02, 2.38, 0, 1],
      ['ham', 0.27, 0.2, 2.38, 0, 0],
      ['mal', 0.33, 0.4, 2.38, 0, 1],
      ['adj', 0.27, 0.62, 2.38, 0, 0],
      ['adj', 0.2, 0.76, 2.38, 0, 1],
      ['saw', 0.32, 1.2, 2.2, 0, 1],
      ['saw', 0.28, 1.18, 1.98, 0, 0],
    );
    [1, 1, 0, 1, 0, 0, 1].forEach((k, i) => L.push(['drv', 0.26 - (i % 4) * 0.035, -1.6 + i * 0.078, 1.96, 0, k]));
    [0, 1, 0, 1].forEach((k, i) => L.push(['pli', 0.21 - (i & 1) * 0.03, -0.98 + i * 0.118, 1.96, 0, k]));
    [1, 0, 0, 1].forEach((k, i) => L.push(['fil', 0.3 - i * 0.03, -0.46 + i * 0.075, 1.98, 0, k]));
    L.push(
      ['cla', 0.2, -0.08, 1.92, 0, 0],
      ['cla', 0.16, 0.1, 1.9, 0, 1],
      ['she', 0.24, 0.3, 1.96, 0, 0],
      ['gun', 0.24, 0.48, 1.92, 0, 0],
      ['key', 0.26, 0.68, 1.94, 0, 1],
      ['key', 0.2, 0.88, 1.92, 0, 0],
      ['dial', 0.19, 1.52, 1.86, 0, 0],
      ['open', 0.34, -0.4, 1.34, PI / 2, 0],
      ['ring', 0.32, -0.4, 1.43, PI / 2, 0],
    );
    for (const [n, [k, l, x, y, a, there]] of L.entries()) {
      if (n % 6 === 5) {
        f.done();
        yield;
      }
      const S = RTOOL[k](l);
      g.push();
      g.mtx(a ? new M4().makeRotationZ(a).setPosition(x, y, 0) : new M4().makeTranslation(x, y - l, 0));
      toolFlat(g, S, 0.0245, 0.0006, true);
      if (there || st.grow) toolFlat(g, S, 0.034, 0.008, false);
      g.mtx(null);
      g.pop();
      g.mat(K.metal, 0x8d8a80, 0.4, 0.8);
      g.box(x - 0.002, y - 0.012, 0.024, x + 0.002, y - 0.008, 0.048);
    }
    f.done();
    yield;
    /* on the big hook: his two jack stands, both in their place, each in its white outline */ for (const x of [-1.46, -1.02]) {
      g.mat(P, 0xe9e6da, 0.8);
      g.extrude(
        [
          [x - 0.175, 1.225],
          [x + 0.175, 1.225],
          [x + 0.175, 1.25],
          [x + 0.075, 1.45],
          [x + 0.06, 1.6],
          [x - 0.06, 1.6],
          [x - 0.075, 1.45],
          [x - 0.175, 1.25],
        ],
        [],
        0.024,
        0.0252,
      );
      iron(0x8a8a84);
      g.tube(
        [
          [x, 1.612, 0.024],
          [x, 1.605, 0.15],
          [x, 1.63, 0.165],
        ],
        0.006,
        5,
      );
      g.push();
      g.sub(x, 1.235, 0.15, 0.785);
      T.stand(0.34);
      g.pop();
    }
    f.done(ao);
    yield;
    /* sockets on a rail, half the pegs empty */ iron(0x5a5f60);
    B(0.1, 1.36, 0.024, 1.56, 1.39, 0.05, 'b');
    for (let i = 0; i < 15; i++) {
      const x = 0.16 + i * 0.094,
        q = 0.011 + i * 0.0009;
      g.mat(M, 0x9a9a94, 0.3, 0.85);
      g.tube(
        [
          [x, 1.375, 0.05],
          [x, 1.375, 0.075],
        ],
        0.005,
        4,
      );
      if (st.grow || (i * 7) % 5 > 1) {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 1.375, 0.058));
        g.lathe(
          0,
          0,
          [
            [q * 0.8, 0],
            [q, 0.004],
            [q, 0.034],
            [q * 0.7, 0.036],
            [q * 0.55, 0.02],
            [0.001, 0.02],
          ],
          10,
        );
        g.mtx(null);
        g.pop();
      }
    }
    f.done();
    yield;
  }
  /* on the bench: what he was doing when he stopped */ at(r1 - 0.42, 0.9, bz + 1.62, -PI / 2 + PI);
  T.vice();
  f.done();
  yield;
  at(r1 - 0.3, 0.9, bz - 1.72, -PI / 2);
  T.grind();
  f.done();
  yield;
  at(r1 - 0.52, 0.9, bz + 0.98, -1.2);
  T.oiler(1);
  f.done();
  yield;
  at(r1 - 0.28, 0.9, bz + 1.12, 0.4);
  T.oiler(0.7);
  f.done();
  yield;
  at(r1 - 0.6, 0.901, bz + 0.62, 0);
  if (st.burnt) burstGlass(g);
  else T.cup();
  f.done();
  yield;
  at(r1 - 0.2, 0.9, bz - 0.92, -PI / 2 + 0.12);
  f.put('radio', 0, 0, 0, { s: 0.36, t1: tcol('#7a3a1c') });
  at(r1 - 0.34, 0.901, bz + 0.02, -PI / 2 + 0.1);
  /* a carburettor in pieces on last month's newspaper, screws in a lid in the order they came out */ g.mat(P, 0xcfc8b4, 0.9);
  g.quad([-0.3, 0.002, 0.2], [0.3, 0.002, 0.16], [0.28, 0.002, -0.22], [-0.31, 0.002, -0.18]);
  g.mat(P, 0x55524b, 0.9);
  for (let c = 0; c < 4; c++)
    for (let i = 0; i < 9; i++) {
      const x = -0.27 + c * 0.143,
        z = 0.15 - i * 0.036;
      if (c === 1 && i < 4) continue;
      g.quad([x, 0.003, z], [x + 0.12, 0.003, z], [x + 0.12, 0.003, z - 0.012], [x, 0.003, z - 0.012]);
    }
  g.mat(P, 0x6d6a62, 0.9);
  g.quad([-0.125, 0.003, 0.15], [0.0, 0.003, 0.148], [0.0, 0.003, 0.02], [-0.125, 0.003, 0.022]);
  g.mat(M, 0xa7a397, 0.4, 0.75);
  g.lathe(
    -0.02,
    -0.04,
    [
      [0.04, 0.003],
      [0.042, 0.03],
      [0.03, 0.034],
      [0.03, 0.075],
      [0.044, 0.08],
      [0.044, 0.092],
      [0.026, 0.093],
      [0.024, 0.05],
      [0.001, 0.05],
    ],
    14,
  );
  g.box(0.02, 0.02, -0.06, 0.075, 0.055, -0.02);
  g.push();
  g.mtx(new M4().makeRotationZ(PI / 2).setPosition(-0.03, 0.045, -0.04));
  g.lathe(
    0,
    0,
    [
      [0.016, 0],
      [0.016, 0.05],
      [0.024, 0.052],
      [0.024, 0.06],
      [0.001, 0.061],
    ],
    10,
  );
  g.mtx(null);
  g.pop();
  g.mat(K.brass, 0xb98b36, 0.35, 0.9);
  for (const [x, z, a] of [
    [0.14, -0.02, 0.4],
    [0.17, 0.03, 1.2],
    [0.12, 0.06, 2.0],
    [0.21, -0.05, 0.1],
  ])
    beamAt(g, [x, 0.008, z], [x + Math.cos(a) * 0.035, 0.008, z + Math.sin(a) * 0.035], 0.008, 0.008);
  g.mat(M, 0xb4b2a8, 0.35, 0.8);
  g.lathe(
    0.18,
    0.12,
    [
      [0.04, 0.003],
      [0.042, 0.014],
      [0.039, 0.014],
      [0.038, 0.005],
      [0.001, 0.005],
    ],
    14,
  );
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    g.box(
      0.18 + Math.sin(a) * 0.024 - 0.003,
      0.005,
      0.12 + Math.cos(a) * 0.024 - 0.003,
      0.18 + Math.sin(a) * 0.024 + 0.003,
      0.012,
      0.12 + Math.cos(a) * 0.024 + 0.003,
    );
  }
  g.push();
  g.mtx(new M4().makeRotationX(-PI / 2).setPosition(-0.2, 0.006, 0.12));
  toolFlat(g, RTOOL.drv(0.2), 0, 0.012, false);
  g.mtx(null);
  g.pop();
  g.push();
  g.mtx(
    new M4()
      .makeRotationX(-PI / 2)
      .multiply(new M4().makeRotationZ(1.1))
      .setPosition(0.3, 0.004, 0.02),
  );
  toolFlat(g, RTOOL.open(0.19), 0, 0.007, false);
  g.mtx(null);
  g.pop();
  f.done();
  yield;
  /* a cabinet of little drawers, one always open; jars of nails; a rag; under the bench what may be needed one day */ at(
    r1 - 0.17,
    0.9,
    bz - 0.35,
    -PI / 2,
  );
  wood(0x7d5636, 0.5);
  B(-0.24, 0, -0.13, 0.24, 0.33, 0.1);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const o = i === 2 && j === 1 ? 0.09 : 0;
      wood(0x916745, 0.45);
      B(-0.23 + i * 0.117, 0.012 + j * 0.079, 0.1, -0.12 + i * 0.117, 0.083 + j * 0.079, 0.112 + o, o ? '' : 'b');
      g.mat(K.brass, 0xb98b36, 0.35, 0.9);
      g.ball(-0.175 + i * 0.117, 0.045 + j * 0.079, 0.118 + o, 0.009, 0.009, 6, 4);
    }
  f.done(ao);
  yield;
  for (let i = 0; i < 3; i++)
    f.put('jar', -0.55 - i * 0.12, 0, 0.02, {
      sx: 0.1,
      sy: 0.13,
      sz: 0.1,
      t1: tcol(['#8a8478', '#6a5a44', '#a08a5a'][i]),
      t2: tcol('#a62a1e'),
    });
  g.mat(K.cotton, 0x8a3b2a, 0.95);
  gsheet(
    g,
    6,
    5,
    (u, v) => {
      const x = 0.34 + u * 0.3,
        z = 0.1 + v * 0.24;
      return [x, 0.006 + 0.018 * Math.abs(Math.sin(u * 7 + v * 5)) * (1 - Math.abs(u - 0.5)), z, 0.8 + 0.2 * Math.sin(u * 9 - v * 6)];
    },
    (u, v) => [u * 0.3, v * 0.24],
  );
  f.done();
  yield;
  at(r1 - 0.38, 0.235, bz, -PI / 2);
  f.put('crate', -1.45, 0, 0.02, { sx: 0.52, sy: 0.3, sz: 0.42, t1: tcol('#8a6a44'), yaw: 0.05 });
  f.put('crate', -0.05, 0, 0.03, { sx: 0.5, sy: 0.28, sz: 0.4, t1: tcol('#6f7a5a'), yaw: -0.08 });
  f.put('cart', 0.62, 0, 0.02, { sx: 0.4, sy: 0.3, sz: 0.36, yaw: 0.1, b: 0.8 });
  g.push();
  g.sub(1.12, 0, 0.05, 0.2);
  T.batt();
  g.pop();
  g.push();
  g.sub(1.52, 0, -0.02, -0.1);
  T.batt(0x22262c);
  g.pop();
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2).setPosition(-0.72, 0.16, 0.05));
  g.mat(M, 0x6b675c, 0.5, 0.65);
  g.lathe(
    0,
    0,
    [
      [0.05, 0],
      [0.14, 0],
      [0.14, 0.03],
      [0.05, 0.035],
    ],
    20,
  );
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    g.box(
      Math.sin(a) * 0.148 - 0.012,
      0.002,
      Math.cos(a) * 0.148 - 0.012,
      Math.sin(a) * 0.148 + 0.012,
      0.028,
      Math.cos(a) * 0.148 + 0.012,
      '',
    );
  }
  g.mtx(null);
  g.pop();
  f.done(ao);
  yield;
  /* the pillar drill, a shelf of oil cans; his stool, turned a little to the light, a cushion of folded gunny on it */ at(
    r1 - 0.36,
    0,
    -8.82,
    -PI / 2,
  );
  T.drill();
  f.solid(-0.2, -0.26, 0.2, 0.22, 1.7);
  f.done(ao);
  yield;
  at(RLAMP.stool[0], 0, RLAMP.stool[1], 0.35);
  wood(0x6d4c32, 0.42);
  g.lathe(
    0,
    0,
    [
      [0.001, 0.455],
      [0.165, 0.455],
      [0.172, 0.465],
      [0.172, 0.482],
      [0.16, 0.49],
      [0.001, 0.488],
    ],
    18,
  );
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + 0.78;
    g.tube(
      [
        [Math.sin(a) * 0.115, 0.46, Math.cos(a) * 0.115],
        [Math.sin(a) * 0.185, 0, Math.cos(a) * 0.185],
      ],
      0.019,
      7,
      0.015,
    );
  }
  for (const h of [0.16, 0.27])
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.78,
        b = a + PI / 2,
        q = lerp(0.185, 0.115, h / 0.46);
      if (h > 0.2 && i & 1) continue;
      g.tube(
        [
          [Math.sin(a) * q, h, Math.cos(a) * q],
          [Math.sin(b) * q, h, Math.cos(b) * q],
        ],
        0.011,
        5,
      );
    }
  g.mat(K.jute, 0xb99a68, 0.95);
  B(-0.13, 0.488, -0.12, 0.13, 0.508, 0.12, 'd');
  B(-0.12, 0.508, -0.11, 0.115, 0.526, 0.115, 'd');
  f.done(ao);
  yield;
  f.solid(-0.17, -0.17, 0.17, 0.17, 0.5);
  yield;

  /* ---- in the middle: an engine on its cradle under the chain hoist, jack, stands, toolbox ---- */
  at(6.05, 0, -8.25, 0.22);
  T.engine();
  f.solid(-0.33, -0.36, 0.33, 0.36, 1.05);
  f.done(ao);
  yield;
  U();
  iron(0x7a3a24, 0.55);
  B(6.0, 3.7, -D, 6.1, 3.86, -6.6);
  B(5.96, 3.7, -D, 6.14, 3.715, -6.6);
  g.mat(K.paint, 0xd0a01e, 0.45, 0.25);
  B(5.93, 3.48, -8.36, 6.17, 3.68, -8.14);
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2).setPosition(6.05, 3.34, -8.36));
  g.lathe(
    0,
    0,
    [
      [0.001, 0],
      [0.13, 0],
      [0.14, 0.02],
      [0.14, 0.18],
      [0.13, 0.2],
      [0.001, 0.2],
    ],
    16,
  );
  g.mtx(null);
  g.pop();
  g.mat(M, 0x9c988c, 0.4, 0.8);
  for (const [x, y] of [
    [6.05, 1.75],
    [6.17, 0.9],
    [6.2, 0.95],
  ])
    g.tube(
      [
        [x, 3.3, -8.25],
        [x, y, -8.25],
      ],
      0.008,
      4,
    );
  g.tube(
    [
      [6.05, 1.75, -8.25],
      [6.02, 1.68, -8.25],
      [6.05, 1.62, -8.25],
      [6.09, 1.66, -8.25],
    ],
    0.014,
    6,
  );
  g.tube(
    [
      [6.05, 1.64, -8.25],
      [5.95, 1.05, -8.05],
    ],
    0.007,
    4,
  );
  g.tube(
    [
      [6.05, 1.64, -8.25],
      [6.12, 1.05, -8.46],
    ],
    0.007,
    4,
  );
  f.done();
  yield;
  at(0.74, 0, -3.35, 0.12);
  T.jack();
  f.solid(-0.16, -0.36, 0.16, 0.3, 0.4);
  f.done(ao);
  yield;
  at(0.62, 0, -5.75, 1.15);
  T.toolbox(0xa62a1e, 1);
  f.solid(-0.26, -0.26, 0.26, 0.26, 0.3);
  f.done(ao);
  yield;
  at(0.72, 0, -7.35, 0.06);
  wood(0x6a5038, 0.6);
  B(-0.24, 0.06, -0.52, 0.24, 0.085, 0.52);
  g.mat(K.leather, 0x2a2320, 0.5);
  B(-0.18, 0.085, 0.34, 0.18, 0.12, 0.52);
  iron();
  for (const x of [-0.2, 0.2]) for (const z of [-0.45, 0.45]) g.ball(x, 0.03, z, 0.03, 0.03, 7, 4);
  f.solid(-0.25, -0.53, 0.25, 0.53, 0.15);
  f.done(ao);
  yield;
  /* drums and a hand pump, red buckets of sand nobody has ever needed */ for (const [u, v, c] of [
    [7.25, -9.08, 0x1f4c78],
    [7.88, -9.12, 0x8d2a1f],
  ]) {
    at(u, 0, v, u);
    T.drum(c);
    f.solid(-0.27, -0.27, 0.27, 0.27, 0.95);
    f.done(ao);
    yield;
  }
  at(7.25, 0.88, -9.08, 0.6);
  g.mat(M, 0x8f8b80, 0.4, 0.75);
  g.tube(
    [
      [0.16, 0, 0],
      [0.16, 0.42, 0],
      [0.34, 0.46, 0],
      [0.36, 0.3, 0],
    ],
    0.017,
    7,
  );
  g.lathe(
    0.16,
    0,
    [
      [0.035, 0.2],
      [0.05, 0.24],
      [0.05, 0.34],
      [0.035, 0.38],
    ],
    10,
  );
  g.tube(
    [
      [0.16, 0.3, 0.05],
      [0.16, 0.3, 0.11],
      [0.06, 0.22, 0.13],
    ],
    0.008,
    5,
  );
  f.done();
  yield;
  at(0, 0, -D, 0);
  for (let i = 0; i < 3; i++) {
    const x = 5.72 + i * 0.36;
    iron();
    g.tube(
      [
        [x, 1.62, 0],
        [x, 1.62, 0.13],
        [x, 1.66, 0.14],
      ],
      0.006,
      4,
    );
    f.done();
    yield;
    f.put('bucket', x, 1.18, 0.15, { s: 0.27, t1: tcol('#b3241a') });
  }
  f.done();
  yield;

  /* ---- the office: a wall of wood and glass, so that he could see the lane and the bench from one chair ---- */
  const frameWall = (len, o = {}) => {
    wood(0x6e4d33, 0.45);
    const n = Math.max(1, Math.round(len / 0.82));
    B(0, 0, -0.03, len, 0.07, 0.03);
    B(0, 0.98, -0.035, len, 1.05, 0.035);
    B(0, 2.1, -0.035, len, 2.18, 0.035);
    for (let i = 0; i <= n; i++) {
      const x = ((len - 0.06) * i) / n;
      B(x, 0, -0.032, x + 0.06, 2.18, 0.032);
    }
    wood(0x82603f, 0.5);
    for (let i = 0; i < n; i++) {
      const a = ((len - 0.06) * i) / n + 0.06,
        b = ((len - 0.06) * (i + 1)) / n;
      B(a, 0.07, -0.012, b, 0.98, 0.012, 'tdlr');
      wood(0x8d6946, 0.5);
      B(a + 0.07, 0.16, -0.02, b - 0.07, 0.9, 0.02, 'tdlr');
      wood(0x82603f, 0.5);
      if (!st.burnt) f.pane((a + b) / 2, 1.575, 0, (b - a) / 2, 0.525);
      else if (st.burnt < 2) glassTeeth(g, a, b, 1.05, 2.1, 0, R, 9);
    }
    f.done(ao);
    if (!o.open) f.solid(0, -0.05, len, 0.05, 2.2);
  };
  at(5.35, 0, -3.4, 0);
  frameWall(r1 - 5.35 - 0.02);
  yield;
  at(5.0, 0, -0.32, PI / 2);
  frameWall(1.62);
  wood(0x6e4d33, 0.45);
  at(5.0, 0, -1.94, 0);
  B(-0.04, 0, -0.04, 0.04, 2.18, 0.04);
  f.done();
  yield;
  /* after the fire a door on trestles does for a desk (18wd) */ if (st.burnt > 1) fireTable(f, at);
  else {
    /* the desk: teak, two pedestals, a green top with an ink stain in the shape of an island */ at(7.35, 0, -1.75, 0);
    wood(0x74502f, 0.38);
    for (const s of [-1, 1]) {
      B(s * 0.55 - 0.235, 0.06, -0.36, s * 0.55 + 0.235, 0.72, 0.36);
      wood(0x7f5a37, 0.4);
      for (let i = 0; i < 3; i++) B(s * 0.55 - 0.21, 0.1 + i * 0.205, -0.372, s * 0.55 + 0.21, 0.285 + i * 0.205, -0.36, 'f');
      g.mat(K.brass, 0xb98b36, 0.35, 0.9);
      for (let i = 0; i < 3; i++) B(s * 0.55 - 0.04, 0.185 + i * 0.205, -0.385, s * 0.55 + 0.04, 0.2 + i * 0.205, -0.372);
      wood(0x74502f, 0.38);
    }
    B(-0.8, 0.72, -0.41, 0.8, 0.76, 0.41);
    B(-0.3, 0.6, -0.37, 0.3, 0.72, -0.355);
    g.mat(K.leather, 0x24402f, 0.55);
    B(-0.72, 0.76, -0.33, 0.72, 0.7625, 0.33, 'd');
    g.mat(P, 0x11151f, 0.4);
    g.lathe(
      0.46,
      -0.05,
      [
        [0.05, 0.7632],
        [0.001, 0.7636],
      ],
      11,
      0,
      TAU,
      true,
      0.6,
    );
    f.done(ao);
    yield;
    f.solid(-0.82, -0.42, 0.82, 0.42, 0.78);
  }
  yield;
  if (!st.burnt) {
    /* on it: telephone, lamp, spike of bills, spectacles, stamp pad, pens, a tin for the cash, a brass bell */ g.push();
    g.sub(0.56, 0.7625, 0.08, -0.5);
    g.mat(K.plastic, 0x141416, 0.22);
    g.lathe(
      0,
      0,
      [
        [0.105, 0],
        [0.105, 0.02],
        [0.088, 0.06],
        [0.055, 0.085],
        [0.001, 0.09],
      ],
      18,
      0,
      TAU,
      true,
      0.86,
    );
    g.tube(
      [
        [-0.115, 0.115, -0.02],
        [-0.075, 0.128, -0.02],
        [0.075, 0.128, -0.02],
        [0.115, 0.115, -0.02],
      ],
      0.015,
      7,
    );
    for (const s of [-1, 1]) g.ball(s * 0.105, 0.102, -0.02, 0.032, 0.026, 9, 5);
    for (const s of [-1, 1]) B(s * 0.045 - 0.008, 0.075, -0.035, s * 0.045 + 0.008, 0.125, -0.005);
    g.push();
    g.mtx(new M4().makeRotationX(0.62).setPosition(0, 0.063, 0.045));
    g.mat(M, 0xc4c2b8, 0.3, 0.85);
    g.lathe(
      0,
      0,
      [
        [0.046, 0],
        [0.046, 0.008],
        [0.018, 0.009],
        [0.018, 0.012],
        [0.001, 0.012],
      ],
      18,
    );
    g.mat(P, 0x0c0c0d, 0.6);
    for (let i = 0; i < 10; i++) {
      const a = 0.5 + (i / 12) * TAU;
      g.disc(Math.sin(a) * 0.033, 0.0088, Math.cos(a) * 0.033, 0.0055, 7);
    }
    g.mtx(null);
    g.pop();
    g.pop();
    g.push();
    g.sub(RLAMP.desk[0] - 7.35, 0.7625, RLAMP.desk[2] + 1.75, 0);
    g.mat(K.brass, 0xb98b36, 0.3, 0.9);
    g.lathe(
      0,
      0,
      [
        [0.08, 0],
        [0.08, 0.012],
        [0.03, 0.03],
        [0.01, 0.04],
        [0.01, 0.36],
        [0.02, 0.37],
        [0.001, 0.38],
      ],
      16,
    );
    g.mat(P, 0x1f5a3c, 0.16, 0.1);
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.13, 0.4, 0));
    g.lathe(
      0,
      0,
      [
        [0.055, 0],
        [0.075, 0.02],
        [0.075, 0.24],
        [0.055, 0.26],
      ],
      16,
      PI * 0.55,
      PI * 1.45,
      true,
    );
    g.mtx(null);
    g.pop();
    g.mat(P, 0xffe2b0, 0.3, 0, 0.8);
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.1, 0.385, 0));
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.014, 0.01],
        [0.014, 0.19],
        [0.001, 0.2],
      ],
      8,
    );
    g.mtx(null);
    g.pop();
    g.pop();
    iron(0x5b5a55);
    g.lathe(
      0.62,
      -0.26,
      [
        [0.045, 0.7625],
        [0.045, 0.772],
        [0.003, 0.774],
        [0.002, 0.93],
      ],
      10,
    );
    for (let i = 0; i < 9; i++) {
      const y = 0.785 + i * 0.011,
        a = i * 0.7;
      g.mat(P, [0xe9e2c8, 0xf0e8d0, 0xe2cfa8, 0xd9e0dc][i % 4], 0.9);
      const c = Math.cos(a) * 0.055,
        s = Math.sin(a) * 0.055,
        q = (x, z, h) => [0.62 + x * c * 1 - z * s, h, -0.26 + x * s + z * c];
      g.quad(q(-1, 1.4, y - 0.006), q(1, 1.4, y - 0.002), q(1, -1.4, y + 0.003), q(-1, -1.4, y));
    }
    g.mat(K.galv, [0.16, 0.26, 0.2], 0.5, 0.4);
    B(-0.7, 0.7625, 0.1, -0.44, 0.85, 0.28, 'd');
    g.mat(K.brass, 0xb98b36, 0.35, 0.9);
    g.tube(
      [
        [-0.61, 0.85, 0.19],
        [-0.61, 0.875, 0.19],
        [-0.53, 0.875, 0.19],
        [-0.53, 0.85, 0.19],
      ],
      0.005,
      5,
    );
    g.lathe(
      0.22,
      0.26,
      [
        [0.03, 0.7625],
        [0.032, 0.84],
        [0.03, 0.84],
        [0.028, 0.77],
        [0.001, 0.77],
      ],
      12,
    );
    for (const [a, c] of [
      [0.2, 0x1c3c8a],
      [1.7, 0xa3221a],
      [3.4, 0x23262a],
    ]) {
      g.mat(K.plastic, c, 0.4);
      g.tube(
        [
          [0.22 + Math.sin(a) * 0.01, 0.772, 0.26 + Math.cos(a) * 0.01],
          [0.22 + Math.sin(a) * 0.035, 0.915, 0.26 + Math.cos(a) * 0.035],
        ],
        0.0038,
        5,
      );
    }
    g.mat(P, 0x20262e, 0.5);
    B(0.34, 0.7625, 0.2, 0.46, 0.785, 0.28);
    g.mat(P, 0x39216a, 0.9);
    B(0.35, 0.785, 0.21, 0.45, 0.787, 0.27, 'd');
    f.done();
    yield;
    f.put('spec', 0.16, 0.7625, -0.3, { yaw: PI + 0.35, t1: tcol('#3a2a1e') });
    at(7.35 - 0.42, 0.7625, -1.75 - 0.22, 0);
    T.cup();
    f.done();
    yield;
  }
  /* his chair, the visitors' bench, the steel cupboard, a mat, a waste basket */ at(7.28, 0, -2.66, 0.12);
  if (r.mark) r.mark(1);
  if (st.burnt) charChair(g);
  else {
    wood(0x67472e, 0.4);
    B(-0.24, 0.42, -0.22, 0.24, 0.455, 0.24);
    g.mat(K.jute, 0xc7a468, 0.9);
    B(-0.21, 0.456, -0.19, 0.21, 0.464, 0.21, 'd');
    wood(0x67472e, 0.4);
    for (const x of [-0.22, 0.22]) {
      g.tube(
        [
          [x, 0, 0.22],
          [x, 0.66, 0.22],
        ],
        0.02,
        7,
      );
      g.tube(
        [
          [x, 0, -0.24],
          [x, 0.45, -0.21],
          [x * 0.96, 1.02, -0.29],
        ],
        0.02,
        7,
      );
      g.tube(
        [
          [x, 0.66, 0.24],
          [x, 0.68, 0],
          [x, 0.66, -0.24],
        ],
        0.022,
        7,
      );
    }
    for (const y of [0.62, 0.76, 0.9, 1.0])
      g.tube(
        [
          [-0.21, y, -0.235 - (y - 0.45) * 0.1],
          [0, y + 0.01, -0.265 - (y - 0.45) * 0.1],
          [0.21, y, -0.235 - (y - 0.45) * 0.1],
        ],
        y > 0.95 ? 0.022 : 0.012,
        6,
      );
  }
  f.done(ao);
  if (r.mark) r.mark(0);
  f.solid(-0.26, -0.3, 0.26, 0.26, 1);
  at(5.3, 0, -1.16, PI / 2);
  f.put('bench', 0, 0, 0, { sx: 1.3, sy: 1, sz: 1.0, t1: tcol('#7d5a3a') });
  f.solid(-0.66, -0.17, 0.66, 0.17, 0.46);
  at(r1 - 0.27, 0, -2.94, -PI / 2);
  g.mat(K.paint, 0x5f7668, 0.42, 0.25);
  B(-0.4, 0.08, -0.25, 0.4, 1.92, 0.25);
  g.mat(K.paint, 0x56695d, 0.42, 0.25);
  for (const s of [-1, 1]) B(s * 0.2 - 0.19, 0.1, 0.25, s * 0.2 + 0.19, 1.9, 0.266, 'b');
  g.mat(M, 0xc4c2b8, 0.3, 0.9);
  B(0.03, 0.98, 0.266, 0.055, 1.12, 0.295);
  iron();
  for (const x of [-0.36, 0.36]) for (const z of [-0.2, 0.2]) B(x - 0.02, 0, z - 0.02, x + 0.02, 0.08, z + 0.02);
  f.solid(-0.42, -0.27, 0.42, 0.29, 1.95);
  f.done(ao);
  yield;
  f.put('cart', -0.14, 1.92, 0, { sx: 0.42, sy: 0.26, sz: 0.4, yaw: 0.1, b: 0.85 });
  f.put('cart', 0.22, 1.92, 0.02, { sx: 0.3, sy: 0.18, sz: 0.36, yaw: -0.12 });
  at(8.22, 0, -2.32, 0.3);
  f.put('bask', 0, 0, 0, { sx: 0.3, sy: 0.34, sz: 0.3, t1: tcol('#a58a5c') });
  yield;
  /* the shelf below his photograph: a small lamp, fresh flowers when somebody remembers */ at(r1, 0, -1.72, -PI / 2);
  wood(0x5a3a24, 0.45);
  B(-0.24, 1.5, 0, 0.24, 1.52, 0.13, 'b');
  for (const x of [-0.18, 0.18]) B(x - 0.012, 1.42, 0, x + 0.012, 1.5, 0.1, 'b');
  wood(0x3a2416, 0.4);
  B(-0.245, 1.575, 0, 0.245, 2.205, 0.026, 'b');
  g.mat(K.brass, 0xc09038, 0.3, 0.9);
  g.lathe(
    0.13,
    0.075,
    [
      [0.022, 1.52],
      [0.024, 1.526],
      [0.008, 1.53],
      [0.008, 1.55],
      [0.026, 1.565],
      [0.027, 1.575],
      [0.022, 1.572],
    ],
    12,
  );
  f.done();
  yield;
  r.diya = [r1 - RTR.u - 0.075, 1.585, -1.72 + 0.13];
  sh(1, 1);
  for (const q of [-1, 1])
    f.put('garl', q * 0.155, 2.24, 0.034, { roll: q * 0.3, sy: 0.95, sx: 0.8, sz: 0.8, t1: tcol('#e8841c'), t2: tcol('#f0c01c') });
  for (const [x, y, w, h] of [
    [0.98, 1.62, 0.34, 0.52],
    [-0.62, 0, 0, 0],
  ])
    if (w) {
      iron(0x8a8678);
      B(x - 0.003, y + h / 2, 0, x + 0.003, y + h / 2 + 0.06, 0.008);
    }
  f.done();
  yield;
  part('diya', () => {
    const [x, y, z] = r.diya;
    f.fr(0, 0, 0, 0);
    g.mat(P, 0xffc04a, 0.3, 0, 1);
    g.lathe(
      x,
      z,
      [
        [0.0055, y],
        [0.0065, y + 0.01],
        [0.001, y + 0.028],
      ],
      7,
    );
  });
  f.fr(0, 0, 0, 0);
  const [fx, fz] = r.fans[0];
  g.mat(M, 0x8a8678, 0.4, 0.7);
  g.lathe(
    fx,
    fz,
    [
      [0.012, 2.86],
      [0.012, H - 0.2],
      [0.05, H - 0.17],
      [0.05, H],
    ],
    9,
  );
  f.done();
  yield;
  f.put('cfan', fx, 2.8, fz, { sp: 1, s: 0.92, t1: tcol('#8a6a4a'), t2: tcol('#c8a04a') });
  yield;

  /* ---- lamps: tube on two chains, a shade of enamel between the bays, and the wires that lead there ---- */
  U();
  {
    const [x, y, z, l] = RLAMP.tube;
    g.mat(P, 0xdfe0da, 0.4);
    B(x - 0.035, y + 0.02, z - l - 0.04, x + 0.035, y + 0.075, z + l + 0.04);
    g.mat(P, 0xeef7ff, 0.3, 0, 0.9);
    B(x - 0.016, y - 0.014, z - l, x + 0.016, y + 0.018, z + l);
    iron();
    for (const q of [-0.8, 0.8])
      g.tube(
        [
          [x, y + 0.075, z + q],
          [x, H - 0.16, z + q],
        ],
        0.004,
        3,
      );
    g.mat(P, 0x23211f, 0.7);
    g.tube(
      [
        [x, y + 0.07, z + l],
        [x + 0.1, H - 0.3, z + l + 0.1],
        [x + 0.1, H - 0.02, z + l + 0.1],
      ],
      0.006,
      4,
    );
  }
  {
    const [x, y, z] = RLAMP.hang;
    iron(0x2c2e2e);
    g.tube(
      [
        [x, y + 0.24, z],
        [x, H - 0.16, z],
      ],
      0.007,
      4,
    );
    g.mat(P, 0x274a42, 0.25, 0.1);
    g.lathe(
      x,
      z,
      [
        [0.23, y + 0.02],
        [0.21, y + 0.05],
        [0.1, y + 0.15],
        [0.045, y + 0.19],
        [0.045, y + 0.25],
        [0.001, y + 0.26],
      ],
      18,
    );
    g.mat(P, 0xf0ede2, 0.3);
    g.lathe(
      x,
      z,
      [
        [0.045, y + 0.185],
        [0.098, y + 0.145],
        [0.205, y + 0.046],
        [0.228, y + 0.02],
      ],
      18,
    );
    g.mat(P, 0xffdca8, 0.3, 0, 0.9);
    g.ball(x, y + 0.055, z, 0.038, 0.048, 10, 6);
  }
  f.done();
  yield;
  /* the scooter's ticket is tied to its handle; the sheet of a cab that runs again lies folded on the rack */ if (st.rani < 1) {
    at(2.75, 0, -5.2, 0);
    const v0 = f.b.nv;
    yield* raniSheet(g);
    f.done(ao);
    yield;
    r.rg.rani = { a: v0, b: f.b.nv, p: f.b.p ? f.b.p.slice(v0 * 3, f.b.nv * 3) : null };
  }
  part('fold', () => {
    at(1.0, 2.25, -D + 0.22, 0.05);
    g.mat(K.sheet, [0.5, 0.47, 0.4], 0.95);
    for (let i = 0; i < 4; i++) B(-0.34 + i * 0.008, i * 0.045, -0.17, 0.34 - i * 0.012, 0.043 + i * 0.045, 0.17, '');
  });
  yield;
  if (!st.grow) {
    const [x, y, z] = RLAMP.over;
    U();
    g.mat(P, 0x23211f, 0.7);
    g.tube(
      [
        [x, y + 0.2, z],
        [x + 0.02, H - 0.16, z],
      ],
      0.006,
      4,
    );
    g.mat(P, 0x5a1f1a, 0.3, 0.1);
    g.lathe(
      x,
      z,
      [
        [0.19, y + 0.01],
        [0.17, y + 0.05],
        [0.08, y + 0.13],
        [0.035, y + 0.16],
        [0.035, y + 0.21],
        [0.001, y + 0.22],
      ],
      16,
    );
    g.mat(P, 0xf0ede2, 0.3);
    g.lathe(
      x,
      z,
      [
        [0.035, y + 0.155],
        [0.078, y + 0.125],
        [0.166, y + 0.046],
        [0.188, y + 0.01],
      ],
      16,
    );
    g.mat(P, 0xffdca8, 0.3, 0, 0.9);
    g.ball(x, y + 0.05, z, 0.034, 0.044, 9, 6);
    f.done();
    yield;
  }
  if (st.grow) {
    /* after "Open for Business": a second tube over the bays, new posters of work done, a rack of polished tools */ U();
    g.mat(P, 0xdfe0da, 0.4);
    B(-1.29, 3.05, -6.2, -1.21, 3.1, -3.4);
    g.mat(P, 0xeef7ff, 0.3, 0, 0.9);
    B(-1.268, 3.02, -6.15, -1.232, 3.05, -3.45);
    iron();
    for (const q of [-5.6, -4.0])
      g.tube(
        [
          [-1.25, 3.1, q],
          [-1.25, H - 0.16, q],
        ],
        0.004,
        3,
      );
    f.done();
    yield;
  }
  U();
}
/* sun through the slots of a shutter: h is where the ray meets the front of the house, the shutter hangs a hand's breadth further in. uSt: how far each one is up, in metres */
const RSLOT = (() => {
  const S = RTH.slot,
    F = v => v.toFixed(5),
    c = (RTH.bays[0][1] - RTH.bays[0][0] - 0.04) / S.m,
    p = RTH.bh / S.n;
  return {
    in: 0.19,
    c,
    p,
    x: RTH.bays.map(b => b[0] + 0.02 - RTR.u),
    slots: `uniform vec2 uSt;
float homeSlots(vec3 h,vec3 p,vec3 S){ if(p.z>-.2) return 0.; float w=clamp(.003-.0046*p.z/max(S.z,.02),.003,.02),a=0.; vec2 q=h.xy-S.xy*(.19/max(S.z,.02)); if(q.y>${F(RTH.bh - 0.02)}) return 0.; for(int i=0;i<2;i++){ vec2 g=vec2((q.x-(i==0?${F(RTH.bays[0][0] + 0.02 - RTR.u)}:${F(RTH.bays[1][0] + 0.02 - RTR.u)}))/${F(c)},(q.y-(i==0?uSt.x:uSt.y))/${F(p)}); if(g.x<0.||g.x>${S.m}.||g.y<${S.a}.||g.y>${S.b}.) continue; vec2 d=abs(fract(g)-.5)*vec2(${F(c)},${F(p)}); a+=(1.-smoothstep(${F(S.w)}-w,${F(S.w)}+w,d.x))*(1.-smoothstep(${F((p * S.h) / 2)}-w,${F((p * S.h) / 2)}+w,d.y)); } return min(a,1.)*1.5; }`,
    u: { uSt: { value: new THREE.Vector2(3.14, 3.14) } },
    lamp3: 'uLk[1]',
  };
})();
/* the room as the builder and the light want it. Openings: both bays (as high as their shutters stand) and the window of the office */
const rathodSpec = () =>
  homeRoom({
    id: -81,
    x: rtW(RTR.u, 0)[0],
    y: CURB + 0.012,
    z: rtW(RTR.u, 0)[1],
    yaw: RTH.yaw,
    w: RTR.w,
    d: RTR.d,
    h: RTR.h,
    sd: 5147,
    rc: [...RTH.bays.map(([a, b]) => [a - RTR.u, 0, b - RTR.u, RTH.bh]), [RTH.off[0] + 0.1 - RTR.u, 0.95, RTH.off[1] - 0.08 - RTR.u, 3.02]],
    gal: [4.32, 1.1, 0.3],
    lamps: [
      [RLAMP.tube[0] - RTR.u, RLAMP.tube[1], RLAMP.tube[2], -RLAMP.tube[3]],
      [RLAMP.hang[0] - RTR.u, RLAMP.hang[1] - 0.02, RLAMP.hang[2], 0.03],
    ],
    fans: [[7.25 - RTR.u, -1.95]],
    gen: rathodRoom,
    lc: [1, 0.9, 0.72],
    li: 1.25,
    hor: 0.82,
  });

/* ==== papers ==== */
/* ---------- a hand: single strokes, written with a steel nib that was dipped too often. Points x,y in tenths of a capital; the line is smoothed and never twice the same ---------- */
const HAND = (() => {
  const S = `a5.8|5,5 3.4,6 1.2,4.6 .9,2 2.2,.2 4.2,1.4 5,5;5,5 5,1.2 6.1,.3~b5.6|1,10 .9,5 1,.6;1,3.6 2.4,5.8 4.6,5.4 5,2.8 3.4,.2 1,.8~c4.8|4.8,5 3,6 1,4.4 1,1.6 2.8,.1 4.8,1~d5.8|4.8,4.8 3,6 1,4.2 1.2,1.2 3,.2 4.8,2;5,10 4.9,4 5,.8 6,.2~e5|1,3 4.6,3.6 3.8,5.8 1.6,5.2 .9,2.4 2.4,.1 4.9,1.1~f3.8|4.2,9.2 2.8,10 1.8,8 1.7,3 1.6,0;.3,5.6 3.6,5.9~g5.8|4.9,5 3,6 1,4.4 1.2,1.6 3,.6 4.8,2.4;5,5.8 4.9,-1.6 3.4,-3.6 1,-2.6~h5.8|1,10 .9,5 1,0;1,3.4 2.8,5.9 4.7,4.8 4.7,1 5.8,.2~i2.3|1,6 1,1 1.9,.2;1.1,8.4 1.2,8.6~j2.8|1.8,6 1.7,-1.6 .4,-3.4 -.8,-2.6;1.9,8.4 2,8.6~k5.4|1,10 1,0;4.6,6 1.2,2.6 4.9,.1~l2.5|1.2,10 1,3 1.5,.2 2.4,.4~m8.4|.9,6 1,0;1,3.6 2.4,5.9 3.9,5 3.9,0;3.9,3.6 5.4,5.9 7,5 7,1 8,.2~n5.8|.9,6 1,0;1,3.6 2.8,5.9 4.6,5 4.6,1 5.7,.2~o5.4|3,6 1,4.6 .9,1.8 2.6,.1 4.6,1.4 4.7,4.4 3,6~p5.6|1,6 .9,0 .8,-3.8;1,4 2.6,6 4.8,5 4.8,2 3,.2 1,1.4~q5.6|4.8,5 3,6 1,4.2 1.2,1.4 3,.4 4.8,2;5,6 4.9,-3.8 6,-2.8~r4|.9,6 1,0;1,3.4 2.2,5.6 3.8,5.6~s4.4|4.2,5.2 2.6,6 1.2,4.8 3,3.2 4,1.6 2.4,.1 .7,.9~t3.8|1.9,8.6 1.7,1.6 2.6,.1 3.8,.7;.3,6 3.6,6.2~u5.8|.9,6 1,1.8 2.6,.1 4.5,1.8 4.7,6;4.7,6 4.7,1 5.8,.2~v5|.6,6 2.4,.2 4.6,6~w7.4|.6,6 1.9,.2 3.6,4.6 5.2,.2 6.9,6~x5|.8,6 4.6,0;4.5,6 .6,0~y5.4|.8,6 1.2,2.6 2.8,1.6 4.6,3;4.8,6 4.4,-1 3,-3.6 .8,-3~z4.8|.8,5.8 4.4,6 .7,.2 4.6,.2~A6.8|.4,0 3.4,9.6 6.4,0;1.6,3.6 5.4,3.6~B6.2|1,9.4 1,0;1,9.4 4.4,9.2 4.8,6.4 1.2,5;1.2,5 5.2,4.4 5.4,1.4 3.4,0 .9,.1~C6.6|6,8.2 4,9.6 1.4,7.6 .9,3.6 2.8,.1 5.9,1.4~D6.8|1,9.5 1,0;.6,9.4 4.4,8.8 6.2,5.2 4.8,1 .9,.1~E5.6|5.2,9.4 1.2,9.4 1,5 1,0 5.3,.2;1.1,5 4.4,5.1~F5.2|5.2,9.4 1.2,9.4 1,0;1.1,5 4.2,5.1~G7|6.1,8 4,9.6 1.4,7.6 .9,3.4 3,.1 6,1.6 6,4.4 3.8,4.3~H6.8|1,9.5 1,0;5.9,9.5 5.9,0;1,5 5.9,5~I2.8|1.4,9.5 1.4,0~J4.8|4,9.5 4,2 2.4,.1 .5,1.6~K6.2|1,9.5 1,0;5.5,9.5 1.2,4.4 5.9,0~L5.2|1.1,9.5 1,.1 5,.2~M8.2|.8,0 1.4,9.5 4.2,3.4 7,9.5 7.6,0~N6.8|.9,0 1,9.5 5.8,0 6,9.5~O7|3.6,9.6 1.2,7.6 .9,3 3.2,0 5.8,2 6.1,6.8 3.6,9.6~P5.8|1,9.4 1,0;1,9.4 4.8,9 5.2,6.2 3.8,4.6 1.1,4.4~Q7|3.6,9.6 1.2,7.6 .9,3 3.2,0 5.8,2 6.1,6.8 3.6,9.6;4,2.4 6.6,-.8~R6.2|1,9.4 1,0;1,9.4 4.8,9 5.1,6.2 3.6,4.8 1.1,4.6;3,4.7 5.9,0~S5.6|5.2,8.2 3.2,9.6 1.2,8 2.4,5.4 4.8,4 4.9,1.4 2.8,0 .7,1.4~T6|.4,9.4 5.9,9.5;3.2,9.4 3.1,0~U6.8|1,9.5 1,2.6 3.2,0 5.7,2.4 5.9,9.5~V6.4|.5,9.5 3.2,0 6.1,9.5~W8.8|.5,9.5 2.4,0 4.6,7 6.6,0 8.6,9.5~X6.2|.8,9.5 5.8,0;5.6,9.5 .6,0~Y6|.6,9.5 3,4.8 5.7,9.5;3,4.8 3,0~Z6|.8,9.3 5.6,9.5 .7,.1 5.8,.2~05.6|2.9,8.6 1,6.6 1,2 2.8,0 4.7,2 4.7,6.6 2.9,8.6~13.6|.9,6.8 2.4,8.6 2.4,0~25.4|.9,6.8 2.6,8.6 4.6,7 3.8,4.4 .8,.2 4.9,.2~35.4|.9,7.8 3,8.6 4.4,6.8 2.4,4.7;2.4,4.7 4.8,3.2 4,.6 .8,.6~45.8|3.4,8.6 .7,2.9 5.2,2.9;3.9,5 3.8,0~55.4|4.7,8.4 1.4,8.4 1.1,4.8 3.4,5.2 4.8,3 3.4,.1 .8,.8~65.4|4.3,8.2 1.7,6 .9,2.4 2.6,0 4.7,1.8 3.4,4.4 1.1,3.2~75.2|.7,8.4 4.8,8.4 2,0;1.4,4.4 3.9,4.5~85.4|2.8,4.6 1,6.6 2.8,8.6 4.5,6.7 2.8,4.6 .8,2.2 2.8,0 4.8,2.2 2.8,4.6~95.4|4.6,6.8 2.8,8.6 1,6.6 2.6,4.4 4.6,6.6 4.4,2.4 3,0~.2|1,.1 1.1,.3~,2.2|1.2,.4 .7,-1.2~/4.4|.5,-1 3.9,9.4~-4|.6,3.6 3.3,3.7~—7|.6,3.6 6.2,3.8~:2.2|1,1 1.1,1.2;1,4.6 1.1,4.8~'1.6|.9,9.4 .6,7.6~’1.6|.9,9.4 .6,7.6~(3|2.4,10 1,6 1,2.6 2.4,-1~)3|.6,10 2,6 2,2.6 .6,-1~₹5.8|.7,8.8 5.2,8.9;.7,6.6 5.2,6.7;1.4,8.8 3.9,8 3.6,5 1,4.7 4.6,0~?4.8|.9,7 2.6,8.9 4.3,7.2 2.6,4.8 2.5,2.8;2.5,.3 2.6,.5~!2|1,9.4 1,3;1,.2 1.1,.4~=4.6|.7,4.6 4,4.7;.7,2.6 4,2.7~+4.6|2.3,5.6 2.3,1.4;.5,3.5 4.1,3.5~&6.4|5.6,0 1.6,6.6 2.6,8.8 4,7.2 1,3 2.2,.2 5.6,3.6`;
  const G = {};
  for (const q of S.split('~')) {
    const i = q.indexOf('|'),
      c = q[0];
    G[c] = [
      +q.slice(1, i),
      q
        .slice(i + 1)
        .split(';')
        .map(s => s.split(' ').map(p => p.split(',').map(Number))),
    ];
  }
  return G;
})();
/* write a line: size = height of a capital in px. Letters of the other script are set in the round face and shaken by hand. o: { max width, slant, w thickness, two: the split nib of a certain clerk } */
function handW(t, s) {
  let w = 0;
  for (const c of t) w += c === ' ' ? 3.1 : (HAND[c] || [5.6])[0];
  return (w * s) / 9.6;
}
function handLine(g, t, x, y, s, col, R, o = {}) {
  g.save();
  g.strokeStyle = g.fillStyle = col;
  g.lineCap = g.lineJoin = 'round';
  const sl = o.sl ?? 0.16;
  if (/[\u0900-\u097f]/.test(t)) {
    let X = x;
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    const F = z => (HANDLETTERS.ok ? `400 ${z}px "Kalam","Baloo 2"` : `500 ${z}px "Baloo 2"`);
    let z = s * 1.22;
    g.font = F(z);
    const W = g.measureText(t).width;
    if (o.max && W > o.max) {
      z *= o.max / W;
      g.font = F(z);
    }
    for (const q of t.split(' ')) {
      const w = g.measureText(q + ' ').width;
      g.save();
      g.translate(X, y + R.r(-0.045, 0.045) * s);
      g.rotate(R.r(-0.018, 0.014));
      g.transform(1, 0, -sl * 0.7, 1, 0, 0);
      g.globalAlpha = R.r(0.8, 0.98);
      g.fillText(q, 0, 0);
      g.restore();
      X += w;
    }
    g.restore();
    return X - x;
  }
  let k = s / 9.6;
  const W0 = handW(t, s);
  if (o.max && W0 > o.max) k *= o.max / W0;
  let X = x;
  const lw = o.w ?? Math.max(1, s * 0.07);
  for (const c of t) {
    if (c === ' ') {
      X += 3.1 * k * R.r(0.9, 1.15);
      continue;
    }
    const q = HAND[c];
    if (!q) {
      g.font = `500 ${s}px "Baloo 2"`;
      g.fillText(c, X, y);
      X += 5.6 * k;
      continue;
    }
    const jx = R.r(-0.18, 0.18),
      jy = R.r(-0.28, 0.28),
      js = R.r(0.94, 1.06);
    for (const S of q[1]) {
      const P = S.map(([a, b]) => {
        const yy = (b * js + jy + R.r(-0.12, 0.12)) * k;
        return [X + (a + jx + R.r(-0.12, 0.12)) * k + yy * sl, y - yy];
      });
      for (const d of o.two ? [-0.5, 0.5] : [0]) {
        g.lineWidth = o.two ? Math.max(0.8, lw * 0.42) : lw * R.r(0.82, 1.18);
        g.globalAlpha = R.r(0.78, 1);
        g.beginPath();
        const ox = d * (o.two || 0),
          oy = d * (o.two || 0) * 0.35;
        g.moveTo(P[0][0] + ox, P[0][1] + oy);
        if (P.length === 2) g.lineTo(P[1][0] + ox, P[1][1] + oy);
        else
          for (let i = 0; i + 1 < P.length; i++) {
            const a = P[Math.max(0, i - 1)],
              b = P[i],
              e = P[i + 1],
              f = P[Math.min(P.length - 1, i + 2)];
            g.bezierCurveTo(
              b[0] + (e[0] - a[0]) / 6 + ox,
              b[1] + (e[1] - a[1]) / 6 + oy,
              e[0] - (f[0] - b[0]) / 6 + ox,
              e[1] - (f[1] - b[1]) / 6 + oy,
              e[0] + ox,
              e[1] + oy,
            );
          }
        g.stroke();
      }
    }
    X += q[0] * k * R.r(0.97, 1.03);
  }
  g.restore();
  return X - x;
}
/* ---------- the words belong to the story (CANON, 18la). Until that file is there, the same ones from here ---------- */
const RCANON = {
  L: [
    [
      'pednekar',
      'gone',
      850,
      'Baban Pednekar, conductor|बबन पेडणेकर, कंडक्टर|बबन पेडणेकर, कंडक्टर',
      'Room 9, Meher Mansion, Chandan Lane|कमरा 9, मेहर मैंशन, चंदन गली|खोली 9, मेहर मॅन्शन, चंदन गल्ली',
      'Scooter: clutch plate, cable|स्कूटर: क्लच प्लेट, केबल|स्कूटर: क्लच प्लेट, केबल',
      'Whenever he can.|जब हो सके तब।|जमेल तेव्हा.',
    ],
    [
      'sunanda',
      'paid',
      60,
      'Sunanda, tea|सुनंदा, चाय|सुनंदा, चहा',
      'The corner in front of us|सामने वाला कोना|समोरचा कोपरा',
      'Stove burner, every second month|स्टोव का बर्नर, हर दूसरे महीने|स्टोव्हचा बर्नर, दर दोन महिन्यांनी',
      'Paid in tea. Two glasses a day.|चाय में चुकता। दिन के दो गिलास।|चहात फिटलं. दिवसाला दोन ग्लास.',
    ],
    [
      'gaikwad',
      'gone',
      320,
      'Lata Gaikwad, vegetables|लता गायकवाड, सब्ज़ी|लता गायकवाड, भाजी',
      'Stall 22, Chandan Lane market|ठेला 22, चंदन गली बाज़ार|टपरी 22, चंदन गल्ली बाजार',
      'Handcart wheel, lamp|ठेले का पहिया, बत्ती|हातगाडीचं चाक, दिवा',
      'She will pay in the season.|सीज़न में दे देगी।|सीझनमध्ये देईल.',
    ],
    [
      'last',
      'gone',
      0,
      '—|—|—',
      'Chandan Lane, all of it|चंदन गली, पूरी|चंदन गल्ली, सगळी',
      '—|—|—',
      'Gate 2, nine at night. Take the copy.|गेट 2, रात नौ बजे। कॉपी ले जाना।|गेट 2, रात्री नऊ. कॉपी घेऊन जा.',
    ],
  ].map(([id, st, sum, ...q]) => {
    const [who, home, work, note] = q.map(s => s.split('|'));
    return { id, st, sum, who, home, work, note };
  }),
  P: {
    notice: {
      head: ['NOTICE', 'नोटिस', 'नोटीस'],
      by: ['City Estates Office, Ward C', 'नगर संपदा कार्यालय, वार्ड सी', 'नगर मालमत्ता कार्यालय, विभाग सी'],
      body: [
        [
          'The structure known as “Rathod Motors”, Dhobi Talao, stands on land whose title is in dispute.',
          '“राठौड़ मोटर्स”, धोबी तालाब, जिस ज़मीन पर है, उसके मालिकाना हक़ पर विवाद है।',
          '“राठोड मोटर्स”, धोबी तलाव, ज्या जमिनीवर आहे, तिच्या मालकी हक्काबद्दल वाद आहे.',
        ],
        [
          'It will be closed on the 30th of this month unless a valid title is shown before that day.',
          'उससे पहले पक्के काग़ज़ नहीं दिखाए गए, तो इस महीने की 30 तारीख़ को इसे बंद कर दिया जाएगा।',
          'त्याआधी पक्की कागदपत्रं दाखवली नाहीत, तर या महिन्याच्या 30 तारखेला ते बंद करण्यात येईल.',
        ],
        ['Removing this notice is an offence.', 'यह नोटिस हटाना अपराध है।', 'ही नोटीस काढणं गुन्हा आहे.'],
      ],
      sign: ['G. Kelkar, estates clerk', 'जी. केलकर, संपदा लिपिक', 'जी. केळकर, मालमत्ता लिपिक'],
    },
    receipt: {
      head: ['RATHOD MOTORS', 'राठौड़ मोटर्स', 'राठोड मोटर्स'],
      by: ['Dhobi Talao · No. 1187', 'धोबी तालाब · नं. 1187', 'धोबी तलाव · क्र. 1187'],
      body: [
        [
          'B. Pednekar, Room 9, Meher Mansion, Chandan Lane',
          'बी. पेडणेकर, कमरा 9, मेहर मैंशन, चंदन गली',
          'बी. पेडणेकर, खोली 9, मेहर मॅन्शन, चंदन गल्ली',
        ],
        ['Scooter: clutch plate, cable. ₹850', 'स्कूटर: क्लच प्लेट, केबल। ₹850', 'स्कूटर: क्लच प्लेट, केबल. ₹850'],
        ['To pay: whenever he can.', 'पैसे: जब हो सके तब।', 'पैसे: जमेल तेव्हा.'],
      ],
      sign: ['S. Rathod', 'एस. राठौड़', 'एस. राठोड'],
    },
  },
};
const rLedger = () => (typeof CANON !== 'undefined' && CANON.LEDGER) || RCANON.L,
  rPaper = k => (typeof CANON !== 'undefined' && CANON.PAPER && CANON.PAPER[k]) || RCANON.P[k],
  rLi = () =>
    typeof SUBS !== 'undefined' && SUBS.li !== undefined
      ? SUBS.li
      : typeof uiLang === 'function'
        ? Math.max(0, ['en', 'hi', 'mr'].indexOf(uiLang()))
        : 0;
RATHOD.card = [
  'Suresh Rathod, 1968 to the 9th of this month',
  'सुरेश राठौड़, 1968 से इस महीने की 9 तारीख़ तक',
  'सुरेश राठोड, १९६८ ते या महिन्याची ९ तारीख',
];
Object.defineProperty(RATHOD, 'page', { get: rLedger });
/* ---------- one sheet of the card for all papers of the workshop: two spreads of the open book, everything on the walls, the case board ---------- */
const RPT = {
  W: 1600,
  H: 1132,
  N: 5,
  tex: null,
  cv: null,
  k: 1,
  on: 0,
  ver: -1,
  sp: [-1, -1],
  C: {
    photo: [0, 0, 440, 560],
    cal: [450, 0, 360, 560],
    price: [820, 0, 380, 560],
    cert: [1210, 0, 390, 280],
    rec: [1210, 290, 390, 270],
    news: [0, 570, 560, 400],
    card: [570, 570, 480, 120],
    nocr: [570, 700, 480, 230],
    plate: [1060, 570, 300, 80],
    plate2: [1060, 660, 300, 80],
    tag: [1060, 750, 220, 130],
    cover: [1290, 750, 300, 372],
    small: [0, 980, 560, 150],
    bill: [570, 940, 230, 190],
    bill2: [810, 940, 230, 190],
  },
};
const rpCell = (l, x, y, w, h, i = 1) => ({
    l,
    u0: (x + i) / RPT.W,
    u1: (x + w - i) / RPT.W,
    v0: (y + h - i) / RPT.H,
    v1: (y + i) / RPT.H,
  }),
  rpOf = k => rpCell(2, ...RPT.C[k]);
function rpMake() {
  if (RPT.tex || !BD.on || !renderer.state || typeof renderer.state.activeTexture !== 'function') return;
  const k = (RPT.k = Q.level > 1 ? 1 : 0.5),
    t = (RPT.tex = new THREE.DataArrayTexture(null, RPT.W * k, RPT.H * k, RPT.N));
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  t.source.dataReady = false;
  t.needsUpdate = true;
  renderer.initTexture(t);
  RPT.cv = cv(RPT.W * k, RPT.H * k);
}
/* paint one layer and send it. The canvas is used for all of them, one after the other */
function rpSend(l, paint) {
  const t = RPT.tex,
    h = t && renderer.properties.get(t).__webglTexture;
  if (!h) return;
  const g = RPT.cv.getContext('2d'),
    gl = renderer.getContext();
  g.setTransform(RPT.k, 0, 0, RPT.k, 0, 0);
  g.clearRect(0, 0, RPT.W, RPT.H);
  try {
    paint(g);
  } catch (e) {
    console.warn('rathod: paper ' + l, e.message);
  }
  renderer.state.activeTexture(gl.TEXTURE0);
  renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, h);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, l, RPT.cv.width, RPT.cv.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, RPT.cv);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
}
/* old paper: ground, blotches, a darker edge */
function oldPaper(g, w, h, c, R, k = 1) {
  g.fillStyle = c;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26 * k; i++) {
    g.fillStyle = `rgba(120,84,40,${R.r(0.012, 0.05).toFixed(3)})`;
    g.beginPath();
    g.ellipse(R() * w, R() * h, R.r(8, w * 0.2), R.r(8, h * 0.16), R() * 3, 0, TAU);
    g.fill();
  }
  for (const [a, b, x, y] of [
    [0, 0, w * 0.12, 0],
    [w, 0, -w * 0.12, 0],
    [0, 0, 0, h * 0.1],
    [0, h, 0, -h * 0.1],
  ]) {
    const q = g.createLinearGradient(a, b, a + x, b + y);
    q.addColorStop(0, 'rgba(96,62,26,.20)');
    q.addColorStop(1, 'rgba(96,62,26,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
  }
}
/* the open book. Spread 0: his rules and the first lines, then line after line, the last one alone. rows[id] = [spread, side, y 0..1] for the pencil and the camera */
const RBOOK = { rows: {}, n: 0, sp: 0, U: [7.17, -1.8], w: 0.215, h: 0.3, a: 0, from: 0, to: 0, t: 1 };
function rbLayout() {
  const L = rLedger(),
    A = L.filter(q => q.id !== 'last'),
    end = L.find(q => q.id === 'last'),
    P = [[], []];
  RBOOK.rows = {};
  const per = 4;
  let pg = 1;
  for (let i = 0; i < A.length; i += per, pg++) P[pg] = A.slice(i, i + per);
  if (P.length & 1) P.push([]);
  if (end) {
    P.push([], [end]);
  }
  /* behind his last line his son goes on (18wc) */ const O = typeof rOwn === 'function' ? rOwn() : [];
  for (let i = 0; i < O.length; i += per) P.push(O.slice(i, i + per));
  if (P.length & 1) P.push([]);
  RBOOK.P = P;
  RBOOK.n = P.length / 2;
  P.forEach((r, p) =>
    r.forEach((q, j) => {
      RBOOK.rows[q.id] = [p >> 1, p & 1, q.id === 'last' ? 0.3 : 0.205 + j * 0.185];
    }),
  );
  return P;
}
const RULES = [
  ['Rathod Motors', 'राठोड मोटर्स'],
  ['Customers. Book 7', 'गिऱ्हाईक. वही ७'],
  ['1. Write everything down.', '१. सगळं लिहून ठेव.'],
  ['2. Nobody is asked twice.', '२. कोणाला दुसऱ्यांदा मागू नको.'],
  ['3. Rani first.', '३. आधी राणी.'],
];
function rbPaint(g, sp) {
  const P = RBOOK.P || rbLayout(),
    W = RPT.W,
    H = RPT.H,
    dv = rLi() > 0,
    R = RNG(977 + sp * 13),
    ink = '#1d2f6e',
    L = dv ? 2 : 0;
  oldPaper(g, W, H, '#eadfbe', R, 2);
  for (const s of [0, 1]) {
    const x0 = (s * W) / 2,
      pg = P[sp * 2 + s] || [],
      X = x0 + 46,
      w = W / 2 - 92;
    g.strokeStyle = 'rgba(70,104,150,.34)';
    g.lineWidth = 1.3;
    for (let y = H * 0.165; y < H * 0.965; y += H * 0.0463) {
      g.beginPath();
      g.moveTo(x0 + 10, y);
      g.lineTo(x0 + W / 2 - 10, y + R.r(-1, 1));
      g.stroke();
    }
    if (sp || s) {
      g.strokeStyle = 'rgba(178,44,34,.5)';
      g.lineWidth = 2;
      for (const q of [0.115, 0.805]) {
        g.beginPath();
        g.moveTo(x0 + (W / 2) * q, H * 0.07);
        g.lineTo(x0 + (W / 2) * q, H * 0.97);
        g.stroke();
      }
      g.fillStyle = 'rgba(60,50,40,.62)';
      g.font = '700 21px "Baloo 2"';
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      for (const [t, q] of dv
        ? [
            ['तारीख', 0.02],
            ['नाव आणि काम', 0.13],
            ['रुपये', 0.82],
          ]
        : [
            ['DATE', 0.02],
            ['NAME, WORK', 0.13],
            ['RUPEES', 0.82],
          ])
        g.fillText(t, x0 + (W / 2) * q, H * 0.125);
    }
    if (!sp && !s) {
      RULES.forEach((t, i) =>
        handLine(g, t[dv ? 1 : 0], X + 40 + (i > 1 ? 10 : 0), H * [0.25, 0.335, 0.52, 0.6, 0.68][i], [66, 40, 38, 38, 38][i], ink, R, {
          max: w - 60,
        }),
      );
      g.strokeStyle = 'rgba(110,66,24,.32)';
      g.lineWidth = 9;
      g.beginPath();
      g.ellipse(x0 + W * 0.33, H * 0.84, 74, 72, 0.2, 0.3, 5.9);
      g.stroke();
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(x0 + W * 0.33, H * 0.84, 66, 64, 0.2, 0, 4);
      g.stroke();
    }
    pg.forEach((q, j) => {
      const last = q.id === 'last',
        me = !!q.me,
        pen = me ? '#22242c' : ink,
        y = H * (last ? 0.3 : 0.205 + j * 0.185),
        d0 = 10 + (q.dt || 0),
        d = me ? (d0 > 30 ? d0 - 30 : d0) : 3 + ((q.id.length * 7 + j * 5) % 24),
        m = me ? (d0 > 30 ? 7 : 6) : 1 + (((q.sum / 10 + j * 3) | 0) % 12),
        wx = x0 + (W / 2) * 0.13,
        ww = (W / 2) * 0.655;
      if (!last) handLine(g, d + '/' + m, x0 + (W / 2) * 0.02, y, 24, pen, R, { max: (W / 2) * 0.09 });
      const T = [
        [q.who[L], 32, pen],
        [q.home[L], 27, pen],
        [q.work[L], 27, pen],
        [q.note[L], 27, '#3a3a44'],
      ].filter(t => t[0] !== '—');
      T.forEach(([t, z, c], i) =>
        handLine(g, t, wx + (i ? 10 : 0), y + i * H * 0.0415, last ? z * 1.35 : z, c, R, {
          max: ww - 14,
          sl: me ? 0.02 : i === 3 ? 0.26 : 0.16,
        }),
      );
      if (q.sum)
        handLine(g, dv ? String(q.sum).replace(/\d/g, c => '०१२३४५६७८९'[c]) : String(q.sum), x0 + (W / 2) * 0.83, y, 32, pen, R, {
          max: (W / 2) * 0.15,
        });
      if (q.st === 'paid') {
        g.strokeStyle = 'rgba(24,96,60,.8)';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x0 + (W / 2) * 0.85, y + 26);
        g.lineTo(x0 + (W / 2) * 0.872, y + 42);
        g.lineTo(x0 + (W / 2) * 0.93, y + 4);
        g.stroke();
      } else if (q.sum && !me) {
        g.strokeStyle = 'rgba(29,47,110,.75)';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x0 + (W / 2) * 0.82, y - 6);
        g.lineTo(x0 + (W / 2) * 0.97, y - 17);
        g.stroke();
      }
      /* the address, struck out in red, twice, by the same hand: harder than any other line in the book */ if (q.st === 'gone') {
        const i = T.findIndex(t => t[0] === q.home[L]),
          Y = y + i * H * 0.0415 - 9,
          len = Math.min(ww - 14, dv ? ww * 0.8 : handW(q.home[L], last ? 36 : 27)) + 16;
        for (let k = 0; k < 2; k++) {
          g.strokeStyle = 'rgba(190,24,18,.92)';
          g.lineWidth = 4.6 - k;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(wx + 2 - k * 5, Y + k * 7 + R.r(-2, 2));
          g.bezierCurveTo(wx + len * 0.3, Y - 5 + k * 5, wx + len * 0.7, Y + 7 - k * 4, wx + 8 + len, Y - 3 + k * 6);
          g.stroke();
        }
      }
    });
  }
  /* the fold, thumb marks at the corners */ const q = g.createLinearGradient(W / 2 - 90, 0, W / 2 + 90, 0);
  q.addColorStop(0, 'rgba(70,46,20,0)');
  q.addColorStop(0.5, 'rgba(60,38,16,.42)');
  q.addColorStop(1, 'rgba(70,46,20,0)');
  g.fillStyle = q;
  g.fillRect(W / 2 - 90, 0, 180, H);
  for (const [x, y] of [
    [W - 60, H - 70],
    [50, H - 60],
    [W - 90, 60],
  ]) {
    g.fillStyle = 'rgba(40,30,22,.10)';
    g.beginPath();
    g.ellipse(x, y, 34, 46, 0.5, 0, TAU);
    g.fill();
  }
}
/* the notice on the shutter: stamped, typed, signed with a split nib. Three languages under each other, his own first */
function rthNote(g, w, h) {
  const N = rPaper('notice'),
    R = RNG(118),
    li = rLi(),
    k = w / 900;
  oldPaper(g, w, h, '#efe9d6', R);
  g.save();
  g.scale(k, k);
  const W = 900,
    H = h / k;
  g.fillStyle = '#23211d';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  const head = [
      [0, 2],
      [2, 1],
      [2, 0],
    ][li],
    wrap = (t, x, y, mw, f, lh) => {
      g.font = f;
      const Q = t.split(' ');
      let l = '';
      for (const q of Q) {
        if (g.measureText(l + q).width > mw && l) {
          g.fillText(l.trim(), x, y);
          y += lh;
          l = '';
        }
        l += q + ' ';
      }
      g.fillText(l.trim(), x, y);
      return y + lh;
    };
  g.strokeStyle = '#23211d';
  g.lineWidth = 3;
  g.strokeRect(26, 26, W - 52, H - 52);
  g.lineWidth = 1;
  g.strokeRect(34, 34, W - 68, H - 68);
  g.font = '700 34px "Khand"';
  g.fillText(N.by[0].toUpperCase(), W / 2, 92);
  g.font = '500 29px "Baloo 2"';
  g.fillText(N.by[2], W / 2, 130);
  g.fillRect(70, 150, W - 140, 2);
  g.fillStyle = '#8e1d16';
  g.font = '400 92px "Yatra One"';
  g.fillText(N.head[2], W * 0.3, 252);
  g.font = '700 100px "Khand"';
  g.fillText(N.head[0], W * 0.7, 252);
  g.fillStyle = '#23211d';
  let y = 318;
  for (const l of head) {
    const z = l ? 30 : 33;
    for (const b of N.body) y = wrap(b[l], W / 2, y, W - 150, l ? `500 ${z}px "Baloo 2"` : `700 ${z}px "Khand"`, z * 1.26) + 10;
    g.fillRect(W * 0.35, y - 14, W * 0.3, 1.5);
    y += 24;
  }
  /* round stamp, crooked */ g.save();
  g.translate(W * 0.25, H - 165);
  g.rotate(-0.22);
  g.strokeStyle = 'rgba(66,48,140,.62)';
  g.fillStyle = 'rgba(66,48,140,.62)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(0, 0, 92, 0, TAU);
  g.stroke();
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(0, 0, 66, 0, TAU);
  g.stroke();
  g.font = '700 25px "Khand"';
  const T = 'CITY ESTATES OFFICE  ·  WARD C  ·  ';
  for (let i = 0; i < T.length; i++) {
    g.save();
    g.rotate((i / T.length) * TAU);
    g.fillText(T[i], 0, -73);
    g.restore();
  }
  g.font = '700 40px "Khand"';
  g.fillText('WARD', 0, -2);
  g.fillText('C', 0, 38);
  g.restore();
  /* every stroke twice, a hair apart: the nib is split */ handLine(g, 'G. Kelkar', W * 0.53, H - 150, 66, '#5a2a92', RNG(31), {
    sl: 0.34,
    two: W * 0.008,
    w: 5,
  });
  g.save();
  g.strokeStyle = '#5a2a92';
  g.lineWidth = 2;
  for (const d of [-0.5, 0.5]) {
    g.beginPath();
    g.moveTo(W * 0.52 + d * 7, H - 128 + d * 4);
    g.bezierCurveTo(W * 0.66, H - 112 + d * 7, W * 0.82, H - 150 + d * 7, W * 0.92, H - 126 + d * 7);
    g.stroke();
  }
  g.restore();
  g.font = '500 24px "Baloo 2"';
  g.fillStyle = '#23211d';
  g.fillText(N.sign[0], W * 0.72, H - 84);
  g.fillText(N.sign[li === 1 ? 1 : 2], W * 0.72, H - 54);
  g.restore();
}
/* the photograph: his father before these very bays, one hand on the bonnet of the cab, squinting into the sun of another year. Drawn 440 x 560 */
function fatherDraw(g, w, h, R) {
  const G = g.createLinearGradient(0, 0, 0, h);
  G.addColorStop(0, '#d9c7a0');
  G.addColorStop(1, '#a88a5c');
  g.fillStyle = G;
  g.fillRect(0, 0, w, h);
  const box = (x, y, a, b, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, a, b);
  };
  box(0, 0, w, 92, '#cbb890');
  box(20, 96, w - 40, 58, '#6d3a2a');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#f1deb0';
  g.font = '400 34px "Yatra One"';
  g.fillText('राठोड मोटर्स', w * 0.3, 126);
  g.font = '700 36px "Khand"';
  g.fillText('RATHOD MOTORS', w * 0.69, 126);
  for (const [a, b] of [
    [24, 176],
    [214, 412],
  ]) {
    box(a, 168, b - a, 228, '#2f261c');
    for (let i = 0; i < 4; i++) box(a, 168 + i * 9, b - a, 5, '#8b9a90');
  }
  box(178, 160, 34, 240, '#a08a62');
  box(0, 160, 22, 240, '#a08a62');
  box(414, 160, 26, 240, '#a08a62');
  box(48, 236, 104, 6, '#8a6a42');
  box(60, 200, 12, 38, '#c9b48a');
  box(88, 206, 18, 32, '#7a3a2a');
  box(0, 396, w, h - 396, '#8f7a56');
  for (let i = 0; i < 60; i++) box(R() * w, 400 + R() * 150, R.r(4, 50), R.r(1, 3), 'rgba(60,40,20,.16)');
  /* the cab */ g.fillStyle = '#1d1a17';
  g.beginPath();
  g.moveTo(210, 452);
  g.lineTo(212, 398);
  g.quadraticCurveTo(216, 382, 250, 380);
  g.lineTo(276, 338);
  g.quadraticCurveTo(282, 328, 300, 328);
  g.lineTo(440, 328);
  g.lineTo(440, 456);
  g.fill();
  g.fillStyle = '#d9a92e';
  g.beginPath();
  g.moveTo(276, 338);
  g.quadraticCurveTo(282, 326, 300, 326);
  g.lineTo(440, 326);
  g.lineTo(440, 344);
  g.lineTo(280, 346);
  g.fill();
  g.fillStyle = '#b9c2b4';
  g.beginPath();
  g.moveTo(262, 378);
  g.lineTo(284, 346);
  g.lineTo(350, 346);
  g.lineTo(350, 378);
  g.fill();
  g.fillRect(360, 346, 80, 32);
  box(212, 404, 12, 16, '#efe6c8');
  box(208, 428, 40, 8, '#c9c2ae');
  for (const x of [262, 418]) {
    g.fillStyle = '#12100e';
    g.beginPath();
    g.arc(x, 454, 26, 0, TAU);
    g.fill();
    g.fillStyle = '#b8b2a0';
    g.beginPath();
    g.arc(x, 454, 12, 0, TAU);
    g.fill();
  }
  /* he: pale shirt, sleeves up, a rag over the shoulder */ g.fillStyle = '#4a4438';
  g.fillRect(140, 414, 26, 92);
  g.fillRect(172, 414, 26, 92);
  box(136, 502, 32, 9, '#1c1814');
  box(172, 502, 32, 9, '#1c1814');
  g.fillStyle = '#e9dfc4';
  g.beginPath();
  g.moveTo(132, 318);
  g.quadraticCurveTo(168, 300, 206, 318);
  g.lineTo(204, 420);
  g.lineTo(134, 420);
  g.fill();
  g.strokeStyle = '#e9dfc4';
  g.lineWidth = 22;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(204, 328);
  g.lineTo(226, 362);
  g.stroke();
  g.beginPath();
  g.moveTo(135, 328);
  g.lineTo(120, 372);
  g.stroke();
  g.strokeStyle = '#8d6242';
  g.lineWidth = 15;
  g.beginPath();
  g.moveTo(228, 366);
  g.lineTo(240, 380);
  g.stroke();
  g.beginPath();
  g.moveTo(119, 378);
  g.lineTo(124, 408);
  g.stroke();
  g.fillStyle = '#a23a26';
  g.beginPath();
  g.moveTo(136, 312);
  g.lineTo(156, 308);
  g.lineTo(152, 372);
  g.lineTo(140, 370);
  g.fill();
  g.fillStyle = '#8d6242';
  g.fillRect(160, 290, 18, 20);
  g.beginPath();
  g.ellipse(169, 270, 21, 27, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#3a332c';
  g.beginPath();
  g.ellipse(168, 252, 23, 15, -0.1, PI, TAU);
  g.fill();
  g.fillRect(146, 250, 7, 16);
  g.fillRect(186, 250, 6, 14);
  g.fillStyle = '#2a241e';
  g.beginPath();
  g.ellipse(170, 281, 12, 4, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#2a241e';
  g.lineWidth = 2;
  g.strokeRect(154, 263, 13, 9);
  g.strokeRect(172, 263, 13, 9);
  g.fillStyle = 'rgba(255,240,200,.14)';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) box(R() * w, R() * h, 1.5, 1.5, R.b(0.5) ? 'rgba(255,250,230,.35)' : 'rgba(40,26,10,.22)');
  g.strokeStyle = '#efe6cf';
  g.lineWidth = 20;
  g.lineCap = 'butt';
  g.strokeRect(0, 0, w, h);
}
/* the picture on the wall. A real one, taken in the city itself, if the pack 'rathod' brings it; until then the drawing, as soft and grainy as an old print */
/* a photograph that fills the frame x y w h, or false while there is none */
const photoIn = (g, im, x, y, w, h) => {
  if (!im || !im.width) return false;
  const k = Math.min(im.width / w, im.height / h),
    a = w * k,
    b = h * k;
  g.drawImage(im, (im.width - a) / 2, (im.height - b) / 2, a, b, x, y, w, h);
  return true;
};
const FATHER = { img: null, sea: null };
function fatherPic(g, w, h, R) {
  if (FATHER.img) {
    g.drawImage(FATHER.img, 0, 0, w, h);
    return;
  }
  const s = cv(110, 140),
    q = s.getContext('2d'),
    m = cv(220, 280),
    k = m.getContext('2d');
  q.scale(0.25, 0.25);
  fatherDraw(q, 440, 560, R);
  k.imageSmoothingQuality = 'high';
  k.drawImage(s, 0, 0, 220, 280);
  g.imageSmoothingQuality = 'high';
  g.drawImage(m, 0, 0, w, h);
  g.fillStyle = 'rgba(196,150,86,.16)';
  g.fillRect(0, 0, w, h);
  const v = g.createRadialGradient(w * 0.5, h * 0.5, h * 0.25, w * 0.5, h * 0.5, h * 0.72);
  v.addColorStop(0, 'rgba(40,24,10,0)');
  v.addColorStop(1, 'rgba(40,24,10,.42)');
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = R.b(0.5) ? 'rgba(255,246,222,.10)' : 'rgba(40,24,10,.12)';
    g.fillRect(R() * w, R() * h, 1.6, 1.6);
  }
  g.fillStyle = 'rgba(255,240,210,.35)';
  for (let i = 0; i < 7; i++) g.fillRect(R() * w, R() * h, 1, R.r(14, 80));
  g.strokeStyle = '#efe6cf';
  g.lineWidth = 20;
  g.strokeRect(0, 0, w, h);
}
/* everything that hangs or lies about, painted once */
function rpWalls(g) {
  const at = (k, f) => {
      const [x, y, w, h] = RPT.C[k];
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.translate(x, y);
      f(w, h, RNG(k.length * 91 + x));
      g.restore();
    },
    T = (t, x, y, f, c, al = 'center') => {
      g.font = f;
      g.fillStyle = c;
      g.textAlign = al;
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    },
    kh = s => `700 ${s}px "Khand"`,
    yt = s => `400 ${s}px "Yatra One"`,
    ba = (s, w = 500) => `${w} ${s}px "Baloo 2"`,
    li = rLi();
  at('photo', (w, h, R) => fatherPic(g, w, h, R));
  /* the calendar nobody has turned since the month he left: one day ringed in red */ at('cal', (w, h, R) => {
    oldPaper(g, w, h, '#efe6cc', R);
    /* above the days a photograph of the sea at evening; until it is there, a print of one */ if (
      !photoIn(g, FATHER.sea, 14, 14, w - 28, h * 0.42)
    ) {
      const G = g.createLinearGradient(0, 0, 0, h * 0.46);
      G.addColorStop(0, '#2f6a8c');
      G.addColorStop(0.6, '#e8b45c');
      G.addColorStop(1, '#c8582c');
      g.fillStyle = G;
      g.fillRect(14, 14, w - 28, h * 0.42);
      g.fillStyle = '#f7ecc0';
      g.beginPath();
      g.arc(w * 0.66, h * 0.28, 26, 0, TAU);
      g.fill();
      g.fillStyle = '#1c2c3a';
      g.beginPath();
      g.moveTo(14, h * 0.37);
      g.quadraticCurveTo(w * 0.4, h * 0.3, w - 14, h * 0.38);
      g.lineTo(w - 14, h * 0.445);
      g.lineTo(14, h * 0.445);
      g.fill();
      g.fillStyle = '#0f1a22';
      g.beginPath();
      g.moveTo(w * 0.2, h * 0.37);
      g.lineTo(w * 0.42, h * 0.37);
      g.lineTo(w * 0.38, h * 0.395);
      g.lineTo(w * 0.24, h * 0.395);
      g.fill();
      g.fillRect(w * 0.305, h * 0.27, 3, h * 0.1);
      g.fillStyle = '#e9dcc0';
      g.beginPath();
      g.moveTo(w * 0.315, h * 0.275);
      g.lineTo(w * 0.4, h * 0.355);
      g.lineTo(w * 0.315, h * 0.355);
      g.fill();
    }
    T('JAI BHARAT TYRES  ·  GRANT ROAD', w / 2, h * 0.475, kh(22), '#7a1f1a');
    g.fillStyle = '#8e2a1c';
    g.fillRect(14, h * 0.5, w - 28, 44);
    T('ऑगस्ट  AUGUST 2021', w / 2, h * 0.5 + 23, kh(33), '#fff1cc');
    ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d, i) => T(d, w * (0.1 + i * 0.134), h * 0.625, kh(24), i ? '#3a332a' : '#b0281c'));
    for (let n = 1; n <= 31; n++) {
      const i = (n - 1) % 7,
        r = Math.floor((n - 1) / 7),
        x = w * (0.1 + i * 0.134),
        y = h * (0.69 + r * 0.063);
      T(String(n), x, y, kh(29), i ? '#2a251e' : '#b0281c');
      if (n === 19) {
        g.strokeStyle = 'rgba(196,26,18,.9)';
        g.lineWidth = 4;
        g.beginPath();
        g.ellipse(x, y - 1, 22, 17, -0.2, 0.4, TAU + 0.9);
        g.stroke();
      }
    }
    g.fillStyle = '#6b6252';
    g.fillRect(w * 0.1, 0, w * 0.8, 8);
  });
  at('price', (w, h, R) => {
    g.fillStyle = '#243c34';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d8b45a';
    g.lineWidth = 5;
    g.strokeRect(10, 10, w - 20, h - 20);
    T('दर पत्रक', w / 2, 56, yt(50), '#f4dc94');
    T('RATES', w / 2, 104, kh(44), '#f4dc94');
    [
      ['Puncture', '40'],
      ['Oil change', '180'],
      ['Brake shoes', '260'],
      ['Clutch plate', '450'],
      ['Full service', '900'],
      ['Looking', 'free'],
      ['Advice', 'free'],
      ['Arguing', '50'],
    ].forEach(([a, b], i) => {
      T(a, 34, 160 + i * 46, kh(33), '#f2ead2', 'left');
      T(b, w - 34, 160 + i * 46, kh(33), i === 7 ? '#ff9a78' : '#f2ead2', 'right');
    });
    void R;
  });
  at('cert', (w, h, R) => {
    oldPaper(g, w, h, '#f0e8d0', R);
    g.strokeStyle = '#9a7a34';
    g.lineWidth = 6;
    g.strokeRect(12, 12, w - 24, h - 24);
    T('INSTITUTE OF MOTOR MECHANICS', w / 2, 52, kh(25), '#4a3a22');
    T('Certificate', w / 2, 96, yt(38), '#7a2a1c');
    T('awarded to', w / 2, 132, ba(18), '#4a3a22');
    handLine(g, 'Suresh D. Rathod', w * 0.22, 176, 30, '#1c2c5e', R);
    T('First class, 1986', w / 2, 212, ba(20), '#4a3a22');
    g.fillStyle = '#a02a1e';
    g.beginPath();
    g.arc(w - 62, h - 56, 24, 0, TAU);
    g.fill();
  });
  at('rec', (w, h, R) => {
    const N = rPaper('receipt');
    oldPaper(g, w, h, '#e9e0c0', R);
    T(N.head[0], w * 0.5, 34, kh(32), '#7a1f1a');
    T(N.by[0], w * 0.5, 62, ba(17), '#4a4238');
    g.fillStyle = '#7a1f1a';
    g.fillRect(20, 76, w - 40, 2);
    N.body.forEach((b, i) => handLine(g, b[li ? 2 : 0], 24, 118 + i * 42, 23, '#1d2f6e', R, { max: w - 48 }));
    handLine(g, N.sign[0], w * 0.56, h - 26, 27, '#1d2f6e', R, { sl: 0.28 });
  });
  at('news', (w, h, R) => {
    oldPaper(g, w, h, '#d6cdb4', R);
    T('DAINIK LAHAR', w / 2, 40, yt(48), '#2a2620');
    g.fillStyle = '#2a2620';
    g.fillRect(14, 70, w - 28, 2);
    T('RAIN: TRAINS LATE, TEA ON TIME', w / 2, 100, kh(32), '#2a2620');
    for (let c = 0; c < 4; c++)
      for (let i = 0; i < 16; i++) {
        if (c === 1 && i < 8) continue;
        g.fillStyle = 'rgba(42,38,32,.55)';
        g.fillRect(18 + c * 134, 130 + i * 16, 124 * R.r(0.7, 1), 5);
      }
    g.fillStyle = '#7d766a';
    g.fillRect(152, 128, 124, 116);
    g.fillStyle = '#4c473e';
    g.fillRect(160, 190, 108, 46);
  });
  at('card', (w, h, R) => {
    oldPaper(g, w, h, '#f4eedc', R, 0.4);
    g.strokeStyle = '#9a7a34';
    g.lineWidth = 3;
    g.strokeRect(6, 6, w - 12, h - 12);
    const t = RATHOD.card;
    T(t[2], w / 2, h * 0.33, ba(27, 700), '#2a2620');
    T(t[li === 1 ? 1 : 0], w / 2, h * 0.7, li === 1 ? ba(24) : kh(27), '#2a2620');
  });
  at('nocr', (w, h, R) => {
    g.fillStyle = '#efe6cc';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#a5281c';
    g.fillRect(10, 10, w - 20, h - 20);
    T('उधार बंद', w / 2, 82, yt(88), '#fff0cc');
    T('NO CREDIT', w / 2, 168, kh(76), '#fff0cc');
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(240,224,190,${R.r(0.05, 0.3)})`;
      g.fillRect(R() * w, R() * h, R.r(2, 50), R.r(1, 3));
    }
  });
  for (const [k, t] of [
    ['plate', 'MH 01 · 4417'],
    ['plate2', 'BMR 6602'],
  ])
    at(k, (w, h, R) => {
      g.fillStyle = k === 'plate' ? '#e2b52a' : '#1c1a17';
      g.fillRect(0, 0, w, h);
      T(t, w / 2, h / 2 + 2, kh(56), k === 'plate' ? '#17130d' : '#e9e2cc');
      for (let i = 0; i < 26; i++) {
        g.fillStyle = `rgba(90,44,20,${R.r(0.05, 0.4)})`;
        g.beginPath();
        g.ellipse(R() * w, R() * h, R.r(2, 14), R.r(2, 8), 0, 0, TAU);
        g.fill();
      }
    });
  at('tag', (w, h, R) => {
    oldPaper(g, w, h, '#d8bd84', R, 0.4);
    T('READY', w / 2, 40, kh(44), '#7a1f1a');
    handLine(g, li ? 'पेडणेकर' : 'Pednekar', 26, 96, 32, '#1d2f6e', R, { max: w - 50 });
  });
  at('cover', (w, h, R) => {
    g.fillStyle = '#5a1c1a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) {
      g.fillStyle = `rgba(${R.b(0.5) ? '20,8,6' : '150,80,60'},${R.r(0.03, 0.14)})`;
      g.fillRect(R() * w, R() * h, R.r(2, 40), R.r(1, 6));
    }
  });
  at('small', (w, h) => {
    g.fillStyle = '#f2ead2';
    g.fillRect(0, 0, w, h);
    T('काम पक्कं, बिल खरं', w / 2, 50, yt(52), '#1f3f5c');
    T('SOLID WORK, HONEST BILL', w / 2, 112, kh(48), '#1f3f5c');
  });
  for (const k of ['bill', 'bill2'])
    at(k, (w, h, R) => {
      oldPaper(g, w, h, k === 'bill' ? '#f0e8d0' : '#e4ddd0', R, 0.4);
      for (let i = 0; i < 6; i++)
        handLine(g, ['clutch', 'oil 2', 'labour', 'cable', 'nuts', 'tea'][i] + '  ' + R.i(2, 90) * 10, 18, 34 + i * 27, 18, '#1d2f6e', R);
    });
}
/* ---------- the papers as a small mesh of their own, in the light of the room: what hangs, the open book with a leaf that turns, the pencil, the case board ---------- */
function rathodPapers(f) {
  const g = f.g,
    at = (u, y, v, yaw = 0) => f.fr(u - RTR.u, y, v, yaw),
    r = f.r,
    R1 = RTH.rm[1],
    R0 = RTH.rm[0],
    pap = (c, ro = 0.62) => {
      g.lay = 64 + c.l;
      g.col = [0, 0, 0];
      g.ro = ro;
      g.me = g.em = 0;
      g.us = 1;
      g.fl = 0;
      g.cl = c;
    },
    up = (k, x, y, w, h, z = 0.003, curl = 0) => {
      pap(rpOf(k));
      g.face(
        [x - w / 2, y - h / 2, z + curl],
        [x + w / 2, y - h / 2, z + curl * 0.4],
        [x + w / 2, y + h / 2, z],
        [x - w / 2, y + h / 2, z],
      );
    },
    part = (k, fn) => {
      const v0 = f.b.nv;
      fn();
      f.done();
      r.rg[k] = { a: v0, b: f.b.nv, p: f.b.p.slice(v0 * 3, f.b.nv * 3) };
    };
  r.rg = {};
  at(R1, 0, -1.72, -PI / 2);
  up('photo', 0, 1.89, 0.432, 0.55, 0.0275);
  const burnt = RATHOD.st.burnt | 0;
  if (!burnt) {
    up('cal', 0.98, 1.62, 0.34, 0.53, 0.004, 0.02);
    up('cert', -0.56, 1.8, 0.35, 0.252, 0.004);
    up('bill', -0.36, 1.3, 0.1, 0.083, 0.005, 0.02);
    up('bill2', -0.31, 1.24, 0.1, 0.083, 0.004, 0.03);
  } else burntCalendar(g, () => pap(rpOf('cal')));
  g.push();
  g.mtx(new M4().makeRotationX(-0.22).setPosition(-0.075, 1.522, 0.085));
  up('card', 0, 0.03, 0.24, 0.06, 0);
  g.mtx(null);
  g.pop();
  f.done();
  if (!burnt) {
    at(4.75, 0, -0.462, PI);
    up('price', 0, 1.62, 0.37, 0.545);
    f.done();
    at(4.962, 0, -1.16, -PI / 2);
    up('nocr', 0, 0.56, 0.46, 0.22, 0.004);
    f.done();
    at(R1, 0, -6.2, -PI / 2);
    up('small', 0, 2.96, 1.75, 0.47, 0.002);
    f.done();
  }
  at(R0, 0, -4.62, PI / 2);
  up('plate', 1.02, 2.52, 0.4, 0.107, 0.012);
  up('plate2', 0.98, 2.34, 0.4, 0.107, 0.01);
  f.done();
  if (!burnt) {
    at(R1 - 0.34, 0.9035, -6.18, -PI / 2 + 0.1);
    pap(rpOf('news'), 0.9);
    g.face([-0.3, 0, 0.21], [0.3, 0, 0.19], [0.29, 0, -0.22], [-0.3, 0, -0.2]);
    f.done();
  }
  part('rec', () => {
    at(6.92, 0.7665, -1.93, PI - 0.3);
    pap(rpOf('rec'));
    g.face([-0.1, 0, 0.07], [0.1, 0, 0.07], [0.1, 0, -0.07], [-0.1, 0, -0.07]);
  });
  part('tag', () => {
    at(6.72, 0.8, -5.72, 0.35);
    for (const s of [0, PI]) {
      g.push();
      g.sub(0, 0, 0, s);
      up('tag', 0, 0, 0.115, 0.068, 0.001);
      g.pop();
    }
  });
  /* the book lies towards his chair: seen from there its left page is on the left. One pair of pages for each of the two layers, and a leaf between them */ const [
      bu,
      bv,
    ] = RBOOK.U,
    y0 = 0.7625,
    w = RBOOK.w,
    h = RBOOK.h,
    n = 7,
    hy = s => 0.02 + 0.006 * Math.sin(Math.min(1, s * 1.15) * PI) - 0.012 * Math.exp(-s * 9),
    page = (l, side, back) => {
      const c = rpCell(l, side && !back ? RPT.W / 2 : 0, 0, RPT.W / 2, RPT.H, 0);
      pap(c, 0.8);
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 1) / n,
          q = side ? 1 : -1,
          P = (s, z) => [q * w * s, hy(s), z],
          [p0, p1] = side ? [a, b] : [b, a],
          U = s => (side ? s : 1 - s);
        if (back) g.face(P(b, h / 2), P(a, h / 2), P(a, -h / 2), P(b, -h / 2), 1 - b, 0, 1 - a, 1);
        else g.face(P(p0, h / 2), P(p1, h / 2), P(p1, -h / 2), P(p0, -h / 2), U(p0), 0, U(p1), 1);
      }
    };
  at(bu, y0, bv, PI);
  pap(rpOf('cover'), 0.5);
  for (const s of [-1, 1]) {
    g.face(
      [s < 0 ? -w - 0.012 : 0, 0.004, h / 2 + 0.008],
      [s < 0 ? 0 : w + 0.012, 0.004, h / 2 + 0.008],
      [s < 0 ? 0 : w + 0.012, 0.004, -h / 2 - 0.008],
      [s < 0 ? -w - 0.012 : 0, 0.004, -h / 2 - 0.008],
    );
  }
  g.mat(K.plain, 0xd9ccaa, 0.9);
  for (const s of [-1, 1]) {
    g.box(s < 0 ? -w : 0.002, 0.004, h / 2 - 0.004, s < 0 ? -0.002 : w, 0.018, h / 2, 'dbt');
    g.box(s < 0 ? -w : w - 0.003, 0.004, -h / 2, s < 0 ? -w + 0.003 : w, 0.018, h / 2, 'dt');
  }
  f.done();
  for (const l of [0, 1]) {
    part('pl' + l, () => {
      at(bu, y0, bv, PI);
      page(l, 0);
    });
    part('pr' + l, () => {
      at(bu, y0, bv, PI);
      page(l, 1);
    });
  }
  /* leaf 0: layer 0 on its front, layer 1 on its back; leaf 1 the other way round */ for (const l of [0, 1])
    part('lf' + l, () => {
      at(bu, y0, bv, PI);
      page(l, 1);
      page(1 - l, 1, true);
    });
  part('pen', () => {
    at(bu, y0, bv, PI);
    const p = [0, 0.032, 0],
      e = [0.055, 0.05, 0.115],
      q = [0.0072, 0.0343, 0.015];
    g.mat(K.plain, 0x1f1a14, 0.6);
    g.tube([p, [0.003, 0.033, 0.0062]], 0.0004, 5, 0.0011);
    g.mat(K.plain, 0xe2c79a, 0.7);
    g.tube([[0.003, 0.033, 0.0062], q], 0.0012, 6, 0.0034);
    g.mat(K.plain, 0xb3281c, 0.35);
    g.tube([q, e], 0.0036, 6);
    g.mat(K.plain, 0xd9a02c, 0.4);
    g.tube([e, [0.057, 0.0507, 0.119]], 0.0037, 6);
  });
  /* the case board: a frame of its own, there only when somebody else says so (CASEBOARD) */ part('case', () => {
    at(7.2, 1.58, -3.36, 0);
    g.mat(K.wood, 0x6a4a30, 0.6);
    g.box(-0.89, -0.59, 0, 0.89, 0.59, 0.018, 'b');
    pap(rpCell(3, 0, 0, RPT.W, Math.round((RPT.W * 1.1) / 1.7), 1), 0.85);
    g.face([-0.85, -0.55, 0.0195], [0.85, -0.55, 0.0195], [0.85, 0.55, 0.0195], [-0.85, 0.55, 0.0195]);
    if (burnt) singe(g, -0.89, -0.59, 0.89, 0.59, 0.0205);
  });
  /* paper is not brighter than what is printed on it */ for (let i = 0; i < f.b.nv; i++) f.b.l[i * 4 + 1] = 188;
}

/* ==== game ==== */
/* ---------- places: where he stands for each thing, and which way he looks. u, v of the house, the angle (0 = towards the lane), how near is near enough, 1 = up on the gallery ---------- */
const RSPOT = {
  front: [2.75, 1.15, PI, 1.7],
  notice: [2.75, 0.95, PI, 0.85],
  switch: [-2.45, -0.98, -PI / 2, 0.75],
  ledger: [6.36, -2.12, 1.15, 0.75],
  desk: [6.36, -2.12, 1.15, 0.75],
  photo: [8.55, -1.72, PI / 2, 0.62],
  calendar: [8.5, -0.78, PI / 2, 0.6],
  case: [6.35, -2.75, 2.2, 0.8],
  stool: [7.12, -4.98, 2.2, 0.6],
  bench: [7.88, -6.15, PI / 2, 0.72],
  radio: [7.88, -6.98, PI / 2, 0.4],
  board: [7.88, -7.62, PI / 2, 0.46],
  scooter: [7.08, -5.75, -2.2, 0.7],
  rani: [2.75, -2.25, PI, 1.1],
  pit: [-0.32, -5.7, -PI / 2, 0.7],
  comp: [-1.62, -8.45, -PI / 2, 0.8],
  bed: [4.8, -10.0, -2.6, 0.9],
  seat: [-6.42, 1.55, -PI / 2, 0.85],
  tapri: [-4.62, 2.78, PI, 1.0],
  tai: [-4.62, 0.92, 0, 0.5],
  chair: [-3.42, 2.75, PI, 0.75],
  teaguest: [
    [-5.6, 2.75, 2.7],
    [-5.05, 3.45, 2.95],
    [-3.95, 3.35, -2.8],
  ],
  farewell: [-7.1, -0.2, PI, 0.9],
  widow: [-8.35, -2.35, 1.9],
  sister: [-8.65, -1.75, 1.8],
  guest: [
    [-8.55, -0.9, PI, 1],
    [-7.75, -0.85, PI, 1],
    [-5.95, -0.85, -2.9, 1],
    [-8.6, 0.05, PI, 1],
    [-6.75, 0.15, PI, 1],
    [-5.35, -1.75, -2.2],
    [-5.4, -0.65, -2.4],
    [-5.5, 0.55, -2.6],
    [-7.7, 0.85, PI],
    [-9.0, 0.75, 2.8],
  ],
  door: [-0.13, 0.64, PI, 0.8, 1],
  kerb: [1.6, 6.1, PI / 2, 1],
  drive: [2.75, 3.6, PI, 2],
  fire: [
    [7.35, -1.75, 0, 0, 0, 0.8],
    [7.2, -1.9, 0, 0, 0, 3.55],
    [8.55, -5.6, PI / 2, 0, 0, 0.95],
    [-1.25, -0.2, 0, 0, 0, 0.05],
    [-8.35, -4.7, -PI / 2, 0, 0, 0],
  ],
  bay1: [-1.25, -3.6, 0, 1],
  bay2: [2.75, -4.6, 0, 1],
  yard: [-6.6, -1.6, 0, 1],
  bunty: [5.35, -8.3, 1.45],
  rustom: [7.88, -5.35, PI / 2],
};
const rY = l => CURB + (l === 2 ? RTH.y2 : l === 1 ? RTH.y1 : 0),
  rtAt = (k, i = 0) => {
    let q = RSPOT[k];
    if (!q) return null;
    if (Array.isArray(q[0])) q = q[i % q.length];
    const [x, z] = rtW(q[0], q[1]);
    return [x, rY(q[4] || 0) + (q[5] || 0), z, wrapA(RTH.yaw + q[2]), Array.isArray(RSPOT[k][0]) && k === 'guest' && q[3] ? 1 : 0];
  };
RATHOD.at = rtAt;
const RG = {
  r: null,
  p: null,
  job: null,
  sig: '',
  lamp: 1,
  tb: 1.3,
  sol: [],
  men: [],
  mt: 0,
  run: null,
  work: null,
  view: null,
  radio: 0,
  diya: 0,
  comp: 0,
  need: {},
  seen: {},
  said: {},
  sheet: null,
  kv: [-1, -1],
  leaf: null,
  at: null,
  was: null,
};
/* a house by itself in the sense of 18t, for his own bed behind the back door */
const RHOME = {
  k: 'rathod',
  own: 1,
  x: RTH.x,
  z: RTH.z,
  c: RTH.c,
  s: RTH.s,
  yaw: RTH.yaw,
  u0: 0,
  y0: CURB + 0.012,
  open: 1,
  near: 1,
  rm: {},
};
if (typeof HPL !== 'undefined')
  HPL.rathod = {
    lie: [3.62, 0.56, -RTH.d + 0.61, PI / 2],
    nap: [[6.0, 1.75, -9.9], [4.1, 0.55, -10.95], 58],
    wake: [4.8, -10.05, 4.8, -9],
    wide: [[1, 1.7, -2], [5, 1, -7], 66],
  };
/* ---------- the room is made when he comes near and given back when he is far ---------- */
/* a place on the graphics card that is only ours: 118,000 corners on every picture quality, not one of the shops' */
function ownSlot(NV) {
  if (typeof roomSlot !== 'function' || !MAT.room) return null;
  const f = ROOM.free,
    n = ROOM.NV;
  ROOM.free = [];
  ROOM.NV = [NV, NV, NV, NV];
  try {
    return roomSlot();
  } finally {
    ROOM.free = f;
    ROOM.NV = n;
  }
}
HOOK.load.push(() => {
  const r = (RG.r = rathodSpec());
  if (!MAT.room || !MAT.room.uniforms) return;
  /* made while loading, so that the graphics card has its program before the first look */ r.mat = homeMat(r.rc, r.gal, RSLOT);
  airMake(r);
  const s = ownSlot(RTR.NV);
  if (!s) return;
  s.m.material = r.mat;
  s.m.userData.lm = 'rathod room';
  r.mk = () => {
    s.b.reset();
    return s;
  };
  r.keep_ = s;
});
/* the real photograph, if there is one: a package { father: picture as text } */
/* a package can be opened only once: whoever wants something out of it (18wa too) waits for the same promise */
const rPrints = () =>
  RATHOD.prints ||
  (RATHOD.prints =
    typeof asset === 'function' && asset.has && asset.has('rathod') ? asset('rathod').then(s => JSON.parse(s)) : Promise.resolve({}));
HOOK.load.push(() => {
  rPrints()
    .then(J => {
      const im = new Image();
      im.onload = () => {
        FATHER.img = im;
        if (RPT.on) rpSend(2, rpWalls);
        if (RTS.t) {
          rthPaint(RATHOD.st.grow);
          RTS.t.needsUpdate = true;
        }
      };
      if (J.father) im.src = J.father;
      if (J.sea) {
        const q = new Image();
        q.onload = () => {
          FATHER.sea = q;
          if (RPT.on) rpSend(2, rpWalls);
        };
        q.src = J.sea;
      }
    })
    .catch(e => console.warn('rathod: picture', e.message));
});
const rSig = () => [RATHOD.st.rani < 1 ? 1 : 0, RATHOD.st.grow ? 1 : 0, Q.level, RATHOD.st.burnt | 0].join();
/* the papers of a room as a mesh of their own, in the light of that room. p: what the last call gave back, or null */
function* paperMesh(p, r, NV, name, fill) {
  if (!p) {
    const s = ownSlot(NV);
    s.m.material = new THREE.ShaderMaterial({
      uniforms: Object.assign({}, r.mat.uniforms, { uGoods: { value: RPT.tex } }),
      glslVersion: null,
      vertexShader: r.mat.vertexShader,
      fragmentShader: r.mat.fragmentShader,
    });
    s.m.renderOrder = 1;
    s.m.userData.lm = name;
    p = Object.assign({}, r, { slot: s, rg: {}, solids: [], panes: [] });
  }
  const s = p.slot,
    b = s.b;
  b.reset();
  s.uv = s.ui = 0;
  for (const [a] of s.at) a.clearUpdateRanges();
  s.ix.clearUpdateRanges();
  s.m.matrix.copy(r.slot.m.matrix);
  s.m.matrixWorld.copy(s.m.matrix);
  s.m.matrixWorldNeedsUpdate = false;
  s.m.material.uniforms.uGoods.value = RPT.tex;
  fill(new Fit(Object.assign(p, { lamps: r.lamps }), b));
  p.slot = s;
  slotSend(s);
  for (const k of ['iA', 'iB', 'iC', 'iD', 'iE', 'iF']) {
    s.I[k].array.set(r.slot.I[k].array);
    s.I[k].needsUpdate = true;
  }
  s.g.boundingSphere = r.slot.g.boundingSphere;
  s.m.frustumCulled = true;
  s.m.visible = true;
  s.g.setDrawRange(0, b.ni);
  yield;
  return p;
}
/* the letters are there, or ninety pictures have gone by ('wait': whoever builds goes on in the next picture). Hindi and Marathi are written in the typeface of 03e */
function* rpFonts() {
  if (typeof signFonts !== 'undefined' && signFonts.p && !signFonts.ok) {
    let ok = 0;
    signFonts.p.then(
      () => {
        ok = 1;
      },
      () => {
        ok = 1;
      },
    );
    for (let i = 0; i < 90 && !ok; i++) yield 'wait';
  }
  if (rLi() && !HANDLETTERS.ok) {
    handFont();
    for (let i = 0; i < 90 && HANDLETTERS.p && !HANDLETTERS.ok; i++) yield 'wait';
  }
}
/* another language was chosen: everything on paper is written again */
function papersAgain() {
  const B = RBOOK;
  RPT.li = rLi();
  if (RTS.t) {
    rthPaint(RATHOD.st.grow);
    RTS.t.needsUpdate = true;
  }
  if (!RPT.on) return;
  rpSend(2, rpWalls);
  rbLayout();
  B.sp = clamp(B.sp, 0, B.n - 1);
  rpSend(B.a, g => rbPaint(g, B.sp));
  RG.penAt = null;
  RPT.ver = -1;
  FLG.tex = null;
  if (RPT.tex && HOMEL[0].open) {
    rpSend(FPL, fpPaint);
    FLG.tex = RPT.tex;
  }
}
function* rathodBuild() {
  const G = RG,
    r = G.r;
  G.sig = rSig();
  r.solids.length = 0;
  r.rg = {};
  r.ready = 0;
  yield* r.mk ? homeBuild(r) : homeBuildPlain(r);
  yield;
  if (r.mk && typeof renderer !== 'undefined' && GT.tex) {
    rpMake();
    if (RPT.tex) {
      G.p = yield* paperMesh(G.p, r, 9000, 'rathod papers', rathodPapers);
      if (!RPT.on) {
        yield* rpFonts();
        rpSend(2, rpWalls);
        yield;
        rbLayout();
        rpSend(0, g => rbPaint(g, 0));
        RBOOK.sp = 0;
        RBOOK.a = 0;
        RPT.on = 1;
        RPT.li = rLi();
        yield;
      }
    }
  }
  rathodReady();
}
/* its walls and furniture stand in the way from now on. An older set is laid flat, never taken away */
function rathodReady() {
  const G = RG,
    r = G.r,
    sg = JSON.stringify(r.solids),
    near = hyp(PL.x - RTH.x, PL.z - RTH.z);
  for (const i of G.sol) SOLID.h[i] = -9;
  G.sets = G.sets || {};
  G.sol = G.sets[sg] =
    G.sets[sg] ||
    r.solids.map(q => {
      const u = (q[0] + q[2]) / 2 + RTR.u,
        v = (q[1] + q[3]) / 2,
        [x, z] = rtW(u, v),
        big = q[4] > 0.6 && (q[2] - q[0] > 0.5 || q[3] - q[1] > 0.5 || q[4] > 2);
      return (big ? addSolid : bodySolid)(x, z, (q[2] - q[0]) / 2, (q[3] - q[1]) / 2, RTH.yaw, CURB + q[4]);
    });
  G.sol.forEach((i, k) => {
    SOLID.h[i] = CURB + r.solids[k][4];
  });
  /* until now the shutters were shown shut, because behind them there was nothing; if he stands before them they roll up now */ if (
    !G.shown &&
    near < 55
  )
    for (const s of RATHOD.sh) if (s.w > 0.5 && s.k > 0.5) s.k = 0;
  G.shown = 1;
  if (G.ranS === undefined) {
    const [x, z] = rtW(2.75, -5.2);
    G.ranS = addSolid(x, z, 0.95, 2.3, RTH.yaw, -9);
  }
  G.ready = 1;
  if (RTH.m.plug) RTH.m.plug.visible = false;
  G.kv = [-1, -1];
  rathodShow();
}
function rathodDrop() {
  const G = RG;
  G.shown = 0;
  G.kv = [-1, -1];
  if (G.r.mesh) {
    scene.remove(G.r.mesh);
    G.r.mesh.geometry.dispose();
    G.r.mesh = null;
    G.r.slot = null;
  } else if (G.r.slot) {
    G.r.slot.m.visible = false;
    G.r.slot.g.setDrawRange(0, 0);
    G.r.slot = null;
  }
  G.r.ready = 0;
  if (G.p) G.p.slot.m.visible = false;
  G.ready = 0;
  G.job = null;
  if (RTH.m.plug) RTH.m.plug.visible = true;
}
/* a part of the mesh is there, or it waits far below the street */
const rPart = (k, on) => {
  for (const q of [RG.r, RG.p])
    if (q && q.slot && q.rg && q.rg[k]) homeMove(q, k, on ? (x, y, z) => [x, y, z] : (x, y, z) => [x, y - 90, z]);
};
/* everything that depends on how things stand is put right, at once */
function rathodShow() {
  const G = RG,
    st = RATHOD.st,
    T = RTH;
  if (G.ranS !== undefined) SOLID.h[G.ranS] = st.rani < 1 && !G.sheet ? CURB + 1.4 : -9;
  if (T.sol.back !== undefined) SOLID.h[T.sol.back] = st.bed ? -9 : CURB + 4.4;
  if (G.ready) {
    if (!G.sheet) rPart('rani', st.rani < 1);
    rPart('fold', st.rani > 0);
    rPart('bed0', !st.bed);
    rPart('bed1', !!st.bed);
    rPart('rec', !!st.rec);
    rPart('tag', !!st.scoot);
    rPart('pen', false);
    rPart('case', rCase());
    rbShow();
    const a = st.power ? 0 : 2.5,
      c = Math.cos(a),
      s = Math.sin(a);
    homeMove(G.r, 'lever', (x, y, z) => {
      const dy = y - 1.33,
        dz = z + 1.052;
      return [x, 1.33 + dy * c - dz * s, -1.052 + dy * s + dz * c];
    });
  }
  if (T.m.fare) T.m.fare.visible = T.m.farepic.visible = !!st.farewell;
  if (RTH.sol.fare) for (const [i, h] of RTH.sol.fare) SOLID.h[i] = st.farewell ? h : -9;
  rNote(!!st.note);
  if (!st.shut) RATHOD.sh[1].w = Math.min(RATHOD.sh[1].w, 0.04);
}
const rCase = () => typeof CASEBOARD !== 'undefined' && CASEBOARD.on && !!CASEBOARD.on();
/* the notice is a sheet of its own on the second shutter and rides up with it */
function rNote(on) {
  const T = RTH;
  if (!on) {
    if (T.m.note) T.m.note.visible = false;
    return null;
  }
  if (!T.m.note && typeof document !== 'undefined') {
    const c = cv(Q.level > 1 ? 900 : 450, Q.level > 1 ? 1273 : 636),
      g = c.getContext('2d'),
      go = () => {
        try {
          rthNote(g, c.width, c.height);
        } catch (e) {
          console.warn('rathod: notice', e.message);
        }
      };
    go();
    const t = (T.noteT = new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    T.notePaint = () => {
      go();
      t.needsUpdate = true;
    };
    if (typeof signFonts !== 'undefined' && signFonts.p) signFonts.p.then(T.notePaint, () => {});
    const m = rthPut(
      new THREE.PlaneGeometry(0.46, 0.65),
      patch(std({ map: t, roughness: 0.85 }), 'gsign', { emis: 'totalEmissiveRadiance+=diffuseColor.rgb*.06*uGlow;' }),
      'note',
      { cast: false },
    );
    m.position.set(
      ...(() => {
        const [x, z] = rtW(2.75, -0.143);
        return [x, CURB + 1.56, z];
      })(),
    );
    m.updateMatrix();
  }
  if (T.m.note) T.m.note.visible = true;
  return T.m.note;
}

/* ---------- changing how things stand. show: he sees and hears it. begin(): as the story finds the place ---------- */
RATHOD.set = function (o, show) {
  const st = RATHOD.st,
    G = RG,
    was = Object.assign({}, st);
  for (const k in o) {
    if (k === 'sh0' || k === 'sh1') {
      const s = RATHOD.sh[+k[2]];
      s.w = clamp(+o[k] || 0, 0, 1);
      if (!(RATHOD.near < 90)) s.k = s.w;
    } else if (k === 'open') {
      for (const s of RATHOD.sh) {
        s.w = o.open ? 1 : 0;
        if (!(RATHOD.near < 90)) s.k = s.w;
      }
    } else st[k] = o[k] === true ? 1 : o[k] === false ? 0 : o[k];
  }
  if ('power' in o && o.power !== was.power) {
    G.lamp = 1;
    G.tb = show ? 0 : 1.3;
    if (show) SND.clank && SND.clank(0.3);
    if (!o.power) {
      G.radio = 0;
      G.comp = 0;
    }
  }
  if (o.shut && !was.shut && show) RATHOD.sh[1].w = 1;
  if ('grow' in o && o.grow !== was.grow && RTS.t) {
    rthPaint(st.grow);
    RTS.t.needsUpdate = true;
  }
  if ('rani' in o && show && was.rani < 1 && o.rani > 0 && G.ready) G.sheet = { t: 0 };
  if ('rani' in o || 'scoot' in o) rathodCars();
  if ('burnt' in o && o.burnt !== was.burnt && RATHOD.burn) RATHOD.burn();
  rathodShow();
  if (typeof saveSoon === 'function') saveSoon();
  return st;
};
RATHOD.begin = function () {
  RATHOD.set({
    power: 0,
    shut: 0,
    comp: 0,
    rani: 0,
    rustom: 0,
    scoot: 1,
    note: 0,
    grow: 0,
    bed: 0,
    rec: 0,
    farewell: 0,
    burnt: 0,
    sh0: 0,
    sh1: 0,
  });
};
/* everything mended: what a free game and a save from before the story have */
RATHOD.free = function () {
  RATHOD.set({
    power: 1,
    shut: 1,
    comp: 1,
    rani: 2,
    rustom: 1,
    scoot: 0,
    note: 0,
    grow: 0,
    bed: 0,
    rec: 0,
    farewell: 0,
    burnt: 0,
    open: 1,
  });
};
/* does the room stand as the numbers above want it? now(): under a cut, finish it at once (a third of a second). False only while letters are still being fetched: then ask ready() again */
RATHOD.ready = () => !!RG.ready && RG.sig === rSig() && !RG.job;
RATHOD.now = function () {
  const G = RG;
  if (G.job && G.sig !== rSig()) G.job = null;
  if (!G.job && !RATHOD.ready()) {
    G.need.now = 0;
    G.job = rathodBuild();
  }
  while (G.job) {
    let e;
    try {
      e = G.job.next();
    } catch (x) {
      console.warn('rathod: room', x.message, (x.stack || '').split('\n')[1]);
      G.job = null;
      G.sig = rSig();
      break;
    }
    if (e.done) G.job = null;
    else if (e.value === 'wait') break;
  }
  return RATHOD.ready();
};
/* whatever is parked before the house goes */
RATHOD.clear = function () {
  for (const u of [-6, -1, 4, 8]) {
    const [x, z] = rtW(u, 5.6);
    vehiclesNear(x, z, 4.2, q => {
      if (q !== PL.on && !q.keep && !q.rec) {
        q.gone = true;
      }
    });
  }
};
/* the scooter that waits for its owner, and the cab without her sheet, are real vehicles */
function rathodCars() {
  const G = RG,
    st = RATHOD.st,
    far = !(RATHOD.near < 110),
    put = (t, u, v, a, o) => {
      const [x, z] = rtW(u, v),
        q = newVeh(t, x, z, RTH.yaw + a, Object.assign({ ai: 'parked', keep: true, noEnter: true, lights: 0 }, o));
      q.y0 = q.y = CURB;
      q.rathod = 1;
      VEHS.push(q);
      return q;
    };
  if (G.scoot && (G.scoot.gone || !VEHS.includes(G.scoot))) G.scoot = null;
  if (G.scoot && (!st.scoot || far)) {
    G.scoot.gone = true;
    G.scoot.keep = false;
    G.scoot = null;
  } else if (st.scoot && !far && !G.scoot && typeof newVeh === 'function' && HANDLE.scooter) {
    G.scoot = put('scooter', 6.36, -6.25, 0, {});
    G.scoot.paint = srgb('#3f7f86');
  }
  if (G.cab && (G.cab.gone || !VEHS.includes(G.cab))) G.cab = null;
  const dead = st.rani === 1;
  if (G.cab && (!dead || far)) {
    G.cab.gone = true;
    G.cab.keep = false;
    G.cab = null;
  } else if (dead && !far && !G.cab && HANDLE.taxi) {
    G.cab = put('taxi', 2.75, -5.2, 0, { sign: 0 });
    G.cab.paint = [1, 1, 1];
    G.cab.hp = 30;
  }
}
RATHOD.cab = () => RG.cab;
RATHOD.scooter = () => RG.scoot;
/* ---------- shutters: both curtains, the opening for the light, and what stands in the way ---------- */
function shutStep(dt, near) {
  const G = RG,
    T = RTH;
  RATHOD.sh.forEach((s, i) => {
    if (s.k !== s.w) {
      if (!s.run && near < 60) {
        const [x, z] = rtW(T.bays[i][0] + 1.75, 0);
        if (Math.abs(s.k - s.w) > 0.2 && SND.shutter) SND.shutter(near, s.w < s.k, x, z);
        else if (SND.clank) SND.clank(0.25);
      }
      s.run = 1;
      const q = dt / 2.9;
      s.k = s.w > s.k ? Math.min(s.w, s.k + q) : Math.max(s.w, s.k - q);
    } else s.run = 0;
    const j = T.sol.sh && T.sol.sh[i];
    if (j !== undefined) SOLID.h[j] = G.ready && s.k > 0.6 ? -9 : 3.2 + CURB;
    const kk = G.ready ? s.k : Math.min(s.k, 0.02);
    if (G.kv[i] === kk || (near > 240 && G.kv[i] >= 0)) return;
    G.kv[i] = kk;
    const m = T.m['shut' + i],
      W = RATHOD.warp ? RATHOD.warp(i) : null;
    if (m && m.userData.y) {
      const a = m.geometry.attributes.position,
        p = a.array,
        q = m.userData.y;
      if (!W) {
        for (let e = 0; e < q.length; e += 3) {
          p[e] = q[e];
          p[e + 1] = rthRise(q[e + 1], kk);
          p[e + 2] = q[e + 2];
        }
      } else for (let e = 0; e < q.length; e += 3) [p[e], p[e + 1], p[e + 2]] = W(q[e], rthRise(q[e + 1], kk), q[e + 2]);
      a.needsUpdate = true;
    }
    if (G.ready) {
      homeMove(
        G.r,
        'sh' + i,
        W
          ? (x, y, z) => {
              const c = W(x + RTR.u, rthRise(y, s.k), z);
              return [c[0] - RTR.u, c[1], c[2]];
            }
          : (x, y, z) => [x, rthRise(y, s.k), z],
      );
      const U = G.r.mat && G.r.mat.uniforms;
      if (U && U.uSt) U.uSt.value[i ? 'y' : 'x'] = s.k * (T.bh - 0.06);
      const c = U && U.uRc && U.uRc.value[i];
      if (c) {
        const b = T.bays[i];
        if (s.k < 0.02) c.x = 9;
        else c.set(b[0] - RTR.u, 0, b[1] - RTR.u, T.bh * s.k);
      }
    }
    if (i === 1 && T.m.note && T.m.note.visible !== undefined && RATHOD.st.note) {
      const n = T.m.note,
        [x, z] = rtW(2.75, -0.143);
      n.visible = 1.56 + s.k * 3.14 < 3.0;
      n.position.set(x, CURB + 1.56 + s.k * 3.14, z);
      n.updateMatrix();
    }
  });
}
/* ---------- the air: dust that glints where the sun comes in, and thin rays through the slots of a shutter that is down ---------- */
const RAIR = { m: [], u: null };
function airMake(r) {
  const S = RTH.slot,
    F = v => v.toFixed(5),
    P = [],
    A = [],
    Q = [],
    X = [],
    R = RNG(99),
    u = (RAIR.u = Object.assign({}, r.mat.uniforms, { uPx: { value: 900 }, uHor: { value: r.hor } })),
    head = `uniform vec4 uRc[3]; uniform vec3 uGal,uSun,uSunCol; uniform float uTime,uPx,uHor; ${homeSunGL(RSLOT)}`;
  if (!u.uSt || !u.uSun || !u.uSunCol) return;
  for (let i = 0; i < 560; i++) {
    P.push(R.r(RTH.rm[0] + 0.2, RTH.rm[1] - 0.3) - RTR.u, R.r(0.06, 3.0), -0.22 - 6.4 * Math.pow(R(), 1.5));
    A.push(R(), R());
  }
  const add = (geo, vs, fs, name, C) => {
    const m = new C(
      geo,
      new THREE.ShaderMaterial({
        uniforms: u,
        glslVersion: null,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        vertexShader: vs,
        fragmentShader: fs,
      }),
    );
    m.matrixAutoUpdate = false;
    m.matrix.makeRotationY(r.yaw).setPosition(r.x, r.y, r.z);
    m.matrixWorld.copy(m.matrix);
    m.frustumCulled = false;
    m.visible = false;
    m.renderOrder = 5;
    if (typeof LAYER_NOREF !== 'undefined') m.layers.set(LAYER_NOREF);
    m.userData.lm = 'rathod ' + name;
    scene.add(m);
    RAIR.m.push(m);
  };
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aR', new THREE.Float32BufferAttribute(A, 2));
  add(
    g,
    `attribute vec2 aR; varying vec3 vC; ${head}
void main(){ vec3 p=position; float a=aR.x*6.283,t=uTime; p+=vec3(sin(t*.13+a)*.30+sin(t*.041+a*3.1)*.5,sin(t*.09+a*2.3)*.22+sin(t*.23+a)*.06,cos(t*.11+a*1.7)*.35); p.y=max(p.y,.03); vec3 S=uSun*mat3(modelMatrix); float m=0.; if(S.z>.05&&S.y>.05&&p.z<-.03) m=homeSun(vec3(p.xy-S.xy*(p.z/S.z),0.),p,S,.015-.012*p.z/S.z)*smoothstep(uHor-.10,uHor+.10,S.y/S.z);
 vec4 w=viewMatrix*modelMatrix*vec4(p,1.); float d=max(-w.z,.05),s=uPx*(.0022+.0030*aR.y)/d,g=sin(t*(.9+aR.y)+a*11.); gl_Position=projectionMatrix*w; gl_PointSize=clamp(s,1.,9.); vC=uSunCol*m*(.2+.8*g*g)*min(s*s,1.)*.42*smoothstep(.15,.6,d)*(1.-smoothstep(5.,9.,d)); }`,
    `precision highp float; varying vec3 vC; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; gl_FragColor=vec4(min(max(vC*(1.-r)*(1.-r),vec3(0.)),vec3(6.)),0.); }`,
    'dust',
    THREE.Points,
  );
  /* a sheet for every column of slots and one for every row; a sheet that is seen from its edge fades, so that from any side one sees rays and no planes */
  const quad = (a, b, k, i) => {
    for (const [e, t] of [
      [a, 0],
      [b, 0],
      [b, 1],
      [a, 0],
      [b, 1],
      [a, 1],
    ]) {
      Q.push(e[0], e[1], t);
      X.push(k, i);
    }
  };
  for (const i of [0, 1]) {
    const x0 = RSLOT.x[i];
    for (let q = 0; q < S.m; q++) {
      const x = x0 + (q + 0.5) * RSLOT.c;
      quad([x, S.a * RSLOT.p], [x, S.b * RSLOT.p], 0, i);
    }
    for (let q = S.a; q < S.b; q++) {
      const y = (q + 0.5) * RSLOT.p;
      quad([x0, y], [x0 + S.m * RSLOT.c, y], 1, i);
    }
  }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(X, 2));
  add(
    g,
    `attribute vec2 aS; varying vec3 vI,vP; varying vec3 vQ; ${head}
void main(){ vec3 S=uSun*mat3(modelMatrix); float up=aS.y<.5?uSt.x:uSt.y,y=position.y+up; vec3 q=vec3(position.x,min(y,3.),-.21); vI=vec3(0.); vQ=vec3(0.); vP=q; if(S.z>.05&&S.y>.05&&y<${F(RTH.bh - 0.1)}){ float L=min(y/S.y,5.5/S.z),k=below(uGal.x,.05,y+S.y*(uGal.y+.2)/S.z)*smoothstep(uHor-.10,uHor+.10,S.y/S.z); q-=S*L*position.z; vec3 N=aS.x<.5?vec3(-S.z,0.,S.x):vec3(0.,S.z,-S.y),c=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-q; float n=max(length(N)*length(c),1e-3); vI=uSunCol*k*abs(dot(N,c))/n*(1.-.6*position.z)*.011; vQ=vec3(aS.x<.5?position.y/${F(RSLOT.p)}:(position.x-(aS.y<.5?${F(RSLOT.x[0])}:${F(RSLOT.x[1])}))/${F(RSLOT.c)},.004+.0046*L*position.z,aS.x); vP=q; } gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(q,1.); }`,
    `precision highp float; uniform float uTime; varying vec3 vI,vP,vQ; void main(){ float k=step(.5,vQ.z),d=abs(fract(vQ.x)-.5)*mix(${F(RSLOT.p)},${F(RSLOT.c)},k),h=mix(${F((RSLOT.p * S.h) / 2)},${F(S.w)},k),w=clamp(vQ.y,.003,.02),m=1.-smoothstep(h-w,h+w,d); m*=.72+.28*sin(vP.x*5.1+uTime*.31+sin(vP.y*4.3-uTime*.23)*1.7)*sin(vP.z*4.7-uTime*.19+vP.y*2.9); gl_FragColor=vec4(min(max(vI*m,vec3(0.)),vec3(6.)),0.); }`,
    'rays',
    THREE.Mesh,
  );
}
function airStep(near) {
  if (!RAIR.m.length) return;
  const S = GU.uSun.value,
    z = S.x * RTH.s + S.z * RTH.c,
    on = RG.ready && near < 26 && S.y > 0.12 && z > 0.08 && S.y / z > RG.r.hor - 0.1;
  RAIR.m[0].visible = on;
  if (RAIR.m[1]) RAIR.m[1].visible = on && Math.min(RATHOD.sh[0].k, RATHOD.sh[1].k) < 0.45;
  if (on) RAIR.u.uPx.value = (renderer.domElement.height * camera.projectionMatrix.elements[5]) / 2;
}
/* ---------- light: the lamps warm up, flicker once, stay; the sun counts for as much as the shutters let in; bodies on the floor throw their shade ---------- */
const _rbod = [];
RATHOD.lamp = on => {
  RG.diya = on ? 1 : 0;
  RG.dh = DAY.h;
  if (on) RG.seen.ph = (RG.seen.ph || 0) + 1;
}; /* the small lamp under his father's picture */
function lampStep(dt) {
  const G = RG,
    r = G.r,
    st = RATHOD.st,
    U = r.mat && r.mat.uniforms,
    on = st.power && G.lamp;
  G.tb = on ? Math.min(1.3, G.tb + dt) : 0;
  const k = !on ? 0 : G.tb > 0.9 ? 1 : G.tb < 0.1 ? 0 : ((G.tb * 13) | 0) % 3 === 0 ? 0.55 : 0.06;
  r.lampK = k;
  if (RTH.m.bulbs) RTH.m.bulbs.visible = !!st.power;
  if (!U || !U.uFl) return;
  const base = RM.u.uIn.value,
    a = RATHOD.sh[0].k,
    b = RATHOD.sh[1].k,
    t = GU.uTime.value;
  U.uIn.value = base * k;
  U.uDk.value = 0.1 + 0.9 * Math.min(1, (a + b) / 1.3 + 0.12);
  G.fs = damp(G.fs || 0, on ? 1 : 0, 0.8, dt);
  U.uFan.value += dt * 8.2 * G.fs;
  U.uLk.value[0].setRGB(0.9, 1.0, 1.1);
  U.uLk.value[1].setRGB(1.0, 0.8, 0.52);
  const F = U.uFl.value,
    C = U.uFc.value,
    d = G.diya ? 1 + 0.16 * Math.sin(t * 9.3) + 0.09 * Math.sin(t * 23) : 0;
  if (k < 0.1 && typeof LIFE !== 'undefined' && LIFE.torch && !PL.on && G.at === 'in') {
    /* no current, but a telephone: its light walks a metre before him, and the corners stay dark */ const [a, b] = rtL(
      PL.x + Math.sin(PL.yaw) * 0.95,
      PL.z + Math.cos(PL.yaw) * 0.95,
    );
    F[0].set(clamp(a, RTH.rm[0] + 0.15, RTH.rm[1] - 0.15) - RTR.u, 1.22 + 0.01 * Math.sin(t * 2.3), Math.min(b, -0.2), 0.62);
    C[0].setRGB(0.86, 0.95, 1.08);
  } else {
    F[0].set(RLAMP.desk[0] - RTR.u, RLAMP.desk[1] - 0.05, RLAMP.desk[2], 0.085 * k);
    C[0].setRGB(1, 0.72, 0.38);
  }
  if (d) {
    const q = r.diya;
    F[1].set(q[0] - 0.02, q[1] + 0.03, q[2], 0.034 * d);
    C[1].setRGB(1, 0.52, 0.18);
  } else {
    /* what comes down through the dirty panes at the back */ const o = RM.u.uOut.value;
    F[1].set(1.2, 3.05, -9.0, 0.3);
    C[1].setRGB(o.r, o.g, o.b);
  }
  if (r.diya && (G.diya || G.d0 !== d)) {
    G.d0 = d;
    const q = r.diya;
    homeMove(r, 'diya', (x, y, z) => [q[0] + (x - q[0]) * (d ? 1 : 0.02), q[1] + (y - q[1]) * (d || 0.02), z]);
  }
  /* who and what stands in the room */ const L = _rbod;
  L.length = 0;
  if (RATHOD.near < 40) {
    const [cx, cz] = rtW(RTR.u, -4.7);
    vehiclesNear(cx, cz, 7.5, v => {
      if (L.length < 4 && !v.gone) L.push([v.x, v.z, v.yaw, v.S.hw * 0.94, v.S.hl * 0.96, 0.5, v.S.two ? 0.22 : 0.42]);
    });
    for (const p of [PL.on ? null : PL.person, ...G.men])
      if (p && L.length < 6 && Math.abs(p.y - CURB) < 1) L.push([p.x, p.z, p.yaw || 0, 0.16, 0.11, 0.34, 0.2]);
  }
  for (let i = 0; i < 6; i++) {
    const q = L[i],
      o = U.uBo.value[i],
      x = U.uBx.value[i];
    if (!q) {
      x.set(0, 0, 0, 0);
      continue;
    }
    const [u, v] = rtL(q[0], q[1]),
      a = q[2] - RTH.yaw;
    o.set(u - RTR.u, v, Math.sin(a), Math.cos(a));
    x.set(q[3], q[4], q[5], q[6]);
  }
  if (RATHOD.glow) RATHOD.glow(U);
}
/* the sheet comes off: it slides back over the boot and sinks into a heap */
function sheetStep(dt) {
  const G = RG,
    S = G.sheet;
  if (!S) return;
  S.t += dt;
  const t = Math.min(1, S.t / 1.7),
    e = t * t * (3 - 2 * t);
  homeMove(G.r, 'rani', (x, y, z) => {
    const lag = clamp((z + 5.2 + 2.2) / 4.4, 0, 1),
      k = sat(e * 1.9 - lag * 0.9),
      fall = k * k;
    return [
      x + 0.1 * Math.sin(z * 5 + S.t * 6) * k,
      lerp(y, 0.05 + 0.2 * Math.abs(Math.sin(x * 6 + z * 9)) * (0.4 + y * 0.4), fall) + 0.22 * Math.sin(k * PI) * (1 - lag * 0.5),
      lerp(z, -7.55 + (z + 5.2) * 0.16, k),
    ];
  });
  if (!S.s) {
    S.s = 1;
    if (SND.gasp && SND.shot) SND.step(0.6);
  }
  if (S.t > 2.3) {
    G.sheet = null;
    rathodShow();
  }
}

/* ---------- the open book ---------- */
function rbShow() {
  const l = RBOOK.a;
  if (!RG.p) return;
  for (const i of [0, 1]) {
    rPart('pl' + i, i === l);
    rPart('pr' + i, i === l);
    rPart('lf' + i, false);
  }
}
function rbGo(sp) {
  const B = RBOOK,
    G = RG;
  sp = clamp(sp, 0, Math.max(0, B.n - 1));
  if (!G.p || !RPT.on) {
    B.sp = sp;
    return;
  }
  if (B.t < 1) {
    B.next = sp;
    return;
  }
  if (sp === B.sp) return;
  const o = 1 - B.a,
    fw = sp > B.sp;
  rpSend(o, g => rbPaint(g, sp));
  B.fw = fw;
  B.t = 0;
  B.sp = sp;
  if (SND.cloth) SND.cloth(0.3);
  else SND.step(0.12);
  /* under the leaf the far page already is the new one */ const a = B.a;
  rPart(fw ? 'pr' + a : 'pl' + a, false);
  rPart(fw ? 'pr' + o : 'pl' + o, true);
}
function rbStep(dt) {
  const B = RBOOK,
    G = RG;
  if (B.t >= 1 || !G.p) return;
  B.t = Math.min(1, B.t + dt / 0.55);
  const a = B.a,
    o = 1 - a,
    e = B.t * B.t * (3 - 2 * B.t),
    th = (B.fw ? e : 1 - e) * PI,
    k = 'lf' + (B.fw ? a : o),
    [bu, bv] = B.U,
    X = bu - RTR.u;
  homeMove(G.p, k, (x, y, z) => {
    const s = clamp((X - x) / B.w, 0, 1),
      q = th - 0.55 * Math.sin(th) * s,
      h = y - 0.7625;
    return [X - B.w * s * Math.cos(q), 0.7625 + h * Math.max(0.25, Math.abs(Math.cos(th))) + B.w * s * Math.sin(q) + 0.001, z];
  });
  if (B.t >= 1) {
    B.a = o;
    rbShow();
    if (B.next !== undefined) {
      const n = B.next;
      B.next = undefined;
      rbGo(n);
    }
  }
}
/* the pencil lies beside the line that is being read */
function rbPen(id) {
  const q = RBOOK.rows[id],
    G = RG;
  if (!G.p) return;
  if (!q || q[0] !== RBOOK.sp) {
    rPart('pen', false);
    return;
  }
  const [bu, bv] = RBOOK.U,
    w = RBOOK.w,
    h = RBOOK.h,
    x = q[1] ? w * 0.815 : -w * 0.185,
    z = -h / 2 + h * (q[2] + 0.02);
  homeMove(G.p, 'pen', (a, b, c) => [a - x, b, c - z]);
  void bu;
  void bv;
}
const rbCam = () => {
  const [bu, bv] = RBOOK.U,
    q = RBOOK.rows[PANEL.L && PANEL.L[PANEL.i] && PANEL.L[PANEL.i].id],
    z = PANEL.zoom || 1,
    s = q ? (q[1] ? -0.05 : 0.05) : 0,
    P = (u, y, v) => {
      const [x, w] = rtW(u, v);
      return [x, CURB + 0.012 + y, w];
    };
  return { p: P(bu + 0.1 + s * 0.6, 0.7625 + 0.47 * z, bv - 0.235 * z), l: P(bu + 0.1 + s, 0.765, bv + 0.012), f: 40 };
};
const RSTAT = {
  paid: ['Paid', 'चुकता', 'फिटलं'],
  let: ['Let it be', 'रहने दे', 'राहू दे'],
  gone: ['Crossed out in red', 'लाल से काटा', 'लाल रेघ मारली'],
};
/* reading: his own panel for the words (three languages, controller), the thing itself in the picture. o: { id: start at this line, close, cam } */
RATHOD.read = function (what, o = {}) {
  const li = rLi(),
    G = RG;
  if (what === 'ledger') {
    if (!RBOOK.P) rbLayout();
    const all = rLedger().concat(typeof rOwn === 'function' ? rOwn() : []),
      pages = [];
    for (let s = 0; s < RBOOK.n; s++) pages.push(all.filter(q => RBOOK.rows[q.id] && RBOOK.rows[q.id][0] === s));
    const tab0 = o.id && RBOOK.rows[o.id] ? RBOOK.rows[o.id][0] : 0,
      T = pages.map((L, s) => ({
        n: (L.some(q => q.id === 'last')
          ? ['Last page', 'आख़िरी पन्ना', 'शेवटचं पान']
          : L.some(q => q.me)
            ? ['Arjun', 'अर्जुन', 'अर्जुन']
            : ['Page ' + (s + 1), 'पन्ना ' + (s + 1), 'पान ' + (s + 1)])[li],
        rows: L.map(q => ({
          id: q.id,
          n: q.who[li] === '—' ? q.home[li] : q.who[li],
          s: q.who[li] === '—' ? '' : q.home[li] + (q.work[li] === '—' ? '' : '  ·  ' + q.work[li]),
          pic: 'paper',
          show: false,
          p: null,
          has: () => (q.sum ? '₹' + q.sum.toLocaleString('en-IN') : ' '),
          d:
            '“' +
            q.note[li] +
            '”   ' +
            (q.st === 'paid' && !q.sum ? '' : q.me && q.st === 'let' ? ['Open', 'बाक़ी', 'बाकी'][li] : RSTAT[q.st][li]),
          on: () => {
            if (o.pick) o.pick(q.id);
          },
        })),
      }));
    openPanel({
      title: 'The ledger',
      dev: li ? 'बाबांची वही' : 'The ledger',
      sub: 'S. Rathod',
      tabs: T,
      tab: tab0,
      back: 'Close',
      verb: 'Read',
      noItem: 1,
      cam: o.cam || rbCam,
      light: 0.25,
      foot: '',
      look: r => {
        const q = r && RBOOK.rows[r.id];
        if (q) {
          if (q[0] !== RBOOK.sp) rbGo(q[0]);
          G.pen = r.id;
        }
        if (o.look) o.look(r && r.id);
      },
      close: () => {
        rPart('pen', false);
        G.pen = null;
        if (o.close) o.close();
      },
    });
    if (o.id) {
      const i = T[tab0].rows.findIndex(r => r.id === o.id);
      if (i > 0) panelPick(i, true);
    }
    return true;
  }
  const N = rPaper(what);
  if (!N) return false;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'),
    at =
      what === 'notice'
        ? () => {
            const P = (u, y, v) => {
                const [x, z] = rtW(u, v);
                return [x, CURB + y, z];
              },
              y = 1.56 + RATHOD.sh[1].k * 3.14;
            return { p: P(2.75, y, 0.78 * PANEL.zoom), l: P(2.75 - 0.13, y, -0.14), f: 46 };
          }
        : null;
  if (what === 'receipt' && !o.cam && RATHOD.st.rec === undefined) RATHOD.st.rec = 0;
  openPanel({
    title: N.head[li],
    dev: N.head[2],
    sub: N.by[li],
    page:
      '<h3>' +
      esc(N.by[li]) +
      '</h3>' +
      N.body.map(b => '<p>' + esc(b[li]) + '</p>').join('') +
      '<p style="text-align:right;color:#cbb4ff"><i>' +
      esc(N.sign[li]) +
      '</i></p>',
    back: 'Close',
    verb: 'Close',
    noItem: 1,
    rows: [],
    cam: o.cam || at || (() => camAt(PL.x, PL.y + 1.2, PL.z, PL.yaw, 1.4, 0.1, 0.3, 46)),
    light: 0.25,
    close: o.close,
  });
  return true;
};
/* ---------- handwork: he stands at the thing, the camera comes close, the key is held or pressed in time. Any step away ends it, and it can be begun again ---------- */
const actHeld = () => !!(KEY.KeyE || (PAD.on && PAD.b[btnOf('act')] > 0.5));
const rP = (u, y, v) => {
  const [x, z] = rtW(u, v);
  return [x, CURB + y, z];
};
/* o: { spot, txt, pose, secs (hold) or taps (presses), cam: [[u, y, v], [u, y, v], field], step(share, dt), tap(n), done } */
RATHOD.work = function (o) {
  const G = RG,
    q = rtAt(o.spot);
  if (!q) return null;
  const W = (G.work = Object.assign({ t: 0, n: 0, k: 0, wait: 0.25, up: 0 }, o));
  PL.x = q[0];
  PL.z = q[2];
  PL.y = q[1];
  PL.yv = null;
  PL.vx = PL.vz = 0;
  PL.person.at = 0;
  LIFE.pose = { st: poseOr(o.pose || 'stir', 'idle'), p: [q[0], q[1], q[2], q[3]] };
  if (o.cam) HOME.view = { p: rP(...o.cam[0]), l: rP(...o.cam[1]), f: o.cam[2] || 48, free: 1, d: 0.7 };
  return W;
};
function workEnd(ok) {
  const G = RG,
    W = G.work;
  if (!W) return;
  G.work = null;
  LIFE.pose = null;
  HOME.view = null;
  PL.person.st = 'idle';
  CAM.snap = true;
  if (ok && W.done) W.done();
  if (!ok && W.left) W.left();
}
function workStep(dt) {
  const G = RG,
    W = G.work;
  if (!W) return;
  W.t += dt;
  if (!LIFE.pose || PL.dead || PL.person.st === 'down') {
    workEnd(false);
    return;
  }
  if (W.t > 0.5 && Math.abs(IN.mx) + Math.abs(IN.my) > 0.6) {
    W.up += dt;
    if (W.up > 0.22) {
      workEnd(false);
      return;
    }
  } else W.up = 0;
  const h = actHeld() && !PANEL.on;
  if (W.taps) {
    if (h && !W.was && W.t > W.wait) {
      W.n++;
      W.k = W.n / W.taps;
      if (W.tap) W.tap(W.n);
      PL.person.at = 0;
    }
    W.was = h;
  } else {
    if (h && W.t > W.wait) W.k = Math.min(1, W.k + dt / (window.TESTING ? 0.3 : W.secs || 1.6));
    else W.k = Math.max(0, W.k - dt * 0.12);
  }
  if (W.step) W.step(W.k, dt, h);
  if (W.k >= 1) workEnd(true);
}
/* one step for a story: walk there, start it with the key, finish it. Walks away: the prompt is back. Yields like a mission: a function that says when it is over */
function* handwork(o) {
  let ok = 0;
  const id = o.at || o.spot;
  while (!ok) {
    let go = 0;
    RATHOD.use[id] = {
      txt: o.txt,
      fn: () => {
        go = 1;
      },
      own: 1,
    };
    yield () => go;
    delete RATHOD.use[id];
    const W = RATHOD.work(
      Object.assign({}, o, {
        done: () => {
          ok = 1;
          if (o.done) o.done();
        },
      }),
    );
    if (!W) return;
    yield () => !RG.work;
  }
}
/* the pieces of M03, one by one; between them the story may talk */
RATHOD.fix = function* (k) {
  const G = RG,
    noise = (a, b) => {
      let q = 0;
      return (s, dt, h) => {
        if (h && (q -= dt) < 0) {
          q = a;
          SND.clank && SND.clank(b);
        }
      };
    };
  if (k === 'power') {
    const cam = [[-1.55, 1.62, -0.62], [-3.2, 1.55, -1.0], 44];
    yield* handwork({ spot: 'switch', txt: 'Take out the burnt fuse', pose: 'stir', secs: 1.5, cam, step: noise(0.5, 0.1) });
    yield* handwork({ spot: 'switch', txt: 'Put in the new one', pose: 'stir', secs: 1.5, cam, step: noise(0.6, 0.08) });
    yield* handwork({
      spot: 'switch',
      txt: 'Push the switch up',
      pose: 'touch',
      taps: 1,
      cam: [[-1.2, 1.7, -2.3], [-2.9, 1.9, -0.9], 58],
      done: () => {
        RATHOD.set({ power: 1 }, true);
        G.radio = 0;
      },
    });
    let t = 0;
    yield dt => (t += dt) > 1.4;
    return;
  }
  if (k === 'shutter') {
    const s = RATHOD.sh[1];
    yield* handwork({
      spot: 'chain',
      txt: 'Oil the rail of the shutter',
      pose: 'stir',
      secs: 1.8,
      cam: [[3.1, 1.6, -2.5], [4.4, 1.7, -0.4], 52],
      step: noise(0.7, 0.06),
    });
    s.w = Math.max(s.w, 0.04);
    yield* handwork({
      spot: 'chain',
      txt: 'Pull the chain',
      pose: 'stir',
      taps: 6,
      cam: [[2.2, 1.55, -4.2], [2.9, 1.7, 0], 62],
      tap: n => {
        s.w = Math.max(s.w, n / 6);
        SND.clank && SND.clank(0.35);
      },
      done: () => {
        RATHOD.set({ shut: 1, sh1: 1 }, true);
      },
    });
    let t = 0;
    yield dt => (t += dt) > 0.8;
    return;
  }
  if (k === 'comp') {
    const cam = [[-1.25, 1.35, -7.55], [-2.5, 0.6, -8.6], 50];
    yield* handwork({ spot: 'comp', txt: 'Put on the new belt', pose: 'stir', secs: 1.8, cam, step: noise(0.6, 0.1) });
    yield* handwork({
      spot: 'comp',
      txt: 'Turn it over until it catches',
      pose: 'stir',
      taps: 3,
      cam,
      tap: n => {
        compNoise(n < 3 ? 0.5 : 5);
      },
      done: () => {
        RATHOD.set({ comp: 1 }, true);
        G.comp = 5;
      },
    });
    let t = 0;
    yield dt => (t += dt) > 1.6;
    return;
  }
  if (k === 'rani') {
    if (RATHOD.st.rani < 1) {
      yield* handwork({
        spot: 'rani',
        txt: 'Pull the sheet off',
        pose: 'touch',
        taps: 1,
        cam: [[0.35, 1.6, -1.1], [2.7, 0.85, -4.6], 60],
        done: () => RATHOD.set({ rani: 1 }, true),
      });
      let t = 0;
      yield dt => (t += dt) > 2.4;
    }
    yield* handwork({
      spot: 'rani',
      txt: 'Charge the battery, clean the plugs',
      pose: 'stir',
      secs: 2.6,
      cam: [[1.75, 1.45, -1.6], [2.75, 0.85, -3.2], 48],
      step: noise(0.45, 0.12),
    });
    yield* handwork({
      spot: 'rani',
      txt: 'Belt, hose, oil',
      pose: 'stir',
      taps: 4,
      cam: [[3.7, 1.4, -1.7], [2.75, 0.85, -3.2], 48],
      tap: () => {
        SND.clank && SND.clank(0.25);
      },
    });
    let i = 0;
    yield* handwork({
      spot: 'ranidoor',
      txt: 'Turn the key',
      pose: 'touch',
      taps: 3,
      cam: [[1.0, 1.5, -2.6], [2.75, 0.95, -4.9], 56],
      tap: () => {
        i++;
        compNoise(i < 3 ? 0.45 : 0.2);
        const v = G.cab;
        if (v && i < 3 && typeof burst === 'function') burst('smoke', ...rP(2.75, 0.4, -7.4), 4);
      },
      done: () => {
        RATHOD.set({ rani: 2 }, true);
        raniOut();
      },
    });
    let t = 0;
    yield dt => (t += dt) > 1;
    return;
  }
  console.warn('RATHOD.fix: no ' + k);
};
RSPOT.chain = [4.05, -1.25, 0, 0.9];
RSPOT.ranidoor = [1.6, -4.75, PI / 2, 0.8];
/* she runs: from now on she is the taxi of record 0 (18j), standing where she always stood */
function raniOut() {
  const G = RG,
    [x, z] = rtW(2.75, -5.2);
  if (G.cab) {
    G.cab.gone = true;
    G.cab.keep = false;
    G.cab = null;
  }
  const r = GARAGE.own;
  if (r.v && !r.v.gone && r.v !== PL.on) {
    r.v.gone = true;
    r.v.keep = false;
  }
  r.wreck = false;
  r.hp = Math.max(r.hp, 60);
  const v = newVeh('taxi', x, z, RTH.yaw, { ai: 'mine', lights: 0.4, sign: 1 });
  v.y0 = v.y = CURB;
  dressVeh(v, r);
  VEHS.push(v);
  GAME.taxi = v;
  return v;
}
RATHOD.raniOut = raniOut;
/* the compressor: a motor on a belt, two cylinders knocking. Made here, a few seconds at a time */
function compNoise(sec) {
  const A = typeof TUNES !== 'undefined' && TUNES.C;
  if (!A || !(RATHOD.near < 40)) return;
  try {
    const t = A.currentTime,
      L = sec + 0.3,
      g = A.createGain(),
      v = 0.16 * sat(1.2 - RATHOD.near / 34);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.15);
    g.gain.setValueAtTime(v, t + Math.max(0.2, sec - 0.4));
    g.gain.linearRampToValueAtTime(0, t + L);
    g.connect(TUNES.out);
    const o = A.createOscillator(),
      f = A.createBiquadFilter();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(18, t);
    o.frequency.linearRampToValueAtTime(49, t + 0.5);
    f.type = 'lowpass';
    f.frequency.value = 340;
    o.connect(f);
    f.connect(g);
    const m = A.createOscillator(),
      mg = A.createGain(),
      n = A.createOscillator();
    n.type = 'square';
    n.frequency.value = 98;
    m.type = 'sine';
    m.frequency.setValueAtTime(5, t);
    m.frequency.linearRampToValueAtTime(11.5, t + 0.6);
    mg.gain.value = 0.35;
    const ng = A.createGain();
    ng.gain.value = 0.2;
    m.connect(mg);
    mg.connect(ng.gain);
    n.connect(ng);
    ng.connect(f);
    for (const q of [o, m, n]) {
      q.start(t);
      q.stop(t + L);
    }
  } catch (e) {
    void e;
  }
}

/* ---------- the people of the workshop: Rustom Irani, seventy, who has worked beside his father for thirty years, and Bunty, who is learning ---------- */
const RSAY = {
  rustom: [
    'Come, dikra. Mind the oil. No, the other oil.',
    'Your father hung the big spanner on the left. So it hangs on the left.',
    'I heard you from two signals away. That is not a compliment.',
    'Tea first, then engine. The order is important.',
    'My knees tell me rain. The radio only guesses.',
    'In my day a car had a carburettor and a conscience.',
    'She coughs? Let her cough. When she stops coughing, then worry.',
    'I have mended this fan nine times. It hates me by now.',
  ],
  bunty: [
    'Boss! I polished the horn. Twice.',
    'I can fix it. I can fix anything. Mostly.',
    'Rustom uncle says I hold the hammer like a mango.',
    'Two bays, one of me. Do the sum, boss.',
    'The compressor likes me. It only bit me once.',
  ],
};
const RMEN = [
  {
    id: 'rustom',
    n: 'Rustom',
    sd: 215,
    ok: () => !!RATHOD.st.rustom && DAY.h > 8 && DAY.h < 20.6,
    at: () =>
      (DAY.h > 11 && DAY.h < 11.6) || (DAY.h > 16 && DAY.h < 16.7)
        ? [-7.0, 1.55, PI * 0.5, 'sit']
        : DAY.h < 14
          ? [7.88, -5.35, PI / 2, 'stir']
          : [5.55, -7.55, 0.9 + PI, 'stir'],
    o: () => ({
      ty: HUM.by.uncle !== undefined ? 'uncle' : 'mouche',
      k: 'm',
      skin: srgb('#b98560'),
      shirt: srgb('#4c6172'),
      pant: srgb('#3f4f5c'),
      size: 0.96,
      age: 1,
      fat: 0.1,
      g: [],
    }),
  },
  {
    id: 'bunty',
    n: 'Bunty',
    sd: 991,
    ok: () => !!RATHOD.st.rustom && !!RATHOD.st.power && DAY.h > 8.5 && DAY.h < 20,
    at: () => (DAY.h % 2 < 1 ? [5.42, -8.4, 1.45, 'stir'] : [-2.35, -7.35, -PI / 2, 'stir']),
    o: () => ({
      ty: HUM.by.youth !== undefined ? 'youth' : 'cap',
      k: 'm',
      skin: srgb('#8a5638'),
      shirt: srgb('#3a5a78'),
      pant: srgb('#33363c'),
      size: 0.95,
      fat: -0.3,
      g: [],
    }),
  },
];
/* they work, look up when he comes, say something now and then, and never start a fight */
function rManBrain(p, dt) {
  const q = p.rman,
    G = RG;
  if (p.st === 'down') {
    pedAI(p, dt);
    return;
  }
  const h = q.now,
    d = hyp(PL.x - p.x, PL.z - p.z),
    see = d < 3.2 && !PL.on;
  p.sp = 0;
  p.onWalk = true;
  if (p.st === 'hit') {
    if ((p.bt = (p.bt || 1) - dt) < 0) {
      p.bt = 1;
      p.st = 'idle';
    }
    return;
  }
  p.tm = Math.max(0, (p.tm || 0) - dt);
  const [x, z] = rtW(h[0], h[1]),
    sit = h[3] === 'sit';
  p.x = x;
  p.z = z;
  p.y = CURB + (sit ? 0.02 : 0);
  p.fixed = sit ? 1 : 0;
  const y = !sit && (p.tm > 0 || see) ? Math.atan2(PL.x - x, PL.z - z) : RTH.yaw + h[2];
  p.yaw = dampA(p.yaw, y, 4, dt);
  p.st = sit ? 'sit' : p.tm > 0 || (see && PANEL.on) ? 'talk' : see ? 'idle' : poseOr(h[3], 'idle');
  void G;
}
function menStep() {
  const G = RG,
    near = RATHOD.near;
  for (const q of RMEN) {
    let p = q.p;
    if (p && (p.gone || !PEDS.includes(p))) p = q.p = null;
    const ok = near < 75 && q.ok() && !(q.id === 'rustom' && RATHOD.cast && RATHOD.cast.rustom),
      far = !p || hyp(p.x - camera.position.x, p.z - camera.position.z) > 22 || near > 110;
    if (p && !ok && far) {
      p.gone = true;
      p.keep = p.hold = false;
      q.p = null;
      continue;
    }
    const a = q.at();
    if (!q.now || ((a[0] !== q.now[0] || a[1] !== q.now[1]) && far)) q.now = a;
    if (!p && ok && G.ready) {
      const [x, z] = rtW(q.now[0], q.now[1]),
        made = typeof CAST !== 'undefined' && CAST.make && CAST[q.id],
        e = made ? CAST.make(q.id, x, z, RTH.yaw + q.now[2]) : newPerson(RNG(q.sd), 0, x, CURB, z, RTH.yaw + q.now[2]);
      if (!made) e.o = q.o();
      e.o.hold = e.o.umb = e.o.bag = e.o.prop = null;
      e.o.phone = 0;
      e.mode = 'keep';
      e.keep = e.hold = true;
      e.hp = 90;
      e.rman = q;
      e.brain = rManBrain;
      e.name = q.n;
      e.who = q.id;
      PEDS.push(e);
      q.p = e;
    }
  }
  G.men = RMEN.filter(q => q.p && q.p.st !== 'down').map(q => q.p);
}
RATHOD.man = id => {
  const q = RMEN.find(m => m.id === id);
  return (q && q.p) || null;
};
/* whoever speaks moves his lips to the words and looks the way he feels, if his face can do that (13bc) */
const talkFace = (p, t, s, mood, k) => {
  if (!p || typeof FACE === 'undefined' || !FACE.say) return;
  FACE.say(p, tr(t), s, rLi());
  if (mood) FACE.set(p, mood, s + 0.7, k || 0.55);
};
const rTalk = q => {
  const L = RSAY[q.id],
    i = (RG.said[q.id] = ((RG.said[q.id] ?? Math.floor(rng() * L.length)) + 1) % L.length);
  if (q.p) q.p.tm = 3.2;
  talkFace(q.p, L[i], 3.2, 'friendly');
  UI.say(q.n, L[i], 3.6);
};
/* ---------- what E does, thing by thing. A story takes a thing over with RATHOD.use.<name> = { txt, fn, on } and gives it back by deleting it ---------- */
const arjun = (t, s) => {
    talkFace(PL.person, t, (s || 3.6) - 0.4);
    UI.say('Arjun', t, s || 3.6);
  },
  rOnce = (k, a, b) => {
    const n = (RG.seen[k] = (RG.seen[k] || 0) + 1);
    arjun(n === 1 || !b ? a : b);
  };
function rSit(id, u, v, a, top, up) {
  const [x, z] = rtW(u, v),
    q = rtAt(id);
  HOME.seat = { at: [q[0], q[2], q[1]], t: 0, h: null, o: {} };
  LIFE.pose = { st: 'sit', p: [x, CURB + top - 0.46, z, wrapA(RTH.yaw + a)] };
  SND.step(0.3);
  void up;
}
const shutAt = () => {
  const { u, v } = RATHOD,
    i = u < 0.75 ? 0 : 1,
    mid = i ? 2.75 : -1.25;
  return Math.abs(u - mid) < 1.62 && ((v > 0.05 && v < 1.75) || (v < -0.28 && v > -1.6)) ? i : -1;
};
function shutGo(i, up) {
  const st = RATHOD.st,
    s = RATHOD.sh[i];
  if (up && i && !st.shut) {
    s.w = 0.04;
    SND.clank && SND.clank(0.4);
    rOnce('jam', 'A hand’s breadth, and it sticks. The other one, then.');
    return;
  }
  if (!up && rBlocked(i)) {
    UI.toast('Something stands in the way of the shutter');
    return;
  }
  s.w = up ? 1 : 0;
  saveSoon();
}
function rBlocked(i) {
  let bad = false;
  const mid = i ? 2.75 : -1.25,
    [x, z] = rtW(mid, -0.15);
  vehiclesNear(x, z, 4.6, v => {
    for (let k = -4; k <= 4; k++) {
      const q = (v.S.hl * k) / 4,
        [a, b] = rtL(v.x + Math.sin(v.yaw) * q, v.z + Math.cos(v.yaw) * q);
      if (Math.abs(b + 0.15) < v.S.hw + 0.2 && Math.abs(a - mid) < 1.75 + v.S.hw) bad = true;
    }
  });
  return bad;
}
const RACT = {
  notice: () => (RATHOD.st.note && RATHOD.sh[1].k < 0.5 ? { txt: 'Read the notice', fn: () => RATHOD.read('notice') } : null),
  front: () => {
    const i = shutAt();
    if (i >= 0 && RATHOD.sh[i].w < 0.5)
      return {
        txt: 'Lift the shutter',
        fn: () => {
          shutGo(i, true);
        },
      };
    const { u, v } = RATHOD;
    return Math.abs(u - 0.75) < 0.75 && v < 1.0 && v > -1.35 && (RATHOD.sh[0].w > 0.5 || RATHOD.sh[1].w > 0.5)
      ? {
          txt: 'Pull the shutters down',
          fn: () => {
            for (const i of [0, 1]) if (RATHOD.sh[i].w > 0.5) shutGo(i, false);
          },
        }
      : null;
  },
  switch: () => ({
    txt: RATHOD.st.power ? (RG.lamp ? 'Lights off' : 'Lights on') : 'Main switch',
    fn: () => {
      SND.clank && SND.clank(0.12);
      if (!RATHOD.st.power) {
        rOnce('sw', 'Nothing. They have cut the current, or the fuse has cut itself.');
        return;
      }
      RG.lamp ^= 1;
    },
  }),
  ledger: () => ({ txt: 'Open the ledger', fn: () => RATHOD.read('ledger') }),
  photo: () => ({
    txt: RG.diya ? 'Baba' : 'Light the small lamp',
    fn: () => {
      if (!RG.diya) {
        RATHOD.lamp(1);
        RG.seen.ph = 0;
        rOnce('ph', 'There, Baba. Now you can see what I am doing wrong.');
      } else rOnce('ph2', 'He is squinting. He always said the sun was in the way, never the camera.');
    },
  }),
  calendar: () => ({
    txt: 'The calendar',
    fn: () =>
      rOnce('cal', 'August, five years ago. The day I left has a red ring. He never turned the page.', 'I could turn it. I will not.'),
  }),
  stool: () => ({
    txt: 'His stool',
    fn: () => rOnce('stl', 'One glass, one sip left in it. He always left one sip.', 'Not yet, Baba. I stand well enough.'),
  }),
  bench: () => (PANEL.on || RATHOD.st.burnt === 1 ? null : { txt: 'Workbench', fn: () => garageOpen(GPLACE.find(p => p.own)) }),
  board: () => ({
    txt: 'The tool board',
    fn: () => {
      HOME.view = { p: rP(7.35, 1.62, -7.0), l: rP(9, 1.55, -7.5), f: 46, free: 1, t: 0 };
      HOME.later = {
        t: 3.4,
        f: () => {
          HOME.view = null;
          CAM.snap = true;
        },
      };
      rOnce(
        'brd',
        'White outlines. He sold the tools one by one, and painted where they had hung.',
        'Both stands on their hook. He never went under a car without them.',
      );
    },
  }),
  radio: () =>
    RATHOD.st.power && !RATHOD.st.burnt
      ? {
          txt: RG.radio ? 'Radio: next station' : 'Radio',
          fn: () => {
            const n = SND.radio && SND.radio();
            RG.radio = SND.radioOn && !SND.radioOn() ? 0 : 1;
            if (n) UI.toast(String(n));
          },
        }
      : null,
  comp: () =>
    RATHOD.st.comp && RATHOD.st.power
      ? {
          txt: 'Compressor',
          fn: () => {
            if (RG.comp > 0) return;
            RG.comp = 6;
            compNoise(6);
          },
        }
      : null,
  scooter: () =>
    RATHOD.st.scoot
      ? { txt: 'The scooter', fn: () => rOnce('sco', 'Clutch plate, cable, a new bulb. The ticket says: ready. The bill says nothing.') }
      : null,
  rani: () =>
    RATHOD.st.rani < 1
      ? {
          txt: 'Look under the sheet',
          fn: () => rOnce('ran', 'Rani. Black and yellow, and flat on all four feet. Give me a week, old girl.'),
        }
      : null,
  seat: () => (LIFE.pose ? null : { txt: 'Sit under the tree', fn: () => rSit('seat', -6.86, 1.75, PI * 0.5, 0.48) }),
  bed: () =>
    RATHOD.st.bed
      ? {
          txt: 'The rope cot',
          fn: () =>
            homePanel({
              title: 'The rope cot',
              dev: 'खाट',
              cam: () => ({ p: rP(5.95, 1.7, -9.95), l: rP(4.3, 0.5, -11), f: 56 }),
              foot: 'It creaks in the key of the shutter.',
              rows: () => [
                homeRow('Sleep till morning', 'Up at seven. Health and stamina full, everything saved', 'clock', () =>
                  napStart(RHOME, 0, 'Oil, rubber, and somebody’s radio far away'),
                ),
                homeRow('Two hours', 'Boots off, eyes shut', 'clock', () => napStart(RHOME, 2, 'Two hours. The street keeps the time')),
              ],
            }),
        }
      : null,
  tapri: () => {
    let t = null;
    for (const p of PEDS)
      if (!p.gone && p.st !== 'down' && Math.abs(p.x - rtAt('tai')[0]) + Math.abs(p.z - rtAt('tai')[2]) < 1.6) {
        t = p;
        break;
      }
    return !t || LIFE.eat || LIFE.pose
      ? null
      : {
          txt: 'Cutting chai  ·  ₹10',
          fn: () => {
            const q = deal('Cutting chai', 10, () => {});
            if (!q.ok) {
              UI.toast('Not enough money');
              return;
            }
            eatNow('chai');
            feed(4, 30);
            LIFE.food = Math.min(100, (LIFE.food ?? 80) + 4);
            saveSoon();
          },
        };
  },
};
/* some places have more than one thing: the nearer one, looked at, wins */
function rathodSpot() {
  /* what he looks at (himself or his eye) wins over what is merely nearest, and may be 25 cm further away for it */
  const { u, v } = RATHOD,
    h = PL.y - CURB,
    l = h > 7 ? 2 : h > 3.6 ? 1 : 0;
  let best = null,
    bd = 9;
  for (const k in RSPOT) {
    const q = RSPOT[k];
    if (Array.isArray(q[0]) || q[3] === undefined || (q[4] || 0) !== l) continue;
    const own = RATHOD.use[k],
      f = RACT[k];
    if (!own && !f) continue;
    const free = k === 'front' && !own,
      d = free ? 0.55 : hyp(u - q[0], v - q[1]);
    if (!free && d > q[3] + 0.25) continue;
    const [x, z] = rtW(q[0] + Math.sin(q[2]) * 1.0, q[1] + Math.cos(q[2]) * 1.0),
      y = Math.atan2(x - PL.x, z - PL.z),
      a = Math.min(Math.abs(wrapA(y - PL.yaw)), Math.abs(wrapA(y - CAM.yaw))),
      w = d + a * 0.6 - (own ? 0.5 : 0);
    if ((!free && d > q[3] && a > 0.4) || w >= bd) continue;
    let act = own;
    if (own) {
      if (own.on && !own.on()) act = null;
    }
    if (!act && f) act = f();
    if (!act || !act.txt) continue;
    best = { k, txt: act.txt, fn: act.fn };
    bd = w;
  }
  return best;
}
const rathodAct = () => {
  const G = RG;
  if (G.work)
    return {
      txt: G.work.taps
        ? G.work.txt + '  ·  ' + G.work.n + ' / ' + G.work.taps
        : G.work.show
          ? G.work.txt
          : 'Hold: ' + tr(G.work.txt) + '  ·  ' + Math.round(G.work.k * 100) + ' %',
      fn: () => {},
    };
  if (!(RATHOD.near < 26) || PL.dead || PL.sea || PANEL.on) return null;
  if (PL.on) {
    const v = PL.on,
      [a, b] = rtL(v.x, v.z);
    if (Math.abs(v.v || 0) > 2.2 || PL.ride) return null;
    const i = a < 0.75 ? 0 : 1;
    return b > 0.8 && b < 7.4 && a > -3.6 && a < 5 && RATHOD.sh[i].w < 0.5 ? { txt: 'Open the shutter', fn: () => shutGo(i, true) } : null;
  }
  if (PL.item || PL.air || LIFE.pose || PL.fightT > 0) return null;
  for (const q of RMEN) {
    const p = q.p;
    if (p && p.st !== 'down' && !RATHOD.use[q.id] && hyp(p.x - PL.x, p.z - PL.z) < 1.35 && Math.abs(p.y - PL.y) < 1) {
      const s = rathodSpot();
      if (s && RATHOD.use[s.k]) return s;
      return UI.talking ? null : { txt: 'Talk to ' + q.n, fn: () => rTalk(q) };
    }
    if (p && RATHOD.use[q.id] && hyp(p.x - PL.x, p.z - PL.z) < 1.6) return RATHOD.use[q.id];
  }
  return rathodSpot();
};
rathodAct.first = true;
HOOK.act.push(rathodAct);

/* ---------- once a step ---------- */
const rathodRoomNow = () => {
  const G = RG,
    { u, v } = RATHOD;
  return G.ready &&
    RATHOD.near < 20 &&
    PL.y - CURB < 3.9 &&
    PL.y - CURB > -1 &&
    u > RTH.rm[0] - 0.05 &&
    u < RTH.rm[1] + 0.05 &&
    v < -0.05 &&
    v > -RTH.d + 0.1
    ? G.r
    : null;
};
function rathodTick(dt) {
  const G = RG,
    r = G.r,
    T = RTH;
  if (!r) return;
  const [u, v] = rtL(PL.x, PL.z),
    d = hyp(PL.x - T.x, PL.z - T.z),
    cd = Math.min(d, hyp(camera.position.x - T.x, camera.position.z - T.z));
  RATHOD.u = u;
  RATHOD.v = v;
  RATHOD.near = d;
  if (T.m.fine) {
    const on = cd < [170, 240, 330, 420][Q.level];
    T.m.fine.visible = on;
    if (T.m.tapri) T.m.tapri.visible = cd < 140;
  }
  const R = [80, 100, 120, 130][Q.level];
  if (cd < R && (!G.ready || (G.sig !== rSig() && !(d < 24 && G.at === 'in' && !G.need.now))) && !G.job) {
    G.need.now = 0;
    G.job = rathodBuild();
  }
  if (G.job) {
    const t = performance.now(),
      ms = G.shown && d < 60 ? 24 : d < 14 ? 7 : d < 60 ? 3 : 1.5;
    for (;;) {
      let e;
      try {
        e = G.job.next();
      } catch (x) {
        console.warn('rathod: room', x.message, (x.stack || '').split('\n')[1]);
        G.job = null;
        G.sig = rSig();
        break;
      }
      if (e.done) {
        G.job = null;
        break;
      }
      if (e.value === 'wait' || performance.now() - t > ms) break;
    }
  } else if (G.ready && cd > R + 26) {
    rathodDrop();
    if (RPT.tex && cd > 260) {
      RPT.tex.dispose();
      RPT.tex = null;
      RPT.on = 0;
    }
  }
  /* two hundred and sixty metres off nobody asks for the papers any more */ G.at = rathodRoomNow()
    ? 'in'
    : d < 20 && u > T.st2[0] && u < T.u1 && v > -0.1 && v < T.gal + 0.1 && PL.y > 4 && PL.y < 7
      ? 'gallery'
      : null;
  if (G.at !== G.was) {
    if (G.at === 'in' && SND.step) SND.step(0.35);
    if (G.at === 'in' && !LIFE.seen.rathod) {
      LIFE.seen.rathod = 1;
      UI.banner('राठोड मोटर्स', 'His father’s garage. Everything here has a place, and most of it is empty');
      saveSoon();
    }
    G.was = G.at;
  }
  /* the room is drawn for whoever can look into it: not from two streets away, not from the flat above */ if (G.ready && r.slot) {
    const on = cd < 95 && !(camera.position.y > CURB + T.y1 + 0.35 && d < 16);
    if (r.slot.m.visible !== on) {
      r.slot.m.visible = on;
      if (T.m.plug) T.m.plug.visible = !on;
    }
    if (G.p && G.p.slot) G.p.slot.m.visible = on && cd < 42;
  }
  shutStep(dt, cd);
  airStep(cd);
  if (RPT.on && RPT.li !== rLi()) {
    papersAgain();
    if (RPT.li && !HANDLETTERS.ok) handFont(papersAgain);
  }
  if (cd < 70) {
    lampStep(dt);
    sheetStep(dt);
    rbStep(dt);
    if (G.pen && RBOOK.t >= 1 && G.penAt !== G.pen + RBOOK.sp) {
      G.penAt = G.pen + RBOOK.sp;
      rbPen(G.pen);
    } else if (!G.pen) G.penAt = null;
    if (G.ready && G.p && typeof CASEBOARD !== 'undefined') {
      const on = rCase(),
        ver = on ? (CASEBOARD.ver ?? 0) : -1;
      if (on !== !!G.caseOn) {
        G.caseOn = on;
        rPart('case', on);
      }
      if (on && RPT.ver !== ver && RPT.on) {
        RPT.ver = ver;
        const h = Math.round((RPT.W * 1.1) / 1.7);
        rpSend(3, g => CASEBOARD.paint(g, RPT.W, h));
      }
    }
  }
  if ((G.mt -= dt) < 0) {
    G.mt = 0.6;
    menStep();
    rathodCars();
    if (G.diya && Math.abs(((DAY.h - G.dh + 36) % 24) - 12) > 3) G.diya = 0;
  }
  if (G.comp > 0) G.comp -= dt;
  workStep(dt);
  if (HOME.nap && HOME.nap.h === RHOME) napStep(RHOME, dt);
  if (G.run) {
    G.run.t = (G.run.t || 0) + dt;
    const f = G.run.f;
    if (!f || f(dt)) {
      const e = G.run.g.next();
      G.run.f = e.done ? null : e.value;
      if (e.done) G.run = null;
    }
  }
  /* no rain in the workshop, under the gallery, under the landing and under the tarpaulin */ if (typeof DRY !== 'undefined' && d < 60) {
    const put = (i, a, b, hw, dep, top) => {
      const [x, z] = rtW(a, b);
      DRY.a[i].set(x, z, T.c, T.s);
      DRY.b[i].set(hw, dep, CURB + top, 1);
    };
    put(6, (T.u0 + T.u1) / 2 - 0.1, T.gal + 0.35, (T.u1 - T.u0) / 2 + 0.1, T.d + T.gal + 0.3, 7.3);
    if (RATHOD.st.farewell) put(5, -7.0, 1.15, 2.3, 4.7, 2.9);
    else put(5, -4.65, 3.0, 1.08, 2.0, 2.4);
  }
}
HOOK.sim.push(rathodTick);
/* a story step may be started by hand: RATHOD.play(RATHOD.fix('power')) */
RATHOD.play = g => {
  RG.run = { g, f: () => true, t: 0 };
};
RATHOD.playing = () => !!RG.run;
if (typeof roomWhere === 'function') {
  const rw = roomWhere;
  roomWhere = function () {
    if (RG.r && WALK.now === RG.r) WALK.now = null;
    rw();
    if (!WALK.now) WALK.now = rathodRoomNow();
  };
}
/* stairs, gallery, terrace, ramp: floors to stand on */ {
  const ga = groundAt;
  groundAt = function (x, z, y = 0) {
    const a = x - RTH.x,
      b = z - RTH.z;
    if (a * a + b * b < 260) {
      const q = rthFloor(a * RTH.c - b * RTH.s, a * RTH.s + b * RTH.c, y);
      if (q !== null) return q;
    }
    return ga(x, z, y);
  };
}
{
  const rs = roofStep;
  roofStep = function (...a) {
    if (RATHOD.near < 18 && PL.y > 3 && PL.y < 9.4 && !PL.air) return;
    return rs(...a);
  };
}
{
  const rt = SND.radioTick;
  if (rt) SND.radioTick = inCar => rt(inCar || !!(RG.radio && RATHOD.near < 13));
}
/* ---------- in the save: how things stand, the shutters, what he has already said aloud. A save from before knows nothing of it: everything works ---------- */
HOOK.save.rathod = {
  get: () => ({ st: Object.assign({}, RATHOD.st), sh: RATHOD.sh.map(s => +s.w.toFixed(2)), seen: Object.assign({}, RG.seen) }),
  set: s => {
    RG.seen = (s && s.seen) || {};
    if (!s || !s.st) {
      RATHOD.free();
      return;
    }
    RATHOD.set(
      Object.assign(
        { power: 1, shut: 1, comp: 1, rani: 2, rustom: 1, scoot: 0, note: 0, grow: 0, bed: 0, rec: 0, farewell: 0, burnt: 0 },
        s.st,
        { sh0: s.sh ? s.sh[0] : 1, sh1: s.sh ? s.sh[1] : 1 },
      ),
    );
    for (const q of RATHOD.sh) q.k = q.w;
    RG.kv = [-1, -1];
  },
};
if (typeof KHATA !== 'undefined' && KHATA.keep)
  KHATA.keep.push({ get: () => JSON.stringify(HOOK.save.rathod.get()), set: s => HOOK.save.rathod.set(JSON.parse(s)) });
/* ---------- the same words in Hindi and Marathi ---------- */
/* one line each: English|Hindi|Marathi */
const RTHWORDS = `Read the notice|नोटिस पढ़ो|नोटीस वाच
Lift the shutter|शटर उठाओ|शटर उचल
Pull the shutters down|शटर गिराओ|शटर खाली ओढ
Open the shutter|शटर खोलो|शटर उघड
Lights off|बत्ती बंद|दिवे बंद
Lights on|बत्ती चालू|दिवे चालू
Main switch|मेन स्विच|मेन स्विच
Open the ledger|बही खोलो|वही उघड
Light the small lamp|दीया जलाओ|दिवा लाव
Baba|बाबा|बाबा
The calendar|कैलेंडर|कॅलेंडर
His stool|उनका स्टूल|त्यांचं स्टूल
Workbench|काम की मेज़|कामाचं टेबल
The tool board|औज़ारों का बोर्ड|हत्यारांचा बोर्ड
Compressor|कंप्रेसर|कंप्रेसर
The scooter|स्कूटर|स्कूटर
Look under the sheet|चादर के नीचे देखो|चादरीखाली बघ
Sit under the tree|पेड़ के नीचे बैठो|झाडाखाली बस
Knock|दस्तक दो|दार वाजव
The rope cot|खटिया|खाट
Take out the burnt fuse|जला फ़्यूज़ निकालो|जळालेला फ्यूज काढ
Put in the new one|नया लगाओ|नवा लाव
Push the switch up|स्विच ऊपर करो|स्विच वर कर
Oil the rail of the shutter|शटर की पटरी में तेल डालो|शटरच्या पट्टीला तेल लाव
Pull the chain|ज़ंजीर खींचो|साखळी ओढ
Put on the new belt|नया पट्टा चढ़ाओ|नवा पट्टा चढव
Turn it over until it catches|घुमाओ, जब तक चल न पड़े|सुरू होईपर्यंत फिरव
Pull the sheet off|चादर हटाओ|चादर ओढून काढ
Charge the battery, clean the plugs|बैटरी चार्ज करो, प्लग साफ़ करो|बॅटरी चार्ज कर, प्लग साफ कर
Belt, hose, oil|पट्टा, पाइप, तेल|पट्टा, पाइप, तेल
Turn the key|चाबी घुमाओ|चावी फिरव
Something stands in the way of the shutter|शटर के रास्ते में कुछ है|शटरच्या वाटेत काहीतरी आहे
Everybody is asleep|सब सो रहे हैं|सगळे झोपलेत
His father’s garage. Everything here has a place, and most of it is empty|पिता का गैरेज। यहाँ हर चीज़ की जगह है, और ज़्यादातर ख़ाली|वडिलांचं गॅरेज. इथे प्रत्येक गोष्टीला जागा आहे, आणि बऱ्याच रिकाम्या
A hand’s breadth, and it sticks. The other one, then.|एक बालिश्त, और अटक गया। चलो, दूसरा वाला।|एक वीत, आणि अडकलं. चला, दुसरं.
Nothing. They have cut the current, or the fuse has cut itself.|कुछ नहीं। बिजली काट दी है, या फ़्यूज़ ख़ुद उड़ गया।|काही नाही. वीज तोडली आहे, नाहीतर फ्यूज स्वतःच गेला.
There, Baba. Now you can see what I am doing wrong.|लो बाबा। अब देख सकते हो मैं क्या ग़लत कर रहा हूँ।|घ्या बाबा. आता दिसेल मी काय चुकतोय ते.
He is squinting. He always said the sun was in the way, never the camera.|आँखें सिकोड़ रखी हैं। हमेशा कहते थे सूरज बीच में है, कैमरा नहीं।|डोळे बारीक केलेत. नेहमी म्हणायचे सूर्य मध्ये येतो, कॅमेरा नाही.
August, five years ago. The day I left has a red ring. He never turned the page.|अगस्त, पाँच साल पहले। जिस दिन मैं गया उस पर लाल घेरा है। पन्ना कभी पलटा ही नहीं।|ऑगस्ट, पाच वर्षांपूर्वी. मी गेलो त्या दिवसाभोवती लाल गोल आहे. पान कधी उलटलंच नाही.
I could turn it. I will not.|पलट सकता हूँ। नहीं पलटूँगा।|उलटू शकतो. नाही उलटणार.
One glass, one sip left in it. He always left one sip.|एक गिलास, एक घूँट बाक़ी। हमेशा एक घूँट छोड़ते थे।|एक ग्लास, एक घोट शिल्लक. नेहमी एक घोट ठेवायचे.
Not yet, Baba. I stand well enough.|अभी नहीं बाबा। खड़ा ठीक हूँ।|अजून नाही बाबा. उभा बरा आहे.
White outlines. He sold the tools one by one, and painted where they had hung.|सफ़ेद निशान। औज़ार एक-एक करके बेचे, और जहाँ टँगे थे वहाँ रंग दिया।|पांढऱ्या खुणा. हत्यारं एकेक करून विकली, आणि जिथे टांगली होती तिथे रंगवलं.
Both stands on their hook. He never went under a car without them.|दोनों स्टैंड अपने हुक पर। उनके बिना कभी गाड़ी के नीचे नहीं गए।|दोन्ही स्टँड आपल्या हुकवर. त्यांच्याशिवाय कधी गाडीखाली गेले नाहीत.
Clutch plate, cable, a new bulb. The ticket says: ready. The bill says nothing.|क्लच प्लेट, केबल, नया बल्ब। पर्ची पर लिखा है: तैयार। बिल पर कुछ नहीं।|क्लच प्लेट, केबल, नवा बल्ब. चिठ्ठीवर लिहिलंय: तयार. बिलावर काहीच नाही.
Rani. Black and yellow, and flat on all four feet. Give me a week, old girl.|रानी। काली-पीली, और चारों पैर बैठे हुए। एक हफ़्ता दे, बुढ़िया।|राणी. काळी-पिवळी, आणि चारही पाय बसलेले. एक आठवडा दे, म्हातारे.
Radio: next station|रेडियो: अगला स्टेशन|रेडिओ: पुढचं स्टेशन
Sleep till morning|सुबह तक सो जाओ|सकाळपर्यंत झोप
Up at seven. Health and stamina full, everything saved|सात बजे उठना। सेहत और दम पूरे, सब सहेजा हुआ|सातला उठायचं. तब्येत आणि दम पूर्ण, सगळं जतन केलेलं
Oil, rubber, and somebody’s radio far away|तेल, रबर, और दूर किसी का रेडियो|तेल, रबर, आणि लांब कुणाचा तरी रेडिओ
Two hours|दो घंटे|दोन तास
Boots off, eyes shut|जूते उतारो, आँखें बंद|बूट काढ, डोळे मीट
Two hours. The street keeps the time|दो घंटे। वक़्त गली बताती है|दोन तास. वेळ गल्लीच सांगते
It creaks in the key of the shutter.|शटर के सुर में चरमराती है।|शटरच्याच सुरात करकरते.
The ledger|बही|वही
Rathod Motors|राठौड़ मोटर्स|राठोड मोटर्स
Cutting chai  ·  ₹10|कटिंग चाय  ·  ₹10|कटिंग चहा  ·  ₹10
Wash your hands first. I can smell the garage through the door.|पहले हाथ धो। दरवाज़े के पार से गैरेज की महक आ रही है।|आधी हात धू. दाराबाहेरूनच गॅरेजचा वास येतोय.
It is open for whoever has eaten. For you too, after that.|जिसने खा लिया उसके लिए खुला है। उसके बाद तेरे लिए भी।|जेवलेल्यांसाठी उघडं आहे. त्यानंतर तुझ्यासाठीही.
Later, beta. The floor is wet.|बाद में, बेटा। फ़र्श गीला है।|नंतर, बाळा. फरशी ओली आहे.
Boss! I polished the horn. Twice.|बॉस! हॉर्न चमका दिया। दो बार।|बॉस! हॉर्न चकचकीत केला. दोनदा.
Come, dikra. Mind the oil. No, the other oil.|आ, दिकरा। तेल देखके। नहीं, दूसरा वाला तेल।|ये, दिकरा. तेल बघून. नाही, ते दुसरं तेल.
I have mended this fan nine times. It hates me by now.|यह पंखा नौ बार ठीक किया है। अब मुझसे नफ़रत करता है।|हा पंखा नऊ वेळा दुरुस्त केलाय. आता माझा राग करतो.
In my day a car had a carburettor and a conscience.|हमारे ज़माने में गाड़ी में कार्ब्युरेटर होता था, और ज़मीर भी।|आमच्या काळात गाडीला कार्ब्युरेटर असायचा, आणि सद्सद्विवेकसुद्धा.
My knees tell me rain. The radio only guesses.|मेरे घुटने कहते हैं बारिश होगी। रेडियो तो बस अंदाज़ा लगाता है।|माझे गुडघे सांगतात पाऊस येणार. रेडिओ नुसता अंदाज करतो.
Rustom uncle says I hold the hammer like a mango.|रुस्तम अंकल कहते हैं मैं हथौड़ा आम की तरह पकड़ता हूँ।|रुस्तम अंकल म्हणतात मी हातोडा आंब्यासारखा धरतो.
She coughs? Let her cough. When she stops coughing, then worry.|खाँसती है? खाँसने दे। जब खाँसना बंद करे, तब चिंता कर।|खोकतेय? खोकू दे. खोकायची थांबली की मग काळजी कर.
The compressor likes me. It only bit me once.|कंप्रेसर मुझे पसंद करता है। सिर्फ़ एक बार काटा है।|कंप्रेसरला मी आवडतो. एकदाच चावलाय.
Two bays, one of me. Do the sum, boss.|दो गाड़ियों की जगह, और मैं अकेला। हिसाब लगाओ, बॉस।|दोन गाड्यांची जागा, आणि मी एकटा. हिशोब करा, बॉस.
Your father hung the big spanner on the left. So it hangs on the left.|तेरे बाबा बड़ा पाना बाईं तरफ़ टाँगते थे। तो वह बाईं तरफ़ ही टँगता है।|तुझे बाबा मोठा पाना डावीकडे टांगायचे. म्हणून तो डावीकडेच टांगतात.
Baba’s spanner, my hands. Let us see.|बाबा का पाना, मेरे हाथ। देखते हैं।|बाबांचा पाना, माझे हात. बघू या.
Half price with Rustom’s coupon|रुस्तम के कूपन से आधा दाम|रुस्तमच्या कूपनवर अर्धी किंमत
His own hands: only the parts cost money.|अपने हाथ का काम: पैसे सिर्फ़ पुर्ज़ों के।|स्वतःच्या हातचं काम: पैसे फक्त पार्टचे.
Leather, silence, and a clock that costs more than your taxi. Rustom washes his hands before he touches it.|चमड़ा, सन्नाटा, और एक घड़ी जो आपकी टैक्सी से महँगी है। रुस्तम छूने से पहले हाथ धोते हैं।|लेदर, शांतता, आणि तुमच्या टॅक्सीपेक्षा महाग घड्याळ. रुस्तम हात धुतल्याशिवाय तिला हात लावत नाहीत.
New sound, new colour, new life?|नई आवाज़, नया रंग, नई ज़िंदगी?|नवा आवाज, नवा रंग, नवं आयुष्य?
No current, no work. The main switch comes first|बिजली नहीं, तो काम नहीं। पहले मेन स्विच|वीज नाही, तर काम नाही. आधी मेन स्विच
Nobody here will even look at that one|यहाँ उसे कोई देखेगा भी नहीं|इथे तिच्याकडे कुणी बघणारही नाही
Off it comes. It stays in the box.|उतार दिया। डिब्बे में रहेगा।|काढलं. डब्यात राहील.
On again. Now make up your mind.|फिर लगा दिया। अब मन पक्का करो।|परत लावलं. आता नक्की काय ते ठरवा.
Please do not ask how Rustom got it. He also does not know.|मत पूछिए रुस्तम को कैसे मिली। उन्हें भी नहीं पता।|रुस्तमना कशी मिळाली विचारू नका. त्यांनाही माहीत नाही.
Quick job? We only do quick jobs.|जल्दी का काम? हम जल्दी वाले काम ही करते हैं।|झटपट काम? आम्ही झटपटच कामं करतो.
Rani does not run yet|रानी अभी चलती नहीं|राणी अजून चालत नाही
Rani, his father’s taxi|रानी, पिता की टैक्सी|राणी, वडिलांची टॅक्सी
Rani|रानी|राणी
Rustom finds the owner, you pay a fair price, everybody drinks tea. After that you can keep her here and fit better parts.|रुस्तम मालिक को ढूँढते हैं, आप वाजिब दाम देते हैं, सब चाय पीते हैं। फिर आप उसे यहाँ रख सकते हैं और बेहतर पुर्ज़े लगवा सकते हैं।|रुस्तम मालक शोधतात, तुम्ही रास्त किंमत देता, सगळे चहा पितात. मग ती इथे ठेवता येते आणि चांगले पार्ट बसवता येतात.
Rustom knows somebody|रुस्तम किसी को जानते हैं|रुस्तम कुणाला तरी ओळखतात
Rustom’s secret|रुस्तम का राज़|रुस्तमचं गुपित
Rustom|रुस्तम|रुस्तम
She does not run yet|अभी चलती नहीं|अजून चालत नाही
She has to be mended first|पहले उसकी मरम्मत करनी होगी|आधी तिची दुरुस्ती करावी लागेल
Ten minutes. Bombay minutes.|दस मिनट। बंबई वाले मिनट।|दहा मिनिटं. मुंबईची मिनिटं.
The bench is free. So am I.|मेज़ ख़ाली है। मैं भी।|टेबल मोकळं आहे. मीही.
What is she telling me today?|आज यह क्या कह रही है?|आज ही काय सांगतेय?
Wrecked. Rustom can tow her home|टूट गई है। रुस्तम खींचकर ला सकते हैं|मोडली आहे. रुस्तम ओढून आणू शकतात
Dinkar’s Auto Works|दिनकर ऑटो वर्क्स|दिनकर ऑटो वर्क्स
Anton’s Garage|ऐंटन गैरेज|अँटन गॅरेज
Dinkar|दिनकर|दिनकर
Anton|ऐंटन|अँटन
Dhobi Talao|धोबी तालाब|धोबी तलाव
And the tea? Say it.|और चाय? बोल दे।|आणि चहा? बोल.
And who shuts the bays, dikra? After half past five.|और शटर कौन गिराएगा, दिकरा? साढ़े पाँच के बाद।|आणि शटर कोण ओढणार, दिकरा? साडेपाचनंतर.
How is the compressor?|कंप्रेसर कैसा है?|कंप्रेसर कसा आहे?
I knocked. Your radio answered. Next time stay for your own tea, dikra.|मैंने दस्तक दी। जवाब तेरे रेडियो ने दिया। अगली बार अपनी चाय तक तो रुक, दिकरा।|मी दार वाजवलं. उत्तर तुझ्या रेडिओनं दिलं. पुढच्या वेळी स्वतःच्या चहापर्यंत तरी थांब, दिकरा.
It knocks. So do my knees. Nobody has a belt for those.|खटखट करता है। मेरे घुटने भी। उनके लिए किसी के पास पट्टा नहीं।|खडखडतो. माझे गुडघेही. त्यांच्यासाठी कुणाकडे पट्टा नाही.
Not today. My knees have seen your stairs and said no.|आज नहीं। मेरे घुटनों ने तेरी सीढ़ियाँ देखीं और मना कर दिया।|आज नाही. माझ्या गुडघ्यांनी तुझा जिना बघितला आणि नाही म्हणाले.
Thirty years I have looked at this floor from below. So this is the upper side.|तीस साल यह फ़र्श नीचे से देखा है। तो ऊपर से ऐसा है।|तीस वर्षं ही फरशी खालून बघितली. वरून अशी आहे तर.
Dinkar’s Auto Works. Your car will start.|दिनकर ऑटो वर्क्स। गाड़ी चल पड़ेगी।|दिनकर ऑटो वर्क्स. गाडी चालू होईल.
Two-wheelers and rickshaws for sale at Rathod Motors|राठौड़ मोटर्स में दुपहिया और रिक्शा बिकाऊ|राठोड मोटर्समध्ये दुचाकी आणि रिक्षा विक्रीला
A bigger bag: 45 things. Second-hand hatchbacks and tempos at Rathod Motors|बड़ा झोला: 45 चीज़ें। राठौड़ मोटर्स में सेकंड हैंड कार और टेम्पो|मोठी पिशवी: 45 वस्तू. राठोड मोटर्समध्ये सेकंड हँड कार आणि टेम्पो
Rustom takes ten per cent off everything|रुस्तम हर चीज़ पर दस फ़ीसदी छूट देते हैं|रुस्तम प्रत्येक गोष्टीवर दहा टक्के सूट देतात
Garage, opinions|गैरेज, और राय|गॅरेज, आणि मतं
Dikra, your mother raised you well.|दिकरा, माँ ने अच्छे संस्कार दिए हैं।|दिकरा, आईनं चांगलं वाढवलंय तुला.
Tea stall by the Gateway, an opinion on everything, and eleven runs at Azad Maidan in 1983.|गेटवे के पास चाय की टपरी, हर बात पर एक राय, और 1983 में आज़ाद मैदान पर ग्यारह रन।|गेटवेजवळ चहाची टपरी, प्रत्येक गोष्टीवर एक मत, आणि 1983 मध्ये आझाद मैदानावर अकरा धावा.
Presents: Sunanda Tai brings better fares, Meera kinder police news, Rustom a cheaper garage bill.|तोहफ़े: सुनंदा ताई से अच्छी सवारियाँ, मीरा से नरम पुलिस ख़बरें, रुस्तम से सस्ता गैरेज बिल।|भेटवस्तू: सुनंदा ताईंकडून चांगली भाडी, मीराकडून मवाळ पोलीस बातम्या, रुस्तमकडून स्वस्त गॅरेज बिल.
If your engine smokes, take her to Rathod Motors. If you smoke, go to the chemist.|इंजन धुआँ दे तो राठौड़ मोटर्स जाओ। खुद धुआँ दो तो दवा की दुकान।|इंजिनातून धूर आला तर राठोड मोटर्सला जा. तुम्हीच धूर काढत असाल तर मेडिकलमध्ये.
The mechanic from Rathod Motors|राठौड़ मोटर्स का मैकेनिक|राठोड मोटर्सचा मेकॅनिक
A car has given up somewhere. Bring it to Dinkar on the tow bar, in one piece.|कहीं एक गाड़ी ने जवाब दे दिया। उसे खींचकर साबुत दिनकर के पास लाइए।|कुठेतरी एका गाडीनं हात टेकलेत. तिला ओढून, सुखरूप दिनकरकडे आणा.
Bring her to Dinkar|उसे दिनकर के पास लाएँ|तिला दिनकरकडे आणा
Rustom’s masterpiece|रुस्तम का शाहकार|रुस्तमची उस्तादी
Bunty, Rathod Motors|बंटी, राठौड़ मोटर्स|बंटी, राठोड मोटर्स
Lose them first: get out of sight, or let Rustom paint the car.|पहले उनसे पीछा छुड़ाओ: नज़र से दूर हो जाओ, या रुस्तम से गाड़ी रँगवा लो।|आधी त्यांच्यापासून सुटका कर: नजरेआड हो, नाहीतर रुस्तमकडून गाडी रंगवून घे.
Dikra, stand next to the vehicle, then call me. I do not repair by post.|दिकरा, गाड़ी के पास खड़ा हो, फिर फ़ोन कर। मैं डाक से मरम्मत नहीं करता।|दिकरा, गाडीजवळ उभा राहा, मग फोन कर. मी पोस्टानं दुरुस्ती करत नाही.
Yes, Rustom uncle.|जी, रुस्तम अंकल।|हो, रुस्तम अंकल.
Tyre burst! A garage can mend it|टायर फटा! गैरेज में ठीक हो जाएगा|टायर फुटला! गॅरेजमध्ये दुरुस्त होईल
Garages: repairs, paint, parts. Your own vehicles stand at Rathod Motors. Drive up and press {act}|गैरेज: मरम्मत, रंग, पुर्ज़े। आपकी अपनी गाड़ियाँ राठौड़ मोटर्स में रहती हैं। गाड़ी लाइए और {act} दबाइए|गॅरेज: दुरुस्ती, रंग, पार्ट. तुमच्या गाड्या राठोड मोटर्समध्ये असतात. गाडी घेऊन या आणि {act} दाबा
It joins your vehicles at Rathod Motors.|राठौड़ मोटर्स में आपकी गाड़ियों के साथ रहेगी।|राठोड मोटर्समध्ये तुमच्या गाड्यांसोबत राहील.
No room left at Rathod Motors|राठौड़ मोटर्स में जगह नहीं बची|राठोड मोटर्समध्ये जागा उरली नाही`;
HOOK.load.push(() => {
  if (typeof WORDS_ !== 'undefined')
    for (const l of RTHWORDS.split('\n')) {
      const [a, h, m] = l.split('|');
      if (!WORDS_[a]) WORDS_[a] = [h, m];
    }
});
