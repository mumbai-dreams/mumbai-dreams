/* ============================================================
   09g  RAAT RANI: a dance floor in the roofless hall of an old ice factory in Dhobi Talao. A gate to the lane, a yard under strings of bulbs, a loading ramp with the music, a bar made of
        ice moulds, two good tables, a cloakroom hatch. Behind the yard stands an old gallery house: its fourteen windows look down on the dancers and are lit one by one.
        The handle for everybody else is RAAT: at(place, i) -> [x, y, z, yaw]; win(i, 0..1), win(i); lamps(0..1); open(0..1); rope(0..1); who(i): the place behind window i; near: metres from the hero; own(): the house keeps its own hours again
        Own frame: origin at the foot of the front wall, in the middle; +v out to the lane, +u to the right of somebody who stands in the lane and looks at the house
   ============================================================ */
/* w: half the width; t: how thick the walls are; nu nv: the niche before the gate; gu gh: the gate; hv hb hw: the gallery house (front, back, half width), fy: its floors, sill ww wh: its windows; ramp [u low, u high, v low, v high, height], st: its steps; tr ty ridge: what is left of the roof */
const RAT = {
  yaw: 3.525,
  x: 123.22,
  z: -1494.03,
  w: 8.95,
  t: 0.35,
  nu: 2.4,
  nv: -2,
  gu: 1.5,
  gh: 3.1,
  hv: -18.6,
  hb: -25.2,
  hw: 8.35,
  fy: [3.3, 6.4, 9.5],
  top: 12.6,
  sill: 0.85,
  ww: 1.15,
  wh: 1.5,
  ramp: [-4.7, 4.7, -18.6, -15.4, 1.05],
  st: [-6.0, -4.7, -17.35, -16.15],
  tr: [-4.5, -9.5, -14.5],
  ty: 4.75,
  ridge: 7.3,
  bar: [6.42, 7.08, -13.4, -7.4],
  one: [-6.95, -12.9],
  six: [-6.95, -5],
  hut: [6.1, 8.6, -5.5, -2.45],
  hatch: [-4.7, -3.1],
  sol: {},
  m: {},
  bulb: [],
};
RAT.c = Math.cos(RAT.yaw);
RAT.s = Math.sin(RAT.yaw);
const raW = (u, v) => [RAT.x + u * RAT.c + v * RAT.s, RAT.z - u * RAT.s + v * RAT.c],
  raL = (x, z) => {
    const a = x - RAT.x,
      b = z - RAT.z;
    return [a * RAT.c - b * RAT.s, a * RAT.s + b * RAT.c];
  };
/* the windows, floor by floor from below, from the left as the dancers see them: [middle, floor] */
RAT.win = [
  ...[-6.4, -3.2, 0, 3.2, 6.4].map(u => [u, 0]),
  ...[-6.4, -3.2, 0, 3.2, 6.4].map(u => [u, 1]),
  ...[-4.8, -1.6, 1.6, 4.8].map(u => [u, 2]),
];
/* k: how it is now, w: how it shall be */
const RAAT = {
  near: 1e9,
  u: 0,
  v: 0,
  auto: 1,
  L: { k: 0, w: 0, at: -1 },
  G: { k: 0, w: 0, at: -1 },
  W: RAT.win.map(() => ({ k: 0, w: 0, at: -1, a: 0, n: 0 })),
  R: 1,
};
LMK.raat = { x: raW(0, -9)[0], z: raW(0, -9)[1], r: 16 };
/* the pavement before the gate stays free: people wait there */
{
  const f = keepFree;
  keepFree = put => {
    f(put);
    for (let u = -8.7; u < 9; u += 1.45) {
      const [x, z] = raW(u, 1);
      put(x, z, 1.5);
    }
  };
}
clearPlot(RAT.x, RAT.z, RAT.yaw, -8.9, -25, 8.9, 1.7, 0);

/* ---------- places ---------- */
{
  const T = RAT,
    H = PI / 2,
    F = [];
  /* sixty places on the dance floor: rows like a honeycomb, nobody exactly in line, all turned to the music; the first numbers stand nearest to it */ {
    const R = RNG(5);
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 7 - (j & 1); i++)
        F.push([(i - 3 + (j & 1) * 0.5) * 1.28 + R.r(-0.15, 0.15), -14.2 + j * 1.07 + R.r(-0.13, 0.13), PI + R.r(-0.5, 0.5)]);
    const d = q => hyp(q[0] * 1.15, q[1] + 15.6);
    F.sort((a, b) => d(a) - d(b));
    F.length = 60;
  }
  const six = ([u, v]) => [
    [-8.14, v - 0.8, H, 0.45],
    [-8.14, v, H, 0.45],
    [-8.14, v + 0.8, H, 0.45],
    [-5.98, v - 0.82, -H, 0.42],
    [-5.92, v, -H, 0.42],
    [-5.98, v + 0.82, -H, 0.42],
  ];
  /* [u, v, turned (0 = looks out to the lane), height] */
  T.pl = {
    gate: [
      [0, 0.85, PI, 0],
      [0, -3.3, PI, 0],
      [-1.9, -3.1, PI * 0.8, 0],
      [1.9, -3.1, -PI * 0.8, 0],
    ],
    /* 0 who unhooks the rope, 1 who stands before it, then the queue along the wall */ rope: [
      [-1.25, -1.35, 0.25, 0],
      [0, -0.35, PI, 0],
      ...Array.from({ length: 8 }, (_, i) => [-3.6 - i * 0.7, 0.74 + (i & 1) * 0.1, H, 0]),
    ],
    dj: [
      [0, -17.72, 0, T.ramp[4]],
      [2.0, -17.25, -0.5, T.ramp[4]],
      [-2.0, -17.2, 0.5, T.ramp[4]],
    ],
    /* 0 behind the bar, then six before it */ bar: [
      [7.62, -10.4, -H, 0],
      ...Array.from({ length: 6 }, (_, i) => [5.98, -8 - i * 0.96, H, 0]),
    ],
    one: six(T.one),
    six: six(T.six),
    /* 0 who gives, 1 who takes, then the queue for tokens */ cloak: [
      [5.62, -3.9, H, 0],
      [7.05, -3.9, -H, 0],
      [4.85, -3.65, H, 0],
      [4.15, -3.3, H, 0],
      [3.5, -2.9, H + 0.2, 0],
    ],
    floor: F,
  };
}
/* sitting places: the height fits the pose 'sit', the fifth number is the height of the seat */
RAAT.at = (k, i = 0) => {
  const L = RAT.pl[k];
  if (!L) {
    console.warn('raat: no place ' + k);
    return RAAT.at('gate', 0);
  }
  const q = L[clamp(i | 0, 0, L.length - 1)],
    sit = k === 'one' || k === 'six',
    [x, z] = raW(q[0], q[1]);
  return [x, CURB + (sit ? q[3] - 0.46 : q[3] || 0), z, RAT.yaw + q[2], sit ? q[3] : 0];
};
RAAT.who = i => {
  const [u, f] = RAT.win[clamp(i | 0, 0, 13)],
    [x, z] = raW(u + 0.12, RAT.hv - 0.72);
  return [x, CURB + RAT.fy[f], z, RAT.yaw];
};

/* headphones for whoever dances here without a sound: p.o.g.push(['earph', srgb(0x3f8fe0)]), the colour is that of the ring on the cups (13_props makes the thing, 13b hangs it on the head) */
{
  const f = defineThings;
  defineThings = function () {
    f();
    thing('earph', { b: HEADO.b, m: HEADO.m, f: HEADO.f }, 45, g => {
      const Q = [],
        n = g.dl ? 6 : 12;
      for (let k = 0; k <= n; k++) {
        const a = -1.72 + (k / n) * 3.44;
        Q.push([Math.sin(a) * 0.0955, 0.084 + Math.cos(a) * 0.146, 0.004]);
      }
      g.st('paint', 0x1a1b1f, 0.4);
      g.tube(Q, 0.0058, g.dl ? 4 : 6);
      for (const s of [-1, 1]) {
        g.tilt(0, 0, (-s * PI) / 2, s * 0.083, 0.072, 0.006);
        g.st('web', 0x222327, 0.8);
        g.cyl(0, -0.016, 0, 0.038, 0.006, 0.036, g.dl ? 8 : 16);
        g.st('paint', 0xffffff, 0.3, 0, 1);
        g.cyl(0, 0.006, 0, 0.031, 0.017, 0.028, g.dl ? 8 : 16);
        g.flat();
      }
    });
  };
}

/* ---------- floors: the ramp with its steps, the storeys behind the windows ---------- */
function raFloor(u, v, y) {
  if (u < -9 || u > 9 || v > 0.1 || v < RAT.hb) return null;
  const T = RAT,
    h = y - CURB,
    P = T.ramp,
    S = T.st;
  if (v < T.hv - 0.3) {
    for (const f of T.fy) if (h > f - 1 && h < f + 1.8) return CURB + f;
    return null;
  }
  if (v < P[3] && u > P[0] && u < P[1] && h > P[4] - 0.55) return CURB + P[4];
  if (v > S[2] && v < S[3] && u > S[0] && u <= S[1]) {
    const q = lerp(0, P[4], (u - S[0]) / (S[1] - S[0]));
    if (h > q - 0.7) return CURB + q;
  }
  return null;
}

/* ---------- old walls are never one colour: dark where feet kick and rain runs down, pale where the sun is ---------- */
function raWeather(g, from, k = 1) {
  const p = g.p.a,
    c = g.c.a;
  for (let i = from; i < g.v; i++) {
    const u = p[i * 3],
      y = p[i * 3 + 1],
      v = p[i * 3 + 2],
      n = Math.sin(u * 1.9 + v * 1.3 + Math.sin(y * 1.1 + u * 0.7) * 1.7) * 0.5 + Math.sin(u * 5.3 - v * 4.1 + y * 0.9) * 0.3,
      d = 1 - k * (0.24 * Math.exp(-Math.max(0, y) * 1.4) + 0.1 * n + 0.05 * Math.sin(u * 11.7 + v * 9.1));
    c[i * 3] *= d;
    c[i * 3 + 1] *= d * (1 - 0.015 * k * (1 + n));
    c[i * 3 + 2] *= d * (1 - 0.03 * k * (1 + n));
  }
}

/* lime has come off: ragged bare brick, a finger deep, with a pale broken rim */
function raBrick(g, x, y, w, h, R, k = 1) {
  for (const [dx, dy, s] of [
    [0, 0, 1],
    [w * R.r(-0.32, -0.18), h * R.r(-0.25, 0.25), 0.62],
    [w * R.r(0.2, 0.34), h * R.r(-0.3, 0.2), 0.55],
  ]) {
    const n = 26,
      P = [],
      a0 = R() * 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        q = (0.82 + 0.15 * Math.sin(a * 2 + a0) + 0.08 * Math.sin(a * 5 + a0 * 2) + R.r(-0.1, 0.08)) * s;
      P.push([x + dx + ((Math.cos(a) * w) / 2) * q, y + dy + ((Math.sin(a) * h) / 2) * q]);
    }
    g.mat(K.brick, [0.6 * k, 0.78 * k, 0.8 * k], 0.95);
    g.extrude(P, [], -0.006, 0.004 + s * 0.001);
    g.mat(K.plaster, [0.6 * k, 0.55 * k, 0.46 * k], 0.95);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        A = P[i],
        B = P[j],
        o = p => [x + dx + (p[0] - x - dx) * 1.05, y + dy + (p[1] - y - dy) * 1.05];
      if (R() < 0.45) continue;
      const C = o(A),
        D = o(B);
      g.quad([A[0], A[1], 0.0062], [C[0], C[1], 0.0035], [D[0], D[1], 0.0035], [B[0], B[1], 0.0062]);
    }
  }
}
const RAC = { lime: 0xcfc6b2, low: 0x47655f, wine: 0x6d1626, cream: 0xf2e7cc, rust: 0x7a4128, house: 0xc6a873, green: 0x49705f };
/* outline of an opening with a flat arch: half width w, from y0, the arch springs at y1 and rises by r */
const raArch = (x, w, y0, y1, r, n = 10) => {
  const q = (w * w + r * r) / (2 * r),
    a = Math.asin(w / q),
    P = [[x + w, y0]];
  for (let i = 0; i <= n; i++) {
    const b = lerp(a, -a, i / n);
    P.push([x + Math.sin(b) * q, y1 + r - q + Math.cos(b) * q]);
  }
  P.push([x - w, y0]);
  return P;
};

