/* ============================================================
   15i  TOUCHED BY A VEHICLE: every moving vehicle near you against every person, and against you, from any side and at any speed.
        Walking pace: a push, a step out of its way, a hand on the bonnet and a word to the driver. A little more: he stumbles. From about 11 km/h he goes down, faster he goes on to
        the bonnet or over it (runOver). The whole way of a step is tested, not only where things stand at its end, so nothing is ever driven through
   ============================================================ */
const TOUCH = { L: [], shove: 0, stumble: 0, fall: 0, cool: 0 },
  _tcQ = { nx: 0, nz: 0 };
/* a point in the vehicle's own frame, (lx, lz) now, (lx + dx, lz + dz) one step ago: has the box run into it? _tcQ = the side it stands on */
function sweptBox(lx, lz, dx, dz, hw, hl) {
  const x0 = lx + dx,
    z0 = lz + dz,
    a = hw - Math.abs(x0),
    b = hl - Math.abs(z0);
  _tcQ.nx = _tcQ.nz = 0;
  if (a > 0 && b > 0) {
    if (a < b) _tcQ.nx = Math.sign(x0) || 1;
    else _tcQ.nz = Math.sign(z0) || 1;
    return true;
  }
  let t0 = 0,
    t1 = 1;
  if (Math.abs(dx) < 1e-6) {
    if (a <= 0) return false;
  } else {
    const p = (x0 - hw) / dx,
      q = (x0 + hw) / dx,
      e = Math.min(p, q);
    if (e > t0) {
      t0 = e;
      _tcQ.nx = p < q ? 1 : -1;
    }
    t1 = Math.min(t1, Math.max(p, q));
  }
  if (Math.abs(dz) < 1e-6) {
    if (b <= 0) return false;
  } else {
    const p = (z0 - hl) / dz,
      q = (z0 + hl) / dz,
      e = Math.min(p, q);
    if (e > t0) {
      t0 = e;
      _tcQ.nx = 0;
      _tcQ.nz = p < q ? 1 : -1;
    }
    t1 = Math.min(t1, Math.max(p, q));
  }
  return t0 <= t1 && (_tcQ.nx || _tcQ.nz) !== 0;
}
/* first thing in a step, before anybody is moved out of the way */
function carsTouch(dt) {
  if (!HUM.ready || !(dt > 0)) return;
  TOUCH.cool -= dt;
  const P = BP.p,
    H = BP.head,
    N = BP.next,
    px = PL.x,
    pz = PL.z;
  for (let q = 0; q < VEHS.length; q++) {
    const v = VEHS[q],
      x0 = v.tx0,
      z0 = v.tz0,
      w0 = v.tw0;
    v.tx0 = v.x;
    v.tz0 = v.z;
    v.tw0 = v.yaw;
    if (x0 === undefined || v.S.craft || v.gone) continue;
    const ax = v.x - px,
      az = v.z - pz;
    if (ax * ax + az * az > 3300) continue;
    const mx = v.x - x0,
      mz = v.z - z0,
      l = hyp(mx, mz),
      w = wrapA(v.yaw - w0) / dt;
    if ((l < 0.3 * dt && Math.abs(w) < 0.3) || l > 62 * dt + 0.5) continue; /* it stands, or it was put somewhere else */
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      dx = mx * c - mz * s,
      dz = mx * s + mz * c,
      hw = v.S.hw + 0.2,
      hl = v.S.hl + 0.27,
      ex = Math.abs(hw * c) + Math.abs(hl * s) + 0.15,
      ez = Math.abs(hw * s) + Math.abs(hl * c) + 0.15,
      a0 = Math.floor((Math.min(v.x, x0) - ex) / BC),
      a1 = Math.floor((Math.max(v.x, x0) + ex) / BC),
      b0 = Math.floor((Math.min(v.z, z0) - ez) / BC),
      b1 = Math.floor((Math.max(v.z, z0) + ez) / BC);
    for (let a = a0; a <= a1; a++)
      for (let b = b0; b <= b1; b++)
        for (let j = H[bHash(a, b)]; j >= 0; j = N[j]) {
          if (BP.ci[j] !== a || BP.cj[j] !== b || j >= BP.n) continue;
          const p = P[j];
          if (p.gone || p.inV || p.st === 'down' || p.st === 'floor' || (p.hold && !p.foe) || Math.abs(p.y - v.y0) > 1.3) continue;
          const qx = p.x - v.x,
            qz = p.z - v.z,
            lx = qx * c - qz * s,
            lz = qx * s + qz * c;
          if (sweptBox(lx, lz, dx, dz, hw, hl)) touched(p, v, lx, lz, dx / dt, dz / dt, w, c, s);
        }
    if (v.ai === 'lane' && l > 2.4 * dt && dz > 0 && ((BP.t + q) & 3) === 0) inTime(v, l / dt, c, s);
    if (
      v !== PL.on &&
      !PL.on &&
      !PL.ride &&
      !PL.dead &&
      !(PL.sea > 0) &&
      !(PL.ghost > 0) &&
      !(PL.inv > 0) &&
      PL.person.st !== 'down' &&
      !PL.person.inV &&
      Math.abs(PL.y - v.y0) < 1.2 &&
      !(PL.deck && PL.deck.v === v)
    ) {
      const lx = -ax * c + az * s,
        lz = -ax * s - az * c;
      if (sweptBox(lx, lz, dx, dz, v.S.hw + 0.32, v.S.hl + 0.32)) touched(PL.person, v, lx, lz, dx / dt, dz / dt, w, c, s);
    }
  }
  /* those who have to get out of its way */ const T = TOUCH.L;
  for (let i = T.length - 1; i >= 0; i--) {
    const t = T[i],
      p = t.p,
      v = t.v,
      c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      x = p.x - v.x,
      z = p.z - v.z,
      lx = x * c - z * s,
      lz = x * s + z * c;
    t.t -= dt;
    if (t.t < 0 || v.gone || p.gone || p.st === 'down' || Math.abs(lx) > v.S.hw + 0.42 || Math.abs(lz) > v.S.hl + 1.6) {
      T.splice(i, 1);
      continue;
    }
    const k = t.s * (t.w || 1.35) * dt;
    if (p === PL.person) {
      PL.x += c * k;
      PL.z -= s * k;
    } else {
      shift(p, c * k, -s * k);
      pushOut(p, 0.24);
      if (!(p.sp > 0.3) && !p.brain) p.yaw = dampA(p.yaw, Math.atan2(-x, -z), 4, dt);
    }
  }
}
/* ordinary traffic runs nobody down: whoever stands less than a second in front of it gets out of the way in time, and the driver brakes. Accidents need a chase, a crash or you */
function inTime(v, sp, c, s) {
  const far = sp * 0.85 + 0.6,
    hw = v.S.hw + 0.3,
    mx = v.x + s * (v.S.hl + far / 2),
    mz = v.z + c * (v.S.hl + far / 2);
  nearBodies(mx, mz, far / 2 + hw, j => {
    const p = BP.p[j];
    if (!p || p.gone || p.inV || p.st === 'down' || (p.hold && !p.foe) || Math.abs(p.y - v.y0) > 1 || TOUCH.L.some(t => t.p === p)) return;
    const x = p.x - v.x,
      z = p.z - v.z,
      lx = x * c - z * s,
      lz = x * s + z * c;
    if (Math.abs(lx) > hw || lz < v.S.hl * 0.6 || lz > v.S.hl + far) return;
    /* whoever is about to be out of it by himself just walks on */ const w = (Math.sin(p.yaw) * c - Math.cos(p.yaw) * s) * (p.sp || 0),
      tm = Math.max(0.05, (lz - v.S.hl) / sp);
    if (Math.abs(lx + w * tm) > hw + 0.1) return;
    const e = Math.sign(lx + w * 0.3) || 1;
    TOUCH.L.push({ p, v, s: e, t: 1.0, w: 2.7 });
    TOUCH.dodge = (TOUCH.dodge || 0) + 1;
    v.hold_ = Math.max(v.hold_ || 0, 0.5);
    if (tm < 0.5) {
      putOv(p, 'stagger', 0.6, e, 0.6);
      faceOn(p, 'surprised', 1.2);
    }
    if (typeof SND !== 'undefined' && SND.horn3D && !(v.hornT > GAME.t)) {
      v.hornT = GAME.t + 3;
      SND.horn3D(v);
    }
  });
}
/* (ux, uz) the vehicle's speed in its own frame, w its turning. What counts is how fast its skin comes at him; who is only brushed is dragged along a little */
function touched(p, v, lx, lz, ux, uz, w, c, s) {
  const me = p === PL.person,
    nx = _tcQ.nx,
    nz = _tcQ.nz,
    sx = ux + w * lz,
    sz = uz - w * lx,
    vc = sx * nx + sz * nz,
    along = Math.abs(nx ? sz : sx),
    sp = hyp(ux, uz),
    own = v === PL.on;
  let e = Math.max(vc, Math.min(2.8, along * 0.22)) * (v.S.two ? 0.85 : v.S.h > 2.2 ? 1.1 : 1);
  if (e < 0.35 || vc < -0.2) return;
  if (v.ai === 'lane' && !me) e = Math.min(e, 2.9);
  const b = bodyOf(p),
    side = nx || Math.sign(lx) || (p.id & 1 ? 1 : -1);
  const X = c * side,
    Z = -s * side,
    fx = sx * c + sz * s,
    fz = -sx * s + sz * c;
  /* aside, and with the vehicle, in the world */ if (own && e >= 3) return; /* your own car: playerDrive does that */
  /* somebody a mission needs, or whose own brain knows nothing about falling: he staggers aside and carries on */ const kept =
    !me && (p.keep || p.friend || (p.brain && p.brain !== staggerBrain && p.brain !== limpBrain && !p.foe && !p.cop && !p.scrap));
  if (kept && e >= 1.4) {
    if (GAME.t < (b.cdv || 0)) return;
    b.cdv = GAME.t + 1;
    b.vx += fx * 0.9 + X * 3.2;
    b.vz += fz * 0.9 + Z * 3.2;
    putOv(p, 'stagger', 0.7, side, 1);
    const k = near01(p);
    if (k > 0.1) SND.thud(0.7 * k);
    if (v.ai === 'lane') {
      v.v *= 0.5;
      v.hold_ = Math.max(v.hold_ || 0, 2);
    }
    if (!TOUCH.L.some(t => t.p === p)) TOUCH.L.push({ p, v, s: side, t: 1.6 });
    TOUCH.stumble++;
    return;
  }
  if (e >= 3) {
    if (me) {
      if (GAME.god) return;
      hurtPlayer(e * 2.6, v.vx || fx, v.vz || fz, true);
      if (p.st !== 'down') return;
      PL.inv = 1.6;
      runOver(p, v);
    } else {
      if (p.foe) p.hp -= e * 6;
      else p.hp = 30;
      runOver(p, v);
      p.y = groundAt(p.x, p.z, p.y);
      if (p.foe && p.hp <= 0 && typeof onFoeDown === 'function') onFoeDown(p);
      const k = near01(p);
      if (k > 0.05) {
        SND.thud(1.2 * k);
        if (typeof SND.shout === 'function') SND.shout(p);
      }
      if (e > 5) scare(p.x, p.z, 9);
    }
    TOUCH.fall++;
    if (v.ai === 'lane') {
      v.v *= 0.35;
      v.hold_ = Math.max(v.hold_ || 0, 5 + rng() * 4);
    }
    return;
  }
  if (GAME.t < b.cd && !(e > 1.4 && !(b.cdv > GAME.t))) return;
  b.cd = GAME.t + 0.7;
  if (e >= 1.4) {
    b.cdv = GAME.t + 1.1;
    TOUCH.stumble++;
    const vx = fx * 0.85 + X * 1.3,
      vz = fz * 0.85 + Z * 1.3;
    if (me) {
      PL.vx = vx;
      PL.vz = vz;
      PL.stum = 0.55;
      putOv(p, 'stagger', 0.6, Math.sign(Math.cos(PL.yaw) * X - Math.sin(PL.yaw) * Z) || 1, 1);
      shake(0.2);
      SND.thud(0.6);
      if (!GAME.god && !PL.dead) PL.hp = Math.max(1, PL.hp - e);
    } else {
      if (SETTLED(p)) {
        putOv(p, 'nudge', 0.6, side, 1);
        return;
      }
      reel(p, vx, vz, 0.6);
      const k = near01(p);
      if (k > 0.1) SND.thud(0.6 * k);
      if (own || (!me && k > 0.3)) grumble(p, own ? 0.9 : 0.4);
    }
    if (v.ai === 'lane') {
      v.v *= 0.6;
      v.hold_ = Math.max(v.hold_ || 0, 1.6);
    }
  } else {
    TOUCH.shove++;
    if (!me && SETTLED(p)) return;
    putOv(p, 'shove', 0.8, wrapA(Math.atan2(-nx * c - nz * s, nx * s - nz * c) - p.yaw), 1);
    if (!me && own) grumble(p, 0.6);
    if (v.ai === 'lane') v.hold_ = Math.max(v.hold_ || 0, 0.7);
  }
  if (!TOUCH.L.some(t => t.p === p)) TOUCH.L.push({ p, v, s: side, t: 1.6 });
}
const near01 = p => sat(1.15 - hyp(p.x - PL.x, p.z - PL.z) / 42);
HOOK.sim.unshift(function carFirst(dt) {
  carsTouch(dt); /* p.ro */
});
