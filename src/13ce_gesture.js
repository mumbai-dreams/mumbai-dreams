/* ============================================================
   13ce  SMALL THINGS PEOPLE DO WITH THEIR HANDS, laid over whatever the body is doing.
         MOVE.gesture(person, name, { d: seconds, k: how much 0..1 }): it comes, does its thing and goes. Names: Object.keys(GESTURES) here, and those of the streets (14f: namaste, point, shrug, stop ...)
         GESTURES.name = { d, pre(c, w, t): back, neck, shoulders; post(c, w, t): hands }, w = how much of it at this moment. Also your own habits while you stand and wait (13cb)
   ============================================================ */
const GESTURES = {},
  MOVE = {
    gesture(p, name, o = {}) {
      const G = GESTURES[name];
      if (!p) return false;
      if (!G) {
        p.mg = Object.assign({ k: name, t: 0, d: 1.6, x: p.x + Math.sin(p.yaw) * 3, z: p.z + Math.cos(p.yaw) * 3, b: 0, e: 0 }, o);
        return true;
      }
      p.ges = { G, n: name, t: 0, d: o.d || G.d, k: o.k === undefined ? 1 : o.k };
      return true;
    },
    /* is he in the middle of one? */ busy: p => !!(p && p.ges),
    drop(p) {
      const g = p && p.ges;
      if (g) g.t = Math.max(g.t, g.d - 0.3);
    },
  };
/* a point (or a direction) of the resting body, metres, x left, y up, z ahead, carried along by joint j: where it is now */
const onBody = (j, x, y, z) => {
  const b = SK.ib,
    a = j * 12,
    o = [0, 0, 0];
  qv(
    o,
    0,
    WQ,
    j * 4,
    (b[a] * x + b[a + 1] * y + b[a + 2] * z + b[a + 3]) * RS,
    (b[a + 4] * x + b[a + 5] * y + b[a + 6] * z + b[a + 7]) * RS,
    (b[a + 8] * x + b[a + 9] * y + b[a + 10] * z + b[a + 11]) * RS,
  );
  o[0] += WP[j * 3];
  o[1] += WP[j * 3 + 1];
  o[2] += WP[j * 3 + 2];
  return o;
};
const dirOn = (j, x, y, z) => {
  const b = SK.ib,
    a = j * 12,
    o = [0, 0, 0];
  qv(
    o,
    0,
    WQ,
    j * 4,
    b[a] * x + b[a + 1] * y + b[a + 2] * z,
    b[a + 4] * x + b[a + 5] * y + b[a + 6] * z,
    b[a + 8] * x + b[a + 9] * y + b[a + 10] * z,
  );
  return o;
};
const gsUnit = v => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  },
  gsFrame = (f, n) => {
    f = gsUnit(f);
    const d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
    n = gsUnit([n[0] - f[0] * d, n[1] - f[1] * d, n[2] - f[2] * d]);
    return [f, n, [f[1] * n[2] - f[2] * n[1], f[2] * n[0] - f[0] * n[2], f[0] * n[1] - f[1] * n[0]]];
  };
/* the hollow of a hand (l: the left one) on the place P of the world, fingers along f, palm looking along n (world), elbow towards pole (his own left, up, ahead), curl = how far each finger is closed, thumb first */
function palmOn(c, l, P, f, n, pole, w, curl = [0.2, 0.3, 0.3, 0.35, 0.4]) {
  if (w < 0.01) return;
  if (!FISTR) makeFists();
  const m = (l ? 31 : 46) * 3,
    p = hollow(l),
    A = gsFrame([SK.lt[m], SK.lt[m + 1], SK.lt[m + 2]], p),
    B = gsFrame(f, n),
    M = [],
    q = [0, 0, 0, 1],
    o = [0, 0, 0],
    h = l ? 9 : 13;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M.push(B[0][i] * A[0][j] + B[1][i] * A[1][j] + B[2][i] * A[2][j]);
  qFromM(q, 0, M);
  qv(o, 0, q, 0, p[0] * RS, p[1] * RS, p[2] * RS);
  reach(c, l ? 'L' : 'R', P[0] - o[0], P[1] - o[1], P[2] - o[2], pole[0], pole[1], pole[2], w, true);
  qnl(WQ, h * 4, WQ, h * 4, q, 0, w);
  if (NBn !== NB) return;
  const F = l ? LFIN : RFIN,
    S = l ? FISTL : FISTR,
    a = [0, 0, 0, 1];
  for (let i = 0; i < 15; i++) {
    const b = F[i];
    qnl(a, 0, SK.rq, b * 4, S, i * 4, curl[(i / 3) | 0]);
    qnl(c.q, b * 4, c.q, b * 4, a, 0, w);
    fkBone(b, c.q);
  }
}
/* once a frame, from 13c: time goes on, back and neck first, hands when the skeleton stands */
const GESST = new Set(['idle', 'walk', 'talk', 'listen', 'tired']),
  gesW = g => smooth(0, 0.34, g.t) * (1 - smooth(g.d - 0.42, g.d, g.t)) * g.k;
