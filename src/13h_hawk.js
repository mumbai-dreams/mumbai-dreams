/* ============================================================
   13h  MORE STREET FOOD, AND WHAT IS SOLD AT RED LIGHTS: pani puri, paan, ice gola, sugar cane juice; roses, gajra, pinwheels, books, tissues, water, umbrellas.
        Origin and axes as in 13f: the seller's feet, z towards the customer
   ============================================================ */
{
  const base = defineThings;
  defineThings = function () {
    base();
    const N = (g, a, b) => (g.dl > 1 ? b : g.dl ? Math.ceil((a + b) / 2) : a);
    /* cloth hung round a table: wavy at the hem, a lace edge */
    const skirt = (g, x0, z0, x1, z1, y0, y1, c, lace = 0xf4ead2) => {
      const P = [],
        n = N(g, 9, 3),
        side = (ax, az, bx, bz) => {
          for (let i = 0; i < n; i++) P.push([lerp(ax, bx, i / n), lerp(az, bz, i / n)]);
        };
      side(x0, z1, x1, z1);
      side(x1, z1, x1, z0);
      side(x1, z0, x0, z0);
      side(x0, z0, x0, z1);
      const m = P.length,
        cx = (x0 + x1) / 2,
        cz = (z0 + z1) / 2,
        at = (i, k) => {
          const p = P[i % m],
            w = 1 + (0.045 + 0.03 * Math.sin(i * 2.1)) * k;
          return [cx + (p[0] - cx) * w, lerp(y1, y0, k), cz + (p[1] - cz) * w];
        };
      g.st('cotton', c, 0.85);
      for (let i = 0; i < m; i++) g.quad(at(i, 1), at(i + 1, 1), at(i + 1, 0), at(i, 0));
      g.st('cotton', lace, 0.9);
      for (let i = 0; i < m; i++) {
        const a = at(i, 0.92),
          b = at(i + 1, 0.92),
          q = 1.006,
          f = p => [cx + (p[0] - cx) * q, p[1], cz + (p[2] - cz) * q],
          u = f(at(i, 1)),
          v = f(at(i + 1, 1));
        g.quad(u, v, f(b), f(a));
      }
    };
    const bowl = (g, x, y, z, r, h, c, fill) => {
      g.st('steel', 0xc4c9cc, 0.26, 1);
      lathe2(
        g,
        x,
        z,
        [
          [0.001, y],
          [r * 0.6, y],
          [r, y + h],
        ],
        14,
      );
      g.st(fill || 'plain', c, 0.5);
      g.disc(x, y + h * 0.78, z, r * 0.9, g.sg(12));
    };
    const balls = (g, x, y, z, R, h, r, n, ink, cols) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4,
          q = Math.sqrt((i + 0.4) / n),
          rr = R * q;
        g.st(ink, cols[i % cols.length], 0.6);
        g.dome(
          x + Math.sin(a) * rr,
          y + h * Math.sqrt(Math.max(0, 1 - q * q * 0.96)) - r * 0.5,
          z + Math.cos(a) * rr,
          r,
          r * 1.6,
          g.dl ? 5 : 8,
          g.dl ? 2 : 4,
        );
      }
    };
    const bottle = (g, x, y, z, k, c, cap = 0xe8e4da) => {
      g.st('glassy', c, 0.1);
      g.lathe(
        x,
        z,
        [
          [0.001, y],
          [0.036 * k, y],
          [0.038 * k, y + 0.13 * k],
          [0.03 * k, y + 0.165 * k],
          [0.013 * k, y + 0.2 * k],
          [0.013 * k, y + 0.235 * k],
        ],
        10,
      );
      g.st('plain', cap, 0.4);
      g.cyl(x, y + 0.232 * k, z, 0.016 * k, y + 0.258 * k, 0.014 * k, 8);
    };
    const rose = (g, x, y, z, r, c) => {
      g.st('silk', c, 0.6);
      g.st('plain', c, 0.55);
      g.lathe(
        x,
        z,
        [
          [0.001, y - r * 0.9],
          [r * 0.75, y - r * 0.5],
          [r, y + r * 0.1],
          [r * 0.8, y + r * 0.55],
          [r * 0.72, y + r * 0.35],
          [r * 0.5, y + r * 0.62],
          [r * 0.4, y + r * 0.42],
          [r * 0.16, y + r * 0.68],
          [0.001, y + r * 0.55],
        ],
        9,
      );
    };
    /* ---- pani puri: puris in their case, the pot of spiced water in a wet red cloth, leaf bowls, lemon and chillies against the evil eye ---- */
    thing('panistall', GROUND, 0, g => {
      skirt(g, -0.52, 0.34, 0.52, 0.92, 0.1, 0.8, 0xb3221e);
      g.st('wood', 0x8a6440, 0.7);
      for (const x of [-0.46, 0.46]) for (const z of [0.4, 0.86]) g.box(x - 0.025, 0, z - 0.025, x + 0.025, 0.14, z + 0.025, 'td');
      g.st('steel', 0xbfc4c6, 0.3, 1);
      g.rbox(-0.54, 0.8, 0.32, 0.54, 0.825, 0.94, 0.006);
      /* the case: a frame, a back and a floor; the front is open to the hand */ const x0 = -0.5,
        x1 = 0.02,
        z0 = 0.44,
        z1 = 0.88,
        y0 = 0.825,
        y1 = 1.27;
      g.st('paint', 0xe8e4da, 0.5);
      g.box(x0, y0, z0, x1, y0 + 0.015, z1);
      g.st('steel', 0xaeb4b8, 0.3, 1);
      for (const x of [x0, x1]) for (const z of [z0, z1]) g.box(x - 0.008, y0, z - 0.008, x + 0.008, y1, z + 0.008, 'td');
      for (const z of [z0, z1]) g.box(x0, y1 - 0.016, z - 0.008, x1, y1, z + 0.008);
      for (const x of [x0, x1]) g.box(x - 0.008, y1 - 0.016, z0, x + 0.008, y1, z1);
      g.st('paint', 0xc9302a, 0.5);
      g.box(x0 - 0.015, y1, z0 - 0.015, x1 + 0.015, y1 + 0.016, z1 + 0.015);
      g.st('paint', 0xf0d060, 0.5);
      g.box(x0 + 0.01, y1 - 0.075, z1 + 0.008, x1 - 0.01, y1 - 0.018, z1 + 0.014);
      {
        const cx = (x0 + x1) / 2,
          cz = (z0 + z1) / 2,
          n = N(g, 64, 16),
          r = g.dl > 1 ? 0.055 : 0.034;
        g.st('bread', 0xe0a85a, 0.7);
        heap(g, cx, y0 + 0.015, cz, 0.2, 0.24, 12);
        for (let i = 0; i < n; i++) {
          const a = i * 2.4,
            q = Math.sqrt((i + 0.4) / n),
            rr = 0.205 * q,
            yy = y0 + 0.015 + 0.25 * Math.sqrt(Math.max(0, 1 - q * q));
          g.st('bread', [0xf0c070, 0xe8b060, 0xf4ca80][i % 3], 0.55);
          g.dome(cx + Math.sin(a) * rr, yy - r * 0.4, cz + Math.cos(a) * rr * 0.92, r, r * 1.5, g.dl ? 5 : 8, g.dl ? 2 : 4);
        }
      }
      /* the pot */ g.st('steel', 0xc9cdd0, 0.24, 1);
      lathe2(
        g,
        0.285,
        0.62,
        [
          [0.001, 0.826],
          [0.105, 0.828],
          [0.155, 0.875],
          [0.165, 0.955],
          [0.14, 1.035],
          [0.105, 1.065],
          [0.128, 1.09],
        ],
        20,
      );
      g.st('cotton', 0xa81c18, 0.7);
      g.lathe(
        0.285,
        0.62,
        [
          [0.12, 0.832],
          [0.162, 0.875],
          [0.172, 0.95],
          [0.168, 0.985],
          [0.16, 0.99],
        ],
        20,
      );
      g.st('glassy', 0x5a6a28, 0.06);
      g.disc(0.285, 1.06, 0.62, 0.104, g.sg(16));
      if (!g.dl)
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            r = 0.022 * Math.sqrt(i) * 1.4;
          g.st('coconut', 0x4f8a30, 0.7);
          g.dome(0.285 + Math.sin(a) * r, 1.061, 0.62 + Math.cos(a) * r, 0.008, 0.003, 5, 2);
        }
      g.st('steel', 0xc9cdd0, 0.3, 1);
      g.tube(
        [
          [0.31, 1.02, 0.6],
          [0.36, 1.14, 0.56],
          [0.42, 1.27, 0.5],
        ],
        0.006,
        5,
      );
      /* chutneys, potato, bowls of leaf */ bowl(g, 0.125, 0.826, 0.84, 0.046, 0.045, 0x3f6a22);
      bowl(g, 0.235, 0.826, 0.855, 0.046, 0.045, 0x7a3014);
      bowl(g, 0.345, 0.826, 0.855, 0.05, 0.045, 0xd8b45a, 'nuts');
      if (g.dl < 2)
        for (let i = 0; i < 7; i++) {
          g.st('leather', i & 1 ? 0x8a7a3a : 0x9a8a46, 0.8);
          g.lathe(
            0.455,
            0.8,
            [
              [0.02, 0.826 + i * 0.012],
              [0.05, 0.856 + i * 0.012],
            ],
            9,
          );
        }
      /* lemon and seven chillies */ if (g.dl < 2) {
        g.st('plain', 0x1a1a1a, 0.8);
        g.tube(
          [
            [0.54, 1.1, 0.9],
            [0.54, 0.86, 0.945],
          ],
          0.0015,
          3,
        );
        g.st('steel', 0xaeb4b8, 0.4, 1);
        g.tube(
          [
            [0.52, 0.82, 0.92],
            [0.54, 1.1, 0.9],
          ],
          0.004,
          4,
        );
        for (let i = 0; i < 6; i++) {
          g.st('coconut', 0x3f8a2a, 0.4);
          g.tube(
            [
              [0.54 + (i & 1 ? 0.012 : -0.012), 0.985 - i * 0.018, 0.92],
              [0.54 + (i & 1 ? 0.045 : -0.045), 0.97 - i * 0.018, 0.925],
            ],
            0.006,
            5,
            0.002,
          );
        }
        g.st('coconut', 0xe8d23a, 0.4);
        g.ell(
          [
            [0.838, 0.003, 0.003, 0.945],
            [0.846, 0.016, 0.016, 0.945],
            [0.864, 0.021, 0.021, 0.945],
            [0.882, 0.015, 0.015, 0.945],
            [0.89, 0.004, 0.004, 0.945],
          ],
          9,
          true,
          0.54,
        );
      }
    });
    /* ---- paan: green leaves on wet red cloth, brass pots and jars, everything within reach of a man who sits high ---- */
    thing('paanstall', GROUND, 0, g => {
      const x = 0.56,
        z0 = 0.32,
        z1 = 0.86,
        h = 0.84;
      g.st('paint', 0x1f6a4a, 0.5);
      g.rbox(-x, 0.08, z0, x, h - 0.03, z1, 0.008);
      g.st('paint', 0xe8c23a, 0.5);
      for (const y of [0.16, 0.62]) g.box(-x - 0.004, y, z0 - 0.004, x + 0.004, y + 0.03, z1 + 0.004, 'td');
      g.st('paint', 0xb3261e, 0.5);
      for (let i = 0; i < 5; i++) {
        const cx = -0.44 + i * 0.22;
        const y = 0.405,
          z = z1 + 0.003;
        g.quad([cx, y - 0.075, z], [cx + 0.062, y, z], [cx, y + 0.075, z], [cx - 0.062, y, z]);
      }
      g.st('wood', 0x7a5a3a, 0.7);
      for (const a of [-x + 0.04, x - 0.04]) for (const b of [z0 + 0.04, z1 - 0.04]) g.box(a - 0.03, 0, b - 0.03, a + 0.03, 0.09, b + 0.03);
      g.st('cotton', 0xb01e1e, 0.5);
      g.rbox(-x - 0.015, h - 0.03, z0 - 0.015, x + 0.015, h, z1 + 0.015, 0.01);
      /* leaves: heart shaped, laid in overlapping rounds */ const leaf = (px, py, pz, ya, ti, s, c) => {
        g.tilt(ti, ya, 0, px, py, pz);
        g.st('coconut', c, 0.35);
        const L = [
            [0, 0.075],
            [0.034, 0.04],
            [0.044, 0.004],
            [0.034, -0.03],
            [0.012, -0.04],
            [0, -0.03],
          ],
          b = [];
        for (const p of L) b.push([p[0] * s, 0, p[1] * s]);
        for (let i = L.length - 2; i > 0; i--) b.push([-L[i][0] * s, 0, L[i][1] * s]);
        for (let i = 1; i < b.length - 1; i++) {
          const q = [
            [b[0][0], 0.003, b[0][2]],
            [b[i][0], 0.01, b[i][2]],
            [b[i + 1][0], 0.01, b[i + 1][2]],
          ];
          g.quad(q[0], q[1], q[2], q[2]);
        }
        g.flat();
      };
      for (let i = 0; i < N(g, 40, 10); i++) {
        const r = i < 24 ? 0.115 : 0.06,
          a = i * 0.62;
        leaf(
          -0.33 + Math.sin(a) * r,
          h + 0.004 + (i >> 3) * 0.008,
          0.6 + Math.cos(a) * r,
          a,
          -0.12,
          g.dl > 1 ? 1.7 : 1.1,
          [0x2f7a2a, 0x3a8a30, 0x4a9a3a, 0x2a6a28][i & 3],
        );
      }
      if (g.dl < 2)
        for (let i = 0; i < 6; i++) leaf(-0.02 + (i % 3) * 0.11, h + 0.003, 0.74 + ((i / 3) | 0) * 0.085, 0.2 + i * 0.1, 0, 1.0, 0x3f8f34);
      /* brass pots with lime, catechu, rose jam; steel tins; jars of sweet things */ for (let i = 0; i < 5; i++) {
        const px = -0.08 + i * 0.135,
          pz = 0.4;
        g.st('steel', 0xd0a23c, 0.22, 1);
        lathe2(
          g,
          px,
          pz,
          [
            [0.001, h],
            [0.03, h],
            [0.044, h + 0.025],
            [0.04, h + 0.055],
            [0.028, h + 0.066],
            [0.036, h + 0.078],
          ],
          14,
        );
        g.st('plain', [0xf0ece0, 0x7a2a18, 0xb0263a, 0xe8d8a0, 0x5a3a1a][i], 0.5);
        g.disc(px, h + 0.06, pz, 0.027, g.sg(10));
      }
      for (let i = 0; i < 4; i++) {
        const px = 0.16 + i * 0.105;
        g.st('glassy', [0xb8203a, 0xf0ead8, 0x4f8a3a, 0xe0a030][i], 0.12);
        g.lathe(
          px,
          0.555,
          [
            [0.001, h],
            [0.04, h],
            [0.04, h + 0.1],
            [0.03, h + 0.118],
          ],
          12,
        );
        g.st('steel', 0xc9a84a, 0.3, 1);
        g.cyl(px, h + 0.118, 0.555, 0.034, h + 0.138, 0.034, 12);
      }
      /* ready made: a silver-foiled row */ if (g.dl < 2)
        for (let i = 0; i < 6; i++) {
          g.st('steel', 0xe4e8ea, 0.25, 1);
          g.tilt(0, 0.15 * ((i % 3) - 1), 0, 0.3 + (i % 3) * 0.075, h, 0.7 + ((i / 3) | 0) * 0.075);
          g.lathe(
            0,
            0,
            [
              [0.026, 0],
              [0.024, 0.022],
              [0.001, 0.034],
            ],
            3,
          );
          g.st('coconut', 0xb0263a, 0.4);
          g.dome(0, 0.03, 0, 0.007, 0.007, 6, 3);
          g.flat();
        }
      g.st('steel', 0xd0a23c, 0.22, 1);
      g.lathe(
        -0.5,
        0.4,
        [
          [0.001, h],
          [0.04, h],
          [0.012, h + 0.02],
          [0.01, h + 0.1],
          [0.036, h + 0.125],
          [0.04, h + 0.135],
        ],
        12,
      );
    });
    /* ---- ice gola: a block of ice under sacking, the iron shaver with its wheel, colours in bottles ---- */
    thing('golacart', GROUND, 0, g => {
      const x = 0.72,
        z0 = 0.36,
        z1 = 0.98,
        h = 0.84;
      g.st('paint', 0x2a6a9a, 0.5);
      g.rbox(-x, h - 0.16, z0, x, h, z1, 0.008);
      g.st('paint', 0xf2ead0, 0.5);
      g.box(-x - 0.003, h - 0.1, z0 - 0.003, x + 0.003, h - 0.06, z1 + 0.003, 'td');
      g.st('steel', 0x9aa0a4, 0.35, 1);
      g.box(-x - 0.01, h, z0 - 0.01, x + 0.01, h + 0.008, z1 + 0.01);
      g.st('wood', 0x7a5636, 0.7);
      for (const a of [-x + 0.05, x - 0.05])
        for (const b of [z0 + 0.05, z1 - 0.05]) g.box(a - 0.022, 0.24, b - 0.022, a + 0.022, h - 0.16, b + 0.022, 'td');
      for (const a of [-x + 0.1, x - 0.1])
        for (const b of [z0 + 0.03, z1 - 0.03]) {
          const P = [];
          for (let i = 0; i <= 18; i++) {
            const q = (i / 18) * TAU;
            P.push([a, 0.21 + Math.cos(q) * 0.2, b + Math.sin(q) * 0.2]);
          }
          g.st('plain', 0x1c1c1e, 0.7);
          g.tube(P, 0.02, 5);
          if (g.dl < 2) {
            g.st('steel', 0x8a9094, 0.4, 1);
            for (let i = 0; i < 8; i++) {
              const q = (i / 8) * TAU;
              g.tube(
                [
                  [a, 0.21, b],
                  [a, 0.21 + Math.cos(q) * 0.19, b + Math.sin(q) * 0.19],
                ],
                0.004,
                3,
              );
            }
          }
        }
      /* shaver: a cast frame, a spiked plate, the hand wheel */ g.st('paint', 0x2f7a4a, 0.45);
      g.rbox(-0.6, h, 0.46, -0.24, h + 0.035, 0.78, 0.008);
      for (const a of [-0.585, -0.265]) g.rbox(a - 0.018, h + 0.03, 0.59, a + 0.018, h + 0.46, 0.65, 0.008);
      g.rbox(-0.61, h + 0.44, 0.575, -0.23, h + 0.49, 0.665, 0.01);
      g.st('steel', 0xaab0b4, 0.3, 1);
      g.tube(
        [
          [-0.425, h + 0.7, 0.62],
          [-0.425, h + 0.26, 0.62],
        ],
        0.014,
        8,
      );
      g.cyl(-0.425, h + 0.235, 0.62, 0.075, h + 0.262, 0.075, 14);
      {
        const P = [];
        for (let i = 0; i <= 18; i++) {
          const q = (i / 18) * TAU;
          P.push([-0.425 + Math.cos(q) * 0.135, h + 0.7, 0.62 + Math.sin(q) * 0.135]);
        }
        g.st('paint', 0xb3261e, 0.45);
        g.tube(P, 0.011, 5);
        for (let i = 0; i < 4; i++) {
          const q = (i / 4) * TAU;
          g.tube(
            [
              [-0.425, h + 0.7, 0.62],
              [-0.425 + Math.cos(q) * 0.135, h + 0.7, 0.62 + Math.sin(q) * 0.135],
            ],
            0.008,
            4,
          );
        }
        g.st('wood', 0x3a2418, 0.5);
        g.tube(
          [
            [-0.29, h + 0.7, 0.62],
            [-0.29, h + 0.78, 0.62],
          ],
          0.012,
          6,
        );
      }
      g.st('glassy', 0xdceef4, 0.05);
      g.rbox(-0.505, h + 0.04, 0.545, -0.345, h + 0.232, 0.695, 0.014);
      /* ice in the shaver, and the block under its sacking */ g.rbox(-0.17, h + 0.01, 0.44, 0.2, h + 0.2, 0.66, 0.016);
      g.st('jute', 0xd8c090, 0.95);
      g.rbox(-0.185, h + 0.12, 0.425, 0.05, h + 0.212, 0.675, 0.01);
      /* syrup */ const C = [0xc81e2a, 0xe8681a, 0xe8c21e, 0x3f9a2a, 0x3a1a4a, 0x2a6ac0, 0xe05a8a, 0x8a1e3a, 0xe89a1a];
      for (let i = 0; i < 9; i++) {
        g.st('paint', 0xf2ead0, 0.5);
        if (!i) g.rbox(-0.18, h, 0.74, 0.7, h + 0.05, 0.94, 0.004);
        bottle(g, -0.13 + i * 0.097, h + (i < 9 ? 0.05 : 0), 0.84, 0.95, C[i]);
      }
      g.st('paint', 0xf2ead0, 0.5);
      /* glasses, and one gola made */ for (let i = 0; i < 4; i++) {
        g.st('glassy', 0xdfe8ea, 0.08);
        lathe2(
          g,
          0.3 + i * 0.1,
          0.56,
          [
            [0.026, h + 0.008],
            [0.034, h + 0.1],
          ],
          10,
        );
      }
      g.st('glassy', 0xe8f2f4, 0.3);
      g.dome(0.3, h + 0.06, 0.56, 0.036, 0.07, 10, 4);
      g.st('glassy', 0xd0203a, 0.25);
      g.dome(0.306, h + 0.1, 0.566, 0.03, 0.034, 9, 3);
    });
    /* ---- sugar cane juice: two rollers behind a red front, a flywheel, bells, a sheaf of canes ---- */
    thing('canestall', GROUND, 0, g => {
      const x0 = -0.36,
        x1 = 0.44,
        z0 = 0.36,
        z1 = 0.88;
      g.st('paint', 0xb0241e, 0.45);
      g.rbox(x0, 0.06, z0, x1, 0.86, z1, 0.01);
      g.st('paint', 0xf0d88a, 0.45);
      g.box(x0 - 0.003, 0.12, z0 - 0.003, x1 + 0.003, 0.16, z1 + 0.003, 'td');
      g.box(x0 + 0.06, 0.3, z1 - 0.001, x1 - 0.06, 0.62, z1 + 0.004, 'b');
      g.st('paint', 0x2f7a3a, 0.5);
      for (let i = 0; i < 5; i++) {
        const x = x0 + 0.16 + i * 0.12;
        g.tilt(PI / 2, 0, (i - 2) * 0.1, x, 0.33, z1 + 0.005);
        g.box(-0.012, 0, -0.25, 0.012, 0.004, 0, 'd');
        g.flat();
      }
      g.st('steel', 0xb4babd, 0.28, 1);
      g.rbox(x0 - 0.02, 0.86, z0 - 0.02, x1 + 0.02, 0.885, z1 + 0.02, 0.005);
      /* the press */ g.st('paint', 0x23563a, 0.45);
      for (const x of [-0.1, 0.3]) g.rbox(x - 0.022, 0.885, 0.44, x + 0.022, 1.26, 0.74, 0.01);
      g.rbox(-0.12, 1.24, 0.44, 0.32, 1.29, 0.74, 0.01);
      g.st('steel', 0x9aa2a6, 0.28, 1);
      for (const [y, z] of [
        [1.145, 0.56],
        [1.045, 0.64],
        [1.03, 0.52],
      ]) {
        g.tilt(0, 0, -PI / 2, -0.08, y, z);
        g.cyl(0, 0, 0, 0.048, 0.36, 0.048, 16);
        g.flat();
      }
      /* flywheel */ {
        const P = [];
        for (let i = 0; i <= 24; i++) {
          const q = (i / 24) * TAU;
          P.push([0.385, 1.1 + Math.cos(q) * 0.3, 0.58 + Math.sin(q) * 0.3]);
        }
        g.st('paint', 0xe0b22a, 0.45);
        g.tube(P, 0.02, 6);
        for (let i = 0; i < 6; i++) {
          const q = (i / 6) * TAU;
          g.tube(
            [
              [0.385, 1.1, 0.58],
              [0.385, 1.1 + Math.cos(q) * 0.29, 0.58 + Math.sin(q) * 0.29],
            ],
            0.011,
            5,
          );
        }
        g.st('steel', 0x8a9094, 0.4, 1);
        g.tube(
          [
            [0.3, 1.1, 0.58],
            [0.43, 1.1, 0.58],
          ],
          0.022,
          8,
        );
        g.st('wood', 0x3a2418, 0.5);
        g.tube(
          [
            [0.39, 1.36, 0.7],
            [0.5, 1.36, 0.7],
          ],
          0.014,
          6,
        );
      }
      /* a cane on its way through, the spout, the jug, glasses, lemon, mint */ g.st('bamboo', 0xb8c850, 0.5);
      g.tube(
        [
          [0.1, 1.115, 0.2],
          [0.1, 1.095, 0.6],
          [0.1, 1.08, 0.86],
        ],
        0.015,
        7,
      );
      g.st('steel', 0xc4c9cc, 0.25, 1);
      lathe2(
        g,
        0.1,
        0.8,
        [
          [0.001, 0.886],
          [0.055, 0.888],
          [0.062, 1.0],
          [0.05, 1.02],
        ],
        14,
      );
      g.st('glassy', 0xc8cc70, 0.1);
      g.disc(0.1, 0.995, 0.8, 0.056, g.sg(12));
      for (let i = 0; i < 4; i++) {
        const x = -0.3 + (i % 2) * 0.085,
          z = 0.72 + (i >> 1) * 0.085;
        g.st('glassy', i === 1 ? 0xcfd27a : 0xdfe8ea, 0.08);
        lathe2(
          g,
          x,
          z,
          [
            [0.026, 0.886],
            [0.034, 0.99],
          ],
          10,
        );
        if (i === 1) g.disc(x, 0.97, z, 0.031, 9);
      }
      g.st('coconut', 0x3a8a32, 0.7);
      heap(g, -0.27, 0.886, 0.5, 0.075, 0.06, 10);
      balls(g, 0.37, 0.886, 0.8, 0.05, 0.03, 0.02, 6, 'coconut', [0xe8d23a, 0xd8c830]);
      /* bells */ if (g.dl < 2)
        for (let i = 0; i < 7; i++) {
          g.st('steel', 0xd8aa3a, 0.25, 1);
          g.lathe(
            -0.1 + i * 0.066,
            0.745,
            [
              [0.012, 1.205],
              [0.01, 1.222],
              [0.004, 1.232],
            ],
            8,
          );
        }
      /* the sheaf of canes in its drum */ g.st('paint', 0x3a6a9a, 0.6);
      lathe2(
        g,
        -0.66,
        0.56,
        [
          [0.15, 0.01],
          [0.155, 0.52],
        ],
        16,
      );
      g.st('steel', 0x9aa0a4, 0.4, 1);
      for (const y of [0.14, 0.36])
        g.tube(
          ring3(0.158, 14, y).map(p => [p[0] - 0.66, p[1], p[2] + 0.56]),
          0.006,
          4,
        );
      for (let i = 0; i < N(g, 16, 6); i++) {
        const a = i * 2.4,
          r = 0.115 * Math.sqrt((i + 0.3) / 16),
          sx = Math.sin(a),
          sz = Math.cos(a),
          t = 1.5 + 0.25 * hash(i * 5);
        g.st('bamboo', [0xa8c048, 0xb8c850, 0x98b040, 0xc0b858][i & 3], 0.5);
        g.tube(
          [
            [-0.66 + sx * r, 0.05, 0.56 + sz * r],
            [-0.66 + sx * r * 1.5, t * 0.55, 0.56 + sz * r * 1.5],
            [-0.66 + sx * r * 2.3, t, 0.56 + sz * r * 2.3],
          ],
          0.015,
          6,
        );
        if (g.dl < 2 && i < 9) {
          g.st('coconut', 0x6a9a3a, 0.7);
          for (let q = 0; q < 2; q++) {
            const b = a + q * 2;
            g.bow(
              [
                [-0.66 + sx * r * 2.3, t - 0.05, 0.56 + sz * r * 2.3],
                [-0.66 + sx * r * 2.3 + Math.sin(b) * 0.13, t + 0.16, 0.56 + sz * r * 2.3 + Math.cos(b) * 0.13],
                [-0.66 + sx * r * 2.3 + Math.sin(b) * 0.3, t + 0.1, 0.56 + sz * r * 2.3 + Math.cos(b) * 0.3],
              ],
              0.012,
              0.002,
            );
          }
        }
      }
      /* pressed cane in a basket */ basket(g, -0.64, 0, 0.02, 0.15, 0.22, 0.26, 0xd8b880);
      g.st('jute', 0xe4e0b0, 0.95);
      heap(g, -0.64, 0.22, 0.02, 0.19, 0.12, 12);
    });

    thing('dona', LGRIP, 24, g => {
      g.st('leather', 0x9a8a46, 0.8);
      lathe2(
        g,
        0,
        0.02,
        [
          [0.018, 0.012],
          [0.04, 0.022],
          [0.058, 0.046],
        ],
        9,
      );
      g.st('bread', 0xe8b060, 0.6);
      for (let i = 0; i < 3; i++) g.dome(Math.sin(i * 2.1) * 0.022, 0.026, 0.02 + Math.cos(i * 2.1) * 0.022, 0.02, 0.03, 7, 3);
    });
    /* ---------- carried along between the cars ---------- */
    thing('rosesH', LGRIP, 60, g => {
      g.tilt(0.55, 0, -0.12, 0, 0, 0.02);
      g.st('news', 0xffffff, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.012, -0.14],
          [0.028, -0.02],
          [0.075, 0.2],
        ],
        10,
      );
      g.lathe(
        0,
        0,
        [
          [0.074, 0.2],
          [0.027, -0.02],
        ],
        10,
      );
      for (let i = 0; i < N(g, 12, 6); i++) {
        const a = i * 2.4,
          r = 0.078 * Math.sqrt((i + 0.3) / 12);
        rose(
          g,
          Math.sin(a) * r,
          0.235 + 0.02 * hash(i * 3),
          Math.cos(a) * r,
          g.dl > 1 ? 0.032 : 0.023,
          [0xb0142a, 0xc01a30, 0x9a1024, 0xd83a5a][i & 3],
        );
      }
      g.st('coconut', 0x2f6a2a, 0.7);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05;
        g.bow(
          [
            [Math.sin(a) * 0.05, 0.17, Math.cos(a) * 0.05],
            [Math.sin(a) * 0.095, 0.225, Math.cos(a) * 0.095],
          ],
          0.014,
          0.002,
        );
      }
      g.flat();
    });
    thing('rose1', RGRIP, 26, g => {
      g.tilt(0.35, 0, 0.1, 0, 0, 0.01);
      g.st('coconut', 0x3a7a30, 0.6);
      g.tube(
        [
          [0, -0.14, 0],
          [0, 0.2, 0],
        ],
        0.003,
        4,
      );
      rose(g, 0, 0.215, 0, 0.024, 0xb0142a);
      g.flat();
    });
    thing('gajraH', LGRIP, 60, g => {
      g.st('bamboo', 0xb88a50, 0.6);
      g.tube(
        [
          [0, 0.01, -0.16],
          [0, 0.015, 0.34],
        ],
        0.008,
        6,
      );
      for (let i = 0; i < N(g, 11, 5); i++) {
        const z = -0.12 + i * 0.044,
          l = 0.24 + 0.07 * hash(i * 7),
          q = i % 4 === 3;
        g.st(q ? 'marigold' : 'jasmine', q ? 0xf0a030 : 0xffffff, 0.85);
        g.tube(
          [
            [-0.01, 0.012, z],
            [-0.026, -l * 0.45, z + 0.005],
            [-0.024, -l * 0.82, z + 0.004],
            [0, -l, z],
            [0.024, -l * 0.82, z - 0.004],
            [0.026, -l * 0.45, z - 0.005],
            [0.01, 0.012, z],
          ],
          g.dl > 1 ? 0.016 : 0.0125,
          6,
        );
      }
    });
    thing('gajra1', RGRIP, 26, g => {
      g.st('jasmine', 0xffffff, 0.85);
      g.tube(
        [
          [0, 0.02, 0],
          [-0.03, -0.02, 0.006],
          [-0.042, -0.08, 0.01],
          [-0.03, -0.145, 0.014],
          [0, -0.175, 0.014],
          [0.03, -0.145, 0.012],
          [0.042, -0.08, 0.006],
          [0.03, -0.02, 0.002],
          [0, 0.02, 0],
        ],
        0.012,
        6,
      );
    });
    /* pinwheels on a straw ring; they stand in the wind like little suns */
    thing('pinwH', RGRIP, 90, g => {
      g.st('bamboo', 0xc09a60, 0.6);
      g.tube(
        [
          [0, -0.42, 0],
          [0, 1.02, 0],
        ],
        0.012,
        6,
      );
      g.st('jute', 0xe0c890, 0.95);
      for (const y of [0.58, 0.82])
        g.lathe(
          0,
          0,
          [
            [0.012, y - 0.06],
            [0.075, y - 0.05],
            [0.085, y],
            [0.075, y + 0.05],
            [0.012, y + 0.06],
          ],
          12,
        );
      const C = [0xe0362e, 0xf2c21e, 0x2f8ad0, 0x3fa04a, 0xe85a9a, 0xf07a1e, 0x8a4ac0];
      for (let i = 0; i < N(g, 18, 9); i++) {
        const a = i * 2.4,
          y = i % 2 ? 0.82 : 0.58,
          up = 0.18 + 0.5 * hash(i * 3),
          l = 0.2 + 0.06 * hash(i * 7),
          dx = Math.sin(a) * Math.cos(up),
          dy = Math.sin(up),
          dz = Math.cos(a) * Math.cos(up),
          hx = Math.sin(a) * 0.07,
          hz = Math.cos(a) * 0.07,
          X = hx + dx * l,
          Y = y + dy * l,
          Z = hz + dz * l;
        g.st('bamboo', 0xe0cc9a, 0.7);
        g.tube(
          [
            [hx, y, hz],
            [X, Y, Z],
          ],
          0.0028,
          3,
        );
        g.tilt(-up * 0.6, a, i * 0.7, X, Y, Z + 0.0);
        for (let q = 0; q < 4; q++) {
          const b = (q * PI) / 2,
            c = Math.cos(b),
            s = Math.sin(b),
            R = (u, v, w) => [u * c - v * s, u * s + v * c, w];
          g.st('steel', C[(i + q) % 7], 0.3);
          const p0 = R(0, 0, 0.01),
            p1 = R(0.062, 0.012, 0.004),
            p2 = R(0.05, 0.058, 0.004),
            p3 = R(0.006, 0.05, 0.022);
          g.quad(p0, p1, p2, p3);
          g.quad(p3, p2, p1, p0);
        }
        g.flat();
      }
    });
    thing('tissueH', MIDG, 60, g => {
      for (let i = 0; i < 6; i++) {
        const y = -0.02 + ((i / 2) | 0) * 0.098,
          x = (i & 1 ? 0.125 : -0.125) + 0.01 * (hash(i) - 0.5);
        g.st('print', [0x9ac8e8, 0xf0b8c8, 0xb8dca0][(i / 2) | 0], 0.7);
        g.rbox(x - 0.118, y, 0.015, x + 0.118, y + 0.095, 0.135, 0.004);
        g.st('plain', 0xf4f4f0, 0.9);
        if (i > 3)
          g.lathe(
            x,
            0.075,
            [
              [0.012, y + 0.094],
              [0.03, y + 0.125],
              [0.018, y + 0.15],
            ],
            7,
          );
      }
    });
    thing('booksH', MIDG, 60, g => {
      let y = -0.02;
      for (let i = 0; i < 9; i++) {
        const t = 0.02 + 0.012 * hash(i * 3),
          w = 0.125 + 0.012 * hash(i * 5);
        g.push();
        g.at(0, 0, 0.085, (hash(i * 11) - 0.5) * 0.22);
        g.st('news', 0xf4ecd8, 0.9);
        g.box(-w * 0.96, y + 0.002, -0.082, w * 0.96, y + t - 0.002, 0.082);
        g.st('print', [0xb8322a, 0x2a5a8a, 0xe0b030, 0x3a7a5a, 0x6a3a7a, 0xd87030, 0x2a2a34, 0xc05a7a, 0x5a8ab0][i], 0.45);
        g.box(-w, y, -0.086, w, y + 0.002, 0.086);
        g.box(-w, y + t - 0.002, -0.086, w, y + t, 0.086);
        g.box(-w, y, 0.084, w, y + t, 0.087);
        g.pop();
        y += t;
      }
    });
    thing('waterH', LGRIP, 60, g => {
      g.st('paint', 0x2a6ab0, 0.45);
      lathe2(
        g,
        0,
        0.0,
        [
          [0.001, -0.42],
          [0.115, -0.42],
          [0.15, -0.17],
          [0.158, -0.165],
        ],
        16,
      );
      g.st('steel', 0xa0a6aa, 0.4, 1);
      g.tube(
        [
          [0, -0.17, -0.153],
          [0, -0.04, -0.09],
          [0, 0, 0],
          [0, -0.04, 0.09],
          [0, -0.17, 0.153],
        ],
        0.004,
        4,
      );
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 7,
          r = i < 7 ? 0.092 : 0;
        bottle(g, Math.sin(a) * r, -0.33 + (i < 7 ? 0 : 0.02), Math.cos(a) * r, 0.95, 0xcfe4f0, 0x2a6ac8);
      }
    });
    thing('water1', RGRIP, 26, g => bottle(g, 0, -0.13, 0.02, 0.95, 0xcfe4f0, 0x2a6ac8));
    const fold = (g, x, z, c, l = 0.52) => {
      g.st('cotton', c, 0.6);
      g.lathe(
        x,
        z,
        [
          [0.003, -l - 0.02],
          [0.02, -l * 0.55],
          [0.026, -0.1],
          [0.012, -0.06],
        ],
        8,
      );
      g.st('steel', 0xb0b4b8, 0.3, 1);
      g.tube(
        [
          [x, -l - 0.05, z],
          [x, -l, z],
        ],
        0.003,
        4,
      );
      g.st('wood', 0x2a2018, 0.4);
      g.tube(
        [
          [x, -0.07, z],
          [x, 0.02, z],
          [x, 0.045, z + 0.014],
          [x, 0.045, z + 0.036],
          [x, 0.02, z + 0.046],
        ],
        0.008,
        5,
      );
    };
    thing('umbsH', LGRIP, 60, g => {
      const C = [0x1a1c22, 0x8a1f2a, 0x2a5a4a, 0x24306a, 0xc89a2a, 0x1a1c22, 0x6a3a6a, 0x1a1c22];
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4,
          r = 0.02 * Math.sqrt(i) * 1.5;
        fold(g, Math.sin(a) * r, Math.cos(a) * r, C[i]);
      }
      g.st('jute', 0xc8b080, 0.9);
      g.tube(ring3(0.075, 12, -0.24), 0.005, 4);
    });
    thing('umb1', RGRIP, 26, g => {
      g.tilt(-1.1, 0, 0, 0, 0, 0.02);
      fold(g, 0, 0, 0x8a1f2a);
      g.flat();
    });
    thing('shadeH', LGRIP, 60, g => {
      for (let i = 0; i < 5; i++) {
        g.tilt(PI / 2, 0, 0.1 * (i - 2), (i - 2) * 0.01, -0.2, 0.02 * (i - 2));
        g.tilt(0, PI / 2 + 0.06 * (i - 2), PI / 2, (i - 2) * 0.012, -0.2, 0);
        g.st('steel', i & 1 ? 0xc8ccd0 : 0xd8dce0, 0.35, 1);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.004],
            [0.15, -0.004],
            [0.156, 0],
            [0.15, 0.004],
            [0.001, 0.004],
          ],
          18,
        );
        g.flat();
      }
      g.st('web', 0x1c1e22, 0.8);
      g.tube(
        [
          [0, 0.01, 0],
          [0, -0.06, 0],
        ],
        0.006,
        4,
      );
    });
  };
}
