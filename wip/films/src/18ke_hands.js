/* ============================================================
   18ke  HANDS THAT REALLY HOLD: a photograph between the pad of the thumb and the side of the bent first finger, a pole in the closed hand.
          The hand is never turned without asking the forearm: the elbow swings until the wrist is straight, and only what is then still missing is left to the wrist.
          Lengths in metres on a skeleton of his size. The frame of a hand: f = the way of its long bones, r = towards the thumb, n = what the palm looks at. l = true for the left one
          GRASP.card(c, l, { P, N }, k)  a flat thing: P = the point between thumb and finger, N = what its picture looks at (world); GRASP.sheet(l) = where it lies then: { P, N }
          GRASP.pole(c, l, P, u, k)      closes round a pole through P with the direction u (upwards)
          GRASP.flat(c, l, P, n, k)      the flat of the fingers on a pane through P, n = the way into it
          GRASP.read(l) = degrees between forearm and hand; GRASP.last = what came out
   ============================================================ */
const GRASP = { last: {} };
{
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit = a => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
    off = (v, n) => plus(v, n, -dot(v, n)),
    RAD = Math.PI / 180;
  /* the hand's own directions in the frame of its joint, once per skeleton */
  const axes = l => {
    const k = l ? 'haL' : 'haR';
    if (SK[k]) return SK[k];
    const b = l ? 25 : 40,
      at = i => [SK.lt[(b + i) * 3], SK.lt[(b + i) * 3 + 1], SK.lt[(b + i) * 3 + 2]],
      f = unit(at(6)),
      a = at(3),
      z = at(12),
      r = unit(off([a[0] - z[0], a[1] - z[1], a[2] - z[2]], f));
    return (SK[k] = { f, r, n: l ? cross(f, r) : cross(r, f) });
  };
  /* [f, r, n] of the hand frame as a point or direction in the frame of its joint, and back */ const inJoint = (l, v) => {
      const A = axes(l);
      return [0, 1, 2].map(i => A.f[i] * v[0] + A.r[i] * v[1] + A.n[i] * v[2]);
    },
    inHand = (l, v) => {
      const A = axes(l);
      return [dot(v, A.f), dot(v, A.r), dot(v, A.n)];
    };
  const local = (h, v) => {
    const o = [0, 0, 0];
    qv(o, 0, [-WQ[h * 4], -WQ[h * 4 + 1], -WQ[h * 4 + 2], WQ[h * 4 + 3]], 0, v[0], v[1], v[2]);
    return o;
  };
  const world = (h, v) => {
      const o = [0, 0, 0];
      qv(o, 0, WQ, h * 4, v[0], v[1], v[2]);
      return o;
    },
    at = i => [WP[i * 3], WP[i * 3 + 1], WP[i * 3 + 2]],
    deg = (a, b) => Math.acos(clamp(dot(unit(a), unit(b)), -1, 1)) / RAD,
    dirP = (x, y, z) => {
      const o = [0, 0, 0];
      qv(o, 0, RQ, 0, x, y, z);
      return o;
    };
  GRASP.read = l => deg(plus(at(l ? 9 : 13), at(l ? 8 : 12), -1), world(l ? 9 : 13, axes(l).f));
  /* ---------- fingers: bends in degrees on top of the hand at rest: root, middle, end. The thumb: a turn of its root about f, r, n, then two bends towards its pad. Worked out once per skeleton ---------- */
  const kept = new Map(),
    fingers = (l, name) => {
      const key = SK.k + (l ? 'L' : 'R') + name;
      let G = kept.get(key);
      if (G) return G;
      G = new Float32Array(60);
      const S = SHAPE[name],
        b = l ? 25 : 40,
        n = axes(l).n,
        s = l ? 1 : -1,
        V = i => [SK.lt[i * 3], SK.lt[i * 3 + 1], SK.lt[i * 3 + 2]],
        Rq = i => [SK.rq[i * 4], SK.rq[i * 4 + 1], SK.rq[i * 4 + 2], SK.rq[i * 4 + 3]],
        by = (q, v) => {
          const o = [0, 0, 0];
          qv(o, 0, q, 0, v[0], v[1], v[2]);
          return o;
        },
        times = (a, b) => {
          const o = [0, 0, 0, 1];
          qm(o, 0, a, 0, b, 0);
          return o;
        },
        inv = q => [-q[0], -q[1], -q[2], q[3]];
      for (let fi = 0; fi < 5; fi++) {
        const B = S[fi],
          j = b + fi * 3;
        let W = [0, 0, 0, 1],
          ax = null; /* W = how the bone before stands at rest, seen from the hand */
        if (fi) ax = unit(cross(unit(by(Rq(j), V(j + 1))), n));
        else ax = unit(cross(unit(by(times(Rq(j), Rq(j + 1)), V(j + 2))), inJoint(l, [-0.33, -0.64, 0.69])));
        if (!l) ax = [-ax[0], -ax[1], -ax[2]];
        if (!l) ax = [-ax[0], -ax[1], -ax[2]];
        for (let i = 0; i < 3; i++) {
          let q = [0, 0, 0, 1];
          if (!fi && !i) {
            const v = inJoint(l, [B[0] * s, B[1] * s, B[2] * s]),
              a = Math.hypot(v[0], v[1], v[2]) || 1e-6;
            qAx(q, v[0] / a, v[1] / a, v[2] / a, a * RAD);
          } else {
            const x = by(inv(W), ax);
            qAx(q, x[0], x[1], x[2], (fi ? B[i] : B[i + 2]) * RAD);
          }
          const g = times(q, Rq(j + i));
          for (let e = 0; e < 4; e++) G[(fi * 3 + i) * 4 + e] = g[e];
          W = times(W, Rq(j + i));
        }
      }
      kept.set(key, G);
      return G;
    };
  const SHAPE = {
    /* thumb against the side of the first finger; the other three loosely below it, no two alike */ card: [
      [22, 25, 2, -3, 15],
      [52, 53, 24],
      [48, 46, 21],
      [49, 44, 20],
      [48, 40, 18],
    ],
    /* round a pole as thick as a thumb: each finger closed joint by joint until its skin lies on it (build/hands/wrap.js), the thumb from the other side */ pole: [
      [25, 23, 33, 16, 38],
      [34, 51, 27],
      [49, 51, 31],
      [46, 39, 24],
      [30, 32, 18],
    ],
    /* the flat of the fingers on a pane, the heel of the hand a little off it */ flat: [
      [-15, 10, 12, -6, -6],
      [-16, -6, -14],
      [-16, -14, -14],
      [-11, -16, -14],
      [-13, -16, -14],
    ],
  };
  /* where a flat thing lies in the hand: the point between pad and finger, and what its picture looks at */ const CARD = {
      at: [0.1, 0.0325, 0.04],
      n: unit([0, 0.985, -0.17]),
    },
    POLE = [0.082, 0, 0.039],
    FLAT = { at: [0.148, 0, 0.014], n: unit([Math.sin(24 * RAD), 0, Math.cos(24 * RAD)]) };
  /* round the back of a telephone */ const EAR = { at: [0.112, 0.004, 0.03], cu: [0.25, 0.42, 0.46, 0.5, 0.55] };
  const write = (c, l, G, k) => {
    if (!G || NBn !== NB) return;
    const F = l ? LFIN : RFIN;
    for (let i = 0; i < 15; i++) {
      const b = F[i];
      qnl(c.q, b * 4, c.q, b * 4, G, i * 4, k);
      fkBone(b, c.q);
    }
  };
  const len = i => Math.hypot(SK.lt[i * 3], SK.lt[i * 3 + 1], SK.lt[i * 3 + 2]) * RS;
  /* a wrist at W: where the elbow stands when it is swung by the angle a out of the hanging arm, positive = away from the body; e = its way from the line shoulder to wrist */
  const elbow = (l, S, W, a) => {
    const L1 = len(l ? 8 : 12),
      L2 = len(l ? 9 : 13),
      d = plus(W, S, -1),
      D = clamp(Math.hypot(d[0], d[1], d[2]), Math.abs(L1 - L2) + 0.02, (L1 + L2) * 0.997),
      u = unit(d),
      x = (L1 * L1 - L2 * L2 + D * D) / (2 * D),
      h = Math.sqrt(Math.max(0, L1 * L1 - x * x)),
      down = unit(off(dirP(0, -1, 0), u)),
      out = unit(off(off(dirP(l ? 1 : -1, 0, -0.15), u), down)),
      c = Math.cos(a),
      s = Math.sin(a),
      e = [down[0] * c + out[0] * s, down[1] * c + out[1] * s, down[2] * c + out[2] * s];
    return { E: plus(plus(S, u, x), e, h), e, far: Math.hypot(d[0], d[1], d[2]) - (L1 + L2) };
  };
  /* the point `spot` of the hand on P, its direction A on Aw (world). What is left free, the turn about Aw, follows the forearm. Elbow and hand share the strain: the elbow swings (first = wished swing in degrees), and A may tip by d degrees
     inside tips = [from, to, best, price]. The first time the whole range is searched; from then on (mem) both glide to where it is easier, a little in every picture, so that nothing jumps */
  const settle = (l, o) => {
    const S = at(l ? 7 : 11),
      m = l ? 1 : -1,
      sp = inJoint(l, o.spot),
      Aw = unit(o.Aw),
      f = axes(l).f,
      r = axes(l).r,
      T = o.tips || [0, 0, 0, 0],
      lo = o.lo ?? -5,
      hi = o.hi ?? 85;
    const from = (sw, tip, fore, n) => {
      const e1 = unit(inJoint(l, o.A(tip * RAD))),
        e2 = unit(off(f, e1)),
        e3 = cross(e1, e2),
        a = sw * RAD;
      let W, E, M;
      for (let j = 0; j < n; j++) {
        const E2 = unit(off(fore, Aw)),
          E3 = cross(Aw, E2);
        M = [0, 1, 2].map(r => [0, 1, 2].map(q => Aw[r] * e1[q] + E2[r] * e2[q] + E3[r] * e3[q]));
        W = [0, 1, 2].map(r => o.P[r] - (M[r][0] * sp[0] + M[r][1] * sp[1] + M[r][2] * sp[2]) * RS);
        E = elbow(l, S, W, a);
        fore = unit(plus([fore[0] * 0.3, fore[1] * 0.3, fore[2] * 0.3], unit(plus(W, E.E, -1)), 0.7));
      }
      const w = unit(plus(W, E.E, -1)),
        F = [0, 1, 2].map(r => dot(M[r], f)),
        bend = deg(w, F),
        rib = Math.max(0, 0.27 * RS - dot(plus(E.E, RP, -1), dirP(m, 0, 0))),
        roll = deg(
          off(
            [0, 1, 2].map(q => dot(M[q], r)),
            w,
          ),
          off(plus(S, E.E, -1), w),
        );
      return {
        cost:
          bend * bend * 0.004 +
          Math.max(0, bend - 18) * 0.5 +
          Math.max(0, roll - 55) * 0.05 +
          rib * 25 +
          Math.max(0, E.E[1] - S[1] + (o.high ?? 0.06)) * 12 +
          Math.max(0, E.far) * 90 +
          (o.wall ? Math.max(0, dot(E.E, o.wall) - o.wall[3]) * 80 : 0) +
          Math.abs(sw - (o.first ?? 30)) * 0.012 +
          T[3] * (tip - T[2]) * (tip - T[2]),
        M,
        W,
        w,
        e: E.e,
        bend,
        roll,
        swing: sw,
        tip,
        far: E.far,
      };
    };
    const G = o.mem,
      old = G && G.swing !== undefined && FN - G.n < 9;
    let best = null;
    if (old) {
      const tips = T[1] > T[0] && (G.turn = !G.turn),
        h = tips ? 2 : 3,
        x = tips ? G.tip : G.swing,
        a = tips ? T[0] : lo,
        b = tips ? T[1] : hi,
        y = clamp(x, a + h, b - h),
        go = v => (tips ? from(G.swing, v, G.w, 2) : from(v, G.tip, G.w, 2)),
        c0 = go(y - h).cost,
        c1 = go(y).cost,
        c2 = go(y + h).cost,
        g = (c2 - c0) / (2 * h),
        H = (c2 - 2 * c1 + c0) / (h * h),
        d = clamp((H > 1e-5 ? -g / H : -Math.sign(g) * 9) * 0.3, -1.4, 1.4),
        v = clamp(y + (Math.abs(d) < 0.02 ? 0 : d), a, b);
      best = tips
        ? from(G.swing, y === x ? v : clamp(v, x - 1.4, x + 1.4), G.w, 3)
        : from(y === x ? v : clamp(v, x - 1.4, x + 1.4), G.tip, G.w, 3);
    } else
      for (let q = 0; q <= 4; q++) {
        const tip = lerp(T[0], T[1], q / 4);
        if (q && T[1] <= T[0]) break;
        for (let i = 0; i <= 12; i++) {
          const t = from(lerp(lo, hi, i / 12), tip, o.fore || dirP(-0.5 * m, 0.3, 0.7), 6);
          if (!best || t.cost < best.cost) best = t;
        }
      }
    best.q = [0, 0, 0, 1];
    qFromM(best.q, 0, best.M.flat());
    if (G) {
      G.swing = best.swing;
      G.tip = best.tip;
      G.w = best.w;
      G.n = FN;
    }
    return best;
  };
  const place = (c, l, b, G, k) => {
    const o = [0, 0, 0],
      h = l ? 9 : 13;
    qv(o, 0, [-RQ[0], -RQ[1], -RQ[2], RQ[3]], 0, b.e[0], b.e[1], b.e[2]);
    reach(c, l ? 'L' : 'R', b.W[0], b.W[1], b.W[2], o[0], o[1], o[2], k, true);
    /* a forearm turns along its whole length, not at the wrist alone: half of what the hand is turned about it goes to the forearm */ const g =
        (h - 1) * 4,
      a = unit([SK.lt[h * 3], SK.lt[h * 3 + 1], SK.lt[h * 3 + 2]]),
      d = [0, 0, 0, 1],
      t = [0, 0, 0, 1];
    qm(t, 0, [-WQ[g], -WQ[g + 1], -WQ[g + 2], WQ[g + 3]], 0, b.q, 0);
    qm(d, 0, t, 0, [-SK.rq[h * 4], -SK.rq[h * 4 + 1], -SK.rq[h * 4 + 2], SK.rq[h * 4 + 3]], 0);
    let w = 2 * Math.atan2(d[0] * a[0] + d[1] * a[1] + d[2] * a[2], d[3]);
    if (w > Math.PI) w -= 2 * Math.PI;
    else if (w < -Math.PI) w += 2 * Math.PI;
    b.twist = w / RAD;
    qAx(d, a[0], a[1], a[2], w * 0.5 * k);
    qm(t, 0, WQ, g, d, 0);
    for (let i = 0; i < 4; i++) WQ[g + i] = t[i];
    qnl(WQ, h * 4, WQ, h * 4, b.q, 0, k);
    write(c, l, G, k);
  };
  GRASP.card = function (c, l, T, k = 1, mem) {
    if (k < 0.01) return null;
    const b = settle(l, {
      P: T.P,
      spot: CARD.at,
      A: d => [-Math.sin(d), CARD.n[1] * Math.cos(d), CARD.n[2]],
      tips: [0, 26, 0, 0.006],
      Aw: T.N,
      first: T.first ?? 32,
      high: T.high,
      fore: T.fore,
      mem,
    });
    place(c, l, b, fingers(l, 'card'), k);
    GRASP.last[l ? 'L' : 'R'] = b;
    return b;
  };
  /* the sheet between his fingers as they stand now */ GRASP.sheet = l => {
    const h = l ? 9 : 13;
    return { P: plus(at(h), world(h, inJoint(l, CARD.at)), RS), N: world(h, inJoint(l, CARD.n)), F: world(h, axes(l).f) };
  };
  GRASP.pole = function (c, l, P, u, k = 1, mem, o) {
    if (k < 0.01) return null;
    const b = settle(
      l,
      Object.assign(
        {
          P,
          spot: POLE,
          A: d => [Math.sin(d), Math.cos(d), 0],
          tips: [6, 23, 14, 0.002],
          Aw: u,
          first: 40,
          lo: -20,
          hi: 110,
          high: -0.05,
          fore: dirP(l ? 0.6 : -0.6, 0.3, -0.1),
          mem,
        },
        o,
      ),
    );
    place(c, l, b, fingers(l, 'pole'), k);
    GRASP.last[l ? 'L' : 'R'] = b;
    return b;
  };
  /* the fingers lie flat on something smooth: P = a point of it, n = the way into it. They point where the forearm brings them */ GRASP.flat =
    function (c, l, P, n, k = 1, mem) {
      if (k < 0.01) return null;
      const m = l ? 1 : -1,
        b = settle(l, {
          P,
          spot: FLAT.at,
          A: () => FLAT.n,
          Aw: n,
          first: 20,
          lo: -30,
          hi: 80,
          high: 0.12,
          fore: dirP(-0.6 * m, 0.5, 0.4),
          mem,
        });
      place(c, l, b, fingers(l, 'flat'), k);
      GRASP.last[l ? 'L' : 'R'] = b;
      return b;
    };
  /* any other pose of 18kc: a point of the hand on P, one direction of it (A in the hand frame) on Aw, the fingers as that pose has them (cu) */ GRASP.to =
    function (c, l, o, k, cu) {
      if (k < 0.01) return null;
      if (!GRIPR) makeFists();
      const b = settle(l, o),
        h = l ? 9 : 13;
      place(c, l, b, null, k);
      setHand(c, l, b.q, k, cu);
      void h;
      GRASP.last[l ? 'L' : 'R'] = b;
      return b;
    };

  /* ---------- the poses of 18kc that hold something flat or thin, with these hands ---------- */
  const C = CINE.pose,
    mirr = l => (l ? 1 : -1),
    sits = c => c.st === 'sit' || c.st === 'drive',
    memo = (a, l, n) => {
      if (!a) return undefined;
      const M = a.hm || (a.hm = {}),
        k = n + (l ? 'L' : 'R');
      return M[k] || (M[k] = {});
    },
    mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
    eyes = () => headPt(0, 0.045, 0.095).slice();
  /* half the width and height of the print, and how far thumb and finger reach in from its side and its lower edge */ const PRINT = {
    w: 0.05,
    h: 0.0635,
    in: 0.023,
    up: 0.021,
  };
  /* a photograph a forearm's length before his eyes, turned to them, held by the lower corner. The head goes down to it, not the hand up to the head */
  C.print = {
    pre: (c, k) => {
      adj(4, 1, 0, 0, 0.06 * k);
      adj(5, 1, 0, 0, 0.12 * k);
    },
    post: (c, k, q, a) => {
      const l = q.side === 'L',
        m = mirr(l),
        e = eyes(),
        t = a ? a.t : 0,
        /* its place hangs on the chest, not on the head: else the two would push each other down */ d = unit(
          plus(plus(onBody(3, 0, 1.632, 0.103), dirP(0.1 * m, -0.64 + 0.01 * Math.sin(t * 1.7), 0.76), 0.35 * RS), e, -1),
        ),
        M = plus(e, d, 0.35 * RS),
        N = unit(plus(e, M, -1)),
        U0 = unit(off(dirP(0, 1, 0), N)),
        L = unit(cross(N, U0)),
        z = 9 * m * RAD,
        U = unit(plus([U0[0] * Math.cos(z), U0[1] * Math.cos(z), U0[2] * Math.cos(z)], L, Math.sin(z))),
        W = unit(cross(N, U));
      GRASP.card(c, l, { P: plus(plus(M, U, -(PRINT.h - PRINT.up)), W, m * (PRINT.w - PRINT.in)), N }, k, memo(a, l, 'print'));
      if (a) {
        a.sheetU = U;
        a.sheetJ = local(l ? 9 : 13, U);
      }
    },
  };
  /* he slips it under the open side of the shirt: the hand comes to the middle of the chest, the picture towards the body, goes to the side with it while the cloth gives way, lets go (1.15 s) and comes back empty.
     The picture keeps its place in the hand. What is under the cloth is not drawn: ARR.slit (18kd) = the edge of the cloth as a plane */
  C.breast = {
    d: 1.9,
    in: 0.5,
    out: 0.6,
    pre: (c, k) => {
      adj(5, 1, 0, 0, 0.16 * k);
      adj(5, 0, 1, 0, 0.08 * k);
    },
    post: (c, k, q, a) => {
      const l = q.side === 'L',
        m = mirr(l),
        t = (q.t / q.d) * 1.9,
        w = smooth(0.1, 0.58, t),
        v = smooth(0.56, 1.1, t),
        z = smooth(1.16, 1.8, t);
      GRASP.card(
        c,
        l,
        {
          P: onBody(
            3,
            (lerp(lerp(0.058, 0.05, w), -0.052, v) + 0.075 * z) * m,
            lerp(1.352, 1.3, w) - 0.012 * v - 0.03 * z,
            lerp(0.29, 0.16, w) - 0.014 * v + 0.05 * z,
          ),
          N: dirOn(3, lerp(0.1, 0.26, w) * m, lerp(0.3, -0.02, w), -0.96),
          first: 38,
        },
        k,
        memo(a, l, 'breast'),
      );
      if (a && a.sheetJ && k > 0.01) {
        a.sheetU = unit(world(l ? 9 : 13, a.sheetJ));
        if (t > 0.4) {
          const n = dirOn(3, -0.992 * m, -0.124, 0),
            E = onBody(3, -0.044 * m, 1.3, 0.13);
          a.slit = [n[0], n[1], n[2], -dot(n, E), FN];
        }
      }
      /* the loose front of the shirt (13cc) gives way to the hand */ if (typeof looseOf === 'function' && c.ls) {
        const e = smooth(0.4, 0.85, t) - smooth(1.25, 1.75, t),
          o = dirOn(3, -0.25 * m, 0, 1),
          V = c.ls.v,
          i = l ? 3 : 0;
        for (let j = 0; j < 3; j++) V[i + j] += o[j] * 7.5 * e * k * Math.min(FDT, 0.05);
      }
    },
  };
  /* a telephone or a paper that is read: the palm behind it, tipped to the eyes, the fingers across its back as the forearm brings them */
  C.read = {
    pre: (c, k) => {
      adj(5, 1, 0, 0, 0.14 * k);
      adj(4, 1, 0, 0, 0.06 * k);
    },
    post: (c, k, q, a) => {
      const l = q.side === 'L',
        m = mirr(l),
        s = sits(c) ? 1 : 0,
        N = unit(dirP(-0.08 * m, 0.42 + 0.14 * s, -0.88)),
        M = plus(eyes(), unit(dirP(0.13 * m, -0.62, 0.76)), 0.36 * RS),
        U = unit(off(dirP(0, 1, 0), N));
      if (!GRIPR) makeFists();
      const h = inHand(l, hollow(l));
      GRASP.to(
        c,
        l,
        {
          P: plus(plus(M, U, -0.03 * RS), N, -0.018 * RS),
          spot: h,
          A: d => [-Math.sin(d), 0.4 * Math.sin(d), Math.cos(d)],
          tips: [8, 26, 14, 0.003],
          Aw: N,
          first: 26,
          lo: 0,
          hi: 70,
          mem: memo(a, l, 'read'),
        },
        k,
        [a && a.thumb !== undefined ? a.thumb : 0.3, 0.3, 0.34, 0.38, 0.44],
      );
    },
  };
  /* a telephone at the ear: its place belongs to the head (CINE.PH), the hand lies round its back the way the forearm comes, the fingertips nearer to the head than the wrist.
     a.wall() = [x, y, z, d] in the world: the elbow stays on this side of it (the wall of a coach, a door) */
  {
    const old = C.ear,
      PH = CINE.PH;
    C.ear = {
      pre: old.pre,
      post: (c, k, q, a) => {
        const u = headVec(...PH.u),
          n = headVec(1, 0, 0),
          h = a && a.hero ? 0.01 : 0.032,
          p = headPt(...PH.c).map((v, i) => v - (u[i] * h + n[i] * 0.006) * RS);
        GRASP.to(
          c,
          false,
          {
            P: p,
            spot: EAR.at,
            A: d => [Math.sin(d), 0, Math.cos(d)],
            tips: [0, 42, 24, 0.002],
            Aw: n,
            first: 30,
            lo: -70,
            hi: 90,
            high: -0.04,
            wall: a && a.wall ? a.wall() : null,
            mem: memo(a, false, 'ear'),
          },
          k,
          EAR.cu,
        );
      },
    };
  }
  /* a thing goes from hand to hand: thumbs on top, each hand comes along its own forearm */
  {
    const old = C.meet;
    C.meet = Object.assign({}, old, {
      post: (c, k, q, a) => {
        const l = q.side === 'L',
          P = q.P(),
          dx = P[0] - RP[0],
          dz = P[2] - RP[2],
          d = Math.hypot(dx, dz) || 1;
        if (!GRIPR) makeFists();
        const h = inHand(l, hollow(l)),
          b = q.back ?? 0.075;
        q.wk = k;
        GRASP.to(
          c,
          l,
          {
            P: [P[0], P[1] - 0.01, P[2]],
            spot: [h[0] + b, h[1], h[2]],
            A: d => [Math.sin(d), Math.cos(d), 0],
            tips: [-14, 24, 0, 0.003],
            Aw: [0, 1, 0],
            first: 24,
            lo: 0,
            hi: 60,
            fore: unit([dx / d, 0.35, dz / d]),
            mem: memo(a, l, 'meet'),
          },
          k,
          q.cu || [0.55, 0.24, 0.28, 0.36, 0.44],
        );
      },
    });
  }
  /* a touch with rail: 1 is a hand closed round a pole through P, upright unless u says otherwise; with flat: 1 the fingers lie on what the palm looks at (n) */
  {
    const old = C.touch;
    C.touch = Object.assign({}, old, {
      post: (c, k, q, a) => {
        if (q.flat) return GRASP.flat(c, q.side === 'L', q.P(), q.n(), k, memo(a, q.side === 'L', 'flat'));
        if (!q.rail) return old.post(c, k, q, a);
        GRASP.pole(c, q.side === 'L', q.P(), q.u ? q.u() : [0, 1, 0], k, memo(a, q.side === 'L', 'rail'));
      },
    });
  }

  /* the photograph lies where thumb and finger really are, whatever moves the hand */
  {
    const f = placeProp,
      X = new V3(),
      Y = new V3(),
      Z = new V3(),
      M = new M4(),
      q = new THREE.Quaternion();
    placeProp = function (a, s, h, c) {
      if (h.k !== 'photo' || h.pose !== 'print' || NBn !== NB || !a.sheetU) return f(a, s, h, c);
      if (typeof ARR !== 'undefined' && ARR.slit) {
        const e = a.slit && FN - a.slit[4] < 2 ? a.slit : [0, 0, 0, -1];
        ARR.slit.value.set(e[0], e[1], e[2], e[3]);
      }
      const l = s === 'L',
        m = mirr(l),
        S = GRASP.sheet(l),
        n = unit(S.N),
        u = unit(off(a.sheetU, n)),
        w = unit(cross(n, u)),
        p = plus(plus(plus(S.P, u, PRINT.h - PRINT.up), w, -m * (PRINT.w - PRINT.in)), n, 0.0008);
      X.set(-w[0], -w[1], -w[2]);
      Y.set(u[0], u[1], u[2]);
      Z.set(n[0], n[1], n[2]);
      M.makeBasis(X, Y, Z);
      q.setFromRotationMatrix(M);
      (a.pr || (a.pr = {})).photo = STAGE.F ? STAGE.inn(p) : p;
      a.prL = !!STAGE.F;
      CINE.show('photo', p[0], p[1], p[2], q);
    };
  }
}
