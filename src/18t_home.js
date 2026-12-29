/* ============================================================
   18t  HOME. What can be done at home, and the light of a room at home. Two homes: the family's flat over the garage (18ta builds it, the house is 09f) and a flat by the sea that can be bought.
        The rooms are drawn the way the shops' rooms are (10f to 10l), with a sun of their own (homeMat). HOMEL: the homes, HOME: what is going on, HUSE: what can be used where, HPL: where one lies, sits and looks from
   ============================================================ */
/* the family's flat stands on ground of its own, the flat by the sea is found among the city's houses (10dz) */
const HOMEL = [{ k: 'chawl' }, ...HMS.list],
  HOME = {
    at: null,
    h: null,
    own: {},
    deco: {},
    box: {},
    ate: -99,
    day: 0,
    lamp: 1,
    fan: 1,
    tv: 0,
    rad: 0,
    diya: 0,
    t: 0,
    sit: null,
    cook: null,
    mat: null,
    me: 0,
    cam: 0,
    err: 0,
  };
const homeMine = h => h.k === 'chawl' || !!HOME.own[h.k];
/* ---------- small tools for building: g is any builder with mat, box, quad, tube, lathe ---------- */
function homeTools(g) {
  const O = { g };
  /* a wall between two points in plan, seen from its right-hand side when walking from a to b, with holes [t0, t1, y0, y1] in metres along it */
  O.wall = (a, b, y0, y1, holes = [], step = 1.1) => {
    const L = hyp(b[0] - a[0], b[1] - a[1]),
      P = (t, y) => [lerp(a[0], b[0], t / L), y, lerp(a[1], b[1], t / L)],
      X = [0, L],
      Y = [y0, y1];
    for (const q of holes) {
      X.push(clamp(q[0], 0, L), clamp(q[1], 0, L));
      Y.push(clamp(q[2], y0, y1), clamp(q[3], y0, y1));
    }
    for (let t = step; t < L; t += step) X.push(t);
    X.sort((p, q) => p - q);
    Y.sort((p, q) => p - q);
    for (let i = 0; i + 1 < X.length; i++)
      for (let j = 0; j + 1 < Y.length; j++) {
        const p = X[i],
          q = X[i + 1],
          r = Y[j],
          s = Y[j + 1];
        if (q - p < 0.002 || s - r < 0.002) continue;
        const mx = (p + q) / 2,
          my = (r + s) / 2;
        if (holes.some(h => mx > h[0] && mx < h[1] && my > h[2] && my < h[3])) continue;
        g.quad(P(p, r), P(q, r), P(q, s), P(p, s));
      }
    return O;
  };
  /* the thickness of a hole through a wall from v = 0 to v = -t */
  O.reveal = (u0, u1, y0, y1, t, sill = true) => {
    g.quad([u0, y0, 0], [u0, y0, -t], [u0, y1, -t], [u0, y1, 0]);
    g.quad([u1, y0, -t], [u1, y0, 0], [u1, y1, 0], [u1, y1, -t]);
    g.quad([u0, y1, -t], [u1, y1, -t], [u1, y1, 0], [u0, y1, 0]);
    if (sill) g.quad([u0, y0, 0], [u1, y0, 0], [u1, y0, -t], [u0, y0, -t]);
    return O;
  };
  O.pot = (x, y, z, s = 1, c = 0xc8923a) => {
    g.mat(K.brass, c, 0.3, 0.95);
    g.lathe(
      x,
      z,
      [
        [0.001, y],
        [0.055 * s, y + 0.002],
        [0.085 * s, y + 0.045 * s],
        [0.08 * s, y + 0.1 * s],
        [0.045 * s, y + 0.13 * s],
        [0.055 * s, y + 0.15 * s],
        [0.05 * s, y + 0.152 * s],
      ],
      16,
    );
  };
  O.tin = (x, y, z, r, h, c = 0xc8ccd0, m = 0.9) => {
    g.mat(m ? K.metal : K.plain, c, m ? 0.25 : 0.5, m);
    g.lathe(
      x,
      z,
      [
        [r, y],
        [r, y + h * 0.86],
        [r * 1.05, y + h * 0.87],
        [r * 1.05, y + h],
        [0.001, y + h * 1.02],
      ],
      14,
    );
  };
  /* bars before a window */
  O.bars = (u0, u1, y0, y1, v, c = 0x3a3d40, n) => {
    g.mat(K.metal, c, 0.5, 0.6);
    n = n || Math.max(3, Math.round((u1 - u0) / 0.125));
    for (let i = 1; i < n; i++)
      g.tube(
        [
          [lerp(u0, u1, i / n), y0, v],
          [lerp(u0, u1, i / n), y1, v],
        ],
        0.0065,
        5,
      );
    for (const y of [lerp(y0, y1, 0.3), lerp(y0, y1, 0.72)])
      g.tube(
        [
          [u0, y, v],
          [u1, y, v],
        ],
        0.006,
        5,
      );
  };
  /* a plank door, hinge at u0 (or u1), leaf in its own plane at v; face to +v */
  O.leaf = (u0, u1, y0, y1, v, t, c, c2) => {
    const pm = O.pm ?? K.paint;
    g.mat(pm, c, 0.5);
    g.box(u0, y0, v - t, u1, y1, v);
    g.mat(pm, c2, 0.5);
    const w = u1 - u0,
      h = y1 - y0;
    for (const s of [1, -1]) {
      const f = s > 0 ? v : v - t - 0.012,
        b = s > 0 ? v + 0.012 : v - t;
      for (const [a, d] of [
        [0.06, 0.42],
        [0.47, 0.7],
        [0.75, 0.96],
      ])
        g.box(u0 + w * 0.14, y0 + h * a, f, u1 - w * 0.14, y0 + h * d, b);
    }
  };
  /* washing: n pieces on a line from a to b (points), swinging a little */
  O.line = (a, b, L, seed = 3) => {
    g.mat(K.plain, 0x3a6a8a, 0.8);
    const sag = t => -0.05 * Math.sin(t * PI);
    g.tube(
      Array.from({ length: 7 }, (_, i) => {
        const t = i / 6;
        return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + sag(t), lerp(a[2], b[2], t)];
      }),
      0.003,
      4,
    );
    const D = hyp(b[0] - a[0], b[2] - a[2]),
      dx = (b[0] - a[0]) / D,
      dz = (b[2] - a[2]) / D;
    for (const [s, w, h, c, c2] of L) {
      const n = 5,
        m = 5,
        t0 = s / D,
        P = (i, j) => {
          const t = t0 + ((w / D) * i) / n,
            k = Math.sin(i * 2.1 + j * 0.7 + s * 5) * 0.01 * (1 + j * 0.25);
          return [lerp(a[0], b[0], t) - dz * k, lerp(a[1], b[1], t) + sag(t) - (h * j) / m, lerp(a[2], b[2], t) + dx * k];
        };
      for (let j = 0; j < m; j++) {
        g.mat(K.cotton, j === m - 2 && c2 ? c2 : c, 0.95);
        for (let i = 0; i < n; i++) {
          const p = P(i, j + 1),
            q = P(i + 1, j + 1),
            r = P(i + 1, j),
            e = P(i, j);
          g.quad(p, q, r, e);
          g.quad(q, p, e, r);
        }
      }
    }
  };
  /* a woven cover: bands across, a fold over the edge */
  O.cover = (x0, y, z0, x1, z1, A, B, C, along, drop = 0) => {
    if (z0 > z1) {
      const q = z0;
      z0 = z1;
      z1 = q;
    }
    const n = 26;
    for (let i = 0; i < n; i++) {
      const c = i % 13 < 1 || i % 13 > 11 ? B : i % 13 === 6 ? C : i % 13 === 5 || i % 13 === 7 ? B : A;
      g.mat(K.cotton, c, 0.95);
      const q = (u, v) =>
        along
          ? [lerp(x0, x1, u), y + Math.sin(u * 7) * 0.004 + Math.sin(v * 5 + u * 9) * 0.003, lerp(z0, z1, v)]
          : [lerp(x0, x1, v), y + Math.sin(u * 7) * 0.004 + Math.sin(v * 5 + u * 9) * 0.003, lerp(z0, z1, u)];
      for (let k = 0; k < 4; k++) {
        const a = q(i / n, (k + 1) / 4),
          b = q((i + 1) / n, (k + 1) / 4),
          d = q((i + 1) / n, k / 4),
          e = q(i / n, k / 4);
        g.quad(...(along ? [a, b, d, e] : [b, d, e, a].reverse()));
      }
      if (drop && !along) {
        const a = q(i / n, 0),
          b = q((i + 1) / n, 0);
        g.quad([a[0], a[1] - drop, a[2]], [b[0], b[1] - drop, b[2]], b, a);
        g.quad([b[0], b[1] - drop, b[2]], [a[0], a[1] - drop, a[2]], a, b);
      }
    }
  };
  /* a shirt on a wire hanger: shoulders, short sleeves, collar, buttons, a pocket for the licence. Drawn in the plane of the wall, z out of it */
  O.shirt = (c, c2) => {
    const B = (u, v) => [
      lerp(-0.205, 0.205, u) * (1 + 0.1 * v),
      -0.045 - 0.62 * v + (v < 0.02 ? 0.03 * (1 - Math.abs(u - 0.5) * 2) : 0),
      0.022 + 0.012 * Math.sin(u * 13 + 1) * (0.3 + v),
    ];
    g.mat(K.cotton, c, 0.95);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 5; j++) g.quad(B(i / 8, (j + 1) / 5), B((i + 1) / 8, (j + 1) / 5), B((i + 1) / 8, j / 5), B(i / 8, j / 5));
    for (const s of [-1, 1]) {
      const P = [
        [s * 0.195, -0.045, 0.022],
        [s * 0.335, -0.225, 0.03],
        [s * 0.235, -0.29, 0.034],
        [s * 0.2, -0.185, 0.03],
      ];
      s > 0 ? g.quad(P[3], P[2], P[1], P[0]) : g.quad(P[0], P[1], P[2], P[3]);
      g.mat(K.cotton, c2, 0.95);
      const Q = [
        [s * 0.03, -0.012, 0.036],
        [s * 0.085, -0.03, 0.034],
        [s * 0.07, -0.085, 0.04],
        [s * 0.008, -0.05, 0.04],
      ];
      s > 0 ? g.quad(Q[3], Q[2], Q[1], Q[0]) : g.quad(Q[0], Q[1], Q[2], Q[3]);
      g.mat(K.cotton, c, 0.95);
    }
    g.mat(K.cotton, c2, 0.95);
    g.box(-0.014, -0.64, 0.034, 0.014, -0.05, 0.038, 'b');
    g.box(0.06, -0.3, 0.034, 0.15, -0.19, 0.038, 'b');
    g.box(0.056, -0.2, 0.036, 0.154, -0.175, 0.041, 'b');
    g.mat(K.plain, 0xe8e2d0, 0.4);
    for (let i = 0; i < 5; i++) g.box(-0.006, -0.13 - i * 0.105, 0.038, 0.006, -0.118 - i * 0.105, 0.042, 'b');
    g.mat(K.metal, 0xb8bcc0, 0.3, 0.9);
    g.tube(
      [
        [-0.17, -0.06, 0.012],
        [0, 0.012, 0.012],
        [0.17, -0.06, 0.012],
      ],
      0.003,
      4,
    );
    g.tube(
      [
        [0, 0.012, 0.012],
        [0, 0.045, 0.012],
        [0.012, 0.058, 0.012],
      ],
      0.003,
      4,
    );
  };
  O.stool = (x, z, h = 0.43, c = 0x8a6240) => {
    g.mat(K.wood, c, 0.6);
    g.box(x - 0.17, h - 0.03, z - 0.17, x + 0.17, h, z + 0.17);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) g.box(x + a * 0.14 - 0.018, 0, z + b * 0.14 - 0.018, x + a * 0.14 + 0.018, h - 0.03, z + b * 0.14 + 0.018);
  };
  return O;
}
/* what can be bought for the room; k 0 is what he has always had */
const DECOX = {
  wall: {
    n: 'Wall paint',
    o: [
      ['Old green', 0x6f9c88, 0xe6e4cf],
      ['Sky', 0x5a86a4, 0xdfe8ea],
      ['Terracotta', 0xb0654a, 0xf0dfc8],
      ['Turmeric', 0xc8963a, 0xf4e8c4],
      ['Rose', 0xb8707c, 0xf2e2dc],
    ],
    p: 380,
  },
  bed: {
    n: 'Bed cover',
    o: [
      ['Red Solapur', 0x9a1f1c, 0xe0b23a, 0x1f3f6a],
      ['Indigo', 0x26406a, 0xe8e2d0, 0xc08a1e],
      ['Green', 0x1f6a48, 0xf0e0b0, 0xa5281c],
      ['Mustard', 0xc08a1e, 0x5a1f28, 0xf0e4c4],
    ],
    p: 240,
  },
  tv: { n: 'Television', o: [['The old radio'], ['Second-hand colour set']], p: 2600 },
  fridge: { n: 'Refrigerator', o: [['The clay pot'], ['Small, sky blue'], ['Small, red']], p: 4200 },
  rug: { n: 'Floor', o: [['Only the tiles'], ['Cotton durrie, blue'], ['Cotton durrie, red']], p: 320 },
  curtain: { n: 'Curtain', o: [['None'], ['Checked, green'], ['Flowers of 1987']], p: 180 },
  poster: { n: 'Poster over his bed', o: [['Cricket, 1983'], ['The hero with the taxi']], p: 60 },
};
const decoOf = k => HOME.deco[k] || 0;
const shade3 = (h, k) => (((((h >> 16) & 255) * k) | 0) << 16) | (((((h >> 8) & 255) * k) | 0) << 8) | (((h & 255) * k) | 0);
/* ---------- the flat by the sea: x = 0 the middle, z = 0 the outside of the front wall, y = 0 its floor. Top storey of an Art Deco house, left of the stair tower ---------- */
const FLW = { u0: -5.3, w: 6.0, d: 5.8, h: 2.96, dr: [-0.2, 2.4, 2.35], wi: [-2.4, -0.9, 0.75, 2.2], bal: [-11.125, -2.1, 1.35] };
function flatFront(g, Y, Y2, tint) {
  const O = homeTools(g),
    F = FLW,
    T = [tint[0] * 0.98, tint[1] * 0.98, tint[2] * 0.98],
    acc = 0x2f7f86,
    X = q => q + F.u0,
    D = [X(F.dr[0]), X(F.dr[1])],
    N = [X(F.wi[0]), X(F.wi[1])],
    L = -8.5;
  g.mat(K.plaster, T, 0.6);
  O.wall(
    [L, 0],
    [-2.1, 0],
    Y,
    Y2,
    [
      [D[0] - L, D[1] - L, Y, Y + F.dr[2]],
      [N[0] - L, N[1] - L, Y + F.wi[2], Y + F.wi[3]],
    ],
    1.1,
  );
  g.mat(K.plaster, 0xf1e8d2, 0.6);
  g.push();
  g.at(0, 0, 0, 0);
  O.reveal(D[0], D[1], Y, Y + F.dr[2], 0.2);
  O.reveal(N[0], N[1], Y + F.wi[2], Y + F.wi[3], 0.2);
  g.pop();
  /* three thin lines run round the openings, as on every house here */ g.mat(K.plaster, acc, 0.5);
  for (const y of [2.46, 2.52, 2.58]) g.box(L, Y + y, 0, -2.1, Y + y + 0.03, 0.035, 'b');
  const fr = (a, b, c, d) => {
    g.mat(K.metal, 0x2f3a3c, 0.4, 0.5);
    g.box(a - 0.05, c, -0.03, a, d + 0.05, 0.02);
    g.box(b, c, -0.03, b + 0.05, d + 0.05, 0.02);
    g.box(a, d, -0.03, b, d + 0.05, 0.02);
  };
  fr(D[0], D[1], Y, Y + F.dr[2]);
  fr(N[0], N[1], Y + F.wi[2], Y + F.wi[3]);
  g.box(N[0] - 0.08, Y + F.wi[2] - 0.05, -0.02, N[1] + 0.08, Y + F.wi[2], 0.1);
  /* glass leaves folded back against the wall, bars like the rails of a ship */ const leaf = (a, b, y0, y1, z) => {
    g.mat(K.metal, 0x2f3a3c, 0.4, 0.5);
    g.box(a, y0, z, a + 0.045, y1, z + 0.035);
    g.box(b - 0.045, y0, z, b, y1, z + 0.035);
    g.box(a, y0, z, b, y0 + 0.06, z + 0.035);
    g.box(a, y1 - 0.05, z, b, y1, z + 0.035);
    for (const t of [0.42, 0.52, 0.62]) g.box(a, lerp(y0, y1, t), z + 0.004, b, lerp(y0, y1, t) + 0.022, z + 0.031);
    g.mat(K.plain, 0x9fb8b8, 0.05, 0.1);
    g.quad(
      [a + 0.045, y0 + 0.06, z + 0.018],
      [b - 0.045, y0 + 0.06, z + 0.018],
      [b - 0.045, y1 - 0.05, z + 0.018],
      [a + 0.045, y1 - 0.05, z + 0.018],
    );
  };
  leaf(D[0] - 0.66, D[0] - 0.03, Y + 0.02, Y + F.dr[2], 0.045);
  leaf(D[1] + 0.03, D[1] + 0.66, Y + 0.02, Y + F.dr[2], 0.045);
  leaf(N[0] - 0.76, N[0] - 0.04, Y + F.wi[2], Y + F.wi[3], 0.045);
  /* the balcony: cream and green tiles, a low wall with three rails over it, round at the far end */ const [a, b, d] = F.bal;
  g.mat(K.plaster, T, 0.52);
  g.box(a, Y - 0.15, 0, b, Y - 0.004, d, 'b');
  for (let i = 0; i < 30; i++)
    for (let j = 0; j < 4; j++) {
      const x0 = a + i * 0.3008,
        z0 = j * 0.313;
      g.mat(K.ceramic, (i + j) % 2 ? 0xe9dfc4 : 0x7fa79a, 0.3);
      g.quad([x0, Y + 0.002, z0 + 0.311], [x0 + 0.299, Y + 0.002, z0 + 0.311], [x0 + 0.299, Y + 0.002, z0], [x0, Y + 0.002, z0]);
    }
  g.mat(K.plaster, T, 0.52);
  g.box(a, Y - 0.15, d - 0.1, b, Y + 0.42, d);
  g.box(b - 0.06, Y, 0, b, Y + 0.42, d - 0.1);
  g.mat(K.plaster, acc, 0.5);
  g.box(a, Y + 0.2, d, b, Y + 0.26, d + 0.02, 'b');
  g.mat(K.metal, 0x2f3a3c, 0.4, 0.4);
  for (const y of [0.58, 0.78, 0.98]) {
    g.box(a, Y + y - 0.02, d - 0.09, b, Y + y + 0.02, d - 0.04, 'b');
    g.box(b - 0.05, Y + y - 0.02, 0, b - 0.01, Y + y + 0.02, d - 0.06);
  }
  for (let x = a; x <= b + 0.01; x += (b - a) / 9) g.bx(x, Y + 0.42, d - 0.065, 0.05, 0.58, 0.05, 'td');
  for (const q of [0, 1]) homeCurve(g, a, Y, 0, d, 1, -PI / 2, 0, T, srgb(acc), true, q);
  /* two cane chairs, a small table with a glass, plants that like salt, a string of bulbs */ const chair = (x, z, a) => {
    g.push();
    g.sub(x, Y, z, a);
    g.mat(K.bamboo, 0xd8b878, 0.7);
    for (const [u, w] of [
      [-0.24, -0.22],
      [0.24, -0.22],
      [-0.26, 0.24],
      [0.26, 0.24],
    ])
      g.tube(
        [
          [u, 0, w],
          [u * 0.96, 0.44, w * 0.96],
        ],
        0.016,
        6,
      );
    g.mat(K.jute, 0xd9bf88, 0.85);
    g.box(-0.27, 0.4, -0.24, 0.27, 0.44, 0.27);
    const n = 7;
    for (let i = 0; i <= n; i++) {
      const t = -PI * 0.5 + (PI * i) / n;
      g.tube(
        [
          [Math.sin(t) * 0.28, 0.44, -Math.cos(t) * 0.24],
          [Math.sin(t) * 0.33, 0.92 - 0.18 * Math.abs(Math.sin(t)), -Math.cos(t) * 0.33],
        ],
        0.01,
        4,
      );
    }
    g.mat(K.bamboo, 0xc8a464, 0.7);
    g.tube(
      Array.from({ length: 11 }, (_, i) => {
        const t = -PI * 0.5 + (PI * i) / 10;
        return [Math.sin(t) * 0.34, 0.93 - 0.18 * Math.abs(Math.sin(t)), -Math.cos(t) * 0.34];
      }),
      0.018,
      6,
    );
    g.pop();
  };
  chair(-7.2, 0.58, 0.12);
  chair(-5.95, 0.58, -0.12);
  g.mat(K.bamboo, 0xc8a464, 0.7);
  g.lathe(
    -6.58,
    0.62,
    [
      [0.001, Y + 0.5],
      [0.22, Y + 0.5],
      [0.23, Y + 0.52],
      [0.001, Y + 0.525],
    ],
    18,
  );
  for (let i = 0; i < 3; i++) {
    const t = i * 2.094;
    g.tube(
      [
        [-6.58 + Math.sin(t) * 0.18, Y, 0.62 + Math.cos(t) * 0.18],
        [-6.58, Y + 0.5, 0.62],
      ],
      0.012,
      5,
    );
  }
  g.mat(K.ceramic, 0xd8e8e8, 0.1);
  g.lathe(
    -6.52,
    0.6,
    [
      [0.028, Y + 0.525],
      [0.034, Y + 0.62],
      [0.03, Y + 0.62],
      [0.024, Y + 0.54],
      [0.001, Y + 0.54],
    ],
    12,
  );
  const pot = (x, z, k, s) => {
    g.mat(K.terra, 0xb0603a, 0.85);
    g.lathe(
      x,
      z,
      [
        [0.12 * s, Y],
        [0.17 * s, Y + 0.3 * s],
        [0.19 * s, Y + 0.31 * s],
        [0.19 * s, Y + 0.36 * s],
        [0.15 * s, Y + 0.35 * s],
        [0.001, Y + 0.33 * s],
      ],
      16,
    );
    g.mat(K.plain, k ? 0x2f7a3c : 0x4f8a34, 0.6);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        r = (0.16 + (i % 4) * 0.07) * s,
        h = (0.35 + (i % 5) * 0.13) * s;
      g.tube(
        [
          [x, Y + 0.33 * s, z],
          [x + Math.sin(a) * r * 0.4, Y + 0.33 * s + h * 0.7, z + Math.cos(a) * r * 0.4],
          [x + Math.sin(a) * r, Y + 0.33 * s + h * 0.62, z + Math.cos(a) * r],
        ],
        0.022 * s,
        4,
        0.003,
      );
    }
  };
  pot(-8.25, 0.3, 1, 1.2);
  pot(-2.42, 0.3, 0, 1.0);
  pot(-10.4, 0.35, 0, 1.3);
  g.mat(K.rubber, 0x1c1a19, 0.6);
  const S = t => [lerp(-8.4, -2.2, t), Y + 2.4 - 0.16 * Math.sin(t * PI * 3) ** 2, 0.3 + 0.55 * Math.sin(t * PI * 3) ** 2];
  g.tube(
    Array.from({ length: 19 }, (_, i) => S(i / 18)),
    0.005,
    4,
  );
  g.mat(K.plain, 0xffd08a, 0.3, 0, 0.8);
  for (let i = 1; i < 18; i++) {
    const q = S(i / 18);
    g.ball(q[0], q[1] - 0.035, q[2], 0.024, 0.03, 6, 4);
  }
}
function* flatRoom(f, r) {
  const g = f.g,
    O = homeTools(g),
    W = FLW.w / 2,
    D = FLW.d,
    H = FLW.h,
    t = 0.2,
    dr = FLW.dr,
    wi = FLW.wi;
  O.pm = K.plain;
  f.fr(0, 0, 0, 0);
  /* terrazzo, polished by two generations of maids: cream with a green border and strips of brass */ for (let i = 0; i < 15; i++)
    for (let j = 0; j < 15; j++) {
      const x = -W + i * 0.4,
        z = (-j * D) / 15,
        z1 = (-(j + 1) * D) / 15,
        b = i < 1 || i > 13 || j > 13,
        v = 0.95 + 0.1 * f.R();
      g.mat(
        K.plain,
        b ? [0.1 * v, 0.165 * v, 0.145 * v] : (i + j) % 2 ? [0.66 * v, 0.59 * v, 0.45 * v] : [0.6 * v, 0.525 * v, 0.385 * v],
        0.17,
      );
      g.quad([x + 0.002, 0, z - 0.002], [x + 0.398, 0, z - 0.002], [x + 0.398, 0, z1 + 0.002], [x + 0.002, 0, z1 + 0.002]);
    }
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  g.quad([-W, -0.004, 0], [W, -0.004, 0], [W, -0.004, -D], [-W, -0.004, -D]);
  f.done();
  yield;
  /* walls: teal behind the bed, cream elsewhere, two brass lines all round; a ceiling in three steps */ const wall = (c, y0, y1, ro) => {
    g.mat(K.plain, c, ro);
    O.wall([-W, 0], [-W, -D], y0, y1, [], 1.2);
    O.wall([-W, -D], [W, -D], y0, y1, [], 1.2);
    O.wall([W, -D], [W, 0], y0, y1, [], 1.2);
    O.wall(
      [W, -t],
      [-W, -t],
      y0,
      y1,
      [
        [W - dr[1], W - dr[0], 0, dr[2]],
        [W - wi[1], W - wi[0], wi[2], wi[3]],
      ],
      1.2,
    );
  };
  wall(0xead9b4, 0, 2.42, 0.86);
  wall(0xf6f0e0, 2.42, H, 0.86);
  g.mat(K.plain, 0x2c7880, 0.8);
  g.box(-W, 0.14, -5.55, -W + 0.012, 2.3, -2.75, 'l');
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  for (const y of [2.33, 2.42]) {
    g.box(-W, y, -D, -W + 0.012, y + 0.018, -t);
    g.box(W - 0.012, y, -D, W, y + 0.018, -t);
    g.box(-W, y, -D, W, y + 0.018, -D + 0.012);
    g.box(-W, y, -t - 0.012, W, y + 0.018, -t);
  }
  g.mat(K.timber, 0x7a5030, 0.35);
  g.box(-W, 0, -D, -W + 0.02, 0.14, -t);
  g.box(W - 0.02, 0, -D, W, 0.14, -t);
  g.box(-W, 0, -D, W, 0.14, -D + 0.02);
  g.mat(K.plain, 0xf4eee0, 0.8);
  g.quad([-W, H, -D], [W, H, -D], [W, H, 0], [-W, H, 0]);
  for (const [q, y] of [
    [0.42, 0.07],
    [0.26, 0.14],
  ]) {
    g.box(-W, H - y, -D, -W + q, H - y + 0.07, 0, 't');
    g.box(W - q, H - y, -D, W, H - y + 0.07, 0, 't');
    g.box(-W + q, H - y, -D, W - q, H - y + 0.07, -D + q, 't');
    g.box(-W + q, H - y, -t - q, W - q, H - y + 0.07, -t, 't');
  }
  f.done();
  yield;
  /* curtains of thin cotton that the wind moves by day */ g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  for (const [a, b] of [
    [wi[0] - 0.28, wi[1] + 0.2],
    [dr[0] - 0.3, dr[1] + 0.32],
  ]) {
    g.tube(
      [
        [a, 2.44, -t - 0.08],
        [b, 2.44, -t - 0.08],
      ],
      0.012,
      7,
    );
    for (const x of [a, b]) g.ball(x, 2.44, -t - 0.08, 0.028, 0.028, 8, 5);
  }
  for (const [x0, n, y] of [
    [wi[0] - 0.27, 6, 0.45],
    [wi[1] - 0.06, 5, 0.45],
    [dr[0] - 0.29, 7, 0.03],
    [dr[1] - 0.02, 7, 0.03],
  ])
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 0.046,
        z = -t - 0.08 - (i % 2 ? 0.045 : 0),
        z2 = -t - 0.08 - (i % 2 ? 0 : 0.045);
      g.mat(K.cotton, i % 3 === 2 ? 0x9fc8c0 : 0xf2ead4, 0.95);
      g.quad([x + 0.046, y, z2], [x, y, z], [x, 2.43, z], [x + 0.046, 2.43, z2]);
      g.quad([x, y, z], [x + 0.046, y, z2], [x + 0.046, 2.43, z2], [x, 2.43, z]);
    }
  f.done();
  yield;
  /* the bed, its head in three steps against the teal wall, and the sun over it */ g.mat(K.timber, 0x9a6638, 0.3);
  g.box(-W + 0.04, 0.12, -4.9, -0.97, 0.32, -3.2);
  g.box(-W + 0.02, 0, -4.98, -W + 0.1, 1.05, -3.12);
  g.box(-W + 0.02, 1.05, -4.72, -W + 0.09, 1.2, -3.38);
  g.box(-W + 0.02, 1.2, -4.46, -W + 0.08, 1.33, -3.64);
  g.box(-1.02, 0, -4.94, -0.95, 0.52, -3.16);
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  for (const [y, a, b] of [
    [1.05, -4.98, -3.12],
    [1.2, -4.72, -3.38],
    [1.33, -4.46, -3.64],
  ])
    g.box(-W + 0.018, y, a, -W + 0.104, y + 0.014, b);
  g.mat(K.sheet, 0xf2eee2, 0.95);
  g.box(-W + 0.1, 0.32, -4.87, -1.02, 0.535, -3.23);
  O.cover(-2.3, 0.545, -4.89, -1.0, -3.21, 0x26566a, 0xe9dcb8, 0xc08a1e, true);
  g.mat(K.cotton, 0xf6f2e6, 0.95);
  for (const z of [-4.47, -3.63]) {
    g.push();
    g.sub(-2.64, 0, z, PI / 2);
    g.lathe(
      0,
      0,
      [
        [0.001, 0.53],
        [0.27, 0.54],
        [0.33, 0.59],
        [0.27, 0.655],
        [0.001, 0.67],
      ],
      18,
      0,
      TAU,
      true,
      0.6,
    );
    g.pop();
  }
  f.solid(-W, -4.98, -0.93, -3.12, 0.6);
  {
    const cy = 1.86,
      cz = -4.05,
      x = -W + 0.013;
    g.mat(K.brass, 0xd8b45a, 0.25, 0.95);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU,
        R = i % 2 ? 0.4 : 0.31,
        w = 0.035;
      g.quad(
        [x + 0.006, cy + Math.sin(a - w * 2) * 0.17, cz - Math.cos(a - w * 2) * 0.17],
        [x + 0.006, cy + Math.sin(a - w) * R, cz - Math.cos(a - w) * R],
        [x + 0.006, cy + Math.sin(a + w) * R, cz - Math.cos(a + w) * R],
        [x + 0.006, cy + Math.sin(a + w * 2) * 0.17, cz - Math.cos(a + w * 2) * 0.17],
      );
    }
    r.sun = [x + 0.012, cy, cz, 0.185];
  }
  for (const z of [-5.36, -2.86]) {
    g.mat(K.timber, 0x8a5a34, 0.35);
    g.lathe(
      -W + 0.3,
      z,
      [
        [0.17, 0],
        [0.18, 0.03],
        [0.06, 0.06],
        [0.05, 0.44],
        [0.2, 0.46],
        [0.21, 0.49],
        [0.001, 0.49],
      ],
      18,
    );
    if (z < -5) {
      g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
      g.lathe(
        -W + 0.3,
        z,
        [
          [0.07, 0.49],
          [0.07, 0.51],
          [0.012, 0.53],
          [0.012, 0.74],
        ],
        12,
      );
      g.mat(K.plain, 0xffe2b0, 0.5, 0, 0.55);
      g.lathe(
        -W + 0.3,
        z,
        [
          [0.15, 0.72],
          [0.08, 0.92],
        ],
        18,
      );
      g.lathe(
        -W + 0.3,
        z,
        [
          [0.08, 0.92],
          [0.15, 0.72],
        ],
        18,
      );
    } else {
      g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
      g.lathe(
        -W + 0.3,
        z,
        [
          [0.05, 0.49],
          [0.055, 0.5],
          [0.055, 0.57],
          [0.05, 0.58],
          [0.001, 0.58],
        ],
        14,
      );
      g.mat(K.plain, 0x7a2430, 0.7);
      g.box(-W + 0.32, 0.49, z + 0.06, -W + 0.46, 0.515, z + 0.16);
    }
    f.solid(-W, z - 0.2, -W + 0.5, z + 0.2, 0.5);
  }
  f.done();
  yield;
  /* wardrobe with a round glass, the door to the landing with a porthole, the switch between them */ g.mat(K.timber, 0x94612f, 0.28);
  g.box(0.25, 0.08, -D, 1.55, 2.02, -D + 0.56, 'b');
  g.box(0.33, 2.02, -D, 1.47, 2.1, -D + 0.5, 'b');
  g.box(0.45, 2.1, -D, 1.35, 2.16, -D + 0.44, 'b');
  g.mat(K.timber, 0x7e5026, 0.28);
  g.box(0.29, 0.12, -D + 0.56, 0.894, 1.98, -D + 0.578, 'b');
  g.box(0.906, 0.12, -D + 0.56, 1.51, 1.98, -D + 0.578, 'b');
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  g.box(0.862, 0.95, -D + 0.578, 0.882, 1.16, -D + 0.6);
  g.box(0.918, 0.95, -D + 0.578, 0.938, 1.16, -D + 0.6);
  for (const y of [0.3, 0.36, 0.42]) g.box(0.31, y, -D + 0.578, 1.49, y + 0.012, -D + 0.583, 'b');
  r.glass = [0.6, 1.38, -D + 0.58, 0.235];
  f.solid(0.2, -D, 1.6, -D + 0.62, 2.1);
  g.mat(K.timber, 0x6a4426, 0.3);
  g.box(1.88, 0, -D, 1.96, 2.2, -D + 0.05);
  g.box(2.84, 0, -D, 2.92, 2.2, -D + 0.05);
  g.box(1.88, 2.12, -D, 2.92, 2.2, -D + 0.05);
  g.mat(K.timber, 0x9a6638, 0.28);
  g.box(1.96, 0.01, -D, 2.84, 2.12, -D + 0.035, 'b');
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2).setPosition(2.4, 1.52, -D + 0.035));
  g.lathe(
    0,
    0,
    [
      [0.15, 0],
      [0.185, 0.012],
      [0.185, 0.02],
      [0.15, 0.028],
    ],
    22,
  );
  g.mat(K.plain, 0xdfe8e0, 0.1, 0, 0.12);
  g.lathe(
    0,
    0,
    [
      [0.001, 0.01],
      [0.15, 0.01],
    ],
    22,
  );
  g.mtx(null);
  g.pop();
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  g.ball(2.04, 1.02, -D + 0.075, 0.032, 0.032, 10, 6);
  g.mat(K.plain, 0xf0ead8, 0.4);
  g.box(1.66, 1.3, -D, 1.8, 1.42, -D + 0.014, 'b');
  for (const x of [1.69, 1.745]) g.box(x, 1.335, -D + 0.014, x + 0.03, 1.385, -D + 0.024, 'b');
  f.done();
  yield;
  /* the kitchen along the right wall: marble on teal doors, two flames, a kettle, a sink with a brass tap, two shelves */ const kx =
    W - 0.58;
  g.mat(K.plain, 0x2c7880, 0.4);
  g.box(kx, 0.08, -4.76, W, 0.86, -2.94, 'r');
  g.mat(K.plain, 0x24646a, 0.4);
  for (let i = 0; i < 4; i++) {
    const z = -4.74 + i * 0.451;
    g.box(kx - 0.016, 0.12, z, kx, 0.83, z + 0.435, 'r');
    g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
    g.box(kx - 0.036, 0.62, z + (i % 2 ? 0.04 : 0.375), kx - 0.016, 0.76, z + (i % 2 ? 0.058 : 0.393));
    g.mat(K.plain, 0x24646a, 0.4);
  }
  g.mat(K.plain, 0xe9e5da, 0.1);
  g.box(kx - 0.03, 0.86, -4.78, W, 0.9, -2.92, 'r');
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 3; j++) {
      g.mat(K.ceramic, (i + j) % 5 === 2 ? 0x8fc4c0 : 0xf4f2ea, 0.18);
      g.box(W - 0.01, 0.905 + j * 0.153, -4.76 + i * 0.152, W, 1.053 + j * 0.153, -4.613 + i * 0.152, 'r');
    }
  g.mat(K.metal, 0xc4c8cc, 0.25, 0.9);
  g.box(2.56, 0.9, -3.98, 2.9, 0.945, -3.3);
  r.flame = [
    [2.72, 0.982, -3.46],
    [2.72, 0.982, -3.82],
  ];
  g.mat(K.metal, 0x222428, 0.5, 0.6);
  for (const [x, , z] of r.flame) {
    g.lathe(
      x,
      z,
      [
        [0.07, 0.945],
        [0.078, 0.95],
        [0.078, 0.965],
        [0.065, 0.967],
      ],
      14,
    );
    for (let q = 0; q < 4; q++) {
      const a = (q * PI) / 2 + 0.78;
      g.tube(
        [
          [x + Math.sin(a) * 0.03, 0.972, z + Math.cos(a) * 0.03],
          [x + Math.sin(a) * 0.1, 0.972, z + Math.cos(a) * 0.1],
        ],
        0.005,
        4,
      );
    }
  }
  O.tin(2.72, 0.985, -3.82, 0.085, 0.11, 0xc8ccd0);
  g.mat(K.metal, 0xc8ccd0, 0.25, 0.95);
  g.tube(
    [
      [2.64, 1.05, -3.82],
      [2.585, 1.09, -3.82],
    ],
    0.012,
    6,
    0.008,
  );
  g.mat(K.plain, 0x1c1c1e, 0.5);
  g.tube(
    [
      [2.72, 1.12, -3.88],
      [2.72, 1.2, -3.82],
      [2.72, 1.12, -3.76],
    ],
    0.008,
    5,
  );
  g.mat(K.metal, 0xb8bcc0, 0.25, 0.95);
  g.box(2.52, 0.895, -4.6, 2.9, 0.904, -4.18, '');
  g.mat(K.metal, 0x8a9094, 0.3, 0.9);
  g.quad([2.55, 0.906, -4.21], [2.87, 0.906, -4.21], [2.87, 0.906, -4.57], [2.55, 0.906, -4.57]);
  g.mat(K.brass, 0xc8a24a, 0.28, 0.95);
  g.tube(
    [
      [2.93, 0.9, -4.39],
      [2.93, 1.1, -4.39],
      [2.84, 1.14, -4.39],
      [2.78, 1.08, -4.39],
    ],
    0.012,
    7,
  );
  f.solid(kx - 0.03, -4.8, W, -2.9, 0.9);
  f.done();
  yield;
  g.mat(K.timber, 0x94612f, 0.35);
  for (const y of [1.56, 1.88]) {
    g.box(W - 0.22, y, -4.7, W, y + 0.025, -3.05, 'r');
    for (const z of [-4.5, -3.25]) g.box(W - 0.15, y - 0.08, z, W, y, z + 0.02, 'r');
  }
  [-4.58, -4.42, -4.26].forEach((z, i) => O.tin(W - 0.11, 1.585, z, 0.055, 0.14 + i * 0.015));
  g.mat(K.ceramic, 0xf0f0ea, 0.15);
  for (let i = 0; i < 5; i++)
    g.lathe(
      W - 0.11,
      -4.0 + i * 0.13,
      [
        [0.022, 1.585],
        [0.036, 1.6],
        [0.042, 1.655],
        [0.038, 1.655],
        [0.03, 1.605],
        [0.001, 1.6],
      ],
      12,
    );
  [-4.5, -4.25].forEach((z, i) => O.pot(W - 0.11, 1.905, z, 0.9, i ? 0xb87a34 : 0xc8923a));
  for (let q = 0; q < 6; q++) {
    g.mat(K.ceramic, q % 2 ? 0xe9e5da : 0x9fc8c0, 0.2);
    g.lathe(
      W - 0.11,
      -3.7,
      [
        [0.06, 1.905 + q * 0.011],
        [0.095, 1.913 + q * 0.011],
        [0.001, 1.908 + q * 0.011],
      ],
      16,
    );
  }
  g.mat(K.plain, 0x7a2f28, 0.8);
  g.box(W - 0.18, 1.905, -3.42, W - 0.02, 2.12, -3.24);
  f.done();
  yield;
  /* sofa with round arms, a lamp that looks over its shoulder, a low round table */ g.push();
  g.sub(2.55, 0, -1.65, -PI / 2);
  const teal = 0x2a6a72;
  g.mat(K.cotton, teal, 0.85);
  g.box(-0.8, 0.14, -0.4, 0.8, 0.4, 0.36);
  g.box(-0.8, 0.38, -0.44, 0.8, 0.86, -0.26);
  g.tube(
    [
      [-0.8, 0.87, -0.35],
      [0.8, 0.87, -0.35],
    ],
    0.085,
    10,
  );
  for (const s of [-1, 1]) {
    g.lathe(
      s * 0.4,
      0.04,
      [
        [0.001, 0.4],
        [0.35, 0.41],
        [0.385, 0.45],
        [0.35, 0.5],
        [0.001, 0.515],
      ],
      20,
      0,
      TAU,
      true,
      0.86,
    );
    g.tube(
      [
        [s * 0.91, 0.54, -0.42],
        [s * 0.91, 0.54, 0.36],
      ],
      0.115,
      12,
    );
    g.box(s * 0.91 - 0.115, 0.1, -0.42, s * 0.91 + 0.115, 0.54, 0.36);
  }
  g.mat(K.cotton, 0xd8a03a, 0.9);
  g.push();
  g.mtx(new M4().makeRotationX(-0.35).setPosition(-0.5, 0.66, -0.14));
  g.box(-0.19, -0.17, -0.05, 0.19, 0.17, 0.05);
  g.mtx(new M4().makeRotationX(-0.35).setPosition(0.52, 0.66, -0.14));
  g.mat(K.cotton, 0xe9dcb8, 0.9);
  g.box(-0.19, -0.17, -0.05, 0.19, 0.17, 0.05);
  g.mtx(null);
  g.pop();
  g.mat(K.timber, 0x5a3520, 0.4);
  for (const [u, v] of [
    [-0.86, -0.36],
    [0.86, -0.36],
    [-0.86, 0.3],
    [0.86, 0.3],
  ])
    g.lathe(
      u,
      v,
      [
        [0.03, 0],
        [0.035, 0.12],
      ],
      8,
    );
  g.pop();
  f.solid(2.1, -2.7, W, -0.62, 0.8);
  g.mat(K.timber, 0x8a5a34, 0.22);
  g.lathe(
    1.15,
    -1.65,
    [
      [0.2, 0],
      [0.18, 0.03],
      [0.05, 0.07],
      [0.045, 0.36],
      [0.12, 0.4],
      [0.38, 0.4],
      [0.4, 0.415],
      [0.38, 0.43],
      [0.001, 0.43],
    ],
    26,
  );
  f.solid(0.86, -1.94, 1.44, -1.36, 0.43);
  g.mat(K.plain, 0xe9e2cc, 0.9);
  g.box(1.02, 0.43, -1.86, 1.28, 0.445, -1.62);
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  g.lathe(
    1.2,
    -1.52,
    [
      [0.07, 0.43],
      [0.075, 0.445],
      [0.001, 0.44],
    ],
    14,
  );
  const L1 = r.lamps[1];
  g.lathe(
    L1[0],
    L1[2],
    [
      [0.13, 0],
      [0.13, 0.02],
      [0.014, 0.04],
      [0.012, 1.36],
    ],
    14,
  );
  g.mat(K.plain, 0xffe2b0, 0.5, 0, 0.9);
  g.lathe(
    L1[0],
    L1[2],
    [
      [0.2, L1[1] - 0.14],
      [0.1, L1[1] + 0.1],
    ],
    20,
  );
  g.lathe(
    L1[0],
    L1[2],
    [
      [0.1, L1[1] + 0.1],
      [0.2, L1[1] - 0.14],
    ],
    20,
  );
  f.done();
  yield;
  /* rug, desk under the window with a telephone and the diary, a chair; the television on its cabinet */ O.cover(
    -0.62,
    0.008,
    -2.65,
    1.9,
    -0.8,
    0x2c6a72,
    0xe9dcb8,
    0xc08a1e,
    true,
  );
  g.mat(K.timber, 0x94612f, 0.3);
  g.box(-2.46, 0.73, -0.74, -1.12, 0.765, -0.23);
  g.box(-2.44, 0.1, -0.72, -2.06, 0.73, -0.25);
  g.box(-1.18, 0, -0.72, -1.14, 0.73, -0.25);
  g.box(-2.44, 0, -0.72, -2.4, 0.1, -0.25);
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  for (const y of [0.22, 0.42, 0.62]) g.box(-2.32, y, -0.735, -2.18, y + 0.014, -0.72);
  g.mat(K.plain, 0x7a2430, 0.7);
  g.box(-1.86, 0.765, -0.6, -1.62, 0.785, -0.42);
  g.mat(K.plain, 0x15161a, 0.25);
  g.box(-2.36, 0.765, -0.6, -2.14, 0.82, -0.4);
  g.tube(
    [
      [-2.38, 0.86, -0.5],
      [-2.25, 0.875, -0.5],
      [-2.12, 0.86, -0.5],
    ],
    0.018,
    7,
  );
  g.mat(K.plain, 0xe9e2cc, 0.4);
  g.lathe(
    -2.25,
    -0.47,
    [
      [0.045, 0.82],
      [0.045, 0.828],
      [0.001, 0.83],
    ],
    14,
  );
  f.solid(-2.48, -0.76, -1.1, -0.2, 0.77);
  g.push();
  g.sub(-1.8, 0, -1.12, 0);
  g.mat(K.timber, 0x8a5a34, 0.35);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) g.box(a * 0.18 - 0.016, 0, b * 0.18 - 0.016, a * 0.18 + 0.016, b < 0 ? 0.9 : 0.43, b * 0.18 + 0.016);
  g.mat(K.cotton, teal, 0.85);
  g.box(-0.21, 0.42, -0.21, 0.21, 0.465, 0.21);
  g.mat(K.timber, 0x8a5a34, 0.35);
  for (const y of [0.62, 0.74, 0.86]) g.box(-0.18, y, -0.2, 0.18, y + 0.05, -0.175);
  g.pop();
  f.solid(-2.02, -1.34, -1.58, -0.92, 0.46);
  g.mat(K.timber, 0x94612f, 0.3);
  g.box(-W + 0.02, 0.06, -2.56, -W + 0.48, 0.54, -1.5);
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  for (const y of [0.2, 0.26, 0.32]) g.box(-W + 0.48, y, -2.54, -W + 0.486, y + 0.012, -1.52);
  g.push();
  g.sub(-W + 0.26, 0.54, -2.03, PI / 2);
  g.mat(K.plain, 0x1c1d20, 0.35);
  g.box(-0.34, 0.02, -0.2, 0.34, 0.52, 0.18);
  g.mat(K.plain, 0x0b0d0f, 0.06);
  g.quad([-0.29, 0.07, 0.186], [0.29, 0.07, 0.186], [0.29, 0.47, 0.186], [-0.29, 0.47, 0.186]);
  g.pop();
  r.tv = 1;
  r.tvq = [-W + 0.26, 0.8, -2.03, PI / 2];
  f.solid(-W, -2.6, -W + 0.52, -1.46, 0.6);
  g.mat(K.terra, 0xb0603a, 0.85);
  g.lathe(
    -W + 0.3,
    -1.05,
    [
      [0.12, 0],
      [0.16, 0.3],
      [0.18, 0.31],
      [0.18, 0.35],
      [0.14, 0.34],
      [0.001, 0.32],
    ],
    16,
  );
  g.mat(K.plain, 0x2f7a3c, 0.55);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      q = 0.15 + (i % 4) * 0.05,
      h = 0.55 + (i % 5) * 0.16;
    g.tube(
      [
        [-W + 0.3, 0.32, -1.05],
        [-W + 0.3 + Math.sin(a) * q * 0.5, 0.32 + h * 0.8, -1.05 + Math.cos(a) * q * 0.5],
        [-W + 0.3 + Math.sin(a) * q, 0.32 + h * 0.72, -1.05 + Math.cos(a) * q],
      ],
      0.022,
      5,
      0.004,
    );
  }
  f.solid(-W, -1.25, -W + 0.5, -0.85, 0.4);
  f.done();
  yield;
  /* globe, fan rod, pictures, glass */ const L0 = r.lamps[0];
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  g.lathe(
    L0[0],
    L0[2],
    [
      [0.012, L0[1] + 0.13],
      [0.012, H - 0.05],
      [0.09, H - 0.02],
      [0.09, H],
    ],
    12,
  );
  g.mat(K.plain, 0xfff0d0, 0.3, 0, 0.9);
  g.lathe(
    L0[0],
    L0[2],
    [
      [0.001, L0[1] - 0.13],
      [0.09, L0[1] - 0.095],
      [0.135, L0[1]],
      [0.09, L0[1] + 0.095],
      [0.02, L0[1] + 0.13],
    ],
    20,
  );
  for (const [x, z] of r.fans) {
    g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
    g.lathe(
      x,
      z,
      [
        [0.012, H - 0.43],
        [0.012, H - 0.07],
        [0.07, H - 0.02],
        [0.07, H],
      ],
      9,
    );
  }
  f.done();
  if (f.b.frame) {
    const zl = z => -D / 2 - z,
      zr = z => D / 2 + z;
    f.paper('R', 'pic0', zr(-1.65), 1.62, 0.92, 0.66, { frame: 0x3a2416 });
    f.paper('L', 'pic3', zl(-2.03), 1.62, 0.5, 0.38, { frame: 0x3a2416 });
    f.paper('L', 'pic5', zl(-1.35), 1.72, 0.34, 0.26, { frame: 0x3a2416 });
    f.clock('B', -0.35, 2.02, 0.3, '#c8a24a');
    f.fr(0, 0, 0, 0);
    const disc = (P, n) => {
      for (let i = 0; i < n; i += 2) {
        g.mat(K.plain, 0xffffff, 0.03);
        g.lay = 59;
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU,
          c = ((i + 2) / n) * TAU;
        g.quad(P(0, 0), P(Math.cos(a), Math.sin(a)), P(Math.cos(b), Math.sin(b)), P(Math.cos(c), Math.sin(c)));
      }
    };
    const [gx, gy, gz, gr] = r.glass;
    disc((a, b) => [gx + a * gr, gy + b * gr, gz], 24);
    const [sx, sy, sz, sr] = r.sun;
    disc((a, b) => [sx, sy + b * sr, sz - a * sr], 24);
    f.done();
    r.fans.forEach(([x, z]) => f.put('cfan', x, H - 0.46, z, { sp: 1, t1: tcol('#5a3a24'), t2: tcol('#d8b45a') }));
  }
  yield;
  const part = (k, fn) => {
    const v0 = f.b.nv;
    fn();
    f.done();
    r.rg = r.rg || {};
    r.rg[k] = { a: v0, b: f.b.nv, p: f.b.p ? f.b.p.slice(v0 * 3, f.b.nv * 3) : null };
  };
  part('gas', () => {
    for (const [x, y, z] of r.flame) {
      g.mat(K.plain, 0x2a6ae0, 0.4, 0, 1);
      g.lathe(
        x,
        z,
        [
          [0.048, y - 0.01],
          [0.056, y + 0.004],
          [0.03, y + 0.01],
        ],
        14,
      );
    }
  });
  if (f.b.frame)
    part('tvs', () => {
      g.push();
      g.sub(-W + 0.26, 0.54, -2.03, PI / 2);
      g.mat(K.plain, 0xffffff, 0.12, 0, 0);
      g.lay = 61;
      g.us = 1;
      g.face([-0.285, 0.075, 0.189], [0.285, 0.075, 0.189], [0.285, 0.465, 0.189], [-0.285, 0.465, 0.189]);
      g.pop();
    });
  yield;
}
/* the street door of that house: glass, brass and half a sun */
function flatPorch(g) {
  g.mat(K.stone, 0xcfc4aa, 0.35);
  g.box(-1.35, 0, 0, 1.35, 0.1, 0.7);
  g.mat(K.plain, 0x1a2a2c, 0.08, 0.2);
  g.box(-0.94, 0.1, 0.03, 0.94, 2.74, 0.05);
  g.mat(K.timber, 0x6a4024, 0.35);
  g.box(-1.04, 0.1, 0.02, -0.9, 2.82, 0.11);
  g.box(0.9, 0.1, 0.02, 1.04, 2.82, 0.11);
  g.box(-1.04, 2.74, 0.02, 1.04, 2.86, 0.11);
  g.box(-0.05, 0.1, 0.03, 0.05, 2.3, 0.09);
  g.box(-0.9, 2.26, 0.03, 0.9, 2.34, 0.1);
  g.box(-0.9, 0.1, 0.03, 0.9, 0.38, 0.08);
  g.mat(K.brass, 0xc8a24a, 0.28, 0.95);
  for (let i = 0; i < 13; i++) {
    const a = (PI * i) / 12;
    g.tube(
      [
        [Math.cos(a) * 0.1, 2.36 + Math.sin(a) * 0.05, 0.085],
        [Math.cos(a) * 0.86, 2.36 + Math.sin(a) * 0.36, 0.085],
      ],
      0.008,
      5,
    );
  }
  for (const s of [-1, 1]) {
    g.tube(
      [
        [s * 0.14, 0.95, 0.09],
        [s * 0.14, 0.95, 0.15],
        [s * 0.14, 1.65, 0.15],
        [s * 0.14, 1.65, 0.09],
      ],
      0.013,
      7,
    );
    for (let i = 1; i < 5; i++)
      g.tube(
        [
          [s * (0.05 + i * 0.165), 0.38, 0.06],
          [s * (0.05 + i * 0.165), 2.26, 0.06],
        ],
        0.005,
        4,
      );
    g.box(s * 1.28 - 0.1, 1.3, 0.02, s * 1.28 + 0.1, 1.62, 0.035);
  }
  g.mat(K.plain, 0xffe2a8, 0.3, 0, 0.9);
  g.lathe(
    0,
    0.45,
    [
      [0.001, 2.92],
      [0.13, 2.93],
      [0.15, 3.0],
    ],
    18,
  );
}
/* pictures nobody else has: his parents at the studio in 1978, a film with a taxi in it, a cricket team that surprised everyone. Painted by the shops' printer (10f) when it is there */
if (typeof prn === 'function') {
  const E = (P, x, y, a, b, c, r = 0) => {
      const g = P.g;
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x * P.W, y * P.H, a * P.W, b * P.H, r, 0, TAU);
      g.fill();
    },
    B = (P, x, y, w, h, c) => {
      P.g.fillStyle = c;
      P.g.fillRect(x * P.W, y * P.H, w * P.W, h * P.H);
    },
    V = (P, a, b) => {
      const q = P.g.createLinearGradient(0, 0, 0, P.H);
      q.addColorStop(0, a);
      q.addColorStop(1, b);
      P.g.fillStyle = q;
      P.g.fillRect(0, 0, P.W, P.H);
    };
  prn('hmhero', 96, 128, P => {
    V(P, '#f2b233', '#c2321c');
    for (let i = 0; i < 14; i++) {
      P.g.fillStyle = 'rgba(255,240,170,.22)';
      const a = (i / 14) * TAU;
      P.g.beginPath();
      P.g.moveTo(0.5 * P.W, 0.42 * P.H);
      P.g.lineTo((0.5 + Math.cos(a)) * P.W, (0.42 + Math.sin(a)) * P.H);
      P.g.lineTo((0.5 + Math.cos(a + 0.2)) * P.W, (0.42 + Math.sin(a + 0.2)) * P.H);
      P.g.fill();
    }
    E(P, 0.5, 0.6, 0.24, 0.22, '#7a5a2c');
    E(P, 0.5, 0.335, 0.12, 0.125, '#9a6640');
    E(P, 0.5, 0.255, 0.14, 0.075, '#1c1410');
    E(P, 0.5, 0.335, 0.125, 0.022, '#15110f');
    E(P, 0.5, 0.395, 0.055, 0.014, '#1c1410');
    /* the taxi, bigger than he is */ B(P, 0.06, 0.7, 0.88, 0.1, '#17171a');
    B(P, 0.22, 0.625, 0.56, 0.08, '#e9b91c');
    B(P, 0.27, 0.645, 0.21, 0.055, '#9fc0cc');
    B(P, 0.52, 0.645, 0.21, 0.055, '#9fc0cc');
    E(P, 0.25, 0.805, 0.085, 0.055, '#0c0c0e');
    E(P, 0.75, 0.805, 0.085, 0.055, '#0c0c0e');
    E(P, 0.25, 0.805, 0.04, 0.026, '#c8ccd0');
    E(P, 0.75, 0.805, 0.04, 0.026, '#c8ccd0');
    bText(P, 'METER DOWN', P.W / 2, P.H * 0.905, P.W * 0.9, P.H * 0.09, 'ant', '#fff0b0', { out: '#5a120c', ow: 0.2 });
    bText(P, 'मीटर डाउन', P.W / 2, P.H * 0.075, P.W * 0.8, P.H * 0.07, 'yat', '#fff6d8', {});
  });
  prn('hmcric', 96, 128, P => {
    V(P, '#7fb4d8', '#5f9a4a');
    B(P, 0, 0.62, 1, 0.38, '#4f8a3c');
    B(P, 0.4, 0.62, 0.2, 0.38, '#c8ac74');
    for (let i = 0; i < 11; i++) {
      const x = 0.09 + i * 0.082,
        y = 0.5 + (i % 2) * 0.055;
      E(P, x, y + 0.14, 0.042, 0.11, '#f1ece0');
      E(P, x, y, 0.026, 0.03, ['#8a5a3a', '#6a4228', '#a4744c'][i % 3]);
      E(P, x, y - 0.02, 0.028, 0.014, i % 3 ? '#f1ece0' : '#23365e');
    }
    E(P, 0.5, 0.33, 0.055, 0.035, '#d8a83a');
    B(P, 0.485, 0.35, 0.03, 0.07, '#d8a83a');
    B(P, 0.44, 0.415, 0.12, 0.02, '#a87a24');
    bText(P, 'JUNE 1983', P.W / 2, P.H * 0.12, P.W * 0.84, P.H * 0.1, 'ant', '#ffffff', { out: '#1c3c6a', ow: 0.2 });
    bText(P, 'CHAWL XI AND FRIENDS', P.W / 2, P.H * 0.93, P.W * 0.88, P.H * 0.045, 'pop', '#fff6d8', {});
  });
  if (typeof gtLayout === 'function') gtLayout();
}
/* ==== game ==== */
/* ---------- light for a room with a door and a window instead of an open shop front: the shops' own shader (10h) with another idea of where the day comes in ---------- */
/* rc: openings in the street wall [x0, y0, x1, y1]; gal: a gallery outside (its height, how far it stands out, 1 = there is one). uBo, uBx: up to six bodies that stand in the room (x, z, sin, cos of their turn; half width, half length, height, softness):
   the floor under them is dark and the sun does not go through them. uLk: the colour of each lamp. uDk: how much of the day gets in at all (a workshop behind closed shutters: nearly none) */
