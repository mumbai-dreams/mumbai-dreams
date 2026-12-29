/* ============================================================
   18kc  ACTING: what a body does between the big gestures.
        Weight on one leg and over to the other, breath, eyes that wander and come back, blinking when a thought ends, a brow that lifts on the word that counts, a mouth
        that is wide for i and round for o. Whoever listens nods, looks down, looks away. Hands really hold: handAt() lays the hollow of a hand on a point of the world,
        fingers and palm turned as asked; S.pass() lets a thing go from hand to hand with a moment in which both hold it.
        S.say() cuts like an editor: the next voice starts before its face is seen, and the listener is shown while the other one still talks.
        Whoever has a face with muscles of its own (FACE.set / say / look, 13bc) acts with that one, everybody else with the simple face of 13b
   ============================================================ */
const ACT = { on: true };
/* ---------- hands ---------- */
const unit3 = v => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
/* a hand's own frame from the way its fingers point and the way its palm looks: three columns */
const frame3 = (f, n) => {
  f = unit3(f);
  const d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
  n = unit3([n[0] - f[0] * d, n[1] - f[1] * d, n[2] - f[2] * d]);
  return [f, n, [f[1] * n[2] - f[2] * n[1], f[2] * n[0] - f[0] * n[2], f[0] * n[1] - f[1] * n[0]]];
};
const rqW = (x, y, z) => {
  const o = [0, 0, 0];
  qv(o, 0, RQ, 0, x, y, z);
  return o;
}; /* a direction of the person (left, up, ahead) in the world */
/* the turn that brings hand l (true = left) into the frame f, n (world); cached parts belong to the skeleton */
function handTurn(l, f, n) {
  const m = (l ? 31 : 46) * 3,
    p = hollow(l),
    k = l ? 'hfL' : 'hfR',
    A = SK[k] || (SK[k] = frame3([SK.lt[m], SK.lt[m + 1], SK.lt[m + 2]], p)),
    B = frame3(f, n),
    M = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M.push(B[0][i] * A[0][j] + B[1][i] * A[1][j] + B[2][i] * A[2][j]);
  const q = [0, 0, 0, 1];
  qFromM(q, 0, M);
  return q;
}
/* cu = how far the fingers are closed (one number, or thumb to little finger), 0 = flat, 1 = round a handle; fist: closed all the way */
/* whoever holds something keeps his fingers together: in the rest pose they stand apart. A small turn about the way the palm looks, by finger: index, middle, ring, little */
const CLOSE = [0, 0.075, -0.015, -0.095, -0.2],
  _spq = [0, 0, 0, 1],
  _spr = [0, 0, 0, 1];
function spreadIn(l, f, q) {
  const A = SK[l ? 'hfL' : 'hfR'];
  if (!A) return;
  const n = A[1],
    a = CLOSE[f] * (l ? -1 : 1) * 0.5,
    s = Math.sin(a);
  _spq[0] = n[0] * s;
  _spq[1] = n[1] * s;
  _spq[2] = n[2] * s;
  _spq[3] = Math.cos(a);
  qm(_spr, 0, _spq, 0, q, 0);
  for (let i = 0; i < 4; i++) q[i] = _spr[i];
}
const _hfq = [0, 0, 0, 1];
function setHand(c, l, q, k, cu = 0.35, fist) {
  const h = l ? 9 : 13;
  qnl(WQ, h * 4, WQ, h * 4, q, 0, k);
  if (NBn !== NB) return;
  const F = l ? LFIN : RFIN,
    G = fist ? (l ? FISTL : FISTR) : l ? GRIPL : GRIPR;
  for (let i = 0; i < 15; i++) {
    const b = F[i];
    if (G) qnl(_hfq, 0, SK.rq, b * 4, G, i * 4, typeof cu === 'number' ? cu : cu[(i / 3) | 0]);
    else for (let j = 0; j < 4; j++) _hfq[j] = SK.rq[b * 4 + j];
    if (i % 3 === 0 && i) spreadIn(l, (i / 3) | 0, _hfq);
    qnl(c.q, b * 4, c.q, b * 4, _hfq, 0, k);
    fkBone(b, c.q);
  }
}
const turnTo = (c, l, f, n, k, cu, fist) => {
  if (k < 0.01) return;
  if (!GRIPR) makeFists();
  setHand(c, l, handTurn(l, rqW(...f), rqW(...n)), k, cu, fist);
}; /* wrist only, directions as the person sees them */
/* the hollow of the hand on the world point P. f, n in the world, pole (where the elbow goes) as the person sees it */
function handAt(c, l, P, f, n, pole, k = 1, cu = 0.35, gap = 0) {
  if (k < 0.01) return;
  if (!GRIPR) makeFists();
  const q = handTurn(l, f, n),
    p = hollow(l),
    o = [0, 0, 0],
    N = unit3(n);
  qv(o, 0, q, 0, p[0] * RS, p[1] * RS, p[2] * RS);
  reach(c, l ? 'L' : 'R', P[0] - o[0] - N[0] * gap, P[1] - o[1] - N[1] * gap, P[2] - o[2] - N[2] * gap, pole[0], pole[1], pole[2], k, true);
  setHand(c, l, q, k, cu);
}
const headVec = (x, y, z) => {
  const v = new V3();
  headDir(v, x, y, z);
  return [v.x, v.y, v.z];
};

