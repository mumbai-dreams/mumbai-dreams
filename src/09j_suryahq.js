/* ============================================================
   09j  THE GLASS HOUSE of Surya Cityworks, where Marine Drive ends and the Sea Link comes ashore: thirty-one floors in the shape of a leaf, each turned a
        little further than the one below, so that the two sharp edges climb round the house like a flame; at night they are two lines of gold that meet at
        the firm's sun on the roof. Below: a hall as high as a church, a square with water and seven steel blades. Frame SCW.H (09h): z+ to the sea and the
        road, x+ towards the tip of the land
   ============================================================ */
const SCQ = {
  x: 6,
  z: -12,
  a: 23,
  b: 12.4,
  y0: 14,
  fh: 4.05,
  n: 31,
  tw: 0.0265,
  r0: -0.26,
  plinth: 0.84,
  far: [],
  m: [],
  on: false,
  gen: null,
  done: false,
  R0: 300,
  R1: 350,
  glow: null,
  job: null,
};
SCQ.top = SCQ.y0 + SCQ.fh * SCQ.n;
clearPlot(SCW.H.x, SCW.H.z, SCW.H.yaw, -47, -46, 60, 33, -3);
LMK.suryahq = { x: SCW.H.w(6, -8)[0], z: SCW.H.w(6, -8)[1], r: 46 };
/* a leaf: two arcs that meet in two sharp edges, turned by t. [x, z, normal, metres], n steps to an arc; both arcs begin with their own normal */
function scLeaf(t, n, a = SCQ.a, b = SCQ.b, cx = SCQ.x, cz = SCQ.z) {
  const r = (a * a + b * b) / (2 * b),
    h = Math.asin(a / r),
    c = Math.cos(t),
    s = Math.sin(t),
    P = [];
  let l = 0,
    q = null;
  for (const d of [1, -1])
    for (let i = 0; i <= n; i++) {
      const e = lerp(-h, h, i / n),
        x0 = Math.sin(e) * r * d,
        z0 = (Math.cos(e) * r - (r - b)) * d,
        nx = Math.sin(e) * d,
        nz = Math.cos(e) * d,
        x = cx + x0 * c + z0 * s,
        z = cz - x0 * s + z0 * c;
      if (q) l += hyp(x - q[0], z - q[1]);
      q = [x, z];
      P.push([x, z, nx * c + nz * s, -nx * s + nz * c, l]);
    }
  return P;
}
const scTurn = f => SCQ.r0 + f * SCQ.tw,
  scTip = (f, d) => {
    const t = scTurn(f);
    return [SCQ.x + Math.cos(t) * SCQ.a * d, SCQ.z - Math.sin(t) * SCQ.a * d];
  };
