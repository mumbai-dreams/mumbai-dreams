/* ============================================================
   18i  THE CAMPAIGN. Act one: a tea stall that will not pay, and a cab driver who stays.
        SCN = the films (see 18k), STORY[n].run = what the player does between them. A line is [English, हिन्दी, मराठी].
        MIS keeps score of the mission in hand: its last checkpoint, the medal, the retry.
   ============================================================ */
const SCN = {};
const MIS = {
  from: 0,
  k: 0,
  i: 0,
  t: 0,
  sec: 0,
  best: {},
  low: 100,
  bumps: 0,
  mute: false,
  seen: false,
  med: new Set(),
  world: [],
  again: null,
  flag: {},
};
/* a run() begins with MIS.take(): 0 the first time, else the checkpoint to go on from */
MIS.take = () => {
  const k = MIS.from;
  MIS.from = 0;
  MIS.k = k;
  return k;
};
MIS.cp = k => {
  MIS.k = k;
  MIS.at = [PL.x, PL.z, !!PL.on];
};
/* a mission pays once. Played again it is for the medal and the fun of it */
MIS.pay = n => (MIS.i === GAME.mission && !JOBS.done.has(STORY[MIS.i].title) ? n : 0);
/* a place's own frame: metres to the left, metres ahead */
const spotAt = (x, z, yaw) => (l, a) => [x + l * Math.cos(yaw) + a * Math.sin(yaw), z - l * Math.sin(yaw) + a * Math.cos(yaw)],
  inCar = (v, x, y, z) => {
    const q = toWorld(v, x, z);
    return [q[0], v.y0 + y, q[1]];
  };
/* a point of the ground lifted to a height */ const atH = (q, y) => [q[0], y, q[1]];
/* somebody from the cast standing in the street while the game goes on */
const standIn = (id, x, z, yaw) => {
  const p = CAST.make(id, x, z, yaw),
    a = new Actor(id, p);
  p.brain = idleBrain;
  p.hold = p.keep = true;
  p.onWalk = true;
  PEDS.push(p);
  a.look = 'me';
  return a;
};
const churchKerb = () => {
  const s = roadSpot(LMK.churchgate.x + 34, LMK.churchgate.z + 10, 140, 3);
  return { s, w: sidewalkNear(s.x, s.z, 60) };
};
const paperKerb = () => {
    const s = roadSpot(690, 285, 160, 4);
    return { s, w: sidewalkNear(s.x, s.z, 60) };
  },
  gateKerb = () => roadSpot(LMK.gateway.x - 130, LMK.gateway.z - 30, 200, 3);
/* the wreck of the cab ends any drive */
const cabOk = v => !(v && (v.wrecked || v.hp <= 0 || v.gone));

/* ---------- nobody the story waits for may get lost ----------
   matter(p): this foe counts. Out of reach for 7 seconds, he comes running by the streets; for 20, he turns up nearby as soon as nobody looks; after about
   45, or if that did not help three times, he has had enough and says so. In the sea it goes faster. The same watch looks after every fight for a neighbourhood */
const FOES = new Map(),
  matter = (p, o) => {
    if (p && !beaten(p)) {
      FOES.set(p, Object.assign({ t: 0, n: 0, wet: 0 }, o));
      p.mad = true;
    }
    return p;
  };
const beaten = p => !p || p.quit || p.st === 'down' || p.gone || !PEDS.includes(p);
/* behind the lens, far off, or something in between */
const unseen = (x, y, z) => {
  const c = camera.position,
    dx = x - c.x,
    dz = z - c.z,
    d = hyp(dx, dz);
  if (d > 75) return true;
  if (d < 3) return false;
  if ((dx * camF.x + dz * camF.z) / d < 0.4) return true;
  return CINE.blocked(c.x, c.y, c.z, x, y + 1.3, z, null, true);
};
/* a free place on your own level a few steps away, out of sight, from where he can walk up to you */
function turnUp(p) {
  for (let i = 0; i < 34; i++) {
    const a = rng() * TAU,
      r = 8 + rng() * (i < 20 ? 8 : 16),
      x = PL.x + Math.sin(a) * r,
      z = PL.z + Math.cos(a) * r,
      g = groundAt(x, z, PL.y + 0.5);
    if (
      g < -0.6 ||
      Math.abs(g - PL.y) > (i < 20 ? 0.5 : 1.4) ||
      distSolid(x, z, 0.45) ||
      !unseen(x, g, z) ||
      (i < 26 && !clearLine(x, z, PL.x, PL.z))
    )
      continue;
    Object.assign(p, { x, z, y: g, sp: 0, vx: 0, vz: 0, wind: 0, rec: 0, stun: 0, px: undefined, yaw: Math.atan2(PL.x - x, PL.z - z) });
    if (p.st !== 'walk') p.st = 'idle';
    return true;
  }
  return false;
}
/* the way to you through the streets; whatever stands in it he goes round, and what he cannot go round he skips */
function hunt(p, m, dt) {
  if (p.stun > 0 || p.wind > 0 || p.st === 'floor' || p.gripped) return false;
  if ((m.rt = (m.rt || 0) - dt) <= 0 || !m.r) {
    m.rt = 3.5;
    m.i = 0;
    const q = findRoute(p.x, p.z, PL.x, PL.z, true),
      P = (q && q.pts) || [];
    m.r = [];
    for (let i = 0; i + 1 < P.length; i += 2) m.r.push([P[i], P[i + 1]]);
    m.r.push([PL.x, PL.z]);
    /* not back to a corner he has passed */ for (let i = 0; i < Math.min(9, m.r.length - 1); i++)
      if (hyp(m.r[i + 1][0] - p.x, m.r[i + 1][1] - p.z) < hyp(m.r[i][0] - p.x, m.r[i][1] - p.z)) m.i = i + 1;
      else break;
  }
  const q = m.r[m.i],
    dx = q[0] - p.x,
    dz = q[1] - p.z,
    d = hyp(dx, dz) || 1;
  if (d < 1.7 && m.i < m.r.length - 1) {
    m.i++;
    return true;
  }
  p.sp = damp(p.sp || 0, 5.1, 5, dt);
  p.st = 'walk';
  let x = dx / d,
    z = dz / d;
  if (m.side > 0) {
    m.side -= dt;
    const s = p.side || 1;
    [x, z] = [x * 0.35 + z * s, z * 0.35 - x * s];
  }
  p.x += x * p.sp * dt;
  p.z += z * p.sp * dt;
  pushOut(p, 0.32);
  p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y + 0.3)), 14, dt);
  p.yaw = dampA(p.yaw, Math.atan2(x, z), 9, dt);
  if ((m.ck = (m.ck || 0) + dt) > 0.9) {
    if (m.ox !== undefined && hyp(p.x - m.ox, p.z - m.oz) < 1.3) {
      m.side = 0.7;
      p.side = -(p.side || 1);
      if (m.i < m.r.length - 1) m.i++;
      m.t += 1.5;
    }
    m.ck = 0;
    m.ox = p.x;
    m.oz = p.z;
  }
  return true;
}
const ENOUGH = {
  wet: ['I cannot swim! I give up, I give up!', 'मुझे तैरना नहीं आता! हार गया, भाई, हार गया!', 'मला पोहता येत नाही! हरलो, भाऊ, हरलो!'],
  rocky: [
    'Enough. I am not running after a taxi all over the city. You win.',
    'बस। एक टैक्सी के पीछे पूरे शहर में नहीं भागूँगा मैं। तू जीता।',
    'पुरे. एका टॅक्सीमागे अख्ख्या शहरात नाही धावणार मी. तू जिंकलास.',
  ],
  any: [
    ['I have had enough! My chai is getting cold.', 'बस हो गया मेरा! चाय ठंडी हो रही है।', 'पुरे झालं माझं! चहा गार होतोय.'],
    [
      'Nobody pays me to climb walls. I am going home!',
      'दीवारें चढ़ने के पैसे नहीं मिलते मुझे। घर जा रहा हूँ!',
      'भिंती चढायचे पैसे मिळत नाहीत मला. घरी चाललो!',
    ],
    ['Keep your corner! My legs are finished!', 'रख ले अपना कोना! पैर जवाब दे गए मेरे!', 'ठेव तुझा कोपरा! पाय गेले माझे!'],
  ],
};
function hadEnough(p, wet) {
  p.quit = true;
  const m = FOES.get(p);
  if (m && m.mk) unmark(m.mk);
  FOES.delete(p);
  SUBS.show(
    CAST[p.who] ? p.who : 'any',
    wet ? ENOUGH.wet : ENOUGH[p.who] && !Array.isArray(ENOUGH[p.who][0]) ? ENOUGH[p.who] : ENOUGH.any[(rng() * 3) | 0],
  );
  if (GAME.war) GAME.war.foes = GAME.war.foes.filter(q => q !== p);
  Object.assign(p, {
    foe: false,
    mad: false,
    brain: null,
    keep: false,
    hold: false,
    weapon: null,
    wind: 0,
    rec: 0,
    stun: 0,
    mode: 'flee',
    st: 'walk',
    fx: p.x - PL.x,
    fz: p.z - PL.z,
    tm: 10,
  });
  if (wet && unseen(p.x, p.y, p.z)) p.gone = true;
}
function foeWatch(dt) {
  if (CINE.S || GAME.fade || PL.dead) return;
  const w = GAME.war,
    on = w || (GAME.active && GAME.active.run);
  if (w) for (const p of w.foes) if (!FOES.has(p)) matter(p, { w });
  for (const [p, m] of FOES) {
    if (!on || beaten(p) || (m.w && m.w !== w)) {
      if (m.mk) unmark(m.mk);
      FOES.delete(p);
      continue;
    }
    if (m.free && m.free(p)) {
      m.t = 0;
      continue;
    }
    const d = hyp(PL.x - p.x, PL.z - p.z),
      car = PL.on,
      wet = groundAt(p.x, p.z, p.y + 0.4) < -0.6,
      wait = (car && Math.abs(car.v) > 7) || PL.sea > 0 || PL.air || PL.ride,
      near = !wet && d < (car ? 7 : 3.4) && Math.abs(PL.y - p.y) < 1.5 && (d < 1.5 || clearLine(p.x, p.z, PL.x, PL.z));
    /* a red mark on the map as soon as you might have to look for him */ if (!near && d > 11 && m.t > 3) {
      if (!m.mk)
        m.mk = marker(p.x, p.z, { icon: 'X', col: [1.8, 0.15, 0.1], label: CAST[p.who] ? CAST[p.who].name[0] : 'One of them', r: 1 });
      Object.assign(m.mk, { x: p.x, z: p.z, gy: undefined, y: p.y });
    } else if (m.mk) {
      unmark(m.mk);
      m.mk = null;
    }
    if (near) {
      m.t = 0;
      m.n = 0;
      m.run = false;
      m.r = null;
      /* you sit in the car, he stands beside it: he has better things to do as well */ m.sit = car && !w ? (m.sit || 0) + dt : 0;
      if (m.sit > 40) hadEnough(p);
      continue;
    }
    if (!wait) m.t += dt;
    m.wet = wet ? m.wet + dt : 0;
    if (wet && !wait) {
      if (m.wet > 1.5 && unseen(p.x, p.y, p.z) && turnUp(p)) {
        m.wet = 0;
        m.t = 9;
        m.n++;
      } else if (m.wet > 4.5) hadEnough(p, true);
      continue;
    }
    m.run = !p.roof && m.t > 7 && (d > 9 || !clearLine(p.x, p.z, PL.x, PL.z));
    if (m.t > 20 && (m.q = (m.q || 0) - dt) < 0) {
      m.q = 0.4;
      if (unseen(p.x, p.y, p.z) && turnUp(p)) {
        m.t = 12;
        m.n++;
        m.r = null;
      }
    }
    if (m.t > 45 || m.n > 3) hadEnough(p);
  }
}
HOOK.sim.push(foeWatch);
HOOK.load.push(() => {
  const f = foeBrain;
  foeBrain = function (p, dt) {
    const m = FOES.get(p);
    if (m && !p.mad && (!PL.on || hyp(PL.x - p.x, PL.z - p.z) < 38)) p.mad = true;
    /* he calmed down while you were driving */ if (m && m.run && p.st !== 'down' && !CINE.S && hunt(p, m, dt)) return;
    f(p, dt);
  };
});

/* ---------- the opening of the whole game: about seventy seconds ---------- */
SCN.intro = {
  black: 1,
  place(S) {
    S.sky({ h: 17.72, rain: 0, cover: 0.18 });
    CINE.hide = true;
    S.go(-110, 60);
    SCORE.play('warm');
  },
  *run(S) {
    /* low over the water, up the long curve of Marine Drive */ S.cut(
      S.wide([-318, 34, 470], [-640, 6, -1250], {
        p2: [-226, 15, 130],
        l2: [-470, 12, -1150],
        d: 11.5,
        fov: 46,
        lin: 1,
        raw: 1,
        name: 'the bay',
      }),
    );
    yield 1.1;
    yield* S.say(
      'raghu',
      [
        'They say two crore people live in Mumbai. I have driven half of them. The other half still owe me change.',
        'कहते हैं मुंबई में दो करोड़ लोग रहते हैं। आधों को मैं टैक्सी में घुमा चुका हूँ। बाकी आधों पर मेरे छुट्टे बाकी हैं।',
        'म्हणतात मुंबईत दोन कोटी लोक राहतात. अर्ध्यांना मी टॅक्सीतून फिरवलंय. उरलेल्यांकडे माझे सुट्टे पैसे बाकी आहेत.',
      ],
      { vo: 1, gap: 0.7 },
    );
    yield* S.dip(() => {
      S.go(1000, -1640);
    });
    {
      const s = roadSpot(1000, -1640, 120, 4),
        F = spotAt(s.x, s.z, s.yaw);
      S.cut(
        S.wide(atH(F(3.6, -3), 1.55), atH(F(-1, 26), 3.2), {
          p2: atH(F(3.2, 3.5), 1.9),
          l2: atH(F(-1, 34), 3.4),
          d: 8,
          fov: 50,
          lin: 1,
          name: 'bazaar',
        }),
      );
    }
    yield 0.4;
    yield* S.say(
      'raghu',
      [
        'This city runs on two things. Cutting chai, and people who are already late.',
        'ये शहर दो चीज़ों पर चलता है। कटिंग चाय, और वो लोग जो पहले ही लेट हो चुके हैं।',
        'हे शहर दोनच गोष्टींवर चालतं. कटिंग चहा, आणि आधीच उशीर झालेली माणसं.',
      ],
      { vo: 1, gap: 0.6 },
    );
    yield* S.dip(() => {
      S.go(1046, -470);
    });
    S.cut(
      S.wide([1016, 1.5, -428], [1084, 19, -520], { p2: [1022, 2.3, -446], l2: [1092, 23, -522], d: 8, fov: 52, lin: 1, name: 'csmt' }),
    );
    yield 0.3;
    yield* S.say(
      'raghu',
      [
        'And when you are late in Mumbai, you do not look at the sky. You look for black and yellow.',
        'और जब मुंबई में देर हो रही हो, तो आदमी आसमान नहीं देखता। काला-पीला रंग ढूँढता है।',
        'आणि मुंबईत उशीर झाला की माणूस आभाळाकडे बघत नाही. काळा-पिवळा रंग शोधतो.',
      ],
      { vo: 1, gap: 0.6 },
    );
    /* the third thing: a hand held out for money, at a fruit cart by the Gateway */
    yield* S.dip(() => {
      S.go(910, 1345);
      S.set(906, 1333, 5);
      const F = spotAt(905, 1330, 0.8),
        h = S.cast('hawker', ...F(-0.3, 1.25), 0.8 + PI / 2 + 0.3),
        b = S.cast('sandy', ...F(0.95, 1.55), 0.8 - PI / 2),
        c = S.cast('boy1', ...F(1.9, 2.3), 0.8 - PI / 2 - 0.4);
      h.look = b;
      b.look = h;
      c.look = h;
      h.hold('R', 'cash', 'chest');
      b.anim = 'idle2';
      S.mk = F;
    });
    {
      const h = S.A.hawker,
        b = S.A.sandy,
        F = S.mk,
        q = F(2.4, 9.5);
      S.cut(
        S.wide([938, 5.2, 1362], [905, 1.6, 1330], { p2: [930, 3.2, 1354], l2: [905, 1.4, 1331], d: 5, fov: 40, name: 'gateway plaza' }),
      );
      yield 0.2;
      const P = SUBS.show(
        'raghu',
        [
          'These days there is a third thing. Hafta. Somebody always comes to collect it.',
          'आजकल एक तीसरी चीज़ भी है। हफ़्ता। वसूलने के लिए कोई न कोई आ ही जाता है।',
          'हल्ली तिसरी गोष्टही आहे. हप्ता. वसूल करायला कोणी ना कोणी येतंच.',
        ],
        { vo: 1 },
      );
      yield 2.6;
      h.g('give', { d: 2.4 });
      S.cut(S.two(h, b, { d: 1.7, fov: 30, side: 1, dof: 0.8 }));
      yield 0.9;
      b.g('take', { d: 1.3 });
      yield 0.5;
      h.hold('R', null);
      b.hold('R', 'cash', 'chest');
      S.sfx('paper');
      yield Math.max(1.4, P.dur - 4.2);
      b.g('pat', { d: 1.2 });
      yield 0.8;
    }
    /* Arjun, and the love of his life */
    yield* S.dip(() => {
      S.go(-100, -186);
      cabWash(S);
    });
    {
      const r = S.A.raghu,
        v = S.v;
      S.cut(
        S.wide(inCar(v, 0.55, 1.62, 2.55), inCar(v, -0.62, 0.96, 1.02), {
          p2: inCar(v, 0.3, 1.52, 2.35),
          d: 5,
          fov: 34,
          dof: 0.9,
          foc: inCar(v, -0.6, 0.98, 1.05),
          name: 'the cloth',
        }),
      );
      S.sfx('wipe');
      S.later(1.3, () => SFX('wipe'));
      yield 0.5;
      const P = SUBS.show(
        'raghu',
        [
          'But every evening the rain stops, the sun goes down into the sea, and I wash her face. Rani. Thirty-one years old, and she still starts on the second try.',
          'पर हर शाम बारिश रुकती है, सूरज समंदर में उतरता है, और मैं इसका मुँह धोता हूँ। रानी। उम्र इकतीस साल, और आज भी दूसरी कोशिश में स्टार्ट।',
          'पण रोज संध्याकाळी पाऊस थांबतो, सूर्य समुद्रात उतरतो, आणि मी हिचं तोंड धुतो. राणी. वय एकतीस, आणि अजूनही दुसऱ्या फटक्यात चालू.',
        ],
        { vo: 1 },
      );
      yield 3.6;
      S.cut(
        S.wide(inCar(v, 2.75, 1.42, 1.9), r, { p2: inCar(v, 2.45, 1.42, 1.7), d: 6, fov: 27, dof: 0.9, foc: r, low: 0.16, name: 'raghu' }),
      );
      S.later(0.8, () => SFX('wipe'));
      yield Math.max(3, P.dur - 3.4);
      r.g('pat', { d: 1.5 });
      yield 1;
    }
    /* the title over the sea */ SCORE.play('theme');
    {
      const v = S.v,
        a = inCar(v, -5.4, 1.5, -2.6),
        b = inCar(v, -4.7, 1.3, -1.9);
      S.cut(S.wide(a, inCar(v, 3.4, 1.75, 3.4), { p2: b, l2: inCar(v, 3.4, 1.9, 3.4), d: 7, fov: 46, name: 'title' }));
    }
    yield 0.7;
    CARD.title(true);
    yield 4.6;
    CARD.title(false);
    yield 1.0;
  },
  end(S) {
    CARD.title(false);
    CINE.fade = 1;
  },
};
/* Arjun at the kerb of Marine Drive with a cloth and a bucket */
function cabWash(S) {
  const v = (S.v = ensureTaxi());
  placeTaxiStart();
  S.park(v, v.x, v.z, v.yaw);
  v.ai = 'mine';
  v.lights = 0;
  CINE.hide = false;
  const m = toWorld(v, -1.04, 1.08),
    r = S.hero(m[0], m[1], v.yaw + PI / 2),
    b = toWorld(v, -1.5, 2.3);
  S.set(v.x, v.z, 6);
  r.look = inCar(v, -0.5, 0.95, 1.1);
  r.hold('R', 'cloth').g('wipe', { y: 0.985, bend: 0.3 });
  S.prop('bucket', b[0], b[1]);
  return r;
}

