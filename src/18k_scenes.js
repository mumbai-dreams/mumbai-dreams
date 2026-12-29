/* ============================================================
   18k  CUTSCENES: little films played by the game's own people in the game's own streets.
        yield* film('name', ctx) inside a mission runs SCN.name = { place(S, ctx), *run(S, ctx), end(S, ctx) } and always hands the
        game back clean, whether it was watched to the end or skipped at any moment. end() puts everybody where play goes on.
        Checks skip every film (window.TESTING) unless window.PLAYSCENES is set.
   ============================================================ */
const CINE = {
  on: false,
  S: null,
  solo: null,
  shot: null,
  fade: 0,
  want: 0,
  rate: 3.4,
  hold: 0,
  hide: false,
  n: 0,
  log: [],
  all: new Set(),
  dof: null,
  key: 0,
  keyAt: null,
  meshes: {},
  tipT: 0,
};
const YAX = new V3(0, 1, 0);
const cineOff = () => window.TESTING && !window.PLAYSCENES;
/* a way of standing, walking, looking and talking, put on any person of the game (or on Arjun himself) */
class Actor {
  constructor(id, p, o = {}) {
    Object.assign(
      this,
      {
        id,
        p,
        C: CAST[id] || CAST.any,
        t: rng() * 9,
        v: 0,
        st: 'idle',
        anim: null,
        path: null,
        face: null,
        look: undefined,
        seat: null,
        floor: undefined,
        hv: 0,
        hp: 0,
        hr: 0,
        tw: 0,
        sx: 0,
        sy: 0,
        sacT: 0,
        jaw: 0,
        sp: null,
        ges: [],
        h: {},
        hand: {},
        head: null,
        hn: -9,
        hs: null,
        dir: [0, 0, 1],
        bat: false,
        sip: 0,
      },
      o,
    );
    p.cine = this;
    if (!this.hero) p.rootQ = new THREE.Quaternion();
    CINE.all.add(this);
  }
  get hero() {
    return this.p === PL.person;
  }
  get b() {
    return this.hero && PL.on && PL.on.hd ? PL.on.hd : this.p;
  }
  get x() {
    return this.b.x;
  }
  get y() {
    return this.b.y;
  }
  get z() {
    return this.b.z;
  }
  get yaw() {
    return this.b.yaw;
  }
  get size() {
    return this.p.o.size || 1;
  }
  put(x, z, yaw, y) {
    const q = this.hero ? PL : this.p;
    if (this.hero && PL.on) exitVehicle(true);
    this.unseat();
    q.x = x;
    q.z = z;
    q.y = y ?? Math.max(0, groundAt(x, z, 0.5));
    this.floor = y;
    if (yaw !== undefined) q.yaw = yaw;
    this.face = null;
    this.path = null;
    this.v = 0;
    this.st = 'idle';
    this.p.sp = 0;
    if (this.hero) {
      PL.sp = PL.vx = PL.vz = PL.vy = 0;
      heroPlain();
      syncPerson();
    }
    this.hs = null;
    this.hn = -9;
    return this;
  }
  /* on a wall, a bench, a bonnet: top = height of what is sat on */
  sit(x, z, yaw, top) {
    this.put(x, z, yaw);
    const q = this.hero ? PL : this.p;
    this.floor = q.y = top - 0.46 * this.size;
    this.st = 'sit';
    if (this.hero) syncPerson();
    return this;
  }
  /* in a vehicle: 'l' beside the driver, 'bl' and 'br' behind */
  ride(v, s = 'bl') {
    const d = v.S.drv,
      B = (typeof BACKSEAT !== 'undefined' && BACKSEAT[v.type]) || [0.31, 0, -0.62],
      low = SINK[v.type] || 0;
    this.seat = {
      v,
      x: s === 'l' ? -d[0] : s === 'br' ? -B[0] : B[0],
      y: d[1] + 0.05 - low + (s === 'l' ? 0 : B[1]),
      z: d[2] + (s === 'l' ? 0 : B[2] + (low ? 0.14 : 0)),
    };
    this.st = 'sit';
    this.path = null;
    this.v = 0;
    this.p.brain = seatBrain;
    this.p.hold = this.p.keep = true;
    this.ride_();
    return this;
  }
  unseat() {
    if (!this.seat) return;
    const v = this.seat.v;
    this.seat = null;
    this.st = 'idle';
    if (!this.hero) this.p.brain = CINE.on ? actBrain : idleBrain;
    const s = Math.sin(v.yaw),
      c = Math.cos(v.yaw);
    this.p.x = v.x + c * (v.S.hw + 0.5);
    this.p.z = v.z - s * (v.S.hw + 0.5);
    this.p.y = Math.max(0, groundAt(this.p.x, this.p.z, 0.5));
    this.p.yaw = v.yaw + PI / 2;
  }
  ride_() {
    const s = this.seat,
      v = s.v,
      p = this.p,
      k = this.size;
    _e1.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ');
    p.rootQ.setFromEuler(_e1);
    _v1.set(s.x, s.y - 0.58 * k, s.z).applyQuaternion(p.rootQ);
    p.x = v.x + _v1.x;
    p.y = v.y + _v1.y;
    p.z = v.z + _v1.z;
    p.yaw = v.yaw;
    p.st = 'sit';
    p.sp = 0;
    p.lean = -0.05;
  }
  /* marks: walk('...') returns at once; yield S.there(actor) waits */
  walk(x, z, o = {}) {
    const pts = Array.isArray(x) ? x : [[x, z]];
    if (Array.isArray(x) && z) o = z;
    this.path = { pts, i: 0, sp: o.sp || this.C.pace || 1.25, yaw: o.yaw, then: o.then };
    this.st = 'idle';
    /* whoever walks on a gallery or a roof stays up there */ this.floor = o.floor ?? (this.floor > 3 ? this.floor : undefined);
    return this;
  }
  turn(to) {
    this.face = to;
    return this;
  }
  aimYaw(f) {
    const q = this.hero ? PL : this.p;
    if (f === null || f === undefined) return null;
    if (typeof f === 'number') return f;
    const x = f.x ?? f[0],
      z = f.z ?? f[1];
    return Math.atan2(x - q.x, z - q.z);
  }
  step(dt) {
    this.t += dt;
    if (this.seat) {
      this.ride_();
      return;
    }
    if (this.hero && PL.on) return;
    const q = this.hero ? PL : this.p,
      p = this.p,
      P = this.path;
    let want = 0;
    if (P) {
      const [x, z] = P.pts[P.i],
        dx = x - q.x,
        dz = z - q.z,
        d = hyp(dx, dz),
        last = P.i === P.pts.length - 1;
      if (d < (last ? 0.06 : 0.4)) {
        if (last) {
          this.path = null;
          if (P.yaw !== undefined) this.face = P.yaw;
          P.then && P.then(this);
        } else P.i++;
      } else {
        want = last ? Math.min(P.sp, 0.4 + d * 1.7) : P.sp;
        q.yaw = dampA(q.yaw, Math.atan2(dx, dz), 8, dt);
        const s = Math.min(d, this.v * dt);
        q.x += (dx / d) * s;
        q.z += (dz / d) * s;
      }
    }
    this.v = damp(this.v, want, want > this.v ? 5 : 9, dt);
    if (!this.path) {
      if (this.v < 0.06) this.v = 0;
      const f = this.aimYaw(this.face);
      if (f !== null) q.yaw = dampA(q.yaw, f, 5, dt);
    }
    if (this.floor !== undefined) q.y = this.floor;
    else if (this.st !== 'sit') q.y = damp(q.y, Math.max(0, groundAt(q.x, q.z, q.y + 0.3)), 14, dt);
    p.st = this.v > 0.14 ? 'walk' : this.st;
    p.sp = this.v;
    if (this.hero) {
      PL.sp = this.v;
      PL.vx = PL.vz = PL.vy = 0;
      heroPlain();
      syncPerson();
      p.st = this.v > 0.14 ? 'walk' : this.st;
      p.weapon = this.bat ? 'bat' : null;
    } else p.rootQ.setFromAxisAngle(YAX, p.yaw + (p.dyaw || 0));
  }
  /* which motion-captured clip carries the body */
  clip(c) {
    if (c.st !== 'idle' && c.st !== 'sit') return null;
    const C = this.C,
      f = c.o.k === 'f';
    if (c.st === 'sit') return this.anim || 'sit1';
    /* the other seated clips turn to a neighbour every few seconds, right out of the picture */ if (this.anim) return this.anim;
    if (this.sp) return C.talk || (f ? 'ftalk1' : 'talk1');
    if (CINE.S && CINE.S.focus && CINE.S.focus !== this) return C.listen || (f ? 'flisten' : 'listen');
    return C.idle || (f ? 'fidle1' : 'idle1');
  }
  g(k, o = {}) {
    const P = CINE.pose[k];
    if (!P) {
      console.warn('no pose', k);
      return this;
    }
    const d = o.d ?? P.d ?? 1.6;
    this.ges = this.ges.filter(q => q.k !== k);
    this.ges.push(Object.assign({ k, t: 0, in: P.in ?? 0.28, out: P.out ?? 0.35 }, o, { d }));
    return this;
  }
  drop(k) {
    for (const q of this.ges)
      if (!k || q.k === k) {
        q.d = Math.min(q.d, q.t + q.out);
      }
    return this;
  }
  /* a thing in the hand; with = how the arm carries it */
  hold(side, k, pose) {
    this.h[side] = k ? { k, pose: pose || CINE.prop[k].pose || 'low' } : null;
    return this;
  }
  speak(P) {
    this.sp = { s: P.syl, t: 0, d: P.dur };
    return this;
  }
  hush() {
    this.sp = null;
    return this;
  }
  leave() {
    CINE.all.delete(this);
    const p = this.p;
    if (p.cine === this) p.cine = null;
    if (this.hero) {
      if (PL.on && PL.on.hd && PL.on.hd.cine === this) PL.on.hd.cine = null;
      p.lean = 0;
      p.st = 'idle';
      this.h = {};
      return;
    }
    p.rootQ = null;
    p.brain = null;
    p.gone = true;
    p.keep = false;
    const i = PEDS.indexOf(p);
    if (i >= 0) PEDS.splice(i, 1);
  }
  /* let go into the city as an ordinary passer-by, or as whatever the mission makes of him next */
  release(brain) {
    CINE.all.delete(this);
    const p = this.p;
    p.cine = null;
    p.rootQ = null;
    p.brain = brain || null;
    if (!brain) {
      p.hold = p.keep = false;
      p.mode = 'walk';
      p.st = 'walk';
      p.hp = 30;
      const b = blockAt(p.x, p.z);
      if (b >= 0 && b < medOff) {
        p.b = b;
        p.rt = ringNearest(b, p.x, p.z);
        p.dir = 1;
        p.ins = 1.4;
        p.wsp = 1.25;
        p.tm = 12;
      } else {
        p.mode = 'flee';
        p.fx = Math.sin(p.yaw);
        p.fz = Math.cos(p.yaw);
        p.tm = 2;
      }
    }
    return p;
  }
  /* once a frame while in the picture: eyes, head, jaw and gestures follow what is going on */
  live(dt, c) {
    const S = CINE.S;
    if (c.st === 'drive') this.t += dt;
    let T = this.look;
    if (T === undefined && S) T = S.focus === this ? S.to : S.focus;
    let a = 0,
      b = 0;
    if (T === 'cam') T = [camera.position.x, camera.position.y, camera.position.z];
    else if (T === 'me') T = [PL.x, PL.y + (PL.on ? 1.2 : 1.62), PL.z];
    if (T && T !== this) {
      const e = T instanceof Actor ? T.eye() : T,
        m = this.eye(),
        dx = e[0] - m[0],
        dz = e[2] - m[2];
      a = wrapA(Math.atan2(dx, dz) - c.yaw - (c.dyaw || 0));
      b = -Math.atan2(e[1] - m[1], Math.max(0.3, hyp(dx, dz)));
      if (Math.abs(a) > 2.3) {
        a = 0;
        b = 0;
      }
    }
    /* nobody stares: the eyes wander a few degrees and come back */ if ((this.sacT -= dt) < 0) {
      this.sacT = 0.7 + fxr() * 2.2;
      const k = this.sp ? 0.1 : 0.05;
      this.sx = (fxr() - 0.5) * 2 * k;
      this.sy = (fxr() - 0.4) * k;
    }
    /* bent double he has to lift his chin further than the clip does: the difference between where the face points and where it ought to, little by little */ const low =
      T && T !== this && this.anim && /squat|crouch/.test(this.anim) && CINE.n - this.hn < 4;
    this.hb = low ? clamp((this.hb || 0) + (-b - Math.asin(clamp(this.dir[1], -1, 1))) * dt * 3, -0.1, 1.0) : damp(this.hb || 0, 0, 4, dt);
    const lim = c.st === 'drive' ? 0.8 : this.h.R && this.h.R.pose === 'ear' ? 0.42 : 1.15;
    a = clamp(a, -lim, lim);
    this.tw = damp(this.tw, Math.abs(a) > 0.75 ? (Math.abs(a) - 0.75) * Math.sign(a) * 0.8 : 0, 4, dt);
    this.hv = damp(this.hv, a * 0.86 - this.tw + this.sx, 6, dt);
    this.hp = damp(this.hp, clamp(b, -0.5, 0.55) * 0.8 - this.hb + this.sy + (this.sp ? 0.02 * Math.sin(this.t * 5.1) : 0), 6, dt);
    this.hr = damp(this.hr, this.sp ? 0.035 * Math.sin(this.t * 1.7 + this.sx * 30) : 0, 3, dt);
    c.hv = this.hv;
    let j = 0;
    if (this.sp) {
      this.sp.t += dt;
      j = SUBS.mouth(this.sp.s, this.sp.t);
    }
    this.jaw = damp(this.jaw, j, 32, dt);
    for (const q of this.ges) q.t += dt;
    this.ges = this.ges.filter(q => q.t < q.d);
    const G = this.h.R || this.h.L;
    if (G && CINE.prop[G.k].sip && !this.sp && c.st !== 'walk') {
      this.sip -= dt;
      if (this.sip < -1.7) this.sip = 4 + fxr() * 5;
    }
  }
  eye() {
    if (this.head && CINE.n - this.hn < 4) return this.head;
    const b = this.b;
    return [
      b.x + Math.sin(b.yaw) * 0.1,
      b.y + (this.st === 'sit' || b.st === 'drive' ? 1.27 : 1.69) * this.size,
      b.z + Math.cos(b.yaw) * 0.1,
    ];
  }
  pre(c) {
    const w = this.weights();
    adj(4, 1, 0, 0, this.hp * 0.4);
    adj(5, 1, 0, 0, this.hp * 0.6);
    if (this.hr) adj(5, 0, 0, 1, this.hr);
    if (this.tw) twist(this.tw);
    if (this.jaw > 0.015) adj(22, 1, 0, 0, 0.15 * Math.min(1, this.jaw));
    for (const [P, k, q] of w) P.pre && P.pre(c, k, q, this);
  }
  weights() {
    const L = [];
    for (const s of ['R', 'L']) {
      const h = this.h[s];
      if (h && CINE.pose[h.pose]) L.push([CINE.pose[h.pose], 1, { side: s, t: this.t, held: 1 }]);
    }
    for (const q of this.ges) L.push([CINE.pose[q.k], smooth(0, q.in, q.t) * (1 - (q.d > 900 ? 0 : smooth(q.d - q.out, q.d, q.t))), q]);
    return (this.W = L);
  }
  post(c) {
    for (const [P, k, q] of this.W || []) P.post && k > 0.01 && P.post(c, k, q, this);
    /* where the eyes really are, and which way they face */ const r = headRest(),
      q = _cq;
    qm(q, 0, WQ, 20, r, 0);
    const f = _cf;
    qv(f, 0, q, 0, 0, 0, 1);
    this.dir[0] = f[0];
    this.dir[1] = f[1];
    this.dir[2] = f[2];
    qv(f, 0, q, 0, 0, 0.105 * RS, 0.09 * RS);
    this.head = [WP[15] + f[0], WP[16] + f[1], WP[17] + f[2]];
    this.hn = CINE.n;
    for (const s of ['R', 'L']) {
      const h = this.h[s];
      if (h) placeProp(this, s, h, c);
    }
  }
}
const _cq = [0, 0, 0, 1],
  _cf = [0, 0, 0],
  _hr = new Map();