/* where the sun gets in, as shader text: for the rooms and for the dust in them. own.slots: a function homeSlots(h, p, S) for a shutter with holes */
const homeSunGL = (own = {}) => `float below(float e,float s,float x){ return 1.-smoothstep(e-s,e+s,x); }
${own.slots || ''}
float homeSun(vec3 h,vec3 p,vec3 S,float s){ float a=${own.slots ? 'homeSlots(h,p,S)' : '0.'}; for(int i=0;i<3;i++){ vec4 q=uRc[i]; if(q.x>8.) continue; a=max(a,smoothstep(q.x-s,q.x+s,h.x)*below(q.z,s,h.x)*smoothstep(q.y-s,q.y+s,h.y)*below(q.w,s,h.y)); } if(a<=0.||uGal.z<.1) return a; vec3 g=p+S*((uGal.y-p.z)/S.z); a*=below(uGal.x,s,g.y); if(uGal.z>1.5){ /* an open balcony: the thin sunshade over the door, the low wall, three rails */ g=p+S*((1.30-p.z)/S.z); a*=smoothstep(.42-s,.42+s,g.y); for(int i=0;i<3;i++) a*=1.-.85*below(.022+s*.5,s*.5,abs(g.y-.58-.2*float(i)))*clamp(.022/s,.25,1.); } else if(uGal.z>.5){ /* what the gallery takes away: its roof, its rail, its balusters. Less than a half: only the roof */ a*=1.-smoothstep(.92-s,.92+s,g.y)*below(1.,s,g.y); a*=1.-.9*below(.93,s,g.y)*step(.18,g.y)*below(.075,s,abs(fract(g.x/.2436)-.5)); } return a; }`;
/* own: { slots, u: more uniforms, lamp3: the colour of a third lamp, whose light is the third number of aLit, wall: functions homeWall(p, q) and homeIn3(p) for a flat with inner walls } */
function homeMat(rc, gal, own = {}) {
  const M = MAT.room;
  if (!M || !RM.u) return MAT.kit;
  let fs = M.fragmentShader,
    ok = true;
  const sw = (a, b) => {
    if (!(a.exec ? a.test(fs) : fs.includes(a))) {
      ok = false;
      HOME.miss = String(a).slice(0, 60);
    }
    fs = fs.replace(a, b);
  };
  const R = rc.slice(0, 3);
  while (R.length < 3) R.push([9, 9, 9, 9]);
  sw(
    'vec3 onLamp(',
    `uniform vec4 uRc[3],uFl[4],uBo[6],uBx[6]; uniform vec3 uGal,uFc[4],uLk[2]; uniform float uDk;
float boxD(vec2 p,int i){ vec2 d=p-uBo[i].xy,q=abs(vec2(d.x*uBo[i].w-d.y*uBo[i].z,d.x*uBo[i].z+d.y*uBo[i].w))-uBx[i].xy; return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.); }
float boxAo(vec3 p){ float a=1.; for(int i=0;i<6;i++){ vec4 b=uBx[i]; if(b.x<.01||p.y>b.z) continue; a*=1.-(1.-smoothstep(-b.w*.7,b.w,boxD(p.xz,i)))*.84*(1.-clamp(p.y/b.z,0.,1.)); } return a; }
float boxSun(vec3 p,vec3 S){ float a=1.; if(S.y<.03) return a; for(int i=0;i<6;i++){ vec4 b=uBx[i]; if(b.x<.01) continue; for(int k=0;k<2;k++){ float h=k==0?b.z*1.1:b.z*2.2+.25; if(h<=p.y+.02) continue; float t=(h-p.y)/S.y,s=.02+.02*t; a*=smoothstep(-s,s,boxD(p.xz+S.xz*t,i)); } } return a; }
vec3 homeO(vec3 p){ float b=1e9; vec3 r=vec3(0.); for(int i=0;i<3;i++){ vec4 q=uRc[i]; if(q.x>8.) continue; vec3 c=vec3(clamp(p.x,mix(q.x,q.z,.2),mix(q.x,q.z,.8)),clamp(p.y,max(mix(q.y,q.w,.2),.4),mix(q.y,q.w,.75)),0.); float d=distance(c,p); if(d<b){ b=d; r=c; } } return r; }
float homeA(){ float a=0.; for(int i=0;i<3;i++){ vec4 q=uRc[i]; if(q.x<8.) a+=(q.z-q.x)*(q.w-q.y); } return a; }
float homeIn(vec2 p){ float a=0.; for(int i=0;i<3;i++){ vec4 q=uRc[i]; a=max(a,step(q.x,p.x)*step(p.x,q.z)*step(q.y,p.y)*step(p.y,q.w)); } return a; }
${homeSunGL(own)}
${own.wall || ''}
vec3 onLamp(`,
  );
  sw(
    'vec3 o=vec3(clamp(vP.x,-vE.x*.6,vE.x*.6),clamp(vP.y,.5,vE.y*.7),0.)-vP; float o2=dot(o,o),A=vE.x*2.*vE.y;',
    own.wall ? 'vec3 o=homeO(vP)-vP; float o2=dot(o,o),A=homeA()*homeWall(vP,vP+o);' : 'vec3 o=homeO(vP)-vP; float o2=dot(o,o),A=homeA();',
  );
  sw(
    /\bm=[^;]{20,160}step\(0\.,h\.y\),/,
    own.wall ? 'm=homeSun(vec3(h,0.),vP,vS,s)*homeWall(vP,vec3(h,0.)),' : 'm=homeSun(vec3(h,0.),vP,vS,s),',
  );
  fs = fs.replace('abs(q.x)<vE.x&&q.y<vE.y', 'homeIn(q.xy)>.5');
  /* small lights of its own: the lamp of the shrine, the gas ring or the television */ sw(
    'amb=lc*(.105+.03*N.y);',
    (own.wall ? 'amb=lc*(mat3(uLk[0],uLk[1],uL3)*homeIn3(vP))*(.105+.03*N.y);' : 'amb=lc*(uLk[0]+uLk[1])*.5*(.105+.03*N.y);') +
      ' for(int i=0;i<4;i++) if(uFl[i].w>0.){ vec3 d=uFl[i].xyz-vP; float q=dot(d,d); E+=uFc[i]*uFl[i].w*(max(dot(N,d*inversesqrt(q+1e-5)),0.)*.8+.2)/(q+.06)' +
      (own.wall ? '*homeWall(vP,uFl[i].xyz)' : '') +
      '; amb+=uFc[i]*uFl[i].w*.012; }',
  );
  sw('E+=lc*f*(max(nl,0.)', 'E+=lc*uLk[i]*f*(max(nl,0.)');
  sw('S+=lc*f*nl*min(', 'S+=lc*uLk[i]*f*nl*min(');
  sw('amb+=uDay*(.030+.07*exp(vP.z*.55));', 'amb+=uDay*(.030+.07*exp(vP.z*.55))*uDk;');
  sw('el=vS.y/vS.z; m*=smoothstep(vE.z-.10,vE.z+.10,el);', 'el=vS.y/vS.z; m*=smoothstep(vE.z-.10,vE.z+.10,el); if(m>0.) m*=boxSun(vP,vS);');
  sw('float ao=vLi.x*k_.x*k_.y*k_.z;', 'float ao=vLi.x*k_.x*k_.y*k_.z*boxAo(vP);');
  /* layer 63: a dirty pane with the day behind it */ sw(
    'if(!gl_FrontFacing) N=-N;',
    'if(ly>62.5&&ly<63.5){ mir=0.; ad=uOut*vCol*(.55+.45*texture2D(uNoise,vP.xy*.9).r); alb=vCol*.05; ro=.3; } float thin=step(.002,em)*step(em,.006)*homeIn(vP.xy); /* thin cloth in a window: the day shines through */ ad+=uOut*alb*thin*.36*(.25+.75*N.z*N.z); if(!gl_FrontFacing) N=-N;',
  );
  sw('E+=uSunCol*m*max(dot(N,vS),0.);', 'E+=uSunCol*m*(max(dot(N,vS),0.)+thin*.35*max(-dot(N,vS),0.));');
  fs = fs.replace('vCol*em*4.2*uIn', 'vCol*em*4.2*mix(uIn,1.,step(.97,em))');
  let vs = M.vertexShader;
  if (vs.includes('-uTime*(9.+4.*iA.w)*(sp<1.5?1.:.8)'))
    vs = vs.replace('-uTime*(9.+4.*iA.w)*(sp<1.5?1.:.8)', '-uFan').replace('uniform float uTime;', 'uniform float uTime,uFan;');
  if (own.lamp3) sw('E+=vec3(.86,.95,1.)*vLi.z*1.5*uIn;', 'E+=lc*' + own.lamp3 + '*vLi.z*vLi.z*4.;');
  if (own.wall) sw('f=1./(r2+.42);', 'f=1./(r2+.42)*homeWall(vP,vP+d);');
  if (!ok) {
    if (!HOME.err++) console.warn('home: the light of the rooms has changed, the plain one is used', HOME.miss);
    return M;
  }
  const u = Object.assign(
    {},
    RM.u,
    {
      uRc: { value: R.map(q => new THREE.Vector4(...q)) },
      uGal: { value: new V3(...(gal || [0, 1, 0])) },
      uIn: { value: 1 },
      uFan: { value: 0 },
      uFl: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) },
      uFc: { value: [new C3(1, 0.5, 0.16), new C3(0.3, 0.45, 1), new C3(1, 1, 1), new C3(1, 1, 1)] },
      uBo: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
      uBx: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
      uLk: { value: [new C3(1, 1, 1), new C3(1, 1, 1)] },
      uDk: { value: 1 },
    },
    own.u,
  );
  return new THREE.ShaderMaterial({ uniforms: u, glslVersion: null, vertexShader: vs, fragmentShader: fs });
}
/* ---------- a room of ours: same mesh, same builder as a shop, but kept by us ---------- */
/* o: id, x, y, z (its origin in the world), yaw, w, h, d, rc, gal, lamps, fans, gen, lc (lamp colour), li (strength) */
function homeRoom(o) {
  const c = Math.cos(o.yaw),
    s = Math.sin(o.yaw);
  return Object.assign(
    {
      k: 'home',
      q: { k: 'home', t: 0 },
      t: 0,
      sd: 7219,
      c,
      s,
      ox: 0.5,
      yt: o.h - 0.06,
      pil: 0,
      bays: [],
      o: 1,
      on: 0,
      hw: o.w / 2 + 0.06,
      keep: [],
      que: [],
      folk: [],
      items: [],
      solids: [],
      panes: [],
      seats: [],
      ctr: null,
      rec: null,
      fr: { sh: 0, q: { id: -7 }, hold: 0 },
      lc: [1, 0.96, 0.88],
      li: 1.0,
      ready: 0,
      mats: null,
    },
    o,
  );
}
/* how high the sun must stand to look over the houses across the lane, seen from a window at this height */
function homeHor(r) {
  const y = r.y + 1.5;
  for (let v = 3; v < 70; v += 1) {
    const x = r.x + r.s * v,
      z = r.z + r.c * v;
    for (const i of solidsNear(x, z, 0.5))
      if (SOLID.h[i] > 100 && SOLID.hw[i] > 2.5 && SOLID.hd[i] > 2.5 && circleSolid(x, z, 0.4, i)) return clamp((11 - y) / v, 0.05, 1.4);
  }
  return 0.08;
}
function* homeBuild(r) {
  const s = (r.slot = r.mk ? r.mk() /* a place of its own on the card (18w) */ : roomSlot()),
    b = s.b;
  b.reset();
  s.uv = s.ui = 0;
  for (const [a] of s.at) a.clearUpdateRanges();
  s.ix.clearUpdateRanges();
  s.g.setDrawRange(0, 0);
  const m = s.m;
  m.material = r.mat = r.mat || homeMat(r.rc, r.gal);
  m.matrix.makeRotationY(r.yaw).setPosition(r.x, r.y, r.z);
  m.matrixWorld.copy(m.matrix);
  m.matrixWorldNeedsUpdate = false;
  m.visible = true;
  m.frustumCulled = false;
  const f = new Fit(r, b);
  for (const _ of r.gen(f, r)) {
    if (b.nv - s.uv > 5000) slotSend(s);
    yield;
  }
  slotSend(s);
  if (typeof GT !== 'undefined' && GT.tex) for (const c of b.want) if (gtPaint(c)) yield;
  if (b.full && !HOME.full) {
    HOME.full = 1;
    console.warn('home: the room is too full for this quality');
  }
  const set = (k, a) => {
      s.I[k].array.set(a);
      s.I[k].needsUpdate = true;
    },
    L = r.lamps,
    F = r.fans || [];
  r.set = set;
  set('iA', [r.w, r.h, r.d, 0.37]);
  set('iB', L[0] || [0, 0, 0, 0]);
  set('iC', L[1] || [0, 0, 0, 0]);
  set('iE', [r.ox, r.yt, r.hor ?? (r.hor = homeHor(r)), 1]);
  set('iF', [F[0] ? F[0][0] : 0, F[0] ? F[0][1] : 0, 0, 0]);
  homeLight(r);
  s.g.boundingSphere = new THREE.Sphere(new V3(0, r.h / 2, -r.d / 2), Math.hypot(r.w, r.h, r.d) / 2 + 0.6);
  m.frustumCulled = true;
  s.g.setDrawRange(0, b.ni);
  r.ready = 1;
}
const homeLight = r => {
  if (r.set) r.set('iD', [...r.lc, r.li * (r.dark ? 0.02 : 1)]);
};
function homeDrop(r) {
  const s = r.slot;
  if (s) {
    s.m.visible = false;
    s.g.setDrawRange(0, 0);
    if (!r.mk) {
      if (MAT.room) s.m.material = MAT.room;
      ROOM.free.push(s);
    }
  }
  r.slot = null;
  r.ready = 0;
}
/* moving a few points of the mesh: a door leaf, a flame */
function homeMove(r, k, fn) {
  const s = r.slot,
    q = r.rg && r.rg[k];
  if (!s || !q || !q.p || q.b <= q.a) return;
  const p = s.b ? s.b.p : r.pos;
  if (!p) return;
  for (let i = q.a, e = 0; i < q.b; i++, e += 3) {
    const c = fn(q.p[e], q.p[e + 1], q.p[e + 2]);
    p[i * 3] = c[0];
    p[i * 3 + 1] = c[1];
    p[i * 3 + 2] = c[2];
  }
  const at = s.at ? s.at[0][0] : r.attr;
  if (at.addUpdateRange) at.addUpdateRange(q.a * 3, (q.b - q.a) * 3);
  at.needsUpdate = true;
}
/* without the shops' builder (an older copy of the game) the same room is one plain mesh in the street's own material */
function* homeBuildPlain(r) {
  const g = new GB(60000),
    f = {
      g,
      b: { shade() {}, put() {}, nv: 0, want: new Set() },
      R: RNG(r.sd + 77),
      W: r.w / 2,
      H: r.h,
      D: r.d,
      fr(x, y, z, a) {
        g.at(x, y, z, a);
        return this;
      },
      wall() {
        g.at(0, 0, 0, 0);
        return this;
      },
      done() {
        this.b.nv = g.v;
        return this;
      },
      solid(x0, z0, x1, z1, h = 1.2) {
        const P = [
            [x0, z0],
            [x1, z0],
            [x1, z1],
            [x0, z1],
          ].map(([x, z]) => [g.ox + x * g.cs + z * g.sn, g.oz - x * g.sn + z * g.cs]),
          X = P.map(p => p[0]),
          Z = P.map(p => p[1]);
        r.solids.push([Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), h]);
      },
      put() {},
      pane() {},
      paper() {},
      clock() {},
      mirror() {},
      wires() {},
    };
  for (const _ of r.gen(f, r)) yield;
  const G = g.geo(),
    m = (r.mesh = new THREE.Mesh(G, MAT.kit));
  m.position.set(r.x, r.y, r.z);
  m.rotation.y = r.yaw;
  m.receiveShadow = true;
  m.layers.set(LAYER_DYN);
  scene.add(m);
  r.pos = G.attributes.position.array;
  r.attr = G.attributes.position;
  for (const k in r.rg || {}) {
    const q = r.rg[k];
    q.p = r.pos.slice(q.a * 3, q.b * 3);
  }
  r.slot = { m };
  r.ready = 1;
}
/* ---------- the two houses ---------- */
const homeRoomIn = (h, o) => {
  const [x, z] = homeAt(h, o.u, o.v || 0);
  return homeRoom(Object.assign({ x, z, yaw: h.yaw + (o.turn || 0) }, o));
};
function flatSetup(h) {
  const Y = h.Y(4),
    F = FLW,
    g = new GB(16000);
  g.at(0, 0, 0, 0);
  flatFront(g, Y, h.Y(5), h.b.tint);
  g.at(0, 0, 0, 0);
  g.push();
  g.at(0, CURB - 0.012, 0, 0);
  flatPorch(g);
  g.pop();
  const m = (h.front = new THREE.Mesh(g.geo(), MAT.kit));
  m.position.set(h.x, 0, h.z);
  m.rotation.y = h.yaw;
  m.castShadow = m.receiveShadow = true;
  m.matrixAutoUpdate = false;
  m.updateMatrix();
  scene.add(m);
  const p = new GB(100);
  p.at(0, 0, 0, 0);
  p.mat(K.plain, 0x1a1712, 0.9);
  for (const [a, b, c, d] of [
    [F.dr[0], F.dr[1], 0, F.dr[2]],
    [F.wi[0], F.wi[1], F.wi[2], F.wi[3]],
  ])
    p.quad([a + F.u0, Y + c, -0.215], [b + F.u0, Y + c, -0.215], [b + F.u0, Y + d, -0.215], [a + F.u0, Y + d, -0.215]);
  const q = (h.plug = new THREE.Mesh(p.geo(), MAT.kit));
  q.position.copy(m.position);
  q.rotation.y = h.yaw;
  q.matrixAutoUpdate = false;
  q.updateMatrix();
  scene.add(q);
  h.u0 = F.u0;
  h.y0 = Y + 0.002;
  h.dry = [F.u0, 0, F.w / 2, F.d, h.y0 + F.h];
  h.high_ = 1;
  h.rm = homeRoomIn(h, {
    id: -73,
    u: F.u0,
    y: h.y0,
    w: F.w,
    d: F.d,
    h: F.h,
    rc: [
      [F.dr[0], 0, F.dr[1], F.dr[2]],
      [F.wi[0], F.wi[2], F.wi[1], F.wi[3]],
    ],
    gal: [2.65, 0.72, 2],
    lamps: [
      [-0.2, 2.42, -4.35, 0.02],
      [2.55, 1.5, -2.86, 0.02],
    ],
    fans: [[0, -2.45]],
    gen: flatRoom,
    lc: [1, 0.84, 0.6],
    li: 0.95,
    hor: 0.02,
  });
  h.rooms = [h.rm];
  h.low = [];
  h.high = [
    [-13.5, -1.2, -8.3, 0, 9],
    [-8.4, -0.2, F.dr[0] + F.u0, 0, 9],
    [F.dr[1] + F.u0, -0.2, -0.5, 0, 9],
    [-9.2, -6.6, -8.3, -0.1, 9],
    [-2.3, -6.6, -0.5, -0.1, 9],
    [-9, -6.8, -1, -5.8, 9],
    [-13.5, 1.23, -0.5, 2.2, 9],
    [-13.5, -0.5, -11.35, 2.2, 9],
    [-2.17, -0.2, -0.5, 2.2, 9],
    [-7.48, 0.28, -6.92, 0.88, 0.5],
    [-6.22, 0.28, -5.68, 0.88, 0.5],
    [-6.8, 0.4, -6.36, 0.84, 0.5],
    [-8.45, 0.1, -8.05, 0.5, 0.5],
    [-2.62, 0.1, -2.2, 0.5, 0.5],
  ];
  h.r2 = 240;
  h.door = homeAt(h, 0, 0.95);
}
const homeInside = {
  flat(u, v, y) {
    return y < 13.4 || y > 17.4 || u < -11.6 || u > -1.9 || v < -5.95 || v > 1.4 ? null : v >= -0.04 ? 'gallery' : u > -8.5 ? 'room' : null;
  },
};
const homeFloor = {
  flat(u, v, y) {
    return y < 13 || y > 17.2 || u < -11.8 || u > -1.9 || v > 1.4 || v < -6.1 || (v < -0.1 && u < -8.6) ? null : HOMEL[1].y0;
  },
};
/* ---------- walls and floors for him and for the camera ---------- */
function homePush(h, u0, v0, r, up, cam) {
  const A = up ? h.high : h.low,
    B = up ? h.solid : null;
  if (cam) r = Math.min(r, 0.16);
  let u = u0,
    v = v0;
  for (let k = 0; k < 5; k++) {
    const a = u,
      b = v;
    for (const L of [A, B])
      if (L)
        for (const s of L) {
          if (cam && s[4] < 1.85) continue;
          const x = clamp(u, s[0], s[2]),
            z = clamp(v, s[1], s[3]),
            nx = u - x,
            nz = v - z,
            d2 = nx * nx + nz * nz;
          if (d2 >= r * r) continue;
          if (d2 > 1e-9) {
            const d = Math.sqrt(d2),
              p = (r - d) / d;
            u += nx * p;
            v += nz * p;
          } else {
            const l = u - s[0] + r,
              R = s[2] - u + r,
              f = v - s[1] + r,
              g = s[3] - v + r,
              m = Math.min(l, R, f, g);
            if (m === l) u -= l;
            else if (m === R) u += R;
            else if (m === f) v -= f;
            else v += g;
          }
        }
    if (Math.abs(u - a) + Math.abs(v - b) < 1e-4) break;
  }
  const du = u - u0,
    dv = v - v0,
    d = Math.sqrt(du * du + dv * dv);
  if (d < 1e-4) return false;
  _hit.x = (du * h.c + dv * h.s) / d;
  _hit.z = (-du * h.s + dv * h.c) / d;
  _hit.d = d;
  return true;
}
{
  const cs = circleSolid;
  circleSolid = function (x, z, r, i) {
    const H = HOME,
      h = H.near;
    if (!h || !h.open || !h.hs || !h.hs.has(i) || PL.y > h.y0 + 3.2) return cs(x, z, r, i);
    const cam = (typeof WALK !== 'undefined' && WALK.cam) || H.cam;
    if (!H.me && !cam && !(H.at && Math.abs(x - PL.x) < 0.9 && Math.abs(z - PL.z) < 0.9)) return cs(x, z, r, i);
    if (cam && !H.at) return cs(x, z, r, i);
    const [u, v] = homeLoc(h, x, z),
      up = h.level(PL.y);
    if (!H.me && !cam && H.at === 'gallery') return v > 0.06 ? false : cs(x, z, r, i);
    if (!h.covers(u, v, r, up)) return cs(x, z, r, i);
    return i === h.main ? homePush(h, u, v, r, up, cam) : false;
  };
  const po = pushOut;
  pushOut = function (p, r) {
    if (p !== PL || !HOME.near) return po(p, r);
    HOME.me = 1;
    try {
      return po(p, r);
    } finally {
      HOME.me = 0;
    }
  };
  const ga = groundAt;
  groundAt = function (x, z, y = 0) {
    const h = HOME.near;
    if (h) {
      const a = x - h.x,
        b = z - h.z;
      if (a * a + b * b < h.r2) {
        const q = homeFloor[h.k](a * h.c - b * h.s, a * h.s + b * h.c, y);
        if (q !== null) return q;
      }
    }
    return ga(x, z, y);
  };
}
Object.assign(HOMEL[1], {
  p: 85000,
  box: 120,
  level: y => (y > 12 ? 1 : 0),
  covers: (u, v, r, up) => up && u > -13 && u < -0.6 && v < 2 && v > -6.7,
});
/* ---------- which house is near, when its rooms are made, and where he stands ---------- */
const homeBuildAll = function* (h) {
  for (const r of h.rooms)
    if (!r.ready) {
      r.solids.length = 0;
      yield* typeof roomSlot === 'function' && MAT.room ? homeBuild(r) : homeBuildPlain(r);
    }
  if (h.more) yield* h.more(h);
};
/* the furniture's boxes in the measures of the house */
function homeReady(h) {
  h.open = 1;
  h.plug.visible = false;
  const u = h.u0;
  h.solid = h.rm.solids.map(q => [q[0] + u, q[1], q[2] + u, q[3], q[4]]);
  if (h.onReady) h.onReady(h);
}
function homeShut(h) {
  for (const r of h.rooms) {
    if (r.mesh) {
      scene.remove(r.mesh);
      r.mesh.geometry.dispose();
      r.mesh = null;
      r.slot = null;
      r.ready = 0;
    } else homeDrop(r);
    r.rg = null;
    r.dx = undefined;
  }
  h.open = 0;
  h.job = null;
  h.solid = null;
  h.plug.visible = true;
  if (h.onShut) h.onShut(h);
}
/* paint or furniture has changed: the same room again, at once */
function homeAgain(h) {
  const r = h.rm;
  if (!h.open) return;
  if (r.mesh) {
    scene.remove(r.mesh);
    r.mesh.geometry.dispose();
    r.mesh = null;
  } else homeDrop(r);
  r.rg = null;
  r.ready = 0;
  r.dx = undefined;
  r.solids.length = 0;
  for (const _ of typeof roomSlot === 'function' && MAT.room ? homeBuild(r) : homeBuildPlain(r));
  homeReady(h);
}
/* the boxes the city has put where this house stands */
function homeSolids(h) {
  h.hs = new Set();
  h.main = -1;
  const [cx, cz] = homeAt(h, 0, -3.5);
  let big = 0;
  for (const i of [...solidsNear(cx, cz, 4)]) {
    if (SOLID.r[i] || SOLID.h[i] < 3) continue;
    const dx = cx - SOLID.x[i],
      dz = cz - SOLID.z[i],
      c = SOLID.c[i],
      s = SOLID.s[i];
    if (Math.abs(dx * c - dz * s) > SOLID.hw[i] + 1.8 || Math.abs(dx * s + dz * c) > SOLID.hd[i] + 1.8) continue;
    h.hs.add(i);
    const a = SOLID.hw[i] * SOLID.hd[i];
    if (a > big) {
      big = a;
      h.main = i;
    }
  }
}
const homeRoomNow = () => {
  const H = HOME,
    h = H.near;
  return !H.at || !h || !h.open || H.at === 'gallery' ? null : H.at === 'hall' ? h.rooms[0] : h.rm;
};
function homeTick(dt) {
  const H = HOME;
  let n = null,
    nd = 1e9;
  for (const h of HOMEL)
    if (h.setup) {
      const d = hyp(h.x - PL.x, h.z - PL.z);
      if (d < nd) {
        nd = d;
        n = h;
      }
      h.front.visible = d < 460;
      if (h.board) h.board.visible = d < 200;
      if ((d > 96 || (h.high_ && PL.y < 6 && !HOME.lift)) && (h.open || h.job)) homeShut(h);
    }
  H.near = nd < 60 ? n : null;
  if (!n || nd > 60) {
    H.at = null;
    return;
  }
  if (!n.hs) homeSolids(n);
  if (!n.open && !n.job && (!n.high_ || PL.y > 9)) n.job = homeBuildAll(n);
  if (n.job) {
    const t = performance.now(),
      ms = nd < 8 ? 8 : 1.4;
    for (;;) {
      const e = n.job.next();
      if (e.done) {
        n.job = null;
        homeReady(n);
        break;
      }
      if (e.value === 'wait' || performance.now() - t > ms) break;
    }
  }
  /* where he is */ const [u, v] = homeLoc(n, PL.x, PL.z),
    was = H.at;
  H.u = u;
  H.v = v;
  H.at = n.open && !PL.on && !PL.sea && PL.y < n.y0 + 4 ? homeInside[n.k](u, v, PL.y) : null;
  if (H.at && H.at !== was) SND.step(0.4);
  if (H.at === 'room' && was !== 'room') homeWelcome(n);
  H.h = H.at ? n : null;
  /* no rain on the stairs, in the room and under the roof of the gallery */ if (typeof DRY !== 'undefined') {
    const q = n.dry,
      [x, z] = homeAt(n, q[0], q[1]);
    DRY.a[7].set(x, z, n.c, n.s);
    DRY.b[7].set(q[2], q[3], q[4], 1);
  }
  homeLive(n, dt);
  if (H.nap && !H.nap.h.own) napStep(H.nap.h, dt);
  if (H.job) {
    H.job.t += dt;
    H.job.step(H.job, dt);
  }
}
HOOK.sim.push(homeTick);
{
  if (typeof roomWhere === 'function') {
    const rw = roomWhere;
    roomWhere = function () {
      const o = WALK.now;
      if (o && o.k === 'home') WALK.now = null;
      rw();
      if (!WALK.now) WALK.now = homeRoomNow();
    };
  }
}
/* in the light runner there are no houses: his own steps still mind these walls */
{
  const po = pushOut;
  pushOut = function (p, r) {
    const q = po(p, r);
    if (p !== PL || !HOME.near || !HOME.near.open || HOME.near.main >= 0 || PL.y > HOME.near.y0 + 3.2) return q;
    const h = HOME.near,
      [u, v] = homeLoc(h, p.x, p.z),
      up = h.level(p.y);
    if (h.covers(u, v, r, up) && homePush(h, u, v, r, up, false)) {
      p.x += _hit.x * _hit.d;
      p.z += _hit.z * _hit.d;
      return true;
    }
    return q;
  };
}
/* the walls round a roof (14d) take the upper storeys for something to be kept out of; on this gallery and this balcony he may go in */
{
  const rs = roofStep;
  roofStep = function (...a) {
    const h = HOME.near;
    if (h && h.open && PL.y < h.y0 + 3) {
      const q = homeLoc(h, PL.x, PL.z);
      if (homeInside[h.k](q[0], q[1], PL.y)) return;
    }
    return rs(...a);
  };
}
/* ---------- what lives in the room by itself: door, flames, tube, fan, television ---------- */
const homeLit = () => TODCUR.lampK > 0.35 || WX.rain > 0.5 || TODCUR.sunEl < 4;
function homeLive(h, dt) {
  if (!h.open) return;
  const H = HOME,
    r = h.rm,
    U = r.mat && r.mat.uniforms,
    t = GU.uTime.value,
    base = typeof RM !== 'undefined' && RM.u ? RM.u.uIn.value : 1;
  for (const a of h.rooms) if (a !== r && a.mat && a.mat.uniforms.uFl) a.mat.uniforms.uIn.value = base;
  if (h.leaf) h.leaf(h, r, U, dt);
  /* a tube takes its time: two false starts, then it stays */ const on = H.lamp && !(H.nap && H.nap.k);
  H.tb = on ? Math.min(1.2, (H.tb || 0) + dt) : 0;
  const k = !on ? 0 : h.k !== 'chawl' || H.tb > 0.85 ? 1 : H.tb < 0.1 ? 0 : ((H.tb * 13) | 0) % 3 === 0 ? 0.55 : 0.06;
  if (U && U.uFl) {
    U.uIn.value = h.light ? base : base * k;
    if (h.light) h.light(h, r, U, dt, k);
    /* fan */ H.fs = damp(H.fs || 0, H.fan ? 1 : 0, 0.8, dt);
    U.uFan.value += dt * 10.5 * H.fs;
  }
  /* flames and the picture tube */ const near = H.at === 'room' || r.fl === undefined,
    F0 = r.flame && r.flame[0];
  if (near) {
    r.fl = 1;
    const g = H.gas ? 1 + 0.12 * Math.sin(t * 31) : 0.02,
      d = H.diya ? 1 + 0.16 * Math.sin(t * 9.3) + 0.09 * Math.sin(t * 23) : 0.02;
    if (F0 && (H.gas || r.g0 !== g)) {
      r.g0 = g;
      const y0 = F0[1];
      homeMove(r, 'gas', (x, y, z) => [x, y0 + (y - y0) * g, z]);
    }
    if (r.diya && (H.diya || r.d0 !== d)) {
      r.d0 = d;
      const y0 = r.diya[1];
      homeMove(r, 'diya', (x, y, z) => [
        r.diya[0] + (x - r.diya[0]) * (d < 0.1 ? 0.02 : 1) + (y - y0) * 0.06 * Math.sin(t * 3.1),
        y0 + (y - y0) * d,
        z,
      ]);
    }
    const tv = r.tv && H.tv ? 1 : 0;
    if (r.tv && r.t0 !== tv) {
      r.t0 = tv;
      const q = r.tvq,
        b = tv ? 0 : -0.03;
      homeMove(r, 'tvs', (x, y, z) => [x + Math.sin(q[3]) * b, y, z + Math.cos(q[3]) * b]);
    }
  }
  if (U && U.uFl) {
    const F = U.uFl.value,
      C = U.uFc.value;
    if (r.diya) F[0].set(r.diya[0], r.diya[1] + 0.03, r.diya[2], H.diya ? 0.034 * (1 + 0.12 * Math.sin(t * 9.3)) : 0);
    if (H.gas && F0) {
      F[1].set(F0[0], F0[1] + 0.05, F0[2] + 0.1, 0.05);
      C[1].setRGB(0.35, 0.5, 1);
    } else if (r.tv && H.tv) {
      const q = Math.floor(t * 1.7),
        n = 0.75 + 0.25 * Math.sin(q * 5.1) + 0.1 * Math.sin(t * 13),
        v = r.tvq;
      F[1].set(v[0] + Math.sin(v[3]) * 0.5, v[1], v[2] + Math.cos(v[3]) * 0.5, 0.2 * n);
      C[1].setRGB(0.55 + 0.2 * Math.sin(q * 3), 0.65, 1);
    } else F[1].w = 0;
  }
  if (H.tv && r.tv && H.at === 'room' && !H.nap) {
    if ((H.news = (H.news ?? 2) - dt) < 0 && !UI.talking && !PANEL.on) {
      H.news = 9 + rng() * 6;
      const q = tvLine();
      UI.say(q[0], q[1], 4.6);
    }
  }
  if (H.diya && Math.abs(((DAY.h - H.dh + 36) % 24) - 12) > 2.5) H.diya = 0;
}
/* what is on. The news knows him better than he thinks */
const TVSAY = [
  ['Television', 'Cricket: three needed from two balls, and the light is fading.'],
  ['Television', 'Our serial: she has not told him that the twin is a triplet.'],
  ['Television', 'Weather: sun, then rain, then sun, then your umbrella is on the train.'],
  ['Television', 'And now a song in the hills. Nobody has asked who holds the loudspeaker.'],
  ['Television', 'Advertisement: Sonu Glucose. Because dinner is late.'],
  ['Television', 'Traffic: yes.'],
  ['Television', 'Cooking: today one onion, ninety minutes.'],
  ['Television', 'Lost in Dadar: one left shoe. The owner is standing beside us.'],
];
function tvLine() {
  const N = [],
    S = GAME.stats || {};
  if (typeof RAMP !== 'undefined' && RAMP.best > 6)
    N.push(['News', 'A taxi was seen in the air yesterday. ' + RAMP.best + ' metres, says a banana seller who measured it with bananas.']);
  if (S.fares > 4) N.push(['News', 'One driver has carried ' + S.fares + ' passengers and lost none. The union calls it a trend.']);
  if (typeof CRIC !== 'undefined' && CRIC.best > 8)
    N.push(['News', 'Street cricket: ' + CRIC.best + ' in six balls. The window has been paid for.']);
  if (S.turfs > 1) N.push(['News', S.turfs + ' neighbourhoods report quiet nights. Even the dogs are surprised.']);
  if (typeof tiffN === 'function' && tiffN() > 3)
    N.push(['News', 'Lost brass tiffins keep coming home: ' + tiffN() + ' so far. The smell remains.']);
  if (WANTED.stars > 0) N.push(['News', 'Police look for a man. He is described as "that one". Viewers are asked to look less guilty.']);
  if (homeMine(HOMEL[1] || {})) N.push(['News', 'Property: a driver has bought a flat by the sea. He parks where he always parked.']);
  return N.length && rng() < 0.5 ? N[Math.floor(rng() * N.length)] : TVSAY[Math.floor(rng() * TVSAY.length)];
}
function homeWelcome(h) {
  const H = HOME;
  if (h.k === 'chawl' && !LIFE.seen.home) {
    LIFE.seen.home = 1;
    UI.banner('घर', 'One room and a half, and everybody’s things in it');
    saveSoon();
  }
  if (homeLit() && !H.lamp && !H.dark) {
    H.lamp = 1;
    SND.ui(0);
  }
}
/* ---------- a hand-made camera for sleeping, sitting and choosing colours: a point and a look, in the measures of the room ---------- */
const homePt = (h, x, y, z) => {
  const [a, b] = homeAt(h, x + h.u0, z);
  return [a, h.y0 + y, b];
};
/* where one lies, sits, stands and looks from, in each of the homes: x to the right, z negative inside; angles seen from the street wall */
const HPL = {
  chawl: {
    lie: [-3.44, 0.645, -1.99, 0],
    nap: [[-1.72, 1.72, -0.72], [-3.3, 0.8, -2.5], 58],
    wake: [-2.4, -2.75, -2.6, -0.4],
    wide: [[-1.02, 1.74, -0.5], [1.7, 1.0, -3.2], 72],
    table: { s: [1.84, -2.38, PI / 2 + 0.06, 0.448], v: [[0.35, 1.48, -1.55], [2.35, 0.86, -2.55], 48], up: [1.32, -2.62, -0.4, -2.2] },
    cot: { s: [-3.12, -2.72, PI / 2, 0.56], v: [[-1.7, 1.42, -1.2], [-3.2, 0.88, -2.7], 54], up: [-2.46, -2.7, -1.6, -3.2] },
    stove: { st: [0.62, -6.24, 0.62, -7], pot: [0.51, 1.16, -6.91], aim: [0.55, -6.91], v: [[2.05, 1.6, -5.35], [0.58, 1.04, -6.75], 48] },
    wash: { st: [-3.02, -5.52, -3.06, -7], aim: [-3.06, -6.9], drip: [-3.06, 0.84, -7.03], out: [-2.6, -5.35, 0, -5.2] },
    guest: {
      me: [1.84, -2.86, PI / 2 - 0.1, 0.448],
      him: [3.18, -2.62, -PI / 2, 0.47],
      v: [[1.3, 1.52, -1.3], [2.62, 0.92, -2.85], 54],
      up: 'table',
    },
  },
  flat: {
    lie: [-1.22, 0.72, -4.05, PI / 2],
    nap: [[1.55, 1.75, -1.35], [-2.1, 0.85, -4.0], 54],
    wake: [-0.55, -3.05, -0.2, 0],
    wide: [[2.6, 1.9, -0.6], [-1.2, 1.0, -3.8], 72],
    table: { s: [-1.8, -1.12, 0, 0.46], v: [[0.1, 1.45, -2.35], [-1.75, 1.0, -0.75], 50], up: [-1.15, -1.45, -0.6, -0.2] },
    cot: { s: [2.42, -1.62, -PI / 2, 0.46], v: [[-0.35, 1.45, -0.55], [2.1, 0.85, -1.75], 54], up: [1.45, -2.45, 0.2, -0.6] },
    stove: { st: [2.08, -3.62, 3, -3.62], pot: [2.72, 1.0, -3.42], aim: [2.72, -3.62], v: [[0.75, 1.6, -2.55], [2.6, 1.0, -3.65], 48] },
    guest: {
      me: [2.42, -1.22, -PI / 2 - 0.25, 0.46],
      him: [2.42, -2.08, -PI / 2 + 0.3, 0.46],
      v: [[-0.55, 1.45, -0.75], [2.2, 0.88, -1.72], 52],
      up: 'cot',
    },
  },
};
{
  const uc = updateCamera,
    indoor = dt => {
      if (typeof WALK !== 'undefined' || !homeRoomNow()) {
        uc(dt);
        return;
      }
      const z = CAM.zoom;
      CAM.zoom = z * 0.6;
      HOME.cam = 1;
      try {
        uc(dt);
      } finally {
        HOME.cam = 0;
        CAM.zoom = z;
      }
    };
  updateCamera = function (dt) {
    const v = HOME.view;
    if (!v || PANEL.on || (!HOME.at && !v.free)) {
      if (v && !HOME.at && !v.free) HOME.view = null;
      indoor(dt);
      return;
    }
    v.t = Math.min(1, (v.t || 0) + dt / (v.d || 0.9));
    const k = smooth(0, 1, v.t);
    if (!v.p0) {
      v.p0 = camera.position.toArray();
      camera.getWorldDirection(_v1);
      v.l0 = [v.p0[0] + _v1.x * 3, v.p0[1] + _v1.y * 3, v.p0[2] + _v1.z * 3];
      v.f0 = camera.fov;
      if (v.cut) v.t = 1;
    }
    const q = v.t >= 1 ? 1 : k;
    MOUSE.dx = MOUSE.dy = 0;
    const s = Math.sin(GU.uTime.value * 0.23) * 0.03;
    camera.position.set(lerp(v.p0[0], v.p[0], q) + s, lerp(v.p0[1], v.p[1], q), lerp(v.p0[2], v.p[2], q));
    camera.lookAt(lerp(v.l0[0], v.l[0], q), lerp(v.l0[1], v.l[1], q), lerp(v.l0[2], v.l[2], q));
    camera.fov = lerp(v.f0, v.f, q);
    camera.updateProjectionMatrix();
    CAM.snap = true;
  };
}
/* people are lit by the street's light, which does not come into rooms: indoors the car's headlamp, idle while he walks, hangs under the ceiling and lights them. It works in the shops as well */
{
  const hs = headStep;
  let on = 0,
    soft = 0;
  headStep = function () {
    if (on && headSpot) {
      on = 0;
      headSpot.angle = 0.52;
      headSpot.penumbra = 0.8;
      headSpot.distance = 70;
      headSpot.color.set(0xffe6c2);
    }
    if (soft) {
      soft = 0;
      GU.uFillC.value.copy(TODCUR.fill);
    }
    hs();
    const r = typeof WALK !== 'undefined' ? WALK.now : homeRoomNow();
    if (!r || !r.lamps || (PL.on && r.lampK === undefined) || (typeof CINE !== 'undefined' && CINE.on)) return;
    const own = r.k === 'home',
      k = r.lampK !== undefined ? (r.lampK > 0.5 ? 1 : 0) : own && r === (HOME.near && HOME.near.rm) ? (HOME.tb > 0.85 ? 1 : 0) : 1,
      L = r.lamps.filter(q => q && q[3]);
    /* the glow of the walls on faces and clothes. From quality 1 the light probe brings most of it, below that this is all there is */ if (
      TODCUR.fill
    ) {
      const f = (PROBE.rt ? 0.17 : 0.48) * (typeof RM !== 'undefined' && RM.u ? RM.u.uIn.value : 1) * (r.li || 1) * (k && L.length ? 1 : 0),
        d = own && HOME.diya ? 0.1 : 0,
        t = own && HOME.tv ? 0.06 : 0,
        c = r.lc || [1, 0.95, 0.85];
      if (f + d + t > 0) {
        soft = 1;
        const q = GU.uFillC.value.copy(TODCUR.fill);
        q.r += c[0] * f + d + t * 0.6;
        q.g += c[1] * f + d * 0.6 + t * 0.75;
        q.b += c[2] * f + d * 0.25 + t;
      }
    }
    if (!k || !L.length || PL.on || !headSpot || !headSpot.visible || PANEL.on || LIFE.torch || GAME.fade) return;
    let b = L[0];
    if (L[1]) {
      const f = q => {
        const a = r.x + q[0] * r.c + q[2] * r.s - PL.x,
          c = r.z - q[0] * r.s + q[2] * r.c - PL.z,
          d = r.y + q[1] - PL.y;
        return a * a + c * c + (d < 0 || d > 3.4 ? 99 : 0);
      };
      if (f(L[1]) < f(b)) b = L[1];
    }
    on = 1;
    const x = b[0] * 0.55,
      z = b[2] * 0.55 - r.d * 0.22;
    headSpot.position.set(r.x + x * r.c + z * r.s, Math.max(r.y + b[1], PL.y + 2.1), r.z - x * r.s + z * r.c);
    headSpot.target.position.set(PL.x, PL.y + 0.7, PL.z);
    headSpot.target.updateMatrixWorld();
    headSpot.angle = 1.25;
    headSpot.penumbra = 1;
    headSpot.distance = 8;
    headSpot.color.setRGB(r.lc[0], r.lc[1], r.lc[2]);
    headSpot.intensity = (TODCUR.sunI > 1 ? 1.1 : 2.1) * (r.li || 1);
  };
}
/* panels opened at home look at him from inside the room */
const homeCam = () => camAt(PL.x, PL.y + 1.12, PL.z, PL.yaw + 0.45, 1.7, 0.1, 0.3, 50),
  homeWide = () => {
    const h = HOME.near,
      q = h && HPL[h.k].wide;
    return q ? { p: homePt(h, ...q[0]), l: homePt(h, ...q[1]), f: q[2] } : homeCam();
  };
