/* ============================================================
   15m  BURNING VEHICLES: smoke from the engine, flames under the bonnet, five to eight seconds to get out, the burst, a black shell that burns and smoulders.
        What it looks like is made in 16i_fireball.js, what it sounds like in 17i_blastsound.js; here is when it happens and what it does
        v.bl = { k: kind, t: seconds since the engine caught, F: when it goes up, T: seconds since it did, ... } on every wrecked vehicle
        BLAST.ignite(v, factor)   sets a vehicle on fire; factor < 1 shortens the fuse
        BLAST.bang(x, y, z, o)    the push of a burst alone: people, vehicles, loose things, you
        BLAST.tyre(v, i)          a tyre bursts. The state is v.tyre[i] and v.flat, the same as in 19j_lawgear.js, whose burstTyre() is used when it is there
   Trains, helicopters and boats keep their own rules; they only borrow the ball of fire
   ============================================================ */
const BLAST = (() => {
  /* a crash this hard (metres a second, square on, against a wall) sets fire at once; from warm on it may, sooner in a car that has already suffered. chain: bursts in half a minute before the fire stops jumping over */
  const C = { hot: 19.4, warm: 16.5, reach: 7, push: 9.5, chain: 4 },
    ON = new Set(),
    WH = [],
    N = { last: [], heat: 0, mk: null, marks: [], pair: null, soon: [], seen: 0 };
  /* size of the ball, shortest and longest fuse, how it burns: places [left, up, forward, spread, share of the size] in half widths, metres and half lengths */
  const KIND = {
    two: {
      s: 0.5,
      F: [3.6, 4.8],
      fl: 0.55,
      li: 0.55,
      sp: [
        [0, 0.55, 0.05, 0.5],
        [0, 0.75, -0.2, 0.4],
      ],
    },
    auto: {
      s: 0.95,
      F: [4.8, 6.4],
      fl: 0.9,
      li: 0.9,
      sp: [
        [0, 0.65, -0.75, 0.8],
        [0, 0.8, -0.2, 0.9],
        [0, 0.6, 0.5, 0.7],
      ],
    },
    car: {
      s: 1.22,
      F: [5.6, 7.8],
      fl: 1,
      li: 1.2,
      sp: [
        [0, 0.78, 0.68, 0.9],
        [0.4, 0.72, 0.05, 0.9],
        [-0.4, 0.72, -0.15, 0.9],
        [0, 0.7, -0.72, 0.8],
        [0.95, 0.04, 0.6, 0.9],
        [-1.0, 0.04, -0.5, 1.0],
      ],
    },
    bus: {
      s: 1.75,
      F: [8, 10.5],
      fl: 1.5,
      li: 2,
      sp: [
        [0, 1.1, -0.92, 1.4],
        [0, 1.6, -0.5, 1.6],
        [0, 1.6, 0, 1.8],
        [0, 1.6, 0.5, 1.6],
        [1, 0.05, -0.7, 1.2],
      ],
    },
    truck: {
      s: 1.65,
      F: [7, 9.5],
      fl: 1.4,
      li: 1.8,
      sp: [
        [0, 1.2, 0.72, 1.4],
        [0, 1.6, 0.55, 1.2],
        [0.8, 0.7, 0.1, 1],
        [0, 1.5, -0.4, 1.8],
        [-0.9, 0.05, 0, 1.2],
      ],
    },
    water: { s: 0, F: [1e9, 1e9] },
    none: { s: 0, F: [1e9, 1e9] },
  };
  const kindOf = v => {
    const S = v.S,
      t = v.type,
      e = v.H && v.H.eng;
    return S.craft
      ? null
      : t === 'tanker'
        ? 'water'
        : S.push || t === 'handcart' || t === 'cycle' || e === 'none' || e === ''
          ? 'none'
          : S.two
            ? 'two'
            : S.three
              ? 'auto'
              : t === 'bus'
                ? 'bus'
                : t === 'truck'
                  ? 'truck'
                  : 'car';
  };
  const far = (o, x = PL.x, z = PL.z) => hyp(o.x - x, o.z - z),
    rnd = (a, b) => a + (b - a) * fxr(),
    snd = (n, o) => SND.shot && SND.shot(n, o),
    back = v => v.S.three || (v.type === 'bus' && engAt(v) !== 'front');
  /* 12c plays its glass and tin right at your ear; what a burst does is heard from where it happens */ const hush = f => {
    const g = SND.glass,
      c = SND.clank;
    SND.glass = SND.clank = () => {};
    try {
      f();
    } finally {
      SND.glass = g;
      SND.clank = c;
    }
  };
  {
    const df = dmFall;
    dmFall = function (J, dt) {
      const c = SND.clank;
      SND.clank = k =>
        snd('tin' + ((fxr() * 4) | 0), { x: J.x, z: J.z, y: J.y, ref: 4.5, max: 75, g: 0.9 * k, rate: 0.8 + fxr() * 0.4, see: 1 });
      try {
        df(J, dt);
      } finally {
        SND.clank = c;
      }
    };
  }
  const engineAt = v => {
    const S = v.S;
    return dmWorld(v, 0, S.two ? 0.6 : Math.min(1.05, S.h * 0.6), S.two ? 0.05 : (back(v) ? -1 : 1) * S.hl * 0.74);
  };

  /* ---------- what sets it off ---------- */
  function ignite(v, k = 1) {
    if (!v || v.wrecked || v.S.craft || !GAME.on) return false;
    v.fuse = Math.min(v.fuse || 1, k);
    v.hp = 0;
    if (v !== PL.on) wreck(v);
    return true;
  }
  /* vehicles of a running story keep to the story: only their own damage ends them */ const spared = v =>
    v.ai === 'rocky' || (v.keep && v !== PL.on && v !== GAME.taxi && v.ai !== 'mine') || (v === PL.on && GAME.god);
  {
    const st = struck;
    struck = function (v, x, z, nx, nz, p, src = 'crash') {
      st(v, x, z, nx, nz, p, src);
      if (src !== 'crash' || p < 9 || !GAME.on || v.S.craft || tune.crash_damage <= 0) return;
      const b = v.bl,
        o = N.pair && (N.pair[0] === v ? N.pair[1] : N.pair[0]);
      /* another car gives way, a lorry does not: what counts is how suddenly this one is stopped */ if (o)
        p *= Math.min(1, (1.44 * o.H.mass) / (v.H.mass + o.H.mass));
      if (v.wrecked) {
        /* hit again while it burns: less time, but never too little to get out */ if (b && !v.blown && b.F < 1e8)
          b.F = Math.min(b.F, Math.max(b.t + (v === PL.on ? 4 : 1.2), b.F - p * 0.12));
        return;
      }
      if (spared(v)) return;
      if (p > 12 && !v.S.two && rng() < 0.28) {
        const W = tyresOf(v),
          [lx, lz] = inFrame(v, x, z);
        let i = 0,
          d = 9;
        W.forEach((w, j) => {
          const e = hyp(w[0] - lx, w[1] - lz);
          if (e < d) {
            d = e;
            i = j;
          }
        });
        if (d < 1.1) tyre(v, i);
      }
      if (p > C.hot || (p > C.warm && rng() < (v.hp < 55 ? 0.55 : 0.22))) ignite(v, p > 27 ? 0.62 : p > 23 ? 0.8 : 1);
    };
  }
  {
    const w = wreck;
    wreck = function (v) {
      if (v.wrecked) return;
      w(v);
      if (!v.S.craft) begin(v);
    };
  }
  function begin(v) {
    const k = kindOf(v),
      K = KIND[k];
    v.fireT = -1e4;
    v.bl = {
      k,
      K,
      t: 0,
      /* you always get five seconds at the least */ F: Math.max(rnd(K.F[0], K.F[1]) * (v.fuse || 1), v === PL.on ? 5.4 : 0),
      T: -1,
      lit: 0,
      sunk: 0,
      wg: 0,
      h: 0,
      vh: 0,
      wp: 0,
      wr: 0,
      wy: 0,
      pop: 0,
      tick: 0,
      seed: fxr() * 9,
    };
    v.fuse = 0;
    ON.add(v);
    const fare = v === PL.on && typeof FARE !== 'undefined' && FARE.st === 2;
    if (fare) cancelFare('Your passenger ran for it');
    if (v.rider && (v !== PL.on || fare)) {
      /* whoever sat in the back is out as well */ const o = v.rider,
        s = Math.sin(v.yaw),
        c = Math.cos(v.yaw),
        x = v.x + c * (v.S.hw + 0.8),
        z = v.z - s * (v.S.hw + 0.8);
      v.rider = null;
      if (!distSolid(x, z, 0.35)) {
        const p = newPerson(RNG(v.id), 0, x, groundAt(x, z, v.y0 + 0.3), z, v.yaw);
        p.o = o;
        p.mode = 'flee';
        p.fx = c;
        p.fz = -s;
        p.tm = 8;
        PEDS.push(p);
      }
    }
  }

  /* ---------- every step ---------- */
  {
    const uw = updateWear;
    updateWear = function (dt) {
      for (const v of ON)
        if (!v.S.craft) {
          /* the old clock stands still: this file counts */ v.fireT = -1e4;
          if (v.left !== undefined && burning(v)) v.left = Math.min(v.left, 0);
        }
      uw(dt);
      step(dt);
    };
  }
  const burning = v => {
    const b = v.bl;
    return !!b && b.K.s > 0 && (b.T < 0 || b.T < 52);
  };
  {
    const vw = vehicleWear;
    vehicleWear = function (v, dt, ...a) {
      if (v.wrecked && !v.S.craft) return;
      vw(v, dt, ...a);
      /* flames out of the engine of something that still runs: it will not get better by itself */ if (
        v.hp > 0 &&
        v.hp < 10 &&
        !v.S.push &&
        !spared(v) &&
        !(v.keep && v !== PL.on)
      ) {
        v.hp = Math.max(0, v.hp - dt * 1.3);
        if (v === PL.on && !(GAME.t < v.warnT)) {
          v.warnT = GAME.t + 9;
          UI.toast('She is burning under the bonnet. Stop and get out  {enter}');
        }
      }
    };
  }
  function step(dt) {
    if (!ON.size && !WH.length && !N.soon.length) return;
    const cx = camera.position.x,
      cz = camera.position.z;
    let roar = 0,
      rx = 0,
      rz = 0;
    for (const v of ON) {
      const b = v.bl;
      if (!b || !v.wrecked || v.gone || ((N.seen & 63) === 0 && !VEHS.includes(v))) {
        if (!v.wrecked) v.bl = null;
        ON.delete(v);
        continue;
      }
      const d = hyp(v.x - cx, v.z - cz);
      if (d > 170) {
        if (b.T < 0 && d > 260) ON.delete(v);
        continue;
      }
      if (b.k === 'none') {
        v.dead = v.noEnter = true;
        v.lights = v.sign = 0;
        ON.delete(v);
        continue;
      }
      if (b.k === 'water') {
        spill(v, b, dt);
        continue;
      }
      const q = b.T < 0 ? warn(v, b, dt) : shell(v, b, dt);
      if (q > 0.05) {
        const k = (q * b.K.fl) / (1 + d * d * 0.004);
        if (k > roar) {
          roar = k;
          rx = v.x;
          rz = v.z;
        }
      }
    }
    N.seen++;
    if ((N.heat -= dt) < 0) {
      N.heat = 0.5;
      heat();
    }
    rollWheels(dt);
    trails(dt);
    fireSound(roar, rx, rz);
  }
  /* before: smoke, a dull thump when the fuel catches, then flames that grow */
  function warn(v, b, dt) {
    const S = v.S,
      m = dmOf(v),
      me = v === PL.on,
      sp = hyp(v.vx || 0, v.vz || 0),
      T1 = Math.min(1.15, b.F * 0.2);
    b.t += dt;
    v.dead = v.noEnter = true;
    if (b.t > 0.5) {
      v.sign = 0;
      if (b.t > 2.2) v.lights = 0;
    }
    /* there is always time to stop and climb out */ if (me && sp > 6.4 && b.F < b.t + 3.2) b.F = b.t + 3.2;
    const k = smooth(T1, T1 + (b.F - T1) * 0.85, b.t),
      s = Math.sin(v.yaw),
      c = Math.cos(v.yaw),
      sx = back(v) ? -1 : 1;
    if (!b.lit && b.t > T1) {
      b.lit = 1;
      const e = engineAt(v);
      snd('whoomp' + ((fxr() * 2) | 0), { x: e[0], z: e[2], y: e[1], ref: 9, max: 130, g: 1.1, cat: 'hit', pri: 4, see: 1 });
      for (let i = 0; i < 5; i++)
        BLZ.puff({
          x: e[0],
          y: e[1],
          z: e[2],
          vx: rnd(-2.2, 2.2),
          vy: rnd(1.5, 3.5),
          vz: rnd(-2.2, 2.2),
          r: 0.22 * b.K.fl,
          r0: 0.22 * b.K.fl,
          gr: 0.8 * b.K.fl,
          T: rnd(0.7, 1.1),
          h: 1.25,
          hc: 2,
          s: 3,
          er: 0.65,
          e1: 0.3,
          sh: 0.15,
          dr: 2,
          bu: 2,
        });
      if (!S.two) {
        m.piv[2] = m.piv[2] || (S.hinge && S.hinge[3]);
        if (m.piv[2]) m.want[2] = Math.min(m.want[2], -0.2);
      }
      scare(v.x, v.z, 12);
      if (NOTICE_()) NOTICE.note('fire', v.x, v.z, { v, sev: 0.9, y: 1 });
      if (me) {
        UI.toast(
          S.two
            ? 'She is on fire. Get off!  {enter}'
            : back(v)
              ? 'Fire in the engine! Out, now!  {enter}'
              : 'Fire under the bonnet! Out, now!  {enter}',
        );
        shake(0.35);
      }
    } else if (b.lit === 1 && b.F - b.t < 2.4) {
      b.lit = 2;
      snd('whoomp1', { x: v.x, z: v.z, ref: 9, max: 130, g: 0.8, rate: 0.8, pri: 4, see: 1 });
      if (me) UI.toast('She is about to go up!  {enter}');
      else if (!PL.on && far(v) < 7) UI.toast('Run!');
    }
    m.soot = Math.max(m.soot, 0.75 * k);
    if (b.t > 1) m.lamp |= back(v) ? 12 : 3;
    if ((b.tick -= dt) < 0) {
      b.tick = 0.1;
      dmWrite(v);
      /* what will fly off is cut out of the model now, one piece at a time, so that the burst itself costs no frame */ const q =
        PARTS[(b.cut = (b.cut ?? -1) + 1)];
      if (q !== undefined) {
        dmPartBox(vbody(v), q);
        if (q > 6 && q < 10) dmBoard(vbody(v), q);
      }
    }
    if (me && b.lit && (b.ouch = (b.ouch ?? 1.6) - dt) < 0) {
      b.ouch = 0.7;
      hurtPlayer(2 + 4 * k, 0, 0, false);
    }
    const A =
        b.spots ||
        (b.spots = [
          [0, 0, 0, 1],
          [0, 0, 0, 1],
          [0, 0, 0, 1],
        ]),
      put = (i, w) => {
        const q = b.K.sp[Math.min(w, b.K.sp.length - 1)];
        A[i][0] = q[0] * S.hw;
        A[i][1] = q[1];
        A[i][2] = q[2] * S.hl;
        A[i][3] = q[3];
      };
    put(0, 0);
    put(1, 0);
    put(2, k > 0.55 ? 1 : 0);
    BLZ.fire(v, {
      x: v.x,
      y: v.y,
      z: v.z,
      yaw: v.yaw,
      vx: v.vx || 0,
      vz: v.vz || 0,
      hw: S.hw,
      hl: S.hl * 0.3,
      h: Math.min(1.2, S.h * 0.6),
      ez: (S.two ? 0 : sx * 0.72) * S.hl,
      k: b.lit ? 0.16 + 0.62 * k : 0,
      smoke: b.lit ? 0.62 + 0.25 * k : 0.45 + (0.2 * b.t) / T1,
      size: b.K.fl,
      wide: 1,
      spots: A,
      li: b.K.li,
      lx: s * sx * S.hl * 0.5,
      lz: c * sx * S.hl * 0.5,
    });
    if (fxr() < dt * 5 * (0.3 + k)) {
      const e = engineAt(v);
      burst('spark', e[0], e[1], e[2], 2);
    }
    if (b.t >= b.F) {
      blowUp(v);
      return 1;
    }
    return b.lit ? 0.25 + 0.5 * k : 0.05;
  }
  /* after: it lies where it fell, burns out, smoulders */
  function shell(v, b, dt) {
    const S = v.S,
      m = dmOf(v),
      rain = GU.uRain.value;
    b.T += dt;
    v.lights = v.sign = 0;
    v.turn = 0;
    hop(v, b, m, dt);
    m.fire = 0;
    m.burn = Math.min(1, m.burn + dt * (b.T < 14 ? 0.045 : 0.004));
    m.soot = 1;
    b.sunk = damp(b.sunk, S.two ? 0 : 1, b.T > 2.5 ? 0.35 : 0, dt);
    if ((b.tick -= dt) < 0) {
      b.tick = b.T < 14 ? 0.25 : 2;
      dmWrite(v);
    }
    const L = (b.k === 'two' ? 13 : 24) * (1 - 0.45 * rain),
      k = b.T < 0.35 ? 0 : (0.55 + 0.45 * smooth(0.35, 2, b.T)) * (1 - smooth(L * 0.45, L, b.T)) * (1 - 0.25 * rain),
      sm = Math.max(k, 0.42 * (1 - smooth(L, L + 24, b.T)));
    if (sm > 0.01) {
      const A = b.sp2 || (b.sp2 = b.K.sp.map(q => [q[0] * S.hw, q[1] * (S.two ? 1 : 0.92), q[2] * S.hl, q[3], 1]));
      BLZ.fire(v, {
        x: v.x,
        y: v.y,
        z: v.z,
        yaw: v.yaw,
        vx: v.vx || 0,
        vz: v.vz || 0,
        hw: S.hw,
        hl: S.hl,
        h: Math.min(S.h, 1.9),
        ez: 0,
        k,
        smoke: sm,
        size: b.K.fl * 1.05,
        wide: b.k === 'two' ? 0.7 : 2,
        spots: A,
        li: b.K.li * 1.25,
        lx: 0,
        lz: 0,
      });
    }
    if (k > 0.3 && fxr() < dt * 7 * k) burst('spark', v.x + rnd(-1, 1) * S.hw, v.y0 + rnd(0.6, 1.3), v.z + rnd(-1, 1) * S.hw, 1);
    /* tyres go off one by one in the heat */ if (!S.two && b.T > 1.6 && b.T < 12 && b.pop < 3 && fxr() < dt * 0.3) {
      const W = dmWheelAt(S),
        i = (fxr() * W.length) | 0;
      b.pop++;
      if (!((b.wg >> i) & 1)) {
        const p = toWorld(v, W[i][0], W[i][1]);
        tyreFx(p[0], v.y0 + 0.25, p[1], 0.8);
      }
    }
    if ((b.note = (b.note || 0) - dt) < 0 && k > 0.25) {
      b.note = 0.5;
      if (NOTICE_()) NOTICE.note('fire', v.x, v.z, { v, sev: 0.8, y: 1 });
    }
    if (b.T > L + 26) {
      ON.delete(v);
    }
    return k;
  }
  const NOTICE_ = () => typeof NOTICE !== 'undefined' && NOTICE.note;
  /* thrown up, turning a little, and down again with a second thud */
  function hop(v, b, m, dt) {
    if (b.h <= 0 && b.vh <= 0) return;
    b.vh -= 9.8 * dt;
    b.h += b.vh * dt;
    if (b.h > 0) {
      m.pitch += b.wp * dt;
      m.roll += b.wr * dt;
      v.yaw += b.wy * dt;
      if (b.g0 === undefined) b.g0 = v.y0;
      v.y0 = b.g0 + b.h;
      v.y = v.y0;
      v.vy = 0;
      return;
    }
    const hit = -b.vh,
      big = hit > 1.6;
    b.h = 0;
    v.y0 = v.y = groundAt(v.x, v.z, (b.g0 ?? v.y0) + 0.5);
    if (v.y0 < -1) v.y0 = v.y = b.g0 ?? 0;
    if (hit > 1) {
      const g = sat(hit / 6),
        d = far(v);
      snd('drop' + ((fxr() * 2) | 0), { x: v.x, z: v.z, ref: 8, max: 130, g: 0.35 + 0.8 * g, pri: 4, see: 1 });
      shake(0.7 * g * sat(1 - d / 32));
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU,
          wet = GU.uWet.value > 0.6;
        BLZ.puff({
          x: v.x + Math.sin(a) * v.S.hw,
          y: v.y0 + 0.2,
          z: v.z + Math.cos(a) * v.S.hl * 0.7,
          vx: Math.sin(a) * rnd(2, 4),
          vy: rnd(0.1, 0.6),
          vz: Math.cos(a) * rnd(2, 4),
          r: 0.25,
          r0: 0.25,
          gr: 0.6,
          T: rnd(1, 1.9),
          s: wet ? 0.8 : 1.6,
          er: 0.6,
          e1: 0.3,
          sh: 0.3,
          dr: 2.6,
          c: wet ? [0.72, 0.74, 0.76] : [0.36, 0.31, 0.25],
          w: 0.7,
        });
      }
      burst('spark', v.x, v.y0 + 0.1, v.z, 12);
    }
    b.vh = big ? hit * 0.24 : 0;
    const rest = big ? 0.45 : 0.16;
    if (v.S.two) {
      /* a two-wheeler ends on its side */ m.pitch *= 0.12;
      v.stand = 0;
      if (!m.fall) {
        m.fall = m.roll < 0 ? -1 : 1;
        m.fv = 0.8;
      }
    } else {
      m.pitch *= rest;
      m.roll *= rest;
    }
    b.wp *= -0.35;
    b.wr *= -0.35;
    b.wy *= 0.4;
    if (!big) {
      b.vh = 0;
      b.wp = b.wr = b.wy = 0;
      b.g0 = undefined;
      if (!v.S.two) {
        m.pitch = clamp(m.pitch, -0.045, 0.045);
        m.roll = clamp(m.roll, -0.05, 0.05);
      }
    }
  }

  const PARTS = [3, 4, 12, 13, 1, 2, 7, 5, 6, 8, 9];
  /* ---------- the burst ---------- */
  {
    const bu = blowUp;
    blowUp = function (v) {
      if (v.S.craft) {
        bu(v);
        const sea = v.S.craft === 'sea',
          g = groundAt(v.x, v.z, v.y + 0.5);
        BLZ.burst(v.x, v.y + (sea ? 0.4 : 0.6), v.z, { size: sea ? 1.15 : 1.7, g: g < -1 ? SEA_Y : g, wet: sea ? 1 : undefined });
        loud(v.x, v.z, v.y, sea ? 1 : 1.3);
        return;
      }
      if (v.blown) return;
      goesUp(v);
    };
  }
  function loud(x, z, y, s) {
    const d = hyp(x - camera.position.x, z - camera.position.z),
      i = (fxr() * 3) | 0;
    snd('blast' + i, {
      x,
      z,
      y,
      ref: 26 * s,
      max: 520,
      g: 1.5 * Math.min(1.15, 0.55 + 0.45 * s),
      rate: rnd(0.95, 1.06) / Math.pow(s, 0.22),
      cat: 'hit',
      pri: 9,
      see: 1,
    });
    if (d > 45) snd('blastfar' + ((fxr() * 2) | 0), { x, z, ref: 60, max: 900, g: 0.8 * s, cat: 'far', pri: 6, see: 1 });
    /* the street answers: the houses opposite, then the ones at the end of it */ for (const [a, r, g] of [
      [0.17, 22, 0.26],
      [0.38, 60, 0.17],
      [0.71, 120, 0.11],
    ]) {
      const q = fxr() * TAU;
      snd('blastfar' + ((fxr() * 2) | 0), {
        x: x + Math.sin(q) * r,
        z: z + Math.cos(q) * r,
        ref: 26,
        max: 420,
        g: g * 2 * s,
        at: a,
        cat: 'far',
        pri: 3,
        see: 1,
        rate: rnd(0.95, 1.2),
      });
    }
    snd('glassrain' + ((fxr() * 2) | 0), { x, z, y, ref: 7, max: 80, g: 0.8 * Math.min(1, s), at: 0.25, pri: 3, see: 1 });
  }
  function goesUp(v) {
    const b = v.bl || (begin(v), v.bl),
      S = v.S,
      K = KIND[b.k].s ? b.K : KIND.car,
      m = dmOf(v),
      me = PL.on === v,
      x = v.x,
      z = v.z,
      y0 = v.y0,
      s = K.s,
      wet = GU.uWet.value,
      d = far(v),
      c = Math.cos(v.yaw),
      sn = Math.sin(v.yaw);
    v.wrecked = true;
    v.blown = v.dead = v.noEnter = true;
    v.hp = 0;
    b.T = 0;
    m.boom = 1;
    m.fire = 0;
    m.burn = Math.max(m.burn, 0.5);
    m.soot = 1;
    m.lamp |= 31;
    m.want.fill(0);
    ON.add(v);
    N.last.push(GAME.t);
    if (N.last.length > 12) N.last.shift();
    BLZ.burst(x, y0 + (b.k === 'bus' ? 0.5 : 0), z, {
      size: s,
      g: Math.max(0, groundAt(x, z, y0 + 0.5)),
      wet,
      yaw: v.yaw,
      bits: 10 + 5 * s,
    });
    if (S.hl > 3)
      /* the long ones go off twice */ for (const q of [-0.55, 0.6])
        BLZ.later(0.16 + 0.22 * fxr(), () =>
          BLZ.burst(x + sn * S.hl * q, y0 + 0.6, z + c * S.hl * q, { size: s * 0.72, g: y0, wet, yaw: v.yaw, bits: 6 }),
        );
    loud(x, z, y0 + 1, s);
    const near = sat(1 - d / (55 * Math.sqrt(s)));
    shake(1.35 * near);
    if (d < 26) GAME.hitstop = Math.max(GAME.hitstop, 0.05);
    if (SND.deaf && d < 13) SND.deaf(sat(1.25 - d / 13) * (me ? 1 : 0.9));
    /* the sheet metal swells outwards from the inside, what hangs on a hinge flies */ if (!S.two) {
      const old = m.hit
          .slice()
          .sort((p, q) => q.d - p.d)
          .slice(0, 3),
        H = Math.min(S.h, 2.4),
        blow = [
          [S.hw, 0.62 * H * 0.6 + 0.2, 0, 1, 0, 0, 0.13, 0.9],
          [-S.hw, 0.62 * H * 0.6 + 0.2, -0.1, -1, 0, 0, 0.13, 0.9],
          [0, S.h, -0.1 * S.hl, 0, 1, 0, 0.15, 1.0],
          [0, 0.75, (back(v) ? -1 : 1) * S.hl * 0.7, 0, 1, 0, 0.1, 0.7],
        ];
      m.hit = old
        .concat(blow.map(q => ({ x: q[0], y: q[1], z: q[2], dx: q[3], dy: q[4], dz: q[5], d: q[6] * rnd(0.7, 1.3), r: q[7], wide: true })))
        .slice(0, 8);
      m.n = m.hit.length;
      m.pitch = clamp(m.pitch, -0.05, 0.05);
    }
    /* a bus has forty windows: they go in six quick handfuls */ dmMeta(vbody(v)).panes.forEach((P, i, L) => {
      if (m.pane[P.k - 1] > 2) return;
      P.a = P.a || 0.1;
      const go = () => {
        if (v.dm === m) hush(() => dmPane(v, P, 3, 0, 0, 0, 0));
      };
      if (L.length < 14 || i % 6 === 0) go();
      else BLZ.later((i % 6) * 0.035, go);
    });
    const from = DM.junk.length;
    for (const q of PARTS) if (!((m.gone >> q) & 1) && fxr() < (q < 5 ? 0.92 : 0.7)) dmLose(v, q, 14);
    if (S.two && S.carry && v.freight !== -1) {
      dmLose(v, 0, 16, 0, S.carry[v.freight || 0]);
      m.load = v.freight || 0;
      v.freight = -1;
    }
    for (let i = Math.max(0, from - 4); i < DM.junk.length; i++) {
      const J = DM.junk[i];
      if (J.t > 0 || J.hot !== undefined) continue;
      const ax = J.x - x,
        az = J.z - z,
        l = hyp(ax, az) || 1,
        w = rnd(3.5, 8.5),
        up = J.y > y0 + 0.8 ? rnd(7, 12) : rnd(3, 7);
      J.vx = (ax / l) * w + rnd(-1.5, 1.5);
      J.vz = (az / l) * w + rnd(-1.5, 1.5);
      J.vy = up;
      J.w.multiplyScalar(1.6);
      J.hot = 1;
      J.e = 0;
      J.life = 70;
    }
    if (!S.two) looseWheels(v, b, S);
    dmWrite(v);
    /* off the ground */ b.vh = (b.k === 'two' ? 5.2 : b.k === 'auto' ? 4.9 : b.k === 'car' ? 4.3 : 2.0) * rnd(0.88, 1.12);
    b.h = 0.01;
    b.g0 = y0;
    const tw = b.k === 'car' || b.k === 'auto' ? 1 : b.k === 'two' ? 1.8 : 0.25;
    b.wp = (back(v) ? 1 : -1) * rnd(0.25, 0.75) * tw;
    b.wr = rnd(-0.7, 0.7) * tw;
    b.wy = rnd(-0.55, 0.55) * tw;
    v.vx = (v.vx || 0) * 0.4;
    v.vz = (v.vz || 0) * 0.4;
    if (v.ai !== 'player' && v.ai !== 'parked') v.ai = 'parked';
    v.driver = null;
    v.siren = 0;
    if (v === GAME.taxi) v.keep = false;
    if (!v.keep && v.left === undefined) v.left = 0;
    scorch(x, z, y0, 2.35 * s + 0.5, v.yaw);
    if (me) {
      exitVehicle(true);
      PL.inv = 0;
      {
        const ax = PL.x - x,
          az = PL.z - z,
          l = hyp(ax, az) || 1;
        hurtPlayer(400, (ax / l) * 8, (az / l) * 8, true);
      }
    }
    bang(x, y0 + 0.8, z, { r: C.reach * Math.pow(s, 0.7), s, v, me });
    /* an accident is not a crime; ramming somebody until he burns is one, and so is a bomb */ if (v.bombed > GAME.t - 40)
      addHeat(0.9, 'fire');
    else if (!me && v.byYou > GAME.t - 25 && v.ai !== 'mine') addHeat(0.6, 'trouble');
    if (me || v === GAME.taxi) UI.toast('Your ride is gone');
  }
  /* the push: people go over, vehicles shift, glass breaks, alarms start, loose things tumble */
  function bang(x, y, z, o) {
    const r = o.r,
      s = o.s || 1,
      D = q => hyp(q.x - x, q.z - z);
    for (const p of PEDS) {
      const d = D(p);
      if (d > r + 1.5 || p.st === 'down' || p.friend || (p.hold && !p.foe) || p.gone || Math.abs(p.y - y) > 4) continue;
      const k = 1 - d / (r + 1.5),
        nx = (p.x - x) / (d || 1),
        nz = (p.z - z) / (d || 1);
      if (p.st === 'sit') p.y = CURB;
      if (d < r) {
        if (p.foe || p.cop) hitPed(p, 90 * k, nx, nz, 3 + 6 * k, 'fire');
        const v = 3.4 + 6.5 * k;
        if (p.st !== 'down') topple(p, nx * v, nz * v, 3 + 9 * k + rng() * 3);
        p.vx = nx * v;
        p.vz = nz * v;
        if (!(p.foe && p.hp <= 0)) {
          p.ko = k > 0.62 ? 24 + rng() * 14 : 3.5 + 9 * k + rng() * 2;
          p.hp = Math.max(p.hp, 12);
        }
        p.ro = { v: o.v, t: 0, awake: k < 0.7, sp: 6 + 6 * k, up: (2.2 + 2.6 * k) / 90 };
        if (typeof armDye === 'function') armDye(p, [0.03, 0.026, 0.023], 0.25 + 0.65 * k);
        if (rng() < 0.6) SND.shout(p);
      } else hitPed(p, 4, nx, nz, 3, 'fire');
    }
    vehiclesNear(x, z, C.push * Math.sqrt(s) + 3, q => {
      if (q === o.v || q.S.craft) return;
      const e = nearestOn(q, x, z),
        d = hyp(e[0] - x, e[1] - z),
        R = C.push * Math.sqrt(s);
      if (d > R) return;
      const k = 1 - d / R,
        l = D(q) || 1,
        nx = (q.x - x) / l,
        nz = (q.z - z) / l,
        M = Math.max(0.3, q.H.mass);
      const own = q === PL.on;
      q.byYou = (o.v && o.v.byYou) || q.byYou;
      if (o.v && o.v.bombed) q.bombed = GAME.t;
      struck(q, e[0], e[1], nx, nz, 3 + 9 * k * Math.min(1.3, s), 'blast');
      let br = 0;
      if (!q.S.two)
        hush(() => {
          for (const P of dmMeta(vbody(q)).panes)
            if (rng() < k * 1.5) {
              const m = dmOf(q),
                side = P.pts[0] * inFrame(q, x, z)[0] + P.pts[2] * inFrame(q, x, z)[1];
              if (m.pane[P.k - 1] < 2 && (side > 0 || k > 0.6)) {
                br = 1;
                dmPane(q, P, P.lam ? 1 : 3, P.pts[0], P.pts[1], P.pts[2], 9, P.lam ? 0 : 9);
              }
            }
        });
      if (br) snd('glass' + ((fxr() * 4) | 0), { x: q.x, z: q.z, ref: 5, max: 70, g: 0.8, at: 0.04 + fxr() * 0.15, see: 1 });
      if (q.dm) dmWrite(q);
      const f = Math.min(7, (6.2 * k * s) / M);
      q.vx = (q.vx || 0) + nx * f;
      q.vz = (q.vz || 0) + nz * f;
      q.rv = (q.rv || 0) + (rng() - 0.5) * 2.4 * k;
      if (own) {
        q.hp = Math.max(1, q.hp - 26 * k);
        hurtPlayer(20 * k, 0, 0, false);
      } else {
        q.w = (q.w || 0) + (rng() - 0.5) * 3 * k;
        if (q.ai === 'lane') {
          q.ai = 'dyn';
          q.dt = 0;
        }
        if (q.S.two && q.driver && k > 0.25) throwRider(q, -nx, -nz, 6 + 4 * k);
        else if (q.driver && k > 0.35 && q.ai !== 'chase' && q.ai !== 'rocky' && q.ai !== 'player') driverOut(q);
      }
      if (o.v && !own && !spared(q) && d < 2.6 * Math.sqrt(s) && kindOf(q) !== 'none' && room() && rng() < 0.62)
        N.soon.push([q, GAME.t + 1.6 + rng() * 3]);
    });
    if (typeof ITEMS !== 'undefined')
      for (const t of ITEMS.list.slice()) {
        const d = D(t);
        if (d > r) continue;
        if (IT[t.k].brk === 1 && typeof smashItem === 'function') smashItem(t);
        else {
          t.fly = true;
          t.vx = ((t.x - x) / (d || 1)) * 5;
          t.vz = ((t.z - z) / (d || 1)) * 5;
          t.vy = 3.5;
          t.w = 6;
        }
      }
    for (const p of PROPS)
      if (Math.abs(p.x - x) < r + 1 && Math.abs(p.z - z) < r + 1) {
        const d = D(p);
        if (d < r + 1) knock(p, ((p.x - x) / (d || 1)) * 9 * (1.1 - d / (r + 2)), ((p.z - z) / (d || 1)) * 9 * (1.1 - d / (r + 2)));
      }
    if (!PL.on && !PL.dead && !o.me) {
      const d = Math.hypot(PL.x - x, (PL.y + 1 - y) * 0.6, PL.z - z),
        R = 11 * Math.sqrt(s);
      if (d < R) {
        const k = 1 - d / R,
          nx = PL.x - x,
          nz = PL.z - z,
          l = hyp(nx, nz) || 1,
          v = 3 + 7 * k;
        /* thrown and hurt, but whoever was outside lives */ hurtPlayer(
          Math.min(Math.max(0, PL.hp - 7) / Math.max(0.05, tune.damage_taken), 82 * Math.pow(k, 1.25)),
          (nx / l) * v,
          (nz / l) * v,
          k > 0.22,
        );
        if (PL.person.st === 'down') PL.person.ro = { v: o.v, t: 0, awake: true, sp: 8, up: (2 + 2.4 * k) / 90 };
        if (typeof armDye === 'function' && k > 0.35) armDye(PL.person, [0.03, 0.026, 0.023], 0.35 * k + 0.1);
      }
    }
    if (typeof armAlarm === 'function')
      vehiclesNear(x, z, 45, q => {
        if (D(q) < 42) armAlarm(q, 8 + rng() * 6);
      });
    if (typeof armStartle === 'function') armStartle(x, z, 42);
    else scare(x, z, 42);
  }
  /* bursts in the last half minute: past the limit fire no longer jumps from one to the next */ const room = () => {
    let n = 0;
    for (const t of N.last) if (GAME.t - t < 30) n++;
    for (const v of ON) if (v.bl && v.bl.T < 0 && v.bl.K.s) n++;
    return n < C.chain;
  };
  function heat() {
    for (let i = N.soon.length - 1; i >= 0; i--) {
      const [q, t] = N.soon[i];
      if (q.gone || q.wrecked) N.soon.splice(i, 1);
      else if (GAME.t > t) {
        N.soon.splice(i, 1);
        if (q !== PL.on) ignite(q, 0.9);
      }
    }
    for (const v of ON) {
      const b = v.bl;
      if (!b || !b.K.s || !(b.T < 0 ? b.lit && b.t > 3 : b.T < 16) || far(v) > 120) continue;
      vehiclesNear(v.x, v.z, v.S.hl + 6, q => {
        if (q === v || q.wrecked || q.S.craft || spared(q) || kindOf(q) === 'none') return;
        const a = nearestOn(q, v.x, v.z),
          e = nearestOn(v, a[0], a[1]),
          g = hyp(a[0] - e[0], a[1] - e[1]);
        if (g > 1.5) return;
        q.cook = (q.cook || 0) + 0.5 * (1 - g / 2);
        if (q.cook > 3.5 && room()) {
          q.hp = Math.max(0, q.hp - 7.5);
          if (q === PL.on && !(GAME.t < q.warnT)) {
            q.warnT = GAME.t + 6;
            UI.toast('Too close to the fire');
          }
          if (q.hp <= 0) ignite(q, 0.85);
        }
      });
      /* a hot shell is no place to stand */ if (!PL.on && !PL.dead && b.T >= 0 && b.T < 14) {
        const a = nearestOn(v, PL.x, PL.z),
          g = hyp(a[0] - PL.x, a[1] - PL.z);
        if (g < 0.75 && Math.abs(PL.y - v.y0) < 2 && PL.person.st !== 'down' && PL.hp > 14) hurtPlayer(5, PL.x - v.x, PL.z - v.z, false);
      }
    }
  }

  /* ---------- a water tanker does not burn: it empties itself on the road, and puts out what burns beside it ---------- */
  function spill(v, b, dt) {
    const S = v.S;
    b.t += dt;
    v.dead = v.noEnter = true;
    v.lights = v.sign = 0;
    const T = 15,
      k = sat((T - b.t) / 5) * sat(b.t * 2);
    if (b.t < 0.1) {
      snd('plunge0', { x: v.x, z: v.z, ref: 8, max: 90, g: 1, see: 1 });
      if (v === PL.on) UI.toast('The tank has burst. She is done  {enter}');
    }
    if (k <= 0) {
      ON.delete(v);
      return;
    }
    b.a = (b.a || 0) + dt * 34 * k;
    const g = Math.max(-1, groundAt(v.x, v.z, v.y0 + 0.5));
    while (b.a > 1) {
      b.a--;
      const sd = b.seed > 4.5 ? 1 : -1,
        p = dmWorld(v, sd * S.hw * 0.9, rnd(0.9, 1.7), rnd(-0.9, 0.2) * S.hl),
        c = Math.cos(v.yaw) * sd,
        s = -Math.sin(v.yaw) * sd,
        q = rnd(2.4, 4.6) * (0.4 + 0.6 * k);
      BLZ.puff({
        x: p[0],
        y: p[1],
        z: p[2],
        vx: c * q,
        vy: rnd(-0.3, 0.9),
        vz: s * q,
        r: 0.16,
        r0: 0.16,
        gr: 0.62,
        T: rnd(0.7, 1.1),
        s: 2.2,
        s1: 0.1,
        er: 0.7,
        e1: 0.25,
        sh: 0.3,
        dr: 0.5,
        bu: -9,
        c: [0.62, 0.67, 0.7],
        w: 1,
        gy: g,
        flat: 1,
      });
    }
    if (fxr() < dt * 9 * k) burst('splash', v.x + rnd(-2, 2), g, v.z + rnd(-2, 2), 2);
    if ((b.sn = (b.sn || 0) - dt) < 0) {
      b.sn = 0.5;
      snd('gr_puddle' + ((fxr() * 4) | 0), { x: v.x, z: v.z, ref: 6, max: 60, g: 0.9 * k, rate: 0.6, see: 1, cat: 'water' });
    }
    pour(v.x + Math.cos(v.yaw) * (b.seed > 4.5 ? 1 : -1) * 2, v.z - Math.sin(v.yaw) * (b.seed > 4.5 ? 1 : -1) * 2, v.y0, b, dt);
    for (const q of ON) if (q !== v && q.bl && q.bl.T >= 0 && far(q, v.x, v.z) < 8) q.bl.T += dt * 3.5 * k;
  }

  /* ---------- wheels that run on by themselves ---------- */
  const _wq = new THREE.Quaternion(),
    _wq2 = new THREE.Quaternion(),
    _wv = new V3(),
    _wu = new V3(1, 1, 1);
  function looseWheels(v, b, S) {
    const L = dmWheelAt(S),
      n = b.k === 'car' ? 2 : b.k === 'auto' ? 1 : 2,
      pick = L.map((_, i) => i)
        .sort(() => fxr() - 0.5)
        .slice(0, n);
    for (const i of pick) {
      const W = VR.wheels[S.wheel + '+'] || VR.wheels[S.wheel];
      if (!W) return;
      if (WH.length > 7) dropWheel(WH[0]);
      b.wg |= 1 << i;
      const p = toWorld(v, L[i][0], L[i][1]),
        g = new THREE.BufferGeometry(),
        src = W.m.geometry;
      for (const k of SHARED) g.setAttribute(k, src.attributes[k]);
      g.setIndex(src.index);
      g.boundingSphere = new THREE.Sphere(new V3(), 2);
      const st = new THREE.InstancedBufferAttribute(new Float32Array(4), 4);
      g.setAttribute('aState', st);
      const im = new THREE.InstancedMesh(g, MAT.veh, 1);
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1]), 3);
      im.frustumCulled = false;
      im.castShadow = true;
      im.receiveShadow = true;
      im.customDepthMaterial = MAT.vdepth;
      im.layers.set(LAYER_DYN);
      scene.add(im);
      const a = v.yaw + (L[i][1] > 0 ? 0 : PI) + rnd(-0.8, 0.8),
        q = rnd(4.5, 9);
      st.setXYZW(0, 1, -1, lifeOf(v), -2 * (v.dm ? v.dm.row : 0));
      WH.push({
        im,
        v,
        r: S.wr,
        k: S.wr / W.r,
        w: W.w || 0.2,
        x: p[0],
        y: v.y0 + S.wr,
        z: p[1],
        vx: Math.sin(a) * q + (v.vx || 0),
        vy: rnd(2.5, 6),
        vz: Math.cos(a) * q + (v.vz || 0),
        yaw: a,
        sp: 0,
        an: 0,
        le: rnd(-0.25, 0.25),
        vl: rnd(-0.6, 0.6),
        t: 0,
        down: 0,
        e: 0,
      });
    }
  }
  function dropWheel(w) {
    const i = WH.indexOf(w);
    if (i >= 0) WH.splice(i, 1);
    scene.remove(w.im);
    for (const n of SHARED) w.im.geometry.deleteAttribute(n);
    w.im.geometry.setIndex(null);
    w.im.geometry.dispose();
    w.im.dispose();
  }
  function rollWheels(dt) {
    for (let i = WH.length - 1; i >= 0; i--) {
      const w = WH[i];
      w.t += dt;
      if (w.t > 70 || hyp(w.x - camera.position.x, w.z - camera.position.z) > 190) {
        dropWheel(w);
        continue;
      }
      const v0 = hyp(w.vx, w.vz),
        lie = Math.abs(w.le) > 1.35,
        hc = Math.max(0.08, w.r * Math.abs(Math.cos(w.le)) + 0.06 * Math.abs(Math.sin(w.le)));
      if (w.still) {
      } else {
        w.vy -= 9.8 * dt;
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        w.z += w.vz * dt;
        const g = Math.max(groundAt(w.x, w.z, w.y), -3);
        if (w.y < g + hc) {
          if (w.vy < -1.8) {
            w.vy *= -0.42;
            w.vl += rnd(-0.8, 0.8);
            snd('sh_rubber' + ((fxr() * 4) | 0), { x: w.x, z: w.z, ref: 4, max: 40, g: 0.7, rate: 0.5, see: 1, cat: 'step', pri: 1 });
          } else w.vy = 0;
          w.y = Math.max(w.y, g + hc);
          const f = Math.exp(-(lie ? 5 : 0.42) * dt);
          w.vx *= f;
          w.vz *= f;
          /* it stands as long as it rolls fast enough, then it wobbles and falls */ if (!lie) {
            w.vl += (Math.sin(w.le) * 5.5 - w.le * v0 * v0 * 0.55 - w.vl * 0.5) * dt;
            w.yaw += ((w.le * 9.8) / Math.max(2.5, v0)) * dt * 0.8;
            const s = Math.sin(w.yaw),
              c = Math.cos(w.yaw),
              q = 1 - Math.exp(-6 * dt);
            w.vx += (s * v0 - w.vx) * q;
            w.vz += (c * v0 - w.vz) * q;
          } else {
            w.vl *= Math.exp(-9 * dt);
            w.le = Math.sign(w.le) * Math.min(1.5708, Math.abs(w.le) + dt * 2);
            if (v0 < 0.06) w.still = 1;
          }
        }
        w.le = clamp(w.le + w.vl * dt, -1.5708, 1.5708);
        w.an += (v0 / w.r) * dt;
        w.x0 = w.x;
        if (hitWall(w)) {
          w.vx *= 0.55;
          w.vz *= 0.55;
        }
      }
      _wq.setFromAxisAngle(_wv.set(1, 0, 0), w.an);
      _wq2.setFromAxisAngle(_wv.set(0, 0, 1), w.le);
      _wq.premultiply(_wq2);
      _wq2.setFromAxisAngle(_wv.set(0, 1, 0), w.yaw);
      _wq.premultiply(_wq2);
      _jm.compose(_wv.set(w.x, w.y, w.z), _wq, _wu.set(w.k, w.k, w.k));
      w.im.instanceMatrix.array.set(_jm.elements);
      w.im.instanceMatrix.needsUpdate = true;
    }
  }
  const hitWall = w => {
    for (const i of solidsNear(w.x, w.z, w.r))
      if (w.y - w.r < SOLID.h[i] - 0.1 && circleSolid(w.x, w.z, w.r * 0.8, i)) {
        w.x += _hit.x * _hit.d;
        w.z += _hit.z * _hit.d;
        const n = w.vx * _hit.x + w.vz * _hit.z;
        if (n < 0) {
          w.vx -= 1.5 * n * _hit.x;
          w.vz -= 1.5 * n * _hit.z;
          w.yaw = Math.atan2(w.vx, w.vz);
        }
        return true;
      }
    return false;
  };
  /* what has flown off smokes in the air, and burning wheels leave a thin line */
  function trails(dt) {
    for (const J of DM.junk)
      if (J.hot > 0) {
        J.hot -= dt * (J.rest > 0 ? 0.5 : 0.28);
        if ((J.e -= dt) > 0) continue;
        const air = J.vy > 0.3 || J.vy < -0.3;
        J.e = air ? 0.05 : 0.32;
        BLZ.puff({
          x: J.x,
          y: J.y,
          z: J.z,
          vx: J.vx * 0.12,
          vy: air ? 0.3 : 0.8,
          vz: J.vz * 0.12,
          r: 0.13,
          r0: 0.13,
          gr: 0.42,
          T: rnd(0.9, 1.7),
          h: air ? 0.75 * J.hot : 0.35 * J.hot,
          hc: 4,
          s: air ? 2.4 : 1.2,
          er: 0.62,
          e1: 0.3,
          sh: 0.25,
          dr: 1.2,
          bu: 0.5,
        });
      }
    for (const w of WH)
      if (w.t < 4 && (w.e -= dt) < 0) {
        w.e = 0.07;
        BLZ.puff({
          x: w.x,
          y: w.y,
          z: w.z,
          vy: 0.7,
          r: 0.12,
          r0: 0.12,
          gr: 0.4,
          T: rnd(0.8, 1.4),
          h: 0.7 * (1 - w.t / 4),
          hc: 4,
          s: 2,
          er: 0.62,
          e1: 0.3,
          sh: 0.25,
          dr: 1.2,
          bu: 0.5,
        });
      }
  }
  /* a shell without its wheels, on rims without rubber */
  {
    const vd = vrDraw;
    vrDraw = function (v, ...a) {
      const b = v.bl;
      if (v.S.craft || (!(b && (b.wg || b.sunk > 0.01)) && !v.flat)) return vd(v, ...a);
      const S = v.S,
        w = S.wheels,
        r = S.wr,
        y = v.y,
        p = v.pitch,
        q = v.roll;
      if (b && b.wg) {
        const L =
          S.wheels ||
          (S.three
            ? [
                [0, S.wb[0], 1],
                [S.tr, S.wb[1], 0],
                [-S.tr, S.wb[1], 0],
              ]
            : [
                [S.tr, S.wb[0], 1],
                [-S.tr, S.wb[0], 1],
                [S.tr, S.wb[1], 0],
                [-S.tr, S.wb[1], 0],
              ]);
        S.wheels = L.filter((_, i) => !((b.wg >> i) & 1));
        let lx = 0,
          lz = 0;
        L.forEach((e, i) => {
          if ((b.wg >> i) & 1) {
            lx += Math.sign(e[0]);
            lz += Math.sign(e[1]);
          }
        });
        /* the corner without a wheel is on the ground */ if (b.h <= 0) {
          v.roll = q + clamp(-lx, -1.2, 1.2) * Math.atan2(r * 0.55, S.tr * 2) * 0.8;
          v.pitch = p + clamp(lz, -1.2, 1.2) * Math.atan2(r * 0.55, S.wb[0] - S.wb[1]) * 0.8;
          v.y -= r * 0.16;
        }
      }
      if (b && b.sunk > 0.01) {
        S.wr = r * (1 - 0.26 * b.sunk);
        v.y -= r * 0.24 * b.sunk;
      }
      if (v.flat && v.tyre && !S.two)
        tyresOf(v).forEach((e, i) => {
          if (v.tyre[i]) {
            v.roll += (e[0] > 0 ? -1 : e[0] < 0 ? 1 : 0) * 0.022;
            v.pitch += (e[1] > 0 ? 1 : -1) * 0.009;
            v.y -= 0.012;
          }
        });
      try {
        vd(v, ...a);
      } finally {
        S.wheels = w;
        S.wr = r;
        v.y = y;
        v.pitch = p;
        v.roll = q;
      }
    };
  }

  /* ---------- tyres ---------- */
  const tyresOf = v => {
    const S = v.S;
    return S.two
      ? [
          [0, S.wb[0]],
          [0, S.wb[1]],
        ]
      : S.three
        ? [
            [0, S.wb[0]],
            [S.tr, S.wb[1]],
            [-S.tr, S.wb[1]],
          ]
        : [
            [S.tr, S.wb[0]],
            [-S.tr, S.wb[0]],
            [S.tr, S.wb[1]],
            [-S.tr, S.wb[1]],
          ];
  };
  function tyreFx(x, y, z, g = 1) {
    snd('tyrepop' + ((fxr() * 2) | 0), { x, z, y, ref: 9, max: 140, g, pri: 5, see: 1 });
    for (let i = 0; i < 12; i++) {
      const a = fxr() * TAU,
        q = rnd(2, 6);
      dmChip([x, y, z], [Math.sin(a) * q, rnd(2, 5.5), Math.cos(a) * q], [0.016, 0.016, 0.017], rnd(0.03, 0.075), 0.16);
    }
    for (let i = 0; i < 4; i++)
      BLZ.puff({
        x,
        y,
        z,
        vx: rnd(-2, 2),
        vy: rnd(0.2, 1.2),
        vz: rnd(-2, 2),
        r: 0.14,
        r0: 0.14,
        gr: 0.7,
        T: rnd(0.6, 1.1),
        s: 1.5,
        er: 0.6,
        e1: 0.3,
        sh: 0.35,
        dr: 2.4,
        c: [0.42, 0.4, 0.38],
        w: 1,
      });
  }
  function tyre(v, i = 0) {
    if (!v || v.S.craft || v.S.push) return false;
    const W = tyresOf(v);
    if (!W[i] || (v.tyre && v.tyre[i])) return false;
    if (typeof burstTyre === 'function') {
      if (!burstTyre(v, i)) return false;
    } else {
      v.tyre = v.tyre || W.map(() => 0);
      v.tyre[i] = 1;
      v.flat = 1;
      v.hp = Math.min(v.hp, 97);
      if (v === PL.on) {
        shake(0.7);
        UI.toast('Tyre burst!');
      }
    }
    const p = toWorld(v, W[i][0], W[i][1]);
    tyreFx(p[0], v.y0 + 0.25, p[1]);
    return true;
  }
  /* without the police file: a burst tyre pulls to its side, holds the speed down, and the rim strikes sparks */
  HOOK.load.push(() => {
    if (typeof burstTyre === 'function') return;
    const dv = driveVeh;
    driveVeh = function (v, thr, brk, st, hb, dt) {
      const T = v.tyre;
      if (!T) return dv(v, thr, brk, st, hb, dt);
      if (v.hp >= 99) {
        v.tyre = null;
        v.flat = 0;
        return dv(v, thr, brk, st, hb, dt);
      }
      const W = tyresOf(v),
        sp = Math.abs(v.v);
      let n = 0,
        pull = 0;
      T.forEach((f, i) => {
        if (!f) return;
        n++;
        pull += Math.sign(W[i][0]) * (W[i][1] > 0 ? 1 : 0.45);
        if (sp > 5 && fxr() < sp * dt * 1.1) {
          const p = toWorld(v, W[i][0], W[i][1]);
          burst('spark', p[0], v.y0 + 0.06, p[1], 2, 0, 0);
        }
      });
      const lim = v.S.two ? 11 : Math.max(8, 19 - 3.4 * n);
      if (sp > lim) {
        thr = 0;
        brk = Math.max(brk, v.v > 0 ? sat((sp - lim) / 14) : 0);
      }
      return dv(
        v,
        thr * (1 - 0.1 * n),
        brk,
        clamp(st + sat(sp / 9) * (pull * 0.16 + (n ? 0.07 * Math.sin(GAME.t * 11) : 0)), -1, 1),
        hb,
        dt,
      );
    };
  });
  {
    const mv = mendVehicle;
    mendVehicle = function (v) {
      mv(v);
      if (!v) return;
      if (v.bl) {
        ON.delete(v);
        v.bl = null;
        v.cook = 0;
      }
      v.fuse = 0;
      if (v.tyre) {
        v.tyre = null;
        v.flat = 0;
      }
    };
  }

  /* ---------- driving it: a burning engine gives nothing any more and she rolls to a stop ---------- */
  {
    const pd = playerDrive;
    playerDrive = function (dt) {
      const v = PL.on;
      if (v && v.wrecked && !v.S.craft) {
        IN.thr = 0;
        if (Math.abs(v.v) > 1.5) {
          IN.brk = Math.max(IN.brk, 0.55);
        }
      }
      pd(dt);
    };
  }
  /* whose doing it was: what you rammed or beat within the last seconds counts as yours */
  {
    const cr = crash;
    crash = function (a, b) {
      N.pair = [a, b];
      let r;
      try {
        r = cr(a, b);
      } finally {
        N.pair = null;
      }
      if (r > 2 && (a === PL.on || b === PL.on)) a.byYou = b.byYou = GAME.t;
      return r;
    };
    const sv = smashVehicle;
    smashVehicle = function (a) {
      const h = sv(a);
      if (h)
        vehiclesNear(PL.x, PL.z, 6, v => {
          if (v.smash) v.byYou = GAME.t;
        });
      return h;
    };
  }
  /* the festival bombs: a big one going off against a car lights it */
  HOOK.load.push(() => {
    if (typeof ZAP === 'undefined' || !ZAP.bang) return;
    const f = ZAP.bang;
    ZAP.bang = (x, z, v = 1) => {
      f(x, z, v);
      if (v < 0.9 || !GAME.on) return;
      const you = typeof WPN !== 'undefined' && (WPN.cur === 'sutli' || WPN.last === 'sutli') && hyp(PL.x - x, PL.z - z) < 60;
      let best = null,
        bd = 2.3;
      vehiclesNear(x, z, 8, q => {
        if (q.wrecked || q.S.craft || spared(q) || kindOf(q) === 'none') return;
        const e = nearestOn(q, x, z),
          d = hyp(e[0] - x, e[1] - z);
        if (you && d < 4) q.byYou = q.bombed = GAME.t;
        if (d < bd) {
          bd = d;
          best = q;
        }
      });
      if (best && room() && rng() < 1.15 - bd * 0.35) ignite(best, 0.7);
    };
  });

  /* ---------- the mark on the road: soot in streaks, ash in the middle, oil that ran out. It stays. A grid of points that follows road and kerb ---------- */
  const MG = 11,
    MM = 9;
  HOOK.load.push(() => {
    const nv = MG * MG * MM,
      g = new THREE.BufferGeometry(),
      at = (n, k) => {
        const a = new THREE.BufferAttribute(new Float32Array(nv * k), k);
        a.setUsage(THREE.DynamicDrawUsage);
        g.setAttribute(n, a);
        return a;
      };
    at('position', 3);
    at('uv', 2);
    at('aM', 3);
    const no = new Float32Array(nv * 3);
    for (let i = 1; i < no.length; i += 3) no[i] = 1;
    g.setAttribute('normal', new THREE.BufferAttribute(no, 3));
    const I = [];
    for (let q = 0; q < MM; q++)
      for (let j = 0; j < MG - 1; j++)
        for (let i = 0; i < MG - 1; i++) {
          const a = q * MG * MG + j * MG + i;
          I.push(a, a + MG, a + 1, a + 1, a + MG, a + MG + 1);
        }
    g.setIndex(I);
    g.setDrawRange(0, 0);
    const m = patch(
      std({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }),
      'scorch',
      {
        vp: 'attribute vec3 aM; varying vec3 vM; varying vec2 vQ;',
        vb: 'vM=aM; vQ=uv;',
        fp: 'varying vec3 vM; varying vec2 vQ;',
        map: `float r_=length(vQ),a_=atan(vQ.y,vQ.x+(abs(vQ.x)<1e-4?1e-4:0.)); vec4 n1=texture2D(uNoise,vWPos.xz/5.3+vM.x),n2=texture2D(uNoise,vWPos.xz/1.1+vM.x*3.),st_=textureLod(uNoise,vec2(a_*.636620+vM.x*7.,r_*.16+vM.x),1.),s2_=textureLod(uNoise,vec2(a_*2.069014+vM.x*3.,r_*.10+vM.x*5.),1.); float wet_=vM.z,ed=r_+(n1.r-.5)*.66+((st_.g-.5)*.46+(s2_.r-.5)*.26)*smoothstep(.15,.9,r_)+(n2.g-.5)*.26+(n2.a-.5)*.10; float soot=(1.-smoothstep(.36,.98,ed))*(.86+.30*n2.r)*(1.-smoothstep(.90,1.,r_)); /* ash, and a pale burnt ring where the tar has boiled */ float ash=smoothstep(.50,.72,n2.g*.62+n1.g*.38)*(1.-smoothstep(.10,.52,ed))*(.35+.65*n2.a); vec2 oq=vQ-vec2(sin(vM.x*40.),cos(vM.x*40.))*.30; float oil=1.-smoothstep(.16,.23,length(oq*vec2(1.,1.5))+(n1.g-.5)*.34+(n2.b-.5)*.07); vec3 sc_=mix(vec3(.0105,.0095,.0085),vec3(.085,.080,.074),ash*.8); sc_=mix(sc_,vec3(.004,.0042,.005),oil); float al_=clamp(max(soot*.93,oil*.96),0.,1.)*vM.y; if(wet_>.5){ float w_=1.-smoothstep(.62,.95,r_+(n1.r-.5)*.5+(n2.g-.5)*.10); sc_=vec3(.018,.020,.021); al_=w_*.62*vM.y; oil=1.; } diffuseColor=vec4(sc_,al_);`,
        rough: 'roughnessFactor=mix(mix(.96,.62,uWet),wet_>.5?.05:.13,oil);',
      },
    );
    const M = (N.mk = new THREE.Mesh(g, m));
    M.frustumCulled = false;
    M.receiveShadow = true;
    M.renderOrder = 11;
    M.layers.set(LAYER_NOREF);
    M.userData.noRoof = 1;
    scene.add(M);
    /* a triangle of no size for the first pictures: its shader is built behind the title and not at the first bang */ g.setDrawRange(0, 3);
    N.warm = 4;
  });
  HOOK.draw.push(() => {
    if (N.warm && RUN.draw && --N.warm === 0 && !N.marks.length) N.mk.visible = false;
  });
  function lay(M, i) {
    const g = N.mk.geometry,
      P = g.attributes.position.array,
      U = g.attributes.uv.array,
      A = g.attributes.aM.array,
      c = Math.cos(M.yaw),
      s = Math.sin(M.yaw),
      o = i * MG * MG;
    for (let j = 0; j < MG; j++)
      for (let k = 0; k < MG; k++) {
        const u = (k / (MG - 1)) * 2 - 1,
          w = (j / (MG - 1)) * 2 - 1,
          q = o + j * MG + k,
          X = M.x + (u * c + w * s) * M.r,
          Z = M.z + (-u * s + w * c) * M.r;
        let y = groundAt(X, Z, M.y + 0.4);
        if (y < M.y - 1) y = M.y;
        P[q * 3] = X;
        P[q * 3 + 1] = y + 0.014 + i * 0.0006;
        P[q * 3 + 2] = Z;
        U[q * 2] = u;
        U[q * 2 + 1] = w;
        A[q * 3] = M.sd;
        A[q * 3 + 1] = M.a;
        A[q * 3 + 2] = M.wet || 0;
      }
    g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = g.attributes.aM.needsUpdate = true;
  }
  function mark(x, z, y, r, yaw, wet) {
    if (!N.mk || y < -1) return null;
    let i = N.marks.length;
    if (i >= MM) {
      let b = -1;
      N.marks.forEach((q, j) => {
        const d = hyp(q.x - PL.x, q.z - PL.z);
        if (d > b) {
          b = d;
          i = j;
        }
      });
    }
    const M = (N.marks[i] = { x, z, y: Math.max(0, y), r, yaw, sd: fxr(), a: 1, wet: wet ? 1 : 0, i });
    lay(M, i);
    N.mk.geometry.setDrawRange(0, N.marks.length * (MG - 1) * (MG - 1) * 6);
    N.mk.visible = true;
    return M;
  }
  const scorch = (x, z, y, r, yaw) => {
    for (const M of N.marks) if (!M.wet && hyp(M.x - x, M.z - z) < r * 0.35) return M;
    return mark(x, z, groundAt(x, z, y + 0.5), r, yaw || 0);
  };
  function pour(x, z, y, b, dt) {
    if (!b.pool) b.pool = mark(x, z, groundAt(x, z, y + 0.5), 0.8, fxr() * TAU, true);
    const M = b.pool;
    if (M && N.marks[M.i] === M && M.r < 6.5) {
      M.r += dt * 0.55;
      if ((b.lt = (b.lt || 0) - dt) < 0) {
        b.lt = 0.12;
        lay(M, M.i);
      }
    }
  }

  /* ---------- the sound of the nearest fire ---------- */
  let bed = null;
  function fireSound(k, x, z) {
    if (!SND.ready || !SND.ready()) return;
    if (!bed) {
      if (k < 0.02) return;
      bed = [SND.bed('fire_loop', { bus: 'fx' }), SND.bed('fire_crackle', { bus: 'fx' })];
    }
    if (k < 0.004) {
      bed[0].set(0);
      bed[1].set(0);
      return;
    }
    const h = SND.hear(x, z, 5, 95),
      g = h.g,
      p = h.pan,
      lp = h.lp,
      d = far({ x, z }),
      q = sat(k * (1 + d * d * 0.004));
    bed[0].set(0.95 * g * q, p, lp, 0.3, 0.85 + 0.2 * q);
    bed[1].set(0.8 * g * (0.35 + 0.65 * q), p, lp, 0.3);
  }
  return { C, ON, WH, N, KIND, kindOf, ignite, bang, tyre, scorch, room, looseWheels };
})();
