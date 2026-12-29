/* ============================================================
   13cd  EVERYBODY HIS OWN WAY: the captured movement is the same for all, so each person carries it differently: age, weight, load and a throw of the dice decide how far his arms swing,
         how bent his back is, how much his hips sway, whether his feet point outwards or one leg hurts. Who stands puts his weight on one leg, now and then on the other, looks about, nods when he listens.
         mannerOf(person) = these numbers; other files may change them (m.limp = .2, m.lean = .3, m.arm[0] = 0 ...). Applied to the pose of the clip before it is drawn (poseQ, 13c)
   ============================================================ */
/* a small turn of bone j about the body's own axis e (0 = its left, 1 = up, 2 = ahead), without any new arrays */
function turnQ(q, j, sk, e, a) {
  const m = sk.rest,
    o = j * 12 + e * 4,
    s = a / 2,
    x = m[o] * s,
    y = m[o + 1] * s,
    z = m[o + 2] * s,
    w = 1 - (s * s) / 2,
    i = j * 4,
    ax = q[i],
    ay = q[i + 1],
    az = q[i + 2],
    aw = q[i + 3];
  q[i] = aw * x + ax * w + ay * z - az * y;
  q[i + 1] = aw * y - ax * z + ay * w + az * x;
  q[i + 2] = aw * z + ax * y - ay * x + az * w;
  q[i + 3] = aw * w - ax * x - ay * y - az * z;
}
function mannerOf(c) {
  if (c.mn) return c.mn;
  const o = c.o,
    id = (c.id || 0) + 1,
    h = k => hash(id * 7 + k * 131),
    s = k => h(k) * 2 - 1,
    f = o.k === 'f',
    old = smooth(0.45, 0.9, (o.age || 0) % 1 /* the whole number in front is the beard */),
    fat = clamp(o.fat || 0, 0, 1),
    top = o.hold === 'head' || o.hold === 'basket' || o.hold === 'sack',
    stiff = h(1) < 0.3 ? 0.35 + h(2) : 1;
  return (c.mn = {
    /* walking */ arm: [
      (0.72 + 0.55 * h(3)) * (h(4) < 0.5 ? stiff : 1) * (1 - 0.4 * old),
      (0.72 + 0.55 * h(5)) * (h(4) < 0.5 ? 1 : stiff) * (1 - 0.4 * old),
    ],
    out: 0.02 + 0.1 * fat + 0.03 * h(6),
    lean: top ? -0.02 : 0.025 * s(7) + 0.15 * old * (0.5 + 0.7 * h(8)) + (o.bag ? 0.02 : 0),
    head: 0.05 * s(9) + 0.05 * old + (h(10) < 0.16 ? 0.13 : 0),
    hip: (f ? 0.007 : 0.002) + 0.018 * fat + 0.01 * old,
    roll: (f ? 0.035 : 0.008) + 0.025 * fat,
    side: 0.04 * fat + 0.035 * old,
    wide: 0.04 * fat + 0.025 * old,
    toe: 0.02 + 0.1 * h(11) + 0.07 * fat + (f ? -0.03 : 0),
    sh: 0.045 * s(12),
    drop: 0.035 * s(13) - 0.03 * old,
    twist: 0.05 * s(14) + (f ? 0.02 : 0),
    limp: old > 0.3 && h(15) < 0.28 ? 0.16 : h(15) < 0.015 ? 0.2 : 0,
    calm: top ? 0.25 : 1,
    /* standing */ w: s(16) * 0.8,
    wt: 0,
    wv: 0,
    tw: 1 + h(17) * 9,
    gl: 0,
    gt: 0,
    tg: 2 + h(18) * 8,
    nod: 0,
    tn: 1 + h(19) * 4,
    br: h(20) * 6,
    k: 0,
    n: -9,
  });
}
/* the numbers that change with time: weight from one leg to the other, a look to the side, a nod. Once a frame */
function mannerTick(c, m, dt, walk) {
  if (m.n < FN - 2) m.k = 0;
  m.n = FN;
  {
    const cam = camera.position,
      d = Math.sqrt((c.x - cam.x) ** 2 + (c.z - cam.z) ** 2);
    m.k = damp(m.k, 1 - smooth(HUM.cr * 0.72, HUM.cr * 0.97, d), 5, dt);
  }
  if (!walk) {
    if ((m.tw -= dt) < 0) {
      m.tw = 5 + fxr() * 12;
      m.wt =
        Math.abs(m.wt) > 0.3 && fxr() < 0.75
          ? -Math.sign(m.wt) * (0.55 + 0.45 * fxr())
          : fxr() < 0.25
            ? 0
            : (fxr() < 0.5 ? -1 : 1) * (0.5 + 0.5 * fxr());
    }
    const a = (m.wt - m.w) * 14 - m.wv * 7.5;
    m.wv += a * dt;
    m.w += m.wv * dt;
    m.br += dt * 1.55;
  } else {
    m.w *= Math.exp(-4 * dt);
    m.wv = 0;
  }
  if ((m.tg -= dt) < 0) {
    const away = m.gt !== 0;
    m.gt = away || c.o.phone || c.st === 'talk' ? 0 : (fxr() < 0.5 ? -1 : 1) * (0.25 + (walk ? 0.4 : 0.6) * fxr());
    m.tg = m.gt ? 0.7 + fxr() * 1.8 : 3 + fxr() * 9;
  }
  if (Math.abs(c.hv || 0) > 0.15) m.gt = 0;
  /* he is looking at you */ m.gl = damp(m.gl, m.gt, 5.5, dt);
  if (c.st === 'listen') {
    if ((m.tn -= dt) < 0) {
      m.tn = 2 + fxr() * 6;
      m.nod = fxr() < 0.5 ? 0.72 : 0.36;
    }
    if (m.nod > 0) m.nod -= dt;
  } else m.nod = 0;
}
/* q = the pose of the clip, r = its hips, p = how far the step is (0 = left foot comes down, .5 = right) */
function manner(c, sk, m, q, r, cl, p, sz) {
  const k = m.k;
  if (k < 0.01) return;
  if (cl.v) {
    const run = cl.v > 2.4 ? 0.4 : 1,
      a = p * TAU,
      sw = Math.cos(a - (run < 1 ? 1 : 1.7)) * k * run; /* +1 = he is over his left foot */
    if (cl.mq)
      for (const l of [0, 1]) {
        const g = 1 + (m.arm[l] * m.calm - 1) * k * run,
          u = l ? 11 : 7;
        if (Math.abs(g - 1) > 0.02) {
          qnl(q, u * 4, cl.mq, u * 4, q, u * 4, g);
          qnl(q, u * 4 + 4, cl.mq, u * 4 + 4, q, u * 4 + 4, g);
        }
        turnQ(q, u, sk, 2, (l ? -1 : 1) * m.out * k);
      }
    r[0] += (m.hip * sw) / sz;
    const e = m.roll * sw;
    turnQ(q, 0, sk, 2, -e);
    turnQ(q, 14, sk, 2, e + m.wide * k);
    turnQ(q, 18, sk, 2, e - m.wide * k);
    turnQ(q, 1, sk, 2, e - m.side * sw);
    turnQ(q, 3, sk, 1, m.twist * Math.cos(a - 0.1) * k);
    turnQ(q, 14, sk, 1, m.toe * k * 0.6);
    turnQ(q, 18, sk, 1, -m.toe * k * 0.6);
    turnQ(q, 4, sk, 0, 0.012 * Math.cos(a * 2) * k);
  } else {
    const w = m.w * k,
      b = Math.sin(m.br) * k;
    /* the hips go over the leg that carries, the other hip sinks, the back makes up for it */ r[0] += (0.036 * w) / sz;
    r[1] += 0.004 * Math.abs(w);
    const e = 0.06 * w;
    turnQ(q, 0, sk, 2, -e);
    turnQ(q, 14, sk, 2, e - 0.035 * w);
    turnQ(q, 18, sk, 2, e - 0.035 * w);
    turnQ(q, 1, sk, 2, e * 0.8);
    turnQ(q, 2, sk, 2, e * 0.55);
    turnQ(q, 3, sk, 0, -0.01 * b);
    turnQ(q, 6, sk, 2, 0.012 * b);
    turnQ(q, 10, sk, 2, -0.012 * b);
    if (m.nod > 0) {
      const n = Math.sin((m.nod / 0.36) * PI) ** 2 * 0.11 * k;
      turnQ(q, 4, sk, 0, n * 0.4);
      turnQ(q, 5, sk, 0, n * 0.6);
    }
  }
  const l = m.lean * k * (cl.v ? 1 : 0.7);
  if (Math.abs(l) > 0.004) {
    turnQ(q, 1, sk, 0, l * 0.3);
    turnQ(q, 2, sk, 0, l * 0.35);
    turnQ(q, 3, sk, 0, l * 0.35);
    turnQ(q, 4, sk, 0, -l * 0.45);
  }
  turnQ(q, 5, sk, 0, m.head * k);
  if (Math.abs(m.gl) > 0.01 && c.st !== 'talk') {
    turnQ(q, 4, sk, 1, m.gl * 0.35 * k);
    turnQ(q, 5, sk, 1, m.gl * 0.5 * k);
    turnQ(q, 3, sk, 1, m.gl * 0.1 * k);
  }
  turnQ(q, 6, sk, 2, (m.sh + m.drop) * k);
  turnQ(q, 10, sk, 2, (m.sh - m.drop) * k);
}
/* farther off the poses are ready-made and shared: there only the whole body leans and rolls a little with the step */
const _farT = [0, 0];
function farTilt(c) {
  const m = mannerOf(c),
    a = m.side * 0.45 + m.hip * 0.5;
  if (a < 0.012 && m.lean < 0.05) return null;
  _farT[0] = a * Math.cos((c.ph - (c.cl.ev ? c.cl.ev[0] : 0)) * TAU - 1.7);
  _farT[1] = Math.max(0, m.lean) * 0.3;
  return _farT;
}
/* hanging hands of other people: four ready ones per figure, from open (while talking) to half closed. The captured ones are flat like gloves */
const HANDG = {};
function handsOf(c, sk) {
  let H = HANDG[sk.k];
  if (!H) {
    if (!FISTL || !FISTR) return null;
    H = HANDG[sk.k] = [0.07, 0.13, 0.18, 0.25].map((v, n) => {
      const o = new Float32Array(120);
      for (const l of [1, 0])
        for (let i = 0; i < 15; i++) {
          const b = l ? 0 : 15;
          qnl(
            o,
            (b + i) * 4,
            sk.rq,
            (25 + b + i) * 4,
            l ? FISTL : FISTR,
            i * 4,
            clamp((v + (l ? 0.03 : -0.02) + 0.03 * Math.sin(((i / 3) | 0) * 1.9 + n)) * CURLJ[i], 0, 1),
          );
        }
      return o;
    });
  }
  return H[c.st === 'talk' ? 0 : 1 + ((c.var || 0) % 3)];
}
/* who has a manner: everybody but you, people in a filmed scene, and whoever is falling, fighting or driving */
const MANNERST = new Set(['walk', 'idle', 'talk', 'listen', 'tired', 'photo']),
  hasManner = c => c.o && c !== PL.person && !c.cine && !c.rootQ && !c.weapon && MANNERST.has(c.st);
/* a bad leg: less time on it than on the good one. How much faster the step goes on at phase p */
const limpOf = (c, p) => {
  const m = c.mn;
  return m && m.limp ? 1 + m.limp * Math.sin(p * TAU) : 1;
};
/* nobody plays the same twelve seconds for ever: at the end of a round he takes another of his clips. Things in the hands keep one clip (each pair of clip and thing is worked out once and kept) */
{
  const an = animate;
  animate = function (c, dt) {
    an(c, dt);
    const cl = c.cl;
    if (!cl || cl.v || !cl.l || c === PL.person || c.cine || c.clip) return;
    if (c.st !== 'idle' && c.st !== 'talk' && c.st !== 'listen') return;
    const n = Math.floor(c.ct / cl.d);
    if (n !== c.il) {
      if (c.il !== undefined && n > c.il && !holdOf(c) && !c.foe) c.iv = (c.iv || 0) + 1 + (fxr() < 0.3 ? 1 : 0);
      c.il = n;
    }
  };
}
