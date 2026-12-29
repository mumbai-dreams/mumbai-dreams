/* ============================================================
   18ka  THE OPTIC: a film camera on top of 18k.
        Focal lengths in millimetres (picture 36 mm wide) and one shape of picture, 2.35 : 1, whatever the window is; the black bars take the rest.
        A shot is asked for by how much of a person fills the picture and where the eyes stand in it; distance follows from the lens.
        The one who holds the camera has a body: he breathes, follows late and stops late. The focus is a distance that is pulled by hand,
        and what lies before or behind it melts into round discs (BokehPass).
        S.on, S.ots, S.duo, S.view, S.insert, S.follow make shots; S.pull moves the focus, S.push moves the camera in a shot that is running
   ============================================================ */
const OPTIC = {
  R: 2.35,
  bar: 0.1217,
  A: 0,
  out: 2.35,
  scissor: true,
  slim: 0,
  /* height of the picture in metres at the person, the lens a cameraman would take, where the eyes stand (0 = top, 1 = bottom), how far it is opened */
  size: {
    ecu: [0.215, 100, 0.43, 2.8],
    cu: [0.335, 85, 0.385, 2],
    mcu: [0.52, 75, 0.35, 1.8],
    ms: [0.92, 50, 0.29, 1.4],
    mls: [1.4, 40, 0.23, 1.6],
    fs: [2.2, 35, 0.17, 2],
  },
};
/* the bars: what a window has too much of in height. Never thinner than two rows of words */
OPTIC.fit = function () {
  const A = innerWidth / innerHeight || 16 / 9;
  if (A === OPTIC.A) return;
  OPTIC.A = A;
  const b = (OPTIC.bar = clamp((1 - A / OPTIC.R) / 2, 0.092, 0.33));
  OPTIC.out = A / (1 - 2 * b);
  const e = document.documentElement;
  if (e && e.style && e.style.setProperty) e.style.setProperty('--bar', (b * 100).toFixed(3) + 'vh');
};
const mmFov = mm => (2 * Math.atan(18 / mm / OPTIC.A) * 180) / PI,
  fovMm = f =>
    18 / ((Math.tan((f * PI) / 360) * 16) / 9); /* a lens as the angle of the whole window, and an old angle (made for 16 : 9) as a lens */
/* a slow wandering that never repeats: noise in one direction, smooth in speed and in change of speed */
const wander = (s, x) => {
  const i = Math.floor(x),
    f = x - i,
    u = f * f * f * (f * (f * 6 - 15) + 10);
  return lerp(hash(s * 7919 + i) * 2 - 1, hash(s * 7919 + i + 1) * 2 - 1, u);
};
const glide = (t, k) => {
  t = sat(t);
  return k === 'lin' ? t : k === 'out' ? 1 - (1 - t) * (1 - t) * (1 - t) : t * t * t * (t * (t * 6 - 15) + 10);
};

/* ---------- a stage that moves: the coach of a train, a boat, a lift ----------
   S.stage(fn): fn() gives the frame of the moment, sixteen numbers (x left, y up, z ahead, then the place). a.aboard(x, z, yaw, y) sets somebody into it; from then on his marks, his walks and every shot of this film
   are in metres of that frame, and camera and people are carried along without a tremble. A shot with { world: 1 } still looks at it from outside. a.ashore() puts him back on the ground where he stands */
const STAGE = { fn: null, F: null, yaw: 0, in: false };
STAGE.out = p => {
  const F = STAGE.F;
  return [
    F[0] * p[0] + F[4] * p[1] + F[8] * p[2] + F[12],
    F[1] * p[0] + F[5] * p[1] + F[9] * p[2] + F[13],
    F[2] * p[0] + F[6] * p[1] + F[10] * p[2] + F[14],
  ];
};
STAGE.inn = p => {
  const F = STAGE.F,
    x = p[0] - F[12],
    y = p[1] - F[13],
    z = p[2] - F[14];
  return [F[0] * x + F[1] * y + F[2] * z, F[4] * x + F[5] * y + F[6] * z, F[8] * x + F[9] * y + F[10] * z];
};
/* once a frame before the camera: where the stage is now, and everybody on it with it */
STAGE.step = () => {
  if (!STAGE.fn) return;
  STAGE.F = STAGE.fn();
  if (!STAGE.F) return;
  STAGE.yaw = Math.atan2(STAGE.F[8], STAGE.F[10]);
  for (const a of CINE.all) if (a.ab) a.carry();
};
/* run f in the frame of the stage */
STAGE.with = f => {
  const o = STAGE.in;
  STAGE.in = !!STAGE.F;
  try {
    return f();
  } finally {
    STAGE.in = o;
  }
};
Film.prototype.stage = function (fn, floor) {
  STAGE.fn = fn || null;
  STAGE.F = null;
  STAGE.floor = floor || null;
  STAGE.step();
  if (!this.stg) {
    this.stg = 1;
    this.undo.push(() => {
      STAGE.fn = STAGE.F = STAGE.floor = null;
      for (const a of CINE.all) a.ab = null;
    });
  }
};
{
  const A = Actor.prototype,
    oS = A.step,
    oE = A.eye,
    oP = A.post,
    oA = A.aimYaw;
  A.aboard = function (x, z, yaw = 0, y = 0) {
    this.unseat();
    if (this.hero && PL.on) exitVehicle(true);
    this.ab = { x, y, z, yaw };
    this.path = null;
    this.face = null;
    this.v = 0;
    this.st = 'idle';
    this.p.sp = 0;
    this.p.aboard = 1;
    this.hs = null;
    this.hn = -9;
    if (this.hero) heroPlain();
    if (STAGE.F) this.carry();
    return this;
  };
  A.ashore = function (yaw) {
    if (!this.ab) return this;
    const q = this.hero ? PL : this.p;
    this.carry();
    this.ab = null;
    this.p.aboard = 0;
    this.floor = undefined;
    this.hs = null;
    this.hn = -9;
    if (yaw !== undefined) q.yaw = yaw;
    if (this.hero) {
      PL.topY = PL.y;
      PL.fallY = undefined;
      syncPerson();
    }
    return this;
  };
  /* from the metres of the stage to the world */
  A.carry = function () {
    const B = this.ab,
      q = this.hero ? PL : this.p,
      w = STAGE.out([B.x, B.y, B.z]);
    q.x = w[0];
    q.y = w[1];
    q.z = w[2];
    q.yaw = wrapA(B.yaw + STAGE.yaw);
    if (this.hero) {
      const s = this.p.st,
        sp = this.p.sp;
      PL.topY = PL.y;
      syncPerson();
      this.p.st = s;
      this.p.sp = sp;
    } else this.p.rootQ.setFromAxisAngle(YAX, q.yaw + (this.p.dyaw || 0));
  };
  A.step = function (dt) {
    const B = this.ab;
    if (!B || !STAGE.F) return oS.call(this, dt);
    const q = this.hero ? PL : this.p;
    q.x = B.x;
    q.z = B.z;
    q.y = this.floor = B.y;
    q.yaw = B.yaw;
    oS.call(this, dt);
    B.x = q.x;
    B.z = q.z;
    B.yaw = q.yaw;
    /* over the sill and down: floor(x, z) = height of what one stands on */ if (STAGE.floor && this.st !== 'sit')
      B.y = damp(B.y, STAGE.floor(B.x, B.z), 13, dt);
    this.carry();
  };
  A.aimYaw = function (f) {
    if (this.ab && f instanceof Actor && f.ab) return Math.atan2(f.ab.x - this.ab.x, f.ab.z - this.ab.z);
    return oA.call(this, f);
  };
  A.eye = function () {
    const B = this.ab;
    if (!B || !STAGE.F) {
      const e = oE.call(this);
      return STAGE.in ? STAGE.inn(e) : e;
    }
    const L =
      this.hl && CINE.n - this.hn < 4
        ? this.hl
        : [B.x + Math.sin(B.yaw) * 0.1, B.y + (this.st === 'sit' ? 1.27 : 1.69) * this.size, B.z + Math.cos(B.yaw) * 0.1];
    return STAGE.in ? L.slice() : STAGE.out(L);
  };
  A.post = function (c) {
    oP.call(this, c);
    if (this.ab && STAGE.F) this.hl = STAGE.inn(this.head);
  };
  /* the eyes, smoothed for the camera. Kept in the metres of the stage as long as there is one */
  A.eyeS = function () {
    const h = this.hs;
    if (!h) return this.eye();
    return STAGE.F && !STAGE.in ? STAGE.out(h) : h;
  };
}
/* which way somebody's body points, in the frame that counts now */ const yawOf = a =>
  STAGE.in ? (a.ab ? a.ab.yaw : wrapA(a.b.yaw - STAGE.yaw)) : a.b.yaw;