/* ---------- 1  BOHNI: the first money of the day ---------- */
SCN.m1_open = {
  place(S) {
    S.sky({ h: 17.72, rain: 0, cover: 0.18 });
    S.set(-55.6, -116.0, 3.6);
    cabWash(S);
    const t = S.cast('tai', -55.6, -116.0, -2.0);
    t.hold('R', 'phone').hold('L', 'ledger');
    t.look = [-70, 1.5, -122];
  },
  *run(S) {
    const r = S.A.raghu,
      t = S.A.tai,
      v = S.v;
    S.cut(
      S.wide(inCar(v, 2.9, 1.35, 2.7), r, {
        p2: inCar(v, 2.5, 1.38, 2.3),
        d: 8,
        fov: 30,
        dof: 0.7,
        foc: r,
        low: 0.22,
        name: 'raghu washes',
      }),
    );
    S.card();
    yield 1.0;
    S.sfx('ring', ['phone rings', 'फ़ोन की घंटी', 'फोनची रिंग']);
    yield 1.0;
    r.drop('wipe');
    r.look = undefined;
    yield 0.5;
    /* he turns to the road, with Rani and the sea behind him */ r.hold('R', 'phone');
    r.face = v.yaw - PI / 2 - 0.3;
    r.look = inCar(v, -9, 1.7, 2);
    yield 0.5;
    yield* S.say(
      'tai',
      [
        'Arjun! The rain has stopped, half the city is standing on the footpath, and you are washing that car again?',
        'अर्जुन! बारिश रुक गई, आधा शहर फुटपाथ पर खड़ा है, और तू फिर वो गाड़ी धो रहा है?',
        'अर्जुन! पाऊस थांबला, अर्धं शहर फुटपाथवर उभं आहे, आणि तू परत ती गाडी धुतोयस?',
      ],
      { shot: S.close(t, null, { d: 1.75, ang: 0.42, fov: 25 }) },
    );
    yield* S.say('raghu', ['Do not call her a car, Tai. She is family.', 'गाड़ी मत बोलो ताई। घर की है।', 'गाडी म्हणू नका ताई. घरातली आहे ती.'], {
      shot: S.close(r, null, { d: 1.7, ang: 0.55, fov: 24 }),
      g: 'wobble',
    });
    yield* S.say(
      'tai',
      [
        'Then tell your family her first fare is waiting. A journalist, outside Churchgate station. Go, do your bohni.',
        'तो अपनी घरवाली को बोल, पहली सवारी खड़ी है। एक पत्रकार मैडम, चर्चगेट स्टेशन के बाहर। जा, बोहनी कर।',
        'मग तुझ्या घरातलीला सांग, पहिली सवारी उभी आहे. पत्रकार मॅडम, चर्चगेट स्टेशनबाहेर. जा, बोहनी कर.',
      ],
      { shot: S.close(t, null, { d: 1.5, ang: 0.35, fov: 24 }), g: 'nod' },
    );
    yield* S.say(
      'raghu',
      [
        'Bohni. The first money of the day. Take it with a smile, and the whole day smiles back.',
        'बोहनी। दिन की पहली कमाई। हँस के लो, तो सारा दिन हँसता है।',
        'बोहनी. दिवसाची पहिली कमाई. हसत घेतली, की अख्खा दिवस हसतो.',
      ],
      { shot: S.close(r, null, { d: 1.45, ang: 0.5, fov: 25 }) },
    );
    r.hold('R', null);
    {
      const q = inCar(v, -0.35, 0, v.S.hl + 0.62);
      r.put(q[0], q[2], v.yaw + PI + 0.25);
      r.look = inCar(v, 0, 1.0, 0.9);
    }
    S.cut(
      S.wide(inCar(v, -3.9, 1.35, 3.9), inCar(v, 0.15, 1.08, 0.9), { p2: inCar(v, -3.5, 1.22, 3.5), d: 4, fov: 42, name: 'come on, Rani' }),
    );
    yield 0.3;
    r.g('pat', { d: 1.3, y: 0.98 });
    yield 1.4;
  },
  end(S) {
    const v = ensureTaxi();
    if (PL.on) exitVehicle(true);
    placeTaxiStart();
    S.park(v, v.x, v.z, v.yaw);
    v.ai = 'mine';
    v.lights = 0.5;
    v.hp = Math.max(v.hp, 90);
    const q = toWorld(v, -1.6, -0.6);
    placePlayer(q[0], q[1], v.yaw + 0.5);
    S.yaw = v.yaw + 0.35;
    if (!cineOff()) UI.hint('{move} jog   {run} sprint   {jump} jump   {hit} hit   {act} pick up   {enter} drive   {map} map');
  },
};
SCN.m1_pick = {
  place(S, c) {
    const { s, w } = churchKerb(),
      v = (S.v = PL.on || c.cab);
    S.park(v, s.x, s.z, s.yaw);
    if (v === PL.on) {
      S.hero();
      v.lights = 1;
    }
    S.set(w[0], w[1], 4.6);
    const F = spotAt(w[0], w[1], w[2]),
      m = c.me && CINE.all.has(c.me) ? S.use('meera', c.me) : S.cast('meera', ...F(-4.6, -0.25), w[2]);
    m.anim = null;
    m.look = undefined;
    m.put(...F(-4.6, -0.25), w[2]);
    m.hold('R', 'phoneR', 'read');
    S.F = F;
  },
  *run(S, c) {
    const v = S.v,
      m = S.A.meera,
      r = S.A.raghu || S.hero(),
      h = v.S;
    S.cut(S.wide(inCar(v, 0.85, 1.5, 5.7), m, { fov: 34, dof: 0.3, foc: m, low: 0.1, name: 'meera at the kerb' }));
    const d = toWorld(v, h.hw + 0.5, h.drv[2] - 0.7);
    m.hold('R', null);
    m.g('cheer', { d: 1.3 });
    yield 0.9;
    m.walk(d[0], d[1], { sp: 1.7, yaw: v.yaw - PI / 2 });
    r.look = m;
    yield* S.until(S.there(m), 4);
    S.sfx('door');
    yield 0.25;
    m.ride(v, 'bl');
    S.cut(S.car(v, [0.05, 1.03, h.hl + 1.0], [0.0, 1.11, -0.3], { fov: 21, dof: 0.35, foc: r, name: 'windscreen' }));
    S.sfx('door');
    yield 0.5;
    yield* S.say(
      'meera',
      [
        'A real taxi! At last. Four app cabs looked at the water on the road and cancelled.',
        'असली टैक्सी! आखिर मिली। चार ऐप वाली गाड़ियों ने सड़क का पानी देखा और कैंसल कर दिया।',
        'खरी टॅक्सी! एकदाची मिळाली. चार अ‍ॅपवाल्या गाड्यांनी रस्त्यावरचं पाणी बघून कॅन्सल केलं.',
      ],
      { stay: 1 },
    );
    yield* S.say(
      'raghu',
      [
        'The app knows where the road is, madam. I know where the potholes are.',
        'ऐप को सड़क पता है, मैडम। मुझे गड्ढे पता हैं।',
        'अ‍ॅपला रस्ता माहीत असतो, मॅडम. मला खड्डे माहीत आहेत.',
      ],
      { shot: S.car(v, [0.42, 1.06, h.hl + 0.2], r, { fov: 19, dof: 0.9, foc: r, low: 0.03, name: 'driver' }), g: 'wobble' },
    );
    m.look = inCar(v, 0.05, 1.28, 2.2);
    yield* S.say(
      'meera',
      [
        'Flora Fountain first, two minutes. Then the Gateway. And I am in no mood for the scenic route.',
        'पहले फ्लोरा फाउंटन, दो मिनट। फिर गेटवे। और घुमा-फिरा के ले जाने का मूड नहीं है मेरा।',
        'आधी फ्लोरा फाउंटन, दोन मिनिटं. मग गेटवे. आणि मला फिरवून नेऊ नका, मूड नाही माझा.',
      ],
      { shot: S.car(v, [h.hw + 0.62, 1.13, h.drv[2] + 0.84], m, { fov: 23, dof: 0.9, foc: m, low: 0.04, name: 'back seat' }) },
    );
    m.look = undefined;
    r.g('meter', { d: 1 });
    yield* S.say('raghu', ['By the meter, madam. Always by the meter.', 'मीटर से, मैडम। हमेशा मीटर से।', 'मीटरनेच, मॅडम. नेहमी मीटरने.'], {
      shot: S.car(v, [0.05, 1.03, h.hl + 1.0], [0.0, 1.11, -0.3], {
        p2: [0.03, 1.03, h.hl + 0.75],
        d: 4,
        fov: 21,
        dof: 0.35,
        foc: r,
        name: 'windscreen',
      }),
    });
  },
  end(S, c) {
    c.cab = PL.on || c.cab;
    let m = S.A.meera || c.me;
    if (!m || !CINE.all.has(m)) m = standIn('meera', PL.x, PL.z, 0);
    S.keep(m);
    m.anim = null;
    m.ride(c.cab, 'bl');
    m.look = undefined;
    m.hold('R', null);
    c.me = m;
  },
};
SCN.m1_flora = {
  place(S, c) {
    const { s, w } = paperKerb(),
      v = (S.v = PL.on);
    S.park(v, s.x, s.z, s.yaw);
    S.hero();
    const F = (S.F = spotAt(w[0], w[1], w[2]));
    S.set(...F(1.6, -0.3), 4.4);
    const m = S.use('meera', c.me);
    m.unseat();
    m.put(...F(0.2, 0.5), w[2] + PI / 2);
    const e = S.cast('editor', ...F(3.1, -0.75), w[2] - 0.9);
    e.hold('L', 'paper', 'chest');
    m.hold('R', 'envelope');
  },
  *run(S) {
    const m = S.A.meera,
      e = S.A.editor,
      r = S.A.raghu,
      v = S.v,
      F = S.F;
    r.look = m;
    m.walk(...F(2.05, -0.35), { sp: 1.6, yaw: Math.atan2(e.x - F(2.05, -0.35)[0], e.z - F(2.05, -0.35)[1]) });
    {
      const q = F(5.6, 2.6);
      S.cut(S.wide([q[0], 1.65, q[1]], [F(1.6, -0.4)[0], 1.35, F(1.6, -0.4)[1]], { fov: 40, name: 'the paper' }));
    }
    yield* S.until(S.there(m), 3);
    m.turn(e);
    e.turn(m);
    m.g('give', { d: 1.6 });
    yield 0.5;
    m.hold('R', null);
    e.hold('R', 'envelope');
    e.g('take', { d: 1.0 });
    yield* S.say(
      'meera',
      [
        'Six crews, forty stalls, every name checked. Page one, sir.',
        'छह टोलियाँ, चालीस ठेले, हर नाम जाँचा हुआ। पहले पन्ने पर, सर।',
        'सहा टोळ्या, चाळीस टपऱ्या, प्रत्येक नाव तपासलेलं. पहिल्या पानावर, सर.',
      ],
      { to: 'editor', k: 'over' },
    );
    yield* S.say(
      'editor',
      [
        'Page one is an advertisement, Meera. A new tower. Sea view from every bathroom.',
        'पहले पन्ने पर इश्तहार है, मीरा। नया टावर। हर बाथरूम से समंदर का नज़ारा।',
        'पहिल्या पानावर जाहिरात आहे, मीरा. नवा टॉवर. प्रत्येक बाथरूममधून समुद्र दिसतो.',
      ],
      { to: 'meera', k: 'over', g: 'shrug' },
    );
    yield* S.say('meera', ['And the story?', 'और ख़बर?', 'आणि बातमी?'], { k: 'close' });
    yield* S.say(
      'editor',
      [
        'Page nine. If somebody stands up to them, page one. People like a hero with their tea.',
        'नौवें पन्ने पर। अगर कोई उनके सामने खड़ा हो जाए, तो पहले पर। लोगों को चाय के साथ हीरो चाहिए।',
        'नवव्या पानावर. कोणी त्यांच्यासमोर उभं राहिलं, तर पहिल्या. लोकांना चहासोबत हिरो लागतो.',
      ],
      { k: 'close' },
    );
    S.cut(S.two(m, e, { d: 2.6 }));
    m.g('shrug', { d: 1.1 });
    yield 0.9;
    m.walk(...F(0.1, 0.6), { sp: 1.7 });
    yield 1.0;
  },
  end(S, c) {
    let m = S.A.meera || c.me;
    if (!m || !CINE.all.has(m)) m = standIn('meera', PL.x, PL.z, 0);
    S.keep(m);
    m.hold('R', null);
    m.ride(PL.on || c.cab, 'bl');
    m.look = undefined;
    c.me = m;
  },
};
SCN.m1_end = {
  /* both of them out on the pavement beside Rani; up the road two boys have just finished with Kaka's stall */
  place(S, c) {
    const g = gateKerb(),
      v = (S.v = PL.on || c.cab);
    if (PL.on) exitVehicle(true);
    S.park(v, g.x, g.z, g.yaw);
    v.lights = 0.5;
    const P = (l, a) => toWorld(v, v.S.hw + l, a);
    S.set(...P(1.2, 0.4), 4.6);
    const a = P(0.8, 1.15),
      b = P(1.12, -0.25),
      r = S.hero(a[0], a[1], 0),
      m = S.use('meera', c.me);
    if (m.seat) m.unseat();
    m.put(b[0], b[1], 0);
    r.turn(m);
    m.turn(r);
    m.hold('R', 'cash', 'low');
    const k = S.cast('kaka', 899.9, 1351.9, 2.2);
    k.anim = 'wait';
    k.g('down');
    S.prop('shards', 900.5, 1352.5);
    S.prop('stoolP', 901.6, 1351.2, 0.4).q.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), PI / 2));
    S.things[S.things.length - 1].y += 0.16;
    const s = S.cast('sandy', 903.6, 1353.4, 1.4),
      d = S.cast('boy1', 902.6, 1354.6, 1.4);
    s.look = d.look = null;
    S.side = 1;
    S.sky({ h: Math.max(17.95, Math.min(18.3, DAY.h > 17 && DAY.h < 19 ? DAY.h : 18.05)), rain: 0, cover: 0.25 });
  },
  *run(S) {
    const m = S.A.meera,
      r = S.A.raghu,
      v = S.v,
      h = v.S;
    S.cut(
      S.wide(inCar(v, 5.0, 1.55, 3.6), inCar(v, 1.55, 1.25, 0.45), {
        p2: inCar(v, 4.4, 1.5, 3.2),
        d: 6,
        fov: 34,
        dof: 0.3,
        foc: r,
        see: [r, m],
        name: 'beside Rani',
      }),
    );
    yield 0.6;
    yield* S.say(
      'raghu',
      ['Ninety-four rupees, madam. Both stops.', 'चौरानवे रुपये, मैडम। दोनों स्टॉप मिला के।', 'चौऱ्याण्णव रुपये, मॅडम. दोन्ही थांबे मिळून.'],
      { stay: 1 },
    );
    m.g('give', { d: 1.5 });
    r.g('take', { d: 1.3 });
    S.later(0.8, () => {
      m.hold('R', null);
      r.hold('R', 'cash', 'low');
      SFX('coin');
    });
    yield 0.7;
    yield* S.say(
      'meera',
      [
        'Keep the change. You did not take one single shortcut through a gutter.',
        'छुट्टे रख लो। एक भी शॉर्टकट गटर से नहीं लिया तुमने।',
        'सुट्टे ठेवा. एकही शॉर्टकट गटारातून नाही घेतलात.',
      ],
      { k: 'over' },
    );
    r.hold('R', null);
    r.look = m.look = [900.4, 1.4, 1351.6];
    S.A.sandy.walk(916, 1356.5, { sp: 1.45 });
    S.A.boy1.walk(915, 1358, { sp: 1.4 });
    yield* S.say(
      'meera',
      [
        'That tea stall. Kaka. He has had visitors again.',
        'वो चाय की टपरी। काका। उनके यहाँ फिर मेहमान आए थे।',
        'ती चहाची टपरी. काका. त्यांच्याकडे परत पाहुणे आले होते.',
      ],
      {
        shot: S.wide([904.0, 1.5, 1362.6], [900.4, 1.0, 1351.6], {
          p2: [903.4, 1.42, 1360.6],
          d: 5,
          fov: 31,
          dof: 0.5,
          foc: S.A.kaka,
          name: 'the stall',
        }),
      },
    );
    m.look = r.look = undefined;
    yield* S.say(
      'meera',
      [
        'If anybody ever stops paying, call me. That, I will print.',
        'अगर कभी कोई देना बंद करे, तो मुझे फ़ोन करना। वो मैं ज़रूर छापूँगी।',
        'कधी कोणी देणं बंद केलं, तर मला फोन करा. ते मी नक्की छापेन.',
      ],
      { k: 'close' },
    );
    m.walk(...toWorld(v, 4.6, -4.5), { sp: 1.5 });
    S.cut(
      S.wide(inCar(v, 3.3, 1.6, -1.3), r, {
        p2: inCar(v, 2.7, 1.6, -0.7),
        d: 5,
        fov: 27,
        dof: 0.9,
        foc: r,
        low: 0.05,
        name: 'raghu thinks',
      }),
    );
    yield 0.6;
    r.look = [900.4, 1.4, 1351.6];
    yield 1.8;
  },
  end(S, c) {
    const m = S.A.meera || c.me;
    if (m && CINE.all.has(m)) {
      S.keep(m);
      if (m.seat) m.unseat();
      m.hold('R', null);
      m.drop();
      m.release();
    }
    c.me = null;
    if (S.v && !PL.on && VEHS.includes(S.v)) enterVehicle(S.v);
  },
};
STORY[0].act = 'Act one';
STORY[0].brief = 'First fare of the evening: take Meera from Churchgate to the Gateway.';
STORY[0].medal = ['Take Meera all the way without a single bump', () => MIS.bumps === 0];
STORY[0].par = 330;
STORY[0].run = function* () {
  const k = MIS.take(),
    c = {};
  if (k < 1) {
    /* the drawn opening (19v) stands in for the old 'intro' film; without it that film still runs */
    if (!MIS.seen && !cineOff()) {
      MIS.seen = true;
      if (typeof PROLOGUE === 'undefined' || window.NOPROLOGUE) yield* film('intro', c);
    }
    yield* film('m1_open', c);
    const t = ensureTaxi(),
      m = marker(t.x, t.z, { icon: 'M', label: 'Your taxi', r: 2.8 });
    UI.obj('Get in your taxi  {enter}');
    UI.setRoute(m);
    yield () => PL.on === t || isCab(PL.on);
    unmark(m);
    yield* say('tai', [
      'Follow the line on your map. And Arjun, no racing the buses.',
      'नक्शे पे जो लकीर है, उसके पीछे जा। और अर्जुन, बसों से रेस मत लगाना।',
      'नकाशावरच्या रेघेमागे जा. आणि अर्जुन, बसशी शर्यत नको लावूस.',
    ]);
    const { s, w } = churchKerb();
    c.me = standIn('meera', w[0], w[1], Math.atan2(s.x - w[0], s.z - w[1]));
    c.me.anim = 'fwave';
    yield* goto_(s.x, s.z, 'Churchgate station', { veh: 1, stop: 1, r: 4, obj: 'Pick up Meera at Churchgate' });
    yield* film('m1_pick', c);
    MIS.cp(1);
  } else {
    /* back to the last good moment: at the wheel, Meera behind you */ c.cab = ensureTaxi();
    if (PL.on !== c.cab) {
      if (PL.on) exitVehicle(true);
      enterVehicle(c.cab);
    }
    const { s } = k > 1 ? paperKerb() : churchKerb();
    Object.assign(c.cab, { x: s.x, z: s.z, yaw: s.yaw, vx: 0, vz: 0, v: 0, hp: 100 });
    PL.x = s.x;
    PL.z = s.z;
    populateReset();
    CAM.snap = true;
    c.me = standIn('meera', s.x, s.z, 0);
    c.me.ride(c.cab, 'bl');
  }
  const drive = function* (to, r, L) {
    const g = goto_(to.x, to.z, r.label, { veh: 1, stop: 1, r: 4.5, obj: r.obj }),
      q = g.next();
    let i = 0,
      w = 5;
    yield dt => {
      if (!cabOk(c.cab)) return (c.dead = true);
      w -= dt;
      if (w < 0 && i < L.length) ((w = SUBS.show(L[i][0], L[i][1]).dur + (L[i][2] || 1.1)), i++);
      return q.value(dt);
    };
    g.next();
    return c.dead ? { fail: 'The cab is finished' } : null;
  };
  if (k < 2) {
    const e = yield* drive(paperKerb().s, { label: 'Flora Fountain', obj: 'Stop at Flora Fountain' }, [
      ['meera', ['Do you pay hafta, bhaiya?', 'आप हफ़्ता देते हैं, भैया?', 'तुम्ही हप्ता देता, दादा?'], 0.4],
      ['raghu', ['Everybody pays, madam. It is like rain tax.', 'सब देते हैं, मैडम। बारिश का टैक्स समझ लो।', 'सगळेच देतात, मॅडम. पावसाचा कर समजा.']],
      [
        'meera',
        [
          'Six crews are squeezing every cabbie and chaiwala south of Grant Road.',
          'छह टोलियाँ ग्रांट रोड के दक्षिण में हर टैक्सीवाले और चायवाले को निचोड़ रही हैं।',
          'सहा टोळ्या ग्रँट रोडच्या दक्षिणेला प्रत्येक टॅक्सीवाल्याला आणि चहावाल्याला पिळतायत.',
        ],
        0.5,
      ],
      ['raghu', ['You are writing about it? And what happened?', 'आप इस पे लिख रही हैं? फिर क्या हुआ?', 'तुम्ही यावर लिहिताय? मग काय झालं?'], 0.3],
      ['meera', ['They moved my desk next to the toilet.', 'मेरी मेज़ टॉयलेट के पास लगा दी।', 'माझं टेबल टॉयलेटशेजारी हलवलं.']],
    ]);
    if (e) return e;
    yield* film('m1_flora', c);
    MIS.cp(2);
  }
  const e = yield* drive(gateKerb(), { label: 'Gateway of India', obj: 'Drive Meera to the Gateway' }, [
    ['raghu', ['Bad news, madam?', 'बुरी ख़बर, मैडम?', 'वाईट बातमी, मॅडम?'], 0.3],
    ['meera', ['No news. That is the bad news.', 'कोई ख़बर नहीं। वही बुरी ख़बर है।', 'बातमीच नाही. तीच वाईट बातमी.'], 1.4],
    [
      'meera',
      [
        'Everybody in this city knows who is robbing them. Nobody will say it first.',
        'इस शहर में सबको पता है कि कौन लूट रहा है। पहले कोई नहीं बोलता।',
        'या शहरात सगळ्यांना माहीत आहे कोण लुटतंय. पहिलं कोणी बोलत नाही.',
      ],
      0.5,
    ],
    [
      'raghu',
      [
        'First one to speak gets the first slap, madam.',
        'जो पहले बोलता है, पहला थप्पड़ वही खाता है, मैडम।',
        'जो पहिला बोलतो, पहिली चपराक त्यालाच, मॅडम.',
      ],
    ],
  ]);
  if (e) return e;
  yield* film('m1_end', c);
  return MIS.pay(220);
};

