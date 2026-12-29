/* ============================================================
   18o  WORK ON THE SIDE: seven kinds of job, as often as you like, each a little harder and better paid than the last time.
        A job is a small script. It pays once, at the end; walking away, a wreck or a night in hospital simply ends it
   ============================================================ */
const SIDE = {
    on: null,
    co: null,
    wait: null,
    lv: 0,
    left: null,
    par: 0,
    mk: null,
    junk: [],
    must: null,
    lose: 0,
    x: null,
    z: 0,
    obj: null,
    tick: null,
    race: null,
    tow: null,
    t: 0,
  },
  GIGS = [];
const sideN = k => CAREER.jobs[k] || 0,
  wage = p => Math.max(5, Math.round((p * (1 + 0.1 * SIDE.lv) * (rankI() >= 4 ? 1.15 : 1) * tune.fare_pay) / 5) * 5),
  away = (x, z) => hyp(PL.x - x, PL.z - z);
function sideStart(J) {
  if (SIDE.on || GAME.active || GAME.war || GAME.raid || RACE.on || PL.dead || GAME.fade) return false;
  if (FARE.st) cancelFare('');
  const S = SIDE;
  Object.assign(S, {
    on: J,
    lv: Math.min(9, sideN(J.k)),
    wait: null,
    left: null,
    mk: null,
    must: null,
    lose: 0,
    x: PL.x,
    z: PL.z,
    obj: null,
    tick: null,
    race: null,
    tow: null,
    t: 0,
    pay: 0,
    junk: [],
  });
  GAME.active = { title: J.n, side: 1 };
  UI.banner(J.n, J.dev + (S.lv ? '  ·  level ' + (S.lv + 1) : ''));
  SND.jingle('start');
  if (!LIFE.seen.stop) {
    LIFE.seen.stop = 1;
    setTimeout(() => SIDE.on && UI.toast('To stop a job: phone, Work, first line'), 6000);
  }
  S.co = J.run(S.lv);
  sideNext();
  return true;
}
function sideNext() {
  const S = SIDE;
  let r;
  try {
    r = S.co.next();
  } catch (e) {
    console.error('job ' + (S.on && S.on.k) + ': ' + ((e && e.stack) || e));
    sideEnd(false, 'Something went wrong. Nothing lost.');
    return;
  }
  if (!S.on) return;
  if (r.done) {
    const v = r.value || {};
    if (v.fail) sideEnd(false, v.fail);
    else sideEnd(true, v.say, v.pay, v.note);
  } else S.wait = r.value;
}
/* the one place where a job stops. ok: it was done; pay: what for */
function sideEnd(ok, txt, pay, note) {
  const S = SIDE,
    J = S.on;
  if (!J) return;
  S.on = null;
  S.co = S.wait = S.tick = S.obj = S.race = null;
  GAME.active = null;
  towOff();
  for (const f of S.junk.splice(0)) f();
  if (S.mk) {
    unmark(S.mk);
    S.mk = null;
  }
  S.must = null;
  UI.obj('');
  if (UI.routeFor && UI.routeFor.icon === 'J') UI.setRoute(null);
  if (ok) {
    pay = Math.round(pay || 0);
    CAREER.jobs[J.k] = sideN(J.k) + 1;
    earn(J.n, pay);
    UI.banner('शाब्बास!', J.n + '  ·  +₹' + pay + (note ? '  ·  ' + note : ''));
    if (txt) UI.toast(txt);
    SND.jingle('win');
    respect(J.r || 2);
  } else if (txt) {
    UI.banner('राहू दे', txt);
    SND.jingle('fail');
  }
  saveSoon();
}
HOOK.sim.push(dt => {
  const S = SIDE;
  if (!S.on) return;
  S.t += dt;
  if (S.x !== null && away(S.x, S.z) > 170) {
    sideEnd(false, 'You left the job behind');
    return;
  }
  S.x = PL.x;
  S.z = PL.z;
  if (S.must) {
    const v = S.must;
    if (v.wrecked || v.blown || v.dead || !VEHS.includes(v)) {
      sideEnd(false, 'The ' + plain(v.S.name).toLowerCase() + ' is finished, and so is the job');
      return;
    }
    if (PL.on !== v) {
      if ((S.lose += dt) > 30) {
        sideEnd(false, 'You left the ' + plain(v.S.name).toLowerCase());
        return;
      }
    } else S.lose = 0;
  }
  if (S.left !== null && (S.left -= dt) <= 0) {
    sideEnd(false, S.late || 'Too late this time');
    return;
  }
  if (S.tick) S.tick(dt);
  if (!S.on) return;
  if ((S.ot = (S.ot || 0) - dt) < 0) {
    S.ot = 0.2;
    const m = S.mk,
      o = S.obj && S.obj();
    if (o || m)
      UI.obj(
        (o || m.label) +
          (m ? '  ·  ' + Math.round(away(m.x, m.z)) + ' m' : '') +
          (S.left !== null ? '  ·  ' + fmtT(S.left) : '') +
          (S.must && S.lose > 3 ? '  ·  get back in, ' + Math.ceil(30 - S.lose) + 's' : ''),
      );
  }
  if (S.wait && !S.wait(dt)) return;
  sideNext();
});
{
  const f = GAME.onFail;
  GAME.onFail = w => {
    if (SIDE.on) sideEnd(false, w ? 'You were ' + w : '');
    f && f(w);
  };
}
/* ---------- things every job needs ---------- */
function sideMark(x, z, o) {
  const S = SIDE;
  if (S.mk) unmark(S.mk);
  S.mk = marker(x, z, Object.assign({ icon: 'J', col: [0.15, 1.0, 1.15], r: 3 }, o));
  UI.setRoute(S.mk);
  return S.mk;
}
const sideClear = () => {
  if (SIDE.mk) {
    unmark(SIDE.mk);
    SIDE.mk = null;
  }
};
const secs = s => {
  let t = s;
  return dt => (t -= dt) <= 0;
};
function* tellMe(who, txt, s) {
  UI.say(who, txt, s);
  yield secs(s || Math.max(2.2, txt.length * 0.052));
}
/* go there; o.slow: come to a stop, o.foot: get out first, o.follow: the place moves */
function* arrive(x, z, label, o = {}) {
  const m = sideMark(x, z, { label, r: o.r || 3 });
  yield () => {
    if (o.follow) {
      m.x = o.follow.x;
      m.z = o.follow.z;
    }
    const d = away(m.x, m.z);
    return d < (o.r || 3) + (PL.on ? 3.2 : 0.7) && (!PL.on || !o.slow || Math.abs(PL.on.v) < o.slow) && (!o.foot || !PL.on);
  };
  sideClear();
}
/* people and vehicles that belong to the job, and leave with it */
function extra(x, z, yaw, o = {}) {
  const p = newPerson(RNG(rng() * 1e9), 0, x, Math.max(0, groundAt(x, z, 0.6)), z, yaw);
  if (o.role && typeof ROLE !== 'undefined' && ROLE[o.role]) {
    p.o = ROLE[o.role](RNG(rng() * 1e9));
    p.o.ty0 = p.o.ty;
  } else if (o.ty && HUM.by[o.ty]) {
    p.o.ty = p.o.ty0 = o.ty;
    p.o.k = HUM.by[o.ty].s || 'm';
  }
  if (o.shirt) p.o.shirt = srgb(o.shirt);
  if (!o.role) {
    p.o.umb = p.o.bag = p.o.prop = p.o.hold = p.o.hs = null;
    p.o.phone = 0;
  }
  p.st = o.st || 'idle';
  p.hold = p.keep = true;
  p.mode = 'keep';
  p.hp = 40;
  p.job = 1;
  PEDS.push(p);
  if (!o.stay)
    SIDE.junk.push(() => {
      if (!p.gone) sendAway(p);
    });
  return p;
}
const sendAway = p => {
  p.keep = false;
  p.hold = false;
  if (p.st === 'down') return;
  if (away(p.x, p.z) > 60) p.gone = true;
  else {
    p.brain = null;
    strollOff(p);
  }
};
function jobCar(k, type, s, o) {
  let v = VEHS.find(q => q.job === k && !q.gone && !q.wrecked && !q.dead);
  if (v && (v === PL.on || away(v.x, v.z) < 90)) {
    v.keep = true;
    return v;
  }
  if (v) {
    v.gone = true;
    v.keep = false;
  }
  vehiclesNear(s.x, s.z, 4.5, q => {
    if (q !== PL.on && !q.keep) q.gone = true;
  });
  v = newVeh(type, s.x, s.z, s.yaw, Object.assign({ ai: 'mine', keep: true, job: k, lights: 0.5, sign: 0 }, o));
  v.y0 = v.y = groundAt(s.x, s.z, 30);
  VEHS.push(v);
  return v;
}
const jobCarOff = v =>
  SIDE.junk.push(() => {
    v.keep = false;
    v.siren = 0;
    if (v !== PL.on) {
      v.ai = 'parked';
      v.left = 0;
    }
  });