function scHqFar() {
  scSign();
  const P = SCW.H,
    Q_ = SCQ,
    g = new GB(60000).at(P.x, CURB, P.z, P.yaw),
    F = new FB(),
    S = new SB(),
    N = 13,
    gold = (em = 0) => g.mat(K.plain, [0.66, 0.48, 0.22], 0.24, 0.9, em);
  /* floors: glass, a thin slab that stands out, a dark gap under it */
  for (let f = 0; f < Q_.n; f++) {
    const y = Q_.y0 + f * Q_.fh,
      R = scLeaf(scTurn(f), N),
      mech = f === 9 || f === 20;
    if (mech) {
      g.mat(K.galv, [0.3, 0.32, 0.33], 0.5, 0.4);
      twBand(g, R, -0.5, y + 0.1, -0.5, y + Q_.fh - 0.3);
    } else twFac(F, g, R, 0, y + 0.06, y + Q_.fh - 0.34, 1, FL.glass, 3.4, [0.92, 1.0, 1.04], 401 + f * 7, 0.55);
    g.mat(K.plain, 0xe7ecec, 0.3, 0.2);
    twBand(g, R, 0.55, y - 0.2, 0.55, y + 0.06);
    twBand(g, R, 0.55, y + 0.06, 0, y + 0.06);
    g.mat(K.plain, 0x9aa5a8, 0.5, 0.2);
    twBand(g, R, 0, y - 0.34, 0.55, y - 0.2);
  }
  /* the two edges: a blade of gold from floor to floor, its core alight after dark */ for (const d of [-1, 1])
    for (let f = 0; f <= Q_.n + 2; f++) {
      const p = scTip(f, d),
        q = scTip(f + 1, d),
        t = scTurn(f),
        y = Q_.y0 + f * Q_.fh,
        ux = Math.cos(t) * d,
        uz = -Math.sin(t) * d,
        vx = -uz,
        vz = ux;
      gold();
      for (const s of [-1, 1]) {
        const A = [p[0] + ux * 1.5, y - 0.2, p[1] + uz * 1.5],
          B = [q[0] + ux * 1.5, y + Q_.fh - 0.2, q[1] + uz * 1.5],
          C = [q[0] - ux * 0.8 + vx * s * 0.95, y + Q_.fh - 0.2, q[1] - uz * 0.8 + vz * s * 0.95],
          D = [p[0] - ux * 0.8 + vx * s * 0.95, y - 0.2, p[1] - uz * 0.8 + vz * s * 0.95];
        if (s > 0 === true) g.quad(D, A, B, C);
        else g.quad(A, D, C, B);
      }
      g.mat(K.ceramic, [1, 0.74, 0.3], 0.3, 0, 0.85);
      g.tube(
        [
          [p[0] + ux * 1.54, y - 0.2, p[1] + uz * 1.54],
          [q[0] + ux * 1.54, y + Q_.fh - 0.2, q[1] + uz * 1.54],
        ],
        0.11,
        4,
      );
    }
  /* roof: two screens of glass that go on turning, one higher than the other; the sun between them */ {
    const y = Q_.top,
      R = scLeaf(scTurn(Q_.n), N);
    g.mat(K.concrete, 0xb9b8b2, 0.6);
    twCap(g, R, 0.5, y + 0.06, true);
    g.mat(K.plain, 0xe7ecec, 0.3, 0.2);
    twBand(g, R, 0.55, y - 0.2, 0.55, y + 0.5);
    twBand(g, R, 0.55, y + 0.5, 0.2, y + 0.5);
    twBand(g, R, 0.2, y + 0.06, 0.2, y + 0.5, true);
    g.mat(K.galv, 0xaab2b4, 0.5, 0.3);
    g.box(Q_.x - 5, y, Q_.z - 3, Q_.x + 5, y + 3.2, Q_.z + 3, 'd');
    const t = scTurn(Q_.n);
    g.push();
    g.sub(Q_.x, y + 3.2, Q_.z, 0);
    g.mat(K.plain, 0x23384a, 0.4, 0.3);
    for (const x of [-5.6, 0, 5.6]) g.box(x - 0.16, 0, -0.5, x + 0.16, 2.6, -0.18);
    g.box(-6.6, 2.3, -0.5, 6.6, 2.6, 0.4);
    g.push();
    g.sub(0, 2.6, 0);
    scCrest(g, 9.2, 0.1);
    g.pop();
    g.pop();
    Q_.t = t;
  }
  /* the hall: columns, the glass skin leans outwards, its roof is the square's canopy */ {
    const R = scLeaf(scTurn(0), N),
      y = Q_.plinth;
    g.mat(K.stone, 0xe8e2d4, 0.35);
    twCap(g, scLeaf(scTurn(0), N, 27.5, 16.5), 0, y, true);
    for (let i = 0; i < 5; i++) {
      const o = 27.5 + i * 0.55,
        b = 16.5 + i * 0.55,
        A = scLeaf(scTurn(0), N, o, b),
        h = y - (i * y) / 5;
      twBand(g, A, 0, h - y / 5, 0, h);
      if (i < 4) twBand(g, A, 0.55, h - y / 5, 0, h - y / 5);
    }
    g.mat(K.timber, 0xb98a56, 0.45);
    twCap(g, R, 0.5, Q_.y0 - 0.34, false);
    g.mat(K.stone, 0xd9d2c2, 0.4);
    g.box(Q_.x - 6.5, y, Q_.z - 4.2, Q_.x + 6.5, Q_.y0 - 0.3, Q_.z + 3.2, 'td');
    for (let i = 0; i <= 6; i++)
      for (const d of [0, 1]) {
        const q = R[d * (N + 1) + 1 + Math.round((i * (N - 2)) / 6)],
          x = q[0] - q[2] * 1.6,
          z = q[1] - q[3] * 1.6;
        g.mat(K.stone, 0xf2efe6, 0.3);
        g.lathe(
          x,
          z,
          [
            [0.72, y],
            [0.62, y + 0.4],
            [0.55, 7],
            [0.62, Q_.y0 - 1.6],
            [1.0, Q_.y0 - 0.34],
          ],
          14,
        );
      }
    g.mat(K.plain, 0xe7ecec, 0.35, 0.15);
    g.push();
    g.sub(Q_.x - 3, 0, Q_.z + 16.2, -0.13);
    g.box(-9, 5.3, -4.6, 9, 5.72, 5.2);
    g.mat(K.timber, 0xb98a56, 0.45);
    g.quad([-8.9, 5.29, -4.5], [8.9, 5.29, -4.5], [8.9, 5.29, 5.1], [-8.9, 5.29, 5.1]);
    g.mat(K.stone, 0xf2efe6, 0.3);
    for (const x of [-7.4, 7.4])
      g.lathe(
        x,
        3.6,
        [
          [0.42, 0],
          [0.34, 0.4],
          [0.34, 5.3],
        ],
        14,
      );
    const q = P.w(...scIn(g, P, 0, 5.24));
    scFace(S, q[0], 5.72 + CURB, q[1], P.yaw - 0.13, 6.8, 1.7, 'name', { lamps: 0, glow: 1 });
    scBlue(g);
    g.box(-6.9, 5.72, 5.0, 6.9, 7.46, 5.2, 'f');
    g.pop();
  }
  /* the square: stone in bands, water in the middle, lawn along the sides, low wall towards the neighbours */
  {
    const z1 = 33,
      y = 0.03;
    g.mat(K.stone, 0xbfb6a6, 0.5);
    g.quad([-46, y, z1], [59, y, z1], [59, y, -45], [-46, y, -45]);
    g.mat(K.stone, 0x8f897e, 0.5);
    for (let i = 0; i < 9; i++) {
      const x = -40 + i * 11.6;
      g.quad([x, y + 0.008, z1], [x + 0.8, y + 0.008, z1], [x + 0.8, y + 0.008, 6], [x, y + 0.008, 6]);
    }
    g.mat(K.stone, 0x2c3336, 0.3);
    g.box(22, 0, 11, 46, 0.46, 27, 'd');
    g.mat(K.plain, [0.05, 0.14, 0.17], 0.03, 0.1);
    g.quad([22.6, 0.475, 26.4], [45.4, 0.475, 26.4], [45.4, 0.475, 11.6], [22.6, 0.475, 11.6]);
    g.mat(K.grass, [0.78, 0.92, 0.62], 0.9);
    for (const [a, b, c, d] of [
      [-45, 8, -26, 31],
      [-45, -44, -30, 2],
      [36, -44, 58, 2],
    ])
      g.quad([a, 0.06, d], [c, 0.06, d], [c, 0.06, b], [a, 0.06, b]);
    g.mat(K.stone, 0xded6c6, 0.5);
    for (const [a, b, c, d] of [
      [-46.2, -45.2, 59.2, -44.8],
      [-46.2, -45, -45.8, 32],
      [58.8, -45, 59.2, 32],
    ])
      g.box(a, 0, b, c, 1.05, d, 'd');
  }
  /* seven blades of polished champagne steel in the water, bent like the rays of the mark: full in the middle, thin at the edges, each with a slight twist, on a thin
     dark foot. After dark small lamps in the water shine up at them */
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) / 3,
      h = 9.4 - 3.4 * u * u,
      x0 = 34 + u * 7.4,
      d = i & 1 ? 1 : -1,
      turn = t => d * (0.3 - 0.62 * t);
    for (const s of [-1, 1]) {
      g.mat(K.plain, [0.74, 0.6, 0.4], 0.17, 0.92);
      g.sheet(
        8,
        22,
        (a, v) => {
          const t = 1 - v,
            q = (a * 2 - 1) * s,
            w = 0.95 * (1 - 0.95 * t ** 1.5),
            o = q * w,
            e = s * 0.17 * (1 - 0.7 * t) * (1 - q * q),
            c = Math.cos(turn(t)),
            n = Math.sin(turn(t));
          return [
            x0 + u * 3.4 * t * t + o * c + e * n,
            0.6 + h * t + 0.35 * t * t * q * d,
            19 + 1.2 * Math.sin(t * PI) * d - o * n + e * c,
          ];
        },
        (a, v) => {
          g.em = 0.036 * Math.max(0, v - 0.3) ** 2;
          return [a * 1.9, v * h];
        },
      );
      g.em = 0;
    }
    g.push();
    g.sub(x0, 0, 19, turn(0));
    g.mat(K.stone, [0.035, 0.038, 0.042], 0.22);
    g.box(-1.08, 0.3, -0.24, 1.08, 0.56, 0.24, 'd');
    g.mat(K.plain, [0.02, 0.02, 0.022], 0.4, 0.5);
    g.box(-0.9, 0.56, -0.1, 0.9, 0.62, 0.1, 'd');
    g.pop();
  }
  const add = (geo, mat, n, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = o.cast !== false;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.userData.lm = 'surya house far ' + n;
    onceOnGPU(geo);
    scene.add(m);
    Q_.far.push(m);
    return m;
  };
  add(g.geo(), MAT.kit, 'kit');
  add(F.geo(), MAT.fac, 'glass');
  add(S.geo(), SCW.print, 'name', { cast: false });
}
/* a point given in the builder's present frame, back in the frame of the plot */
const scIn = (g, P, x, z) => {
  const X = g.ox + x * g.cs + z * g.sn,
    Z = g.oz - x * g.sn + z * g.cs;
  return P.l(X, Z);
};
/* coconut palms: they come from the city's own trees, with wind and shade like all others */ const SCQP = [
  [-24, 29],
  [-14, 30.5],
  [14, 30.5],
  [18.5, 8.5],
  [48.5, 9],
  [48.5, 29],
  [-40, 27],
  [-40, 14],
  [-38, -8],
  [-38, -26],
  [52, -8],
  [52, -28],
];
{
  const T = MAP.trees,
    n = T.n,
    m = SCQP.length;
  for (const k in T)
    if (T[k] && T[k].length === n && typeof T[k] !== 'string') {
      const A = T[k],
        B = new A.constructor(n + m);
      B.set
        ? B.set(A)
        : A.forEach((v, i) => {
            B[i] = v;
          });
      SCQP.forEach(([x, z], i) => {
        const w = SCW.H.w(x, z);
        B[n + i] = k === 'x' ? w[0] : k === 'z' ? w[1] : k === 't' ? 2 : k === 's' ? 1.08 + 0.2 * hash(i * 3.7) : hash(i) * TAU;
      });
      T[k] = B;
    }
  T.n = n + m;
}
/* a stone bowl with real planting; k = its size. kind 0: box clipped to a ball, 1: box clipped to a cone, 2: bougainvillea, which nobody can clip. Round every rim grows something
   low that hangs over it. g takes stone, earth, stems and blossom, L the leaves */
