/* ============================================================
   15e  MOVING: weight in starting, stopping and turning, sneaking, jumping, vaulting, climbing, hanging and falling
        PL.mo = the scripted motion in hand { k, t, step }; while it runs it owns the body, everything else waits
   ============================================================ */
Object.assign(PL, {
  yr: 0,
  low: false,
  stum: 0,
  skid: 0,
  slip: 0,
  jp: null,
  topY: 0,
  mo: null,
  deck: null,
  piv: null,
  ghost: 0,
  hip: 0,
  yv: null,
  ln: 0,
  lp: 0,
  blockT: 0,
  blow: 0,
  held: null,
});
const vPt = (v, x, z) => {
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw);
    return [v.x + x * c + z * s, v.z - x * s + z * c];
  },
  vLoc = (v, x, z) => {
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      dx = x - v.x,
      dz = z - v.z;
    return [dx * c - dz * s, dx * s + dz * c];
  };
const toward = (a, b, m) => (a < b ? Math.min(b, a + m) : Math.max(b, a - m)),
  ease = t => t * t * (3 - 2 * t);
const setSt = (k, at = 0) => {
  const p = PL.person;
  p.st = k;
  p.at = at;
};
syncPerson = function () {
  const p = PL.person,
    b = bodyOf(p);
  p.x = PL.x;
  p.z = PL.z;
  p.y = PL.yv ?? PL.y;
  p.yaw = PL.yaw;
  p.sp = PL.ssp ?? PL.sp;
  p.dyaw = PL.hip;
  b.ln = PL.ln;
  b.lp = PL.lp;
};
/* free of whatever he was doing */
function letLoose() {
  PL.mo = null;
  PL.act = null;
  PL.jp = null;
  PL.piv = null;
  PL.sq = null;
  PL.push = 0;
  PL.ghost = 0;
  PL.held && freeHeld();
  const b = bodyOf(PL.person);
  b.spin = 0;
  b.tuck = 0;
  b.wall = null;
}
function freeHeld() {
  const q = PL.held;
  PL.held = null;
  if (q) {
    q.gripped = false;
    if (q.brain === heldBrain) q.brain = q.brain0 || null;
  }
}
function heroFall(vx, vz, dmg) {
  const p = PL.person;
  faceOn(p, 'pain', 3);
  letLoose();
  if (dmg && !GAME.god) {
    PL.hp = Math.max(1, PL.hp - dmg);
    PL.hurt = Math.min(1, PL.hurt + 0.25);
    PL.regen = 0;
  }
  p.st = 'down';
  p.at = 0;
  p.up = undefined;
  PL.vx = vx;
  PL.vz = vz;
  PL.low = false;
  SND.thud(0.8);
  shake(0.4);
}
/* input as a direction in the world */
function footWish() {
  let mx = IN.mx,
    my = IN.my;
  const l = hyp(mx, my);
  if (l > 1) {
    mx /= l;
    my /= l;
  }
  let y = CAM.yaw;
  /* in a fight 'forward' means towards him, although the view stands a little to the side */ if (
    PL.fightT > 0 &&
    l > 0.1 &&
    !IN.run &&
    !PL.air
  ) {
    const f = fightFoe(3.6);
    if (f) {
      const d = wrapA(Math.atan2(f.x - PL.x, f.z - PL.z) - y);
      if (Math.abs(d) < 0.8) y += d * 0.9;
    }
  }
  const c = Math.cos(y),
    s = Math.sin(y);
  return { l: Math.min(1, l), x: s * my - c * mx, z: c * my + s * mx };
}
/* ---------- one step on foot ----------
   Swimming, the parachute, wading by the quays and the walls round a roof have files of their own (14d, 15d); they were hung on the walking code this replaces, so they are called from here */
playerFoot = function (dt) {
  if (PL.sea > 0 && typeof swimStep === 'function') {
    if (PL.mo || PL.held) letLoose();
    PL.yv = null;
    PL.ssp = null;
    PL.jp = null;
    PL.hip = PL.ln = PL.lp = 0;
    PL.low = false;
    return swimStep(dt);
  }
  if (PL.chute && typeof chuteStep === 'function') {
    PL.mo = PL.jp = null;
    PL.yv = null;
    PL.ssp = null;
    PL.hip = PL.ln = PL.lp = 0;
    return chuteStep(dt);
  }
  if (typeof lowGround !== 'function' || PL.on || PL.ride || PL.mo) return footStep(dt);
  const x0 = PL.x,
    z0 = PL.z;
  if (PL.vy < -52) PL.vy = -52;
  if (lowGround()) {
    LOWK = 3;
    PL.y += 3;
    PL.topY += 3;
    if (PL.yv != null) PL.yv += 3;
    try {
      footStep(dt);
    } finally {
      LOWK = 0;
      PL.y -= 3;
      PL.topY -= 3;
      if (PL.yv != null) PL.yv -= 3;
      syncPerson();
    }
    lowStep(x0, z0, dt);
  } else footStep(dt);
  if (PL.dead || PL.sea > 0) {
    PL.fallY = undefined;
    return;
  }
  if (PL.y > 3.4 && !PL.on) roofStep(x0, z0);
  PL.fallY = PL.air ? Math.max(PL.fallY ?? PL.y, PL.y) : undefined;
};
function footStep(dt) {
  const p = PL.person,
    b = bodyOf(p);
  b.near = 2;
  b.fm = 0;
  PL.inv -= dt;
  PL.hurt = Math.max(0, PL.hurt - dt * 1.6);
  PL.fightT = Math.max(0, (PL.fightT || 0) - dt);
  PL.stum = Math.max(0, PL.stum - dt);
  PL.skid = Math.max(0, PL.skid - dt);
  PL.ghost = Math.max(0, PL.ghost - dt);
  if (PL.dead) {
    p.sp = 0;
    PL.yv = null;
    return;
  }
  if (PL.ride) {
    rideStep(dt);
    return;
  }
  if (PL.on) return;
  const w = footWish();
  if (p.st === 'down') {
    /* on the ground: lie, then get up */ PL.jp = null;
    PL.air = false;
    PL.yv = null;
    PL.hip = PL.ln = PL.lp = 0;
    PL.ssp = 0;
    if (p.at > 1.15 && p.up === undefined) p.up = 0;
    if (p.up !== undefined) {
      p.up += dt * 1.3;
      if (p.up > 0.9) {
        p.up = undefined;
        p.st = 'idle';
      }
    }
    PL.x += PL.vx * dt;
    PL.z += PL.vz * dt;
    const f = Math.exp(-4 * dt);
    PL.vx *= f;
    PL.vz *= f;
    pushOut(PL, 0.3);
    const g = groundAt(PL.x, PL.z, PL.y + 0.4);
    if (g < -1 && PL.y < -0.8) {
      p.st = 'idle';
      PL.sea = 0.01;
      SND.splash(1);
      burst('splash', PL.x, SEA_Y, PL.z, 26);
      return;
    }
    PL.y = Math.max(g, PL.y - 6 * dt);
    PL.sp = 0;
    syncPerson();
    return;
  }
  if (PL.sea > 0) {
    PL.sea += dt;
    PL.sp = 1.0;
    PL.x += w.x * dt;
    PL.z += w.z * dt;
    PL.y = damp(PL.y, SEA_Y - 0.2, 3, dt);
    PL.yv = null;
    PL.ssp = null;
    PL.hip = PL.ln = PL.lp = 0;
    PL.mo = PL.jp = PL.act = null;
    if (w.l > 0.1) PL.yaw = dampA(PL.yaw, Math.atan2(w.x, w.z), 3, dt);
    p.st = 'swim';
    syncPerson();
    if (PL.sea > 2.6) rescue();
    return;
  }
  /* standing on something that drives off */ const D = PL.deck;
  if (D) {
    if (D.v.gone || !VEHS.includes(D.v)) PL.deck = null;
    else {
      const q = vPt(D.v, D.x, D.z),
        dy = wrapA(D.v.yaw - D.yaw);
      PL.x = q[0];
      PL.z = q[1];
      PL.yaw += dy;
      PL.y += D.v.y0 - D.y;
    }
  }
  if (PL.mo) {
    const m = PL.mo;
    m.t += dt;
    p.at = m.t * (m.rate || 1);
    PL.sp = hyp(PL.vx, PL.vz);
    m.step(dt, m, w);
    if (PL.on || PL.ride) return;
    if (PL.mo) {
      PL.yv = null;
      keepDeck(m.v);
      syncPerson();
      return;
    }
    if (p.st === 'down') {
      syncPerson();
      return;
    }
    p.st = 'idle';
  }
  footMove(dt, w, p, b);
  footFloor(dt, p, b, w);
  footState(dt, p, b, w);
}
const keepDeck = v => {
  const q = v || FLOOR.v;
  if (!q || PL.air || PL.on) {
    PL.deck = null;
    return;
  }
  const l = vLoc(q, PL.x, PL.z);
  PL.deck = { v: q, x: l[0], z: l[1], yaw: q.yaw, y: q.y0 };
};
/* ---------- a wall in the way: he looks where he is going. Slanting towards it he runs along it, a post or a corner he goes round, straight at a wall he stops in time and lays
   his hands on it, and a gap too narrow for his shoulders he takes sideways ---------- */
const WALLP = { x: 0, z: 0 },
  GAPR = 0.185;
