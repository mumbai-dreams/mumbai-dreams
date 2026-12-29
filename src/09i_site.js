/* ============================================================
   09i  SURYA ONE, the building site between Maharshi Karve Road and the Girgaon lanes: a concrete frame of fourteen floors that is not finished, the raft
        for its twin, a tower crane, sheds, heaps, machines, a glass hall by the street in which the city of tomorrow stands on a table; and in the middle
        of the row one old house whose people have not signed. Everything in the frame SCW.B (09h): x along the road, z = 0 the building line, minus = inside
   ============================================================ */
const SCT = { x: 30, z: -62, hw: 15, hd: 12, fh: 3.3, n: 14, top: 46.2 },
  SCK = { x: 8.6, z: -60.5, h: 58, jib: 43, back: 13.5, a: 2.2, grp: null },
  SCX = { x: 37.6, z: -9.2, hw: 14.6, hd: 7.4, h: 4.7, y: 0.16 },
  SCS = { far: [], m: [], on: false, gen: null, done: false, R0: 250, R1: 300, glow: null };
const scConc = (g, k = 1, r = 0.62) => g.mat(K.concrete, [0.7 * k, 0.69 * k, 0.66 * k], r),
  scRust = (g, k = 1) => g.mat(K.metal, [0.3 * k, 0.155 * k, 0.085 * k], 0.7, 0.35),
  scSteel = (g, c = 0xd9a21b) => g.mat(K.paint, c, 0.5, 0.2),
  scLite = (g, em = 0.8, c = 0xfff2d8) => g.mat(K.ceramic, c, 0.35, 0, em);
/* the four sides of the frame: angle, half its length, distance from the middle */
const SCSIDE = [
  [0, 15, 12],
  [PI / 2, 12, 15],
  [PI, 15, 12],
  [-PI / 2, 12, 15],
];
const scSide = (g, i, f) => {
  const [a, w, d] = SCSIDE[i];
  g.push();
  g.sub(SCT.x + Math.sin(a) * d, 0, SCT.z + Math.cos(a) * d, a);
  f(w);
  g.pop();
};
const scCols = (() => {
  const L = [];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) L.push([SCT.x - 14.6 + i * 5.84, SCT.z - 11.6 + j * 5.8, i === 0 || i === 5 || j === 0 || j === 4]);
  return L;
})();
/* soft lumps of light and dark, for ground that lorries have ploughed */
const scNoise = (x, z) => {
  const f = (x, z) => {
    const i = Math.floor(x),
      j = Math.floor(z),
      u = smooth(0, 1, x - i),
      v = smooth(0, 1, z - j),
      h = (a, b) => hash(a * 17.3 + b * 91.7);
    return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v);
  };
  return f(x * 0.16, z * 0.16) * 0.6 + f(x * 0.45 + 9, z * 0.45) * 0.4;
};
/* how near a point is to the way of the lorries: from the gate back to the crane and round */
const SCWAY = [
    [7.2, 1],
    [7.2, -22],
    [3, -36],
    [-8, -44],
    [-8, -74],
    [2, -84],
    [20, -84],
  ],
  scWayD = (x, z) => {
    let d = 1e9;
    for (let i = 0; i + 1 < SCWAY.length; i++) {
      const [a, b] = SCWAY[i],
        [c, e] = SCWAY[i + 1],
        u = c - a,
        v = e - b,
        t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1);
      d = Math.min(d, hyp(x - a - u * t, z - b - v * t));
    }
    return d;
  };

/* ---------- what is seen from the train, from the sea road, from the air ---------- */
function scSiteFar() {
  scSign();
  const P = SCW.B,
    g = new GB(30000).at(P.x, CURB, P.z, P.yaw),
    N = new GB(3000).at(P.x, CURB, P.z, P.yaw),
    S = new SB(),
    T = SCT,
    R = RNG(555);
  /* ground: earth and rubble, wheel tracks, darker where it stays wet */
  {
    const nx = 34,
      nz = 30,
      b = g.v;
    g.mat(K.sand, 0xffffff, 0.92);
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = lerp(SCB.x0, SCB.x1, i / nx),
          z = lerp(SCB.z0, -0.15, j / nz),
          n = scNoise(x, z),
          w = 1 - smooth(2.0, 5.2, scWayD(x, z)),
          k = (0.5 + 0.34 * n) * (1 - 0.34 * w);
        g.col = [k * lerp(0.86, 0.7, w), k * lerp(0.74, 0.6, w), k * lerp(0.6, 0.5, w)];
        g.vert(x, 0.03 + (n - 0.5) * 0.03 * (1 - w), z, 0, 1, 0, x, z);
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const x = lerp(SCB.x0, SCB.x1, (i + 0.5) / nx),
          z = lerp(SCB.z0, -0.15, (j + 0.5) / nz);
        if (x > SCB.own[0] - 0.2 && x < SCB.own[1] + 0.2 && z > -11) continue;
        const a = b + j * (nx + 1) + i,
          c = a + nx + 1;
        g.tri(a, c, c + 1);
        g.tri(a, c + 1, a + 1);
      }
    /* the way through to the lane */ g.mat(K.sand, [0.52, 0.45, 0.37], 0.9);
    const [w0, w1, w2] = SCB.way;
    g.quad([w0, 0.035, SCB.z0], [w1, 0.035, SCB.z0], [w1, 0.035, w2 + 2.2], [w0, 0.035, w2 + 2.2]);
  }
  /* the frame: slabs, columns, lift core, brick up to the fourth floor */
  for (let k = 1; k <= T.n; k++) {
    const y = k * T.fh,
      f = 0.92 + 0.1 * hash(k * 5.1);
    scConc(g, f);
    g.box(T.x - 15.5, y - 0.24, T.z - 12.5, T.x + 15.5, y, T.z + 12.5);
  }
  scConc(g, 0.88);
  for (const [x, z, out] of scCols) g.box(x - 0.3, 0, z - 0.3, x + 0.3, (out ? T.n : T.n - 2) * T.fh, z + 0.3, 'td');
  scConc(g, 0.8);
  g.box(T.x - 4, 0, T.z - 4, T.x + 4, T.top + 4.6, T.z + 3, 'd');
  g.mat(K.plain, 0x14181a, 0.9);
  for (let k = 0; k <= T.n; k++)
    for (const x of [-2.2, 1.2]) g.box(T.x + x - 0.8, k * T.fh + 0.02, T.z + 2.9, T.x + x + 0.8, k * T.fh + 2.2, T.z + 3.02, 'bd');
  for (let i = 0; i < 4; i++)
    scSide(g, i, w => {
      const nb = i & 1 ? 4 : 5,
        bw = (w * 2 - 0.8) / nb;
      for (let f = 0; f < 7; f++)
        for (let b = 0; b < nb; b++) {
          const x0 = -w + 0.4 + b * bw + 0.3,
            x1 = x0 + bw - 0.6,
            y0 = f * T.fh,
            h = f < 4 ? 3.06 : [2.2, 1.3, 0.7][f - 4] * (0.4 + hash(f * 9 + b * 3.3 + i));
          if (f === 0 && ((i === 0 && b === 2) || (i === 3 && b === 1))) continue;
          g.mat(K.brick, [0.98, 0.92, 0.86], 0.75);
          g.quad([x0, y0, -0.34], [x1, y0, -0.34], [x1, y0 + h, -0.34], [x0, y0 + h, -0.34]);
          g.quad([x1, y0, -0.56], [x0, y0, -0.56], [x0, y0 + h, -0.56], [x1, y0 + h, -0.56]);
          g.quad([x0, y0 + h, -0.34], [x1, y0 + h, -0.34], [x1, y0 + h, -0.56], [x0, y0 + h, -0.56]);
          if (f < 4) {
            g.mat(K.plain, 0x15191b, 0.9);
            const m = (x0 + x1) / 2;
            g.quad([m - 1.1, y0 + 0.95, -0.33], [m + 1.1, y0 + 0.95, -0.33], [m + 1.1, y0 + 2.45, -0.33], [m - 1.1, y0 + 2.45, -0.33]);
          }
        }
    });
  /* green dust nets in folds, catch nets that stick out, the name on a banner */ const net = (a, x0, x1, y0, y1, sd) =>
    scSide(N, a, () => {
      N.mat(K.canvas, [0.13, 0.36, 0.2], 0.8);
      const n = Math.max(3, Math.round((x1 - x0) / 1.3));
      N.sheet(
        n,
        4,
        (u, v) => [
          lerp(x0, x1, u),
          lerp(y1, y0, v) - 0.25 * Math.sin(u * n * 1.7 + sd) * v,
          1.35 + 0.16 * Math.sin(u * n * 2.4 + sd) + 0.22 * Math.sin(v * 3 + sd * 2),
          0.72 + 0.28 * Math.sin(u * n * 2.4 + sd + 0.8),
          v * 0.3,
        ],
        (u, v) => [u * (x1 - x0), v * (y1 - y0)],
        { cr: 0.2 },
      );
      N.sway(0);
    });
  net(0, -15.5, -4, 1, 23, 1);
  net(0, -4, 6, 6.5, 23, 2.4);
  net(3, -12.4, 3, 3.6, 29.6, 3.1);
  net(1, -4, 12.4, 1, 19.6, 4.4);
  net(2, 2, 15.5, 1, 26.3, 5.2);
  for (const y of [16.4, 33])
    for (let i = 0; i < 4; i++)
      scSide(N, i, w => {
        N.mat(K.canvas, [0.1, 0.3, 0.34], 0.8);
        N.sheet(
          8,
          2,
          (u, v) => [lerp(-w, w, u), y + 1.1 * v * v + 0.1 - 0.5 * Math.sin(v * PI), 0.4 + v * 2.7, 0.75, 0.15],
          (u, v) => [u * w * 2, v * 3],
        );
        N.sway(0);
        scSide(g, i, () => {
          scZinc(g, 0.7);
          for (let k = 0; k <= 6; k++) {
            const x = lerp(-w, w, k / 6);
            g.tube(
              [
                [x, y - 0.2, 0.1],
                [x, y + 1.2, 3.1],
              ],
              0.04,
              3,
            );
          }
        });
      });
  for (const [i, y] of [
    [0, 27.2],
    [2, 28.6],
    [1, 27.2],
  ]) {
    const [a, w, d] = SCSIDE[i],
      X = T.x + Math.sin(a) * (d + 1.0),
      Z = T.z + Math.cos(a) * (d + 1.0),
      q = P.w(X, Z);
    scFace(S, q[0], y + CURB, q[1], a + P.yaw, 9.6, 2.4, 'name', { lamps: 0, glow: 0.5 });
    g.push();
    g.sub(X, y, Z, a);
    scBlue(g);
    g.box(-9.7, -0.1, -0.14, 9.7, 2.5, -0.02, 'f');
    g.pop();
  }
  /* the raft of the second tower with its columns begun */ {
    const x0 = -43,
      x1 = -14,
      z0 = -73,
      z1 = -46;
    scConc(g, 0.95);
    g.box(x0, 0, z0, x1, 0.55, z1, 'd');
    scConc(g, 0.86);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++) {
        const h = hash(i * 7 + j * 3.1) < 0.45 ? 3.1 : 0.7;
        g.box(x0 + 2 + i * 5 - 0.3, 0.55, z0 + 2 + j * 5.75 - 0.3, x0 + 2 + i * 5 + 0.3, 0.55 + h, z0 + 2 + j * 5.75 + 0.3, 'd');
      }
  }
  /* fence along the road: blue tin (scTin, 09k) with printed panels on it, the gate 09i leaves open for lorries (its leaf moves: 16k) */
  scTin(g, SCB.x0, SCB.own[0] - 0.3);
  scTin(g, 14.4, 18.7);
  scTin(g, 20.9, 22.6);
  [
    [-50.2, 'f0'],
    [-42.6, 'f1'],
    [-35.0, 'f3'],
    [-27.4, 'f2'],
    [-19.8, 'f0'],
  ].forEach(([x, c]) => {
    const q = P.w(x, -0.318);
    scFace(S, q[0], 0.26 + CURB, q[1], P.yaw, 2.42, 2.2, c, { lamps: 0, glow: 0.2 });
    scBlue(g);
    g.box(x - 2.46, 0.22, -0.345, x + 2.46, 0.26, -0.31);
    g.box(x - 2.46, 2.46, -0.345, x + 2.46, 2.5, -0.31);
  });
  /* back fence with a gap that somebody has bent open */ g.mat(K.paint, [0.08, 0.3, 0.56], 0.55, 0.2);
  {
    const [w0, w1] = SCB.way;
    for (const [a, b] of [
      [SCB.x0 + 0.3, w0 + 0.4],
      [w0 + 2.6, SCB.x1 - 0.3],
    ]) {
      g.quad([a, 0, SCB.z0 + 0.5], [b, 0, SCB.z0 + 0.5], [b, 2.4, SCB.z0 + 0.5], [a, 2.4, SCB.z0 + 0.5]);
      g.quad([b, 0, SCB.z0 + 0.46], [a, 0, SCB.z0 + 0.46], [a, 2.4, SCB.z0 + 0.46], [b, 2.4, SCB.z0 + 0.46]);
    }
    g.push();
    g.sub(w0 + 2.6, 0, SCB.z0 + 0.5, 0.5);
    g.quad([-1.5, 0.1, 0], [0, 0, 0], [0, 2.4, 0], [-1.1, 2.3, -0.35]);
    g.quad([0, 0, -0.03], [-1.5, 0.1, -0.03], [-1.1, 2.3, -0.38], [0, 2.4, -0.03]);
    g.pop();
  }
  /* site office: six steel boxes on top of each other; sheds of the workers; silos; the glass hall */
  for (const [x, y, z, w, c] of [
    [43, 0, -26, 6, [0.07, 0.25, 0.5]],
    [36.8, 0, -26, 6, [0.62, 0.64, 0.65]],
    [30.6, 0, -26, 6, [0.07, 0.25, 0.5]],
    [43, 2.65, -26, 6, [0.62, 0.64, 0.65]],
    [36.8, 2.65, -26, 6, [0.07, 0.25, 0.5]],
  ]) {
    g.mat(K.plain, c, 0.5, 0.1);
    g.box(x - w / 2, y + 0.12, z - 1.22, x + w / 2, y + 2.6, z + 1.22);
    g.mat(K.plain, 0x101417, 0.3);
    g.quad([x - 1.9, y + 1.0, z + 1.23], [x - 0.4, y + 1.0, z + 1.23], [x - 0.4, y + 2.0, z + 1.23], [x - 1.9, y + 2.0, z + 1.23]);
  }
  g.mat(K.brick, 0xf0e2d4, 0.8);
  g.box(-52.6, 0, -89.5, -30, 2.3, -84.5, 't');
  g.mat(K.corrugated, 0xaab0b0, 0.6, 0.35);
  g.quad([-53.2, 2.3, -84], [-29.4, 2.3, -84], [-29.4, 3.0, -90.2], [-53.2, 3.0, -90.2]);
  for (const x of [-13, -9]) {
    g.mat(K.plain, 0xdde2e1, 0.45, 0.2);
    g.lathe(
      x,
      -34,
      [
        [0.3, 2.6],
        [1.45, 4.6],
        [1.45, 6.2],
        [1.5, 6.25],
        [1.5, 6.4],
        [1.45, 6.45],
        [1.45, 8.0],
        [1.5, 8.05],
        [1.5, 8.2],
        [1.45, 8.25],
        [1.45, 9.8],
        [1.5, 9.85],
        [1.5, 10.0],
        [1.45, 10.05],
        [1.45, 11.4],
        [0.9, 12.2],
        [0.02, 12.4],
      ],
      16,
    );
    scZinc(g, 0.8);
    for (const [a, b] of [
      [-1.1, -1.1],
      [1.1, -1.1],
      [-1.1, 1.1],
      [1.1, 1.1],
    ])
      g.box(x + a - 0.09, 0, -34 + b - 0.09, x + a + 0.09, 5, -34 + b + 0.09, 'd');
  }
  {
    const X = SCX,
      x0 = X.x - X.hw,
      x1 = X.x + X.hw,
      z0 = X.z - X.hd,
      z1 = X.z + X.hd;
    g.mat(K.stone, 0xe9e2d2, 0.4);
    g.box(x0 - 0.7, 0, z0 - 0.4, x1 + 0.7, X.y, z1 + 1.1, 'd');
    g.mat(K.plain, 0xf2f3f2, 0.4);
    g.box(x0 - 1.1, X.h, z0 - 0.7, x1 + 1.1, X.h + 0.42, z1 + 1.3);
    g.mat(K.plain, [0.8, 0.72, 0.6], 0.6);
    g.quad(
      [x0 - 1.0, X.h - 0.01, z0 - 0.6],
      [x1 + 1.0, X.h - 0.01, z0 - 0.6],
      [x1 + 1.0, X.h - 0.01, z1 + 1.2],
      [x0 - 1.0, X.h - 0.01, z1 + 1.2],
    );
    g.mat(K.plaster, 0xe9e6de, 0.5, 0, 0.05);
    g.box(x0, X.y, z0, x1, X.h, z0 + 0.2, 'td');
    const q = P.w(X.x + 3.4, z1 + 1.34);
    scFace(S, q[0], X.h - 0.55 + CURB, q[1], P.yaw, 7.2, 2.7, 'one', { lamps: 0, glow: 0.75 });
    scBlue(g);
    g.box(X.x + 3.4 - 7.3, X.h - 0.65, z1 + 1.06, X.x + 3.4 + 7.3, X.h + 2.25, z1 + 1.32, 'f');
  }
  scCraneMast(g);
  scBigFar(g, S);
  for (const q of SCH) scPole(g, S, q);
  scIsle(g, SCH[2][0], SCH[2][1]);
  g.at(P.x, CURB, P.z, P.yaw);
  /* boards of the gate and of the neighbours */ const board = (x, y, z, a, hw, h, c, o) => {
    const q = P.w(x, z);
    scFace(S, q[0], y + CURB, q[1], a + P.yaw, hw, h, c, Object.assign({ lamps: 0, glow: 0.3 }, o));
  };
  board(7.4, 4.35, 0.02, 0, 4.4, 1.24, 'gate', { glow: 0.5 });
  board(7.4, 4.35, -0.3, PI, 4.4, 1.1, 'name');
  board(16.55, 0.7, -0.3, 0, 1.1, 1.36, 'safe');
  /* a small gate for people who come to the office */ board(19.8, 2.42, -0.24, 0, 1.12, 0.36, 'office', { glow: 0.5 });
  board(-4.4, 5.15, 1.42, 0, 5.4, 1.25, 'live', { glow: 0.35 });
  board(59.2, 8.3, 1.3, 0, 5.2, 1.2, 'lift', { glow: 0.3 });
  /* the neighbours use the firm's own fence for what they think of it */ board(-12.0, 0.52, -0.25, 0, 0.92, 1.84, 'no');
  board(-14.1, 0.56, -0.25, 0, 0.92, 1.84, 'yes');
  board(-1.2, 3.0, 0.34, 0, 0.42, 0.36, 'nine');
  /* pictures in the hall: four panels and the bright wall behind the stage */ {
    const z = SCX.z - SCX.hd + 0.3;
    ['p0', 'p1', 'p2', 'p3'].forEach((c, i) => board(25.0 + i * 2.75, 0.75, z, 0, 1.18, 2.36, c, { glow: 0.42 }));
    board(44.6, 0.95, z + 0.06, 0, 3.8, 3.325, 'big', { glow: 0.9 });
  }
  const add = (geo, mat, n, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = o.cast !== false;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.userData.lm = 'surya far ' + n;
    onceOnGPU(geo);
    scene.add(m);
    SCS.far.push(m);
    return m;
  };
  add(g.geo(), MAT.kit, 'site');
  add(N.geo(), MAT.kit2, 'nets');
  add(S.geo(), SCW.print, 'prints', { cast: false });
}

