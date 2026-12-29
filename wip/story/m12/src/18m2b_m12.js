/* ============================================================
   18m2b  M12 SUPERSTAR FOR A DAY: on Sunday Arjun drives a film star whose own car is too clean for the poster. A speed breaker is opened, clothes are changed where nobody looks,
          a dosa is made by hands that belong to somebody else, and a contest for people who look like him is won by Chintu; he himself comes third.
          Then he wants to go home. There is no line on the map for that: he says left and right, by a dairy and a cinema that are long gone, and where the way ends stands a blue fence.
          M12.at(l, a) = a place in the street of the speed breaker, M12.fair(l, a) = a place in the street of the fair: metres to the left, metres along
   ============================================================ */
const M12 = { c: null, on: 0, look: '', ribbon: 0 };
const M12A = { stop: 60, ribbon: 72, bump: 78, seat: -9, tawa: [1.5, 57.2], stage: 88 };
M12.S1 = () => M12.s1 || (M12.s1 = ACT2.street(156, -958, 283, -999));
M12.S2 = () => M12.s2 || (M12.s2 = ACT2.street(755, -204, 855, -168));
M12.at = (l, a) => M12.S1().F.at(l, a);
M12.fair = (l, a) => M12.S2().F.at(l, a);
const m12Y = d => M12.S1().F.yaw + d,
  m12F = d => M12.S2().F.yaw + d;

/* ============================================================ the people ============================================================ */
HOOK.load.push(() => {
  const star = (ty, g, o) => () =>
      Object.assign(
        {
          ty,
          head: FACE('h_a14'),
          k: 'm',
          skin: srgb('#b07d57'),
          shirt: srgb('#f1ede2'),
          pant: srgb('#efeae0'),
          size: 1.03,
          age: 0.7,
          fat: 0.22,
          g,
        },
        o,
      ),
    base = {
      name: ['Akash Deewan', 'आकाश दीवान', 'आकाश दीवान'],
      full: ['Akash Deewan, superstar', 'आकाश दीवान, सुपरस्टार', 'आकाश दीवान, सुपरस्टार'],
      col: '#ffd98a',
      f0: 104,
      rate: 4.4,
      tract: 0.93,
      grit: 0.4,
      talk: 'talk2',
      listen: 'listen',
      idle: 'wait',
      pace: 1.0,
      seed: 301,
    };
  Object.assign(CAST, {
    star: Object.assign({}, base, {
      wear: star('kurta', [
        ['stole', srgb('#a3202c'), srgb('#e0b45a'), 'silk'],
        ['specs', srgb('#16130f')],
      ]),
    }),
    /* the same man, dressed as somebody who cooks */
    starcook: Object.assign({}, base, {
      wear: star(
        'office',
        [
          ['apron', srgb('#f4f1e8')],
          ['topi', srgb('#f6f4ec')],
        ],
        { pant: srgb('#3a3d44') },
      ),
    }),
    /* the same man without silk and dark glasses, for whoever knew him before */
    starplain: Object.assign({}, base, { wear: star('office', [], { pant: srgb('#3a3d44') }) }),
    /* and Chintu as him */
    chintustar: Object.assign({}, CAST.chintu, {
      wear: () =>
        Object.assign({}, CAST.chintu.wear(), {
          ty: 'kurta',
          shirt: srgb('#f1ede2'),
          pant: srgb('#efeae0'),
          g: [
            ['stole', srgb('#a3202c'), srgb('#e0b45a'), 'silk'],
            ['specs', srgb('#16130f')],
          ],
        }),
    }),
    tina: {
      name: ['Tina, publicity', 'टीना, पब्लिसिटी', 'टीना, पब्लिसिटी'],
      col: '#f2b8d0',
      f0: 214,
      rate: 6.4,
      tract: 1.1,
      talk: 'ftalk1',
      listen: 'flisten',
      idle: 'fidle1',
      seed: 303,
      wear: () => ({
        ty: 'tee',
        head: FACE('h_f08'),
        k: 'f',
        skin: srgb('#b98560'),
        shirt: srgb('#2b2d31'),
        pant: srgb('#2b2530'),
        size: 0.95,
        age: 0.3,
        g: [],
      }),
    },
    radio: {
      name: ['Radio', 'रेडियो', 'रेडिओ'],
      col: '#a8d8e8',
      f0: 142,
      rate: 6.6,
      tract: 1.0,
      talk: 'talk1',
      listen: 'listen',
      idle: 'idle1',
      seed: 305,
      wear: () => ({
        ty: 'youth',
        head: FACE('h_mx2'),
        k: 'm',
        skin: srgb('#a06a45'),
        shirt: srgb('#3f6f8a'),
        pant: srgb('#2f4058'),
        size: 1,
        age: 0.3,
        g: [],
      }),
    },
    waghmare: {
      name: ['Waghmare', 'वाघमारे', 'वाघमारे'],
      full: ['Deputy Engineer Waghmare, speed breakers', 'उप अभियंता वाघमारे, स्पीड ब्रेकर', 'उप अभियंता वाघमारे, गतिरोधक'],
      col: '#c8d2b0',
      f0: 122,
      rate: 5.2,
      tract: 1.0,
      grit: 0.3,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 1.0,
      seed: 307,
      wear: () => ({
        ty: 'clerk',
        head: FACE('h_mx1'),
        k: 'm',
        skin: srgb('#8a5a3a'),
        shirt: srgb('#cfd9e4'),
        pant: srgb('#4a4038'),
        size: 0.97,
        age: 0.6,
        fat: 0.4,
        g: [
          ['specs', srgb('#2a2018')],
          ['lanyard', srgb('#2a4a8a')],
        ],
      }),
    },
    emcee: {
      name: ['Fair committee', 'मेला समिति', 'जत्रा समिती'],
      full: ['Mhaskar, fair committee', 'म्हसकर, मेला समिति', 'म्हसकर, जत्रा समिती'],
      col: '#ffc48a',
      f0: 150,
      rate: 6.0,
      tract: 1.0,
      talk: 'talk2',
      listen: 'listen',
      idle: 'look',
      pace: 1.1,
      seed: 309,
      wear: () => ({
        ty: 'mouche',
        head: FACE('h_mx3'),
        k: 'm',
        skin: srgb('#94603d'),
        shirt: srgb('#c8602a'),
        pant: srgb('#2c2a30'),
        size: 1,
        age: 0.45,
        fat: 0.25,
        g: [['topi', srgb('#f0ece0')]],
      }),
    },
  });
});

/* ============================================================ things ============================================================ */
HOOK.load.push(() => {
  const pl = K.plain,
    mt = K.metal;
  Object.assign(CINE.prop, {
    /* a pair of scissors that has been waiting for eleven years */
    scissors: {
      pose: 'chest',
      g(g) {
        g.mat(mt, 0xd8dcde, 0.2, 0.95);
        g.box(-0.012, 0.01, -0.0035, 0.0, 0.135, 0.0015);
        g.box(0.0, 0.01, -0.0015, 0.012, 0.135, 0.0035);
        g.mat(pl, 0xb8221c, 0.4);
        for (const x of [-0.026, 0.026])
          g.tube(
            Array.from({ length: 13 }, (_, i) => [x + Math.cos((i / 12) * TAU) * 0.021, -0.022 + Math.sin((i / 12) * TAU) * 0.03, 0]),
            0.0055,
            6,
          );
      },
    },
    /* a microphone with a cable that ends somewhere */
    mic: {
      pose: 'chest',
      g(g) {
        g.mat(pl, 0x1a1c1e, 0.45);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.1],
            [0.012, -0.1],
            [0.017, 0.06],
            [0.02, 0.075],
          ],
          12,
        );
        g.mat(mt, 0x8d9296, 0.5, 0.7);
        g.lathe(
          0,
          0,
          [
            [0.02, 0.075],
            [0.029, 0.095],
            [0.029, 0.115],
            [0.02, 0.135],
            [0.001, 0.14],
          ],
          14,
        );
      },
    },
    /* a ladle with a flat round foot, for batter */
    ladle: {
      pose: 'chest',
      g(g) {
        g.mat(mt, 0xc9cdd0, 0.25, 0.92);
        g.tube(
          [
            [0, 0.02, 0],
            [0, 0.3, 0.01],
          ],
          0.0045,
          6,
        );
        g.lathe(
          0,
          0,
          [
            [0.001, 0],
            [0.038, 0.002],
            [0.045, 0.022],
            [0.043, 0.024],
            [0.035, 0.006],
            [0.001, 0.005],
          ],
          16,
        );
      },
    },
    /* first prize */
    cooker: {
      pose: 'chest',
      up: 1,
      g(g) {
        g.mat(mt, 0xc4c8cb, 0.22, 0.95);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.09],
            [0.1, -0.09],
            [0.108, -0.075],
            [0.108, 0.05],
            [0.114, 0.056],
            [0.1, 0.075],
            [0.04, 0.092],
            [0.001, 0.094],
          ],
          26,
        );
        g.lathe(
          0,
          0,
          [
            [0.013, 0.09],
            [0.013, 0.12],
            [0.001, 0.122],
          ],
          10,
        );
        g.mat(pl, 0x17181a, 0.4);
        g.box(-0.016, 0.03, 0.1, 0.016, 0.056, 0.26);
        g.box(-0.014, 0.02, -0.15, 0.014, 0.04, -0.1);
        g.mat(pl, 0xb8221c, 0.45);
        g.box(-0.117, -0.02, -0.012, 0.117, -0.004, 0.012);
      },
    },
    /* a photograph with a white rim that somebody has carried for thirty-five years */
    photo89: {
      pose: 'print',
      palm: 1,
      len: 0.11,
      g(g) {
        g.mat(pl, 0xe9e2cf, 0.7);
        g.box(-0.075, -0.054, -0.0006, 0.075, 0.054, 0.0006);
        g.mat(pl, 0x8a7a5c, 0.4);
        g.box(-0.068, -0.047, 0.0006, 0.068, 0.047, 0.0009);
      },
    },
    /* a ladder of two halves, as electricians carry it */
    stepladder: {
      up: 1,
      g(g) {
        g.mat(K.wood, 0x9a7446, 0.8);
        for (const s of [-1, 1]) {
          for (const x of [-0.26, 0.26])
            g.tube(
              [
                [x * 1.25, 0, s * 0.72],
                [x, 3.1, s * 0.06],
              ],
              0.022,
              5,
            );
          for (let i = 1; i < 10; i++) {
            const k = i / 10.3;
            g.box(
              -0.26 * lerp(1.25, 1, k),
              3.1 * k - 0.012,
              s * lerp(0.72, 0.06, k) - 0.03,
              0.26 * lerp(1.25, 1, k),
              3.1 * k + 0.012,
              s * lerp(0.72, 0.06, k) + 0.03,
            );
          }
        }
      },
    },
  });
});