function headRest() {
  let r = _hr.get(SK);
  if (!r) {
    const R = SK.rest,
      m = [R[60], R[61], R[62], R[64], R[65], R[66], R[68], R[69], R[70]],
      q = [0, 0, 0, 1];
    qFromM(q, 0, m);
    _hr.set(SK, (r = [-q[0], -q[1], -q[2], q[3]]));
  }
  return r;
}
/* a point fixed to the head, metres from the base of the skull: x left, y up, z ahead. And a direction of the head */
const _hw = [0, 0, 0],
  headPt = (x, y, z) => {
    qm(_cq, 0, WQ, 20, headRest(), 0);
    qv(_cf, 0, _cq, 0, x * RS, y * RS, z * RS);
    _hw[0] = WP[15] + _cf[0];
    _hw[1] = WP[16] + _cf[1];
    _hw[2] = WP[17] + _cf[2];
    return _hw;
  },
  headDir = (o, x, y, z) => {
    qm(_cq, 0, WQ, 20, headRest(), 0);
    qv(_cf, 0, _cq, 0, x, y, z);
    return o.set(_cf[0], _cf[1], _cf[2]);
  };
/* the movement code of the game keeps a few extra figures for the hero; a film starts from none of them */
/* in the small cars people sink into the cushions while a film runs, so that the lens finds their eyes below the garland on the windscreen */ const SINK =
  { taxi: 0.1, sedan: 0.06, hatch: 0.06, suv: 0.04 };
const heroPlain = () => {
  if ('ssp' in PL) {
    PL.ssp = null;
    PL.yv = null;
    PL.hip = PL.ln = PL.lp = 0;
    PL.low = false;
  }
};
const actBrain = (p, dt) => {
    const a = p.cine;
    if (a) a.step(dt);
  },
  seatBrain = (p, dt) => {
    const a = p.cine;
    if (a && a.seat) {
      if (a.seat.v.gone || !VEHS.includes(a.seat.v)) {
        a.leave();
        return;
      }
      a.ride_();
      a.t += dt;
    }
  },
  idleBrain = (p, dt) => {
    const a = p.cine;
    if (a) a.step(dt);
  };

