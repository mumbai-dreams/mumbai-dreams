/* ============================================================
   18i  ACT TWO, SECOND HALF, AND ACT THREE: three wheels and a tomato tempo, a wedding, a race against the local,
        a roof at night, and the bridge in the storm
   ============================================================ */
/* somebody who stands, kneels or crouches on a vehicle while it drives. x left, y up, z ahead in its frame */
const bedBrain = (p, dt) => {
  const a = p.cine,
    s = a && a.bed;
  if (!s) return;
  const v = s.v;
  if (v.gone || !VEHS.includes(v)) {
    a.leave();
    return;
  }
  if (CINE.S !== null || dt) a.t += dt;
  _e1.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ');
  p.rootQ.setFromEuler(_e1);
  _v1.set(s.x, s.y, s.z).applyQuaternion(p.rootQ);
  p.x = v.x + _v1.x;
  p.y = v.y + _v1.y;
  p.z = v.z + _v1.z;
  p.yaw = v.yaw + s.yaw;
  p.sp = 0;
  p.st = 'idle';
  p.rootQ.multiply(_bQ.setFromAxisAngle(YAX, s.yaw));
};
Actor.prototype.stow = function (v, x, y, z, yaw = 0, anim) {
  this.unseat();
  this.path = null;
  this.v = 0;
  this.bed = { v, x, y, z, yaw };
  this.anim = anim || null;
  this.hs = null;
  this.hn = -9;
  const p = this.p;
  p.brain = bedBrain;
  p.hold = p.keep = true;
  bedBrain(p, 0);
  return this;
};
Actor.prototype.off = function (x, z, yaw) {
  if (this.bed) {
    this.bed = null;
    this.p.brain = CINE.on ? actBrain : idleBrain;
  }
  this.anim = null;
  return this.put(x, z, yaw);
};
/* a place in the lane that runs in a wanted direction */
const laneSpot = (x, z, yaw, r = 60) => {
  const q = nearestEdge(x, z, r, e => e.cls < 5 && e.len > 12) || nearestEdge(x, z, 400, e => e.cls < 5),
    o = edgeAt(q.e, q.s, {}),
    d = !q.e.two || Math.sin(yaw) * o.dx + Math.cos(yaw) * o.dz >= 0 ? 1 : -1,
    a = laneAt(q.e, d, d > 0 ? q.s : q.e.len - q.s, laneOff(q.e, 0), {});
  return { x: a.x, z: a.z, yaw: Math.atan2(a.dx, a.dz), e: q.e };
};
/* a vehicle of the story: nobody else's, nobody takes it */
const prop_ = (type, s, o) => {
    const v = newVeh(type, s.x, s.z, s.yaw, Object.assign({ ai: 'parked', keep: true, noEnter: true, lights: 1 }, o));
    v.y0 = v.y = Math.max(0, groundAt(s.x, s.z, 0.5));
    v.mine = v.job = v.prop = 1;
    VEHS.push(v);
    return v;
  },
  unprop = v => {
    if (!v) return;
    v.keep = false;
    v.gone = true;
    const i = VEHS.indexOf(v);
    if (i >= 0 && v !== PL.on) VEHS.splice(i, 1);
  };
TIDYUP.push(() => {
  LOOSE.length = 0;
  MIS.onCrate = null;
  GUST.on = 0;
  if (MIS.c9) clear9(MIS.c9);
  if (MIS.junk12) MIS.junk12();
  STORM.off();
  if (DEKO.booth) showBooth(false);
  if (DEKO.lease) DEKO.lease.visible = false;
  DEKO.setDoor(0);
  DEKO.setGate(0);
});
/* put a made thing or a sheet where a scene wants it, for as long as the scene lasts */
Film.prototype.piece = function (m, x, y, z, yaw = 0, rx = 0, rz = 0) {
  m.position.set(x, y, z);
  m.rotation.set(rx, yaw, rz, 'YXZ');
  m.visible = true;
  m.updateMatrixWorld();
  this.undo.push(() => {
    m.visible = false;
  });
  return m;
};

/* ---------- things that fly, bounce, roll and come to rest: crates off a tempo, tomatoes out of a crate ---------- */
const LOOSE = [],
  loose = (k, x, y, z, o) => {
    const q = Object.assign(
      { k, x, y, z, vx: 0, vy: 0, vz: 0, q: new THREE.Quaternion(), wx: 0, wy: 0, wz: 0, t: 0, life: 22, r: 0.13, n: 0 },
      o,
    );
    LOOSE.push(q);
    if (LOOSE.length > 34) LOOSE.shift();
    return q;
  };
function looseStep(dt) {
  const v = PL.on;
  for (let i = LOOSE.length - 1; i >= 0; i--) {
    const c = LOOSE[i];
    c.t += dt;
    if (c.t > c.life) {
      LOOSE.splice(i, 1);
      continue;
    }
    if (!c.rest) {
      c.vy -= 9.8 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z += c.vz * dt;
      const g = Math.max(groundAt(c.x, c.z, c.y + 0.5), SEA_Y - 1) + c.r;
      if (c.y < g) {
        c.y = g;
        if (c.vy < -1.3) {
          c.vy *= -0.36;
          c.n++;
          c.wx *= 0.7;
          c.wz *= 0.7;
          if (c.hurts && c.n < 3) SND.thud(0.5 * sat(1 - hyp(c.x - PL.x, c.z - PL.z) / 45));
        } else {
          c.vy = 0;
          c.flat = 1;
        }
        const f = Math.exp(-(c.ball ? 1.1 : 2.8) * dt);
        c.vx *= f;
        c.vz *= f;
        if (c.flat && hyp(c.vx, c.vz) < 0.12) c.rest = 1;
      }
      if (c.flat && !c.ball) {
        _v1.set(0, 0, 1).applyQuaternion(c.q);
        _bQ.setFromAxisAngle(YAX, Math.atan2(_v1.x, _v1.z));
        c.q.slerp(_bQ, 1 - Math.exp(-9 * dt));
      } else {
        const w = Math.hypot(c.wx, c.wy, c.wz);
        if (w > 0.01) {
          _v1.set(c.wx / w, c.wy / w, c.wz / w);
          c.q.premultiply(_bQ.setFromAxisAngle(_v1, w * dt));
        }
      }
    }
    if (c.hurts && v && c.t > 0.12) {
      const [lx, lz] = inFrame(v, c.x, c.z);
      if (Math.abs(lx) < v.S.hw + 0.24 && Math.abs(lz) < v.S.hl + 0.28 && c.y < v.y0 + v.S.h) {
        LOOSE.splice(i, 1);
        crateHit(c, v);
      }
    }
  }
}
function crateHit(c, v) {
  MIS.hits = (MIS.hits || 0) + 1;
  const k = Math.abs(v.v) > 4 ? 0.58 : 0.8;
  v.vx *= k;
  v.vz *= k;
  v.v *= k;
  v.hp = Math.max(8, v.hp - 5);
  CAM.shake = Math.max(CAM.shake, 0.55);
  SFX('crate');
  burst('hit', c.x, c.y + 0.3, c.z, 5);
  for (let i = 0; i < 7; i++)
    loose('tom', c.x, Math.max(c.y, 0.5), c.z, {
      vx: v.vx * 0.7 + (rng() - 0.5) * 5,
      vz: v.vz * 0.7 + (rng() - 0.5) * 5,
      vy: 2 + rng() * 2.6,
      r: 0.036,
      ball: 1,
      life: 9,
      wx: rng() * 20 - 10,
      wz: rng() * 20 - 10,
    });
  if (MIS.onCrate) MIS.onCrate(c);
}
HOOK.sim.push(looseStep);
HOOK.draw.push(() => {
  for (const c of LOOSE) CINE.show(c.k, c.x, c.y, c.z, c.q);
});

HOOK.load.push(() => {
  const pl = K.plain,
    mt = K.metal,
    ps = K.plastic ?? pl;
  Object.assign(CINE.prop, {
    /* a slatted crate of tomatoes; the origin is its middle, so that it can tumble */
    veg: {
      pose: 'lift',
      two: 1,
      up: 1,
      g(g) {
        g.mat(ps, 0x2f6fb5, 0.45);
        g.box(-0.24, -0.13, -0.17, 0.24, -0.11, 0.17);
        for (const s of [-1, 1]) {
          for (const y of [-0.09, -0.01, 0.07]) {
            g.box(-0.24, y, s * 0.17 - 0.008, 0.24, y + 0.055, s * 0.17 + 0.008);
            g.box(s * 0.24 - 0.008, y, -0.17, s * 0.24 + 0.008, y + 0.055, 0.17);
          }
          for (const z of [-0.165, 0.165]) g.box(s * 0.232 - 0.014, -0.13, z - 0.014, s * 0.232 + 0.014, 0.128, z + 0.014);
        }
        const Q = RNG(31);
        for (let i = 0; i < 20; i++) {
          const x = -0.185 + (i % 5) * 0.092 + Q.r(-0.01, 0.01),
            z = -0.12 + ((i / 5) | 0) * 0.08 + Q.r(-0.01, 0.01),
            y = 0.065 + Q.r(0, 0.035);
          g.mat(pl, [0xc8321e, 0xd2421f, 0xb82a1c, 0xd8602a][Q.i(0, 3)], 0.28);
          g.ball(x, y, z, 0.045, 0.04, 9, 6, undefined, -1);
          g.mat(pl, 0x3f7a2c, 0.7);
          g.disc(x, y + 0.041, z, 0.012, 5);
        }
      },
    },
    tom: {
      up: 1,
      g(g) {
        g.mat(pl, 0xc8321e, 0.25);
        g.ball(0, 0, 0, 0.04, 0.036, 10, 7, undefined, -1);
        g.mat(pl, 0x3f7a2c, 0.7);
        g.disc(0, 0.037, 0, 0.013, 5);
      },
    },
    /* Meera's bag, hanging from the fist by its strap */
    bag: {
      pose: 'low',
      hang: 1,
      g(g) {
        g.mat(K.canvas ?? pl, 0x6a4326, 0.8);
        g.rbox ? g.rbox(-0.17, -0.62, -0.055, 0.17, -0.36, 0.055, 0.02) : g.box(-0.17, -0.62, -0.055, 0.17, -0.36, 0.055);
        g.mat(pl, 0x4a2d18, 0.7);
        g.box(-0.172, -0.47, 0.056, 0.172, -0.36, 0.066);
        g.box(-0.02, -0.5, 0.06, 0.02, -0.44, 0.072);
        g.tube(
          [
            [-0.165, -0.38, 0],
            [-0.1, -0.16, 0],
            [0, 0.005, 0],
            [0.1, -0.16, 0],
            [0.165, -0.38, 0],
          ],
          0.011,
          5,
        );
        g.mat(K.brass ?? mt, 0xc9a24a, 0.3, 0.8);
        g.box(-0.012, -0.492, 0.07, 0.012, -0.468, 0.076);
      },
    },
    /* thirty-one years of a desk in one cardboard box */
    carton: {
      pose: 'tray',
      two: 1,
      up: 1,
      g(g) {
        g.mat(pl, 0xb08a58, 0.9);
        g.box(-0.19, -0.13, -0.14, 0.19, -0.118, 0.14);
        for (const s of [-1, 1]) {
          g.box(-0.19, -0.13, s * 0.14 - 0.004, 0.19, 0.1, s * 0.14 + 0.004);
          g.box(s * 0.19 - 0.004, -0.13, -0.14, s * 0.19 + 0.004, 0.1, 0.14);
        }
        g.mat(pl, 0xe9e2cf, 0.5);
        g.lathe(
          -0.1,
          0.03,
          [
            [0.034, -0.02],
            [0.036, 0.13],
            [0.031, 0.13],
            [0.03, 0],
          ],
          14,
        );
        g.mat(pl, 0xa8553a, 0.8);
        g.lathe(
          0.08,
          -0.02,
          [
            [0.035, -0.02],
            [0.047, 0.09],
            [0.04, 0.09],
            [0.001, 0.085],
          ],
          12,
        );
        g.mat(pl, 0x3f8a3a, 0.7);
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU;
          g.tube(
            [
              [0.08, 0.08, -0.02],
              [0.08 + Math.sin(a) * 0.035, 0.16, -0.02 + Math.cos(a) * 0.035],
              [0.08 + Math.sin(a) * 0.085, 0.19 - (i % 3) * 0.02, -0.02 + Math.cos(a) * 0.085],
            ],
            0.007,
            4,
            0.003,
          );
        }
        g.mat(pl, 0xefe6cc, 0.9);
        for (let i = 0; i < 4; i++) g.box(-0.03 + i * 0.012, -0.02, -0.12, -0.021 + i * 0.012, 0.15 - i * 0.02, 0.08);
      },
    },
    bundle: {
      pose: 'tray',
      two: 1,
      up: 1,
      g(g) {
        const Q = RNG(3);
        g.mat(pl, 0xe6dec8, 0.9);
        for (let i = 0; i < 9; i++)
          g.box(
            -0.19 + Q.r(-0.004, 0.004),
            -0.09 + i * 0.02,
            -0.14 + Q.r(-0.004, 0.004),
            0.19 + Q.r(-0.004, 0.004),
            -0.072 + i * 0.02,
            0.14 + Q.r(-0.004, 0.004),
          );
        g.mat(pl, 0x9a7a4a, 0.9);
        for (const [a, b] of [
          [1, 0],
          [0, 1],
        ])
          g.tube(
            [
              [-0.193 * a, -0.094, -0.143 * b],
              [-0.193 * a, 0.094, -0.143 * b],
              [0.193 * a, 0.094, 0.143 * b],
              [0.193 * a, -0.094, 0.143 * b],
              [-0.193 * a, -0.094, -0.143 * b],
            ],
            0.0035,
            4,
          );
      },
    },
  });
  Object.assign(CINE.pose, {
    /* something heavy over the head, in both hands; thrown when o.go is reached */
    lift: {
      both: 1,
      pre: c => {
        CINE.fing(c, 'R', 'grip', 0.5);
        CINE.fing(c, 'L', 'grip', 0.5);
      },
      post: (c, k, q, a) => {
        const h = a.lift ?? 1,
          y = lerp(1.02, 1.8, h),
          z = lerp(0.36, 0.1, h);
        reach(c, 'R', -0.24, y, z, -1, -0.4, -0.2, 1);
        reach(c, 'L', 0.24, y, z, 1, -0.4, -0.2, 1);
      },
    },
    throw_: {
      d: 0.7,
      in: 0.06,
      out: 0.3,
      pre: (c, k) => bendF(0.22 * k),
      post: (c, k) => {
        reach(c, 'R', -0.2, 1.42, 0.58, -0.9, -0.6, -0.2, k);
        reach(c, 'L', 0.2, 1.42, 0.58, 0.9, -0.6, -0.2, k);
      },
    },
    /* a rope or a strap that somebody else will not let go of */
    tug: {
      d: 1e3,
      in: 0.3,
      pre: (c, k, q) => {
        CINE.fing(c, 'R', 'grip', k);
        CINE.fing(c, 'L', 'grip', k);
        adj(0, 1, 0, 0, (-0.1 + 0.05 * Math.sin(q.t * 5)) * k);
      },
      post: (c, k, q, a) => {
        const e = q.at ? a.bagPt(c, q.at) : [0, 1.2, 0.5];
        reach(c, 'R', e[0] - 0.03, e[1], e[2], -0.8, -1, 0, k);
        reach(c, 'L', e[0] + 0.06, e[1] - 0.1, e[2] - 0.05, 0.8, -1, 0, k);
      },
    },
  });
  /* one more noise or two */ {
    const f = SFX;
    SFX = function (k) {
      if (!['steps', 'crate', 'press', 'gen', 'wind', 'band'].includes(k)) return f(k);
      const C = AUD.on();
      if (!C) return;
      const t = C.currentTime + 0.01,
        B = AUD.bus,
        hiss = (fr, q, g, a, d, at) => {
          const s = C.createBufferSource(),
            b = C.createBiquadFilter(),
            e = C.createGain();
          s.buffer = AUD.nz;
          s.loop = true;
          b.type = 'bandpass';
          b.frequency.value = fr;
          b.Q.value = q;
          e.gain.setValueAtTime(0, at);
          e.gain.linearRampToValueAtTime(g, at + a);
          e.gain.exponentialRampToValueAtTime(0.0005, at + a + d);
          s.connect(b);
          b.connect(e);
          e.connect(B);
          s.start(at);
          s.stop(at + a + d + 0.05);
        };
      if (k === 'steps')
        for (let i = 0; i < 7; i++) {
          hiss(240 + 60 * (i % 2), 1.1, 0.34, 0.004, 0.07, t + i * 0.17);
          hiss(1500, 0.8, 0.05, 0.004, 0.04, t + i * 0.17 + 0.02);
        }
      else if (k === 'crate') {
        hiss(700, 0.8, 0.5, 0.002, 0.12, t);
        hiss(300, 1, 0.5, 0.002, 0.16, t + 0.02);
        for (let i = 0; i < 5; i++) hiss(500 + 200 * i, 2, 0.16, 0.002, 0.06, t + 0.1 + i * 0.07);
      } else if (k === 'press')
        for (let i = 0; i < 3; i++) {
          hiss(180, 2, 0.5, 0.01, 0.12, t + i * 0.9);
          hiss(950, 3, 0.16, 0.01, 0.1, t + i * 0.9 + 0.22);
          hiss(260, 2, 0.34, 0.01, 0.14, t + i * 0.9 + 0.48);
        }
      else if (k === 'gen')
        for (let i = 0; i < 16; i++)
          AUD.note('sawtooth', 52 + Math.min(i, 9) * 2.4, t + 0.12 * i * (1 - 0.02 * Math.min(i, 9)), 0.006, 0.16, 0.07, 420, B);
      else if (k === 'wind') {
        hiss(420, 1.2, 0.2, 1.2, 1.6, t);
        hiss(900, 2, 0.06, 1.5, 1.2, t + 0.4);
      }
    };
  }
});
/* where the strap between two people is, as one of them sees it */
Actor.prototype.bagPt = function (c, T) {
  const p = T instanceof Actor ? [T.x, T.b.y + 0.5, T.z] : T,
    q = [-RQ[0], -RQ[1], -RQ[2], RQ[3]],
    o = [0, 0, 0];
  qv(o, 0, q, 0, p[0] - RP[0], p[1] - RP[1], p[2] - RP[2]);
  const l = Math.hypot(...o) || 1,
    k = Math.min(0.52, (l / RS) * 0.5),
    low = this.anim === 'crouch' ? 0.5 : 0;
  return [(o[0] / l) * k * 0.6, clamp(1.28 - low + (o[1] / l) * 0.35, 0.9 - low, 1.65 - low), Math.max(low ? 0.42 : 0.3, (o[2] / l) * k)];
};

/* ============================================================ 8  METER DOWN ============================================================
   On the wide roads it is dodging crates; on the Causeway and in the lanes behind it, it is getting close enough to take hold of the strap */
const VEGWAY = [
    [-250, 640, 40],
    [207, 916, 34],
    [495, 985, 28],
    [470, 1340, 30],
    [645, 1446, 24],
    [545, 1642, 30],
    [425, 1782, 26],
    [300, 1905, 20],
    [338, 1959, 13],
    [370, 1996, 12],
    [345, 2015, 11],
    [395, 2050, 12],
    [425, 2003, 12],
    [448, 2020, 12],
    [500, 1974, 13],
    [562, 1915, 13],
    [582, 1862, 13],
    [687, 1887, 13],
    [625, 1970, 14],
    [598, 2003, 12],
  ],
  LANES8 = 5;