/* asked with himself, not with a stand-in: shop doors and the door at home are open for him only (18p, 18t) */ const wallHit = (
  x,
  z,
  r,
) => {
  const X = PL.x,
    Z = PL.z;
  PL.x = x;
  PL.z = z;
  const h = pushOut(PL, r);
  WALLP.x = PL.x - x;
  WALLP.z = PL.z - z;
  PL.x = X;
  PL.z = Z;
  return h ? Math.max(1e-6, hyp(WALLP.x, WALLP.z)) : 0;
};
const wayFree = (ux, uz, o, r) => {
  const X = PL.x + uz * o,
    Z = PL.z - ux * o;
  return (
    !wallHit(X + ux * 0.24, Z + uz * 0.24, r) && !wallHit(X + ux * 0.52, Z + uz * 0.52, r) && !wallHit(X + ux * 0.82, Z + uz * 0.82, r)
  );
};
function wallWish(w, dt) {
  const q = PL.sq;
  if (q) {
    /* shoulder first until he is through */ if (wallHit(PL.x, PL.z, 0.285)) q.t = 0.15;
    else if ((q.t -= dt) < 0) PL.sq = null;
    if (PL.air) PL.sq = null;
  }
  if (!(w.l > 0.1) || PL.air || PL.held || PL.block || PL.act) {
    PL.push = 0;
    return w;
  }
  const sp = hyp(PL.vx, PL.vz),
    ux = w.x / w.l,
    uz = w.z / w.l,
    go = (x, z, k) => {
      const l = hyp(x, z) || 1,
        m = w.l * k;
      PL.push = 0;
      return { l: m, x: (x / l) * m, z: (z / l) * m };
    };
  if (PL.sq) return go(ux + uz * PL.sq.o * 2, uz - ux * PL.sq.o * 2, 1);
  const D = 0.08 + sp * 0.13;
  let nx = 0,
    nz = 0,
    at = -1,
    a0 = -1;
  for (const d of sp > 2 ? [0.06, D * 0.5, D] : [0.06, 0.24]) {
    const h = wallHit(PL.x + ux * d, PL.z + uz * d, 0.3);
    if (h && h <= 0.002 && a0 < 0) a0 = d;
    if (h > 0.002) {
      const l = hyp(WALLP.x, WALLP.z) || 1;
      nx = WALLP.x / l;
      nz = WALLP.z / l;
      at = d;
      break;
    }
  }
  /* jambs on both sides push each other's answer away: a gap just too narrow for him */ const tight = () =>
    !wayFree(ux, uz, 0, 0.285) && !wayFree(ux, uz, 0.12, 0.285) && !wayFree(ux, uz, -0.12, 0.285);
  if (at < 0 && a0 >= 0 && a0 < 0.3 && tight()) at = a0;
  /* nobody runs with his elbow on the wall */ if (at < 0) {
    if (sp > 2.2 && wallHit(PL.x, PL.z, 0.4) > 0.005) {
      const x = WALLP.x,
        z = WALLP.z;
      if (ux * x + uz * z < 0.03) return go(ux + x * 2.4, uz + z * 2.4, 1);
    }
    PL.push = 0;
    return w;
  }
  const into = -(ux * nx + uz * nz);
  if (into < 0.06 && !(at < 0.3 && tight())) {
    PL.push = 0;
    return w;
  }
  if (into < (PL.push > 0 ? 0.76 : 0.85) && into >= 0.06) {
    const k = at < 0.1 ? 1 : 1 - (0.5 * (at - 0.06)) / D,
      tx = ux + nx * into,
      tz = uz + nz * into,
      tl = hyp(tx, tz) || 1;
    return go(lerp(ux, tx / tl + nx * 0.1, k), lerp(uz, tz / tl + nz * 0.1, k), lerp(1, 0.35 + 0.65 * tl, k));
  }
  /* straight at it: is there a way round, a hand's breadth to the left or right? */ const s = PL.rnd || 1;
  for (const o of [0.15, 0.3, 0.45])
    for (const e of [s, -s])
      if (wayFree(ux, uz, o * e, 0.29) && !wallHit(PL.x + uz * o * e * 0.5, PL.z - ux * o * e * 0.5, 0.27)) {
        PL.rnd = e;
        return go(ux * 0.42 + uz * o * e, uz * 0.42 - ux * o * e, 0.9);
      }
  if (at < 0.3)
    for (const o of [0, 0.07, -0.07, 0.14, -0.14, 0.21, -0.21])
      if (wayFree(ux, uz, o, GAPR)) {
        PL.sq = { t: 0.4, s: PL.sqs || 1, o, a: undefined };
        return go(ux + uz * o * 2, uz - ux * o * 2, 1);
      }
  PL.push = (PL.push || 0) + dt;
  if (at < 0.3) PL.yaw = dampA(PL.yaw, nx || nz ? Math.atan2(-nx, -nz) : Math.atan2(ux, uz), 9, dt);
  const l = at < 0.1 ? 0 : clamp(((at - 0.04) * 5) / tune.walk_speed, 0.2, 1) * (IN.run ? tune.walk_speed / tune.run_speed : 1),
    m = Math.min(w.l, l);
  return { l: m, x: ux * m, z: uz * m };
}
/* standing up needs room above the head */
const lowRoof = () => {
  for (const i of fineAt(PL.x, PL.z)) {
    const u = SOLID.b[i] || 0;
    if (u > PL.y + 0.9 && u < PL.y + 1.6 && SOLID.h[i] > u && circleSolid(PL.x, PL.z, 0.16, i)) return true;
  }
  return false;
};
function footMove(dt, w, p, b) {
  w = wallWish(w, dt);
  const act = PL.act,
    two = PL.item && IT[PL.item].two,
    tired = PL.st < 4;
  PL.block = IN.block && !act && !PL.air && !two;
  PL.blockT = PL.block ? PL.blockT + dt : 0;
  if (PL.low && ((IN.run && w.l > 0.1) || PL.block) && !lowRoof()) PL.low = false;
  else if (!PL.low && !PL.air && lowRoof()) PL.low = true;
  let want = w.l > 0.1 ? (IN.run && !tired ? tune.run_speed : tune.walk_speed) * w.l : 0;
  if (PL.block) want = Math.min(want, 1.9);
  if (PL.held) want = Math.min(want, 1.25);
  if (PL.low) want = Math.min(want, 1.55);
  if (PL.sq) want = Math.min(want, 1.15);
  /* uphill and up the stairs is slower */ if (b.gv && PL.sp > 0.5) {
    const k = clamp(b.gv / PL.sp, -0.6, 0.6);
    want *= k > 0 ? 1 - 0.38 * k : 1 + 0.2 * k;
  }
  if (act) want *= act.free ?? 0.12;
  if (two) want = Math.min(want, 2.6 + (IN.run ? 1.2 : 0));
  if (PL.hp < 22) want = Math.min(want, 4.2);
  if (PL.stum > 0) want *= 0.45;
  if (PL.jp && !PL.air) want = Math.min(want, hyp(PL.vx, PL.vz) + 0.2);
  if (want > 0.5) {
    PL.jogT = (PL.jogT || 0) + dt;
    if (IN.run) PL.ranOnce = true;
    else if (PL.jogT > 14 && !PL.ranOnce && !PL.runTip) {
      PL.runTip = true;
      UI.toast('Hold {run} or tap W twice to sprint');
    }
  }
  if (IN.run && want > 4) PL.st = Math.max(0, PL.st - dt * 6.5);
  else {
    /* breath comes back when the fists rest, half as fast behind the guard */ PL.puff =
      act && act.F ? 0.7 : Math.max(0, (PL.puff || 0) - dt);
    PL.st = Math.min(100, PL.st + dt * (PL.puff > 0 ? 2 : PL.block || PL.held ? 6 : 12));
  }
  let sp = hyp(PL.vx, PL.vz);
  const has = w.l > 0.1,
    ty = has ? Math.atan2(w.x, w.z) : PL.yaw,
    foe = PL.block || PL.fightT > 0 ? fightFoe(PL.block ? 7 : 4.2) : null,
    strafe = PL.block || !!PL.held || !!PL.sq;
  let ax = 0,
    yr0 = PL.yr;
  if (PL.air) {
    /* a little steering in the air, no more */ if (has) {
      PL.vx += w.x * 3.2 * dt;
      PL.vz += w.z * 3.2 * dt;
      const m = Math.max(PL.v0 || 2, 2.2),
        s = hyp(PL.vx, PL.vz);
      if (s > m) {
        PL.vx *= m / s;
        PL.vz *= m / s;
      }
      PL.yaw = dampA(PL.yaw, ty, 2.5, dt);
    }
    PL.yr = 0;
  } else if (act) {
    /* a blow carries him: the step into it belongs to the blow */ const q = act.vel ? act.vel(act) : 0,
      f = Math.exp(-(act.F && act.t < act.hit ? 34 : 13) * dt),
      k = act.F && (act.name === 'charge' || (act.tg && act.t < act.hit)) ? 0 : want;
    PL.vx = PL.vx * f + (Math.sin(PL.yaw) * q + w.x * k) * (1 - f);
    PL.vz = PL.vz * f + (Math.cos(PL.yaw) * q + w.z * k) * (1 - f);
    if (act.tg && act.tg.st !== 'down' && act.t < act.hit) PL.yaw = dampA(PL.yaw, Math.atan2(act.tg.x - PL.x, act.tg.z - PL.z), 18, dt);
    PL.yr = 0;
  } else if (strafe) {
    /* guard up: face him, feet go anywhere */ if (PL.sq && has) {
      /* a quarter turn: whichever shoulder is nearer goes first */ const d = wrapA(PL.yaw - ty);
      if (PL.sq.a === undefined) PL.sqs = PL.sq.s = d < 0 ? -1 : 1;
      PL.sq.a = ty;
    }
    const fy = PL.sq ? (PL.sq.a ?? PL.yaw - PL.sq.s * 1.45) + PL.sq.s * 1.45 : foe ? Math.atan2(foe.x - PL.x, foe.z - PL.z) : CAM.yaw;
    PL.yaw = dampA(PL.yaw, fy, 13, dt);
    const m = 15 * dt;
    PL.vx = toward(PL.vx, (w.x / (w.l || 1)) * want, m);
    PL.vz = toward(PL.vz, (w.z / (w.l || 1)) * want, m);
    PL.yr = 0;
  } else if (GAIT.ready) {
    ax = gaitStep(dt, w, want, has, ty, foe);
    if (p.st === 'down') return;
  } /* 13ca */
  else {
    const err = wrapA(ty - PL.yaw);
    if (has && !PL.piv && sp > 3.7 && Math.abs(err) > 2.0 && !(PL.skid > 0)) {
      PL.piv = { t: 0, s: Math.sign(err) };
      SND.step(0.8);
    }
    if (PL.piv) {
      /* turning back at speed: plant a foot, brake, push off the other way */ const q = PL.piv;
      q.t += dt;
      sp = Math.max(0, sp - 21 * dt);
      const s0 = hyp(PL.vx, PL.vz) || 1;
      PL.vx *= sp / s0;
      PL.vz *= sp / s0;
      if (q.t > 0.07) PL.yaw = wrapA(PL.yaw + clamp(err, -13.5 * dt, 13.5 * dt));
      ax = -15;
      if (!has || Math.abs(err) < 0.45 || q.t > 0.42) {
        PL.piv = null;
        if (has) {
          PL.vx = Math.sin(PL.yaw) * want * 0.42;
          PL.vz = Math.cos(PL.yaw) * want * 0.42;
        }
      }
    } else {
      const wet = GU.uWet.value * (PL.y < 0.1 ? 1 : 0.55),
        top = lerp(12.5, 5.6, sat(sp / 6));
      PL.yr = damp(PL.yr, has ? clamp(err * 12, -top, top) : 0, has ? 22 : 30, dt);
      PL.yaw = wrapA(PL.yaw + (Math.abs(PL.yr * dt) > Math.abs(err) && has ? err : PL.yr * dt));
      const al = Math.abs(err),
        tgt = has ? want * (al < 0.7 ? 1 : Math.max(0.12, 0.5 + 0.5 * Math.cos(al * 1.25))) : 0,
        ns = toward(sp, tgt, (tgt > sp ? lerp(22, 12, sat(sp / 6)) : 12 + sp * 0.9) * dt);
      ax = (ns - sp) / dt;
      let gr = lerp(17, 10, sat(sp / 6));
      if (PL.skid > 0) gr = 1.6;
      const f = 1 - Math.exp(-gr * dt),
        k = has || sp > 0.3 ? ns : 0;
      if (has) {
        PL.vx += (Math.sin(PL.yaw) * k - PL.vx) * f;
        PL.vz += (Math.cos(PL.yaw) * k - PL.vz) * f;
      } else {
        const s0 = sp || 1;
        PL.vx *= k / s0;
        PL.vz *= k / s0;
      }
      /* wet asphalt and a sharp corner at full tilt */ PL.slipCd = (PL.slipCd || 0) - dt;
      if (sp > 4.9 && Math.abs(PL.yr) > 2.4 && wet > 0.3) PL.slip += ((Math.abs(PL.yr) * sp) / 13 - 0.75) * wet * dt * 1.9;
      else PL.slip = Math.max(0, PL.slip - dt * 1.2);
      if (PL.slip > 1 && PL.slipCd < 0) {
        PL.slip = 0;
        PL.slipCd = 6;
        if (rng() < 0.3) {
          heroFall(PL.vx * 0.9, PL.vz * 0.9, 2);
          return;
        }
        PL.skid = 0.5;
        PL.stum = 0.5;
        putOv(p, 'stagger', 0.65, Math.sign(PL.yr), 1);
        SND.step(1);
        burst('drip', PL.x, PL.y + 0.05, PL.z, 8);
      }
    }
    if (foe && sp < 0.5 && !has) PL.yaw = dampA(PL.yaw, Math.atan2(foe.x - PL.x, foe.z - PL.z), 9, dt);
  }
  PL.x += PL.vx * dt;
  PL.z += PL.vz * dt;
  const wx = PL.x,
    wz = PL.z;
  for (let i = 0; i < 2; i++) pushOut(PL, PL.sq ? GAPR : 0.3);
  /* what goes into the wall is gone; at full tilt he bounces off it */ const cx = PL.x - wx,
    cz = PL.z - wz,
    cl = hyp(cx, cz);
  if (cl > 1e-5) {
    const vn = (PL.vx * cx + PL.vz * cz) / cl;
    if (vn < 0) {
      const q = vn < -4 && !act && !PL.air ? 1.25 : 1;
      PL.vx -= (vn * q * cx) / cl;
      PL.vz -= (vn * q * cz) / cl;
      if (q > 1) {
        PL.stum = 0.4;
        putOv(p, 'stagger', 0.5, Math.sign(Math.cos(PL.yaw) * cx - Math.sin(PL.yaw) * cz) || 1, 0.7);
        SND.thud(0.7);
        shake(0.2);
      }
    }
  }
  heroVehicles(dt);
  PL.sp = hyp(PL.vx, PL.vz);
  /* the clip is chosen by the speed he is going to have, or legs would change through five clips in a fifth of a second and hardly move */ PL.locoS =
    has ? (PL.sp < want * 0.85 ? want : PL.sp) : PL.sp < 0.3 ? 0 : Math.max(PL.sp, PL.locoS || 0);
  /* legs follow the way he goes, chest the way he looks */ sp = PL.sp;
  let hip = 0,
    ss = sp;
  if ((strafe || act) && !PL.air && !PL.sq && sp > 0.35) {
    let a = wrapA(Math.atan2(PL.vx, PL.vz) - PL.yaw);
    if (Math.abs(a) > 1.8) {
      a = wrapA(a - PI);
      ss = -sp;
    }
    hip = clamp(a, -1.15, 1.15);
  }
  PL.hip = dampA(PL.hip, hip, 10, dt);
  PL.ssp = PL.sq ? 0 : ss;
  /* lean into the turn, forward when setting off, back when braking */ const ln0 = PL.ln,
    lp0 = PL.lp,
    la = clamp((-(PL.yr + yr0) / 2) * sp * 0.0105, -0.24, 0.24),
    lp = PL.air ? 0 : clamp(ax * 0.0105, -0.24, want > 4 ? 0.19 : 0.075) + (sp > 4.6 ? 0.05 : 0);
  const by = b.wall && b.wall.length ? 0.3 : 1;
  /* no leaning into a wall beside him */ PL.ln = damp(PL.ln, PL.air || strafe || act ? 0 : la * by, 9, dt);
  PL.lp = damp(PL.lp, strafe || act ? 0 : lp > 0 ? lp * by : lp, by < 1 ? 16 : 8, dt);
  if (GAIT.ready) {
    PL.ln = ln0;
    PL.lp = lp0;
    gaitLean(dt, ax, strafe || !!act, by);
  }
  let hw = 0;
  if (
    PL.push > 0.12 &&
    sp < 1 &&
    !PL.low &&
    !PL.item &&
    !PL.weapon &&
    wallHit(PL.x + Math.sin(PL.yaw) * 0.1, PL.z + Math.cos(PL.yaw) * 0.1, 0.3)
  ) {
    let h = b.wall && b.wall.length ? 0 : 9;
    if (b.wall)
      for (const i of b.wall)
        if (circleSolid(PL.x + Math.sin(PL.yaw) * 0.2, PL.z + Math.cos(PL.yaw) * 0.2, 0.22, i)) h = Math.max(h, SOLID.h[i] - PL.y);
    if (h > 0.85) {
      hw = 1;
      b.hwY = Math.min(1.27, h - 0.04);
    }
  }
  b.hw = damp(b.hw || 0, hw, 9, dt);
}
/* vehicles are solid up to their skin; what is lower than your feet can be walked on */
function heroVehicles(dt) {
  vehiclesNear(PL.x, PL.z, 7, v => {
    const S = v.S,
      [lx, lz] = vLoc(v, PL.x, PL.z),
      qx = clamp(lx, -S.hw, S.hw),
      qz = clamp(lz, -S.hl, S.hl);
    let nx = lx - qx,
      nz = lz - qz,
      d = hyp(nx, nz);
    if (d > 0.3 || PL.y > v.y0 + S.h - 0.2 || PL.y + 1.5 < v.y0) return;
    if (PL.y > v.y0 + 0.3) {
      /* on it, or landing on it: only what stands higher stops you */ const h =
        v.y0 +
        vehTop(
          v,
          lx + Math.sign(PL.vx * Math.cos(v.yaw) - PL.vz * Math.sin(v.yaw)) * 0.12,
          lz + Math.sign(PL.vx * Math.sin(v.yaw) + PL.vz * Math.cos(v.yaw)) * 0.12,
        );
      if (PL.y > h - 0.42) return;
      if (PL.deck && PL.deck.v === v) {
        PL.x -= PL.vx * dt;
        PL.z -= PL.vz * dt;
        PL.vx = PL.vz = 0;
        return;
      }
    }
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      dx = PL.x - v.x,
      dz = PL.z - v.z;
    let ox, oz;
    if (d < 1e-4) {
      if (S.hw - Math.abs(lx) < S.hl - Math.abs(lz)) {
        ox = (S.hw - Math.abs(lx) + 0.3) * (Math.sign(lx) || 1);
        oz = 0;
      } else {
        ox = 0;
        oz = (S.hl - Math.abs(lz) + 0.3) * (Math.sign(lz) || 1);
      }
    } else {
      const o = (0.3 - d) / d;
      ox = nx * o;
      oz = nz * o;
    }
    const X = ox * c + oz * s,
      Z = -ox * s + oz * c,
      l = hyp(X, Z) || 1;
    PL.x += X;
    PL.z += Z;
    const vn = (PL.vx * X + PL.vz * Z) / l;
    if (vn < 0) {
      PL.vx -= (vn * X) / l;
      PL.vz -= (vn * Z) / l;
      if (vn < -4.4 && !PL.act) {
        PL.stum = 0.4;
        putOv(PL.person, 'stagger', 0.5, 1, 0.6);
        struck(v, PL.x, PL.z, -X / l, -Z / l, 1.4, 'fist');
        SND.thud(0.8);
      }
    }
    /* run over */ const f = v.vx * dx + v.vz * dz,
      sp = hyp(v.vx, v.vz);
    if (sp > 4.2 && f > 0 && PL.inv <= 0) {
      hurtPlayer(sp * 2.6, v.vx, v.vz, true);
      PL.inv = 1.6;
      if (v.ai === 'lane') {
        v.v *= 0.3;
        SND.horn3D(v);
      }
    }
  });
}
/* height: kerbs, steps, parapets, bonnets, and the air above them */
function footFloor(dt, p, b, w) {
  if (p.st === 'down' || PL.sea) return;
  const g = floorAt(PL.x, PL.z, PL.y),
    on = FLOOR.v;
  if (g < -1 && PL.y < -1.2) {
    PL.sea = 0.01;
    SND.splash(1);
    burst('splash', PL.x, SEA_Y, PL.z, 26);
    PL.air = false;
    PL.jp = null;
    PL.act = null;
    return;
  }
  const J = PL.jp;
  if (J && !PL.air) {
    J.t += dt;
    if (J.t > 0.085) {
      PL.vy = tune.jump_speed;
      PL.y += 0.03;
      PL.air = true;
      J.t = 0;
      J.up = true;
      PL.topY = PL.y;
      PL.v0 = Math.max(2.2, PL.sp * 1.06 + 0.25);
      if (PL.sp > 2) {
        const k = PL.v0 / PL.sp;
        PL.vx *= k;
        PL.vz *= k;
      }
      SND.step(0.7);
    }
  }
  PL.vy -= 19 * dt;
  PL.y += PL.vy * dt;
  if (PL.y <= g) {
    const v = -PL.vy,
      was = PL.air;
    PL.y = g;
    PL.vy = 0;
    PL.air = false;
    if (was) land(PL.topY - g, v, w);
    PL.topY = g;
    keepDeck(on);
  } else if (PL.y > g + 0.25) {
    if (!PL.air) {
      PL.air = true;
      PL.topY = PL.y;
      PL.v0 = Math.max(2.2, PL.sp);
    }
    PL.topY = Math.max(PL.topY, PL.y);
    PL.deck = null;
    if (PL.vy < 2.5) airGrab(w);
  } else keepDeck(on);
  PL.yv = PL.air || PL.yv == null || Math.abs(PL.yv - PL.y) > 0.5 ? PL.y : damp(PL.yv, PL.y, 17, dt);
  p.gy = PL.air ? g : undefined;
}
function land(h, v, w) {
  const p = PL.person;
  PL.jp = null;
  if (h < 0.3) return;
  SND.step(Math.min(1.4, 0.6 + h * 0.3));
  if (h > 1.4) SND.thud(Math.min(1, h * 0.2));
  if (PL.y < 0.05) burst('drip', PL.x, PL.y + 0.04, PL.z, 6);
  if (PL.act && PL.act.air) PL.act = null;
  if (h < 2.7) {
    putOv(p, 'land', 0.2 + h * 0.06, 1, Math.min(1, 0.45 + h * 0.35));
    PL.vx *= 0.82;
    PL.vz *= 0.82;
    return;
  }
  shake(0.3 + h * 0.06);
  burst('hit', PL.x, PL.y + 0.1, PL.z, 8);
  const hurt = Math.max(0, h - 3.2) * 7.5;
  if (h > 7.2) {
    hurtPlayer(Math.min(200, 24 + (h - 7) * 16), PL.vx * 0.7, PL.vz * 0.7, true);
    return;
  }
  if (hurt > 0) {
    hurtPlayer(hurt, 0, 0, false);
    if (PL.dead) return;
  }
  if (PL.sp > 2.2 || w.l > 0.3) rollMo(PL.sp > 1 ? Math.atan2(PL.vx, PL.vz) : PL.yaw, 4.6, 0.62);
  else {
    setSt('landhard');
    PL.mo = {
      k: 'landhard',
      t: 0,
      step(dt, m) {
        PL.vx = damp(PL.vx, 0, 10, dt);
        PL.vz = damp(PL.vz, 0, 10, dt);
        if (m.t > 0.62) PL.mo = null;
      },
    };
  }
}
/* over the shoulder and up again: used to land, to dodge and to leave a moving car */
function rollMo(yaw, v, d, o = {}) {
  const b = bodyOf(PL.person);
  PL.yaw = yaw;
  PL.low = false;
  PL.act = null;
  setSt('roll');
  PL.ghost = d * 0.8;
  b.spin = 0;
  PL.mo = Object.assign(
    {
      k: 'roll',
      t: 0,
      d,
      step(dt, m) {
        const u = Math.min(1, m.t / d),
          s = v * (u < 0.75 ? 1 : lerp(1, 0.5, (u - 0.75) / 0.25));
        PL.vx = Math.sin(yaw) * s;
        PL.vz = Math.cos(yaw) * s;
        PL.x += PL.vx * dt;
        PL.z += PL.vz * dt;
        pushOut(PL, 0.28);
        heroVehicles(dt);
        b.spin = TAU * smooth(0.06, 0.8, u);
        b.tuck = -0.02;
        const g = floorAt(PL.x, PL.z, PL.y);
        if (g < -1) {
          PL.mo = null;
          b.spin = 0;
          return;
        }
        if (PL.y > g + 0.3) PL.y = Math.max(g, PL.y - 6 * dt);
        else PL.y = g;
        if (!m.n && u > 0.2) {
          m.n = 1;
          SND.thud(0.5);
          if (GU.uWet.value > 0.3) burst('drip', PL.x, PL.y + 0.05, PL.z, 7);
        }
        if (u >= 1) {
          b.spin = 0;
          b.tuck = 0;
          PL.mo = null;
        }
      },
    },
    o,
  );
}
{
  const lc = loco;
  loco = function (c) {
    if (c !== PL.person || !(PL.locoS > 0.5) || PL.on || PL.ride) return lc(c);
    const s = c.sp;
    c.sp = PL.locoS;
    try {
      return lc(c);
    } finally {
      c.sp = s;
    }
  };
}
/* setting off: the foot that stands further back is already on its way forward */
function firstStep(p) {
  if (GAIT.ready) return;
  const cl = loco(p),
    con = cl && cl.con,
    b = p.body;
  if (!con || !b) return;
  const k = b.last && b.last[PN.l + 2] < b.last[PN.r + 2] ? 0 : 1,
    C = con[k];
  for (let i = 0; i < 32; i++)
    if (C[(i + 31) & 31] && !C[i]) {
      let n = 0;
      while (n < 31 && !C[(i + n) & 31]) n++;
      p.ph = ((i + n * 0.38) / 32) % 1;
      return;
    }
}
/* ---------- what his body says while he moves ---------- */
function footState(dt, p, b, w) {
  if (p.st === 'down' || PL.mo || PL.sea) {
    syncPerson();
    return;
  }
  const act = PL.act,
    sp = PL.sp,
    armed = PL.weapon === 'bat';
  if (act) {
    act.t += dt;
    p.at = act.t;
    if (!act.done && act.t > act.hit) {
      act.done = true;
      strike(act);
    }
    if (act.step) act.step(dt, act);
    if (PL.act === act && act.t > act.dur) PL.act = null;
  }
  if (PL.act) p.st = PL.act.st || p.st;
  else {
    const foe = PL.fightT > 0;
    let s =
      p.st === 'hit' && p.at < 0.3 && !PL.block && !PL.air
        ? 'hit'
        : PL.air
          ? 'air'
          : PL.jp
            ? 'crouchjump'
            : PL.block
              ? 'guard'
              : PL.low
                ? 'sneak'
                : PL.busy > 0
                  ? 'drink'
                  : foe && sp < 0.6
                    ? armed
                      ? 'batidle'
                      : 'guard'
                    : armed && sp < 0.4
                      ? 'batidle'
                      : PL.deck && Math.abs(PL.deck.v.v) > 2.5 && sp < 0.5
                        ? 'surf'
                        : sp < 0.3 && (PL.st < 42 || (PL.pant > 0 && w.l < 0.1))
                          ? 'tired'
                          : 'idle';
    if (s === 'tired') PL.pant = PL.st < 60 ? 0.6 : Math.max(0, PL.pant - dt);
    else if (PL.st < 40) PL.pant = 3;
    if (sp > 0.4 && ['idle', 'batidle', 'tired', 'drink'].includes(s)) s = 'walk';
    if (PL.held) s = 'grip';
    if (s !== p.st) {
      if (s === 'walk') firstStep(p);
      p.st = s;
      if (s === 'air' || s === 'crouchjump') p.at = 0;
    }
  }
  PL.busy -= dt;
  p.weapon = armed ? 'bat' : null;
  /* standing about: every ten seconds or so another way of waiting */ if (p.st === 'idle' && sp < 0.15 && !HERO.phone) {
    if ((PL.idleT = (PL.idleT || 0) + dt) > 9) {
      PL.idleT = -rng() * 6;
      if (PL.var0 === undefined) PL.var0 = p.var || 0;
      p.var = Math.floor(rng() * 5);
    }
  } else if (PL.var0 !== undefined || PL.idleT) {
    if (PL.var0 !== undefined && !HERO.phone) p.var = PL.var0;
    PL.var0 = undefined;
    PL.idleT = 0;
  }
  /* what the feet are doing */ const P = POSES[p.st];
  b.fm = PL.air
    ? 0
    : P && P.feet !== undefined
      ? typeof P.feet === 'function'
        ? P.feet(p)
        : P.feet
      : sp > 0.3 && !(b.halt > 0.16)
        ? 1
        : 2;
  b.thr = PL.act || PL.block ? 0.09 : 0.12;
  if (PL.sq && !PL.air) {
    /* sideways: small steps, one foot after the other */ b.fm = 2;
    b.thr = 0.13;
  }
  /* walls close enough to touch */ let l = null;
  for (const i of fineAt(PL.x, PL.z))
    if (SOLID.h[i] > PL.y + 0.7 && (SOLID.b[i] || 0) < PL.y + 1.6 && circleSolid(PL.x, PL.z, 0.8, i)) (l = l || []).push(i);
  b.wall = l;
  syncPerson();
  if (sp > 0.6 && !PL.air) {
    PL.stepT = (PL.stepT || 0) - dt * sp;
    if (PL.stepT < 0) {
      PL.stepT = sp > 4.5 ? 1.55 : 0.85;
      if (!PL.low) SND.step(sp > 4.5 ? 0.8 : 0.45);
      if (PL.y < 0.1 && rng() < 0.5) burst('drip', PL.x, 0.05, PL.z, 3);
    }
  }
}
/* the nearest man worth facing. Somebody on the ground is left alone */
const upright = p => p.st !== 'down' && p.st !== 'floor' && !p.gone;
nearestFoe = function (r) {
  let b = r,
    f = null;
  for (const p of PEDS)
    if ((p.foe || p.cop || p.scrap) && upright(p)) {
      const d = hyp(p.x - PL.x, p.z - PL.z);
      if (d < b) {
        b = d;
        f = p;
      }
    }
  return f;
};
/* while the guard is up or fists fly: the man the camera looks at counts as nearer */
function fightFoe(r) {
  let b = 1e9,
    f = null;
  for (const p of PEDS)
    if (((p.foe && p.mad) || p.cop || p.scrap) && upright(p) && !p.friend) {
      const dx = p.x - PL.x,
        dz = p.z - PL.z,
        d = hyp(dx, dz);
      if (d > r) continue;
      const k = d + Math.abs(wrapA(Math.atan2(dx, dz) - CAM.yaw)) * 0.9;
      if (k < b) {
        b = k;
        f = p;
      }
    }
  return f;
}
/* ============================================================
   WHAT STANDS IN THE WAY: one ray at the obstacle ahead tells whether to step on it, vault it or climb it
   ============================================================ */