/* ---------- acting that motion capture does not cover. x left, y up, z ahead, metres from the feet; k = how far into it (0..1) ---------- */
{
  const R = (c, x, y, z, px = -0.7, py = -1, pz = -0.1, k = 1) => reach(c, 'R', x, y, z, px, py, pz, k),
    L = (c, x, y, z, px = 0.7, py = -1, pz = -0.1, k = 1) => reach(c, 'L', x, y, z, px, py, pz, k),
    X = (c, s, x, y, z, px, py, pz, k) => (s === 'L' ? L(c, x, y, z, px, py, pz, k) : R(c, -x, y, z, -px, py, pz, k));
  const sipK = a => (a.sip < 0 ? Math.sin(sat(-a.sip / 1.7) * PI) : 0),
    sit = c => (c.st === 'sit' || c.st === 'drive' ? -0.4 : 0);
  /* curl the fingers round something, or point one of them */ const fing = (c, side, mode, k) => {
    if (NBn !== NB) return;
    const u = CLP('umb').g,
      F = side === 'L' ? LFIN : RFIN;
    for (const b of F) {
      const i = b - F[0],
        j = (15 + i) * 4;
      if (mode === 'point' && i > 2 && i < 6) {
        qnl(c.q, b * 4, c.q, b * 4, SK.rq, b * 4, k);
        continue;
      }
      _cq[0] = u[j];
      _cq[1] = u[j + 1];
      _cq[2] = u[j + 2];
      _cq[3] = u[j + 3];
      if (side === 'L') {
        _cq[0] *= -1;
        _cq[1] *= -1;
      }
      qnl(c.q, b * 4, c.q, b * 4, _cq, 0, k);
    }
  };
  CINE.fing = fing;
  CINE.pose = {
    /* carrying */
    low: { pre: (c, k, q) => fing(c, q.side, 'grip', 1) },
    glass: {
      pre: (c, k, q, a) => {
        fing(c, q.side, 'grip', 0.8);
        const s = sipK(a);
        if (s) adj(5, 1, 0, 0, -0.16 * s);
      },
      post: (c, k, q, a) => {
        const s = sipK(a),
          y = sit(c);
        X(c, q.side, lerp(0.19, 0.085, s), lerp(1.12, 1.5, s) + y, lerp(0.27, 0.185, s), 0.9, -0.9, 0, 1);
      },
    },
    chest: {
      pre: (c, k, q) => fing(c, q.side, 'grip', 0.7),
      post: (c, k, q) => X(c, q.side, 0.13, 1.13 + sit(c), 0.25, 0.9, -0.7, -0.2, 1),
    },
    /* the hand goes where the ear is, however the head is turned */
    ear: {
      pre: (c, k, q, a) => {
        overlay(c, CLP(c.o.k === 'f' ? 'fcall' : 'call'), [10, 11, 12, 13], RFIN, 1);
        adj(5, 0, 0, 1, -0.07);
      },
      post: (c, k, q, a) => {
        const p = headPt(-0.138, -0.06, 0.078);
        reach(c, 'R', p[0], p[1], p[2], -0.42, -1, 0.22, 1, true);
      },
    },
    read: {
      pre: (c, k, q) => {
        fing(c, q.side, 'grip', 0.6);
        adj(5, 1, 0, 0, 0.12);
      },
      post: (c, k, q) => X(c, q.side, 0.1, 1.14 + sit(c), 0.33, 0.9, -0.8, 0, 1),
    },
    tray: {
      both: 1,
      pre: c => {
        fing(c, 'R', 'grip', 0.6);
        fing(c, 'L', 'grip', 0.6);
      },
      post: c => {
        R(c, -0.2, 1.02, 0.34, -0.8, -0.7, -0.3);
        L(c, 0.2, 1.02, 0.34, 0.8, -0.7, -0.3);
      },
    },
    /* passing gestures */
    give: {
      d: 1.5,
      pre: (c, k) => {
        bendF(0.1 * k);
      },
      post: (c, k, q) => X(c, q.side || 'R', 0.1, 1.16 + sit(c), 0.52, 0.8, -1, 0, k),
    },
    take: { d: 1.4, post: (c, k, q) => X(c, q.side || 'R', 0.08, 1.12 + sit(c), 0.48, 0.8, -1, 0, k) },
    point: {
      d: 1.7,
      in: 0.22,
      pre: (c, k, q) => {
        fing(c, q.side || 'R', 'grip', k);
        fing(c, q.side || 'R', 'point', k);
      },
      post: (c, k, q, a) => {
        const T = q.at,
          s = q.side || 'R',
          e = toP(c, T),
          l = Math.hypot(e[0], e[1] - 1.42, e[2]) || 1,
          sx = s === 'L' ? 0.2 : -0.2;
        reach(
          c,
          s,
          sx + ((e[0] - sx) / l) * 0.6,
          1.42 + sit(c) + ((e[1] - 1.42) / l) * 0.6,
          (e[2] / l) * 0.6,
          s === 'L' ? 0.6 : -0.6,
          -1,
          -0.2,
          k,
        );
      },
    },
    jab: {
      d: 1.5,
      in: 0.18,
      pre: (c, k, q) => {
        fing(c, 'R', 'grip', k);
        fing(c, 'R', 'point', k);
      },
      post: (c, k, q) => R(c, -0.13, 1.3 + sit(c) + 0.035 * Math.sin(q.t * 13), 0.42 + 0.05 * Math.sin(q.t * 13), -0.8, -1, 0, k),
    },
    shrug: {
      d: 1.35,
      pre: (c, k) => {
        adj(5, 0, 0, 1, 0.1 * k);
      },
      post: (c, k) => {
        const y = 1.1 + sit(c);
        L(c, 0.36, y, 0.24, 0.5, -1, -0.5, k);
        R(c, -0.36, y, 0.24, -0.5, -1, -0.5, k);
      },
    },
    nod: {
      d: 1.0,
      pre: (c, k, q) => {
        adj(5, 1, 0, 0, 0.16 * k * Math.max(0, Math.sin(q.t * 9)));
      },
    },
    no: {
      d: 1.1,
      pre: (c, k, q) => {
        adj(5, 0, 1, 0, 0.24 * k * Math.sin(q.t * 9));
      },
    },
    wobble: {
      d: 1.2,
      pre: (c, k, q) => {
        adj(5, 0, 0, 1, 0.15 * k * Math.sin(q.t * 8.5));
      },
    },
    fold: {
      d: 1e3,
      in: 0.5,
      post: (c, k) => {
        L(c, -0.105, 1.135, 0.185, 0.9, -0.55, 0.35, k);
        R(c, 0.095, 1.175, 0.215, -0.9, -0.55, 0.35, k);
      },
    },
    hips: {
      d: 1e3,
      in: 0.4,
      pre: (c, k) => {
        fing(c, 'L', 'grip', 0.5 * k);
        fing(c, 'R', 'grip', 0.5 * k);
      },
      post: (c, k) => {
        L(c, 0.205, 1.01, 0.045, 1, 0.05, -0.55, k);
        R(c, -0.205, 1.01, 0.045, -1, 0.05, -0.55, k);
      },
    },
    pocket: {
      d: 1e3,
      in: 0.5,
      post: (c, k) => {
        L(c, 0.215, 0.9, 0.06, 0.8, 0.1, -1, k);
        R(c, -0.215, 0.9, 0.06, -0.8, 0.1, -1, k);
      },
    },
    namaste: {
      d: 1.6,
      pre: (c, k) => {
        adj(5, 1, 0, 0, 0.14 * k);
      },
      post: (c, k) => {
        L(c, 0.022, 1.24, 0.25, 1, -0.45, 0, k);
        R(c, -0.022, 1.24, 0.25, -1, -0.45, 0, k);
      },
    },
    chin: {
      d: 2.6,
      in: 0.4,
      post: (c, k) => {
        R(c, -0.055, 1.5 + sit(c), 0.2, -0.8, -1, 0, k);
        L(c, -0.06, 1.14 + sit(c), 0.19, 0.9, -0.6, 0.2, k);
      },
    },
    heart: { d: 1.7, post: (c, k) => R(c, 0.02, 1.3 + sit(c), 0.17, -1, -0.6, 0, k) },
    stop: { d: 1.4, in: 0.2, post: (c, k) => R(c, -0.16, 1.36, 0.5, -0.8, -1, 0, k) },
    slap: {
      d: 0.9,
      in: 0.1,
      out: 0.4,
      pre: (c, k) => bendF(0.16 * k),
      post: (c, k, q) => {
        const s = q.t < 0.3 ? lerp(1.45, 0.93, smooth(0.08, 0.3, q.t)) : 0.93;
        R(c, -0.14, s + sit(c) * 0.5, 0.5, -0.8, -0.6, -0.3, k);
      },
    },
    wipe: {
      d: 1e3,
      in: 0.5,
      pre: (c, k, q) => {
        fing(c, 'R', 'grip', 0.5 * k);
        bendF((q.bend ?? 0.34) * k);
        adj(5, 1, 0, 0, -0.1 * k);
      },
      post: (c, k, q) => {
        const s = q.t * 2.5,
          y = q.y ?? 0.98;
        R(c, -0.1 + 0.2 * Math.sin(s), y + 0.012 * Math.sin(s * 2), 0.52 + 0.1 * Math.cos(s), -0.8, -0.5, -0.3, k);
        L(c, 0.26, y + 0.01, 0.46, 0.8, -0.6, -0.3, k);
      },
    },
    window: {
      d: 1e3,
      in: 0.5,
      pre: (c, k) => {
        bendF(0.52 * k);
        adj(5, 1, 0, 0, -0.34 * k);
      },
      post: (c, k) => {
        L(c, 0.24, 0.98, 0.44, 0.9, -0.3, -0.3, k);
        R(c, -0.2, 0.98, 0.45, -0.9, -0.3, -0.3, k);
      },
    },
    leanBack: {
      d: 1e3,
      in: 0.5,
      pre: (c, k) => {
        adj(0, 1, 0, 0, -0.16 * k);
      },
      post: (c, k) => {
        reach(c, 'l', 0.1, 0.105, 0.3, 0.1, 0.2, 1, k);
        reach(c, 'r', -0.11, 0.105, 0.2, -0.1, 0.2, 1, k);
      },
    },
    watch: {
      d: 1.5,
      pre: (c, k) => adj(5, 1, 0, 0, 0.2 * k),
      post: (c, k) => {
        L(c, 0.05, 1.24 + sit(c), 0.3, 1, -0.7, 0, k);
      },
    },
    pat: {
      d: 1.4,
      in: 0.2,
      pre: (c, k, q) => {
        if (q.y) bendF(0.22 * k);
      },
      post: (c, k, q) => R(c, -0.12, (q.y || 1.36) + 0.03 * Math.abs(Math.sin(q.t * 8)), 0.55, -0.8, -1, 0, k),
    },
    cheer: {
      d: 1.8,
      in: 0.2,
      pre: (c, k) => fing(c, 'R', 'grip', k),
      post: (c, k, q) => R(c, -0.26, 1.92 + 0.05 * Math.sin(q.t * 11), 0.12, -1, -0.3, 0.1, k),
    },
    meter: { d: 1.0, post: (c, k, q) => L(c, 0.3, 0.98, 0.62, 0.8, -1, 0, k) },
    toss: {
      d: 0.8,
      in: 0.12,
      pre: (c, k) => fing(c, 'R', 'grip', k),
      post: (c, k, q) => R(c, -0.22, lerp(1.0, 1.35, sat(q.t / 0.35)), lerp(0.1, 0.52, sat(q.t / 0.35)), -0.8, -0.8, -0.2, k),
    },
    down: {
      d: 1e3,
      in: 0.5,
      pre: (c, k) => {
        bendF(0.24 * k);
        adj(5, 1, 0, 0, 0.16 * k);
      },
      post: (c, k) => {
        L(c, 0.16, 1.0 + sit(c), 0.3, 0.9, -0.8, 0, k);
        R(c, -0.16, 1.0 + sit(c), 0.3, -0.9, -0.8, 0, k);
      },
    },
  };
  /* a point of the world as the person sees it */ const toP = (c, T) => {
    const p = T instanceof Actor ? T.eye() : T.S ? [T.x, (T.y0 || 0) + 1, T.z] : T,
      dx = p[0] - RP[0],
      dy = p[1] - RP[1],
      dz = p[2] - RP[2],
      q = [-RQ[0], -RQ[1], -RQ[2], RQ[3]],
      o = [0, 0, 0];
    qv(o, 0, q, 0, dx, dy, dz);
    return [o[0] / RS, o[1] / RS, o[2] / RS];
  };

  /* ---------- small things. made at the size of the real thing, held at the origin ---------- */
  const pl = K.plain,
    mt = K.metal;
  CINE.prop = {
    glass: {
      pose: 'glass',
      sip: 1,
      up: 1,
      g(g) {
        g.mat(pl, 0xb9703a, 0.1);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.034],
            [0.0235, -0.034],
            [0.0265, 0.022],
          ],
          14,
        );
        g.mat(pl, 0xd8a56a, 0.35);
        g.disc(0, 0.0225, 0, 0.0262, 14);
        g.mat(pl, 0xe8efe9, 0.05);
        g.lathe(
          0,
          0,
          [
            [0.0255, -0.036],
            [0.0262, -0.03],
            [0.027, 0.022],
            [0.029, 0.042],
            [0.0278, 0.0425],
            [0.0262, 0.023],
          ],
          14,
        );
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU;
          g.tube(
            [
              [Math.sin(a) * 0.0262, -0.03, Math.cos(a) * 0.0262],
              [Math.sin(a) * 0.0278, 0.015, Math.cos(a) * 0.0278],
            ],
            0.0016,
            3,
          );
        }
      },
    },
    phone: {
      pose: 'ear',
      ear: 1,
      g(g) {
        g.mat(pl, 0x15171a, 0.25);
        g.box(-0.036, -0.075, -0.004, 0.036, 0.075, 0.004);
        g.mat(pl, 0x9fc4e8, 0.2, 0, 0.1);
        g.box(-0.033, -0.069, 0.004, 0.033, 0.069, 0.0046);
        g.mat(pl, 0x2a2d31, 0.3);
        g.box(-0.03, 0.04, -0.0062, -0.008, 0.066, -0.004);
      },
    },
    phoneR: {
      pose: 'read',
      palm: 1,
      g(g) {
        CINE.prop.phone.g(g);
      },
    },
    envelope: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.mat(pl, 0xb98d57, 0.85);
        g.box(-0.058, -0.115, -0.007, 0.058, 0.115, 0.007);
        g.mat(pl, 0x9a7343, 0.85);
        g.box(-0.056, 0.05, 0.007, 0.056, 0.113, 0.0085);
        g.mat(pl, 0xa8332a, 0.5);
        g.lathe(
          0,
          0,
          [
            [0.001, 0.0],
            [0.001, 0.0],
          ],
          4,
        );
        g.box(-0.004, 0.045, 0.0085, 0.004, 0.06, 0.0105);
      },
    },
    ledger: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.mat(pl, 0xefe6cc, 0.85);
        g.box(-0.078, -0.106, -0.012, 0.076, 0.106, 0.012);
        g.mat(pl, 0x9c1f1c, 0.8);
        g.box(-0.083, -0.112, 0.012, 0.083, 0.112, 0.0155);
        g.box(-0.083, -0.112, -0.0155, 0.083, 0.112, -0.012);
        g.box(-0.0865, -0.112, -0.0155, -0.08, 0.112, 0.0155);
        g.mat(pl, 0xe8c25a, 0.5);
        g.box(-0.05, 0.03, 0.0155, 0.05, 0.07, 0.0162);
        g.mat(pl, 0xe9e2cf, 0.8);
        g.tube(
          [
            [-0.084, -0.02, 0.016],
            [0, -0.02, 0.019],
            [0.084, -0.02, 0.016],
          ],
          0.0022,
          4,
        );
      },
    },
    tiffin: {
      pose: 'low',
      hang: 1,
      g(g) {
        g.mat(mt, 0xc9cdd0, 0.22, 0.9);
        for (let i = 0; i < 3; i++)
          g.lathe(
            0,
            0,
            [
              [0.066, -0.27 + i * 0.068],
              [0.068, -0.266 + i * 0.068],
              [0.068, -0.206 + i * 0.068],
              [0.0705, -0.204 + i * 0.068],
              [0.0705, -0.2 + i * 0.068],
            ],
            18,
          );
        g.lathe(
          0,
          0,
          [
            [0.0705, -0.068],
            [0.069, -0.058],
            [0.045, -0.05],
            [0.001, -0.048],
          ],
          18,
        );
        for (const s of [-1, 1])
          g.tube(
            [
              [s * 0.072, -0.262, 0],
              [s * 0.076, -0.15, 0],
              [s * 0.072, -0.045, 0],
              [s * 0.042, -0.004, 0],
            ],
            0.0042,
            5,
          );
        g.tube(
          [
            [-0.044, -0.004, 0],
            [0, 0.004, 0],
            [0.044, -0.004, 0],
          ],
          0.006,
          6,
        );
        g.mat(pl, 0xc8452c, 0.5);
        g.box(-0.022, -0.05, 0.0705, 0.022, -0.022, 0.072);
      },
    },
    cash: {
      pose: 'chest',
      palm: 1,
      g(g) {
        for (let i = 0; i < 5; i++) {
          g.mat(pl, [0xb59ac0, 0x9fb6a0, 0xb59ac0, 0xc9a58a, 0xb59ac0][i], 0.8);
          g.push();
          g.mtx(new M4().makeRotationZ(-0.32 + i * 0.16).setPosition(0, 0, i * 0.0012));
          g.box(-0.033, -0.03, 0, 0.033, 0.115, 0.0009);
          g.mtx(null);
          g.pop();
        }
      },
    },
    /* a damp rag under a flat hand: creased, thicker where it is bunched, the corners trailing */
    cloth: {
      pose: 'low',
      palm: 1,
      g(g) {
        g.mat(K.towel ?? pl, 0xdcc894, 0.95);
        const w = 0.22,
          h = 0.19;
        g.sheet(
          18,
          15,
          (u, v) => {
            const x = (u - 0.5) * w,
              y = (0.5 - v) * h,
              r = hyp(x / 0.105, y / 0.09),
              f = 0.008 * Math.sin(u * 15 + v * 7) + 0.006 * Math.sin(v * 19 - u * 8) + 0.003 * Math.sin(u * 37 + v * 29);
            return [
              x * (1 - 0.13 * Math.sin(v * 9 + 1)),
              y * (1 - 0.1 * Math.sin(u * 8)),
              0.016 + f * (0.5 + 0.5 * Math.min(1, r)) + 0.006 * Math.min(1.6, r * r),
              1 - 0.25 * sat(-f * 60),
              0,
            ];
          },
          (u, v) => [u * w, v * h],
          { back: true },
        );
      },
    },
    camera: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.mat(pl, 0x16171a, 0.45);
        g.box(-0.062, -0.04, -0.03, 0.062, 0.036, 0.02);
        g.box(-0.022, 0.036, -0.024, 0.022, 0.058, 0.016);
        g.lathe(0, 0, [[0.001, 0]].concat([[0.001, 0]]), 4);
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 0, 0.02));
        g.mat(pl, 0x1c1d21, 0.35);
        g.lathe(
          0,
          0,
          [
            [0.034, 0],
            [0.034, 0.03],
            [0.037, 0.034],
            [0.037, 0.062],
            [0.031, 0.066],
          ],
          18,
        );
        g.mat(pl, 0x243a52, 0.05);
        g.disc(0, 0.058, 0, 0.031, 16);
        g.mtx(null);
        g.pop();
        g.mat(mt, 0xb9bdc0, 0.3, 0.8);
        g.cyl(0.042, 0.036, 0, 0.008, 0.042, 0.008, 8);
      },
    },
    box: {
      pose: 'tray',
      two: 1,
      up: 1,
      g(g) {
        g.mat(mt, 0x6c8f7d, 0.5, 0.3);
        g.box(-0.13, -0.07, -0.09, 0.13, 0.05, 0.09);
        g.mat(mt, 0x7fa28f, 0.45, 0.3);
        g.box(-0.134, 0.05, -0.094, 0.134, 0.066, 0.094);
        g.mat(mt, 0xd7c27a, 0.3, 0.8);
        g.box(-0.018, 0.012, 0.09, 0.018, 0.046, 0.098);
        g.tube(
          [
            [-0.045, 0.066, 0],
            [-0.04, 0.092, 0],
            [0.04, 0.092, 0],
            [0.045, 0.066, 0],
          ],
          0.005,
          5,
        );
      },
    },
    kettle: {
      pose: 'low',
      hang: 1,
      g(g) {
        g.mat(mt, 0xc4c8cb, 0.3, 0.85);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.24],
            [0.075, -0.24],
            [0.095, -0.21],
            [0.095, -0.15],
            [0.055, -0.1],
            [0.02, -0.085],
            [0.012, -0.075],
            [0.001, -0.07],
          ],
          18,
        );
        g.tube(
          [
            [0.08, -0.19, 0],
            [0.13, -0.15, 0],
            [0.15, -0.105, 0],
          ],
          0.016,
          7,
          0.009,
        );
        g.tube(
          [
            [-0.06, -0.105, 0],
            [-0.055, -0.02, 0],
            [0, 0.004, 0],
            [0.055, -0.02, 0],
            [0.06, -0.105, 0],
          ],
          0.006,
          6,
        );
      },
    },
    paper: {
      pose: 'read',
      palm: 1,
      g(g) {
        g.mat(pl, 0xe6e2d6, 0.9);
        g.box(-0.14, -0.18, -0.005, 0.14, 0.18, 0.005);
        g.mat(pl, 0x2a2826, 0.85);
        g.box(-0.12, 0.125, 0.005, 0.12, 0.16, 0.0056);
        for (let i = 0; i < 9; i++) for (const x of [-0.115, 0.01]) g.box(x, 0.1 - i * 0.026, 0.005, x + 0.1, 0.108 - i * 0.026, 0.0055);
        g.mat(pl, 0x6d6a66, 0.8);
        g.box(-0.115, -0.16, 0.005, -0.01, -0.09, 0.0056);
      },
    },
    key: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.mat(mt, 0xc9a24a, 0.3, 0.9);
        g.tube(
          [
            [0, 0.02, 0],
            [0, 0.075, 0],
          ],
          0.0035,
          5,
        );
        g.box(0, 0.06, -0.002, 0.012, 0.074, 0.002);
        g.tube(
          Array.from({ length: 9 }, (_, i) => [Math.sin((i / 8) * TAU) * 0.013, 0.01 + Math.cos((i / 8) * TAU) * 0.013, 0]),
          0.003,
          5,
        );
        g.mat(pl, 0xb8322a, 0.5);
        g.box(-0.012, -0.04, -0.004, 0.012, 0, 0.004);
      },
    },
    /* things that stand on the ground */
    bucket: {
      up: 1,
      g(g) {
        g.mat(pl, 0x2f6fb5, 0.4);
        g.lathe(
          0,
          0,
          [
            [0.001, 0.004],
            [0.105, 0.004],
            [0.112, 0.02],
            [0.148, 0.265],
            [0.156, 0.27],
            [0.156, 0.282],
            [0.146, 0.284],
            [0.138, 0.26],
            [0.105, 0.03],
          ],
          22,
        );
        g.mat(pl, 0x9fb4b4, 0.08);
        g.disc(0, 0.215, 0, 0.136, 20);
        g.mat(pl, 0xe9e6dc, 0.5);
        g.dome(0.04, 0.212, 0.03, 0.035, 0.02, 9, 3);
        g.dome(-0.03, 0.212, -0.04, 0.026, 0.018, 9, 3);
        g.mat(mt, 0xa9adb0, 0.4, 0.8);
        g.tube(
          [
            [-0.152, 0.262, 0],
            [-0.12, 0.36, 0],
            [0, 0.405, 0],
            [0.12, 0.36, 0],
            [0.152, 0.262, 0],
          ],
          0.004,
          5,
        );
        g.mat(pl, 0xd8d2c0, 0.6);
        g.tube(
          [
            [-0.03, 0.403, 0],
            [0.03, 0.403, 0],
          ],
          0.01,
          6,
        );
      },
    },
    crate: {
      up: 1,
      g(g) {
        g.mat(K.wood, 0xc79f68, 0.75);
        g.box(-0.62, 0.02, -0.22, 0.62, 0.045, 0.22);
        for (const s of [-1, 1]) {
          g.box(-0.62, 0.045, s * 0.22 - 0.012, 0.62, 0.14, s * 0.22 + 0.012);
          g.box(s * 0.62 - 0.012, 0.045, -0.22, s * 0.62 + 0.012, 0.14, 0.22);
        }
        const Q = RNG(12);
        for (let i = 0; i < 14; i++) {
          const x = -0.52 + (i % 7) * 0.172,
            z = i < 7 ? -0.1 : 0.1,
            y = 0.045;
          g.mat(mt, 0xc9cdd0, 0.24, 0.9);
          for (let k = 0; k < 3; k++)
            g.lathe(
              x,
              z,
              [
                [0.064, y + k * 0.066],
                [0.066, y + 0.004 + k * 0.066],
                [0.066, y + 0.06 + k * 0.066],
                [0.069, y + 0.063 + k * 0.066],
              ],
              12,
            );
          g.lathe(
            x,
            z,
            [
              [0.069, y + 0.198],
              [0.045, y + 0.212],
              [0.001, y + 0.214],
            ],
            12,
          );
          g.tube(
            [
              [x - 0.068, y + 0.1, z],
              [x - 0.062, y + 0.22, z],
              [x, y + 0.245, z],
              [x + 0.062, y + 0.22, z],
              [x + 0.068, y + 0.1, z],
            ],
            0.004,
            4,
          );
          g.mat(pl, [0xc8452c, 0x2f6fb5, 0x3f8a4a, 0xd8a83a][Q.i(0, 3)], 0.5);
          g.box(x - 0.02, y + 0.02, z + 0.066, x + 0.02, y + 0.05, z + 0.068);
        }
      },
    },
    stoolP: {
      up: 1,
      g(g) {
        g.mat(pl, 0xb83226, 0.42);
        g.lathe(
          0,
          0,
          [
            [0.001, 0.405],
            [0.145, 0.405],
            [0.16, 0.39],
            [0.158, 0.36],
            [0.15, 0.36],
          ],
          20,
        );
        for (let q = 0; q < 4; q++) {
          const a = (q * PI) / 2 + PI / 4;
          g.tube(
            [
              [Math.sin(a) * 0.13, 0.38, Math.cos(a) * 0.13],
              [Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2],
            ],
            0.021,
            6,
            0.017,
          );
        }
      },
    },
    /* a cutting glass that fell: the thick bottom still in one piece, splinters, and what was in it */
    shards: {
      g(g) {
        const Q = RNG(8);
        g.mat(pl, 0x5e3216, 0.05);
        for (const [x, z, r] of [
          [0, 0, 0.1],
          [0.09, 0.05, 0.07],
          [-0.05, 0.09, 0.06],
          [0.16, 0.02, 0.035],
          [0.03, -0.09, 0.045],
        ])
          g.disc(x, 0.004 + r * 0.01, z, r, 16);
        g.mat(pl, 0xd8a56a, 0.12);
        g.lathe(
          0.02,
          0.03,
          [
            [0.001, 0.006],
            [0.022, 0.006],
            [0.0245, 0.012],
          ],
          12,
        );
        g.mat(pl, 0xeef5f0, 0.04);
        g.lathe(
          0.02,
          0.03,
          [
            [0.001, 0.004],
            [0.0245, 0.004],
            [0.0268, 0.01],
            [0.0275, 0.03],
            [0.0258, 0.031],
            [0.024, 0.012],
          ],
          11,
        );
        for (let i = 0; i < 34; i++) {
          const a = Q() * TAU,
            r = 0.04 + Math.sqrt(Q()) * 0.3,
            x = Math.sin(a) * r,
            z = Math.cos(a) * r,
            l = Q.r(0.01, 0.034),
            t = Q() * TAU,
            y = Q.r(0.004, 0.012);
          g.tube(
            [
              [x, y, z],
              [x + Math.sin(t) * l, y + Q.r(-0.002, 0.01), z + Math.cos(t) * l],
            ],
            Q.r(0.003, 0.0075),
            3,
            0.001,
          );
        }
      },
    },
  };
}
/* which way a thing lies in the hand: upright, along the palm, hanging from the fingers, or at the ear */
const _bA = new V3(),
  _bB = new V3(),
  _bC = new V3(),
  _bM = new M4(),
  _bQ = new THREE.Quaternion(),
  _bP = new V3(),
  _bS = new V3(1, 1, 1);
