/* ============================================================
   19gb  STATES AND AIMING. One machine for one weapon in one pair of hands, the same for you and for the crews:
           Idle, Equipping, Aiming, Firing, Reloading, Unequipping, Interrupted
         GFLOW says which state may follow which, and nothing else is possible: a shot during a reload, for instance, is not in the table.
         There is one clock (g.t of g.T seconds, g.u from 0 to 1) and what happens on the way (magazine out, in, snap) hangs on that clock.
         The hands (19gc) are drawn from the same clock, so picture, sound and numbers cannot run apart.
         A blow, a fall, water, a car, a film, a talk or a menu leads to Interrupted and from there to Idle: what was loaded stays loaded, the reload starts again.
         Then the player's side: his buttons, the view over the shoulder, feet while aiming, where a shot really goes, the sight

   FOR OTHER FILES
        gunBreak(g, why)      whoever has a machine is stopped in what he does with his hands (MYG = the player's)
        armsOff(true/false)   everything away and the keys asleep, for films and talks
        AIM.k 0..1 the weapon is up, AIM.z the view is over the shoulder, AIM.ref who is under the sight
   ============================================================ */
const {
  GST,
  GFLOW,
  MYG,
  AIM,
  gunNew,
  gunStep,
  gunTo,
  gunBreak,
  gunFree,
  gunLoad,
  armsOff,
  canAim,
  tossOut,
  bestTarget,
  aimPoint,
  muzzleNow,
  aimHelp,
  spreadNow,
  handsFull,
  partSound,
  armBreath,
} = (() => {
  const GST = ['Idle', 'Equipping', 'Aiming', 'Firing', 'Reloading', 'Unequipping', 'Interrupted'];
  const GFLOW = {
    Idle: ['Equipping', 'Aiming', 'Firing', 'Reloading', 'Unequipping', 'Interrupted'],
    Equipping: ['Idle', 'Unequipping', 'Interrupted'],
    Aiming: ['Idle', 'Firing', 'Reloading', 'Unequipping', 'Interrupted'],
    Firing: ['Idle', 'Aiming', 'Interrupted'],
    Reloading: ['Idle', 'Aiming', 'Unequipping', 'Interrupted'],
    Unequipping: ['Idle', 'Equipping', 'Interrupted'],
    Interrupted: ['Idle'],
  };
  /* moments in drawing and putting away: from here on it is in the hand, or on the belt */
  const EV = { Equipping: [[0.4, 'grab']], Unequipping: [[0.6, 'stow']] };
  /* who: the person, bag: { ammo, mag } as in WPN. gun: what the machine holds, held: it is in his hand (else on belt or back), out: the old magazine is out of the weapon, hot: spread left over from the last shots */
  function gunNew(who, bag) {
    return {
      who,
      bag: bag || { ammo: {}, mag: {} },
      st: 'Idle',
      t: 0,
      T: 0,
      u: 0,
      ev: 0,
      gun: null,
      held: false,
      out: false,
      hot: 0,
      kick: 0,
      kx: 0,
      n: 0,
      loads: 0,
      halt: false,
      bad: 0,
      why: '',
      was: '',
      shoot: null,
      say: null,
      log: null,
    };
  }
  function gunTo(g, st, T = 0, why = '') {
    if (!GFLOW[g.st].includes(st)) {
      g.bad++;
      if (g.log) g.log(g, g.st, st, why, false);
      return false;
    }
    const was = g.st;
    if (was === 'Reloading') {
      g.out = false;
      g.loads = 0;
      g.halt = false;
    }
    if (was === 'Equipping' || was === 'Unequipping') g.held = !!g.gun;
    g.was = was;
    g.st = st;
    g.t = g.u = 0;
    g.T = T;
    g.ev = 0;
    g.why = why;
    if (g.log) g.log(g, was, st, why, true);
    return true;
  }
  const gunFree = g => g.st === 'Idle' || g.st === 'Aiming';
  /* at once, from outside: the next step finds his hands busy or lets him start again */
  function gunBreak(g, why) {
    if (g.st === 'Interrupted') {
      g.t = 0;
      g.why = why;
      return;
    }
    if (g.gun || g.st !== 'Idle') gunTo(g, 'Interrupted', 0.16, why);
  }
  /* from the reserve into the weapon: the only place where that happens. What was left in the old magazine is still his, because only the difference moves */
  function gunLoad(g) {
    const A = ARMS[g.gun],
      b = g.bag,
      m = b.mag[g.gun] || 0,
      n = Math.min(A.load === 'one' ? 1 : A.cap - m, A.cap - m, (b.ammo[g.gun] || 0) - m);
    if (n > 0) b.mag[g.gun] = m + n;
    return Math.max(0, n);
  }
  function happen(g, n) {
    switch (n) {
      case 'grab':
        g.held = true;
        break;
      case 'stow':
        g.held = false;
        break;
      case 'out':
        g.out = true;
        break;
      case 'in':
        gunLoad(g);
        g.out = false;
        break;
      case 'shot':
        if (!spendArm(g.gun, g.bag)) return;
        g.n++;
        g.shoot && g.shoot(g);
        break;
    }
    if (g.say) g.say(g, n);
    if (g.log) g.log(g, g.st, n, 'event', true);
  }
  function events(g) {
    const A = ARMS[g.gun],
      L = g.st === 'Reloading' ? A.rv : g.st === 'Firing' ? null : EV[g.st];
    if (g.st === 'Firing') {
      if (!g.ev && g.t >= (g.at0 ? 0 : A.at || 0) - 1e-9) {
        g.ev = 1;
        happen(g, 'shot');
      }
      return;
    }
    if (L) while (g.ev < L.length && g.u >= L[g.ev][0] - 1e-9) happen(g, L[g.ev++][1]);
  }
  /* every part has its own sound, at the moment the hand does it (19ga makes them). With a controller he feels the magazine click home */
  const PARTS = {
    gulel: { dip: 'g_scoop', in: 'g_dry' },
    popat: { open: 'g_open', out: 'g_out', in: 'g_in', snap: 'g_snap' },
    dabba: { open: 'g_open', out: 'g_tinout', in: 'g_tinin', close: 'g_snap', pump: 'g_crank' },
    dhappa: { take: 'g_scoop', in: 'g_ball' },
    rocket: { take: 'g_draw', in: 'g_snap' },
  };
  function partSound(g, n) {
    const me = g === MYG,
      p = me ? PL : g.who;
    if (!p || n === 'shot') return;
    const s = n === 'grab' || n === 'stow' ? 'g_draw' : (PARTS[g.gun] || {})[n];
    if (s && (me || hyp(p.x - PL.x, p.z - PL.z) < 16)) armSnd(s, p.x, p.z, me ? (n === 'stow' ? 0.7 : 1) : 0.8);
    if (me && !PL.on && (n === 'in' || n === 'snap' || n === 'close' || n === 'pump'))
      rumble(n === 'in' ? 0.1 : 0.04, n === 'in' ? 0.22 : 0.3, 28);
  }
  /* w: gun = what he wants in his hand, aim, fire (wants to shoot now and the weapon is up), press (a fresh pull of the trigger), load (wants to reload), auto (reloads by himself when empty),
      stop = why his hands are busy or '', fast = no time for motions (he sits in a car) */
  function gunStep(g, dt, w) {
    tidyArms(g.bag);
    g.t += dt;
    g.hot = Math.max(0, g.hot - dt * (g.gun ? ARMS[g.gun].calm || 0.05 : 1));
    g.kick = Math.max(0, g.kick - dt * 5);
    if (w.stop) {
      if (g.st !== 'Interrupted') {
        if (g.gun || g.st !== 'Idle') gunTo(g, 'Interrupted', 0.16, w.stop);
      } else {
        g.t = 0;
        g.why = w.stop;
      }
      if (w.fast && g.gun !== (w.gun || null)) {
        g.gun = w.gun || null;
        g.held = !!g.gun;
      }
      return;
    }
    for (let i = 0; i < 4; i++) {
      const s = g.st;
      phase(g, w);
      if (g.st === s) break;
    }
  }
  function phase(g, w) {
    const want = w.gun || null,
      A = g.gun && ARMS[g.gun],
      b = g.bag;
    g.u = g.T > 0 ? Math.min(1, g.t / g.T) : 1;
    if (A) events(g);
    switch (g.st) {
      case 'Interrupted':
        if (g.t < g.T) return;
        if (w.fast && g.gun !== want) {
          g.gun = want;
          g.held = !!want;
        }
        gunTo(g, 'Idle');
        return;
      case 'Equipping':
        if (want !== g.gun) {
          const u = g.u;
          gunTo(g, 'Unequipping', A.un);
          g.t = (1 - u) * A.un;
          g.u = 1 - u;
          g.held = u > 0.4;
        } else if (g.u >= 1) gunTo(g, 'Idle');
        return;
      case 'Unequipping':
        if (want === g.gun) {
          const u = g.u;
          gunTo(g, 'Equipping', A.eq);
          g.t = (1 - u) * A.eq;
          g.u = 1 - u;
          g.held = u < 0.6;
        } else if (g.u >= 1) {
          g.gun = want;
          if (want) {
            gunTo(g, 'Equipping', ARMS[want].eq);
            g.held = false;
          } else gunTo(g, 'Idle');
        }
        return;
      case 'Firing':
        if (g.t < g.T) return;
        {
          const over = g.t - g.T;
          gunTo(g, w.aim ? 'Aiming' : 'Idle');
          g.over = over;
        }
        return;
      case 'Reloading': {
        if (want !== g.gun) {
          gunTo(g, 'Unequipping', A.un);
          g.held = true;
          return;
        }
        if (A.load === 'one' && w.press && b.mag[g.gun] > 0) g.halt = true;
        if (g.u < 1) return;
        const m = b.mag[g.gun] || 0;
        if (A.load === 'one' && !g.halt && m < A.cap && (b.ammo[g.gun] || 0) > m) {
          g.t -= g.T;
          g.T = A.rel;
          g.ev = 0;
          g.loads++;
          g.u = g.t / g.T;
          return;
        }
        gunTo(g, w.aim ? 'Aiming' : 'Idle');
        return;
      }
    }
    /* Idle or Aiming: his hands are free */ const over = g.over || 0;
    g.over = 0;
    if (want !== g.gun) {
      if (w.fast) {
        /* at the wheel it lies on the seat beside him */ g.gun = want;
        g.held = !!want;
        if (g.st !== 'Idle') gunTo(g, 'Idle');
        return;
      }
      if (g.gun) gunTo(g, 'Unequipping', A.un);
      else {
        g.gun = want;
        gunTo(g, 'Equipping', ARMS[want].eq);
        g.held = false;
      }
      return;
    }
    if (!A) {
      if (g.st !== 'Idle') gunTo(g, 'Idle');
      return;
    }
    const all = b.ammo[g.gun] || 0,
      m = A.cap ? b.mag[g.gun] || 0 : all,
      spare = A.cap ? all - m : 0;
    if (w.fire && m > 0) {
      gunTo(g, 'Firing', A.cd);
      g.t = Math.min(over, A.cd * 0.5);
      g.u = g.t / g.T;
      return;
    }
    if (A.cap && spare > 0 && m < A.cap && (w.load || (!m && (w.auto || A.cap === 1)))) {
      gunTo(g, 'Reloading', A.rel * (A.load === 'one' ? 1.2 : 1));
      return;
    }
    if (w.fire && g.dry) g.dry(g, all);
    const st = w.aim ? 'Aiming' : 'Idle';
    if (st !== g.st) gunTo(g, st);
  }

  /* ============================================================
   THE PLAYER
   ============================================================ */
  const AIM = {
    want: false,
    held: false,
    on: false,
    k: 0,
    z: 0,
    zt: 0,
    draw: 0,
    fire: 0,
    press: 0,
    trig: false,
    hip: 0,
    load: 0,
    pt: [0, 0, 0],
    dir: [0, 0, 1],
    hit: null,
    ref: null,
    dist: 0,
    block: null,
    lock: null,
    mark: 0,
    markH: false,
    markD: 0,
    since: 9,
    kick: 0,
    ry: 0,
    rk: 0,
    rx: 0,
    rj: 0,
    vehT: 0,
    sd: 1,
    L: 1.5,
    lean: 0,
    arc: [],
    land: null,
    cool: 0,
    cd: 1,
    lockT: 0,
  };
  const MYG = gunNew(null, WPN);
  /* nothing in the magazine: a click, and if there is nothing in the bag either, a word about it */ MYG.dry = (g, all) => {
    AIM.fire = 0;
    if (GAME.t < (AIM.dryT || 0)) return;
    AIM.dryT = GAME.t + 0.32;
    if (!all) emptyArm(g.gun);
    else {
      armSnd('g_dry', PL.x, PL.z, 0.8) || ZAP.click();
      if (!(AIM.dryH > GAME.t)) {
        AIM.dryH = GAME.t + 12;
        UI.toast('Empty  {reload} reload');
      }
    }
  };
  /* why his hands are not free, or '' */
  function handsFull() {
    const p = PL.person;
    if (!p) return 'nobody';
    if (PL.dead) return 'dead';
    if ((typeof CINE !== 'undefined' && CINE.on) || GAME.lock > 0) return 'film';
    if (WPN.off) return 'talk';
    if (PL.sea > 0) return 'water';
    if (PL.chute) return 'parachute';
    if (p.st === 'down') return 'fall';
    if (PL.net > 0) return 'net';
    if (typeof PANEL !== 'undefined' && PANEL.on) return 'shop';
    if (typeof PHONE !== 'undefined' && PHONE.on) return 'phone';
    if (PL.on) return '';
    if (PL.mo) return PL.mo.k === 'getin' ? 'car' : 'moving';
    if (PL.ride) return 'ride';
    if (PL.held) return 'grip';
    if (PL.pickT > 0) return 'picking up';
    if (PL.busy > 0) return 'drink';
    if (PL.act && PL.act.F) return 'blow of his own';
    if (p.st === 'hit' && p.at < 0.24) return 'blow';
    return '';
  }
  const canAim = () => !!WPN.cur && !PL.on && !PL.air && !handsFull();
  /* for missions and scenes: everything away, and wheel, sight and keys asleep until armsOff(false) */
  function armsOff(b) {
    WPN.off = !!b;
    if (b) {
      closeWheel(false);
      AIM.want = AIM.held = AIM.on = false;
      AIM.k = AIM.z = AIM.zt = AIM.hip = AIM.fire = 0;
      if (WPN.cur) {
        WPN.offCur = WPN.cur;
        WPN.cur = null;
      }
      gunBreak(MYG, 'talk');
    } else if (WPN.offCur) {
      if (!PL.on && !WPN.cur && !PL.item) WPN.cur = WPN.offCur;
      WPN.offCur = null;
    }
    UI.weapon();
  }
  /* a menu stops the clock of the game. The reload he was at begins anew afterwards, with what was loaded still loaded */
  {
    const pg = pauseGame;
    pauseGame = function (b) {
      if (b && GAME.on && !GAME.paused) gunBreak(MYG, 'menu');
      return pg(b);
    };
    HOOK.load.push(async () => {
      const m = UI.map;
      UI.map = function (o) {
        if (o && !UI.mapOpen) gunBreak(MYG, 'menu');
        return m.call(this, o);
      };
    });
  }
  (HOOK.reset = HOOK.reset || []).push(() => {
    Object.assign(MYG, gunNew(null, WPN), { dry: MYG.dry, shoot: MYG.shoot, say: MYG.say, log: MYG.log });
    AIM.zt = AIM.press = AIM.load = AIM.ry = AIM.rk = AIM.rx = AIM.rj = 0;
    AIM.block = null;
    WPN.tuck = null;
    tidyArms();
  });

  /* ---------- help with aiming: how much the view slows down over somebody, how softly it is drawn to him, how near he must be to the sight (radians). For a mouse, a controller, a finger ---------- */
  const HELP = {
    mouse: [
      [0, 0, 0.001, 0],
      [0, 0, 0.001, 0],
      [0.4, 0.9, 0.07, 0],
    ],
    pad: [
      [0, 0, 0.001, 0],
      [0.45, 1.7, 0.08, 0.34],
      [0.62, 4.2, 0.13, 0.68],
    ],
    touch: [
      [0, 0, 0.001, 0],
      [0.5, 3.2, 0.11, 0.4],
      [0.7, 6.5, 0.18, 0.75],
    ],
  };
  const aimDev = () => (PAD.on ? 'pad' : window.TOUCHPLAY ? 'touch' : 'mouse');
  /* aimHelp(device, level) = [how much slower, how strong the pull, how near, how far round he looks for somebody while the weapon comes up]. The level is the row 'Aim help' of the menu (SET.aimh): 0 off, 1 normal, 2 strong. Normal leaves a mouse alone */
  const aimHelp = (dev = aimDev(), lv = SET.aimh) => HELP[dev][clamp(lv ?? 1, 0, 2)];
  /* with a controller or a finger the sight settles on whoever is nearest while the weapon comes up. After that it is his own hand that aims */
  function settle(dt) {
    const A = AIM;
    if (!A.held) {
      A.to = undefined;
      return;
    }
    if (A.to === undefined) {
      const far = aimHelp()[3];
      A.to = far && canAim() ? bestTarget(far, 46) : null;
    }
    const t = A.to;
    if (!t) return;
    if (A.zt >= 1 || lyingP(t) || Math.max(Math.abs(PAD.rx || 0), Math.abs(PAD.ry || 0)) > 0.5) {
      A.to = null;
      return;
    }
    const c = camera.position,
      f = 1 - Math.exp(-15 * dt);
    CAM.yaw = wrapA(CAM.yaw + wrapA(Math.atan2(t.x - c.x, t.z - c.z) - CAM.yaw) * f);
    CAM.pitch = clamp(CAM.pitch + (Math.atan2(t.y + 1.2 * (t.o.size || 1) - c.y, hyp(t.x - c.x, t.z - c.z)) - CAM.pitch) * f, -1.05, 0.6);
  }
  function drawnIn(dt) {
    const A = AIM;
    A.lock = null;
    if (!A.held || !A.on || A.z < 0.3) return;
    const [slow, pull, cone] = aimHelp();
    if (!slow && !pull) return;
    const t = bestTarget(cone * 1.7, 46);
    if (!t) return;
    const c = camera.position,
      d = hyp(t.x - c.x, t.z - c.z),
      y = t.y + (t.st === 'cower' ? 0.75 : 1.2) * (t.o.size || 1),
      ey = wrapA(Math.atan2(t.x - c.x, t.z - c.z) - CAM.yaw),
      ep = Math.atan2(y - c.y, d) - CAM.pitch,
      off = hyp(ey, ep * 0.7),
      w = 1 - smooth(cone * 0.35, cone * 1.6, off);
    if (w <= 0) return;
    A.lock = t;
    const mv = hyp(MOUSE.dx, MOUSE.dy);
    MOUSE.dx *= 1 - slow * w;
    MOUSE.dy *= 1 - slow * w;
    /* it only follows while something moves: his hand, his feet or the other man */ const busy =
      mv > 0.2 || PL.sp > 0.3 || (t.sp || 0) > 0.3 || hyp(t.vx || 0, t.vz || 0) > 0.3;
    if (!pull || !busy) return;
    const f = 1 - Math.exp(-pull * w * dt);
    CAM.yaw = wrapA(CAM.yaw + ey * f);
    CAM.pitch = clamp(CAM.pitch + ep * f * 0.8, -1.05, 0.6);
  }
  {
    const ri = readInput;
    readInput = function (dt) {
      ri(dt);
      /* aiming by one press (SET.aim): the release of the button must not end it. 19p keeps the state, the mouse of 15 forgets it */ if (
        SET.aim &&
        !PAD.on &&
        typeof KEYS_ !== 'undefined' &&
        KEYS_.aim
      ) {
        if (PL.on || PL.dead || WPN.off) KEYS_.aim.on = false;
        else if (KEYS_.aim.on) IN.block = true;
      }
      const A = AIM,
        w = !!WPN.cur && !PL.on;
      if (PL.on && WPN.cur && (IN.block || (PAD.on && PAD.b[4] > 0.5))) A.vehT = 0.25;
      A.held = !!(w && IN.block);
      if (w) IN.block = false;
      A.trig = !!(MOUSE.l || (PAD.on && (PAD.b[7] > 0.5 || PAD.b[1] > 0.5))) && !WHL.on && !WPN.off;
      A.hip = Math.max(0, A.hip - dt);
      A.fire = Math.max(0, A.fire - dt);
      A.load = Math.max(0, A.load - dt);
      if (A.trig && !A.held && ARMS[WPN.cur] && ARMS[WPN.cur].auto && A.hip > 0) A.hip = Math.max(A.hip, 0.5);
      A.want = A.held || A.hip > 0;
      settle(dt);
      if (A.z > 0.05) {
        const s = lerp(1, PAD.on ? 0.55 : 0.62, A.z);
        MOUSE.dx *= s;
        MOUSE.dy *= s;
        drawnIn(dt);
      }
    };
  }
  /* a constable on his round is not a target that offers himself */ const BEAT = {
    beat: 1,
    curious: 1,
    ask: 1,
    giveup: 1,
    board: 1,
    event: 1,
  };
  /* whoever stands closest to the middle of the picture, crews and police first */
  function bestTarget(cone, far, skip) {
    if (SET.aimh === 0) return null;
    const c = camera.position;
    let b = cone,
      f = null;
    for (const p of PEDS) {
      if (p === skip || lyingP(p) || p.friend || (p.hold && !p.foe)) continue;
      const dx = p.x - c.x,
        dz = p.z - c.z,
        d = hyp(dx, dz);
      if (d > far || d < 1.2) continue;
      const a = Math.abs(wrapA(Math.atan2(dx, dz) - CAM.yaw)) + (p.foe || (p.cop && !BEAT[p.duty]) ? 0 : p.cop ? 0.3 : 0.16) + d * 0.002;
      if (a < b && clearSight(c.x, c.y, c.z, p.x, p.y + 1.3, p.z)) {
        b = a;
        f = p;
      }
    }
    return f;
  }

  /* ---------- where the ball leaves, and where it will really go ---------- */
  const _ad = new V3(),
    _lv = [0, 0, 0],
    _mz = [0, 0, 0];
  /* the mouth of the weapon as it was last drawn; if he was not drawn, worked out from where he stands */
  function muzzleNow(out = _mz) {
    if (GAME.t - WPN.handT < 0.12 && WPN.hand) {
      out[0] = WPN.hand[0];
      out[1] = WPN.hand[1];
      out[2] = WPN.hand[2];
      return out;
    }
    const s = Math.sin(CAM.yaw),
      c = Math.cos(CAM.yaw),
      l = WPN.cur === 'dabba' || WPN.cur === 'dhappa' ? 0.72 : 0.66,
      cp = Math.cos(CAM.pitch),
      sd = -0.08;
    out[0] = PL.x + s * l * cp + c * sd;
    out[1] = PL.y + (PL.low ? 0.98 : 1.46) + Math.sin(CAM.pitch) * l;
    out[2] = PL.z + c * l * cp - s * sd;
    return out;
  }
  function aimPoint() {
    const A = AIM,
      c = camera.position,
      arm = ARMS[WPN.cur];
    _ad.set(0, 0, -1).applyQuaternion(camera.quaternion);
    /* begin just before his own chest, not at the camera: what stands behind his back is no target */ const t0 = PL.on
        ? 3
        : Math.max(0.3, (PL.x - c.x) * _ad.x + (PL.y + 1.4 - c.y) * _ad.y + (PL.z - c.z) * _ad.z + 0.3),
      r = castRay(c.x, c.y, c.z, _ad.x, _ad.y, _ad.z, t0, arm && arm.lob ? 34 : 95, PL.on);
    A.pt[0] = r.x;
    A.pt[1] = r.y;
    A.pt[2] = r.z;
    A.hit = r.k;
    A.ref = r.k === 'ped' || r.k === 'veh' ? r.o : null;
    A.dist = r.t;
    A.block = null;
    A.nose = 0;
    if (!A.held && !(r.k === 'ped' && (r.o.foe || r.o.cop))) {
      /* a snap shot finds its own mark, unless he has switched the help off */ const p = bestTarget(0.34, arm && arm.lob ? 18 : 30);
      if (p) {
        A.pt[0] = p.x;
        A.pt[1] = p.y + 1.15;
        A.pt[2] = p.z;
        A.ref = p;
        A.hit = 'ped';
      }
    }
    if (arm && arm.lob && A.ref && A.hit === 'ped') {
      const p = A.ref,
        d = hyp(p.x - PL.x, p.z - PL.z),
        t = clamp(d / 12.5, 0.38, 1.75);
      A.pt[0] += clamp(p.vx || Math.sin(p.yaw) * (p.sp || 0), -4, 4) * t * 0.6;
      A.pt[2] += clamp(p.vz || Math.cos(p.yaw) * (p.sp || 0), -4, 4) * t * 0.6;
    }
    if (PL.on || !arm || arm.lob) return;
    /* is the mouth in a wall, or is there something between it and the point under the cross? */ const M = muzzleNow(),
      bx = M[0] - PL.x,
      bz = M[2] - PL.z,
      l = hyp(bx, bz) || 1,
      R = A.ref,
      hit = A.hit;
    let q = castRay(PL.x, M[1], PL.z, bx / l, 0, bz / l, 0.05, l, null, true);
    if (q.k === 'wall' || q.k === 'veh') {
      A.block = [q.x, q.y, q.z];
      A.nose = 1;
      return;
    }
    A.nose = 0;
    const dx = A.pt[0] - M[0],
      dy = A.pt[1] - M[1],
      dz = A.pt[2] - M[2],
      d = Math.hypot(dx, dy, dz);
    if (d < 0.5) return;
    q = castRay(M[0], M[1], M[2], dx / d, dy / d, dz / d, 0, d - 0.05, null);
    if (q.k && q.t < d - 0.45 && !(R && q.o === R)) {
      A.block = [q.x, q.y, q.z];
      if (q.k === 'ped') {
        A.ref = q.o;
        A.hit = 'ped';
      }
    } else {
      A.hit = hit;
      A.ref = R;
    }
  }
  /* how far a shot may stray, as an angle: feet, breath, crouching, the last shots */
  function spreadNow() {
    const S = ARMS[WPN.cur] && ARMS[WPN.cur].sp;
    if (!S) return 0.02;
    const A = AIM,
      br = 0.0035 * sat(1 - PL.st / 60),
      s = lerp(S[1], S[0], A.held ? smooth(0.2, 1, A.z) : 0) + S[2] * PL.sp + br;
    return Math.min(S[4], s * (PL.low ? 0.62 : 1) * (A.lean ? 0.8 : 1) + MYG.hot);
  }
  /* the ball leaves. Called by the machine at its moment, never by a key */
  function release(g) {
    const k = g.gun,
      A = ARMS[k],
      me = AIM;
    if (PL.on) return outOfWindow(g);
    aimPoint();
    let h = muzzleNow().slice();
    const p = me.pt.slice();
    me.fire = 0;
    me.draw = 0;
    me.since = 0;
    loopEv('act');
    /* the wall is closer than the weapon is long: it leaves before the wall, not behind it */ if (me.block && me.nose) {
      const b = me.block;
      h = [lerp(PL.x, b[0], 0.7), h[1], lerp(PL.z, b[2], 0.7)];
    }
    if (A.lob) {
      lobTo_(h, p, _lv);
      newArm(k, h, _lv, { hue: WPN.hue });
      SND.whoosh(0.8);
      rumble(0.12, 0.35, 70);
      if (k === 'ladi' || k === 'sutli') fxSparks(h[0], h[1], h[2], 6, fxCols.gold, 1.4, { life: 0.25, sz: 0.04 });
      if (k === 'balloon' || k === 'gulal') WPN.hue = Math.floor(rng() * 4);
      me.kick = 0.4;
      return;
    }
    const d = Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]) || 1,
      sp = spreadNow(),
      a = rng() * TAU,
      q = Math.sqrt(rng()) * (0.35 + 0.65 * rng()) * Math.tan(sp) * d,
      cy = Math.cos(CAM.yaw),
      sy = Math.sin(CAM.yaw);
    p[0] += cy * Math.cos(a) * q;
    p[2] -= sy * Math.cos(a) * q;
    p[1] += Math.sin(a) * q;
    const [up, side, back] = A.kick;
    if (k === 'rocket') {
      const v = 13;
      armShot(k, h[0], h[1], h[2], ((p[0] - h[0]) / d) * v, ((p[1] - h[1]) / d) * v, ((p[2] - h[2]) / d) * v, {
        life: clamp(d / 27 + 0.25, 0.5, 1.9) + (me.hit ? 1 : 0),
      });
      ZAP.whistle(h[0], h[2]);
      fxSparks(h[0], h[1], h[2], 22, fxCols.gold, 3, { life: 0.35, sz: 0.08 });
      fxPuffs(h[0], h[1], h[2], 6, [0.7, 0.68, 0.66], { sp: 1, life: 1.3, sz: 0.14, a: 0.45 });
      fxFlash(h[0], h[1], h[2], [1, 0.72, 0.4], 0.9, 0.22, 5);
      shake(0.18);
    } else {
      launch(h, p, A.v, A.g, _lv);
      newArm(A.ball || k, h, _lv, { g: k, hue: g.n % 4 });
      armBreath(k, h, _lv);
      armSnd('s_' + k, h[0], h[2], 1, { near: 1 }) || (k === 'gulel' ? ZAP.twang(h[0], h[2]) : ZAP.pock(h[0], h[2], 1.2));
    }
    g.hot = Math.min(A.sp[4], g.hot + A.sp[3] * (PL.low ? 0.7 : 1));
    g.kick = 1;
    g.kx = (rng() - 0.5) * 2;
    me.kick = back;
    me.ry += up * (PL.low ? 0.7 : 1);
    CAM.pitch = clamp(CAM.pitch + up * 0.16, -1.05, 0.6);
    me.rx += side * g.kx;
    rumble(sat(up * 9), sat(0.25 + back * 0.5), 50 + back * 90);
    if (back > 0.8) shake(0.12);
    if (A.noise > 9) heard(A.noise);
  }
  const lobTo_ = armLob,
    newArm = (k, h, v, o) => armShot(k, h[0], h[1], h[2], v[0], v[1], v[2], o);
  /* a puff of air and dust at the mouth */ function armBreath(k, h, v) {
    const l = Math.hypot(...v) || 1,
      x = v[0] / l,
      y = v[1] / l,
      z = v[2] / l;
    if (k === 'gulel') return;
    const big = k === 'dhappa';
    fxPuffs(h[0] + x * 0.06, h[1] + y * 0.06, h[2] + z * 0.06, big ? 9 : 2, [0.8, 0.78, 0.74], {
      sp: big ? 0.9 : 0.25,
      life: big ? 0.55 : 0.28,
      sz: big ? 0.09 : 0.035,
      gr: big ? 0.9 : 0.45,
      a: big ? 0.42 : 0.3,
      up: 0.15,
      vx: x * (big ? 3.2 : 2.2),
      vz: z * (big ? 3.2 : 2.2),
      r: 0.02,
      drag: 5,
      g: -0.05,
    });
  }
  /* what the street makes of the noise: heads turn, those close by get out of the way, an officer looks up */
  function heard(r) {
    const t = GAME.t;
    if (t - (AIM.heardT ?? -9) < 0.5) return;
    AIM.heardT = t;
    if (typeof lawNoise === 'function') lawNoise(PL.x, PL.z, r, 'cracker');
    scare(PL.x, PL.z, r * 0.42);
  }
  /* out of the window of whatever he drives */
  function outOfWindow(g) {
    const v = PL.on,
      k = g.gun;
    AIM.held = true;
    const s = wrapA(CAM.yaw - v.yaw) > 0 ? 1 : -1,
      q = toWorld(v, s * (v.S.hw + 0.25), v.S.drv ? v.S.drv[2] : 0),
      h = (WPN.hand = [q[0], v.y0 + Math.min(1.25, v.S.h * 0.72), q[1]]);
    WPN.handT = GAME.t;
    aimPoint();
    lobTo_(h, AIM.pt, _lv);
    armShot(k, h[0], h[1], h[2], _lv[0] + v.vx * 0.55, _lv[1], _lv[2] + v.vz * 0.55, { hue: WPN.hue });
    WPN.hue = Math.floor(rng() * 4);
    SND.whoosh(0.8);
    loopEv('act');
  }
  function tossOut() {
    const v = PL.on,
      k = WPN.cur;
    if (!v || !k || GAME.lock > 0 || PL.dead) return false;
    if (!ARMS[k].lob) {
      UI.toast('Only things you can throw work from a vehicle');
      return false;
    }
    if (!(WPN.ammo[k] > 0)) {
      emptyArm(k);
      return false;
    }
    if (MYG.gun !== k || !gunFree(MYG) || hushed()) return false;
    MYG.at0 = 1;
    const n = MYG.n;
    gunStep(MYG, 0, { gun: k, fire: true, fast: true, stop: handsFull() });
    MYG.at0 = 0;
    return MYG.n > n;
  }
  {
    const at = attack;
    attack = function () {
      if (WPN.off) return;
      const k = WPN.cur;
      if (!k || !GAME.on || GAME.paused || UI.mapOpen) return at();
      if (PL.on) {
        if (!PAD.on) tossOut();
        return;
      }
      if (WHL.on || GAME.lock > 0 || PL.dead || PL.sea || PL.person.st === 'down' || PL.held) return;
      if (hushed(AIM.on && AIM.hit ? AIM.pt : null)) return;
      AIM.fire = 0.34;
      AIM.press = 1;
      if (!AIM.held) AIM.hip = Math.max(AIM.hip, 0.95);
    };
  }

  /* ---------- one step of the player's own machine ---------- */
  MYG.shoot = release;
  MYG.say = partSound;
  function mine(dt) {
    const A = AIM,
      k = WPN.cur,
      W = k && ARMS[k],
      g = MYG,
      stop = handsFull(),
      up = A.k > 0.8 && ((k !== 'gulel' && k !== 'rocket') || A.draw > 0.96),
      quiet = k && A.trig && W && W.auto && hushedNow();
    const fire = !PL.air && !!W && !quiet && (W.lob ? A.fire > 0 && A.k > 0.5 : up && (A.fire > 0 || (W.auto && A.trig && A.on)));
    gunStep(g, dt, {
      gun: k,
      aim: A.on && A.held,
      fire: fire && !PL.on,
      press: A.press > 0,
      load: A.load > 0,
      auto: SET.autoreload !== 0,
      stop,
      fast: !!PL.on,
    });
    A.press = 0;
    if (g.st === 'Reloading') {
      A.load = 0;
      /* a shot asked for while he loads one by one comes as soon as this one is in; with a magazine only in the last moment */ if (g.halt)
        A.fire = Math.max(A.fire, 0.12);
      else if (g.u < 0.86) A.fire = 0;
    }
    A.cool = g.st === 'Firing' ? Math.max(0, g.T - g.t) : 0;
    A.cd = g.st === 'Firing' ? g.T : 1;
  }
  /* the same question as hushed(), without the notice, for a button that is held down */ const hushedNow = () =>
    typeof LAW !== 'undefined' && LAW.quietAt && !!LAW.quietAt(PL.x, PL.z);
  {
    const pf = playerFoot;
    playerFoot = function (dt) {
      const A = AIM,
        g = MYG,
        p = PL.person,
        ok = canAim() && WPN.ammo[WPN.cur] !== undefined;
      A.on = ok && A.want;
      pf(dt);
      if (PL.on) return;
      if (PL.air || !WPN.cur) A.on = false;
      const inHand = g.held && g.gun === WPN.cur && g.st !== 'Unequipping';
      A.k = damp(A.k, A.on && inHand && g.st !== 'Interrupted' ? 1 : 0, A.on ? (WPN.cur && ARMS[WPN.cur].w > 0.4 ? 15 : 19) : 9, dt);
      if (A.k < 0.004) A.k = 0;
      /* the view needs a fifth of a second, always the same */ A.zt = clamp(A.zt + (A.on && A.held ? dt : -dt) / 0.2, 0, 1);
      A.z = A.zt * A.zt * (3 - 2 * A.zt);
      A.since += dt;
      A.kick = Math.max(0, A.kick - dt * 5);
      A.mark = Math.max(0, A.mark - dt);
      if (A.on && (p.st === 'guard' || p.st === 'batidle')) p.st = PL.sp > 0.4 ? 'walk' : 'idle';
      else if (WPN.cur && !A.on && p.st === 'guard') p.st = PL.sp > 0.4 ? 'walk' : 'idle';
      const w = WPN.cur,
        pull = w === 'gulel' || w === 'rocket';
      if (pull) {
        const was = A.draw,
          may = A.on && gunFree(g) && magOf(w) > 0;
        if (may) A.draw = Math.min(1, A.draw + dt / (w === 'gulel' ? 0.24 : 0.3));
        else A.draw = g.st === 'Firing' ? 0 : damp(A.draw, 0, 9, dt);
        if (was === 0 && A.draw > 0 && w === 'gulel') ZAP.stretch(PL.x, PL.z);
      } else A.draw = 1;
      mine(dt);
    };
  }
  HOOK.sim.push(function ARMSIM(dt) {
    if (PL.on || PL.ride) {
      AIM.k = AIM.z = AIM.zt = 0;
      AIM.on = false;
      mine(dt);
    }
    /* the view jumps up with a shot and comes back by itself; a little of it stays */ const A = AIM;
    if (A.ry || A.rk || A.rx || A.rj) {
      const p = A.rk,
        q = A.rj;
      A.rk = damp(A.rk, A.ry, 34, dt);
      A.rj = damp(A.rj, A.rx, 34, dt);
      CAM.pitch = clamp(CAM.pitch + A.rk - p, -1.05, 0.6);
      CAM.yaw = wrapA(CAM.yaw + A.rj - q);
      A.ry = damp(A.ry, 0, 8, dt);
      A.rx = damp(A.rx, 0, 8, dt);
      if (Math.abs(A.ry) + Math.abs(A.rk) + Math.abs(A.rx) + Math.abs(A.rj) < 2e-5) A.ry = A.rk = A.rx = A.rj = 0;
    }
  });
  /* in shops, stations and among silence boards he puts it away by himself. Q takes it out again outside */
  HOOK.sim.push(dt => {
    if ((AIM.tk = (AIM.tk || 0) - dt) > 0) return;
    AIM.tk = 0.3;
    if (!WPN.cur || PL.on) return;
    const in_ = (typeof WALK !== 'undefined' && WALK.now) || PL.ride || hushedNow();
    if (!in_ || GAME.war || PEDS.some(p => p.foe && p.mad && !lyingP(p) && hyp(p.x - PL.x, p.z - PL.z) < 14)) return;
    const k = WPN.cur;
    takeArm('fist', true);
    WPN.last = k;
    WPN.tuck = k;
    UI.weapon();
  });
  {
    const ev = enterVehicle;
    enterVehicle = function (v) {
      ev(v);
      if (PL.on === v) {
        AIM.k = AIM.z = AIM.zt = 0;
        gunBreak(MYG, 'car');
        if (WPN.cur && !ARMS[WPN.cur].lob) {
          WPN.back = WPN.cur;
          WPN.cur = null;
          UI.weapon();
        }
      }
    };
    const xv = exitVehicle;
    exitVehicle = function (f) {
      const v = PL.on;
      xv(f);
      if (v && !PL.on && WPN.back && !WPN.cur && PL.weapon === 'fist' && !PL.item) {
        WPN.cur = WPN.back;
        UI.weapon();
      }
      WPN.back = null;
    };
  }
  /* R loads. The rain has moved to O */
  const onR = c => {
    if (c === 'KeyO' && !PL.dead) {
      onRain();
      return true;
    }
    if (c !== 'KeyR') return false;
    if (WHL.on || PL.on || PL.dead || !WPN.cur || GAME.lock > 0) return true;
    const k = WPN.cur,
      A = ARMS[k];
    if (!A.cap) return true;
    if (magOf(k) >= A.cap) return true;
    if (spareOf(k) <= 0) {
      emptyArm(k);
      return true;
    }
    AIM.load = 0.6;
    return true;
  };
  HOOK.key.unshift(onR);
  /* files that come later put their own keys in front: R is his to load with, whatever they do */ HOOK.load.push(async () => {
    HOOK.key.splice(HOOK.key.indexOf(onR), 1);
    HOOK.key.unshift(onR);
  });
  function onRain() {
    if (SET.wx) {
      /* a weather chosen in the menu ends here (19s) */ SET.wx = undefined;
      WX.held = null;
      saveSet();
    }
    WX.auto = false;
    WX.target = WX.target > 0 ? 0 : 1;
    UI.toast(WX.target ? 'Let it rain' : 'Rain easing off');
  }
  /* R1 on the pad, which has nothing to do on foot */
  {
    const pp = padPlay;
    padPlay = function () {
      if (!PL.on && !PL.ride && PAD.hit[5] && WPN.cur && !WHL.on) onKey('KeyR');
      pp();
    };
  }
  BIND.rain = ['O', null];
  BIND.reload = ['R', 5];

  /* ---------- feet while aiming: he looks where the sight is, his legs go where they are sent ---------- */
  {
    const fm = footMove;
    footMove = function (dt, w0, p, b) {
      const A = AIM;
      if (!A.on || PL.air || PL.act || PL.stum > 0.3) return fm(dt, w0, p, b);
      let mx = IN.mx,
        my = IN.my;
      const l = hyp(mx, my);
      if (l > 1) {
        mx /= l;
        my /= l;
      }
      const c = Math.cos(CAM.yaw),
        s = Math.sin(CAM.yaw),
        wl = Math.min(1, l),
        wx = s * my - c * mx,
        wz = c * my + s * mx,
        has = wl > 0.1,
        W = ARMS[WPN.cur];
      PL.block = false;
      PL.blockT = 0;
      PL.piv = null;
      PL.yr = 0;
      let want = has ? (PL.low ? 1.35 : A.held ? 2.35 : 3.0) * wl * (1 - 0.28 * ((W && W.w) || 0)) : 0;
      if (PL.hp < 22) want *= 0.8;
      if (PL.stum > 0) want *= 0.45;
      if (MYG.st === 'Reloading') want *= 0.9;
      PL.puff = Math.max(0, (PL.puff || 0) - dt);
      PL.st = Math.min(100, PL.st + dt * 9);
      PL.yaw = dampA(PL.yaw, CAM.yaw, A.held ? 24 : 18, dt);
      const m = 15 * dt,
        n = hyp(wx, wz) || 1;
      PL.vx = toward(PL.vx, (wx / n) * want, m);
      PL.vz = toward(PL.vz, (wz / n) * want, m);
      PL.x += PL.vx * dt;
      PL.z += PL.vz * dt;
      for (let i = 0; i < 2; i++) pushOut(PL, 0.3);
      heroVehicles(dt);
      PL.sp = hyp(PL.vx, PL.vz);
      PL.locoS = has ? (PL.sp < want * 0.85 ? want : PL.sp) : PL.sp < 0.3 ? 0 : Math.max(PL.sp, PL.locoS || 0);
      /* hips follow the way he goes, or its opposite when he walks backwards; the chest stays on the sight (19gc turns it back) */ let hip = 0,
        ss = PL.sp;
      if (PL.sp > 0.3) {
        let a = wrapA(Math.atan2(PL.vx, PL.vz) - PL.yaw);
        if (Math.abs(a) > 1.75) {
          a = wrapA(a - PI);
          ss = -ss;
        }
        hip = clamp(a, -1.05, 1.05);
      }
      PL.hip = dampA(PL.hip, hip, 10, dt);
      PL.ssp = ss;
      PL.ln = damp(PL.ln, 0, 9, dt);
      PL.lp = damp(PL.lp, 0, 8, dt);
    };
  }

  /* ---------- over the shoulder. The camera of 15k goes on underneath; this one is a shorter boom from the other man's side of the head, and both obey the same walls ---------- */
  {
    const uc = updateCamera;
    updateCamera = function (dt) {
      const A = AIM,
        z = A.z;
      if (z > 0.004 || A.k > 0.1) FCAM.still = 0;
      /* 15k turns the view by itself when nobody steers; not while he aims */ if (
        z < 0.004 ||
        PL.on ||
        PL.ride ||
        (typeof CINE !== 'undefined' && CINE.on) ||
        PANEL.on
      ) {
        A.L = 1.6;
        A.sd = FCAM.side;
        return uc(dt);
      }
      /* 15k holds the right shoulder as long as it sees somebody aiming; here either will do */ A.z = 0;
      try {
        uc(dt);
      } finally {
        A.z = z;
      }
      const F = FCAM;
      if (!F.on) return;
      const W = ARMS[WPN.cur] || ARMS.gulel,
        long = W.w > 0.4 ? 1 : 0,
        s = Math.sin(CAM.yaw),
        c = Math.cos(CAM.yaw),
        cp = Math.cos(CAM.pitch),
        sp = Math.sin(CAM.pitch),
        dx = -s * cp,
        dy = -sp,
        dz = -c * cp,
        y = F.py + F.eye + 0.07 - 0.03 * long;
      A.sd = toward(A.sd, F.side, dt / 0.11);
      const k = smooth(-1, 1, A.sd) * 2 - 1,
        sh = k * (0.5 + 0.05 * long) + A.lean * 0.55,
        sg = Math.sign(sh) || 1,
        fr = ballRun(F.px, y, F.pz, -c * sg, 0, s * sg, Math.abs(sh) + 0.02, 0.15),
        S = sg * Math.min(Math.abs(sh), Math.max(0, fr - 0.02)),
        tx = F.px - c * S,
        tz = F.pz + s * S;
      const far = (W.lob ? 2.0 : 1.42 + 0.16 * long) * (CAM.mode === 1 ? 1.18 : 1),
        free = ballRun(tx, y, tz, dx, dy, dz, Math.max(far, A.L), 0.17);
      A.L = A.L > free ? free : damp(A.L, Math.min(far, free), 9, dt);
      A.L = Math.max(0.05, Math.min(A.L, free));
      const X = tx + dx * A.L,
        Y = y + dy * A.L,
        Z = tz + dz * A.L,
        P = camera.position;
      let x = lerp(P.x, X, z),
        yy = lerp(P.y, Y, z),
        zz = lerp(P.z, Z, z);
      if (z < 0.98 && ballIn(x, yy, zz, 0.13)) {
        x = X;
        yy = Y;
        zz = Z;
      }
      const g = Math.max(groundAt(x, zz, yy), SEA_Y + 0.7) + 0.24;
      if (yy < g) yy = g;
      P.set(x, yy, zz);
      camera.lookAt(x + s * cp * 4, yy + sp * 4, zz + c * cp * 4);
      const nk = typeof SET !== 'undefined' ? (SET.shake ?? 1) : 1;
      if (Math.abs(NUDGE.r) * nk > 1e-4) camera.rotateZ(NUDGE.r * nk);
      CAM.p.set(x, yy, zz);
      CAM.dist = hyp(x - F.px, zz - F.pz, yy - y);
      F.hide = (x - PL.x) ** 2 + (zz - PL.z) ** 2 + (yy - (F.py + F.eye)) ** 2 < 0.16;
      const f = CAM.fov + NUDGE.f * nk - (W.lob ? 5 : 12) * z;
      camera.fov = f;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    };
  }

  /* ---------- the sight: a ring of four petals that opens and closes with the spread. It shows honestly where the ball may go: every shot falls inside the ring ---------- */
  {
    const s = document.createElement('style');
    s.textContent = `
#xh{left:50%;top:50%;width:0;height:0;opacity:0;transition:opacity .12s;--x:#fff3d6}#xh.on{opacity:1}#xh svg{position:absolute;left:-90px;top:-90px;width:180px;height:180px;overflow:visible}#xh .o{fill:none;stroke:#000a;stroke-width:4.4}#xh .r{fill:none;stroke:var(--x);stroke-width:2.1;stroke-linecap:round}#xh .d{fill:var(--x);stroke:#000b;stroke-width:1}
#xh .p{fill:#ffb31a;stroke:#7a2a0a;stroke-width:.8;opacity:0}#xh.hot{--x:#ff6a45}#xh.good{--x:#7fe09a}#xh .n{opacity:0;stroke:var(--x);stroke-width:2.1;stroke-linecap:round}#xh.hot .n{opacity:1}#xh.good .n.g{opacity:1}#xh.bad{--x:#c9c1ae}#xh.bad .r{stroke-dasharray:2 5!important}#xh.mk .p{opacity:1}#xh.hd .p{fill:#ff4d2e;stroke:#fff3d6}#xh.ko .p{fill:#ffe14d;stroke:#7a2a0a}
#xh .q{fill:none;stroke:#ffd23c;stroke-width:2.4;stroke-linecap:round}#xb{left:50%;top:50%;width:0;height:0;opacity:0}#xb.on{opacity:1}#xb svg{position:absolute;left:-14px;top:-14px;width:28px;height:28px;overflow:visible}#xb path{fill:none;stroke:#0009;stroke-width:5;stroke-linecap:round}#xb path+path{stroke:#ff6a45;stroke-width:2.2}`;
    document.head.appendChild(s);
    const petal = (a, i) => `<path class="p" d="M0-15C5-20 5-27 0-31C-5-27-5-20 0-15Z" transform="rotate(${a})"/>`,
      e = document.createElement('div');
    e.id = 'xh';
    e.innerHTML = `<svg viewBox="-90 -90 180 180" aria-hidden="true"><circle class="o" r="14"/><circle class="r" r="14"/><circle class="q" r="21" transform="rotate(-90)" stroke-dasharray="0 999"/>${[45, 135, 225, 315].map(petal).join('')}<path class="n" d="M0-6.500V-10M0 6.500V10M-6.500 0H-10M6.500 0H10"/><path class="n g" d="M-9 0H9"/><circle class="d" r="2"/></svg>`;
    AIM.el = e;
    const b = document.createElement('div');
    b.id = 'xb';
    b.innerHTML = '<svg viewBox="-14 -14 28 28" aria-hidden="true"><path d="M-6-6L6 6M6-6L-6 6"/><path d="M-6-6L6 6M6-6L-6 6"/></svg>';
    AIM.eb = b;
    const q = c => e.querySelector(c);
    AIM.er = [q('.o'), q('.r'), q('.q'), [...e.querySelectorAll('.p')]];
  }
  HOOK.load.push(async () => {
    $('hud').appendChild(AIM.el);
    $('hud').appendChild(AIM.eb);
  });
  function sight() {
    const A = AIM,
      w = WPN.cur,
      W = w && ARMS[w],
      on = !!W && !WPN.off && (A.z > 0.25 || (!PL.on && A.on && A.k > 0.35) || (PL.on && PL.on.ai === 'player' && W.lob && A.vehT > 0));
    if (on !== A.elOn) {
      A.elOn = on;
      A.el.classList.toggle('on', on);
      if (!on) A.eb.classList.remove('on');
    }
    A.vehT = Math.max(0, A.vehT - 1 / 60);
    if (!on) return;
    if (!PL.on) aimPoint();
    const H = innerHeight / (uiScale || 1),
      px = W.lob ? 15 : clamp(((Math.tan(spreadNow()) / Math.tan((camera.fov * PI) / 360)) * H) / 2, 6, 84),
      R = (A.pr = damp(A.pr ?? px, px, 26, 1 / 60)),
      [o, r, q, P] = A.er,
      t = A.ref,
      hot = t && !A.block && (t.foe || t.cop || A.lock === t || (A.hit === 'veh' && t.driver && t.crewT)),
      good = t && t.friend;
    const c = TAU * R,
      seg = (c / 4 - Math.min(8, c * 0.1)).toFixed(1),
      gap = (c / 4 - seg).toFixed(1);
    for (const e of [o, r]) {
      e.setAttribute('r', R.toFixed(1));
      e.setAttribute('stroke-dasharray', seg + ' ' + gap);
      e.setAttribute('stroke-dashoffset', (seg / 2).toFixed(1));
    }
    /* while he loads, a yellow ring fills up */ const g = MYG,
      ld = g.st === 'Reloading' ? (ARMS[g.gun].load === 'one' ? ((WPN.mag[g.gun] || 0) + g.u) / ARMS[g.gun].cap : g.u) : 0;
    q.setAttribute('r', (R + 7).toFixed(1));
    q.setAttribute('stroke-dasharray', (ld * TAU * (R + 7)).toFixed(1) + ' 999');
    if (A.mark > 0) {
      const u = 1 - A.mark / (A.markT || 0.2),
        k = (1 + 0.55 * Math.min(1, u * 2.4)) * (A.markD ? 1.25 : 1);
      for (let i = 0; i < 4; i++) P[i].setAttribute('transform', `rotate(${45 + i * 90 + u * 14}) scale(${k.toFixed(2)})`);
    }
    const n =
      'on' +
      (A.block ? ' bad' : hot ? ' hot' : good ? ' good' : '') +
      (A.mark > 0 ? ' mk' : '') +
      (A.mark > 0 && A.markD ? ' ko' : A.mark > 0 && A.markH ? ' hd' : '');
    if (A.el.className !== n) A.el.className = n;
    /* a wall is in the way of the weapon, not of the eye: a small cross where the ball will really go */ if (A.block) {
      _ad.set(...A.block).project(camera);
      const ok = _ad.z < 1 && Math.abs(_ad.x) < 1 && Math.abs(_ad.y) < 1,
        Z = uiScale || 1;
      A.eb.classList.toggle('on', ok);
      if (ok)
        A.eb.style.transform = `translate(${((_ad.x * innerWidth) / 2 / Z).toFixed(1)}px,${((-_ad.y * innerHeight) / 2 / Z).toFixed(1)}px)`;
    } else A.eb.classList.remove('on');
  }
  /* the arc a throw will take: beads in the air and a ring where it lands */
  const ARC = { m: null, ring: null },
    REACHR = { ladi: 3.7, sutli: 5.4, dhuaan: 6, balloon: 1.15, gulal: 2.1 };
  HOOK.load.push(async function ARMLOAD() {
    const g = new THREE.SphereGeometry(0.046, 8, 6);
    ARC.m = new THREE.InstancedMesh(
      g,
      new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }),
      40,
    );
    const r = new THREE.RingGeometry(0.88, 1, 44);
    r.rotateX(-PI / 2);
    ARC.ring = new THREE.Mesh(
      r,
      new THREE.MeshBasicMaterial({
        color: 0xffd23c,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    );
    for (const m of [ARC.m, ARC.ring]) {
      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = 60;
      m.layers.set(LAYER_FX);
      scene.add(m);
    }
  });
  const wallAt = (x, y, z) => {
    for (const i of solidsNear(x, z, 0.1)) if (y < roofTop(i) && circleSolid(x, z, 0.08, i)) return true;
    return false;
  };
  function drawArc() {
    const M = ARC.m;
    if (!M) return;
    const w = WPN.cur,
      show = !PL.on && AIM.z > 0.5 && AIM.on && w && ARMS[w].lob && WPN.ammo[w] > 0 && MYG.st !== 'Firing' && !WPN.off;
    M.visible = ARC.ring.visible = !!show;
    if (!show) return;
    const h = muzzleNow(),
      p = AIM.pt;
    lobTo_(h, p, _lv);
    let [x, y, z] = h,
      vx = _lv[0],
      vy = _lv[1],
      vz = _lv[2],
      n = 0,
      land = null;
    const dt = 1 / 30,
      run = (GU.uTime.value * 1.6) % 1;
    for (let i = 0; i < 90 && n < 39; i++) {
      vy -= 11 * dt;
      const px = x,
        py = y,
        pz = z;
      x += vx * dt;
      y += vy * dt;
      z += vz * dt;
      if (((y < 1.2 || bridgeAt(x, z).on) && y < groundAt(x, z, y + 0.5)) || (i > 4 && i & 1 && wallAt(x, y, z))) {
        land = [px, Math.max(groundAt(px, pz, py + 0.5), 0), pz];
        break;
      }
      if (i > 4 && i % 2 === 0) {
        const s = 0.55 + 0.5 * sat(1 - Math.abs(((((i / 60 - run) % 1) + 1) % 1) - 0.5) * 4);
        _wm.makeScale(s, s, s).setPosition(x, y, z);
        M.setMatrixAt(n++, _wm);
      }
    }
    M.count = n;
    M.instanceMatrix.needsUpdate = true;
    if (land) {
      const r = REACHR[w] * (w === 'balloon' || w === 'gulal' ? 1 : 0.5);
      ARC.ring.position.set(land[0], land[1] + 0.04, land[2]);
      ARC.ring.scale.set(r, 1, r);
    } else ARC.ring.visible = false;
  }
  HOOK.draw.push(function ARMDRAW() {
    sight();
    drawArc();
  });
  /* two rows for the settings (19sb shows them under 'More'): autoreload 1 | 0, armwheel 0 weapons | 1 camera. 'Aim' and 'Aim help' belong to the menu itself: SET.aim, SET.aimh */
  HOOK.load.push(async () => {
    if (typeof SETP === 'undefined' || typeof segRow !== 'function') return;
    SETP.drop.ctl.push(
      segRow(
        'Reload when empty',
        'autoreload',
        [
          [1, 'By himself'],
          [0, 'Only with the key'],
        ],
        1,
      ),
      segRow(
        'Mouse wheel on foot',
        'armwheel',
        [
          [0, 'Next weapon'],
          [1, 'Camera distance'],
        ],
        0,
      ),
    );
  });
  return {
    GST,
    GFLOW,
    MYG,
    AIM,
    gunNew,
    gunStep,
    gunTo,
    gunBreak,
    gunFree,
    gunLoad,
    armsOff,
    canAim,
    tossOut,
    bestTarget,
    aimPoint,
    muzzleNow,
    aimHelp,
    spreadNow,
    handsFull,
    partSound,
    armBreath,
  };
})();
