/* ============================================================
   14n  AT THE KERB: parked cars pull out when there is a gap, others back into the space they leave (a space is reserved for one car at a time and given back
        whatever happens), taxis stop for people who want one and let others out, and now and then somebody waits and flashes so that you can turn in
   ============================================================ */
const KRB = { t: 4, act: [], free: [], wait: 0, let: 0, done: { out: 0, in: 0, up: 0, down: 0, flash: 0 } },
  KCARS = new Set(['taxi', 'hatch', 'sedan', 'suv', 'auto', 'luxe']);
/* where a parking space lies on its street */
function kbSpot(p) {
  if (p.at !== undefined) return p.at;
  const q = nearestEdge(p.x, p.z, 14, e => e.cls < 5);
  if (!q) return (p.at = null);
  const e = q.e,
    o = edgeAt(e, q.s, {}),
    yaw = Math.atan2(o.dx, o.dz),
    al = Math.cos(p.yaw - yaw),
    ex = p.x - o.x,
    ez = p.z - o.z,
    off = ex * o.dz - ez * o.dx,
    d = al > 0 ? 1 : -1;
  if (Math.abs(al) < 0.95 || (!e.two && d < 0) || TR.closed.has(e.i) || CL.inn[e.i] || q.s < 9 || q.s > e.len - 9) return (p.at = null);
  return (p.at = { e, d, s: d > 0 ? q.s : e.len - q.s, off: d > 0 ? off : -off });
}
const kbBusy = v => v === PL.on || v.gone || v.keep || v.goal || v.script || v.wrecked || v.dead || v.noEnter || v.hp < 60,
  kbNear = (v, r) => hy2(v.x - PL.x, v.z - PL.z) < r;