/* ---------- the operator ---------- */
const OPER = { yaw: 0, pitch: 0, vy: 0, vp: 0, seed: 1, f: 0, fz: 2, roll: 0 };
/* s.hand: 0 = on a stand, .35 = held breath, 1 = on the shoulder. Angles in radians at 50 mm; a longer lens is held more carefully, but never as still as its picture would need */
OPER.shake = function (s, t, mm) {
  const h =
      (s.hand ?? 0.35 * (s.sway ?? 1)) *
      /* the setting for camera shake counts here too */ (0.12 + 0.88 * (typeof SET !== 'undefined' ? (SET.shake ?? 1) : 1)),
    a = (OPER.a = OPER.a || [0, 0, 0, 0, 0, 0]),
    k = h * Math.pow(50 / mm, 0.55),
    q = OPER.seed,
    br = Math.sin(t * TAU * 0.26 + q),
    b2 = Math.sin(t * TAU * 0.26 + q + 0.7);
  a[0] =
    k *
    (0.0052 * wander(q, t * 0.21) + 0.003 * wander(q + 1, t * 0.57) + 0.0011 * wander(q + 2, t * 1.7) + 0.00022 * wander(q + 3, t * 6.3));
  a[1] =
    k *
    (0.004 * wander(q + 4, t * 0.24) +
      0.0024 * wander(q + 5, t * 0.63) +
      0.001 * wander(q + 6, t * 1.9) +
      0.00022 * wander(q + 7, t * 6.9) +
      0.0011 * br);
  a[2] = k * 0.0036 * wander(q + 8, t * 0.31);
  a[3] = h * (0.013 * wander(q + 9, t * 0.19) + 0.004 * wander(q + 10, t * 0.8));
  a[4] = h * (0.007 * wander(q + 11, t * 0.23) + 0.0026 * b2);
  a[5] = h * 0.01 * wander(q + 12, t * 0.17);
  return a;
};
/* the lowest place for a lens. In a railway cutting the platform or the bed of the track counts, not the street above it */
OPER.floor = (x, z, y) => {
  if (y < -0.5 && typeof RAIL !== 'undefined' && RAIL.near && RAIL.near.at(x, z)) {
    const q = railAt(x, z, 34, {});
    if (q.L) return railFloorAt(q.L.k, q.s, q.o, y);
  }
  return Math.max(groundAt(x, z, y), SEA_Y);
};
/* a shot with { own: 1 } is seen through the eyes of its person: his head is left out as long as it runs */
const NOHEAD = new Set(['head', 'eyes', 'hair', 'front', 'beard', 'brows', 'lashes']);
OPER.through = s => {
  if (typeof NEARP === 'undefined' || !NEARP.S) return;
  for (const q of NEARP.S)
    if (s && s.o && s.o.own && s.a && q.c === s.a.b) q.hide = NOHEAD;
    else if (q.hide === NOHEAD) q.hide = null;
};
/* once a frame while a film runs */
CINE.camera = function (dt) {
  OPER.through(this.shot);
  STAGE.step();
  /* what a scene wants to do in every picture: S.tick = dt => ... */ if (this.S && this.S.tick) this.S.tick(dt);
  const s = this.shot;
  if (!s) return;
  OPTIC.fit();
  s.t += dt;
  const LO = STAGE.F && !s.world;
  STAGE.in = !!STAGE.F;
  for (const a of this.all) {
    const e = a.eye();
    /* a driver has no place before he is drawn for the first time */ if (!(e[0] + e[1] + e[2] < 1e9)) {
      a.hs = null;
      continue;
    }
    if (!a.hs || s.n < 3) a.hs = e.slice();
    else for (let i = 0; i < 3; i++) a.hs[i] = damp(a.hs[i], e[i], i === 1 ? 5 : 7, dt);
  }
  if (s.b && s.b.hs === null) s.b.hs = s.b.eye().slice();
  STAGE.in = !!LO;
  let r;
  try {
    r = s.f(s.t, dt);
  } finally {
    STAGE.in = false;
  }
  if (LO) r = [...STAGE.out(r), ...STAGE.out(r.slice(3))];
  if (!Number.isFinite(r[0] + r[1] + r[2] + r[3] + r[4] + r[5])) {
    s.B = null;
    return;
  }
  const t = GU.uTime.value,
    mm = (OPER.mm = s.mm
      ? (s.mm2 ? lerp(s.mm, s.mm2, glide(s.t / (s.d || 6), s.ease)) : s.mm) * ((s.pick && s.pick[4]) || 1)
      : fovMm(s.fov2 ? lerp(s.fov, s.fov2, smooth(0, 1, sat(s.t / s.d))) : s.fov || 40)),
    tn = 18 / mm;
  if (s.n < 1) OPER.seed = (((CINE.cuts || 0) * 13) % 971) + 1;
  let [x, y, z] = r,
    dx = r[3] - x,
    dy = r[4] - y,
    dz = r[5] - z,
    yaw = Math.atan2(dx, dz) + Math.atan((s.sx || 0) * tn),
    pitch = Math.atan2(dy, Math.max(1e-3, hyp(dx, dz))) - Math.atan(((s.sy || 0) * tn) / OPTIC.out);
  /* he does not nail the face to a point of the picture: small movements are let go, larger ones he follows a moment later, and he comes to rest softly */
  if (s.n < 2 || s.car || s.lock || !(s.a || s.live)) {
    OPER.yaw = yaw;
    OPER.pitch = pitch;
    OPER.vy = OPER.vp = 0;
  } else {
    const w = s.w ?? 3.6,
      dead = (s.dead ?? 0.01) * Math.min(1.4, 50 / mm),
      n = Math.max(1, Math.ceil(dt / 0.02)),
      h = dt / n,
      free = e => Math.sign(e) * Math.max(0, Math.abs(e) - dead);
    for (let i = 0; i < n; i++) {
      OPER.vy += (w * w * free(wrapA(yaw - OPER.yaw)) - 2 * w * 0.92 * OPER.vy) * h;
      OPER.vp += (w * w * free(pitch - OPER.pitch) - 2 * w * 0.92 * OPER.vp) * h;
      OPER.yaw += OPER.vy * h;
      OPER.pitch += OPER.vp * h;
    }
  }
  s.n++;
  const q = OPER.shake(s, t, mm);
  yaw = OPER.yaw + q[0];
  pitch = OPER.pitch + q[1];
  x += q[3] * Math.cos(yaw);
  z -= q[3] * Math.sin(yaw);
  y += q[4];
  x += q[5] * Math.sin(yaw);
  z += q[5] * Math.cos(yaw);
  if (!s.car && !LO) y = Math.max(y, OPER.floor(x, z, y) + 0.1);
  CAM.shake = Math.max(0, CAM.shake - dt * 2.6);
  const j = CAM.shake * CAM.shake * 0.035;
  if (j > 0) {
    yaw += wander(3, t * 17) * j;
    pitch += wander(4, t * 19) * j;
  }
  camera.position.set(x, y, z);
  const c = Math.cos(pitch);
  camera.up.set(0, 1, 0);
  camera.lookAt(x + Math.sin(yaw) * c, y + Math.sin(pitch), z + Math.cos(yaw) * c);
  const roll = q[2] + (s.roll || 0);
  if (roll) camera.rotateZ(roll);
  const f = mmFov(mm);
  if (Math.abs(camera.fov - f) > 0.004) {
    camera.fov = f;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();
  if (s.settle) {
    OPER.settle(s, dt);
    return;
  }
  CAM.fov = f;
  CAM.yaw = yaw;
  CAM.p.copy(camera.position);
  if (this.snap) {
    this.snap = 0;
    EYE.t = 0;
    eyeStep(6);
  }
};
/* the last picture of a film goes over into the player's own camera: that one already runs, unseen, and in a few seconds the film's camera glides into its place */
OPER.settle = function (s, dt) {
  const Z = s.settle,
    k = (Z.k = glide((s.t - Z.t0) / Z.d)),
    P = Z.P || (Z.P = new V3()),
    Q0 = Z.Q || (Z.Q = new THREE.Quaternion()),
    f = camera.fov;
  P.copy(camera.position);
  Q0.copy(camera.quaternion);
  if (!Z.on) {
    Z.on = 1;
    CAM.yaw = Z.yaw ?? PL.yaw;
    CAM.pitch = Z.pitch ?? -0.1;
    CAM.snap = true;
    CAM.fov = 58;
    CAM.off = 0;
  }
  const m = MOUSE.dx,
    n = MOUSE.dy;
  if (k < 0.75) MOUSE.dx = MOUSE.dy = 0;
  else {
    MOUSE.dx = m;
    MOUSE.dy = n;
  }
  CINE.game(dt);
  const g = Z.R || (Z.R = new THREE.Quaternion());
  g.copy(camera.quaternion);
  const F = camera.fov;
  camera.position.lerpVectors(P, camera.position, k);
  camera.quaternion.copy(Q0).slerp(g, k);
  camera.fov = lerp(f, F, k);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
};
Film.prototype.settle = function* (d = 2.8, o = {}) {
  const s = CINE.shot;
  if (!s) return;
  this.flow = true;
  s.settle = Object.assign({ t0: s.t, d, k: 0 }, o);
  OPTIC.slim = 0;
  this.later(d * 0.35, () => document.body.classList.remove('cine'));
  yield d;
};
/* where a point of the world lies in the picture between the bars: x and y from -1 to 1, z = how far in front of the lens. For the current camera */
OPTIC.at = function (p) {
  _v1.set(p[0], p[1], p[2]).applyMatrix4(camera.matrixWorldInverse);
  const z = -_v1.z,
    k = 18 / OPER.mm;
  return [_v1.x / Math.max(0.01, z) / k, (_v1.y / Math.max(0.01, z) / k) * OPTIC.out, z];
};
/* is a head whole in the picture, seen from a towards T with an old angle of view: used by S.wide to find a better place */
CINE.holds = (f =>
  function (a, T, fov, e) {
    const as = camera.aspect;
    camera.aspect = 16 / 9;
    try {
      return f(a, T, fov, e);
    } finally {
      camera.aspect = as;
    }
  })(CINE.holds);

/* ---------- shots ---------- */
{
  const P = Film.prototype,
    D2 = PI / 180,
    dirY = a => [Math.sin(a), Math.cos(a)];
  /* the tripod is on wheels: whoever walks out of his place by more than a hand's breadth is followed, late and softly */ const along = (
    B,
    p,
    e,
    t,
    w = 1.9,
  ) => {
    const dt = clamp(t - B.t, 0, 0.05);
    B.t = t;
    if (!dt) return;
    const dx = e[0] - p[0],
      dy = e[1] - p[1],
      dz = e[2] - p[2],
      l = Math.hypot(dx, dy, dz);
    if (l < 0.16) return;
    const k = ((1 - Math.exp(-w * dt)) * (l - 0.16)) / l;
    p[0] += dx * k;
    p[1] += dy * k;
    p[2] += dz * k;
  };
  /* which way somebody faces: to the one he talks to, else where his body points */ const front = (a, b, o) => {
    if (o.yaw !== undefined) return o.yaw;
    if (b) {
      const A = a.eye(),
        B = b.eye ? b.eye() : b;
      return Math.atan2(B[0] - A[0], B[2] - A[2]);
    }
    return yawOf(a) + (o.turn || 0);
  };
  /* where that face will really point: somebody who looks at a thing, not at whom he talks to, or who sits sideways and cannot turn. The lens goes there, to the side of it on which it stood anyway. [yaw, side] */
  const gaze = (a, b, o, q) => {
    const y = front(a, b, o);
    if (o.yaw !== undefined || !a.headTo || a.seat || a.ab) return [y, 1];
    let T = a.look;
    if (typeof T === 'function') T = T();
    if (T === undefined && b && b.eye && CINE.S) T = CINE.S.focus === a ? CINE.S.to : CINE.S.focus;
    if (typeof T === 'string') T = T === 'cam' || T === 'me' ? null : CINE.S && CINE.S.A[T];
    if (!T || T === a) return [y, 1];
    const e = T.eye ? T.eye() : T.length ? T : [T.x, 0, T.z],
      h = a.headTo(Math.atan2(e[0] - a.x, e[2] - a.z), !!T.eye),
      g = wrapA(h - y);
    return Math.abs(g) > 0.6 ? [h, Math.sign(g) === Math.sign(q) ? -1 : 1] : [y, 1];
  };
  /* the camera stays on one side of the line between two people whoever it looks at: +1 = to the left of the one who came into the scene first, as he looks at the other */
  P.sideOf = function (a, b, o = {}) {
    if (o.cross) return -this.sideOf(a, b, { side: o.side });
    const K = Object.values(this.A),
      s = o.side ?? this.side;
    return s * (b && b.eye && K.indexOf(b) < K.indexOf(a) ? -1 : 1);
  };
  /* a place, a lens and a way of moving, put together. p(D, up, side, t, da) gives [lens, point looked at]; the first free place of a list is taken: nearer with a shorter lens (the same picture), a little round, higher, and only at the very end over the line */
  P.film = function (s, sd) {
    s.world = (s.o || {}).world;
    if (STAGE.F && !s.world) s.raw = 1; /* the houses are not in the metres of a coach: there the director looks after free sight himself */
    const T = () => (s.a ? s.a.eyeS() : s.point()),
      L = [
        [1, 0, sd],
        [0.84, 0, sd],
        [1, 0, sd, 0.16],
        [1, 0, sd, -0.16],
        [0.7, 0.02, sd],
        [1, 0.16, sd],
        [0.84, 0.05, sd, 0.34],
        [0.84, 0.05, sd, -0.34],
        [0.58, 0.04, sd],
        [0.7, 0.25, sd, 0.2],
        [0.58, 0.1, sd, 0.5],
        [0.58, 0.1, sd, -0.5],
        [0.48, 0.05, sd],
      ].concat(
        s.b || s.cross
          ? [
              [1, 0, -sd],
              [0.7, 0.05, -sd],
            ]
          : [],
      );
    const head = (e, r, skip) =>
        Object.values(this.A).some(q => {
          if (skip.includes(q) || q.seat || !CINE.all.has(q)) return false;
          const h = q.eye(),
            dx = r[0] - e[0],
            dz = r[2] - e[2],
            l = dx * dx + dz * dz || 1,
            k = ((h[0] - e[0]) * dx + (h[2] - e[2]) * dz) / l;
          return k > 0.12 && k < 1.08 && hyp(e[0] + dx * k - h[0], e[2] + dz * k - h[2]) < 0.3;
        }),
      who = s.see || [s.a].filter(Boolean);
    const ok = c => {
      const r = s.p(c[0], c[1], c[2], 0, c[3] || 0),
        end = s.go ? s.p(c[0], c[1], c[2], s.d || 8, c[3] || 0) : null;
      for (const q of end ? [r, end] : [r]) {
        for (const a of who.length ? who : [null]) {
          const e = a ? a.eyeS() : T();
          if (
            head(e, q, [a, s.b, s.a]) ||
            CINE.blocked(e[0], e[1], e[2], q[0], q[1], q[2], a && a.seat ? a.seat.v : a && a.hero ? PL.on : null)
          )
            return false;
        }
      }
      return true;
    };
    s.film = 1;
    s.pick = [1, 0, sd, 0, 1];
    const put = c => [c[0], c[1], c[2], c[3] || 0, c[0]];
    s.list = s.raw ? [] : L.filter(ok).slice(0, 5).map(put);
    /* a counter or a wall before him: then rather his profile than the inside of a wall */ if (!s.raw && !s.list.length)
      s.list = [
        [0.9, 0, sd, 0.75],
        [0.9, 0, -sd, 0.3],
        [0.8, 0.05, sd, 1.1],
        [0.8, 0.05, -sd, 0.75],
        [0.62, 0.08, sd, 0.8],
        [0.62, 0.08, -sd, 0.8],
        [0.7, 0.1, -sd, 1.1],
        [0.7, 0.05, sd, 1.5],
        [0.7, 0.05, -sd, 1.5],
        [0.45, 0.1, sd, 0.6],
        [0.45, 0.1, -sd, 0.6],
      ]
        .filter(ok)
        .slice(0, 3)
        .map(put);
    if (s.list.length) s.pick = s.list[0];
    else if (!s.raw) CINE.log.push([this.name, 'BLOCKED ' + s.name, +this.t.toFixed(1)]);
    s.f = t => s.p(s.pick[0], s.pick[1], s.pick[2], t, s.pick[3]);
    s.use = i => {
      s.pick = s.list[i];
    };
    s.face = who.length ? () => who.map(a => a.eyeS()) : null;
    const c0 = s.clear;
    s.clear = () => {
      s.B = null;
      if (c0) c0();
    };
    return s;
  };
  const SZ = o => {
    const z = OPTIC.size[o.size || 'mcu'];
    return { H: o.H ?? z[0], mm: o.mm ?? z[1], ey: o.eye ?? z[2], T: o.T ?? z[3] };
  };
  /* one person. from = degrees between his eyes' line and the lens (0 = he looks into it, 90 = profile), h = lens above his eyes in metres, side, at = where the eyes stand from left to right (0..1; by itself: more air in the direction he looks),
     push / slide / rise = metres the camera travels in dur seconds, b = whom he looks at (keeps the camera on its side of the line) */
  P.on = function (a, o = {}) {
    if (typeof a === 'string') a = this.A[a];
    let b = o.b === undefined ? null : typeof o.b === 'string' ? this.A[o.b] : o.b;
    const sd = b ? this.sideOf(a, b, o) : (o.side ?? this.side),
      Z = SZ(o),
      fr = (o.from ?? 32) * D2;
    const s = {
      name: o.name || (o.size || 'mcu') + ' ' + a.id,
      a,
      b: b && b.eye ? b : null,
      mm: Z.mm,
      mm2: o.mm2,
      T: Z.T,
      H: Z.H,
      foc: () => a.eyeS(),
      hand: o.hand ?? 0.35,
      sy: 1 - 2 * Z.ey,
      d: o.dur || 8,
      ease: o.ease || 'io',
      k: 1,
      o,
      raw: o.raw,
      roll: o.roll,
      dead: o.dead,
      w: o.w,
      go: o.push || o.slide || o.rise,
      live: 1,
      see: o.see,
    };
    s.p = (D, up, q, t, da) => {
      /* the place is chosen when the picture begins; afterwards only the camera's own move changes it, not every nod of the actor */ if (
        !s.B ||
        s.n < 3
      ) {
        const G = gaze(a, b, o, q);
        s.B = { e: a.eyeS().slice(), y: G[0], f: G[1], t };
      }
      const B = s.B,
        e = a.eyeS();
      q *= B.f;
      if (!o.stand) along(B, B.e, e, t, o.lag);
      const d = ((Z.H * Z.mm * OPTIC.out) / 36) * D,
        y = B.y + (fr + da) * q,
        c = Math.cos(o.pitch || 0),
        k = glide(t / s.d, s.ease),
        r = Math.max(0.45, d - (o.push || 0) * k),
        [X, Z_] = dirY(y);
      s.sx = o.at !== undefined ? o.at * 2 - 1 : Math.sin(fr + da) * q * 0.4 * Math.min(1, 0.52 / Z.H + 0.35);
      return [
        B.e[0] + X * r + Z_ * (o.slide || 0) * (k - 0.5),
        B.e[1] + (o.h ?? -0.03) + up + (o.rise || 0) * (k - (o.rise ? 0.5 : 0)),
        B.e[2] + Z_ * r - X * (o.slide || 0) * (k - 0.5),
        e[0],
        e[1],
        e[2],
      ];
    };
    return this.film(s, sd);
  };
  /* over somebody's shoulder: b's head and shoulder stand dark and soft at the edge, a looks past the lens */
  P.ots = function (a, b, o = {}) {
    if (typeof a === 'string') a = this.A[a];
    if (typeof b === 'string') b = this.A[b];
    const sd = this.sideOf(a, b, o),
      bk = o.back ?? 0.8,
      mmA = o.mm;
    const s = {
      name: o.name || 'over ' + b.id + ' on ' + a.id,
      a,
      b,
      T: o.T ?? 1.8,
      foc: () => a.eyeS(),
      hand: o.hand ?? 0.45,
      d: o.dur || 8,
      ease: o.ease || 'io',
      k: 1,
      o,
      live: 1,
      go: o.push,
      see: [a],
      over: b,
      raw: o.raw,
    };
    s.p = (D, up, q, t, da) => {
      if (!s.B || s.n < 3) s.B = { A: a.eyeS().slice(), B: b.eyeS().slice() };
      const A = s.B.A,
        B = s.B.B,
        dx = A[0] - B[0],
        dz = A[2] - B[2],
        d = hyp(dx, dz) || 1,
        ux = dx / d,
        uz = dz / d,
        H = o.H ?? 0.74;
      /* how far to the side: until his head stands at the edge and the other one in the far third */ const bx = o.edge ?? 0.8,
        ax = o.at !== undefined ? Math.abs(o.at * 2 - 1) : 0.26,
        L = bk * D + d,
        mm = mmA || clamp((L * 36) / (H * OPTIC.out), 28, 85),
        tn = 18 / mm;
      let off = 0.5;
      for (let i = 0; i < 12; i++) {
        const ga = Math.atan(off / L),
          gb = Math.atan(off / (bk * D));
        off *= clamp((Math.atan(bx * tn) + Math.atan(ax * tn)) / Math.max(0.02, gb - ga), 0.8, 1.25);
      }
      off = clamp(off, 0.28, 0.9) + (da || 0) * 0.5;
      s.mm = mm / D;
      const kp = (o.push || 0) * glide(t / s.d, s.ease),
        e = a.eyeS(),
        sx = -uz * q,
        sz = ux * q;
      /* to the left of a, as he looks at b, for q = 1 */ s.sx = ax * q;
      s.sy = 1 - 2 * (o.eye ?? 0.33);
      return [
        B[0] - ux * (bk * D - kp) + sx * off,
        Math.min(A[1], B[1]) + (o.h ?? 0.07) + up,
        B[2] - uz * (bk * D - kp) + sz * off,
        e[0],
        e[1],
        e[2],
      ];
    };
    return this.film(s, sd);
  };
  /* two people. rake = degrees from the flat view: 0 = both in profile, 40 = one large and near, the other behind him */
  P.duo = function (a, b, o = {}) {
    if (typeof a === 'string') a = this.A[a];
    if (typeof b === 'string') b = this.A[b];
    const sd = this.sideOf(a, b, o),
      Z = SZ(Object.assign({ size: 'ms' }, o)),
      rk = (o.rake ?? 24) * D2;
    const s = {
      name: o.name || 'two ' + a.id + ' ' + b.id,
      a,
      b,
      mm: Z.mm,
      T: o.T ?? 2.8,
      foc: () => (o.foc || a).eyeS(),
      hand: o.hand ?? 0.35,
      sx: (o.at ?? 0.5) * 2 - 1,
      sy: 1 - 2 * Z.ey,
      d: o.dur || 8,
      ease: o.ease || 'io',
      k: 1,
      o,
      live: 1,
      go: o.push || o.slide,
      see: o.see || [a, b],
      two: 1,
      raw: o.raw,
    };
    s.p = (D, up, q, t, da) => {
      if (!s.B || s.n < 3) s.B = { A: a.eyeS().slice(), B: b.eyeS().slice() };
      const A = s.B.A,
        B = s.B.B,
        dx = B[0] - A[0],
        dz = B[2] - A[2],
        w = hyp(dx, dz) || 1,
        y = Math.atan2(dx, dz) + (PI / 2) * q - (rk + da) * q,
        H = Math.max(Z.H, (w * Math.cos(rk) + 0.75) / OPTIC.out),
        k = glide(t / s.d, s.ease),
        r = ((H * Z.mm * OPTIC.out) / 36) * D - (o.push || 0) * k,
        [X, Zz] = dirY(y),
        mx = (A[0] + B[0]) / 2,
        mz = (A[2] + B[2]) / 2,
        sl = (o.slide || 0) * (k - 0.5),
        ey = (A[1] + B[1]) / 2;
      return [mx + X * r + Zz * sl, ey + (o.h ?? -0.12) + up, mz + Zz * r - X * sl, mx, ey, mz];
    };
    return this.film(s, sd);
  };
  /* anywhere: from p to p2 while looking at l (point, function or actor, l2 = where the look ends). at = [x, y] place of l in the picture (0..1) */
  P.view = function (p, l, o = {}) {
    const act = l instanceof Actor,
      G = typeof p === 'function',
      at = o.at || [0.5, act ? 0.35 : 0.5],
      T = t => (act ? l.eyeS() : typeof l === 'function' ? l(t) : l);
    const s = {
      name: o.name || 'view',
      a: o.a || (act ? l : null),
      b: null,
      T: o.T ?? 2.8,
      mm: o.mm || 35,
      mm2: o.mm2,
      sx: at[0] * 2 - 1,
      sy: 1 - 2 * at[1],
      d: o.dur || 8,
      ease: o.ease || 'lin',
      hand: o.hand ?? 0.25,
      k: o.sharp ? 0 : 1,
      live: act,
      go: 1,
      raw: o.raw,
      lock: o.lock,
      see: o.see || (act ? [l] : []),
      o,
      w: o.w,
      lamp: o.lamp,
      roll: o.roll,
      point: () => T(0),
    };
    s.foc = o.foc ? () => (o.foc.eyeS ? o.foc.eyeS() : typeof o.foc === 'function' ? o.foc() : o.foc) : () => T(s.t || 0);
    s.p = (D, up, q, t, da) => {
      const k = glide(t / s.d, s.ease),
        P0 = G ? p(t) : o.p2 ? p.map((v, i) => lerp(v, o.p2[i], k)) : p,
        A = T(t),
        L = o.l2 ? A.map((v, i) => lerp(v, o.l2[i], k)) : A,
        dx = P0[0] - L[0],
        dz = P0[2] - L[2],
        c = Math.cos(da || 0),
        n = Math.sin(da || 0);
      return [L[0] + (dx * c + dz * n) * D, P0[1] + up, L[2] + (dz * c - dx * n) * D, L[0], L[1], L[2]];
    };
    return this.film(s, 1);
  };
  /* a thing: hands, a key, money. dir = [degrees round (0 = seen from the south), degrees above], H = metres that fill the picture */
  P.insert = function (l, dir, o = {}) {
    const mm = o.mm || 85,
      H = o.H || 0.3,
      d = (H * mm * OPTIC.out) / 36,
      y = dir[0] * D2,
      e = dir[1] * D2,
      T = () => (typeof l === 'function' ? l() : l),
      off = [Math.sin(y) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(y) * Math.cos(e) * d];
    const s = this.view(
      () => {
        const q = T();
        return [q[0] + off[0], q[1] + off[1], q[2] + off[2]];
      },
      T,
      Object.assign({ name: 'insert', mm, T: 2.8, hand: 0.3, raw: 1 }, o),
    );
    /* no face in the picture, and yet hands and things are lit like faces (18kb) */ s.lampsOn = 1;
    return s;
  };
  /* walking with somebody: behind him (from = 180), beside, or before him. The body of the one who carries the camera starts late and stops late */
  P.follow = function (a, o = {}) {
    if (typeof a === 'string') a = this.A[a];
    const Z = SZ(Object.assign({ size: 'ms' }, o)),
      fr = (o.from ?? 180) * D2,
      s = {
        name: o.name || 'follow ' + a.id,
        a,
        mm: Z.mm,
        T: Z.T,
        foc: () => (o.foc ? o.foc.eyeS() : a.eyeS()),
        hand: o.hand ?? 0.8,
        sx: (o.at ?? 0.5) * 2 - 1,
        sy: 1 - 2 * Z.ey,
        d: o.dur || 8,
        k: 1,
        live: 1,
        w: o.w ?? 3,
        o,
        raw: o.raw,
        see: [a],
      };
    s.p = (D, up, q, t, da) => {
      const e = a.eye(),
        d = ((Z.H * Z.mm * OPTIC.out) / 36) * D,
        v = yawOf(a);
      if (!s.B || s.n < 3) s.B = { e: e.slice(), y: v, t };
      const B = s.B,
        dt = clamp(t - B.t, 0, 0.05),
        w = o.lag ?? 2.4;
      if (dt > 0) {
        B.t = t;
        for (let i = 0; i < 3; i++) B.e[i] = damp(B.e[i], e[i], w, dt);
        B.y = dampA(B.y, v, w * 0.7, dt);
      }
      const [X, Zz] = dirY(B.y + (fr + da) * (o.side ?? 1));
      return [B.e[0] + X * d, B.e[1] + (o.h ?? -0.05) + up, B.e[2] + Zz * d, e[0], e[1], e[2]];
    };
    return this.film(s, 1);
  };
  /* after somebody along the very way he goes, so that the camera passes through the same door: path = his points [x, z], d = metres behind him (d2 at the end), y = height of the lens over his feet */
  P.trail = function (a, path, o = {}) {
    if (typeof a === 'string') a = this.A[a];
    const l = [0];
    for (let i = 1; i < path.length; i++) l.push(l[i - 1] + hyp(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const n = path.length - 1,
      at = d => {
        if (d <= 0) return path[0];
        let i = 1;
        while (i < n && l[i] < d) i++;
        const k = Math.min(1, (d - l[i - 1]) / Math.max(1e-6, l[i] - l[i - 1]));
        return [lerp(path[i - 1][0], path[i][0], k), lerp(path[i - 1][1], path[i][1], k)];
      },
      home = (x, z) => {
        let b = 1e9,
          r = 0;
        for (let i = 1; i <= n; i++) {
          const ax = path[i - 1][0],
            az = path[i - 1][1],
            ux = path[i][0] - ax,
            uz = path[i][1] - az,
            L = ux * ux + uz * uz || 1,
            k = clamp(((x - ax) * ux + (z - az) * uz) / L, 0, 1),
            d = hyp(ax + ux * k - x, az + uz * k - z);
          if (d < b - 1e-4) {
            b = d;
            r = lerp(l[i - 1], l[i], k);
          }
        }
        return r;
      };
    const Z = SZ(Object.assign({ size: 'fs' }, o)),
      s = {
        name: o.name || 'trail ' + a.id,
        a,
        mm: Z.mm,
        T: Z.T,
        foc: () => a.eyeS(),
        hand: o.hand ?? 0.7,
        sx: (o.at ?? 0.5) * 2 - 1,
        sy: 1 - 2 * Z.ey,
        d: o.dur || 6,
        k: 1,
        live: 1,
        w: o.w ?? 2.6,
        o,
        raw: 1,
        see: [a],
      };
    s.p = (D, up, q, t) => {
      const e = a.eye(),
        b = a.ab || a.b;
      let W = s.B;
      if (!W || s.n < 3) W = s.B = { r: home(b.x, b.z), t, p: null };
      const dt = clamp(t - W.t, 0, 0.05);
      W.t = t;
      /* the place on the path only ever goes forward */ const r = home(b.x, b.z);
      if (r > W.r) W.r = r;
      const d = lerp(o.d ?? 2, o.d2 ?? o.d ?? 2, glide(t / s.d)),
        g = at(W.r - d),
        y = b.y + (o.y ?? 1.5),
        h = [g[0], y, g[1]];
      if (!W.p) W.p = h;
      for (let i = 0; i < 3; i++) W.p[i] = damp(W.p[i], h[i], o.lag ?? 3.2, dt);
      return [W.p[0], W.p[1], W.p[2], e[0], e[1] + (o.look ?? 0), e[2]];
    };
    return this.film(s, 1);
  };
  /* in a vehicle's own frame (x left, y up, z ahead): p to p2, looking at an actor or a point of that frame */
  P.rig = function (v, p, l, o = {}) {
    /* v may also be a function that gives the frame of the moment as sixteen numbers (a coach of a train) */ const M =
        typeof v === 'function' ? v : null,
      w3 = q => {
        if (M) {
          const F = M();
          return [
            F[0] * q[0] + F[4] * q[1] + F[8] * q[2] + F[12],
            F[1] * q[0] + F[5] * q[1] + F[9] * q[2] + F[13],
            F[2] * q[0] + F[6] * q[1] + F[10] * q[2] + F[14],
          ];
        }
        _bA.set(q[0], q[1], q[2]).applyQuaternion(_bQ);
        return [v.x + _bA.x, v.y + _bA.y, v.z + _bA.z];
      },
      at = o.at || [0.5, 0.4],
      s = {
        name: o.name || 'rig',
        a: l instanceof Actor ? l : null,
        car: v,
        mm: o.mm || 50,
        T: o.T ?? 1.8,
        sx: at[0] * 2 - 1,
        sy: 1 - 2 * at[1],
        d: o.dur || 8,
        ease: o.ease || 'lin',
        hand: o.hand ?? 0.5,
        k: 1,
        o,
        raw: 1,
      };
    s.f = t => {
      if (!M) {
        _e1.set((v.pitch || 0) * 0.6, v.yaw, (v.roll || 0) * 0.6, 'YXZ');
        _bQ.setFromEuler(_e1);
      }
      const k = glide(t / s.d, s.ease),
        P0 = w3(o.p2 ? p.map((q, i) => lerp(q, o.p2[i], k)) : p);
      if (l instanceof Actor) {
        const h = l.eyeS();
        return [...P0, h[0], h[1], h[2]];
      }
      return [...P0, ...w3(l)];
    };
    s.foc = () => {
      if (o.foc) return o.foc.eyeS ? o.foc.eyeS() : o.foc();
      const r = s.f(s.t || 0);
      return [r[3], r[4], r[5]];
    };
    return s;
  };
  /* the focus goes from where it is to somebody or something else, in d seconds; it leaves slowly and arrives slowly */
  P.pull = function (to, d = 0.8, wait = 0) {
    const s = CINE.shot;
    if (!s) return;
    s.rack = { from: s.foc, to: to instanceof Actor ? () => to.eyeS() : typeof to === 'function' ? to : () => to, t0: s.t + wait, d };
  };
  /* the running shot moves in on what matters: metres nearer in d seconds */
  P.push = function (m, d = 3) {
    const s = CINE.shot;
    if (!s || !s.f || s.pushed) return;
    const f = s.f,
      t0 = s.t;
    s.pushed = 1;
    s.f = t => {
      const r = f(t),
        k = glide((t - t0) / d) * m,
        dx = r[3] - r[0],
        dy = r[4] - r[1],
        dz = r[5] - r[2],
        l = Math.hypot(dx, dy, dz) || 1,
        q = Math.min(k, l - 0.5) / l;
      r[0] += dx * q;
      r[1] += dy * q;
      r[2] += dz * q;
      return r;
    };
  };
  /* the names all older scenes use, with the same places as before but a longer lens from further back, air in front of the eyes, and the camera always on the same side */
  P.close = function (a, b, o = {}) {
    const d = o.d ?? 1.62,
      H = 2 * d * Math.tan(((o.fov || 23) * PI) / 360) * 0.7566;
    return this.on(a, {
      name: o.name || 'close ' + a.id,
      b,
      side: o.side,
      H,
      mm: clamp((75 * 0.5) / H, 55, 90),
      from: (o.ang ?? 0.56) / D2,
      h: o.up ?? -0.02,
      eye: 0.36,
      T: (1.8 / clamp(o.dof ?? 1.2, 0.3, 1.6)) * 1.2,
      push: Math.min(0.34, (o.push ?? 0.035) * 5),
      dur: 9,
      hand: 0.35 * (o.sway ?? 1),
      raw: o.raw,
    });
  };
  P.over = function (a, b, o = {}) {
    return this.ots(a, b, {
      name: o.name || 'over ' + a.id,
      side: o.side,
      back: o.back ? o.back + 0.15 : undefined,
      h: o.up ? o.up + 0.04 : undefined,
      hand: 0.4 * (o.sway ?? 1),
      raw: o.raw,
    });
  };
  P.two = function (a, b, o = {}) {
    const d = o.d ?? 2.5,
      H = 2 * (d + 0.6) * Math.tan(((o.fov || 33) * PI) / 360) * 0.7566;
    return this.duo(a, b, {
      name: o.name || 'two',
      side: o.side,
      H,
      mm: 50,
      rake: (o.ang || 0) / D2 + 20,
      push: Math.min(0.3, (o.push ?? 0.03) * 5),
      dur: 9,
      hand: 0.35 * (o.sway ?? 1),
      raw: o.raw,
    });
  };
}

/* ---------- what lies out of focus ----------
   The picture is halved, every point learns how far it would spread (its disc), then each point of the blurred picture gathers what spreads over it: once for what lies
   behind the focus, once, coarser, for what stands before it. Nothing sharp ever runs into the blur, and a blurred shoulder really covers what is behind it */
const BOKEH = { max: 0.03 /* largest disc, as a share of the width of the picture (radius) */, on: true };
class BokehPass {
  constructor(w, h) {
    this.enabled = false;
    this.needsSwap = true;
    this.clear = false;
    this.renderToScreen = false;
    this.z = 2;
    this.mm = 50;
    this.T = 2;
    const hw = Math.max(2, w >> 1),
      hh = Math.max(2, h >> 1),
      rt = (a, b, m) =>
        new THREE.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), {
          type: THREE.HalfFloatType,
          depthBuffer: false,
          generateMipmaps: !!m,
          minFilter: m ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
        });
    this.w = w;
    this.h = h;
    this.hw = hw;
    this.hh = hh;
    this.a = rt(hw, hh, true);
    this.f = rt(hw, hh);
    this.g = rt(hw, hh);
    this.t1 = rt(Math.ceil(hw / 16), Math.ceil(hh / 16));
    this.t2 = rt(Math.ceil(hw / 16), Math.ceil(hh / 16));
    this.n = rt(hw >> 1, hh >> 1);
    this.R = Math.max(2, BOKEH.max * hw);
    this.sc = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.q.frustumCulled = false;
    this.sc.add(this.q);
    const u = (this.u = {
      tC: { value: null },
      tD: { value: null },
      tA: { value: null },
      tF: { value: null },
      tN: { value: null },
      uN: { value: 0.1 },
      uF: { value: 1e3 },
      uZ: { value: 2 },
      uK: { value: 0 },
      uR: { value: this.R },
      uP: { value: new THREE.Vector2(1 / hw, 1 / hh) },
      uPh: { value: 1 },
      uFr: { value: 0 },
    });
    const HEAD = `precision highp float; precision highp int; varying vec2 vU; uniform sampler2D tC,tA,tF,tN; uniform highp sampler2D tD; uniform vec2 uP; uniform float uN,uF,uZ,uK,uR,uFr; float lz(float d){ return uN*uF/max(uF-clamp(d,0.,1.)*(uF-uN),1e-4); } /* radius of the disc in half points: positive behind the focus, negative before it */ float coc(float z){ return clamp(uK*(z-uZ)/max(z,.05),-uR,uR); } vec3 ok(vec3 c){ return min(max(c,vec3(0.)),vec3(48.)); } float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }\n`;
    const mk = fs =>
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader:
          'varying vec2 vU; uniform float uPh; void main(){ vec2 p=vec2(position.x,position.y*uPh); vU=p*.5+.5; gl_Position=vec4(p,0.,1.); }',
        fragmentShader: HEAD + fs,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });
    /* half size: the disc of the nearest of four points decides, so that nothing in front is lost; bright specks count less, or they would sparkle */
    this.mA = mk(
      `void main(){ ivec2 p=ivec2(gl_FragCoord.xy)*2,m=textureSize(tC,0)-1; vec3 c[4]; float k[4]; float lo=1e3; for(int i=0;i<4;i++){ ivec2 q=min(p+ivec2(i&1,i>>1),m); c[i]=ok(texelFetch(tC,q,0).rgb); k[i]=coc(lz(texelFetch(tD,q,0).r)); lo=min(lo,k[i]); } vec3 s=vec3(0.); float w=0.; for(int i=0;i<4;i++){ float t=(clamp(1.-abs(k[i]-lo)*.5,0.,1.)+1e-3)/(1.+max(c[i].r,max(c[i].g,c[i].b))*.25); s+=c[i]*t; w+=t; } gl_FragColor=vec4(s/w,lo); }`,
    );
    /* the largest disc before the focus in each square of 16, then in its neighbourhood */
    this.mT = mk(
      `void main(){ ivec2 p=ivec2(gl_FragCoord.xy)*16,m=textureSize(tA,0)-1; float r=0.; for(int j=0;j<4;j++) for(int i=0;i<4;i++) r=max(r,-texelFetch(tA,min(p+ivec2(i,j)*4+2,m),0).a); gl_FragColor=vec4(r,0.,0.,1.); }`,
    );
    this.mU = mk(
      `void main(){ ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(tN,0)-1; float r=0.; for(int j=-2;j<3;j++) for(int i=-2;i<3;i++){ float v=texelFetch(tN,clamp(p+ivec2(i,j),ivec2(0),m),0).r,d=max(abs(float(i)),abs(float(j))); r=max(r,step((d-1.)*16.,v)*v); } gl_FragColor=vec4(r,0.,0.,1.); }`,
    );
    /* behind the focus. For a point that itself lies before the focus: what is behind it, guessed from its neighbours */
    this.mF = mk(
      `void main(){ vec4 c=textureLod(tA,vU,0.); float r=abs(c.a); if(r<.6){ gl_FragColor=vec4(ok(c.rgb),0.); return; } bool nr=c.a<0.; float n=ign(gl_FragCoord.xy+uFr)*6.2832,lod=max(0.,log2(r*.24)); vec2 oc=(vU-.5)*2.; vec3 s=nr?vec3(0.):c.rgb*.5; float w=nr?0.:.5; for(int i=0;i<44;i++){ float q=sqrt((float(i)+.5)/44.),a=float(i)*2.3999632+n; vec2 o=vec2(cos(a),sin(a))*q; vec4 t=textureLod(tA,vU+o*r*uP,lod); float k=nr?step(-.8,t.a):clamp(min(t.a,r+1.)-q*r+.75,0.,1.); /* towards the corners the barrel of the lens cuts the discs */ k*=1.-smoothstep(.92,1.04,length(o+oc*dot(oc,oc)*.16)); /* the rim of a disc is a little brighter than its middle */ k*=.82+.36*q*q; s+=ok(t.rgb)*k; w+=k; } gl_FragColor=vec4(w>.01?s/w:c.rgb,r); }`,
    );
    /* the 44 taps leave grain: a second, small gather closes it */
    this.mG = mk(
      `void main(){ vec4 c=textureLod(tF,vU,0.); float r=c.a*.20; vec3 s=c.rgb; float w=1.; if(r>.35) for(int i=0;i<8;i++){ float a=float(i)*.7853982+.39; vec4 t=textureLod(tF,vU+vec2(cos(a),sin(a))*r*uP,0.); float k=clamp(t.a/max(c.a,.5)*2.-.6,0.,1.); s+=t.rgb*k; w+=k; } gl_FragColor=vec4(ok(s/w),c.a); }`,
    );
    /* before the focus: quarter size, colour and how much of the view it covers */
    this.mN = mk(
      `void main(){ float r=textureLod(tN,vU,0.).r; if(r<.7){ gl_FragColor=vec4(0.); return; } float n=ign(gl_FragCoord.xy)*6.2832,lod=max(0.,log2(r*.32)); vec3 s=vec3(0.); float w=0.,cv=0.; for(int i=0;i<30;i++){ float q=sqrt((float(i)+.5)/30.),a=float(i)*2.3999632+n; vec4 t=textureLod(tA,vU+vec2(cos(a),sin(a))*q*r*uP,lod); float m=max(-t.a,0.),k=clamp(m-q*r+1.,0.,1.)*step(.5,m); s+=ok(t.rgb)*k; w+=k; cv+=k*r*r/max(m*m,1.); } gl_FragColor=vec4(w>.001?s/w:vec3(0.),clamp(cv/30.*1.08,0.,1.)); }`,
    );
    this.mZ = mk(
      `void main(){ vec3 c=ok3(texture2D(tC,vU).rgb); float k=coc(lz(texture2D(tD,vU).r))*2.; vec4 f=texture2D(tF,vU),n=texture2D(tN,vU); vec2 e=uP*1.6; n=(n*2.+texture2D(tN,vU+vec2(e.x,0.))+texture2D(tN,vU-vec2(e.x,0.))+texture2D(tN,vU+vec2(0.,e.y))+texture2D(tN,vU-vec2(0.,e.y)))/6.; c=mix(c,ok(f.rgb),smoothstep(.7,2.4,abs(k))); c=mix(c,ok(n.rgb),smoothstep(.02,.98,n.a)); gl_FragColor=vec4(ok3(c),1.); }`.replace(
        'void main()',
        'vec3 ok3(vec3 c){ return min(max(c,vec3(0.)),vec3(3e4)); } void main()',
      ),
    );
    this.all = [this.mA, this.mT, this.mU, this.mF, this.mG, this.mN, this.mZ];
  }
  draw(r, m, t) {
    this.q.material = m;
    r.setRenderTarget(t);
    r.render(this.sc, this.cam);
  }
  render(r, wb, rb) {
    const u = this.u,
      ac = r.autoClear,
      su = r.shadowMap.needsUpdate;
    r.autoClear = false;
    r.shadowMap.needsUpdate = false;
    u.tC.value = rb.texture;
    u.tD.value = rb.depthTexture;
    u.uN.value = camera.near;
    u.uF.value = camera.far;
    u.uZ.value = Math.max(0.25, this.z);
    u.uPh.value = OPTIC.slim ? Math.min(1, OPTIC.slim + 0.03) : 1;
    /* radius of the disc of something infinitely far away, in half points: f*f / (T * (distance - f)), on a picture 36 mm wide */ const f =
        this.mm,
      z = u.uZ.value * 1000;
    u.uK.value = ((f * f) / (this.T * Math.max(60, z - f)) / 36) * 0.5 * this.hw;
    this.draw(r, this.mA, this.a);
    u.tA.value = this.a.texture;
    this.draw(r, this.mT, this.t1);
    u.tN.value = this.t1.texture;
    this.draw(r, this.mU, this.t2);
    u.tN.value = this.t2.texture;
    this.draw(r, this.mF, this.f);
    u.tF.value = this.f.texture;
    this.draw(r, this.mG, this.g);
    this.draw(r, this.mN, this.n);
    u.tF.value = this.g.texture;
    u.tN.value = this.n.texture;
    if (OPTIC.slim) {
      r.setRenderTarget(wb);
      r.clear();
    }
    this.draw(r, this.mZ, wb);
    r.autoClear = ac;
    r.shadowMap.needsUpdate = su;
  }
  setSize() {}
  dispose() {
    for (const t of [this.a, this.f, this.g, this.t1, this.t2, this.n]) t.dispose();
    for (const m of this.all) m.dispose();
    this.q.geometry.dispose();
  }
}
/* the focus of this moment, in metres straight ahead of the lens */
OPTIC.focus = function (s, dt) {
  const d = p => {
    const e = camera.matrixWorld.elements;
    return -((p[0] - camera.position.x) * e[8] + (p[1] - camera.position.y) * e[9] + (p[2] - camera.position.z) * e[10]);
  };
  const LO = STAGE.F && !s.world,
    W = f => {
      const g = () => {
        let e = f();
        if (e && e.eyeS) e = e.eyeS();
        if (typeof e === 'function') e = e(s.t);
        return e;
      };
      return LO ? STAGE.out(STAGE.with(g)) : g();
    };
  let z = d(W(s.foc));
  const R = s.rack;
  if (R) {
    const k = glide((s.t - R.t0) / R.d),
      a = 1 / Math.max(0.2, d(W(R.from))),
      b = 1 / Math.max(0.2, d(W(R.to)));
    z = 1 / lerp(a, b, k);
  }
  /* on the nearer eye, not on the bridge of the nose, and the hand on the ring is never quite still */ z -= 0.012;
  if (!Number.isFinite(z)) z = OPER.fz || 2;
  if (s.n < 3 || R || !OPER.fz) OPER.fz = z;
  else OPER.fz = damp(OPER.fz, z, 5, dt);
  return Math.max(0.25, OPER.fz * (1 + 0.0022 * wander(OPER.seed + 20, s.t * 0.7)));
};