/* ============================================================ the speed breaker ============================================================ */
/* a hump of new asphalt with yellow and black stripes; posts with a ribbon, a small stand with a brass plate, flags on a line */
function m12Bump(g) {
  const Y = m12Y(0),
    w = M12.S1().hw,
    put = (l, a, y = 0, yaw = 0) => {
      const [x, z] = M12.at(l, a);
      g.at(x, y, z, Y + yaw);
    };
  put(0, M12A.bump);
  g.mat(K.asphalt || K.concrete, 0x2b2c2d, 0.95);
  g.sheet(
    20,
    12,
    (u, v) => {
      const x = lerp(-w + 0.06, w - 0.06, u),
        z = (v - 0.5) * 1.5,
        h = 0.088 * Math.pow(Math.cos((v - 0.5) * PI), 1.6) * sat((1 - Math.abs(2 * u - 1)) * 9);
      return [x, 0.004 + h, z, 1, 0];
    },
    (u, v) => [u * w * 2, v * 1.5],
  );
  for (let i = 0; i < 14; i++) {
    const x0 = lerp(-w + 0.25, w - 0.25, i / 14),
      x1 = lerp(-w + 0.25, w - 0.25, (i + 1) / 14);
    if (i & 1) continue;
    g.mat(K.paint, 0xf0c22e, 0.7);
    g.sheet(
      2,
      10,
      (u, v) => {
        const t = (v - 0.5) * 0.86;
        return [lerp(x0, x1, u) + t * 0.35, 0.0075 + 0.088 * Math.pow(Math.cos(t * (PI / 1.5) * 1.0), 1.6), t * 1.5 * 0.86, 1, 0];
      },
      (u, v) => [u, v],
    );
  }
  for (const s of [-1, 1]) {
    put(s * (w + 0.35), M12A.ribbon, CURB);
    g.mat(K.metal, 0xc8a24a, 0.35, 0.8);
    g.lathe(
      0,
      0,
      [
        [0.16, 0],
        [0.15, 0.03],
        [0.03, 0.05],
        [0.022, 0.98],
        [0.05, 1.02],
        [0.045, 1.09],
        [0.001, 1.12],
      ],
      18,
    );
    /* marigold round the post */
    for (let i = 0; i < 22; i++) {
      const a = i * 0.9,
        y = 0.1 + i * 0.038;
      g.mat(K.plain, i % 3 ? 0xe8941f : 0xf2c12e, 0.8);
      g.ball(Math.cos(a) * 0.045, y, Math.sin(a) * 0.045, 0.034, 0.028, 7, 5);
    }
  }
  /* the plate: fourteen names, and hers at the end */
  put(w + 1.25, M12A.bump - 0.4, CURB, -PI / 2 + 0.15);
  g.mat(K.stone, 0x8c8478, 0.9);
  g.box(-0.34, 0, -0.16, 0.34, 0.78, 0.16);
  g.mat(K.brass, 0xb8954a, 0.3, 0.85);
  g.box(-0.29, 0.3, 0.16, 0.29, 0.72, 0.172);
  /* paper flags from kerb to kerb */
  g.at(0, 0, 0, 0);
  for (const a of [64, 73, 86]) {
    const [x0, z0] = M12.at(-w - 0.9, a - 0.6),
      [x1, z1] = M12.at(w + 0.9, a + 0.6),
      P = u => [lerp(x0, x1, u), CURB + 4.6 - 0.75 * Math.sin(u * PI), lerp(z0, z1, u)];
    g.mat(K.rope, 0xd8ceb4, 0.9);
    g.tube(
      Array.from({ length: 13 }, (_, i) => P(i / 12)),
      0.005,
      4,
    );
    for (let i = 1; i < 26; i++) {
      const p = P(i / 26),
        q = P((i + 0.62) / 26),
        m = P((i + 0.31) / 26);
      g.mat(K.paper || K.plain, [0xd9402a, 0xf0b429, 0x2f8a5a, 0x2f6fb0, 0xe8e2d2][i % 5], 0.85);
      g.quad(p, q, [m[0], m[1] - 0.3, m[2]], [m[0], m[1] - 0.3, m[2]]);
      g.quad(q, p, [m[0], m[1] - 0.3, m[2]], [m[0], m[1] - 0.3, m[2]]);
    }
  }
}
/* ============================================================ the fair ============================================================ */
/* a street with a stage at its end, a long table with a griddle, awnings on both sides, flags, lamps that are already burning at noon */
function m12Fair(g) {
  const Y = m12F(0),
    w = M12.S2().hw,
    put = (l, a, y = 0, yaw = 0) => {
      const [x, z] = M12.fair(l, a);
      g.at(x, y, z, Y + yaw);
    };
  /* the stage: boards on trestles, a cloth all round, a frame, three steps, two loudspeakers as tall as children */
  put(0, M12A.stage);
  g.mat(K.wood, 0x9a7446, 0.8);
  for (let i = 0; i < 16; i++) g.box(-2.6 + i * 0.325, 0.62, 0, -2.6 + i * 0.325 + 0.315, 0.66, 3.0);
  g.mat(K.cotton, 0xb8332a, 0.9);
  g.sheet(
    26,
    2,
    (u, v) => [lerp(-2.62, 2.62, u), 0.64 - v * 0.62, -0.02 - 0.02 * Math.sin(u * 60), 1 - 0.14 * Math.cos(u * 60), 0],
    (u, v) => [u * 5.2, v * 0.6],
    { back: true },
  );
  for (const s of [-1, 1])
    g.sheet(
      12,
      2,
      (u, v) => [s * (2.62 + 0.02 * Math.sin(u * 30)), 0.64 - v * 0.62, u * 3, 1 - 0.14 * Math.cos(u * 30), 0],
      (u, v) => [u * 3, v * 0.6],
      { back: true },
    );
  g.mat(K.wood, 0x8a6a44, 0.8);
  for (const s of [-1, 1])
    for (const z of [0.12, 2.9])
      g.tube(
        [
          [s * 2.5, 0.62, z],
          [s * 2.5, 3.5, z],
        ],
        0.04,
        7,
      );
  g.tube(
    [
      [-2.5, 3.45, 0.12],
      [2.5, 3.45, 0.12],
    ],
    0.035,
    7,
  );
  g.tube(
    [
      [-2.5, 3.45, 2.9],
      [2.5, 3.45, 2.9],
    ],
    0.035,
    7,
  );
  g.mat(K.cotton, 0xe8b429, 0.9);
  g.sheet(
    20,
    8,
    (u, v) => [
      lerp(-2.6, 2.6, u),
      3.5 + 0.12 * Math.sin(v * PI) + 0.03 * Math.sin(u * 14),
      lerp(-0.3, 3.1, v),
      1 - 0.1 * Math.sin(u * 28),
      0,
    ],
    (u, v) => [u * 5, v * 3],
    { back: true },
  );
  g.sheet(
    40,
    2,
    (u, v) => [lerp(-2.6, 2.6, u), 3.5 - v * (0.3 + 0.08 * Math.abs(Math.sin(u * 40))), -0.3, 1 - 0.1 * Math.sin(u * 80), 0],
    (u, v) => [u * 5, v],
    { back: true },
  );
  g.mat(K.wood, 0x7a5a38, 0.8);
  for (let i = 0; i < 3; i++) g.box(-2.45, 0, -0.95 + i * 0.3, -1.45, 0.2 + i * 0.2, -0.66 + i * 0.3);
  for (const s of [-1, 1]) {
    g.mat(K.plain, 0x17181a, 0.7);
    g.box(s * 3.15 - 0.27, 0, 0.1, s * 3.15 + 0.27, 1.25, 0.6);
    g.mat(K.plain, 0x26282a, 0.5);
    for (const y of [0.38, 0.92])
      g.tube(
        [
          [s * 3.15, y, 0.085],
          [s * 3.15, y, 0.1],
        ],
        0.19,
        20,
      );
  }
  /* the table of the cooks: three griddles over gas, bowls with batter, a stack of plates, bottles, a cloth */
  put(M12A.tawa[0], M12A.tawa[1], 0, PI);
  g.mat(K.wood, 0x8a6a44, 0.8);
  g.box(-1.9, 0.78, -0.36, 1.9, 0.82, 0.36);
  for (const x of [-1.8, 1.8]) for (const z of [-0.28, 0.28]) g.box(x - 0.03, 0, z - 0.03, x + 0.03, 0.78, z + 0.03);
  g.mat(K.cotton, 0xe9e2cf, 0.92);
  g.sheet(
    24,
    2,
    (u, v) => [lerp(-1.92, 1.92, u), 0.824 - v * 0.42, 0.365 + 0.012 * Math.sin(u * 50) * v, 1 - 0.1 * Math.cos(u * 50) * v, 0],
    (u, v) => [u * 3.8, v * 0.42],
    { back: true },
  );
  for (const x of [-1.3, 0, 1.3]) {
    g.mat(K.metal, 0x2f3133, 0.6, 0.5);
    g.lathe(
      x,
      -0.1,
      [
        [0.16, 0.82],
        [0.17, 0.86],
        [0.12, 0.9],
        [0.13, 0.92],
      ],
      18,
    );
    g.mat(K.metal, 0x1d1e20, 0.35, 0.75);
    g.lathe(
      x,
      -0.1,
      [
        [0.001, 0.925],
        [0.23, 0.925],
        [0.245, 0.94],
        [0.24, 0.944],
        [0.225, 0.932],
        [0.001, 0.932],
      ],
      34,
    );
    g.mat(K.plain, 0x3f7fd8, 0.4, 0, 0.8);
    for (let i = 0; i < 12; i++)
      g.ball(x + Math.cos((i / 12) * TAU) * 0.13, 0.905, Math.sin((i / 12) * TAU) * 0.13 - 0.1, 0.008, 0.012, 5, 4);
  }
  for (const [x, z, r, c] of [
    [-0.62, 0.05, 0.13, 0xf0ead8],
    [0.66, 0.08, 0.13, 0xf0ead8],
    [-0.66, -0.2, 0.075, 0x5f8a3a],
    [0.62, -0.2, 0.075, 0xc8462a],
  ]) {
    g.mat(K.metal, 0xb9bdbf, 0.28, 0.9);
    g.lathe(
      x,
      z,
      [
        [r * 0.6, 0.82],
        [r, 0.9],
        [r * 1.04, 0.93],
        [r * 0.96, 0.925],
        [r * 0.9, 0.9],
      ],
      20,
    );
    g.mat(K.plain, c, 0.5);
    g.disc(x, 0.912, z, r * 0.92, 20);
  }
  g.mat(K.metal, 0xd9dcdd, 0.25, 0.9);
  for (let i = 0; i < 12; i++)
    g.lathe(
      -1.72,
      0.05,
      [
        [0.001, 0.82 + i * 0.011],
        [0.12, 0.82 + i * 0.011],
        [0.135, 0.842 + i * 0.011],
      ],
      16,
    );
  g.mat(K.metal, 0xa8322a, 0.5, 0.3);
  for (const x of [-1.3, 1.3])
    g.lathe(
      x,
      0.62,
      [
        [0.001, 0.02],
        [0.15, 0.02],
        [0.16, 0.1],
        [0.16, 0.48],
        [0.11, 0.6],
        [0.05, 0.63],
        [0.05, 0.68],
        [0.001, 0.68],
      ],
      18,
    );
  /* a cloth over the cooks, on four poles */
  g.mat(K.wood, 0x8a6a44, 0.8);
  for (const x of [-2.1, 2.1])
    for (const z of [-0.6, 1.5])
      g.tube(
        [
          [x, 0, z],
          [x, z > 0 ? 2.75 : 2.45, z],
        ],
        0.025,
        6,
      );
  g.mat(K.canvas, 0x2f7a8a, 0.9);
  g.sheet(
    14,
    6,
    (u, v) => [
      lerp(-2.2, 2.2, u),
      lerp(2.42, 2.78, v) - 0.1 * Math.sin(u * PI) * Math.sin(v * PI),
      lerp(-0.75, 1.6, v),
      1 - 0.08 * Math.sin(u * 20),
      0,
    ],
    (u, v) => [u * 4.4, v * 2.4],
    { back: true },
  );
  /* stands along both kerbs: balloons on a stick, bangles, sugar cane, a wheel of fortune that never wins */
  for (const [l, a, c, k] of [
    [-w + 0.4, 30, 0xb8472f, 0],
    [w - 0.4, 34, 0x3f7a5a, 1],
    [-w + 0.4, 44, 0xd8a83a, 2],
    [-w + 0.4, 66, 0x2f5f9a, 1],
    [w - 0.4, 71, 0x8a2a6a, 0],
  ]) {
    put(l, a, 0, l < 0 ? PI / 2 : -PI / 2);
    g.mat(K.wood, 0x8a6a44, 0.8);
    g.box(-0.85, 0.72, -0.35, 0.85, 0.76, 0.35);
    for (const x of [-0.8, 0.8])
      for (const z of [-0.3, 0.3])
        g.tube(
          [
            [x, 0, z],
            [x, z < 0 ? 2.25 : 2.0, z],
          ],
          0.02,
          6,
        );
    g.mat(K.canvas, c, 0.9);
    g.sheet(
      10,
      4,
      (u, v) => [lerp(-0.95, 0.95, u), lerp(2.28, 1.98, v) - 0.05 * Math.sin(u * PI), lerp(-0.42, 0.62, v), 1 - 0.1 * Math.sin(u * 22), 0],
      (u, v) => [u * 1.9, v],
      { back: true },
    );
    g.sheet(
      12,
      1,
      (u, v) => [lerp(-0.9, 0.9, u), 0.75 - v * 0.6, 0.36, 1 - 0.1 * Math.cos(u * 34), 0],
      (u, v) => [u * 1.8, v * 0.6],
      { back: true },
    );
    const Q = RNG(a * 7);
    if (k === 0)
      for (let i = 0; i < 26; i++) {
        g.mat(K.plain, [0xe23a3a, 0xf2c12e, 0x3f8fd8, 0x4caf50, 0xe86aa8][i % 5], 0.25);
        g.ball(Q.r(-0.8, 0.8), 2.45 + Q() * 0.85, Q.r(-0.35, 0.35), 0.12, 0.15, 10, 8);
      }
    else
      for (let i = 0; i < 30; i++) {
        g.mat(k === 1 ? K.metal : K.plain, [0xd8b04a, 0xc8322a, 0x2f8a5a, 0x7a4ac0][i % 4], 0.3, k === 1 ? 0.7 : 0);
        g.lathe(
          Q.r(-0.75, 0.75),
          Q.r(-0.26, 0.26),
          [
            [0.034, 0.765],
            [0.038, 0.775],
            [0.034, 0.785 + Q() * 0.03],
          ],
          10,
        );
      }
  }
  /* flags and lamps over the street */
  g.at(0, 0, 0, 0);
  for (const a of [18, 27, 36, 46, 55, 65, 75, 84]) {
    const [x0, z0] = M12.fair(-w - 1, a - 1),
      [x1, z1] = M12.fair(w + 1, a + 1),
      P = u => [lerp(x0, x1, u), CURB + 5.0 - 0.8 * Math.sin(u * PI), lerp(z0, z1, u)];
    g.mat(K.cable, 0x24211c, 0.8);
    g.tube(
      Array.from({ length: 13 }, (_, i) => P(i / 12)),
      0.006,
      4,
    );
    for (let i = 1; i < 24; i++) {
      const p = P(i / 24);
      if (a % 2) {
        const q = P((i + 0.6) / 24),
          m = P((i + 0.3) / 24);
        g.mat(K.plain, [0xe8602a, 0xf0b429, 0x2f8a5a, 0xd83a6a, 0x3f7fd8][i % 5], 0.85);
        for (const [s, t] of [
          [p, q],
          [q, p],
        ])
          g.quad(s, t, [m[0], m[1] - 0.34, m[2]], [m[0], m[1] - 0.34, m[2]]);
      } else if (i & 1) {
        g.mat(K.plain, [0xffd88a, 0xff8a6a, 0x9ad0ff][i % 3], 0.3, 0, 0.55);
        g.ball(p[0], p[1] - 0.05, p[2], 0.032, 0.045, 8, 6);
      }
    }
  }
}
/* the board over the stage */
const m12Board = (g, w, h) => {
  const q = g.createLinearGradient(0, 0, 0, h);
  q.addColorStop(0, '#7a1420');
  q.addColorStop(1, '#b8332a');
  g.fillStyle = q;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#f0c23a';
  g.lineWidth = 12;
  g.strokeRect(14, 14, w - 28, h - 28);
  g.textAlign = 'center';
  g.fillStyle = '#ffe9a8';
  g.font = '700 128px "Khand", "Poppins", sans-serif';
  g.fillText('आकाश दीवान कोण?', w / 2, 150, w - 80);
  g.fillStyle = '#ffffff';
  g.font = '400 58px "Archivo Black", "Anton", sans-serif';
  g.fillText('WHO LOOKS LIKE AKASH DEEWAN?', w / 2, 226, w - 90);
  g.fillStyle = '#ffd98a';
  g.font = '700 36px "Poppins", sans-serif';
  g.fillText('1st prize: one pressure cooker, 5 litres', w / 2, 284, w - 90);
};
/* the plate beside the speed breaker */
const m12Plate = (g, w, h) => {
  g.fillStyle = '#c9a552';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#5a4214';
  g.lineWidth = 6;
  g.strokeRect(12, 12, w - 24, h - 24);
  g.fillStyle = '#3c2a0a';
  g.textAlign = 'center';
  g.font = '700 46px "Khand", "Poppins", sans-serif';
  g.fillText('गतिरोधक क्र. १', w / 2, 66, w - 60);
  g.font = '400 30px "Archivo Black", sans-serif';
  g.fillText('SPEED BREAKER No. 1', w / 2, 106, w - 60);
  g.font = '700 17px "Poppins", sans-serif';
  [
    'Opened by the hand of Akash Deewan',
    'Asked for: eleven years ago',
    'Committees: three.  Letters: two hundred and six',
    'Height: ten centimetres',
  ].forEach((t, i) => g.fillText(t, w / 2, 146 + i * 30, w - 60));
};

/* ---------- solid while it stands there: [street, l, a, half width, half length, height] ---------- */
const M12SOLID = [
  [2, 0, M12A.stage + 1.5, 2.7, 1.6, 0.66],
  [2, M12A.tawa[0], M12A.tawa[1], 1.9, 0.4, 0.95],
  [2, -3.5, 30, 0.4, 0.9, 0.9],
  [2, 3.5, 34, 0.4, 0.9, 0.9],
  [2, -3.5, 44, 0.4, 0.9, 0.9],
  [2, -3.5, 66, 0.4, 0.9, 0.9],
  [2, 3.5, 71, 0.4, 0.9, 0.9],
];
M12.solid = [];
HOOK.load.push(() => {
  for (const [k, l, a, w, d, h] of M12SOLID) {
    const S = k > 1 ? M12.S2() : M12.S1(),
      [x, z] = S.F.at(l, a),
      i = addSolid(x, z, w, d, S.F.yaw, h);
    SOLID.h[i] = -9;
    M12.solid.push({ i, k, h });
  }
});
/* what of the day stands there: 0 nothing, 1 the speed breaker, 2 the fair, 3 both */
/* the photograph itself. The picture was taken in the game (the lane of M11 on a feast day, thirty people, somebody on a ladder) and lies in the pack photo89; as long as it is not
   there the print shows a lane out of focus */