/* ---------- walls and roofs: small enough to be drawn from everywhere ---------- */
function raWalls(g) {
  const T = RAT,
    O = homeTools(g),
    B = (...a) => g.box(...a),
    R = RNG(913),
    W = T.w,
    I = W - T.t,
    N = T.nu,
    V = T.nv,
    H = T.hv,
    U = T.hw;
  /* the floor of the hall: cement round it, red oxide in the middle, polished by ice and then by shoes; two rails on which the blocks were rolled to the gate */
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 10; j++) {
      const a = -I + (i * I) / 5,
        b = -0.5 - j * 1.81,
        m = i > 1 && i < 8 && j > 1 && j < 8,
        k = 0.86 + R() * 0.24;
      m ? g.mat(K.concrete, [0.225 * k, 0.118 * k, 0.093 * k], 0.36) : g.mat(K.concrete, [0.3 * k, 0.285 * k, 0.255 * k], 0.6);
      g.quad([a, 0.012, b], [a + I / 5, 0.012, b], [a + I / 5, 0.012, b - 1.81], [a, 0.012, b - 1.81]);
    }
  g.mat(K.metal, 0x8f8a82, 0.32, 0.8);
  for (const s of [-0.42, 0.42]) B(s - 0.022, 0.01, T.ramp[3], s + 0.022, 0.017, V + 0.1, 'd');
  g.mat(K.basalt, [0.34, 0.36, 0.4], 0.7);
  g.quad([-N, 0.013, 0], [N, 0.013, 0], [N, 0.013, V - 0.25], [-N, 0.013, V - 0.25]);
  /* the front: black stone below, lime over it, a gable with a round vent, a wide arch before the gate and two arched windows long since walled up */ let f =
    g.v;
  const bl = [-5.68, 5.68];
  g.mat(K.plaster, RAC.lime, 0.92);
  O.wall([-W, 0], [-N, 0], 0.95, 5.1, [[W + bl[0] - 0.75, W + bl[0] + 0.75, 1.35, 3.32]], 0.85);
  O.wall([N, 0], [W, 0], 0.95, 5.1, [[bl[1] - 0.75 - N, bl[1] + 0.75 - N, 1.35, 3.32]], 0.85);
  O.wall([-N, 0], [N, 0], 4.05, 5.1, [], 0.8);
  for (const s of [-1, 1]) {
    const A = raArch(0, N, 0, 3.3, 0.75)
      .slice(1, -1)
      .filter(p => p[0] * s >= -1e-6);
    g.extrude(
      [
        ...A,
        ...(s > 0
          ? [
              [0, 4.05],
              [N, 4.05],
            ]
          : [
              [-N, 4.05],
              [0, 4.05],
            ]),
      ].filter((p, i, L) => i === 0 || hyp(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) > 0.001),
      [],
      -0.5,
      0,
      true,
    );
  }
  {
    const vent = Array.from({ length: 16 }, (_, i) => [Math.cos((i / 16) * TAU) * 0.5, 7 + Math.sin((i / 16) * TAU) * 0.5]);
    g.extrude(
      [
        [-W, 5.1],
        [W, 5.1],
        [W, 5.45],
        [7.6, 5.45],
        [7.6, 5.95],
        [1.15, 8.2],
        [1.15, 8.65],
        [-1.15, 8.65],
        [-1.15, 8.2],
        [-7.6, 5.95],
        [-7.6, 5.45],
        [-W, 5.45],
      ],
      [vent],
      -0.42,
      0,
      true,
    );
  }
  raWeather(g, f, 0.8);
  f = g.v;
  for (const x of bl) {
    const A = raArch(x, 0.75, 1.35, 3.07, 0.25);
    g.mat(K.plaster, RAC.lime, 0.92);
    for (const s of [-1, 1])
      g.extrude(
        [
          ...A.slice(1, -1).filter(p => (p[0] - x) * s >= -1e-6),
          ...(s > 0
            ? [
                [x, 3.33],
                [x + 0.75, 3.33],
              ]
            : [
                [x - 0.75, 3.33],
                [x, 3.33],
              ]),
        ],
        [],
        -0.22,
        0,
      );
    O.reveal(x - 0.75, x + 0.75, 1.35, 3.33, 0.22);
    g.mat(K.brick, [0.56, 0.74, 0.76], 0.95);
    O.wall([x - 0.75, -0.2], [x + 0.75, -0.2], 1.35, 3.33, [], 0.6);
    g.mat(K.stone, 0xa89d88, 0.7);
    B(x - 0.86, 1.24, -0.02, x + 0.86, 1.36, 0.08, 'b');
  }
  raWeather(g, f, 0.7);
  g.mat(K.basalt, [0.36, 0.385, 0.43], 0.8);
  B(-W, 0, -0.5, -N, 0.95, 0.045, 'dbr');
  B(N, 0, -0.5, W, 0.95, 0.045, 'dbl');
  g.mat(K.stone, 0xb8ad98, 0.7);
  B(-W, 0.95, -0.02, -N, 1.04, 0.07, 'b');
  B(N, 0.95, -0.02, W, 1.04, 0.07, 'b');
  B(-W, 5.02, -0.02, W, 5.14, 0.1, 'b');
  B(-W - 0.02, 5.45, -0.46, -7.55, 5.55, 0.06);
  B(7.55, 5.45, -0.46, W + 0.02, 5.55, 0.06);
  B(-1.22, 8.65, -0.48, 1.22, 8.76, 0.07);
  for (const s of [-1, 1]) beamAt(g, [s * 7.6, 6.0, -0.21], [s * 1.12, 8.25, -0.21], 0.54, 0.1);
  for (const x of [-W + 0.22, -N - 0.24, N + 0.24, W - 0.22]) {
    g.mat(K.plaster, 0xbfb49e, 0.9);
    B(x - 0.2, 1.04, 0, x + 0.2, 5.02, 0.06, 'bd');
  }
  /* the inside of the front, both long walls: green oil paint as high as a hand, lime over it, piers under the roof beams */ f = g.v;
  const inn = (a, b, y1, holes) => {
    g.mat(K.plaster, RAC.low, 0.45);
    O.wall(a, b, 0, 1.25, holes, 1.1);
    g.mat(K.plaster, 0xc9bfa8, 0.92);
    O.wall(a, b, 1.25, y1, holes, 1.1);
  };
  inn([-N - 0.25, -0.5], [-I, -0.5], 5.1);
  inn([I, -0.5], [N + 0.25, -0.5], 5.1);
  inn([-I, -0.5], [-I, H], 4.6);
  inn([I, H], [I, -0.5], 4.6);
  g.mat(K.plaster, 0xc9bfa8, 0.92);
  O.wall([N + 0.25, -0.5], [-N - 0.25, -0.5], 4.3, 5.1, [], 1);
  O.wall([-I, H], [-U, H], 0, 4.6, [], 1);
  O.wall([U, H], [I, H], 0, 4.6, [], 1);
  O.wall([-U, H - 0.02], [-W, H - 0.02], 0, 4.6, [], 1);
  O.wall([W, H - 0.02], [U, H - 0.02], 0, 4.6, [], 1);
  inn([-N - 0.25, V - 0.25], [-N - 0.25, -0.5], 4.3);
  inn([N + 0.25, -0.5], [N + 0.25, V - 0.25], 4.3);
  inn([N + 0.25, V - 0.25], [-N - 0.25, V - 0.25], 4.3, [[N + 0.25 - T.gu, N + 0.25 + T.gu, 0, T.gh]]);
  for (const v of T.tr)
    for (const s of [-1, 1]) {
      g.mat(K.plaster, 0xbdb299, 0.9);
      B(s > 0 ? I - 0.14 : -I, 0, v - 0.25, s > 0 ? I : -I + 0.14, 4.62, v + 0.25, s > 0 ? 'rd' : 'ld');
      g.mat(K.stone, 0x9f947e, 0.7);
      B(s > 0 ? I - 0.2 : -I, 4.5, v - 0.3, s > 0 ? I : -I + 0.2, 4.66, v + 0.3, s > 0 ? 'r' : 'l');
    }
  raWeather(g, f, 1);
  /* outside, where only the back court and the roofs see it */ f = g.v;
  g.mat(K.plaster, 0xab9f88, 0.95);
  O.wall([-W, H], [-W, 0], 0, 4.6, [], 2.2);
  O.wall([W, 0], [W, H], 0, 4.6, [], 2.2);
  g.mat(K.stone, 0x9d927d, 0.8);
  for (const s of [-1, 1]) B(s > 0 ? I - 0.04 : -W - 0.04, 4.6, H, s > 0 ? W + 0.04 : -I + 0.04, 4.72, -0.42, 'd');
  /* the niche: tiles on its sides, lime above, a slab over it, the wall with the gate */ const side = (a, b) => {
    g.mat(K.wtile, 0x7d2a34, 0.3);
    O.wall(a, b, 0, 1.35, [], 1);
    g.mat(K.wtile, 0xe9dfc8, 0.3);
    O.wall(a, b, 1.35, 1.5, [], 1);
    g.mat(K.plaster, 0xd6cbb2, 0.9);
    O.wall(a, b, 1.5, 4.12, [], 1);
  };
  side([-N, 0.045], [-N, V]);
  side([N, V], [N, 0.045]);
  g.mat(K.plaster, 0xd6cbb2, 0.9);
  O.wall([-N, V], [N, V], 0, 4.12, [[N - T.gu, N + T.gu, 0, T.gh]], 0.8);
  g.mat(K.stone, 0x8f8674, 0.7);
  B(-T.gu - 0.1, T.gh, V - 0.27, T.gu + 0.1, T.gh + 0.16, V + 0.03);
  for (const s of [-1, 1]) B(s > 0 ? T.gu : -T.gu - 0.1, 0, V - 0.27, s > 0 ? T.gu + 0.1 : -T.gu, T.gh, V + 0.03, 'd');
  g.mat(K.concrete, 0x9a917f, 0.85);
  B(-N - 0.27, 4.12, V - 0.3, N + 0.27, 4.32, -0.5, '');
  raWeather(g, f, 0.8);
  /* the slit beside the neighbour is closed with iron sheet, as everywhere */ g.mat(K.corrugated, [0.3, 0.36, 0.33], 0.65, 0.2);
  for (let i = 0; i < 2; i++) {
    const a = -9.8 + i * 0.43;
    g.quad([a, 0.05, -0.4], [a + 0.45, 0.05, -0.4], [a + 0.45, 2.75 + i * 0.06, -0.4], [a, 2.75 + i * 0.06, -0.4]);
    g.quad([a + 0.45, 0.05, -0.41], [a, 0.05, -0.41], [a, 2.75 + i * 0.06, -0.41], [a + 0.45, 2.75 + i * 0.06, -0.41]);
  }
  g.mat(K.plaster, 0xb0a48c, 0.9);
  B(W, 0, -0.5, W + 0.22, 4.4, -0.3, 'd');
  raPool(g, 0, RAT.pool);
  raHouse(g);
}
RAT.pool = [
  [0, 5.5, 0.8, 0.16, 6.5],
  [0, 3.7, -1.82, 0.2, 5],
];
/* the gallery house: its back wall with the windows is the yard's fourth side */
/* light of a lamp that burns every night, laid on the corners round it: L = [x, y, z, strength, reach] */
function raPool(g, from, L) {
  const p = g.p.a,
    n = g.nr.a,
    s = g.s.a;
  for (let i = from; i < g.v; i++) {
    let e = 0;
    for (const [x, y, z, I, r] of L) {
      const a = x - p[i * 3],
        b = y - p[i * 3 + 1],
        c = z - p[i * 3 + 2],
        d = Math.sqrt(a * a + b * b + c * c) || 0.001;
      if (d < r && b > -0.05)
        e +=
          ((I * Math.max(0, 0.12 + (0.88 * (a * n[i * 4] + b * n[i * 4 + 1] + c * n[i * 4 + 2])) / (127 * d))) / (1 + d * d * 1.1)) *
          (1 - d / r);
    }
    if (e > 0 && !s[i * 4 + 3]) {
      s[i * 4 + 3] = Math.min(s[i * 4] > 17 ? 5 : 60, e * 255);
      const q = Math.min(1, e * 12),
        C = g.c.a;
      C[i * 3 + 1] *= 1 - 0.1 * q;
      C[i * 3 + 2] *= 1 - 0.34 * q;
    }
  }
}
function raHouse(g) {
  const T = RAT,
    O = homeTools(g),
    B = (...a) => g.box(...a),
    H = T.hv,
    U = T.hw,
    E = T.hb,
    hole = (f, off) =>
      T.win.filter(q => q[1] === f).map(q => [q[0] - T.ww / 2 + off, q[0] + T.ww / 2 + off, T.fy[f] + T.sill, T.fy[f] + T.sill + T.wh]);
  let f = g.v;
  g.push();
  g.sub(0, 0, H, 0);
  g.mat(K.basalt, [0.33, 0.35, 0.39], 0.85);
  O.wall([-U, 0], [U, 0], 0, 1.05, [], 1);
  g.mat(K.plaster, 0xa99a80, 0.92);
  O.wall(
    [-U, 0],
    [U, 0],
    1.05,
    T.fy[0] - 0.12,
    [
      [U + 2.4, U + 3.5, 1.05, 3.05],
      [U + 6.45, U + 7.35, 1.05, 2.1],
      [U - 3.3, U - 1.7, 1.2, 2.9],
    ],
    0.9,
  );
  for (let k = 0; k < 3; k++) {
    const y0 = T.fy[k] - 0.12,
      y1 = k < 2 ? T.fy[k + 1] - 0.12 : T.top;
    g.mat(K.plaster, [RAC.house, 0xc9b184, 0xbda06e][k], 0.92);
    O.wall([-U, 0], [U, 0], y0, y1, hole(k, U), 0.8);
    g.mat(K.plaster, 0xd8cbb0, 0.9);
    for (const q of hole(k, 0)) O.reveal(q[0], q[1], q[2], q[3], 0.26);
  }
  /* streaks under the cornices: darker again */ raWeather(g, f, 1.25);
  g.mat(K.stone, 0xb3a588, 0.75);
  for (const y of [T.fy[0], T.fy[1], T.fy[2]]) {
    B(-U - 0.05, y - 0.2, -0.05, U + 0.05, y - 0.08, 0.12, 'b');
    B(-U - 0.02, y - 0.28, -0.05, U + 0.02, y - 0.2, 0.06, 'b');
  }
  B(-U - 0.08, T.top - 0.12, -0.05, U + 0.08, T.top, 0.18, 'b');
  g.pop();
  f = g.v;
  g.mat(K.plaster, 0xb39a6e, 0.93);
  O.wall([U, H], [U, E], 0, T.top, [], 1.8);
  O.wall([-U, E], [-U, H], 0, T.top, [], 1.8);
  O.wall([U, E], [-U, E], 0, T.top, [], 1.8);
  raWeather(g, f, 1.2);
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 6; i++) {
      const x = -6.7 + i * 2.68,
        y = [0.4, 3.3, 6.4, 9.5][k];
      g.mat(K.timber, 0x4a5a50, 0.7);
      B(x - 0.6, y + 0.8, E - 0.05, x + 0.6, y + 2.2, E, 'f');
      g.mat(K.plain, 0x16181a, 0.3);
      B(x - 0.5, y + 0.88, E - 0.06, x + 0.5, y + 2.12, E - 0.05, 'f');
    }
  /* country tiles on a hipped roof, dark ridge */ g.mat(K.tile, [0.5, 0.27, 0.19], 0.85);
  g.hip(-U, E, U, H, T.top + 0.05, 2.5, 0.55);
  g.mat(K.timber, 0x4d3a2b, 0.8);
  B(-U - 0.5, T.top - 0.02, E - 0.5, U + 0.5, T.top + 0.05, H + 0.5, 't');
  g.mat(K.terra, [0.33, 0.15, 0.09], 0.85);
  {
    const x = U + 0.55 - (H - E + 1.1) / 2,
      z = (H + E) / 2,
      y = T.top + 2.56;
    g.tube(
      [
        [-x, y, z],
        [x, y, z],
      ],
      0.09,
      7,
    );
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        g.tube(
          [
            [s * x, y, z],
            [s * (U + 0.55), T.top + 0.08, t > 0 ? H + 0.55 : E - 0.55],
          ],
          0.085,
          6,
        );
  }
}

/* ---------- what is only seen from near ---------- */
/* a mould in which a block of ice froze: galvanised sheet, narrower below, ribs, a strong rim */
function iceCan(g, x, y, z, yaw = 0, k = 1, lie = 0) {
  g.push();
  g.sub(x, y, z, yaw);
  if (lie) g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 0.16, -0.54));
  const L = [
      [0, 0.84, 0],
      [0.05, 0.85, 0],
      [0.35, 0.892, 0],
      [0.36, 0.894, 0.01],
      [0.4, 0.9, 0.01],
      [0.41, 0.902, 0],
      [0.7, 0.942, 0],
      [0.71, 0.944, 0.01],
      [0.75, 0.95, 0.01],
      [0.76, 0.952, 0],
      [1.02, 0.99, 0],
      [1.03, 0.99, 0.014],
      [1.08, 1, 0.014],
    ],
    P = (i, a, b) => [a * (0.28 * L[i][1] + L[i][2]), L[i][0], b * (0.15 * L[i][1] + L[i][2])];
  for (let i = 0; i + 1 < L.length; i++) {
    const s = (0.86 + ((i * 7) % 5) * 0.05) * k,
      r = i < 2 ? 0.8 : 1;
    g.mat(K.galv, [0.52 * s, 0.515 * s * r, 0.49 * s * r * r], 0.5, 0.55);
    for (const [a, b, c, d] of [
      [-1, 1, 1, 1],
      [1, 1, 1, -1],
      [1, -1, -1, -1],
      [-1, -1, -1, 1],
    ])
      g.quad(P(i, a, b), P(i, c, d), P(i + 1, c, d), P(i + 1, a, b));
  }
  g.mat(K.galv, [0.3 * k, 0.3 * k, 0.29 * k], 0.6, 0.4);
  const n = L.length - 1;
  g.quad(P(0, -1, -1), P(0, 1, -1), P(0, 1, 1), P(0, -1, 1));
  const q = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ].map(([a, b]) => {
    const p = P(n, a, b);
    return [p[0] * 0.95, p[1] - (lie ? 0.5 : 0.03), p[2] * 0.9];
  });
  g.quad(...q);
  g.mtx(null);
  g.pop();
}
/* a glass bottle; kind 0 soda with a marble in its neck, 1 tall, 2 round */
function raBottle(g, x, y, z, kind, c, s = 1) {
  const q = srgb(c),
    hue = k => g.mat(K.plain, [q[0] * k, q[1] * k, q[2] * k], 0.05, 0.04),
    P =
      kind === 0
        ? [
            [0.026, 0],
            [0.029, 0.012],
            [0.029, 0.105],
            [0.02, 0.125],
            [0.026, 0.145],
            [0.016, 0.172],
            [0.016, 0.195],
            [0.02, 0.2],
            [0.012, 0.204],
          ]
        : kind === 1
          ? [
              [0.03, 0],
              [0.036, 0.015],
              [0.036, 0.17],
              [0.014, 0.225],
              [0.013, 0.275],
              [0.016, 0.278],
              [0.014, 0.29],
            ]
          : [
              [0.036, 0],
              [0.046, 0.02],
              [0.046, 0.12],
              [0.016, 0.165],
              [0.015, 0.2],
              [0.018, 0.203],
              [0.012, 0.215],
            ],
    W = (a, b) =>
      g.lathe(
        x,
        z,
        P.slice(a, b).map(([r, h]) => [r * s, y + h * s]),
        10,
      );
  /* dark where syrup stands in it, clear above */ hue(0.3);
  W(0, 3);
  hue(0.85);
  W(2);
  const t = P[P.length - 1];
  g.mat(kind ? K.metal : K.plain, kind ? 0xb8a060 : [q[0] * 0.5, q[1] * 0.5, q[2] * 0.5], 0.3, kind ? 0.8 : 0);
  g.lathe(
    x,
    z,
    [
      [(t[0] + 0.003) * s, y + (t[1] - 0.012) * s],
      [(t[0] + 0.003) * s, y + (t[1] + 0.002) * s],
      [0.001, y + (t[1] + 0.003) * s],
    ],
    8,
  );
  if (kind) {
    const w = kind === 1 ? 0.0368 : 0.0468;
    g.mat(K.plain, 0xe2d6b8, 0.75);
    g.lathe(
      x,
      z,
      [
        [w * s, y + 0.045 * s],
        [w * s, y + 0.11 * s],
      ],
      9,
      -PI / 2 - 1.15,
      -PI / 2 + 1.15,
      false,
    );
    g.mat(K.plain, [q[0] * 0.5 + 0.05, q[1] * 0.4, q[2] * 0.4], 0.7);
    g.lathe(
      x,
      z,
      [
        [(w + 0.0004) * s, y + 0.068 * s],
        [(w + 0.0004) * s, y + 0.09 * s],
      ],
      7,
      -PI / 2 - 0.8,
      -PI / 2 + 0.8,
      false,
    );
  }
}
/* an empty tumbler, mouth down: thick bright bottom, bright rim, hardly anything between */
function raGlass(g, x, y, z) {
  g.mat(K.plain, [0.62, 0.7, 0.7], 0.04, 0.1);
  g.lathe(
    x,
    z,
    [
      [0.036, y],
      [0.0365, y + 0.006],
      [0.034, y + 0.008],
    ],
    12,
  );
  g.mat(K.plain, [0.13, 0.155, 0.155], 0.03, 0.12);
  g.lathe(
    x,
    z,
    [
      [0.0345, y + 0.006],
      [0.031, y + 0.086],
    ],
    12,
  );
  g.mat(K.plain, [0.55, 0.64, 0.65], 0.03, 0.1);
  g.lathe(
    x,
    z,
    [
      [0.031, y + 0.084],
      [0.0295, y + 0.102],
      [0.027, y + 0.106],
      [0.001, y + 0.1045],
    ],
    12,
  );
}
/* a cane chair, low, with a round back; looks to +z */
function raChair(g, x, z, yaw, c = 0x64182a) {
  g.push();
  g.sub(x, 0, z, yaw);
  g.mat(K.bamboo, 0xb8905a, 0.6);
  for (const [u, w] of [
    [-0.25, -0.22],
    [0.25, -0.22],
    [-0.27, 0.25],
    [0.27, 0.25],
  ])
    g.tube(
      [
        [u, 0, w],
        [u * 0.95, 0.4, w * 0.95],
      ],
      0.018,
      6,
    );
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const t = -PI * 0.55 + (PI * 1.1 * i) / n;
    g.tube(
      [
        [Math.sin(t) * 0.27, 0.38, -Math.cos(t) * 0.24],
        [Math.sin(t) * 0.33, 0.8 - 0.14 * Math.abs(Math.sin(t)) ** 2, -Math.cos(t) * 0.32],
      ],
      0.011,
      5,
    );
  }
  g.mat(K.bamboo, 0xa57c46, 0.5);
  g.tube(
    Array.from({ length: 13 }, (_, i) => {
      const t = -PI * 0.6 + (PI * 1.2 * i) / 12;
      return [Math.sin(t) * 0.34, 0.81 - 0.14 * Math.sin(t) ** 2, -Math.cos(t) * 0.33];
    }),
    0.02,
    7,
  );
  g.lathe(
    0,
    0,
    [
      [0.001, 0.36],
      [0.29, 0.365],
      [0.3, 0.385],
      [0.28, 0.4],
      [0.001, 0.4],
    ],
    16,
  );
  g.mat(K.cotton, c, 0.9);
  g.lathe(
    0,
    0,
    [
      [0.001, 0.4],
      [0.24, 0.402],
      [0.27, 0.425],
      [0.24, 0.45],
      [0.001, 0.462],
    ],
    16,
  );
  g.pop();
}
/* headphones hanging from a peg, a small light on the ear */
function raPhones(g, x, y, z, yaw, c) {
  g.push();
  g.sub(x, y, z, yaw);
  g.mat(K.plain, 0x17181b, 0.4);
  g.tube(
    Array.from({ length: 9 }, (_, i) => {
      const a = -1.75 + (3.5 * i) / 8;
      return [Math.sin(a) * 0.078, -0.075 + Math.cos(a) * 0.085, 0];
    }),
    0.008,
    5,
  );
  for (const s of [-1, 1]) {
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(s * 0.078, -0.1, 0));
    g.mat(K.leather, 0x222327, 0.7);
    g.lathe(
      0,
      0,
      [
        [0.001, -0.02],
        [0.036, -0.018],
        [0.04, 0],
        [0.036, 0.018],
        [0.001, 0.02],
      ],
      12,
    );
    g.mtx(null);
    g.pop();
    g.mat(K.plain, c, 0.3, 0, 0.55);
    g.ball(s * 0.1, -0.1, 0, 0.006, 0.012, 6, 4);
  }
  g.pop();
}

