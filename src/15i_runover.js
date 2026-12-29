/* ============================================================
   15i  RUN OVER: a body and a moving vehicle. The loose-limbed fall of 13c gets something to fall on: bonnets, windscreens and roofs
        (their real height, from vehMap), kerbs and walls. Legs are swept away by the bumper, the rest folds on to the bonnet, slides off,
        goes over the roof or is thrown aside; what happens follows from where and how fast he was hit
        runOver(p, v)   call it at the moment of contact; p.st becomes 'down' by itself
   ============================================================ */
const BLOW = { last: 0 };
/* keep the balls of point i out of a vehicle. back = seconds until this frame's end, so the car stands where it was at that moment. Its skin is the height map: bonnet, screen and roof have their real slope */
function ragCar(r, i, v, back) {
  const B = r.B;
  if (!B) return;
  const S = v.S,
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    vx = v.vx || 0,
    vz = v.vz || 0,
    w = v.w || 0,
    cx = v.x - vx * back,
    cz = v.z - vz * back,
    y0 = v.y0 || 0;
  for (const b of B.rig.by[i]) {
    ragBall(B, b);
    const R = B.sr[b],
      X = _rgP[0] - cx,
      Z = _rgP[2] - cz,
      lx = X * c - Z * s,
      lz = X * s + Z * c,
      dx = Math.abs(lx) - S.hw,
      dz = Math.abs(lz) - S.hl;
    if (dx >= R || dz >= R) continue;
    const y = _rgP[1] - y0,
      top = vehTop(v, lx, lz),
      du = y - top;
    if (du >= R) continue;
    const sp = hyp(vx, vz),
      px = Math.sign(lx) || 1,
      pz = Math.sign(lz) || 1;
    /* lying flat under a high vehicle: it passes over him */ if (y < 0.34 && r.t > 0.35 && dz < -0.5 && dx < -0.12 && !S.two) {
      r.under = 1;
      continue;
    }
    let nx = 0,
      ny = 0,
      nz = 0,
      d;
    const side = Math.max(dx, dz);
    if (side > 0 && du > 0) {
      /* round the edge of the bonnet */ const e = dx > dz ? dx : dz,
        l = Math.hypot(e, du) || 1e-4;
      if (l >= R) continue;
      if (dx > dz) nx = (px * e) / l;
      else nz = (pz * e) / l;
      ny = du / l;
      d = R - l;
    } else if (du > side - 0.03) {
      /* on the skin */ let gx = (vehTop(v, lx + 0.13, lz) - vehTop(v, lx - 0.13, lz)) / 0.26,
        gz = (vehTop(v, lx, lz + 0.13) - vehTop(v, lx, lz - 0.13)) / 0.26;
      const g = Math.hypot(gx, gz);
      if (g > 1.7) {
        gx *= 1.7 / g;
        gz *= 1.7 / g;
      }
      const l = 1 / Math.sqrt(gx * gx + gz * gz + 1);
      nx = -gx * l;
      ny = l;
      nz = -gz * l;
      d = R - du * l;
    } else if (dx > dz) {
      nx = px;
      d = R - dx;
    } else {
      nz = pz;
      d = R - dz;
    }
    if (d <= 0) continue;
    const wx = nx * c + nz * s,
      wz = -nx * s + nz * c,
      V = ragTouch(B, b, wx, ny, wz, d, r.plough > 0.2 && ny < 0.5 ? 0.03 : ny > 0.6 ? 0.22 : 0.34, vx + w * Z, 0, vz - w * X);
    r.touch = v;
    r.hits = (r.hits || 0) + 1;
    if (nz && !ny && y < 0.75 && sp > 1) r.pf = 1;
    if (i < 3 && ny < 0.5 && V > (r.carV || 0)) {
      r.carV = Math.min(12, V);
      r.carW = v;
    }
    if (i < 3 && sp > 5 && !r.bang) {
      r.bang = 1;
      const k = sat(1.15 - hyp(_rgP[0] - PL.x, _rgP[2] - PL.z) / 42);
      SND.thud(k);
      SND.punch(0.8 * k);
      struck(v, _rgP[0], _rgP[2], -wx || 0, -wz || 0, clamp(sp * 0.35, 1.3, 6), ny > 0.5 ? 'fall' : 'crash');
      if (typeof bloodHit === 'function' && sp > 7) bloodHit(_rgP[0], _rgP[1], _rgP[2], vx / sp, vz / sp, sat((sp - 5) / 20));
    }
  }
}
const RS_ = c => c.o.size || 1;
/* the moment of contact */
function runOver(p, v) {
  const sp = hyp(v.vx, v.vz),
    [lx, lz] = vLoc(v, p.x, p.z),
    me = p === PL.person,
    awake = me || rng() < (sp > 17 ? 0.35 : 0.7);
  p.st = 'down';
  p.at = 0;
  p.up = undefined;
  p.sp = 0;
  p.cross = false;
  p.rd = null;
  p.inV = null;
  if (p.body) {
    p.body.G = null;
    p.body.ov = null;
  }
  if (p.brain === staggerBrain || p.brain === getBrain) p.brain = null;
  if (p.o.umb) {
    p.o.umb = null;
    p.umbDrop = 1;
  }
  if (sp > 6.5 && typeof bloodPool === 'function') bloodPool(p, sat((sp - 3) / 16));
  faceOn(p, 'pain', 8);
  p.ro = { v, t: 0, awake, sp, up: (1.4 + sp * 0.19) / 90 };
  if (!(p.foe && p.hp <= 0)) p.ko = me ? undefined : p.foe ? p.ko : awake ? 4.5 + sat(sp / 20) * 6 + rng() * 2 : 26 + rng() * 14;
  /* he stands nearly still when it hits him; only what the bumper cannot tell is given here: which way he spins off */ const side =
      lx > 0 ? 1 : -1,
    off = Math.abs(lx) / v.S.hw,
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    front = lz * Math.sign(v.v || 1) > v.S.hl - 0.6,
    tall = vehTop(v, clamp(lx, -v.S.hw * 0.8, v.S.hw * 0.8), Math.sign(v.v || 1) * (v.S.hl - 0.5)) > 1.35,
    a = front ? sp * (tall ? 0.55 : 0.1) : sp * 0.45,
    b = front ? side * (off > 0.72 ? 2.6 : tall ? 1.4 : 0.3) : side * (1.4 + sp * 0.1);
  const vx = s * a * Math.sign(v.v || 1) + c * b,
    vz = c * a * Math.sign(v.v || 1) - s * b;
  if (me) {
    PL.vx = vx;
    PL.vz = vz;
  }
  p.vx = vx;
  p.vz = vz;
  if (!v.S.two) {
    const k = 1 - 0.035 / Math.max(0.3, v.H.mass);
    v.vx *= k;
    v.vz *= k;
  } else {
    v.rv += side * 1.5;
  }
}
/* the player's own car: playerDrive marks whom it knocked down, this turns the mark into an accident */
{
  const pd = playerDrive;
  playerDrive = function (dt) {
    const v = PL.on,
      sp = v ? hyp(v.vx, v.vz) : 0,
      S =
        sp > 1.4 && sp < 3.4
          ? PEDS.filter(p => Math.abs(p.x - v.x) + Math.abs(p.z - v.z) < 9 && p.st !== 'down').map(p => [p, p.x, p.z])
          : null;
    pd(dt);
    /* at walking pace it moved them aside by a hand's breadth a frame: 15i_touch lets them stumble instead */ if (S)
      for (const [p, x, z] of S)
        if (p.st !== 'down' && Math.abs(p.x - x) + Math.abs(p.z - z) < 0.25) {
          p.x = x;
          p.z = z;
        }
    if (!v || v !== PL.on) return;
    for (const p of PEDS)
      if (p.st === 'down' && p.at === 0 && !p.ro && !p.rd && Math.abs(p.x - v.x) + Math.abs(p.z - v.z) < 14) runOver(p, v);
  };
}
/* and when it is you who gets hit */
{
  const hv = heroVehicles;
  heroVehicles = function (dt) {
    const s = PL.person.st;
    hv(dt);
    if (s !== 'down' && PL.person.st === 'down' && !PL.person.ro) {
      let b = null,
        bd = 9;
      vehiclesNear(PL.x, PL.z, 6, v => {
        const [x, z] = vLoc(v, PL.x, PL.z),
          d = Math.max(Math.abs(x) - v.S.hw, Math.abs(z) - v.S.hl);
        if (d < bd && hyp(v.vx, v.vz) > 3) {
          bd = d;
          b = v;
        }
      });
      if (b && bd < 1) {
        const x = PL.vx,
          z = PL.vz;
        runOver(PL.person, b);
        void x;
        void z;
      }
    }
  };
}
/* afterwards: up on one knee, a hand on the side, and slowly to the pavement */
function limpBrain(p, dt) {
  p.limp -= dt;
  if (p.st === 'down') {
    pedAI(p, dt);
    return;
  }
  if (p.limp <= 0) {
    p.brain = null;
    p.st = 'walk';
    p.mode = 'walk';
    rejoinRing(p);
    return;
  }
  if (p.lx === undefined) {
    const q = nearestEdge(p.x, p.z, 30, e => e.cls < 6),
      o = q && edgeAt(q.e, q.s, {});
    let a = p.yaw;
    if (o && blockAt(p.x, p.z) < 0) {
      const l = (p.x - o.x) * o.dz - (p.z - o.z) * o.dx;
      a = Math.atan2(o.dz * (l >= 0 ? 1 : -1), -o.dx * (l >= 0 ? 1 : -1));
    }
    p.lx = a;
  }
  p.st = 'limp';
  p.sp = damp(p.sp || 0, 0.72 + 0.16 * Math.sin(p.t * 5.2), 5, dt);
  p.yaw = dampA(p.yaw, p.lx, 3, dt);
  p.x += Math.sin(p.yaw) * p.sp * dt;
  p.z += Math.cos(p.yaw) * p.sp * dt;
  if (pushOut(p, 0.26)) p.lx += 1.2 * dt * 6;
  const g = groundAt(p.x, p.z, p.y);
  if (g < -1) {
    p.lx += PI;
    p.x -= Math.sin(p.yaw) * 0.5;
    p.z -= Math.cos(p.yaw) * 0.5;
  } else p.y = damp(p.y, g, 12, dt);
  p.onWalk = p.y > 0.1;
}
HOOK.sim.push(dt => {
  for (const p of PEDS)
    if (p.ro && p.st !== 'down') {
      const awake = p.ro.awake;
      p.ro = null;
      if (!p.foe && !p.cop && !p.friend && !p.brain) {
        p.brain = limpBrain;
        p.limp = 9 + rng() * 7;
        p.lx = undefined;
        void awake;
      }
    }
  const m = PL.person;
  if (m.ro && m.st !== 'down') m.ro = null;
});
{
  const M = mkMove([[0, { bd: 0.24, sb: 0.14, tw: 0.08, dip: -0.03, L: [0.13, 1.05, 0.12], R: [-0.3, 0.92, 0.16], hp: 0.1 }]], {
    base: Object.assign({}, GETB, { wL: 1, wR: 0.5, Lp: [1, -0.4, -0.5], Rp: [-0.7, -0.6, -0.6] }),
  });
  POSES.limp = {
    feet: 1,
    bl: 0.3,
    rel: 0.4,
    clip: c => loco(c),
    v(c, b, V) {
      moveAt(M, 0, V);
      const k = Math.sin((c.ph || 0) * TAU);
      V[PN.sb] += 0.1 * k;
      V[PN.dip] -= 0.03 * Math.max(0, k);
    },
    pre(c, b) {
      sinkBy(c, b, 0.03);
    },
  };
}