const vegMind = (v, dt) => {
  const w = v.path[v.pi];
  if (!w) {
    v.fin = true;
    pathDrive(v, dt, v.x + Math.sin(v.yaw) * 9, v.z + Math.cos(v.yaw) * 9, 0, true);
    return;
  }
  if (hyp(w[0] - v.x, w[1] - v.z) < w[2]) {
    v.pi++;
    v.route = null;
    return;
  }
  if (v.rT < 0) v.rT = 1;
  v.rT = (v.rT || 0) + dt * 0.6;
  const d = hyp(PL.x - v.x, PL.z - v.z);
  followRoute(v, dt, w[0], w[1], v.pi >= LANES8 ? (d > 90 ? 5.5 : d > 40 ? 8 : 9.6) : d > 130 ? 7.5 : d > 60 ? 10.8 : 13);
};
/* the two of them on the road: at the start, or at the last checkpoint */
function road8(c, a, b, i) {
  const w = PL.on;
  if (w) {
    exitVehicle(true);
    if (w === GAME.taxi) w.ai = 'mine';
  }
  c.auto = prop_('auto', a, { noEnter: false, ai: 'parked' });
  enterVehicle(c.auto);
  CAM.off = 0;
  const v = (c.v = prop_('tempo', b, { ai: 'rocky', driver: srgb('#6a5a42'), hp: 100 }));
  v.path = VEGWAY;
  v.pi = i;
  v.mind = vegMind;
  const t = (c.tig = standIn('tiger', b.x, b.z, 0));
  t.stow(v, 0, 0.73, -0.42, PI, 'idle2');
  t.hold('L', 'bag');
  const s = 6;
  for (const [q, y] of [
    [c.auto, a.yaw],
    [v, b.yaw],
  ]) {
    q.v = s;
    q.vx = Math.sin(y) * s;
    q.vz = Math.cos(y) * s;
  }
}
const jetty8 = () => {
  const J = LINKJ,
    F = spotAt(J.x, J.z, J.yaw),
    y = J.yaw - PI / 2;
  /* the first street behind the foot of the bridge; between it and the jetty lies the promenade */ return {
    F,
    y,
    a: laneSpot(-612, 950, y, 30),
    b: laneSpot(-583, 915, y, 30),
  };
};
SCN.m8_open = {
  /* the jetty again, a breath later: the boy with the bag has reached the tempo */
  place(S, c) {
    const { F, y } = jetty8();
    S.F = F;
    S.sky({ h: 21.5, rain: 0, cover: 0.35 });
    if (PL.on) {
      const v = PL.on;
      exitVehicle(true);
      S.park(v, ...F(19, -13.6), y);
    }
    const q = F(1.2, -9);
    if (hyp(PL.x - q[0], PL.z - q[1]) > 90) S.go(...q);
    S.set(...F(2, -9), 7);
    S.set(...F(-3, -14.6), 6);
    S.set(...F(8, -14.6), 5);
    const t = (S.tempo = prop_('tempo', { x: 0, z: 0, yaw: 0 }, { driver: srgb('#6a5a42') })),
      a = (S.auto = prop_('auto', { x: 0, z: 0, yaw: 0 }, { lights: 0 }));
    S.park(t, ...F(-4.6, -14.6), y);
    S.park(a, ...F(7.6, -14.4), y);
    S.undo.push(() => {
      unprop(t);
      if (PL.on === a) exitVehicle(true);
      unprop(a);
    });
    const m = S.cast('maushi', ...F(2.2, -7.6), 0),
      e = S.cast('meera', ...F(3.6, -8.4), 0),
      p = S.cast('pinto', ...F(0.7, -8.3), 0),
      r = S.hero(...F(2.3, -9.7), 0),
      g = S.cast('tiger', ...F(3.0, -11.3), 0);
    g.hold('L', 'bag');
    g.walk([F(1.0, -12.6), F(-1.5, -14.3)], { sp: 4.8 });
    g.look = null;
    for (const s of [m, e, p, r]) {
      s.turn(t);
      s.look = g;
    }
    e.g('point', { at: g, d: 1.6 });
    S.prop('crate', ...F(3.4, -5.0), 1);
    S.side = 1;
  },
  *run(S) {
    const { maushi: m, meera: e, pinto: p, raghu: r, tiger: g } = S.A,
      F = S.F,
      t = S.tempo,
      a = S.auto;
    S.other = q => (q === r ? S.with || m : r);
    S.cut(S.wide(atH(F(-8.4, -11.2), 1.3), g, { p2: atH(F(-7.4, -11.0), 1.4), d: 4, fov: 40, see: [g], low: 0.2, name: 'the thief runs' }));
    S.card();
    S.sfx('steps', ['running feet', 'भागते क़दम', 'धावणारी पावलं']);
    yield* S.until(S.there(g), 3);
    g.stow(t, 0, 0.73, -0.42, PI, 'idle2');
    S.sfx('thud');
    g.look = r;
    g.g('cheer', { d: 1.4 });
    yield 0.7;
    S.sfx('start');
    S.drive(t, [F(-22, -13.6), F(-52, -12.6), F(-90, -13)], 10, { stop: false });
    yield 0.9;
    for (const s of [e, p]) s.look = undefined;
    yield* S.say(
      'maushi',
      [
        'That is the tomato tempo for the night market! Arjun, run!',
        'वो तो रात की मंडी वाला टमाटर का टेंपो है! अर्जुन, भाग!',
        'तो तर रात्रीच्या मंडईचा टोमॅटोचा टेंपो! अर्जुन, पळ!',
      ],
      { to: 'raghu', k: 'close', g: 'point', go: { at: t, d: 1.5 } },
    );
    r.look = m.look = undefined;
    r.turn(p);
    p.turn(r);
    S.with = p;
    yield* S.say(
      'raghu',
      [
        'In what? Rani has no petrol. Pinto, I gave you money for petrol.',
        'किसमें? रानी में पेट्रोल नहीं है। पिंटो, पेट्रोल के पैसे तुझे दिए थे।',
        'कशात? राणीत पेट्रोल नाही. पिंटो, पेट्रोलचे पैसे तुला दिले होते.',
      ],
      { to: 'pinto', k: 'over' },
    );
    yield* S.say('pinto', ['... I bought biscuits.', '... मैंने बिस्कुट ले लिए।', '... मी बिस्किटं घेतली.'], { to: 'raghu', k: 'close', gap: 0.5 });
    S.with = m;
    r.turn(m);
    m.turn(r);
    yield* S.say(
      'maushi',
      [
        'Take my nephew’s auto! Three wheels, one brake, and she does not like turning right.',
        'मेरे भतीजे का ऑटो ले जा! तीन पहिए, एक ब्रेक, और दाएँ मुड़ना उसे पसंद नहीं।',
        'माझ्या भाच्याची रिक्षा घेऊन जा! तीन चाकं, एक ब्रेक, आणि उजवीकडे वळायला तिला आवडत नाही.',
      ],
      { to: 'raghu', k: 'close', g: 'jab' },
    );
    enterVehicle(a);
    a.lights = 1;
    r.look = [t.x, 1.4, t.z];
    S.cut(S.car(a, [-0.72, 1.34, 2.35], r, { fov: 27, dof: 0.8, foc: r, low: 0.1, p2: [-0.62, 1.34, 2.1], d: 4, name: 'in the auto' }));
    S.sfx('start', ['the auto coughs and starts', 'ऑटो खाँस कर चालू होता है', 'रिक्षा खोकत सुरू होते']);
    yield 1.5;
    r.look = undefined;
    r.g('meter', { d: 1.2 });
    yield 0.4;
    S.sfx('clink');
    yield* S.say('raghu', ['Meter down.', 'मीटर डाउन।', 'मीटर डाऊन.'], { stay: 1, gap: 0.1 });
    S.drive(a, [F(-14, -13.8), F(-52, -12.8)], 11, { stop: false });
    S.cut(S.wide(atH(F(0.5, -11.4), 0.9), a, { fov: 44, name: 'three wheels' }));
    yield 1.8;
  },
  end(S, c) {
    const { a, b } = jetty8();
    if (PL.on === S.auto) exitVehicle(true);
    unprop(S.tempo);
    unprop(S.auto);
    S.v = null;
    road8(c, a, b, 0);
    S.stay(21.6);
  },
};
const TALK8 = [
  ['raghu', ['Three wheels. Somebody forgot one.', 'तीन पहिए। एक किसी ने लगाया ही नहीं।', 'तीन चाकं. एक कोणीतरी विसरलंय.']],
  ['tiger', ['Taxi-wala! Hungry? Catch!', 'टैक्सीवाले! भूख लगी है? ये ले!', 'टॅक्सीवाल्या! भूक लागलीय? घे!']],
  [
    'meera',
    [
      'Arjun, forget the bag! The camera! Every page of the list is in it!',
      'अर्जुन, बैग छोड़ो! कैमरा! लिस्ट का हर पन्ना उसी में है!',
      'अर्जुन, बॅग सोड! कॅमेरा! यादीचं प्रत्येक पान त्यात आहे!',
    ],
    1,
  ],
  ['meera', ['What is that ticking?', 'ये टिक-टिक क्या है?', 'ही टिकटिक कसली?'], 1],
  ['raghu', ['The meter, madam. Habit.', 'मीटर, मैडम। आदत है।', 'मीटर, मॅडम. सवय.']],
  ['tiger', ['Forty rupees a kilo, bhau! Next one is free!', 'चालीस रुपये किलो, भाऊ! अगला वाला मुफ़्त!', 'चाळीस रुपये किलो, भाऊ! पुढचा फुकट!']],
  [
    'raghu',
    [
      'Once I drove a man who said Mumbai has no shortcuts. He had never met a vegetable tempo.',
      'एक सवारी बोली थी, मुंबई में शॉर्टकट नहीं होते। उसने सब्ज़ी का टेंपो नहीं देखा था।',
      'एक सवारी म्हणाली होती, मुंबईत शॉर्टकट नसतात. तिने भाजीचा टेंपो बघितला नव्हता.',
    ],
  ],
];
function* chase8(c) {
  const v = c.v,
    T = c.tig,
    m = marker(v.x, v.z, { icon: 'X', col: [1.8, 0.15, 0.1], label: 'Tomato tempo', r: 2.2 });
  let far = 0,
    res = null,
    q = 3.5,
    i = 0,
    px = PL.x,
    pz = PL.z,
    told = false,
    splat = 0;
  c.nt = 6;
  c.hv = 0;
  c.grab = 0;
  c.met = c.met || 0;
  MIS.onCrate = () => {
    if (splat++ % 3 === 0 && !UI.talking)
      SUBS.show(
        'raghu',
        [
          ['Tomatoes. On my windscreen. Fresh ones!', 'टमाटर। मेरे काँच पे। वो भी ताज़े!', 'टोमॅटो. माझ्या काचेवर. तेही ताजे!'],
          ['At home this is called chutney!', 'घर में इसको चटनी बोलते हैं!', 'घरी याला चटणी म्हणतात!'],
        ][(splat / 3) & 1],
      );
  };
  yield dt => {
    if (!v.fin) unjam(v, c, dt);
    m.x = v.x;
    m.z = v.z;
    m.gy = undefined;
    m.y = v.y0;
    const w = PL.on,
      d = hyp(v.x - PL.x, v.z - PL.z),
      lane = v.pi >= LANES8;
    if (CINE.n % 6 === 0) UI.setRoute(m, true);
    if (w) c.met += hyp(PL.x - px, PL.z - pz);
    px = PL.x;
    pz = PL.z;
    if (w && !cabOk(w)) {
      res = 'The auto is finished';
      return true;
    }
    if (lane && !c.cp) {
      c.cp = true;
      MIS.met = c.met;
      MIS.cp(2);
      SUBS.show('raghu', [
        'The market. Now he has to go as slowly as everybody else.',
        'मंडी आ गई। अब इसे भी सबकी तरह धीरे चलना पड़ेगा।',
        'मंडई आली. आता यालाही सगळ्यांसारखं हळू जावं लागेल.',
      ]);
    }
    /* one crate after the other: over his head first, so that there is time to steer */
    if (c.hv > 0) {
      const h = c.hv;
      c.hv -= dt;
      T.lift = damp(T.lift ?? 0, 1, 9, dt);
      if (h > 0.001 && c.hv <= 0) {
        T.hold('R', null);
        T.g('throw_');
        const s = Math.sin(v.yaw),
          k = Math.cos(v.yaw),
          [lx] = inFrame(v, PL.x, PL.z),
          a = clamp(lx * 0.55 + (rng() - 0.5) * 1.4, -3, 3),
          f = Math.abs(v.v) * 0.34,
          [x, z] = toWorld(v, 0, -1.0);
        loose('veg', x, v.y + 2.35, z, {
          vx: s * f + k * a,
          vz: k * f - s * a,
          vy: 2.4,
          wx: rng() * 8 - 4,
          wy: rng() * 6 - 3,
          wz: rng() * 8 - 4,
          hurts: 1,
          r: 0.14,
        });
      }
    } else if ((c.nt -= dt) < 0) {
      const [, lz] = inFrame(v, PL.x, PL.z);
      if (lz < -7 && d < 75 && Math.abs(v.v) > 4) {
        c.nt = (lane ? 5.5 : 3.4) + rng() * 2;
        c.hv = 0.75;
        T.lift = 0;
        T.hold('R', 'veg', 'lift');
      } else c.nt = 0.5;
    }
    /* the strap hangs over the tail */ {
      const [lx, lz] = inFrame(v, PL.x, PL.z),
        L = v.S.hl,
        near = w && lane && ((Math.abs(lx) < 1.7 && lz < -L - 0.5 && lz > -L - 5) || (Math.abs(lx) < 3.4 && lz > -L - 3 && lz < 1.8));
      c.grab = sat(c.grab + (near ? dt / 2.7 : -dt * 0.1));
      MIS.bar(c.grab > 0.02 || near ? [c.grab, ['Reach the bag', 'बैग तक हाथ', 'बॅगेपर्यंत हात']] : null);
    }
    UI.obj(
      !w
        ? 'Back into the auto  {enter}'
        : v.fin
          ? 'He is stuck in the crowd. Get to the tempo'
          : (lane ? 'Get right behind the tempo or beside it' : 'Stay with the tomato tempo, mind the crates') +
            '  ·  ' +
            Math.round(d) +
            ' m  ·  Meter ₹' +
            (MIS.meter = Math.round(23 + Math.max(0, c.met - 1500) * 0.0154)),
    );
    if ((q -= dt) < 0 && i < TALK8.length && !UI.talking) {
      const l = TALK8[i++];
      q = SUBS.show(l[0], l[1], { phone: l[2] }).dur + (i === 4 ? 0.3 : 9);
    }
    far = d > 230 ? far + dt : Math.max(0, far - dt);
    if (far > 8) {
      res = 'The tempo is gone, and the bag with it';
      return true;
    }
    if (v.gone || !VEHS.includes(v)) {
      res = 'The tempo is gone, and the bag with it';
      return true;
    }
    return c.grab >= 1 || v.hp <= 0 || (v.fin && d < 13);
  };
  unmark(m);
  MIS.bar();
  MIS.onCrate = null;
  UI.setRoute(null);
  UI.obj('');
  return res;
}
SCN.m8_grab = {
  /* nose to tail behind a handcart: one strap, two owners. Then the telephone in the bag rings */
  place(S, c) {
    const v0 = c.v || PL,
      s = laneSpot(v0.x, v0.z, v0.yaw),
      R = (S.R = spotAt(s.x, s.z, s.yaw));
    LOOSE.length = 0;
    if (PL.on) {
      const w = PL.on;
      exitVehicle(true);
      if (w !== c.auto && w !== GAME.taxi) S.park(w, ...R(0, -16), s.yaw);
    }
    S.sky({ h: 22.2, rain: 0, cover: 0.4 });
    S.set(...R(0, 1), 9);
    const t = (S.tempo = c.v && VEHS.includes(c.v) ? c.v : prop_('tempo', s, { driver: srgb('#6a5a42') })),
      a = (S.auto = c.auto && VEHS.includes(c.auto) ? c.auto : prop_('auto', s, {}));
    t.mind = null;
    S.undo.push(() => {
      if (S.show) {
        unprop(t);
        unprop(a);
      }
    });
    S.park(t, ...R(0, 4.3), s.yaw);
    t.driver = srgb('#6a5a42');
    S.park(a, ...R(0.15, -2.75), s.yaw);
    a.lights = 1;
    if (c.tig) {
      c.tig.leave();
      c.tig = null;
    }
    const g = S.cast('tiger', s.x, s.z, 0);
    g.stow(t, 0.05, 1.29, -1.88, PI, 'crouch');
    const r = S.hero(...R(0.25, 0.62), s.yaw);
    r.turn(g);
    g.look = r;
    r.look = g;
    r.g('tug', { at: g });
    g.g('tug', { at: r });
    S.side = 1;
    S.yaw = s.yaw;
  },
  *run(S, c) {
    const r = S.A.raghu,
      g = S.A.tiger,
      R = S.R,
      t = S.tempo,
      a = S.auto,
      bag = S.prop('bag', ...R(0.12, 1.35), S.yaw, r.b.y + 1.86);
    S.cut(
      S.wide(atH(R(3.0, -0.3), 1.5), atH(R(0.1, 1.4), 1.45), { p2: atH(R(2.6, -0.2), 1.5), d: 4, fov: 44, see: [r], name: 'one strap' }),
    );
    yield 1.1;
    yield* S.say(
      'tiger',
      ['Let go! Saheb only wants to talk to you!', 'छोड़ ना! साहब को बस बात करनी है तुझसे!', 'सोड ना! साहेबांना फक्त बोलायचंय तुझ्याशी!'],
      { to: 'raghu', shot: S.close(g, r, { d: 1.9, up: -0.15, ang: 0.5 }) },
    );
    yield* S.say('raghu', ['Then let him telephone.', 'तो फ़ोन कर लें।', 'मग फोन करू दे त्यांना.'], {
      to: 'tiger',
      shot: S.close(r, g, { d: 1.6, up: 0.12, ang: 0.5 }),
      gap: 0.3,
    });
    S.sfx('ring', ['a phone rings in the bag', 'बैग में फ़ोन बजता है', 'बॅगेत फोन वाजतो']);
    r.look = g.look = [bag.x, bag.y - 0.4, bag.z];
    S.cut(S.two(r, g, { d: 2.7, ly: 1.86, y: 1.7, fov: 36 }));
    yield 1.5;
    g.look = r;
    yield* S.say('tiger', ['... That is him.', '... वही हैं।', '... तेच आहेत.'], { to: 'raghu', shot: S.close(g, r, { d: 1.8, up: -0.15 }) });
    g.drop();
    g.g('shrug', { d: 1.2 });
    bag.off = true;
    r.drop();
    r.hold('L', 'bag');
    r.look = g;
    yield 0.5;
    yield* S.say(
      'tiger',
      [
        'He does not like waiting. I would pick up.',
        'उन्हें इंतज़ार पसंद नहीं। मैं होता तो उठा लेता।',
        'त्यांना वाट बघायला आवडत नाही. मी असतो तर उचलला असता.',
      ],
      { stay: 1 },
    );
    S.sfx('ring');
    S.drive(t, [R(0, 14), R(0, 60)], 8, { stop: false });
    r.hold('R', 'phone');
    r.look = null;
    r.walk(...R(1.55, -1.1), { sp: 0.9, yaw: S.yaw + PI / 2 + 0.35 });
    S.cut(
      S.wide(atH(R(3.6, -4.2), 1.35), r, { p2: atH(R(3.3, -3.4), 1.45), d: 6, fov: 40, dof: 0.4, foc: r, low: 0.15, name: 'the call' }),
    );
    yield 1.8;
    SCORE.play('tense');
    const n = MIS.hits || 0;
    yield* S.say(
      'karnik',
      n
        ? [
            'Good evening, Mr. Rathod. Thank you for answering. Tiger tells me you drove through ' +
              n +
              (n > 1 ? ' crates' : ' crate') +
              ' of tomatoes.',
            'शुभ संध्या, मिस्टर राठौड़। फ़ोन उठाया, शुक्रिया। टायगर कहता है, टमाटर की ' + n + ' पेटियों के बीच से निकले तुम।',
            'शुभ संध्या, मिस्टर राठोड. फोन उचललात, आभार. टायगर सांगतो, टोमॅटोच्या ' + n + ' पेट्यांमधून गेलात.',
          ]
        : [
            'Good evening, Mr. Rathod. Thank you for answering. Tiger tells me you did not touch one single crate. I like a careful man.',
            'शुभ संध्या, मिस्टर राठौड़। फ़ोन उठाया, शुक्रिया। टायगर कहता है, एक भी पेटी को छुआ नहीं तुमने। सँभल कर चलने वाले लोग मुझे पसंद हैं।',
            'शुभ संध्या, मिस्टर राठोड. फोन उचललात, आभार. टायगर सांगतो, एकाही पेटीला धक्का लावला नाहीत. जपून चालणारी माणसं मला आवडतात.',
          ],
      { vo: 1, phone: 1, stay: 1 },
    );
    yield* S.say('raghu', ['Who is speaking?', 'कौन बोल रहा है?', 'कोण बोलतंय?'], {
      shot: S.close(r, null, { d: 1.5, ang: 0.45 }),
      gap: 0.3,
    });
    yield* S.say(
      'karnik',
      [
        'A boy from room fourteen. One tap for forty-seven families, and my mother stood last in the line.',
        'कमरा नंबर चौदह का एक लड़का। सैंतालीस घरों का एक नल, और मेरी माँ लाइन में सबसे पीछे।',
        'खोली नंबर चौदाचा एक मुलगा. सत्तेचाळीस घरांना एक नळ, आणि माझी आई रांगेत सगळ्यात मागे.',
      ],
      { vo: 1, phone: 1, shot: S.close(r, null, { d: 1.35, ang: 0.45, push: 0.06, fov: 22 }), gap: 0.4 },
    );
    yield* S.say(
      'raghu',
      ['And now you sell our taps to the scrap dealer.', 'और अब हमारे नल कबाड़ी को बेचते हैं।', 'आणि आता आमचे नळ भंगारवाल्याला विकता.'],
      { stay: 1, gap: 0.3 },
    );
    yield* S.say(
      'karnik',
      [
        'I am building something with two taps in every kitchen. Not for everybody. Good things never are.',
        'मैं ऐसी इमारत बना रहा हूँ, जिसके हर किचन में दो नल हैं। सबके लिए नहीं। अच्छी चीज़ें सबके लिए नहीं होतीं।',
        'मी अशी इमारत बांधतोय, जिच्या प्रत्येक किचनमध्ये दोन नळ आहेत. सगळ्यांसाठी नाही. चांगल्या गोष्टी सगळ्यांसाठी नसतात.',
      ],
      {
        vo: 1,
        phone: 1,
        shot: S.wide(atH(R(2.2, 6.5), 5.4), r, { p2: atH(R(2.0, 5.6), 5.0), d: 8, fov: 34, foc: r, name: 'small in the lane' }),
        gap: 0.3,
      },
    );
    yield* S.say(
      'raghu',
      ['The meter is running, saheb. Where do you want to go?', 'मीटर चालू है, साहब। जाना कहाँ है?', 'मीटर चालू आहे, साहेब. कुठे जायचंय?'],
      { shot: S.close(r, null, { d: 1.45, ang: -0.4 }), gap: 0.4 },
    );
    yield* S.say(
      'karnik',
      [
        'Nowhere. I have arrived. Since six o’clock this evening the newspaper belongs to me. Good night, Arjunnath.',
        'कहीं नहीं। मैं पहुँच चुका हूँ। आज शाम छह बजे से वो अख़बार मेरा है। शुभ रात्रि, अर्जुननाथ।',
        'कुठेच नाही. मी पोचलोय. आज संध्याकाळी सहापासून ते वर्तमानपत्र माझं आहे. शुभ रात्री, अर्जुननाथ.',
      ],
      { vo: 1, phone: 1, shot: S.close(r, null, { d: 1.25, ang: 0.35, push: 0.07, fov: 21 }), gap: 0.2 },
    );
    S.sfx('click');
    r.hold('R', 'phone', 'low');
    r.look = [r.x, 0.8, r.z];
    yield 1.2;
  },
  end(S, c) {
    if (c.tig) {
      c.tig.leave();
      c.tig = null;
    }
    unprop(S.tempo || c.v);
    c.v = null;
  },
};
/* a treadle press of 1942 on the footpath, because the cellar is full of rain */
const pressMade = () => [
  DEKO.model('press', g => {
    const I = K.metal,
      ir = 0x23282a;
    g.mat(I, ir, 0.55, 0.5);
    for (const x of [-0.3, 0.3]) {
      g.tube(
        [
          [x, 0, -0.42],
          [x, 0.52, -0.2],
          [x, 0.98, -0.08],
          [x, 1.12, 0.05],
        ],
        0.038,
        7,
      );
      g.tube(
        [
          [x, 0, 0.4],
          [x, 0.46, 0.24],
          [x, 0.8, 0.12],
          [x, 1.12, 0.05],
        ],
        0.038,
        7,
      );
      g.box(x - 0.045, 0, -0.48, x + 0.045, 0.06, 0.46);
      g.lathe(
        x,
        0.02,
        [
          [0.05, 0.98],
          [0.07, 1.05],
          [0.05, 1.12],
        ],
        9,
      );
    }
    g.box(-0.3, 0.3, -0.05, 0.3, 0.36, 0.05);
    g.tube(
      [
        [-0.44, 0.62, 0.02],
        [0.44, 0.62, 0.02],
      ],
      0.026,
      8,
    );
    /* bed with the type, platen, and the round ink plate on top */ g.push();
    g.mtx(new M4().makeRotationX(-0.2).setPosition(0, 0.88, -0.12));
    g.mat(I, 0x2d3335, 0.5, 0.5);
    g.box(-0.27, -0.24, -0.045, 0.27, 0.26, 0);
    g.mat(I, 0x7d7a70, 0.35, 0.8);
    g.box(-0.2, -0.18, 0, 0.2, 0.2, 0.022);
    g.mtx(null);
    g.pop();
    g.push();
    g.mtx(new M4().makeRotationX(0.62).setPosition(0, 0.82, 0.2));
    g.mat(I, 0x2d3335, 0.45, 0.5);
    g.box(-0.27, -0.24, -0.03, 0.27, 0.24, 0.02);
    g.mat(K.plain, 0xe9e2cf, 0.9);
    g.box(-0.17, -0.2, 0.02, 0.17, 0.2, 0.024);
    g.mtx(null);
    g.pop();
    g.push();
    g.mtx(new M4().makeRotationX(0.95).setPosition(0, 1.33, -0.2));
    g.mat(I, 0x14181b, 0.18, 0.7);
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.225, 0],
        [0.235, 0.012],
        [0.235, 0.03],
        [0.001, 0.034],
      ],
      30,
    );
    g.mtx(null);
    g.pop();
    g.mat(I, 0x9a7a35, 0.35, 0.8);
    g.tube(
      [
        [-0.24, 1.02, -0.06],
        [-0.14, 1.12, -0.1],
        [0.14, 1.12, -0.1],
        [0.24, 1.02, -0.06],
      ],
      0.01,
      5,
    );
    g.mat(I, 0x3a2a24, 0.5);
    for (const y of [1.06, 1.115])
      g.tube(
        [
          [-0.24, y, 0.02 - (y - 1.06)],
          [0.24, y, 0.02 - (y - 1.06)],
        ],
        0.02,
        8,
      );
    /* boards for the paper, treadle */ g.mat(K.timber, 0x8a6238, 0.6);
    g.box(0.36, 0.86, 0.02, 0.78, 0.885, 0.42);
    g.box(-0.8, 0.8, 0.1, -0.42, 0.825, 0.46);
    g.tube(
      [
        [0.57, 0.86, 0.2],
        [0.42, 0.5, 0.1],
      ],
      0.014,
      5,
    );
    g.tube(
      [
        [-0.6, 0.8, 0.28],
        [-0.42, 0.5, 0.1],
      ],
      0.014,
      5,
    );
    g.mat(K.plain, 0xe9e2cf, 0.9);
    for (let i = 0; i < 6; i++) g.box(0.4 + i * 0.002, 0.885 + i * 0.005, 0.06 + i * 0.003, 0.74, 0.89 + i * 0.005, 0.38);
    for (let i = 0; i < 9; i++) g.box(-0.77, 0.825 + i * 0.005, 0.13 - i * 0.002, -0.46 + i * 0.002, 0.83 + i * 0.005, 0.43);
    g.mat(I, ir, 0.55, 0.5);
    g.box(-0.16, 0.07, 0.18, 0.16, 0.1, 0.62);
    g.tube(
      [
        [0, 0.09, 0.2],
        [0, 0.3, 0],
        [0.34, 0.62, 0.02],
      ],
      0.014,
      5,
    );
  }),
  DEKO.model('wheel', g => {
    g.mat(K.metal, 0x23282a, 0.5, 0.5);
    const P = [];
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * TAU;
      P.push([0, Math.cos(a) * 0.4, Math.sin(a) * 0.4]);
    }
    g.tube(P, 0.03, 8);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU,
        b = a + 0.5;
      g.tube(
        [
          [0, Math.cos(a) * 0.05, Math.sin(a) * 0.05],
          [0, Math.cos(a + 0.32) * 0.22, Math.sin(a + 0.32) * 0.22],
          [0, Math.cos(b) * 0.385, Math.sin(b) * 0.385],
        ],
        0.015,
        6,
      );
    }
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2));
    g.lathe(
      0,
      0,
      [
        [0.001, -0.05],
        [0.06, -0.05],
        [0.06, 0.05],
        [0.001, 0.05],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    g.mat(K.timber, 0x8a5a32, 0.5);
    g.tube(
      [
        [0, 0.3, 0.16],
        [-0.13, 0.3, 0.16],
      ],
      0.02,
      7,
    );
  }),
  DEKO.model('lines', g => {
    g.mat(K.bamboo, 0xc9a868, 0.7);
    for (const x of [-1.9, 1.9]) {
      g.tube(
        [
          [x, 0, 0],
          [x * 1.01, 2.12, 0],
        ],
        0.026,
        7,
      );
      g.mat(K.jute, 0xb89a6a, 0.9);
      g.lathe(
        x,
        0,
        [
          [0.16, 0],
          [0.17, 0.1],
          [0.1, 0.2],
          [0.03, 0.24],
        ],
        10,
      );
      g.mat(K.bamboo, 0xc9a868, 0.7);
    }
    g.mat(K.jute, 0xd8c49a, 0.9);
    g.tube(
      Array.from({ length: 13 }, (_, i) => {
        const u = i / 6 - 1;
        return [u * 1.92, 2.0 + u * u * 0.07, 0];
      }),
      0.005,
      4,
    );
    g.mat(K.timber, 0xd8b070, 0.7);
    for (let i = 0; i < 6; i++)
      for (const s of [-0.13, 0.13]) {
        const x = -1.45 + i * 0.58 + s;
        g.box(x - 0.007, 1.97 + (x / 1.92) ** 2 * 0.07, -0.012, x + 0.007, 2.03 + (x / 1.92) ** 2 * 0.07, 0.012);
      }
  }),
];
SCN.m8_end = {
  place(S, c) {
    const { s, w } = paperKerb(),
      F = (S.F = spotAt(w[0], w[1], w[2]));
    if (PL.on) exitVehicle(true);
    S.sky({ h: 23.1, rain: 0, cover: 0.45 });
    if (hyp(PL.x - w[0], PL.z - w[1]) > 60 || c.auto) S.go(...F(1, 0.4));
    unprop(c.auto);
    c.auto = null;
    S.W = w;
    S.K = s;
    S.set(...F(1.5, -0.2), 6);
    const e = S.cast('meera', ...F(2.2, -0.35), 0),
      d = S.cast('editor', ...F(3.3, 0.1), 0),
      r = S.hero(...F(0.9, 0.25), 0);
    e.hold('R', 'carton', 'tray');
    r.hold('L', 'bag');
    r.turn(e);
    e.turn(r);
    d.turn(e);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      e = S.A.meera,
      d = S.A.editor,
      F = S.F,
      w = S.W;
    S.other = q => (q === e ? S.with || r : e);
    S.cut(
      S.wide(atH(F(-1.4, 3.2), 1.6), atH(F(2.1, -0.1), 1.25), {
        p2: atH(F(-0.7, 2.9), 1.55),
        d: 6,
        fov: 38,
        see: [r, e],
        name: 'a desk in a box',
      }),
    );
    SCORE.play('sad');
    yield 1.1;
    yield* S.say(
      'editor',
      [
        'Thirty-one years. They gave me a pen. It does not write.',
        'इकतीस साल। विदाई में एक पेन दिया। चलता नहीं है।',
        'एकतीस वर्षं. निरोपाला एक पेन दिलं. ते चालत नाही.',
      ],
      { to: 'meera', k: 'close' },
    );
    yield* S.say(
      'meera',
      [
        'Tomorrow page one is a swimming pool, Arjun. In colour.',
        'कल पहले पन्ने पर एक स्विमिंग पूल है, अर्जुन। रंगीन।',
        'उद्या पहिल्या पानावर एक स्विमिंग पूल आहे, अर्जुन. रंगीत.',
      ],
      { to: 'raghu', k: 'close' },
    );
    yield* S.say(
      'raghu',
      [
        'I have your camera. But what is a picture without a paper?',
        'कैमरा ले आया हूँ। पर अख़बार के बिना फ़ोटो किस काम की?',
        'कॅमेरा आणलाय. पण वर्तमानपत्राशिवाय फोटो काय कामाचा?',
      ],
      { to: 'meera', k: 'over' },
    );
    S.with = d;
    e.turn(d);
    r.turn(d);
    yield* S.say(
      'editor',
      [
        'There is a press in our cellar. From 1942. Some printed on it all night, and others ran with the pages. Nobody ever asked who owned it.',
        'हमारे तहख़ाने में एक छापाख़ाना है। सन बयालीस का। कोई रात भर छापता था, कोई पन्ने लेकर दौड़ता था। मालिक कौन है, किसी ने नहीं पूछा।',
        'आपल्या तळघरात एक छपाई यंत्र आहे. बेचाळीस सालचं. कोणी रात्रभर छापायचं, कोणी पानं घेऊन धावायचं. मालक कोण, हे कोणीच विचारलं नाही.',
      ],
      { to: 'meera', k: 'close', g: 'nod' },
    );
    yield* S.say('meera', ['And who would run with ours?', 'और हमारे पन्ने लेकर कौन दौड़ेगा?', 'आणि आपली पानं घेऊन कोण धावेल?'], {
      to: 'editor',
      k: 'close',
    });
    S.with = r;
    e.turn(r);
    r.turn(e);
    yield* S.say(
      'raghu',
      [
        'Madam. Do you know how many taxis there are in this city?',
        'मैडम। पता है, इस शहर में कितनी टैक्सियाँ हैं?',
        'मॅडम. माहीत आहे, या शहरात किती टॅक्सी आहेत?',
      ],
      { to: 'meera', k: 'close', gap: 0.6 },
    );
    /* a quarter to six: ink on everybody */
    yield* S.dip(() => {
      d.leave();
      S.own.splice(S.own.indexOf(d), 1);
      delete S.A.editor;
      S.sky({ h: 6.12, rain: 0, cover: 0.25 });
      const [P, W, L] = pressMade(),
        at = F(2.6, -0.55),
        y = w[2] - 0.5;
      S.P = S.piece(P, at[0], CURB, at[1], y);
      const h = spotAt(at[0], at[1], y);
      S.wh = S.piece(W, ...atH(h(0.5, 0.02), CURB + 0.62), y);
      S.piece(L, ...atH(F(-0.6, -1.25), CURB), w[2]);
      if (!S.d.pg) S.d.pg = Array.from({ length: 6 }, () => DEKO.flat('page', 0.4, 0.56, true));
      S.d.pg.forEach((m, i) => {
        const l = -0.6 + 1.45 - i * 0.58;
        S.piece(m, ...atH(F(l, -1.25), CURB + 1.72 + ((i - 2.5) * 0.3) ** 2 * 0.07), w[2] + (i % 2 ? 0.05 : -0.04), 0.03);
      });
      const p = S.cast('pinto', ...h(1.18, 0.1), 0),
        s = S.cast('salim', ...h(-0.2, 1.02), y + PI),
        k = S.cast('kaka', ...F(4.55, 0.8), 0);
      p.turn(h(0.5, 0));
      k.hold('L', 'kettle');
      k.turn(p);
      e.h = {};
      e.put(...F(0.15, -0.55), w[2] + 0.2);
      e.hold('R', 'paper', 'read');
      r.h = {};
      r.put(...F(-0.95, -0.35), 0);
      r.turn(e);
      e.turn(r);
      s.g('down', { d: 1e3 });
      p.g('crank', { d: 1e3 });
      S.fly = dt => {
        S.wh.rotation.x += 5.2 * dt;
        S.wh.updateMatrixWorld();
      };
      S.cut(
        S.wide(atH(F(-3.2, 3.1), 1.75), atH(F(1.6, -0.6), 1.05), { p2: atH(F(-2.0, 3.1), 1.6), d: 7, fov: 44, see: [], name: 'the press' }),
      );
      S.sfx('press', ['the old press', 'पुरानी मशीन की आवाज़', 'जुन्या यंत्राचा आवाज']);
    });
    SCORE.play('warm');
    {
      let t = 0;
      yield dt => {
        S.fly(dt);
        t += dt;
        return t > 2.4;
      };
    }
    const spin = S.step;
    S.step = function (dt) {
      S.fly && !S.ended && S.fly(dt);
      return spin.call(this, dt);
    };
    S.later(1.2, () => SFX('press'));
    S.later(4.2, () => SFX('press'));
    S.other = q => (q === e ? r : S.A.kaka === q ? S.A.pinto : S.A.pinto === q ? S.A.kaka : e);
    yield* S.say('pinto', ['My arm has gone to sleep. Only the arm.', 'मेरा हाथ सो गया है। सिर्फ़ हाथ।', 'माझा हात झोपलाय. फक्त हातच.'], {
      to: 'kaka',
      k: 'close',
    });
    yield* S.say('kaka', ['Drink. News is better with ginger.', 'पी ले। अदरक के साथ ख़बर भी अच्छी लगती है।', 'पी. आल्यासोबत बातमीही छान लागते.'], {
      to: 'pinto',
      k: 'close',
    });
    S.cut(
      S.wide(atH(F(-0.05, -0.42), CURB + 1.72), atH(F(-0.02, -1.25), CURB + 1.7), {
        p2: atH(F(-0.02, -0.7), CURB + 1.71),
        d: 5,
        fov: 42,
        raw: 1,
        name: 'page one',
      }),
    );
    yield 2.8;
    yield* S.say('raghu', ['Page one. And not one advertisement.', 'पहला पन्ना। और एक भी इश्तहार नहीं।', 'पहिलं पान. आणि एकही जाहिरात नाही.'], {
      to: 'meera',
      k: 'close',
    });
    yield* S.say(
      'meera',
      [
        'One advertisement. Down there, in the corner. “Tea, half sugar, extra ginger. Colaba.”',
        'एक है। नीचे कोने में। “चाय, आधी शक्कर, ज़्यादा अदरक। कुलाबा।”',
        'एक आहे. खाली कोपऱ्यात. “चहा, अर्धी साखर, जास्त आलं. कुलाबा.”',
      ],
      { to: 'raghu', k: 'over', gap: 0.3 },
    );
    /* and the city's own delivery service */ const Rd = spotAt(S.K.x, S.K.z, S.K.yaw),
      cabs = [0, 1, 2, 3].map(i => {
        const v = prop_('taxi', { x: 0, z: 0, yaw: 0 }, { driver: SHIRT[i], sign: 1 });
        S.park(v, ...Rd(0, -10 - i * 7), S.K.yaw);
        S.undo.push(() => unprop(v));
        S.drive(v, [Rd(0, 14), Rd(0, 70)], 7, { stop: false });
        return v;
      });
    S.cut(S.wide(atH(F(-3.4, 1.0), 1.35), atH(F(5, 3.4), 1.0), { fov: 46, see: [], name: 'the cabs take the news' }));
    S.sfx('horns', ['taxi horns', 'टैक्सियों के हॉर्न', 'टॅक्सींचे हॉर्न']);
    void cabs;
    yield 2.6;
    yield* S.say(
      'tai',
      [
        'Now sleep, all of you. Two hours. Tonight there is a wedding in our house, and the municipal inspector is invited.',
        'अब सो जाओ सब। दो घंटे। आज रात अपने घर में शादी है, और म्युनिसिपालिटी के इंस्पेक्टर को भी न्योता है।',
        'आता झोपा सगळे. दोन तास. आज रात्री आपल्या घरात लग्न आहे, आणि पालिकेच्या इन्स्पेक्टरलाही आमंत्रण आहे.',
      ],
      { vo: 1, phone: 1, shot: S.close(r, null, { d: 1.7, ang: 0.4 }) },
    );
    yield 0.4;
  },
  end(S, c) {
    const { s, w } = paperKerb();
    LOOSE.length = 0;
    unprop(c.auto);
    c.auto = null;
    if (!PL.on) placePlayer(w[0], w[1], w[2]);
    const v = ensureTaxi();
    S.park(v, s.x, s.z, s.yaw);
    v.ai = 'mine';
    S.yaw = w[2];
    S.stay(6.2);
  },
};
STORY.push({
  title: 'Meter Down',
  dev: 'मीटर डाउन',
  act: 'Act two',
  brief: 'Tiger has Meera’s bag. Catch the tomato tempo, in the only thing that has petrol.',
  at: () => {
    const q = jetty8().F(1.4, -9.4);
    return q;
  },
  medal: ['Run into no more than one crate', () => (MIS.hits || 0) < 2],
  medal2: ['Have the bag back before the meter shows ₹45', () => MIS.meter > 0 && MIS.meter < 45],
  *run() {
    const k = MIS.take(),
      c = {};
    MIS.quiet();
    if (!k) MIS.hits = 0;
    else MIS.hour(21.8);
    LOOSE.length = 0;
    const bad = w => {
      MIS.onCrate = null;
      LOOSE.length = 0;
      const a = c.auto;
      if (a) {
        if (PL.on === a) exitVehicle(true);
        unprop(a);
      }
      unprop(c.v);
      return { fail: w };
    };
    if (k < 1) {
      yield* film('m8_open', c);
      MIS.cp(1);
    } else if (k === 1) {
      const { a, b } = jetty8();
      road8(c, a, b, 0);
    } else {
      const a = laneSpot(640, 1455, -0.47, 90),
        b = laneSpot(598, 1550, -0.47, 90);
      road8(c, a, b, LANES8);
      c.cp = true;
      c.met = MIS.met || 2700;
    }
    const e = yield* chase8(c);
    if (e) return bad(e);
    yield* film('m8_grab', c);
    yield* film('m8_end', c);
    return MIS.pay(1200);
  },
});

/* ============================================================ 9  VARAAT ============================================================
   A band, a groom on Rani's back seat, and a house that has to look exactly as full as it is before the inspector comes at eight. You are on foot and have
   the whole length of it to look after: uninvited dancers, a lorry in the lane, and the lights. What nobody says aloud: a man who dances cannot hit */
HOOK.load.push(() => {
  const sr = HUM.by.saree,
    S = (c, b, f = 'check') =>
      sr
        ? [
            ['saree_skirt', srgb(c), srgb(b), f],
            ['saree_pallu', srgb(c), srgb(b), f],
          ]
        : [],
    ku = (sh, tu, o) =>
      Object.assign(
        {
          ty: 'kurta',
          k: 'm',
          skin: srgb('#97633f'),
          shirt: srgb(sh),
          pant: srgb('#efe6d0'),
          size: 1,
          g: tu ? [['turban', srgb(tu)]] : [],
        },
        o,
      );
  Object.assign(CAST, {
    karnik: {
      name: ['Karnik', 'कर्णिक', 'कर्णिक'],
      col: '#e8d9b0',
      f0: 104,
      rate: 4.3,
      tract: 0.95,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 1.0,
      seed: 91,
      wear: () => ({
        ty: 'office',
        k: 'm',
        head: FACE('h_a17'),
        skin: srgb('#b27b54'),
        shirt: srgb('#f4f1e8'),
        pant: srgb('#cfc7b4'),
        size: 0.98,
        age: 0.8,
        fat: 0.05,
        g: [],
      }),
    },
    navra: {
      name: ['Mahesh', 'महेश', 'महेश'],
      col: '#ffd98a',
      f0: 148,
      rate: 5.9,
      tract: 1.02,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 1.1,
      seed: 93,
      wear: () => ku('#f2e4bf', '#c4283a', { head: FACE('h_a14') }),
    },
    navri: {
      name: ['Asha', 'आशा', 'आशा'],
      col: '#ffb3c8',
      f0: 224,
      rate: 5.7,
      tract: 1.16,
      talk: 'ftalk1',
      listen: 'flisten',
      idle: 'fidle1',
      pace: 1.0,
      seed: 95,
      wear: () => ({
        ty: sr ? 'saree' : 'kurti',
        k: 'f',
        head: FACE('h_f08'),
        skin: srgb('#a9734c'),
        shirt: srgb('#e0a81c'),
        tunic: srgb('#e0a81c'),
        pant: srgb('#b0142a'),
        size: 0.95,
        g: sr
          ? [
              ['nauvari', srgb('#e0a81c'), srgb('#1f7a4a'), 'check'],
              ['saree_pallu', srgb('#e0a81c'), srgb('#b0142a'), 'check'],
              ['calf_f'],
              ['gajra'],
              ['bindi', srgb('#b0142a')],
            ]
          : [],
      }),
    },
    insp: {
      name: ['Inspector', 'इंस्पेक्टर', 'इन्स्पेक्टर'],
      col: '#cfd9e4',
      f0: 126,
      rate: 5.4,
      tract: 1,
      talk: 'talk2',
      listen: 'listen',
      idle: 'wait',
      pace: 1.1,
      seed: 97,
      wear: () => ({
        ty: 'office',
        k: 'm',
        head: FACE('h_a09'),
        skin: srgb('#a06a45'),
        shirt: srgb('#dfe4d8'),
        pant: srgb('#5a5648'),
        size: 0.95,
        age: 0.5,
        fat: 0.5,
        g: [],
      }),
    },
  });
  const pl = K.plain,
    mt = K.metal;
  Object.assign(CINE.prop, {
    dhol: {
      up: 1,
      g(g) {
        g.push();
        g.mtx(new M4().makeRotationZ(PI / 2));
        g.mat(K.wood, 0xa8401c, 0.5);
        g.lathe(
          0,
          0,
          [
            [0.13, -0.24],
            [0.17, 0],
            [0.13, 0.24],
          ],
          18,
        );
        g.mat(pl, 0xf0e4c8, 0.7);
        g.lathe(
          0,
          0,
          [
            [0.13, 0.24],
            [0.001, 0.245],
          ],
          18,
        );
        g.lathe(
          0,
          0,
          [
            [0.001, -0.245],
            [0.13, -0.24],
          ],
          18,
        );
        g.mat(mt, 0xd8b45a, 0.3, 0.8);
        for (const y of [-0.23, 0.23])
          g.lathe(
            0,
            0,
            [
              [0.135, y - 0.012],
              [0.14, y],
              [0.135, y + 0.012],
            ],
            18,
          );
        g.mtx(null);
        g.pop();
        g.mat(pl, 0xe8c23a, 0.8);
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU,
            b = a + 0.35;
          g.tube(
            [
              [-0.23, Math.cos(a) * 0.134, Math.sin(a) * 0.134],
              [0, Math.cos(b) * 0.174, Math.sin(b) * 0.174],
              [0.23, Math.cos(a) * 0.134, Math.sin(a) * 0.134],
            ],
            0.004,
            4,
          );
        }
        g.mat(pl, 0x9c1f2a, 0.8);
        g.tube(
          [
            [-0.2, 0.12, -0.05],
            [-0.12, 0.42, -0.24],
            [0.12, 0.42, -0.24],
            [0.2, 0.12, -0.05],
          ],
          0.014,
          5,
        );
      },
    },
    bugle: {
      up: 1,
      g(g) {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2));
        g.mat(mt, 0xe0b84a, 0.2, 0.95);
        g.lathe(
          0,
          0,
          [
            [0.012, 0],
            [0.011, 0.28],
            [0.016, 0.4],
            [0.035, 0.48],
            [0.075, 0.52],
            [0.07, 0.515],
            [0.012, 0.4],
          ],
          18,
        );
        g.mtx(null);
        g.pop();
        g.tube(
          [
            [0, 0, 0.1],
            [0, -0.07, 0.14],
            [0, -0.07, 0.28],
            [0, 0, 0.32],
          ],
          0.011,
          7,
        );
        for (let i = 0; i < 3; i++) g.cyl(0, 0.005, 0.16 + i * 0.035, 0.009, 0.05, 0.009, 8);
      },
    },
    /* a tree of bulbs on a pole, carried beside the band; the cable runs back to the generator */
    lampon: {
      up: 1,
      g(g) {
        bulbTree(g, 1);
      },
    },
    lampoff: {
      up: 1,
      g(g) {
        bulbTree(g, 0);
      },
    },
    /* what his mother kept the paper in */
    tin: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2));
        g.mat(mt, 0xa8232c, 0.35, 0.4);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.035],
            [0.095, -0.035],
            [0.095, 0.022],
            [0.099, 0.022],
            [0.099, 0.036],
            [0.001, 0.038],
          ],
          26,
        );
        g.mat(mt, 0xd8b45a, 0.3, 0.7);
        g.lathe(
          0,
          0,
          [
            [0.0965, -0.012],
            [0.0972, -0.006],
            [0.0965, 0],
          ],
          26,
        );
        g.lathe(
          0,
          0,
          [
            [0.001, 0.0385],
            [0.06, 0.0385],
            [0.062, 0.0375],
          ],
          22,
        );
        g.mtx(null);
        g.pop();
      },
    },
    laddoo: {
      pose: 'tray',
      two: 1,
      up: 1,
      g(g) {
        g.mat(mt, 0xd8b45a, 0.3, 0.8);
        g.lathe(
          0,
          0,
          [
            [0.001, 0],
            [0.15, 0.004],
            [0.165, 0.022],
            [0.158, 0.024],
            [0.145, 0.01],
            [0.001, 0.008],
          ],
          22,
        );
        g.mat(pl, 0xe8a21c, 0.8);
        for (const [x, z, y] of [
          [0, 0, 0.034],
          [0.07, 0, 0.034],
          [-0.07, 0, 0.034],
          [0.035, 0.06, 0.034],
          [-0.035, 0.06, 0.034],
          [0.035, -0.06, 0.034],
          [-0.035, -0.06, 0.034],
          [0, 0.03, 0.082],
          [-0.03, -0.02, 0.082],
          [0.035, -0.015, 0.082],
        ])
          g.ball(x, y, z, 0.031, 0.029, 8, 6, undefined, -1);
      },
    },
    clip: {
      pose: 'read',
      palm: 1,
      g(g) {
        g.mat(pl, 0x7a5a38, 0.7);
        g.box(-0.115, -0.16, -0.004, 0.115, 0.16, 0);
        g.mat(pl, 0xf2efe4, 0.9);
        g.box(-0.1, -0.15, 0, 0.1, 0.135, 0.004);
        g.mat(mt, 0xb9bdc0, 0.3, 0.8);
        g.box(-0.04, 0.13, 0.003, 0.04, 0.158, 0.012);
        g.mat(pl, 0x4a4a48, 0.8);
        for (let i = 0; i < 9; i++) g.box(-0.085, 0.1 - i * 0.026, 0.004, 0.085 - (i % 3) * 0.03, 0.105 - i * 0.026, 0.0045);
      },
    },
  });
  Object.assign(CINE.pose, {
    crank: {
      d: 1e3,
      in: 0.3,
      pre: (c, k) => {
        CINE.fing(c, 'R', 'grip', k);
        bendF(0.4 * k);
      },
      post: (c, k, q) => {
        const a = q.t * 5.2;
        reach(c, 'R', -0.06 + 0.3 * Math.sin(a), 0.72 + 0.3 * Math.cos(a), 0.5, -0.8, -0.4, -0.3, k);
        reach(c, 'L', 0.24, 0.86, 0.34, 0.8, -0.6, -0.2, k);
      },
    },
    drum: {
      d: 1e3,
      in: 0.3,
      post: (c, k, q) => {
        const b = q.t * 2.3 * PI * 2;
        reach(c, 'R', -0.3, 1.02 + 0.1 * Math.max(0, Math.sin(b)), 0.26, -1, -0.3, 0.2, k);
        reach(c, 'L', 0.3, 1.02 + 0.1 * Math.max(0, Math.sin(b * 0.5 + 1)), 0.26, 1, -0.3, 0.2, k);
      },
    },
  });
});
function bulbTree(g, on) {
  const mt = K.metal;
  g.mat(mt, 0x9aa2a6, 0.35, 0.7);
  g.tube(
    [
      [0, -0.62, 0],
      [0, 1.02, 0],
    ],
    0.014,
    6,
  );
  for (const [y, r] of [
    [0.55, 0.26],
    [0.8, 0.19],
    [1.02, 0.1],
  ]) {
    const P = [];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * TAU;
      P.push([Math.sin(a) * r, y, Math.cos(a) * r]);
    }
    g.tube(P, 0.007, 4);
    g.tube(
      [
        [-r, y, 0],
        [r, y, 0],
      ],
      0.006,
      4,
    );
  }
  for (const [y, r, n] of [
    [0.57, 0.26, 8],
    [0.82, 0.19, 6],
    [1.04, 0.1, 4],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      g.mat(K.ceramic, on ? [0xffd98a, 0xffc46a, 0xffe6b0][i % 3] : 0x6a665c, 0.3, 0, on);
      g.ball(Math.sin(a) * r, y + 0.02, Math.cos(a) * r, 0.03, 0.036, 8, 5, undefined, -1);
    }
}
/* the way: the last ninety metres of the landward side of Marine Drive, round the corner, up the lane to the house */
const way9 = () =>
  way9.v ||
  (way9.v = (() => {
    const e = nearestEdge(-625, -1640, 40, q => q.cls === 0).e,
      l = nearestEdge(-598, -1638, 30, q => q.cls > 1 && q.cls < 5).e,
      N = niwas(),
      P = [],
      o = {},
      up = hyp(l.p[0] - e.p[e.p.length - 2], l.p[1] - e.p[e.p.length - 1]) < 5;
    for (let s = e.len - 96; s < e.len - 5; s += 4) {
      edgeAt(e, s, o);
      P.push([o.x, o.z]);
    }
    for (let s = 7; s < l.len - 4; s += 4) {
      edgeAt(l, up ? s : l.len - s, o);
      P.push([o.x, o.z]);
    }
    {
      const a = P[P.length - 1],
        b = N.F(-0.4, 9.5);
      for (const k of [0.35, 0.7, 1]) P.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]);
    }
    const S = [0];
    for (let i = 1; i < P.length; i++) S.push(S[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const len = S[S.length - 1],
      pt = s => {
        let i = 1;
        while (i < S.length - 1 && S[i] < s) i++;
        const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1);
        return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)];
      };
    return {
      len,
      e,
      l,
      at: (s, lat = 0) => {
        const a = pt(s - 2.4),
          b = pt(s + 2.4),
          m = pt(s),
          d = hyp(b[0] - a[0], b[1] - a[1]) || 1,
          dx = (b[0] - a[0]) / d,
          dz = (b[1] - a[1]) / d;
        return [m[0] + dz * lat, m[1] - dx * lat, Math.atan2(dx, dz)];
      },
    };
  })());