/* ---------- the crane: a mast that stands, and everything above the ring that turns with the wind and the work ---------- */
const SCJ = []; /* where its lamps hang, in the frame of the jib */
function scCraneGeo() {
  const g = new GB(9000),
    y = c => g.mat(K.paint, c, 0.5, 0.15),
    tie = (a, b, r = 0.045, s = 4) => g.tube([a, b], r, s);
  y(0xe0a01c);
  const J = SCK.jib,
    B = SCK.back;
  /* slewing ring, cab, tower head */ g.mat(K.metal, 0x3a4246, 0.5, 0.5);
  g.lathe(
    0,
    0,
    [
      [1.25, 0],
      [1.25, 0.5],
      [1.05, 0.5],
      [1.05, 0.9],
    ],
    16,
  );
  y(0xe0a01c);
  g.box(-0.95, 0.9, -0.95, 0.95, 1.5, 0.95);
  for (const [a, b] of [
    [-0.8, -0.8],
    [0.8, -0.8],
    [-0.8, 0.8],
    [0.8, 0.8],
  ])
    tie([a, 1.5, b], [a * 0.16, 9.2, b * 0.16], 0.08, 5);
  for (const h of [3.2, 5.2, 7.2]) {
    const k = lerp(0.8, 0.13, (h - 1.5) / 7.7);
    g.box(-k, h - 0.04, -k, k, h + 0.04, k);
  }
  g.push();
  g.sub(1.75, 0.2, 0.95, 0);
  y(0xf2efe4);
  g.box(-0.75, 0, -0.85, 0.75, 2.0, 1.0);
  g.mat(K.plain, 0x0c1114, 0.1, 0.3);
  g.box(-0.77, 0.75, -0.5, 0.77, 1.75, 1.02, 'td');
  g.pop();
  /* jib: three chords, zigzags; the counter jib with its weights */ y(0xe0a01c);
  const h0 = 1.55,
    h1 = 2.85,
    w = 0.62,
    n = 22;
  for (const s of [-1, 1]) g.box(s * w - 0.07, h0, 1, s * w + 0.07, h0 + 0.14, J, '');
  g.box(-0.08, h1, 1, 0.08, h1 + 0.16, J - 1.2);
  for (let i = 0; i < n; i++) {
    const a = lerp(1, J - 1.2, i / n),
      b = lerp(1, J - 1.2, (i + 1) / n),
      m = (a + b) / 2;
    for (const s of [-1, 1]) {
      tie([s * w, h0 + 0.07, a], [0, h1 + 0.08, m]);
      tie([0, h1 + 0.08, m], [s * w, h0 + 0.07, b]);
    }
    tie([-w, h0 + 0.07, a], [w, h0 + 0.07, i & 1 ? a : b], 0.035, 3);
  }
  g.box(-w, h0 - 0.05, J - 0.1, w, h0 + 0.3, J + 0.1);
  for (const s of [-1, 1]) g.box(s * 0.8 - 0.1, h0, -B, s * 0.8 + 0.1, h0 + 0.32, -1);
  g.mat(K.galv, [0.4, 0.41, 0.42], 0.6, 0.4);
  g.box(-0.75, h0 + 0.28, -B, 0.75, h0 + 0.33, -1);
  scConc(g, 0.9);
  for (let i = 0; i < 5; i++) g.box(-1.0, h0 - 2.1, -B + 0.3 + i * 0.62, 1.0, h0 + 0.8, -B + 0.84 + i * 0.62);
  y(0x9a2f22);
  g.box(-0.6, h0 + 0.33, -B + 4.4, 0.6, h0 + 1.5, -B + 6.4);
  g.mat(K.cable, 0x2a2d30, 0.5, 0.5);
  for (const z of [J * 0.42, J * 0.8]) for (const s of [-0.12, 0.12]) tie([s, 9.2, 0], [s, h1 + 0.15, z], 0.032, 4);
  for (const s of [-0.7, 0.7]) tie([s * 0.2, 9.2, 0], [s, h0 + 0.3, -B + 1.2], 0.04, 4);
  /* rail of the walk on the counter jib */ scZinc(g, 0.7);
  for (const s of [-1, 1]) {
    tie([s * 0.82, h0 + 1.3, -B], [s * 0.82, h0 + 1.3, -1.2], 0.022, 3);
    for (let z = -B; z < -1; z += 1.6) tie([s * 0.82, h0 + 0.3, z], [s * 0.82, h0 + 1.3, z], 0.02, 3);
  }
  scLite(g, 0.95, 0xfff4e0);
  g.box(-0.3, h0 - 0.1, 6.9, 0.3, h0 + 0.02, 7.3);
  g.box(-0.3, h0 - 0.1, J * 0.6, 0.3, h0 + 0.02, J * 0.6 + 0.4);
  SCJ.push(
    [0, 9.5, 0, 1.6, 2.3, 0.1, 0.06],
    [0, h1 + 0.5, J - 1, 1.5, 2.3, 0.1, 0.06],
    [0, h0 + 1.8, -B, 1.1, 2.0, 0.1, 0.06],
    [0, h0 - 0.2, 7.1, 1.9, 1.1, 1.0, 0.8],
    [0, h0 - 0.2, J * 0.6 + 0.2, 1.9, 1.1, 1.0, 0.8],
  );
  /* somebody has hung lights along the jib */ for (let z = 3; z < J - 1; z += 2.4) SCJ.push([0, h1 + 0.3, z, 0.5, 1.3, 0.75, 0.22]);
  return g.geo();
}
function scCraneMast(g, x = SCK.x, z = SCK.z, h = SCK.h) {
  const w = 0.85;
  g.push();
  g.sub(x, 0, z, 0);
  scConc(g, 0.92);
  g.box(-3, 0, -3, 3, 0.9, 3, 'd');
  g.mat(K.paint, 0xe0a01c, 0.5, 0.15);
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(a * w - 0.09, 0.9, b * w - 0.09, a * w + 0.09, h, b * w + 0.09, 'd');
  const n = Math.round((h - 0.9) / 1.9);
  for (let i = 0; i < n; i++) {
    const y0 = lerp(0.9, h, i / n),
      y1 = lerp(0.9, h, (i + 1) / n),
      s = i & 1 ? 1 : -1;
    for (const d of [-1, 1]) {
      g.tube(
        [
          [-w * s, y0, d * w],
          [w * s, y1, d * w],
        ],
        0.042,
        3,
      );
      g.tube(
        [
          [d * w, y0, w * s],
          [d * w, y1, -w * s],
        ],
        0.042,
        3,
      );
    }
    if (i % 3 === 0) g.box(-w - 0.04, y0 - 0.04, -w - 0.04, w + 0.04, y0 + 0.04, w + 0.04);
  }
  /* tied back to the frame twice */ if (x === SCK.x)
    for (const y of [19.6, 39.4]) {
      g.box(-w - 0.2, y - 0.1, -w - 0.2, w + 0.2, y + 0.1, w + 0.2);
      for (const e of [-5.5, 5.5])
        g.tube(
          [
            [w, y, 0],
            [SCT.x - 15.4 - x, y, e],
          ],
          0.09,
          5,
        );
    }
  g.pop();
}
/* the block on its rope, with what hangs on it: made once, moved by 16k */
function scHookGeo() {
  const g = new GB(1500);
  g.mat(K.paint, 0xe0a01c, 0.5, 0.2);
  g.box(-0.24, 0, -0.16, 0.24, 0.62, 0.16);
  g.mat(K.metal, 0x2a2d30, 0.5, 0.6);
  g.lathe(
    0,
    0,
    [
      [0.05, -0.5],
      [0.05, 0],
    ],
    6,
  );
  g.tube(
    [
      [0, -0.5, 0],
      [0.16, -0.72, 0],
      [0, -0.92, 0],
      [-0.17, -0.76, 0],
    ],
    0.05,
    5,
  );
  g.mat(K.cable, 0x2a2d30, 0.5, 0.5);
  for (const s of [-1, 1])
    g.tube(
      [
        [0, -0.85, 0],
        [s * 2.6, -3.0, 0],
      ],
      0.022,
      4,
    );
  scRust(g, 1.05);
  const R = RNG(12);
  for (let i = 0; i < 16; i++) {
    const a = R() * TAU,
      d = Math.sqrt(R()) * 0.2;
    g.tube(
      [
        [-4.4 + R.r(-0.2, 0.2), -3.1 + Math.sin(a) * d, Math.cos(a) * d],
        [0, -3.18 + Math.sin(a) * d, Math.cos(a) * d],
        [4.4 + R.r(-0.2, 0.2), -3.1 + Math.sin(a) * d, Math.cos(a) * d],
      ],
      0.022,
      4,
    );
  }
  g.mat(K.rope, 0xd8c08a, 0.8);
  for (const s of [-2.6, 2.6])
    g.tube(
      Array.from({ length: 9 }, (_, i) => [s, -3.12 + Math.sin((i / 8) * TAU) * 0.25, Math.cos((i / 8) * TAU) * 0.25]),
      0.02,
      4,
    );
  return g.geo();
}

