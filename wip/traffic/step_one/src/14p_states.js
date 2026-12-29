/* ============================================================
   14p  WHAT A DRIVER IS DOING: one of eight states (v.state), one table of allowed changes, and the ways out of a jam that you may watch: backing up a little,
        letting others go, going round, turning back in three moves. Nobody slips through anybody and nobody vanishes in sight.
        A view for the workshop shows state and braking distance over every vehicle: F9, or TVIEW.on = true
   ============================================================ */
/* from -> to. Whoever is parked can only drive off; only somebody who is obstructed starts a recovery; nobody parks without having stopped */
const VSTATES = {
  Parked: ['Driving', 'Waiting'],
  Driving: ['Slowing', 'Stopping', 'Waiting', 'Turning', 'Obstructed'],
  Slowing: ['Driving', 'Stopping', 'Waiting', 'Turning', 'Obstructed'],
  Stopping: ['Driving', 'Slowing', 'Waiting', 'Turning', 'Obstructed', 'Parked'],
  Waiting: ['Driving', 'Slowing', 'Stopping', 'Turning', 'Obstructed', 'Parked'],
  Turning: ['Driving', 'Slowing', 'Stopping', 'Waiting', 'Obstructed'],
  Obstructed: ['Driving', 'Slowing', 'Stopping', 'Waiting', 'Turning', 'Recovering'],
  Recovering: ['Driving', 'Slowing', 'Stopping', 'Waiting', 'Turning', 'Obstructed'],
};
const VSN = { n: {}, odd: 0, rec: { back: 0, turn: 0, asked: 0, other: 0 } };
function vState(v, to) {
  if (to === 'Obstructed' && (!(v.ob0 > 0) || Math.abs(v.x - v.obx) + Math.abs(v.z - v.obz) > 7)) {
    v.ob0 = TR.t;
    v.obx = v.x;
    v.obz = v.z;
    v.tries = 0;
  }
  const a = v.state;
  if (a === to) return;
  const L = VSTATES[a];
  if (L && !L.includes(to)) {
    /* not in the table: by way of the state in between */ const via =
      to === 'Recovering' ? 'Obstructed' : to === 'Parked' ? 'Waiting' : 'Driving';
    if (!L.includes(via)) {
      VSN.odd++;
      return;
    }
    v.state = via;
    if (!VSTATES[via].includes(to)) {
      VSN.odd++;
      return;
    }
  }
  v.state = to;
  v.stT = TR.t;
  VSN.n[to] = (VSN.n[to] || 0) + 1;
}
/* the road he needs to stop: a moment to react, then speed squared over twice what these brakes hold on this road */
const stopRoad = v => {
  const K = v.Kd || driverOf(v),
    b = K.b * TR.grip;
  return v.v * 0.35 + (v.v * v.v) / (2 * b);
};
/* A waits for B, B for C, C for A: a circle, and no queue */
function inCircle(v) {
  let q = v.lead;
  for (let i = 0; i < 9 && q && q !== 1 && q.ai === 'lane'; i++) {
    if (q === v) return true;
    if (q.v > 0.35 || q.red || q.hold_ > 0) return false;
    q = q.lead;
  }
  return false;
}
/* called after every look around */
function drvState_(v, lead, gap, gv, want, inBend) {
  if (v.man) return vState(v, 'Recovering');
  if (v.ai === 'parked') return vState(v, 'Parked');
  const sp = v.v,
    q = lead && lead.q,
    K = v.Kd;
  v.brk = stopRoad(v);
  if (sp < 0.35) {
    const held = v.hold_ > 0 || v.red || v.line || (v.stopE === v.e && v.stopAt - v.s < 3),
      L = q && q.ai === 'lane' && Math.cos(q.yaw - v.yaw) > 0.3 ? q : null,
      queue = L && gap < 7 && (L.state === 'Waiting' || L.state === 'Stopping' || L.v > 0.35) && !inCircle(v),
      walker =
        lead &&
        !q &&
        lead.w < 0.5 &&
        v.stuck <
          (lead.mv
            ? 9
            : 1.6 + v.nerve * 2); /* somebody who crosses has time; round somebody who only stands there he drives after a moment */
    if (v.back_ > TR.t && !v.red && !(v.hold_ > 0)) {
      v.why = 'asked to make room';
      return vState(v, 'Obstructed');
    }
    if (held || queue || walker) {
      v.why =
        v.hold_ > 0
          ? v.at
            ? 'bus stop'
            : v.job && v.job.k === 'drop'
              ? 'delivering'
              : 'held'
          : v.stopE === v.e && v.stopAt - v.s < 3
            ? 'at the kerb'
            : v.red
              ? 'red light'
              : v.line
                ? 'his turn'
                : queue
                  ? 'queue'
                  : walker
                    ? 'people'
                    : 'kerb';
      return vState(v, 'Waiting');
    }
    if (v.nb || (lead && gap < 4) || v.stuck > 1) {
      v.why = q ? q.type || 'vehicle' : lead ? 'obstacle' : 'no way';
      return vState(v, 'Obstructed');
    }
    v.why = '';
    return vState(v, want > 0.3 ? 'Driving' : 'Waiting');
  }
  v.why = '';
  const stop = v.dst < v.brk * 1.35 + 1 || (lead && gv < 0.6 && gap < v.brk * 1.35 + K.g0 + 1);
  vState(v, stop ? 'Stopping' : inBend ? 'Turning' : want < v.want0 * 0.8 ? 'Slowing' : 'Driving');
}