function placeProp(a, s, h, c) {
  const nf = NBn === NB,
    W = (s === 'R' ? 13 : 9) * 3,
    F = s === 'R' ? 40 : 25,
    P = CINE.prop[h.k];
  if (!P) return;
  const m = (nf ? F + 6 : s === 'R' ? 13 : 9) * 3,
    m2 = (nf ? F + 7 : s === 'R' ? 13 : 9) * 3;
  let x = WP[m] * 0.7 + WP[W] * 0.3,
    y = WP[m + 1] * 0.7 + WP[W + 1] * 0.3,
    z = WP[m + 2] * 0.7 + WP[W + 2] * 0.3;
  _bA
    .set(
      WP[nf ? m : W] - WP[nf ? W : (s === 'R' ? 12 : 8) * 3],
      WP[(nf ? m : W) + 1] - WP[(nf ? W : (s === 'R' ? 12 : 8) * 3) + 1],
      WP[(nf ? m : W) + 2] - WP[(nf ? W : (s === 'R' ? 12 : 8) * 3) + 2],
    )
    .normalize(); /* along the hand */
  if (nf)
    _bB.set(WP[(F + 3) * 3] - WP[(F + 12) * 3], WP[(F + 3) * 3 + 1] - WP[(F + 12) * 3 + 1], WP[(F + 3) * 3 + 2] - WP[(F + 12) * 3 + 2]);
  else _bB.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
  _bB.addScaledVector(_bA, -_bB.dot(_bA)).normalize();
  /* across it, towards the thumb */ _bC.crossVectors(_bB, _bA).multiplyScalar(s === 'R' ? 1 : -1); /* out of the palm */
  if (P.two && (CINE.pose[h.pose] || {}).both) {
    const l = (nf ? 31 : 9) * 3;
    x = (WP[m] + WP[l]) / 2;
    y = (WP[m + 1] + WP[l + 1]) / 2;
    z = (WP[m + 2] + WP[l + 2]) / 2;
  }
  if (P.up) {
    _bQ.setFromAxisAngle(YAX, c.yaw);
    if (P.sip && a.sip < 0) {
      const k = Math.sin(sat(-a.sip / 1.7) * PI);
      _iq2.setFromAxisAngle(_AX, -0.85 * k);
      _bQ.multiply(_iq2);
    }
    x += _bC.x * 0.026;
    y += _bC.y * 0.026 + (P.two ? 0 : 0.012);
    z += _bC.z * 0.026;
  } else if (P.hang) {
    _bQ.setFromAxisAngle(YAX, c.yaw + PI / 2);
    x = WP[m2];
    y = WP[m2 + 1] - 0.012;
    z = WP[m2 + 2];
  } else if (P.ear) {
    /* flat against the right ear and cheek, the lower end by the mouth */ headDir(_bB, -0.05, 0.9, -0.4).normalize();
    headDir(_bC, 1, 0, 0);
    _bC.addScaledVector(_bB, -_bB.dot(_bC)).normalize();
    _bA.crossVectors(_bB, _bC);
    _bM.makeBasis(_bA, _bB, _bC);
    _bQ.setFromRotationMatrix(_bM);
    const p = headPt(-0.094, 0.008, 0.046);
    x = p[0];
    y = p[1];
    z = p[2];
  } else {
    _bM.makeBasis(_bB.clone().multiplyScalar(s === 'R' ? 1 : -1), _bA, _bC);
    _bQ.setFromRotationMatrix(_bM);
    x += _bC.x * 0.022 + _bA.x * 0.03;
    y += _bC.y * 0.022 + _bA.y * 0.03;
    z += _bC.z * 0.022 + _bA.z * 0.03;
  }
  CINE.show(h.k, x, y, z, _bQ);
}
/* a small thing gets its mesh the first time somebody needs it */
CINE.mesh = function (k) {
  const P = this.prop[k];
  if (!P) return (this.meshes[k] = null);
  const g = new GB(1500);
  P.g(g);
  const m = new THREE.InstancedMesh(g.geo(), MAT.kit2, 12);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.castShadow = m.receiveShadow = true;
  m.count = 0;
  m.visible = false;
  m.layers.set(LAYER_DYN);
  scene.add(m);
  return (this.meshes[k] = m);
};
CINE.show = function (k, x, y, z, q, s = 1) {
  const M = this.meshes[k] === undefined ? this.mesh(k) : this.meshes[k];
  if (!M || M.count >= 12) return;
  _bM.compose(_bP.set(x, y, z), q, _bS.set(s, s, s));
  M.setMatrixAt(M.count++, _bM);
  M.visible = true;
  M.instanceMatrix.needsUpdate = true;
};

/* ---------- a film in progress ---------- */
/* the slow push of the lens: k metres a second at first, five seconds' worth altogether, or a long line ends in somebody's nostrils */ const creep =
  (k, t) => k * 5 * (1 - Math.exp(-t / 5));