{
  const C = CINE.pose,
    sit = c => (c.st === 'sit' || c.st === 'drive' ? -0.4 : 0),
    mir = l => (l ? 1 : -1),
    sipK = a => (a.sip < 0 ? Math.sin(sat(-a.sip / 1.7) * PI) : 0),
    R3 = (c, l, x, y, z, px = 0.7, py = -1, pz = -0.1, k = 1) => {
      const m = mir(l);
      reach(c, l ? 'L' : 'R', x * m, y, z, px * m, py, pz, k);
    };
  /* a phone at the ear: its top on the ear, its foot by the corner of the mouth, the dark glass on the cheek, the hand round its back */
  const PH = { c: [-0.0905, 0.037, 0.031], u: [-0.2, 0.78, -0.59] };
  CINE.PH = PH;
  C.ear = {
    pre: (c, k, q, a) => {
      adj(5, 0, 0, 1, -0.075 * k);
      adj(4, 0, 0, 1, -0.03 * k);
      adj(10, 0, 0, 1, -0.1 * k);
    },
    post: (c, k, q, a) => {
      /* he with his long arms holds it by the middle; everybody else lower, at the jaw, so that the elbow can hang down and does not stand out before the face */ const long =
          !!(a && a.hero),
        u = headVec(...PH.u),
        n = headVec(1, 0, 0),
        w = headPt(...PH.c).slice(),
        f = long ? headVec(-0.1, 0.93, -0.34) : headVec(-0.06, 0.8, -0.6),
        o = long ? 0.022 : 0.052;
      for (let i = 0; i < 3; i++) w[i] += -u[i] * o * RS - n[i] * 0.01 * RS;
      handAt(c, false, w, f, n, (a && a.elbow) || (long ? [-0.45, -1, 0.38] : [-0.55, -1, 0]), k, [0.25, 0.42, 0.46, 0.5, 0.55]);
    },
  };
  /* reading from a phone or a sheet held before the chest */ C.read = {
    pre: (c, k, q) => {
      adj(5, 1, 0, 0, 0.16 * k);
      adj(4, 1, 0, 0, 0.06 * k);
    },
    post: (c, k, q, a) => {
      const l = q.side === 'L',
        m = mir(l);
      const s = sit(c) ? 1 : 0;
      R3(c, l, 0.13 - 0.03 * s, 1.1 + sit(c) + 0.07 * s, 0.3 + 0.17 * s, 0.9, -0.8, -0.15, k);
      turnTo(c, l, [-0.8 * m, 0.52, 0.3 + 0.1 * s], [-0.05 * m, 0.42 + 0.14 * s, -0.9], k, [
        a && a.thumb !== undefined ? a.thumb : 0.3,
        0.3,
        0.34,
        0.38,
        0.44,
      ]);
    },
  };
  C.glass = {
    pre: (c, k, q, a) => {
      const s = sipK(a);
      if (s) adj(5, 1, 0, 0, -0.2 * s);
    },
    post: (c, k, q, a) => {
      const l = q.side === 'L',
        m = mir(l),
        s = sipK(a),
        y = sit(c);
      R3(c, l, lerp(0.185, 0.075, s), lerp(1.1, 1.495, s) + y, lerp(0.27, 0.19, s), 0.9, -0.9, 0, k);
      turnTo(c, l, [-0.4 * m, 0.1 + 0.25 * s, 0.92], [-0.92 * m, 0.05, -0.38], k, [0.35, 0.62, 0.66, 0.7, 0.72]);
    },
  };
  /* a photograph held by its lower edge before the chest, tipped towards the eyes */ C.print = {
    pre: (c, k, q) => {
      adj(5, 1, 0, 0, 0.1 * k);
    },
    post: (c, k, q, a) => {
      const l = q.side === 'L',
        m = mir(l),
        t = a ? 0.004 * Math.sin(a.t * 1.7) : 0;
      R3(c, l, 0.055, 1.075 + sit(c) + t, 0.315, 0.95, -0.75, -0.2, k);
      turnTo(c, l, [-0.78 * m, 0.52, 0.36], [-0.1 * m, 0.52, -0.85], k, [0.42, 0.16, 0.18, 0.22, 0.28]);
    },
  };
  /* into the breast pocket or out of it: the fingers go in at the top edge of the pocket, q.t runs from 0 to d */ C.breast = {
    d: 1.9,
    in: 0.55,
    out: 0.55,
    pre: (c, k) => {
      adj(5, 1, 0, 0, 0.2 * k);
      adj(5, 0, 1, 0, 0.1 * k);
    },
    post: (c, k, q) => {
      const l = q.side === 'L',
        m = mir(l),
        s = q.t / q.d,
        dip = 0.035 * Math.exp(-Math.pow((s - 0.52) / 0.16, 2));
      R3(c, l, -0.085 * m, 1.335 - dip + sit(c), 0.175, 1, -0.55, -0.05, k);
      turnTo(c, l, [-0.75 * m, -0.62, -0.1], [-0.1 * m, 0.05, -1], k, [0.4, 0.3, 0.36, 0.44, 0.5]);
    },
  };
  /* the hand rests on the thigh, a telephone in it, its glass up */ C.lap = {
    post: (c, k, q) => {
      const l = q.side === 'L',
        m = mir(l);
      R3(c, l, 0.125, c.st === 'sit' ? 0.645 : 0.8, c.st === 'sit' ? 0.33 : 0.12, 0.9, -0.5, -0.4, k);
      turnTo(c, l, [-0.3 * m, 0.1, 0.95], [-0.12 * m, 0.97, -0.1], k, [0.35, 0.34, 0.4, 0.46, 0.5]);
    },
  };
  /* leaning out of a door or against a wall, the whole body in one piece: q.a = radians, q.l and q.f = to the left, ahead */ C.leanto = {
    d: 1e3,
    in: 0.8,
    out: 0.6,
    pre: (c, k, q) => {
      const a = q.a * k * (1 + 0.1 * Math.sin(q.t * 1.3) + 0.06 * Math.sin(q.t * 2.9));
      adj(0, 1, 0, 0, a * (q.f || 0));
      adj(0, 0, 0, 1, -a * (q.l || 0));
      adj(4, 1, 0, 0, -a * (q.f || 0) * 0.7);
      adj(4, 0, 0, 1, a * (q.l || 0) * 0.7);
    },
  };
  /* one hand on the grab rail over his head, the weight hangs in it a little */ C.strap = {
    d: 1e3,
    in: 0.5,
    out: 0.5,
    pre: (c, k, q) => {
      adj(q.side === 'L' ? 6 : 10, 0, 0, 1, (q.side === 'L' ? 1 : -1) * 0.16 * k);
      adj(1, 0, 0, 1, (q.side === 'L' ? 1 : -1) * 0.03 * k);
    },
    post: (c, k, q) => {
      const l = q.side === 'L',
        m = mir(l);
      R3(c, l, q.x ?? 0.3, q.y ?? 1.9, q.z ?? 0.12, 0.8, -0.4, -0.3, k);
      turnTo(c, l, [-0.1 * m, 0.55, 0.75], [0, 0.78, 0.62], k, 0.9, true);
    },
  };
  /* a book or an envelope against the ribs */ C.chest = {
    post: (c, k, q) => {
      const l = q.side === 'L',
        m = mir(l);
      R3(c, l, 0.125, 1.1 + sit(c), 0.235, 0.95, -0.75, -0.25, k);
      turnTo(c, l, [-0.72 * m, 0.3, 0.6], [-0.3 * m, 0.15, -0.94], k, [0.2, 0.34, 0.36, 0.4, 0.44]);
    },
  };
  C.low = { pre: (c, k, q) => CINE.fing(c, q.side, 'grip', k) };
  /* an umbrella over his head: the fist before the shoulder, the stick through it. a.ub = how far it tips back, in radians */ C.umb = {
    post: (c, k, q, a) => {
      const l = q.side === 'L',
        m = mir(l),
        t = smooth(0.3, 1.05, (a && a.ub) || 0),
        w = a ? 0.006 * Math.sin(a.t * 1.3) : 0;
      R3(c, l, 0.165 + 0.03 * t, 1.2 + 0.15 * t + w + sit(c), 0.235 - 0.1 * t, 0.8, -1, -0.25, k);
      turnTo(c, l, [-0.3 * m, 0.16 + 0.5 * t, 0.94 - 0.3 * t], [-0.95 * m, 0.05, -0.3], k, [0.55, 0.88, 0.92, 0.94, 0.96]);
    },
  };
  /* money between thumb and fingers, held ready at the belt */ C.notes = {
    post: (c, k, q) => {
      const l = q.side === 'L',
        m = mir(l);
      R3(c, l, 0.17, 1.02 + sit(c), 0.24, 0.9, -0.9, -0.25, k);
      turnTo(c, l, [-0.35 * m, 0.12, 0.93], [-0.55 * m, 0.8, 0.1], k, [0.45, 0.4, 0.46, 0.52, 0.56]);
    },
  };
  /* a hand goes to a point both have agreed on: q.P() in the world, q.f the way of the fingers, q.up palm up (giving) or down (taking) */
  C.meet = {
    d: 1.2,
    in: 0.42,
    out: 0.5,
    pre: (c, k, q, a) => {
      const l = q.side === 'L',
        d = q.P ? hyp(q.P()[0] - RP[0], q.P()[2] - RP[2]) : 0.5;
      bendF(clamp((d - 0.42) * 0.45, 0, 0.3) * k);
      twist((l ? -0.16 : 0.16) * k);
      adj(l ? 6 : 10, 0, 1, 0, (l ? -0.1 : 0.1) * k);
      adj(5, 1, 0, 0, 0.1 * k);
    },
    post: (c, k, q) => {
      const l = q.side === 'L',
        m = mir(l),
        P = q.P(),
        dx = P[0] - RP[0],
        dz = P[2] - RP[2],
        d = hyp(dx, dz) || 1,
        f = [dx / d, q.up ? 0.06 : -0.04, dz / d],
        s = rqW(-m, 0, 0),
        e = q.up ? 0.55 : 0.25,
        n = [s[0], e, s[2]],
        b = q.back ?? 0.075;
      /* both palms look inwards, thumbs on top: the thing stands between them, each holds his end */ q.wk = k;
      handAt(c, l, [P[0] - f[0] * b, P[1] - 0.012, P[2] - f[2] * b], f, n, [0.7 * m, -1, -0.15], k, q.cu || [0.55, 0.24, 0.28, 0.36, 0.44]);
    },
  };
  C.give = {
    d: 1.5,
    pre: (c, k, q) => {
      bendF(0.1 * k);
      twist((q.side === 'L' ? -0.12 : 0.12) * k);
    },
    post: (c, k, q) => {
      const l = q.side === 'L',
        m = mir(l);
      R3(c, l, 0.1, 1.13 + sit(c), 0.5, 0.8, -1, 0, k);
      turnTo(c, l, [-0.1 * m, 0.1, 1], [-0.25 * m, 0.95, 0.05], k, [0.45, 0.36, 0.42, 0.48, 0.52]);
    },
  };
  C.take = {
    d: 1.4,
    pre: (c, k, q) => {
      bendF(0.07 * k);
      twist((q.side === 'L' ? -0.1 : 0.1) * k);
    },
    post: (c, k, q) => {
      const l = q.side === 'L',
        m = mir(l);
      R3(c, l, 0.08, 1.12 + sit(c), 0.47, 0.8, -1, 0, k);
      turnTo(c, l, [-0.12 * m, 0.02, 1], [-0.72 * m, 0.55, 0.1], k, [0.35, 0.3, 0.34, 0.38, 0.42]);
    },
  };
  C.shrug = {
    d: 1.35,
    pre: (c, k) => {
      adj(5, 0, 0, 1, 0.09 * k);
      adj(6, 0, 0, 1, 0.12 * k);
      adj(10, 0, 0, 1, -0.12 * k);
    },
    post: (c, k) => {
      const y = 1.08 + sit(c);
      for (const l of [true, false]) {
        const m = mir(l);
        R3(c, l, 0.33, y, 0.25, 0.5, -1, -0.5, k);
        turnTo(c, l, [0.4 * m, 0.16, 0.9], [0.1 * m, 0.98, 0.1], k, [0.1, 0.12, 0.16, 0.2, 0.24]);
      }
    },
  };
  C.stop = {
    d: 1.4,
    in: 0.22,
    post: (c, k) => {
      R3(c, false, 0.16, 1.34, 0.46, 0.8, -1, 0, k);
      turnTo(c, false, [0.05, 0.98, 0.15], [0, -0.1, 1], k, 0.06);
    },
  };
  C.heart = {
    d: 1.7,
    pre: (c, k) => adj(5, 1, 0, 0, 0.06 * k),
    post: (c, k) => {
      R3(c, false, -0.005, 1.27 + sit(c), 0.185, 1, -0.6, 0, k);
      turnTo(c, false, [0.93, 0.32, -0.05], [0.1, 0, -1], k, 0.08);
    },
  };
  C.namaste = {
    d: 1.7,
    pre: (c, k) => {
      adj(5, 1, 0, 0, 0.15 * k);
      adj(4, 1, 0, 0, 0.07 * k);
    },
    post: (c, k) => {
      for (const l of [true, false]) {
        const m = mir(l);
        R3(c, l, 0.024, 1.2, 0.215, 1, -0.45, -0.1, k);
        turnTo(c, l, [-0.05 * m, 1, 0.2], [-m, 0, 0], k, 0.03);
      }
    },
  };
  C.point = {
    d: 1.7,
    in: 0.24,
    pre: (c, k, q) => twist((q.side === 'L' ? -0.1 : 0.1) * k),
    post: (c, k, q, a) => {
      const T = q.at,
        l = q.side === 'L',
        m = mir(l),
        p = T instanceof Actor ? T.eye() : T && T.S ? [T.x, (T.y0 || 0) + 1, T.z] : T;
      if (!p) return;
      const s = (l ? 7 : 11) * 3,
        d = unit3([p[0] - WP[s], p[1] - WP[s + 1], p[2] - WP[s + 2]]),
        W = [0, 1, 2].map(i => WP[s + i] + d[i] * 0.52 * RS);
      reach(c, l ? 'L' : 'R', W[0], W[1] - 0.03, W[2], 0.6 * m, -1, -0.2, k, true);
      if (!GRIPR) makeFists();
      const sd = rqW(-m, 0, 0);
      setHand(c, l, handTurn(l, d, [sd[0] * 0.6, -0.8, sd[2] * 0.6]), k, [0.7, 0.04, 0.95, 1, 1]);
    },
  };
  C.jab = {
    d: 1.5,
    in: 0.18,
    pre: (c, k, q) => {
      bendF(0.08 * k);
      twist(0.1 * k);
    },
    post: (c, k, q) => {
      const b = Math.sin(q.t * 11);
      R3(c, false, 0.11, 1.27 + sit(c) + 0.03 * b, 0.41 + 0.05 * b, 0.8, -1, 0, k);
      turnTo(c, false, [0.12, 0.12, 1], [0.55, -0.8, 0], k, [0.7, 0.03, 0.95, 1, 1]);
    },
  };
  /* a flat hand on something: q.at() = a point of the world, else before him */ C.pat = {
    d: 1.4,
    in: 0.24,
    pre: (c, k, q) => {
      if (q.y || q.at) bendF((q.bend ?? 0.2) * k);
    },
    post: (c, k, q) => {
      const b = 0.03 * Math.abs(Math.sin(q.t * 7)),
        T = typeof q.at === 'function' ? q.at() : null;
      if (T) {
        const d = rqW(0.1, -0.06, 1);
        handAt(c, false, [T[0], T[1] + b + 0.012, T[2]], d, [0, -1, 0], [-0.8, -0.6, -0.4], k, 0.08);
      } else {
        R3(c, false, 0.12, (q.y || 1.36) + b, 0.53, 0.8, -1, 0, k);
        turnTo(c, false, [0.1, q.y ? -0.05 : 0.2, 1], [0.1, -1, 0.05], k, 0.08);
      }
    },
  };
  C.hips = {
    d: 1e3,
    in: 0.45,
    post: (c, k, q) => {
      for (const l of q && q.one ? [q.one === 'L'] : [true, false]) {
        const m = mir(l);
        R3(c, l, 0.215, 1.02, 0.02, 1, 0.05, -0.6, k);
        turnTo(c, l, [-0.45 * m, -0.3, 0.8], [-0.8 * m, -0.2, -0.45], k, [0.2, 0.5, 0.55, 0.6, 0.65]);
      }
    },
  };
  /* one hand lies in the other before the belt */ C.clasp = {
    d: 1e3,
    in: 0.6,
    out: 0.5,
    post: (c, k) => {
      const y = 0.985 + (sit(c) ? -0.3 : 0);
      R3(c, true, 0.035, y, 0.205, 0.85, -0.7, -0.35, k);
      turnTo(c, true, [-0.88, -0.32, 0.3], [0.05, 0.1, -1], k, 0.3);
      R3(c, false, 0.03, y + 0.022, 0.232, 0.85, -0.7, -0.35, k);
      turnTo(c, false, [0.9, -0.28, 0.26], [0.05, 0.12, -1], k, 0.34);
    },
  };
  /* one arm hangs, the other hand holds it by the elbow */ C.elbow = {
    d: 1e3,
    in: 0.6,
    out: 0.5,
    post: (c, k) => {
      R3(c, false, -0.195, 1.095, 0.085, 0.9, -0.6, 0.1, k);
      turnTo(c, false, [0.86, -0.1, -0.42], [0.3, 0.05, -0.95], k, 0.42);
    },
  };
  /* the free hand underlines a word */ C.beat = {
    d: 1.0,
    in: 0.2,
    out: 0.42,
    post: (c, k, q) => {
      const l = q.side === 'L',
        m = mir(l),
        b = Math.sin(Math.min(1, q.t / q.d) * PI),
        z = q.z ?? 1;
      R3(c, l, 0.215, 1.06 + 0.075 * b * z + sit(c), 0.27 + 0.055 * b, 0.7, -1, -0.15, k);
      turnTo(c, l, [-0.22 * m, 0.2 + 0.25 * b, 0.95], [-0.42 * m, 0.84, -0.1], k, [0.16, 0.2, 0.26, 0.33, 0.4]);
    },
  };
  /* thumbs out, fingers in the pocket, elbows back */ C.pocket = {
    d: 1e3,
    in: 0.5,
    post: (c, k, q) => {
      for (const l of q.one ? [q.one === 'L'] : [true, false]) {
        const m = mir(l);
        R3(c, l, 0.195, 0.885, 0.055, 0.8, 0.15, -1, k);
        turnTo(c, l, [-0.12 * m, -1, 0.18], [-0.95 * m, 0, -0.25], k, 0.25);
      }
    },
  };
  C.fold = {
    d: 1e3,
    in: 0.55,
    pre: (c, k) => {
      adj(2, 1, 0, 0, -0.05 * k);
    },
    post: (c, k) => {
      R3(c, true, -0.085, 1.125, 0.175, 0.95, -0.55, 0.3, k);
      R3(c, false, -0.07, 1.185, 0.205, 0.95, -0.55, 0.3, k);
      turnTo(c, true, [-0.92, 0.12, 0.1], [0.05, 0.15, -1], k, 0.3);
      turnTo(c, false, [0.9, 0.2, -0.1], [0.1, 0.1, -1], k, 0.34);
    },
  };
  /* both hands on a counter, a table, a sill: q.y = its height */ C.down = {
    d: 1e3,
    in: 0.5,
    pre: (c, k, q) => {
      bendF((q.bend ?? 0.22) * k);
      adj(5, 1, 0, 0, 0.1 * k);
    },
    post: (c, k, q) => {
      const y = (q.y ?? 1.0) + sit(c) + 0.025;
      for (const l of [true, false]) {
        const m = mir(l);
        R3(c, l, q.w ?? 0.2, y, 0.33, 0.9, -0.7, -0.1, k);
        turnTo(c, l, [-0.18 * m, -0.05, 1], [0, -1, 0], k, 0.1);
      }
    },
  };
  C.watch = {
    d: 1.5,
    pre: (c, k) => {
      adj(5, 1, 0, 0, 0.22 * k);
      adj(5, 0, 1, 0, 0.1 * k);
    },
    post: (c, k) => {
      R3(c, true, 0.06, 1.2 + sit(c), 0.27, 1, -0.7, 0, k);
      turnTo(c, true, [-0.92, 0.1, 0.2], [0.05, -0.95, 0.25], k, 0.3);
    },
  };
  /* washing the bonnet: the cloth goes round in long ovals and follows the sheet of the car, height and slope read from the car itself; the other hand leans on the wing */
  C.wash = {
    d: 1e3,
    in: 0.6,
    pre: (c, k, q, a) => {
      const s = Math.sin(q.t * 1.05),
        v = q.v;
      bendF((q.bn ?? q.bend ?? 0.36) * k);
      twist(0.1 * s * k);
      adj(5, 1, 0, 0, -0.12 * k);
      a.wg = s * 0.5;
    },
    post: (c, k, q) => {
      const v = q.v,
        t = q.t * 2.1;
      if (!q.on) {
        /* on which side of the car he stands, and how far forward */ const c0 = Math.cos(v.yaw),
          s0 = Math.sin(v.yaw),
          dx = RP[0] - v.x,
          dz = RP[2] - v.z,
          sd = dx * c0 - dz * s0 > 0 ? 1 : -1,
          z0 = clamp(dx * s0 + dz * c0, 0.7, 1.55);
        q.on = [sd * 0.52, z0 - sd * 0.09, 0.12, 0.17];
        q.lean = q.lean || [sd * 0.66, z0 + sd * 0.28];
      }
      const [cx, cz, rx, rz] = q.on,
        lx = cx + rx * Math.cos(t) + 0.04 * Math.sin(t * 0.37),
        lz = cz + rz * Math.sin(t) + 0.05 * Math.sin(t * 0.23),
        P = ACT.skin(v, lx, lz),
        rx1 = toWorld(v, lx, lz),
        nW = P.n,
        f0 = [rx1[0] - RP[0], 0, rx1[1] - RP[2]],
        d = unit3(f0),
        f = [d[0], -(d[0] * nW[0] + d[2] * nW[2]) / Math.max(0.3, nW[1]), d[2]];
      q.w = [rx1[0], P.y, rx1[1]];
      q.n = nW;
      q.f = f;
      handAt(
        c,
        false,
        [rx1[0] + nW[0] * 0.02, P.y + 0.02, rx1[1] + nW[2] * 0.02],
        f,
        [-nW[0], -nW[1], -nW[2]],
        [-0.8, -0.45, -0.45],
        k,
        0.1,
      );
      {
        /* does the hand get there? If not he bends further, and up again when it is near */ const e = hollow(false),
          o = [0, 0, 0],
          dt = Math.min(0.05, q.t - (q.tl ?? q.t));
        q.tl = q.t;
        qv(o, 0, WQ, 52, e[0] * RS, e[1] * RS, e[2] * RS);
        const d = Math.hypot(WP[39] + o[0] - rx1[0] - nW[0] * 0.02, WP[40] + o[1] - P.y - 0.02, WP[41] + o[2] - rx1[1] - nW[2] * 0.02);
        q.miss = d;
        if (k > 0.6) q.bn = clamp((q.bn ?? q.bend ?? 0.36) + (d > 0.02 ? Math.min(0.9, d * 5) : -0.1) * dt, 0.15, 0.85);
      }
      if (!q.free) {
        const e = q.lean || [Math.sign(cx) * 0.66, cz - 0.37],
          L = ACT.skin(v, e[0], e[1]),
          w = toWorld(v, e[0], e[1]);
        handAt(c, true, [w[0], L.y + 0.012, w[1]], f, [-L.n[0], -L.n[1], -L.n[2]], [0.9, -0.4, -0.4], k, 0.12);
      }
    },
  };
  /* an embrace, q.at = the other one: the right arm over his shoulder, the left one round his back, the head beside his. S.embrace() brings two people into the right places for it */
  C.hug = {
    d: 2.8,
    in: 0.65,
    out: 0.75,
    pre: (c, k, q) => {
      bendF(0.085 * k);
      adj(5, 0, 0, 1, -0.1 * k);
      adj(5, 1, 0, 0, 0.05 * k);
      adj(10, 0, 0, 1, -0.15 * k);
    },
    post: (c, k, q) => {
      const o = q.at,
        b = o && o.b;
      if (!b) return;
      const s = Math.sin(b.yaw),
        z = Math.cos(b.yaw),
        h = o.size || 1,
        e = 0.01 * Math.sin(q.t * 1.7),
        P = (l, y, f) => [b.x + z * l + s * f, b.y + (y + e) * h, b.z - s * l + z * f];
      handAt(
        c,
        false,
        P(-0.035, 1.3, -0.128),
        [-z * 0.72, -0.6, s * 0.72],
        [s, 0, z],
        [-0.6, 0.75, 0.32],
        k,
        [0.16, 0.1, 0.13, 0.17, 0.22],
      );
      handAt(
        c,
        true,
        P(-0.092, 1.125, -0.116),
        [z * 0.96, 0.14, -s * 0.96],
        [s, 0, z],
        [0.85, -0.45, 0.35],
        k,
        [0.18, 0.1, 0.12, 0.15, 0.2],
      );
    },
  };
  /* whoever wipes beside a car in a film wipes its sheet and not the air */ {
    const w = C.wipe,
      car = q => {
        if (q.v === undefined) {
          const v = CINE.S && CINE.S.v;
          q.v = v && v.S && v.yaw !== undefined && hyp(v.x - RP[0], v.z - RP[2]) < 3.4 ? v : null;
        }
        return q.v;
      };
    if (w)
      C.wipe = Object.assign({}, w, {
        pre: (c, k, q, a) => (car(q) ? C.wash.pre(c, k, q, a) : w.pre && w.pre(c, k, q, a)),
        post: (c, k, q, a) => (car(q) ? C.wash.post(c, k, q, a) : w.post && w.post(c, k, q, a)),
      });
  }
  /* a hand that stays on something for longer: q.P() a point, q.n() what the palm looks at (world), q.f() the way of the fingers */ C.touch =
    {
      d: 1e3,
      in: 0.5,
      out: 0.5,
      pre: (c, k, q) => {
        if (q.bend) bendF(q.bend * k);
        if (q.tw) twist(q.tw * k);
      },
      post: (c, k, q) => {
        const l = q.side === 'L',
          m = mir(l),
          f = q.f ? q.f() : rqW(0, 0.1, 1);
        handAt(c, l, q.P(), f, q.n ? q.n() : [0, -1, 0], q.pole || [0.8 * m, -0.7, -0.3], k, q.cu ?? 0.1, q.gap || 0);
      },
    };
  /* wiping a wet hand on the trousers, scratching the neck: small things somebody does while he listens */ C.neck = {
    d: 1.9,
    in: 0.45,
    out: 0.5,
    pre: (c, k) => {
      adj(5, 1, 0, 0, 0.1 * k);
      adj(5, 0, 0, 1, -0.08 * k);
    },
    post: (c, k, q) => {
      const p = headPt(-0.055, 0.015 + 0.012 * Math.sin(q.t * 9), -0.065).slice();
      handAt(c, false, p, headVec(0.55, 0.35, -0.55), headVec(0.35, 0, 0.94), [-1, 0.15, 0.25], k, 0.3);
    },
  };
  C.thigh = {
    d: 1.5,
    in: 0.35,
    out: 0.4,
    post: (c, k, q) => {
      R3(c, false, 0.225, lerp(0.9, 0.72, 0.5 - 0.5 * Math.cos(q.t * 6)), 0.08, 0.7, 0.2, -1, k);
      turnTo(c, false, [0.05, -1, 0.12], [0.96, 0, -0.2], k, 0.12);
    },
  };
}
/* the sheet of a car under a point of its own frame: height in the world and the way it slopes */
ACT.skin = function (v, lx, lz) {
  if (typeof vehTop !== 'function') return { y: v.y0 + 1, n: [0, 1, 0] };
  const e = 0.1,
    h = (a, b) => {
      /* between the points of its height map */ const M = vehMap(v.type);
      if (!M || !M.nx || M.nx < 3) return vehTop(v, a, b);
      const u = clamp((a + M.hw) / HC - 0.5, 0, M.nx - 1.01),
        w = clamp((b + M.hl) / HC - 0.5, 0, M.nz - 1.01),
        i = Math.floor(u),
        j = Math.floor(w),
        s = u - i,
        t = w - j,
        g = (x, z) => M.h[z * M.nx + x];
      return lerp(lerp(g(i, j), g(i + 1, j), s), lerp(g(i, j + 1), g(i + 1, j + 1), s), t);
    },
    y = h(lx, lz),
    sx = clamp((h(lx + e, lz) - h(lx - e, lz)) / (2 * e), -0.6, 0.6),
    sz = clamp((h(lx, lz + e) - h(lx, lz - e)) / (2 * e), -0.6, 0.6),
    n = unit3([-sx, 1, -sz]),
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw);
  return { y: v.y0 + y, n: [n[0] * c + n[2] * s, n[1], n[2] * c - n[0] * s] };
};