/* ---------- ways out ---------- */
/* would a corner stand on the pavement? */
function kerbPose(v, x, z, yaw, q) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    w = v.S.hw - q,
    h = v.S.hl - q;
  return (
    blockAt(x + c * w + s * h, z - s * w + c * h) >= 0 ||
    blockAt(x - c * w + s * h, z + s * w + c * h) >= 0 ||
    blockAt(x + c * w - s * h, z - s * w - c * h) >= 0 ||
    blockAt(x - c * w - s * h, z + s * w - c * h) >= 0
  );
}
const roomBehind = (v, m) => {
  const s = Math.sin(v.yaw),
    c = Math.cos(v.yaw);
  for (let d = 0.5; d <= m; d += 0.5) {
    const x = v.x - s * d,
      z = v.z - c * d;
    if (poseHit(v, x, z, v.yaw, 0.15, 1e-5) || kerbPose(v, x, z, v.yaw, 0.25)) return d - 0.5;
  }
  return m;
};
/* who stands behind him, close */
function behindHim(v) {
  const s = Math.sin(v.yaw),
    c = Math.cos(v.yaw);
  let b = 1e9,
    r = null;
  for (let i = 0; i < v.nC; i++) {
    const q = v.nL[i],
      ex = q.x - v.x,
      ez = q.z - v.z,
      f = ex * s + ez * c,
      l = Math.abs(ex * c - ez * s);
    if (f < 0 && l < v.S.hw + q.S.hw && -f < b) {
      b = -f;
      r = q;
    }
  }
  return r;
}
/* somebody has been obstructed for a while: what does he do? Called while v.state is Obstructed, a few times a second */
function freeHim(v, lead, cd) {
  const t = TR.t - v.stT,
    T = TR.t - v.ob0,
    q = lead && lead.q,
    b = v.nb || (q && lead.g < 1.6 ? q : null);
  if (cd > RAIL_FROM || (v.goal && v.goal.stay)) return;
  /* he was asked to make room, or somebody stands right in his way: back a little. Of two who block each other the one with room behind goes back first, then the one without the right of way */
  const me2 = b && b.ai === 'lane' && (b.nb === v || b.lead === v),
    own = roomBehind(v, 1.2) >= 0.9,
    his = me2 && roomBehind(b, 1.2) >= 0.9,
    first = !me2 || (own !== his ? own : v.bk >= 0 !== b.bk >= 0 ? v.bk < 0 : v.id > b.id),
    asked = v.back_ > TR.t,
    fixed = b ? b.ai !== 'lane' : !!lead && !q,
    wait = asked ? 0.2 : (fixed ? 0.7 : 1.8) + v.nerve * 1.4 + (first ? 0 : 3) + Math.min(3, v.tries) * 0.8;
  if (t < wait) return;
  /* the street is shut by something that will not move: the last in the queue turns back, the others can follow him */
  if (T > 9 + v.nerve * 6 && (fixed || v.tries > 2) && v.e.two && v.S.hl < 3 && v.cu < 0 && v.e.len - v.s > 7 && !behindHim(v)) {
    TR.shut.set(v.e.i, TR.t + 40);
    return backTurn(v);
  }
  /* round it, if that works from where he stands */ if (
    !asked &&
    lead &&
    v.cu < 0 &&
    (fixed || (q && (q.state === 'Obstructed' || q.v < 0.2))) &&
    v.tries < 6
  ) {
    const r = drvRound_(v, lead);
    if (r) {
      v.man = r;
      v.tries++;
      VSN.rec.other++;
      vState(v, 'Recovering');
      return;
    }
  }
  /* no way past: nobody else needs to come in here for a while */ if ((T > 7 && fixed) || T > 16) TR.shut.set(v.e.i, TR.t + 12);
  if (v.tries > 4 && t < 9) return;
  const m = roomBehind(v, 2.8);
  if (m >= 1) {
    v.man = { k: 'back', go: Math.min(m - 0.2, asked ? 1 + v.S.hl * 0.3 : 1.2 + v.S.hl * 0.5), side: 0, wait: 0, t: 0, sp: 0 };
    v.tries++;
    VSN.rec.back++;
    vState(v, 'Recovering');
    return;
  }
  /* no room behind: ask whoever stands there */ const p = behindHim(v);
  if (p && p.ai === 'lane' && !(p.back_ > TR.t) && t > wait + 0.6) {
    p.back_ = TR.t + 2.5;
    if (p.v < 0.4 && p.state !== 'Recovering') {
      p.red = p.line = false;
      vState(p, 'Obstructed');
      p.stT = TR.t - 0.3;
    }
    VSN.rec.asked++;
  }
}
/* can he pull out round what stands before him? The drive is tried in the head first: full lock towards a line beside the thing, then straight. Returns the manoeuvre or null */
function drvRound_(v, lead) {
  const S = v.S,
    K = v.Kd,
    R = K.L / Math.tan(K.lock * 0.92),
    bd = boundsAt(v, clamp(v.s + 4, 0, v.e.len), K.filt),
    hw = v.e.hw;
  let best = null,
    bs = 1e9;
  laneAt(v.e, v.d, clamp(v.s, 0, v.e.len), 0, _db);
  const Y = Math.atan2(_db.dx, _db.dz),
    dx = _db.dx,
    dz = _db.dz;
  for (const sd of [1, -1]) {
    const to = v.off + lead.l + sd * (lead.w + S.hw + 0.32);
    let lo = bd.lo,
      hi = bd.hi;
    if (v.e.two && sd < 0 && to < lo) {
      /* over the middle, if nobody comes */ let clear = true;
      vehiclesNear(v.x + dx * 20, v.z + dz * 20, 26, q => {
        if (q !== v && (q.x - v.x) * dx + (q.z - v.z) * dz > -2 && (q.vx || 0) * dx + (q.vz || 0) * dz < -0.5) clear = false;
      });
      if (clear) lo = -hw * 0.72 + S.hw * 0.4;
    }
    if (to < lo - 0.05 || to > hi + 0.05) continue;
    let x = v.x,
      z = v.z,
      yw = v.yaw,
      off = v.off,
      run = 0,
      ok = false;
    for (; run < 11; run += 0.35) {
      const want = Y + clamp((to - off) * 0.75, -0.72, 0.72),
        da = clamp(wrapA(want - yw), -0.35 / R, 0.35 / R);
      yw += da;
      x += Math.sin(yw) * 0.35;
      z += Math.cos(yw) * 0.35;
      off += (Math.sin(yw) * dz - Math.cos(yw) * dx) * 0.35;
      if (poseHit(v, x, z, yw, 0.1, 1e-4) || kerbPose(v, x, z, yw, 0.1)) break;
      if (Math.abs(to - off) < 0.3 && Math.abs(wrapA(Y - yw)) < 0.2) {
        ok = true;
        break;
      }
    }
    if (ok && run + Math.abs(to - v.off) * 0.5 < bs) {
      bs = run + Math.abs(to - v.off) * 0.5;
      best = { k: 'round', to, side: sd, t: 0, sp: 0, hit: 0, go: 0, wait: 0 };
    }
  }
  return best;
}
function backTurn(v) {
  v.man = { k: 'turn', y0: v.yaw, ph: 0, n: 0, sp: 0, t: 0, hit: 0 };
  v.tries = 0;
  VSN.rec.turn++;
  vState(v, 'Recovering');
}
/* one step of a manoeuvre: slow, with full lock, every step tried first */
function manStep(v, dt) {
  const M = v.man,
    S = v.S,
    K = v.Kd;
  M.t += dt;
  let gear = 0,
    st = 0,
    over = false;
  if (M.k === 'back') {
    if (M.wait > 0) {
      M.wait -= dt;
      if (M.wait <= 0) over = true;
    } else {
      gear = -1;
      st = -M.side * K.lock * 0.7;
      if (M.go <= 0) {
        M.wait = 0.5 + v.nerve * 0.8;
        gear = 0;
      }
    }
    if (M.t > 7) over = true;
  } else if (M.k === 'round') {
    laneAt(v.e, v.d, clamp(v.s, 0, v.e.len), 0, _db);
    const Y = Math.atan2(_db.dx, _db.dz),
      da = wrapA(Y + clamp((M.to - v.off) * 0.75, -0.72, 0.72) - v.yaw);
    gear = 1;
    st = clamp(da * 2.2, -K.lock, K.lock);
    if ((Math.abs(M.to - v.off) < 0.3 && Math.abs(wrapA(Y - v.yaw)) < 0.2) || M.t > 9 || v.e.len - v.s < 5) over = true;
  } else {
    const left = Math.abs(wrapA(M.y0 + PI - v.yaw));
    gear = M.ph & 1 ? -1 : 1;
    st = (M.ph & 1 ? 1 : -1) * K.lock;
    if (left < 0.32) over = true;
    else if (M.n > 9 || M.t > 40) over = true;
  }
  const want = gear * (gear < 0 ? 1.15 : 1.9);
  M.sp += clamp(want - M.sp, -3.2 * dt, 2.2 * dt);
  v.steer += clamp(st - v.steer, -1.9 * dt, 1.9 * dt);
  const mv = M.sp,
    w = (mv * Math.tan(v.steer)) / K.L,
    yw = v.yaw + w * dt,
    nx = Math.sin(yw),
    nz = Math.cos(yw),
    x = v.x + nx * mv * dt,
    z = v.z + nz * mv * dt;
  if (mv) {
    const kb = kerbPose(v, x, z, yw, 0.12) && !kerbPose(v, v.x, v.z, v.yaw, 0.12),
      q = kb ? null : poseHit(v, x, z, yw, TOUCH_ + 0.04, 1e-5);
    if (kb || q) {
      M.sp = 0;
      if (M.k === 'back') {
        M.go = 0;
      } else if (M.k === 'round') {
        if ((M.hit += dt) > 1.3 || kb) {
          over = true;
          M.fail = 1;
        }
      } else if (kb || (M.hit = (M.hit || 0) + dt) > 1.6) {
        M.ph++;
        M.n++;
        M.hit = 0;
      }
      v.vx = v.vz = 0;
    } else {
      v.x = x;
      v.z = z;
      v.yaw = yw;
      v.vx = nx * mv;
      v.vz = nz * mv;
      if (M.k === 'back') M.go += mv * dt;
      else if (M.k === 'round') M.hit = 0;
      else {
        M.hit = 0;
        const left = Math.abs(wrapA(M.y0 + PI - yw));
        /* backwards only as far as the rest can be done forwards */ if (M.ph & 1 && (M.run = (M.run || 0) - mv * dt) > 1.6 + S.hl) {
          M.ph++;
          M.n++;
          M.run = 0;
        }
      }
    }
  } else {
    v.vx = v.vz = 0;
  }
  v.v = 0;
  v.w = 0;
  v.spin += (mv / K.wr) * dt;
  v.brake = gear < 0 && mv > -0.1 ? 1 : 0;
  v.nb = null;
  v.ac = 0;
  /* where on his street is that? */ if (v.cu < 0) {
    const s0 = clamp(v.s, 0, v.e.len);
    laneAt(v.e, v.d, s0, 0, _db);
    const ex = v.x - _db.x,
      ez = v.z - _db.z;
    v.s = s0 + clamp(ex * _db.dx + ez * _db.dz, -20, 14);
    v.off = ex * _db.dz - ez * _db.dx;
  } else if (mv) {
    v.cu = Math.max(0, v.cu + (mv * dt) / v.cv.L);
    /* the metres he has done of this bend go back with him */ v.cm = v.cu * v.cv.L;
  }
  if (!over) return;
  v.man = null;
  v.v = 0;
  v.stuck = 1.2;
  v.aOff = v.off;
  if (M.k === 'back') {
    v.revT = TR.t + 5;
    v.back_ = 0;
    if (M.side) {
      v.tOff = clamp(v.off + M.side * (S.hw + 1.1), v.oMin - 3, v.oMax + 3);
      v.tT = 1.4;
    }
    v.sT = 0;
  } else if (M.k === 'round') {
    v.tOff = M.fail ? v.off : M.to;
    v.tT = 2.6;
    if (!M.fail) {
      v.v = Math.max(0, M.sp);
      v.stuck = 0;
    }
    v.sT = 0;
  } else if (Math.abs(wrapA(M.y0 + PI - v.yaw)) < 1 && v.e.two) {
    v.d = -v.d;
    v.s = v.e.len - clamp(v.s, 0, v.e.len);
    v.off = v.aOff = -v.off;
    v.k = 0;
    v.tOff = laneX(v.e, v.d, 0, v.s);
    v.cu = v.bk = -1;
    v.rt = null;
    v.pe = null;
    v.nx = nextLane(v.e, v.d);
    v.sT = 0;
  }
  vState(v, 'Driving');
}