const END9 = () => way9().len - 6,
  BEAT9 = 138 / 60;
/* everybody in it. ds = metres behind the front, lat = metres to the left */
function troupe9(c, s) {
  const W = way9(),
    A = (c.men = []);
  c.s = s;
  c.u = 0;
  c.go = false;
  c.on = true;
  const put = (o, ds, lat, x = {}) => {
    const q = W.at(c.s + ds, lat),
      p = newPerson(RNG(9000 + A.length * 77), 0, q[0], Math.max(0, groundAt(q[0], q[1], 0.5)), q[1], q[2]);
    p.o = o;
    if (!HUM.by[p.o.ty]) p.o.ty = 'office';
    p.o.phone = 0;
    p.o.umb = p.o.prop = null;
    Object.assign(p, { ds, lat, c9: c, brain: brain9, hold: true, keep: true, onWalk: true, hp: 1e4, ph: rng() * 9 }, x);
    PEDS.push(p);
    A.push(p);
    return p;
  };
  const sr = HUM.by.saree,
    man = (sh, tu, h) => ({
      ty: 'kurta',
      k: 'm',
      head: FACE(h),
      skin: srgb(['#97633f', '#7d4d31', '#a9734c'][A.length % 3]),
      shirt: srgb(sh),
      pant: srgb('#efe6d0'),
      size: 0.96 + (A.length % 4) * 0.025,
      g: tu ? [['turban', srgb(tu)]] : [],
    }),
    fem = (sh, bd, h) => ({
      ty: sr ? 'saree' : 'kurti',
      k: 'f',
      head: FACE(h),
      skin: srgb(['#a06a45', '#8f5b3b'][A.length % 2]),
      shirt: srgb(sh),
      tunic: srgb(sh),
      pant: srgb(bd),
      size: 0.93,
      g: sr
        ? [
            ['saree_skirt', srgb(sh), srgb(bd), 'check'],
            ['saree_pallu', srgb(sh), srgb(bd), 'check'],
            ['bindi', srgb('#b0142a')],
          ]
        : [],
    }),
    red = () => ({ ty: 'cap', k: 'm', skin: srgb('#845236'), shirt: srgb('#b01e1a'), pant: srgb('#1d1f25'), size: 1, g: [] });
  c.flag = [put(man('#e9b52a', '#c4283a', 'h_a11'), 0, 1.05), put(man('#e9b52a', '#c4283a', 'h_mx2'), 0, -1.05)];
  for (const [ds, lat] of [
    [-1.5, 2.45],
    [-1.5, -2.45],
    [-8, 2.45],
    [-8, -2.45],
  ])
    put(man('#7a8a5a', null, 'h_mx5'), ds, lat, { lamp: 1 });
  const D = [
    man('#c4502e', '#e9b52a', 'h_a08'),
    fem('#b0148a', '#e0a81c', 'h_fx1'),
    CAST.pinto.wear(),
    man('#2f7a8a', null, 'h_mx4'),
    fem('#1f7a4a', '#e0a81c', 'h_f05'),
    man('#7a3a8a', '#d8d2c2', 'h_a15'),
    fem('#d8502e', '#f0c040', 'h_f10'),
  ];
  D.slice(0, 4 + Math.min(3, Q.level + 1)).forEach((o, i) =>
    put(o, -2.4 - (i >> 1) * 1.45, i % 2 ? 0.85 : -0.8, { dancer: 1, who: i === 2 ? 'pinto' : null }),
  );
  put(red(), -8.6, 0.75, { inst: 'dhol' });
  put(red(), -8.8, -0.75, { inst: 'dhol' });
  put(red(), -10.2, 0.8, { inst: 'bugle' });
  put(red(), -10.4, -0.8, { inst: 'bugle' });
  put(CAST.tai.wear(), -18.2, 0.9, { who: 'tai' });
  put(fem('#7a4ab0', '#e0a81c', 'h_fx3'), -18.4, -0.7, { tray: 1 });
  put(fem('#c42a5a', '#e9b52a', 'h_fx5'), -19.8, 0.4, { tray: 1 });
  c.gen = put(man('#8a7a5a', null, 'h_mx6'), -23.2, 0, { cart: 1 });
  const v = (c.v = ensureTaxi());
  v.ai = 'parked';
  v.noEnter = true;
  v.keep = true;
  v.driver = CAST.salim.wear().shirt;
  v.hp = 100;
  v.lights = 1;
  const n = (c.navra = standIn('navra', v.x, v.z, 0));
  n.ride(v, 'bl');
  n.look = undefined;
  rani9(c, 0);
  return c;
}
function rani9(c, dt) {
  const v = c.v,
    q = way9().at(c.s - 13.8, 0),
    d = hyp(q[0] - v.x, q[1] - v.z);
  v.x = q[0];
  v.z = q[1];
  v.yaw = q[2];
  v.y0 = v.y = Math.max(0, groundAt(q[0], q[1], 0.5));
  v.vx = v.vz = 0;
  v.v = c.u;
  if (d < 3) v.spin += d / v.S.wr;
  v.steer = clamp(wrapA(way9().at(c.s - 12)[2] - q[2]) * 1.6, -0.6, 0.6);
}
function brain9(p, dt) {
  const c = p.c9;
  if (!c || !c.on) {
    p.sp = 0;
    if (p.st === 'walk' || p.st === 'dance') p.st = 'idle';
    return;
  }
  if (p.st === 'down') {
    if (p.at > 3) {
      p.st = 'idle';
      p.at = 0;
    }
    return;
  }
  const wob = p.dancer ? 0.28 * Math.sin(c.t * 0.9 + p.ph) : 0,
    q = way9().at(c.s + p.ds + (p.dancer ? 0.3 * Math.sin(c.t * 0.7 + p.ph * 2) : 0), p.lat + wob),
    dx = q[0] - p.x,
    dz = q[1] - p.z,
    d = hyp(dx, dz) || 1,
    want = d > 0.1 ? Math.min(2.6, 0.2 + d * 1.7) : 0;
  p.sp = damp(p.sp || 0, want, 6, dt);
  const s = Math.min(d, p.sp * dt);
  p.x += (dx / d) * s;
  p.z += (dz / d) * s;
  p.y = damp(p.y, Math.max(0, groundAt(p.x, p.z, p.y + 0.3)), 14, dt);
  const play = c.play && !c.dark;
  if (p.dancer && play && d < 1.6) {
    p.st = 'dance';
    p.yaw = dampA(p.yaw, q[2] + PI * (p.ph > 5 ? 1 : 0) + 1.1 * Math.sin(c.t * 0.8 + p.ph), 2.4, dt);
  } else {
    p.st = p.sp > 0.22 ? 'walk' : 'idle';
    p.yaw = dampA(p.yaw, q[2], 4, dt);
  }
}
/* the things they carry, Rani's flowers, the banner, the pool of light over the dancers */
HOOK.draw.push(() => {
  const c = MIS.c9;
  for (const k of ['ban9', 'deco9', 'gen9']) if (DEKO[k]) DEKO[k].visible = !!(c && c.men);
  if (!c || !c.men) return;
  const B = GU.uTime.value * BEAT9 * TAU;
  const put = (k, p, f, h, tip = 0) => {
    _e1.set(tip, p.yaw, 0, 'YXZ');
    _bA.set(0, 0, 0);
    const q = put.q || (put.q = new THREE.Quaternion());
    q.setFromEuler(_e1);
    CINE.show(k, p.x + Math.sin(p.yaw) * f, p.y + h, p.z + Math.cos(p.yaw) * f, q);
  };
  for (const p of c.men) {
    if (p.gone || !PEDS.includes(p)) continue;
    if (p.lamp) put(c.dark ? 'lampoff' : 'lampon', p, 0.2, 1.15);
    else if (p.inst === 'dhol') put('dhol', p, 0.27, 1.0 + (c.play && !c.dark ? 0.012 * Math.sin(B) : 0));
    else if (p.inst) put('bugle', p, 0.14, 1.5, -0.12);
    else if (p.tray) put('laddoo', p, 0.32, 1.04);
  }
  if (!DEKO.ban9) DEKO.ban9 = DEKO.flat('wed', 1.92, 0.6, true);
  {
    const [a, b] = c.flag,
      y = (a.y + b.y) / 2 + 1.62;
    DEKO.ban9.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
    DEKO.ban9.rotation.set(0.04 * Math.sin(GU.uTime.value * 2.1), way9().at(c.s)[2], 0, 'YXZ');
  }
  if (typeof fitGeo === 'function') {
    if (!DEKO.deco9 && !DEKO.no9) {
      let g = null;
      try {
        g = fitGeo('taxi', { garland: 1, lights: 1 });
      } catch (e) {
        /* no car models in the light game */
      }
      if (!g) DEKO.no9 = 1;
      else {
        const m = (DEKO.deco9 = new THREE.Mesh(g, MAT.kit));
        m.matrixAutoUpdate = false;
        m.frustumCulled = false;
        m.castShadow = true;
        m.layers.set(LAYER_DYN);
        scene.add(m);
      }
    }
    if (DEKO.deco9) {
      const v = c.v;
      _e1.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ');
      DEKO.deco9.matrix.compose(_v1.set(v.x, v.y, v.z), _bQ.setFromEuler(_e1), _bS.set(1, 1, 1));
      DEKO.deco9.matrixWorldNeedsUpdate = true;
    }
  }
  if (!DEKO.gen9) DEKO.gen9 = DEKO.model('genset', genset);
  {
    const p = c.gen,
      s = Math.sin(p.yaw),
      k = Math.cos(p.yaw);
    DEKO.gen9.position.set(p.x + s * 1.02, p.y + (c.dark ? 0 : 0.006 * Math.sin(GU.uTime.value * 60)), p.z + k * 1.02);
    DEKO.gen9.rotation.y = p.yaw;
  }
});
/* a diesel generator on a two-wheeled handcart */
function genset(g) {
  g.mat(K.timber, 0x8a6238, 0.65);
  g.box(-0.42, 0.52, -0.55, 0.42, 0.57, 0.55);
  for (const s of [-1, 1]) {
    g.tube(
      [
        [s * 0.36, 0.54, 0.5],
        [s * 0.36, 0.56, -0.55],
        [s * 0.33, 0.92, -1.02],
      ],
      0.024,
      6,
    );
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2).setPosition(s * 0.5, 0.36, 0.1));
    g.mat(K.rubber ?? K.plain, 0x23211f, 0.8);
    g.lathe(
      0,
      0,
      [
        [0.3, -0.03],
        [0.355, -0.03],
        [0.355, 0.03],
        [0.3, 0.03],
      ],
      22,
    );
    g.mat(K.metal, 0xb3241c, 0.5, 0.4);
    g.lathe(
      0,
      0,
      [
        [0.03, -0.05],
        [0.06, -0.03],
        [0.06, 0.03],
        [0.03, 0.05],
      ],
      10,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      g.tube(
        [
          [Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05],
          [Math.cos(a) * 0.31, 0, Math.sin(a) * 0.31],
        ],
        0.01,
        4,
      );
    }
    g.mtx(null);
    g.pop();
  }
  g.mat(K.metal, 0xb3341c, 0.45, 0.2);
  g.box(-0.3, 0.6, -0.36, 0.3, 1.02, 0.3);
  g.mat(K.metal, 0x2a2c2e, 0.5, 0.5);
  g.box(-0.24, 1.02, -0.3, 0.1, 1.12, 0.16);
  g.lathe(
    0.2,
    0.12,
    [
      [0.05, 1.02],
      [0.05, 1.34],
      [0.035, 1.36],
    ],
    10,
  );
  g.box(-0.34, 0.57, -0.4, 0.34, 0.61, 0.36);
  g.mat(K.metal, 0xc9cdd0, 0.3, 0.8);
  g.lathe(
    -0.12,
    0.31,
    [
      [0.001, 0.7],
      [0.09, 0.7],
      [0.09, 0.74],
      [0.001, 0.75],
    ],
    14,
  );
  g.mat(K.plain, 0xe8c23a, 0.6);
  g.tube(
    [
      [-0.12, 0.74, 0.33],
      [-0.12, 0.8, 0.37],
      [-0.05, 0.8, 0.37],
    ],
    0.012,
    5,
  );
  g.mat(K.plain, 0x17171a, 0.7);
  g.tube(
    [
      [0.3, 0.7, 0.2],
      [0.36, 0.6, 0.5],
      [0.3, 0.4, 0.9],
      [0.2, 0.1, 1.5],
    ],
    0.011,
    5,
  );
}
HOOK.load.push(() => {
  const h = headStep;
  headStep = function () {
    const c = MIS.c9;
    if (!c || !c.men || CINE.on || PL.on || c.dark || !headSpot || !headSpot.visible) return h();
    const q = way9().at(c.s - 5);
    headSpot.position.set(q[0], 7.5, q[1]);
    headSpot.target.position.set(q[0], 0, q[1] + 0.01);
    headSpot.angle = 0.78;
    headSpot.color.setRGB(1, 0.8, 0.52);
    headSpot.intensity = 46;
    CINE.lit = true;
  };
});
const clear9 = c => {
  if (typeof playTune === 'function') playTune(null);
  for (const p of c.men || []) {
    p.keep = false;
    p.hold = false;
    p.gone = true;
    p.c9 = null;
  }
  c.men = null;
  if (c.navra) {
    c.navra.leave();
    c.navra = null;
  }
  for (const p of c.folk || []) {
    p.keep = false;
    p.gone = true;
  }
  c.folk = null;
  for (const p of c.goons || [])
    if (!beaten(p)) {
      p.keep = false;
      p.gone = true;
    }
  c.goons = null;
  const v = c.v;
  if (v) {
    v.noEnter = false;
    v.driver = null;
    v.rider = null;
    v.ai = 'mine';
  }
  if (c.lorry && c.lorry !== PL.on) unprop(c.lorry);
  if (typeof TR !== 'undefined' && c.shut) for (const i of c.shut) TR.closed.delete(i);
  c.shut = null;
  MIS.c9 = null;
  MIS.acts = null;
  MIS.bar();
  if (typeof LIFE !== 'undefined' && LIFE.pose && LIFE.pose.st === 'dance') LIFE.pose = null;
};
/* the street belongs to them for an hour */
function shut9(c) {
  const W = way9();
  if (typeof TR !== 'undefined') {
    c.shut = [];
    for (const e of [W.e, W.l])
      if (!TR.closed.has(e.i)) {
        TR.closed.add(e.i);
        c.shut.push(e.i);
      }
  }
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const v = VEHS[i];
    if (v.keep || v === PL.on || v === GAME.taxi) continue;
    if (((v.e === W.e || v.e === W.l) && (v.ai === 'lane' || v.ai === 'dyn')) || hyp(v.x - W.at(40)[0], v.z - W.at(40)[1]) < 42) {
      if (v.park) {
        v.park.live = false;
      }
      VEHS.splice(i, 1);
    }
  }
  gridVehicles();
}
/* the galleries fill as the band comes nearer */
function folk9(c) {
  const N = niwas(),
    A = (c.folk = []);
  for (let i = 0; i < 6 + Q.level * 3; i++) {
    const n = 1 + (i % 3),
      l = -N.w * 0.42 + ((i * 2.37) % (N.w * 0.84)),
      q = N.gal(l, n, 0.52),
      p = newPerson(RNG(700 + i * 31), i % 2, q[0], q[2], q[1], N.yaw + ((i % 3) - 1) * 0.2);
    if (N.b.fl !== undefined && n >= N.b.fl) continue;
    p.o.phone = 0;
    p.o.umb = p.o.prop = null;
    Object.assign(p, {
      hold: true,
      keep: true,
      y: q[2],
      y0: q[2],
      hp: 1e4,
      onWalk: true,
      brain: (w, dt) => {
        w.y = w.y0;
        w.sp = 0;
        w.st = c.dark ? 'idle' : c.s > END9() - 45 ? ((w.id + ((GU.uTime.value / 5) | 0)) % 3 ? 'wave' : 'cheer') : 'idle';
      },
    });
    PEDS.push(p);
    A.push(p);
  }
}
SCN.m9_open = {
  /* a quarter past seven on Marine Drive: marigolds on Rani, nerves on the back seat */
  place(S, c) {
    const W = way9(),
      v0 = PL.on;
    if (v0) exitVehicle(true);
    S.sky({ h: 19.35, rain: 0, cover: 0.25 });
    if (!c.men) {
      S.go(...W.at(20, 6));
      shut9(c);
      troupe9(c, 24);
      MIS.c9 = c;
    }
    S.c9 = c;
    const v = c.v;
    S.set(v.x, v.z, 9);
    S.set(...W.at(c.s - 4), 10);
    const F = (S.F = spotAt(v.x, v.z, v.yaw)),
      h = v.S;
    c.navra.look = undefined;
    S.use('navra', c.navra);
    for (const p of c.men)
      if (p.who === 'tai') {
        p.gone = true;
        p.keep = false;
      }
    c.men = c.men.filter(p => p.who !== 'tai');
    const t = S.cast('tai', ...F(h.hw + 1.0, 1.35), 0),
      r = S.hero(...F(h.hw + 0.75, -0.35), 0),
      k = S.cast('kaku', ...F(h.hw + 1.75, 0.35), 0);
    t.turn(r);
    r.turn(t);
    k.turn(r);
    t.hold('L', 'ledger');
    S.side = 1;
  },
  *run(S, c) {
    const { tai: t, raghu: r, kaku: k, navra: n } = S.A,
      F = S.F,
      v = c.v,
      h = v.S,
      W = way9();
    S.other = q => (q === r ? S.with || t : r);
    S.cut(
      S.wide(atH(W.at(c.s + 9, 2.6), 1.5), atH(W.at(c.s - 5), 1.35), {
        p2: atH(W.at(c.s + 5, 3.4), 1.7),
        d: 7,
        fov: 46,
        see: [],
        name: 'the wedding',
      }),
    );
    S.card();
    S.sfx('band');
    if (typeof playTune === 'function') playTune('baraat', v.x, v.z, 60);
    yield 3.0;
    if (typeof playTune === 'function') playTune(null);
    yield* S.say(
      'tai',
      [
        'Karnik’s paper says: forty-seven rooms, nobody living there. At eight the municipal inspector comes to see if that is true.',
        'कर्णिक का काग़ज़ कहता है, सैंतालीस कमरे, रहता कोई नहीं। आठ बजे म्युनिसिपालिटी का इंस्पेक्टर देखने आ रहा है, सच है या नहीं।',
        'कर्णिकचा कागद म्हणतो, सत्तेचाळीस खोल्या, राहत कोणी नाही. आठ वाजता पालिकेचा इन्स्पेक्टर बघायला येतोय, खरं आहे का ते.',
      ],
      { to: 'raghu', k: 'over' },
    );
    yield* S.say('raghu', ['And what will he see?', 'और उसे क्या दिखेगा?', 'आणि त्याला काय दिसेल?'], { to: 'tai', k: 'close' });
    yield* S.say('tai', ['Three hundred relatives and a brass band.', 'तीन सौ रिश्तेदार और एक ब्रास बैंड।', 'तीनशे नातेवाईक आणि एक ब्रास बँड.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.4,
    });
    n.look = r;
    yield* S.say(
      'navra',
      [
        'Arjun bhau. My knees are dancing already. Is that normal?',
        'अर्जुन भाऊ। मेरे घुटने अभी से नाच रहे हैं। ये नॉर्मल है?',
        'अर्जुन भाऊ. माझे गुडघे आत्ताच नाचायला लागलेत. हे नॉर्मल आहे का?',
      ],
      { shot: S.car(v, [h.hw + 0.7, 1.22, h.drv[2] + 0.3], n, { fov: 26, dof: 0.9, foc: n, low: 0.05, name: 'the groom' }) },
    );
    n.look = undefined;
    yield* S.say(
      'raghu',
      [
        'That is only Rani, Mahesh. She has no springs left.',
        'वो तो रानी है, महेश। उसके स्प्रिंग बचे ही नहीं।',
        'ती राणी आहे, महेश. तिचे स्प्रिंगच उरले नाहीत.',
      ],
      { to: 'tai', shot: S.close(r, null, { d: 1.6, ang: 0.4 }), gap: 0.3 },
    );
    S.with = k;
    r.turn(k);
    yield* S.say(
      'kaku',
      [
        'And if somebody comes to make trouble, make him dance. A man who is dancing cannot hit.',
        'और कोई झगड़ा करने आए, तो उसे नचा दे। जो नाच रहा है, वो मार नहीं सकता।',
        'आणि कोणी भांडायला आलं, तर त्याला नाचव. जो नाचतोय, तो मारू शकत नाही.',
      ],
      { to: 'raghu', k: 'close', g: 'nod' },
    );
    yield* S.say('raghu', ['And if he cannot dance, Kaku?', 'और उसे नाचना न आता हो तो, काकू?', 'आणि त्याला नाचता येत नसेल तर, काकू?'], {
      to: 'kaku',
      k: 'over',
    });
    yield* S.say(
      'kaku',
      ['Nobody can, my child. Look at Pinto.', 'किसी को नहीं आता, बेटा। पिंटो को देख।', 'कोणालाच येत नाही, बाळा. पिंटोला बघ.'],
      { to: 'raghu', k: 'close' },
    );
    {
      const p = c.men.find(q => q.who === 'pinto');
      c.play = true;
      if (typeof playTune === 'function') playTune('baraat', v.x, v.z, 60);
      if (p) {
        S.cut(
          S.wide(
            () => [p.x + Math.sin(W.at(c.s)[2]) * 3.4, 1.5, p.z + Math.cos(W.at(c.s)[2]) * 3.4],
            () => [p.x, 1.15, p.z],
            { fov: 32, raw: 1, name: 'pinto dances' },
          ),
        );
        yield 2.8;
      }
    }
  },
  end(S, c) {
    const W = way9();
    if (!c.men) {
      if (PL.on) exitVehicle(true);
      placePlayer(...W.at(20, 5));
      shut9(c);
      troupe9(c, 24);
    }
    const q = W.at(c.s - 3, 4.2);
    placePlayer(q[0], q[1], q[2]);
    S.yaw = q[2];
    c.go = true;
    S.stay(19.4);
  },
};
/* the men who came to stop it. Until somebody hits them they only stand there and are in the way */
function goon9(p, dt) {
  const c = p.c9;
  if (p.st === 'down' || p.mad) {
    p.brain = foeBrain;
    if (c && !c.fight) {
      c.fight = true;
      for (const q of c.goons || []) if (!q.dz && !beaten(q)) matter(q);
    }
    matter(p);
    foeBrain(p, dt);
    return;
  }
  if (p.dz) {
    p.dancer = 1;
    p.who = p.who || 'boy1';
    brain9(p, dt);
    return;
  }
  const q = way9().at(c.s + 2.6 + (p.gi === 1 ? 0.5 : 0), (p.gi - 1) * 1.35),
    dx = q[0] - p.x,
    dz = q[1] - p.z,
    d = hyp(dx, dz) || 1;
  p.sp = damp(p.sp || 0, d > 0.15 ? Math.min(2.2, d) : 0, 6, dt);
  p.x += (dx / d) * Math.min(d, p.sp * dt);
  p.z += (dz / d) * Math.min(d, p.sp * dt);
  p.y = damp(p.y, Math.max(0, groundAt(p.x, p.z, p.y + 0.3)), 14, dt);
  p.st = p.sp > 0.3 ? 'walk' : p.gi === 1 ? 'talk' : 'idle';
  p.yaw = dampA(p.yaw, p.sp > 0.4 ? Math.atan2(dx, dz) : q[2] + PI, 6, dt);
}
const TALK9 = [
  [
    'raghu',
    [
      'Slowly, slowly. The longer it takes, the more married he is.',
      'धीरे, धीरे। जितना टाइम लगेगा, उतनी पक्की शादी।',
      'हळू, हळू. जितका वेळ लागेल, तितकं पक्कं लग्न.',
    ],
  ],
  [
    'pinto',
    [
      'Arjun! Look at my left leg! I did not teach it that!',
      'अर्जुन! मेरा बायाँ पैर देख! ये मैंने नहीं सिखाया इसे!',
      'अर्जुन! माझा डावा पाय बघ! हे मी त्याला शिकवलं नाही!',
    ],
  ],
  [
    'tai',
    [
      'Every window in the lane is awake. Good. Let him count.',
      'गली की हर खिड़की जाग रही है। अच्छा है। गिनने दो उसे।',
      'गल्लीतली प्रत्येक खिडकी जागी आहे. बरं झालं. मोजू दे त्याला.',
    ],
  ],
];
function* walk9(c) {
  const W = way9(),
    E = END9();
  let res = null,
    talk = 7,
    n = 0,
    near = 0;
  c.t = 0;
  c.play = true;
  c.mood = c.mood ?? 0.8;
  c.all = 330 * tune.mission_time;
  c.left = c.left ?? c.all;
  MIS.hour(19.5);
  const mk = marker(PL.x, PL.z, { icon: 'M', label: 'The wedding', r: 0.001, hide: true }),
    T = { goons: c.s > 60, lorry: c.s > 96, dark: false };
  MIS.peak = 0;
  if (!c.folk) folk9(c);
  const mid = () => W.at(c.s - 6),
    at = (a, r) => !PL.on && hyp(PL.x - a[0], PL.z - a[1]) < r;
  let pull = 0,
    ph = 0,
    show = 0;
  MIS.acts = [
    () => {
      for (const g of c.goons || [])
        if (!g.dz && !g.mad && !beaten(g) && at([g.x, g.z], 1.9))
          return {
            txt: c.mood > 0.3 ? 'Pull him into the dance' : 'He will not dance to a tired band',
            fn: () => {
              if (c.mood <= 0.3) {
                SND.ui(0);
                return;
              }
              c.mood = Math.max(0.1, c.mood - 0.06);
              g.dz = 1;
              g.lat = (g.gi - 1) * 0.9;
              g.ds = -1.4 - g.gi * 0.5;
              g.ph = rng() * 9;
              SUBS.show(
                'boy1',
                [
                  [
                    'What are you ... no ... my shoulder does not go that way!',
                    'क्या कर रहा ... नहीं ... कंधा उधर नहीं जाता मेरा!',
                    'काय करतोस ... नको ... माझा खांदा तिकडे जात नाही!',
                  ],
                  ['Only one minute. Only until the chorus.', 'बस एक मिनट। बस मुखड़े तक।', 'फक्त एक मिनिट. फक्त मुखड्यापर्यंत.'],
                  ['My mother must not see this!', 'मेरी माँ को पता नहीं चलना चाहिए!', 'माझ्या आईला हे कळता कामा नये!'],
                ][g.gi % 3],
              );
            },
          };
      return null;
    },
    () =>
      c.dark && at([c.gen.x + Math.sin(c.gen.yaw), c.gen.z + Math.cos(c.gen.yaw)], 2.3)
        ? {
            txt: 'Pull the starter',
            fn: () => {
              const k = 0.5 - 0.5 * Math.cos(ph);
              if (k > 0.72) {
                pull++;
                SFX('gen');
                SND.jingle('blip');
              } else {
                pull = Math.max(0, pull - 1);
                SND.thud(0.4);
              }
              show = 1;
            },
          }
        : null,
    () =>
      c.play && !c.dark && !PL.on && at(mid(), 6.5) && !(typeof LIFE !== 'undefined' && LIFE.pose)
        ? {
            txt: 'Dance',
            fn: () => {
              if (typeof LIFE !== 'undefined') {
                LIFE.pose = { st: 'dance', p: [PL.x, PL.y, PL.z, PL.yaw] };
                c.jig = 4.2;
              }
              c.mood = Math.min(1, c.mood + 0.16);
            },
          }
        : null,
  ];
  yield dt => {
    c.t += dt;
    c.left -= dt;
    MIS.day(20 - 0.6 * sat(c.left / c.all));
    const hold = [],
      m0 = mid(),
      dP = hyp(PL.x - m0[0], PL.z - m0[1]);
    if (c.jig > 0) {
      c.jig -= dt;
      if (LIFE.pose && LIFE.pose.p) LIFE.pose.p[3] += dt * 0.8;
      if (c.jig <= 0 || PL.on || IN.mx || IN.my) {
        c.jig = 0;
        if (LIFE.pose && LIFE.pose.st === 'dance') LIFE.pose = null;
      }
    }
    /* first: three men in black who were not invited */ if (!T.goons && c.s > 46) {
      T.goons = true;
      const t = TURF.reduce((a, q) => (hyp(q.ax - m0[0], q.az - m0[1]) < hyp(a.ax - m0[0], a.az - m0[1]) ? q : a)),
        L = (c.goons = []);
      for (let i = 0; i < 3; i++) {
        const q = W.at(c.s + 15 + i, 7 - i),
          g = makeFoe(t, q[0], q[1], { hp: 34, arm: 0 });
        g.brain = goon9;
        g.c9 = c;
        g.gi = i;
        g.weapon = null;
        L.push(g);
      }
      SUBS.show('boy2', [
        'Stop the music! This road is closed. By order of Navkinara.',
        'म्यूज़िक बंद करो! ये रास्ता बंद है। नवकिनारा का ऑर्डर।',
        'संगीत बंद करा! हा रस्ता बंद आहे. नवकिनाराचा आदेश.',
      ]);
      UI.hint('Pull them into the dance, or chase them off. A tired band helps nobody: dance with them when the mood sinks');
    }
    if (c.goons) MIS.danced = c.goons.filter(g => g.dz && !beaten(g)).length;
    if (c.goons && c.goons.some(g => !g.dz && !beaten(g))) hold.push('goons');
    /* second: a lorry in the mouth of the lane, and nobody in it */ if (!T.lorry && c.s > 72) {
      T.lorry = true;
      const q = W.at(107),
        v = (c.lorry = prop_(
          VEH.truck ? 'truck' : 'tempo',
          { x: q[0], z: q[1], yaw: q[2] + PI },
          { noEnter: false, lights: 0, driver: null },
        ));
      v.y0 = v.y = Math.max(0, groundAt(q[0], q[1], 0.5));
      c.lm = marker(q[0], q[1], { icon: 'M', label: 'Lorry in the lane', r: 2 });
      SUBS.show('tai', [
        'There is a lorry standing in our lane, and no driver. How very polite.',
        'अपनी गली में एक ट्रक खड़ा है, और ड्राइवर ग़ायब। क्या शराफ़त है।',
        'आपल्या गल्लीत एक ट्रक उभा आहे, आणि ड्रायव्हर गायब. काय सभ्यपणा आहे.',
      ]);
    }
    if (c.lorry && !c.cleared) {
      const v = c.lorry,
        q = W.at(107),
        far = Math.min(
          hyp(v.x - q[0], v.z - q[1]),
          ...[88, 96, 104, 114, 124].map(s => {
            const a = W.at(s);
            return hyp(v.x - a[0], v.z - a[1]) + 4;
          }),
        );
      c.lm.x = v.x;
      c.lm.z = v.z;
      c.lm.hide = PL.on === v;
      if (v.wrecked) c.push = (c.push || 0) + dt;
      if (c.push > 6) {
        if (PL.on === v) exitVehicle(true);
        unprop(v);
        SUBS.show('tai', [
          'Everybody push! One, two, and away with it!',
          'सब मिल के धक्का दो! एक, दो, और हट गया!',
          'सगळे मिळून धक्का द्या! एक, दोन, आणि गेला बाजूला!',
        ]);
      }
      if (far > 21 || v.gone || !VEHS.includes(v)) {
        c.cleared = true;
        unmark(c.lm);
        SND.jingle('blip');
        v.keep = false;
        if (c.cp) c.cp();
      } else if (c.s > 78) hold.push('lorry');
    }
    /* third: the dark */ if (!T.dark && c.s > 131) {
      T.dark = c.dark = true;
      pull = 0;
      SFX('thud');
      SUBS.cap(['the generator dies', 'जनरेटर बंद पड़ता है', 'जनरेटर बंद पडतो']);
      SUBS.show('pinto', ['Who switched off the wedding?', 'शादी किसने बंद कर दी?', 'लग्न कोणी बंद केलं?']);
      c.gm = marker(c.gen.x, c.gen.z, { icon: 'M', label: 'Generator', r: 1.5 });
    }
    if (c.dark) {
      ph += dt * TAU * 0.62;
      hold.push('dark');
      if (pull >= 3) {
        c.dark = false;
        unmark(c.gm);
        SND.jingle('money');
        SUBS.show('tai', [
          'And there was light. And there was the trumpet, sadly.',
          'और रोशनी आ गई। और अफ़सोस, तुरही भी।',
          'आणि उजेड आला. आणि दुर्दैवाने तुतारीही.',
        ]);
      }
    }
    c.go = !hold.length;
    const v = c.go ? 0.98 + 0.25 * c.mood : 0;
    c.u = damp(c.u, v, 1.6, dt);
    c.s = Math.min(E, c.s + c.u * dt);
    rani9(c, dt);
    c.play = !hold.includes('dark') && !(hold.includes('goons') && !(c.goons || []).some(g => g.dz) && c.mood < 0.12);
    c.mood = sat(c.mood + (hold.includes('dark') ? -0.022 : hold.length ? -0.013 : 0.01) * dt);
    MIS.peak = Math.max(MIS.peak, 1 - c.mood);
    if (typeof playTune === 'function') {
      if (c.play && TUNES.on === null) playTune('baraat', m0[0], m0[1], 75);
      else if (!c.play && TUNES.on) playTune(null);
      if (TUNES.on) {
        TUNES.on.x = m0[0];
        TUNES.on.z = m0[1];
      }
    }
    MIS.bar(
      [c.mood, ['Mood', 'जोश', 'जोश']],
      c.dark && (at([c.gen.x, c.gen.z], 6) || show)
        ? [0.5 - 0.5 * Math.cos(ph), ['Pull when full  ' + pull + '/3', 'भरने पर खींचो  ' + pull + '/3', 'भरल्यावर ओढ  ' + pull + '/3']]
        : null,
    );
    UI.obj(
      (hold[0] === 'goons'
        ? 'Get the three uninvited guests out of the way'
        : hold[0] === 'lorry'
          ? PL.on === c.lorry
            ? 'Drive the lorry away along Marine Drive'
            : 'Move the lorry out of the lane'
          : hold[0] === 'dark'
            ? 'Start the generator, at the very end'
            : 'Bring the wedding home  ·  ' + Math.round(E - c.s) + ' m') +
        '  ·  inspector in ' +
        fmtT(Math.max(0, c.left)),
    );
    if ((talk -= dt) < 0 && !hold.length && n < TALK9.length && !UI.talking) {
      SUBS.show(...TALK9[n++]);
      talk = 26;
    }
    near = dP > 120 ? near + dt : 0;
    if (near > 14) {
      res = 'You left the wedding alone';
      return true;
    }
    if (c.mood <= 0) {
      res = 'The band has packed up and gone home';
      return true;
    }
    if (c.left < 0) {
      res = 'The inspector found an empty lane';
      return true;
    }
    if (c.v.gone || c.v.hp <= 0) {
      res = 'Rani is broken, and the groom is walking';
      return true;
    }
    return c.s >= E - 0.3;
  };
  unmark(mk);
  if (c.lm) unmark(c.lm);
  if (c.gm) unmark(c.gm);
  MIS.acts = null;
  MIS.bar();
  UI.obj('');
  if (c.jig && typeof LIFE !== 'undefined') LIFE.pose = null;
  return res;
}
SCN.m9_end = {
  /* he has a form with one box to tick, and somebody keeps putting laddoos into him */
  place(S, c) {
    const N = niwas(),
      F = (S.F = N.F);
    if (PL.on) exitVehicle(true);
    S.sky({ h: 20.05, rain: 0, cover: 0.25 });
    if (hyp(PL.x - N.x, PL.z - N.z) > 50) S.go(...F(2, 9));
    S.set(...F(0, 5), 8);
    c.dark = false;
    c.play = true;
    const i = S.cast('insp', ...F(0.9, 4.0), 0),
      k = S.cast('kaku', ...F(-0.45, 4.3), 0),
      t = S.cast('tai', ...F(1.9, 5.3), 0),
      r = S.hero(...F(0.35, 5.75), 0);
    i.hold('L', 'clip');
    k.hold('R', 'laddoo', 'tray');
    k.turn(i);
    i.turn(N.F(0, 0));
    i.look = atH(F(-2, 0.5), N.y(3) + 1);
    t.turn(i);
    r.turn(i);
    if (c.navra) {
      c.navra.leave();
      c.navra = null;
    }
    const g = S.cast('navra', ...F(-2.6, 3.2), N.yaw),
      b = S.cast('navri', ...F(-3.5, 3.1), N.yaw);
    g.turn(b);
    b.turn(g);
    S.side = 1;
    if (!DEKO.bulb9) DEKO.bulb9 = DEKO.model('bulbs', q => bulbs9(q));
    S.piece(DEKO.bulb9, N.x, 0, N.z, N.yaw);
  },
  *run(S, c) {
    const { insp: i, kaku: k, tai: t, raghu: r, navra: g } = S.A,
      F = S.F,
      N = niwas();
    S.other = q => (q === i ? k : i);
    if (typeof playTune === 'function') playTune('baraat', ...F(0, 14), 70);
    S.cut(
      S.wide(atH(F(5.6, 17), 1.6), atH(F(-1.5, 0), 6.6), {
        p2: atH(F(4.2, 14), 1.7),
        l2: atH(F(-1, 0.4), 5.4),
        d: 6,
        fov: 50,
        see: [],
        name: 'the house is awake',
      }),
    );
    for (let q = 0; q < 6; q++)
      S.later(0.3 + q * 0.75, () => {
        const [x, z] = F(-14 + q * 5, -16);
        burst('fw', x, 34 + (q % 3) * 5, z, 34, FWC[q % FWC.length]);
        SND.thud(0.5);
      });
    yield 4.6;
    if (typeof playTune === 'function') playTune(null);
    yield* S.say('insp', ['It says here: “uninhabited”.', 'यहाँ लिखा है: “कोई नहीं रहता”।', 'इथे लिहिलंय: “निर्जन”.'], {
      to: 'kaku',
      k: 'close',
    });
    i.look = undefined;
    i.turn(k);
    yield* S.say(
      'kaku',
      [
        'Eh? I am in room six. You must say it twice.',
        'क्या? मैं छह नंबर वाली हूँ। दो बार बोलना पड़ता है।',
        'काय? मी सहा नंबरची. दोनदा बोलावं लागतं.',
      ],
      { to: 'insp', k: 'close' },
    );
    yield* S.say('insp', ['Uninhab ...', 'कोई नहीं ...', 'निर्ज ...'], { to: 'kaku', k: 'close', gap: -0.1 });
    k.g('give', { d: 1.1 });
    S.sfx('thud', ['a laddoo arrives', 'लड्डू पहुँच गया', 'लाडू पोचला']);
    i.look = [k.x, 1.0, k.z];
    yield 0.5;
    S.cut(S.two(k, i, { d: 1.9 }));
    yield* S.say(
      'kaku',
      ['Eat. You look like an empty building yourself.', 'खा। तू ख़ुद ख़ाली इमारत जैसा दिख रहा है।', 'खा. तूच रिकाम्या इमारतीसारखा दिसतोयस.'],
      { to: 'insp', stay: 1, gap: 0.5 },
    );
    i.look = undefined;
    if (!DEKO.proof) DEKO.proof = DEKO.flat('proof', 0.22, 0.183);
    {
      const q = F(0.98, 4.42);
      S.piece(DEKO.proof, q[0], 1.17, q[1], N.yaw + 0.1, -0.75);
      S.cut(
        S.wide(atH(F(1.05, 4.86), 1.52), [q[0], 1.17, q[1]], {
          p2: atH(F(1.0, 4.76), 1.44),
          d: 3,
          fov: 26,
          raw: 1,
          lamp: [atH(F(1.3, 4.95), 2.05), [q[0], 1.17, q[1]], 1.8],
          name: 'the form',
        }),
      );
      S.sfx('paper');
    }
    yield 2.3;
    DEKO.proof.visible = false;
    yield* S.say(
      'insp',
      [
        'Forty-seven rooms. All occupied. ... Very occupied.',
        'सैंतालीस कमरे। सब में लोग रहते हैं। ... कुछ ज़्यादा ही रहते हैं।',
        'सत्तेचाळीस खोल्या. सर्व राहत्या. ... जरा जास्तच राहत्या.',
      ],
      { to: 'kaku', k: 'over', gap: 0.3 },
    );
    S.cut(S.wide(atH(F(-5.6, 7.0), 1.6), g, { fov: 32, dof: 0.8, foc: g, low: 0.15, name: 'asha and mahesh' }));
    g.g('nod');
    yield 1.6;
    r.turn(t);
    t.turn(r);
    S.other = q => (q === r ? t : r);
    yield* S.say(
      'tai',
      [
        'Go outside for a moment, Arjun. There is somebody at the corner who does not dare to come in.',
        'ज़रा बाहर जा, अर्जुन। मोड़ पे कोई खड़ा है, जो अंदर आने की हिम्मत नहीं कर रहा।',
        'जरा बाहेर जा, अर्जुन. कोपऱ्यावर कोणीतरी उभं आहे, आत यायचं धाडस होत नाहीये त्याला.',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
  },
  end(S, c) {},
};
/* strings of coloured lamps from the eaves to the ground, and three across the lane */
function bulbs9(g) {
  const N = niwas(),
    top = N.y(N.b.fl || 3) + 0.6,
    L = [];
  for (let i = 0; i <= 10; i++) {
    const l = -N.w * 0.46 + i * N.w * 0.092;
    L.push([[l, top, 1.15], [l + 0.1, 3.0, 1.22], 0.05]);
  }
  for (const [a, h] of [
    [3.5, 5.6],
    [9, 5.9],
    [15, 6.1],
  ])
    L.push([[-7.5, h, a], [7.5, h + 0.3, a + 0.6], 0.9]);
  const C = [0xffb43a, 0xff5a3c, 0x59c46a, 0x4a9fe8, 0xff7ab8];
  L.forEach(([a, b, sag], j) => {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.34),
      P = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]);
    }
    g.mat(K.plain, 0x18301c, 0.6);
    g.tube(P, 0.006, 3);
    P.forEach((p, i) => {
      g.mat(K.plain, C[(i + j) % 5], 0.25, 0, 1);
      g.dome(p[0], p[1] - 0.035, p[2], 0.026, 0.045, 6, 3);
    });
  });
}
SCN.m9_vicky = {
  firm: 1,
  /* the corner of the lane, under the last lamp, with the music behind him */
  place(S, c) {
    const W = way9(),
      q = W.at(94, 2.2),
      y = W.at(99)[2];
    S.go(q[0], q[1]);
    S.sky({ h: 20.6, rain: 0, cover: 0.45 });
    clear9(c);
    const F = (S.F = spotAt(q[0], q[1], y));
    S.set(...F(0, 0), 7);
    const v = (S.v = ensureTaxi());
    mendVehicle(v);
    v.hp = 100;
    v.driver = v.rider = null;
    S.park(v, ...F(3.0, -4.2), W.at(80)[2]);
    v.ai = 'mine';
    v.lights = 0;
    S.hero(...F(0.5, 0.9), 0);
    const k = S.cast('vicky', ...F(-0.55, 0.1), 0);
    k.turn(S.A.raghu);
    S.A.raghu.turn(k);
    k.g('pocket');
    S.side = -1;
    if (typeof playTune === 'function') playTune('baraat', ...W.at(168), 95);
  },
  *run(S, c) {
    const r = S.A.raghu,
      k = S.A.vicky,
      F = S.F,
      W = way9();
    S.cut(
      S.wide(atH(F(-3.6, 3.4), 1.6), atH(F(0, 0.5), 1.35), { p2: atH(F(-3.0, 3.0), 1.55), d: 6, fov: 38, see: [r, k], name: 'the corner' }),
    );
    SCORE.play('sad');
    yield 1.2;
    yield* S.say(
      'vicky',
      [
        'You still dance like a man looking for his keys.',
        'तू आज भी ऐसे नाचता है, जैसे चाबी ढूँढ रहा हो।',
        'तू अजूनही चावी शोधत असल्यासारखा नाचतोस.',
      ],
      { k: 'over' },
    );
    yield* S.say(
      'raghu',
      [
        'And you still stand outside and count who goes in.',
        'और तू आज भी बाहर खड़ा गिनता है, कौन अंदर गया।',
        'आणि तू अजूनही बाहेर उभा राहून मोजतोस, कोण आत गेलं.',
      ],
      { k: 'over', gap: 0.4 },
    );
    yield* S.say(
      'vicky',
      [
        'He offers a new taxi, Arjun. With air-conditioning. A room with a lift for every one of the old ones. You only have to stop.',
        'वो नई टैक्सी दे रहे हैं, अर्जुन। एसी वाली। हर बुज़ुर्ग को लिफ़्ट वाला कमरा। तुझे बस रुकना है।',
        'ते नवी टॅक्सी देतायत, अर्जुन. एसीवाली. प्रत्येक म्हाताऱ्याला लिफ्टवाली खोली. तुला फक्त थांबायचंय.',
      ],
      { k: 'close' },
    );
    yield* S.say(
      'raghu',
      [
        'And your mother’s room? What does he write beside twelve?',
        'और तेरी माँ का कमरा? बारह के आगे वो क्या लिखते हैं?',
        'आणि तुझ्या आईची खोली? बारापुढे ते काय लिहितात?',
      ],
      { k: 'close', gap: 0.5 },
    );
    S.cut(S.close(k, r, { d: 1.45, push: 0.1, fov: 22 }));
    S.focus = k;
    const p = yield* S.choose(
      'vicky',
      ['Six years. And there he stands.', 'छह साल। और सामने खड़ा है वो।', 'सहा वर्षं. आणि समोर उभा आहे तो.'],
      [
        [
          'listen',
          ['Come in and eat something first.', 'पहले अंदर आ, कुछ खा ले।', 'आधी आत ये, काहीतरी खा.'],
          ['The door was never locked', 'दरवाज़ा कभी बंद नहीं था', 'दार कधी बंद नव्हतंच'],
        ],
        [
          'leave',
          ['Go home, Vicky. If you still have one.', 'घर जा, विकी। अगर अब भी है तो।', 'घरी जा, विकी. अजून असेल तर.'],
          ['Six years are six years', 'छह साल, छह साल होते हैं', 'सहा वर्षं म्हणजे सहा वर्षं'],
        ],
      ],
    );
    if (p === 'listen') {
      yield* S.say(
        'raghu',
        [
          'Come in and eat something first. Nobody fights on an empty stomach in this house.',
          'पहले अंदर आ, कुछ खा ले। इस घर में ख़ाली पेट कोई नहीं लड़ता।',
          'आधी आत ये, काहीतरी खा. या घरात रिकाम्या पोटी कोणी भांडत नाही.',
        ],
        { k: 'over', gap: 0.5 },
      );
      k.look = [r.x, 0.9, r.z];
      yield 0.6;
      k.look = undefined;
      yield* S.say('vicky', ['... I cannot. Not in this shirt.', '... नहीं आ सकता। इस शर्ट में नहीं।', '... नाही येऊ शकत. या शर्टात नाही.'], {
        k: 'close',
        gap: 0.6,
      });
      yield* S.say(
        'vicky',
        [
          'Arjun. Do not leave Rani on the road tonight.',
          'अर्जुन। आज रात रानी को सड़क पर मत छोड़ना।',
          'अर्जुन. आज रात्री राणीला रस्त्यावर सोडू नकोस.',
        ],
        { shot: S.close(k, r, { d: 1.3, push: 0.06, fov: 21 }), gap: 0.4 },
      );
      k.walk([F(-2.6, -1.6), F(-3.4, -9)], { sp: 1.7 });
      r.look = k;
      S.cut(S.past(r, atH(F(-3, -6), 1.3), { fov: 34, name: 'he goes' }));
      yield 1.6;
      S.sfx('smash', ['glass breaks, close by', 'पास ही काँच टूटता है', 'जवळच काच फुटते']);
      r.look = [S.v.x, 1, S.v.z];
      yield 0.9;
    } else {
      yield* S.say('raghu', ['Go home, Vicky. If you still have one.', 'घर जा, विकी। अगर अब भी है तो।', 'घरी जा, विकी. अजून असेल तर.'], {
        k: 'close',
        gap: 0.7,
      });
      k.look = [r.x, 0.8, r.z];
      yield 0.5;
      yield* S.say(
        'vicky',
        ['There was one more thing. ... No. Good night.', 'एक बात और थी। ... नहीं। शुभ रात्रि।', 'एक गोष्ट होती अजून. ... नको. शुभ रात्री.'],
        { k: 'close', gap: 0.3 },
      );
      k.walk([F(-2.6, -1.6), F(-3.4, -9)], { sp: 1.6 });
      S.cut(S.past(r, atH(F(-3, -6), 1.3), { fov: 34, name: 'he goes' }));
      yield 2.2;
    }
    /* two in the morning */ yield* S.dip(() => {
      if (typeof playTune === 'function') playTune(null);
      if (S.A.vicky) {
        S.own.splice(S.own.indexOf(k), 1);
        k.leave();
        delete S.A.vicky;
      }
      S.sky({ h: p === 'listen' ? 20.8 : 2.2, rain: p === 'listen' ? 0 : 0.25, cover: 0.6 });
      wreck9(S);
      const v = S.v,
        q = (x, z) => toWorld(v, x, z),
        a = q(v.S.hw + 1.9, 1.2),
        K = v.keep;
      /* the set moves along to her */ v.keep = true;
      S.set(...q(v.S.hw + 1.4, 2.2), 7);
      v.keep = K;
      r.put(a[0], a[1], 0);
      r.turn(v);
      r.look = [v.x, 1.0, v.z];
      S.cut(
        S.wide(atH(q(v.S.hw + 3.2, 5.2), 1.45), atH(q(0.3, 0.3), 0.95), {
          p2: atH(q(v.S.hw + 2.7, 4.4), 1.4),
          d: 8,
          fov: 40,
          see: [r],
          name: 'what they did to her',
        }),
      );
      SCORE.play('sad');
    });
    yield 2.6;
    {
      const v = S.v,
        a = toWorld(v, v.S.hw + 0.62, 1.0);
      r.walk(a[0], a[1], { sp: 0.7, yaw: v.yaw - PI / 2 });
      yield 1.6;
      r.g('down', { d: 1e3 });
      S.cut(
        S.wide(atH(toWorld(v, v.S.hw + 2.3, 2.7), 1.25), r, {
          p2: atH(toWorld(v, v.S.hw + 2.0, 2.4), 1.22),
          d: 6,
          fov: 27,
          dof: 0.9,
          foc: r,
          low: 0.15,
          name: 'raghu and rani',
        }),
      );
      yield 1.4;
    }
    yield* S.say(
      'raghu',
      [
        'Thirty-one years. Not one scratch she did not earn.',
        'इकतीस साल। हर खरोंच उसकी कमाई हुई थी।',
        'एकतीस वर्षं. प्रत्येक ओरखडा तिने कमावलेला होता.',
      ],
      { stay: 1, gap: 1.0 },
    );
    r.drop();
    const s = S.cast('salim', ...toWorld(S.v, S.v.S.hw + 3.4, -0.6), 0);
    s.turn(r);
    s.walk(...toWorld(S.v, S.v.S.hw + 1.7, 0.2), { sp: 1.1, yaw: Math.atan2(r.x - s.x, r.z - s.z) });
    r.turn(s);
    yield* S.say(
      'salim',
      [
        'Take my cab tomorrow. The meter jumps, the horn is honest.',
        'कल मेरी टैक्सी ले जा। मीटर उछलता है, हॉर्न ईमानदार है।',
        'उद्या माझी टॅक्सी घेऊन जा. मीटर उडी मारतो, हॉर्न प्रामाणिक आहे.',
      ],
      { to: 'raghu', shot: S.two(r, s, { d: 2.4 }) },
    );
    s.hold('R', 'key');
    s.g('give', { d: 1.6 });
    yield 1.5;
  },
  end(S, c) {
    const p = (S.pick && S.pick.vicky) || (window.PICK && window.PICK.vicky) || 'listen';
    MIS.decide('vicky', p);
    clear9(c);
    const v = S.v || ensureTaxi();
    mendVehicle(v);
    v.hp = 100;
    v.lights = 0;
    if (v.dA) {
      doorsFlat(v);
    }
    const W = way9(),
      q = W.at(94, 3.2);
    S.park(v, ...W.at(84, 0).slice(0, 2), W.at(84)[2]);
    v.ai = 'mine';
    placePlayer(q[0], q[1], q[2]);
    S.yaw = q[2];
  },
};
const doorsFlat = v => {
  if (typeof doorSet === 'function') for (const s of [1, -1]) doorSet(v, s, 0);
};
/* four men, two minutes: every pane, the bonnet, the lamps. Nothing here that a workshop cannot mend */
function wreck9(S) {
  const v = S.v,
    y = v.yaw,
    s = Math.sin(y),
    k = Math.cos(y);
  for (const [f, l, p, h] of [
    [-1, 0.1, 7, 0.75],
    [-0.8, -0.6, 6, 0.6],
    [1, 0.3, 5, 0.7],
    [0.1, 1, 6, 1.0],
    [-0.2, -1, 6, 1.0],
    [-1, 0.5, 6, 1.1],
    [0.6, 1, 5, 0.7],
    [-0.6, -1, 5, 0.7],
  ]) {
    const nx = f * s + l * k,
      nz = f * k - l * s,
      d = hyp(nx, nz) || 1;
    try {
      hurtAgainst(v, nx / d, nz / d, p, h);
    } catch (e) {
      console.warn('wreck9', e.message);
    }
  }
  if (typeof doorSet === 'function') {
    doorSet(v, 1, 0.9);
    doorSet(v, -1, 0.5);
  }
  v.hp = 6;
  v.lights = 0;
  v.vx = v.vz = v.v = 0;
  v.fireT = 0;
  v.wrecked = false;
  const a = toWorld(v, 0.7, 2.3),
    b = toWorld(v, v.S.hw + 0.7, -0.2),
    c = toWorld(v, -0.4, 2.7);
  for (const q of [a, b, c]) S.prop('shards', q[0], q[1], rng() * 6);
}
STORY.push({
  title: 'Varaat',
  dev: 'वरात',
  act: 'Act two',
  brief: 'A wedding for the whole lane, and an inspector who must find the house as full as it is.',
  at: () => niwas().F(1.4, 4.6),
  medal: ['The mood never sinks below half', () => MIS.peak < 0.5],
  medal2: ['All three uninvited guests end up dancing', () => MIS.danced === 3],
  *run() {
    const k = MIS.take(),
      c = {},
      W = way9();
    MIS.quiet();
    if (k < 2) MIS.danced = 0;
    const bad = w => {
      if (PL.on === c.lorry && c.lorry) exitVehicle(true);
      clear9(c);
      return { fail: w };
    };
    c.cp = () => {
      MIS.cp(2);
      MIS.left9 = c.left;
    };
    if (k < 1) {
      yield* film('m9_open', c);
      MIS.cp(1);
    } else {
      if (PL.on) exitVehicle(true);
      placePlayer(...W.at(k > 1 ? 76 : 20, 4.4));
      populateReset();
      shut9(c);
      troupe9(c, k > 1 ? 80 : 24);
      if (k > 1) {
        c.cleared = true;
        c.left = Math.max(MIS.left9 || 0, 150);
      }
    }
    MIS.c9 = c;
    if (k > 1) c.s = 97;
    const e = yield* walk9(c);
    if (e) return bad(e);
    yield* film('m9_end', c);
    yield* film('m9_vicky', c);
    clear9(c);
    return MIS.pay(1300);
  },
});