function* mountUp(v, label) {
  if (PL.on !== v) {
    const m = sideMark(v.x, v.z, { label, r: 2 });
    yield () => {
      m.x = v.x;
      m.z = v.z;
      if (v.wrecked || v.gone) sideEnd(false, 'The vehicle is gone');
      return PL.on === v;
    };
    sideClear();
  }
  SIDE.must = v;
}
/* n places to stop at, each a walk or a short ride from the last */
function dropSpots(n, r0, r1, x = PL.x, z = PL.z) {
  const out = [];
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 40; k++) {
      const a = rng() * TAU,
        r = lerp(r0, r1, rng()),
        q = sidewalkNear(x + Math.sin(a) * r, z + Math.cos(a) * r, 130),
        d = hyp(q[0] - x, q[1] - z);
      if (
        d < r0 * 0.6 ||
        d > r1 * 1.35 ||
        !LAND(q[0], q[1]) ||
        distSolid(q[0], q[1], 0.4) ||
        out.some(o => hyp(o[0] - q[0], o[1] - q[1]) < 80)
      )
        continue;
      const R = findRoute(x, z, q[0], q[1]);
      if (!R || R.len > r1 * 3.2) continue;
      q.len = R.len;
      out.push(q);
      [x, z] = q;
      break;
    }
  return out;
}
const hitsOf = v => {
  v.jh = v.jh || 0;
  return v.jh;
};
{
  const f = GAME.onCrash;
  GAME.onCrash = i => {
    f && f(i);
    if (SIDE.on && PL.on && i > 2.5) PL.on.jh = (PL.on.jh || 0) + Math.min(3, i / 4);
  };
}
/* ---------- carrying things from door to door: tiffins on foot or any wheels, hot parcels on the scooter ---------- */
function* courier(o) {
  const n = o.n,
    L = dropSpots(n, o.r[0], o.r[1]);
  if (L.length < 2) return { fail: 'No orders just now. Come back in a minute.' };
  let good = 0,
    sum = 0;
  SIDE.left = 0;
  for (let i = 0; i < L.length; i++) {
    const q = L[i],
      par = q.len / (o.veh || PL.on ? o.pace : 4.4) + o.slack;
    SIDE.left = Math.max(0, SIDE.left) * 0.35 + par;
    let t0 = SIDE.left,
      p = null;
    const r = roadSpot(q[0], q[1], 40, 5);
    SIDE.obj = () =>
      o.what +
      ' ' +
      (i + 1) +
      ' of ' +
      L.length +
      (o.heat ? '  ·  ' + (SIDE.left / t0 > 0.55 ? 'piping hot' : SIDE.left / t0 > 0.25 ? 'warm' : 'cold soon') : '');
    const m = sideMark(q[0], q[1], { label: o.what, r: 2.6 });
    yield () => {
      const d = away(q[0], q[1]);
      if (!p && d < 85) {
        p = extra(q[0], q[1], Math.atan2(r.x - q[0], r.z - q[1]), { st: 'wave' });
      }
      if (p && d < 14) p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
      return d < (PL.on ? 6.2 : 2.6) && (!PL.on || Math.abs(PL.on.v) < 2.2);
    };
    sideClear();
    const k = SIDE.left / t0,
      tip = Math.round(o.tip * clamp(k * 1.5, 0, 1));
    good += k > 0.25 ? 1 : 0;
    sum += o.each + tip;
    if (p) p.st = 'talk';
    SND.thud(0.12);
    SND.jingle('blip');
    UI.say(o.whom[Math.floor(rng() * o.whom.length)], (k > 0.5 ? o.fast : k > 0.2 ? o.okay : o.slow)[Math.floor(rng() * 3)], 2.6);
    UI.toast('₹' + (o.each + tip) + (tip ? ', tip and all' : ''));
    yield secs(1.1);
    if (p) {
      SIDE.junk.push(() => 0);
      setTimeout(() => sendAway(p), 2500);
    }
  }
  return {
    pay: wage(sum + (good === L.length ? o.bonus : 0)),
    note: good === L.length ? 'every one on time' : good + ' of ' + L.length + ' on time',
  };
}
GIGS.push({
  k: 'dabba',
  ic: 'dabba',
  n: 'Tiffin round',
  dev: 'डबा',
  x: 258,
  z: 175,
  r: 2,
  d: 'Lunch from home, carried to offices. Any wheels, or none.',
  giver: { role: 'dabbawala', ty: 'uncle', shirt: '#efece2', n: 'Pandurang' },
  run: function* (lv) {
    yield* tellMe(
      'Pandurang',
      pickL([
        'Four floors, no lift, and nobody waits for dal. Go!',
        'Red dot is Fort, yellow is Colaba. Never mix them. Never.',
        'In this work there is one rule: twelve thirty.',
      ]),
      3,
    );
    return yield* courier({
      n: 3 + Math.min(4, lv >> 1),
      r: [150, 380],
      pace: 7.6,
      slack: 17 - lv * 0.5,
      what: 'Tiffin',
      each: 38,
      tip: 26,
      bonus: 60,
      whom: ['Clerk', 'Peon', 'Accountant', 'Typist'],
      fast: ['My wife’s bhindi! And it is still warm.', 'Before time? Write this down, everybody.', 'You are better than my alarm clock.'],
      okay: ['Just in time. The boss was looking at my sandwich.', 'Good, good. Tell them less salt.', 'Ah. Friday is fish.'],
      slow: ['It is three o’clock, brother.', 'I have eaten my pencil.', 'Give it. Tomorrow run.'],
    });
  },
});
GIGS.push({
  k: 'parcel',
  ic: 'parcel',
  n: 'Garam Garam deliveries',
  dev: 'गरमा गरम',
  x: 815,
  z: 640,
  r: 2,
  d: 'Food parcels on the red scooter while they are hot. The heat is your tip.',
  giver: { role: 'cook', ty: 'cap', shirt: '#c8281c', n: 'Chef Anthony' },
  run: function* (lv) {
    const v = jobCar('parcel', VEH.scooter ? 'scooter' : 'bike', roadSpot(PL.x, PL.z, 60, 5), { paint: srgb('#c8281c') });
    jobCarOff(v);
    yield* tellMe(
      'Chef Anthony',
      pickL([
        'Red scooter, black box, do not lean on the biryani!',
        'If it is cold, I will hear about it. Then you will hear about it.',
        'Two rules. Fast. And flat.',
      ]),
      3,
    );
    yield* mountUp(v, 'The red scooter');
    return yield* courier({
      n: 3 + Math.min(5, lv >> 1),
      r: [260, 620],
      veh: v,
      pace: 10.5 + lv * 0.25,
      slack: 13,
      heat: 1,
      what: 'Parcel',
      each: 52,
      tip: 48,
      bonus: 90,
      whom: ['Customer', 'Night guard', 'Student', 'Landlady'],
      fast: ['It is still steaming! Keep the change.', 'I only just put down the phone!', 'Five stars. Six, if there were six.'],
      okay: ['Warm enough. I am hungry enough.', 'Is the chutney inside? Then all is forgiven.', 'Thank you, bhau.'],
      slow: ['This was a hot dish when it was born.', 'Even the paper is cold.', 'I have started cooking.'],
    });
  },
});
/* ---------- the ambulance ---------- */
GIGS.push({
  k: 'amb',
  ic: 'plus',
  n: 'Ambulance duty',
  dev: 'रुग्णवाहिका',
  x: 1010,
  z: -700,
  r: 3,
  d: 'Fetch people who are hurt and bring them in. Every bump hurts them more.',
  giver: { role: 'officeF', ty: 'jacket', shirt: '#f2f4f4', n: 'Sister Rosy' },
  run: function* (lv) {
    const type = VEH.ambulance ? 'ambulance' : 'suv',
      home = roadSpot(PL.x, PL.z, 80, 5),
      v = jobCar('amb', type, home, { paint: srgb('#f6f7f8'), siren: 1 });
    jobCarOff(v);
    yield* tellMe(
      'Sister Rosy',
      pickL([
        'Driver is on leave. You are the driver. Congratulations.',
        'Fast, but like you are carrying eggs. Old eggs.',
        'Siren on, meter off. This one is for blessings and a little cash.',
      ]),
      3.2,
    );
    yield* mountUp(v, 'The ambulance');
    v.siren = 1;
    const n = 1 + Math.min(3, Math.ceil(lv / 2));
    let sum = 0,
      worst = 100;
    for (let i = 0; i < n; i++) {
      const q = dropSpots(1, 380, 760 + lv * 40)[0];
      if (!q) return { fail: 'All quiet in the city. Thank God.' };
      const road = roadSpot(q[0], q[1], 40, 5),
        hurt = extra(q[0], q[1], rng() * TAU, {}),
        frnd = extra(q[0] + 1.1, q[1] + 0.4, 0, { st: 'wave' });
      hurt.st = 'cower';
      hurt.hp = 1;
      let hp = 100;
      const drop = 0.3 + 0.05 * lv;
      SIDE.obj = () => 'Patient ' + (i + 1) + ' of ' + n;
      SIDE.left = q.len / 10 + 26;
      yield* arrive(road.x, road.z, 'Someone is hurt', { r: 6, slow: 1.4 });
      SIDE.left = null;
      frnd.st = 'talk';
      UI.say(
        'Passer-by',
        pickL(['Here! Here! Careful with the neck!', 'He argued with a bus. The bus won.', 'She slipped in a pothole. It was a deep one.']),
        2.6,
      );
      openBack(v, 1);
      yield secs(1.8);
      hurt.gone = true;
      hurt.keep = false;
      openBack(v, 0);
      SND.door();
      setTimeout(() => sendAway(frnd), 1500);
      v.jh = 0;
      let was = 0,
        spd = v.v;
      SIDE.tick = dt => {
        const h = hitsOf(v),
          a = Math.abs(v.v - spd) / Math.max(dt, 0.01);
        spd = v.v;
        hp -= drop * dt + (h - was) * 7 + (a > 9 ? 9 * dt : 0);
        was = h;
        if (hp <= 0) sideEnd(false, 'The patient got out. He says walking is safer.');
      };
      SIDE.obj = () => 'To the hospital  ·  patient ' + Math.max(0, Math.round(hp)) + ' per cent';
      yield* arrive(home.x, home.z, 'Hospital', { r: 6, slow: 1.4 });
      SIDE.tick = null;
      worst = Math.min(worst, hp);
      sum += 90 + q.len * 0.05 + hp * 0.9;
      openBack(v, 1);
      UI.say(
        'Sister Rosy',
        hp > 80
          ? 'Not a scratch more than before. Good driving.'
          : hp > 45
            ? 'He is asking who taught you to drive.'
            : 'Next time bring the patient and the bumper separately.',
        2.8,
      );
      yield secs(1.6);
      openBack(v, 0);
    }
    return { pay: wage(sum), note: worst > 80 ? 'soft as a cradle' : '' };
  },
});
/* ---------- the chain-snatcher ---------- */
GIGS.push({
  k: 'snatch',
  ic: 'eye',
  n: 'Stop thief!',
  dev: 'चोर! चोर!',
  x: 985,
  z: -1310,
  r: 3,
  d: 'Somebody rides off with a lady’s gold chain. Bring it back.',
  giver: { role: 'saree', ty: 'kurti', shirt: '#b8223a', n: 'Mrs Kulkarni' },
  run: function* (lv) {
    const from = [PL.x, PL.z],
      s = farSpot(PL.x, PL.z, 40, 80),
      v = newVeh('bike', s.x, s.z, s.yaw, { ai: 'rocky', keep: true, driver: srgb('#2a2a30'), lights: 1, paint: srgb('#17181b') });
    v.y0 = v.y = groundAt(s.x, s.z, 30);
    v.path = DROPS()
      .map(q => [q[1], q[2]])
      .filter(q => hyp(q[0] - s.x, q[1] - s.z) > 300 && hyp(q[0], q[1]) < 2600)
      .sort(() => rng() - 0.5)
      .slice(0, 5);
    v.pi = 0;
    VEHS.push(v);
    SIDE.junk.push(() => {
      v.keep = false;
      if (away(v.x, v.z) > 60) v.gone = true;
      else if (v.driver) driveOff(v);
    });
    yield* tellMe(
      'Mrs Kulkarni',
      pickL([
        'My chain! My mother’s chain! That one, on the black motorcycle!',
        'Catch him! And be careful of my chain. And of yourself.',
        'Forty years I had it! He had it for one minute!',
      ]),
      2.4,
    );
    const m = sideMark(v.x, v.z, { label: 'The thief', r: 2, hide: false });
    m.follow = v;
    SIDE.obj = () => (v.driver ? 'Ride him down, or cut him off' : 'He is off his bike');
    let slow = 0,
      far = 0;
    yield dt => {
      m.x = v.x;
      m.z = v.z;
      const d = away(v.x, v.z);
      slow = d < 4.6 && Math.abs(v.v) < 2.4 ? slow + dt : 0;
      far = d > 320 ? far + dt : 0;
      if (far > 14 || v.fin) {
        sideEnd(false, 'He got away, chain and all');
        return false;
      }
      return !v.driver || v.hp < 45 || slow > 1.1;
    };
    if (!SIDE.on) return {};
    let p = v.driver ? driverOut(v) : null;
    if (!p) {
      let b = 16;
      for (const q of PEDS)
        if (!q.job && !q.keep && hyp(q.x - v.x, q.z - v.z) < b && (q.st === 'down' || q.mode === 'flee')) {
          b = hyp(q.x - v.x, q.z - v.z);
          p = q;
        }
    }
    if (!p) p = extra(v.x + 1.2, v.z, 0, { st: 'cower' });
    p.keep = true;
    p.job = 1;
    SIDE.junk.push(() => sendAway(p));
    const M = sideMark(p.x, p.z, { label: 'The thief', r: 1.6 });
    SIDE.obj = () => 'Take the chain back';
    let got = 0,
      run = 0;
    yield dt => {
      M.x = p.x;
      M.z = p.z;
      run += dt;
      if (p.st !== 'down' && p.mode !== 'flee' && run > 0.5) {
        p.mode = 'flee';
        p.fx = p.x - PL.x;
        p.fz = p.z - PL.z;
        p.tm = 6;
        p.hold = false;
      }
      if (away(p.x, p.z) > 140) {
        sideEnd(false, 'He got away on foot');
        return false;
      }
      got = !PL.on && away(p.x, p.z) < (p.st === 'down' ? 1.9 : 1.25) ? got + dt : 0;
      return got > 0.35;
    };
    if (!SIDE.on) return {};
    sideClear();
    if (p.st !== 'down') p.st = 'cower';
    p.brain = null;
    p.hold = true;
    SND.jingle('blip');
    UI.say(
      'Thief',
      pickL(['Take it, take it! It scratches anyway.', 'I was only checking the weight.', 'Uncle, tell my mother I had a job.']),
      2.4,
    );
    yield secs(1);
    SIDE.obj = () => 'Bring Mrs Kulkarni her chain';
    yield* arrive(from[0], from[1], 'Mrs Kulkarni', { r: 3, foot: 1 });
    UI.say('Mrs Kulkarni', 'You are a good boy. Eat something, you are all elbows.', 3);
    return { pay: wage(260), note: 'chain returned' };
  },
});
/* ---------- towing: the broken car hangs on a bar behind the tempo ---------- */
function towOff() {
  const T = SIDE.tow;
  if (!T) return;
  T.car.ai = 'parked';
  T.car.towed = 0;
  if (T.m) T.m.visible = false;
  SIDE.tow = null;
}
/* the two of them hang together: they don't hit each other */ {
  const cr = crash;
  crash = function (a, b) {
    const T = SIDE.tow;
    return T && ((a === T.v && b === T.car) || (b === T.v && a === T.car)) ? 0 : cr(a, b);
  };
}
const TOWBAR = { m: null };
function towStep(dt) {
  const T = SIDE.tow;
  if (!T) return;
  const v = T.v,
    c = T.car,
    s = Math.sin(v.yaw),
    k = Math.cos(v.yaw),
    hx = v.x - s * (v.S.hl + 0.15),
    hz = v.z - k * (v.S.hl + 0.15),
    L = c.S.hl + 1.05;
  let dx = c.x - hx,
    dz = c.z - hz;
  const d = hyp(dx, dz) || 1;
  dx /= d;
  dz /= d;
  const ox = c.x,
    oz = c.z;
  c.x = hx + dx * L;
  c.z = hz + dz * L;
  c.yaw = Math.atan2(-dx, -dz);
  const q = { x: c.x, z: c.z };
  for (const w of [-1, 1]) {
    const X = c.x + Math.sin(c.yaw) * w * c.S.hl * 0.6,
      Z = c.z + Math.cos(c.yaw) * w * c.S.hl * 0.6,
      e = { x: X, z: Z };
    if (pushOut(e, c.S.hw * 0.8)) {
      c.x += (e.x - X) * 0.8;
      c.z += (e.z - Z) * 0.8;
      T.hurt += dt * 2;
    }
  }
  c.vx = (c.x - ox) / dt;
  c.vz = (c.z - oz) / dt;
  c.v = c.vx * Math.sin(c.yaw) + c.vz * Math.cos(c.yaw);
  c.spin = (c.spin || 0) + (c.v * dt) / c.S.wr;
  c.y0 = damp(c.y0, groundAt(c.x, c.z, c.y0 + 0.5), 12, dt);
  c.y = c.y0;
  if (hyp(q.x - c.x, q.z - c.z) > 3) {
    sideEnd(false, 'The tow bar snapped');
    return;
  }
}
HOOK.sim.push(towStep);
HOOK.draw.push(() => {
  const T = SIDE.tow;
  if (!T) {
    if (TOWBAR.m) TOWBAR.m.visible = false;
    return;
  }
  if (!TOWBAR.m) {
    const g = new GB(200);
    g.mat(K.metal, 0xd8a51a, 0.5, 0.5);
    for (const x of [-1, 1])
      g.tube(
        [
          [x * 0.28, 0, 0],
          [0, 0, 1],
        ],
        0.03,
        6,
      );
    g.mat(K.metal, 0x3a3d40, 0.5, 0.6);
    g.box(-0.06, -0.05, 0.94, 0.06, 0.05, 1.06);
    TOWBAR.m = new THREE.Mesh(g.geo(), MAT.kit);
    TOWBAR.m.matrixAutoUpdate = false;
    TOWBAR.m.frustumCulled = false;
    TOWBAR.m.castShadow = true;
    TOWBAR.m.layers.set(LAYER_DYN);
    scene.add(TOWBAR.m);
  }
  const v = T.v,
    c = T.car,
    hx = v.x - Math.sin(v.yaw) * (v.S.hl + 0.05),
    hz = v.z - Math.cos(v.yaw) * (v.S.hl + 0.05),
    fx = c.x + Math.sin(c.yaw) * (c.S.hl - 0.1),
    fz = c.z + Math.cos(c.yaw) * (c.S.hl - 0.1),
    dx = hx - fx,
    dz = hz - fz,
    d = hyp(dx, dz);
  _e1.set(0, Math.atan2(dx, dz), 0, 'YXZ');
  _q1.setFromEuler(_e1);
  TOWBAR.m.matrix.compose(_v1.set(fx, c.y0 + 0.42, fz), _q1, _sc.set(1, 1, Math.max(0.3, d)));
  TOWBAR.m.matrixWorldNeedsUpdate = true;
  TOWBAR.m.visible = true;
});
GIGS.push({
  k: 'tow',
  ic: 'hook',
  n: 'Breakdown call',
  dev: 'गाडी बंद',
  x: 575.2 + 5.6,
  z: -1668.6 + 3.2,
  r: 2,
  d: 'A car has given up somewhere. Bring it to Dinkar on the tow bar, in one piece.',
  giver: null,
  run: function* (lv) {
    const P = GPLACE[0],
      sp = spotOf(P),
      v = jobCar('tow', 'tempo', { x: sp[0], z: sp[1], yaw: sp[2] }, { paint: srgb('#e0a01a') });
    jobCarOff(v);
    yield* tellMe(
      'Dinkar',
      pickL([
        'Take the yellow tempo. The one that starts.',
        'His radiator is boiling and so is he. Hurry.',
        'Reverse slowly, hook, and pretend you have done it before.',
      ]),
      3,
    );
    yield* mountUp(v, 'The yellow tempo');
    const q = dropSpots(1, 380, 700 + lv * 60)[0];
    if (!q) return { fail: 'He got it started himself. With a hammer.' };
    const r = roadSpot(q[0], q[1], 40, 5),
      t = ['hatch', 'sedan', 'taxi', 'suv'][Math.floor(rng() * Math.min(4, 2 + lv))];
    vehiclesNear(r.x, r.z, 8, w => {
      if (w !== PL.on && !w.keep) w.gone = true;
    });
    const c = newVeh(t, r.x, r.z, r.yaw, { ai: 'parked', keep: true, noEnter: true, lights: 0.3 });
    c.y0 = c.y = groundAt(r.x, r.z, 30);
    c.hp = 55;
    VEHS.push(c);
    SIDE.junk.push(() => {
      c.keep = false;
      c.noEnter = false;
      c.turn = 0;
      c.left = 0;
    });
    const cs = Math.cos(r.yaw),
      sn = Math.sin(r.yaw),
      ow = extra(q[0], q[1], Math.atan2(r.x - q[0], r.z - q[1]), { st: 'wave' });
    SIDE.left = q.len / 9 + 45;
    SIDE.tick = dt => {
      c.turn = 1 + (((GU.uTime.value * 2) | 0) % 2);
      if (fxr() < dt * 5 && away(c.x, c.z) < 90) burst('steam', c.x + sn * c.S.hl * 0.7, c.y0 + 0.9, c.z + cs * c.S.hl * 0.7, 1);
    };
    SIDE.obj = () => 'Find the broken ' + plain(c.S.name).toLowerCase();
    yield* arrive(c.x, c.z, 'Broken down', { r: 7, slow: 2 });
    ow.st = 'talk';
    UI.say(
      'Owner',
      pickL([
        'It made a sound like my uncle. Then it stopped.',
        'I only bought it on Tuesday!',
        'Please be gentle. The loan is still running.',
      ]),
      2.8,
    );
    /* back up until your tail is close to its nose */ const fx = () => [
        c.x + Math.sin(c.yaw) * (c.S.hl + 1),
        c.z + Math.cos(c.yaw) * (c.S.hl + 1),
      ],
      m = sideMark(...fx(), { label: 'Your tail here', r: 1.6 });
    SIDE.obj = () => 'Bring the back of the tempo to its nose, then stop';
    yield () => {
      const s = Math.sin(v.yaw),
        k = Math.cos(v.yaw),
        f = fx(),
        d = hyp(v.x - s * (v.S.hl + 0.2) - f[0], v.z - k * (v.S.hl + 0.2) - f[1]),
        X = c.x - v.x,
        Z = c.z - v.z,
        bk = -(X * s + Z * k);
      /* it has to be behind him, not beside him */ return (
        PL.on === v && d < 2.6 && Math.abs(v.v) < 1.2 && bk > v.S.hl + c.S.hl * 0.6 && Math.abs(X * k - Z * s) < bk
      );
    };
    sideClear();
    SND.clank(0.6);
    SIDE.tow = { v, car: c, hurt: 0 };
    v.jh = 0;
    UI.toast('Hooked. Wide corners, soft brakes.');
    sendAway(ow);
    const back = findRoute(v.x, v.z, sp[0], sp[1]);
    SIDE.left = (back ? back.len : 700) / 6.5 + 40;
    SIDE.obj = () => 'Bring her to Dinkar  ·  ' + Math.max(0, Math.round(100 - hitsOf(v) * 6 - SIDE.tow?.hurt * 4)) + ' per cent';
    yield* arrive(P.x + Math.sin(P.yaw) * 7.5, P.z + Math.cos(P.yaw) * 7.5, 'Dinkar’s Auto Works', { r: 6, slow: 1.4 });
    const ok = clamp(100 - hitsOf(v) * 6 - SIDE.tow.hurt * 4, 0, 100);
    towOff();
    SND.clank(0.4);
    UI.say(
      'Dinkar',
      ok > 85
        ? 'In one piece! Who are you, and what did you do with Arjun?'
        : ok > 40
          ? 'Two repairs for me. I am not complaining.'
          : 'You towed it, or you hit it here with a stick?',
      3,
    );
    return { pay: wage(170 + q.len * 0.1 + ok * 1.5), note: Math.round(ok) + ' per cent in one piece' };
  },
});
/* ---------- sightseeing ---------- */
const SIGHTS = [
  ['Regal Circle', 790, 1040, 'An old cinema, 1933, and a circle that nobody drives round the same way twice.'],
  ['Flora Fountain', 690, 285, 'Flora is a Roman goddess. The drivers call her “the lady with the traffic”.'],
  ['CSMT', 1046, -470, 'Three million people a day, and every one of them is late.'],
  ['Horniman Circle', 1062, 250, 'They sold cotton under these trees. Then shares. Now selfies.'],
  ['Marine Drive', -110, -200, 'By day a road, by night a necklace, in July a swimming pool.'],
  ['Churchgate station', 258, 175, 'The last stop, or the first one. It depends how you feel about work.'],
  ['Lehar Stadium', 24, -212, 'In 2011 the whole city shouted here at the same moment. You can still hear it a little.'],
  ['Crawford Market', 985, -1310, 'Fruit, parrots, and one fountain that has seen everything.'],
  ['Nariman Point', -350, 700, 'All this was sea. The sea has not forgotten.'],
];
GIGS.push({
  k: 'tour',
  ic: 'cam',
  n: 'See Mumbai in one taxi',
  dev: 'मुंबई दर्शन',
  x: 905,
  z: 1385,
  r: 3,
  d: 'Two visitors, four sights, soft driving. Slow down so that they can take pictures.',
  giver: { role: 'tourist', ty: 'tee', shirt: '#d8a83a', n: 'Visitor' },
  run: function* (lv) {
    if (!isCab(PL.on)) {
      const s = roadSpot(PL.x, PL.z, 80, 5),
        v = jobCar('tour', 'taxi', s, { sign: 1 });
      jobCarOff(v);
      yield* tellMe('Visitor', 'We are two, and one very large hat. Is that your taxi?', 2.8);
      yield* mountUp(v, 'A taxi');
    } else {
      SIDE.must = PL.on;
      yield* arrive(SIDE.must.x, SIDE.must.z, 'Visitors', { r: 6, slow: 1.4 });
    }
    const v = SIDE.must;
    SND.door();
    yield secs(0.8);
    yield* tellMe(
      'Visitor',
      pickL([
        'Is it true that the meter tells the truth?',
        'My sister said: do not eat anything. I have already eaten four things.',
        'Slowly please! We want to see it, not only survive it.',
      ]),
      3,
    );
    let joy = 100,
      acc = 0,
      wasV = v.v,
      wasY = v.yaw;
    v.jh = 0;
    let was = 0;
    SIDE.tick = dt => {
      const a = Math.abs(v.v - wasV) / Math.max(dt, 0.008),
        w = (Math.abs(wrapA(v.yaw - wasY)) / Math.max(dt, 0.008)) * Math.abs(v.v);
      wasV = v.v;
      wasY = v.yaw;
      /* full braking (9 to 10 m/s2) is what a pressed key does: it may cost a little, not the job */ acc = damp(
        acc,
        Math.max(a - 6.4, 0) + Math.max(w - 7, 0) + Math.max(Math.abs(v.v) - 18.5, 0) * 0.6,
        6,
        dt,
      );
      const h = hitsOf(v);
      joy = clamp(joy - acc * dt * 1.4 - (h - was) * 9 + (acc < 0.1 ? 0.5 * dt : 0), 0, 100);
      was = h;
      if (joy <= 0) sideEnd(false, 'They got out at the signal and kissed the pavement');
    };
    const L = [];
    let x = v.x,
      z = v.z;
    const pool = SIGHTS.slice();
    for (let i = 0; i < 3 + Math.min(3, lv >> 1); i++) {
      pool.sort((a, b) => hyp(a[1] - x, a[2] - z) - hyp(b[1] - x, b[2] - z));
      const q = pool.splice(Math.floor(rng() * Math.min(2, pool.length)), 1)[0];
      L.push(q);
      [, x, z] = q;
    }
    let sum = 80;
    for (let i = 0; i < L.length; i++) {
      const [n, a, b, say] = L[i],
        s = roadSpot(a, b, 220, 4),
        m = sideMark(s.x, s.z, { label: n, r: 9 });
      SIDE.obj = () => n + '  ·  ' + (joy > 75 ? 'delighted' : joy > 45 ? 'holding on' : 'praying');
      let ph = 0;
      yield dt => {
        ph = away(s.x, s.z) < 26 && Math.abs(v.v) < 4.5 ? ph + dt : ph;
        return ph > 1.6;
      };
      sideClear();
      SND.jingle('blip');
      flash();
      sum += 45;
      UI.say('Arjun', say, 4.4);
      yield secs(2.6);
    }
    UI.say(
      'Visitor',
      joy > 75
        ? 'Our best day! You should be a guide. Or a poet.'
        : joy > 45
          ? 'Very... lively. Thank you!'
          : 'We will walk from here. For ever.',
      3,
    );
    SND.door();
    return { pay: wage(sum + joy * 2.4), note: joy > 75 ? 'five stars' : joy > 45 ? 'three stars' : 'one star, for the views' };
  },
});
/* ---------- street races ---------- */
{
  const ra = rockyAI;
  rockyAI = function (v, dt) {
    if (v.racer) raceAI(v, dt);
    else if (!v.script && !v.path) driveOff(v);
    else ra(v, dt);
  };
  const ri = readInput;
  readInput = function (dt) {
    ri(dt);
    const R = SIDE.race;
    if (R && R.hold > 0) {
      IN.thr = 0;
      IN.hb = true;
    }
  };
}
const raceGo = (R, i, x, z) => i * 1000 + Math.max(0, 900 - (R.cp[i] ? hyp(R.cp[i][0] - x, R.cp[i][1] - z) : 0));
function raceAI(v, dt) {
  const R = SIDE.race,
    q = v.racer;
  if (!R) {
    v.racer = null;
    driveOff(v);
    return;
  }
  if (R.hold > 0) {
    driveVeh(v, 0, 1, 0, true, dt);
    settle(v, dt);
    return;
  }
  const c = R.cp[q.i];
  if (!c) {
    followRoute(v, dt, R.cp[0][0], R.cp[0][1], 9);
    return;
  }
  if (v.hp < 35) v.hp = 35;
  const d = hyp(c[0] - v.x, c[1] - v.z);
  if (d < 16) {
    q.i++;
    v.route = null;
    if (q.i >= R.cp.length) {
      q.fin = R.t;
      R.done++;
    }
    return;
  }
  const gap = (raceGo(R, R.i, PL.x, PL.z) - raceGo(R, q.i, v.x, v.z)) / 1000;
  followRoute(v, dt, c[0], c[1], clamp(q.top + gap * 7, q.top - 4.5, q.top + 5));
  if (hyp(v.x - PL.x, v.z - PL.z) > 120) rejoin(v, 200, dt);
}
const COURSES = [
  {
    k: 'race1',
    n: 'Fort by night',
    dev: 'फोर्टची शर्यत',
    x: 1062,
    z: 250,
    via: [
      [1046, -470],
      [690, 285],
      [790, 1040],
      [905, 1385],
      [1062, 250],
    ],
    who: 'Percy',
  },
  {
    k: 'race2',
    n: 'Chowpatty to the Point',
    dev: 'चौपाटी ते पॉइंट',
    x: -1500,
    z: -2290,
    via: [
      [-300, -900],
      [-110, -200],
      [-350, 700],
    ],
    who: 'Bablu',
  },
  {
    k: 'race3',
    n: 'Colaba and back',
    dev: 'कुलाब्याची दौड',
    x: 300,
    z: 1870,
    via: [
      [790, 1040],
      [690, 285],
      [905, 1385],
      [300, 1870],
    ],
    who: 'Captain Dias',
  },
];
function* raceRun(C, lv) {
  if (!PL.on || PL.on.S.hl > 3 || PL.on.S.three) return { fail: 'Come back in a car or on a motorcycle' };
  const v = (SIDE.must = PL.on),
    P = [];
  let x = v.x,
    z = v.z;
  for (const [a, b] of C.via) {
    const r = findRoute(x, z, a, b);
    if (r) for (let i = 0; i < r.pts.length; i += 2) P.push([r.pts[i], r.pts[i + 1]]);
    x = a;
    z = b;
  }
  if (P.length < 6) return { fail: 'The road is closed today' };
  const cp = [];
  let acc = 0;
  for (let i = 1; i < P.length; i++) {
    acc += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (acc > 260) {
      acc = 0;
      cp.push(P[i]);
    }
  }
  cp.push(P[P.length - 1]);
  const R = (SIDE.race = { cp, i: 0, t: 0, hold: 5.2, done: 0, C }),
    s = Math.sin(v.yaw),
    c = Math.cos(v.yaw),
    cars = [];
  yield* tellMe(
    C.who,
    pickL([
      'Engines, gentlemen. And you, Arjun.',
      'No police, no tears, no short cuts through the temple.',
      'Winner takes the envelope. Loser buys the tea.',
    ]),
    2,
  );
  const T = ['sedan', 'hatch', 'suv'],
    N = ['Percy', 'Bablu', 'Ustad Jaffer'];
  for (let i = 0; i < 3; i++) {
    const o = i === 0 ? [3.0, 0] : i === 1 ? [0, -6.5] : [3.0, -6.5];
    let X = v.x + o[0] * -c + o[1] * s,
      Z = v.z + o[0] * s + o[1] * c;
    if (distSolid(X, Z, 1.1)) {
      X = v.x + (o[1] - 7 * i - 7) * s;
      Z = v.z + (o[1] - 7 * i - 7) * c;
    }
    vehiclesNear(X, Z, 5, q => {
      if (q !== v && !q.keep) q.gone = true;
    });
    const w = newVeh(T[i], X, Z, v.yaw, {
      ai: 'rocky',
      keep: true,
      noEnter: true,
      driver: srgb(['#e8c23a', '#c8281c', '#1f4f9a'][i]),
      lights: 1,
      paint: srgb(['#e8a01a', '#8a1420', '#1c8a8a'][i]),
    });
    w.y0 = w.y = groundAt(X, Z, 30);
    w.up = { eng: 1, brk: 1, tyr: 3, sus: 1 };
    tuneUp(w);
    w.racer = { i: 0, top: 14.2 + lv * 0.55 + i * 0.7, n: N[i] };
    VEHS.push(w);
    cars.push(w);
    SIDE.junk.push(() => {
      w.racer = null;
      w.keep = false;
      w.noEnter = false;
      if (away(w.x, w.z) > 90) w.gone = true;
      else driveOff(w);
    });
  }
  if (lv > 2) SIDE.junk.push(() => 0);
  let shown = 4;
  yield dt => {
    R.hold -= dt;
    const n = Math.ceil(R.hold - 0.2);
    if (n < shown && n > 0 && n < 4) {
      shown = n;
      UI.banner(String(n), n === 3 ? 'तीन' : n === 2 ? 'दोन' : 'एक');
      SND.jingle('blip');
    }
    return R.hold <= 0;
  };
  UI.banner('चला!', C.n);
  SND.jingle('start');
  addHeat(0.25 + 0.12 * lv);
  const next = () => {
    const q = cp[R.i],
      e = R.i === cp.length - 1;
    sideMark(q[0], q[1], { r: 7, label: e ? 'Finish' : 'Checkpoint', y: bridgeAt(q[0], q[1]).on ? _br.y : null });
  };
  next();
  const placeNow = () =>
    1 + cars.filter(w => w.racer && (w.racer.fin || raceGo(R, w.racer.i, w.x, w.z) > raceGo(R, R.i, PL.x, PL.z))).length;
  SIDE.obj = () => ['', '1st', '2nd', '3rd', '4th'][placeNow()] + ' of 4  ·  checkpoint ' + (R.i + 1) + ' of ' + cp.length;
  let out = 0;
  yield dt => {
    R.t += dt;
    if (away(cp[R.i][0], cp[R.i][1]) < 14) {
      R.i++;
      SND.jingle('blip');
      if (R.i >= cp.length) return true;
      next();
    }
    if (R.done >= 3 && (out += dt) > 25) {
      sideEnd(false, 'They are already drinking tea. Yours.');
      return false;
    }
    return false;
  };
  if (!SIDE.on) return {};
  sideClear();
  const pl = 1 + cars.filter(w => w.racer && w.racer.fin).length,
    best = CAREER.jobs['b_' + C.k];
  if (!best || R.t < best) CAREER.jobs['b_' + C.k] = Math.round(R.t * 10) / 10;
  UI.say(
    C.who,
    pl === 1
      ? 'A taxi driver. I am going home to think about my life.'
      : pl === 2
        ? 'Second! That is first, but with a view.'
        : 'You drive like you are waiting for a fare.',
    3,
  );
  return pl === 4
    ? { fail: 'Last. Bring the tea.' }
    : { pay: wage([0, 620, 280, 120][pl]), note: ['', 'first', 'second', 'third'][pl] + ' in ' + fmtT(R.t) };
}
for (const C of COURSES)
  GIGS.push({
    k: C.k,
    ic: 'flag',
    n: C.n,
    dev: C.dev,
    x: C.x,
    z: C.z,
    r: 3,
    d: 'A street race against three others. Bring any car or motorcycle.',
    giver: { ty: 'youth', role: 'man', shirt: '#2b2d31', n: C.who },
    race: 1,
    run: lv => raceRun(C, lv),
  });