/* ---------- 2  HAFTA: fifty rupees a day for his own kettle ---------- */
const STALL = { x: 898, z: 1350 };
SCN.m2_open = {
  place(S) {
    S.sky({ h: Math.max(18.0, Math.min(18.6, DAY.h > 17 && DAY.h < 19 ? DAY.h : 18.2)), rain: 0, cover: 0.3 });
    S.set(901, 1351, 6.5);
    if (PL.on) {
      const v = PL.on;
      exitVehicle(true);
      S.park(v, 890.5, 1343, 0.1);
    }
    const k = S.cast('kaka', 899.55, 1348.25, 0.9),
      r = S.hero(900.55, 1349.1, 0.9 + PI);
    r.hold('R', 'glass');
    r.sip = 2.2;
    k.hold('L', 'kettle');
    k.turn(r);
    r.turn(k);
    S.prop('shards', 899.95, 1351.75);
    S.side = -1;
    const a = S.cast('sandy', 906.8, 1369.5, PI),
      b = S.cast('boy1', 908.2, 1370.2, PI),
      c = S.cast('boy2', 905.4, 1370.6, PI);
    for (const q of [a, b, c]) q.look = null;
  },
  *run(S) {
    const k = S.A.kaka,
      r = S.A.raghu,
      a = S.A.sandy,
      b = S.A.boy1,
      c = S.A.boy2,
      only = [k, r];
    S.other = q => (q === k ? r : q === r ? S.with || k : r);
    S.cut(
      S.wide([904.6, 1.75, 1344.9], [899.6, 1.25, 1349.4], {
        p2: [903.7, 1.6, 1345.7],
        l2: [899.9, 1.3, 1349.0],
        d: 6,
        fov: 38,
        name: 'the stall',
      }),
    );
    S.card();
    S.sfx('pour');
    yield 1.8;
    r.sip = 0;
    yield 0.8;
    yield* S.say(
      'kaka',
      [
        'Half sugar, extra ginger. Thirty years I have made it, and you still smell it first.',
        'आधी शक्कर, ज़्यादा अदरक। तीस साल से बना रहा हूँ, और तू आज भी पहले सूँघता है।',
        'अर्धी साखर, जास्त आलं. तीस वर्षं करतोय, आणि तू अजून आधी वास घेतोस.',
      ],
      { k: 'over' },
    );
    yield* S.say(
      'raghu',
      ['That is respect, Kaka. Who broke the glasses?', 'वो इज़्ज़त है, काका। ये गिलास किसने तोड़े?', 'आदर आहे तो, काका. हे ग्लास कोणी फोडले?'],
      { k: 'over' },
    );
    yield* S.say(
      'kaka',
      [
        'Causeway Boys. Fifty rupees a day now, for my own kettle. Protection, they say.',
        'कॉजवे बॉईज़। अब रोज़ के पचास, मेरी ही केतली के। बोलते हैं, प्रोटेक्शन।',
        'कॉजवे बॉईज. आता रोजचे पन्नास, माझ्याच किटलीचे. प्रोटेक्शन म्हणे.',
      ],
      { k: 'close' },
    );
    yield* S.say('raghu', ['Protection from what?', 'किससे प्रोटेक्शन?', 'कोणापासून प्रोटेक्शन?'], { k: 'close' });
    yield 0.25;
    yield* S.say('kaka', ['From them.', 'उन्हीं से।', 'त्यांच्यापासूनच.'], { k: 'close', gap: 0.3 });
    S.sfx('whistle', ['whistle', 'सीटी', 'शिट्टी']);
    a.walk(902.35, 1352.7, { sp: 1.7 });
    b.walk(903.9, 1352.9, { sp: 1.7 });
    c.walk(901.7, 1354.5, { sp: 1.7 });
    r.look = k.look = a;
    S.cut(S.wide([901.3, 0.75, 1350.9], a, { fov: 22, dof: 0.25, foc: a, low: 0.25, name: 'they come' }));
    yield 3.4;
    r.turn(a);
    k.turn(a);
    SCORE.play('tense');
    r.look = k.look = undefined;
    k.walk(898.9, 1348.3, { sp: 0.8, yaw: 0.6 });
    S.cut(S.wide([897.9, 1.62, 1347.1], a, { fov: 40, dof: 0.4, foc: a, low: 0.1, name: 'behind raghu' }));
    yield* S.until(S.there(a), 5);
    S.with = a;
    r.turn(a);
    a.turn(r);
    b.turn(r);
    c.turn(r);
    yield* S.say(
      'sandy',
      [
        'Kaka! Fifty. And three cutting, strong. We stand guard all day, no?',
        'काका! पचास। और तीन कटिंग, कड़क। पूरा दिन पहरा देते हैं ना हम?',
        'काका! पन्नास. आणि तीन कटिंग, कडक. दिवसभर पहारा देतो ना आम्ही?',
      ],
      { to: 'raghu', k: 'over', g: 'cheer', go: { d: 1 } },
    );
    yield* S.say(
      'raghu',
      [
        'The kettle is his. The corner is his. What are you guarding?',
        'केतली उनकी। कोना उनका। तुम क्या सँभाल रहे हो?',
        'किटली त्यांची. कोपरा त्यांचा. तुम्ही काय राखताय?',
      ],
      { to: 'sandy', k: 'over' },
    );
    /* he takes the glass out of Arjun's hand, tastes it, and lets it fall */ a.put(901.62, 1350.62);
    a.turn(r);
    a.walk(901.3, 1350.18, { sp: 1.0 });
    S.cut(S.two(r, a, { d: 1.7, fov: 32 }));
    yield 0.5;
    a.g('take', { d: 0.9 });
    yield 0.45;
    r.hold('R', null);
    a.hold('R', 'glass');
    a.sip = 0;
    yield 1.7;
    yield* S.say('sandy', ['Hm. Needs sugar.', 'हम्म। शक्कर कम है।', 'हं. साखर कमी आहे.'], { to: 'raghu', k: 'close' });
    a.g('toss', { d: 0.5 });
    yield 0.22;
    a.hold('R', null);
    S.sfx('smash', ['glass breaks', 'गिलास टूटता है', 'ग्लास फुटतो']);
    S.prop('shards', 901.62, 1349.78, 1.2);
    S.cut(
      S.wide([902.42, 0.46, 1349.02], [901.58, 0.2, 1349.8], {
        p2: [902.29, 0.42, 1349.14],
        d: 1.6,
        fov: 27,
        dof: 1.1,
        foc: [901.62, 0.16, 1349.78],
        raw: 1,
        name: 'the glass',
      }),
    );
    a.walk(901.75, 1351.0, { sp: 0.9 });
    a.turn(r);
    yield 1.15;
    yield* S.say(
      'sandy',
      [
        'Taxi-wala, this is between us and the chai. Drive on.',
        'टैक्सीवाले, ये हमारे और चाय के बीच की बात है। चल, निकल।',
        'टॅक्सीवाल्या, हे आमच्या आणि चहाच्या मधलं आहे. चल, सूट.',
      ],
      { to: 'raghu', k: 'over', g: 'jab' },
    );
    yield* S.say(
      'raghu',
      [
        'My meter is down, bhai. I am not going anywhere.',
        'मेरा मीटर डाउन है, भाई। मैं कहीं नहीं जा रहा।',
        'माझा मीटर डाऊन आहे, भाऊ. मी कुठेही जात नाही.',
      ],
      { to: 'sandy', shot: S.close(r, a, { d: 1.5, push: 0.12, fov: 23 }) },
    );
    yield 0.35;
  },
  end(S, c) {
    const at = [
      ['sandy', 902.35, 1352.9],
      ['boy1', 904.2, 1353.0],
      ['boy2', 901.6, 1355.0],
    ];
    placePlayer(900.6, 1349.4, 0.45);
    c.F = at.map(([id, x, z], i) => {
      const f = makeFoe(TURF[0], x, z, { hp: 34, arm: 0 });
      f.o = CAST[id].wear();
      if (!HUM.by[f.o.ty]) f.o.ty = 'youth';
      f.o.phone = 0;
      f.o.umb = f.o.prop = null;
      f.who = id;
      f.yaw = Math.atan2(PL.x - x, PL.z - z);
      f.mad = true;
      return f;
    });
    S.yaw = 0.45;
  },
};
/* caught beside his bike. What Arjun does with him now comes back in Colaba: 'go' or 'sorry' */
SCN.m2_caught = {
  firm: 1,
  place(S, c) {
    const q = c.S || { x: 922, z: 1389 },
      F = (S.F = spotAt(q.x, q.z, 2.4));
    if (c.S) {
      c.S.gone = true;
      const i = PEDS.indexOf(c.S);
      if (i >= 0) PEDS.splice(i, 1);
    }
    for (let i = PEDS.length - 1; i >= 0; i--)
      if (PEDS[i].foe && PEDS[i].st === 'down' && hyp(PEDS[i].x - q.x, PEDS[i].z - q.z) < 9) PEDS.splice(i, 1);
    S.sky({ h: clamp(DAY.h, 18.0, 18.7), rain: 0, cover: 0.3 });
    S.set(...F(0, 0.8), 5);
    const a = S.cast('sandy', ...F(0, 0), 2.4),
      r = S.hero(...F(0.15, 1.75), 2.4 + PI);
    a.anim = CLP('squat') ? 'squat' : 'crouch';
    r.hold('R', 'box');
    a.turn(r);
    r.turn(a);
    S.side = 1;
  },
  *run(S, c) {
    const a = S.A.sandy,
      r = S.A.raghu,
      F = S.F;
    S.cut(S.wide(atH(F(2.6, 2.6), 1.25), atH(F(0, 0.7), 0.95), { p2: atH(F(2.3, 2.3), 1.2), d: 5, fov: 40, name: 'caught' }));
    yield 0.8;
    yield* S.say(
      'sandy',
      [
        'Take it, take it! Only... if I go back empty, Rocky will break this hand also.',
        'ले लो, ले लो! बस... खाली हाथ गया, तो रॉकी ये हाथ भी तोड़ देगा।',
        'घे, घे! पण... रिकाम्या हाताने गेलो, तर रॉकी हाही हात मोडेल.',
      ],
      { shot: S.close(a, r, { d: 1.8, up: 0.22 }) },
    );
    yield* S.say(
      'raghu',
      [
        'You broke an old man’s glasses for fifty rupees.',
        'पचास रुपये के लिए एक बूढ़े आदमी के गिलास तोड़े तूने।',
        'पन्नास रुपयांसाठी एका म्हाताऱ्याचे ग्लास फोडलेस तू.',
      ],
      { shot: S.close(r, a, { d: 1.7, up: -0.18 }) },
    );
    yield* S.say('sandy', ['Four glasses, bhai. I counted.', 'चार गिलास, भाई। गिने थे मैंने।', 'चार ग्लास, भाऊ. मोजले होते मी.'], {
      shot: S.close(a, r, { d: 1.6, up: 0.18, push: 0.05 }),
    });
    S.cut(S.over(a, r, { off: 0.5 }));
    S.focus = a;
    const k = yield* S.choose(
      'sandy',
      ['What do you do with him?', 'इसका क्या करना है?', 'याचं काय करायचं?'],
      [
        [
          'go',
          ['Go home, Sandy. Stay away from the stall.', 'घर जा, सैंडी। टपरी से दूर रहना।', 'घरी जा, सँडी. टपरीपासून लांब राहा.'],
          ['He will not forget it', 'वो ये भूलेगा नहीं', 'तो हे विसरणार नाही'],
        ],
        [
          'sorry',
          [
            'Come and say sorry to Kaka. And sweep up the glass.',
            'चल, काका से माफ़ी माँग। और काँच भी साफ़ कर।',
            'चल, काकांची माफी माग. आणि काचाही झाड.',
          ],
          ['Neither will his friends', 'उसके दोस्त भी नहीं भूलेंगे', 'त्याचे मित्रही विसरणार नाहीत'],
        ],
      ],
    );
    yield* S.say(
      'raghu',
      k === 'go'
        ? ['Go home, Sandy. Stay away from the stall.', 'घर जा, सैंडी। टपरी से दूर रहना।', 'घरी जा, सँडी. टपरीपासून लांब राहा.']
        : [
            'Come and say sorry to Kaka. And sweep up the glass.',
            'चल, काका से माफ़ी माँग। और काँच भी साफ़ कर।',
            'चल, काकांची माफी माग. आणि काचाही झाड.',
          ],
      { shot: S.close(r, a, { d: 1.6, up: -0.12 }) },
    );
    a.anim = null;
    yield 0.5;
    if (k === 'go') {
      yield* S.say('sandy', ['You are a strange taxi-wala.', 'अजीब टैक्सीवाला है तू।', 'विचित्र टॅक्सीवाला आहेस तू.'], {
        shot: S.close(a, r, { d: 1.7 }),
        g: 'wobble',
      });
      a.walk(...F(-2.5, -6), { sp: 1.5 });
      S.cut(S.wide(atH(F(1.1, 3.6), 1.5), a, { fov: 38, name: 'he goes' }));
      yield 1.4;
    } else {
      yield* S.say('sandy', ['Sweep? In front of everybody?', 'झाड़ू? सबके सामने?', 'झाडू? सगळ्यांसमोर?'], {
        shot: S.close(a, r, { d: 1.7 }),
        g: 'shrug',
      });
      yield* S.say('raghu', ['You broke them in front of everybody.', 'तोड़े भी तो सबके सामने थे।', 'फोडलेस पण सगळ्यांसमोर.'], {
        shot: S.close(r, a, { d: 1.6 }),
      });
    }
  },
  end(S, c) {
    MIS.decide('sandy', (S.pick && S.pick.sandy) || (window.PICK && window.PICK.sandy) || 'go');
  },
};
SCN.m2_end = {
  place(S) {
    S.sky({ h: Math.max(18.2, Math.min(18.75, DAY.h > 17 && DAY.h < 19 ? DAY.h + 0.1 : 18.45)), rain: 0, cover: 0.3 });
    if (PL.on) exitVehicle(true);
    S.go(900.6, 1349.2);
    S.set(900.6, 1349.6, 6);
    const r = S.hero(900.5, 1349.2, 0.9 + PI),
      k = S.cast('kaka', 899.5, 1348.3, 0.9);
    r.hold('R', 'box');
    S.side = -1;
    k.turn(r);
    r.turn(k);
    if (MIS.flag.sandy === 'sorry') {
      S.prop('shards', 901.75, 1351.9, 1.2);
      const a = S.cast('sandy', 902.0, 1352.7, -2.6);
      a.g('down');
      a.look = null;
    }
  },
  *run(S) {
    const r = S.A.raghu,
      k = S.A.kaka;
    S.cut(S.two(k, r, { d: 2.4 }));
    yield 0.5;
    r.g('give', { d: 1.5 });
    yield 0.6;
    r.hold('R', null);
    k.hold('R', 'box');
    yield 0.3;
    yield* S.say(
      'kaka',
      [
        'Every coin is here. In thirty years nobody ever ran after a thief for me.',
        'एक-एक सिक्का है। तीस साल में मेरे लिए चोर के पीछे कोई नहीं दौड़ा।',
        'एकेक नाणं आहे. तीस वर्षांत माझ्यासाठी चोरामागे कोणी धावलं नाही.',
      ],
      { k: 'over' },
    );
    yield* S.say(
      'raghu',
      [
        'I was not running, Kaka. I was protecting my chai.',
        'मैं दौड़ नहीं रहा था, काका। अपनी चाय बचा रहा था।',
        'मी धावत नव्हतो, काका. माझा चहा वाचवत होतो.',
      ],
      { k: 'over', g: 'shrug' },
    );
    if (MIS.flag.sandy === 'sorry') {
      S.cut(S.wide([904.4, 1.45, 1354.6], S.A.sandy, { fov: 34, dof: 0.5, foc: S.A.sandy, low: 0.25, name: 'sandy sweeps' }));
      yield 0.6;
      yield* S.say(
        'kaka',
        [
          'He is sweeping under the bench also. Can we keep him till Diwali?',
          'ये तो बेंच के नीचे भी झाड़ू मार रहा है। दिवाली तक रख लें इसको?',
          'हा तर बाकाखालीही झाडतोय. दिवाळीपर्यंत ठेवूया का याला?',
        ],
        { to: 'raghu', stay: 1 },
      );
    }
    k.hold('R', null);
    k.walk(898.75, 1347.7, { sp: 1.1, yaw: -2.2 });
    S.cut(S.wide([902.4, 1.55, 1346.2], k, { fov: 34, dof: 0.4, foc: k, low: 0.2, name: 'under the counter' }));
    yield* S.until(S.there(k), 2.4);
    k.g('down', { d: 1 });
    yield 0.7;
    k.p.weapon = 'bat';
    k.walk(899.5, 1348.3, { sp: 1.1, yaw: 0.9 });
    yield* S.until(S.there(k), 2.4);
    k.turn(r);
    yield* S.say(
      'kaka',
      [
        'Nineteen eighty-three. Colaba, second eleven. I opened the batting with this.',
        'उन्नीस सौ तिरासी। कुलाबा, सेकंड इलेवन। इसी से ओपनिंग करता था मैं।',
        'एकोणीसशे त्र्याऐंशी. कुलाबा, सेकंड इलेव्हन. ह्याच बॅटने ओपनिंग करायचो मी.',
      ],
      { k: 'close', g: 'heart' },
    );
    yield* S.say('raghu', ['How many runs?', 'कितने रन बनाए?', 'किती रन काढले?'], { k: 'over' });
    yield* S.say('kaka', ['Never mind how many runs. It still swings straight.', 'रन छोड़। अभी भी सीधा घूमता है।', 'रनचं सोड. अजून सरळ फिरते.'], {
      k: 'over',
      g: 'no',
    });
    k.g('give', { d: 1.3 });
    yield 0.55;
    k.p.weapon = null;
    r.bat = true;
    S.sfx('thud');
    S.cut(S.two(r, k, { d: 2.2, side: 1 }));
    yield 0.9;
    S.sfx('buzz', ['phone buzzes', 'फ़ोन बजता है', 'फोन वाजतो']);
    r.bat = false;
    r.hold('L', null);
    r.hold('R', 'phone');
    r.turn(null);
    yield 0.5;
    yield* S.say(
      'tai',
      [
        'Arjun, did you hit a Causeway Boy? No, do not explain. The whole union is talking, and for once they are smiling.',
        'अर्जुन, तूने कॉजवे बॉय पे हाथ उठाया? नहीं, सफ़ाई मत दे। पूरी यूनियन बात कर रही है, और पहली बार हँस के।',
        'अर्जुन, तू कॉजवे बॉयवर हात उचललास? नको, स्पष्टीकरण नको. अख्खी युनियन बोलतेय, आणि पहिल्यांदाच हसत.',
      ],
      { vo: 1, phone: 1, shot: S.close(r, null, { d: 1.6, ang: 0.55, side: 1 }) },
    );
    yield* S.say('raghu', ['Tai, he spilled my tea.', 'ताई, उसने मेरी चाय गिराई।', 'ताई, त्याने माझा चहा सांडला.'], { stay: 1, g: 'wobble' });
    yield 0.4;
  },
  end(S) {
    PL.hasBat = true;
    PL.weapon = 'bat';
    UI.weapon();
    PL.hp = 100;
    if (hyp(PL.x - 900.6, PL.z - 1349.4) > 3 || PL.on) placePlayer(900.6, 1349.6, 0.8);
    S.yaw = 0.8;
  },
};
/* Sandy grabs the takings and runs for his bike, which will not start */
function runnerBrain(p, dt) {
  if (p.st === 'down' || p.stun > 0) {
    foeBrain(p, dt);
    return;
  }
  const R = p.run_;
  R.t += dt;
  /* held up on the way: past it, and after sixteen seconds he turns and fights where he is */ if ((R.ck = (R.ck || 0) + dt) > 1.2) {
    if (!R.kick && R.x !== undefined && hyp(p.x - R.x, p.z - R.z) < 0.8 && R.i < R.pts.length - 1) R.i++;
    R.ck = 0;
    R.x = p.x;
    R.z = p.z;
  }
  if (R.t > 16 && !R.kick) {
    p.brain = foeBrain;
    p.mad = true;
    return;
  }
  const [x, z] = R.pts[R.i],
    dx = x - p.x,
    dz = z - p.z,
    d = hyp(dx, dz),
    e = hyp(PL.x - p.x, PL.z - p.z);
  if (R.i >= R.pts.length - 1 && d < 1.2) {
    p.sp = damp(p.sp, 0, 9, dt);
    p.st = 'idle';
    p.yaw = dampA(p.yaw, R.yaw, 8, dt);
    R.kick = (R.kick || 0) + dt;
    if (R.kick > R.said * 2.2 + 0.3 && R.said < 3) {
      R.said++;
      SFX('start');
      if (R.said === 2) SUBS.show('sandy', ['Start, na! Start!', 'चालू हो ना! चल!', 'चालू हो ना! हो की!']);
    }
    if (e < 2.6 || R.kick > 7) {
      p.brain = foeBrain;
      p.mad = true;
      SUBS.show('sandy', ['All right, all right! Come on then!', 'अच्छा, अच्छा! आ जा फिर!', 'बरं, बरं! ये मग!']);
    }
    return;
  }
  if (d < 1.2) {
    R.i++;
    return;
  }
  p.sp = damp(p.sp, 4.9, 4, dt);
  p.st = 'walk';
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
  p.x += (dx / d) * p.sp * dt;
  p.z += (dz / d) * p.sp * dt;
  pushOut(p, 0.32);
  p.y = damp(p.y, Math.max(0, groundAt(p.x, p.z, p.y)), 14, dt);
}
STORY[1].act = 'Act one';
STORY[1].brief = 'The Causeway Boys want protection money from Kaka’s tea stall. Send them home.';
STORY[1].medal = ['Finish with more than half your health', () => MIS.low > 50];
STORY[1].par = 105;
STORY[1].run = function* () {
  const k = MIS.take(),
    c = {};
  if (k < 1) {
    yield* film('m2_open', c);
    MIS.cp(1);
  } else SCN.m2_open.end({}, c);
  const F = c.F;
  if (cineOff()) {
    F.forEach(p => {
      p.mad = false;
    });
    yield wait(8.4);
  }
  /* also after a skipped scene there is time to see who stands where */ F.forEach((p, i) => {
    matter(p, { free: q => q.brain === runnerBrain });
    p.cd = 1.3 + i * 0.6;
  });
  UI.obj('Send them home  {hit} hit  {block} block');
  const down = beaten,
    S = F[0];
  let away = false;
  yield dt => {
    const n = F.filter(down).length;
    if (!away && !down(S) && n >= 2) {
      /* the last one standing thinks of the money */ away = true;
      const b = newVeh('bike', 925, 1392, 0.5, { ai: 'parked', keep: true, lights: 0, sign: 0 });
      b.y0 = b.y = CURB;
      b.roll = b.stand = -0.16;
      VEHS.push(b);
      c.bike = b;
      S.hp = Math.min(S.hp, 24);
      S.run_ = {
        pts: [
          [904.5, 1362],
          [912, 1376],
          [923.9, 1391.6],
        ],
        i: 0,
        t: 0,
        said: 0,
        yaw: 1.9,
      };
      S.wind = S.rec = 0;
      S.brain = runnerBrain;
      S.box = new Actor('sandy', S);
      S.rootQ = null;
      S.box.h.R = { k: 'box', pose: 'low' };
      SUBS.show('kaka', [
        'The cash box! Arjun, he has my cash box!',
        'गल्ला! अर्जुन, वो मेरा गल्ला ले गया!',
        'गल्ला! अर्जुन, त्याने माझा गल्ला पळवला!',
      ]);
      c.m = marker(S.x, S.z, { icon: 'X', col: [1.8, 0.15, 0.1], label: 'Sandy', r: 1.4 });
      UI.setRoute(c.m, true);
    }
    if (c.m) {
      c.m.x = S.x;
      c.m.z = S.z;
      c.m.gy = undefined;
      UI.obj('Get the cash box back  ·  ' + Math.round(hyp(S.x - PL.x, S.z - PL.z)) + ' m');
    }
    /* walking away is allowed. Then Kaka pays, and it can be tried again */ c.far =
      hyp(PL.x - STALL.x, PL.z - STALL.z) > 95 ? (c.far || 0) + dt : 0;
    if (c.far > 6) return (c.left = true);
    return F.every(down);
  };
  if (S.box) {
    S.rootQ = null;
    CINE.all.delete(S.box);
    S.cine = null;
  }
  if (c.m) unmark(c.m);
  if (c.bike) c.bike.keep = false;
  if (c.left) return { fail: 'You left Kaka alone with them' };
  UI.obj('');
  SND.jingle('start');
  c.S = S;
  if (!cineOff()) yield wait(1.1);
  yield* film('m2_caught', c);
  yield* film('m2_end', c);
  if (MIS.pay(1)) UI.toast('Cricket bat unlocked  {swap} to switch');
  return MIS.pay(300);
};