/* ---------- what somebody holds comes up and goes down again; the hand does not jump there ---------- */
Actor.prototype.hold = function (side, k, pose) {
  const o = this.h[side],
    G = this.hg || (this.hg = {}),
    late = CINE.S && CINE.S.t > 0.05;
  G[side] = o && late ? { pose: o.pose, t1: this.t } : null;
  this.h[side] = k ? { k, pose: pose || CINE.prop[k].pose || 'low', t0: late ? this.t : -9 } : null;
  return this;
};
Actor.prototype.weights = function () {
  const L = [],
    T = this.t;
  for (const s of ['R', 'L']) {
    const h = this.h[s],
      g = this.hg && this.hg[s];
    if (g) {
      const q = 1 - smooth(0, 0.5, T - g.t1);
      if (q > 0.01 && CINE.pose[g.pose] && !(h && h.pose === g.pose)) L.push([CINE.pose[g.pose], q, { side: s, t: T, held: 1 }]);
      else if (q <= 0.01) this.hg[s] = null;
    }
    if (h && CINE.pose[h.pose])
      L.push([CINE.pose[h.pose], g && h.pose === g.pose ? 1 : smooth(0, 0.5, T - (h.t0 ?? -9)), { side: s, t: T, held: 1 }]);
  }
  for (const q of this.ges) L.push([CINE.pose[q.k], smooth(0, q.in, q.t) * (1 - (q.d > 900 ? 0 : smooth(q.d - q.out, q.d, q.t))), q]);
  return (this.W = L);
};