/* ============================================================ 10  LOCAL ============================================================
   Rani comes back with one part from every cab in the union. Then two kilometres along the railway, against a lawyer who took the train */
HOOK.load.push(() => {
  CAST.lawyer = {
    name: ['Advocate', 'वकील साहब', 'वकीलसाहेब'],
    col: '#c9c9d6',
    f0: 139,
    rate: 6.2,
    tract: 1,
    talk: 'talk1',
    listen: 'idle2',
    idle: 'look',
    pace: 1.4,
    seed: 99,
    wear: () => ({
      ty: HUM.by.suit ? 'suit' : 'office',
      k: 'm',
      head: FACE('h_biz'),
      skin: srgb('#a9734c'),
      shirt: srgb('#17181c'),
      pant: srgb('#17181c'),
      size: 0.97,
      fat: 0.2,
      g: [],
    }),
  };
  const pl = K.plain,
    mt = K.metal;
  Object.assign(CINE.prop, {
    /* parts of other people's taxis */
    gear: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2));
        g.mat(mt, 0x8a8f92, 0.35, 0.85);
        g.lathe(
          0,
          0,
          [
            [0.012, -0.014],
            [0.052, -0.014],
            [0.052, 0.014],
            [0.012, 0.014],
          ],
          26,
        );
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU;
          g.push();
          g.sub(Math.sin(a) * 0.056, 0, Math.cos(a) * 0.056, a);
          g.box(-0.005, -0.013, -0.006, 0.005, 0.013, 0.009);
          g.pop();
        }
        g.lathe(
          0,
          0,
          [
            [0.012, -0.03],
            [0.024, -0.03],
            [0.024, 0.03],
            [0.012, 0.03],
          ],
          16,
        );
        g.mtx(null);
        g.pop();
      },
    },
    hooter: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2));
        g.mat(mt, 0xc9962e, 0.22, 0.9);
        g.lathe(
          0,
          0,
          [
            [0.012, -0.1],
            [0.014, 0.02],
            [0.024, 0.07],
            [0.062, 0.125],
            [0.066, 0.128],
            [0.055, 0.122],
            [0.001, 0.06],
          ],
          18,
        );
        g.mat(pl, 0x141414, 0.7);
        g.lathe(
          0,
          0,
          [
            [0.001, -0.21],
            [0.026, -0.205],
            [0.04, -0.17],
            [0.034, -0.13],
            [0.012, -0.1],
          ],
          14,
        );
        g.mtx(null);
        g.pop();
      },
    },
    spring: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.mat(mt, 0x7d8286, 0.4, 0.8);
        const P = [];
        for (let i = 0; i <= 60; i++) {
          const a = (i / 60) * TAU * 6;
          P.push([Math.cos(a) * 0.035, -0.07 + (i / 60) * 0.15, Math.sin(a) * 0.035]);
        }
        g.tube(P, 0.0045, 5);
      },
    },
    mirror: {
      pose: 'chest',
      palm: 1,
      g(g) {
        g.mat(mt, 0xc9cdd0, 0.2, 0.9);
        g.tube(
          [
            [0, -0.1, 0],
            [0.01, -0.02, 0],
            [0, 0.03, 0],
          ],
          0.006,
          6,
        );
        g.rbox ? g.rbox(-0.075, 0.02, -0.012, 0.075, 0.115, 0.012, 0.008) : g.box(-0.075, 0.02, -0.012, 0.075, 0.115, 0.012);
        g.mat(mt, 0xdfe8ee, 0.03, 1);
        g.box(-0.066, 0.029, 0.0121, 0.066, 0.106, 0.0128);
      },
    },
  });
});
/* window 3: a counter with a grille, a bell, a stamp, and a clock that everybody can see */
const booth10 = () => {
  if (!DEKO.booth) {
    const B = (DEKO.booth = new THREE.Group()),
      g = new GB(5000),
      F = new SetFace();
    g.at(0, 0, 0, 0);
    const T = K.timber,
      gr = 0x4f7a5c,
      dk = 0x35543f;
    g.mat(T, gr, 0.6);
    g.box(-1.0, 0, -0.45, 1.0, 0.98, -0.38);
    g.box(-1.0, 0, -0.45, -0.94, 2.35, 0.3);
    g.box(0.94, 0, -0.45, 1.0, 2.35, 0.3);
    g.box(-1.0, 0, 0.24, 1.0, 0.98, 0.3);
    g.box(-1.0, 1.92, 0.22, 1.0, 2.35, 0.3);
    g.box(-1.06, 2.35, -0.5, 1.06, 2.42, 0.52);
    g.mat(T, dk, 0.6);
    for (const x of [-0.96, -0.32, 0.32, 0.96]) g.box(x - 0.04, 0, 0.3, x + 0.04, 0.98, 0.325);
    for (const y of [0.02, 0.46, 0.9]) g.box(-1, y, 0.3, 1, y + 0.08, 0.325);
    g.mat(T, 0x8a6238, 0.45);
    g.box(-1.02, 0.98, 0.06, 1.02, 1.03, 0.52);
    g.mat(K.metal, 0x3a3f42, 0.45, 0.6);
    for (let i = 0; i < 13; i++)
      if (i < 5 || i > 7)
        g.tube(
          [
            [-0.9 + i * 0.15, 1.03, 0.27],
            [-0.9 + i * 0.15, 1.92, 0.27],
          ],
          0.008,
          5,
        );
    g.tube(
      [
        [-0.94, 1.3, 0.27],
        [-0.27, 1.3, 0.27],
      ],
      0.008,
      5,
    );
    g.tube(
      [
        [0.27, 1.3, 0.27],
        [0.94, 1.3, 0.27],
      ],
      0.008,
      5,
    );
    g.tube(
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 8) * PI;
        return [-0.27 * Math.cos(a), 1.62 + 0.14 * Math.sin(a), 0.27];
      }),
      0.01,
      5,
    );
    for (const x of [-0.27, 0.27])
      g.tube(
        [
          [x, 1.03, 0.27],
          [x, 1.62, 0.27],
        ],
        0.01,
        5,
      );
    g.mat(K.plain, 0xe9e2cf, 0.9);
    for (let i = 0; i < 7; i++) g.box(-0.86 + (i % 2) * 0.02, 1.03 + i * 0.035, 0.1, -0.5 + (i % 3) * 0.015, 1.06 + i * 0.035, 0.36);
    g.mat(K.plain, 0x9c1f1c, 0.8);
    g.box(-0.86, 1.275, 0.1, -0.5, 1.3, 0.36);
    g.mat(K.metal, 0xd8b45a, 0.25, 0.9);
    g.dome(0.42, 1.03, 0.4, 0.045, 0.035, 12, 5);
    g.mat(K.timber, 0x5a3a22, 0.5);
    g.box(0.6, 1.03, 0.16, 0.82, 1.05, 0.34);
    g.mat(K.plain, 0x3a2a6a, 0.9);
    g.box(0.62, 1.05, 0.18, 0.8, 1.056, 0.32);
    g.mat(K.plain, 0xf4f0e4, 0.3);
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(0.0, 2.135, 0.3));
    g.mtx(null);
    g.pop();
    F.add(g, 'reg', -0.92, 1.94, 0.92, 2.33, 0.306);
    const m = new THREE.Mesh(g.geo(), MAT.kit2);
    m.castShadow = m.receiveShadow = true;
    B.add(m, F.mesh());
    B.visible = false;
    scene.add(B);
  }
  return DEKO.booth;
};
/* the registrar's counter stands in the open while his office is being painted: on the forecourt of the station, between the steps of the hall and the road. l = to the left when you look out of it, a = metres in front */
const WIN10 = [282.5, 77.6, -2.921],
  win10 = () => spotAt(...WIN10),
  front10 = () => win10()(-0.15, 1.15);