function* raHall(g) {
  const T = RAT,
    B = (...a) => g.box(...a),
    R = RNG(41),
    I = T.w - T.t,
    rust = (k = 1) => g.mat(K.galv, [0.3 * k, 0.145 * k, 0.085 * k], 0.85, 0.25);
  /* three trusses of angle iron are left of the roof, two purlins that nobody dared to cut down */ for (const v of T.tr) {
    yield;
    const y = T.ty,
      r = T.ridge,
      at = (a, p) => [a * I * (1 - p), lerp(y + 0.12, r, p), v];
    rust(0.85 + R() * 0.3);
    for (const s of [-0.05, 0.05]) beamAt(g, [-I, y, v + s], [I, y, v + s], 0.018, 0.12);
    B(-I, y + 0.05, v - 0.06, I, y + 0.066, v + 0.06);
    beamAt(g, [0, y, v], [0, r, v], 0.06, 0.06);
    for (const a of [-1, 1]) {
      rust(0.8 + R() * 0.4);
      beamAt(g, at(a, 0), at(a, 1), 0.11, 0.1);
      const P = [0, 0.26, 0.5, 0.74];
      for (let i = 1; i < 4; i++) {
        const p = at(a, P[i]);
        beamAt(g, [p[0], y, v], p, 0.05, 0.05);
        beamAt(g, [p[0], y, v], at(a, P[i + 1] ?? 0.97), 0.045, 0.045);
        rust(0.65);
        B(p[0] - 0.12, y - 0.03, v - 0.066, p[0] + 0.12, y + 0.16, v - 0.058);
        B(p[0] - 0.12, y - 0.03, v + 0.058, p[0] + 0.12, y + 0.16, v + 0.066);
      }
      B(a * I - (a > 0 ? 0.4 : 0), y - 0.08, v - 0.13, a * I + (a > 0 ? 0 : 0.4), y + 0.02, v + 0.13);
    }
  }
  yield;
  rust(0.9);
  beamAt(g, [-4.25, 6.1, -0.4], [-4.25, 6.1, -9.9], 0.06, 0.12);
  beamAt(g, [2.1, 6.72, -9.2], [2.1, 6.72, -14.8], 0.06, 0.12);
  beamAt(g, [6.3, 5.5, -0.4], [6.3, 5.42, -4.9], 0.06, 0.12);
  /* a chain hoist over the ramp: with it the blocks were lifted out */ g.mat(K.paint, 0xb8862a, 0.5, 0.3);
  B(1.75, T.ty - 0.42, -14.62, 2.05, T.ty - 0.12, -14.38);
  g.mat(K.metal, 0x4a4743, 0.5, 0.7);
  g.tube(
    [
      [1.9, T.ty - 0.1, -14.5],
      [1.9, T.ty - 0.02, -14.5],
    ],
    0.03,
    6,
  );
  for (const s of [-0.05, 0.05])
    g.tube(
      [
        [1.9 + s, T.ty - 0.42, -14.5],
        [1.9 + s, 2.62, -14.5],
      ],
      0.008,
      5,
    );
  g.tube(
    [
      [1.9, 2.62, -14.5],
      [1.9, 2.52, -14.5],
      [1.95, 2.44, -14.5],
      [1.9, 2.38, -14.5],
      [1.85, 2.42, -14.5],
    ],
    0.014,
    6,
  );
  /* cooling pipes on the west wall, row over row, still white from the last coat of paint */ for (const [a, b] of [
    [-14.1, -9.9],
    [-8.5, -3.2],
  ]) {
    yield;
    for (let i = 0; i < 9; i++) {
      const y = 1.62 + i * 0.2,
        k = 0.75 + R() * 0.3;
      g.mat(K.paint, R() < 0.22 ? [0.36 * k, 0.19 * k, 0.12 * k] : [0.62 * k, 0.66 * k, 0.66 * k], 0.55, 0.2);
      g.tube(
        [
          [-I + 0.16, y, a],
          [-I + 0.16, y, b],
        ],
        0.031,
        7,
      );
      if (i < 8) {
        const e = i & 1 ? a : b,
          s = i & 1 ? -1 : 1;
        g.tube(
          Array.from({ length: 6 }, (_, q) => {
            const t = (q / 5) * PI;
            return [-I + 0.16, y + 0.1 - Math.cos(t) * 0.1, e + s * Math.sin(t) * 0.1];
          }),
          0.031,
          7,
        );
      }
    }
    g.mat(K.metal, 0x5a5650, 0.6, 0.6);
    for (const z of [lerp(a, b, 0.12), lerp(a, b, 0.5), lerp(a, b, 0.88)]) B(-I, 1.52, z - 0.025, -I + 0.12, 3.34, z + 0.025, 'l');
  }
  yield;
  /* the old compressor beside the ramp: a flywheel as high as a man, green paint, a brass plate */ {
    const x = -7.78,
      z = -16.75,
      y = 0.42 + 1.02;
    g.mat(K.concrete, 0x8c8473, 0.8);
    B(-8.5, 0, -18.3, -7.02, 0.42, -15.45, 'd');
    const M = new M4().makeRotationZ(PI / 2).setPosition(x, y, z),
      gr = (k = 1) => g.mat(K.paint, [0.075 * k, 0.16 * k, 0.125 * k], 0.42, 0.2);
    g.push();
    g.mtx(M);
    gr();
    g.lathe(
      0,
      0,
      [
        [0.8, -0.1],
        [0.98, -0.1],
        [0.98, 0.1],
        [0.8, 0.1],
        [0.8, -0.1],
      ],
      40,
      0,
      TAU,
      false,
    );
    g.lathe(
      0,
      0,
      [
        [0.001, -0.16],
        [0.17, -0.16],
        [0.17, 0.16],
        [0.001, 0.16],
      ],
      16,
      0,
      TAU,
      false,
    );
    g.mat(K.metal, 0x8a867e, 0.35, 0.8);
    g.lathe(
      0,
      0,
      [
        [0.982, -0.085],
        [0.986, 0.085],
      ],
      40,
      0,
      TAU,
      false,
    );
    g.lathe(
      0,
      0,
      [
        [0.05, -0.65],
        [0.05, 0.5],
      ],
      12,
      0,
      TAU,
      false,
    );
    g.mtx(null);
    g.pop();
    gr(1.1);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      g.tube(
        [
          [x, y + Math.sin(a) * 0.15, z + Math.cos(a) * 0.15],
          [x, y + Math.sin(a) * 0.84, z + Math.cos(a) * 0.84],
        ],
        0.045,
        7,
        0.032,
      );
    }
    yield;
    gr(0.9);
    g.lathe(
      -7.3,
      z,
      [
        [0.3, 0.42],
        [0.3, 0.55],
        [0.2, 0.6],
        [0.2, 1.18],
        [0.27, 1.24],
        [0.27, 1.62],
        [0.2, 1.72],
        [0.001, 1.74],
      ],
      18,
    );
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(-7.3, 1.44, z));
    g.lathe(
      0,
      0,
      [
        [0.12, -0.5],
        [0.17, -0.5],
        [0.17, -0.44],
        [0.11, -0.42],
        [0.11, 0.42],
        [0.17, 0.44],
        [0.17, 0.5],
        [0.12, 0.5],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    g.mat(K.brass, 0xb89048, 0.3, 0.9);
    B(-7.03, 1.36, z - 0.1, -7.015, 1.5, z + 0.1);
    g.mat(K.paint, [0.5, 0.52, 0.52], 0.5, 0.2);
    g.tube(
      [
        [-7.3, 1.44, z + 0.5],
        [-7.3, 1.44, z + 0.85],
        [-7.6, 2.2, z + 0.95],
        [-8.35, 3.0, z + 1.2],
        [-8.44, 3.2, -14.1],
      ],
      0.04,
      7,
    );
  }
  yield;
  /* brick shows where lime has gone; a fig grows in a crack */ g.push();
  g.sub(-I, 0, -9, PI / 2);
  raBrick(g, -7.6, 3.6, 1.2, 0.8, R);
  raBrick(g, 0.1, 2.0, 0.5, 0.9, R);
  raBrick(g, 7.2, 4.0, 1.0, 0.6, R);
  g.pop();
  yield;
  g.push();
  g.sub(I, 0, -9, -PI / 2);
  raBrick(g, 7.4, 3.3, 1.3, 1.0, R);
  raBrick(g, -7.2, 3.7, 1.4, 0.8, R);
  raBrick(g, 2.5, 4.0, 0.9, 0.5, R);
  g.pop();
  raBrick(g, -3.9, 4.35, 0.8, 0.5, R);
  raBrick(g, 7.9, 2.4, 0.6, 0.9, R);
  raBrick(g, 3.4, 5.9, 0.9, 0.6, R);
  yield;
  /* the wires with their sockets */ g.mat(K.rubber, 0x17171a, 0.8);
  for (const w of T.wire) g.tube(w, 0.0055, 4);
  for (const [i, [x, y, z]] of T.bulb.entries()) {
    if (i % 30 === 0) yield;
    g.mat(K.rubber, 0x1b1b1d, 0.7);
    g.lathe(
      x,
      z,
      [
        [0.01, y + 0.055],
        [0.019, y + 0.05],
        [0.021, y + 0.012],
        [0.016, y + 0.006],
      ],
      7,
    );
  }
}
/* strings of bulbs from the gate over the three trusses to the gallery house; the lamps of bar and gate */
{
  const T = RAT,
    V = [-2.35, ...T.tr, T.hv + 0.04],
    Y = [4.35, T.ty - 0.08, T.ty - 0.08, T.ty - 0.08, 5.35];
  T.wire = [];
  for (let s = 0; s < 7; s++) {
    const u = -6 + s * 2;
    for (let k = 0; k < 4; k++) {
      const a = V[k],
        b = V[k + 1],
        n = k ? 5 : 2,
        sag = k ? 0.42 : 0.1,
        P = t => [u + Math.sin(t * PI) * 0.05 * (s & 1 ? 1 : -1), lerp(Y[k], Y[k + 1], t) - Math.sin(t * PI) * sag, lerp(a, b, t)];
      T.wire.push(Array.from({ length: 9 }, (_, i) => P(i / 8)));
      for (let i = 0; i < n; i++) {
        const q = P((i + 0.5) / n);
        T.bulb.push([q[0], q[1] - 0.062, q[2]]);
      }
    }
  }
}

