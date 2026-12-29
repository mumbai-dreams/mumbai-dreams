/* ============================================================
   16cf  THREE CORNERS OF THE LANE near the garage, for the side stories:
         rege   the door of a retired liftman. He has taken the two gates of his lift home with him, and the half-moon over it that shows the floors
         darzi  a tailor under an awning, in the mouth of the gap between two houses. The gap ends half a metre wide: a dog gets through, a man does not
         nook   the quiet yard behind those houses: a tap, a washing line, and a dry place under the bonnet of an old cab. From there one sees through the gap one
                thing only, forty steps away: the liftman's door
   LANES.gate(outer, inner)  how far the gates stand open, 0 to 1 · LANES.floor(n) where the needle stands, 0 = ground · LANES.lamp(k) his light, 0 to 1
   LANES.on.board / name / roof: what the story has left there · LANES.W(set, x, z) = a place of a set in the world · LANES.edge() = the edge of the outer gate, where a hand takes hold of it
   ============================================================ */
const LANES = {
  a: 0,
  b: 0,
  a1: 0,
  b1: 0,
  n: 3,
  n1: 3,
  k: 1,
  k1: 1,
  on: { board: 0, name: 0, roof: 1, water: 0, sack: 0 },
  m: {},
  t: 0,
  ph: 0,
};
{
  const { add, tilt, rod, disk, letter, worn, YO, LITB } = SETS;
  const iron = (g, c = 0x3a3c3e, r = 0.55) => g.mat(K.paint, c, r, 0.25),
    brass = g => g.mat(K.brass, 0xffffff, 0.3, 0.85),
    wood = (g, c = 0x6a4426) => g.mat(K.wood, c, 0.55),
    pot = (g, x, z, r, h, c) => {
      /* an oil tin with a plant in it: every balcony has one */ g.mat(K.paint, c, 0.45, 0.3);
      g.lathe(
        x,
        z,
        [
          [r, 0],
          [r, h],
          [r * 1.03, h + 0.004],
          [r * 0.96, h + 0.002],
          [r * 0.95, h - 0.03],
        ],
        14,
      );
      g.mat(K.plain, 0x3a2a1c, 0.98);
      g.disc(x, h - 0.03, z, r * 0.95, 12);
    },
    leaf = (g, x, y, z, a, l, w, up, c) => {
      const s = Math.sin(a),
        q = Math.cos(a);
      g.mat(K.plain, c, 0.6);
      g.sheet(
        3,
        2,
        (u, v) => {
          const b = w * Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.04)) * (v - 0.5),
            r = l * u,
            y1 = up * u - 0.6 * l * u * u + 0.02 * Math.abs(v - 0.5);
          return [x + s * r + q * b, y + y1, z + q * r - s * b];
        },
        (u, v) => [u * 0.1, v * 0.05],
        { back: true },
      );
    };

  /* ---------- 1. THE LIFTMAN'S DOOR. x to the right of somebody who stands in the lane, z out to the lane, y from the pavement ---------- */
  function buildRege(g) {
    /* his piece of the wall, whitewashed by himself, a dark red dado below, a line of blue between */
    g.mat(K.plaster, 0xb9cdb6, 0.92);
    g.box(-1.42, 0.92, -0.05, 2.42, 3.18, 0.028, 'b');
    g.mat(K.plaster, 0x7a3a30, 0.9);
    g.box(-1.42, 0, -0.05, 2.42, 0.9, 0.032, 'b');
    g.mat(K.paint, 0x2c4f7a, 0.7);
    g.box(-1.42, 0.9, -0.05, 2.42, 0.922, 0.035, 'b');
    /* the front of his lift, set before the door of the house: two posts, a lintel, worn round at the height of a shoulder. Between curtain and gates there is just room for one man */
    g.mat(K.stone, 0x8d8476, 0.8);
    for (const s of [-1, 1]) {
      g.box(s < 0 ? -0.64 : 0.5, 0, 0, s < 0 ? -0.5 : 0.64, 2.12, 0.52);
      g.box(s < 0 ? -0.665 : 0.475, 0, 0.36, s < 0 ? -0.475 : 0.665, 0.16, 0.545);
    }
    g.box(-0.69, 2.12, 0, 0.69, 2.3, 0.545);
    g.box(-0.73, 2.3, 0, 0.73, 2.345, 0.59);
    /* threshold and one step, hollow in the middle after eighty years */
    g.mat(K.basalt, 0x6b6964, 0.62);
    g.box(-0.5, 0, 0, 0.5, 0.17, 0.52);
    g.sheet(
      14,
      5,
      (u, v) => [lerp(-0.72, 0.72, u), 0.168 - 0.014 * Math.exp(-(((u - 0.5) * 5) ** 2)) * Math.sin(v * PI * 0.5), lerp(0.52, 0.74, v)],
      (u, v) => [u * 1.44, v * 0.22],
      {},
    );
    g.box(-0.72, 0, 0.52, 0.72, 0.153, 0.74, 't');
    /* behind the gates it is dark: his curtain hangs there (drawn apart, it glows). The sides are the panels of the old cabin, polished by thirty-eight years of sleeves */
    g.mat(K.plain, 0x120d0a, 0.95);
    g.box(-0.5, 0.17, 0.0, 0.5, 2.12, 0.03, 'b');
    wood(g, 0x6b3d1e);
    for (const s of [-1, 1]) {
      g.box(s < 0 ? -0.5 : 0.484, 0.17, 0.03, s < 0 ? -0.484 : 0.5, 2.12, 0.375);
      for (const y of [0.3, 1.0, 1.72]) g.box(s < 0 ? -0.488 : 0.474, y, 0.05, s < 0 ? -0.474 : 0.488, y + 0.045, 0.36);
    }
    /* the handle with which he stopped it at the floors, on its drum */
    brass(g);
    disk(g, 0.468, 1.16, 0.2, 0, 0.072, 0.034, 20);
    rod(g, [0.45, 1.16, 0.2], [0.44, 1.27, 0.235], 0.009, 7);
    g.mat(K.wood, 0x1c1410, 0.35);
    g.ball(0.438, 1.285, 0.24, 0.021, 0.024, 10, 7);
    /* the rails of the gates */
    iron(g);
    g.box(-0.5, 0.17, 0.455, 0.5, 0.182, 0.495);
    g.box(-0.5, 2.085, 0.455, 0.5, 2.12, 0.495);
    brass(g);
    g.box(-0.5, 0.17, 0.382, 0.5, 0.18, 0.418);
    g.box(-0.5, 2.09, 0.382, 0.5, 2.12, 0.418);
    /* the bench of stone beside every old door of these lanes */
    g.mat(K.basalt, 0x74716b, 0.5);
    g.sheet(
      16,
      6,
      (u, v) => [
        lerp(0.78, 2.3, u),
        0.44 - 0.01 * Math.exp(-(((u - 0.32) * 6) ** 2)) - 0.008 * Math.exp(-(((u - 0.74) * 6) ** 2)),
        lerp(0.03, 0.56, v),
      ],
      (u, v) => [u * 1.5, v * 0.5],
      {},
    );
    g.box(0.78, 0.39, 0.03, 2.3, 0.432, 0.56, 't');
    g.mat(K.stone, 0x8a8173, 0.85);
    g.box(0.84, 0, 0.03, 2.24, 0.39, 0.5);
    g.mat(K.plaster, 0x7a3a30, 0.9);
    for (const x of [1.1, 1.54, 1.98]) {
      g.box(x - 0.13, 0.08, 0.5, x + 0.13, 0.3, 0.508, 'b');
    }
    /* the window over it: frame, sill, seven bars, two shutters that are never shut */
    wood(g, 0x5d3b22);
    g.box(1.0, 1.1, 0.02, 1.06, 2.02, 0.09);
    g.box(1.88, 1.1, 0.02, 1.94, 2.02, 0.09);
    g.box(1.0, 1.98, 0.02, 1.94, 2.04, 0.09);
    g.box(0.96, 1.06, 0.02, 1.98, 1.11, 0.13);
    iron(g, 0x2e3032);
    for (let i = 0; i < 7; i++) rod(g, [1.12 + i * 0.117, 1.11, 0.062], [1.12 + i * 0.117, 1.98, 0.062], 0.006, 5);
    for (const y of [1.4, 1.7]) g.box(1.06, y - 0.004, 0.058, 1.88, y + 0.004, 0.068);
    for (const s of [-1, 1])
      tilt(g, s < 0 ? 1.0 : 1.94, 1.11, 0.08, 0, s < 0 ? -0.32 : 0.32, 0, g => {
        wood(g, 0x3f6a5c);
        const a = s < 0 ? -0.44 : 0,
          b = s < 0 ? 0 : 0.44;
        g.box(a, 0, 0, a + 0.05, 0.87, 0.028);
        g.box(b - 0.05, 0, 0, b, 0.87, 0.028);
        for (const y of [0, 0.41, 0.82]) g.box(a, y, 0, b, y + 0.05, 0.028);
        for (let i = 0; i < 9; i++)
          for (const y of [0.05, 0.46])
            g.box(a + 0.05, y + 0.004 + i * 0.04, 0.004 + (i % 2) * 0.002, b - 0.05, y + 0.032 + i * 0.04, 0.018);
      });
    /* on the lintel the half-moon of the lift in its own old board: a brass rim round an enamel plate (painted below), the hub of the needle */
    wood(g, 0x5d3b22);
    g.box(-0.44, 2.345, 0.4, 0.44, 2.85, 0.462);
    g.box(-0.47, 2.85, 0.385, 0.47, 2.885, 0.482);
    brass(g);
    for (let i = 0; i < 18; i++) {
      const a = PI - (PI * i) / 18,
        b = PI - (PI * (i + 1)) / 18;
      rod(g, [Math.cos(a) * 0.36, 2.44 + Math.sin(a) * 0.36, 0.475], [Math.cos(b) * 0.36, 2.44 + Math.sin(b) * 0.36, 0.475], 0.013, 6);
    }
    rod(g, [-0.372, 2.435, 0.475], [0.372, 2.435, 0.475], 0.014, 6);
    disk(g, 0, 2.47, 0.485, 2, 0.03, 0.03, 14);
    /* a letter box, a nail with a key, an umbrella that waits for June, his slippers */
    iron(g, 0x8c2f22);
    g.box(-1.16, 1.12, 0.03, -0.86, 1.42, 0.13);
    g.mat(K.plain, 0x0d0b0a, 0.9);
    g.box(-1.1, 1.36, 0.129, -0.92, 1.375, 0.1325);
    g.mat(K.canvas, 0x1c1c20, 0.85);
    g.tube(
      [
        [-0.82, 0.05, 0.12],
        [-0.8, 0.45, 0.075],
        [-0.785, 0.78, 0.05],
      ],
      0.022,
      7,
      0.036,
    );
    wood(g, 0x7a4a26);
    g.tube(
      [
        [-0.785, 0.78, 0.05],
        [-0.78, 0.9, 0.045],
        [-0.76, 0.95, 0.055],
        [-0.735, 0.93, 0.07],
      ],
      0.009,
      6,
    );
    g.mat(K.leather, 0x5a3420, 0.6);
    for (const [x, z, a] of [
      [-0.94, 0.44, 0.1],
      [-0.82, 0.42, -0.04],
    ]) {
      g.push();
      g.sub(x, 0, z, a);
      g.box(-0.045, 0, -0.13, 0.045, 0.014, 0.13);
      g.sheet(
        6,
        3,
        (u, v) => [lerp(-0.047, 0.047, u), 0.014 + 0.045 * Math.sin(u * PI), lerp(0.02, 0.1, v)],
        (u, v) => [u * 0.1, v * 0.1],
        { back: true },
      );
      g.pop();
    }
    /* three tins with green in them on the end of the bench, and one that has given up */
    pot(g, 2.52, 0.2, 0.105, 0.24, 0xb8862a);
    pot(g, 2.55, 0.46, 0.09, 0.2, 0x2f6a8c);
    pot(g, -1.24, 0.2, 0.11, 0.26, 0xa8372a);
    const R = RNG(41);
    for (const [x, y, z, n, l, c] of [
      [2.52, 0.2, 0.2, 26, 0.3, 0x3f7a35],
      [2.55, 0.17, 0.46, 18, 0.2, 0x5f8f3a],
      [-1.24, 0.23, 0.2, 30, 0.36, 0x2f6a30],
    ])
      for (let i = 0; i < n; i++)
        leaf(g, x + R.r(-0.03, 0.03), y, z + R.r(-0.03, 0.03), R() * TAU, l * R.r(0.6, 1), l * 0.24, l * R.r(0.5, 1.5), c);
    /* over the board, on a swan's neck, the lamp with its green shade, as over old shop signs; the bulb is drawn apart */
    iron(g, 0x2b2d2f);
    g.tube(
      [
        [0, 2.98, 0.03],
        [0, 3.2, 0.1],
        [0, 3.38, 0.34],
        [0, 3.4, 0.64],
        [0, 3.3, 0.88],
        [0, 3.2, 0.94],
      ],
      0.013,
      7,
    );
    rod(g, [0, 2.7, 0.03], [0, 3.33, 0.24], 0.008, 5);
    disk(g, 0, 2.98, 0.035, 2, 0.05, 0.016, 12);
    g.mat(K.paint, 0x2d5a44, 0.35, 0.2);
    g.lathe(
      0,
      0.94,
      [
        [0.03, 3.21],
        [0.055, 3.18],
        [0.2, 3.09],
        [0.203, 3.084],
      ],
      22,
    );
    g.mat(K.paint, 0xf2efe4, 0.4, 0, LITB * 3);
    g.lathe(
      0,
      0.94,
      [
        [0.198, 3.084],
        [0.05, 3.172],
        [0.001, 3.176],
      ],
      22,
    );
  }
  /* what is painted there */
  const floorPlate = (k, w, h) => {
    k.fillStyle = '#4a2e1a';
    k.fillRect(0, 0, w, h);
    k.save();
    k.beginPath();
    k.arc(w / 2, h - 2, w * 0.468, PI, 0);
    k.closePath();
    k.fillStyle = '#15171a';
    k.fill();
    k.clip();
    ['G', '1', '2', '3', '4'].forEach((t, i) => {
      const a = PI - (PI * (i + 0.5)) / 5,
        r = w * 0.362;
      letter(k, t, w / 2 + Math.cos(a) * r, h - 4 - Math.sin(a) * r, h * 0.23, {
        c: '#f3ecd6',
        f: '"Barlow Condensed",sans-serif',
        wt: 600,
      });
    });
    k.strokeStyle = '#f3ecd6';
    k.lineWidth = 3;
    for (let i = 0; i <= 20; i++) {
      const a = PI - (PI * i) / 20,
        r0 = w * 0.27,
        r1 = w * (i % 4 === 2 ? 0.245 : 0.255);
      k.beginPath();
      k.moveTo(w / 2 + Math.cos(a) * r0, h - 4 - Math.sin(a) * r0);
      k.lineTo(w / 2 + Math.cos(a) * r1, h - 4 - Math.sin(a) * r1);
      k.stroke();
    }
    k.restore();
    worn(k, w, h, 7, 0.25);
  };
  LANES.rege = add('rege', 85.47, -1071.9, 0.2144, {
    r: 120,
    build: buildRege,
    boards: [
      { x: 0, y: 2.62, z: 0.4665, w: 0.74, h: 0.37, cell: [0, 0, 600, 300], draw: floorPlate },
      {
        x: -1.01,
        y: 1.66,
        z: 0.036,
        w: 0.44,
        h: 0.22,
        cell: [0, 304, 440, 220],
        draw(k, w, h) {
          k.fillStyle = '#143a63';
          k.fillRect(0, 0, w, h);
          k.strokeStyle = '#f2efe4';
          k.lineWidth = 5;
          k.strokeRect(9, 9, w - 18, h - 18);
          letter(k, 'व. म. रेगे', w / 2, h * 0.36, h * 0.36, { c: '#f7f3e6', max: w * 0.8 });
          letter(k, 'V. M. REGE, LIFTMAN (RETD.)', w / 2, h * 0.7, h * 0.15, {
            c: '#f7f3e6',
            f: '"Barlow Condensed",sans-serif',
            max: w * 0.84,
          });
          worn(k, w, h, 11, 0.7);
        },
      },
      {
        x: 0,
        y: 2.215,
        z: 0.549,
        w: 0.52,
        h: 0.105,
        cell: [0, 528, 520, 105],
        draw(k, w, h) {
          k.fillStyle = '#b8923f';
          k.fillRect(0, 0, w, h);
          k.strokeStyle = '#5a4316';
          k.lineWidth = 3;
          k.strokeRect(6, 6, w - 12, h - 12);
          letter(k, 'SIX PERSONS. NO DOGS.', w / 2, h * 0.54, h * 0.52, {
            c: '#2a1e08',
            f: '"Barlow Condensed",sans-serif',
            max: w * 0.88,
          });
          worn(k, w, h, 13, 0.4);
        },
      },
    ],
    solid: [
      [1.54, 0.29, 0.77, 0.28, 0.44],
      [0, 0.36, 0.72, 0.37, 2.3],
      [2.54, 0.33, 0.13, 0.24, 0.4],
      [-1.24, 0.2, 0.12, 0.12, 0.5],
    ],
  });

  /* ---------- 2. DILIP MASTER, ALTERATIONS. z out to the lane ---------- */
  function buildDarzi(g) {
    /* two bamboos, a sheet of blue tarpaulin over them, tied to the pipes of the houses */
    g.mat(K.bamboo, 0xcaa762, 0.7);
    for (const s of [-1, 1]) rod(g, [s * 0.98, 0, 0.72], [s * 0.96, 2.16, 0.74], 0.022, 7);
    rod(g, [-1.12, 2.15, 0.74], [1.12, 2.17, 0.74], 0.018, 7);
    rod(g, [-1.1, 2.46, -0.62], [1.1, 2.45, -0.62], 0.018, 7);
    g.mat(K.tarp, 0x2f5f9a, 0.8, 0, LITB);
    g.sheet(
      16,
      10,
      (u, v) => {
        const sag = 0.1 * Math.sin(u * PI) * Math.sin(v * PI) + 0.02 * Math.sin(u * 19 + v * 4);
        return [lerp(-1.2, 1.2, u), lerp(2.5, 2.16, v) - sag, lerp(-0.72, 0.96, v)];
      },
      (u, v) => [u * 2.4, v * 1.7],
      { back: true },
    );
    g.sheet(
      16,
      2,
      (u, v) => [lerp(-1.2, 1.2, u), 2.16 - v * (0.15 + 0.03 * Math.sin(u * 40)), 0.96 + 0.012 * v],
      (u, v) => [u * 2.4, v * 0.16],
      { back: true },
    );
    /* the sewing machine on its iron legs: table, treadle, wheel, the black arm with gold lines, a reel of thread */
    g.push();
    g.sub(-0.38, 0, 0.18, 0);
    iron(g, 0x1f2123);
    for (const s of [-1, 1]) {
      rod(g, [s * 0.36, 0.02, -0.16], [s * 0.33, 0.7, -0.02], 0.014, 6);
      rod(g, [s * 0.36, 0.02, 0.18], [s * 0.33, 0.7, 0.02], 0.014, 6);
      rod(g, [s * 0.36, 0.02, -0.18], [s * 0.36, 0.02, 0.2], 0.013, 6);
      rod(g, [s * 0.345, 0.34, -0.1], [s * 0.345, 0.34, 0.11], 0.009, 5);
    }
    rod(g, [-0.36, 0.1, 0.0], [0.36, 0.1, 0.0], 0.011, 6);
    tilt(g, 0, 0.11, 0.0, 0.2, 0, 0, g => {
      for (let i = 0; i < 6; i++) g.box(-0.2, -0.006, -0.13 + i * 0.05, 0.2, 0.006, -0.11 + i * 0.05);
      g.box(-0.21, -0.007, -0.14, -0.19, 0.007, 0.15);
      g.box(0.19, -0.007, -0.14, 0.21, 0.007, 0.15);
    });
    g.tube(
      Array.from({ length: 17 }, (_, i) => [0.3, 0.34 + 0.15 * Math.sin((i / 16) * TAU), 0.15 * Math.cos((i / 16) * TAU)]),
      0.011,
      6,
    );
    for (let i = 0; i < 3; i++)
      rod(
        g,
        [0.3, 0.34 - 0.15 * Math.sin((i * PI) / 3), -0.15 * Math.cos((i * PI) / 3)],
        [0.3, 0.34 + 0.15 * Math.sin((i * PI) / 3), 0.15 * Math.cos((i * PI) / 3)],
        0.006,
        5,
      );
    wood(g, 0x7a4a26);
    g.box(-0.46, 0.7, -0.22, 0.46, 0.735, 0.22);
    iron(g, 0x101214, 0.3);
    g.box(-0.2, 0.735, -0.085, 0.2, 0.752, 0.085);
    g.tube(
      [
        [0.15, 0.75, 0],
        [0.15, 0.93, 0],
        [0.13, 0.985, 0],
        [0.05, 1.005, 0],
        [-0.1, 1.0, 0],
        [-0.145, 0.98, 0],
      ],
      0.034,
      10,
      0.026,
    );
    rod(g, [-0.145, 0.99, 0], [-0.145, 0.86, 0], 0.02, 8);
    brass(g);
    rod(g, [-0.145, 0.86, 0], [-0.145, 0.76, 0], 0.005, 6);
    disk(g, 0.205, 0.93, 0, 0, 0.062, 0.02, 16);
    g.mat(K.cotton, 0xc9302a, 0.8);
    g.cyl(0.05, 1.03, 0, 0.014, 1.085, 0.014, 10);
    g.pop();
    /* a stool, a table with white cloth on it: his pride */
    wood(g, 0x6a4426);
    for (const [x, z] of [
      [-0.54, -0.42],
      [-0.22, -0.42],
      [-0.54, -0.14],
      [-0.22, -0.14],
    ])
      rod(g, [x, 0, z], [lerp(x, -0.38, 0.12), 0.44, lerp(z, -0.28, 0.12)], 0.015, 6);
    g.box(-0.55, 0.44, -0.44, -0.21, 0.468, -0.12);
    g.mat(K.timber, 0x8a6a44, 0.85);
    for (const [x, z] of [
      [0.3, 0.44],
      [1.02, 0.44],
      [0.3, -0.2],
      [1.02, -0.2],
    ])
      g.box(x - 0.025, 0, z - 0.025, x + 0.025, 0.74, z + 0.025);
    g.box(0.24, 0.74, -0.26, 1.08, 0.77, 0.5);
    g.mat(K.cotton, 0xf2efe6, 0.9, 0, LITB);
    g.sheet(
      16,
      12,
      (u, v) => {
        const z = lerp(-0.24, 0.98, v),
          o = Math.max(0, z - 0.505);
        return [
          lerp(0.28, 1.05, u) + 0.004 * Math.sin(v * 30),
          o ? 0.776 - o * 0.98 + 0.008 * Math.sin(u * 21) : 0.776 + 0.003 * Math.sin(u * 13 + v * 9),
          Math.min(z, 0.508) + (o ? 0.012 * Math.sin(u * 17) * Math.min(1, o * 5) : 0),
        ];
      },
      (u, v) => [u * 0.8, v * 1.2],
      { back: true },
    );
    /* shears, chalk in three colours, a tape */
    iron(g, 0x6a6e72, 0.35);
    rod(g, [0.42, 0.785, 0.2], [0.62, 0.785, 0.3], 0.008, 5);
    rod(g, [0.42, 0.785, 0.3], [0.62, 0.785, 0.2], 0.008, 5);
    for (const [x, z, c] of [
      [0.8, 0.32, 0x2f62b0],
      [0.86, 0.36, 0xf2e9d8],
      [0.9, 0.3, 0xd06a7a],
    ]) {
      g.mat(K.plain, c, 0.95);
      g.box(x - 0.022, 0.778, z - 0.014, x + 0.022, 0.788, z + 0.014);
    }
    /* a line with what is finished: shirts, a pair of trousers, and in the middle the white kurta (its blue paw is painted, see below) */
    g.mat(K.rope, 0xd8cba8, 0.9);
    g.tube(
      [
        [-1.1, 2.0, -0.5],
        [0, 1.95, -0.5],
        [1.1, 2.01, -0.5],
      ],
      0.005,
      4,
    );
    for (const [x, c, l, w] of [
      [-0.8, 0x6f8fa8, 0.74, 0.44],
      [-0.32, 0xb98a5a, 0.72, 0.42],
      [0.72, 0x46505c, 0.98, 0.3],
    ]) {
      g.mat(K.cotton, c, 0.9, 0, LITB);
      for (const s of [-1, 1])
        g.sheet(
          8,
          8,
          (u, v) => {
            const q = lerp(-1, 1, u),
              sh = v < 0.12 ? 0.1 * (1 - v / 0.12) * Math.abs(q) : 0;
            return [
              x + q * (w / 2) * (0.92 + 0.12 * v),
              1.93 - sh - v * l,
              -0.5 + s * (0.05 * (1 - q * q) * (0.6 + 0.5 * v) + 0.004) + 0.012 * Math.sin(v * 7 + q * 5),
            ];
          },
          (u, v) => [u * w, v * l],
          { back: true },
        );
    }
  }
  const paw = (k, x, y, r, c, a = 0) => {
      k.save();
      k.translate(x, y);
      k.rotate(a);
      k.fillStyle = c;
      k.beginPath();
      k.ellipse(0, r * 0.28, r * 0.62, r * 0.5, 0, 0, TAU);
      k.fill();
      for (const [u, v, q] of [
        [-0.66, -0.2, 0.25],
        [-0.25, -0.62, 0.27],
        [0.25, -0.62, 0.27],
        [0.66, -0.2, 0.25],
      ]) {
        k.beginPath();
        k.ellipse(u * r, v * r, q * r * 0.8, q * r * 1.15, u * 0.5, 0, TAU);
        k.fill();
      }
      k.restore();
    },
    cloth = (k, w, h, c = '#f1eee5') => {
      k.fillStyle = c;
      k.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) {
        const x = (i / 9) * w,
          q = k.createLinearGradient(x, 0, x + w / 9, 0);
        q.addColorStop(0, 'rgba(90,80,70,.10)');
        q.addColorStop(0.5, 'rgba(255,255,255,.14)');
        q.addColorStop(1, 'rgba(90,80,70,.10)');
        k.fillStyle = q;
        k.fillRect(x, 0, w / 9 + 1, h);
      }
    };
  LANES.paw = paw;
  /* painted when all six of them have admitted it */
  const eaten = (k, w, h) => {
    k.fillStyle = '#f3ead0';
    k.fillRect(0, 0, w, h);
    k.strokeStyle = '#7a1f1a';
    k.lineWidth = 9;
    k.strokeRect(14, 14, w - 28, h - 28);
    letter(k, 'जेवलाय.', w * 0.5, h * 0.3, h * 0.34, { c: '#7a1f1a', f: YO, max: w * 0.8 });
    letter(k, 'विश्वास ठेवू नका.', w * 0.5, h * 0.55, h * 0.2, { c: '#1f2f4a', max: w * 0.82 });
    letter(k, 'HE HAS EATEN. DO NOT BELIEVE HIM.', w * 0.5, h * 0.77, h * 0.1, {
      c: '#1f2f4a',
      f: '"Barlow Condensed",sans-serif',
      max: w * 0.84,
    });
    paw(k, w * 0.88, h * 0.2, w * 0.05, 'rgba(38,86,172,.9)', 0.3);
    worn(k, w, h, 23, 0.4);
  };
  LANES.darzi = add('darzi', 91.98, -1061.55, 0.2144 + PI, {
    r: 95,
    build: buildDarzi,
    boards: [
      {
        x: 0,
        y: 2.3,
        z: 0.99,
        w: 1.7,
        h: 0.26,
        cell: [0, 0, 1020, 156],
        draw(k, w, h) {
          k.fillStyle = '#e9d9a6';
          k.fillRect(0, 0, w, h);
          letter(k, 'दिलीप मास्तर', w * 0.27, h * 0.52, h * 0.66, { c: '#7a1f1a', f: YO, max: w * 0.46 });
          letter(k, 'ALTERATIONS WHILE YOU WAIT', w * 0.74, h * 0.38, h * 0.24, {
            c: '#1f2f4a',
            f: '"Barlow Condensed",sans-serif',
            max: w * 0.42,
          });
          letter(k, 'or while I do', w * 0.74, h * 0.7, h * 0.2, {
            c: '#1f2f4a',
            f: '"Barlow Condensed",sans-serif',
            wt: 500,
            max: w * 0.4,
          });
          worn(k, w, h, 21, 0.8);
        },
      },
      /* the white kurta */
      {
        x: 0.2,
        y: 1.45,
        z: -0.43,
        w: 0.5,
        h: 0.94,
        cell: [0, 160, 400, 752],
        draw(k, w, h) {
          cloth(k, w, h);
          k.strokeStyle = 'rgba(120,110,95,.6)';
          k.lineWidth = 2;
          k.beginPath();
          k.moveTo(w / 2, 0);
          k.lineTo(w / 2, h * 0.3);
          k.stroke();
          for (let i = 0; i < 4; i++) {
            k.beginPath();
            k.arc(w / 2, 24 + i * 52, 5, 0, TAU);
            k.stroke();
          }
          paw(k, w * 0.63, h * 0.44, w * 0.13, 'rgba(38,86,172,.92)', 0.25);
        },
      },
    ],
    solid: [
      [-0.38, 0.18, 0.46, 0.22, 1.0],
      [0.66, 0.12, 0.42, 0.38, 0.78],
      [-0.98, 0.72, 0.05, 0.05, 2.2],
      [0.98, 0.72, 0.05, 0.05, 2.2],
    ],
  });

  /* ---------- 3. THE YARD. The set stands at the dog's place; z points through the gap to the liftman's door, the wall of the house runs along x = 1.05, the yard is open to -x ---------- */
  function buildNook(g) {
    /* the hollow: dust worn smooth by somebody who lies there every evening */
    g.mat(K.sand, 0x9a8465, 0.98);
    g.sheet(
      18,
      18,
      (u, v) => {
        const a = u * TAU,
          r = 0.02 + 0.72 * v,
          e = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5);
        return [Math.sin(a) * r * e * 0.86, 0.012 + 0.05 * Math.exp(-(((v - 0.8) * 5) ** 2)) - 0.012 * (1 - v), Math.cos(a) * r * e];
      },
      (u, v) => [Math.sin(u * TAU) * v * 0.7, Math.cos(u * TAU) * v * 0.7],
      {},
    );
    /* his roof: the bonnet of an old cab, on a rail along the wall and two posts towards the yard */
    g.mat(K.timber, 0x7d6242, 0.9);
    g.box(0.94, 1.02, -0.86, 1.04, 1.09, 0.86);
    rod(g, [-0.6, 0, -0.6], [-0.58, 0.86, -0.58], 0.026, 7);
    rod(g, [-0.62, 0, 0.6], [-0.6, 0.84, 0.58], 0.026, 7);
    rod(g, [-0.59, 0.85, -0.72], [-0.6, 0.84, 0.72], 0.02, 7);
    tilt(g, 0.18, 0.985, 0, 0.02, 0.03, 0.14, g => {
      g.mat(K.paint, 0x17181a, 0.42, 0.3);
      g.sheet(
        12,
        16,
        (u, v) => {
          const x = lerp(-0.84, 0.82, u),
            z = lerp(-0.72, 0.72, v);
          return [x, 0.05 * (1 - (z / 0.72) ** 2) + 0.03 * Math.sin(u * PI) - (Math.abs(z) > 0.66 ? 0.03 : 0), z * (1 - 0.06 * (1 - u))];
        },
        (u, v) => [u * 1.6, v * 1.44],
        { back: true },
      );
      /* a yellow edge where it once met the wing */ g.mat(K.paint, 0xe0a81e, 0.45, 0.2);
      for (const q of [-1, 1]) g.box(-0.78, -0.012, q > 0 ? 0.68 : -0.72, 0.78, 0.006, q > 0 ? 0.72 : -0.68);
      /* four nails, each bent over: somebody does it like that */ g.mat(K.metal, 0x9a948a, 0.5, 0.7);
      for (const [x, z] of [
        [0.7, -0.5],
        [0.7, 0.5],
        [-0.76, -0.5],
        [-0.76, 0.52],
      ]) {
        rod(g, [x, 0.03, z], [x, 0.062, z], 0.004, 5);
        rod(g, [x, 0.062, z], [x + 0.024, 0.052, z + 0.012], 0.004, 5);
      }
    });
    /* along the wall behind him: tins with green in them, a heap of old tiles, the tap over a square of cement with a bucket */
    pot(g, 0.84, -1.24, 0.12, 0.27, 0x2f6a8c);
    pot(g, 0.86, -1.52, 0.1, 0.22, 0xb8862a);
    const R = RNG(43);
    for (const [x, z, n, l] of [
      [0.84, -1.24, 26, 0.34],
      [0.86, -1.52, 20, 0.24],
    ])
      for (let i = 0; i < n; i++)
        leaf(
          g,
          x + R.r(-0.03, 0.03),
          0.2,
          z + R.r(-0.03, 0.03),
          R() * TAU,
          l * R.r(0.6, 1),
          l * 0.22,
          l * R.r(0.5, 1.4),
          i % 3 ? 0x4a7f38 : 0x7a9a40,
        );
    g.mat(K.terra, 0xb06a48, 0.9);
    for (let i = 0; i < 13; i++)
      tilt(g, 0.8 + (i % 3) * 0.03, 0.03 + i * 0.034, 1.42 + (i % 2) * 0.03, 0, i * 0.4, 0, g =>
        g.box(-0.14, -0.014, -0.2, 0.14, 0.014, 0.2),
      );
    g.mat(K.concrete, 0x8d8a82, 0.85);
    g.box(0.24, 0, -2.86, 1.04, 0.05, -2.06);
    g.box(0.24, 0.05, -2.86, 0.3, 0.12, -2.06);
    g.box(0.3, 0.05, -2.86, 1.04, 0.12, -2.8);
    g.box(0.3, 0.05, -2.12, 1.04, 0.12, -2.06);
    g.mat(K.galv, 0xaab0b2, 0.45, 0.7);
    rod(g, [1.0, 0, -2.46], [1.0, 0.86, -2.46], 0.014, 7);
    brass(g);
    g.tube(
      [
        [1.0, 0.84, -2.46],
        [0.92, 0.86, -2.46],
        [0.87, 0.83, -2.46],
        [0.86, 0.79, -2.46],
      ],
      0.013,
      7,
    );
    g.box(0.935, 0.875, -2.49, 0.95, 0.885, -2.43);
    g.mat(K.plastic, 0x2f77b0, 0.5);
    g.lathe(
      0.78,
      -2.46,
      [
        [0.1, 0.05],
        [0.135, 0.3],
        [0.142, 0.302],
        [0.128, 0.29],
        [0.095, 0.07],
        [0.001, 0.07],
      ],
      16,
    );
    /* the crate one sits on, out in the yard */
    g.mat(K.timber, 0xa07a4c, 0.9);
    g.push();
    g.sub(-1.5, 0, 0.5, 0.2);
    for (let i = 0; i < 4; i++) {
      g.box(-0.24, 0.03 + i * 0.09, -0.19, 0.24, 0.1 + i * 0.09, -0.17);
      g.box(-0.24, 0.03 + i * 0.09, 0.17, 0.24, 0.1 + i * 0.09, 0.19);
      for (const x of [-0.24, 0.22]) g.box(x, 0.03 + i * 0.09, -0.17, x + 0.02, 0.1 + i * 0.09, 0.17);
    }
    for (let i = 0; i < 5; i++) g.box(-0.24 + i * 0.098, 0.39, -0.2, -0.152 + i * 0.098, 0.408, 0.2);
    g.pop();
    /* two drainpipes of cast iron in the gap, with their collars and clamps */
    for (const [x, z] of [
      [0.275, 8.15],
      [-0.26, 8.141],
    ]) {
      g.mat(K.paint, 0x4a3d34, 0.7, 0.25);
      rod(g, [x, 0, z], [x, 5.4, z], 0.062, 9);
      for (const y of [0.16, 1.75, 3.35, 4.95]) rod(g, [x, y, z], [x, y + 0.13, z], 0.078, 9);
      for (const y of [1.2, 2.8, 4.4]) rod(g, [x, y, z], [x, y + 0.035, z], 0.072, 9);
    }
    /* a washing line across the yard, high up, with somebody's Monday on it */
    g.mat(K.rope, 0xd8cba8, 0.9);
    g.tube(
      [
        [1.03, 2.5, -1.9],
        [-1.4, 2.32, -2.5],
        [-3.9, 2.4, -3.1],
      ],
      0.006,
      4,
    );
    [
      [-0.3, 0xf1ece0, 0.5, 0.62],
      [-1.0, 0x7f9fb8, 0.44, 0.7],
      [-1.75, 0xc9803a, 0.5, 0.95],
      [-2.5, 0xe6dcc6, 0.4, 0.5],
    ].forEach(([x, c, w, l], i) => {
      g.mat(K.cotton, c, 0.9, 0, LITB);
      const z = -2.23 + x * 0.247,
        y = 2.4 - 0.03 * i;
      g.sheet(
        7,
        8,
        (u, v) => [x + (u - 0.5) * w, y - v * l, z + (u - 0.5) * w * 0.247 + 0.03 * Math.sin(u * 9 + v * 4) * v],
        (u, v) => [u * w, v * l],
        { back: true },
      );
    });
  }
  /* the line of sight from (98.1, -1045.2) to the middle of his door */
  LANES.nook = add('nook', 98.1, -1045.2, Math.atan2(85.47 - 98.1, -1071.9 + 1045.2), {
    r: 60,
    build: buildNook,
    boards: [],
    solid: [
      [-0.6, -0.59, 0.05, 0.05, 0.9],
      [-0.61, 0.59, 0.05, 0.05, 0.9],
      [-1.5, 0.5, 0.25, 0.21, 0.41],
      [0.64, -2.46, 0.42, 0.42, 0.3],
      [0.84, -1.38, 0.14, 0.28, 0.4],
      [0.84, 1.42, 0.2, 0.22, 0.5],
    ],
  });
  LANES.W = (s, x, z) => SETS.world(LANES[s], x, z);
  /* where the gap is narrowest a drainpipe comes down on either wall. Thirty centimetres are left between them, and just there runs the line of sight */
  LANES.pipes = [
    [94.366, -1052.449],
    [94.854, -1052.671],
  ];
  LANES.pipe = [94.61, -1052.56];

  /* ---------- what moves there ---------- */
  const _q = new THREE.Quaternion(),
    _p = new THREE.Vector3(),
    _k = new THREE.Vector3(),
    _m = new THREE.Matrix4(),
    _r = new THREE.Matrix4(),
    CELLS = 6,
    ROWS = 5,
    BARS = CELLS + 1 + CELLS * ROWS * 2;
  /* a gate of crossed bars: w wide when shut, pushed together to a sixth when open. All bars are one little box, turned */
  function lattice(mesh, x0, y0, z, w, h, open) {
    const W = w * lerp(1, 0.17, open),
      c = W / CELLS,
      r = h / ROWS,
      a = Math.atan2(c, r),
      l = Math.hypot(c, r);
    let n = 0;
    const put = (x, y, zz, rz, sx, sy, sz) => {
      _q.setFromAxisAngle(_p.set(0, 0, 1), rz);
      _m.compose(_p.set(x, y, zz), _q, _k.set(sx, sy, sz));
      mesh.setMatrixAt(n++, _m.premultiply(_r));
    };
    for (let i = 0; i <= CELLS; i++) put(x0 + i * c, y0 + h / 2, z, 0, i % CELLS ? 0.009 : 0.016, h, 0.014);
    for (let i = 0; i < CELLS; i++)
      for (let j = 0; j < ROWS; j++) {
        put(x0 + (i + 0.5) * c, y0 + (j + 0.5) * r, z + 0.006, -a, 0.007, l, 0.004);
        put(x0 + (i + 0.5) * c, y0 + (j + 0.5) * r, z - 0.006, a, 0.007, l, 0.004);
      }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  }
  /* the house behind his door has no shop and builds nothing into the way there: no steps, no pipes, no scooter */
  {
    const f = houseBay;
    houseBay = function (g, a, b, x, bw, ...r) {
      const X = g.ox + x * g.cs,
        Z = g.oz - x * g.sn,
        d = LANES.W('rege', 0.5, 0);
      return hyp(X - d[0], Z - d[1]) < 1.92 + bw / 2 && Math.abs(Math.cos(Math.atan2(g.sn, g.cs) - LANES.rege.yaw)) > 0.9
        ? undefined
        : f.call(this, g, a, b, x, bw, ...r);
    };
    const q = shopStreets;
    shopStreets = function (...r) {
      const o = q.apply(this, r),
        [x, z] = LANES.W('rege', 0.4, -1.2);
      for (let i = 0; i < MAP.nb; i++) {
        const c = Math.cos(MAP.bYaw[i]),
          n = Math.sin(MAP.bYaw[i]),
          dx = x - MAP.bx[i],
          dz = z - MAP.bz[i];
        if (Math.abs(dx * c - dz * n) < MAP.bw[i] / 2 && Math.abs(dx * n + dz * c) < MAP.bd[i] / 2) MAP.bg[i] &= ~BF.SHOP;
      }
      return o;
    };
  }
  /* passers-by keep off a strip of pavement: from u0 to u1 along the set, z0 to z1 out from it */
  const walkOff = (s, u0, u1, z0, z1) => {
    const b = blockAt(...SETS.world(s, (u0 + u1) / 2, 0.4));
    if (typeof pave !== 'function' || b < 0 || b >= medOff) return;
    const w = pave(b),
      q = {};
    for (let i = 0; i < w.n; i++)
      for (let k = WALK0; k < TRK; k++) {
        ringAt(b, ((i + 0.5) * w.L) / w.n, trk(k), q);
        const dx = q.x - s.x,
          dz = q.z - s.z,
          a = dx * s.c - dz * s.s,
          e = dx * s.s + dz * s.c;
        if (a > u0 && a < u1 && e > z0 && e < z1) w.o[i] |= 1 << k;
      }
  };
  HOOK.load.push(() => {
    const s = LANES.rege,
      M = LANES.m;
    walkOff(s, -0.9, 2.8, -0.6, 1.15);
    walkOff(LANES.darzi, -1.3, 1.3, -0.8, 1.05);
    for (const [x, z] of LANES.pipes) addPost(x, z, 0.105, 5);
    if (typeof PARKED !== 'undefined') {
      /* nobody parks in the line of sight, nor on his doorstep */
      const a = LANES.W('nook', 0, 0),
        b = LANES.W('rege', 0, 1);
      for (const p of PARKED) {
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          t = clamp(((p.x - a[0]) * dx + (p.z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
        if (hyp(p.x - a[0] - dx * t, p.z - a[1] - dz * t) < 3.1) p.taken = 1;
      }
    }
    if (typeof scene === 'undefined' || !scene || typeof MAT === 'undefined' || !MAT.kit) return;
    const box = c => {
        const g = new GB(64);
        g.mat(c === 'i' ? K.paint : K.brass, c === 'i' ? 0x2b2d2f : 0xffffff, c === 'i' ? 0.5 : 0.28, c === 'i' ? 0.35 : 0.85);
        g.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5);
        const m = new THREE.InstancedMesh(g.geo(), MAT.kit, BARS);
        m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        m.frustumCulled = false;
        m.castShadow = true;
        m.receiveShadow = true;
        m.visible = false;
        scene.add(m);
        return m;
      },
      mesh = (g, mat) => {
        const m = new THREE.Mesh(g, mat);
        m.matrixAutoUpdate = false;
        m.visible = false;
        m.receiveShadow = true;
        scene.add(m);
        return m;
      };
    M.gi = box('i');
    M.gb = box('b');
    /* the needle: from the hub upwards, turned later */
    {
      const g = new GB(256);
      g.mat(K.paint, 0xb3261c, 0.4, 0.1);
      g.box(-0.006, -0.04, -0.003, 0.006, 0.23, 0.003);
      g.box(-0.013, 0.2, -0.003, 0.013, 0.236, 0.003);
      /* it stands in the light of the lamp: on the black plate it would be lost otherwise */
      M.buU = { uRoom: { value: 0 } };
      M.needle = mesh(
        g.geo(),
        patch(std({ color: 0xc8362a, roughness: 0.4 }), 'regeneedle', {
          u: M.buU,
          fp: 'uniform float uRoom;',
          emis: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.74,.46)*uRoom*.75;',
        }),
      );
    }
    /* his curtain and the pane of the window with the light of the room behind them, and the bulb outside */
    {
      const g = new THREE.PlaneGeometry(0.98, 1.9, 18, 1),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, 0.012 * Math.sin(p.getX(i) * 34));
      g.computeVertexNormals();
      const c = cv(256, 512),
        k = c.getContext('2d');
      /* old block print: brown madder, a small leaf in rows, washed out where the sun reaches it in the morning */
      k.fillStyle = '#7d3a28';
      k.fillRect(0, 0, 256, 512);
      for (let y = 0; y < 22; y++)
        for (let x = 0; x < 11; x++) {
          const X = 12 + x * 23.2 + (y % 2) * 11.6,
            Y = 12 + y * 23.3;
          k.fillStyle = y % 2 ? '#a8693f' : '#93522f';
          k.beginPath();
          k.ellipse(X, Y, 3.1, 6.2, 0.5, 0, TAU);
          k.fill();
          k.fillStyle = '#c39a63';
          k.fillRect(X - 1, Y - 1, 2, 2);
        }
      for (const y of [0, 494]) {
        k.fillStyle = '#4d2219';
        k.fillRect(0, y, 256, 18);
      }
      const fade = k.createLinearGradient(0, 0, 256, 0);
      fade.addColorStop(0, 'rgba(236,205,160,.16)');
      fade.addColorStop(0.4, 'rgba(236,205,160,0)');
      k.fillStyle = fade;
      k.fillRect(0, 0, 256, 512);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      M.cuU = { uRoom: { value: 0 } };
      M.curtain = mesh(
        g,
        patch(std({ map: t, roughness: 0.9, side: THREE.DoubleSide }), 'regecurtain', {
          u: M.cuU,
          fp: 'uniform float uRoom;',
          emis: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.68,.38)*uRoom*(.30+1.1*smoothstep(.95,.1,distance(vMapUv,vec2(.62,.7))));',
        }),
      );
      const w = new THREE.PlaneGeometry(0.82, 0.88);
      M.pane = mesh(
        w,
        patch(std({ color: 0x3a2f24, roughness: 0.5 }), 'regepane', {
          u: M.cuU,
          vp: 'varying vec2 vPu;',
          vb: 'vPu=uv;',
          fp: 'uniform float uRoom; varying vec2 vPu;',
          emis: 'totalEmissiveRadiance+=vec3(1.,.62,.28)*uRoom*(.28+.75*smoothstep(1.,.0,distance(vPu,vec2(.35,.85))));',
        }),
      );
      const b = new THREE.SphereGeometry(0.034, 12, 8);
      M.bulb = mesh(
        b,
        patch(std({ color: 0xfff3dc, roughness: 0.2 }), 'regebulb', {
          u: M.buU,
          fp: 'uniform float uRoom;',
          emis: 'totalEmissiveRadiance+=vec3(1.,.72,.40)*uRoom*7.;',
        }),
      );
      /* its light on the wall and on the stones before the door. It lies on them like light: the dark stays outside */
      const gl = cv(256, 256),
        q = gl.getContext('2d'),
        rg = q.createRadialGradient(128, 128, 2, 128, 128, 127);
      rg.addColorStop(0, 'rgba(255,255,255,1)');
      rg.addColorStop(0.22, 'rgba(255,255,255,.62)');
      rg.addColorStop(0.55, 'rgba(255,255,255,.2)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = rg;
      q.fillRect(0, 0, 256, 256);
      const gt = new THREE.CanvasTexture(gl),
        G = new THREE.BufferGeometry(),
        P = [],
        U = [],
        I = [],
        /* a plane in the light of the lamp: four corners, and where on it the light is brightest (c, r = how far it reaches). ax = the two axes it is measured along */
        quad = (Q4, ax, c, r) => {
          const i = P.length / 3;
          for (const q of Q4) {
            P.push(...q);
            U.push(0.5 + (q[ax[0]] - c[0]) / (2 * r), 0.5 + (q[ax[1]] - c[1]) / (2 * r));
          }
          I.push(i, i + 1, i + 2, i, i + 2, i + 3);
        },
        up = (x0, x1, y0, y1, z, cy, r) =>
          quad(
            [
              [x0, y0, z],
              [x1, y0, z],
              [x1, y1, z],
              [x0, y1, z],
            ],
            [0, 1],
            [0, cy],
            r,
          ),
        flat = (x0, x1, z0, z1, y, r) =>
          quad(
            [
              [x0, y, z1],
              [x1, y, z1],
              [x1, y, z0],
              [x0, y, z0],
            ],
            [0, 2],
            [0, 1.0],
            r,
          );
      /* where the pavement ends */
      let kz = 0.9;
      while (kz < 4 && groundAt(...LANES.W('rege', 0, kz), 0.5) > 0.05) kz += 0.02;
      LANES.kerb = kz;
      up(-1.42, -0.7, 0.02, 3.2, 0.04, 2.9, 2.5);
      up(0.7, 2.42, 0.02, 3.2, 0.04, 2.9, 2.7);
      up(-0.7, 0.7, 2.9, 3.2, 0.04, 2.9, 2.2);
      up(-0.44, 0.44, 2.35, 2.85, 0.4695, 2.95, 1.35);
      up(-0.69, 0.69, 2.12, 2.3, 0.5475, 2.9, 1.9);
      up(-0.64, -0.5, 0.16, 2.12, 0.523, 2.8, 2.4);
      up(0.5, 0.64, 0.16, 2.12, 0.523, 2.8, 2.4);
      flat(-0.72, 0.72, 0.53, 0.74, 0.171, 1.9);
      flat(0.78, 2.3, 0.03, 0.56, 0.445, 2.3);
      flat(-2.3, 2.5, 0.745, kz - 0.02, 0.012, 2.2);
      flat(-2.3, 2.5, kz + 0.01, 3.3, 0.014 - (LANES.rege.y ?? 0.15), 2.3);
      G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      G.setIndex(I);
      M.glow = mesh(
        G,
        new THREE.MeshBasicMaterial({
          map: gt,
          color: 0x000000,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        }),
      );
      M.glow.receiveShadow = false;
      M.glow.renderOrder = 3;
    }
    /* what only comes when the story has been told: a board on the corner of the gap, a word in tailor's chalk on the bench */
    {
      const c = cv(600, 380),
        k = c.getContext('2d');
      eaten(k, 600, 380);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const g = new THREE.BoxGeometry(0.84, 0.53, 0.022),
        u = g.attributes.uv;
      /* the picture only in front, the edges take its rim */
      for (let i = 0; i < u.count; i++) if (i < 16 || i > 19) u.setXY(i, 0.01, 0.5);
      M.board = mesh(g, patch(std({ map: t, roughness: 0.6 }), 'hboard', { emis: `totalEmissiveRadiance+=diffuseColor.rgb*.30*uGlow;` }));
      M.board.castShadow = true;
    }
    {
      const c = cv(512, 256),
        k = c.getContext('2d');
      k.clearRect(0, 0, 512, 256);
      letter(k, 'अहो', 256, 132, 190, { c: 'rgba(96,142,214,.95)', max: 420 });
      /* chalk breaks off on rough stone */
      k.globalCompositeOperation = 'destination-out';
      const R = RNG(77);
      for (let i = 0; i < 900; i++) {
        k.fillStyle = `rgba(0,0,0,${R.r(0.2, 0.9)})`;
        k.fillRect(R() * 512, R() * 256, R.r(1, 5), R.r(1, 3));
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      M.chalk = mesh(
        new THREE.PlaneGeometry(0.44, 0.22),
        patch(std({ map: t, roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), 'regechalk'),
      );
    }
    M.at = (m, x, y, z, ry = 0, rz = 0) => {
      _q.setFromEuler(new THREE.Euler(0, ry, rz, 'YXZ'));
      m.matrix.compose(_p.set(x, y, z), _q, _k.set(1, 1, 1)).premultiply(_r);
      m.matrixWorld.copy(m.matrix);
    };
    _r.makeRotationY(s.yaw).setPosition(s.x, s.y ?? 0.15, s.z);
    LANES.build = 1;
  });
  LANES.gate = (a, b = LANES.b1) => {
    LANES.a1 = clamp(a, 0, 1);
    LANES.b1 = clamp(b, 0, 1);
  };
  LANES.edge = (inner, y = 1.05) => {
    const p = LANES.W('rege', -0.49 + 0.98 * lerp(1, 0.17, inner ? LANES.b : LANES.a), inner ? 0.4 : 0.475);
    return [p[0], (LANES.rege.y ?? 0.15) + y, p[1]];
  };
  LANES.floor = n => (LANES.n1 = n);
  LANES.lamp = k => (LANES.k1 = k);
  LANES.snap = () => {
    LANES.a = LANES.a1;
    LANES.b = LANES.b1;
    LANES.n = LANES.n1;
    LANES.k = LANES.k1;
    LANES.t = -1;
  };
  let last = '';
  const night = () => (typeof DAY === 'undefined' ? 0 : DAY.h > 18.2 || DAY.h < 6.2 ? 1 : 0);
  HOOK.sim.push(dt => {
    const L = LANES,
      go = (a, b, v) => (Math.abs(b - a) <= v * dt ? b : a + Math.sign(b - a) * v * dt);
    const a0 = L.a,
      b0 = L.b;
    L.a = go(L.a, L.a1, L.v ?? 1.35);
    L.b = go(L.b, L.b1, L.v ?? 1.35);
    /* the needle goes from floor to floor, and one hears each of them */
    const f0 = Math.round(L.n);
    L.n = go(L.n, L.n1, 0.62);
    if (Math.round(L.n) !== f0 && SND.shot) LANES.snd('liftstep', 0.3);
    if (SND.shot && ((a0 !== L.a && L.a === L.a1) || (b0 !== L.b && L.b === L.b1))) LANES.snd('liftgate', 0.5);
    L.k = go(L.k, L.k1, L.k1 > L.k ? 3 : 9);
  });
  LANES.snd = (n, g = 0.4) => {
    const p = LANES.W('rege', 0, 0.2);
    if (SND.shot) SND.shot(n, { x: p[0], y: 1.2, z: p[1], ref: 3, max: 45, g, bus: 'amb', cat: 'foot' });
  };
  HOOK.draw.push(() => {
    const M = LANES.m,
      s = LANES.rege;
    if (!LANES.build || !M.gi) return;
    const on = hyp(camera.position.x - s.x, camera.position.z - s.z) < 90;
    for (const k of ['gi', 'gb', 'needle', 'curtain', 'pane', 'bulb', 'glow']) M[k].visible = on;
    M.board.visible = on && !!LANES.on.board;
    M.chalk.visible = on && !!LANES.on.name;
    if (!on) return;
    _r.makeRotationY(s.yaw).setPosition(s.x, s.y ?? 0.15, s.z);
    const key = LANES.a.toFixed(3) + LANES.b.toFixed(3) + LANES.n.toFixed(3);
    if (key !== last) {
      last = key;
      lattice(M.gi, -0.49, 0.185, 0.475, 0.98, 1.9, LANES.a);
      lattice(M.gb, -0.49, 0.182, 0.4, 0.98, 1.905, LANES.b);
      M.at(M.needle, 0, 2.47, 0.505, 0, PI / 2 - (PI * (LANES.n + 0.5)) / 5);
      M.at(M.curtain, 0.0, 1.13, 0.046);
      M.at(M.pane, 1.47, 1.54, 0.04);
      M.at(M.bulb, 0, 3.11, 0.94);
      M.at(M.glow, 0, 0, 0);
      M.at(M.chalk, 1.54, 0.2, 0.514);
      M.board.matrix.makeRotationY(-2.669).setPosition(88.5, (s.y ?? 0.15) + 1.46, -1061.63);
      M.board.matrixWorld.copy(M.board.matrix);
    }
    const n = night(),
      k = LANES.k * n;
    M.cuU.uRoom.value = damp(M.cuU.uRoom.value, k * 0.8, 14, 1 / 60);
    M.buU.uRoom.value = k;
    M.glow.visible = on && k > 0.01;
    M.glow.material.color.setRGB(0.42 * k, 0.27 * k, 0.125 * k);
  });
}