/* along direction (dx,dz) from the body: distance in and out, the face met, its top. Vehicles are read from their height map */
function boxRay(x, z, dx, dz, bx, bz, c, s, hw, hd) {
  const ox = x - bx,
    oz = z - bz,
    lx = ox * c - oz * s,
    lz = ox * s + oz * c,
    vx = dx * c - dz * s,
    vz = dx * s + dz * c;
  let t0 = -1e9,
    t1 = 1e9,
    ax = 0;
  for (const [p, v, h, a] of [
    [lx, vx, hw, 1],
    [lz, vz, hd, 2],
  ]) {
    if (Math.abs(v) < 1e-5) {
      if (Math.abs(p) > h) return null;
      continue;
    }
    let a0 = (-h - p) / v,
      a1 = (h - p) / v;
    if (a0 > a1) [a0, a1] = [a1, a0];
    if (a0 > t0) {
      t0 = a0;
      ax = a;
    }
    t1 = Math.min(t1, a1);
  }
  if (t0 > t1 || t1 < 0) return null;
  const nl = ax === 1 ? [-Math.sign(vx), 0] : [0, -Math.sign(vz)];
  return { t0, t1, nx: nl[0] * c + nl[1] * s, nz: -nl[0] * s + nl[1] * c, ax };
}
function probe(dx, dz, reach, y = PL.y, lo = 0.34, hi = 2.75) {
  let B = null;
  const x = PL.x,
    z = PL.z,
    seen = new Set(),
    take = q => {
      if (!B || q.t0 < B.t0 - 0.02 || (q.t0 < B.t0 + 0.25 && q.top > B.top && !(B.top - y > 1.3))) B = q;
    };
  for (const f of [0.2, 0.9, 1.7])
    for (const i of fineAt(x + dx * f, z + dz * f)) {
      if (seen.has(i)) continue;
      seen.add(i);
      const h = SOLID.h[i],
        u = SOLID.b[i] || -9;
      if (
        h < y + lo ||
        h > y + hi ||
        (u > y + 1.5 && h > y + hi) ||
        (h > y + 0.8 && Math.max(SOLID.hw[i], SOLID.hd[i]) < 0.34) /* a post box or a pole: nothing to stand on */
      )
        continue;
      const q = boxRay(x, z, dx, dz, SOLID.x[i], SOLID.z[i], SOLID.c[i], SOLID.s[i], SOLID.hw[i], SOLID.hd[i]);
      if (!q || q.t0 > reach || q.t0 < -0.35) continue;
      q.top = h;
      q.i = i;
      q.deep = q.t1 - Math.max(0, q.t0);
      q.low = u;
      take(q);
    }
  vehiclesNear(x + dx, z + dz, 6, v => {
    if (Math.abs(v.v) > 9 || v.blown) return;
    const S = v.S,
      q = boxRay(x, z, dx, dz, v.x, v.z, Math.cos(v.yaw), Math.sin(v.yaw), S.hw, S.hl);
    if (!q || q.t0 > reach || q.t0 < -0.3) return;
    let e = 0,
      m = 0;
    const n = Math.ceil((q.t1 - q.t0) / 0.12);
    for (let k = 0; k <= n; k++) {
      const t = q.t0 + ((q.t1 - q.t0) * k) / n,
        [a, b] = vLoc(v, x + dx * t, z + dz * t),
        h = v.y0 + vehTop(v, a, b);
      if (t < q.t0 + 0.5) e = Math.max(e, h);
      m = Math.max(m, h);
    }
    if (e < y + lo || e > y + hi) return;
    q.v = v;
    q.top = e;
    q.max = m;
    q.deep = q.t1 - Math.max(0, q.t0);
    take(q);
  });
  return B;
}
/* is there room for a man at this spot, standing at height y? */
const roomAt = (x, z, y, r = 0.24, skip) => {
  for (const i of fineAt(x, z)) if (i !== skip && blocksAt(i, y + 0.06) && circleSolid(x, z, r, i)) return false;
  return true;
};
function overOrUp(w, air) {
  const has = w.l > 0.1,
    a = has ? Math.atan2(w.x, w.z) : PL.yaw,
    dx = Math.sin(a),
    dz = Math.cos(a),
    sp = PL.sp,
    q = probe(dx, dz, 0.78 + sp * 0.2, PL.y);
  if (!q) return false;
  const h = q.top - PL.y;
  if (Math.abs(wrapA(Math.atan2(-q.nx, -q.nz) - a)) > 1.0) return false;
  const X = t => PL.x + dx * t,
    Z = t => PL.z + dz * t;
  /* over: low, not too deep, and somewhere to come down */ if (
    h <= 1.28 &&
    q.deep < 1.95 &&
    (q.max ?? q.top) - PL.y <= 1.32 &&
    (q.deep < 1.15 || q.v)
  ) {
    const e = q.t1 + 0.46,
      g = floorAt(X(e), Z(e), PL.y + 0.05);
    if (
      g > -1 &&
      g < q.top - 0.2 &&
      roomAt(X(e), Z(e), g, 0.22, q.i) &&
      !(
        q.v &&
        VEHS.some(
          v =>
            v !== q.v &&
            Math.abs(v.x - X(e)) < 4 &&
            Math.abs(v.z - Z(e)) < 6 &&
            (l => Math.abs(l[0]) < v.S.hw + 0.2 && Math.abs(l[1]) < v.S.hl + 0.2)(vLoc(v, X(e), Z(e))),
        )
      )
    ) {
      vault(q, a, X(e), Z(e), g, h);
      return true;
    }
  }
  if (h > 2.75) return false;
  const inn = Math.max(0, q.t0) + Math.min(0.42, Math.max(0.12, q.deep * 0.5)),
    tx = X(inn),
    tz = Z(inn);
  let ty = q.top;
  if (q.v) {
    const l = vLoc(q.v, tx, tz);
    ty = q.v.y0 + vehTop(q.v, l[0], l[1]);
    if (ty > q.top + 0.2) ty = q.top;
  }
  if (!roomAt(tx, tz, ty, 0.16, q.i)) return false;
  if (h < 0.62) hop(q, a, tx, tz, ty, h);
  else climb(q, a, tx, tz, ty, h, false);
  return true;
}
/* points that stay with a moving vehicle */
const pin = (v, x, y, z) => {
    if (!v) return [x, y, z];
    const l = vLoc(v, x, z);
    return [l[0], y - v.y0, l[1]];
  },
  unpin = (v, q) => {
    if (!v) return q;
    const p = vPt(v, q[0], q[2]);
    return [p[0], v.y0 + q[1], p[1]];
  };