/* ---------- how a thing lies where it is held ---------- */
{
  const pl = K.plain,
    mt_ = K.metal,
    P = CINE.prop;
  /* at the ear a phone goes dark */ P.phone.g = g => {
    g.mat(pl, 0x15171a, 0.3);
    g.box(-0.036, -0.075, -0.004, 0.036, 0.075, 0.004);
    g.mat(pl, 0x07090c, 0.06);
    g.box(-0.0335, -0.0715, 0.004, 0.0335, 0.0715, 0.0045);
    g.mat(pl, 0x2a2d31, 0.3);
    g.box(-0.03, 0.04, -0.0062, -0.008, 0.066, -0.004);
    g.mat(pl, 0x0a0c10, 0.1);
    g.disc(-0.024, -0.0063, 0.058, 0.0045, 10);
  };
  P.phoneR.g = g => {
    P.phone.g(g);
    g.mat(pl, 0x9fc4e8, 0.2, 0, 0.16);
    g.box(-0.032, -0.069, 0.0045, 0.032, 0.069, 0.0049);
    g.mat(pl, 0xf4f7fa, 0.3, 0, 0.14);
    for (let i = 0; i < 5; i++) g.box(i % 2 ? -0.004 : -0.028, 0.052 - i * 0.022, 0.0049, i % 2 ? 0.028 : 0.01, 0.064 - i * 0.022, 0.0052);
  };
  P.cash.pose = 'notes';
  P.cash.out = 0.045;
  /* half its length, as it lies between two hands */ P.cash.len = 0.125;
  for (const [k, v] of [
    ['phoneR', [0.03, 0.02, 0.003]],
    ['paper', [0.06, 0.014, 0.005]],
  ])
    if (P[k]) P[k].lie = v;
  for (const [k, v] of [
    ['envelope', 0.15],
    ['ledger', 0.15],
    ['key', 0.1],
    ['paper', 0.2],
    ['photo', 0.11],
    ['phoneR', 0.12],
    ['glass', 0.07],
  ])
    if (P[k]) P[k].len = v;
  /* umbrellas: umbrella = whole, umbrellaB = one rib has snapped and hangs down, one is bent up, the cloth has come off a third; both are held at the grip, the stick stands in the fist. umbrellaC = closed, carried like a stick */
  {
    const RIB = [
        [0.012, 1.115],
        [0.2, 1.095],
        [0.38, 1.03],
        [0.51, 0.935],
        [0.585, 0.83],
      ],
      E = PI / 4,
      prof = v => {
        const q = clamp(v, 0, 1) * 4,
          i = Math.min(3, q | 0),
          f = q - i;
        return [lerp(RIB[i][0], RIB[i + 1][0], f), lerp(RIB[i][1], RIB[i + 1][1], f)];
      },
      by = (a, i) => smooth(0, 1, 1 - Math.abs(wrapA(a - i * E)) / E),
      top = (a, v, bad) => {
        let [r, y] = prof(v);
        const m = Math.abs(((((a / E) % 1) + 1) % 1) - 0.5) * 2,
          s = 1 - m * m;
        r *= 1 - 0.072 * s * v;
        y += (0.035 * v * v * v - 0.012 * v) * s;
        if (bad) {
          const h = by(a, 1),
            l = Math.max(0, v - 0.46) * 0.72,
            [r0, y0] = prof(0.46);
          if (l > 0) {
            r = lerp(r, r0 + l * 0.2 + 0.012 * Math.sin(v * 17 + a * 6), h);
            y = lerp(y, y0 - l * 0.97, h);
          }
          y += Math.max(0, v - 0.55) * 0.4 * by(a, 3);
          r *= 1 - 0.2 * by(a, 5) * smooth(0.5, 1, v);
        }
        return [Math.sin(a) * r, y, Math.cos(a) * r];
      },
      open = bad => g => {
        g.mat(K.cotton, 0x1d1e23, 0.62);
        g.sheet(
          32,
          10,
          (x, v) => top(x * TAU, v, bad),
          (x, v) => [x * 3, v * 0.7],
          { wrap: true, back: true },
        );
        g.mat(mt_, 0x707478, 0.42, 0.9);
        for (let i = 0; i < 8; i++) {
          const a = i * E,
            P = [],
            s = Math.sin(a),
            c = Math.cos(a),
            torn = bad && i === 5;
          for (const v of bad && i === 1 ? [0, 0.25, 0.46, 0.52, 0.75, 1.04] : [0, 0.25, 0.5, 0.75, 1]) {
            const [r, y] = prof(v),
              q = torn ? [s * r * (1 + 0.03 * v), y, c * r * (1 + 0.03 * v)] : top(a, Math.min(1, v), bad);
            P.push([q[0], q[1] - 0.006 - (v > 1 ? 0.03 : 0), q[2]]);
          }
          g.tube(P, 0.0019, 4);
          const [r, y] = prof(bad && i === 1 ? 0.44 : 0.5);
          g.tube(
            [
              [s * r, y - 0.008, c * r],
              [0, 0.8, 0],
            ],
            0.0017,
            3,
          );
        }
        g.tube(
          [
            [0, 0.05, 0],
            [0, 1.1, 0],
          ],
          0.0052,
          8,
        );
        g.tube(
          [
            [0, 1.1, 0],
            [0, 1.165, 0],
          ],
          0.0042,
          6,
          0.0026,
        );
        g.mat(pl, 0x17181b, 0.4);
        g.lathe(
          0,
          0,
          [
            [0.006, 0.77],
            [0.0105, 0.784],
            [0.0105, 0.815],
            [0.006, 0.826],
          ],
          10,
        );
        g.mat(pl, 0x2b1a10, 0.32);
        g.tube(
          [
            [0, 0.06, 0],
            [0, -0.05, 0],
            [0, -0.085, 0.006],
            [0, -0.108, 0.022],
            [0, -0.115, 0.044],
            [0, -0.104, 0.064],
            [0, -0.082, 0.074],
          ],
          0.0105,
          10,
        );
      };
    P.umbrella = { pose: 'umb', stick: 1, g: open(false) };
    P.umbrellaB = { pose: 'umb', stick: 1, g: open(true) };
    P.umbrellaC = {
      pose: 'low',
      hang: 1,
      len: 0.1,
      g(g) {
        const R = [
            [0, 0.013],
            [0.07, 0.03],
            [0.22, 0.034],
            [0.55, 0.026],
            [0.88, 0.015],
            [1, 0.008],
          ],
          rad = v => {
            let i = 0;
            while (i < R.length - 2 && v > R[i + 1][0]) i++;
            return lerp(R[i][1], R[i + 1][1], sat((v - R[i][0]) / (R[i + 1][0] - R[i][0])));
          };
        g.mat(K.cotton, 0x1d1e23, 0.5);
        g.sheet(
          48,
          12,
          (x, v) => {
            const a = x * TAU,
              r = rad(v) * (1 + 0.24 * Math.cos(8 * a + 4.5 * v));
            return [Math.sin(a) * r, -0.06 - 0.56 * v, Math.cos(a) * r, 0.86 + 0.14 * Math.cos(8 * a + 4.5 * v)];
          },
          (x, v) => [x * 0.3, v * 0.56],
          { wrap: true },
        );
        g.mat(mt_, 0x707478, 0.42, 0.9);
        g.tube(
          [
            [0, 0.05, 0],
            [0, -0.07, 0],
          ],
          0.0052,
          8,
        );
        g.tube(
          [
            [0, -0.6, 0],
            [0, -0.69, 0],
          ],
          0.0046,
          6,
          0.0026,
        );
        g.mat(pl, 0x2b1a10, 0.32);
        g.tube(
          [
            [0, -0.05, 0],
            [0, 0.05, 0],
            [0, 0.085, 0.006],
            [0, 0.108, 0.022],
            [0, 0.115, 0.044],
            [0, 0.104, 0.064],
            [0, 0.082, 0.074],
          ],
          0.0105,
          10,
        );
      },
    };
  }
  const plain = placeProp,
    w = new V3(),
    u = new V3(),
    n = new V3(),
    M = new M4(),
    q = new THREE.Quaternion();
  const _uX = new V3(1, 0, 0),
    _uY = new V3(0, 1, 0),
    _uZ = new V3(0, 0, 1),
    _uq = new THREE.Quaternion();
  placeProp = function (a, s, h, c) {
    const D = P[h.k];
    if (!D) return;
    if (D.ear && h.pose === 'ear') {
      headDir(u, ...CINE.PH.u).normalize();
      headDir(n, 1, 0, 0);
      n.addScaledVector(u, -u.dot(n)).normalize();
      w.crossVectors(u, n);
      M.makeBasis(w, u, n);
      q.setFromRotationMatrix(M);
      const p = headPt(...CINE.PH.c);
      CINE.show(h.k, p[0], p[1], p[2], q);
      return;
    }
    /* a cloth under a flat hand lies on the sheet, not in the palm */ if (h.k === 'cloth') {
      const G = a.ges.find(g => (g.k === 'wash' || g.k === 'wipe') && g.w);
      if (G) {
        n.set(...G.n);
        u.set(...G.f);
        w.crossVectors(u, n).normalize();
        u.crossVectors(n, w);
        M.makeBasis(w, u, n);
        q.setFromRotationMatrix(M);
        CINE.show('cloth', G.w[0] - n.x * 0.012, G.w[1] - n.y * 0.012 + 0.004, G.w[2] - n.z * 0.012, q);
        return;
      }
    }
    /* a pen stands with its point on the paper and leans against thumb and first finger */ if (D.pen) {
      const G = a.ges.find(g => g.tip);
      if (G && NBn === NB) {
        const T = G.tip(),
          F = s === 'R' ? 40 : 25,
          m = (F + 6) * 3,
          t = (F + 4) * 3;
        u.set(
          WP[t] * 0.55 + WP[m] * 0.45 - T[0],
          WP[t + 1] * 0.55 + WP[m + 1] * 0.45 - T[1],
          WP[t + 2] * 0.55 + WP[m + 2] * 0.45 - T[2],
        ).normalize();
        q.setFromUnitVectors(_uY, u);
        CINE.show(h.k, T[0], T[1], T[2], q);
        return;
      }
    }
    /* a stick stands in the fist */ if (D.stick && h.pose === 'umb') {
      const l = s === 'L',
        b = l ? 9 : 13,
        o = [0, 0, 0],
        e = hollow(l),
        A = SK[l ? 'hfL' : 'hfR'];
      qv(o, 0, WQ, b * 4, e[0] * RS, e[1] * RS, e[2] * RS);
      const p = [WP[b * 3] + o[0], WP[b * 3 + 1] + o[1], WP[b * 3 + 2] + o[2]];
      if (A) {
        qv(o, 0, WQ, b * 4, A[1][0], A[1][1], A[1][2]);
        for (let i = 0; i < 3; i++) p[i] += o[i] * 0.01;
      }
      q.setFromAxisAngle(_uY, c.yaw);
      q.multiply(_uq.setFromAxisAngle(_uX, -(a.ub ?? 0.17)));
      q.multiply(_uq.setFromAxisAngle(_uZ, (l ? 0.13 : -0.13) * (1 - smooth(0.3, 1, a.ub || 0))));
      CINE.show(h.k, p[0], p[1], p[2], q);
      return;
    }
    /* what is looked at stands upright before the palm, the fingers run across behind it, the thumb lies at its edge. D.lie = [how far up, how far in front of the palm, how far towards the fingertips] in metres */
    if (D.lie && (h.pose === 'read' || h.pose === 'print')) {
      const l = s === 'L',
        m = l ? 1 : -1,
        b = l ? 9 : 13,
        o = [0, 0, 0],
        y = h.pose === 'print' ? 0.52 : 0.42 + (c.st === 'sit' ? 0.14 : 0),
        e = hollow(l),
        [up, off, fin] = D.lie;
      qv(o, 0, WQ, b * 4, e[0] * RS, e[1] * RS, e[2] * RS);
      n.set(...rqW(-0.08 * m, y, -0.88)).normalize();
      u.set(...rqW(0, 1, 0));
      u.addScaledVector(n, -u.dot(n)).normalize();
      w.crossVectors(u, n);
      M.makeBasis(w, u, n);
      q.setFromRotationMatrix(M);
      const j = ((l ? 25 : 40) + 6) * 3,
        W = b * 3,
        f = [WP[j] - WP[W], WP[j + 1] - WP[W + 1], WP[j + 2] - WP[W + 2]],
        fl = Math.hypot(...f) || 1,
        P = i => WP[W + i] + o[i] + (f[i] / fl) * fin;
      CINE.show(h.k, P(0) + u.x * up + n.x * off, P(1) + u.y * up + n.y * off, P(2) + u.z * up + n.z * off, q);
      return;
    }
    if (D.out && NBn === NB) {
      /* stands out of the fingers, between thumb and first joint */ const F = s === 'R' ? 40 : 25,
        W = (s === 'R' ? 13 : 9) * 3,
        m = (F + 6) * 3,
        t = (F + 4) * 3;
      u.set(WP[t] - WP[W], WP[t + 1] - WP[W + 1], WP[t + 2] - WP[W + 2]).normalize();
      w.set(WP[(F + 3) * 3] - WP[(F + 12) * 3], WP[(F + 3) * 3 + 1] - WP[(F + 12) * 3 + 1], WP[(F + 3) * 3 + 2] - WP[(F + 12) * 3 + 2]);
      w.addScaledVector(u, -w.dot(u)).normalize();
      n.crossVectors(w, u).multiplyScalar(s === 'R' ? 1 : -1);
      M.makeBasis(w.clone().multiplyScalar(s === 'R' ? 1 : -1), u, n);
      q.setFromRotationMatrix(M);
      CINE.show(
        h.k,
        WP[t] * 0.6 + WP[m] * 0.4 + u.x * D.out + n.x * 0.012,
        WP[t + 1] * 0.6 + WP[m + 1] * 0.4 + u.y * D.out + n.y * 0.012,
        WP[t + 2] * 0.6 + WP[m + 2] * 0.4 + u.z * D.out + n.z * 0.012,
        q,
      );
      return;
    }
    plain(a, s, h, c);
  };
  const _mv = new V3(),
    _mx = new V3(),
    _mz = new V3(),
    _mq = new THREE.Quaternion(),
    _mr = new THREE.Quaternion(),
    _mm = new M4();
  /* where a thing of somebody's hand is, for the lens: a.where('photo') = its middle, in the metres that count now */ {
    const f = CINE.show;
    let now = null;
    CINE.show = function (k, x, y, z, q, s) {
      if (now) {
        /* while it goes from one to the other it stands between both hands, the same place for him and for her */ const G = now.ges.find(
            g => g.k === 'meet' && g.thing === k && g.dir,
          ),
          K = G ? smooth(0.55, 1, G.wk || 0) : 0;
        if (K > 0) {
          const P = G.P(),
            d = G.dir(),
            Y = _mv.set(d[0], 0.12, d[1]).normalize(),
            X = _mx.set(0, 1, 0).addScaledVector(Y, -Y.y).normalize(),
            Z = _mz.crossVectors(X, Y);
          x = lerp(x, P[0], K);
          y = lerp(y, P[1], K);
          z = lerp(z, P[2], K);
          q = _mq.copy(q).slerp(_mr.setFromRotationMatrix(_mm.makeBasis(X, Y, Z)), K);
        }
        if (now.buzz && k === 'phoneR') {
          const t = GU.uTime.value;
          if (t % 1.0 < 0.52) {
            x += 0.0011 * Math.sin(t * 331);
            z += 0.0011 * Math.cos(t * 287);
          }
        }
        (now.pr || (now.pr = {}))[k] = STAGE.F ? STAGE.inn([x, y, z]) : [x, y, z];
        now.prL = !!STAGE.F;
      }
      f.call(this, k, x, y, z, q, s);
      if (k === 'phoneV') f.call(this, 'phone', x, y, z, q, s); /* the glass with the picture lies on the body of the telephone */
    };
    const g = placeProp;
    placeProp = function (a, s, h, c) {
      now = a;
      try {
        g(a, s, h, c);
      } finally {
        now = null;
      }
    };
  }
  /* the hollow of a hand in the last picture, for a lens that looks at hands: a.palm('R') */ {
    const f = Actor.prototype.post;
    Actor.prototype.post = function (c) {
      f.call(this, c);
      const H = this.pm || (this.pm = {});
      for (const [k, l] of [
        ['R', false],
        ['L', true],
      ]) {
        const b = l ? 9 : 13,
          p = hollow(l),
          o = [0, 0, 0];
        if (!p) continue;
        qv(o, 0, WQ, b * 4, p[0] * RS, p[1] * RS, p[2] * RS);
        const w = [WP[b * 3] + o[0], WP[b * 3 + 1] + o[1], WP[b * 3 + 2] + o[2]];
        H[k] = this.ab && STAGE.F ? STAGE.inn(w) : w;
      }
      this.pmL = !!(this.ab && STAGE.F);
    };
    Actor.prototype.palm = function (k) {
      const p = this.pm && this.pm[k];
      if (!p) return null;
      return this.pmL && STAGE.F && !STAGE.in ? STAGE.out(p) : p;
    };
  }
  Actor.prototype.where = function (k) {
    const p = this.pr && this.pr[k];
    if (!p) return null;
    return this.prL && STAGE.F && !STAGE.in ? STAGE.out(p) : p;
  };
}

