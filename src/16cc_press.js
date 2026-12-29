/* ============================================================
   5. HOUSE FULL PRINTING WORKS: a back yard near the picture houses. An old treadle press, lines of pink tickets drying, and a counter where
      "sold out" is only the beginning of the conversation
   ============================================================ */
{
  const { add, tilt, cap, disk, rod, drum, letter, worn, YO, LITB } = SETS;
  /* paper: a stack of n sheets a x b */ const ream = (g, x, y, z, a, b, h, c, R) => {
    g.push();
    g.sub(x, y, z, R ? R.r(-0.08, 0.08) : 0);
    g.mat(K.carton, c || [1, 0.96, 0.88], 0.9);
    g.box(-a / 2, 0, -b / 2, a / 2, h, b / 2, 'd');
    g.pop();
  };
  function buildPress(g) {
    const R = RNG(1949),
      wood = (c = 0x8a6236) => g.mat(K.timber, c, 0.75),
      iron = (c = 0x23282a) => g.mat(K.paint, c, 0.42, 0.45),
      steel = () => g.mat(K.metal, 0xb4babd, 0.28, 0.9),
      galv = () => g.mat(K.galv, 0x8a9296, 0.5, 0.5);
    g.mat(K.concrete, 0x8f887a, 0.92);
    g.box(-5, -0.02, -7, 5, 0.012, 0.05, 'd');
    for (const [x, z, r] of [
      [1.3, -3.0, 0.42],
      [1.9, -3.7, 0.3],
      [-0.6, -4.6, 0.22],
    ]) {
      g.mat(K.plain, 0x14161c, 0.25);
      g.disc(x, 0.0155, z, r, 16);
    }
    /* walls of bare brick, one of them whitewashed so that posters stick */ g.mat(K.brick, 0xffffff, 0.9);
    g.box(-5, 0, -7, 5, 2.9, -6.8, 'd');
    g.box(-5, 0, -6.8, -4.82, 2.6, -0.05, 'd');
    g.box(4.82, 0, -6.8, 5, 2.6, -0.05, 'd');
    g.mat(K.plaster, 0xe6dcc4, 0.9);
    g.box(-4.815, 0.02, -6.6, -4.795, 2.45, -0.4, 'dtbf');
    g.mat(K.concrete, 0xb0a796, 0.85);
    g.box(-5.04, 2.9, -7.04, 5.04, 2.97, -6.76);
    for (const s of [-1, 1]) g.box(s * 4.91 - 0.13, 2.6, -6.76, s * 4.91 + 0.13, 2.66, 0);
    /* the shed */ galv();
    for (const x of [-1.05, 1.9, 4.6]) {
      g.cyl(x, 0, -2.05, 0.045, 3.02, 0.045, 9);
      g.box(x - 0.1, 0.012, -2.15, x + 0.1, 0.035, -1.95);
    }
    rod(g, [-1.25, 3.04, -2.05], [4.8, 3.04, -2.05], 0.04);
    rod(g, [-1.25, 2.86, -4.5], [4.8, 2.86, -4.5], 0.03);
    for (let i = 0; i < 7; i++) {
      const x0 = -1.32 + i * 0.885,
        x1 = x0 + 0.91,
        y = (i % 2) * 0.013;
      g.mat(K.corrugated, [0x8a5a3e, 0x7f8a90, 0x87837a, 0x946246][i % 4], 0.75, 0.25);
      const a = [x0, 3.1 + y, -1.72],
        b = [x1, 3.1 + y, -1.72],
        c = [x1, 2.74 + y, -6.86],
        d = [x0, 2.74 + y, -6.86];
      g.quad(a, b, c, d);
      g.quad([d[0], d[1] - 0.012, d[2]], [c[0], c[1] - 0.012, c[2]], [b[0], b[1] - 0.012, b[2]], [a[0], a[1] - 0.012, a[2]]);
      g.quad([a[0], a[1] - 0.012, a[2]], [b[0], b[1] - 0.012, b[2]], b, a);
    }
    for (const x of [0.4, 3.2]) {
      g.mat(K.plain, 0xd8d6cc, 0.5);
      g.box(x - 0.62, 2.9, -2.16, x + 0.62, 2.96, -2.1);
      g.mat(K.plain, 0xe8f3ff, 0.4, 0, 0.85);
      g.tube(
        [
          [x - 0.57, 2.875, -2.13],
          [x + 0.57, 2.875, -2.13],
        ],
        0.016,
        7,
      );
    }
    /* THE PRESS: cast iron from another century. The wheel, the jaw and the rollers move, so they are not built here (18n) */
    g.push();
    g.sub(1.45, 0.012, -3.55, 0);
    iron();
    for (const s of [-1, 1]) {
      g.extrude(
        [
          [-0.5, 0],
          [0.42, 0],
          [0.42, 0.1],
          [0.26, 0.16],
          [0.2, 0.52],
          [0.3, 0.86],
          [0.24, 1.18],
          [0.06, 1.24],
          [-0.08, 0.96],
          [-0.22, 0.6],
          [-0.38, 0.2],
          [-0.5, 0.1],
        ].map(([u, v]) => [u, v]),
        [
          [
            [-0.16, 0.2],
            [0.1, 0.2],
            [0.06, 0.5],
            [-0.04, 0.52],
          ],
        ],
        s * 0.34 - 0.035,
        s * 0.34 + 0.035,
        true,
      );
    }
    g.pop();
    /* the two frames stand across, a bed between them */ g.push();
    g.sub(1.45, 0.012, -3.55, PI / 2);
    iron();
    g.box(-0.36, 0.3, -0.3, -0.3, 0.42, 0.3);
    g.box(0.1, 0.84, -0.31, 0.17, 1.16, 0.31);
    g.mat(K.metal, 0x8a9094, 0.35, 0.8);
    g.box(0.075, 0.86, -0.27, 0.1, 1.13, 0.27);
    g.pop();
    g.push();
    g.sub(1.45, 0.012, -3.55, 0);
    steel();
    rod(g, [-0.46, 0.62, 0.02], [0.62, 0.62, 0.02], 0.028, 9);
    rod(g, [-0.38, 0.16, 0.1], [0.38, 0.16, 0.1], 0.018, 7);
    iron();
    g.box(-0.17, 0.055, 0.3, 0.17, 0.075, 0.62);
    g.tube(
      [
        [-0.1, 0.07, 0.34],
        [-0.1, 0.16, 0.12],
      ],
      0.014,
      6,
    );
    wood();
    g.box(-0.7, 0.8, 0.18, -0.4, 0.83, 0.52);
    g.box(0.42, 0.8, 0.18, 0.74, 0.83, 0.52);
    iron();
    for (const x of [-0.55, 0.58]) rod(g, [x, 0.55, 0.3], [x, 0.8, 0.34], 0.016, 6);
    g.mat(K.carton, [1, 0.72, 0.74], 0.9);
    g.box(-0.66, 0.83, 0.24, -0.44, 0.9, 0.46);
    g.box(0.47, 0.83, 0.24, 0.69, 0.865, 0.46);
    g.mat(K.paint, 0x8a1f1a, 0.3);
    g.disc(0, 1.262, -0.02, 0.17, 22);
    iron();
    g.lathe(
      0,
      -0.02,
      [
        [0.17, 1.23],
        [0.185, 1.245],
        [0.17, 1.26],
      ],
      22,
    );
    g.pop();
    /* lines of tickets drying: pink ones, yellow ones, one row of blue for the balcony */ const line = (a, b, n, c, sag, sd) => {
        const Q = RNG(sd),
          at = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * Math.sin(t * PI), lerp(a[2], b[2], t)];
        g.mat(K.rope, 0xe0d2b0, 0.8);
        g.tube(
          Array.from({ length: 13 }, (_, i) => at(i / 12)),
          0.004,
          4,
        );
        const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
        for (let i = 0; i < n; i++) {
          if (Q.b(0.07)) continue;
          const p = at((i + 0.6) / (n + 0.2));
          g.push();
          g.sub(p[0], p[1], p[2], yaw);
          const tw = Q.r(-0.25, 0.25),
            k = Q.r(0.9, 1.05);
          g.mat(K.carton, [c[0] * k, c[1] * k, c[2] * k], 0.85);
          const w = 0.085,
            h = 0.15;
          const P = [
            [-w / 2, 0, 0],
            [w / 2, 0, 0],
            [w / 2, -h, tw * 0.06],
            [-w / 2, -h, tw * 0.06 + 0.01],
          ];
          g.quad(P[3], P[2], P[1], P[0]);
          g.quad(P[0], P[1], P[2], P[3]);
          g.mat(K.plain, 0x4a1a1c, 0.8);
          for (const y of [0.045, 0.075, 0.105])
            g.box(-w * 0.34, -y - 0.006, 0.0025 + (tw * 0.06 * y) / h, w * (0.1 + 0.24 * Q()), -y, 0.0035 + (tw * 0.06 * y) / h, 'blrtd');
          wood(0xd8b27a);
          g.box(-0.006, -0.018, -0.007, 0.006, 0.018, 0.007);
          g.pop();
        }
      },
      PK = [0.95, 0.46, 0.52],
      YL = [0.95, 0.78, 0.3],
      BL_ = [0.42, 0.62, 0.85];
    line([-4.75, 2.1, -6.5], [-1.05, 2.06, -6.4], 26, PK, 0.14, 1);
    line([-4.75, 2.05, -5.7], [-1.05, 2.02, -5.6], 26, PK, 0.16, 2);
    line([-4.75, 2.08, -4.9], [-1.05, 2.04, -4.8], 26, YL, 0.13, 3);
    line([-4.75, 2.02, -4.1], [-1.05, 2.05, -4.0], 26, PK, 0.17, 4);
    line([-4.75, 2.06, -3.3], [-1.05, 2.03, -3.2], 26, BL_, 0.14, 5);
    line([2.0, 2.24, -6.4], [4.8, 2.2, -6.4], 20, PK, 0.12, 6);
    line([2.0, 2.2, -5.6], [4.8, 2.24, -5.6], 20, YL, 0.12, 7);
    wood();
    g.cyl(-1.05, 0, -6.45, 0.035, 2.2, 0.03, 7);
    g.cyl(-1.05, 0, -4.85, 0.035, 2.2, 0.03, 7);
    /* the case of letters, slanting, a hundred little boxes; the composing table */ g.push();
    g.sub(3.55, 0.012, -6.3, 0);
    wood(0x6a4426);
    for (const s of [-1, 1]) g.box(s * 0.82 - 0.03, 0, -0.28, s * 0.82 + 0.03, 0.92, 0.28);
    tilt(g, 0, 0.96, 0, 0.42, 0, 0, g => {
      wood(0x7a5230);
      g.box(-0.86, -0.04, -0.34, 0.86, 0, 0.34);
      wood(0x5a3820);
      for (let i = 0; i <= 14; i++) g.box(-0.85 + i * 0.1214 - 0.005, 0, -0.33, -0.85 + i * 0.1214 + 0.005, 0.035, 0.33, 'd');
      for (let j = 0; j <= 5; j++) g.box(-0.85, 0, -0.33 + j * 0.132 - 0.005, 0.85, 0.035, -0.33 + j * 0.132 + 0.005, 'd');
      g.mat(K.metal, 0x7a7f84, 0.5, 0.7);
      for (let i = 0; i < 14; i++)
        for (let j = 0; j < 5; j++)
          if (R.b(0.82)) {
            const x = -0.79 + i * 0.1214,
              z = -0.264 + j * 0.132;
            g.box(x - 0.042, 0, z - 0.045, x + 0.042, R.r(0.008, 0.024), z + 0.045, 'd');
          }
    });
    g.pop();
    /* paper by the ream, ink by the tin, posters by the roll */ for (let i = 0; i < 9; i++) {
      const c = [
        [1, 0.96, 0.88],
        [0.98, 0.62, 0.66],
        [0.96, 0.84, 0.46],
      ][i % 3];
      ream(g, 4.25 - (i % 3) * 0.06, 0.012 + (i % 5) * 0.13, -3.0 - Math.floor(i / 5) * 0.62, 0.62, 0.46, 0.125, c, R);
    }
    ream(g, -0.15, 0.012, -6.35, 0.9, 0.65, 0.55, [1, 0.95, 0.86]);
    ream(g, -0.12, 0.562, -6.33, 0.8, 0.6, 0.2, [0.98, 0.6, 0.64], R);
    for (const [x, z, c] of [
      [2.62, -2.75, 0x8a1f1a],
      [2.9, -2.95, 0x14161c],
      [2.7, -3.12, 0x1f4a8a],
      [2.98, -3.3, 0x14161c],
    ]) {
      g.mat(K.paint, c, 0.35, 0.2);
      g.lathe(
        x,
        z,
        [
          [0.095, 0.012],
          [0.095, 0.16],
          [0.099, 0.165],
          [0.095, 0.17],
        ],
        14,
      );
      g.mat(K.galv, 0xc4cacd, 0.3, 0.8);
      g.disc(x, 0.168, z, 0.095, 14);
    }
    for (let i = 0; i < 9; i++)
      tilt(g, -0.55 - (i % 3) * 0.1, 0.012, -6.42 + ((i / 3) | 0) * 0.11, -0.06, 0, 0.05, g => {
        g.mat(K.carton, i % 2 ? [0.96, 0.9, 0.74] : [0.9, 0.62, 0.46], 0.85);
        g.cyl(0, 0, 0, 0.04, 0.95 + (i % 4) * 0.05, 0.04, 9);
      });
    /* THE COUNTER to the street: a hatch in a boarded front, bars of wood, a stool, a lamp with a red shade */ wood(0x7a5a36);
    g.box(-4.82, 0, -0.16, -1.55, 1.02, -0.08);
    for (let i = 0; i < 13; i++) {
      g.mat(K.timber, i % 2 ? 0x8a6640 : 0x7a5a36, 0.85);
      g.box(-4.82 + i * 0.2515, 0.02, -0.08, -4.82 + (i + 1) * 0.2515 - 0.008, 1.0, -0.055, 'b');
    }
    wood(0x6a4a2c);
    g.box(-4.86, 1.02, -0.42, -1.5, 1.07, 0.16);
    for (const x of [-4.76, -3.75, -2.6, -1.6]) g.box(x - 0.045, 1.07, -0.17, x + 0.045, 2.34, -0.08);
    g.box(-4.86, 2.34, -0.22, -1.5, 2.44, -0.04);
    g.mat(K.wood, 0xc89a5a, 0.4);
    for (let i = 0; i < 9; i++) rod(g, [-3.65 + i * 0.118, 1.07, -0.125], [-3.65 + i * 0.118, 2.34, -0.125], 0.011, 6);
    wood(0x8a6640);
    g.box(-4.72, 1.07, -0.15, -3.79, 2.34, -0.1);
    g.box(-2.55, 1.07, -0.15, -1.64, 2.34, -0.1);
    g.mat(K.canvas, 0xa8321f, 0.8, 0, LITB);
    g.sheet(
      18,
      5,
      (u, v) => [lerp(-4.95, -1.42, u), 2.62 - v * 0.36 - 0.03 * Math.sin(u * PI * 6) * v, -0.05 + v * 0.86],
      (u, v) => [u * 3.4, v],
      { back: true },
    );
    galv();
    for (const x of [-4.8, -1.55]) rod(g, [x, 2.05, -0.05], [x, 2.28, 0.78], 0.012, 5);
    ream(g, -3.12, 1.07, -0.3, 0.1, 0.17, 0.07, PK, null);
    ream(g, -2.98, 1.07, -0.3, 0.1, 0.17, 0.1, YL, null);
    g.mat(K.brass, 0xffffff, 0.3, 0.8);
    g.lathe(
      -3.42,
      -0.28,
      [
        [0.036, 1.07],
        [0.036, 1.078],
        [0.03, 1.09],
        [0.014, 1.105],
        [0.004, 1.11],
        [0.004, 1.118],
        [0.001, 1.122],
      ],
      12,
    );
    /* a gate of two leaves standing open, a handcart with bundles, a bicycle bell nobody claimed */ galv();
    for (const x of [-1.45, 2.55]) g.cyl(x, 0, -0.1, 0.04, 2.3, 0.04, 8);
    for (const [x, a] of [
      [-1.45, 1.3],
      [2.55, PI - 1.3],
    ]) {
      g.push();
      g.sub(x, 0.08, -0.1, a);
      g.mat(K.corrugated, 0x5b7f96, 0.7, 0.25);
      g.box(0.05, 0.06, -0.01, 1.9, 1.95, 0.01);
      galv();
      for (const [p, q] of [
        [
          [0.03, 0.04, 0],
          [1.92, 0.04, 0],
        ],
        [
          [0.03, 1.97, 0],
          [1.92, 1.97, 0],
        ],
        [
          [1.92, 0.04, 0],
          [1.92, 1.97, 0],
        ],
        [
          [0.03, 0.04, 0.016],
          [1.92, 1.97, 0.016],
        ],
      ])
        rod(g, p, q, 0.02);
      g.pop();
    }
    g.push();
    g.sub(3.75, 0.012, -1.05, 0.35);
    wood(0x8a6236);
    g.box(-0.75, 0.46, -0.42, 0.75, 0.51, 0.42);
    for (const s of [-1, 1]) {
      rod(g, [-0.75, 0.48, s * 0.4], [1.35, 0.56, s * 0.32], 0.026, 7);
      g.box(-0.75, 0.51, s * 0.42 - 0.02, 0.75, 0.66, s * 0.42 + 0.02);
    }
    for (const s of [-1, 1]) {
      g.mat(K.rubber, 0x222428, 0.8);
      {
        const P = [];
        for (let i = 0; i <= 20; i++) {
          const a = (i / 20) * TAU;
          P.push([-0.05 + Math.sin(a) * 0.29, 0.31 + Math.cos(a) * 0.29, s * 0.5]);
        }
        g.tube(P, 0.022, 6);
      }
      g.mat(K.metal, 0x9aa0a4, 0.4, 0.8);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        rod(g, [-0.05, 0.31, s * 0.5], [-0.05 + Math.sin(a) * 0.28, 0.31 + Math.cos(a) * 0.28, s * 0.5], 0.004, 3);
      }
    }
    rod(g, [-0.05, 0.31, -0.52], [-0.05, 0.31, 0.52], 0.014, 6);
    rod(g, [0.72, 0, 0], [0.7, 0.47, 0], 0.022, 6);
    for (let i = 0; i < 6; i++) {
      ream(g, -0.48 + (i % 3) * 0.46, 0.51 + ((i / 3) | 0) * 0.19, i % 2 ? 0.1 : -0.06, 0.4, 0.52, 0.18, i % 2 ? PK : [1, 0.95, 0.86], R);
      g.mat(K.rope, 0xc8b48a, 0.8);
      g.box(
        -0.48 + (i % 3) * 0.46 - 0.205,
        0.5 + ((i / 3) | 0) * 0.19,
        (i % 2 ? 0.1 : -0.06) - 0.01,
        -0.48 + (i % 3) * 0.46 + 0.205,
        0.695 + ((i / 3) | 0) * 0.19,
        (i % 2 ? 0.1 : -0.06) + 0.01,
      );
    }
    g.pop();
  }
  /* signs: the honest one, and the real one */
  function sign(k, w, h) {
    k.fillStyle = '#7a1420';
    k.fillRect(0, 0, w, h);
    k.strokeStyle = '#ffd76a';
    k.lineWidth = 6;
    k.strokeRect(10, 10, w - 20, h - 20);
    for (let i = 0; i < 34; i++) {
      k.fillStyle = i % 2 ? '#ffe9a8' : '#ffb84a';
      k.beginPath();
      k.arc(24 + (i * (w - 48)) / 33, 24, 6, 0, TAU);
      k.fill();
      k.beginPath();
      k.arc(24 + (i * (w - 48)) / 33, h - 24, 6, 0, TAU);
      k.fill();
    }
    letter(k, 'हाऊसफुल्ल', w * 0.3, h * 0.46, h * 0.48, { f: YO, wt: 400, c: '#ffd76a', sh: '#2a060a', max: w * 0.46 });
    letter(k, 'HOUSE FULL', w * 0.735, h * 0.4, h * 0.4, { c: '#fff3d6', sh: '#2a060a', max: w * 0.44 });
    letter(k, 'PRINTING WORKS', w * 0.735, h * 0.72, h * 0.2, { c: '#ffb84a', max: w * 0.42 });
    worn(k, w, h, 61, 0.6);
  }
  function prices(k, w, h) {
    k.fillStyle = '#1c2226';
    k.fillRect(0, 0, w, h);
    letter(k, 'SOLD OUT', w * 0.5, h * 0.13, h * 0.16, { c: '#ff6a4a' });
    letter(k, 'but for you...', w * 0.5, h * 0.27, h * 0.085, { c: '#d8d2c0' });
    [
      ['Stalls', '₹200'],
      ['Balcony', '₹400'],
      ['Behind the pillar', '₹150'],
      ['With fan', '+₹50'],
    ].forEach(([a, b], i) => {
      const y = h * (0.42 + i * 0.125);
      letter(k, a, w * 0.07, y, h * 0.088, { al: 'left', c: '#f3efe2', max: w * 0.58 });
      letter(k, b, w * 0.93, y, h * 0.1, { al: 'right', c: '#ffd23c' });
    });
    letter(k, 'No refunds. No film either.', w * 0.5, h * 0.93, h * 0.066, { c: '#9aa7a0', max: w * 0.9 });
    worn(k, w, h, 67, 0.4);
  }
  /* the film everybody wants to see and nobody has ever seen */
  function poster(k, w, h) {
    const g = k.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f08a2a');
    g.addColorStop(0.55, '#c42a3a');
    g.addColorStop(1, '#3a1440');
    k.fillStyle = g;
    k.fillRect(0, 0, w, h);
    k.fillStyle = '#ffd76a';
    k.beginPath();
    k.arc(w * 0.5, h * 0.36, w * 0.27, 0, TAU);
    k.fill();
    k.fillStyle = '#1c0a18';
    k.beginPath();
    k.moveTo(w * 0.3, h * 0.7);
    k.quadraticCurveTo(w * 0.32, h * 0.47, w * 0.45, h * 0.45);
    k.arc(w * 0.5, h * 0.37, w * 0.085, 2.2, 0.94);
    k.quadraticCurveTo(w * 0.68, h * 0.47, w * 0.7, h * 0.7);
    k.closePath();
    k.fill();
    k.strokeStyle = '#1c0a18';
    k.lineWidth = w * 0.03;
    k.beginPath();
    k.moveTo(w * 0.66, h * 0.55);
    k.lineTo(w * 0.88, h * 0.3);
    k.stroke();
    letter(k, 'तूफान', w * 0.5, h * 0.8, h * 0.16, { f: YO, wt: 400, c: '#fff3d6', sh: '#1c0a18', max: w * 0.86 });
    letter(k, 'AT TEN PAST NINE', w * 0.5, h * 0.915, h * 0.065, { c: '#ffd76a', max: w * 0.86 });
    letter(k, 'Housefull since 1994', w * 0.5, h * 0.055, h * 0.048, { c: '#fff3d6', max: w * 0.8 });
    worn(k, w, h, 71, 0.7);
  }
  add('press', -1320, -2426, 0.912, {
    build: buildPress,
    r: 180,
    lamp: [[5.35, 0.75, -2.3, 4]],
    light: [
      [0.4, -2.7, 0.85, 8, 1],
      [3.2, -3.0, 0.85, 8, 1],
      [-3.2, 0.5, 0.5, 4, 0],
    ],
    glow: [
      [0.4, 2.86, -2.13, 0.55, 0.75, 0.92, 1.05],
      [3.2, 2.86, -2.13, 0.55, 0.75, 0.92, 1.05],
    ],
    solid: [
      [0, -6.9, 5, 0.11, 2.9],
      [-4.91, -3.42, 0.1, 3.4, 2.6],
      [4.91, -3.42, 0.1, 3.4, 2.6],
      [-3.18, -0.12, 1.68, 0.22, 2.4],
      [1.45, -3.6, 0.72, 0.52, 1.26],
      [3.55, -6.3, 0.9, 0.36, 1.1],
      [4.19, -3.28, 0.36, 0.6, 0.65],
      [-0.14, -6.34, 0.46, 0.36, 0.76],
      [-0.7, -6.28, 0.2, 0.22, 1.1],
      [3.8, -1.05, 0.82, 0.52, 0.95, 0.35],
      [-1.05, -2.05, 0.06, 0.06, 3],
      [1.9, -2.05, 0.06, 0.06, 3],
      [4.6, -2.05, 0.06, 0.06, 3],
      [-1.05, -4.85, 0.05, 0.05, 2.2],
      [-1.18, -1.05, 0.96, 0.04, 2.0, 1.3],
      [2.28, -1.05, 0.96, 0.04, 2.0, 1.84],
    ],
    boards: [
      { x: 1.75, y: 3.62, z: -1.7, w: 5.4, h: 1.0, cell: [0, 0, 1024, 190], draw: sign },
      { x: -2.1, y: 1.72, z: -0.094, w: 0.84, h: 1.02, cell: [0, 190, 420, 510], draw: prices },
      { x: -4.26, y: 1.72, z: -0.094, w: 0.82, h: 1.1, cell: [420, 190, 380, 510], draw: poster },
      { x: -4.79, y: 1.45, z: -2.0, yaw: PI / 2, w: 1.1, h: 1.48, cell: [420, 190, 380, 510], draw: poster },
      { x: -4.79, y: 1.45, z: -3.25, yaw: PI / 2, w: 1.1, h: 1.48, cell: [420, 190, 380, 510], draw: poster },
    ],
  });
}
