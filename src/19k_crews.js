/* ============================================================
   19k  CREWS: each of the six has its own opinion of you, men at the adda with a look-out who carries a gulel, a car and a bike
        in its colour on its own streets, and a long memory. In the red they come after you; two crews that meet settle it between them.
        Slingers stay behind cover, show themselves to shoot (you see the arm go back) and can be disarmed. Throwers lob balloons, powder and dhoom balls.
        Up to three union men from your own corners come along: U whistles, they follow, wait, or get into the car with you.
        There is always peace to be had: phone, Crews.

   FOR OTHER FILES
        const c = crewCall('guard' | 'chase' | 'ambush', { turf: 0..5, x, z, n: 3, arm: .4, kit: 'gulel' | 'mix' | null })     men who stand there, a car that hunts you, men from both sides
            c.men, c.cars, c.done() true when all are out of it, c.gone() sends them away
        crewRep(i) -1..1 · crewFeel(i, amount) · recruit(person) · followers() · dismissAll()
   ============================================================ */
const { CREW, crewCall, crewRep, crewFeel, recruit, followers, dismissAll } = (() => {
  const C = {
    rep: [0, 0, 0, 0, 0, 0],
    cars: [],
    calls: [],
    fol: [],
    wait: false,
    amb: null,
    duel: null,
    dT: 120,
    t: 0,
    hold: [],
    sent: 0,
    union: [],
  };
  const RED = -0.35,
    most = () => [5, 7, 9, 11][Q.level],
    busy = () => !!(GAME.active || GAME.war || GAME.raid || GAME.fade || GAME.lock > 0),
    foes = () => {
      let n = 0;
      for (const p of PEDS) if (p.foe && p.st !== 'down') n++;
      return n;
    },
    far = (o, x = PL.x, z = PL.z) => hyp(o.x - x, o.z - z),
    pick = a => a[Math.floor(rng() * a.length)];
  const crewRep = i => C.rep[i];
  function crewFeel(i, d) {
    const a = C.rep[i],
      b = (C.rep[i] = clamp(a + d, -1, 1));
    if (a > RED && b <= RED && GAME.on) UI.toast('The ' + TURF[i].crew + ' are after you now');
    return b;
  }

  /* ---------- cover: something between him and you at the height of a crouching man, with a step to the side from which he can shoot ---------- */
  function carBetween(x0, z0, x1, z1, tall = 1.05) {
    let hit = false;
    const mx = (x0 + x1) / 2,
      mz = (z0 + z1) / 2,
      L = hyp(x1 - x0, z1 - z0);
    vehiclesNear(mx, mz, L / 2 + 4, v => {
      if (hit || v.S.h < tall || v.S.two) return;
      const [ax, az] = inFrame(v, x0, z0),
        [bx, bz] = inFrame(v, x1, z1),
        dx = bx - ax,
        dz = bz - az;
      let lo = 0,
        hi = 1;
      for (const [p, d, h] of [
        [ax, dx, v.S.hw],
        [az, dz, v.S.hl],
      ]) {
        if (Math.abs(d) < 1e-6) {
          if (Math.abs(p) > h) return;
          continue;
        }
        let a = (-h - p) / d,
          b = (h - p) / d;
        if (a > b) [a, b] = [b, a];
        lo = Math.max(lo, a);
        hi = Math.min(hi, b);
        if (lo > hi) return;
      }
      hit = true;
    });
    return hit;
  }
  const hidden = (x, z) => carBetween(PL.x, PL.z, x, z) || !clearSight(PL.x, PL.y + 1.5, PL.z, x, 0.9, z, false),
    stand = (x, z) => !distSolid(x, z, 0.34) && groundAt(x, z, 0.6) > -0.5 && LAND(x, z) && !bodyAt(x, z);
  function bodyAt(x, z) {
    let h = false;
    vehiclesNear(x, z, 5, v => {
      const [a, b] = inFrame(v, x, z);
      if (Math.abs(a) < v.S.hw + 0.3 && Math.abs(b) < v.S.hl + 0.3) h = true;
    });
    return h;
  }
  function findCover(p) {
    let best = null,
      bs = 1e9;
    const try_ = (x, z) => {
      const d = far(p, x, z),
        e = hyp(x - PL.x, z - PL.z);
      if (d > 15 || e < 6.5 || e > 21 || !stand(x, z) || !hidden(x, z)) return;
      const nx = (z - PL.z) / e,
        nz = -(x - PL.x) / e;
      for (const s of [1, -1])
        for (const o of [0.8, 1.25, 1.8]) {
          const X = x + nx * o * s,
            Z = z + nz * o * s;
          if (!stand(X, Z)) break;
          if (hidden(X, Z)) continue;
          const k = d + Math.abs(e - 12) * 0.7 + o;
          if (k < bs) {
            bs = k;
            best = { x, z, X, Z };
          }
          break;
        }
    };
    vehiclesNear(p.x, p.z, 15, v => {
      if (v.S.two || hyp(v.vx || 0, v.vz || 0) > 1 || v === PL.on) return;
      const a = Math.atan2(v.x - PL.x, v.z - PL.z);
      for (const q of [-0.5, 0, 0.5]) {
        const r =
          Math.min(v.S.hw / Math.max(0.05, Math.abs(Math.sin(a - v.yaw))), v.S.hl / Math.max(0.05, Math.abs(Math.cos(a - v.yaw)))) + 0.62;
        try_(v.x + Math.sin(a + q) * r, v.z + Math.cos(a + q) * r);
      }
    });
    for (let i = 0; i < 10 && bs > 9; i++) {
      const a = rng() * TAU,
        r = 2 + rng() * 9;
      try_(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r);
    }
    return best;
  }

  /* ---------- fighters who keep their distance ---------- */
  const KITS = {
    gulel: { gap: 1.1, wind: 0.85, n: 'w_gulel' },
    balloon: { gap: 1.8, wind: 0.75, n: 'w_balloon' },
    gulal: { gap: 2.2, wind: 0.75, n: 'w_gulal' },
    sutli: { gap: 3.6, wind: 1.1, n: 'w_sutli' },
    rocket: { gap: 3.2, wind: 1.15, n: 'w_rocket' },
  };
  const kitFor = k => (k === 'mix' ? pick(['gulel', 'gulel', 'gulel', 'balloon', 'gulal', 'sutli', 'rocket']) : k);
  function ranged(p, dt) {
    const K_ = KITS[p.kit],
      dx = PL.x - p.x,
      dz = PL.z - p.z,
      d = hyp(dx, dz) || 1;
    PL.fightT = Math.max(PL.fightT, d < 18 ? 2 : 0);
    p.kT = (p.kT || 0) + dt;
    const face = () => {
        p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 11, dt);
      },
      set = s => {
        p.rs = s;
        p.kT = 0;
        p.at = 0;
      };
    if (!p.rs) set('look');
    if (d > 60) {
      p.mad = !!GAME.war || !!p.call;
      p.rs = '';
      return;
    }
    if (d < 4.6 && !PL.on && p.rs !== 'back') {
      if (d < 2.6 || rng() < 0.4 * dt) {
        p.close = 1.6;
      } else set('back');
    }
    if (p.close > 0) {
      /* too near for toys: fists */ p.close -= dt;
      p.kitB = p.kit;
      p.kit = null;
      foeBrain(p, dt);
      p.kit = p.kitB;
      return;
    }
    switch (p.rs) {
      case 'look':
        p.cv = findCover(p);
        set('go');
        return;
      case 'go': {
        const c = p.cv,
          tx = c ? c.x : p.x,
          tz = c ? c.z : p.z;
        if (!c) {
          /* nothing to hide behind: he picks his distance and keeps moving */ const w = clamp(12 - d, -1, 1);
          p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
          if (Math.abs(12 - d) > 2.5) LAW.footTo(p, p.x - (dx / d) * w * 3, p.z - (dz / d) * w * 3, 3.2, dt, 0.2);
          else LAW.footTo(p, p.x + (dz / d) * 2 * p.side, p.z - (dx / d) * 2 * p.side, 1.7, dt, 0.2);
          if (p.kT > 1.2 + (p.id % 5) * 0.2) set('aim');
          return;
        }
        if (LAW.footTo(p, tx, tz, 4.8, dt, 0.3) < 0.55 || p.kT > 5) set('hide');
        return;
      }
      case 'hide':
        p.sp = 0;
        p.st = 'cower';
        face();
        if (p.kT > K_.gap + (p.id % 7) * 0.12) {
          if (p.cv && !hidden(p.cv.x, p.cv.z)) {
            set('look');
            return;
          }
          set('peek');
          if (p.shots > 3) {
            p.shots = 0;
            set('look');
          }
        }
        return;
      case 'peek':
        if (!p.cv) {
          set('aim');
          return;
        }
        if (LAW.footTo(p, p.cv.X, p.cv.Z, 3, dt, 0.15) < 0.3 || p.kT > 1.1) set('aim');
        return;
      case 'aim': {
        p.sp = 0;
        p.st = p.kit === 'gulel' ? 'sling' : 'toss';
        if (!(p.st0 === p.rs)) {
          p.st0 = p.rs;
          if (p.kit === 'gulel') ZAP.stretch(p.x, p.z);
          else if (rng() < 0.5) SND.shout(p);
        }
        face();
        if (p.kT < K_.wind) return;
        p.st0 = '';
        if (d < 34 && clearSight(p.x, p.y + 1.5, p.z, PL.x, PL.y + 1.2, PL.z, false) && !LAW.quietAt(PL.x, PL.z) && !(LAW.give > 0))
          shootAt(p, d);
        p.shots = (p.shots || 0) + 1;
        set('after');
        return;
      }
      case 'after':
        p.sp = 0;
        p.st = p.kit === 'gulel' ? 'sling' : 'toss';
        p.at = K_.wind + p.kT;
        if (p.kT > 0.4) set(p.cv ? 'duck' : 'go');
        return;
      case 'duck':
        if (LAW.footTo(p, p.cv.x, p.cv.z, 3.4, dt, 0.15) < 0.3 || p.kT > 1.2) set('hide');
        return;
      case 'back': {
        const x = p.x - (dx / d) * 4,
          z = p.z - (dz / d) * 4;
        if (!stand(x, z)) {
          p.close = 1.4;
          set('look');
          return;
        }
        LAW.footTo(p, x, z, 4.6, dt, 0.3);
        if (d > 8.5 || p.kT > 1.6) set('look');
        return;
      }
      default:
        set('look');
    }
  }
  function shootAt(p, d) {
    const hx = p.x + Math.sin(p.yaw) * 0.55,
      hz = p.z + Math.cos(p.yaw) * 0.55,
      hy = p.y + 1.5,
      mv = PL.on ? hyp(PL.on.vx, PL.on.vz) : PL.sp,
      o = { by: p, from: p },
      sting = s => {
        const l = hyp(s.vx, s.vz) || 1;
        hurtPlayer(7, (s.vx / l) * 1.6, (s.vz / l) * 1.6);
        ZAP.pock(PL.x, PL.z);
      },
      vx = PL.on ? PL.on.vx : PL.vx || 0,
      vz = PL.on ? PL.on.vz : PL.vz || 0;
    if (p.kit === 'gulel' || p.kit === 'rocket') {
      const V = p.kit === 'gulel' ? 30 : 13,
        lead = PL.on ? 0.8 : rng() * 0.4,
        t = d / V,
        e = 0.018 + 0.011 * Math.min(5, mv),
        q = () => (rng() + rng() - 1) * e * d,
        dx = PL.x + vx * t * lead - hx + q(),
        dy = PL.y + 1.15 - hy + q() * 0.6,
        dz = PL.z + vz * t * lead - hz + q();
      if (p.kit === 'rocket') {
        const l = Math.hypot(dx, dy, dz) || 1;
        armShot('rocket', hx, hy, hz, (dx / l) * V, (dy / l) * V, (dz / l) * V, Object.assign(o, { life: clamp(d / 27 + 0.25, 0.5, 1.7) }));
        ZAP.whistle(hx, hz);
      } else {
        armShot('gulel', hx, hy, hz, dx / t, dy / t + 4.9 * t, dz / t, Object.assign(o, { onYou: sting }));
        ZAP.twang(hx, hz);
      }
      return;
    }
    const v = [0, 0, 0],
      t = clamp(d / 12.5, 0.4, 1.6);
    armLob([hx, hy + 0.2, hz], [PL.x + vx * t * 0.55 + (rng() - 0.5) * 1.2, PL.y + 0.3, PL.z + vz * t * 0.55 + (rng() - 0.5) * 1.2], v);
    armShot(p.kit, hx, hy + 0.2, hz, v[0], v[1], v[2], Object.assign(o, { hue: Math.floor(rng() * 4) }));
    SND.whoosh(0.6);
  }
  /* a good blow on the arm and his toy lies on the road: yours, if you want it */
  function disarm(p) {
    const k = p.kit;
    if (!k) return;
    p.kit = null;
    p.rs = '';
    p.sleeve = 0;
    const t = newItem('w_' + k, p.x + Math.sin(p.yaw) * 0.7, p.y + 0.02, p.z + Math.cos(p.yaw) * 0.7, rng() * TAU, {
      amt: { gulel: 10, balloon: 4, gulal: 3, sutli: 1, rocket: 2 }[k],
    });
    ZAP.ping(p.x, p.z);
    if (p.st !== 'down') UI.toast('Disarmed');
    return t;
  }
  /* on the ground: beaten ('down'), or knocked over and soon up again ('floor', 15f) */ const lying = p =>
    p.st === 'down' || p.st === 'floor';
  {
    const fb = foeBrain;
    foeBrain = function (p, dt) {
      if (lying(p)) {
        if (p.kit) disarm(p);
        return fb(p, dt);
      }
      if (p.step) return LAW.stepping(p, dt);
      if (p.duel) return duelBrain(p, dt);
      if (p.kit && p.mad && !(p.stun > 0) && !PL.dead) return ranged(p, dt);
      fb(p, dt);
    };
    const hp = hitPed;
    hitPed = function (p, d, nx, nz, kb, by) {
      const f = PL.fightT,
        m = PL.money,
        n = GAME.foesDown,
        was = p.st,
        at0 = p.at;
      if (was === 'floor' && (by === 'crew' || by === 'friend')) return;
      /* nobody strikes a man who lies there */ hp(p, d, nx, nz, kb, by);
      if (was === 'floor') {
        p.at = at0;
        if (p.st === 'hit') p.st = 'floor';
      }
      if (by === 'crew') {
        PL.fightT = f;
        if (PL.money !== m) {
          PL.money = m;
          GAME.foesDown = n;
        }
        return;
      }
      if (!p.foe) return;
      const i = p.turf ? p.turf.i : -1;
      if (p.duel && by === 'player') {
        p.duel = null;
        p.mad = true;
      }
      if (p.kit && (p.st === 'down' || (by === 'player' && (d >= 22 || rng() < 0.3)))) disarm(p);
      if (i >= 0 && was !== 'down' && by !== 'fire') crewFeel(i, p.st === 'down' ? -0.07 : -0.012);
    };
    const ew = endWar;
    endWar = function (win) {
      const w = GAME.war;
      ew(win);
      if (w && win) {
        crewFeel(w.t.i, -0.45);
        if (!C.amb) {
          const L = TURF.filter(t => !t.own && t !== w.t);
          if (L.length) C.amb = { t: 75 + rng() * 80, i: C.rep.reduce((b, r, i) => (!TURF[i].own && r < C.rep[b] ? i : b), L[0].i) };
        }
      }
    };
    /* in later waves some of them bring toys */ const sr = spawnRing;
    spawnRing = function (t, x, z, n, o) {
      const L = sr(t, x, z, n, o),
        w = GAME.war;
      if (w && (w.wave > 1 || w.defend))
        L.forEach((p, i) => {
          if (i % 3 === 1) p.kit = kitFor('mix');
        });
      return L;
    };
  }
  /* poses: gulel held out and drawn to the cheek; arm back and over for a throw */
  {
    if (typeof ONCPU !== 'undefined' && ONCPU.add) for (const s of ['sling', 'toss']) ONCPU.add(s);
    const F_ = c => sat(c.at / (KITS[c.kit] || KITS.gulel).wind),
      G_ = c => sat((c.at - (KITS[c.kit] || KITS.gulel).wind) / 0.22);
    const pr = procPre;
    procPre = function (c) {
      pr(c);
      if (c.st === 'sling') {
        c.dip = -0.05;
        twist(-0.55);
        adj(4, 0, 1, 0, 0.22);
        adj(5, 0, 1, 0, 0.28);
        closeHand(c, true, 0.96);
        closeHand(c, false, 0.55);
      } else if (c.st === 'toss') {
        const k = F_(c),
          r = G_(c);
        c.dip = -0.05;
        twist(-0.8 * k + 1.3 * r);
        bendF(-0.14 * k + 0.42 * r);
        closeHand(c, false, r > 0.4 ? 0 : 0.3);
      } else if (c.kit === 'gulel' && c !== PL.person) closeHand(c, true, 0.9);
    };
    const po = procPost;
    procPost = function (c) {
      po(c);
      if (!c.kit || c === PL.person || c.st === 'down') return;
      const st = c.st,
        sl = st === 'sling',
        cy = Math.cos(c.yaw + (c.dyaw || 0)),
        sy = Math.sin(c.yaw + (c.dyaw || 0));
      if (sl || st === 'toss') {
        reach(c, 'l', 0.13, 0.105, 0.24, 0.15, 0, 1);
        reach(c, 'r', -0.17, 0.105, -0.24, -0.45, 0, 1);
      }
      if (sl) {
        const k = F_(c),
          r = G_(c);
        reach(c, 'L', 0.03, 1.45, 0.62, 0.7, -0.7, 0);
        reach(c, 'R', -0.06 - 0.05 * k - 0.16 * r, 1.47 + 0.02 * k - 0.1 * r, lerp(0.5, 0.1, k) - 0.1 * r, -0.9, -0.1, -0.2);
      }
      if (st === 'toss') {
        const k = F_(c),
          r = G_(c);
        reach(c, 'R', lerp(-0.28, -0.42, k) + 0.5 * r, lerp(1.1, 1.62, k) - 0.3 * r, lerp(0.15, -0.24, k) + 0.86 * r, -0.9, -0.3, -0.3);
        reach(c, 'L', 0.16, lerp(1.1, 1.44, k * (1 - r)), 0.42, 0.7, -0.8, 0);
      }
      if (NBn < NB || hyp(c.x - camera.position.x, c.z - camera.position.z) > 34) return;
      if (c.kit === 'gulel') {
        const P = gripAt(true),
          a = sl ? armAxes([0, 1, 0], [sy, 0, cy]) : armAxes([sy * 0.8, 0.6, cy * 0.8], [0, 1, 0]);
        C.hold.push(['h_gulel', P, a]);
      } else if (!(st === 'toss' && G_(c) > 0.3)) {
        const P = gripAt(false),
          a = armAxes([0, 1, 0], [sy, 0, cy]);
        C.hold.push([{ balloon: 'h_bl' + (c.id % 4), gulal: 'h_gl' + (c.id % 4), sutli: 'h_sutli', rocket: 'h_rocket' }[c.kit], P, a]);
      }
    };
    const m = new M4();
    HOOK.draw.push(() => {
      for (const [k, P, a] of C.hold) {
        const e = m.elements;
        for (let i = 0; i < 3; i++) {
          e[i] = a[0][i];
          e[4 + i] = a[1][i];
          e[8 + i] = a[2][i];
        }
        e[3] = e[7] = e[11] = 0;
        e[12] = P[0];
        e[13] = P[1];
        e[14] = P[2];
        e[15] = 1;
        armGear(k, m);
      }
      C.hold.length = 0;
    });
  }

  /* ---------- two crews and one pavement ---------- */
  function duelBrain(p, dt) {
    const D = p.duel;
    if (p.stun > 0) {
      p.stun -= dt;
      p.x += (p.vx || 0) * dt;
      p.z += (p.vz || 0) * dt;
      const f = Math.exp(-6 * dt);
      p.vx *= f;
      p.vz *= f;
      pushOut(p, 0.32);
      return;
    }
    let t = null,
      b = 30;
    for (const q of D.men)
      if (q.turf !== p.turf && !lying(q) && !q.gone && q.foe) {
        const d = hyp(q.x - p.x, q.z - p.z) + (D.on.get(q) === p ? -1.5 : 0);
        if (d < b) {
          b = d;
          t = q;
        }
      }
    if (!t) {
      p.sp = damp(p.sp || 0, 0, 8, dt);
      p.st = p.id % 2 ? 'cheer' : 'idle';
      return;
    }
    D.on.set(p, t);
    p.cd -= dt;
    if (p.rec > 0) {
      p.rec -= dt;
      return;
    }
    if (p.wind > 0) {
      blowStep(p, dt);
      if (p.wind <= 0) {
        p.rec = 0.25;
        const e = hyp(t.x - p.x, t.z - p.z) || 1;
        if (e < 1.8) {
          hitPed(t, p.weapon ? 11 : 7, (t.x - p.x) / e, (t.z - p.z) / e, 1.8, 'crew');
          if (hyp(p.x - PL.x, p.z - PL.z) < 40) SND.punch(0.4);
        }
      }
      return;
    }
    if (D.t < 2.2) {
      p.sp = 0;
      p.st = D.t > 0.5 && p.id % 2 ? 'talk' : 'guard';
      p.yaw = dampA(p.yaw, Math.atan2(t.x - p.x, t.z - p.z), 8, dt);
      return;
    }
    const d = fighterMove(p, t.x, t.z, 1.15, 3.8, dt);
    p.st = p.sp > 0.5 ? 'walk' : 'guard';
    if (d < 1.6 && p.cd < 0) {
      p.cd = 0.9 + rng() * 1.2;
      startBlow(p, p.weapon ? 'swing' : rng() < 0.5 ? 'punchR' : 'punchL');
      if (rng() < 0.3) SND.shout(p);
    }
  }
  const letGo_ = p => {
    if (!PEDS.includes(p) || p.st === 'down') {
      p.keep = false;
      return;
    }
    if (p.st === 'floor') {
      p.st = 'down';
      p.ko = 1;
      p.hp = Math.max(p.hp, 20);
      p.bt_ = null;
    }
    p.brain = null;
    p.foe = p.mad = false;
    p.duel = null;
    p.kit = null;
    p.keep = false;
    p.mode = 'flee';
    p.fx = p.x - PL.x;
    p.fz = p.z - PL.z;
    p.tm = 5;
    p.wsp = 1.3;
    p.ins = 1.3;
    p.dir = p.side || 1;
  };
  function duelStart(x, z, i, j, n = 3) {
    const D = (C.duel = { men: [], t: 0, on: new Map(), x, z, end: 0 }),
      a = rng() * TAU;
    for (const [q, s] of [
      [i, 1],
      [j, -1],
    ])
      for (let k = 0; k < n; k++) {
        const X = x + Math.sin(a) * 3.4 * s + Math.cos(a) * (k - (n - 1) / 2) * 1.3,
          Z = z + Math.cos(a) * 3.4 * s - Math.sin(a) * (k - (n - 1) / 2) * 1.3;
        if (distSolid(X, Z, 0.35)) continue;
        const p = makeFoe(TURF[q], X, Z, { arm: 0.25, hp: 36 });
        p.duel = D;
        p.yaw = a + (s > 0 ? PI : 0);
        D.men.push(p);
      }
    return D;
  }
  function duelStep(dt) {
    const D = C.duel;
    if (!D) return;
    D.t += dt;
    const L = D.men.filter(p => PEDS.includes(p) && p.st !== 'down' && p.foe && p.duel === D),
      s = new Set(L.map(p => p.turf));
    if (D.t > 2.5 && (D.nT = (D.nT || 0) - dt) < 0 && s.size > 1) {
      D.nT = 5;
      lawNoise(D.x, D.z, 60, 'fight');
      scare(D.x, D.z, 7);
    }
    if (s.size < 2) D.end += dt;
    if (D.end > 4 || D.t > 60 || hyp(D.x - PL.x, D.z - PL.z) > 170) {
      C.duel = null;
      for (const p of L) letGo_(p);
      for (const p of D.men)
        if (p.st === 'down') {
          p.keep = false;
          p.duel = null;
        }
    }
  }

  /* ---------- their cars ---------- */
  const CARS = ['suv', 'hatch', 'bike', 'sedan'],
    dark = c => c.map(v => v * 0.55 + 0.01);
  function crewCar(i, q, type) {
    const t = TURF[i],
      v = newVeh(type || CARS[(i + C.sent++) % 4], q.x, q.z, q.yaw, { ai: 'lane', driver: t.rgb.slice(), paint: dark(t.rgb) });
    v.y0 = v.y = groundAt(q.x, q.z, 30);
    v.crewT = t;
    v.see = 0;
    v.n = v.type === 'bike' ? 2 : 3;
    if (typeof BACKSEAT !== 'undefined' && BACKSEAT[v.type]) {
      const o = makeOut(t);
      v.rider = o;
    }
    VEHS.push(v);
    LAW.toLane(v);
    v.keep = false;
    C.cars.push(v);
    return v;
  }
  const makeOut = t => {
    const p = newPerson(RNG(rng() * 1e9), 'goon', 0, 0, 0, 0);
    Object.assign(p.o, { shirt: t.rgb.slice(), umb: null, bag: null, phone: 0 });
    return p.o;
  };
  function hunt(v, o = {}) {
    v.ai = 'chase';
    v.brain = crewDrive;
    v.keep = true;
    v.route = null;
    v.hT = 0;
    v.kitN = 0;
    v.call = o.call || null;
    v.max = o.max || 75;
    SND.horn3D(v);
    if (!o.still) UI.toast('The ' + v.crewT.crew + ' are behind you');
  }
  /* everybody out: two by the front doors, the rest a moment later */
  function menOut(v, call) {
    const L = [],
      t = v.crewT,
      n = Math.min(v.n, Math.max(1, most() - foes()));
    v.driver = null;
    v.rider = null;
    for (let k = 0; k < n; k++) {
      const s = k % 2 ? 1 : -1,
        w = LAW.doorOf(v, s),
        p = makeFoe(t, w[0], w[1], { mad: true, arm: 0.3, hp: 40 });
      p.y = groundAt(w[0], w[1], v.y0 + 0.5);
      p.home = [w[0], w[1]];
      if (k === 1 || (k === 2 && rng() < 0.4)) p.kit = kitFor(v.kit || (rng() < 0.7 ? 'gulel' : 'mix'));
      p.car = v;
      p.call = call;
      LAW.getOut(p, v, s, k > 1 && BACKSEAT[v.type] ? (s > 0 ? 'rl' : 'rr') : undefined);
      if (p.step && k > 1) p.step.t = -1.3;
      L.push(p);
    }
    v.gang = L;
    v.ai = 'parked';
    v.brain = null;
    v.left = 0;
    v.keep = true;
    return L;
  }
  function crewDrive(v, dt) {
    const d = far(v),
      pv = PL.on,
      psp = pv ? Math.abs(pv.v) : 0,
      br = bridgeAt(PL.x, PL.z).on === bridgeAt(v.x, v.z).on;
    v.hT += dt;
    if (v.hp < 12 || PL.dead || d > 260 || (v.hT > v.max && !v.call) || WANTED.stars > 2 || LAW.give > 0) {
      if (v.hp >= 12) {
        LAW.toLane(v);
        v.see = -30;
      } else if (d < 40 && !PL.dead) menOut(v, v.call);
      else {
        v.ai = 'parked';
        v.keep = false;
        v.left = 0;
        v.driver = null;
      }
      return;
    }
    if (((!pv || psp < 2) && br && d < (v.S.two ? 11 : 15)) || (v.S.two && !pv && d < 18)) {
      LAW.stopJeep(v, dt);
      if (Math.abs(v.v) < 1) {
        const L = menOut(v, v.call);
        if (v.call) v.call.men.push(...L);
      }
      return;
    }
    /* the one in the passenger seat has a gulel */ if (
      pv &&
      d > 7 &&
      d < 28 &&
      (v.slT = (v.slT ?? 2) - dt) < 0 &&
      !LAW.quietAt(PL.x, PL.z)
    ) {
      v.slT = 2.4 + rng() * 1.6;
      const w = toWorld(v, v.S.hw + 0.2, 0.2);
      shootAt({ x: w[0], y: v.y0 - 0.2, z: w[1], yaw: Math.atan2(PL.x - w[0], PL.z - w[1]), kit: 'gulel' }, d);
    }
    if (d > 44 || !br) {
      rejoin(v, d, dt);
      followRoute(v, dt, PL.x, PL.z, 25);
      return;
    }
    if (!pv) {
      pathDrive(v, dt, PL.x, PL.z, 5 + d * 0.4, false);
      return;
    }
    const fx = Math.sin(pv.yaw),
      fz = Math.cos(pv.yaw),
      sd = (v.x - PL.x) * fz - (v.z - PL.z) * fx > 0 ? 1 : -1;
    if (v.S.two) pathDrive(v, dt, PL.x - fx * 4 + fz * sd * 2.6, PL.z - fz * 4 - fx * sd * 2.6, psp + 6 + d * 0.2, false);
    else {
      const t = Math.min(1, d / 24);
      pathDrive(v, dt, PL.x + pv.vx * t, PL.z + pv.vz * t, psp + 7 + d * 0.22, false);
    }
  }
  function carsStep() {
    for (let i = C.cars.length - 1; i >= 0; i--) {
      const v = C.cars[i];
      if (v.gone || !VEHS.includes(v)) {
        C.cars.splice(i, 1);
        continue;
      }
      if (v === PL.on) {
        crewFeel(v.crewT.i, -0.2);
        v.crewT = null;
        C.cars.splice(i, 1);
        continue;
      }
      if (v.gang) {
        if (!v.gang.some(p => PEDS.includes(p) && p.st !== 'down' && !p.gone && p.foe)) {
          v.gang = null;
          v.keep = false;
        } else if (far(v) > 190) {
          for (const p of v.gang) {
            p.gone = true;
            p.keep = false;
          }
          v.gang = null;
          v.keep = false;
        }
      }
      if (v.ai !== 'lane' || busy() || WANTED.stars > 2 || C.rep[v.crewT.i] > RED || PL.dead || CANON.corners() < 2) continue;
      const d = far(v);
      if (d < 30 && clearSight(v.x, v.y0 + 1.3, v.z, PL.x, PL.y + 1.3, PL.z)) {
        v.see += 0.5 * (PL.on && !v.knows ? 0.6 : 1);
        if (v.see > 1.3) hunt(v);
      } else v.see = Math.max(Math.min(v.see, 0) + 0.5 * (v.see < 0), v.see - 0.1);
    }
  }

  /* ---------- called by a mission, or by what you did ---------- */
  function crewCall(kind, o = {}) {
    const i = o.turf ?? Math.max(0, TURF.indexOf(turfAt(PL.x, PL.z))),
      t = TURF[i],
      n = o.n || 3,
      call = {
        kind,
        men: [],
        cars: [],
        done: () =>
          !call.cars.some(v => VEHS.includes(v) && v.ai === 'chase') &&
          call.men.every(p => p.st === 'down' || p.gone || !PEDS.includes(p) || !p.foe),
        gone: () => {
          for (const p of call.men) letGo_(p);
          for (const v of call.cars)
            if (VEHS.includes(v) && v !== PL.on) {
              if (v.ai === 'chase') LAW.toLane(v);
              v.keep = false;
            }
        },
      },
      kit = (p, k) => {
        if (o.kit !== null && rng() < (o.arm ?? 0.4) && k > 0) p.kit = kitFor(o.kit || 'mix');
        p.call = call;
        call.men.push(p);
      };
    if (kind === 'chase') {
      for (let k = 0; k < (o.cars || 1); k++) {
        const q = (o.x !== undefined ? roadSpot(o.x, o.z, 90, 5) : null) || LAW.lawRoad(80, 150);
        if (!q) continue;
        const v = crewCar(i, q, o.type || (k ? 'bike' : 'suv'));
        v.n = Math.min(n, 4);
        v.kit = o.kit;
        hunt(v, { call, still: o.quiet, max: 1e9 });
        call.cars.push(v);
      }
    } else if (kind === 'guard') {
      const x = o.x ?? PL.x,
        z = o.z ?? PL.z;
      for (let k = 0; k < n * 5 && call.men.length < n; k++) {
        const a = (k / n) * TAU + rng(),
          r = 1.4 + rng() * (o.r || 4),
          X = x + Math.sin(a) * r,
          Z = z + Math.cos(a) * r;
        if (distSolid(X, Z, 0.36) || !LAND(X, Z)) continue;
        const p = makeFoe(t, X, Z, { arm: 0.4, mad: !!o.mad });
        p.yaw = a;
        kit(p, call.men.length);
      }
    } else {
      /* from two sides, never where you can see them appear */ for (let k = 0; k < n * 4 && call.men.length < n; k++) {
        const q = LAW.footSpot(17, 34);
        if (!q) continue;
        const p = makeFoe(t, q[0], q[1], { mad: true, arm: 0.4 });
        kit(p, call.men.length);
      }
      if (call.men.length && !o.quiet) {
        SND.shout(call.men[0]);
        UI.say(
          t.crew.replace(/s$/, ''),
          pick([
            'There he is. Nice and slow, boys.',
            'Remember us, taxi-wala? We remember you.',
            'You are a long way from your taxi stand.',
          ]),
          3,
        );
      }
    }
    C.calls.push(call);
    return call;
  }

  /* ---------- your own people ---------- */
  const SEATS_ = {
      taxi: 3,
      sedan: 3,
      hatch: 3,
      suv: 3,
      police: 3,
      luxe: 3,
      auto: 2,
      bus: 3,
      tempo: 1,
      bike: 1,
      scooter: 1,
      truck: 1,
      ambulance: 2,
    },
    followers = () => C.fol.filter(p => !p.strayT);
  const YES = ['Bola, Arjun.', 'At your service. And at your lunch.', 'Union forever. Where are we going?', 'I told my wife ten minutes.'],
    WAIT_ = ['We stay here. Bring tea.', 'Not one step. Promise.'],
    COME_ = ['Coming, coming!', 'Finally. My feet are asleep.'];
  function recruit(p) {
    if (!p || C.fol.includes(p)) return false;
    if (C.fol.length >= 3) {
      UI.toast('Three are enough. The taxi has only so many seats');
      return false;
    }
    C.fol.push(p);
    Object.assign(p, {
      friend: true,
      brain: mateBrain,
      keep: true,
      hold: false,
      foe: false,
      cop: false,
      hp: Math.max(p.hp || 0, 110),
      side: p.side || 1,
      cd: 1,
      mate: 1,
      post_: null,
      strayT: 0,
      mode: 'stand',
    });
    p.life = undefined;
    p.o.umb = null;
    C.wait = false;
    UI.say('Union man', pick(YES), 2.4);
    return true;
  }
  function drop(p) {
    const i = C.fol.indexOf(p);
    if (i >= 0) C.fol.splice(i, 1);
    if (p.car_) {
      const v = p.car_;
      p.car_ = null;
      if (v.rider === p.o) v.rider = null;
      return;
    }
    p.friend = p.mate = false;
    p.keep = false;
    p.brain = null;
    p.mode = 'flee';
    p.fx = p.x - PL.x;
    p.fz = p.z - PL.z;
    p.tm = 1.4;
    p.wsp = 1.3;
    p.ins = 1.3;
    p.dir = 1;
  }
  function dismissAll(say) {
    for (const p of C.fol.slice()) drop(p);
    C.fol.length = 0;
    if (say) UI.toast('Your men go back to their corner');
  }
  /* a bus, a cab, a train, the steps down to the metro: they squeeze in behind you and come out where you do */
  const RIDE = {},
    under = () => typeof RAIL !== 'undefined' && !!RAIL.ug,
    squeeze = p => {
      p.want = null;
      p.car_ = PL.ride && !PL.ride.rail ? PL.ride.v : RIDE;
      p.gone = true;
      p.keep = false;
    };
  function alight(p) {
    const v = p.car_;
    if (v !== RIDE && v.type !== 'bus' && VEHS.includes(v) && far(v) < 9) {
      unseat(v);
      return;
    }
    const b = v !== RIDE && VEHS.includes(v) && far(v) < 14,
      q = b ? toWorld(v, v.S.hw + 0.7, -3.56) : [PL.x - Math.sin(PL.yaw) * 1.2, PL.z - Math.cos(PL.yaw) * 1.2],
      ok = !distSolid(q[0], q[1], 0.3);
    Object.assign(p, {
      car_: null,
      gone: false,
      keep: true,
      x: ok ? q[0] : PL.x,
      z: ok ? q[1] : PL.z,
      y: PL.y,
      yaw: PL.yaw,
      st: 'idle',
      sp: 0,
      brain: mateBrain,
      step: null,
      ss: 0,
      rte: null,
      strayT: 0,
    });
    if (!PEDS.includes(p)) PEDS.push(p);
  }
  function mateBrain(p, dt) {
    if (p.step && p.st !== 'down') return LAW.stepping(p, dt);
    if (p.st === 'down' || p.stun > 0) return friendBrain(p, dt);
    if (PL.ride && !C.wait && far(p) < 4.5) {
      squeeze(p);
      return;
    }
    const v = PL.on,
      d = far(p);
    if (d > 130) {
      p.strayT = (p.strayT || 0) + dt;
      if (p.strayT > 14) {
        drop(p);
        p.gone = true;
        UI.toast('One of your men has lost you');
        return;
      }
    } else p.strayT = 0;
    let near = false;
    for (const q of PEDS)
      if (q.foe && q.mad && q.st !== 'down' && !q.duel && hyp(q.x - p.x, q.z - p.z) < 15) {
        near = true;
        break;
      }
    if (near && !v) return friendBrain(p, dt);
    if (v && !C.wait && Math.abs(v.v) < 3.5 && d < 60 && !p.car_) {
      const L = C.fol.filter(q => q.car_ === v || q.want === v),
        room = FARE.st === 2 || v.S.craft ? 0 : (SEATS_[v.type] ?? 2);
      if (p.want !== v && L.length >= room) {
        if (!p.said) {
          p.said = 1;
          UI.toast(room ? 'No seat left. The others wait here' : 'No room for your men in this one');
        }
        p.sp = 0;
        p.st = 'idle';
        return;
      }
      p.want = v;
      const s = p.ss || (p.ss = L.length % 2 ? -1 : 1),
        w = LAW.doorOf(v, s);
      if (LAW.footTo(p, w[0], w[1], 5.2, dt, 0.35) < 0.7) seat(p, v);
      return;
    }
    p.want = null;
    p.said = 0;
    p.ss = 0;
    if (C.wait || v) {
      p.sp = damp(p.sp || 0, 0, 8, dt);
      p.st = p.id % 2 && Math.sin(GAME.t * 0.5 + p.id) > 0.3 ? 'talk' : 'idle';
      return;
    }
    /* in a loose file behind you, not in your way */ const k = C.fol.indexOf(p),
      a = PL.yaw + PI + (k - 1) * 0.55,
      x = PL.x + Math.sin(a) * (1.7 + k * 0.5),
      z = PL.z + Math.cos(a) * (1.7 + k * 0.5),
      g = hyp(x - p.x, z - p.z);
    if (g > 0.9 && (d > 2.4 || p.sp > 0.5))
      LAW.footTo(p, x, z, g > 8 ? 5.6 : g > 3 ? Math.max(3.1, PL.sp + 0.5) : Math.max(1.4, PL.sp), dt, 0.5);
    else {
      p.sp = damp(p.sp || 0, 0, 9, dt);
      p.st = 'idle';
    }
    if (d > 70 && p.jam > 2) p.strayT += dt;
  }
  const seat = (p, v) => {
    p.want = null;
    p.car_ = v;
    p.gone = true;
    p.keep = false;
    if (typeof BACKSEAT !== 'undefined' && BACKSEAT[v.type] && !v.rider) v.rider = p.o;
    SND.door();
  };
  /* out again on both sides when you get out */
  function unseat(v) {
    let k = 0;
    for (const p of C.fol)
      if (p.car_ === v) {
        const s = k++ > 1 ? -1 : 1,
          w = LAW.doorOf(v, s);
        p.car_ = null;
        if (v.rider === p.o) v.rider = null;
        Object.assign(p, {
          x: w[0],
          z: w[1],
          y: groundAt(w[0], w[1], v.y0 + 0.5),
          yaw: v.yaw,
          gone: false,
          keep: true,
          st: 'idle',
          sp: 0,
          brain: mateBrain,
          step: null,
          ss: 0,
        });
        if (!PEDS.includes(p)) PEDS.push(p);
        if (!v.gone && !v.wrecked && Math.abs(v.v || 0) < 3) {
          LAW.getOut(p, v, s, BACKSEAT[v.type] ? ['fl', 'rl', 'rr'][k - 1] : undefined);
          if (p.step && k > 1) p.step.t = -0.5 * (k - 1);
        }
      }
  }
  {
    const xv = exitVehicle;
    exitVehicle = function (f) {
      const v = PL.on;
      xv(f);
      if (v && !PL.on) unseat(v);
    };
    const pr = populateReset;
    populateReset = function () {
      pr();
      /* a jump to another place takes them along */ for (const p of C.fol)
        if (!p.car_ && far(p) > 60) {
          const s = sidewalkNear(PL.x, PL.z, 40);
          p.x = s[0] + (rng() - 0.5) * 2;
          p.z = s[1] + (rng() - 0.5) * 2;
          p.y = groundAt(p.x, p.z, 1);
          p.rte = null;
        }
    };
  }
  function whistle() {
    if (!C.fol.length) {
      UI.toast(
        TURF.some(t => t.own) ? 'Nobody is with you. Ask the union men at your corners' : 'Nobody is with you yet. Win a corner first',
      );
      return;
    }
    C.wait = !C.wait;
    ZAP.police(PL.x, PL.z);
    UI.say('Union man', pick(C.wait ? WAIT_ : COME_), 2);
    UI.toast(C.wait ? 'They wait here' : 'They come along');
  }
  Object.assign(BIND, { crew: ['U', null] });
  CTRL.more.push(['Whistle: men wait / come', 'crew']);
  GAMEKEYS.add('KeyU');
  HOOK.key.push(c => {
    if (c !== 'KeyU' || PL.dead || GAME.lock > 0) return false;
    whistle();
    return true;
  });
  /* two of them stand at each corner you hold */
  function unionBrain(p, dt) {
    if (p.st === 'down' || p.stun > 0) return friendBrain(p, dt);
    let near = false;
    for (const q of PEDS)
      if (q.foe && q.mad && q.st !== 'down' && hyp(q.x - p.x, q.z - p.z) < 18) {
        near = true;
        break;
      }
    if (near && hyp(p.x - p.home[0], p.z - p.home[1]) < 26) return friendBrain(p, dt);
    const g = hyp(p.home[0] - p.x, p.home[1] - p.z);
    if (g > 0.6) {
      LAW.footTo(p, p.home[0], p.home[1], 1.5, dt, 0.3);
      return;
    }
    p.sp = 0;
    p.st = Math.sin(GAME.t * 0.4 + p.id * 2) > 0 ? 'talk' : 'idle';
    p.yaw = dampA(p.yaw, far(p) < 5 ? Math.atan2(PL.x - p.x, PL.z - p.z) : p.home[2], 4, dt);
  }
  function unionStep() {
    for (const t of TURF) {
      const d = hyp(t.ax - PL.x, t.az - PL.z),
        L = t.union || (t.union = []);
      for (let k = 0; k < 2; k++)
        if (L[k] && L[k] !== 1 && (!PEDS.includes(L[k]) || !L[k].post_))
          L[k] = 1; /* gone with you: his place stays empty until you have been away */
      if (t.own && d < 95 && !GAME.war) {
        for (let k = 0; k < 2; k++)
          if (!L[k]) {
            const x = t.ax + Math.sin(k * 2.4 + 1) * 1.5,
              z = t.az + Math.cos(k * 2.4 + 1) * 1.5;
            if (distSolid(x, z, 0.3)) {
              L[k] = 1;
              continue;
            }
            const p = makeFriend(x, z);
            p.brain = unionBrain;
            p.home = [x, z, k * 2.4 + 1 + PI];
            p.post_ = t;
            L[k] = p;
          }
      } else if (L.length && (d > 130 || !t.own)) {
        for (const p of L)
          if (p && p !== 1) {
            p.gone = true;
            p.keep = false;
          }
        L.length = 0;
      }
    }
  }
  HOOK.act.push(() => {
    if (PL.on || PL.dead) return null;
    for (const p of PEDS) {
      if (!p.friend || p.st === 'down' || Math.abs(p.x - PL.x) > 2 || Math.abs(p.z - PL.z) > 2 || far(p) > 1.9) continue;
      if (p.post_ && p.brain === unionBrain && C.fol.length < 3)
        return { txt: 'Come along with me  (' + C.fol.length + ' of 3)', fn: () => recruit(p) };
      if (p.mate && PL.sp < 0.5) return { txt: C.wait ? 'Come along' : 'Wait here', fn: whistle };
    }
    return null;
  });

  /* ---------- the phone: who thinks what of you, and the price of peace ---------- */
  const peace = i => Math.round((200 + 900 * Math.max(0, -C.rep[i])) / 10) * 10,
    MOOD = r =>
      r <= -0.7
        ? 'Out for blood. Not literally'
        : r <= RED
          ? 'After you'
          : r < -0.1
            ? 'Watching you'
            : r < 0.15
              ? 'Could not care less'
              : 'Almost friendly';
  function makePeace(i) {
    const c = peace(i);
    if (C.rep[i] > -0.1) {
      UI.toast('There is no quarrel');
      return false;
    }
    if (busy()) {
      UI.toast('Finish this first');
      return false;
    }
    if (PL.money < c) {
      UI.toast('They want ₹' + c);
      return false;
    }
    PL.money -= c;
    C.rep[i] = 0.05;
    SND.jingle('money');
    for (const p of PEDS) if (p.foe && p.turf === TURF[i] && !TURF[i].men.includes(p)) letGo_(p);
    for (const v of C.cars) if (v.crewT === TURF[i] && v.ai === 'chase') LAW.toLane(v);
    if (C.amb && C.amb.i === i) C.amb = null;
    UI.toast('Peace with the ' + TURF[i].crew + '. For now');
    saveGame();
    return true;
  }
  PIC.crews = [
    '#5a2f7a',
    '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2.500 19c0-4 2.500-6 5.500-6s4 1.300 4 1.300S13 13 16 13s5.500 2 5.500 6z"/>',
  ];
  {
    const app = () => ({
        n: 'Crews',
        t: 'Crews',
        d: 'टोळ्या',
        rows: TURF.map((t, i) =>
          t.own
            ? {
                t: t.area,
                s: 'Your corner. ' + t.crew + ': ' + MOOD(C.rep[i]).toLowerCase(),
                e: C.rep[i] < -0.1 ? '₹' + peace(i) : '',
                ic: 'crews',
                go: () => {
                  if (makePeace(i)) pDraw();
                },
              }
            : {
                t: t.crew,
                s: t.area + '. ' + MOOD(C.rep[i]),
                e: C.rep[i] < -0.1 ? '₹' + peace(i) : 'peace',
                ic: 'crews',
                go: () => {
                  if (makePeace(i)) pDraw();
                },
              },
        ).concat([
          {
            t: C.fol.length ? 'Send my men home' : 'My men',
            s: C.fol.length ? C.fol.length + ' with you' + (C.wait ? ', waiting' : '') : 'Nobody with you. They stand at your corners',
            go: () => {
              dismissAll(true);
              pDraw();
            },
          },
        ]),
      }),
      i = APPS.findIndex(q => q.k === 'file');
    APPS.splice(i < 0 ? APPS.length : i + 1, 0, {
      k: 'crews',
      n: 'Crews',
      b: () => C.rep.filter((r, i) => r <= RED && !TURF[i].own).length,
      go: () => pApp(app),
    });
  }

  /* ---------- once a step ---------- */
  HOOK.sim.push(dt => {
    duelStep(dt);
    if (PL.on && !PL.on.rider && FARE.st !== 2 && !FARE.board && typeof BACKSEAT !== 'undefined' && BACKSEAT[PL.on.type])
      for (const p of C.fol)
        if (p.car_ === PL.on) {
          PL.on.rider = p.o;
          break;
        }
    if ((C.t -= dt) > 0) return;
    C.t = 0.5;
    carsStep();
    unionStep();
    for (let i = C.calls.length - 1; i >= 0; i--) if (C.calls[i].done()) C.calls.splice(i, 1);
    for (let i = 0; i < 6; i++) if (C.rep[i] < 0) C.rep[i] = Math.min(0, C.rep[i] + 0.5 * 0.00028);
    if (!GAME.on || PL.dead || tune.crowd <= 0) return;
    if (under()) {
      for (const p of C.fol) if (!p.car_ && !C.wait && far(p) < 40) squeeze(p);
    } else if (!PL.ride)
      for (const p of C.fol)
        if (p.car_ && p.car_ !== PL.on) {
          alight(p);
          break;
        }
    /* one every half second */ for (const p of C.fol.slice())
      if (p.car_ === RIDE || under()) continue;
      else if (!p.car_ && !PEDS.includes(p)) {
        const k = C.fol.indexOf(p);
        C.fol.splice(k, 1);
      } else if (p.car_ && (p.car_.gone || (p.car_ !== PL.on && !VEHS.includes(p.car_)))) unseat(p.car_);
    const t = turfAt(PL.x, PL.z);
    /* the look-out: twelve paces off, with a gulel */ for (const q of TURF)
      if (!q.own && q.men.length === 3 && q.men[0].foe && !q.look && CANON.corners() > 1) {
        q.look = 1;
        const a = q.yaw + 1.2;
        for (const r of [11, 9, -10, 13]) {
          const x = q.ax + Math.sin(a) * r,
            z = q.az + Math.cos(a) * r;
          if (distSolid(x, z, 0.4) || blockAt(x, z) < 0) continue;
          const p = makeFoe(q, x, z, { arm: 0 });
          p.kit = 'gulel';
          p.yaw = q.yaw;
          q.men.push(p);
          break;
        }
      } else if (!q.men.length) q.look = 0;
    if (busy() || WANTED.stars > 1 || CANON.corners() < 2) return;
    /* rounds in their own streets */ if (t && !t.own && C.cars.length < 2 && (C.cT = (C.cT ?? 6) - 0.5) < 0) {
      C.cT = 18;
      const q = LAW.lawRoad(90, 180);
      if (q) crewCar(t.i, q);
    }
    /* visitors after a big win */ if (C.amb && (C.amb.t -= 0.5) < 0) {
      const a = C.amb;
      if (!TURF[a.i].own && C.rep[a.i] <= RED + 0.2 && foes() < most() - 3) {
        C.amb = null;
        crewCall(PL.on ? 'chase' : 'ambush', { turf: a.i, n: 4, arm: 0.35 });
      } else if (a.t < -60) C.amb = null;
    }
    /* and a quarrel now and then */ if (!C.duel && !(typeof EVT !== 'undefined' && EVT.on) && (C.dT -= 0.5) < 0) {
      C.dT = 170 + rng() * 120;
      const q = foes() < 4 && LAW.footSpot(38, 66);
      if (q && !LAW.quietAt(q[0], q[1])) {
        const i = t ? t.i : 0,
          j = (i + 1 + Math.floor(rng() * 5)) % 6;
        duelStart(q[0], q[1], i, j, Q.level > 1 ? 3 : 2);
      }
    }
  });
  {
    /* a new scene starts clean */ const cc = clearCops;
    clearCops = function () {
      cc();
      for (const c of C.calls.slice()) if (!GAME.active) c.gone();
      for (const v of C.cars)
        if (v.ai === 'chase' && !v.call && v !== PL.on) {
          v.keep = false;
          v.gone = true;
        }
    };
  }
  (HOOK.reset = HOOK.reset || []).push(() => {
    C.fol.length = C.calls.length = C.cars.length = 0;
    C.wait = false;
    C.duel = C.amb = null;
    C.dT = 120;
    C.cT = 6;
    for (const t of TURF) {
      t.union = null;
      t.look = 0;
    }
  });
  HOOK.save.crews = {
    get: () => C.rep.map(r => +r.toFixed(3)),
    set: r => {
      if (Array.isArray(r))
        r.forEach((v, i) => {
          if (i < 6 && Number.isFinite(v)) C.rep[i] = clamp(v, -1, 1);
        });
    },
  };
  Object.assign(C, { ranged, findCover, duelStart, crewCar, hunt, disarm, whistle, makePeace, peace, letGo: letGo_, unseat, menOut });
  return { CREW: C, crewCall, crewRep, crewFeel, recruit, followers, dismissAll };
})();
