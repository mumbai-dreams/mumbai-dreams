/* ============================================================
   13f  WHAT A SELLER SITS BEHIND: wares spread on a cloth, stands, stoves and the loaded handcart. Origin = the seller's feet, z towards the customer
   ============================================================ */
{
  const base = defineThings;
  defineThings = function () {
    base();
    const cloth = (g, x0, z0, x1, z1, n = 'jute', c = 0xffffff) => {
      g.st(n, c, 0.95);
      g.box(x0, 0, z0, x1, 0.008, z1, 'd');
    };
    const pile = (g, x, y, z, r, h, n, c, ball, k = 1) => {
      /* a heap of round things: a dome with the top layers modelled one by one */ g.st(n, c, 0.55);
      heap(g, x, y, z, r, h * 0.86, 12);
      if (g.dl > 1) return;
      const N = Math.round((g.dl ? 9 : 22) * k);
      for (let i = 0; i < N; i++) {
        const a = i * 2.4,
          q = Math.sqrt((i + 0.4) / N),
          rr = r * 0.93 * q,
          yy = y + h * 0.86 * Math.sqrt(Math.max(0, 1 - q * q)) - ball * 0.35;
        g.dome(x + Math.sin(a) * rr, yy, z + Math.cos(a) * rr, ball, ball * 1.5, g.dl ? 6 : 8, g.dl ? 2 : 4);
      }
    };
    const wheel = (g, x, y, z, r, n = 10) => {
      /* spoked, turning about x */ const P = [];
      for (let i = 0; i <= 20; i++) {
        const a = (i / 20) * TAU;
        P.push([x, y + Math.cos(a) * r, z + Math.sin(a) * r]);
      }
      g.tube(P, 0.022, 5);
      if (g.dl > 1) return;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        g.tube(
          [
            [x, y, z],
            [x, y + Math.cos(a) * r, z + Math.sin(a) * r],
          ],
          0.01,
          4,
        );
      }
      g.tube(
        [
          [x - 0.05, y, z],
          [x + 0.05, y, z],
        ],
        0.035,
        6,
      );
    };
    const legs = (g, x0, z0, x1, z1, y, w = 0.045) => {
      for (const x of [x0, x1]) for (const z of [z0, z1]) g.box(x - w / 2, 0, z - w / 2, x + w / 2, y, z + w / 2, 'td');
    };
    /* garlands: baskets of loose flowers in front, finished strings on a rail behind */
    thing('flowbed', GROUND, 0, g => {
      cloth(g, -0.8, 0.3, 0.8, 0.98);
      const F = [
        ['marigold', 0xffffff],
        ['marigold', 0xf6c83a],
        ['jasmine', 0xffffff],
        ['marigold', 0xc22a3a],
      ];
      F.forEach(([n, c], i) => {
        const x = -0.56 + i * 0.375;
        basket(g, x, 0.008, 0.62, 0.13, 0.175, 0.1, 0xe0bc80);
        g.st(n, c, 0.85);
        heap(g, x, 0.1, 0.62, 0.16, 0.085, 14);
      });
      g.st('bamboo', 0xb88a50, 0.7);
      for (const x of [-0.72, 0.72]) {
        g.tube(
          [
            [x, 0, -0.42],
            [x, 1.3, -0.42],
          ],
          0.016,
          6,
        );
        g.tube(
          [
            [x, 0, -0.72],
            [x, 0.8, -0.43],
          ],
          0.012,
          5,
        );
      }
      g.tube(
        [
          [-0.8, 1.28, -0.42],
          [0.8, 1.28, -0.42],
        ],
        0.013,
        6,
      );
      for (let i = 0; i < (g.dl > 1 ? 6 : 13); i++) {
        const n = g.dl > 1 ? 6 : 13,
          x = -0.64 + (i * 1.28) / (n - 1),
          l = 0.52 + 0.14 * hash(i * 3),
          q = i % 4;
        g.st(q === 2 ? 'jasmine' : 'marigold', q === 1 ? 0xf6c83a : q === 3 ? 0xc22a3a : 0xffffff, 0.85);
        g.tube(
          [
            [x - 0.012, 1.29, -0.42],
            [x - 0.03, 1.29 - l * 0.6, -0.405],
            [x, 1.29 - l, -0.4],
            [x + 0.03, 1.29 - l * 0.6, -0.405],
            [x + 0.012, 1.29, -0.42],
          ],
          0.021,
          6,
        );
      }
    });
    /* shoe-shine: the box with its foot rest, tins and brushes, and a low stool for the customer */
    thing('shoebox', GROUND, 0, g => {
      g.st('wood', 0x9a6a40, 0.6);
      g.rbox(-0.19, 0, 0.3, 0.19, 0.22, 0.54, 0.008);
      g.rbox(-0.05, 0.22, 0.33, 0.05, 0.3, 0.51, 0.008);
      g.st('leather', 0x3a2418, 0.6);
      g.rbox(-0.045, 0.3, 0.31, 0.045, 0.318, 0.53, 0.004);
      g.st('steel', 0xc9a23a, 0.3, 1);
      for (const x of [-0.17, 0.17])
        g.tube(
          [
            [x, 0.2, 0.545],
            [x, 0.1, 0.552],
          ],
          0.006,
          4,
        );
      for (const [x, c] of [
        [-0.15, 0x141414],
        [-0.09, 0x5a2a18],
        [0.1, 0x8a1f1a],
      ]) {
        g.st('paint', c, 0.3);
        g.cyl(x, 0.22, 0.36, 0.03, 0.245, 0.03, 12);
      }
      g.st('wood', 0xb07a48, 0.5);
      g.rbox(0.08, 0.222, 0.45, 0.17, 0.245, 0.5, 0.005);
      g.st('hair', 0x241a14, 0.95);
      g.box(0.085, 0.245, 0.455, 0.165, 0.262, 0.495);
      g.st('wood', 0x7d5c3e, 0.7);
      g.rbox(-0.17, 0.3, 0.98, 0.17, 0.335, 1.26, 0.006);
      legs(g, -0.14, 1.01, 0.14, 1.23, 0.3, 0.035);
      g.st('jute', 0xffffff, 0.9);
      g.box(-0.42, 0, -0.34, 0.42, 0.01, 0.16, 'd');
    });
    /* newspapers and magazines in rows, stones on top against the breeze */
    thing('newsbed', GROUND, 0, g => {
      cloth(g, -0.95, 0.32, 0.95, 1.22, 'cotton', 0x3a6aa0);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 6; i++) {
          const h = hash(i * 7 + j * 31),
            x = -0.78 + i * 0.312,
            z = 0.46 + j * 0.285,
            y = 0.012 + (j === 0 ? 0.05 + 0.1 * h : 0.008 + 0.02 * h);
          g.push();
          g.at(x, 0, z, (h - 0.5) * 0.14);
          g.st(
            (i + j) % 3 ? 'news' : 'print',
            (i + j) % 3 ? [0xffffff, 0xf4e6da, 0xffffff][i % 3] : [0xd8503a, 0x4a8ab8, 0xe0b23a, 0x6aa05a][(i + j * 2) % 4],
            0.8,
          );
          g.rbox(-0.135, 0.008, -0.12, 0.135, y, 0.12, 0.002);
          if (j < 2 && i % 2 === 0) {
            g.st('rubble', 0xb8b0a4, 0.9);
            g.dome(0.03, y, 0.02, 0.032, 0.03, 7, 3);
          }
          g.pop();
        }
    });
    /* vegetables heaped on sacking, with a hand balance */
    thing('vegbed', GROUND, 0, g => {
      cloth(g, -0.95, 0.32, 0.95, 1.2);
      const V = [
        ['coconut', 0xd2301e, 0.03],
        ['coconut', 0xb8607a, 0.034],
        ['coconut', 0x4a2350, 0.036],
        ['coconut', 0xd8b83a, 0.024],
        ['coconut', 0xe8e2cc, 0.055],
        ['coconut', 0x6a9a3a, 0.03],
        ['coconut', 0xc8a878, 0.036],
        ['coconut', 0x8ab04a, 0.026],
      ];
      V.forEach(([n, c, b], i) => pile(g, -0.7 + (i % 4) * 0.465, 0.008, 0.52 + (i >> 2) * 0.42, 0.165, 0.115, n, c, b));
      g.st('coconut', 0x3f7a2c, 0.7);
      for (let i = 0; i < (g.dl > 1 ? 4 : 12); i++) {
        g.tilt(PI / 2 - 0.2, (hash(i) - 0.5) * 0.7 + PI / 2, 0, 0.955 + 0.02 * (i % 3), 0.03 + 0.016 * (i >> 2), 0.42 + (i % 4) * 0.19);
        g.ell(
          [
            [-0.13, 0.01, 0.01, 0],
            [-0.02, 0.026, 0.016, 0],
            [0.1, 0.06, 0.02, 0],
            [0.15, 0.012, 0.006, 0],
          ],
          7,
        );
        g.flat();
      }
      g.st('steel', 0x9a9ea0, 0.4, 1);
      for (const s of [-1, 1]) {
        g.lathe(
          s * 0.17,
          0.3,
          [
            [0.001, 0.075],
            [0.075, 0.082],
            [0.088, 0.1],
          ],
          14,
        );
        for (let q = 0; q < 3; q++) {
          const a = (q / 3) * TAU;
          g.tube(
            [
              [s * 0.17 + Math.sin(a) * 0.085, 0.1, 0.3 + Math.cos(a) * 0.085],
              [s * 0.17, 0.3, 0.3],
            ],
            0.0018,
            3,
          );
        }
      }
      g.tube(
        [
          [-0.18, 0.305, 0.3],
          [0.18, 0.305, 0.3],
        ],
        0.006,
        5,
      );
    });
    /* the morning's catch on a wet board */
    thing('fishbed', GROUND, 0, g => {
      g.st('wood', 0x8a7458, 0.5);
      g.rbox(-0.62, 0.2, 0.34, 0.62, 0.235, 0.92, 0.006);
      for (const x of [-0.45, 0.45]) g.rbox(x - 0.15, 0, 0.42, x + 0.15, 0.2, 0.84, 0.006);
      g.st('fish', 0xffffff, 0.18);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < (g.dl > 1 ? 5 : 11); i++) {
          const n = g.dl > 1 ? 5 : 11,
            h = hash(i * 5 + j * 17),
            k = j === 2 ? 0.8 : 1.15;
          g.tilt(PI / 2, (h - 0.5) * 0.24, 0, -0.54 + (i * 1.08) / (n - 1), 0.25, 0.44 + j * 0.19);
          g.st('fish', [0xffffff, 0xe8d8d0, 0xd4e2ea][j], 0.18);
          g.ell(
            [
              [-0.1 * k, 0.004, 0.004, 0],
              [-0.05 * k, 0.026 * k, 0.014, 0],
              [0.01, 0.03 * k, 0.016, 0],
              [0.07 * k, 0.011, 0.006, 0],
              [0.1 * k, 0.026 * k, 0.003, 0],
            ],
            7,
          );
          g.flat();
        }
      g.st('steel', 0xb0b4b6, 0.3, 1);
      lathe2(
        g,
        0.86,
        0.55,
        [
          [0.001, 0.01],
          [0.17, 0.012],
          [0.23, 0.13],
        ],
        16,
      );
      g.st('fish', 0xdfe8ec, 0.2);
      heap(g, 0.86, 0.07, 0.55, 0.19, 0.08);
    });
    /* corn roasted over coals */
    thing('cornfire', GROUND, 0, g => {
      g.st('steel', 0x4a4644, 0.7, 1);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        g.tube(
          [
            [Math.sin(a) * 0.17, 0, 0.48 + Math.cos(a) * 0.17],
            [Math.sin(a) * 0.13, 0.27, 0.48 + Math.cos(a) * 0.13],
          ],
          0.012,
          5,
        );
      }
      lathe2(
        g,
        0,
        0.48,
        [
          [0.001, 0.24],
          [0.15, 0.25],
          [0.235, 0.33],
          [0.24, 0.335],
        ],
        18,
      );
      g.st('rubble', 0x2a2422, 0.9);
      heap(g, 0, 0.29, 0.48, 0.205, 0.035);
      g.st('plain', 0xff5a14, 0.5);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          r = 0.045 * Math.sqrt(i);
        g.dome(Math.sin(a) * r, 0.312, 0.48 + Math.cos(a) * r, 0.024, 0.018, 6, 2);
      }
      g.st('corn', 0xe8c05a, 0.6);
      for (let i = 0; i < 4; i++) {
        g.tilt(PI / 2, 0.5 * i - 0.8, 0, -0.1 + i * 0.065, 0.35, 0.48);
        g.ell(
          [
            [-0.09, 0.018, 0.018, 0],
            [-0.05, 0.025, 0.025, 0],
            [0.05, 0.023, 0.023, 0],
            [0.1, 0.006, 0.006, 0],
          ],
          9,
        );
        g.flat();
      }
      basket(g, 0.52, 0, 0.5, 0.17, 0.235, 0.2, 0xd8b478);
      for (let i = 0; i < (g.dl > 1 ? 5 : 12); i++) {
        const a = i * 2.4,
          r = 0.055 * Math.sqrt(i);
        g.tilt(0.35 * Math.sin(a), a, 0.3 * Math.cos(a), 0.52 + Math.sin(a) * r, 0.2, 0.5 + Math.cos(a) * r);
        g.st('coconut', 0x8aa84a, 0.8);
        g.ell(
          [
            [-0.06, 0.026, 0.026, 0],
            [0.03, 0.032, 0.03, 0],
            [0.1, 0.02, 0.02, 0],
          ],
          8,
          false,
        );
        g.st('corn', 0xf0cc6a, 0.6);
        g.ell(
          [
            [0.07, 0.022, 0.022, 0],
            [0.13, 0.016, 0.016, 0],
            [0.155, 0.004, 0.004, 0],
          ],
          8,
        );
        g.flat();
      }
      g.st('steel', 0xc0c4c6, 0.3, 1);
      lathe2(
        g,
        -0.34,
        0.46,
        [
          [0.001, 0.005],
          [0.055, 0.008],
          [0.075, 0.05],
        ],
        12,
      );
      g.st('coconut', 0xe0d040, 0.5);
      g.dome(-0.34, 0.02, 0.46, 0.035, 0.05, 8, 3);
    });
    /* bhel puri: a cane stand with a wide tray of puffed rice and the tins around it */
    thing('bhelstand', GROUND, 0, g => {
      g.st('cane', 0xffffff, 0.8);
      g.lathe(
        0,
        0.52,
        [
          [0.25, 0],
          [0.115, 0.38],
          [0.29, 0.78],
        ],
        16,
      );
      g.st('bamboo', 0xb88a50, 0.7);
      for (const [r, y] of [
        [0.25, 0.01],
        [0.115, 0.38],
        [0.29, 0.78],
      ])
        g.tube(
          ring3(r, 16, y).map(p => [p[0], p[1], p[2] + 0.52]),
          0.012,
          5,
        );
      g.st('steel', 0xc4c8ca, 0.3, 1);
      lathe2(
        g,
        0,
        0.52,
        [
          [0.001, 0.785],
          [0.42, 0.79],
          [0.455, 0.835],
        ],
        26,
      );
      g.st('nuts', 0xf2dfb4, 0.85);
      heap(g, 0, 0.8, 0.56, 0.27, 0.2, 18);
      for (let i = 0; i < 7; i++) {
        const a = PI + (i - 3) * 0.42,
          x = Math.sin(a) * 0.345,
          z = 0.52 + Math.cos(a) * 0.345;
        g.st('steel', 0xd2d6d8, 0.25, 1);
        g.lathe(
          x,
          z,
          [
            [0.045, 0.8],
            [0.05, 0.9],
            [0.052, 0.9],
            [0.046, 0.885],
            [0.001, 0.885],
          ],
          10,
        );
        g.st('coconut', [0x5a7a2a, 0x7a2a1a, 0xd8b04a, 0xc83a22, 0xb87a9a, 0x3a5a22, 0xe8dcb0][i], 0.6);
        g.disc(x, 0.888, z, 0.044, 10);
      }
      g.st('coconut', 0xcc3a22, 0.4);
      for (let i = 0; i < 5; i++) g.dome(0.3 + 0.03 * (i % 2), 0.8, 0.62 + i * 0.034 - 0.06, 0.028, 0.046, 7, 3);
      g.st('news', 0xffffff, 0.85);
      for (let i = 0; i < 6; i++) {
        g.tilt(PI / 2 - 0.1, 0.2, 0, -0.33, 0.815 + i * 0.012, 0.6);
        g.lathe(
          0,
          0,
          [
            [0.003, -0.07],
            [0.03, 0.07],
          ],
          7,
        );
        g.flat();
      }
    });
    /* vada pav: steel counter, a deep pan of oil, a hill of vadas, soft buns, and a striped awning on four poles */
    thing('vadastall', GROUND, 0, g => {
      const x0 = -0.85,
        x1 = 0.85,
        z0 = 0.34,
        z1 = 0.98,
        H = 0.86;
      g.st('paint', 0xb4281e, 0.45);
      g.box(x0, 0.16, z0, x1, H - 0.03, z1, 'td');
      g.st('paint', 0xf0c23a, 0.45);
      g.box(x0 - 0.004, 0.56, z1 - 0.02, x1 + 0.004, 0.66, z1 + 0.005, 'btd');
      g.st('steel', 0xc8ccce, 0.3, 1);
      g.rbox(x0 - 0.04, H - 0.03, z0 - 0.04, x1 + 0.04, H, z1 + 0.04, 0.006);
      g.st('steel', 0x6a6e70, 0.5, 1);
      legs(g, x0 + 0.03, z0 + 0.03, x1 - 0.03, z1 - 0.03, 0.16, 0.05);
      g.st('steel', 0x3a3836, 0.6, 1);
      g.lathe(
        -0.46,
        0.62,
        [
          [0.13, H],
          [0.13, H + 0.1],
        ],
        12,
      );
      lathe2(
        g,
        -0.46,
        0.62,
        [
          [0.001, H + 0.1],
          [0.13, H + 0.13],
          [0.225, H + 0.235],
          [0.235, H + 0.238],
        ],
        20,
      );
      g.st('plain', 0x9a5a18, 0.08);
      g.disc(-0.46, H + 0.185, 0.62, 0.188, g.sg(18));
      g.st('bread', 0xd88a34, 0.7);
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
          r = 0.055 * Math.sqrt(i);
        g.dome(-0.46 + Math.sin(a) * r, H + 0.172, 0.62 + Math.cos(a) * r, 0.034, 0.036, 8, 3);
      }
      g.st('steel', 0xd0d4d6, 0.28, 1);
      g.rbox(-0.12, H, 0.46, 0.36, H + 0.02, 0.86, 0.004);
      g.st('bread', 0xd08030, 0.75);
      let q = 0;
      for (let k = 0; k < (g.dl > 1 ? 2 : 4); k++)
        for (let i = 0; i < 6 - k; i++)
          for (let j = 0; j < 5 - k; j++) {
            if (g.dl > 1 && (i + j) & 1) continue;
            q++;
            g.dome(
              -0.075 + (i + k * 0.5) * 0.074,
              H + 0.012 + k * 0.05,
              0.5 + (j + k * 0.5) * 0.074,
              0.038,
              0.06,
              g.dl ? 6 : 8,
              g.dl ? 2 : 3,
            );
          }
      g.st('bread', 0xf4d9a8, 0.8);
      for (let k = 0; k < 3; k++)
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 4; j++) {
            if (g.dl > 1 && k < 2 && i === 1) continue;
            g.rbox(
              0.46 + i * 0.115,
              H + 0.002 + k * 0.062,
              0.44 + j * 0.115,
              0.57 + i * 0.115,
              H + 0.06 + k * 0.062,
              0.55 + j * 0.115,
              0.018,
            );
          }
      for (const [x, c] of [
        [-0.79, 0x4a7a2a],
        [-0.69, 0x8a3418],
      ]) {
        g.st('steel', 0xc8ccce, 0.3, 1);
        g.lathe(
          x,
          0.9,
          [
            [0.045, H],
            [0.05, H + 0.07],
            [0.001, H + 0.06],
          ],
          10,
        );
        g.st('plain', c, 0.3);
        g.disc(x, H + 0.062, 0.9, 0.045, 10);
      }
      g.st('steel', 0x8a8e90, 0.4, 1);
      for (const x of [x0 - 0.02, x1 + 0.02]) {
        g.tube(
          [
            [x, 0, z1 + 0.1],
            [x, 2.02, z1 + 0.1],
          ],
          0.016,
          6,
        );
        g.tube(
          [
            [x, 0, -0.5],
            [x, 2.22, -0.5],
          ],
          0.016,
          6,
        );
      }
      const S = g.dl > 1 ? 4 : 12;
      for (let i = 0; i < S; i++) {
        const a = lerp(x0 - 0.14, x1 + 0.14, i / S),
          b = lerp(x0 - 0.14, x1 + 0.14, (i + 1) / S),
          A = z => lerp(2.24, 2.02, (z + 0.5) / 1.6) + 0.0;
        g.st('cotton', i & 1 ? 0xf2ece0 : 0x2a6aa8, 0.85);
        g.quad([a, A(1.28), 1.28], [b, A(1.28), 1.28], [b, A(-0.6), -0.6], [a, A(-0.6), -0.6]);
        g.quad([b, A(1.28) - 0.01, 1.28], [a, A(1.28) - 0.01, 1.28], [a, A(-0.6) - 0.01, -0.6], [b, A(-0.6) - 0.01, -0.6]);
        g.quad([a, A(1.28) - 0.17, 1.29], [b, A(1.28) - 0.17, 1.29], [b, A(1.28), 1.28], [a, A(1.28), 1.28]);
        g.quad([b, A(1.28) - 0.17, 1.285], [a, A(1.28) - 0.17, 1.285], [a, A(1.28), 1.275], [b, A(1.28), 1.275]);
      }
    });
    /* tender coconuts on a four-wheeled barrow */
    thing('cococart', GROUND, 0, g => {
      g.st('wood', 0xa58055, 0.75);
      g.rbox(-0.92, 0.72, 0.36, 0.92, 0.77, 1.26, 0.006);
      for (const z of [0.36, 1.24]) g.box(-0.92, 0.77, z, 0.92, 0.9, z + 0.025);
      for (const x of [-0.92, 0.895]) g.box(x, 0.77, 0.36, x + 0.025, 0.9, 1.265);
      g.st('steel', 0x3a4246, 0.6, 1);
      for (const z of [0.44, 1.18])
        for (const x of [-0.62, 0.62]) {
          const P = [];
          for (let i = 0; i <= 14; i++) {
            const a = (i / 14) * TAU;
            P.push([x + Math.cos(a) * 0.32, 0.335 + Math.sin(a) * 0.32, z]);
          }
          g.tube(P, 0.02, 5);
          if (g.dl < 2)
            for (let i = 0; i < 4; i++) {
              const a = (i / 4) * PI;
              g.tube(
                [
                  [x + Math.cos(a) * 0.32, 0.335 + Math.sin(a) * 0.32, z],
                  [x - Math.cos(a) * 0.32, 0.335 - Math.sin(a) * 0.32, z],
                ],
                0.008,
                3,
              );
            }
        }
      for (const x of [-0.62, 0.62])
        g.tube(
          [
            [x, 0.335, 0.42],
            [x, 0.335, 1.2],
          ],
          0.018,
          5,
        );
      for (let k = 0; k < 3; k++) {
        const nx = 8 - k * 2,
          nz = 4 - k;
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < nz; j++) {
            if (g.dl > 1 && (i + j + k) & 1 && k < 2) continue;
            const h = hash(i * 13 + j * 7 + k * 29),
              x = (i - (nx - 1) / 2) * 0.205 + (h - 0.5) * 0.03,
              z = 0.81 + (j - (nz - 1) / 2) * 0.2,
              y = 0.86 + k * 0.145;
            g.st('coconut', [0x6f9a38, 0x86a544, 0x5c8832][Math.floor(h * 3)], 0.5);
            g.ell(
              [
                [y - 0.095, 0.03, 0.03, z],
                [y - 0.06, 0.08, 0.08, z],
                [y, 0.102, 0.102, z],
                [y + 0.065, 0.078, 0.078, z],
                [y + 0.1, 0.028, 0.028, z],
              ],
              g.dl ? 7 : 10,
              true,
              x,
            );
          }
      }
      g.st('steel', 0xb4b8ba, 0.3, 1);
      g.tilt(0, 0.5, 0, 0.8, 0.915, 0.44);
      g.box(-0.16, 0, -0.025, 0.06, 0.006, 0.035);
      g.st('wood', 0x5a3a22, 0.5);
      g.box(0.06, -0.006, -0.018, 0.17, 0.016, 0.018);
      g.flat();
    });
    /* the long two-wheeled handcart, loaded and roped. The man walks between the shafts at the origin, the bed is behind him */
    thing('handcart', GROUND, 0, g => {
      const y = 0.74,
        z0 = -3.05,
        z1 = -0.72;
      g.st('wood', 0x8a6a48, 0.8);
      for (const x of [-0.5, 0.46]) g.rbox(x, y - 0.1, z0, x + 0.05, y - 0.02, 0.28, 0.006);
      for (let i = 0; i < (g.dl > 1 ? 5 : 11); i++) {
        const n = g.dl > 1 ? 5 : 11,
          z = lerp(z0, z1 - 0.16, i / (n - 1));
        g.rbox(-0.55, y - 0.02, z, 0.56, y + 0.012, z + (g.dl > 1 ? 0.4 : 0.185), 0.004);
      }
      g.st('bamboo', 0x9a7444, 0.7);
      g.tube(
        [
          [-0.5, y - 0.05, 0.26],
          [0.51, y - 0.05, 0.26],
        ],
        0.018,
        6,
      );
      g.st('wood', 0x6a5038, 0.8);
      g.rbox(-0.62, 0.42, -1.96, 0.62, 0.5, -1.86, 0.006);
      for (const x of [-0.4, 0.4]) g.box(x - 0.03, 0.48, -1.95, x + 0.03, y - 0.08, -1.87);
      const S = [
        [-0.27, -2.72, 0],
        [0.27, -2.72, 0],
        [-0.27, -2.14, 0],
        [0.27, -2.14, 0],
        [-0.27, -1.56, 0],
        [0.27, -1.56, 0],
        [-0.2, -2.44, 1],
        [0.24, -2.36, 1],
        [0.02, -1.86, 1],
      ];
      for (const [x, z, k] of S) {
        const c = [0xffffff, 0xe8d8b8, 0xd8c8a8][Math.floor(hash(x * 9 + z * 5) * 3)];
        sack(g, x, y + 0.01 + k * 0.4, z, 0.5, 0.46, 0.52, c);
      }
      g.st('card', 0xffffff, 0.9);
      g.rbox(-0.42, y + 0.012, -1.24, -0.02, y + 0.36, -0.86, 0.006);
      g.rbox(0.02, y + 0.012, -1.22, 0.44, y + 0.3, -0.84, 0.006);
      g.rbox(-0.26, y + 0.365, -1.22, 0.22, y + 0.62, -0.88, 0.006);
      g.st('cotton', 0xb8483a, 0.9);
      g.ell(
        [
          [y + 0.8, 0.2, 0.24, -2.42],
          [y + 0.9, 0.3, 0.34, -2.42],
          [y + 1.02, 0.26, 0.28, -2.42],
          [y + 1.1, 0.08, 0.08, -2.42],
        ],
        14,
      );
      g.st('jute', 0xc9b088, 0.9);
      for (const z of [-2.66, -1.92, -1.06]) {
        const t = z < -2 ? 1.08 : z < -1.5 ? 0.92 : 0.66;
        g.tube(
          [
            [-0.56, y - 0.06, z],
            [-0.5, y + t * 0.55, z],
            [-0.24, y + t, z],
            [0.24, y + t, z],
            [0.5, y + t * 0.55, z],
            [0.56, y - 0.06, z],
          ],
          0.01,
          4,
        );
      }
    });
    thing('cwheel', GROUND, 0, g => {
      g.st('wood', 0x5a4632, 0.7);
      wheel(g, 0, 0, 0, 0.46, 12);
      g.st('steel', 0x7a7672, 0.5, 1);
      const P = [];
      for (let i = 0; i <= 20; i++) {
        const a = (i / 20) * TAU;
        P.push([0, Math.cos(a) * 0.475, Math.sin(a) * 0.475]);
      }
      g.tube(P, 0.016, 4);
    });
    /* big faded sun umbrella */
    thing('bigumb', GROUND, 0, g => {
      g.st('steel', 0x8a8e90, 0.45, 1);
      g.tube(
        [
          [0, 0, 0],
          [0, 2.42, 0],
        ],
        0.02,
        6,
      );
      const N = 8,
        R = [
          [0.02, 2.46],
          [0.55, 2.36],
          [1.05, 2.16],
          [1.28, 2.02],
        ];
      for (let i = 0; i < N; i++) {
        g.st('cotton', i & 1 ? 0xffffff : 0xf0e8d8, 0.85, 0, i & 1 ? 2 : 1);
        const a = (i / N) * TAU,
          b = ((i + 1) / N) * TAU;
        for (let k = 0; k < 3; k++) {
          const p = (r, t) => [Math.sin(t) * r[0], r[1], Math.cos(t) * r[0]];
          g.quad(p(R[k + 1], a), p(R[k + 1], b), p(R[k], b), p(R[k], a));
          const u = q => [q[0], q[1] - 0.012, q[2]];
          g.quad(u(p(R[k + 1], b)), u(p(R[k + 1], a)), u(p(R[k], a)), u(p(R[k], b)));
        }
        const d = q => [q[0] * 1.01, q[1] - 0.13, q[2] * 1.01],
          A = [Math.sin(a) * 1.28, 2.02, Math.cos(a) * 1.28],
          B = [Math.sin(b) * 1.28, 2.02, Math.cos(b) * 1.28];
        g.quad(d(A), d(B), B, A);
        g.quad(d(B), d(A), A, B);
      }
    });
  };
}
