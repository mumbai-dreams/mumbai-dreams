/* ============================================================
   19i  THE LAW: officers who see and hear, a record of what they know about you, and six wanted levels.
        1 a constable walks up · 2 jeeps · 3 they ram, box in and come on foot from every side · 4 roadblocks, spikes, helicopter ·
        5 all of it, and the Sea Link · 6 nakabandi: every main junction closed.
        WANTED.heat and WANTED.stars mean what they always did (whole numbers of heat are stars) and addHeat(x) still works.
        There is always a way out: say sorry, pay, give yourself up, get out of sight, or wait: without a new crime they are called back one level at a time.

   FOR OTHER FILES
        crimeSeen(kind, x, z, { heat: .5, v: vehicle, by: the person wronged, r: 27 })   something wrong was done here; who saw it decides what follows.
            returns { cop, calls, films, n }: an officer who saw it, how many will ring up, how many film, all together. 0 of them: no consequences.
        CRIMES.mine = { n: 'What the sheet says', lv: 1..4 stars it starts with, cap: highest level it can lead to, fine: rupees }   a crime of your own
        v.legal = 1   before enterVehicle(v): this one is allowed (rented, lent), or you report it yourself
        hotPlate(v, 240)   the police look for this number plate for so many seconds; hotPlate(v, 0) forgives; isHot(v) = seconds left. New paint ends it
        lawNoise(x, z, metres, 'crash' | 'cracker' | 'horn' | 'scream' | 'glass' | 'alarm' | 'fight')   officers turn their heads and come to look
        setWanted(0..6, 'reason') · freezeWanted(true) · policeForget('paint' | 'clothes' | 'all') · payFines() · giveUp()
        LAW.onKnown.push((kind, place, stars) => {})   called whenever the police hear of a crime
   ============================================================ */