function* raStage(g) {
  const T = RAT,
    [a, b, c, d, h] = T.ramp,
    S = T.st,
    B = (...q) => g.box(...q),
    R = RNG(7);
  /* black stone with an iron edge, halves of lorry tyres so that nothing breaks when a cart bumps in */ g.mat(
    K.basalt,
    [0.36, 0.38, 0.42],
    0.8,
  );
  B(a, 0, c, b, h - 0.1, d, 'dbt');
  for (let i = 0; i < 6; i++) {
    const k = 0.85 + R() * 0.25;
    g.mat(K.concrete, [0.33 * k, 0.31 * k, 0.28 * k], 0.55);
    const x = lerp(a, b, i / 6),
      y = lerp(a, b, (i + 1) / 6);
    g.quad([x, h, d], [y, h, d], [y, h, c], [x, h, c]);
  }
  g.mat(K.metal, 0x6e675e, 0.5, 0.7);
  B(a - 0.02, h - 0.1, d - 0.02, b + 0.02, h + 0.002, d + 0.03, 'b');
  B(a - 0.03, h - 0.1, c, a + 0.02, h + 0.002, d, '');
  B(b - 0.02, h - 0.1, c, b + 0.03, h + 0.002, d, '');
  yield;
  for (const x of [-3.6, -1.2, 1.2, 3.6]) {
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 0.52, d + 0.03));
    g.mat(K.rubber, 0x1f1f22, 0.9);
    g.lathe(
      0,
      0,
      [
        [0.42, 0],
        [0.41, 0.06],
        [0.36, 0.12],
        [0.3, 0.135],
        [0.24, 0.12],
        [0.2, 0.07],
        [0.18, 0],
      ],
      26,
    );
    g.mtx(null);
    g.pop();
  }
  for (let i = 0; i < 5; i++) {
    const x = S[0] + (i * (S[1] - S[0])) / 5;
    g.mat(K.stone, 0x8e8573, 0.75);
    B(x, 0, S[2], x + (S[1] - S[0]) / 5 + 0.02, (h * (i + 1)) / 5 - 0.004, S[3], 'dr');
  }
  g.mat(K.paint, 0x46685e, 0.5, 0.2);
  for (const z of [S[2] + 0.03, S[3] - 0.03]) {
    g.tube(
      [
        [S[0] + 0.05, 0.1, z],
        [S[0] + 0.05, 0.95, z],
        [S[1] + 0.05, h + 0.92, z],
        [S[1] + 0.05, h, z],
      ],
      0.018,
      6,
    );
  }
  yield;
  /* the table of the music: a door on two moulds, two turntables, a mixer, a lamp, a flask of tea */ const tz = -17.0;
  iceCan(g, -0.95, h, tz, PI / 2, 0.9);
  iceCan(g, 0.95, h, tz, PI / 2, 1);
  g.mat(K.timber, [0.5, 0.34, 0.21], 0.5);
  const ty = h + 1.1;
  B(-1.45, ty - 0.035, tz - 0.36, 1.45, ty, tz + 0.36);
  for (const s of [-1, 1]) {
    const x = s * 0.72;
    g.mat(K.plain, 0x1c1d21, 0.45);
    B(x - 0.225, ty, tz - 0.18, x + 0.225, ty + 0.085, tz + 0.18);
    g.mat(K.metal, 0xa9abb0, 0.25, 0.9);
    g.lathe(
      x - 0.04,
      tz,
      [
        [0.152, ty + 0.085],
        [0.158, ty + 0.1],
        [0.001, ty + 0.101],
      ],
      26,
    );
    g.mat(K.plain, 0x0b0b0d, 0.22);
    g.lathe(
      x - 0.04,
      tz,
      [
        [0.148, ty + 0.102],
        [0.148, ty + 0.105],
        [0.052, ty + 0.1055],
      ],
      26,
    );
    g.mat(K.plain, RAC.wine, 0.5);
    g.disc(x - 0.04, ty + 0.106, tz, 0.05, 14);
    g.mat(K.metal, 0xb8bbc0, 0.3, 0.9);
    g.tube(
      [
        [x + 0.17, ty + 0.12, tz - 0.13],
        [x + 0.175, ty + 0.122, tz + 0.04],
        [x + 0.1, ty + 0.112, tz + 0.1],
      ],
      0.006,
      5,
    );
    g.lathe(
      x + 0.17,
      tz - 0.13,
      [
        [0.026, ty + 0.085],
        [0.026, ty + 0.125],
        [0.001, ty + 0.127],
      ],
      10,
    );
  }
  yield;
  g.mat(K.plain, 0x232429, 0.4);
  B(-0.15, ty, tz - 0.17, 0.15, ty + 0.095, tz + 0.17);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      g.mat(K.plain, i === 3 ? 0xb8b8b8 : 0x3d3f45, 0.4);
      g.lathe(
        -0.105 + i * 0.07,
        tz - 0.12 + j * 0.055,
        [
          [0.012, ty + 0.095],
          [0.011, ty + 0.112],
          [0.001, ty + 0.113],
        ],
        8,
      );
    }
  for (let i = 0; i < 8; i++) {
    g.mat(K.plain, i > 5 ? 0xff3a20 : i > 3 ? 0xffc040 : 0x40e070, 0.3, 0, 0.45);
    B(-0.012, ty + 0.096, tz + 0.02 + i * 0.016, 0.012, ty + 0.098, tz + 0.031 + i * 0.016, 'd');
  }
  g.mat(K.metal, 0x37393d, 0.4, 0.5);
  g.tube(
    [
      [1.25, ty, tz - 0.1],
      [1.25, ty + 0.34, tz - 0.12],
      [1.12, ty + 0.42, tz - 0.1],
    ],
    0.008,
    6,
  );
  g.mat(K.paint, RAC.wine, 0.4);
  g.lathe(
    1.09,
    tz - 0.1,
    [
      [0.055, ty + 0.36],
      [0.02, ty + 0.43],
      [0.001, ty + 0.435],
    ],
    14,
  );
  g.mat(K.metal, 0xb9bdc2, 0.25, 0.9);
  g.lathe(
    -1.25,
    tz + 0.05,
    [
      [0.042, ty],
      [0.046, ty + 0.2],
      [0.034, ty + 0.225],
      [0.034, ty + 0.26],
      [0.001, ty + 0.262],
    ],
    14,
  );
  raPhones(g, 0.3, ty + 0.18, tz + 0.12, 0.4, 0x40a0ff);
  yield;
  /* records in a crate, cables, four boxes that make the noise */ g.mat(K.timber, [0.55, 0.41, 0.26], 0.8);
  B(-2.15, h, -17.35, -1.7, h + 0.33, -16.95, 't');
  for (let i = 0; i < 15; i++) {
    const c = [0x8a2f28, 0x2f5a6a, 0xd8b45a, 0x3a3a3c, 0xe0d8c4][i % 5];
    g.mat(K.carton, c, 0.8);
    B(-2.11 + i * 0.026, h + 0.02, -17.31, -2.095 + i * 0.026, h + 0.345 + (i % 3) * 0.01, -17);
  }
  g.mat(K.rubber, 0x141416, 0.8);
  for (const s of [-1, 1])
    g.tube(
      [
        [s * 0.4, ty - 0.04, tz - 0.2],
        [s * 0.7, h + 0.02, tz - 0.5],
        [s * 2.2, h + 0.015, -17.6],
        [s * 3.6, h + 0.02, -16.7],
        [s * 3.8, h + 0.5, -16.1],
      ],
      0.011,
      5,
    );
  for (const s of [-1, 1])
    for (let k = 0; k < 2; k++) {
      yield;
      const x = s * 3.85,
        y = h + k * 0.92,
        z = -15.78,
        w = k ? 0.31 : 0.36;
      g.mat(K.wood, 0x19191b, 0.7);
      B(x - w, y, z - 0.34, x + w, y + 0.9, z + 0.34);
      g.mat(K.metal, 0x55575b, 0.5, 0.6);
      for (const p of [-1, 1]) for (const q of [y, y + 0.84]) B(x + p * w - 0.035, q, z + 0.3, x + p * w + 0.035, q + 0.06, z + 0.355);
      const cone = (cy, r) => {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, cy, z + 0.345));
        g.mat(K.metal, 0x6a6c70, 0.35, 0.8);
        g.lathe(
          0,
          0,
          [
            [r * 1.08, 0],
            [r * 1.07, 0.012],
            [r, 0.014],
          ],
          26,
        );
        g.mat(K.rubber, 0x2c2d31, 0.5);
        g.lathe(
          0,
          0,
          [
            [r, 0.012],
            [r * 0.97, 0.026],
            [r * 0.86, 0.02],
            [r * 0.8, 0.002],
          ],
          26,
        );
        g.mat(K.plain, 0x4a4b50, 0.75);
        g.lathe(
          0,
          0,
          [
            [r * 0.8, 0.002],
            [r * 0.3, 0.008],
          ],
          26,
        );
        g.mat(K.plain, 0x2a2b2e, 0.3);
        g.lathe(
          0,
          0,
          [
            [r * 0.31, 0.009],
            [r * 0.24, 0.035],
            [0.001, 0.045],
          ],
          18,
        );
        g.mtx(null);
        g.pop();
      };
      if (k) {
        cone(y + 0.32, 0.23);
        cone(y + 0.7, 0.1);
      } else cone(y + 0.45, 0.3);
      g.mat(K.plain, 0xff3018, 0.3, 0, 0.4);
      B(x + w - 0.07, y + 0.05, z + 0.34, x + w - 0.05, y + 0.07, z + 0.346);
    }
  yield;
  /* an iron door and an arch walled up, where the blocks came out of the cold store */ g.mat(K.metal, [0.075, 0.105, 0.095], 0.55, 0.3);
  B(2.4, h, T.hv - 0.1, 3.5, 3.05, T.hv - 0.04, 'd');
  g.mat(K.metal, 0x6a5a4c, 0.7, 0.5);
  for (const y of [1.3, 1.95, 2.6]) B(2.42, y, T.hv - 0.04, 3.48, y + 0.07, T.hv - 0.015);
  B(3.28, 2.0, T.hv - 0.04, 3.34, 2.28, T.hv + 0.03);
  g.mat(K.brick, [0.56, 0.74, 0.76], 0.95);
  g.push();
  g.sub(0, 0, T.hv, 0);
  homeTools(g).wall([-3.3, -0.12], [-1.7, -0.12], 1.2, 2.9, [], 0.6);
  homeTools(g).reveal(-3.3, -1.7, 1.2, 2.9, 0.12);
  homeTools(g).reveal(2.4, 3.5, 1.05, 3.05, 0.12);
  homeTools(g).reveal(6.45, 7.35, 1.05, 2.1, 0.12);
  g.mat(K.brick, [0.52, 0.7, 0.72], 0.95);
  homeTools(g).wall([6.45, -0.12], [7.35, -0.12], 1.05, 2.1, [], 0.5);
  g.pop();
}
function* raBar(g) {
  const T = RAT,
    [a, b, c, d] = T.bar,
    B = (...q) => g.box(...q),
    R = RNG(23),
    I = T.w - T.t;
  /* ten moulds in a row carry the counter; on it zinc, before it a rail for the feet */ for (let i = 0; i < 10; i++) {
    iceCan(g, a + 0.2, 0, c + 0.3 + i * 0.6, PI / 2, 0.82 + R() * 0.3);
    if (i % 3 === 2) yield;
  }
  for (const z of [c, d]) iceCan(g, a + 0.5, 0, z + (z === c ? 0.17 : -0.17), 0, 0.95);
  g.mat(K.timber, [0.5, 0.33, 0.2], 0.5);
  B(a - 0.1, 1.08, c - 0.06, b, 1.125, d + 0.06);
  g.mat(K.galv, 0xb9bab4, 0.28, 0.8);
  B(a - 0.115, 1.125, c - 0.075, b + 0.01, 1.137, d + 0.075);
  g.tube(
    [
      [a - 0.115, 1.112, c - 0.07],
      [a - 0.115, 1.112, d + 0.07],
    ],
    0.022,
    8,
  );
  g.mat(K.brass, 0xb08a44, 0.3, 0.9);
  g.tube(
    [
      [a - 0.2, 0.19, c + 0.1],
      [a - 0.2, 0.19, d - 0.1],
    ],
    0.022,
    8,
  );
  for (let i = 0; i < 4; i++) {
    const z = lerp(c + 0.3, d - 0.3, i / 3);
    g.tube(
      [
        [a - 0.2, 0.19, z],
        [a - 0.02, 0.24, z],
      ],
      0.014,
      6,
    );
  }
  yield;
  /* what stands on it: tumblers upside down on a cloth, limes, a jar of straws, bottles with a marble in the neck */ const y = 1.137;
  g.mat(K.cotton, 0xd8cdb4, 0.9);
  B(6.72, y, -9.25, 7.02, y + 0.004, -8.45, 'd');
  for (let i = 0; i < 12; i++) raGlass(g, 6.77 + (i % 3) * 0.088, y + 0.004, -9.18 + Math.floor(i / 3) * 0.19 + (i % 3) * 0.02);
  yield;
  for (let i = 0; i < 9; i++) {
    g.mat(K.plain, i % 3 ? 0x7d9a30 : 0xa8b840, 0.5);
    g.ball(6.78 + (i % 3) * 0.05, y + 0.028 + (i > 5 ? 0.035 : 0), -10.62 + (((i / 3) | 0) % 2) * 0.05, 0.025, 0.025, 8, 5, undefined, -1);
  }
  g.mat(K.galv, 0x9fa29e, 0.4, 0.6);
  g.lathe(
    6.83,
    -10.6,
    [
      [0.13, y],
      [0.15, y + 0.03],
      [0.145, y + 0.03],
      [0.12, y + 0.008],
      [0.001, y + 0.008],
    ],
    18,
  );
  for (let i = 0; i < 7; i++) raBottle(g, 6.62 + (i % 2) * 0.08, y, -12.6 + i * 0.11, 0, [0x4f9a8c, 0x5fa39a, 0x3f8a7a][i % 3]);
  g.mat(K.jar, 0xffffff, 0.2);
  g.mat(K.plain, 0xcfd8d4, 0.1);
  g.lathe(
    6.95,
    -11.3,
    [
      [0.045, y],
      [0.05, y + 0.02],
      [0.05, y + 0.15],
      [0.045, y + 0.16],
    ],
    12,
  );
  for (let i = 0; i < 9; i++) {
    g.mat(K.plain, i & 1 ? 0xb8283a : 0xe8dcc0, 0.6);
    g.tube(
      [
        [6.95 + R.r(-0.02, 0.02), y + 0.02, -11.3 + R.r(-0.02, 0.02)],
        [6.95 + R.r(-0.05, 0.05), y + 0.27, -11.3 + R.r(-0.05, 0.05)],
      ],
      0.0035,
      4,
    );
  }
}
function* raShelf(g) {
  const T = RAT,
    B = (...q) => g.box(...q),
    R = RNG(29),
    I = T.w - T.t;
  /* behind it: planks on moulds that lie on their side, bottles of syrup in rows, a tub with a block of ice, crates of soda */ for (const z of [
    -12.7, -10.4, -8.1,
  ]) {
    yield;
    for (let k = 0; k < 3; k++) iceCan(g, I - 0.3, 0.01 + k * 0.325, z + (k & 1 ? 0.05 : -0.04), 0, 0.7 + R() * 0.2, 1);
  }
  g.mat(K.timber, [0.46, 0.31, 0.19], 0.55);
  for (const s of [1.03, 1.43, 1.83]) B(I - 0.36, s - 0.04, -13.3, I, s, -7.5, 'r');
  g.mat(K.timber, [0.38, 0.25, 0.15], 0.6);
  for (const z of [-13.28, -10.42, -7.56]) B(I - 0.34, 1.03, z, I, 2.12, z + 0.04, 'r');
  {
    const col = [0x6d1626, 0x8a2f1c, 0xc88a2a, 0x3f6a34, 0x5fa39a, 0x4a2a1a, 0xd8c8a0, 0x7a3a5a];
    for (let s = 0; s < 3; s++)
      for (let i = 0; i < 26; i++) {
        if (i % 5 === 0) yield;
        if (R() < 0.1) continue;
        raBottle(
          g,
          I - 0.13 - (i & 1) * 0.11,
          1.03 + s * 0.4,
          -13.05 + i * 0.207 + R.r(-0.02, 0.02),
          s === 1 ? 2 : s === 0 ? 0 : 1,
          col[(((i / 4) | 0) * 3) % 8],
          0.98 + R() * 0.08,
        );
      }
  }
  g.mat(K.galv, 0x8f928e, 0.45, 0.6);
  g.lathe(
    7.6,
    -6.75,
    [
      [0.28, 0],
      [0.36, 0.42],
      [0.38, 0.42],
      [0.35, 0.4],
      [0.27, 0.05],
      [0.001, 0.05],
    ],
    22,
  );
  g.push();
  g.sub(7.6, 0, -6.75, 0.3);
  /* clear at the edges, milky inside, a crack through it */ for (const [yaw, w, d] of [
    [0, 0.24, 0.14],
    [PI, 0.24, 0.14],
    [PI / 2, 0.14, 0.24],
    [-PI / 2, 0.14, 0.24],
  ]) {
    g.push();
    g.sub(0, 0, 0, yaw);
    g.mat(K.plain, [0.34, 0.47, 0.51], 0.035, 0, 0.01);
    g.sheet(
      9,
      14,
      (u, v) => {
        const x = (u - 0.5) * 2,
          q = Math.exp(-x * x * 2.6) * (0.5 + 0.5 * Math.sin(v * 9 + x * 2 + yaw)),
          e = 1 - 0.1 * Math.abs(x) ** 9;
        return [
          x * w * (0.985 + 0.02 * Math.sin(v * 7 + yaw)),
          0.98 - v * 0.88 - 0.012 * Math.abs(x) ** 6 * (v < 0.1 ? 1 : 0),
          d * e + 0.004 * Math.sin(v * 11 + x * 5 + yaw),
          0.62 + 1.15 * q + (Math.abs(x * 0.8 + v * 0.9 - 0.62) < 0.05 ? 0.7 : 0),
        ];
      },
      (u, v) => [u, v],
    );
    g.pop();
  }
  g.mat(K.plain, [0.62, 0.74, 0.77], 0.05, 0, 0.012);
  g.quad([-0.235, 0.975, 0.135], [0.235, 0.975, 0.135], [0.235, 0.975, -0.135], [-0.235, 0.975, -0.135]);
  g.pop();
  for (let k = 0; k < 3; k++) {
    yield;
    const y0 = k * 0.27;
    g.mat(K.timber, [0.56, 0.41, 0.24], 0.8);
    for (const e of [-14.28, -13.9]) B(6.5, y0, e, 7.1, y0 + 0.22, e + 0.018);
    for (const e of [6.5, 7.08]) B(e, y0, -14.28, e + 0.018, y0 + 0.22, -13.88);
    B(6.5, y0, -14.28, 7.1, y0 + 0.015, -13.88);
    for (let i = 0; i < 24; i++) raBottle(g, 6.55 + (i % 6) * 0.098, y0 + 0.02, -14.22 + ((i / 6) | 0) * 0.1, 0, 0x4f9a8c, 1.05);
  }
  yield;
  /* its own tin roof on three posts, lamps with enamel shades */ const n = 9;
  for (let i = 0; i < n; i++) {
    const z0 = -14.1 + i * 0.79,
      z1 = z0 + 0.84,
      k = 0.7 + R() * 0.3;
    g.mat(K.corrugated, R() < 0.3 ? [0.4 * k, 0.24 * k, 0.17 * k] : [0.52 * k, 0.52 * k, 0.5 * k], 0.6, 0.3);
    g.quad([5.6, 2.62, z1], [I, 3.2, z1], [I, 3.2, z0], [5.6, 2.62, z0]);
    g.quad([5.6, 2.612, z0], [I, 3.192, z0], [I, 3.192, z1], [5.6, 2.612, z1]);
  }
  g.mat(K.metal, 0x4c5450, 0.55, 0.5);
  for (const z of [-14, -10.5, -7.1]) {
    g.tube(
      [
        [5.75, 0, z],
        [5.75, 2.63, z],
      ],
      0.032,
      8,
    );
    beamAt(g, [5.7, 2.6, z], [I, 3.16, z], 0.05, 0.06);
  }
  beamAt(g, [5.75, 2.6, -14.05], [5.75, 2.6, -6.95], 0.05, 0.07);
  for (const [x, y, z] of T.lamp) {
    g.mat(K.rubber, 0x1b1b1d, 0.7);
    g.tube(
      [
        [x, y + 0.2, z],
        [x, 2.82, z],
      ],
      0.006,
      4,
    );
    g.mat(K.plain, 0x2f5a4c, 0.22, 0.05);
    g.lathe(
      x,
      z,
      [
        [0.17, y - 0.01],
        [0.12, y + 0.075],
        [0.045, y + 0.13],
        [0.03, y + 0.2],
        [0.001, y + 0.205],
      ],
      18,
    );
    g.mat(K.plain, 0xece6d4, 0.35, 0, 0.035);
    g.lathe(
      x,
      z,
      [
        [0.045, y + 0.125],
        [0.12, y + 0.07],
        [0.168, y - 0.012],
      ],
      18,
    );
  }
}
RAT.lamp = [
  [6.7, 2.1, -12.2],
  [6.7, 2.1, -10.4],
  [6.7, 2.1, -8.6],
];

function* raTables(g) {
  const T = RAT,
    B = (...q) => g.box(...q),
    R = RNG(31),
    I = T.w - T.t; /* the two good tables: a bench under the pipes, a low round table with a lamp, three cane chairs */
  for (const [x, z] of [T.one, T.six]) {
    yield;
    g.mat(K.timber, [0.42, 0.28, 0.18], 0.5);
    B(-I + 0.08, 0, z - 1.28, -7.86, 0.34, z + 1.28, 'dl');
    B(-I + 0.06, 0.34, z - 1.3, -7.84, 0.37, z + 1.3, 'l');
    g.mat(K.cotton, RAC.wine, 0.92);
    for (let i = 0; i < 3; i++) {
      const c = z - 0.84 + i * 0.84;
      g.push();
      g.sub(-8.16, 0, c, 0);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.37],
          [0.39, 0.372],
          [0.415, 0.41],
          [0.39, 0.445],
          [0.001, 0.462],
        ],
        20,
        0,
        TAU,
        true,
        0.97,
      );
      g.pop();
      g.mat(K.cotton, i & 1 ? 0xa87a2c : 0x5e1a2a, 0.92);
      g.push();
      g.mtx(new M4().makeRotationZ(-0.18).setPosition(-8.41, 0.68, c));
      B(-0.055, -0.2, -0.33, 0.055, 0.2, 0.33);
      g.mtx(null);
      g.pop();
      g.mat(K.cotton, RAC.wine, 0.92);
    }
    yield;
    g.mat(K.timber, [0.36, 0.22, 0.13], 0.3);
    g.lathe(
      x,
      z,
      [
        [0.24, 0],
        [0.22, 0.03],
        [0.05, 0.06],
        [0.045, 0.47],
        [0.16, 0.5],
        [0.46, 0.505],
        [0.48, 0.52],
        [0.46, 0.545],
        [0.001, 0.545],
      ],
      26,
    );
    g.mat(K.brass, 0xc09a4c, 0.28, 0.9);
    g.lathe(
      x,
      z,
      [
        [0.481, 0.512],
        [0.486, 0.52],
        [0.481, 0.53],
      ],
      26,
    );
    g.lathe(
      x - 0.1,
      z + 0.08,
      [
        [0.05, 0.545],
        [0.05, 0.555],
        [0.012, 0.57],
        [0.012, 0.74],
        [0.02, 0.75],
      ],
      14,
    );
    g.mat(K.brass, 0xc09a4c, 0.28, 0.9);
    g.tube(
      [
        [x + 0.2, 0.545, z - 0.2],
        [x + 0.2, 0.74, z - 0.2],
      ],
      0.006,
      6,
    );
    g.lathe(
      x + 0.2,
      z - 0.2,
      [
        [0.04, 0.545],
        [0.035, 0.55],
        [0.001, 0.552],
      ],
      12,
    );
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3 + 1;
      g.mat(K.plain, 0xbcd0d2, 0.06, 0.1);
      g.lathe(
        x + Math.sin(a) * 0.3,
        z + Math.cos(a) * 0.3,
        [
          [0.028, 0.545],
          [0.033, 0.64],
          [0.03, 0.64],
          [0.025, 0.553],
          [0.001, 0.553],
        ],
        10,
      );
      g.mat(K.plain, i & 1 ? 0x8a2030 : 0xc8b060, 0.1);
      g.disc(x + Math.sin(a) * 0.3, 0.61, z + Math.cos(a) * 0.3, 0.029, 10);
    }
    g.mat(K.brass, 0xa8873e, 0.35, 0.85);
    g.lathe(
      x + 0.05,
      z + 0.26,
      [
        [0.09, 0.545],
        [0.12, 0.57],
        [0.115, 0.57],
        [0.085, 0.552],
        [0.001, 0.552],
      ],
      16,
    );
    for (let i = 0; i < 14; i++) {
      g.mat(K.plain, [0.45, 0.28, 0.12], 0.8);
      const a = i * 2.4,
        q = 0.02 + (i % 4) * 0.02;
      g.ball(x + 0.05 + Math.sin(a) * q, 0.562, z + 0.26 + Math.cos(a) * q, 0.011, 0.009, 5, 3);
    }
    yield;
    raChair(g, x + 1.02, z - 0.82, -PI / 2 + 0.12);
    raChair(g, x + 1.08, z, -PI / 2);
    raChair(g, x + 1.02, z + 0.82, -PI / 2 - 0.12);
  }
  /* three drums with a lid of teak for everybody else */ for (const z of T.drum) {
    yield;
    const x = -6.2,
      c = [0x3f6472, 0x8a5a2c, 0x5b6a4a][T.drum.indexOf(z)];
    g.mat(K.paint, c, 0.5, 0.3);
    g.lathe(
      x,
      z,
      [
        [0.27, 0],
        [0.285, 0.02],
        [0.28, 0.04],
        [0.28, 0.32],
        [0.292, 0.335],
        [0.28, 0.35],
        [0.28, 0.66],
        [0.292, 0.675],
        [0.28, 0.69],
        [0.28, 0.98],
        [0.29, 1],
      ],
      22,
    );
    g.mat(K.timber, [0.5, 0.34, 0.2], 0.4);
    g.lathe(
      x,
      z,
      [
        [0.001, 1],
        [0.36, 1],
        [0.37, 1.02],
        [0.36, 1.04],
        [0.001, 1.04],
      ],
      24,
    );
    g.mat(K.plain, 0xe8e0cc, 0.4);
    g.lathe(
      x - 0.1,
      z + 0.1,
      [
        [0.05, 1.04],
        [0.06, 1.06],
        [0.055, 1.06],
        [0.045, 1.045],
        [0.001, 1.045],
      ],
      12,
    );
    raBottle(g, x + 0.12, 1.04, z - 0.08, 0, 0x4f9a8c);
    raBottle(g, x + 0.02, 1.04, z - 0.18, 0, 0x5fa39a);
  }
}
RAT.drum = [-7.6, -9.15, -10.7];