/* on a floor that moves nobody's feet are held fast to a point of the world */ if (typeof feet === 'function') {
  const f = feet;
  feet = function (c, b, m, g) {
    return c.aboard ? f(c, b, 0, false) : f(c, b, m, g);
  };
}

/* ---------- a body that is alive ---------- */
const VMOUTH = {
  a: [0, 1],
  e: [0.3, 0.8],
  i: [0.42, 0.45],
  o: [-0.42, 0.85],
  u: [-0.62, 0.45],
  x: [0.08, 0.7],
}; /* corners of the mouth, opening */
{
  const A = Actor.prototype,
    oldLive = A.live,
    oldPre = A.pre,
    oldSpeak = A.speak;
  /* the words of a line: which syllables carry the weight, where a thought ends */
  {
    const h = A.hush;
    A.hush = function () {
      if (this.sp && typeof FACE !== 'undefined' && FACE.hush) FACE.hush(this.b);
      return h.call(this);
    };
  }
  A.speak = function (P) {
    oldSpeak.call(this, P);
    const S = P.syl,
      R = RNG((S.length * 97 + (this.C.seed || 1) * 13) | 0),
      ac = [],
      en = [];
    let n = 9;
    for (let i = 0; i < S.length; i++) {
      const s = S[i];
      if (s[4]) n++;
      if (s[4] && n > 1 && (s[2] > 0.72 || n > 3) && R() < 0.62) {
        ac.push([s[0] + s[1] * 0.4, 0.55 + 0.45 * R()]);
        n = 0;
      }
      if (i + 1 < S.length && S[i + 1][0] - s[0] - s[1] > 0.12) en.push(s[0] + s[1]);
    }
    this.sp.ac = ac;
    this.sp.en = en;
    this.sp.away = R() < 0.5 ? 0.25 + R() * 0.7 : 0;
    this.blinkIn = 0.05;
    if (typeof FACE !== 'undefined' && FACE.say) FACE.say(this.b, (P.ch || []).map(q => q.txt).join(' '), P.dur, SUBS.li);
    return this;
  };
  /* who has a face with muscles of its own (13bc): there mood and speech are asked for, not painted on */ A.ownFace = function (c) {
    return !!(this.hero && typeof NEARP !== 'undefined' && NEARP.on && typeof FACE !== 'undefined' && FACE.say);
  };
  const G = (t, m, w) => {
    const q = (t - m) / w;
    return Math.exp(-q * q);
  };
  /* wet, not varnished: rain gives a face in a film a shine, under a roof it is dry, whatever happened in play a minute ago. A film that wants something else sets a.p.wetK itself */
  const roofed = a => {
      if (typeof RTH !== 'undefined' && typeof rtL === 'function') {
        const [u, v] = rtL(a.x, a.z);
        if (u > RTH.rm[0] - 0.3 && u < RTH.rm[1] + 0.3 && v > -RTH.rm[2] - 0.3 && v < 0.2) return true;
      }
      return typeof WX !== 'undefined' && (WX.open ?? 1) < 0.5;
    },
    wetness = (a, S) => {
      const p = a.p;
      p.wetA = S;
      if (p.wetK === undefined)
        p.wetK = typeof WX !== 'undefined' && WX.rain > 0.2 ? (roofed(a) ? 0.06 : 0.34) : p.nf ? Math.min(p.nf.wet, 0.12) : 0;
      if (p.nf) p.nf.wet = p.wetK;
      S.undo.push(() => {
        p.wetK = p.wetA = undefined;
      });
    };
  /* hands that are busy at a certain place keep the feet where they are (a.fix = 1 does the same for a whole scene) */ const FEET =
    new Set(['meet', 'touch', 'hug', 'wash', 'wipe', 'read']);
  /* does he turn his feet for something that lies a radians to the side of him? */ A.turns = function (a, who) {
    return (
      Math.abs(a) > (who ? 0.95 : 1.45) &&
      this.b.st === 'idle' &&
      !this.path &&
      !this.bed &&
      !this.seat &&
      !this.anim &&
      !this.fix &&
      !this.ges.some(g => FEET.has(g.k))
    );
  };
  /* which way his face will point when he looks in the direction y (in the world): neck, shoulders and feet taken together */ A.headTo =
    function (y, who) {
      const c = this.b,
        P = this.path,
        p = P && P.pts[P.i],
        b = p && hyp(p[0] - c.x, p[1] - c.z) > 0.3 ? Math.atan2(p[0] - c.x, p[1] - c.z) : c.yaw + (c.dyaw || 0),
        a = wrapA(y - b);
      if (this.turns(a, who)) return y - Math.sign(a) * 0.05;
      return Math.abs(a) > 2.3 ? b : b + clamp(a, -1.15, 1.15) * 0.84;
    };
  A.live = function (dt, c) {
    if (!ACT.on) return oldLive.call(this, dt, c);
    const S = CINE.S;
    if (S && this.p && this.p.wetA !== S) wetness(this, S);
    if (c.st === 'drive') this.t += dt;
    const N =
      this.N ||
      (this.N = {
        hv: this.hv,
        hp: this.hp,
        vy: 0,
        vp: 0,
        tw: 0,
        gt: 2 + fxr() * 3,
        gx: 0,
        gy: 0,
        gd: 0,
        nod: 0,
        bl: 0,
        bt: 1 + fxr() * 3,
        wt: fxr() < 0.5 ? 0.8 : -0.8,
        w: 0,
        wn: 4 + fxr() * 5,
        tilt: 0,
        tl: 0,
        f: [0, 0, 0, 0, 0],
      });
    const sp = this.sp,
      F = S && S.focus,
      hears = F && F !== this && F.sp,
      busy = (this.h.R && this.h.R.pose === 'read') || this.ges.some(g => g.k === 'wash' || g.k === 'read');
    let T = this.look;
    if (typeof T === 'function') T = T();
    if (T === undefined && S) T = S.focus === this ? S.to : S.focus;
    if (T === 'cam') T = [camera.position.x, camera.position.y, camera.position.z];
    else if (T === 'me') T = [PL.x, PL.y + (PL.on ? 1.2 : 1.62), PL.z];
    let a = 0,
      b = 0,
      aim = null;
    if (T && T !== this) {
      const e = T instanceof Actor ? T.eye() : T.length ? T : [T.x, (T.y || 0) + 1.3, T.z],
        m = this.eye(),
        dx = e[0] - m[0],
        dz = e[2] - m[2];
      aim = e;
      a = wrapA(Math.atan2(dx, dz) - c.yaw - (c.dyaw || 0));
      /* what the neck cannot do the feet do: he turns to whom he talks or listens to, and stays a little open to the others */ if (
        S &&
        this.turns(a, T instanceof Actor)
      ) {
        if ((this.ft = (this.ft || 0) + dt) > 0.2) {
          this.face = c.yaw + a - Math.sign(a) * 0.3;
          this.ft = -1.5;
        }
      } else this.ft = Math.min(0, (this.ft || 0) + dt);
      b = -Math.atan2(e[1] - m[1], Math.max(0.3, hyp(dx, dz)));
      if (Math.abs(a) > 2.3) {
        a = 0;
        b = 0;
      }
    }
    /* he looks away to find a word, down when it costs him something, and back for the word that counts; whoever listens looks away less and shorter */
    if ((N.gd -= dt) <= 0) {
      N.gx = N.gy = 0;
      if ((N.gt -= dt) < 0) {
        const q = fxr();
        N.gt = sp ? 1.6 + fxr() * 2.6 : hears ? 2.6 + fxr() * 4 : 2 + fxr() * 4;
        N.gd = sp ? 0.5 + fxr() * 0.8 : 0.35 + fxr() * 0.6;
        N.gx = (fxr() < 0.5 ? -1 : 1) * (0.1 + fxr() * (sp ? 0.26 : 0.16));
        N.gy = q < 0.55 ? 0.06 + fxr() * 0.14 : -0.05 * fxr();
      }
    }
    let gx = N.gx,
      gy = N.gy;
    if (sp && sp.away && sp.t < sp.away) {
      gx = (this.C.seed || 1) % 2 ? 0.24 : -0.24;
      gy = 0.09;
    }
    if (busy || this.still) gx = gy = 0;
    if ((this.sacT -= dt) < 0) {
      this.sacT = 0.6 + fxr() * 1.8;
      const k = sp ? 0.055 : 0.03;
      this.sx = (fxr() - 0.5) * 2 * k;
      this.sy = (fxr() - 0.45) * k;
    }
    const low = T && T !== this && this.anim && /squat|crouch|sit/.test(this.anim) && CINE.n - this.hn < 4;
    this.hb = low ? clamp((this.hb || 0) + (-b - Math.asin(clamp(this.dir[1], -1, 1))) * dt * 3, -0.1, 1.0) : damp(this.hb || 0, 0, 4, dt);
    const lim = c.st === 'drive' ? 0.8 : this.h.R && this.h.R.pose === 'ear' ? 0.55 : 1.15;
    a = clamp(a, -lim, lim);
    const over = Math.abs(a) > 0.62 ? (Math.abs(a) - 0.62) * Math.sign(a) * 0.8 : 0;
    N.tw = damp(N.tw, over + (sp ? 0.05 * Math.sin(this.t * 0.9) : 0), 2.6, dt);
    this.tw = N.tw;
    /* the word that counts goes through the head: a short dip, a lifted brow */ let nk = 0,
      br = 0;
    if (sp) {
      sp.t += dt;
      for (const [t, k] of sp.ac || []) {
        nk += G(sp.t, t, 0.1) * k;
        br += G(sp.t, t - 0.05, 0.17) * k;
      }
    }
    if (hears && !busy) {
      for (const e of F.sp.en || [])
        if (F.sp.t > e && F.sp.t < e + dt * 1.5 && fxr() < 0.42) {
          N.nod = 0.75;
          N.nk = 0.5 + fxr() * 0.5;
        }
    }
    if (N.nod > 0) {
      N.nod -= dt;
      nk += Math.max(0, Math.sin((0.75 - N.nod) * 9.2)) * 0.62 * N.nk;
    }
    /* the head is a weight on a spring: it sets out softly, arrives softly, and the shoulders come after it */ let wa =
        a * 0.84 - N.tw + this.sx + gx,
      wb = clamp(b, -0.5, 0.55) * 0.8 - this.hb + this.sy + gy + 0.048 * nk;
    /* the captured clip carries a head of its own, as a rule a few degrees off. Where he really looks is compared with where he should, and the difference goes within half a second: else the eyes would have to make up for it, and show their white */
    if (aim && !low && this.hn > CINE.n - 3 && !this.ges.some(g => FEET.has(g.k) || g.k === 'neck')) {
      const d = this.dir,
        cy = N.cy || 0,
        cp = N.cp || 0,
        ky = wrapA(c.yaw + (c.dyaw || 0) + N.hv - cy + N.tw - Math.atan2(d[0], d[2])),
        kp = N.hp - cp + Math.asin(clamp(d[1], -1, 1));
      N.cy = clamp(cy + clamp(ky, -0.6, 0.6) * dt * 2.2, -0.42, 0.42);
      N.cp = clamp(cp + clamp(kp, -0.4, 0.4) * dt * 1.4, -0.22, 0.22);
    } else {
      N.cy = damp(N.cy || 0, 0, 1.5, dt);
      N.cp = damp(N.cp || 0, 0, 1.5, dt);
    }
    wa += N.cy;
    wb += N.cp;
    const W = 9.5,
      h = Math.min(dt, 0.05);
    for (let i = 0; i < 2; i++) {
      N.vy += ((W * W * (wa - N.hv) - 2 * W * 0.95 * N.vy) * h) / 2;
      N.vp += ((W * W * 1.6 * (wb - N.hp) - 2 * W * 1.2 * N.vp) * h) / 2;
      N.hv += (N.vy * h) / 2;
      N.hp += (N.vp * h) / 2;
    }
    this.hv = N.hv;
    this.hp = N.hp;
    if ((N.tl -= dt) < 0) {
      N.tl = 2.5 + fxr() * 4;
      N.tq = (fxr() - 0.5) * (hears ? 0.15 : 0.09);
    }
    N.tilt = damp(N.tilt, N.tq || 0, 2.2, dt);
    this.hr = N.tilt + (sp ? 0.02 * Math.sin(this.t * 1.3 + (this.C.seed || 0)) : 0);
    c.hv = this.hv;
    /* the eyes go a little further than the head, never into the corner */ if (aim) {
      const m = this.eye(),
        dx = aim[0] - m[0],
        dz = aim[2] - m[2],
        r = wrapA(Math.atan2(dx, dz) - c.yaw - (c.dyaw || 0) - N.hv + (N.cy || 0) - N.tw);
      if (Math.abs(r) > 0.36) {
        const y = c.yaw + (c.dyaw || 0) + N.hv - (N.cy || 0) + N.tw + 0.36 * Math.sign(r),
          l = Math.min(4, hyp(dx, dz));
        aim = Math.abs(r) > 1.7 ? null : [m[0] + Math.sin(y) * l, aim[1], m[2] + Math.cos(y) * l];
      }
    }
    if (typeof FACE !== 'undefined' && FACE.look)
      FACE.look(
        c,
        aim && !(gx || gy) ? aim : aim ? [aim[0] + Math.cos(c.yaw) * gx * 3, aim[1] - gy * 3, aim[2] - Math.sin(c.yaw) * gx * 3] : null,
      );
    let j = 0,
      v = null;
    if (sp) {
      j = SUBS.mouth(sp.s, sp.t);
      const q = sp.s[sp.s.i || 0];
      if (j > 0.02 && q) v = q[3];
    }
    this.jaw = damp(this.jaw, j * (v ? VMOUTH[v][1] : 1) * 1.25, 30, dt);
    /* blinking: when a line starts, when a thought ends, when the head turns far, and now and then */ if (
      (this.blinkIn = (this.blinkIn ?? 9) - dt) < 0
    ) {
      this.blinkIn = 9;
      N.bt = 0;
    }
    if (hears && F.sp.en && F.sp.en.some(e => F.sp.t > e && F.sp.t < e + dt * 1.5) && fxr() < 0.35) N.bt = 0;
    if (Math.abs(N.vy) > 1.6 && N.bt > 0.6) N.bt = 0;
    if ((N.bt -= dt) <= 0 && N.bl <= 0) {
      N.bl = 0.27;
      N.bt = (sp ? 1.8 : 2.8) + fxr() * 3;
    }
    if (N.bl > 0) N.bl -= dt;
    const bq = 0.27 - N.bl;
    this.blk = N.bl > 0 ? (bq < 0.07 ? bq / 0.07 : bq < 0.11 ? 1 : Math.max(0, 1 - (bq - 0.11) / 0.16)) : 0;
    if (this.shutT > 0 || this.shutK > 0.01) {
      this.shutT -= dt;
      this.shutK = damp(this.shutK || 0, this.shutT > 0 ? 1 : 0, 9, dt);
      this.blk = Math.max(this.blk, this.shutK);
    }
    /* from one leg to the other */ if ((N.wn -= dt) < 0) {
      N.wn = 4.5 + fxr() * 7;
      N.wt = -Math.sign(N.wt || 1) * (0.55 + fxr() * 0.45);
    }
    const wq = this.wg ?? N.wt;
    this.wg = undefined;
    N.w = damp(N.w, c.st === 'idle' && Math.abs(c.sp || 0) < 0.1 ? wq : 0, 1.7, dt);
    /* the face: a mood of its own, and what the words do to it */ const own_ = this.ownFace(c),
      M0 = own_ ? [0, 0, 0, 0, 0] : FACES[this.mood] || (sp && FACES[sp.face]) || FACES.neutral,
      mk = this.moodK ?? 0.8,
      f = N.f,
      vm = v && !own_ ? VMOUTH[v] : null,
      wantF = [
        M0[0] * mk + (vm ? vm[0] * Math.min(1, j * 1.6) : 0) + (hears && F.mood === 'friendly' ? 0.15 : 0),
        M0[1] * mk + br * 0.75 + (sp && SUBS.cur && SUBS.cur.q && sp.t > sp.d - 0.9 ? 0.45 : 0),
        M0[2] * mk,
        M0[3] * mk * 0.6 + (vm && (v === 'o' || v === 'u') ? 0.12 * j : 0),
        M0[4] * mk + (busy ? 0.3 : 0) + 0.1,
      ];
    for (let i = 0; i < 5; i++) f[i] = damp(f[i], wantF[i], i === 0 && vm ? 20 : 8, dt);
    /* nobody lets both arms hang for long: a pocket, a hip, folded arms, one hand in the other; and whoever talks underlines a word now and then */
    if (c.st === 'idle' && !this.path && !this.anim && !this.ab && !this.noRest) {
      const own = this.ges.some(g => !g.rest && g.k !== 'beat'),
        free = !own && !this.h.R && !this.h.L;
      if (!free) {
        for (const g of this.ges) if (g.rest) g.d = Math.min(g.d, g.t + g.out);
        N.rt = 1.2 + fxr() * 2;
      } else if ((N.rt = (N.rt ?? 0.4 + fxr() * 1.6) - dt) < 0) {
        const L =
            this.C.rest ||
            (c.o.k === 'f'
              ? ['clasp', 'elbow', 'fold', 'clasp']
              : (this.C.seed || 0) % 3 === 0
                ? ['pocket', 'fold', 'pocket']
                : ['hips1', 'pocket', 'clasp', 'fold']),
          w = L[(N.ri = (N.ri ?? (this.C.seed || 0)) + 1) % L.length],
          d = 9 + fxr() * 10,
          one = fxr() < 0.5 ? 'R' : 'L';
        N.rt = d + (fxr() < 0.35 ? 2.5 : 0);
        this.g(w === 'hips1' ? 'hips' : w, { d, in: 0.7, out: 0.6, rest: 1, one: w === 'hips1' || w === 'pocket' ? one : undefined });
        N.beat = one === 'R' ? 'L' : 'R';
      }
      if (sp && !own)
        for (const [at, w] of sp.ac || [])
          if (sp.t > at - 0.16 && sp.t - dt <= at - 0.16 && w > 0.7 && fxr() < 0.55) {
            const s = !this.h[N.beat || 'R'] ? N.beat || 'R' : this.h.R ? 'L' : 'R';
            if (!this.h[s] && !this.ges.some(g => g.k === 'beat' || (g.rest && !g.one)))
              this.g('beat', { side: s, d: 0.85 + fxr() * 0.5, z: w });
          }
    }
    for (const q of this.ges) q.t += dt;
    this.ges = this.ges.filter(q => q.t < q.d);
    const H = this.h.R || this.h.L;
    if (H && CINE.prop[H.k] && CINE.prop[H.k].sip && !sp && c.st !== 'walk') {
      this.sip -= dt;
      if (this.sip < -1.7) this.sip = 4 + fxr() * 5;
    }
  };
  A.pre = function (c) {
    if (ACT.on && this.N) {
      const N = this.N,
        w = N.w,
        s = this.t;
      c.blk = this.blk;
      if (Math.abs(w) > 0.01) {
        /* over the leg that carries: hip out and up, shoulders the other way, head upright */ c.rp[0] += w * 0.034;
        c.dip = (c.dip || 0) - Math.abs(w) * 0.007;
        adj(0, 0, 0, 1, w * 0.05);
        adj(1, 0, 0, 1, -w * 0.035);
        adj(2, 0, 0, 1, -w * 0.03);
        adj(3, 0, 0, 1, -w * 0.022);
        adj(4, 0, 0, 1, w * 0.022);
        adj(0, 0, 1, 0, w * 0.05);
      }
      const br = Math.sin(s * TAU * (this.sp ? 0.34 : 0.25) + (this.C.seed || 0));
      adj(3, 1, 0, 0, -0.013 * br * (this.winded || 1));
      adj(6, 0, 0, 1, 0.014 * br);
      adj(10, 0, 0, 1, -0.014 * br);
      if (this.lean) bendF(this.lean);
    }
    oldPre.call(this, c);
  };
  /* the older faces of 13b have five movements; the faces of 13bc take the same mood by name */
  A.feel = function (m, k = 0.8) {
    this.mood = m;
    this.moodK = k;
    if (typeof FACE !== 'undefined' && FACE.set) FACE.set(this.b, m, 1e3, k);
    return this;
  };
  HOOK.load.push(() => {
    const f = packFace;
    packFace = function (c) {
      const a = c.cine;
      if (!a || !a.N || !CINE.on || !ACT.on) return f(c);
      f(c);
      let v = 0;
      for (let i = 4; i >= 0; i--) {
        const n = Math.round(clamp(a.N.f[i], -1, 1) * 7);
        v = v * 16 + (n < 0 ? n + 16 : n);
      }
      return v;
    };
  });
}
/* which clip carries the body: on the telephone everybody stands the way people stand who telephone */
{
  const c0 = Actor.prototype.clip;
  Actor.prototype.clip = function (c) {
    if (c.st === 'idle' && !this.anim && this.h.R && this.h.R.pose === 'ear') return c.o.k === 'f' ? 'fcall' : 'call';
    return c0.call(this, c);
  };
}