/* ---------- where work begins: a person at the kerb who has some ---------- */
HOOK.load.push(() => {
  for (const J of GIGS) {
    const s = sidewalkNear(J.x, J.z, 160);
    if (J.k !== 'tow') {
      J.x = s[0];
      J.z = s[1];
      J.yaw = s[2];
    }
  }
});
let wkT = 0;
HOOK.sim.push(dt => {
  if ((wkT -= dt) > 0) return;
  wkT = 0.5;
  for (const J of GIGS) {
    if (!J.giver) continue;
    const d = away(J.x, J.z);
    if (d < 80 && !J.p) {
      const r = nearestEdge(J.x, J.z, 60, e => e.cls < 5),
        a = r ? edgeAt(r.e, r.s, {}) : { x: PL.x, z: PL.z };
      J.p = extra(J.x, J.z, Math.atan2(a.x - J.x, a.z - J.z), Object.assign({ stay: 1 }, J.giver));
      J.p.o.hold = J.p.o.hs = null;
      J.p.home = [J.p.x, J.p.z, J.p.yaw];
      J.p.kaka = 2;
      J.p.brain = menBrain;
    } else if (J.p && (d > 115 || J.p.gone || !PEDS.includes(J.p))) {
      J.p.gone = true;
      J.p.keep = false;
      J.p = null;
    }
  }
});
const workNear = () => {
  if (SIDE.on || GAME.active || GAME.war || GAME.raid || RACE.on) return null;
  for (const J of GIGS) {
    const d = away(J.x, J.z);
    if (d < (PL.on ? 9 : 2.6) && !(J.p && J.p.st === 'down')) return J;
  }
  return null;
};
const firstAct = f => {
  f.first = true;
  HOOK.act.push(f);
};
firstAct(() => {
  const J = workNear();
  return !J || (PL.on && Math.abs(PL.on.v || 0) > 2.5) ? null : { txt: 'Work: ' + J.n, fn: () => sideStart(J) };
});
/* the phone's Work list and figures; the phone file comes later in the script, so this waits until everything is there */
HOOK.load.push(() => {
  JOBX.push(() =>
    SIDE.on
      ? {
          t: 'Stop: ' + SIDE.on.n,
          s: 'Put the job down. Nobody is angry.',
          ic: 'jobs',
          go: () => {
            phoneOff();
            sideEnd(false, 'Another time');
          },
        }
      : null,
  );
  for (const J of GIGS)
    JOBX.push(() => ({
      t: J.n,
      s: sideN(J.k) ? 'Done ' + sideN(J.k) + (sideN(J.k) > 1 ? ' times' : ' time') : J.d,
      ic: J.race ? 'star' : 'jobs',
      go: () => {
        if (UI.way) {
          unmark(UI.way);
          UI.way = null;
        }
        UI.way = marker(J.x, J.z, { icon: 'W', r: 1.5, col: [0.4, 1, 1.6], label: J.n });
        UI.setRoute(UI.way);
        phoneOff();
      },
    }));
  STATX.push(() => ['Standing', RANKS[rankI()].n]);
  STATX.push(() => ['Side jobs done', GIGS.reduce((a, J) => a + sideN(J.k), 0)]);
});
