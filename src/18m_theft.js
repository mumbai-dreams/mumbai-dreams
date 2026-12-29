/* ============================================================
   18m  OTHER PEOPLE'S VEHICLES: whatever stands at the kerb belongs to somebody. Act as if it were yours (a game of nerve:
        keep the needle in the green), ask for the owner and borrow it, pay a driver, talk him out of his seat, or pull him out.
        Owners shout, run, follow on a scooter or ring the police; a taken vehicle is looked for until you put it back, walk away
        from it, or bring it to the Dent Clinic by the docks. What it costs you depends on who saw it.
        All of it is a stage play: no locks, keys, tools, wires, windows or alarms, and nothing that would work anywhere else
   ============================================================ */
const GAADI = (() => {
  const G = {
    v: null,
    look: 0,
    stop: null,
    calls: [],
    tails: [],
    near: null,
    day: 0,
    h0: -1,
    list: null,
    known: 0,
    n: { took: 0, back: 0, sold: 0, lent: 0, won: 0, home: 0 },
    sold: [0, 0],
    tips: [0, 0],
    owed: 0,
    el: {},
    men: null,
    job: null,
    tale: {},
  };
  const N = { on: false, walk: null, a: 0, w: 0, k: 0, t: 0, u: 0, fails: 0 };
  /* the game's own figures: how much each kind of vehicle matters (nerve needed, how long it is looked for) and what the clinic pays */
  const VAL = {
      cycle: 0.3,
      bike: 1,
      scooter: 1,
      delivery: 1.1,
      auto: 1.2,
      trike: 1.4,
      taxi: 1.5,
      mini: 1.9,
      hatch: 2,
      tempo: 2,
      ambulance: 2.5,
      ttvan: 2.7,
      sedan: 2.8,
      suv: 3,
      truck: 3,
      tanker: 3.1,
      bus: 3.8,
      luxe: 4.4,
    },
    PAY = {
      cycle: 20,
      bike: 170,
      scooter: 150,
      delivery: 160,
      trike: 220,
      mini: 330,
      hatch: 340,
      tempo: 380,
      ambulance: 120,
      ttvan: 490,
      sedan: 460,
      suv: 520,
      truck: 620,
      tanker: 640,
      bus: 900,
      luxe: 980,
    };
  const pick = a => a[Math.floor(rng() * a.length)],
    short = v =>
      v.S.name
        .replace(/^Kaali-Peeli /, '')
        .toLowerCase()
        .replace('suv', 'SUV'),
    far = (a, b) => hyp(a.x - b.x, a.z - b.z),
    today = c => (c[0] === G.day ? c[1] : 0),
    tick1 = c => {
      c[1] = today(c) + 1;
      c[0] = G.day;
    };
  const lawful = () =>
    typeof crimeSeen === 'function' &&
    typeof LAW !== 'undefined'; /* the police file with its own officers and witnesses, when it is in the city */
  /* he gets out: through the door when the game knows how, at once when not */ const leaveIt = v => {
    if (typeof getDown === 'function') getDown(v);
    else exitVehicle(true);
  };
  /* ---------- words ---------- */
  const HE = [
      'Mr. Karnik',
      'Nagesh',
      'Mr. Pereira',
      'Tony',
      'Mr. Bhosale',
      'Irfan',
      'Mr. Iyer',
      'Sohrab',
      'Harpreet',
      'Mr. Sequeira',
      'Yusuf',
      'Dilip',
      'Mr. Vaidya',
      'Santosh',
      'Mr. Chitre',
      'Joseph',
    ],
    SHE = ['Mrs. Dastur', 'Farida', 'Lata', 'Sarita', 'Kavita', 'Geeta', 'Mrs. Rane', 'Shabana', 'Mrs. Fonseca', 'Neeta'];
  const SHOUT = [
      'Arre! That is MY %!',
      'Chor! Chor! Stop that %!',
      'Oye! There are seven instalments left on that!',
      'My lunch is in there!',
      'Come back! At least leave the tiffin!',
    ],
    PUFF = [
      'Keep it! The seat belt bites anyway!',
      'Fine! Run! But check the oil!',
      'I was going... to walk more... this year.',
      'My knees... are not insured.',
    ],
    SHRUG = [
      'You want it? Take it. Now the bank will ring you.',
      'Thief! ...Wait. Take it further away. Further!',
      'Finally. Please take the insurance papers also.',
    ],
    RING = [
      'Hello, police? My %. Yes. Again.',
      'Control room? A man with a very honest face has my %.',
      'Hello? He is driving it better than me. That is not the point!',
    ];
  const RIDE = [
      'Rukja! I know every short cut here!',
      'I can see you! And I will remember that face!',
      'This scooter has never lost!',
      'At least use the indicator!',
      'You missed the turn for the police station!',
    ],
    DOOR = ['Out. Of. My. %.', 'Nice drive? Good. Now get down.', 'I am going to count to ten. In Marathi.'],
    ENOUGH = ['Enough! It was insured!', 'My petrol is finished. So is my patience.'];
  const THANKS = [
      'You brought it back? In this city?',
      'First you take, then you return. My mother will never believe it.',
      'It is... clean. Who are you?',
      'Next time just ask, baba. Sit, have some water.',
    ],
    DENTS = ['It had one dent. Now it has a family.', 'Who drove this, a buffalo?', 'The horn works. Only the horn works.'],
    WHOSE = ['Is that yours, bhau?', 'Arre, that is not your %!', 'I know that %. And I know you do not have one.'];
  const MUTTER = [
    'My %. Obviously my %.',
    'I park here every day. Every day.',
    'Just admiring my own door.',
    'Who left a coconut on my seat?',
    'Yes yes, I am only bringing the car!',
    'Such a loyal vehicle. Knows my walk.',
  ];
  /* the tales for a driver: name, how hard it is to say with a straight face, what Arjun says, how the man takes it */
  const TALES = [
    {
      k: 'film',
      n: 'Film shooting',
      s: 'His vehicle has been chosen for the hero',
      hard: 0.95,
      L: [
        'Cut! Cut! Sir, the hero will drive exactly this one.',
        'The producer loves this dent. This one here.',
        'Two minutes. Madam is still in make-up.',
      ],
      yes: 'My % in a film? Wait till my wife hears this!',
      no: 'Which film? Name one song.',
    },
    {
      k: 'wash',
      n: 'Free wash day',
      s: 'A scheme of the municipality',
      hard: 0.8,
      L: ['Free wash day, bhau. Municipal scheme.', 'Foam, polish, and one wax for the soul.', 'Sign here. In the air is fine.'],
      yes: 'Free? Why did you not say free first?',
      no: 'The municipality gives nothing for free. Move.',
    },
    {
      k: 'lizard',
      n: 'Something under the seat',
      s: 'It is asleep. For now',
      hard: 1.15,
      L: [
        'Do not move. Slowly, bhau. It is sleeping.',
        'A small one. Or the tail of a large one.',
        'My uncle is a vet. I will take the % straight to him.',
      ],
      yes: 'Take it! Take it! Keep the cushions!',
      no: 'That is my lunch bag, you donkey.',
    },
  ];
  const fill = (t, v) => t.replace(/%/g, v ? short(v).split(' ').pop() : 'car');
  function say(who, t, s) {
    if ((UI.talking && GAME.active && GAME.active.run) || CINEon()) return;
    UI.say(who, t, s || Math.max(2.2, t.length * 0.055));
  }
  const CINEon = () => typeof CINE !== 'undefined' && CINE.on;
  /* ---------- whose is it? Every parked vehicle has an owner, always the same one, with a temper of his own ---------- */
  function gdOf(v) {
    if (!v || v.type === 'police' || v.noEnter || v === GAME.taxi || v.rec !== undefined || v.owned || v.job || v.wrecked) return null;
    if (v.gd) return v.gd;
    const p = v.park;
    if (!p || !VAL[v.type]) return null;
    const s = p.i * 7919 + 77,
      h = n => hash(s + n * 131),
      r = h(1),
      t = crewOf(p),
      q = specOf(p);
    return (v.gd = {
      st: 'his',
      seed: s,
      val: VAL[v.type] * (q ? 1.25 : 1),
      home: [v.x, v.z, v.yaw],
      park: p,
      crew: t,
      spec: q,
      tem: r < 0.32 ? 'run' : r < 0.58 ? 'ride' : r < 0.86 ? 'ring' : 'shrug',
      nm: '',
      o: null,
      wait: 0,
      hot: 0,
    });
  }
  /* one parked vehicle in eleven belongs to the crew of the neighbourhood; a pennant in their colour says so */
  function crewOf(p) {
    if (p.cw === undefined) {
      const t = p.type !== 'taxi' && p.type !== 'auto' && !specOf(p) && hash(p.i * 977 + 5) < 0.09 ? turfAt(p.x, p.z) : null;
      p.cw = t ? t.i : -1;
    }
    const t = p.cw >= 0 ? TURF[p.cw] : null;
    return t && !t.own && CANON.corners() > 1 ? t : null;
  }
  const specOf = p => (p && p.spec !== undefined && G.list && !G.list.got[p.spec] ? SPEC[p.spec] : null);
  /* a driver in traffic: his vehicle, his temper */
  function drvGd(v, p) {
    const r = rng();
    return (v.gd = {
      st: 'his',
      seed: v.id * 131 + 7,
      val: VAL[v.type] || 2,
      home: [v.x, v.z, v.yaw],
      tem: r < 0.42 ? 'run' : r < 0.84 ? 'ring' : 'shrug',
      nm: '',
      o: p ? p.o : null,
      wait: 0,
      hot: 0,
      drv: 1,
      man: p || null,
    });
  }
  /* an owner or a driver may be a woman: the same words, turned round */
  const HERS = {
      'He is already on his way': 'She is already on her way',
      'He has said no': 'She has said no',
      'Tell him a sad story': 'Tell her a sad story',
      'Half the deposit, if he believes it': 'Half the deposit, if she believes it',
      'Buy it from him': 'Buy it from her',
      'Time is up: the deposit is his': 'Time is up: the deposit is hers',
      'Now he calls it stolen': 'Now she calls it stolen',
      'He looks straight ahead': 'She looks straight ahead',
      'Pay him to lend it': 'Pay her to lend it',
      'He takes the train home': 'She takes the train home',
      'Let him go': 'Let her go',
      'Sorry, wrong man': 'Sorry, wrong person',
      'His vehicle has been chosen for the hero': 'Her vehicle has been chosen for the hero',
      'All fair and square. Leave it at any kerb when you have finished; he will find it.':
        'All fair and square. Leave it at any kerb when you have finished; she will find it.',
      'Keep the needle in the green. He will understand it later, and then he will not be pleased.':
        'Keep the needle in the green. She will understand it later, and then she will not be pleased.',
    },
    hers = (o, t) => (o && o.k === 'f' && HERS[t]) || t,
    hersAll = (o, L) => {
      if (o && o.k === 'f') for (const r of L) for (const k of ['n', 's', 'd']) if (HERS[r[k]]) r[k] = HERS[r[k]];
      return L;
    };
  const nameOf = (g, o) =>
    g.nm || (g.nm = (o && o.k === 'f' ? SHE : HE)[Math.floor(hash(g.seed + 9) * (o && o.k === 'f' ? SHE : HE).length)]);
  /* ---------- who could notice: a clear view from close by; officers count apart ---------- */
  function eyes(x, z, skip) {
    let n = 0,
      cop = null,
      near = null,
      b = 1e9;
    const sees = (p, d, R) =>
      d < R && (d < 4 || Math.abs(wrapA(Math.atan2(x - p.x, z - p.z) - p.yaw)) < 1.5) && clearSight(p.x, (p.y || 0) + 1.55, p.z, x, 1.3, z);
    for (const p of PEDS) {
      if (p === skip || p.gone || p.foe || p.friend || p.st === 'down' || (p.st === 'sit' && p.mode !== 'sit')) continue;
      const d = hyp(p.x - x, p.z - z);
      if (!sees(p, d, p.cop ? 34 : 17)) continue;
      if (p.cop) cop = cop || p;
      else {
        n++;
        if (d < b) {
          b = d;
          near = p;
        }
      }
    }
    for (const v of VEHS) if (!cop && v.type === 'police' && v.driver && v !== PL.on && sees(v, hyp(v.x - x, v.z - z), 40)) cop = v;
    return { n, cop, near };
  }
  /* the police hear of it. sure: somebody has read them the number plate */
  function tell(k, x, z, sure, v = G.v) {
    if (GAME.noHeat || !GAME.on) return;
    if (lawful()) {
      const c = v && v.gd && v.gd.drv && !v.gd.fool ? 'pull' : 'theft';
      if (sure) LAW.known(c, k, x, z, { v });
      else crimeSeen(c, x, z, { heat: k, v });
      return;
    }
    addHeat(sure ? Math.max(0.25, 1.04 - WANTED.heat) : k);
  }
  /* something is going on here, for all to see: heads turn, and who is in town decides what follows. LAW: his officers and witnesses. MINDS: a
   passer-by takes out his phone, where you can see it and talk to him. Neither: somebody may ring from somewhere */
  function seen(c, v, heat, r) {
    if (!GAME.on) return;
    const q = GAME.noHeat ? 0 : heat,
      law = lawful(),
      E = eyes(v.x, v.z, v.gd && v.gd.man);
    if (typeof NOTICE !== 'undefined') NOTICE.note('take', v.x, v.z, { by: 'you', v, sev: 0.5, heat: law ? 0 : q });
    if (!q) return;
    if (law) crimeSeen(c, v.x, v.z, { heat: q, v, r: r || 24 });
    else if (E.cop) tell(1, v.x, v.z, 1, v);
    else if (typeof NOTICE === 'undefined' && E.n && rng() < Math.min(0.6, 0.13 * E.n)) G.calls.push({ t: 6 + rng() * 4, v, k: 0.6 });
  }
  /* and it is over: whoever was about to ring puts the phone away */
  function hush(v) {
    if (typeof hotPlate === 'function') hotPlate(v, 0);
    /* whoever is telling the police about this vehicle just now can put the phone away again */ if (lawful() && LAW.callers)
      for (const p of LAW.callers.slice()) if (p.wit && p.wit.o && p.wit.o.v === v) LAW.stopWit(p);
    if (typeof NOTICE === 'undefined') return;
    for (const e of NOTICE.ev) if (e.v === v && e.k === 'take') e.heat = 0;
    const c = NOTICE.call;
    if (c && c.ev.v === v && c.ev.k === 'take') NOTICE.stopCall(c.p);
  }

  /* ============================================================
   THE GAME OF NERVE: he stands there as if he owned the thing, and the needle shows how much he believes it himself
   ============================================================ */
  /* o: { v, need: seconds in the green, hard: 1 = usual, lines, title, ok(), no(why) } */
  function nerve(o) {
    const s = rng() < 0.5 ? -1 : 1,
      ease = Math.min(3, N.fails);
    Object.assign(N, {
      on: true,
      o,
      a: s * 0.18,
      w: s * 0.4,
      k: 0,
      t: 0,
      u: 0,
      g: clamp(0.4 - 0.035 * (o.hard - 1) + ease * 0.035, 0.3, 0.55),
      need: o.need * (GAME.active && GAME.active.run ? 0.65 : 1),
      hard: o.hard * (1 - 0.14 * ease),
      ph: [rng() * TAU, rng() * TAU, rng() * TAU],
      li: 0,
      lt: 0,
      bt: 0,
      et: 0,
      eyes: { n: 0 },
    });
    PL.act = null;
    PL.block = false;
    G.el.nrv.classList.add('on');
    document.body.classList.add('nv');
    dialGreen();
    SND.ui(1);
    if (!LIFE.seen.nerve) {
      LIFE.seen.nerve = 1;
      UI.hint('Keep the needle in the green  {steer}   {enter} step back');
    }
  }
  function nerveStep(dt) {
    const n = N,
      o = n.o;
    if (
      PL.dead ||
      PL.sea ||
      PL.on ||
      PL.person.st === 'down' ||
      PANEL.on ||
      GAME.lock > 0 ||
      PL.fightT > 5.5 ||
      (o.v && (o.v.gone || !VEHS.includes(o.v) || hyp(o.v.x - PL.x, o.v.z - PL.z) > 7))
    )
      return nerveEnd(0, 'broken');
    n.t += dt;
    if ((n.et -= dt) < 0) {
      n.et = 0.5;
      n.eyes = eyes(PL.x, PL.z, o.skip);
    }
    const E = n.eyes,
      h = n.hard * (0.85 + 0.12 * Math.min(5, E.n) + (E.cop ? 0.5 : 0)) * (1 - 0.15 * WX.rain),
      t = n.t,
      ns = h * (Math.sin(t * 2.3 + n.ph[0]) * 0.9 + Math.sin(t * 3.9 + n.ph[1]) * 0.7 + Math.sin(t * 6.7 + n.ph[2]) * 0.35);
    n.w += (n.a * 3.2 + ns * 1.1 + n.u * 6) * dt;
    n.w *= Math.exp(-3.4 * dt);
    n.a += n.w * dt;
    const A = Math.abs(n.a);
    n.k = A < n.g ? n.k + dt / n.need : Math.max(0, n.k - (dt * 0.3) / n.need);
    /* the heart is heard when it goes badly; he talks to himself all the while */ if ((n.bt -= dt) < 0) {
      n.bt = lerp(1.0, 0.34, A);
      SND.thud(0.1 + 0.22 * A);
      if (A > 0.6) rumble(0, 0.25 * A, 60);
    }
    if ((n.lt -= dt) < 0) {
      n.lt = 1.9;
      n.say = fill(o.lines[n.li++ % o.lines.length], o.v);
    }
    if (A >= 1) return nerveEnd(0, 'slip');
    if (n.k >= 1) nerveEnd(1);
  }
  function nerveEnd(ok, why) {
    const o = N.o;
    if (!N.on) return;
    N.on = false;
    N.o = null;
    G.el.nrv.classList.remove('on');
    document.body.classList.remove('nv');
    if (ok) {
      N.fails = Math.max(0, N.fails - 1);
      SND.jingle('blip');
      o.ok();
    } else {
      if (why === 'slip') {
        N.fails++;
        SND.jingle('fail');
      }
      if (o.no) o.no(why);
    }
  }
  /* ---------- walking up to the door by himself ---------- */
  const SIDE_ = v => (v.S.two ? [0.52, 0.05] : v.type === 'bus' ? [v.S.hw + 0.45, busAt(v).zf] : [v.S.hw + 0.42, v.S.drv[2] + 0.12]);
  /* round the corners of the vehicle, never through it: points in its own frame */
  function wayTo(v, x, z, gx, gz) {
    const hw = v.S.hw + 0.12,
      hl = v.S.hl + 0.12,
      cw = v.S.hw + 0.46,
      cl = v.S.hl + 0.46,
      cuts = (a, b) => {
        let t0 = 0,
          t1 = 1;
        for (const [p, d, h] of [
          [a[0], b[0] - a[0], hw],
          [a[1], b[1] - a[1], hl],
        ]) {
          if (Math.abs(d) < 1e-6) {
            if (Math.abs(p) >= h) return false;
            continue;
          }
          let q = (-h - p) / d,
            r = (h - p) / d;
          if (q > r) [q, r] = [r, q];
          t0 = Math.max(t0, q);
          t1 = Math.min(t1, r);
        }
        return t1 - t0 > 0.02;
      };
    const S = [x, z],
      E = [gx, gz],
      C = [
        [cw, cl],
        [cw, -cl],
        [-cw, -cl],
        [-cw, cl],
      ];
    let best = [E],
      bl = 1e9;
    const go = P => {
      let l = 0;
      for (let i = 1; i < P.length; i++) {
        if (cuts(P[i - 1], P[i])) return;
        l += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      }
      if (l < bl) {
        bl = l;
        best = P.slice(1);
      }
    };
    go([S, E]);
    if (bl > 1e8)
      for (let i = 0; i < 4; i++) {
        go([S, C[i], E]);
        go([S, C[i], C[(i + 1) % 4], E]);
        go([S, C[i], C[(i + 3) % 4], E]);
      }
    return { P: best, l: Math.min(bl, 30) };
  }
  function doorOf(v) {
    const [lx, lz] = inFrame(v, PL.x, PL.z),
      [w, z] = SIDE_(v);
    let B = null;
    for (const s of v.type === 'bus' ? [1] : [-1, 1]) {
      const q = toWorld(v, s * w, z),
        W = wayTo(v, lx, lz, s * w, z),
        c = W.l + (distSolid(q[0], q[1], 0.26) || groundAt(q[0], q[1], v.y0 + 0.5) < -0.5 ? 50 : 0);
      if (!B || c < B.c) B = { s, c, P: W.P, z, w };
    }
    return B;
  }
  /* he strolls there; then `then` is called. Any push on the stick breaks it off */
  function strollTo(v, then) {
    const D = doorOf(v);
    N.walk = { v, D, i: 0, t: 0, then };
    if (typeof goTo === 'undefined' && PL.item && !IT[PL.item].w) letGo();
  }
  function walkStep(dt) {
    const w = N.walk,
      v = w.v;
    w.t += dt;
    if (v.gone || !VEHS.includes(v) || PL.on || PL.dead || PL.sea || PL.person.st === 'down' || PANEL.on || far(v, PL) > 14) {
      N.walk = null;
      return;
    }
    const P = w.D.P,
      e = P[Math.min(w.i, P.length - 1)],
      q = toWorld(v, e[0], e[1]),
      dx = q[0] - PL.x,
      dz = q[1] - PL.z,
      l = hyp(dx, dz) || 1e-3,
      last = w.i >= P.length - 1;
    if (l < (last ? 0.3 : 0.42)) {
      if (!last) {
        w.i++;
        return;
      }
      N.walk = null;
      w.then();
      return;
    }
    if (w.t > 4.5) {
      N.walk = null;
      const k = nearestOn(v, PL.x, PL.z);
      if (hyp(k[0] - PL.x, k[1] - PL.z) < 1.7) w.then();
      return;
    }
    w.x = dx / l;
    w.z = dz / l;
    w.m = last && l < 0.8 ? 0.55 : 1;
  }
  /* what he looks like while he does it: a hand on the roof, the other at his cap, swaying with the needle */
  const swayPre = c => {
    if (c !== PL.person || !N.on) return;
    const a = N.a;
    c.dip = -0.012 - 0.02 * Math.abs(a) * Math.abs(Math.sin(c.t * 17));
    adj(1, 0, 0, 1, -0.16 * a);
    adj(5, 0, 1, 0, 0.55 * Math.sin(N.t * 1.5));
    bendF(-0.05);
  };
  function swayPost(c) {
    if (c !== PL.person || !N.on) return;
    const w = smooth(0, 0.35, N.t),
      v = N.o.v;
    if (v) {
      const q = nearestOn(v, PL.x, PL.z),
        y = v.y0 + (v.S.two ? 0.98 : Math.min(v.S.h - 0.03, 1.46)),
        d = hyp(q[0] - PL.x, q[1] - PL.z);
      if (d < 1.1) reach(c, 'R', q[0], y, q[1], -0.6, -0.7, -0.4, w, true);
    }
    const u = smooth(0.55, 0.8, Math.sin(N.t * 1.25));
    reach(c, 'L', lerp(0.25, 0.1, u), lerp(0.98, 1.71, u), lerp(0.02, 0.13, u), 0.9, -0.2, lerp(-0.5, 0.3, u), w * 0.9);
  }

  /* ============================================================
   TAKING IT
   ============================================================ */
  /* F beside a vehicle that has an owner */
  function tryTake(v, g) {
    if (WANTED.stars > 0 || PEDS.some(p => p.foe && p.mad && p.st !== 'down' && far(p, PL) < 13)) {
      /* no time for theatre: in, and everybody has seen it */ getIn(v);
      return;
    }
    if (GAME.t < g.wait) {
      UI.toast('Not now. People are still looking');
      return;
    }
    const n = short(v);
    strollTo(v, () => {
      PL.vx = PL.vz = 0;
      nerve({
        v,
        need: 1.35 + 0.42 * g.val,
        hard: 0.72 + 0.16 * g.val,
        title: 'Full confidence',
        lines: MUTTER.slice().sort(() => rng() - 0.5),
        ok: () => {
          UI.toast('Nobody asks a man who whistles');
          g.calm = 1;
          getIn(v);
        },
        no: why => {
          if (why !== 'slip') return;
          g.wait = GAME.t + 14;
          const E = eyes(PL.x, PL.z);
          if (E.near) {
            E.near.yaw = Math.atan2(PL.x - E.near.x, PL.z - E.near.z);
            SND.shout(E.near);
            say('Passer-by', fill(pick(WHOSE), v), 2.6);
          } else say('Arjun', 'Wrong ' + n.split(' ').pop() + '. Same colour. Sorry, sorry.', 2.4);
          if (E.cop && !lawful()) addHeat(0.3);
        },
      });
    });
  }
  function getIn(v) {
    if (typeof goTo === 'function' && goTo(v, 'drv', null) !== false) return;
    enterVehicle(v);
  }
  /* he sits in somebody else's vehicle: from here on it is looked for */
  function took(v, g, p) {
    const E = eyes(v.x, v.z, p);
    if (G.v && G.v !== v) over_(G.v, 'left');
    G.v = v;
    Object.assign(g, { st: 'taken', hp0: v.hp, t: 0, off: 0, late: 0, grace: 0 });
    g.hot = g.hot0 = 95 + 35 * g.val;
    G.look = 0;
    G.stop = null;
    G.n.took++;
    /* a calm hand on the door convinces even khaki, until the owner opens his mouth. By force, everybody has seen it */
    if (g.calm) {
      g.calm = 0;
      if (E.cop && E.cop.o) say('Constable', 'Good evening, saheb.', 2);
    } else if (p) seen('pull', v, 0.5);
    else if (E.cop && !g.crew) seen('theft', v, 0.4, 12);
    if (typeof hotPlate === 'function' && !(g.sleep > 0) && !g.crew && !GAME.noHeat) hotPlate(v, g.hot);
    if (g.crew) crewComes(v, g);
    else if (g.sleep > 0) {
      /* he believed the tale and has not understood yet */
    } else {
      const m = p || (rng() < 0.8 ? ownerMan(v, g) : null);
      if (m) manSet(m, v, g, 'notice');
      else g.late = 40 + rng() * 45;
    }
    if ((v.type === 'taxi' || v.type === 'auto') && !g.sleep) {
      CAREER.p = Math.max(0, CAREER.p - 2);
      if (G.scold !== G.day) {
        G.scold = G.day;
        sendMail(
          'Sunanda Tai',
          'Somebody drove off with a driver’s own ' +
            (v.type === 'auto' ? 'rickshaw' : 'cab') +
            ' today. A whole family eats from that meter. If you hear who it was, Arjun, tell him the stand is looking at him.',
        );
      }
    }
    homeMark(v, g);
    if (!LIFE.seen.hot) {
      LIFE.seen.hot = 1;
      setTimeout(() => {
        if (G.v === v) UI.hint('Put it back where it stood and all is forgiven. Or leave it, and it finds its owner');
      }, 5200);
    }
  }
  /* the spot it stood on: a marker only while you sit in it */
  function homeMark(v, g) {
    if (G.mk) unmark(G.mk);
    G.mk = marker(g.home[0], g.home[1], { icon: 'P', r: 3.2, col: [0.45, 0.8, 1.5], label: 'Where the ' + short(v) + ' stood' });
  }
  /* over, one way or another. how: back · left · sold · lost · bust */
  function over_(v, how) {
    const g = v.gd;
    if (G.v === v) {
      G.v = null;
      G.look = 0;
      G.stop = null;
      if (G.mk) {
        unmark(G.mk);
        G.mk = null;
      }
    }
    if (!g) return;
    hush(v);
    G.calls = G.calls.filter(c => c.v !== v);
    for (const t of G.tails) if (t.tail && t.tail.v === v) t.tail.end = 1;
    const was = g.st;
    g.st = how === 'back' ? 'his' : 'done';
    g.hot = 0;
    g.sleep = 0;
    v.mine = 0;
    if (how !== 'sold') v.keep = false;
    if (g.man && g.man.gz && how !== 'back') g.man.gz.st = 'leave';
    if (how === 'left' && was !== 'done' && !v.gone && VEHS.includes(v)) {
      if (far(v, PL) > 70 || unseen(v.x, v.z)) v.gone = 1;
      else v.left = 0;
    }
  }
  /* out of the camera's sight, or behind a wall */
  const unseen = (x, z, y = 1.1) => {
    const c = camera.position,
      dx = x - c.x,
      dz = z - c.z,
      l = hyp(dx, dz) || 1;
    return l > 130 || (dx * camF.x + dz * camF.z) / l < 0.3 || !clearSight(c.x, c.y, c.z, x, y, z, false);
  };
  function hidden(x, z, r0, r1) {
    for (let i = 0; i < 34; i++) {
      const a = rng() * TAU,
        r = lerp(r0, r1, rng()),
        X = x + Math.sin(a) * r,
        Z = z + Math.cos(a) * r;
      if (distSolid(X, Z, 0.45) || !LAND(X, Z) || groundAt(X, Z, 0.5) < -0.1 || (i < 24 && !clearLine(X, Z, x, z)) || !unseen(X, Z))
        continue;
      return [X, Z];
    }
    return null;
  }

  /* ============================================================
   THE OWNER: an ordinary passer-by turns out to be him; if nobody suitable is about he comes round the corner
   ============================================================ */
  const OWNERS = new Set([
    'office',
    'student',
    'man',
    'uncle',
    'kurta',
    'sardar',
    'saree',
    'suit',
    'modern',
    'hijab',
    'ajoba',
    'walker',
    'tourist',
  ]); /* who drives a car of his own: nobody at work in the street */
  const plain_ = p =>
    !p.foe &&
    !p.cop &&
    !p.friend &&
    !p.hold &&
    !p.keep &&
    !p.brain &&
    !p.gone &&
    !p.wit &&
    !p.o.ball &&
    !p.o.hold &&
    !p.fix &&
    !p.sc &&
    !p.cart &&
    !p.cross &&
    (!p.role || OWNERS.has(p.role)) &&
    p.st !== 'down' &&
    p.mode !== 'flee' &&
    p.mode !== 'keep' &&
    p.mode !== 'sit' &&
    p.y > -0.5;
  /* he leaves the friends he was walking or talking with; they go on without him */
  function loose(p) {
    for (const q of PEDS)
      if (q.lead === p) {
        q.lead = null;
        q.tk = undefined;
      }
    p.lead = p.grp = p.go = p.kg = p.ho = p.act = null;
    if (p.mode === 'stay' || p.mode === 'kerb') {
      p.mode = 'walk';
      p.tm = 9;
    }
    p.tk = undefined;
  }
  const KIN = ['office', 'uncle', 'saree', 'man', 'suit', 'uncle', 'kurta', 'modern', 'office', 'sardar'];
  function ownerMan(v, g, r1 = 30) {
    let f = g.man && !g.man.gone && PEDS.includes(g.man) && g.man.st !== 'down' ? g.man : null,
      b = 1e9;
    if (!f && !g.o)
      for (const p of PEDS) {
        if (!plain_(p)) continue;
        const d = far(p, v);
        if (d < 3.5 || d > r1) continue;
        const k = Math.abs(d - 10) + (p.hot ? 8 : 0);
        if (k < b) {
          b = k;
          f = p;
        }
      }
    if (!f) {
      const s = hidden(v.x, v.z, 9, 27);
      if (!s) return null;
      f = newPerson(
        RNG(g.seed),
        v.type === 'taxi' || v.type === 'auto' ? 'cabbie' : KIN[g.seed % KIN.length],
        s[0],
        Math.max(0, groundAt(s[0], s[1], 0.6)),
        s[1],
        Math.atan2(v.x - s[0], v.z - s[1]),
      );
      if (g.o) {
        f.o = g.o;
        f.role = g.o.role;
      }
      f.hp = 30;
      onBlock(f);
      addPed(f);
    }
    g.man = f;
    g.o = f.o;
    nameOf(g, f.o);
    return f;
  }
  /* somebody made on the spot needs a block, a side and a pace before he can walk like the others */
  function onBlock(p) {
    p.wsp = 1.25;
    p.dir = p.id % 2 ? 1 : -1;
    p.ins = 1.4;
    const b = blockAt(p.x, p.z);
    if (b >= 0 && b < medOff) {
      p.b = b;
      p.rt = ringNearest(b, p.x, p.z);
      p.mode = 'walk';
      p.st = 'walk';
      p.tm = 9;
    } else {
      p.mode = 'stand';
      p.st = 'idle';
      p.tm = 1e9;
    }
  }
  /* stands there a little longer, then joins the others on the pavement */
  function standBy(p, s) {
    p.hold = p.keep = false;
    p.brain = (q, dt) => {
      q.sp = 0;
      if (q.st !== 'down' && (s -= dt) > 0) return;
      q.brain = null;
      if (q.st !== 'down') {
        strollOff(q);
        q.tk = undefined;
      }
    };
  }
  /* st: notice run door puff ring shrug come talk wait thank take leave */
  function manSet(p, v, g, st) {
    p.o.umb = p.ub = null;
    loose(p);
    if (p.gz && p.gz.ph) p.gz.ph();
    Object.assign(p, { gz: { v, g, st, t: 0, T: 0 }, keep: true, cross: false, pz: null });
    if (p.brain === null || p.brain === undefined || p.brain === manBrain) p.brain = manBrain;
    else if (p.inV) p.brain1 = manBrain;
    else p.brain = manBrain;
    g.man = p;
    g.o = p.o;
    nameOf(g, p.o);
    return p;
  }
  function manTo(p, st) {
    const q = p.gz;
    if (q.ph) {
      q.ph();
      q.ph = null;
    }
    q.st = st;
    q.t = 0;
    q.s1 = 0;
    p.pz = null;
  }
  function manFree(p, away) {
    const q = p.gz;
    if (q && q.ph) q.ph();
    p.gz = null;
    p.pz = null;
    if (p.brain === manBrain) p.brain = null;
    p.keep = false;
    if (p.st === 'down') return;
    if (away) {
      p.mode = 'flee';
      p.fx = p.x - PL.x;
      p.fz = p.z - PL.z;
      p.tm = 5;
    } else {
      strollOff(p);
      p.tk = undefined;
    }
  }
  /* on foot after something: straight at it, round what is in the way */
  function step_(p, x, z, sp, dt, stop = 0) {
    const dx = x - p.x,
      dz = z - p.z,
      d = hyp(dx, dz) || 1e-3;
    if (d <= stop) {
      p.sp = damp(p.sp || 0, 0, 10, dt);
      p.st = 'idle';
      p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 7, dt);
      return d;
    }
    p.swT = Math.max(0, (p.swT || 0) - dt);
    p.yaw = dampA(p.yaw, Math.atan2(dx, dz) + (p.swT > 0 ? (p.swS || 1) * 1.2 : 0), 9, dt);
    p.sp = damp(p.sp || 0, Math.min(sp, (d - stop) * 3 + 0.4), 6, dt);
    p.st = 'walk';
    const x0 = p.x,
      z0 = p.z;
    p.x += Math.sin(p.yaw) * p.sp * dt;
    p.z += Math.cos(p.yaw) * p.sp * dt;
    pushOut(p, 0.3);
    vehiclesNear(p.x, p.z, 6, v => {
      const [lx, lz] = inFrame(v, p.x, p.z),
        hw = v.S.hw + 0.26,
        hl = v.S.hl + 0.26;
      if (Math.abs(lx) > hw || Math.abs(lz) > hl) return;
      const q = hw - Math.abs(lx) < hl - Math.abs(lz) ? toWorld(v, Math.sign(lx || 1) * hw, lz) : toWorld(v, lx, Math.sign(lz || 1) * hl);
      p.x = q[0];
      p.z = q[1];
    });
    p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y + 0.4)), 14, dt);
    p.onWalk = p.y > 0.1;
    p.mvT = (p.mvT || 0) + dt;
    p.mvD = (p.mvD || 0) + hyp(p.x - x0, p.z - z0);
    if (p.mvT > 0.7) {
      if (p.mvD < 0.7 * Math.min(sp, 1.5) * 0.3) {
        p.swT = 0.7;
        p.swS = -(p.swS || 1);
        p.jam = (p.jam || 0) + 1;
      } else p.jam = 0;
      p.mvT = p.mvD = 0;
    }
    return d;
  }
  const stand = (p, dt, x = PL.x, z = PL.z) => {
    p.sp = damp(p.sp || 0, 0, 10, dt);
    if (p.st === 'walk' || p.st === 'hit') p.st = 'idle';
    p.yaw = dampA(p.yaw, Math.atan2(x - p.x, z - p.z), 7, dt);
  };
  function phoneOut(p) {
    const o = p.o;
    p.o = Object.assign({}, o, { phone: 1, umb: null, bag: null, prop: null, hold: null, hs: null });
    p.var = 0;
    p.wear = p.wo = null;
    p.gz.ph = () => {
      p.o = o;
      p.wear = p.wo = null;
    };
  }
  function manBrain(p, dt) {
    const q = p.gz;
    if (!q) {
      p.brain = null;
      p.keep = false;
      return;
    }
    const v = q.v,
      g = q.g;
    q.t += dt;
    q.T += dt;
    if (p.st === 'down') {
      q.fell = 1;
      pedAI(p, dt);
      return;
    }
    if (p.stun > 0) {
      p.stun -= dt;
      p.x += (p.vx || 0) * dt;
      p.z += (p.vz || 0) * dt;
      pushOut(p, 0.3);
      if (p.stun <= 0) {
        p.st = 'idle';
        q.fell = 1;
      }
      return;
    }
    if (q.fell && ['notice', 'run', 'door', 'come', 'talk', 'wait'].includes(q.st)) {
      q.fell = 0;
      p.mode = 'walk';
      manTo(p, 'ring');
    }
    const gone = v.gone || !VEHS.includes(v),
      mine = g.st === 'taken' && !gone,
      d = gone ? 1e9 : hyp(v.x - p.x, v.z - p.z),
      dp = far(p, PL),
      sp = gone ? 0 : Math.abs(v.v || 0);
    if (dp > 190) {
      p.gone = true;
      p.keep = false;
      return;
    }
    switch (q.st) {
      case 'notice':
        stand(p, dt, v.x, v.z);
        if (q.t > 0.3 && !q.s1) {
          q.s1 = 1;
          SND.shout(p);
          p.pz = 'fist';
          say(nameOf(g, p.o), fill(g.tem === 'shrug' ? pick(SHRUG) : pick(SHOUT), v));
          if (mine && !g.drv && g.tem !== 'shrug') seen('theft', v, 0.4);
          if (typeof MINDS !== 'undefined') MINDS.feel(p, '', g.drv ? -0.4 : -0.3, 0.1, -0.5);
        }
        if (q.t > (g.tem === 'shrug' ? 3 : 0.85)) manTo(p, !mine ? 'leave' : g.tem === 'shrug' ? 'leave' : 'run');
        if (g.tem === 'shrug' && g.hot) g.hot = Math.min(g.hot, 20);
        return;
      case 'run': {
        if (!mine) return manTo(p, g.st === 'his' ? 'thank' : 'leave');
        const L = g.tem === 'run' ? 9 : g.tem === 'ride' ? 3.2 : 4.5,
          k = nearestOn(v, p.x, p.z),
          e = step_(p, k[0], k[1], g.tem === 'run' ? 5.5 : 5.0, dt, 0.5);
        if (sp > 3 && e < 1.1) p.pz = 'fist';
        if (e < 1.3 && sp < 1.6) return manTo(p, 'door');
        if ((q.t > L && e > 3) || q.t > 15) manTo(p, g.tem === 'ride' && sp > 1 ? 'ride' : g.tem === 'ring' ? 'ring' : 'puff');
        return;
      }
      case 'door': {
        if (!mine) return manTo(p, g.st === 'his' ? 'thank' : 'leave');
        const k = nearestOn(v, p.x, p.z),
          e = hyp(k[0] - p.x, k[1] - p.z);
        if (e > 3.2) return manTo(p, 'run');
        if (e > 0.8) step_(p, k[0], k[1], 3.6, dt, 0.55);
        else stand(p, dt, v.x, v.z);
        if (PL.on !== v) {
          if (q.t > 4 || (q.t > 1.4 && far(PL, v) > 2)) manTo(p, 'take');
          return;
        }
        p.pz = 'bang';
        if (Math.floor(q.t * 1.7) > Math.floor((q.t - dt) * 1.7)) SND.thud(0.45);
        if (!q.s1) {
          q.s1 = 1;
          say(nameOf(g, p.o), fill(pick(DOOR), v));
        }
        if (q.t > 11) manTo(p, 'ring');
        return;
      }
      case 'puff':
        p.sp = damp(p.sp || 0, 0, 8, dt);
        p.st = 'idle';
        if (!q.s1 && q.t > 0.6) {
          q.s1 = 1;
          if (dp < 45) say(nameOf(g, p.o), pick(PUFF));
        }
        p.pz = q.t < 5 ? 'puff' : null;
        if (q.t > 6) {
          if (mine && g.hot > 0) g.hot = Math.min(g.hot, 60);
          manTo(p, 'leave');
        }
        return;
      case 'ring':
        stand(p, dt, v.gone ? PL.x : v.x, v.gone ? PL.z : v.z);
        if (g.st === 'his') return manTo(p, 'thank');
        if (g.st !== 'taken') return manTo(p, 'leave');
        if (!q.ph) {
          phoneOut(p);
          if (dp < 50) say(nameOf(g, p.o), fill(pick(RING), v));
          q.t = 0;
        }
        if (q.t > 5) {
          tell(0.9, p.x, p.z, 1);
          g.rang = 1;
          UI.toast('The owner has rung the police');
          manTo(p, 'leave');
        }
        return;
      case 'ride': {
        const b = q.t > 14 ? 0 : scooterFor(p, dt);
        if (b === 1) return;
        if (!b) return manTo(p, 'ring');
        climbIn(p, b, inFrame(b, p.x, p.z)[0] < 0 ? -1 : 1, 1.35, ok =>
          ok && !b.gone && b !== PL.on ? mount(p, b, v, g) : manTo(p, 'ring'),
        );
        return;
      }
      case 'come': {
        if (dp > 34 || q.t > 26) return manTo(p, 'leave');
        if (PL.on && PL.on !== v) return manTo(p, 'leave');
        const e = step_(p, PL.x, PL.z, 2.1, dt, 1.55);
        if (e < 1.9 && !PANEL.on && !N.on && !PL.on) {
          manTo(p, 'talk');
          askPanel(p, v, g);
        }
        return;
      }
      case 'talk':
        stand(p, dt);
        if (p.st !== 'talk' && PANEL.on) p.st = 'talk';
        if (!PANEL.on && !N.on && q.t > 1) {
          p.st = 'idle';
          manTo(p, 'leave');
        }
        return;
      case 'in':
        if (q.t > 6) manTo(p, 'leave');
        return; /* nobody finished the motion for him */
      case 'thank': {
        const e = step_(p, PL.x, PL.z, 2.6, dt, 1.7);
        if (e < 2.2 || q.t > 5) {
          if (!q.s1) {
            q.s1 = 1;
            p.st = 'talk';
            if (q.line) say(nameOf(g, p.o), q.line, 3.4);
          }
          if (q.t > 6.5) manTo(p, 'leave');
        }
        return;
      }
      case 'take': {
        if (gone || PL.on === v) return manTo(p, 'leave');
        const [w, z] = SIDE_(v),
          s = inFrame(v, p.x, p.z)[0] < 0 ? -1 : 1,
          W = wayTo(v, ...inFrame(v, p.x, p.z), s * w, z),
          k = toWorld(v, ...W.P[0]),
          e = step_(p, k[0], k[1], 2.4, dt);
        if (W.P.length === 1 && e < 0.5) climbIn(p, v, s, 1, ok => (ok ? homeward(p, v) : manTo(p, 'take')));
        else if (q.t > 9) homeward(p, v);
        return;
      }
      default:
        manFree(p);
    }
  }
  /* in through the door on side s (or a leg over the saddle), then `then` */
  function climbIn(p, v, s, rate, then) {
    if (typeof npcGet !== 'function' || (v.type === 'bus' && s < 0)) {
      then(true);
      return;
    }
    p.gz.st = 'in';
    p.gz.t = 0;
    p.pz = null;
    const ne = v.noEnter;
    v.noEnter = true;
    /* one at a time */ npcGet(p, v, 'drv', v.type === 'bus' ? 1 : s, 1, {
      rate,
      done: (p, ok) => {
        v.noEnter = ne;
        if (p.gz) then(!!ok && PL.on !== v);
      },
    });
  }
  /* his own hands on the wheel again: he drives off into the traffic */
  function seatHim(v, o) {
    const c = (v.hd = newPerson(RNG(v.id * 7919 + 3), 'cabbie', 0, 0, 0, 0));
    c.o = Object.assign({}, o, { umb: null, bag: null, prop: null, hold: null, hs: null, phone: 0 });
    c.st = v.S.pose === 'bike' ? 'ride' : 'drive';
    c.rootQ = new THREE.Quaternion();
    v.driver = (o.shirt || WHITE).slice(0, 3);
  }
  function homeward(p, v) {
    const o = p.o;
    over_(v, 'done');
    v.left = undefined;
    manFree(p);
    p.gone = true;
    SND.door();
    seatHim(v, o);
    v.stand = 0;
    v.gd = null;
    v.park = null;
    driveOff(v);
  }
  /* ---------- the scooter ---------- */
  /* 1 = he is on his way to it, a vehicle = he is there, 0 = none about */
  function scooterFor(p, dt) {
    const q = p.gz;
    let b = q.b;
    if (!b) {
      let d0 = 26;
      for (const v of VEHS)
        if (v.type === 'bike' && v.ai === 'parked' && !v.driver && !v.gd2 && !v.wrecked && v !== q.v && v !== PL.on) {
          const d = far(v, p);
          if (d < d0) {
            d0 = d;
            b = v;
          }
        }
      if (!b) {
        if (dist2cam(p) < 42 && !unseen(p.x, p.z)) {
          step_(p, q.v.x, q.v.z, 5.2, dt);
          return 1;
        }
        const s = roadSpot(p.x, p.z, 40, 6);
        b = newVeh('bike', s.x, s.z, s.yaw, { ai: 'parked', lights: 0.5 });
        b.y0 = b.y = groundAt(s.x, s.z, 30);
        VEHS.push(b);
      }
      b.gd2 = p;
      q.b = b;
    }
    if (b.gone || !VEHS.includes(b) || b === PL.on) return 0;
    const k = nearestOn(b, p.x, p.z);
    return step_(p, k[0], k[1], 5, dt, 0.3) < 0.8 ? b : 1;
  }
  const dist2cam = p => hyp(p.x - camera.position.x, p.z - camera.position.z);
  function mount(p, b, v, g) {
    const o = p.o;
    b.gd2 = null;
    if (b.park) {
      b.park.taken = 1;
      b.park = null;
    }
    manFree(p);
    p.gone = true;
    g.man = null;
    b.gd = null;
    seatHim(b, o);
    Object.assign(b, { ai: 'rocky', keep: true, noEnter: true, stand: 0, lights: 1, tail: { v, g, o, t: 0, lost: 0, say: 3, near: 0 } });
    G.tails.push(b);
    SND.horn3D(b);
  }
  function tailDrive(v, dt) {
    const q = v.tail,
      c = q.v,
      g = q.g;
    q.t += dt;
    const quit = line => {
      if (line && far(v, PL) < 60) say(nameOf(g, q.o), line, 2.6);
      G.tails.splice(G.tails.indexOf(v), 1);
      v.tail = null;
      driveOff(v);
      if (v.ai === 'rocky') v.ai = 'parked';
    };
    if (q.end || g.st !== 'taken' || c.gone || !VEHS.includes(c)) return quit('');
    if (v.hp < 25 || !v.driver) {
      G.tails.splice(G.tails.indexOf(v), 1);
      v.tail = null;
      v.keep = v.noEnter = false;
      v.ai = 'parked';
      v.left = 0;
      if (!g.rang && rng() < 0.6) G.calls.push({ t: 8, v: c, k: 0.7, sure: 1 });
      return;
    }
    const d = far(v, c),
      sp = Math.abs(c.v || 0);
    q.lost = d > 140 ? q.lost + dt : 0;
    if (q.lost > 7 || q.t > 100) {
      if (q.lost > 7) UI.toast('You have lost the owner');
      if (!g.rang && rng() < 0.45) G.calls.push({ t: 10, v: c, k: 0.7, sure: 1 });
      else g.hot = Math.min(g.hot, 45);
      return quit(pick(ENOUGH));
    }
    if ((q.say -= dt) < 0 && d < 34) {
      q.say = 7 + rng() * 5;
      say(nameOf(g, q.o), pick(RIDE), 2.4);
      SND.horn3D(v);
    }
    if (d < 8.5 && sp < 1.8) {
      q.near += dt;
      driveVeh(v, 0, 1, 0, true, dt);
      hitSolids(v);
      settle(v, dt);
      if (q.near > 0.7 && Math.abs(v.v) < 0.8) dismount(v, q);
      return;
    }
    q.near = 0;
    if (d < 26) {
      const s = Math.sin(c.yaw),
        k = Math.cos(c.yaw),
        side = inFrame(c, v.x, v.z)[0] > 0 ? 1 : -1,
        lead = Math.min(1, d / 18);
      pathDrive(
        v,
        dt,
        c.x + k * side * 1.9 - s * 2.5 + (c.vx || 0) * lead,
        c.z - s * side * 1.9 - k * 2.5 + (c.vz || 0) * lead,
        sp + 3 + d * 0.35,
        false,
      );
    } else followRoute(v, dt, c.x, c.z, 15 + Math.min(9, d * 0.07));
  }
  /* he gets off and comes to the window */
  function dismount(v, q) {
    G.tails.splice(G.tails.indexOf(v), 1);
    v.tail = null;
    v.keep = v.noEnter = false;
    v.ai = 'parked';
    v.vx = v.vz = v.v = 0;
    const p = stepOut(v);
    v.driver = null;
    v.hd = null;
    v.stand = -0.16;
    if (!p) return;
    p.o = q.o;
    const g = q.g;
    g.tem = 'ring';
    manSet(p, q.v, g, 'run');
  }

  /* ---------- a crew's own vehicle: they never ring the police, they come themselves ---------- */
  function crewComes(v, g) {
    const t = g.crew;
    let n = 0;
    for (let i = 0; i < 2; i++) {
      const s = hidden(v.x, v.z, 10, 24);
      if (!s) continue;
      const p = makeFoe(t, s[0], s[1], { mad: true, arm: 0.4 });
      p.life = 34;
      n++;
      if (n === 1) {
        SND.shout(p);
        say(t.crew.replace(/s$/, ''), 'Oye! Do you know whose ' + short(v).split(' ').pop() + ' that is?', 3);
      }
    }
    for (const p of PEDS) if (p.foe && p.turf === t && far(p, v) < 45) p.mad = true;
  }

  /* ============================================================
   WHILE YOU HAVE IT: the plate is known. Officers near the road read it, given time; out of their sight it is slowly forgotten
   ============================================================ */
  function hotStep(dt) {
    for (let i = G.calls.length - 1; i >= 0; i--) {
      const c = G.calls[i];
      if ((c.t -= dt) > 0) continue;
      G.calls.splice(i, 1);
      if (c.v && c.v.gd && c.v.gd.st === 'taken') {
        tell(c.k, c.v.gd.home[0], c.v.gd.home[1], c.sure);
        if (c.sure) {
          c.v.gd.rang = 1;
          UI.toast('The owner has rung the police');
        }
      }
    }
    const v = G.v;
    if (!v) return;
    const g = v.gd;
    if (!g || v.gone || !VEHS.includes(v) || v.blown || v.wrecked) {
      lostIt(v);
      return;
    }
    const me = PL.on === v;
    g.t += dt;
    if (G.mk) G.mk.hide = !me || (g.st !== 'taken' && g.st !== 'lent');
    if (me) g.off = 0;
    else {
      g.off += dt;
      const D = far(v, PL);
      if (g.st === 'lent' || g.st === 'paid') {
        if (g.st === 'paid' && ((g.off > 40 && D > 60) || D > 170)) {
          over_(v, 'left');
          return;
        }
      } else if ((g.off > 7 && D > 22) || D > 120) {
        const m = g.man && g.man.gz && !g.man.gone && g.man.st !== 'down' && far(g.man, v) < 50 ? g.man : null;
        if (m && m.gz.st !== 'take') {
          if (['run', 'door', 'puff', 'ring', 'wait'].includes(m.gz.st)) manTo(m, 'take');
        } else if (!m && (g.off > 16 || D > 120)) {
          if (g.hot > 0) UI.toast('The ' + short(v) + ' is on its way back to its owner');
          over_(v, 'left');
          return;
        }
      }
    }
    if (g.st === 'lent') {
      lentStep(v, g, dt);
      return;
    }
    if (g.st !== 'taken') return;
    if (g.sleep > 0 && (g.sleep -= dt) <= 0) {
      UI.toast('The driver has worked it out');
      tell(0.7, g.home[0], g.home[1], 1);
      g.rang = 1;
    }
    if (g.late > 0 && (g.late -= dt) <= 0) {
      if (g.tem === 'shrug') g.hot = Math.min(g.hot, 20);
      else {
        UI.toast('The owner has come back to an empty space');
        if (rng() < 0.7) {
          tell(0.7, g.home[0], g.home[1], 1);
          g.rang = 1;
        }
      }
    }
    const busy = plateLook(v, g, dt) || G.tails.length > 0 || WANTED.stars > 0;
    if (!busy && !(g.sleep > 0) && g.hot > 0) {
      g.hot -= dt * (me ? 1 : 0.6) * (1 + 0.4 * WX.rain);
      if (g.hot <= 0) {
        g.hot = 0;
        if (typeof hotPlate === 'function') hotPlate(v, 0);
        UI.toast('Nobody is looking for this ' + short(v) + ' any more');
      }
    }
    /* driving a crew's vehicle past their own corner */ if (g.crew && me && g.hot > 0 && hyp(g.crew.ax - v.x, g.crew.az - v.z) < 40)
      for (const p of PEDS)
        if (p.foe && p.turf === g.crew && !p.mad) {
          p.mad = true;
          SND.shout(p);
        }
  }
  function lostIt(v) {
    const g = v.gd;
    if (g && g.st === 'lent') {
      UI.toast('The deposit is gone, and so is the ' + short(v));
      G.owed = 0;
    }
    over_(v, 'lost');
  }
  /* 0..1: how much of the number somebody in khaki has read. True while anybody looks */
  function plateLook(v, g, dt) {
    if (lawful()) {
      /* his officers read number plates themselves */ G.eye = false;
      G.look = 0;
      if (g.sleep > 0) return false;
      g.hot = Math.max(g.hot, isHot(v));
      return WANTED.stars > 0;
    }
    if (G.stop) {
      stopStep(dt);
      return true;
    }
    if (g.hot <= 0 || g.sleep > 0 || PL.on !== v || WANTED.stars > 0 || GAME.noHeat) {
      G.eye = false;
      G.look = Math.max(0, G.look - dt * 0.5);
      return false;
    }
    if ((G.lt = (G.lt || 0) - dt) > 0) return G.eye;
    G.lt = 0.2;
    let s = 0,
      who = null;
    const see = (p, yaw, R) => {
      const dx = v.x - p.x,
        dz = v.z - p.z,
        d = hyp(dx, dz);
      if (d > R || (d > 6 && Math.abs(wrapA(Math.atan2(dx, dz) - yaw)) > 1.35) || !clearSight(p.x, (p.y0 ?? p.y) + 1.6, p.z, v.x, 1.1, v.z))
        return;
      const k = 0.22 + 0.85 * (1 - d / R);
      if (k > s) {
        s = k;
        who = p;
      }
    };
    for (const p of PEDS) if (p.cop && p.st !== 'down' && !p.gone) see(p, p.yaw, 25);
    for (const q of VEHS) if (q.type === 'police' && q.driver && q !== v) see(q, q.yaw, 30);
    G.eye = s > 0;
    G.look = clamp(G.look + (s > 0 ? s * (v.type === 'bike' ? 0.13 : 0.19) * (g.rang ? 1.3 : 1) : -0.05), 0, 1);
    if (G.look >= 1) plateRead(who);
    return G.eye;
  }
  /* a city without patrols of its own: now and then a constable stands at the kerb further on, looking at number plates */
  function beat(dt) {
    if (lawful() || (G.bt = (G.bt ?? 9) - dt) > 0) return;
    G.bt = 3;
    let n = 0;
    for (const p of PEDS)
      if (p.post_ && !p.gone) {
        if (far(p, PL) > 130 && !(G.stop && G.stop.p === p)) {
          p.gone = true;
          p.keep = false;
        } else n++;
      }
    const v = G.v,
      g = v && v.gd;
    if (!v || PL.on !== v || g.st !== 'taken' || g.hot <= 0 || g.sleep > 0 || WANTED.stars > 0 || GAME.noHeat || n > 1 || Math.abs(v.v) < 3)
      return;
    G.bt = 13 + rng() * 14;
    for (let i = 0; i < 12; i++) {
      const r = 72 + rng() * 45,
        a = v.yaw + (rng() - 0.5) * 0.8,
        q = sidewalkNear(v.x + Math.sin(a) * r, v.z + Math.cos(a) * r, 40),
        d = hyp(q[0] - v.x, q[1] - v.z);
      if (d < 58 || d > 135 || !LAND(q[0], q[1]) || blockAt(q[0], q[1]) < 0 || distSolid(q[0], q[1], 0.35)) continue;
      const p = newPerson(RNG(rng() * 1e9), 'police', q[0], CURB, q[1], q[2]);
      Object.assign(p, {
        cop: true,
        post_: 1,
        py: q[2],
        hp: 70,
        keep: true,
        weapon: 'lathi',
        brain: postBrain,
        onWalk: true,
        tm: rng() * 9,
      });
      addPed(p);
      return;
    }
  }
  function postBrain(p, dt) {
    if (p.st === 'down') {
      pedAI(p, dt);
      return;
    }
    if (p.stun > 0) {
      p.stun -= dt;
      return;
    }
    if (WANTED.stars > 0 && far(p, PL) < 45) {
      p.cd = p.cd || 0.6;
      p.brain = copBrain;
      return;
    }
    p.sp = 0;
    p.st = 'idle';
    p.tm += dt;
    p.yaw = dampA(p.yaw, p.py + 0.95 * Math.sin(p.tm * 0.55), 3, dt);
  }
  /* he has it. A constable on foot whistles you to the side and gives you a chance; a jeep comes after you at once */
  function plateRead(p) {
    G.look = 0;
    const v = G.v;
    if (!p.o || (!p.brain && !p.duty)) {
      tell(1, v.x, v.z, 1);
      return;
    }
    SND.shout(p);
    say('Constable', 'Ye! Baajula ghya! That plate is on my list.', 3);
    UI.hint('The constable wants you at the side of the road. Stop, or drive on');
    G.stop = { p, t: 7, w: 0, b0: p.brain, x: v.x, z: v.z };
    p.keep = true;
    p.stop0 = p.brain;
    p.brain = stopBrain;
  }
  function stopBrain(p, dt) {
    const S = G.stop;
    if (!S || S.p !== p) {
      p.brain = p.stop0 || postBrain;
      p.py = p.py ?? p.yaw;
      p.tm = p.tm || 0;
      p.pz = null;
      if (!p.post_) p.keep = false;
      return;
    }
    if (p.st === 'down') {
      pedAI(p, dt);
      return;
    }
    if (p.stun > 0) {
      p.stun -= dt;
      return;
    }
    const v = G.v;
    if (!v) return;
    const k = nearestOn(v, p.x, p.z),
      d = hyp(k[0] - p.x, k[1] - p.z);
    p.pz = d > 4 && !S.w ? 'halt' : null;
    if (Math.abs(v.v || 0) < 1.5) step_(p, k[0], k[1], 3.2, dt, 0.7);
    else stand(p, dt, v.x, v.z);
  }
  function stopStep(dt) {
    const S = G.stop,
      v = G.v,
      p = S.p,
      free = () => {
        p.pz = null;
        p.brain = S.b0 || postBrain;
        p.py = p.py ?? p.yaw;
        p.tm = p.tm || 0;
        G.stop = null;
      };
    if (p.gone || p.st === 'down' || !PEDS.includes(p) || WANTED.stars > 0) {
      free();
      return;
    }
    const d = far(p, v),
      slow = Math.abs(v.v || 0) < 1.5;
    if (S.w === 1) {
      if (PANEL.on) return;
      if (S.ans) {
        const a = S.ans;
        S.ans = null;
        free();
        a(p);
        return;
      }
      if ((!slow && d > 6) || (S.t -= dt) < 0) {
        free();
        tell(1, v.x, v.z, 1);
      }
      return;
    }
    const e = nearestOn(v, p.x, p.z);
    if (slow && hyp(e[0] - p.x, e[1] - p.z) < 1.5) {
      S.w = 1;
      S.t = 9;
      stopPanel(p, v, S);
      return;
    }
    if (!slow || d > 34) S.t -= dt;
    if (S.t < 0 || d > 48) {
      free();
      tell(1, v.x, v.z, 1);
      UI.toast('He has read your plate into his radio');
    }
  }
  function stopPanel(p, v, S) {
    const n = short(v);
    openPanel({
      title: 'Constable',
      dev: 'थांबा',
      sub: 'He has a notebook, and time',
      who: 'Constable',
      line: 'This ' + n + '. Is it yours? Think before you speak.',
      verb: 'Say it',
      back: 'Drive on',
      noItem: 1,
      light: 0.6,
      cam: () => camCar(v, 1.1, 4.6),
      rows: [
        {
          n: '“Sorry, saheb. It is not.”',
          s: 'It goes back to its owner. No fine, no stars',
          pic: 'paper',
          p: null,
          d: 'The quick way out of all this.',
          buy: () => {
            S.ans = () => {
              leaveIt(v);
              over_(v, 'done');
              v.gd = null;
              v.left = 0;
              WANTED.heat = Math.min(WANTED.heat, 0.3);
              say('Constable', 'Good. Now walk. Walking is legal.', 3);
            };
            closePanel();
            return undefined;
          },
        },
        {
          n: '“It is my cousin’s, saheb.”',
          s: 'With a straight face, if you can',
          pic: 'cards',
          p: null,
          d: 'Keep the needle in the green. If he believes you, this plate means nothing to him any more.',
          buy: () => {
            S.ans = q => {
              talkOut(q, v);
            };
            closePanel();
            return undefined;
          },
        },
        {
          n: 'Drive on',
          s: 'And hope he cannot run',
          pic: 'it_tyre',
          p: null,
          d: '',
          buy: () => {
            S.ans = () => tell(1, v.x, v.z, 1);
            closePanel();
            return undefined;
          },
        },
      ],
    });
  }
  /* the same nerve, sitting down: the dial works in the seat too */
  function talkOut(p, v) {
    const g = v.gd;
    seatNerve({
      need: 2.2,
      hard: 1.25,
      title: 'A straight face',
      lines: [
        'My cousin, saheb. He lent it for the wedding.',
        'Which wedding? The... the big one.',
        'You can ring him. He never picks up.',
      ],
      ok: () => {
        say('Constable', 'Hm. Tell your cousin his tyre is soft. Go.', 3);
        if (g) {
          g.hot = Math.min(g.hot, 12);
          g.rang = 0;
          hush(v);
        }
      },
      no: () => {
        say('Constable', 'Cousin? What is his name? Quickly!', 2.6);
        tell(1, v.x, v.z, 1);
      },
    });
  }
  const seatNerve = o => {
    nerve(o);
    N.seat = PL.on;
  };

  /* ============================================================
   GIVING IT BACK
   ============================================================ */
  const dentsOf = (v, g) => Math.max(0, Math.round(g.hp0 - v.hp));
  /* parked where it stood (or handed to him through the window): forgiven, and now and then a tip */
  function giveBack(v, hand) {
    const g = v.gd;
    if (!g || g.busy || g.st !== 'taken') return;
    g.busy = 1;
    try {
      giveBack_(v, g, hand);
    } finally {
      g.busy = 0;
    }
  }
  function giveBack_(v, g, hand) {
    const D = dentsOf(v, g),
      m = hand || ownerMan(v, g),
      who = m ? nameOf(g, m.o) : 'Owner';
    G.n.back++;
    g.wait = GAME.t + 240;
    if (PL.on === v) {
      leaveIt(v);
    }
    const crew = g.crew;
    over_(v, 'back');
    calm();
    if (g.park) {
      v.park = g.park;
      g.park.taken = 0;
      g.park.live = true;
    }
    if (crew) {
      for (const p of PEDS)
        if (p.foe && p.turf === crew && p.life !== undefined) {
          p.mad = false;
          p.life = Math.min(p.life, 4);
        }
      UI.toast('The ' + crew.crew + ' have their ' + short(v) + ' back. They pretend nothing happened');
      return;
    }
    let line,
      tip = 0;
    if (D > 12) {
      line = pick(DENTS);
      const c = Math.min(PL.money, D * 5);
      if (c > 0) {
        deal('For the dents: ' + short(v), c);
        UI.toast('For the dents  ·  −₹' + c);
      }
    } else {
      line = pick(THANKS);
      if (!hand && today(G.tips) < 3) {
        tick1(G.tips);
        tip = Math.round((12 + 14 * g.val) / 5) * 5;
        earn('Tip for bringing it back', tip);
        UI.toast('Forgiven, and a tip for the honesty  ·  +₹' + tip);
        if (today(G.tips) < 3) respect(1);
      } else UI.toast('Forgiven');
    }
    if (typeof MINDS !== 'undefined') {
      MINDS.repAdd(v.x, v.z, D > 12 ? -0.02 : 0.05);
      if (m) MINDS.feel(m, 'sorry', D > 12 ? 0.15 : 0.35, -0.1, 0.4);
    }
    if (m) {
      manSet(m, v, g, hand ? 'take' : 'thank');
      m.gz.line = line;
      if (hand) {
        say(who, line, 3);
        g.st = 'done';
      }
    } else say('Arjun', 'There. As if it had never moved.', 2.4);
  }
  /* one theft given back closes the matter, as long as nothing worse has been added to it */
  function calm() {
    if (lawful()) {
      if (WANTED.stars && WANTED.stars < 3 && [CRIMES.theft.n, CRIMES.pull.n, CRIMES.hot.n].includes(LAW.why)) setWanted(0);
      return;
    }
    if (WANTED.stars < 2) WANTED.heat = Math.min(WANTED.heat, 0.2);
    else WANTED.heat = Math.max(0, WANTED.heat - 1);
  }
  const atHome = (v, g) => hyp(v.x - g.home[0], v.z - g.home[1]) < 9;

  /* ============================================================
   ASKING: the owner can be called over. He lends it for a deposit, listens to a tale, or sells
   ============================================================ */
  const depOf = (v, g) =>
      Math.round(((60 + 95 * g.val) * (g.tem === 'ring' ? 1.5 : g.tem === 'shrug' ? 0.4 : 1) * (g.soft ? 0.5 : 1)) / 10) * 10,
    LEND = 600;
  function askOwner(v, g) {
    if (g.man && g.man.gz && !g.man.gone) {
      UI.toast(hers(g.man.o, 'He is already on his way'));
      return;
    }
    if (g.crew) {
      say('Arjun', 'With that pennant? I know whose it is. Better not to ask.', 3);
      return;
    }
    if (GAME.t < (g.no || 0)) {
      UI.toast(hers(g.o, 'He has said no'));
      return;
    }
    const n = short(v);
    say('Arjun', 'Bhau! Whose ' + n + ' is this?', 2);
    PL.person.pz = 'hail';
    PL.person.pzT = 1.4;
    const m = ownerMan(v, g);
    if (!m) {
      setTimeout(() => UI.toast('Nobody answers. The owner must be far away'), 1400);
      g.no = GAME.t + 30;
      return;
    }
    manSet(m, v, g, 'come');
  }
  function askPanel(p, v, g) {
    const nm = nameOf(g, p.o),
      n = short(v),
      hello = {
        run: 'Mine. Why? Did you touch it?',
        ride: 'That is my ' + n + '. Fast, no?',
        ring: 'Who wants to know?',
        shrug: 'Mine, sadly. You like it? Honestly?',
      }[g.tem],
      L = [
        {
          n: 'Borrow it for ten minutes',
          s: 'The deposit comes back with the ' + n.split(' ').pop(),
          p: depOf(v, g),
          pic: 'cards',
          book: 'Deposit: ' + n,
          d: 'Bring it back here within ten minutes and without new dents, and you get all of it back.',
          buy: () => {
            lend(v, g, depOf(v, g));
            closePanel();
            return undefined;
          },
        },
        g.soft || g.tem === 'shrug'
          ? null
          : {
              n: 'Tell him a sad story',
              s: 'Half the deposit, if he believes it',
              p: null,
              pic: 'paper',
              d: 'Keep the needle in the green.',
              buy: () => {
                closePanel();
                if (p.gz) {
                  p.gz.st = 'talk';
                  p.gz.t = 0;
                }
                nerve({
                  v: null,
                  skip: p,
                  need: 2.1,
                  hard: g.tem === 'ring' ? 1.2 : 0.9,
                  title: 'From the heart',
                  lines: [
                    'My father’s taxi will not start. And I am the mechanic.',
                    'My mother is waiting at the station with four bags.',
                    'And a parrot. She has brought the parrot.',
                  ],
                  ok: () => {
                    g.soft = 1;
                    if (p.gz) (askPanel(p, v, g), panelSay(nm, 'A parrot? Poor woman. All right, half.'));
                  },
                  no: w => {
                    if (w !== 'slip') return;
                    g.no = GAME.t + 120;
                    say(nm, 'Four bags and a parrot. Yes. Goodbye.', 3);
                  },
                });
                return undefined;
              },
            },
        typeof GARAGE !== 'undefined' && typeof LOT !== 'undefined' && LOT[v.type]
          ? {
              n: 'Buy it from him',
              s: 'Hand on it, and it is yours',
              p: Math.round((LOT[v.type][1] * 1.1) / 50) * 50,
              pic: 'cards',
              book: 'Bought: ' + n,
              d: 'It joins your vehicles at the garage.',
              off: () =>
                GARAGE.list.length >= slots()
                  ? 'No room left at the garage'
                  : LOT[v.type][2] > rankI()
                    ? 'For drivers of standing “' + RANKS[LOT[v.type][2]].n + '”'
                    : '',
              buy: () => {
                const r = garageNew(v.type, 0, v.paint);
                r.hp = Math.round(v.hp);
                GARAGE.list.push(r);
                if (v.park) {
                  v.park.taken = 1;
                  v.park = null;
                }
                v.gd = null;
                v.ai = 'mine';
                dressVeh(v, r);
                closePanel();
                say(nm, 'Look after her. She does not like Mondays.', 3);
                return undefined;
              },
            }
          : null,
        {
          n: 'Only admiring it',
          s: 'And goodbye',
          p: null,
          pic: 'chai',
          d: '',
          buy: () => {
            closePanel();
            return undefined;
          },
        },
      ].filter(Boolean);
    openPanel({
      title: nm,
      dev: 'गाडीचा मालक',
      sub: 'The owner',
      who: nm,
      line: hello,
      rows: hersAll(p.o, L),
      verb: 'Say it',
      back: 'Goodbye',
      noItem: 1,
      light: 0.6,
      cam: () => camTwo(p),
    });
  }
  /* over his shoulder at the person he talks to */
  const camTwo = p => {
    const a = Math.atan2(PL.x - p.x, PL.z - p.z);
    return camAt((PL.x + p.x) / 2, PL.y + 1.42, (PL.z + p.z) / 2, a + 0.62, 2.3, 0.06, 0.3, 40);
  };
  function lend(v, g, dep) {
    if (G.v && G.v !== v) over_(G.v, 'left');
    G.v = v;
    Object.assign(g, { st: 'lent', dep, left: LEND, hp0: v.hp, t: 0, off: 0, told: 0, grace: 0 });
    v.mine = 1;
    v.keep = true;
    G.owed = dep;
    G.n.lent++;
    homeMark(v, g);
    say(nameOf(g, g.o), 'Ten minutes. And no eating in it.', 3);
    if (g.man && g.man.gz) manTo(g.man, 'leave');
    saveSoon();
  }
  function lentStep(v, g, dt) {
    g.left -= dt;
    if (g.left < 1 && g.told < 2 && PL.on !== v && atHome(v, g)) {
      giveLent(v);
      return;
    }
    if (g.left < 60 && !g.told) {
      g.told = 1;
      say(nameOf(g, g.o) + ' (phone)', 'Arjun? One minute. I am looking at my watch.', 3);
    }
    if (g.left < 0 && g.told < 2) {
      g.told = 2;
      g.left = 0;
      g.grace = 90;
      g.dep = 0;
      G.owed = 0;
      UI.toast(hers(g.o, 'Time is up: the deposit is his'));
      say(nameOf(g, g.o) + ' (phone)', 'The deposit was nice. Now I want the ' + short(v).split(' ').pop() + '.', 3);
      saveSoon();
    }
    if (g.told === 2 && (g.grace -= dt) < 0) {
      if (PL.on !== v && atHome(v, g)) {
        over_(v, 'back');
        return;
      }
      g.st = 'taken';
      v.mine = 0;
      v.keep = false;
      g.hot = g.hot0 = 90;
      tell(0.9, g.home[0], g.home[1], 1);
      g.rang = 1;
      UI.toast(hers(g.o, 'Now he calls it stolen'));
    }
  }
  /* what he pays back: everything, less five rupees for every new dent on the scale */
  function giveLent(v) {
    const g = v.gd;
    if (!g || g.busy || g.st !== 'lent') return;
    g.busy = 1;
    try {
      giveLent_(v, g);
    } finally {
      g.busy = 0;
    }
  }
  function giveLent_(v, g) {
    const D = dentsOf(v, g),
      dep = g.dep || 0,
      back = Math.max(0, dep - (D > 4 ? D * 5 : 0));
    g.dep = 0;
    G.owed = 0;
    if (back > 0) earn('Deposit back: ' + short(v), back);
    const m = ownerMan(v, g);
    if (PL.on === v) {
      leaveIt(v);
    }
    over_(v, 'back');
    g.soft = D <= 4 ? 1 : 0;
    g.wait = GAME.t + 60;
    if (g.park) {
      v.park = g.park;
      g.park.taken = 0;
      g.park.live = true;
    }
    G.n.back++;
    const line =
      D > 12 ? pick(DENTS) : g.told > 1 ? 'Late, but here. Next time buy a watch.' : 'Exactly as you took it. You may ask again.';
    if (m) {
      manSet(m, v, g, 'thank');
      m.gz.line = line;
    }
    UI.toast(back ? 'Deposit back  ·  +₹' + back + (D > 4 ? ', less the dents' : '') : 'The vehicle is back, the deposit is not');
    if (D <= 4 && back && today(G.tips) < 3) {
      tick1(G.tips);
      respect(1);
    }
  }

  /* ---------- a word with somebody at the wheel ---------- */
  function wordWith(v) {
    if (GAME.t < (v.noTalk || 0)) {
      UI.toast(hers(v.hd && v.hd.o, 'He looks straight ahead'));
      return;
    }
    const n = short(v),
      g = { seed: v.id * 131 + 7 },
      o = (v.hd && v.hd.o) || null,
      nm = nameOf(g, o),
      price = Math.round((70 + 85 * (VAL[v.type] || 2)) / 10) * 10;
    v.hold_ = 2;
    let done = 0;
    openPanel({
      title: 'The driver of this ' + n,
      dev: 'भाऊ, एक मिनिट',
      sub: 'The signal is still red',
      who: nm,
      line: pick(['What? Is something falling off?', 'Bola, bola. Quickly.', 'If it is about the horn: it is broken. It only works.']),
      verb: 'Say it',
      back: hers(o, 'Let him go'),
      noItem: 1,
      light: 0.6,
      hold: v,
      cam: () => camCar(v, inFrame(v, PL.x, PL.z)[0] > 0 ? 1.1 : -1.1, 4.4),
      close: () => {
        if (!done) v.hold_ = 0.4;
      },
      rows: hersAll(o, [
        {
          n: 'Pay him to lend it',
          s: 'He takes the train home',
          p: price,
          pic: 'cards',
          book: 'Lent by its driver: ' + n,
          d: 'All fair and square. Leave it at any kerb when you have finished; he will find it.',
          buy: () => {
            done = 1;
            closePanel();
            outHe(v, 'paid', nm, 'For that much I will even walk. Slowly.');
            return undefined;
          },
        },
        ...TALES.map(T => ({
          n: T.n,
          s: T.s,
          p: null,
          pic: { film: 'frame', wash: 'soap', lizard: 'it_carton' }[T.k],
          d: 'Keep the needle in the green. He will understand it later, and then he will not be pleased.',
          buy: () => {
            done = 1;
            closePanel();
            v.hold_ = 12;
            G.tale[T.k] = (G.tale[T.k] || 0) + 1;
            nerve({
              v,
              skip: null,
              need: 1.9,
              hard: T.hard + 0.1 * (VAL[v.type] || 2) + 0.18 * (G.tale[T.k] - 1),
              title: T.n,
              lines: T.L,
              ok: () => outHe(v, 'fool', nm, fill(T.yes, v)),
              no: w => {
                v.hold_ = 0.2;
                if (w !== 'slip') return;
                v.noTalk = GAME.t + 90;
                say(nm, T.no, 2.6);
                SND.horn3D(v);
              },
            });
            return undefined;
          },
        })),
        {
          n: 'Sorry, wrong man',
          s: 'Let him go',
          p: null,
          pic: 'chai',
          d: '',
          buy: () => {
            closePanel();
            return undefined;
          },
        },
      ]),
    });
  }
  /* he climbs out of his own accord; the seat is yours */
  function outHe(v, how, nm, line) {
    const sh = SND.shout;
    SND.shout = () => {};
    let p;
    try {
      p = driverOut(v);
    } finally {
      SND.shout = sh;
    }
    v.hold_ = 0;
    v.left = undefined;
    const g = drvGd(v, null);
    g.nm = nm;
    g.o = p && p.o;
    if (p) {
      p.tm = 0.15;
      p.fx *= 0.2;
      p.fz *= 0.2;
      p.sp = 0;
    }
    say(nm, line, 3);
    g.tem = 'ring';
    if (how === 'paid') {
      g.st = 'paid';
      v.mine = 1;
      if (G.v && G.v !== v) over_(G.v, 'left');
      G.v = v;
      g.off = 0;
      if (G.mk) {
        unmark(G.mk);
        G.mk = null;
      }
    } else {
      g.sleep = 48 + rng() * 25;
      g.fool = 1;
      G.n.won++;
    }
    G.easy = v;
  }

  /* ============================================================
   THE DENT CLINIC: Doctor Dent mends nothing. A yard behind the docks that buys vehicles without asking, and hangs a list of
   three special ones on its wall. A clean one for the list pays well; ordinary ones less every time in a day; no driver's cab, ever
   ============================================================ */
  const SPEC = [
    {
      n: 'The wedding sedan',
      dev: 'वरातीची गाडी',
      t: ['sedan'],
      c: '#c08a1e',
      p: 1900,
      d: 'Gold paint. It has carried eleven grooms. Ten came back to say thank you.',
    },
    {
      n: 'The pink hatchback',
      dev: 'गुलाबी हॅचबॅक',
      t: ['hatch'],
      c: '#d0467c',
      p: 1350,
      d: 'Belongs to a man who lost a bet and then got used to it.',
    },
    {
      n: 'The hero’s jeep',
      dev: 'हिरोची जीप',
      t: ['suv'],
      c: '#2f6b3a',
      p: 2100,
      d: 'From the film “Toofan at Ten Past Nine”. He drove it in one scene. Downhill.',
    },
    {
      n: 'The mango motorcycle',
      dev: 'आंबा बाईक',
      t: ['bike'],
      c: '#e8920c',
      p: 780,
      d: 'Sounds like a mixer grinder and thinks it is a tiger.',
    },
    { n: 'The violet one', dev: 'जांभळी', t: ['hatch', 'sedan'], c: '#4a2378', p: 1450, d: 'Nobody chose this colour. It happened.' },
    { n: 'The parrot jeep', dev: 'पोपटी जीप', t: ['suv'], c: '#7fb51e', p: 1980, d: 'You can hear the colour from two streets away.' },
    { n: 'A double-decker', dev: 'डबल डेकर', t: ['bus'], c: null, p: 3600, d: 'I know. I know. Do not ask. Before breakfast, please.' },
    { n: 'The flower tempo', dev: 'फुलांचा टेम्पो', t: ['tempo'], c: '#c2185b', p: 1500, d: 'Smells of marigold for the rest of its life.' },
    {
      n: 'The turquoise sedan',
      dev: 'मोरपंखी सेडान',
      t: ['sedan'],
      c: '#0f8f8c',
      p: 1750,
      d: 'The owner washes it twice a day and himself once.',
    },
  ];
  const YARD = { x: 0, z: 0, yaw: 0, ok: false }; /* set by 16c when the yard is built */
  /* the list: three different kinds from three neighbourhoods, chosen by its number, so a reload shows the same three */
  function newList(id) {
    if (G.list) for (const i of G.list.at) if (PARKED[i]) clearSpec(PARKED[i]);
    const R = RNG(id * 7717 + 13),
      S = [],
      at = [];
    let g = 0;
    while (S.length < 3 && g++ < 60) {
      const s = R.i(0, SPEC.length - 1),
        q = SPEC[s];
      if (S.includes(s) || S.some(k => SPEC[k].t[0] === q.t[0])) continue;
      const L = PARKED.filter(p => q.t.includes(p.type) && !at.some(i => far(PARKED[i], p) < 700) && hyp(p.x - YARD.x, p.z - YARD.z) > 420);
      if (!L.length) continue;
      S.push(s);
      at.push(R.p(L).i);
    }
    G.list = { id, s: S, at, got: {}, day: G.day };
    dressList();
    if (G.onList) G.onList();
  }
  function dressList() {
    const L = G.list;
    L.at.forEach((i, k) => {
      const p = PARKED[i],
        q = SPEC[L.s[k]];
      if (!p || L.got[L.s[k]]) return;
      if (p.paint0 === undefined) p.paint0 = p.paint;
      p.spec = L.s[k];
      if (q.c) p.paint = srgb(q.c);
      p.taken = 0;
      for (const v of VEHS)
        if (v.park === p) {
          v.paint = p.paint;
          v.gd = null;
        }
    });
  }
  function clearSpec(p) {
    if (p.spec === undefined) return;
    p.spec = undefined;
    if (p.paint0 !== undefined) {
      p.paint = p.paint0;
      p.paint0 = undefined;
    }
    for (const v of VEHS)
      if (v.park === p) {
        v.paint = p.paint;
        v.gd = null;
      }
  }
  const listDone = () => G.list && G.list.s.every(s => G.list.got[s]);
  const areaOf = (x, z) => {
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
  /* what this one is worth to him today; 0 and a reason when he will not touch it */
  function worth(v) {
    const g = v && v.gd;
    if (!v) return [0, 'Bring me something with wheels'];
    if (WANTED.stars > 0) return [0, 'Police behind you, and you come to my clinic? Lose them first'];
    if (v.type === 'taxi' || v.type === 'auto') return [0, 'I do not touch a driver’s bread. My father drove one'];
    if (v.type === 'police') return [0, 'Are you mad? Take it away. I have seen nothing'];
    if (v.type === 'ambulance') return [0, 'Somebody is waiting for that one. Drive it back. With the siren'];
    if (v === GAME.taxi || v.rec !== undefined || v.owned) return [0, 'This one is yours. I can see it in how you park'];
    if (!g || g.st !== 'taken')
      return [0, g && (g.st === 'lent' || g.st === 'paid') ? 'Borrowed. It is written all over your face' : 'No patient, no payment'];
    if (g.sleep > 0) return [0, 'The man is still waiting for his free wash. Not this one'];
    const c = 0.4 + 0.6 * sat(v.hp / 100),
      k = Math.max(0.35, 1 - 0.2 * today(G.sold));
    if (g.spec) return [Math.round((g.spec.p * c) / 10) * 10, ''];
    return [Math.round(((PAY[v.type] || 200) * c * k * (g.crew ? 1.25 : 1) * (g.hot > 0 ? 0.8 : 1)) / 10) * 10, ''];
  }
  function sell(v) {
    const g = v.gd,
      [p] = worth(v),
      q = g.spec,
      L = G.list,
      id = q ? SPEC.indexOf(q) : -1;
    if (!p) return false;
    closePanel();
    const w = v.hp;
    fadeTo(
      () => {
        if (!VEHS.includes(v) || !v.gd || v.gd.st !== 'taken') return;
        if (PL.on === v) exitVehicle(true);
        over_(v, 'sold');
        v.gone = 1;
        v.keep = false;
        v.x = 9e5;
        if (g.park) {
          clearSpec(g.park);
          g.park.taken = 1;
        }
        if (id >= 0 && L) L.got[id] = 1;
        G.n.sold++;
        if (!q) tick1(G.sold);
        earn('Dent Clinic: ' + short(v), p, q ? 'spec' + L.id + ':' + id : undefined);
        const c = Math.cos(YARD.yaw),
          s = Math.sin(YARD.yaw);
        placePlayer(YARD.x + c * 1.2 + s * 1.9, YARD.z - s * 1.2 + c * 1.9, YARD.yaw);
        if (!g.crew && !q) {
          CAREER.p = Math.max(0, CAREER.p - 1);
          if (G.n.sold % 4 === 3)
            sendMail(
              'Sunanda Tai',
              'People say a man with a very honest face has been selling vehicles that are not his. I told them it cannot be one of ours. Can it?',
            );
        }
        if (listDone()) sendMail('Doctor Dent', 'Three out of three! My wall looks naked. Come back tomorrow, I will have a new list.');
        if (G.onList) G.onList();
        saveSoon();
      },
      'पेशंट दाखल',
      q ? q.n + '  ·  +₹' + p : 'The ' + short(v) + ' is admitted  ·  +₹' + p + (w < 60 ? '  ·  it had seen better days' : ''),
    );
    return undefined;
  }
  function clinic() {
    const v = PL.on,
      [p, why] = worth(v),
      g = v && v.gd,
      ask = pick([
        'Lie down... no, the vehicle, not you.',
        'Where does it hurt? Ah. Everywhere.',
        'Painless extraction. The owner feels nothing. For now.',
        'Ek minute, I am operating.',
      ]);
    const here = () => {
      if (!PL.on)
        return [
          { n: 'You came on foot', s: 'The doctor treats vehicles', pic: 'it_tyre', p: null, off: () => 'Bring me something with wheels' },
        ];
      const [p, why] = worth(PL.on);
      return [
        {
          n: g && g.spec ? g.spec.n : 'Admit the ' + short(PL.on),
          s: why || (g && g.spec ? 'On the wall list' : PL.on.hp > 85 ? 'In good health' : PL.on.hp > 50 ? 'A few dents' : 'Critical'),
          pic: 'it_tyre',
          p: null,
          has: () => (p ? '+₹' + p.toLocaleString('en-IN') : false),
          again: 1,
          off: () => why,
          no: why,
          d: g && g.spec ? g.spec.d : 'Every further one today brings a little less.',
          buy: () => {
            sell(PL.on);
            return undefined;
          },
        },
      ];
    };
    const wall = () => {
      const L = G.list;
      return L.s
        .map((s, k) => {
          const q = SPEC[s],
            a = PARKED[L.at[k]];
          return {
            n: q.n,
            s: L.got[s] ? 'Discharged' : 'Usually near ' + areaOf(a.x, a.z),
            sw: q.c || '#b3241c',
            p: L.got[s] ? null : -q.p,
            d: q.d + (L.got[s] ? '' : ' In good health it brings the full price.'),
            has: () => (L.got[s] ? 'DONE' : false),
            buy: () => {
              showWay(k);
              return false;
            },
          };
        })
        .concat([
          {
            n: listDone() ? 'Tomorrow: a new list' : 'New list on Monday',
            s: listDone()
              ? 'The doctor needs a night to think'
              : 'In ' + Math.max(1, 7 - (G.day - L.day)) + ' days, or when all three are here',
            pic: 'paper',
            p: null,
            buy: () => false,
          },
        ]);
    };
    G.known = 1;
    openPanel({
      title: 'Dent Clinic',
      dev: 'डेंट क्लिनिक',
      sub: 'Painless extraction',
      who: 'Doctor Dent',
      line: p || !v ? ask : why + '.',
      tabs: [
        { n: 'The patient', rows: here },
        { n: 'Wall list', rows: wall },
      ],
      tab: v && p ? 0 : 1,
      verb: 'Choose',
      back: 'Leave',
      noItem: 1,
      light: 0.8,
      cam: () => (v ? camCar(v, 0.9, 5) : camAt(YARD.x, CURB + 1.5, YARD.z, YARD.yaw + 0.35, 4.6, 0.1, 0.3, 44)),
    });
  }
  function showWay(k) {
    const a = PARKED[G.list.at[k]],
      q = SPEC[G.list.s[k]];
    if (G.list.got[G.list.s[k]]) return;
    closePanel();
    const x = a.x + (hash(a.i) - 0.5) * 60,
      z = a.z + (hash(a.i + 3) - 0.5) * 60;
    const r = roadSpot(x, z, 120, 5);
    UI.setWay(r.x, r.z, { label: q.n });
    UI.toast(q.n + ': somewhere about here');
  }
  const toYard = d => [YARD.x + Math.sin(YARD.yaw) * d, YARD.z + Math.cos(YARD.yaw) * d];
  const nearYard = () =>
    YARD.ok &&
    hyp(YARD.x + Math.sin(YARD.yaw) * (PL.on ? 4 : 1.6) - PL.x, YARD.z + Math.cos(YARD.yaw) * (PL.on ? 4 : 1.6) - PL.z) <
      (PL.on ? 8.5 : 3.6);
  /* a new day: at midnight the counters start again; the list changes on the seventh, or the morning after all three have come in */
  function dayStep_() {
    const h = clockH();
    if (G.h0 > 20 && h < 4) G.day++;
    G.h0 = h;
    if (!YARD.ok) return;
    if (!G.list || G.day - G.list.day >= 7 || (listDone() && G.day > G.list.day && h > 6)) newList((G.list ? G.list.id : 0) + 1);
  }

  /* ============================================================
   BRINGING THEM HOME: honest work with other people's cars. A crew has taken one for a joyride and left it somewhere
   ============================================================ */
  const HOMET = ['hatch', 'sedan', 'suv', 'bike'];
  function homeStart() {
    if (G.job || GAME.active || GAME.war || GAME.raid || RACE.on || PL.dead || GAME.fade) {
      UI.toast('Finish what you are doing first');
      return false;
    }
    if (FARE.st) cancelFare('');
    const R = rng,
      ty = pick(HOMET);
    let A = null,
      B = null;
    for (let i = 0; i < 60 && !A; i++) {
      const a = R() * TAU,
        r = 320 + R() * 620,
        s = roadSpot(PL.x + Math.sin(a) * r, PL.z + Math.cos(a) * r, 120, 4),
        d = hyp(s.x - PL.x, s.z - PL.z);
      if (d > 260 && d < 1100 && LAND(s.x, s.z) && !bridgeAt(s.x, s.z).on && s.e) A = s;
    }
    if (A)
      for (let i = 0; i < 60 && !B; i++) {
        const a = R() * TAU,
          r = 420 + R() * 700,
          q = sidewalkNear(A.x + Math.sin(a) * r, A.z + Math.cos(a) * r, 150),
          d = hyp(q[0] - A.x, q[1] - A.z);
        if (d < 360 || d > 1300 || !LAND(q[0], q[1]) || distSolid(q[0], q[1], 0.4)) continue;
        const f = findRoute(A.x, A.z, q[0], q[1]);
        if (f && f.len < 2600) {
          B = q;
          B.len = f.len;
        }
      }
    if (!A || !B) {
      UI.toast('Nobody has lost anything today');
      return false;
    }
    /* close to the kerb, so the street stays open */ const e = A.e,
      o = laneAt(e, 1, A.s, e.hw - VEH[ty].hw - 0.35, {}),
      v = newVeh(ty, o.x, o.z, A.yaw, { ai: 'mine', lights: 0, keep: true, job: 'home' });
    v.y0 = v.y = groundAt(o.x, o.z, 30);
    v.hp = 74 + Math.floor(R() * 14);
    v.mine = 1;
    if (ty === 'bike') v.stand = -0.16;
    vehiclesNear(o.x, o.z, 5.5, q => {
      if (q !== PL.on && !q.keep) q.gone = 1;
    });
    VEHS.push(v);
    const f = rng() < 0.4,
      nm = pick(f ? SHE : HE),
      t = turfAt(o.x, o.z),
      foes =
        t && !t.own && CANON.corners() > 1
          ? [0, 1]
              .map(i => {
                const w = toWorld(v, -(v.S.hw + 1.1), 1 - i * 2.2);
                return distSolid(w[0], w[1], 0.35) ? null : makeFoe(t, w[0], w[1], { hp: 34, arm: 0.2 });
              })
              .filter(Boolean)
          : [];
    G.job = {
      v,
      nm,
      f,
      B,
      foes,
      st: 0,
      t: 0,
      hp0: v.hp,
      mk: marker(v.x, v.z, { icon: 'J', col: [0.15, 1, 1.15], r: 3, label: 'The ' + short(v) + ' of ' + nm }),
    };
    GAME.active = { title: 'Bring her home', side: 1, hustle: 1 };
    UI.setRoute(G.job.mk);
    UI.banner('घरी सोडा', 'Bring her home');
    SND.jingle('start');
    say(
      nm + ' (phone)',
      'My ' + short(v) + ' is gone. Somebody saw it near ' + areaOf(v.x, v.z) + '. Bring it home and I will thank you properly.',
      5,
    );
    return true;
  }
  function homeEnd(ok, txt) {
    const J = G.job;
    if (!J) return;
    G.job = null;
    GAME.active = null;
    unmark(J.mk);
    UI.obj('');
    const v = J.v;
    v.job = undefined;
    v.mine = 0;
    v.keep = false;
    for (const p of J.foes)
      if (p.st !== 'down') {
        p.life = 6;
      }
    if (J.p) standBy(J.p, 3.2);
    if (ok) {
      G.n.home++;
      const D = Math.max(0, J.hp0 - v.hp),
        pay = Math.max(60, Math.round(((150 + J.B.len * 0.07 - D * 5) * tune.fare_pay) / 5) * 5);
      if (PL.on === v) leaveIt(v);
      v.left = 0;
      v.noEnter = true;
      earn('Brought home: ' + short(v), pay);
      UI.banner('शाब्बास!', 'Home again  ·  +₹' + pay);
      SND.jingle('win');
      say(J.nm, D > 12 ? 'Well. Most of it is here.' : 'Without a scratch! I mean, without a new scratch.', 3.4);
      respect(2);
    } else {
      if (v !== PL.on) v.left = 0;
      else v.ai = 'player';
      if (txt) {
        UI.banner('राहू दे', txt);
        SND.jingle('fail');
      }
    }
    saveSoon();
  }
  function homeStep(dt) {
    const J = G.job,
      v = J.v;
    J.t += dt;
    if (v.gone || !VEHS.includes(v) || v.wrecked) return homeEnd(false, 'Nothing left to bring home');
    const d = PL.on === v ? 0 : far(v, PL);
    if (J.st === 0) {
      UI.obj('Find the ' + short(v) + ' of ' + J.nm + '  ·  ' + Math.round(d) + ' m');
      if (PL.on === v) {
        J.st = 1;
        for (const p of J.foes) p.life = 20;
        unmark(J.mk);
        const r = roadSpot(J.B[0], J.B[1], 60, 5);
        J.mk = marker(r.x, r.z, { icon: 'J', col: [0.15, 1, 1.15], r: 3.4, label: 'Home' });
        UI.setRoute(J.mk);
        say('Arjun', 'Smells of cheap perfume and crime. Come, let us take you home.', 3);
      } else if (J.t > 900) homeEnd(false, 'It has been picked up by somebody else');
      return;
    }
    const e = hyp(J.mk.x - v.x, J.mk.z - v.z);
    if (e < 90 && !J.p) {
      const p = (J.p = newPerson(
        RNG(rng() * 1e9),
        pick(J.f ? ['saree', 'suit', 'modern'] : ['office', 'uncle', 'man']),
        J.B[0],
        Math.max(0, groundAt(J.B[0], J.B[1], 0.6)),
        J.B[1],
        Math.atan2(J.mk.x - J.B[0], J.mk.z - J.B[1]),
      ));
      p.o.umb = p.o.hold = p.o.hs = null;
      p.o.phone = 0;
      p.st = 'wave';
      p.hold = p.keep = true;
      p.hp = 30;
      addPed(p);
    }
    if (PL.on === v) {
      J.off = 0;
      UI.obj('Home to ' + J.nm + '  ·  ' + Math.round(e) + ' m  ·  ' + Math.round(v.hp) + '% whole');
      if (e < 6.5 && Math.abs(v.v) < 1.3) homeEnd(true);
    } else {
      J.off = (J.off || 0) + dt;
      UI.obj('Get back in the ' + short(v) + '  ·  ' + Math.ceil(40 - J.off) + 's');
      if (J.off > 40) homeEnd(false, 'You left it standing');
    }
  }

  /* ============================================================
   ON THE SCREEN AND ON THE KEYS
   ============================================================ */
  {
    const st = document.createElement('style');
    st.textContent = `
#nrv{left:50%;bottom:64px;width:330px;margin-left:-165px;opacity:0;visibility:hidden;transform:translateY(14px);transition:opacity .14s,transform .14s,visibility 0s .14s;text-align:center;filter:drop-shadow(0 6px 16px #000a)}#nrv.on{opacity:1;visibility:visible;transform:none;transition:opacity .14s,transform .14s}#nrv svg{display:block;width:330px;height:178px;overflow:visible}#nrv b{position:absolute;left:0;right:0;top:92px;font:400 23px/1 "Yatra One",serif;color:var(--y);text-shadow:0 2px 3px #000}#nrv span{display:inline-block;margin-top:-4px;background:#14110de6;border-radius:4px;padding:4px 13px 3px;font-size:16px;min-height:28px;max-width:360px}#nrv i{position:absolute;right:14px;top:4px;font:700 21px/1 "Khand",sans-serif;color:#fff3d6;font-style:normal;display:flex;gap:5px;align-items:center;text-shadow:0 1px 3px #000}#nrv i.cop{color:#ff8d74}
body.nv #subs,body.nv #sub,body.nv #act,body.nv #act2,body.nv #tk2{opacity:0!important}
#act3{left:50%;bottom:88px;transform:translateX(-50%);font-size:15px;font-weight:600;color:#f2e4bf;white-space:nowrap;opacity:0;transition:opacity .15s;display:flex;gap:7px;align-items:center}#act3.on{opacity:.96}body.bz #act3,body.bz #hotp,body.tk #act3{opacity:0!important}
#hotp{right:22px;bottom:148px;display:flex;align-items:stretch;background:#14110de8;border-radius:5px;overflow:hidden;opacity:0;transform:translateX(12px);transition:.2s;min-width:176px}#hotp.on{opacity:1;transform:none}body:has(#phn.on) #hotp{bottom:250px}#hotp .pl{width:84px;height:42px;display:block;background:#f4f1e6;border-right:5px solid #d5381f;box-sizing:content-box}#hotp.lent .pl{border-color:#4fa866}#hotp .tx{padding:5px 12px 4px 9px;font-size:13.5px;line-height:1.2;position:relative;flex:1}#hotp .tx b{display:block;font-size:15px}#hotp u{position:absolute;left:0;bottom:0;height:3px;background:#ff5a3c;text-decoration:none;width:0}
`;
    document.head.appendChild(st);
  }
  const DEG_ = PI / 180,
    arcP = (r, a, b) => {
      const p = t => {
        const q = t * 62 * DEG_;
        return (165 + Math.sin(q) * r).toFixed(1) + ' ' + (164 - Math.cos(q) * r).toFixed(1);
      };
      return `M${p(a)}A${r} ${r} 0 0 1 ${p(b)}`;
    };
  function dialGreen() {
    const e = G.el.nrv;
    e.querySelector('.gr').setAttribute('d', arcP(118, -N.g, N.g));
  }
  function drawDial() {
    const e = G.el.nrv;
    if (!N.on) return;
    const q = N.a * 62;
    e.nd.setAttribute('transform', `rotate(${q.toFixed(2)} 165 164)`);
    e.pr.setAttribute('d', arcP(140, -1, lerp(-1, 1, sat(N.k)) + 0.001));
    const s = N.say || '';
    if (s !== e._s) {
      e._s = s;
      e.sp.textContent = s;
    }
    const t = N.o.title || '';
    if (t !== e._t) {
      e._t = t;
      e.tt.textContent = t;
    }
    const E = N.eyes,
      k = (E.cop ? 'c' : '') + E.n;
    if (k !== e._e) {
      e._e = k;
      e.ey.className = E.cop ? 'cop' : '';
      e.ey.innerHTML =
        '<svg viewBox="0 0 24 24" style="width:25px;height:25px" aria-hidden="true"><path d="M2.500 12c5-7 14-7 19 0-5 7-14 7-19 0z" fill="none" stroke="currentColor" stroke-width="2.200"/><circle cx="12" cy="12" r="3.200" fill="currentColor"/></svg>' +
        E.n;
    }
  }
  /* the second line under the prompt: G */
  function lines() {
    const e = G.el.a3,
      q = G.near,
      on = q && !GAME.act && !N.on && !N.walk && !PANEL.on && !PL.on && !PL.item && !PHONE.on && !WHL.on,
      t = !on ? '' : q.k === 'his' ? 'Ask whose it is' : q.k === 'drv' ? 'Have a word with the driver' : '';
    if (t !== e._t || e._p !== PAD.on) {
      e._t = t;
      e._p = PAD.on;
      e.classList.toggle('on', !!t);
      if (t) {
        e.innerHTML = glyph('alt') + '<span></span>';
        e.children[1].textContent = t;
      }
    }
    /* and the first one says what F really does here */ const el = UI.el.atxt;
    if (el && UI.at && UI.at.startsWith('Drive ')) {
      const v = q && q.v,
        g = q && q.g,
        n = v ? short(v) : '',
        w = !q
          ? ''
          : N.walk || N.on
            ? 'Step back'
            : q.k === 'drv'
              ? 'Pull the driver out'
              : q.k === 'his'
                ? g.spec
                  ? 'Take ' + g.spec.n.replace(/^(The|A) /, m => m.toLowerCase()) + '  ·  on the doctor’s list'
                  : g.crew
                    ? 'Take the ' + g.crew.crew + (/s$/.test(g.crew.crew) ? '’ ' : '’s ') + n
                    : 'Take the ' + n
                : '';
      const t2 = w || UI.at,
        n0 = el.firstChild,
        now = n0 && n0._en !== undefined && n0._tr === n0.data ? n0._en : el.textContent;
      if (now !== t2) el.textContent = t2;
    }
    const h = G.el.hot,
      v = G.v,
      g = v && v.gd,
      me = v && PL.on === v,
      show = me && g && ((g.st === 'taken' && (g.hot > 0 || g.sleep > 0)) || g.st === 'lent') && !PANEL.on;
    if (show !== h._on) {
      h._on = show;
      h.classList.toggle('on', !!show);
    }
    if (!show) return;
    const L = g.st === 'lent',
      a = L ? 'Borrowed' : g.sleep > 0 ? 'Warm seat' : 'Hot plate',
      b = L
        ? fmtT(g.told > 1 ? g.grace : g.left) + (g.dep ? '  ·  deposit ₹' + g.dep : '  ·  bring it back!')
        : g.sleep > 0
          ? 'He still believes you'
          : G.stop
            ? 'Pull over, or drive on'
            : G.tails.length
              ? 'The owner is behind you'
              : WANTED.stars
                ? 'The police have the number'
                : G.eye
                  ? 'Somebody is reading it'
                  : 'Forgotten in ' + fmtT(g.hot),
      k = a + b;
    if (k !== h._k) {
      h._k = k;
      h.b.textContent = a;
      h.s.textContent = b;
      h.classList.toggle('lent', L);
    }
    {
      const q = PLATES[v.type],
        i = q ? q[0] + ((v.id || 0) % q[1]) : -1;
      if (h._i !== i && G.pl) {
        h._i = i;
        h.g.drawImage(G.pl, (i % 8) * 128, (i >> 3) * 64, 128, 64, 0, 0, 128, 64);
      }
    }
    h.u.style.width = L ? '0' : Math.round(G.look * 100) + '%';
  }
  /* what stands within reach, looked up a few times a second */
  function nearby() {
    G.near = null;
    if (PL.on || PL.ride || (PL.mo && !N.walk && !N.on) || PL.dead || PL.sea || PL.air || GAME.lock > 0) return;
    const v = N.walk ? N.walk.v : N.on ? N.o.v : nearestVehicle(3.0);
    if (!v) return;
    const g = gdOf(v);
    if (g && !v.driver) {
      if (g.st === 'his' && v !== G.easy) G.near = { v, g, k: 'his' };
    } else if (v.driver && (v.ai === 'lane' || v.ai === 'dyn') && v.type !== 'police' && !v.noEnter && Math.abs(v.v) < 3.2)
      G.near = { v, k: 'drv' };
  }
  const elsewhere = () => PANEL.on || PHONE.on || PCAM.on || (typeof TALK !== 'undefined' && TALK.on) || CINEon();
  function key(c) {
    if (elsewhere()) return false;
    if (N.on || N.walk) {
      if (c === 'Escape' || c === 'KeyM' || c === 'KeyP') {
        if (N.on) nerveEnd(0, 'step');
        N.walk = null;
        return false;
      }
      if (c === 'KeyF' || c === 'KeyQ' || c === 'Backspace' || (c === 'KeyE' && N.walk)) {
        if (N.on) nerveEnd(0, 'step');
        N.walk = null;
        SND.ui(0);
      }
      return true;
    }
    if (PL.on || PL.ride || PL.dead || PL.sea || GAME.lock > 0 || PL.person.st === 'down' || PL.mo) return false;
    if (c !== 'KeyF' && c !== 'KeyG') return false;
    nearby();
    const q = G.near;
    if (!q) return false;
    if (c === 'KeyF') {
      if (q.k !== 'his') return false;
      tryTake(q.v, q.g);
      return true;
    }
    if (PL.item || (BZ.alt && GAME.act && GAME.act.shop)) return false;
    if (q.k === 'his') askOwner(q.v, q.g);
    else wordWith(q.v);
    return true;
  }
  /* the E prompt: at the kerb where it stood, at his side, at the clinic */
  function acts() {
    const v = PL.on,
      g = v && v.gd;
    if (nearYard() && !(v && Math.abs(v.v) > 3) && !GAME.active) return { txt: 'Dent Clinic', fn: clinic };
    if (v && g && G.v === v && Math.abs(v.v) < 3 && atHome(v, g)) {
      if (g.st === 'taken') return { txt: 'Put the ' + short(v) + ' back', fn: () => giveBack(v) };
      if (g.st === 'lent') return { txt: 'Give the ' + short(v) + ' back', fn: () => giveLent(v) };
    }
    const m = g && g.man;
    if (v && g && g.st === 'taken' && Math.abs(v.v) < 2.2 && m && m.gz && m.gz.st === 'door' && far(m, v) < 4.5)
      return { txt: '“Sorry, bhau. It is yours.”', fn: () => giveBack(v, m) };
    /* on foot beside the man who is just ringing the police */ if (!v && G.v) {
      const q = G.v.gd,
        p = q.man;
      if (p && p.gz && p.gz.st === 'ring' && far(p, PL) < 3) {
        const c = Math.round(60 + 70 * q.val);
        return {
          txt: 'Settle it with him  ·  ₹' + c,
          fn: () => {
            if (
              !deal('Settled with the owner', c, () => {
                manTo(p, 'leave');
              }).ok
            ) {
              UI.toast('Not enough money');
              return;
            }
            say(nameOf(q, p.o), 'Hello, police? Wrong number.', 2.6);
            q.rang = 0;
            q.hot = Math.min(q.hot, 15);
            hush(G.v);
            SND.jingle('money');
          },
        };
      }
    }
    return null;
  }
  /* back to nothing: a reload, a mission's end, an arrest */
  function reset() {
    if (N.on) nerveEnd(0, 'step');
    N.walk = null;
    if (G.v) {
      const v = G.v;
      over_(v, 'left');
      if (v !== PL.on) v.gone = 1;
    }
    G.calls.length = 0;
    for (const v of G.tails.splice(0)) {
      v.tail = null;
      v.ai = 'parked';
      v.gone = 1;
      v.keep = false;
    }
    for (const p of PEDS)
      if (p.gz) {
        const b = p.body && p.body.G;
        if (b) {
          b.v.noEnter = false;
          p.body.G = null;
        }
        p.gz = null;
        p.pz = null;
        if (p.brain === manBrain) p.brain = null;
        p.keep = false;
        p.gone = true;
        p.mode = 'stand';
        p.st = 'idle';
        p.tm = 1e9;
      }
    if (G.job) homeEnd(false, '');
    G.stop = null;
  }

  /* the sheet of number plates, kept to show the one you are driving about with */ {
    const mp = makePlates;
    makePlates = function () {
      const t = mp();
      G.pl = t.image;
      return t;
    };
  }
  /* ---------- arms for what the library of motion has no clip for ---------- */
  function posePre(c) {
    swayPre(c);
    if (!c.pz) return;
    const t = c.t;
    if (c.pz === 'puff') {
      c.dip = -0.1 + 0.012 * Math.sin(t * 7);
      bendF(0.78 + 0.05 * Math.sin(t * 7));
      adj(5, 1, 0, 0, -0.25);
    } else if (c.pz === 'bang') bendF(0.16);
    else if (c.pz === 'fist') bendF(0.06);
  }
  function posePost(c) {
    swayPost(c);
    if (!c.pz || c.st === 'down') return;
    const t = c.t;
    switch (c.pz) {
      case 'puff':
        reach(c, 'L', 0.15, 0.6, 0.22, 0.9, 0.1, -0.4);
        reach(c, 'R', -0.15, 0.6, 0.22, -0.9, 0.1, -0.4);
        break;
      case 'bang': {
        const u = Math.max(0, Math.sin(t * 10.7));
        reach(c, 'R', -0.14, 1.1 + 0.34 * u, 0.52 - 0.12 * u, -0.8, 0.1, -0.6);
        break;
      }
      case 'fist':
        reach(c, 'R', -0.24 + 0.06 * Math.sin(t * 14), 1.78, 0.22, -0.9, -0.4, -0.1);
        break;
      case 'halt':
        reach(c, 'R', -0.17, 1.52, 0.46, -0.6, -1, -0.2);
        break;
      case 'hail':
        reach(c, 'R', -0.3 + 0.06 * Math.sin(t * 8), 1.88, 0.2, -1, -0.3, 0);
        break;
    }
    if (c.pzT > 0 && (c.pzT -= FDT) <= 0) c.pz = null;
  }

  /* ---------- pennants on the crews' vehicles: cloth in their colour on a short whip ---------- */
  const flagGeo = () => {
    const g = new GB(300);
    g.mat(K.metal, 0x2a2c2e, 0.4, 0.7);
    g.tube(
      [
        [0, 0, 0],
        [0, 0.34, -0.01],
        [0, 0.66, -0.05],
      ],
      0.0055,
      5,
      0.003,
    );
    const S = 6;
    for (const f of [1, -1])
      for (let i = 0; i < S; i++) {
        const a = i / S,
          b = (i + 1) / S,
          y = t => 0.6 - 0.035 * Math.sin(t * 5),
          z = t => -0.05 - t * 0.34,
          x = t => 0.022 * Math.sin(t * 7) + f * 0.0012,
          h = t => 0.105 * (1 - t * 0.93);
        g.mat(K.plain, 0xffffff, 0.8);
        const P = [
          [x(a), y(a) - h(a), z(a)],
          [x(b), y(b) - h(b), z(b)],
          [x(b), y(b) + h(b), z(b)],
          [x(a), y(a) + h(a), z(a)],
        ];
        f > 0 ? g.quad(P[3], P[2], P[1], P[0]) : g.quad(P[0], P[1], P[2], P[3]);
      }
    return g.geo();
  };
  function flags() {
    const m = G.fl;
    if (!m) return;
    let n = 0;
    for (const v of VEHS) {
      if (n >= 24 || !(v.gd || v.park)) continue;
      const g = v.gd || gdOf(v);
      if (!g || !g.crew || g.crew.own || g.st === 'done') continue;
      const d = hyp(v.x - camera.position.x, v.z - camera.position.z);
      if (d > 70) continue;
      const S = v.S,
        two = S.two;
      _e1.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ');
      _q1.setFromEuler(_e1);
      _wm.compose(_v1.set(v.x, v.y, v.z), _q1, _sc.set(1, 1, 1));
      _vm.makeTranslation(two ? 0.16 : -S.hw + 0.14, two ? 0.86 : S.h * 0.6, two ? -S.hl + 0.35 : S.hl * 0.46);
      _wm.multiply(_vm);
      m.setMatrixAt(n, _wm);
      const c = g.crew.rgb;
      m.instanceColor.setXYZ(n++, Math.min(1, c[0] * 1.25 + 0.02), Math.min(1, c[1] * 1.25 + 0.02), Math.min(1, c[2] * 1.25 + 0.02));
    }
    m.count = n;
    m.visible = n > 0;
    if (n) {
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
  }

  /* ---------- two people at the clinic ---------- */
  function staff() {
    if (!YARD.ok) return;
    const d = hyp(YARD.x - PL.x, YARD.z - PL.z);
    if (d < 90 && !G.men) {
      G.men = [
        [0.3, -0.72, 0.1, 'uncle', '#f1efe8', '#3a3f4a'],
        [-1.32, -3.62, 1.45, 'youth', '#c8742a', '#2b3038'],
      ].map(([x, z, a, ty, s, t], i) => {
        const c = Math.cos(YARD.yaw),
          q = Math.sin(YARD.yaw),
          X = YARD.x + x * c + z * q,
          Z = YARD.z - x * q + z * c,
          p = newPerson(RNG(6100 + i), 0, X, Math.max(0, groundAt(X, Z, 0.6)), Z, YARD.yaw + a);
        if (HUM.by[ty]) {
          p.o.ty = ty;
          p.o.k = HUM.by[ty].s || 'm';
        }
        p.o.shirt = srgb(s);
        p.o.pant = srgb(t);
        p.o.umb = p.o.bag = p.o.prop = p.o.hold = p.o.hs = null;
        p.o.phone = 0;
        p.o.g = [];
        p.mode = 'keep';
        p.st = 'idle';
        p.ky = YARD.yaw + a;
        p.kid = 'dent' + i;
        p.hp = 60;
        p.tm = 3 + i * 2;
        p.keep = true;
        p.onWalk = true;
        addPed(p);
        return p;
      });
    } else if (d > 125 && G.men) {
      for (const p of G.men) {
        p.gone = true;
        p.keep = false;
      }
      G.men = null;
    }
  }

  /* ---------- what stands on the screen, in Hindi and Marathi as well (the dictionary is 19p's; spoken lines stay as they are) ---------- */
  function words() {
    const add = (l, q = l.split('|')) => {
      if (q.length === 3 && !WORDS_[q[0]]) WORDS_[q[0]] = [q[1], q[2]];
    };
    for (const l of `Take the {v}|{v} ले लें|{v} घ्या
Pull the driver out|ड्राइवर को खींच निकालें|ड्रायव्हरला बाहेर काढा
Step back|पीछे हटें|मागे सरका
Ask whose it is|पूछें, किसकी है|विचारा, कोणाची आहे
Have a word with the driver|ड्राइवर से बात करें|ड्रायव्हरशी बोला
Put the {v} back|{v} वापस रखें|{v} परत ठेवा
Give the {v} back|{v} लौटाएँ|{v} परत करा
“Sorry, bhau. It is yours.”|“माफ़ करना भाऊ, यह आपकी है।”|“माफ करा भाऊ, ही तुमचीच.”
Settle it with him|उससे मामला निपटाएँ|त्याच्याशी मिटवा
Dent Clinic|डेंट क्लिनिक|डेंट क्लिनिक
on the doctor’s list|डॉक्टर की सूची में|डॉक्टरांच्या यादीत
Not now. People are still looking|अभी नहीं। लोग अब भी देख रहे हैं|आत्ता नको. लोक अजून बघतायत
Nobody asks a man who whistles|सीटी बजाने वाले से कोई नहीं पूछता|शिट्टी वाजवणाऱ्याला कोणी विचारत नाही
The owner has rung the police|मालिक ने पुलिस को फ़ोन कर दिया|मालकाने पोलिसांना फोन केला
The driver has worked it out|ड्राइवर समझ गया|ड्रायव्हरच्या लक्षात आलं
The owner has come back to an empty space|मालिक लौटा तो जगह ख़ाली मिली|मालक परत आला, तर जागा रिकामी
Nobody is looking for this {v} any more|अब इस {v} को कोई नहीं ढूँढ रहा|आता ही {v} कोणी शोधत नाही
The {v} is on its way back to its owner|{v} अपने मालिक के पास लौट रही है|{v} मालकाकडे परत निघाली
You have lost the owner|मालिक पीछे छूट गया|मालक मागे पडला
Forgiven|माफ़ किया|माफ केलं
Forgiven, and a tip for the honesty|माफ़ी, और ईमानदारी का इनाम|माफी, आणि प्रामाणिकपणाचं बक्षीस
For the dents|डेंट के लिए|पोच्यांबद्दल
He has read your plate into his radio|उसने आपका नंबर रेडियो पर बता दिया|त्याने तुमचा नंबर रेडिओवर सांगितला
He is already on his way|वह आ ही रहा है|तो येतोच आहे
She is already on her way|वह आ ही रही है|ती येतेच आहे
She has said no|उसने मना कर दिया|तिने नाही म्हटलं
Tell her a sad story|एक दुखभरी कहानी सुनाएँ|एक करुण कहाणी सांगा
Half the deposit, if she believes it|मान गई तो आधी जमा|पटली तर अर्धी अनामत
Buy it from her|उससे ख़रीद लें|तिच्याकडून विकत घ्या
Time is up: the deposit is hers|समय ख़त्म: जमा रक़म उसकी|वेळ संपली: अनामत तिची
Now she calls it stolen|अब वह इसे चोरी कह रही है|आता ती चोरी म्हणतेय
She looks straight ahead|वह सामने देखती रही|ती समोरच बघत राहिली
Pay her to lend it|पैसे देकर माँगें|पैसे देऊन मागा
She takes the train home|वह ट्रेन से घर जाएगी|ती ट्रेनने घरी जाईल
Let her go|जाने दें|जाऊ द्या
He has said no|उसने मना कर दिया|त्याने नाही म्हटलं
Nobody answers. The owner must be far away|कोई जवाब नहीं। मालिक दूर होगा|कोणी उत्तर देत नाही. मालक लांब असावा
Time is up: the deposit is his|समय ख़त्म: जमा रक़म उसकी|वेळ संपली: अनामत त्याची
Now he calls it stolen|अब वह इसे चोरी कह रहा है|आता तो चोरी म्हणतोय
Deposit back|जमा रक़म वापस|अनामत परत
+₹{n}, less the dents|+₹{n}, डेंट काटकर|+₹{n}, पोचे वजा करून
The vehicle is back, the deposit is not|गाड़ी वापस, जमा रक़म नहीं|गाडी परत, अनामत नाही
He looks straight ahead|वह सामने देखता रहा|तो समोरच बघत राहिला
Bring her home|घर पहुँचाओ|घरी सोडा
Nobody has lost anything today|आज किसी का कुछ नहीं खोया|आज कोणाचं काही हरवलं नाही
Find the {v} of {o}|{o} की {v} ढूँढें|{o} यांची {v} शोधा
Home to {o}|{o} के घर|{o} यांच्या घरी
{n}% whole|{n}% सही-सलामत|{n}% शाबूत
Get back in the {v}|{v} में वापस बैठें|{v} मध्ये परत बसा
Home again|घर वापस|पुन्हा घरी
Keep the needle in the green  {steer}   {enter} step back|सुई हरे में रखें  {steer}   {enter} पीछे हटें|सुई हिरव्यात ठेवा  {steer}   {enter} मागे सरका
Put it back where it stood and all is forgiven. Or leave it, and it finds its owner|जहाँ खड़ी थी वहीं रख दें, सब माफ़। या छोड़ दें, मालिक तक पहुँच जाएगी|जिथे होती तिथे ठेवा, सगळं माफ. किंवा सोडून द्या, ती मालकाकडे जाईल
The constable wants you at the side of the road. Stop, or drive on|हवलदार किनारे बुला रहा है। रुकें, या चलते रहें|हवालदार बाजूला बोलावतोय. थांबा, किंवा जात राहा
Full confidence|पूरा भरोसा|पूर्ण आत्मविश्वास
A straight face|सीधा चेहरा|गंभीर चेहरा
From the heart|दिल से|मनापासून
Film shooting|फ़िल्म की शूटिंग|सिनेमाचं शूटिंग
Free wash day|मुफ़्त धुलाई का दिन|मोफत धुलाईचा दिवस
Something under the seat|सीट के नीचे कुछ है|सीटखाली काहीतरी आहे
Hot plate|नंबर की तलाश|नंबरचा शोध
Borrowed|माँगी हुई|मागून आणलेली
Warm seat|गरम सीट|गरम सीट
Forgotten in {t}|{t} में भूल जाएँगे|{t} मध्ये विसरतील
Pull over, or drive on|किनारे रुकें, या चलते रहें|बाजूला थांबा, किंवा जात राहा
The owner is behind you|मालिक पीछे है|मालक मागे आहे
The police have the number|पुलिस के पास नंबर है|पोलिसांकडे नंबर आहे
Somebody is reading it|कोई नंबर पढ़ रहा है|कोणीतरी नंबर वाचतंय
He still believes you|उसे अब भी यक़ीन है|त्याचा अजून विश्वास आहे
deposit ₹{n}|जमा ₹{n}|अनामत ₹{n}
bring it back!|लौटा दो!|परत करा!
The owner|मालिक|मालक
Borrow it for ten minutes|दस मिनट के लिए माँगें|दहा मिनिटांसाठी मागा
The deposit comes back with the {v}|{v} के साथ जमा भी लौटेगी|{v} बरोबर अनामतही परत
Tell him a sad story|एक दुखभरी कहानी सुनाएँ|एक करुण कहाणी सांगा
Half the deposit, if he believes it|मान गया तो आधी जमा|पटली तर अर्धी अनामत
Buy it from him|उससे ख़रीद लें|त्याच्याकडून विकत घ्या
Only admiring it|बस देख रहा था|नुसतं बघत होतो
And goodbye|और नमस्ते|आणि येतो
Say it|कहें|बोला
Goodbye|नमस्ते|येतो
Pay him to lend it|पैसे देकर माँगें|पैसे देऊन मागा
He takes the train home|वह ट्रेन से घर जाएगा|तो ट्रेनने घरी जाईल
His vehicle has been chosen for the hero|हीरो के लिए उसी की गाड़ी चुनी गई है|हिरोसाठी त्याचीच गाडी निवडली आहे
A scheme of the municipality|महापालिका की योजना|महापालिकेची योजना
It is asleep. For now|सो रहा है। फ़िलहाल|झोपलंय. सध्या तरी
Sorry, wrong man|माफ़ करें, ग़लत आदमी|माफ करा, चुकीचा माणूस
Somebody is waiting for that one. Drive it back. With the siren|कोई इसका इंतज़ार कर रहा है। वापस ले जाओ। सायरन बजाकर|कोणीतरी तिची वाट बघतंय. परत घेऊन जा. सायरन वाजवत
Irfan|इरफ़ान|इरफान
Sohrab|सोहराब|सोहराब
Sarita|सरिता|सरिता
My father’s taxi will not start. And I am the mechanic.|मेरे पिताजी की टैक्सी स्टार्ट नहीं हो रही। और मैकेनिक मैं ख़ुद हूँ।|माझ्या बाबांची टॅक्सी चालू होत नाहीये. आणि मेकॅनिक मीच आहे.
It joins your vehicles at the garage.|गैराज में आपकी गाड़ियों के साथ रहेगी।|गॅरेजमध्ये तुमच्या गाड्यांसोबत राहील.
No room left at the garage|गैराज में जगह नहीं बची|गॅरेजमध्ये जागा उरली नाही
Control room? A man with a very honest face has my {v}.|कंट्रोल रूम? बहुत शरीफ़ चेहरे वाला एक आदमी मेरी {v} ले गया।|कंट्रोल रूम? अगदी साध्या चेहऱ्याचा एक माणूस माझी {v} घेऊन गेला.
I can see you! And I will remember that face!|सब दिख रहा है! और यह चेहरा याद रहेगा!|सगळं दिसतंय! आणि हा चेहरा लक्षात राहील!
People say a man with a very honest face has been selling vehicles that are not his. I told them it cannot be one of ours. Can it?|लोग कहते हैं, बहुत शरीफ़ चेहरे वाला कोई पराई गाड़ियाँ बेच रहा है। मैंने कहा, हमारा कोई नहीं हो सकता। है न?|लोक म्हणतात, अगदी साध्या चेहऱ्याचा कोणीतरी दुसऱ्यांच्या गाड्या विकतोय. मी म्हटलं, आपल्यातला कोणी नसणार. बरोबर ना?
Her vehicle has been chosen for the hero|उसकी गाड़ी हीरो के लिए चुनी गई है|तिची गाडी हिरोसाठी निवडलीय
Sorry, wrong person|माफ़ करें, ग़लत पहचान|माफ करा, चुकीची व्यक्ती
All fair and square. Leave it at any kerb when you have finished; he will find it.|सब सीधा-सादा। काम हो जाए तो किसी भी फुटपाथ के पास छोड़ दें, वह ढूँढ लेगा।|सगळं सरळ. काम झालं की कुठल्याही कडेला सोडा, तो शोधून काढेल.
All fair and square. Leave it at any kerb when you have finished; she will find it.|सब सीधा-सादा। काम हो जाए तो किसी भी फुटपाथ के पास छोड़ दें, वह ढूँढ लेगी।|सगळं सरळ. काम झालं की कुठल्याही कडेला सोडा, ती शोधून काढेल.
Keep the needle in the green. He will understand it later, and then he will not be pleased.|सुई हरे में रखें। वह बाद में समझेगा, और तब ख़ुश नहीं होगा।|काटा हिरव्यात ठेवा. त्याला नंतर कळेल, आणि तेव्हा तो खूश नसेल.
Keep the needle in the green. She will understand it later, and then she will not be pleased.|सुई हरे में रखें। वह बाद में समझेगी, और तब ख़ुश नहीं होगी।|काटा हिरव्यात ठेवा. तिला नंतर कळेल, आणि तेव्हा ती खूश नसेल.
Let him go|जाने दें|जाऊ द्या
“Sorry, saheb. It is not.”|“माफ़ करना साहेब, मेरी नहीं है।”|“माफ करा साहेब, माझी नाही.”
“It is my cousin’s, saheb.”|“मेरे भाई की है, साहेब।”|“माझ्या भावाची आहे, साहेब.”
Drive on|चलते रहें|जात राहा
The patient|मरीज़|पेशंट
Wall list|दीवार की सूची|भिंतीवरची यादी
Painless extraction|बिना दर्द इलाज|वेदनारहित उपचार
Admit the {v}|{v} भर्ती करें|{v} दाखल करा
In good health|सेहत अच्छी|तब्येत छान
A few dents|कुछ डेंट|थोडे पोचे
Critical|हालत नाज़ुक|प्रकृती गंभीर
On the wall list|दीवार की सूची में|भिंतीवरच्या यादीत
Discharged|छुट्टी मिल गई|घरी सोडलं
Usually near {a}|अक्सर {a} के पास|बहुतेक {a} जवळ`.split('\n'))
      add(l);
    /* vehicles by the word a man in the street uses */ const N = {
      taxi: ['टैक्सी', 'टॅक्सी'],
      auto: ['रिक्शा', 'रिक्षा'],
      bike: ['मोटरसाइकिल', 'मोटरसायकल'],
      hatch: ['हैचबैक', 'हॅचबॅक'],
      sedan: ['सेडान', 'सेडान'],
      suv: ['एसयूवी', 'एसयूव्ही'],
      tempo: ['टेम्पो', 'टेम्पो'],
      truck: ['ट्रक', 'ट्रक'],
      bus: ['डबल डेकर', 'डबल डेकर'],
    };
    for (const t in N)
      if (VEH[t]) {
        const n = short({ S: VEH[t] });
        for (const k of [n, n.split(' ').pop()]) if (!WORDS_[k]) WORDS_[k] = N[t];
      }
    if (typeof LINES_ !== 'undefined') {
      LINES_.L = null;
      LINES_.m.clear();
    }
    if (typeof TRW !== 'undefined') for (const id of ['nrv', 'act3', 'hotp']) if (!TRW.L.includes(id)) TRW.L.push(id);
  }

  /* ============================================================
   PLUGGING IN
   ============================================================ */
  /* a few big ones at the kerb: buses off duty and goods tempos, on streets wide enough to pass them */
  function parkMore() {
    const add = (ty, x, z) => {
      const S = VEH[ty],
        q = nearestEdge(x, z, 260, e => e.cls < (ty === 'bus' ? 2 : 3) && e.len > 40 && !e.quay);
      if (!q) return;
      for (const s of [q.s, q.s + 14, q.s - 14, q.s + 26, q.s - 26]) {
        if (s < S.hl + 9 || s > q.e.len - S.hl - 9) continue;
        const o = laneAt(q.e, 1, s, q.e.hw - S.hw - 0.22, {});
        if (
          PARKED.some(p => hyp(p.x - o.x, p.z - o.z) < S.hl + 4) ||
          distSolid(o.x, o.z, 0.5) ||
          bridgeAt(o.x, o.z).on ||
          PROPS.some(p => hyp(p.x - o.x, p.z - o.z) < S.hl + 1.5)
        )
          continue;
        const p = { type: ty, x: o.x, z: o.z, yaw: Math.atan2(o.dx, o.dz), i: PARKED.length };
        p.paint = srgb(PAINTS[ty][p.i % PAINTS[ty].length]);
        PARKED.push(p);
        pkGrid.addBox(p.x, p.z, p.x, p.z, p.i);
        return;
      }
    };
    for (const [t, x, z] of [
      ['bus', -250, 1980],
      ['bus', 900, -2120],
      ['bus', 1180, -980],
      ['tempo', 1040, -1400],
      ['tempo', 1420, -1900],
      ['tempo', 360, 1700],
      ['tempo', 560, -1560],
      ['tempo', -120, -2330],
      ['tempo', 1560, -240],
    ])
      add(t, x, z);
  }
  HOOK.load.push(async () => {
    parkMore();
    const D = (id, cls, html) => {
      const e = document.createElement('div');
      e.id = id;
      if (cls) e.className = cls;
      e.innerHTML = html;
      $('hud').appendChild(e);
      return e;
    };
    const e = (G.el.nrv = D(
      'nrv',
      '',
      `<svg viewBox="0 0 330 178" aria-hidden="true"><path d="${arcP(118, -1, 1)}" fill="none" stroke="#14110de8" stroke-width="42"/><path d="${arcP(118, -1, 1)}" fill="none" stroke="#a5301c" stroke-width="26"/><path d="${arcP(118, -0.72, 0.72)}" fill="none" stroke="#c98a1a" stroke-width="26"/><path class="gr" d="" fill="none" stroke="#3f9e55" stroke-width="26"/><path d="${arcP(140, -1, 1)}" fill="none" stroke="#fff3d633" stroke-width="6"/><path class="pr" d="" fill="none" stroke="#ffd23c" stroke-width="6" stroke-linecap="round"/><g class="nd"><path d="M161 160L165 42L169 160z" fill="#fff8e6" stroke="#14110d" stroke-width="1.500"/></g><circle cx="165" cy="164" r="13" fill="#14110d" stroke="#ffd23c" stroke-width="3"/></svg><b></b><span></span><i></i>`,
    ));
    Object.assign(e, {
      nd: e.querySelector('.nd'),
      pr: e.querySelector('.pr'),
      tt: e.querySelector('b'),
      sp: e.querySelector('span'),
      ey: e.querySelector('i'),
    });
    G.el.a3 = D('act3', 'sh', '');
    const h = (G.el.hot = D(
      'hotp',
      '',
      '<canvas class="pl" width="128" height="64"></canvas><div class="tx"><b></b><span></span><u></u></div>',
    ));
    Object.assign(h, {
      g: h.querySelector('.pl').getContext('2d'),
      b: h.querySelector('b'),
      s: h.querySelector('span'),
      u: h.querySelector('u'),
    });
    const m = (G.fl = new THREE.InstancedMesh(flagGeo(), MAT.kit, 24));
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(72).fill(1), 3);
    m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.castShadow = true;
    m.count = 0;
    m.visible = false;
    m.layers.set(LAYER_DYN);
    scene.add(m);
    if (YARD.ok && typeof SPOTK !== 'undefined') {
      SPOTK.dent = {
        n: 'Dent Clinic',
        d: 'डेंट क्लिनिक',
        c: '#ff8a70',
        i: 'M4.200 8.200a4 4 0 015.700 0l5.900 5.900a4 4 0 01-5.700 5.700L4.200 13.900a4 4 0 010-5.700zM8.300 11.200l3.700 3.700 1.300-1.300-3.700-3.700zM15 4.500l4.500 4.500-1.600 1.600-4.500-4.500z',
        tip: 'The Dent Clinic buys vehicles and asks nothing. Special ones hang on its wall list',
      };
      spotAdd('dent', ...toYard(4), 'Dent Clinic', () => !G.known);
    }
    if (typeof ICONP !== 'undefined') {
      ICONP.P = 'park';
      if (!PICT.park) PICT.park = 'M7.500 3.500h6a5 5 0 010 10h-3v7h-3zM10.500 6.300v4.400h2.800a2.200 2.200 0 000-4.400z';
    }
    if (typeof WORDS_ !== 'undefined') words();
    /* everything below waits until all files are there: it has to be the outermost layer */
    HOOK.key.unshift(key);
    {
      const ri = readInput;
      readInput = function (dt) {
        ri(dt);
        if (N.walk && !N.on) {
          const w = N.walk;
          if (Math.hypot(IN.mx, IN.my) > 0.6 && w.t > 0.35) {
            N.walk = null;
            return;
          }
          const s = Math.sin(CAM.yaw),
            c = Math.cos(CAM.yaw),
            m = w.m || 0;
          if (w.x !== undefined) {
            IN.my = (s * w.x + c * w.z) * m;
            IN.mx = (-c * w.x + s * w.z) * m;
          }
          IN.run = IN.block = false;
        }
        if (!N.on) return;
        N.u = clamp((PL.on ? -IN.steer : IN.mx) + (PAD.on ? PAD.b[15] - PAD.b[14] : 0), -1, 1);
        IN.mx = IN.my = IN.thr = IN.steer = 0;
        IN.brk = PL.on ? 1 : 0;
        IN.run = IN.block = IN.hb = IN.horn = false;
      };
    }
    {
      const at = attack;
      attack = function () {
        if (!N.on && !N.walk) at();
      };
    }
    /* a controller: the D-pad leans on the needle like the stick, circle or triangle step back. Nothing else gets through: "up" would open the phone, "down" change the time of day */
    {
      const pp = padPlay;
      padPlay = function () {
        if ((!N.on && !N.walk) || PANEL.on || PAD.hit[btnOf('pause')]) return pp();
        if (PAD.hit[1] || PAD.hit[3]) key('KeyF');
      };
    }
    {
      const ra = rockyAI;
      rockyAI = function (v, dt) {
        if (v.gone) return;
        /* on its way out of the world: nothing left to follow */ if (v.tail) tailDrive(v, dt);
        else ra(v, dt);
      };
    }
    {
      const a = procPre;
      procPre = function (c) {
        a(c);
        posePre(c);
      };
      const b = procPost;
      procPost = function (c) {
        b(c);
        posePost(c);
      };
    }
    /* the one place where a vehicle changes hands, however he got in */
    {
      const ev = enterVehicle;
      enterVehicle = function (v) {
        if (N.on) nerveEnd(0, 'step');
        N.walk = null;
        const g = gdOf(v),
          his = !!v.driver && v.ai !== 'player' && v.ai !== 'mine' && v.type !== 'police' && !v.owned && !v.job,
          n0 = PEDS.length,
          q0 = GAME.noHeat;
        if (g && g.st !== 'his') v.mine = g.st === 'lent' || g.st === 'paid' ? 1 : v.mine;
        if (g || his) v.legal = 1;
        /* told to the police here, not there */ if (his) GAME.noHeat = true;
        try {
          ev(v);
        } finally {
          GAME.noHeat = q0;
        }
        if (PL.on !== v) return;
        if (his) {
          let p = null;
          for (let i = n0; i < PEDS.length; i++) if (PEDS[i].mode === 'flee') p = PEDS[i];
          const k = drvGd(v, p);
          if (!lawful()) addHeat(0.25);
          took(v, k, p);
        } else if (g && g.st === 'his') {
          G.easy = null;
          took(v, g, g.pulled || null);
        } else if (g && G.v === v) g.off = 0;
      };
    }
    if (typeof pullOut === 'function') {
      const po = pullOut;
      pullOut = function (v, s, o = {}) {
        const his = v.driver && v.ai !== 'mine' && v.type !== 'police' && !v.job,
          q0 = GAME.noHeat;
        if (his) GAME.noHeat = true;
        let p;
        try {
          p = po(v, s, o);
        } finally {
          GAME.noHeat = q0;
        }
        if (p && his) {
          const g = drvGd(v, p);
          g.pulled = p;
          G.easy = v;
          if (!lawful()) addHeat(0.25);
        }
        return p;
      };
    }
    {
      const ex = exitVehicle;
      exitVehicle = function (f) {
        const v = PL.on;
        ex(f);
        if (v && PL.on !== v && G.v === v && v.gd && !v.gd.busy && !PL.dead) {
          const g = v.gd;
          if (atHome(v, g) && (g.st === 'taken' || g.st === 'lent')) g.st === 'lent' ? giveLent(v) : giveBack(v);
        }
      };
    }
    {
      const f = GAME.onFail;
      GAME.onFail = w => {
        f && f(w);
        if (G.job) homeEnd(false, w ? 'You were ' + w : '');
        if (G.v) {
          const v = G.v,
            g = v.gd;
          if (g && g.dep) {
            earn('Deposit back', g.dep);
            g.dep = 0;
            G.owed = 0;
          }
          over_(v, 'bust');
          v.keep = false;
        }
        for (const t of G.tails) if (t.tail) t.tail.end = 1;
      };
    }
    JOBX.push(
      () =>
        G.job
          ? {
              t: 'Stop: Bring her home',
              s: 'Leave it to somebody else',
              ic: 'jobs',
              go: () => {
                phoneOff();
                homeEnd(false, 'Another time');
              },
            }
          : null,
      () => ({
        t: 'Bring her home',
        s: G.n.home ? 'Stolen cars found: ' + G.n.home : 'A joyride is over. The owner pays',
        ic: 'jobs',
        go: () => {
          phoneOff();
          homeStart();
        },
      }),
      () =>
        G.known && YARD.ok
          ? {
              t: 'Dent Clinic',
              s: listDone() ? 'A new list tomorrow' : 'Wall list: ' + G.list.s.filter(s => G.list.got[s]).length + ' of 3',
              ic: 'star',
              go: () => {
                phoneOff();
                const [x, z] = toYard(4);
                UI.setWay(x, z, { label: 'Dent Clinic' });
              },
            }
          : null,
    );
    STATX.push(
      () => (G.n.took ? ['Vehicles taken', G.n.took] : null),
      () => (G.n.back ? ['Vehicles brought back', G.n.back] : null),
      () => (G.n.sold ? ['Patients for Doctor Dent', G.n.sold] : null),
    );
    MAIL.push([
      'dent',
      () => YARD.ok && G.open(),
      'Doctor Dent',
      'Heard you have found a vehicle. Lonely? Confused? No papers? Dent Clinic, behind the docks. Painless extraction. We never ask, please never tell.',
    ]);
  });
  HOOK.act.push(acts);
  let nT = 0,
    dT = 0;
  HOOK.sim.push(dt => {
    if (N.on) {
      if (N.seat) {
        if (PL.on !== N.seat) nerveEnd(0, 'step');
        else seatStep(dt);
      } else nerveStep(dt);
    }
    if (!N.on) N.seat = null;
    if (N.walk) walkStep(dt);
    if (N.on && N.o.v && !PL.on) {
      const v = N.o.v,
        a = Math.atan2(v.x - PL.x, v.z - PL.z),
        q = nearestOn(v, PL.x, PL.z),
        b = Math.atan2(q[0] - PL.x, q[1] - PL.z);
      PL.yaw = dampA(PL.yaw, b + wrapA(a - b) * 0.2 + 0.5, 8, dt);
    }
    hotStep(dt);
    beat(dt);
    if (G.job) homeStep(dt);
    if ((nT -= dt) < 0) {
      nT = 0.12;
      nearby();
      if (PANEL.on && PANEL.o && PANEL.o.hold) PANEL.o.hold.hold_ = 0.6;
    }
    if ((dT -= dt) < 0) {
      dT = 1;
      dayStep_();
      staff();
      if (!G.known && PHONE.seen.dent) G.known = 1;
    }
  });
  /* in the seat the body stays as it is; only the dial runs */
  function seatStep(dt) {
    const on = PL.on;
    PL.on = null;
    try {
      nerveStep(dt);
    } finally {
      PL.on = on;
    }
  }
  HOOK.draw.push(() => {
    if (!GAME.on || !G.el.nrv) return;
    drawDial();
    lines();
    flags();
  });
  HOOK.save.gaadi = {
    get: () => ({
      n: G.n,
      day: G.day,
      l: G.list && { id: G.list.id, got: G.list.got, day: G.list.day },
      k: G.known,
      s: G.sold,
      t: G.tips,
      dep: G.owed,
    }),
    set: s => {
      reset();
      s = s || {};
      Object.assign(G.n, { took: 0, back: 0, sold: 0, lent: 0, won: 0, home: 0 }, s.n);
      G.day = s.day || 0;
      G.known = s.k || 0;
      G.sold = s.s || [0, 0];
      G.tips = s.t || [0, 0];
      if (YARD.ok) {
        newList(s.l ? s.l.id : 1);
        if (s.l) {
          G.list.got = s.l.got || {};
          G.list.day = s.l.day || 0;
          for (const k in G.list.got) {
            const i = G.list.s.indexOf(+k);
            if (i >= 0) clearSpec(PARKED[G.list.at[i]]);
          }
        }
        if (G.onList) G.onList();
      }
      G.owed = 0;
      /* the lender took his vehicle home when the city closed: the deposit comes back */ G.refund = s.dep || 0;
    },
  };
  HOOK.sim.push(() => {
    if (G.refund) {
      const r = G.refund;
      G.refund = 0;
      earn('Deposit back', r);
      UI.toast('The lender has his vehicle back: deposit ₹' + r + ' returned');
    }
  });
  /* when the Dent Clinic writes; the story may change it: GAADI.open = () => ... */
  G.open = () => G.n.took > 0 || GAME.mission > 3;
  return Object.assign(G, {
    N,
    SPEC,
    YARD,
    gdOf,
    eyes,
    nerve,
    nerveEnd,
    tryTake,
    took,
    over: over_,
    giveBack,
    giveLent,
    lend,
    askOwner,
    askPanel,
    wordWith,
    outHe,
    clinic,
    worth,
    sell,
    newList,
    listDone,
    homeStart,
    homeEnd,
    reset,
    acts,
    seen,
    hush,
    manSet,
    manTo,
    manFree,
    step_,
    hidden,
    unseen,
    plain: plain_,
    loose,
    standBy,
    say,
    tell,
    short,
    areaOf,
    TALES,
    plateRead,
    camTwo,
  });
})();
