/* ============================================================
   16cg  THE LITTLE SQUARE BY THE CROSSING: things for "The Auto King". Six plastic chairs, a folding table with an oilcloth, a tin with six small locks, a board with six
         hooks and six brass numbers. They are props (CINE.prop), shown in the street by whoever needs them; only what is painted (the notice of the meeting, the board of the
         rank) is a thing of its own.
         SQUARE.W(x, z) a place on the square, x to the right of somebody who stands at the kerb and looks at the board, z towards the kerb · SQUARE.at(k) the places of
         chairs, rickshaws, board · SQUARE.on.notice / rank: what stands there now · SQUARE.hook[i] = 1: number i hangs on the board
   ============================================================ */
const SQUARE = { x: 145.2, z: -1043.4, yaw: 0, on: { notice: 0, rank: 0 }, hook: [1, 1, 1, 1, 1, 1], m: {} };
{
  /* the kerb of the upper street runs from (135.0, -1040.6) to (162.8, -1056.3); the square lies on its south side. z points to that kerb */
  const ux = 0.871,
    uz = -0.491;
  SQUARE.yaw = Math.atan2(uz, -ux);
  SQUARE.c = Math.cos(SQUARE.yaw);
  SQUARE.s = Math.sin(SQUARE.yaw);
  SQUARE.W = (x, z) => [SQUARE.x + x * SQUARE.c + z * SQUARE.s, SQUARE.z - x * SQUARE.s + z * SQUARE.c];
}
HOOK.load.push(() => {
  if (typeof CINE === 'undefined' || !CINE.prop) return;
  const P = CINE.prop;
  /* the chair every hall, every wedding and every tea stall of the country owns: one piece, poured, a little crooked after its first summer */
  const chair = c => g => {
    g.mat(K.plastic, c, 0.42);
    const o = { back: true },
      uv = (u, v) => [u * 0.5, v * 0.5];
    /* the seat: hollow in the middle, rolled over in front */
    g.sheet(
      12,
      10,
      (u, v) => {
        const a = (u - 0.5) * 2,
          z = lerp(-0.2, 0.215, v),
          d = Math.max(0, v - 0.88) / 0.12;
        return [a * lerp(0.2, 0.225, v), 0.432 + 0.014 * a * a - 0.012 * Math.sin(v * PI) - 0.034 * d * d, z + 0.004 * a * a];
      },
      uv,
      o,
    );
    g.sheet(12, 1, (u, v) => [(u - 0.5) * 0.45, lerp(0.43, 0.378, v), 0.217 - 0.004 * v], uv, o);
    for (const s of [-1, 1]) g.sheet(1, 8, (u, v) => [s * lerp(0.2, 0.225, v), lerp(0.446, 0.392, u), lerp(-0.2, 0.215, v)], uv, o);
    /* the back: seven slats between two cheeks, a broad rail above that is bent like a yoke */
    const bz = y => -0.205 - (y - 0.44) * 0.24;
    for (let i = 0; i < 7; i++) {
      const x = -0.15 + i * 0.05;
      g.sheet(
        2,
        5,
        (u, v) => {
          const y = lerp(0.452, 0.7, v);
          return [x * (1 + 0.12 * v) + (u - 0.5) * 0.031, y, bz(y) - 0.02 * Math.cos((x / 0.2) * 1.3) * v + 0.003 * Math.sin(u * PI)];
        },
        uv,
        o,
      );
    }
    for (const s of [-1, 1])
      g.sheet(
        3,
        7,
        (u, v) => {
          const y = lerp(0.43, 0.74, v);
          return [s * (lerp(0.178, 0.222, u) + 0.02 * v), y, bz(y) + 0.012 * u];
        },
        uv,
        o,
      );
    g.sheet(
      14,
      3,
      (u, v) => {
        const a = (u - 0.5) * 2,
          y = lerp(0.69, 0.785, v) - 0.034 * a * a * v;
        return [a * 0.242, y, bz(y) - 0.022 * Math.cos(a * 1.3) - 0.006 * v * v];
      },
      uv,
      o,
    );
    for (const s of [-1, 1]) {
      /* arm and front leg are one piece: from the back forward, round the knee and down */
      const A = [
        [0.236, 0.662, -0.25],
        [0.252, 0.668, -0.12],
        [0.256, 0.664, 0.03],
        [0.254, 0.645, 0.135],
        [0.25, 0.56, 0.182],
        [0.244, 0.4, 0.2],
        [0.25, 0.2, 0.222],
        [0.256, 0.0, 0.246],
      ];
      g.sheet(
        3,
        (A.length - 1) * 2,
        (u, v) => {
          const t = v * (A.length - 1),
            i = Math.min(A.length - 2, t | 0),
            k = t - i,
            p = [0, 1, 2].map(q => lerp(A[i][q], A[i + 1][q], k)),
            f = smooth(0.42, 0.66, v),
            w = (u - 0.5) * lerp(0.056, 0.05, v);
          /* flat on top along the arm, turned to the side down the leg, a groove in the middle for the rain */
          return [
            s * (p[0] + w * (1 - f)),
            p[1] + 0.006 * Math.cos((u - 0.5) * 5) * (1 - f),
            p[2] + w * f + 0.006 * Math.cos((u - 0.5) * 5) * f,
          ];
        },
        uv,
        o,
      );
      /* back legs, splayed */
      g.sheet(
        3,
        6,
        (u, v) => {
          const y = lerp(0.44, 0, v);
          return [
            s * (lerp(0.205, 0.25, v) + (u - 0.5) * 0.046 * (1 - 0.3 * v)),
            y,
            lerp(-0.2, -0.29, v) + 0.008 * Math.cos((u - 0.5) * 5),
          ];
        },
        uv,
        o,
      );
      g.sheet(
        2,
        6,
        (u, v) => {
          const y = lerp(0.43, 0, v);
          return [s * lerp(0.205, 0.25, v) + s * 0.02, y, lerp(-0.2, -0.29, v) + u * 0.04 * (1 - 0.3 * v)];
        },
        uv,
        o,
      );
    }
  };
  Object.assign(P, {
    a_chair0: { g: chair(0xb33a2c) },
    a_chair1: { g: chair(0x2f5f9a) },
    a_chair2: { g: chair(0xe9e4d6) },
    a_chair3: { g: chair(0x2f7a55) },
    a_chair4: { g: chair(0xb8862a) },
    a_chair5: { g: chair(0x8a4a34) },
    /* a folding table with an oilcloth: small flowers, and the corners hang */
    a_table: {
      g(g) {
        g.mat(K.galv, 0x9aa0a4, 0.45, 0.6);
        for (const s of [-1, 1]) {
          g.tube(
            [
              [s * 0.34, 0.0, -0.2],
              [s * 0.33, 0.71, 0.2],
            ],
            0.011,
            6,
          );
          g.tube(
            [
              [s * 0.32, 0.0, 0.2],
              [s * 0.31, 0.71, -0.2],
            ],
            0.011,
            6,
          );
        }
        for (const z of [-0.2, 0.2])
          g.tube(
            [
              [-0.34, 0.02, z],
              [0.34, 0.02, z],
            ],
            0.009,
            6,
          );
        g.mat(K.timber, 0x7a5a3a, 0.8);
        g.box(-0.42, 0.71, -0.27, 0.42, 0.732, 0.27);
        g.mat(K.sheet, 0xcfe0c4, 0.5);
        g.sheet(
          22,
          16,
          (u, v) => {
            const x = lerp(-0.56, 0.56, u),
              z = lerp(-0.41, 0.41, v),
              ox = Math.max(0, Math.abs(x) - 0.425),
              oz = Math.max(0, Math.abs(z) - 0.275),
              h = Math.max(ox, oz) * 0.97 + Math.min(ox, oz) * 0.3,
              f = 0.012 * Math.sin((ox > oz ? z : x) * 34) * Math.min(1, h * 12);
            return [
              clamp(x, -0.43, 0.43) + (ox ? Math.sign(x) * (0.004 + f) : 0),
              0.735 - h,
              clamp(z, -0.28, 0.28) + (oz ? Math.sign(z) * (0.004 + f) : 0),
            ];
          },
          (u, v) => [u * 1.6, v * 1.2],
          { back: true },
        );
      },
    },
    /* a flask with a red cup on its head */
    a_flask: {
      g(g) {
        g.mat(K.metal, 0xc3c8cc, 0.28, 0.9);
        g.lathe(
          0,
          0,
          [
            [0.001, 0],
            [0.05, 0],
            [0.053, 0.01],
            [0.053, 0.21],
            [0.036, 0.245],
            [0.034, 0.262],
          ],
          20,
        );
        g.mat(K.plastic, 0xa8322a, 0.4);
        g.lathe(
          0,
          0,
          [
            [0.041, 0.25],
            [0.041, 0.315],
            [0.036, 0.322],
            [0.001, 0.322],
          ],
          18,
        );
      },
    },
    /* the treasury: a biscuit tin, blue, with a window in its lid that somebody has soldered up, and six eyes along the front for six locks */
    a_tin: {
      g(g) {
        g.mat(K.paint, 0x27507e, 0.38, 0.35);
        g.box(-0.17, 0, -0.105, 0.17, 0.15, 0.105);
        g.mat(K.paint, 0x2f5f94, 0.34, 0.35);
        g.box(-0.175, 0.15, -0.11, 0.175, 0.178, 0.11);
        g.mat(K.brass, 0xffffff, 0.35, 0.8);
        g.box(-0.176, 0.146, -0.111, 0.176, 0.152, 0.111);
        g.mat(K.galv, 0xaab0b2, 0.5, 0.6);
        g.box(-0.07, 0.178, -0.035, 0.07, 0.1805, 0.035);
        for (let i = 0; i < 6; i++) {
          const x = -0.14 + i * 0.056;
          g.box(x - 0.009, 0.108, 0.105, x + 0.009, 0.168, 0.1125);
          g.tube(
            [
              [x - 0.007, 0.122, 0.112],
              [x - 0.007, 0.122, 0.121],
              [x + 0.007, 0.122, 0.121],
              [x + 0.007, 0.122, 0.112],
            ],
            0.0018,
            5,
          );
        }
      },
    },
    /* a small brass lock; and the same, open */
    a_lock: {
      g(g) {
        g.mat(K.brass, 0xffffff, 0.32, 0.85);
        g.box(-0.013, -0.03, -0.0055, 0.013, -0.004, 0.0055);
        g.mat(K.metal, 0xc9ced2, 0.25, 0.95);
        g.tube(
          [
            [-0.008, -0.006, 0],
            [-0.008, 0.008, 0],
            [-0.004, 0.014, 0],
            [0.004, 0.014, 0],
            [0.008, 0.008, 0],
            [0.008, -0.006, 0],
          ],
          0.0021,
          6,
        );
      },
    },
    a_lock0: {
      g(g) {
        g.mat(K.brass, 0xffffff, 0.32, 0.85);
        g.box(-0.013, -0.03, -0.0055, 0.013, -0.004, 0.0055);
        g.mat(K.metal, 0xc9ced2, 0.25, 0.95);
        g.tube(
          [
            [-0.008, -0.006, 0],
            [-0.008, 0.016, 0],
            [-0.012, 0.022, 0.003],
            [-0.02, 0.022, 0.006],
            [-0.024, 0.016, 0.008],
            [-0.024, 0.004, 0.008],
          ],
          0.0021,
          6,
        );
      },
    },
    /* a school notebook with a pen in it: the minutes */
    a_book: {
      pose: 'read',
      g(g) {
        g.mat(K.carton, 0x6b4a7a, 0.8);
        g.box(-0.085, 0, -0.105, 0.085, 0.003, 0.105);
        g.mat(K.plain, 0xf2ecd8, 0.9);
        g.box(-0.081, 0.003, -0.101, 0.081, 0.011, 0.101);
        g.mat(K.plain, 0x8aa0c0, 0.9);
        for (let i = 0; i < 9; i++) g.box(-0.074, 0.0112, -0.085 + i * 0.02, 0.074, 0.0114, -0.0842 + i * 0.02);
      },
    },
  });
  /* the brass numbers, one to six: a disc with a hole, and as many notches in its rim */
  for (let i = 0; i < 6; i++)
    P['a_num' + i] = {
      g(g) {
        g.mat(K.brass, 0xffffff, 0.3, 0.88);
        g.push();
        g.lathe(
          0,
          0,
          [
            [0.008, 0],
            [0.034, 0],
            [0.036, 0.002],
            [0.034, 0.004],
            [0.008, 0.004],
            [0.008, 0],
          ],
          24,
        );
        g.pop();
        g.mat(K.plain, 0x1c1610, 0.7);
        for (let k = 0; k <= i; k++) {
          const a = (k - i / 2) * 0.42;
          g.box(
            Math.sin(a) * 0.025 - 0.0022,
            0.0041,
            Math.cos(a) * 0.025 - 0.0022,
            Math.sin(a) * 0.025 + 0.0022,
            0.0049,
            Math.cos(a) * 0.025 + 0.0022,
          );
        }
      },
    };
});
