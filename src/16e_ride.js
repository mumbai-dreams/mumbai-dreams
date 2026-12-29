/* ============================================================
   16e  ON FOOT IN THE CUTTINGS, AND THE RIDE. Sorted after 15e, which replaces the walking code wrapped here
   ============================================================ */
/* ---------- the walking code is shown a cutting RUP metres higher, so that it does not take it for the sea (see 14k) ---------- */
{
  const pf = playerFoot,
    up = k => {
      PL.y += k;
      if (PL.topY !== undefined) PL.topY += k;
      if (PL.yv != null) PL.yv += k;
      if (PL.fallY !== undefined) PL.fallY += k;
      PL.person.y += k;
    };
  playerFoot = function (dt) {
    if (PL.on || PL.sea > 0 || PL.chute || PL.ride || !inCut(PL.x, PL.y, PL.z)) return pf(dt);
    const q = PL.person,
      rd = q.rd;
    RLOW = RUP;
    up(RUP);
    try {
      pf(dt);
    } finally {
      RLOW = 0;
      up(-RUP);
      if (q.rd && q.rd !== rd) {
        /* fell over in this very step */ for (let i = 1; i < 45; i += 3) {
          q.rd.P[i] -= RUP;
          q.rd.O[i] -= RUP;
        }
        q.rd.g -= RUP;
      }
      syncPerson();
    }
  };
}
{
  const uc = updateCamera,
    q = { L: null, s: 0, o: 0 },
    w = {};
  updateCamera = function (dt) {
    if (PL.on || PL.sea > 0 || PL.chute || PL.ride || !inCut(PL.x, PL.y, PL.z, q)) return uc(dt);
    const L = q.L,
      k = RUP;
    RLOW = k;
    PL.y += k;
    if (PL.yv != null) PL.yv += k; /* the soft height the foot camera follows */
    CAM.p.y += k;
    CAM.look.y += k;
    try {
      uc(dt);
    } finally {
      RLOW = 0;
      PL.y -= k;
      if (PL.yv != null) PL.yv -= k;
      CAM.p.y -= k;
      CAM.look.y -= k;
    }
    /* between the walls and under the bridges */ const c = camera.position;
    c.y -= k;
    railAt(c.x, c.z, 60, q);
    if (!q.L) q.L = L;
    const a = L.L(q.s) + 0.4,
      b = L.E(q.s) - 0.4,
      o = clamp(q.o, a, b),
      top = L.covered(q.s) ? -1.05 : 40;
    if (o !== q.o) {
      L.at(q.s, o, w);
      c.x = w.x;
      c.z = w.z;
    }
    if (c.y > top) c.y = top;
    const g = groundAt(c.x, c.z, c.y) + 0.28;
    if (c.y < g) c.y = g;
    if (o !== q.o || c.y !== CAM.p.y) CAM.p.set(c.x, c.y, c.z);
    camera.lookAt(CAM.look.x, CAM.look.y, CAM.look.z);
  };
}
/* ============================================================
   RIDING THE LOCAL: walk in at any open door, find a seat or a strap, stand in the doorway, get off where it stops, or skip to the next station.
   PL.ride = { rail: 1, u: the turn, c: the coach, x, z, yaw: place in the coach's own frame, ... }; v is a stand-in vehicle for code that asks for one
   ============================================================ */
const RIDEV = {
  type: 'train',
  S: { hw: BW, hl: HL, h: 3.8 },
  H: { eng: 'none' },
  v: 0,
  vx: 0,
  vz: 0,
  x: 0,
  z: 0,
  y: 0,
  y0: 0,
  yaw: 0,
  pitch: 0,
  roll: 0,
  hp: 100,
  keep: true,
  noEnter: true,
};
/* what is in the way inside: benches and screens as boxes [x0, x1, z0, z1]; the last bay only where there is no cab */
const RBOX = [];
{
  for (const [z, d] of BENCH)
    for (const s of [-1, 1])
      RBOX.push([
        Math.min(s * 0.5, s * 1.6),
        Math.max(s * 0.5, s * 1.6),
        Math.min(z - d * 0.07, z + d * 0.43),
        Math.max(z - d * 0.07, z + d * 0.43),
        z > 8,
      ]);
  for (const z of DOORZ)
    for (const d of [-1, 1])
      for (const s of [-1, 1]) {
        const q = z + d * (DW + 0.035);
        RBOX.push([Math.min(s * (AISLE - 0.02), s * 1.6), Math.max(s * (AISLE - 0.02), s * 1.6), q - 0.03, q + 0.03, q > 8]);
      }
}
const RIDER = 0.19,
  doorAt = z => DOORZ.find(d => Math.abs(z - d) < DW),
  _rco = [0, 0];