function scBowl(g, L, x, z, kind, k, R) {
  const rim = 0.62 * k,
    card = (c, n, s, tilt, sway) => {
      const f = new V3(n[0] + R.r(-tilt, tilt), n[1] + R.r(-tilt, tilt), n[2] + R.r(-tilt, tilt)).normalize(),
        a = Math.abs(f.y) > 0.9 ? new V3(1, 0, 0) : new V3(0, 1, 0),
        r = new V3().crossVectors(a, f).normalize(),
        u = new V3().crossVectors(f, r),
        w = R() * TAU,
        p = Math.cos(w) * s,
        q = Math.sin(w) * s,
        P = [],
        N = [],
        o = R.b(0.7) ? 0.5 : 0;
      for (const [i, j] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const A = i * p - j * q,
          B = i * q + j * p,
          e = [r.x * A + u.x * B, r.y * A + u.y * B, r.z * A + u.z * B],
          m = new V3(n[0] + e[0] * 1.6, n[1] + e[1] * 1.6 + 0.15, n[2] + e[2] * 1.6).normalize();
        P.push([c[0] + e[0], c[1] + e[1], c[2] + e[2]]);
        N.push([m.x, m.y, m.z]);
      }
      L.quad(
        P,
        N,
        [
          [o + 0.01, 0.01],
          [o + 0.49, 0.01],
          [o + 0.49, 0.49],
          [o + 0.01, 0.49],
        ],
        [sway, sway, sway, sway],
      );
    };
  g.mat(K.stone, 0xe6dfd0, 0.5);
  g.lathe(
    x,
    z,
    [
      [0.7, 0],
      [0.78, 0.1],
      [0.95, 0.52],
      [1, 0.6],
      [0.98, 0.64],
      [0.88, 0.64],
      [0.85, 0.55],
    ].map(q => [q[0] * k, q[1] * k]),
    24,
  );
  g.mat(K.bark, [0.15, 0.11, 0.075], 0.95);
  g.disc(x, 0.57 * k, z, 0.87 * k, 20);
  if (kind === 0) {
    const r = 0.66 * k,
      cy = rim + 0.5 * k;
    g.mat(K.plain, [0.01, 0.024, 0.007], 0.95);
    g.ball(x, cy, z, r * 0.9, r * 0.9, 12, 8, null, -1);
    for (let i = 0; i < 118; i++) {
      const h = 1 - ((i + 0.5) / 118) * 1.72,
        q = Math.sqrt(1 - h * h),
        a = i * 2.39996,
        n = [Math.cos(a) * q, h, Math.sin(a) * q],
        e = r * R.r(0.95, 1.01);
      card([x + n[0] * e, cy + n[1] * e, z + n[2] * e], n, 0.155 * k, 0.2, 0.05);
    }
  } else if (kind === 1) {
    const h = 1.75 * k,
      r = 0.58 * k,
      y = rim - 0.02;
    g.mat(K.plain, [0.01, 0.024, 0.007], 0.95);
    g.lathe(
      x,
      z,
      [
        [r * 0.88, y],
        [r * 0.45, y + h * 0.5],
        [0.01, y + h * 0.97],
      ],
      12,
    );
    for (let i = 0; i < 170; i++) {
      const q = Math.sqrt((i + 0.5) / 170),
        a = i * 2.39996,
        n = [Math.cos(a) * 0.95, 0.31, Math.sin(a) * 0.95],
        e = r * q * R.r(0.95, 1.02);
      card([x + n[0] * e, y + h * (1 - q), z + n[2] * e], q < 0.16 ? [n[0] * 0.5, 0.86, n[2] * 0.5] : n, (0.1 + 0.05 * q) * k, 0.18, 0.06);
    }
  } else {
    g.mat(K.bark, [0.34, 0.26, 0.18], 0.85);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.3;
      g.tube(
        [
          [x + Math.cos(a) * 0.08, 0.56 * k, z + Math.sin(a) * 0.08],
          [x + Math.cos(a) * 0.24 * k, 1.0 * k, z + Math.sin(a) * 0.24 * k],
          [x + Math.cos(a) * 0.62 * k, 1.42 * k, z + Math.sin(a) * 0.62 * k],
        ],
        0.02 * k,
        5,
        0.008,
      );
    }
    const tip = [];
    for (let i = 0; i < 96; i++) {
      const h = 1 - ((i + 0.5) / 96) * 1.25,
        q = Math.sqrt(1 - h * h),
        a = i * 2.39996,
        lump = 0.82 + 0.22 * Math.sin(a * 3 + h * 4) + R.r(-0.1, 0.12),
        n = [Math.cos(a) * q, h, Math.sin(a) * q],
        c = [x + n[0] * 0.86 * k * lump, (1.12 + n[1] * 0.62 * lump) * k, z + n[2] * 0.86 * k * lump];
      card(c, n, R.r(0.15, 0.22) * k, 0.55, 0.35);
      if (h > -0.1) tip.push([c, n]);
    }
    /* papery bracts in threes, magenta and a lighter pink, on the outer shoots */ for (let i = 0; i < 120; i++) {
      const [c, n] = tip[(R() * tip.length) | 0],
        a = R() * TAU,
        s = R.r(0.035, 0.06) * k,
        p = [c[0] + n[0] * 0.07 + R.r(-0.13, 0.13), c[1] + n[1] * 0.07 + R.r(-0.1, 0.12), c[2] + n[2] * 0.07 + R.r(-0.13, 0.13)];
      g.mat(K.plain, i % 3 ? [0.62, 0.035, 0.2] : [0.78, 0.14, 0.3], 0.7);
      for (let j = 0; j < 2; j++) {
        const b = a + j * 1.7,
          u = Math.cos(b) * s,
          v = Math.sin(b) * s,
          q = [
            [p[0] - u, p[1] - s * 0.3, p[2] - v],
            [p[0] + v * 0.7, p[1] - s * 0.8, p[2] - u * 0.7],
            [p[0] + u, p[1] + s * 0.9, p[2] + v],
            [p[0] - v * 0.7, p[1] + s, p[2] + u * 0.7],
          ];
        g.quad(...q);
        g.quad(...q.reverse());
      }
    }
  }
  /* what hangs over the rim */ for (let i = 0; i < 66; i++) {
    const a = (i / 66) * TAU + R.r(-0.05, 0.05),
      low = i % 3 === 0,
      e = (low ? 0.99 : 0.84) * k;
    card(
      [x + Math.cos(a) * e, (low ? R.r(0.46, 0.58) : 0.67) * k, z + Math.sin(a) * e],
      [Math.cos(a) * (low ? 0.95 : 0.6), low ? 0.3 : 0.8, Math.sin(a) * (low ? 0.95 : 0.6)],
      R.r(0.11, 0.19) * k,
      0.4,
      0.2,
    );
  }
}
/* ---------- near: fins, the glass of the hall, what is inside, benches, lamps, trees ---------- */
function* scHqFine(add) {
  const P = SCW.H,
    Q_ = SCQ,
    R = RNG(5150),
    mk = n => new GB(n).at(P.x, CURB, P.z, P.yaw),
    y = Q_.plinth,
    cl = mk(1500),
    LV = new LB();
  let g = mk(60000);
  cl.mat(0, 0xffffff, 0.5);
  const wh = (c = 0xf4f4f1) => g.mat(K.plain, c, 0.35, 0.08),
    gold = () => g.mat(K.plain, [0.66, 0.48, 0.22], 0.24, 0.9);
  /* fins on every floor, thin and close: they give the glass its grain when you stand below */ for (let f = 0; f < Q_.n; f++) {
    const Y = Q_.y0 + f * Q_.fh,
      L = scLeaf(scTurn(f), 26);
    if (f === 9 || f === 20) {
      g.mat(K.galv, [0.42, 0.44, 0.45], 0.5, 0.4);
      for (let k = 0; k < 9; k++) twBand(g, scLeaf(scTurn(f), 13), -0.2, Y + 0.3 + k * 0.38, 0.1, Y + 0.42 + k * 0.38);
    } else {
      wh(0xdfe5e6);
      for (const q of L) {
        const tx = -q[3],
          tz = q[2],
          a = 0.035;
        for (const s of [-1, 1]) {
          const A = [q[0] + tx * a * s, Y + 0.06, q[1] + tz * a * s],
            B = [A[0] + q[2] * 0.5, Y + 0.06, A[2] + q[3] * 0.5],
            C = [B[0], Y + Q_.fh - 0.34, B[2]],
            D = [A[0], Y + Q_.fh - 0.34, A[2]];
          if (s > 0) g.quad(A, B, C, D);
          else g.quad(B, A, D, C);
        }
      }
    }
    if (f % 6 === 5) {
      add(g, 'fins ' + f);
      yield 0;
      g = mk(60000);
    }
  }
  add(g, 'fins');
  yield 0;
  g = mk(60000);
  /* the hall's glass on slim ribs, two doors that turn; inside: pale floor, a wall of wood with the name, a desk, gates, lifts, sofas, a sun of brass rods under the ceiling */ {
    const L = scLeaf(scTurn(0), 13),
      D = q => {
        const a = P.w(q[0], q[1]);
        return q[3] > 0.8 && Math.abs(q[0] - (Q_.x - 3)) < 3.4;
      };
    for (let i = 0; i + 1 < L.length; i++) {
      const p = L[i],
        q = L[i + 1];
      if (q[4] - p[4] < 0.1) continue;
      const door = D(p) && D(q),
        h0 = door ? 3.0 : y + 0.02;
      cl.quad(
        [p[0] - p[2] * 0.3, h0, p[1] - p[3] * 0.3],
        [q[0] - q[2] * 0.3, h0, q[1] - q[3] * 0.3],
        [q[0], Q_.y0 - 0.34, q[1]],
        [p[0], Q_.y0 - 0.34, p[1]],
      );
      wh();
      g.tube(
        [
          [p[0] - p[2] * 0.3, y, p[1] - p[3] * 0.3],
          [p[0], Q_.y0 - 0.34, p[1]],
        ],
        0.07,
        5,
      );
      for (const h of [3.0, 6.6, 10.2]) {
        const o = -0.3 + (0.3 * (h - y)) / (Q_.y0 - y);
        g.tube(
          [
            [p[0] + p[2] * o, h, p[1] + p[3] * o],
            [q[0] + q[2] * o, h, q[1] + q[3] * o],
          ],
          0.045,
          4,
        );
      }
    }
    SCQ.door = [Q_.x - 3, Q_.z + Q_.b - 1.2];
  }
  {
    const z = Q_.z + 3.2,
      x = Q_.x;
    g.mat(K.timber, 0x9a6438, 0.4);
    for (let i = 0; i < 44; i++) g.box(x - 6.4 + i * 0.291, y, z, x - 6.4 + i * 0.291 + 0.2, 9.6, z + 0.1, 'bd');
    g.push();
    g.sub(x, 6.1, z + 0.16);
    scCrest(g, 1.9, 0.1);
    g.pop();
    wh(0x17324c);
    g.box(x - 4.2, y, z + 2.6, x + 4.2, y + 1.08, z + 3.4, 'd');
    g.mat(K.stone, 0xf4f0e6, 0.2);
    g.box(x - 4.3, y + 1.08, z + 2.5, x + 4.3, y + 1.15, z + 3.5);
    g.mat(K.ceramic, 0xffd890, 0.3, 0, 0.7);
    g.box(x - 4.2, y + 0.04, z + 3.4, x + 4.2, y + 0.07, z + 3.41, 'b');
    for (const q of [-2.4, 0, 2.4]) {
      g.mat(K.plain, 0x14181a, 0.3, 0.2);
      g.box(x + q - 0.28, y + 1.2, z + 2.75, x + q + 0.28, y + 1.52, z + 2.78);
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const X = x + s * (8.2 + i * 1.5);
        g.mat(K.plain, 0xc4c9ca, 0.25, 0.9);
        g.box(X - 0.1, y, z - 1.2, X + 0.1, y + 0.98, z + 0.5, 'd');
        g.mat(K.ceramic, 0x3fb06a, 0.3, 0, 0.6);
        g.box(X - 0.06, y + 0.985, z + 0.3, X + 0.06, y + 0.99, z + 0.4);
      }
    for (const s of [-1, 1])
      for (let i = 0; i < 2; i++) {
        g.push();
        g.sub(x + s * 6.5, y, Q_.z - 1.9 + i * 2.8, (s * PI) / 2);
        gold();
        g.box(-0.95, 0, 0, 0.95, 2.5, 0.06, 'b');
        g.mat(K.plain, 0xb9bfc2, 0.22, 0.95);
        g.box(-0.8, 0.02, 0.06, -0.01, 2.35, 0.08, 'b');
        g.box(0.01, 0.02, 0.06, 0.8, 2.35, 0.08, 'b');
        g.pop();
      }
    /* hanging sun: rods on wires, longer towards the middle */ gold();
    for (let i = 0; i < 70; i++) {
      const a = i * 2.39996,
        r = Math.sqrt(i / 70) * 5.2,
        X = x - 3 + Math.cos(a) * r,
        Z = Q_.z + 8.2 + Math.sin(a) * r * 0.42,
        l = 2.6 * (1 - r / 5.6) + 0.5;
      g.box(X - 0.03, 10.4 - l, Z - 0.03, X + 0.03, 10.4, Z + 0.03);
      if (i % 3 === 0) {
        g.mat(K.ceramic, 0xffe4b0, 0.3, 0, 0.95);
        g.ball(X, 10.36 - l, Z, 0.07, 0.07, 6, 4, null, -0.98);
        g.mat(K.cable, 0x2a2d30, 0.5, 0.5);
        g.tube(
          [
            [X, 10.4, Z],
            [X, Q_.y0 - 0.34, Z],
          ],
          0.006,
          3,
        );
        gold();
      }
    }
    for (const [X, Z, a] of [
      [x - 15, Q_.z + 3.5, 0.5],
      [x - 12.4, Q_.z + 5.8, 2.7],
      [x + 14.6, Q_.z + 1.2, -0.5],
      [x + 11.8, Q_.z - 2.4, -2.6],
    ]) {
      g.push();
      g.sub(X, y, Z, a);
      g.mat(K.canvas, 0xc9b48a, 0.85);
      g.box(-1.1, 0.14, -0.42, 1.1, 0.44, 0.42);
      g.box(-1.1, 0.44, -0.44, 1.1, 0.82, -0.22);
      g.box(-1.12, 0.3, -0.42, -0.92, 0.62, 0.42);
      g.box(0.92, 0.3, -0.42, 1.12, 0.62, 0.42);
      g.mat(K.plain, 0x2a2d30, 0.5, 0.6);
      for (const p of [-1, 1]) for (const q of [-0.35, 0.35]) g.box(p - 0.03, 0, q - 0.03, p + 0.03, 0.14, q + 0.03);
      g.pop();
    }
  }
  add(g, 'hall');
  yield 0;
  g = mk(60000);
  /* square: jets, lamps in the ground, benches, planters, flags */ {
    for (let i = 0; i < 9; i++) {
      g.mat(K.plain, [0.8, 0.9, 0.92], 0.1);
      const x = 24.6 + i * 2.35,
        L = [];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        L.push([x + (t - 0.5) * 0.1, 0.47 + 1.5 * 4 * t * (1 - t), 13 + t * 2.0]);
      }
      g.tube(L, 0.022, 4, 0.05);
    }
    for (let i = 0; i < 8; i++) {
      const x = -24 + i * 6.2;
      g.mat(K.plain, 0x2a3034, 0.5, 0.6);
      g.lathe(
        x,
        32.2,
        [
          [0.1, 0],
          [0.1, 0.85],
          [0.07, 0.9],
        ],
        8,
      );
      g.mat(K.ceramic, 0xffe8bc, 0.3, 0, 0.9);
      g.lathe(
        x,
        32.2,
        [
          [0.085, 0.9],
          [0.085, 1.02],
          [0.001, 1.04],
        ],
        8,
      );
    }
    for (const [x, z, a] of [
      [-20, 20, 0],
      [-10, 24, 0],
      [12, 24, 0],
      [18, 16, 1.57],
      [50, 18, 1.57],
    ]) {
      g.push();
      g.sub(x, 0, z, a);
      g.mat(K.stone, 0xe9e3d5, 0.4);
      g.box(-1.6, 0, -0.3, 1.6, 0.4, 0.3, 'd');
      g.mat(K.timber, 0xa8784a, 0.5);
      for (let k = 0; k < 4; k++) g.box(-1.5, 0.4, -0.28 + k * 0.145, 1.5, 0.45, -0.28 + k * 0.145 + 0.11);
      g.pop();
    }
    for (const [x, z, kind, k] of [
      [-6.8, 27.5, 1, 1.05],
      [0.8, 27.5, 1, 1.05],
      [-28, 10, 2, 1.1],
      [-22, 6.5, 0, 0.9],
      [20, 5.5, 0, 1.05],
      [30, 6, 2, 1],
      [40, 6, 0, 0.9],
    ])
      scBowl(g, LV, x, z, kind, k, R);
    for (let i = 0; i < 3; i++) {
      const x = -34 + i * 2.4;
      g.mat(K.plain, 0xdfe6e8, 0.3, 0.5);
      g.lathe(
        x,
        29.5,
        [
          [0.16, 0],
          [0.1, 0.3],
          [0.045, 10.8],
          [0.001, 10.9],
        ],
        8,
      );
      g.mat(
        K.canvas,
        [
          [0.05, 0.14, 0.24],
          [0.95, 0.72, 0.28],
          [0.05, 0.14, 0.24],
        ][i],
        0.7,
      );
      g.push();
      g.sub(x, 9.1, 29.5, 0.9 + i * 0.12);
      g.sheet(
        8,
        3,
        (u, v) => [0.06 + u * 2.4, 1.5 - v * 1.5, 0.16 * Math.sin(u * 8 + i) * u, 1, u],
        (u, v) => [u * 2.4, v * 1.5],
        { back: 1 },
      );
      g.sway(0);
      g.pop();
    }
  }
  add(g, 'square');
  {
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
    m.userData.lm = 'surya house leaves';
    add(m);
  }
  yield 0;
  twGlass();
  {
    const m = new THREE.Mesh(cl.geo(), TWR.glass);
    m.renderOrder = 28;
    m.castShadow = false;
    m.userData.lm = 'surya house glass';
    add(m);
  }
}
function scHqAdd(q, n) {
  if (q instanceof GB) {
    if (!q.v) return;
    const m = new THREE.Mesh(q.geo(), MAT.kit);
    m.castShadow = m.receiveShadow = true;
    m.userData.lm = 'surya house near ' + n;
    q = m;
  }
  if (q.geometry.index) onceOnGPU(q.geometry);
  q.matrixAutoUpdate = false;
  q.visible = SCQ.on;
  scene.add(q);
  SCQ.m.push(q);
}
/* ---------- solid; the turned floors as three boxes each for the helicopter ---------- */
function scHqSolids() {
  const P = SCW.H,
    Q_ = SCQ,
    add = (x0, z0, x1, z1, h) => {
      const [x, z] = P.w((x0 + x1) / 2, (z0 + z1) / 2);
      return addSolid(x, z, Math.abs(x1 - x0) / 2, Math.abs(z1 - z0) / 2, P.yaw, h + CURB);
    },
    post = (x, z, r, h) => {
      const q = P.w(x, z);
      addPost(q[0], q[1], r, h);
    };
  add(Q_.x - 6.5, Q_.z - 4.2, Q_.x + 6.5, Q_.z + 3.3, 14);
  add(Q_.x - 4.3, Q_.z + 5.7, Q_.x + 4.3, Q_.z + 6.7, 2.1);
  add(22, 11, 46, 27, 0.6);
  for (const [a, b, c, d] of [
    [-46.2, -45.2, 59.2, -44.8],
    [-46.2, -45, -45.8, 32],
    [58.8, -45, 59.2, 32],
  ])
    add(a, b, c, d, 1.1);
  {
    const R = scLeaf(scTurn(0), 13);
    for (let i = 0; i + 1 < R.length; i++) {
      const p = R[i],
        q = R[i + 1],
        l = hyp(q[0] - p[0], q[1] - p[1]);
      if (l < 0.1) continue;
      const mx = (p[0] + q[0]) / 2 - p[2] * 0.3,
        mz = (p[1] + q[1]) / 2 - p[3] * 0.3;
      if ((p[3] + q[3]) / 2 > 0.8 && Math.abs(mx - (Q_.x - 3)) < 3) continue;
      const w = P.w(mx, mz);
      addSolid(w[0], w[1], l / 2, 0.12, P.yaw + Math.atan2((p[2] + q[2]) / 2, (p[3] + q[3]) / 2), 14);
    }
    for (let i = 0; i <= 6; i++)
      for (const d of [0, 1]) {
        const q = R[d * 14 + 1 + Math.round((i * 11) / 6)];
        post(q[0] - q[2] * 1.6, q[1] - q[3] * 1.6, 0.7, 14);
      }
  }
  for (const s of [-7.4, 7.4]) {
    const c = Math.cos(-0.13),
      n = Math.sin(-0.13);
    post(Q_.x - 3 + s * c + 3.6 * n, Q_.z + 16.2 - s * n + 3.6 * c, 0.42, 5.3);
  }
}
{
  const f = landmarkRoofs;
  landmarkRoofs = function () {
    f();
    const P = SCW.H,
      Q_ = SCQ;
    for (let k = 0; k < 6; k++) {
      const f0 = (k * Q_.n) / 6,
        t = scTurn(f0 + Q_.n / 12),
        y0 = Q_.y0 + f0 * Q_.fh,
        B = [];
      for (const [a, b] of [
        [0.98, 0.28],
        [0.78, 0.6],
        [0.5, 0.86],
        [0.22, 1],
      ])
        B.push([-Q_.a * a, -Q_.b * b, Q_.a * a, Q_.b * b, y0 - (k ? 0 : 0.4) + CURB, y0 + (Q_.n / 6) * Q_.fh + (k === 5 ? 0.5 : 0) + CURB]);
      const [x, z] = P.w(Q_.x, Q_.z),
        w = P.yaw + t;
      ROOF.lm.push({ x, z, c: Math.cos(w), s: Math.sin(w), R: 28, box: B, rnd: [] });
      if (k === 5)
        ROOF.lm.push({
          x,
          z,
          c: P.c,
          s: P.s,
          R: 14,
          box: [
            [-9.4, -1, 9.4, 1, Q_.top + 5 + CURB, Q_.top + 15 + CURB],
            [-5, -3, 5, 3, Q_.top + CURB, Q_.top + 3.2 + CURB],
          ],
          rnd: [],
        });
    }
    /* five shallow steps round the hall */ const t = scTurn(0),
      [x, z] = P.w(Q_.x, Q_.z);
    for (const [a, b] of [
      [26.2, 4.8],
      [21, 9.8],
      [14, 13.6],
      [7, 16],
    ])
      addDeck(x, z, a, b, P.yaw + t, CURB + Q_.plinth, CURB + Q_.plinth);
    /* and slopes for the feet in front and behind */ const w = P.yaw + t,
      s = Math.sin(w),
      c = Math.cos(w),
      o = 17.7;
    addDeck(x + s * o, z + c * o, 13, 2.0, w, CURB + Q_.plinth, CURB + 0.05);
    addDeck(x - s * o, z - c * o, 13, 2.0, w, CURB + 0.05, CURB + Q_.plinth);
  };
}
for (const [x, z, i, r] of [
  [-3, 16, 1.4, 22],
  [-20, 24, 0.9, 18],
  [14, 24, 0.9, 18],
  [34, 19, 1.0, 20],
  [-30, 0, 0.8, 20],
  [40, -8, 0.8, 20],
  [6, -12, 1.2, 26],
]) {
  const q = SCW.H.w(x, z);
  EXTRA_LIGHTS.push([q[0], q[1], i, r]);
}
function scHqGlows() {
  const P = SCW.H,
    Q_ = SCQ,
    G = (Q_.glow = new Glows(170, { min: 0.0012 })),
    at = (x, y, z, s, r, g, b) => {
      const q = P.w(x, z);
      G.add(q[0], y + CURB, q[1], s, r, g, b);
    };
  for (const d of [-1, 1])
    for (let f = 0; f <= Q_.n + 2; f++) {
      const p = scTip(f, d),
        t = scTurn(f);
      at(p[0] + Math.cos(t) * 1.8 * d, Q_.y0 + f * Q_.fh, p[1] - Math.sin(t) * 1.8 * d, 0.9, 1.4, 0.82, 0.26);
    }
  const y = Q_.top + 5.8;
  for (let i = 0; i < 7; i++) {
    const a = (PI * (i + 0.5)) / 7;
    for (const l of [5.6, 8.2])
      for (const s of [-1, 1]) at(Q_.x - Math.cos(a) * l, y + Math.sin(a) * l, Q_.z + s * 0.8, 1.7, 1.5, 0.84, 0.24);
  }
  at(Q_.x, y + 10.2, Q_.z, 1.6, 2.3, 0.1, 0.06);
  for (let i = 0; i < 8; i++) at(-24 + i * 6.2, 1.0, 32.2, 0.5, 1.1, 0.8, 0.42);
  for (const x of [-8, -3, 2]) at(Q_.x + x, 9, Q_.z + 8, 1.6, 0.9, 0.62, 0.26);
  /* lamps in the water, one at the foot of every blade */ for (let i = 0; i < 7; i++)
    at(34 + ((i - 3) / 3) * 7.4, 0.6, 19.7, 0.5, 0.9, 0.66, 0.36);
  G.commit();
  scene.add(G.mesh);
}
function buildSuryaHouse() {
  scHqFar();
  scHqSolids();
  scHqGlows();
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    buildSuryaHouse();
  };
}