M12.lane89 = (g, w, h) => {
  const m = 26;
  g.fillStyle = '#ece4d0';
  g.fillRect(0, 0, w, h);
  g.save();
  g.beginPath();
  g.rect(m, m, w - 2 * m, h - 2 * m);
  g.clip();
  if (M12.im) {
    const a = M12.im.naturalWidth || M12.im.width,
      b = M12.im.naturalHeight || M12.im.height,
      k = Math.max((w - 2 * m) / a, (h - 2 * m) / b);
    g.drawImage(M12.im, w / 2 - (a * k) / 2, h / 2 - (b * k) / 2, a * k, b * k);
  } else {
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, '#d8cba6');
    q.addColorStop(0.55, '#a88f66');
    q.addColorStop(1, '#6a5638');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    const R = RNG(1989),
      blob = (x, y, rx, ry, c) => {
        const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        r.addColorStop(0, c);
        r.addColorStop(0.6, c);
        r.addColorStop(1, 'rgba(0,0,0,0)');
        g.save();
        g.translate(x, y);
        g.scale(rx, ry);
        g.fillStyle = r;
        g.beginPath();
        g.arc(0, 0, 1, 0, TAU);
        g.fill();
        g.restore();
      };
    blob(w * 0.16, h * 0.4, w * 0.2, h * 0.62, 'rgba(70,52,34,.75)');
    blob(w * 0.84, h * 0.4, w * 0.2, h * 0.62, 'rgba(78,58,38,.75)');
    blob(w * 0.5, h * 0.3, w * 0.075, h * 0.05, 'rgba(36,70,130,.9)');
    for (let i = 0; i < 26; i++) {
      const x = w * (0.2 + 0.6 * ((i % 9) / 8)) + (R() - 0.5) * 26,
        y = h * (0.62 + 0.09 * Math.floor(i / 9)) + (R() - 0.5) * 14;
      blob(
        x,
        y + 62,
        34,
        74,
        ['rgba(180,60,60,.8)', 'rgba(230,220,200,.8)', 'rgba(60,90,120,.8)', 'rgba(210,160,60,.8)', 'rgba(80,110,70,.8)'][i % 5],
      );
      blob(x, y - 16, 19, 23, 'rgba(120,80,54,.95)');
    }
  }
  /* thirty-five years in a wallet */
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = '#f0dcae';
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  const q = g.createLinearGradient(0, 0, w, h);
  q.addColorStop(0, 'rgba(255,214,150,.16)');
  q.addColorStop(1, 'rgba(120,60,40,.14)');
  g.fillStyle = q;
  g.fillRect(0, 0, w, h);
  g.restore();
  g.strokeStyle = 'rgba(255,250,235,.75)';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(w * 0.52, 0);
  g.lineTo(w * 0.515, h * 0.4);
  g.lineTo(w * 0.523, h);
  g.stroke();
  g.fillStyle = '#6a4a3a';
  g.font = '700 22px "Poppins", sans-serif';
  g.textAlign = 'right';
  g.fillText('SEP 1989', w - m - 10, h - m - 12);
};
HOOK.load.push(() => {
  if (typeof asset !== 'function' || !asset.has || !asset.has('photo89') || typeof Image === 'undefined') return;
  asset('photo89').then(t => {
    const im = new Image();
    im.onload = () => {
      M12.im = im;
      if (M12.paper) M12.paper.paint();
      if (typeof CASEBOARD !== 'undefined' && CASEBOARD.fresh) CASEBOARD.fresh();
    };
    im.src = t.startsWith('data:') ? t : 'data:image/webp;base64,' + t.trim();
  });
});
M12.show = function (on) {
  this.on = on;
  for (const q of this.solid) SOLID.h[q.i] = on & q.k ? q.h : -9;
  if (on & 1 && this.bump === undefined) {
    this.bump = ACT2.mesh(9000, m12Bump);
    this.plate = ACT2.poster(0.56, 0.4, 560, 400, m12Plate, { rough: 0.35 });
    this.band = m12Band();
  }
  if (on & 2 && this.street === undefined) {
    this.street = ACT2.mesh(26000, m12Fair);
    this.sign = ACT2.poster(4.7, 1.28, 1100, 300, m12Board);
  }
};
/* the ribbon: red silk that hangs a little; cut, it lies in two halves on the road */
const m12Band = () => {
  if (typeof MAT === 'undefined' || !MAT.kit || window.NANO) return null;
  const mk = f => {
      const g = new GB(900);
      g.at(0, 0, 0, 0);
      g.mat(K.silk || K.cotton, 0xc41f2c, 0.35);
      f(g);
      const m = new THREE.Mesh(g.geo(), MAT.kit);
      m.visible = false;
      m.castShadow = m.receiveShadow = true;
      m.layers.set(LAYER_DYN);
      scene.add(m);
      return m;
    },
    w = M12.S1().hw + 0.33;
  return [
    mk(g => {
      g.sheet(
        40,
        2,
        (u, v) => [
          lerp(-w, w, u),
          0.98 + CURB - 0.26 * Math.sin(u * PI) - v * 0.075,
          0.02 * Math.sin(u * 23),
          1 - 0.1 * Math.cos(u * 46),
          0,
        ],
        (u, v) => [u * 8, v],
        { back: true },
      );
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        g.sheet(
          6,
          2,
          (u, v) => [
            Math.cos(a) * 0.09 * Math.sin(u * PI) + (v - 0.5) * 0.05 * Math.sin(a),
            0.72 + CURB + Math.sin(a) * 0.09 * Math.sin(u * PI) - (v - 0.5) * 0.05 * Math.cos(a),
            0.03 + 0.03 * u,
            1,
            0,
          ],
          (u, v) => [u, v],
          { back: true },
        );
      }
    }),
    mk(g => {
      for (const s of [-1, 1])
        g.sheet(
          26,
          2,
          (u, v) => [
            s * lerp(w, 0.5, u),
            Math.max(0.012, 0.98 + CURB - 1.3 * u - v * 0.05) + 0.012 * Math.abs(Math.sin(u * 40)),
            0.12 * Math.sin(u * 9) + (v - 0.5) * 0.06,
            1,
            0,
          ],
          (u, v) => [u * 4, v],
          { back: true },
        );
    }),
  ];
};
{
  const e = new THREE.Euler();
  HOOK.draw.push(() => {
    const on = M12.on,
      cam = camera.position;
    if (M12.bump === undefined && M12.street === undefined && !M12.holds) return;
    const near = (F, a, r) => {
      const [x, z] = F.at(0, a);
      return hyp(cam.x - x, cam.z - z) < r;
    };
    if (M12.bump !== undefined) {
      const v = !!(on & 1) && near(M12.S1().F, M12A.bump, 260);
      if (M12.bump) M12.bump.visible = v;
      if (M12.plate) {
        const [x, z] = M12.at(M12.S1().hw + 1.25 - 0.176, M12A.bump - 0.4);
        M12.plate.visible = v;
        M12.plate.position.set(x, CURB + 0.51, z);
        M12.plate.rotation.set(0, m12Y(-PI / 2 + 0.15), 0);
      }
      if (M12.band) {
        const [x, z] = M12.at(0, M12A.ribbon);
        M12.band.forEach((m, i) => {
          m.visible = v && M12.ribbon === i + 1;
          m.position.set(x, 0, z);
          m.rotation.y = m12Y(0);
        });
      }
    }
    if (M12.street !== undefined) {
      const v = !!(on & 2) && near(M12.S2().F, 55, 300);
      if (M12.street) M12.street.visible = v;
      if (M12.sign) {
        const [x, z] = M12.fair(0, M12A.stage - 0.33);
        M12.sign.visible = v;
        M12.sign.position.set(x, 4.18, z);
        M12.sign.rotation.set(e.x * 0 - 0.04, m12F(PI), 0, 'YXZ');
      }
    }
    /* the photograph between his hands */
    const a = M12.holds;
    if (a && M12.paper === undefined) M12.paper = ACT2.poster(0.15, 0.108, 900, 648, M12.lane89, { rough: 0.35 });
    if (M12.paper) {
      M12.paper.visible = !!a && CINE.all.has(a);
      if (M12.paper.visible) {
        const b = a.b,
          s = Math.sin(b.yaw),
          c = Math.cos(b.yaw);
        M12.paper.position.set(b.x + s * 0.335, b.y + 1.215, b.z + c * 0.335);
        M12.paper.rotation.set(-0.72, b.yaw + PI, 0, 'YXZ');
      }
    }
    M12.pan();
  });
}

/* ---------- a dosa: batter that runs in a spiral, its colour as it bakes, the roll at the end. M12.dosa = { r, ang, heat, roll, p: [x, y, z], yaw } or null ---------- */
M12.dosa = null;
M12.pan = () => {
  const D = M12.dosa;
  if (!D && !M12.pm) return;
  if (!M12.pm) {
    if (typeof MAT === 'undefined' || !MAT.kit || window.NANO) return;
    /* the lacework of a dosa: rings from the ladle, holes from the steam, brown where it is thin */
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d'),
      R = RNG(4711),
      disc = f => {
        const G = new THREE.CircleGeometry(1, 72);
        G.rotateX(-PI / 2);
        const m = new THREE.Mesh(G, f);
        m.visible = false;
        m.receiveShadow = true;
        m.layers.set(LAYER_DYN);
        scene.add(m);
        return m;
      };
    g.translate(256, 256);
    const base = g.createRadialGradient(0, 0, 10, 0, 0, 250);
    base.addColorStop(0, 'rgba(196,120,44,.55)');
    base.addColorStop(0.7, 'rgba(190,104,34,.85)');
    base.addColorStop(1, 'rgba(150,74,20,1)');
    g.fillStyle = base;
    g.beginPath();
    g.arc(0, 0, 250, 0, TAU);
    g.fill();
    for (let a = 0; a < TAU * 8; a += 0.05) {
      const r = 8 + (a / (TAU * 8)) * 238;
      g.fillStyle = `rgba(238,206,150,${0.1 + 0.18 * R()})`;
      g.beginPath();
      g.arc(Math.cos(a) * r + R() * 5, Math.sin(a) * r + R() * 5, 5 + R() * 5, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 900; i++) {
      const a = R() * TAU,
        r = Math.sqrt(R()) * 244;
      g.fillStyle = R() < 0.6 ? `rgba(92,44,12,${0.15 + R() * 0.3})` : `rgba(248,226,180,${0.12 + R() * 0.25})`;
      g.beginPath();
      g.arc(Math.cos(a) * r, Math.sin(a) * r, 0.8 + R() * 3, 0, TAU);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    M12.pm = {
      raw: disc(std({ color: 0xf1e8d2, roughness: 0.42 })),
      gold: disc(std({ map: t, roughness: 0.55, transparent: true, opacity: 0, depthWrite: false })),
      roll: new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.03, 0.34, 20, 1, false), std({ map: t, roughness: 0.55, color: 0xffe2b8 })),
      wob: new Float32Array(73),
    };
    const L = M12.pm.roll;
    L.visible = false;
    L.castShadow = L.receiveShadow = true;
    L.layers.set(LAYER_DYN);
    scene.add(L);
    /* no ladle draws a perfect circle */
    for (const k of ['raw', 'gold']) {
      const p = M12.pm[k].geometry.attributes.position;
      for (let i = 1; i < p.count; i++) {
        const a = Math.atan2(p.getZ(i), p.getX(i)),
          f = 1 + 0.035 * Math.sin(a * 3 + 1) + 0.022 * Math.sin(a * 7 + 2) + 0.012 * Math.sin(a * 13);
        p.setXYZ(i, p.getX(i) * f, 0, p.getZ(i) * f);
      }
      M12.pm[k].geometry.computeVertexNormals();
    }
  }
  const { raw, gold, roll } = M12.pm;
  raw.visible = gold.visible = roll.visible = false;
  if (!D) return;
  const [x, y, z] = D.p;
  if (D.roll) {
    const k = smooth(0, 1, D.roll);
    roll.visible = true;
    roll.position.set(x, y + 0.036, z);
    roll.rotation.set(0, D.yaw, PI / 2, 'YXZ');
    roll.scale.set(lerp(2.4, 1, k), 1, lerp(2.4, 1, k));
    return;
  }
  if (D.r < 0.012) return;
  raw.visible = true;
  raw.position.set(x, y + 0.003, z);
  raw.scale.set(D.r, 1, D.r);
  raw.rotation.y = D.yaw;
  const h = sat(D.heat);
  raw.material.color.setRGB(lerp(0.89, 0.9, h), lerp(0.81, 0.62, h), lerp(0.64, 0.32, h));
  gold.visible = h > 0.05;
  gold.position.set(x, y + 0.0045, z);
  gold.scale.set(D.r, 1, D.r);
  gold.rotation.y = D.yaw;
  gold.material.opacity = smooth(0.15, 1, h);
  const b = sat((D.heat - 1.05) / 0.35);
  gold.material.color.setScalar(1 - 0.78 * b);
};

/* ============================================================ who stands where ============================================================ */
const m12To = (l, a, L, A) => Math.atan2(L - l, A - a);
/* those who have come to look: [place in the crowd, where they look]. k: 1 speed breaker, 2 dosa, 3 stage */
M12.crowd = function (c, k) {
  A1B.drop(c.crowd);
  c.crowd = [];
  if (!k) return;
  const R = RNG(12 + k),
    at = k === 1 ? M12.at : M12.fair,
    Y = k === 1 ? m12Y : m12F,
    w = (k === 1 ? M12.S1() : M12.S2()).hw,
    add = (l, a, L, A) => {
      const [x, z] = at(l, a);
      c.crowd.push(A1B.extra(1200 + k * 100 + c.crowd.length * 7, x, z, Y(m12To(l, a, L, A))));
    };
  if (k === 1) {
    for (let i = 0; i < 16; i++) {
      const s = i & 1 ? 1 : -1;
      add(s * (w + 0.75 + (i % 4 > 1 ? 0.95 : 0) + R.r(-0.15, 0.15)), 64 + (i >> 1) * 2.7 + R.r(-0.4, 0.4), 0, M12A.ribbon + 1);
    }
    return;
  }
  const [tl, ta] = M12A.tawa;
  for (let i = 0; i < (k === 2 ? 13 : 6); i++)
    add(tl + (i % 7) * 0.85 - 2.6 + R.r(-0.15, 0.15), ta - 2.0 - Math.floor(i / 7) * 0.95 - R.r(0, 0.3), tl, ta);
  for (let i = 0; i < (k === 3 ? 18 : 6); i++)
    add(((i % 6) - 2.5) * 0.98 + R.r(-0.2, 0.2), M12A.stage - 3.0 - Math.floor(i / 6) * 1.05 - R.r(0, 0.3), 0, M12A.stage + 1);
  /* and those who sell */
  for (const [l, a] of [
    [-w - 0.45, 30],
    [w + 0.45, 34],
    [-w - 0.45, 44],
    [-w - 0.45, 66],
    [w + 0.45, 71],
  ])
    add(l, a, 0, a - 1);
};
M12.off = c => {
  for (const k of ['ch', 'st', 'wg', 'em', 'sv', 'im']) {
    const a = c[k];
    if (a && CINE.all.has(a)) a.leave();
    c[k] = null;
  }
};
/* the two passengers: the star in the back, the assistant of the assistant in front */
M12.board = (c, dress = 'star', front = 'chintu') => {
  const v = ensureTaxi();
  for (const k of ['ch', 'st']) if (c[k] && CINE.all.has(c[k])) c[k].leave();
  c.st = standIn(dress, v.x, v.z, 0);
  c.st.ride(v, 'bl');
  c.st.look = undefined;
  c.ch = front ? standIn(front, v.x, v.z, 0) : null;
  if (c.ch) {
    c.ch.ride(v, 'l');
    c.ch.look = undefined;
  }
  return v;
};