/* ---------- the finish of a film: a print, not a screen. uG0 = lift (rgb) and contrast, uG1 = tint of the lights (rgb) and colour strength, uG2 = grain, darker corners, 0, how much of all this ---------- */
const GRADE = {
  u: {
    uG0: { value: new THREE.Vector4(0, 0, 0, 0.1) },
    uG1: { value: new THREE.Vector4(1, 1, 1, 1) },
    uG2: { value: new THREE.Vector4(0.05, 0.4, 0, 0) },
  },
  want: null,
  looks: {
    print: { lift: [0.004, 0.007, 0.012], con: 0.2, tint: [1.02, 1, 0.975], sat: 0.95, grain: 0.024, dark: 0.42 },
    dusk: { lift: [0.005, 0.008, 0.016], con: 0.22, tint: [1.035, 1, 0.955], sat: 0.94, grain: 0.025, dark: 0.46 },
    night: { lift: [0.002, 0.007, 0.013], con: 0.16, tint: [1.02, 1, 0.97], sat: 0.92, grain: 0.031, dark: 0.5 },
    grey: { lift: [0.006, 0.01, 0.014], con: 0.16, tint: [0.985, 1, 1.02], sat: 0.84, grain: 0.027, dark: 0.42 },
    storm: { lift: [0.003, 0.007, 0.013], con: 0.22, tint: [1.0, 1, 1.01], sat: 0.92, grain: 0.026, dark: 0.42, black: 0.03 },
  },
};
{
  const a = 'col+=(h(uv*uPx+fract(uT)*61.)-.5)*.006;';
  if (FINAL.fs.includes(a))
    FINAL.fs = FINAL.fs
      ./* the coloured seams that a cheap lens draws round everything stay out of a film */ replace(
        '(1.+uSpeed*2.);',
        '(1.+uSpeed*2.)*(1.-uG2.w);',
      )
      .replace(
        'void main(){',
        'uniform vec4 uG0,uG1,uG2;\nfloat hf_(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }\nvoid main(){',
      )
      .replace(
        a,
        a +
          ` if(uG2.w>.001){ vec3 g=clamp(col,0.,1.); float y=dot(g,vec3(.2126,.7152,.0722)); g=mix(vec3(y),g,uG1.w); { float a_=max(y,1e-4),b_=max(y-uG2.z,0.)/(1.-uG2.z); vec3 h_=g*(b_/a_); float c_=clamp(b_,0.,1.); g=mix(mix(g,g*g*(3.-2.*g),uG0.w),h_*mix(1.,c_*(3.-2.*c_),uG0.w),step(.001,uG2.z)); g=clamp(g,0.,1.); } g=g*mix(vec3(1.),uG1.rgb,smoothstep(.05,.8,y))+uG0.rgb*(1.-smoothstep(0.,.5,y)); g*=1.-uG2.y*smoothstep(.30,1.05,length(c*vec2(1.2,1.35)));
 /* grain sits in the middle tones, changes 24 times a second and is a little coarser than the points of the screen */ vec2 q=floor(uv*uPx/max(1.,uPx.x/1700.)),o=vec2(fract(floor(uT*24.)*.6180340),fract(floor(uT*24.)*.7548777))*91.; q+=floor(o*7.); float n=hf_(q)+.5*(hf_(q+vec2(1.,0.))+hf_(q+vec2(0.,1.)))-1.; g+=n*uG2.x*(.10+.90*smoothstep(0.,.25,y))*(1.-.75*smoothstep(.45,1.,y)); col=mix(col,max(g,0.),uG2.w); }`,
      );
  else console.warn('the finish of films was not applied');
}
GRADE.step = function (on, dt) {
  const u = GRADE.u,
    L = Object.assign(
      {},
      GRADE.looks[TODCUR.sunI > 2.6 ? 'print' : TODCUR.sunI > 0.3 ? 'dusk' : 'night'],
      DAY.over > 0.75 && TODCUR.sunI < 2 && DAY.h > 7 && DAY.h < 18.6 ? GRADE.looks.grey : null,
      GRADE.want,
    );
  u.uG0.value.set(L.lift[0], L.lift[1], L.lift[2], L.con);
  u.uG1.value.set(L.tint[0], L.tint[1], L.tint[2], L.sat);
  u.uG2.value.set(L.grain, L.dark, L.black || 0, on ? 1 : Math.max(0, u.uG2.value.w - dt * 2));
};
/* a scene may ask for a finish of its own: S.grade('night') or S.grade({ sat: .8 }) */
Film.prototype.grade = function (l) {
  GRADE.want = typeof l === 'string' ? GRADE.looks[l] : l;
};

