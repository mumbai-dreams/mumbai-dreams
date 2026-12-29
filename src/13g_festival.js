/* ============================================================
   13g  FESTIVAL MODELS: the Ganpati idol with its pandal, lamps, lanterns, rangoli, garlands, strings of bulbs, crescent and stars.
        FGEO[name](g) builds one of them from the city's own materials; 14r places them and gives them people
   ============================================================ */
const FGEO = {};
{
  /* a smooth skin over closed rings of points; both ends are drawn together to a point */
  const skin = (g, R, cap = 3) => {
    const n = R.length,
      m = R[0].length,
      b = g.v;
    let L = 0;
    for (let i = 0; i < n; i++) {
      if (i) L += hyp(R[i][0][0] - R[i - 1][0][0], R[i][0][1] - R[i - 1][0][1], R[i][0][2] - R[i - 1][0][2]);
      let U = 0;
      for (let j = 0; j <= m; j++) {
        const p = R[i][j % m],
          a = R[Math.max(0, i - 1)][j % m],
          c = R[Math.min(n - 1, i + 1)][j % m],
          d = R[i][(j + m - 1) % m],
          e = R[i][(j + 1) % m],
          ux = c[0] - a[0],
          uy = c[1] - a[1],
          uz = c[2] - a[2],
          vx = e[0] - d[0],
          vy = e[1] - d[1],
          vz = e[2] - d[2];
        let x = vy * uz - vz * uy,
          y = vz * ux - vx * uz,
          z = vx * uy - vy * ux;
        const l = Math.hypot(x, y, z) || 1;
        if (j) U += hyp(p[0] - R[i][j - 1][0], p[1] - R[i][j - 1][1], p[2] - R[i][j - 1][2]);
        g.vert(p[0], p[1], p[2], x / l, y / l, z / l, U, L);
      }
    }
    const w = m + 1;
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < m; j++) {
        const a = b + i * w + j,
          c = a + 1,
          d = a + w,
          e = d + 1;
        g.tri(a, c, e);
        g.tri(a, e, d);
      }
    for (const [i, s] of [
      [0, 1],
      [n - 1, -1],
    ]) {
      if (!(cap & (s > 0 ? 1 : 2))) continue;
      let x = 0,
        y = 0,
        z = 0;
      for (const p of R[i]) {
        x += p[0] / m;
        y += p[1] / m;
        z += p[2] / m;
      }
      const q = R[i ? n - 2 : 1];
      let nx = 0,
        ny = 0,
        nz = 0;
      for (const p of q) {
        nx += p[0] / m;
        ny += p[1] / m;
        nz += p[2] / m;
      }
      nx = x - nx;
      ny = y - ny;
      nz = z - nz;
      const l = Math.hypot(nx, ny, nz) || 1,
        c = g.vert(x, y, z, nx / l, ny / l, nz / l, 0, 0),
        k = g.v;
      for (const p of R[i]) g.vert(p[0], p[1], p[2], nx / l, ny / l, nz / l, 0, 0);
      for (let j = 0; j < m; j++) s > 0 ? g.tri(c, k + ((j + 1) % m), k + j) : g.tri(c, k + j, k + ((j + 1) % m));
    }
    return g;
  };
  /* ellipses stacked upwards: [y, rx, rz, cx, cz] */ const stack = (g, P, seg = 16) =>
    (g.lo && (seg = Math.max(6, seg >> 1)), skin)(
      g,
      P.map(([y, rx, rz, cx = 0, cz = 0]) => {
        const o = [];
        for (let j = 0; j < seg; j++) {
          const a = (j / seg) * TAU;
          o.push([cx + Math.sin(a) * rx, y, cz + Math.cos(a) * rz]);
        }
        return o;
      }),
    );
  const blob = (g, x, y, z, rx, ry, rz, seg = 14, rings = 9) => {
    if (g.lo) rings = Math.max(4, rings >> 1);
    const P = [];
    for (let k = 0; k <= rings; k++) {
      const a = -PI / 2 + (PI * k) / rings,
        c = Math.max(0.02, Math.cos(a));
      P.push([y + Math.sin(a) * ry, rx * c, rz * c, x, z]);
    }
    return stack(g, P, seg);
  };
  /* a limb along points [x, y, z, radius], rounded by a curve through them; fl flattens it across */
  const limb = (g, P, seg = 10, sub = 3, fl = 1) => {
    if (g.lo) {
      seg = Math.max(5, seg >> 1);
      sub = Math.max(1, sub >> 1);
    }
    const Q = [],
      n = P.length,
      at = (i, k) => P[clamp(i, 0, n - 1)][k];
    for (let i = 0; i < n - 1; i++)
      for (let s = 0; s < sub + (i === n - 2 ? 1 : 0); s++) {
        const t = s / sub,
          o = [];
        for (let k = 0; k < 4; k++) {
          const a = at(i - 1, k),
            b = at(i, k),
            c = at(i + 1, k),
            d = at(i + 2, k);
          o.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t));
        }
        Q.push(o);
      }
    const T = Q.map((q, i) => {
      const a = Q[Math.max(0, i - 1)],
        b = Q[Math.min(Q.length - 1, i + 1)];
      return new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    });
    let N = new V3(0, 0, 1);
    if (Math.abs(T[0].z) > 0.8) N.set(1, 0, 0);
    const R = [];
    Q.forEach((q, i) => {
      N = N.clone().addScaledVector(T[i], -N.dot(T[i])).normalize();
      const B = new V3().crossVectors(T[i], N),
        r = Math.max(0.001, q[3]),
        o = [];
      for (let j = 0; j < seg; j++) {
        const a = (-j / seg) * TAU,
          c = Math.cos(a) * r * fl,
          s = Math.sin(a) * r;
        o.push([q[0] + N.x * c + B.x * s, q[1] + N.y * c + B.y * s, q[2] + N.z * c + B.z * s]);
      }
      R.push(o);
    });
    /* round ends */ const end = (i, d) => {
      const q = Q[i],
        t = T[i],
        r = q[3],
        a = R[i];
      return [0.45, 0.8, 0.97].map((k, u) => {
        const h = Math.sin([0.45, 0.92, 1.33][u]),
          c = Math.cos([0.45, 0.92, 1.33][u]);
        return a.map(p => [
          q[0] + (p[0] - q[0]) * c + t.x * d * r * h,
          q[1] + (p[1] - q[1]) * c + t.y * d * r * h,
          q[2] + (p[2] - q[2]) * c + t.z * d * r * h,
        ]);
      });
    };
    return skin(g, [...end(0, -1).reverse(), ...R, ...end(Q.length - 1, 1)]);
  };
  const loop = (cx, cy, cz, rx, ry, n = 20, a0 = 0, a1 = TAU, rz = 0) => {
    const P = [];
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n);
      P.push([cx + Math.sin(a) * rx, cy + Math.cos(a) * ry, cz + Math.cos(a) * rz]);
    }
    return P;
  };
  /* a string of flower heads along points */
  const beads = (g, P, r, step, cols, ink = K.flower) => {
    if (g.lo) {
      step *= 2;
      r *= 1.5;
    }
    let L = 0,
      k = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i],
        b = P[i + 1],
        d = hyp(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      while (L <= d) {
        const t = L / d,
          q = r * (0.88 + 0.24 * hash(k * 7 + i));
        g.mat(ink, cols[k % cols.length], 0.85);
        g.ball(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), q, q * 0.8, g.lo ? 4 : 7, g.lo ? 2 : 3, undefined, -0.96);
        L += step;
        k++;
      }
      L -= d;
    }
  };
  const MARI = [0xf08a14, 0xf5a21c, 0xe87810, 0xf7b52a];
  const gold = g => g.mat(K.brass, 0xf2c14a, 0.24, 0.85),
    clay = (g, c, r = 0.38) => g.mat(K.ceramic, c, r);
  /* a steamed sweet with its pleats */ const modak = (g, x, y, z, k) => {
    g.mat(K.ceramic, 0xf6ecd4, 0.6);
    const P = [
      [0.001, 0],
      [0.03, 0.003],
      [0.044, 0.018],
      [0.041, 0.036],
      [0.024, 0.054],
      [0.008, 0.07],
      [0.001, 0.076],
    ].map(p => [Math.max(0.0006, p[0] * k), y + p[1] * k]);
    g.push();
    g.sub(x, 0, z);
    g.lathe(0, 0, P, 14);
    g.mat(K.ceramic, 0xe2d2ae, 0.7);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      g.tube(
        [
          [Math.sin(a) * 0.0425 * k, y + 0.02 * k, Math.cos(a) * 0.0425 * k],
          [Math.sin(a) * 0.03 * k, y + 0.046 * k, Math.cos(a) * 0.03 * k],
          [Math.sin(a) * 0.008 * k, y + 0.07 * k, Math.cos(a) * 0.008 * k],
        ],
        0.0022 * k,
        3,
      );
    }
    g.pop();
  };
  FGEO._ = { skin, stack, blob, limb, loop, beads, gold, modak, MARI };

  /* ---------- the idol: painted clay in the traditional seated form, about 1.45 m with its crown. Feet of the seat at y = 0, looking at +z ---------- */
  FGEO.idol = g => {
    const SK = 0xf2bc92,
      YE = 0xf0a818,
      RE = 0xb5141e;
    /* the seat: a stepped base and a ring of lotus petals */ g.mat(K.paint, 0x8a1420, 0.4);
    g.box(-0.62, 0, -0.4, 0.62, 0.12, 0.52, 'd');
    gold(g);
    g.box(-0.635, 0.12, -0.415, 0.635, 0.145, 0.535);
    g.mat(K.paint, 0xa81a26, 0.4);
    g.box(-0.55, 0.145, -0.36, 0.55, 0.24, 0.46, 'd');
    gold(g);
    g.box(-0.56, 0.24, -0.37, 0.56, 0.26, 0.47);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU,
        s = Math.sin(a),
        c = Math.cos(a);
      g.mat(K.ceramic, i & 1 ? 0xe86a94 : 0xf596b2, 0.45);
      limb(
        g,
        [
          [s * 0.43, 0.275, 0.04 + c * 0.335, 0.034],
          [s * 0.515, 0.3, 0.04 + c * 0.415, 0.06],
          [s * 0.545, 0.365, 0.04 + c * 0.44, 0.006],
        ],
        8,
        3,
        0.38,
      );
    }
    g.mat(K.cotton, 0xc01c2c, 0.6);
    blob(g, 0, 0.3, 0.04, 0.47, 0.075, 0.37, 22, 8);
    const Y = 0.33;
    /* legs folded under a yellow dhoti, feet in front */ for (const s of [-1, 1]) {
      clay(g, YE, 0.5);
      limb(
        g,
        [
          [s * 0.1, Y + 0.1, 0.02, 0.125],
          [s * 0.27, Y + 0.1, 0.12, 0.13],
          [s * 0.43, Y + 0.075, 0.23, 0.105],
          [s * 0.36, Y + 0.055, 0.35, 0.085],
          [s * 0.2, Y + 0.045, 0.42, 0.07],
        ],
        12,
        4,
        0.92,
      );
      clay(g, RE, 0.5);
      limb(
        g,
        [
          [s * 0.215, Y + 0.046, 0.415, 0.0725],
          [s * 0.185, Y + 0.044, 0.424, 0.0715],
        ],
        12,
        1,
      );
      clay(g, SK);
      limb(
        g,
        [
          [s * 0.19, Y + 0.04, 0.42, 0.052],
          [s * 0.1, Y + 0.03, 0.455, 0.046],
          [s * 0.03 + (s > 0 ? 0.02 : -0.02), Y + 0.026, 0.475, 0.036],
        ],
        9,
        3,
        0.8,
      );
      for (let i = 0; i < 4; i++)
        g.ball(s * (0.055 - i * 0.008), Y + 0.045 - i * 0.013, 0.505 - i * 0.003, 0.013, 0.012, 6, 3, undefined, -0.9);
      gold(g);
      g.tube(
        loop(s * 0.172, Y + 0.043, 0.428, 0.012, 0.06, 14, 0, TAU, 0.0).map(p => [p[0], p[1], p[2] + (p[1] - Y - 0.043) * 0.0]),
        0.009,
        5,
      );
      /* knee folds */ clay(g, 0xd88f10, 0.55);
      for (let i = 0; i < 4; i++)
        g.tube(
          [
            [s * (0.24 + i * 0.05), Y + 0.205 - i * 0.018, 0.16 + i * 0.03],
            [s * (0.3 + i * 0.045), Y + 0.145 - i * 0.02, 0.29 + i * 0.018],
            [s * (0.3 + i * 0.04), Y + 0.075, 0.345 + i * 0.006],
          ],
          0.006,
          4,
        );
    }
    /* the hanging fold in front */ clay(g, YE, 0.5);
    limb(
      g,
      [
        [0, Y + 0.16, 0.3, 0.05],
        [0, Y + 0.06, 0.4, 0.075],
        [0, Y - 0.01, 0.47, 0.085],
        [0, Y - 0.06, 0.5, 0.06],
      ],
      10,
      3,
      0.3,
    );
    clay(g, RE, 0.5);
    g.tube(
      [
        [-0.085, Y - 0.035, 0.505],
        [0, Y - 0.06, 0.53],
        [0.085, Y - 0.035, 0.505],
      ],
      0.01,
      5,
    );
    /* belly, chest, shoulders */ clay(g, SK);
    stack(
      g,
      [
        [Y + 0.07, 0.2, 0.2, 0, 0.08],
        [Y + 0.1, 0.265, 0.262, 0, 0.095],
        [Y + 0.18, 0.305, 0.3, 0, 0.105],
        [Y + 0.27, 0.3, 0.295, 0, 0.105],
        [Y + 0.36, 0.262, 0.245, 0, 0.085],
        [Y + 0.44, 0.235, 0.2, 0, 0.055],
        [Y + 0.52, 0.235, 0.175, 0, 0.03],
        [Y + 0.58, 0.215, 0.155, 0, 0.015],
        [Y + 0.635, 0.15, 0.125, 0, 0.01],
        [Y + 0.68, 0.1, 0.1, 0, 0.01],
      ],
      24,
    );
    g.mat(K.ceramic, 0xb87a56, 0.5);
    g.ball(0, Y + 0.235, 0.402, 0.012, 0.014, 7, 4, undefined, -0.9);
    /* belt */ gold(g);
    g.tube(
      loop(0, 0, 0, 0.288, 0.284, 30).map(p => [p[0], Y + 0.115 + 0.012 * Math.cos(p[0] * 9), p[1] + 0.1]),
      0.017,
      6,
    );
    g.mat(K.jar, 0xc01c30, 0.15);
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.26;
      g.ball(Math.sin(a) * 0.296, Y + 0.122, 0.1 + Math.cos(a) * 0.292, 0.016, 0.016, 7, 4, undefined, -0.9);
    }
    /* four arms */ const arm = (P, r = [0.066, 0.06, 0.052, 0.046, 0.04]) => {
      clay(g, SK);
      limb(
        g,
        P.map((p, i) => [...p, r[Math.min(i, r.length - 1)]]),
        10,
        4,
      );
      const a = P[1],
        w = P[P.length - 1],
        v = P[P.length - 2],
        o = P[0],
        ring = (p, q, R) => {
          const t = new V3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(),
            n = new V3(0, 0, 1).cross(t).normalize(),
            b = new V3().crossVectors(t, n),
            L = [];
          for (let i = 0; i <= 14; i++) {
            const c = (i / 14) * TAU;
            L.push([
              p[0] + (n.x * Math.cos(c) + b.x * Math.sin(c)) * R,
              p[1] + (n.y * Math.cos(c) + b.y * Math.sin(c)) * R,
              p[2] + (n.z * Math.cos(c) + b.z * Math.sin(c)) * R,
            ]);
          }
          return L;
        };
      gold(g);
      g.tube(ring([lerp(o[0], a[0], 0.55), lerp(o[1], a[1], 0.55), lerp(o[2], a[2], 0.55)], a, 0.068), 0.012, 5);
      for (const k of [0.8, 0.92]) g.tube(ring([lerp(v[0], w[0], k), lerp(v[1], w[1], k), lerp(v[2], w[2], k)], w, 0.05), 0.009, 5);
    };
    /* his lower right: the open hand that gives courage */ arm([
      [-0.21, Y + 0.52, 0.04],
      [-0.33, Y + 0.37, 0.08],
      [-0.365, Y + 0.27, 0.17],
      [-0.335, Y + 0.29, 0.3],
      [-0.315, Y + 0.345, 0.375],
    ]);
    clay(g, SK);
    limb(
      g,
      [
        [-0.313, Y + 0.36, 0.385, 0.036],
        [-0.31, Y + 0.415, 0.4, 0.05],
        [-0.309, Y + 0.455, 0.403, 0.046],
      ],
      10,
      3,
      0.55,
    );
    for (let i = 0; i < 4; i++)
      limb(
        g,
        [
          [-0.343 + i * 0.023, Y + 0.465, 0.403, 0.0125],
          [-0.345 + i * 0.024, Y + 0.505, 0.405, 0.012],
          [-0.346 + i * 0.0245, Y + 0.535 - Math.abs(i - 1.4) * 0.008, 0.402, 0.0095],
        ],
        7,
        2,
      );
    limb(
      g,
      [
        [-0.268, Y + 0.415, 0.405, 0.014],
        [-0.247, Y + 0.445, 0.415, 0.013],
        [-0.24, Y + 0.47, 0.415, 0.01],
      ],
      7,
      2,
    );
    g.mat(K.ceramic, RE, 0.4);
    g.ball(-0.309, Y + 0.425, 0.428, 0.017, 0.017, 10, 4, undefined, -0.9);
    /* his lower left: a bowl of the hand with a modak, where the trunk reaches */ arm([
      [0.21, Y + 0.52, 0.04],
      [0.34, Y + 0.36, 0.09],
      [0.36, Y + 0.24, 0.19],
      [0.3, Y + 0.215, 0.31],
      [0.255, Y + 0.225, 0.375],
    ]);
    clay(g, SK);
    limb(
      g,
      [
        [0.25, Y + 0.225, 0.385, 0.036],
        [0.225, Y + 0.228, 0.425, 0.05],
        [0.215, Y + 0.24, 0.46, 0.04],
      ],
      10,
      3,
      0.6,
    );
    FGEO._.modak(g, 0.222, Y + 0.262, 0.435, 1.0);
    /* upper hands: the goad and the lotus */ arm(
      [
        [-0.2, Y + 0.56, 0.0],
        [-0.36, Y + 0.52, -0.03],
        [-0.47, Y + 0.52, 0.0],
        [-0.485, Y + 0.64, 0.06],
        [-0.475, Y + 0.72, 0.09],
      ],
      [0.058, 0.052, 0.046, 0.041, 0.036],
    );
    arm(
      [
        [0.2, Y + 0.56, 0.0],
        [0.36, Y + 0.52, -0.03],
        [0.47, Y + 0.52, 0.0],
        [0.485, Y + 0.64, 0.06],
        [0.475, Y + 0.72, 0.09],
      ],
      [0.058, 0.052, 0.046, 0.041, 0.036],
    );
    clay(g, SK);
    for (const s of [-1, 1]) blob(g, s * 0.473, Y + 0.755, 0.1, 0.04, 0.046, 0.036, 10, 6);
    gold(g);
    g.tube(
      [
        [-0.473, Y + 0.66, 0.118],
        [-0.473, Y + 0.98, 0.118],
      ],
      0.011,
      7,
    );
    limb(
      g,
      [
        [-0.473, Y + 0.9, 0.118, 0.012],
        [-0.525, Y + 0.93, 0.118, 0.013],
        [-0.56, Y + 0.88, 0.118, 0.01],
        [-0.548, Y + 0.845, 0.118, 0.004],
      ],
      7,
      4,
    );
    g.lathe(
      -0.473,
      0.118,
      [
        [0.014, Y + 0.97],
        [0.022, Y + 0.99],
        [0.012, Y + 1.03],
        [0.001, Y + 1.09],
      ],
      9,
    );
    g.mat(K.grass, 0x3f7a34, 0.7);
    g.tube(
      [
        [0.473, Y + 0.62, 0.115],
        [0.478, Y + 0.8, 0.118],
        [0.474, Y + 0.87, 0.115],
      ],
      0.008,
      5,
    );
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4,
        u = i < 9 ? 1 : 0.6,
        h = i < 9 ? 0.055 : 0.085;
      g.mat(K.ceramic, i < 9 ? 0xe86a96 : 0xf59ab6, 0.5);
      limb(
        g,
        [
          [0.474, Y + 0.87, 0.115, 0.01],
          [0.474 + Math.sin(a) * 0.045 * u, Y + 0.87 + h * 0.6, 0.115 + Math.cos(a) * 0.045 * u, 0.017],
          [0.474 + Math.sin(a) * 0.058 * u, Y + 0.87 + h * 1.25, 0.115 + Math.cos(a) * 0.058 * u, 0.003],
        ],
        6,
        2,
        0.4,
      );
    }
    /* ---- the head ---- */ clay(g, SK);
    stack(
      g,
      [
        [Y + 0.62, 0.085, 0.08, 0, 0.06],
        [Y + 0.66, 0.135, 0.125, 0, 0.085],
        [Y + 0.72, 0.172, 0.16, 0, 0.095],
        [Y + 0.79, 0.19, 0.172, 0, 0.09],
        [Y + 0.86, 0.188, 0.165, 0, 0.075],
        [Y + 0.92, 0.165, 0.145, 0, 0.06],
        [Y + 0.965, 0.11, 0.1, 0, 0.05],
        [Y + 0.985, 0.04, 0.04, 0, 0.05],
      ],
      24,
    );
    for (const s of [-1, 1]) {
      blob(g, s * 0.072, Y + 0.885, 0.15, 0.078, 0.07, 0.07, 14, 8);
      blob(g, s * 0.088, Y + 0.715, 0.175, 0.072, 0.066, 0.068, 14, 8);
    }
    limb(
      g,
      [
        [0, Y + 0.8, 0.175, 0.08],
        [0, Y + 0.73, 0.245, 0.083],
        [0, Y + 0.64, 0.29, 0.076],
        [0.005, Y + 0.545, 0.322, 0.068],
        [0.025, Y + 0.45, 0.352, 0.061],
        [0.07, Y + 0.375, 0.385, 0.054],
        [0.135, Y + 0.345, 0.415, 0.047],
        [0.195, Y + 0.365, 0.435, 0.041],
        [0.222, Y + 0.405, 0.442, 0.035],
        [0.212, Y + 0.435, 0.444, 0.031],
      ],
      14,
      4,
    );
    g.mat(K.ceramic, 0xc88a62, 0.5);
    for (let i = 0; i < 9; i++) {
      const y = Y + 0.7 - i * 0.03,
        z = 0.3335 + i * 0.0098,
        r = 0.05 - i * 0.0022;
      if (g.lo) break;
      g.tube(
        [
          [-r, y + 0.008, z - 0.0265],
          [-r * 0.55, y - 0.001, z + 0.0035],
          [0, y - 0.004, z + 0.0135],
          [r * 0.55, y - 0.001, z + 0.0035],
          [r, y + 0.008, z - 0.0265],
        ],
        0.0024,
        3,
      );
    }
    /* ears like open fans, pink inside, gold at the lobes */ for (const s of [-1, 1]) {
      const E = [
          [0.15, 0.07, 0.8, 0.06],
          [0.2, 0.13, 0.8, 0.045],
          [0.26, 0.178, 0.795, 0.02],
          [0.325, 0.196, 0.785, 0.0],
          [0.385, 0.175, 0.77, -0.01],
          [0.43, 0.12, 0.75, -0.012],
          [0.452, 0.045, 0.735, -0.01],
        ],
        ring = (k, off, t) =>
          E.map(([x, h, y, z]) => {
            const o = [];
            for (let j = 0; j < 16; j++) {
              const a = (j / 16) * TAU * s,
                c = Math.cos(a),
                q = Math.sin(a);
              o.push([
                s * x,
                Y + y + c * h * k * (c < 0 ? 1.12 : 1),
                z + off + q * t + (0.018 * Math.sin(c * 5 + x * 20) * (x - 0.15)) / 0.3,
              ]);
            }
            return o;
          });
      clay(g, SK);
      skin(g, s > 0 ? ring(1, 0, 0.016) : ring(1, 0, 0.016));
      clay(g, 0xe8928a, 0.5);
      skin(g, ring(0.8, 0.012, 0.009));
      gold(g);
      g.push();
      g.sub(s * 0.335, Y + 0.565, 0.01);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.075],
          [0.02, -0.06],
          [0.032, -0.03],
          [0.022, -0.012],
          [0.012, 0],
          [0.016, 0.012],
          [0.001, 0.02],
        ],
        10,
      );
      g.pop();
      g.mat(K.jar, 0xc01c30, 0.15);
      g.ball(s * 0.335, Y + 0.53, 0.04, 0.01, 0.012, 7, 4, undefined, -0.9);
    }
    /* tusks: one whole, one broken */ g.mat(K.ceramic, 0xf8f0dc, 0.3);
    limb(
      g,
      [
        [-0.08, Y + 0.69, 0.235, 0.022],
        [-0.108, Y + 0.64, 0.305, 0.02],
        [-0.128, Y + 0.62, 0.375, 0.012],
        [-0.136, Y + 0.625, 0.41, 0.004],
      ],
      9,
      4,
    );
    limb(
      g,
      [
        [0.08, Y + 0.69, 0.235, 0.022],
        [0.104, Y + 0.65, 0.29, 0.021],
        [0.108, Y + 0.645, 0.3, 0.02],
      ],
      9,
      2,
    );
    gold(g);
    for (const s of [-1, 1]) g.tube(loop(s * 0.092, Y + 0.668, 0.27, 0.023, 0.021, 12, 0, TAU, 0.01), 0.006, 5);
    /* eyes: long, half closed, looking a little down on whoever stands before him; brows, tilak */
    for (const s of [-1, 1]) {
      g.push();
      g.sub(s * 0.105, 0, 0.2125, s * 0.4);
      g.mat(K.ceramic, 0xfdf9f0, 0.15);
      blob(g, 0, Y + 0.808, 0, 0.044, 0.0225, 0.018, 14, 8);
      g.mat(K.ceramic, 0x3a1c0c, 0.1);
      blob(g, -s * 0.003, Y + 0.8045, 0.0125, 0.0165, 0.0165, 0.0075, 12, 6);
      g.mat(K.ceramic, 0x0c0604, 0.08);
      blob(g, -s * 0.003, Y + 0.8045, 0.0178, 0.0085, 0.0085, 0.0035, 9, 4);
      g.mat(K.ceramic, 0xffffff, 0.05);
      g.ball(-s * 0.003 + 0.0055, Y + 0.8115, 0.0195, 0.003, 0.003, 6, 3, undefined, -0.9);
      /* the lid */ clay(g, 0xeab088, 0.4);
      limb(
        g,
        [
          [-0.047, Y + 0.805, 0.002, 0.006],
          [-0.024, Y + 0.826, 0.0135, 0.0105],
          [0.004, Y + 0.8305, 0.0155, 0.0115],
          [0.028, Y + 0.823, 0.0115, 0.0095],
          [0.047, Y + 0.805, 0.0, 0.005],
        ],
        7,
        3,
      );
      g.mat(K.ceramic, 0x160c08, 0.35);
      g.tube(
        [
          [-0.053, Y + 0.803, 0.004],
          [-0.03, Y + 0.8195, 0.0195],
          [-0.004, Y + 0.824, 0.0245],
          [0.024, Y + 0.8175, 0.0185],
          [0.053, Y + 0.803, 0.002],
        ],
        0.003,
        4,
      );
      g.tube(
        [
          [-0.042, Y + 0.797, 0.008],
          [-0.014, Y + 0.7865, 0.0165],
          [0.014, Y + 0.7875, 0.0155],
          [0.042, Y + 0.797, 0.006],
        ],
        0.0014,
        3,
      );
      g.tube(
        [
          [-0.054, Y + 0.858, 0.002],
          [-0.022, Y + 0.88, 0.01],
          [0.016, Y + 0.882, 0.008],
          [0.052, Y + 0.862, -0.006],
        ],
        0.0052,
        5,
        0.003,
      );
      g.pop();
    }
    g.mat(K.ceramic, RE, 0.35);
    g.tube(
      [
        [-0.042, Y + 0.945, 0.188],
        [-0.037, Y + 0.885, 0.2275],
        [0, Y + 0.853, 0.2335],
        [0.037, Y + 0.885, 0.2275],
        [0.042, Y + 0.945, 0.188],
      ],
      0.007,
      5,
    );
    g.mat(K.ceramic, 0xf6c21e, 0.35);
    blob(g, 0, Y + 0.903, 0.2165, 0.014, 0.022, 0.012, 10, 5);
    /* ---- the crown ---- */ gold(g);
    g.lathe(
      0,
      0.052,
      [
        [0.186, Y + 0.935],
        [0.2, Y + 0.94],
        [0.204, Y + 0.985],
        [0.19, Y + 1.0],
        [0.18, Y + 1.03],
        [0.186, Y + 1.045],
        [0.166, Y + 1.07],
        [0.14, Y + 1.11],
        [0.146, Y + 1.122],
        [0.112, Y + 1.165],
        [0.08, Y + 1.205],
        [0.086, Y + 1.216],
        [0.05, Y + 1.25],
        [0.026, Y + 1.275],
        [0.034, Y + 1.29],
        [0.026, Y + 1.312],
        [0.008, Y + 1.345],
        [0.001, Y + 1.375],
      ],
      26,
    );
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        s = Math.sin(a),
        c = Math.cos(a);
      g.mat(K.jar, i & 1 ? 0xc01c30 : 0x1f8a4a, 0.12);
      g.ball(s * 0.205, Y + 0.963, 0.052 + c * 0.205, 0.0125, 0.0125, 7, 4, undefined, -0.9);
      g.mat(K.ceramic, 0xf4eede, 0.2);
      g.ball(s * 0.188, Y + 1.045, 0.052 + c * 0.188, 0.0075, 0.0075, 6, 3, undefined, -0.9);
    }
    gold(g);
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.3,
        s = Math.sin(a),
        c = Math.cos(a),
        h = 0.115 - Math.abs(i) * 0.013;
      limb(
        g,
        [
          [s * 0.198, Y + 0.985, 0.052 + c * 0.198, 0.024],
          [s * 0.206, Y + 0.985 + h * 0.5, 0.052 + c * 0.206, 0.03],
          [s * 0.192, Y + 0.985 + h * 1.15, 0.052 + c * 0.192, 0.003],
        ],
        7,
        2,
        0.4,
      );
    }
    g.mat(K.jar, 0xc01c30, 0.12);
    g.ball(0, Y + 1.035, 0.268, 0.018, 0.024, 10, 5, undefined, -0.95);
    /* sacred thread, necklace, garland of marigold and jasmine */ g.mat(K.ceramic, 0xf6eeda, 0.5);
    g.tube(
      [
        [0.165, Y + 0.6, 0.09],
        [0.15, Y + 0.5, 0.222],
        [0.08, Y + 0.4, 0.305],
        [-0.06, Y + 0.26, 0.398],
        [-0.19, Y + 0.16, 0.335],
        [-0.275, Y + 0.13, 0.19],
      ],
      0.006,
      5,
    );
    gold(g);
    for (const [r, y, d] of [
      [0.135, 0.61, 0.11],
      [0.165, 0.57, 0.155],
    ])
      g.tube(
        loop(0, 0, 0, r, d, 18, -1.75, 1.75).map(p => [p[0], Y + y - (p[1] + d) * 0.42, 0.075 + p[1] * 0.95 + 0.045]),
        0.011,
        6,
      );
    beads(
      g,
      [
        [-0.225, Y + 0.605, 0.045],
        [-0.262, Y + 0.48, 0.13],
        [-0.255, Y + 0.36, 0.28],
        [-0.19, Y + 0.245, 0.39],
        [-0.1, Y + 0.185, 0.437],
        [0, Y + 0.165, 0.45],
        [0.1, Y + 0.185, 0.437],
        [0.185, Y + 0.235, 0.4],
        [0.255, Y + 0.36, 0.285],
        [0.262, Y + 0.48, 0.13],
        [0.225, Y + 0.605, 0.045],
      ],
      0.029,
      0.043,
      MARI,
    );
    beads(
      g,
      [
        [-0.17, Y + 0.63, 0.1],
        [-0.2, Y + 0.5, 0.215],
        [-0.15, Y + 0.395, 0.325],
        [-0.075, Y + 0.335, 0.385],
        [0, Y + 0.318, 0.4],
        [0.075, Y + 0.335, 0.385],
        [0.15, Y + 0.395, 0.325],
        [0.2, Y + 0.5, 0.215],
        [0.17, Y + 0.63, 0.1],
      ],
      0.015,
      0.025,
      [0xfaf6e6, 0xfaf6e6, 0xfaf6e6, 0xfaf6e6, 0xd02030],
    );
    /* the red stole over both shoulders */ g.mat(K.cotton, RE, 0.5);
    for (const s of [-1, 1]) {
      limb(
        g,
        [
          [s * 0.15, Y + 0.655, -0.05, 0.05],
          [s * 0.245, Y + 0.625, 0.0, 0.06],
          [s * 0.3, Y + 0.5, -0.02, 0.062],
          [s * 0.4, Y + 0.33, -0.04, 0.07],
          [s * 0.47, Y + 0.14, 0.02, 0.08],
          [s * 0.5, Y - 0.04, 0.08, 0.085],
        ],
        9,
        4,
        0.24,
      );
      gold(g);
      g.tube(
        [
          [s * 0.418, Y - 0.055, 0.085],
          [s * 0.5, Y - 0.065, 0.1],
          [s * 0.582, Y - 0.05, 0.075],
        ],
        0.009,
        4,
      );
      g.mat(K.cotton, RE, 0.5);
    }
  };
  /* the arch of light behind him */
  FGEO.halo = g => {
    g.mat(K.cotton, 0x7a1022, 0.7);
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 1.02, -0.3));
    g.cyl(0, -0.012, 0, 0.66, 0.012, 0.66, 40);
    g.mtx(null);
    gold(g);
    for (const [r, w] of [
      [0.665, 0.024],
      [0.585, 0.01],
      [0.44, 0.008],
    ])
      g.tube(loop(0, 1.02, -0.285, r, r, 48), w, 7);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30 - 0.5) * TAU * 0.86,
        s = Math.sin(a),
        c = Math.cos(a),
        R = 0.7;
      if (1.02 + c * R < 0.35) continue;
      gold(g);
      limb(
        g,
        [
          [s * (R - 0.02), 1.02 + c * (R - 0.02), -0.285, 0.02],
          [s * (R + 0.05), 1.02 + c * (R + 0.05), -0.285, 0.04],
          [s * (R + 0.125), 1.02 + c * (R + 0.125), -0.285, 0.003],
        ],
        7,
        2,
        0.35,
      );
      g.mat(K.jar, i & 1 ? 0xc01c30 : 0x1f7ac0, 0.15);
      g.ball(s * (R + 0.045), 1.02 + c * (R + 0.045), -0.268, 0.013, 0.013, 7, 3, undefined, -0.9);
      g.mat(K.plastic, 0xffd890, 0.3, 0, 1);
      g.ball(s * 0.625, 1.02 + c * 0.625, -0.268, 0.013, 0.013, 6, 3, undefined, -0.9);
    }
    gold(g);
    for (const s of [-1, 1]) {
      g.lathe(
        s * 0.62,
        -0.285,
        [
          [0.05, 0.26],
          [0.06, 0.3],
          [0.036, 0.36],
          [0.034, 0.84],
          [0.052, 0.9],
          [0.03, 0.94],
        ],
        14,
      );
    }
    g.pop();
  };
}
{
  const { stack, blob, limb, loop, beads, gold, MARI } = FGEO._,
    flame = (g, x, y, z, k = 1) => {
      g.mat(K.plastic, 0xffa838, 0.3, 0, 0.55);
      g.lathe(
        x,
        z,
        [
          [0.0045 * k, y],
          [0.0095 * k, y + 0.012 * k],
          [0.008 * k, y + 0.024 * k],
          [0.001 * k, y + 0.046 * k],
        ].filter((_, i) => !g.lo || i !== 1),
        g.lo ? 3 : 6,
      );
    };
  /* the same bulb everywhere: four sides, so a street of them costs little */ const bulb = (g, x, y, z, r, c) => {
      g.mat(K.plastic, c, 0.3, 0, 0.8);
      if (g.lo) {
        g.lathe(
          x,
          z,
          [
            [0.0008, y],
            [r * 1.15, y - r * 1.2],
            [0.0008, y - r * 2.6],
          ],
          3,
        );
        return;
      }
      g.lathe(
        x,
        z,
        [
          [r * 0.4, y],
          [r, y - r * 1.0],
          [r * 0.75, y - r * 2.0],
          [0.001, y - r * 2.6],
        ],
        4,
      );
    },
    sag = (a, b, d, n) => {
      const P = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        P.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - d * 4 * t * (1 - t), lerp(a[2], b[2], t)]);
      }
      return P;
    };
  const BU = [0xffd27a, 0xff5a4a, 0x5adf6a, 0x5aa8ff, 0xffd27a, 0xff8ad0];
  /* pleated cloth from (x0, y0) to (x1, y1) at depth z; w: depth of a pleat, n pleats */ const drape = (
    g,
    x0,
    x1,
    y1,
    y0,
    z,
    n,
    w,
    o = {},
  ) => {
    const nu = g.lo ? n : n * 4,
      f = u => Math.sin(u * n * TAU) * w;
    g.sheet(
      nu,
      o.v || 4,
      (u, v) => {
        const t = o.tie
            ? 1 - o.tie * Math.sin((Math.min(1, v / o.at) * PI) / 2) * (v < o.at ? 1 : 1 - (0.55 * (v - o.at)) / (1 - o.at))
            : 1,
          c = o.to ?? 0.5,
          x = lerp(x0, x1, c + (u - c) * t);
        return [
          x,
          lerp(y1, y0, v) - (o.sag || 0) * 4 * u * (1 - u) * (1 - (o.flat || 0) * v),
          z + f(u) * (0.35 + 0.65 * v),
          0.82 + 0.18 * Math.cos(u * n * TAU),
          0,
        ];
      },
      (u, v) => [u * (x1 - x0) * 1.4, v * (y1 - y0)],
      { back: true },
    );
  };
  /* ---------- the pandal: 4.8 m wide, 3.2 m deep, open in front. The idol stands on the stage at (0, .78, -.62) ---------- */
  FGEO.pandal = g => {
    const W = 2.4,
      B = -1.75,
      F = 1.35,
      H = 4.25,
      S = 0.78,
      SF = 0.62;
    g.mat(K.timber, 0xb89468, 0.8);
    g.box(-W + 0.1, 0, B + 0.1, W - 0.1, S - 0.03, SF - 0.06, 'd');
    g.mat(K.towel, 0xa01420, 0.95);
    g.box(-W + 0.05, S - 0.03, B + 0.05, W - 0.05, S, SF);
    /* skirt of the stage with a gold hem */ g.mat(K.cotton, 0x8a1230, 0.7);
    drape(g, -W + 0.05, W - 0.05, S, 0.02, SF + 0.02, 26, 0.022);
    for (const s of [-1, 1]) {
      g.push();
      g.sub(s * (W - 0.05), 0, (B + SF) / 2, (s * PI) / 2);
      drape(g, -(SF - B) / 2, (SF - B) / 2, S, 0.02, 0.02, 13, 0.022);
      g.pop();
    }
    g.mat(K.brass, 0xf0c050, 0.35, 0.8);
    g.box(-W + 0.04, S - 0.05, SF + 0.01, W - 0.04, S + 0.006, SF + 0.045);
    g.mat(K.cotton, 0xf0b41e, 0.6);
    drape(g, -W + 0.05, W - 0.05, S - 0.05, S - 0.24, SF + 0.055, 13, 0.016, { sag: 0, v: 2 });
    /* three steps to the lamp and the plates */ for (let i = 0; i < 2; i++) {
      g.mat(K.towel, i ? 0xb01824 : 0xa01420, 0.95);
      g.box(-0.75, 0, SF + 0.06, 0.75, 0.25 * (2 - i), SF + 0.38 + i * 0.3, 'd');
    }
    /* posts wound with cloth */ for (const x of [-W, W])
      for (const z of [B, F]) {
        g.mat(K.cotton, 0xf2b61e, 0.6);
        g.lathe(
          x,
          z,
          [
            [0.075, 0],
            [0.075, H + 0.25],
          ],
          g.lo ? 6 : 10,
        );
        g.mat(K.cotton, 0xb5141e, 0.6);
        const P = [];
        for (let i = 0; i <= (g.lo ? 24 : 60); i++) {
          const t = i / (g.lo ? 24 : 60),
            a = t * TAU * 7;
          P.push([x + Math.sin(a) * 0.066, 0.1 + t * (H - 0.1), z + Math.cos(a) * 0.066]);
        }
        g.tube(P, 0.026, 4);
        g.mat(K.brass, 0xf0c050, 0.3, 0.9);
        g.lathe(
          x,
          z,
          [
            [0.13, 0],
            [0.13, 0.06],
            [0.09, 0.12],
          ],
          10,
        );
        g.lathe(
          x,
          z,
          [
            [0.08, H - 0.06],
            [0.13, H],
            [0.1, H + 0.08],
          ],
          10,
        );
      }
    g.mat(K.bamboo, 0xc8a060, 0.7);
    for (const [a, b] of [
      [
        [-W, H, F],
        [W, H, F],
      ],
      [
        [-W, H, B],
        [W, H, B],
      ],
      [
        [-W, H, B],
        [-W, H, F],
      ],
      [
        [W, H, B],
        [W, H, F],
      ],
    ])
      g.tube([a, b], 0.035, 6);
    /* back wall: maroon in the middle, gold at the sides, white and gold swags above */ g.mat(K.cotton, 0x6a1030, 0.75);
    drape(g, -1.35, 1.35, H - 0.02, S, B + 0.1, 18, 0.035);
    g.mat(K.cotton, 0xe8a81a, 0.65);
    for (const s of [-1, 1]) drape(g, s < 0 ? -W : 1.25, s < 0 ? -1.25 : W, H - 0.02, S, B + 0.13, 8, 0.035);
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 4 + k; i++) {
        const n = 4 + k,
          x0 = -W + 0.1 + (i / n) * (W * 2 - 0.2),
          x1 = x0 + (W * 2 - 0.2) / n;
        g.mat(K.cotton, k ? 0xf6efe0 : 0xf2b61e, 0.6);
        drape(g, x0, x1, H - 0.04 + k * 0.02, H - 0.46 + k * 0.1, B + 0.22 + k * 0.05, 3, 0.02, { sag: 0.26, v: 3, flat: 0.3 });
      }
    /* side walls, tied back at half height */ for (const s of [-1, 1])
      for (const [c, z0, z1, to] of [
        [0xb5141e, B, B + 1.3, 0],
        [0xf2b61e, F - 1.05, F, 1],
      ]) {
        g.push();
        g.sub(s * (W - 0.03), 0, 0, -PI / 2);
        g.mat(K.cotton, c, 0.65);
        drape(g, z0, z1, H - 0.02, 0.1, -0.02 * s, 7, 0.035, { tie: 0.62, at: 0.55, to, v: 9 });
        g.pop();
      }
    /* ceiling: strips running up to a gathered middle */ const n = g.lo ? 12 : 24,
      top = [0, H + 0.62, -0.2],
      rim = i => {
        const a = (i / n) * TAU,
          s = Math.sin(a),
          c = Math.cos(a),
          k = 1 / Math.max(Math.abs(s) / W, Math.abs(c) / ((F - B) / 2));
        return [s * k, H + 0.02, (F + B) / 2 + c * k];
      };
    for (let i = 0; i < n; i++) {
      const a = rim(i),
        b = rim(i + 1);
      g.mat(K.cotton, i & 1 ? 0xb5141e : 0xf4b41c, 0.65);
      const P = (p, t) => [lerp(p[0], top[0], t), lerp(p[1], top[1], t) - 0.16 * Math.sin(t * PI), lerp(p[2], top[2], t)];
      for (let k = 0; k < 4; k++) {
        const t0 = k / 4,
          t1 = ((k + 1) / 4) * 0.985 + 0.0,
          q = [P(a, t0), P(b, t0), P(b, Math.min(0.96, t1)), P(a, Math.min(0.96, t1))];
        g.quad(q[1], q[0], q[3], q[2]);
        g.quad(q[0], q[1], q[2], q[3]);
      }
    }
    gold(g);
    g.lathe(
      0,
      -0.2,
      [
        [0.001, H + 0.42],
        [0.1, H + 0.44],
        [0.14, H + 0.5],
        [0.1, H + 0.56],
      ],
      12,
    );
    /* scalloped edge with a fringe */ for (const [ax, az, bx, bz, m, yw] of [
      [-W, F, W, F, 12, 0],
      [W, F, W, B, 8, PI / 2],
      [-W, B, -W, F, 8, -PI / 2],
    ])
      for (let i = 0; i < m; i++) {
        const u0 = i / m,
          u1 = (i + 1) / m,
          X = u => lerp(ax, bx, u),
          Z = u => lerp(az, bz, u),
          e = 0.05,
          ox = Math.sin(yw) * e,
          oz = Math.cos(yw) * e,
          col = [0xf4b41c, 0xb5141e, 0xf6efe0][i % 3],
          y = H + 0.1;
        const Q = [];
        for (let k = 0; k <= 5; k++) {
          const u = lerp(u0, u1, k / 5);
          Q.push([X(u) + ox, y - 0.14 - 0.24 * Math.sin((k / 5) * PI), Z(u) + oz]);
        }
        g.mat(K.cotton, col, 0.6);
        for (let k = 0; k < 5; k++) {
          const a = Q[k],
            b = Q[k + 1];
          g.quad(a, b, [b[0], y, b[2]], [a[0], y, a[2]]);
          g.quad(b, a, [a[0], y, a[2]], [b[0], y, b[2]]);
        }
        g.mat(K.brass, 0xf0c050, 0.35, 0.8);
        g.tube(Q, 0.01, 4);
      }
    /* garlands: swags along the front, falls at the posts, strings behind the idol */ for (let i = 0; i < 6; i++) {
      const x0 = -W + (i * W) / 3,
        x1 = x0 + W / 3;
      beads(
        g,
        sag([x0, H - 0.22, F + 0.1], [x1, H - 0.22, F + 0.1], 0.34, 8),
        0.036,
        0.062,
        i & 1 ? [0xf5a21c, 0xf7b52a] : [0xe87810, 0xf08a14],
      );
    }
    for (const x of [-W, W])
      for (const q of [-0.12, 0.12])
        beads(
          g,
          [
            [x + q, H - 0.2, F + 0.12],
            [x + q, H - 1.75 - q, F + 0.12],
          ],
          0.034,
          0.06,
          [0xf5a21c, 0xf5a21c, 0xf5a21c, 0xe05010],
        );
    for (let i = 0; i < 9; i++) {
      const x = -1.2 + i * 0.3;
      if (Math.abs(x) < 0.1) continue;
      beads(
        g,
        [
          [x, H - 0.5, B + 0.3],
          [x, H - 1.35 - 0.5 * Math.abs(x), B + 0.3],
        ],
        0.026,
        0.046,
        i & 1 ? [0xfaf6e6, 0xfaf6e6, 0xfaf6e6, 0xd02030] : [0xf5a21c, 0xf08a14],
      );
    }
    /* light: strings along the eaves and down the posts, a lamp above him */ for (let i = 0; i < 40; i++) {
      const t = i / 39;
      bulb(g, lerp(-W, W, t), H - 0.02 - 0.05 * Math.abs(Math.sin(t * 20)), F + 0.14, 0.017, BU[i % 6]);
    }
    for (const x of [-W, W])
      for (let i = 0; i < 22; i++) {
        const a = i * 1.1;
        bulb(g, x + Math.sin(a) * 0.11, H - 0.2 - i * 0.17, F + Math.cos(a) * 0.11, 0.015, BU[i % 6]);
      }
    g.mat(K.metal, 0x8a8e90, 0.4, 0.6);
    g.lathe(
      0,
      0.35,
      [
        [0.02, H + 0.1],
        [0.1, H - 0.02],
        [0.12, H - 0.1],
      ],
      10,
    );
    g.mat(K.plastic, 0xffe6b0, 0.3, 0, 1);
    g.disc(0, H - 0.1, 0.35, 0.11, 10, -1);
    /* standing lamps, plates of modak, fruit, the pot with its coconut */ for (const x of [-1.28, 1.28]) {
      const y = S;
      g.mat(K.brass, 0xe8b440, 0.22, 0.9);
      g.lathe(
        x,
        0.22,
        [
          [0.15, y],
          [0.15, y + 0.03],
          [0.06, y + 0.07],
          [0.03, y + 0.12],
          [0.045, y + 0.18],
          [0.022, y + 0.24],
          [0.018, y + 0.62],
          [0.04, y + 0.66],
          [0.018, y + 0.7],
          [0.03, y + 0.74],
          [0.1, y + 0.78],
          [0.115, y + 0.8],
          [0.03, y + 0.79],
          [0.012, y + 0.84],
          [0.02, y + 0.9],
          [0.001, y + 0.98],
        ],
        g.lo ? 8 : 16,
      );
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        flame(g, x + Math.sin(a) * 0.098, y + 0.8, 0.22 + Math.cos(a) * 0.098, 1.35);
      }
      beads(
        g,
        [
          [x - 0.05, y + 0.72, 0.26],
          [x, y + 0.5, 0.285],
          [x + 0.05, y + 0.72, 0.26],
        ],
        0.014,
        0.024,
        [0xf5a21c, 0xfaf6e6],
      );
    }
    const plate = (x, y, z, r) => {
        g.mat(K.brass, 0xe8c050, 0.25, 0.9);
        g.lathe(
          x,
          z,
          [
            [0.001, y + 0.006],
            [r * 0.8, y + 0.006],
            [r, y + 0.028],
            [r * 0.98, y + 0.03],
            [r * 0.8, y + 0.012],
          ],
          g.lo ? 9 : 18,
        );
      },
      pile = (x, y, z, k) => {
        let i = 0;
        for (let L = 0; L < (g.lo ? 2 : 4); L++) {
          const m = [9, 6, 3, 1][L],
            r = [0.115, 0.075, 0.04, 0][L];
          for (let q = 0; q < m; q++, i++) {
            const a = (q / m) * TAU + L;
            if (g.lo) {
              g.mat(K.ceramic, 0xf6ecd4, 0.6);
              g.ball(x + Math.sin(a) * r, y + 0.03 + L * 0.045, z + Math.cos(a) * r, 0.036, 0.036, 5, 2, undefined, -0.6);
            } else FGEO._.modak(g, x + Math.sin(a) * r * k, y + 0.01 + L * 0.047, z + Math.cos(a) * r * k, 0.95);
          }
        }
      };
    plate(-0.42, S, 0.32, 0.19);
    pile(-0.42, S, 0.32, 1);
    plate(0.42, S, 0.32, 0.19);
    pile(0.42, S, 0.32, 1);
    plate(0, 0.5, 0.84, 0.17);
    flame(g, 0, 0.53, 0.84, 2.0);
    beads(
      g,
      loop(0, 0, 0, 0.12, 0.12, 14).map(p => [p[0], 0.52, 0.84 + p[1]]),
      0.02,
      0.034,
      [0xf5a21c, 0xd02030, 0xfaf6e6],
    );
    g.mat(K.ceramic, 0xf2cc2a, 0.5);
    for (let i = 0; i < 7; i++)
      limb(
        g,
        [
          [-0.86 + i * 0.028, S + 0.02, 0.4, 0.01],
          [-0.88 + i * 0.034, S + 0.035, 0.34, 0.018],
          [-0.88 + i * 0.036, S + 0.075, 0.27, 0.018],
          [-0.86 + i * 0.026, S + 0.1, 0.23, 0.007],
        ],
        7,
        2,
      );
    for (let i = 0; i < 5; i++) {
      g.mat(K.fruit, 0xffffff, 0.4);
      g.mat(K.ceramic, [0xc8202a, 0xd84a22, 0xc8202a, 0x9aba3a, 0xd06a1a][i], 0.35);
      blob(g, 0.8 + (i % 3) * 0.085, S + 0.045 + (i > 2 ? 0.06 : 0), 0.32 + (i > 2 ? 0.02 : 0) + (i & 1) * 0.03, 0.044, 0.042, 0.044, 9, 5);
    }
    for (const x of [-1.05, 1.08]) {
      g.mat(K.brass, 0xe8b440, 0.22, 0.9);
      g.lathe(
        x,
        0.42,
        [
          [0.045, S],
          [0.095, S + 0.05],
          [0.105, S + 0.11],
          [0.07, S + 0.17],
          [0.085, S + 0.2],
        ],
        g.lo ? 8 : 14,
      );
      g.mat(K.grass, 0x3a7a30, 0.6);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        limb(
          g,
          [
            [x + Math.sin(a) * 0.05, S + 0.19, 0.42 + Math.cos(a) * 0.05, 0.012],
            [x + Math.sin(a) * 0.11, S + 0.27, 0.42 + Math.cos(a) * 0.11, 0.03],
            [x + Math.sin(a) * 0.15, S + 0.31, 0.42 + Math.cos(a) * 0.15, 0.004],
          ],
          6,
          2,
          0.2,
        );
      }
      g.mat(K.coir, 0x8a5a30, 0.95);
      blob(g, x, S + 0.275, 0.42, 0.07, 0.088, 0.07, 10, 6);
      g.mat(K.ceramic, 0xb5141e, 0.4);
      g.ball(x, S + 0.3, 0.488, 0.014, 0.014, 6, 3, undefined, -0.9);
    }
  };

  /* ---------- lamps and lanterns ---------- */
  FGEO.diya = g => {
    for (let i = 0; i < 5; i++) {
      const x = -0.8 + i * 0.4 + 0.05 * (hash(i * 3) - 0.5);
      g.mat(K.terra, 0xc8683a, 0.85);
      g.push();
      g.sub(x, 0, 0.02 * (i & 1), hash(i) * 6);
      if (g.lo)
        g.lathe(
          0,
          0,
          [
            [0.03, 0],
            [0.055, 0.03],
            [0.001, 0.018],
          ],
          5,
        );
      else {
        g.lathe(
          0,
          0,
          [
            [0.001, 0],
            [0.03, 0],
            [0.052, 0.02],
            [0.055, 0.032],
            [0.044, 0.03],
            [0.03, 0.018],
            [0.001, 0.016],
          ],
          9,
        );
        g.mat(K.terra, 0xb85a30, 0.85);
        limb(
          g,
          [
            [0, 0.024, 0.04, 0.014],
            [0, 0.03, 0.062, 0.01],
          ],
          6,
          1,
        );
      }
      flame(g, 0, 0.03, 0.06, g.lo ? 1.5 : 1.1);
      g.mat(K.plastic, 0xffa838, 0.4, 0, 0.05);
      g.disc(0, 0.0235, 0, 0.036, 8);
      g.pop();
    }
  };
  /* akash kandil, hung from balconies: an eight-sided one with paper tails, a star, a pleated globe. Painted white: every copy gets its own colour */
  const tails = (g, r, y, n, l, tint) => {
    if (g.lo) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        x = Math.sin(a) * r,
        z = Math.cos(a) * r,
        w = (r * 2.2) / n;
      g.mat(K.sheet, i & 1 ? tint : 0xffe9a8, 0.8, 0, 0.025);
      g.sway(0.0);
      const q = l * (0.85 + 0.3 * hash(i * 5));
      g.push();
      g.sub(x, 0, z, a);
      const m = g.lo ? 1 : 3;
      for (let k = 0; k < m; k++) {
        const y0 = y - (q * k) / m,
          y1 = y - (q * (k + 1)) / m,
          d = 0.02 * Math.sin(i + k);
        g.sway(((k + 1) / 3) * 0.6);
        g.quad([-w, y1, d], [w, y1, d], [w, y0, 0.0], [-w, y0, 0.0]);
        g.quad([w, y1, d], [-w, y1, d], [-w, y0, 0.0], [w, y0, 0.0]);
      }
      g.sway(0);
      g.pop();
    }
  };
  const kandil0 = (g, tint) => {
    g.mat(K.rope, 0x3a3a3a, 0.9);
    g.tube(
      [
        [0, 0.75, 0],
        [0, 0, 0],
      ],
      0.004,
      3,
    );
    g.mat(K.sheet, tint, 0.7, 0, 0.075);
    g.lathe(
      0,
      0,
      [
        [0.05, 0],
        [0.17, -0.09],
        [0.17, -0.29],
        [0.05, -0.38],
      ],
      8,
      0,
      TAU,
      false,
    );
    if (!g.lo) g.mat(K.brass, 0xf0c050, 0.35, 0.7);
    if (!g.lo)
      for (const [r, y] of [
        [0.172, -0.09],
        [0.172, -0.29],
      ])
        g.tube(
          loop(0, 0, 0, r, r, 8).map(p => [p[0], y, p[1]]),
          0.008,
          4,
        );
    if (!g.lo)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU,
          s = Math.sin(a),
          c = Math.cos(a);
        g.tube(
          [
            [s * 0.172, -0.09, c * 0.172],
            [s * 0.172, -0.29, c * 0.172],
          ],
          0.006,
          3,
        );
      }
    tails(g, 0.11, -0.33, 10, 0.55, tint);
  };
  const kandil1 = (g, tint) => {
    g.mat(K.rope, 0x3a3a3a, 0.9);
    g.tube(
      [
        [0, 0.6, 0],
        [0, 0.3, 0],
      ],
      0.004,
      3,
    );
    const P = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU,
        r = i & 1 ? 0.125 : 0.32;
      P.push([Math.sin(a) * r, Math.cos(a) * r]);
    }
    for (let i = 0; i < 10; i++) {
      const a = P[i],
        b = P[(i + 1) % 10];
      g.mat(K.sheet, i & 1 ? tint : 0xfff0c0, 0.7, 0, 0.075);
      g.quad([a[0], a[1], 0], [a[0], a[1], 0], [0, 0, 0.115], [b[0], b[1], 0]);
      g.quad([b[0], b[1], 0], [0, 0, 0.115], [a[0], a[1], 0], [a[0], a[1], 0]);
      g.quad([b[0], b[1], 0], [b[0], b[1], 0], [0, 0, -0.115], [a[0], a[1], 0]);
    }
    tails(g, 0.05, -0.24, 6, 0.42, tint);
  };
  const kandil2 = (g, tint) => {
    g.mat(K.rope, 0x3a3a3a, 0.9);
    g.tube(
      [
        [0, 0.7, 0],
        [0, 0, 0],
      ],
      0.004,
      3,
    );
    const R = [],
      nk = g.lo ? 4 : 8,
      nj = g.lo ? 8 : 20;
    for (let k = 0; k <= nk; k++) {
      const a = (k / nk) * PI,
        r = Math.max(0.02, Math.sin(a)) * 0.19,
        o = [];
      for (let j = 0; j < nj; j++) {
        const b = (j / nj) * TAU,
          q = r * (j & 1 ? 0.9 : 1);
        o.push([Math.sin(b) * q, -0.17 + Math.cos(a) * 0.17, Math.cos(b) * q]);
      }
      R.push(o);
    }
    g.mat(K.sheet, tint, 0.7, 0, 0.075);
    FGEO._.skin(g, R.reverse());
    tails(g, 0.06, -0.33, 7, 0.38, tint);
  };
  /* they hang in threes, each house its own */ const kand = [kandil0, kandil1, kandil2],
    KC = [
      [0xf0384a, 0xf6b41e, 0x3aa858],
      [0xf07a1e, 0x4a6ae0, 0xe84a9a],
      [0xf6d03a, 0xd8304a, 0x2aa0b0],
    ];
  [0, 1, 2].forEach(v => {
    FGEO['kand' + v] = g => {
      for (let i = 0; i < 3; i++) {
        g.push();
        g.sub((i - 1) * 1.25, -0.12 * (i === 1 ? 1 : 0), 0.05 * (i & 1), i * 0.7 + v);
        kand[(i + v) % 3](g, KC[v][i]);
        g.pop();
      }
    };
  });
  /* a curtain of bulbs for a house front, 1.2 m wide and 2.9 m long */
  const ladi = (g, cs) => {
    if (g.lo) {
      for (let i = 0; i < 4; i++)
        for (let q = 0; q < 6; q++)
          bulb(g, -0.45 + i * 0.3, -0.12 - (q * (2.35 + 0.45 * hash(i * 7))) / 5, 0.004, 0.024, cs[i % cs.length]);
      return;
    }
    g.mat(K.cable, 0x1c241c, 0.8);
    g.tube(
      [
        [-0.6, 0, 0],
        [0.6, 0, 0],
      ],
      0.004,
      3,
    );
    for (let i = 0; i < 4; i++) {
      const x = -0.45 + i * 0.3,
        l = 2.45 + 0.45 * hash(i * 7);
      g.mat(K.cable, 0x1c241c, 0.8);
      g.tube(
        [
          [x, 0, 0],
          [x, -l, 0],
        ],
        0.0022,
        3,
      );
      const n = 13;
      for (let q = 0; q < n; q++) bulb(g, x, -0.12 - (q * (l - 0.15)) / (n - 1), 0.004, 0.014, cs[i % cs.length]);
    }
  };
  FGEO.ladi0 = g => ladi(g, [0xffc060]);
  FGEO.ladi1 = g => ladi(g, [0xff5a4a, 0x5adf6a, 0x5aa8ff, 0xffd27a]);
  FGEO.ladi2 = g => ladi(g, [0x7aff9a, 0xfff0d0]);
  /* across a lane, 8 m wide at scale 1: a rope with bulbs and paper pennants */
  FGEO.across = g => {
    const P = sag([-4, 0, 0], [4, 0, 0], 0.55, g.lo ? 5 : 12);
    g.mat(K.rope, 0xb8a070, 0.9);
    g.tube(P, 0.006, 3);
    const C = [0xf2a01e, 0xe0302a, 0xf6efe0, 0x3a9a4a, 0x2a7ac8];
    for (let i = 0; i < 40; i++) {
      if (g.lo && (i & 3) > 1) continue;
      const t = (i + 0.5) / 40,
        y = -0.55 * 4 * t * (1 - t),
        x = lerp(-4, 4, t);
      if (i & 1) bulb(g, x, y - 0.006, 0, 0.016, BU[(i >> 1) % 6]);
      else {
        g.mat(K.sheet, C[(i >> 1) % 5], 0.85, 0, 0.08);
        g.sway(0.4);
        g.quad([x - 0.075, y - 0.01, 0], [x, y - 0.2, 0.01], [x, y - 0.2, 0.01], [x + 0.075, y - 0.01, 0]);
        g.quad([x + 0.075, y - 0.01, 0], [x, y - 0.2, 0.01], [x, y - 0.2, 0.01], [x - 0.075, y - 0.01, 0]);
        g.sway(0);
      }
    }
  };
  /* crescent and stars in bulbs on a wire frame, to hang across a lane */
  FGEO.chand = g => {
    const O = loop(0, 0, 0, 0.62, 0.62, g.lo ? 12 : 26, 0.62, TAU - 0.62),
      I = loop(0.2, 0.0, 0, 0.47, 0.47, g.lo ? 9 : 22, 0.86, TAU - 0.86);
    g.mat(K.metal, 0x8a8e90, 0.5, 0.6);
    g.tube([...O, ...I.slice().reverse(), O[0]], 0.01, g.lo ? 3 : 4);
    for (const [L, n] of g.lo
      ? [
          [O, 14],
          [I, 9],
        ]
      : [
          [O, 26],
          [I, 18],
        ])
      for (let i = 0; i <= n; i++) {
        const p = L[Math.round((i * (L.length - 1)) / n)];
        bulb(g, p[0], p[1] + 0.03, 0.012, 0.021, 0xfff0c0);
      }
    const st = (x, y, r) => {
      const P = [];
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * TAU,
          q = i & 1 ? r * 0.42 : r;
        P.push([x + Math.sin(a) * q, y + Math.cos(a) * q, 0]);
      }
      g.mat(K.metal, 0x8a8e90, 0.5, 0.6);
      if (!g.lo) g.tube(P, 0.008, 4);
      for (let i = 0; i < 10; i++)
        for (const t of g.lo ? [0] : [0, 0.5])
          bulb(g, lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t) + 0.025, 0.01, 0.017, 0x9affb0);
    };
    st(0.42, 0.02, 0.26);
    st(-1.5, 0.05, 0.2);
    st(1.5, 0.05, 0.2);
    g.mat(K.rope, 0xb8a070, 0.9);
    g.tube(
      [
        [-4, 0.62, 0],
        [-1.5, 0.3, 0],
        [0, 0.64, 0],
        [1.5, 0.3, 0],
        [4, 0.62, 0],
      ],
      0.006,
      3,
    );
    for (let i = 0; i < 24; i++) {
      const t = i / 23;
      bulb(g, lerp(-4, 4, t), 0.6 - 0.28 * Math.abs(Math.sin(t * PI * 2)), 0, 0.015, [0x9affb0, 0xfff0c0][i & 1]);
    }
  };
  /* marigolds and mango leaves over a door, 2.4 m */
  FGEO.toran = g => {
    if (g.lo) {
      beads(
        g,
        [
          [-1.2, 0, 0],
          [1.2, 0, 0],
        ],
        0.036,
        0.085,
        MARI,
      );
      for (let i = 0; i < 6; i++) {
        g.mat(K.flower, i & 1 ? 0xfaf6e6 : 0xf08a14, 0.85);
        for (const t of [0.25, 0.5, 0.75])
          g.ball(-1.2 + (i + t) * 0.4, -0.02 - 0.15 * 4 * t * (1 - t), 0.01, 0.042, 0.036, 4, 2, undefined, -0.9);
      }
      g.mat(K.grass, 0x3f7a30, 0.55);
      for (let i = 0; i < 13; i++) {
        const x = -1.2 + i * 0.2;
        g.quad([x, -0.22, 0.024], [x + 0.03, -0.12, 0.03], [x, -0.03, 0.012], [x - 0.03, -0.12, 0.03]);
      }
      return;
    }
    beads(
      g,
      [
        [-1.2, 0, 0],
        [1.2, 0, 0],
      ],
      0.034,
      0.06,
      MARI,
    );
    for (let i = 0; i < 6; i++)
      beads(
        g,
        sag([-1.2 + i * 0.4, -0.02, 0.01], [-0.8 + i * 0.4, -0.02, 0.01], 0.15, 6),
        0.024,
        0.044,
        i & 1 ? [0xfaf6e6] : [0xf5a21c, 0xe87810],
      );
    g.mat(K.grass, 0x3f7a30, 0.55);
    for (let i = 0; i < 13; i++) {
      const x = -1.2 + i * 0.2;
      limb(
        g,
        [
          [x, -0.03, 0.012, 0.012],
          [x, -0.12, 0.03, 0.03],
          [x, -0.22, 0.024, 0.003],
        ],
        6,
        2,
        0.15,
      );
    }
  };
  /* rangoli: coloured powder laid out by hand, a few millimetres high */
  const RC = [
    [0xe0246a, 0xf6b41e, 0x2a9a4a, 0x2a62c8, 0xf6f2ea],
    [0xf07a1e, 0xf6e23a, 0xd02030, 0x7a3ac0, 0xf6f2ea],
    [0x1f9aa8, 0xf6b41e, 0xe0246a, 0x3f9a3a, 0xf6f2ea],
  ];
  [0, 1, 2].forEach(v => {
    FGEO['rang' + v] = g => {
      const C = RC[v],
        fan = (R, y, c) => {
          g.mat(K.sand, c, 1);
          const m = R.length,
            k = g.vert(0, y, 0, 0, 1, 0, 0, 0),
            b = g.v;
          for (const [x, z] of R) g.vert(x, y, z, 0, 1, 0, x, z);
          for (let i = 0; i < m; i++) g.tri(k, b + ((i + 1) % m), b + i);
        },
        ros = (n, r, d, s = g.lo ? 3 : 8) => {
          const o = [];
          for (let i = 0; i < n * s; i++) {
            const a = (i / (n * s)) * TAU,
              q = r * (1 - d + d * Math.pow(Math.abs(Math.cos((a * n) / 2)), 0.8));
            o.push([Math.sin(a) * q, Math.cos(a) * q]);
          }
          return o.reverse();
        },
        n = [8, 6, 10][v];
      fan(ros(n, 0.62, 0.24), 0.003, C[4]);
      fan(ros(n, 0.595, 0.25), 0.0045, C[0]);
      fan(ros(n, 0.47, 0.28), 0.006, C[4]);
      fan(ros(n, 0.45, 0.29), 0.0075, C[1]);
      fan(ros(n, 0.32, 0.3), 0.009, C[4]);
      fan(ros(n, 0.3, 0.31), 0.0105, C[2]);
      fan(ros(n, 0.17, 0.2), 0.012, C[4]);
      fan(ros(n, 0.15, 0.2), 0.0135, C[3]);
      if (!g.lo)
        for (let i = 0; i < n; i++) {
          const a = ((i + 0.5) / n) * TAU,
            x = Math.sin(a),
            z = Math.cos(a);
          g.mat(K.sand, C[(i & 1) + 1], 1);
          g.dome(x * 0.56, 0.003, z * 0.56, 0.04, 0.01, 8, 2);
          g.mat(K.sand, C[4], 1);
          g.dome(x * 0.66, 0.002, z * 0.66, 0.018, 0.008, 6, 2);
        }
      g.push();
      g.sub(0, 0.012, 0);
      g.mat(K.terra, 0xc8683a, 0.85);
      g.lathe(
        0,
        0,
        g.lo
          ? [
              [0.03, 0],
              [0.055, 0.03],
              [0.001, 0.018],
            ]
          : [
              [0.001, 0],
              [0.03, 0],
              [0.052, 0.02],
              [0.055, 0.032],
              [0.04, 0.028],
              [0.001, 0.016],
            ],
        g.lo ? 5 : 9,
      );
      flame(g, 0.036, 0.028, 0, 1.2);
      g.pop();
    };
  });
  /* the lamp in the middle of a garba ring: pierced pots on a decked stand */
  FGEO.garbo = g => {
    g.mat(K.cotton, 0xb5141e, 0.7);
    g.push();
    drape(g, -0.575, 0.575, 0.5, 0.02, 0.555, 8, 0.018);
    g.sub(0, 0, 0, PI / 2);
    drape(g, -0.575, 0.575, 0.5, 0.02, 0.555, 8, 0.018);
    g.sub(0, 0, 0, PI / 2);
    drape(g, -0.575, 0.575, 0.5, 0.02, 0.555, 8, 0.018);
    g.sub(0, 0, 0, PI / 2);
    drape(g, -0.575, 0.575, 0.5, 0.02, 0.555, 8, 0.018);
    g.pop();
    g.mat(K.towel, 0xf0b41e, 0.9);
    g.box(-0.6, 0.48, -0.58, 0.6, 0.505, 0.58, 'd');
    let y = 0.505;
    for (const [r, h, c] of [
      [0.27, 0.4, 0xc8552e],
      [0.2, 0.3, 0xb0382a],
      [0.14, 0.22, 0xd87a34],
    ]) {
      g.mat(K.terra, c, 0.7);
      g.lathe(
        0,
        0,
        [
          [r * 0.55, y],
          [r, y + h * 0.35],
          [r * 0.95, y + h * 0.6],
          [r * 0.55, y + h * 0.88],
          [r * 0.68, y + h],
        ],
        g.lo ? 9 : 20,
      );
      for (let i = 0; i < 14; i++)
        for (let k = 0; k < (g.lo ? 1 : 2); k++) {
          const a = ((i + k * 0.5) / 14) * TAU,
            q = r * (k ? 0.985 : 1.0);
          g.mat(K.plastic, 0xffc860, 0.3, 0, 0.6);
          g.ball(Math.sin(a) * q, y + h * (k ? 0.56 : 0.33), Math.cos(a) * q, 0.013, 0.013, 5, 2, undefined, -0.9);
          g.mat(K.ceramic, 0xf6f2ea, 0.4);
          if (!k && !g.lo) g.ball(Math.sin(a) * q * 0.99, y + h * 0.45, Math.cos(a) * q * 0.99, 0.01, 0.01, 5, 2, undefined, -0.9);
        }
      y += h * 0.92;
    }
    flame(g, 0, y + 0.02, 0, 2.4);
    beads(
      g,
      loop(0, 0, 0, 0.3, 0.3, 20).map(p => [p[0], 0.53, p[1]]),
      0.03,
      0.052,
      MARI,
    );
  };
  /* the whole of it; and the idol alone on a flower-decked cart, for the last evening */
  const put = function* (g, L, x, y, z, k) {
      const h = new GB(g.lo ? 9000 : 30000);
      h.lo = g.lo;
      for (const n of L) {
        FGEO[n](h);
        yield;
      }
      g.stamp(h.proto(), x, y, z, 0, k);
      yield;
    },
    whole = co => {
      const f = g => {
        for (const q of co(g)) void q;
      };
      f.co = co;
      return f;
    };
  const warm = g => {
    const S = g.s.a;
    for (let i = 0; i < g.v; i++) if (!S[i * 4 + 3]) S[i * 4 + 3] = 4;
  };
  FGEO.mandap = whole(function* (g) {
    FGEO.pandal(g);
    yield;
    yield* put(g, ['halo', 'idol'], 0, 0.78, -0.62, 1.25);
    warm(g);
  });
  FGEO.rath = whole(function* (g) {
    const W = 0.95,
      L = 1.55,
      H = 0.82;
    g.mat(K.timber, 0x9a744c, 0.8);
    g.box(-W, H - 0.1, -L, W, H, L);
    g.mat(K.cotton, 0xb5141e, 0.65);
    drape(g, -W, W, H, 0.24, L + 0.02, 11, 0.022);
    g.push();
    g.sub(0, 0, 0, PI);
    drape(g, -W, W, H, 0.24, L + 0.02, 11, 0.022);
    g.pop();
    for (const s of [-1, 1]) {
      g.push();
      g.sub(s * W, 0, 0, (s * PI) / 2);
      drape(g, -L, L, H, 0.24, 0.02, 18, 0.022);
      g.pop();
    }
    g.mat(K.brass, 0xf0c050, 0.35, 0.8);
    g.box(-W - 0.02, H - 0.03, -L - 0.02, W + 0.02, H + 0.015, L + 0.02);
    g.mat(K.towel, 0xa01420, 0.95);
    g.box(-W, H + 0.012, -L, W, H + 0.02, L);
    for (const x of [-W + 0.12, W - 0.12])
      for (const z of [-L + 0.42, L - 0.42]) {
        g.mat(K.rubber, 0x1a1a1a, 0.8);
        const P = [];
        for (let i = 0; i <= 18; i++) {
          const a = (i / 18) * TAU;
          P.push([x, 0.3 + Math.cos(a) * 0.26, z + Math.sin(a) * 0.26]);
        }
        g.tube(P, 0.04, 6);
        g.mat(K.wood, 0x9a6a3a, 0.7);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          g.tube(
            [
              [x, 0.3, z],
              [x, 0.3 + Math.cos(a) * 0.25, z + Math.sin(a) * 0.25],
            ],
            0.016,
            4,
          );
        }
      }
    /* four posts and an arch of flowers */ for (const x of [-W + 0.08, W - 0.08])
      for (const z of [-L + 0.1, L - 0.55]) {
        g.mat(K.cotton, 0xf2b61e, 0.6);
        g.lathe(
          x,
          z,
          [
            [0.038, H],
            [0.038, 2.95],
          ],
          8,
        );
        beads(
          g,
          [
            [x, H + 0.1, z + 0.05],
            [x, 2.9, z + 0.05],
          ],
          0.034,
          0.062,
          MARI,
        );
      }
    for (const z of [-L + 0.1, L - 0.55]) {
      const P = loop(0, 2.92, 0, W - 0.08, 0.36, 14, -PI / 2, PI / 2).map(p => [p[0], p[1], z]);
      g.mat(K.bamboo, 0xc8a060, 0.7);
      g.tube(P, 0.022, 5);
      beads(
        g,
        P.map(p => [p[0], p[1] + 0.02, p[2] + 0.03]),
        0.042,
        0.072,
        [0xf5a21c, 0xe87810, 0xfaf6e6],
      );
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const z0 = -L + 0.1 + (i * (2 * L - 0.65)) / 3,
          z1 = z0 + (2 * L - 0.65) / 3;
        beads(g, sag([s * (W - 0.06), 2.88, z0], [s * (W - 0.06), 2.88, z1], 0.22, 6), 0.03, 0.056, [0xfaf6e6, 0xf5a21c]);
      }
    g.mat(K.cotton, 0xf4b41c, 0.65);
    {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a0 = -PI / 2 + (PI * i) / n,
          a1 = -PI / 2 + (PI * (i + 1)) / n,
          p = a => [Math.sin(a) * (W - 0.05), 2.95 + Math.cos(a) * 0.36],
          A = p(a0),
          B = p(a1);
        g.mat(K.cotton, i & 1 ? 0xb5141e : 0xf4b41c, 0.65);
        const q = [
          [A[0], A[1], L - 0.55],
          [B[0], B[1], L - 0.55],
          [B[0], B[1], -L + 0.1],
          [A[0], A[1], -L + 0.1],
        ];
        g.quad(q[0], q[1], q[2], q[3]);
        g.quad(q[3], q[2], q[1], q[0]);
      }
    }
    for (let i = 0; i < 30; i++) {
      const t = i / 29,
        a = -PI / 2 + PI * t;
      bulb(g, Math.sin(a) * (W + 0.0), 2.99 + Math.cos(a) * 0.38, L - 0.52, 0.016, BU[i % 6]);
    }
    yield;
    /* flowers banked round the seat, the bar they push at */ for (let i = 0; i < (g.lo ? 26 : 90); i++) {
      const a = i * 2.4,
        r = 0.6 + 0.3 * hash(i * 3),
        x = Math.sin(a) * r * 0.95,
        z = -0.35 + Math.cos(a) * r;
      if (Math.abs(x) > W - 0.1 || Math.abs(z) > L - 0.1) continue;
      g.mat(K.flower, [0xf5a21c, 0xe87810, 0xfaf6e6, 0xd02040, 0xf7b52a][i % 5], 0.85);
      g.ball(x, H + 0.05 + 0.05 * hash(i * 7), z, 0.055, 0.045, g.lo ? 5 : 7, 3, undefined, -0.5);
    }
    g.mat(K.metal, 0x8a8e90, 0.4, 0.6);
    g.tube(
      [
        [-W + 0.1, H - 0.06, -L],
        [-W + 0.1, 1.02, -L - 0.42],
        [W - 0.1, 1.02, -L - 0.42],
        [W - 0.1, H - 0.06, -L],
      ],
      0.022,
      6,
    );
    g.tube(
      [
        [-W + 0.1, H - 0.06, L],
        [-W + 0.1, 0.98, L + 0.4],
        [W - 0.1, 0.98, L + 0.4],
        [W - 0.1, H - 0.06, L],
      ],
      0.022,
      6,
    );
    yield* put(g, ['halo', 'idol'], 0, H + 0.02, -0.42, 0.98);
    warm(g);
  });
}
/* ---------- what people carry on such days. Hung on the chest or in the hands as in 13e ---------- */
{
  const base = defineThings;
  defineThings = function () {
    base();
    const lace = (g, x0, x1, r, n, y, z) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 0.5) / n) * TAU;
        g.tube(
          [
            [x0, y + Math.cos(a) * r, z + Math.sin(a) * r],
            [x1, y + Math.cos(b) * r, z + Math.sin(b) * r],
          ],
          0.0035,
          3,
        );
        g.tube(
          [
            [x1, y + Math.cos(b) * r, z + Math.sin(b) * r],
            [x0, y + Math.cos(a + TAU / n) * r, z + Math.sin(a + TAU / n) * r],
          ],
          0.0035,
          3,
        );
      }
    };
    /* the big two-headed drum, slung in front of the belly, heads to the left and right */
    thing('dhol', HIPO, 0, g => {
      const y = 0.06,
        z = 0.4,
        R = 0.235,
        L = 0.27;
      g.tilt(0, 0, -PI / 2, 0, y, z);
      g.st('wood', 0xb86a30, 0.5);
      g.lathe(
        0,
        0,
        [
          [R * 0.92, -L],
          [R, -L * 0.4],
          [R, L * 0.4],
          [R * 0.92, L],
        ],
        20,
      );
      g.st('leather', 0xf0e4c8, 0.6);
      g.disc(0, L, 0, R * 0.92, g.sg(20));
      g.disc(0, -L, 0, R * 0.92, g.sg(20), -1);
      g.st('leather', 0x2a1c14, 0.6);
      g.disc(0, L + 0.002, 0, R * 0.34, g.sg(14));
      g.st('jute', 0xd8c090, 0.8);
      for (const q of [-L + 0.012, L - 0.012]) g.tube(ring3(R * 0.955, 20, q), 0.014, 5);
      g.flat();
      g.st('cotton', 0xf07a14, 0.8);
      g.tilt(0, 0, -PI / 2, 0, y, z);
      g.lathe(
        0,
        0,
        [
          [R + 0.006, -0.055],
          [R + 0.01, 0],
          [R + 0.006, 0.055],
        ],
        20,
      );
      g.flat();
      g.st('jute', 0xe8d8b0, 0.8);
      if (g.dl < 2) lace(g, -L + 0.02, L - 0.02, R * 0.985, g.dl ? 7 : 12, y, z);
      g.st('web', 0xb5141e, 0.8);
      g.bow(
        [
          [-0.2, y + 0.2, z - 0.02],
          [-0.17, y + 0.36, z - 0.16],
          [-0.12, y + 0.47, z - 0.26],
          [0.02, y + 0.53, z - 0.33],
        ],
        0.022,
      );
      g.bow(
        [
          [0.2, y + 0.2, z - 0.02],
          [0.21, y + 0.3, z - 0.2],
          [0.2, y + 0.22, z - 0.38],
          [0.1, y + 0.4, z - 0.52],
          [-0.04, y + 0.52, z - 0.5],
        ],
        0.022,
      );
    });
    /* the shallow kettle drum that rattles above the deep ones */
    thing('tasha', HIPO, 0, g => {
      g.tilt(0.42, 0, 0, 0, 0.02, 0.33);
      g.st('steel', 0xc9853a, 0.28, 1);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.12],
          [0.09, -0.1],
          [0.165, -0.03],
          [0.18, 0.02],
        ],
        18,
      );
      g.st('leather', 0xf4ead4, 0.6);
      g.disc(0, 0.024, 0, 0.178, g.sg(18));
      g.st('jute', 0xb5141e, 0.8);
      g.tube(ring3(0.181, 18, 0.018), 0.009, 5);
      g.flat();
      g.st('web', 0xf07a14, 0.8);
      g.bow(
        [
          [-0.17, 0.06, 0.28],
          [-0.16, 0.26, 0.1],
          [-0.1, 0.44, -0.02],
          [0.0, 0.52, -0.08],
        ],
        0.016,
      );
    });
    /* a stick through the fist, pointing where it hits: x = the person's left, y up, z ahead */
    const stick = (l, r, r1, c, x, y, z) => g => {
      const k = 1 / Math.hypot(x, y, z),
        P = t => [x * k * t, y * k * t, z * k * t];
      g.st('wood', c, 0.5);
      g.tube([P(-0.05), P(l)], r, 7, r1);
    };
    thing('dholR', RGRIP, 45, stick(0.27, 0.0085, 0.0125, 0xd8b078, 0.3, -0.42, 0.8));
    thing('dholL', LGRIP, 45, stick(0.3, 0.006, 0.005, 0xc8a068, -0.34, -0.3, 0.85));
    thing('tashaR', RGRIP, 45, stick(0.25, 0.005, 0.004, 0xe0c090, 0.34, -0.48, 0.8));
    thing('tashaL', LGRIP, 45, stick(0.25, 0.005, 0.004, 0xe0c090, -0.34, -0.48, 0.8));
    thing('danR', RGRIP, 45, stick(0.34, 0.0105, 0.0105, 0xd03a5a, 0.42, 0.8, 0.3));
    thing('danL', LGRIP, 45, stick(0.34, 0.0105, 0.0105, 0x2a8a7a, -0.42, 0.8, 0.3));
    for (const [n, at, s] of [
      ['zanjR', RGRIP, 1],
      ['zanjL', LGRIP, -1],
    ])
      thing(n, at, 45, g => {
        g.tilt(0, 0, (s * PI) / 2, 0, 0, 0.02);
        g.st('steel', 0xe0b040, 0.2, 1);
        lathe2(
          g,
          0,
          0,
          [
            [0.004, 0.03],
            [0.03, 0.026],
            [0.04, 0.01],
            [0.1, 0.002],
            [0.115, 0.004],
          ],
          18,
        );
        g.st('cotton', 0xb5141e, 0.8);
        g.ell(
          [
            [0.03, 0.01, 0.01, 0],
            [0.045, 0.014, 0.014, 0],
            [0.062, 0.004, 0.004, 0],
          ],
          7,
        );
        g.flat();
      });
    /* the saffron flag on its long pole, moving in the wind of the march */
    thing('bhagwa', RGRIP, 0, g => {
      g.st('bamboo', 0xc09a60, 0.6);
      g.tube(
        [
          [0, -1.0, 0],
          [0, 1.9, 0],
        ],
        0.014,
        7,
      );
      g.st('steel', 0xe0b040, 0.25, 1);
      g.lathe(
        0,
        0,
        [
          [0.001, 1.89],
          [0.022, 1.92],
          [0.01, 1.96],
          [0.001, 2.03],
        ],
        9,
      );
      g.st('cotton', 0xf07a14, 0.8);
      const n = g.dl > 1 ? 3 : 8,
        at = (u, v) => {
          const w = 0.85 * u,
            h = lerp(0.62, 0.05, u);
          return [Math.sin(u * 6.5) * 0.07 * u, 1.84 - v * h - u * 0.06, -0.015 - w];
        };
      for (let i = 0; i < n; i++)
        for (let k = 0; k < 2; k++) {
          const a = at(i / n, k / 2),
            b = at((i + 1) / n, k / 2),
            c = at((i + 1) / n, (k + 1) / 2),
            d = at(i / n, (k + 1) / 2);
          g.quad(d, c, b, a);
          g.quad(a, b, c, d);
        }
    });
    /* the plate that is moved in circles before the idol: lamp, flowers, sweets */
    thing('aarti', MIDG, 45, g => {
      g.st('steel', 0xe8c050, 0.22, 1);
      lathe2(
        g,
        0,
        0.06,
        [
          [0.001, -0.02],
          [0.13, -0.02],
          [0.155, 0.005],
        ],
        20,
      );
      g.lathe(
        0,
        0.09,
        [
          [0.018, -0.018],
          [0.01, 0.004],
          [0.03, 0.02],
          [0.034, 0.03],
        ],
        10,
      );
      g.st('glassy', 0xffb030, 0.1);
      g.lathe(
        0,
        0.09,
        [
          [0.006, 0.03],
          [0.014, 0.046],
          [0.01, 0.062],
          [0.001, 0.092],
        ],
        7,
      );
      g.st('marigold', 0xffffff, 0.85);
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + 0.6;
        g.dome(Math.sin(a) * 0.095, -0.016, 0.06 + Math.cos(a) * 0.095, 0.02, 0.018, 7, 3);
      }
      g.st('plain', 0xc01c30, 0.7);
      g.dome(0.05, -0.016, 0.02, 0.022, 0.012, 8, 3);
      g.st('bread', 0xf6ecd4, 0.6);
      for (const x of [-0.06, -0.02]) g.dome(x, -0.016, 0.015, 0.018, 0.026, 8, 4);
    });
    thing('sparkS', RGRIP, 40, g => {
      g.tilt(0.7, 0, 0, 0, 0.02, 0.02);
      g.st('steel', 0x8a8c8e, 0.5, 1);
      g.tube(
        [
          [0, -0.03, 0],
          [0, 0.34, 0],
        ],
        0.0016,
        3,
      );
      g.st('plain', 0x9a9690, 0.8);
      g.tube(
        [
          [0, 0.1, 0],
          [0, 0.3, 0],
        ],
        0.004,
        5,
      );
      g.st('glassy', 0xfff4d0, 0.05);
      g.dome(0, 0.3, 0, 0.01, 0.012, 6, 3);
      g.flat();
    });
    thing('gulalP', LGRIP, 45, g => {
      g.st('steel', 0xe0b84a, 0.25, 1);
      lathe2(
        g,
        0,
        0.08,
        [
          [0.001, 0.01],
          [0.11, 0.01],
          [0.13, 0.03],
        ],
        18,
      );
      const C = [0xe01e74, 0xf2b90c, 0x1f9e48, 0x2b63d6];
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.5;
        g.st('plain', C[i], 0.95);
        heap(g, Math.sin(a) * 0.058, 0.012, 0.08 + Math.cos(a) * 0.058, 0.046, 0.042, 9);
      }
    });
    thing('pich', RGRIP, 45, g => {
      g.tilt(1.35, 0, 0);
      g.st('steel', 0xd8a83a, 0.25, 1);
      g.tube(
        [
          [0, 0.17, 0],
          [0, 0.52, 0],
        ],
        0.021,
        10,
      );
      g.lathe(
        0,
        0,
        [
          [0.021, 0.52],
          [0.012, 0.545],
          [0.005, 0.575],
        ],
        9,
      );
      g.tube(
        [
          [0, 0, 0],
          [0, 0.18, 0],
        ],
        0.006,
        6,
      );
      g.st('wood', 0x7a4a2a, 0.5);
      g.tube(
        [
          [-0.05, 0, 0],
          [0.05, 0, 0],
        ],
        0.01,
        7,
      );
      g.flat();
    });
    /* on sale: modaks and boxes of sweets, and a table of colours */
    const table = (g, c, c2) => {
      g.st('cotton', c, 0.85);
      g.rbox(-0.62, 0.06, 0.32, 0.62, 0.82, 0.86, 0.015);
      g.st('cotton', c2, 0.85);
      g.box(-0.625, 0.7, 0.315, 0.625, 0.815, 0.865, 'td');
      g.st('steel', 0xc4c9cc, 0.3, 1);
      g.rbox(-0.64, 0.82, 0.3, 0.64, 0.835, 0.88, 0.005);
    };
    thing('modakstall', GROUND, 0, g => {
      table(g, 0xb5141e, 0xf0b41e);
      for (let q = 0; q < 3; q++) {
        const x = -0.4 + q * 0.4;
        g.st('steel', 0xe8c050, 0.24, 1);
        lathe2(
          g,
          x,
          0.6,
          [
            [0.001, 0.84],
            [0.145, 0.84],
            [0.17, 0.862],
          ],
          18,
        );
        let i = 0;
        for (let L = 0; L < 4; L++) {
          const m = g.dl > 1 ? [5, 3, 1, 0][L] : [9, 6, 3, 1][L],
            r = [0.11, 0.072, 0.038, 0][L];
          for (let k = 0; k < m; k++, i++) {
            const a = (k / m) * TAU + L;
            g.st(q === 1 ? 'plain' : 'bread', q === 1 ? 0xf0902a : q ? 0xe8c890 : 0xf8f0dc, 0.6);
            g.lathe(
              x + Math.sin(a) * r,
              0.6 + Math.cos(a) * r,
              [
                [0.028, 0.848 + L * 0.04],
                [0.036, 0.862 + L * 0.04],
                [0.022, 0.888 + L * 0.04],
                [0.001, 0.908 + L * 0.04],
              ],
              g.dl ? 5 : 9,
            );
          }
        }
      }
      for (let i = 0; i < 6; i++) {
        g.st('print', [0xd8304a, 0xf0b41e, 0x3a8a5a][i % 3], 0.5);
        g.rbox(0.36 + (i % 2) * 0.125, 0.836 + (i >> 1) * 0.046, 0.7, 0.475 + (i % 2) * 0.125, 0.88 + (i >> 1) * 0.046, 0.84, 0.003);
      }
    });
    thing('rangstall', GROUND, 0, g => {
      table(g, 0xf6efe0, 0x2a8ad0);
      const C = [0xe01e74, 0xf2b90c, 0x1f9e48, 0x2b63d6, 0x8a3ac0, 0xf0641e];
      for (let i = 0; i < 6; i++) {
        const x = -0.48 + (i % 3) * 0.3,
          z = 0.46 + ((i / 3) | 0) * 0.24;
        g.st('steel', 0xd0d4d6, 0.28, 1);
        lathe2(
          g,
          x,
          z,
          [
            [0.001, 0.84],
            [0.105, 0.84],
            [0.125, 0.86],
          ],
          16,
        );
        g.st('plain', C[i], 0.95);
        heap(g, x, 0.845, z, 0.108, 0.1, 12);
      }
      for (let i = 0; i < 3; i++) {
        g.st('paint', C[i], 0.4);
        g.tube(
          [
            [0.42, 0.85 + i * 0.045, 0.4],
            [0.42, 0.85 + i * 0.045, 0.8],
          ],
          0.018,
          8,
        );
        g.st('steel', 0xd8a83a, 0.3, 1);
        g.tube(
          [
            [0.42, 0.85 + i * 0.045, 0.8],
            [0.42, 0.85 + i * 0.045, 0.84],
          ],
          0.008,
          6,
        );
      }
    });
  };
}
