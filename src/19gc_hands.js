/* ============================================================
   19gc  HANDS. The weapon points at what is under the sight, and both hands follow it: the right one sits on the grip, the left one goes where the
         work is (fore grip, magazine, bag, tail feathers, crank). Everything is read off the machine's clock (19gb), for you and for the crews alike.
         What is not in the hand hangs on the belt or on the back
         c.arm = the machine of anybody but you; c.armK 0..1 weapon up, c.armP pitch, c.armY yaw he aims along
   ============================================================ */
const { aimTo, rollHand, closeHand, gripAt, HANDY } = (() => {
  /* turn a fist about its forearm until the line from little finger to forefinger runs along a given direction; half of the turn goes into the forearm so the wrist does not wring */
  const nrm = v => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    },
    crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    along = (P, a, d) => [P[0] + a[0] * d, P[1] + a[1] * d, P[2] + a[2] * d],
    axes = armAxes;
  /* z along Z, y as near to up as possible, x to the left */ const frame3 = (Z, up) => {
    Z = nrm(Z);
    const k = Z[0] * up[0] + Z[1] * up[1] + Z[2] * up[2],
      Y = nrm([up[0] - Z[0] * k, up[1] - Z[1] * k, up[2] - Z[2] * k]);
    return [crs(Y, Z), Y, Z];
  };
  const inn = (A, P, q) => [
    P[0] + A[0][0] * q[0] + A[1][0] * q[1] + A[2][0] * q[2],
    P[1] + A[0][1] * q[0] + A[1][1] * q[1] + A[2][1] * q[2],
    P[2] + A[0][2] * q[0] + A[1][2] * q[1] + A[2][2] * q[2],
  ];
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
  /* the clips only know a loose hand. A closed fist is worked out once from the skeleton: each finger bends about the line of the knuckles, towards the side the thumb is on; the left hand is the mirror of the right */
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
  /* close a hand by t (0 loose, 1 fist) before the skeleton is solved, and where the middle of the closed hand is afterwards */
  const closeHand = (c, left, t) => {
    const F_ = left ? FIST.L : FIST.R,
      G = CLP('umb').g;
    if (!F_) return;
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
  /* somebody drawn from afar has no finger bones: then a hand's breadth beyond the wrist */
  const gripAt = left => {
    const w = left ? 9 : 13,
      k = left ? 31 : 46,
      o = [0, 0, 0];
    if (NBn < NB) {
      const f = w - 1,
        l = Math.hypot(WP[w * 3] - WP[f * 3], WP[w * 3 + 1] - WP[f * 3 + 1], WP[w * 3 + 2] - WP[f * 3 + 2]) || 1;
      for (let i = 0; i < 3; i++) o[i] = WP[w * 3 + i] + ((WP[w * 3 + i] - WP[f * 3 + i]) / l) * 0.085;
      return o;
    }
    for (let i = 0; i < 3; i++) o[i] = (WP[k * 3 + i] * 1.75 + WP[k * 3 + 3 + i] + WP[k * 3 + 6 + i] + WP[w * 3 + i] * 0.25) / 4;
    return o;
  };
  /* every number is in his own space, measured from the way he aims rather than the way his hips go */
  const aimTo = (c, l, x, y, z, px, py, pz, w = 1) => {
      const a = -(c.dyaw || 0),
        C = Math.cos(a),
        S = Math.sin(a);
      reach(c, l, x * C + z * S, y, z * C - x * S, px * C + pz * S, py, pz * C - px * S, w);
    },
    tilt_ = (y, z, p, y0 = 1.46) => [y0 + (y - y0) * Math.cos(p) + z * Math.sin(p), z * Math.cos(p) - (y - y0) * Math.sin(p)];
  /* the palm shall be at a point of the world: the wrist goes a little short of it, along the forearm */
  function palmTo(c, left, P, px, py, pz, w) {
    if (w < 0.02) return;
    const l = left ? 'L' : 'R',
      s = left ? 7 : 11,
      a = -(c.dyaw || 0),
      C = Math.cos(a),
      S = Math.sin(a),
      sx = WP[s * 3],
      sy = WP[s * 3 + 1],
      sz = WP[s * 3 + 2];
    let q = nrm([P[0] - sx, P[1] - sy, P[2] - sz]);
    for (let i = 0; i < 2; i++) {
      reach(c, l, P[0] - q[0] * 0.078, P[1] - q[1] * 0.078, P[2] - q[2] * 0.078, px * C + pz * S, py, pz * C - px * S, w, true);
      const f = left ? 8 : 12,
        h = f + 1;
      q = nrm([WP[h * 3] - WP[f * 3], WP[h * 3 + 1] - WP[f * 3 + 1], WP[h * 3 + 2] - WP[f * 3 + 2]]);
      if (w < 0.99) break;
    }
  }
  /* ---------- stances: feet and hips. The arms are left to the code below ---------- */
  {
    const B = Object.assign({}, GUARD, FREE, { wL: 0, wR: 0, hk: 0, hp: 0, hy: 0, gl: 0, gr: 0, ry: 0, tw: 0 }),
      S = mkMove(
        [
          [
            0,
            {
              dip: -0.04,
              bd: 0.045,
              l: [0.115, 0.102, 0.19],
              r: [-0.15, 0.102, -0.15],
              la: 0.1,
              ra: -0.62,
              lp: [0.12, 0, 1],
              rp: [-0.45, 0, 1],
            },
          ],
        ],
        { base: B },
      ),
      K = mkMove(
        [
          [
            0,
            {
              dip: -0.475,
              bd: 0.06,
              l: [0.135, 0.102, 0.275],
              r: [-0.125, 0.1, -0.375],
              la: 0.06,
              ra: -0.1,
              rf: 1.25,
              lp: [0.12, 0.2, 1],
              rp: [-0.1, -0.5, 1],
            },
          ],
        ],
        { base: B },
      );
    POSES.gunstand = {
      feet: 2,
      bl: 0.16,
      rel: 0.2,
      clip: 'idle1',
      v(c, b, V) {
        moveAt(S, 0, V);
        V[PN.dip] -= 0.004 * (1 + Math.sin((c.t + c.id) * 1.9));
      },
    };
    POSES.gunkneel = {
      feet: 2,
      bl: 0.22,
      rel: 0.24,
      clip: 'idle1',
      v(c, b, V) {
        moveAt(K, 0, V);
        V[PN.dip] -= 0.004 * (1 + Math.sin((c.t + c.id) * 1.9));
      },
    };
  }
  /* ---------- where things sit. R: right palm while aiming and while carrying, d: how it points while carried [to the left, upwards], in the frame of the chest ---------- */
  const SIT = {
    popat: { R: [-0.05, 1.485, 0.485], two: [0.03, -0.03, 0.012] },
    dabba: {
      R: [-0.135, 1.365, 0.235],
      low: [-0.175, 1.03, 0.235],
      d: [0.62, -0.42],
      run: [-0.15, 1.12, 0.205],
      dr: [1.02, 0.1],
      roll: 0.1,
    },
    dhappa: {
      R: [-0.165, 1.235, 0.225],
      low: [-0.19, 1.01, 0.215],
      d: [0.55, -0.34],
      run: [-0.165, 1.08, 0.2],
      dr: [0.98, 0.12],
      roll: 0.06,
    },
  };
  /* reaching for belt, back and bag: right palm (left for the gulel), elbow */
  const SEAT = {
      belt: [
        [-0.225, 1.0, 0.04],
        [-0.7, 0.1, -1],
      ],
      beltL: [
        [0.215, 1.01, -0.06],
        [0.8, 0.1, -1],
      ],
      back: [
        [-0.165, 1.56, -0.135],
        [-1, 0.5, 0.1],
      ],
      bag: [
        [0.105, 0.985, 0.175],
        [-0.8, -0.4, 0.2],
      ],
    },
    seatFor = k => (k === 'gulel' ? 'beltL' : k === 'popat' ? 'belt' : k === 'dabba' || k === 'dhappa' ? 'back' : 'bag');
  const TIGHT = { gulel: 0.55, rocket: 0.62, ladi: 0.95, sutli: 0.55, dhuaan: 0.2, balloon: 0.25, gulal: 0.5 };
  /* what the hands are to do for this person now. me: the player */
  const ME_ = { g: null, k: 0, p: 0, y: 0, draw: 0, kick: 0, me: true, run: 0 };
  function handsOf(c) {
    if (c === PL.person) {
      const g = MYG;
      if (!g.gun && g.st === 'Idle') return null;
      ME_.g = g;
      ME_.k = AIM.k;
      ME_.draw = AIM.draw;
      ME_.run = smooth(3.9, 5.2, PL.sp);
      /* from his shoulder to the point under the sight, not simply where the camera looks: at three steps that is a different thing */ let y =
          CAM.yaw,
        p = CAM.pitch;
      if (AIM.k > 0.02 && AIM.hit !== null) {
        const sx = c.x,
          sy = c.y + (PL.low ? 1.02 : 1.44),
          sz = c.z,
          dx = AIM.pt[0] - sx,
          dz = AIM.pt[2] - sz,
          d = hyp(dx, dz);
        if (d > 0.9) {
          const a = wrapA(Math.atan2(dx, dz) - y),
            e = Math.atan2(AIM.pt[1] - sy, d);
          y += clamp(a, -0.5, 0.5);
          p = clamp(e, -1.1, 0.8);
        }
      }
      ME_.y = dampA(ME_.y, y, 30, FDT);
      ME_.p = damp(ME_.p, p, 30, FDT);
      return ME_;
    }
    const g = c.arm;
    if (!g || !g.gun || c.st === 'down' || c.st === 'floor') return null;
    const H = g.H || (g.H = { g, k: 0, p: 0, y: 0, draw: 0, me: false, run: 0 });
    H.k = c.armK || 0;
    H.p = c.armP || 0;
    H.y = c.armY ?? c.yaw;
    H.draw = c.armD || 0;
    H.run = smooth(3.9, 5.2, c.sp || 0);
    return H;
  }
  /* poses in which the hands belong to something else */ const OWN = new Set([
      'down',
      'floor',
      'roll',
      'vault',
      'scale',
      'dangle',
      'hop',
      'swim',
      'grip',
      'gripd',
      'yield',
      'drink',
      'landhard',
      'surf',
      'handsup',
      'hold',
      'netup',
      'guard',
      'photo',
    ]),
    HOLSTERED = new Set([
      'moving',
      'car',
      'grip',
      'ride',
      'parachute',
      'shop',
      'phone',
      'talk',
      'film',
      'drink',
      'water',
      'blow of his own',
    ]);
  const away = H => H.g.st === 'Interrupted' && HOLSTERED.has(H.g.why);
  /* 0 at both ends of a reload, 1 while the hands are busy */ const busyU = (u, a = 0.12, b = 0.86) =>
    smooth(0, a, u) * (1 - smooth(b, 1, u));
  /* a way through points at given moments: [[u, P], ...] */ function way(u, L) {
    let i = 1;
    while (i < L.length - 1 && L[i][0] < u) i++;
    const [a, P] = L[i - 1],
      [b, Q] = L[i],
      k = smooth(a, b, u);
    return [0, 1, 2].map(j => lerp(P[j], Q[j], k));
  }
  {
    const pr = procPre;
    procPre = function (c) {
      if (c === PL.person && !FIST.R && HUM.ready) makeFist();
      pr(c);
      const H = handsOf(c);
      c.hd_ = H;
      if (!H || OWN.has(c.st) || away(H)) {
        c.hd_ = OWN.has(c.st) || (H && away(H)) ? null : H;
        return;
      }
      const g = H.g,
        w = g.gun,
        k = H.k;
      if (!w) return;
      if (w === 'gulel') {
        closeHand(c, true, 0.96);
        if (k > 0.2) closeHand(c, false, 0.55);
      } else if (SIT[w]) {
        closeHand(c, false, g.held ? 0.8 : 0.35);
        const u = g.u,
          busy = g.st === 'Reloading';
        if (w === 'popat') {
          if (busy) closeHand(c, true, u < 0.1 || (u > 0.35 && u < 0.41) ? 0.2 : 0.72);
          else if (k > 0.3) closeHand(c, true, 0.66);
        } else closeHand(c, true, busy ? (u > 0.22 && u < 0.34 ? 0.3 : 0.62) : 0.74);
      } else {
        closeHand(c, false, TIGHT[w]);
        if (w === 'rocket' && k > 0.2) closeHand(c, true, 0.45);
      }
      if (k > 0.01) {
        const d = -(c.dyaw || 0) + wrapA(H.y - c.yaw),
          lob = ARMS[w].lob,
          thr = lob && g.st === 'Firing',
          a =
            w === 'gulel'
              ? -0.62
              : lob
                ? thr
                  ? lerp(-0.75, 0.55, smooth(0.02, 0.24, g.t))
                  : -0.75
                : w === 'popat'
                  ? -0.1
                  : w === 'rocket'
                    ? 0.12
                    : -0.42;
        twist((d + a) * k);
        adj(4, 0, 1, 0, -a * k * 0.42);
        adj(5, 0, 1, 0, -a * k * 0.5);
        bendF(
          (-H.p * 0.35 - (w === 'rocket' ? 0.05 : ARMS[w].kick ? ARMS[w].kick[0] * 1.6 : 0) * (g.kick || 0)) * k +
            (g.st === 'Reloading' ? 0.07 * busyU(g.u) : 0),
        );
        if (SIT[w] && w !== 'popat') {
          adj(4, 0, 0, 1, -0.1 * k);
          adj(5, 1, 0, 0, 0.05 * k);
        }
      } else if (SIT[w] && SIT[w].low && g.held) twist(-0.06);
    };
    const putHold = (H, k, P, A) => {
      const m = new M4(),
        e = m.elements;
      for (let i = 0; i < 3; i++) {
        e[i] = A[0][i];
        e[4 + i] = A[1][i];
        e[8 + i] = A[2][i];
        e[12 + i] = P[i];
      }
      if (H.me) WPN.hold.push([k, m]);
      else OTHER.push([k, m]);
    };
    const OTHER = [];
    HOOK.draw.push(function ARMDRAW2() {
      for (const [k, m] of OTHER) armGear(k, m);
      OTHER.length = 0;
    });
    const po = procPost;
    procPost = function (c) {
      po(c);
      const me = c === PL.person;
      if (me) WPN.hold.length = 0;
      const H = c.hd_;
      if (me && !(typeof CINE !== 'undefined' && CINE.on)) worn(c, H);
      if (!H) return;
      if (!me && hyp(c.x - camera.position.x, c.z - camera.position.z) > 55) return;
      const g = H.g,
        w = g.gun;
      if (!w) return;
      const yw = c.yaw,
        k = H.k,
        p = clamp(H.p, -1, 0.75) * k,
        y = yw + wrapA(H.y - yw) * k,
        cp = Math.cos(p),
        sp = Math.sin(p),
        sy = Math.sin(y),
        cy = Math.cos(y);
      /* the frame he aims along, and a point given in it (turned about the shoulder) brought into the world */ const F = [
          sy * cp,
          sp,
          cy * cp,
        ],
        U = [-sy * sp, cp, -cy * sp],
        Lf = [cy, 0, -sy],
        s = c.o.size || 1,
        sink = (WP[4 * 3 + 1] - c.y) / s - 1.475,
        S0 = [c.x, c.y + 1.46 * s + Math.min(0.04, sink) * s, c.z],
        at = q => {
          const x = q[0] * s,
            yy = (q[1] - 1.46) * s,
            z = q[2] * s;
          return [S0[0] + Lf[0] * x + U[0] * yy + F[0] * z, S0[1] + U[1] * yy + F[1] * z, S0[2] + Lf[2] * x + U[2] * yy + F[2] * z];
        };
      /* the same without the pitch, in the frame of his body, for belt and bag */ const by = [Math.sin(yw), Math.cos(yw)],
        body = q => [c.x + (by[1] * q[0] + by[0] * q[2]) * s, c.y + (q[1] + sink * 0.9) * s, c.z + (-by[0] * q[0] + by[1] * q[2]) * s];
      H.at = at;
      H.body = body;
      H.F = F;
      H.U = U;
      H.L = Lf;
      /* drawing and putting away: q = 1 at the belt, 0 in the usual place */ let q = 0,
        qw = 0;
      if (g.st === 'Equipping') {
        q = 1 - smooth(0.4, 1, g.u);
        qw = smooth(0, 0.36, g.u);
      } else if (g.st === 'Unequipping') {
        q = smooth(0, 0.6, g.u);
        qw = 1 - smooth(0.64, 1, g.u);
      }
      H.mzT = GAME.t;
      if (w === 'gulel') return sling(c, H, q, qw);
      if (w === 'rocket') return arrow(c, H, q, qw);
      if (SIT[w]) return w === 'popat' ? pistol(c, H, q, qw) : longOne(c, H, q, qw);
      thrown(c, H, q, qw);
    };
    /* ---------- Popat: both hands in front of the face; carried in the hanging hand ---------- */
    function pistol(c, H, q, qw) {
      const g = H.g,
        k = H.k,
        T = SIT.popat,
        u = g.u,
        ld = g.st === 'Reloading' ? busyU(u) : 0,
        kk = g.kick,
        seat = H.body(SEAT.belt[0]),
        base = H.at([T.R[0], T.R[1] + 0.012 * kk, T.R[2] - 0.05 * kk]),
        near = ld ? H.at([-0.055, 1.36, 0.325]) : base;
      const kn = c.st === 'gunkneel' ? 1 : 0 /* on one knee he keeps it ready before his chest */,
        rest = H.body(kn ? [-0.1, 1.16, 0.33] : [-0.235, 0.9, 0.1]);
      let P = [0, 1, 2].map(i => lerp(lerp(rest[i], base[i], Math.max(k, ld)), near[i], ld)),
        w = Math.max(k, ld, kn * 0.95);
      /* from the belt he comes straight to where he needs it: before his eyes, or beside his leg */ if (q || qw) {
        P = [0, 1, 2].map(i => lerp(P[i], seat[i], q));
        w = Math.max(w * (1 - q), (g.st === 'Equipping' && g.u < 0.4) || (g.st === 'Unequipping' && g.u > 0.6) ? qw : smooth(0, 0.55, q));
      }
      palmTo(c, false, P, lerp(-0.55, -0.7, q), lerp(-1, 0.1, q), lerp(-0.15, -1, q), w);
      /* how it lies in the hand: on the sight, or along the hanging forearm */ const f = nrm([
          WP[39] - WP[36],
          WP[40] - WP[37],
          WP[41] - WP[38],
        ]),
        B = [Math.sin(c.yaw), 0, Math.cos(c.yaw)],
        up_ = 0.3 * kk + 0.42 * ld,
        Fz = [
          H.F[0] * Math.cos(up_) + H.U[0] * Math.sin(up_),
          H.F[1] * Math.cos(up_) + H.U[1] * Math.sin(up_),
          H.F[2] * Math.cos(up_) + H.U[2] * Math.sin(up_),
        ],
        a = smooth(0.05, 0.75, Math.max(k * (1 - q), ld, kn * (1 - q))),
        Z = nrm([0, 1, 2].map(i => lerp(f[i] + B[i] * 0.22, Fz[i], a))),
        Yh = nrm([0, 1, 2].map(i => lerp(B[i] * 0.9 + (i === 1 ? 0.35 : 0), H.U[i] + H.L[i] * (0.62 * ld - 0.05 * kk), a))),
        A = frame3(Z, Yh);
      rollHand(c, false, A[1], lerp(0.75, 1, a));
      const G = gripAt(false);
      if (!g.held) return;
      putHold(H, 'h_popat', G, A);
      const M = MAGAT.popat,
        mg = g.bag.mag.popat || 0,
        all = g.bag.ammo.popat || 0,
        tube = (P0, Q, n) => {
          putHold(H, 'h_ptube', P0, Q);
          for (let i = 0; i < n; i++) putHold(H, 'h_m' + (i % 4), inn(Q, P0, [0, 0, -0.0385 + i * 0.011]), Q);
        };
      H.mz = inn(A, G, MUZ.popat);
      if (H.me) {
        WPN.hand = H.mz;
        WPN.handT = GAME.t;
      }
      /* the other hand */ const sup = inn(A, G, T.two),
        mp = inn(A, G, [M[0], M[1] - 0.022, M[2]]);
      if (g.st === 'Reloading') {
        const low = inn(A, G, [M[0] + 0.015, M[1] - 0.125, M[2] + 0.02]),
          bag = H.body([0.175, 0.985, 0.15]),
          tail = inn(A, G, [0.012, 0.058, -0.12]),
          tail2 = inn(A, G, [0.012, 0.058, -0.165]),
          hold = k > 0.3 ? sup : mp,
          L = way(u, [
            [0, hold],
            [0.12, mp],
            [0.22, low],
            [0.37, bag],
            [0.41, bag],
            [0.57, low],
            [0.64, mp],
            [0.71, mp],
            [0.79, tail],
            [0.85, tail2],
            [0.93, tail],
            [1, hold],
          ]);
        palmTo(c, true, L, 0.75, -1, -0.1, Math.max(ld, k));
        rollHand(c, true, u > 0.72 && u < 0.95 ? A[0].map(v => -v) : u < 0.1 || u > 0.96 ? A[1] : A[2], 0.8 * Math.max(ld, k));
        const h = gripAt(true);
        /* from the moment he takes hold of it the glass goes with his hand, out and in again */ if (u < 0.12 || u >= 0.71)
          tube(inn(A, G, M), A, mg);
        else if (u < 0.37) tube(along(h, A[1], 0.022), A, mg);
        else if (u > 0.41) tube(along(h, A[1], 0.022), A, g.out ? Math.min(ARMS.popat.cap, all) : mg);
        return;
      }
      if (k > 0.02 && q < 0.5) {
        palmTo(c, true, sup, 0.75, -1, -0.05, k * (1 - q * 2));
        rollHand(
          c,
          true,
          [0, 1, 2].map(i => A[1][i] - A[2][i] * 0.25),
          k,
        );
      }
      tube(inn(A, G, M), A, mg);
    }
    /* ---------- the two long ones: right hand on the grip, left on the fore grip, across the body while he walks ---------- */
    function longOne(c, H, q, qw) {
      const g = H.g,
        w = g.gun,
        k = H.k,
        T = SIT[w],
        u = g.u,
        rl = g.st === 'Reloading',
        one = ARMS[w].load === 'one',
        ld = !rl ? 0 : one ? Math.min(1, smooth(0, 0.2, u + g.loads)) : busyU(u, 0.1, 0.88),
        kk = g.kick,
        r = H.run * (1 - k),
        sway = Math.sin(c.ph * TAU * 2) * 0.012 * sat(Math.abs(c.sp) / 3),
        aimP = H.at([T.R[0], T.R[1] + 0.01 * kk, T.R[2] - (w === 'dhappa' ? 0.105 : 0.035) * kk]),
        car = H.body([0, 1, 2].map(i => lerp(T.low[i], T.run[i], r) + (i === 1 ? sway : 0))),
        rel =
          k > 0.3
            ? H.at(w === 'dabba' ? [-0.17, 1.215, 0.245] : [-0.18, 1.13, 0.235])
            : H.body(w === 'dabba' ? [-0.17, 1.115, 0.245] : [-0.18, 1.06, 0.235]);
      let P = [0, 1, 2].map(i => lerp(lerp(car[i], aimP[i], k), rel[i], ld)),
        wt = lerp(0.94, 1, k);
      const seat = H.body(SEAT.back[0]);
      if (q || qw) {
        P = [0, 1, 2].map(i => lerp(P[i], seat[i], q));
        wt = Math.max(wt * (1 - q), qw);
      }
      if (c.st === 'hit' || c.st === 'reel') wt *= 0.55;
      palmTo(c, false, P, lerp(-0.9, -1, q), lerp(-0.75, 0.5, q), lerp(-0.35, 0.1, q), wt);
      const yl = c.yaw + lerp(T.d[0], T.dr[0], r),
        pl = lerp(T.d[1], T.dr[1], r),
        lowZ = [Math.sin(yl) * Math.cos(pl), Math.sin(pl), Math.cos(yl) * Math.cos(pl)],
        up_ = (w === 'dhappa' ? 0.2 : 0.035) * kk,
        aimZ = [0, 1, 2].map(i => H.F[i] * Math.cos(up_) + H.U[i] * Math.sin(up_)),
        rlZ = [0, 1, 2].map(i => H.F[i] * (k > 0.3 ? 1 : 0.2) + lowZ[i] * (k > 0.3 ? 0.12 : 0.8) + H.L[i] * 0.16 + (i === 1 ? 0.1 : 0));
      let Z = [0, 1, 2].map(i => lerp(lowZ[i], aimZ[i], smooth(0.05, 0.85, k)));
      Z = nrm([0, 1, 2].map(i => lerp(Z[i], rlZ[i], ld)));
      if (q) Z = nrm([Z[0] * (1 - q), Z[1] * (1 - q) + q, Z[2] * (1 - q)]);
      const A = frame3(Z, [
        H.L[0] * -T.roll * (1 - k) + (q ? -Math.sin(c.yaw) * q : 0),
        1 - q * 0.9,
        H.L[2] * -T.roll * (1 - k) + (q ? -Math.cos(c.yaw) * q : 0),
      ]);
      rollHand(c, false, A[1], 0.95);
      const G = gripAt(false);
      if (!g.held) {
        return;
      }
      putHold(H, 'h_' + w, G, A);
      H.mz = inn(A, G, MUZ[w]);
      if (H.me) {
        WPN.hand = H.mz;
        WPN.handT = GAME.t;
      }
      const fore = inn(A, G, FORE[w]);
      let L = fore,
        d = A[1],
        lw = 1;
      if (w === 'dabba') {
        /* the crank turns with every ball, and once by hand at the end of a reload */ const turn = g.st === 'Firing' ? g.n + g.u : g.n,
          hand = rl ? smooth(0.79, 0.92, u) * 1.5 : 0,
          an = -(turn * 0.5 + hand) * TAU,
          ax = inn(A, G, [-0.03, 0.052, 0.02]),
          C = Math.cos(an),
          S = Math.sin(an),
          Y = [0, 1, 2].map(i => A[1][i] * C + A[2][i] * S),
          Z2 = [0, 1, 2].map(i => A[2][i] * C - A[1][i] * S),
          Q = [A[0], Y, Z2];
        putHold(H, 'h_crank', ax, Q);
        const knob = inn(Q, ax, [-0.036, 0.046, 0]),
          box = inn(A, G, MAGAT.dabba),
          top = along(box, A[1], 0.168),
          above = along(along(box, A[1], 0.3), A[0], 0.05),
          bag = H.body([0.262, 1.0, 0.1]),
          bag2 = H.body([0.27, 1.09, 0.13]);
        if (rl) {
          L = way(u, [
            [0, fore],
            [0.1, top],
            [0.21, above],
            [0.35, bag2],
            [0.4, bag],
            [0.43, bag2],
            [0.56, above],
            [0.62, top],
            [0.72, top],
            [0.79, knob],
            [0.92, knob],
            [1, fore],
          ]);
          if (u > 0.79 && u < 0.92) L = knob;
          d = u > 0.08 && u < 0.74 ? A[2] : A[1];
          const h = null;
          palmTo(c, true, L, 0.9, -0.55, 0.1, 1);
          rollHand(c, true, d, 0.85);
          const lh = gripAt(true);
          if (u < 0.1 || u >= 0.62) putHold(H, 'h_tiffin', box, A);
          else if (u < 0.36 || u > 0.42) {
            const up = nrm([A[1][0] * 0.4, 1, A[1][2] * 0.4]),
              Q2 = frame3(A[2], up);
            putHold(H, 'h_tiffin', along(lh, Q2[1], -0.172), Q2);
          }
          return;
        }
        putHold(H, 'h_tiffin', box, A);
      } else if (rl) {
        const hole = inn(A, G, [0, 0.152, 0.2]),
          over = inn(A, G, [0.03, 0.235, 0.195]),
          bag = H.body([0.205, 0.985, 0.165]),
          from = g.loads ? hole : fore;
        L = way(u, [
          [0, from],
          [0.32, bag],
          [0.4, bag],
          [0.66, over],
          [0.8, hole],
          [1, hole],
        ]);
        d = A[2];
        palmTo(c, true, L, 0.9, -0.6, 0.1, 1);
        rollHand(c, true, d, 0.7);
        if (u > 0.32 && u < 0.82) putHold(H, 'h_rball', along(gripAt(true), A[1], u > 0.55 ? -0.02 : 0.03), A);
        return;
      }
      if (q) lw = 1 - smooth(0.15, 0.6, q);
      if (c.st === 'hit' || c.st === 'reel') lw *= 0.6;
      palmTo(c, true, L, 0.85, -0.9, -0.05, lw * (k > 0.02 || !(H.run > 0.6) ? 1 : 0.96));
      rollHand(c, true, d, 0.9 * lw);
    }
    /* ---------- the gulel: fork held out, pouch drawn to the cheek ---------- */
    function sling(c, H, q, qw) {
      const A = H.me
          ? AIM
          : { draw: H.draw, cool: H.g.st === 'Firing' ? H.g.T - H.g.t : 0, cd: H.g.T || 1, since: H.g.st === 'Firing' ? H.g.t : 9 },
        g = H.g,
        k = H.k,
        p = clamp(H.p, -0.9, 0.7) * k,
        F = H.F,
        U = H.U,
        Lf = H.L,
        sy = Math.sin(c.yaw),
        cy = Math.cos(c.yaw),
        Hn = i => [WP[i * 3], WP[i * 3 + 1], WP[i * 3 + 2]],
        rl = g.st === 'Reloading' ? busyU(g.u, 0.22, 0.7) : 0,
        hop = clamp((WP[13] - c.y) / (c.o.size || 1) - 1.475, -0.6, 0.04),
        off = wrapA(H.y - c.yaw),
        turn = (l, x, y, z, a, b, d, w) => {
          const C = Math.cos(off * k),
            S = Math.sin(off * k);
          aimTo(c, l, x * C + z * S, y + hop, z * C - x * S, a, b, d, w);
        };
      if (q || qw) {
        palmTo(c, true, H.body(SEAT.beltL[0]), 0.8, 0.1, -1, Math.max(q, qw * q));
      }
      const dr = smooth(0, 1, A.draw) * (1 - rl),
        gone = A.cool > 0 ? 1 - A.cool / A.cd : 1,
        [ly, lz] = tilt_(1.475, 0.6, p),
        front = [-0.015, ...tilt_(1.565, 0.47, p)],
        cheek = [-0.075, ...tilt_(1.545, 0.085, p)];
      let r;
      if (A.cool > 0) {
        const u = smooth(0.18, 0.95, gone),
          e = Math.sin(u * PI) * 0.22;
        r = [lerp(cheek[0], front[0], u) - e * 0.35, lerp(cheek[1], front[1], u) - e, lerp(cheek[2], front[2], u)];
      } else r = [0, 1, 2].map(i => lerp(front[i], cheek[i], dr));
      if (rl) {
        const bag = [-0.215, 0.985 - hop, 0.105];
        r = [0, 1, 2].map(i => lerp(r[i], bag[i], rl));
      }
      if (k > 0.02) {
        turn('L', -0.01, ly - 0.1 * rl, lz + 0.012 * Math.sin(c.t * 1.7), 0.75, -1, 0, k * (1 - q));
        turn('R', r[0], r[1], r[2], -0.9, -0.3, -0.55, k);
      } else if (rl) turn('R', r[0], r[1], r[2], -0.9, -0.3, -0.55, rl);
      if (k > 0.35) rollHand(c, true, U, k);
      else rollHand(c, true, [sy * 0.85, 0.55, cy * 0.85], 0.8);
      if (!g.held) return;
      const P = gripAt(true);
      let X, Y, Z;
      if (k > 0.35) {
        X = Lf;
        Y = U;
        Z = F;
      } else {
        const f = nrm([WP[27] - WP[24], WP[28] - WP[25], WP[29] - WP[26]]);
        [X, Y, Z] = axes([sy * 0.85 - f[0] * 0.1, 0.55, cy * 0.85 - f[2] * 0.1], f);
      }
      const O = along(P, Y, 0.03);
      putHold(H, 'h_gulel', O, [X, Y, Z]);
      const T = [-1, 1].map(s => along(along(O, X, s * 0.0415), Y, 0.108)),
        mid = along(O, Y, 0.108),
        rh = NBn === NB ? Hn(46) : gripAt(false),
        held = k > 0.35 && !rl && (g.bag.mag.gulel || 0) > 0 && (A.cool <= 0 || gone > 0.86 || A.since < 0.02),
        snap = A.since < 0.13 ? Math.cos(A.since * 46) * Math.exp(-A.since * 20) : 0;
      let Q = held ? rh : A.since < 0.13 && k > 0.35 ? along(mid, F, 0.16 * snap) : along(along(mid, Y, -0.13), Z, -0.035);
      if (Math.hypot(Q[0] - mid[0], Q[1] - mid[1], Q[2] - mid[2]) > 0.85) Q = along(mid, Y, -0.12);
      for (let i = 0; i < 2; i++) {
        const e = [Q[0] - T[i][0], Q[1] - T[i][1], Q[2] - T[i][2]],
          l = Math.hypot(...e) || 0.01,
          a = axes(e, Y);
        putHold(H, 'h_band', T[i], [a[0], a[1].map(v => v * l), a[2]]);
      }
      const a = axes(Y, [Q[0] - mid[0], Q[1] - mid[1], Q[2] - mid[2]]);
      putHold(H, 'h_pouch', Q, a);
      if (held) putHold(H, 'h_ball', along(Q, F, 0.008), [Lf, U, F]);
      H.mz = held ? along(mid, F, 0.03) : mid;
      if (H.me) {
        WPN.hand = H.mz;
        WPN.handT = GAME.t;
      }
    }
    /* ---------- the sky arrow stands in a bottle; the other hand puts the next one in ---------- */
    function arrow(c, H, q, qw) {
      const g = H.g,
        k = H.k,
        p = clamp(H.p, -0.9, 0.7) * k,
        F = H.F,
        U = H.U,
        sy = Math.sin(c.yaw),
        cy = Math.cos(c.yaw),
        kk = g.kick,
        rl = g.st === 'Reloading',
        u = g.u,
        hop = clamp((WP[13] - c.y) / (c.o.size || 1) - 1.475, -0.6, 0.04),
        [ry, rz] = tilt_(1.4, 0.5 - 0.1 * kk, p),
        [ly, lz] = tilt_(1.3, 0.42, p),
        [oy, oz] = tilt_(1.72, 0.5, p);
      if (k > 0.02 || rl) {
        const w = Math.max(k, rl ? 0.8 : 0);
        aimTo(c, 'R', -0.1, ry + 0.05 * kk + hop, rz, -0.8, -1, -0.1, w * (1 - q));
        const L = rl
          ? way(u, [
              [0, [0.01, ly, lz]],
              [0.25, [0.2, 0.985 - hop, 0.12]],
              [0.55, [-0.03, oy, oz]],
              [0.74, [-0.06, oy - 0.16, oz]],
              [1, [0.01, ly, lz]],
            ])
          : [0.01, ly + 0.02 * H.draw, lz];
        aimTo(c, 'L', L[0], L[1] + hop, L[2], 0.8, -1, -0.1, w * (1 - q));
      }
      if (q || qw) palmTo(c, false, H.body(SEAT.bag[0]), -0.8, -0.4, 0.2, Math.max(q, qw * q));
      rollHand(c, false, k > 0.35 ? F : [sy * 0.25, 1, cy * 0.25], k > 0.35 ? k : 0.8);
      if (!g.held) return;
      const P = gripAt(false),
        up = k > 0.35 ? nrm([F[0], F[1] + 0.1, F[2]]) : nrm([sy * 0.25, 1, cy * 0.25]),
        a = axes(up, k > 0.35 ? U : F);
      putHold(H, 'bottle', along(P, a[1], -0.02), a);
      H.mz = along(P, a[1], 0.32);
      if (H.me) {
        WPN.hand = H.mz;
        WPN.handT = GAME.t;
      }
      if ((g.bag.mag.rocket || 0) > 0) putHold(H, 'h_rocket', along(P, a[1], 0.24), a);
      else if (rl && u > 0.25 && u < 0.74) {
        const h = gripAt(true);
        putHold(H, 'h_rocket', along(h, a[1], 0.2), a);
      }
      if (H.me && k > 0.5 && H.draw > 0.5 && (g.bag.mag.rocket || 0) > 0 && fxr() < 0.3)
        fxSparks(...along(P, a[1], 0.15), 1, fxCols.gold, 0.5, { life: 0.12, sz: 0.03 });
    }
    /* ---------- throwing: arm back, the other hand points the way, then through ---------- */
    function thrown(c, H, q, qw) {
      const g = H.g,
        w = g.gun,
        k = H.k,
        p = clamp(H.p, -0.9, 0.7) * k,
        F = H.F,
        act = g.st === 'Firing',
        t = act ? g.t : 0,
        u = act ? smooth(0.02, 0.19, t) : 0,
        v = act ? smooth(0.2, 0.44, t) : 0,
        m = Math.max(k, act && t < 0.46 ? 1 - smooth(0.36, 0.46, t) * (1 - k) : 0),
        hop = clamp((WP[13] - c.y) / (c.o.size || 1) - 1.475, -0.6, 0.04);
      if (m > 0.02) {
        const [by, bz] = tilt_(1.52, -0.16, p * 0.4),
          [fy, fz] = tilt_(1.72, 0.52, p),
          [ey, ez] = tilt_(1.12, 0.5, p),
          [gy] = tilt_(1.42, 0.5, p),
          [, gz] = tilt_(1.42, 0.5, p),
          x = lerp(lerp(-0.4, -0.16, u), 0.1, v);
        aimTo(c, 'R', x, hop + lerp(lerp(by, fy, u) + 0.14 * Math.sin(u * PI), ey, v), lerp(lerp(bz, fz, u), ez, v), -1, -0.35, -0.4, m);
        aimTo(c, 'L', lerp(0.13, 0.3, u), hop + lerp(gy, 1.1, u), lerp(gz, 0.1, u), 0.8, -1, -0.1, m * 0.95);
      }
      if (q || qw) palmTo(c, false, H.body(SEAT.bag[0]), -0.8, -0.4, 0.2, Math.max(q, qw * q));
      const P = gripAt(false),
        f = nrm([WP[39] - WP[36], WP[40] - WP[37], WP[41] - WP[38]]),
        Y0 = [0, 1, 0];
      H.mz = along(P, F, 0.05);
      if (H.me) {
        WPN.hand = H.mz;
        WPN.handT = GAME.t;
      }
      if (!g.held || (act && t >= 0.17 && g.u < 0.82) || !((g.bag.ammo[w] || 0) > 0)) return;
      const hue = H.me ? WPN.hue : c.id % 4;
      if (w === 'ladi') {
        const s = Math.sin(c.t * 3.1) * 0.1 + (Math.abs(c.sp) || 0) * 0.05,
          a = axes([-Math.sin(c.yaw) * s, 1, -Math.cos(c.yaw) * s], F);
        putHold(H, 'h_ladi', along(P, Y0, -0.02), a);
        return;
      }
      const a = axes([f[0] * 0.25, 1, f[2] * 0.25], F),
        d = w === 'dhuaan' ? 0.06 : w === 'balloon' ? 0.03 : 0;
      putHold(
        H,
        w === 'balloon' ? 'h_bl' + hue : w === 'gulal' ? 'h_gl' + hue : 'h_' + w,
        along(along(P, f, w === 'dhuaan' ? 0.035 : w === 'balloon' ? 0.02 : 0), Y0, d),
        a,
      );
      if (!H.me) return;
      if (w === 'dhuaan' && fxr() < 0.25)
        fxPuffs(P[0], P[1] + 0.16, P[2], 1, [0.6, 0.58, 0.56], { sp: 0.1, life: 1.1, sz: 0.06, gr: 0.25, a: 0.35 });
      if (w === 'gulal' && fxr() < 0.06 + PL.sp * 0.04)
        fxPuffs(P[0], P[1] + 0.03, P[2], 1, HUES[WPN.hue], { sp: 0.15, life: 0.8, sz: 0.04, gr: 0.15, a: 0.5, up: 0.1, g: 0.4 });
    }
    /* ---------- what he has put away: one thing at the belt, one across the back. The frame of hips and chest is read off the skeleton, so it goes with every step ---------- */
    WPN.worn = { belt: null, back: null };
    function worn(c, H) {
      const W = WPN.worn,
        g = MYG,
        inHand = g.gun && g.held && !(g.st === 'Interrupted' && HOLSTERED.has(g.why)) ? g.gun : null;
      if (g.gun && HOLSTER[g.gun]) W[HOLSTER[g.gun][0]] = g.gun;
      if (c.st === 'down' || PL.sea > 1) return;
      const P = i => [WP[i * 3], WP[i * 3 + 1], WP[i * 3 + 2]],
        sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
        s = c.o.size || 1;
      for (const k in W) {
        const w = W[k];
        if (!w || w === inHand || (!(WPN.ammo[w] > 0) && w !== g.gun)) continue;
        const h = HOLSTER[w],
          bk = k === 'back',
          O = bk ? P(3) : P(0),
          X = nrm(bk ? sub(P(7), P(11)) : sub(P(14), P(18))),
          Y0 = nrm(bk ? sub(P(4), P(1)) : sub(P(2), P(0))),
          Z = nrm(crs(X, Y0)),
          Y = crs(Z, X),
          B = [X, Y, Z],
          q = inn(
            B,
            O,
            h[1].map(v => v * s),
          ),
          dir = nrm(inn(B, [0, 0, 0], h[2])),
          up = inn(B, [0, 0, 0], h[3]),
          A =
            w === 'gulel'
              ? (() => {
                  const a = frame3(up, dir);
                  return a;
                })()
              : frame3(dir, up);
        putHold(ME_, 'h_' + w, q, A);
        if (w === 'popat') {
          const m = inn(A, q, MAGAT.popat);
          putHold(ME_, 'h_ptube', m, A);
          const n = WPN.mag.popat || 0;
          for (let i = 0; i < n; i++) putHold(ME_, 'h_m' + (i % 4), inn(A, m, [0, 0, -0.0385 + i * 0.011]), A);
        } else if (w === 'dabba') {
          putHold(ME_, 'h_tiffin', inn(A, q, MAGAT.dabba), A);
          putHold(ME_, 'h_crank', inn(A, q, [-0.03, 0.052, 0.02]), A);
        }
      }
    }
  }
  /* the player's stance follows the machine: standing, on one knee, or the ordinary walk */
  {
    const pf = playerFoot,
      STAND = new Set(['idle', 'walk', 'batidle', 'guard', 'tired', 'sneak']);
    playerFoot = function (dt) {
      pf(dt);
      const p = PL.person,
        A = AIM;
      if (PL.on || PL.air || !(A.k > 0.12) || !STAND.has(p.st)) return;
      if (PL.sp < 0.35) p.st = PL.low ? 'gunkneel' : 'gunstand';
      else p.st = PL.low ? 'sneak' : 'walk';
    };
  }
  /* anybody with a weapon in his hands is posed on the processor, whatever he is doing, or it would hang in the air */
  HOOK.load.push(async function ARMLOAD() {
    if (typeof ONCPU === 'undefined') return;
    const dp = drawPerson;
    drawPerson = function (c, l) {
      const g = c.arm,
        s = c.st;
      if (!g || !g.gun || ONCPU.has(s) || s === 'down' || Math.abs(c.x - camera.position.x) + Math.abs(c.z - camera.position.z) > 60)
        return dp(c, l);
      ONCPU.add(s);
      try {
        return dp(c, l);
      } finally {
        ONCPU.delete(s);
      }
    };
  });
  return { aimTo, rollHand, closeHand, gripAt, HANDY: { SIT, SEAT, way, handsOf, palmTo, frame3, inn } };
})();