const go = (m, S, E, f) => {
  const a = unpin(m.v, S),
    b = unpin(m.v, E);
  PL.x = lerp(a[0], b[0], f);
  PL.z = lerp(a[2], b[2], f);
  return [a[1], b[1]];
};
/* one hand on it and both legs over */
function vault(q, a, ex, ez, g, h) {
  const v = q.v,
    dist = hyp(ex - PL.x, ez - PL.z),
    run = PL.sp > 3,
    d = clamp(0.34 + dist * 0.15 + h * 0.1, 0.5, 0.84) * (run ? 0.86 : 1),
    vs = Math.max(PL.sp, 2.2),
    S = pin(v, PL.x, PL.y, PL.z),
    E = pin(v, ex, g, ez),
    side = (PL.vSide = -(PL.vSide || 1)),
    dx = Math.sin(a),
    dz = Math.cos(a),
    t = Math.max(0.1, q.t0 + Math.min(0.22, q.deep * 0.4)),
    hx = PL.x + dx * t + dz * 0.22 * side,
    hz = PL.z + dz * t - dx * 0.22 * side,
    top = v ? v.y0 + vehTop(v, ...vLoc(v, hx, hz)) : q.top,
    H = pin(v, hx, top + 0.03, hz),
    t0 = clamp((q.t0 - 0.1) / dist, 0, 0.5),
    t1 = clamp((q.t1 + 0.1) / dist, 0.5, 1);
  letLoose();
  PL.air = false;
  PL.vy = 0;
  PL.ghost = d;
  PL.yaw = a;
  setSt('vault');
  if (v) {
    SND.clank(0.3);
    if (v.driver && v !== PL.on) {
      SND.horn3D(v);
      v.hold_ = Math.max(v.hold_ || 0, 1.2);
    }
  }
  PL.mo = {
    k: 'vault',
    t: 0,
    v,
    side,
    h,
    d,
    rate: 1 / d,
    hand: () => unpin(v, H),
    step(dt, m) {
      const u = Math.min(1, m.t / d),
        f = u < 0.18 ? u * 0.9 : 0.162 + ((u - 0.18) / 0.82) * 0.838,
        [y0, y1] = go(m, S, E, f),
        over = Math.max(y0, y1, unpin(v, H)[1] - 0.03 - 0.5);
      const k = Math.sin(clamp(u / 0.96, 0, 1) * PI),
        base = lerp(y0, y1, smooth(0.35, 0.95, u));
      PL.y = Math.max(base + k * 0.1, lerp(base, over, smooth(t0 - 0.22, t0 + 0.06, f) * (1 - smooth(t1 - 0.06, t1 + 0.22, f))));
      PL.vx = dx * vs;
      PL.vz = dz * vs;
      if (!m.n && u > 0.16) {
        m.n = 1;
        SND.step(0.8);
        if (v) struck(v, hx, hz, 0, 0, 1.3, 'fall');
      }
      if (u >= 1) {
        PL.mo = null;
        PL.topY = PL.y;
        PL.vx = dx * vs * 0.85;
        PL.vz = dz * vs * 0.85;
        SND.step(0.9);
        putOv(PL.person, 'land', 0.26, 1, 0.7);
      }
    },
  };
}
/* a knee-high thing: one foot up, the other after it */
function hop(q, a, tx, tz, ty, h) {
  const v = q.v,
    S = pin(v, PL.x, PL.y, PL.z),
    E = pin(v, tx, ty, tz),
    d = 0.3 + h * 0.22;
  letLoose();
  PL.yaw = a;
  setSt('hop');
  PL.ghost = d;
  PL.air = false;
  PL.vy = 0;
  PL.mo = {
    k: 'hop',
    t: 0,
    v,
    d,
    rate: 1 / d,
    step(dt, m) {
      const u = Math.min(1, m.t / d),
        [y0, y1] = go(m, S, E, ease(u));
      PL.y = lerp(y0, y1, smooth(0.1, 0.72, u)) + Math.sin(u * PI) * 0.06;
      PL.vx = Math.sin(a) * 2;
      PL.vz = Math.cos(a) * 2;
      if (u >= 1) {
        PL.mo = null;
        PL.topY = PL.y;
        if (v) struck(v, PL.x, PL.z, 0, 0, 1.25, 'fall');
        SND.step(0.7);
      }
    },
  };
}
/* hands on the edge, pull, a foot up, stand. High ones start with a jump and can be left hanging */
function climb(q, a, tx, tz, ty, h, air) {
  const v = q.v,
    fy = Math.atan2(-q.nx, -q.nz),
    dx = -q.nx,
    dz = -q.nz,
    sx = Math.cos(fy),
    sz = -Math.sin(fy),
    dt0 = Math.sin(a) * dx + Math.cos(a) * dz || 1,
    face = Math.max(0, q.t0),
    fx = PL.x + Math.sin(a) * face,
    fz = PL.z + Math.cos(a) * face,
    S = pin(v, PL.x, PL.y, PL.z),
    W = pin(v, fx - dx * 0.31, PL.y, fz - dz * 0.31),
    E = pin(v, fx + dx * 0.36, ty, fz + dz * 0.36),
    hd = s => pin(v, fx + dx * 0.07 + sx * 0.21 * s, q.top + 0.015, fz + dz * 0.07 + sz * 0.21 * s),
    HL = hd(1),
    HR = hd(-1),
    high = h > 1.62,
    y0 = PL.y,
    top = q.top,
    hang = top - 2.02,
    tA = air ? 0.1 : high ? 0.3 : 0.2,
    tP = high ? 0.46 : 0.3,
    tS = 0.34,
    yf0 = v ? fy - v.yaw : 0;
  letLoose();
  PL.air = false;
  PL.vy = 0;
  PL.yaw = fy;
  PL.ghost = 9;
  setSt('scale');
  PL.low = false;
  SND.step(0.6);
  PL.mo = {
    k: 'climb',
    t: 0,
    v,
    h,
    high,
    tA,
    tP,
    tS,
    s: 0,
    u: 0,
    hl: () => unpin(v, HL),
    hr: () => unpin(v, HR),
    step(dt, m, w) {
      if (v) PL.yaw = v.yaw + yf0;
      const T = v ? v.y0 + HL[1] - 0.015 : top,
        hg = T - 2.02;
      PL.vx = PL.vz = 0;
      m.u += dt;
      const p = PL.person,
        fwd = w.x * Math.sin(PL.yaw) + w.z * Math.cos(PL.yaw);
      if (m.s === 0) {
        /* reach */ const u = Math.min(1, m.u / tA),
          [a0] = go(m, S, W, ease(u));
        PL.y = high
          ? lerp(air ? y0 : a0, Math.max(hg, air ? -1e9 : a0), u < 0.35 ? 0 : ease((u - 0.35) / 0.65))
          : lerp(a0, Math.max(a0, T - 1.45), ease(u));
        p.at = u * 0.3;
        if (u >= 1) {
          m.s = high && (air || top - y0 > 1.95) && fwd < 0.3 && !m.up ? 1 : 2;
          m.u = 0;
          m.y = PL.y;
          SND.thud(0.35);
          if (v) struck(v, fx, fz, dx, dz, 1.25, 'fall');
        }
      } else if (m.s === 1) {
        /* hanging by the hands: forward or jump pulls up, back or crouch lets go, sideways moves along */ go(m, W, W, 0);
        PL.y = damp(PL.y, hg, 14, dt);
        p.st = 'dangle';
        p.at = m.u;
        const sd = w.x * sx + w.z * sz;
        if (Math.abs(sd) > 0.4 && Math.abs(fwd) < 0.7) {
          const s = Math.sign(sd) * 0.75 * dt,
            c = unpin(v, W),
            ok = q.v || edgeAlong(q.i, c[0] + sx * (s * 14), c[2] + sz * (s * 14), dx, dz);
          if (ok)
            for (const P of [W, HL, HR, E]) {
              if (v) {
                const l = [sx * s, sz * s],
                  cc = Math.cos(v.yaw),
                  ss = Math.sin(v.yaw);
                P[0] += l[0] * cc - l[1] * ss;
                P[2] += l[0] * ss + l[1] * cc;
              } else {
                P[0] += sx * s;
                P[2] += sz * s;
              }
            }
          m.sw = (m.sw || 0) + dt * 5 * Math.sign(sd);
        }
        if (m.up || (fwd > 0.5 && m.u > 0.22)) {
          m.s = 2;
          m.u = 0;
          m.y = PL.y;
          p.st = 'scale';
        } else if (m.down || (fwd < -0.5 && m.u > 0.15)) {
          PL.mo = null;
          PL.ghost = 0.2;
          PL.air = true;
          PL.topY = PL.y;
          PL.vy = 0;
          p.st = 'air';
          p.at = 0;
        }
      } else if (m.s === 2) {
        /* pull until the hips are at the edge */ const u = Math.min(1, m.u / tP);
        go(m, W, W, 0);
        PL.y = lerp(m.y, Math.max(m.y, T - 0.9), ease(u));
        p.at = 0.3 + u * 0.35;
        if (u >= 1) {
          m.s = 3;
          m.u = 0;
          m.y = PL.y;
        }
      } else {
        const u = Math.min(1, m.u / tS),
          [, y1] = go(m, W, E, ease(u));
        PL.y = lerp(m.y, y1, ease(Math.min(1, u * 1.25)));
        p.at = 0.65 + u * 0.35;
        if (u >= 1) {
          PL.mo = null;
          PL.ghost = 0;
          PL.topY = PL.y;
          PL.air = false;
          SND.step(0.7);
          FLOOR.v = v || null;
        }
      }
    },
  };
}
const edgeAlong = (i, x, z, dx, dz) => circleSolid(x + dx * 0.4, z + dz * 0.4, 0.05, i);
/* falling past an edge with a hand free: catch it */
function airGrab(w) {
  if (PL.mo || PL.act || (PL.item && IT[PL.item].two) || PL.person.st === 'down' || PL.vy < -13) return;
  const has = w.l > 0.1;
  if (!has && !(PL.jp && PL.jp.up)) return;
  const a = has ? Math.atan2(w.x, w.z) : PL.yaw,
    dx = Math.sin(a),
    dz = Math.cos(a),
    q = probe(dx, dz, 0.52, PL.y, 1.15, 2.46);
  if (!q || Math.abs(wrapA(Math.atan2(-q.nx, -q.nz) - a)) > 0.9) return;
  const inn = Math.max(0, q.t0) + Math.min(0.42, Math.max(0.12, q.deep * 0.5));
  if (!roomAt(PL.x + dx * inn, PL.z + dz * inn, q.top, 0.16, q.i)) return;
  climb(q, a, 0, 0, q.top, q.top - PL.y, true);
}
/* Space, in this order: go on with what hangs, get out of the way, over or onto what is in front, jump */
function spaceKey() {
  const p = PL.person,
    m = PL.mo;
  if (PL.sea || PL.dead || p.st === 'down' || GAME.lock > 0) return;
  if (m) {
    if (m.k === 'climb') m.up = true;
    else if (m.space) m.space();
    return;
  }
  if (PL.held) {
    letGoOf();
    return;
  }
  const w = footWish();
  if (PL.block && !PL.air) {
    dodge(w);
    return;
  }
  if ((PL.act && PL.act.t < PL.act.dur * 0.6) || PL.air || PL.jp) return;
  const two = PL.item && IT[PL.item].two;
  if (!two && overOrUp(w)) {
    PL.st = Math.max(0, PL.st - 4);
    return;
  }
  if (PL.st < 6) return;
  PL.act = null;
  PL.low = false;
  PL.jp = { t: 0, run: PL.sp > 2.3, ph: p.ph > 0.5 };
  PL.st -= 5;
}
function crouchKey() {
  const m = PL.mo;
  if (m) {
    if (m.k === 'climb' && m.s < 2) m.down = true;
    return;
  }
  if (PL.on || PL.ride || PL.air || PL.dead || PL.sea || PL.person.st === 'down') return;
  PL.low = !PL.low;
  SND.step(0.3);
}
HOOK.key.push(c => {
  if (PL.on) return false;
  if (c === 'Space') {
    if (PL.ride) return true;
    spaceKey();
    return true;
  }
  if (c === 'ControlLeft' || c === 'KeyX') {
    crouchKey();
    return true;
  }
  return false;
});
/* the game's own key handler ignores everything while Ctrl is down, so sneaking needs its own ears. X does the same, for browsers that close the tab on Ctrl + W */
addEventListener('keydown', e => {
  if (e.repeat) {
    if (e.ctrlKey && GAME.on) e.preventDefault();
    return;
  }
  if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
    KEY.ControlLeft = true;
    if (GAME.on && !GAME.paused && !UI.mapOpen) {
      e.preventDefault();
      setDevice(false);
      onKey('ControlLeft');
    }
  } else if (e.ctrlKey && !e.metaKey && !e.altKey && GAME.on && !GAME.paused && GAMEKEYS.has(e.code)) {
    e.preventDefault();
    KEY[e.code] = true;
    onKey(e.code);
  }
});
addEventListener('keyup', e => {
  if (e.code === 'ControlLeft' || e.code === 'ControlRight') KEY.ControlLeft = false;
});
addEventListener('beforeunload', e => {
  if (GAME.on && KEY.ControlLeft) {
    e.preventDefault();
    e.returnValue = '';
  }
});
BIND.crouch = ['Ctrl  X', 10];
CTRL.foot.splice(4, 0, ['Crouch, sneak', 'crouch']);
CTRL.foot[3][0] = 'Jump, vault, climb';
{
  const pp = padPlay;
  padPlay = function () {
    if (!PL.on && PAD.hit[10]) onKey('ControlLeft');
    pp();
  };
}
/* ============================================================
   THE POSES
   ============================================================ */
