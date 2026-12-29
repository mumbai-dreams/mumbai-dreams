/* ============================================================
   10e  SHOP FRONTS: what hangs over, beside and in front of every bay. Each make of board has its own frame, size, height and lamps;
        some shops have a sign that sticks out over the pavement; shutters are real slats, painted, rusted, and rolled by the clock
   ============================================================ */
const KX = (a, b) => (K[a] !== undefined ? K[a] : K[b]),
  _fm = new M4();
const FRONTS = { L: new Set(), grid: new Map(), cs: 24, t: 0, n: 0 }; /* bays of the streamed streets */
/* [height from..to, width as a share of the bay, how far it stands off the wall, leans out] */
const BSIZE = {
  tin: [0.6, 0.95, 0.84, 0.97, 0.06, 0.26, 0.22],
  wall: [0.46, 0.6, 0.84, 0.92, 0.012, 0.012, 0],
  peel: [0.55, 0.9, 0.8, 0.95, 0.05, 0.22, 0.16],
  acr: [0.62, 1.0, 0.93, 0.995, 0.17, 0.26, 0],
  flex: [0.74, 1.13, 0.9, 1.0, 0.07, 0.3, 0.2],
  wood: [0.44, 0.72, 0.7, 0.95, 0.07, 0.09, 0],
  neon: [0.5, 0.86, 0.7, 0.95, 0.08, 0.16, 0],
  enam: [0.38, 0.56, 0.52, 0.8, 0.035, 0.06, 0],
  bras: [0.5, 0.74, 0.95, 0.995, 0.05, 0.07, 0],
  clot: [0.5, 0.8, 0.8, 0.98, 0.1, 0.34, 0],
  glas: [0.46, 0.72, 0.86, 0.985, 0.06, 0.08, 0],
  cut: [0.6, 0.96, 0.96, 0.998, 0.08, 0.16, 0],
  blac: [0.7, 0.95, 0.5, 0.62, 0.05, 0.06, 0],
  led: [0.17, 0.24, 0.55, 0.95, 0.07, 0.09, 0],
};
/* frames, drawn with the board's middle at the origin and its face at z = 0; dp = distance back to the wall */
const BFRAME = {
  rim(g, hw, hh, a, d, f) {
    g.box(-hw - a, hh, -d, hw + a, hh + a, f);
    g.box(-hw - a, -hh - a, -d, hw + a, -hh, f);
    g.box(-hw - a, -hh, -d, -hw, hh, f, 'td');
    g.box(hw, -hh, -d, hw + a, hh, f, 'td');
  },
  legs(g, hw, hh, dp, tilt, n = 2) {
    if (dp < 0.07) return;
    for (let i = 0; i < n; i++) {
      const x = hw * (n > 1 ? -0.78 + (1.56 * i) / (n - 1) : 0);
      for (const y of [hh * 0.75, -hh * 0.75]) g.box(x - 0.014, y - 0.014, -dp - y * tilt - 0.02, x + 0.014, y + 0.014, -0.01, 'fb');
    }
  },
  tin(g, hw, hh, dp, R, t) {
    g.mat(KX('paint', 'metal'), R.p([0x6a4a34, 0x4a4743, 0x7a5a3a, 0x8a8d8e]), 0.7, 0.25);
    this.rim(g, hw, hh, 0.018, 0.035, 0.008);
    g.box(-hw, -hh, -0.03, hw, hh, -0.004, 'f');
    this.legs(g, hw, hh, dp, t, 3);
  },
  peel(g, hw, hh, dp, R, t) {
    this.tin(g, hw, hh, dp, R, t);
  },
  wall() {},
  acr(g, hw, hh, dp, R) {
    g.mat(K.metal, R.p([0xc9ccce, 0xb9bcbe, 0x2a2b2d, 0xd8d2c0]), 0.38, 0.6);
    this.rim(g, hw, hh, 0.028, dp, 0.012);
  },
  flex(g, hw, hh, dp, R, t) {
    g.mat(K.metal, R.p([0x3a3a3c, 0x8a8d8e, 0x5a4a3a]), 0.6, 0.4);
    g.box(-hw - 0.006, -hh - 0.006, -0.045, hw + 0.006, hh + 0.006, -0.003, 'f');
    this.legs(g, hw, hh, dp, t, 3);
    g.box(-hw * 0.9, hh, -dp * 0.6, hw * 0.9, hh + 0.03, -0.02);
  },
  wood(g, hw, hh, dp, R) {
    g.mat(K.wood, R.p([0x6a4a30, 0x4a3020, 0x8a6a48]), 0.5);
    this.rim(g, hw, hh, 0.05, dp, 0.03);
    this.rim(g, hw + 0.05, hh + 0.05, 0.022, dp, 0.012);
  },
  glas(g, hw, hh, dp, R) {
    if (R.b(0.6)) g.mat(K.wood, R.p([0x3a2418, 0x5a3a24]), 0.4);
    else g.mat(KX('brass', 'metal'), 0xc9a24a, 0.35, 0.8);
    this.rim(g, hw, hh, 0.045, dp, 0.022);
  },
  neon(g, hw, hh, dp, R) {
    g.mat(K.metal, 0x1a1b1e, 0.5, 0.4);
    g.box(-hw - 0.01, -hh - 0.01, -dp, hw + 0.01, hh + 0.01, -0.003, 'f');
    g.mat(K.metal, 0x8a8d8e, 0.5, 0.4);
    g.box(hw * 0.55, hh + 0.01, -dp, hw * 0.55 + 0.24, hh + 0.13, -dp + 0.1);
  },
  enam(g, hw, hh, dp, R) {
    g.mat(K.metal, 0x3a3430, 0.5, 0.4);
    g.box(-hw, -hh, -0.01, hw, hh, -0.002, 'f');
    for (const x of [-hw + 0.05, hw - 0.05]) g.box(x - 0.015, -0.02, -dp, x + 0.015, 0.02, -0.01, 'fb');
  },
  bras(g, hw, hh, dp, R) {
    g.mat(K.stone, R.p([0x55555a, 0x8a7a6a, 0xb8b0a4]), 0.4);
    g.box(-hw - 0.02, -hh - 0.03, -dp, hw + 0.02, hh + 0.03, -0.004, 'f');
  },
  cut(g, hw, hh, dp, R) {
    g.mat(K.metal, R.p([0xd6d6d2, 0x3a3c40, 0x8d9296]), 0.4, 0.3);
    g.box(-hw - 0.004, -hh - 0.02, -dp, hw + 0.004, hh + 0.02, -0.004, 'f');
    g.box(-hw, hh + 0.02, -dp, hw, hh + 0.06, 0.03);
  },
  blac(g, hw, hh, dp, R) {
    g.mat(K.wood, 0xb08a5a, 0.6);
    this.rim(g, hw, hh, 0.04, 0.03, 0.012);
  },
  led(g, hw, hh, dp) {
    g.mat(K.metal, 0x17181a, 0.5, 0.4);
    this.rim(g, hw, hh, 0.018, dp, 0.01);
  },
  clot(g, hw, hh, dp, R) {
    g.mat(KX('rope', 'wood'), 0xc8b48a, 0.9);
    for (const s of [-1, 1])
      for (const y of [1, -1])
        g.tube(
          [
            [s * hw, y * hh - 0.04, 0.0],
            [s * (hw + 0.1), y * (hh + 0.1), -dp + 0.02],
          ],
          0.006,
          3,
        );
  },
};
/* lamps on arms. The lit side is a board of its own kind, so it goes out with the shop */
function boardLamps(g, r, hw, hh, R, put) {
  const n = r.n;
  if (r.mode === 2) {
    for (let i = 0; i < n; i++) {
      const x = (((i + 0.5) / n) * 2 - 1) * hw;
      g.mat(K.metal, r.lc, 0.5, 0.5);
      g.tube(
        [
          [x, hh, -0.03],
          [x, hh + 0.17, 0.03],
          [x, hh + 0.22, 0.2],
          [x, hh + 0.17, 0.32],
        ],
        0.01,
        4,
      );
      g.lathe(
        x,
        0.33,
        [
          [0.08, hh + 0.095],
          [0.06, hh + 0.135],
          [0.022, hh + 0.165],
          [0.012, hh + 0.185],
        ],
        9,
      );
    }
    put(0, hh + 0.098, 0.33, hw * 2, 0.16, PI / 2, n);
  } else if (r.mode === 3 && r.sd & 1) {
    g.mat(K.metal, 0xb9bcbe, 0.5, 0.4);
    g.box(-hw * 0.66, hh + 0.135, 0.15, hw * 0.66, hh + 0.165, 0.21);
    for (const s of [-1, 1]) g.box(s * hw * 0.4 - 0.008, hh, -0.03, s * hw * 0.4 + 0.008, hh + 0.165, 0.16, 'd');
    put(0, hh + 0.118, 0.18, hw * 1.3, 0.032, 0.95, 0);
  } else if (r.mode === 3) {
    for (let i = 0; i < n; i++) {
      const x = (((i + 0.5) / n) * 2 - 1) * hw;
      g.mat(KX('paint', 'metal'), r.lc, 0.5, 0.3);
      g.box(x - 0.008, hh, -0.03, x + 0.008, hh + 0.1, 0.3, 'fd');
      g.box(x - 0.085, hh + 0.06, 0.27, x + 0.085, hh + 0.115, 0.37);
    }
    put(0, hh + 0.057, 0.32, hw * 2, 0.15, PI / 2, n);
  }
}
/* ---------- signs that stick out over the pavement: a box with the shop's name on both faces, or the thing itself ---------- */
const TOTEM = {
  cross(g, y, z) {
    const a = 0.34,
      w = 0.115;
    g.mat(K.metal, 0xd8dadc, 0.4, 0.5);
    g.box(-0.05, y - a - 0.02, z - w - 0.02, 0.05, y + a + 0.02, z + w + 0.02);
    g.box(-0.049, y - w - 0.02, z - a - 0.02, 0.049, y + w + 0.02, z + a + 0.02);
    g.mat(K.plain, 0x18c46a, 0.4, 0, 0.42);
    for (const s of [-1, 1])
      for (const [p, q] of [
        [a, w],
        [w, a],
      ]) {
        const x = s * 0.052;
        s > 0
          ? g.quad([x, y - p, z + q], [x, y - p, z - q], [x, y + p, z - q], [x, y + p, z + q])
          : g.quad([x, y - p, z - q], [x, y - p, z + q], [x, y + p, z + q], [x, y + p, z - q]);
      }
  },
  specs(g, y, z) {
    g.mat(K.metal, 0x1c1c1f, 0.35, 0.3);
    for (const s of [-1, 1])
      g.tube(
        Array.from({ length: 17 }, (_, i) => [0, y + Math.sin((i / 16) * TAU) * 0.2, z + s * 0.27 + Math.cos((i / 16) * TAU) * 0.21]),
        0.032,
        6,
      );
    g.tube(
      [
        [0, y + 0.05, z - 0.07],
        [0, y + 0.1, z],
        [0, y + 0.05, z + 0.07],
      ],
      0.026,
      5,
    );
    g.mat(K.plain, 0x7fc4e8, 0.08, 0, 0.05);
    for (const s of [-1, 1])
      (g.push(),
        g.mtx(_fm.makeRotationZ(PI / 2).setPosition(0, y, z + s * 0.27)),
        g.lathe(
          0,
          0,
          [
            [0.001, -0.008],
            [0.19, -0.008],
            [0.19, 0.008],
            [0.001, 0.008],
          ],
          14,
        ),
        g.mtx(null),
        g.pop());
  },
  tooth(g, y, z) {
    g.mat(KX('ceramic', 'plain'), 0xf4f3ee, 0.15);
    g.lathe(
      0,
      z,
      [
        [0.1, y - 0.02],
        [0.17, y + 0.06],
        [0.18, y + 0.2],
        [0.15, y + 0.28],
        [0.1, y + 0.26],
        [0.001, y + 0.23],
      ],
      12,
      0,
      TAU,
      true,
      1.15,
    );
    for (const s of [-1, 1])
      g.tube(
        [
          [0, y + 0.04, z + s * 0.08],
          [0, y - 0.16, z + s * 0.1],
          [0, y - 0.34, z + s * 0.05],
        ],
        0.075,
        7,
        0.02,
      );
  },
  key(g, y, z) {
    g.mat(KX('brass', 'metal'), 0xd9ac45, 0.3, 0.8);
    g.tube(
      Array.from({ length: 15 }, (_, i) => [0, y + 0.26 + Math.sin((i / 14) * TAU) * 0.13, z + Math.cos((i / 14) * TAU) * 0.13]),
      0.035,
      6,
    );
    g.tube(
      [
        [0, y + 0.13, z],
        [0, y - 0.42, z],
      ],
      0.032,
      6,
    );
    for (const q of [-0.4, -0.3, -0.18]) g.box(-0.025, y + q, z, 0.025, y + q + 0.055, z + 0.16);
  },
  pole(g, y, z) {
    g.mat(K.metal, 0xc9ccce, 0.3, 0.7);
    g.lathe(
      0,
      z,
      [
        [0.04, y - 0.44],
        [0.1, y - 0.4],
        [0.1, y - 0.34],
      ],
      10,
    );
    g.lathe(
      0,
      z,
      [
        [0.1, y + 0.34],
        [0.1, y + 0.4],
        [0.03, y + 0.46],
        [0.001, y + 0.47],
      ],
      10,
    );
    const n = 12,
      m = 14;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = (i / n) * TAU,
          e = ((i + 1) / n) * TAU,
          y0 = y - 0.34 + (0.68 * j) / m,
          y1 = y - 0.34 + (0.68 * (j + 1)) / m,
          c = (i + j) % 6;
        g.mat(K.plain, c < 2 ? 0xd8281c : c < 3 ? 0xf6f4ee : c < 5 ? 0x1f4fa8 : 0xf6f4ee, 0.25, 0, 0.02);
        const p = (t, h) => [Math.sin(t) * 0.085, h, z + Math.cos(t) * 0.085];
        g.quad(p(a, y0), p(e, y0), p(e, y1), p(a, y1));
      }
  },
};
const TOTEMOF = {
  medical: ['cross', 0.62],
  clinic: ['cross', 0.25],
  optical: ['specs', 0.45],
  dental: ['tooth', 0.55],
  keys: ['key', 0.5],
  salon: ['pole', 0.34],
};
function bladeSign(g, b, id, q, x, z, top, put, R) {
  const k = TRADES[q.t].k,
    T = TOTEMOF[k];
  const arm = (y, l) => {
    g.mat(KX('paint', 'metal'), 0x3a3a3c, 0.6, 0.4);
    g.box(x - 0.018, y, z, x + 0.018, y + 0.036, z + l, 'b');
    g.tube(
      [
        [x, y + 0.03, z + l * 0.92],
        [x, y + 0.55, z + 0.02],
      ],
      0.006,
      3,
    );
  };
  if (T && R.b(T[1])) {
    const l = 0.62,
      y = top + R.r(0.25, 0.8);
    arm(y + 0.52, l + 0.12);
    g.push();
    g.sub(x, 0, 0);
    if (T[0] !== 'pole') {
      g.mat(K.metal, 0x3a3a3c, 0.6, 0.4);
      g.box(-0.008, y + 0.3, z + l - 0.008, 0.008, y + 0.53, z + l + 0.008, 'td');
    }
    TOTEM[T[0]](g, y, z + l);
    g.pop();
    return;
  }
  if (!R.b(0.17)) return;
  const v = R.i(0, 2),
    w = v === 0 ? R.r(1.0, 1.35) : v === 1 ? R.r(0.42, 0.55) : R.r(0.62, 0.8),
    h = v === 0 ? w * R.r(0.36, 0.5) : v === 1 ? R.r(1.35, 1.9) : w * R.r(0.9, 1.1),
    y = top + R.r(0.35, 0.9) + h / 2,
    l = 0.24,
    st = R.p(['acr', 'acr', 'acr', 'tin', 'flex', 'neon', 'glas']),
    lit = R.b(0.7) ? R.r(0.6, 1) : 0;
  arm(y + h / 2 + 0.05, l + w + 0.1);
  g.mat(K.metal, R.p([0x2a2b2d, 0xb9bcbe, 0x8a2a20]), 0.5, 0.4);
  g.box(x - 0.055, y - h / 2 - 0.02, z + l - 0.02, x + 0.055, y + h / 2 + 0.02, z + l + w + 0.02, 'lr');
  g.box(x - 0.056, y - h / 2 - 0.02, z + l - 0.02, x + 0.056, y - h / 2, z + l + w + 0.02, 'td');
  for (const e of [0.2, 0.8]) g.box(x - 0.008, y + h / 2, z + l + w * e - 0.008, x + 0.008, y + h / 2 + 0.06, z + l + w * e + 0.008, 'td');
  for (const s of [-1, 1])
    put({
      x: x + s * 0.057,
      y,
      z: z + l + w / 2,
      dy: (s * PI) / 2,
      w,
      h,
      st,
      rot: v === 1 ? 1 : 0,
      as: v === 1 ? h / w : w / h,
      sd: id * 31 + 7,
      light: lit,
      mode: 1,
      range: 130,
    });
}
/* ---------- one bay ---------- */
function hangBoards(g, b, k, id, bw, z, arc) {
  const q = bayOf(id),
    T = TRADES[q.t],
    top = b.gh,
    R = RNG(q.sd ^ 0x51ab),
    c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    names = bayName(q),
    x0 = -b.w / 2 + (k + 0.5) * bw,
    clock = { board: q.t, painted: q.shut, bay: id, h: n => hash(b.sd * 7 + k * 131 + n * 977 + 5) },
    L = BD.cur;
  const put = o => {
    const r = addBoard({
      x: b.x + o.x * c + o.z * s,
      y: YB + o.y,
      z: b.z - o.x * s + o.z * c,
      yaw: b.yaw + (o.dy || 0),
      w: o.w,
      h: o.h,
      st: o.st,
      q: names,
      sd: o.sd,
      light: o.light || 0,
      mode: o.mode || 0,
      n: o.n || 0,
      tilt: o.tilt || 0,
      rot: o.rot || 0,
      as: o.as,
      wave: o.wave || 0,
      age: o.age,
      range: o.range || 400,
      cold: o.cold || 0,
    });
    if (r) {
      r.clock = clock;
      if (L) L.push(r);
    }
    return r;
  };
  const fr = {
    id,
    x: b.x + x0 * c + (z + 0.02) * s,
    z: b.z - x0 * s + (z + 0.02) * c,
    yaw: b.yaw,
    w: bw,
    top,
    clock,
    sd: q.sd,
    q,
    sh: q.shut ? 1 : 0,
    b: b.i,
    kid: b.sd * 31 + k,
  };
  FRONTS.L.add(fr);
  if (L) (L.fr = L.fr || []).push(fr);
  if (q.half) return;
  /* the make: what suits the trade, and more cloth and rust in the lanes, more cut-out letters and brass in the business streets */ const smart =
    b.zn === ZN.fort || b.zn === ZN.colaba || b.zn === ZN.church;
  let tot = 0;
  const W = T.st.map(([m, w]) => {
    const e = w * (smart ? { cut: 1.8, bras: 2, glas: 1.6, neon: 1.3, peel: 0.4, wall: 0.3, clot: 0.5 }[m] || 1 : 1);
    tot += e;
    return [m, e];
  });
  let r = R() * tot,
    st = W[0][0];
  for (const [m, e] of W) {
    r -= e;
    if (r <= 0) {
      st = m;
      break;
    }
  }
  let led = 0;
  if (st === 'led') {
    led = 1;
    st = R.p(['acr', 'flex', 'cut', 'tin']);
  }
  if (q.shut) st = R.p(['peel', 'peel', 'tin', 'wall', st]);
  if (st === 'blac') {
    const e = W.filter(w => w[0] !== 'blac' && w[0] !== 'led');
    st = R.p(e.length ? e : [['tin']])[0];
  }
  const B = BSIZE[st],
    wide = q.wide ? 2 : 1,
    xc = x0 + (q.wide ? bw / 2 : 0),
    span = bw * wide;
  let h = R.r(B[0], B[1]),
    w = span * R.r(B[2], B[3]),
    dp = R.r(B[4], B[5]),
    tilt = R.b(0.35) ? R() * B[6] : 0;
  if (arc) {
    h = Math.min(h, 0.8);
    tilt = 0;
  }
  if (st === 'enam' || st === 'wood') w = Math.min(w, h * 7);
  if (led) h = Math.min(h, 0.82);
  const lo = top - 1.17 + (led ? 0.27 : 0),
    hi = top - 0.05;
  let y = st === 'wall' ? top * 0.914 : lerp(lo + h / 2, hi - h / 2, R.b(0.6) ? R.r(0.55, 1) : R());
  if (h > hi - lo) {
    h = hi - lo;
    y = (hi + lo) / 2;
  }
  dp = Math.max(dp, 0.035 + (h / 2) * Math.sin(tilt));
  if (st === 'wall') dp = 0.012;
  const zf = z + dp,
    hw = w / 2,
    hh = h / 2,
    lit = !q.shut && R.b(st === 'peel' || st === 'wall' ? 0.3 : st === 'clot' ? 0.15 : 0.78),
    mode = !lit
      ? 0
      : st === 'acr'
        ? 1
        : st === 'neon' || (st === 'cut' && R.b(0.6))
          ? 0
          : st === 'flex' && R.b(0.35)
            ? 1
            : R.b(0.55)
              ? 3
              : 2,
    light = lit || (st === 'neon' && !q.shut) || (st === 'cut' && !q.shut) ? R.r(0.65, 1) : 0,
    n = mode > 1 ? clamp(Math.round(w / R.r(0.75, 1.25)), 2, 5) : 0;
  const m = put({
    x: xc,
    y,
    z: zf,
    w,
    h,
    st,
    sd: (q.sd % 900000) + 17,
    light,
    mode,
    n,
    tilt,
    wave: st === 'clot' ? 1 : 0,
    age: q.shut ? 0.95 : undefined,
    as: w / h,
  });
  fr.m = m;
  g.push();
  g.mtx(_fm.makeRotationX(tilt).setPosition(xc, y, zf));
  BFRAME[st](g, hw, hh, dp, R, Math.tan(tilt));
  if (m && mode > 1) {
    m.lc = R.p([0x2a2b2d, 0x2a2b2d, 0x3f6a4a, 0x8a2a20, 0xc9ccce]);
    const ct = Math.cos(tilt),
      sn = Math.sin(tilt);
    boardLamps(g, m, hw, hh, R, (lx, ly, lz, lw, lh, lt, ln) =>
      put({
        x: xc + lx,
        y: y + ly * ct - lz * sn,
        z: zf + ly * sn + lz * ct,
        w: lw,
        h: lh,
        st: 'lamp',
        sd: q.sd % 900000,
        light,
        tilt: lt + tilt,
        n: ln,
        cold: mode === 3 ? 1 : 0,
        range: 75,
      }),
    );
  }
  g.mtx(null);
  g.pop();
  if (led && !q.shut) {
    const lh = R.r(0.17, 0.23),
      lw = w * R.r(0.62, 0.96),
      ly = lo - 0.27 + lh / 2 + 0.02,
      d2 = 0.09;
    put({ x: xc, y: ly, z: z + d2, w: lw, h: lh, st: 'led', sd: (q.sd % 900000) + 5, light: 1, as: 4, range: 150 });
    g.push();
    g.mtx(_fm.makeTranslation(xc, ly, z + d2));
    BFRAME.led(g, lw / 2, lh / 2, d2, R);
    g.mtx(null);
    g.pop();
  }
  /* an eating place chalks up its prices beside the door */ if (MENUS[T.k] && !q.shut && !arc && R.b(0.42)) {
    const mw = 0.62,
      mh = R.r(0.8, 0.98),
      side = R.b(0.5) ? 1 : -1,
      mx = xc + side * (span / 2 - mw / 2 - 0.02),
      my = R.r(1.35, 1.6);
    put({ x: mx, y: my, z: z + 0.05, w: mw, h: mh, st: 'blac', sd: (q.sd % 900000) + 9, light: 0.0, as: mw / mh, range: 60 });
    g.push();
    g.mtx(_fm.makeTranslation(mx, my, z + 0.05));
    BFRAME.blac(g, mw / 2, mh / 2, 0.05, R);
    g.mtx(null);
    g.pop();
  }
  /* the shops one remembers a street by carry a tall lit sign on the corner, to be read from both ends of the street */ const mk =
    PLAN.markAt && PLAN.markAt.get(b.i);
  if (mk && mk.id === id && b.fl > 1) {
    const sd = b.fg & BF.RL && !(b.fg & BF.RR) ? -1 : 1,
      x = xc + sd * (span / 2 - 0.12),
      H2 = Math.min(3.3, (b.fl - 1) * b.fh * 0.85),
      W2 = 0.64,
      l = b.st === 3 ? 1.08 : 0.36,
      y2 = top + 0.3 + H2 / 2,
      mst = ['neon', 'acr', 'cut', 'acr'][q.sd % 4];
    g.mat(K.metal, 0x2f3032, 0.5, 0.4);
    for (const e of [-0.4, 0.4]) g.box(x - 0.02, y2 + e * H2 - 0.02, z, x + 0.02, y2 + e * H2 + 0.02, z + l, 'bf');
    g.box(x - 0.07, y2 - H2 / 2 - 0.03, z + l - 0.03, x + 0.07, y2 + H2 / 2 + 0.03, z + l + W2 + 0.03);
    for (const s2 of [-1, 1])
      put({
        x: x + s2 * 0.072,
        y: y2,
        z: z + l + W2 / 2,
        dy: (s2 * PI) / 2,
        w: W2,
        h: H2,
        st: mst,
        rot: 1,
        as: H2 / W2,
        sd: id * 31 + 7,
        light: 1,
        mode: 1,
        range: 400,
      });
  } else if (!arc && b.fl > 1)
    bladeSign(g, b, id, q, x0 + bw * R.r(-0.46, -0.4), z, top, o => put(Object.assign(o, { light: q.shut ? 0 : o.light })), R);
}
const NOBOARD = () => {};
/* will this bay be a real room when somebody comes near (10l)? */
const roomFor = id =>
  typeof roomDepth === 'function' &&
  ROOM.on &&
  !(PLAN.fl[id] & PSHUT) &&
  (!ROOM.only || ROOM.only.has(TRADES[PLAN.t[PLAN.fl[id] & PJOIN ? id - 1 : id]].k)) &&
  roomDepth(id) > 0 &&
  !!roomDoor(PLAN.fl[id] & PJOIN ? id - 1 : id);
