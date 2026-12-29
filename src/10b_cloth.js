/* ============================================================
   10b  CLOTH: washing on the lines of galleries, balconies and window cages.
        Every garment is modelled once, with its folds, when the game loads (garments()), then laid along the lines in many
        colours, mirrored and stretched. Each has a near and a far version. Only the side that shows is modelled: lines hang in
        front of a wall. Shade is baked into the folds, and every vertex has a sway weight: 0 at the pegs, most at the hem.
   ============================================================ */
/* washed-out colours of a real line: mostly whites, blues, greys and earth, a saree or two that sing */
const LINEN = {
  shirt: ['#eceae4', '#c9d6e2', '#aebfd0', '#d9cdb8', '#8fa3b5', '#c7a59a'],
  leg: ['#2c3440', '#4a4640', '#5b5146', '#2a2d33', '#6b6f73'],
  sari: ['#8e2f3f', '#b5652f', '#2f6a5c', '#5a3b74', '#b08a35', '#a84a6e', '#2f5684', '#c9b9a0'],
  towel: ['#d9d3c4', '#b9c9c4', '#c9a89c', '#a9b48f', '#cfcfcb'],
  tee: ['#3d5a78', '#7d3b38', '#4d6b54', '#8a8d90', '#c7b26a', '#23282f', '#a9603f', '#d8d6cf'],
  dye: ['#35507e', '#8a3a34', '#3f6b57', '#5a4a72', '#6d5a45', '#4b6f86'],
  jean: ['#3a5274', '#2c3b52', '#5b7594', '#30343b'],
  print: ['#7d2f3c', '#35557f', '#3f6d58', '#a4632f', '#6a4a7c'],
  edge: ['#6d1f2c', '#1f3f36', '#23315c', '#7a4a16', '#4d2456', '#8c2a1c'],
  petti: ['#b04a5e', '#d8b24a', '#4f8a7a', '#8a5aa0', '#c9c4b8', '#c46a3a'],
  peg: ['#2f6fae', '#b8372c', '#d8b23a', '#3f8a52', '#c77aa0', '#e4e0d6'],
  cord: ['#d9d4c4', '#3f7a52', '#3a62a0', '#b9a888'],
};
for (const k in LINEN) LINEN[k] = LINEN[k].map(srgb);
let WASH = null; /* the wardrobe */
function garments() {
  const W = {},
    mk = (k, n, f) => {
      W[k] = [];
      for (let i = 0; i < n; i++) {
        const g = new GB(500),
          sd = k.length * 977 + k.charCodeAt(0) * 31 + i * 7919,
          o = f(g, RNG(sd), i, 0) || {},
          h = g.ix.n;
        f(g, RNG(sd), i, 1);
        W[k].push(Object.assign(g.proto(h), o));
      }
    };
  /* folds: a height for every column of the sheet, two waves of unlike length and a little chance, so no two are the same. Returns the height at s, 0..1 across */
  const folds = (R, n) => {
    const p1 = R.r(2.7, 3.7),
      p2 = R.r(4.6, 7.5),
      a = R() * TAU,
      b = R() * TAU,
      L = [];
    for (let i = 0; i <= n; i++)
      L.push(clamp(0.72 * Math.sin((i / p1) * TAU + a) + 0.38 * Math.sin((i / p2) * TAU + b) + R.r(-0.28, 0.28), -1, 1));
    return s => {
      const x = sat(s) * n,
        k = Math.min(n - 1, Math.floor(x));
      return lerp(L[k], L[k + 1], x - k);
    };
  };
  const shade = (z, k = 0.34) => 1 - k * sat(0.5 - z * 0.62); /* the bottom of a fold is darker */
  /* the front of a body or a leg: n even columns, rounded at the sides. Half width, depth and fold depth at each height. Returns its depth at (x, v), for what is sewn on */
  const tube = (g, n, rows, o) => {
    const P = folds(o.R, n),
      ph = o.R() * 6,
      rim = t => Math.sqrt(1 - Math.abs(2 * t - 1) ** 2.6);
    g.sheet(
      n,
      rows,
      (u, v) => {
        const hw = o.w(v),
          e = rim(u),
          a = o.a(v),
          f = P(u),
          X = ((u + 0.035 * Math.sin(v * 3.1 + ph) * (1 - Math.abs(2 * u - 1))) * 2 - 1) * hw;
        return [
          (o.cx ? o.cx(v) : 0) + X + f * a * 0.4 * (1 - e),
          o.y(v, X),
          (o.cz ? o.cz(v) : 0) + e * (o.d(v) + 0.012) - 0.012 + f * a * Math.min(1, e * 1.5),
          shade(f * Math.min(1, a / 0.012)) * (0.72 + 0.28 * e) * (o.k ? o.k(v, X) : 1),
          o.s(v),
        ];
      },
      (u, v) => [u * 2 * o.uw, o.y(v, 0)],
      { vs: o.vs, cr: 0.28 },
    );
    return (x, v) => {
      const t = sat((x / o.w(v)) * 0.5 + 0.5),
        e = rim(t);
      return e * (o.d(v) + 0.012) - 0.012 + P(t) * o.a(v);
    };
  };
  /* the dark inside, seen from the street below */
  const cap = (g, hw, hd, x, y, z, sw) => {
    const b = g.v,
      c = g.col;
    g.col = [0.03, 0.026, 0.024];
    g.sway(sw);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.vert(x + Math.cos(a) * hw, y, z + Math.sin(a) * hd, 0, -1, 0, 0, 0);
    }
    for (let i = 1; i < 5; i++) g.tri(b, b + i, b + i + 1);
    g.sway(0);
    g.col = c;
  };
  const patch_ = (g, x, y, z, w, h, sw, k = 1) => {
    const b = g.v,
      c = g.col;
    if (c[0] < 0) g.col = [c[0], k, 0];
    g.sway(sw);
    for (const [a, e] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ])
      g.vert(x + (a * w) / 2, y - h + e * h, z, 0, 0, 1, x + (a * w) / 2, y + e * h);
    g.tri(b, b + 1, b + 2);
    g.tri(b, b + 2, b + 3);
    g.sway(0);
    g.col = c;
  };
  /* sleeve: starts as the armhole, upright between shoulder and armpit, and turns into a soft tube hanging by its own weight */
  const sleeve = (g, s, R, x0, y0, len, r0, r1, out, n, rows, sw0, sw1, inv) => {
    const f = folds(R, n),
      ph = R() * 6,
      co = Math.sqrt(1 - out * out);
    g.sheet(
      n,
      rows,
      (u, v) => {
        const c = -Math.cos(u * PI),
          d = Math.sin(u * PI),
          e = smooth(0, 0.55, v),
          F = f(u) * lerp(0.003, 0.012, v),
          o = s * c,
          ax = x0 + o * 0.012,
          ay = y0 + (inv ? -o : o) * r0,
          bx = x0 + s * (out * len * v + 0.03 * Math.sin(v * PI) + 0.012) + c * r1 * lerp(1.15, 1, v),
          by = y0 - len * co * v + o * r1 * out;
        return [
          lerp(ax, bx, e),
          lerp(ay, by, e),
          d * lerp(0.04, r1 * 0.52, e) + F + 0.018 * Math.sin(v * 2.6 + ph) * v - 0.004,
          shade(F / 0.012) * (0.74 + 0.26 * d),
          lerp(sw0, sw1, v),
        ];
      },
      (u, v) => [u * r0 * 3.1, -len * v],
      { cr: 0.2 },
    );
  };
  /* ---- shirts: 0 pegged at the shoulders, 1 hung upside down by the hem, as most are, 2 on a wire hanger ---- */
  const shirt = (g, R, how, o, q) => {
    const L = o.L,
      hw = o.w,
      long = o.sl > 0.4,
      sag = R.r(0.02, 0.045),
      out = R.r(0.26, 0.44),
      up = how !== 1,
      tail = o.collar ? 0.045 : 0.008,
      n = q ? 3 : 8,
      sn = q ? 2 : 4,
      sr = q ? 1 : long ? 3 : 2;
    g.slot(o.lay, 1, 0.5);
    let Z;
    if (up) {
      const sh = how === 2 ? 0.035 : 0.05;
      Z = tube(g, n, q ? 1 : 4, {
        R,
        w: v => hw * (v < 0.01 ? 0.84 : v < 0.19 ? 0.97 : 1.0 + 0.06 * v),
        d: v => 0.02 + 0.028 * Math.sin(Math.min(1, v * 1.25) * PI * 0.62),
        a: v => 0.004 + 0.03 * smooth(0, 0.9, v) * (how === 2 ? 0.7 : 1),
        uw: hw,
        y: (v, X) => {
          const e = Math.min(1, Math.abs(X) / hw);
          return v < 0.01
            ? how === 2
              ? -sh * e * 1.2 - (e < 0.36 ? 0.012 : 0)
              : -(e < 0.62 ? sag * (1 - (e / 0.62) ** 2) + (e < 0.3 ? 0.022 : 0) : sh * (e - 0.62) * 3)
            : -L * v + (v > 0.99 ? tail * e * e + 0.01 * Math.sin(X * 23) : 0);
        },
        s: v => 0.6 * v * v + 0.06 * v,
        vs: q ? [0, 1] : [0, 0.16, 0.42, 0.7, 1],
      });
      if (!q) cap(g, hw * 0.96, 0.036, 0, -L * 0.95, 0.006, 0.5);
      for (const s of [-1, 1])
        sleeve(g, s, R, s * hw * 0.84, -0.118, o.sl, 0.078, long ? 0.05 : 0.074, long ? 0.14 : out, sn, sr, 0.1, long ? 0.8 : 0.34);
      if (o.collar && !q) {
        const y = how === 2 ? 0.004 : -sag + 0.01;
        patch_(g, 0, y + 0.026, -0.006, 0.13, 0.07, 0.05, 0.5);
        g.slot(o.lay, 1, 0.5, 0, 1.04);
        g.sheet(
          5,
          1,
          (u, v) => {
            const a = lerp(-2.0, 2.0, u),
              r = 0.064 + 0.02 * v;
            return [
              Math.sin(a) * r,
              y + (v < 0.5 ? 0.03 : -0.012) - (Math.abs(u - 0.5) > 0.45 ? 0.012 : 0) - 0.05 * sat(Math.cos(a)) * (v < 0.5 ? 1 : 0.6),
              Math.cos(a) * r * 0.5 + 0.012 + 0.01 * v,
              1,
              0.05,
            ];
          },
          (u, v) => [u * 0.36, v * 0.07],
        );
      }
      if (how === 2 && !q) {
        g.mat(K.metal, 0xb9bcbd, 0.4, 0.7);
        g.tube(
          [
            [0, -0.012, 0],
            [0, 0.045, 0],
            [0.018, 0.066, 0],
            [-0.012, 0.086, 0],
          ],
          0.0024,
          3,
        );
      }
    } else {
      /* by the hem: the body narrows to the shoulders, arms and collar dangle */
      Z = tube(g, n, q ? 1 : 4, {
        R,
        w: v => hw * (1.02 - 0.13 * v - (v > 0.9 ? 0.05 : 0)),
        d: v => 0.01 + 0.044 * Math.sin(v * PI * 0.8),
        a: v => 0.004 + 0.032 * smooth(0, 0.7, v),
        uw: hw,
        y: (v, X) => {
          const e = Math.min(1, Math.abs(X) / hw),
            p = 1 - (e / 0.72) ** 2;
          return v < 0.01
            ? -(e < 0.72 ? (sag * 1.5 + tail) * p : (e - 0.72) * 0.12)
            : -L * v - (1 - v) * sag * p + (v > 0.99 ? 0.05 * e * e : 0);
        },
        s: v => 0.5 * v * v + 0.08 * v,
      });
      if (!q) cap(g, hw * 0.74, 0.028, 0, -L * 0.975, 0.004, 0.5);
      for (const s of [-1, 1])
        sleeve(
          g,
          s,
          R,
          s * hw * 0.78,
          -L * 0.88,
          o.sl + 0.05,
          0.062,
          long ? 0.05 : 0.064,
          long ? 0.05 : out * 0.25,
          sn,
          sr,
          0.42,
          long ? 1 : 0.75,
          1,
        );
      if (o.collar && !q) {
        g.slot(o.lay, 1, 0.5, 0, 0.96);
        g.sheet(
          4,
          1,
          (u, v) => {
            const a = lerp(-1.6, 1.6, u);
            return [Math.sin(a) * (0.072 - 0.008 * v), -L * 0.975 - v * 0.048, Math.cos(a) * 0.034 + 0.004, 1, 0.52];
          },
          (u, v) => [u * 0.3, v * 0.05],
        );
      }
    }
    if (o.open !== 0 && !q) {
      /* placket, buttons, pocket */ const yy = t => (up ? -L * t : -L * t - (1 - t) * (sag + (t < 0.1 ? tail * (1 - t * 10) : 0))),
        sw = t => (up ? 0.6 * t * t + 0.06 * t : 0.5 * t * t + 0.08 * t),
        top = up ? 0.05 : 0.02;
      g.slot(o.lay, 1, 0.5, 0, 0.93);
      g.sheet(
        1,
        4,
        (u, v) => {
          const t = top + v * 0.93;
          return [(u - 0.5) * 0.03, yy(t), Z((u - 0.5) * 0.03, t) + 0.0035, u < 0.5 ? 0.9 : 1.04, sw(t)];
        },
        (u, v) => [u * 0.034, -v * L],
        { vs: [0, 0.17, 0.4, 0.7, 1] },
      );
      g.mat(K.plastic, 0xe9e4d8, 0.35);
      for (let i = 0; i < 4; i++) {
        const t = 0.14 + i * 0.2;
        patch_(g, 0, yy(t), Z(0, t) + 0.008, 0.012, 0.012, sw(t));
      }
      if (o.pocket && up) {
        const px = hw * 0.46;
        g.slot(o.lay, 1, 0.5, 0, 0.97);
        g.sheet(
          1,
          1,
          (u, v) => {
            const t = 0.27 + v * 0.16,
              x = px + (u - 0.5) * 0.105;
            return [x, -L * t, Z(x, t) + 0.005, v < 0.1 ? 1.1 : 0.94, sw(t)];
          },
          (u, v) => [u * 0.105, -v * 0.12],
        );
      }
    }
    return { w: hw * 2 + (up && !long ? 0.2 : 0.1), L, pegs: how === 2 ? [] : up ? [-hw * 0.62, hw * 0.62] : [-hw * 0.72, hw * 0.72] };
  };
  mk('shirt', 7, (g, R, i, q) =>
    shirt(
      g,
      R,
      [1, 0, 1, 2, 1, 0, 1][i],
      { lay: K.cotton, L: R.r(0.68, 0.75), w: R.r(0.245, 0.275), sl: i % 3 === 1 ? 0.54 : 0.23, collar: 1, pocket: 1 },
      q,
    ),
  );
  mk('tee', 4, (g, R, i, q) => shirt(g, R, i & 1, { lay: K.cotton, L: R.r(0.64, 0.7), w: R.r(0.24, 0.28), sl: 0.2, open: 0 }, q));
  mk('kurta', 3, (g, R, i, q) =>
    shirt(g, R, i === 1 ? 0 : 1, { lay: K.cotton, L: R.r(0.92, 1.04), w: R.r(0.25, 0.28), sl: 0.52, collar: i === 1, open: 0 }, q),
  );
  mk('blouse', 2, (g, R, i, q) => shirt(g, R, i, { lay: K.cotton, L: 0.38, w: 0.2, sl: 0.15, open: 0 }, q));
  /* sleeveless knitted vest */
  mk('vest', 3, (g, R, i, q) => {
    const L = R.r(0.62, 0.7),
      hw = 0.215;
    g.slot(K.knit, 1, 0.5);
    tube(g, q ? 4 : 8, q ? 1 : 4, {
      R,
      w: v => hw * (0.62 + 0.38 * smooth(0.0, 0.32, v)) * (1 + 0.04 * v),
      d: v => 0.012 + 0.026 * Math.sin(v * PI * 0.7),
      a: v => 0.003 + 0.024 * v,
      uw: hw,
      y: (v, X) => {
        const e = Math.abs(X) / hw;
        return v < 0.01 ? -(e < 0.34 ? 0.16 * (1 - (e / 0.34) ** 2) : 0) : -L * v;
      },
      s: v => 0.55 * v * v,
      vs: q ? [0, 1] : [0, 0.2, 0.36, 0.66, 1],
    });
    if (!q) cap(g, hw * 0.96, 0.026, 0, -L * 0.95, 0.004, 0.5);
    return { w: hw * 2 + 0.06, L, pegs: [-0.09, 0.09] };
  });
  /* ---- trousers: two legs that meet in the seat, waistband, fly, pockets ---- */
  const trousers = (g, R, o, q) => {
    const L = o.L,
      hw = 0.205,
      sag = 0.02,
      top = X => -sag * Math.max(0, 1 - (X / (hw * 0.8)) ** 2);
    g.slot(o.lay, 1, 0.5);
    for (const s of [-1, 1]) {
      const dr = R.r(0.0, 0.05),
        tw = R.r(-0.02, 0.035);
      tube(g, q ? 2 : 5, q ? 1 : 5, {
        R,
        cx: v => s * (hw * 0.5 + 0.012 * smooth(0.2, 0.5, v) + dr * v * v),
        cz: v => tw * v * v,
        w: v => (v < 0.26 ? hw * lerp(0.51, 0.56, v / 0.26) : lerp(hw * 0.56, o.hem, sat((v - 0.26) / 0.74) ** 0.7)),
        d: v => (v < 0.01 ? 0.02 : 0.04 + 0.01 * Math.sin(v * PI) - 0.012 * v),
        a: v => 0.002 + 0.016 * smooth(0.1, 0.7, v),
        uw: hw * 0.55,
        y: v => (v < 0.01 ? (q ? 0 : -0.034) + top(s * hw * 0.5) : -L * v),
        s: v => 0.05 * v + 0.55 * v * v,
        k: (v, X) => (v > 0.12 && v < 0.3 && s * X < 0 ? 0.8 : 1),
        vs: q ? [0, 1] : [0, 0.14, 0.28, 0.5, 0.75, 1],
      });
      if (!q) cap(g, o.hem * 0.95, 0.024, s * (hw * 0.512 + dr), -L * 0.97, tw, 0.5);
    }
    if (!q) {
      g.slot(o.lay, 1, 0.5, 0, 1.08);
      g.sheet(
        6,
        1,
        (u, v) => {
          const X = (u * 2 - 1) * (hw + 0.004);
          return [X, top(X) - v * 0.04, 0.026 * Math.sqrt(1 - Math.abs(2 * u - 1) ** 2.6), 1, 0];
        },
        (u, v) => [u * 0.42, v * 0.038],
      );
      g.slot(o.lay, 1, 0.5);
      patch_(g, 0.012, -0.045, 0.044, 0.007, 0.16, 0.02, 0.62);
      for (const s of [-1, 1])
        g.sheet(
          1,
          1,
          (u, v) => [s * (0.12 + v * 0.06) + (u - 0.5) * 0.006, -0.045 - v * 0.13, 0.046 - v * 0.008, 0.6, 0.02],
          (u, v) => [u * 0.01, v * 0.13],
        );
    }
    return { w: hw * 2 + 0.06, L, pegs: [-hw * 0.78, hw * 0.78] };
  };
  mk('trouser', 4, (g, R, i, q) => trousers(g, R, { lay: K.cotton, L: R.r(0.98, 1.06), hem: 0.092 }, q));
  mk('jeans', 3, (g, R, i, q) => trousers(g, R, { lay: K.denim, L: R.r(0.98, 1.05), hem: 0.088 }, q));
  /* ---- flat cloth over the line: a roll over the rope, then the front drop with folds that spread from the pegs, a glimpse of the back drop ---- */
  const flat = (g, R, o, q) => {
    const { w, L } = o,
      nu = q ? Math.max(2, o.nu >> 2) : o.nu,
      np = o.pegs,
      F = folds(R, nu),
      ph = R() * 9,
      sg = o.sag ?? 0.035,
      PX = Array.from({ length: np }, (_, i) => -w / 2 + 0.03 + ((w - 0.06) * i) / (np - 1)),
      hf = (w / (np - 1)) * 0.5,
      near = x => {
        let d = 9;
        for (const p of PX) d = Math.min(d, Math.abs(x - p));
        return q ? 0.4 : sat(d / hf);
      };
    const P = (u, v) => {
      const x0 = (u - 0.5) * w,
        n = near(x0);
      if (v < 0) return [x0, -sg * n * (2 - n) + 0.01, -0.006, 0.9, 0];
      const am = (o.a || 0.045) * (0.16 + 0.84 * smooth(0, 0.7, v)) * (v < 0.02 ? n : 1),
        f = F(u),
        sw = Math.sin(v * 2.2 + u * 5 + ph);
      return [
        x0 + 0.012 * sw * v,
        -sg * n * (2 - n) * (1 - v) - L * v - (v > 0.97 ? 0.012 * Math.sin(u * 17 + ph) : 0),
        0.01 + f * am + (o.belly || 0.012) * Math.sin(v * PI) * (1 + sw * 0.5),
        shade(f * Math.min(1, am / 0.016), 0.36) * (v < 0.02 ? 0.88 : 1),
        (o.sw || 0.62) * v * v + 0.05 * v * n,
      ];
    };
    const UV = (u, v) => [u * w + (o.u0 || 0), (o.v0 || 0) - v * L];
    (o.strips || [[0, 1, 1, o.nv]]).forEach(([a, b, sl, n], k) => {
      g.slot(o.lay, sl, 0.5);
      const m = q ? Math.max(1, n >> 2) : n,
        V = [];
      if (!k && !q) V.push(-0.01);
      for (let i = 0; i <= m; i++) V.push(lerp(a, b, i / m));
      g.sheet(nu, V.length - 1, P, UV, { vs: V, cr: 0.28 });
    });
    if (!q) {
      g.slot(o.lay, 1, 0.5);
      patch_(g, 0, -0.02, -0.035 - (o.a || 0.045), w * 0.97, L * (o.back ?? 0.5), 0.2, 0.55);
    }
    return { w, L, pegs: PX };
  };
  mk('sheet', 3, (g, R, i, q) => {
    const w = R.r(1.55, 2.1);
    return flat(g, R, { w, L: R.r(1.02, 1.22), nu: 14, nv: 4, lay: K.sheet, pegs: w > 1.8 ? 5 : 4, a: 0.085, sag: 0.06, belly: 0.03 }, q);
  });
  mk('towel', 3, (g, R, i, q) => {
    const w = R.r(0.46, 0.66),
      L = R.r(0.58, 0.74);
    return flat(g, R, { w, L, nu: 6, nv: 3, lay: K.towel, pegs: 2, a: 0.036, sag: 0.045, v0: L + 0.012 }, q);
  });
  mk('gamcha', 2, (g, R, i, q) =>
    flat(g, R, { w: R.r(0.62, 0.78), L: R.r(0.62, 0.8), nu: 8, nv: 3, lay: K.check, pegs: 2 + i, a: 0.048, sag: 0.045 }, q),
  );
  mk('dhoti', 2, (g, R, i, q) =>
    flat(g, R, { w: R.r(0.95, 1.25), L: R.r(0.95, 1.1), nu: 11, nv: 4, lay: K.cotton, pegs: 3, a: 0.08, sag: 0.06 }, q),
  );
  mk('cover', 2, (g, R, i, q) => flat(g, R, { w: 0.46, L: 0.66, nu: 5, nv: 2, lay: K.sheet, pegs: 2, a: 0.016, sag: 0.025, back: 1.0 }, q));
  /* ---- sarees. Spread: pegged along the narrow border, the broad one at the foot. Looped: thrown over the line lengthwise, gathered, borders running down both edges, the woven end across the foot ---- */
  mk('saree', 3, (g, R, i, q) => {
    const w = R.r(1.25, 1.9);
    return flat(
      g,
      R,
      {
        w,
        L: 1.1,
        nu: Math.round(w * 8.5),
        lay: K.saree,
        pegs: w > 1.6 ? 5 : 4,
        a: 0.095,
        sag: 0.055,
        sw: 0.8,
        v0: 1.1,
        strips: [
          [0, 0.055, 2, 1],
          [0.055, 0.85, 1, 3],
          [0.85, 1, 2, 1],
        ],
      },
      q,
    );
  });
  mk('drape', 4, (g, R, i, q) => {
    const w = R.r(0.36, 0.56),
      L = R.r(1.25, 1.75),
      n = q ? 6 : 15,
      F = folds(R, n),
      ph = R() * 9,
      flare = R.r(0.1, 0.32),
      us = [0, 0.055];
    for (let k = 1; k < n - 3; k++) us.push(0.055 + (0.795 * k) / (n - 4));
    us.push(0.85, 0.925, 1);
    const P = (u, v) => {
        const f = F(u),
          x = (u - 0.5) * w * (1 + flare * v) + 0.018 * Math.sin(v * 4 + ph) * v,
          am = 0.016 + 0.05 * smooth(0, 0.5, v),
          top = v < 0.001;
        return [
          x,
          top ? 0.012 + 0.004 * f : -L * v + 0.025 * f * v + 0.05 * Math.sin(u * 5 + ph) * v,
          (top ? -0.002 : 0.014) + f * am,
          shade(f, 0.42),
          0.95 * v * v + 0.04 * v,
        ];
      },
      vs = q ? [0, 0.82] : [0, 0.1, 0.3, 0.55, 0.82];
    for (const [a, b, sl] of [
      [0, 1, 2],
      [1, us.length - 3, 1],
      [us.length - 3, us.length - 1, 2],
    ]) {
      const U = us.slice(a, b + 1);
      g.slot(K.saree, sl, 0.5);
      g.sheet(
        b - a,
        vs.length - 1,
        (u, v, i) => P(U[i], v),
        (u, v, i) => [L * v, 1.1 * (1 - U[i])],
        { vs, cr: 0.28 },
      );
    }
    g.slot(K.saree, 2, 0.5, 0, 1.05);
    g.sheet(
      us.length - 1,
      1,
      (u, v, i) => P(us[i], lerp(0.82, 1, v)),
      (u, v, i) => [us[i] * 1.1, 0.15 * 1.1 * (1 - v)],
      { cr: 0.28 },
    );
    if (!q) {
      g.slot(K.saree, 1, 0.5);
      patch_(g, 0.01, -0.01, -0.075, w * 1.05, L * 0.8, 0.5, 0.45);
    }
    return { w: w * (1 + flare * 0.5) + 0.03, L, pegs: [] };
  });
  /* petticoat: drawstring waist, many folds falling into a wide hem */
  mk('petti', 2, (g, R, i, q) => {
    const L = R.r(0.92, 1.0);
    g.slot(K.cotton, 1, 0.5);
    tube(g, q ? 4 : 12, q ? 1 : 4, {
      R,
      w: v => lerp(0.155, 0.325, v ** 0.8),
      d: v => 0.02 + 0.05 * v,
      a: v => 0.004 + 0.05 * smooth(0, 0.8, v),
      uw: 0.26,
      y: v => -L * v,
      s: v => 0.6 * v * v + 0.04 * v,
      vs: q ? [0, 1] : [0, 0.07, 0.32, 0.64, 1],
    });
    if (!q) {
      cap(g, 0.31, 0.055, 0, -L * 0.955, 0, 0.55);
      g.slot(K.cotton, 1, 0.5);
      patch_(g, 0, -0.036, 0.034, 0.24, 0.008, 0, 0.7);
    }
    return { w: 0.62, L, pegs: [-0.12, 0.12] };
  });
  /* clothes pegs, sprung wood or bright plastic; from afar there are none */
  mk('peg', 1, (g, R, i, q) => {
    if (!q) {
      g.slot(K.plastic, 1, 0.5);
      g.box(-0.005, -0.03, -0.01, 0.005, 0.03, 0.012, 'bd');
    }
    return {};
  });
  return W;
}
/* what tends to hang where. Each household has its own colours; like things hang together */
function washing(f, a, c, y, z, R) {
  if (!WASH) WASH = garments();
  const W = WASH,
    span = c - a,
    dip = Math.min(0.1, 0.012 * span + 0.02),
    ry = x => {
      const t = (x - a) / span;
      return y + 0.03 - dip * 4 * t * (1 - t);
    },
    sl = x => (-dip * 4 * (1 - (2 * (x - a)) / span)) / span;
  /* the rope: twisted cotton or plastic cord, tied off at both ends */ {
    const n = Math.max(5, Math.round(span / 0.8)),
      P = [];
    for (let i = 0; i <= n; i++) {
      const x = a + (span * i) / n;
      P.push([x, ry(x) + (i && i < n ? R.r(-0.006, 0.004) : 0), z]);
    }
    f.mat(K.rope, R.p(LINEN.cord), 0.5);
    f.tube(P, 0.0048, 3);
    for (const x of [a, c])
      f.tube(
        [
          [x, y + 0.03, z],
          [x + (x === a ? 0.04 : -0.04), y - 0.1, z + 0.018],
        ],
        0.0045,
        3,
      );
  }
  const home = { sh: [R.p(LINEN.shirt), R.p(LINEN.shirt), LINEN.shirt[0]], sa: R.p(LINEN.sari) },
    pegc = R.b(0.4) ? null : R.p(LINEN.peg),
    worn = m => {
      const k = R.r(0.82, 1.06),
        d = R.r(0, 0.16),
        l = (m[0] + m[1] + m[2]) / 3;
      return [lerp(m[0], l, d) * k, lerp(m[1], l, d) * k, lerp(m[2], l, d) * k];
    };
  const lay = (P, x, T, o = {}) => {
    const m = R.b(0.5) ? -1 : 1,
      k = R.r(0.94, 1.05),
      cx = x + (P.w * k) / 2,
      yy = ry(cx) - 0.012;
    f.stamp(P, cx, yy, z + (o.dz || 0), 0, k, T, { mx: m, sl: sl(cx) * m, w: R.r(0.7, 1.15), lay: o.lay });
    for (const p of P.pegs) {
      const X = cx + p * k * m;
      f.stamp(
        W.peg[0],
        X,
        ry(X) + 0.004,
        z + 0.002,
        0,
        1,
        [pegc || R.p(LINEN.peg)],
        pegc && pegc === LINEN.peg[5] ? { lay: [K.plastic, K.timber] } : undefined,
      );
    }
    return P.w * k;
  };
  let x = a + R.r(0.06, 0.5),
    last = -1,
    sar = 0;
  while (x < c - 0.42) {
    const room = c - 0.06 - x,
      t = R();
    let w = 0;
    const fits = P => P.w * 1.06 < room,
      pick = k => {
        const L = W[k],
          P = L[Math.floor(R() * L.length)];
        return fits(P) ? P : null;
      };
    let P;
    if (t < 0.3) {
      /* shirts, two or three at a time */ for (let q = R.i(1, 3); q > 0 && (P = pick('shirt')) && x + w + P.w * 1.06 < c - 0.06; q--) {
        const r = R(),
          col = R.b(0.3) ? R.p(LINEN.dye) : R.p(home.sh);
        w +=
          lay(P, x + w, [worn(col)], { lay: r < 0.42 ? undefined : r < 0.72 ? [K.cotton, K.check] : [K.cotton, K.stripe] }) -
          (R.b(0.5) ? 0.02 : -0.03);
        if (r > 0.42 && col[0] > 0.5) {
          /* a pale check needs a stronger thread */
        }
      }
    } else if (t < 0.38 && (P = pick('tee'))) w = lay(P, x, [worn(R.p(LINEN.tee))]);
    else if (t < 0.43 && (P = pick('kurta'))) w = lay(P, x, [worn(R.b(0.6) ? LINEN.shirt[0] : R.p(LINEN.dye))]);
    else if (t < 0.49 && (P = pick('vest'))) {
      w = lay(P, x, [worn(LINEN.shirt[0])]);
      if ((P = pick('vest')) && x + w + P.w < c - 0.1 && R.b(0.6)) w += lay(P, x + w - 0.02, [worn(LINEN.shirt[0])]);
    } else if (t < 0.6 && (P = pick('trouser'))) w = lay(P, x, [worn(R.p(LINEN.leg))]);
    else if (t < 0.65 && (P = pick('jeans'))) w = lay(P, x, [worn(R.p(LINEN.jean))]);
    else if (t < 0.77 && sar < 2 && (P = pick(R.b(0.7) ? 'drape' : 'saree'))) {
      sar++;
      const m = R.b(0.5) ? home.sa : R.p(LINEN.sari);
      w = lay(P, x, [worn(m), R.p(LINEN.edge)]);
      if (R.b(0.5) && (P = pick('petti')) && x + w + P.w < c - 0.1) w += lay(P, x + w, [worn(R.p(LINEN.petti))]);
      if (R.b(0.4) && (P = pick('blouse')) && x + w + P.w < c - 0.1) w += lay(P, x + w, [worn(m)]);
    } else if (t < 0.83 && (P = pick('sheet')))
      w = lay(P, x, [worn(R.p(LINEN.print))], { lay: R.b(0.62) ? undefined : [K.sheet, R.b(0.5) ? K.check : K.cotton] });
    else if (t < 0.93 && (P = pick(R.b(0.7) ? 'towel' : 'gamcha'))) {
      w = lay(P, x, [worn(P === W.gamcha[0] || P === W.gamcha[1] ? srgb('#a8402e') : R.p(LINEN.towel))]);
      if (R.b(0.4) && (P = pick('cover')) && x + w + P.w < c - 0.1) w += lay(P, x + w + 0.03, [worn(R.p(LINEN.print))]);
    } else if ((P = pick('dhoti'))) w = lay(P, x, [worn(LINEN.shirt[0])], { lay: R.b(0.45) ? [K.cotton, K.check] : undefined });
    x += w ? w + R.r(0.0, R.b(0.28) ? 0.9 : 0.1) : 0.3;
  }
}
/* one thing thrown over a rail, a sill or a window cage: towel, sheet, saree. x0..x1 wide, hanging h down from y, its face just in front of z */
function drapeOver(f, x0, x1, y, h, z, R) {
  if (!WASH) WASH = garments();
  const W = WASH,
    w = x1 - x0,
    t = R(),
    [L, T, lay] =
      w > 0.95
        ? t < 0.4
          ? [W.sheet, [R.p(LINEN.print)]]
          : t < 0.7
            ? [W.saree, [R.p(LINEN.sari), R.p(LINEN.edge)]]
            : [W.dhoti, [R.p(LINEN.shirt)], R.b(0.5) ? [K.cotton, K.check] : undefined]
        : t < 0.4
          ? [W.towel, [R.p(LINEN.towel)]]
          : t < 0.65
            ? [W.gamcha, [srgb(R.p(['#a8402e', '#35557f', '#3f6d58']))]]
            : t < 0.8
              ? [W.cover, [R.p(LINEN.print)]]
              : [W.drape, [R.p(LINEN.sari), R.p(LINEN.edge)]],
    P = R.p(L),
    k = w / P.w;
  f.stamp(P, (x0 + x1) / 2, y, z, 0, k, T, { sy: h / P.L / k, sz: Math.min(1, 0.55 / k), mx: R.b(0.5) ? -1 : 1, w: 0.35, lay });
}