/* ============================================================ near: made in slices when you come within a quarter of a kilometre ============================================================ */
/* the marks of rooms on a wall that was once inside: a floor line for every storey, each room in its own colour, tiles where a kitchen was, a flight of stairs that leads nowhere. x along the wall, y up, +z out of it */
const SCPAST = [
  [0.62, 0.78, 0.8],
  [0.78, 0.84, 0.62],
  [0.9, 0.72, 0.66],
  [0.92, 0.84, 0.58],
  [0.66, 0.7, 0.84],
  [0.86, 0.86, 0.82],
  [0.72, 0.84, 0.76],
];
function scGhost(g, w, Y, top, R) {
  const patch_ = (x0, y0, x1, y1, z, m, j = 0.16) => {
    const nx = 6,
      ny = 5,
      b = g.v;
    m();
    const c = g.col.slice();
    for (let i = 0; i <= ny; i++)
      for (let k = 0; k <= nx; k++) {
        const e = k === 0 || k === nx || i === 0 || i === ny ? j : 0,
          x = lerp(x0, x1, k / nx) + R.r(-e, e),
          y = Math.max(0.02, lerp(y0, y1, i / ny) + R.r(-e, e)),
          d = 0.74 + 0.3 * scNoise(x * 3 + z * 90, y * 3 + w);
        g.col = [c[0] * d, c[1] * d, c[2] * d];
        g.vert(x, y, z, 0, 0, 1, x, y);
      }
    for (let i = 0; i < ny; i++)
      for (let k = 0; k < nx; k++) {
        const a = b + i * (nx + 1) + k;
        g.tri(a, a + 1, a + nx + 2);
        g.tri(a, a + nx + 2, a + nx + 1);
      }
    g.col = c;
  };
  g.mat(K.brick, [0.9, 0.8, 0.72], 0.85);
  g.quad([0, 0, 0.05], [w, 0, 0.05], [w, top, 0.05], [0, top, 0.05]);
  g.mat(K.concrete, 0xcfc6b4, 0.7);
  g.box(-0.02, top, -0.12, w + 0.02, top + 0.12, 0.14, 'd');
  const kit = 1 + R.i(0, Math.max(0, Y.length - 2)),
    st = w > 9 ? w * 0.62 : 0;
  Y.forEach((y, f) => {
    const y1 = (Y[f + 1] ?? top) - 0.18,
      n = w > 9 ? 3 : 2;
    let x = 0.25;
    for (let i = 0; i < n; i++) {
      const x1 = i === n - 1 ? w - 0.25 : x + ((w - 0.5) / n) * R.r(0.85, 1.15),
        c = SCPAST[(f * 3 + i * 2 + R.i(0, 1)) % 7];
      patch_(x, y + 0.14, x1 - 0.16, y1 - R.r(0, 0.3), 0.062 + i * 0.003, () => g.mat(K.plaster, c, 0.8));
      /* a dado in a darker colour, or tiles */ if (R() < 0.55)
        patch_(
          x + 0.04,
          y + 0.15,
          x1 - 0.2,
          y + 1.15,
          0.072,
          () =>
            f === kit && i === 1 ? g.mat(K.wtile, [0.86, 0.9, 0.92], 0.25) : g.mat(K.plaster, [c[0] * 0.62, c[1] * 0.66, c[2] * 0.7], 0.7),
          0.08,
        );
      /* what hung or was built in: a niche with a shelf, the pale place of a picture, a nail with a calendar */ const m =
          (x + x1) / 2 + R.r(-0.5, 0.5),
        q = R();
      if (q < 0.4) {
        g.mat(K.plaster, [c[0] * 0.42, c[1] * 0.42, c[2] * 0.42], 0.9);
        g.quad([m - 0.32, y + 1.35, 0.08], [m + 0.32, y + 1.35, 0.08], [m + 0.32, y + 2.0, 0.08], [m - 0.32, y + 2.0, 0.08]);
        g.mat(K.timber, 0x8a5a34, 0.6);
        g.box(m - 0.38, y + 1.31, 0.06, m + 0.38, y + 1.36, 0.2);
      } else if (q < 0.75) {
        g.mat(K.plaster, [Math.min(1, c[0] * 1.2), Math.min(1, c[1] * 1.2), Math.min(1, c[2] * 1.2)], 0.8);
        g.quad([m - 0.24, y + 1.5, 0.081], [m + 0.24, y + 1.5, 0.081], [m + 0.24, y + 2.1, 0.081], [m - 0.24, y + 2.1, 0.081]);
      }
      x = x1;
    }
    /* the broken edge of the floor, wire sticking out */ if (f) {
      let a = 0;
      g.mat(K.concrete, 0xb9b0a0, 0.8);
      while (a < w) {
        const b = Math.min(w, a + R.r(0.4, 1.3)),
          d = R.r(0.1, 0.34);
        g.box(a, y - 0.16, 0.04, b, y + R.r(-0.02, 0.04), d, 'b');
        a = b;
      }
      scRust(g);
      for (let i = 0; i < w * 1.6; i++) {
        const q = R.r(0.1, w - 0.1),
          l = R.r(0.2, 0.7);
        g.tube(
          [
            [q, y - 0.08, 0.1],
            [q + R.r(-0.05, 0.05), y - 0.08, 0.2 + l * 0.6],
            [q + R.r(-0.2, 0.2), y - 0.08 - l * R.r(0, 0.7), 0.25 + l],
          ],
          0.008,
          3,
        );
      }
    }
  });
  if (st)
    for (let f = 0; f + 1 < Y.length; f++) {
      const y0 = Y[f],
        h = Y[f + 1] - y0,
        n = Math.round(h / 0.19),
        dir = f & 1 ? -1 : 1;
      g.mat(K.plaster, [0.5, 0.46, 0.42], 0.85);
      for (let i = 0; i < n; i++) {
        const x = st + dir * (i / n - 0.5) * 2.9;
        g.quad(
          [x, y0 + (i / n) * h - 0.16, 0.085],
          [x + 0.27, y0 + (i / n) * h - 0.16, 0.085],
          [x + 0.27, y0 + ((i + 1) / n) * h, 0.085],
          [x, y0 + ((i + 1) / n) * h, 0.085],
        );
      }
    }
  /* soot of a hundred years over the stove, a run of rain from the top */ g.mat(K.plaster, [0.16, 0.14, 0.13], 0.95);
  {
    const x = w * 0.42,
      y = Y[kit] ?? 0;
    patch_(x - 0.5, y + 1.2, x + 0.5, y + 2.6, 0.088, () => g.mat(K.plaster, [0.2, 0.18, 0.17], 0.95), 0.22);
  }
}
/* a drum on its side, a heap, a stack */
const scHeap = (g, x, z, r, h, lay, col, R, sq = 1) => {
  const b = g.v;
  g.mat(lay, col, 0.92);
  const n = 14,
    m = 5;
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        u = j / m,
        k = r * (1 - u) * (1 + 0.13 * Math.sin(a * 3 + x) + 0.08 * Math.sin(a * 7 + z)),
        y = h * (1 - Math.pow(1 - u, 1.35)) + (j && j < m ? R.r(-0.05, 0.05) : 0);
      g.vert(
        x + Math.sin(a) * k,
        y,
        z + Math.cos(a) * k * sq,
        Math.sin(a) * 0.62,
        0.78,
        Math.cos(a) * 0.62,
        Math.sin(a) * k,
        Math.cos(a) * k,
      );
    }
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const a = b + j * (n + 1) + i,
        c = a + n + 1;
      g.tri(a, a + 1, c + 1);
      g.tri(a, c + 1, c);
    }
};
const scBags = (g, x, z, a, nx, ny, R) => {
  g.push();
  g.sub(x, 0, z, a);
  g.mat(K.timber, 0xb89a70, 0.7);
  g.box(-nx * 0.24 - 0.1, 0, -0.5, nx * 0.24 + 0.1, 0.12, 0.5);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++)
      for (const s of [-1, 1]) {
        if (j === ny - 1 && R() < 0.4) continue;
        const X = (i - (nx - 1) / 2) * 0.47 + R.r(-0.02, 0.02),
          Y = 0.12 + j * 0.145,
          Z = s * 0.24 + R.r(-0.02, 0.02);
        g.mat(K.jute, [0.7 + R.r(-0.05, 0.05), 0.69, 0.64], 0.8);
        g.sheet(
          4,
          2,
          (u, v) => [
            X - 0.22 + u * 0.44,
            Y + 0.145 * Math.sin(PI * (0.12 + 0.76 * u)) * (0.55 + 0.45 * Math.sin(PI * (0.15 + 0.7 * v))),
            Z - 0.23 + v * 0.46,
          ],
          (u, v) => [u * 0.44, v * 0.46],
        );
        g.box(X - 0.21, Y, Z - 0.22, X + 0.21, Y + 0.08, Z + 0.22, 'td');
      }
  g.pop();
};
const scBars = (g, x, z, a, l, n, R, r = 0.014) => {
  g.push();
  g.sub(x, 0, z, a);
  g.mat(K.timber, 0x9a7a54, 0.7);
  for (const q of [-0.36, 0, 0.36]) g.box(q * l - 0.06, 0, -0.55, q * l + 0.06, 0.12, 0.55);
  scRust(g, 1.05);
  for (let i = 0; i < n; i++) {
    const c = R.r(-0.46, 0.46),
      y = 0.14 + Math.abs(R.r(0, 0.16)) * (1 - Math.abs(c));
    g.tube(
      [
        [-l / 2 + R.r(-0.2, 0.2), y, c],
        [0, y - 0.01, c + R.r(-0.02, 0.02)],
        [l / 2 + R.r(-0.2, 0.2), y, c],
      ],
      r,
      4,
    );
  }
  g.pop();
};
const scWheel = (g, x, y, z, r, w) => {
  /* axis along x */ g.push();
  g.sub(x, y, z, PI / 2);
  const m = new THREE.Matrix4().makeRotationX(PI / 2);
  m.premultiply(new THREE.Matrix4().makeTranslation(0, 0, 0));
  g.pop();
  g.mat(K.rubber, 0x1a1a1b, 0.85);
  const n = 18,
    b = g.v,
    P = [
      [-w / 2, r * 0.62],
      [-w / 2, r * 0.94],
      [-w * 0.34, r],
      [w * 0.34, r],
      [w / 2, r * 0.94],
      [w / 2, r * 0.62],
    ];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU,
      c = Math.cos(a),
      s = Math.sin(a);
    P.forEach(([q, k], j) => {
      const e = j < 2 ? -0.8 : j > 3 ? 0.8 : 0,
        f = Math.sqrt(1 - e * e);
      g.vert(x + q, y + c * k, z + s * k, e, c * f, s * f, (i / n) * TAU * r, q + k);
    });
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 5; j++) {
      const a = b + i * 6 + j,
        c = a + 6;
      g.tri(a, a + 1, c + 1);
      g.tri(a, c + 1, c);
    }
  g.mat(K.paint, 0xd8d6cc, 0.5, 0.2);
  for (const s of [-1, 1]) {
    const c = g.vert(x + s * w * 0.3, y, z, s, 0, 0, 0, 0),
      o = g.v;
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * TAU;
      g.vert(x + s * w * 0.44, y + Math.cos(a) * r * 0.63, z + Math.sin(a) * r * 0.63, s, 0, 0, Math.cos(a) * r, Math.sin(a) * r);
    }
    for (let i = 0; i < 12; i++) s > 0 ? g.tri(c, o + i, o + i + 1) : g.tri(c, o + i + 1, o + i);
  }
};
/* digger with a loading shovel in front and an arm behind; +z forward */
function scDigger(g) {
  const Y = () => g.mat(K.paint, 0xe2a516, 0.45, 0.15),
    D = () => g.mat(K.metal, 0x24282a, 0.5, 0.5);
  for (const s of [-1, 1]) {
    scWheel(g, s * 0.92, 0.78, -0.95, 0.78, 0.46);
    scWheel(g, s * 0.86, 0.5, 1.35, 0.5, 0.34);
  }
  D();
  g.box(-0.42, 0.55, -1.9, 0.42, 0.95, 1.9);
  Y();
  g.extrude(
    [
      [-0.48, 0.95],
      [0.48, 0.95],
      [0.48, 1.55],
      [-0.48, 1.62],
    ],
    [],
    0.35,
    1.95,
    true,
  );
  D();
  for (let i = 0; i < 7; i++) g.box(-0.36, 1.0 + i * 0.075, 1.95, 0.36, 1.035 + i * 0.075, 1.985);
  /* cab */ Y();
  for (const x of [-0.72, 0.72]) for (const z of [-1.15, 0.3]) g.box(x - 0.05, 0.95, z - 0.05, x + 0.05, 2.62, z + 0.05, 'td');
  g.box(-0.84, 2.6, -1.3, 0.84, 2.72, 0.44);
  g.box(-0.76, 0.95, -1.2, 0.76, 1.4, 0.34, 't');
  g.mat(K.plain, 0x0d1214, 0.08, 0.3);
  g.box(-0.71, 1.4, -1.14, 0.71, 2.6, 0.28, 'td');
  g.mat(K.rubber, 0x1c1c1e, 0.8);
  g.box(-0.25, 1.4, -0.7, 0.25, 1.55, -0.2);
  g.box(-0.25, 1.5, -0.75, 0.25, 2.05, -0.65);
  /* shovel */ Y();
  for (const s of [-1, 1])
    g.tube(
      [
        [s * 0.62, 1.5, 0.3],
        [s * 0.62, 1.05, 1.9],
        [s * 0.62, 0.45, 2.45],
      ],
      0.075,
      5,
    );
  g.mat(K.paint, 0x8f8a80, 0.6, 0.4);
  g.sheet(
    6,
    5,
    (u, v) => {
      const a = lerp(-1.9, 0.55, v);
      return [(u - 0.5) * 2.1, 0.5 + Math.sin(a) * 0.42, 2.62 + 0.3 - Math.cos(a) * 0.46 + (v > 0.9 ? 0.12 : 0)];
    },
    (u, v) => [u * 2.1, v],
    { back: 1 },
  );
  /* arm: two beams, bucket, pistons */ Y();
  g.tube(
    [
      [0, 0.9, -1.95],
      [0, 2.4, -2.9],
      [0, 2.95, -3.8],
    ],
    0.14,
    6,
  );
  g.tube(
    [
      [0, 3.05, -3.6],
      [0, 1.6, -4.5],
      [0, 0.75, -4.75],
    ],
    0.11,
    6,
  );
  g.mat(K.metal, 0xb9bfc2, 0.25, 0.9);
  g.tube(
    [
      [0, 1.3, -2.3],
      [0, 2.4, -3.3],
    ],
    0.05,
    6,
  );
  g.tube(
    [
      [0, 2.75, -3.1],
      [0, 2.7, -4.0],
    ],
    0.045,
    6,
  );
  g.mat(K.paint, 0x6f6a60, 0.65, 0.4);
  g.sheet(
    3,
    5,
    (u, v) => {
      const a = lerp(-0.5, 2.4, v);
      return [(u - 0.5) * 0.62, 0.52 - Math.sin(a) * 0.34, -4.62 + Math.cos(a) * 0.34 - 0.12];
    },
    (u, v) => [u * 0.6, v],
    { back: 1 },
  );
  for (const s of [-1, 1]) {
    Y();
    g.box(s * 0.8 - 0.07, 0.3, -2.0, s * 0.8 + 0.07, 1.05, -1.8);
    D();
    g.box(s * 0.8 - 0.16, 0, -2.06, s * 0.8 + 0.16, 0.06, -1.74);
  }
}
/* lorry for wet concrete, 2.4 m wide, +z forward; the drum is a mesh of its own, so that 16k can turn it */
const SCDR = [0, 1.62, 1.05, -1.291];
function scMixer(g) {
  for (const z of [2.55, -1.15, -2.35])
    for (const s of [-1, 1]) {
      scWheel(g, s * 1.02, 0.52, z, 0.52, 0.3);
      if (z < 0) scWheel(g, s * 0.7, 0.52, z, 0.52, 0.28);
    }
  const dk = () => g.mat(K.metal, 0x2a2e30, 0.6, 0.5),
    wh = () => g.mat(K.paint, 0xeef0ec, 0.4, 0.1);
  dk();
  for (const s of [-0.42, 0.42]) g.box(s - 0.06, 0.74, -3.6, s + 0.06, 1.0, 3.3);
  g.box(-1.12, 0.34, 3.44, 1.12, 0.74, 3.6);
  for (const z of [-1.75])
    for (const s of [-1, 1]) {
      g.push();
      g.sub(s * 1.02, 0, z, 0);
      g.box(-0.18, 1.1, -1.35, 0.18, 1.14, 1.35);
      g.pop();
    }
  /* cab, drawn from the side */ g.push();
  g.sub(0, 0, 0, -PI / 2);
  wh();
  g.extrude(
    [
      [1.55, 0.72],
      [3.44, 0.72],
      [3.48, 1.7],
      [3.24, 2.74],
      [3.02, 2.84],
      [1.55, 2.84],
    ],
    [],
    -1.16,
    1.16,
    true,
  );
  g.mat(K.plain, 0x0c1114, 0.08, 0.3);
  for (const z of [-1.172, 1.172]) {
    const q = [
      [2.05, 1.75],
      [3.18, 1.75],
      [2.98, 2.58],
      [2.05, 2.58],
    ].map(p => [p[0], p[1], z]);
    g.quad(...(z > 0 ? q : q.reverse()));
  }
  g.pop();
  g.mat(K.plain, 0x0c1114, 0.08, 0.3);
  g.quad([-1.02, 1.78, 3.475], [1.02, 1.78, 3.475], [1.0, 2.62, 3.285], [-1.0, 2.62, 3.285]);
  g.mat(K.paint, 0xe08a1e, 0.45);
  g.box(-1.17, 1.3, 1.6, 1.17, 1.46, 3.485, 'bd');
  dk();
  g.box(-0.7, 0.86, 3.45, 0.7, 1.16, 3.5);
  for (const s of [-1, 1]) {
    scLite(g, 0.5);
    g.box(s * 0.92 - 0.16, 0.92, 3.46, s * 0.92 + 0.16, 1.12, 3.52);
    dk();
    g.tube(
      [
        [s * 1.14, 2.5, 3.1],
        [s * 1.42, 2.45, 3.2],
      ],
      0.02,
      4,
    );
    g.box(s * 1.42 - 0.06, 1.95, 3.16, s * 1.42 + 0.06, 2.45, 3.22);
  }
  g.mat(K.canvas, 0xf0a020, 0.7);
  for (let i = -4; i <= 4; i++) g.ball(i * 0.24, 2.9, 3.05, 0.07, 0.07, 6, 3, null, -0.9);
  /* cradle, hopper, chute, water, ladder */ wh();
  for (const s of [-1, 1]) {
    g.tube(
      [
        [s * 0.5, 1.0, 1.15],
        [s * 0.42, 1.9, 1.35],
      ],
      0.07,
      5,
    );
    g.tube(
      [
        [s * 0.8, 1.0, -2.7],
        [s * 0.55, 2.35, -2.55],
      ],
      0.08,
      5,
    );
    g.tube(
      [
        [s * 0.8, 1.0, -3.4],
        [s * 0.55, 2.35, -2.6],
      ],
      0.06,
      5,
    );
  }
  g.mat(K.paint, 0xe08a1e, 0.5, 0.1);
  g.lathe(
    0,
    -3.05,
    [
      [0.22, 2.55],
      [0.62, 3.35],
      [0.66, 3.35],
      [0.26, 2.5],
    ],
    12,
  );
  g.push();
  g.sub(0.25, 0, -3.3, 0.5);
  g.sheet(
    4,
    3,
    (u, v) => {
      const a = (u - 0.5) * PI;
      return [Math.sin(a) * 0.24, lerp(2.2, 0.95, v) - Math.cos(a) * 0.24, -v * 1.5];
    },
    (u, v) => [u, v],
    { back: 1 },
  );
  g.pop();
  wh();
  g.lathe(
    -0.95,
    1.1,
    [
      [0.01, 1.05],
      [0.26, 1.05],
      [0.26, 1.95],
      [0.01, 1.98],
    ],
    12,
  );
  scZinc(g, 0.8);
  for (const s of [0.75, 1.05])
    g.tube(
      [
        [s, 0.8, -3.62],
        [s, 2.9, -3.42],
      ],
      0.022,
      4,
    );
  for (let i = 0; i < 7; i++)
    g.tube(
      [
        [0.75, 1.0 + i * 0.28, -3.6 + i * 0.026],
        [1.05, 1.0 + i * 0.28, -3.6 + i * 0.026],
      ],
      0.016,
      3,
    );
}
function scDrumGeo() {
  const g = new GB(1200),
    P = [
      [0.3, 0],
      [0.62, 0.06],
      [1.02, 0.85],
      [1.16, 1.45],
      [1.1, 2.1],
      [0.78, 3.0],
      [0.5, 3.62],
      [0.46, 3.75],
    ],
    rad = y => {
      let i = 0;
      while (i < P.length - 2 && P[i + 1][1] < y) i++;
      return lerp(P[i][0], P[i + 1][0], sat((y - P[i][1]) / (P[i + 1][1] - P[i][1])));
    };
  g.mat(K.paint, 0xf2f1ea, 0.4, 0.1);
  g.lathe(0, 0, P, 22);
  g.mat(K.paint, 0xe08a1e, 0.45, 0.1);
  for (const o of [0, PI]) {
    const b = g.v,
      n = 34;
    for (let i = 0; i <= n; i++) {
      const y = lerp(0.35, 3.45, i / n),
        a = o + (i / n) * TAU * 1.35;
      for (const e of [-0.13, 0.13]) {
        const r = rad(y + e) + 0.012;
        g.vert(Math.sin(a) * r, y + e, Math.cos(a) * r, Math.sin(a), 0, Math.cos(a), i * 0.2, e);
      }
    }
    for (let i = 0; i < n; i++) {
      const q = b + i * 2;
      g.tri(q, q + 2, q + 3);
      g.tri(q, q + 3, q + 1);
    }
  }
  return g.geo();
}

