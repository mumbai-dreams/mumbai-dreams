/* ============================================================
   15i  RUN OVER: a body and a moving vehicle. The loose-limbed fall of 13c gets something to fall on: bonnets, windscreens and roofs
        (their real height, from vehMap), kerbs and walls. Legs are swept away by the bumper, the rest folds on to the bonnet, slides off,
        goes over the roof or is thrown aside; what happens follows from where and how fast he was hit
        runOver(p, v)   call it at the moment of contact; p.st becomes 'down' by itself
   ============================================================ */
const RAGH = 1 / 90,
  RAGN = 15,
  BLOW = { last: 0 };
/* keep one loose point out of every vehicle nearby. back = seconds until this frame's end, so the car stands where it was at that moment */
function ragCar(r, i, v, back) {
  const P = r.P,
    O = r.O,
    k = i * 3,
    S = v.S,
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    vx = v.vx || 0,
    vz = v.vz || 0,
    X = P[k] - (v.x - vx * back),
    Z = P[k + 2] - (v.z - vz * back),
    lx = X * c - Z * s,
    lz = X * s + Z * c,
    R = RR[i] * 0.8 + 0.02,
    ex = S.hw + R - Math.abs(lx),
    ez = S.hl + R - Math.abs(lz);
  if (ex <= 0 || ez <= 0) return;
  const y = P[k + 1] - v.y0,
    top = vehTop(v, lx, lz) + R,
    up = top - y;
  if (up <= 0) return;
  const sp = hyp(vx, vz);
  /* lying flat under a high vehicle: it passes over him */ if (y < 0.34 && r.t > 0.3 && ez > 0.5 && ex > 0.12 && !S.two) {
    r.under = 1;
    return;
  }
  const near = Math.min(ex, ez);
  let nx = 0,
    ny = 0,
    nz = 0,
    d;
  if ((up < near + 0.12 && y > 0.45) || up < 0.16) {
    ny = 1;
    d = Math.min(up, 0.16);
  } else if (ex < ez) {
    d = ex;
    nx = Math.sign(lx) || 1;
  } else {
    d = ez;
    nz = Math.sign(lz) || 1;
  }
  d = Math.min(d, 0.34);
  const wx = nx * c + nz * s,
    wz = -nx * s + nz * c;
  P[k] += wx * d;
  P[k + 1] += ny * d;
  P[k + 2] += wz * d;
  if (nz && y < 1.1 && r.t > 0.35 && sp > 1) {
    /* nobody is ploughed along for a street's length: he slips off to the nearer side */ if (!r.sd)
      r.sd = (P[0] - v.x) * c - (P[2] - v.z) * s < 0 ? -1 : 1;
    const q = r.sd * 0.024,
      qx = c * q,
      qz = -s * q;
    for (let j = 0; j < RAGN; j++) {
      const m = j * 3;
      P[m] += qx * 0.4;
      O[m] += qx * 0.4;
      P[m + 2] += qz * 0.4;
      O[m + 2] += qz * 0.4;
    }
    P[k] += qx;
    O[k] += qx;
    P[k + 2] += qz;
    O[k + 2] += qz;
  }
  r.touch = v;
  r.hits = (r.hits || 0) + 1;
  /* sheet metal grips a little: along the skin he picks up the car's own speed */ const h = RAGH,
    f = ny ? 0.1 : 0.22;
  let ux = (P[k] - O[k]) / h - vx,
    uy = (P[k + 1] - O[k + 1]) / h,
    uz = (P[k + 2] - O[k + 2]) / h - vz;
  const n = ux * wx + uy * ny + uz * wz;
  ux -= n * wx;
  uy -= n * ny;
  uz -= n * wz;
  O[k] += ux * f * h;
  O[k + 1] += uy * f * h * 0.5;
  O[k + 2] += uz * f * h;
  if (i < 3 && !ny && d / h - n > (r.carV || 0)) {
    r.carV = Math.min(12, d / h - n);
    r.carW = v;
  }
  /* no trampoline: the slope of the screen lifts him over the roof, not up to the first floor */ const cap = ny ? 0.8 + sp * 0.12 : 1.2;
  if (n > cap) {
    const q = (n - cap) * (ny ? 0.92 : 0.55) * h;
    O[k] += wx * q;
    O[k + 1] += ny * q;
    O[k + 2] += wz * q;
  }
  if (i < 3 && sp > 5 && !r.bang) {
    r.bang = 1;
    SND.thud(1);
    SND.punch(0.8);
    const w = [P[k], P[k + 1], P[k + 2]];
    struck(v, w[0], w[2], -wx || 0, -wz || 0, clamp(sp * 0.35, 1.3, 6), ny ? 'fall' : 'crash');
    if (typeof bloodHit === 'function' && sp > 7) bloodHit(w[0], w[1], w[2], vx / sp, vz / sp, sat((sp - 5) / 20));
  }
}
{
  const old = ragStep;
  ragStep = function (c, dt) {
    if (!c.rd) {
      ragStart(c);
      c.rd.big = !!c.ro;
      if (!c.ro) {
        /* nobody falls like a plank: the knees give way, one before the other, and the hips drop */ const O = c.rd.O,
          s = Math.sin(c.yaw) / 90,
          q = Math.cos(c.yaw) / 90,
          a = c.id & 1 ? 2.3 : 1.2,
          d = 3.5 - a;
        O[30] -= s * a;
        O[32] -= q * a;
        O[39] -= s * d;
        O[41] -= q * d;
        for (const k of [0, 27, 36]) {
          O[k + 1] += 1.5 / 90;
          O[k] += s * 0.5;
          O[k + 2] += q * 0.5;
        }
        const h = c.id & 1 ? 15 : 24;
        O[h + 1] -= 1.6 / 90;
      }
    }
    const r = c.rd;
    if (!r || !r.P || !r.O || !r.len || c.up !== undefined) return old(c, dt);
    const P = r.P,
      O = r.O;
    r.t += dt;
    const L = (r.V = r.V || []);
    L.length = 0;
    vehiclesNear(P[0], P[2], 6, v => {
      if (Math.abs(v.y0 - P[1]) < 5 && hyp(v.x - P[0], v.z - P[2]) < v.S.hl + 2.4 && v !== c.inV) L.push(v);
    });
    const alive = L.some(v => hyp(v.vx || 0, v.vz || 0) > 0.5);
    if (r.quiet > 0.5 && !alive) return;
    if (r.t > 14 && !alive) return;
    r.acc = Math.min(0.07, r.acc + dt);
    if (r.gx === undefined || hyp(P[0] - r.gx, P[2] - r.gz) > 0.35) {
      r.gx = P[0];
      r.gz = P[2];
      r.g = groundAt(P[0], P[2], P[1] + 0.3);
    }
    const G = r.g < -1 ? -99 : r.g;
    let mv = 0;
    const walls = c.ro || c === PL.person || L.length || r.t < 1.2 ? fineAt(P[0], P[2]) : null;
    while (r.acc >= RAGH) {
      r.acc -= RAGH;
      const back = r.acc;
      for (let i = 0; i < RAGN; i++) {
        const k = i * 3;
        for (let a = 0; a < 3; a++) {
          let v = clamp((P[k + a] - O[k + a]) * (r.big ? 0.9965 : 0.992), -0.36, 0.36);
          /* how high he may fly follows from the speed of the car */ if (a === 1 && c.ro && v > c.ro.up) v = c.ro.up;
          O[k + a] = P[k + a];
          P[k + a] += v - (a === 1 ? 9.8 / 8100 : 0);
        }
      }
      for (let it = 0; it < 8; it++) {
        for (let q = 0; q < RL.length; q++) {
          const a = RL[q][0] * 3,
            b = RL[q][1] * 3;
          let x = P[b] - P[a],
            y = P[b + 1] - P[a + 1],
            z = P[b + 2] - P[a + 2];
          const d = Math.sqrt(x * x + y * y + z * z) || 1e-4,
            e = ((d - r.len[q]) / d) * 0.5;
          x *= e;
          y *= e;
          z *= e;
          P[a] += x;
          P[a + 1] += y;
          P[a + 2] += z;
          P[b] -= x;
          P[b + 1] -= y;
          P[b + 2] -= z;
        }
        for (let q = 0; q < RMN.length; q++) {
          const a = RMN[q][0] * 3,
            b = RMN[q][1] * 3;
          let x = P[b] - P[a],
            y = P[b + 1] - P[a + 1],
            z = P[b + 2] - P[a + 2];
          const d = Math.sqrt(x * x + y * y + z * z) || 1e-4;
          if (d >= r.mn[q]) continue;
          const e = ((d - r.mn[q]) / d) * 0.5;
          x *= e;
          y *= e;
          z *= e;
          P[a] += x;
          P[a + 1] += y;
          P[a + 2] += z;
          P[b] -= x;
          P[b + 1] -= y;
          P[b + 2] -= z;
        }
        if (L.length && (it === 1 || it === 4 || it === 7)) for (const v of L) for (let i = 0; i < RAGN; i++) ragCar(r, i, v, back);
        for (let i = 0; i < RAGN; i++) {
          const k = i * 3,
            f = G + RR[i] * RS_(c);
          if (P[k + 1] < f) {
            const vy = (P[k + 1] - O[k + 1]) / RAGH;
            if (vy < -4.5 && i < 3 && it === 0 && r.t > 0.15 && !r.slam) {
              r.slam = 1;
              SND.thud(1);
              burst('hit', P[k], G + 0.1, P[k + 2], 6);
              if (typeof bloodHit === 'function' && (c.ro || vy < -8)) bloodHit(P[k], G + 0.02, P[k + 2], 0, 0, sat(-vy / 14));
            }
            P[k + 1] = f;
            const g = r.big ? 0.13 : 0.22;
            O[k] += (P[k] - O[k]) * g;
            O[k + 2] += (P[k + 2] - O[k + 2]) * g;
            if (O[k + 1] < f - 0.02) O[k + 1] = f - 0.004;
          }
        }
      }
      if (walls)
        for (const i of [0, 1, 2, 11, 14]) {
          const k = i * 3;
          for (const q of walls)
            if (P[k + 1] < SOLID.h[q] && P[k + 1] > (SOLID.b[q] || -9) && circleSolid(P[k], P[k + 2], 0.1, q)) {
              P[k] += _hit.x * _hit.d;
              P[k + 2] += _hit.z * _hit.d;
              const n = (P[k] - O[k]) * _hit.x + (P[k + 2] - O[k + 2]) * _hit.z;
              /* how fast he came against it, before he was put back */ r.wallV = Math.max(r.wallV || 0, (_hit.d - n) / RAGH);
              if (Math.abs(n) > 0.001) {
                O[k] += _hit.x * n * 0.8;
                O[k + 2] += _hit.z * n * 0.8;
              }
            }
        }
    }
    /* he does not ride along on the bonnet: after a moment he slides off to the nearer side */ if (
      r.touch &&
      r.hits !== r.h0 &&
      r.t > 0.9 &&
      !r.touch.S.two
    ) {
      const v = r.touch,
        cy = Math.cos(v.yaw),
        sy = Math.sin(v.yaw),
        dx = P[0] - v.x,
        dz = P[2] - v.z;
      if (Math.abs(dx * sy + dz * cy) < v.S.hl && P[1] - v.y0 > 0.5) {
        if (!r.sd) r.sd = dx * cy - dz * sy < 0 ? -1 : 1;
        const q = r.sd * Math.min(2.1, (r.t - 0.9) * 1.9) * dt,
          X = cy * q,
          Z = -sy * q;
        for (let i = 0; i < RAGN; i++) {
          const k = i * 3;
          P[k] += X;
          O[k] += X;
          P[k + 2] += Z;
          O[k + 2] += Z;
        }
      }
    }
    r.h0 = r.hits;
    for (let i = 0; i < RAGN; i++)
      mv += Math.abs(P[i * 3] - O[i * 3]) + Math.abs(P[i * 3 + 1] - O[i * 3 + 1]) + Math.abs(P[i * 3 + 2] - O[i * 3 + 2]);
    r.quiet = mv < 0.06 && r.t > 0.8 ? (r.quiet || 0) + dt : 0;
    /* hurt but awake: a hand goes to the ribs, a knee is drawn up, he groans */ if (
      c.ro &&
      c.ro.awake &&
      r.t > 1.6 &&
      c.at < (c.ko || 5)
    ) {
      if ((r.gr = (r.gr ?? 0.3) - dt) < 0) {
        r.gr = 0.7 + fxr() * 1.3;
        r.quiet = 0;
        const j = [5, 8, 10, 13, 2][Math.floor(fxr() * 5)],
          k = j * 3,
          f = 1 / 90;
        O[k] -= (P[3] - P[k]) * 2.4 * f;
        O[k + 1] -= (0.7 + fxr() * 0.9) * f;
        O[k + 2] -= (P[5] - P[k + 2]) * 2.4 * f;
        if (fxr() < 0.4) SND.shout(c);
      }
    }
    if (c === PL.person) {
      PL.x = P[0];
      PL.z = P[2];
    } else {
      c.x = P[0];
      c.z = P[2];
    }
  };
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
  p.ro = { v, t: 0, awake, sp, up: (1.3 + sp * 0.11) / 90 };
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
    const v = PL.on;
    pd(dt);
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