/* ---------- 3  DABBA EXPRESS: four tiffins, one of them is dal ---------- */
const DABBA = () =>
  [
    [690, 285, 'Flora Fountain'],
    [1062, 250, 'Horniman Circle'],
    [1480, -120, 'Ballard Estate'],
    [1046, -470, 'CSMT'],
  ].map(d => {
    const s = roadSpot(d[0], d[1], 160, 4);
    return { x: s.x, z: s.z, yaw: s.yaw, n: d[2], w: sidewalkNear(s.x, s.z, 60) };
  });
SCN.m3_open = {
  place(S) {
    const s = roadSpot(LMK.churchgate.x + 34, LMK.churchgate.z + 24, 120, 5),
      /* a few steps down from the tree, between two stalls */ w = [300.3, 152.9, 1.711],
      F = (S.F = spotAt(w[0], w[1], w[2])),
      v = (S.v = ensureTaxi());
    if (PL.on && PL.on !== v) {
      const q = PL.on;
      exitVehicle(true);
      S.park(q, ...spotAt(s.x, s.z, s.yaw)(0, -9), s.yaw);
    } else if (PL.on) exitVehicle(true);
    S.park(v, s.x, s.z, s.yaw);
    v.ai = 'mine';
    S.sky({ h: Math.max(18.1, Math.min(18.8, DAY.h > 17 && DAY.h < 19 ? DAY.h : 18.3)), rain: 0, cover: 0.5 });
    S.set(...F(2, 0), 5);
    S.hero(...F(1.0, 0.15), w[2] + 2.2);
    S.cast('tai', ...F(2.75, 0.42), w[2] - 2.0).hold('L', 'ledger');
    S.cast('bhiku', ...F(2.1, -0.85), w[2]);
    S.prop('crate', ...F(3.6, -0.95), w[2]);
    const m = F(2.05, 0.05);
    for (const a of Object.values(S.A)) a.turn(m);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      t = S.A.tai,
      b = S.A.bhiku,
      F = S.F;
    {
      const q = F(-1.6, 3.6),
        l = F(2.2, -0.4);
      S.cut(
        S.wide([q[0], 1.75, q[1]], [l[0], 1.25, l[1]], { p2: atH(F(-0.9, 3.2), 1.62), d: 6, fov: 42, see: [r, t, b], name: 'churchgate' }),
      );
    }
    S.card();
    yield 1.7;
    yield* S.say(
      'bhiku',
      [
        'A hundred and thirty years, Tai, and never late. Not in flood, not in strike. Today the local is standing in water up to its knees.',
        'एक सौ तीस साल हो गए, ताई, कभी लेट नहीं हुए। न बाढ़ में, न हड़ताल में। और आज लोकल घुटने-घुटने पानी में खड़ी है।',
        'एकशे तीस वर्षं झाली, ताई, कधी उशीर नाही. ना पुरात, ना संपात. आणि आज लोकल गुडघाभर पाण्यात उभी आहे.',
      ],
      { to: 'tai', k: 'close', g: 'shrug' },
    );
    yield* S.say(
      'tai',
      [
        'Arjun has four wheels and no shame at red signals. How many dabbas?',
        'अर्जुन के पास चार पहिए हैं, और सिग्नल की शर्म नहीं। कितने डब्बे?',
        'अर्जुनकडे चार चाकं आहेत, आणि सिग्नलची लाज नाही. किती डबे?',
      ],
      { to: 'bhiku', k: 'close' },
    );
    yield* S.say(
      'bhiku',
      [
        'Four. Four offices, four hungry people. One is dal, and dal does not forgive corners.',
        'चार। चार दफ़्तर, चार भूखे। एक में दाल है, और दाल मोड़ माफ़ नहीं करती।',
        'चार. चार ऑफिसं, चार भुकेले. एकात डाळ आहे, आणि डाळ वळणं माफ करत नाही.',
      ],
      { to: 'raghu', k: 'over', g: 'jab' },
    );
    yield* S.say(
      'raghu',
      [
        'Dada, I have carried brides. I can carry dal.',
        'दादा, मैंने दुल्हनें पहुँचाई हैं। दाल भी पहुँचा दूँगा।',
        'दादा, मी नवऱ्या पोचवल्यात. डाळही पोचवीन.',
      ],
      { to: 'bhiku', k: 'over', g: 'heart' },
    );
    b.g('give', { d: 1.6 });
    b.hold('R', 'tiffin');
    S.cut(S.two(b, r, { d: 2.1 }));
    yield 0.75;
    b.hold('R', null);
    r.hold('R', 'tiffin');
    S.sfx('clink');
    yield 0.5;
    yield* S.say(
      'bhiku',
      [
        'Then go. Rice is like people. Cold, it only complains.',
        'तो निकल। चावल इंसान जैसा है। ठंडा हो जाए तो बस शिकायत करता है।',
        'मग निघ. भात माणसासारखा असतो. गार झाला की नुसता कुरकुरतो.',
      ],
      { to: 'raghu', k: 'close', g: 'nod' },
    );
  },
  end(S) {
    const v = ensureTaxi(),
      s = roadSpot(LMK.churchgate.x + 34, LMK.churchgate.z + 24, 120, 5);
    if (hyp(v.x - s.x, v.z - s.z) > 12 && v !== PL.on) {
      S.park(v, s.x, s.z, s.yaw);
      v.ai = 'mine';
    }
    if (!PL.on) {
      const F = spotAt(s.x, s.z, s.yaw),
        q = F(2.2, -0.2);
      placePlayer(q[0], q[1], s.yaw - PI / 2 + 0.3);
      S.yaw = s.yaw - 0.5;
    }
  },
};
/* Ballard Estate: an envelope, a black car, and a face from six years ago */
SCN.m3_mid = {
  place(S, c) {
    const d = c.D[2],
      F = (S.F = spotAt(...d.w.slice(0, 3)));
    const v = (S.v = PL.on);
    if (v) {
      exitVehicle(true);
      S.park(v, d.x, d.z, d.yaw);
      if (v === GAME.taxi) v.ai = 'mine';
    }
    S.set(...F(-1, 4), 8.5);
    const r = S.hero(...F(2.3, -0.2), d.w[2]);
    r.hold('R', 'tiffin');
    const u = (S.suv = newVeh('suv', 0, 0, 0, { ai: 'parked', keep: true, lights: 0.6, paint: srgb('#0c0c0e') }));
    S.park(u, ...F(-4.4, 7.6), d.yaw);
    VEHS.push(u);
    S.undo.push(() => {
      u.keep = false;
      u.gone = true;
      const i = VEHS.indexOf(u);
      if (i >= 0) VEHS.splice(i, 1);
    });
    const a = S.cast('rocky', ...F(-1.75, 8.35), 0),
      b = S.cast('vicky', ...F(-0.75, 8.75), 0);
    a.turn(b);
    b.turn(a);
    b.hold('R', 'envelope');
    r.look = a;
    S.sky({ h: Math.max(18.2, Math.min(18.9, DAY.h > 17 && DAY.h < 19 ? DAY.h : 18.5)), rain: 0, cover: 0.5 });
  },
  *run(S) {
    const r = S.A.raghu,
      a = S.A.rocky,
      b = S.A.vicky,
      F = S.F;
    S.other = q => (q === a ? b : a);
    SCORE.play('tense');
    {
      const q = F(3.5, -1.15);
      S.cut(S.wide([q[0], 1.78, q[1]], [F(-1.2, 8.4)[0], 1.35, F(-1.2, 8.4)[1]], { fov: 34, dof: 0.8, foc: a, name: 'over raghu' }));
    }
    yield 1.6;
    S.cut(S.close(r, null, { d: 1.6, ang: 0.4 }));
    yield 1.1;
    S.side = -1;
    b.g('give', { d: 1.7 });
    S.cut(S.two(a, b, { d: 2.2 }));
    yield 0.8;
    b.hold('R', null);
    a.hold('R', 'envelope');
    a.g('take', { d: 1 });
    S.sfx('paper');
    yield* S.say(
      'rocky',
      [
        'Six corners, counted. Tell your saheb the chai-wala is giving trouble.',
        'छह कोनों का हिसाब। अपने साहब को बोल, चायवाला नाटक कर रहा है।',
        'सहा कोपऱ्यांचा हिशोब. तुझ्या साहेबांना सांग, चहावाला त्रास देतोय.',
      ],
      { to: 'vicky', k: 'over' },
    );
    yield* S.say(
      'vicky',
      ['Not the chai-wala. The driver. I know him.', 'चायवाला नहीं। ड्राइवर। मैं उसे जानता हूँ।', 'चहावाला नाही. ड्रायव्हर. मी ओळखतो त्याला.'],
      { to: 'rocky', k: 'over' },
    );
    S.cut(S.close(b, null, { d: 1.5, ang: -0.2, push: 0.1 }));
    b.look = [r.x, 1.6, r.z];
    b.turn(r);
    yield 1.2;
    SCORE.play('sad');
    r.look = b;
    yield* S.say('raghu', ['Vicky?', 'विकी?', 'विकी?'], { shot: S.close(r, null, { d: 1.45, ang: 0.25, push: 0.045, fov: 23 }), gap: 0.5 });
    yield* S.say(
      'raghu',
      [
        'Six years he drove Rani by night and I drove her by day. We never once left the other an empty tank.',
        'छह साल रानी को रात में वो चलाता था, दिन में मैं। एक-दूसरे के लिए टंकी कभी खाली नहीं छोड़ी।',
        'सहा वर्षं राणीला रात्री तो चालवायचा, दिवसा मी. एकमेकांसाठी टाकी कधी रिकामी सोडली नाही.',
      ],
      { vo: 1, stay: 1, gap: 0.5 },
    );
    S.cut(S.wide(atH(F(-0.8, 12.4), 1.6), [S.suv.x, 1.1, S.suv.z], { fov: 40, name: 'they leave' }));
    a.walk(...F(-3.4, 8.7), { sp: 1.5 });
    b.walk(...F(-3.0, 9.5), { sp: 1.5 });
    S.sfx('door');
    yield 1.5;
  },
  end(S, c) {
    const v = S.v || c.cab;
    if (v && !v.gone && VEHS.includes(v) && !PL.on) {
      enterVehicle(v);
      v.vx = v.vz = v.v = 0;
    }
  },
};
SCN.m3_end = {
  place(S, c) {
    const d = c.D[3],
      F = (S.F = spotAt(...d.w.slice(0, 3))),
      v = PL.on;
    if (v) {
      exitVehicle(true);
      S.park(v, d.x, d.z, d.yaw);
      if (v === GAME.taxi) v.ai = 'mine';
    }
    S.set(...F(1, -2.6), 5);
    S.hero(...F(0.4, -2.2), 0).hold('R', 'tiffin');
    S.cast('bhiku', ...F(1.55, -2.55), 0);
    S.A.raghu.turn(S.A.bhiku);
    S.A.bhiku.turn(S.A.raghu);
    S.side = 1;
    S.sky({ h: Math.max(18.4, Math.min(19, DAY.h > 17 && DAY.h < 19 ? DAY.h : 18.7)), rain: 0, cover: 0.5 });
  },
  *run(S) {
    const r = S.A.raghu,
      b = S.A.bhiku;
    S.cut(S.two(r, b, { d: 2.7 }));
    r.g('give', { d: 1.4 });
    yield 0.8;
    r.hold('R', null);
    b.hold('L', 'tiffin', 'chest');
    S.sfx('clink');
    b.g('down', { d: 1.5 });
    yield 1.3;
    b.drop();
    yield* S.say(
      'bhiku',
      [
        'Not one drop spilled. You are wasted on a taxi.',
        'एक बूँद नहीं छलकी। टैक्सी में ज़ाया हो रहा है तू।',
        'एक थेंब सांडला नाही. टॅक्सीत वाया चाललायस तू.',
      ],
      { k: 'over', g: 'nod' },
    );
    yield* S.say(
      'raghu',
      [
        'Dada, you see every door in this city. Who sits behind the one in Ballard Estate?',
        'दादा, इस शहर का हर दरवाज़ा तुमने देखा है। बैलार्ड इस्टेट वाले के पीछे कौन बैठता है?',
        'दादा, या शहराचं प्रत्येक दार तुम्ही पाहिलंय. बॅलार्ड इस्टेटच्या त्या दारामागे कोण बसतं?',
      ],
      { k: 'over' },
    );
    yield* S.say(
      'bhiku',
      [
        'Navkinara Builders. Five tiffins a day, all of them sent back full. A man who does not finish his food, Arjun, is hungry for something else.',
        'नवकिनारा बिल्डर्स। रोज़ पाँच डब्बे, पाँचों भरे हुए वापस। जो आदमी खाना छोड़ दे, अर्जुन, उसे भूख किसी और चीज़ की है।',
        'नवकिनारा बिल्डर्स. रोज पाच डबे, पाचही भरलेले परत. जो माणूस जेवण टाकतो, अर्जुन, त्याला भूक दुसऱ्याच कशाची असते.',
      ],
      { k: 'close' },
    );
    S.cut(S.close(r, b, { d: 1.45, push: 0.08 }));
    yield 1.3;
    S.sfx('buzz', ['phone buzzes', 'फ़ोन बजता है', 'फोन वाजतो']);
    yield 0.7;
    yield* S.say(
      'tai',
      [
        'Arjun. Tonight, at the stand. Bring Kaka’s bat.',
        'अर्जुन। आज रात, स्टैंड पे। काका का बैट ले आना।',
        'अर्जुन. आज रात्री, स्टँडवर. काकांची बॅट घेऊन ये.',
      ],
      { vo: 1, phone: 1, stay: 1 },
    );
    yield 0.3;
  },
  end(S, c) {
    const d = c.D[3];
    if (!PL.on && hyp(PL.x - d.x, PL.z - d.z) > 12) placePlayer(d.w[0], d.w[1], d.w[2]);
    S.yaw = d.w[2] + 0.3;
  },
};
STORY[2].act = 'Act one';
STORY[2].brief = 'Four tiffins, four offices, before the food goes cold.';
STORY[2].medal = ['Deliver the last tiffin with 40 seconds to spare', () => MIS.left > 40];
STORY[2].par = 375;
STORY[2].run = function* () {
  const k = MIS.take(),
    c = { D: DABBA() },
    D = c.D;
  if (k < 1) {
    yield* film('m3_open', c);
    if (cineOff()) yield wait(5);
    MIS.cp(1);
    MIS.left = 0;
  }
  /* one clock for the round, set from the real length of the way; a checkpoint gives back at least a fair share */ let L = 0,
    x = PL.x,
    z = PL.z;
  for (let i = Math.max(0, k - 1); i < 4; i++) {
    const r = findRoute(x, z, D[i].x, D[i].z);
    L += r ? r.len : 700;
    x = D[i].x;
    z = D[i].z;
  }
  let left = Math.max(k > 1 ? MIS.left || 0 : 0, L / 6.8 + 60) * (k > 1 ? 1 : tune.mission_time);
  MIS.left = left;
  const WHO = [
    [
      'clerk',
      [
        'Still hot? In this rain? You should be running the railways.',
        'अभी तक गरम? इस बारिश में? रेलवे तुम्हें चलानी चाहिए।',
        'अजून गरम? या पावसात? रेल्वे तुम्हीच चालवा.',
      ],
    ],
    [
      'officer',
      [
        'My mother will phone you, to ask if I finished it.',
        'मेरी माँ आपको फ़ोन करेगी, ये पूछने कि मैंने पूरा खाया या नहीं।',
        'माझी आई तुम्हाला फोन करेल, मी संपवलं का ते विचारायला.',
      ],
    ],
    [
      'guard',
      [
        'Fifth floor, Navkinara. Leave it with me. They never eat it anyway.',
        'पाँचवीं मंज़िल, नवकिनारा। यहीं छोड़ दो। वैसे भी खाते नहीं हैं वो लोग।',
        'पाचवा मजला, नवकिनारा. इथेच ठेवा. तसंही खात नाहीत ते लोक.',
      ],
    ],
  ];
  for (let i = Math.max(0, k - 1); i < 4; i++) {
    const d = D[i];
    let q = null;
    if (i < 3) {
      const F = spotAt(...d.w.slice(0, 3));
      q = standIn(WHO[i][0], ...F(1.3, 0.1), d.w[2]);
      q.anim = i === 1 ? 'fwait' : 'look';
    }
    const g = goto_(d.x, d.z, d.n, { stop: 1, r: 4.5 }),
      r = g.next();
    let fail = false;
    yield dt => {
      left -= dt;
      MIS.left = left;
      UI.obj('Tiffin ' + (i + 1) + ' of 4 to ' + d.n + '  ·  ' + fmtT(left));
      if (left < 0) {
        fail = true;
        return true;
      }
      return r.value(dt);
    };
    g.next();
    if (fail) {
      if (q) q.leave();
      return { fail: 'The food went cold' };
    }
    SND.jingle('money');
    if (i === 2) {
      c.cab = PL.on;
      if (q) q.leave();
      q = null;
      yield* film('m3_mid', c);
    }
    if (q) {
      q.anim = null;
      q.g('take', { d: 1.4 });
      q.hold('R', 'tiffin');
      SUBS.show(WHO[i][0], WHO[i][1]);
      MIS.world.push({ a: q, t: 7 });
    }
    UI.toast(d.n + ': delivered hot');
    MIS.cp(i + 2);
  }
  yield* film('m3_end', c);
  return MIS.pay(600);
};