/* where things stand: [x, z, turn] */
const SCP = {
  digger: [-30, -80, 2.2],
  mixer: [-1.5, -39.5, 2.75],
  masts: [
    [-50.5, -40],
    [19.6, -30.5],
    [50.6, -80],
  ],
  tables: [],
  guests: [],
};
function* scSiteFine(add) {
  const P = SCW.B,
    R = RNG(8181),
    mk = n => new GB(n).at(P.x, CURB, P.z, P.yaw),
    T = SCT,
    X = SCX;
  let g = mk(60000);
  const lamp = (x, y, z, r = 0.09) => {
    scLite(g, 0.85, 0xffe9c0);
    g.ball(x, y, z, r, r, 7, 4, null, -0.98);
  };
  /* ---- the walls of the three neighbours ---- */ const wall = (x, z, a, w, Y, top) => {
    g.push();
    g.sub(x, 0, z, a);
    scGhost(g, w, Y, top, R);
    g.pop();
  };
  const fl = (g0, h, n) => Array.from({ length: n }, (_, i) => (i ? g0 + (i - 1) * h : 0));
  wall(-53.55, 0, PI / 2, 13.4, fl(4.2, 3.7, 3), 11.9);
  yield 0;
  wall(-10.3, -11, -PI / 2, 11, fl(3.9, 3.1, 5), 16.9);
  wall(1.62, 0, PI / 2, 11, fl(3.9, 3.1, 5), 16.9);
  yield 0;
  wall(53.35, -11.6, -PI / 2, 11.6, fl(3.9, 3.1, 6), 20.0);
  /* the last house keeps itself upright with beams against the sky */ g.mat(K.timber, 0x9a7a54, 0.7);
  for (const [s, x] of [
    [-1, -10.4],
    [1, 1.7],
  ])
    for (const z of [-2.2, -8.6]) {
      g.tube(
        [
          [x + s * 3.4, 0, z],
          [x + s * 0.1, 6.4, z],
        ],
        0.13,
        6,
      );
      g.tube(
        [
          [x + s * 2.2, 0, z],
          [x + s * 0.1, 3.4, z],
        ],
        0.11,
        6,
      );
      g.box(x + s * 0.02 - 0.06, 2.8, z - 0.16, x + s * 0.02 + 0.06, 6.9, z + 0.16);
    }
  add(g, 'party walls');
  yield 0;
  g = mk(70000);
  /* ---- the frame: window ledges and frames below, half built walls, props and shuttering above, iron on top ---- */
  for (let i = 0; i < 4; i++) {
    scSide(g, i, w => {
      const nb = i & 1 ? 4 : 5,
        bw = (w * 2 - 0.8) / nb;
      for (let f = 0; f < 4; f++)
        for (let b = 0; b < nb; b++) {
          if (f === 0 && ((i === 0 && b === 2) || (i === 3 && b === 1))) continue;
          const m = -w + 0.4 + (b + 0.5) * bw,
            y = f * T.fh;
          scConc(g, 0.95);
          g.box(m - 1.35, y + 2.45, -0.34, m + 1.35, y + 2.62, 0.22);
          g.box(m - 1.2, y + 0.88, -0.34, m + 1.2, y + 0.95, -0.18);
          g.mat(K.timber, 0x7a5436, 0.6);
          for (const s of [-1.1, 0, 1.04]) g.box(m + s, y + 0.95, -0.36, m + s + 0.06, y + 2.45, -0.28);
          g.box(m - 1.1, y + 1.95, -0.36, m + 1.1, y + 2.0, -0.28);
        }
      /* rope and rags along open edges */ for (let f = 7; f < T.n; f++) {
        g.mat(K.rope, 0xe0c890, 0.8);
        for (const h of [0.55, 1.05])
          g.tube(
            Array.from({ length: 13 }, (_, k) => [lerp(-w, w, k / 12), f * T.fh + h - 0.07 * Math.sin((k / 12) * PI * nb) ** 2, 0.18]),
            0.013,
            3,
          );
        scZinc(g, 0.7);
        for (let k = 0; k <= nb * 2; k++)
          g.box(lerp(-w, w, k / nb / 2) - 0.02, f * T.fh, 0.16, lerp(-w, w, k / nb / 2) + 0.02, f * T.fh + 1.15, 0.2);
        g.mat(K.cotton, f & 1 ? 0xc23a2a : 0xf0f0ea, 0.8);
        for (let k = 0; k < nb * 3; k++) {
          const x = lerp(-w + 0.4, w - 0.4, (k + R()) / nb / 3);
          g.quad(
            [x, f * T.fh + 0.78, 0.2],
            [x + 0.1, f * T.fh + 0.8, 0.2],
            [x + 0.12, f * T.fh + 1.04, 0.2],
            [x + 0.02, f * T.fh + 1.04, 0.2],
          );
        }
      }
    });
    yield 0;
  }
  for (let f = 11; f < 14; f++) {
    const y = f * T.fh;
    scSteel(g, f & 1 ? 0xb8642a : 0x2f6f9f);
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 10; j++) {
        const x = T.x - 14 + i * 2.33 + R.r(-0.1, 0.1),
          z = T.z - 11 + j * 2.44 + R.r(-0.1, 0.1);
        if (Math.abs(x - T.x) < 4.4 && z - T.z > -4.4 && z - T.z < 3.4) continue;
        g.tube(
          [
            [x, y, z],
            [x, y + 1.7, z],
          ],
          0.035,
          5,
        );
        g.tube(
          [
            [x, y + 1.6, z],
            [x, y + 3.0, z],
          ],
          0.026,
          4,
        );
      }
    g.mat(K.timber, 0xc09a68, 0.7);
    for (let i = 0; i < 9; i++)
      g.box(T.x - 14.8, y + 2.94, T.z - 11.8 + i * 2.95 - 0.05, T.x + 14.8, y + 3.05, T.z - 11.8 + i * 2.95 + 0.05);
    yield 0;
  }
  {
    const y = T.top;
    /* form boards round the top deck, mats of iron, starters on every column, two shutters already up */ g.mat(K.timber, 0xb98a52, 0.7);
    for (let i = 0; i < 4; i++)
      scSide(g, i, w => {
        g.box(-w - 0.55, y - 0.3, 0.5, w + 0.55, y + 0.16, 0.56);
        for (let k = 0; k < 10; k++) g.box(lerp(-w, w, k / 9) - 0.05, y - 1.0, 0.56, lerp(-w, w, k / 9) + 0.05, y + 0.1, 0.66);
      });
    scRust(g);
    for (let i = 0; i < 34; i++) {
      const x = T.x - 14.8 + i * 0.9;
      g.tube(
        [
          [x, y + 0.06, T.z - 12],
          [x, y + 0.06, T.z + 12],
        ],
        0.012,
        3,
      );
    }
    for (let i = 0; i < 27; i++) {
      const z = T.z - 11.8 + i * 0.9;
      g.tube(
        [
          [T.x - 15, y + 0.085, z],
          [T.x + 15, y + 0.085, z],
        ],
        0.012,
        3,
      );
    }
    for (const [x, z] of scCols) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU + PI / 8,
          r = 0.28;
        g.tube(
          [
            [x + Math.sin(a) * r, y, z + Math.cos(a) * r],
            [x + Math.sin(a) * r * 1.06 + R.r(-0.05, 0.05), y + 1.5 + R.r(0, 0.3), z + Math.cos(a) * r * 1.06 + R.r(-0.05, 0.05)],
          ],
          0.014,
          3,
        );
      }
    }
    yield 0;
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [2, 0],
    ]) {
      const [x, z] = scCols[i * 5 + 1];
      g.mat(K.paint, 0x8a3a2a, 0.6, 0.3);
      g.box(x - 0.38, y + 0.05, z - 0.38, x + 0.38, y + 2.7, z + 0.38, 'd');
      scSteel(g);
      for (const h of [0.6, 1.4, 2.2]) g.box(x - 0.46, y + h, z - 0.46, x + 0.46, y + h + 0.08, z + 0.46);
    }
  }
  /* bulbs on a cable, one bay on two, the lamp over the stairs */ for (let f = 0; f < T.n; f++)
    for (const [x, z] of [
      [-9, 8],
      [7, 8],
      [-9, -8],
      [9, -7],
      [0, 5.4],
    ])
      if (hash(f * 7 + x) < 0.72) {
        lamp(T.x + x, f * T.fh + 2.65, T.z + z, 0.075);
        g.mat(K.cable, 0x18191a, 0.6);
        g.tube(
          [
            [T.x + x, f * T.fh + 2.7, T.z + z],
            [T.x + x, f * T.fh + 3.06, T.z + z],
          ],
          0.008,
          3,
        );
      }
  add(g, 'frame');
  yield 0;
  g = mk(60000);
  /* ---- scaffold of steel tubes along the street side and the side of the lane, planks, ladders ---- */
  for (const [i, y1, x0, x1] of [
    [0, 23.1, 5.5, 15.5],
    [1, 19.8, -12.5, -2.5],
  ]) {
    scSide(g, i, () => {
      const n = Math.round((x1 - x0) / 1.7),
        m = Math.round(y1 / 1.8);
      scZinc(g, 0.85);
      for (let k = 0; k <= n; k++)
        for (const z of [0.75, 1.75])
          g.tube(
            [
              [lerp(x0, x1, k / n), 0, z],
              [lerp(x0, x1, k / n), y1 + 1, z],
            ],
            0.026,
            5,
          );
      for (let q = 1; q <= m; q++) {
        for (const z of [0.75, 1.75])
          g.tube(
            [
              [x0 - 0.3, q * 1.8, z],
              [x1 + 0.3, q * 1.8, z],
            ],
            0.024,
            4,
          );
        for (let k = 0; k <= n; k += 1)
          g.tube(
            [
              [lerp(x0, x1, k / n), q * 1.8 - 0.05, 0.5],
              [lerp(x0, x1, k / n), q * 1.8 - 0.05, 1.95],
            ],
            0.022,
            4,
          );
      }
      for (let k = 0; k < n; k += 2)
        for (let q = 0; q < m; q += 2)
          g.tube(
            [
              [lerp(x0, x1, k / n), q * 1.8, 1.78],
              [lerp(x0, x1, (k + 1) / n), (q + 2) * 1.8, 1.78],
            ],
            0.022,
            4,
          );
      g.mat(K.timber, 0xb48a58, 0.75);
      for (let q = 1; q <= m; q++)
        for (let k = 0; k < 4; k++)
          if (R() < 0.82) g.box(x0 + R.r(-0.2, 0.4), q * 1.8, 0.8 + k * 0.23, x1 - R.r(-0.2, 0.4), q * 1.8 + 0.04, 1.0 + k * 0.23);
    });
    yield 0;
  }
  /* the hoist outside the lane side: mast with teeth; its cage is moved by 16k */ {
    const hx = T.x - 6,
      hz = T.z - 13.6;
    scSteel(g, 0x2f6f9f);
    for (const a of [-0.3, 0.3])
      for (const b of [-0.3, 0.3]) g.box(hx + a - 0.03, 0, hz + b - 0.03, hx + a + 0.03, T.top + 3, hz + b + 0.03, 'd');
    for (let i = 0; i < 33; i++) {
      const y = i * 1.5;
      g.tube(
        [
          [hx - 0.3, y, hz + 0.3],
          [hx + 0.3, y + 1.5, hz + 0.3],
        ],
        0.02,
        3,
      );
      g.tube(
        [
          [hx - 0.3, y, hz - 0.3],
          [hx - 0.3, y + 1.5, hz + 0.3],
        ],
        0.02,
        3,
      );
      g.tube(
        [
          [hx + 0.3, y, hz + 0.3],
          [hx + 0.3, y + 1.5, hz - 0.3],
        ],
        0.02,
        3,
      );
    }
    for (let f = 3; f < 14; f += 3)
      for (const s of [-0.3, 0.3])
        g.tube(
          [
            [hx + s, f * T.fh, hz + 0.3],
            [hx + s, f * T.fh, hz + 1.2],
          ],
          0.035,
          4,
        );
    scConc(g);
    g.box(hx - 1.4, 0, hz - 1.6, hx + 1.4, 0.22, hz + 0.7, 'd');
  }
  add(g, 'scaffold');
  yield 0;
  g = mk(60000);
  /* ---- the raft: iron cages, plates, a table saw under a sheet ---- */ {
    const x0 = -43,
      z0 = -73;
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++) {
        const x = x0 + 2 + i * 5,
          z = z0 + 2 + j * 5.75,
          h = hash(i * 7 + j * 3.1) < 0.45 ? 3.65 : 1.25;
        scRust(g);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU + PI / 8;
          g.tube(
            [
              [x + Math.sin(a) * 0.24, h, z + Math.cos(a) * 0.24],
              [x + Math.sin(a) * 0.27 + R.r(-0.1, 0.1), h + 1.4 + R.r(0, 0.5), z + Math.cos(a) * 0.27 + R.r(-0.1, 0.1)],
            ],
            0.014,
            3,
          );
        }
        if (h > 2)
          for (let k = 0; k < 3; k++)
            g.tube(
              Array.from({ length: 5 }, (_, q) => [
                x + Math.sin((q / 4) * TAU + 0.78) * 0.3,
                h + 0.25 + k * 0.3,
                z + Math.cos((q / 4) * TAU + 0.78) * 0.3,
              ]),
              0.008,
              3,
            );
      }
    for (let k = 0; k < 8; k++) {
      g.mat(K.timber, [0.72, 0.52, 0.32], 0.7);
      g.push();
      g.sub(-20 + R.r(-0.1, 0.1), 0.55 + k * 0.02, -50 + R.r(-0.1, 0.1), 0.1 + R.r(-0.05, 0.05));
      g.box(-1.2, 0, -0.6, 1.2, 0.018, 0.6, 'd');
      g.pop();
    }
  }
  /* ---- goods along the edges ---- */
  yield 0;
  scHeap(g, -20, -29, 3.6, 1.9, K.sand, [0.86, 0.7, 0.48], R, 0.8);
  scHeap(g, -27.5, -30, 3.2, 1.6, K.basalt, [1.2, 1.18, 1.14], R, 0.85);
  scHeap(g, 47, -44, 3.0, 1.3, K.brick, [0.9, 0.8, 0.72], R, 1);
  yield 0;
  scBars(g, -27, -42.2, 0, 10.4, 34, R);
  scBars(g, -27.2, -43.7, 0, 10.4, 26, R, 0.018);
  scBars(g, -47.4, -57, PI / 2, 9, 22, R, 0.018);
  yield 0;
  scBags(g, -30.5, -36.5, 0.1, 6, 7, R);
  yield 0;
  scBags(g, -30.4, -38.0, 0.08, 6, 5, R);
  yield 0;
  g.mat(K.tarp, 0x2f62a8, 0.6);
  g.sheet(
    6,
    5,
    (u, v) => [
      -32.2 + u * 3.5,
      1.25 + 0.1 * Math.sin(u * 9) - (v > 0.75 ? (v - 0.75) * 3.2 : 0) - (v < 0.12 ? (0.12 - v) * 5 : 0),
      -38.8 + v * 3.1,
      1,
      v > 0.9 ? 0.5 : 0,
    ],
    (u, v) => [u * 3.5, v * 3.1],
    { back: 1, cr: 0.3 },
  );
  g.sway(0);
  yield 0;
  for (const [x, z, a, n, h] of [
    [21, -44, 0.2, 5, 8],
    [26.4, -44.4, -0.1, 4, 10],
    [34, -44, 0.05, 6, 6],
    [-46, -30, 1.5, 5, 7],
  ]) {
    g.push();
    g.sub(x, 0, z, a);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < n; i++) {
        if (j === h - 1 && R() < 0.45) continue;
        g.mat(K.brick, [0.95 + R.r(-0.12, 0.06), 0.82 + R.r(-0.1, 0.05), 0.74], 0.8);
        g.box(
          -n * 0.25 + i * 0.5,
          j * 0.16,
          -0.5 + R.r(-0.02, 0.02),
          -n * 0.25 + i * 0.5 + 0.49,
          j * 0.16 + 0.155,
          0.5 + R.r(-0.02, 0.02),
          'd',
        );
      }
    g.pop();
    yield 0;
  }
  for (const [x, z, n] of [
    [-49, -45, 5],
    [16, -86, 4],
  ])
    for (let i = 0; i < n; i++) {
      scSteel(g, [0x2f62a8, 0xa83a2a, 0x3a6a4a][i % 3]);
      const a = i * 1.7,
        X0 = x + Math.cos(a) * 0.7 * (i ? 1 : 0),
        Z0 = z + Math.sin(a) * 0.7 * (i ? 1 : 0);
      g.lathe(
        X0,
        Z0,
        [
          [0.29, 0],
          [0.29, 0.28],
          [0.305, 0.29],
          [0.305, 0.31],
          [0.29, 0.32],
          [0.29, 0.58],
          [0.305, 0.59],
          [0.305, 0.61],
          [0.29, 0.62],
          [0.29, 0.88],
          [0.01, 0.86],
        ],
        14,
      );
    }
  for (const [x, z] of [
    [-42.5, -83.2],
    [-34, -83],
    [21, -27],
  ]) {
    g.mat(K.brick, 0xe8dccc, 0.8);
    g.box(x - 0.8, 0, z - 0.8, x + 0.8, 0.6, z + 0.8, 'd');
    g.mat(K.plastic, 0x15171a, 0.45);
    const L = [[0.72, 0.6]];
    for (let i = 0; i < 6; i++) L.push([0.75, 0.68 + i * 0.2], [0.7, 0.76 + i * 0.2]);
    L.push([0.72, 1.9], [0.28, 2.12], [0.28, 2.2], [0.01, 2.22]);
    g.lathe(x, z, L, 16);
  }
  add(g, 'goods');
  yield 0;
  g = mk(60000);
  {
    const [x, z, a] = SCP.digger;
    g.push();
    g.sub(x, 0.02, z, a);
    scDigger(g);
    g.pop();
  }
  yield 0;
  {
    const [x, z, a] = SCP.mixer;
    g.push();
    g.sub(x, 0.02, z, a);
    scMixer(g);
    g.pop();
  }
  yield 0;
  /* lamp masts on trailers, generator, chutes, sheds: doors, beds, a hearth, washing */
  for (const [x, z] of SCP.masts) {
    scSteel(g);
    g.box(x - 0.8, 0.35, z - 0.5, x + 0.8, 0.85, z + 0.5);
    for (const s of [-0.85, 0.85]) scWheel(g, x + s, 0.3, z, 0.3, 0.16);
    g.tube(
      [
        [x, 0.85, z],
        [x, 9.2, z],
      ],
      0.07,
      6,
      0.045,
    );
    g.tube(
      [
        [x - 1.1, 9.2, z],
        [x + 1.1, 9.2, z],
      ],
      0.04,
      4,
    );
    const a = Math.atan2(-8 - x, -50 - z);
    for (let i = 0; i < 4; i++) {
      g.push();
      g.sub(x - 0.9 + i * 0.6, 9.4, z, a);
      g.mat(K.metal, 0x23282c, 0.5, 0.4);
      g.box(-0.24, -0.18, -0.14, 0.24, 0.2, 0.05);
      scLite(g, 1);
      g.quad([-0.2, -0.14, 0.055], [0.2, -0.14, 0.055], [0.2, 0.16, 0.055], [-0.2, 0.16, 0.055]);
      g.pop();
    }
  }
  {
    /* the generator by the office, on a skid, with its cable and an oil stain */ g.push();
    g.sub(24.6, 0, -21.4, 0);
    scSteel(g, 0x2f7f5a);
    g.box(-1.1, 0.2, -0.7, 1.1, 1.7, 0.7);
    g.mat(K.metal, 0x1c2022, 0.6, 0.4);
    for (let i = 0; i < 7; i++) {
      g.box(1.1, 0.5 + i * 0.14, -0.5, 1.13, 0.57 + i * 0.14, 0.5);
      g.box(-0.9, 0.5 + i * 0.14, 0.7, 0.1, 0.57 + i * 0.14, 0.73);
    }
    for (const z of [-0.6, 0.6]) g.box(-1.3, 0.06, z - 0.07, 1.3, 0.2, z + 0.07);
    g.box(0.35, 1.0, 0.7, 0.95, 1.45, 0.73);
    g.tube(
      [
        [-0.6, 1.7, 0],
        [-0.6, 2.3, 0],
        [-0.8, 2.45, 0],
      ],
      0.06,
      6,
    );
    g.mat(K.cable, 0x18191a, 0.6);
    g.tube(
      [
        [1.0, 0.4, -0.3],
        [1.6, 0.06, -1.0],
        [3.4, 0.05, -2.2],
        [5.6, 0.05, -3.2],
      ],
      0.028,
      5,
    );
    g.mat(K.plain, [0.05, 0.045, 0.04], 0.3, 0.1);
    g.disc(0.3, 0.045, 1.1, 0.55, 12);
    g.pop();
  }
  for (const x of [18.78, 20.82]) {
    scBlue(g);
    g.box(x - 0.07, 0, -0.52, x + 0.07, 2.86, -0.26, 'd');
  }
  g.box(18.72, 2.8, -0.5, 20.88, 2.88, -0.26);
  {
    g.push();
    g.sub(20.75, 0, -0.5, 2.0);
    scBlue(g);
    g.box(-1.9, 0.1, -0.03, -0.02, 2.2, 0.03);
    g.mat(K.corrugated, 0x9fb0b4, 0.55, 0.3);
    g.box(-1.84, 0.16, -0.04, -0.08, 2.14, 0.04);
    g.pop();
  }
  for (let i = 0; i < 7; i++) {
    const x = -51 + i * 3.2;
    g.mat(K.timber, [0.3, 0.42, 0.4], 0.7);
    g.box(x - 0.42, 0.05, -84.48, x + 0.42, 1.95, -84.42, 'b');
    g.mat(K.plain, 0x14181a, 0.8);
    g.quad([x + 0.9, 1.0, -84.47], [x + 1.6, 1.0, -84.47], [x + 1.6, 1.7, -84.47], [x + 0.9, 1.7, -84.47]);
    g.mat(K.timber, 0x9a7a54, 0.7);
    g.box(x + 0.85, 0.95, -84.5, x + 1.65, 1.0, -84.38);
  }
  {
    const C = [0xc83a3a, 0xf0ead8, 0x2f6fa8, 0xe0a030, 0x3a8a5a, 0xd87aa0, 0xf0ead8];
    g.mat(K.rope, 0xd8c08a, 0.8);
    g.tube(
      Array.from({ length: 11 }, (_, i) => [-51 + i * 2, 2.25 - 0.16 * Math.sin((i / 10) * PI), -80.8]),
      0.01,
      3,
    );
    for (let i = 0; i < 9; i++) {
      const x = -50 + i * 2.1 + R.r(-0.3, 0.3),
        w = R.r(0.7, 1.3);
      g.mat(K.cotton, C[i % 7], 0.85);
      g.sheet(
        6,
        3,
        (u, v) => [x + u * w, 2.14 - 0.16 * Math.sin(((x + 51) / 20) * PI) - v * 1.05, -80.8 + 0.06 * Math.sin(u * 14 + i) * v, 1, v],
        (u, v) => [u * w, v],
        { back: 1, cr: 0.4 },
      );
      g.sway(0);
    }
  }
  g.mat(K.brick, 0xd8c8b8, 0.85);
  for (const s of [-0.3, 0.3]) g.box(-28.2 + s - 0.09, 0, -82.4, -28.2 + s + 0.09, 0.34, -81.8, 'd');
  g.box(-28.5, 0, -82.5, -27.9, 0.34, -82.36, 'd');
  g.mat(K.metal, 0x1a1a1b, 0.7, 0.4);
  g.lathe(
    -28.2,
    -82.1,
    [
      [0.05, 0.36],
      [0.24, 0.4],
      [0.3, 0.62],
      [0.32, 0.62],
      [0.3, 0.6],
      [0.02, 0.44],
    ],
    14,
  );
  scLite(g, 0.7, 0xff8a30);
  g.ball(-28.2, 0.1, -82.1, 0.16, 0.07, 7, 3, null, 0);
  yield 0;
  /* office boxes: doors, blinds, coolers, an outside stair, a flag of the firm */ for (const [x, y, z, w] of [
    [43, 0, -26, 6],
    [36.8, 0, -26, 6],
    [30.6, 0, -26, 6],
    [43, 2.65, -26, 6],
    [36.8, 2.65, -26, 6],
  ]) {
    g.mat(K.plain, 0xe4e7e6, 0.4, 0.1);
    g.box(x + 0.4, y + 0.14, z + 1.22, x + 1.35, y + 2.25, z + 1.26, 'b');
    for (const [a, b, c, d] of [
      [-1.98, 0.92, -0.32, 1.0],
      [-1.98, 2.0, -0.32, 2.08],
      [-1.98, 1.0, -1.9, 2.0],
      [-0.4, 1.0, -0.32, 2.0],
    ])
      g.box(x + a, y + b, z + 1.22, x + c, y + d, z + 1.27, 'b');
    if (hash(x + y) < 0.7) {
      scLite(g, 0.34, 0xffe6b8);
      g.quad(
        [x - 1.88, y + 1.02, z + 1.236],
        [x - 0.42, y + 1.02, z + 1.236],
        [x - 0.42, y + 1.98, z + 1.236],
        [x - 1.88, y + 1.98, z + 1.236],
      );
    }
    g.mat(K.plain, 0xf0f0ec, 0.5);
    g.box(x + 1.75, y + 1.5, z + 1.24, x + 2.6, y + 2.1, z + 1.56);
    g.mat(K.metal, 0x30363a, 0.6, 0.3);
    g.box(x + 1.86, y + 1.56, z + 1.565, x + 2.36, y + 2.04, z + 1.575);
  }
  {
    const x0 = 33.4,
      x1 = 46.2,
      y = 2.65,
      z0 = -24.76,
      z1 = -23.5;
    scZinc(g, 0.8);
    g.box(x0, y - 0.08, z0, x1, y, z1);
    for (let i = 0; i <= 8; i++) {
      const x = lerp(x0, x1, i / 8);
      g.tube(
        [
          [x, 0, z1 - 0.05],
          [x, y + 1.05, z1 - 0.05],
        ],
        0.03,
        5,
      );
    }
    for (const h of [0.55, 1.05])
      g.tube(
        [
          [x0, y + h, z1 - 0.05],
          [x1, y + h, z1 - 0.05],
        ],
        0.022,
        4,
      );
    for (let i = 0; i < 13; i++) g.box(x0 - 3.4 + i * 0.262, i * 0.204, z0 + 0.1, x0 - 3.1 + i * 0.262, i * 0.204 + 0.04, z1 - 0.1);
    for (const z of [z0 + 0.1, z1 - 0.1])
      g.tube(
        [
          [x0 - 3.4, 0.9, z],
          [x0, y + 0.95, z],
        ],
        0.022,
        4,
      );
  }
  add(g, 'machines and sheds');
  yield 0;
  g = mk(50000);
  /* ---- gate: guard's box, bar, a pit where wheels are washed, cones ---- */ {
    g.mat(K.plain, 0xe9edec, 0.45);
    g.box(12.0, 0.1, -2.7, 13.9, 2.5, -0.8);
    g.mat(K.plain, 0x10161a, 0.1, 0.3);
    g.box(11.98, 1.05, -2.3, 13.92, 2.0, -0.78, 'tdb');
    scBlue(g);
    g.box(11.8, 2.5, -2.9, 14.1, 2.62, -0.6);
    lamp(12.9, 2.36, -0.7, 0.1);
    scConc(g, 0.7);
    g.box(3.4, 0.02, -9.5, 11.2, 0.06, -5.5, 'd');
    g.mat(K.plain, [0.12, 0.15, 0.16], 0.06, 0.1);
    g.quad([3.9, 0.065, -5.8], [10.8, 0.065, -5.8], [10.8, 0.065, -9.2], [3.9, 0.065, -9.2]);
    for (const [x, z] of [
      [2.7, 0.9],
      [12.0, 0.9],
      [2.7, -4.6],
      [11.8, -4.6],
      [20.4, -19],
      [21.8, -19.6],
    ]) {
      g.mat(K.plastic, 0xe0581e, 0.5);
      g.box(x - 0.19, 0, z - 0.19, x + 0.19, 0.04, z + 0.19, 'd');
      g.lathe(
        x,
        z,
        [
          [0.15, 0.04],
          [0.03, 0.7],
          [0.001, 0.71],
        ],
        10,
      );
      g.mat(K.plastic, 0xf2f2ee, 0.4);
      g.lathe(
        x,
        z,
        [
          [0.112, 0.27],
          [0.082, 0.43],
        ],
        10,
      );
    }
    for (const x of [2.55, 11.9]) {
      scBlue(g);
      g.box(x - 0.16, 0, -0.55, x + 0.16, 6.0, -0.15, 'd');
      lamp(x, 6.12, -0.35, 0.13);
    }
    scBlue(g);
    g.box(2.4, 4.2, -0.42, 12.05, 4.32, -0.22);
    g.box(2.4, 5.6, -0.42, 12.05, 5.72, -0.22);
  }
  scBigFine(g);
  yield 0;
  add(g, 'gate and hoarding');
  g = mk(20000);
  yield 0;
  scWave(g, SCB.x0, SCB.own[0] - 0.3);
  yield 0;
  scWave(g, 14.4, 18.7);
  scWave(g, 20.9, 22.6);
  add(g, 'tin');
  yield 0;
  g = mk(60000);
  yield* scHall(g, add, R);
}
/* ---------- the hall: tomorrow on a table, today on a wall, chairs for those who want to ask something ---------- */
const SCTAB = { x: 31.0, z: -8.6, hw: 3.3, hd: 1.55, h: 0.84 },
  SCSTAGE = { x: 44.6, z: -14.9, hw: 4.3, hd: 1.25, h: 0.3 };