/* ---------- a thing goes from hand to hand ----------
   both hands meet at one point; for a moment both hold it; then it belongs to the other one. S.pass returns at once and yields nothing: how long it takes is what it returns */
Film.prototype.pass = function (a, b, k, o = {}) {
  if (typeof a === 'string') a = this.A[a];
  if (typeof b === 'string') b = this.A[b];
  const ha = o.from || (a.h.L && a.h.L.k === k ? 'L' : 'R'),
    hb = o.to || 'R',
    t = o.t ?? 0.62,
    hold = o.hold ?? 0.26,
    M = () => {
      const x = lerp(a.x, b.x, o.at ?? 0.5),
        z = lerp(a.z, b.z, o.at ?? 0.5),
        s = o.side || 0,
        l = hyp(b.x - a.x, b.z - a.z) || 1;
      return [x + ((b.z - a.z) / l) * s, Math.min(a.y, b.y) + (o.y ?? 1.12) * Math.min(a.size, b.size), z - ((b.x - a.x) / l) * s];
    };
  if (!a.h[ha]) a.hold(ha, k);
  const len = CINE.prop[k].len ?? 0.1,
    dir = () => {
      const l = hyp(b.x - a.x, b.z - a.z) || 1;
      return [(b.x - a.x) / l, (b.z - a.z) / l];
    },
    g = { P: M, side: ha, up: true, back: len, thing: k, dir, d: t + hold + 0.55 };
  a.g('meet', g);
  this.later(t * 0.38, () => b.g('meet', { P: M, side: hb, up: false, back: len, thing: k, dir, d: t * 0.62 + hold + 0.62 }));
  this.later(t + hold * 0.55, () => {
    a.hold(ha, null);
    b.hold(hb, k, o.pose);
    if (o.sfx) SFX(o.sfx);
    if (o.then) o.then();
  });
  return t + hold + 0.6;
};