HOOK.load.push(() => {
  {
    const f = buildComposer;
    buildComposer = function (w, h) {
      f(w, h);
      Object.assign(finalPass.uniforms, GRADE.u);
      finalPass.material.uniforms = finalPass.uniforms;
      /* what the black bars hide is not drawn at all: a third of the picture in a tall window. First everything is wiped (that is free), then only the strip between the bars is drawn */
      const rp = renderPass,
        g = rp.render.bind(rp);
      rp.render = function (r, wb, rb, ...x) {
        if (!OPTIC.slim) return g(r, wb, rb, ...x);
        const H = rb.height,
          m = Math.floor((H * (1 - OPTIC.slim)) / 2),
          c = rp.clear;
        r.setRenderTarget(rb);
        r.clear();
        rb.scissorTest = true;
        rb.scissor.set(0, m, rb.width, H - 2 * m);
        rp.clear = false;
        try {
          g(r, wb, rb, ...x);
        } finally {
          rp.clear = c;
          rb.scissorTest = false;
        }
      };
    };
  }
  const css = document.createElement('style');
  css.textContent = `#cine .bar{height:calc(var(--bar,11.6vh) + 1px)}#skip{height:calc(var(--bar,11.6vh) / var(--ui))}.cine #subs{bottom:auto;top:calc((100vh - var(--bar,11.6vh) * .985) / var(--ui))}.cine #subs #cap{bottom:calc(100% + .7em)}#mcard{bottom:calc((var(--bar,11.6vh) + 3.6vh) / var(--ui))}`;
  document.head.appendChild(css);
});
OPTIC.t = 0;
OPTIC.step = function (dt) {
  /* the strip only once the bars have closed */ OPTIC.t = CINE.on && CINE.shot && !CINE.shot.settle ? OPTIC.t + dt : 0;
  OPTIC.slim = OPTIC.scissor && OPTIC.t > 0.75 && !GAME.paused ? 1 - 2 * OPTIC.bar + 0.036 : 0;
};