/* ---------- 4  ADDA: a corner of their own ---------- */
SCN.m4_open = {
  /* the taxi stand off Marine Drive, late: five people round one bulb */
  place(S, c) {
    c.back = [PL.x, PL.z, PL.yaw, PL.on];
    if (PL.on) exitVehicle(true);
    CINE.hide = false;
    S.sky({ h: 21.2, rain: 0, cover: 0.35 });
    S.go(-55, -116.2);
    S.set(-55, -116, 6.5);
    const t = S.cast('tai', -55.4, -116.9, 0.2),
      r = S.hero(-56.6, -115.5, 1.6),
      k = S.cast('kaka', -54.0, -116.3, -1.2),
      s = S.cast('salim', -54.35, -114.95, -2.2),
      p = S.cast('pinto', -55.7, -114.45, 2.9);
    t.hold('L', 'ledger');
    r.bat = true;
    const m = [-55.3, -115.7];
    for (const a of [t, r, k, s, p]) a.turn(m);
    k.hold('R', 'glass');
    p.hold('R', 'glass');
    S.side = 1;
    const v = ensureTaxi();
    S.taxi0 = [v.x, v.z, v.yaw];
    S.park(v, -62.5, -112.6, -1.68);
    v.ai = 'mine';
    v.lights = 0;
  },
  *run(S) {
    const t = S.A.tai,
      r = S.A.raghu,
      k = S.A.kaka,
      s = S.A.salim,
      p = S.A.pinto;
    S.cut(S.wide([-59.6, 2.1, -111.2], [-54.9, 1.15, -116.0], { p2: [-58.8, 1.8, -112.0], d: 7, fov: 40, name: 'the stand' }));
    S.card();
    SCORE.play('warm');
    yield 1.7;
    yield* S.say(
      'tai',
      [
        'Fifty from every cab. Sixty from every stall. Every day, for eleven years.',
        'हर टैक्सी से पचास। हर ठेले से साठ। रोज़, ग्यारह साल से।',
        'प्रत्येक टॅक्सीमागे पन्नास. प्रत्येक गाड्यामागे साठ. रोज, अकरा वर्षं.',
      ],
      { to: 'salim', k: 'close' },
    );
    yield* S.say(
      'salim',
      [
        'That is a flat in Cuffe Parade, Tai. With a swimming pool.',
        'इतने में तो कफ परेड में फ्लैट आ जाता, ताई। स्विमिंग पूल वाला।',
        'एवढ्यात कफ परेडला फ्लॅट आला असता, ताई. स्विमिंग पूलवाला.',
      ],
      { to: 'tai', k: 'close' },
    );
    yield* S.say('pinto', ['I cannot even swim.', 'मुझे तो तैरना भी नहीं आता।', 'मला तर पोहताही येत नाही.'], {
      to: 'salim',
      k: 'close',
      g: 'shrug',
    });
    yield* S.say(
      'tai',
      [
        'Their corner is in Colaba. Tonight we go and stand on it. Nobody carries a knife. We stand there, and we do not move.',
        'उनका अड्डा कुलाबा में है। आज रात हम वहाँ जाकर खड़े होंगे। चाकू कोई नहीं लाएगा। बस खड़े रहेंगे, और हिलेंगे नहीं।',
        'त्यांचा अड्डा कुलाब्यात आहे. आज रात्री आपण तिथे जाऊन उभं राहायचं. चाकू कोणी आणायचा नाही. नुसतं उभं राहायचं, आणि हलायचं नाही.',
      ],
      { to: 'raghu', k: 'over', g: 'jab' },
    );
    yield* S.say('raghu', ['And if they move us?', 'और अगर उन्होंने हिलाया तो?', 'आणि त्यांनी हलवलं तर?'], { to: 'tai', k: 'over' });
    yield* S.say('kaka', ['What do you think the bat is for?', 'तो बैट किसलिए दिया है?', 'मग बॅट कशाला दिलीय?'], { to: 'raghu', k: 'close' });
    yield 0.3;
    /* and there they stand */ yield* S.dip(() => {
      const T = TURF[0],
        c = S.ctx;
      for (const id of ['tai', 'kaka', 'salim', 'pinto']) {
        S.A[id].leave();
        S.own.splice(S.own.indexOf(S.A[id]), 1);
        delete S.A[id];
      }
      S.go(T.ax, T.az);
      S.sky({ h: 21.4, rain: 0, cover: 0.35 });
      const F = (S.F = spotAt(T.ax, T.az, T.yaw));
      S.set(...F(9, 0), 7);
      const f = (l, a) => F(l, a);
      S.hero(...f(13.5, 0.1), T.yaw - PI / 2).bat = true;
      if (MIS.flag.sandy === 'go') {
        const a = S.cast('sandy', ...f(7.0, 2.9), T.yaw + PI / 2);
        a.walk(...f(10.4, 2.35), { sp: 1.2 });
        a.look = S.A.raghu;
      }
      S.cast('salim', ...f(13.9, 1.0), T.yaw - PI / 2);
      S.cast('pinto', ...f(13.8, -0.85), T.yaw - PI / 2);
      for (const a of Object.values(S.A))
        if (a.id !== 'sandy')
          a.walk(...f(8.6 + (a.id === 'raghu' ? -0.4 : 0), a.id === 'raghu' ? 0.1 : a.id === 'salim' ? 1.05 : -0.9), { sp: 1.35 });
      SCORE.play('tense');
    });
    {
      const F = S.F,
        q = F(5.0, 0.15),
        r = S.A.raghu,
        s = S.A.salim,
        p = S.A.pinto;
      S.cut(S.wide([q[0], 0.85, q[1]], r, { fov: 36, dof: 0.25, foc: r, low: 0.2, name: 'three abreast' }));
      yield 2.4;
      yield* S.say('pinto', ['There are only three of them.', 'तीन ही तो हैं।', 'तिघंच तर आहेत.'], {
        to: 'salim',
        shot: S.close(p, null, { d: 1.6, ang: 0.35 }),
      });
      yield* S.say('salim', ['Three that we can see.', 'तीन जो दिख रहे हैं।', 'तिघं, जे दिसतायत.'], {
        to: 'pinto',
        shot: S.close(s, null, { d: 1.6, ang: -0.35 }),
      });
      const a = S.A.sandy;
      if (a) {
        a.turn(r);
        r.turn(a);
        r.look = a;
        yield* S.say(
          'sandy',
          [
            'Taxi-wala. I told two of them their mother is ill. I was never here.',
            'टैक्सीवाले। दो को बोल दिया कि उनकी माँ बीमार है। मैं यहाँ था ही नहीं।',
            'टॅक्सीवाल्या. दोघांना सांगितलं आई आजारी आहे म्हणून. मी इथे नव्हतोच.',
          ],
          { to: 'raghu', shot: S.close(a, r, { d: 1.7 }) },
        );
        a.walk(...F(17, 2.2), { sp: 1.7 });
        yield 0.8;
      } else if (MIS.flag.sandy === 'sorry')
        yield* S.say(
          'raghu',
          [
            'And one of them had to sweep a floor because of me.',
            'और उनमें से एक ने मेरी वजह से झाड़ू मारी है।',
            'आणि त्यातल्या एकाने माझ्यामुळे झाडू मारलीय.',
          ],
          { to: 'salim', shot: S.close(r, null, { d: 1.6, ang: 0.4 }) },
        );
    }
  },
  end(S, c) {
    const T = TURF[0],
      F = spotAt(T.ax, T.az, T.yaw),
      b = c.back;
    if (S.moved && S.taxi0) {
      const v = ensureTaxi();
      S.park(v, ...S.taxi0);
      v.ai = 'mine';
    }
    const q = F(8.2, 0.1);
    if (b && b[3] && VEHS.includes(b[3])) {
      const r = roadSpot(...F(16, 0), 60, 5);
      S.park(b[3], r.x, r.z, r.yaw);
    }
    if (S.moved || PL.on) placePlayer(q[0], q[1], T.yaw - PI / 2);
    S.yaw = T.yaw - PI / 2;
  },
};
SCN.m4_mid = {
  place(S) {
    const T = TURF[0],
      F = (S.F = spotAt(T.ax, T.az, T.yaw)),
      s = roadSpot(...F(2, 0), 60, 4);
    if (PL.on) exitVehicle(true);
    S.set(...F(1.5, 1.5), 7);
    S.p0 = [PL.x, PL.z, PL.yaw];
    S.hero(...F(2.4, 0.3), T.yaw).bat = true;
    const R = spotAt(s.x, s.z, s.yaw),
      u = (S.suv = newVeh('suv', ...R(0, -26), s.yaw, {
        ai: 'parked',
        keep: true,
        lights: 1,
        paint: srgb('#0c0c0e'),
        driver: srgb('#23262c'),
      }));
    S.park(u, ...R(0.2, -26), s.yaw);
    VEHS.push(u);
    S.R = R;
    S.undo.push(() => {
      u.keep = false;
      const i = VEHS.indexOf(u);
      if (i >= 0) VEHS.splice(i, 1);
    });
    const k = S.cast('rocky', ...R(0, -26), 0);
    k.ride(u, 'l');
  },
  *run(S) {
    const r = S.A.raghu,
      k = S.A.rocky,
      u = S.suv,
      done = S.drive(u, [S.R(0.2, -10), S.R(0.3, 1.2)], 9);
    r.look = k;
    r.turn(k);
    S.cut(S.past(r, u, { fov: 33, name: 'black suv' }));
    SCORE.play('tense');
    yield* S.until(done, 5);
    yield 0.3;
    k.look = r;
    yield* S.say(
      'rocky',
      [
        'So much noise for one corner? Keep it tonight, taxi-wala. I will send you the bill.',
        'एक कोने के लिए इतना शोर? आज रख ले, टैक्सीवाले। बिल भेज दूँगा।',
        'एका कोपऱ्यासाठी एवढा आवाज? आज ठेव, टॅक्सीवाल्या. बिल पाठवतो.',
      ],
      { to: 'raghu', shot: S.car(u, [u.S.hw + 1.35, 1.42, u.S.drv[2] + 0.55], k, { fov: 27, dof: 1, foc: k, name: 'rocky' }) },
    );
    yield* S.say('raghu', ['Cash only, bhai. No credit.', 'नकद, भाई। उधार बंद है।', 'रोख, भाऊ. उधारी बंद.'], {
      to: 'rocky',
      shot: S.close(r, k, { d: 1.6 }),
    });
    S.sfx('squeal');
    u.cine = null;
    S.drive(u, [S.R(0.2, 14), S.R(0, 40)], 15, { stop: false });
    S.cut(S.wide(atH(S.F(3.6, -1.1), 1.3), [S.R(0, 14)[0], 0.9, S.R(0, 14)[1]], { fov: 46, name: 'gone' }));
    yield 1.4;
  },
  end(S) {
    if (S.p0) placePlayer(...S.p0);
  },
};
SCN.m4_end = {
  place(S) {
    const T = TURF[0],
      F = (S.F = spotAt(T.ax, T.az, T.yaw)),
      s = roadSpot(...F(2, 0), 60, 4),
      R = spotAt(s.x, s.z, s.yaw);
    if (PL.on) exitVehicle(true);
    S.set(...F(1.2, 0), 7);
    S.hero(...F(1.5, 0), T.yaw).bat = true;
    const t = S.cast('tai', ...F(0.25, 0.25), 0),
      a = S.cast('salim', ...F(2.9, -0.4), T.yaw),
      p = S.cast('pinto', ...F(3.8, 0.3), T.yaw);
    t.turn(S.A.raghu);
    S.A.raghu.turn(t);
    a.turn(t);
    p.turn(t);
    S.R = R;
    S.cabs = [];
    for (let i = 0; i < 5; i++) {
      const v = newVeh('taxi', 0, 0, 0, { ai: 'parked', keep: true, sign: 1, lights: 1, driver: SHIRT[i] });
      S.park(v, ...R(0, -14 - i * 7.5), s.yaw);
      VEHS.push(v);
      S.cabs.push(v);
      S.undo.push(() => {
        v.keep = false;
        const j = VEHS.indexOf(v);
        if (j >= 0) VEHS.splice(j, 1);
      });
    }
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      t = S.A.tai,
      p = S.A.pinto;
    SCORE.play('warm');
    S.cabs.forEach((v, i) => S.drive(v, [S.R(0, 12 - i * 2), S.R(0, 60)], 6.5, { stop: false }));
    S.cut(S.wide(atH(S.F(6.8, 1.0), 1.5), atH(S.F(-4, 3.2), 1.2), { fov: 46, name: 'the cabs come' }));
    S.sfx('horns', ['taxi horns, all along the Causeway', 'पूरे कॉजवे पर टैक्सियों के हॉर्न', 'अख्ख्या कॉजवेवर टॅक्सींचे हॉर्न']);
    yield 2.2;
    S.later(1.5, () => SFX('horns'));
    yield* S.say('tai', ['Eleven years. Listen to that.', 'ग्यारह साल। सुन वो आवाज़।', 'अकरा वर्षं. ऐक तो आवाज.'], { k: 'close' });
    yield* S.say(
      'tai',
      [
        'Colaba is ours. Nobody pays here any more. Five crews left, and every one of them heard this tonight.',
        'कुलाबा अपना है। यहाँ अब कोई नहीं देगा। पाँच टोलियाँ बाकी हैं, और आज की रात सबने सुनी है।',
        'कुलाबा आपलं आहे. इथे आता कोणी देणार नाही. पाच टोळ्या उरल्या, आणि आजचा आवाज सगळ्यांनी ऐकलाय.',
      ],
      { k: 'over', g: 'nod' },
    );
    yield* S.say('raghu', ['They will come back for it.', 'वो इसे वापस लेने आएँगे।', 'ते परत घ्यायला येतील.'], { k: 'over' });
    yield* S.say(
      'tai',
      [
        'Then you will be here. Every free neighbourhood pays into the union now, and the union pays you.',
        'तो तू यहाँ होगा। हर आज़ाद मोहल्ला अब यूनियन को देगा, और यूनियन तुझे।',
        'मग तू इथे असशील. प्रत्येक मोकळा मोहल्ला आता युनियनला देईल, आणि युनियन तुला.',
      ],
      { k: 'close' },
    );
    S.sfx('buzz', ['phone buzzes', 'फ़ोन बजता है', 'फोन वाजतो']);
    r.bat = false;
    r.hold('R', 'phone');
    r.look = null;
    yield 0.5;
    yield* S.say(
      'meera',
      [
        'Arjun? I can hear the horns from my desk. My editor wants a name for page one. Somebody carries the books from corner to corner.',
        'अर्जुन? हॉर्न मेरी मेज़ तक सुनाई दे रहे हैं। संपादक को पहले पन्ने के लिए एक नाम चाहिए। कोई है जो एक कोने से दूसरे कोने बहियाँ ले जाता है।',
        'अर्जुन? हॉर्न माझ्या टेबलापर्यंत ऐकू येतायत. संपादकांना पहिल्या पानासाठी एक नाव हवंय. कोणीतरी एका कोपऱ्यातून दुसऱ्या कोपऱ्यात वह्या नेतं.',
      ],
      { vo: 1, phone: 1, shot: S.close(r, null, { d: 1.6, ang: 0.5 }) },
    );
    yield* S.say(
      'raghu',
      ['Maroon shirt, black car. I have met him.', 'मरून शर्ट, काली गाड़ी। मिल चुका हूँ उससे।', 'मरून शर्ट, काळी गाडी. भेटलोय मी त्याला.'],
      { stay: 1 },
    );
    yield 0.3;
  },
  end(S) {
    const T = TURF[0],
      q = spotAt(T.ax, T.az, T.yaw)(1.5, 0.2);
    if (S.F || PL.on) placePlayer(q[0], q[1], T.yaw);
    S.yaw = T.yaw;
  },
};
STORY[3].act = 'Act one';
STORY[3].brief = 'Take the Causeway Boys’ corner with two friends from the union.';
STORY[3].allies = true;
STORY[3].medal = ['Both friends still on their feet at the end', () => MIS.pals];
STORY[3].par = 210;
STORY[3].run = function* () {
  const T = TURF[0],
    k = MIS.take(),
    c = {};
  if (!T.own) {
    if (k < 1) {
      yield* film('m4_open', c);
      if (cineOff()) yield wait(4.8);
      MIS.cp(1);
    }
    GAME.warResult = null;
    startWar(T);
    const pals = PEDS.filter(p => p.friend);
    ['salim', 'pinto'].forEach((id, i) => {
      if (pals[i]) {
        pals[i].o = CAST[id].wear();
        pals[i].o.umb = pals[i].o.prop = null;
        pals[i].who = id;
      }
    });
    MIS.pals = true;
    let mid = false,
      last = 0;
    /* what happened to Sandy decides who turns up: one man fewer in every wave, or one more */ const odds = w => {
      if (w.wave === last || !w.foes.length) return;
      last = w.wave;
      if (MIS.flag.sandy === 'go' && w.foes.length > 2) {
        const p = w.foes.pop();
        p.gone = true;
        p.keep = false;
      } else if (MIS.flag.sandy === 'sorry') w.foes.push(...spawnRing(w.t, w.t.ax, w.t.az, 1, { mad: true, arm: 0.3, hp: 40 }));
    };
    SUBS.show('salim', ['Stay close. Hit, step back, hit.', 'पास रहो। मारो, पीछे हटो, फिर मारो।', 'जवळ राहा. मारा, मागे या, परत मारा.']);
    while (GAME.warResult === null) {
      yield () => {
        if (pals.some(p => p.st === 'down')) MIS.pals = false;
        const w = GAME.war;
        if (w) odds(w);
        return GAME.warResult !== null || (w && !mid && w.wave === 2 && !w.foes.length);
      };
      if (GAME.warResult === null) {
        mid = true;
        yield* film('m4_mid', c);
      }
    }
    if (!GAME.warResult) return { fail: 'The Causeway Boys held their corner' };
    yield wait(2.2);
  } else yield wait(0.5);
  for (const p of PEDS)
    if (p.friend) {
      p.gone = true;
      p.keep = false;
    }
  yield* film('m4_end', c);
  return MIS.pay(500);
};