function* scHall(g, add, R) {
  const X = SCX,
    x0 = X.x - X.hw,
    x1 = X.x + X.hw,
    z0 = X.z - X.hd,
    z1 = X.z + X.hd,
    y = X.y,
    P = SCW.B,
    cl = new GB(400).at(P.x, CURB, P.z, P.yaw),
    wh = (c = 0xf4f4f1) => g.mat(K.plain, c, 0.38, 0.05);
  cl.mat(0, 0xffffff, 0.5);
  const D = [35.4, 40.6];
  /* steel posts, glass between them, the door that stands open all day */ const post = (x, z) => {
      wh();
      g.box(x - 0.06, y, z - 0.06, x + 0.06, X.h, z + 0.06, 'td');
    },
    pane = (a, b, c, d) => {
      cl.quad([a, y + 0.02, b], [c, y + 0.02, d], [c, X.h - 0.02, d], [a, X.h - 0.02, b]);
    };
  {
    const L = [];
    for (let i = 0; i <= 12; i++) L.push(lerp(x0, x1, i / 12));
    for (const x of L) if (x < D[0] - 0.3 || x > D[1] + 0.3) post(x, z1);
    post(D[0], z1);
    post(D[1], z1);
    pane(x0, z1, D[0], z1);
    pane(D[1], z1, x1, z1);
    for (let i = 0; i < 7; i++) for (const x of [x0, x1]) post(x, lerp(z0, z1, i / 6));
    pane(x0, z0, x0, z1);
    pane(x1, z1, x1, z0);
    wh();
    for (const [a, b, c, d] of [
      [x0, z1 - 0.05, D[0], z1 + 0.05],
      [D[1], z1 - 0.05, x1, z1 + 0.05],
    ]) {
      g.box(a, y, b, c, y + 0.1, d, 'd');
      g.box(a, 2.62, b, c, 2.7, d);
    }
    g.box(D[0], 2.86, z1 - 0.06, D[1], 2.96, z1 + 0.06);
    /* the two leaves pushed aside */ for (const x of [D[0] - 2.4, D[1] + 0.1]) {
      g.box(x, y + 0.06, z1 - 0.16, x + 2.3, y + 0.12, z1 - 0.1);
      g.box(x, 2.78, z1 - 0.16, x + 2.3, 2.84, z1 - 0.1);
      g.box(x, y, z1 - 0.16, x + 0.05, 2.84, z1 - 0.1, 'td');
      g.box(x + 2.25, y, z1 - 0.16, x + 2.3, 2.84, z1 - 0.1, 'td');
    }
  }
  yield 0;
  /* floor of pale stone, a blue carpet from the door to the table, strips of light under the boards */ g.mat(K.stone, 0xf1ece0, 0.22);
  g.quad([x0, y + 0.012, z1], [x1, y + 0.012, z1], [x1, y + 0.012, z0 + 0.2], [x0, y + 0.012, z0 + 0.2]);
  g.mat(K.towel, [0.05, 0.15, 0.3], 0.95);
  g.quad(
    [D[0] + 0.3, y + 0.025, z1 + 0.9],
    [D[1] - 0.3, y + 0.025, z1 + 0.9],
    [D[1] - 0.3, y + 0.025, -13.2],
    [D[0] + 0.3, y + 0.025, -13.2],
  );
  g.quad([26.4, y + 0.024, -5.8], [35.6, y + 0.024, -5.8], [35.6, y + 0.024, -11.4], [26.4, y + 0.024, -11.4]);
  for (let i = 0; i < 6; i++) {
    const z = lerp(z1 - 1.2, z0 + 1.6, i / 5);
    scLite(g, 0.4, 0xfff4e2);
    g.box(x0 + 1, X.h - 0.06, z - 0.05, x1 - 1, X.h - 0.02, z + 0.05, 't');
  }
  /* battens behind the pictures */ g.mat(K.plain, [0.42, 0.27, 0.15], 0.5);
  for (let i = 0; i < 52; i++) {
    const x = lerp(x0 + 0.3, 39.8, i / 51);
    g.box(x - 0.1, y, z0 + 0.2, x + 0.06, X.h - 0.1, z0 + 0.24, 'bd');
  }
  yield 0;
  {
    const T = SCTAB,
      h = y + T.h,
      bx = (x, z, w, d, a, b) => g.box(T.x + x - w / 2, h + a, T.z + z - d / 2, T.x + x + w / 2, h + b, T.z + z + d / 2, 'd'),
      r = RNG(41);
    wh();
    g.box(T.x - T.hw + 0.12, y, T.z - T.hd + 0.12, T.x + T.hw - 0.12, h - 0.1, T.z + T.hd - 0.12, 'td');
    scLite(g, 0.7, 0xffd890);
    g.box(T.x - T.hw + 0.06, y + 0.05, T.z - T.hd + 0.06, T.x + T.hw - 0.06, y + 0.08, T.z + T.hd - 0.06, 'td');
    wh(0x17324c);
    g.box(T.x - T.hw, h - 0.1, T.z - T.hd, T.x + T.hw, h, T.z + T.hd);
    /* the city around: grey, small, all alike; streets between */ wh([0.55, 0.55, 0.53]);
    g.quad(
      [T.x - T.hw + 0.06, h + 0.004, T.z + T.hd - 0.06],
      [T.x + T.hw - 0.06, h + 0.004, T.z + T.hd - 0.06],
      [T.x + T.hw - 0.06, h + 0.004, T.z - T.hd + 0.06],
      [T.x - T.hw + 0.06, h + 0.004, T.z - T.hd + 0.06],
    );
    for (let i = 0; i < 27; i++)
      for (let j = 0; j < 12; j++) {
        const x = -3.12 + i * 0.24,
          z = -1.36 + j * 0.247;
        if ((Math.abs(x) < 1.95 && Math.abs(z) < 1.05) || i % 7 === 3 || j % 5 === 2) continue;
        const k = r.r(0.62, 0.8);
        wh([k, k, k * 0.97]);
        bx(x, z, r.r(0.13, 0.2), r.r(0.13, 0.2), 0, r.r(0.05, 0.13));
      }
    yield 0;
    /* the park, the lake, paths; seven towers in the arc of the mark, lit from inside */ g.mat(K.veg, [0.36, 0.52, 0.26], 0.85);
    bx(0, 0, 3.8, 2.0, 0, 0.02);
    g.mat(K.plain, [0.25, 0.52, 0.6], 0.05, 0.2);
    g.disc(T.x + 0.3, h + 0.024, T.z + 0.45, 0.34, 18);
    wh([0.88, 0.83, 0.7]);
    for (const z of [-0.72, 0.86]) bx(0, z, 3.7, 0.05, 0.02, 0.024);
    bx(-1.0, 0, 0.05, 1.8, 0.02, 0.024);
    bx(1.2, 0, 0.05, 1.8, 0.02, 0.024);
    for (let i = 0; i < 7; i++) {
      if (i === 2 || i === 4) yield 0;
      const u = (i - 3) / 3,
        x = u * 1.55,
        z = -0.3 + 0.55 * u * u - 0.1,
        H = 0.98 - 0.42 * u * u,
        w = 0.2;
      for (let f = 0, q = 0; q < H; q += 0.042, f++) {
        if (f % 6 === 5) {
          g.mat(K.veg, [0.3, 0.5, 0.24], 0.8);
          bx(x, z, w * 1.12, w * 1.12, 0.02 + q, 0.02 + q + 0.034);
        } else {
          scLite(g, 0.09, 0xffe2a4);
          bx(x, z, w * 0.94, w * 0.94, 0.02 + q, 0.02 + q + 0.03);
          wh([0.8, 0.88, 0.9]);
          bx(x, z, w, w, 0.02 + q + 0.03, 0.02 + q + 0.042);
        }
      }
    }
    g.mat(K.veg, [0.24, 0.44, 0.2], 0.85);
    for (let i = 0; i < 64; i++) {
      const x = r.r(-1.8, 1.8),
        z = r.r(-0.92, 0.92);
      g.ball(T.x + x, h + 0.05, T.z + z, r.r(0.022, 0.045), r.r(0.03, 0.05), 5, 3, null, -0.6);
    }
    yield 0;
    /* clear cover over it, brass name plate, lamps above */ cl.push();
    cl.sub(T.x, h, T.z, 0);
    cl.box(-T.hw + 0.03, 0, -T.hd + 0.03, T.hw - 0.03, 1.32, T.hd - 0.03, 'd');
    cl.pop();
    g.mat(K.brass, 0xffffff, 0.3, 0.8);
    g.box(T.x - 0.5, h - 0.085, T.z + T.hd, T.x + 0.5, h - 0.02, T.z + T.hd + 0.012, 'b');
    for (const x of [-2.2, 0, 2.2]) {
      g.mat(K.cable, 0x18191a, 0.6);
      g.tube(
        [
          [T.x + x, X.h, T.z],
          [T.x + x, 3.36, T.z],
        ],
        0.01,
        3,
      );
      g.mat(K.brass, 0xffffff, 0.35, 0.8);
      g.lathe(
        T.x + x,
        T.z,
        [
          [0.26, 3.08],
          [0.2, 3.22],
          [0.06, 3.34],
          [0.03, 3.4],
        ],
        14,
      );
      scLite(g, 0.95, 0xffe8bc);
      g.disc(T.x + x, 3.09, T.z, 0.22, 12, -1);
    }
    yield 0;
  }
  /* stage, speaker's desk, chairs in four rows */ {
    const S = SCSTAGE;
    g.mat(K.timber, 0x8a5a34, 0.45);
    g.box(S.x - S.hw, y, S.z - S.hd, S.x + S.hw, y + S.h, S.z + S.hd, 'd');
    scLite(g, 0.5, 0xffd890);
    g.box(S.x - S.hw, y + 0.04, S.z + S.hd, S.x + S.hw, y + 0.07, S.z + S.hd + 0.01, 'b');
    wh(0x17324c);
    const lx = S.x - 3.2;
    g.box(lx - 0.32, y + S.h, S.z + 0.35, lx + 0.32, y + S.h + 1.05, S.z + 0.75, 'd');
    wh();
    g.push();
    g.sub(lx, y + S.h + 1.05, S.z + 0.52);
    g.quad([-0.38, 0, 0.28], [0.38, 0, 0.28], [0.38, 0.16, -0.26], [-0.38, 0.16, -0.26]);
    g.pop();
    g.mat(K.metal, 0x23282c, 0.5, 0.5);
    g.tube(
      [
        [lx - 0.2, y + S.h + 1.1, S.z + 0.5],
        [lx - 0.16, y + S.h + 1.36, S.z + 0.42],
        [lx - 0.05, y + S.h + 1.44, S.z + 0.34],
      ],
      0.01,
      4,
    );
    const chair = (x, z, a, c) => {
      g.push();
      g.sub(x, y, z, a);
      g.mat(K.metal, [0.72, 0.56, 0.26], 0.35, 0.8);
      for (const p of [-0.19, 0.19]) {
        g.tube(
          [
            [p, 0, 0.2],
            [p, 0.44, 0.2],
          ],
          0.013,
          4,
        );
        g.tube(
          [
            [p, 0, -0.22],
            [p, 0.46, -0.2],
            [p, 0.94, -0.27],
          ],
          0.013,
          4,
        );
      }
      g.mat(K.canvas, c, 0.8);
      g.box(-0.21, 0.42, -0.21, 0.21, 0.49, 0.21, 'd');
      g.box(-0.2, 0.56, -0.275, 0.2, 0.95, -0.225);
      g.pop();
    };
    SCP.seats = [];
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 7; i++) {
        const x = 41.4 + i * 0.98 + R.r(-0.03, 0.03),
          z = -11.8 + r * 1.12 + R.r(-0.03, 0.03);
        chair(x, z, PI + R.r(-0.05, 0.05), 0x17324c);
        SCP.seats.push([x, z, PI]);
      }
    for (const q of [0.4, 1.5]) chair(S.x + q + 0.8, S.z - 0.1, 0.1, 0xb08a3a);
    yield 0;
  }
  /* desk by the door with the mark on it, leaflets, a jug of water; tea on the other side; umbrellas; palms in pots */ {
    wh();
    g.box(46.0, y, -4.7, 49.6, y + 1.02, -4.0, 'd');
    wh(0x17324c);
    g.box(45.95, y + 1.02, -4.8, 49.65, y + 1.08, -3.92);
    g.push();
    g.sub(47.8, y + 0.32, -3.985);
    scCrest(g, 0.42, 0.4);
    g.pop();
    g.mat(K.plain, 0x16181a, 0.3, 0.2);
    g.box(48.7, y + 1.08, -4.55, 49.1, y + 1.1, -4.25);
    g.push();
    g.sub(48.9, y + 1.1, -4.26, 0);
    scLite(g, 0.5, 0xbfdcec);
    g.box(-0.2, 0.01, 0.0, 0.2, 0.27, 0.012);
    g.pop();
    for (let i = 0; i < 5; i++) {
      g.mat(K.print, 0xffffff, 0.5);
      for (let k = 0; k < 6; k++) g.box(46.3 + i * 0.32, y + 1.08 + k * 0.006, -4.5, 46.3 + i * 0.32 + 0.21, y + 1.085 + k * 0.006, -4.2);
    }
    g.mat(K.ceramic, 0xe9efef, 0.1);
    g.lathe(
      46.2 + 1.75,
      -4.62,
      [
        [0.05, y + 1.08],
        [0.065, y + 1.12],
        [0.055, y + 1.3],
        [0.045, y + 1.34],
      ],
      10,
    );
    yield 0;
    g.mat(K.cotton, 0xffffff, 0.8);
    g.box(24.0, y + 0.08, -4.6, 27.4, y + 0.8, -3.7, 'd');
    g.mat(K.metal, [0.62, 0.63, 0.64], 0.25, 0.9);
    g.lathe(
      24.6,
      -4.15,
      [
        [0.14, y + 0.8],
        [0.17, y + 0.84],
        [0.17, y + 1.18],
        [0.1, y + 1.28],
        [0.03, y + 1.31],
      ],
      14,
    );
    g.tube(
      [
        [24.77, y + 0.92, -4.15],
        [24.86, y + 0.92, -4.15],
        [24.87, y + 0.88, -4.15],
      ],
      0.014,
      4,
    );
    for (let i = 0; i < 24; i++) {
      g.mat(K.ceramic, 0xf4efe4, 0.3);
      g.lathe(
        25.2 + (i % 8) * 0.13,
        -4.36 + ((i / 8) | 0) * 0.14,
        [
          [0.028, y + 0.8],
          [0.04, y + 0.865],
          [0.034, y + 0.862],
          [0.022, y + 0.81],
        ],
        7,
      );
    }
    for (let i = 0; i < 3; i++) {
      g.mat(K.ceramic, 0xffffff, 0.3);
      g.lathe(
        26.6 + i * 0.28,
        -4.15,
        [
          [0.1, y + 0.8],
          [0.13, y + 0.82],
          [0.12, y + 0.825],
          [0.01, y + 0.815],
        ],
        12,
      );
      g.mat(K.food, 0xffffff, 0.7);
      g.ball(26.6 + i * 0.28, y + 0.82, -4.15, 0.09, 0.05, 7, 3, [0, 0, 0.25, 0.25], 0);
    }
    yield 0;
    g.mat(K.metal, 0x3a4246, 0.5, 0.5);
    g.lathe(
      D[1] + 0.9,
      z1 - 0.6,
      [
        [0.17, y],
        [0.19, y + 0.55],
        [0.185, y + 0.55],
        [0.16, y + 0.02],
      ],
      14,
    );
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26;
      g.mat(
        K.canvas,
        [
          [0.06, 0.07, 0.09],
          [0.4, 0.08, 0.1],
          [0.08, 0.24, 0.4],
          [0.06, 0.07, 0.09],
          [0.2, 0.32, 0.18],
        ][i],
        0.7,
      );
      g.tube(
        [
          [D[1] + 0.9 + Math.cos(a) * 0.06, y + 0.06, z1 - 0.6 + Math.sin(a) * 0.06],
          [D[1] + 0.9 + Math.cos(a) * 0.12, y + 0.74, z1 - 0.6 + Math.sin(a) * 0.12],
        ],
        0.032,
        5,
        0.02,
      );
      g.mat(K.timber, 0x6a4024, 0.4);
      g.tube(
        [
          [D[1] + 0.9 + Math.cos(a) * 0.12, y + 0.74, z1 - 0.6 + Math.sin(a) * 0.12],
          [D[1] + 0.9 + Math.cos(a) * 0.145, y + 0.95, z1 - 0.6 + Math.sin(a) * 0.145],
        ],
        0.014,
        4,
      );
    }
  }
  {
    const LV = new LB(),
      at = (x, z) => {
        const s = 0.5 + 0.5 * hash(x * 3 + z);
        g.mat(K.ceramic, 0xf0ece0, 0.35);
        g.lathe(
          x,
          z,
          [
            [0.26, y],
            [0.36, y + 0.1],
            [0.4, y + 0.62],
            [0.36, y + 0.62],
            [0.34, y + 0.54],
            [0.01, y + 0.54],
          ],
          16,
        );
        g.mat(K.bark, 0xb09a80, 0.8);
        g.tube(
          [
            [x, y + 0.5, z],
            [x + 0.04, y + 1.2, z],
          ],
          0.035,
          5,
          0.02,
        );
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4 + s,
            l = R.r(0.55, 0.95);
          LV.card(
            [x + Math.cos(a) * l * 0.55, y + 1.35 + R.r(-0.1, 0.55), z + Math.sin(a) * l * 0.55],
            [x, y + 1.0, z],
            0.42,
            R,
            i % 2 === 0,
            0.35,
          );
        }
      };
    for (const [x, z] of [
      [x0 + 0.8, z0 + 1],
      [x1 - 0.8, z0 + 1],
      [x0 + 0.8, z1 - 0.8],
      [x1 - 0.8, z1 - 0.8],
      [D[0] - 0.7, z1 + 0.62],
      [D[1] + 0.7, z1 + 0.62],
      [27, z1 + 0.62],
      [48, z1 + 0.62],
    ])
      at(x, z);
    yield 0;
    add(g, 'hall');
    yield 0;
    const q = LV.geo(),
      a = q.attributes.position.array,
      b = q.attributes.normal.array;
    for (let i = 0; i < a.length; i += 3) {
      const w = P.w(a[i], a[i + 2]),
        u = b[i],
        v = b[i + 2];
      a[i] = w[0];
      a[i + 1] += CURB;
      a[i + 2] = w[1];
      b[i] = u * P.c + v * P.s;
      b[i + 2] = -u * P.s + v * P.c;
    }
    q.computeBoundingSphere();
    const m = new THREE.Mesh(q, MAT.leaf);
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'surya leaves';
    add(m);
  }
  yield 0;
  twGlass();
  {
    const m = new THREE.Mesh(cl.geo(), TWR.glass);
    m.renderOrder = 28;
    m.castShadow = false;
    m.userData.lm = 'surya glass';
    add(m);
  }
}
function scAdd(q, n) {
  if (q instanceof GB) {
    if (!q.v) return;
    const m = new THREE.Mesh(q.geo(), MAT.kit);
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'surya near ' + n;
    q = m;
  }
  if (q.geometry.index) onceOnGPU(q.geometry);
  q.matrixAutoUpdate = false;
  q.visible = SCS.on;
  scene.add(q);
  SCS.m.push(q);
}