const showBooth = on => {
  const B = booth10(),
    F = win10(),
    q = F(0, 0);
  B.position.set(q[0], CURB, q[1]);
  B.rotation.y = WIN10[2];
  B.visible = on;
  B.updateMatrixWorld(true);
  if (on && B.sol === undefined) B.sol = addSolid(q[0], q[1], 1.02, 0.48, WIN10[2], CURB + 2.4);
  if (B.sol !== undefined) SOLID.h[B.sol] = on ? CURB + 2.4 : -9;
};
/* the way of a man in a hurry: off the train, across the hall, down the steps on the side of the road */
const legal10 = () => {
  const F = win10(),
    S = typeof STID !== 'undefined' && STID.CG,
    P = S && S.plat && S.plat.find(q => q.nl === 1 || q.nr === 1),
    st = S && S.steps && S.steps.find(q => q[0] > 0);
  if (!P || !st) return [F(26, -9), F(6, 0.5), F(0.95, 1.5)];
  const at = (s, o) => {
      const q = S.L.at(s, o, {});
      return [q.x, q.z];
    },
    m = s => (P.l(s) + P.r(s)) / 2,
    w = (st[2] + st[3]) / 2,
    e = st[1];
  return [at(S.s0 + 7, m(S.s0 + 7)), at(S.s0 - 4, m(S.s0)), at(w, e - 2), at(w, e + 3.4), F(4.2, 1.7), F(0.95, 1.5)];
};
/* the 4:32 is a real train of the timetable: the clock of the railway goes on to `head` seconds before the next slow local into town leaves Charni Road. Without a railway it is only a clock */
function local10(head) {
  try {
    if (typeof TT !== 'undefined' && STID.CR && STID.CG) {
      ttReset();
      for (let i = 0; i < 6; i++) {
        ttFill(TT.t + 900);
        const c = nextTrains(STID.CR, 2, 9).find(q => q.stop && q.up && q.d - TT.t > head);
        if (!c) {
          TT.t += 60;
          continue;
        }
        TT.t = c.d - head;
        ttFill(TT.t + 900);
        TT.h = ttHour(TT.t);
        if (typeof RF !== 'undefined' && RF.said) RF.said.clear();
        const e = callAt(c.u, STID.CG, c.u.pf);
        if (e && e.a - c.d > 60) return { u: c.u, T: e.a - c.d, left: () => e.a - TT.t };
      }
    }
  } catch (e) {
    console.warn('local', e.message);
  }
  const o = {
    t: -head,
    T: 170,
    left: () => o.T - o.t,
    step: dt => {
      o.t += dt;
    },
  };
  return o;
}
const start10 = () => laneSpot(-462, -1688, 0.73);
SCN.m10_open = {
  /* the afternoon after. Nobody has slept, everybody has brought something */
  place(S, c) {
    const N = niwas(),
      F = (S.F = N.F);
    if (PL.on) {
      const v = PL.on;
      exitVehicle(true);
      if (v !== GAME.taxi) S.park(v, ...F(6.4, 20), N.yaw);
    }
    S.sky({ h: 16.2, rain: 0, cover: 0.35 });
    if (hyp(PL.x - N.x, PL.z - N.z) > 50) S.go(...F(1, 9));
    S.set(...F(0, 9), 9);
    const v = (S.v = ensureTaxi());
    mendVehicle(v);
    v.hp = 100;
    doorsFlat(v);
    S.park(v, ...F(-1.7, 9.2), N.yaw + 0.25);
    v.ai = 'mine';
    v.lights = 0;
    const q = (x, z) => toWorld(v, x, z),
      h = v.S;
    const r = S.hero(...q(-h.hw - 0.95, 1.5), 0),
      t = S.cast('tai', ...q(-h.hw - 2.2, 0.7), 0),
      s = S.cast('salim', ...q(-h.hw - 1.9, 2.5), 0),
      p = S.cast('pinto', ...q(-h.hw - 1.0, 3.2), 0),
      k = S.cast('kaka', ...q(-h.hw - 2.9, 1.7), 0);
    s.hold('R', 'gear');
    p.hold('R', 'hooter');
    k.hold('R', 'spring');
    t.hold('R', 'mirror');
    for (const a of [t, s, p, k]) a.turn(r);
    r.turn(v);
    r.look = inCar(v, 0, 0.95, 1.1);
    S.side = 1;
  },
  *run(S) {
    const { raghu: r, tai: t, salim: s, pinto: p, kaka: k } = S.A,
      v = S.v,
      h = v.S;
    S.other = q => (q === r ? S.with || t : r);
    S.cut(
      S.wide(inCar(v, -5.2, 1.6, 5.0), inCar(v, -1.0, 1.05, 1.3), {
        p2: inCar(v, -4.5, 1.5, 4.4),
        d: 7,
        fov: 42,
        see: [r, t],
        name: 'she stands again',
      }),
    );
    S.card();
    SCORE.play('warm');
    yield 1.8;
    r.turn(s);
    r.look = undefined;
    S.with = s;
    yield* S.say(
      'salim',
      [
        'Third gear. From mine. I never use it.',
        'तीसरा गियर। मेरी गाड़ी का। मैं कभी लगाता ही नहीं।',
        'तिसरा गिअर. माझ्या गाडीचा. मी कधी वापरतच नाही.',
      ],
      { to: 'raghu', k: 'close', g: 'give' },
    );
    r.turn(p);
    S.with = p;
    yield* S.say(
      'pinto',
      [
        'The horn from Iqbal’s. It knows only one word, but it means it.',
        'इक़बाल की गाड़ी का हॉर्न। एक ही बोल जानता है, पर दिल से।',
        'इक्बालच्या गाडीचा हॉर्न. एकच शब्द येतो त्याला, पण मनापासून.',
      ],
      { to: 'raghu', k: 'close' },
    );
    r.turn(k);
    S.with = k;
    yield* S.say(
      'kaka',
      [
        'Two springs. From the bench at my stall. Sit gently for a week.',
        'दो स्प्रिंग। मेरी टपरी के बेंच के। एक हफ़्ता सँभल के बैठना।',
        'दोन स्प्रिंग. माझ्या टपरीच्या बाकाचे. आठवडाभर जपून बस.',
      ],
      { to: 'raghu', k: 'close' },
    );
    r.turn(v);
    r.look = inCar(v, 0, 0.95, 1.1);
    S.cut(
      S.wide(inCar(v, 1.6, 1.45, 2.9), r, {
        p2: inCar(v, 1.4, 1.42, 2.7),
        d: 6,
        fov: 27,
        dof: 0.9,
        foc: r,
        low: 0.08,
        name: 'raghu looks at her',
      }),
    );
    r.g('pat', { d: 1.6, y: 0.98 });
    yield 1.6;
    yield* S.say(
      'raghu',
      [
        'One part from every cab. Then whose taxi is she now?',
        'हर टैक्सी से एक पुर्ज़ा। तो अब ये किसकी टैक्सी है?',
        'प्रत्येक टॅक्सीतून एक भाग. मग आता ही कोणाची टॅक्सी?',
      ],
      { stay: 1 },
    );
    r.turn(t);
    r.look = undefined;
    S.with = t;
    yield* S.say('tai', ['Everybody’s. So drive carefully.', 'सबकी। इसलिए सँभल के चला।', 'सगळ्यांची. म्हणून जपून चालव.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.6,
    });
    S.sfx('ring', ['phone rings', 'फ़ोन की घंटी', 'फोनची रिंग']);
    yield 0.7;
    r.hold('R', 'phone');
    r.look = null;
    yield* S.say(
      'clerk',
      [
        'Arjun bhau? The one with the hot tiffins? I sit at window three now, housing societies. A lawyer has rung up. He is bringing papers for your building.',
        'अर्जुन भाऊ? गरम डब्बे वाले? मैं अब तीन नंबर खिड़की पर बैठता हूँ, हाउसिंग सोसायटी। एक वकील का फ़ोन था। तुम्हारी इमारत के काग़ज़ ला रहा है।',
        'अर्जुन भाऊ? गरम डबेवाले? मी आता तीन नंबर खिडकीवर बसतो, गृहनिर्माण संस्था. एका वकिलाचा फोन होता. तुमच्या इमारतीचे कागद घेऊन येतोय.',
      ],
      { vo: 1, phone: 1, shot: S.close(r, null, { d: 1.6, ang: 0.45 }) },
    );
    yield* S.say('raghu', ['And if we bring ours first?', 'और अगर हम अपने पहले ले आएँ?', 'आणि आम्ही आमचे आधी आणले तर?'], { stay: 1 });
    yield* S.say(
      'clerk',
      [
        'Then the house belongs to the people who live in it. First come, first stamped. He is on the 4:32 local, bhau. I close at five.',
        'तो घर उनका, जो उसमें रहते हैं। जो पहले आया, ठप्पा उसका। वो 4:32 की लोकल में है, भाऊ। मैं पाँच बजे बंद करता हूँ।',
        'मग घर त्यांचं, जे त्यात राहतात. जो आधी येईल, शिक्का त्याचा. तो 4:32 च्या लोकलमध्ये आहे, भाऊ. मी पाचला बंद करतो.',
      ],
      { vo: 1, phone: 1, shot: S.close(r, null, { d: 1.4, ang: 0.45, push: 0.05 }) },
    );
    r.hold('R', null);
    t.g('give', { d: 1.4 });
    t.hold('R', 'paper', 'chest');
    yield* S.say(
      'tai',
      ['Forty-seven signatures. And two thumbs. Go!', 'सैंतालीस दस्तख़त। और दो अँगूठे। भाग!', 'सत्तेचाळीस सह्या. आणि दोन अंगठे. पळ!'],
      { to: 'raghu', shot: S.two(t, r, { d: 2.0 }) },
    );
    yield 0.2;
    /* at the kerb beside the line */ yield* S.dip(() => {
      const s = start10();
      for (const id of ['tai', 'salim', 'pinto', 'kaka']) {
        const a = S.A[id];
        S.own.splice(S.own.indexOf(a), 1);
        a.leave();
        delete S.A[id];
      }
      S.go(s.x, s.z);
      S.sky({ h: 16.55, rain: 0, cover: 0.35 });
      S.park(v, s.x, s.z, s.yaw);
      enterVehicle(v);
      S.hero();
      S.cut(S.car(v, [-0.55, 1.12, h.hl + 0.45], r, { fov: 24, dof: 0.8, foc: r, low: 0.03, name: 'second try' }));
    });
    S.sfx('start', ['she coughs, and dies', 'खाँसती है, और बंद', 'खोकते, आणि बंद']);
    yield 1.7;
    yield* S.say('raghu', ['Rani. Salim is watching. Second try.', 'रानी। सलीम देख रहा है। दूसरी कोशिश।', 'राणी. सलीम बघतोय. दुसरा प्रयत्न.'], {
      stay: 1,
    });
    S.sfx('start');
    yield 1.2;
    S.sfx('horn', ['the horn has its own opinion', 'हॉर्न की अपनी राय है', 'हॉर्नचं स्वतःचं मत आहे']);
    yield 0.7;
  },
  end(S, c) {
    const s = start10(),
      v = ensureTaxi();
    mendVehicle(v);
    v.hp = 100;
    doorsFlat(v);
    if (PL.on !== v) {
      if (PL.on) exitVehicle(true);
      S.park(v, s.x, s.z, s.yaw);
      enterVehicle(v);
    } else S.park(v, s.x, s.z, s.yaw);
    v.lights = 0;
    CAM.off = 0;
    S.stay(16.53);
    if (cineOff()) {
      PL.x = s.x;
      PL.z = s.z;
      populateReset();
    }
  },
};
/* what is said on the way: 't' = how far the train has got (from, until), 'b' = how far Arjun has */
const TALK10 = [
  [
    't',
    0.01,
    0.3,
    'clerk',
    [
      'He is standing at the door already, bhau. With a file and a thermos.',
      'वो अभी से दरवाज़े पे खड़ा है, भाऊ। फ़ाइल और थर्मस लेके।',
      'तो आत्ताच दारात उभा आहे, भाऊ. फाईल आणि थर्मास घेऊन.',
    ],
    1,
  ],
  [
    'b',
    0.14,
    0.5,
    'raghu',
    [
      'Third gear! Salim, I take back everything I said.',
      'तीसरा गियर! सलीम, जो भी बोला था सब वापस।',
      'तिसरा गिअर! सलीम, बोललेलं सगळं मागे घेतो.',
    ],
  ],
  [
    't',
    0.36,
    0.5,
    'clerk',
    [
      'It is stopping at Marine Lines. People are getting off. Slowly. Very slowly. I love this city.',
      'मरीन लाइन्स पे रुक रही है। लोग उतर रहे हैं। आराम से। एकदम आराम से। आई लव दिस सिटी।',
      'मरीन लाइन्सला थांबतेय. लोक उतरतायत. हळू. अगदी हळू. काय शहर आहे हे.',
    ],
    1,
  ],
  [
    't',
    0.56,
    0.8,
    'raghu',
    [
      'There he goes. One hundred and forty people in a coach, and he found a window.',
      'वो जा रही है। एक डिब्बे में एक सौ चालीस लोग, और इसको खिड़की मिल गई।',
      'ती चालली. एका डब्यात एकशे चाळीस माणसं, आणि याला खिडकी मिळाली.',
    ],
  ],
  [
    'b',
    0.84,
    1,
    'raghu',
    ['The horn is stuck. Sorry! Sorry! It is Iqbal’s!', 'हॉर्न अटक गया। सॉरी! सॉरी! इक़बाल का है!', 'हॉर्न अडकला. सॉरी! सॉरी! इक्बालचा आहे!'],
    0,
    1,
  ],
];
function* race10(c, k) {
  const s = start10(),
    R = findRoute(s.x, s.z, ...front10()),
    len = (c.len = R ? R.len : 2300),
    w = front10(),
    m = marker(w[0], w[1], { icon: 'M', label: 'Window 3', r: 1.5 }),
    T = (c.train = local10(4 + Math.max(0, tune.mission_time - 1) * 55 + (k ? 6 : 0)));
  showBooth(true);
  if (c.clerk) c.clerk.leave();
  const F = win10(),
    cl = (c.clerk = standIn('clerk', ...F(0, -0.57), WIN10[2]));
  cl.anim = 'wait';
  UI.setRoute(m);
  let law = null,
    res = null,
    stuck = 0,
    best = 0;
  const way = legal10(),
    said = new Set();
  yield dt => {
    if (T.step) T.step(dt);
    const left = T.left(),
      d = hyp(PL.x - w[0], PL.z - w[1]);
    /* 16:32 by the station clock when it leaves, five minutes to five when it is in */ MIS.day(16.53 + 0.38 * sat(1 - left / T.T));
    /* how much of the way is behind him, by the crow and by the street */ if (CINE.n % 20 === 0) {
      const r = findRoute(PL.x, PL.z, w[0], w[1]);
      if (r) best = sat(1 - r.len / len);
      UI.setRoute(m, true);
    }
    if (PL.on && !cabOk(PL.on)) {
      res = 'Every part of her is broken again';
      return true;
    }
    if (!UI.talking && !law)
      for (const l of TALK10) {
        const x = l[0] === 't' ? 1 - left / T.T : best;
        if (said.has(l) || x < l[1] || x > l[2]) continue;
        said.add(l);
        SUBS.show(l[3], l[4], { phone: l[5] });
        if (l[6] && PL.on) stuck = 3.2;
        break;
      }
    if (stuck > 0) {
      stuck -= dt;
      if ((c.hn = (c.hn || 0) - dt) < 0) {
        c.hn = 0.42;
        SFX('horn');
      }
    }
    /* the last forty metres are on foot, for both */ if (left <= 0 && !law) {
      law = c.law = standIn('lawyer', ...way[0], 0);
      law.hold('L', 'ledger');
      law.look = null;
      law.walk(way.slice(1), { sp: 3.6 });
      c.lm = marker(way[0][0], way[0][1], { icon: 'X', col: [1.8, 0.15, 0.1], label: 'The lawyer', r: 1 });
      SUBS.show('lawyer', ['Out of the way! Legal documents!', 'हटो! क़ानूनी काग़ज़ात!', 'बाजूला व्हा! कायदेशीर कागदपत्रं!']);
    }
    if (law) {
      c.lm.x = law.b.x;
      c.lm.z = law.b.z;
      c.lm.y = law.b.y;
      if (!law.path) {
        res = 'The lawyer was first at the window';
        return true;
      }
    }
    MIS.left = left;
    UI.obj(
      (d < 45 ? (PL.on ? 'Stop, and run to window 3' : 'Run to window 3') : 'Beat the 4:32 to Churchgate') +
        (left > 0 ? '  ·  train in ' + fmtT(left) : '  ·  the lawyer is running'),
    );
    MIS.bar([best, ['Rani', 'रानी', 'राणी']], [sat(1 - left / T.T), ['The 4:32 local', '4:32 की लोकल', '4:32 ची लोकल'], 1]);
    return !PL.on && d < 1.7;
  };
  unmark(m);
  if (c.lm) unmark(c.lm);
  MIS.bar();
  UI.obj('');
  UI.setRoute(null);
  return res;
}
SCN.m10_end = {
  place(S, c) {
    const F = (S.F = win10());
    if (PL.on) exitVehicle(true);
    S.sky({ h: 16.95, rain: 0, cover: 0.4 });
    if (hyp(PL.x - WIN10[0], PL.z - WIN10[1]) > 60) S.go(...F(1.5, 4));
    showBooth(true);
    S.set(...F(0, 1.4), 4.6);
    if (c.law) {
      c.law.leave();
      c.law = null;
    }
    const r = S.hero(...F(-0.24, 1.0), WIN10[2] + PI),
      k = S.use('clerk', c.clerk && CINE.all.has(c.clerk) ? c.clerk : S.cast('clerk', ...F(0, -0.57), WIN10[2]));
    k.put(...F(0, -0.57), WIN10[2]);
    k.anim = null;
    k.turn(r);
    r.turn(k);
    r.hold('R', 'paper', 'chest');
    r.g('down', { d: 1.6 });
    S.side = 1;
  },
  *run(S, c) {
    /* the lens at the counter: in front of it beside Arjun's shoulder, or behind it beside the clerk. Both look through the arch in the grille */
    const r = S.A.raghu,
      k = S.A.clerk,
      F = S.F;
    S.other = q => (q === r ? k : r);
    S.cut(
      S.wide(atH(F(-2.9, 4.0), 1.62), atH(F(0.05, 0.25), 1.42), {
        p2: atH(F(-2.35, 3.4), 1.56),
        d: 5,
        fov: 38,
        see: [r],
        name: 'window three',
      }),
    );
    yield 1.4;
    const kc = (o = {}) =>
        S.wide(atH(F(0.4, 0.84), 1.6), k, Object.assign({ fov: 30, dof: 0.8, foc: k, low: 0.07, raw: 1, name: 'the clerk' }, o)),
      rc = (o = {}) =>
        S.wide(
          atH(F(0.52, -0.26), 1.56),
          r,
          Object.assign({ fov: 33, dof: 0.8, foc: r, low: 0.08, raw: 1, name: 'raghu at the grille' }, o),
        );
    yield* S.say('clerk', ['Name of the society?', 'सोसायटी का नाम?', 'संस्थेचं नाव?'], { shot: kc() });
    yield* S.say(
      'raghu',
      [
        'Sagar Niwas. One moment. My lungs are still in the car.',
        'सागर निवास। एक मिनट। मेरे फेफड़े अभी गाड़ी में ही हैं।',
        'सागर निवास. एक मिनिट. माझी फुफ्फुसं अजून गाडीतच आहेत.',
      ],
      { shot: rc() },
    );
    yield* S.say('clerk', ['Members?', 'सदस्य?', 'सभासद?'], { shot: kc() });
    yield* S.say('raghu', ['Forty-seven rooms. Everybody.', 'सैंतालीस कमरे। सब के सब।', 'सत्तेचाळीस खोल्या. सगळेच्या सगळे.'], {
      shot: rc({ fov: 29 }),
      gap: 0.3,
    });
    S.cut(kc({ fov: 27 }));
    k.g('slap', { d: 0.9 });
    yield 0.3;
    S.sfx('thud', ['a stamp', 'ठप्पा', 'शिक्का']);
    yield 0.8;
    const l = S.cast('lawyer', ...F(8.4, 2.4), 0);
    l.hold('L', 'ledger');
    l.walk([F(4.0, 2.0), F(1.25, 1.75)], { sp: 3.4, yaw: WIN10[2] + PI + 0.5 });
    r.look = k.look = l;
    S.cut(S.wide(atH(F(-2.3, 2.5), 1.55), atH(F(1.9, 1.45), 1.35), { fov: 40, see: [r], name: 'somebody else' }));
    yield* S.until(S.there(l), 4);
    yield* S.say('lawyer', ['Stop! I was first on the platform!', 'रुकिए! प्लेटफ़ॉर्म पे पहले मैं पहुँचा था!', 'थांबा! प्लॅटफॉर्मवर आधी मी पोचलो होतो!'], {
      to: 'clerk',
      shot: S.close(l, r, { d: 1.7, side: 1 }),
    });
    k.look = l;
    yield* S.say(
      'clerk',
      [
        'Window three is closed. Please take the 5:04 home.',
        'खिड़की नंबर तीन बंद है। 5:04 की लोकल से घर जाइए।',
        'खिडकी नंबर तीन बंद आहे. 5:04 च्या लोकलने घरी जा.',
      ],
      { shot: kc() },
    );
    l.g('shrug');
    l.walk([F(3.6, 2.6), F(9.5, 2.6)], { sp: 1.2 });
    yield 0.5;
    r.look = k.look = undefined;
    yield* S.say(
      'clerk',
      [
        'Bhau, listen. The society is real now. But a house stands on land. For that they will ask you for the first lease. The original, from 1926.',
        'भाऊ, सुनो। सोसायटी तो अब पक्की है। पर घर ज़मीन पे खड़ा होता है। उसके लिए पहला पट्टा माँगेंगे। असली वाला, 1926 का।',
        'भाऊ, ऐका. संस्था आता पक्की आहे. पण घर जमिनीवर उभं असतं. त्यासाठी पहिला भाडेपट्टा मागतील. मूळ, 1926 चा.',
      ],
      { shot: kc({ fov: 27 }) },
    );
    yield* S.say('raghu', ['And who has that?', 'और वो किसके पास है?', 'आणि तो कोणाकडे आहे?'], { shot: rc() });
    yield* S.say(
      'clerk',
      ['Whoever does not want you to find it.', 'जो नहीं चाहता कि वो तुम्हें मिले।', 'ज्याला तो तुम्हाला मिळू नये असं वाटतं, त्याच्याकडे.'],
      { shot: kc({ fov: 25 }), gap: 0.7 },
    );
  },
  end(S, c) {
    if (c.clerk) {
      c.clerk.leave();
      c.clerk = null;
    }
    showBooth(false);
    const q = win10()(0.6, 2.6);
    if (!PL.on) placePlayer(q[0], q[1], WIN10[2]);
    S.yaw = WIN10[2];
    S.stay(16.98);
  },
};
STORY.push({
  title: 'Local',
  dev: 'लोकल',
  act: 'Act three',
  brief: 'Register the house before Karnik’s lawyer does. He took the train.',
  at: () => niwas().F(1.4, 4.6),
  medal: ['Be at the window with 15 seconds to spare', () => MIS.left > 15],
  medal2: ['Bring Rani there with hardly a scratch', () => MIS.rani >= 85],
  *run() {
    const k = MIS.take(),
      c = {};
    MIS.quiet();
    const bad = w => {
      if (c.clerk) c.clerk.leave();
      if (c.law) c.law.leave();
      showBooth(false);
      return { fail: w };
    };
    if (k < 1) {
      yield* film('m10_open', c);
      MIS.cp(1);
    } else SCN.m10_open.end(new Film('m10_open', c), c);
    const e = yield* race10(c, k);
    if (e) return bad(e);
    MIS.rani = GAME.taxi && VEHS.includes(GAME.taxi) ? GAME.taxi.hp : 0;
    yield* film('m10_end', c);
    return MIS.pay(1400);
  },
});

/* ============================================================ 11  NAKSHA ============================================================
   The top of a tower at night: a cabin with a model of the city as one man wants it, and the first paper of a house that is already theirs */
const tower11 = () => (typeof PADS !== 'undefined' && PADS.find(q => q.lift)) || null;
/* its own frame on the roof: l and a in metres from the middle of the helipad. The terrace is l -6.4 ... 6.4 and a -13 ... 13; on the right stands the higher half of the tower, ahead lies the bay;
   the pad is a table 3.4 m high on eight legs, the lift comes up at LIFT11, the stair to the pad runs along the left edge */