/* ---------- 5  QUEEN'S NECKLACE: six books in one black car ---------- */
const ROCKYWAY = [
  [260, 190],
  [-120, 120],
  [-95, -430],
  [-700, -1700],
  [-1500, -2290],
  [-2300, -1850],
  [-3000, -1300],
  [-3273, -660],
  [-1900, 850],
  [-640, 940],
];
SCN.m5_open = {
  /* the corner of the building hides Arjun and Meera; the black car stands thirty metres up the kerb, in front of CSMT */
  place(S, c) {
    const s = roadSpot(1030, -440, 120, 3),
      v = (S.v = PL.on);
    if (v) {
      exitVehicle(true);
      S.park(v, s.x, s.z, s.yaw);
    }
    S.sky({ h: Math.max(18.2, Math.min(18.7, DAY.h > 17 && DAY.h < 19 ? DAY.h : 18.35)), rain: 0, cover: 0.3 });
    const u = (S.suv = newVeh('suv', 0, 0, 0, { ai: 'parked', keep: true, lights: 1, paint: srgb('#0c0c0e') })),
      a = roadSpot(1041, -470.7, 40, 3);
    S.set(a.x + 3, a.z, 7);
    S.set(1043, -441, 5);
    S.park(u, a.x, a.z, a.yaw);
    VEHS.includes(u) || VEHS.push(u);
    S.undo.push(() => {
      const i = VEHS.indexOf(u);
      if (i >= 0) VEHS.splice(i, 1);
    });
    S.q = spotAt(a.x, a.z, a.yaw);
    S.hero(1042.7, -440.4, 0);
    S.cast('meera', 1044.0, -441.2, 0).hold('R', 'camera');
    S.A.raghu.turn(S.A.meera);
    S.A.meera.turn(S.A.raghu);
    /* Rocky faces the street, the boy has his back to it */ const k = S.cast('rocky', ...S.q(3.8, -0.1), 0);
    k.hold('L', 'ledger');
    const b = S.cast('boy2', ...S.q(2.7, 1.0), 0);
    k.turn(b);
    b.turn(k);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      m = S.A.meera,
      k = S.A.rocky,
      b = S.A.boy2,
      u = S.suv,
      far = [1045.6, 1.75, -454.5];
    S.other = q => (q === r ? m : q === m ? r : b);
    S.cut(S.wide([1019, 2.0, -421], [1050, 5.5, -470], { p2: [1022, 1.8, -426], d: 5, fov: 48, name: 'csmt' }));
    S.card();
    yield 1.9;
    r.look = m.look = k;
    yield* S.say(
      'meera',
      [
        'Black car, maroon shirt. His name is Rocky. Every Friday he collects the books of all six crews.',
        'काली गाड़ी, मरून शर्ट। नाम है रॉकी। हर शुक्रवार छहों टोलियों की बहियाँ यही उठाता है।',
        'काळी गाडी, मरून शर्ट. नाव रॉकी. दर शुक्रवारी सहाही टोळ्यांच्या वह्या हाच गोळा करतो.',
      ],
      { k: 'over', g: 'point', go: { at: k, d: 1.6 } },
    );
    S.cut(S.wide(far, k, { fov: 24, dof: 0.8, foc: k, low: 0.12, name: 'rocky and the book' }));
    b.g('nod');
    k.g('nod');
    yield 1.8;
    m.look = r.look = undefined;
    yield* S.say('raghu', ['Six books in one car.', 'छह बहियाँ, एक गाड़ी।', 'सहा वह्या, एक गाडी.'], { k: 'over' });
    yield* S.say(
      'meera',
      [
        'One photograph, and nobody can call it gossip.',
        'एक फ़ोटो, और फिर कोई इसे अफ़वाह नहीं कह सकता।',
        'एक फोटो, आणि मग कोणी याला अफवा म्हणू शकत नाही.',
      ],
      { k: 'close' },
    );
    m.turn(k);
    m.look = k;
    m.hold('R', 'camera', 'read');
    S.cut(S.close(m, k, { d: 1.75, ang: 0.5 }));
    yield 0.85;
    S.sfx('click', ['camera clicks', 'कैमरे की क्लिक', 'कॅमेऱ्याचा क्लिक']);
    S.cut(S.wide(far, k, { fov: 17, dof: 1, foc: k, low: 0.05, name: 'the photograph' }));
    k.look = m;
    k.turn(m);
    yield 0.9;
    yield* S.say('rocky', ['Oye! Press!', 'ओए! प्रेस!', 'ओय! प्रेस!'], { stay: 1, g: 'point', go: { at: m, d: 1 } });
    /* round the bonnet to the wheel: the car hides him getting in */ const F = S.q;
    k.put(...F(1.5, 3.1), u.yaw - 1.6);
    k.look = [u.x, 1.2, u.z];
    k.walk([F(-1.35, 3.1), F(-1.5, 0.5)], { sp: 3.3 });
    SCORE.play('tense');
    S.cut(S.wide(atH(F(4.6, 4.6), 1.2), [u.x, 1.0, u.z + 0.8], { fov: 44, name: 'he runs' }));
    yield* S.until(() => !k.path, 2.6);
    S.sfx('door');
    k.leave();
    S.own.splice(S.own.indexOf(k), 1);
    u.driver = srgb('#7a1420');
    yield 0.5;
    S.sfx('squeal', ['tyres squeal', 'टायर चीखते हैं', 'टायर किंचाळतात']);
    S.drive(
      u,
      [
        [1037.4, -457],
        [1032.0, -439],
        [1028.4, -424],
        [1024.4, -404],
      ],
      15,
      { stop: false },
    );
    yield 0.7;
    S.cut(S.wide([1040.6, 1.0, -449.6], u, { fov: 46, name: 'gone past' }));
    b.walk(1050, -478, { sp: 1.6 });
    yield 1.5;
    m.hold('R', 'camera');
    m.look = undefined;
    m.turn(r);
    r.turn(m);
    r.look = undefined;
    yield* S.say(
      'meera',
      ['He is running for the Sea Link. Arjun, go!', 'वो सी लिंक की तरफ भाग रहा है। अर्जुन, जाओ!', 'तो सी लिंककडे पळतोय. अर्जुन, जा!'],
      { k: 'close', g: 'point', go: { at: u } },
    );
  },
  end(S, c) {
    const s = roadSpot(1030, -440, 120, 3);
    if (S.v && VEHS.includes(S.v)) {
      S.park(S.v, s.x, s.z, s.yaw);
      enterVehicle(S.v);
      CAM.off = 0;
    } else if (S.suv && !PL.on) {
      const v = ensureTaxi();
      S.park(v, s.x, s.z, s.yaw);
      v.hp = Math.max(v.hp, 90);
      enterVehicle(v);
    }
  },
};
/* a place beside a standing car with room for a scene: its own kerb first, then a few lengths up and down the road. The picture is dark, nobody sees it move. -> side (1 left, -1 right) */
function roomBeside(v, pts) {
  const y = v.y0,
    on = bridgeAt(v.x, v.z).on,
    s = Math.sin(v.yaw),
    c = Math.cos(v.yaw),
    wet = groundAt(v.x, v.z, y + 0.5) < -0.6;
  let B = null;
  const bad = (x, z, yaw, sd, y) => {
    const F = spotAt(x, z, yaw),
      Q = pts.map(([l, a]) => F(l * sd, a));
    let n = 0;
    Q.forEach((q, i) => {
      const g = groundAt(q[0], q[1], y + 0.5);
      if (Math.abs(g - y) > 0.6 || distSolid(q[0], q[1], 0.5)) n += 2;
      else if (i && CINE.blocked(Q[0][0], y + 1.5, Q[0][1], q[0], y + 1.5, q[1], null, true)) n++;
    });
    return n;
  };
  for (const d of on ? [0] : wet ? [1, 8, -8] : [0, 5, -5, 10, -10, 16, -16, 23, -23, 31, -31]) {
    let q = { x: v.x + s * d, z: v.z + c * d, yaw: v.yaw },
      h = y;
    if (d) {
      q = roadSpot(q.x, q.z, wet ? 400 : 40, 5);
      h = Math.max(0, groundAt(q.x, q.z, 0.5));
    }
    for (const sd of [1, -1]) {
      const n = bad(q.x, q.z, q.yaw, sd, h);
      if (!B || n < B.n) B = { n, q, sd, h, d };
    }
    if (!B.n) break;
  }
  if (B.d) Object.assign(v, { x: B.q.x, z: B.q.z, yaw: B.q.yaw, y0: B.h, y: B.h, vx: 0, vz: 0, v: 0, w: 0 });
  return B.sd;
}
/* the end of the chase, wherever it was: Rocky beside his car, out of breath */
SCN.m5_stop = {
  place(S, c) {
    const v = (S.u = c.v),
      w = PL.on;
    if (w) {
      exitVehicle(true);
      w.vx = w.vz = w.v = 0;
    }
    const sd = (c.sd = roomBeside(v, [
        [3.9, 1.7],
        [1.5, 0.2],
        [2.6, 0.4],
        [4.6, -2.8],
        [4.2, 2.6],
      ])),
      F = (S.F = spotAt(v.x, v.z, v.yaw));
    S.gy = v.y0;
    S.set(...F(sd * 2.4, 0.4), 5);
    S.hero(...F(sd * 3.9, 1.7), 0, S.lvl(F(sd * 3.9, 1.7)));
    const k = S.cast('rocky', ...F(sd * 1.5, 0.2), 0, S.lvl(F(sd * 1.5, 0.2)));
    k.p.weapon = 'bat';
    k.turn(S.A.raghu);
    S.A.raghu.turn(k);
    S.side = sd;
  },
  *run(S) {
    const r = S.A.raghu,
      k = S.A.rocky;
    SCORE.play('tense');
    S.cut(S.two(k, r, { d: 2.6 }));
    yield 1.0;
    yield* S.say('rocky', ['All this for a tea stall?', 'ये सब एक चाय की टपरी के लिए?', 'हे सगळं एका चहाच्या टपरीसाठी?'], { k: 'over' });
    yield* S.say('raghu', ['You have not tasted the tea.', 'तूने वो चाय पी नहीं है।', 'तू तो चहा प्यायला नाहीस.'], { k: 'close' });
  },
  end(S, c) {
    const v = c.v,
      sd =
        c.sd ||
        (c.sd = roomBeside(v, [
          [3.9, 1.7],
          [1.7, 0.2],
          [4.2, 1.8],
        ])),
      F = spotAt(v.x, v.z, v.yaw),
      q = F(sd * 1.7, 0.2),
      p = makeFoe(TURF[3], q[0], q[1], { hp: 130, arm: 1, mad: true });
    p.o = CAST.rocky.wear();
    p.o.umb = p.o.prop = null;
    p.weapon = 'bat';
    p.y = v.y0;
    c.p = p;
    if (S.F) {
      const h = F(sd * 4.2, 1.8);
      PL.x = h[0];
      PL.z = h[1];
      PL.y = groundAt(h[0], h[1], v.y0 + 0.5);
      PL.yaw = Math.atan2(q[0] - h[0], q[1] - h[1]);
      heroPlain();
      syncPerson();
      S.yaw = PL.yaw;
    }
  },
};
SCN.m5_end = {
  place(S, c) {
    const v = c.v;
    if (PL.on) exitVehicle(true);
    const sd = (c.sd = roomBeside(v, [
        [2.6, 0.55],
        [1.4, 0],
        [2.75, -0.75],
        [4.6, -2.8],
        [4.2, 2.6],
      ])),
      F = (S.F = spotAt(v.x, v.z, v.yaw));
    S.gy = v.y0;
    if (c.p) {
      c.p.gone = true;
      c.p.keep = false;
      const i = PEDS.indexOf(c.p);
      if (i >= 0) PEDS.splice(i, 1);
    }
    S.set(...F(sd * 2, 0.4), 5);
    const k = S.cast('rocky', ...F(sd * (v.S.hw + 0.3), -0.1), v.yaw + (sd * PI) / 2, S.lvl(F(sd * 1.4, 0)));
    k.g('leanBack').g('heart', { d: 1e3 });
    const r = S.hero(...F(sd * 2.6, 0.55), 0, S.lvl(F(sd * 2.6, 0.55)));
    r.turn(k);
    r.look = k;
    k.look = r;
    const m = S.cast('meera', ...F(sd * 4.6, -2.8), 0, S.lvl(F(sd * 4.6, -2.8)));
    m.floor = r.floor = undefined;
    m.walk(...F(sd * 2.75, -0.75), { sp: 1.7 });
    S.side = sd;
  },
  *run(S, c) {
    const r = S.A.raghu,
      k = S.A.rocky,
      m = S.A.meera,
      F = S.F,
      sd = c.sd || 1;
    S.other = q => S.with || (q === k ? r : k);
    S.cut(S.wide(atH(F(sd * 4.2, 2.6), S.gy + 1.15), atH(F(sd * 1.6, 0.1), S.gy + 0.85), { fov: 40, see: [r, k], name: 'it is over' }));
    yield 1.0;
    yield* S.say('raghu', ['The book, Rocky.', 'बही दे, रॉकी।', 'वही दे, रॉकी.'], { k: 'close' });
    yield* S.say(
      'rocky',
      [
        'Take it. You think you have won? We only collect, taxi-wala. Ask who is buying.',
        'ले। तुझे लगता है जीत गया? हम सिर्फ़ वसूलते हैं, टैक्सीवाले। पूछ, ख़रीद कौन रहा है।',
        'घे. तुला वाटतं जिंकलास? आम्ही नुसते वसूल करतो, टॅक्सीवाल्या. विचार, विकत कोण घेतंय.',
      ],
      { k: 'close' },
    );
    m.hold('R', 'ledger');
    m.turn(r);
    r.turn(m);
    S.with = null;
    S.other = q => (q === m ? r : m);
    SCORE.play('sad');
    S.cut(S.two(r, m, { d: 2.3 }));
    yield 0.8;
    m.g('down', { d: 2.4 });
    S.sfx('paper');
    yield* S.say(
      'meera',
      [
        'Six crews, but only one handwriting. And all of it goes to one account. N. K.',
        'छह टोलियाँ, पर लिखावट एक ही। और सारा पैसा एक ही खाते में। एन. के.',
        'सहा टोळ्या, पण अक्षर एकच. आणि सगळे पैसे एकाच खात्यात. एन. के.',
      ],
      { to: 'raghu', k: 'over' },
    );
    yield* S.say(
      'raghu',
      [
        'That seven, with a line through it. I know that seven.',
        'ये सात, बीच में लकीर वाला। मैं इस सात को पहचानता हूँ।',
        'हा सात, मधे रेघ असलेला. हा सात मी ओळखतो.',
      ],
      { to: 'meera', shot: S.close(r, m, { d: 1.45, push: 0.09, fov: 22 }), gap: 0.4 },
    );
    yield* S.say('meera', ['Arjun? Whose is it?', 'अर्जुन? किसका है?', 'अर्जुन? कोणाचा आहे?'], { to: 'raghu', k: 'close' });
    yield* S.say(
      'raghu',
      [
        'He kept Rani’s accounts. Six years, every rupee of petrol.',
        'रानी का हिसाब वही रखता था। छह साल, पेट्रोल का एक-एक रुपया।',
        'राणीचा हिशोब तोच ठेवायचा. सहा वर्षं, पेट्रोलचा एकेक रुपया.',
      ],
      { to: 'meera', stay: 1, gap: 0.7 },
    );
    yield* S.say(
      'meera',
      [
        'Then this is not finished. It is page one tomorrow. You go and take back the other corners.',
        'तो ये ख़त्म नहीं हुआ। कल पहले पन्ने पर आएगा। तुम जाकर बाकी कोने छुड़ाओ।',
        'मग हे संपलेलं नाही. उद्या पहिल्या पानावर येईल. तू जा, उरलेले कोपरे सोडव.',
      ],
      { to: 'raghu', k: 'close', g: 'nod' },
    );
    yield 0.4;
  },
  end(S, c) {
    const v = c.v;
    if (v) {
      v.keep = false;
    }
    if (S.F) {
      const F = S.F,
        q = F((c.sd || 1) * 2.8, 0.6);
      PL.x = q[0];
      PL.z = q[1];
      PL.y = groundAt(q[0], q[1], S.gy + 0.5);
      heroPlain();
      syncPerson();
    }
    if (c.p) {
      c.p.gone = true;
      c.p.keep = false;
    }
  },
};
STORY[4].act = 'Act one';
STORY[4].brief = 'Chase Rocky’s black SUV round the bay and ram it off the road.';
STORY[4].medal = ['Stop him before he reaches Malabar Hill', () => MIS.leg <= 4];
STORY[4].par = 210;
STORY[4].run = function* () {
  const k = MIS.take(),
    c = {};
  if (k < 1) {
    yield* film('m5_open', c);
    MIS.cp(1);
  }
  GAME.noHeat = true;
  if (!PL.on) {
    yield* say(
      'meera',
      [
        'He is running for the Sea Link. Get in something fast!',
        'वो सी लिंक की तरफ भाग रहा है। किसी तेज़ गाड़ी में बैठो!',
        'तो सी लिंककडे पळतोय. कुठल्यातरी वेगवान गाडीत बसा!',
      ],
      3.4,
    );
    UI.obj('Get a vehicle');
    yield () => PL.on;
  }
  const s = roadSpot(PL.x - Math.sin(PL.yaw) * -46, PL.z + Math.cos(PL.yaw) * 46, 90, 3),
    v = (c.v = newVeh('suv', s.x, s.z, s.yaw, {
      ai: 'rocky',
      keep: true,
      driver: srgb('#7a1420'),
      paint: srgb('#0c0c0e'),
      hp: 100,
      noEnter: true,
    }));
  v.path = ROCKYWAY;
  v.pi = 0;
  VEHS.push(v);
  const m = marker(v.x, v.z, { icon: 'X', col: [1.8, 0.15, 0.1], label: 'Rocky', r: 2.2 });
  let far = 0,
    out = false,
    q = 9,
    i = 0,
    half = false;
  const sh = v.driver;
  const L = [
    [
      'rocky',
      [
        'Saheb, it is a taxi. A TAXI! It is thirty years old and it is catching up!',
        'साहब, टैक्सी है। टैक्सी! तीस साल पुरानी, और पकड़ रही है!',
        'साहेब, टॅक्सी आहे. टॅक्सी! तीस वर्षं जुनी, आणि गाठतेय!',
      ],
      1,
    ],
    ['raghu', ['Come on, Rani. Show him second gear.', 'चल रानी। दिखा इसको सेकंड गियर।', 'चल राणी. दाखव त्याला सेकंड गिअर.']],
    [
      'raghu',
      [
        'Marine Drive at sunset, and I am looking at his number plate.',
        'मरीन ड्राइव पे सूरज डूब रहा है, और मैं इसकी नंबर प्लेट देख रहा हूँ।',
        'मरीन ड्राइव्हवर सूर्य मावळतोय, आणि मी ह्याची नंबर प्लेट बघतोय.',
      ],
    ],
    [
      'meera',
      [
        'Do not lose him, Arjun! Half the city is in that car!',
        'उसे छोड़ना मत, अर्जुन! आधा शहर है उस गाड़ी में!',
        'त्याला सोडू नकोस, अर्जुन! अर्धं शहर आहे त्या गाडीत!',
      ],
      1,
    ],
  ];
  yield dt => {
    m.x = v.x;
    m.z = v.z;
    m.gy = undefined;
    m.y = v.y0;
    MIS.leg = v.pi;
    const d = hyp(v.x - PL.x, v.z - PL.z);
    UI.obj('Ram Rocky off the road  ·  ' + Math.max(0, Math.round(v.hp)) + '%  ·  ' + Math.round(d) + ' m');
    far = d > 330 ? far + dt : 0;
    UI.setRoute(m, true);
    if ((q -= dt) < 0 && i < L.length) {
      q = SUBS.show(L[i][0], L[i][1], { phone: L[i][2] }).dur + 13;
      i++;
    }
    if (v.hp < 45 && !half) {
      half = true;
      q = 14;
      SUBS.show(
        'rocky',
        ['Not the bumper! Do you know what this bumper costs?', 'बंपर नहीं! पता है ये बंपर कितने का है?', 'बंपर नाही! माहीत आहे हा बंपर केवढ्याचा आहे?'],
        { phone: 1 },
      );
    }
    if (far > 9) {
      out = true;
      return true;
    }
    return v.hp <= 0 || v.fin;
  };
  unmark(m);
  UI.setRoute(null);
  if (out) {
    v.keep = false;
    GAME.noHeat = false;
    return { fail: 'Rocky got away' };
  }
  v.ai = 'dyn';
  v.driver = null;
  v.noEnter = false;
  v.hp = 12;
  v.wrecked = false;
  v.fireT = 0;
  /* he does not run off twice */ for (const p of PEDS)
    if (p.o.shirt === sh) {
      p.gone = true;
      p.keep = false;
    }
  yield wait(0.8);
  yield* film('m5_stop', c);
  const p = c.p;
  p.who = 'rocky';
  matter(p);
  if (cineOff()) yield* say('rocky', ['All this for a tea stall?', '', ''], 2.6);
  yield () => {
    const d = hyp(p.x - PL.x, p.z - PL.z);
    UI.obj(PL.on ? 'Finish it on foot. Get out  {enter}' : d > 25 ? 'Back to Rocky  ·  ' + Math.round(d) + ' m' : 'Finish it on foot');
    return beaten(p);
  };
  UI.obj('');
  yield wait(1.2);
  yield* film('m5_end', c);
  v.keep = false;
  GAME.noHeat = false;
  return MIS.pay(1500);
};