function* raHut(g) {
  const T = RAT,
    [a, b, c, d] = T.hut,
    [h0, h1] = T.hatch,
    B = (...q) => g.box(...q),
    R = RNG(61),
    O = homeTools(g),
    I = T.w - T.t; /* the cloakroom is made of the old doors of the cold store: no two boards have the same colour */
  const col = [0x8fa89a, 0xb59a6c, 0x7f98a4, 0xa88a72, 0x9aa58c, 0xc2b48e],
    board = (x0, z0, x1, z1, y0, y1) => {
      const L = hyp(x1 - x0, z1 - z0),
        n = Math.max(1, Math.round(L / 0.16)),
        dx = (x1 - x0) / n,
        dz = (z1 - z0) / n;
      for (let i = 0; i < n; i++) {
        const k = 0.8 + R() * 0.35,
          q = srgb(col[(((i / 5) | 0) * 5) % 6]).map(v => v * k),
          p = [x0 + dx * i, z0 + dz * i],
          r = [x0 + dx * (i + 0.96), z0 + dz * (i + 0.96)];
        g.mat(i % 5 === 2 ? K.timber : K.paint, q, 0.7, 0.05);
        g.quad([p[0], y0, p[1]], [r[0], y0, r[1]], [r[0], y1, r[1]], [p[0], y1, p[1]]);
      }
    };
  board(a, c, a, h0, 0, 2.4);
  board(a, h1, a, d, 0, 2.4);
  board(a, h0, a, h1, 0, 1.03);
  board(a, h0, a, h1, 2.1, 2.4);
  board(I, c, a, c, 0, 2.4);
  board(a, d, I, d, 0, 2.4);
  g.mat(K.timber, [0.42, 0.33, 0.24], 0.8);
  O.wall([a + 0.04, h0], [a + 0.04, c], 0, 2.4, [], 1);
  O.wall([a + 0.04, d], [a + 0.04, h1], 0, 2.4, [], 1);
  O.wall([a + 0.04, h1], [a + 0.04, h0], 0, 1.03, [], 1);
  O.wall([a, c + 0.04], [I, c + 0.04], 0, 2.4, [], 1);
  O.wall([I, d - 0.04], [a, d - 0.04], 0, 2.4, [], 1);
  yield;
  g.mat(K.timber, [0.46, 0.31, 0.19], 0.5);
  B(a - 0.22, 1.03, h0 - 0.06, a + 0.22, 1.075, h1 + 0.06);
  for (const z of [h0, h1 - 0.05]) B(a - 0.02, 1.05, z, a + 0.06, 2.12, z + 0.05);
  B(a - 0.02, 2.08, h0, a + 0.06, 2.14, h1);
  /* a flap that is propped up */ g.mat(K.paint, 0x8fa89a, 0.6, 0.05);
  g.quad([a - 0.02, 2.12, h0 + 0.02], [a - 0.02, 2.12, h1 - 0.02], [a - 0.75, 2.36, h1 - 0.02], [a - 0.75, 2.36, h0 + 0.02]);
  g.quad([a - 0.02, 2.105, h1 - 0.02], [a - 0.02, 2.105, h0 + 0.02], [a - 0.75, 2.345, h0 + 0.02], [a - 0.75, 2.345, h1 - 0.02]);
  g.mat(K.metal, 0x55524d, 0.5, 0.6);
  g.tube(
    [
      [a - 0.02, 1.75, h0 + 0.06],
      [a - 0.68, 2.33, h0 + 0.06],
    ],
    0.008,
    5,
  );
  yield;
  /* pegs with brass tokens, shelves with helmets, bags, umbrellas */ g.mat(K.timber, [0.5, 0.37, 0.24], 0.7);
  for (const y of [0.5, 1.05, 1.6]) B(I - 0.42, y - 0.03, c + 0.1, I, y, d - 0.1, 'r');
  {
    const bag = (x, y, z, w, h, q) => {
        g.mat(K.canvas, q, 0.9);
        g.push();
        g.sub(x, y, z, R.r(-0.2, 0.2));
        g.lathe(
          0,
          0,
          [
            [w * 0.8, 0],
            [w, h * 0.2],
            [w * 0.96, h * 0.7],
            [w * 0.5, h],
            [0.001, h],
          ],
          12,
          0,
          TAU,
          true,
          0.55,
        );
        g.tube(
          [
            [-w * 0.4, h * 0.9, 0],
            [0, h * 1.4, 0],
            [w * 0.4, h * 0.9, 0],
          ],
          0.008,
          5,
        );
        g.pop();
      },
      hel = (x, y, z, q) => {
        g.mat(K.paint, q, 0.2, 0.1);
        g.ball(x, y + 0.1, z, 0.125, 0.13, 14, 8, undefined, -0.7);
        g.mat(K.plain, 0x101215, 0.08);
        g.lathe(
          x,
          z,
          [
            [0.129, y + 0.08],
            [0.128, y + 0.16],
          ],
          8,
          -PI / 2 - 0.9,
          -PI / 2 + 0.9,
        );
      };
    for (let i = 0; i < 8; i++) {
      if (i % 3 === 0) yield;
      hel(I - 0.2, 1.05, c + 0.36 + i * 0.31, [0x8a1f1f, 0x20242a, 0xe0e0dc, 0x2a4a7a, 0x20242a, 0xc8a02a, 0x3a3f46, 0x9a2f1f][i]);
    }
    yield;
    for (let i = 0; i < 7; i++)
      bag(I - 0.2, 0.5, c + 0.36 + i * 0.36, 0.13, 0.26, [0x4a5a3a, 0x7a3a2a, 0x2a3a5a, 0x8a7a5a, 0x5a2a4a, 0x3a3a3c, 0x9a7a3a][i]);
    yield;
    for (let i = 0; i < 6; i++)
      bag(I - 0.2, 1.6, c + 0.4 + i * 0.42, 0.15, 0.24, [0x6a4a2a, 0x2a4a4a, 0x7a2a2a, 0x3a3a4a, 0x8a6a4a, 0x4a4a2a][i]);
  }
  yield;
  g.mat(K.timber, 0x4d3826, 0.6);
  B(a + 0.05, 1.35, c + 0.06, b - 0.5, 1.95, c + 0.075);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 12; i++) {
      g.mat(K.brass, 0xc09a48, 0.3, 0.9);
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(a + 0.2 + i * 0.145, 1.45 + j * 0.13, c + 0.08));
      g.lathe(
        0,
        0,
        [
          [0.024, 0],
          [0.024, 0.004],
          [0.001, 0.005],
        ],
        10,
      );
      g.mtx(null);
      g.pop();
    }
  /* tin on top; on the side towards the yard the headphones hang in rows */ g.mat(K.corrugated, 0x9c968a, 0.6, 0.2);
  g.quad([a - 0.18, 2.42, d + 0.1], [I, 2.74, d + 0.1], [I, 2.74, c - 0.12], [a - 0.18, 2.42, c - 0.12]);
  g.quad([a - 0.18, 2.41, c - 0.12], [I, 2.73, c - 0.12], [I, 2.73, d + 0.1], [a - 0.18, 2.41, d + 0.1]);
  g.mat(K.timber, [0.34, 0.24, 0.16], 0.6);
  B(a + 0.12, 0.78, c - 0.03, b - 0.16, 2.16, c - 0.002, 'f');
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 9; i++) {
      if (i % 4 === 0) yield;
      g.mat(K.metal, 0x8a8a86, 0.4, 0.7);
      const x = a + 0.26 + i * 0.236,
        y = 2.05 - j * 0.255;
      g.tube(
        [
          [x, y, c - 0.03],
          [x, y + 0.01, c - 0.1],
        ],
        0.006,
        5,
      );
      if ((i * 7 + j * 3) % 11) raPhones(g, x, y - 0.004, c - 0.075, 0, [0x40a0ff, 0x40e080, 0xff5040][(i + j) % 3]);
    }
}
/* windows, shutters, tin canopies, pipes, wires of the house behind; tanks and a dish on the roof */
function* raHouseFine(g) {
  const T = RAT,
    B = (...q) => g.box(...q),
    R = RNG(83),
    O = homeTools(g),
    H = T.hv,
    wood = (c, r = 0.6) =>
      g.mat(
        K.timber,
        srgb(c).map(v => v * 1.7),
        r,
      );
  g.push();
  g.sub(0, 0, H, 0);
  const SC = [
    0x49705f, 0x49705f, 0x6b4a33, 0x3f6a80, 0x49705f, 0x7a5538, 0x4f8078, 0x49705f, 0x8a6a3c, 0x49705f, 0x3f6a80, 0x49705f, 0x6b4a33,
    0x5a7a5a,
  ];
  for (const [i, [u, f]] of T.win.entries()) {
    yield;
    const x0 = u - T.ww / 2,
      x1 = u + T.ww / 2,
      y0 = T.fy[f] + T.sill,
      y1 = y0 + T.wh,
      c = SC[i];
    wood(c);
    B(x0 - 0.07, y0 - 0.02, -0.1, x0, y1 + 0.07, 0.02, 'd');
    B(x1, y0 - 0.02, -0.1, x1 + 0.07, y1 + 0.07, 0.02, 'd');
    B(x0, y1, -0.1, x1, y1 + 0.07, 0.02);
    B(x0, y1 - 0.36, -0.09, x1, y1 - 0.31, -0.02);
    g.mat(K.stone, 0xa8997c, 0.7);
    B(x0 - 0.14, y0 - 0.09, -0.05, x1 + 0.14, y0, 0.12, 'b');
    if (i % 4 === 1) O.bars(x0, x1, y0, y1 - 0.36, -0.05);
    /* two leaves with slats, folded back or half open */ for (const s of [-1, 1]) {
      const a = [0.08, 0.1, 0.35, 0.06, 0.9, 0.12, 0.25, 0.06, 0.1, 0.6, 0.1, 0.3, 0.08, 0.1][(i * 2 + (s > 0 ? 1 : 0)) % 14],
        hw = T.ww / 2 - 0.01;
      g.push();
      g.sub(s < 0 ? x0 - 0.02 : x1 + 0.02, 0, 0.03, s < 0 ? a : -a);
      const p = s < 0 ? -hw : 0;
      wood(c);
      B(p, y0, 0, p + 0.055, y1, 0.032);
      B(p + hw - 0.055, y0, 0, p + hw, y1, 0.032);
      for (const y of [y0, y0 + T.wh * 0.46, y1 - 0.06]) B(p + 0.055, y, 0, p + hw - 0.055, y + 0.06, 0.032);
      wood(c, 0.7);
      const n = 19;
      for (let k = 0; k < n; k++) {
        const y = y0 + 0.07 + (k * (T.wh - 0.14)) / n;
        g.quad([p + 0.055, y, 0.034], [p + hw - 0.055, y, 0.034], [p + hw - 0.055, y + 0.062, 0.008], [p + 0.055, y + 0.062, 0.008]);
        g.quad([p + hw - 0.055, y, 0.03], [p + 0.055, y, 0.03], [p + 0.055, y + 0.062, 0.004], [p + hw - 0.055, y + 0.062, 0.004]);
      }
      g.pop();
    }
    /* a tin canopy against the monsoon, or an old one of tiles */ if (i % 5 !== 3) {
      const t = i % 3 === 1;
      g.mat(t ? K.tile : K.corrugated, t ? [0.46, 0.25, 0.17] : [0.44, 0.42, 0.38], 0.75, t ? 0 : 0.3);
      const a = x0 - 0.22,
        b = x1 + 0.22,
        q = y1 + 0.18;
      g.quad([a, q, 0.52], [b, q, 0.52], [b, q + 0.26, 0], [a, q + 0.26, 0]);
      g.quad([b, q - 0.012, 0.52], [a, q - 0.012, 0.52], [a, q + 0.248, 0], [b, q + 0.248, 0]);
      wood(0x5a4330);
      for (const x of [a + 0.12, b - 0.12]) {
        beamAt(g, [x, q - 0.02, 0.46], [x, q - 0.16, 0], 0.035, 0.035);
        beamAt(g, [x, q - 0.01, 0.48], [x, q + 0.22, 0], 0.035, 0.04);
      }
    }
    if (i % 6 === 2) {
      g.mat(K.plain, 0xd8d6cc, 0.5);
      B(x1 + 0.25, y0 - 0.75, 0, x1 + 1.02, y0 - 0.2, 0.3, 'b');
      g.mat(K.metal, 0x5c5f61, 0.5, 0.4);
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(x1 + 0.52, y0 - 0.475, 0.302));
      g.lathe(
        0,
        0,
        [
          [0.21, 0],
          [0.21, 0.012],
          [0.19, 0.012],
        ],
        22,
      );
      g.mat(K.plain, 0x1d1f21, 0.6);
      g.lathe(
        0,
        0,
        [
          [0.19, 0.002],
          [0.001, 0.003],
        ],
        22,
      );
      g.mtx(null);
      g.pop();
      g.mat(K.rubber, 0xd8d2c0, 0.7);
      g.tube(
        [
          [x1 + 0.95, y0 - 0.3, 0.06],
          [x1 + 0.95, y0 + 0.1, 0.05],
          [x1 + 0.3, y1 + 0.12, 0.05],
        ],
        0.018,
        6,
      );
    }
    /* things on the sill */ const k = i % 7;
    if (k === 0 || k === 4) {
      g.mat(K.terra, 0x9c5230, 0.85);
      g.lathe(
        u + 0.35,
        0.03,
        [
          [0.06, y0],
          [0.08, y0 + 0.14],
          [0.09, y0 + 0.145],
          [0.09, y0 + 0.165],
          [0.001, y0 + 0.15],
        ],
        12,
      );
      g.mat(K.plain, 0x37702f, 0.8);
      for (let q = 0; q < 16; q++) {
        const a = q * 2.4,
          r = 0.03 + (q % 4) * 0.028,
          h = 0.1 + (q % 5) * 0.05;
        g.tube(
          [
            [u + 0.35, y0 + 0.15, 0.03],
            [u + 0.35 + Math.sin(a) * r, y0 + 0.15 + h, 0.03 + Math.cos(a) * r],
          ],
          0.004,
          4,
          0.002,
        );
        g.ball(u + 0.35 + Math.sin(a) * r, y0 + 0.16 + h, 0.03 + Math.cos(a) * r, 0.026, 0.014, 6, 3, undefined, -1);
      }
    }
    if (k === 2) O.tin(u - 0.3, y0, 0.02, 0.055, 0.13, 0xb8bcc0);
    if (k === 5) O.pot(u - 0.25, y0, 0.02, 0.9, 0xb87a34);
  }
  yield;
  /* washing on bamboo rods: here nobody takes it in at night */ for (const [i, L] of [
    [
      3,
      [
        [0.1, 0.5, 0.62, 0xe8e2d0],
        [0.72, 0.4, 0.5, 0x7f9ab8],
        [1.2, 0.5, 0.7, 0xb8503c],
      ],
    ],
    [
      5,
      [
        [0.1, 0.62, 0.9, 0x8a2f4c, 0xe0b23a],
        [0.85, 0.45, 0.55, 0xdfe2e4],
      ],
    ],
    [
      8,
      [
        [0.15, 0.4, 0.5, 0xd9a03a],
        [0.65, 0.5, 0.66, 0xefe9da],
        [1.25, 0.4, 0.52, 0x3a5a78],
      ],
    ],
  ]) {
    const [u, f] = T.win[i],
      y = T.fy[f] + T.sill - 0.32;
    g.mat(K.bamboo, 0xb09058, 0.7);
    for (const s of [-0.95, 0.95])
      g.tube(
        [
          [u + s, y + 0.02, 0],
          [u + s, y, 0.62],
        ],
        0.012,
        5,
      );
    O.line([u - 0.95, y, 0.6], [u + 0.95, y, 0.6], L, i);
  }
  yield;
  /* rain and waste pipes with sleeves and branches, the bundle of cables, meters */ for (const x of [-7.95, 1.62, 7.9]) {
    g.mat(K.paint, 0x4c4a45, 0.7, 0.3);
    g.tube(
      [
        [x, x > 1 && x < 2 ? 3 : 0.1, 0.1],
        [x, T.top - 0.15, 0.1],
      ],
      0.052,
      8,
    );
    for (let y = 1.4; y < T.top - 0.4; y += 1.55) {
      if (x > 1 && x < 2 && y < 3) continue;
      g.lathe(
        x,
        0.1,
        [
          [0.066, y],
          [0.066, y + 0.12],
        ],
        9,
        0,
        TAU,
        false,
      );
    }
    for (const f of [0, 1, 2]) {
      const s = x < 0 ? 1 : -1;
      g.tube(
        [
          [x, T.fy[f] + 0.15, 0.1],
          [x + s * 0.26, T.fy[f] + 0.34, 0.09],
          [x + s * 0.3, T.fy[f] + 0.5, 0.04],
        ],
        0.034,
        7,
      );
    }
  }
  g.mat(K.rubber, 0x1a1a1c, 0.85);
  for (let k = 0; k < 5; k++) {
    const y = 3.02 + k * 0.035,
      q = k * 1.7;
    g.tube(
      Array.from({ length: 13 }, (_, i) => [
        -7.7 + i * 1.29,
        y - 0.06 * Math.abs(Math.sin(i * 0.9 + q)),
        0.09 + 0.02 * Math.sin(i * 1.7 + q),
      ]),
      0.009 + (k % 3) * 0.003,
      4,
    );
  }
  yield;
  for (const [x, a, b] of [
    [-4.75, 3, 12.2],
    [4.85, 3, 9.2],
    [-0.55, 3, 6.1],
  ])
    for (let k = 0; k < 3; k++)
      g.tube(
        Array.from({ length: 8 }, (_, i) => [
          x + k * 0.035 + Math.sin(i * 1.3 + k) * 0.03,
          lerp(a, b, i / 7),
          0.05 + 0.015 * Math.sin(i * 2 + k),
        ]),
        0.008,
        4,
      );
  g.mat(K.paint, 0x6d6f68, 0.5, 0.3);
  B(-5.15, 3.7, 0, -4.85, 4.12, 0.12, 'b');
  raBrick(g, -7.2, 5.7, 0.8, 0.6, R);
  raBrick(g, 1.0, 8.95, 1.1, 0.45, R);
  raBrick(g, 6.3, 11.9, 1.0, 0.5, R);
  raBrick(g, 5.2, 1.6, 0.7, 0.8, R);
  g.pop();
  yield;
  /* black tanks, a dish, an aerial */ for (const [x, z, r] of [
    [-5.6, -20.1, 0.62],
    [-4.1, -20.0, 0.62],
    [5.4, -20.2, 0.7],
  ]) {
    const y = T.top + 0.85;
    g.mat(K.concrete, 0x8a8272, 0.85);
    B(x - r, y - 0.5, z - r, x + r, y, z + r);
    g.mat(K.plastic, 0x17181a, 0.5);
    g.lathe(
      x,
      z,
      [
        [r, y],
        [r, y + 0.3],
        [r * 1.02, y + 0.33],
        [r, y + 0.36],
        [r, y + 0.72],
        [r * 1.02, y + 0.75],
        [r, y + 0.78],
        [r * 0.97, y + 1],
        [r * 0.4, y + 1.22],
        [r * 0.3, y + 1.22],
        [r * 0.3, y + 1.3],
        [0.001, y + 1.3],
      ],
      22,
    );
  }
  g.mat(K.metal, 0x9a9c9e, 0.5, 0.5);
  g.push();
  g.mtx(new M4().makeRotationX(1.05).setPosition(3.4, T.top + 1.35, H - 0.5));
  g.lathe(
    0,
    0,
    [
      [0.001, 0],
      [0.25, 0.035],
      [0.45, 0.12],
    ],
    20,
  );
  g.lathe(
    0,
    0,
    [
      [0.45, 0.121],
      [0.25, 0.036],
      [0.001, 0.001],
    ],
    20,
  );
  g.mtx(null);
  g.pop();
  g.tube(
    [
      [3.4, T.top + 0.2, H - 0.62],
      [3.4, T.top + 1.35, H - 0.56],
    ],
    0.022,
    6,
  );
}
/* the gate side: leaves of the gate are pieces of their own (they turn); here posts, lamps, planters, the night jasmine that gave the place its name */
function* raGate(g) {
  const T = RAT,
    B = (...q) => g.box(...q),
    R = RNG(19),
    N = T.nu;
  for (const s of [-1, 1]) {
    const x = s * 0.78,
      z = -1.05;
    g.mat(K.brass, 0xc09a48, 0.25, 0.95);
    g.lathe(
      x,
      z,
      [
        [0.155, 0.012],
        [0.16, 0.035],
        [0.06, 0.06],
        [0.024, 0.08],
        [0.024, 0.88],
        [0.034, 0.89],
        [0.034, 0.93],
        [0.024, 0.94],
        [0.042, 0.985],
        [0.001, 1.02],
      ],
      18,
    );
  }
  for (const s of [-1, 1]) {
    g.mat(K.rope, RAC.wine, 0.8);
    g.tube(
      Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return [s * lerp(0.8, 2.36, t), 0.91 - 0.2 * Math.sin(t * PI) ** 0.8, -1.05];
      }),
      0.021,
      8,
    );
    g.mat(K.brass, 0xc09a48, 0.3, 0.9);
    g.tube(
      [
        [s * 0.775, 0.92, -1.05],
        [s * 0.81, 0.905, -1.05],
      ],
      0.024,
      8,
    );
    g.tube(
      [
        [s * 2.35, 0.905, -1.05],
        [s * 2.4, 0.93, -1.05],
      ],
      0.02,
      7,
    );
    g.push();
    g.mtx(new M4().makeRotationZ((s * PI) / 2).setPosition(s * 2.395, 0.93, -1.05));
    g.lathe(
      0,
      0,
      [
        [0.045, 0],
        [0.045, 0.008],
        [0.02, 0.014],
        [0.001, 0.015],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
  }
  yield;
  /* a bulkhead lamp in the niche, a swan's neck over the letters */ g.mat(K.metal, 0x37393c, 0.5, 0.6);
  B(-0.14, 3.62, T.nv, 0.14, 3.86, T.nv + 0.05, 'b');
  for (const y of [3.68, 3.74, 3.8])
    g.tube(
      [
        [-0.11, y, T.nv + 0.05],
        [-0.09, y, T.nv + 0.13],
        [0.09, y, T.nv + 0.13],
        [0.11, y, T.nv + 0.05],
      ],
      0.005,
      4,
    );
  g.tube(
    [
      [0, 5.75, 0.0],
      [0, 5.98, 0.35],
      [0, 5.9, 0.72],
      [0, 5.72, 0.8],
    ],
    0.017,
    7,
  );
  g.mat(K.plain, RAC.wine, 0.25, 0.05);
  g.lathe(
    0,
    0.8,
    [
      [0.19, 5.54],
      [0.13, 5.62],
      [0.04, 5.69],
      [0.028, 5.74],
      [0.001, 5.745],
    ],
    18,
  );
  g.mat(K.plain, 0xf0ead8, 0.35, 0, 0.035);
  g.lathe(
    0,
    0.8,
    [
      [0.04, 5.685],
      [0.13, 5.615],
      [0.188, 5.538],
    ],
    18,
  );
  g.mat(K.metal, 0x5a5652, 0.5, 0.6);
  for (let i = -2; i < 3; i++) {
    g.tube(
      [
        [i * 0.2, 7 - Math.sqrt(0.25 - (i * 0.2) ** 2), -0.2],
        [i * 0.2, 7 + Math.sqrt(0.25 - (i * 0.2) ** 2), -0.2],
      ],
      0.012,
      5,
    );
    g.tube(
      [
        [-Math.sqrt(0.25 - (i * 0.2) ** 2), 7 + i * 0.2, -0.2],
        [Math.sqrt(0.25 - (i * 0.2) ** 2), 7 + i * 0.2, -0.2],
      ],
      0.012,
      5,
    );
  }
  g.mat(K.plain, 0x0d0c0b, 0.95);
  g.quad([-0.55, 6.45, -0.4], [0.55, 6.45, -0.4], [0.55, 7.55, -0.4], [-0.55, 7.55, -0.4]);
}
/* the night jasmine that gave the place its name, in two of the moulds. Every leaf is drawn from both sides */
function* raBush(g) {
  const both = (a, b, c, d) => {
    const i = g.v;
    g.quad(a, b, c, d);
    g.tri(i, i + 2, i + 1);
    g.tri(i, i + 3, i + 2);
  };
  for (const [x, z, h, n, s] of [
    [-3.05, 0.3, 1.7, 24, 3],
    [2.02, -1.62, 1.5, 18, 8],
  ]) {
    iceCan(g, x, 0, z, 0, 0.95);
    g.mat(K.plain, [0.05, 0.035, 0.02], 0.95);
    g.quad([x - 0.25, 1.0, z + 0.12], [x + 0.25, 1.0, z + 0.12], [x + 0.25, 1.0, z - 0.12], [x - 0.25, 1.0, z - 0.12]);
    const Q = RNG(s);
    for (let i = 0; i < n; i++) {
      if (i % 2 === 0) yield;
      const a = i * 2.4 + Q() * 0.5,
        l = h * Q.r(0.45, 1.1),
        o = (0.42 + Q() * 0.55) * (x < 0 ? 1 : 0.72),
        P = t => [x + Math.sin(a) * o * t * t * 0.9, 1.0 + l * t * (1 - 0.32 * t * t), z + Math.cos(a) * o * t * t * 0.55 + 0.02];
      g.mat(K.wood, [0.16, 0.13, 0.07], 0.8);
      g.tube([P(0), P(0.33), P(0.66), P(1)], 0.009, 5, 0.003);
      for (let k = 1; k < 13; k++) {
        const t = 0.1 + k * 0.073,
          p = P(t),
          b = a + k * 2.4,
          L = Q.r(0.13, 0.21),
          dx = Math.sin(b),
          dz = Math.cos(b),
          up = Q.r(-0.1, 0.45),
          c = Q.r(0.75, 1.3);
        g.mat(K.plain, [0.055 * c, 0.16 * c, 0.05 * c], 0.5);
        const at = (t, w, y) => [
            p[0] + dx * L * t - dz * w * L,
            p[1] + up * L * t + 0.012 * Math.sin(t * PI) - 0.03 * t * t + y,
            p[2] + dz * L * t + dx * w * L,
          ],
          M = [at(0, 0, 0), at(0.34, 0, -0.004), at(0.7, 0, -0.003), at(1, 0, 0)];
        for (const q of [-1, 1]) {
          const A = at(0.3, 0.15 * q, 0.006),
            B = at(0.66, 0.125 * q, 0.005);
          if (q > 0) {
            both(M[0], A, M[1], M[1]);
            both(M[1], A, B, M[2]);
            both(M[2], B, M[3], M[3]);
          } else {
            both(M[0], M[1], A, A);
            both(M[1], M[2], B, A);
            both(M[2], M[3], B, B);
          }
        }
        if (k > 8 && k % 2 && i % 3) {
          /* clusters of small greenish-white trumpets, open only at night */ for (let q = 0; q < 6; q++) {
            const r = b + q * 1.05,
              y = -0.02 - q * 0.006,
              d = [Math.sin(r) * 0.05, y, Math.cos(r) * 0.05];
            g.mat(K.plain, 0xd7dcae, 0.6);
            g.tube([p, [p[0] + d[0], p[1] + d[1], p[2] + d[2]]], 0.0028, 3, 0.0036);
            g.mat(K.plain, 0xf2f3dc, 0.6);
            g.ball(p[0] + d[0] * 1.08, p[1] + d[1] * 1.08, p[2] + d[2] * 1.08, 0.0088, 0.006, 5, 2, undefined, -1);
          }
        }
      }
    }
  }
}