const homePanel = o => openPanel(Object.assign({ back: 'Back', verb: 'Do it', noItem: 1, cam: homeCam, light: 0.4 }, o));
/* stand him somewhere in the room, facing x, z */
function homePlace(h, x, z, tx, tz) {
  const [a, b] = homeAt(h, x + h.u0, z),
    [c, d] = homeAt(h, tx + h.u0, tz);
  PL.x = a;
  PL.z = b;
  PL.y = h.y0;
  PL.yaw = Math.atan2(c - a, d - b);
  PL.vx = PL.vz = PL.vy = PL.sp = 0;
  PL.air = false;
  PL.yv = null;
  syncPerson();
}
const roomYaw = (h, a) => wrapA(h.yaw + a);
/* ---------- the cot ---------- */
if (typeof POSES !== 'undefined' && typeof mkMove === 'function') {
  const M = mkMove([[0, { bd: 0, hp: 0.1, hk: 0.2, L: [0.1, 1.13, 0.17], R: [-0.22, 1.6, -0.12], la: 0, ra: 0 }]], {
    base: Object.assign({}, FREE, legsOff, { Lp: [0.9, -0.2, -0.1], Rp: [-1, 0.3, -0.1] }),
  });
  POSES.lie = {
    feet: 0,
    bl: 0.01,
    rel: 0.01,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(M, 0, V);
      V[PN.L + 2] += 0.012 * Math.sin(c.t * 1.3);
    },
  };
  /* at the stove: the left hand holds the pot, the right one stirs */ const S = mkMove(
    [[0, { bd: 0.14, hp: 0.32, hk: 0.6, L: [0.2, 1.06, 0.4], R: [-0.12, 1.1, 0.42], gl: 0.6, gr: 0.7 }]],
    { base: Object.assign({}, FREE, legsOff, { Lp: [0.8, -0.8, -0.4], Rp: [-0.8, -0.8, -0.4] }) },
  );
  POSES.stir = {
    feet: 2,
    bl: 0.25,
    rel: 0.25,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(S, 0, V);
      const a = c.t * 5.2;
      V[PN.R] += 0.055 * Math.cos(a);
      V[PN.R + 2] += 0.04 * Math.sin(a);
      V[PN.tw] = 0.05 * Math.sin(a);
    },
  };
  /* water in both hands, up to the face, and down again */ const A = mkMove(
    [
      [0, { bd: 0.2, hp: 0.15, L: [0.1, 1.02, 0.42], R: [-0.1, 1.02, 0.42] }],
      [0.55, { bd: 0.46, L: [0.07, 0.92, 0.46], R: [-0.07, 0.92, 0.46] }],
      [1.05, { bd: 0.5, hp: 0.55, L: [0.065, 1.4, 0.22], R: [-0.065, 1.4, 0.22] }],
      [1.45, { L: [0.06, 1.46, 0.21], R: [-0.06, 1.44, 0.21] }],
      [2.1, { bd: 0.24, hp: 0.1, L: [0.12, 1.05, 0.36], R: [-0.12, 1.05, 0.36] }],
    ],
    { base: Object.assign({}, FREE, legsOff, { Lp: [0.9, -0.6, -0.2], Rp: [-0.9, -0.6, -0.2] }) },
  );
  POSES.wash = {
    feet: 2,
    bl: 0.2,
    rel: 0.3,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(A, c.at % 2.1, V);
    },
  };
  /* the right hand goes out to a switch, a wick, a knob */ const T = mkMove(
    [
      [0, { L: [0.24, 0.92, 0.06], R: [-0.22, 1.0, 0.14], wL: 0 }],
      [0.32, { R: [-0.1, 1.36, 0.5], bd: 0.1 }],
      [0.55, { R: [-0.1, 1.33, 0.5] }],
      [0.95, { R: [-0.22, 0.98, 0.12], bd: 0 }],
    ],
    { base: Object.assign({}, FREE, legsOff, { Rp: [-0.8, -0.7, -0.4], hk: 0.2 }) },
  );
  POSES.touch = {
    feet: 2,
    bl: 0.1,
    rel: 0.2,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(T, c.at, V);
    },
  };
}
const poseOr = (k, alt) => (typeof POSES !== 'undefined' && POSES[k] ? k : alt);
/* a short thing done with the hands: he turns to it, does it, and is free again */
function homeDo(st, secs, spot, mid, at) {
  const H = HOME,
    h = H.near;
  if (H.job || H.nap || H.seat || LIFE.pose) return;
  const y = spot ? Math.atan2(homeAt(h, spot[0] + h.u0, spot[1])[0] - PL.x, homeAt(h, spot[0] + h.u0, spot[1])[1] - PL.z) : PL.yaw;
  PL.person.at = 0;
  LIFE.pose = { st: poseOr(st, 'idle'), p: [PL.x, PL.y, PL.z, PL.yaw] };
  H.job = {
    t: 0,
    m: 0,
    step(j, dt) {
      if (LIFE.pose && LIFE.pose.p) LIFE.pose.p[3] = dampA(LIFE.pose.p[3], y, 12, dt);
      if (!j.m && j.t > (at ?? secs * 0.5)) {
        j.m = 1;
        mid && mid();
      }
      if (j.t > secs) {
        H.job = null;
        LIFE.pose = null;
        PL.person.st = 'idle';
        if (j.end) j.end();
      }
    },
  };
  return H.job;
}
function napStart(h, hours, say) {
  const H = HOME;
  if (WANTED.stars > 0) return 'Not with the police behind you. Lose them first.';
  if (GAME.active || SIDE.on) return 'Somebody is counting on you. Sleep later.';
  closePanel();
  const to = hours > 0 ? hours : (31 - DAY.h) % 24 || 24;
  H.view = null;
  mirFade(() => {
    const c = HPL[h.k],
      p = homePt(h, c.lie[0], c.lie[1], c.lie[2]),
      y = roomYaw(h, c.lie[3]);
    PL.x = p[0];
    PL.y = p[1];
    PL.z = p[2];
    const q = (PL.person.rootQ = new THREE.Quaternion());
    q.setFromAxisAngle(_v1.set(0, 1, 0), y).multiply(new THREE.Quaternion().setFromAxisAngle(_v1.set(1, 0, 0), -PI / 2));
    LIFE.pose = { st: poseOr('lie', 'sit'), p: [p[0], p[1], p[2], y] };
    H.nap = { h, t: 0, to, h0: DAY.h, d: window.TESTING ? 0.5 : 5.2, k: 1, lamp: H.lamp };
    H.view = { p: homePt(h, ...c.nap[0]), l: homePt(h, ...c.nap[1]), f: c.nap[2], cut: 1, free: h.own };
    UI.banner('झोप', say);
  });
}
function napStep(h, dt) {
  const H = HOME,
    N = H.nap;
  N.t += dt;
  GAME.lock = 1;
  if (N.end) {
    if (N.t > N.end + 3) {
      H.nap = null;
      H.view = null;
      GAME.lock = 0;
    }
    return;
  }
  const k = smooth(0.5, N.d - 0.6, N.t);
  DAY.h = (N.h0 + N.to * k) % 24;
  if ((N.e = (N.e || 0) + dt) > 0.7) {
    N.e = 0;
    DAY.envT = 7;
  }
  if (N.t < N.d) return;
  N.end = N.t + (window.TESTING ? 0.05 : 0.5);
  mirFade(() => {
    setHour(N.h0 + N.to);
    LIFE.pose = null;
    PL.person.rootQ = null;
    PL.person.st = 'idle';
    H.view = null;
    homePlace(h, ...HPL[h.k].wake);
    CAM.yaw = PL.yaw;
    CAM.pitch = -0.06;
    CAM.snap = true;
    PL.hp = 100;
    PL.st = 100;
    PL.hurt = 0;
    WANTED.heat = 0;
    LIFE.food = Math.max(18, (LIFE.food ?? 80) - N.to * 3);
    if (N.to > 5) {
      H.day++;
      H.chai = 0;
    }
    H.lamp = homeLit() ? 1 : 0;
    H.dark = 0;
    if (typeof SV !== 'undefined') SV.nap = GAME.t;
    HOME.nap = null;
    GAME.lock = 0;
    saveGame();
    UI.toast(
      clockText() +
        '  ·  ' +
        pickL(
          N.to > 5
            ? [
                'The cooker next door has whistled three times. Good morning.',
                'Somebody is singing at the tap. Badly.',
                'The city never stopped, it only waited.',
              ]
            : ['One leg is still asleep.', 'Better. Much better.', 'The heat has gone and left the noise.'],
        ),
    );
  });
}
/* ---------- sitting: any step gets him up again ---------- */
function homeSit(h, x, z, a, top, view, up, o = {}) {
  const H = HOME,
    p = homePt(h, x, 0, z),
    y = roomYaw(h, a);
  LIFE.pose = { st: 'sit', p: [p[0], p[1] + top - 0.46, p[2], y] };
  PL.person.clip = o.clip;
  H.seat = { up, t: 0, h, o };
  H.view = view ? { p: homePt(h, ...view[0]), l: homePt(h, ...view[1]), f: view[2] || 52 } : null;
  SND.step(0.3);
  if (!LIFE.seen.sit) {
    LIFE.seen.sit = 1;
    UI.toast('Move to get up');
  }
}
function sitTick(dt) {
  const H = HOME,
    S = H.seat;
  S.t += dt;
  PL.hp = Math.min(100, PL.hp + dt * 1.2);
  if (!LIFE.pose || LIFE.pose.st !== 'sit') {
    H.seat = null;
    H.view = null;
    return;
  }
  if (!PANEL.on && S.t > 0.4 && !(H.job && H.job.keep) && Math.abs(IN.mx) + Math.abs(IN.my) > 0.35) homeUp();
}
function homeUp() {
  const H = HOME,
    S = H.seat;
  if (!S) return;
  H.seat = null;
  H.view = null;
  LIFE.pose = null;
  PL.person.clip = undefined;
  PL.person.st = 'idle';
  if (S.at) {
    PL.x = S.at[0];
    PL.z = S.at[1];
    PL.y = S.at[2];
  } else homePlace(S.h, S.up[0], S.up[1], S.up[2] ?? S.up[0], S.up[3] ?? S.up[1] - 1);
  PL.yv = null;
  CAM.yaw = PL.yaw;
  CAM.snap = true;
  syncPerson();
  if (S.o.off) S.o.off();
}
const homeSeat = (h, k) => {
    const q = HPL[h.k][k];
    homeSit(h, ...q.s, q.v, q.up);
  },
  HSIT = { table: h => homeSeat(h, 'table'), cot: h => homeSeat(h, 'cot') };
