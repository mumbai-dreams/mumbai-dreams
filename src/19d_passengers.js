/* ============================================================
   19d  PASSENGERS: someone at the kerb, the walk to the door, a face in the back seat
   ============================================================ */
const BACKSEAT = {
  taxi: [0.31, 0, -0.6],
  auto: [0.2, 0.02, -0.56],
  hatch: [0.31, 0, -0.62],
  sedan: [0.32, 0, -0.68],
  suv: [0.34, 0, -0.7],
};
const nearDoor = (v, x, z) => {
  const [lx] = inFrame(v, x, z),
    s = lx < 0 ? -1 : 1;
  return toWorld(v, s * (v.S.hw + 0.42), (v.S.drv ? v.S.drv[2] : 0) - 0.7);
};
function drawRider(v, q) {
  let c = v.rd;
  const o = v.rider;
  if (!c || c.o !== o) {
    c = v.rd = newPerson(RNG(v.id * 5231 + 11), 0, 0, 0, 0, 0);
    c.o = o;
    c.st = 'sit';
    c.rootQ = new THREE.Quaternion();
    c.id = v.id * 7 + 3;
  }
  const b = BACKSEAT[v.type];
  if (!b) return;
  const k = o.size || 1,
    d = v.S.drv;
  c.rootQ.copy(q);
  _dp.set(b[0], d[1] + 0.05 + b[1] - PELV * k, d[2] + b[2]).applyMatrix4(_vm);
  c.x = _dp.x;
  c.y = _dp.y;
  c.z = _dp.z;
  c.yaw = v.yaw;
  c.lean = -0.05;
  animate(c, FDT);
  drawPerson(c, 1);
}
{
  const dd = drawDriver;
  drawDriver = function (v, q) {
    dd(v, q);
    if (v.rider === undefined && v !== PL.on && v.ai === 'lane' && (v.type === 'taxi' || v.type === 'auto')) {
      const R = RNG(v.id * 977 + 5);
      if (R.b(0.45)) {
        v.rider = outfit(R, 0);
        v.rider.umb = v.rider.bag = v.rider.prop = v.rider.ball = null;
        v.rider.phone = R.b(0.4) ? 1 : 0;
      } else v.rider = null;
    }
    if (v.rider && hyp(v.x - camera.position.x, v.z - camera.position.z) < 34) drawRider(v, q);
  };
}
/* the walk from the kerb to the car */
function boardBrain(p, dt) {
  const v = FARE.cab;
  p.bt = (p.bt || 0) + dt;
  if (!v || v !== PL.on || FARE.st !== 1) {
    p.brain = null;
    return;
  }
  const d = nearDoor(v, p.x, p.z),
    dx = d[0] - p.x,
    dz = d[1] - p.z,
    l = hyp(dx, dz);
  if (l < 0.34 || p.bt > 9) {
    p.brain = null;
    p.gone = true;
    p.keep = false;
    FARE.board = 2;
    v.rider = p.o;
    p.o.umb = null;
    v.rd = null;
    SND.door();
    return;
  }
  const s = 1.75;
  p.st = 'walk';
  p.sp = damp(p.sp || 0, s, 6, dt);
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
  p.x += (dx / l) * p.sp * dt;
  p.z += (dz / l) * p.sp * dt;
  pushOut(p, 0.26);
  p.y = damp(p.y, groundAt(p.x, p.z, p.y + 0.4), 14, dt);
}
{
  const uf = updateFare;
  updateFare = function (dt) {
    const v = PL.on;
    if (FARE.grab > 0) FARE.grab -= dt;
    if (FARE.st === 0 && FARE.t > 3.2) FARE.t = 3.2;
    if (v && v.rider && FARE.st !== 2 && !FARE.board) v.rider = null;
    if (FARE.st === 1 && isCab(v) && !GAME.active && !GAME.war && !GAME.raid) {
      const p = FARE.p,
        m = FARE.m,
        d = hyp(v.x - m.x, v.z - m.z),
        pd = hyp(p.x - v.x, p.z - v.z);
      if (!FARE.board && (d < 9 || pd < 8) && Math.abs(v.v) < 1.4) {
        FARE.board = 1;
        FARE.cab = v;
        p.bt = 0;
        p.brain = boardBrain;
        m.hide = true;
      }
      if (FARE.board === 1) {
        if (pd > 20) {
          FARE.board = 0;
          m.hide = false;
          p.brain = null;
          p.st = 'wave';
          p.sp = 0;
        } else return;
      }
      if (FARE.board === 2) {
        FARE.board = 0;
        m.hide = false;
        m.x = v.x;
        m.z = v.z;
        const k = v.v;
        v.v = 0;
        uf(dt);
        v.v = k;
        FARE.grab = 0;
        return;
      }
    }
    const s0 = FARE.st,
      n = PEDS.length,
      r = v && v.rider;
    uf(dt);
    if (s0 === 2 && FARE.st !== 2) {
      if (r && PEDS.length > n) PEDS[PEDS.length - 1].o = r;
      for (const q of VEHS) if (q.rider && (q === v || q === FARE.cab)) q.rider = null;
    }
  };
  const cf = cancelFare;
  cancelFare = function (m) {
    FARE.board = 0;
    if (FARE.p) FARE.p.brain = FARE.p.brain === boardBrain ? null : FARE.p.brain;
    if (FARE.cab) FARE.cab.rider = null;
    cf(m);
  };
  /* a cab standing beside somebody can simply ask */ const offer = p => {
    const v = PL.on,
      yes = rng() < (WX.rain > 0.4 ? 0.95 : 0.68);
    if (!yes) {
      p.noRide = GAME.t + 40;
      UI.say(
        'Passer-by',
        ['No bhai, I am almost home.', 'Walking is free, boss.', 'Too much traffic. The train is faster.'][Math.floor(rng() * 3)],
        2.6,
      );
      SND.shout(p);
      return;
    }
    p.hold = p.keep = true;
    p.st = 'wave';
    p.o.umb = null;
    p.mode = 'walk';
    p.cross = false;
    FARE.p = p;
    FARE.st = 1;
    FARE.t = 40;
    FARE.board = 0;
    FARE.m = marker(v.x, v.z, { r: 3.4, icon: '₹', col: [0.25, 1.3, 0.5], label: 'Passenger' });
    FARE.grab = 3;
  };
  const fa = findAction;
  findAction = function () {
    fa();
    const v = PL.on;
    if (GAME.act || !isCab(v) || PL.dead || GAME.active || GAME.war || GAME.raid || GAME.lock > 0) return;
    if (FARE.st === 1 && !FARE.board && hyp(v.x - FARE.p.x, v.z - FARE.p.z) < 26) {
      GAME.act = {
        txt: 'Pick up the passenger',
        fn: () => {
          FARE.grab = 4;
        },
      };
      return;
    }
    if (FARE.st === 0 && Math.abs(v.v) < 1.2) {
      let b = 5.2,
        f = null;
      for (const p of PEDS) {
        if ((p.st !== 'walk' && p.st !== 'idle') || p.foe || p.cop || p.friend || p.hold || p.keep || p.brain || p.noRide > GAME.t)
          continue;
        const d = hyp(p.x - v.x, p.z - v.z);
        if (d < b) {
          b = d;
          f = p;
        }
      }
      if (f) GAME.act = { txt: 'Offer a ride', fn: () => offer(f) };
    }
  };
  const pd = playerDrive;
  playerDrive = function (dt) {
    if ((FARE.grab > 0 && FARE.st === 1 && FARE.p && hyp(PL.on.x - FARE.p.x, PL.on.z - FARE.p.z) < 14) || FARE.board === 1) {
      IN.thr = 0;
      IN.brk = Math.abs(PL.on.v) > 0.25 ? 1 : 0;
      if (Math.abs(PL.on.v) < 0.6) {
        IN.hb = true;
        IN.brk = 0;
      }
    }
    pd(dt);
  };
}
/* keys that later files have claimed */ {
  const ok = onKey;
  onKey = function (c) {
    if (!GAME.paused && !UI.mapOpen) for (const f of HOOK.key) if (f(c)) return;
    ok(c);
  };
}