/* ---------- the rooms behind the windows. Every corner carries the light it gets from the lamp of its room in the spare channel, so a room goes on and off by itself ---------- */
function* raRooms(g) {
  const T = RAT,
    H = T.hv - 0.26,
    PAL = [
      [0x9cc0b0, 0],
      [0xe0c48a, 0],
      [0xd8a090, 1],
      [0x9ab4cc, 0],
      [0xe8dcb8, 1],
      [0xc8d0a0, 0],
      [0xe4b890, 0],
      [0xa8c8c8, 1],
      [0xe0d0b0, 0],
      [0xd0a8a0, 0],
      [0xb8d0b0, 0],
      [0xe8d8a8, 0],
      [0x9cb8c8, 1],
      [0xe0b8a0, 0],
    ];
  for (const [i, [u, f]] of T.win.entries()) {
    yield;
    const [col, tube] = PAL[i],
      x0 = u - 1.42,
      x1 = u + 1.42,
      y0 = T.fy[f],
      y1 = y0 + 2.86,
      z0 = H - 2.3,
      z1 = H,
      w0 = u - T.ww / 2,
      w1 = u + T.ww / 2,
      L = tube ? [u + 0.2, y1 - 0.3, z0 + 0.12] : [u - 0.15, y1 - 0.62, H - 1.05],
      lc = tube ? [0.86, 1, 1.08] : [1.12, 0.84, 0.52],
      R = RNG(100 + i * 7),
      from = g.v,
      D = 0.2;
    /* p: a point, n: its normal, c: colour; brightness of the lamp there */ const put = (p, n, c, u_, v_) => {
      const a = L[0] - p[0],
        b = L[1] - p[1],
        d = L[2] - p[2],
        q = Math.sqrt(a * a + b * b + d * d) || 1,
        k = Math.max(0, (a * n[0] + b * n[1] + d * n[2]) / q);
      g.em = clamp(0.045 + (0.62 / (0.55 + q * q)) * (0.22 + 0.78 * k), 0, 0.62);
      g.col = [c[0] * lc[0] * D, c[1] * lc[1] * D, c[2] * lc[2] * D];
      return g.vert(p[0], p[1], p[2], n[0], n[1], n[2], u_, v_);
    };
    const lit = (A, B, C, E, c, nu = 1, nv = 1) => {
      const ux = B[0] - A[0],
        uy = B[1] - A[1],
        uz = B[2] - A[2],
        vx = E[0] - A[0],
        vy = E[1] - A[1],
        vz = E[2] - A[2],
        n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx],
        l = Math.sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2) || 1;
      n[0] /= l;
      n[1] /= l;
      n[2] /= l;
      const b = g.v,
        U = Math.sqrt(ux * ux + uy * uy + uz * uz),
        W = Math.sqrt(vx * vx + vy * vy + vz * vz);
      for (let j = 0; j <= nv; j++)
        for (let k = 0; k <= nu; k++) {
          const s = k / nu,
            t = j / nv;
          put([A[0] + ux * s + vx * t, A[1] + uy * s + vy * t, A[2] + uz * s + vz * t], n, c, s * U, t * W);
        }
      for (let j = 0; j < nv; j++)
        for (let k = 0; k < nu; k++) {
          const q = b + j * (nu + 1) + k;
          g.tri(q, q + 1, q + nu + 2);
          g.tri(q, q + nu + 2, q + nu + 1);
        }
    };
    const box = (a, b, c, d, e, h, q, skip = 'b') => {
      if (!skip.includes('f')) lit([a, b, h], [d, b, h], [d, e, h], [a, e, h], q);
      if (!skip.includes('l')) lit([a, b, c], [a, b, h], [a, e, h], [a, e, c], q);
      if (!skip.includes('r')) lit([d, b, h], [d, b, c], [d, e, c], [d, e, h], q);
      if (!skip.includes('t')) lit([a, e, h], [d, e, h], [d, e, c], [a, e, c], q);
      if (!skip.includes('d')) lit([a, b, c], [d, b, c], [d, b, h], [a, b, h], q);
    };
    const C = srgb(col),
      lay = (k, r = 0.8) => {
        g.mat(k, 0xffffff, r);
      },
      low = C.map(v => v * 0.55);
    lay(K.plaster, 0.9);
    lit([x0, y0 + 0.95, z0], [x1, y0 + 0.95, z0], [x1, y1, z0], [x0, y1, z0], C, 6, 4);
    lit([x0, y0, z0], [x1, y0, z0], [x1, y0 + 0.95, z0], [x0, y0 + 0.95, z0], low, 6, 2);
    lit([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], C, 4, 5);
    lit([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], C, 4, 5);
    lay(K.timber, 0.8);
    lit([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0.42, 0.33, 0.24], 5, 4);
    lay(K.ceramic, 0.5);
    lit([x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], [0.34, 0.22, 0.16], 5, 4);
    /* the lamp itself */ g.mat(K.plain, tube ? 0xf0fbff : 0xffe0a8, 0.3, 0, 1);
    if (tube) g.box(L[0] - 0.55, L[1] - 0.02, z0 + 0.02, L[0] + 0.55, L[1] + 0.02, z0 + 0.06);
    else {
      g.ball(L[0], L[1], L[2], 0.045, 0.055, 8, 6, undefined, -1);
      g.mat(K.rubber, 0x1c1a18, 0.8);
      g.tube(
        [
          [L[0], L[1] + 0.05, L[2]],
          [L[0], y1, L[2]],
        ],
        0.006,
        4,
      );
    }
    /* what people have: a door or a cupboard, a shelf with steel, a calendar, a clock, a bed end, a chair, clothes on nails */ lay(
      K.timber,
      0.6,
    );
    const k = i % 5,
      z = z0 + 0.02;
    if (k === 0 || k === 3) {
      box(x0 + 0.25, y0, z0, x0 + 1.05, y0 + 2.05, z0 + 0.05, [0.32, 0.2, 0.12]);
      box(x0 + 0.33, y0 + 0.2, z0, x0 + 0.62, y0 + 0.95, z0 + 0.07, [0.26, 0.16, 0.1]);
      box(x0 + 0.68, y0 + 0.2, z0, x0 + 0.97, y0 + 0.95, z0 + 0.07, [0.26, 0.16, 0.1]);
      box(x0 + 0.33, y0 + 1.1, z0, x0 + 0.97, y0 + 1.9, z0 + 0.07, [0.26, 0.16, 0.1]);
    } else if (k === 1) {
      box(x1 - 1.15, y0, z0, x1 - 0.1, y0 + 1.95, z0 + 0.5, [0.3, 0.34, 0.34]);
      box(x1 - 1.1, y0 + 0.1, z0, x1 - 0.64, y0 + 1.88, z0 + 0.52, [0.36, 0.42, 0.42]);
      box(x1 - 0.6, y0 + 0.1, z0, x1 - 0.15, y0 + 1.88, z0 + 0.52, [0.36, 0.42, 0.42]);
    } else {
      for (const y of [1.45, 1.85]) {
        box(u - 0.2, y0 + y, z0, u + 1.05, y0 + y + 0.03, z0 + 0.24, [0.34, 0.22, 0.13]);
        lay(K.metal, 0.3);
        for (let q = 0; q < 6; q++) {
          const h = 0.1 + R() * 0.14,
            x = u - 0.1 + q * 0.19;
          box(x, y0 + y + 0.03, z0 + 0.05, x + 0.12, y0 + y + 0.03 + h, z0 + 0.17, [0.62, 0.64, 0.66]);
        }
        lay(K.timber, 0.6);
      }
    }
    lay(K.plain, 0.8);
    {
      const x = u + (k === 1 ? -0.75 : k === 2 || k === 4 ? -0.62 : 0.35),
        y = y0 + 1.38;
      box(x, y, z0, x + 0.36, y + 0.5, z0 + 0.012, [0.85, 0.82, 0.72]);
      box(
        x + 0.03,
        y + 0.22,
        z0,
        x + 0.33,
        y + 0.47,
        z0 + 0.015,
        [
          [0.62, 0.16, 0.1],
          [0.1, 0.3, 0.42],
          [0.55, 0.36, 0.08],
        ][i % 3],
      );
    }
    if (k !== 4) {
      const x = u + 0.85,
        y = y0 + 2.25;
      for (let q = 0; q < 10; q++) {
        const a = (q / 10) * TAU,
          b = ((q + 1) / 10) * TAU;
        lit(
          [x, y, z0 + 0.03],
          [x + Math.cos(a) * 0.13, y + Math.sin(a) * 0.13, z0 + 0.03],
          [x + Math.cos(b) * 0.13, y + Math.sin(b) * 0.13, z0 + 0.03],
          [x, y, z0 + 0.031],
          [0.86, 0.84, 0.76],
        );
      }
    }
    /* a curtain drawn to one side, thin enough to glow */ if (i % 3 !== 1) {
      const s = i & 1 ? 1 : -1,
        c = srgb([0xc8582c, 0xe8d8a8, 0x3f7a6a, 0x8a3050, 0xd0a030][i % 5]),
        n = 7,
        W = i % 4 === 2 ? 0.62 : 0.34;
      g.mat(K.cotton, 0xffffff, 0.95);
      for (let q = 0; q < n; q++) {
        const a = (s < 0 ? w0 - 0.08 : w1 + 0.08 - W) + (q / n) * W,
          b = a + W / n,
          d0 = z1 - 0.1 - (q & 1 ? 0.05 : 0),
          d1 = z1 - 0.1 - (q & 1 ? 0 : 0.05),
          ya = y0 + T.sill - 0.12,
          yb = y0 + T.sill + T.wh + 0.06;
        {
          const v0 = g.v;
          for (const p of [
            [a, ya, d0],
            [b, ya, d1],
            [b, yb, d1],
            [a, yb, d0],
          ]) {
            g.em = 0.16 + 0.06 * (q & 1);
            g.col = [c[0] * lc[0] * D * 1.4, c[1] * lc[1] * D * 1.4, c[2] * lc[2] * D * 1.4];
            g.vert(p[0], p[1], p[2], q & 1 ? 0.35 : -0.35, 0, 0.93, p[0], p[1]);
          }
          g.tri(v0, v0 + 1, v0 + 2);
          g.tri(v0, v0 + 2, v0 + 3);
          g.tri(v0, v0 + 2, v0 + 1);
          g.tri(v0, v0 + 3, v0 + 2);
        }
      }
      g.mat(K.metal, 0x8a8478, 0.5, 0.6);
      g.tube(
        [
          [w0 - 0.2, y0 + T.sill + T.wh + 0.08, z1 - 0.09],
          [w1 + 0.2, y0 + T.sill + T.wh + 0.08, z1 - 0.09],
        ],
        0.009,
        5,
      );
    }
    /* somebody's chair, a shirt on a nail */ lay(K.timber, 0.6);
    if (i % 4 === 0) {
      box(u + 0.5, y0 + 0.42, z0 + 0.5, u + 0.92, y0 + 0.46, z0 + 0.92, [0.34, 0.22, 0.13], '');
      box(u + 0.5, y0 + 0.46, z0 + 0.5, u + 0.54, y0 + 0.95, z0 + 0.92, [0.34, 0.22, 0.13], '');
    }
    lay(K.cotton, 0.95);
    if (i % 3 === 0)
      box(
        x1 - 0.035,
        y0 + 1.1,
        z0 + 0.8,
        x1 - 0.004,
        y0 + 1.75,
        z0 + 1.2,
        [
          [0.75, 0.72, 0.62],
          [0.2, 0.32, 0.46],
          [0.55, 0.2, 0.16],
        ][(i % 5) % 3],
        'rb',
      );
    g.em = 0;
    RAAT.W[i].a = from;
    RAAT.W[i].n = g.v - from;
  }
}