/* a pen writes from one point of a page to another, word by word, in o.d seconds; what it leaves behind is a matter for whoever paints the page. S.write(a, from, to, { d: 4 }) returns where the point is now, for the lens */
CINE.prop.pen = {
  pose: 'low',
  pen: 1,
  g(g) {
    g.mat(K.plastic, 0x20407e, 0.35);
    g.lathe(
      0,
      0,
      [
        [0.0009, 0],
        [0.0022, 0.008],
        [0.004, 0.018],
        [0.0043, 0.034],
        [0.0043, 0.118],
        [0.004, 0.121],
      ],
      12,
    );
    g.mat(K.plastic, 0x14181f, 0.3);
    g.lathe(
      0,
      0,
      [
        [0.004, 0.121],
        [0.0046, 0.123],
        [0.0046, 0.143],
        [0.003, 0.146],
      ],
      12,
    );
    g.box(0.004, 0.108, -0.0012, 0.0056, 0.142, 0.0012);
  },
};
Film.prototype.write = function (a, A, B, o = {}) {
  if (typeof a === 'string') a = this.A[a];
  const d = o.d ?? 4,
    t0 = this.t,
    R = RNG(o.seed || 7),
    W = [];
  let x = 0;
  while (x < 1) {
    const l = 0.09 + R() * 0.15;
    W.push([x, Math.min(1, x + l)]);
    x += l + 0.04;
  }
  const dx = B[0] - A[0],
    dz = B[2] - A[2],
    l = hyp(dx, dz) || 1,
    ux = dx / l,
    uz = dz / l;
  const tip = () => {
    const t = this.t - t0 - 0.3,
      q = clamp(t / d, 0, 1),
      on = q > 0 && q < 1 && W.some(w => q >= w[0] && q <= w[1]),
      s = t * 27,
      k = on ? 0.0019 * Math.sin(s) * (1 + 0.5 * Math.sin(s * 0.37)) : 0,
      e = on ? 0.0011 * Math.cos(s * 0.93) : 0;
    return [lerp(A[0], B[0], q) + ux * e - uz * k, lerp(A[1], B[1], q) + (on ? 0.0006 : 0.0065), lerp(A[2], B[2], q) + uz * e + ux * k];
  };
  const V = (f, r, u) => {
    const y = a.b.yaw,
      s = Math.sin(y),
      c = Math.cos(y);
    return [s * f - c * r, u, c * f + s * r];
  }; /* ahead, to his right, up */
  a.hold('R', 'pen');
  a.g('touch', {
    side: 'R',
    d: d + (o.rest ?? 0.8),
    in: 0.3,
    out: 0.5,
    tip,
    bend: o.bend ?? 0.2,
    P: () => {
      const T = tip(),
        v = V(-0.072, 0.044, 0.054);
      return [T[0] + v[0], T[1] + v[1], T[2] + v[2]];
    },
    n: () => V(0.05, -0.9, -0.36),
    f: () => V(0.84, -0.2, -0.34),
    cu: [0.46, 0.42, 0.54, 0.66, 0.74],
    pole: [-0.7, -1, -0.35],
  });
  return tip;
};

/* eyes closed for s seconds: a long embrace, a smell, a memory. mix = other muscles of the face with it (names in 13bc) */
Actor.prototype.eyesShut = function (s = 1.5, mix) {
  this.shutT = s;
  if (typeof FACE !== 'undefined' && FACE.set) {
    const m = this.mood,
      k = this.moodK;
    FACE.set(this.b, Object.assign({ lidU: 1.62, browIn: 0.4, cheek: 0.3, smile: 0.16 }, mix), s + 0.4, 1);
    if (CINE.S)
      CINE.S.later(s, () => {
        if (this.mood === m) this.feel(m || 'neutral', k ?? 0.8);
      });
  }
  return this;
};
/* whoever is put somewhere no longer sits on the cart or in the cab where he was stowed before */
{
  const f = Actor.prototype.put;
  Actor.prototype.put = function (...x) {
    if (this.bed) {
      this.bed = null;
      this.anim = null;
      if (typeof idleBrain !== 'undefined') this.p.brain = CINE.on ? actBrain : idleBrain;
    }
    return f.apply(this, x);
  };
}
/* he looks at what he holds; before it is really in his hand, at the place where it will be: a.look = a.atHand('paper') */
Actor.prototype.atHand = function (k) {
  return () => {
    const p = this.where(k);
    if (p) return p;
    const y = this.b.yaw,
      e = this.eye();
    return [e[0] + Math.sin(y) * 0.38, e[1] - 0.32, e[2] + Math.cos(y) * 0.38];
  };
};
/* one of the small captured habits of 13ce over whatever he is doing: 'hair', 'pendant', 'wipe', 'shoulder', 'neckCrack' ... */
Actor.prototype.habit = function (name, o) {
  if (typeof MOVE !== 'undefined' && MOVE.gesture) MOVE.gesture(this.b, name, o);
  return this;
};
/* an umbrella goes back over the shoulder and is forgotten: it tips, falls behind him and stays lying on its rim. S.toss(a, { side: 'L' }) */
Film.prototype.toss = function (a, o = {}) {
  if (typeof a === 'string') a = this.A[a];
  const side = o.side || 'L',
    h = a.h[side];
  if (!h || !CINE.prop[h.k].stick) return null;
  const k = h.k,
    from = a.ub ?? 0.17,
    old = this.tick,
    X = new V3(1, 0, 0),
    Y = new V3(0, 1, 0),
    Q = new THREE.Quaternion(),
    R = { thing: null };
  let t = 0,
    y0 = 0,
    vy = 0.5,
    tip = 0,
    land = 0,
    yaw = 0;
  this.tick = dt => {
    if (old) old.call(this, dt);
    if (land > 1.2) return;
    t += dt;
    let T = R.thing;
    if (!T) {
      a.ub = lerp(from, 1.05, smooth(0, 0.36, t));
      if (t < 0.36) return;
      const p = a.where(k) || [a.x, a.y + 1.35, a.z];
      yaw = a.b.yaw;
      a.hold(side, null);
      a.ub = undefined;
      T = R.thing = this.prop(k, p[0], p[2], yaw, p[1]);
      y0 = Math.max(0, groundAt(p[0], p[2], 0.5)) + 0.068;
      tip = 1.05;
    } else if (!land) {
      vy -= 6.2 * dt;
      T.y += vy * dt;
      T.x -= Math.sin(yaw) * 0.55 * dt;
      T.z -= Math.cos(yaw) * 0.55 * dt;
      tip += 0.35 * dt;
      if (T.y <= y0) {
        T.y = y0;
        land = 1e-3;
        SFX('paper');
        SFX('click');
      }
    } else {
      land += dt;
      tip = 1.024 + 0.16 * Math.exp(-5 * land) * Math.cos(land * 15);
    }
    T.q
      .setFromAxisAngle(Y, yaw)
      .multiply(Q.setFromAxisAngle(X, -tip))
      .multiply(Q.setFromAxisAngle(Y, 0.5 * smooth(0, 1.2, land)));
  };
  return R;
};

