/* TOUCH: how deep a hand, its fingers, a held thing or the forearm is in a body (clothes included), in another person, a wall, furniture or a vehicle, and the shortest way out.
   For others: TOUCH.depth, path, feel, skin, hold, allow, keep, last, shapes, hand (explained at the end of the file). Reads the pose being solved (WP, WQ, RS of 13c_motion.js) and the measured shapes of 13ch_shapes.js; moves nothing itself */
const TOUCH = (() => {
  const TROWS = 19,
    HROWS = 13,
    AROUND = 24,
    LROWS = 6,
    LAROUND = 12,
    TY0 = 0.78,
    TSTEP = 0.04,
    HSTEP = 0.03,
    HY0 = { m: 1.46, f: 1.4 },
    HZ = { m: 0.018, f: -0.035 },
    SOFT = 0.0015 /* skin and cloth give way by this much before it counts */,
    PARTS = ['thumb', 'index', 'middle', 'ring', 'little', 'palm', 'wrist', 'thing'],
    /* limbs: joint, next joint; thigh, shin, upper arm, forearm of the left side, then of the right */
    LA = [14, 15, 7, 8, 18, 19, 11, 12],
    LB = [15, 16, 8, 9, 19, 20, 12, 13],
    LNAME = ['thigh', 'shin', 'arm', 'forearm'],
    /* the balls of a hand joined to fingers; the palm is three plates: wrist, two rows of balls, roots of the fingers (each from the index to the little side) */
    WEB = [23, 0],
    PLATES = [28, 29, 20, 23, 23, 20, 24, 27, 27, 24, 16, 4];
  for (let f = 0; f < 5; f++) for (let i = 0; i < 3; i++) WEB.push(f * 4 + i, f * 4 + i + 1);
  /* ---------- the measured shapes, unpacked when somebody is first asked for ---------- */
  const CODE = {};
  let coded = false;
  const unpack = (table, name, step, out, more) => {
    if (!coded) {
      for (let i = 0; i < TOUCHSHAPES.signs.length; i++) CODE[TOUCHSHAPES.signs[i]] = i + 1;
      coded = true;
    }
    let t = table[name];
    if (t && t.length < 40) t = table[t];
    if (!t) return false;
    for (let i = 0; i < out.length; i++) {
      const v = (CODE[t[i]] || 0) * step;
      if (more ? v > out[i] : true) out[i] = v;
    }
    return true;
  };
  /* value and slopes (round, along) side by side: the slopes are smoothed so that a hand sliding along feels no edges */
  const sloped = (R, rows, n) => {
    const A = new Float32Array(rows * n * 3);
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < n; j++) {
        const o = (i * n + j) * 3,
          a = Math.max(0, i - 1),
          b = Math.min(rows - 1, i + 1),
          l = i * n + ((j + n - 1) % n),
          r = i * n + ((j + 1) % n);
        A[o] = R[i * n + j];
        A[o + 1] = (R[r] - R[l]) / 2;
        A[o + 2] = (R[b * n + j] - R[a * n + j]) / (b - a);
      }
    return A;
  };
  const SKEL = {};
  const skelOf = SK => {
    const s = SK === HUM.sk.f ? 'f' : 'm';
    let S = SKEL[s];
    if (S && S.of === SK) return S;
    const R = SK.rest,
      at = b => [R[b * 12 + 3], R[b * 12 + 7], R[b * 12 + 11]];
    S = SKEL[s] = { of: SK, s, R, limb: [], ball: [], far: [] };
    S.spY = [0, 1, 2, 3, 4].map(b => at(b)[1]);
    S.spZ = [0, 1, 2, 3, 4].map(b => at(b)[2]);
    for (let i = 0; i < 8; i++) {
      const a = at(LA[i]),
        b = at(LB[i]),
        l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l];
      let e = [-u[2] * u[0], -u[2] * u[1], 1 - u[2] * u[2]];
      const m = Math.hypot(...e);
      e = e.map(v => v / m);
      const g = i < 4 ? 1 : -1;
      S.limb.push([...a, ...u, ...e, (u[1] * e[2] - u[2] * e[1]) * g, (u[2] * e[0] - u[0] * e[2]) * g, (u[0] * e[1] - u[1] * e[0]) * g, l]);
    }
    /* the balls of both hands in the frames of their joints; a second set hangs on the hand alone, for people far enough to have no fingers */
    const loc = (b, x, y, z) => {
      const o = b * 12,
        X = x - R[o + 3],
        Y = y - R[o + 7],
        Z = z - R[o + 11];
      return [
        R[o] * X + R[o + 4] * Y + R[o + 8] * Z,
        R[o + 1] * X + R[o + 5] * Y + R[o + 9] * Z,
        R[o + 2] * X + R[o + 6] * Y + R[o + 10] * Z,
      ];
    };
    for (let r = 0; r < 2; r++) {
      const A = new Float64Array(150),
        F = new Float64Array(150);
      TOUCHSHAPES.hand[s].forEach(([b, x, y, z, q], i) => {
        const j = r ? (b === 9 ? 13 : b + 15) : b,
          X = r ? -x : x;
        A.set([j, ...loc(j, X, y, z), q], i * 5);
        F.set([r ? 13 : 9, ...loc(r ? 13 : 9, X, y, z), q], i * 5);
      });
      S.ball.push(A);
      S.far.push(F);
    }
    return S;
  };
  /* what somebody has on, as one body: the outermost of skin and every garment, and the belly for the fat ones */
  const SUITS = new Map();
  const suitOf = c => {
    const w = c.wear;
    if (c.tSuit && c.tWear === w && c.tFat === (c.o.fat || 0)) return c.tSuit;
    const f = c.o.k === 'f',
      fat = Math.round(Math.max(-0.1, c.o.fat || 0) * 20) / 20;
    let key = f ? 'f' : 'm';
    const names = [];
    if (w)
      for (const g of w)
        if (g.P && g.P.n && !g.when) {
          const n = g.P.n === 'b_hero' || g.P.n === 'h_hero' ? 'hero' : g.P.n;
          if (!names.includes(n)) names.push(n);
        }
    key += fat + names.join();
    let S = SUITS.get(key);
    if (!S) {
      const T = new Float32Array(TROWS * AROUND),
        L = new Float32Array(4 * LROWS * LAROUND),
        H = new Float32Array(HROWS * AROUND),
        D = TOUCHSHAPES,
        most = (tab, st, out) => {
          for (const n of names) unpack(tab, n, st, out, true);
        };
      most(D.trunk, 0.003, T);
      most(D.limbs, 0.0015, L);
      most(D.head, 0.0015, H);
      /* what nobody has measured, or a blouse without a skirt, is filled up with a plain body */
      const base = (tab, name, st, out, n) => {
        const B = new Float32Array(out.length);
        unpack(tab, name, st, B, false);
        for (let i = 0; i < out.length; i += n) {
          let k = 0;
          for (let j = 0; j < n; j++) if (out[i + j] > 0) k++;
          if (k < n / 2) for (let j = 0; j < n; j++) out[i + j] = Math.max(out[i + j], B[i + j]);
          else
            for (let j = 0; j < n; j++)
              if (out[i + j] <= 0) {
                let a = 1,
                  b = 1;
                while (out[i + ((j + a) % n)] <= 0) a++;
                while (out[i + ((j + n - b) % n)] <= 0) b++;
                out[i + j] = (out[i + ((j + a) % n)] * b + out[i + ((j + n - b) % n)] * a) / (a + b);
              }
        }
      };
      base(D.trunk, f ? 'b_fmed' : 'b_a08', 0.003, T, AROUND);
      base(D.limbs, f ? 'b_fmed' : 'b_a08', 0.0015, L, LAROUND);
      base(D.head, f ? 'h_fmed' : 'h_a08', 0.0015, H, AROUND);
      if (fat) {
        const B = new Float32Array(T.length);
        unpack(D.belly, f ? 'f' : 'm', 0.0015, B, false);
        for (let i = 0; i < T.length; i++) T[i] += B[i] * fat;
      }
      S = { T: sloped(T, TROWS, AROUND), H: sloped(H, HROWS, AROUND), L: [], s: f ? 'f' : 'm' };
      for (let i = 0; i < 4; i++) S.L.push(sloped(L.subarray(i * LROWS * LAROUND, (i + 1) * LROWS * LAROUND), LROWS, LAROUND));
      S.r = S.L.map(A => {
        let m = 0;
        for (let i = 0; i < A.length; i += 3) m = Math.max(m, A[i]);
        return m;
      });
      /* the forearm as three balls: its mean thickness in the sleeve */
      S.fore = [0.3, 0.55, 0.8].map(k => {
        let m = 0;
        for (let j = 0; j < LAROUND; j++) m += L[3 * LROWS * LAROUND + Math.round(k * 5) * LAROUND + j];
        return (m / LAROUND) * 0.95;
      });
      if (SUITS.size > 400) SUITS.clear();
      SUITS.set(key, S);
    }
    c.tWear = w;
    c.tFat = c.o.fat || 0;
    return (c.tSuit = S);
  };
  /* ---------- a person in space: where the joints are and how a point goes back into the resting figure ---------- */
  const newBody = () => ({
    c: null,
    P: null,
    Q: null,
    po: 0,
    qo: 0,
    rs: 1,
    S: null,
    suit: null,
    M: new Float64Array(22 * 12),
    ok: new Int32Array(22),
    n: 0,
    live: false,
    fn: -1,
  });
  const setBody = (B, c, P, Q, qo, rs, SK) => {
    B.c = c;
    B.P = P;
    B.Q = Q;
    B.qo = qo;
    B.rs = rs;
    B.S = skelOf(SK);
    B.suit = suitOf(c);
    B.n++;
    return B;
  };
  /* row by row: rest place = M * world place */
  const toRest = (B, b) => {
    const M = B.M,
      o = b * 12;
    if (B.ok[b] === B.n) return o;
    B.ok[b] = B.n;
    const q = B.qo + b * 4,
      Q = B.Q,
      x = Q[q],
      y = Q[q + 1],
      z = Q[q + 2],
      w = Q[q + 3],
      /* turning of the joint, columns = its axes */
      a00 = 1 - 2 * (y * y + z * z),
      a01 = 2 * (x * y - z * w),
      a02 = 2 * (x * z + y * w),
      a10 = 2 * (x * y + z * w),
      a11 = 1 - 2 * (x * x + z * z),
      a12 = 2 * (y * z - x * w),
      a20 = 2 * (x * z - y * w),
      a21 = 2 * (y * z + x * w),
      a22 = 1 - 2 * (x * x + y * y),
      R = B.S.R,
      P = B.P,
      p = b * 3,
      k = 1 / B.rs;
    for (let i = 0; i < 3; i++) {
      const r0 = R[o + i * 4] * k,
        r1 = R[o + i * 4 + 1] * k,
        r2 = R[o + i * 4 + 2] * k,
        m = o + i * 4;
      M[m] = r0 * a00 + r1 * a01 + r2 * a02;
      M[m + 1] = r0 * a10 + r1 * a11 + r2 * a12;
      M[m + 2] = r0 * a20 + r1 * a21 + r2 * a22;
      M[m + 3] = R[o + i * 4 + 3] - M[m] * P[p] - M[m + 1] * P[p + 1] - M[m + 2] * P[p + 2];
    }
    return o;
  };
  /* the answers of the distance functions: distance to the surface (minus = inside), normal in the world, and the place named */
  let D = 0,
    NX = 0,
    NY = 0,
    NZ = 0,
    WHAT = '';
  /* rings: distance in the resting figure; _s, _c, _a = normal along the second axis, the first axis and the bone */
  let _s = 0,
    _c = 0,
    _a = 0,
    RADIUS = 0;
  const ringed = (A, rows, n, fr, first, second, step) => {
    const r = Math.sqrt(first * first + second * second) || 1e-6,
      s = Math.abs(first) + Math.abs(second) || 1e-6,
      f = first / s,
      a = ((second >= 0 ? 1 - f : 3 + f) * n) / 4;
    let end = false;
    if (fr < 0) {
      fr = 0;
      end = true;
    } else if (fr > rows - 1) {
      fr = rows - 1;
      end = true;
    }
    const i = Math.min(rows - 2, fr | 0),
      u = fr - i,
      j = Math.min(n - 1, a | 0),
      v = a - j,
      j1 = j + 1 === n ? 0 : j + 1,
      p = (i * n + j) * 3,
      q = (i * n + j1) * 3,
      p1 = p + n * 3,
      q1 = q + n * 3,
      w0 = (1 - u) * (1 - v),
      w1 = (1 - u) * v,
      w2 = u * (1 - v),
      w3 = u * v,
      R = A[p] * w0 + A[q] * w1 + A[p1] * w2 + A[q1] * w3,
      ra = A[p + 1] * w0 + A[q + 1] * w1 + A[p1 + 1] * w2 + A[q1 + 1] * w3,
      ry = end ? 0 : (A[p + 2] * w0 + A[q + 2] * w1 + A[p1 + 2] * w2 + A[q1 + 2] * w3) / step,
      c = first / r,
      g = second / r,
      h = Math.abs(c) + Math.abs(g),
      t = clamp((ra * n) / (4 * h * h * Math.max(r, 0.04)), -1.2, 1.2),
      y = clamp(ry, -2, 2),
      k = 1 / Math.sqrt(1 + t * t + y * y);
    _c = (c + t * g) * k;
    _s = (g - t * c) * k;
    _a = -y * k;
    RADIUS = R;
    return (r - R) * k;
  };
  /* trunk, neck and head of a person; seg = the piece of the spine to look at first (and its neighbours), when somebody close by has just asked */
  let SEG = 0;
  const trunkAt = (B, x, y, z, seg = -1) => {
    const P = B.P,
      M = B.M;
    let best = 1e9,
      s = 0,
      t = 0;
    for (let i = seg < 0 ? 0 : Math.max(0, seg - 1), n = seg < 0 ? 5 : Math.min(5, seg + 2); i < n; i++) {
      const a = i * 3,
        dx = P[a + 3] - P[a],
        dy = P[a + 4] - P[a + 1],
        dz = P[a + 5] - P[a + 2],
        X = x - P[a],
        Y = y - P[a + 1],
        Z = z - P[a + 2],
        k = (X * dx + Y * dy + Z * dz) / (dx * dx + dy * dy + dz * dz || 1),
        l = i ? (k < 0 ? 0 : k > 1 ? 1 : k) : k > 1 ? 1 : k,
        ex = X - dx * (l < 0 ? 0 : l),
        ey = Y - dy * (l < 0 ? 0 : l),
        ez = Z - dz * (l < 0 ? 0 : l),
        d = ex * ex + ey * ey + ez * ez;
      if (d < best) {
        best = d;
        s = i;
        t = i === 4 && k > 1 ? 1 + (k - 1) * Math.sqrt(dx * dx + dy * dy + dz * dz) : l;
      }
    }
    if (best > 0.36 * B.rs * B.rs) {
      D = Math.sqrt(best) - 0.36 * B.rs;
      return false;
    }
    SEG = s;
    /* the skin between two joints follows both */
    let b = s,
      b2 = -1,
      w = 0;
    if (t > 1) {
      /* over the joint of the head it soon follows the head alone */ b = 5;
      b2 = 4;
      w = Math.max(0, 0.5 - ((t - 1) / (0.06 * B.rs)) * 0.5);
    } else if (t < 0.5) {
      if (s > 0) {
        b2 = s - 1;
        w = 0.5 - t;
      }
    } else {
      b2 = s + 1;
      w = t - 0.5;
    }
    const o = toRest(B, b);
    let qx = M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3],
      qy = M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7],
      qz = M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11];
    if (b2 >= 0 && w > 0.01) {
      const e = toRest(B, b2);
      qx += (M[e] * x + M[e + 1] * y + M[e + 2] * z + M[e + 3] - qx) * w;
      qy += (M[e + 4] * x + M[e + 5] * y + M[e + 6] * z + M[e + 7] - qy) * w;
      qz += (M[e + 8] * x + M[e + 9] * y + M[e + 10] * z + M[e + 11] - qz) * w;
    }
    const S = B.S,
      sx = S.s,
      top = TY0 + (TROWS - 1) * TSTEP;
    let d = 9,
      nx = 0,
      ny = 1,
      nz = 0,
      where = '';
    if (qy < top + 0.03) {
      /* the middle line of the rings: the spine itself */
      const Y = S.spY,
        Z = S.spZ;
      let zc = Z[0];
      for (let i = 0; i < 4; i++)
        if (qy > Y[i]) {
          const k = Math.min(1, (qy - Y[i]) / (Y[i + 1] - Y[i]));
          zc = Z[i] + (Z[i + 1] - Z[i]) * k;
        }
      const e = ringed(B.suit.T, TROWS, AROUND, (qy - TY0) / TSTEP, qz - zc, qx, TSTEP);
      const below = TY0 - qy;
      d = below > 0 ? (e > 0 ? Math.sqrt(e * e + below * below) : below) : e;
      nx = _s;
      ny = _a;
      nz = _c;
      where = qy < 1 ? 'hips' : qz < zc - Math.abs(qx) * 0.6 ? 'back' : qy < 1.2 ? 'belly' : 'chest';
    }
    if (qy > HY0[sx] - 0.03) {
      const e0 = ringed(B.suit.H, HROWS, AROUND, (qy - HY0[sx]) / HSTEP, qz - HZ[sx], qx, HSTEP),
        over = qy - (HY0[sx] + (HROWS - 1) * HSTEP),
        under = HY0[sx] - qy,
        h = Math.max(over, under),
        e = h > 0 ? (e0 > 0 ? Math.sqrt(e0 * e0 + h * h) : h) : e0;
      if (e < d) {
        d = e;
        nx = _s;
        ny = _a;
        nz = _c;
        where = qy < S.spY[4] + 0.06 ? 'neck' : 'head';
      }
    }
    /* the normal goes back the way the point came, in the frame of the nearer joint */
    const k = B.rs;
    NX = (M[o] * nx + M[o + 4] * ny + M[o + 8] * nz) * k;
    NY = (M[o + 1] * nx + M[o + 5] * ny + M[o + 9] * nz) * k;
    NZ = (M[o + 2] * nx + M[o + 6] * ny + M[o + 10] * nz) * k;
    D = d * k;
    THICK = 0;
    WHAT = where;
    return true;
  };
  /* one limb: 0 to 3 thigh, shin, upper arm, forearm on the left, 4 to 7 on the right */
  const limbAt = (B, i, x, y, z) => {
    const E = B.S.limb[i],
      M = B.M,
      o = toRest(B, LA[i]),
      X = M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3] - E[0],
      Y = M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7] - E[1],
      Z = M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11] - E[2],
      h = X * E[3] + Y * E[4] + Z * E[5],
      l = E[12],
      e = ringed(
        B.suit.L[i & 3],
        LROWS,
        LAROUND,
        (h / l) * (LROWS - 1),
        X * E[6] + Y * E[7] + Z * E[8],
        X * E[9] + Y * E[10] + Z * E[11],
        l / (LROWS - 1),
      ),
      over = Math.max(-h, h - l) - 0.01,
      k = B.rs,
      nx = _c * E[6] + _s * E[9] + _a * E[3],
      ny = _c * E[7] + _s * E[10] + _a * E[4],
      nz = _c * E[8] + _s * E[11] + _a * E[5];
    D = (over > 0 ? (e > 0 ? Math.sqrt(e * e + over * over) : over) : e) * k;
    THICK = (i & 3) > 1 ? RADIUS * k : 0;
    NX = (M[o] * nx + M[o + 4] * ny + M[o + 8] * nz) * k;
    NY = (M[o + 1] * nx + M[o + 5] * ny + M[o + 9] * nz) * k;
    NZ = (M[o + 2] * nx + M[o + 6] * ny + M[o + 10] * nz) * k;
    WHAT = LNAME[i & 3];
  };
  /* the balls of a hand, in the world: x, y, z, r */
  const placeHand = (B, l, out, fingers) => {
    const A = (fingers ? B.S.ball : B.S.far)[l ? 0 : 1],
      P = B.P,
      Q = B.Q,
      s = B.rs;
    for (let i = 0; i < 30; i++) {
      const o = i * 5,
        b = A[o],
        q = B.qo + b * 4,
        x = A[o + 1],
        y = A[o + 2],
        z = A[o + 3],
        a = Q[q],
        e = Q[q + 1],
        c = Q[q + 2],
        w = Q[q + 3],
        tx = 2 * (e * z - c * y),
        ty = 2 * (c * x - a * z),
        tz = 2 * (a * y - e * x),
        k = i * 4;
      out[k] = P[b * 3] + s * (x + w * tx + e * tz - c * ty);
      out[k + 1] = P[b * 3 + 1] + s * (y + w * ty + c * tx - a * tz);
      out[k + 2] = P[b * 3 + 2] + s * (z + w * tz + a * ty - e * tx);
      out[k + 3] = A[o + 4] * s;
    }
  };
  const _pa = [0, 0, 0],
    _pb = [0, 0, 0],
    palmMid = (H, o) => {
      for (let k = 0; k < 3; k++) o[k] = (H[80 + k] + H[92 + k] + H[96 + k] + H[108 + k]) / 4;
    };
  /* distance to a hand made of balls, the lines between them and the plates of the palm; THICK = half the thickness there */
  let THICK = 0;
  const handAtPoint = (H, x, y, z) => {
    let best = 9,
      bx = 0,
      by = 0,
      bz = 0;
    const take = (ex, ey, ez, r) => {
      const d = Math.sqrt(ex * ex + ey * ey + ez * ez),
        e = d - r;
      if (e < best) {
        best = e;
        const m = 1 / (d || 1);
        bx = ex * m;
        by = ey * m;
        bz = ez * m;
        THICK = r;
      }
    };
    for (let i = 0; i < WEB.length; i += 2) {
      const a = WEB[i] * 4,
        b = WEB[i + 1] * 4,
        dx = H[b] - H[a],
        dy = H[b + 1] - H[a + 1],
        dz = H[b + 2] - H[a + 2],
        X = x - H[a],
        Y = y - H[a + 1],
        Z = z - H[a + 2];
      let k = (X * dx + Y * dy + Z * dz) / (dx * dx + dy * dy + dz * dz || 1);
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      take(X - dx * k, Y - dy * k, Z - dz * k, H[a + 3] + (H[b + 3] - H[a + 3]) * k);
    }
    for (let i = 0; i < 12; i += 4) {
      const a = PLATES[i] * 4,
        b = PLATES[i + 1] * 4,
        c = PLATES[i + 2] * 4,
        d = PLATES[i + 3] * 4,
        /* across and along the plate */ ux = (H[b] - H[a] + H[c] - H[d]) / 2,
        uy = (H[b + 1] - H[a + 1] + H[c + 1] - H[d + 1]) / 2,
        uz = (H[b + 2] - H[a + 2] + H[c + 2] - H[d + 2]) / 2,
        vx = (H[d] - H[a] + H[c] - H[b]) / 2,
        vy = (H[d + 1] - H[a + 1] + H[c + 1] - H[b + 1]) / 2,
        vz = (H[d + 2] - H[a + 2] + H[c + 2] - H[b + 2]) / 2,
        X = x - (H[a] + H[b] + H[c] + H[d]) / 4,
        Y = y - (H[a + 1] + H[b + 1] + H[c + 1] + H[d + 1]) / 4,
        Z = z - (H[a + 2] + H[b + 2] + H[c + 2] + H[d + 2]) / 4,
        uu = ux * ux + uy * uy + uz * uz,
        vv = vx * vx + vy * vy + vz * vz,
        uv = ux * vx + uy * vy + uz * vz,
        pu = X * ux + Y * uy + Z * uz,
        pv = X * vx + Y * vy + Z * vz,
        m = 1 / (uu * vv - uv * uv || 1);
      let e = (pu * vv - pv * uv) * m,
        f = (pv * uu - pu * uv) * m;
      e = e < -0.5 ? -0.5 : e > 0.5 ? 0.5 : e;
      f = f < -0.5 ? -0.5 : f > 0.5 ? 0.5 : f;
      const w0 = (0.5 - e) * (0.5 - f),
        w1 = (0.5 + e) * (0.5 - f),
        w2 = (0.5 + e) * (0.5 + f),
        w3 = (0.5 - e) * (0.5 + f);
      take(X - ux * e - vx * f, Y - uy * e - vy * f, Z - uz * e - vz * f, H[a + 3] * w0 + H[b + 3] * w1 + H[c + 3] * w2 + H[d + 3] * w3);
    }
    D = best;
    NX = bx;
    NY = by;
    NZ = bz;
    WHAT = 'hand';
  };
  /* ---------- things in a hand: a box, a rod, a ball or a ring in the hand's own frame ---------- */
  const FLATS = { sheet: 1, card: 1, box: 1, bag: 1, wheel: 1, person: 1 },
    RODS = { rod: 1, handle: 1, bar: 1, string: 1 };
  const thingAt = (g, x, y, z) => {
    /* into the thing's own axes */
    const q = g.wq,
      X = x - g.wx,
      Y = y - g.wy,
      Z = z - g.wz;
    qv(_t, 0, [-q[0], -q[1], -q[2], q[3]], 0, X, Y, Z);
    let nx = 0,
      ny = 0,
      nz = 0,
      d = 0;
    const s = g.size;
    if (g.kind === 0) {
      const hx = s[0] / 2,
        hy = s[1] / 2,
        hz = s[2] / 2,
        ax = Math.abs(_t[0]) - hx,
        ay = Math.abs(_t[1]) - hy,
        az = Math.abs(_t[2]) - hz,
        px = Math.max(ax, 0),
        py = Math.max(ay, 0),
        pz = Math.max(az, 0),
        o = Math.sqrt(px * px + py * py + pz * pz);
      if (o > 0) {
        d = o;
        nx = (px / o) * Math.sign(_t[0]);
        ny = (py / o) * Math.sign(_t[1]);
        nz = (pz / o) * Math.sign(_t[2]);
      } else {
        d = Math.max(ax, ay, az);
        if (d === ax) nx = Math.sign(_t[0]) || 1;
        else if (d === ay) ny = Math.sign(_t[1]) || 1;
        else nz = Math.sign(_t[2]) || 1;
      }
    } else if (g.kind === 1) {
      const h = Math.max(0, s[1] / 2 - s[0] / 2),
        k = clamp(_t[1], -h, h),
        e = Math.hypot(_t[0], _t[1] - k, _t[2]) || 1e-6;
      d = e - s[0] / 2;
      nx = _t[0] / e;
      ny = (_t[1] - k) / e;
      nz = _t[2] / e;
    } else if (g.kind === 2) {
      const e = Math.hypot(_t[0], _t[1], _t[2]) || 1e-6;
      d = e - s[0] / 2;
      nx = _t[0] / e;
      ny = _t[1] / e;
      nz = _t[2] / e;
    } else {
      const r = Math.hypot(_t[0], _t[2]) || 1e-6,
        a = r - s[0] / 2 + s[1] / 2,
        e = Math.hypot(a, _t[1]) || 1e-6;
      d = e - s[1] / 2;
      nx = ((_t[0] / r) * a) / e;
      nz = ((_t[2] / r) * a) / e;
      ny = _t[1] / e;
    }
    qv(_t, 0, q, 0, nx, ny, nz);
    NX = _t[0];
    NY = _t[1];
    NZ = _t[2];
    D = d;
    WHAT = 'thing';
    THICK = g.thick;
  };
  const _t = [0, 0, 0, 1];
  /* the points of a held thing that may run into something */
  const thingPoints = g => {
    const s = g.size,
      L = [];
    if (g.kind === 0) {
      const o = [0, 1, 2].sort((a, b) => s[a] - s[b]),
        r = Math.min(s[o[0]] / 2, 0.02),
        n = [1, 1, 1];
      n[o[1]] = Math.min(4, Math.max(2, Math.ceil(s[o[1]] / 0.09)));
      n[o[2]] = Math.min(5, Math.max(2, Math.ceil(s[o[2]] / 0.09)));
      n[o[0]] = s[o[0]] > 0.05 ? 2 : 1;
      const at = (a, i) => (n[a] === 1 ? 0 : (s[a] / 2 - r) * ((i / (n[a] - 1)) * 2 - 1));
      for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let k = 0; k < n[2]; k++) L.push(at(0, i), at(1, j), at(2, k), r);
    } else if (g.kind === 1) {
      const h = Math.max(0, s[1] / 2 - s[0] / 2),
        n = Math.min(7, Math.max(2, Math.ceil(h / 0.06)));
      for (let i = 0; i < n; i++) L.push(0, h * ((i / (n - 1)) * 2 - 1), 0, s[0] / 2);
    } else if (g.kind === 2) L.push(0, 0, 0, s[0] / 2);
    else
      for (let i = 0; i < 8; i++)
        L.push(Math.cos((i * Math.PI) / 4) * (s[0] / 2 - s[1] / 2), 0, Math.sin((i * Math.PI) / 4) * (s[0] / 2 - s[1] / 2), s[1] / 2);
    return L.slice(0, 160);
  };
  /* where a held thing is now */
  const placeThing = (g, B, l) => {
    const b = l ? 9 : 13,
      o = g.off;
    qv(_t, 0, B.Q, B.qo + b * 4, o[0], o[1], o[2]);
    g.wx = B.P[b * 3] + _t[0];
    g.wy = B.P[b * 3 + 1] + _t[1];
    g.wz = B.P[b * 3 + 2] + _t[2];
    qm(g.wq, 0, B.Q, B.qo + b * 4, o, 3);
  };
  /* ---------- what stands around ---------- */
  const BXN = 24,
    BX = new Float64Array(
      BXN * 9,
    ); /* boxes near the person: middle x, z, cos, sin, half sizes, underside, top, kind (0 wall, 1 furniture) */
  let bxN = 0;
  const addBox = (x, z, c, s, hw, hd, lo, hi, kind) => {
    if (bxN < BXN) BX.set([x, z, c, s, hw, hd, lo, hi, kind], bxN++ * 9);
  };
  /* one box: the way out goes sideways, over the top or under it, whichever is short. THICK = half the thickness of what is thin enough to be passed on the wrong side */
  const thinner = (a, b, c) => {
    const m = Math.min(a, b, c);
    return m < 0.1 ? m : 0;
  };
  const boxAt = (i, x, y, z) => {
    const o = i * 9,
      c = BX[o + 2],
      s = BX[o + 3],
      dx = x - BX[o],
      dz = z - BX[o + 1],
      u = dx * c - dz * s,
      v = dx * s + dz * c,
      lo = BX[o + 6],
      hi = BX[o + 7],
      au = Math.abs(u) - BX[o + 4],
      av = Math.abs(v) - BX[o + 5],
      ay = Math.max(lo - y, y - hi),
      pu = au > 0 ? au : 0,
      pv = av > 0 ? av : 0,
      py = ay > 0 ? ay : 0,
      e = pu * pu + pv * pv + py * py;
    let nu = 0,
      nv = 0,
      ny = 0;
    if (e > 0) {
      D = Math.sqrt(e);
      nu = (pu / D) * (u < 0 ? -1 : 1);
      nv = (pv / D) * (v < 0 ? -1 : 1);
      ny = (py / D) * (y < lo ? -1 : 1);
    } else {
      D = Math.max(au, av, ay);
      if (D === au) nu = u < 0 ? -1 : 1;
      else if (D === av) nv = v < 0 ? -1 : 1;
      else ny = lo - y > y - hi ? -1 : 1;
    }
    NX = nu * c + nv * s;
    NZ = -nu * s + nv * c;
    NY = ny;
    WHAT = BX[o + 8] ? 'furniture' : 'wall';
    THICK = thinner(BX[o + 4], BX[o + 5], (hi - lo) / 2);
  };
  /* a solid of the city or of a room: its own push (doors, corners, rooms) and its top and underside */
  const solidAtPoint = (i, x, y, z, r) => {
    D = 9;
    const hi = SOLID.h[i],
      lo = SOLID.b[i] || -99;
    if (y - r > hi || y + r < lo || !circleSolid(x, z, r + 0.05, i)) return;
    const d = 0.05 - _hit.d + r,
      up = y - hi,
      dn = lo - y;
    /* measured to the surface, so without the radius */
    D = d;
    NX = _hit.x;
    NY = 0;
    NZ = _hit.z;
    if (up > d && up >= dn) {
      D = d > 0 ? Math.hypot(d, Math.max(0, up)) : up;
      NX = NZ = 0;
      NY = 1;
    } else if (dn > d && lo > -50) {
      D = d > 0 ? Math.hypot(d, Math.max(0, dn)) : dn;
      NX = NZ = 0;
      NY = -1;
    }
    WHAT = hi - (lo > -50 ? lo : hi - 3) < 1.35 ? 'furniture' : 'wall';
    THICK = SOLID.r[i] ? (SOLID.r[i] < 0.1 ? SOLID.r[i] : 0) : thinner(SOLID.hw[i], SOLID.hd[i], (hi - lo) / 2);
  };
  /* the outside of a vehicle: its height map; the way out is up, or sideways to where the body ends */
  const vehicleAt = (v, x, y, z) => {
    D = 9;
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      dx = x - v.x,
      dz = z - v.z,
      u = dx * c - dz * s,
      w = dx * s + dz * c,
      S = v.S,
      au = Math.abs(u) - S.hw,
      aw = Math.abs(w) - S.hl;
    if (au > 0.15 || aw > 0.15) return;
    const Y = y - (v.y0 || 0),
      up = Y - vehTop(v, u, w),
      a = Math.max(au, aw);
    WHAT = 'vehicle';
    THICK = 0;
    if (a > 0) {
      if (up > 0.1) return;
      D = a;
    } else if (up > a) {
      D = up;
      NX = NZ = 0;
      NY = 1;
      return;
    } else D = a;
    const su = au > aw ? Math.sign(u) || 1 : 0,
      sw = au > aw ? 0 : Math.sign(w) || 1;
    NX = su * c + sw * s;
    NZ = -su * s + sw * c;
    NY = 0;
  };
  /* ---------- the hand that is being asked about ---------- */
  const OWN = newBody(),
    HAND = [new Float64Array(120), new Float64Array(120)],
    PMAX = 80,
    PX = new Float64Array(PMAX),
    PY = new Float64Array(PMAX),
    PZ = new Float64Array(PMAX),
    PR = new Float64Array(PMAX),
    PK = new Uint8Array(PMAX) /* which part: index into PARTS */,
    PG = new Uint8Array(PMAX) /* which bunch: 0 palm, 1 fingers, 2 thumb, 3 held thing */,
    SHN = 16,
    KIND = new Uint8Array(SHN) /* shapes in reach: 0 trunk and head, 1 limb, 2 other hand, 3 thing, 4 solid, 5 box, 6 vehicle, 7 mesh */,
    SI = new Int32Array(SHN),
    SB = [],
    BUNCH = new Float32Array(SHN * 4) /* least distance of each bunch to each shape */,
    PLANE = new Float64Array(SHN * 16) /* and the plane that touches the shape there: normal, distance of the middle of the bunch */,
    SIDE = new Float64Array(SHN * 4),
    WHOLE = new Float64Array(SHN * 4) /* the same for the middle of the hand, and where that was */,
    MID = [0, 0, 0],
    SEGS = new Int8Array(SHN * 4),
    FAR = new Float32Array(PMAX * SHN);
  let pn = 0,
    sn = 0;
  /* takes a shape into the list, with the plane that touches it at the place just measured */
  const shape = (kind, i, body) => {
    if (sn < SHN) {
      WHOLE[sn * 4] = NX;
      WHOLE[sn * 4 + 1] = NY;
      WHOLE[sn * 4 + 2] = NZ;
      WHOLE[sn * 4 + 3] = D;
      KIND[sn] = kind;
      SI[sn] = i;
      SB[sn++] = body;
    }
  };
  /* meshes in reach (13ch_touchmesh.js): { ask(x, y, z, r, out), through(line) } */
  const SURFACES = { find: null },
    ASKED = [9, 0, 0, 0],
    ARML = new Float64Array(15);
  /* distance of a ball to shape s: D, the normal and the name */
  const measure = (s, x, y, z, r, seg) => {
    const k = KIND[s],
      b = SB[s];
    if (k === 0) trunkAt(b, x, y, z, seg);
    else if (k === 1) limbAt(b, SI[s], x, y, z);
    else if (k === 2) handAtPoint(b, x, y, z);
    else if (k === 3) thingAt(b, x, y, z);
    else if (k === 4) solidAtPoint(SI[s], x, y, z, r);
    else if (k === 5) boxAt(SI[s], x, y, z);
    else if (k === 6) vehicleAt(b, x, y, z);
    else {
      b.ask(x, y, z, r + 0.03, ASKED);
      D = ASKED[0];
      NX = ASKED[1];
      NY = ASKED[2];
      NZ = ASKED[3];
      THICK = 0;
      WHAT = b.kind || 'furniture';
    }
    D -= r;
  };
  const LEAST = 7; /* own body in classes, each with its own distance that was left last time: trunk, left leg, right leg, other arm; the forearm to trunk and legs */
  const handMemory = () => ({
    fn: -9,
    /* the hand as posed last time in the frame of the pelvis, and the correction it got */
    x: 0,
    y: 0,
    z: 0,
    qx: 0,
    qy: 0,
    qz: 0,
    qw: 1,
    ox: 0,
    oy: 0,
    oz: 0,
    gx: 0,
    gy: 0,
    gz: 0,
    free: new Float32Array(LEAST).fill(-1),
    /* the contact: with what, on which side, since when */
    key: '',
    nx: 0,
    ny: 0,
    nz: 0,
    on: false,
    t0: 0,
    lost: 0,
    round: 0,
    pace: 0.5,
    f4: -9,
    allow: null,
    thing: null,
    last: { on: false, what: '', part: '', x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, mm: 0, since: 0 },
  });
  /* joints whose movement shifts the shapes a hand may meet: chest, head, knees, hands, elbows */
  const WATCH = [3, 5, 15, 19, 9, 13, 8, 12];
  const memory = c => {
    let m = c.tMem;
    if (!m)
      m = c.tMem = {
        h: [handMemory(), handMemory()],
        sx: 1e9,
        sz: 0,
        sn: -99,
        fn: -9,
        wn: -9,
        solids: [],
        boxes: [],
        near: [],
        cars: [],
        meshes: [],
        at: new Float64Array(24),
        by: new Float64Array(8) /* over the last two pictures */,
        was: new Float64Array(8),
      };
    return m;
  };
  const answer = () => ({
    mm: 0,
    x: 0,
    y: 0,
    z: 0,
    nx: 0,
    ny: 0,
    nz: 0,
    what: '',
    who: null,
    place: '',
    part: '',
    gap: 0.1,
    left: 0,
    deep: 0,
    fore: { mm: 0, x: 0, y: 0, z: 0, k: 0.5, what: '' },
  });
  const OUT = [answer(), answer()];
  /* what stands within reach of a person, looked up once a picture (walls only when he has moved on) */
  const lookRound = (c, m) => {
    if (m.fn === FN) return;
    m.fn = FN;
    const x = RP[0],
      y = RP[1],
      z = RP[2],
      R = 0.95 * RS;
    if (Math.abs(x - m.sx) + Math.abs(z - m.sz) > 0.12 || FN - m.sn > 45) {
      m.sx = x;
      m.sz = z;
      m.sn = FN;
      m.solids.length = 0;
      for (const i of fineAt(x, z))
        if (SOLID.h[i] > y + 0.35 && (SOLID.b[i] || -99) < y + 2.1 && circleSolid(x, z, R + 0.15, i)) m.solids.push(i);
      m.boxes.length = 0;
      if (typeof ROOM !== 'undefined' && ROOM.L)
        for (const r of ROOM.L.values()) {
          if (!r.bx || Math.abs(r.x - x) > 14 || Math.abs(r.z - z) > 14) continue;
          const u = (x - r.x) * r.c - (z - r.z) * r.s,
            v = (x - r.x) * r.s + (z - r.z) * r.c;
          for (const b of r.bx) {
            if (u < b[0] - R || u > b[2] + R || v < b[1] - R || v > b[3] + R) continue;
            const a = (b[0] + b[2]) / 2,
              e = (b[1] + b[3]) / 2,
              y0 = (r.y || 0) - 0.05,
              high = b[4] === undefined ? 9 : b[4];
            m.boxes.push([
              r.x + a * r.c + e * r.s,
              r.z - a * r.s + e * r.c,
              r.c,
              r.s,
              (b[2] - b[0]) / 2,
              (b[3] - b[1]) / 2,
              y0,
              y0 + 0.05 + high,
              high > 2 ? 0 : 1,
            ]);
          }
        }
    }
    m.near.length = 0;
    if (typeof nearBodies === 'function' && BP.n)
      nearBodies(x, z, 1.15, j => {
        const p = BP.p[j];
        if (p !== c && m.near.length < 5 && Math.abs((p.y || 0) - y) < 1.2) m.near.push(p);
      });
    m.meshes.length = 0;
    if (SURFACES.find) SURFACES.find(c, x, y, z, R, m.meshes);
    m.cars.length = 0;
    if (!c.inV && !c.seatIn && !c.veh && c.st !== 'sit' && typeof vehiclesNear === 'function')
      vehiclesNear(x, z, 6, v => {
        if (v === c.v || m.cars.length > 2) return;
        const e = Math.cos(v.yaw),
          s = Math.sin(v.yaw),
          dx = x - v.x,
          dz = z - v.z;
        if (Math.abs(dx * e - dz * s) < v.S.hw + R && Math.abs(dx * s + dz * e) < v.S.hl + R && Math.abs((v.y0 || 0) - y) < 1.5)
          m.cars.push(v);
      });
  };
  /* who is being posed at the moment */
  const LIVE = { c: null },
    _m4 = new THREE.Matrix4(),
    _q4 = new THREE.Quaternion();
  {
    const sr = setRoot;
    setRoot = function (c) {
      LIVE.c = c;
      return sr(c);
    };
  }
  /* somebody else's finished skeleton, one picture old at most */
  const otherBody = p => {
    const b = p.body;
    if (!b || !b.sk || b.skn < FN - 2) return null;
    const B = p.tBody || (p.tBody = newBody());
    if (B.fn !== b.skn) {
      B.fn = b.skn;
      setBody(B, p, b.sk, b.sk, 66, p.o.size || 1, HUM.sk[(HUM.by[p.o.ty] || HUM.types[1]).s]);
      /* how far his limbs reach from the middle */
      let r = 0.26;
      for (const j of WATCH) r = Math.max(r, Math.hypot(b.sk[j * 3] - b.sk[0], b.sk[j * 3 + 2] - b.sk[2]) + 0.1);
      B.reach = r;
    }
    return B;
  };
  /* memory is kept in the frame of the pelvis, so walking on and turning round is no movement of a hand */
  const _q = [0, 0, 0, 1],
    _v = [0, 0, 0],
    _r = [0, 0, 0, 1];
  const intoHip = (x, y, z) => {
    _q[0] = -WQ[0];
    _q[1] = -WQ[1];
    _q[2] = -WQ[2];
    _q[3] = WQ[3];
    qv(_v, 0, _q, 0, x, y, z);
  };
  const outOfHip = (x, y, z) => qv(_v, 0, WQ, 0, x, y, z);
  const watch = m => {
    if (m.wn === FN) return;
    const first = m.wn !== FN - 1;
    m.wn = FN;
    for (let i = 0; i < 8; i++) {
      const b = WATCH[i] * 3,
        o = i * 3;
      intoHip(WP[b] - WP[0], WP[b + 1] - WP[1], WP[b + 2] - WP[2]);
      const e = first ? 9 : Math.hypot(_v[0] - m.at[o], _v[1] - m.at[o + 1], _v[2] - m.at[o + 2]);
      m.by[i] = e + m.was[i];
      m.was[i] = e;
      m.at[o] = _v[0];
      m.at[o + 1] = _v[1];
      m.at[o + 2] = _v[2];
    }
  };
  const add = (x, y, z, r, part, bunch) => {
    if (pn < PMAX) {
      PX[pn] = x;
      PY[pn] = y;
      PZ[pn] = z;
      PR[pn] = r;
      PG[pn] = bunch;
      PK[pn++] = part;
    }
  };
  /* ---------- the way out: the shortest movement of the whole hand that brings every ball to the surface of everything near it ---------- */
  let wx = 0,
    wy = 0,
    wz = 0 /* way out */,
    sx = 0,
    sy = 0,
    sz = 0 /* the side of the deepest shape */,
    fx = 0,
    fy = 0,
    fz = 0,
    fd = 0,
    fw = '',
    fp = 0,
    fs = 0,
    px = 0,
    py = 0,
    pz = 0; /* the deepest place before anything was moved */
  const BC4 = new Float64Array(16) /* middles and radii of the bunches (palm, fingers, thumb, thing) */,
    RULES = 48,
    RU = new Float64Array(RULES * 5); /* one rule for every ball that is close: normal, least way along it, how hard it presses */
  const escape = (rounds, h) => {
    wx = wy = wz = 0;
    fd = 9;
    let left = 9;
    const allow = h && h.allow;
    /* thin things (an arm, a hand, a rail, a held thing): the whole hand leaves them on the side where its middle is, or where it was last time when it is right in them */
    for (let s = 0; s < sn; s++) {
      const o = s * 4;
      SIDE[o] = WHOLE[o];
      SIDE[o + 1] = WHOLE[o + 1];
      SIDE[o + 2] = WHOLE[o + 2];
      if (h && h.on && KIND[s] && h.key === nameOf(s)) {
        outOfHip(h.nx, h.ny, h.nz);
        if (WHOLE[o + 3] < 0.012 && WHOLE[o] * _v[0] + WHOLE[o + 1] * _v[1] + WHOLE[o + 2] * _v[2] < 0.4) {
          SIDE[o] = _v[0];
          SIDE[o + 1] = _v[1];
          SIDE[o + 2] = _v[2];
        }
      }
    }
    for (let it = 0; it <= rounds; it++) {
      const moved = Math.sqrt(wx * wx + wy * wy + wz * wz);
      let worst = 9,
        n = 0;
      for (let s = 0; s < sn; s++)
        for (let i = 0, f = s * PMAX; i < pn; i++, f++) {
          if (!it) {
            const g = PG[i];
            if (BUNCH[s * 4 + g] > 0.008) {
              FAR[f] = BUNCH[s * 4 + g];
              continue;
            }
            /* bodies bulge outwards, so nothing is nearer than the plane that touches them */
            const q = (s * 4 + g) * 4,
              e =
                KIND[s] > 5 || KIND[s] === 2
                  ? 0
                  : PLANE[q + 3] +
                    PLANE[q] * (PX[i] - BC4[g * 4]) +
                    PLANE[q + 1] * (PY[i] - BC4[g * 4 + 1]) +
                    PLANE[q + 2] * (PZ[i] - BC4[g * 4 + 2]) -
                    PR[i];
            if (e > 0.016) {
              FAR[f] = e - 0.01;
              continue;
            }
          } else if (FAR[f] - moved > 0.012) continue;
          const x = PX[i] + wx,
            y = PY[i] + wy,
            z = PZ[i] + wz;
          measure(s, x, y, z, PR[i], SEGS[s * 4 + PG[i]]);
          if (allow && allow.includes(WHAT)) D = 0.06;
          if (!it) FAR[f] = D;
          if (D > 0.012) {
            if (D < worst) worst = D;
            continue;
          }
          let d = D,
            nx = NX,
            ny = NY,
            nz = NZ;
          const w = WHAT;
          if (THICK && d < (KIND[s] === 2 ? -0.0005 : -0.004)) {
            /* deep in something thin the nearest skin may be on the far side: then the way out leads over the near one */
            const R = THICK + PR[i],
              /* between two hands nearly always */ u = KIND[s] === 2 ? clamp(-d / 0.006, 0, 0.8) : clamp((-d / R - 0.2) / 0.5, 0, 1),
              e = u * u * (3 - 2 * u),
              o = s * 4;
            if (e > 0) {
              let ax = nx * (1 - e) + SIDE[o] * e * 1.3,
                ay = ny * (1 - e) + SIDE[o + 1] * e * 1.3,
                az = nz * (1 - e) + SIDE[o + 2] * e * 1.3;
              const l = Math.sqrt(ax * ax + ay * ay + az * az);
              if (l > 0.05) {
                ax /= l;
                ay /= l;
                az /= l;
                const w0 = R + d,
                  k = w0 * (nx * ax + ny * ay + nz * az);
                d = k - Math.sqrt(Math.max(0, k * k + R * R - w0 * w0));
                nx = ax;
                ny = ay;
                nz = az;
              }
            }
          }
          if (d < worst) {
            worst = d;
            if (!it && d < 0.012) {
              fd = d;
              fx = nx;
              fy = ny;
              fz = nz;
              sx = SIDE[s * 4];
              sy = SIDE[s * 4 + 1];
              sz = SIDE[s * 4 + 2];
              fp = i;
              fs = s;
              fw = w;
            }
          }
          if (n < RULES) {
            const o = n++ * 5;
            RU[o] = nx;
            RU[o + 1] = ny;
            RU[o + 2] = nz;
            RU[o + 3] = nx * wx + ny * wy + nz * wz - d;
            RU[o + 4] = 0;
          }
        }
      left = worst;
      /* free, and not farther away than needed */
      if (it === rounds || (worst >= -SOFT && (!it || worst < 0.0015 || it > 2))) break;
      wx = wy = wz = 0;
      for (let r = 0; r < 30; r++) {
        let most = 0;
        for (let j = 0, o = 0; j < n; j++, o += 5) {
          const k = Math.max(0, RU[o + 4] + (RU[o + 3] - RU[o] * wx - RU[o + 1] * wy - RU[o + 2] * wz - 0.02 * RU[o + 4]) / 1.02),
            e = k - RU[o + 4];
          if (!e) continue;
          RU[o + 4] = k;
          wx += RU[o] * e;
          wy += RU[o + 1] * e;
          wz += RU[o + 2] * e;
          if (e > most) most = e;
          else if (-e > most) most = -e;
        }
        if (most < 0.0003) break;
      }
      const l = Math.sqrt(wx * wx + wy * wy + wz * wz);
      if (l > 0.4) {
        wx *= 0.4 / l;
        wy *= 0.4 / l;
        wz *= 0.4 / l;
      }
    }
    if (fd < 9) {
      px = PX[fp] - fx * PR[fp];
      py = PY[fp] - fy * PR[fp];
      pz = PZ[fp] - fz * PR[fp];
    }
    return left;
  };
  const nameOf = s => KIND[s] + '.' + SI[s] + (SB[s] && SB[s].c && SB[s] !== OWN ? '.' + (SB[s].c.id || 0) : '');
  /* the shapes near a bunch of balls */
  const near = (s, n) => {
    let any = false;
    for (let g = 0; g < 4; g++) {
      if (g >= n || BC4[g * 4 + 3] <= 0) {
        BUNCH[s * 4 + g] = 9;
        continue;
      }
      if (KIND[s] < 6 && KIND[s] !== 2) {
        const o = s * 4,
          e =
            WHOLE[o + 3] +
            WHOLE[o] * (BC4[g * 4] - MID[0]) +
            WHOLE[o + 1] * (BC4[g * 4 + 1] - MID[1]) +
            WHOLE[o + 2] * (BC4[g * 4 + 2] - MID[2]) -
            BC4[g * 4 + 3];
        if (e > 0.025) {
          BUNCH[o + g] = e - 0.015;
          continue;
        }
      }
      measure(s, BC4[g * 4], BC4[g * 4 + 1], BC4[g * 4 + 2], BC4[g * 4 + 3]);
      BUNCH[s * 4 + g] = D;
      const q = (s * 4 + g) * 4;
      PLANE[q] = NX;
      PLANE[q + 1] = NY;
      PLANE[q + 2] = NZ;
      PLANE[q + 3] = D + BC4[g * 4 + 3];
      SEGS[s * 4 + g] = SEG;
      if (D < 0.008) any = true;
    }
    return any;
  };
  /* balls of the hand and of what it holds, in bunches with a ball round each */
  const gather = (B, i, fingers, g, ox = 0, oy = 0, oz = 0) => {
    const H = HAND[i];
    placeHand(B, i === 0, H, fingers);
    pn = 0;
    for (let j = 0; j < 30; j++) {
      const o = j * 4;
      add(H[o] + ox, H[o + 1] + oy, H[o + 2] + oz, H[o + 3], j < 20 ? j >> 2 : j < 28 ? 5 : 6, j < 4 ? 2 : j < 20 ? 1 : 0);
    }
    if (g) {
      placeThing(g, B, i === 0);
      for (let j = 0; j < g.pts.length; j += 4) {
        qv(_t, 0, g.wq, 0, g.pts[j], g.pts[j + 1], g.pts[j + 2]);
        add(g.wx + _t[0] + ox, g.wy + _t[1] + oy, g.wz + _t[2] + oz, g.pts[j + 3], 7, 3);
      }
    }
    BC4.fill(0);
    for (let k = 0; k < (g ? 4 : 3); k++) {
      let n = 0,
        x = 0,
        y = 0,
        z = 0,
        r = 0;
      for (let j = 0; j < pn; j++)
        if (PG[j] === k) {
          n++;
          x += PX[j];
          y += PY[j];
          z += PZ[j];
        }
      x /= n;
      y /= n;
      z /= n;
      for (let j = 0; j < pn; j++)
        if (PG[j] === k) {
          const a = PX[j] - x,
            b = PY[j] - y,
            e = PZ[j] - z;
          r = Math.max(r, Math.sqrt(a * a + b * b + e * e) + PR[j]);
        }
      BC4[k * 4] = x;
      BC4[k * 4 + 1] = y;
      BC4[k * 4 + 2] = z;
      BC4[k * 4 + 3] = r;
    }
  };
  /* everything of the surroundings that comes near a ball; own = also the own body (which = classes to ask, one bit each) */
  const FOUND = new Float32Array(LEAST);
  let others = 9;
  const collect = (c, m, B, i, x, y, z, R, which) => {
    sn = 0;
    others = 9;
    MID[0] = x;
    MID[1] = y;
    MID[2] = z;
    FOUND.fill(9);
    const e = i ? 0 : 1,
      side = e ? 4 : 0;
    if (which & 1) {
      trunkAt(B, x, y, z);
      FOUND[0] = D - R;
      if (D < R) shape(0, 0, B);
    }
    for (let k = 0; k < 2; k++)
      if (which & (2 << k)) {
        limbAt(B, k * 4, x, y, z);
        let d = D;
        if (D < R) shape(1, k * 4, B);
        /* the shin only for a hand that is low enough */
        if (y - R < WP[k ? 58 : 46] + 0.06) {
          limbAt(B, k * 4 + 1, x, y, z);
          d = Math.min(d, D);
          if (D < R) shape(1, k * 4 + 1, B);
        }
        FOUND[1 + k] = d - R;
      }
    if (which & 8) {
      const b = (e ? 13 : 9) * 3,
        a = Math.sqrt((WP[b] - x) ** 2 + (WP[b + 1] - y) ** 2 + (WP[b + 2] - z) ** 2) - 0.21 * RS;
      let d = a;
      if (a < R) {
        placeHand(B, e === 0, HAND[e], NBn > 25);
        handAtPoint(HAND[e], x, y, z);
        /* two hands part along the line between the middles of their palms */
        palmMid(HAND[e], _pa);
        placeHand(B, e !== 0, HAND[1 - e], NBn > 25);
        palmMid(HAND[1 - e], _pb);
        const p = _pb[0] - _pa[0],
          q = _pb[1] - _pa[1],
          r = _pb[2] - _pa[2],
          k = Math.sqrt(p * p + q * q + r * r);
        if (k > 0.008) {
          NX = p / k;
          NY = q / k;
          NZ = r / k;
        }
        shape(2, e, HAND[e]);
      }
      limbAt(B, side + 3, x, y, z);
      d = Math.min(d, D);
      if (D < R) shape(1, side + 3, B);
      limbAt(B, side + 2, x, y, z);
      d = Math.min(d, D);
      if (D < R) shape(1, side + 2, B);
      const g = m.h[e].thing;
      if (g) {
        placeThing(g, B, e === 0);
        thingAt(g, x, y, z);
        d = Math.min(d, D);
        if (D < R) shape(3, e, g);
      }
      FOUND[3] = d - R;
    }
    for (const p of m.near) {
      const O = otherBody(p);
      if (!O) continue;
      const a = O.P[0] - x,
        b = O.P[2] - z,
        e = Math.sqrt(a * a + b * b) - O.reach - R;
      if (e > 0) {
        others = Math.min(others, e);
        continue;
      }
      trunkAt(O, x, y, z);
      others = Math.min(others, D - R);
      if (D < R) shape(0, 0, O);
      if (D < R + 0.35)
        for (const k of [2, 3, 6, 7, 0, 4]) {
          limbAt(O, k, x, y, z);
          others = Math.min(others, D - R);
          if (D < R) shape(1, k, O);
        }
    }
    for (const s of m.solids) {
      solidAtPoint(s, x, y, z, R);
      others = Math.min(others, D - R);
      if (D < R) shape(4, s, null);
    }
    bxN = 0;
    for (const b of m.boxes) {
      if (bxN >= BXN) break;
      BX.set(b, bxN++ * 9);
      boxAt(bxN - 1, x, y, z);
      others = Math.min(others, D - R);
      if (D < R) shape(5, bxN - 1, null);
    }
    for (const f of m.meshes) {
      f.ask(x, y, z, R + 0.02, ASKED);
      const d = Math.min(ASKED[0], R + 0.02);
      others = Math.min(others, d - R);
      if (d < R) {
        D = d;
        NX = ASKED[1];
        NY = ASKED[2];
        NZ = ASKED[3];
        shape(7, 0, f);
      }
    }
    for (const v of m.cars) {
      vehicleAt(v, x, y, z);
      others = Math.min(others, D - R);
      if (D < R) shape(6, v.id || 0, v);
    }
  };
  /* leaves only the shapes that a bunch of balls really comes near */
  const thin = (n, classes) => {
    let k = 0;
    for (let s = 0; s < sn; s++) {
      KIND[k] = KIND[s];
      SI[k] = SI[s];
      SB[k] = SB[s];
      for (let j = 0; j < 4; j++) WHOLE[k * 4 + j] = WHOLE[s * 4 + j];
      const any = near(k, n),
        d = Math.min(BUNCH[k * 4], BUNCH[k * 4 + 1], BUNCH[k * 4 + 2], BUNCH[k * 4 + 3]);
      if (classes) {
        const own = SB[k] === OWN || KIND[k] === 2 || KIND[k] === 3,
          j = !own ? -1 : KIND[k] === 0 ? 0 : KIND[k] > 1 || (SI[k] & 3) > 1 ? 3 : SI[k] < 4 ? 1 : 2;
        if (j >= 0) FOUND[j] = FOUND[j] < 0 ? d : Math.min(FOUND[j], d);
        else others = others < 0 ? d : Math.min(others, d);
      }
      if (any) k++;
    }
    sn = k;
  };
  /* ---------- a way round: the straight line is bent where it runs through something ---------- */
  const WAY = { n: 0, p: new Float64Array(9), len: 0 },
    NOWAY = { n: 0, p: null };
  const lineBlocked = (ax, ay, az, bx, by, bz, r) => {
    const l = Math.hypot(bx - ax, by - ay, bz - az),
      n = Math.min(14, Math.ceil(l / 0.04));
    let w = -0.006,
      at = -1;
    for (let i = 1; i < n; i++) {
      const k = i / n;
      let d = 9;
      for (let s = 0; s < sn; s++) {
        measure(s, ax + (bx - ax) * k, ay + (by - ay) * k, az + (bz - az) * k, r);
        if (D < d) d = D;
      }
      if (d < w) {
        w = d;
        at = k;
      }
    }
    return at;
  };
  const bend = (ax, ay, az, bx, by, bz, r, deep) => {
    const k = lineBlocked(ax, ay, az, bx, by, bz, r);
    if (k < 0 || WAY.n > 2) return;
    let x = ax + (bx - ax) * k,
      y = ay + (by - ay) * k,
      z = az + (bz - az) * k;
    for (let it = 0; it < 6; it++) {
      let d = 9,
        nx = 0,
        ny = 0,
        nz = 0;
      for (let s = 0; s < sn; s++) {
        measure(s, x, y, z, r);
        if (D < d) {
          d = D;
          nx = NX;
          ny = NY;
          nz = NZ;
        }
      }
      if (d > 0.004) break;
      const e = 0.012 - d;
      x += nx * e;
      y += ny * e;
      z += nz * e;
    }
    if (deep) bend(ax, ay, az, x, y, z, r, deep - 1);
    if (WAY.n < 3) {
      WAY.p[WAY.n * 3] = x;
      WAY.p[WAY.n * 3 + 1] = y;
      WAY.p[WAY.n * 3 + 2] = z;
      WAY.n++;
    }
    if (deep) bend(x, y, z, bx, by, bz, r, deep - 1);
  };
  const wayRound = (c, m, B, i, ax, ay, az, bx, by, bz) => {
    const l = Math.hypot(bx - ax, by - ay, bz - az);
    WAY.n = 0;
    WAY.len = l;
    if (l < 0.03) return WAY;
    collect(c, m, B, i, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, l / 2 + 0.06, 15);
    if (sn) bend(ax, ay, az, bx, by, bz, 0.05 * RS, 1);
    if (WAY.n) {
      let x = ax,
        y = ay,
        z = az;
      WAY.len = 0;
      for (let k = 0; k <= WAY.n; k++) {
        const e = k < WAY.n ? k * 3 : -1,
          X = e < 0 ? bx : WAY.p[e],
          Y = e < 0 ? by : WAY.p[e + 1],
          Z = e < 0 ? bz : WAY.p[e + 2];
        WAY.len += Math.hypot(X - x, Y - y, Z - z);
        x = X;
        y = Y;
        z = Z;
      }
    }
    return WAY;
  };
  /* ---------- the question itself ---------- */
  const HR = 0.118 /* ball round a hand, its middle at the root of the middle finger */,
    FAST = 0.035; /* a hand that moves farther than this from one picture to the next is followed along its way */
  /* people more than a few steps from the camera are asked every second picture, one hand after the other; between two answers the correction stays */
  const NEAREST = 3.2,
    lazy = c => {
      if ((typeof PL !== 'undefined' && c === PL.person) || (typeof CINE !== 'undefined' && CINE.on)) return false;
      const p = camera.position,
        a = p.x - RP[0],
        b = p.z - RP[2];
      return a * a + b * b > NEAREST * NEAREST;
    };
  const depth = (c, l) => {
    const i = l ? 0 : 1,
      o = OUT[i],
      m = memory(c),
      h = m.h[i],
      first = h.fn !== FN;
    if (first && h.fn === FN - 1 && !h.round && ((FN + i) & 1) === 0 && lazy(c)) {
      const L = h.last;
      outOfHip(h.ox, h.oy, h.oz);
      o.x = _v[0];
      o.y = _v[1];
      o.z = _v[2];
      const e = Math.hypot(h.ox, h.oy, h.oz) * 1000;
      o.mm = e > 0.2 ? e : 0;
      o.what = o.mm ? L.what : '';
      o.part = o.mm ? L.part : '';
      o.left = 0;
      o.fore.mm = 0;
      return o;
    }
    const b = l ? 9 : 13,
      B = setBody(OWN, c, WP, WQ, 0, RS, SK),
      F = B.S.far[i],
      g = h.thing,
      steady = first && FN - h.fn < 4 && h.fn > 0,
      since = FN - h.fn;
    lookRound(c, m);
    watch(m);
    /* the middle of the hand and how far it has come since the last picture */
    qv(_v, 0, WQ, b * 4, F[41] * RS, F[42] * RS, F[43] * RS);
    const x = WP[b * 3] + _v[0],
      y = WP[b * 3 + 1] + _v[1],
      z = WP[b * 3 + 2] + _v[2];
    intoHip(x - WP[0], y - WP[1], z - WP[2]);
    const hx = _v[0],
      hy = _v[1],
      hz = _v[2];
    qm(_r, 0, _q, 0, WQ, b * 4);
    const line = Math.hypot(hx - h.x, hy - h.y, hz - h.z),
      turn = Math.abs(_r[0] * h.qx + _r[1] * h.qy + _r[2] * h.qz + _r[3] * h.qw),
      came = line + (turn < 1 ? 0.25 * Math.sqrt(2 - 2 * turn) : 0) + 0.003,
      f = h.free,
      by = m.by;
    let which = 15,
      R = HR * RS;
    if (g) R = Math.max(R, Math.hypot(g.off[0] - F[41] * RS, g.off[1] - F[42] * RS, g.off[2] - F[43] * RS) + g.r);
    if (steady && since < 3) {
      f[0] -= came + Math.max(by[0], by[1]);
      f[1] -= came + by[2];
      f[2] -= came + by[3];
      f[3] -= came + (l ? Math.max(by[5], by[7]) : Math.max(by[4], by[6])) + (m.h[1 - i].thing ? 0.01 : 0);
      which = (f[0] > 0 ? 0 : 1) | (f[1] > 0 ? 0 : 2) | (f[2] > 0 ? 0 : 4) | (f[3] > 0 ? 0 : 8);
    } else if (first) f.fill(-1);
    /* the other hand has its turn later in this picture and gives way for its half then */
    const later = m.h[1 - i].fn === FN - 1 && !lazy(c);
    if (!first && later) which = 7;
    if (m.meshes.length) {
      /* shoulder, elbow, wrist, middle of the hand, end of the middle finger: what they go through shows the side the hand came from */
      const e = b * 3 - 6,
        q = (l ? 33 : 48) * 3,
        F3 = NBn > 25;
      for (let k = 0; k < 3; k++) {
        ARML[k] = WP[e + k];
        ARML[3 + k] = WP[e + 3 + k];
        ARML[6 + k] = WP[b * 3 + k];
      }
      ARML[9] = x;
      ARML[10] = y;
      ARML[11] = z;
      /* the last joint of the finger and as much again */
      for (let k = 0; k < 3; k++) ARML[12 + k] = F3 ? WP[q + k] * 1.8 - WP[q - 3 + k] * 0.8 : ARML[9 + k];
      for (const f of m.meshes) f.through(ARML);
    }
    collect(c, m, B, i, x, y, z, R, which);
    let left = 9;
    fd = 9;
    wx = wy = wz = 0;
    if (sn) {
      gather(B, i, NBn > 25, g);
      thin(g ? 4 : 3, true);
      if (sn) left = escape(4, h);
    }
    const key = fd < -SOFT ? nameOf(fs) : '',
      fwho = fd < -SOFT && SB[fs] && SB[fs].c && SB[fs] !== OWN ? SB[fs].c : null;
    let gap = Math.min(others, fd);
    for (let k = 0; k < 4; k++) {
      const d = which & (1 << k) ? FOUND[k] : f[k];
      if (d < gap) gap = d;
      if (first && which & (1 << k)) f[k] = FOUND[k];
    }
    const deep = fd < -SOFT;
    if (deep && first && KIND[fs] > 1 && KIND[fs] < 4 && later) {
      /* hands and arms against each other: this one gives half the way, the other the rest */
      wx /= 2;
      wy /= 2;
      wz /= 2;
    }
    const L = h.last,
      dt = Math.min(0.1, Math.max(0.001, FDT || 0.016));
    if (first) {
      intoHip(wx, wy, wz);
      let tx = _v[0],
        ty = _v[1],
        tz = _v[2];
      if (steady) {
        /* where the hand was drawn last time, and where it should go now. When something lies between the two (it was thrown through an arm or a rail, or the shortest way out of the body has changed sides) it goes round */
        outOfHip(h.x + h.ox, h.y + h.oy, h.z + h.oz);
        let ax = _v[0] + WP[0],
          ay = _v[1] + WP[1],
          az = _v[2] + WP[2];
        const X = x + wx,
          Y = y + wy,
          Z = z + wz,
          go = Math.hypot(X - ax, Y - ay, Z - az);
        /* a little faster than the posed hand, not more; who is behind catches up, slowly at first */
        let far = line * 1.25 + h.pace * dt;
        if (go <= far) {
          h.pace = Math.max(0.5, h.pace - 20 * dt);
          h.round = 0;
          ax = X;
          ay = Y;
          az = Z;
        } else {
          h.pace = Math.min(2.6 + h.round * 2, h.pace + 14 * dt);
          h.round += dt;
          let k = 0;
          const W = go > FAST ? wayRound(c, m, B, i, ax, ay, az, X, Y, Z) : NOWAY;
          while (far > 0 && k <= W.n) {
            const e = k < W.n ? k * 3 : -1,
              ux = (e < 0 ? X : W.p[e]) - ax,
              uy = (e < 0 ? Y : W.p[e + 1]) - ay,
              uz = (e < 0 ? Z : W.p[e + 2]) - az,
              d = Math.hypot(ux, uy, uz),
              s = d > far ? far / d : 1;
            ax += ux * s;
            ay += uy * s;
            az += uz * s;
            far -= d;
            k++;
          }
          /* on its way it keeps clear with all fingers, not only with its middle; after a second it gives up and goes through */
          if (h.round < 1) {
            collect(c, m, B, i, ax, ay, az, R, 15);
            if (sn) {
              gather(B, i, NBn > 25, g, ax - x, ay - y, az - z);
              thin(g ? 4 : 3, false);
              if (sn) {
                const was = [fd, fx, fy, fz, fw, fp, fs, px, py, pz];
                escape(3, null);
                [fd, fx, fy, fz, fw, fp, fs, px, py, pz] = was;
                ax += wx;
                ay += wy;
                az += wz;
              }
            }
          }
        }
        intoHip(ax - x, ay - y, az - z);
        h.ox = _v[0];
        h.oy = _v[1];
        h.oz = _v[2];
      } else {
        h.ox = tx;
        h.oy = ty;
        h.oz = tz;
        h.round = 0;
        h.pace = 0.5;
        h.on = false;
      }
      h.x = hx;
      h.y = hy;
      h.z = hz;
      h.qx = _r[0];
      h.qy = _r[1];
      h.qz = _r[2];
      h.qw = _r[3];
      h.fn = FN;
      if (deep) {
        /* of a thin thing the side is kept, not the direction of the one ball that was deepest */ intoHip(sx, sy, sz);
        if (!h.on || h.key !== key) h.t0 = 0;
        h.key = key;
        h.nx = _v[0];
        h.ny = _v[1];
        h.nz = _v[2];
        h.on = true;
        h.lost = 0;
        h.t0 += dt;
      } else if (h.on && (h.lost += dt) > 0.08) h.on = false;
      outOfHip(h.ox, h.oy, h.oz);
      wx = _v[0];
      wy = _v[1];
      wz = _v[2];
    }
    const far = Math.sqrt(wx * wx + wy * wy + wz * wz);
    o.mm = far > 0.0002 ? far * 1000 : 0;
    o.x = wx;
    o.y = wy;
    o.z = wz;
    o.left = left < 0 ? -left * 1000 : 0;
    o.gap = deep ? 0 : Math.max(0, Math.min(0.1, gap));
    if (deep) {
      o.what = fwho ? 'person' : fw;
      o.who = fwho;
      o.place = fw;
      o.part = PARTS[PK[fp]];
      o.nx = fx;
      o.ny = fy;
      o.nz = fz;
      o.deep = -fd * 1000;
    } else {
      o.what = o.mm ? L.what : '';
      o.part = o.mm ? L.part : '';
      o.deep = 0;
      if (!o.mm) o.nx = o.ny = o.nz = 0;
    }
    if (first) {
      L.on = h.on;
      L.mm = o.mm;
      L.since = h.t0;
      if (deep) {
        L.what = o.what;
        L.part = o.part;
        L.x = px;
        L.y = py;
        L.z = pz;
        L.nx = fx;
        L.ny = fy;
        L.nz = fz;
      }
    }
    forearm(c, m, h, B, i, first, steady, o.fore);
    return o;
  };
  /* the forearm by itself: the hand may stay where it is, the elbow turns */
  const forearm = (c, m, h, B, i, first, steady, O) => {
    const e = (i ? 12 : 8) * 3,
      w = e + 3,
      dx = WP[w] - WP[e],
      dy = WP[w + 1] - WP[e + 1],
      dz = WP[w + 2] - WP[e + 2],
      f = h.free,
      by = m.by,
      came = Math.max(by[i ? 5 : 4], by[i ? 7 : 6]);
    O.mm = O.x = O.y = O.z = 0;
    O.what = '';
    let which = 3;
    if (steady && FN - h.f4 < 3) {
      f[4] -= came + Math.max(by[0], by[1]);
      f[5] -= came + Math.max(by[2], by[3]);
      which = (f[4] > 0 ? 0 : 1) | (f[5] > 0 ? 0 : 2);
    }
    if (first) h.f4 = FN;
    const x = WP[e] + dx * 0.55,
      y = WP[e + 1] + dy * 0.55,
      z = WP[e + 2] + dz * 0.55,
      R = 0.15 * RS;
    collect(c, m, B, i, x, y, z, R, (which & 1 ? 1 : 0) | (which & 2 ? 6 : 0));
    if (first) {
      if (which & 1) f[4] = FOUND[0];
      if (which & 2) f[5] = Math.min(FOUND[1], FOUND[2]);
    }
    let worst = -0.004;
    for (let k = 0; k < 3; k++) {
      const u = 0.3 + k * 0.25,
        r = B.suit.fore[k] * RS;
      for (let s = 0; s < sn; s++) {
        measure(s, WP[e] + dx * u, WP[e + 1] + dy * u, WP[e + 2] + dz * u, r);
        if (h.allow && h.allow.includes(WHAT)) continue;
        if (D < worst) {
          worst = D;
          O.mm = -D * 1000;
          O.x = -NX * D;
          O.y = -NY * D;
          O.z = -NZ * D;
          O.k = u;
          O.what = WHAT;
        }
      }
    }
  };
  /* ---------- for others ---------- */
  const HIT = { d: 9, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, what: '', who: null, top: 0 };
  /* goes from a point into a direction until it meets a wall, furniture, a vehicle or another person; top = how high that thing is there */
  const feel = (c, x, y, z, ux, uy, uz, most) => {
    const m = memory(c),
      B = setBody(OWN, c, WP, WQ, 0, RS, SK),
      e = most / 2;
    HIT.d = 9;
    HIT.who = null;
    lookRound(c, m);
    collect(c, m, B, 0, x + ux * e, y + uy * e, z + uz * e, e + 0.05, 0);
    for (let t = 0, n = 0; sn && t < most && n < 40; n++) {
      let d = 0.12,
        k = -1;
      for (let s = 0; s < sn; s++) {
        measure(s, x + ux * t, y + uy * t, z + uz * t, 0.12);
        if (D + 0.12 < d) {
          d = D + 0.12;
          k = s;
          HIT.nx = NX;
          HIT.ny = NY;
          HIT.nz = NZ;
          HIT.what = WHAT;
        }
      }
      if (d < 0.0025) {
        HIT.d = t;
        HIT.x = x + ux * t;
        HIT.y = y + uy * t;
        HIT.z = z + uz * t;
        HIT.top = KIND[k] === 4 ? SOLID.h[SI[k]] : KIND[k] === 5 ? BX[SI[k] * 9 + 7] : 99;
        if (KIND[k] < 2) {
          HIT.who = SB[k].c;
          HIT.what = 'person';
        }
        break;
      }
      t += Math.max(0.0015, d);
    }
    return HIT;
  };
  const bodyFor = p => (p === LIVE.c ? setBody(OWN, p, WP, WQ, 0, RS, SK) : otherBody(p));
  const SKIN = { d: 9, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, what: '' };
  return {
    /* how deep hand l (true = left) of the person being solved is in anything: { mm, x, y, z = way out in the world, nx, ny, nz = the surface there, what, part, gap, left, fore }; the same object every time */
    depth,
    /* a way for the hand from one place to another that does not lead through anything: { n, p: x, y, z of up to three points on the way, len } */
    path(c, l, a, b) {
      const m = memory(c);
      lookRound(c, m);
      return wayRound(c, m, setBody(OWN, c, WP, WQ, 0, RS, SK), l ? 0 : 1, a[0], a[1], a[2], b[0], b[1], b[2]);
    },
    /* the first thing in a direction, for a hand that wants to lie on it: { d (9 = nothing), x, y, z, nx, ny, nz, what, who, top } */
    feel,
    /* the nearest place on somebody's skin or clothes: { d, x, y, z, nx, ny, nz, what }; limbs = false leaves out arms and legs */
    skin(p, x, y, z, limbs = true) {
      const B = bodyFor(p);
      SKIN.d = 9;
      if (!B) return SKIN;
      let X = x,
        Y = y,
        Z = z;
      for (let it = 0; it < 4; it++) {
        trunkAt(B, X, Y, Z);
        let d = D,
          nx = NX,
          ny = NY,
          nz = NZ,
          w = WHAT;
        if (limbs)
          for (let i = 0; i < 8; i++) {
            limbAt(B, i, X, Y, Z);
            if (D < d) {
              d = D;
              nx = NX;
              ny = NY;
              nz = NZ;
              w = WHAT;
            }
          }
        if (!it) SKIN.d = d;
        X -= nx * d;
        Y -= ny * d;
        Z -= nz * d;
        SKIN.nx = nx;
        SKIN.ny = ny;
        SKIN.nz = nz;
        SKIN.what = w;
        if (Math.abs(d) < 0.0008) break;
      }
      SKIN.x = X;
      SKIN.y = Y;
      SKIN.z = Z;
      return SKIN;
    },
    /* what a hand holds: thing = { shape, size, mid, turn }, off = its place in the hand's frame (x, y, z and a turning); null = nothing */
    hold(c, l, thing, off) {
      const h = memory(c).h[l ? 0 : 1];
      if (!thing) {
        h.thing = null;
        return;
      }
      let g = h.thing;
      if (!g || g.of !== thing) {
        const s = thing.size || [0.05, 0.05, 0.05],
          k = FLATS[thing.shape] ? 0 : RODS[thing.shape] ? 1 : thing.shape === 'ring' ? 3 : 2;
        g = h.thing = {
          of: thing,
          kind: k,
          size: [s[0], s[1] === undefined ? s[0] : s[1], s[2] === undefined ? 0 : s[2]],
          off: [0, 0, 0, 0, 0, 0, 1],
          wq: [0, 0, 0, 1],
          wx: 0,
          wy: 0,
          wz: 0,
          pts: null,
          r: 0,
          thick: 0,
        };
        g.thick = Math.min(0.06, k ? (k === 3 ? s[1] : s[0]) / 2 : Math.min(...g.size) / 2 || 0.001);
        g.pts = thingPoints(g);
        for (let i = 0; i < g.pts.length; i += 4) g.r = Math.max(g.r, Math.hypot(g.pts[i], g.pts[i + 1], g.pts[i + 2]) + g.pts[i + 3]);
        if (thing.turn) {
          const [a, b, e] = thing.turn;
          _m4.set(a[0], b[0], e[0], 0, a[1], b[1], e[1], 0, a[2], b[2], e[2], 0, 0, 0, 0, 1);
          _q4.setFromRotationMatrix(_m4);
          g.turn = [_q4.x, _q4.y, _q4.z, _q4.w];
        }
      }
      for (let i = 0; i < 7; i++) g.off[i] = off[i];
      if (thing.mid) {
        qv(_t, 0, off, 3, thing.mid[0], thing.mid[1], thing.mid[2]);
        for (let i = 0; i < 3; i++) g.off[i] += _t[i];
      }
      if (g.turn) qm(g.off, 3, off, 3, g.turn, 0);
    },
    /* what a hand may go into for now, as a list of names (['hips', 'thigh'] for a pocket), or null */
    allow(c, l, list) {
      memory(c).h[l ? 0 : 1].allow = list || null;
    },
    /* the last thing for a person in a picture: his finished skeleton for everybody else's hands */
    keep(c) {
      if (typeof keepBody === 'function') keepBody(c);
    },
    /* the contact of the last picture: { on, what, part, x, y, z, nx, ny, nz, mm, since } */
    last: (c, l) => memory(c).h[l ? 0 : 1].last,
    /* the 30 balls of a hand: joint, x, y, z in the joint's frame, radius; five fingers of four, eight in the palm, two at the wrist */
    hand: (sk, l) => skelOf(sk).ball[l ? 0 : 1],
    /* everything solid of a person as lines and balls for a drawing: { balls: [x, y, z, r, ...], rings: [[x, y, z, ...], ...] } */
    shapes(c) {
      const B = bodyFor(c),
        out = { balls: [], rings: [] };
      if (!B) return out;
      for (let i = 0; i < 2; i++) {
        placeHand(B, i === 0, HAND[i], B === OWN && NBn > 25);
        out.balls.push(...HAND[i]);
      }
      /* a ring point: from the resting figure back into the world with the nearer joint */
      const world = (b, X, Y, Z, L) => {
        const M = B.M,
          o = toRest(B, b),
          x = X - M[o + 3],
          y = Y - M[o + 7],
          z = Z - M[o + 11],
          k = B.rs * B.rs;
        L.push(
          (M[o] * x + M[o + 4] * y + M[o + 8] * z) * k,
          (M[o + 1] * x + M[o + 5] * y + M[o + 9] * z) * k,
          (M[o + 2] * x + M[o + 6] * y + M[o + 10] * z) * k,
        );
      };
      const Y = B.S.spY,
        Z = B.S.spZ,
        dir = (j, n) => {
          const a = (j / n) * 4,
            k = Math.floor(a),
            f = a - k,
            E = [
              [1, 0],
              [0, 1],
              [-1, 0],
              [0, -1],
              [1, 0],
            ],
            p = E[k][0] * (1 - f) + E[k + 1][0] * f,
            q = E[k][1] * (1 - f) + E[k + 1][1] * f,
            m = Math.hypot(p, q);
          return [p / m, q / m];
        };
      for (let i = 0; i < TROWS + HROWS; i++) {
        const t = i < TROWS,
          y = t ? TY0 + i * TSTEP : HY0[B.S.s] + (i - TROWS) * HSTEP,
          L = [];
        let b = 0,
          zc = Z[0];
        if (t) {
          for (let k = 0; k < 4; k++)
            if (y > Y[k]) {
              b = k;
              const u = Math.min(1, (y - Y[k]) / (Y[k + 1] - Y[k]));
              zc = Z[k] + (Z[k + 1] - Z[k]) * u;
            }
        } else {
          b = y > Y[4] + 0.05 ? 5 : 4;
          zc = HZ[B.S.s];
        }
        for (let j = 0; j <= AROUND; j++) {
          const [p, q] = dir(j % AROUND, AROUND),
            r = (t ? B.suit.T : B.suit.H)[((t ? i : i - TROWS) * AROUND + (j % AROUND)) * 3];
          world(b, q * r, y, zc + p * r, L);
        }
        out.rings.push(L);
      }
      for (let i = 0; i < 8; i++) {
        const E = B.S.limb[i];
        for (let k = 0; k < LROWS; k++) {
          const L = [],
            h = (E[12] * k) / (LROWS - 1);
          for (let j = 0; j <= LAROUND; j++) {
            const [p, q] = dir(j % LAROUND, LAROUND),
              r = B.suit.L[i & 3][(k * LAROUND + (j % LAROUND)) * 3];
            world(
              LA[i],
              E[0] + E[3] * h + (E[6] * p + E[9] * q) * r,
              E[1] + E[4] * h + (E[7] * p + E[10] * q) * r,
              E[2] + E[5] * h + (E[8] * p + E[11] * q) * r,
              L,
            );
          }
          out.rings.push(L);
        }
      }
      return out;
    },
    /* where 13ch_touchmesh.js hangs in */
    surfaces: SURFACES,
    /* for tests: the plain distances of a point to a body */
    _trunk(p, x, y, z) {
      trunkAt(bodyFor(p), x, y, z);
      return [D, NX, NY, NZ, WHAT];
    },
    _limb(p, i, x, y, z) {
      limbAt(bodyFor(p), i, x, y, z);
      return [D, NX, NY, NZ, WHAT];
    },
  };
})();