/* ---------- the workshop view ---------- */
const TVIEW = {
  on: false,
  cv: null,
  C: {
    Parked: '#9aa0a6',
    Driving: '#5fd38a',
    Slowing: '#d8e06a',
    Stopping: '#ffb347',
    Waiting: '#6ab7ff',
    Turning: '#c79bff',
    Obstructed: '#ff6b5e',
    Recovering: '#ff5fd0',
  },
};
{
  const p0 = new V3(),
    scr = (x, y, z, w, h) => {
      p0.set(x, y, z).project(camera);
      return p0.z > 1 || p0.z < -1 ? null : [(p0.x * 0.5 + 0.5) * w, (0.5 - p0.y * 0.5) * h];
    };
  TVIEW.draw = () => {
    let c = TVIEW.cv;
    if (!TVIEW.on) {
      if (c) {
        c.remove();
        TVIEW.cv = null;
      }
      return;
    }
    const w = innerWidth,
      h = innerHeight;
    if (!c) {
      c = TVIEW.cv = document.createElement('canvas');
      c.id = 'tview';
      c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40';
      document.body.appendChild(c);
    }
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const g = c.getContext('2d');
    g.clearRect(0, 0, w, h);
    g.font = '600 12px system-ui,sans-serif';
    g.textAlign = 'center';
    const n = {};
    for (const v of VEHS) {
      if (v.S.craft || v === PL.on) continue;
      const st = v.ai === 'parked' ? 'Parked' : v.state || 'Driving',
        d = farFrom(v);
      n[st] = (n[st] || 0) + 1;
      if (d > 95 || (st === 'Parked' && d > 30)) continue;
      const col = TVIEW.C[st] || '#fff',
        y = v.y0 || 0,
        a = scr(v.x, y + v.S.h + 0.55, v.z, w, h);
      if (!a) continue;
      /* the road he needs to stop, drawn along his way */ if (v.ai === 'lane' && v.v > 0.4) {
        const P = v.P,
          L = stopRoad(v) + v.S.hl;
        let s = v.S.hl + (v.odo - v.Po),
          i = 0;
        const left = [],
          right = [];
        let run = 0;
        if (P && v.Pn > 2)
          for (; i < v.Pn - 1; i++) {
            const x0 = P[i * 2],
              z0 = P[i * 2 + 1],
              dx = P[i * 2 + 2] - x0,
              dz = P[i * 2 + 3] - z0,
              l = Math.hypot(dx, dz) || 1;
            for (let q = 0; q < l; q += 1.2) {
              const at = run + q - s;
              if (at < v.S.hl || at > L) continue;
              const X = x0 + (dx / l) * q,
                Z = z0 + (dz / l) * q,
                nx = (dz / l) * v.S.hw,
                nz = (-dx / l) * v.S.hw,
                p = scr(X + nx, y + 0.05, Z + nz, w, h),
                r = scr(X - nx, y + 0.05, Z - nz, w, h);
              if (p && r) {
                left.push(p);
                right.push(r);
              }
            }
            run += l;
          }
        if (left.length > 1) {
          g.beginPath();
          left.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
          right.reverse().forEach(p => g.lineTo(p[0], p[1]));
          g.closePath();
          g.globalAlpha = 0.38;
          g.fillStyle = col;
          g.fill();
          g.globalAlpha = 1;
        }
      }
      const t =
          st + (v.why ? ': ' + v.why : '') + (v.v > 0.4 ? '  ' + (v.v * 3.6).toFixed(0) + ' km/h' : '') + (v.job ? '  · ' + v.job.txt : ''),
        m = g.measureText(t).width;
      g.fillStyle = 'rgba(10,12,16,.72)';
      g.fillRect(a[0] - m / 2 - 5, a[1] - 12, m + 10, 16);
      g.fillStyle = col;
      g.fillText(t, a[0], a[1]);
    }
    g.textAlign = 'left';
    g.fillStyle = 'rgba(10,12,16,.72)';
    g.fillRect(12, h * 0.3, 150, 14 + 16 * 8);
    Object.keys(TVIEW.C).forEach((k, i) => {
      g.fillStyle = TVIEW.C[k];
      g.fillText(k + '  ' + (n[k] || 0), 22, h * 0.3 + 18 + i * 16);
    });
  };
  HOOK.draw.push(() => TVIEW.draw());
  HOOK.key.push(c => {
    if (c !== 'F9') return false;
    TVIEW.on = !TVIEW.on;
    return true;
  });
}