const LIFT11 = [-3.85, -4.35];
const roof11 = () => {
  const P = tower11(),
    R = spotAt(P.x, P.z, P.yaw),
    y = P.yr;
  return { P, R, y, d: P.y, cab: spotAt(...R(-3.3, 11.15), P.yaw + PI), cy: P.yaw + PI };
};
/* for a walker the tower is one block as high as its higher half: on the terrace of the lower half he would be pushed out of the wall, and off the roof. Each half gets its own height */
HOOK.load.push(() => {
  const P = tower11();
  if (!P) return;
  const b = bInfo(P.b),
    cs = Math.cos(b.yaw),
    sn = Math.sin(b.yaw);
  for (let i = SOLID.x.length - 1; i >= 0; i--)
    if (SOLID.x[i] === b.x && SOLID.z[i] === b.z && !SOLID.r[i] && SOLID.h[i] > P.yr + 0.5) {
      const h = SOLID.h[i];
      SOLID.h[i] = P.yr;
      for (const q of planOf(b).T)
        if (yOf(b, q.k1) > P.yr + 1) {
          const X = q.E.map(e => e.a[0]),
            Z = q.E.map(e => e.a[1]),
            u = (Math.min(...X) + Math.max(...X)) / 2,
            v = (Math.min(...Z) + Math.max(...Z)) / 2;
          addSolid(
            b.x + u * cs + v * sn,
            b.z - u * sn + v * cs,
            (Math.max(...X) - Math.min(...X)) / 2,
            (Math.max(...Z) - Math.min(...Z)) / 2,
            b.yaw,
            h,
          );
        }
      break;
    }
});
/* what is at your feet up there. A person put on the roof stays on the roof */
const upThere = p => p.y > (tower11() || { yr: 1e9 }).yr - 1.5;
function cabin11() {
  if (DEKO.cab11) return DEKO.cab11;
  const T = roof11(),
    g = new GB(9000),
    F = new SetFace(),
    c = T.cab;
  const [ox, oz] = c(0, 0);
  g.at(ox, 0, oz, T.cy);
  g.oy = T.y;
  const W = 2.6,
    D = 1.3,
    H = 2.45,
    wall = (col, r = 0.5) => g.mat(K.corrugated, col, r);
  g.mat(K.metal, 0x5a6064, 0.5, 0.4);
  g.box(-W, 0.02, -D, W, 0.12, D);
  for (const x of [-W, W]) for (const z of [-D, D]) g.bx(x, 0, z, 0.11, H, 0.11, 'd');
  wall(0xdfe6e4);
  g.box(-W, 0.12, -D - 0.02, W, H, -D + 0.02);
  for (const s of [-1, 1]) g.box(s * W - 0.02, 0.12, -D, s * W + 0.02, H, D);
  g.box(-W, 0.12, D - 0.02, -1.75, H, D + 0.02);
  g.box(1.75, 0.12, D - 0.02, W, H, D + 0.02);
  g.box(-1.75, 2.12, D - 0.02, 1.75, H, D + 0.02);
  g.mat(K.corrugated, 0x2f69b4, 0.5);
  g.box(-W - 0.12, H, -D - 0.12, W + 0.12, H + 0.06, D + 0.25);
  g.mat(K.wood, 0xb09468, 0.7);
  g.box(-W + 0.03, 0.12, -D + 0.03, W - 0.03, 0.135, D - 0.03);
  /* a table along the back with the plans on it, a chest of drawers, a lamp, a folding chair */ g.mat(K.timber, 0x9c7446, 0.5);
  g.box(-1.5, 0.8, -1.22, 1.35, 0.845, -0.45);
  for (const x of [-1.42, 1.27]) for (const z of [-1.16, -0.51]) g.bx(x, 0.13, z, 0.06, 0.67, 0.06, 'td');
  g.mat(K.plain, 0xe9eef2, 0.85);
  g.box(-1.3, 0.845, -1.12, -0.15, 0.85, -0.55);
  g.mat(K.plain, 0x7fa3c0, 0.8);
  for (let i = 0; i < 6; i++) g.box(-1.22 + i * 0.17, 0.8502, -1.05, -1.2 + i * 0.17, 0.8512, -0.62);
  for (let i = 0; i < 4; i++) g.box(-1.24, 0.8502, -1.02 + i * 0.12, -0.22, 0.8512, -1.008 + i * 0.12);
  g.mat(K.metal, 0x5d6a62, 0.5, 0.3);
  g.box(-2.45, 0.13, -1.2, -1.72, 1.02, -0.55);
  g.mat(K.metal, 0x39423d, 0.5, 0.4);
  for (let i = 0; i < 6; i++) {
    g.box(-2.42, 0.19 + i * 0.135, -0.548, -1.75, 0.2 + i * 0.135, -0.54);
    g.box(-2.16, 0.245 + i * 0.135, -0.548, -2.02, 0.262 + i * 0.135, -0.528);
  }
  g.mat(K.metal, 0x2a2c2e, 0.4, 0.6);
  g.lathe(
    1.12,
    -1.05,
    [
      [0.001, 0.845],
      [0.08, 0.845],
      [0.08, 0.86],
      [0.012, 0.87],
    ],
    14,
  );
  g.tube(
    [
      [1.12, 0.86, -1.05],
      [1.16, 1.12, -1.1],
      [0.98, 1.3, -0.95],
    ],
    0.008,
    6,
  );
  g.mat(K.metal, 0x1f6a4a, 0.4, 0.3);
  g.lathe(
    0.96,
    -0.93,
    [
      [0.03, 1.32],
      [0.085, 1.24],
      [0.08, 1.24],
      [0.028, 1.31],
    ],
    14,
  );
  g.mat(K.plain, 0xffe2ac, 0.3, 0, 1);
  g.ball(0.96, 1.262, -0.93, 0.032, 0.03, 8, 5, undefined, -1);
  g.mat(K.plain, 0xffdca0, 0.3, 0, 0.9);
  g.box(-0.6, 2.36, -0.05, 0.6, 2.39, 0.05);
  /* the model: his tower, a white sea front, and where the chawl stands a lawn */ g.push();
  g.sub(1.98, 0, -0.2, 0);
  g.mat(K.timber, 0x8a6238, 0.5);
  g.box(-0.48, 0.13, -0.62, 0.48, 0.92, 0.62);
  g.mat(K.plain, 0xbfd8dc, 0.25);
  g.box(-0.46, 0.92, -0.6, 0.46, 0.926, 0.6);
  g.mat(K.plain, 0x8fb878, 0.9);
  g.box(-0.46, 0.926, -0.28, 0.46, 0.934, 0.6);
  g.mat(K.plain, 0xf4f1e8, 0.6);
  for (const [x, z, w, h] of [
    [-0.28, 0.02, 0.13, 0.62],
    [0.02, 0.06, 0.13, 0.84],
    [0.3, 0.02, 0.13, 0.54],
  ]) {
    g.box(x - w / 2, 0.934, z - w / 2, x + w / 2, 0.934 + h, z + w / 2);
    g.mat(K.plain, 0x9fc4d8, 0.2);
    for (let i = 1; i < h / 0.055; i++)
      g.box(x - w / 2 - 0.002, 0.934 + i * 0.055, z - w / 2 - 0.002, x + w / 2 + 0.002, 0.934 + i * 0.055 + 0.018, z + w / 2 + 0.002);
    g.mat(K.plain, 0xf4f1e8, 0.6);
  }
  for (const [x, z] of [
    [-0.3, 0.42],
    [-0.1, 0.38],
    [0.12, 0.45],
    [0.33, 0.4],
    [0.2, 0.28],
  ]) {
    g.mat(K.plain, 0x4f8a3a, 0.9);
    g.ball(x, 0.97, z, 0.045, 0.045, 8, 5, undefined, -1);
  }
  g.pop();
  F.add(g, 'hoard', -1.25, 1.18, 1.05, 2.12, -1.272);
  F.add(g, 'door', 1.8, 1.35, 2.48, 1.85, 1.325);
  const m = setMesh(g),
    f = F.mesh();
  scene.add(f);
  for (const [l, a, hw, hd] of [
    [0, -D, W, 0.08],
    [-W, 0, 0.08, D],
    [W, 0, 0.08, D],
    [-2.17, D, 0.42, 0.08],
    [2.17, D, 0.42, 0.08],
    [-0.07, -0.84, 1.45, 0.42],
    [-2.1, -0.88, 0.4, 0.36],
    [1.98, -0.2, 0.5, 0.64],
  ]) {
    const [x, z] = c(l, a);
    addSolid(x, z, hw, hd, T.cy, T.y + (hw > 1.4 && hd > 0.3 ? 0.85 : hd > 0.3 ? 1.0 : H));
  }
  DEKO.lease = DEKO.flat('lease', 0.3, 0.225);
  {
    const [x, z] = c(0.45, -0.8);
    DEKO.lease.position.set(x, T.y + 0.853, z);
    DEKO.lease.rotation.set(-PI / 2, T.cy + 0.12, 0, 'YXZ');
  }
  return (DEKO.cab11 = { m, f });
}
const inRoof = p => {
  const T = roof11(),
    c = Math.cos(T.P.yaw),
    s = Math.sin(T.P.yaw),
    dx = p.x - T.P.x,
    dz = p.z - T.P.z,
    l = dx * c - dz * s,
    a = dx * s + dz * c,
    L = clamp(l, -6.0, 6.0),
    A = clamp(a, -12.6, l > 2.4 ? 12.6 - (l - 2.4) * 0.8 : 12.6);
  if (L !== l || A !== a) {
    const q = T.R(L, A);
    p.x = q[0];
    p.z = q[1];
  }
  if (p.y < T.y - 0.3) p.y = T.y;
};
const roofMan = (id, l, a, yaw) => {
  const T = roof11(),
    q = T.R(l, a),
    w = standIn(id, q[0], q[1], T.P.yaw + yaw);
  w.put(q[0], q[1], T.P.yaw + yaw, T.y);
  w.look = null;
  return w;
};
/* the hero on the roof, whatever the ground below says */
const heroUp = (l, a, yaw) => {
  const T = roof11(),
    q = T.R(l, a);
  if (PL.on) exitVehicle(true);
  placePlayer(q[0], q[1], T.P.yaw + yaw);
  PL.y = PL.topY = T.y;
  PL.vy = 0;
  PL.air = false;
  PL.fallY = undefined;
  syncPerson();
};
SCN.m11_open = {
  /* Kaka's stall, long after closing. The radio promises a storm */
  place(S, c) {
    S.sky({ h: 22.6, rain: 0, cover: 0.7 });
    if (PL.on) {
      const v = PL.on;
      exitVehicle(true);
      S.park(v, 890.5, 1343, 0.1);
      if (v === GAME.taxi) v.ai = 'mine';
    }
    if (hyp(PL.x - 901, PL.z - 1351) > 60) S.go(901, 1351);
    S.set(901, 1351, 6.5);
    const k = S.cast('kaka', 899.55, 1348.25, 0.9),
      r = S.hero(900.55, 1349.1, 0.9 + PI),
      m = S.cast('meera', 901.55, 1348.15, -1.2);
    r.hold('R', 'glass');
    k.hold('L', 'kettle');
    m.hold('L', 'paper', 'read');
    const o = [900.55, 1348.4];
    for (const a of [k, r, m]) a.turn(o);
    S.side = -1;
    S.true_ = MIS.flag.dattu !== 'lie';
    if (S.true_) {
      const d = S.cast('dattu', 902.9, 1352.6, -2.4);
      d.walk(901.75, 1350.0, { sp: 0.9, yaw: -2.2 });
    } else {
      const s = S.cast('salim', 902.9, 1352.6, -2.4);
      s.walk(901.75, 1350.0, { sp: 1.2, yaw: -2.2 });
    }
  },
  *run(S) {
    const { raghu: r, kaka: k, meera: m } = S.A,
      d = S.A.dattu,
      s = S.A.salim;
    S.other = q => (q === r ? S.with || m : r);
    S.cut(
      S.wide([904.6, 1.75, 1344.9], [900.2, 1.25, 1349.2], { p2: [903.8, 1.6, 1345.6], d: 6, fov: 38, see: [r, m], name: 'after closing' }),
    );
    S.card();
    yield 1.6;
    S.with = k;
    yield* S.say(
      'kaka',
      [
        'The radio says: a storm tonight. At five in the morning they close the Sea Link.',
        'रेडियो बोल रहा है, आज रात तूफ़ान है। सुबह पाँच बजे सी लिंक बंद करेंगे।',
        'रेडिओ सांगतोय, आज रात्री वादळ आहे. पहाटे पाचला सी लिंक बंद करणार.',
      ],
      { to: 'raghu', k: 'close' },
    );
    yield* S.say(
      'raghu',
      ['The radio has said that since 1983, Kaka.', 'रेडियो ये 1983 से बोल रहा है, काका।', 'रेडिओ हे 1983 पासून सांगतोय, काका.'],
      { to: 'kaka', k: 'over' },
    );
    S.with = m;
    r.turn(m);
    m.turn(r);
    yield* S.say(
      'meera',
      [
        'Every letter of Navkinara comes from one address. The roof of his own tower, at Cuffe Parade. He sits up there at night, alone with his plans.',
        'नवकिनारा की हर चिट्ठी एक ही पते से आती है। कफ परेड, उसके अपने टावर की छत। रात को वहीं बैठता है, अकेला, अपने नक्शों के साथ।',
        'नवकिनाराचं प्रत्येक पत्र एकाच पत्त्यावरून येतं. कफ परेड, त्याच्याच टॉवरचं छत. रात्री तिथेच बसतो, एकटा, त्याच्या नकाशांसोबत.',
      ],
      { to: 'raghu', k: 'close' },
    );
    yield* S.say('raghu', ['He will have burnt the lease long ago.', 'पट्टा तो उसने कब का जला दिया होगा।', 'भाडेपट्टा त्याने कधीच जाळला असेल.'], {
      to: 'meera',
      k: 'over',
    });
    yield* S.say(
      'meera',
      [
        'He was born under that paper, Arjun. A man like that does not burn it. He keeps it to look at.',
        'वो उसी काग़ज़ के नीचे पैदा हुआ था, अर्जुन। ऐसा आदमी जलाता नहीं। देखने के लिए रखता है।',
        'तो त्याच कागदाखाली जन्मला, अर्जुन. असा माणूस जाळत नाही. बघण्यासाठी जपून ठेवतो.',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
    if (d) {
      r.turn(d);
      m.turn(d);
      S.with = d;
      r.look = undefined;
      yield* S.say(
        'dattu',
        [
          'They have moved me to that tower, son. The key of the lift is with me till six. Come in by the front door, like a person.',
          'मुझे अब उसी टावर पे लगाया है, बेटा। छह बजे तक लिफ़्ट की चाबी मेरे पास है। सामने के दरवाज़े से आ, इंसान की तरह।',
          'मला आता त्याच टॉवरवर नेमलंय, बाळा. सहापर्यंत लिफ्टची चावी माझ्याकडे आहे. पुढच्या दारातून ये, माणसासारखा.',
        ],
        { to: 'raghu', k: 'close' },
      );
      yield* S.say('raghu', ['Baba. Why would you do that?', 'बाबा। आप ऐसा क्यों करोगे?', 'बाबा. तुम्ही असं का कराल?'], {
        to: 'dattu',
        k: 'over',
      });
      yield* S.say(
        'dattu',
        [
          'You told me the truth, with sugar in it. Do you know how rare that is?',
          'तूने सच बोला था, शक्कर डाल के। पता है ये कितना कम मिलता है?',
          'तू खरं बोललास, साखर घालून. माहीत आहे हे किती दुर्मीळ आहे?',
        ],
        { to: 'raghu', k: 'close', g: 'nod' },
      );
    } else if (s) {
      r.turn(s);
      m.turn(s);
      S.with = s;
      yield* S.say(
        'salim',
        [
          'The old watchman from the yard sits at that lift now. He asked the office about your stock check. Since then there are two more men at the door.',
          'गोदाम वाला बूढ़ा चौकीदार अब उसी लिफ़्ट पे बैठता है। उसने ऑफिस से तेरे माल गिनने का पूछा था। तब से दरवाज़े पे दो आदमी और हैं।',
          'गोदामातला म्हातारा वॉचमन आता त्याच लिफ्टपाशी बसतो. त्याने ऑफिसात तुझ्या माल मोजण्याचं विचारलं. तेव्हापासून दारात आणखी दोन माणसं आहेत.',
        ],
        { to: 'raghu', k: 'close' },
      );
      yield* S.say(
        'raghu',
        [
          'He was cold, he shared his chair with me, and I told him a story.',
          'ठंड में बैठा था, मुझे अपने पास बिठाया, और मैंने उसे कहानी सुना दी।',
          'थंडीत बसला होता, मला जवळ बसवलं, आणि मी त्याला थाप मारली.',
        ],
        { to: 'salim', k: 'close' },
      );
      yield* S.say(
        'kaka',
        [
          'Then take the bat. And next time take the truth. It weighs less.',
          'तो बैट ले जा। और अगली बार सच ले जाना। हल्का होता है।',
          'मग बॅट घेऊन जा. आणि पुढच्या वेळी खरं घेऊन जा. हलकं असतं.',
        ],
        { to: 'raghu', k: 'close' },
      );
    }
  },
  end(S) {
    if (S.moved || PL.on || hyp(PL.x - 900.6, PL.z - 1349.4) > 4) placePlayer(900.6, 1349.6, 0.8);
    S.stay(22.75);
    S.yaw = 0.8;
    const v = ensureTaxi();
    if (hyp(v.x - PL.x, v.z - PL.z) > 45) {
      S.park(v, 890.5, 1343, 0.1);
      v.ai = 'mine';
    }
  },
};
/* the wind up there, and later on the bridge. dir = a world direction; w = how strong; told a second before it comes */
const GUST = { t: 0, on: 0, x: 0, z: 0, w: 0 };
function gustStep(dt, o) {
  const G = GUST;
  if (G.on > 0) {
    G.on -= dt;
    const k = Math.sin(sat(G.on / G.len) * PI) * G.w * dt;
    if (PL.on) {
      const v = PL.on;
      v.vx += G.x * k;
      v.vz += G.z * k;
      v.rv += (G.x * Math.cos(v.yaw) - G.z * Math.sin(v.yaw)) * k * 0.1;
    } else if (!PL.air && !PL.dead && PL.person.st !== 'down') {
      const s = PL.low || (o.hold && o.hold()) ? 0.1 : 1;
      PL.x += G.x * k * 0.42 * s;
      PL.z += G.z * k * 0.42 * s;
      pushOut(PL, 0.3);
      if (s === 1) {
        PL.st = Math.max(0, PL.st - 9 * dt);
        G.felt = (G.felt || 0) + dt;
      }
    }
    for (const p of PEDS)
      if (p.foe && p.st !== 'down' && hyp(p.x - PL.x, p.z - PL.z) < 30) {
        p.x += G.x * k * 0.3;
        p.z += G.z * k * 0.3;
      }
    if (CAM.shake < 0.22) CAM.shake = 0.22;
    if (rng() < dt * 26) {
      const a = rng() * 8 - 4,
        b = rng() * 6;
      burst('spray', PL.x - G.x * 6 + G.z * a, PL.y + 0.4 + b * 0.3, PL.z - G.z * 6 - G.x * a, 1, G.x * 11, G.z * 11);
    }
    return true;
  }
  if ((G.t -= dt) < 0) {
    if (!G.warn) {
      G.warn = 1;
      G.t = o.lead ?? 1.0;
      const a = o.dir();
      G.x = a[0];
      G.z = a[1];
      G.w = o.w;
      SFX('wind');
      SUBS.cap(['the wind gathers', 'हवा ज़ोर पकड़ती है', 'वारा जोर धरतो']);
    } else {
      G.warn = 0;
      G.on = G.len = o.len ?? 1.3;
      G.felt = 0;
      G.t = (o.every ?? 6) + rng() * 2;
    }
  }
  return false;
}
SCN.m11_karnik = {
  /* ninety-nine years on one sheet, and the boy who once copied it with a school pencil */
  place(S, c) {
    const T = (S.T = roof11()),
      C = (S.C = T.cab),
      y = (S.y = T.y);
    cabin11();
    yardClear(c);
    if (PL.on) exitVehicle(true);
    S.sky({ h: 23.6, rain: 0.3, cover: 0.95 });
    const q = C(0.35, -0.05);
    if (!upThere(PL) || hyp(PL.x - q[0], PL.z - q[1]) > 40) {
      S.go(q[0], q[1]);
      PL.y = y;
      syncPerson();
    }
    S.gy = y;
    DEKO.lease.visible = true;
    S.undo.push(() => {
      DEKO.lease.visible = false;
    });
    const r = S.hero(q[0], q[1], T.cy + PI, y);
    r.look = atH(C(0.45, -0.8), y + 0.85);
    const k = S.cast('karnik', ...C(0.75, 5.6), T.cy + PI, y),
      v = S.cast('vicky', ...C(2.0, 6.0), T.cy + PI, y);
    v.p.o.umb = srgb('#1c1e24');
    S.men = ['mate', 'boy2', 'tiger', 'boy1', 'guard'].slice(0, MIS.flag.vicky === 'listen' ? 3 : 5).map((id, i) => {
      const l = [-1.4, 1.7, -3.9, -5.4, -7.2][i],
        a = S.cast(id, ...C(l, 7.0 + (i > 1 ? 1.1 : 0)), T.cy + PI, y);
      a.look = r;
      return a;
    });
    S.side = 1;
  },
  *run(S) {
    const { raghu: r, karnik: k, vicky: v } = S.A,
      { C, y, T } = S;
    S.other = q => (q === r ? k : r);
    /* he does not touch it yet: it lies under the lamp, as it has lain for the other one every night */ S.cut(
      S.wide(atH(C(-1.42, -0.02), y + 1.5), atH(C(0.35, -0.28), y + 1.27), {
        p2: atH(C(-1.28, -0.03), y + 1.49),
        d: 5,
        fov: 42,
        raw: 1,
        lamp: [atH(C(0.1, -0.1), y + 2.3), atH(C(0.35, -0.62), y + 0.9), 2.2],
        name: 'the table',
      }),
    );
    r.g('down', { d: 1e3 });
    yield 1.7;
    S.cut(
      S.wide(atH(C(0.42, -0.35), y + 1.52), atH(C(0.45, -0.8), y + 0.853), {
        p2: atH(C(0.43, -0.42), y + 1.42),
        d: 8,
        fov: 30,
        raw: 1,
        lamp: [atH(C(0.84, -0.88), y + 1.36), atH(C(0.45, -0.8), y + 0.853), 2.6],
        name: 'the lease',
      }),
    );
    SCORE.play('sad');
    yield 1.0;
    yield* S.say(
      'raghu',
      [
        '“Ninety-nine years ... and thereafter to the tenants.”',
        '“निन्यानवे साल ... और उसके बाद किराएदारों को।”',
        '“नव्याण्णव वर्षं ... आणि त्यानंतर भाडेकरूंना.”',
      ],
      { stay: 1, gap: 0.4 },
    );
    yield* S.say(
      'karnik',
      [
        'It ran out in March. Nobody read it but me.',
        'मार्च में पूरे हो गए। मेरे सिवा किसी ने पढ़ा नहीं।',
        'मार्चमध्ये संपली. माझ्याशिवाय कोणी वाचलं नाही.',
      ],
      { stay: 1, vo: 1 },
    );
    DEKO.lease.visible = false;
    r.drop();
    r.hold('R', 'paper', 'chest');
    r.look = undefined;
    r.turn(k);
    k.walk(...C(0.55, 2.5), { sp: 1.0, yaw: T.cy + PI });
    v.walk(...C(1.6, 3.2), { sp: 1.0, yaw: T.cy + PI });
    S.cut(S.wide(atH(C(-0.55, -0.55), y + 1.62), k, { fov: 34, dof: 0.5, foc: k, low: 0.1, raw: 1, name: 'karnik comes out of the rain' }));
    yield* S.until(S.there(k), 4);
    k.look = r;
    yield* S.say(
      'karnik',
      [
        'I was nine when I copied that page with a school pencil. My mother could not read it. I promised her a house with a lift.',
        'नौ साल का था, जब स्कूल की पेंसिल से वो पन्ना उतारा था। माँ को पढ़ना नहीं आता था। मैंने उसे लिफ़्ट वाले घर का वादा किया।',
        'नऊ वर्षांचा होतो, शाळेच्या पेन्सिलने ते पान उतरवलं. आईला वाचता येत नव्हतं. मी तिला लिफ्टवाल्या घराचं वचन दिलं.',
      ],
      { shot: S.close(k, r, { d: 1.7, raw: 1 }) },
    );
    yield* S.say('raghu', ['And did she get it?', 'और मिला उसे?', 'आणि मिळालं तिला?'], { shot: S.close(r, k, { d: 1.5, raw: 1 }) });
    yield* S.say(
      'karnik',
      [
        'The twenty-first floor. She says it is very quiet there.',
        'इक्कीसवीं मंज़िल। कहती है, वहाँ बहुत शांति है।',
        'एकविसावा मजला. म्हणते, तिथे फार शांतता आहे.',
      ],
      { shot: S.close(k, r, { d: 1.5, push: 0.05, raw: 1 }), gap: 0.5 },
    );
    yield* S.say('raghu', ['Nobody asks her if she has eaten.', 'कोई पूछता नहीं होगा, खाना खाया क्या।', 'जेवलीस का, असं विचारणारं कोणी नसेल.'], {
      shot: S.close(r, k, { d: 1.4, raw: 1 }),
      gap: 1.0,
    });
    S.cut(S.close(k, r, { d: 1.35, fov: 21, raw: 1 }));
    yield 1.4;
    SCORE.play('tense');
    yield* S.say(
      'karnik',
      [
        'Vicky. Take the paper and the seven books over the Sea Link, before they close it. In the morning there will be no lease, and no chawl.',
        'विकी। काग़ज़ और सातों बहियाँ सी लिंक के पार ले जाओ, बंद होने से पहले। सुबह न कोई पट्टा होगा, न कोई चॉल।',
        'विकी. कागद आणि सातही वह्या सी लिंकपलीकडे घेऊन जा, बंद व्हायच्या आत. सकाळी ना भाडेपट्टा असेल, ना चाळ.',
      ],
      { to: 'vicky', stay: 1 },
    );
    v.look = r;
    if (MIS.flag.vicky === 'listen') {
      yield* S.say(
        'vicky',
        [
          'Saheb. You gave me your word. Nobody gets hurt.',
          'साहब। आपने ज़बान दी थी। किसी को चोट नहीं लगेगी।',
          'साहेब. तुम्ही शब्द दिला होता. कोणालाही इजा होणार नाही.',
        ],
        { shot: S.close(v, k, { d: 1.6, raw: 1 }) },
      );
      yield* S.say('karnik', ['And nobody will. If he sits down.', 'और नहीं लगेगी। अगर ये बैठ जाए।', 'आणि होणारही नाही. जर हा खाली बसला.'], {
        to: 'raghu',
        shot: S.close(k, r, { d: 1.5, raw: 1 }),
      });
    }
    /* he takes the sheet out of Arjun's hand and cannot look at him */ v.walk(...C(0.95, 1.35), { sp: 1.0, yaw: T.cy + PI });
    S.cut(S.wide(atH(C(-0.62, -0.5), y + 1.6), v, { fov: 34, dof: 0.4, foc: v, low: 0.08, raw: 1, name: 'vicky comes for the paper' }));
    yield* S.until(S.there(v), 3);
    v.p.o.umb = null;
    v.look = [r.x, y + 1.0, r.z];
    r.look = v;
    v.g('take', { d: 1.3 });
    S.cut(S.two(r, v, { d: 1.8, raw: 1, side: -1 }));
    yield 0.6;
    r.hold('R', null);
    v.hold('R', 'paper', 'chest');
    S.sfx('paper');
    yield 0.5;
    yield* S.say(
      'raghu',
      [
        'You have a line through your seven, Vicky. My whole life I could read what you write.',
        'तेरे सात के बीच में लकीर है, विकी। तेरा लिखा मैं ज़िंदगी भर पढ़ सका हूँ।',
        'तुझ्या सातात एक रेघ आहे, विकी. तू लिहिलेलं मी आयुष्यभर वाचू शकलोय.',
      ],
      { to: 'vicky', shot: S.close(r, v, { d: 1.4, raw: 1 }), gap: 0.4 },
    );
    v.walk([C(2.0, 4.2), T.R(-5.4, 1.2), T.R(...LIFT11)], { sp: 2.2 });
    k.turn(v.p);
    S.men.forEach((a, i) => a.walk(...C([-1.3, 2.1, -2.4, -3.8, 0.4][i], 3.6 + (i > 1 ? 0.9 : 0)), { sp: 1.0, yaw: T.cy + PI }));
    S.cut(S.wide(atH(C(1.3, -0.3), y + 1.55), S.men[0], { fov: 44, raw: 1, name: 'they come closer' }));
    k.walk(...C(-2.4, 7.4), { sp: 0.9 });
    yield 2.0;
    yield* S.say(
      'raghu',
      ['All right. Who wants to be home first?', 'ठीक है। सबसे पहले घर किसको जाना है?', 'बरं. सगळ्यात आधी घरी कोणाला जायचंय?'],
      { stay: 1, shot: S.close(r, null, { d: 1.5, raw: 1 }) },
    );
  },
  end(S, c) {
    const T = roof11(),
      C = T.cab;
    if (DEKO.lease) DEKO.lease.visible = false;
    if (!upThere(PL) || hyp(PL.x - C(0, 0)[0], PL.z - C(0, 0)[1]) > 12 || S.C) {
      heroUp(0, 0, 0);
      const q = C(0.3, 0.3);
      PL.x = q[0];
      PL.z = q[1];
      PL.yaw = T.cy;
      syncPerson();
    }
    S.yaw = T.cy;
    c.foes = [];
    const n = MIS.flag.vicky === 'listen' ? 3 : 5,
      ids = ['mate', 'boy2', 'tiger', 'boy1', 'guard'],
      t = TURF.reduce((a, q) => (hyp(q.ax - T.P.x, q.az - T.P.z) < hyp(a.ax - T.P.x, a.az - T.P.z) ? q : a));
    for (let i = 0; i < n; i++) {
      const q = C([-1.3, 2.1, -2.4, -3.8, 0.4][i], 4.2 + (i > 1 ? 1.2 : 0)),
        p = makeFoe(t, q[0], q[1], { hp: 40, arm: i === 4 ? 1 : 0, mad: true });
      p.o = CAST[ids[i]].wear();
      if (!HUM.by[p.o.ty]) p.o.ty = 'youth';
      p.o.phone = 0;
      p.o.umb = p.o.prop = null;
      p.who = ids[i];
      p.y = T.y;
      p.roof = 1;
      p.cd = 1.2 + i * 0.5;
      matter(p);
      c.foes.push(p);
    }
  },
};
SCN.m11_end = {
  /* one leaves by the sky, one by the lift. From the edge of the roof the whole bay can be seen, and one pair of headlamps on it */
  place(S, c) {
    const T = (S.T = roof11()),
      { P, R, y } = T;
    S.gy = y;
    S.sky({ h: 4.35, rain: 0.7, cover: 1 });
    if (!upThere(PL)) {
      S.go(P.x, P.z);
      PL.y = y;
      syncPerson();
    }
    let h = P.h && !P.h.gone && P.h !== PL.on && hyp(P.h.x - P.x, P.h.z - P.z) < 6 ? P.h : null;
    if (!h && typeof newHeli === 'function') {
      h = P.h = newHeli('civil', P.x, P.y, P.z, P.yaw);
      h.pad = P;
      h.home = [P.x, P.y, P.z, P.yaw];
      VEHS.push(h);
    }
    S.h = h;
    if (h) {
      h.driver = srgb('#e9e4d8');
      h.lights = 1;
    }
    S.hero(...R(3.9, -7.6), P.yaw + 0.1, y).look = h ? [P.x, P.y + 1.2, P.z] : null;
    const k = S.cast('karnik', ...R(4.35, 1.5), P.yaw + PI, P.y);
    k.hold('R', 'tin');
    S.side = 1;
    const dx = -650 - P.x,
      dz = 985 - P.z,
      d = hyp(dx, dz);
    S.e = R(2.7, 11.9);
    S.ey = Math.atan2(dx, dz);
  },
  *run(S) {
    const { raghu: r, karnik: k } = S.A,
      { T, h } = S,
      { P, R, y } = T;
    S.sfx('wind', ['storm', 'तूफ़ान', 'वादळ']);
    S.cut(
      S.wide(atH(R(2.2, -12.0), y + 1.75), atH(R(3.9, -0.5), P.y + 0.7), {
        p2: atH(R(2.5, -11.2), y + 1.7),
        d: 6,
        fov: 44,
        see: [],
        name: 'the pad in the rain',
      }),
    );
    yield 1.4;
    k.turn(r);
    k.look = r;
    yield* S.say(
      'karnik',
      [
        'You should have taken the taxi with the air-conditioning, Arjunnath.',
        'एसी वाली टैक्सी ले लेनी चाहिए थी, अर्जुननाथ।',
        'एसीवाली टॅक्सी घ्यायला हवी होतीत, अर्जुननाथ.',
      ],
      { to: 'raghu', shot: S.close(k, null, { d: 2.0, raw: 1, up: -0.15, ang: 0.5 }) },
    );
    yield* S.say(
      'raghu',
      ['I like to hear the street, saheb!', 'मुझे सड़क की आवाज़ सुनना पसंद है, साहब!', 'मला रस्त्याचा आवाज ऐकायला आवडतो, साहेब!'],
      { to: 'karnik', shot: S.close(r, null, { d: 1.6, raw: 1 }) },
    );
    k.walk(...R(1.9, 1.0), { sp: 1.4, floor: P.y });
    S.cut(
      S.wide(atH(R(6.6, -9.4), P.y + 1.4), atH(R(0, 0), P.y + 1.5), {
        p2: atH(R(7.4, -10.6), P.y + 2.2),
        d: 7,
        fov: 46,
        see: [],
        raw: 1,
        name: 'he leaves',
      }),
    );
    yield 1.5;
    k.leave();
    S.own.splice(S.own.indexOf(k), 1);
    delete S.A.karnik;
    if (h && typeof flyTo === 'function') {
      const st = S.step,
        aim = [P.x + 260, P.y + 60, P.z - 420];
      let t = 0;
      S.step = function (dt) {
        if (!S.ended && VEHS.includes(h)) {
          t += dt;
          h.eng = true;
          flyTo(h, t < 3.4 ? P.x : aim[0], P.y + (t < 3.4 ? 16 : 60), t < 3.4 ? P.z : aim[2], null, dt);
        }
        return st.call(S, dt);
      };
      S.undo.push(() => {
        h.driver = null;
        if (hyp(h.x - P.x, h.z - P.z) > 6) {
          h.gone = true;
          const i = VEHS.indexOf(h);
          if (i >= 0) VEHS.splice(i, 1);
          P.h = null;
        }
      });
    }
    yield 4.2;
    r.put(S.e[0], S.e[1], S.ey, y);
    r.look = [-900, 25, 1200];
    {
      const X = -1100 - S.e[0],
        Z = 1080 - S.e[1],
        L = hyp(X, Z),
        at = (b, o) => [S.e[0] - (X / L) * b - (Z / L) * o, S.e[1] - (Z / L) * b + (X / L) * o];
      S.cut(
        S.wide(atH(at(3.0, 0.95), y + 2.05), [-1100, 20, 1080], {
          p2: atH(at(2.3, 0.8), y + 1.95),
          d: 6,
          fov: 44,
          raw: 1,
          name: 'the whole bay',
        }),
      );
    }
    yield 1.6;
    r.hold('R', 'phone');
    yield* S.say(
      'meera',
      [
        'Arjun! They are closing the Sea Link, the waves come over the wall! A grey car has just gone through the barrier. It did not even slow down!',
        'अर्जुन! सी लिंक बंद कर रहे हैं, लहरें दीवार के ऊपर से आ रही हैं! अभी एक स्लेटी गाड़ी बैरियर तोड़ के निकली। धीमी तक नहीं हुई!',
        'अर्जुन! सी लिंक बंद करतायत, लाटा भिंतीवरून येतायत! आत्ताच एक राखाडी गाडी बॅरियर तोडून गेली. हळूसुद्धा झाली नाही!',
      ],
      { vo: 1, phone: 1, shot: S.close(r, null, { d: 1.6, ang: 0.5, raw: 1 }) },
    );
    yield* S.say('raghu', ['Did he indicate?', 'इंडिकेटर दिया था उसने?', 'इंडिकेटर दिला होता त्याने?'], { stay: 1 });
    yield* S.say('meera', ['What? No!', 'क्या? नहीं!', 'काय? नाही!'], { vo: 1, phone: 1, stay: 1, gap: 0.4 });
    yield* S.say('raghu', ['Then something is very wrong.', 'तो फिर कुछ बहुत गड़बड़ है।', 'मग काहीतरी फार चुकलंय.'], {
      shot: S.close(r, null, { d: 1.3, ang: 0.4, push: 0.06, fov: 22, raw: 1 }),
      gap: 0.5,
    });
  },
  end(S, c) {
    const P = tower11();
    for (const p of c.foes || []) {
      p.gone = true;
      p.keep = false;
    }
    if (P && P.door) {
      placePlayer(P.door[0], P.door[1], P.door[2]);
      S.yaw = P.door[2];
      const v = ensureTaxi(),
        s = roadSpot(P.door[0], P.door[1], 120, 5);
      S.park(v, s.x, s.z, s.yaw);
      v.ai = 'mine';
      v.hp = Math.max(v.hp, 90);
    }
    S.stay(4.4);
  },
};
/* the round of the boy with the torch, and the man in front of the cabin */
const ROUND11 = [
  [-4.4, -11.6],
  [4.1, -11.6],
  [4.1, -5.8],
  [4.1, 3.6],
  [4.8, 7.4],
  [0.6, 7.6],
  [-5.2, 7.0],
  [-5.4, 1.2],
  [-5.1, -2.9],
  [-1.4, -4.6],
  [-1.1, -9.2],
];
function roofWatch(c, dt) {
  const T = roof11();
  let s = 0,
    who = null;
  c.wt = (c.wt || 0) - dt;
  const test = c.wt <= 0;
  if (test) c.wt = 0.11;
  for (const w of c.men) {
    const a = w.a;
    if (w.torch) {
      MIS.torch.sway = w.stop > 0 ? 0.55 * Math.sin(w.stop * 1.9) : 0.12 * Math.sin((c.t = (c.t || 0) + dt));
      if (w.stop > 0) w.stop -= dt;
      else if (!a.path) {
        if (w.go) {
          w.go = false;
          w.stop = 1.5;
        } else {
          const q = T.R(...ROUND11[w.i]);
          a.face = null;
          a.walk(q[0], q[1], { sp: 1.1, floor: T.y });
          w.i = (w.i + 1) % ROUND11.length;
          w.go = true;
        }
      }
    } else if (w.cab) {
      /* he walks to the edge to look at the sea and comes back */ w.t = (w.t || 0) + dt;
      const k = w.t % 19;
      if (k < 7 && w.at !== 0) {
        w.at = 0;
        const q = T.R(-2.2, 8.7);
        a.walk(q[0], q[1], { sp: 1, floor: T.y, yaw: T.P.yaw + PI });
      } else if (k >= 7 && w.at !== 1) {
        w.at = 1;
        const q = T.R(4.0, 11.0);
        a.walk(q[0], q[1], { sp: 1, floor: T.y, yaw: T.P.yaw });
      }
    }
    if (test) {
      let q = sees(a, w.far, w.half) * 0.55;
      if (w.torch) {
        const b = a.b,
          y0 = b.yaw;
        b.yaw += MIS.torch.sway;
        q = Math.max(q, sees(a, 13, 0.3) * 1.3);
        b.yaw = y0;
      }
      const d = hyp(a.b.x - PL.x, a.b.z - PL.z);
      if ((PL.sp || 0) > 3.4 && d < 7) q = Math.max(q, 0.28 * (1 - d / 9));
      if (q > s) {
        s = q;
        who = w;
      }
    }
  }
  if (test) {
    c.see = s;
    c.who = who;
  }
  s = c.see || 0;
  c.sus = sat(c.sus + (s > 0 ? s * 0.95 + 0.05 : -0.15) * dt);
  MIS.peak = Math.max(MIS.peak, c.sus);
  return c.sus >= 1;
}
STORY.push({
  title: 'Naksha',
  dev: 'नक्शा',
  act: 'Act three',
  brief: 'The first lease of the house lies on the roof of Karnik’s own tower.',
  at: () => [900.6, 1349.4],
  medal: ['Reach the cabin without being noticed', () => MIS.peak < 0.6 && !MIS.alarm],
  par: 360,
  *run() {
    const k = MIS.take(),
      c = { sus: 0 },
      P = tower11();
    MIS.quiet();
    if (!P) {
      yield* film('m11_open', c);
      return MIS.pay(1500);
    }
    const T = roof11();
    cabin11();
    if (!k) {
      MIS.peak = 0;
      MIS.alarm = false;
    } else MIS.hour(23);
    const bad = w => {
        yardClear(c);
        for (const f of c.foes || [])
          if (!beaten(f)) {
            f.gone = true;
            f.keep = false;
          }
        if (upThere(PL)) placePlayer(...P.door);
        return { fail: w };
      },
      up = { on: k > 1 };
    if (k < 1) {
      yield* film('m11_open', c);
      MIS.cp(1);
    }
    if (k < 2) {
      const D = P.door,
        r = yield* goto_(D[0], D[1], 'Karnik’s tower', { r: 3.4, obj: 'Go to Karnik’s tower at Cuffe Parade' });
      if (r && r.fail) return bad(r.fail);
      const m = marker(D[0], D[1], { icon: 'M', label: 'The lift', r: 1.6 }),
        key = MIS.flag.dattu !== 'lie';
      let go_ = false,
        fight = null;
      if (key) {
        const q = spotAt(D[0], D[1], D[2])(1.5, 0.6),
          d = (c.dat = standIn('dattu', q[0], q[1], D[2]));
        yield* say(
          'dattu',
          ['Top button, son. And mind the wind.', 'सबसे ऊपर वाला बटन, बेटा। और हवा से सँभलना।', 'सगळ्यात वरचं बटण, बाळा. आणि वाऱ्याला सांभाळ.'],
          2.4,
        );
        d.look = 'me';
      } else {
        const F = spotAt(D[0], D[1], D[2]),
          t = TURF.reduce((a, q) => (hyp(q.ax - D[0], q.az - D[1]) < hyp(a.ax - D[0], a.az - D[1]) ? q : a));
        fight = [
          [-1.2, 1.1],
          [1.3, 1.4],
        ].map(([l, a], i) => {
          const q = F(l, a),
            p = makeFoe(t, q[0], q[1], { hp: 40, arm: 0, mad: true });
          p.o = CAST[i ? 'guard' : 'mate'].wear();
          p.who = i ? 'guard' : 'mate';
          p.cd = 1.4 + i * 0.5;
          return matter(p);
        });
        SUBS.show('guard', ['Stock check? Here is your stock check!', 'माल गिनना है? ये ले, गिन!', 'माल मोजायचाय? हे घे, मोज!']);
        yield () => {
          UI.obj('Get past the two men at the lift');
          return fight.every(beaten);
        };
        UI.obj('');
        SFX('clink');
        SUBS.cap(['a key falls', 'चाबी गिरती है', 'चावी पडते']);
      }
      MIS.acts = [
        () =>
          !PL.on && !GAME.fade && hyp(PL.x - D[0], PL.z - D[1]) < 3 && PL.y < 4
            ? {
                txt: 'Take the lift to the roof',
                fn: () => {
                  go_ = true;
                },
              }
            : null,
      ];
      yield () => {
        UI.obj('Take the lift to the roof  {act}');
        return go_ || upThere(PL);
      };
      MIS.acts = null;
      unmark(m);
      if (c.dat) {
        MIS.world.push({ a: c.dat, t: 4 });
      }
      UI.obj('');
      if (!upThere(PL)) {
        if (typeof liftTo === 'function') liftTo(P.lift[0], P.lift[1], P.lift[2], P.lyaw);
        else heroUp(...LIFT11, 1.4);
      }
      let w = 6;
      yield dt => (w -= dt) < 0 || (upThere(PL) && !GAME.fade);
      if (!upThere(PL)) heroUp(...LIFT11, 1.4);
      MIS.cp(2);
    } else if (k === 2) {
      heroUp(...LIFT11, 1.4);
      CAM.yaw = P.lyaw;
      CAM.snap = true;
    }
    if (k < 3) {
      DEKO.lease.visible = true;
      const M = (c.men = []),
        put = (w, o) => {
          M.push(Object.assign({ a: w }, o));
          return w;
        };
      {
        const t = put(roofMan('tiger', ...ROUND11[1], PI), { torch: 1, i: 2, far: 9, half: 0.9 });
        t.hold('R', 'torch');
        MIS.torch = { a: t };
        put(roofMan('mate', 4.9, -8.0, PI / 2), { far: 8, half: 0.75 }).g('read');
        put(roofMan('boy2', -2.2, 8.7, PI), { far: 7.5, half: 0.85, cab: 1 });
      }
      const tb = T.cab(0.4, -0.25),
        m = marker(tb[0], tb[1], { icon: 'M', label: 'The cabin', r: 1.2 });
      m.y = T.y;
      let take = false,
        off = 0;
      MIS.acts = [
        () =>
          hyp(PL.x - tb[0], PL.z - tb[1]) < 1.7 && upThere(PL)
            ? {
                txt: 'Take the lease of 1926',
                fn: () => {
                  take = true;
                },
              }
            : null,
      ];
      UI.hint('One man walks round with a torch, one reads by the stair, one keeps going to look at the sea. Wait for the moment');
      let alarm = false;
      yield dt => {
        UI.obj('Get to the cabin on the far corner of the roof');
        off = upThere(PL) ? 0 : off + dt;
        if (off > 3) return true;
        alarm = roofWatch(c, dt);
        MIS.bar([c.sus, ['They notice you', 'नज़र पड़ रही है', 'नजर पडतेय'], 1]);
        return take || alarm;
      };
      MIS.bar();
      MIS.acts = null;
      unmark(m);
      if (off > 3) return bad('You came down the quick way');
      if (alarm) {
        MIS.alarm = true;
        SFX('whistle');
        SUBS.show('tiger', ['Taxi-wala! On my roof!', 'टैक्सीवाला! मेरी छत पे!', 'टॅक्सीवाला! माझ्या छतावर!']);
        const L = (c.foes = M.map((w, i) => {
          const b = w.a.b,
            p = makeFoe(TURF[0], b.x, b.z, { hp: 36, arm: 0, mad: true });
          p.o = CAST[w.a.id].wear();
          p.who = w.a.id;
          p.y = T.y;
          p.roof = 1;
          p.cd = 1.2 + i * 0.5;
          w.a.leave();
          return matter(p);
        }));
        c.men = null;
        MIS.torch = null;
        yield () => {
          UI.obj('Deal with the watchmen');
          for (const p of L) if (!beaten(p)) inRoof(p);
          return L.every(beaten);
        };
        UI.obj('Take the lease from the cabin');
        const m3 = marker(tb[0], tb[1], { icon: 'M', label: 'The lease', r: 1.2 });
        m3.y = T.y;
        MIS.acts = [
          () =>
            hyp(PL.x - tb[0], PL.z - tb[1]) < 1.7 && upThere(PL)
              ? {
                  txt: 'Take the lease of 1926',
                  fn: () => {
                    take = true;
                  },
                }
              : null,
        ];
        yield () => take || (!upThere(PL) && PL.y < 4);
        unmark(m3);
        MIS.acts = null;
        if (!take) return bad('You came down the quick way');
        for (const p of L) {
          p.gone = true;
          p.keep = false;
        }
        c.foes = null;
      }
      UI.obj('');
      MIS.cp(3);
    } else {
      heroUp(-1.5, 6.6, 0);
    }
    if (k > 2) SCN.m11_karnik.end({}, c);
    else yield* film('m11_karnik', c);
    GUST.t = 5;
    GUST.on = 0;
    let off = 0;
    UI.hint('When the wind gathers, crouch {crouch} or stand close to the cabin');
    yield dt => {
      const n = c.foes.filter(p => !beaten(p));
      UI.obj('Nobody is leaving yet  ·  ' + n.length + ' left');
      gustStep(dt, {
        every: 6.5,
        w: 7.5,
        len: 1.2,
        dir: () => {
          const a = T.P.yaw + 2.2;
          return [Math.sin(a), Math.cos(a)];
        },
        hold: () => hyp(PL.x - T.cab(0, 0)[0], PL.z - T.cab(0, 0)[1]) < 3.6,
      });
      for (const p of n) inRoof(p);
      off = upThere(PL) ? 0 : off + dt;
      return off > 3 || !n.length;
    };
    if (off > 3) return bad('You came down the quick way');
    UI.obj('');
    yield wait(1.0);
    yield* film('m11_end', c);
    return MIS.pay(1600);
  },
});

/* ============================================================ 12  TOOFAN ============================================================
   The Sea Link in the storm: gusts, waves over the wall, whatever people left standing there. Then forty metres on foot, one hand, and one bag */
const link12 = () =>
  link12.v ||
  (link12.v = (() => {
    const e = BR.e,
      at = (s, lat = 0) => {
        const o = edgeAt(e, s, {});
        return {
          x: o.x + o.dz * lat,
          z: o.z - o.dx * lat,
          yaw: Math.atan2(o.dx, o.dz),
          y: bridgeY(clamp(s, 0, e.len)),
          dx: o.dx,
          dz: o.dz,
        };
      };
    return {
      e,
      len: e.len,
      at,
      s: (x, z) => {
        const b = bridgeAt(x, z);
        return b.on ? _br.s : null;
      },
    };
  })());
const EDGE12 = 1768,
  WALK12 = EDGE12 - 46; /* the high point of the main span; and where the road is blocked for wheels */
const mercy = () => (MIS.flag.sandy === 'go' ? 1 : 0) + (MIS.flag.dattu === 'true' ? 1 : 0) + (MIS.flag.vicky === 'listen' ? 1 : 0);
/* weather of the last mission. It belongs to the mission and is handed back however that ends */
const STORM = { was: null };
STORM.on = h => {
  if (!STORM.was) STORM.was = { auto: WX.auto, target: WX.target, t: WX.t, over: DAY.over, run: DAY.run };
  WX.auto = false;
  WX.target = WX.rain = 1;
  WX.cover = DAY.over = 1;
  GU.uWet.value = 1;
  DAY.run = false;
  if (h !== undefined) setHour(h);
};
STORM.off = h => {
  const w = STORM.was;
  if (!w) return;
  STORM.was = null;
  /* a clear morning, or the weather he had chosen in the menu */ WX.auto = w.auto;
  WX.target = WX.rain = w.auto ? 0 : w.target;
  WX.t = 60;
  WX.cover = DAY.over = 0.25;
  DAY.run = w.run;
  setHour(h ?? DAY.h);
};
HOOK.load.push(() => {
  /* saved on the bridge: the weather from before the storm goes into the save, or it would rain for ever after loading */ if (
    typeof SV !== 'undefined' &&
    SV.text
  ) {
    const f = SV.text;
    SV.text = function (...a) {
      const w = STORM.was;
      if (!w) return f.apply(this, a);
      const o = [WX.auto, WX.target];
      WX.auto = w.auto;
      WX.target = w.auto ? 0 : w.target;
      try {
        return f.apply(this, a);
      } finally {
        [WX.auto, WX.target] = o;
      }
    };
  }
  {
    const f = failMission;
    failMission = function (w) {
      f(w);
      STORM.off();
      if (MIS.junk12) MIS.junk12();
      if (MIS.c9) clear9(MIS.c9);
      LOOSE.length = 0;
      MIS.onCrate = null;
      if (DEKO.booth) showBooth(false);
    };
  }
  Object.assign(CAST, {
    warden: {
      name: ['Bridge warden', 'ब्रिज गार्ड', 'पूल रक्षक'],
      col: '#f0c040',
      f0: 118,
      rate: 5.8,
      tract: 1,
      talk: 'talk3',
      listen: 'listen',
      idle: 'wait',
      pace: 1.3,
      seed: 101,
      wear: () => ({
        ty: 'youth',
        k: 'm',
        head: FACE('h_mx5'),
        skin: srgb('#845236'),
        shirt: srgb('#e0a21c'),
        pant: srgb('#e0a21c'),
        size: 1,
        fat: 0.2,
        g: [['vest_hv']],
      }),
    },
    aai: {
      name: ['Vicky’s mother', 'विकी की माँ', 'विकीची आई'],
      col: '#d8c0f0',
      f0: 192,
      rate: 4.5,
      tract: 1.1,
      talk: 'ftalk1',
      listen: 'flisten',
      idle: 'fwait',
      pace: 0.8,
      seed: 103,
      wear: () => ({
        ty: HUM.by.saree ? 'saree' : 'kurti',
        k: 'f',
        head: FACE('h_fx4'),
        skin: srgb('#a06a45'),
        shirt: srgb('#b8c4b0'),
        tunic: srgb('#b8c4b0'),
        pant: srgb('#5a6a8a'),
        size: 0.9,
        age: 0.85,
        fat: 0.1,
        step: 0.72,
        g: HUM.by.saree
          ? [
              ['saree_skirt', srgb('#dfe2d4'), srgb('#5a6a8a'), 'check'],
              ['saree_pallu', srgb('#dfe2d4'), srgb('#5a6a8a'), 'check'],
            ]
          : [],
      }),
    },
  });
  const pl = K.plain,
    mt = K.metal;
  Object.assign(CINE.prop, {
    /* seven books and a sheet of paper in an oilcloth satchel */
    satchel: {
      pose: 'low',
      hang: 1,
      g(g) {
        g.mat(K.canvas ?? pl, 0x2a3a3a, 0.5);
        g.box(-0.19, -0.6, -0.075, 0.19, -0.3, 0.075);
        g.mat(pl, 0x1c2828, 0.5);
        g.box(-0.195, -0.44, 0.076, 0.195, -0.3, 0.086);
        g.mat(mt, 0xb9bdc0, 0.3, 0.8);
        for (const x of [-0.1, 0.1]) g.box(x - 0.012, -0.47, 0.084, x + 0.012, -0.43, 0.092);
        g.mat(pl, 0x1c2828, 0.6);
        g.tube(
          [
            [-0.17, -0.31, 0],
            [-0.08, -0.1, 0],
            [0, 0.005, 0],
            [0.08, -0.1, 0],
            [0.17, -0.31, 0],
          ],
          0.012,
          5,
        );
      },
    },
    plate: {
      pose: 'tray',
      two: 1,
      up: 1,
      g(g) {
        g.mat(mt, 0xc9cdd0, 0.25, 0.9);
        g.lathe(
          0,
          0,
          [
            [0.001, 0],
            [0.14, 0.004],
            [0.155, 0.022],
            [0.149, 0.024],
            [0.135, 0.01],
            [0.001, 0.008],
          ],
          24,
        );
        g.mat(pl, 0xe8d8b0, 0.8);
        for (let i = 0; i < 4; i++)
          g.lathe(
            -0.045,
            -0.02,
            [
              [0.001, 0.012 + i * 0.006],
              [0.062, 0.012 + i * 0.006],
              [0.064, 0.015 + i * 0.006],
              [0.001, 0.018 + i * 0.006],
            ],
            18,
          );
        g.mat(pl, 0xf4f1e6, 0.9);
        g.dome(0.055, 0.01, 0.045, 0.045, 0.03, 12, 4);
        g.mat(pl, 0xa8381c, 0.4);
        g.dome(0.075, 0.01, -0.05, 0.022, 0.014, 9, 3);
        g.mat(pl, 0xc98a1c, 0.4);
        g.lathe(
          0.02,
          -0.085,
          [
            [0.001, 0.012],
            [0.026, 0.012],
            [0.03, 0.032],
            [0.026, 0.03],
            [0.001, 0.028],
          ],
          14,
        );
      },
    },
  });
});
/* what stands and lies on the bridge tonight */
function barrier12(g) {
  g.mat(K.metal, 0x9aa2a6, 0.4, 0.5);
  for (const x of [-3.4, -1.15, 1.15, 3.4]) {
    g.box(x - 0.03, 0, -0.28, x + 0.03, 0.05, 0.28);
    g.tube(
      [
        [x, 0.03, -0.24],
        [x, 1.05, 0],
        [x, 0.03, 0.24],
      ],
      0.022,
      6,
    );
  }
  for (const y of [0.55, 0.95])
    for (let i = 0; i < 14; i++) {
      g.mat(K.metal, i & 1 ? 0xf2efe6 : 0xc6281c, 0.5);
      g.box(-3.5 + i * 0.5, y, -0.02, -3.0 + i * 0.5, y + 0.16, 0.02);
    }
  g.mat(K.plain, 0xffb02a, 0.3, 0, 1);
  for (const x of [-3.3, 0, 3.3]) g.ball(x, 1.22, 0, 0.07, 0.09, 10, 6, undefined, -1);
}
function gantry12(g) {
  /* a road sign that the wind has laid across the carriageway */ g.mat(K.metal, 0x8d9498, 0.5, 0.5);
  for (const z of [-0.35, 0.35])
    for (const y of [0.1, 0.75])
      g.tube(
        [
          [-4.4, y, z],
          [4.6, y + 0.55, z + 0.6],
        ],
        0.055,
        7,
      );
  for (let i = 0; i < 9; i++) {
    const x = -4.3 + i * 1.05,
      u = (x + 4.4) / 9;
    g.tube(
      [
        [x, 0.1 + u * 0.55, -0.35 + u * 0.6],
        [x + 0.5, 0.75 + u * 0.55, 0.35 + u * 0.6],
      ],
      0.028,
      5,
    );
    g.tube(
      [
        [x, 0.75 + u * 0.55, -0.35 + u * 0.6],
        [x + 0.5, 0.1 + u * 0.55, 0.35 + u * 0.6],
      ],
      0.028,
      5,
    );
  }
  g.push();
  g.mtx(new M4().makeRotationX(-1.05).setPosition(0.4, 0.95, 1.25));
  g.mat(K.metal, 0x1d5f3f, 0.45);
  g.box(-3.1, -1.1, -0.03, 3.1, 1.1, 0.03);
  g.mat(K.plain, 0xf4f1e6, 0.5);
  for (const [a, b, c, d] of [
    [-3.0, -1.0, 3.0, -0.94],
    [-3.0, 0.94, 3.0, 1.0],
    [-3.0, -1.0, -2.94, 1.0],
    [2.94, -1.0, 3.0, 1.0],
    [-2.4, 0.15, 0.9, 0.42],
    [-2.4, -0.45, 0.2, -0.22],
    [1.5, -0.6, 1.75, 0.5],
  ])
    g.box(a, b, 0.03, c, d, 0.036);
  g.mtx(null);
  g.pop();
}
function junk12(c) {
  const L = link12(),
    J = (c.junk = []),
    put = (type, s, lat, dy, o) => {
      const q = L.at(s, lat),
        v = prop_(VEH[type] ? type : 'taxi', { x: q.x, z: q.z, yaw: q.yaw + dy }, Object.assign({ lights: 1 }, o));
      v.y0 = v.y = q.y;
      J.push(() => unprop(v));
      v.haz = 1;
      return v;
    };
  put('bus', 610, 5.9, 0.06);
  put('taxi', 985, 2.1, -0.25, { sign: 0 });
  put('hatch', 1235, 6.4, 0.5);
  put('tempo', 1282, 1.9, -0.12);
  put('sedan', 1560, 5.6, 0.9);
  const m = DEKO.model('gantry', gantry12),
    q = L.at(WALK12 + 3, 4.3);
  m.position.set(q.x, q.y, q.z);
  m.rotation.set(0, q.yaw, 0);
  m.visible = true;
  m.updateMatrixWorld();
  const sol = [-3.2, 0, 3.2].map(x => {
    const p = spotAt(q.x, q.z, q.yaw)(x, 0.2);
    return addSolid(p[0], p[1], 1.75, 0.75, q.yaw, q.y + 1.1);
  });
  J.push(() => {
    m.visible = false;
    for (const i of sol) SOLID.h[i] = -99;
  });
  const e = L.at(EDGE12, 8.3),
    v = (c.grey = prop_('sedan', { x: e.x, z: e.z, yaw: e.yaw + 0.92 }, { paint: srgb('#7d848c'), lights: 1, driver: null }));
  J.push(() => unprop(v));
  c.hang = 1;
  hang12(c, 0);
  const k = (c.vic = standIn('vicky', e.x, e.z, 0));
  k.ride(v, 'l');
  k.look = null;
  J.push(() => {
    if (CINE.all.has(k)) k.leave();
  });
  if (typeof TR !== 'undefined' && !TR.closed.has(L.e.i)) {
    TR.closed.add(L.e.i);
    J.push(() => TR.closed.delete(L.e.i));
  }
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const w = VEHS[i];
    if (!w.keep && w !== PL.on && w.e === L.e && w.ai === 'lane') VEHS.splice(i, 1);
  }
  MIS.junk12 = () => {
    for (const f of J.splice(0)) f();
    MIS.junk12 = null;
    MIS.c12 = null;
  };
  MIS.c12 = c;
}
/* the grey car on the edge: through the rail, its nose over the water, and never quite still */
function hang12(c, dt) {
  const v = c.grey,
    e = link12().at(EDGE12, 8.3 + (c.slip || 0)),
    t = GU.uTime.value,
    k = c.fall || 0;
  if (!v) return;
  if (!k)
    Object.assign(v, {
      x: e.x,
      z: e.z,
      yaw: e.yaw + 0.92,
      y0: e.y + 0.3,
      y: e.y + 0.3,
      pitch: 0.17 + (c.slip || 0) * 0.1 + 0.016 * Math.sin(t * 1.7),
      roll: 0.05 + 0.012 * Math.sin(t * 1.1 + 1),
      vx: 0,
      vz: 0,
      v: 0,
      ai: 'parked',
    });
  else {
    c.fall = k + dt;
    const s = Math.sin(v.yaw),
      z = Math.cos(v.yaw),
      u = Math.min(c.fall, 3);
    v.x += s * dt * (1.6 + u * 1.5);
    v.z += z * dt * (1.6 + u * 1.5);
    v.y0 = v.y = e.y + 0.3 - 4.9 * u * u;
    v.pitch = Math.min(1.35, 0.2 + u * 0.85);
    if (v.y < SEA_Y + 0.4 && !c.wet) {
      c.wet = 1;
      SFX('splash');
      SND.splash && SND.splash(1);
      burst('wave', v.x, SEA_Y + 0.5, v.z, 40);
      burst('splash', v.x, SEA_Y + 0.3, v.z, 40);
      v.gone = true;
      v.keep = false;
      const i = VEHS.indexOf(v);
      if (i >= 0) VEHS.splice(i, 1);
      c.grey = null;
    }
  }
}
HOOK.sim.push(dt => {
  const c = MIS.c12;
  if (c && c.grey) hang12(c, dt);
  if (c) for (const f of ['x']) void f;
});
/* a wave that climbs over the wall at s. Told by its thunder first */
function wave12(c, dt) {
  const L = link12(),
    s = L.s(PL.x, PL.z),
    w = c.wave || (c.wave = { i: 0, at: [430, 800, 1110, 1400, 1650] });
  if (s === null) return;
  if (!w.t && w.i < w.at.length && w.at[w.i] - s < 62 && w.at[w.i] > s) {
    w.t = 2.1;
    w.s = w.at[w.i];
    SFX('wind');
    SND.thunder && SND.thunder(0.5);
    SUBS.cap(['a wave hits the pillar', 'लहर खंभे से टकराती है', 'लाट खांबावर आदळते']);
  }
  if (!w.t) {
    if (w.i < w.at.length && w.at[w.i] < s) w.i++;
    return;
  }
  w.t -= dt;
  const up = w.t < 1.3;
  if (up) {
    for (let n = 0; n < 3; n++) {
      const q = L.at(w.s + (rng() - 0.5) * 13, 8.6 - rng() * 5);
      burst(rng() < 0.6 ? 'wave' : 'splash', q.x, q.y + 0.4 + rng() * 2.8 * sat(w.t), q.z, 3);
    }
    const v = PL.on;
    if (Math.abs(s - w.s) < 7 && !w.hit) {
      w.hit = 1;
      c.soaked = (c.soaked || 0) + 1;
      CAM.shake = 1;
      SFX('splash');
      if (v) {
        const q = L.at(s);
        v.vx = v.vx * 0.55 - q.dz * 5.5;
        v.vz = v.vz * 0.55 + q.dx * 5.5;
        v.v *= 0.55;
        v.rv += 1.6;
        v.hp = Math.max(8, v.hp - 5);
      } else {
        PL.x -= L.at(s).dz * 1.6;
        PL.z += L.at(s).dx * 1.6;
      }
    }
  }
  if (w.t <= 0) {
    w.t = 0;
    w.hit = 0;
    w.i++;
  }
}
SCN.m12_open = {
  /* a red board, a man in oilskins, and a gap where the barrier was */
  place(S, c) {
    const L = link12(),
      q = L.at(0, 4.4),
      F = (S.F = spotAt(q.x, q.z, q.yaw));
    STORM.on(4.6);
    if (PL.on) exitVehicle(true);
    if (hyp(PL.x - q.x, PL.z - q.z) > 60) S.go(...F(0, -14));
    S.set(...F(0, -8), 9);
    const v = (S.v = ensureTaxi());
    mendVehicle(v);
    v.hp = 100;
    S.park(v, ...F(0.2, -13.5), q.yaw);
    v.ai = 'mine';
    v.lights = 1;
    const w = S.cast('warden', ...F(1.7, -7.4), 0),
      r = S.hero(...F(0.75, -8.7), 0);
    w.turn(r);
    r.turn(w);
    const b = DEKO.model('barrier', barrier12);
    S.piece(b, ...atH(F(-0.6, -3.2), 0), q.yaw + 0.7, 0, 0.04);
    if (!DEKO.shut) DEKO.shut = DEKO.flat('closed', 2.0, 0.59, true);
    S.piece(DEKO.shut, ...atH(F(3.9, -5.6), 1.55), q.yaw + PI - 0.25);
    S.prop('crate', ...F(3.9, -5.6), q.yaw);
    S.side = 1;
    S.loop(3.4, () => SFX('wind'));
  },
  *run(S) {
    const { raghu: r, warden: w } = S.A,
      F = S.F;
    S.cut(
      S.wide(atH(F(4.6, -17.5), 1.5), atH(F(0.4, -4), 1.7), {
        p2: atH(F(3.8, -15.5), 1.6),
        d: 6,
        fov: 46,
        see: [r],
        name: 'the bridge is closed',
      }),
    );
    S.card();
    S.sfx('wind', ['storm', 'तूफ़ान', 'वादळ']);
    yield 2.0;
    SCORE.play('tense');
    yield* S.say(
      'warden',
      [
        'Closed! Nothing goes over any more! Not even an ambulance!',
        'बंद है! अब कुछ नहीं जाएगा! एंबुलेंस भी नहीं!',
        'बंद आहे! आता काहीच जाणार नाही! ॲम्ब्युलन्सही नाही!',
      ],
      { k: 'close', g: 'stop' },
    );
    yield* S.say('raghu', ['A grey car?', 'स्लेटी गाड़ी?', 'राखाडी गाडी?'], { k: 'over' });
    yield* S.say(
      'warden',
      [
        'Two minutes ago. Straight through the barrier. And then his lamps stopped. Out there, at the top. They have not moved since.',
        'दो मिनट पहले। सीधा बैरियर तोड़ के। और फिर उसकी बत्तियाँ रुक गईं। वहाँ, सबसे ऊपर। तब से हिली नहीं।',
        'दोन मिनिटांपूर्वी. थेट बॅरियर तोडून. आणि मग त्याचे दिवे थांबले. तिकडे, सगळ्यात वर. तेव्हापासून हलले नाहीत.',
      ],
      { k: 'close', g: 'point', go: { at: atH(F(0, 60), 14), d: 2 } },
    );
    yield* S.say('raghu', ['Then somebody has to fetch him.', 'तो किसी को उसे लाना पड़ेगा।', 'मग कोणीतरी त्याला आणायला हवं.'], { k: 'close' });
    yield* S.say('warden', ['In that? In this wind?', 'इसमें? इस हवा में?', 'यातून? या वाऱ्यात?'], { k: 'over' });
    yield* S.say(
      'raghu',
      ['She is not one taxi, bhau. She is forty.', 'ये एक टैक्सी नहीं है, भाऊ। चालीस हैं।', 'ही एक टॅक्सी नाही, भाऊ. चाळीस आहेत.'],
      { k: 'close', gap: 0.3 },
    );
    {
      const v = S.v;
      r.put(...toWorld(v, -v.S.hw - 0.6, 0.3), v.yaw + PI / 2);
      enterVehicle(v);
      S.hero();
      S.sfx('door');
      S.cut(S.car(v, [0.4, 1.08, v.S.hl + 0.35], r, { fov: 23, dof: 0.8, foc: r, low: 0.02, name: 'into the storm' }));
      yield 1.3;
    }
  },
  end(S, c) {
    const q = link12().at(0, 4.4),
      F = spotAt(q.x, q.z, q.yaw),
      v = ensureTaxi();
    STORM.on(4.7);
    S.keepSky = true;
    mendVehicle(v);
    v.hp = 100;
    doorsFlat(v);
    if (PL.on !== v) {
      if (PL.on) exitVehicle(true);
      S.park(v, ...F(0.2, -11), q.yaw);
      enterVehicle(v);
    } else S.park(v, ...F(0.2, -11), q.yaw);
    v.lights = 1;
    CAM.off = 0;
    if (cineOff()) {
      PL.x = v.x;
      PL.z = v.z;
      populateReset();
    }
    junk12(c);
  },
};
Film.prototype.loop = function (every, f) {
  const g = () => {
    if (this.ended) return;
    f();
    this.later(every, g);
  };
  this.later(0.1, g);
};
SCN.m12_choice = {
  firm: 1,
  /* one hand is free */
  place(S, c) {
    if (MIS.c12 && MIS.c12 !== c && MIS.junk12) MIS.junk12();
    if (!MIS.c12) junk12(c);
    STORM.on(5.35);
    c.vic && c.vic.leave();
    const L = link12(),
      v = (S.g = c.grey),
      e = (S.e = L.at(EDGE12, 8.3));
    S.gy = e.y;
    S.c = c;
    if (PL.on) {
      const w = PL.on;
      exitVehicle(true);
      w.vx = w.vz = w.v = 0;
    }
    if (hyp(PL.x - e.x, PL.z - e.z) > 40) {
      S.go(e.x, e.z);
      PL.y = e.y;
      syncPerson();
    }
    S.set(e.x, e.z, 7);
    const k = S.cast('vicky', e.x, e.z, 0, e.y);
    k.ride(v, 'l');
    const D = (S.D = spotAt(e.x, e.z, e.yaw));
    const q = (S.q0 = toWorld(v, v.S.hw + 0.95, -0.35)),
      r = S.hero(q[0], q[1], 0, e.y);
    r.turn(k);
    r.look = k;
    k.look = r;
    S.side = 1;
    S.loop(3.1, () => {
      SFX('wind');
      CAM.shake = Math.max(CAM.shake, 0.25);
    });
    S.prop('shards', ...D(-1.6, -1.2), 1, e.y);
  },
  *run(S, c) {
    const { raghu: r, vicky: k } = S.A,
      { D, e, g: v } = S,
      y = e.y,
      creak = () => {
        c.slip = Math.min(0.55, (c.slip || 0) + 0.11);
        SFX('thud');
        CAM.shake = 0.5;
      };
    S.cut(
      S.wide(atH(D(-7.5, -6.0), y + 1.9), atH(D(0.4, 0.4), y + 1.0), {
        p2: atH(D(-5.8, -5.0), y + 1.8),
        d: 7,
        fov: 44,
        see: [],
        raw: 1,
        name: 'the edge',
      }),
    );
    SCORE.play('tense');
    yield 2.4;
    const kc = (o = {}) =>
        S.wide(
          () => {
            const q = toWorld(v, v.S.hw + 1.25, 0.85 + (o.f || 0));
            return [q[0], v.y0 + 1.28, q[1]];
          },
          k,
          Object.assign({ fov: 29, dof: 0.7, foc: k, low: 0.04, raw: 1, name: 'vicky in the car' }, o),
        ),
      rc = (o = {}) =>
        S.wide(
          () => {
            const q = toWorld(v, 0.25 + (o.l || 0), 0.55);
            return [q[0], v.y0 + 1.36, q[1]];
          },
          r,
          Object.assign({ fov: 32, dof: 0.7, foc: r, low: 0.05, raw: 1, name: 'raghu at the window' }, o),
        );
    yield* S.say(
      'vicky',
      ['Stay back, Arjun. She moves when I breathe.', 'पीछे रह, अर्जुन। साँस लेता हूँ तो हिलती है।', 'मागे राहा, अर्जुन. श्वास घेतला की हलते.'],
      { shot: kc() },
    );
    yield* S.say('raghu', ['You did not indicate.', 'तूने इंडिकेटर नहीं दिया।', 'तू इंडिकेटर दिला नाहीस.'], { shot: rc(), gap: 0.4 });
    yield* S.say('vicky', ['... There was nobody behind me.', '... मेरे पीछे कोई नहीं था।', '... माझ्यामागे कोणी नव्हतं.'], {
      shot: kc({ fov: 26 }),
      gap: 0.5,
    });
    yield* S.say('raghu', ['There was, you donkey. There always was.', 'था, गधे। हमेशा था।', 'होतं, गाढवा. नेहमीच होतं.'], {
      shot: rc({ fov: 27 }),
      gap: 0.5,
    });
    creak();
    yield 0.7;
    k.hold('R', 'satchel');
    yield* S.say(
      'vicky',
      [
        'The bag! The lease, the seven books, everything he ever signed. Take it, quick, it is the whole house!',
        'बैग! पट्टा, सातों बहियाँ, जिस-जिस पे उसने साइन किया। ले, जल्दी, पूरा घर है इसमें!',
        'बॅग! भाडेपट्टा, सातही वह्या, त्याने सही केलेलं सगळं. घे, लवकर, अख्खं घर आहे यात!',
      ],
      { shot: kc() },
    );
    creak();
    S.cut(rc({ fov: 24 }));
    S.focus = r;
    const p = yield* S.choose(
      'end',
      [
        'He holds out the bag. He has only one hand free. So have you.',
        'वो बैग बढ़ा रहा है। उसका एक ही हाथ ख़ाली है। तेरा भी।',
        'तो बॅग पुढे करतोय. त्याचा एकच हात मोकळा आहे. तुझाही.',
      ],
      [
        ['hand', ['Leave the bag. Give me your hand.', 'बैग छोड़। हाथ दे।', 'बॅग सोड. हात दे.'], ['One friend', 'एक दोस्त', 'एक मित्र']],
        ['bag', ['The bag. Then you.', 'बैग दे। फिर तू।', 'बॅग दे. मग तू.'], ['Forty-seven rooms', 'सैंतालीस कमरे', 'सत्तेचाळीस खोल्या']],
      ],
      { t: 14 },
    );
    if (p === 'hand') {
      yield* S.say('raghu', ['Leave it. It is paper. Give me your hand!', 'छोड़ उसे। काग़ज़ है। हाथ दे!', 'सोड ते. कागद आहे. हात दे!'], {
        shot: rc({ fov: 25 }),
        g: 'give',
        go: { d: 2.4 },
      });
      yield* S.say('vicky', ['It is the whole house, Arjun!', 'पूरा घर है, अर्जुन!', 'अख्खं घर आहे, अर्जुन!'], { shot: kc() });
      yield* S.say('raghu', ['You are the house!', 'घर तू है!', 'घर तू आहेस!'], { shot: rc({ fov: 22 }), gap: 0.1 });
      k.hold('R', null);
      creak();
      S.sfx('door');
      k.unseat();
      {
        const a = D(-3.4, -1.7),
          b = D(-2.9, -2.7);
        k.put(a[0], a[1], e.yaw + 2.2, y);
        k.anim = 'crouch';
        r.put(b[0], b[1], e.yaw + 1.4, y);
        r.turn(k);
      }
      S.cut(S.wide(atH(D(-6.4, -0.4), y + 1.1), atH(D(0.6, 0.3), y + 0.9), { fov: 46, raw: 1, name: 'she goes' }));
      c.fall = 0.01;
      yield 2.9;
      r.look = k.look = atH(D(9, 0), y - 6);
      S.cut(
        S.wide(atH(D(1.4, -1.0), y + 1.0), atH(D(-3.2, -2.2), y + 0.9), { fov: 36, dof: 0.4, foc: k, raw: 1, name: 'two on the ground' }),
      );
      yield 1.5;
      SCORE.play('sad');
      k.look = r;
      r.look = k;
      yield* S.say(
        'vicky',
        [
          'The lease. The books. Forty-seven rooms, Arjun. All gone.',
          'पट्टा। बहियाँ। सैंतालीस कमरे, अर्जुन। सब गया।',
          'भाडेपट्टा. वह्या. सत्तेचाळीस खोल्या, अर्जुन. सगळं गेलं.',
        ],
        { stay: 1, gap: 0.6 },
      );
      yield* S.say('raghu', ['Have you eaten?', 'खाना खाया?', 'जेवलास का?'], { shot: S.close(r, k, { d: 1.5, raw: 1 }), gap: 0.8 });
      S.cut(S.close(k, r, { d: 1.4, raw: 1, push: 0.06 }));
      yield 1.8;
      if (mercy() >= 2) {
        SCORE.play('warm');
        const q = D(40, -30);
        S.cut(S.wide(atH(D(0.6, -0.8), y + 2.2), [q[0], SEA_Y + 1, q[1]], { fov: 30, raw: 1, name: 'lights on the water' }));
        boats12(S, D, e);
        S.sfx('whistle', ['whistles on the water', 'पानी पर सीटियाँ', 'पाण्यावर शिट्ट्या']);
        yield 1.0;
        yield* S.say(
          'maushi',
          [
            'Arjun! Half the jetty is out here! The long-haired one has something in his net! It is a bag, and it is heavy!',
            'अर्जुन! आधी जेट्टी यहीं पे है! लंबे बाल वाले के जाल में कुछ आया है! बैग है, और भारी है!',
            'अर्जुन! अर्धी जेट्टी इथेच आहे! लांब केसवाल्याच्या जाळ्यात काहीतरी आलंय! बॅग आहे, आणि जड आहे!',
          ],
          { vo: 1, phone: 1, stay: 1 },
        );
        yield* S.say('raghu', ['Sandy? I let him go once.', 'सैंडी? एक बार जाने दिया था उसे।', 'सँडी? एकदा सोडलं होतं त्याला.'], {
          shot: S.close(r, k, { d: 1.6, raw: 1 }),
        });
        yield* S.say(
          'vicky',
          ['And I thought you were bad at accounts.', 'और मैं समझता था तुझे हिसाब नहीं आता।', 'आणि मला वाटायचं तुला हिशोब येत नाही.'],
          { shot: S.close(k, r, { d: 1.5, raw: 1 }), gap: 0.5 },
        );
      }
    } else {
      yield* S.say('raghu', ['The bag! Then you, at once!', 'बैग दे! फिर तू, तुरंत!', 'बॅग दे! मग तू, लगेच!'], {
        shot: rc({ fov: 25 }),
        g: 'take',
        go: { d: 1.6 },
      });
      k.hold('R', null);
      r.hold('L', 'satchel');
      creak();
      yield 0.5;
      creak();
      yield* S.say(
        'vicky',
        [
          'Room twelve, Arjun. Not before nine. She sleeps badly.',
          'बारह नंबर, अर्जुन। नौ से पहले नहीं। उसे नींद कम आती है।',
          'बारा नंबर, अर्जुन. नऊच्या आधी नको. तिला झोप कमी लागते.',
        ],
        { shot: kc({ fov: 24 }), gap: 0.2 },
      );
      yield* S.say('raghu', ['Your hand! Vicky!', 'हाथ दे! विकी!', 'हात दे! विकी!'], {
        shot: rc({ fov: 22 }),
        g: 'give',
        go: { d: 1.2 },
        gap: -0.2,
      });
      c.fall = 0.01;
      S.cut(S.wide(atH(D(-5.2, -2.6), y + 1.5), atH(D(1.6, 0.3), y + 0.6), { fov: 46, raw: 1, name: 'she goes' }));
      yield 2.8;
      if (S.A.vicky) {
        S.own.splice(S.own.indexOf(k), 1);
        k.leave();
        delete S.A.vicky;
      }
      const h = D(-0.55, -0.2);
      r.put(h[0], h[1], e.yaw + PI / 2, y);
      r.look = atH(D(9, 0), SEA_Y);
      r.hold('L', 'satchel');
      SCORE.play('sad');
      S.cut(
        S.wide(atH(D(-3.0, 1.5), y + 1.6), r, {
          p2: atH(D(-2.6, 1.3), y + 1.6),
          d: 5,
          fov: 32,
          raw: 1,
          low: 0.1,
          foc: r,
          dof: 0.5,
          name: 'at the gap in the rail',
        }),
      );
      yield 2.6;
      const q = D(40, -30);
      boats12(S, D, e);
      S.cut(S.wide(atH(D(0.6, -0.8), y + 2.2), [q[0], SEA_Y + 1, q[1]], { fov: 28, raw: 1, name: 'lights on the water' }));
      yield 1.0;
      yield* S.say(
        'maushi',
        [
          'Arjun! We have him! He is wet to the bone and he is swearing, so there is nothing wrong with him!',
          'अर्जुन! मिल गया वो! पूरा भीगा है और गालियाँ दे रहा है, मतलब एकदम ठीक है!',
          'अर्जुन! सापडला तो! चिंब भिजलाय आणि शिव्या देतोय, म्हणजे एकदम ठीक आहे!',
        ],
        { vo: 1, phone: 1, stay: 1 },
      );
      yield* S.say(
        'raghu',
        ['Tell him ... tell him I have the bag.', 'उसे बोल ... उसे बोल, बैग मेरे पास है।', 'त्याला सांग ... त्याला सांग, बॅग माझ्याकडे आहे.'],
        { shot: S.close(r, null, { d: 1.5, raw: 1 }) },
      );
      yield* S.say(
        'maushi',
        [
          'He says: “Good. He always wanted the pickle.”',
          'बोल रहा है: “अच्छा है। अचार हमेशा उसी को चाहिए था।”',
          'म्हणतोय: “छान. लोणचं नेहमी त्यालाच हवं असायचं.”',
        ],
        { vo: 1, phone: 1, shot: S.close(r, null, { d: 1.35, raw: 1, push: 0.05 }), gap: 0.8 },
      );
    }
  },
  end(S, c) {
    const p = (S.pick && S.pick.end) || (window.PICK && window.PICK.end) || 'hand';
    MIS.decide('end', p);
    if (MIS.junk12) MIS.junk12();
  },
};
/* the fishermen's lamps, forty metres below and coming closer */
function boats12(S, D, e) {
  const add = (l, a, o) => {
    const q = D(l, a);
    let v = null;
    if (typeof newCraft === 'function' && typeof CRS !== 'undefined' && CRS.boat) v = newCraft('boat', q[0], SEA_Y, q[1], e.yaw + o);
    if (v) {
      v.lights = 1;
      VEHS.push(v);
      S.undo.push(() => {
        v.gone = true;
        const i = VEHS.indexOf(v);
        if (i >= 0) VEHS.splice(i, 1);
      });
    }
    const m = DEKO.model('lampB' + l, g => {
      g.mat(K.plain, 0xffd08a, 0.3, 0, 1);
      g.ball(0, 0, 0, 0.28, 0.28, 10, 7, undefined, -1);
    });
    S.piece(m, q[0], SEA_Y + 2.4, q[1]);
  };
  add(34, -24, 0.3);
  add(46, -34, -0.4);
  add(40, -44, 0.9);
}
SCN.m12_end = {
  /* the same wall, the same cloth, the first light. Who sits there depends on what you did, tonight and before */
  black: 1,
  place(S, c) {
    STORM.off(6.35);
    S.sky({ h: 6.32, rain: 0, cover: 0.22 });
    S.go(-100, -186);
    const w = (S.which = MIS.flag.end === 'bag' ? 'bag' : mercy() >= 2 ? 'all' : 'hand'),
      r = cabWash(S),
      v = S.v;
    mendVehicle(v);
    v.hp = 100;
    doorsFlat(v);
    S.set(v.x, v.z, 8);
    const W = (S.W = SEAWALL.reduce((a, s) => (hyp(s.x - v.x, s.z - v.z) < hyp(a.x - v.x, a.z - v.z) ? s : a))),
      t = [Math.cos(W.yaw), -Math.sin(W.yaw)],
      nx = Math.sin(W.yaw),
      nz = Math.cos(W.yaw),
      sg = (v.x - W.x) * nx + (v.z - W.z) * nz > 0 ? 1 : -1;
    S.at_ = (l, a) => [W.x + t[0] * l + nx * sg * a, W.z + t[1] * l + nz * sg * a];
    S.out = Math.atan2(nx * sg, nz * sg);
    const sit = (id, l, y) => {
      const q = S.at_(l, 0.38),
        a = S.cast(id, q[0], q[1], S.out);
      a.sit(q[0], q[1], S.out + (y || 0), CURB + 0.7);
      return a;
    };
    if (w !== 'bag') {
      const k = sit('vicky', 0.5);
      k.p.o.shirt = srgb('#e8e2d2');
      k.hold('R', 'glass');
    }
    if (w !== 'hand') {
      const m = S.cast('meera', ...S.at_(2.75, 1.25), 0);
      m.hold('R', 'camera');
      m.turn(S.at_(0.4, 0.3));
    }
    const ta = S.cast('tai', ...S.at_(-1.45, 0.95), 0);
    ta.hold('L', 'ledger');
    S.a_ = sit('aai', w === 'bag' ? 0.4 : 1.35);
    if (w !== 'bag') S.a_.hold('R', 'plate', 'tray');
    S.side = 1;
  },
  *run(S, c) {
    const { raghu: r, tai: t, vicky: k, meera: m, aai: a } = S.A,
      v = S.v,
      at = S.at_,
      w = S.which;
    SCORE.play('warm');
    S.cut(
      S.wide(inCar(v, 2.75, 1.42, 1.9), r, {
        p2: inCar(v, 2.45, 1.42, 1.7),
        d: 7,
        fov: 28,
        dof: 0.9,
        foc: r,
        low: 0.16,
        name: 'the cloth again',
      }),
    );
    S.sfx('wipe');
    S.later(1.4, () => SFX('wipe'));
    yield 1.6;
    yield* S.say(
      'raghu',
      [
        'They say two crore people live in Mumbai. Last night I met most of them.',
        'कहते हैं मुंबई में दो करोड़ लोग रहते हैं। कल रात ज़्यादातर से मिल लिया मैं।',
        'म्हणतात मुंबईत दोन कोटी लोक राहतात. काल रात्री बहुतेकांना भेटलो मी.',
      ],
      { vo: 1, stay: 1, gap: 0.8 },
    );
    r.drop('wipe');
    r.hold('R', null);
    r.look = undefined;
    {
      const q = at(-0.45, 1.25);
      r.walk(q[0], q[1], { sp: 1.2 });
    }
    S.cut(
      S.wide(atH(at(-3.4, 3.6), 1.55), atH(at(0.3, 0.2), 1.05), {
        p2: atH(at(-2.6, 3.4), 1.5),
        d: 7,
        fov: 42,
        see: [],
        name: 'the wall at dawn',
      }),
    );
    yield* S.until(S.there(r), 5);
    r.turn(k || a);
    if (k) k.look = r;
    t.turn(at(0.4, 0));
    if (w !== 'bag') {
      S.other = q => (q === r ? k : r);
      yield* S.say(
        'vicky',
        [
          'I have no job, no car, and this is Kaka’s shirt.',
          'न नौकरी है, न गाड़ी, और ये शर्ट काका की है।',
          'नोकरी नाही, गाडी नाही, आणि हा शर्ट काकांचा आहे.',
        ],
        { to: 'raghu', k: 'close', g: 'shrug' },
      );
      if (w === 'all') {
        yield* S.say(
          'meera',
          [
            'The first lease of Sagar Niwas. A little wet. “And thereafter to the tenants.” It dries, Arjun. It dries beautifully.',
            'सागर निवास का पहला पट्टा। थोड़ा गीला है। “उसके बाद किराएदारों को।” सूख रहा है, अर्जुन। बहुत सुंदर सूख रहा है।',
            'सागर निवासचा पहिला भाडेपट्टा. थोडा ओला आहे. “त्यानंतर भाडेकरूंना.” वाळतोय, अर्जुन. फार सुंदर वाळतोय.',
          ],
          {
            to: 'raghu',
            shot: (() => {
              const q = inCar(v, 0.2, 1.52, 0.2);
              if (!DEKO.leaseH) DEKO.leaseH = DEKO.flat('lease', 0.34, 0.255);
              S.piece(DEKO.leaseH, ...inCar(v, v.S.hw + 0.02, 1.18, 0.5), v.yaw + PI / 2, -0.12);
              void q;
              return S.wide(inCar(v, v.S.hw + 1.15, 1.42, 0.9), inCar(v, v.S.hw + 0.02, 1.18, 0.5), {
                p2: inCar(v, v.S.hw + 0.95, 1.38, 0.8),
                d: 5,
                fov: 30,
                raw: 1,
                name: 'the lease dries',
              });
            })(),
          },
        );
        yield* S.say(
          'tai',
          [
            'And seven books, in one handwriting. Three police officers came to read them. They asked for chai.',
            'और सातों बहियाँ, एक ही लिखावट में। तीन पुलिस अफ़सर पढ़ने आए। चाय माँग रहे थे।',
            'आणि सातही वह्या, एकाच अक्षरात. तीन पोलीस अधिकारी वाचायला आले. चहा मागत होते.',
          ],
          { to: 'raghu', k: 'close' },
        );
      } else
        (yield* S.say(
          'tai',
          [
            'The lease is in the sea. But the society has its stamp, Meera has her pictures, and there are forty-seven witnesses. It will take years.',
            'पट्टा समंदर में है। पर सोसायटी पे ठप्पा है, मीरा के पास फ़ोटो हैं, और सैंतालीस गवाह हैं। सालों लगेंगे।',
            'भाडेपट्टा समुद्रात आहे. पण संस्थेवर शिक्का आहे, मीराकडे फोटो आहेत, आणि सत्तेचाळीस साक्षीदार आहेत. वर्षं लागतील.',
          ],
          { to: 'raghu', k: 'close' },
        ),
          yield* S.say('raghu', ['We are used to traffic, Tai.', 'ट्रैफ़िक की आदत है, ताई।', 'ट्रॅफिकची सवय आहे, ताई.'], {
            to: 'tai',
            k: 'close',
          }));
      a.look = k;
      yield* S.say('aai', ['Eat. Both of you. One plate.', 'खाओ। दोनों। एक थाली।', 'जेवा. दोघंही. एक ताट.'], {
        to: 'vicky',
        k: 'close',
        gap: 0.3,
      });
      k.look = [a.x, 1.0, a.z];
      S.cut(S.two(k, a, { d: 1.9 }));
      yield 1.3;
      yield* S.say('vicky', ['Aai. He always gets the pickle.', 'आई। अचार हमेशा इसको मिलता है।', 'आई. लोणचं नेहमी ह्यालाच मिळतं.'], {
        to: 'aai',
        stay: 1,
        gap: 0.3,
      });
      k.look = undefined;
      yield* S.say(
        'raghu',
        [
          'I have a night shift free. Six years already. The seat is still set for your short legs.',
          'नाइट शिफ़्ट ख़ाली है मेरे पास। छह साल से। सीट अब भी तेरे छोटे पैरों के हिसाब से है।',
          'रात्रपाळी मोकळी आहे माझ्याकडे. सहा वर्षांपासून. सीट अजून तुझ्या छोट्या पायांच्या मापाची आहे.',
        ],
        { to: 'vicky', k: 'over' },
      );
      r.hold('R', 'key');
      r.g('give', { d: 1.8 });
      S.cut(S.two(r, k, { d: 2.2 }));
      yield 0.9;
      r.hold('R', null);
      S.sfx('clink', ['keys', 'चाबियाँ', 'चाव्या']);
      k.g('take', { d: 1 });
      yield 1.2;
      yield* S.say('vicky', ['Never an empty tank.', 'टंकी कभी ख़ाली नहीं।', 'टाकी कधी रिकामी नाही.'], { to: 'raghu', k: 'close', gap: 0.3 });
      yield* S.say('raghu', ['Never an empty tank.', 'टंकी कभी ख़ाली नहीं।', 'टाकी कधी रिकामी नाही.'], { to: 'vicky', k: 'close', gap: 1.0 });
    } else {
      S.other = q => (q === r ? S.with || a : r);
      r.hold('R', 'glass');
      yield* S.say(
        'tai',
        [
          'Every room, on one sheet. The house is ours, Arjun. Ours. After ninety-nine years.',
          'हर कमरा, एक काग़ज़ पर। घर अपना है, अर्जुन। अपना। निन्यानवे साल बाद।',
          'प्रत्येक खोली, एका कागदावर. घर आपलं आहे, अर्जुन. आपलं. नव्याण्णव वर्षांनी.',
        ],
        { to: 'raghu', k: 'close', gap: 0.5 },
      );
      yield* S.say(
        'aai',
        [
          'He took the first bus to Nashik. He said he must learn to look at me again. Did he eat, Arjun?',
          'पहली बस से नासिक चला गया। बोला, तुम्हारी आँखों में देखना फिर से सीखना है। खाना खाया था उसने, अर्जुन?',
          'पहिल्या बसने नाशिकला गेला. म्हणाला, तुझ्या डोळ्यांत बघायला परत शिकायचंय. जेवला होता का रे तो, अर्जुन?',
        ],
        { to: 'raghu', k: 'close', gap: 0.4 },
      );
      yield* S.say('raghu', ['He left this for you.', 'ये छोड़ गया है आपके लिए।', 'हे ठेवून गेलाय तुमच्यासाठी.'], { to: 'aai', k: 'over' });
      r.hold('L', 'paper', 'read');
      r.g('give', { d: 1.5, side: 'L' });
      yield 0.9;
      r.hold('L', null);
      a.hold('L', 'paper', 'read');
      S.cut(S.close(a, r, { d: 1.6 }));
      yield* S.say(
        'vicky',
        [
          '“Room twelve. Seven thirty in the evening, on the telephone. Every day. V.”',
          '“कमरा नंबर बारह। शाम साढ़े सात बजे, फ़ोन पर। रोज़। वि.”',
          '“खोली नंबर बारा. संध्याकाळी साडेसात, फोनवर. रोज. वि.”',
        ],
        { vo: 1, stay: 1, gap: 0.6 },
      );
      yield* S.say('aai', ['The seven has a line through it.', 'सात के बीच में लकीर है।', 'सातात एक रेघ आहे.'], {
        to: 'raghu',
        stay: 1,
        gap: 0.8,
      });
      {
        const q = at(-0.35, 0.25);
        S.prop('glass', q[0], q[1], 0, CURB + 0.738);
        S.cut(
          S.wide(atH(at(-1.15, 1.15), CURB + 1.1), atH(at(-0.35, 0.25), CURB + 0.76), {
            p2: atH(at(-1.0, 1.0), CURB + 1.04),
            d: 5,
            fov: 26,
            dof: 1,
            foc: atH(at(-0.35, 0.25), CURB + 0.76),
            raw: 1,
            name: 'the second glass',
          }),
        );
        yield 1.4;
        yield* S.say('raghu', ['Half sugar. He would have complained.', 'आधी शक्कर। वो शिकायत करता।', 'अर्धी साखर. त्याने तक्रार केली असती.'], {
          vo: 1,
          stay: 1,
          gap: 1.0,
        });
      }
    }
    /* and somebody is late, as always */ S.sfx('horn', ['somebody needs a taxi', 'किसी को टैक्सी चाहिए', 'कोणालातरी टॅक्सी हवीय']);
    r.look = v;
    yield 0.9;
    if (r.path) r.path = null;
    yield* S.say('raghu', ['Bohni.', 'बोहनी।', 'बोहनी.'], { shot: S.close(r, null, { d: 1.6, ang: 0.4 }), gap: 0.3 });
    {
      const s = v;
      r.put(...toWorld(s, -s.S.hw - 0.7, 0.2), s.yaw + PI / 2);
      enterVehicle(s);
      S.hero();
      s.lights = 0.5;
      S.drive(s, [toWorld(s, 0, 24), toWorld(s, 0, 90)], 8, { stop: false });
      S.cut(S.wide(atH(at(-6, 2.6), 1.4), s, { fov: 40, name: 'the first fare of the day' }));
      SCORE.play('theme');
      yield 3.2;
    }
  },
  end(S, c) {
    STORM.off(6.4);
    const v = ensureTaxi();
    if (PL.on) exitVehicle(true);
    placeTaxiStart();
    S.park(v, v.x, v.z, v.yaw);
    v.ai = 'mine';
    mendVehicle(v);
    v.hp = 100;
    const q = toWorld(v, -1.6, -0.6);
    placePlayer(q[0], q[1], v.yaw + 0.5);
    S.yaw = v.yaw + 0.35;
    S.stay(6.45);
  },
};
/* the city wakes up, and everybody gets a line */
const CREDITS = [
  ['MUMBAI DREAMS', 'मुंबई ड्रीम्स'],
  ['', 'A story of one taxi and forty-seven rooms'],
  ['Arjun', 'who stayed'],
  ['Sunanda Tai', 'who counted'],
  ['Kaka', 'half sugar, extra ginger'],
  ['Meera', 'page one'],
  ['Vicky', 'a line through every seven'],
  ['Salim and Pinto', 'third gear, and the horn'],
  ['Kaku', 'room six, say it twice'],
  ['Dattu Baba, Maushi, Pandurang Dada', 'who opened doors'],
  ['Rocky, Sandy and Tiger', 'who may dance'],
  ['Nishikant Karnik', 'room fourteen'],
  ['Rani', 'herself, in forty parts'],
  ['', ''],
  ['The streets and houses', 'after map data © OpenStreetMap contributors, openstreetmap.org/copyright'],
  ['The people', 'on figures and motions of Microsoft Rocketbox, MIT licence'],
  ['Drawn with', 'three.js, MIT licence'],
  ['Letters', 'Yatra One, Baloo 2 and Khand, Open Font Licence'],
  ['', ''],
  ['All persons, firms and events are invented.', 'The rain is real.'],
  ['', ''],
  ['To everybody who asks', '“Have you eaten?”'],
];
HOOK.load.push(() => {
  CARD.credits = on => {
    let e = CARD.el.c;
    if (!e) {
      const css = document.createElement('style');
      css.textContent =
        '#credits{position:absolute;inset:0;overflow:hidden;opacity:0;transition:opacity .8s}#credits.on{opacity:1}#credits .roll{position:absolute;left:7vw;width:min(560px,70vw);top:100%;zoom:var(--ui);text-shadow:0 2px 4px #000,0 0 18px #000a}#credits p{margin:0 0 26px}#credits b{display:block;font:400 34px/1.25 "Yatra One",serif;color:var(--y)}#credits span{display:block;font-size:19px;line-height:1.4;color:#fff3d6}#credits p.f b{font-size:64px}#credits p.f span{font:400 40px/1.3 "Yatra One",serif}';
      document.head.appendChild(css);
      e = CARD.el.c = document.createElement('div');
      e.id = 'credits';
      e.innerHTML =
        '<div class="roll">' +
        CREDITS.map(([a, b], i) => `<p${i ? '' : ' class="f"'}>${a ? `<b>${esc(a)}</b>` : ''}<span>${esc(b) || '&nbsp;'}</span></p>`).join(
          '',
        ) +
        '</div>';
      (document.getElementById('cine') || document.body).appendChild(e);
    }
    e.classList.toggle('on', !!on);
    return e.firstChild;
  };
});
SCN.credits = {
  black: 1,
  place(S) {
    S.sky({ h: 6.6, rain: 0, cover: 0.2 });
    CINE.hide = true;
    S.go(-110, 60);
    SCORE.play('theme');
    const e = (S.roll = CARD.credits(true));
    if (e && e.style) e.style.transform = 'translateY(0)';
    const st = S.step;
    let t = 0;
    S.step = function (dt) {
      if (S.ph === 1 && !S.ended) {
        t += dt;
        if (e && e.style) e.style.transform = 'translateY(' + (-t * 62).toFixed(1) + 'px)';
      }
      return st.call(S, dt);
    };
  },
  *run(S) {
    S.cut(
      S.wide([-300, 22, 420], [-560, 6, -900], {
        p2: [-180, 9, 40],
        l2: [-430, 8, -1050],
        d: 12,
        fov: 46,
        lin: 1,
        raw: 1,
        name: 'the bay in the morning',
      }),
    );
    yield 11;
    yield* S.dip(() => {
      S.go(1046, -470);
      S.cut(S.wide([1012, 14, -410], [1090, 14, -520], { p2: [1000, 26, -392], d: 11, fov: 50, lin: 1, raw: 1, name: 'csmt' }));
    });
    yield 9.5;
    yield* S.dip(() => {
      S.go(901, 1360);
      S.cut(
        S.wide([930, 12, 1385], [905, 2, 1345], {
          p2: [944, 18, 1392],
          l2: [940, 6, 1330],
          d: 11,
          fov: 46,
          lin: 1,
          raw: 1,
          name: 'the gateway',
        }),
      );
    });
    yield 9.5;
    yield* S.dip(() => {
      const N = niwas();
      S.go(...N.F(0, 10));
      S.cut(
        S.wide(atH(N.F(5, 24), 3), atH(N.F(0, 0), 7), { p2: atH(N.F(1, 34), 11), d: 12, fov: 50, lin: 1, raw: 1, name: 'sagar niwas' }),
      );
    });
    yield 11;
    yield* S.dip(() => {
      S.go(-110, -400);
      S.cut(S.wide([-150, 8, -330], [-900, 0, -300], { p2: [-190, 26, -330], d: 16, fov: 48, lin: 1, raw: 1, name: 'the sea' }));
    });
    yield 15;
  },
  end(S) {
    CARD.credits(false);
    CINE.fade = 1;
  },
};
STORY.push({
  title: 'Toofan',
  dev: 'तूफ़ान',
  act: 'Act three',
  brief: 'Vicky’s car is on the Sea Link, in the storm, and it has stopped moving.',
  at: () => {
    const q = link12().at(0, 4.4),
      F = spotAt(q.x, q.z, q.yaw);
    return F(0.7, -9.5);
  },
  medal: ['Reach him without one wave over the bonnet', () => !(MIS.soak > 0)],
  par: 180,
  *run() {
    const k = MIS.take(),
      c = {},
      L = link12();
    MIS.quiet();
    if (!k) MIS.soak = 0;
    const bad = w => {
      if (MIS.junk12) MIS.junk12();
      STORM.off();
      return { fail: w };
    };
    if (k < 1) {
      yield* film('m12_open', c);
      MIS.cp(1);
    } else {
      const q = L.at(k > 1 ? WALK12 - 60 : 4, 4.4),
        v = PL.on || ensureTaxi();
      STORM.on(4.7);
      junk12(c);
      if (PL.on !== v) {
        if (PL.on) exitVehicle(true);
      }
      Object.assign(v, { x: q.x, z: q.z, yaw: q.yaw, y0: q.y, y: q.y, vx: 0, vz: 0, v: 0, hp: 100, lights: 1 });
      if (PL.on !== v) enterVehicle(v);
      PL.x = q.x;
      PL.z = q.z;
      PL.y = q.y;
      populateReset();
      CAM.snap = true;
      if (k > 1) c.wave = { i: 9, at: [] };
    }
    GUST.t = 6;
    GUST.on = 0;
    let out = 0,
      flip = 1,
      foot = false,
      talk = 5,
      n = 0;
    const e = L.at(EDGE12, 8.3),
      m = marker(e.x, e.z, { icon: 'M', label: 'The grey car', r: 2 });
    m.y = e.y;
    UI.setRoute(m);
    const T12 = [
      ['raghu', ['Hold on, Rani. All forty of you.', 'टिक जा, रानी। चालीस की चालीस।', 'टिकून राहा, राणी. चाळीसच्या चाळीस.']],
      ['tai', ['Arjun, where are you? What is that noise?', 'अर्जुन, कहाँ है तू? ये आवाज़ कैसी है?', 'अर्जुन, कुठे आहेस तू? हा आवाज कसला?'], 1],
      ['raghu', ['On the way to work, Tai.', 'काम पे जा रहा हूँ, ताई।', 'कामावर चाललोय, ताई.']],
    ];
    yield dt => {
      const s = L.s(PL.x, PL.z),
        d = hyp(PL.x - e.x, PL.z - e.z),
        w = PL.on;
      if (w && !cabOk(w)) {
        c.why = 'Rani stopped on the bridge';
        return true;
      }
      if (PL.y < 1 && s === null && d < 1500 && PL.sea > 0) {
        c.why = 'The sea took you, and gave you back';
        return true;
      }
      out = s === null && d > 1900 ? out + dt : 0;
      if (out > 20) {
        c.why = 'You turned round';
        return true;
      }
      wave12(c, dt);
      MIS.soak = Math.max(MIS.soak || 0, c.soaked || 0);
      foot = !w;
      gustStep(dt, {
        every: foot ? 3.6 : 6.4,
        lead: 1.0,
        len: foot ? 1.0 : 1.3,
        w: foot ? 11 : 6.2,
        dir: () => {
          const q = L.at(s ?? 0);
          if (foot) return [-q.dx * 0.95 - q.dz * 0.3, -q.dz * 0.95 + q.dx * 0.3];
          flip = -flip;
          return [q.dz * flip, -q.dx * flip];
        },
        hold: () => {
          const q = s === null ? null : L.at(s, 7.6);
          return q && hyp(q.x - PL.x, q.z - PL.z) < 1.1;
        },
      });
      if (!c.cp && s !== null && s > WALK12 - 75) {
        c.cp = 1;
        MIS.cp(2);
        UI.hint('On foot from here. When the wind gathers, crouch {crouch} or keep to the rail');
      }
      if ((talk -= dt) < 0 && n < T12.length && !UI.talking) {
        const l = T12[n++];
        SUBS.show(l[0], l[1], { phone: l[2] });
        talk = n === 2 ? 0.3 : 16;
      }
      UI.obj(
        s === null
          ? 'Drive out on the Sea Link'
          : w && s > WALK12 - 26
            ? 'The road is blocked. Get out  {enter}'
            : (foot ? 'Against the wind to the grey car  ·  ' : 'Across the Sea Link  ·  ') + Math.round(d) + ' m',
      );
      return foot && d < 5.2;
    };
    unmark(m);
    UI.setRoute(null);
    UI.obj('');
    if (c.why) return bad(c.why);
    yield* film('m12_choice', c);
    yield* film('m12_end', c);
    STORM.off();
    if (!cineOff()) yield* film('credits', c);
    return MIS.pay(3000);
  },
});
/* ---------- how the films of these acts are set up when they are shown again from the journal ---------- */
{
  const foot = (x, z, y) => {
    if (PL.on) exitVehicle(true);
    placePlayer(x, z, 0);
    if (y) {
      PL.y = y;
      syncPerson();
    }
    return {};
  };
  SCN.m8_open.again = () => foot(...jetty8().F(1, -9));
  SCN.m8_grab.again = () => {
    const s = laneSpot(338, 1959, 0.7);
    return foot(s.x, s.z);
  };
  SCN.m8_end.again = () => {
    const { w } = paperKerb();
    return foot(w[0], w[1]);
  };
  SCN.m9_open.again = () => foot(...way9().at(20, 5));
  SCN.m9_end.again = () => {
    const c = foot(...niwas().F(2, 9));
    return c;
  };
  SCN.m9_vicky.again = () => foot(...way9().at(94, 3));
  for (const n of ['m9_open', 'm9_end', 'm9_vicky'])
    SCN[n].tidy = (S, c) => {
      clear9(c);
      if (S.v) {
        mendVehicle(S.v);
        doorsFlat(S.v);
      }
    };
  SCN.m10_open.again = () => foot(...niwas().F(1, 9));
  SCN.m10_end.again = () => foot(...win10()(1.2, 3));
  SCN.m10_end.tidy = (S, c) => {
    if (c.clerk) c.clerk.leave();
    showBooth(false);
  };
  SCN.m11_open.again = () => foot(901, 1354);
  for (const n of ['m11_karnik', 'm11_end'])
    SCN[n].again = () => {
      heroUp(-1.5, 6.6, 0);
      return {};
    };
  SCN.m12_open.again = () => {
    const q = link12().at(0, 4),
      F = spotAt(q.x, q.z, q.yaw);
    return foot(...F(0, -9));
  };
  SCN.m12_choice.again = () => {
    const q = link12().at(EDGE12 - 8, 4);
    return foot(q.x, q.z, q.y);
  };
  for (const n of ['m12_open', 'm12_choice'])
    SCN[n].tidy = () => {
      if (MIS.junk12) MIS.junk12();
      STORM.off();
    };
  SCN.m12_end.again = () => ({});
}
/* ---------- the journal, acts two and three. A line may depend on what was decided ---------- */
const told2 = (names, f) => {
  const o = [names];
  Object.defineProperty(o, 1, { get: f, enumerable: true });
  TOLD.push(o);
};
TOLD.push([
  ['m6_open', 'm6_him', 'm6_end'],
  [
    'Arjun followed Vicky’s grey car to the sea and then home: to Sagar Niwas, where they both grew up. All forty-seven rooms must be empty by the thirtieth.',
    'अर्जुन ने विकी की स्लेटी गाड़ी का पीछा किया, पहले समंदर तक, फिर घर तक: सागर निवास, जहाँ दोनों बड़े हुए। सैंतालीसों कमरे तीस तारीख तक ख़ाली होने हैं।',
    'अर्जुनने विकीच्या राखाडी गाडीचा पाठलाग केला, आधी समुद्रापर्यंत, मग घरापर्यंत: सागर निवास, जिथे दोघं वाढले. सत्तेचाळीसही खोल्या तीस तारखेपर्यंत रिकाम्या व्हायला हव्यात.',
  ],
]);
told2(['m7_open', 'm7_dattu', 'm7_found', 'm7_end'], () =>
  MIS.flag.dattu === 'lie'
    ? [
        'Pinto came out of the builder’s yard with a list of twenty houses. The old watchman believed Arjun’s story and still waits for his pay.',
        'पिंटो बिल्डर के गोदाम से बीस इमारतों की लिस्ट लेकर निकला। बूढ़े चौकीदार ने अर्जुन की कहानी मान ली, और अब भी पगार का इंतज़ार कर रहा है।',
        'पिंटो बिल्डरच्या गोदामातून वीस इमारतींची यादी घेऊन बाहेर पडला. म्हाताऱ्या वॉचमनने अर्जुनची थाप खरी मानली, आणि तो अजून पगाराची वाट बघतोय.',
      ]
    : [
        'Arjun told the old watchman the truth, with ginger in it, and Pinto came out of the builder’s yard with a list of twenty houses.',
        'अर्जुन ने बूढ़े चौकीदार से सच कहा, अदरक डाल के, और पिंटो बिल्डर के गोदाम से बीस इमारतों की लिस्ट लेकर निकला।',
        'अर्जुनने म्हाताऱ्या वॉचमनला खरं सांगितलं, आलं घालून, आणि पिंटो बिल्डरच्या गोदामातून वीस इमारतींची यादी घेऊन बाहेर पडला.',
      ],
);
TOLD.push([
  ['m8_open', 'm8_grab', 'm8_end'],
  [
    'The man behind N. K. has a voice now: polite, and born in room fourteen. He bought Meera’s paper. So the footpath has a paper of its own.',
    'एन. के. के पीछे वाले आदमी की अब एक आवाज़ है: शरीफ़, और कमरा नंबर चौदह में पैदा हुआ। उसने मीरा का अख़बार ख़रीद लिया। तो अब फुटपाथ का अपना अख़बार है।',
    'एन. के. मागच्या माणसाला आता एक आवाज आहे: नम्र, आणि खोली नंबर चौदामध्ये जन्मलेला. त्याने मीराचं वर्तमानपत्र विकत घेतलं. म्हणून आता फूटपाथचं स्वतःचं वर्तमानपत्र आहे.',
  ],
]);
told2(['m9_open', 'm9_end', 'm9_vicky'], () =>
  MIS.flag.vicky === 'leave'
    ? [
        'A wedding filled the house just in time for the inspector. Vicky came to the corner, and Arjun sent him home. That night somebody broke every window Rani had.',
        'इंस्पेक्टर के आने से पहले एक शादी ने घर भर दिया। विकी मोड़ तक आया, और अर्जुन ने उसे लौटा दिया। उसी रात किसी ने रानी का हर काँच तोड़ दिया।',
        'इन्स्पेक्टर यायच्या आत एका लग्नाने घर भरून टाकलं. विकी कोपऱ्यापर्यंत आला, आणि अर्जुनने त्याला परत पाठवलं. त्याच रात्री कोणीतरी राणीची प्रत्येक काच फोडली.',
      ]
    : [
        'A wedding filled the house just in time for the inspector. Arjun asked Vicky in. He did not come, but he warned him: too late for Rani.',
        'इंस्पेक्टर के आने से पहले एक शादी ने घर भर दिया। अर्जुन ने विकी को अंदर बुलाया। वो नहीं आया, पर चेतावनी दे गया: रानी के लिए देर हो चुकी थी।',
        'इन्स्पेक्टर यायच्या आत एका लग्नाने घर भरून टाकलं. अर्जुनने विकीला आत बोलावलं. तो आला नाही, पण सावध करून गेला: राणीसाठी उशीर झाला होता.',
      ],
);
TOLD.push(
  [
    ['m10_open', 'm10_end'],
    [
      'Every cab in the union gave Rani one part. She beat the 4:32 to Churchgate, and Sagar Niwas is a housing society. Now they need the first lease, from 1926.',
      'यूनियन की हर टैक्सी ने रानी को एक पुर्ज़ा दिया। उसने 4:32 की लोकल को चर्चगेट तक हरा दिया, और सागर निवास अब एक सोसायटी है। अब 1926 का पहला पट्टा चाहिए।',
      'युनियनच्या प्रत्येक टॅक्सीने राणीला एक भाग दिला. तिने 4:32 च्या लोकलला चर्चगेटपर्यंत हरवलं, आणि सागर निवास आता एक संस्था आहे. आता 1926 चा पहिला भाडेपट्टा हवाय.',
    ],
  ],
  [
    ['m11_open', 'm11_karnik', 'm11_end'],
    [
      'On the roof of his tower Karnik kept the paper that gives the house to its tenants. He sent Vicky over the Sea Link with it, into the storm.',
      'अपने टावर की छत पर कर्णिक ने वो काग़ज़ रखा था, जो घर किराएदारों को देता है। उसने विकी को उसके साथ सी लिंक पर भेज दिया, सीधे तूफ़ान में।',
      'आपल्या टॉवरच्या छतावर कर्णिकने तो कागद ठेवला होता, जो घर भाडेकरूंना देतो. त्याने विकीला तो घेऊन सी लिंकवर पाठवलं, थेट वादळात.',
    ],
  ],
);
told2(['m12_open', 'm12_choice', 'm12_end', 'credits'], () =>
  MIS.flag.end === 'bag'
    ? [
        'Arjun took the bag, and the house is safe. The fishermen took Vicky out of the sea. He telephones his mother every evening at half past seven.',
        'अर्जुन ने बैग लिया, और घर बच गया। मछुआरों ने विकी को समंदर से निकाला। वो रोज़ शाम साढ़े सात बजे माँ को फ़ोन करता है।',
        'अर्जुनने बॅग घेतली, आणि घर वाचलं. कोळ्यांनी विकीला समुद्रातून बाहेर काढलं. तो रोज संध्याकाळी साडेसातला आईला फोन करतो.',
      ]
    : mercy() >= 2
      ? [
          'Arjun let the bag go and pulled Vicky out. And the people he had once let go themselves were out there in boats, and fished the papers from the sea.',
          'अर्जुन ने बैग जाने दिया और विकी को खींच लिया। और जिन लोगों को उसने कभी जाने दिया था, वो नावों में थे, और काग़ज़ समंदर से निकाल लाए।',
          'अर्जुनने बॅग जाऊ दिली आणि विकीला ओढून बाहेर काढलं. आणि ज्यांना त्याने कधीकाळी सोडून दिलं होतं, ते होड्यांमध्ये होते, आणि त्यांनी कागद समुद्रातून काढले.',
        ]
      : [
          'Arjun let the papers go and pulled Vicky out. The court will take years. The two of them share a taxi again, one by day and one by night.',
          'अर्जुन ने काग़ज़ जाने दिए और विकी को खींच लिया। कोर्ट में सालों लगेंगे। दोनों फिर एक टैक्सी बाँटते हैं, एक दिन में, एक रात में।',
          'अर्जुनने कागद जाऊ दिले आणि विकीला ओढून बाहेर काढलं. कोर्टात वर्षं लागतील. दोघं परत एक टॅक्सी वाटून घेतात, एक दिवसा, एक रात्री.',
        ],
);