/* ---------- cooking ---------- */
const HCOOK = [
  { k: 'chai', n: 'Cutting chai', p: 4, s: 'Ginger, two sugars, one flame', t: 5, hp: 10, st: 60, f: 8 },
  { k: 'misal', n: 'Misal, extra hot', p: 18, s: 'Sprouts, farsan, courage', t: 7, hp: 35, st: 50, f: 45 },
  { k: 'dosa', n: 'Dosa, first try', p: 14, s: 'The first one belongs to the pan', t: 7, hp: 30, st: 50, f: 40 },
  { k: 'thali', n: 'Dal, rice, two chapatis', p: 26, s: 'The cooker whistles, the neighbours look up', t: 9, hp: 60, st: 100, f: 80 },
];
function homeCook(h, c, two) {
  const H = HOME;
  H.gas = 1;
  SND.clank && SND.clank(0.12);
  const w0 = HPL[h.k].stove;
  homePlace(h, ...w0.st);
  const j = homeDo('stir', window.TESTING ? 0.6 : c.t, w0.aim);
  if (!j) {
    H.gas = 0;
    return;
  }
  const st = j.step;
  let q = 0,
    w = 0;
  j.step = (o, dt) => {
    if ((q -= dt) < 0) {
      q = 0.16;
      const p = homePt(h, ...w0.pot);
      burst('steam', p[0], p[1], p[2], 1);
    }
    if (c.k === 'thali' && w < 3 && o.t > 2.4 + w * 1.7) {
      w++;
      pipeUp();
    }
    st(o, dt);
  };
  H.view = { p: homePt(h, ...w0.v[0]), l: homePt(h, ...w0.v[1]), f: w0.v[2] };
  j.end = () => {
    H.gas = 0;
    H.view = null;
    if (two) {
      chaiTwo(h);
      return;
    }
    HSIT.table(h);
    feed(0, 0);
    eatNow(c.k);
    if (LIFE.eat)
      LIFE.eat.fin = () => {
        feed(c.hp, c.st);
        LIFE.food = Math.min(100, (LIFE.food ?? 80) + c.f);
        saveSoon();
      };
    else {
      feed(c.hp, c.st);
      LIFE.food = Math.min(100, (LIFE.food ?? 80) + c.f);
    }
  };
}
/* the cooker: steam with a voice */
function pipeUp() {
  const A = TUNES.C;
  if (!A) return;
  const t = A.currentTime,
    L = 0.8,
    b = A.createBuffer(1, Math.ceil(A.sampleRate * L), A.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = A.createBufferSource(),
    f = A.createBiquadFilter(),
    g = A.createGain(),
    o = A.createOscillator(),
    og = A.createGain();
  s.buffer = b;
  f.type = 'bandpass';
  f.frequency.setValueAtTime(1900, t);
  f.frequency.linearRampToValueAtTime(2700, t + 0.2);
  f.Q.value = 6;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.14, t + 0.1);
  g.gain.exponentialRampToValueAtTime(0.001, t + L);
  o.frequency.setValueAtTime(1850, t);
  o.frequency.linearRampToValueAtTime(2350, t + 0.18);
  og.gain.setValueAtTime(0, t);
  og.gain.linearRampToValueAtTime(0.018, t + 0.1);
  og.gain.exponentialRampToValueAtTime(0.0005, t + L);
  s.connect(f);
  f.connect(g);
  g.connect(TUNES.out);
  o.connect(og);
  og.connect(TUNES.out);
  s.start(t);
  s.stop(t + L);
  o.start(t);
  o.stop(t + L);
}
/* ---------- the neighbours: at their doors in the morning and the evening. They stand on the gallery, one storey above everybody else ---------- */
const NBR = [
  {
    n: 'Joshi Kaku',
    at: [4.98, 0.42, -0.35],
    sd: 4711,
    o: { role: 'aaji' },
    h: [
      [6.4, 9.6],
      [16.6, 21.6],
    ],
    L: [
      'Arjun! Eaten? You look like a bus ticket.',
      'Your mother’s milk is paid, I checked. Somebody has to.',
      'Water comes at six. At five past six it is a memory.',
      'That horn of yours, I know it from the main road.',
      'Marry somebody who can fix the tube light.',
    ],
  },
  {
    n: 'Master Tambe',
    at: [7.65, 0.46, 0.3],
    sd: 1978,
    o: { role: 'ajoba' },
    h: [
      [6.8, 10.5],
      [17.2, 20.8],
    ],
    L: [
      'Forty years of mathematics, and nobody can add up this building’s water.',
      'Good evening. Your shirt has one button too few.',
      'I read that taxis will be blue. I have written a letter.',
      'You were my worst pupil. You are now my best taxi.',
      'Did you hear the train? Four minutes late. Standards.',
    ],
  },
];
function nbrBrain(p, dt) {
  const q = p.nbr,
    d = hyp(PL.x - p.x, PL.z - p.z),
    hi = Math.abs(PL.y - p.y) < 1.5;
  p.y = q.y;
  p.sp = 0;
  p.onWalk = true;
  if (p.st === 'down') {
    pedAI(p, dt);
    return;
  }
  p.tm = Math.max(0, (p.tm || 0) - dt);
  p.st = p.tm > 0 ? 'talk' : 'idle';
  const y = hi && d < 4 ? Math.atan2(PL.x - p.x, PL.z - p.z) : q.y0;
  p.yaw = dampA(p.yaw, y, 3, dt);
  if (hi && d < 2.1 && !(q.t > GAME.t) && !UI.talking && !PANEL.on && !HOME.nap && !GAME.fade) {
    q.t = GAME.t + 95;
    p.tm = 3;
    q.i = ((q.i ?? Math.floor(rng() * q.L.length)) + 1) % q.L.length;
    UI.say(q.n, q.L[q.i], 3.4);
  }
}
function nbrStep(h) {
  for (const q of NBR) {
    const p = q.p,
      ok = (h.open && !(WX.rain > 0.75) && q.h.some(([a, b]) => DAY.h > a && DAY.h < b)) || q.stay;
    if (p && (p.gone || !PEDS.includes(p))) q.p = null;
    else if (p && !ok && !q.in) {
      const [x, z] = homeAt(h, q.at[0], q.at[1]);
      if (hyp(camera.position.x - x, camera.position.z - z) > 9 || HOME.nap) {
        p.gone = true;
        q.p = null;
      }
    } else if (!p && ok) {
      const [x, z] = homeAt(h, q.at[0], q.at[1]);
      q.y0 = roomYaw(h, q.at[2]);
      const e = (q.p = extra(x, z, q.y0, Object.assign({ stay: 1 }, q.o)));
      /* the same two people every day */ e.o = ROLE[q.o.role](RNG(q.sd));
      e.o.ty0 = e.o.ty;
      e.o.hold = e.o.umb = e.o.bag = e.o.prop = null;
      e.o.phone = 0;
      e.y = q.y = h.gy;
      e.fixed = 1;
      e.nbr = q;
      e.brain = nbrBrain;
      e.name = q.n;
    }
  }
}
let nbT = 0;
HOOK.sim.push(dt => {
  if ((nbT -= dt) > 0) return;
  nbT = 0.7;
  const h = HOME.near;
  if (h && h.k === 'chawl') nbrStep(h);
  else
    for (const q of NBR)
      if (q.p) {
        q.p.gone = true;
        q.p = null;
      }
});
/* tea for two: she comes over, or she has a reason not to */
function chaiAsk(h) {
  const H = HOME,
    q = NBR[0];
  if (H.chai >= 1) return 'Twice a day is a habit, thrice is a loan. Tomorrow.';
  if (!q.p)
    return DAY.h > 21 || DAY.h < 6.4
      ? 'Her door is shut and the light is out. Tomorrow.'
      : 'Nobody at her door. Morning and evening are better.';
  if (WANTED.stars > 0) return 'She has seen the police jeep. She is very busy just now.';
  closePanel();
  homeCook(h, HCOOK[0], true);
}
/* two people, two glasses, a few sentences; whoever gets up ends it */
function teaWith(h, p, T, done) {
  const H = HOME,
    c = HPL[h.k],
    q = c.guest,
    s = homePt(h, q.him[0], 0, q.him[1]),
    y = roomYaw(h, q.him[2]),
    top = h.y0 + q.him[3] - 0.46;
  homeSit(h, ...q.me, q.v, c[q.up].up);
  p.x = s[0];
  p.z = s[2];
  p.y = top;
  p.yaw = y;
  p.fixed = 1;
  p.o.hold = p.o.umb = p.o.bag = null;
  p.brain = e => {
    e.x = s[0];
    e.z = s[2];
    e.y = top;
    e.sp = 0;
    e.st = 'sit';
    e.yaw = y;
    e.onWalk = true;
  };
  H.view.cut = 1;
  eatNow('chai');
  let i = -1,
    t = 0,
    over = 0;
  H.seat.o.off = () => {
    if (over) return;
    over = 1;
    H.job = null;
    if (LIFE.eat) eatEnd(LIFE.eat, true);
    done();
  };
  H.job = {
    t: 0,
    step(j, dt) {
      if ((t -= dt) > 0) return;
      if (++i >= T.length) {
        H.job = null;
        mirFade(homeUp);
        return;
      }
      t = window.TESTING ? 0.2 : Math.max(2.8, T[i][1].length * 0.062);
      UI.say(T[i][0], T[i][1], t - 0.1);
    },
  };
}
function chaiTwo(h) {
  const H = HOME,
    q = NBR[0],
    p = q.p;
  if (!p) {
    HSIT.table(h);
    return;
  }
  H.chai = 1;
  mirFade(() => {
    q.in = 1;
    teaWith(
      h,
      p,
      [
        ['Joshi Kaku', 'Less sugar next time. I said that last time also.'],
        ['Arjun', 'Kaku, last time you had three cups.'],
        ['Joshi Kaku', 'Research. Five years I kept your mother company. Somebody has to check the tea also.'],
        ['Arjun', 'And? What did she say about me?'],
        ['Joshi Kaku', 'That you work, you eat, and one day you would telephone. Two of those were true.'],
      ],
      () => {
        q.in = 0;
        const e = q.p;
        if (e) {
          const [x, z] = homeAt(h, q.at[0], q.at[1]);
          e.x = x;
          e.z = z;
          e.y = q.y;
          e.st = 'idle';
          e.brain = nbrBrain;
          q.t = GAME.t + 60;
        }
        respect(1);
        saveSoon();
      },
    );
  });
}
/* friends come when they have time, or say no, and go again. f: who thanks him the way a present would (18f) */
const GUESTS = {
  kaka: {
    n: 'Rustom',
    f: 'kaka',
    cast: 'rustom',
    h: [17.4, 21],
    no: 'And who shuts the bays, dikra? After half past five.',
    sorry: 'Not today. My knees have seen your stairs and said no.',
    yes: 'Tea that I do not have to make? I am already walking.',
    gone: 'I knocked. Your radio answered. Next time stay for your own tea, dikra.',
    L: [
      ['Rustom', 'Thirty years I have looked at this floor from below. So this is the upper side.'],
      ['Arjun', 'And the tea? Say it.'],
      ['Rustom', 'The ginger is shy. But the glass is clean, that is more than my first customer got.'],
      ['Arjun', 'How is the compressor?'],
      ['Rustom', 'It knocks. So do my knees. Nobody has a belt for those.'],
    ],
  },
  tai: {
    n: 'Sunanda Tai',
    f: 'sunanda',
    h: [18.4, 21.6],
    no: 'Meetings until half past six. The union eats my evenings.',
    sorry: 'Tonight I must shout at the transport office. Keep a biscuit for me.',
    yes: 'One cup, twenty minutes, no politics before the biscuits.',
    gone: 'I climbed your stairs for a closed door. I have noted it in the minutes.',
    L: [
      ['Sunanda Tai', 'One chair, one cot, and a view of the whole lane. A minister has less.'],
      ['Arjun', 'A minister has a lift, Tai.'],
      ['Sunanda Tai', 'Which is why he never meets anybody. Listen: the drivers speak well of you.'],
      ['Arjun', 'Which drivers?'],
      ['Sunanda Tai', 'The two who can keep a secret. By tomorrow all of them will.'],
    ],
    F: [
      ['Sunanda Tai', 'A sofa. The union has existed for forty years and has no sofa.'],
      ['Arjun', 'It came with the flat, Tai. So did the sea.'],
      ['Sunanda Tai', 'Then the next meeting is here. Forty drivers, one lift. Buy more glasses.'],
    ],
  },
  meera: {
    n: 'Meera',
    f: 'meera',
    h: [17.8, 22.5],
    no: 'Deadline at half past five. After that I am a person again.',
    sorry: 'The printer is down and the editor is up. Another day.',
    yes: 'I bring the gossip, you bring the tea.',
    gone: 'I waited nine minutes on your gallery. I now know everything about your neighbours.',
    L: [
      ['Meera', 'Do not worry, I left the notebook at the office.'],
      ['Arjun', 'And the pen behind your ear?'],
      ['Meera', 'Jewellery. Did you know your building is older than the paper I write for?'],
      ['Arjun', 'It feels like it when the water comes.'],
      ['Meera', 'I will write that. No names. Everybody will know.'],
    ],
  },
  salim: {
    n: 'Salim',
    h: [16, 20.4],
    no: 'I am under a lorry till four. Somebody has to be.',
    sorry: 'My hands are black to the elbow. Your cups would never forgive me.',
    yes: 'Coming. Do you have the biscuits with the holes?',
    gone: 'I came, I knocked, I mended your door hinge. You are welcome.',
    L: [
      ['Salim', 'Your fan wobbles.'],
      ['Arjun', 'It has always wobbled.'],
      ['Salim', 'So does the taxi, and there you call me. Left blade, one coin, a bit of tape.'],
      ['Arjun', 'Drink your tea first.'],
      ['Salim', 'I am drinking. I can listen to a fan and drink at the same time.'],
    ],
    F: [
      ['Salim', 'This fan does not wobble. Whose flat is this really?'],
      ['Arjun', 'Mine. Look, the receipt.'],
      ['Salim', 'The balcony door squeaks. Good. I was beginning to feel useless.'],
    ],
  },
};
function guestAsk(h, k) {
  const G = GUESTS[k],
    H = HOME;
  if (H.met[k] === H.day) return G.n + ' was here today. Sleep once, then ask again.';
  if (H.guest) return 'One guest at a time. There is one good cup.';
  if (WANTED.stars > 0) return 'Nobody comes up while a police jeep stands below.';
  if (DAY.h < G.h[0] || DAY.h > G.h[1]) return G.n + ': ' + G.no;
  if (hash(H.day * 7.3 + G.n.length * 13.1 + Math.floor(GAME.t / 300)) < 0.18 && !window.TESTING) return G.n + ': ' + G.sorry;
  H.guest = { k, t: window.TESTING ? 1 : 12 + rng() * 14, out: 0, here: 0 };
  return G.n + ': ' + G.yes;
}
function guestPanel(h) {
  homePanel({
    title: 'Ask somebody over',
    dev: 'चहाला बोलवा',
    verb: 'Ask',
    up: () => tablePanel(h),
    foot: 'They come for the tea. They stay for the window.',
    rows: () =>
      Object.keys(GUESTS).map(k => {
        const G = GUESTS[k],
          from = hhmm(Math.ceil(G.h[0] * 2) / 2),
          till = hhmm(Math.floor(G.h[1] * 2) / 2);
        return homeRow(G.n, HOME.met[k] === HOME.day ? 'Has been here today' : 'Has time between ' + from + ' and ' + till, 'chai', () =>
          guestAsk(h, k),
        );
      }),
  });
}
function guestIn(h) {
  const g = HOME.guest,
    G = g && GUESTS[g.k];
  if (!g || !g.here) return;
  SND.door();
  mirFade(() => {
    const s = homePt(h, 0, 0, -2),
      p =
        typeof CAST !== 'undefined' && CAST.make
          ? CAST.make(G.cast && CAST[G.cast] ? G.cast : g.k, s[0], s[2], h.yaw)
          : extra(s[0], s[2], h.yaw, { stay: 1 });
    p.keep = p.hold = true;
    p.hp = 1e4;
    if (!PEDS.includes(p)) PEDS.push(p);
    g.p = p;
    teaWith(h, p, (h.k === 'flat' && G.F) || G.L, () => {
      p.gone = true;
      p.keep = p.hold = false;
      HOME.guest = null;
      HOME.met[g.k] = HOME.day;
      SND.door();
      respect(1);
      const F = FRIENDS[G.f];
      if (F) F.do(120);
      UI.toast(G.n + ' has gone. The room is quieter and a little bigger');
      saveSoon();
    });
  });
}
HOOK.sim.push(dt => {
  const g = HOME.guest;
  if (!g || g.p) return;
  const G = GUESTS[g.k];
  if (HOME.at !== 'room') {
    if (MIR.on) return;
    if ((g.out += dt) > 30) {
      HOME.guest = null;
      if (g.t < 8) sendMail(G.n, G.gone);
    }
    return;
  }
  if (HOME.nap || PANEL.on) return;
  g.t -= dt;
  if (g.t < 0 && !g.here) {
    g.here = 1;
    SND.thud(0.3);
    setTimeout(() => SND.thud(0.3), 260);
    UI.toast('A knock at the door. ' + G.n);
  }
  if (g.t < -70) {
    HOME.guest = null;
    sendMail(G.n, G.gone);
  }
});
/* ---------- the panels of the room ---------- */
const homeRow = (n, s, pic, buy, x) => Object.assign({ n, s, pic, p: null, show: false, buy }, x);
function cotPanel(h) {
  const ch = h.k === 'chawl';
  homePanel({
    title: ch ? 'The cot' : 'The bed',
    dev: ch ? 'खाट' : 'पलंग',
    foot: ch ? 'The fan has two speeds: off, and helicopter.' : 'One hears the sea here, and somebody else’s horn.',
    rows: () => [
      homeRow('Sleep till morning', 'Up at seven. Health and stamina full, everything saved', 'clock', () =>
        napStart(h, 0, 'The fan turns, the city does not'),
      ),
      DAY.h > 6 && DAY.h < 16.5
        ? homeRow('Rest until evening', 'Up at six, when the light is good', 'clock', () =>
            napStart(h, 18 - DAY.h, 'One arm over the eyes, till the heat is gone'),
          )
        : homeRow('Two hours', 'Shoes off, eyes shut', 'clock', () => napStart(h, 2, 'Two hours. The neighbour’s radio agrees')),
      homeRow('Sit down', HOME.near && HOME.near.rm.tv ? 'With a view of the television' : 'Just for a minute', 'it_stool', () => {
        closePanel();
        HSIT.cot(h);
      }),
      homeRow(ch ? 'The trunk underneath' : 'The chest at its foot', 'Keep things you do not want to carry', 'it_crate', () => {
        setTimeout(() => homeBox(h), 0);
      }),
    ],
  });
}
function homeBox(h) {
  const B = (HOME.box[h.k] = HOME.box[h.k] || {}),
    n = o => Object.values(o).reduce((a, b) => a + b, 0),
    mv = (k, out) => {
      const A = out ? B : LIFE.bag,
        T = out ? LIFE.bag : B;
      if (!(A[k] > 0)) return 'That is gone.';
      if (out ? !bagAdd(k) : n(B) >= h.box) return out ? 'No room in the bag.' : 'The trunk is full.';
      if (!out) T[k] = (T[k] || 0) + 1;
      if (--A[k] <= 0) delete A[k];
      saveSoon();
      SND.step(0.4);
      return undefined;
    },
    L = (o, out) => {
      const q = Object.keys(o)
        .filter(k => BAGIT[k] && o[k] > 0)
        .map(k =>
          homeRow(BAGIT[k].n + (o[k] > 1 ? '  ×' + o[k] : ''), out ? 'Take one' : 'Put one in', BAGIT[k].w, () => mv(k, out), {
            show: true,
          }),
        );
      return q.length ? q : [homeRow('Empty', out ? 'A moth, and one sock' : 'Nothing in the bag', 'paper', () => false)];
    };
  homePanel({
    title: h.k === 'chawl' ? 'The trunk' : 'The chest',
    dev: 'पेटी',
    tabs: [
      { n: 'In the trunk', rows: () => L(B, 1) },
      { n: 'In the bag', rows: () => L(LIFE.bag, 0) },
    ],
    verb: 'Move',
    up: () => cotPanel(h),
    foot: 'Holds ' + h.box + ' things. Mothballs included.',
    noItem: 0,
  });
}
function tablePanel(h) {
  const ch = h.k === 'chawl';
  homePanel({
    title: ch ? 'The table' : 'The desk',
    dev: 'टेबल',
    foot: ch ? 'One leg is shorter. The newspaper under it is from 1994.' : 'The telephone works. Nobody knows the number.',
    rows: () => [
      homeRow('Sit down', 'Tea stains, and the noise of the lane', 'it_stool', () => {
        closePanel();
        HSIT.table(h);
      }),
      homeRow('Diary', 'What is found, flown, won and still open', 'diary', () => {
        setTimeout(() => homeDiary(h), 0);
      }),
      homeRow(
        'Ask somebody over',
        HOME.guest ? GUESTS[HOME.guest.k].n + ' is on the way' : 'Tea is better with an argument',
        'chai',
        () => {
          setTimeout(() => guestPanel(h), 0);
        },
      ),
      homeRow(HOME.rad ? 'Radio: next station' : 'Radio', HOME.rad ? 'Playing' : 'Two stations and a lot of sea', 'radio', () => {
        const n = SND.radio();
        HOME.rad = SND.radioOn && !SND.radioOn() ? 0 : 1;
        return HOME.rad ? String(n) : 'Click. Now one hears the neighbours.';
      }),
      !ch
        ? null
        : homeRow('Paint and furniture', 'Walls, covers, a television. Paid once, kept for good', 'paint', () => {
            setTimeout(() => decoPanel(h), 0);
          }),
    ],
  });
}
{
  const rt = SND.radioTick;
  SND.radioTick = inCar => rt(inCar || !!(HOME.rad && HOME.at === 'room'));
}
/* what is still open in the city, in his own hand */
function homeDiary(h) {
  const L = [],
    a = (n, d) => L.push(homeRow(n, d, 'diary', () => false));
  a(
    'The big story',
    GAME.mission < STORY.length
      ? 'Next: ' + (STORY[GAME.mission].title || STORY[GAME.mission].name || 'somebody is waiting')
      : typeof BETWEEN !== 'undefined' && BETWEEN.on()
        ? SUBS.tx(BETWEEN.short)
        : 'Told, from beginning to end',
  );
  a('Brass tiffins', tiffN() + ' of ' + TIFF.at.length + ' found');
  a('Ramps', Object.keys(RAMP.done).length + ' of ' + RAMPS.length + ' flown, best ' + RAMP.best + ' m');
  a('Six-ball cricket', 'Best ' + CRIC.best + ' runs');
  a('Work on the side', GIGS.filter(g => sideN(g.k)).length + ' of ' + GIGS.length + ' kinds tried');
  a('Things that happened', HAPPEN.filter(e => EVT.n[e.k]).length + ' of ' + HAPPEN.length + ' kinds seen');
  a('Union standing', RANKS[rankI()].n);
  a('Awards', Object.keys(AWARD.got).length + ' of ' + AWARDS.length);
  a('Nights slept here', String(HOME.day));
  if (typeof DAYS !== 'undefined' && h.k === 'chawl') {
    a('Dishes learned', DAYS.known() + ' of ' + DISH.length);
    a('Photographs', String(DAYS.L.length));
  }
  homePanel({ title: 'Diary', dev: 'रोजनिशी', rows: L, verb: 'Hm', up: () => tablePanel(h) });
}
/* paint, cloth and furniture: seen on the wall before it is paid, bought once, changed back at any time for nothing */
function decoPanel(h) {
  const H = HOME,
    keep = Object.assign({}, H.deco),
    show = () => {
      homeAgain(h);
    },
    back = () => {
      if (JSON.stringify(keep) !== JSON.stringify(H.deco)) {
        H.deco = Object.assign({}, keep);
        show();
      }
    };
  const rows = k => () =>
    DECOX[k].o.map((q, i) => {
      const id = k + i,
        own = !i || H.got[id];
      return {
        n: q[0],
        pic: { wall: 'paint', bed: 'saree', tv: 'tvset', fridge: 'it_crate', rug: 'dupatta', curtain: 'dupatta', poster: 'posters' }[k],
        sw: typeof q[1] === 'number' ? '#' + q[1].toString(16).padStart(6, '0') : undefined,
        p: own ? null : DECOX[k].p,
        s: own ? 'Yours. Changing it costs nothing' : 'Look at it first, pay if you like it',
        show: false,
        has: () => ((keep[k] || 0) === i ? 'IN USE' : false),
        once: own ? undefined : 'deco:' + id + ':' + (H.sold[id] || 0),
        book: DECOX[k].n + ': ' + q[0],
        deco: [k, i],
        buy: () => {
          H.got[id] = 1;
          keep[k] = i;
          H.deco = Object.assign({}, keep);
          show();
          saveSoon();
          return own
            ? 'There. Almost new.'
            : pickL(['Joshi Kaku has already seen it. She approves.', 'The room looks one metre longer.', 'Now it only needs guests.']);
        },
      };
    });
  /* what is not in use can go again, for half the money */ const sell = () => {
    const L = [];
    for (const k in DECOX)
      DECOX[k].o.forEach((q, i) => {
        const id = k + i;
        if (!i || !H.got[id] || (keep[k] || 0) === i) return;
        const p = Math.round(DECOX[k].p / 2);
        L.push({
          n: q[0],
          pic: 'receipts',
          p: -p,
          s: DECOX[k].n + '. The second-hand man gives half',
          show: false,
          sure: true,
          book: 'Sold: ' + q[0],
          once: 'sold:' + id + ':' + (H.sold[id] || 0),
          buy: () => {
            delete H.got[id];
            H.sold[id] = (H.sold[id] || 0) + 1;
            saveSoon();
            return 'He carries it down the stairs on his head, singing.';
          },
        });
      });
    return L.length ? L : [homeRow('Nothing to sell', 'Only things that are paid and not in use', 'paper', () => false)];
  };
  let seen = '';
  homePanel({
    title: 'Paint and furniture',
    dev: 'आपली खोली',
    tabs: [...Object.keys(DECOX).map(k => ({ n: DECOX[k].n, rows: rows(k) })), { n: 'Sell', rows: sell }],
    verb: 'Choose',
    cam: homeWide,
    light: 0,
    foot: 'Delivered up the stairs by two men and one opinion.',
    look: r => {
      const q = r && r.deco;
      if (!q) return;
      const s = q.join();
      if (s === seen) return;
      seen = s;
      H.deco = Object.assign({}, keep, { [q[0]]: q[1] });
      show();
    },
    up: () => {
      back();
      tablePanel(h);
    },
    close: back,
  });
}
function stovePanel(h) {
  homePanel({
    title: 'The kitchen',
    dev: 'स्वयंपाक',
    verb: 'Cook',
    foot: 'Gas cylinder: half full, says the optimist.',
    rows: () => [
      ...HCOOK.map(c => {
        const veg = LIFE.bag.sabzi > 0 && c.k !== 'chai';
        return {
          n: c.n,
          p: veg ? 0 : c.p,
          pic: c.k,
          s: veg ? 'With the vegetables from his bag: better, and paid for already' : c.s,
          show: true,
          book: 'Groceries: ' + c.n,
          buy: () => {
            if (veg && bagTake('sabzi')) {
              addMod('st', 1, 180, 'Home cooking');
              c = { ...c, hp: Math.min(100, Math.round(c.hp * 1.5)), f: Math.min(100, c.f * 1.25) };
            }
            closePanel();
            homeCook(h, c);
          },
        };
      }),
      h.k !== 'chawl'
        ? null
        : homeRow(
            'Dinner from the big pot',
            HOME.ate === HOME.day ? 'The pot is empty until tomorrow' : 'Aai’s dal and rice. Health and stomach full',
            'thali',
            () => {
              if (HOME.ate === HOME.day) return 'You have eaten it. All of it. Twice.';
              HOME.ate = HOME.day;
              closePanel();
              HSIT.table(h);
              eatNow('thali');
              feed(100, 100);
              LIFE.food = 100;
              saveSoon();
            },
          ),
      h.k !== 'chawl'
        ? null
        : homeRow('Chai for two', HOME.chai ? 'She has been here today' : 'Ask Joshi Kaku from next door', 'chai', () => chaiAsk(h)),
      homeRow('A glass of water', 'From the clay pot, cool as a morning', 'water', () => {
        closePanel();
        eatNow('water');
        feed(4, 40);
      }),
    ],
  });
}
function washPanel(h) {
  homePanel({
    title: 'The washing corner',
    dev: 'मोरी',
    foot: 'Water from six to seven. After that, memories of water.',
    rows: () => [
      homeRow('Wash hands and face', 'Cold, honest water', 'soap', () => {
        closePanel();
        const W = HPL[h.k].wash;
        homePlace(h, ...W.st);
        const j = homeDo('wash', 4.2, W.aim);
        if (!j) return;
        const s = j.step;
        let q = 0;
        j.step = (o, dt) => {
          if ((q -= dt) < 0) {
            q = 0.22;
            const p = homePt(h, ...W.drip);
            burst('drip', p[0], p[1], p[2], 2);
          }
          s(o, dt);
        };
        SND.splash(0.12);
        j.end = () => {
          homePlace(h, ...W.out);
          CAM.yaw = PL.yaw;
          CAM.snap = true;
          PL.hurt = 0;
          PL.st = 100;
          if (!(HOME.wash > GAME.t)) {
            HOME.wash = GAME.t + 240;
            feed(8, 100);
          }
          UI.toast('Awake. Properly awake');
        };
      }),
      homeRow('Shave, moustache, hair', 'In the small glass over the tap', 'cbeard', () => {
        closePanel();
        homeMirror(h, 'face');
      }),
    ],
  });
}
/* from the room to the looking-glass and back to where he stood */
function homeMirror(h, tab) {
  const t =
    typeof MTAB !== 'undefined' && tab
      ? Math.max(
          0,
          MTAB.findIndex(q => q[0] === tab),
        )
      : 0;
  openWardrobe('own', null, null, t);
}
/* ---------- what can be used, where: [x, z of the thing in the room, reach, words, deed] ---------- */
const guestDoor = (x, z) => [
  x,
  z,
  1.25,
  () => (HOME.guest && HOME.guest.here && !HOME.guest.p ? 'Open the door: ' + GUESTS[HOME.guest.k].n : null),
  h => guestIn(h),
];
const HUSE = {
  flat: [
    guestDoor(2.4, -5.8),
    [-1.9, -4.05, 1.65, () => 'The bed', cotPanel],
    [0.9, -5.35, 1.0, () => 'Change clothes', h => homeMirror(h)],
    [2.66, -3.6, 1.1, () => 'The kitchen', stovePanel],
    [2.6, -1.65, 1.15, () => 'Sit on the sofa', h => HSIT.cot(h)],
    [-1.8, -0.62, 1.25, () => 'The desk', tablePanel],
    [
      -2.74,
      -2.03,
      1.0,
      () => (HOME.tv ? 'Television off' : 'Television on'),
      h =>
        homeDo(
          'touch',
          0.8,
          [-2.74, -2.03],
          () => {
            HOME.tv = HOME.tv ? 0 : 1;
            HOME.news = 1.2;
            SND.ui(1);
          },
          0.36,
        ),
    ],
    [
      1.73,
      -5.78,
      0.85,
      () => (HOME.lamp ? 'Light off' : 'Light on'),
      h =>
        homeDo(
          'touch',
          0.8,
          [1.73, -5.78],
          () => {
            HOME.lamp = HOME.lamp ? 0 : 1;
            HOME.dark = HOME.lamp ? 0 : 1;
            SND.ui(1);
          },
          0.36,
        ),
    ],
    [-1.9, 0.58, 0.95, () => 'Sit and look at the sea', h => homeSit(h, -1.9, 0.6, 0.12, 0.46, null, [-1.9, 1.02, -1.9, 4])],
    [-0.65, 0.58, 0.95, () => 'Sit and look at the sea', h => homeSit(h, -0.65, 0.6, -0.12, 0.46, null, [-0.65, 1.02, -0.6, 4])],
    [2.4, -5.8, 0.95, () => 'Lift to the street', h => liftHome(h, false)],
  ],
};
/* the lift is slow, wooden and has a mirror; all of that happens in the dark */
function liftHome(h, up) {
  const H = HOME;
  if (MIR.busy) return;
  if (up && WANTED.stars > 0) {
    UI.toast('Not with the police behind you. Lose them first');
    return;
  }
  SND.door();
  H.lift = 1;
  mirFade(() => {
    if (up) {
      homeInto(h, h.u0 + 2.3, -5.15);
      PL.yaw = CAM.yaw = roomYaw(h, -0.25);
      CAM.pitch = -0.05;
      H.lamp = homeLit() ? 1 : 0;
      if (!homeMine(h) && !LIFE.seen.flat) {
        LIFE.seen.flat = 1;
        UI.banner('समुद्रासमोर', 'Fourth floor. The sea comes with the flat');
      }
    } else {
      const [x, z] = h.door;
      H.at = null;
      H.view = H.seat = null;
      placePlayer(x, z, h.yaw);
      CAM.yaw = h.yaw;
    }
    PL.vx = PL.vz = 0;
    syncPerson();
    CAM.snap = true;
    H.lift = 0;
    SND.door();
    saveSoon();
  });
}
/* seen first, paid once */
function flatOffer(h) {
  homePanel({
    title: 'The flat by the sea',
    dev: 'समुद्रासमोरील घर',
    verb: 'Choose',
    back: 'Look around',
    cam: homeWide,
    light: 0,
    foot: 'One room, one balcony, four thousand evenings.',
    rows: () => [
      {
        n: 'Buy the flat',
        p: h.p,
        pic: 'keyring',
        s: 'Bed, sofa, kitchen, balcony, and the sea at no extra cost',
        book: 'Flat by the sea',
        once: 'flat',
        show: false,
        has: () => homeMine(h),
        buy: () => {
          HOME.own.flat = 1;
          respect(6);
          saveSoon();
          setTimeout(() => {
            if (PANEL.on) closePanel();
          }, 0);
          UI.banner('नवीन घर', 'The owner cried a little. So did Arjun');
          return 'The owner cried a little. So did Arjun.';
        },
      },
      homeRow('Think about it', 'It will still be here. The price may not', 'frame', () => {
        closePanel();
      }),
    ],
  });
}
firstAct(() => {
  const h = HOMEL[1];
  if (!h || !h.setup || PL.on || PL.y > 2.5 || LIFE.pose || (GAME.active && GAME.active.run) || away(h.door[0], h.door[1]) > 1.6)
    return null;
  return { txt: homeMine(h) ? 'Lift to the flat' : 'Look at the flat for sale', fn: () => liftHome(h, true) };
});
function homeAct() {
  const H = HOME,
    h = H.near;
  if (
    !h ||
    !H.at ||
    PANEL.on ||
    H.nap ||
    H.job ||
    LIFE.pose ||
    GAME.lock > 0 ||
    PL.dead ||
    PL.air ||
    PL.act ||
    (typeof MIR !== 'undefined' && (MIR.on || MIR.busy))
  )
    return null;
  if (H.at === 'gallery' && h.k === 'chawl') return null;
  const mine = homeMine(h);
  const x = H.u - h.u0,
    z = H.v,
    fx = Math.sin(PL.yaw - h.yaw),
    fz = Math.cos(PL.yaw - h.yaw);
  let b = null,
    bd = 9;
  for (const q of HUSE[h.k]) {
    const a = q[0] - x,
      c = q[1] - z,
      d = hyp(a, c);
    if (d > q[2]) continue;
    const face = (a * fx + c * fz) / (d || 1);
    if (face < 0.25 && d > 0.35) continue;
    const s = d + (1 - face) * 0.7;
    if (s < bd) {
      let t = q[3](),
        f = q[4];
      const U = q[5] && typeof RATHOD !== 'undefined' && RATHOD.use[q[5]],
        Q = typeof U === 'function' ? U() : U;
      if (Q && Q.txt && (!Q.on || Q.on())) {
        t = Q.txt;
        f = () => Q.fn();
      }
      if (t && !mine && !/Lift|sea|door/.test(t)) {
        t = 'Buy this flat  ·  ₹' + h.p.toLocaleString('en-IN');
        f = flatOffer;
      }
      if (t) {
        bd = s;
        b = {
          txt: t,
          fn: () => {
            /* the last mouthful goes down in one */ if (LIFE.eat) eatEnd(LIFE.eat, true);
            f(h);
          },
        };
      }
    }
  }
  return b;
}
/* upstairs only the things upstairs count: no shop, no car and no counter down in the lane */
{
  const fa = findAction;
  findAction = function () {
    const H = HOME;
    if (!H.at || PL.on) {
      fa();
      return;
    }
    GAME.act = null;
    if (typeof BZ !== 'undefined') {
      BZ.alt = null;
      BZ.now = null;
    }
    let a = null;
    for (const f of HOOK.act) if (f.first && (a = f())) break;
    a = a || homeAct();
    if (a) GAME.act = a;
  };
  HOOK.act.unshift(Object.assign(() => (HOME.at && !PL.on ? HNONE : null), { first: false }));
}
const HNONE = {
  txt: '',
  fn() {
    if (UI.talking) UI.skip();
  },
};
/* ---------- keeping, loading, reset ---------- */
Object.assign(HOME, { got: {}, sold: {}, met: {}, guest: null, chai: 0, bell: -1, gas: 0, seat: null, nap: null, job: null, view: null });
HOOK.save.home = {
  get: () => {
    const H = HOME,
      h = H.near;
    return {
      own: H.own,
      box: H.box,
      ate: H.ate,
      day: H.day,
      deco: H.deco,
      got: H.got,
      sold: H.sold,
      fan: H.fan,
      chai: H.chai,
      met: H.met,
      in: H.at && PL.y > 2 && h && !H.nap ? [h.k, +H.u.toFixed(2), +H.v.toFixed(2), 2] : 0,
    };
  },
  set: v => {
    v = v || {};
    const H = HOME,
      was = JSON.stringify(H.deco);
    Object.assign(H, {
      own: v.own || {},
      box: v.box || {},
      ate: v.ate ?? -99,
      day: v.day || 0,
      deco: v.deco || {},
      got: v.got || {},
      sold: v.sold || {},
      fan: v.fan ?? 1,
      chai: v.chai || 0,
      met: v.met || {},
      guest: null,
      seat: null,
      nap: null,
      job: null,
      view: null,
      gas: 0,
    });
    if (PL.person) PL.person.rootQ = null;
    H.wake = v.in || 0;
    if (H.wake && H.wake[0] === 'chawl' && H.wake[3] !== 2) {
      const q = HPL.chawl.wake;
      H.wake = ['chawl', q[0] + (HOMEL[0].u0 || 0), q[1], 2];
    }
    if (H.deco.poster > 1) H.deco.poster = 0;
    const h = HOMEL[0];
    if (h && h.open && was !== JSON.stringify(H.deco)) homeAgain(h);
  },
};
KHATA.keep.push({
  get: () => JSON.stringify([HOME.own, HOME.box, HOME.got, HOME.sold]),
  set: s => {
    [HOME.own, HOME.box, HOME.got, HOME.sold] = JSON.parse(s);
  },
});
if (HOOK.reset)
  HOOK.reset.push(() => {
    const H = HOME;
    if (H.nap) GAME.lock = 0;
    H.seat = H.nap = H.job = H.view = H.guest = null;
    H.gas = 0;
    H.wake = 0;
    LIFE.pose = null;
    if (PL.person) PL.person.rootQ = null;
    for (const q of NBR) q.in = 0;
  });