/* ============================================================ the scenes ============================================================ */
SCN.M12_open = {
  place(S) {
    S.sky({ h: 10.0, rain: 0 });
    ACT2.stage();
    /* the fair and the speed breaker are built now, while the picture is still dark */
    if (!CINE.reel) {
      M12.show(3);
      M12.show(1);
    }
    const v = ensureTaxi(),
      k = GRJ.at('kerb');
    S.park(v, k[0], k[2], k[3]);
    const F = (S.F = (l, a) => toWorld(v, l, a)),
      w = v.S.hw;
    S.go(...F(w + 1, 0.4));
    S.set(...F(w + 1.4, 0.6), 6);
    S.hero(...F(w + 0.95, 1.3), v.yaw - 2.2).hold('R', 'cloth', 'low');
    S.cast('chintu', ...F(w + 3.4, 5.4), v.yaw + PI + 0.35);
    S.cast('star', ...F(w + 4.1, 5.9), v.yaw + PI + 0.35);
    S.cast('imran', ...GRJ.w(-0.4, 0.4), GRJ.yaw).hold('R', 'glass', 'glass');
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      m = S.A.chintu,
      s = S.A.star,
      im = S.A.imran,
      F = S.F,
      v = GAME.taxi,
      w = v.S.hw,
      H = (l, a, h) => atH(F(l, a), CURB + h);
    m.walk(...F(w + 2.1, 2.3), { sp: 2.1 });
    s.walk(...F(w + 3.0, 2.0), { sp: 1.5 });
    im.walk(...F(w + 2.6, -0.9), { sp: 0.8 });
    S.cut(
      S.wide(H(w + 0.6, -2.4, 1.62), H(w + 2.9, 4.2, 1.35), {
        p2: H(w + 0.7, -1.9, 1.6),
        d: 6,
        fov: 40,
        see: [m],
        name: 'somebody under dark glasses',
      }),
    );
    yield* S.say(
      'chintu',
      [
        'Brother! Open the door! Not that one! The one where nobody is looking!',
        'भाई! दरवाज़ा खोल! वो वाला नहीं! जिधर कोई देख न रहा हो!',
        'भाऊ! दार उघड! ते नाही! जिकडे कोणी बघत नाही ते!',
      ],
      { stay: 1, gap: 0.2 },
    );
    yield* S.until(S.there(m, s), 4);
    m.turn(r);
    s.turn(r);
    r.turn(s);
    yield* S.say('raghu', ['Nobody is looking at all. It is Sunday.', 'कोई भी नहीं देख रहा। इतवार है।', 'कोणीच बघत नाहीये. रविवार आहे.'], {
      to: 'chintu',
      k: 'close',
      gap: 0.5,
    });
    s.g('stop', { d: 1.6 });
    yield* S.say('star', ['Do not be afraid. It is really me.', 'डरो मत। सच में मैं ही हूँ।', 'घाबरू नका. खरंच मीच आहे.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.9,
    });
    yield* S.say('raghu', ['... Who?', '... कौन?', '... कोण?'], { to: 'star', k: 'close', gap: 0.6 });
    im.turn(s);
    im.look = s;
    yield* S.say(
      'chintu',
      [
        'Akash Deewan! “Storm of Love”! “Storm of Love Two”! He jumped from a train on to a horse!',
        'आकाश दीवान! “प्यार का तूफ़ान”! “प्यार का तूफ़ान दो”! चलती ट्रेन से घोड़े पर कूदे थे!',
        'आकाश दीवान! “प्रेमाचं वादळ”! “प्रेमाचं वादळ दोन”! चालत्या रेल्वेतून घोड्यावर उडी मारली होती!',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
    yield* S.say(
      'star',
      [
        'The horse was a mattress. ... Is that the taxi from my film?',
        'घोड़ा एक गद्दा था। ... ये मेरी फ़िल्म वाली टैक्सी है न?',
        'घोडा म्हणजे गादी होती. ... ही माझ्या सिनेमातली टॅक्सी ना?',
      ],
      { to: 'raghu', k: 'over', gap: 0.3 },
    );
    yield* S.say('raghu', ['Yesterday she was in it. So was I.', 'कल ये उसमें थी। मैं भी।', 'काल ही त्यात होती. मीही.'], {
      to: 'star',
      k: 'close',
      gap: 0.4,
    });
    yield* S.say('star', ['You are my back!', 'तुम मेरी पीठ हो!', 'तू माझी पाठ आहेस!'], { to: 'raghu', k: 'close', gap: 0.5 });
    yield* S.say('raghu', ['Then you are my face, sir.', 'फिर तो आप मेरा चेहरा हुए, सर।', 'मग तुम्ही माझा चेहरा झालात, सर.'], {
      to: 'star',
      k: 'close',
      gap: 0.3,
    });
    yield* S.say('star', ['That costs extra.', 'उसके अलग लगते हैं।', 'त्याचे वेगळे लागतात.'], { to: 'raghu', k: 'close', gap: 0.7 });
    yield* S.say(
      'chintu',
      [
        'His own car is too clean. The poster says: a man of the people. Three appearances today, brother. In a taxi!',
        'इनकी अपनी गाड़ी बहुत साफ़ है। पोस्टर पे लिखा है: जनता का आदमी। आज तीन जगह दिखना है, भाई। टैक्सी में!',
        'यांची स्वतःची गाडी फार स्वच्छ आहे. पोस्टरवर लिहिलंय: जनतेचा माणूस. आज तीन ठिकाणी दिसायचंय, भाऊ. टॅक्सीतून!',
      ],
      { to: 'raghu', k: 'over', gap: 0.3 },
    );
    yield* S.say('raghu', ['And who are you today?', 'और आज तू कौन है?', 'आणि आज तू कोण आहेस?'], { to: 'chintu', k: 'close', gap: 0.3 });
    yield* S.say(
      'chintu',
      ['The assistant of the assistant. I hold his glasses.', 'असिस्टेंट का असिस्टेंट। इनका चश्मा पकड़ता हूँ।', 'असिस्टंटचा असिस्टंट. यांचा चष्मा धरतो.'],
      { to: 'raghu', k: 'close', gap: 0.7 },
    );
    r.look = im;
    S.cut(S.mcu ? S.mcu(im, r, {}) : S.close(im, r, {}));
    yield 1.6;
    yield* S.say('raghu', ['Imran. ... Imran, breathe.', 'इमरान। ... इमरान, साँस ले।', 'इम्रान. ... इम्रान, श्वास घे.'], {
      to: 'imran',
      k: 'close',
      gap: 0.9,
    });
    im.g('give', { d: 1.6 });
    yield* S.say('imran', ['... Tea?', '... चाय?', '... चहा?'], { to: 'star', k: 'close', gap: 0.7 });
    yield* S.say('star', ['Cutting.', 'कटिंग।', 'कटिंग.'], { to: 'imran', k: 'close', gap: 0.5 });
    r.look = s;
    S.cut(S.close(r, s, {}));
    yield 1.7;
  },
  end(S) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    const v = GAME.taxi,
      [x, z] = v ? toWorld(v, -(v.S.hw + 1.0), 0.2) : GRJ.w(0.4, 4.3);
    placePlayer(x, z, v ? v.yaw + PI / 2 : GRJ.yaw);
  },
};
/* eleven years, three committees, ten centimetres */
SCN.M12_bump = {
  place(S, c) {
    S.sky({ h: 10.7, rain: 0 });
    M12.show(M12.on | 1);
    M12.ribbon = 1;
    if (c) M12.off(c);
    if (c && !(c.crowd || []).length) M12.crowd(c, 1);
    const at = M12.at,
      y = m12Y;
    S.go(...at(0, 70));
    S.set(...at(0, 70), 8);
    const v = ensureTaxi(),
      [cx, cz] = at(-0.4, M12A.stop - 1.5);
    S.park(v, cx, cz, y(0));
    S.hero(...at(-1.75, 63.6), y(0.5));
    S.cast('star', ...at(0.2, 71.0), y(PI));
    S.cast('waghmare', ...at(-1.15, 71.1), y(PI - 0.5)).hold('L', 'ledger', 'chest');
    S.cast('chintu', ...at(-2.5, 65.6), y(m12To(-2.5, 65.6, 0, 71)));
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      s = S.A.star,
      w = S.A.waghmare,
      m = S.A.chintu,
      H = (l, a, h) => atH(M12.at(l, a), h);
    S.cut(
      S.wide(H(3.0, 60.5, 2.1), H(-0.5, 71.5, 1.0), {
        p2: H(2.6, 61.4, 2.0),
        d: 8,
        fov: 44,
        see: [s, w],
        name: 'a street has waited for this',
      }),
    );
    yield 1.0;
    w.g('point', { d: 2.2, at: H(0, M12A.bump, 0.1) });
    yield* S.say(
      'waghmare',
      [
        'For eleven years we have asked for this speed breaker! Today it stands! ... It lies!',
        'ग्यारह साल हमने इस स्पीड ब्रेकर की माँग की! आज ये खड़ा है! ... पड़ा है!',
        'अकरा वर्षं आपण या गतिरोधकाची मागणी केली! आज तो उभा आहे! ... आडवा आहे!',
      ],
      { stay: 1, gap: 0.5 },
    );
    s.hold('R', 'scissors', 'chest');
    yield* S.say(
      'star',
      [
        'In my films I have driven over walls, over bridges, over two villains. Today I drive over this. ... Slowly.',
        'फ़िल्मों में मैंने दीवारों के ऊपर से गाड़ी निकाली, पुलों के ऊपर से, दो विलनों के ऊपर से। आज इसके ऊपर से। ... धीरे।',
        'सिनेमात मी भिंतींवरून गाडी नेली, पुलांवरून, दोन व्हिलनवरून. आज याच्यावरून. ... हळू.',
      ],
      { to: 'waghmare', k: 'close', gap: 0.3 },
    );
    s.turn({ x: M12.at(0.1, 75)[0], z: M12.at(0.1, 75)[1] });
    yield 0.5;
    s.g('point', { d: 1.5, at: H(0.1, M12A.ribbon, 0.95) });
    S.cut(S.wide(H(1.6, 73.9, 1.35), H(-0.2, 71.7, 1.05), { p2: H(1.4, 73.7, 1.3), d: 4, fov: 36, see: [s], name: 'the cut' }));
    yield 0.75;
    SFX('click');
    M12.ribbon = 2;
    SFX('band');
    yield 1.4;
    r.look = m;
    m.look = r;
    yield* S.say('raghu', ['What happens if I drive fast?', 'तेज़ निकाल दूँ, तो क्या होगा?', 'वेगाने नेली, तर काय होईल?'], {
      to: 'chintu',
      k: 'over',
      gap: 0.2,
    });
    yield* S.say('chintu', ['Then they will ask for a second one.', 'फिर ये दूसरा माँगेंगे।', 'मग ते दुसरा मागतील.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.5,
    });
    w.turn({ x: M12.at(0, 60)[0], z: M12.at(0, 60)[1] });
    yield* S.say('waghmare', ['The first car! And nobody breathe!', 'पहली गाड़ी! और कोई साँस न ले!', 'पहिली गाडी! आणि कोणी श्वास घेऊ नका!'], {
      to: 'chintu',
      k: 'close',
      gap: 0.6,
    });
  },
  end() {
    M12.show(M12.on | 1);
    M12.ribbon = 0;
    const [x, z] = M12.at(-0.4, M12A.stop - 1.5);
    A1B.rani(x, z, m12Y(0));
  },
};
/* who looks like Akash Deewan? */
SCN.M12_third = {
  place(S, c) {
    S.sky({ h: 13.2, rain: 0 });
    M12.show(M12.on | 2);
    M12.dosa = null;
    if (c) {
      M12.off(c);
      M12.crowd(c, 3);
    }
    const at = M12.fair,
      y = m12F,
      top = 0.66,
      A = M12A.stage,
      up = (id, l, a, d) => S.cast(id, ...at(l, a), y(d), top);
    S.go(...at(0, A - 1));
    S.set(...at(0, A), 9);
    up('emcee', -1.7, A + 0.9, PI + 0.4).hold('R', 'mic', 'chest');
    up('starcook', 1.5, A + 1.0, PI);
    up('chintustar', 0.1, A + 0.9, PI);
    S.hero(...at(2.9, A - 2.2), y(m12To(2.9, A - 2.2, 0.8, A + 1)));
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      s = S.A.starcook,
      m = S.A.chintustar,
      e = S.A.emcee,
      A = M12A.stage,
      H = (l, a, h) => atH(M12.fair(l, a), h);
    S.cut(
      S.wide(H(-2.6, A - 7.5, 1.9), H(0.1, A + 1, 1.75), {
        p2: H(-2.2, A - 6.6, 1.85),
        d: 7,
        fov: 38,
        see: [e, m, s],
        name: 'nine of them, all of them him',
      }),
    );
    yield 0.9;
    yield* S.say(
      'emcee',
      [
        'Nine Akash Deewans, ladies and gentlemen! Only one can win the pressure cooker!',
        'नौ आकाश दीवान, देवियो और सज्जनो! प्रेशर कुकर सिर्फ़ एक को मिलेगा!',
        'नऊ आकाश दीवान, मंडळी! प्रेशर कुकर फक्त एकालाच मिळणार!',
      ],
      { stay: 1, gap: 0.4 },
    );
    yield* S.say(
      'emcee',
      [
        'The third prize goes to ... this uncle in the apron! The walk is good. The face is not quite right.',
        'तीसरा इनाम जाता है ... एप्रन वाले इन चाचा को! चाल अच्छी है। चेहरा ज़रा जमा नहीं।',
        'तिसरं बक्षीस जातं ... एप्रनवाल्या या काकांना! चाल चांगली आहे. चेहरा जरा जमला नाही.',
      ],
      { to: 'starcook', k: 'close', gap: 0.5 },
    );
    yield* S.say('starcook', ['... Not quite right.', '... जमा नहीं।', '... जमला नाही.'], { to: 'emcee', k: 'close', gap: 1.0 });
    e.turn(m);
    yield* S.say(
      'emcee',
      [
        'And now “Storm of Love”, the train! Please!',
        'और अब “प्यार का तूफ़ान”, ट्रेन वाला सीन! आ जाओ!',
        'आणि आता “प्रेमाचं वादळ”, रेल्वेचा प्रसंग! या!',
      ],
      { to: 'chintustar', k: 'over', gap: 0.4 },
    );
    /* he turns round once, and it is not Chintu any more */
    m.look = H(-0.4, A - 9, 2.3);
    m.g('stop', { d: 3.2 });
    S.cut(
      S.wide(H(0.9, A - 1.5, 1.75), H(0.1, A + 0.9, 2.2), {
        p2: H(0.6, A - 1.2, 1.8),
        d: 9,
        fov: 34,
        see: [m],
        name: 'it is not Chintu any more',
      }),
    );
    yield 0.8;
    yield* S.say(
      'chintustar',
      [
        'Stop the train? ... Nobody stops a train. One only runs beside it, until it feels ashamed.',
        'ट्रेन रोकूँ? ... ट्रेन कोई नहीं रोकता। बस साथ दौड़ते हैं, जब तक उसे शरम न आ जाए।',
        'रेल्वे थांबवू? ... रेल्वे कोणी थांबवत नाही. फक्त तिच्यासोबत धावायचं, तिला लाज वाटेपर्यंत.',
      ],
      { stay: 1, gap: 1.2 },
    );
    s.look = m;
    S.cut(S.close(s, m, {}));
    yield 1.8;
    SFX('band');
    yield* S.say('emcee', ['The cooker! The cooker!', 'कुकर! कुकर!', 'कुकर! कुकर!'], { stay: 1, gap: 0.5 });
    m.hold('R', 'cooker', 'chest');
    m.turn(s);
    s.turn(m);
    yield* S.say('starcook', ['I never said that line.', 'ये लाइन मैंने कभी बोली ही नहीं।', 'ही ओळ मी कधी म्हटलीच नाही.'], {
      to: 'chintustar',
      k: 'close',
      gap: 0.3,
    });
    yield* S.say(
      'chintustar',
      [
        'I know, sir. I always waited for you to.',
        'मालूम है, सर। मैं हमेशा इंतज़ार करता रहा कि आप बोलेंगे।',
        'माहितीये, सर. तुम्ही म्हणाल, म्हणून मी कायम वाट बघत राहिलो.',
      ],
      { to: 'starcook', k: 'close', gap: 0.8 },
    );
    yield* S.say('starcook', ['Where did you learn that?', 'ये कहाँ सीखा?', 'हे कुठे शिकलास?'], { to: 'chintustar', k: 'close', gap: 0.3 });
    yield* S.say(
      'chintustar',
      [
        'From below the picture. Six years with a clapper. One sees everything from there.',
        'फ़्रेम के नीचे से। छह साल क्लैप पकड़ के। वहाँ से सब दिखता है।',
        'फ्रेमच्या खालून. सहा वर्षं क्लॅप धरून. तिथून सगळं दिसतं.',
      ],
      { to: 'starcook', k: 'close', gap: 0.9 },
    );
    yield* S.say('starcook', ['You are better at being me than I am.', 'मुझसे अच्छा मैं तो तू बनता है।', 'माझ्यापेक्षा चांगला मी तर तू होतोस.'], {
      to: 'chintustar',
      k: 'close',
      gap: 1.1,
    });
    yield* S.say('chintustar', ['... May I tell that to my mother?', '... ये माँ को बता दूँ?', '... हे आईला सांगू?'], {
      to: 'starcook',
      k: 'close',
      gap: 0.8,
    });
    s.turn(r);
    yield* S.say(
      'starcook',
      [
        'Tell her at six. At six I open the longest escalator in the city. You open it. ... I would like to be nobody for an hour.',
        'छह बजे बताना। छह बजे मैं शहर की सबसे लंबी एस्केलेटर का उद्घाटन करता हूँ। तू करेगा। ... मुझे एक घंटा कोई नहीं होना है।',
        'सहा वाजता सांग. सहा वाजता मी शहरातल्या सगळ्यात लांब सरकत्या जिन्याचं उद्घाटन करतो. ते तू करशील. ... मला तासभर कोणीच नसायचंय.',
      ],
      { to: 'chintustar', k: 'over', gap: 1.0 },
    );
    void r;
  },
  end() {
    M12.show(M12.on | 2);
    const [x, z] = M12.fair(-1.6, M12A.seat);
    A1B.rani(x, z, m12F(PI));
  },
};
/* before the blue fence, when the lamps come on. M12.gate() = the place before Gate 2, looking out to the road: +a = away from the fence */
M12.gate = () => {
  if (M12.g2) return M12.g2;
  const q = typeof chandanAt === 'function' ? chandanAt('gate2') : null,
    g = q || [206, -1213, 0];
  return (M12.g2 = ACT2.frame(g[0], g[1], g[2] + PI));
};
/* a print between both hands, a little below the chin. The picture itself: M12.print */
M12.grip = a => {
  const E = e => () => {
    const b = a.b,
      s = Math.sin(b.yaw),
      c = Math.cos(b.yaw);
    return {
      P: [b.x + s * 0.33 + c * 0.078 * e, b.y + 1.17, b.z + c * 0.33 - s * 0.078 * e],
      n: [-c * e * 0.6 + s * 0.5, 0.25, s * e * 0.6 + c * 0.5],
      f: [s * 0.35 - c * e * 0.4, 0.8, c * 0.35 + s * e * 0.4],
      cu: 0.5,
    };
  };
  a.hold('R', null);
  a.g('grip', { d: 999, L: E(1), R: E(-1) });
  M12.holds = a;
};
SCN.M12_fence = {
  place(S, c) {
    S.sky({ h: 18.55, rain: 0 });
    if (c) M12.off(c);
    M12.holds = null;
    const G = (S.G = M12.gate()),
      v = ensureTaxi(),
      q = roadSpot(...G.at(0, 6), 60, 3),
      y = G.yaw;
    S.go(...G.at(0, 3));
    S.set(...G.at(0, 2.5), 8);
    S.park(v, q.x, q.z, q.yaw);
    S.hero(...G.at(-1.3, 4.0), y + PI);
    S.cast('starplain', ...G.at(0.35, 3.3), y + PI);
    S.side = 1;
  },
  *run(S, c) {
    const r = S.A.raghu,
      s = S.A.starplain,
      G = S.G,
      H = (l, a, h) => atH(G.at(l, a), CURB + h),
      up = H(0, 0, 4.4);
    s.look = H(0.2, 0, 2.2);
    r.look = s;
    s.walk(...G.at(0.25, 1.5), { sp: 0.55 });
    r.walk(...G.at(-1.05, 2.1), { sp: 0.6 });
    S.cut(
      S.wide(H(3.4, 8.6, 1.5), H(-0.2, 0.4, 2.6), { p2: H(2.9, 7.6, 1.5), d: 9, fov: 44, see: [s, r], name: 'a fence where the way ends' }),
    );
    yield 2.6;
    yield* S.say('starplain', ['Where is the lane?', 'गली कहाँ है?', 'गल्ली कुठे आहे?'], { stay: 1, gap: 0.7 });
    yield* S.say('raghu', ['On paper it was never there.', 'काग़ज़ पर तो कभी थी ही नहीं।', 'कागदावर तर कधी नव्हतीच.'], {
      to: 'starplain',
      k: 'over',
      gap: 0.7,
    });
    yield* S.say('starplain', ['I learned to walk in it.', 'मैंने चलना इसी में सीखा था।', 'मी चालायला हिच्यातच शिकलो.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.7,
    });
    yield* S.say('raghu', ['In the house with the garden.', 'बग़ीचे वाले घर में।', 'बागेच्या घरात.'], { to: 'starplain', k: 'close', gap: 0.7 });
    yield* S.say('starplain', ['There was a tulsi. In a paint tin.', 'तुलसी थी। पेंट के डब्बे में।', 'तुळस होती. रंगाच्या डब्यात.'], {
      to: 'raghu',
      k: 'close',
      gap: 1.1,
    });
    s.look = up;
    yield* S.say(
      'starplain',
      [
        'When I came to the studio, they asked where I was from. I said: Meher Mansion, second floor, room eleven. ... They laughed. So I was born again. In Walkeshwar.',
        'स्टूडियो पहुँचा तो पूछा, कहाँ से आए हो? मैंने कहा: मेहर मैंशन, दूसरी मंज़िल, कमरा ग्यारह। ... वो हँस पड़े। तो मैं फिर से पैदा हुआ। वालकेश्वर में।',
        'स्टुडिओत गेलो, त्यांनी विचारलं, कुठून आलास? म्हटलं: मेहर मॅन्शन, दुसरा मजला, खोली अकरा. ... ते हसले. मग मी पुन्हा जन्मलो. वाळकेश्वरला.',
      ],
      { to: 'raghu', k: 'close', gap: 1.0 },
    );
    s.look = H(0.2, 0, 1.7);
    s.g('touch', {
      d: 5,
      side: 'R',
      P: () => H(0.05, 0.12, 1.42),
      n: () => [Math.sin(G.yaw + PI), 0, Math.cos(G.yaw + PI)],
      f: () => [0, 1, 0],
    });
    yield* S.say(
      'starplain',
      [
        'I was the first to cross it out. Before any of them.',
        'सबसे पहले मैंने ही मिटाया। उन सब से पहले।',
        'सगळ्यात आधी मीच खोडलं. त्या सगळ्यांच्या आधी.',
      ],
      { to: 'raghu', k: 'close', gap: 1.7 },
    );
    /* the telephone */
    SFX('buzz');
    r.hold('R', 'phoneR', 'read');
    r.look = undefined;
    yield 1.0;
    yield* S.say(
      'chintu',
      [
        'Brother! They are asking me where I was born! Two thousand people! What do I say?',
        'भाई! पूछ रहे हैं मैं पैदा कहाँ हुआ! दो हज़ार लोग हैं! क्या बोलूँ?',
        'भाऊ! विचारतायत, माझा जन्म कुठे झाला! दोन हजार लोक आहेत! काय सांगू?',
      ],
      { stay: 1, phone: 1, vo: 1, gap: 0.5 },
    );
    r.look = s;
    S.cut(S.close(s, r, {}));
    yield 2.4;
    S.cut(S.close(r, s, {}));
    const p = yield* S.choose(
      'star',
      ['What shall Chintu say?', 'चिंटू क्या बोले?', 'चिंटू काय सांगेल?'],
      [
        ['keep', ['What he always says.', 'जो ये हमेशा बोलते हैं।', 'जे हे नेहमी सांगतात.']],
        ['tell', ['Chandan Lane. Second floor.', 'चंदन गली। दूसरी मंज़िल।', 'चंदन गल्ली. दुसरा मजला.']],
      ],
      { t: 30 },
    );
    if (p === 'tell') {
      yield* S.say('raghu', ['Say: Chandan Lane. Second floor.', 'बोल: चंदन गली। दूसरी मंज़िल।', 'सांग: चंदन गल्ली. दुसरा मजला.'], {
        to: 'starplain',
        k: 'close',
        gap: 0.6,
      });
      yield* S.say(
        'chintu',
        [
          '... Chandan Lane! Second floor! One tap for eleven families!',
          '... चंदन गली! दूसरी मंज़िल! ग्यारह परिवार, एक नल!',
          '... चंदन गल्ली! दुसरा मजला! अकरा कुटुंबं, एक नळ!',
        ],
        { stay: 1, phone: 1, vo: 1, gap: 1.6 },
      );
      S.cut(S.close(s, r, {}));
      yield 1.2;
      SFX('roll');
      yield 0.8;
      yield* S.say('starplain', ['... What is that noise?', '... ये आवाज़ कैसी है?', '... हा आवाज कसला?'], {
        to: 'raghu',
        k: 'close',
        gap: 0.5,
      });
      yield* S.say('raghu', ['They are clapping, sir.', 'तालियाँ हैं, सर।', 'टाळ्या आहेत, सर.'], { to: 'starplain', k: 'close', gap: 0.7 });
      yield* S.say('starplain', ['For a tap?', 'एक नल के लिए?', 'एका नळासाठी?'], { to: 'raghu', k: 'close', gap: 1.6 });
    } else {
      yield* S.say('raghu', ['Say what he always says.', 'वही बोल, जो ये हमेशा बोलते हैं।', 'तेच सांग, जे हे नेहमी सांगतात.'], {
        to: 'starplain',
        k: 'close',
        gap: 0.6,
      });
      yield* S.say('chintu', ['... Walkeshwar! A house with a garden!', '... वालकेश्वर! बग़ीचे वाला घर!', '... वाळकेश्वर! बागेचं घर!'], {
        stay: 1,
        phone: 1,
        vo: 1,
        gap: 1.2,
      });
      yield* S.say('starplain', ['You could have said it.', 'तू बोल सकता था।', 'तू सांगू शकला असतास.'], { to: 'raghu', k: 'close', gap: 0.5 });
      yield* S.say('raghu', ['It is not my address.', 'पता मेरा नहीं है।', 'पत्ता माझा नाही.'], { to: 'starplain', k: 'close', gap: 1.6 });
    }
    r.hold('R', null);
    /* what he has carried for thirty-five years */
    s.drop('touch');
    s.look = undefined;
    r.walk(...G.at(-0.75, 1.9), { sp: 0.7 });
    s.turn(r);
    r.turn(s);
    yield 0.6;
    SFX('paper');
    yield S.pass ? S.pass(s, r, 'photo89', { t: 0.9, hold: 0.4, pose: 'print' }) : 1.2;
    M12.grip(r);
    r.look = undefined;
    const eye = () => {
      const b = r.b,
        q = (l, a, h) => [b.x + Math.cos(b.yaw) * l + Math.sin(b.yaw) * a, b.y + h, b.z - Math.sin(b.yaw) * l + Math.cos(b.yaw) * a];
      return [q(-0.05, 0.02, 1.52), q(0, 0.33, 1.2)];
    };
    const [e0, e1] = eye();
    S.cut(S.wide(e0, e1, { d: 7, fov: 30, raw: 1, see: [], name: 'Chandan Lane, 1989' }));
    yield* S.say(
      'starplain',
      [
        'Ganesh Chaturthi, 1989. That is me, with all the hair.',
        'गणेश चतुर्थी, 1989। ये मैं हूँ, इतने सारे बालों वाला।',
        'गणेश चतुर्थी, 1989. हा मी, एवढे केस असलेला.',
      ],
      { stay: 1, gap: 0.8 },
    );
    yield* S.say('raghu', ['And the man on the ladder?', 'और सीढ़ी पर ये आदमी?', 'आणि शिडीवरचा हा माणूस?'], { stay: 1, gap: 0.6 });
    yield* S.say(
      'starplain',
      [
        'The electrician? He repaired that lamp every evening. There was never anything wrong with it.',
        'वो बिजली वाला? हर शाम वही लैंप ठीक करता था। उसमें कभी कोई ख़राबी थी ही नहीं।',
        'तो वायरमन? दर संध्याकाळी तोच दिवा दुरुस्त करायचा. त्यात कधी काही बिघाड नव्हताच.',
      ],
      { stay: 1, gap: 1.2 },
    );
    S.cut(S.close(r, s, {}));
    yield 2.6;
    void c;
  },
  end(S, c) {
    const p = (S.pick && S.pick.star) || (window.PICK && window.PICK.star) || 'keep';
    if (c) c.star = p;
    if (!CINE.reel) CANON.pick('m12.star', p);
    M12.holds = null;
    const v = ensureTaxi(),
      G = M12.gate(),
      q = roadSpot(...G.at(0, 6), 60, 3);
    A1B.rani(q.x, q.z, q.yaw);
    void v;
  },
};
/* she knows him */
SCN.M12_home = {
  place(S, c) {
    S.sky({ h: 19.6, rain: 0 });
    ACT2.stage();
    if (c) M12.off(c);
    M12.holds = null;
    const v = ensureTaxi(),
      k = GRJ.at('kerb');
    S.park(v, k[0], k[2], k[3]);
    const F = (S.F = (l, a) => toWorld(v, l, a)),
      w = v.S.hw;
    S.go(...F(w + 1, 0));
    S.set(...F(w + 1.6, 0.3), 6);
    S.hero(...F(w + 0.75, 1.5), v.yaw - PI / 2);
    S.cast('starplain', ...F(w + 0.7, -0.5), v.yaw + PI / 2 + PI);
    S.cast('savita', ...F(w + 5.2, 1.6), v.yaw - PI / 2).hold('L', 'plate');
    S.side = -1;
    S.w = w;
  },
  *run(S, c) {
    const r = S.A.raghu,
      s = S.A.starplain,
      m = S.A.savita,
      F = S.F,
      w = S.w,
      H = (l, a, h) => atH(F(l, a), CURB + h);
    s.look = H(w + 4, 1.0, 1.4);
    m.walk(...F(w + 1.95, 0.15), { sp: 0.9 });
    S.cut(
      S.wide(H(w + 0.2, -3.2, 1.6), H(w + 2.2, 0.6, 1.35), {
        p2: H(w + 0.5, -2.8, 1.58),
        d: 7,
        fov: 40,
        see: [s, m],
        name: 'he has stood on harder stages',
      }),
    );
    yield* S.until(S.there(m), 5);
    m.turn(s);
    s.turn(m);
    yield 0.7;
    yield* S.say('savita', ['Pabya.', 'पब्या।', 'पब्या.'], { to: 'starplain', k: 'close', mr: 1, gap: 1.3 });
    yield* S.say(
      'starplain',
      [
        '... Nobody has called me that for thirty years.',
        '... तीस साल से किसी ने मुझे इस नाम से नहीं बुलाया।',
        '... तीस वर्षांत मला कोणी या नावाने हाक मारली नाही.',
      ],
      { to: 'savita', k: 'close', mr: 1, gap: 0.6 },
    );
    yield* S.say(
      'savita',
      ['You still owe my mother two laddoos.', 'मेरी माँ के दो लड्डू अभी तक उधार हैं तुझ पर।', 'माझ्या आईचे दोन लाडू अजून उधार आहेत तुझ्याकडे.'],
      { to: 'starplain', k: 'close', mr: 1, gap: 0.9 },
    );
    m.g('give', { d: 1.6 });
    s.g('take', { d: 1.4 });
    m.hold('L', null);
    s.hold('L', 'plate');
    if (c && c.star === 'tell') {
      yield* S.say(
        'starplain',
        ['They clapped, Savita. For the tap.', 'तालियाँ बजीं, सविता। उस नल के लिए।', 'टाळ्या वाजल्या, सविता. त्या नळासाठी.'],
        { to: 'savita', k: 'over', mr: 1, gap: 0.3 },
      );
      yield* S.say('savita', ['They always clap. Eat.', 'तालियाँ तो हमेशा बजती हैं। खा।', 'टाळ्या काय, नेहमीच वाजतात. खा.'], {
        to: 'starplain',
        k: 'close',
        mr: 1,
        gap: 0.8,
      });
    } else {
      yield* S.say('starplain', ['I said Walkeshwar again today.', 'आज फिर वालकेश्वर कह दिया।', 'आज पुन्हा वाळकेश्वर म्हणालो.'], {
        to: 'savita',
        k: 'over',
        mr: 1,
        gap: 0.3,
      });
      yield* S.say(
        'savita',
        [
          'You always ate outside when you had done something. Eat.',
          'जब भी कुछ करके आता था, बाहर ही खाता था। खा।',
          'काही करून आलास की नेहमी बाहेरच जेवायचास. खा.',
        ],
        { to: 'starplain', k: 'close', mr: 1, gap: 0.8 },
      );
    }
    r.walk(...F(w + 1.55, 1.1), { sp: 0.8 });
    yield* S.until(S.there(r), 3);
    r.turn(m);
    m.turn(r);
    M12.grip(r);
    yield 0.6;
    yield* S.say('raghu', ['Aai. ... The man on the ladder.', 'आई। ... सीढ़ी वाला ये आदमी।', 'आई. ... शिडीवरचा हा माणूस.'], {
      to: 'savita',
      k: 'over',
      mr: 1,
      gap: 1.4,
    });
    m.look = undefined;
    yield* S.say(
      'raghu',
      [
        'He says there was never anything wrong with that lamp.',
        'ये कहते हैं, उस लैंप में कभी कोई ख़राबी थी ही नहीं।',
        'हे म्हणतात, त्या दिव्यात कधी काही बिघाड नव्हताच.',
      ],
      { to: 'savita', k: 'close', mr: 1, gap: 1.0 },
    );
    yield* S.say(
      'savita',
      [
        'I know. I put it out every afternoon. So that he had something to do.',
        'मालूम है। हर दोपहर मैं ही बुझा देती थी। ताकि उसके पास काम रहे।',
        'माहितीये. रोज दुपारी मीच विझवायचे. म्हणजे त्याला काम राहील.',
      ],
      { to: 'raghu', k: 'close', mr: 1, gap: 2.8 },
    );
    s.look = m;
    S.cut(
      S.wide(H(w + 3.9, 3.6, 1.55), H(w + 1.5, 0.3, 1.3), {
        p2: H(w + 4.3, 4.1, 1.6),
        d: 6,
        fov: 38,
        see: [m, r, s],
        name: 'three people and a photograph',
      }),
    );
    yield 3.0;
  },
  end(S, c) {
    M12.holds = null;
    for (const id of ['starplain', 'savita']) if (S.A[id]) S.A[id].hold('L', null);
    void c;
    const [x, z] = GRJ.w(2.2, 1.9);
    placePlayer(x, z, GRJ.yaw + PI);
  },
};
for (const n of ['M12_open', 'M12_bump', 'M12_third', 'M12_fence', 'M12_home']) {
  SCN[n].again = () => {
    ACTI.keep();
    return (M12.c = { star: CANON.picked('m12.star') || 'keep' });
  };
  SCN[n].tidy = () => {
    if (CINE.reel && CINE.reel.L.length && !CINE.reel.stop) return;
    M12.tidy();
    ACTI.clear();
  };
}
M12.tidy = () => {
  const c = M12.c;
  M12.c = null;
  M12.holds = null;
  M12.dosa = null;
  if (c) {
    M12.off(c);
    M12.crowd(c, 0);
  }
  if (M12.on) M12.show(0);
  M12.ribbon = 0;
};

/* ============================================================ find a place where nobody is looking ============================================================ */
/* how many people can see who sits in the car: near enough, not from behind, nothing in between */
M12.lookers = v => {
  let n = 0;
  for (const p of PEDS) {
    if (p.inV || p.gone || p.st === 'down' || (p.cine && p.cine.seat)) continue;
    const dx = v.x - p.x,
      dz = v.z - p.z,
      d = hyp(dx, dz);
    if (d > 17 || Math.abs((p.y || 0) - v.y0) > 4) continue;
    if (d > 6 && Math.abs(wrapA(Math.atan2(dx, dz) - p.yaw)) > 1.75) continue;
    if (CINE.blocked(p.x, (p.y || 0) + 1.55, p.z, v.x, v.y0 + 1.15, v.z, v)) continue;
    n++;
  }
  return n;
};
const M12EYES = [
  [
    ['star', ['Somebody is looking.', 'कोई देख रहा है।', 'कोणीतरी बघतंय.'], 0.2],
    ['raghu', ['He is reading the number plate, sir.', 'वो नंबर प्लेट पढ़ रहा है, सर।', 'तो नंबर प्लेट वाचतोय, सर.'], 0.2],
    ['star', ['With my face above it.', 'जिसके ऊपर मेरा चेहरा है।', 'तिच्यावर माझा चेहरा आहे.'], 0.4],
  ],
  [
    [
      'chintu',
      [
        'That one has seen “Storm of Love” eleven times. One can tell by the hair.',
        'उसने “प्यार का तूफ़ान” ग्यारह बार देखी है। बालों से पता चलता है।',
        'त्याने “प्रेमाचं वादळ” अकरा वेळा पाहिलाय. केसांवरून कळतं.',
      ],
      0.4,
    ],
    ['star', ['Drive on. I have only one sleeve on.', 'आगे चलो। मेरी एक ही बाँह अंदर है।', 'पुढे चला. माझी एकच बाही आत आहे.'], 0.4],
  ],
  [
    ['raghu', ['Hold the newspaper up, sir.', 'अख़बार ऊपर कर लीजिए, सर।', 'पेपर वर धरा, सर.'], 0.3],
    ['star', ['I am on the newspaper.', 'अख़बार पे भी मैं ही हूँ।', 'पेपरवर पण मीच आहे.'], 0.5],
  ],
];
function* m12Quiet(c) {
  const v = GAME.taxi,
    x = MIS.x,
    NEED = 7;
  let got = 0,
    still = 0,
    n = 0,
    look = 0,
    t = 0,
    cool = 0,
    eyes = 0,
    shown = '',
    mark = null,
    bad = '',
    wall = 0,
    run = 0;
  x.stops = x.stops || 0;
  const talk = talker([
    [
      () => true,
      [
        [
          'tina',
          [
            'He judges the dosas at noon. He has to look like a cook by then. Hurry!',
            'बारह बजे डोसे ये परखेंगे। तब तक इन्हें बावर्ची दिखना है। जल्दी!',
            'बारा वाजता डोशांचं परीक्षण हे करणार. तोवर यांना आचारी दिसायला हवं. लवकर!',
          ],
          0.3,
          { phone: 1 },
        ],
        [
          'star',
          [
            'I change my clothes where nobody is looking. It is in my contract.',
            'मैं कपड़े वहीं बदलता हूँ जहाँ कोई न देखे। कॉन्ट्रैक्ट में है।',
            'मी कपडे तिथेच बदलतो जिथे कोणी बघत नाही. करारात आहे.',
          ],
          0.4,
        ],
        ['raghu', ['In Mumbai.', 'मुंबई में।', 'मुंबईत.'], 0.5],
        ['star', ['Exactly there.', 'वहीं।', 'तिथेच.'], 0.8],
        [
          'chintu',
          [
            'It is Sunday, brother! Where is nobody on a Sunday? Where everybody is on a Monday!',
            'इतवार है, भाई! इतवार को कहाँ कोई नहीं होता? जहाँ सोमवार को सब होते हैं!',
            'रविवार आहे, भाऊ! रविवारी कुठे कोणीच नसतं? जिथे सोमवारी सगळे असतात!',
          ],
          1,
        ],
      ],
    ],
  ]);
  let side = null;
  yield dt => {
    t += dt;
    const lost = m11Lost(v),
      kmh = m11Kmh(v);
    if (!cabOk(v)) return (bad = 'Rani is out of the picture');
    run += Math.abs(v.v) * dt;
    if ((look -= dt) < 0) {
      look = 0.22;
      n = M12.lookers(v);
    }
    if (lost) still = 0;
    else if (kmh < 2) still += dt;
    else {
      if (still > 2.6 && got < NEED) x.stops++;
      still = 0;
    }
    const ok = still > 0.7 && n === 0;
    if (ok) got += dt;
    else if (still > 0.7) got = Math.max(0, got - dt * 0.5);
    /* what he tells about the wall in front of him, and what is on it */
    if (ok && got > 1.6 && !wall && !UI.talking) {
      wall = 1;
      side = A1B.co(
        A1B.talk(
          ['star', ['Do not turn round.', 'पीछे मत देखना।', 'मागे बघू नकोस.']],
          ['raghu', ['I am looking at a wall, sir.', 'मैं दीवार देख रहा हूँ, सर।', 'मी भिंत बघतोय, सर.'], { vo: 1 }],
          ['star', ['What is on it?', 'क्या है उस पर?', 'काय आहे तिच्यावर?']],
          ['raghu', ['You, sir. With glue.', 'आप, सर। गोंद से।', 'तुम्ही, सर. डिंकाने.'], { vo: 1 }],
        ),
      );
    } else if (still > 1.6 && n > 0 && cool < 0 && !UI.talking && !(side && !side.done)) {
      cool = 15;
      const L = M12EYES[eyes++ % M12EYES.length];
      side = A1B.co(A1B.talk(...L.flatMap(q => [[q[0], q[1], q[0] === 'raghu' ? { vo: 1 } : {}], q[2]])));
    }
    cool -= dt;
    if (side && !side.done) side.step(dt);
    else talk(dt);
    /* whoever does not find one gets a place shown */
    if (!mark && t > 110) {
      const [mx, mz] = M12.quietSpot();
      mark = marker(mx, mz, { icon: 'M', label: 'A street without offices open', r: 4 });
      UI.setRoute(mark);
    }
    const s = lost || 'Find a place to stop where nobody is looking';
    if (s !== shown) UI.obj((shown = s));
    const w =
      still < 0.7
        ? ['Stop somewhere', 'कहीं रुकें', 'कुठेतरी थांबा']
        : n === 0
          ? ['Nobody is looking', 'कोई नहीं देख रहा', 'कोणी बघत नाही']
          : n === 1
            ? ['1 person is looking', '1 आदमी देख रहा है', '1 जण बघतोय']
            : [`${n} people are looking`, `${n} लोग देख रहे हैं`, `${n} जण बघतायत`];
    MIS.bar([got / NEED, w, still > 0.7 && n > 0 ? 1 : 0]);
    return got >= NEED;
  };
  if (mark) unmark(mark);
  MIS.bar();
  UI.obj('');
  if (bad) return bad;
  x.quiet = x.stops === 0;
  M12.board(c, 'starcook');
  SFX('door');
  const T = A1B.co(
    A1B.talk(
      ['star', ['How do I look?', 'कैसा लग रहा हूँ?', 'कसा दिसतोय?']],
      ['chintu', ['Like somebody who has never seen a kitchen, sir.', 'जैसे रसोई कभी देखी न हो, सर।', 'जसं स्वयंपाकघर कधी पाहिलंच नाही, सर.']],
      ['star', ['I was born in one.', 'मैं पैदा ही रसोई में हुआ था।', 'माझा जन्मच स्वयंपाकघरात झाला.'], {}, 0.5],
      ['raghu', ['In the house with the garden?', 'बग़ीचे वाले घर में?', 'बागेच्या घरात?'], { vo: 1 }, 0.7],
      ['star', ['... It had a kitchen.', '... उसमें रसोई भी थी।', '... त्यात स्वयंपाकघरही होतं.'], {}, 0.6],
    ),
  );
  yield dt => T.step(dt);
  return '';
}
/* the nearest side street of the office quarter, for whoever has looked for a long time */
M12.quietSpot = () => {
  let b = null,
    best = 1e9;
  for (const e of MAP.edges) {
    if (e.cls < 2 || e.cls > 4 || e.len < 60) continue;
    const z = zoneOf(e);
    if (z !== ZN.fort && z !== ZN.ballard && z !== ZN.nariman && z !== ZN.church) continue;
    const o = edgeAt(e, e.len / 2, {}),
      d = hyp(o.x - PL.x, o.z - PL.z);
    if (d > 60 && d < best) {
      best = d;
      b = o;
    }
  }
  const s = b ? roadSpot(b.x, b.z, 40, 4) : { x: PL.x, z: PL.z };
  return [s.x, s.z];
};

/* ============================================================ the dosa: his apron, somebody else's hands ============================================================ */
/* places at the griddle in the middle: the pan itself, where the star stands, where Arjun stands behind him */
M12.cook = () => {
  const [l, a] = M12A.tawa;
  return { pan: M12.fair(l, a + 0.1), star: M12.fair(l, a + 0.6), me: M12.fair(l, a + 0.88), yaw: m12F(PI) };
};
const m12Held = () => !!(KEY.KeyE || (PAD.on && PAD.b[btnOf('act')] > 0.5) || M12.press);
const M12DOSA = {
  small: ['A dosa for a cat!', 'ये तो बिल्ली का डोसा है!', 'हा तर मांजराचा डोसा!'],
  big: ['That is no dosa, that is the map of Maharashtra!', 'ये डोसा नहीं, महाराष्ट्र का नक़्शा है!', 'हा डोसा नाही, महाराष्ट्राचा नकाशा आहे!'],
  raw: ['It is still asleep! Let it sleep!', 'ये तो अभी सो रहा है! सोने दो!', 'हा तर अजून झोपलाय! झोपू द्या!'],
  burnt: ['That one we give to the road department!', 'ये वाला सड़क विभाग को दे दो!', 'हा रस्ते विभागाला द्या!'],
  good: ['Gold! Look at those hands, people!', 'सोना! हाथ तो देखो, लोगो!', 'सोनं! हात तर बघा, मंडळी!'],
};
function* m12Dosa(c) {
  const v = GAME.taxi,
    x = MIS.x,
    K_ = M12.cook(),
    D0 = [K_.pan[0], 0.934, K_.pan[1]];
  /* through the fair on foot, the star beside him */
  if (PL.on) exitVehicle(true);
  M12.off(c);
  const [sx, sz] = M12.fair(0.6, M12A.seat + 2),
    s = (c.st = standIn('starcook', sx, sz, m12F(0))),
    [ex, ez] = M12.fair(M12A.tawa[0] - 1.55, M12A.tawa[1] - 0.95),
    e = (c.em = standIn('emcee', ex, ez, m12F(PI * 0.5))),
    [hx, hz] = M12.fair(-0.8, M12A.seat + 1.6),
    m = (c.ch = standIn('chintu', hx, hz, m12F(0)));
  e.hold('R', 'mic', 'chest');
  s.walk([M12.fair(0.4, 40), M12.fair(-1.1, 52), M12.fair(-1.1, 58.4), K_.star], { sp: 1.5, yaw: K_.yaw });
  m.walk([M12.fair(-0.9, 40), M12.fair(-1.5, 53), M12.fair(-1.3, 58.6), M12.fair(M12A.tawa[0] - 1.15, M12A.tawa[1] + 1.0)], {
    sp: 1.6,
    yaw: K_.yaw,
  });
  let go = 0,
    shown = '',
    t = 0;
  const M = marker(K_.me[0], K_.me[1], { icon: 'M', label: 'The griddle', r: 1.1 }),
    near = () => hyp(PL.x - K_.me[0], PL.z - K_.me[1]) < 1.5 && !PL.on,
    T = A1B.co(
      A1B.talk(
        1.2,
        [
          'emcee',
          [
            'Before he judges, he has to show us one himself! Akash Deewan makes a dosa!',
            'परखने से पहले ख़ुद एक बनाकर दिखाएँगे! आकाश दीवान डोसा बनाएँगे!',
            'परीक्षणाआधी स्वतः एक करून दाखवणार! आकाश दीवान डोसा करणार!',
          ],
        ],
        [
          'starcook',
          [
            'Look at my hands. They have not cooked since 1989.',
            'मेरे हाथ देखो। 1989 से कुछ नहीं पकाया इन्होंने।',
            'माझे हात बघ. 1989 पासून काही शिजवलं नाही यांनी.',
          ],
          {},
          0.4,
        ],
        [
          'chintu',
          [
            'Hand double! Brother, stand behind him! Your arms, his apron!',
            'हैंड डबल! भाई, इनके पीछे खड़ा हो जा! हाथ तेरे, एप्रन इनका!',
            'हँड डबल! भाऊ, यांच्या मागे उभा राहा! हात तुझे, एप्रन यांचा!',
          ],
        ],
        ['raghu', ['People will see four hands.', 'लोगों को चार हाथ दिखेंगे।', 'लोकांना चार हात दिसतील.'], { vo: 1 }],
        ['chintu', ['Nobody counts the hands of a star.', 'सितारे के हाथ कोई नहीं गिनता।', 'ताऱ्याचे हात कोणी मोजत नाही.']],
      ),
    );
  MIS.acts = [
    () => (near() && s.p && hyp(s.p.x - K_.star[0], s.p.z - K_.star[1]) < 0.7 ? { txt: 'Stand behind him', fn: () => (go = 1) } : null),
  ];
  yield dt => {
    t += dt;
    T.step(dt);
    const u = PL.on
      ? 'To the griddle on foot  {enter}'
      : near()
        ? 'Stand behind him  {act}'
        : 'Go to the griddle in the middle of the fair';
    if (u !== shown) UI.obj((shown = u));
    /* should he have been held up somewhere on the way */
    if (t > 60 && hyp(s.p.x - K_.star[0], s.p.z - K_.star[1]) > 0.7 && near()) s.put(K_.star[0], K_.star[1], K_.yaw);
    return go;
  };
  MIS.acts = null;
  unmark(M);
  T.stop();
  s.put(K_.star[0], K_.star[1], K_.yaw);
  s.look = undefined;
  s.g('pocket');
  const me = new Actor('raghu', PL.person);
  me.look = undefined;
  A1B.stay('idle', K_.me[0], Math.max(0, groundAt(K_.me[0], K_.me[1], 0.5)), K_.me[1], K_.yaw);
  const cy = Math.cos(K_.yaw),
    sy = Math.sin(K_.yaw),
    at = (l, a, h) => [D0[0] + cy * l + sy * a, D0[1] + h, D0[2] - sy * l + cy * a],
    H = { x: 0.1, y: 0.14, z: 0 };
  /* the right hand holds the ladle, the left one lies on the edge of the table */
  me.hold('R', 'ladle', 'chest');
  me.g('grip', {
    d: 9999,
    bend: 0.2,
    R: () => ({
      P: at(H.x - 0.03, H.z - 0.05, H.y + 0.17),
      f: [sy * 0.75 + cy * 0.1, -0.55, cy * 0.75 - sy * 0.1],
      n: [cy * 0.75, -0.55, -sy * 0.75],
      cu: 0.7,
      pole: [-0.9, -0.35, -0.2],
    }),
    L: () => ({ P: at(0.33, -0.2, -0.085), f: [sy, -0.1, cy], n: [0, -1, 0], cu: 0.12, pole: [0.9, -0.35, -0.2] }),
  });
  const [fx, fz] = M12.fair(M12A.tawa[0] - 0.22, M12A.tawa[1] - 1.12);
  MIS.view = () => [[fx, 1.78, fz], [D0[0], D0[1] + 0.02, D0[2]], 40];
  const D = (M12.dosa = { r: 0, heat: 0, roll: 0, p: D0, yaw: 0 });
  c.me = me;
  let res = '';
  for (let n = 1; ; n++) {
    let ang = 0,
      on = 0,
      done = 0,
      sm = 0,
      u = '';
    Object.assign(D, { r: 0, heat: 0, roll: 0 });
    /* spread */
    yield dt => {
      const h = m12Held(),
        o = 'Hold {act} and spread the batter. Let go just before the rim';
      if (u !== o) UI.obj((u = o));
      if (h) {
        if (!on) SFX('splash');
        on = 1;
        ang += dt * 5.4;
        D.r = Math.min(0.236, D.r + dt * (D.r < 0.03 ? 0.09 : 0.046));
      } else if (on && D.r > 0.03) done += dt;
      const q = Math.max(0.02, D.r * 0.72);
      H.x = damp(H.x, on ? Math.cos(ang) * q : 0.1, 14, dt);
      H.z = damp(H.z, on ? Math.sin(ang) * q : 0, 14, dt);
      H.y = damp(H.y, on && h ? 0.012 : 0.12, 9, dt);
      D.yaw = 0;
      MIS.bar([D.r / 0.236, ['The batter', 'घोल', 'पीठ'], D.r > 0.2 ? 1 : 0]);
      return done > 0.25 || D.r >= 0.236;
    };
    const size = D.r < 0.135 ? 'small' : D.r > 0.212 ? 'big' : '';
    SFX('hiss');
    /* bake */
    let was = m12Held(),
      push = 0;
    yield dt => {
      const o = 'Wait until it is golden, then press {act}';
      if (u !== o) UI.obj((u = o));
      H.x = damp(H.x, -0.3, 4, dt);
      H.z = damp(H.z, -0.02, 4, dt);
      H.y = damp(H.y, 0.1, 5, dt);
      D.heat += dt * 0.19;
      if ((sm -= dt) < 0) {
        sm = D.heat > 1.15 ? 0.12 : 0.5;
        if (typeof burst === 'function') burst('smoke', D0[0], D0[1] + 0.05, D0[2], D.heat > 1.15 ? 2 : 1, 0, 0);
      }
      const h = m12Held();
      if (h && !was && D.heat > 0.12) push = 1;
      was = h;
      MIS.bar([Math.min(1, D.heat / 1.4), ['The colour', 'रंग', 'रंग'], D.heat > 1.1 ? 1 : 0]);
      return push || D.heat > 1.6;
    };
    const fire = D.heat < 0.8 ? 'raw' : D.heat > 1.18 ? 'burnt' : '';
    SFX('wipe');
    yield dt => {
      H.x = damp(H.x, 0.1, 9, dt);
      H.y = damp(H.y, 0.05, 9, dt);
      return (D.roll += dt * 1.8) >= 1;
    };
    MIS.bar();
    UI.obj('');
    res = fire || size || 'good';
    const ok = res === 'good',
      last = !ok && n > 2;
    if (ok) x.dosa = n;
    const W = A1B.co(
      A1B.talk(
        ['emcee', M12DOSA[res]],
        ok
          ? ['starcook', ['Thank you. I have had them for a long time.', 'शुक्रिया। बहुत पुराने हाथ हैं।', 'आभारी आहे. फार जुने हात आहेत.'], {}, 0.5]
          : [
              'raghu',
              n === 1
                ? ['With engines it is easier, sir.', 'इंजन के साथ आसान है, सर।', 'इंजिनाबरोबर सोपं असतं, सर.']
                : ['Aai says: the first one is always for the pan.', 'आई कहती है: पहला तवे का होता है।', 'आई म्हणते: पहिला तव्याचा असतो.'],
              { vo: 1 },
              0.3,
            ],
        last
          ? ['emcee', ['Three different ones! The man is an artist!', 'तीन अलग-अलग! आदमी कलाकार है!', 'तीन वेगवेगळे! माणूस कलाकार आहे!'], {}, 0.4]
          : null,
      ),
    );
    if (ok) SFX('band');
    yield dt => W.step(dt);
    if (ok || last) break;
  }
  MIS.bar();
  me.drop();
  me.hold('R', null);
  me.leave();
  c.me = null;
  M12.dosa = null;
  A1B.up();
  void v;
  return '';
}

/* ============================================================ home, by word of mouth ============================================================ */
/* the way as he remembers it: over the street with his speed breaker, then up to J S S Road. Turns = [{ x, z, side: 1 left, -1 right, at }]; at = metres from the start */
const M12VIA = [219, -978];
M12.route = (x, z, yaw, via = 1) => {
  const G = M12.gate(),
    end = G.at(0, 6),
    P = [];
  let L = null;
  const leg = (x0, z0, x1, z1, y) => {
    const q = lanePlan(x0, z0, x1, z1, { yaw: y });
    if (!q) return false;
    if (!L) {
      L = q.map(o => ({ e: o.e, d: o.d }));
      L.s0 = q.s0;
    } else L.push(...q.slice(q[0].e === L[L.length - 1].e ? 1 : 0).map(o => ({ e: o.e, d: o.d })));
    L.s1 = q.s1;
    return true;
  };
  const dir = (q, last) => {
    const p = q.e.p,
      n = p.length,
      i = last === q.d > 0 ? n - 4 : 0,
      s = q.d > 0 ? 1 : -1;
    return Math.atan2((p[i + 2] - p[i]) * s, (p[i + 3] - p[i + 1]) * s);
  };
  if (via && leg(x, z, ...M12VIA, yaw)) {
    if (!leg(...M12VIA, ...end, dir(L[L.length - 1], true))) L = null;
  }
  if (!L && !leg(x, z, ...end, yaw)) return null;
  /* corners: what lies close together is one corner for whoever says it aloud */
  let m = -L.s0,
    T = [];
  L.forEach((q, i) => {
    if (i) {
      const w = wrapA(dir(q, false) - dir(L[i - 1], true)),
        p = q.e.p,
        n = p.length,
        [px, pz] = q.d > 0 ? [p[0], p[1]] : [p[n - 2], p[n - 1]],
        t = T[T.length - 1];
      if (t && m - t.end < 34 && (Math.abs(w) > 0.25 || Math.abs(t.w) > 0.25)) {
        t.w += w;
        if (Math.abs(w) > 0.25) t.end = m;
      } else if (Math.abs(w) > 0.4) T.push({ x: px, z: pz, w, at: m, end: m, i });
    }
    q.from = m;
    m += q.e.len;
  });
  T = T.filter(t => Math.abs(t.w) > 0.55).map(t => Object.assign(t, { side: t.w > 0 ? 1 : -1 }));
  return { L, T, len: m, end, i: 0, P };
};
/* what he says at the corners: the city of 1989. Three short lines at most: his, a question, his answer */
const M12LEFT = [
  [
    ['starplain', ['Left. At the corner there is a dairy.', 'बाएँ। नुक्कड़ पे एक डेरी है।', 'डावीकडे. नाक्यावर एक डेअरी आहे.']],
    ['raghu', ['There is a bank, sir.', 'वहाँ बैंक है, सर।', 'तिथे बँक आहे, सर.']],
    ['starplain', ['Behind the bank.', 'बैंक के पीछे।', 'बँकेच्या मागे.']],
  ],
  [
    ['starplain', ['Left. Slowly, the boys are playing.', 'बाएँ। धीरे, लड़के खेल रहे हैं।', 'डावीकडे. हळू, मुलं खेळतायत.']],
    ['raghu', ['I see no boys.', 'कोई लड़के नहीं हैं यहाँ।', 'इथे कोणी मुलं नाहीत.']],
    ['starplain', ['No. They are sixty now.', 'हाँ। अब साठ के हो गए।', 'हो. आता साठीचे झालेत.']],
  ],
  [
    ['starplain', ['Left, where it smells of bread.', 'बाएँ, जहाँ पाव की ख़ुशबू आती है।', 'डावीकडे, जिथे पावाचा वास येतो.']],
    ['raghu', ['I smell nothing.', 'मुझे तो नहीं आ रही।', 'मला तर येत नाहीये.']],
    ['starplain', ['At four in the morning you would.', 'सुबह चार बजे आती।', 'पहाटे चार वाजता आला असता.']],
  ],
  [
    ['starplain', ['Left. There sits the man with the kites.', 'बाएँ। वहाँ पतंग वाला बैठता है।', 'डावीकडे. तिथे पतंगवाला बसतो.']],
    ['raghu', ['Where?', 'कहाँ?', 'कुठे?']],
    ['starplain', ['On the wall. ... There was a wall.', 'दीवार पे। ... एक दीवार थी।', 'भिंतीवर. ... एक भिंत होती.']],
  ],
  [
    [
      'starplain',
      [
        'Left. From that balcony our teacher counted us every morning.',
        'बाएँ। उस गैलरी से मास्टरजी रोज़ सुबह हमें गिनते थे।',
        'डावीकडे. त्या गॅलरीतून मास्तर रोज सकाळी आम्हाला मोजायचे.',
      ],
    ],
    ['raghu', ['And?', 'और?', 'आणि?']],
    ['starplain', ['One was always missing.', 'एक हमेशा कम निकलता था।', 'एक नेहमी कमी भरायचा.']],
  ],
  [
    [
      'starplain',
      [
        'And left once more. I could do it in my sleep. I do.',
        'और एक बार बाएँ। नींद में भी चला जाऊँ। जाता भी हूँ।',
        'आणि पुन्हा एकदा डावीकडे. झोपेतही जाईन. जातोही.',
      ],
    ],
  ],
];
const M12RIGHT = [
  [
    ['starplain', ['Right, after the cinema.', 'दाएँ, सिनेमा के बाद।', 'उजवीकडे, थिएटरनंतर.']],
    ['raghu', ['Which cinema?', 'कौन सा सिनेमा?', 'कोणतं थिएटर?']],
    [
      'starplain',
      [
        'The one where they threw coins at me. ... Out of love.',
        'जहाँ लोगों ने मुझ पर सिक्के फेंके थे। ... प्यार से।',
        'जिथे लोकांनी माझ्यावर नाणी फेकली होती. ... प्रेमाने.',
      ],
    ],
  ],
  [
    [
      'starplain',
      [
        'Right. Here I ran behind the milk van every morning.',
        'दाएँ। यहाँ मैं रोज़ सुबह दूध की गाड़ी के पीछे दौड़ता था।',
        'उजवीकडे. इथे मी रोज सकाळी दुधाच्या गाडीमागे धावायचो.',
      ],
    ],
    ['raghu', ['For the muscles?', 'बॉडी बनाने के लिए?', 'बॉडीसाठी?']],
    ['starplain', ['For the milk.', 'दूध के लिए।', 'दुधासाठी.']],
  ],
  [
    [
      'starplain',
      [
        'Right. Do not ask me what the street is called. We said: where the tailor sits.',
        'दाएँ। गली का नाम मत पूछना। हम कहते थे: जहाँ दर्ज़ी बैठता है।',
        'उजवीकडे. रस्त्याचं नाव विचारू नकोस. आम्ही म्हणायचो: जिथे शिंपी बसतो.',
      ],
    ],
  ],
  [
    [
      'starplain',
      [
        'Right. ... No, do not slow down. I owe somebody here eleven rupees.',
        'दाएँ। ... नहीं, धीरे मत कर। यहाँ किसी के ग्यारह रुपये उधार हैं।',
        'उजवीकडे. ... नको, हळू करू नकोस. इथे कोणाचे तरी अकरा रुपये उधार आहेत.',
      ],
    ],
  ],
  [['starplain', ['And right. Now one can already hear it.', 'और दाएँ। अब तो आवाज़ भी आने लगी।', 'आणि उजवीकडे. आता तर आवाजही येतोय.']]],
];
const M12WRONG = [
  [
    'That was not it. ... It does not matter. I have taken wrong turns for thirty years.',
    'ये वाला नहीं था। ... कोई बात नहीं। तीस साल से ग़लत मोड़ ले रहा हूँ।',
    'हे नव्हतं. ... असू दे. तीस वर्षं मी चुकीची वळणं घेतोय.',
  ],
  ['Also a nice street. But not mine.', 'ये भी अच्छी सड़क है। पर मेरी नहीं।', 'हाही छान रस्ता आहे. पण माझा नाही.'],
  ['Wait. Let me begin again.', 'रुको। फिर से शुरू करता हूँ।', 'थांब. पुन्हा सुरुवात करतो.'],
];
function* m12Voice(c) {
  const v = GAME.taxi;
  let R = null,
    t = 0,
    off = 0,
    nl = 0,
    nr = 0,
    wr = 0,
    said = -1,
    shown = '',
    bad = '',
    side = null,
    bump = 0,
    home = 0,
    run = 0,
    deep = 0,
    late = 0,
    stop = 0;
  const plan = via => {
      R = c.R = M12.route(v.x, v.z, v.yaw, via);
      said = -1;
      off = 0;
    },
    sayAll = L => (side = A1B.co(A1B.talk(...L.map(q => [q[0], q[1], q[0] === 'raghu' ? { vo: 1 } : {}]))));
  UI.setRoute(null);
  UI.obj('');
  /* before the engine starts: two men in a car that stands */
  sayAll([
    ['raghu', ['Where to, sir?', 'कहाँ चलें, सर?', 'कुठे, सर?']],
    ['starplain', ['Home.', 'घर।', 'घरी.']],
    ['raghu', ['Walkeshwar.', 'वालकेश्वर।', 'वाळकेश्वर.']],
    ['starplain', ['... Just drive. I will tell you when.', '... बस चलो। मैं बता दूँगा।', '... चल नुसता. मी सांगेन.']],
  ]);
  yield dt => {
    M11.wait();
    return side.step(dt);
  };
  plan(1);
  yield dt => {
    t += dt;
    if (!cabOk(v)) return (bad = 'Rani is out of the picture');
    const lost = m11Lost(v);
    if (side && !side.done) side.step(dt);
    if (lost) {
      if (lost !== shown) UI.obj((shown = lost));
      return false;
    }
    run += Math.abs(v.v) * dt;
    if (!R) {
      plan(0);
      return false;
    }
    /* which piece of the way is he on? A few pieces ahead count as well, side streets do not */
    let k = -1,
      best = 1e9;
    for (let i = R.i; i < Math.min(R.L.length, R.i + 7); i++) {
      const p = R.L[i].e.p;
      for (let j = 0; j + 3 < p.length; j += 2) {
        const dx = p[j + 2] - p[j],
          dz = p[j + 3] - p[j + 1],
          l2 = dx * dx + dz * dz || 1,
          u = clamp(((v.x - p[j]) * dx + (v.z - p[j + 1]) * dz) / l2, 0, 1),
          d = hyp(p[j] + dx * u - v.x, p[j + 1] + dz * u - v.z);
        if (d < best - (i === R.i ? 0 : 0.4)) {
          best = d;
          k = i;
        }
      }
    }
    if (best < 13) {
      R.i = Math.max(R.i, k);
      off = 0;
    } else off += dt;
    if (off > 2.2) {
      /* no line on the map, so no scolding either: he thinks of another way */
      if (!(side && !side.done) && wr < 6) sayAll([['starplain', M12WRONG[wr % M12WRONG.length]]]);
      wr++;
      plan(R.i < R.L.findIndex(q => q.from > 900) || R.i < 3 ? 1 : 0);
      if (!R) plan(0);
      return false;
    }
    const E = R.L[R.i].e,
      T = R.T.find(q => q.i > R.i) || null,
      dT = T ? hyp(T.x - v.x, T.z - v.z) : 1e9,
      dE = hyp(R.end[0] - v.x, R.end[1] - v.z);
    void E;
    if (T && dT < 40 + Math.abs(v.v) * 4.2 && said !== T.i && !(side && !side.done && UI.talking)) {
      said = T.i;
      const L = T.side > 0 ? M12LEFT[Math.min(nl++, M12LEFT.length - 1)] : M12RIGHT[Math.min(nr++, M12RIGHT.length - 1)];
      sayAll(L);
    }
    /* over his own speed breaker */
    {
      const [l, a] = M12.S1().F.of(v.x, v.z);
      if (!bump && Math.abs(l) < 6 && a > 40 && a < 74) {
        bump = 1;
        if (!UI.talking) sayAll([['starplain', ['Gently. I opened this one.', 'धीरे। इसका उद्घाटन मैंने किया है।', 'हळू. याचं उद्घाटन मी केलंय.']]]);
      }
    }
    /* past Rathod Motors */
    if (!home && hyp(v.x - GRJ.at('kerb')[0], v.z - GRJ.at('kerb')[2]) < 34 && !UI.talking && !(side && !side.done)) {
      home = 1;
      sayAll([
        [
          'starplain',
          ['Here somebody was always lying under a car.', 'यहाँ हमेशा कोई गाड़ी के नीचे लेटा रहता था।', 'इथे नेहमी कोणीतरी गाडीखाली असायचं.'],
        ],
        ['raghu', ['Somebody still is.', 'अब भी लेटा रहता है।', 'अजूनही असतं.']],
      ]);
    }
    if (!deep && run > 420 && dT > 170 && !UI.talking && !(side && !side.done)) {
      deep = 1;
      sayAll([
        [
          'starplain',
          ['Your friend. How long has he been able to do that?', 'तेरा दोस्त। कब से कर लेता है वो ऐसा?', 'तुझा मित्र. कधीपासून जमतं त्याला हे?'],
        ],
        [
          'raghu',
          ['All his life. Since today somebody has been looking.', 'सारी उम्र से। देखा आज है किसी ने।', 'आयुष्यभर. बघितलं मात्र आजच कोणीतरी.'],
        ],
        [
          'starplain',
          ['... I know that feeling. It does not last.', '... ये एहसास मुझे मालूम है। टिकता नहीं।', '... ही भावना मला माहितीये. टिकत नाही.'],
        ],
      ]);
    }
    if (!late && dE < 75 && !T) {
      late = 1;
      sayAll([
        [
          'starplain',
          [
            'Here. The second gate. One can walk through as far as the church.',
            'यहाँ। दूसरा फाटक। अंदर से चर्च तक निकल सकते हैं।',
            'इथे. दुसरं फाटक. आतून थेट चर्चपर्यंत जाता येतं.',
          ],
        ],
        ['raghu', ['There is no gate, sir. There is a fence.', 'वहाँ फाटक नहीं है, सर। दीवार है टीन की।', 'तिथे फाटक नाही, सर. पत्र्याचं कुंपण आहे.']],
      ]);
    }
    const s =
      dE < 60 && !T
        ? 'Stop here'
        : T && said === T.i && dT < 90
          ? T.side > 0
            ? '←  Left at the next corner'
            : '→  Right at the next corner'
          : 'Drive where he tells you';
    if (s !== shown) UI.obj((shown = s));
    stop = dE < 26 && Math.abs(v.v) < 1.6 ? stop + dt : 0;
    return stop > 0.4;
  };
  UI.obj('');
  if (bad) return bad;
  MIS.x.wrong = wr;
  if (side) {
    const S = side;
    yield dt => S.done || S.step(dt);
  }
  return '';
}

/* ============================================================ the mission ============================================================ */
/* over the speed breaker: how hard it knocks, front wheels and back wheels */
function* m12Over(c) {
  const v = GAME.taxi,
    F = M12.S1().F,
    knock = [0, 0];
  let shown = '',
    bad = '',
    over = 0,
    t = 0;
  yield dt => {
    t += dt;
    if (!cabOk(v)) return (bad = 'Rani is out of the picture');
    const lost = m11Lost(v),
      s = lost || 'Drive over the speed breaker. The slower, the more solemn';
    if (s !== shown) UI.obj((shown = s));
    for (const p of c.crowd || []) if (!p.look2) p.look2 = 1;
    const [l, a] = F.of(v.x, v.z);
    [v.S.wb[0], v.S.wb[1]].forEach((w, i) => {
      if (knock[i] || a + w < M12A.bump - 0.2) return;
      const k = m11Kmh(v);
      knock[i] = Math.max(1, k);
      /* a hand's breadth of asphalt: the axle goes up, the body follows */
      v.pv += (i ? 1 : -1) * Math.min(2.6, 0.35 + k * 0.05);
      v.rv += (fxr() - 0.5) * k * 0.02;
      if (k > 14) {
        SFX('thud');
        CAM.shake = Math.min(1, (CAM.shake || 0) + k * 0.014);
      } else SFX('creak');
    });
    if (knock[1] && a > M12A.bump + 7) over = 1;
    /* he may also drive round it, or away: nobody is told twice to be solemn */
    if (Math.abs(l) > 60 || a > 170 || a < -120 || t > 120) over = 1;
    return over;
  };
  UI.obj('');
  if (bad) return bad;
  const k = Math.max(...knock);
  MIS.x.bump = k;
  const T = A1B.co(
    A1B.talk(
      k > 16
        ? [
            'waghmare',
            ['It works! ... Eleven years, and it works!', 'काम करता है! ... ग्यारह साल, और काम करता है!', 'चालतो! ... अकरा वर्षं, आणि चालतो!'],
          ]
        : [
            'waghmare',
            [
              'I felt nothing! Wonderful! ... Wait. Nothing? It has to be higher!',
              'मुझे कुछ महसूस नहीं हुआ! कमाल! ... रुको। कुछ भी नहीं? और ऊँचा चाहिए!',
              'मला काहीच जाणवलं नाही! वा! ... थांबा. काहीच नाही? अजून उंच हवा!',
            ],
          ],
      [
        'chintu',
        ['Go, brother, go! They want his handkerchief!', 'चल भाई, चल! ये लोग इनका रूमाल माँग रहे हैं!', 'चल भाऊ, चल! हे लोक यांचा रुमाल मागतायत!'],
      ],
    ),
  );
  yield dt => T.step(dt);
  return '';
}
campaign({
  id: 'M12',
  title: 'Superstar for a Day',
  dev: 'सुपरस्टार फ़ॉर अ डे',
  act: 'Act II',
  brief: 'A film star needs a taxi for a day, because his own car is too clean for the poster.',
  at: () => GRJ.xz('bay'),
  medal: ['Find a quiet place at the first stop', () => !!MIS.x.quiet],
  medal2: ['Make a golden dosa at the first try', () => MIS.x.dosa === 1],
  films: ['M12_open', 'M12_bump', 'M12_third', 'M12_fence', 'M12_home'],
  faces: ['chintu', 'imran', 'savita'],
  told: [
    'For a day he drove Akash Deewan, who was born in a house with a garden. In the evening the star wanted to go home and showed him the way: to a blue fence on J S S Road. On the photograph of 1989 a man stands on a ladder and repairs a lamp that was never broken.',
    'एक दिन के लिए वो आकाश दीवान का ड्राइवर था, जिसका जन्म बग़ीचे वाले घर में हुआ था। शाम को सितारे को घर जाना था, और रास्ता उसी ने बताया: जे एस एस रोड की नीली दीवार तक। 1989 की तस्वीर में एक आदमी सीढ़ी पर खड़ा वो लैंप ठीक कर रहा है जो कभी ख़राब था ही नहीं।',
    'एका दिवसासाठी तो आकाश दीवानचा ड्रायव्हर होता, ज्याचा जन्म बागेच्या घरात झाला होता. संध्याकाळी ताऱ्याला घरी जायचं होतं, आणि रस्ता त्यानेच दाखवला: जे एस एस रोडवरच्या निळ्या कुंपणापर्यंत. 1989 च्या फोटोत एक माणूस शिडीवर उभा राहून असा दिवा दुरुस्त करतोय, जो कधी बिघडलाच नव्हता.',
  ],
  *run() {
    const k = MIS.take(),
      c = (M12.c = { star: CANON.picked('m12.star') || 'keep' }),
      first = MIS.i === GAME.mission && !JOBS.done.has('Superstar for a Day'),
      A = M12A;
    let bad = '';
    MIS.quiet();
    ACTI.run = true;
    ACTI.won = false;
    if (!first) ACTI.keep();
    CANON.day(Math.max(14, CANON.day()));
    ACT2.stage();
    ACT2.weekend(1);
    ACT2.empty([M12.S1().e, M12.S2().e].filter(Boolean), (x, z) => {
      const [l, a] = M12.S1().F.of(x, z),
        [m, b] = M12.S2().F.of(x, z);
      return (Math.abs(l) < 6 && a > 36 && a < 110) || (Math.abs(m) < 6 && b > -2 && b < M12.S2().len);
    });
    const drive = function* (o) {
      /* to a mark, with talk on the way. o = { to: [x, z], label, obj, r, talk } */
      const v = GAME.taxi,
        M = marker(o.to[0], o.to[1], { icon: 'M', label: o.label, r: o.r || 3 }),
        T = talker(o.talk || []);
      let run = 0,
        shown = '',
        out = '';
      o.run = () => run;
      UI.setRoute(M);
      yield dt => {
        const lost = m11Lost(v),
          s = lost || o.obj;
        if (s !== shown) UI.obj((shown = s));
        if (!cabOk(v)) return (out = 'Rani is out of the picture');
        if (!lost) {
          run += Math.abs(v.v) * dt;
          T(dt);
        }
        return !lost && hyp(v.x - M.x, v.z - M.z) < (o.near || 9) && Math.abs(v.v) < 1.8;
      };
      unmark(M);
      UI.obj('');
      if (!out && UI.talking) yield () => !UI.talking;
      return out;
    };
    /* ---------- a man of the people ---------- */
    if (k < 1) {
      ACTI.sky(0, 10.0);
      yield* film('M12_open', c);
      MIS.cp(1);
    }
    if (k < 2) {
      ACTI.sky(0, 10.2);
      M12.show(1);
      M12.ribbon = 1;
      M12.crowd(c, 1);
      const v = M12.board(c),
        o = { to: M12.at(-0.4, A.stop - 4), label: 'The speed breaker', obj: 'Drive him to the opening of the speed breaker' };
      o.talk = [
        [
          () => o.run() > 25,
          [
            ['star', ['When people shout, drive slowly.', 'जब लोग चिल्लाएँ, तो धीरे चलाना।', 'लोक ओरडले, की हळू चालव.'], 0.3],
            ['raghu', ['And when nobody shouts?', 'और जब कोई न चिल्लाए?', 'आणि कोणीच ओरडलं नाही तर?'], 0.6],
            ['star', ['Even more slowly.', 'और भी धीरे।', 'अजून हळू.'], 1],
          ],
        ],
        [
          () => o.run() > 190,
          [
            [
              'chintu',
              [
                'First appearance: he opens a speed breaker.',
                'पहला कार्यक्रम: एक स्पीड ब्रेकर का उद्घाटन।',
                'पहिला कार्यक्रम: एका गतिरोधकाचं उद्घाटन.',
              ],
              0.3,
            ],
            ['raghu', ['One can open that?', 'उसका उद्घाटन होता है?', 'त्याचंही उद्घाटन असतं?'], 0.3],
            [
              'chintu',
              [
                'Brother, in this city one can open anything. Closing is the difficult part.',
                'भाई, इस शहर में उद्घाटन किसी का भी हो जाता है। मुश्किल बंद करना है।',
                'भाऊ, या शहरात उद्घाटन कशाचंही होतं. अवघड असतं ते बंद करणं.',
              ],
              1,
            ],
          ],
        ],
      ];
      if (PL.on !== v) UI.obj('');
      bad = yield* drive(o);
      if (bad) return { fail: bad };
      if (PL.on) exitVehicle(true);
      ACTI.sky(0, 10.7);
      yield* film('M12_bump', c);
      M12.board(c);
      c.wg = standIn('waghmare', ...M12.at(-M12.S1().hw - 0.6, A.bump + 3), m12Y(-PI / 2 + PI));
      bad = yield* m12Over(c);
      if (bad) return { fail: bad };
      MIS.cp(2);
    }
    /* ---------- clothes ---------- */
    if (k < 3) {
      ACTI.sky(0, 11.0);
      if (k === 2) M12.board(c);
      bad = yield* m12Quiet(c);
      if (bad) return { fail: bad };
      M12.show(0);
      M12.crowd(c, 0);
      if (c.wg && CINE.all.has(c.wg)) c.wg.leave();
      c.wg = null;
      MIS.cp(3);
    }
    /* ---------- the fair ---------- */
    if (k < 4) {
      ACTI.sky(0, 11.7);
      if (k === 3) M12.board(c, 'starcook');
      M12.show(2);
      M12.crowd(c, 2);
      const o = { to: M12.fair(1.5, A.seat - 4), label: 'The fair', obj: 'Drive to the fair in the Fort' };
      o.talk = [
        [
          () => o.run() > 60,
          [
            [
              'radio',
              [
                'Akash Deewan, live on the telephone! Where does a star come from?',
                'आकाश दीवान, सीधे फ़ोन पर! सितारे आते कहाँ से हैं?',
                'आकाश दीवान, थेट फोनवर! तारे येतात कुठून?',
              ],
              0.3,
              { phone: 1 },
            ],
            [
              'starcook',
              [
                'From above. ... I was born in Walkeshwar. A house with a garden. In the morning the sea woke me.',
                'ऊपर से। ... मेरा जन्म वालकेश्वर में हुआ। बग़ीचे वाला घर। सुबह समंदर जगाता था।',
                'वरून. ... माझा जन्म वाळकेश्वरला झाला. बागेचं घर. सकाळी समुद्र उठवायचा.',
              ],
              0.4,
            ],
            ['radio', ['And what did the garden smell of?', 'और बग़ीचे में ख़ुशबू किसकी थी?', 'आणि बागेत वास कशाचा यायचा?'], 0.3, { phone: 1 }],
            ['starcook', ['Of ... bread. And diesel.', '... पाव की। और डीज़ल की।', '... पावाचा. आणि डिझेलचा.'], 0.8],
            ['raghu', ['Which garden is that, sir?', 'ये कौन सा बग़ीचा है, सर?', 'ही कोणती बाग, सर?'], 0.6],
            ['starcook', ['An old one. ... They built over it.', 'पुराना। ... उसके ऊपर कुछ बन गया।', 'जुनी. ... तिच्यावर बांधकाम झालं.'], 1],
          ],
        ],
      ];
      bad = yield* drive(o);
      if (bad) return { fail: bad };
      bad = yield* m12Dosa(c);
      if (bad) return { fail: bad };
      yield* film('M12_third', c);
      CANON.add('chintu', 6, 'he was seen');
      MIS.cp(4);
    }
    /* ---------- home ---------- */
    if (k < 5) {
      const go = () => {
        ACTI.sky(0, 17.6);
        M12.show(2);
        M12.crowd(c, 0);
        const [x, z] = M12.fair(-1.6, A.seat);
        A1B.rani(x, z, m12F(PI));
        M12.board(c, 'starplain', null);
      };
      if (k < 4) yield* turnPage(go, 'Half past five', 'Nobody, for an hour');
      else go();
      bad = yield* m12Voice(c);
      if (bad) return { fail: bad };
      if (PL.on) exitVehicle(true);
      ACTI.sky(0, 18.5);
      yield* film('M12_fence', c);
      CANON.know('photo', 'star');
      MIS.cp(5);
    }
    yield* turnPage(
      () => {
        M12.show(0);
        M12.crowd(c, 0);
        M12.off(c);
        ACT2.empty(null);
        ACTI.sky(0, 19.5);
        const v = ensureTaxi(),
          q = GRJ.at('kerb');
        if (PL.on) exitVehicle(true);
        A1B.put(v, q[0], q[2], q[3]);
        placePlayer(...toWorld(v, v.S.hw + 0.8, 1.4), v.yaw - PI / 2);
      },
      'Half past seven',
      'Rathod Motors',
    );
    c.star = CANON.picked('m12.star') || 'keep';
    yield* film('M12_home', c);
    CANON.know('photo', 'savita');
    CANON.add('savita', 3, 'the man on the ladder');
    ACTI.won = true;
    GRJ.set({ rustom: 1 });
    return MIS.pay(2600);
  },
});
TIDYUP.push(() => {
  M12.tidy();
  MIS.acts = null;
  MIS.bar();
});
/* what is known afterwards */
HOOK.load.push(() => {
  if (!CANON.PROOF.photo)
    CANON.PROOF.photo = {
      m: 'M12',
      n: ['Chandan Lane, 1989', 'चंदन गली, 1989', 'चंदन गल्ली, 1989'],
      t: [
        'Thirty people under a blue sign, one of them has become a film star. And my father on a ladder. A lane that never existed, on its feast day.',
        'नीले बोर्ड के नीचे तीस लोग, उनमें से एक फ़िल्म स्टार बन गया। और सीढ़ी पर मेरे बाबा। एक गली जो कभी थी ही नहीं, अपने त्योहार के दिन।',
        'निळ्या पाटीखाली तीस माणसं, त्यातला एक फिल्मस्टार झाला. आणि शिडीवर माझे बाबा. कधीच नसलेली एक गल्ली, तिच्या सणाच्या दिवशी.',
      ],
      src: ['star', 'savita', 'mhatre'],
    };
  if (typeof CASEBOARD === 'undefined') return;
  CASEBOARD.card({
    id: 'photo',
    act: 2,
    at: [742, 262],
    s: [270, 196],
    r: 1.8,
    fix: 'clip',
    ev: 'photo',
    when: (d, k) => k('photo'),
    n: ['Chandan Lane, 1989', 'चंदन गली, 1989', 'चंदन गल्ली, 1989'],
    t: [
      'The third from the left is on every hoarding in the city today. The one on the ladder is my father. He did not even live here.',
      'बाएँ से तीसरा आज शहर की हर होर्डिंग पर है। सीढ़ी पर मेरे बाबा हैं। वो तो यहाँ रहते भी नहीं थे।',
      'डावीकडून तिसरा आज शहरातल्या प्रत्येक होर्डिंगवर आहे. शिडीवर माझे बाबा आहेत. ते तर इथे राहतही नव्हते.',
    ],
    face(g, w, h) {
      g.save();
      g.scale(w / 900, h / 648);
      M12.lane89(g, 900, 648);
      g.restore();
    },
  });
  CASEBOARD.wire({
    id: 'whole',
    act: 2,
    a: 'sign',
    b: 'photo',
    gives: 'sign',
    sag: 44,
    lab: [548, 398],
    lw: 186,
    r: -1.6,
    say: [
      'The same sign. In 1989 its corner was still whole. Whoever says there was no street has to explain my cricket ball as well.',
      'वही बोर्ड। 1989 में उसका कोना साबुत था। जो कहता है गली थी ही नहीं, वो मेरी क्रिकेट की गेंद भी समझा दे।',
      'तीच पाटी. 1989 मध्ये तिचा कोपरा शाबूत होता. जो म्हणतो गल्ली नव्हतीच, त्याने माझा क्रिकेटचा बॉलही समजावून सांगावा.',
    ],
    note: ['The same sign, still whole.', 'वही बोर्ड, तब साबुत।', 'तीच पाटी, तेव्हा शाबूत.'],
  });
});
storyWords(`Superstar for a Day|एक दिन का सुपरस्टार|एका दिवसाचा सुपरस्टार
A film star needs a taxi for a day, because his own car is too clean for the poster.|एक फ़िल्म स्टार को दिन भर के लिए टैक्सी चाहिए, क्योंकि उनकी अपनी गाड़ी पोस्टर के लिए बहुत साफ़ है।|एका फिल्मस्टारला दिवसभरासाठी टॅक्सी हवी आहे, कारण त्यांची स्वतःची गाडी पोस्टरसाठी फार स्वच्छ आहे.
Find a quiet place at the first stop|पहली बार में ही सुनसान जगह ढूँढें|पहिल्याच थांब्याला शांत जागा शोधा
Make a golden dosa at the first try|पहली बार में ही सुनहरा डोसा बनाएँ|पहिल्याच प्रयत्नात सोनेरी डोसा करा
The speed breaker|स्पीड ब्रेकर|गतिरोधक
Drive him to the opening of the speed breaker|उन्हें स्पीड ब्रेकर के उद्घाटन पर ले जाएँ|त्यांना गतिरोधकाच्या उद्घाटनाला न्या
Drive over the speed breaker. The slower, the more solemn|स्पीड ब्रेकर के ऊपर से निकलें। जितना धीरे, उतना शानदार|गतिरोधकावरून गाडी न्या. जितकी हळू, तितकी थाटाची
Find a place to stop where nobody is looking|ऐसी जगह रुकें जहाँ कोई न देख रहा हो|कोणी बघत नसेल अशा जागी थांबा
A street without offices open|जहाँ आज दफ़्तर बंद हैं|जिथे आज ऑफिसं बंद आहेत
The fair|मेला|जत्रा
Drive to the fair in the Fort|फ़ोर्ट के मेले में चलें|फोर्टच्या जत्रेला चला
The griddle|तवा|तवा
To the griddle on foot  {enter}|तवे तक पैदल जाएँ  {enter}|तव्यापर्यंत पायी जा  {enter}
Go to the griddle in the middle of the fair|मेले के बीच वाले तवे के पास जाएँ|जत्रेच्या मधल्या तव्यापाशी जा
Stand behind him|उनके पीछे खड़े हों|त्यांच्या मागे उभे राहा
Stand behind him  {act}|उनके पीछे खड़े हों  {act}|त्यांच्या मागे उभे राहा  {act}
Hold {act} and spread the batter. Let go just before the rim|{act} दबाए रखें और घोल फैलाएँ। किनारे से ज़रा पहले छोड़ दें|{act} दाबून ठेवा आणि पीठ पसरवा. कडेच्या जरा आधी सोडा
Wait until it is golden, then press {act}|सुनहरा होने दें, फिर {act} दबाएँ|सोनेरी होऊ द्या, मग {act} दाबा
Half past five|साढ़े पाँच बजे|साडेपाच वाजता
Nobody, for an hour|एक घंटे के लिए, कोई नहीं|तासभरासाठी, कोणीच नाही
Drive where he tells you|जहाँ वो बताएँ, वहाँ चलें|ते सांगतील तिथे चला
←  Left at the next corner|←  अगले मोड़ पर बाएँ|←  पुढच्या वळणावर डावीकडे
→  Right at the next corner|→  अगले मोड़ पर दाएँ|→  पुढच्या वळणावर उजवीकडे
Stop here|यहाँ रुकें|इथे थांबा
Half past seven|साढ़े सात बजे|साडेसात वाजता`);
