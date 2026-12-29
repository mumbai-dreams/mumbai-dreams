/* ============================================================
   15c  IMPACTS: every knock a vehicle takes has a place, a direction and a force,
        whether it comes from a wall, another car, a bat or a brick
   ============================================================ */
/* the bodywork itself (dents, glass, loose parts, smoke) lives in 12c; this file only tells it what happened */
const dent = (v, x, y, z, nx, nz, p, src) => {
  if (typeof hurtVehicle === 'function') hurtVehicle(v, x, y, z, nx, nz, p, src);
};
const inFrame = (v, x, z) => {
  const c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    dx = x - v.x,
    dz = z - v.z;
  return [dx * c - dz * s, dx * s + dz * c];
};
const toWorld = (v, lx, lz) => {
  const c = Math.cos(v.yaw),
    s = Math.sin(v.yaw);
  return [v.x + lx * c + lz * s, v.z - lx * s + lz * c];
};
const nearestOn = (v, x, z) => {
  const [lx, lz] = inFrame(v, x, z);
  return toWorld(v, clamp(lx, -v.S.hw, v.S.hw), clamp(lz, -v.S.hl, v.S.hl));
};
/* where on the outline a push along (nx,nz) lands: the face, or the corner, that looks into it */
function bodyPoint(v, nx, nz) {
  const c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    lx = nx * c - nz * s,
    lz = nx * s + nz * c,
    S = v.S;
  let px, pz;
  if (Math.abs(lz) > 0.94) {
    pz = -Math.sign(lz) * S.hl;
    px = (rng() - 0.5) * S.hw * 1.1;
  } else if (Math.abs(lx) > 0.94) {
    px = -Math.sign(lx) * S.hw;
    pz = (rng() - 0.5) * S.hl * 1.1;
  } else {
    px = -Math.sign(lx) * S.hw * 0.86;
    pz = -Math.sign(lz) * S.hl;
  }
  return toWorld(v, px, pz);
}
function struck(v, x, z, nx, nz, p, src = 'crash') {
  if (p < 1.2) return;
  dent(v, x, v.y0 + (src === 'crash' ? 0.35 + rng() * 0.35 : 0.9), z, nx, nz, p, src);
  if (v === PL.on) return;
  v.hp = Math.max(0, v.hp - p * p * 0.07 * (v.type === 'bus' ? 0.3 : 1) * tune.crash_damage);
  if (v.hp <= 0) wreck(v);
}
{
  const hs = hitSolids;
  hitSolids = function (v) {
    const a = v.vx,
      b = v.vz,
      r = hs(v);
    if (r > 1.2) {
      const dx = v.vx - a,
        dz = v.vz - b,
        l = hyp(dx, dz) || 1,
        q = bodyPoint(v, dx / l, dz / l);
      struck(v, q[0], q[1], dx / l, dz / l, r);
    }
    return r;
  };
}
{
  const hb = hitBridge;
  hitBridge = function (v, r) {
    const a = v.vx,
      b = v.vz,
      k = hb(v, r);
    if (k > 1.2 && v.S) {
      const dx = v.vx - a,
        dz = v.vz - b,
        l = hyp(dx, dz) || 1,
        q = bodyPoint(v, dx / l, dz / l);
      struck(v, q[0], q[1], dx / l, dz / l, k);
    }
    return k;
  };
}
{
  const cr = crash;
  crash = function (a, b) {
    const r = cr(a, b);
    if (r > 1.2) {
      const nx = _hit.x,
        nz = _hit.z;
      let p = nearestOn(a, b.x, b.z);
      p = nearestOn(b, p[0], p[1]);
      const q = nearestOn(a, p[0], p[1]);
      struck(a, q[0], q[1], nx, nz, r);
      struck(b, p[0], p[1], -nx, -nz, r);
      if (b.S.two && b.driver && r > 5) throwRider(b, nx, nz, r);
      else if (b.driver && b.ai !== 'chase' && b.ai !== 'rocky' && b.ai !== 'player' && b.hp < 45) driverOut(b);
    }
    return r;
  };
}
/* the driver has had enough: out and away */
function driverOut(v, down) {
  if (!v.driver || v.ai === 'player') return null;
  const s = Math.sin(v.yaw),
    c = Math.cos(v.yaw),
    R = RNG(rng() * 1e9);
  let p = null;
  for (const o of [-1, 1]) {
    const x = v.x + o * c * (v.S.hw + 0.7),
      z = v.z - o * s * (v.S.hw + 0.7);
    if (distSolid(x, z, 0.35)) continue;
    p = newPerson(R, 0, x, groundAt(x, z, v.y0 + 0.3), z, v.yaw - (PI / 2) * o);
    p.o = v.hd && v.hd.o !== HERO ? v.hd.o : outfit(R, 'cabbie');
    p.o.shirt = v.driver;
    p.o.umb = null;
    p.mode = 'flee';
    p.fx = c * o;
    p.fz = -s * o;
    p.tm = 7;
    p.hp = 30;
    PEDS.push(p);
    if (!down) SND.shout(p);
    break;
  }
  v.driver = null;
  if (v.ai === 'lane' || v.ai === 'dyn') {
    v.ai = 'parked';
    v.left = 0;
  }
  return p;
}
function throwRider(v, nx, nz, r) {
  const p = driverOut(v, true);
  if (!p) return;
  p.st = 'down';
  p.at = 0;
  p.up = undefined;
  p.ko = 4 + rng() * 2;
  p.sp = 0;
  p.vx = -nx * r * 0.7;
  p.vz = -nz * r * 0.7;
  SND.thud(1);
}
/* the end of a vehicle */
function wreck(v) {
  if (v.wrecked) return;
  v.wrecked = true;
  v.hp = 0;
  v.lights = 0;
  v.sign = 0;
  v.fireT = 0;
  if (v.ai !== 'player') {
    driverOut(v);
    if (v.ai !== 'chase' && v.ai !== 'rocky') v.ai = 'parked';
  }
  scare(v.x, v.z, 14);
}
function blowUp(v) {
  v.blown = true;
  v.noEnter = true;
  SND.crash(1);
  SND.thud(1.4);
  shake(1.1 * sat(1 - hyp(PL.x - v.x, PL.z - v.z) / 45));
  for (let i = 0; i < 5; i++) burst('smoke', v.x + (rng() - 0.5) * 2.5, v.y0 + 0.8 + rng(), v.z + (rng() - 0.5) * 2.5, 6);
  burst('spark', v.x, v.y0 + 1, v.z, 34);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    dent(v, v.x + Math.sin(a) * v.S.hw, v.y0 + 0.9, v.z + Math.cos(a) * v.S.hl, Math.sin(a) * -1, Math.cos(a) * -1, 11, 'fall');
  }
  const near = o => hyp(o.x - v.x, o.z - v.z);
  for (const p of PEDS) {
    const d = near(p);
    if (d < 6 && p.st !== 'down' && !p.friend) hitPed(p, 70 * (1 - d / 7), (p.x - v.x) / (d || 1), (p.z - v.z) / (d || 1), 7, 'fire');
  }
  vehiclesNear(v.x, v.z, 8, q => {
    if (q === v) return;
    const d = Math.max(1, near(q)),
      nx = (q.x - v.x) / d,
      nz = (q.z - v.z) / d,
      k = nearestOn(q, v.x, v.z);
    struck(q, k[0], k[1], nx, nz, 9 * (1 - d / 10));
    if (q === PL.on) q.hp -= 18;
    q.vx = (q.vx || 0) + nx * 2;
    q.vz = (q.vz || 0) + nz * 2;
  });
  if (PL.on === v) {
    exitVehicle(true);
    hurtPlayer(60, PL.x - v.x, PL.z - v.z, true);
  } else if (!PL.on && near(PL) < 6.5) {
    const d = near(PL);
    hurtPlayer(65 * (1 - d / 8), PL.x - v.x, PL.z - v.z, true);
  }
  addHeat(0.8);
  scare(v.x, v.z, 40);
}
let wearT = 0;
function updateWear(dt) {
  /* smoke, fire and what follows, only for vehicles close enough to see */
  for (const v of VEHS) {
    /* an abandoned vehicle is towed as soon as nobody is looking, so it can't hold up the street for ever */ if (
      v.left !== undefined &&
      v !== PL.on &&
      !v.keep &&
      !v.gone
    ) {
      v.left += dt;
      const dx = v.x - camera.position.x,
        dz = v.z - camera.position.z,
        d = hyp(dx, dz);
      if (v.left > 9 && (d > 90 || (d > 22 && (dx * camF.x + dz * camF.z) / d < -0.1))) {
        v.gone = 1;
        continue;
      }
    }
    if (v.hp >= 60 && !v.dm) continue;
    const d = Math.abs(v.x - PL.x) + Math.abs(v.z - PL.z);
    if (d > 150) continue;
    if (typeof vehicleWear === 'function') vehicleWear(v, dt);
    if (v.hp <= 0 && !v.wrecked) wreck(v);
    if (v.wrecked && !v.blown) {
      v.fireT += dt;
      if (v === PL.on && v.fireT > 2.5) hurtPlayer(9 * dt, 0, 0, false);
      if (v.fireT > 8.5) blowUp(v);
    }
  }
}
{
  const pd = playerDrive;
  playerDrive = function (dt) {
    const v = PL.on;
    if (v.hp <= 0) {
      if (!v.wrecked) {
        wreck(v);
        UI.toast('She is finished. Get out before she goes up!  {enter}');
      }
      IN.thr = 0;
    }
    pd(dt);
  };
}
/* bat, rod, boot or fist against a vehicle standing in front of you */
function smashVehicle(a) {
  const fx = Math.sin(PL.yaw),
    fz = Math.cos(PL.yaw);
  let best = null,
    bd = a.rng + 0.15;
  vehiclesNear(PL.x, PL.z, 8, v => {
    if (Math.abs(v.y0 - PL.y) > 1.2) return;
    const q = nearestOn(v, PL.x, PL.z),
      dx = q[0] - PL.x,
      dz = q[1] - PL.z,
      d = hyp(dx, dz);
    if (d > bd || (d > 0.05 && (dx * fx + dz * fz) / d < 0.25)) return;
    bd = d;
    best = [v, q];
  });
  if (!best) return false;
  const [v] = best;
  /* the blow lands ahead of the shoulder, not at the nearest corner */ const q = nearestOn(v, PL.x + fx * 1.1, PL.z + fz * 1.1),
    hard = a.k === 'swing',
    p = a.power || (hard ? 5.2 : a.k === 'kick' ? 2.4 : 1.6),
    y = v.y0 + (hard ? 0.75 + rng() * 0.5 : a.k === 'kick' ? 0.5 : 1.0);
  dent(v, q[0], y, q[1], fx, fz, p, hard ? 'bat' : 'fist');
  v.hp = Math.max(0, v.hp - (hard ? 7 : a.k === 'kick' ? 3 : 1.5) * tune.damage_dealt);
  if (v.hp <= 0) wreck(v);
  (hard ? SND.crash : SND.thud)(hard ? 0.42 : 0.8);
  SND.clank(0.5);
  burst('spark', q[0], y, q[1], hard ? 7 : 2);
  shake(hard ? 0.42 : 0.2);
  GAME.hitstop = tune.hit_pause * 0.7;
  loopEv('result');
  v.smash = (v.smash || 0) + (hard ? 1 : 0.4);
  if (v.driver && v.ai !== 'player') {
    v.honk = 0;
    SND.horn3D(v);
    if (v.type === 'police') addHeat(1.2);
    else if (v.smash > 1.5 && (v.ai === 'lane' || v.ai === 'dyn')) driverOut(v);
  }
  addHeat(v.type === 'police' ? 0.8 : v.ai === 'mine' ? 0 : 0.22);
  scare(PL.x, PL.z, 9);
  return true;
}
{
  const st = strike;
  strike = function (a) {
    let any = 0;
    for (const p of PEDS)
      if (
        p.st !== 'down' &&
        !p.friend &&
        !p.hold &&
        hyp(p.x - PL.x, p.z - PL.z) < a.rng &&
        Math.abs(wrapA(Math.atan2(p.x - PL.x, p.z - PL.z) - PL.yaw)) < a.arc
      ) {
        any = 1;
        break;
      }
    if (any || !smashVehicle(a)) st(a);
  };
}