/* ---------- solid for walkers, cars, rotor blades; floors to stand on ---------- */
function scSolids() {
  const P = SCW.B,
    X = SCX,
    T = SCT,
    add = (x0, z0, x1, z1, h) => {
      const [x, z] = P.w((x0 + x1) / 2, (z0 + z1) / 2);
      return addSolid(x, z, Math.abs(x1 - x0) / 2, Math.abs(z1 - z0) / 2, P.yaw, h + CURB);
    },
    post = (x, z, r, h) => {
      const q = P.w(x, z);
      addPost(q[0], q[1], r, h);
    },
    H = SCB.hoard;
  add(SCB.x0, -0.55, SCB.own[0] - 0.3, -0.3, 2.7);
  add(14.4, -0.55, 18.8, -0.3, 2.7);
  add(20.8, -0.55, 22.6, -0.3, 2.7);
  add(23.5, -22.2, 25.8, -20.6, 1.8);
  add(1.75, -0.75, 2.75, -0.05, 6);
  add(11.7, -0.75, 14.4, -0.05, 2.7);
  add(12.0, -2.8, 14.0, -0.8, 2.6);
  {
    const [w0, w1, w2] = SCB.way;
    add(SCB.x0, SCB.z0 + 0.3, w0 + 0.5, SCB.z0 + 0.65, 2.4);
    add(w0 + 2.7, SCB.z0 + 0.3, SCB.x1, SCB.z0 + 0.65, 2.4);
    add(w0 - 0.5, w2 + 3, w0 - 0.1, SCB.z0, 9);
    add(w1 + 0.1, w2 + 3, w1 + 0.5, SCB.z0, 9);
  }
  SCS.gate = add(2.9, -0.6, 11.7, -0.25, 2.5);
  for (const [x, z] of scCols) add(x - 0.3, z - 0.3, x + 0.3, z + 0.3, T.top);
  add(T.x - 4, T.z - 4, T.x + 4, T.z + 3, T.top + 4.6);
  for (let i = 0; i < 4; i++) {
    const [a, w, d] = SCSIDE[i],
      nb = i & 1 ? 4 : 5,
      bw = (w * 2 - 0.8) / nb;
    for (let b = 0; b < nb; b++) {
      if ((i === 0 && b === 2) || (i === 3 && b === 1)) continue;
      const m = -w + 0.4 + (b + 0.5) * bw,
        s = Math.sin(a),
        c = Math.cos(a),
        q = P.w(T.x + s * (d - 0.45) + c * m, T.z + c * (d - 0.45) - s * m);
      addSolid(q[0], q[1], bw / 2, 0.14, P.yaw + a, 3.2 + CURB);
    }
  }
  add(-43, -73, -14, -46, 0.72);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++)
      if (hash(i * 7 + j * 3.1) < 0.45) add(-41 + i * 5 - 0.3, -71 + j * 5.75 - 0.3, -41 + i * 5 + 0.3, -71 + j * 5.75 + 0.3, 3.7);
  add(SCK.x - 3, SCK.z - 3, SCK.x + 3, SCK.z + 3, 1);
  add(SCK.x - 0.95, SCK.z - 0.95, SCK.x + 0.95, SCK.z + 0.95, SCK.h);
  for (const a of [0, TAU / 3, -TAU / 3]) post(H.x + Math.sin(a) * H.leg, H.z + Math.cos(a) * H.leg, 0.66, H.y0 + H.h);
  for (const [x, y, z] of [
    [43, 0, -26],
    [36.8, 0, -26],
    [30.6, 0, -26],
  ])
    add(x - 3, z - 1.3, x + 3, z + 1.3, x > 34 ? 5.3 : 2.7);
  add(-52.8, -89.6, -29.8, -84.4, 2.9);
  for (const x of [-13, -9]) post(x, -34, 1.5, 12.4);
  for (const [x, z, r, h] of [
    [-20, -29, 2.7, 1.1],
    [-27.5, -30, 2.5, 1],
    [47, -44, 2.2, 0.8],
  ])
    post(x, z, r, h);
  add(-32.2, -38.7, -28.9, -35.8, 1.3);
  add(-32.6, -44.3, -21.6, -41.6, 0.5);
  add(-48.0, -61.6, -46.8, -52.4, 0.5);
  for (const [x, z, a, l, w, h] of [
    [21, -44, 0.2, 1.3, 0.55, 1.3],
    [26.4, -44.4, -0.1, 1.05, 0.55, 1.6],
    [34, -44, 0.05, 1.55, 0.55, 1],
    [-46, -30, 1.5, 1.3, 0.55, 1.1],
    [SCP.digger[0], SCP.digger[1], SCP.digger[2] + PI / 2, 2.9, 1.1, 2.7],
    [SCP.mixer[0], SCP.mixer[1], SCP.mixer[2] + PI / 2, 3.7, 1.2, 3.2],
  ]) {
    const q = P.w(x, z);
    addSolid(q[0], q[1], l, w, P.yaw + a, h + CURB);
  }
  /* the hall: glass on three sides, wall behind, table, desk, stage */ {
    const x0 = X.x - X.hw,
      x1 = X.x + X.hw,
      z0 = X.z - X.hd,
      z1 = X.z + X.hd,
      S = SCSTAGE,
      B = SCTAB;
    add(x0, z1 - 0.1, 35.4, z1 + 0.1, X.h);
    add(40.6, z1 - 0.1, x1, z1 + 0.1, X.h);
    add(x0 - 0.1, z0, x0 + 0.1, z1, X.h);
    add(x1 - 0.1, z0, x1 + 0.1, z1, X.h);
    add(x0, z0 - 0.1, x1, z0 + 0.25, X.h);
    add(B.x - B.hw, B.z - B.hd, B.x + B.hw, B.z + B.hd, 2.2);
    add(46, -4.8, 49.6, -3.95, 1.2);
    add(24, -4.6, 27.4, -3.7, 1);
    add(S.x - 3.55, S.z + 0.3, S.x - 2.85, S.z + 0.8, 1.5);
    for (let r = 0; r < 4; r++) add(41, -12.05 + r * 1.12, 47.7, -11.6 + r * 1.12, 0.6);
    for (const [x, z] of [
      [2.7, -0.35],
      [11.9, -0.35],
    ])
      post(x, z, 0.2, 6);
  }
}
{
  const f = landmarkRoofs;
  landmarkRoofs = function () {
    f();
    const P = SCW.B,
      T = SCT,
      X = SCX,
      B = [];
    for (let k = 1; k <= T.n; k++) B.push([T.x - 15.5, T.z - 12.5, T.x + 15.5, T.z + 12.5, k * T.fh - 0.24 + CURB, k * T.fh + CURB]);
    B.push([T.x - 4, T.z - 4, T.x + 4, T.z + 3, 0, T.top + 4.6 + CURB]);
    B.push([X.x - X.hw - 1.1, X.z - X.hd - 0.7, X.x + X.hw + 1.1, X.z + X.hd + 1.3, X.h + CURB, X.h + 0.42 + CURB]);
    B.push([SCK.x - 1, SCK.z - 1, SCK.x + 1, SCK.z + 1, 0, SCK.h + 9 + CURB]);
    B.push([33.8, -27.2, 46, -24.8, 0, 5.3 + CURB], [27.6, -27.2, 33.8, -24.8, 0, 2.7 + CURB]);
    const H = SCB.hoard;
    B.push(
      [H.x - 11, H.z - 7.4, H.x + 11, H.z + 2.5, H.y0 + CURB, H.y0 + H.h + CURB],
      [H.x - 4.5, H.z + 2.5, H.x + 4.5, H.z + 11, H.y0 + CURB, H.y0 + H.h + CURB],
    );
    SCS.lm = { x: P.x, z: P.z, c: P.c, s: P.s, R: 112, box: B, rnd: [] };
    ROOF.lm.push(SCS.lm);
    const w = P.w(X.x, X.z + 0.35);
    addDeck(w[0], w[1], X.hw + 0.7, X.hd + 0.75, P.yaw, CURB + X.y, CURB + X.y);
    const s = P.w(SCSTAGE.x, SCSTAGE.z);
    addDeck(s[0], s[1], SCSTAGE.hw, SCSTAGE.hd, P.yaw, CURB + X.y + SCSTAGE.h, CURB + X.y + SCSTAGE.h);
    const r = P.w(-28.5, -59.5);
    addDeck(r[0], r[1], 14.5, 13.5, P.yaw, CURB + 0.55, CURB + 0.55);
  };
}
/* lamps that throw light on the ground, baked with the street's: under the posters, round the masts, in the hall */
for (const [x, z, i, r] of [
  [-46, -4, 1.2, 20],
  [-30, -4, 1.2, 20],
  [-38, -26, 1.1, 20],
  [-46, -44, 0.9, 20],
  [17, -34, 0.9, 20],
  [46, -76, 0.9, 20],
  [30, -8, 1.3, 16],
  [45, -9, 1.3, 16],
  [37, 2, 0.9, 14],
  [7, -2, 0.8, 13],
  [30, -47, 0.7, 18],
]) {
  const q = SCW.B.w(x, z);
  EXTRA_LIGHTS.push([q[0], q[1], i, r]);
}
/* halos: lamps over the posters, masts, floors, beacons. Those of the crane go with the crane */
function scGlows() {
  const P = SCW.B,
    G = (SCS.glow = new Glows(150, { min: 0.0013 })),
    at = (x, y, z, s, r, g, b) => {
      const q = P.w(x, z);
      G.add(q[0], y + CURB, q[1], s, r, g, b);
    },
    H = SCB.hoard;
  for (const a of SCA)
    for (let i = 0; i < 6; i++) {
      const u = (((i + 0.5) / 6) * 2 - 1) * H.hw,
        s = Math.sin(a),
        c = Math.cos(a),
        d = H.r + 2.1;
      at(H.x + s * d + c * u, H.y0 + H.h + 0.4, H.z + c * d - s * u, 0.95, 1.1, 1.0, 0.78);
    }
  for (const [x, z] of SCP.masts) for (let i = 0; i < 4; i++) at(x - 0.9 + i * 0.6, 9.4, z, 1.7, 1.0, 1.05, 1.1);
  for (let f = 0; f < SCT.n; f++)
    for (const [x, z] of [
      [-9, 8],
      [7, 8],
      [-9, -8],
      [9, -7],
      [0, 5.4],
    ])
      if (hash(f * 7 + x) < 0.72) at(SCT.x + x, f * SCT.fh + 2.65, SCT.z + z, 0.85, 1.5, 1.02, 0.44);
  at(SCT.x, SCT.top + 5.4, SCT.z, 1.2, 2.2, 0.1, 0.06);
  at(12.9, 2.3, -0.6, 0.5, 1, 0.8, 0.5);
  for (const x of [2.55, 11.9]) at(x, 6.1, -0.35, 0.8, 1.2, 0.95, 0.6);
  for (const q of SCH)
    for (const s of [0, 1])
      for (let i = 0; i < 4; i++) {
        const n = q[2] + s * PI,
          u = (((i + 0.5) / 4) * 2 - 1) * 6,
          d = 0.62 + 2.1;
        G.add(
          q[0] + Math.sin(n) * d + Math.cos(n) * u + Math.cos(q[2]) * (q[6] || 0),
          q[3] + 5.75 + CURB,
          q[1] + Math.cos(n) * d - Math.sin(n) * u - Math.sin(q[2]) * (q[6] || 0),
          0.75,
          1.1,
          1.0,
          0.78,
        );
      }
  G.commit();
  scene.add(G.mesh);
  const J = (SCS.jgl = new Glows(SCJ.length, { min: 0.0012 }));
  for (const q of SCJ) J.add(...q);
  J.commit();
  J.mesh.matrixAutoUpdate = false;
  scene.add(J.mesh);
}
function buildSurya() {
  scSiteFar();
  const mk = (geo, n) => {
    const m = new THREE.Mesh(geo, MAT.kit);
    m.castShadow = m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.userData.lm = 'surya ' + n;
    onceOnGPU(geo);
    scene.add(m);
    return m;
  };
  SCK.grp = mk(scCraneGeo(), 'crane');
  SCK.hook = mk(scHookGeo(), 'hook');
  SCS.drum = mk(scDrumGeo(), 'drum');
  scCraneSet(SCK.a, 0.55, 34);
  scSolids();
  scGlows();
  scCraneSet(SCK.a, 0.55, 34);
  for (const q of SCH) addPost(q[0], q[1], 0.95, q[3] + 6);
}
/* turn the crane: a = angle of the jib in the frame of the site, u = trolley 0..1 along it, d = how deep the hook hangs */
const _sm = new THREE.Matrix4(),
  sc_sr = new THREE.Matrix4();
function scCraneSet(a, u, d) {
  const P = SCW.B,
    [x, z] = P.w(SCK.x, SCK.z),
    t = a + P.yaw,
    y = SCK.h + CURB,
    l = lerp(5, SCK.jib - 3, u);
  Object.assign(SCK, { a, u, d });
  sc_sr.makeRotationY(t);
  SCK.grp.matrix.copy(_sm.makeTranslation(x, y, z)).multiply(sc_sr);
  SCK.grp.matrixWorldNeedsUpdate = true;
  const hx = x + Math.sin(t) * l,
    hz = z + Math.cos(t) * l;
  SCK.at = [hx, y + 1.5 - d, hz];
  SCK.hook.matrix.copy(_sm.makeTranslation(hx, y + 1.5 - d, hz)).multiply(sc_sr.makeRotationY(t + 1.1));
  SCK.hook.matrixWorldNeedsUpdate = true;
  if (SCS.jgl) {
    SCS.jgl.mesh.matrix.copy(SCK.grp.matrix);
    SCS.jgl.mesh.matrixWorldNeedsUpdate = true;
  }
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    buildSurya();
  };
}