/* what may stand on the step of a shop one can walk into, and the cloth that may not hang before it */
let _awns = null;
const awns = () => _awns || (_awns = new Set([...(STOCK.a_tin || []), ...(STOCK.a_tarp || []), ...(STOCK.a_cloth || [])]));
const STEPLOW = new Set(['sack', 'sackshut', 'c_onion', 'cartons', 'tins', 'books']);
let _wash = null;
const washSet = () => {
  if (!WASH) WASH = garments();
  if (!_wash) {
    _wash = new Set();
    for (const k in WASH) if (Array.isArray(WASH[k])) for (const p of WASH[k]) _wash.add(p);
  }
  return _wash;
};
/* ---------- the old builder of awnings and goods still does its work, one bay at a time and told which trade it is; its boards are left out ---------- */
{
  const sf = shopFront;
  shopFront = function (g, S, b, R, z, awn) {
    const f0 = Math.round((b.sd - Math.floor(hash(b.i * 7 + 3) * 65535)) / 101),
      s0 = PLAN.n ? PLAN.start.get(b.i * 4 + f0) : undefined;
    if (s0 === undefined) {
      sf(g, S, b, R, z, awn);
      return;
    }
    const f = g.F,
      n = Math.max(1, Math.round(b.w / 3.5)),
      bw = b.w / n,
      c = Math.cos(b.yaw),
      s = Math.sin(b.yaw),
      top = b.gh,
      KP = [],
      arc = !!(b.fg & BF.ARC) && f0 === 0,
      R2 = Object.assign(() => R(), { r: R.r, i: R.i, p: R.p, b: p => (p === 0.27 ? false : R.b(p)) }),
      S2 = {
        add(...a) {
          if (!(a[7] && a[7].sb !== undefined)) S.add(...a);
        },
      };
    const own = Object.prototype.hasOwnProperty,
      hb = own.call(g, 'box'),
      ht = own.call(g, 'tube'),
      box = g.box,
      tube = g.tube,
      zone = (y0, y1, z1) => y0 > top - 1.24 && y1 < top + 0.03 && z1 < z + 0.8;
    for (let k = 0; k < n; k++) {
      /* a door or a window between the shops (07ea, 10ea) */ const use = useOf(s0 + k);
      if (use) {
        const h = typeof homeFind === 'function' ? homeFind().get(b.i) : null;
        if (!h || h.bay !== k || f0) houseInRow(g, f, b, -b.w / 2 + (k + 0.5) * bw, bw, z, use, R);
        /* the shops of a front are counted by their boards (18c): this one has a number too, and is shut for good */ SIGN.shop(0);
        continue;
      }
      const id = s0 + k,
        kk = bayCell(id),
        c0 = (kk & 3) + (3 - (kk >> 2)) * 4,
        x = -b.w / 2 + (k + 0.5) * bw;
      let sd = 70000 + ((id * 37) % 500000);
      for (let q = 0; q < 300 && Math.floor(hash(sd) * 16) !== c0; q++) sd += 911;
      const o = Object.assign({}, b, { x: b.x + x * c, z: b.z - x * s, w: bw, sd });
      g.at(o.x, YB, o.z, b.yaw);
      f.at(o.x, YB, o.z, b.yaw);
      PLAN.cur = { t: PLAN.t[PLAN.fl[id] & PJOIN ? id - 1 : id] };
      g.box = function (x0, y0, z0, x1, y1, z1, sk) {
        return zone(y0, y1, z1) ? this : box.call(this, x0, y0, z0, x1, y1, z1, sk);
      };
      g.tube = function (P, r, e, r1) {
        return P.every(p => zone(p[1], p[1], p[2])) ? this : tube.call(this, P, r, e, r1);
      };
      /* newer copies of the builder make the old board in a function of its own */ const sb =
          typeof signBox === 'function' ? signBox : null,
        room = roomFor(id),
        ps = typeof putStock === 'function' && room ? putStock : null;
      if (sb)
        signBox =
          NOBOARD; /* where one can walk in, the way stays free and the room shows its own goods: no planks, no cloth hung across the opening, and on the step at most one low thing against a pillar */
      const S0 = f.stamp,
        B0 = f.box,
        T0 = f.tube,
        hs = own.call(f, 'stamp'),
        hx = own.call(f, 'box'),
        hu = own.call(f, 'tube');
      if (ps) {
        const q = bayOf(id),
          r = RX[q.k] || {},
          h = hash(q.sd * 3 + 71),
          lone = h < 0.42 && !r.frp && r.lay !== layHeap && r.lay !== layStall ? (h < 0.21 ? -1 : 1) : 0;
        let done = 0;
        putStock = (F, k, gx, ...a) => {
          const P = STOCK[k] && STOCK[k][0];
          if (!lone || done || !STEPLOW.has(k) || !P || P.w > 0.62) return 0.35;
          done = 1;
          ps(F, k, lone * bw * 0.462 - P.w / 2, ...a.slice(0, 2), a[2], a[3]);
          return 0.35;
        };
        const W = washSet();
        f.stamp = function (P, ...a) {
          return W.has(P) ? this : S0.call(this, P, ...a);
        };
        f.box = function (x0, y0, z0, x1, y1, z1, sk) {
          return y1 < 0.38 && z0 > z + 0.09 && z1 < z + 0.53 ? this : B0.call(this, x0, y0, z0, x1, y1, z1, sk);
        };
        f.tube = function (P, r, e, r1) {
          return r === 0.008 && P.length === 2 && P[0][1] === P[1][1] && P[0][2] === P[1][2] ? this : T0.call(this, P, r, e, r1);
        };
      }
      /* one walks under the awning, not through it: its edge hangs at least 2.1 m over the pavement */ const G0 = g.stamp,
        hg = own.call(g, 'stamp');
      if (room)
        g.stamp = function (P, x, y, z, a, m, T, o) {
          if (o && o.sy && awns().has(P)) {
            const lo = 2.1 + CURB - YB;
            if (y - o.sy * 0.47 * m < lo) o = Object.assign({}, o, { sy: Math.max(0.14, y - lo) / 0.47 / m });
          }
          return G0.call(this, P, x, y, z, a, m, T, o);
        };
      try {
        sf(g, S2, o, R2, z, awn);
      } finally {
        if (room) {
          if (hg) g.stamp = G0;
          else delete g.stamp;
        }
        if (sb) signBox = sb;
        if (ps) {
          putStock = ps;
          if (hs) f.stamp = S0;
          else delete f.stamp;
          if (hx) f.box = B0;
          else delete f.box;
          if (hu) f.tube = T0;
          else delete f.tube;
        }
        /* somebody else may be listening on the same two (13e) */ if (hb) g.box = box;
        else delete g.box;
        if (ht) g.tube = tube;
        else delete g.tube;
        PLAN.cur = null;
      }
      const kid = o.sd + ':' + (o.x | 0),
        L = KEEP.get(kid);
      KEEP.delete(kid);
      if (L)
        for (const e of L) {
          e[3] = b.sd * 31 + k;
          KP.push(e);
        }
    }
    g.at(b.x, YB, b.z, b.yaw);
    f.at(b.x, YB, b.z, b.yaw);
    KEEP.set(b.sd + ':' + (b.x | 0), KP);
    for (let k = 0; k < n; k++) if (!useOf(s0 + k)) hangBoards(g, b, k, s0 + k, bw, z, arc);
  };
}
/* ---------- nothing of the street stands inside a shop: what a neighbour hung or put down, whose house runs into this one, is folded away when the street cell is ready, and what comes in through a wall is cut off at that wall (walls themselves: 07e). A few milliseconds for each cell, in slices, and nothing afterwards ---------- */
const SWEEP = { n: 0, tri: 0, cut: 0, brd: 0, grown: 0, id: new Uint16Array(0), busy: false };
/* the parts of a flat piece that lie outside a room, or null when it does not touch it. A corner is [x, y, z, its shares of the triangle's three corners] */
const flatArea = P => {
  let A = 0;
  const o = P[0];
  for (let i = 1; i < P.length - 1; i++) {
    const p = P[i],
      q = P[i + 1],
      a = p[0] - o[0],
      b = p[1] - o[1],
      c = p[2] - o[2],
      d = q[0] - o[0],
      e = q[1] - o[1],
      f = q[2] - o[2];
    A += Math.sqrt((b * f - c * e) ** 2 + (c * d - a * f) ** 2 + (a * e - b * d) ** 2) / 2;
  }
  return A;
};
function outsideRoom(r, P) {
  const O = [],
    u = p => (p[0] - r.x) * r.c - (p[2] - r.z) * r.s,
    v = p => (p[0] - r.x) * r.s + (p[2] - r.z) * r.c;
  for (const f of [p => v(p) + 0.03, p => u(p) - r.w - 0.02, p => -u(p) - r.w - 0.02, p => -v(p) - r.d - 0.02, p => p[1] - r.top]) {
    const inn = [],
      out = [],
      D = P.map(f);
    for (let i = 0; i < P.length; i++) {
      const j = (i + 1) % P.length,
        a = D[i],
        b = D[j];
      if (a <= 0) inn.push(P[i]);
      if (a >= 0) out.push(P[i]);
      if (a * b < 0) {
        const t = a / (a - b),
          m = P[i].map((x, k) => x + (P[j][k] - x) * t);
        inn.push(m);
        out.push(m);
      }
    }
    if (inn.length < 3) return null;
    if (out.length > 2 && flatArea(out) > 1e-6) O.push(out);
    P = inn;
  }
  return flatArea(P) < 0.0015 ? null : O;
}
function* sweepRooms(M, ci, cj, B, cs = CITY.dcs) {
  if (!M || !M.length || !PLAN.hg || !ROOM.on) return;
  const G = PLAN.hg,
    C = 2;
  let X0 = ci * cs - 12,
    Z0 = cj * cs - 12,
    X1 = X0 + cs + 24,
    Z1 = Z0 + cs + 24;
  /* the pieces of a long house reach as far as the house does, and a little further */ for (
    let a = Math.floor((ci * cs) / CITY.dcs);
    a * CITY.dcs < (ci + 1) * cs;
    a++
  )
    for (let b = Math.floor((cj * cs) / CITY.dcs); b * CITY.dcs < (cj + 1) * cs; b++)
      for (const i of CITY.byCell.get(a + ',' + b) || []) {
        const c = Math.abs(Math.cos(MAP.bYaw[i])),
          s = Math.abs(Math.sin(MAP.bYaw[i])),
          w = MAP.bw[i] / 2,
          d = MAP.bd[i] / 2,
          ex = w * c + d * s + 2,
          ez = w * s + d * c + 2;
        X0 = Math.min(X0, MAP.bx[i] - ex);
        X1 = Math.max(X1, MAP.bx[i] + ex);
        Z0 = Math.min(Z0, MAP.bz[i] - ez);
        Z1 = Math.max(Z1, MAP.bz[i] + ez);
      }
  const N = Math.ceil(Math.max(X1 - X0, Z1 - Z0) / C),
    occ = new Array(N * N),
    L = [],
    H = new Set();
  for (let i = Math.floor(X0 / G.cs); i <= Math.floor(X1 / G.cs); i++)
    for (let j = Math.floor(Z0 / G.cs); j <= Math.floor(Z1 / G.cs); j++) {
      const l = G.cell(i, j);
      if (l) for (const q of l) H.add(q);
    }
  let n = 0;
  for (const h of H) {
    for (const r of houseRooms(h)) {
      if (ROOM.only && !ROOM.only.has(TRADES[PLAN.t[r.id]].k)) continue;
      const ax = Math.abs(r.c) * r.w + (Math.abs(r.s) * r.d) / 2,
        az = Math.abs(r.s) * r.w + (Math.abs(r.c) * r.d) / 2,
        mx = r.x - (r.s * r.d) / 2,
        mz = r.z - (r.c * r.d) / 2;
      if (mx + ax < X0 || mx - ax > X1 || mz + az < Z0 || mz - az > Z1) continue;
      L.push(r);
      for (let i = Math.max(0, Math.floor((mx - ax - X0) / C)); i <= Math.min(N - 1, Math.floor((mx + ax - X0) / C)); i++)
        for (let j = Math.max(0, Math.floor((mz - az - Z0) / C)); j <= Math.min(N - 1, Math.floor((mz + az - Z0) / C)); j++)
          (occ[j * N + i] || (occ[j * N + i] = [])).push(L.length);
    }
    if (++n % 12 === 0) yield 0;
  }
  if (!L.length) return;
  yield 0;
  /* letters and lamps on a neighbour's wall: a board that hangs in here is taken down, one that only reaches in ends at the wall */
  for (const q of B || []) {
    if (q.i < 0) continue;
    const ex = (Math.cos(q.yaw) * q.w) / 2,
      ez = (-Math.sin(q.yaw) * q.w) / 2,
      x0 = q.x - ex,
      z0 = q.z - ez,
      x1 = q.x + ex,
      z1 = q.z + ez,
      on = t => {
        const a = ((lerp(x0, x1, t) - X0) / C) | 0,
          b = ((lerp(z0, z1, t) - Z0) / C) | 0;
        return a >= 0 && b >= 0 && a < N && b < N && occ[b * N + a];
      };
    if (!on(0) && !on(0.5) && !on(1)) continue;
    for (const r of L) {
      if (q.y - q.h / 2 > r.top) continue;
      const a0 = x0 - r.x,
        b0 = z0 - r.z,
        a1 = x1 - r.x,
        b1 = z1 - r.z,
        h = lineIn(a0 * r.c - b0 * r.s, a0 * r.s + b0 * r.c, a1 * r.c - b1 * r.s, a1 * r.s + b1 * r.c, r.w, -r.d, -0.05);
      if (!h || h[1] - h[0] < 0.02) continue;
      SWEEP.brd++;
      if (h[1] - h[0] > 0.45 || (h[0] > 0.01 && h[1] < 0.99)) {
        dropBoard(q);
        break;
      }
      const a = h[0] > 0.01 ? 0 : h[1],
        b = h[0] > 0.01 ? h[0] : 1,
        m = (a + b) / 2;
      q.x = lerp(x0, x1, m);
      q.z = lerp(z0, z1, m);
      q.w *= b - a;
      q.v[0] = q.x;
      q.v[2] = q.z;
      q.v[4] = q.w / 2;
      BD.dirty = true;
      break;
    }
  }
  /* does this triangle miss that room? */ const miss = (P, r, a, b, c) => {
    let l = 0,
      g = 0,
      f = 0,
      k = 0,
      t = 0;
    for (const i of [a, b, c]) {
      const x = P[i * 3] - r.x,
        z = P[i * 3 + 2] - r.z,
        u = x * r.c - z * r.s,
        v = x * r.s + z * r.c;
      if (u >= r.w) g++;
      if (u <= -r.w) l++;
      if (v >= -0.05) f++;
      if (v <= -r.d) k++;
      if (P[i * 3 + 1] >= r.top) t++;
    }
    return l > 2 || g > 2 || f > 2 || k > 2 || t > 2;
  };
  const near = (P, a, b, c, all) => {
    const x0 = Math.min(P[a * 3], P[b * 3], P[c * 3]),
      x1 = Math.max(P[a * 3], P[b * 3], P[c * 3]),
      z0 = Math.min(P[a * 3 + 2], P[b * 3 + 2], P[c * 3 + 2]),
      z1 = Math.max(P[a * 3 + 2], P[b * 3 + 2], P[c * 3 + 2]);
    if (!all && x1 - x0 < 0.8 && z1 - z0 < 0.8) return null;
    let R = null;
    for (let j = Math.max(0, Math.floor((z0 - Z0) / C)), J = Math.min(N - 1, Math.floor((z1 - Z0) / C)); j <= J; j++)
      for (let i = Math.max(0, Math.floor((x0 - X0) / C)), K_ = Math.min(N - 1, Math.floor((x1 - X0) / C)); i <= K_; i++) {
        const l = occ[j * N + i];
        if (l)
          for (const k of l) {
            const r = L[k - 1];
            if ((R && R.includes(r)) || miss(P, r, a, b, c)) continue;
            (R || (R = [])).push(r);
            if (!all) return R;
          }
      }
    return R;
  };
  const own = (r, x, z) => {
    const h = r.i,
      c = Math.cos(MAP.bYaw[h]),
      s = Math.sin(MAP.bYaw[h]);
    x -= MAP.bx[h];
    z -= MAP.bz[h];
    return Math.abs(x * c - z * s) < MAP.bw[h] / 2 && Math.abs(x * s + z * c) < MAP.bd[h] / 2;
  };
  /* the list of marks is used again from cell to cell, unless two cells are being built at once */ const own_ = !SWEEP.busy;
  if (own_) SWEEP.busy = true;
  try {
    for (const q of M) {
      if (q.material !== MAT.kit && q.material !== MAT.sign && q.material !== MAT.fac) continue;
      const g = q.geometry,
        P = g.attributes.position.array,
        I = g.index.array,
        nv = P.length / 3;
      let id;
      if (own_) {
        if (SWEEP.id.length < nv) SWEEP.id = new Uint16Array(Math.ceil(nv * 1.3));
        id = SWEEP.id;
        id.fill(0, 0, nv);
      } else id = new Uint16Array(nv);
      for (let i = 0, k = 0; i < nv; i++, k += 3) {
        if (i % 30000 === 29999) yield 0;
        const y = P[k + 1];
        if (y > 4.5 || y < 0.2) continue;
        const x = P[k],
          z = P[k + 2],
          a = ((x - X0) / C) | 0,
          b = ((z - Z0) / C) | 0;
        if (a < 0 || b < 0 || a >= N || b >= N) continue;
        const l = occ[b * N + a];
        if (!l) continue;
        for (const j of l) {
          const r = L[j - 1],
            u = x - r.x,
            w = z - r.z,
            v = u * r.s + w * r.c;
          if (v > -0.05 || v < -r.d || y > r.top) continue;
          const e = u * r.c - w * r.s;
          if (e < r.w && e > -r.w) {
            id[i] = j;
            break;
          }
        }
      }
      yield 0;
      const X = [],
        fold = [];
      for (let t = 0; t < I.length; t += 3) {
        if (t % 60000 === 59997) yield 0;
        const a = I[t],
          b = I[t + 1],
          c = I[t + 2],
          e = id[a] || id[b] || id[c];
        if (b === c) continue;
        if (e) {
          const r = L[e - 1];
          /* all of it inside that house */ if (
            (id[a] || own(r, P[a * 3], P[a * 3 + 2])) &&
            (id[b] || own(r, P[b * 3], P[b * 3 + 2])) &&
            (id[c] || own(r, P[c * 3], P[c * 3 + 2]))
          )
            fold.push(t);
          else X.push(t);
          continue;
        }
        /* a long piece runs through a room without a corner in it */ const y0 = P[a * 3 + 1],
          y1 = P[b * 3 + 1],
          y2 = P[c * 3 + 1];
        if ((y0 > 4.5 && y1 > 4.5 && y2 > 4.5) || (y0 < 0.2 && y1 < 0.2 && y2 < 0.2)) continue;
        if (near(P, a, b, c)) X.push(t);
      }
      if (!fold.length && !X.length) continue;
      yield 0;
      /* corners nobody needs any more take the new ones */ const used = new Set(),
        fv = [],
        xv = [],
        xt = [];
      for (const t of X) {
        used.add(I[t]);
        used.add(I[t + 1]);
        used.add(I[t + 2]);
      }
      for (const t of fold) {
        for (let k = 0; k < 3; k++) {
          const i = I[t + k];
          if (id[i] && !used.has(i)) {
            id[i] = 0;
            fv.push(i);
          }
        }
        I[t + 1] = I[t + 2] = I[t];
        SWEEP.tri++;
      }
      const AT = Object.values(g.attributes),
        mix = (A, n, k, [a, b, c, p, q, r]) => {
          const f = A instanceof Float32Array;
          for (let i = 0; i < n; i++) {
            const v = A[a * n + i] * p + A[b * n + i] * q + A[c * n + i] * r;
            A[k * n + i] = f ? v : Math.round(v);
          }
        };
      let cnt = 0;
      for (const t of X) {
        const a = I[t],
          b = I[t + 1],
          c = I[t + 2],
          R = near(P, a, b, c, true);
        if (!R) continue;
        const at = (i, p, q, r) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], p, q, r];
        let S = [[at(a, 1, 0, 0), at(b, 0, 1, 0), at(c, 0, 0, 1)]],
          T = [];
        for (const r of R) {
          const E = [];
          let hit = false;
          for (const p of S) {
            const o = outsideRoom(r, p);
            if (o) {
              hit = true;
              E.push(...o);
            } else E.push(p);
          }
          if (hit) {
            S = E;
            T.push(r);
          }
        }
        if (!T.length) continue;
        SWEEP.cut++;
        /* behind that house's own walls nobody sees it */ S = S.filter(p => !T.some(r => p.every(q => own(r, q[0], q[2]))));
        let first = true;
        const put = (i, j, k) => {
          let s = -1;
          if (first) {
            s = t;
            first = false;
          } else if (fold.length) s = fold.pop();
          if (s < 0) xt.push(i, j, k);
          else {
            I[s] = i;
            I[s + 1] = j;
            I[s + 2] = k;
          }
        };
        for (const p of S) {
          const J = p.map(q => {
            if (q[3] > 0.9999) return a;
            if (q[4] > 0.9999) return b;
            if (q[5] > 0.9999) return c;
            const w = [a, b, c, q[3], q[4], q[5]];
            if (fv.length) {
              const k = fv.pop();
              for (const o of AT) mix(o.array, o.itemSize, k, w);
              return k;
            }
            xv.push(w);
            return nv + xv.length - 1;
          });
          for (let i = 1; i < J.length - 1; i++) put(J[0], J[i], J[i + 1]);
        }
        if (first) I[t + 1] = I[t + 2] = I[t];
        if (++cnt % 40 === 0) yield 0;
      }
      if (xv.length || xt.length) {
        /* no free places: the lists get longer */ SWEEP.grown++;
        for (const k in g.attributes) {
          const o = g.attributes[k],
            A = new o.array.constructor((nv + xv.length) * o.itemSize);
          A.set(o.array);
          xv.forEach((w, i) => mix(A, o.itemSize, nv + i, w));
          const e = new THREE.BufferAttribute(A, o.itemSize, o.normalized);
          e.onUploadCallback = o.onUploadCallback;
          g.setAttribute(k, e);
        }
        const o = g.index,
          A = new (nv + xv.length > 65535 ? Uint32Array : I.constructor)(I.length + xt.length);
        A.set(I);
        A.set(xt, I.length);
        const e = new THREE.BufferAttribute(A, 1);
        e.onUploadCallback = o.onUploadCallback;
        g.setIndex(e);
      }
      SWEEP.n++;
      yield 0;
    }
  } finally {
    if (own_) SWEEP.busy = false;
  }
}
/* the ledges over a neighbour's shops, built in the cells of the middle distance */
{
  const gen = STREAM.mid.gen;
  STREAM.mid.gen = function* (ci, cj, light) {
    const M = yield* gen(ci, cj, light);
    try {
      yield* sweepRooms(M, ci, cj, null, STREAM.mid.cs);
    } catch (e) {
      roomOops('ledges', e);
    }
    return M;
  };
}
/* boards belong to the street cell they were built with and leave with it */
{
  const gen = STREAM.near.gen;
  STREAM.near.gen = function* (ci, cj, light) {
    const L = [],
      G = gen(ci, cj, light);
    let r;
    do {
      BD.cur = L;
      try {
        r = G.next();
      } finally {
        BD.cur = null;
      }
      if (!r.done) yield r.value;
    } while (!r.done);
    const M = r.value;
    try {
      yield* sweepRooms(M, ci, cj, L);
    } catch (e) {
      roomOops('sweep', e);
    }
    const off = () => {
      for (const q of L) dropBoard(q);
      if (L.fr) for (const q of L.fr) FRONTS.L.delete(q);
      L.length = 0;
      L.fr = null;
      FRONTS.dirty = true;
    };
    if (M && M.length) M[0].geometry.addEventListener('dispose', off);
    else if (L.length) off();
    FRONTS.dirty = true;
    return M;
  };
}
/* is this bay open now? The shop logic knows the hours (18c) */
const bayOpen = k => (k.painted ? false : typeof bzOpen === 'function' && typeof BZ !== 'undefined' ? bzOpen(k) : true);
/* ---------- shutters ---------- */
const SHUT = { m: null, max: 150, R: [40, 55, 75, 95], tex: null, L: [], h: -1 };
const SHC = [
  '#8b8f92',
  '#9aa3a8',
  '#5d7f8e',
  '#2f5f8a',
  '#7d8a5a',
  '#3f6f52',
  '#9a5b45',
  '#a8483a',
  '#b08a3c',
  '#c9a23a',
  '#6a5a7a',
  '#4a5560',
  '#b8b2a4',
  '#7a8f96',
  '#8a6a4a',
].map(srgb);
function shutterArt(S, n) {
  /* what is painted across the slats; alpha = where there is paint over the ground colour */
  const c = cv(S),
    g = c.getContext('2d', { willReadFrequently: true }),
    out = [],
    T = (s, x, y, w, z, f, col, o) => bText({ g, m: null }, s, x, y, w, z, f, col, o || {}),
    k = 256;
  const D = [
    () => {},
    () => {
      g.fillStyle = 'rgba(30,30,32,.75)';
      g.fillRect(0, k * 0.72, k, k * 0.28);
    },
    () => {
      T('NO PARKING', 128, 118, 220, 34, 'kha', '#b3221a');
      T('गाडी लावू नये', 128, 168, 200, 22, 'bal', '#b3221a');
    },
    ...BBRAND.map(b => () => {
      g.fillStyle = b[2];
      g.fillRect(0, 0, k, k);
      icon(g, b[4], 128, 88, 58);
      T(b[0], 128, 178, 230, 38, 'arc', b[3]);
      T(b[1], 128, 222, 200, 20, 'bal', b[3]);
    }),
    () => {
      T('दुकान बंद आहे', 128, 110, 224, 32, 'yat', '#f4f0e4');
      T('CLOSED', 128, 162, 150, 24, 'kha', '#f4f0e4');
    },
    () => {
      T('TO LET', 128, 112, 200, 44, 'ant', '#b3221a');
      T('26 14 38', 128, 172, 170, 26, 'pop', '#14110d');
    },
    () => {
      /* the evening local */ g.fillStyle = '#e8a03a';
      g.fillRect(0, 0, k, k);
      g.fillStyle = '#d8622a';
      g.beginPath();
      g.arc(178, 112, 44, 0, TAU);
      g.fill();
      g.fillStyle = '#5a2a4a';
      for (let i = 0; i < 15; i++) {
        const h = 30 + ((i * 37) % 70);
        g.fillRect(i * 18, 178 - h, 15, h);
      }
      g.fillStyle = '#6a2a7a';
      g.fillRect(0, 158, k, 58);
      g.fillStyle = '#f2d23a';
      g.fillRect(0, 196, k, 12);
      g.fillStyle = '#1c1a22';
      for (let i = 0; i < 6; i++) {
        g.fillRect(8 + i * 43, 168, 14, 20);
        g.fillRect(26 + i * 43, 164, 13, 48);
      }
      g.fillStyle = '#3a3034';
      g.fillRect(0, 216, k, 40);
    },
    () => {
      /* a taxi */ g.fillStyle = '#7fc0c8';
      g.fillRect(0, 0, k, k);
      g.fillStyle = '#4a4a4e';
      g.fillRect(0, 200, k, 56);
      g.fillStyle = '#f2c21a';
      g.beginPath();
      g.moveTo(66, 146);
      g.lineTo(92, 98);
      g.lineTo(166, 98);
      g.lineTo(194, 146);
      g.fill();
      g.fillStyle = '#17181a';
      rrect(g, 24, 144, 212, 52, 16);
      g.fill();
      g.fillStyle = '#cfe8ee';
      g.fillRect(96, 108, 30, 34);
      g.fillRect(134, 108, 32, 34);
      for (const x of [72, 188]) {
        g.fillStyle = '#0c0c0e';
        g.beginPath();
        g.arc(x, 198, 23, 0, TAU);
        g.fill();
        g.fillStyle = '#c9ccce';
        g.beginPath();
        g.arc(x, 198, 10, 0, TAU);
        g.fill();
      }
      T('मुंबई', 128, 52, 180, 40, 'yat', '#ffffff', { out: '#14405a', ow: 0.14 });
    },
    () => {
      /* sea, sun, boats */ const q = g.createLinearGradient(0, 0, 0, 150);
      q.addColorStop(0, '#2a3a7a');
      q.addColorStop(1, '#f08a4a');
      g.fillStyle = q;
      g.fillRect(0, 0, k, 150);
      g.fillStyle = '#ffe08a';
      g.beginPath();
      g.arc(128, 146, 40, PI, 0);
      g.fill();
      g.fillStyle = '#1f6a80';
      g.fillRect(0, 146, k, 110);
      g.strokeStyle = 'rgba(255,240,200,.5)';
      g.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        g.beginPath();
        g.moveTo((i * 67) % 230, 160 + i * 6);
        g.lineTo(((i * 67) % 230) + 34, 160 + i * 6);
        g.stroke();
      }
      for (const [x, y, z] of [
        [60, 178, 1],
        [190, 196, 1.3],
      ]) {
        g.fillStyle = '#7a2a1c';
        g.beginPath();
        g.moveTo(x - 34 * z, y);
        g.lineTo(x + 34 * z, y);
        g.lineTo(x + 22 * z, y + 14 * z);
        g.lineTo(x - 22 * z, y + 14 * z);
        g.fill();
        g.fillStyle = '#f6f1e4';
        g.beginPath();
        g.moveTo(x, y - 3);
        g.lineTo(x, y - 48 * z);
        g.lineTo(x + 26 * z, y - 3);
        g.fill();
      }
    },
    () => {
      /* Warli figures, chalk white on mud red */ g.fillStyle = '#7a3420';
      g.fillRect(0, 0, k, k);
      g.strokeStyle = g.fillStyle = '#f2e8d8';
      g.lineWidth = 3;
      g.lineCap = 'round';
      const man = (x, y, a) => {
        g.beginPath();
        g.moveTo(x - 9, y - 12);
        g.lineTo(x + 9, y - 12);
        g.lineTo(x, y);
        g.fill();
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 8, y + 12);
        g.lineTo(x + 8, y + 12);
        g.fill();
        g.beginPath();
        g.arc(x, y - 19, 4.5, 0, TAU);
        g.fill();
        g.beginPath();
        g.moveTo(x - 8, y + 12);
        g.lineTo(x - 11 - a, y + 27);
        g.moveTo(x + 8, y + 12);
        g.lineTo(x + 11 - a, y + 27);
        g.moveTo(x - 9, y - 12);
        g.lineTo(x - 17, y - 2 + a);
        g.moveTo(x + 9, y - 12);
        g.lineTo(x + 17, y - 2 - a);
        g.stroke();
      };
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU * 0.95;
        man(128 + Math.cos(a) * (40 + i * 2.6), 124 + Math.sin(a) * (34 + i * 2.6), (i % 3) * 3 - 3);
      }
      g.beginPath();
      g.arc(128, 124, 12, 0, TAU);
      g.fill();
      for (let i = 0; i < 32; i++) {
        g.beginPath();
        g.moveTo(i * 8, 250);
        g.lineTo(i * 8 + 4, 240);
        g.lineTo(i * 8 + 8, 250);
        g.fill();
      }
    },
    () => {
      /* rangoli */ g.fillStyle = '#1f4f7a';
      g.fillRect(0, 0, k, k);
      g.translate(128, 128);
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 12; i++) {
          g.save();
          g.rotate((i / 12) * TAU + r * 0.26);
          g.fillStyle = ['#f2c21a', '#e84a7a', '#f6f1e4', '#4ac08a'][r];
          g.beginPath();
          g.ellipse(0, -(108 - r * 27), 13 - r * 2, 26 - r * 4, 0, 0, TAU);
          g.fill();
          g.restore();
        }
      g.fillStyle = '#f08a2a';
      g.beginPath();
      g.arc(0, 0, 16, 0, TAU);
      g.fill();
      g.translate(-128, -128);
    },
    () => {
      /* kites */ g.fillStyle = '#9ad0e8';
      g.fillRect(0, 0, k, k);
      [
        [70, 70, '#d8281c'],
        [160, 60, '#f2c21a'],
        [200, 130, '#1f8a5a'],
        [100, 150, '#7a2a8a'],
        [40, 190, '#e8641a'],
      ].forEach(([x, y, c2]) => {
        g.fillStyle = c2;
        g.beginPath();
        g.moveTo(x, y - 30);
        g.lineTo(x + 24, y);
        g.lineTo(x, y + 30);
        g.lineTo(x - 24, y);
        g.fill();
        g.strokeStyle = 'rgba(30,20,20,.6)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x, y - 30);
        g.lineTo(x, y + 30);
        g.quadraticCurveTo(x + 20, y + 70, 128, 256);
        g.stroke();
      });
    },
    () => {
      /* bills pasted over bills */ const R = RNG(5);
      for (let i = 0; i < 14; i++) {
        const x = R.r(-10, 200),
          y = R.r(40, 200),
          c2 = R.p(BBRAND);
        g.save();
        g.translate(x, y);
        g.rotate(R.r(-0.05, 0.05));
        g.fillStyle = R.p(['#e8e0c8', '#f2c21a', '#d8502a', '#cfe0e4', '#e8b0c0']);
        g.fillRect(0, 0, 62, 80);
        g.fillStyle = R.p(['#14110d', '#a3180f', '#12408a']);
        g.fillRect(6, 8, 50, 14);
        for (let j = 0; j < 5; j++) g.fillRect(8, 30 + j * 9, 20 + R() * 26, 3);
        g.restore();
      }
    },
  ];
  for (let i = 0; i < Math.min(n, D.length); i++) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, S, S);
    g.setTransform(S / 256, 0, 0, S / 256, 0, 0);
    g.globalAlpha = 1;
    D[i]();
    out.push(g.getImageData(0, 0, S, S).data);
  }
  return out;
}
function buildShutters() {
  if (BD.on === false) return;
  const S = Q.level > 1 ? 256 : 128,
    A = shutterArt(S, 40),
    N = A.length,
    d = new Uint8Array(S * S * 4 * N);
  for (let l = 0; l < N; l++) d.set(A[l], l * S * S * 4);
  const t = (SHUT.tex = new THREE.DataArrayTexture(d, S, S, N));
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  t.needsUpdate = true;
  SHUT.arts = N;
  /* 34 curved slats, a bottom rail with two handles, side guides. y runs 0..1 over the opening */ const P = [],
    Nn = [],
    I = [];
  let v = 0;
  const quad = (y0, z0, y1, z1, x0 = -0.5, x1 = 0.5, k = 0) => {
    const dy = y1 - y0,
      dz = z1 - z0,
      l = hyp(dy * 3, dz) || 1;
    for (const [x, y, z] of [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z1],
      [x0, y1, z1],
    ]) {
      P.push(x, y, z, k);
      Nn.push(0, -dz / l, (dy * 3) / l);
    }
    I.push(v, v + 1, v + 2, v, v + 2, v + 3);
    v += 4;
  };
  const n = 34;
  for (let i = 0; i < n; i++) {
    const a = 0.012 + (i / n) * 0.988,
      h = 0.988 / n;
    quad(a, 0.004, a + h * 0.3, 0.017);
    quad(a + h * 0.3, 0.017, a + h * 0.74, 0.017);
    quad(a + h * 0.74, 0.017, a + h, 0.004);
  }
  quad(0, 0.03, 0.014, 0.03, -0.5, 0.5, 1);
  quad(0.014, 0.03, 0.0145, 0.002, -0.5, 0.5, 1);
  for (const s of [-1, 1]) {
    quad(0, 0.034, 1, 0.034, s * 0.515 - 0.017, s * 0.515 + 0.017, 2);
    quad(0.006, 0.055, 0.012, 0.055, s * 0.2 - 0.05, s * 0.2 + 0.05, 1);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      P.filter((_, i) => i % 4 < 3),
      3,
    ),
  );
  g.setAttribute(
    'aK',
    new THREE.Float32BufferAttribute(
      P.filter((_, i) => i % 4 === 3),
      1,
    ),
  );
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  g.setIndex(I);
  SHUT.a = {};
  for (const k of ['iA', 'iB', 'iT']) {
    const a = (SHUT.a[k] = new THREE.InstancedBufferAttribute(new Float32Array(SHUT.max * 4), 4));
    a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(k, a);
  }
  g.instanceCount = 0;
  /* iA place, yaw · iB width, height, how far up (0 shut .. 1 rolled away), number · iT ground colour, picture */
  MAT.shut = patch(std({ roughness: 0.55 }), 'shut', {
    u: { uSh: { value: t } },
    vp: 'attribute vec4 iA,iB,iT; attribute float aK; varying vec2 vQ; flat varying vec4 vT,vI; varying float vKd;',
    vb: 'float cy_=cos(iA.w),sy_=sin(iA.w); float y_=aK>1.5?position.y:min(1.,position.y+iB.z); vQ=vec2(position.x+.5,aK>1.5?position.y:position.y); vT=iT; vI=iB; vKd=aK; vec3 n0_=vec3(sy_,0.,cy_); transformed=iA.xyz+vec3(cy_,0.,-sy_)*position.x*iB.x+vec3(0.,y_*iB.y,0.)+n0_*(position.z+.012); vNormal=normalize((viewMatrix*vec4(n0_*normal.z+vec3(0.,normal.y,0.),0.)).xyz);',
    fp: 'precision highp sampler2DArray; uniform highp sampler2DArray uSh; varying vec2 vQ; flat varying vec4 vT,vI; varying float vKd; float rs_;',
    map: 'if(vKd<.5&&vQ.y+vI.z>1.002) discard; vec4 ar_=texture(uSh,vec3(vQ.x,1.-vQ.y,vT.w)); vec4 n1_=texture2D(uNoise,vQ*vec2(.31,.23)+vI.w*.37),n2_=texture2D(uNoise,vec2(vQ.x*1.7,vQ.y*.21)+vI.w*.11); diffuseColor.rgb=mix(vT.rgb,ar_.rgb,ar_.a*(vKd<.5?1.:0.)*(.82-.5*smoothstep(.5,.75,n1_.g))); if(vKd>1.5) diffuseColor.rgb=vec3(.16,.16,.165); else if(vKd>.5) diffuseColor.rgb*=.55; float w_=fract(vI.w*7.3); rs_=smoothstep(.66-.20*w_,.80-.14*w_,n1_.r*.55+n2_.g*.45+.26*exp(-vQ.y*7.)); vec3 ru_=mix(vec3(.23,.095,.04),vec3(.10,.045,.025),n1_.a); diffuseColor.rgb=mix(diffuseColor.rgb,ru_,rs_*.9); diffuseColor.rgb*=(.78+.34*n2_.r)*mix(.62,1.,smoothstep(0.,.22,vQ.y)); { float s_=fract((vQ.y-.012)/.988*34.); float f_=fwidth(vQ.y*34.); diffuseColor.rgb*=mix(1.-.42*(1.-smoothstep(0.,.10,s_)+smoothstep(.88,1.,s_)),.84,clamp(f_,0.,1.)); }',
    rough: 'roughnessFactor=mix(.42,.92,rs_);',
    metal: 'metalnessFactor=.35*(1.-rs_)*(1.-ar_.a);',
  });
  const m = (SHUT.m = new THREE.Mesh(g, MAT.shut));
  m.frustumCulled = false;
  m.receiveShadow = true;
  m.matrixAutoUpdate = false;
  m.visible = false;
  scene.add(m);
}
/* a shutter on its way up or down takes a few seconds, and you hear it when you are near */
function shutterStep(dt, px, pz) {
  const F = FRONTS;
  F.t -= dt;
  const h = typeof clockH === 'function' ? Math.floor(clockH() * 4) : 0,
    moving = SHUT.mv;
  if (F.t > 0 && !F.dirty && !moving) return;
  const slow = F.t <= 0 || F.dirty;
  if (slow) {
    F.t = 0.4;
    F.dirty = false;
    const R = SHUT.R[Q.level] || 75,
      L = (SHUT.L = []);
    for (const q of F.L) {
      const d = (q.d = hyp(q.x - px, q.z - pz));
      if (d > R) {
        q.sh = undefined;
        continue;
      }
      const o = (bayOpen(q.clock) && !q.lock && !q.wait) || !!q.hold;
      q.want = o ? 0 : 1;
      if (q.sh === undefined) q.sh = q.want;
      if (q.sh !== q.want || q.sh > 0) L.push(q); /* the lights go out with the shop */
    }
    L.sort((a, b) => a.d - b.d);
    if (h !== SHUT.h || slow) {
      SHUT.h = h;
      for (const r of BD.L)
        if (r.clock) {
          const on = bayOpen(r.clock) ? 1 : 0;
          if (r.on !== on) {
            r.on = on;
            boardState(r);
          }
        }
    }
  }
  let mv = false;
  for (const q of SHUT.L)
    if (q.sh !== q.want) {
      if (!q.run && q.d < 22 && SND.shutter) SND.shutter(q.d, q.want);
      q.run = 1;
      const v = dt / 3.2;
      q.sh = q.want > q.sh ? Math.min(1, q.sh + v) : Math.max(0, q.sh - v);
      mv = true;
      if (q.sh === q.want) q.run = 0;
    }
  SHUT.mv = mv;
  if (!SHUT.m) return;
  const A = SHUT.a;
  let n = 0;
  for (const q of SHUT.L) {
    if (n >= SHUT.max) break;
    if (q.sh <= 0) continue;
    const r = hash(q.sd * 3 + 1),
      c = SHC[Math.floor(r * SHC.length)],
      a = hash(q.sd * 5 + 2),
      w = q.w * 0.896;
    A.iA.setXYZW(n, q.x, YB + q.top * 0.03, q.z, q.yaw);
    A.iB.setXYZW(n, w, q.top * 0.798, 1 - q.sh, hash(q.sd + 9));
    A.iT.setXYZW(n, c[0], c[1], c[2], a < 0.42 ? 0 : 1 + Math.floor(((a - 0.42) / 0.58) * (SHUT.arts - 1)));
    n++;
  }
  for (const k in A) {
    A[k].clearUpdateRanges();
    A[k].addUpdateRange(0, n * 4);
    A[k].needsUpdate = true;
  }
  SHUT.m.geometry.instanceCount = n;
  SHUT.m.visible = n > 0;
}
HOOK.load.push(async () => {
  buildShutters();
});
HOOK.draw.push(dt => shutterStep(dt, ATTRACT.on ? camera.position.x : PL.x, ATTRACT.on ? camera.position.z : PL.z));