class Film {
  constructor(name, ctx) {
    const d = SCN[name];
    if (!d) console.warn('no film', name);
    Object.assign(this, {
      name,
      d: d || { *run() {} },
      ctx: ctx || {},
      A: {},
      own: [],
      t: 0,
      ph: 0,
      w: null,
      co: null,
      ended: false,
      side: 1,
      laters: [],
      undo: [],
      things: [],
      cars: [],
      focus: null,
      to: null,
      cnt: {},
      was: null,
      at: null,
      r: 4.5,
      cov: true,
      sky0: null,
      yaw: null,
    });
  }
  /* ----- stage hands ----- */
  open() {
    this.ph = 1;
    CINE.on = true;
    CINE.hide = false;
    document.body.classList.add('cine');
    if (typeof phoneOff === 'function') phoneOff();
    if (typeof STREET !== 'undefined') STREET.hush();
    if (typeof VCAM !== 'undefined') {
      this.view = VCAM.view;
      VCAM.view = 0;
    }
    /* from the driver's seat he has no head */ if (PL.ride && typeof endRide === 'function') endRide(true);
    if (typeof letLoose === 'function') letLoose();
    if (PL.item) letGo();
    if (typeof armsOff === 'function') armsOff(true);
    PL.act = null;
    PL.block = PL.air = false;
    PL.vx = PL.vz = PL.vy = PL.sp = 0;
    PL.fightT = PL.hurt = 0;
    PL.person.up = undefined;
    if (PL.person.st === 'down') PL.person.st = 'idle';
    if (PL.person.rd) PL.person.rd = null;
    this.w0 = PL.weapon;
    PL.weapon = 'fist';
    CINE.shot = null;
    this.co = this.d.run(this, this.ctx);
    if (this.d.place) this.d.place(this, this.ctx);
    CINE.want = 0;
  }
  /* who plays: Arjun is always himself */
  hero(x, z, yaw, y) {
    const a = this.A.raghu || new Actor('raghu', PL.person);
    this.A.raghu = a;
    if (!this.own.includes(a)) this.own.push(a);
    if (x !== undefined) a.put(x, z, yaw, y);
    return a;
  }
  cast(id, x, z, yaw, y) {
    const p = CAST.make(id, x, z, yaw || 0),
      a = new Actor(id, p);
    p.brain = actBrain;
    p.hold = p.keep = true;
    p.onWalk = true;
    p.hp = 1e4;
    PEDS.push(p);
    a.put(x, z, yaw || 0, y);
    this.A[id] = a;
    this.own.push(a);
    return a;
  }
  use(id, a) {
    this.A[id] = a;
    return a;
  }
  /* an actor who stays in the world when the film is over */
  keep(a) {
    const i = this.own.indexOf(a);
    if (i >= 0) this.own.splice(i, 1);
    return a;
  }
  prop(k, x, z, yaw = 0, y) {
    const o = { k, x, y: y ?? Math.max(0, groundAt(x, z, 0.5)), z, q: new THREE.Quaternion().setFromAxisAngle(YAX, yaw) };
    this.things.push(o);
    return o;
  }
  park(v, x, z, yaw) {
    v.x = x;
    v.z = z;
    v.yaw = yaw;
    v.vx = v.vz = v.v = v.w = v.vy = 0;
    v.y0 = v.y = Math.max(0, groundAt(x, z, 0.5));
    v.pitch = v.roll = v.pv = v.rv = v.pitch0 = 0;
    v.steer = 0;
    v.gone = 0;
    if (v !== PL.on) {
      if (v.ai !== 'mine') v.ai = 'parked';
    }
    if (!VEHS.includes(v)) VEHS.push(v);
    return v;
  }
  /* passers-by and traffic leave the set while nobody is looking, and stay out of it */
  set(x, z, r = 4.5) {
    this.at = [x, z];
    this.r = r;
    for (let i = PEDS.length - 1; i >= 0; i--) {
      const p = PEDS[i];
      if (!p.cine && !p.keep && hyp(p.x - x, p.z - z) < r + 1.5) PEDS.splice(i, 1);
    }
    for (let i = VEHS.length - 1; i >= 0; i--) {
      const v = VEHS[i];
      if (v.keep || v === PL.on || hyp(v.x - x, v.z - z) > r + v.S.hl) continue;
      if (v.park) {
        const q = v.park;
        q.live = false;
        q.taken = 1;
        this.undo.push(() => {
          q.taken = 0;
        });
      }
      VEHS.splice(i, 1);
    }
    for (let i = ITEMS.list.length - 1; i >= 0; i--) if (hyp(ITEMS.list[i].x - x, ITEMS.list[i].z - z) < r) ITEMS.list.splice(i, 1);
    gridVehicles();
  }
  /* the whole company moves to another part of town (only while the picture is dark) */
  go(x, z) {
    if (PL.on) exitVehicle(true);
    PL.x = x;
    PL.z = z;
    PL.y = Math.max(0, groundAt(x, z, 0.5));
    PL.vx = PL.vz = PL.vy = 0;
    heroPlain();
    syncPerson();
    populateReset();
    for (const a of Object.values(this.A)) {
      a.hs = null;
      a.hn = -9;
    }
    this.moved = true;
  }
  sky(o) {
    if (!this.sky0)
      this.sky0 = {
        h: DAY.h,
        run: DAY.run,
        auto: WX.auto,
        target: WX.target,
        rain: WX.rain,
        sky: WX.sky,
        t: WX.t,
        over: DAY.over,
        wet: GU.uWet.value,
      };
    DAY.run = false;
    if (o.rain !== undefined || o.cover !== undefined) {
      WX.auto = false;
      WX.target = WX.rain = o.rain || 0;
      WX.cover = DAY.over = o.cover ?? Math.min(1, (o.rain || 0) * 1.15);
      if (o.rain) GU.uWet.value = 1;
    }
    if (o.h !== undefined) setHour(o.h);
    else setHour(DAY.h);
  }
  calm(dt) {
    const c = this.at,
      cx = camera.position.x,
      cz = camera.position.z,
      close = CINE.shot && camera.position.y < 4;
    for (const p of PEDS) {
      if (p.cine || p.st === 'sit' || p.st === 'down') continue;
      let ox = 0,
        oz = 0;
      if (c) {
        const dx = p.x - c[0],
          dz = p.z - c[1],
          d = hyp(dx, dz) || 1;
        if (d < this.r + 0.8) {
          ox = dx / d;
          oz = dz / d;
        }
      }
      if (close) {
        const dx = p.x - cx,
          dz = p.z - cz,
          d = hyp(dx, dz) || 1;
        if (d < 2.4) {
          ox += (dx / d) * 1.4;
          oz += (dz / d) * 1.4;
        }
      }
      if (ox || oz) {
        p.x += ox * 1.5 * dt;
        p.z += oz * 1.5 * dt;
        pushOut(p, 0.3);
        if (p.mode === 'keep') p.gone = 1;
      }
    }
    if (c)
      for (const v of VEHS) {
        if (v.ai !== 'lane') continue;
        const dx = c[0] - v.x,
          dz = c[1] - v.z,
          d = hyp(dx, dz);
        if (d < this.r + 9 + v.S.hl && (dx * Math.sin(v.yaw) + dz * Math.cos(v.yaw)) / d > 0.5) {
          v.v *= Math.exp(-5 * dt);
          v.stuck = 0;
          v.honk = 3;
        }
      }
  }
  /* ----- the clock ----- */
  step(dt) {
    if (this.ended) return true;
    GAME.lock = 1;
    CINE.S = this;
    if (this.ph === 0) {
      CINE.want = 1;
      CINE.rate = 4.2;
      if (CINE.fade < 1 && !this.d.now) return false;
      try {
        this.open();
      } catch (e) {
        console.error('film ' + this.name, e);
        return this.finish(true);
      }
      return false;
    }
    if (this.ph === 2) return CINE.fade >= 1 ? this.finish(false) : false;
    if (CINE.hold >= 1) {
      CINE.hold = 0;
      /* a film with a decision in it can only be hurried on to that decision */ if (this.d.firm && !this.pick) {
        this.rush = true;
        SUBS.stop();
      } else return this.finish(true);
    }
    if (CINE.ask) this.rush = false;
    this.t += dt;
    this.calm(dt);
    for (const q of this.laters)
      if (!q.done && (q.t -= dt) <= 0) {
        q.done = 1;
        q.f();
      }
    if (this.laters.length) this.laters = this.laters.filter(q => !q.done);
    try {
      for (let n = 0; n < 60; n++) {
        if (this.w !== null) {
          if (this.rush && !CINE.ask) dt = 0;
          else if (typeof this.w === 'number') {
            this.w -= dt;
            dt = 0;
            if (this.w > 0) return false;
          } else {
            if (!this.w(dt)) return false;
            dt = 0;
          }
          this.w = null;
        }
        const r = this.co.next();
        if (r.done) {
          this.ph = 2;
          CINE.want = 1;
          CINE.rate = 4.2;
          return false;
        }
        this.w = r.value ?? 0;
      }
    } catch (e) {
      console.error('film ' + this.name, e);
      return this.finish(true);
    }
    return false;
  }
  finish(skipped) {
    if (this.ended) return true;
    this.ended = true;
    this.skipped = skipped;
    try {
      this.co && this.co.return();
    } catch (e) {
      console.error(e);
    }
    SUBS.stop();
    SCORE.stop();
    CARD.hide();
    CINE.ask = null;
    CARD.ask(null);
    for (const c of this.cars) {
      c.v.cine = null;
      if (c.v.ai === 'dyn' && c.v !== PL.on) c.v.ai = c.v.ai0 || 'parked';
    }
    CINE.on = false;
    PL.weapon = this.w0 ?? PL.weapon;
    try {
      if (this.show) this.d.tidy && this.d.tidy(this, this.ctx);
      else this.d.end && this.d.end(this, this.ctx, skipped);
    } catch (e) {
      console.error('end of ' + this.name, e);
    }
    for (const a of this.own) a.leave();
    for (const f of this.undo) f();
    if (this.sky0 && !this.keepSky) {
      const k = this.sky0;
      Object.assign(WX, { auto: k.auto, target: k.target, rain: k.rain, sky: k.sky, t: k.t });
      WX.cover = DAY.over = k.over;
      GU.uWet.value = k.wet;
      DAY.run = k.run;
      setHour(k.h);
    }
    CINE.close(this);
    return true;
  }
  later(t, f) {
    this.laters.push({ t, f });
  }
  there(...a) {
    return () => a.every(q => !q.path);
  }
  /* ----- words ----- */
  other(a) {
    if (this.was && this.was !== a && this.A[this.was.id]) return this.was;
    return Object.values(this.A).find(q => q !== a) || null;
  }
  *say(id, L, o = {}) {
    const a = o.vo ? null : this.A[id] || null,
      to = o.to ? this.A[o.to] : a ? this.other(a) : null;
    if (o.shot) this.cut(o.shot);
    else if (a && this.cov && !o.stay) this.cover(a, to, o);
    this.focus = a;
    this.to = to;
    const P = SUBS.show(id, L, o);
    if (a) a.speak(P);
    if (o.g && a) a.g(o.g, Object.assign({ at: to }, o.go));
    yield P.dur + (o.gap ?? 0.18);
    if (a) a.hush();
    this.was = a || this.was;
  }
  /* cuts on lines: over the shoulder first, closer the longer somebody talks, always from one side of the line between them */
  cover(a, b, o) {
    const n = (this.cnt[a.id] = (this.cnt[a.id] || 0) + 1);
    if (!b) {
      this.cut(this.close(a, null, o));
      return;
    }
    const k = o.k || (this.was === a ? 'close' : n % 3 === 0 ? 'close' : 'over');
    this.cut(this[k](a, b, o));
  }
  /* ----- pictures ----- */
  cut(s) {
    if (!s) return;
    if (s.clear) s.clear();
    s.t = 0;
    s.n = 0;
    CINE.shot = s;
    CINE.cuts = (CINE.cuts || 0) + 1;
    CINE.log.push([this.name, s.name || '?', +this.t.toFixed(1)]);
    if (CINE.log.length > 400) CINE.log.shift();
    for (const a of CINE.all) a.hs = null;
    EYE.t = 0;
    CINE.snap = 1;
    this.sweep(s);
    return s;
  }
  /* passers-by between the lens and the one it looks at are gone when the picture changes: from the new place nobody can miss them */
  sweep(s) {
    let r, f;
    try {
      r = s.f(0);
      f = s.foc && s.foc();
    } catch (e) {
      return;
    }
    if (!r || !(r[1] < 4)) return;
    const T = f || [r[3], r[4], r[5]],
      dx = T[0] - r[0],
      dz = T[2] - r[2],
      L = hyp(dx, dz);
    if (L > 45 || L < 0.5) return;
    for (let i = PEDS.length - 1; i >= 0; i--) {
      const p = PEDS[i];
      if (p.cine || p.keep || p.st === 'down') continue;
      const a = ((p.x - r[0]) * dx + (p.z - r[2]) * dz) / L,
        b = Math.abs((p.x - r[0]) * dz - (p.z - r[2]) * dx) / L;
      if (a > -0.4 && a < L + (f ? 0 : -1) && b < 0.45 + a * 0.1) PEDS.splice(i, 1);
    }
  }
  /* the lens stays on one side of the line between two people, whoever it looks at: who came into the scene first decides which side is 1 */
  line(a, b, o) {
    const K = Object.values(this.A);
    return (o.side ?? this.side) * (b && K.indexOf(b) < K.indexOf(a) ? -1 : 1);
  }
  /* from b's shoulder on to a */
  over(a, b, o = {}) {
    const sd = this.line(a, b, o);
    return this.fit(
      {
        name: 'over ' + a.id,
        fov: o.fov || 29,
        k: o.dof ?? 1,
        foc: () => a.eyeS(),
        sway: o.sway,
        a,
        b,
        o,
        p(D, up, s, t, da) {
          const A = a.eyeS(),
            B = b.eyeS(),
            dx = A[0] - B[0],
            dz = A[2] - B[2],
            d = hyp(dx, dz) || 1,
            ux = dx / d,
            uz = dz / d,
            bk = (o.back ?? 0.62) * D,
            sh = ((o.off ?? 0.4) + da * 0.6) * s,
            lx = uz,
            lz = -ux;
          return [
            B[0] - ux * bk + lx * sh,
            Math.max(A[1], B[1] - 0.1) + (o.up ?? 0.03) + up,
            B[2] - uz * bk + lz * sh,
            A[0] - lx * 0.1 * s,
            A[1] - (o.low ?? 0.07),
            A[2] - lz * 0.1 * s,
          ];
        },
      },
      sd,
    );
  }
  /* face and shoulders, a little off the line of the eyes */
  close(a, b, o = {}) {
    const sd = this.line(a, b, o);
    return this.fit(
      {
        name: 'close ' + a.id,
        fov: o.fov || 23,
        k: o.dof ?? 1.2,
        foc: () => a.eyeS(),
        sway: o.sway,
        a,
        b,
        o,
        push: o.push ?? 0.035,
        p(D, up, s, t, da) {
          const A = a.eyeS();
          let y;
          if (b) {
            const B = b.eyeS();
            y = Math.atan2(B[0] - A[0], B[2] - A[2]);
          } else y = a.b.yaw;
          y += ((o.ang ?? 0.56) + da) * s;
          const r = Math.max(0.7, (o.d ?? 1.62) * D - creep(o.push ?? 0.035, t));
          return [A[0] + Math.sin(y) * r, A[1] + (o.up ?? -0.02) + up, A[2] + Math.cos(y) * r, A[0], A[1] - (o.low ?? 0.085), A[2]];
        },
      },
      sd,
    );
  }
  /* both of them, waist up */
  two(a, b, o = {}) {
    const sd = this.line(a, b, o);
    return this.fit(
      {
        name: 'two',
        fov: o.fov || 33,
        k: o.dof ?? 0.35,
        foc: () => a.eyeS(),
        sway: o.sway,
        a,
        b,
        o,
        p(D, up, s, t, da) {
          const A = a.eyeS(),
            B = b.eyeS(),
            mx = (A[0] + B[0]) / 2,
            mz = (A[2] + B[2]) / 2,
            dx = B[0] - A[0],
            dz = B[2] - A[2],
            y = Math.atan2(dz, -dx) + (o.ang || 0) + da + (s < 0 ? PI : 0),
            r =
              Math.max(((o.d ?? 2.5) + hyp(dx, dz) * 0.55) * D, (hyp(dx, dz) / 2 + 0.55) / (Math.tan(((o.fov || 33) * PI) / 360) * 1.72)) -
              creep(o.push ?? 0.03, t);
          return [
            mx + Math.sin(y) * r,
            (o.y ?? 1.42) + Math.min(a.b.y, b.b.y) + up,
            mz + Math.cos(y) * r,
            mx,
            (o.ly ?? 1.36) + Math.min(a.b.y, b.b.y) - (a.st === 'sit' && b.st === 'sit' ? 0.3 : 0),
            mz,
          ];
        },
      },
      sd,
    );
  }
  /* anywhere, moving from one place to another: p, l = [x, y, z], p2, l2 the same at the end of d seconds */
  wide(p, l, o = {}) {
    /* o.lamp: [from, to, strength] = light for a picture without a face in it */ if (l && l.type && l.S) {
      const v = l;
      l = () => [v.x, v.y0 + 1, v.z];
    }
    let P = o.p2;
    const L = o.l2,
      d = o.d || 6;
    return {
      name: o.name || 'wide',
      lamp: o.lamp,
      fov: o.fov || 45,
      fov2: o.fov2,
      d,
      k: o.dof ?? 0,
      foc: o.foc ? () => (o.foc instanceof Actor ? o.foc.eyeS() : o.foc) : () => l,
      sway: o.sway ?? 0.7,
      clear() {
        if (typeof p === 'function' || o.raw || p[1] > 6) return;
        const T = l instanceof Actor ? l.eyeS() : typeof l === 'function' ? l(0) : l,
          see = o.see || [l instanceof Actor ? l : o.foc instanceof Actor ? o.foc : null].filter(q => q && !q.seat && !(q.hero && PL.on)),
          ends = P ? [p, P] : [p],
          Q = (this.list = CINE.fair(ends, T, see, o.piv, o.turns)),
          full = e => e.every(a => see.every(q => CINE.holds(a, T, this.fov, q.eye())));
        if (see.length && !(l instanceof Actor) && Q.length && !full(Q[0])) {
          let i = Q.findIndex(full);
          if (i < 0) {
            const M = CINE.fair(ends, T, see, o.piv, o.turns, [
              [1.25, 0.05],
              [1.5, 0.1],
              [1.8, 0.15],
            ]);
            i = M.findIndex(full);
            if (i >= 0) {
              Q.unshift(M[i]);
              i = -1;
            }
          }
          if (i > 0) Q.unshift(Q.splice(i, 1)[0]);
        }
        this.use = i => {
          p = Q[i][0];
          if (P) P = Q[i][1];
        };
        this.face = see.length ? () => see.map(q => q.eyeS()) : null;
        if (Q.length) this.use(0);
        else CINE.log.push([CINE.S ? CINE.S.name : '', 'BLOCKED ' + (o.name || 'wide'), 0]);
      },
      f(t) {
        const e = o.lin ? sat(t / d) : smooth(0, 1, sat(t / d));
        const q = i => (typeof p === 'function' ? p(t)[i] : P ? lerp(p[i], P[i], e) : p[i]),
          w = i =>
            l instanceof Actor
              ? l.eyeS()[i] - (i === 1 ? o.low || 0 : 0)
              : typeof l === 'function'
                ? l(t)[i]
                : L
                  ? lerp(l[i], L[i], e)
                  : l[i];
        return [q(0), q(1), q(2), w(0), w(1), w(2)];
      },
    };
  }
  /* past b's shoulder at something further off (a car, a place, somebody coming): b keeps one side of the picture */
  past(b, t, o = {}) {
    const B = b.eyeS(),
      T = t.S && t.type ? [t.x, t.y0 + 1, t.z] : t instanceof Actor ? t.eyeS() : t,
      dx = T[0] - B[0],
      dz = T[2] - B[2],
      d = hyp(dx, dz) || 1,
      ux = dx / d,
      uz = dz / d,
      s = (o.side ?? this.side) * (o.off ?? 0.5),
      bk = o.back ?? 1.25;
    return this.wide(
      [B[0] - ux * bk + uz * s, B[1] + (o.up ?? -0.03), B[2] - uz * bk - ux * s],
      t,
      Object.assign(
        {
          fov: 36,
          name: 'past ' + b.id,
          piv: B,
          /* a little either way, then over the other shoulder */ turns: [
            0,
            0.12,
            -0.12,
            0.76 * Math.sign(s),
            0.9 * Math.sign(s),
            0.3,
            -0.3,
          ],
          see: [],
        },
        o,
      ),
    );
  }
  /* in or on a vehicle, in its own frame: x left, y up, z ahead */
  car(v, p, l, o = {}) {
    return {
      name: o.name || 'car',
      fov: o.fov || 34,
      k: o.dof ?? 0.5,
      sway: o.sway ?? 1.4,
      car: v,
      foc: o.foc ? () => o.foc.eyeS() : null,
      f(t) {
        _e1.set((v.pitch || 0) * 0.6, v.yaw, (v.roll || 0) * 0.6, 'YXZ');
        _bQ.setFromEuler(_e1);
        const e = smooth(0, 1, sat(t / (o.d || 6))),
          P = o.p2 ? p.map((q, i) => lerp(q, o.p2[i], e)) : p;
        _bA.set(...P).applyQuaternion(_bQ);
        let L;
        if (l instanceof Actor) {
          const h = l.eyeS();
          L = [h[0], h[1] - (o.low || 0.05), h[2]];
        } else {
          _bB.set(...l).applyQuaternion(_bQ);
          L = [v.x + _bB.x, v.y + _bB.y, v.z + _bB.z];
        }
        return [v.x + _bA.x, v.y + _bA.y, v.z + _bA.z, ...L];
      },
    };
  }
  /* never through a wall, a stall or a car: try the other side, closer, higher */
  fit(s, sd) {
    const T = () => (s.a || s.b).eyeS(),
      crowd = (e, r) =>
        Object.values(this.A).some(q => {
          if (q === s.a || q === s.b || q.seat || !CINE.all.has(q)) return false;
          const h = q.eye(),
            dx = r[0] - e[0],
            dz = r[2] - e[2],
            L = dx * dx + dz * dz || 1,
            k = ((h[0] - e[0]) * dx + (h[2] - e[2]) * dz) / L;
          return k > 0.12 && k < 1.12 && hyp(e[0] + dx * k - h[0], e[2] + dz * k - h[2]) < 0.34;
        }),
      ok = (D, up, q, da = 0) => {
        const r = s.p(D, up, q, 0, da),
          e = T();
        return (
          !crowd(e, r) &&
          (s.name !== 'two' || !crowd(s.b.eyeS(), r)) &&
          !CINE.blocked(e[0], e[1], e[2], r[0], r[1], r[2], s.a && s.a.seat ? s.a.seat.v : s.a && s.a.hero ? PL.on : null) &&
          (s.name !== 'two' || !CINE.blocked(...s.b.eyeS(), r[0], r[1], r[2]))
        );
      };
    s.pick = [1, 0, sd];
    s.list = [];
    if (!(s.o && s.o.raw)) {
      s.list = [
        [1, 0, sd],
        [0.85, 0.05, sd],
        [1, 0, sd, 0.3],
        [1, 0, sd, -0.25],
        [1, 0.28, sd],
        [0.7, 0.1, sd],
        [1, 0, -sd],
        [0.85, 0.1, -sd],
        [0.6, 0.4, sd],
        [0.6, 0.4, -sd],
      ]
        .filter(c => ok(...c))
        .slice(0, 5);
      if (!s.list.length)
        s.list = [
          [0.8, 0.05, sd, 0.55],
          [0.8, 0.05, sd, -0.5],
          [0.8, 0.05, -sd, 0.5],
          [0.65, 0.4, sd],
          [0.65, 0.4, -sd],
          [0.55, 0.12, sd, 0.9],
          [0.55, 0.12, -sd, 0.9],
          [0.5, 0.75, sd, 0.2],
          [0.5, 0.75, -sd, 0.2],
        ]
          .filter(c => ok(...c))
          .slice(0, 3);
      /* still a wall in front of them: then not this kind of picture, but one from nearer */ if (!s.list.length && s.b && !this.deep) {
        this.deep = 1;
        try {
          for (const f of s.name === 'two'
            ? [() => this.over(s.a, s.b, {}), () => this.over(s.b, s.a, {}), () => this.close(s.a, s.b, {})]
            : s.name.startsWith('over')
              ? [() => this.close(s.a, s.b, {})]
              : []) {
            const q = f();
            if (q.list.length) return q;
          }
        } finally {
          this.deep = 0;
        }
      }
      if (s.list.length) s.pick = s.list[0];
      else CINE.log.push([this.name, 'BLOCKED ' + s.name, +this.t.toFixed(1)]);
    }
    s.f = t => s.p(s.pick[0], s.pick[1], s.pick[2], t, s.pick[3] || 0);
    s.use = i => {
      s.pick = s.list[i];
    };
    s.face = () => (s.name === 'two' ? [s.a.eyeS(), s.b.eyeS()] : [(s.a || s.b).eyeS()]);
    return s;
  }
  /* a vehicle that drives itself along points while the camera runs */
  drive(v, pts, top = 9, o = {}) {
    let c = this.cars.find(q => q.v === v);
    if (!c) this.cars.push((c = { v }));
    Object.assign(c, { pts, i: 0, top, stop: o.stop !== false, done: false });
    v.cine = c;
    if (v !== PL.on) {
      v.ai0 = v.ai === 'dyn' ? v.ai0 : v.ai;
      v.ai = 'dyn';
    }
    if (!v.driver && v !== PL.on) v.driver = SHIRT[2];
    return () => c.done;
  }
  sfx(k, cap) {
    SFX(k);
    if (cap) SUBS.cap(cap);
  }
}
/* a decision, taken by the player: two cards, no way round it, the first one if nobody touches anything for a while */
Film.prototype.choose = function* (key, q, opts, o = {}) {
  const C = (CINE.ask = { opts, i: 0, t: o.t || 20, T: o.t || 20, done: false, wait: 0.35 });
  CARD.ask(C, q);
  yield () => C.done;
  CINE.ask = null;
  CARD.ask(null);
  (this.pick = this.pick || {})[key] = opts[C.i][0];
  yield 0.15;
  return opts[C.i][0];
};
CINE.asked = function (dt) {
  const C = this.ask;
  if (!C || C.done) return;
  const e = {},
    K = this.kp || (this.kp = {});
  for (const k of ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'KeyE', 'Enter', 'Digit1', 'Digit2']) {
    e[k] = KEY[k] && !K[k];
    K[k] = KEY[k];
  }
  if ((C.wait -= dt) > 0) return;
  const h = PAD.on ? PAD.hit : [],
    i0 = C.i;
  if (e.ArrowLeft || e.KeyA || h[14] || (PAD.on && PAD.lx < -0.6)) C.i = 0;
  if (e.ArrowRight || e.KeyD || h[15] || (PAD.on && PAD.lx > 0.6)) C.i = C.opts.length - 1;
  if (e.Digit1) {
    C.i = 0;
    C.done = true;
  }
  if (e.Digit2) {
    C.i = 1;
    C.done = true;
  }
  if (e.KeyE || e.Enter || h[0]) C.done = true;
  if ((C.t -= dt) <= 0) C.done = true;
  if (i0 !== C.i || C.done) SND.ui(C.done ? 1 : 0);
  CARD.asking(C);
};
/* the mission's own card */
Film.prototype.card = function () {
  CARD.start(GAME.active || STORY[GAME.mission]);
};
/* to another place while the picture is dark */
Film.prototype.dip = function* (f) {
  CINE.want = 1;
  CINE.rate = 4.5;
  yield () => CINE.fade >= 1;
  f();
  yield 0.05;
  CINE.want = 0;
  CINE.rate = 3.2;
};
/* story time: the hour of the scene stays and the clock runs on from there; the weather goes its own way again */
Film.prototype.stay = function (h) {
  const k = this.sky0;
  this.keepSky = true;
  if (k) {
    Object.assign(WX, { auto: k.auto, target: k.target, rain: k.rain, sky: k.sky, t: k.t });
    WX.cover = DAY.over = k.over;
    GU.uWet.value = k.wet;
    DAY.run = k.run;
  }
  setHour(h);
};
Film.prototype.until = function* (f, max = 6) {
  let t = max;
  yield dt => (t -= dt) <= 0 || f(dt);
};
/* height of the ground here, on the deck of a bridge too */
Film.prototype.lvl = function (q) {
  return groundAt(q[0], q[1], (this.gy || 0) + 0.5);
};
Actor.prototype.eyeS = function () {
  return this.hs || this.eye();
};
/* the slim street trees carry leaves down to a man's chest */
CINE.leaves = function (x, z) {
  let G = this.leaf;
  const T = MAP.trees;
  if (!G) {
    G = this.leaf = new Map();
    for (let i = 0; i < T.n; i++)
      if (T.t[i] === 3) {
        const k = (T.x[i] >> 4) * 4096 + (T.z[i] >> 4);
        if (!G.has(k)) G.set(k, []);
        G.get(k).push(i);
      }
  }
  const o = [];
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const l = G.get(((x >> 4) + i) * 4096 + (z >> 4) + j);
      if (l) o.push(...l);
    }
  return o;
};
/* is a head whole in the picture, between the black bars, seen from a towards T */
CINE.holds = function (a, T, fov, e) {
  const f = [T[0] - a[0], T[1] - a[1], T[2] - a[2]],
    L = Math.hypot(...f) || 1,
    h = hyp(f[0], f[2]) || 1e-3;
  f[0] /= L;
  f[1] /= L;
  f[2] /= L;
  const r = [(-f[2] * L) / h, 0, (f[0] * L) / h],
    u = [-f[1] * r[2], f[0] * r[2] - f[2] * r[0], f[1] * r[0]],
    d = [e[0] - a[0], e[1] - a[1], e[2] - a[2]],
    k = Math.tan((fov * PI) / 360),
    z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
  if (z < 0.4) return false;
  const x = (d[0] * r[0] + d[2] * r[2]) / z / k / (camera.aspect || 1.78),
    y = q => (d[0] * u[0] + (d[1] + q) * u[1] + d[2] * u[2]) / z / k;
  return Math.abs(x) < 0.95 && y(0.21) < 0.77 && y(-0.12) > -0.72;
};
/* the same picture from a step to the side, if something stands in the way from here: the smallest changes that work, for the start and the end of the move */
CINE.fair = function (
  ends,
  T,
  see,
  C = T,
  turns = [0, 0.13, -0.13, 0.26, -0.26, 0.42, -0.42, 0.6, -0.6, 0.85, -0.85, 1.15, -1.15],
  far = [
    [1, 0],
    [0.82, 0],
    [1.12, 0.1],
    [0.65, 0.15],
    [0.9, 0.7],
  ],
) {
  const good = [],
    bad = a => {
      const d = Math.hypot(T[0] - a[0], T[1] - a[1], T[2] - a[2]) || 1,
        u = [0, 1, 2].map(i => (T[i] - a[i]) / d),
        r = Math.min(d - 0.5, 3.4);
      for (const q of lensNear(a[0], a[2], 0.4)) if (inWay(q, a[1]) && circleSolid(a[0], a[2], 0.26, q)) return true;
      if (r > 0.4)
        for (const w of [0, 0.2, -0.2]) {
          const c = Math.cos(w),
            s = Math.sin(w),
            x = u[0] * c + u[2] * s,
            z = u[2] * c - u[0] * s;
          if (CINE.blocked(a[0] + x * r, a[1] + u[1] * r, a[2] + z * r, a[0], a[1], a[2], null, true)) return true;
        }
      return see.some(q => {
        const e = q.eye();
        return CINE.blocked(e[0], e[1], e[2], a[0], a[1], a[2], null, true);
      });
    };
  for (const [k, up] of far)
    for (const w of turns) {
      const c = Math.cos(w),
        s = Math.sin(w),
        out = ends.map(a => {
          const dx = a[0] - C[0],
            dz = a[2] - C[2];
          return [C[0] + (dx * c + dz * s) * k, a[1] + up, C[2] + (dz * c - dx * s) * k];
        });
      if (!out.some(bad) && good.push(out) > 4) return good;
    }
  return good;
};
/* solid things near a point as the walkers know them: the real outline of a stall, and a roof one can stand under */
const lensNear = (x, z, r) => (typeof fineAt === 'function' ? fineAt(x, z) : solidsNear(x, z, r)),
  inWay = (q, y) => y < SOLID.h[q] && y > ((SOLID.b && SOLID.b[q]) || -99);