const legsOff = { wl: 0, wr: 0, ry: 0 },
  FREE = { ry: 0, rx: 0, tw: 0, bd: 0.05, hk: 0.5, hp: 0, gl: 0, gr: 0, la: 0.12, ra: -0.12, rf: 0, dip: 0 };
{
  /* crouch before the jump, then arms and knees tell where in the flight he is */
  const A = mkMove(
    [[0, { dip: -0.16, bd: 0.42, L: [0.26, 0.82, -0.18], R: [-0.26, 0.82, -0.18], l: [0.11, 0.102, 0.04], r: [-0.11, 0.102, -0.03] }]],
    { base: Object.assign({}, FREE, { Lp: [0.6, -0.4, -1], Rp: [-0.6, -0.4, -1], rp: [-0.12, 0, 1], lp: [0.12, 0, 1] }) },
  );
  POSES.crouchjump = {
    feet: 2,
    bl: 0.07,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(A, 0, V);
      if (PL.sp > 1.5) V[PN.wl] = V[PN.wr] = 0;
    },
  };
  const st = mkMove(
    [
      [0, { bd: 0.02, L: [0.24, 1.5, 0.34], R: [-0.24, 1.46, 0.34], l: [0.1, 0.1, -0.06], r: [-0.1, 0.08, -0.12], lf: 0.7, rf: 0.8 }],
      [0.3, { bd: 0.16, L: [0.44, 1.46, 0.28], R: [-0.44, 1.42, 0.28], l: [0.12, 0.36, 0.16], r: [-0.12, 0.3, 0.04], lf: 0.35, rf: 0.45 }],
      [0.55, { bd: 0.22, L: [0.5, 1.36, 0.22], R: [-0.5, 1.32, 0.26], l: [0.12, 0.36, 0.24], r: [-0.12, 0.28, 0.1], lf: 0.15, rf: 0.2 }],
      [0.86, { bd: 0.12, L: [0.48, 1.22, 0.2], R: [-0.48, 1.18, 0.24], l: [0.12, 0.14, 0.14], r: [-0.12, 0.11, 0.04], lf: 0.2, rf: 0.25 }],
    ],
    { base: Object.assign({}, FREE, { Lp: [0.5, -1, -0.4], Rp: [-0.5, -1, -0.4], lp: [0.1, 0.2, 1], rp: [-0.1, 0.2, 1] }) },
  );
  const rn = mkMove(
    [
      [0, { bd: 0.1, L: [0.3, 1.14, -0.3], R: [-0.2, 1.38, 0.4], l: [0.1, 0.44, 0.3], r: [-0.09, 0.16, -0.42], lf: -0.1, rf: 1.0 }],
      [
        0.34,
        {
          bd: 0.14,
          tw: 0.16,
          L: [0.44, 1.22, -0.28],
          R: [-0.3, 1.44, 0.4],
          l: [0.1, 0.46, 0.56],
          r: [-0.1, 0.4, -0.46],
          lf: -0.2,
          rf: 0.9,
        },
      ],
      [0.62, { tw: 0.1, L: [0.5, 1.3, -0.08], R: [-0.42, 1.38, 0.3], l: [0.1, 0.24, 0.48], r: [-0.1, 0.4, -0.3], lf: -0.15, rf: 0.8 }],
      [0.86, { tw: 0, L: [0.46, 1.2, 0.1], R: [-0.44, 1.2, 0.16], l: [0.1, 0.12, 0.26], r: [-0.1, 0.3, -0.12], lf: 0, rf: 0.5 }],
    ],
    { base: Object.assign({}, FREE, { Lp: [0.5, -1, -0.5], Rp: [-0.5, -1, -0.5], lp: [0.05, 0.5, 1], rp: [-0.05, -0.2, 1] }) },
  );
  const fall = mkMove(
      [[0, { bd: 0.12, L: [0.6, 1.52, 0.12], R: [-0.58, 1.44, 0.16], l: [0.16, 0.2, 0.14], r: [-0.16, 0.16, -0.08], lf: 0.3, rf: 0.4 }]],
      { base: Object.assign({}, FREE, { Lp: [0.4, -1, -0.6], Rp: [-0.4, -1, -0.6], lp: [0.1, 0.2, 1], rp: [-0.1, 0.1, 1] }) },
    ),
    F2 = new Float32Array(PVN);
  POSES.air = {
    feet: 0,
    bl: 0.16,
    rel: 0.2,
    clip: 'jog',
    v(c, b, V) {
      const J = PL.jp,
        up = tune.jump_speed,
        t = clamp((up - PL.vy) / 19, 0, 0.92),
        run = J ? J.run : PL.sp > 2.3;
      moveAt(run ? rn : st, J ? t : Math.max(0.4, t), V);
      if (J && J.ph && run) mirrorPose(V);
      const k = smooth(0.82, 1.25, (up - PL.vy) / 19);
      if (k > 0) {
        moveAt(fall, 0, F2);
        const a = c.t * 9;
        F2[PN.L + 1] += 0.16 * Math.sin(a);
        F2[PN.L + 2] += 0.16 * Math.cos(a);
        F2[PN.R + 1] += 0.16 * Math.sin(a + 2);
        F2[PN.R + 2] += 0.16 * Math.cos(a + 2);
        F2[PN.l + 2] += 0.12 * Math.sin(a * 0.7);
        F2[PN.r + 2] -= 0.12 * Math.sin(a * 0.7);
        for (let i = 0; i < PVN; i++) V[i] = lerp(V[i], F2[i], k);
      }
    },
  };
  /* too high to shrug off: down on one hand and one knee, then up */ const H = mkMove(
    [
      [0, { dip: -0.2, bd: 0.5, L: [0.3, 0.95, 0.3], R: [-0.3, 0.9, 0.3], l: [0.15, 0.102, 0.18], r: [-0.15, 0.102, -0.12] }],
      [
        0.12,
        {
          dip: -0.5,
          bd: 0.78,
          hp: -0.5,
          L: [0.34, 0.72, 0.22],
          R: [-0.2, 0.14, 0.42],
          l: [0.17, 0.102, 0.28],
          r: [-0.15, 0.13, -0.28],
          rf: 0.9,
        },
        'h',
      ],
      [0.26, {}, 'h'],
      [
        0.62,
        {
          dip: -0.04,
          bd: 0.1,
          hp: 0,
          L: [0.24, 0.9, 0.12],
          R: [-0.24, 0.9, 0.12],
          l: [0.12, 0.102, 0.05],
          r: [-0.12, 0.102, -0.06],
          rf: 0,
        },
      ],
    ],
    { base: Object.assign({}, FREE, { Lp: [0.8, -0.4, -0.5], Rp: [-0.7, -0.2, -0.6], lp: [0.25, 0, 1], rp: [-0.2, 0, 1] }) },
  );
  POSES.landhard = {
    feet: 2,
    bl: 0.05,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(H, c.at, V);
    },
  };
  /* curled up: chin in, hands on the shins */ const R = mkMove(
    [
      [0, { dip: -0.2, bd: 0.55, L: [0.22, 0.6, 0.46], R: [-0.22, 0.6, 0.46], l: [0.12, 0.12, 0.1], r: [-0.12, 0.14, -0.12] }],
      [
        0.13,
        { dip: -0.42, bd: 1.0, hp: 0.6, hk: 0, L: [0.22, 0.3, 0.4], R: [-0.22, 0.3, 0.4], l: [0.12, 0.2, 0.22], r: [-0.12, 0.22, 0.18] },
      ],
      [0.4, { dip: -0.44, bd: 1.05, L: [0.2, 0.36, 0.38], R: [-0.2, 0.36, 0.38], l: [0.12, 0.22, 0.26], r: [-0.12, 0.22, 0.22] }],
      [
        0.52,
        {
          dip: -0.36,
          bd: 0.7,
          hp: 0.1,
          hk: 0.4,
          L: [0.3, 0.55, 0.4],
          R: [-0.3, 0.5, 0.4],
          l: [0.13, 0.11, 0.22],
          r: [-0.13, 0.13, -0.16],
          rf: 0.7,
        },
      ],
      [
        0.62,
        { dip: -0.12, bd: 0.3, L: [0.28, 0.85, 0.24], R: [-0.28, 0.85, 0.2], l: [0.12, 0.102, 0.12], r: [-0.12, 0.11, -0.14], rf: 0.3 },
      ],
    ],
    { base: Object.assign({}, FREE, { Lp: [0.8, 0, -0.4], Rp: [-0.8, 0, -0.4], lp: [0.2, 0.3, 1], rp: [-0.2, 0.3, 1] }) },
  );
  /* turning over, whatever is lowest lies on the ground: [bone, thickness] */ const LOWP = [
    [0, 0.125],
    [1, 0.12],
    [2, 0.125],
    [3, 0.125],
    [4, 0.07],
    [7, 0.075],
    [8, 0.05],
    [9, 0.04],
    [11, 0.075],
    [12, 0.05],
    [13, 0.04],
    [14, 0.11],
    [15, 0.06],
    [16, 0.09],
    [17, 0.025],
    [18, 0.11],
    [19, 0.06],
    [20, 0.09],
    [21, 0.025],
  ];
  POSES.roll = {
    feet: 0,
    bl: 0.06,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(R, (c.at * 0.62) / ((PL.mo && PL.mo.d) || 0.62), V);
    },
    post(c, b) {
      let m = 9;
      for (const [i, r] of LOWP) m = Math.min(m, WP[i * 3 + 1] - r * RS);
      qv(_va, 0, WQ, 5 * 4, 0, 0.1, 0.02);
      m = Math.min(m, WP[16] + _va[1] * RS - 0.115 * RS);
      m = c.y + 0.005 - m;
      for (let i = 0; i < NBn; i++) WP[i * 3 + 1] += m;
      RP[1] += m;
    },
  };
}
{
  /* one hand planted, legs drawn up and through to the other side */
  const M = mkMove(
    [
      [0, { dip: -0.06, bd: 0.25, L: [0.24, 1.05, 0.4], R: [-0.3, 1.0, 0.1], l: [0.11, 0.11, 0.16], r: [-0.11, 0.14, -0.2], rf: 0.5 }],
      [
        0.2,
        {
          dip: 0,
          bd: 0.42,
          rz: 0.16,
          L: [0.24, 0.8, 0.4],
          R: [-0.46, 1.18, 0.24],
          l: [0.02, 0.34, 0.02],
          r: [-0.16, 0.3, -0.3],
          lf: 0.5,
          rf: 0.8,
        },
      ],
      [
        0.46,
        {
          dip: 0.02,
          bd: 0.48,
          rz: 0.4,
          rx: 0.1,
          tw: 0.18,
          px: -0.05,
          R: [-0.62, 1.3, 0.22],
          l: [-0.22, 0.66, 0.22],
          r: [-0.34, 0.6, 0.02],
          lf: 0.2,
          rf: 0.5,
        },
      ],
      [
        0.7,
        {
          bd: 0.3,
          rz: 0.22,
          rx: 0,
          tw: 0.08,
          px: 0,
          R: [-0.56, 1.22, 0.28],
          l: [-0.06, 0.44, 0.42],
          r: [-0.24, 0.46, 0.22],
          lf: 0,
          rf: 0.3,
        },
      ],
      [
        1,
        {
          dip: -0.12,
          bd: 0.22,
          rz: 0,
          tw: 0,
          L: [0.34, 1.02, 0.14],
          R: [-0.4, 1.02, 0.22],
          l: [0.1, 0.11, 0.2],
          r: [-0.11, 0.16, -0.1],
          lf: 0,
          rf: 0.4,
        },
      ],
    ],
    { base: Object.assign({}, FREE, { hk: 0.7, Lp: [0.7, -0.2, -0.6], Rp: [-0.5, -1, -0.4], lp: [0.1, 0.5, 1], rp: [-0.1, 0.4, 1] }) },
  );
  POSES.vault = {
    feet: 0,
    bl: 0.08,
    rel: 0.14,
    clip: 'jog',
    v(c, b, V) {
      moveAt(M, c.at, V);
      if (PL.mo && PL.mo.side < 0) mirrorPose(V);
    },
    post(c, b) {
      const m = PL.mo;
      if (!m || !m.hand) return;
      const w = smooth(0.1, 0.22, c.at) * (1 - smooth(0.56, 0.72, c.at));
      if (w > 0.01) {
        const h = m.hand(),
          s = m.side;
        reach(c, s > 0 ? 'L' : 'R', h[0], h[1] + 0.07, h[2], 0.8 * s, 0.1, -0.6, w, true);
      }
    },
  };
  const U = mkMove(
    [
      [0, { bd: 0.15, L: [0.26, 0.98, 0.12], R: [-0.26, 0.98, 0.1], l: [0.11, 0.11, 0.05], r: [-0.11, 0.102, -0.05] }],
      [0.3, { dip: -0.05, bd: 0.34, L: [0.36, 1.08, 0.3], R: [-0.34, 0.98, -0.1], l: [0.11, 0.4, 0.34], r: [-0.11, 0.1, -0.16], rf: 0.5 }],
      [0.62, { dip: -0.12, bd: 0.36, L: [0.34, 1.0, 0.3], R: [-0.32, 1.0, 0.2], l: [0.11, 0.11, 0.1], r: [-0.12, 0.3, -0.04], rf: 0.5 }],
      [1, { dip: 0, bd: 0.08, L: [0.25, 0.95, 0.1], R: [-0.25, 0.95, 0.1], l: [0.11, 0.102, 0.05], r: [-0.11, 0.102, -0.04], rf: 0 }],
    ],
    { base: Object.assign({}, FREE, { Lp: [0.5, -0.6, -1], Rp: [-0.5, -0.6, -1], lp: [0.12, 0.2, 1], rp: [-0.12, 0.2, 1] }) },
  );
  POSES.hop = {
    feet: 0,
    bl: 0.08,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(U, c.at, V);
    },
  };
  /* climb: 0 reach, .3 hands on, .65 hips at the edge, 1 standing. Hands are pinned to the edge from .25 to .82 */
  const K0 = Object.assign({}, FREE, {
      hk: 0.4,
      hp: -0.35,
      gl: 0.35,
      gr: 0.35,
      Lp: [0.6, -1, -0.2],
      Rp: [-0.6, -1, -0.2],
      lp: [0.3, 0.2, 1],
      rp: [-0.3, 0.2, 1],
      L: [0.21, 1.95, 0.3],
      R: [-0.21, 1.95, 0.3],
    }),
    HI = mkMove(
      [
        [0, { dip: -0.22, bd: 0.3, L: [0.24, 1.3, 0.34], R: [-0.24, 1.28, 0.34], l: [0.12, 0.102, 0.05], r: [-0.12, 0.102, -0.06] }],
        [
          0.12,
          {
            dip: 0,
            bd: -0.04,
            L: [0.22, 1.85, 0.26],
            R: [-0.22, 1.85, 0.26],
            l: [0.11, 0.05, -0.06],
            r: [-0.11, 0.03, -0.1],
            lf: 0.8,
            rf: 0.9,
          },
        ],
        [0.3, { bd: 0.02, l: [0.12, 0.2, 0.1], r: [-0.12, 0.06, 0.02], lf: 0.4, rf: 0.5 }],
        [0.46, { bd: 0.22, pz: -0.04, l: [0.13, 0.46, 0.22], r: [-0.12, 0.24, 0.14], lf: 0, rf: 0.2 }],
        [0.65, { bd: 0.62, pz: 0.02, hp: -0.1, l: [0.12, 0.24, 0.1], r: [-0.15, 0.74, 0.2], lf: 0.7, rf: 0.1 }],
        [
          0.82,
          {
            dip: -0.36,
            bd: 0.74,
            l: [0.12, 0.26, -0.32],
            r: [-0.16, 0.16, 0.16],
            lf: 1.0,
            rf: 0,
            L: [0.26, 0.6, 0.34],
            R: [-0.28, 0.55, 0.34],
          },
        ],
        [
          1,
          {
            dip: -0.03,
            bd: 0.1,
            hp: 0,
            l: [0.12, 0.102, 0.05],
            r: [-0.12, 0.102, 0.02],
            lf: 0,
            L: [0.25, 0.95, 0.12],
            R: [-0.25, 0.95, 0.12],
            gl: 0,
            gr: 0,
          },
        ],
      ],
      { base: K0 },
    );
  const pinned = (c, w) => {
    const m = PL.mo;
    if (!m || !m.hl || w < 0.01) return;
    const a = m.hl(),
      e = m.hr();
    reach(c, 'L', a[0], a[1] + 0.02, a[2], 0.7, -0.6, -0.7, w, true);
    reach(c, 'R', e[0], e[1] + 0.02, e[2], -0.7, -0.6, -0.7, w, true);
  };
  POSES.scale = {
    feet: 0,
    bl: 0.07,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(HI, c.at, V);
    },
    post(c) {
      pinned(c, smooth(0.16, 0.28, c.at) * (1 - smooth(0.78, 0.92, c.at)));
    },
  };
  const HG = mkMove(
    [
      [
        0,
        {
          bd: -0.03,
          hp: -0.5,
          l: [0.09, 0.02, -0.05],
          r: [-0.1, 0.05, -0.02],
          lf: 0.9,
          rf: 0.8,
          L: [0.21, 1.98, 0.28],
          R: [-0.21, 1.98, 0.28],
        },
      ],
    ],
    { base: K0 },
  );
  POSES.dangle = {
    feet: 0,
    bl: 0.12,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(HG, 0, V);
      const s = Math.sin(c.t * 2.1) * 0.035,
        m = PL.mo,
        q = m && m.sw ? Math.sin(m.sw) * 0.14 : 0;
      V[PN.l] += s + q;
      V[PN.r] += s + q;
      V[PN.sb] = s + q * 0.5;
      V[PN.l + 2] += 0.04 * Math.sin(c.t * 1.7);
      V[PN.r + 2] -= 0.04 * Math.sin(c.t * 1.7 + 1);
    },
    post(c) {
      pinned(c, 1);
    },
  };
}
{
  /* sneaking: the walk itself, carried low */ const V0 = poseVec(
    Object.assign({}, GUARD, FREE, legsOff, {
      bd: 0.46,
      hk: 0.9,
      wL: 0.55,
      wR: 0.55,
      L: [0.3, 0.96, 0.3],
      R: [-0.3, 0.92, 0.22],
      Lp: [0.7, -0.7, -0.5],
      Rp: [-0.7, -0.7, -0.5],
    }),
  );
  POSES.sneak = {
    feet: c => (Math.abs(c.sp) > 0.25 ? 1 : 2),
    bl: 0.2,
    rel: 0.22,
    clip: c => (Math.abs(c.sp) > 0.2 ? loco(c) : 'idle1'),
    v(c, b, V) {
      V.set(V0);
      V[PN.L + 1] += 0.02 * Math.sin(c.t * 2);
    },
    pre(c, b, w) {
      sinkBy(c, b, 0.27 * w);
    },
  };
  /* on the roof of something that moves */ const S = mkMove(
    [
      [
        0,
        {
          dip: -0.17,
          bd: 0.26,
          L: [0.5, 1.12, 0.22],
          R: [-0.5, 1.12, 0.16],
          l: [0.24, 0.102, 0.1],
          r: [-0.24, 0.102, -0.1],
          la: 0.4,
          ra: -0.4,
        },
      ],
    ],
    { base: Object.assign({}, FREE, { Lp: [0.4, -1, -0.5], Rp: [-0.4, -1, -0.5], lp: [0.5, 0, 1], rp: [-0.5, 0, 1] }) },
  );
  POSES.surf = {
    feet: 2,
    bl: 0.25,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(S, 0, V);
      const v = PL.deck && PL.deck.v,
        t = c.t,
        k = v ? clamp((v.w || 0) * 0.5, -0.3, 0.3) : 0;
      V[PN.sb] = k + 0.05 * Math.sin(t * 2.3);
      V[PN.L + 1] += 0.1 * Math.sin(t * 2.3) - k * 0.6;
      V[PN.R + 1] -= 0.1 * Math.sin(t * 2.3) - k * 0.6;
      V[PN.bd] += 0.05 * Math.sin(t * 1.3);
    },
  };
  POSES.tired = {
    feet: 2,
    bl: 0.3,
    rel: 0.3,
    clip: 'breathe',
    v(c, b, V) {
      V.set(V0);
      for (const k of ['wL', 'wR']) V[PN[k]] = 0;
      V[PN.bd] = 0.1 + 0.06 * Math.sin(c.t * 5.2);
      V[PN.dip] = 0;
      V[PN.hk] = 0.6;
    },
  };
}
/* the chest stays with the eyes while the hips turn */
{
  const pr = procPre;
  procPre = function (c) {
    pr(c);
    if (c === PL.person && c.dyaw) twist(-c.dyaw * 0.9);
  };
}