/* saved upstairs: he wakes up upstairs */
HOOK.sim.push(() => {
  const H = HOME,
    w = H.wake;
  if (!w || GAME.fade) return;
  const h = HOMEL.find(q => q.k === w[0]);
  if (!h || !h.setup || PL.on) {
    H.wake = 0;
    return;
  }
  H.wake = 0;
  homeInto(h, w[1], w[2]);
});
/* everything built at once, and he stands in it (loading, tests, pictures) */
function homeInto(h, u, v) {
  const [x, z] = homeAt(h, u, v);
  PL.x = x;
  PL.z = z;
  PL.y = h.y0;
  PL.yv = null;
  PL.vx = PL.vy = PL.vz = 0;
  PL.air = false;
  HOME.near = h;
  if (!h.hs) homeSolids(h);
  if (!h.open) {
    for (const _ of h.job || homeBuildAll(h));
    h.job = null;
    homeReady(h);
  }
  HOME.at = homeInside[h.k](u, v, PL.y);
  syncPerson();
  CAM.snap = true;
}
HOOK.load.push(() => {
  homeFind();
  const h = HOMEL[0];
  familySetup(h);
  h.setup = 1;
  spotAdd('home', h.door[0], h.door[1], 'Home, over the garage');
  const q = HOMEL[1];
  if (q.x === undefined || q.b.sd % 4 !== 3 || q.b.fl !== 5) {
    console.warn('home: the house of the flat has changed, it is not for sale');
    return;
  }
  flatSetup(q);
  q.setup = 1;
  spotAdd('home', q.door[0], q.door[1], 'Flat by the sea');
});