/* ---------- how each film is set up when it is shown again from the journal, or on its own in a test ---------- */
{
  const cab = s => {
      const v = ensureTaxi();
      if (PL.on) exitVehicle(true);
      Object.assign(v, { x: s.x, z: s.z, yaw: s.yaw, vx: 0, vz: 0, v: 0, ai: 'mine', y0: 0, y: 0, gone: 0 });
      PL.x = s.x;
      PL.z = s.z;
      PL.y = 0;
      populateReset();
      enterVehicle(v);
      return v;
    },
    foot = (x, z) => {
      if (PL.on) exitVehicle(true);
      placePlayer(x, z, 0);
      return {};
    },
    suv = () => {
      const s = roadSpot(-90, -430, 80, 1),
        v = newVeh('suv', s.x, s.z, s.yaw + 0.3, { ai: 'parked', keep: true, paint: srgb('#0c0c0e'), hp: 12 });
      v.y0 = v.y = 0;
      VEHS.push(v);
      foot(s.x + 5, s.z + 3);
      return { v, sd: 1, tmp: [v] };
    },
    corner = () => {
      const T = TURF[0];
      return foot(...spotAt(T.ax, T.az, T.yaw)(9, 0));
    };
  SCN.m1_pick.again = () => {
    const { s, w } = churchKerb(),
      v = cab(s);
    return { cab: v, me: standIn('meera', w[0], w[1], 0) };
  };
  for (const [k, at] of [
    ['m1_flora', () => paperKerb().s],
    ['m1_end', gateKerb],
  ])
    SCN[k].again = () => {
      const s = at(),
        v = cab(s),
        me = standIn('meera', s.x, s.z, 0);
      me.ride(v, 'bl');
      return { cab: v, me };
    };
  SCN.m2_open.again = () => foot(901, 1354);
  SCN.m2_caught.again = () => foot(920, 1385);
  SCN.m2_end.again = () => foot(905, 1356);
  SCN.m3_open.again = () => {
    cab(roadSpot(LMK.churchgate.x + 34, LMK.churchgate.z + 24, 120, 5));
    return {};
  };
  SCN.m3_mid.again = () => {
    const D = DABBA();
    return { D, cab: cab(D[2]) };
  };
  SCN.m3_end.again = () => {
    const D = DABBA();
    cab(D[3]);
    return { D };
  };
  SCN.m4_open.again = corner;
  SCN.m4_mid.again = corner;
  SCN.m4_end.again = corner;
  SCN.m5_open.again = () => {
    cab(roadSpot(1030, -440, 120, 3));
    return {};
  };
  SCN.m5_stop.again = suv;
  SCN.m5_end.again = suv;
}
/* ---------- the journal: what has happened so far, in the language of the subtitles ---------- */
const TOLD = [
  [
    ['intro', 'm1_open', 'm1_pick', 'm1_flora', 'm1_end'],
    [
      'Arjun drove a journalist called Meera to the Gateway. Six crews live off every cab and tea stall in the south of the city, and her paper prints it on page nine.',
      'अर्जुन ने मीरा नाम की पत्रकार को गेटवे छोड़ा। छह टोलियाँ दक्षिण मुंबई की हर टैक्सी और हर टपरी पर पलती हैं, और उसका अख़बार इसे नौवें पन्ने पर छापता है।',
      'अर्जुनने मीरा नावाच्या पत्रकाराला गेटवेला सोडलं. सहा टोळ्या दक्षिण मुंबईतल्या प्रत्येक टॅक्सीवर आणि टपरीवर जगतात, आणि तिचं वर्तमानपत्र ते नवव्या पानावर छापतं.',
    ],
  ],
  [
    ['m2_open', 'm2_caught', 'm2_end'],
    [
      'The Causeway Boys came for Kaka’s fifty rupees and Arjun would not move. Kaka gave him the bat he opened with in 1983.',
      'कॉजवे बॉईज़ काका के पचास रुपये लेने आए और अर्जुन टस से मस नहीं हुआ। काका ने उसे वो बैट दिया जिससे वो 1983 में ओपनिंग करते थे।',
      'कॉजवे बॉईज काकांचे पन्नास रुपये घ्यायला आले आणि अर्जुन हलला नाही. काकांनी त्याला 1983 मध्ये ओपनिंग केलेली बॅट दिली.',
    ],
  ],
  [
    ['m3_open', 'm3_mid', 'm3_end'],
    [
      'Four tiffins, delivered hot. At Ballard Estate an envelope changed hands between Rocky and a man Arjun once shared a taxi with: Vicky.',
      'चार डब्बे, गरमागरम पहुँचे। बैलार्ड इस्टेट पर एक लिफ़ाफ़ा रॉकी के हाथ में गया, और देने वाला वो था जिसके साथ अर्जुन कभी टैक्सी बाँटता था: विकी।',
      'चार डबे, गरमागरम पोचले. बॅलार्ड इस्टेटला एक पाकीट रॉकीच्या हातात गेलं, आणि देणारा तो होता ज्याच्यासोबत अर्जुन कधीकाळी टॅक्सी वाटून चालवायचा: विकी.',
    ],
  ],
  [
    ['m4_open', 'm4_mid', 'm4_end'],
    [
      'Three men from the union stood on a corner in Colaba and did not leave. Nobody there pays hafta now.',
      'यूनियन के तीन लोग कुलाबा के एक कोने पर खड़े हुए और हटे नहीं। वहाँ अब कोई हफ़्ता नहीं देता।',
      'युनियनचे तिघं कुलाब्यातल्या एका कोपऱ्यावर उभे राहिले आणि हलले नाहीत. तिथे आता कोणी हप्ता देत नाही.',
    ],
  ],
  [
    ['m5_open', 'm5_stop', 'm5_end'],
    [
      'Rocky lost the race round the bay, and the books of six crews. They are all in one handwriting, and the money goes to N. K. Arjun knows that hand.',
      'रॉकी खाड़ी की दौड़ हार गया, और छह टोलियों की बहियाँ भी। सब एक ही लिखावट में हैं, और पैसा एन. के. को जाता है। अर्जुन उस लिखावट को पहचानता है।',
      'रॉकी खाडीभोवतीची शर्यत हरला, आणि सहा टोळ्यांच्या वह्याही. सगळ्या एकाच अक्षरात आहेत, आणि पैसे एन. के. कडे जातात. अर्जुन ते अक्षर ओळखतो.',
    ],
  ],
];
/* ---------- score, checkpoints, retry ---------- */
/* two medals each: one for style, one for the clock (or for something else where the pace is set by somebody else). [key in the save, rule, won?] */
const medalsOf = m => {
  const L = [];
  if (m.medal) L.push([m.title, ...m.medal]);
  if (m.par) L.push([m.title + '|t', trf_('Finish within {n} of play', fmtT(m.par)), () => MIS.t <= m.par]);
  else if (m.medal2) L.push([m.title + '|t', ...m.medal2]);
  return L;
};
const medalRows = (m, e) => {
    const row = (g, h) => {
      const d = document.createElement('p');
      d.className = 'mr' + (g ? ' got' : '');
      d.innerHTML = h;
      e.children[1].appendChild(d);
    };
    for (const [key, rule] of medalsOf(m)) {
      const g = MIS.med.has(key);
      row(g, COIN(g).replace('width="64" height="64"', 'width="20" height="20"') + `<span>${esc(rule)}</span>`);
    }
    if (MIS.best[m.title]) row(true, `<span>${esc(trf_('Your best time: {n}', fmtT(MIS.best[m.title])))}</span>`);
  },
  toldRow = (T, e) => {
    const p = document.createElement('p');
    p.className = 'told' + (SUBS.li ? ' dev' : '');
    p.textContent = SUBS.tx(T[1]);
    e.children[1].appendChild(p);
    const w = document.createElement('button');
    w.className = 'go alt w';
    w.textContent = 'Watch scenes';
    w.addEventListener('click', () => {
      if (CINE.replay(T[0])) pauseGame(false);
      else UI.toast('Finish what you are doing first');
    });
    e.appendChild(w);
  };