/* would he stand inside another vehicle or on somebody's feet there? A step that leads out of a touch is free */
function kbBump(v, x, z, yaw) {
  const S = v.S,
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  let r = false;
  vehiclesNear(x, z, S.hl + 8, q => {
    if (r || q === v || q.gone) return;
    const C = Math.cos(q.yaw),
      Q = Math.sin(q.yaw),
      T = q.S;
    if (!obbObb(x, z, c, s, S.hw + 0.04, S.hl + 0.04, q.x, q.z, C, Q, T.hw, T.hl)) return;
    const d = _hit.d;
    if (obbObb(v.x, v.z, Math.cos(v.yaw), Math.sin(v.yaw), S.hw + 0.04, S.hl + 0.04, q.x, q.z, C, Q, T.hw, T.hl) && _hit.d >= d - 1e-4)
      return;
    r = true;
  });
  return r;
}
/* ---------- out: indicator, wait for the gap, go ---------- */
function kbPullOut() {
  const L = VEHS.filter(
    v => v.ai === 'parked' && v.park && KCARS.has(v.type) && !kbBusy(v) && !v.stand && !kbNear(v, 11) && kbNear(v, 130) && kbSpot(v.park),
  );
  if (!L.length) return;
  const v = L[Math.floor(rng() * L.length)],
    p = v.park,
    q = p.at;
  let t = 0,
    go = false;
  KRB.act.push({
    v,
    step(dt) {
      if (v.ai !== 'parked' || v.park !== p || kbBusy(v) || (kbNear(v, 5) && !PL.on)) {
        v.turn = 0;
        return false;
      }
      t += dt;
      if (!v.driver) {
        v.driver = TINT_D[Math.floor(rng() * TINT_D.length)];
        v.lights = 1;
        v.sign = v.type === 'taxi' ? 1 : v.sign;
      }
      v.turn = q.off > 0 ? 2 : 1;
      if (t < 1.6) return true;
      if (t > 16) {
        v.turn = 0;
        v.lights = 0;
        v.driver = null;
        return false;
      }
      let gap = true;
      vehiclesNear(v.x, v.z, 24, w => {
        if (w === v || w.ai === 'parked') return;
        const s = Math.sin(v.yaw),
          c = Math.cos(v.yaw),
          ex = w.x - v.x,
          ez = w.z - v.z,
          f = ex * s + ez * c,
          l = Math.abs(ex * c - ez * s);
        if (l < 4.4 && f < 7 && f > -(6 + Math.max(0, w.v || 0) * 2)) gap = false;
      });
      if (!gap) return true;
      v.ai = 'lane';
      v.e = q.e;
      v.d = q.d;
      v.s = q.s;
      v.k = q.off > 0 ? lanesOf(q.e, q.d) - 1 : 0;
      v.off = v.tOff = v.aOff = q.off;
      v.nx = nextLane(q.e, q.d);
      v.fac = 0.84 + rng() * 0.3;
      v.v = 0;
      v.lt = -9;
      v.y0 = v.y = 0;
      v.nerve = rng();
      v.load = rng() * 0.6;
      v.park = null;
      p.live = false;
      p.taken = 1;
      p.out = TR.t;
      p.res = 0;
      KRB.free.push(p);
      KRB.done.out++;
      return false;
    },
  });
}
/* ---------- in: stop beside the car in front of the space, back in on an S ---------- */
function kbPark() {
  for (let i = KRB.free.length - 1; i >= 0; i--) {
    const p = KRB.free[i];
    if (p.live || !p.out) KRB.free.splice(i, 1);
    else if (!kbNear(p, 270) || TR.t - p.out > 420) {
      p.taken = 0;
      p.out = p.res = 0;
      KRB.free.splice(i, 1);
    }
  }
  for (const p of KRB.free) {
    if (p.res || TR.t - p.out < 6) continue;
    const q = p.at;
    let v = null,
      b = 1e9;
    for (const w of VEHS) {
      if (w.ai !== 'lane' || w.e !== q.e || w.d !== q.d || !KCARS.has(w.type) || kbBusy(w) || w.fare || w.stopE || w.bk >= 0) continue;
      const g = q.s - w.s;
      if (g > 15 && g < 60 && g < b && w.S.hl < VEH[p.type].hl + 0.35) {
        b = g;
        v = w;
      }
    }
    if (!v) continue;
    const side = q.off > 0 ? 1 : -1,
      A = 5.4;
    p.res = v.id;
    v.stopE = q.e;
    v.stopAt = q.s + A;
    v.stopOff = q.off - side * (v.S.hw * 2 + 0.5);
    let t = 0,
      m = 0,
      u = 0,
      x0,
      B,
      y0 = 0,
      bl = 0;
    const end = ok => {
      v.stopE = null;
      v.stopAt = 0;
      if (p.res === v.id) p.res = 0;
      v.turn = 0;
      return false;
    };
    KRB.act.push({
      v,
      step(dt) {
        t += dt;
        if (kbBusy(v) || (m < 2 ? v.ai !== 'lane' : v.ai !== 'parked') || v.e !== q.e) return end();
        if (m === 0) {
          if (t > 30 || v.s > q.s + A + 4) return end();
          if (v.v < 0.15 && Math.abs(v.s - v.stopAt) < 1.4) {
            m = 1;
            t = 0;
          }
          return true;
        }
        if (m === 1) {
          let clear = t > 0.7;
          vehiclesNear(p.x, p.z, 7, w => {
            if (w === v || w.gone) return;
            const s = Math.sin(p.yaw),
              c = Math.cos(p.yaw),
              ex = w.x - p.x,
              ez = w.z - p.z;
            if (Math.abs(ex * s + ez * c) < VEH[p.type].hl + w.S.hl - 0.1 && Math.abs(ex * c - ez * s) < v.S.hw + w.S.hw + 0.2)
              clear = false;
          });
          for (const o of PEDS) if (Math.abs(o.x - p.x) < 2.6 && Math.abs(o.z - p.z) < 2.6 && !o.onWalk) clear = false;
          if (!clear) return t > 7 ? end() : true;
          const s = Math.sin(p.yaw),
            c = Math.cos(p.yaw),
            ex = v.x - p.x,
            ez = v.z - p.z;
          x0 = ex * s + ez * c;
          B = ex * c - ez * s;
          y0 = wrapA(v.yaw - p.yaw);
          m = 2;
          t = 0;
          v.ai = 'parked';
          v.vx = v.vz = v.v = 0;
          return true;
        }
        if (hy2(v.vx, v.vz) > 0.6) return end();
        /* somebody ran into him */ const T = 5.2,
          o = u;
        u = Math.min(1, t / T);
        const e = u * u * (3 - 2 * u),
          w = sat((e - 0.1) / 0.8),
          S = w * w * (3 - 2 * w),
          dS = w > 0 && w < 1 ? (6 * w * (1 - w)) / 0.8 : 0,
          a = x0 * (1 - e),
          l = B * (1 - S),
          s = Math.sin(p.yaw),
          c = Math.cos(p.yaw),
          hit = VEHS.some(k => k !== v && k !== v.park && !k.gone && k.v > 0.3 && Math.abs(k.x - v.x) < 1.6 && Math.abs(k.z - v.z) < 1.6);
        if (hit) {
          t -= dt;
          return true;
        }
        {
          const X = p.x + s * a + c * l,
            Z = p.z + c * a - s * l,
            Y = p.yaw + Math.atan2(B * dS, x0) + y0 * (1 - smooth(0, 0.16, e));
          /* somebody in the way: wait; if it lasts, leave it and drive on */ if (kbBump(v, X, Z, Y)) {
            u = o;
            t -= dt;
            v.vx = v.vz = 0;
            if ((bl += dt) < 7 || u > 0.3) return true;
            v.ai = 'lane';
            v.lt = -9;
            v.k = q.off > 0 ? lanesOf(q.e, q.d) - 1 : 0;
            return end();
          }
          bl = 0;
          v.x = X;
          v.z = Z;
          v.yaw = Y;
        }
        v.steer = clamp((0.5 - w) * 2 * -Math.sign(B) * (w > 0 && w < 1 ? 1 : 0), -1, 1) * 0.5;
        v.spin -= (Math.abs(e - o * o * (3 - 2 * o)) * x0) / (v.S.wr || 0.3);
        v.brake = u > 0.9 ? 1 : 0;
        v.turn = side > 0 ? 1 : 2;
        if (u < 1) return true;
        v.yaw = p.yaw;
        v.steer = 0;
        v.brake = 0;
        v.turn = 0;
        v.lights = 0;
        v.driver = null;
        v.sign = 0;
        v.park = p;
        p.live = true;
        p.taken = 0;
        p.out = 0;
        KRB.done.in++;
        return end();
      },
    });
    return;
  }
}
/* ---------- taxis and their fares ---------- */
const kbLone = p =>
  p.mode === 'walk' && !p.brain && !p.grp && !p.lead && !p.w && !p.cop && !p.keep && !p.cine && p.onWalk && p.st === 'walk' && !p.gone;
