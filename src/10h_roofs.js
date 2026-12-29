/* ============================================================
   10h  ON THE ROOFS: what a terrace carries. Plastic tanks in blue, white and black on brick feet, dishes along the parapet, old aerials, tarpaulins weighed
        down with bricks and tyres, a lean-to, washing on a line, pots, a string cot, collectors on the towers; blue sheets roped over tiled roofs before the rains.
        Drawn with the street cells (10_detail.js). The tanks and rooms of 07b_massing.js are there already; these keep clear of them.
   ============================================================ */
let ROOFK = null;
const TANKC = ['#12161a', '#12161a', '#1f4f8f', '#e4e2da', '#1f4f8f', '#c9a42a', '#2f6a44'].map(srgb),
  DISHC = ['#b9bcbc', '#8f3a30', '#d8d8d2', '#44506a'].map(srgb),
  SHEETC = ['#1f56a0', '#1f56a0', '#2a6ab0', '#c8862a', '#3a4a52', '#2f7a5a'].map(srgb);
function roofKit() {
  if (!STOCK) STOCK = stock();
  if (!WASH) WASH = garments();
  const T = {},
    mk = (k, n, f) => {
      T[k] = [];
      for (let i = 0; i < n; i++) {
        const g = new GB(3000),
          sd = k.length * 389 + k.charCodeAt(0) * 53 + i * 3001,
          o = f(g, RNG(sd), i, 0) || {},
          h = g.ix.n;
        g.lite = true;
        f(g, RNG(sd), i, 1);
        T[k].push(Object.assign(g.proto(h), o));
      }
    };
  const tyre = (g, x, y, z, r, q) => {
    g.mat(K.rubber, 0x1f1e1d, 0.6);
    g.lathe(
      x,
      z,
      q
        ? [
            [r * 0.6, y],
            [r, y + 0.06],
            [r * 0.6, y + 0.12],
          ]
        : [
            [r * 0.6, y + 0.01],
            [r * 0.92, y],
            [r, y + 0.05],
            [r * 0.98, y + 0.11],
            [r * 0.88, y + 0.13],
            [r * 0.6, y + 0.12],
            [r * 0.58, y + 0.06],
          ],
      q ? 6 : 14,
    );
  };
  /* moulded tank with ribs, lid, inlet and outlet. 0 tall, 1 squat, on two rows of bricks */
  mk('tank', 2, (g, R, i, q) => {
    const r = i ? 0.62 : 0.5,
      h = i ? 0.95 : 1.25,
      y = 0.16;
    if (!q) {
      g.mat(K.brick, 0xffffff, 0.6);
      for (const s of [-1, 0, 1]) g.box(-r * 0.9, 0, s * r * 0.55 - 0.055, r * 0.9, y, s * r * 0.55 + 0.055, 'd');
    } else {
      g.mat(K.brick, 0xffffff, 0.6);
      g.box(-r * 0.8, 0, -r * 0.8, r * 0.8, y, r * 0.8, 'td');
    }
    g.slot(K.plastic, 1, 0.5);
    g.lathe(
      0,
      0,
      q
        ? [
            [r, y],
            [r, y + h * 0.78],
            [r * 0.35, y + h],
          ]
        : [
            [r * 0.97, y],
            [r, y + 0.03],
            [r, y + h * 0.22],
            [r * 0.96, y + h * 0.25],
            [r, y + h * 0.28],
            [r, y + h * 0.47],
            [r * 0.96, y + h * 0.5],
            [r, y + h * 0.53],
            [r, y + h * 0.74],
            [r * 0.84, y + h * 0.87],
            [r * 0.36, y + h * 0.93],
          ],
      q ? 7 : 16,
    );
    if (q) return { r };
    g.lathe(
      0,
      0,
      [
        [r * 0.38, y + h * 0.92],
        [r * 0.38, y + h],
        [r * 0.3, y + h * 1.02],
        [0.01, y + h * 1.03],
      ],
      12,
    );
    g.mat(K.plastic, 0xd6d4ca, 0.5);
    g.tube(
      [
        [r * 0.95, y + 0.1, 0],
        [r + 0.28, y + 0.1, 0],
        [r + 0.28, 0.05, 0],
        [r + 0.28, 0.03, 0.9],
      ],
      0.02,
      5,
    );
    g.tube(
      [
        [-r - 0.16, 0.02, 0.2],
        [-r - 0.16, y + h * 0.82, 0.12],
        [-r * 0.85, y + h * 0.84, 0.06],
      ],
      0.018,
      5,
    );
    return { r };
  });
  /* dish on a bent tube, arm and receiver in front. It looks up along +z */
  mk('dish', 2, (g, R, i, q) => {
    const r = i ? 0.38 : 0.31,
      y = i ? 0.55 : 0.42;
    g.mat(K.galv, 0xb8bab8, 0.5, 0.5);
    g.tube(
      [
        [0, 0, -0.1],
        [0, y * 0.8, -0.1],
        [0, y, -0.02],
      ],
      0.021,
      q ? 3 : 6,
    );
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2 - 0.72).setPosition(0, y, 0));
    g.slot(K.paint, 1, 0.5, 0.15);
    g.lathe(
      0,
      0,
      q
        ? [
            [0.02, 0],
            [r, r * 0.26],
          ]
        : [
            [0.01, 0],
            [r * 0.45, r * 0.05],
            [r * 0.8, r * 0.17],
            [r, r * 0.27],
          ],
      q ? 7 : 14,
    );
    g.lathe(
      0,
      0,
      q
        ? [
            [r, r * 0.26],
            [0.02, -0.01],
          ]
        : [
            [r, r * 0.27],
            [r * 0.8, r * 0.15],
            [r * 0.45, r * 0.03],
            [0.01, -0.02],
          ],
      q ? 7 : 14,
    );
    if (!q) {
      g.mat(K.galv, 0x8a8c8a, 0.5, 0.5);
      g.tube(
        [
          [0, 0.02, -r * 0.95],
          [0, r * 0.62, -r * 0.35],
          [0, r * 0.82, -0.01],
        ],
        0.009,
        4,
      );
      g.mat(K.plastic, 0xe0dfd6, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.03, r * 0.74],
          [0.03, r * 0.92],
          [0.012, r * 0.95],
        ],
        7,
      );
    }
    g.mtx(null);
    g.pop();
  });
  mk('aerial', 2, (g, R, i, q) => {
    const h = 2.2 + i * 0.9;
    g.mat(K.galv, 0xa8aaa8, 0.6, 0.5);
    g.tube(
      [
        [0, 0, 0],
        [0.02, h, 0],
      ],
      0.014,
      q ? 3 : 5,
    );
    g.tube(
      [
        [-0.55, h - 0.12, 0],
        [0.65, h - 0.08, 0],
      ],
      0.01,
      3,
    );
    if (!q) {
      for (let k = 0; k < 9; k++) {
        const x = -0.52 + k * 0.14,
          l = 0.42 - k * 0.025;
        g.tube(
          [
            [x, h - 0.115 + k * 0.004, -l],
            [x, h - 0.115 + k * 0.004, l],
          ],
          0.005,
          3,
        );
      }
      if (i)
        for (const s of [-1, 1])
          g.tube(
            [
              [0, h * 0.7, 0],
              [s * 0.9, 0, 0.5],
            ],
            0.002,
            3,
          );
    }
  });
  /* sheet laid over a leaking slab, with whatever is heavy on the corners */
  mk('cover', 3, (g, R, i, q) => {
    const w = [3.0, 2.4, 3.8][i],
      d = [2.2, 2.6, 2.4][i],
      ph = R() * 9;
    g.slot(K.tarp, 1, 0.5);
    g.sheet(
      q ? 1 : 12,
      q ? 1 : 8,
      (u, v) => {
        const e = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
        return [
          (u - 0.5) * w + 0.05 * Math.sin(v * 11 + ph),
          0.03 + (q ? 0 : (0.045 * Math.abs(Math.sin(u * 8 + v * 5 + ph)) + 0.03 * Math.sin(v * 14 - u * 4)) * (e < 0.95 ? 1 : 0.3)),
          (v - 0.5) * d + 0.05 * Math.sin(u * 9 + ph),
        ];
      },
      (u, v) => [u * w, -v * d],
    );
    if (q) return;
    for (const [a, b] of [
      [-0.46, -0.45],
      [0.46, -0.44],
      [-0.45, 0.45],
      [0.44, 0.46],
      [0.05, -0.46],
      [-0.05, 0.47],
    ]) {
      if (R.b(0.25)) tyre(g, a * w, 0.05, b * d, 0.28, q);
      else {
        g.mat(K.brick, 0xffffff, 0.6);
        g.push();
        g.sub(a * w, 0.05, b * d, R() * 3);
        g.box(-0.11, 0, -0.055, 0.11, 0.07, 0.055, 'd');
        if (R.b(0.4)) g.box(-0.06, 0.07, -0.05, 0.16, 0.14, 0.06, 'd');
        g.pop();
      }
    }
  });
  /* lean-to: bamboo, tarpaulin with a belly, junk below */
  mk('lean', 2, (g, R, i, q) => {
    tarpRoof(g, R, 2.8, -1.0, 1.0, 2.25, 1.85, q, i ? K.canvas : K.tarp);
    if (q) return;
    g.stamp(STOCK.cartons[0], -0.8, 0, -0.6, 0.3, 1);
    g.stamp(STOCK.drum[1], 0.9, 0, -0.5, 0, 1, [
      [0.05, 0.16, 0.4],
      [0.05, 0.16, 0.4],
      [0.05, 0.16, 0.4],
    ]);
    g.mat(K.timber, 0xb09a78, 0.6);
    for (let k = 0; k < 5; k++) g.box(-1.2, 0.02 + k * 0.05, 0.2 + k * 0.03, 1.1, 0.06 + k * 0.05, 0.34 + k * 0.03);
  });
  /* string cot with a rolled mattress */
  mk('cot', 1, (g, R, i, q) => {
    g.mat(K.timber, 0x9a7450, 0.6);
    if (q) {
      g.box(-0.92, 0.3, -0.42, 0.92, 0.42, 0.42, 'd');
      return;
    }
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        g.lathe(
          a * 0.9,
          b * 0.42,
          [
            [0.028, 0],
            [0.038, 0.1],
            [0.026, 0.22],
            [0.04, 0.36],
            [0.034, 0.48],
          ],
          7,
        );
    for (const b of [-1, 1])
      g.tube(
        [
          [-0.9, 0.38, b * 0.42],
          [0.9, 0.38, b * 0.42],
        ],
        0.026,
        5,
      );
    for (const a of [-1, 1])
      g.tube(
        [
          [a * 0.9, 0.38, -0.42],
          [a * 0.9, 0.38, 0.42],
        ],
        0.026,
        5,
      );
    g.mat(K.jute, 0xffffff, 0.5);
    g.sheet(
      6,
      4,
      (u, v) => [lerp(-0.88, 0.88, u), 0.385 - 0.05 * Math.sin(u * PI) * Math.sin(v * PI), lerp(-0.4, 0.4, v)],
      (u, v) => [u * 1.8, -v * 0.8],
      { back: 1 },
    );
    g.mat(K.stripe, 0x8a3a3a, 0.6);
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(0.62, 0.47, 0));
    g.lathe(
      0,
      0,
      [
        [0.01, -0.38],
        [0.12, -0.38],
        [0.13, 0],
        [0.12, 0.38],
        [0.01, 0.38],
      ],
      11,
    );
    g.mtx(null);
    g.pop();
  });
  /* glass tubes and a tank for hot water, on the towers */
  mk('solar', 1, (g, R, i, q) => {
    g.push();
    g.mtx(new M4().makeRotationX(0.62).setPosition(0, 0.75, 0));
    g.mat(K.galv, 0xc8caca, 0.5, 0.5);
    g.box(-1.0, -0.04, -0.95, 1.0, 0.0, 0.95, q ? 'd' : '');
    g.mat(K.ceramic, [0.02, 0.035, 0.07], 0.08);
    g.box(-0.95, 0.0, -0.88, 0.95, 0.02, 0.88, 'd');
    if (!q) {
      g.mat(K.galv, 0xc8caca, 0.5, 0.5);
      for (let k = -4; k <= 4; k++) g.box(k * 0.21 - 0.012, 0.02, -0.9, k * 0.21 + 0.012, 0.035, 0.9, 'd');
    }
    g.mtx(null);
    g.pop();
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0, 1.52, -0.78));
    g.mat(K.galv, 0xe4e4e0, 0.5, 0.4);
    g.lathe(
      0,
      0,
      [
        [0.01, -1.0],
        [0.24, -0.98],
        [0.25, 0],
        [0.24, 0.98],
        [0.01, 1.0],
      ],
      q ? 7 : 16,
    );
    g.mtx(null);
    g.pop();
    g.mat(K.paint, 0x50585a, 0.6, 0.3);
    for (const s of [-1, 1]) {
      g.box(s * 0.9 - 0.02, 0, -0.8, s * 0.9 + 0.02, 1.3, -0.76, 'td');
      g.box(s * 0.9 - 0.02, 0, 0.72, s * 0.9 + 0.02, 0.22, 0.76, 'td');
    }
  });
  mk('tyre', 1, (g, R, i, q) => tyre(g, 0, 0, 0, 0.3, q));
  return T;
}
/* one house */
function roofLife(g, f, b) {
  if (b.marine || b.st === 7 || b.fl < 2) return;
  if (!ROOFK) ROOFK = roofKit();
  const T = ROOFK,
    R = RNG(b.sd * 29 + 71),
    p = planOf(b),
    t = p.T.filter(q => q.roof).sort((a, c) => c.E.length * 0 + (c.k1 - a.k1))[0];
  if (!t) return;
  const y = yOf(b, t.k1) + 0.03,
    X = t.E.map(e => e.a[0]),
    Z = t.E.map(e => e.a[1]),
    x0 = Math.min(...X),
    x1 = Math.max(...X),
    z0 = Math.min(...Z),
    z1 = Math.max(...Z),
    w = x1 - x0,
    d = z1 - z0;
  g.at(b.x, 0, b.z, b.yaw);
  f.at(b.x, 0, b.z, b.yaw);
  const poor = b.zn === ZN.bazaar || b.zn === ZN.back || b.zn === ZN.opera || b.zn === ZN.dock;
  if (b.tile) {
    /* a sheet over the bad part of the tiles, tyres and bricks to hold it, rope down to the eaves */ if (!R.b(poor ? 0.42 : 0.14)) return;
    const ov = b.st === 3 ? 1.38 : 0.7,
      W = w,
      D = d + ov,
      h = Math.min(W, D) * 0.27,
      along = W >= D,
      ye = y - 0.13,
      zf = z1 + ov,
      zm = (z0 + z1 + ov) / 2,
      s0 = R.r(0.12, 0.3),
      s1 = R.r(0.72, 0.97),
      q = R.r(2.2, Math.min(5.5, W * 0.7)),
      xa = R.r(x0 + 0.4, Math.max(x0 + 0.5, x1 - q - 0.4)),
      ph = R() * 9,
      light = g.lite;
    if (!along) return;
    const at = (u, v) => {
      const s = lerp(s1, s0, v);
      return [
        xa + u * q + 0.06 * Math.sin(v * 9 + ph),
        lerp(ye, y + h, s) + 0.05 + (light ? 0 : 0.025 * Math.sin(u * 17 + ph) + 0.02 * Math.sin(v * 13 + u * 5)),
        lerp(zf, zm, s),
      ];
    };
    g.mat(K.tarp, R.p(SHEETC), 0.5);
    g.sheet(light ? 1 : 10, light ? 1 : 6, at, (u, v) => [u * q, -v * 3]);
    if (light) return;
    for (let k = 0; k < 5; k++) {
      const c = at(R.r(0.06, 0.94), R.r(0.05, 0.95));
      f.stamp(T.tyre[0], c[0], c[1] - 0.02, c[2], 0, R.r(0.8, 1));
    }
    f.mat(K.rope, 0xd0b888, 0.5);
    for (const u of [0.15, 0.5, 0.85]) {
      const a = at(u, 0),
        c = at(u, 1);
      f.tube(
        [
          [a[0], a[1] + 0.03, a[2]],
          [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.04, (a[2] + c[2]) / 2],
          [c[0], c[1] + 0.03, c[2]],
          [c[0], ye - 0.25, zf + 0.05],
        ],
        0.008,
        3,
      );
    }
    return;
  }
  const H = k => hash(b.sd * 2.3 + k * 9.1),
    O = p.extra.map(e => [(e.x0 + e.x1) / 2, (e.zf + e.zb) / 2, (e.x1 - e.x0) / 2 + 0.2, (e.zf - e.zb) / 2 + 0.2]);
  if (b.w > 5.5)
    for (let k = 0, n = b.tower ? 2 : 1 + (H(8) < 0.5 ? 1 : 0); k < n; k++) {
      const a = H(18 + k) < 0.6 ? 1 : 2.4;
      O.push([(H(10 + k) - 0.5) * b.w * 0.5, -b.d * (0.1 + H(14 + k) * 0.22), a, a > 2 ? 1.3 : 1]);
    }
  const put = (hw, hd, front) => {
    for (let k = 0; k < 7; k++) {
      const x = R.r(x0 + 0.45 + hw, x1 - 0.45 - hw),
        z = front ? z1 - 0.5 - hd - R() * 0.5 : R.r(z0 + 0.45 + hd, z1 - 0.45 - hd);
      if (!(x1 - x0 > 2 * hw + 1 && z1 - z0 > 2 * hd + 1)) return null;
      if (O.some(o => Math.abs(o[0] - x) < o[2] + hw && Math.abs(o[1] - z) < o[3] + hd)) continue;
      O.push([x, z, hw + 0.1, hd + 0.1]);
      return [x, z];
    }
    return null;
  };
  /* tanks for each floor's families */ const nt = b.tower ? 0 : R.i(0, poor ? 3 : 2),
    tc = R.p(TANKC);
  for (let k = 0; k < nt; k++) {
    const P = R.p(T.tank),
      s = R.r(0.85, 1.15),
      q = put(P.r * s + 0.1, P.r * s + 0.1, R.b(0.5));
    if (q) g.stamp(P, q[0], y, q[1], R() * TAU, s, [R.b(0.7) ? tc : R.p(TANKC)]);
  }
  /* dishes all look at the same point of the sky, wherever the house faces */ const sky = 2.35 - b.yaw,
    nd = b.fl > 9 ? R.i(2, 5) : R.i(0, Math.min(6, 1 + Math.floor(w / 3)));
  for (let k = 0; k < nd; k++) {
    const P = R.p(T.dish),
      x = R.r(x0 + 0.4, x1 - 0.4),
      rail = R.b(0.6);
    f.stamp(P, x, y + (rail ? 0.9 : 0), z1 - (rail ? 0.1 : R.r(0.5, 1.6)), sky + R.r(-0.05, 0.05), R.r(0.9, 1.15), [R.p(DISHC)]);
  }
  if (R.b(0.35)) {
    const q = put(0.2, 0.2, R.b(0.5));
    if (q) f.stamp(R.p(T.aerial), q[0], y, q[1], R() * TAU, R.r(0.85, 1.1));
  }
  if (b.fl > 9) {
    for (let k = 0; k < 3; k++) {
      const q = put(1.1, 1.1);
      if (q) g.stamp(T.solar[0], q[0], y, q[1], 0, 1);
    }
    return;
  }
  if (R.b(poor ? 0.5 : 0.22)) {
    const P = R.p(T.cover),
      q = put(1.7, 1.3);
    if (q) f.stamp(P, q[0], y, q[1], R.b(0.5) ? 0 : PI / 2, 0.9, [R.p(SHEETC)]);
  }
  if (R.b(poor ? 0.26 : 0.08)) {
    const q = put(1.6, 1.2);
    if (q)
      g.stamp(
        R.p(T.lean),
        q[0],
        y,
        q[1],
        R.b(0.5) ? 0 : PI,
        1,
        [null, R.p(SHEETC), null].map(v => v || SHEETC[0]),
      );
  }
  /* washing between two poles */ if (w > 6 && R.b(0.34)) {
    const q = put(Math.min(3.4, w / 2 - 1.2), 0.25, R.b(0.6));
    if (q) {
      const l = Math.min(3.2, w / 2 - 1.3),
        yy = y + 1.75;
      f.mat(K.bamboo, 0xffffff, 0.5);
      for (const s of [-1, 1])
        f.tube(
          [
            [q[0] + s * l, y, q[1]],
            [q[0] + s * l, yy + 0.12, q[1]],
          ],
          0.022,
          f.lite ? 3 : 5,
        );
      washing(f, q[0] - l, q[0] + l, yy, q[1], RNG(b.sd * 7 + 5));
    }
  }
  if (R.b(0.3)) {
    const q = put(1.0, 0.5);
    if (q) f.stamp(T.cot[0], q[0], y, q[1], R() * 3, 1);
  }
  if (R.b(0.35))
    for (let k = 0, n = R.i(2, 6), x = R.r(x0 + 0.5, x1 - 2.2); k < n; k++)
      f.stamp(R.p(STOCK.pot), x + k * 0.36, y, z1 - 0.42, R() * TAU, R.r(0.9, 1.4), [[R.r(0.35, 0.6), R.r(0.5, 0.75), R.r(0.25, 0.4)]]);
}