/* is there a wall, a post, a tree or a vehicle between the eye and the lens? */
CINE.blocked = function (x0, y0, z0, x1, y1, z1, skip, noCars) {
  {
    const T = MAP.trees;
    for (const i of CINE.leaves(x1, z1)) {
      const X = T.x[i],
        Z = T.z[i],
        S = T.s[i];
      for (let j = 1; j <= 10; j++) {
        const k = j / 10;
        if (lerp(y0, y1, k) > S && hyp(lerp(x0, x1, k) - X, lerp(z0, z1, k) - Z) < 1.3 * S) return true;
      }
    }
  }
  const d = Math.hypot(x1 - x0, y1 - y0, z1 - z0),
    n = Math.ceil(d / 0.22);
  for (let i = 1; i <= n; i++) {
    const k = i / n,
      x = lerp(x0, x1, k),
      y = lerp(y0, y1, k),
      z = lerp(z0, z1, k);
    for (const q of lensNear(x, z, 0.3)) if (inWay(q, y) && circleSolid(x, z, i === n ? 0.22 : 0.06, q)) return true;
  }
  if (noCars) return false;
  let hit = false;
  vehiclesNear(x1, z1, 9, v => {
    if (hit || v === skip) return;
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      S = v.S;
    for (let i = 1; i <= n && !hit; i++) {
      const k = i / n,
        dx = lerp(x0, x1, k) - v.x,
        dz = lerp(z0, z1, k) - v.z,
        y = lerp(y0, y1, k) - v.y0;
      if (y < S.h + (v.type === 'taxi' ? 0.36 : 0.05) && Math.abs(dx * c - dz * s) < S.hw + 0.08 && Math.abs(dx * s + dz * c) < S.hl + 0.08)
        hit = true;
    }
  });
  return hit;
};
/* end of the film: the world is the player's again */
CINE.close = function (S) {
  if (S.view !== undefined) VCAM.view = S.view;
  this.on = false;
  this.S = null;
  this.shot = null;
  this.hide = false;
  this.want = 0;
  this.rate = 3;
  this.hold = 0;
  document.body.classList.remove('cine');
  GAME.lock = 0;
  if (typeof armsOff === 'function') armsOff(false);
  UI.weapon();
  PL.person.st = 'idle';
  if (S.moved) populateReset();
  if (!PL.on) {
    syncPerson();
    CAM.yaw = S.yaw ?? PL.yaw;
  } else {
    CAM.base = PL.on.yaw;
    CAM.off = 0;
  }
  CAM.pitch = -0.1;
  CAM.snap = true;
  EYE.t = 0;
  if (CARD.due) CARD.start(CARD.due);
};
/* the journal shows films again: everything the player had is put back exactly as it was */
CINE.replay = function (names) {
  if (GAME.active || GAME.war || GAME.raid || RACE.on || this.S || this.reel || GAME.fade || PL.dead) return false;
  const v = PL.on,
    t = GAME.taxi,
    at = q => (q && VEHS.includes(q) ? [q, q.x, q.y0, q.z, q.yaw, q.ai, q.hp, q.keep] : null);
  this.reel = {
    L: names.slice(),
    me: [PL.x, PL.y, PL.z, PL.yaw],
    v,
    cars: [at(v), at(t)].filter(Boolean),
    was: { hp: PL.hp, st: PL.st, w: PL.weapon, money: PL.money, tax: t, heat: WANTED.heat },
    sky: {
      h: DAY.h,
      run: DAY.run,
      auto: WX.auto,
      target: WX.target,
      rain: WX.rain,
      sky: WX.sky,
      t: WX.t,
      over: DAY.over,
      wet: GU.uWet.value,
    },
    /* stands in for a mission, so no raid, race or fare begins meanwhile */ job: { title: '' },
  };
  for (const c of this.reel.cars) c[0].keep = true;
  if (typeof FARE !== 'undefined' && FARE.st) cancelFare('');
  GAME.active = this.reel.job;
  return true;
};
CINE.reelStep = function () {
  const R = this.reel;
  if (!R || this.solo) return;
  if (R.c) {
    for (const v of R.c.tmp || []) {
      v.keep = false;
      v.gone = true;
      const i = VEHS.indexOf(v);
      if (i >= 0) VEHS.splice(i, 1);
    }
    for (const a of [...this.all]) a.leave();
    R.c = null;
  }
  const n = R.L.shift();
  if (n && !R.stop) {
    const s = SCN[n];
    this.fade = 1;
    R.c = s.again ? s.again() : {};
    const S = new Film(n, R.c);
    S.show = true;
    this.solo = S;
    return;
  }
  this.reel = null;
  if (GAME.active === R.job) GAME.active = null;
  if (PL.on) exitVehicle(true);
  GAME.taxi = R.was.tax || GAME.taxi;
  for (const [v, x, y, z, yaw, ai, hp, keep] of R.cars) {
    if (!VEHS.includes(v)) VEHS.push(v);
    Object.assign(v, { x, y, z, yaw, y0: y, ai: v === R.v ? 'parked' : ai, hp, keep, vx: 0, vz: 0, v: 0, gone: 0 });
  }
  const [x, y, z, yaw] = R.me;
  PL.x = x;
  PL.z = z;
  placePlayer(x, z, yaw);
  PL.y = y;
  syncPerson();
  if (R.v && VEHS.includes(R.v)) enterVehicle(R.v);
  Object.assign(PL, { hp: R.was.hp, st: R.was.st, weapon: R.was.w, money: R.was.money });
  WANTED.heat = R.was.heat;
  {
    const k = R.sky;
    Object.assign(WX, { auto: k.auto, target: k.target, rain: k.rain, sky: k.sky, t: k.t });
    WX.cover = DAY.over = k.over;
    GU.uWet.value = k.wet;
    DAY.run = k.run;
    setHour(k.h);
  }
  UI.weapon();
  this.fade = 1;
  this.want = 0;
  CAM.snap = true;
};
/* what other files ask before they let the street talk or react: is a scene on? */
Object.defineProperty(SCN, 'on', { get: () => CINE.on });
/* a film that belongs to no mission runs on its own */
CINE.play = function (name, ctx) {
  if (cineOff()) {
    const S = new Film(name, ctx);
    S.w0 = PL.weapon;
    S.ph = 1;
    S.finish(true);
    return S;
  }
  this.solo = new Film(name, ctx);
  return this.solo;
};
CINE.abort = function () {
  const S = this.S || this.solo;
  this.solo = null;
  if (S && !S.ended) S.finish(true);
};
CINE.strike = function () {
  for (const a of [...this.all]) if (!this.S || !this.S.own.includes(a)) a.leave();
};
function* film(name, ctx = {}) {
  const S = new Film(name, ctx);
  if (S.d.black && !cineOff()) CINE.fade = 1;
  if (CINE.fade > 0.9) document.body.classList.add('cine');
  if (cineOff()) {
    S.w0 = PL.weapon;
    S.ph = 1;
    S.finish(true);
    return S;
  }
  CINE.S = S;
  yield dt => S.step(dt);
  return S;
}
/* ---------- the lens ---------- */
CINE.camera = function (dt) {
  const s = this.shot;
  if (!s) return;
  s.t += dt;
  for (const a of this.all) {
    const e = a.eye();
    if (!a.hs || s.n < 3) a.hs = e.slice();
    else for (let i = 0; i < 3; i++) a.hs[i] = damp(a.hs[i], e[i], i === 1 ? 5 : 7, dt);
  }
  if (s.b && s.b.hs === null) s.b.hs = s.b.eye().slice();
  s.n++;
  const r = s.f(s.t, dt),
    t = GU.uTime.value,
    h = s.sway ?? 1;
  let [x, y, z] = r;
  x += (0.007 * Math.sin(t * 1.13) + 0.004 * Math.sin(t * 2.7 + 1)) * h;
  y += (0.006 * Math.sin(t * 1.41 + 2) + 0.003 * Math.sin(t * 3.1)) * h;
  z += (0.007 * Math.cos(t * 0.97) + 0.004 * Math.sin(t * 2.3 + 4)) * h;
  if (!s.car) y = Math.max(y, Math.max(groundAt(x, z, y), SEA_Y) + 0.16);
  CAM.shake = Math.max(0, CAM.shake - dt * 2.6);
  const q = CAM.shake * CAM.shake * 0.12;
  if (q > 0) {
    x += Math.sin(t * 44) * q;
    y += Math.sin(t * 61) * q;
  }
  camera.position.set(x, y, z);
  camera.lookAt(r[3] + 0.003 * Math.sin(t * 1.7) * h, r[4] + 0.003 * Math.sin(t * 1.3 + 1) * h, r[5]);
  const f = s.fov2 ? lerp(s.fov, s.fov2, smooth(0, 1, sat(s.t / s.d))) : s.fov;
  if (Math.abs(camera.fov - f) > 0.01) {
    camera.fov = f;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();
  CAM.fov = f;
  CAM.yaw = Math.atan2(r[3] - x, r[5] - z);
  CAM.p.copy(camera.position);
  if (this.snap) {
    this.snap = 0;
    EYE.t = 0;
    eyeStep(6);
  }
};
/* the lens looks before it shoots: a picture the size of a stamp, whose depth is read back, tells whether a face is really in view, whatever stands in the street today */
CINE.peek = function (P) {
  const R = renderer,
    W = 96,
    H = 54;
  if (this.blind || CHEAP || !R.readRenderTargetPixels) return true;
  let T = this.thumb;
  try {
    if (!T) {
      const o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
      T = this.thumb = {
        a: new THREE.WebGLRenderTarget(W, H, Object.assign({ depthTexture: new THREE.DepthTexture(W, H) }, o)),
        b: new THREE.WebGLRenderTarget(W, H, o),
        px: new Uint8Array(W * H * 4),
        u: { tD: { value: null }, uN: { value: 0.1 }, uF: { value: 1e3 } },
        s: new THREE.Scene(),
        c: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
      };
      const q = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
          uniforms: T.u,
          depthTest: false,
          depthWrite: false,
          toneMapped: false,
          vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
          fragmentShader:
            'precision highp float; varying vec2 vU; uniform highp sampler2D tD; uniform float uN,uF; void main(){ float z=uN*uF/max(uF-clamp(texture2D(tD,vU).x,0.,1.)*(uF-uN),1e-4),k=clamp(z/64.,0.,.9999)*255.; gl_FragColor=vec4(floor(k)/255.,fract(k),0.,1.); }',
        }),
      );
      q.frustumCulled = false;
      T.s.add(q);
    }
    const old = R.getRenderTarget(),
      su = R.shadowMap.needsUpdate;
    R.shadowMap.needsUpdate = false;
    camera.updateMatrixWorld();
    T.u.tD.value = T.a.depthTexture;
    T.u.uN.value = camera.near;
    T.u.uF.value = camera.far;
    R.setRenderTarget(T.a);
    R.clear();
    R.render(scene, camera);
    R.setRenderTarget(T.b);
    R.render(T.s, T.c);
    R.readRenderTargetPixels(T.b, 0, 0, W, H, T.px);
    R.setRenderTarget(old);
    R.shadowMap.needsUpdate = su;
  } catch (e) {
    console.warn('peek', e.message);
    this.blind = true;
    return true;
  }
  return P.every(p => {
    _v1.set(p[0], p[1], p[2]).applyMatrix4(camera.matrixWorldInverse);
    const z = -_v1.z;
    if (z < 0.15) return false;
    const r = clamp(((0.05 / z) * camera.projectionMatrix.elements[5] * H) / 2, 0.7, 4);
    _v1.applyMatrix4(camera.projectionMatrix);
    const x = (_v1.x * 0.5 + 0.5) * W,
      y = (_v1.y * 0.5 + 0.5) * H;
    if (x < 1 || y < 1 || x > W - 2 || y > H - 2) return true;
    let n = 0;
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) {
        const k = (clamp(Math.floor(y + j * r), 0, H - 1) * W + clamp(Math.floor(x + i * r), 0, W - 1)) * 4;
        if (((T.px[k] + T.px[k + 1] / 255) / 255) * 64 > z - 0.26) n++;
      }
    return n > 4;
  });
};
/* last touches before the picture is drawn: is anything in the way, fade, focus, a soft light on the face that speaks */
CINE.develop = function () {
  {
    const s = this.on && this.shot;
    if (s && !s.seen && s.n > 0 && this.fade < 0.98) {
      s.seen = true;
      const L = s.list,
        m = L && s.face ? L.length : 0;
      for (let i = 0; i < m; i++) {
        if (i) {
          const n = s.n;
          s.use(i);
          this.camera(0);
          s.n = n;
        }
        if (this.peek(s.face())) {
          if (i) this.log.push([this.S ? this.S.name : '', 'moved ' + s.name + ' ' + i, 0]);
          break;
        }
        if (i === m - 1 && m > 1) {
          s.use(0);
          this.camera(0);
          this.log.push([this.S ? this.S.name : '', 'COVERED ' + s.name, 0]);
        }
      }
    }
  }
  const u = finalPass.uniforms.uFade;
  if (this.fade > 0.002 || this.faded) {
    u.value = Math.max(GAME.fade || ATTRACT.on ? u.value : 0, this.fade);
    this.faded = this.fade > 0.002;
  }
  const D = this.dof;
  if (D) {
    const s = this.on && this.shot,
      e = s && s.k > 0 && s.foc && s.foc();
    D.enabled = !!e;
    if (e) {
      const z = Math.hypot(e[0] - camera.position.x, e[1] - camera.position.y, e[2] - camera.position.z);
      D.z = s.n < 3 ? z : damp(D.z, z, 7, 1 / 60);
      D.u.uZ.value = Math.max(0.4, D.z);
      D.u.uK.value = s.k * 1.25;
    }
  }
  if (this.on && this.shot) {
    const n = TODCUR.sunI < 1.2 ? 2.1 : 1.35;
    GU.uFillC.value.multiplyScalar(n);
  }
};
CINE.light = function () {
  /* the headlamp of the car you drive is free during a film: it becomes the lamp beside the camera */ if (!headSpot || !headSpot.visible)
    return false;
  const s = this.shot;
  if (s && s.lamp) {
    const [p, q, k = 2] = s.lamp;
    this.lit = true;
    headSpot.position.set(...p);
    headSpot.target.position.set(...q);
    headSpot.angle = 1.0;
    headSpot.color.setRGB(1, 0.84, 0.6);
    headSpot.intensity = (Math.pow(Math.max(0.2, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])), 1.55) * k) / Math.max(0.6, TODCUR.exp);
    return true;
  }
  const a = s && (s.a || (s.foc && this.S && this.S.focus));
  if (!a || !a.eyeS) return false;
  this.lit = true;
  const e = a.eyeS(),
    c = camera.position;
  _v1.set(e[0] - c.x, 0, e[2] - c.z);
  const d = _v1.length() || 1,
    sd = s.pick ? s.pick[2] : 1;
  headSpot.position.set(c.x + (_v1.z / d) * -0.9 * sd, c.y + 0.75, c.z + (_v1.x / d) * 0.9 * sd);
  headSpot.target.position.set(e[0], e[1] - 0.12, e[2]);
  headSpot.angle = 0.3;
  headSpot.color.setRGB(1, 0.84, 0.66);
  const day = sat(TODCUR.sunI / 3.4);
  headSpot.intensity = Math.pow(Math.max(1, d), 1.55) * lerp(1.5, 0.8, day) * (1 / Math.max(0.6, TODCUR.exp));
  return true;
};
/* ---------- shallow focus: one gather over 26 taps, nothing sharp ever bleeds ---------- */
class FocusPass {
  constructor(w, h) {
    this.enabled = false;
    this.needsSwap = true;
    this.clear = false;
    this.renderToScreen = false;
    this.z = 2;
    this.sc = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.u = {
      tC: { value: null },
      tD: { value: null },
      uN: { value: 0.1 },
      uF: { value: 1000 },
      uZ: { value: 2 },
      uK: { value: 1 },
      uM: { value: new THREE.Vector2((0.0155 * h) / w, 0.0155) },
    };
    this.m = new THREE.ShaderMaterial({
      uniforms: this.u,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `precision highp float; varying vec2 vU; uniform sampler2D tC; uniform highp sampler2D tD; uniform vec2 uM; uniform float uN,uF,uZ,uK; float lz(vec2 u){ return uN*uF/max(uF-clamp(texture2D(tD,u).x,0.,1.)*(uF-uN),1e-4); } float coc(float z){ return clamp((z-uZ)/max(z,1e-3)*uK,-1.,1.); }
void main(){ vec3 c=min(max(texture2D(tC,vU).rgb,vec3(0.)),vec3(3e4)); float z=lz(vU),k=abs(coc(z)),w=1.; vec3 s=c; float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832; for(int i=0;i<26;i++){ float q=sqrt((float(i)+.5)/26.),a=float(i)*2.39996+n; vec2 u=vU+vec2(cos(a),sin(a))*q*uM; float zi=lz(u),ki=abs(coc(zi)); float R=zi>z-.05?min(ki,k):ki; float t=smoothstep(q-.10,q+.05,R); s+=min(max(texture2D(tC,u).rgb,vec3(0.)),vec3(9.))*t; w+=t; } gl_FragColor=vec4(s/w,1.); }`,
    });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m);
    this.q.frustumCulled = false;
    this.sc.add(this.q);
  }
  render(r, wb, rb) {
    this.u.tC.value = rb.texture;
    this.u.tD.value = rb.depthTexture;
    this.u.uN.value = camera.near;
    this.u.uF.value = camera.far;
    const ac = r.autoClear,
      su = r.shadowMap.needsUpdate;
    r.autoClear = false;
    r.shadowMap.needsUpdate = false;
    r.setRenderTarget(wb);
    r.render(this.sc, this.cam);
    r.autoClear = ac;
    r.shadowMap.needsUpdate = su;
  }
  setSize() {}
  dispose() {
    this.m.dispose();
    this.q.geometry.dispose();
  }
}
/* vehicles on a film's leash, and Arjun's own when he is at the wheel */
CINE.steer = function (v, dt) {
  const c = v.cine,
    P = c.pts;
  while (c.i < P.length - 1 && hyp(P[c.i][0] - v.x, P[c.i][1] - v.z) < 3.4 + Math.abs(v.v) * 0.35) c.i++;
  const q = P[c.i],
    d = hyp(q[0] - v.x, q[1] - v.z),
    last = c.i === P.length - 1;
  if (last && d < (c.stop ? 1.4 + Math.abs(v.v) * 0.28 : 4)) c.done = true;
  return [q[0], q[1], c.done && c.stop ? 0 : last && c.stop ? Math.min(c.top, 1.6 + d * 0.75) : c.top];
};
function filmDrive(v, dt) {
  const [x, z, top] = CINE.steer(v, dt);
  if (top < 0.1) {
    v.vx *= Math.exp(-6 * dt);
    v.vz *= Math.exp(-6 * dt);
    v.v *= Math.exp(-6 * dt);
    v.brake = 1;
    settle(v, dt);
    bodyMotion(v, 0, 0, dt);
    return;
  }
  pathDrive(v, dt, x, z, top, false);
}
/* ---------- plugging in: the wrappers go on last, over whatever the other files made of these functions ---------- */
HOOK.load.push(() => {
  {
    const f = baseClip;
    baseClip = c => {
      const n = c.cine && c.cine.clip(c);
      return (n && CLP(n)) || f(c);
    };
  }
  {
    const f = animate;
    animate = function (c, dt) {
      f(c, dt);
      if (c.cine) c.cine.live(dt, c);
    };
  }
  {
    const f = procPre;
    procPre = function (c) {
      f(c);
      if (c.cine) c.cine.pre(c);
      else if (SUBS.cur && SUBS.cur.id === 'raghu' && (c === PL.person || (PL.on && c === PL.on.hd)))
        adj(22, 1, 0, 0, 0.15 * SUBS.mouth(SUBS.cur.syl, SUBS.cur.t));
    };
  }
  {
    const f = procPost;
    procPost = function (c) {
      f(c);
      if (c.cine) c.cine.post(c);
    };
  }
  /* nobody walks through the lens, and Arjun stays out of scenes he is not in */ {
    const f = drawPerson;
    drawPerson = function (c, l) {
      if (CINE.on) {
        if (c === PL.person && CINE.hide) return;
        if (!c.cine && camera.position.y < 4 && hyp(c.x - camera.position.x, c.z - camera.position.z) < 1.1) return;
      }
      f(c, l);
    };
  }
  {
    const f = drawDriver;
    drawDriver = function (v, q) {
      if (v === PL.on && v.hd) {
        const a = PL.person.cine;
        v.hd.cine = a || null;
      } else if (v.hd && v.hd.cine && v !== PL.on) v.hd.cine = null;
      const d = (CINE.on && typeof seatOf === 'function' && SINK[v.type]) || 0,
        S = d && seatOf(v);
      if (d) {
        S[1] -= d;
        S[4] += d;
        S[8] += d;
      }
      f(v, q);
      if (d) {
        S[1] += d;
        S[4] -= d;
        S[8] -= d;
      }
    };
  }
  {
    const f = updateCamera;
    updateCamera = function (dt) {
      if (CINE.on && CINE.shot) {
        MOUSE.dx = MOUSE.dy = 0;
        CINE.camera(dt);
      } else f(dt);
    };
  }
  {
    const f = playerFoot;
    playerFoot = function (dt) {
      if (CINE.on) {
        const a = PL.person.cine;
        if (a) a.step(dt);
        else {
          PL.vx = PL.vz = PL.sp = 0;
          PL.person.sp = 0;
        }
      } else f(dt);
    };
  }
  {
    const f = playerDrive;
    playerDrive = function (dt) {
      if (CINE.on) {
        const v = PL.on;
        IN.steer = 0;
        IN.thr = 0;
        IN.hb = false;
        IN.brk = Math.abs(v.v) > 0.3 ? 1 : 0;
        if (v.cine && !(v.cine.done && v.cine.stop)) {
          const [x, z, top] = CINE.steer(v, dt),
            da = wrapA(Math.atan2(x - v.x, z - v.z) - v.yaw),
            sp = Math.abs(v.v),
            lim = lerp(top, 5, sat((Math.abs(da) - 0.12) / 0.9));
          IN.steer = clamp(da * 2, -1, 1);
          IN.thr = sp < lim ? 0.7 : 0;
          IN.brk = sp > lim + 1 ? 0.7 : 0;
        }
        if (Math.abs(v.v) < 0.35 && !IN.thr) {
          v.vx = v.vz = v.v = 0;
          IN.brk = 0;
        }
      }
      f(dt);
    };
  }
  {
    const f = dynAI;
    dynAI = function (v, dt) {
      if (v.cine) filmDrive(v, dt);
      else f(v, dt);
    };
  }
  {
    const f = onKey;
    onKey = function (c) {
      if (CINE.S && !GAME.paused && c !== 'Escape' && c !== 'KeyP') return;
      f(c);
    };
  }
  {
    const f = attack;
    attack = function () {
      if (!CINE.S) f();
    };
  }
  {
    const f = hurtPlayer;
    hurtPlayer = function (...a) {
      if (!CINE.S) f(...a);
    };
  }
  {
    const f = updateMarkers;
    updateMarkers = function () {
      if (CINE.on) {
        for (const m of MARK.pool) m.visible = false;
        if (typeof JOBS !== 'undefined' && JOBS.beam) JOBS.beam.visible = false;
      } else f();
    };
  }
  {
    const f = updateWar;
    updateWar = function (dt) {
      if (!CINE.S) f(dt);
    };
  }
  {
    const f = updatePolice;
    updatePolice = function (dt) {
      if (!CINE.S) f(dt);
    };
  }
  {
    const f = headStep;
    headStep = function () {
      if (CINE.on && CINE.light()) return;
      if (headSpot && CINE.lit) {
        CINE.lit = false;
        headSpot.angle = 0.52;
        headSpot.color.set(0xffe6c2);
      }
      f();
    };
  }
  {
    const f = buildComposer;
    buildComposer = function (w, h) {
      f(w, h);
      if (CINE.dof) CINE.dof.dispose();
      CINE.dof = null;
      if (Q.ao) {
        CINE.dof = new FocusPass(w, h);
        composer.insertPass(CINE.dof, composer.passes.indexOf(bloomPass));
      }
    };
  }
  {
    const f = renderFrame;
    renderFrame = function (x, z) {
      CINE.develop();
      f(x, z);
    };
  }
  {
    const f = failMission;
    failMission = function (w) {
      CINE.abort();
      CINE.strike();
      f(w);
    };
  }
  addEventListener('keydown', e => {
    if (e.code === 'Enter' && CINE.S) {
      KEY.Enter = true;
      e.preventDefault();
    }
  });
  addEventListener('keyup', e => {
    if (e.code === 'Enter') KEY.Enter = false;
  });
});
HOOK.sim.push(dt => {
  const R = CINE.reel;
  /* another job or 'home' was picked in the pause menu: the chapter stops there */ if (
    R &&
    !R.stop &&
    (GAME.fade || JOBS.go !== undefined)
  ) {
    R.stop = true;
    if (CINE.solo) CINE.solo.finish(true);
    CINE.solo = null;
  }
  const S = CINE.solo;
  if (R && !S) CINE.reelStep();
  if (S) {
    if (S.step(dt)) CINE.solo = null;
  } else if (CINE.S && !GAME.co) CINE.abort();
});
/* every frame: the fade, the skip ring, and the things in people's hands */
HOOK.draw.push(dt => {
  if (CINE.fade !== CINE.want)
    CINE.fade = CINE.fade < CINE.want ? Math.min(CINE.want, CINE.fade + dt * CINE.rate) : Math.max(CINE.want, CINE.fade - dt * CINE.rate);
  CINE.asked(dt);
  const S = CINE.S;
  if (S && S.ph === 1 && !CINE.ask) {
    const h = KEY.Space || KEY.Enter || (PAD.on && PAD.b[0] > 0.5);
    if (h || KEY.KeyE || MOUSE.l) CINE.tipT = 2.5;
    CINE.hold = h ? Math.min(1, CINE.hold + dt / 0.85) : Math.max(0, CINE.hold - dt * 3);
  } else CINE.hold = 0;
  CARD.ring(CINE.hold, dt);
  if (S) for (const o of S.things) if (!o.off) CINE.show(o.k, o.x, o.y, o.z, o.q, o.s);
  if (CINE.on && ITEMS.ring) ITEMS.ring.visible = false;
  CINE.n++;
});
{
  /* the counters start again before anybody is drawn */ const f = pplBegin;
  pplBegin = function () {
    for (const k in CINE.meshes) {
      const m = CINE.meshes[k];
      if (m) {
        m.count = 0;
        m.visible = false;
      }
    }
    f();
  };
}
