/* ============================================================
   7. KANKHAR VYAYAMSHALA (कणखर व्यायामशाळा, "the tough ones", since 1931): a wrestling pit of red earth, a pole, maces, clubs and stones on one side; pipes,
      cement tins, a sack and a skipping mat on the other. Two gyms in one yard that have been arguing for ninety years which of them is modern
   ============================================================ */
{
  const { add, tilt, disk, rod, letter, worn, YO, LITB, cap } = SETS;
  function buildAkhara(g) {
    const R = RNG(1931),
      wood = (c = 0x8a6236) => g.mat(K.timber, c, 0.75),
      galv = (c = 0x9aa0a4) => g.mat(K.galv, c, 0.45, 0.6),
      lime = (c = 0xf0e8d8) => g.mat(K.plaster, c, 0.9);
    /* the yard: packed earth, a strip of old tiles before the wall */ g.mat(K.sand, 0xa8835c, 0.95);
    g.box(-5, -0.02, -7, 5, 0.01, 0.05, 'd');
    g.mat(K.tile, 0xb8a48c, 0.8);
    g.box(0.3, 0.01, -6.85, 4.95, 0.02, -4.95, 'd');
    /* walls: lime over brick, red to the height of a shoulder, the coping in tiles */ const wall = (x0, z0, x1, z1, h) => {
      const l = hyp(x1 - x0, z1 - z0),
        a = Math.atan2(-(z1 - z0), x1 - x0);
      g.push();
      g.sub((x0 + x1) / 2, 0, (z0 + z1) / 2, a);
      if (h > 1.3) {
        lime();
        g.box(-l / 2, 1.12, -0.1, l / 2, h, 0.1, 'd');
        g.mat(K.paint, 0xf0b429, 0.6);
        g.box(-l / 2, 1.1, -0.1075, l / 2, 1.145, 0.1075);
      }
      lime(0xa8402c);
      g.box(-l / 2, 0, -0.105, l / 2, Math.min(h, 1.12), 0.105, 'td');
      g.mat(K.tile, 0xa8553a, 0.8);
      g.box(-l / 2 - 0.02, h, -0.17, l / 2 + 0.02, h + 0.045, 0.17);
      g.box(-l / 2 - 0.02, h + 0.045, -0.09, l / 2 + 0.02, h + 0.085, 0.09);
      g.pop();
    };
    wall(-5, -6.9, 5, -6.9, 2.75);
    wall(-4.9, -0.6, -4.9, -6.8, 2.1);
    wall(4.9, -6.8, 4.9, -2.6, 2.1);
    wall(4.9, -2.45, 4.9, -0.2, 1.05);
    wall(-4.9, -0.6, -3.2, -0.35, 1.05);
    /* THE PIT: sieved red earth, soft as flour, heaped a little to the middle, foot marks in it; a rim of whitewashed brick with a line of marigolds at one corner */
    {
      const X0 = -4.55,
        X1 = 0.15,
        Z0 = -6.35,
        Z1 = -1.85,
        H = (x, z) => {
          const u = Math.min(x - X0, X1 - x, z - Z0, Z1 - z);
          return (
            0.03 +
            0.018 * sat(u * 1.6) +
            0.008 * Math.sin(x * 5.1 + z * 2.3) * Math.sin(z * 4.3 - x * 1.7) +
            0.004 * Math.sin(x * 13 + z * 9)
          );
        };
      g.mat(K.sand, 0xa84a2a, 1);
      g.sheet(
        34,
        32,
        (u, v) => {
          const x = lerp(X0, X1, u),
            z = lerp(Z0, Z1, v);
          return [x, H(x, z), z];
        },
        (u, v) => [u * 3.1, v * 3],
      );
      lime(0xf2ecdf);
      const W = 0.24;
      g.box(X0 - W, 0, Z0 - W, X1 + W, 0.118, Z0, 'd');
      g.box(X0 - W, 0, Z1, X1 + W, 0.118, Z1 + W, 'd');
      g.box(X0 - W, 0, Z0, X0, 0.118, Z1, 'dfb');
      g.box(X1, 0, Z0, X1 + W, 0.118, Z1, 'dfb');
      g.mat(K.paint, 0xc4341f, 0.7);
      g.box(X0 - W + 0.03, 0.118, Z1 + 0.09, X1 + W - 0.03, 0.1195, Z1 + 0.14, 'dlrfb');
      g.box(X1 + 0.1, 0.118, Z0, X1 + 0.15, 0.1195, Z1 + 0.09, 'dlrfb');
      for (let i = 0; i < 26; i++) {
        g.mat(K.flower, i % 3 ? 0xf28a1c : 0xf4c21e, 0.8);
        const t = i / 25;
        g.ball(lerp(X1 + 0.12, X1 + 0.12 - 1.05, t), 0.134 - 0.01 * Math.sin(t * PI), Z1 + 0.17, 0.024, 0.021, 7, 4, undefined, -1);
      }
    }
    /* a niche with a lamp in the back wall: before and after, everybody stops here for a moment */ lime(0xf4eedf);
    g.box(-4.55, 0.95, -6.8, -3.85, 1.95, -6.7, 'b');
    g.mat(K.paint, 0x5a1712, 0.8);
    g.box(-4.45, 1.05, -6.7, -3.95, 1.8, -6.695, 'b');
    lime(0xf4eedf);
    g.box(-4.62, 0.93, -6.8, -3.78, 1.01, -6.58, 'b');
    g.box(-4.58, 1.8, -6.8, -3.82, 1.88, -6.62, 'b');
    g.mat(K.brass, 0xffffff, 0.25, 0.85);
    g.lathe(
      -4.2,
      -6.66,
      [
        [0.045, 1.01],
        [0.048, 1.02],
        [0.014, 1.035],
        [0.012, 1.12],
        [0.06, 1.135],
        [0.072, 1.155],
        [0.06, 1.15],
        [0.001, 1.14],
      ],
      14,
    );
    g.mat(K.plain, 0xffc05a, 0.4, 0, 1);
    g.ball(-4.2, 1.185, -6.645, 0.01, 0.026, 7, 5, undefined, -1);
    for (let i = 0; i < 17; i++) {
      g.mat(K.flower, i % 4 === 0 ? 0xf6f0e2 : 0xf28a1c, 0.8);
      const t = i / 16;
      g.ball(lerp(-4.5, -3.9, t), 1.8 - 0.22 * Math.sin(t * PI), -6.6, 0.024, 0.021, 7, 4, undefined, -1);
    }
    /* THE POLE of malkhamb: polished by three generations, oiled this morning */ g.push();
    g.sub(-3.75, 0, -5.35);
    g.mat(K.wood, 0x8a4e26, 0.22);
    g.lathe(
      0,
      0,
      [
        [0.092, 0],
        [0.088, 0.6],
        [0.076, 1.6],
        [0.062, 2.3],
        [0.052, 2.44],
        [0.036, 2.5],
        [0.036, 2.54],
        [0.05, 2.57],
        [0.056, 2.61],
        [0.05, 2.645],
        [0.03, 2.66],
        [0.001, 2.66],
      ],
      22,
    );
    lime();
    g.lathe(
      0,
      0,
      [
        [0.3, 0.02],
        [0.28, 0.13],
        [0.2, 0.17],
        [0.092, 0.175],
      ],
      18,
    );
    g.pop();
    /* the roof over the irons: rafters, country tiles in rows, a strip of light */ wood(0x6a4426);
    for (const x of [0.42, 2.65, 4.7]) {
      g.box(x - 0.055, 0.02, -4.98, x + 0.055, 2.36, -4.87);
      g.box(x - 0.1, 0.02, -5.03, x + 0.1, 0.1, -4.82);
      rod(g, [x, 1.95, -4.92], [x, 2.42, -5.35], 0.03, 6);
    }
    g.box(0.25, 2.36, -4.99, 4.86, 2.46, -4.86);
    for (let i = 0; i < 8; i++) {
      const x = 0.4 + i * 0.615;
      tilt(g, x, 2.42, -4.75, 0.205, 0, 0, g => g.box(-0.028, 0, -2.1, 0.028, 0.07, 0));
    }
    for (let r = 0; r < 8; r++)
      for (let i = 0; i < 24; i++) {
        const x = 0.28 + i * 0.1935,
          z0 = -4.66 - r * 0.265,
          y0 = 2.505 + r * 0.0565 + R.r(-0.006, 0.006);
        g.mat(K.tile, R.p([0xa8553a, 0xb4623f, 0x96482f, 0xa05a42]), 0.85);
        const a = [],
          n = 5;
        for (let k = 0; k <= n; k++) {
          const t = (k / n) * PI;
          a.push([x + 0.0967 - Math.cos(t) * 0.098, y0 + Math.sin(t) * 0.052]);
        }
        for (let k = 0; k < n; k++) {
          const [p, q] = [a[k], a[k + 1]];
          g.quad([p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1] + 0.064, z0 - 0.3], [p[0], p[1] + 0.064, z0 - 0.3]);
          g.quad([q[0], q[1] - 0.012, z0], [p[0], p[1] - 0.012, z0], [p[0], p[1] + 0.052, z0 - 0.3], [q[0], q[1] + 0.052, z0 - 0.3]);
          g.quad([p[0], p[1] - 0.012, z0], [q[0], q[1] - 0.012, z0], [q[0], q[1], z0], [p[0], p[1], z0]);
        }
      }
    g.mat(K.plain, 0xd8d6cc, 0.5);
    g.box(1.35, 2.3, -5.5, 2.65, 2.35, -5.44);
    g.mat(K.plain, 0xe8f3ff, 0.4, 0, 0.85);
    g.tube(
      [
        [1.4, 2.285, -5.47],
        [2.6, 2.285, -5.47],
      ],
      0.016,
      7,
    );
    /* the rack: maces in a row, clubs standing in pairs */ wood(0x6a4426);
    for (const x of [0.98, 3.12]) {
      g.box(x - 0.035, 0.02, -6.72, x + 0.035, 1.25, -6.62);
      g.box(x - 0.035, 0.02, -6.72, x + 0.035, 0.09, -6.28);
    }
    g.box(0.9, 0.98, -6.7, 3.2, 1.05, -6.6);
    g.box(0.9, 0.2, -6.6, 3.2, 0.26, -6.36);
    for (let i = 0; i < 5; i++) {
      const x = 1.22 + i * 0.42,
        r = [0.085, 0.1, 0.115, 0.135, 0.155][i],
        l = 1.34 - i * 0.02;
      tilt(g, x, 0.26, -6.45, -0.125, 0, 0, g => {
        g.mat(K.stone, [0x8f8a80, 0x7a7670, 0x9a8f80, 0x6f6c66, 0x8a8378][i], 0.75);
        g.ball(0, r, 0, r * 1.03, r, 18, 12, undefined, -1);
        g.mat(K.bamboo, 0xc89a5a, 0.55);
        g.cyl(0, r * 1.9, 0, 0.0185, l, 0.0165, 9);
        g.mat(K.brass, 0xffffff, 0.28, 0.85);
        g.lathe(
          0,
          0,
          [
            [0.0195, r * 2],
            [0.0245, r * 2 + 0.006],
            [0.0245, r * 2 + 0.03],
            [0.0195, r * 2 + 0.036],
          ],
          12,
        );
        g.mat(K.cotton, [0xc4341f, 0xf0b429, 0x1f6b45, 0xc4341f, 0x2f5fa8][i], 0.85);
        g.lathe(
          0,
          0,
          [
            [0.0185, l - 0.22],
            [0.0225, l - 0.215],
            [0.0225, l - 0.06],
            [0.0185, l - 0.055],
          ],
          9,
        );
      });
    }
    for (let i = 0; i < 6; i++) {
      g.push();
      g.sub(3.44 + (i % 2) * 0.2, 0.02, -6.58 + (i >> 1) * 0.28);
      g.mat(K.wood, i < 2 ? 0xa8713c : i < 4 ? 0x8a5a30 : 0x6a4426, 0.4);
      const k = 1 + (i >> 1) * 0.1;
      g.lathe(
        0,
        0,
        [
          [0.001, 0.001],
          [0.052 * k, 0.004],
          [0.068 * k, 0.05],
          [0.068 * k, 0.14],
          [0.052 * k, 0.27],
          [0.03 * k, 0.41],
          [0.0165, 0.5],
          [0.0155, 0.59],
          [0.022, 0.625],
          [0.034, 0.64],
          [0.03, 0.66],
          [0.001, 0.665],
        ].map(([r, y]) => [r, y * k]),
        16,
      );
      g.mat(K.paint, 0xc4341f, 0.45);
      for (const y of [0.1, 0.22]) {
        const r = (y < 0.15 ? 0.0685 : 0.0585) * k;
        g.lathe(
          0,
          0,
          [
            [r, y * k - 0.012],
            [r + 0.0014, y * k - 0.01],
            [r + 0.0014, y * k + 0.01],
            [r, y * k + 0.012],
          ],
          16,
        );
      }
      g.pop();
    }
    /* the stone ring, the log with handles, square weights nobody has ever weighed */ g.mat(K.stone, 0x8a8378, 0.85);
    {
      const P = [];
      for (let i = 0; i <= 25; i++) {
        const a = (i / 24) * TAU;
        P.push([4.42 + Math.cos(a) * 0.235, 0.32 + Math.sin(a) * 0.235, -6.28 + 0.05 * Math.sin(a)]);
      }
      g.tube(P, 0.085, 12);
    }
    g.push();
    g.sub(1.75, 0.02, -5.72, 0.05);
    wood(0x7a5230);
    g.tube(
      [
        [-0.62, 0.15, 0],
        [0.62, 0.15, 0],
      ],
      0.135,
      14,
    );
    cap(g, 0.62, 0.15, 0, 0.135, 14, 0, 1);
    cap(g, -0.62, 0.15, 0, 0.135, 14, 0, -1);
    g.mat(K.metal, 0x3a4246, 0.5, 0.6);
    for (const s of [-1, 1]) {
      g.tube(
        [
          [s * 0.26, 0.27, -0.055],
          [s * 0.26, 0.355, -0.055],
          [s * 0.26, 0.355, 0.055],
          [s * 0.26, 0.27, 0.055],
        ],
        0.013,
        6,
      );
      const Q = [];
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * TAU;
        Q.push([s * 0.5, 0.15 + Math.cos(a) * 0.138, Math.sin(a) * 0.138]);
      }
      g.tube(Q, 0.01, 5);
    }
    g.pop();
    for (const [x, z, a, k] of [
      [2.8, -5.75, 0.3, 1],
      [3.16, -5.9, -0.2, 1.15],
      [3.02, -5.52, 0.7, 0.8],
    ]) {
      g.push();
      g.sub(x, 0.02, z, a);
      g.mat(K.stone, 0x9a9184, 0.85);
      g.box(-0.13 * k, 0, -0.1 * k, 0.13 * k, 0.2 * k, 0.1 * k, 'd');
      g.mat(K.metal, 0x3a4246, 0.5, 0.6);
      g.tube(
        [
          [-0.07 * k, 0.19 * k, 0],
          [-0.07 * k, 0.29 * k, 0],
          [0.07 * k, 0.29 * k, 0],
          [0.07 * k, 0.19 * k, 0],
        ],
        0.012,
        6,
      );
      g.pop();
    }
    /* PIPES: two heights to pull up on, two rails to dip between, set in buckets of cement. Red and yellow, as if somebody had had a plan */ const post =
      (x, z, h, c) => {
        g.mat(K.paint, c, 0.4, 0.2);
        g.cyl(x, 0, z, 0.03, h, 0.03, 9);
        g.mat(K.concrete, 0xaaa498, 0.9);
        g.cyl(x, 0, z, 0.125, 0.055, 0.1, 12);
        g.disc(x, 0.055, z, 0.1, 12);
      };
    post(1.02, -3.05, 2.235, 0xc4341f);
    post(2.38, -3.05, 2.235, 0xc4341f);
    post(3.44, -3.05, 1.6, 0xf0b429);
    galv(0xb4babd);
    rod(g, [0.98, 2.2, -3.05], [2.42, 2.2, -3.05], 0.0165, 9);
    rod(g, [2.34, 1.56, -3.05], [3.48, 1.56, -3.05], 0.0165, 9);
    for (const z of [-4.05, -4.62]) {
      for (const x of [3.12, 4.46]) post(x, z, 1.185, 0x2f6fa8);
      galv(0xb4babd);
      rod(g, [3.0, 1.2, z], [4.58, 1.2, z], 0.021, 9);
    }
    /* the bench of planks, two forks to lay the bar on */ wood(0x7a5230);
    for (const x of [-0.1, 0.02]) g.box(1.45 + x - 0.045 + 0.04, 0.415, -5.22, 1.45 + x + 0.055 + 0.04, 0.46, -4.1);
    for (const z of [-5.1, -4.24]) {
      g.box(1.27, 0.02, z - 0.035, 1.33, 0.415, z + 0.035);
      g.box(1.57, 0.02, z - 0.035, 1.63, 0.415, z + 0.035);
      g.box(1.27, 0.345, z - 0.03, 1.63, 0.415, z + 0.03);
    }
    g.mat(K.paint, 0x23282a, 0.5, 0.4);
    for (const s of [-1, 1]) {
      const x = 1.45 + s * 0.5;
      g.cyl(x, 0.02, -5.02, 0.022, 1.02, 0.022, 8);
      g.box(x - 0.18, 0.015, -5.05, x + 0.18, 0.04, -4.99);
      g.box(x - 0.02, 0.015, -5.25, x + 0.02, 0.04, -4.79);
      g.tube(
        [
          [x, 1.0, -5.02],
          [x, 1.03, -4.97],
          [x, 1.1, -4.95],
        ],
        0.012,
        6,
      );
      g.tube(
        [
          [x, 1.0, -5.02],
          [x, 1.03, -5.07],
          [x, 1.12, -5.09],
        ],
        0.012,
        6,
      );
    }
    /* the frame of the sack; the sack itself swings, so it is not built here */ for (const [x, z] of [
      [4.72, -2.25],
      [4.72, -0.88],
    ]) {
      g.mat(K.paint, 0x2b3134, 0.5, 0.4);
      g.cyl(x, 0, z, 0.04, 2.45, 0.036, 9);
      g.mat(K.concrete, 0xaaa498, 0.9);
      g.cyl(x, 0, z, 0.16, 0.07, 0.13, 12);
      g.disc(x, 0.07, z, 0.13, 12);
    }
    g.mat(K.paint, 0x2b3134, 0.5, 0.4);
    rod(g, [4.72, 2.42, -2.3], [4.72, 2.42, -0.83], 0.036, 8);
    rod(g, [4.76, 2.42, -1.55], [3.98, 2.42, -1.55], 0.036, 8);
    rod(g, [4.72, 1.75, -1.55], [4.15, 2.4, -1.55], 0.02, 6);
    rod(g, [4.72, 2.42, -1.55], [4.72, 0, -1.55], 0.036, 8);
    g.mat(K.metal, 0x8a8f94, 0.4, 0.7);
    {
      const P = [];
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * TAU;
        P.push([4.02, 2.355 + Math.cos(a) * 0.026, -1.55 + Math.sin(a) * 0.026]);
      }
      g.tube(P, 0.006, 5);
    }
    /* two skipping mats: door mats from an office, a line of chalk; the smaller one belongs to Rinku */ g.mat(K.rubber, 0x2a3a34, 0.9);
    g.box(1.74, 0.01, -1.65, 2.96, 0.024, -0.35, 'd');
    g.box(0.54, 0.01, -1.55, 1.56, 0.022, -0.45, 'd');
    g.mat(K.plain, 0xe8e6dc, 0.9);
    for (const x of [1.8, 2.88]) g.box(x, 0.0242, -1.58, x + 0.02, 0.0246, -0.42, 'dlrfb');
    /* a mirror, cracked in 1974, still working */ wood(0x4a2c18);
    g.box(-4.8, 0.55, -2.95, -4.755, 1.95, -2.05);
    g.mat(K.metal, 0xdfe8ec, 0.05, 1);
    g.box(-4.755, 0.61, -2.89, -4.748, 1.89, -2.11, 'dtlb');
    g.mat(K.plain, 0x4a5a60, 0.6);
    for (const [a, b] of [
      [
        [1.55, -2.11],
        [1.3, -2.45],
      ],
      [
        [1.3, -2.45],
        [1.38, -2.89],
      ],
      [
        [1.3, -2.45],
        [0.61, -2.6],
      ],
    ])
      g.tube(
        [
          [-4.7475, a[0], a[1]],
          [-4.7475, b[0], b[1]],
        ],
        0.0022,
        3,
      );
    /* milk on the bench by the gate: a churn, brass tumblers, a jar of almonds; clothes on pegs */ wood(0x7a5230);
    g.box(-4.62, 0.4, -1.42, -3.3, 0.45, -1.0);
    for (const x of [-4.5, -3.42]) for (const z of [-1.36, -1.06]) g.box(x - 0.025, 0, z - 0.025, x + 0.025, 0.4, z + 0.025);
    g.mat(K.galv, 0xd4dadc, 0.22, 0.85);
    g.lathe(
      -4.32,
      -1.22,
      [
        [0.12, 0.455],
        [0.155, 0.47],
        [0.16, 0.72],
        [0.105, 0.79],
        [0.1, 0.86],
        [0.125, 0.875],
        [0.12, 0.885],
        [0.095, 0.87],
      ],
      18,
    );
    g.lathe(
      -4.32,
      -1.22,
      [
        [0.11, 0.872],
        [0.105, 0.895],
        [0.03, 0.905],
        [0.025, 0.93],
        [0.001, 0.935],
      ],
      14,
    );
    g.tube(
      [
        [-4.48, 0.74, -1.22],
        [-4.55, 0.8, -1.22],
        [-4.48, 0.84, -1.22],
      ],
      0.008,
      5,
    );
    for (let i = 0; i < 6; i++) {
      const x = -3.98 + (i % 3) * 0.115,
        z = -1.29 + ((i / 3) | 0) * 0.13;
      g.mat(K.brass, 0xffffff, 0.24, 0.85);
      g.lathe(
        x,
        z,
        [
          [0.001, 0.452],
          [0.028, 0.452],
          [0.036, 0.545],
          [0.038, 0.55],
          [0.034, 0.545],
          [0.027, 0.46],
        ],
        12,
      );
      g.mat(K.plain, 0xfaf6ea, 0.3);
      g.disc(x, 0.528, z, 0.033, 12);
    }
    g.mat(K.plain, 0xc8d8d0, 0.1, 0);
    g.lathe(
      -3.52,
      -1.22,
      [
        [0.058, 0.452],
        [0.06, 0.6],
        [0.05, 0.63],
        [0.05, 0.65],
      ],
      14,
    );
    g.mat(K.timber, 0xa8713c, 0.7);
    g.lathe(
      -3.52,
      -1.22,
      [
        [0.05, 0.455],
        [0.056, 0.458],
        [0.056, 0.56],
        [0.001, 0.575],
      ],
      12,
    );
    g.mat(K.paint, 0xc4341f, 0.4);
    g.lathe(
      -3.52,
      -1.22,
      [
        [0.054, 0.645],
        [0.054, 0.675],
        [0.001, 0.68],
      ],
      14,
    );
    wood(0x5a3820);
    g.box(-4.8, 1.72, -4.6, -4.765, 1.8, -3.4);
    for (let i = 0; i < 5; i++) {
      const z = -4.48 + i * 0.24;
      g.mat(K.metal, 0x8a8f94, 0.4, 0.7);
      g.tube(
        [
          [-4.765, 1.76, z],
          [-4.69, 1.755, z],
          [-4.675, 1.79, z],
        ],
        0.006,
        5,
      );
      if (i === 3) continue;
      g.mat(K.cotton, [0xe8e2d2, 0xc4341f, 0x8fb0c8, 0, 0xf0b429][i], 0.85, 0, LITB);
      g.sheet(
        6,
        9,
        (u, v) => [
          -4.725 + 0.03 * Math.sin(u * 9 + i) * (0.4 + v) + 0.02 * v,
          1.765 - v * (0.5 + 0.08 * (i % 2)),
          z + (u - 0.5) * (0.07 + 0.11 * v),
        ],
        (u, v) => [u * 0.3, v * 0.6],
        { back: true },
      );
    }
    /* the hand pump, its puddle, a bucket */ g.mat(K.paint, 0x1f5a3a, 0.4, 0.4);
    g.cyl(4.42, 0, -0.45, 0.055, 0.78, 0.055, 10);
    g.lathe(
      4.42,
      -0.45,
      [
        [0.055, 0.74],
        [0.085, 0.76],
        [0.085, 0.92],
        [0.06, 0.95],
        [0.02, 0.97],
      ],
      12,
    );
    g.tube(
      [
        [4.42, 0.84, -0.4],
        [4.42, 0.85, -0.22],
        [4.42, 0.78, -0.17],
        [4.42, 0.7, -0.17],
      ],
      0.026,
      8,
    );
    tilt(g, 4.42, 0.95, -0.45, 0.55, 0, 0, g => {
      g.tube(
        [
          [0, 0.02, 0.06],
          [0, 0.06, -0.32],
          [0, 0.02, -0.62],
        ],
        0.015,
        6,
      );
    });
    g.mat(K.plain, 0x3a3f42, 0.08);
    g.disc(4.42, 0.0125, -0.12, 0.3, 18);
    g.mat(K.galv, 0xaab2b6, 0.35, 0.7);
    g.lathe(
      4.05,
      -0.28,
      [
        [0.105, 0.012],
        [0.14, 0.27],
        [0.148, 0.272],
        [0.134, 0.268],
        [0.1, 0.03],
        [0.001, 0.03],
      ],
      16,
    );
  }
  function nameWall(k, w, h) {
    k.fillStyle = '#f4ecd8';
    k.fillRect(0, 0, w, h);
    k.strokeStyle = '#a8321f';
    k.lineWidth = 9;
    k.strokeRect(12, 12, w - 24, h - 24);
    k.lineWidth = 3;
    k.strokeRect(27, 27, w - 54, h - 54);
    letter(k, 'कणखर व्यायामशाळा', w * 0.5, h * 0.33, h * 0.36, { f: YO, wt: 400, c: '#a8321f', sh: '#f0c060', max: w * 0.84 });
    letter(k, 'KANKHAR VYAYAMSHALA', w * 0.5, h * 0.62, h * 0.165, { c: '#1f4a34', max: w * 0.8 });
    letter(k, 'Akhara since 1931.  Gym since Tuesday.', w * 0.5, h * 0.82, h * 0.11, { c: '#5a4030', max: w * 0.8 });
    worn(k, w, h, 91, 0.8);
  }
  function rules(k, w, h) {
    k.fillStyle = '#17324a';
    k.fillRect(0, 0, w, h);
    k.strokeStyle = '#ffd23c';
    k.lineWidth = 7;
    k.strokeRect(11, 11, w - 22, h - 22);
    letter(k, 'नियम', w * 0.5, h * 0.145, h * 0.13, { f: YO, wt: 400, c: '#ffd23c' });
    [
      '1. Salute the earth first',
      '2. Put it back where it was',
      '3. Nobody laughs at a beginner',
      '4. Rest is also training',
      '5. Milk is not free. Smiles are',
    ].forEach((t, i) => letter(k, t, w * 0.08, h * (0.3 + i * 0.138), h * 0.08, { al: 'left', c: '#fff3d6', max: w * 0.85 }));
    worn(k, w, h, 93, 0.5);
  }
  add('akhara', -1092.6, -2428.7, 2.796, {
    build: buildAkhara,
    r: 180,
    lamp: [[-5.35, 0.75, 2.3, 4]],
    light: [
      [2.0, -4.9, 0.9, 8, 1],
      [-4.2, -6.2, 0.35, 3, 0],
    ],
    glow: [
      [2.0, 2.27, -5.47, 0.55, 0.75, 0.92, 1.05],
      [-4.2, 1.2, -6.62, 0.26, 1.5, 0.8, 0.3],
    ],
    solid: [
      [-2.2, -4.1, 2.35, 2.25, 0.045],
      [-2.2, -6.47, 2.59, 0.12, 0.118],
      [-2.2, -1.73, 2.59, 0.12, 0.118],
      [-4.67, -4.1, 0.12, 2.25, 0.118],
      [0.27, -4.1, 0.12, 2.25, 0.118],
      [0, -6.9, 5, 0.11, 2.8],
      [-4.9, -3.7, 0.11, 3.1, 2.1],
      [4.9, -4.7, 0.11, 2.1, 2.1],
      [4.9, -1.33, 0.11, 1.13, 1.05],
      [-4.05, -0.48, 0.87, 0.11, 1.05, 0.146],
      [-3.75, -5.35, 0.1, 0.1, 2.66],
      [0.42, -4.92, 0.07, 0.07, 2.4],
      [2.65, -4.92, 0.07, 0.07, 2.4],
      [4.7, -4.92, 0.07, 0.07, 2.4],
      [2.05, -6.52, 1.15, 0.2, 1.3],
      [3.54, -6.3, 0.2, 0.4, 0.7],
      [4.42, -6.28, 0.33, 0.12, 0.65],
      [1.75, -5.72, 0.62, 0.15, 0.3],
      [1.02, -3.05, 0.06, 0.06, 2.2],
      [2.38, -3.05, 0.06, 0.06, 2.2],
      [3.44, -3.05, 0.06, 0.06, 1.6],
      [3.12, -4.33, 0.06, 0.34, 1.2],
      [4.46, -4.33, 0.06, 0.34, 1.2],
      [1.45, -4.66, 0.19, 0.56, 0.46],
      [0.95, -5.02, 0.05, 0.05, 1.1],
      [1.95, -5.02, 0.05, 0.05, 1.1],
      [4.72, -1.55, 0.07, 0.74, 2.45],
      [-3.96, -1.21, 0.66, 0.21, 0.45],
      [4.42, -0.45, 0.09, 0.09, 0.95],
    ],
    boards: [
      { x: -1.55, y: 2.02, z: -6.788, w: 3.5, h: 1.02, cell: [0, 0, 1024, 298], draw: nameWall },
      { x: 4.02, y: 1.66, z: -6.788, w: 1.15, h: 0.92, cell: [0, 298, 560, 448], draw: rules },
    ],
  });
}