/* two people step up to each other and embrace. o.d = how long, o.hold = after how many seconds the scene goes on while they still hold each other */
/* the last centimetres to an exact place: a mark counts as reached a hand's breadth before it */
Film.prototype.nudge = function (a, x, z, t = 0.6) {
  const old = this.tick,
    q = a.hero ? PL : a.p;
  let n = 0;
  this.tick = dt => {
    if (old) old.call(this, dt);
    if (n > t || a.path) return;
    n += dt;
    const k = 1 - Math.exp(-9 * dt);
    q.x += (x - q.x) * k;
    q.z += (z - q.z) * k;
    if (a.hero) syncPerson();
  };
};
Film.prototype.embrace = function* (a, b, o = {}) {
  if (typeof a === 'string') a = this.A[a];
  if (typeof b === 'string') b = this.A[b];
  const l = hyp(b.x - a.x, b.z - a.z) || 1,
    ux = (b.x - a.x) / l,
    uz = (b.z - a.z) / l,
    y = Math.atan2(ux, uz),
    k = o.meet ?? 0.5,
    mx = lerp(a.x, b.x, k),
    mz = lerp(a.z, b.z, k),
    D = 0.145,
    s = 0.088,
    A = [mx - ux * D + uz * s, mz - uz * D - ux * s],
    B = [mx + ux * D - uz * s, mz + uz * D + ux * s];
  /* everybody half a hand's breadth to his own left: so the heads come beside each other */ a.walk(A[0], A[1], { sp: 0.9 });
  b.walk(B[0], B[1], { sp: 0.9 });
  a.look = b;
  b.look = a;
  yield* this.until(this.there(a, b), 2.2);
  this.nudge(a, ...A);
  this.nudge(b, ...B);
  a.face = y;
  b.face = y + PI;
  const far = (p, d) => [p.x + ux * d, p.y + 1.45, p.z + uz * d];
  a.look = far(a, 3);
  b.look = far(b, -3);
  const d = o.d ?? 3;
  a.g('hug', { at: b, d });
  b.g('hug', { at: a, d: d + 0.12 });
  this.later(d - 0.2, () => {
    a.look = b.look = undefined;
  });
  yield o.hold ?? 1.5;
};

/* ---------- cutting on speech ----------
   say(id, line, { shot, cut, re, face, look, g, at, gap }):
     cut  = seconds after the voice begins at which its face is shown (below zero: he is seen before he speaks); left out: varies by itself
     re   = seconds, or a share of the line below 1, at which the listener is shown while the line goes on; or [when, shot]
     on   = { .3: fn } things that happen at a share of the line */
{
  const P = Film.prototype;
  /* who is in the picture */ P.shows = function () {
    return (CINE.shot && CINE.shot.a) || null;
  };
  P.say = function* (id, L, o = {}) {
    const a = o.vo ? null : this.A[id] || null,
      to = o.to ? this.A[o.to] : a ? this.other(a) : null,
      on = this.shows(),
      n = (this.nSay = (this.nSay || 0) + 1),
      R = this.rnd || (this.rnd = RNG([...this.name].reduce((q, c) => (q * 31 + c.charCodeAt(0)) | 0, 7) >>> 0));
    const shot = o.shot || null;
    let late = o.cut;
    const pick = () => a && this.cov && !o.stay && !o.shot;
    let auto = pick();
    if (auto && on === a && !o.k && CINE.shot.t < 5.5) auto = false;
    /* he is in the picture already: the reaction to the line before has become his own shot */ if (late === undefined)
      late = auto && on && this.was && this.was !== a ? (R() < 0.6 ? 0.18 + R() * 0.42 : 0) : 0;
    const go = () => {
      if (shot) this.cut(shot);
      else if (auto) this.cover(a, to, o);
    };
    if (late <= 0) {
      go();
      if (late < 0) {
        this.focus = this.was || a;
        yield -late;
      }
    }
    this.focus = a;
    this.to = to;
    const Q = SUBS.show(id, L, o);
    if (a) {
      a.speak(Q);
      if (o.face) a.feel(o.face, o.fk ?? 0.8);
      if (CINE.mood) CINE.mood.play(this, a, Array.isArray(L) ? L[0] : L, Q.dur, !!o.face);
      if (a.sp) a.sp.face = o.face;
    }
    if (o.look !== undefined && a) a.look = o.look;
    if (late > 0) this.later(Math.min(late, Q.dur * 0.5), go);
    if (o.g && a) {
      const f = () => a.g(o.g, Object.assign({ at: to }, o.go));
      o.at ? this.later(o.at * Q.dur, f) : f();
    }
    if (o.on) for (const k in o.on) this.later(+k * Q.dur, o.on[k]);
    const T0 = CINE.cuts || 0;
    if (o.re !== undefined && o.re !== null) {
      const [w, s] = Array.isArray(o.re) ? o.re : [o.re, null];
      this.later(w < 1 ? w * Q.dur : w, () => {
        const q = typeof s === 'function' ? s() : s;
        if (q) this.cut(q);
        else if (to) this.cut(this.on(to, { b: a, size: 'mcu' }));
      });
    }
    /* a long line of somebody who stands with somebody: after two thirds the listener is seen, and if it is his turn next he is already there */ else if (
      auto &&
      to &&
      a &&
      Q.dur > 4.4 &&
      o.re !== null &&
      this.A[to.id] === to &&
      CINE.all.has(to) &&
      !to.seat
    )
      this.later(Q.dur * (0.58 + R() * 0.16), () => {
        if (CINE.cuts <= T0 + 1 && !this.ended) this.cut(this.on(to, { b: a, size: 'mcu', from: 36, push: 0.06 }));
      });
    yield Q.dur + (o.gap ?? 0.1 + R() * 0.22);
    if (a) a.hush();
    this.was = a || this.was;
  };
  /* over the shoulder first, nearer the longer somebody talks, now and then both */
  P.cover = function (a, b, o) {
    const n = (this.cnt[a.id] = (this.cnt[a.id] || 0) + 1),
      all = (this.nCov = (this.nCov || 0) + 1);
    if (!b) {
      this.cut(this.close(a, null, o));
      return;
    }
    if (!o.k && all % 6 === 0 && !a.seat && !b.seat) {
      this.cut(this.duo(a, b, { size: 'ms', rake: 30 }));
      return;
    }
    const k = o.k || (this.was === a ? 'close' : n % 3 === 0 ? 'close' : 'over');
    this.cut(this[k](a, b, o));
  };
  /* older shots learn whom they show, so that lamps and the operator know it too */
  const w = P.wide;
  P.wide = function (p, l, o = {}) {
    const s = w.call(this, p, l, o);
    if (l instanceof Actor) s.a = l;
    else if (o.foc instanceof Actor) s.a = o.foc;
    return s;
  };
  const c = P.car;
  P.car = function (v, p, l, o = {}) {
    const s = c.call(this, v, p, l, o);
    if (l instanceof Actor) s.a = l;
    else if (o.foc instanceof Actor) s.a = o.foc;
    return s;
  };
}
/* ---------- a director's sheet for a film whose words stand in another file ----------
   CINE.sheet.M03_end = {
     start: S => { S.lamps({ ... }); },                             lamps and finish for the whole film
     kavya1: S => ({ shot: S.on('kavya', { size: 'cu' }), re: .6 }), what goes with Kavya's first line (or 2: with the second line of the film): any option of S.say
     'both shutters up': S => S.view(...) }                         another picture instead of the one with this name; 'close raghu#2' = only the second one of that name */
CINE.sheet = CINE.sheet || {};
{
  const P = Film.prototype,
    say = P.say,
    cut = P.cut,
    ask = (S, k, ...a) => {
      const Q = CINE.sheet[S.name],
        f = Q && Q[k];
      if (!f) return null;
      try {
        return f(S, ...a);
      } catch (e) {
        console.warn('sheet of ' + S.name + ', ' + k + ': ' + e.message);
        return null;
      }
    };
  P.say = function* (id, L, o = {}) {
    const N = this.nBy || (this.nBy = {}),
      k = id + (N[id] = (N[id] || 0) + 1),
      r = ask(this, k, id) || ask(this, (this.nSay || 0) + 1, id);
    /* stay = the picture stays as it is, whatever the line itself brings along */ return yield* say.call(
      this,
      id,
      L,
      r ? Object.assign({}, o, r.stay && !r.shot ? { shot: null } : null, r) : o,
    );
  };
  P.cut = function (s) {
    if (!this.sheetOn) {
      this.sheetOn = 1;
      ask(this, 'start');
    }
    let n = '';
    if (s && s.name) {
      const C = this.nCn || (this.nCn = {});
      n = s.name + '#' + (C[s.name] = (C[s.name] || 0) + 1);
    }
    const q = (n && (ask(this, n, s) || ask(this, s.name, s))) || s,
      o = CINE.shot;
    /* the same face, as large as before and from the same side: that would be a jump and no cut. The picture that runs stays */ if (
      q &&
      o &&
      o !== q &&
      this.was_ === o &&
      q.a &&
      q.a === o.a &&
      q.b === o.b &&
      q.H &&
      o.H &&
      o.t < 12 &&
      !o.settle &&
      Math.abs(q.H - o.H) < 0.13 &&
      Math.abs((q.o.from ?? 32) - (o.o.from ?? 32)) < 16
    )
      return o;
    this.was_ = q;
    return cut.call(this, q);
  };
}
/* a car that stands on somebody's mark leaves the set as long as the film runs; it is back before the film's own end() */
{
  const P = Film.prototype,
    open = P.open,
    fin = P.finish;
  P.open = function () {
    open.call(this);
    const L = Object.values(this.A),
      away = (this.away = []);
    /* a cut has no memory: nobody carries the pose he had before the film into its first picture */ if (!this.d.now)
      for (const a of L)
        if (a.b) {
          a.b.qn = -9;
          if (a.b.kk) a.b.kk.n = -9;
        }
    for (let i = VEHS.length - 1; i >= 0; i--) {
      const v = VEHS[i];
      if (
        v === PL.on ||
        v === this.v ||
        v.gone ||
        v.ghost ||
        [...CINE.all].some(a => (a.seat && a.seat.v === v) || (a.bed && a.bed.v === v))
      )
        continue;
      const c = Math.cos(v.yaw),
        s = Math.sin(v.yaw);
      if (
        L.some(a => {
          const dx = a.x - v.x,
            dz = a.z - v.z;
          return (
            !a.seat && Math.abs(dx * c - dz * s) < v.S.hw - 0.05 && Math.abs(dx * s + dz * c) < v.S.hl - 0.05 && Math.abs(a.y - v.y0) < 1.2
          );
        })
      ) {
        VEHS.splice(i, 1);
        away.push(v);
      }
    }
    if (away.length) gridVehicles();
  };
  P.finish = function (k) {
    if (!this.ended && this.away && this.away.length) {
      for (const v of this.away) if (!v.gone && !VEHS.includes(v)) VEHS.push(v);
      this.away = null;
      gridVehicles();
    }
    return fin.call(this, k);
  };
}
/* somebody of the street crosses the picture close to the lens, dark and soft, for a third of a second: dist = metres from the lens, side = where he comes from (1 = left of the picture) */
Film.prototype.pass_by = function (dist = 1.1, side = 1, o = {}) {
  const s = CINE.shot;
  if (!s) return null;
  const r = s.f(s.t),
    dx = r[3] - r[0],
    dz = r[5] - r[2],
    l = hyp(dx, dz) || 1,
    ux = dx / l,
    uz = dz / l,
    lx = uz * side,
    lz = -ux * side,
    w = o.w ?? 1.9,
    x = r[0] + ux * dist,
    z = r[2] + uz * dist,
    p = newPerson(RNG(o.seed || (this.nSay || 0) * 77 + 5), o.kind || 0, x + lx * w, Math.max(0, groundAt(x, z, 0.5)), z + lz * w, 0),
    a = new Actor('any', p);
  p.o.umb = null;
  p.brain = actBrain;
  p.hold = p.keep = true;
  p.onWalk = true;
  PEDS.push(p);
  this.own.push(a);
  a.put(x + lx * w, z + lz * w, Math.atan2(-lx, -lz));
  a.look = null;
  a.v = o.sp || 1.35;
  a.walk(x - lx * (w + 1.5), z - lz * (w + 1.5), {
    sp: o.sp || 1.35,
    then: () => {
      const i = this.own.indexOf(a);
      if (i >= 0) this.own.splice(i, 1);
      a.leave();
    },
  });
  return a;
};