/* ---------- letters, painted once on one sheet: enamel plates, old paint, boards ---------- */
const RAS = {
  W: 1024,
  H: 1024,
  c: null,
  t: null,
  m: null,
  rc: {
    let: [0, 0, 1024, 168],
    dev: [0, 176, 512, 150],
    logo: [512, 176, 512, 150],
    barf: [0, 334, 400, 240],
    ice: [400, 334, 400, 240],
    hour: [808, 334, 208, 240],
    rule: [0, 582, 360, 440],
    cloak: [368, 582, 424, 130],
    num: [368, 720, 424, 106],
    menu: [800, 582, 224, 440],
  },
};
/* what the board at the gate says; a mission may write its own */
RAAT.RULES = ['Everybody dances.', 'Nobody films.', 'The neighbours sleep.'];
function* raPaintJob() {
  const S = RAS,
    g = S.c.getContext('2d'),
    R = RNG(2207),
    box = k => {
      const [x, y, w, h] = S.rc[k];
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.clearRect(x, y, w, h);
      g.translate(x, y);
      return [w, h];
    },
    T = (t, x, y, f, c, al = 'center') => {
      g.font = f;
      g.fillStyle = c;
      g.textAlign = al;
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    },
    yat = s => `400 ${s}px "Yatra One"`,
    kh = s => `700 ${s}px "Khand"`,
    ba = s => `700 ${s}px "Baloo 2"`,
    hand = s => `400 ${s}px "Kalam", "Baloo 2"`;
  /* enamel chips at the edges and rusts from there */ const chip = (w, h, n) => {
      for (let i = 0; i < n; i++) {
        const e = (R() * 4) | 0,
          x = e < 2 ? R() * w : e === 2 ? R.r(0, 10) : w - R.r(0, 10),
          y = e > 1 ? R() * h : e ? R.r(0, 10) : h - R.r(0, 10),
          r = R.r(2, 9);
        g.fillStyle = 'rgba(92,48,26,.85)';
        g.beginPath();
        g.ellipse(x, y, r * 1.4, r, R() * 3, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(28,20,18,.8)';
        g.beginPath();
        g.ellipse(x, y, r * 0.8, r * 0.55, R() * 3, 0, TAU);
        g.fill();
      }
    },
    dirt = (w, h, n, a) => {
      for (let i = 0; i < n; i++) {
        g.fillStyle = `rgba(74,58,40,${(R() * a).toFixed(3)})`;
        g.fillRect(R() * w, R() * h, R.r(1, 5), R.r(6, h * 0.4));
      }
    };
  yield;
  {
    const [, h] = box('let'),
      w = 128;
    'RAATRANI'.split('').forEach((c, i) => {
      const x = i * w,
        q = g.createLinearGradient(x, 0, x + w, h);
      q.addColorStop(0, '#fbf3dc');
      q.addColorStop(1, '#e6d9b8');
      g.fillStyle = q;
      g.fillRect(x, 0, w, h);
      g.strokeStyle = '#6d1626';
      g.lineWidth = 7;
      g.strokeRect(x + 9, 9, w - 18, h - 18);
      T(c, x + w / 2, h / 2 + 8, kh(136), '#6d1626');
      g.save();
      g.beginPath();
      g.rect(x, 0, w, h);
      g.clip();
      g.translate(x, 0);
      chip(w, h, 7);
      dirt(w, h, 12, 0.1);
      g.restore();
    });
    g.restore();
  }
  yield;
  {
    const [w, h] = box('dev');
    g.fillStyle = '#6d1626';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f2e7cc';
    g.lineWidth = 6;
    g.strokeRect(10, 10, w - 20, h - 20);
    T('रात रानी', w / 2, h / 2 + 10, yat(104), '#f6ebcd');
    chip(w, h, 10);
    dirt(w, h, 20, 0.12);
    g.restore();
  }
  yield;
  {
    const [w, h] = box('logo');
    g.fillStyle = '#1b1417';
    g.fillRect(0, 0, w, h);
    T('RAAT RANI', w / 2, 62, kh(92), '#f2e0b0');
    T('under the open sky  ·  खुल्या आकाशाखाली', w / 2, 122, ba(25), '#c89a78');
    g.strokeStyle = '#8a2436';
    g.lineWidth = 5;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.restore();
  }
  /* the old name of the house, burnt out by ninety summers */ yield;
  for (const [k, a, b, f] of [
    ['barf', 'बर्फ', 'कारखाना', yat],
    ['ice', 'ICE', 'FACTORY', kh],
  ]) {
    const [w, h] = box(k);
    T(a, w / 2, 88, f(k === 'ice' ? 170 : 128), 'rgba(44,72,96,.74)');
    T(b, w / 2, 192, f(k === 'ice' ? 72 : 62), 'rgba(44,72,96,.66)');
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(0,0,0,${R.r(0.1, 0.8).toFixed(2)})`;
      g.beginPath();
      g.ellipse(R() * w, R() * h, R.r(2, 22), R.r(1, 9), R.r(-0.4, 0.4), 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(0,0,0,${R.r(0.1, 0.5).toFixed(2)})`;
      g.fillRect(R() * w, 0, R.r(1, 6), h);
    }
    g.restore();
  }
  yield;
  {
    const [w, h] = box('hour');
    g.fillStyle = '#efe3c6';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6d1626';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    T('FRIDAY', w / 2, 52, kh(50), '#6d1626');
    T('SATURDAY', w / 2, 98, kh(50), '#6d1626');
    T('शुक्र · शनि', w / 2, 146, ba(34), '#3a2a20');
    T('9 PM', w / 2, 200, kh(56), '#3a2a20');
    chip(w, h, 6);
    g.restore();
  }
  const slate = k => {
    const [w, h] = box(k);
    g.fillStyle = '#20262a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(210,214,210,${(R() * 0.05).toFixed(3)})`;
      g.beginPath();
      g.ellipse(R() * w, R() * h, R.r(10, 90), R.r(4, 26), R.r(-0.5, 0.5), 0, TAU);
      g.fill();
    }
    g.strokeStyle = '#6b4a30';
    g.lineWidth = 16;
    g.strokeRect(8, 8, w - 16, h - 16);
    return [w, h];
  };
  yield;
  {
    const [w] = slate('rule');
    T('CLUB RULES', w / 2, 62, hand(48), '#f0ecdc');
    RAAT.RULES.slice(0, 4).forEach((t, i) => {
      T(i + 1 + '.', 34, 142 + i * 86, hand(40), '#e8b25a', 'left');
      g.font = hand(33);
      let l = '',
        y = 142 + i * 86;
      for (const q of (typeof t === 'string' ? t : '').split(' ')) {
        if (g.measureText(l + q).width > w - 110 && l) {
          T(l.trim(), 76, y, hand(33), '#f0ecdc', 'left');
          l = '';
          y += 36;
        }
        l += q + ' ';
      }
      T(l.trim(), 76, y, hand(33), '#f0ecdc', 'left');
    });
    g.restore();
  }
  yield;
  {
    const [w] = slate('menu');
    T('ICE BAR', w / 2, 50, hand(38), '#f0ecdc');
    [
      ['Goti soda', 30],
      ['Nimbu soda', 40],
      ['Kokum', 40],
      ['Kala khatta', 40],
      ['Solkadhi', 50],
      ['Sugarcane', 40],
      ['Cutting', 15],
    ].forEach(([t, p], i) => {
      T(t, 26, 104 + i * 47, hand(27), i % 3 === 1 ? '#f4c9a0' : '#ecebdf', 'left');
      T('₹' + p, w - 24, 104 + i * 47, `700 25px "Baloo 2"`, '#e8b25a', 'right');
    });
    g.restore();
  }
  yield;
  {
    const [w, h] = box('cloak');
    g.fillStyle = '#26443e';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8d8a8';
    g.lineWidth = 5;
    g.strokeRect(9, 9, w - 18, h - 18);
    T('सामान', 104, 58, yat(54), '#f0dfae');
    T('CLOAK', 288, 56, kh(72), '#f0dfae');
    T('one token  ·  one bag  ·  one helmet', w / 2, 106, ba(20), '#c9bd92');
    chip(w, h, 6);
    g.restore();
  }
  yield;
  {
    box('num');
    for (let i = 0; i < 4; i++) {
      const n = [1, 6, 3, 4][i],
        x = 53 + i * 106;
      g.fillStyle = '#6d1626';
      g.beginPath();
      g.arc(x, 53, 52, 0, TAU);
      g.fill();
      g.strokeStyle = '#f2e7cc';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(x, 53, 43, 0, TAU);
      g.stroke();
      T(String(n), x, 59, kh(70), '#f6ebcd');
    }
    g.restore();
  }
}
RAAT.paint = () => {
  if (!RAS.t) return;
  for (const _ of raPaintJob());
  RAS.t.needsUpdate = true;
};
/* flat pieces of that sheet as one mesh: [part, [from, to] of its width, middle x y z, width, height, turned, tilted] */
function raBoards(L) {
  const p = [],
    n = [],
    u = [],
    ix = [];
  for (const [k, cut, x, y, z, w, h, yaw = 0, tilt = 0] of L) {
    const [a, b, c, d] = RAS.rc[k],
      [c0, c1] = cut || [0, 1],
      cs = Math.cos(yaw),
      sn = Math.sin(yaw),
      ct = Math.cos(tilt),
      st = Math.sin(tilt),
      o = p.length / 3;
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const X = (i * w) / 2,
        Y = ((j * h) / 2) * ct,
        Z = ((-j * h) / 2) * st;
      p.push(x + X * cs + Z * sn, y + Y, z - X * sn + Z * cs);
      n.push(st * 0 + ct * sn, st, ct * cs);
      u.push((a + 1.5 + (c0 + ((c1 - c0) * (i + 1)) / 2) * (c - 3)) / RAS.W, 1 - (b + 1.5 + (1 - (j + 1) / 2) * (d - 3)) / RAS.H);
    }
    ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const q = new THREE.BufferGeometry();
  q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  q.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  q.setIndex(ix);
  return q;
}