const trf_ = (t, n) => (typeof trf === 'function' ? trf(t, { n }) : t.replace('{n}', n));
/* decisions: kept with the save, taken once; playing a mission again asks again but changes nothing */
MIS.decide = (k, v) => {
  if (CINE.reel) return;
  if (MIS.flag[k] === undefined || (MIS.i === GAME.mission && GAME.active)) MIS.flag[k] = v;
};
HOOK.save.story = {
  get: () => ({ v: 1, f: MIS.flag }),
  set: o => {
    MIS.flag = (o && o.v === 1 && o.f) || {};
  },
};
HOOK.save.medals = {
  get: () => [...MIS.med],
  set: a => {
    MIS.med = new Set(Array.isArray(a) ? a : []);
  },
};
HOOK.save.mtime = {
  get: () => MIS.best,
  set: o => {
    MIS.best = {};
    for (const k in o || {}) if (o[k] > 0) MIS.best[k] = Math.round(o[k]);
  },
};
HOOK.save.seen = {
  get: () => 1,
  set: () => {
    MIS.seen = true;
  },
};
HOOK.sim.push(dt => {
  if (GAME.active && GAME.active.run) {
    if (!CINE.S && !GAME.fade) MIS.t += dt;
    MIS.low = Math.min(MIS.low, PL.hp);
  }
  for (let i = MIS.world.length - 1; i >= 0; i--) {
    const o = MIS.world[i];
    o.t -= dt;
    if (o.t < 0) {
      if (CINE.all.has(o.a)) {
        o.a.hold('R', null);
        o.a.release();
      }
      MIS.world.splice(i, 1);
    }
  }
  const A = MIS.again;
  if (A && ((A.t -= dt) < 0 || GAME.active || GAME.mission !== A.m)) MIS.again = null;
});
/* a mission that went wrong can be taken up again where it was still going well */
HOOK.act.push(() =>
  MIS.again && !GAME.active && !GAME.fade && !CINE.S
    ? {
        txt: MIS.again.k ? 'Try again from the last checkpoint' : 'Try the mission again',
        fn: () => {
          const A = MIS.again,
            m = STORY[A.i];
          MIS.again = null;
          fadeTo(
            () => {
              WANTED.heat = 0;
              clearCops();
              PL.hp = 100;
              PL.st = 100;
              MIS.from = A.k;
              MIS.sec = A.sec;
              if (A.k) {
                const [x, z, w] = A.at,
                  q = sidewalkNear(x, z, 200);
                placePlayer(q[0], q[1], q[2]);
                const t = ensureTaxi(),
                  r = roadSpot(x, z, 90, 5);
                Object.assign(t, { x: r.x, z: r.z, yaw: r.yaw, vx: 0, vz: 0, v: 0, ai: 'mine', y0: 0, y: 0 });
                if (w) enterVehicle(t);
              }
              JOBS.go = A.i;
            },
            m.title,
            A.k ? 'From the last checkpoint' : 'From the start',
          );
        },
      }
    : null,
);
HOOK.load.push(() => {
  {
    const f = startMission;
    startMission = function (i) {
      if (GAME.active) return;
      const m = STORY[i];
      Object.assign(MIS, {
        i,
        t: MIS.from ? MIS.sec : 0,
        sec: 0,
        low: PL.hp,
        bumps: 0,
        leg: 0,
        pals: false,
        k: MIS.from,
        at: MIS.from ? MIS.at : null,
        again: null,
      });
      WANTED.heat = 0;
      clearCops();
      MIS.mute = true;
      try {
        f(i);
      } finally {
        MIS.mute = false;
      }
      if (GAME.active && m) {
        if (CINE.S) CARD.due = m;
        else CARD.start(m);
      }
    };
  }
  {
    const f = failMission;
    failMission = function (w) {
      const m = GAME.active,
        k = MIS.k,
        at = MIS.at;
      f(w);
      CARD.due = null;
      for (const o of MIS.world) if (CINE.all.has(o.a)) o.a.leave();
      MIS.world.length = 0;
      if (m && m.run && !['Off to another job', 'Back to the taxi', 'x', 'test'].includes(w))
        MIS.again = { i: MIS.i, m: GAME.mission, k: at ? k : 0, at, t: 40, sec: at && k ? MIS.t : 0 };
      MIS.from = 0;
    };
  }
  {
    const f = saveGame;
    saveGame = function () {
      if (!CINE.reel) f();
    };
  }
  {
    const f = GAME.onCrash;
    GAME.onCrash = i => {
      MIS.bumps++;
      f(i);
    };
  }
  {
    const f = UI.banner;
    UI.banner = function (a, b) {
      if (MIS.mute) return;
      if (a === 'Mission passed' && GAME.active) {
        const m = GAME.active,
          r = /₹([\d,]+)/.exec(b || ''),
          sec = Math.max(1, Math.round(MIS.t)),
          was = MIS.best[m.title],
          L = medalsOf(m).map(([key, rule, ok]) => {
            const had = MIS.med.has(key),
              got = !!ok();
            if (got) MIS.med.add(key);
            return { rule, got, first: got && !had };
          });
        if (!was || sec < was) MIS.best[m.title] = sec;
        CARD.passed(m.title, m.dev, r ? +r[1].replace(/,/g, '') : 0, L, sec, was);
        CINE.strike();
        return;
      }
      f.call(this, a, b);
    };
  }
  /* medals beside the missions in the journal, and what has been told so far */ {
    const f = missionList;
    missionList = function () {
      f();
      document.querySelectorAll('#mlist .m').forEach((e, i) => {
        const m = STORY[i];
        if (!m) return;
        medalRows(m, e);
        const T = TOLD[i];
        if (T && (i < GAME.mission || JOBS.done.has(m.title))) toldRow(T, e);
      });
    };
  }
  const css = document.createElement('style');
  css.textContent =
    '#mlist .mr{display:flex;gap:7px;align-items:center;color:#a89c7c;margin-top:2px}#mlist .mr.got{color:#ffd66b}#mlist .told{color:#cfc4a4;font-style:italic;margin-top:3px}#mlist .told.dev{font-style:normal;font-weight:700}#mlist button.w{grid-column:3;font-size:14px}';
  document.head.appendChild(css);
});