function gesPre(c) {
  const g = c.ges;
  if (g.n_ !== FN) {
    g.n_ = FN;
    g.t += Math.min(FDT, 0.05);
  }
  if (g.t >= g.d || ((Math.abs(c.sp) > 1.9 || !GESST.has(c.st)) && g.t < g.d - 0.4)) {
    if (g.t >= g.d) {
      c.ges = null;
      return;
    }
    g.t = g.d - 0.4;
  }
  if (g.G.pre) g.G.pre(c, gesW(g), g.t);
}
function gesPost(c) {
  const g = c.ges;
  if (g && g.G.post) g.G.post(c, gesW(g), g.t, g.d);
}
/* ---------- the things themselves ---------- */
const nodD = a => {
    adj(4, 1, 0, 0, a * 0.4);
    adj(5, 1, 0, 0, a * 0.6);
  },
  alongP = (K, u) => {
    /* a smooth way through points */ const n = K.length - 1,
      x = clamp(u, 0, 1) * n,
      i = Math.min(n - 1, Math.floor(x)),
      t = x - i,
      A = K[Math.max(0, i - 1)],
      B = K[i],
      C = K[i + 1],
      D = K[Math.min(n, i + 2)];
    return B.map(
      (b, k) =>
        0.5 * (2 * b + (C[k] - A[k]) * t + (2 * A[k] - 5 * b + 4 * C[k] - D[k]) * t * t + (3 * b - A[k] - 3 * C[k] + D[k]) * t * t * t),
    );
  };
