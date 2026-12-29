/* ============================================================
   13g  EXERCISES: nine movements of an akhara and a street gym as joint-level poses on the same skeleton everybody has.
        A person with st 'gym' and ex = { k, u, m, w, h } is posed here: k which one, u where in one repetition (0..1), m which side (0 or 1), w wobble after a missed beat,
        h how high (malkhamb). All pure functions of u, so rhythm decides everything. Seen without the game: node build/posepeek.js
   ============================================================ */
const EX = (() => {
  let KW = 1;
  /* how far he has flowed into the exercise */ let SC = 1;
  /* the numbers fit a man of .985: others bring their own measure, except where the equipment decides */ const _q0 = [0, 0, 0, 1],
    _r0 = [0, 0, 0];
  const _a = [0, 0, 0, 1],
    _b = [0, 0, 0, 1],
    _p = [0, 0, 0],
    _v = [0, 0, 0],
    DEG = PI / 180;
  /* a smooth way through keys [u, value, value, ...] */
  function kf(K, u) {
    let i = 0;
    while (i < K.length - 2 && K[i + 1][0] <= u) i++;
    const a = K[i],
      b = K[i + 1],
      p = K[i ? i - 1 : i],
      n = K[i + 2 < K.length ? i + 2 : i + 1],
      h = b[0] - a[0] || 1,
      t = sat((u - a[0]) / h),
      t2 = t * t,
      t3 = t2 * t,
      o = new Array(a.length - 1);
    for (let k = 1; k < a.length; k++) {
      const m0 = i ? ((b[k] - p[k]) / (b[0] - p[0])) * h : 0,
        m1 = i + 2 < K.length ? ((n[k] - a[k]) / (n[0] - a[0])) * h : 0;
      o[k - 1] = (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * m1;
    }
    return o;
  }
  /* the body hangs from its pelvis: where that is (x left, y up, z ahead of the spot he exercises on), and which way the spine points: pitch 0 upright, 90 face down, -90 on his back */
  function hang(c, x, y, z, pitch = 0, roll = 0, yaw = 0) {
    const s = (RS = c.o.size || 1),
      k = Math.cos(c.yaw),
      q = Math.sin(c.yaw),
      r = c.rp;
    c.dip = 0;
    qAx(_a, 0, 1, 0, c.yaw + yaw);
    if (pitch) {
      qAx(_b, 1, 0, 0, pitch * DEG);
      qm(_a, 0, _a, 0, _b, 0);
    }
    if (roll) {
      qAx(_b, 0, 0, 1, roll * DEG);
      qm(_a, 0, _a, 0, _b, 0);
    }
    for (let i = 0; i < 4; i++) RQ[i] = _a[i];
    x *= SC;
    y *= SC;
    z *= SC;
    const P = [c.x + x * k + z * q, c.y + y, c.z - x * q + z * k];
    if (KW < 1) {
      /* on the way in and out the hips travel straight, the body turns about them */ qv(_v, 0, _q0, 0, r[0] * s, r[1] * s, r[2] * s);
      for (let i = 0; i < 3; i++) P[i] = lerp(_r0[i] + _v[i], P[i], KW);
      qnl(RQ, 0, _q0, 0, RQ, 0, KW);
    }
    qv(_v, 0, RQ, 0, r[0] * s, r[1] * s, r[2] * s);
    for (let i = 0; i < 3; i++) RP[i] = P[i] - _v[i];
  }
  /* hands (L R) and feet (l r) to a place in the frame of the spot; the elbow or knee points along px py pz of the same frame */
  function put(c, limb, x, y, z, px, py, pz, w = 1) {
    x *= SC;
    y *= SC;
    z *= SC;
    const k = Math.cos(c.yaw),
      q = Math.sin(c.yaw);
    qv(_p, 0, [-RQ[0], -RQ[1], -RQ[2], RQ[3]], 0, px * k + pz * q, py, pz * k - px * q);
    reach(c, limb, c.x + x * k + z * q, c.y + y, c.z - x * q + z * k, _p[0], _p[1], _p[2], w * KW, true);
  }
  const point = (c, b, ch, x, y, z, w) => {
    const k = Math.cos(c.yaw),
      q = Math.sin(c.yaw),
      i = b * 3;
    aim(b, ch, WP[i] + x * k + z * q, WP[i + 1] + y, WP[i + 2] - x * q + z * k, (w ?? 1) * KW);
  };
  /* toes and fingers: which way they point */
  const toe = (c, l, x, y, z) => {
      const a = l === 'l' ? 16 : 20;
      point(c, a, a + 1, x, y, z);
      redo(c, [a + 1]);
    },
    fing = (c, h, x, y, z, w = 1) => {
      const L = h === 'L';
      point(c, L ? 9 : 13, L ? 31 : 46, x, y, z, w);
      redo(c, L ? LFIN : RFIN);
    };
  /* both feet flat on the ground, a pace apart */
  const stand = (c, w = 0.17, z = 0, h = 0, kx = 0.25) => {
    for (const [l, s] of [
      ['l', 1],
      ['r', -1],
    ]) {
      put(c, l, s * w, 0.098 + h, z * s, s * kx, 0, 1);
      toe(c, l, s * 0.3, -0.42 - h * 3, 1);
    }
  };
  /* ---------- closed hands: the clips only know a loose one. The same construction as for the bats and sticks (19g keeps its own to itself) ---------- */
  const nrm = v => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    },
    crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const FIST = { R: null, L: null };
  function makeFist() {
    const q = Float32Array.from(SK.rq),
      G = CLP('umb').g,
      t = { q, rp: [0, 0.9, 0], dip: 0 },
      P = i => [WP[i * 3], WP[i * 3 + 1], WP[i * 3 + 2]],
      sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (let i = 0; i < 60; i++) q[160 + i] = G[60 + i];
    fk(t);
    const K_ = nrm(sub(P(52), P(43))),
      d = nrm(sub(P(48), P(46))),
      n = nrm(crs(K_, d)),
      sd = Math.sign(dot(n, sub(P(42), P(46)))) || 1,
      F_ = (FIST.R = new Float32Array(60)),
      L_ = (FIST.L = new Float32Array(60)),
      td = nrm(sub(P(42), P(40))),
      Q = [0, 1, 2].map(i => P(46)[i] + n[i] * sd * 0.045 + d[i] * 0.012),
      ta = nrm(crs(td, nrm(sub(Q, P(40))))),
      v = [0, 0, 0],
      r = [0, 0, 0, 1];
    for (let j = 0; j < 15; j++) {
      const b = 40 + j,
        th = j < 3,
        a = th ? ta : K_.map(e => e * sd),
        an = th ? [0.16, 0.3, 0.34][j] : [1.02, 1.3, 0.72][j % 3] * [0, 1, 1.03, 1.06, 1.1][(j / 3) | 0],
        w = [-WQ[b * 4], -WQ[b * 4 + 1], -WQ[b * 4 + 2], WQ[b * 4 + 3]];
      qv(v, 0, w, 0, a[0], a[1], a[2]);
      qAx(r, v[0], v[1], v[2], an);
      qm(F_, j * 4, q, b * 4, r, 0);
      for (let e = 0; e < 4; e++) L_[j * 4 + e] = F_[j * 4 + e] * (e < 2 ? -1 : 1);
    }
  }
  const closeHand = (c, left, t) => {
    const F_ = left ? FIST.L : FIST.R,
      G = CLP('umb').g;
    for (let j = 0; j < 15; j++) {
      const m = ((left ? 25 : 40) + j) * 4,
        g = 60 + j * 4,
        k = left ? -1 : 1;
      _qa[0] = G[g] * k;
      _qa[1] = G[g + 1] * k;
      _qa[2] = G[g + 2];
      _qa[3] = G[g + 3];
      qnl(c.q, m, _qa, 0, F_, j * 4, t);
    }
  };
  const gripAt = left => {
    const w = left ? 9 : 13,
      k = left ? 31 : 46,
      o = [0, 0, 0];
    for (let i = 0; i < 3; i++) o[i] = (WP[k * 3 + i] * 1.75 + WP[k * 3 + 3 + i] + WP[k * 3 + 6 + i] + WP[w * 3 + i] * 0.25) / 4;
    return o;
  };
  /* turn a fist about its forearm until the line from little finger to forefinger runs along a given direction */
  function rollHand(c, left, d, w = 1) {
    if (NBn < NB) return;
    const h = left ? 9 : 13,
      f = h - 1,
      a0 = left ? 28 : 43,
      b0 = left ? 37 : 52,
      A = nrm([WP[h * 3] - WP[f * 3], WP[h * 3 + 1] - WP[f * 3 + 1], WP[h * 3 + 2] - WP[f * 3 + 2]]),
      K_ = [WP[a0 * 3] - WP[b0 * 3], WP[a0 * 3 + 1] - WP[b0 * 3 + 1], WP[a0 * 3 + 2] - WP[b0 * 3 + 2]],
      flat = v => {
        const k = v[0] * A[0] + v[1] * A[1] + v[2] * A[2];
        return nrm([v[0] - A[0] * k, v[1] - A[1] * k, v[2] - A[2] * k]);
      },
      k = flat(K_),
      e = flat(d),
      x = crs(k, e),
      an = Math.atan2(x[0] * A[0] + x[1] * A[1] + x[2] * A[2], k[0] * e[0] + k[1] * e[1] + k[2] * e[2]) * w;
    for (const [b, q] of [
      [f, 0.5],
      [h, 1],
    ]) {
      const r = qAx([0, 0, 0, 1], A[0], A[1], A[2], an * q),
        o = [0, 0, 0, 1];
      qm(o, 0, r, 0, WQ, b * 4);
      for (let i = 0; i < 4; i++) WQ[b * 4 + i] = o[i];
    }
    redo(c, left ? LFIN : RFIN);
  }
  const FS = {},
    grip = (c, t = 1) => {
      if (NBn < NB) return;
      let f = FS[SK.k];
      if (!f) {
        makeFist();
        f = FS[SK.k] = { R: FIST.R, L: FIST.L };
      }
      FIST.R = f.R;
      FIST.L = f.L;
      closeHand(c, 1, t);
      closeHand(c, 0, t);
    };
  const along = (c, h, x, y, z, w = 1) => {
    if (NBn < NB) return;
    const k = Math.cos(c.yaw),
      q = Math.sin(c.yaw);
    rollHand(c, h === 'L', [x * k + z * q, y, z * k - x * q], w);
  };
  /* the middle of the closed hand */
  const palmOf = L => {
    if (NBn < NB) {
      const o = L ? 4 : 0;
      return [SOCK[o], SOCK[o + 1], SOCK[o + 2]];
    }
    return gripAt(L);
  };

  const X = {
    /* dand: from the high arch down through the arms and up with the chest, and back over the hips */
    dand: {
      K: [
        [0, 0.81, -0.25, 133, 0.2, -0.1],
        [0.18, 0.66, -0.1, 122, 0.1, 0.05],
        [0.34, 0.41, 0.05, 102, 0, -0.1],
        [0.48, 0.255, 0.11, 82, -0.25, -0.3],
        [0.62, 0.245, 0.13, 60, -0.85, -0.45],
        [0.72, 0.29, 0.12, 64, -0.8, -0.45],
        [0.86, 0.6, -0.05, 108, -0.05, -0.1],
        [1, 0.81, -0.25, 133, 0.2, -0.1],
      ],
      pre(c, e) {
        const [y, z, p, b, h] = kf(this.K, e.u);
        hang(c, 0, y, z, p, e.w * 9);
        bendF(b);
        adj(5, 1, 0, 0, h);
      },
      post(c) {
        for (const [L, l, s] of [
          ['L', 'l', 1],
          ['R', 'r', -1],
        ]) {
          put(c, L, s * 0.23, 0.092, 0.62, s * 0.75, 0.25, -0.75);
          fing(c, L, s * 0.12, -0.28, 1);
          put(c, l, s * 0.11, 0.165, -0.7, 0, -1, 0.3);
          toe(c, l, 0, -1, 0.55);
        }
      },
    },
    /* baithak: straight down on the toes and up again, the arms swing him back up */
    baithak: {
      K: [
        [0, 0, 1.18, 0.24, 0.24],
        [0.22, 0.45, 1.02, -0.16, 0.3],
        [0.46, 1, 0.62, -0.1, 0.26],
        [0.56, 1, 0.6, 0.06, 0.24],
        [0.8, 0.4, 1.1, 0.48, 0.18],
        [1, 0, 1.18, 0.24, 0.24],
      ],
      pre(c, e) {
        const [d] = kf(this.K, e.u),
          k = clamp(d, 0, 1);
        hang(c, e.w * 0.05, 0.885 - 0.5 * k, -0.02 - 0.07 * k, 13 * k);
        bendF(0.1 + 0.16 * k);
        adj(5, 1, 0, 0, -0.22 * k);
      },
      post(c, e) {
        const [d, hy, hz, hx] = kf(this.K, e.u),
          k = clamp(d, 0, 1);
        for (const [L, l, s] of [
          ['L', 'l', 1],
          ['R', 'r', -1],
        ]) {
          put(c, l, s * 0.14, 0.098 + 0.085 * k, -0.03 * k, s * 0.42, 0, 1);
          toe(c, l, s * 0.22, -0.42 - 0.75 * k, 1);
          put(c, L, s * hx, hy, hz, s * 0.7, -0.6, -0.6);
        }
      },
    },
    /* gada: up from one shoulder, it falls behind the back, swings across and comes over the other shoulder. Both hands stay near the neck, the weight does the travelling */
    gada: {
      fist: 1,
      K: [
        [0, -0.1, 1.16, 0.27, -0.16, 1, -0.06],
        [0.16, -0.16, 1.4, 0.2, -0.22, 0.92, -0.4],
        [0.3, -0.17, 1.6, 0.02, -0.3, 0.1, -1],
        [0.42, -0.09, 1.64, -0.06, -0.26, -0.85, -0.52],
        [0.52, 0, 1.65, -0.08, 0, -1, -0.3],
        [0.62, 0.09, 1.64, -0.06, 0.26, -0.85, -0.52],
        [0.74, 0.17, 1.6, 0.02, 0.3, 0.1, -1],
        [0.88, 0.16, 1.4, 0.2, 0.22, 0.92, -0.4],
        [1, 0.1, 1.16, 0.27, 0.16, 1, -0.06],
      ],
      pre(c, e) {
        const k = kf(this.K, e.u),
          s = e.m ? -1 : 1,
          x = k[0] * s,
          up = sat((k[1] - 1.16) / 0.5);
        hang(c, -x * 0.32 + e.w * 0.06, 0.845, -0.01, -2 - 3 * up, x * 14);
        bendF(-0.05 * up);
        twist(-x * 0.9);
        adj(5, 1, 0, 0, 0.1 * up);
      },
      post(c, e) {
        const k = kf(this.K, e.u),
          s = e.m ? -1 : 1,
          l = Math.hypot(k[3], k[4], k[5]),
          d = (e.d = [(k[3] * s) / l, k[4] / l, k[5] / l]);
        stand(c, 0.21, 0.05);
        /* the lower hand is the one of the shoulder he starts from */ const [A, B, a] = e.m ? ['L', 'R', 1] : ['R', 'L', -1];
        put(c, A, k[0] * s - d[0] * 0.075 + a * 0.066, k[1] - d[1] * 0.075, k[2] - d[2] * 0.075, a * 0.9, -0.5, 0.35);
        put(c, B, k[0] * s + d[0] * 0.075 - a * 0.066, k[1] + d[1] * 0.075, k[2] + d[2] * 0.075, -a * 0.9, -0.5, 0.35);
        for (const h of ['L', 'R']) along(c, h, d[0], d[1], d[2]);
      },
      prop(c, e, add) {
        const A = palmOf(1),
          B = palmOf(0),
          d = e.d,
          k = Math.cos(c.yaw),
          q = Math.sin(c.yaw);
        add('gada', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, d[0] * k + d[2] * q, d[1], d[2] * k - d[0] * q);
      },
    },
    /* mudgar: a club in each hand, one circles behind the shoulder while the other waits upright */
    mudgar: {
      fist: 1,
      K: [
        [0, 0.23, 1.12, 0.25, 0.02, 1, 0.1],
        [0.18, 0.27, 1.38, 0.22, 0.1, 0.95, -0.3],
        [0.36, 0.26, 1.62, 0.04, 0.25, 0.1, -1],
        [0.52, 0.2, 1.66, -0.04, -0.1, -0.96, -0.28],
        [0.66, 0.16, 1.6, 0.06, -0.35, -0.2, -0.92],
        [0.82, 0.2, 1.36, 0.24, -0.1, 0.8, -0.55],
        [1, 0.23, 1.12, 0.25, 0.02, 1, 0.1],
      ],
      pre(c, e) {
        const k = kf(this.K, e.u),
          up = sat((k[1] - 1.12) / 0.54),
          s = e.m ? 1 : -1;
        hang(c, -s * 0.02 * up + e.w * 0.06, 0.865, -0.01, -2 * up);
        bendF(-0.04 * up);
        twist(s * 0.22 * up);
      },
      post(c, e) {
        stand(c, 0.16, 0.03);
        e.d = {};
        for (const [L, s, on] of [
          ['L', 1, e.m === 1],
          ['R', -1, e.m !== 1],
        ]) {
          const k = kf(this.K, on ? e.u : 0),
            l = Math.hypot(k[3], k[4], k[5]);
          e.d[L] = [(k[3] * s) / l, k[4] / l, k[5] / l];
          put(c, L, k[0] * s, k[1], k[2], s * 0.9, -0.55, on ? 0.3 * sat((k[1] - 1.2) * 3) - 0.3 : -0.4);
          along(c, L, ...e.d[L]);
        }
      },
      prop(c, e, add) {
        const k = Math.cos(c.yaw),
          q = Math.sin(c.yaw);
        for (const L of ['L', 'R']) {
          const d = e.d[L],
            P = palmOf(L === 'L');
          add('mudgar', P[0], P[1], P[2], d[0] * k + d[2] * q, d[1], d[2] * k - d[0] * q);
        }
      },
    },
    /* before anything else: a hand to the earth, then to the forehead */
    salute: {
      K: [
        [0, 0.885, 0, 0, 0.02, 0, -0.27, 0.9, 0.05],
        [0.34, 0.375, -0.07, 36, 0.52, 0.06, -0.1, 0.1, 0.44],
        [0.5, 0.375, -0.07, 36, 0.52, 0.1, -0.08, 0.09, 0.45],
        [0.8, 0.86, 0, 4, 0.16, 0.26, -0.075, 1.455, 0.235],
        [0.92, 0.875, 0, 2, 0.1, 0.22, -0.075, 1.47, 0.225],
        [1, 0.885, 0, 0, 0.02, 0, -0.27, 0.9, 0.05],
      ],
      pre(c, e) {
        const [y, z, p, b, h] = kf(this.K, e.u);
        hang(c, 0, y, z, p);
        bendF(b);
        adj(5, 1, 0, 0, h);
      },
      post(c, e) {
        const k = kf(this.K, e.u),
          d = sat((0.885 - k[0]) / 0.45);
        for (const [l, s] of [
          ['l', 1],
          ['r', -1],
        ]) {
          put(c, l, s * 0.12, 0.098 + 0.06 * d, s > 0 ? 0.1 * d : -0.12 * d, s * 0.4, 0, 1);
          toe(c, l, s * 0.2, -0.42 - 0.6 * d, 1);
        }
        put(c, 'R', k[5], k[6], k[7], -0.7, -0.5, -0.2);
        if (k[6] < 0.4) fing(c, 'R', 0.15, -0.55, 0.8);
        else if (k[6] > 1.3) fing(c, 'R', 0.55, 0.75, -0.1);
        put(c, 'L', lerp(0.27, 0.22, d), lerp(0.9, 0.56, d), lerp(0.05, 0.24, d), 0.7, -0.4, -0.4);
      },
    },
    /* pull-ups: hanging with crossed feet, chin over the bar, slowly down. The bar runs along x at height BAR over the spot */
    pull: {
      fist: 1,
      abs: 1,
      BAR: 2.18,
      K: [
        [0, 1.13, -0.03, 0, 0],
        [0.16, 1.2, -0.05, -5, 0.5],
        [0.44, 1.55, -0.1, -10, 1],
        [0.56, 1.56, -0.1, -9, 1],
        [0.84, 1.22, -0.05, -3, 0.4],
        [1, 1.13, -0.03, 0, 0],
      ],
      pre(c, e) {
        const [y, z, p, k] = kf(this.K, e.u);
        hang(c, 0, y + this.BAR - 2.18, z, p + e.w * 6, 0, e.w * 0.2);
        bendF(-0.14 * k);
        adj(5, 1, 0, 0, -0.28 * k);
      },
      post(c, e) {
        const [y, z] = kf(this.K, e.u),
          Y = y + this.BAR - 2.18;
        for (const [L, s] of [
          ['L', 1],
          ['R', -1],
        ]) {
          put(c, L, s * 0.27, this.BAR - 0.075, -0.035, s * 0.85, -0.7, -0.12);
          fing(c, L, -s * 0.05, 0.8, 0.5);
          along(c, L, -s, 0, 0);
        }
        put(c, 'l', 0.055, Y - 0.74, z - 0.26, 0.1, 0, 1);
        put(c, 'r', -0.045, Y - 0.68, z - 0.33, -0.1, 0, 1);
        toe(c, 'l', 0, -0.95, -0.2);
        toe(c, 'r', 0, -0.9, -0.35);
      },
    },
    /* the bench: on his back, feet on the ground, two cement tins on a pipe. Bench top at .46, his hips over the spot */
    bench: {
      fist: 1,
      abs: 1,
      K: [
        [0, 1.1, -0.44, 0],
        [0.34, 0.9, -0.4, 0.4],
        [0.5, 0.765, -0.37, 1],
        [0.62, 0.8, -0.38, 0.9],
        [1, 1.1, -0.44, 0],
      ],
      pre(c, e) {
        const [, , k] = kf(this.K, e.u);
        hang(c, 0, 0.575, 0, -90 + e.w * 1.5, e.w * 5);
        bendF(-0.1 - 0.05 * k);
        adj(5, 1, 0, 0, 0.12);
      },
      post(c, e) {
        const [y, z] = kf(this.K, e.u);
        for (const [L, l, s] of [
          ['L', 'l', 1],
          ['R', 'r', -1],
        ]) {
          put(c, l, s * 0.25, 0.1, 0.4, s * 0.35, 1, 0.5);
          toe(c, l, s * 0.3, -0.42, 1);
          put(c, L, s * 0.33, y, z, s * 0.95, -0.55, 0.25);
          fing(c, L, -s * 0.05, 0.95, -0.2);
          along(c, L, -s, 0, 0);
        }
      },
      prop(c, e, add) {
        const A = palmOf(1),
          B = palmOf(0);
        add('bar', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, A[0] - B[0], A[1] - B[1], A[2] - B[2]);
      },
    },
    /* skipping: the rope passes under him at u .5; he is highest a moment before */
    rope: {
      fist: 1,
      pre(c, e) {
        const u = e.u,
          j = Math.max(0, Math.sin(((u - 0.27) / 0.46) * PI)) * (u > 0.27 && u < 0.73 ? 1 : 0),
          l = Math.exp(-Math.pow((u - 0.86) / 0.09, 2)) + 0.55 * Math.exp(-Math.pow((u - 0.16) / 0.1, 2));
        hang(c, e.w * 0.05, 0.872 + 0.115 * j - 0.055 * l, 0, 2);
        e.j = j;
        e.l = l;
        adj(5, 1, 0, 0, -0.05);
      },
      post(c, e) {
        const a = e.u * TAU,
          j = e.j;
        for (const [L, l, s] of [
          ['L', 'l', 1],
          ['R', 'r', -1],
        ]) {
          put(c, l, s * 0.075, 0.118 + 0.115 * j, -0.01 - 0.05 * j, s * 0.15, 0, 1);
          toe(c, l, s * 0.18, -0.62 - 0.9 * j, 1);
          put(c, L, s * 0.37, 0.985 - 0.03 * Math.cos(a), 0.15 + 0.03 * Math.sin(a), s * 0.55, -0.35, -1);
          fing(c, L, s * 0.75, -0.25, 0.6);
          along(c, L, -s * 0.9, 0.1, 0.3);
        }
      },
      prop(c, e, add) {
        const A = palmOf(1),
          B = palmOf(0);
        add('rope', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, A[0] - B[0], A[1] - B[1], A[2] - B[2], e.u * TAU);
      },
    },
    /* malkhamb: the pole stands on the spot, he before it (-z). u runs from hold to hold: 0 a greeting, 1 on, 2 up, 3 leaning back with nothing but the thighs, 4 head down, 5 up again, 6 standing on the top, 7 and hands together.
     Each key: hip x y z, pitch, bend, head, then left hand, right hand, left foot, right foot, and where elbows and knees point (mirrored) */
    pole: {
      abs: 1,
      TOP: 2.66,
      H: [
        [
          0, 0.885, -0.44, 0, 0.04, 0.1, 0.035, 1.36, -0.115, -0.035, 1.36, -0.115, 0.11, 0.1, -0.44, -0.11, 0.1, -0.44, 0.8, -0.6, -0.2,
          0.15, 0, 1,
        ],
        [
          0, 1.1, -0.36, 6, 0.1, -0.15, 0.035, 1.92, 0.055, -0.035, 1.74, 0.055, 0.115, 0.66, -0.045, -0.115, 0.6, -0.045, 0.9, -0.5, -0.3,
          1, 0.1, 0.35,
        ],
        [
          0, 1.7, -0.35, 6, 0.1, -0.2, 0.035, 2.5, 0.05, -0.035, 2.34, 0.05, 0.11, 1.26, -0.045, -0.11, 1.18, -0.045, 0.9, -0.5, -0.3, 1,
          0.1, 0.35,
        ],
        [
          0, 1.8, -0.245, -80, -0.1, 0.05, 0.76, 1.93, -0.74, -0.76, 1.93, -0.74, -0.045, 1.55, 0.19, 0.075, 1.47, 0.17, 0.1, -1, 0.2, 0.85,
          0.75, 0.2,
        ],
        [
          0, 1.74, -0.215, -172, -0.05, 0.1, 0.022, 1.33, -0.56, -0.022, 1.33, -0.56, -0.05, 2.36, 0.165, 0.07, 2.28, 0.15, 0.9, -0.5, 0,
          0.9, -0.25, 0.55,
        ],
        [
          0, 1.7, -0.35, 6, 0.1, -0.2, 0.035, 2.5, 0.05, -0.035, 2.34, 0.05, 0.11, 1.26, -0.045, -0.11, 1.18, -0.045, 0.9, -0.5, -0.3, 1,
          0.1, 0.35,
        ],
        [
          0, 3.5, -0.035, 4, 0.04, 0.05, 0.71, 4.02, 0.06, -0.71, 4.02, 0.06, 0.052, 2.762, -0.01, -0.052, 2.762, -0.01, 0, -1, -0.3, 0.3,
          0, 1,
        ],
        [
          0, 3.55, -0.03, 0, -0.02, -0.1, 0.022, 4.62, 0.1, -0.022, 4.62, 0.1, 0.052, 2.762, -0.01, -0.052, 2.762, -0.01, 1, -0.2, 0.1, 0.2,
          0, 1,
        ],
      ],
      at(u) {
        const i = clamp(Math.floor(u), 0, this.H.length - 2),
          t = smooth(0, 1, u - i),
          a = this.H[i],
          b = this.H[i + 1],
          o = a.map((v, j) => lerp(v, b[j], t));
        /* on the way he moves round the pole and not through it */ const m = Math.sin(t * PI);
        if (i === 5) {
          o[2] -= 0.1 * m;
          for (const j of [6, 9]) o[j] *= 1;
        }
        if (i === 2 || i === 4) o[2] -= 0.05 * m;
        return o;
      },
      pre(c, e) {
        const o = (e.o = this.at(e.u)),
          up = sat((e.u - 5) / 1);
        hang(c, o[0] + e.w * 0.05 * (1 + up), o[1], o[2], o[3], e.w * (8 + 10 * up));
        bendF(o[4]);
        adj(5, 1, 0, 0, o[5]);
        if (up > 0.5) adj(3, 0, 0, 1, -e.w * 0.25);
      },
      post(c, e) {
        const o = e.o,
          f = (j, h) => {
            const w = e.w * h;
            return [o[j] + w, o[j + 1], o[j + 2]];
          },
          air = e.u > 5.5 ? 1 : 0;
        put(c, 'L', ...f(6, 0.3 * air), o[18], o[19], o[20]);
        put(c, 'R', ...f(9, 0.3 * air), -o[18], o[19], o[20]);
        put(c, 'l', ...f(12, 0), o[21], o[22], o[23]);
        put(c, 'r', ...f(15, 0), -o[21], o[22], o[23]);
        const g = e.u;
        if (g < 0.5 || g > 5.7) {
          toe(c, 'l', 0.22, -0.42, 1);
          toe(c, 'r', -0.22, -0.42, 1);
        } else if (g < 2.4 || g > 4.6) {
          /* soles against the wood */ toe(c, 'l', 0.25, 0.35, 0.9);
          toe(c, 'r', -0.25, 0.35, 0.9);
        } else {
          toe(c, 'l', -0.8, 0.2, 0.4);
          toe(c, 'r', 0.8, 0.2, 0.4);
        }
        if ((g > 0.5 && g < 2.5) || (g > 4.5 && g < 5.6)) {
          fing(c, 'L', -0.9, 0.25, 0.3);
          fing(c, 'R', 0.9, 0.25, 0.3);
        } else if (g < 0.5 || (g > 3.5 && g < 4.5) || g > 6.5) {
          const d = g > 3.5 && g < 4.5 ? -1 : 1;
          fing(c, 'L', -0.05, d, 0.1);
          fing(c, 'R', 0.05, d, 0.1);
        }
      },
    },
  };
  /* ---------- things that move with the hands. +y runs from the grip to the heavy end; bar and rope lie along +x ---------- */
  const GEO = {
    gada: g => {
      g.mat(K.bamboo, 0xc89a5a, 0.55);
      g.cyl(0, -0.24, 0, 0.0175, 0.98, 0.0195, 9);
      g.mat(K.brass, 0xffffff, 0.28, 0.85);
      for (const y of [-0.24, 0.2, 0.955])
        g.lathe(
          0,
          0,
          [
            [0.0195, y - 0.012],
            [0.0245, y - 0.006],
            [0.0245, y + 0.014],
            [0.0195, y + 0.02],
          ],
          12,
        );
      g.mat(K.stone, 0x8f8a80, 0.75);
      g.ball(0, 1.085, 0, 0.135, 0.13, 18, 12, undefined, -1);
      g.mat(K.cotton, 0xc4341f, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.0215, 0.7],
          [0.0235, 0.705],
          [0.0235, 0.775],
          [0.0215, 0.78],
        ],
        9,
      );
    },
    mudgar: g => {
      g.mat(K.wood, 0xa8713c, 0.4);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.075],
          [0.03, -0.07],
          [0.034, -0.052],
          [0.022, -0.036],
          [0.0155, -0.01],
          [0.016, 0.07],
          [0.03, 0.16],
          [0.052, 0.3],
          [0.066, 0.43],
          [0.066, 0.52],
          [0.054, 0.575],
          [0.001, 0.59],
        ],
        16,
      );
      g.mat(K.paint, 0xc4341f, 0.45);
      for (const y of [0.33, 0.47]) {
        const r = y < 0.4 ? 0.0575 : 0.0675;
        g.lathe(
          0,
          0,
          [
            [r, y - 0.012],
            [r + 0.0012, y - 0.01],
            [r + 0.0012, y + 0.01],
            [r, y + 0.012],
          ],
          16,
        );
      }
    },
    bar: g => {
      g.mat(K.galv, 0x9aa0a4, 0.4, 0.7);
      g.tube(
        [
          [-0.8, 0, 0],
          [0.8, 0, 0],
        ],
        0.0145,
        9,
      );
      for (const s of [-1, 1]) {
        g.mat(K.concrete, 0xa9a397, 0.85);
        SETS.disk(g, s * 0.665, 0, 0, 0, 0.112, 0.2, 20);
        g.mat(K.paint, s > 0 ? 0xb8372c : 0x2f6fa8, 0.4, 0.3);
        g.tube(
          [
            [s * 0.565, 0, 0],
            [s * 0.763, 0, 0],
          ],
          0.1145,
          20,
        );
        g.mat(K.galv, 0xc4cacc, 0.35, 0.8);
        for (const x of [0.565, 0.765]) {
          const P = [];
          for (let i = 0; i <= 20; i++) {
            const a = (i / 20) * TAU;
            P.push([s * x, Math.cos(a) * 0.115, Math.sin(a) * 0.115]);
          }
          g.tube(P, 0.0035, 4);
        }
      }
    },
    /* the rope as it hangs in full swing: a bow between two wooden grips */
    rope: g => {
      const P = [],
        n = 34;
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * PI;
        P.push([Math.cos(t) * (0.385 + 0.1 * Math.sin(t)), -0.985 * Math.pow(Math.sin(t), 0.62), 0]);
      }
      g.mat(K.rope, 0xe8dcc0, 0.8);
      g.tube(P, 0.0052, 5);
      g.mat(K.wood, 0xc23a22, 0.45);
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.4, 0.008, 0],
            [s * 0.275, 0.004, 0],
          ],
          0.0125,
          8,
        );
    },
  };
  /* where each of them is this moment: matrix from a point and the direction of its long axis */
  const _m = new THREE.Matrix4(),
    _x = new THREE.Vector3(),
    _y = new THREE.Vector3(),
    _z = new THREE.Vector3();
  function props(c, add) {
    const e = c.ex,
      q = e && X[e.k];
    if (!q || !q.prop || (e.f ?? 1) < 0.35) return;
    q.prop(c, e, (k, x, y, z, dx, dy, dz, spin) => {
      if (k === 'bar' || k === 'rope') {
        _x.set(dx, dy, dz).normalize();
        _z.set(0, 1, 0).cross(_x).normalize().negate();
        _y.crossVectors(_z, _x);
        if (spin !== undefined) {
          const f = _v1.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)),
            a = spin;
          /* 0: overhead, then down in front, half a turn: under the feet, and up behind */ _y.set(0, 1, 0)
            .multiplyScalar(-Math.cos(a))
            .addScaledVector(f, -Math.sin(a));
          _z.crossVectors(_x, _y).normalize();
          _y.crossVectors(_z, _x);
        }
      } else {
        _y.set(dx, dy, dz).normalize();
        _x.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw));
        _z.crossVectors(_x, _y).normalize();
        _x.crossVectors(_y, _z);
      }
      _m.makeBasis(_x, _y, _z).setPosition(x, y, z);
      add(k, _m);
    });
  }
  /* ---------- the body he earns: more shoulder, chest and arm, a firmer waist and thigh, a few per cent and no more. Joints stay where they are, only the flesh round the bones is scaled, so every grip still fits.
   Numbers from -1 to 1; 0 is the body from the first day. Only the player has one ---------- */
  const BUILD = { arm: 0, chest: 0, waist: 0, leg: 0 };
  let CUR = null;
  const _u = [0, 0, 0],
    _s = [0, 0, 0],
    _f = [0, 0, 0],
    unit = (o, a, b) => {
      let x = WP[b * 3] - WP[a * 3],
        y = WP[b * 3 + 1] - WP[a * 3 + 1],
        z = WP[b * 3 + 2] - WP[a * 3 + 2];
      const l = Math.hypot(x, y, z) || 1;
      o[0] = x / l;
      o[1] = y / l;
      o[2] = z / l;
      return o;
    };
  /* rows of bone i: thicker round axis u by k */ function thick(B, base, i, u, k) {
    const a = base + i * 12,
      p = i * 3;
    for (let c = 0; c < 4; c++) {
      let x = B[a + c],
        y = B[a + 4 + c],
        z = B[a + 8 + c];
      if (c === 3) {
        x -= WP[p];
        y -= WP[p + 1];
        z -= WP[p + 2];
      }
      const d = (x * u[0] + y * u[1] + z * u[2]) * (1 - k);
      x = x * k + d * u[0];
      y = y * k + d * u[1];
      z = z * k + d * u[2];
      if (c === 3) {
        x += WP[p];
        y += WP[p + 1];
        z += WP[p + 2];
      }
      B[a + c] = x;
      B[a + 4 + c] = y;
      B[a + 8 + c] = z;
    }
  }
  /* rows of bone i: wider along s by kx, deeper along f by kz */ function broad(B, base, i, s, kx, f, kz) {
    const a = base + i * 12,
      p = i * 3;
    for (let c = 0; c < 4; c++) {
      let x = B[a + c],
        y = B[a + 4 + c],
        z = B[a + 8 + c];
      if (c === 3) {
        x -= WP[p];
        y -= WP[p + 1];
        z -= WP[p + 2];
      }
      const d = (x * s[0] + y * s[1] + z * s[2]) * (kx - 1),
        e = (x * f[0] + y * f[1] + z * f[2]) * (kz - 1);
      x += d * s[0] + e * f[0];
      y += d * s[1] + e * f[1];
      z += d * s[2] + e * f[2];
      if (c === 3) {
        x += WP[p];
        y += WP[p + 1];
        z += WP[p + 2];
      }
      B[a + c] = x;
      B[a + 4 + c] = y;
      B[a + 8 + c] = z;
    }
  }
  function shape(B, base) {
    const b = BUILD;
    if (!(b.arm || b.chest || b.waist || b.leg)) return;
    for (const [a, l, h] of [
      [7, 8, 9],
      [11, 12, 13],
    ]) {
      thick(B, base, a, unit(_u, a, l), 1 + 0.21 * b.arm);
      thick(B, base, l, unit(_u, l, h), 1 + 0.13 * b.arm);
    }
    unit(_s, 11, 7);
    unit(_u, 1, 4);
    _f[0] = _s[1] * _u[2] - _s[2] * _u[1];
    _f[1] = _s[2] * _u[0] - _s[0] * _u[2];
    _f[2] = _s[0] * _u[1] - _s[1] * _u[0];
    broad(B, base, 3, _s, 1 + 0.105 * b.chest, _f, 1 + 0.14 * b.chest);
    broad(B, base, 2, _s, 1 + 0.06 * b.chest - 0.03 * b.waist, _f, 1 + 0.07 * b.chest - 0.045 * b.waist);
    for (const i of [6, 10]) broad(B, base, i, _s, 1 + 0.08 * b.chest, _f, 1 + 0.17 * b.chest);
    for (const i of [0, 1]) broad(B, base, i, _s, 1 - 0.06 * b.waist, _f, 1 - 0.09 * b.waist);
    for (const [a, l, h] of [
      [14, 15, 16],
      [18, 19, 20],
    ]) {
      thick(B, base, a, unit(_u, a, l), 1 + 0.075 * b.leg);
      thick(B, base, l, unit(_u, l, h), 1 + 0.07 * b.leg);
    }
  }
  {
    const dp = drawPerson;
    drawPerson = function (c, lod) {
      CUR = c;
      dp(c, lod);
      CUR = null;
    };
    const ro = rowOut;
    rowOut = function (B, base, n) {
      ro(B, base, n);
      if (CUR && CUR.o === HERO) shape(B, base);
    };
  }
  /* ---------- the skeleton asks here ---------- */
  {
    const bc = baseClip;
    baseClip = function (c) {
      return c.st === 'gym' ? CLP(X[c.ex.k].clip || 'idle1') : bc(c);
    };
    const p0 = procPre;
    procPre = function (c) {
      p0(c);
      if (c.st === 'gym') {
        const x = X[c.ex.k];
        KW = c.ex.f ?? 1;
        SC = x.abs ? 1 : (c.o.size || 1) / 0.985;
        ADJ[4] = ADJ[5] = null;
        if (x.fist) grip(c, x.fist * KW);
        for (let i = 0; i < 4; i++) _q0[i] = RQ[i];
        for (let i = 0; i < 3; i++) _r0[i] = RP[i];
        const s0 = ADJ.slice(0, 6);
        x.pre(c, c.ex);
        if (KW < 1)
          for (let i = 0; i < 6; i++) {
            const q = ADJ[i];
            if (q && q !== s0[i]) {
              const o = [0, 0, 0, 1];
              qnl(o, 0, [0, 0, 0, 1], 0, q, 0, KW);
              ADJ[i] = o;
            }
          }
        KW = SC = 1;
      }
    };
    const p1 = procPost;
    procPost = function (c) {
      p1(c);
      if (c.st === 'gym') {
        const x = X[c.ex.k];
        KW = c.ex.f ?? 1;
        SC = x.abs ? 1 : (c.o.size || 1) / 0.985;
        x.post(c, c.ex);
        KW = SC = 1;
      }
    };
    ONCPU.add('gym');
  }
  return { X, GEO, props, BUILD, shape, kf, hang, put, point, toe, fing, stand, grip, along, gripAt };
})();