const toCoach = (F, x, z, o = _rco) => {
    const dx = x - F[12],
      dz = z - F[14];
    o[0] = dx * F[0] + dz * F[2];
    o[1] = dx * F[8] + dz * F[10];
    return o;
  },
  coachYaw = F => Math.atan2(F[8], F[10]);
/* is there a platform outside this door? side = sign of x in the coach's frame */
function platformAt(F, k, x, z, FY = 1.14) {
  const X = F[0] * x + F[8] * z + F[12],
    Z = F[2] * x + F[10] * z + F[14],
    q = railAt(X, Z, 4, _g3);
  if (!q.L) return null;
  const y = F[13] + FY,
    f = railFloorAt(k, q.s, q.o, y);
  return Math.abs(f - y) < 0.55 ? { x: X, z: Z, y: f } : null;
}
/* the player touches a train: at the open door of a standing one he may step in. true = do not push him away */
function rideBoard(u, st) {
  if (st.v > 0.06 || st.st === 3 || u.idle || PL.mo || PL.air || PL.person.st === 'down') return false;
  const P = st.P,
    F = RIDEV.F || (RIDEV.F = new Float32Array(16)),
    at = P.d(railAt(PL.x, PL.z, 6, _g3).L ? _g3.s : 0),
    c = clamp(Math.floor((at - st.x) / COLEN), 0, NCO - 1);
  coachFrame(P, st.x, c, 0, F);
  const [x, z] = toCoach(F, PL.x, PL.z),
    d = DOORZ.find(d => Math.abs(z - d) < DW - 0.08);
  if (d === undefined || (RAKE[c] === 'C' && z > 8.1) || Math.abs(F[13] + FY - PL.y) > 0.7) return false;
  GAPX.x = 0.32;
  if (Math.abs(x) < BW + 0.1) rideOn(u, c, x, z, F);
  return true;
}
function rideOn(u, c, x, z, F0) {
  const me = u.S.k === 'M';
  letLoose();
  const F = new Float32Array(16);
  F.set(F0);
  F.yaw = F0.yaw;
  const y = coachYaw(F);
  PL.ride = {
    rail: 1,
    v: RIDEV,
    kind: 'rail',
    u,
    c,
    F,
    x,
    z,
    yaw: wrapA(PL.yaw - y),
    yf: y,
    vx: 0,
    vz: 0,
    sit: false,
    seat: -1,
    t: 0,
    st: {},
    still: 0,
    from: null,
    told: 0,
    cd: 1.6,
  };
  PL.ghost = 9;
  PL.vx = PL.vz = PL.vy = 0;
  PL.air = false;
  TT.ride = u;
  const n = trainNext(u),
    S = (me ? MSTN : STN).find(S => S.L === u.S.up[u.pf].P.L && _g3.L === S.L && _g3.s > S.s0 - 9 && _g3.s < S.s1 + 9);
  PL.ride.from = S;
  const up = u.st && u.st.st === 0,
    d = (me ? MDEST : RDEST)[up ? u.S.home : u.dest];
  if (me) UI.toast('Metro to ' + MNICE[up ? u.S.home : u.dest]);
  else UI.toast(`${u.S.mode === 'F' ? 'Fast' : 'Slow'} local to ${d[2].charAt(0) + d[2].slice(1).toLowerCase()}`);
  UI.hint('{enter} get off   {act} sit or stand up');
  if (!me && (!RF.ticket || TT.t - RF.ticket.t > 1440)) PL.ride.tc = 16 + rng() * 40;
  SND.step(0.8);
  void n;
}
/* out again: on to the platform, or wherever the game wants him */
function rideDown(x, z, y) {
  const R = PL.ride,
    p = PL.person;
  if (!R) return;
  PL.ride = null;
  TT.ride = null;
  PL.ghost = 0;
  PL.ssp = null;
  PL.yv = null;
  p.st = 'idle';
  p.ho = null;
  p.rootQ = null;
  if (x !== undefined) {
    PL.x = x;
    PL.z = z;
    PL.y = y;
    PL.topY = y;
    PL.fallY = undefined;
  }
  PL.vx = PL.vz = PL.vy = 0;
  PL.air = false;
  UI.obj('');
  if (R.tcMan) R.tcMan.go = null;
  syncPerson();
}
/* ---------- one step inside ---------- */
function railStep(dt) {
  const R = PL.ride,
    fm = R.u.S.fm,
    { DOORZ, DW, BW, IW, HL, AISLE, RAKE, RBOX, FY } = fm,
    me = fm.id === 'M',
    F = R.F,
    p = PL.person,
    b = bodyOf(p);
  PL.inv = Math.max(0, PL.inv - dt);
  PL.hurt = Math.max(0, PL.hurt - dt * 1.6);
  PL.st = Math.min(100, PL.st + dt * 12);
  PL.fightT = Math.max(0, (PL.fightT || 0) - dt);
  PL.block = false;
  PL.act = null;
  PL.busy -= dt;
  PL.sp = 0;
  PL.hip = PL.ln = PL.lp = 0;
  b.near = 1;
  b.wall = null;
  b.fm = 0;
  R.t += dt;
  R.cd = Math.max(0, R.cd - dt);
  const cab = RAKE[R.c] === 'C',
    w = footWish();
  let lx = 0,
    lz = 0;
  if (R.auto !== undefined) {
    /* F: to the nearest door and out */ const d = DOORZ[R.auto],
      tx = Math.abs(R.z - d) > DW - 0.22 ? 0 : R.asd * 2.2,
      tz = Math.abs(R.x) > AISLE - 0.1 && Math.abs(R.z - d) > DW - 0.22 ? R.z : d,
      dx = tx - R.x,
      dz = tz - R.z,
      l = hyp(dx, dz) || 1;
    lx = dx / l;
    lz = dz / l;
    if ((w.l > 0.3 && R.t > (R.at0 || 0) + 0.4) || !R.out) R.auto = undefined;
  } else if (w.l > 0.1 && !(GAME.lock > 0)) {
    lx = (w.x * F[0] + w.z * F[2]) * w.l;
    lz = (w.x * F[8] + w.z * F[10]) * w.l;
  }
  const go = hyp(lx, lz);
  if (R.sit) {
    if (go > 0.4 && R.t > R.sat + 0.5) standUp(R);
    else {
      PL.ssp = 0;
      p.st = 'busseat';
      return;
    }
  }
  const sp = go * (R.auto !== undefined ? 1.5 : IN.run ? 2.3 : 1.35),
    k = 9;
  R.vx = damp(R.vx, go ? (lx / go) * sp : 0, k, dt);
  R.vz = damp(R.vz, go ? (lz / go) * sp : 0, k, dt);
  R.x += R.vx * dt;
  R.z += R.vz * dt;
  /* the train pulls away or brakes: a small lurch */ const acc = R.u.acc || 0;
  R.z -= acc * 0.1 * dt * F.flip * (go ? 1 : 0.4);
  for (let it = 0; it < 2; it++)
    for (const q of RBOX) {
      if (q[4] && cab) continue;
      const cx = clamp(R.x, q[0], q[1]),
        cz = clamp(R.z, q[2], q[3]),
        dx = R.x - cx,
        dz = R.z - cz,
        d2 = dx * dx + dz * dz;
      if (d2 >= RIDER * RIDER) continue;
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2),
          m = (RIDER - d) / d;
        R.x += dx * m;
        R.z += dz * m;
      } else {
        const e = [R.x - q[0], q[1] - R.x, R.z - q[2], q[3] - R.z],
          i = e.indexOf(Math.min(...e));
        if (i === 0) R.x = q[0] - RIDER;
        else if (i === 1) R.x = q[1] + RIDER;
        else if (i === 2) R.z = q[2] - RIDER;
        else R.z = q[3] + RIDER;
      }
    }
  /* the others in the coach give way a little, you a little more */ const L = R.u.folk && R.u.folk[R.c];
  if (L)
    for (const q of L.p) {
      if (q.act === 'sit') continue;
      const dx = R.x - q.lx,
        dz = R.z - q.lz,
        d = hyp(dx, dz);
      if (d > 0.42 || d < 1e-4) continue;
      const m = (0.42 - d) / d;
      R.x += dx * m * 0.6;
      R.z += dz * m * 0.6;
      if (!q.go) {
        q.lx -= dx * m * 0.4;
        q.lz -= dz * m * 0.4;
        q.lx = clamp(q.lx, -1.3, 1.3);
      }
    }
  const zl = cab ? (me ? 8.6 : 8.1) - RIDER : HL - 0.08 - RIDER;
  if (me && Math.abs(R.x) < 0.56) {
    if (metroNext(R)) return;
    const e = HL + 0.12;
    R.z = clamp(R.z, -e, cab ? zl : e);
    if (Math.abs(R.z) > HL - 0.25) R.x = clamp(R.x, -0.5, 0.5);
  } else R.z = clamp(R.z, -HL + 0.08 + RIDER, zl);
  const d = DOORZ.find(d => Math.abs(R.z - d) < DW),
    side = Math.sign(R.x) || 1,
    open = d !== undefined && Math.abs(R.z - d) < DW - 0.12 && (!me || (metroDoors(R.u) > 0.8 && side === metroSide(R.u) * F.flip));
  let lim = open ? 1.4 : IW - RIDER - 0.02;
  if (open && R.out && R.out[side] && R.cd <= 0) lim = BW + 0.5;
  if (Math.abs(R.x) > lim) R.x = side * lim;
  if (Math.abs(R.x) > BW + 0.03) {
    const q = platformAt(F, R.u.S.k, side * (BW + 0.42 + fm.gap), R.z, FY);
    if (q) {
      const y = coachYaw(F);
      SND.step(1);
      const T = R.tcOut;
      rideDown(q.x, q.z, q.y);
      PL.yaw = wrapA(y + (side * PI) / 2);
      CAM.snap = false;
      if (T) UI.toast('And no more free rides, boss');
      return;
    }
    R.x = side * lim;
  }
  const v = hyp(R.vx, R.vz);
  if (v > 0.12) {
    R.yaw = dampA(R.yaw, Math.atan2(R.vx, R.vz), 10, dt);
    R.still = 0;
    p.st = 'walk';
    p.ho = null;
    PL.ssp = v;
    if ((PL.stepT = (PL.stepT || 0) - dt * v) < 0) {
      PL.stepT = 0.85;
      SND.step(0.4);
    }
  } else {
    R.still += dt;
    PL.ssp = 0;
    p.st = PL.busy > 0 ? 'drink' : R.still > 0.35 && R.u.st.v > 0.3 ? 'strap' : 'idle';
  }
}
function standUp(R) {
  const { CSPOT } = R.u.S.fm,
    q = CSPOT[R.seat];
  R.sit = false;
  if (q) {
    R.x = q[0];
    R.z = q[1] + (Math.abs(q[2]) > 1 ? -1 : 1) * 0.42;
  }
  R.seat = -1;
  SND.step(0.5);
}
/* after the clock of the railway has moved on: put him where the coach is now */
function railPlace() {
  const R = PL.ride,
    fm = R.u.S.fm,
    { FY, BW, DOORZ, COLEN } = fm,
    me = fm.id === 'M',
    st = turnAt(R.u, TT.t, R.st);
  if (me && st && (st.st === 2 ? st.P.s(st.x) > MSTN[2].s1 + 70 : st.st === 1 || st.P.s(st.x + 84) < MSTN[0].s0 - 70)) {
    rideAway();
    if (!R.away) return;
  }
  if (!st || (!me && st.st === 2 && gloom(st.P.L, st.P.s(st.x + RAKEL / 2)) > 0.995 && st.P.s(st.x) > st.P.L.end + 8)) {
    rideAway();
    return;
  }
  const F = coachFrame(st.P, st.x, R.c, st.v, R.F, fm),
    y = coachYaw(F),
    h = R.sit ? FY + fm.seatH + 0.1 - 0.58 * (HERO.size || 1) : FY;
  CAM.yaw = wrapA(CAM.yaw + wrapA(y - R.yf));
  R.yf = y;
  PL.x = F[0] * R.x + F[4] * h + F[8] * R.z + F[12];
  PL.y = F[1] * R.x + F[5] * h + F[9] * R.z + F[13];
  PL.z = F[2] * R.x + F[6] * h + F[10] * R.z + F[14];
  PL.yaw = wrapA(y + R.yaw);
  PL.yv = null;
  PL.topY = PL.y;
  PL.fallY = undefined;
  PL.vx = F[8] * st.v * st.dir * F.flip;
  PL.vz = F[10] * st.v * st.dir * F.flip;
  const V = RIDEV;
  V.x = F[12];
  V.z = F[14];
  V.y = V.y0 = F[13];
  V.yaw = y;
  V.v = st.v;
  V.vx = PL.vx;
  V.vz = PL.vz;
  syncPerson();
  PL.vx = PL.vz = 0;
  PL.person.gy = PL.y;
  /* which doors have a platform outside */ const halt = st.v < 0.05 && (!me || metroDoors(R.u) > 0.8);
  if (halt !== R.halt || (halt && !R.out)) {
    R.halt = halt;
    R.out = null;
    if (halt) {
      const z = R.z,
        d = DOORZ.reduce((a, q) => (Math.abs(q - z) < Math.abs(a - z) ? q : a)),
        a = platformAt(F, R.u.S.k, BW + 0.45 + fm.gap, d, FY),
        e = platformAt(F, R.u.S.k, -BW - 0.45 - fm.gap, d, FY);
      if (a || e) R.out = { 1: !!a, [-1]: !!e };
    }
  }
}
/* ---------- what you can do on board ---------- */
const seatFree = (R, i) => {
  const L = R.u.folk && R.u.folk[R.c];
  return !(L && L.used.has(i));
};
function railAct() {
  const R = PL.ride,
    { CSPOT, RAKE } = R.u.S.fm;
  if (GAME.fade || GAME.lock > 0) return null;
  if (R.fine) return R.fine;
  const n = trainNext(R.u),
    st = R.st,
    nm = S => S.en.toLowerCase().replace(/(^| )[a-z]/g, m => m.toUpperCase()),
    skip =
      st.st === 1 || st.v < 0.05
        ? { txt: 'Skip the wait', fn: railSkip }
        : n && !n[1]
          ? { txt: 'Skip to ' + (n[0].short ? n[0].short : nm(n[0])), fn: railSkip }
          : { txt: 'Ride to the suburbs and back', fn: rideAway };
  let main = null;
  if (R.sit) main = { txt: 'Stand up', fn: () => standUp(R) };
  else {
    let b = 0.95,
      k = -1;
    CSPOT.forEach((q, i) => {
      if (q[3] !== 0 || !seatFree(R, i) || (RAKE[R.c] === 'C' && q[1] > 7.9)) return;
      const d = hyp(q[0] - R.x, q[1] - R.z);
      if (d < b) {
        b = d;
        k = i;
      }
    });
    if (k >= 0)
      main = {
        txt: 'Sit down',
        fn: () => {
          const q = CSPOT[k];
          Object.assign(R, { sit: true, seat: k, sat: R.t, x: q[0], z: q[1], yaw: q[2], vx: 0, vz: 0 });
          const L = R.u.folk && R.u.folk[R.c];
          void L;
          SND.step(0.5);
        },
      };
  }
  if (!main) return R.t > 2.5 ? skip : null;
  if (R.t > 2.5) {
    main.shop = true;
    BZ.alt = skip;
  }
  return main;
}
function railSkip() {
  const R = PL.ride,
    u = R.u,
    st = R.st;
  let dt = 0;
  const p = st.st === 0 ? u.up.p : u.dn.p,
    q = st.st === 0 ? TT.t - (u.A - p.T) : TT.t - u.D;
  if (st.st === 1) dt = (u.D || TT.t + 30) - TT.t;
  else {
    const c = p.calls.find(c => q < c.dep);
    if (c && q >= c.arr) dt = c.dep - q;
    else if (c) dt = c.arr - q - 3.2;
    else if (st.st === 0 && u.S.k !== 'M') dt = u.A - TT.t - 3.2;
    else {
      rideAway();
      return;
    }
  }
  if (dt < 5) return;
  const n = trainNext(u);
  fadeTo(
    () => {
      if (PL.ride !== R) return;
      ttJump(dt);
      railPlace();
      populateReset();
      CAM.snap = true;
    },
    st.v < 0.05 ? 'गाडी सुटते' : 'पुढील स्थानक',
    st.v < 0.05 ? 'The local leaves' : n ? 'Next station: ' + (n[0].short || n[0].en) : 'Onwards',
  );
}
/* the hands of the clock go round as well */
function ttJump(s) {
  TT.t += s;
  if (typeof DAY !== 'undefined') DAY.h = (DAY.h + s * ttRate()) % 24;
  ttFill(TT.t + 900);
  TT.h = ttHour(TT.t);
  RF.said.clear();
}
/* beyond the last station of this map the line runs on for sixty kilometres: out to the suburbs and back on the next local into town */
function rideAway() {
  const R = PL.ride;
  if (!R || R.away) return;
  R.away = 1;
  const u = R.u,
    me = u.S.k === 'M',
    south = me && R.st.st < 2,
    far = me ? MDEST[south ? 1 : 0] : RDEST[u.dest];
  if (south && u.D) {
    fadeTo(
      () => {
        if (PL.ride !== R) return;
        ttJump(u.D - TT.t + 1.2);
        R.away = 0;
        R.halt = undefined;
        R.out = null;
        R.st = {};
        railPlace();
        CAM.snap = true;
      },
      far[0],
      'To Cuffe Parade, and back on the same train',
    );
    return;
  }
  fadeTo(
    () => {
      if (PL.ride !== R) return;
      let b = null;
      for (const q of TT.list) {
        const t = q.A - q.up.p.T;
        if (q.S.k === u.S.k && q.S.mode === 'S' && t > TT.t + 4 && (!b || t < b.t)) b = { q, t };
      }
      if (!b) {
        rideDown();
        const p = sidewalkNear(PL.x, PL.z, 400);
        placePlayer(p[0], p[1], p[2]);
        return;
      }
      ttJump(b.t - TT.t + 2.5);
      R.u = TT.ride = b.q;
      R.away = 0;
      R.halt = undefined;
      R.out = null;
      R.st = {};
      R.sit = false;
      R.seat = -1;
      R.yf = coachYaw(coachFrame(b.q.up.P, b.q.up.p.X[0], R.c, 9, R.F, u.S.fm));
      if (hyp(R.x, 0) > 0.3) R.x = 0;
      railPlace();
      populateReset();
      CAM.snap = true;
    },
    far[0],
    'Out to ' + far[2].charAt(0) + far[2].slice(1).toLowerCase() + ' and back on the next local',
  );
}
/* F on board: at a platform walk to the door and out, on the way a word of caution */
function railF() {
  const R = PL.ride,
    { DOORZ } = R.u.S.fm;
  if (R.sit) standUp(R);
  if (!R.out) {
    UI.toast(
      R.st.v > 0.5
        ? 'Wait until it stops' + (R.u.S.k === 'M' ? '' : '. The doors are always open')
        : R.u.S.k === 'M'
          ? 'The doors are closed'
          : 'No platform on this side',
    );
    return;
  }
  let i = 0;
  for (let k = 1; k < 4; k++) if (Math.abs(DOORZ[k] - R.z) < Math.abs(DOORZ[i] - R.z)) i = k;
  R.auto = i;
  R.at0 = R.t;
  R.asd = R.out[1] && R.out[-1] ? Math.sign(R.x) || 1 : R.out[1] ? 1 : -1;
}
/* ---------- the ticket checker: comes along the coach if you have no ticket. He is polite, and so may you be ---------- */
function checkerStep(dt) {
  const R = PL.ride;
  if (R.tc === undefined || R.tcOut) return;
  R.tc -= dt;
  const L = R.u.folk && R.u.folk[R.c];
  if (!L || (R.st.v < 0.3 && !R.tcMan)) return;
  if (R.tc < 0 && !R.tcMan) {
    if (rng() < 0.45) {
      R.tc = 60 + rng() * 60;
      return;
    }
    const p = (R.tcMan = folk(RNG(rng() * 1e9), 'office', 0, 0, 0, 0));
    p.o.shirt = srgb('#f0eee6');
    p.o.pant = srgb('#17181c');
    p.o.bag = null;
    p.o.phone = 0;
    p.o.g = (p.o.g || []).filter(q => q[0] === 'lanyard').concat([['bandi', srgb('#15161a'), null, 'cotton']]);
    p.lx = 0;
    p.lz = R.z > 0 ? -8.0 : 7.6;
    p.ly = 0;
    p.spot = 0;
    p.fresh = 1;
    p.go = { k: 'tc' };
    L.p.push(p);
    RF.riders++;
    R.tcT = 0;
    return;
  }
  const p = R.tcMan;
  if (!p) return;
  if (!L.p.includes(p)) {
    R.tcMan = null;
    R.tc = undefined;
    R.fine = null;
    return;
  }
  const tx = R.x * 0.6,
    tz = R.z + (p.lz > R.z ? 0.85 : -0.85),
    dx = tx - p.lx,
    dz = tz - p.lz,
    d = hyp(dx, dz);
  if (R.done) {
    p.go = null;
    p.st = 'idle';
    p.sp = 0;
    return;
  }
  if (d > 0.25) {
    const v = Math.min(1.1, d * 2);
    const ax = Math.abs(p.lz - tz) > 0.5 ? -p.lx * 2 : dx;
    p.lx += clamp(ax, -v, v) * dt;
    p.lz += clamp(dz, -v, v) * dt;
    p.sp = v;
    p.st = 'walk';
    p.ly = dampA(p.ly, Math.atan2(ax * 0.3, dz), 8, dt);
    return;
  }
  p.sp = 0;
  p.st = 'talk';
  p.ly = dampA(p.ly, Math.atan2(R.x - p.lx, R.z - p.lz), 8, dt);
  if (!R.asked) {
    R.asked = 1;
    R.tcT = 0;
    UI.say('Ticket checker', 'तिकीट दाखवा. Ticket, please.', 3.4);
    R.fine = {
      txt: 'Pay the fine  ·  ₹50',
      fn: () => {
        if (PL.money < 50) {
          UI.toast('Not enough money');
          return;
        }
        PL.money -= 50;
        RF.ticket = { t: TT.t };
        R.fine = null;
        R.done = 1;
        R.tc = undefined;
        SND.jingle('money');
        UI.say('Ticket checker', 'धन्यवाद. This one is good for the whole day.', 3.2);
      },
    };
  }
  if ((R.tcT += dt) > 14 && !R.done) {
    R.done = 1;
    R.fine = null;
    R.tcOut = 1;
    UI.say('Ticket checker', 'No ticket, no fine? Then the next station is yours, boss. Get down there.', 4.4);
  }
}
/* put out at the next halt, without a hand laid on anybody */
function checkerOut() {
  const R = PL.ride;
  if (!R.tcOut || !R.out || GAME.fade || R.st.v > 0.05) return;
  R.sit = false;
  if (R.auto === undefined) railF();
}
/* ---------- the view inside: over the shoulder, never through the wall; C changes to your own eyes ---------- */
const RCAM = { d: 1.5, eye: 0 };
function railCamera(dt) {
  const R = PL.ride,
    { FY, HL, CEIL, RAKE, DOORZ, DW, AISLE, IW, id } = R.u.S.fm,
    F = R.F,
    sens = 0.0022 * (GAME.sens || 1);
  CAM.yaw = wrapA(CAM.yaw - MOUSE.dx * sens);
  CAM.pitch = clamp(CAM.pitch - MOUSE.dy * sens, -1.05, 0.75);
  MOUSE.dx = MOUSE.dy = 0;
  MOUSE.t += dt;
  CAM.base = undefined;
  CAM.off = 0;
  const eye = CAM.mode === 2,
    yaw = CAM.yaw + (IN.back ? PI : 0),
    cp = Math.cos(CAM.pitch),
    dx = Math.sin(yaw) * cp,
    dz = Math.cos(yaw) * cp,
    dy = Math.sin(CAM.pitch),
    h = R.sit ? FY + 1.16 : FY + 1.6,
    lx = dx * F[0] + dz * F[2],
    lz = dx * F[8] + dz * F[10],
    cab = RAKE[R.c] === 'C',
    zt = cab ? (id === 'M' ? 8.5 : 8.0) : HL - 0.2;
  R.hh = damp(R.hh ?? h, h, 7, dt);
  let L = eye ? 0 : 1.85 * CAM.zoom;
  if (!eye) {
    const inS = (x, y, z) => {
      if (Math.abs(x) > IW - 0.18 || y < FY + 0.3 || y > CEIL - 0.14 || z < -HL + 0.2 || z > zt) return false;
      if (id !== 'M')
        for (const d of DOORZ)
          for (const e of [-1, 1]) if (Math.abs(z - d - e * (DW + 0.035)) < 0.1 && Math.abs(x) > AISLE - 0.1 && y < 2.9) return false;
      return true;
    };
    const sx = -lz * 0.3,
      sz = lx * 0.3;
    /* over the right shoulder */ let l = 0;
    for (; l < L; l += 0.12)
      if (!inS(R.x + sx * Math.min(1, l * 2) - lx * l, R.hh + 0.06 - dy * l, R.z + sz * Math.min(1, l * 2) - lz * l)) break;
    L = Math.max(0, l - 0.1);
    RCAM.d = L < RCAM.d ? damp(RCAM.d, L, 18, dt) : damp(RCAM.d, L, 3, dt);
    L = RCAM.d;
    RCAM.eye = L < (RCAM.eye ? 0.62 : 0.4) ? 1 : 0;
    const k = Math.min(1, L * 2);
    R.cx = R.x + sx * k - lx * L;
    R.cy = R.hh + 0.06 - dy * L;
    R.cz = R.z + sz * k - lz * L;
  }
  if (eye || RCAM.eye) {
    RCAM.eye = 1;
    R.cx = R.x + lx * 0.1;
    R.cy = R.hh - 0.02;
    R.cz = R.z + lz * 0.1;
  }
  const v = R.st.v || 0,
    t = GU.uTime.value,
    s = Math.min(1, v / 14) * 0.0035,
    X = R.cx,
    Y = R.cy + s * (Math.sin(t * 21) + Math.sin(t * 13.3)),
    Z = R.cz,
    c = camera.position;
  c.set(F[0] * X + F[4] * Y + F[8] * Z + F[12], F[1] * X + F[5] * Y + F[9] * Z + F[13], F[2] * X + F[6] * Y + F[10] * Z + F[14]);
  CAM.p.copy(c);
  CAM.v.set(0, 0, 0);
  CAM.dist = 2;
  CAM.look.set(c.x + dx * 4, c.y + dy * 4, c.z + dz * 4);
  camera.up.set(0, 1, 0);
  camera.lookAt(CAM.look.x, CAM.look.y, CAM.look.z);
  CAM.snap = false;
  const fov = eye ? 68 : 64;
  CAM.fov = damp(CAM.fov, fov, 4, dt);
  if (Math.abs(camera.fov - CAM.fov) > 0.02) {
    camera.fov = CAM.fov;
    camera.updateProjectionMatrix();
  }
}
/* ---------- joining in ---------- */
{
  const pf = playerFoot;
  playerFoot = function (dt) {
    if (PL.ride && PL.ride.rail) {
      railStep(dt);
      if (PL.ride) syncPerson();
      return;
    }
    pf(dt);
  };
  const uc = updateCamera;
  updateCamera = function (dt) {
    if (PL.ride && PL.ride.rail && !(CINE && CINE.on)) return railCamera(dt);
    uc(dt);
  };
  const ra = rideAct;
  rideAct = function () {
    return PL.ride && PL.ride.rail ? railAct() : ra();
  };
  const ro = rideOff;
  rideOff = function (...a) {
    return PL.ride && PL.ride.rail ? railF() : ro(...a);
  };
  const er = endRide;
  endRide = function (q) {
    return PL.ride && PL.ride.rail ? rideDown() : er(q);
  };
  const pp = placePlayer;
  placePlayer = function (...a) {
    if (PL.ride && PL.ride.rail) rideDown();
    return pp(...a);
  };
  const dp = drawPerson;
  drawPerson = function (c, l) {
    if (c === PL.person && PL.ride && PL.ride.rail && RCAM.eye) return;
    dp(c, l);
  };
}
HOOK.sim.push(dt => {
  const R = PL.ride;
  if (!R || !R.rail) return;
  if (PL.dead) {
    rideDown();
    return;
  }
  railPlace();
  if (PL.ride !== R || GAME.fade) return;
  checkerStep(dt);
  checkerOut();
  const n = trainNext(R.u),
    st = R.st;
  if (st.st !== 1 && st.v > 6 && n && !n[1] && R.told !== n[0].id) {
    R.told = n[0].id;
    const S = n[0];
    announce(
      `पुढील स्थानक ${S.mr}.`,
      `अगला स्टेशन ${S.hi}.`,
      `Next station, ${S.id === 'CS' || S.id === 'MS' ? 'Chhatrapati Shivaji Maharaj Terminus' : S.en.charAt(0) + S.en.slice(1).toLowerCase()}.`,
    );
  }
});