const kbFree = v =>
  v.ai === 'lane' &&
  (v.type === 'taxi' || v.type === 'auto') &&
  !kbBusy(v) &&
  !v.stopE &&
  v.bk < 0 &&
  v.cu < 0 &&
  v.e.cls < 5 &&
  !CL.inn[v.e.i] &&
  v.v > 2 &&
  kbNear(v, 120) &&
  v.e.len - v.s > 52;
function kbAt(v, g) {
  const s = v.s + g,
    w = widthAt(v.e, v.d, s),
    o = laneAt(v.e, v.d, s, w.l, {});
  o.s = s;
  o.off = w.l - v.S.hw - 0.12;
  o.lx = o.dz;
  o.lz = -o.dx;
  const x = o.x + o.lx * 0.9,
    z = o.z + o.lz * 0.9,
    b = blockAt(x, z);
  return b < 0 || b >= medOff || distSolid(x, z, 0.3) ? null : o;
}
function kbHail() {
  if (typeof around !== 'function') return;
  for (const v of VEHS) {
    if (!kbFree(v) || v.fare || rng() < 0.5) continue;
    const o = kbAt(v, 24 + rng() * 10);
    if (!o) continue;
    let p = null,
      b = 1e9;
    around(o.x, o.z, 8, (q, dx, dz, d) => {
      if (kbLone(q) && d < b) {
        b = d;
        p = q;
      }
    });
    if (!p) continue;
    const ex = p.x - o.x,
      ez = p.z - o.z,
      ds = ex * o.dx + ez * o.dz;
    if (ex * o.lx + ez * o.lz < 0.1) continue;
    v.stopE = v.e;
    v.stopAt = o.s + ds + 0.5;
    v.stopOff = o.off;
    let t = 0,
      m = 0;
    const yaw = Math.atan2(-o.lx, -o.lz),
      back = () => {
        if (p.brain === br) {
          p.brain = null;
          p.mode = 'walk';
          p.st = 'walk';
          p.onWalk = true;
          p.w = null;
          p.tk = undefined;
          p.fled = 1;
        }
      };
    const near_ = () => typeof npcGet === 'function' && !!p.o && farFrom(v) < 42;
    const br = (p.brain = (q, dt) => {
      if (m < 1) {
        q.st = 'idle';
        q.sp = 0;
        q.yaw = dampA(q.yaw, yaw, 6, dt);
        return;
      }
      const s = Math.sin(v.yaw),
        c = Math.cos(v.yaw),
        th = !!v.S.three,
        u = v.S.hw + (th ? 0.34 : 0.4),
        w = near_() ? seatPt(v, 'rl').z + (th ? 0.48 : -0.18) : -0.5,
        tx = v.x + c * u + s * w,
        tz = v.z - s * u + c * w,
        dx = tx - q.x,
        dz = tz - q.z,
        l = hy2(dx, dz);
      if (l < 0.24) {
        if (near_()) {
          m = 3;
          npcGet(q, v, 'rl', 1, 1, {
            done: a => {
              a.gone = 1;
              a.keep = false;
              m = 2;
            },
          });
          if (q.body && q.body.G) q.body.G.brain0 = null;
        } else {
          q.gone = 1;
          m = 2;
        }
        return;
      }
      q.st = 'walk';
      q.sp = 1.5;
      q.yaw = dampA(q.yaw, Math.atan2(dx, dz), 9, dt);
      const k = Math.min(l, 1.5 * dt) / l;
      q.x += dx * k;
      q.z += dz * k;
      q.y = damp(q.y, groundAt(q.x, q.z, q.y + 0.3), 12, dt);
    });
    KRB.act.push({
      v,
      step(dt) {
        t += dt;
        const stop = () => {
          v.stopE = null;
          v.stopAt = 0;
          back();
          return false;
        };
        if (m === 2) {
          v.fare = 1;
          v.sign = 0.12;
          v.hold_ = 1.8;
          v.stopE = null;
          v.stopAt = 0;
          KRB.done.up++;
          return false;
        }
        if (m === 3) {
          v.hold_ = Math.max(v.hold_, 1);
          if (t < 48 && v.ai === 'lane' && !p.gone) return true;
          return stop();
        }
        if (kbBusy(v) || v.ai !== 'lane' || v.e !== v.stopE || p.gone || p.brain !== br || t > 40) return stop();
        if (m === 0 && v.v < 0.2 && Math.abs(v.stopAt - v.s) < 1.6) {
          m = 1;
          v.hold_ = 9;
        }
        if (m === 1) {
          v.hold_ = Math.max(v.hold_, 1);
          if (hy2(p.x - v.x, p.z - v.z) > 14) return stop();
        }
        return true;
      },
    });
    return;
  }
}
function kbSetDown() {
  for (const v of VEHS) {
    if (!kbFree(v) || !(v.fare || v.sign < 0.5) || rng() < 0.5) continue;
    const o = kbAt(v, 26 + rng() * 12);
    if (!o) continue;
    v.stopE = v.e;
    v.stopAt = o.s;
    v.stopOff = o.off;
    let t = 0,
      m = 0;
    KRB.act.push({
      v,
      step(dt) {
        t += dt;
        const stop = () => {
          v.stopE = null;
          v.stopAt = 0;
          return false;
        };
        if (kbBusy(v) || v.ai !== 'lane' || v.e !== v.stopE || t > 40) return stop();
        if (m === 0) {
          if (v.v < 0.2 && Math.abs(v.stopAt - v.s) < 1.6) {
            m = 1;
            t = 0;
            v.hold_ = 5.2;
          }
          return true;
        }
        if (t < 1.2) return true;
        if (typeof npcGet === 'function' && typeof addPed === 'function' && farFrom(v) < 42) {
          const R = RNG(Math.floor(rng() * 1e9)),
            c = Math.cos(v.yaw),
            s = Math.sin(v.yaw),
            p = newPerson(R, 0, v.x + c * (v.S.hw + 0.5), v.y0, v.z - s * (v.S.hw + 0.5), v.yaw + PI / 2);
          p.mode = 'walk';
          p.st = 'walk';
          p.b = -1;
          p.w = null;
          p.tk = undefined;
          p.hp = p.hp || 30;
          addPed(p);
          npcGet(p, v, 'rl', 1, -1);
          v.hold_ = Math.max(v.hold_, 3);
          KRB.done.down++;
          v.fare = 0;
          v.sign = 1;
          return stop();
        }
        const s = Math.sin(v.yaw),
          c = Math.cos(v.yaw);
        let x = 0,
          z = 0,
          ok = false;
        for (let q = 0.5; q < 1.9 && !ok; q += 0.2) {
          x = v.x + c * (v.S.hw + q) - s * 0.5;
          z = v.z - s * (v.S.hw + q) - c * 0.5;
          const b = blockAt(x, z);
          ok = b >= 0 && b < medOff && !distSolid(x, z, 0.28);
        }
        if (ok) {
          const R = RNG(Math.floor(rng() * 1e9)),
            p = newPerson(R, 0, x, CURB, z, Math.atan2(c, -s));
          p.b = blockAt(x, z);
          p.onWalk = true;
          p.hp = p.hp || 30;
          if (typeof addPed === 'function') addPed(p);
          else PEDS.push(p);
          if (typeof leave === 'function') leave(p);
          else p.gone = 1;
          KRB.done.down++;
        }
        v.fare = 0;
        v.sign = 1;
        return stop();
      },
    });
    return;
  }
}
/* ---------- you stand at the mouth of a side street and nobody lets you in? Somebody does ---------- */
function kbCourtesy(dt) {
  const c = PL.on;
  KRB.let -= dt;
  if (!c || c.ai !== 'player' || Math.abs(c.v) > 0.7) {
    KRB.wait = 0;
    return;
  }
  KRB.wait += dt;
  if (KRB.wait < 2.6 || KRB.let > 0) return;
  const s = Math.sin(c.yaw),
    k = Math.cos(c.yaw),
    nx = c.x + s * (c.S.hl + 2.4),
    nz = c.z + k * (c.S.hl + 2.4);
  let q = null,
    b = 1e9;
  vehiclesNear(nx, nz, 26, v => {
    if (v.ai !== 'lane' || v.v < 2 || v.nerve > 0.72 || kbBusy(v)) return;
    const S = Math.sin(v.yaw),
      C = Math.cos(v.yaw),
      ex = nx - v.x,
      ez = nz - v.z,
      f = ex * S + ez * C,
      l = ex * C - ez * S;
    if (Math.abs(S * k - C * s) < 0.4 || f < 8 || f > 25 || Math.abs(l) > 2.6 || f < (v.v * v.v) / 6) return;
    if (f < b) {
      b = f;
      q = v;
    }
  });
  if (q) {
    q.hold_ = 3.2;
    q.flash = 1.05;
    KRB.let = 11;
    KRB.wait = 1;
    KRB.done.flash++;
  }
}
function kbTick(dt) {
  kbCourtesy(dt);
  const A = KRB.act;
  for (let i = A.length - 1; i >= 0; i--) {
    if (!A[i].step(dt)) {
      A[i] = A[A.length - 1];
      A.pop();
    }
  }
  if ((KRB.t -= dt) > 0) return;
  KRB.t = 1.8 + rng() * 2;
  if (A.length > 6 || (sigBlink() && rng() < 0.8)) return;
  const r = rng();
  r < 0.32 ? kbPullOut() : r < 0.62 ? kbPark() : r < 0.84 ? kbHail() : kbSetDown();
}
HOOK.sim.push(kbTick);
