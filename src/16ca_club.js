/* ============================================================
   2. FANAS CRICKET CLUB (फणस क्रिकेट क्लब): a tent on the maidan, a scoreboard, and on the back of the scoreboard the other plan
   ============================================================ */
{
  const { add, tilt, disk, rod, castor, letter, worn, YO, LITB } = SETS;
  function buildClub(g) {
    const R = RNG(4711),
      bam = () => g.mat(K.bamboo, 0xe0c48c, 0.7),
      rope = () => g.mat(K.rope, 0xd8c8a0, 0.8);
    /* trodden ground, a coir mat before the tent */ for (const [x, z, r] of [
      [-1.6, -1.1, 1.7],
      [1.0, -2.8, 1.5],
      [3.0, -3.6, 1.3],
      [-3.8, -1.2, 1.0],
    ]) {
      g.mat(K.sand, 0xa8895e, 0.95);
      g.disc(x, 0.01 + r * 0.001, z, r, 20);
    }
    g.mat(K.coir, 0xb08a50, 0.95);
    g.box(-3.7, 0.012, -2.35, -0.9, 0.034, -0.75, 'd');
    for (let i = 0; i < 14; i++)
      for (const e of [-3.7, -0.9]) {
        const z = -2.32 + i * 0.12;
        rod(g, [e, 0.02, z], [e + Math.sign(e + 2.3) * 0.06, 0.016, z], 0.006, 3);
      }
    /* the tent: ridge along x, open to the street, cloth sagging between its poles */
    const X0 = -4.75,
      X1 = 0.35,
      ZF = -2.25,
      ZB = -6.45,
      ZR = -4.35,
      HR = 3.35,
      HE = 2.18,
      roof = (z0, z1, out) =>
        g.sheet(
          20,
          9,
          (u, v) => {
            const x = lerp(X0, X1, out > 0 ? u : 1 - u),
              sag = 0.085 * Math.sin(u * PI * 2) ** 2 * Math.sin(v * PI) + 0.05 * Math.sin(v * PI);
            return [x, lerp(HR, HE, v) - sag, lerp(z0, z1, v)];
          },
          (u, v) => [u * 5.1, v * 2.4],
          { back: true },
        );
    const stripes = f => f();
    g.mat(K.stripe, 0xf2ecdc, 0.85, 0, LITB);
    stripes(() => {
      roof(ZR, ZF, 1);
      roof(ZR, ZB, -1);
    });
    /* scallops along the eaves */ for (const [z, s] of [
      [ZF, 1],
      [ZB, -1],
    ])
      for (let i = 0; i < 17; i++) {
        const w = (X1 - X0) / 17,
          x = X0 + w * i;
        g.mat(K.cotton, i % 2 ? 0x1f6b45 : 0xf0b429, 0.85, 0, LITB);
        g.sheet(
          6,
          2,
          (u, v) => [
            s > 0 ? lerp(x, x + w, u) : lerp(x + w, x, u),
            HE + 0.01 - v * (0.1 + 0.13 * Math.sin(u * PI)),
            z + s * (0.012 + 0.02 * v * Math.sin(i * 2.1)),
          ],
          (u, v) => [u * w, v * 0.2],
          { back: true },
        );
      }
    /* back wall and half a side wall, tied up at one corner */ g.mat(K.canvas, 0xe9dfc6, 0.85, 0, LITB);
    g.sheet(
      26,
      6,
      (u, v) => [lerp(X0 + 0.05, X1 - 0.05, u), lerp(HE - 0.02, 0.03, v), ZB + 0.05 + 0.035 * Math.sin(u * 37) * (0.3 + v)],
      (u, v) => [u * 5, v * 2.1],
      { back: true },
    );
    g.sheet(
      14,
      8,
      (u, v) => {
        /* from the back pole forward: two thirds, then gathered */ const z = lerp(ZB + 0.05, ZR + 0.9, u);
        return [X0 + 0.04 + 0.03 * Math.sin(u * 23) * (0.3 + v), lerp(lerp(HE, HR - 0.32, sat((z - ZB) / (ZR - ZB))), 0.03, v), z];
      },
      (u, v) => [u * 3, v * 2.3],
      { back: true },
    );
    /* poles, ridge, ropes and pegs */ bam();
    for (const x of [X0, X1]) {
      g.cyl(x, 0, ZR, 0.042, HR + 0.18, 0.036, 9);
      for (const z of [ZF, ZB]) g.cyl(x, 0, z, 0.034, HE + 0.1, 0.03, 8);
    }
    g.cyl((X0 + X1) / 2, 0, ZR, 0.04, HR + 0.05, 0.036, 9);
    rod(g, [X0 - 0.12, HR, ZR], [X1 + 0.12, HR, ZR], 0.034, 8);
    for (const z of [ZF, ZB]) rod(g, [X0 - 0.08, HE, z], [X1 + 0.08, HE, z], 0.024, 7);
    rope();
    for (const [a, b] of [
      [
        [X0, HE + 0.05, ZF],
        [X0 - 0.15, 0.06, -0.75],
      ],
      [
        [X1, HE + 0.05, ZF],
        [X1 + 0.1, 0.06, -0.7],
      ],
      [
        [X0, HR + 0.1, ZR],
        [-5.0, 0.06, -2.95],
      ],
      [
        [X1, HR + 0.1, ZR],
        [1.75, 0.06, -4.7],
      ],
      [
        [X1, HE + 0.05, ZB],
        [1.35, 0.06, -6.95],
      ],
    ]) {
      g.tube([a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) - 0.05, lerp(a[2], b[2], 0.5)], b], 0.008, 4);
      g.mat(K.timber, 0x8a6236, 0.8);
      tilt(g, b[0], 0.05, b[2], 0.3, 0, 0.2, g => g.bx(0, -0.05, 0, 0.035, 0.17, 0.035));
      rope();
    }
    /* the carrom board on its stand, a game half played */ g.push();
    g.sub(-2.3, 0, -3.55, 0.22);
    g.mat(K.timber, 0x5a3a20, 0.6);
    for (const s of [-1, 1]) for (const e of [-1, 1]) g.box(s * 0.3 - 0.02, 0, e * 0.3 - 0.02, s * 0.3 + 0.02, 0.7, e * 0.3 + 0.02, 'd');
    g.box(-0.32, 0.6, -0.32, 0.32, 0.66, 0.32);
    g.mat(K.wood, 0xe8c48c, 0.25);
    g.box(-0.37, 0.7, -0.37, 0.37, 0.722, 0.37);
    g.mat(K.timber, 0x3a2414, 0.5);
    for (const [a, b, c, d] of [
      [-0.42, -0.42, 0.42, -0.37],
      [-0.42, 0.37, 0.42, 0.42],
      [-0.42, -0.37, -0.37, 0.37],
      [0.37, -0.37, 0.42, 0.37],
    ])
      g.box(a, 0.69, b, c, 0.752, d);
    g.mat(K.plain, 0x1a1512, 0.8);
    for (const s of [-1, 1]) for (const e of [-1, 1]) g.disc(s * 0.335, 0.7235, e * 0.335, 0.03, 12);
    g.mat(K.plain, 0xa8321f, 0.5);
    g.lathe(
      0,
      0,
      [
        [0.085, 0.7232],
        [0.08, 0.7232],
      ],
      24,
    );
    for (const q of [0, 1, 2, 3]) {
      g.push();
      g.sub(0, 0, 0, (q * PI) / 2);
      g.box(-0.24, 0.7225, 0.268, 0.24, 0.7235, 0.272, 'dblr');
      g.box(-0.24, 0.7225, 0.235, 0.24, 0.7235, 0.239, 'dblr');
      g.pop();
    }
    {
      const P = [
        [0, 0, 2],
        [0.034, 0.01, 0],
        [-0.03, 0.02, 1],
        [0.01, -0.036, 1],
        [-0.14, 0.1, 0],
        [0.19, -0.06, 1],
        [0.11, 0.2, 0],
        [-0.21, -0.13, 0],
        [-0.05, -0.24, 1],
        [0.26, 0.15, 0],
        [0.05, 0.12, 1],
      ];
      for (const [x, z, c] of P) {
        g.mat(K.wood, [0x2a201a, 0xe6d3a8, 0xc23a22][c], 0.35);
        g.cyl(x, 0.7225, z, 0.0155, 0.7305, 0.0155, 12);
      }
      g.mat(K.ceramic, 0xf2e8d0, 0.2);
      g.cyl(0.06, 0.7225, 0.255, 0.0205, 0.7315, 0.0205, 14);
    }
    g.pop();
    /* stools of plastic and one of cane */ const stool = (x, z, c) => {
      g.mat(K.plastic, c, 0.45);
      g.lathe(
        x,
        z,
        [
          [0.155, 0],
          [0.15, 0.02],
          [0.125, 0.36],
          [0.135, 0.385],
          [0.135, 0.41],
          [0.03, 0.415],
        ],
        14,
      );
      g.disc(x, 0.415, z, 0.035, 10);
    };
    stool(-2.95, -3.35, 0xb8372c);
    stool(-1.62, -3.85, 0x2f6fa8);
    stool(-2.15, -2.72, 0xe8e2d2);
    stool(-2.52, -4.38, 0x2f8a52);
    /* the table of the scorer: cloth, thermos, glasses, the scorebook, a bell from a temple fair */ g.push();
    g.sub(-0.62, 0, -5.55, 0);
    g.mat(K.timber, 0x9a7448, 0.75);
    for (const s of [-1, 1]) for (const e of [-1, 1]) rod(g, [s * 0.62, 0, e * 0.24], [s * 0.62, 0.74, e * 0.24], 0.016);
    g.box(-0.7, 0.74, -0.32, 0.7, 0.765, 0.32);
    g.mat(K.check, 0xc23a2a, 0.85, 0, LITB);
    g.sheet(
      18,
      8,
      (u, v) => {
        const x = lerp(-0.73, 0.73, u),
          q = v * 1.05,
          t = Math.max(0, q - 0.67);
        return t ? [x, 0.772 - t, 0.345 + 0.012 * Math.sin(u * 27) * Math.min(1, t * 5)] : [x, 0.772, -0.325 + q];
      },
      (u, v) => [u * 1.46, v * 1.05],
      { back: true },
    );
    g.mat(K.leather, 0x1f4a34, 0.7);
    g.box(-0.18, 0.776, -0.12, 0.2, 0.79, 0.16);
    g.mat(K.carton, [1, 0.98, 0.9], 0.9);
    for (const s of [-1, 1])
      g.quad(
        [s < 0 ? -0.17 : 0.012, 0.7925, 0.15],
        [s < 0 ? 0.008 : 0.19, 0.7925, 0.15],
        [s < 0 ? 0.008 : 0.19, 0.7925, -0.11],
        [s < 0 ? -0.17 : 0.012, 0.7925, -0.11],
      );
    g.mat(K.paint, 0xb03a26, 0.35, 0.1);
    g.lathe(
      -0.5,
      -0.02,
      [
        [0.055, 0.776],
        [0.055, 1.0],
        [0.04, 1.03],
        [0.04, 1.06],
      ],
      14,
    );
    g.mat(K.galv, 0xd4dadc, 0.25, 0.85);
    g.lathe(
      -0.5,
      -0.02,
      [
        [0.043, 1.03],
        [0.043, 1.1],
        [0.03, 1.115],
        [0.001, 1.115],
      ],
      14,
    );
    for (let i = 0; i < 4; i++) {
      g.mat(K.plain, 0xa8642a, 0.12);
      g.cyl(0.34 + (i % 2) * 0.075, 0.776, -0.12 + (i >> 1) * 0.08, 0.019, 0.842, 0.025, 9);
    }
    g.pop();
    /* trophies on two planks: small ones, and one enormous, for "Best Loser 1998" */ g.push();
    g.sub(-3.75, 0, -6.05, 0);
    g.mat(K.timber, 0x8a6236, 0.75);
    for (const y of [0.62, 1.12]) g.box(-0.72, y, -0.14, 0.72, y + 0.03, 0.14);
    for (const s of [-1, 1]) g.box(s * 0.7 - 0.02, 0, -0.14, s * 0.7 + 0.02, 1.5, 0.14);
    const cup = (x, y, k) => {
      g.mat(K.brass, 0xffffff, 0.22, 0.9);
      g.lathe(
        x,
        0,
        [
          [0.05 * k, y + 0.05 * k],
          [0.018 * k, y + 0.08 * k],
          [0.014 * k, y + 0.13 * k],
          [0.06 * k, y + 0.17 * k],
          [0.085 * k, y + 0.26 * k],
          [0.09 * k, y + 0.31 * k],
          [0.08 * k, y + 0.31 * k],
          [0.05 * k, y + 0.2 * k],
        ],
        14,
      );
      for (const s of [-1, 1])
        g.tube(
          [
            [x + s * 0.082 * k, y + 0.29 * k, 0],
            [x + s * 0.135 * k, y + 0.28 * k, 0],
            [x + s * 0.125 * k, y + 0.22 * k, 0],
            [x + s * 0.07 * k, y + 0.19 * k, 0],
          ],
          0.008 * k,
          5,
        );
      g.mat(K.timber, 0x2a1a12, 0.4);
      g.bx(x, y, 0, 0.12 * k, 0.05 * k, 0.12 * k, 'd');
    };
    for (let i = 0; i < 5; i++) cup(-0.56 + i * 0.27, 0.65, 0.75 + 0.25 * R());
    cup(-0.4, 1.15, 0.8);
    cup(0.18, 1.15, 1.75);
    cup(0.55, 1.15, 0.7);
    g.pop();
    /* bats in a rack, pads, a helmet, kit bags, a bucket of balls */ g.push();
    g.sub(-4.42, 0, -3.1, PI / 2);
    g.mat(K.galv, 0x7f8a8e, 0.5, 0.5);
    rod(g, [-0.55, 0.82, -0.04], [0.55, 0.82, -0.04], 0.014);
    for (const s of [-1, 1]) rod(g, [s * 0.55, 0, -0.04], [s * 0.55, 0.84, -0.04], 0.014);
    for (let i = 0; i < 5; i++) tilt(g, 0, 0, 0, 0, 0, 0, () => {});
    g.pop();
    for (let i = 0; i < 5; i++) {
      const z = -2.7 - i * 0.19;
      tilt(g, -4.38, 0.015, z, 0, -0.08, 0.115, g => {
        g.mat(K.wood, i % 2 ? 0xf0dcb4 : 0xe6cd9c, 0.45);
        g.box(-0.02, 0, -0.053, 0.012, 0.55, 0.053);
        g.quad([0.012, 0, 0.053], [0.012, 0, 0], [0.012, 0.52, 0], [0.012, 0.52, 0.053]);
        g.box(0.012, 0.02, -0.016, 0.03, 0.48, 0.016);
        g.mat(K.rubber, [0xc23a2a, 0x2f6fa8, 0x1f8a4a, 0x2a2c30, 0xe8a41c][i], 0.7);
        g.cyl(-0.004, 0.55, 0, 0.0155, 0.86, 0.0145, 9);
        g.mat(K.paint, [0xc23a2a, 0x2f6fa8, 0x1f8a4a, 0xe8a41c, 0x5a3a8a][i], 0.5);
        g.box(-0.0215, 0.34, -0.054, 0.0135, 0.46, 0.054);
      });
    }
    const pad = (x, z, a) =>
      tilt(g, x, 0.02, z, -0.12, a, 0, g => {
        g.mat(K.canvas, 0xf4f0e4, 0.8, 0, LITB);
        for (let i = 0; i < 7; i++) {
          const y = 0.02 + i * 0.072,
            k = i === 5 ? 0.125 : 0.095;
          g.box(-k, y, -0.035, k, y + 0.064, 0.045);
        }
        g.mat(K.leather, 0x6a4a2a, 0.7);
        for (const y of [0.14, 0.34]) g.box(-0.1, y, -0.038, 0.1, y + 0.022, 0.049);
      });
    pad(-4.3, -4.0, 1.4);
    pad(-4.28, -4.28, 1.7);
    const bag = (x, z, a, c, c2) => {
      g.push();
      g.sub(x, 0, z, a);
      g.mat(K.canvas, c, 0.8, 0, LITB);
      const S = 12;
      for (let i = 0; i < 1; i++) {
        const P = [];
        g.sheet(
          S,
          10,
          (u, v) => {
            const t = u * TAU,
              z = lerp(-0.44, 0.44, v),
              e = 1 - 0.22 * Math.pow(Math.abs(v * 2 - 1), 6);
            return [Math.sin(t) * 0.155 * e, 0.15 + Math.cos(t) * 0.145 * e, z];
          },
          (u, v) => [u, v * 0.9],
          { wrap: true },
        );
        void P;
      }
      for (const e of [-1, 1]) {
        g.mat(K.canvas, c2, 0.8);
        const c0 = g.vert(0, 0.15, e * 0.443, 0, 0, e, 0, 0),
          b = g.v;
        for (let j = 0; j <= 12; j++) {
          const t = (j / 12) * TAU;
          g.vert(Math.cos(t) * 0.121, 0.15 + Math.sin(t) * 0.113, e * 0.44, 0, 0, e, 0, 0);
        }
        for (let j = 0; j < 12; j++) e > 0 ? g.tri(c0, b + j, b + j + 1) : g.tri(c0, b + j + 1, b + j);
      }
      g.mat(K.leather, 0x2a2420, 0.7);
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.05, 0.295, -0.17],
            [s * 0.08, 0.4, -0.1],
            [s * 0.08, 0.42, 0],
            [s * 0.08, 0.4, 0.1],
            [s * 0.05, 0.295, 0.17],
          ],
          0.01,
          5,
        );
      g.pop();
    };
    bag(-3.45, -5.05, 0.35, 0x2a4a7a, 0xd8b23a);
    bag(-2.95, -5.35, -0.2, 0x7a2a26, 0x2a2420);
    g.mat(K.plastic, 0x2f6fa8, 0.45);
    g.lathe(
      -3.82,
      -4.72,
      [
        [0.11, 0.01],
        [0.145, 0.26],
        [0.155, 0.265],
        [0.14, 0.262],
        [0.11, 0.1],
      ],
      14,
    );
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = i ? 0.075 : 0;
      g.mat(K.leather, i % 3 ? 0x9a1f1a : 0xf0ece2, 0.5);
      g.ball(-3.82 + Math.sin(a) * r, 0.22 + (i % 2) * 0.02, -4.72 + Math.cos(a) * r, 0.036, 0.036, 9, 6, undefined, -1);
    }
    /* the water pot on its iron stand, with a ladle */ g.push();
    g.sub(0.02, 0, -2.62, 0);
    g.mat(K.metal, 0x2a2d30, 0.6, 0.4);
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3;
      g.tube(
        [
          [Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2],
          [Math.sin(a) * 0.13, 0.42, Math.cos(a) * 0.13],
        ],
        0.01,
        5,
      );
    }
    g.lathe(
      0,
      0,
      [
        [0.135, 0.41],
        [0.15, 0.42],
        [0.135, 0.43],
      ],
      16,
    );
    g.mat(K.terra, 0xc2703e, 0.85);
    g.lathe(
      0,
      0,
      [
        [0.05, 0.4],
        [0.17, 0.47],
        [0.215, 0.58],
        [0.19, 0.69],
        [0.095, 0.76],
        [0.085, 0.8],
        [0.105, 0.82],
        [0.085, 0.82],
      ],
      18,
    );
    g.mat(K.galv, 0xd4dadc, 0.25, 0.85);
    g.lathe(
      0,
      0,
      [
        [0.105, 0.824],
        [0.1, 0.834],
        [0.03, 0.842],
        [0.001, 0.842],
      ],
      14,
    );
    g.pop();
    /* THE SCOREBOARD, face to the street: planks on four posts, black panels, number plates on hooks */
    g.push();
    g.sub(2.95, 0, -1.75, -0.06);
    g.mat(K.timber, 0x7a5a36, 0.8);
    for (const x of [-1.72, -0.58, 0.58, 1.72]) {
      g.box(x - 0.045, 0, -0.075, x + 0.045, 3.12, 0.005);
      rod(g, Math.abs(x) < 1 ? [x, 0.9, -0.04] : [x, 1.9, -0.04], Math.abs(x) < 1 ? [x, 0.02, -0.62] : [x, 0.02, -1.02], 0.024, 6);
    }
    for (const y of [0.86, 3.02]) g.box(-1.8, y, -0.04, 1.8, y + 0.08, 0.045);
    g.box(-1.8, 0.86, -0.04, -1.72, 3.1, 0.045);
    g.box(1.72, 0.86, -0.04, 1.8, 3.1, 0.045);
    g.mat(K.timber, 0x6a4a2c, 0.85);
    for (let i = 0; i < 9; i++) g.box(-1.72, 0.945 + i * 0.2306, -0.028, 1.72, 0.945 + (i + 1) * 0.2306 - 0.006, 0.008, 'lr');
    g.mat(K.corrugated, 0x4f7a6a, 0.75, 0.25);
    {
      const a = [-1.95, 3.12, 0.36],
        b = [1.95, 3.12, 0.36],
        c = [1.95, 3.34, -0.42],
        d = [-1.95, 3.34, -0.42];
      g.quad(a, b, c, d);
      g.quad([d[0], d[1] - 0.012, d[2]], [c[0], c[1] - 0.012, c[2]], [b[0], b[1] - 0.012, b[2]], [a[0], a[1] - 0.012, a[2]]);
    }
    g.mat(K.metal, 0x8a8f94, 0.4, 0.7);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++)
        for (const s of [-0.075, 0.075])
          g.box(0.52 + i * 0.36 + s - 0.004, 2.595 - j * 0.46, 0.012, 0.52 + i * 0.36 + s + 0.004, 2.625 - j * 0.46, 0.032);
    /* a ladder for whoever hangs the numbers */ g.mat(K.bamboo, 0xe0c48c, 0.7);
    for (const x of [-1.62, -1.26]) rod(g, [x, 0.02, 0.62], [x, 2.55, 0.1], 0.021, 7);
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.6) / 7.6;
      rod(g, [-1.66, 0.02 + 2.53 * t, 0.62 - 0.52 * t], [-1.22, 0.02 + 2.53 * t, 0.62 - 0.52 * t], 0.014, 6);
    }
    /* its back: cork, pins, red thread, and a lamp over it */ g.mat(K.coir, 0xb98a56, 0.95);
    g.box(-1.7, 1.02, -0.098, 1.7, 2.78, -0.078, 'f');
    g.mat(K.timber, 0x3a2716, 0.6);
    for (const [a, b, c, d] of [
      [-1.74, 0.98, 1.74, 1.03],
      [-1.74, 2.77, 1.74, 2.82],
      [-1.74, 1.03, -1.69, 2.77],
      [1.69, 1.03, 1.74, 2.77],
    ])
      g.box(a, b, -0.11, c, d, -0.076);
    {
      const P = [
        [1.02, 2.44],
        [0.08, 2.62],
        [1.53, 2.58],
        [-0.64, 2.62],
        [0.98, 1.62],
        [0.08, 1.8],
      ];
      for (const [x, y] of P) {
        g.mat(K.plastic, 0xd8321f, 0.35);
        g.ball(x, y, -0.116, 0.016, 0.016, 8, 5, undefined, -1);
      }
      g.mat(K.rope, 0xb8241c, 0.7);
      for (const [a, b] of [
        [0, 1],
        [2, 3],
        [4, 5],
      ])
        g.tube(
          [
            [...P[a], -0.118],
            [lerp(P[a][0], P[b][0], 0.5), lerp(P[a][1], P[b][1], 0.5) - 0.018, -0.124],
            [...P[b], -0.118],
          ],
          0.0032,
          4,
        );
    }
    g.mat(K.metal, 0x2b3134, 0.45, 0.5);
    g.tube(
      [
        [0, 3.02, -0.05],
        [0, 3.1, -0.22],
        [0, 3.02, -0.44],
      ],
      0.012,
      6,
    );
    tilt(g, 0, 3.02, -0.44, -0.5, 0, 0, g => {
      g.lathe(
        0,
        0,
        [
          [0.12, -0.11],
          [0.07, -0.03],
          [0.02, 0.02],
        ],
        14,
      );
      g.lathe(
        0,
        0,
        [
          [0.02, 0.012],
          [0.067, -0.036],
          [0.117, -0.112],
        ],
        14,
      );
      g.mat(K.plain, 0xffd08a, 0.4, 0, 0.95);
      g.ball(0, -0.055, 0, 0.032, 0.036, 9, 6, undefined, -1);
    });
    g.pop();
    /* the roller, stumps, the flag with the jackfruit */ g.push();
    g.sub(4.05, 0, -4.9, 0.5);
    g.mat(K.concrete, 0xb0aa9e, 0.85);
    disk(g, 0, 0.3, 0, 0, 0.3, 0.78, 24);
    g.mat(K.metal, 0x3a4246, 0.5, 0.6);
    for (const s of [-1, 1]) {
      disk(g, s * 0.4, 0.3, 0, 0, 0.035, 0.05, 10);
      g.tube(
        [
          [s * 0.43, 0.3, 0],
          [s * 0.43, 0.34, 0.55],
          [s * 0.22, 0.88, 1.1],
        ],
        0.018,
        6,
      );
    }
    rod(g, [-0.26, 0.88, 1.1], [0.26, 0.88, 1.1], 0.021, 7);
    g.pop();
    g.mat(K.wood, 0xe6cd9c, 0.45);
    for (let i = 0; i < 3; i++) {
      const x = 1.62 + (i - 1) * 0.11;
      g.cyl(x, 0, -4.05, 0.018, 0.71, 0.018, 9);
    }
    for (const s of [-1, 1]) rod(g, [1.62 + s * 0.055 - 0.05, 0.722, -4.05], [1.62 + s * 0.055 + 0.05, 0.722, -4.05], 0.007, 6);
    bam();
    g.cyl(4.72, 0, -0.55, 0.034, 5.0, 0.022, 9);
    g.mat(K.cotton, 0x1f6b45, 0.85);
    g.sheet(
      12,
      5,
      (u, v) => [4.74 + u * 1.15, 4.9 - v * 0.72 - 0.05 * u, -0.55 + 0.03 * Math.sin(u * 7), 1, u],
      (u, v) => [u * 1.1, v * 0.7],
      { back: true },
    );
    g.mat(K.cotton, 0xf0b429, 0.85);
    for (const s of [1, -1])
      g.sheet(
        12,
        1,
        (u, v) => [
          4.74 + (s > 0 ? u : 1 - u) * 1.15,
          4.64 - v * 0.2 - 0.05 * (s > 0 ? u : 1 - u),
          -0.55 + 0.03 * Math.sin((s > 0 ? u : 1 - u) * 7) + s * 0.004,
          1,
          s > 0 ? u : 1 - u,
        ],
        (u, v) => [u * 1.1, v * 0.2],
        {},
      );
    /* a lantern on the ridge pole for the long nights */ g.mat(K.metal, 0x8a6a2a, 0.35, 0.7);
    g.push();
    g.sub(-2.2, 0, -4.35);
    rod(g, [0, 2.75, 0], [0, HR, 0], 0.004, 4);
    g.lathe(
      0,
      0,
      [
        [0.07, 2.4],
        [0.075, 2.42],
        [0.05, 2.46],
      ],
      12,
    );
    g.lathe(
      0,
      0,
      [
        [0.05, 2.62],
        [0.085, 2.64],
        [0.03, 2.72],
        [0.012, 2.76],
      ],
      12,
    );
    g.mat(K.plain, 0xffe0a8, 0.3, 0, 0.95);
    g.lathe(
      0,
      0,
      [
        [0.048, 2.46],
        [0.058, 2.54],
        [0.048, 2.62],
      ],
      12,
    );
    g.pop();
  }
  /* the face of the scoreboard: the club has been losing since 1987 */
  function score(k, w, h) {
    k.fillStyle = '#141a16';
    k.fillRect(0, 0, w, h);
    letter(k, 'फणस क्रिकेट क्लब', w * 0.5, h * 0.09, h * 0.13, { f: YO, wt: 400, c: '#f0b429', max: w * 0.9 });
    const row = (y, t, n) => {
      letter(k, t, w * 0.05, y, h * 0.13, { al: 'left', c: '#f3efe2', max: w * 0.5 });
      [...n].forEach((c, i) => {
        const x = w * (0.648 + i * 0.1053);
        k.fillStyle = '#f3efe2';
        k.fillRect(x - w * 0.042, y - h * 0.085, w * 0.084, h * 0.165);
        letter(k, c, x, y + h * 0.008, h * 0.16, { c: '#141a16' });
      });
    };
    row(h * 0.3, 'RUNS', '047');
    row(h * 0.51, 'WICKETS', '008');
    row(h * 0.72, 'TARGET', '212');
    letter(k, 'FANAS C.C.  ·  STILL BELIEVING SINCE 1987', w * 0.5, h * 0.92, h * 0.075, { c: '#9fd0a8', max: w * 0.92 });
    worn(k, w, h, 23, 0.5);
  }
  /* and its back: the city as they see it, three sketches, the side for tonight */
  function plan(k, w, h) {
    const R = RNG(88),
      G = typeof KHEL !== 'undefined' ? KHEL : null;
    k.fillStyle = '#a97a48';
    k.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      k.fillStyle = R.b(0.5) ? `rgba(70,40,18,${R.r(0.1, 0.34)})` : `rgba(226,186,130,${R.r(0.1, 0.3)})`;
      k.fillRect(R() * w, R() * h, R.r(1, 5), R.r(1, 3));
    }
    const paper = (x, y, a, b, r, c = '#f3ead2') => {
        k.save();
        k.translate(x + a / 2, y + b / 2);
        k.rotate(r);
        k.translate(-a / 2, -b / 2);
        k.fillStyle = '#0005';
        k.fillRect(4, 5, a, b);
        k.fillStyle = c;
        k.fillRect(0, 0, a, b);
      },
      pin = x => {
        k.fillStyle = '#c8321f';
        k.beginPath();
        k.arc(x, 9, 6, 0, TAU);
        k.fill();
      };
    /* the map: sea, streets, three rings of red pencil */ const mw = w * 0.33,
      mh = h * 0.9,
      X = x => ((x + 1900) / 3900) * mw,
      Y = z => ((z + 2900) / 5300) * mh;
    paper(w * 0.018, h * 0.05, mw, mh, -0.012, '#bcd0d2');
    k.save();
    k.beginPath();
    k.rect(0, 0, mw, mh);
    k.clip();
    if (typeof MAP !== 'undefined' && MAP.edges) {
      k.fillStyle = '#efe5cb';
      for (const r of MAP.blocks) {
        if (!r || r.length < 6) continue;
        k.beginPath();
        for (let i = 0; i < r.length; i += 2) k[i ? 'lineTo' : 'moveTo'](X(r[i]), Y(r[i + 1]));
        k.closePath();
        k.fill();
      }
      k.strokeStyle = '#8a7a5a';
      k.lineWidth = 1.1;
      for (const e of MAP.edges) {
        if (e.cls > 2) continue;
        k.beginPath();
        for (let i = 0; i < e.p.length; i += 2) k[i ? 'lineTo' : 'moveTo'](X(e.p[i]), Y(e.p[i + 1]));
        k.stroke();
      }
    }
    k.restore();
    k.strokeStyle = '#c4261a';
    k.lineWidth = 4;
    for (const [x, z, t] of [
      [1388, -2336, '1'],
      [-1092, -2428, '2'],
      [1560, 420, '3'],
    ]) {
      k.beginPath();
      k.ellipse(X(x), Y(z), 19, 16, 0.3, 0, TAU * 0.96);
      k.stroke();
      letter(k, t, X(x) + 27, Y(z) - 14, 30, { c: '#c4261a' });
    }
    pin(mw / 2);
    k.restore();
    /* three sketches */ const N = [
      ['1', 'CHAKRAVADH', 'lends 100, wants 400'],
      ['2', 'HOUSE FULL', 'false tickets, real tears'],
      ['3', 'THE LAUNCH', 'comes in with the tide'],
    ];
    N.forEach(([n, t, u], i) => {
      const a = w * 0.205,
        b = h * 0.4,
        x = w * (0.375 + (i % 2) * 0.215),
        y = h * (i > 1 ? 0.53 : 0.06);
      paper(x, y, a, b, [-0.03, 0.025, 0.018][i]);
      pin(a / 2);
      k.strokeStyle = '#3a3026';
      k.lineWidth = 2.5;
      k.beginPath();
      if (i === 0) {
        k.rect(a * 0.16, b * 0.28, a * 0.16, b * 0.38);
        k.rect(a * 0.68, b * 0.28, a * 0.16, b * 0.38);
        k.rect(a * 0.12, b * 0.17, a * 0.76, b * 0.12);
        for (let q = 0; q < 5; q++) {
          k.moveTo(a * (0.36 + q * 0.07), b * 0.33);
          k.lineTo(a * (0.36 + q * 0.07), b * 0.66);
        }
      } else if (i === 1) {
        k.rect(a * 0.22, b * 0.34, a * 0.4, b * 0.3);
        k.moveTo(a * 0.8, b * 0.4);
        k.arc(a * 0.7, b * 0.4, a * 0.1, 0, TAU);
        k.moveTo(a * 0.26, b * 0.34);
        k.lineTo(a * 0.34, b * 0.18);
        k.lineTo(a * 0.56, b * 0.18);
        k.lineTo(a * 0.6, b * 0.34);
      } else {
        k.moveTo(a * 0.12, b * 0.5);
        k.lineTo(a * 0.22, b * 0.64);
        k.lineTo(a * 0.76, b * 0.64);
        k.lineTo(a * 0.9, b * 0.44);
        k.lineTo(a * 0.12, b * 0.5);
        k.rect(a * 0.36, b * 0.3, a * 0.22, b * 0.18);
        k.moveTo(a * 0.08, b * 0.7);
        k.quadraticCurveTo(a * 0.3, b * 0.64, a * 0.5, b * 0.7);
        k.quadraticCurveTo(a * 0.7, b * 0.76, a * 0.92, b * 0.7);
      }
      k.stroke();
      letter(k, n + '  ' + t, a / 2, b * 0.79, 27, { c: '#7a2a1c', max: a * 0.9 });
      letter(k, u, a / 2, b * 0.91, 20, { c: '#4a3e30', max: a * 0.9 });
      k.restore();
    });
    /* the side for tonight */ {
      const a = w * 0.195,
        b = h * 0.88,
        x = w * 0.785,
        y = h * 0.06;
      paper(x, y, a, b, 0.014, '#fbf5e4');
      pin(a / 2);
      letter(k, 'संघ', a / 2, 44, 38, { f: YO, wt: 400, c: '#1f6b45' });
      letter(k, 'THE SIDE', a / 2, 80, 27, { c: '#1f6b45' });
      const L = ['Arjun (capt.)'].concat(
        G ? G.crew.map(c => G.CREW[c].n.replace(/^(Pahelwan|Professor) /, '')) : ['Meter Mohan', 'Rukhsana'],
      );
      for (let i = 0; i < 5; i++) {
        const Y0 = 118 + i * 34;
        k.fillStyle = '#c9b88e';
        k.fillRect(a * 0.08, Y0 + 14, a * 0.84, 1.5);
        letter(k, i + 1 + '.', a * 0.08, Y0, 25, { al: 'left', c: '#8a7a5a' });
        if (L[i]) letter(k, L[i], a * 0.22, Y0, 26, { al: 'left', c: '#23211c', max: a * 0.7 });
      }
      letter(k, 'Crooks only.', a / 2, b - 66, 26, { c: '#a8201c' });
      letter(k, 'Rule 1. There is no rule 2.', a / 2, b - 38, 19, { c: '#4a3e30', max: a * 0.9 });
      k.restore();
    }
  }
  add('club', 399.1, 121.8, -1.548, {
    build: buildClub,
    r: 180,
    lamp: [[-5.35, 0.75, 2.3, 4]],
    light: [
      [-2.2, -4.3, 0.85, 6.5, 0],
      [2.95, -2.7, 0.6, 4.5, 0],
    ],
    glow: [
      [-2.2, 2.54, -4.35, 0.46, 1.5, 0.9, 0.42],
      [2.96, 2.9, -2.25, 0.34, 1.5, 0.85, 0.36],
    ],
    solid: [
      [-4.75, -2.25, 0.05, 0.05, 2.2],
      [-4.75, -4.35, 0.06, 0.06, 3.4],
      [-4.75, -6.45, 0.05, 0.05, 2.2],
      [0.35, -2.25, 0.05, 0.05, 2.2],
      [0.35, -4.35, 0.06, 0.06, 3.4],
      [0.35, -6.45, 0.05, 0.05, 2.2],
      [-2.2, -4.35, 0.06, 0.06, 3.3],
      [-2.2, -6.42, 2.5, 0.06, 2.1],
      [-4.72, -4.95, 0.05, 1.45, 2.2],
      [-2.3, -3.55, 0.42, 0.42, 0.75, 0.22],
      [-0.62, -5.55, 0.72, 0.34, 0.78],
      [-3.75, -6.05, 0.74, 0.17, 1.5],
      [-4.38, -3.1, 0.1, 0.55, 0.86],
      [0.02, -2.62, 0.21, 0.21, 0.84],
      [2.95, -1.75, 1.8, 0.12, 3.1, -0.06],
      [4.05, -4.9, 0.48, 0.33, 0.6, 0.5],
      [4.72, -0.55, 0.05, 0.05, 5],
    ],
    boards: [
      { x: 2.95 + 0.013 * Math.sin(-0.06), y: 1.98, z: -1.75 + 0.013, yaw: -0.06, w: 3.42, h: 2.05, cell: [0, 0, 1024, 500], draw: score },
      {
        x: 2.95 - 0.101 * Math.sin(-0.06),
        y: 1.9,
        z: -1.75 - 0.101 * Math.cos(0.06),
        yaw: PI - 0.06,
        w: 3.36,
        h: 1.72,
        cell: [0, 500, 1024, 524],
        draw: plan,
        plan: 1,
      },
    ],
  });
}