/* both palms down the front of the trousers, twice: a mechanic's hands are never clean */
GESTURES.wipe = {
  d: 2.3,
  pre(c, w) {
    bendF(0.17 * w);
    nodD(0.24 * w);
  },
  post(c, w, t) {
    const s = 0.5 - 0.5 * Math.cos((TAU * (t - 0.3)) / 0.82);
    for (const l of [true, false]) {
      const m = l ? 1 : -1,
        j = l ? 14 : 18;
      palmOn(
        c,
        l,
        onBody(j, 0.168 * m, 0.8 - 0.17 * s, 0.098),
        dirOn(j, -0.1 * m, -1, 0.1),
        dirOn(j, -0.45 * m, 0, -1),
        [0.8 * m, -0.2, -1],
        w,
        [0.15, 0.12, 0.12, 0.14, 0.18],
      );
    }
  },
};
/* the right shoulder up, back and down, twice; the head leans away */
GESTURES.shoulder = {
  d: 2.5,
  pre(c, w, t) {
    const a = (TAU * (t - 0.25)) / 1.0,
      u = 0.5 - 0.5 * Math.cos(a);
    adj(10, 0, 0, 1, -0.26 * u * w);
    adj(10, 0, 1, 0, -0.2 * Math.sin(a) * w);
    adj(11, 0, 0, 1, 0.24 * u * w);
    adj(11, 0, 1, 0, 0.2 * Math.sin(a) * w);
    /* the arm goes on hanging */ adj(3, 0, 0, 1, 0.03 * u * w);
    adj(5, 0, 0, 1, -0.1 * w);
    adj(4, 0, 0, 1, -0.05 * w);
  },
};
/* up at the wires between the houses, a slow look along them */
GESTURES.wires = {
  d: 4.2,
  pre(c, w, t) {
    const y = 0.42 * Math.sin((t - 0.5) * 1.25);
    bendF(-0.07 * w);
    adj(4, 1, 0, 0, -0.27 * w);
    adj(5, 1, 0, 0, -0.4 * w);
    adj(4, 0, 1, 0, y * 0.4 * w);
    adj(5, 0, 1, 0, y * 0.6 * w);
    adj(3, 0, 1, 0, y * 0.15 * w);
  },
};
/* the thumb over his father's pendant */
GESTURES.pendant = {
  d: 3.6,
  pre(c, w) {
    nodD(0.34 * w);
  },
  post(c, w, t) {
    palmOn(
      c,
      false,
      onBody(3, -0.03 + 0.007 * Math.sin(t * 6), 1.335 + 0.006 * Math.cos(t * 6), 0.165),
      dirOn(3, 0.62, 0.74, -0.12),
      dirOn(3, 0.25, -0.1, -1),
      [-0.8, -1, -0.05],
      w,
      [0.28 + 0.06 * Math.sin(t * 6), 0.52, 0.66, 0.74, 0.8],
    );
  },
};
/* through the hair, from the forehead back to the neck */
{
  const W = [
      [-0.03, 1.795, 0.13],
      [-0.04, 1.858, 0.085],
      [-0.045, 1.876, -0.01],
      [-0.045, 1.832, -0.088],
      [-0.04, 1.745, -0.118],
    ],
    F = [
      [0.1, 0.85, -0.5],
      [0.1, 0.45, -0.9],
      [0.08, -0.15, -1],
      [0.05, -0.75, -0.7],
      [0.05, -1, -0.2],
    ];
  GESTURES.hair = {
    d: 2.5,
    pre(c, w, t) {
      nodD((0.12 - 0.24 * smooth(0.7, 1.5, t)) * w);
      adj(5, 0, 0, 1, 0.06 * w);
    },
    post(c, w, t) {
      const u = smooth(0.38, 1.75, t),
        P = alongP(W, u),
        f = alongP(F, u);
      palmOn(
        c,
        false,
        onBody(5, P[0], P[1], P[2]),
        dirOn(5, f[0], f[1], f[2]),
        dirOn(5, -P[0], 1.765 - P[1], 0.0 - P[2]),
        [-1, 0.15, 0.35],
        w,
        [0.25, 0.22, 0.24, 0.28, 0.32],
      );
    },
  };
}
/* head over to one shoulder, then to the other */
GESTURES.neckCrack = {
  d: 2.0,
  pre(c, w, t) {
    const a = Math.sin((TAU * (t - 0.1)) / 1.8) * 0.42 * w;
    adj(4, 0, 0, 1, a * 0.45);
    adj(5, 0, 0, 1, a * 0.55);
    adj(5, 1, 0, 0, 0.08 * w);
  },
};
/* the right fist into the left palm */
GESTURES.knuckles = {
  d: 2.4,
  pre(c, w) {
    nodD(0.26 * w);
    bendF(0.05 * w);
  },
  post(c, w, t) {
    const p = 0.5 - 0.5 * Math.cos((TAU * (t - 0.3)) / 0.9),
      P = onBody(2, 0.012, 1.12 - 0.012 * p, 0.255);
    palmOn(
      c,
      true,
      [P[0], P[1], P[2]],
      dirOn(2, -0.75, 0.35, 0.45),
      dirOn(2, -0.5, -0.1, -0.6),
      [0.8, -1, -0.2],
      w,
      [0.45, 0.55, 0.6, 0.65, 0.7],
    );
    const R = onBody(2, 0.012 - 0.055 + 0.012 * p, 1.12 - 0.012 * p, 0.24);
    palmOn(c, false, R, dirOn(2, 0.85, 0.25, 0.35), dirOn(2, 0.15, -0.95, -0.25), [-0.8, -1, -0.1], w, [0.8, 0.98, 1, 1, 1]);
  },
};
/* your own habits while you stand and wait: name, how often, when */
{
  const me = c => {
    if (c !== PL.person || c.weapon || PL.item || PL.mo || PL.act) return false;
    const h = c.body && c.body.last;
    /* both hands hang free */ return !h || (h[PN.L + 1] < 1.02 && h[PN.R + 1] < 1.02);
  };
  for (const [n, k] of [
    ['wipe', 3],
    ['shoulder', 3],
    ['wires', 2.5],
    ['pendant', 1.6],
    ['hair', 1.8],
    ['neckCrack', 1.6],
    ['knuckles', 1],
  ])
    STANDS.more.push([n, k, me, c => MOVE.gesture(c, n)]);
}
