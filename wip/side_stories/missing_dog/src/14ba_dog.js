/* ============================================================
   14ba  ONE DOG with a skeleton, posed anew in every picture: he looks at people, sniffs, drinks, sits, sleeps, limps, wags, shakes off the rain.
         The dogs of the street (14b) are pictures of a walk, a rest and a sleep, forty for the price of one; this one is an actor.
         Shape and coat: build/pack/dog.json (from the shepherd of Microsoft Rocketbox, MIT). Loaded only when somebody asks for him.
   For others: DOG.make() = a dog { x, y, z, yaw, st, sp, look, mood ... }; DOG.pose(d, dt) reckons his bones, DOG.draw(d) shows him; DOG.want() loads him.
         d.st: stand sit lie sleep drink sniff paw shake scratch stretch; he walks, trots or runs by d.sp (metres a second). d.look = [x, y, z] in the world or null
   ============================================================ */
const DOG = (() => {
  const R = { ready: false, want: null, J: null, n: 0, ix: {}, par: null, head: null, L: [] };
  const N_ = 35,
    TAU_ = Math.PI * 2,
    cl = (x, a, b) => (x < a ? a : x > b ? b : x),
    mixn = (a, b, t) => a + (b - a) * t,
    wrap = a => {
      a = (a + Math.PI) % TAU_;
      return a < 0 ? a + Math.PI : a - Math.PI;
    },
    ease = t => t * t * (3 - 2 * t);
  /* a matrix is twelve numbers, three rows of four. rot(o, p, y, r): first the roll about z, then the pitch about x, then the turn about y. Pitch above 0 = nose down, turn above 0 = to his left */
  const rot = (o, p, y, r) => {
    const a = Math.cos(p),
      b = Math.sin(p),
      c = Math.cos(y),
      d = Math.sin(y),
      e = Math.cos(r),
      f = Math.sin(r);
    o[0] = c * e + d * b * f;
    o[1] = -c * f + d * b * e;
    o[2] = d * a;
    o[4] = a * f;
    o[5] = a * e;
    o[6] = -b;
    o[8] = -d * e + c * b * f;
    o[9] = d * f + c * b * e;
    o[10] = c * a;
    return o;
  };
  const mul = (o, a, b) => {
    for (let i = 0; i < 12; i += 4) {
      const x = a[i],
        y = a[i + 1],
        z = a[i + 2],
        w = a[i + 3];
      o[i] = x * b[0] + y * b[4] + z * b[8];
      o[i + 1] = x * b[1] + y * b[5] + z * b[9];
      o[i + 2] = x * b[2] + y * b[6] + z * b[10];
      o[i + 3] = x * b[3] + y * b[7] + z * b[11] + w;
    }
    return o;
  };
  const at = (o, m, x, y, z) => {
    o[0] = m[0] * x + m[1] * y + m[2] * z + m[3];
    o[1] = m[4] * x + m[5] * y + m[6] * z + m[7];
    o[2] = m[8] * x + m[9] * y + m[10] * z + m[11];
    return o;
  };
  /* back through a turned and moved frame */
  const un = (o, m, x, y, z) => {
    x -= m[3];
    y -= m[7];
    z -= m[11];
    o[0] = m[0] * x + m[4] * y + m[8] * z;
    o[1] = m[1] * x + m[5] * y + m[9] * z;
    o[2] = m[2] * x + m[6] * y + m[10] * z;
    return o;
  };

  /* ---------- what a posture is made of. Lengths in metres in his own frame (x to his left, y up, z ahead), angles in radians ---------- */
  /* hip [up, ahead, pitch, roll, turn] against the standing dog · back [loins, chest] pitch · feet LF RF LH RH [left, up, ahead, pitch of the last long bone]
     neck [breast, root, middle, head] pitch · tail [root, curl] · ears [back, down] · mouth · eyes */
  const FEET = ['LF', 'RF', 'LH', 'RH'];
  const P0 = () => ({
    hip: [0, 0, 0, 0, 0],
    back: [0, 0],
    f: [0, 0, 0, 0].map(() => [0, 0, 0, 0]),
    nk: [0, 0, 0, 0],
    ny: 0,
    nr: 0,
    tail: [0, 0],
    ear: [0, 0],
    mouth: 0,
    eye: 0,
    br: 1,
  });
  const POSE = {
    stand: { tail: [2.15, 0.62] },
    /* haunches on the ground, forelegs straight, breast up */
    sit: {
      hip: [-0.3, 0.0, -0.72, 0, 0],
      back: [0.1, 0.06],
      f: [
        [0.0, 0, -0.03, 0.02],
        [0.0, 0, -0.03, 0.02],
        [0.045, 0.012, 0.2, -1.42],
        [-0.045, 0.012, 0.2, -1.42],
      ],
      nk: [0.05, 0.07, 0.22, 0.36],
      tail: [1.62, 0.1],
    },
    /* down on the belly, head up */
    lie: {
      hip: [-0.338, -0.01, -0.055, 0, 0],
      back: [0, -0.04],
      f: [
        [-0.012, 0.012, 0.25, -1.45],
        [0.012, 0.012, 0.21, -1.45],
        [0.075, 0.012, 0.215, -1.48],
        [-0.075, 0.012, 0.215, -1.48],
      ],
      nk: [-0.238, 0.017, 0.127, 0.25],
      tail: [0.9, 0.12],
    },
    /* the chin on the paws */
    sleep: {
      hip: [-0.336, -0.01, -0.08, 0.1, 0.08],
      back: [0.03, 0.05],
      f: [
        [-0.01, 0.012, 0.27, -1.45],
        [0.02, 0.012, 0.2, -1.45],
        [0.11, 0.012, 0.24, -1.48],
        [-0.03, 0.012, 0.2, -1.48],
      ],
      nk: [0.2, 0.46, 0.56, -0.92],
      nr: 0.06,
      tail: [0.8, 0.18],
      ear: [0.35, 0.25],
      eye: 1,
    },
    /* the nose on the ground */
    sniff: {
      hip: [-0.091, 0.0, 0.168, 0, 0],
      back: [-0.05, -0.051],
      f: [
        [0, 0, 0.1, 0.1],
        [0, 0, 0.02, 0.05],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      nk: [0.8, 0.378, 0.064, -0.392],
      tail: [1.9, 0.5],
    },
    /* the mouth in a bowl */
    drink: {
      hip: [-0.09, 0.0, 0.236, 0, 0],
      back: [-0.024, -0.05],
      f: [
        [0.014, 0, 0.07, 0.08],
        [-0.014, 0, 0.07, 0.08],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      nk: [0.555, 0.373, 0.067, -0.357],
      tail: [1.55, 0.34],
      ear: [0.35, 0],
    },
    /* the left forepaw in somebody's hand */
    paw: {
      hip: [-0.3, 0.0, -0.68, -0.05, 0],
      back: [0.1, 0.06],
      f: [
        [0.01, 0.17, 0.15, 0.42],
        [0.03, 0, -0.03, 0.02],
        [0.045, 0.012, 0.2, -1.42],
        [-0.045, 0.012, 0.2, -1.42],
      ],
      nk: [0.05, 0.1, 0.24, 0.34],
      tail: [1.5, 0.1],
      ear: [0.5, 0.1],
    },
    /* fore end down, hind end up: good morning */
    stretch: {
      hip: [0.02, -0.06, 0.42, 0, 0],
      back: [-0.12, -0.06],
      f: [
        [0.01, 0.0, 0.3, -0.75],
        [-0.01, 0.0, 0.3, -0.75],
        [0, 0, -0.05, 0.1],
        [0, 0, -0.05, 0.1],
      ],
      nk: [-0.2, -0.36, -0.3, -0.1],
      tail: [2.3, 0.5],
      ear: [0.4, 0],
      mouth: 0.55,
    },
  };
  const full = q => {
    const p = P0();
    for (const k in q) p[k] = Array.isArray(q[k]) ? (k === 'f' ? q.f.map(a => [...a]) : [...q[k]]) : q[k];
    return p;
  };
  for (const k in POSE) POSE[k] = full(POSE[k]);
  const lerpP = (o, a, b, t) => {
    for (const k of ['hip', 'back', 'nk', 'tail', 'ear']) for (let i = 0; i < a[k].length; i++) o[k][i] = mixn(a[k][i], b[k][i], t);
    for (const k of ['ny', 'nr', 'mouth', 'eye', 'br']) o[k] = mixn(a[k], b[k], t);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o.f[i][j] = mixn(a.f[i][j], b.f[i][j], t);
    return o;
  };

  /* ---------- a dog ---------- */
  R.make = (o = {}) =>
    Object.assign(
      {
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
        sc: 0.86,
        st: 'stand',
        sp: 0,
        u: 0,
        t: Math.random() * 9,
        /* how he feels: happy 0..1 (tail), afraid 0..1 (ears back, tail low, body low), hot 0..1 (tongue of a running dog), limp 0..1 (left forepaw) */
        happy: 0.2,
        afraid: 0,
        hot: 0,
        limp: 0,
        wet: 0,
        tar: 0,
        chalk: 0,
        look: null,
        /* reckoned */ ly: 0,
        lp: 0,
        wag: 0,
        P: P0(),
        A: P0(),
        B: null,
        k: 1,
        kd: 1,
        ps: 'stand',
        G: Array.from({ length: N_ }, () => new Float32Array(12)),
        nose: [0, 0, 0],
        eye: [0, 0, 0],
        blink: 2,
        lid: 0,
        shake: 0,
        w: 0,
      },
      o,
    );

  /* ---------- gaits. Feet in the order LF RF LH RH: when each one is set down, how long it stays (duty), how far it reaches ---------- */
  const GAIT = {
    walk: { ph: [0.25, 0.75, 0, 0.5], duty: 0.64, lift: 0.055, s0: 0.3, s1: 0.4, bob: 0.007 },
    trot: { ph: [0.5, 0, 0, 0.5], duty: 0.5, lift: 0.085, s0: 0.42, s1: 0.6, bob: 0.014 },
    run: { ph: [0.52, 0.64, 0.0, 0.13], duty: 0.3, lift: 0.15, s0: 0.62, s1: 0.86, bob: 0.035 },
  };
  /* one foot at the place f (0..1) of its round: on the ground it goes back as fast as he goes forward */
  const step = (o, hind, f, duty, stride, lift) => {
    let z, y, m;
    if (f < duty) {
      const q = f / duty;
      z = 0.5 - q;
      y = 0;
      m = hind ? -0.16 + 0.4 * q : 0.18 * (q - 0.4);
    } else {
      const k = (f - duty) / (1 - duty),
        e = ease(k),
        s = Math.sin(k * Math.PI);
      z = -0.5 + e;
      y = Math.pow(s, 0.9);
      m = hind ? 0.24 + 0.55 * s - 0.4 * k : 1.05 * Math.sin(k * Math.PI * 0.92) + 0.06;
    }
    o[1] = y * lift;
    o[2] = z * stride;
    o[3] = m;
    return o;
  };
  const Q0 = P0(),
    Q1 = P0(),
    v = [0, 0, 0],
    w = [0, 0, 0],
    X = new Float32Array(12),
    M = new Float32Array(12);
  /* the walking part of the pose, laid over the standing one. Returns how far one round of the legs carries him */
  function gaitOf(d, p) {
    const s = d.sp / d.sc,
      g = s < 1.15 ? GAIT.walk : s < 3.1 ? GAIT.trot : GAIT.run,
      k = g === GAIT.walk ? cl(s / 1.15, 0, 1) : g === GAIT.trot ? cl((s - 1.15) / 1.95, 0, 1) : cl((s - 3.1) / 3.5, 0, 1),
      st = mixn(g.s0, g.s1, k),
      f0 = d.limp;
    for (let i = 0; i < 4; i++) {
      const hind = i > 1,
        lame = i === 0 ? f0 : 0,
        duty = g.duty * (1 - 0.45 * lame);
      step(p.f[i], hind, (d.u + g.ph[i]) % 1, duty, st * (duty / g.duty), g.lift * (hind ? 0.9 : 1) + 0.045 * lame);
      p.f[i][0] = 0;
    }
    const c = Math.cos(2 * TAU_ * d.u),
      s1 = Math.sin(TAU_ * d.u);
    p.hip[0] = g.bob * c - (g === GAIT.run ? 0.02 : 0);
    p.hip[1] = 0;
    p.hip[2] = g === GAIT.run ? 0.1 * Math.sin(TAU_ * (d.u + 0.12)) : 0;
    p.hip[3] = 0.018 * s1 * (g === GAIT.walk ? 1.5 : 1);
    p.back[0] = g === GAIT.run ? 0.17 * Math.sin(TAU_ * (d.u + 0.3)) : 0;
    p.back[1] = g === GAIT.run ? -0.12 * Math.sin(TAU_ * (d.u + 0.3)) : 0;
    /* the head nods; with a sore paw it goes up whenever that paw has to carry */
    const lf = (d.u + g.ph[0]) % 1,
      sore = f0 * (lf < g.duty * 0.6 ? Math.sin((lf / (g.duty * 0.6)) * Math.PI) : 0);
    p.nk[1] = 0.03 * c - 0.1 * sore + (g === GAIT.trot ? 0.05 : 0) + (g === GAIT.run ? 0.24 : 0);
    p.nk[3] = -0.03 * c - 0.05 * sore + (g === GAIT.run ? -0.12 : 0);
    p.hip[0] += 0.012 * sore;
    return st / g.duty;
  }

  /* ---------- the bones ---------- */
  const legs = {};
  function setup(J) {
    R.J = J;
    R.n = J.nv;
    J.names.forEach((n, i) => (R.ix[n] = i));
    R.par = J.par;
    R.head = J.head;
    const I = R.ix,
      H = J.head;
    for (const [k, s, b] of [
      ['LF', 'L', ['UpperArm', 'Forearm', 'Hand', 'Finger0']],
      ['RF', 'R', ['UpperArm', 'Forearm', 'Hand', 'Finger0']],
      ['LH', 'L', ['Thigh', 'Calf', 'Foot', 'Toe0']],
      ['RH', 'R', ['Thigh', 'Calf', 'Foot', 'Toe0']],
    ]) {
      const b4 = b.map(n => I[s + ' ' + n]),
        h = b4.map(i => H[i]),
        v1 = [h[1][1] - h[0][1], h[1][2] - h[0][2]],
        v2 = [h[2][1] - h[1][1], h[2][2] - h[1][2]],
        v3 = [h[3][1] - h[2][1], h[3][2] - h[2][2]],
        r = [h[2][1] - h[0][1], h[2][2] - h[0][2]];
      legs[k] = {
        b: b4,
        h,
        v3,
        a1: Math.atan2(v1[1], v1[0]),
        a2: Math.atan2(v2[1], v2[0]),
        l1: Math.hypot(...v1),
        l2: Math.hypot(...v2),
        bend: wrap(Math.atan2(v1[1], v1[0]) - Math.atan2(r[1], r[0])) > 0 ? 1 : -1,
        up: J.par[b4[0]],
      };
    }
    R.low = Math.min(H[I['L Finger0']][1], H[I['L Toe0']][1]);
    R.ready = true;
  }
  /* a bone turned in its joint */
  const bone = (d, i, p, y, r) => {
    const h = R.head[i],
      G = d.G,
      a = R.par[i];
    rot(X, p, y, r);
    X[3] = h[0] - (X[0] * h[0] + X[1] * h[1] + X[2] * h[2]);
    X[7] = h[1] - (X[4] * h[0] + X[5] * h[1] + X[6] * h[2]);
    X[11] = h[2] - (X[8] * h[0] + X[9] * h[1] + X[10] * h[2]);
    if (a < 0) G[i].set(X);
    else mul(G[i], G[a], X);
  };
  /* the last joint above the toes goes to [x, y, z] (his own frame), the long bone below the hock or wrist gets the pitch m */
  function leg(d, k, x, y, z, m) {
    const q = legs[k],
      G = d.G,
      U = G[q.up],
      h = q.h,
      tilt = Math.atan2(-U[6], U[10]);
    let ex = 0,
      ey = 0,
      ez = 0;
    for (let it = 0; it < 3; it++) {
      un(v, U, x + ex, y + ey, z + ez);
      const mm = m - tilt,
        c = Math.cos(mm),
        s = Math.sin(mm),
        ty = v[1] - (q.v3[0] * c - q.v3[1] * s),
        tz = v[2] - (q.v3[0] * s + q.v3[1] * c),
        dy = ty - h[0][1],
        dz = tz - h[0][2],
        D = cl(Math.hypot(dy, dz), Math.abs(q.l1 - q.l2) + 0.004, (q.l1 + q.l2) * 0.9985),
        A = Math.acos(cl((q.l1 * q.l1 + D * D - q.l2 * q.l2) / (2 * q.l1 * D), -1, 1)),
        t = Math.atan2(dz, dy),
        t1 = t + q.bend * A,
        a1 = wrap(t1 - q.a1),
        kx = Math.cos(t) * D - q.l1 * Math.cos(t1),
        kz = Math.sin(t) * D - q.l1 * Math.sin(t1),
        a12 = wrap(Math.atan2(kz, kx) - q.a2),
        side = Math.asin(cl((v[0] - h[3][0]) / Math.max(0.12, h[0][1] - h[3][1]), -0.7, 0.7));
      bone(d, q.b[0], a1, 0, side);
      bone(d, q.b[1], wrap(a12 - a1), 0, 0);
      bone(d, q.b[2], wrap(mm - a12), 0, 0);
      at(w, G[q.b[2]], h[3][0], h[3][1], h[3][2]);
      ex += x - w[0];
      ey += y - w[1];
      ez += z - w[2];
    }
    /* the toes stay flat, whatever the leg does */
    bone(d, q.b[3], wrap(-m + (d.toe ? d.toe[k] || 0 : 0)), 0, 0);
  }

  /* ---------- one picture of him: d.st and d.sp in, d.G out ---------- */
  R.pose = function (d, dt) {
    if (!R.ready) return;
    d.t += dt;
    const I = R.ix,
      H = R.head,
      go = d.sp > 0.06;
    /* from one posture to the next: a second to lie down, half of that to get up */
    let st = go ? 'stand' : d.st === 'shake' || d.st === 'scratch' ? (d.st === 'scratch' ? 'sit' : 'stand') : POSE[d.st] ? d.st : 'stand';
    if (st !== d.ps) {
      lerpP(d.A, d.P, d.P, 0);
      const low = q => (q === 'lie' || q === 'sleep' ? 2 : q === 'sit' || q === 'paw' ? 1 : 0);
      d.kd = d.quick ? 0.22 : 0.34 + 0.34 * Math.abs(low(st) - low(d.ps));
      d.k = 0;
      d.ps = st;
    }
    d.k = Math.min(1, d.k + dt / d.kd);
    lerpP(Q1, POSE[st], POSE[st], 0);
    const a = d.t;
    if (go) {
      const adv = gaitOf(d, Q1);
      d.u = (d.u + (d.sp * dt) / (adv * d.sc)) % 1;
      d.w = Math.min(1, d.w + dt * 5);
    } else d.w = Math.max(0, d.w - dt * 4);
    /* alive even when he does nothing: weight, breath */
    if (st === 'stand' && !go) {
      Q1.hip[3] += 0.012 * Math.sin(a * 0.6);
      Q1.f[0][1] += 0.075 * d.limp;
      Q1.f[0][2] += 0.035 * d.limp;
      Q1.f[0][3] += 0.5 * d.limp;
    }
    if (d.st === 'sniff') {
      Q1.nk[3] += 0.05 * Math.sin(a * 9) * (Math.sin(a * 1.3) > -0.2 ? 1 : 0);
      Q1.ny += 0.16 * Math.sin(a * 1.1);
      if (go) for (let i = 0; i < 4; i++) Q1.nk[i] = POSE.sniff.nk[i] * 0.94;
    }
    if (d.st === 'drink') {
      const lap = Math.sin(a * 17);
      Q1.nk[3] += 0.035 * lap;
      Q1.mouth = 0.16 + 0.12 * lap;
    }
    const e = ease(d.k);
    lerpP(d.P, d.A, Q1, d.k >= 1 ? 1 : e);
    const p = d.P;
    /* feet do not slide through the ground from one posture to the next: they are lifted over */
    if (d.k < 1 && !go)
      for (let i = 0; i < 4; i++) p.f[i][1] += Math.min(0.05, Math.abs(Q1.f[i][2] - d.A.f[i][2]) * 0.35) * Math.sin(Math.PI * e);
    /* fear makes him small */
    const fr = d.afraid;
    let y0 = p.hip[0] - 0.05 * fr * (st === 'stand' ? 1 : 0),
      roll = p.hip[3],
      head = 0,
      hr = 0;
    /* shaking off the water: it starts at the nose and ends at the tail */
    if (d.st === 'shake') {
      d.shake = Math.min(1.5, d.shake + dt);
      const q = d.shake / 1.5,
        k = Math.sin(Math.min(1, q * 1.15) * Math.PI);
      roll += 0.3 * k * Math.sin(a * 27 - 1.3);
      hr = 0.55 * Math.sin(cl(q * 1.6, 0, 1) * Math.PI) * Math.sin(a * 27);
    } else d.shake = 0;
    /* ---------- trunk */
    rot(X, p.hip[2], p.hip[4], roll);
    {
      const h = H[0],
        G = d.G[0];
      X[3] = h[0] - (X[0] * h[0] + X[1] * h[1] + X[2] * h[2]);
      X[7] = h[1] - (X[4] * h[0] + X[5] * h[1] + X[6] * h[2]) + y0;
      X[11] = h[2] - (X[8] * h[0] + X[9] * h[1] + X[10] * h[2]) + p.hip[1];
      G.set(X);
    }
    const bend = cl(d.bend || 0, -0.6, 0.6);
    bone(d, I.Spine, 0, bend * 0.15, 0);
    bone(d, I.Spine1, p.back[0], bend * 0.4, -roll * 0.25);
    bone(d, I.Spine2, p.back[1], bend * 0.45, -roll * 0.45);
    bone(d, I.Neck, p.nk[0], 0, -roll * 0.2);
    /* ---------- whom he looks at: the neck does the greater part, the head the rest, never like an owl */
    let ly = 0,
      lp = 0;
    if (d.look && st !== 'sleep') {
      const s = Math.sin(d.yaw),
        c = Math.cos(d.yaw),
        dx = (d.look[0] - d.x) / d.sc,
        dy = (d.look[1] - d.y) / d.sc,
        dz = (d.look[2] - d.z) / d.sc,
        lx = dx * c - dz * s,
        lz = dx * s + dz * c;
      /* from the root of the neck, as it stands now */
      at(w, d.G[I.Neck], ...H[I.Neck2]);
      const L = Math.hypot(lx - w[0], lz - w[2]);
      ly = cl(Math.atan2(lx - w[0], lz - w[2]), -1.75, 1.75);
      lp = cl(-Math.atan2(dy - w[1] - 0.1, Math.max(0.12, L)), -0.95, 0.9);
      if (Math.abs(Math.atan2(lx - w[0], lz - w[2])) > 2.5) ly *= 0.4;
    }
    const q = Math.min(1, dt * (d.look ? 6.5 : 3.5));
    d.ly += (ly - d.ly) * q;
    d.lp += (lp - d.lp) * q;
    d.lk = (d.lk || 0) + ((d.look && st !== 'sleep' ? 1 : 0) - (d.lk || 0)) * q;
    /* what the posture says about the pitch of the head gives way as he looks at something */
    const k = d.lk,
      base = Math.atan2(-d.G[I.Neck][6], d.G[I.Neck][10]),
      free = p.nk[1] + p.nk[2] + p.nk[3],
      want = d.lp - base,
      pit = mixn(free, want, k * (st === 'sniff' || st === 'drink' ? 0 : 1)),
      yaw = d.ly + p.ny + 0.05 * Math.sin(a * 0.5) * (1 - k) * (st === 'sleep' ? 0 : 1),
      dn = pit - free;
    bone(d, I.Neck1, p.nk[1] + dn * 0.34, yaw * 0.3, 0);
    bone(d, I.Neck2, p.nk[2] + dn * 0.3 + 0.02 * Math.sin(a * 1.9), yaw * 0.32, hr * 0.4);
    /* the famous question: head to one side */
    bone(d, I.Head, p.nk[3] + dn * 0.36 + head, yaw * 0.38, p.nr + (d.tilt || 0) + hr);
    /* ---------- ears, jaw, eyelids */
    const back = cl(p.ear[0] + fr * 0.9 - (d.alert || 0) * 0.3, -0.3, 1),
      tw = i => Math.max(0, Math.sin(a * (0.9 + i * 0.13) + i * 2.4)) ** 14 * 0.5,
      fl = hr * 0.8 + (d.shake ? 0.7 * Math.sin(a * 27 - 0.7) : 0);
    bone(d, I['Ear L'], -back * 0.75, -back * 0.55 - tw(0), -0.1 - p.ear[1] - back * 0.25 + fl);
    bone(d, I['Ear R'], -back * 0.75, back * 0.55 + tw(1), 0.1 + p.ear[1] + back * 0.25 + fl);
    const pant = d.hot * (0.24 + 0.09 * Math.sin(a * 21));
    bone(d, I['Xtra Mouth'], Math.max(p.mouth, pant), 0, 0);
    if ((d.blink -= dt) < 0) d.blink = 1.6 + Math.random() * 4;
    const lid = Math.max(p.eye, d.sleepy || 0, d.blink < 0.13 ? 1 : 0);
    d.lid += (lid - d.lid) * Math.min(1, dt * 26);
    bone(d, I['Xtra Eye L'], d.lid * (d.lidk ?? R.lidk), 0, 0);
    bone(d, I['Xtra Eye R'], d.lid * (d.lidk ?? R.lidk), 0, 0);
    /* ---------- tail: carried high in a sickle; how he feels moves it, fear takes it down */
    d.wag += dt * (5 + 13 * d.happy);
    const W_ = 0.62 * d.happy * (st === 'sleep' ? 0 : 1) * Math.sin(d.wag),
      up = mixn(p.tail[0], 0.15, fr) * (st === 'stand' ? 0.86 + 0.14 * cl(d.happy * 2, 0, 1) : 1),
      cu = mixn(p.tail[1], -0.35, fr);
    bone(d, I.Tail, up * 0.52, 0, 0);
    bone(d, I.Tail1, up * 0.48, W_ * 0.75, 0);
    bone(d, I.Tail2, cu * 0.9, W_ * 0.6, 0);
    bone(d, I.Tail3, cu * 1.1, W_ * 0.45, 0);
    /* ---------- legs */
    for (let i = 0; i < 4; i++) {
      const n = FEET[i],
        h = legs[n].h[3],
        f = p.f[i];
      if (i < 2) bone(d, I[(i ? 'R' : 'L') + ' Clavicle'], 0, 0, 0);
      leg(d, n, h[0] + f[0], h[1] + f[1], h[2] + f[2], f[3]);
    }
    /* breath: the ribs widen, nothing that hangs on them moves */
    const bk = d.brk ?? 1.6,
      br = 1 + (0.012 + 0.02 * d.hot + (d.brd || 0)) * Math.sin(a * bk * (1 + 2.6 * d.hot));
    d.breath = Math.sin(a * bk * (1 + 2.6 * d.hot));
    for (const n of ['Spine1', 'Spine2']) {
      const g = d.G[I[n]],
        h = H[I[n]];
      /* widened in the frame of rest: sideways, and a little downwards */ for (let r = 0; r < 12; r += 4) {
        const x = g[r],
          y = g[r + 1];
        g[r] = x * br;
        g[r + 1] = y * (1 + (br - 1) * 0.7);
        g[r + 3] += x * h[0] * (1 - br) + y * h[1] * (1 - (1 + (br - 1) * 0.7));
      }
    }
    /* where nose and eyes are now, in the world */
    const s = Math.sin(d.yaw),
      c = Math.cos(d.yaw),
      put = (o, x, y, z) => {
        at(w, d.G[I.Head], x, y, z);
        const X_ = w[0] * d.sc,
          Z_ = w[2] * d.sc;
        o[0] = d.x + X_ * c + Z_ * s;
        o[1] = d.y + w[1] * d.sc;
        o[2] = d.z - X_ * s + Z_ * c;
      };
    put(d.nose, 0, R.noseY, R.noseZ);
    put(d.eye, 0, R.eyeY, R.eyeZ);
  };
  /* where a point of a bone is now, in the world: [x, y, z] as in the rest pose, in his own metres. The places a hand looks for: 'crown' between the ears, 'paw' the lame one, 'neck', 'back' */
  const PT = {
    crown: ['Head', 0, 0.832, 0.46],
    brow: ['Head', 0, 0.825, 0.51],
    neck: ['Neck1', 0, 0.753, 0.34],
    back: ['Spine2', 0, 0.687, 0.2],
    paw: ['L Finger0', 0.113, 0.021, 0.3],
    paw2: ['R Finger0', -0.113, 0.021, 0.3],
  };
  R.PT = PT;
  R.point = (d, k, o = []) => {
    const q = PT[k],
      s = Math.sin(d.yaw),
      c = Math.cos(d.yaw);
    if (!R.ready || !d.G) {
      /* no body: about there */ const f = k === 'back' ? 0.05 : 0.42;
      o[0] = d.x + s * f;
      o[1] = d.y + (k === 'paw' || k === 'paw2' ? 0.1 : 0.6);
      o[2] = d.z + c * f;
      return o;
    }
    at(w, d.G[R.ix[q[0]]], q[1], q[2], q[3]);
    const X_ = w[0] * d.sc,
      Z_ = w[2] * d.sc;
    o[0] = d.x + X_ * c + Z_ * s;
    o[1] = d.y + w[1] * d.sc;
    o[2] = d.z - X_ * s + Z_ * c;
    return o;
  };
  R.noseY = 0.725;
  R.noseZ = 0.655;
  R.eyeY = 0.79;
  R.eyeZ = 0.53;
  R.lidk = 0.17;
  R.setup = setup;
  R.POSE = POSE;
  R.GAIT = GAIT;
  R.at = at;

  /* ---------- shape and coat for the graphics card. The skin reads its bones from a small picture of numbers, as the other animals read their frames ---------- */
  const SKIN = `uniform highp sampler2D uBn; attribute vec4 sI; attribute vec4 sW; attribute vec3 aM; varying vec3 vM; varying vec2 vEy;
void sk1_(float i,float w,inout vec4 a,inout vec4 b,inout vec4 c){ int k=int(i+.5)*3; a+=w*texelFetch(uBn,ivec2(k,0),0); b+=w*texelFetch(uBn,ivec2(k+1,0),0); c+=w*texelFetch(uBn,ivec2(k+2,0),0); }
void sk_(out vec4 a,out vec4 b,out vec4 c){ a=vec4(0.); b=vec4(0.); c=vec4(0.); sk1_(sI.x,sW.x,a,b,c); sk1_(sI.y,sW.y,a,b,c); sk1_(sI.z,sW.z,a,b,c); sk1_(sI.w,sW.w,a,b,c); }`,
    PUT = 'transformed=vec3(dot(a_,vec4(position,1.)),dot(b_,vec4(position,1.)),dot(c_,vec4(position,1.)));';
  async function build(J) {
    const u = Uint8Array.from(atob(J.bin), c => c.charCodeAt(0)),
      B = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    J.bin = null;
    let o = 0;
    const V = J.nv,
      n = J.n,
      take = (k, T) => {
        const r = new T(B.buffer.slice(o, o + k * T.BYTES_PER_ELEMENT));
        o += k * T.BYTES_PER_ELEMENT;
        return r;
      },
      P = take(V * 3, Int16Array),
      bi = take(V * 4, Uint8Array),
      bw = take(V * 4, Uint8Array),
      mk = take(V * 3, Uint8Array);
    o += (V * 3) % 2;
    const src = take(n, Uint16Array),
      uv = take(n * 2, Uint16Array),
      T = take(J.nt * 3, Uint16Array),
      N = new Float32Array(V * 3);
    for (let t = 0; t < T.length; t += 3) {
      const i = src[T[t]] * 3,
        j = src[T[t + 1]] * 3,
        l = src[T[t + 2]] * 3,
        ux = P[j] - P[i],
        uy = P[j + 1] - P[i + 1],
        uz = P[j + 2] - P[i + 2],
        vx = P[l] - P[i],
        vy = P[l + 1] - P[i + 1],
        vz = P[l + 2] - P[i + 2],
        nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      for (const q of [i, j, l]) {
        N[q] += nx;
        N[q + 1] += ny;
        N[q + 2] += nz;
      }
    }
    const g = new THREE.BufferGeometry(),
      F = (k, f) => {
        const a = new Float32Array(n * k);
        for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) a[i * k + j] = f(src[i], j, i);
        return a;
      },
      len = new Float32Array(V);
    for (let i = 0; i < V; i++) len[i] = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1;
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(
        F(3, (v_, j) => P[v_ * 3 + j] * J.s),
        3,
      ),
    );
    g.setAttribute(
      'normal',
      new THREE.BufferAttribute(
        F(3, (v_, j) => N[v_ * 3 + j] / len[v_]),
        3,
      ),
    );
    g.setAttribute(
      'uv',
      new THREE.BufferAttribute(
        F(2, (v_, j, i) => uv[i * 2 + j] / 65535),
        2,
      ),
    );
    g.setAttribute(
      'sI',
      new THREE.BufferAttribute(
        F(4, (v_, j) => bi[v_ * 4 + j]),
        4,
      ),
    );
    g.setAttribute(
      'sW',
      new THREE.BufferAttribute(
        F(4, (v_, j) => bw[v_ * 4 + j] / 255),
        4,
      ),
    );
    g.setAttribute(
      'aM',
      new THREE.BufferAttribute(
        F(3, (v_, j) => mk[v_ * 3 + j] / 255),
        3,
      ),
    );
    g.setIndex(new THREE.BufferAttribute(T, 1));
    const im = await createImageBitmap(new Blob([Uint8Array.from(atob(J.tex), c => c.charCodeAt(0))], { type: 'image/avif' }), {
        imageOrientation: 'flipY',
        resizeWidth: Q.level > 1 ? undefined : 1024,
        resizeHeight: Q.level > 1 ? undefined : 1024,
      }),
      map = new THREE.Texture(im);
    J.tex = null;
    map.flipY = false;
    map.colorSpace = THREE.SRGBColorSpace;
    map.generateMipmaps = true;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.anisotropy = 8;
    map.needsUpdate = true;
    R.geo = g;
    R.map = map;
  }
  /* a body for this dog: made once, when he is first drawn */
  function body(d) {
    const data = new Float32Array(N_ * 12),
      bt = new THREE.DataTexture(data, N_ * 3, 1, THREE.RGBAFormat, THREE.FloatType);
    bt.needsUpdate = true;
    const U = { uBn: { value: bt }, uDg: { value: new THREE.Vector4(0, 0, 0, 0) } },
      mat = patch(std({ map: R.map, roughness: 0.84, bumpMap: R.map, bumpScale: 0.55 }), 'onedog', {
        u: U,
        vp: SKIN,
        vb: PUT + ' vM=aM; vEy=uv*512.;',
        fp: 'varying vec3 vM; varying vec2 vEy; uniform vec4 uDg; /* tar, chalk, wet, - */',
        /* tar between the toes, blue tailor's chalk on the other paw, wet hair is dark, feet are never quite clean */
        map: `#include <map_fragment>
 float ey_=max(smoothstep(10.5,7.5,distance(vEy,vec2(55.,317.))),smoothstep(10.5,7.5,distance(vEy,vec2(52.,197.)))),ns_=max(smoothstep(11.,7.,distance(vEy,vec2(13.,367.))),smoothstep(11.,7.,distance(vEy,vec2(13.,152.))));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.011,.012),smoothstep(.12,.5,vM.x)*uDg.x); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.28,.62),smoothstep(.1,.55,vM.y)*uDg.y*.82);
 diffuseColor.rgb*=1.-.16*vM.z; diffuseColor.rgb*=mix(1.,.55,uDg.z*(1.-ey_)); diffuseColor.rgb*=1.-.35*ey_;`,
        rough:
          'roughnessFactor*=mix(1.,.55,uDg.z); roughnessFactor=mix(roughnessFactor,.10,ey_); roughnessFactor=mix(roughnessFactor,.34,max(ns_,smoothstep(.2,.6,vM.x)*uDg.x));',
        /* hair catches the light at the edge of the body */
        emis: 'vec3 vv_=normalize(vViewPosition); float nv_=clamp(dot(normal,vv_),0.,1.); totalEmissiveRadiance+=diffuseColor.rgb*uFillC*(.4+.5*nv_+.55*(1.-nv_)*(1.-nv_)*(1.-nv_)*(1.-uDg.z));',
      });
    const f = mat.onBeforeCompile;
    mat.onBeforeCompile = q => {
      f(q);
      q.vertexShader = q.vertexShader.replace(
        '#include <beginnormal_vertex>',
        'vec4 a_,b_,c_; sk_(a_,b_,c_); vec3 objectNormal=vec3(dot(a_.xyz,normal),dot(b_.xyz,normal),dot(c_.xyz,normal)); objectNormal/=max(1e-5,length(objectNormal));',
      );
    };
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    dm.onBeforeCompile = q => {
      Object.assign(q.uniforms, U);
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\n' + SKIN)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 a_,b_,c_; sk_(a_,b_,c_); ' + PUT);
    };
    dm.customProgramCacheKey = () => 'onedogDepth';
    const m = new THREE.Mesh(R.geo, mat);
    m.customDepthMaterial = dm;
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.visible = false;
    m.layers.set(LAYER_DYN);
    scene.add(m);
    PROBE.mats.push(mat);
    d.m = m;
    d.U = U;
    d.bt = bt;
  }
  /* loaded with the game, so that his first step out of a doorway does not make the picture stop */
  R.load = () =>
    R.wait ||
    (R.wait = (async () => {
      const J = JSON.parse(await asset('dog'));
      if (typeof renderer !== 'undefined' && renderer && !window.NANO) await build(J);
      else J.bin = J.tex = null;
      setup(J);
    })().catch(e => {
      console.warn('the dog did not arrive: ' + e.message);
    }));

  /* ---------- in the street ---------- */
  const D2 = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  /* a vehicle that will be where he wants to go, within the next second and a half */
  R.danger = (x, z, s = 1.5) => {
    for (const v_ of VEHS) {
      const dx = x - v_.x,
        dz = z - v_.z,
        sp = v_.v || 0;
      if (Math.abs(dx) > 26 || Math.abs(dz) > 26 || Math.abs(sp) < 1.2) continue;
      const a = Math.sin(v_.yaw),
        c = Math.cos(v_.yaw),
        f = (dx * a + dz * c) * Math.sign(sp),
        l = Math.abs(dx * c - dz * a);
      if (f > -v_.S.hl - 0.6 && f < v_.S.hl + 1 + Math.abs(sp) * s && l < v_.S.hw + 0.7) return v_;
    }
    return null;
  };
  /* one step towards a point: turns like a dog (never on the spot at a run), goes round walls and people, waits at the kerb for a gap. Returns the distance left */
  R.go = (d, x, z, sp, dt) => {
    const dx = x - d.x,
      dz = z - d.z,
      L = Math.hypot(dx, dz);
    if (L < 0.12) {
      d.sp = damp(d.sp, 0, 9, dt);
      return L;
    }
    const want = Math.atan2(dx, dz),
      off = wrap(want - d.yaw);
    d.bend = damp(d.bend || 0, cl(off, -0.5, 0.5), 5, dt);
    d.yaw = wrap(d.yaw + cl(off, -1, 1) * Math.min(1, dt * (d.sp > 2.2 ? 4.2 : 6.5)) * 1.0);
    let v_ = Math.min(sp, 0.5 + L * 2.4) * (Math.abs(off) > 1.4 ? 0.25 : Math.abs(off) > 0.7 ? 0.6 : 1);
    /* before the road: is it free? */
    const ax = d.x + Math.sin(d.yaw) * 0.9,
      az = d.z + Math.cos(d.yaw) * 0.9;
    d.kerb = false;
    if (blockAt(ax, az) < 0 && R.danger(ax + Math.sin(d.yaw) * 1.4, az + Math.cos(d.yaw) * 1.4)) {
      if (blockAt(d.x, d.z) >= 0) {
        v_ = 0;
        d.kerb = true;
      } else v_ = Math.max(v_, 4.6);
    }
    d.sp = damp(d.sp, v_, v_ > d.sp ? 5 : 9, dt);
    const ox = d.x,
      oz = d.z;
    d.x += Math.sin(d.yaw) * d.sp * dt;
    d.z += Math.cos(d.yaw) * d.sp * dt;
    /* the walls push, and he slides along them */
    const q = { x: d.x, z: d.z, y: d.y };
    if (!d.thin && pushOut(q, 0.2)) {
      d.x = q.x;
      d.z = q.z;
    }
    for (const p of PEDS) {
      const a = d.x - p.x,
        b = d.z - p.z,
        l = Math.hypot(a, b);
      if (l < 0.42 && l > 1e-3 && p !== d.near) {
        d.x += (a / l) * (0.42 - l);
        d.z += (b / l) * (0.42 - l);
      }
    }
    const g = groundAt(d.x, d.z, d.y);
    if (g > -1.5) d.y = damp(d.y, g, 16, dt);
    else {
      d.x = ox;
      d.z = oz;
    }
    /* stuck: less than a fifth of what his legs do, for a while */
    const real = Math.hypot(d.x - ox, d.z - oz) / Math.max(1e-4, dt);
    d.stuck = d.sp > 0.4 && real < d.sp * 0.2 ? (d.stuck || 0) + dt : 0;
    return L;
  };
  /* stands, and turns to a direction with small steps */
  R.face = (d, yaw, dt) => {
    const off = wrap(yaw - d.yaw);
    d.sp = damp(d.sp, 0, 9, dt);
    d.bend = damp(d.bend || 0, 0, 5, dt);
    if (Math.abs(off) > 0.03) d.yaw = wrap(d.yaw + cl(off, -1, 1) * Math.min(1, dt * 3.4));
    return Math.abs(off);
  };
  R.put = (d, x, z, yaw, st) => {
    d.x = x;
    d.z = z;
    d.y = groundAt(x, z, 0.4);
    if (yaw !== undefined) d.yaw = yaw;
    d.sp = 0;
    d.bend = 0;
    d.stuck = 0;
    if (st) {
      d.st = st;
      d.ps = st;
      d.k = 1;
    }
    return d;
  };
  /* what one hears of him. The claws only on hard ground, only when he walks, and softly */
  R.sound = (n, d, g = 0.5, o = {}) => {
    if (SND.shot && d)
      SND.shot(
        n,
        Object.assign({ x: d.x, y: (d.y || 0) + 0.3, z: d.z, ref: 2.2, max: 34, g, rate: 0.95 + fxr() * 0.1, bus: 'amb', cat: 'foot' }, o),
      );
  };
  const hear = (d, dt) => {
    if (d.quiet) return;
    if (d.sp > 0.3) {
      const g = d.sp / d.sc < 1.15 ? GAIT.walk : d.sp / d.sc < 3.1 ? GAIT.trot : GAIT.run;
      for (let i = 0; i < 4; i++) {
        const f = (d.u + g.ph[i]) % 1;
        if (f < (d.of?.[i] ?? 0) && !(d.limp > 0.5 && i === 0))
          R.sound('claw' + ((fxr() * 4) | 0), d, 0.16 + 0.1 * Math.min(1, d.sp / 3), { ref: 1.6, max: 26 });
        (d.of = d.of || [0, 0, 0, 0])[i] = f;
      }
    }
    if ((d.voice = (d.voice ?? 1) - dt) < 0) {
      d.voice = 0.4;
      if (d.st === 'drink' && d.k > 0.8) {
        R.sound('lap' + ((fxr() * 3) | 0), d, 0.34);
        d.voice = 0.31;
      } else if (d.st === 'sniff') {
        R.sound('sniff' + ((fxr() * 2) | 0), d, 0.3);
        d.voice = 0.8 + fxr() * 0.6;
      } else if (d.hot > 0.4) {
        R.sound('pant', d, 0.2 * d.hot);
        d.voice = 0.62;
      }
    }
  };
  /* ---------- drawn: once a picture, only what can be seen */
  R.draw = (d, dt) => {
    if (!R.ready || !R.geo) return;
    const far = Math.hypot(d.x - camera.position.x, d.z - camera.position.z),
      on = !d.hide && far < 130 && (typeof visible !== 'function' || true);
    if (!d.m) body(d);
    d.m.visible = on;
    if (!on) return;
    if (far < 60 || (d.sk = (d.sk || 0) + 1) % 3 === 0) R.pose(d, far < 60 ? dt : dt * 3);
    const A = d.bt.image.data;
    for (let i = 0; i < N_; i++) A.set(d.G[i], i * 12);
    d.bt.needsUpdate = true;
    d.U.uDg.value.set(d.tar, d.chalk, Math.max(d.wet, 0), 0);
    _e1.set(0, d.yaw, 0, 'YXZ');
    d.m.matrix.compose(_v1.set(d.x, d.y, d.z), _q2.setFromEuler(_e1), _sc.set(d.sc, d.sc, d.sc));
    d.m.matrixWorld.copy(d.m.matrix);
    const bl = VR.blob;
    if (bl && bl.n < bl.max) {
      _wm.compose(_v1.set(d.x, d.y + 0.02, d.z), _q2, _sc.set(0.5, 1, 1.05));
      bl.m.instanceMatrix.array.set(_wm.elements, bl.n++ * 16);
    }
  };
  HOOK.load.push(() => (asset.has('dog') ? R.load() : null));
  HOOK.draw.push(dt => {
    for (const d of R.L) R.draw(d, dt);
  });
  HOOK.sim.push(dt => {
    for (const d of R.L) {
      if (!R.geo) {
        /* no picture, but nose and eyes are somewhere */ const s = Math.sin(d.yaw) * 0.45,
          c = Math.cos(d.yaw) * 0.45;
        d.nose[0] = d.eye[0] = d.x + s;
        d.nose[1] = d.eye[1] = d.y + 0.5;
        d.nose[2] = d.eye[2] = d.z + c;
        d.u = (d.u + d.sp * dt) % 1;
        d.breath = Math.sin((d.t = (d.t || 0) + dt) * (d.brk ?? 1.6));
      }
      /* rain makes him wet, a shake throws most of it off */
      const out = typeof WX !== 'undefined' && WX.rain > 0.15 && !d.dry;
      d.wet = cl(d.wet + (out ? dt / 14 : -dt / 90), 0, 1);
      hear(d, dt);
    }
  });
  R.show = d => {
    if (!R.L.includes(d)) R.L.push(d);
    return d;
  };
  R.hide = d => {
    const i = R.L.indexOf(d);
    if (i >= 0) R.L.splice(i, 1);
    if (d && d.m) d.m.visible = false;
  };
  return R;
})();