/* ---------- put up. While the city loads only walls and roofs, what is seen from the lane and from other roofs; everything else in slices of two milliseconds once the eye is nearer than 220 m, or at once for a scene (RAAT.now) ---------- */
function raPut(geo, mat, n, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(RAT.x, CURB, RAT.z);
  m.rotation.y = RAT.yaw;
  m.matrixAutoUpdate = false;
  m.updateMatrix();
  m.castShadow = o.cast !== false;
  m.receiveShadow = true;
  m.userData.lm = 'raat ' + n;
  if (o.order) m.renderOrder = o.order;
  scene.add(m);
  return (RAT.m[n] = m);
}
function raSolids() {
  const T = RAT,
    W = T.w,
    I = W - T.t,
    N = T.nu,
    add = (a, b, c, d, h, y0) => {
      const [x, z] = raW((a + c) / 2, (b + d) / 2);
      return y0
        ? bodySolid(x, z, (c - a) / 2, (d - b) / 2, T.yaw, h + CURB, y0 + CURB)
        : addSolid(x, z, (c - a) / 2, (d - b) / 2, T.yaw, h + CURB);
    },
    post = (u, v, r, h) => {
      const [x, z] = raW(u, v);
      return addPost(x, z, r, h + CURB);
    };
  add(-9.85, -0.5, -W, -0.35, 2.8);
  add(-W, -0.5, -N, 0.05, 5.4);
  add(N, -0.5, W, 0.05, 5.4);
  add(-W, T.hv, -I, -0.5, 4.7);
  add(I, T.hv, W, -0.5, 4.7);
  add(-N - 0.25, T.nv - 0.25, -N, -0.5, 4.3);
  add(N, T.nv - 0.25, N + 0.25, -0.5, 4.3);
  add(-N, T.nv - 0.25, -T.gu, T.nv, 4.3);
  add(T.gu, T.nv - 0.25, N, T.nv, 4.3);
  add(-T.gu, T.nv - 0.25, T.gu, T.nv, 5, T.gh);
  /* the house: its wall towards the yard, open rooms behind it, the rest as a block */ add(-W, T.hv - 0.26, W, T.hv, T.top);
  add(-T.hw, T.hb, T.hw, T.hv - 2.6, T.top);
  T.sol.gate = add(-T.gu, T.nv - 0.34, T.gu, T.nv - 0.2, T.gh);
  T.sol.leaf = [add(-T.gu - 1.48, T.nv - 0.6, -T.gu, T.nv - 0.26, T.gh), add(T.gu, T.nv - 0.6, T.gu + 1.48, T.nv - 0.26, T.gh)];
  T.sol.rope = add(-0.8, -1.1, 0.8, -1, 0.95);
  add(-N, -1.1, -0.8, -1, 0.95);
  add(0.8, -1.1, N, -1, 0.95);
  post(-0.78, -1.05, 0.1, 1);
  post(0.78, -1.05, 0.1, 1);
  /* what stands in the yard */ /* the ramp gives way where the steps arrive, or the last one would push him back */ add(
    T.ramp[0],
    T.ramp[2],
    T.ramp[1],
    T.st[2],
    T.ramp[4],
  );
  add(T.ramp[0], T.st[3], T.ramp[1], T.ramp[3], T.ramp[4]);
  add(T.ramp[0] + 0.36, T.st[2], T.ramp[1], T.st[3], T.ramp[4]);
  add(-8.5, -18.3, -7, -15.45, 2.4);
  add(-1.45, -17.4, 1.45, -16.62, T.ramp[4] + 1.1);
  for (let i = 0; i < 6; i++) {
    const S = T.st,
      a = lerp(S[0], S[1], i / 6),
      b = lerp(S[0], S[1], (i + 1) / 6);
    for (const z of [S[2], S[3] - 0.06]) add(a, z, b, z + 0.06, (i / 6) * T.ramp[4] + 0.85);
  }
  for (const s of [-1, 1]) add(s * 3.85 - 0.38, -16.14, s * 3.85 + 0.38, -15.42, T.ramp[4] + 1.85);
  add(T.bar[0] - 0.1, T.bar[2] - 0.06, T.bar[1], T.bar[3] + 0.06, 1.14);
  add(I - 0.4, -13.4, I, -7.4, 2.2);
  add(6.45, -14.3, 7.15, -13.85, 0.9);
  post(7.6, -6.75, 0.38, 1);
  for (const z of [-14, -10.5, -7.1]) post(5.75, z, 0.05, 2.6);
  const H = T.hut;
  add(H[0] - 0.02, H[2] - 0.04, H[0] + 0.06, H[3] + 0.02, 2.5);
  add(H[0], H[2] - 0.1, I, H[2] + 0.05, 2.5);
  add(H[0], H[3] - 0.05, I, H[3] + 0.02, 2.5);
  add(I - 0.42, H[2], I, H[3], 2);
  add(H[0] - 0.22, T.hatch[0], H[0] + 0.22, T.hatch[1], 1.08);
  for (const [x, z] of [T.one, T.six]) {
    add(-I, z - 1.3, -7.86, z + 1.3, 0.44);
    post(x, z, 0.46, 0.55);
    for (const q of [-0.82, 0, 0.82]) post(x + 1.05, z + q, 0.3, 0.44);
  }
  for (const z of T.drum) post(-6.2, z, 0.34, 1.04);
  post(-3.05, 0.3, 0.26, 1.1);
  post(2.02, -1.62, 0.26, 1.1);
}
function buildRaat() {
  const g = new GB(8000);
  raWalls(g);
  raPut(g.geo(), MAT.kit, 'walls');
  raSolids();
  const q = raW(0, 0.4);
  EXTRA_LIGHTS.push([q[0], q[1], 1.15, 8.5, 1]);
  raShow();
}
/* the rest, in the order in which somebody who comes near will see it: gate and letters, windows and roof beams, then the yard */
function* raRest() {
  const T = RAT;
  let g;
  const piece = function* (fn, n, size, light) {
    const q = new GB(size);
    yield* fn(q);
    yield;
    if (light) {
      raPool(q, 0, light);
      yield;
    }
    const geo = q.geo();
    yield;
    return raPut(geo, MAT.kit, n);
  };
  /* the two leaves of the gate: iron sheet on a frame, rivets, a slot to look through. Each hangs in its own hinge */ for (const s of [
    -1, 1,
  ]) {
    yield;
    g = new GB(2600);
    const w = T.gu - 0.012,
      B = (a, b, c, d, e, f) => g.box(s < 0 ? a : -d, b, c, s < 0 ? d : -a, e, f);
    g.mat(K.metal, [0.165, 0.018, 0.034], 0.48, 0.25);
    B(0, 0.05, -0.03, w, T.gh - 0.02, 0);
    g.mat(K.metal, [0.115, 0.012, 0.025], 0.45, 0.3);
    for (const [a, b, c, d] of [
      [0, 0.05, 0.07, T.gh - 0.02],
      [w - 0.07, 0.05, w, T.gh - 0.02],
      [0.07, 0.05, w - 0.07, 0.13],
      [0.07, T.gh - 0.1, w - 0.07, T.gh - 0.02],
      [0.07, 1.42, w - 0.07, 1.5],
    ]) {
      B(a, b, 0, c, d, 0.035);
      B(a, b, -0.065, c, d, -0.03);
    }
    g.mat(K.metal, 0x5a4a44, 0.5, 0.6);
    for (let i = 0; i < 9; i++)
      for (const y of [0.09, 1.46, T.gh - 0.06]) g.ball((s < 0 ? 1 : -1) * (0.1 + i * 0.16), y, 0.036, 0.012, 0.012, 6, 4, undefined, -1);
    if (s > 0) {
      g.mat(K.plain, 0x0b0a0a, 0.9);
      B(w - 0.5, 1.62, 0, w - 0.24, 1.72, 0.012);
      g.mat(K.metal, 0x8a8074, 0.4, 0.8);
      B(w - 0.53, 1.72, 0.012, w - 0.21, 1.745, 0.02);
    }
    g.mat(K.metal, 0x8a8074, 0.4, 0.8);
    g.tube(
      [
        [(s < 0 ? 1 : -1) * (w - 0.12), 1.0, 0.035],
        [(s < 0 ? 1 : -1) * (w - 0.12), 1.0, 0.09],
        [(s < 0 ? 1 : -1) * (w - 0.12), 1.3, 0.09],
        [(s < 0 ? 1 : -1) * (w - 0.12), 1.3, 0.035],
      ],
      0.012,
      6,
    );
    const m = raPut(g.geo(), MAT.kit, 'leaf' + (s < 0 ? 0 : 1));
    const [x, z] = raW(s * T.gu, T.nv - 0.28);
    m.position.set(x, CURB, z);
    m.updateMatrix();
  }
  yield;
  /* the rope of the evening, hooked and hanging */ g = new GB(1200);
  g.mat(K.rope, RAC.wine, 0.8);
  g.tube(
    Array.from({ length: 15 }, (_, i) => {
      const t = i / 14;
      return [lerp(-0.745, 0.745, t), 0.9 - 0.24 * Math.sin(t * PI) ** 0.8, -1.05];
    }),
    0.021,
    8,
  );
  g.mat(K.brass, 0xc09a48, 0.3, 0.9);
  for (const s of [-1, 1])
    g.tube(
      [
        [s * 0.745, 0.9, -1.05],
        [s * 0.775, 0.92, -1.05],
      ],
      0.024,
      8,
    );
  raPut(g.geo(), MAT.kit, 'rope1');
  g = new GB(1200);
  g.mat(K.rope, RAC.wine, 0.8);
  g.tube(
    Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      return [-0.745 + Math.sin(t * PI) * 0.05, 0.9 - t * 0.84, -1.05 + 0.03 * Math.sin(t * 5)];
    }),
    0.021,
    8,
  );
  g.mat(K.brass, 0xc09a48, 0.3, 0.9);
  g.tube(
    [
      [-0.745, 0.9, -1.05],
      [-0.775, 0.92, -1.05],
    ],
    0.024,
    8,
  );
  raPut(g.geo(), MAT.kit, 'rope0').visible = false;
  yield* piece(raGate, 'gate', 3000, T.pool);
  g = new GB(600);
  g.mat(K.plain, 0xffd79a, 0.3, 0, 1);
  g.box(-0.1, 3.66, T.nv + 0.05, 0.1, 3.82, T.nv + 0.11, 'b');
  g.ball(0, 5.575, 0.8, 0.045, 0.055, 9, 6, undefined, -1);
  raPut(g.geo(), MAT.kit, 'lamp', { cast: false });
  yield;
  /* letters and boards */ RAS.c = cv(RAS.W, RAS.H);
  yield* raPaintJob();
  const t = (RAS.t = new THREE.CanvasTexture(RAS.c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (typeof signFonts !== 'undefined' && signFonts.p && !signFonts.ok) signFonts.p.then(RAAT.paint, () => {});
  RAS.m = patch(std({ map: t, roughness: 0.38 }), 'gsign', { emis: 'totalEmissiveRadiance+=diffuseColor.rgb*.16*uGlow;' });
  RAS.mt = patch(
    std({
      map: t,
      roughness: 0.85,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    'gsign',
    { emis: 'totalEmissiveRadiance+=diffuseColor.rgb*.04*uGlow;' },
  );
  {
    const L = [],
      x = i => -2.0 + i * 0.5 + (i > 3 ? 0.5 : 0) - 0.02;
    for (let i = 0; i < 8; i++) L.push(['let', [i / 8 + 0.004, (i + 1) / 8 - 0.004], x(i), 4.56, 0.052, 0.4, 0.54]);
    L.push(['dev', 0, 0, 5.36, 0.048, 1.5, 0.44]);
    L.push(['logo', 0, 0, RAT.ramp[4] + 0.62, -16.62, 2.1, 0.62]);
    L.push(['hour', 0, -1.98, 2.15, T.nv + 0.032, 0.46, 0.54]);
    L.push(['rule', 0, 1.98, 2.3, T.nv + 0.032, 0.62, 0.76]);
    L.push(['cloak', 0, T.hut[0] - 0.204, 2.62, (T.hatch[0] + T.hatch[1]) / 2, 1.15, 0.352, -PI / 2]);
    L.push(['menu', 0, 8.55, 2.68, -11.6, 0.44, 0.86, -PI / 2]);
    [T.one, T.six].forEach(([a, b], i) => {
      for (const w of [0, PI]) L.push(['num', [i / 4, (i + 1) / 4], a + 0.2, 0.81, b - 0.2 + (w ? -0.004 : 0.004), 0.15, 0.15, w]);
    });
    yield;
    raPut(raBoards(L), RAS.m, 'boards', { cast: false });
    raPut(
      raBoards([
        ['barf', 0, -5.68, 4.18, 0.008, 2.4, 1.44],
        ['ice', 0, 5.68, 4.18, 0.008, 2.4, 1.44],
      ]),
      RAS.mt,
      'oldpaint',
      { cast: false, order: 3 },
    );
    g = new GB(900);
    g.mat(K.metal, RAC.wine, 0.4, 0.2);
    for (let i = 0; i < 8; i++) g.box(x(i) - 0.215, 4.56 - 0.285, 0, x(i) + 0.215, 4.56 + 0.285, 0.05, 'b');
    g.box(-0.77, 5.12, 0, 0.77, 5.6, 0.046, 'b');
    g.mat(K.timber, 0x4a3226, 0.6);
    g.box(-1.08, T.ramp[4] + 0.28, -16.66, 1.08, T.ramp[4] + 0.96, -16.622);
    g.mat(K.metal, 0x8a8478, 0.4, 0.8);
    for (let i = 0; i < 8; i++) for (const y of [-0.25, 0.25]) g.ball(x(i), 4.56 + y, 0.053, 0.011, 0.011, 6, 4, undefined, -1);
    g.mat(K.timber, 0x3f2f22, 0.6);
    g.box(-2.24, 1.86, T.nv, -1.72, 2.44, T.nv + 0.03, 'b');
    g.box(1.65, 1.9, T.nv, 2.31, 2.7, T.nv + 0.03, 'b');
    g.box(8.552, 2.22, -11.85, 8.6, 3.14, -11.35, 'r');
    g.box(T.hut[0] - 0.2, 2.43, T.hatch[0] + 0.21, T.hut[0] - 0.175, 2.81, T.hatch[1] - 0.21);
    raPut(g.geo(), MAT.kit, 'backs');
  }
  yield;
  yield* piece(raBush, 'bush', 26000, T.pool);
  g = new GB(16000);
  yield* raRooms(g);
  yield;
  {
    const q = g.geo();
    yield;
    const e = Uint8Array.from({ length: g.v }, (_, i) => q.attributes.aSrf.array[i * 4 + 3]);
    for (let i = 0; i < e.length; i++) q.attributes.aSrf.array[i * 4 + 3] = 0;
    raPut(q, MAT.kit, 'rooms', { cast: false });
    RAAT.em = q.attributes.aSrf;
    RAAT.e0 = e;
    for (const w of RAAT.W) w.at = -1;
  }
  yield;
  yield* piece(raHouseFine, 'shutters', 30000);
  yield* piece(raHall, 'hall', 20000);
  g = new GB(9000);
  for (const [x, y, z] of T.bulb) {
    g.mat(K.plain, 0xffcf8a, 0.3, 0, 1);
    g.ball(x, y, z, 0.036, 0.046, 8, 6, undefined, -1);
  }
  for (const [x, y, z] of T.lamp) {
    g.mat(K.plain, 0xffd79a, 0.3, 0, 1);
    g.ball(x, y + 0.035, z, 0.042, 0.05, 9, 6, undefined, -1);
  }
  for (const [x, z] of [T.one, T.six]) {
    g.mat(K.plain, 0xe07a4a, 0.4, 0, 0.16);
    g.lathe(
      x - 0.1,
      z + 0.08,
      [
        [0.075, 0.73],
        [0.04, 0.85],
        [0.001, 0.852],
      ],
      14,
    );
  }
  g.mat(K.plain, 0xffe2b0, 0.4, 0, 0.3);
  g.box(7.05, 2.28, -4.6, 7.1, 2.33, -3.2);
  {
    const q = g.geo();
    raPut(q, MAT.kit, 'bulbs', { cast: false });
    RAAT.b0 = Uint8Array.from({ length: g.v }, (_, i) => q.attributes.aSrf.array[i * 4 + 3]);
    RAAT.bm = q.attributes.aSrf;
    RAAT.L.at = -1;
  }
  yield;
  yield* piece(raStage, 'stage', 9000);
  yield* piece(raTables, 'tables', 12000);
  yield* piece(raHut, 'hut', 20000, [[7.2, 2.22, -3.9, 0.26, 3]]);
  yield* piece(raBar, 'bar', 20000);
  yield* piece(raShelf, 'shelf', 30000);
}
RAAT.fine = { job: null, done: 0, most: 0 };
/* ms: how long it may work now. True when everything stands */
function raSlices(ms) {
  const F = RAAT.fine;
  if (F.done) return true;
  if (!F.job) F.job = raRest();
  const t0 = performance.now();
  let t = t0;
  do {
    const q = F.job.next(),
      n = performance.now();
    F.most = Math.max(F.most, n - t);
    t = n;
    if (q.done) {
      F.done = 1;
      F.job = null;
      RAAT.G.at = -1;
      raShow();
      raStep(0);
      return true;
    }
  } while (t - t0 < ms);
  return false;
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    buildRaat();
  };
}

/* ---------- light ---------- */
/* the light of the strings on ground, walls and people: a few points of the lamp map (05), changed while the game runs */
function raLight(k) {
  const t = GU.uLamp && GU.uLamp.value;
  if (!t || !t.image || !t.image.data) return;
  const S = LM.S,
    sx = S / LM.w,
    sz = S / LM.h,
    D = t.image.data,
    G =
      RAAT.lm ||
      (RAAT.lm = (() => {
        const c = raW(0, -9),
          i0 = Math.floor((c[0] - 24 - LM.x0) * sx),
          i1 = Math.ceil((c[0] + 24 - LM.x0) * sx),
          j0 = Math.floor((c[1] - 24 - LM.z0) * sz),
          j1 = Math.ceil((c[1] + 24 - LM.z0) * sz),
          w = i1 - i0,
          h = j1 - j0,
          o = new Uint8Array(w * h * 4),
          a = new Float32Array(w * h);
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            for (let q = 0; q < 4; q++) o[(j * w + i) * 4 + q] = D[((j0 + j) * S + i0 + i) * 4 + q];
            const [u, v] = raL((i0 + i + 0.5) / sx + LM.x0, (j0 + j + 0.5) / sz + LM.z0),
              du = Math.max(0, Math.abs(u) - 6.2),
              dv = Math.max(0, v > -10.5 ? v + 3.6 : -17.2 - v);
            a[j * w + i] = Math.exp(-(du * du + dv * dv) / 5.5) * (1 + 0.35 * Math.exp(-((u - 6.6) ** 2 + (v + 10.4) ** 2) / 9));
          }
        return { i0, j0, w, h, o, a, t: null };
      })());
  const n = G.w * G.h,
    out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const e = G.a[i] * k;
    for (let q = 0; q < 3; q++) {
      const b = G.o[i * 4 + q] / 255;
      out[i * 4 + q] = Math.min(255, Math.sqrt(b * b + (e * [1.05, 0.7, 0.36][q]) / 4) * 255);
    }
    out[i * 4 + 3] = G.o[i * 4 + 3];
    const m = ((G.j0 + ((i / G.w) | 0)) * S + G.i0 + (i % G.w)) * 4;
    for (let q = 0; q < 4; q++) D[m + q] = out[i * 4 + q];
  }
  if (G.t) G.t.dispose();
  G.t = new THREE.DataTexture(out, G.w, G.h, THREE.RGBAFormat);
  G.t.needsUpdate = true;
  try {
    renderer.copyTextureToTexture(G.t, t, null, new THREE.Vector2(G.i0, G.j0));
  } catch (e) {
    t.needsUpdate = true;
  }
}
function raBulbPut(k) {
  const A = RAAT.bm,
    B = RAAT.b0;
  if (A) {
    for (let i = 0; i < B.length; i++) A.array[i * 4 + 3] = B[i] * k;
    A.needsUpdate = true;
  }
  raLight(k);
}
function raWinPut(i, k) {
  const w = RAAT.W[i],
    A = RAAT.em,
    B = RAAT.e0;
  if (!A) return;
  for (let j = w.a; j < w.a + w.n; j++) A.array[j * 4 + 3] = B[j] * k;
  A.addUpdateRange && A.addUpdateRange(w.a * 4, w.n * 4);
  A.needsUpdate = true;
  w.at = k;
}

/* ---------- the handle ---------- */
RAAT.win = (i, k) => {
  const w = RAAT.W[clamp(i | 0, 0, 13)];
  if (k === undefined) return w.w;
  RAAT.auto = 0;
  w.w = clamp(+k || 0, 0, 1);
  return w.w;
};
RAAT.lamps = k => {
  if (k === undefined) return RAAT.L.w;
  RAAT.auto = 0;
  return (RAAT.L.w = clamp(+k || 0, 0, 1));
};
RAAT.open = k => {
  if (k === undefined) return RAAT.G.w;
  RAAT.auto = 0;
  return (RAAT.G.w = clamp(+k || 0, 0, 1));
};
RAAT.rope = k => {
  if (k === undefined) return RAAT.R;
  RAAT.R = k ? 1 : 0;
  raShow();
  return RAAT.R;
};
/* everything at once, without waiting: for the beginning of a scene */
RAAT.now = () => {
  if (RAT.m.walls) raSlices(1e9);
  for (const q of [RAAT.L, RAAT.G, ...RAAT.W]) q.k = q.w;
  raStep(0);
};
RAAT.own = () => {
  RAAT.auto = 1;
  RAAT.rope(1);
};
/* the neighbours have their own evenings: when each of them comes home, when the light goes out */
const RAHOUR = RAT.win.map((_, i) => {
  const R = RNG(900 + i * 13);
  R();
  return [18.4 + R() * 1.9, 22 + R() * 2.6];
});
function raHours() {
  const h = DAY.h,
    late = h < 5 ? h + 24 : h;
  const day = typeof DAYS !== 'undefined' ? DAYS.day | 0 : 0;
  RAAT.W.forEach((w, i) => {
    const [a, b] = RAHOUR[i];
    /* two or three are out, every evening others */ w.w = late > a && late < b && (i * 7 + day * 3) % 5 !== 1 ? 1 : 0;
  });
  /* RAAT.night: the yard is open (18we) */ RAAT.L.w = RAAT.night ? 1 : late > 19 && late < 26 ? 0.55 : 0;
  RAAT.G.w = RAAT.night || RAAT.inside ? 1 : 0;
}
function raShow() {
  const m = RAT.m,
    S = RAT.sol;
  if (m.rope0) {
    m.rope1.visible = !!RAAT.R;
    m.rope0.visible = !RAAT.R;
  }
  if (S.gate === undefined) return;
  const o = RAAT.G.k > 0.5;
  SOLID.h[S.gate] = RAAT.G.k > 0.12 ? -9 : CURB + RAT.gh;
  for (const i of S.leaf) SOLID.h[i] = o ? CURB + RAT.gh : -9;
  SOLID.h[S.rope] = RAAT.R ? CURB + 0.95 : -9;
  if (typeof fineForget === 'function') {
    const [x, z] = raW(0, -2);
    fineForget(x, z, 7);
  }
}
function raStep(dt) {
  if (RAAT.auto) raHours();
  const L = RAAT.L,
    G = RAAT.G,
    to = (q, s) => {
      q.k = q.k < q.w ? Math.min(q.w, q.k + dt * s) : Math.max(q.w, q.k - dt * s);
    };
  to(L, 0.9);
  to(G, 0.55);
  if (Math.abs(L.k - L.at) > 0.012 || (L.at !== L.k && (L.k === 0 || L.k === L.w))) {
    L.at = L.k;
    raBulbPut(L.k);
  }
  RAAT.W.forEach((w, i) => {
    to(w, 2.6);
    if (w.k !== w.at) raWinPut(i, w.k);
  });
  if (G.k !== G.at) {
    G.at = G.k;
    const e = G.k * G.k * (3 - 2 * G.k);
    for (const s of [0, 1]) {
      const m = RAT.m['leaf' + s];
      if (m) {
        m.rotation.y = RAT.yaw + (s ? -1 : 1) * 2.94 * e;
        m.updateMatrix();
      }
    }
    raShow();
  }
}
HOOK.sim.push(dt => {
  if (!RAT.m.walls) return;
  [RAAT.u, RAAT.v] = raL(PL.x, PL.z);
  RAAT.near = hyp(PL.x - LMK.raat.x, PL.z - LMK.raat.z);
  if (RAAT.near < 420) raStep(dt);
  /* the chalk on the slates is Kalam (03e), fetched when he comes near */ if (
    RAAT.near < 150 &&
    !RAAT.chalk &&
    typeof handFont === 'function'
  ) {
    RAAT.chalk = 1;
    handFont(RAAT.paint);
  }
});
const RANEAR = ['gate', 'bush', 'boards', 'oldpaint', 'backs', 'shutters', 'hall', 'stage', 'tables', 'hut', 'bar', 'shelf'],
  RAFAR = ['rooms', 'bulbs', 'leaf0', 'leaf1'];
const raDraw = () => {
  const m = RAT.m;
  if (!m.walls) return;
  const [x, z] = raW(0, -9),
    d = hyp(camera.position.x - x, camera.position.z - z);
  m.walls.visible = d < 900;
  if (!RAAT.fine.done && d < 220) raSlices(2.2);
  for (const k of RANEAR) if (m[k]) m[k].visible = d < 190;
  for (const k of RAFAR) if (m[k]) m[k].visible = d < 420;
  if (m.lamp) m.lamp.visible = d < 420 && (DAY.h > 18 || DAY.h < 6.3);
  if (m.rope0) {
    m.rope1.visible = d < 170 && !!RAAT.R;
    m.rope0.visible = d < 170 && !RAAT.R;
  }
};
HOOK.draw.push(raDraw);
{
  const f = groundAt;
  groundAt = function (x, z, y = 0) {
    const a = x - RAT.x,
      b = z - RAT.z;
    if (a * a + b * b < 800) {
      const q = raFloor(a * RAT.c - b * RAT.s, a * RAT.s + b * RAT.c, y);
      if (q !== null) return q;
    }
    return f(x, z, y);
  };
}
