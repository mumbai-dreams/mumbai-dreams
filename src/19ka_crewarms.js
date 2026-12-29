/* ============================================================
   19ka  WHAT THE CREWS CARRY. They hold the same weapons as you, in the same machine (19gb): they draw, take aim, shoot, run out, load and can be
         disturbed at it. Whoever is loading does not shoot: that is the moment to run at him. With an empty bag he throws the thing away and comes with his fists.
         Two of them at most stand up to shoot at the same time; the others wait behind their cover (19k finds it).
         19k says who gets something to throw or shoot with (p.kit); here it becomes a weapon with a count of its own (p.arm)

   FOR OTHER FILES
        armFoe(p, 'popat', n)    gives him a weapon with n balls; p.arm is his machine, p.arm.bag what he has left
        dropArm(p)               it falls on the road, with what is left in it. Yours, if you want it
   ============================================================ */
const { CARM, armFoe, dropArm } = (() => {
  const C = { list: new Set(), up: 0, most: 2, log: null, onSting: null /* for tests: called whenever a ball of theirs reaches you */ };
  /* all: what he has with him, wind: seconds he takes aim (you see it), n: shots in a row, gap between them, err: how far he strays (radians), v: slower than yours, so that you can see it coming, hurt: what it costs you, drop: at most so many for you */
  const FOE = {
    gulel: { all: 14, wind: 0.8, n: [1, 1], gap: 1, err: 0.06, v: 30, hurt: 7, drop: 12 },
    popat: { all: 24, wind: 0.55, n: [2, 4], gap: 0.4, err: 0.085, v: 33, hurt: 5, drop: 12 },
    dabba: { all: 72, wind: 0.75, n: [6, 10], gap: 0, err: 0.11, v: 31, hurt: 3, drop: 30 },
    dhappa: { all: 12, wind: 0.85, n: [1, 2], gap: 0.85, err: 0.065, v: 19, hurt: 13, drop: 5, push: 1 },
    rocket: { all: 4, wind: 1.15, n: [1, 1], gap: 1, err: 0.05, v: 13, drop: 2 },
    balloon: { all: 6, wind: 0.75, n: [1, 1], gap: 1, drop: 4 },
    gulal: { all: 5, wind: 0.75, n: [1, 1], gap: 1, drop: 3 },
    sutli: { all: 3, wind: 1.1, n: [1, 1], gap: 1, drop: 1 },
    ladi: { all: 3, wind: 0.9, n: [1, 1], gap: 1, drop: 2 },
  };
  const lies = p => p.st === 'down' || p.st === 'floor',
    lerpN = (a, b) => a + Math.floor(rng() * (b - a + 1));
  /* who gets what: the look-out keeps his gulel, and the noisy things come later in the story */
  function choose(p) {
    const k = p.kit;
    if (k !== 'gulel' || !p.mad) return FOE[k] ? k : 'gulel';
    const m = GAME.mission || 0,
      r = rng();
    return m < 3
      ? r < 0.65
        ? 'gulel'
        : 'popat'
      : m < 6
        ? r < 0.35
          ? 'gulel'
          : r < 0.75
            ? 'popat'
            : r < 0.9
              ? 'dabba'
              : 'dhappa'
        : r < 0.2
          ? 'gulel'
          : r < 0.55
            ? 'popat'
            : r < 0.8
              ? 'dabba'
              : 'dhappa';
  }
  function armFoe(p, k, n) {
    const A = ARMS[k],
      F = FOE[k];
    if (!A || !F) return null;
    const all = Math.max(0, Math.floor(n ?? F.all)),
      g = (p.arm = gunNew(p, { ammo: { [k]: all }, mag: A.cap ? { [k]: Math.min(A.cap, all) } : {} }));
    g.shoot = shootFoe;
    g.say = partSound;
    g.log = C.log;
    p.kit = null;
    if (p.weapon) p.wpn0 = p.weapon;
    p.weapon = null;
    p.armW = k;
    p.aw = { gun: k, aim: false, fire: false, load: false, press: false };
    p.rs = '';
    p.kT = p.armK = p.armP = p.armD = 0;
    p.armY = p.yaw;
    p.close = 0;
    C.list.add(p);
    return g;
  }
  /* it falls at his feet and jumps a little. Nothing is made up: what lies there is what he had left, or the last few out of his pocket */
  function dropArm(p, quiet) {
    const g = p.arm;
    if (!g) return null;
    const k = p.armW,
      n = g.bag.ammo[k] || 0,
      F = FOE[k];
    p.arm = p.aw = null;
    p.rs = '';
    p.armK = 0;
    p.close = 0;
    if (!lies(p)) p.weapon = p.wpn0 || null;
    p.wpn0 = null;
    C.list.delete(p);
    if (p.gone) return null;
    const a = p.yaw + (rng() - 0.5) * 1.6,
      t = newItem((ARMS[k].slot > 3 && ARMS[k].slot < 7 ? 'g_' : 'w_') + k, p.x, p.y + 0.8, p.z, rng() * TAU, {
        amt: clamp(n, 1 + Math.floor(rng() * 2), F.drop),
        fly: true,
        vx: Math.sin(a) * 1.3,
        vy: 1.5,
        vz: Math.cos(a) * 1.3,
      });
    if (hyp(p.x - PL.x, p.z - PL.z) < 40) ZAP.ping(p.x, p.z);
    if (!quiet && !lies(p)) UI.toast('Disarmed');
    return t;
  }
  /* ---------- a shot of theirs ---------- */
  const _v = [0, 0, 0],
    PULL = { gulel: 9.8, popat: 9.8, dabba: 9.8, dhappa: 11 };
  function mouth(p, g) {
    const H = g.H;
    if (H && H.mz && GAME.t - (H.mzT ?? -9) < 0.15 && hyp(H.mz[0] - p.x, H.mz[2] - p.z) < 1.4) return H.mz.slice();
    const y = p.armY ?? p.yaw;
    return [p.x + Math.sin(y) * 0.6, p.y + (p.st === 'gunkneel' ? 0.98 : 1.44), p.z + Math.cos(y) * 0.6];
  }
  function shootFoe(g) {
    const p = g.who,
      k = g.gun,
      F = FOE[k],
      A = ARMS[k],
      h = mouth(p, g),
      O = PL.on,
      vx = O ? O.vx || 0 : PL.vx || 0,
      vz = O ? O.vz || 0 : PL.vz || 0,
      mv = hyp(vx, vz),
      d = hyp(PL.x - h[0], PL.z - h[2]) || 1;
    g.kick = 1;
    g.kx = (rng() - 0.5) * 2;
    if (A.lob) {
      const t = clamp(d / 12.5, 0.4, 1.6);
      armLob(
        [h[0], h[1] + 0.2, h[2]],
        [PL.x + vx * t * 0.55 + (rng() - 0.5) * 1.2, PL.y + 0.3, PL.z + vz * t * 0.55 + (rng() - 0.5) * 1.2],
        _v,
      );
      armShot(k, h[0], h[1] + 0.2, h[2], _v[0], _v[1], _v[2], { by: p, from: p, hue: p.id % 4 });
      SND.whoosh(0.6);
      return;
    }
    /* he leads you a little, strays more when you run, and his first shots are his worst */ const t = d / F.v,
      lead = O ? 0.8 : 0.4 + rng() * 0.6,
      e = (F.err + 0.003 * Math.min(6, mv)) * (PL.low && !O ? 1.25 : 1) * (p.nerve || 1) * d,
      q = () => (rng() + rng() - 1) * e,
      T = [
        PL.x + vx * t * lead + q(),
        PL.y + (O ? 1 : PL.person.st === 'down' ? 0.25 : PL.low ? 0.8 : 1.2) + q() * 0.6,
        PL.z + vz * t * lead + q(),
      ];
    p.nerve = Math.max(1, (p.nerve || 1) * 0.9);
    if (k === 'rocket') {
      const x = T[0] - h[0],
        y = T[1] - h[1],
        z = T[2] - h[2],
        l = Math.hypot(x, y, z) || 1;
      armShot(k, h[0], h[1], h[2], (x / l) * F.v, (y / l) * F.v, (z / l) * F.v, { by: p, from: p, life: clamp(d / 27 + 0.25, 0.5, 1.7) });
      ZAP.whistle(h[0], h[2]);
      return;
    }
    launch(h, T, F.v, PULL[k], _v);
    armShot(A.ball || k, h[0], h[1], h[2], _v[0], _v[1], _v[2], { by: p, from: p, g: k, hue: g.n % 4, onYou: s => sting(s, k) });
    armBreath(k, h, _v);
    armSnd('s_' + k, h[0], h[2], 1) || (k === 'gulel' ? ZAP.twang(h[0], h[2]) : ZAP.pock(h[0], h[2], 1.1));
    if (!(p.scT > GAME.t)) {
      p.scT = GAME.t + 4;
      scare(p.x, p.z, 8);
    }
  }
  /* what it does to you. A marble stings and jolts the sight, a rubber ball makes you take a step back and disturbs whatever your hands were at */
  function sting(s, k) {
    const F = FOE[k],
      l = hyp(s.vx, s.vz) || 1,
      nx = s.vx / l,
      nz = s.vz / l,
      P = PL.person,
      st = P.st,
      at = P.at,
      part = hitPart(P, s.x, s.y, s.z, nx, nz),
      m = { head: 1.4, body: 1, arm: 0.8, leg: 0.8 }[part],
      sh = CAM.shake;
    armSnd(part === 'head' ? 'm_skull' : 'm_man', PL.x, PL.z, F.push ? 1 : 0.7) || ZAP.pock(PL.x, PL.z);
    hurtPlayer(F.hurt * m, nx * (F.push ? 3 : 1), nz * (F.push ? 3 : 1));
    if (!F.push) {
      if (P.st === 'hit' && st !== 'hit' && !PL.dead) {
        P.st = st;
        P.at = at;
      }
      CAM.shake = Math.max(sh, Math.min(CAM.shake, 0.26));
    } else if (!PL.on && !PL.dead) {
      PL.vx += nx * 2.2;
      PL.vz += nz * 2.2;
      gunBreak(MYG, 'blow');
    }
    AIM.ry += 0.01 * m * (F.push ? 2 : 1);
    AIM.rx += (rng() - 0.5) * 0.022 * (F.push ? 2 : 1);
    if (C.onSting) C.onSting(k, part);
  }
  /* ---------- how he fights ---------- */
  /* whoever steps out to shoot takes one of the two places at once, not a moment later, or a third slips in */ const isUp = p =>
      p.rs === 'aim' || p.rs === 'peek',
    go = (p, s) => {
      const was = isUp(p);
      p.rs = s;
      p.kT = 0;
      if (isUp(p) !== was) C.up += was ? -1 : 1;
      if (s === 'aim') {
        p.left = lerpN(...FOE[p.armW].n);
        p.n0 = p.n1 = p.arm.n;
        p.nx = 0;
        p.nerve = Math.max(p.nerve || 1, 1.5);
      }
    };
  /* somebody of his own, or a passer-by, stands in the line */
  const inTheWay = (p, d) => {
    const ux = (PL.x - p.x) / d,
      uz = (PL.z - p.z) / d;
    for (const q of PEDS) {
      if (q === p || lies(q) || q.gone) continue;
      const x = q.x - p.x,
        z = q.z - p.z,
        t = x * ux + z * uz;
      if (t > 0.5 && t < d - 0.4 && Math.abs(x * uz - z * ux) < 0.42) return true;
    }
    return false;
  };
  /* does a car stand between two points, high enough for somebody on one knee? */
  function carWall(x0, z0, x1, z1, tall = 1.05) {
    let hit = false;
    vehiclesNear((x0 + x1) / 2, (z0 + z1) / 2, hyp(x1 - x0, z1 - z0) / 2 + 4, v => {
      if (hit || v.S.two || v.S.h < tall || hyp(v.vx || 0, v.vz || 0) > 1.5) return;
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
        const a = (-h - p) / d,
          b = (h - p) / d;
        lo = Math.max(lo, Math.min(a, b));
        hi = Math.min(hi, Math.max(a, b));
        if (lo > hi) return;
      }
      hit = true;
    });
    return hit;
  }
  /* out of your sight at the height of a man on one knee */ const covered = (x, z) =>
    carWall(PL.x, PL.z, x, z) || !clearSight(PL.x, PL.y + 1.5, PL.z, x, 0.9, z, false);
  const free = (x, z) => !distSolid(x, z, 0.34) && groundAt(x, z, 0.6) > -0.5 && LAND(x, z),
    LOADSAY = ['Wait, wait! I am loading!', 'Marbles! Who has the marbles?', 'Khatam! Cover me!', 'One minute, one minute!'];
  let sayT = 0;
  function callOut(p) {
    if (GAME.t < sayT || hyp(p.x - PL.x, p.z - PL.z) > 24) return;
    sayT = GAME.t + 13;
    SND.shout(p);
    if (!UI.talking) UI.say('Goon', LOADSAY[Math.floor(rng() * LOADSAY.length)], 1.6);
  }
  function shooter(p, dt, fists) {
    const g = p.arm,
      W = p.aw,
      k = p.armW,
      F = FOE[k],
      A = ARMS[k],
      dx = PL.x - p.x,
      dz = PL.z - p.z,
      d = hyp(dx, dz) || 1,
      all = g.bag.ammo[k] || 0,
      m = A.cap ? g.bag.mag[k] || 0 : all,
      busy = g.st === 'Reloading',
      face = (w = 11) => {
        p.yaw = dampA(p.yaw, Math.atan2(dx, dz), w, dt);
      },
      stop = s => {
        p.sp = damp(p.sp || 0, 0, 12, dt);
        p.st = s;
      };
    W.gun = k;
    W.aim = W.fire = W.load = W.press = false;
    p.kT += dt;
    PL.fightT = Math.max(PL.fightT, d < 18 ? 2 : 0);
    if (d > 60) {
      p.mad = !!GAME.war || !!p.call;
      p.rs = '';
      stop('idle');
      return;
    }
    /* nothing left */ if (!all && gunFree(g) && g.gun && !(p.kT < 0.4 && p.rs === 'after')) {
      dropArm(p, true);
      return fists(p, dt);
    }
    /* you are too near for toys: he puts it away, and until that is done he can only back off. A half-loaded weapon keeps what is in it */
    if (d < 3 && !PL.on) p.close = 1.5;
    if (p.close > 0) {
      p.close -= dt;
      W.gun = null;
      p.rs = '';
      if (g.gun) {
        face();
        p.st = 'walk';
        p.sp = -1.5;
        const x = p.x - (dx / d) * 1.5 * dt,
          z = p.z - (dz / d) * 1.5 * dt;
        if (free(x, z)) {
          p.x = x;
          p.z = z;
          pushOut(p, 0.32);
        } else p.sp = 0;
        return;
      }
      p.weapon = p.wpn0 || null;
      return fists(p, dt);
    }
    if (p.weapon) {
      p.wpn0 = p.weapon;
      p.weapon = null;
    }
    if (!p.rs) go(p, 'look');
    if (d < 5 && !PL.on && p.rs !== 'back' && !busy && p.rs !== 'aim' && rng() < 2 * dt) go(p, 'back');
    const low = A.cap && all > m && m < Math.max(1, A.cap * 0.5);
    switch (p.rs) {
      case 'look':
        p.cv = CREW.findCover(p);
        go(p, 'go');
        return;
      case 'go': {
        const c = p.cv;
        if (!c) {
          /* nothing to hide behind: he keeps his distance and keeps moving, and loads on one knee */ if (low) return go(p, 'load');
          const w = clamp(12 - d, -1, 1),
            sd = p.side || 1;
          if (Math.abs(12 - d) > 2.5) LAW.footTo(p, p.x - (dx / d) * w * 3, p.z - (dz / d) * w * 3, 3.2, dt, 0.2);
          else LAW.footTo(p, p.x + (dz / d) * 2 * sd, p.z - (dx / d) * 2 * sd, 1.7, dt, 0.2);
          if (p.kT > 1.2 + (p.id % 5) * 0.2) {
            if (C.up < C.most) go(p, 'aim');
            else {
              p.kT = 0.4;
              p.side = -sd;
            }
          }
          return;
        }
        if (LAW.footTo(p, c.x, c.z, 4.8, dt, 0.3) < 0.55 || p.kT > 5) go(p, 'hide');
        return;
      }
      case 'hide':
        stop('gunkneel');
        face(8);
        if (busy) {
          p.kT = 0;
          if (A.load === 'one' && m > 0 && d < 7) W.press = true;
          return;
        }
        if (low) {
          W.load = true;
          callOut(p);
          return;
        }
        if (p.kT < 0.5 + (p.id % 7) * 0.1 || C.up >= C.most) return;
        if ((p.cv && !covered(p.cv.x, p.cv.z)) || (p.turns = (p.turns || 0) + 1) > 3) {
          p.turns = 0;
          return go(p, 'look');
        }
        go(p, 'peek');
        return;
      case 'load':
        stop('gunkneel');
        face(8);
        if (busy) {
          p.was = 1;
          if (A.load === 'one' && m > 0 && d < 7) W.press = true;
          return;
        }
        if (p.was || !low || p.kT > 1.5) {
          p.was = 0;
          return go(p, 'go');
        }
        W.load = true;
        callOut(p);
        return;
      case 'peek':
        if (!p.cv) return go(p, 'aim');
        if (LAW.footTo(p, p.cv.X, p.cv.Z, 3, dt, 0.15) < 0.3 || p.kT > 1.1) go(p, 'aim');
        return;
      case 'aim': {
        stop('gunstand');
        face();
        W.aim = true;
        if (k === 'gulel' && p.kT - dt <= 0) ZAP.stretch(p.x, p.z);
        if (p.kT < F.wind || (!gunFree(g) && g.st !== 'Firing')) {
          if (p.kT > 4) go(p, 'after');
          return;
        }
        if (g.n !== p.n1) {
          p.n1 = g.n;
          p.nx = F.gap * (0.8 + rng() * 0.5);
        }
        if (g.n - p.n0 >= p.left || !m) return go(p, 'after');
        p.nx -= dt;
        const can =
          d < 36 &&
          !PL.dead &&
          !(LAW.give > 0) &&
          !LAW.quietAt(PL.x, PL.z) &&
          !LAW.quietAt(p.x, p.z) &&
          clearSight(p.x, p.y + 1.5, p.z, PL.x, PL.y + (PL.low ? 0.9 : 1.25), PL.z, false) &&
          !inTheWay(p, d);
        if (!can) {
          if ((p.wT = (p.wT || 0) + dt) > 1.1) {
            p.wT = 0;
            go(p, 'after');
          }
          return;
        }
        p.wT = 0;
        W.fire = p.nx <= 0;
        return;
      }
      case 'after':
        stop('gunstand');
        face();
        W.aim = p.kT < 0.3;
        if (p.kT > 0.42) go(p, p.cv ? 'duck' : 'go');
        return;
      case 'duck':
        if (LAW.footTo(p, p.cv.x, p.cv.z, 3.6, dt, 0.15) < 0.3 || p.kT > 1.2) go(p, 'hide');
        return;
      case 'back': {
        const x = p.x - (dx / d) * 4,
          z = p.z - (dz / d) * 4;
        if (!free(x, z)) {
          p.cv = null;
          return go(p, m && C.up < C.most ? 'aim' : 'look');
        }
        LAW.footTo(p, x, z, 4.6, dt, 0.3);
        if (d > 8.5 || p.kT > 1.6) go(p, 'look');
        return;
      }
      default:
        go(p, 'look');
    }
  }
  {
    const fb = foeBrain,
      calm = p => {
        const W = p.aw;
        W.aim = W.fire = W.load = W.press = false;
        W.gun = p.armW;
      };
    foeBrain = function (p, dt) {
      if (p.kit && !p.duel) armFoe(p, choose(p));
      if (!p.arm) return fb(p, dt);
      if (lies(p) || PL.held === p) {
        dropArm(p, lies(p));
        return fb(p, dt);
      }
      if (p.step || p.duel || p.stun > 0 || !p.mad || PL.dead) {
        calm(p);
        return fb(p, dt);
      }
      shooter(p, dt, fb);
    };
    const hp = hitPed;
    hitPed = function (p, d, nx, nz, kb, by) {
      hp(p, d, nx, nz, kb, by);
      const g = p.arm;
      if (!g || !g.gun) return;
      if (lies(p) || (by === 'player' && (d >= 22 || rng() < 0.3))) dropArm(p, lies(p));
      else gunBreak(g, 'blow');
    };
    const da = CREW.disarm;
    CREW.disarm = p => (p.arm ? dropArm(p) : da(p));
  }
  /* once a step for everybody who carries something: his arm comes up or goes down, and his machine goes on */
  HOOK.sim.push(function ARMSIM2(dt) {
    if (!C.list.size) return;
    let up = 0;
    for (const p of C.list) {
      const g = p.arm,
        W = p.aw;
      if (!g || p.gone || !PEDS.includes(p)) {
        p.arm = p.aw = null;
        C.list.delete(p);
        continue;
      }
      if (lies(p) && g.gun) {
        dropArm(p, true);
        continue;
      }
      if (!p.foe) {
        /* it is over for him: away with it */ W.gun = null;
        W.aim = W.fire = W.load = false;
      }
      const A = ARMS[g.gun] || ARMS[p.armW],
        pull = g.gun === 'gulel' || g.gun === 'rocket',
        on = W.aim && g.held && gunFree(g) | (g.st === 'Firing');
      p.armK = damp(p.armK, on ? 1 : 0, on ? (A.w > 0.4 ? 9 : 12) : 8, dt);
      if (p.armK < 0.004) p.armK = 0;
      const dx = PL.x - p.x,
        dz = PL.z - p.z,
        d = hyp(dx, dz) || 1;
      p.armY = on ? dampA(p.armY ?? p.yaw, Math.atan2(dx, dz), 9, dt) : dampA(p.armY ?? p.yaw, p.yaw, 6, dt);
      p.armP = damp(p.armP || 0, on ? clamp(Math.atan2(PL.y + (PL.low ? 0.8 : 1.2) - p.y - 1.42, d), -0.7, 0.7) : 0, 9, dt);
      p.armD = !pull
        ? 1
        : g.st === 'Firing'
          ? 0
          : on && magFoe(p) > 0
            ? Math.min(1, (p.armD || 0) + dt / (FOE[p.armW].wind * 0.7))
            : damp(p.armD || 0, 0, 9, dt);
      gunStep(g, dt, {
        gun: W.gun,
        aim: W.aim,
        fire: W.fire && p.armK > 0.85 && (!pull || p.armD > 0.95),
        press: W.press,
        load: W.load,
        auto: false,
        stop: p.step ? 'car' : p.stun > 0 ? 'blow' : '',
      });
      if (isUp(p)) up++;
      if (!p.foe && !g.gun && g.st === 'Idle') {
        p.arm = p.aw = null;
        C.list.delete(p);
      }
    }
    C.up = up;
  });
  const magFoe = p => (ARMS[p.armW].cap ? p.arm.bag.mag[p.armW] || 0 : p.arm.bag.ammo[p.armW] || 0);
  (HOOK.reset = HOOK.reset || []).push(() => {
    for (const p of C.list) p.arm = p.aw = null;
    C.list.clear();
    C.up = 0;
  });
  Object.assign(C, { FOE, shooter, sting, inTheWay, choose, covered, carWall });
  return { CARM: C, armFoe, dropArm };
})();