const {
  LAW,
  PROFILE,
  CRIMES,
  setWanted,
  freezeWanted,
  lawNoise,
  lawSees,
  lawCrime,
  crimeSeen,
  hotPlate,
  isHot,
  policeForget,
  giveUp,
  payFines,
  repaintVehicle,
} = (() => {
  /* n = how it reads on the sheet, lv = stars it starts with, cap = the level it can drive things up to by itself, fine in rupees */
  const CRIMES = {
    shove: { n: 'Pushing people over', lv: 1, cap: 1, fine: 50 },
    rash: { n: 'Rash driving', lv: 1, cap: 2, fine: 300 },
    colour: { n: 'Throwing colour at an officer', lv: 1, cap: 2, fine: 100 },
    trouble: { n: 'Disturbance', lv: 1, cap: 3, fine: 150 },
    quiet: { n: 'Noise in a silence zone', lv: 1, cap: 1, fine: 100 },
    assault: { n: 'Assault', lv: 1, cap: 3, fine: 200 },
    theft: { n: 'Vehicle theft', lv: 1, cap: 3, fine: 500 },
    pull: { n: 'Taking a vehicle by force', lv: 2, cap: 3, fine: 700 },
    hot: { n: 'Driving a stolen vehicle', lv: 2, cap: 3, fine: 200 },
    grab: { n: 'Taking what is not yours', lv: 1, cap: 3, fine: 300 },
    breakin: { n: 'Breaking in', lv: 2, cap: 4, fine: 900 },
    damage: { n: 'Damage to property', lv: 1, cap: 3, fine: 250 },
    crackers: { n: 'Crackers in a public place', lv: 1, cap: 3, fine: 300 },
    evade: { n: 'Running from an officer', lv: 1, cap: 3, fine: 150 },
    barricade: { n: 'Breaking a barricade', lv: 1, cap: 4, fine: 200 },
    fines: { n: 'Unpaid fines', lv: 1, cap: 2, fine: 0 },
    runover: { n: 'Knocking down a pedestrian', lv: 2, cap: 4, fine: 700 },
    officer: { n: 'Assault on an officer', lv: 2, cap: 5, fine: 1000 },
    ram: { n: 'Ramming a police vehicle', lv: 2, cap: 5, fine: 800 },
    jeep: { n: 'Theft of a police vehicle', lv: 3, cap: 5, fine: 1500 },
    fire: { n: 'Setting a vehicle on fire', lv: 3, cap: 5, fine: 1200 },
    escape: { n: 'Escape from custody', lv: 3, cap: 5, fine: 1500 },
  };
  const LAW = {
    why: '',
    where: '',
    now: null,
    frozen: false,
    seen: 99,
    seenBy: null,
    lx: 0,
    lz: 0,
    search: null,
    signs: [],
    callers: [],
    t: 0,
    look: 0,
    struggle: 0,
    held: 0,
    hold: 0,
    hints: [],
    light: 1,
    wave: 0,
    calm: 0,
    give: 0,
    bits: 0,
    hot: [],
    onKnown: [],
    quiet: [],
  };
  /* what is on file. face 0..1: how well they know it; the looks are the ones last seen, not necessarily the ones you have now */
  const PROFILE = { face: 0, wear: null, veh: null, crimes: {}, fines: 0, arrests: 0, corners: {}, last: null, since: 0, top: 0 };

  /* ---------- who you look like, and what of it is known ---------- */
  const col3 = a => (a ? [+a[0].toFixed(3), +a[1].toFixed(3), +a[2].toFixed(3)] : null),
    cdist = (a, b) =>
      !a || !b ? 1 : Math.hypot(Math.sqrt(a[0]) - Math.sqrt(b[0]), Math.sqrt(a[1]) - Math.sqrt(b[1]), Math.sqrt(a[2]) - Math.sqrt(b[2]));
  const plateOf = v => (PLATES[v.type] ? PLATES[v.type][0] + ((v.id || 0) % PLATES[v.type][1]) : v.id);
  const wearNow = () => ({ shirt: col3(HERO.shirt), pant: col3(HERO.pant), cap: HERO.cap ?? 1 }),
    vehNow = v => ({ type: v.type, name: v.S.name, paint: col3(v.paint || [1, 1, 1]), plate: plateOf(v), id: v.id });
  /* 0 a stranger, 1 no doubt. On foot it is clothes and face, in a vehicle the vehicle; a known face can be made out from close by either way */
  function likeness(d) {
    const P = PROFILE,
      v = PL.on;
    let k = !P.wear && !P.veh && WANTED.stars > 0 ? 0.36 : 0;
    /* nobody could describe him: anybody near the place will do */ if (v) {
      const q = P.veh;
      if (q && q.type === v.type) {
        const c = cdist(q.paint, v.paint || [1, 1, 1]);
        k = c < 0.12 ? (q.plate === plateOf(v) ? 1 : 0.55) : q.plate === plateOf(v) ? 0.5 : 0.12;
      }
      if (P.face > 0.5 && d < (v.type === 'bike' || v.type === 'auto' ? 11 : 6.5)) k = Math.max(k, 0.8);
    } else {
      const q = P.wear;
      if (q) {
        const a = cdist(q.shirt, HERO.shirt),
          b = cdist(q.pant, HERO.pant);
        k = a < 0.16 ? (b < 0.2 ? 1 : 0.8) : b < 0.12 ? 0.25 : 0.05;
      }
      if (P.face > 0.4 && d < 4 + 6 * P.face) k = Math.max(k, 0.5 + 0.5 * P.face);
    }
    return k;
  }
  function note() {
    /* an officer has just had a good look */ PROFILE.wear = wearNow();
    if (PL.on) PROFILE.veh = vehNow(PL.on);
  }

  /* ---------- eyes ---------- */
  const COVER = 1.68; /* a vehicle this tall hides a standing man */
  function behindVehicle(ex, ez) {
    if (PL.on) return false;
    let hid = false;
    const dx = PL.x - ex,
      dz = PL.z - ez,
      need = PL.low || PL.person.st === 'cower' ? 1.0 : COVER;
    vehiclesNear(PL.x, PL.z, 6, v => {
      if (hid || v.S.h < need) return;
      const c = Math.cos(v.yaw),
        s = Math.sin(v.yaw),
        ax = ex - v.x,
        az = ez - v.z,
        lx = ax * c - az * s,
        lz = ax * s + az * c,
        mx = dx * c - dz * s,
        mz = dx * s + dz * c;
      let lo = 0,
        hi = 0.97;
      for (const [p, d, h] of [
        [lx, mx, v.S.hw * 0.92],
        [lz, mz, v.S.hl * 0.92],
      ]) {
        if (Math.abs(d) < 1e-6) {
          if (Math.abs(p) > h) return;
          continue;
        }
        let a = (-h - p) / d,
          b = (h - p) / d;
        if (a > b) {
          const t = a;
          a = b;
          b = t;
        }
        lo = Math.max(lo, a);
        hi = Math.min(hi, b);
        if (lo > hi) return;
      }
      hid = true;
    });
    return hid;
  }
  /* how clearly somebody at (ex,ey,ez) looking along yaw sees you: 0 not at all, up to 1. R = reach in good light, cone = half angle */
  /* in a moving train, or under the street, nobody can follow him or see him: a ticket is a calm way out */
  const underWay = () => typeof RAIL !== 'undefined' && (!!RAIL.ug || !!(PL.ride && PL.ride.rail && PL.ride.st && PL.ride.st.v > 0.8));
  function lawSees(ex, ey, ez, yaw, R, cone) {
    if (PL.dead || GAME.god === 2 || underWay()) return 0;
    const v = PL.on,
      dx = PL.x - ex,
      dz = PL.z - ez,
      d = hyp(dx, dz),
      lit = v && (v.lights ?? 1) > 0.5 ? 1 : LAW.light,
      r = R * (0.35 + 0.65 * lit) * (PL.low ? 0.55 : !v && PL.sp > 4.5 ? 1.1 : 1);
    if (d > r) return 0;
    if (d > 1.8 && Math.abs(wrapA(Math.atan2(dx, dz) - yaw)) > (d < 6 ? Math.max(cone, 1.75) : cone)) return 0;
    const ty = v ? (v.y0 ?? v.y) + Math.min(1.2, v.S.h * 0.62) : PL.y + (PL.person.st === 'down' ? 0.35 : PL.low ? 0.9 : 1.35);
    if (!clearSight(ex, ey, ez, PL.x, ty, PL.z) || behindVehicle(ex, ez)) return 0;
    return Math.max(0.12, 1 - (0.85 * d) / r);
  }
  const inSea = () => PL.sea > 0;

  /* ---------- ears: anything loud turns heads. r = how far it carries ---------- */
  const HEARD = {
    crash: 'What was that crash?',
    cracker: 'Who is letting off crackers here?',
    horn: 'Stop that horn!',
    scream: 'Who is shouting?',
    glass: 'What broke there?',
    alarm: 'Whose car is that?',
    fight: 'Break it up!',
  };
  function lawNoise(x, z, r, kind = 'crash') {
    const R = r * (1 - 0.35 * WX.rain);
    for (const p of PEDS) {
      if (!p.cop || p.st === 'down' || (p.duty !== 'beat' && p.duty !== 'curious' && p.duty !== 'search')) continue;
      const d = hyp(p.x - x, p.z - z);
      if (d > R) continue;
      if (p.duty === 'search') {
        p.gx = x;
        p.gz = z;
        p.arr = 0;
        continue;
      }
      if (p.duty === 'curious' && p.cuT < 1) continue;
      curious(p, x, z, kind);
    }
    for (const v of VEHS)
      if (v.patrol && v.ai === 'lane' && hyp(v.x - x, v.z - z) < R && !(v.nose > 0) && kind !== 'horn' && WANTED.stars < 1 && rng() < 0.5) {
        v.nose = 26;
        v.nx_ = x;
        v.nz_ = z;
        v.ai = 'chase';
        v.keep = true;
        v.brain = nosy;
        v.route = null;
      }
    if (LAW.search && hyp(x - PL.x, z - PL.z) < 12 && hyp(x - LAW.search.x, z - LAW.search.z) < LAW.search.r + R * 0.4) {
      LAW.search.x = lerp(LAW.search.x, x, 0.7);
      LAW.search.z = lerp(LAW.search.z, z, 0.7);
      LAW.search.r = Math.max(LAW.search.r, 30);
    }
  }

  /* ---------- crimes, and who tells on you ---------- */
  const placeName = (x, z) => {
    let b = 1e9,
      n = '';
    for (const p of PLACES) {
      const d = hyp(p[0] - x, p[1] - z);
      if (d < b) {
        b = d;
        n = p[2];
      }
    }
    return n;
  };
  /* straight to the station: stars, reason, record. A crime can only push things up to its own cap; beyond that it counts for little */
  function known(kind, x, X = PL.x, Z = PL.z, o) {
    const C = CRIMES[kind] || CRIMES.trouble,
      P = PROFILE,
      L = LAW;
    if (!GAME.on || GAME.noHeat || L.frozen) return;
    P.crimes[kind] = (P.crimes[kind] || 0) + 1;
    P.fines += C.fine;
    const pl = placeName(X, Z);
    P.corners[pl] = (P.corners[pl] || 0) + 1;
    P.last = { kind, place: pl, h: clockText() };
    const was = Math.floor(WANTED.heat),
      past = P.arrests >= 2 || total() > 14 ? 1 : 0,
      start = Math.min(4, C.lv + (was ? 0 : past));
    WANTED.heat = Math.min(6.45, Math.max(WANTED.heat + x * tune.police_heat * (WANTED.heat >= (C.cap || 4) ? 0.15 : 1), start + 0.04));
    P.top = Math.max(P.top, Math.floor(WANTED.heat));
    L.lx = X;
    L.lz = Z;
    L.why = C.n;
    L.where = pl;
    L.search = null;
    L.calm = 0;
    L.give = 0;
    WANTED.cool = 0;
    const v = (o && o.v) || ((kind === 'theft' || kind === 'pull' || kind === 'jeep') && PL.on);
    if (v) {
      hotPlate(v, 240);
      P.veh = vehNow(v);
    }
    const b = Math.min(6, Math.floor(WANTED.heat));
    if (b > was) {
      WANTED.stars = b;
      UI.stars(b, true);
      if (!was) {
        UI.toast('Wanted: ' + C.n.toLowerCase() + ', ' + pl + (past ? '. You are on file' : ''));
        L.wave = 0;
        L.seen = Math.max(L.seen, 1);
      }
    }
    for (const f of L.onKnown) f(kind, pl, b);
  }
  /* the old way in, without a name for it */
  function bare(x) {
    const a = Math.floor(WANTED.heat);
    WANTED.heat = Math.min(6.45, WANTED.heat + x * tune.police_heat);
    WANTED.cool = 0;
    LAW.calm = 0;
    const b = Math.min(6, Math.floor(WANTED.heat));
    if (b > a) {
      WANTED.stars = b;
      UI.stars(b, true);
      if (!a) {
        note();
        LAW.why = 'Disturbance';
        LAW.where = placeName(PL.x, PL.z);
        LAW.lx = PL.x;
        LAW.lz = PL.z;
        LAW.wave = 0;
        LAW.seen = Math.min(LAW.seen, 1);
        UI.toast('Wanted: disturbance, ' + LAW.where);
      }
    }
  }
  const total = () => Object.values(PROFILE.crimes).reduce((a, b) => a + b, 0);
  /* a crime has happened here. An officer who saw it acts, passers-by may ring up, and if nobody noticed nothing follows */
  function lawCrime(kind, x = 0.5, X = PL.x, Z = PL.z, o = {}) {
    const S = { cop: null, calls: 0, films: 0, n: 0 };
    if (!GAME.on || GAME.noHeat || LAW.frozen) return S;
    if (x < 0.2 && !o.v) {
      /* scrapes, elbows and knocked barricades add up */ LAW.bits += x;
      if (LAW.bits < 0.45) return S;
      LAW.bits = 0;
      x = 0.4;
    }
    const C = CRIMES[kind] || CRIMES.trouble;
    if (WANTED.stars > 0 && LAW.seen < 6) {
      S.cop = LAW.seenBy;
      S.n = 1;
      known(kind, x, X, Z, o);
      return S;
    }
    let cop = null,
      b = 1e9;
    for (const p of PEDS)
      if (p.cop && p.st !== 'down' && !(p.stun > 0)) {
        const d = hyp(p.x - X, p.z - Z);
        if (d < b && d < 60 && (d < 5 || lawSees(p.x, p.y + 1.6, p.z, p.yaw, 42, 1.5) > 0 || (d < 14 && C.lv > 1))) {
          b = d;
          cop = p;
        }
      }
    if (cop) {
      S.cop = cop;
      S.n = 1;
      if (kind === 'officer' || kind === 'ram' || cop.duty === 'chase') {
        known(kind, x, X, Z, o);
        note();
        LAW.seen = 0;
      } else alertCop(cop, kind, x, X, Z, o);
      return S;
    }
    for (const v of VEHS)
      if (
        v.type === 'police' &&
        v.driver &&
        v !== PL.on &&
        hyp(v.x - X, v.z - Z) < 55 &&
        lawSees(v.x, v.y0 + 1.5, v.z, v.yaw, 55, 1.7) > 0
      ) {
        S.cop = v;
        S.n = 1;
        known(kind, x, X, Z, o);
        note();
        LAW.seen = 0;
        return S;
      }
    if (kind === 'officer' || kind === 'ram' || kind === 'jeep' || kind === 'escape') {
      S.n = 1;
      known(kind, x, X, Z, o);
      return S;
    }
    return witnesses(kind, x, X, Z, C, o);
  }
  const crimeSeen = (kind, x, z, o = {}) => lawCrime(kind, o.heat ?? 0.5, x, z, o);
  /* somebody the MINDS file has made stand and look is free to be a witness */ const idler = p =>
    typeof NOTICE !== 'undefined' && NOTICE.drop && p.brain === NOTICE.actBrain;
  function witnesses(kind, x, X, Z, C, o = {}) {
    const W = [],
      R = o.r || 27,
      S = { cop: null, calls: 0, films: 0, n: 0 };
    for (const p of PEDS) {
      if (
        p.foe ||
        p.cop ||
        p.friend ||
        p.hold ||
        p.keep ||
        p.st === 'down' ||
        p.st === 'sit' ||
        (p.brain && p !== o.by && !idler(p)) ||
        p.wit
      )
        continue;
      const d = hyp(p.x - X, p.z - Z);
      if ((d < 3 && p !== o.by) || d > R || !clearSight(p.x, p.y + 1.55, p.z, X, 1.2, Z)) continue;
      W.push([p === o.by ? -1 : d + rng() * 8, p]);
    }
    W.sort((a, b) => a[0] - b[0]);
    S.n = W.length;
    let calls = LAW.callers.length;
    const chance = clamp(0.34 + 0.22 * C.lv + x * 0.25, 0.3, 0.92);
    for (const [, p] of W) {
      if (S.calls + S.films > 4) break;
      const r = p === o.by ? 0 : rng();
      if (calls < 2 && r < chance) {
        calls++;
        S.calls++;
        startCall(p, kind, x, X, Z, o);
      } else if (r < chance + 0.3) {
        S.films++;
        film(p);
      }
    }
    return S;
  }
  /* he steps aside, takes the phone out and tells the control room. It takes him a few seconds, and he has to keep you in view */
  function startCall(p, kind, x, X, Z, o) {
    if (idler(p)) NOTICE.drop(p);
    p.wit = { k: 'call', t: 0, T: 6 + rng() * 2.5, kind, x, X, Z, o, lost: 0 };
    p.m0 = p.mode === 'flee' ? 1 : 0;
    p.brain = witBrain;
    p.o0_ = p.o;
    p.o = Object.assign({}, p.o, { phone: 1, umb: null, bag: p.o.bag });
    p.var = Math.floor(p.var / 3) * 3;
    LAW.callers.push(p);
    SND.shout(p);
  }
  function film(p) {
    if (idler(p)) NOTICE.drop(p);
    p.wit = { k: 'film', t: 0, T: 6 + rng() * 5 };
    p.brain = witBrain;
  }
  function stopWit(p, how) {
    const w = p.wit;
    if (!w) return;
    if (p.o0_) {
      p.o = p.o0_;
      p.o0_ = null;
    }
    p.wit = null;
    p.brain = null;
    const i = LAW.callers.indexOf(p);
    if (i >= 0) LAW.callers.splice(i, 1);
    p.st = 'idle';
    if (how === 'run') {
      p.mode = 'flee';
      p.fx = p.x - PL.x;
      p.fz = p.z - PL.z;
      p.tm = 7;
    } else if (p.away || p.m0) {
      p.mode = 'flee';
      p.fx = p.x - PL.x;
      p.fz = p.z - PL.z;
      p.tm = 0.8;
    }
    p.away = p.m0 = 0;
  }
  function witBrain(p, dt) {
    const w = p.wit;
    if (!w || p.st === 'down') {
      if (w) stopWit(p, 'run');
      pedAI(p, dt);
      return;
    }
    if (p.stun > 0) {
      p.stun -= dt;
      stopWit(p, 'run');
      return;
    }
    w.t += dt;
    const dx = PL.x - p.x,
      dz = PL.z - p.z,
      d = hyp(dx, dz) || 1;
    if (w.k === 'film') {
      p.sp = 0;
      p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 6, dt);
      p.st = 'photo';
      if (d < 3.2 || (AIM.k > 0.5 && AIM.ref === p)) return stopWit(p, 'run');
      if (w.t > 3 && !w.got) {
        w.got = 1;
        if (d < 24) PROFILE.face = Math.min(1, PROFILE.face + 0.12);
      }
      if (w.t > w.T || d > 40) stopWit(p);
      return;
    }
    /* back off first, then ring */ if (d < 9 && w.t < 3 && !w.on) {
      p.away = 1;
      p.yaw = dampA(p.yaw, Math.atan2(-dx, -dz), 9, dt);
      p.st = 'walk';
      p.sp = damp(p.sp || 0, 3.4, 6, dt);
      p.x += Math.sin(p.yaw) * p.sp * dt;
      p.z += Math.cos(p.yaw) * p.sp * dt;
      pushOut(p, 0.32);
      p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y)), 14, dt);
      p.onWalk = p.y > 0.1;
      w.t = Math.min(w.t, 2.9);
      return;
    }
    if (!w.on) {
      w.on = 1;
      w.t = 0;
    }
    p.sp = 0;
    p.st = 'idle';
    p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 5, dt);
    const thr = !PL.on && ((AIM.k > 0.5 && AIM.ref === p) || (d < 2.4 && (PL.weapon === 'bat' || PL.act)));
    if (thr) {
      SND.shout(p);
      if (d < 14) armSay('Passer-by', 'No no, I am not calling anyone!');
      return stopWit(p, 'run');
    }
    const sees = d < 55 && clearSight(p.x, p.y + 1.55, p.z, PL.x, PL.y + 1.2, PL.z);
    w.lost = sees ? 0 : w.lost + dt;
    if (w.lost > 2.4) {
      if (d < 30) armSay('Passer-by', 'He was here a second ago…');
      return stopWit(p);
    }
    if (w.t > w.T) {
      known(w.kind, w.x, w.X, w.Z, w.o);
      if (d < 26) {
        PROFILE.wear = wearNow();
        if (PL.on) PROFILE.veh = vehNow(PL.on);
      }
      stopWit(p);
    }
  }
  /* every place in the old code that calls addHeat is told what it was about by a wrapper further down; a bare addHeat(x) only adds, as before */
  {
    addHeat = function (x, kind) {
      /* the MINDS file weighs by this how badly somebody was treated */ if (x > 0 && typeof NOTICE !== 'undefined' && NOTICE.purse)
        NOTICE.purse.sum += x;
      if (!GAME.on || GAME.noHeat || LAW.frozen || LAW.mute || !(x > 0)) return;
      let k = kind || LAW.now;
      if (k === 'drive') k = x >= 1.2 ? 'officer' : x === 0.8 ? 'ram' : x >= 0.5 ? 'runover' : 'rash';
      else if (k === 'damage' && x >= 1.2) k = 'ram';
      if (k) lawCrime(k, x);
      else bare(x);
    };
  }
  const during = (k, f) => {
    const o = LAW.now;
    LAW.now = k;
    try {
      return f();
    } finally {
      LAW.now = o;
    }
  };

  /* ---------- on foot through real streets: straight when the way is clear, else along the roads ---------- */
  function footTo(p, tx, tz, sp, dt, stop = 0) {
    const d = hyp(tx - p.x, tz - p.z);
    p.fT = (p.fT ?? rng() * 0.5) - dt;
    if (p.fT < 0) {
      p.fT = 0.55;
      p.clr = d < 45 && clearLine(p.x, p.z, tx, tz);
      if (!p.clr && (!p.rte || hyp(p.rteX - tx, p.rteZ - tz) > 14 || p.rteI >= p.rte.length - 2)) {
        const r = findRoute(p.x, p.z, tx, tz, true);
        p.rte = r && r.pts && r.pts.length > 1 ? r.pts : null;
        p.rteI = 0;
        p.rteX = tx;
        p.rteZ = tz;
      }
      if (p.clr) p.rte = null;
    }
    let gx = tx,
      gz = tz;
    if (!p.clr && p.rte) {
      const P = p.rte;
      while (p.rteI < P.length - 2 && hyp(P[p.rteI] - p.x, P[p.rteI + 1] - p.z) < 3.2) p.rteI += 2;
      gx = P[p.rteI];
      gz = P[p.rteI + 1];
      if (p.rteI >= P.length - 2) {
        gx = tx;
        gz = tz;
      }
    }
    if (d <= stop) {
      p.sp = damp(p.sp || 0, 0, 9, dt);
      p.st = 'idle';
      return d;
    }
    if (p.swT > 0) p.swT -= dt;
    const a = Math.atan2(gx - p.x, gz - p.z) + (p.swT > 0 ? p.side * 1.1 : 0);
    p.yaw = dampA(p.yaw, a, 9, dt);
    p.sp = damp(p.sp || 0, sp, 6, dt);
    p.st = 'walk';
    const x0 = p.x,
      z0 = p.z;
    p.x += Math.sin(p.yaw) * p.sp * dt;
    p.z += Math.cos(p.yaw) * p.sp * dt;
    pushOut(p, 0.32);
    offVehicles(p);
    p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y)), 14, dt);
    p.onWalk = p.y > 0.1;
    p.cross = false;
    /* wedged behind something: step aside, and if that does not help come in from the next corner, unseen */ p.mvd =
      (p.mvd || 0) + hyp(p.x - x0, p.z - z0);
    p.mvt = (p.mvt || 0) + dt;
    if (p.mvt > 1.1) {
      if (p.mvd < sp * 0.3) {
        p.jam = (p.jam || 0) + 1;
        p.swT = 0.7;
        p.side = -p.side || 1;
        p.fT = 0;
        if (p.jam > 3) {
          p.jam = 0;
          hop(p, tx, tz);
        }
      } else p.jam = 0;
      p.mvd = p.mvt = 0;
    }
    return d;
  }
  const offVehicles = p =>
    vehiclesNear(p.x, p.z, 6, v => {
      if (Math.abs((v.y0 ?? 0) - p.y) > 1.6) return;
      const [lx, lz] = inFrame(v, p.x, p.z),
        hw = v.S.hw + 0.3,
        hl = v.S.hl + 0.3;
      if (Math.abs(lx) > hw || Math.abs(lz) > hl) return;
      const w = hw - Math.abs(lx) < hl - Math.abs(lz) ? toWorld(v, Math.sign(lx || 1) * hw, lz) : toWorld(v, lx, Math.sign(lz || 1) * hl);
      p.x = w[0];
      p.z = w[1];
    });
  const unseen = (x, z, y = 1.2) => {
    const c = camera.position,
      dx = x - c.x,
      dz = z - c.z,
      l = hyp(dx, dz) || 1;
    return (dx * camF.x + dz * camF.z) / l < 0.35 || l > 140 || !clearSight(c.x, c.y, c.z, x, y, z, false);
  };
  function hop(p, tx, tz) {
    for (let i = 0; i < 24; i++) {
      const a = rng() * TAU,
        r = 14 + rng() * 16,
        x = tx + Math.sin(a) * r,
        z = tz + Math.cos(a) * r;
      if (distSolid(x, z, 0.5) || groundAt(x, z, 0.5) < 0 || !LAND(x, z) || !unseen(x, z)) continue;
      p.x = x;
      p.z = z;
      p.y = Math.max(0, groundAt(x, z, 0.5));
      p.rte = null;
      p.fT = 0;
      return true;
    }
    return false;
  }

  /* ---------- signs over heads ---------- */
  const SIGNS = {
    ask: [
      '#ffc233',
      '<path d="M8.2 8.6a3.9 3.9 0 1 1 5.6 3.5c-1.400.8-1.800 1.300-1.800 2.700" fill="none" stroke="#14110d" stroke-width="2.600" stroke-linecap="round"/><circle cx="12" cy="18.300" r="1.700" fill="#14110d"/>',
    ],
    alert: [
      '#ff4a2e',
      '<path d="M12 5v8.500" stroke="#fff" stroke-width="3.200" stroke-linecap="round"/><circle cx="12" cy="18" r="1.900" fill="#fff"/>',
    ],
    call: [
      '#7fd3ff',
      '<path d="M8.300 6l2.400 3.900-1.700 1.700c.8 1.900 2 3.100 3.900 3.900l1.700-1.700 3.900 2.400c-.3 2-1.400 2.800-3.200 2.600C10.500 18.200 6.300 14 5.700 9.200 5.500 7.400 6.300 6.300 8.300 6z" fill="#14110d"/>',
    ],
    film: [
      '#e9e2d0',
      '<path d="M5.500 8.500h3l1.200-1.700h4.600l1.200 1.700h3v8.500h-13z" fill="#14110d"/><circle cx="12" cy="12.600" r="2.500" fill="#e9e2d0"/>',
    ],
    look: [
      '#4a86ff',
      '<path d="M4.500 12c4-5.300 11-5.300 15 0-4 5.300-11 5.300-15 0z" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="2.500" fill="#fff"/>',
    ],
  };
  for (const k in SIGNS) SIGNS[k][1] = SIGNS[k][1].replace(/(\.\d)00\b/g, '$1');
  {
    const st = document.createElement('style');
    st.textContent =
      '.lsg{position:absolute;left:0;top:0;width:30px;height:30px;margin:-30px 0 0 -15px;border-radius:50% 50% 50% 0;transform-origin:0 100%;display:none;filter:drop-shadow(0 2px 3px #000a)}.lsg svg{position:absolute;inset:3px;width:24px;height:24px}.lsg .r{position:absolute;inset:-4px;border-radius:50%;-webkit-mask:radial-gradient(closest-side,#0000 78%,#000 80%);mask:radial-gradient(closest-side,#0000 78%,#000 80%)}#lawl{font-size:15px;line-height:1.25;opacity:0;transition:opacity .3s;margin-top:3px}#lawl.on{opacity:1}#lawl b{color:#ffe08a;font-weight:700}#lawl i{display:block;font-style:normal;font-size:13px;opacity:.9}';
    document.head.appendChild(st);
  }
  HOOK.load.push(async () => {
    for (let i = 0; i < 12; i++) {
      const e = document.createElement('div');
      e.className = 'lsg';
      e.innerHTML = '<div class="r"></div><svg viewBox="0 0 24 24"></svg>';
      $('hud').appendChild(e);
      LAW.signs.push({ e, r: e.children[0], s: e.children[1], k: '', on: false });
    }
    const l = (LAW.line = document.createElement('div'));
    l.id = 'lawl';
    $('money').insertBefore(l, $('weap'));
  });
  const _sp = new V3();
  function drawSigns() {
    const S = LAW.signs;
    if (!S.length) return;
    let n = 0;
    const Z = 1 / (uiScale || 1),
      hudR = $('hud'),
      sw = innerWidth,
      sh = innerHeight;
    if (GAME.on && !WPN.off)
      for (const p of PEDS) {
        if (n >= S.length) break;
        const k = p.wit
          ? p.wit.k === 'film'
            ? 'film'
            : p.wit.on
              ? 'call'
              : ''
          : p.cop && p.st !== 'down'
            ? p.duty === 'alert'
              ? 'alert'
              : p.duty === 'curious' || p.duty === 'ask'
                ? 'ask'
                : p.duty === 'search'
                  ? 'look'
                  : p.pop > 0
                    ? 'alert'
                    : ''
            : '';
        if (!k) continue;
        const d = hyp(p.x - camera.position.x, p.z - camera.position.z);
        if (d > 55) continue;
        _sp.set(p.x, p.y + 2.05 * (p.o.size || 1), p.z).project(camera);
        if (_sp.z > 1 || Math.abs(_sp.x) > 1.05 || Math.abs(_sp.y) > 1.1) continue;
        const q = S[n++];
        if (q.k !== k) {
          q.k = k;
          q.e.style.background = SIGNS[k][0];
          q.s.innerHTML = SIGNS[k][1];
        }
        if (!q.on) {
          q.on = true;
          q.e.style.display = 'block';
        }
        const s = clamp(1.25 - d / 60, 0.55, 1.1),
          x = (_sp.x * 0.5 + 0.5) * sw * Z - hudR.offsetLeft,
          y = (-_sp.y * 0.5 + 0.5) * sh * Z - hudR.offsetTop;
        q.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(2)})`;
        const g = k === 'call' ? p.wit.t / p.wit.T : k === 'alert' && p.alT ? p.alT / 1.15 : 0;
        q.r.style.background = g ? `conic-gradient(#fff ${(g * 360).toFixed(0)}deg,#0000 0)` : 'none';
      }
    for (; n < S.length; n++)
      if (S[n].on) {
        S[n].on = false;
        S[n].e.style.display = 'none';
      }
  }

  /* ---------- officers on foot ---------- */
  const ASK = {
      weapon: ['Kaay he? Put that thing away.', 'What do you need that for, bhau?'],
      run: ['Where are you off to in such a hurry?', 'Saavkaash! The street is wet.'],
      cracker: ['Was that you with the crackers?', 'Diwali is not today, is it?'],
      crash: ['Did you see what happened here?', 'What was that noise?'],
      scream: ['Somebody was shouting. Was it you?'],
      glass: ['Something broke. Know anything?'],
      horn: ['Enough with that horn. People live here.'],
      alarm: ['Is this your car?'],
      fight: ['Enough. Go home, all of you.'],
      doubt: ['Have I seen you somewhere before?', 'You remind me of a drawing on our wall.'],
      hot: ['This number plate. Where did you get this vehicle?'],
      quiet: ['Silence zone, bhau. Read the board.'],
    },
    OKAY = ['Theek aahe. Move along.', 'All right. No nonsense on my beat.', 'Chala, go home before the rain.', 'Hm. Drive slowly.'],
    HALT = ['Ye! Thaamb!', 'Stop right there!', 'Thaamb! Stay where you are!'];
  const pickR = a => a[Math.floor(rng() * a.length)],
    lawSay = (p, t, s = 2.6) => {
      if (!UI.talking && !(GAME.active && GAME.active.run && WANTED.stars < 1) && hyp(p.x - PL.x, p.z - PL.z) < 26)
        UI.say('Constable', t, s);
    };
  function newOfficer(x, z, yaw, duty, o) {
    const p = newPerson(RNG(rng() * 1e9), 'police', x, Math.max(0, groundAt(x, z, 0.6)), z, yaw);
    p.o.prop = 'lathi';
    Object.assign(
      p,
      {
        cop: true,
        hp: 70,
        brain: officer,
        weapon: 'lathi',
        keep: duty !== 'beat',
        cd: 0.6 + rng(),
        duty,
        rec: 0,
        see: 0,
        ck: rng() * 0.2,
        side: rng() < 0.5 ? 1 : -1,
        at: 0,
      },
      o,
    );
    PEDS.push(p);
    return p;
  }
  /* back to an ordinary round of the nearest block */
  function settleBeat(p) {
    p.keep = false;
    p.duty = 'beat';
    p.radio = p.swp = 0;
    p.jeep = null;
    p.cuW = GAME.t + 22;
    p.rte = null;
    p.cross = false;
    const b = blockAt(p.x, p.z);
    p.ins = 1.2;
    p.wsp = 1.12;
    p.dir = rng() < 0.5 ? 1 : -1;
    if (b >= 0 && b < medOff) {
      p.b = b;
      p.rt = ringNearest(b, p.x, p.z);
      p.mode = 'walk';
      p.st = 'walk';
      p.tm = 10 + rng() * 20;
    } else {
      const s = sidewalkNear(p.x, p.z, 120),
        q = blockAt(s[0], s[1]);
      if (q >= 0 && q < medOff) {
        p.mode = 'walk';
        p.cross = true;
        p.cx = s[0];
        p.cz = s[1];
        p.cb = q;
        p.onWalk = false;
        p.b = q;
        p.rt = ringNearest(q, s[0], s[1]);
        p.tm = 12;
      } else p.gone = true;
    }
  }
  function curious(p, x, z, kind) {
    if (
      p.duty === 'chase' ||
      p.duty === 'alert' ||
      WANTED.stars > 0 ||
      p.step ||
      ((p.cuW || 0) > GAME.t && kind !== 'weapon' && kind !== 'fight')
    )
      return;
    p.duty = 'curious';
    p.gx = x;
    p.gz = z;
    p.cuT = 0;
    p.cuK = kind;
    p.arr = 0;
    p.asked = 0;
    p.cross = false;
    p.rte = null;
  }
  function alertCop(p, kind, x, X, Z, o) {
    if (p.duty === 'alert' || p.duty === 'chase' || p.step) return;
    p.duty = 'alert';
    p.alT = 0.001;
    p.rep = { kind, x, X, Z, o };
    p.sp = 0;
    p.cross = false;
    ZAP.police(p.x, p.z);
    lawSay(p, pickR(HALT), 1.8);
  }
  /* one look every fifth of a second, a different moment for each of them */
  function look(p, dt) {
    if ((p.ck -= dt) > 0) return;
    const T = 0.18;
    p.ck = T;
    const d = hyp(PL.x - p.x, PL.z - p.z);
    if (d > 70 || inSea()) {
      p.see = 0;
      p.rec = Math.max(0, p.rec - T * 0.5);
      return;
    }
    const chasing = p.duty === 'chase',
      v = (p.see = lawSees(p.x, p.y + 1.6, p.z, p.yaw + (p.swp || 0), chasing ? 52 : 36, chasing ? 1.5 : 1.12)),
      k = v ? likeness(d) : 0;
    p.like = k;
    if (WANTED.stars > 0) {
      if (v && ((LAW.seen < 2 && k > 0.1) || k > 0.3)) {
        p.rec += T * v * (LAW.seen < 2 ? 12 : 1.2 + 6 * k * k);
        if (p.rec >= 1 || (d < 4 && k > 0.3)) spotted(p);
      } else {
        p.rec = Math.max(0, p.rec - T * 0.4);
        if (v && k > 0.04 && d < 9 && p.duty !== 'chase' && p.duty !== 'ask' && !(p.dbt > GAME.t)) {
          p.dbt = GAME.t + 20;
          p.duty = 'ask';
          p.askT = 0;
          p.cuK = 'doubt';
        }
      }
      return;
    }
    if (!v) {
      p.rec = Math.max(0, p.rec - T * 0.4);
      p.sus = Math.max(0, (p.sus || 0) - T * 0.3);
      return;
    }
    /* nothing on you today: but bills are remembered, and so are number plates and what you carry in your hand */ if (
      PROFILE.fines > 900 &&
      k > 0.7 &&
      d < 10
    ) {
      p.rec += T * v * 0.9;
      if (p.rec > 1) {
        p.rec = 0;
        alertCop(p, 'fines', 0.2, PL.x, PL.z);
      }
      return;
    }
    if (p.duty !== 'beat') return;
    if (PL.on && d < 15 && isHot(PL.on)) {
      p.hotT = (p.hotT || 0) + T * v;
      if (p.hotT > 0.9) {
        p.hotT = 0;
        alertCop(p, 'hot', 0.3, PL.x, PL.z, { v: PL.on });
      }
      return;
    }
    const arm = !PL.on && (AIM.k > 0.4 || (PL.act && (PL.act.k === 'swing' || PL.act.k === 'lob'))),
      run = !PL.on && PL.sp > 5 && d < 9;
    p.sus = clamp((p.sus || 0) + T * (arm ? 1.1 : run ? 0.35 : -0.4), 0, 1.2);
    if (p.sus > 1) {
      p.sus = 0;
      curious(p, PL.x, PL.z, arm ? 'weapon' : 'run');
    }
  }
  function spotted(p) {
    const was = LAW.seen;
    LAW.seen = 0;
    LAW.seenBy = p;
    LAW.lx = PL.x;
    LAW.lz = PL.z;
    note();
    p.rec = 1;
    if (p.duty !== undefined && p.duty !== 'chase' && p.duty !== 'alert') {
      p.duty = 'chase';
      p.keep = true;
      p.pop = 1.1;
      p.rte = null;
    }
    if (was > 4 && WANTED.stars) {
      ZAP.police(p.x, p.z);
      if (p.o) lawSay(p, 'There! That is the one!', 1.8);
    }
    if (PL.on === null && hyp(p.x - PL.x, p.z - PL.z) < 9) PROFILE.face = Math.min(1, PROFILE.face + 0.1);
  }
  /* knocked down: he slides, lies for a while and gets up again, or is gone when nobody is looking */
  function floored(p, dt) {
    if (p.vx || p.vz) {
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      const f = Math.exp(-4 * dt);
      p.vx *= f;
      p.vz *= f;
      pushOut(p, 0.3);
    }
    p.step = null;
    /* only knocked over by a blow (15f gives a short ko): up again at once and back to what he was doing */ if (p.ko < 4.9) {
      if (p.up === undefined) {
        if (p.at > p.ko) p.up = 0;
      } else if ((p.up += dt) > 0.9) {
        p.up = p.ko = undefined;
        p.st = 'idle';
        p.stun = 0;
      }
      return;
    }
    if (p.up !== undefined) {
      p.up += dt;
      if (p.up > 0.9) {
        p.up = undefined;
        p.st = 'idle';
        p.hp = 45;
        p.duty = WANTED.stars ? 'chase' : 'curious';
        p.gx = p.x;
        p.gz = p.z;
        p.cuT = 1;
        p.cuK = 'crash';
        p.arr = 0;
      }
    } else if (p.at > 9 && p.keep && unseen(p.x, p.z)) {
      p.gone = true;
      p.keep = false;
    } else if (p.at > 13) p.up = 0;
  }
  function officer(p, dt) {
    p.pop = Math.max(0, (p.pop || 0) - dt);
    if (p.st === 'down') return floored(p, dt);
    if (p.step) return LAW.stepping(p, dt);
    if (p.stun > 0) {
      p.stun -= dt;
      p.x += (p.vx || 0) * dt;
      p.z += (p.vz || 0) * dt;
      const f = Math.exp(-6 * dt);
      p.vx = (p.vx || 0) * f;
      p.vz = (p.vz || 0) * f;
      pushOut(p, 0.32);
      p.rec = Math.max(0, p.rec - dt);
      return;
    }
    if (p.duty === 'dead') return;
    look(p, dt);
    const dx = PL.x - p.x,
      dz = PL.z - p.z,
      d = hyp(dx, dz) || 1,
      face = (r = 8) => {
        p.yaw = dampA(p.yaw, Math.atan2(dx, dz), r, dt);
      };
    switch (p.duty) {
      case 'beat':
        if (WANTED.stars > 1 && d < 80 && LAW.seen < 8 && (p.hear = (p.hear || 0) + dt) > 1.6 + p.side * 0.6) {
          p.duty = LAW.seen < 3 ? 'chase' : 'search';
          p.keep = true;
          p.rte = null;
          p.hear = 0;
          return;
        }
        if (p.b === undefined || p.b < 0) settleBeat(p);
        pedAI(p, dt);
        return;
      case 'curious': {
        p.cuT += dt;
        if (p.cuK === 'fight') return breakUp(p, dt);
        const him = p.see > 0 && (p.cuK === 'weapon' || p.cuK === 'run' || hyp(p.gx - PL.x, p.gz - PL.z) < 7);
        if (him) {
          p.gx = PL.x;
          p.gz = PL.z;
        }
        if (p.cuT < 0.75) {
          p.sp = damp(p.sp || 0, 0, 9, dt);
          p.st = 'idle';
          p.yaw = dampA(p.yaw, Math.atan2(p.gx - p.x, p.gz - p.z), 6, dt);
          return;
        }
        const g = hyp(p.gx - p.x, p.gz - p.z);
        if (him && d < 3.6 && !p.asked) {
          p.duty = 'ask';
          p.askT = 0;
          return;
        }
        if (g > 2.4 && p.cuT < 20 && !p.arr) footTo(p, p.gx, p.gz, 1.8, dt, 2.2);
        else {
          p.arr += dt;
          p.sp = damp(p.sp || 0, 0, 9, dt);
          p.st = 'idle';
          p.swp = Math.sin(p.arr * 1.7) * 1.1;
          if (!him) p.yaw += Math.cos(p.arr * 1.7) * 0.9 * dt;
          if (p.arr > 4.5) {
            p.swp = 0;
            settleBeat(p);
          }
        }
        return;
      }
      case 'ask': {
        p.askT += dt;
        p.sp = damp(p.sp || 0, 0, 9, dt);
        p.st = p.askT < 2.2 ? 'talk' : 'idle';
        face();
        if (!p.asked) {
          p.asked = 1;
          lawSay(p, pickR(ASK[p.cuK] || ASK.crash), 3);
        }
        const bolt = p.askT > 0.6 && (PL.on ? Math.abs(PL.on.v) > 6 : PL.sp > 4.6) && d < 14 && p.see > 0,
          again = p.cuK === 'weapon' && p.askT > 2.6 && AIM.k > 0.4;
        if (WANTED.stars > 0) {
          if (p.like > 0.3) return spotted(p);
          if (p.askT > 5) {
            p.duty = 'search';
            p.arr = 9;
          }
          return;
        }
        if (bolt || again) {
          alertCop(p, bolt ? 'evade' : 'trouble', 0.25, PL.x, PL.z);
          return;
        }
        if (p.askT > 4.8 || d > 10) {
          if (d < 9) lawSay(p, pickR(OKAY), 2.2);
          settleBeat(p);
        }
        return;
      }
      case 'alert': {
        p.alT += dt;
        p.sp = 0;
        p.st = 'idle';
        p.radio = 1;
        face();
        if (p.alT > 1.15) {
          const r = p.rep;
          p.alT = p.radio = 0;
          p.duty = 'chase';
          p.keep = true;
          known(r.kind, r.x, r.X, r.Z, r.o);
          spotted(p);
        }
        return;
      }
      case 'chase':
        return chase(p, dt, dx, dz, d, face);
      case 'search':
        return searchFoot(p, dt, dx, dz, d, face);
      case 'post': {
        p.sp = damp(p.sp || 0, 0, 9, dt);
        p.st = 'idle';
        p.swp = Math.sin(GAME.t * 0.7 + p.id) * 0.8;
        if (p.see) face(4);
        else p.yaw = dampA(p.yaw, p.py, 3, dt);
        if (LAW.seen < 1 && d < 26 && (!PL.on || Math.abs(PL.on.v) < 4)) {
          p.duty = 'chase';
          p.rte = null;
        }
        if (!WANTED.stars && !p.stay) ((p.duty = 'giveup'), (p.guT = 0));
        return;
      }
      case 'giveup':
        p.guT = (p.guT || 0) + dt;
        p.sp = damp(p.sp || 0, 0, 9, dt);
        p.st = 'idle';
        p.radio = p.guT < 2.2 ? 1 : 0;
        if (WANTED.stars) {
          p.duty = 'search';
          p.arr = 9;
          return;
        }
        if (p.guT > 2.4 + (p.id % 5) * 0.5) {
          p.radio = 0;
          if (p.jeep && p.jeep.brain === waitCrew) {
            p.duty = 'board';
            p.bT = 0;
          } else settleBeat(p);
        }
        return;
      case 'board': {
        const v = p.jeep;
        if (!v || v.gone || !VEHS.includes(v) || v === PL.on || !v.deployed) {
          p.jeep = null;
          p.duty = 'chase';
          return;
        }
        const e = LAW.doorOf(v, p.sd || 1),
          q = footTo(p, e[0], e[1], WANTED.stars ? 5 : 2.2, dt, 0.5);
        p.bT = (p.bT || 0) + dt;
        if (q < 0.7 || (p.bT > 7 && unseen(p.x, p.z))) LAW.getIn(p, v, p.sd || 1);
        return;
      }
      case 'event':
        return p.ev ? p.ev(p, dt) : settleBeat(p);
      case 'in':
        return;
      default:
        p.duty = 'beat';
    }
  }
  /* officers made by other files (pulled out of their own jeep, a mate left on the back seat) learn the same trade */
  copBrain = function (p, dt) {
    if (!p.duty)
      Object.assign(p, {
        duty: WANTED.stars ? 'chase' : 'curious',
        gx: PL.x,
        gz: PL.z,
        cuT: 1,
        cuK: 'crash',
        arr: 0,
        rec: 0,
        see: 0,
        ck: 0,
        cd: p.cd || 0.8,
        side: p.side || 1,
        weapon: p.weapon || 'lathi',
        keep: true,
        jeep: null,
      });
    p.brain = officer;
    officer(p, dt);
  };
  /* crews at each other's throats: a whistle, a raised lathi, and everybody remembers an appointment */
  function breakUp(p, dt) {
    const g = hyp(p.gx - p.x, p.gz - p.z);
    if (g > 9 && p.cuT < 16) {
      footTo(p, p.gx, p.gz, 4.4, dt, 8);
      return;
    }
    p.arr += dt;
    p.sp = damp(p.sp || 0, 0, 9, dt);
    p.st = 'batidle';
    if (!p.asked) {
      p.asked = 1;
      ZAP.police(p.x, p.z);
      lawSay(p, pickR(ASK.fight), 2.6);
      if (!GAME.war && !GAME.active)
        for (const q of PEDS)
          if (q.foe && q.st !== 'down' && hyp(q.x - p.x, q.z - p.z) < 20) {
            if (q.st === 'floor') {
              q.st = 'down';
              q.ko = 1;
              q.hp = Math.max(q.hp, 20);
              q.bt_ = null;
            }
            q.brain = q.duel = q.kit = null;
            q.foe = q.mad = false;
            q.keep = false;
            q.mode = 'flee';
            q.fx = q.x - p.x;
            q.fz = q.z - p.z;
            q.tm = 9;
            q.wsp = 1.3;
            q.ins = 1.3;
            q.dir = q.side || 1;
          }
    }
    if (p.arr > 4) settleBeat(p);
  }
  const gripper = p => p && p.st !== 'down' && !p.gone && p.duty === 'chase' && PEDS.includes(p) && hyp(p.x - PL.x, p.z - PL.z) < 5;
  /* after you: catch up, stand in the way, take hold. Standing still near one of them is what gets you arrested. Hands up, and they walk */
  function chase(p, dt, dx, dz, d, face) {
    const s = WANTED.stars,
      calm = LAW.give > 0;
    if (!s) {
      p.duty = 'giveup';
      p.guT = 0;
      return;
    }
    if (LAW.seen > 3 && !calm) {
      p.duty = 'search';
      p.arr = 9;
      p.rte = null;
      return;
    }
    p.cd -= dt;
    if (p.net_) {
      netStep(p, dt, dx, dz, d);
      if (p.net_) return;
    }
    if (p.rec_ > 0) {
      p.rec_ -= dt;
      return;
    }
    if (p.wind > 0) {
      blowStep(p, dt);
      if (p.wind <= 0) {
        p.rec_ = 0.2;
        if (d < 1.9 && !PL.on && !calm) {
          hurtPlayer(7, (dx / d) * 2, (dz / d) * 2);
          SND.punch(0.6);
        }
      }
      return;
    }
    const v = PL.on || (PL.ride && !PL.ride.rail ? PL.ride.v : null);
    let tx = PL.x,
      tz = PL.z,
      g = d;
    if (v) {
      const q = nearestOn(v, p.x, p.z);
      tx = q[0];
      tz = q[1];
      g = hyp(tx - p.x, tz - p.z);
    }
    /* the first two take hold of him, the others stand round */ const quiet =
        !v && (calm || PL.net > 0 || PL.person.st === 'down' || (PL.sp < 1.25 && !PL.act)),
      first =
        quiet && (LAW.grip === p || LAW.grip2 === p || (!gripper(LAW.grip) && (LAW.grip = p)) || (!gripper(LAW.grip2) && (LAW.grip2 = p))),
      near = v ? 1.0 : first ? 0.74 : 1.45;
    if (quiet && d < 1.7) LAW.hold = 0.25;
    if (g > near) {
      const fast = (s > 1 || PL.sp > 3.6 || d > 14 || p.mad) && !(calm && d < 9);
      footTo(p, tx, tz, first && d < 1.8 ? 1.3 : fast ? 5.25 : 2.5, dt);
      if (s > 2 && !v && !calm && d > 4.5 && d < 11 && !(PL.net > 0) && (p.nets ?? (p.id % 3 === 0 ? 1 : 0)) > 0 && p.cd < 0 && p.see > 0) {
        p.net_ = 0.001;
        p.nets = 0;
      }
      return;
    }
    p.sp = 0;
    p.st = 'batidle';
    face(9);
    const still = v ? Math.abs(v.v) < 1.6 : (PL.sp < 1.25 && !PL.act) || PL.net > 0 || PL.person.st === 'down' || calm;
    if (still) {
      LAW.hold = 0.25;
      if (first) p.st = 'hold';
    } else if (p.cd < 0 && !v && !calm && (s > 1 || p.mad)) {
      p.cd = 1.3 + rng() * 0.8;
      startBlow(p, 'swing');
    }
  }
  /* the net: a second of warning, then it flies. Step aside and it lands on the road */
  function netStep(p, dt, dx, dz, d) {
    p.net_ += dt;
    p.sp = 0;
    p.st = 'netup';
    p.at = p.net_;
    p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 10, dt);
    if (p.net_ > 0.95) {
      p.net_ = 0;
      p.cd = 2;
      if (d < 14 && !PL.on && !LAW.give && LAW.throwNet) LAW.throwNet(p);
    }
  }
  /* ---------- looking for you ---------- */
  function streetSpot(cx, cz, r) {
    for (let i = 0; i < 10; i++) {
      const a = rng() * TAU,
        q = Math.sqrt(rng()) * r,
        e = nearestEdge(cx + Math.sin(a) * q, cz + Math.cos(a) * q, 40, f => f.cls < 6);
      if (!e) continue;
      const o = edgeAt(e.e, e.s, {}),
        s = rng() < 0.5 ? 1 : -1,
        x = o.x + o.dz * (e.e.hw * 0.8) * s,
        z = o.z - o.dx * (e.e.hw * 0.8) * s;
      if (!distSolid(x, z, 0.4)) return [x, z];
    }
    return [cx, cz];
  }
  function searchFoot(p, dt, dx, dz, d, face) {
    const S = LAW.search;
    if (!WANTED.stars) {
      p.duty = 'giveup';
      p.guT = 0;
      return;
    }
    if (LAW.seen < 1.2 && d < 70) {
      p.duty = 'chase';
      p.rte = null;
      return;
    }
    const cx = S ? S.x : LAW.lx,
      cz = S ? S.z : LAW.lz;
    if (p.ask_) return askPasser(p, dt);
    if (p.gx === undefined || p.arr > 3) {
      const first = p.gx === undefined || !p.sn;
      p.sn = (p.sn || 0) + 1;
      const q = first && p.id % 3 === 0 ? [cx, cz] : streetSpot(cx, cz, S ? S.r : 40);
      p.gx = q[0];
      p.gz = q[1];
      p.arr = 0;
      p.rte = null;
      p.swp = 0;
      if (!first && rng() < 0.5) {
        let b = 13,
          w = null;
        for (const c of PEDS) {
          if (c.cop || c.foe || c.friend || c.hold || c.brain || c.st === 'down' || c.mode === 'flee' || c.st === 'sit') continue;
          const e = hyp(c.x - p.x, c.z - p.z);
          if (e < b) {
            b = e;
            w = c;
          }
        }
        if (w) {
          p.ask_ = { w, t: 0, on: 0 };
          return;
        }
      }
    }
    if (p.arr > 0 || hyp(p.gx - p.x, p.gz - p.z) < 1.6) {
      p.arr += dt;
      p.sp = damp(p.sp || 0, 0, 9, dt);
      p.st = 'idle';
      p.swp = Math.sin(p.arr * 2) * 0.9;
      p.yaw += Math.cos(p.arr * 2) * 1.1 * dt;
    } else footTo(p, p.gx, p.gz, 3.1, dt, 1.4);
  }
  /* seven in ten point the right way */
  function askPasser(p, dt) {
    const A = p.ask_,
      w = A.w;
    A.t += dt;
    if (A.t > 14 || w.gone || w.st === 'down' || (w.mode === 'flee' && !A.on)) {
      p.ask_ = null;
      p.arr = 9;
      if (w.brain === answerBrain) w.brain = null;
      return;
    }
    if (!A.on) {
      if (footTo(p, w.x, w.z, 3.1, dt, 1.5) < 1.7) {
        A.on = 1;
        A.t = 0;
        w.brain = answerBrain;
        w.an = { t: 0, by: p };
        w.sp = 0;
        if (hyp(p.x - PL.x, p.z - PL.z) < 22) lawSay(p, 'A man in a ' + shirtName(HERO.shirt) + ' shirt. Which way?', 2.4);
      }
      return;
    }
    p.sp = 0;
    p.st = A.t < 1.6 ? 'talk' : 'listen';
    p.yaw = dampA(p.yaw, Math.atan2(w.x - p.x, w.z - p.z), 8, dt);
    if (A.t > 4) {
      const a = w.an && w.an.yaw;
      p.ask_ = null;
      p.arr = 0;
      w.brain = null;
      w.point = undefined;
      if (a !== undefined) {
        const S = LAW.search,
          x = w.x + Math.sin(a) * 34,
          z = w.z + Math.cos(a) * 34,
          q = streetSpot(x, z, 12);
        p.gx = q[0];
        p.gz = q[1];
        p.rte = null;
        LAW.hints.push({ x: w.x, z: w.z, a, t: 9 });
        if (S) {
          S.x = lerp(S.x, x, 0.45);
          S.z = lerp(S.z, z, 0.45);
        }
      }
    }
  }
  function answerBrain(w, dt) {
    const A = w.an;
    if (!A) {
      w.brain = null;
      return;
    }
    A.t += dt;
    w.sp = 0;
    const p = A.by;
    w.yaw = dampA(w.yaw, Math.atan2(p.x - w.x, p.z - w.z), 7, dt);
    w.st = 'talk';
    if (A.t > 1.7 && A.yaw === undefined) {
      w.at = 0;
      A.yaw = Math.atan2(PL.x - w.x, PL.z - w.z) + (rng() < 0.7 ? (rng() - 0.5) * 0.5 : 1.6 + rng() * 2.6);
      w.point = A.yaw;
      if (typeof MINDS !== 'undefined' && MINDS.gesture)
        MINDS.gesture(w, 'point', 2.2, w.x + Math.sin(A.yaw) * 20, w.z + Math.cos(A.yaw) * 20);
    }
    if (A.t > 6) {
      w.brain = null;
      w.point = undefined;
    }
  }
  const CNAME = [
      ['white', 0.82, 0.8, 0.76],
      ['grey', 0.3, 0.31, 0.33],
      ['black', 0.02, 0.02, 0.025],
      ['red', 0.45, 0.05, 0.04],
      ['maroon', 0.16, 0.03, 0.04],
      ['blue', 0.08, 0.17, 0.42],
      ['navy', 0.02, 0.04, 0.12],
      ['sky blue', 0.3, 0.5, 0.68],
      ['green', 0.08, 0.28, 0.12],
      ['olive', 0.22, 0.24, 0.1],
      ['yellow', 0.72, 0.5, 0.06],
      ['khaki', 0.42, 0.32, 0.14],
      ['orange', 0.62, 0.22, 0.04],
      ['pink', 0.62, 0.14, 0.34],
      ['purple', 0.18, 0.08, 0.3],
      ['brown', 0.17, 0.09, 0.05],
      ['cream', 0.68, 0.58, 0.42],
      ['teal', 0.05, 0.28, 0.29],
    ],
    shirtName = c => {
      let b = 1e9,
        n = '';
      for (const q of CNAME) {
        const d = cdist(c, [q[1], q[2], q[3]]);
        if (d < b) {
          b = d;
          n = q[0];
        }
      }
      return n;
    };

  /* ---------- jeeps ---------- */
  const JEEPS = [0, 0, 2, 3, 4, 5, 6],
    FEET = [0, 1, 0, 4, 4, 6, 8];
  /* where he will probably be a few seconds from now: along the street he is on, straight over at junctions */
  function aheadOf(dist) {
    const v = PL.on,
      x = PL.x,
      z = PL.z,
      br = bridgeAt(x, z),
      q = br.on ? { e: BR.e, s: br.s, d: 0 } : nearestEdge(x, z, 40, e => e.cls < 6);
    if (!q) return null;
    const o = edgeAt(q.e, q.s, {}),
      fx = v ? Math.sin(v.yaw) * Math.sign(v.v || 1) : Math.sin(PL.yaw),
      fz = v ? Math.cos(v.yaw) * Math.sign(v.v || 1) : Math.cos(PL.yaw);
    let e = q.e,
      d = o.dx * fx + o.dz * fz >= 0 ? 1 : -1,
      s = d > 0 ? q.s : e.len - q.s,
      left = dist;
    const R = UI.route && UI.route.pts;
    for (let n = 0; n < 40; n++) {
      if (e.len - s > left) {
        const t = laneAt(e, d, s + left, 0, {});
        return { x: t.x, z: t.z, dx: t.dx, dz: t.dz, e, d, s: s + left };
      }
      left -= e.len - s;
      const end = d > 0 ? e.b : e.a,
        a = {};
      edgeAt(e, d > 0 ? e.len : 0, a);
      let b = -9,
        nx = null;
      for (const c of OUTA[end] || []) {
        if (c.e === e) continue;
        const t = {};
        edgeAt(c.e, c.d > 0 ? 0 : c.e.len, t);
        let k = a.dx * d * t.dx * c.d + a.dz * d * t.dz * c.d - c.e.cls * 0.1;
        if (R) {
          const m = {};
          edgeAt(c.e, c.e.len / 2, m);
          for (let i = 0; i < R.length; i += 6)
            if (hyp(R[i] - m.x, R[i + 1] - m.z) < 14) {
              k += 0.9;
              break;
            }
        }
        if (k > b) {
          b = k;
          nx = c;
        }
      }
      if (!nx) return null;
      e = nx.e;
      d = nx.d;
      s = 0;
    }
    return null;
  }
  /* the doors open and they climb out, one each side. Meanwhile nobody sits at the wheel: the jeep can be taken */
  const seatLook = (v, s) => {
    const o = s < 0 ? v.hd && v.hd.o !== HERO && v.hd.o : typeof mateOf === 'function' ? mateOf(v).o : null;
    return o ? { o: Object.assign({}, o, { prop: 'lathi', umb: null, bag: null }) } : {};
  }; /* the same two faces that sat in it */
  function officersOut(v) {
    v.mateOut = v.deployed = true;
    v.crew = [];
    v.outT = v.recall = v.aboard = 0;
    v.kh = v.driver || v.kh || KHAKI;
    for (const s of [-1, 1]) {
      const w = LAW.doorOf(v, s),
        p = newOfficer(w[0], w[1], v.yaw, 'chase', Object.assign({ jeep: v, sd: s }, seatLook(v, s)));
      p.y = groundAt(w[0], w[1], v.y0 + 0.5);
      if (LAW.seen > 3) {
        p.duty = 'search';
        p.arr = 9;
      }
      LAW.getOut(p, v, s);
      v.crew.push(p);
    }
    v.driver = null;
  }
  /* a jeep nobody will drive any more is left standing and counts no longer */
  function dropJeep(v) {
    v.keep = v.deployed = false;
    v.siren = 0;
    v.crew = v.brain = null;
    v.ai = 'parked';
    v.left = 0;
    v.driver = null;
    const i = WANTED.units.indexOf(v);
    if (i >= 0) WANTED.units.splice(i, 1);
  }
  /* everybody back in? who is not after a while stays behind on foot */
  function crewBack(v, wait) {
    const out = v.crew.filter(p => PEDS.includes(p) && !p.gone && p.st !== 'down');
    if (!v.recall) {
      v.recall = v.outT;
      for (const p of out)
        if (p.duty !== 'giveup') {
          p.duty = 'board';
          p.bT = 0;
        }
    }
    const t = v.outT - v.recall;
    if (out.length && t < wait) return false;
    if (out.length && unseen(v.x, v.z))
      for (const p of out) {
        p.gone = true;
        p.keep = false;
        v.aboard++;
      }
    if (!v.aboard) {
      dropJeep(v);
      return false;
    }
    for (const p of out)
      if (!p.gone) {
        p.jeep = null;
        p.duty = WANTED.stars ? 'search' : 'giveup';
        p.arr = 9;
        p.guT = 0;
      }
    v.driver = v.kh;
    v.deployed = false;
    v.mateOut = v.aboard < 2;
    v.recall = v.aboard = 0;
    v.crew = null;
    v.bd = 1e9;
    return true;
  }
  /* the hunt is over: he waits for his men, then goes back to his rounds */
  function waitCrew(v, dt) {
    v.outT += dt;
    v.siren = 0;
    stopJeep(v, dt);
    if (crewBack(v, 24)) {
      v.brain = null;
      toPatrol(v);
    }
  }
  function stopJeep(v, dt) {
    v.vx *= Math.exp(-6 * dt);
    v.vz *= Math.exp(-6 * dt);
    v.x += v.vx * dt;
    v.z += v.vz * dt;
    v.v = v.vx * Math.sin(v.yaw) + v.vz * Math.cos(v.yaw);
    v.brake = 1;
    settle(v, dt);
    bodyMotion(v, 0, 0, dt);
  }
  function jeepLook(v, dt) {
    if ((v.ck = (v.ck ?? rng() * 0.2) - dt) > 0) return;
    v.ck = 0.2;
    const d = hyp(PL.x - v.x, PL.z - v.z);
    if (d > 95 || inSea()) {
      v.rec = 0;
      return;
    }
    const ey = (v.y0 ?? v.y) + 1.5,
      s = lawSees(v.x, ey, v.z, v.yaw, 66, 1.35) || (d < 16 ? lawSees(v.x, ey, v.z, Math.atan2(PL.x - v.x, PL.z - v.z), 40, 2) * 0.5 : 0),
      k = s ? likeness(d) : 0;
    if (s && ((LAW.seen < 2 && k > 0.1) || k > 0.3)) {
      v.rec = (v.rec || 0) + 0.2 * s * (LAW.seen < 2 ? 12 : 1.4 + 6 * k * k);
      if (v.rec >= 1) spotted(v);
    } else v.rec = Math.max(0, (v.rec || 0) - 0.1);
  }
  {
    const old = chaseAI;
    chaseAI = function (v, dt) {
      if (v.brain) return v.brain(v, dt);
      if (v.type !== 'police') return old(v, dt);
      if (v.hp <= 0) {
        v.siren = 0;
        stopJeep(v, dt);
        if ((v.offT = (v.offT || 0) + dt) > 3) {
          if (v.driver) officersOut(v);
          dropJeep(v);
        }
        return;
      }
      if (!WANTED.stars) return stopJeep(v, dt);
      if (LAW.give && hyp(PL.x - v.x, PL.z - v.z) < 26 && Math.abs(v.v) < 3.4) {
        officersOut(v);
        return;
      }
      jeepLook(v, dt);
      const s = WANTED.stars,
        d = hyp(PL.x - v.x, PL.z - v.z),
        pv = PL.on,
        psp = pv ? Math.abs(pv.v) : 0,
        lost = LAW.seen > 3;
      v.siren = 1;
      v.lights = 1;
      if (v.deployed) {
        v.outT += dt;
        stopJeep(v, dt);
        const n = v.crew.filter(p => PEDS.includes(p) && !p.gone && p.st !== 'down').length + v.aboard;
        if (!n) {
          if (v.outT > 12) dropJeep(v);
          return;
        }
        if (v.recall || ((LAW.seen < 3 || v.outT > 13) && ((pv && psp > 7 && d > 16) || d > 75))) crewBack(v, 9);
        return;
      }
      if (d > 60 || d < (v.bd ?? 1e9) - 1) {
        v.bd = d;
        v.bt = 0;
      } else v.bt = (v.bt || 0) + dt;
      const br = bridgeAt(PL.x, PL.z),
        on = br.on && PL.y > br.y - 2.6,
        same = on === (bridgeAt(v.x, v.z).on && v.y0 > 1);
      /* nobody drives into a man who stands in the road, wanted or not: brake, and get out to have a look at him */ if (
        !pv &&
        !PL.dead &&
        d < 34
      ) {
        const [lx, lz] = inFrame(v, PL.x, PL.z);
        if (lz > 0 && lz < v.S.hl + 2.2 + Math.abs(v.v) * 0.95 && Math.abs(lx) < v.S.hw + 0.55) {
          stopJeep(v, dt);
          if (Math.abs(v.v) < 1 && (v.mm = (v.mm || 0) + dt) > 0.9) {
            v.mm = 0;
            officersOut(v);
          }
          return;
        }
      }
      if (lost) {
        /* first and fast to the place they were told of, and out of the jeep there; then slowly through the streets round it, looking down every side street */
        const S = LAW.search,
          cx = S ? S.x : LAW.lx,
          cz = S ? S.z : LAW.lz,
          far = hyp(v.x - cx, v.z - cz),
          there = v.gx && hyp(v.gx - v.x, v.gz - v.z) < 13;
        if (v.first && there) {
          v.first = 0;
          if (S) S.hit = 1;
          if (Math.abs(v.v) < 10 && FEET[s] + 2 > countFeet()) {
            officersOut(v);
            return;
          }
        }
        if (!v.gx || there || (v.gT = (v.gT || 0) + dt) > (v.first ? 45 : 14)) {
          v.first = S && !S.hit ? 1 : 0;
          const q = v.first ? [cx, cz] : streetSpot(cx, cz, S ? S.r * 0.9 : 50);
          v.gx = q[0];
          v.gz = q[1];
          v.gT = 0;
          v.route = null;
          v.halts = (v.halts || 0) + 1;
          if (v.halts % 3 === 0 && far < 60 && Math.abs(v.v) < 9 && FEET[s] + 2 > countFeet()) {
            officersOut(v);
            return;
          }
        }
        if (d > 150) rejoin(v, d, dt);
        v.siren = far > 70 ? 1 : 0.6;
        followRoute(v, dt, v.gx, v.gz, far > 70 ? 22 : 11);
        return;
      }
      v.gx = 0;
      const slow = !pv || psp < 2.5,
        near = d < 13 || (d < 46 && v.bt > 3);
      if (slow && near && same && Math.abs(v.v) < 3.4) {
        v.recall = 0;
        officersOut(v);
        return;
      }
      if (v.holdT > 0) {
        v.holdT -= dt;
        stopJeep(v, dt);
        if (d < 9 || d > 120) v.holdT = 0;
        return;
      }
      if (d > 44 || !same) {
        rejoin(v, d, dt);
        /* one of them goes round and waits where you are heading */ if (s > 2 && v.role === 3 && pv && psp > 9 && d < 260) {
          if (!v.cut || (v.cutT -= dt) < 0) {
            v.cut = aheadOf(110 + psp * 3);
            v.cutT = 5;
          }
          if (v.cut) {
            const c = v.cut,
              e = hyp(c.x - v.x, c.z - v.z);
            if (e < 13 && d > 28) {
              v.yaw = dampA(v.yaw, Math.atan2(c.dx, c.dz) + 1.25, 2.5, dt);
              if (Math.abs(v.v) < 4) {
                v.holdT = 7;
                v.cut = null;
              }
            }
            return void followRoute(v, dt, c.x, c.z, e < 30 ? 9 : 34);
          }
        }
        followRoute(v, dt, PL.x, PL.z, 25 + s * 1.7);
        return;
      }
      if (!pv) {
        pathDrive(v, dt, PL.x, PL.z, 6 + d * 0.42, d < 9);
        return;
      }
      const fx = Math.sin(pv.yaw),
        fz = Math.cos(pv.yaw),
        rx = v.x - PL.x,
        rz = v.z - PL.z,
        al = rx * fx + rz * fz,
        la = rx * fz - rz * fx,
        sd = la > 0 ? 1 : -1;
      if (s < 3) {
        /* polite: draws level and waves you to the side */ const t = Math.min(1, d / 26),
          gx = PL.x - fx * 2.5 + fz * sd * 2.9 + pv.vx * t,
          gz = PL.z - fz * 2.5 - fx * sd * 2.9 + pv.vz * t;
        pathDrive(v, dt, gx, gz, slow ? 7 + d * 0.4 : psp + 5 + d * 0.2, slow && d < 8.5);
        return;
      }
      if (v.role === 0 || v.role === 3 || psp < 5) {
        const t = Math.min(1.1, d / 26);
        pathDrive(v, dt, PL.x + pv.vx * t, PL.z + pv.vz * t, slow ? 9 + d * 0.4 : psp + 9 + d * 0.25, slow && d < 9.5);
        return;
      }
      /* one each side: past the bonnet, then across it */ const side = v.role === 1 ? 1 : -1,
        over = al > pv.S.hl + 1.2 && Math.abs(la) < 5;
      if (over) pathDrive(v, dt, PL.x + fx * (al + 6), PL.z + fz * (al + 6), psp * 0.62, false);
      else pathDrive(v, dt, PL.x + fx * (6 + psp * 0.35) + fz * side * 3.1, PL.z + fz * (6 + psp * 0.35) - fx * side * 3.1, psp + 8, false);
    };
  }
  const countFeet = () => {
    let n = 0;
    for (const p of PEDS) if (p.cop && p.st !== 'down' && p.duty !== 'beat' && p.duty !== 'post' && p.duty !== 'giveup' && !p.gone) n++;
    return n;
  };
  /* put a vehicle that was driven by one of my scripts back into the ordinary traffic, wherever it stands. False if there is no street or it will not run */
  function joinLane(v, fac = 0.85) {
    v.brain = null;
    v.keep = false;
    v.turn = 0;
    const q = nearestEdge(v.x, v.z, 60, e => e.cls < 5);
    if (!q || v.hp < 15) {
      v.ai = 'parked';
      v.left = 0;
      return false;
    }
    const o = edgeAt(q.e, q.s, {}),
      al = Math.sin(v.yaw) * o.dx + Math.cos(v.yaw) * o.dz;
    v.e = q.e;
    v.d = q.e.two && al < 0 ? -1 : 1;
    v.s = v.d > 0 ? q.s : q.e.len - q.s;
    v.k = 0;
    v.nx = nextLane(q.e, v.d);
    v.off = ((v.x - o.x) * o.dz - (v.z - o.z) * o.dx) * v.d;
    v.tOff = laneOff(q.e, 0);
    v.v = Math.max(0, v.v || 0);
    v.fac = fac;
    v.ai = 'lane';
    v.stuck = v.hold_ = v.sT = 0;
    v.cu = -1;
    v.aOff = v.bk = v.tx = v.want = v.pe = undefined;
    return true;
  }
  /* a jeep on ordinary rounds; the siren only when there is something to go to */
  const toPatrol = v => {
    v.siren = 0;
    v.deployed = false;
    v.crew = null;
    v.patrol = 1;
    v.gx = v.nose = 0;
    v.driver = v.driver || v.kh || KHAKI;
    if (!joinLane(v)) v.gone = unseen(v.x, v.z);
  };
  function standDown(say) {
    for (const v of WANTED.units.slice())
      if (!v.gone && VEHS.includes(v)) {
        v.siren = 0;
        if (v.deployed) {
          v.recall = 0;
          v.outT = 0;
          v.keep = true;
          v.brain = waitCrew;
        } else if (v.hp > 0) toPatrol(v);
        else dropJeep(v);
      }
    WANTED.units.length = 0;
    for (const p of PEDS)
      if (p.cop && p.st !== 'down' && p.duty !== 'beat' && p.duty !== 'curious' && p.duty !== 'event' && !p.stay) {
        p.duty = 'giveup';
        p.guT = 0;
        p.wind = p.net_ = p.swp = 0;
        p.rte = null;
      }
    const L = LAW;
    L.search = null;
    L.why = '';
    L.hints.length = 0;
    L.give = L.calm = L.held = L.hold = L.struggle = 0;
    WANTED.arrest = 0;
    if (LAW.clear) LAW.clear(false);
    if (say) {
      UI.toast(say);
      SND.jingle('blip');
    }
  }
  /* the same in one stroke, for a new scene: arrested, knocked out, a mission starting again */
  clearCops = function () {
    for (const v of VEHS)
      if (v.brain === waitCrew || WANTED.units.includes(v)) {
        v.keep = false;
        v.gone = true;
      }
    WANTED.units.length = 0;
    for (const p of PEDS)
      if (p.cop && p.duty !== 'beat') {
        p.gone = true;
        p.keep = false;
      }
    for (const p of LAW.callers.slice()) stopWit(p);
    LAW.callers.length = 0;
    WANTED.stars = 0;
    WANTED.arrest = 0;
    UI.stars(0);
    UI.cool(false);
    const L = LAW;
    L.search = null;
    L.why = '';
    L.hints.length = 0;
    L.give = L.calm = L.held = L.hold = L.struggle = L.bits = 0;
    L.seen = 99;
    PL.net = 0;
    if (L.clear) L.clear(true);
  };
  /* a jeep on its rounds has heard something: it goes there, has a look round and drives on */
  function nosy(v, dt) {
    const d = hyp(v.nx_ - v.x, v.nz_ - v.z);
    v.nose -= dt;
    if (WANTED.stars > 1) {
      v.nose = v.patrol = 0;
      v.brain = null;
      v.role = 0;
      if (!WANTED.units.includes(v)) WANTED.units.push(v);
      return;
    }
    if (v.nose < 0) {
      toPatrol(v);
      return;
    }
    if (d > 15 && v.nose > 6) {
      v.siren = 1;
      followRoute(v, dt, v.nx_, v.nz_, 13);
      if (v.nose < 7) v.nose = 6;
    } else {
      v.siren = 0.6;
      stopJeep(v, dt);
      v.nose = Math.min(v.nose, 6);
    }
  }

  /* ---------- once a step ---------- */
  const lawRoad = (r0, r1, cls = 4) => {
    for (let i = 0; i < 14; i++) {
      const a = rng() * TAU,
        r = lerp(r0, r1, rng()),
        q = nearestEdge(PL.x + Math.sin(a) * r, PL.z + Math.cos(a) * r, 40, e => e.cls < cls && e.len > 20);
      if (!q) continue;
      const o = edgeAt(q.e, q.s, {}),
        d = hyp(o.x - PL.x, o.z - PL.z);
      if (d < r0 * 0.8 || !unseen(o.x, o.z)) continue;
      let ok = true;
      vehiclesNear(o.x, o.z, 9, () => {
        ok = false;
      });
      if (ok) return { x: o.x, z: o.z, yaw: Math.atan2(o.dx, o.dz), e: q.e, s: q.s };
    }
    return null;
  };
  function footSpot(r0, r1) {
    for (let i = 0; i < 16; i++) {
      const a = rng() * TAU,
        r = lerp(r0, r1, rng()),
        x = PL.x + Math.sin(a) * r,
        z = PL.z + Math.cos(a) * r,
        s = sidewalkNear(x, z, 30),
        d = hyp(s[0] - PL.x, s[1] - PL.z);
      if (d < r0 * 0.8 || d > r1 * 1.3 || !unseen(s[0], s[1]) || distSolid(s[0], s[1], 0.4)) continue;
      return s;
    }
    return null;
  }
  const searchTime = s => (11 + 5 * s) / Math.max(0.2, tune.police_forget);
  updatePolice = function (dt) {
    const L = LAW,
      W = WANTED,
      ug = typeof RAIL !== 'undefined' && !!RAIL.ug;
    if (ug !== !!L.ug) {
      L.ug = ug;
      if (ug && L.clear) L.clear(true); /* down the steps: the street is packed away */
    }
    L.t += dt;
    L.light = lerp(0.62, 1, sat(TODCUR.sunI / 2.4)) * (1 - 0.32 * WX.rain);
    L.bits = Math.max(0, L.bits - dt * 0.02);
    if ((L.look -= dt) < 0) {
      L.look = 1.4;
      if (!ug) beatUp();
    }
    for (let i = L.callers.length - 1; i >= 0; i--) {
      const p = L.callers[i];
      if (!p.wit || p.gone || !PEDS.includes(p)) L.callers.splice(i, 1);
    }
    for (let i = L.hot.length - 1; i >= 0; i--) {
      const h = L.hot[i];
      h.t -= dt;
      if (h.t <= 0 || h.v.gone || h.p !== plateOf(h.v)) {
        h.v.hot = 0;
        L.hot.splice(i, 1);
      } else h.v.hot = h.t;
    }
    if (IN.horn && PL.on) {
      L.hornT = (L.hornT || 0) + dt;
      if (L.hornT > 2.6) {
        L.hornT = 1;
        lawNoise(PL.x, PL.z, 20, 'horn');
      }
    } else L.hornT = 0;
    const s = Math.min(6, Math.floor(W.heat));
    if (s !== W.stars) {
      const was = W.stars;
      W.stars = s;
      UI.stars(s, s > was);
      if (!s) standDown();
      else if (!was) {
        /* some other file has raised the heat by hand: they know whom they are looking for */ note();
        L.lx = PL.x;
        L.lz = PL.z;
        L.seen = Math.min(L.seen, 2);
        L.wave = L.calm = 0;
        if (!L.why) {
          L.why = 'Disturbance';
          L.where = placeName(PL.x, PL.z);
        }
      }
    }
    if (L.heavy && !ug) L.heavy(dt, s);
    if (!s) {
      WANTED.heat = Math.max(0, WANTED.heat - dt * 0.02);
      WANTED.arrest = 0;
      L.seen += dt;
      L.give = 0;
      SND.siren(0);
      return;
    }
    L.seen += dt;
    if (underWay()) L.seen = Math.max(L.seen, 4);
    WANTED.units = WANTED.units.filter(v => !v.gone && VEHS.includes(v) && v !== PL.on);
    let near = 1e9;
    for (const v of WANTED.units) if (!v.deployed) near = Math.min(near, hyp(v.x - PL.x, v.z - PL.z));
    /* no pursuit lasts for ever: for every minute and a bit without a new crime the control room calls one level back */ if (
      !L.frozen &&
      !L.give &&
      (L.calm += dt) > 60 + 10 * s
    ) {
      L.calm = 0;
      W.heat = s - 1 + 0.02;
      if (s > 1) UI.toast('The control room calls some of them back');
      else {
        W.heat = 0;
        W.stars = 0;
        UI.stars(0);
        standDown('They have better things to do');
        return;
      }
    }
    /* hands up */ if (L.give) {
      L.give += dt;
      if (PL.on || PL.act || PL.air || AIM.k > 0.5 || (PL.sp > 2.4 && L.give > 0.9)) {
        L.give = 0;
        UI.toast('You have changed your mind');
      } else if (L.give > 24 && !PL.dead) {
        busted();
        return;
      }
    }
    /* out of sight: they know where you were, and the ring they look in gets smaller until they call it off */
    if (L.seen > 3 && !inSea() && !L.give) {
      let S = L.search;
      if (!S) {
        S = L.search = { x: L.lx, z: L.lz, r0: 42 + 20 * s, r: 42 + 20 * s, t: 0, T: searchTime(s), w: 0, on: 0, hit: 0 };
        let n = 0;
        for (const p of PEDS)
          if (p.cop && p.duty === 'chase' && p.st !== 'down') {
            p.duty = 'search';
            p.arr = 9;
            p.gx = undefined;
            p.sn = n++ ? 1 : 0;
          }
      }
      const out = hyp(PL.x - S.x, PL.z - S.z) > S.r;
      /* the clock starts when the first of them is there */ if (!S.on) {
        S.w += dt;
        if (
          ug ||
          S.w > 24 ||
          WANTED.units.some(v => hyp(v.x - S.x, v.z - S.z) < S.r0) ||
          PEDS.some(p => p.cop && p.duty === 'search' && hyp(p.x - S.x, p.z - S.z) < S.r0)
        )
          S.on = 1;
      }
      S.t += dt * (S.on ? (out ? 1.7 : 1) : 0.12);
      S.r = Math.max(10, S.r0 * (1 - (0.82 * S.t) / S.T));
      WANTED.cool = 8;
      if (S.t >= S.T && !L.frozen) {
        WANTED.heat = 0;
        WANTED.stars = 0;
        UI.stars(0);
        standDown('They have given up looking');
        return;
      }
    } else {
      L.search = null;
      WANTED.cool = 0;
    }
    UI.cool(!!L.search);
    SND.siren(sat(1.1 - near / 130) * (L.search ? 0.45 : 1), near < 25);
    for (let i = L.hints.length - 1; i >= 0; i--) if ((L.hints[i].t -= dt) < 0) L.hints.splice(i, 1);
    if (ug) {
      W.arrest = 0;
      return;
    }
    /* he is far outside the ring they search: nobody new turns up beside him by chance */ const lost =
      L.search && hyp(PL.x - L.search.x, PL.z - L.search.z) > L.search.r0 + 45;
    if (lost) ((WANTED.spawnT = Math.max(WANTED.spawnT, 1)), (L.wave = Math.max(L.wave, 1)));
    /* who comes, and who may go home */ WANTED.spawnT -= dt;
    const wj = Math.min(JEEPS[s], 3 + Q.level);
    if (WANTED.units.length > wj && WANTED.spawnT < 0) {
      WANTED.spawnT = 2;
      let b = -1,
        f = null;
      for (const v of WANTED.units)
        if (!v.deployed && v.hp > 0) {
          const d = hyp(v.x - PL.x, v.z - PL.z);
          if (d > b) {
            b = d;
            f = v;
          }
        }
      if (f) {
        WANTED.units.splice(WANTED.units.indexOf(f), 1);
        toPatrol(f);
      }
    }
    if (WANTED.units.length < wj && WANTED.spawnT < 0 && !(L.give && WANTED.units.length)) {
      WANTED.spawnT = s > 3 ? 2.2 : 3.2;
      const pv = VEHS.find(v => v.patrol && (v.ai === 'lane' || v.brain === nosy) && hyp(v.x - PL.x, v.z - PL.z) < 170);
      let v = pv;
      if (v) {
        v.ai = 'chase';
        v.keep = true;
        v.patrol = v.nose = 0;
        v.brain = null;
      } else {
        const q = lawRoad(100, 190);
        if (q) {
          v = newVeh('police', q.x, q.z, q.yaw, { ai: 'chase', keep: true, driver: KHAKI, paint: srgb('#f4f6f8') });
          v.y0 = v.y = groundAt(q.x, q.z, 30);
          VEHS.push(v);
        }
      }
      if (v) {
        v.siren = 1;
        const used = WANTED.units.map(u => u.role);
        v.role = [0, 1, 2, 3].find(r => !used.includes(r)) ?? 0;
        WANTED.units.push(v);
      }
    }
    L.wave -= dt;
    const wf = Math.round(FEET[s] * [0.6, 0.8, 1, 1.2][Q.level]);
    if (wf && L.wave < 0 && countFeet() < Math.max(1, wf) && (!PL.on || Math.abs(PL.on.v) < 12 || s === 1) && !(L.give && countFeet())) {
      L.wave = s === 1 ? 14 : 5;
      let made = false;
      if (s === 1) {
        let b = 90,
          f = null;
        for (const p of PEDS)
          if (p.cop && p.duty === 'beat' && p.st !== 'down') {
            const d = hyp(p.x - PL.x, p.z - PL.z);
            if (d < b) {
              b = d;
              f = p;
            }
          }
        if (f) {
          f.duty = L.seen < 3 ? 'chase' : 'search';
          f.keep = true;
          f.arr = 9;
          made = true;
        }
      }
      if (!made)
        for (let k = 0; k < (s > 2 ? 2 : 1); k++) {
          const q = footSpot(s === 1 ? 32 : 38, s === 1 ? 60 : 75);
          if (q) newOfficer(q[0], q[1], Math.atan2(PL.x - q[0], PL.z - q[1]), L.seen < 4 ? 'chase' : 'search', { arr: 9 });
        }
    }
    for (const v of WANTED.units)
      if (hyp(v.x - PL.x, v.z - PL.z) > 340) {
        v.gone = true;
        v.keep = false;
      }
    for (const p of PEDS)
      if (p.cop && p.keep && hyp(p.x - PL.x, p.z - PL.z) > 150 && unseen(p.x, p.z)) {
        p.gone = true;
        p.keep = false;
      }
    arrestStep(dt, s);
  };
  /* hands on you: a bar fills while you stay put; moving off or shaking free empties it */
  function arrestStep(dt, s) {
    const L = LAW,
      W = WANTED;
    if (L.hold > 0) {
      L.hold -= dt;
      W.arrest += dt * (PL.net > 0 ? 0.62 : 0.5) * (s === 1 ? 0.8 : 1);
      if (!L.held) {
        L.held = 1;
        if (PL.held && typeof letGoOf === 'function') letGoOf(true);
        if (!L.give) UI.hint('They have hold of you.  Tap {jump} to break free');
      }
    } else {
      W.arrest = Math.max(0, W.arrest - dt * 0.9);
      if (L.held && W.arrest <= 0) L.held = 0;
    }
    if (W.arrest > 1.25) {
      W.arrest = 0;
      L.held = 0;
      if (s === 1 && PL.money >= 150 && PROFILE.fines < 900) spotFine();
      else busted();
    }
  }
  /* a first offence on foot is settled there and then */
  function spotFine() {
    const f = Math.min(PL.money, 150);
    PL.money -= f;
    PROFILE.fines = Math.max(0, PROFILE.fines - 400);
    WANTED.heat = 0;
    WANTED.stars = 0;
    UI.stars(0);
    let p = null;
    for (const q of PEDS) if (q.cop && hyp(q.x - PL.x, q.z - PL.z) < 4) p = q;
    standDown();
    if (p && !p.step) {
      p.duty = 'ask';
      p.askT = 1;
      p.asked = 1;
      p.cuK = 'doubt';
      lawSay(p, 'Fine paid. ₹' + f + '. Next time it is the lock-up.', 3);
    }
    UI.toast('Fined on the spot  ·  −₹' + f);
    SND.jingle('fail');
  }
  function shakeFree() {
    const W = WANTED,
      L = LAW;
    if (!(W.arrest > 0.05) && !(PL.net > 0)) return false;
    if (PL.net > 0) {
      PL.net -= 0.4;
      return true;
    }
    W.arrest = Math.max(0, W.arrest - 0.27);
    L.struggle = (L.struggle || 0) + 1;
    L.stT = GAME.t;
    shake(0.12);
    SND.whoosh(0.4);
    if (L.struggle >= 5) {
      L.struggle = 0;
      W.arrest = 0;
      L.held = 0;
      PL.st = Math.max(0, PL.st - 14);
      for (const p of PEDS)
        if (p.cop && p.st !== 'down') {
          const dx = p.x - PL.x,
            dz = p.z - PL.z,
            d = hyp(dx, dz) || 1;
          if (d < 2.3) {
            p.st = 'hit';
            p.at = 0;
            p.stun = 1.1;
            p.vx = (dx / d) * 3.4;
            p.vz = (dz / d) * 3.4;
          }
        }
      SND.punch(0.5);
      shake(0.3);
      UI.toast('You twist free. Run!');
      known('evade', 0.2);
    }
    return true;
  }
  /* before the jump, which uses the same key */ HOOK.key.unshift(c => c === 'Space' && !PL.on && GAME.on && !GAME.paused && shakeFree());
  /* two or three on their beat near you at any time, and now and then a jeep on its rounds */
  function beatUp() {
    if (!GAME.on || tune.crowd <= 0) return;
    let n = 0,
      v = 0;
    for (const p of PEDS) if (p.cop && p.duty === 'beat') n++;
    for (const q of VEHS) if (q.patrol) v++;
    const want = [1, 2, 3, 4][Q.level];
    if (n < want && WANTED.stars < 1) {
      const q = footSpot(48, 100);
      if (q) {
        const p = newOfficer(q[0], q[1], rng() * TAU, 'beat');
        settleBeat(p);
        if (p.cross) {
          p.cross = false;
          p.mode = 'walk';
        }
      }
    }
    if (v < (Q.level > 1 ? 2 : 1) && WANTED.stars < 1 && rng() < 0.25) {
      const q = lawRoad(110, 200, 3);
      if (q) {
        const j = newVeh('police', q.x, q.z, q.yaw, { ai: 'lane', driver: KHAKI, paint: srgb('#f4f6f8') });
        j.y0 = j.y = groundAt(q.x, q.z, 30);
        VEHS.push(j);
        toPatrol(j);
      }
    }
  }
  /* taken to the nearest police post. Who gives himself up pays half */
  busted = function () {
    if (GAME.fade || PL.dead) return;
    const P = PROFILE,
      quiet = LAW.give > 0;
    PL.dead = true;
    P.arrests++;
    P.face = 1;
    note();
    const owed = Math.round((250 + Math.round(P.fines * 0.5)) * (quiet ? 0.5 : 1)),
      fee = Math.min(PL.money, owed);
    P.fines = quiet ? 0 : Math.max(0, P.fines - fee);
    GAME.onFail && GAME.onFail('arrested');
    PL.on && (PL.on.vx = PL.on.vz = 0);
    const near = stationNear();
    fadeTo(
      () => {
        PL.money -= fee;
        const [x, z, y] = near.gate || sidewalkNear(near.x, near.z);
        placePlayer(x, z, y);
        PL.hp = Math.max(PL.hp, 60);
        PL.weapon = 'fist';
        WANTED.heat = 0;
        clearCops();
        saveGame();
      },
      quiet ? 'शहाणा!' : 'पकडलं!',
      near.n +
        '  ·  −₹' +
        fee +
        (quiet ? '  ·  you came by yourself: half the fine, a clean sheet' : P.arrests > 1 ? '  ·  arrested ' + P.arrests + ' times' : ''),
    );
  };
  const STATIONS = [
      { n: 'Colaba chowky', dev: 'कुलाबा चौकी', x: 700, z: 1330 },
      { n: 'Azad Maidan chowky', dev: 'आझाद मैदान चौकी', x: 760, z: -330 },
      { n: 'Marine Drive chowky', dev: 'मरीन ड्राइव्ह चौकी', x: -84, z: -640 },
    ],
    stationNear = () => STATIONS.reduce((a, b) => (hyp(b.x - PL.x, b.z - PL.z) < hyp(a.x - PL.x, a.z - PL.z) ? b : a));

  /* ---------- what the old code was about when it called addHeat ---------- */
  {
    let fightT = 0;
    const hp = hitPed;
    hitPed = function (p, d, nx, nz, kb, by) {
      const pre = p.st;
      during(p.cop ? 'officer' : 'assault', () => hp(p, d, nx, nz, kb, by));
      if (p.cop && by === 'player' && (p.duty === 'beat' || p.duty === 'giveup')) {
        p.duty = 'chase';
        p.keep = true;
      }
      if (p.step && p.st !== 'idle') p.step = null;
      if (pre !== 'down' && p.st === 'down' && p.wit) stopWit(p, 'run');
      if ((p.foe || p.friend) && GAME.t > fightT && !GAME.war && !GAME.active) {
        fightT = GAME.t + 3;
        lawNoise(p.x, p.z, 30, 'fight');
      }
    };
    /* a vehicle that is not yours: by force if somebody sat in it, quietly if not. Getting back into the same one is no second crime */
    const ev = enterVehicle;
    enterVehicle = function (v) {
      const own = v.legal || v.took || v.ai === 'mine' || v.owned || v.mine || v === GAME.taxi,
        cop = v.type === 'police',
        torn = v.pulled > GAME.t - 15,
        had = !!v.driver,
        was = v.ai;
      v.legal = 0;
      v.pulled = 0;
      if (own) {
        const m = LAW.mute;
        LAW.mute = 1;
        try {
          ev(v);
        } finally {
          LAW.mute = m;
        }
        return;
      }
      v.took = 1;
      during(cop ? 'jeep' : 'pull', () => ev(v));
      if (PL.on === v && !had && was !== 'player') {
        if (cop) lawCrime('jeep', 0.6, v.x, v.z, { v });
        else if (torn) lawCrime('pull', 0.45, v.x, v.z, { v });
        else quietCrime('theft', 0.3, v);
      }
    };
    /* with the MOVES file he is pulled out first and the seat is empty when you sit down */ if (typeof haulOut === 'function') {
      const ho = haulOut;
      haulOut = function (v, s, q) {
        v.pulled = GAME.t;
        return ho(v, s, q);
      };
    }
    const bc = bzCaught;
    bzCaught = function (s, k) {
      during('grab', () => bc(s, k));
    };
    /* walking off with goods, or the drawer (18qb) */ if (typeof dueEnd === 'function') {
      const de = dueEnd;
      dueEnd = function (...q) {
        return during('grab', () => de(...q));
      };
    }
    if (typeof standEnd === 'function') {
      const se = standEnd;
      standEnd = function (...q) {
        return during('grab', () => se(...q));
      };
    }
    if (typeof playerBodies === 'function') {
      const pb = playerBodies;
      playerBodies = function (dt) {
        during('shove', () => pb(dt));
      };
    }
    const pd = playerDrive;
    playerDrive = function (dt) {
      during('drive', () => pd(dt));
    };
    const bp = bumpProp;
    bumpProp = function (o, v) {
      during('barricade', () => bp(o, v));
    };
    const sv = smashVehicle;
    smashVehicle = function (a) {
      return during('damage', () => sv(a));
    };
    /* a vehicle that burns out is his doing only when he has gone at it with something in his hand. A crash is bad luck enough */ const sk =
      struck;
    struck = function (v, ...a) {
      if (LAW.now === 'damage') v.harmT = GAME.t;
      return sk(v, ...a);
    };
    const bu = blowUp;
    blowUp = function (v) {
      if (GAME.t - (v.harmT ?? -99) < 30) during('fire', () => bu(v));
      else {
        const m = LAW.mute;
        LAW.mute = 1;
        try {
          bu(v);
        } finally {
          LAW.mute = m;
        }
      }
      lawNoise(v.x, v.z, 120, 'crash');
    };
    const fi = flyItem;
    flyItem = function (t, dt) {
      during('damage', () => fi(t, dt));
    };
    /* hands in the air */ const pf = playerFoot;
    playerFoot = function (dt) {
      pf(dt);
      const p = PL.person;
      if (LAW.give && !PL.act && PL.sp < 0.6 && !PL.air && p.st !== 'down' && p.st !== 'hit') p.st = 'handsup';
    };
    const oc = GAME.onCrash;
    GAME.onCrash = i => {
      oc && oc(i);
      lawNoise(PL.x, PL.z, 16 + i * 2.6, 'crash');
    };
    const sh = SND.shout;
    SND.shout = p => {
      sh(p);
      if (p && !p.cop && hyp(p.x - PL.x, p.z - PL.z) < 30) lawNoise(p.x, p.z, 15, 'scream');
    };
  }
  /* only an officer who is looking minds this one */
  function quietCrime(kind, x, v) {
    for (const p of PEDS)
      if (p.cop && p.st !== 'down' && lawSees(p.x, p.y + 1.6, p.z, p.yaw, 30, 1.2) > 0) {
        alertCop(p, kind, x, PL.x, PL.z, { v });
        return;
      }
    if (rng() < 0.22) witnesses(kind, x, PL.x, PL.z, { lv: 1 }, { v, r: 15 });
  }

  /* ---------- on the screen: six stars, the reason, the shrinking ring and what the officers can see ---------- */
  UI.stars = function (n, fl) {
    const e = this.el.stars;
    if (!e) return;
    e.innerHTML = [1, 2, 3, 4, 5, 6]
      .map(
        i =>
          `<i class="${i <= n ? 'on' : ''}"><svg viewBox="0 0 20 20" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M10 1l2.8 5.9 6.2.8-4.6 4.4 1.2 6.4L10 15.3l-5.6 3.2 1.2-6.4L1 7.7l6.2-.8z"/></svg></i>`,
      )
      .join('');
    e.classList.toggle('any', n > 0);
    if (fl) {
      e.classList.remove('pop');
      void e.offsetWidth;
      e.classList.add('pop');
    }
  };
  function lawLine() {
    const e = LAW.line,
      S = LAW.search;
    if (!e) return;
    const on = WANTED.stars > 0,
      t = !on
        ? ''
        : `<b>Wanted:</b> ${esc(LAW.why.toLowerCase())}, ${esc(LAW.where)}<i>${LAW.held ? 'Shake them off' : S ? 'Out of sight  ·  they give up in ' + Math.max(1, Math.ceil(S.T - S.t)) + ' s' : WANTED.stars > 5 ? 'Nakabandi: every junction is closed' : 'They can see you'}</i>`;
    if (t !== LAW.lt) {
      LAW.lt = t;
      if (on) e.innerHTML = t;
      e.classList.toggle('on', on);
    }
  }
  {
    const bl = UI.blips;
    UI.blips = function (fn) {
      bl.call(this, fn);
      for (const p of PEDS)
        if (p.cop && p.st !== 'down' && p.duty !== 'beat' && p.duty !== 'giveup')
          fn(
            p.x,
            p.z,
            'dot',
            p.duty === 'curious' || p.duty === 'ask' ? '#ffc233' : p.duty === 'chase' || p.duty === 'alert' ? '#ff5a3c' : '#4a86ff',
          );
      if (LAW.callers.length)
        for (const p of LAW.callers) if (p.wit && p.wit.on) fn(p.x, p.z, 'dot', (GU.uTime.value * 3) % 1 < 0.5 ? '#7fd3ff' : '#fff');
    };
    /* x,z on the disc: same turn, scale and shift as drawMini */ const dm = UI.drawMini;
    UI.drawMini = function () {
      dm.call(this);
      if (!WANTED.stars && !PEDS.some(p => p.cop && (p.duty === 'curious' || p.duty === 'ask' || p.duty === 'alert'))) return;
      const c = this.el.mini,
        S = c.clientWidth || 196,
        R = S / 2 - 9,
        g = this.mc,
        z = this.zm,
        co = Math.cos(CAM.yaw + PI),
        si = Math.sin(CAM.yaw + PI),
        oy = PL.on ? R * 0.28 : 0,
        at = (x, y) => {
          const dx = (x - PL.x) * z,
            dz = (y - PL.z) * z;
          return [S / 2 + dx * co - dz * si, S / 2 + dx * si + dz * co + oy];
        };
      g.save();
      g.beginPath();
      g.arc(S / 2, S / 2, R, 0, TAU);
      g.clip();
      for (const p of PEDS)
        if (p.cop && p.st !== 'down' && p.duty !== 'giveup' && hyp(p.x - PL.x, p.z - PL.z) < 90)
          cone(g, at(p.x, p.z), p.yaw + (p.swp || 0), 30 * LAW.light * z, 1.0, p.see > 0);
      for (const v of WANTED.units) if (!v.deployed && LAW.search) cone(g, at(v.x, v.z), v.yaw, 46 * LAW.light * z, 0.8, false);
      const q = LAW.search;
      if (q) {
        const [x, y] = at(q.x, q.z),
          w = 0.5 + 0.5 * Math.sin(GU.uTime.value * 5);
        g.beginPath();
        g.arc(x, y, q.r * z, 0, TAU);
        g.fillStyle = `rgba(74,134,255,${0.1 + 0.07 * w})`;
        g.fill();
        g.strokeStyle = `rgba(150,190,255,${0.6 + 0.3 * w})`;
        g.lineWidth = 2;
        g.setLineDash([6, 4]);
        g.stroke();
        g.setLineDash([]);
      }
      for (const h of LAW.hints) {
        const [x, y] = at(h.x, h.z),
          a = h.a - CAM.yaw - PI;
        g.save();
        g.translate(x, y);
        g.rotate(-h.a + CAM.yaw);
        g.globalAlpha = Math.min(1, h.t / 2);
        g.fillStyle = '#ffc233';
        g.beginPath();
        g.moveTo(0, -20);
        g.lineTo(6, -9);
        g.lineTo(-6, -9);
        g.closePath();
        g.fill();
        g.restore();
      }
      g.restore();
    };
    const cone = (g, [x, y], yaw, r, a, hot) => {
      const t = -(yaw - CAM.yaw) - PI / 2;
      g.beginPath();
      g.moveTo(x, y);
      g.arc(x, y, r, t - a, t + a);
      g.closePath();
      g.fillStyle = hot ? 'rgba(255,90,60,.34)' : 'rgba(120,170,255,.24)';
      g.fill();
    };
    const dp = UI.drawMap;
    UI.drawMap = function () {
      dp.call(this);
      const c = this.el.mapc,
        q = LAW.search;
      if (!q) return;
      const g = c.getContext('2d'),
        v = this.mapv,
        k = v.k;
      g.beginPath();
      g.arc(c.clientWidth / 2 + (q.x - v.x) * k, c.clientHeight / 2 + (q.z - v.z) * k, q.r * k, 0, TAU);
      g.fillStyle = 'rgba(74,134,255,.18)';
      g.fill();
      g.strokeStyle = 'rgba(150,190,255,.9)';
      g.lineWidth = 2;
      g.stroke();
    };
  }
  HOOK.draw.push(() => {
    drawSigns();
    lawLine();
  });

  /* ---------- things you can do about it ---------- */
  HOOK.act.push(() => {
    if (PL.dead) return null;
    const s = WANTED.stars;
    if (!PL.on)
      for (const p of LAW.callers) {
        const d = hyp(p.x - PL.x, p.z - PL.z);
        if (p.wit && d < 2.8) {
          const c = 100 + 100 * (CRIMES[p.wit.kind] || CRIMES.trouble).lv;
          return {
            txt: 'Settle it here  ·  ₹' + c,
            fn: () => {
              if (PL.money < c) {
                UI.toast('Not enough money');
                return;
              }
              PL.money -= c;
              SND.jingle('money');
              UI.say(
                'Passer-by',
                pickR(['I saw nothing, boss.', 'Wrong number. Sorry, wrong number.', 'All right. But drive slowly.']),
                2.4,
              );
              stopWit(p);
            },
          };
        }
      }
    if (s > 0 && !LAW.give && LAW.seen < 3 && (!PL.on || Math.abs(PL.on.v) < 1.5)) {
      let b = 16,
        f = null;
      for (const p of PEDS)
        if (p.cop && p.duty === 'chase' && p.st !== 'down') {
          const d = hyp(p.x - PL.x, p.z - PL.z);
          if (d < b) {
            b = d;
            f = p;
          }
        }
      if (f && s === 1 && b < 5 && PL.money >= 150 && PROFILE.fines < 900) return { txt: '“Sorry, saheb”  ·  pay ₹150', fn: spotFine };
      if (f || WANTED.units.some(v => hyp(v.x - PL.x, v.z - PL.z) < 18)) return { txt: 'Give yourself up', fn: giveUp };
    }
    if (!PL.on)
      for (const p of PEDS)
        if (p.cop && p.duty === 'ask' && p.askT > 0.5 && p.askT < 4.6 && WANTED.stars < 1 && hyp(p.x - PL.x, p.z - PL.z) < 4)
          return {
            txt: p.cuK === 'weapon' ? 'Put it away: “Only a toy, saheb”' : '“All fine, saheb”',
            fn: () => {
              if (WPN.cur) takeArm('fist', true);
              p.askT = 5;
              UI.say('Arjun', p.cuK === 'weapon' ? 'Only a toy, saheb.' : 'All fine, saheb.', 1.8);
              PL.person.at = 0;
            },
          };
    return null;
  });
  /* hands up: they stop chasing, walk over and take you along. Half the fine, and the sheet is wiped */
  function giveUp() {
    if (!(WANTED.stars > 0) || PL.dead || GAME.fade) return false;
    if (PL.on) {
      if (Math.abs(PL.on.v) > 3) {
        UI.toast('Stop first');
        return false;
      }
      exitVehicle(true);
    }
    if (WPN.cur) takeArm('fist', true);
    PL.weapon = 'fist';
    UI.weapon();
    PL.net = 0;
    LAW.give = 0.01;
    LAW.search = null;
    LAW.lx = PL.x;
    LAW.lz = PL.z;
    LAW.seen = 0;
    for (const p of PEDS)
      if (p.cop && (p.duty === 'search' || p.duty === 'chase')) {
        p.duty = 'chase';
        p.net_ = 0;
        p.rte = null;
      }
    UI.toast('Hands up. Stand still and let them come');
    return true;
  }
  function closeFile() {
    const P = PROFILE;
    P.fines = 0;
    P.crimes = {};
    P.corners = {};
    P.wear = P.veh = P.last = null;
    P.face *= 0.4;
  }
  /* over the counter of a police post: what is owed, the hunt called off and the file closed */
  function payFines(quiet) {
    const P = PROFILE,
      f = P.fines;
    if (f <= 0 && !total()) {
      UI.toast('Nothing owed');
      return false;
    }
    if (PL.money < f) {
      UI.toast('You owe ₹' + f + '. Come back with the money');
      return false;
    }
    PL.money -= f;
    closeFile();
    for (const h of LAW.hot) h.v.hot = 0;
    LAW.hot.length = 0;
    WANTED.heat = 0;
    if (WANTED.stars) {
      WANTED.stars = 0;
      UI.stars(0);
      standDown();
    }
    SND.jingle('money');
    if (!quiet) UI.banner('सुटलास!', 'Fines paid  ·  −₹' + f + '  ·  the file is closed');
    saveGame();
    return true;
  }
  /* a number plate the police look out for. It is forgotten with time, and at once with new paint and a new plate */
  function hotPlate(v, s = 240) {
    const H = LAW.hot,
      i = H.findIndex(h => h.v === v);
    if (!v || !(s > 0)) {
      if (i >= 0) H.splice(i, 1);
      if (v) v.hot = 0;
      return 0;
    }
    if (i >= 0) {
      H[i].t = Math.max(H[i].t, s);
      H[i].p = plateOf(v);
    } else H.push({ v, p: plateOf(v), t: s });
    if (H.length > 8) H.shift().v.hot = 0;
    return (v.hot = s);
  }
  const isHot = v => {
    const h = v && LAW.hot.find(h => h.v === v);
    return h && h.p === plateOf(v) ? h.t : 0;
  };
  /* what they know no longer fits: 'paint' (vehicle), 'clothes' or 'all'. Out of their sight and below five stars the hunt ends with it */
  function policeForget(kind = 'paint') {
    const P = PROFILE,
      away = LAW.seen > 3;
    if (kind === 'all') closeFile();
    else if (kind === 'clothes') P.wear = null;
    else {
      P.veh = null;
      if (PL.on) hotPlate(PL.on, 0);
    }
    if (away && !LAW.frozen && WANTED.stars > 0 && WANTED.stars < 5 && (kind === 'all' || (kind === 'paint') === !!PL.on)) {
      WANTED.heat = 0;
      WANTED.stars = 0;
      UI.stars(0);
      standDown(kind === 'clothes' ? 'Nobody is looking for this shirt' : 'Nobody is looking for this one');
    }
    return away;
  }
  /* new paint and a new plate. True if nobody saw it done */
  function repaintVehicle(v = PL.on, rgb) {
    if (!v) return false;
    const c = rgb || srgb(pickR(PAINTS[v.type].length > 1 ? PAINTS[v.type] : ['#ffffff', '#cfe3ff', '#ffe9c4', '#d8ffd6']));
    hotPlate(v, 0);
    v.paint = c;
    v.id = v.id + 1 + Math.floor(rng() * 29);
    if (typeof mendVehicle === 'function') mendVehicle(v);
    v.hp = 100;
    if (LAW.mendTyres) LAW.mendTyres(v);
    return policeForget('paint');
  }
  /* for missions: setWanted(3, 'Theft of the title deed'); setWanted(0); freezeWanted(true) holds the level where it is */
  function setWanted(n, why) {
    if (!(n > 0)) {
      WANTED.heat = 0;
      if (WANTED.stars) {
        WANTED.stars = 0;
        UI.stars(0);
        standDown();
      }
      return;
    }
    const s = Math.min(6, Math.floor(n));
    WANTED.heat = s + 0.1;
    if (s !== WANTED.stars) {
      if (!WANTED.stars) LAW.wave = 0;
      UI.stars(s, s > WANTED.stars);
      WANTED.stars = s;
      PROFILE.top = Math.max(PROFILE.top || 0, s);
    }
    LAW.why = why || LAW.why || 'Disturbance';
    LAW.where = placeName(PL.x, PL.z);
    LAW.lx = PL.x;
    LAW.lz = PL.z;
    LAW.seen = 0;
    LAW.search = null;
    LAW.calm = LAW.give = 0;
    note();
  }
  function freezeWanted(b) {
    LAW.frozen = !!b;
  }
  /* the texts of 19g to 19l that the language tables (19p_words2) do not know yet: English|हिन्दी|मराठी */
  HOOK.load.push(async () => {
    if (typeof WORDS_ === 'undefined') return;
    for (const l of [
      'Setting a vehicle on fire|गाड़ी में आग लगाना|गाडी पेटवणं',
      'Not in here, among all these people|यहाँ नहीं, इतने लोगों के बीच|इथे नको, एवढ्या लोकांमध्ये',
      'Silence zone: hospital. Not here|शांत क्षेत्र: अस्पताल। यहाँ नहीं|शांतता क्षेत्र: रुग्णालय. इथे नको',
      'Silence zone: school. Not here|शांत क्षेत्र: स्कूल। यहाँ नहीं|शांतता क्षेत्र: शाळा. इथे नको',
      'Silence zone: place of worship. Not here|शांत क्षेत्र: प्रार्थना स्थल। यहाँ नहीं|शांतता क्षेत्र: प्रार्थनास्थळ. इथे नको',
      'Silence zone: railway station. Not here|शांत क्षेत्र: रेलवे स्टेशन। यहाँ नहीं|शांतता क्षेत्र: रेल्वे स्थानक. इथे नको',
    ]) {
      const [e, h, m] = l.split('|');
      if (!WORDS_[e]) WORDS_[e] = [h, m];
    }
  });
  /* another game is loaded in the running page (19n) */ (HOOK.reset = HOOK.reset || []).push(() => {
    clearCops();
    const L = LAW;
    L.hot.length = L.bits = L.mute = 0;
    L.frozen = L.ug = false;
    L.now = null;
    L.look = 2;
    L.seen = 99;
  });
  HOOK.save.law = {
    get: () => ({
      f: PROFILE.face,
      c: PROFILE.crimes,
      o: PROFILE.fines,
      a: PROFILE.arrests,
      k: PROFILE.corners,
      l: PROFILE.last,
      t: PROFILE.top,
      w: PROFILE.wear,
      v: PROFILE.veh,
    }),
    set: s => {
      if (s)
        Object.assign(PROFILE, {
          face: s.f || 0,
          crimes: s.c || {},
          fines: s.o || 0,
          arrests: s.a || 0,
          corners: s.k || {},
          last: s.l,
          top: s.t || 0,
          wear: s.w,
          veh: s.v,
        });
    },
  };
  Object.assign(LAW, {
    newOfficer,
    known,
    spotted,
    witnesses,
    stopWit,
    likeness,
    aheadOf,
    footTo,
    unseen,
    lawRoad,
    footSpot,
    officersOut,
    seatLook,
    dropJeep,
    standDown,
    stopJeep,
    countFeet,
    shirtName,
    total,
    during,
    alertCop,
    curious,
    settleBeat,
    plateOf,
    placeName,
    lawSay,
    pickR,
    wearNow,
    vehNow,
    STATIONS,
    shakeFree,
    joinLane,
    toPatrol,
    waitCrew,
    unseen,
  });
  return {
    LAW,
    PROFILE,
    CRIMES,
    setWanted,
    freezeWanted,
    lawNoise,
    lawSees,
    lawCrime,
    crimeSeen,
    hotPlate,
    isHot,
    policeForget,
    giveUp,
    payFines,
    repaintVehicle,
  };
})();
