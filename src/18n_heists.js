/* ============================================================
   18n  THE SECOND INNINGS: jobs against crooks, and only against crooks. On the back of the scoreboard of Fanas Cricket Club hangs the other plan:
        a money lender, a ring of false tickets, a smuggler's launch. Each can be played two ways, each way wants one errand first, and two friends
        come along and take their share. It runs on the engine of the side jobs (18o): a script that waits, a tidy-up list, one place where it ends,
        one payment. All of it is a stage play of nerve, memory, rhythm, a brawl and a chase: no lock, safe, tool or alarm is ever explained
   ============================================================ */
const KHEL = (() => {
  const H = {
    prep: {},
    won: {},
    crew: [],
    n: { big: 0, bag: 0, cups: 0, home: 0 },
    cupN: 0,
    cupT: null,
    day: 0,
    golu: null,
    rest: null,
    keep: 0,
    har: null,
    from: 0,
    cp: 0,
    late: 0,
    sus: 0,
    men: [],
    call: 0,
    used: false,
    watch: null,
    loud: false,
    el: {},
    plan: null,
    again: null,
    sight: 0,
    at: null,
    who: ['Seth’s man', 'Seth'],
    sorry: false,
    talk: 0,
    told: 0,
    lounge: null,
    seat: null,
  };
  const far = (a, b) => hyp(a.x - b.x, a.z - b.z),
    pick = a => a[Math.floor(rng() * a.length)],
    say = (w, t, s) => GAADI.say(w, t, s),
    has = k => H.crew.includes(k),
    rs = n => '₹' + Math.round(n).toLocaleString('en-IN'),
    SW = (s, x, z) => SETS.world(s, x, z);

  /* ---------- the eleven, as far as they turn up ---------- */
  const CREW = {
    meter: {
      n: 'Meter Mohan',
      dev: 'मीटर मोहन',
      cut: 12,
      s: 'Drives. One car less behind you',
      d: 'He has never missed a signal. He has never obeyed one either.',
      role: 'man',
      shirt: '#8a8f5a',
      at: [-2.95, -3.0, 0.5],
    },
    phugga: {
      n: 'Rukhsana',
      dev: 'रुखसाना फुगेवाली',
      cut: 10,
      s: 'A hundred balloons go up, and nobody looks at you',
      d: 'Once in a job, at your sign: every head goes up for twelve seconds.',
      role: 'balloon',
      f: 1,
      at: [-1.45, -4.15, 2.6],
    },
    dagdu: {
      n: 'Pahelwan Dagdu',
      dev: 'पहेलवान दगडू',
      cut: 15,
      s: 'Stands beside you when it gets loud',
      d: 'Undefeated since 1998, when he slipped on a mango.',
      role: 'uncle',
      shirt: '#c24a2a',
      big: 1,
      at: [-3.3, -4.3, -2.2],
    },
    prof: {
      n: 'Professor Kulkarni',
      dev: 'प्रोफेसर कुलकर्णी',
      cut: 12,
      s: 'Talks anybody to sleep. Your needle swings less',
      d: 'Forty years at the railway enquiry counter. Nobody has ever got past him.',
      role: 'ajoba',
      at: [-0.62, -4.85, 0],
    },
    shitti: {
      n: 'Shanta',
      dev: 'शिट्टी शांता',
      cut: 8,
      s: 'Whistles before somebody turns round',
      d: 'Umpire, traffic volunteer, terror of the bus stop.',
      role: 'suit',
      f: 1,
      at: [1.05, -3.35, -1.2],
    },
  };
  /* gangs of nobody's neighbourhood: the engine of the fights wants a colour and a name */
  const gang = (crew, dev, col) => ({
      crew,
      dev,
      area: '',
      col,
      rgb: srgb(col),
      own: false,
      men: [],
      i: -1,
      x: 9e6,
      z: 9e6,
      ax: 9e6,
      az: 9e6,
    }),
    SETH = Object.assign(gang('Seth’s men', 'सेठची माणसं', '#9a7430'), {
      say: [
        'Give back the red book!',
        'You have interest to pay!',
        'Stop! Seth only wants to talk! Loudly!',
        'That hatchback also belongs to us! Probably!',
      ],
    });

  /* ============================================================
   STAGES that the jobs are made of
   ============================================================ */
  /* the game of nerve, from a script: true when they believed him. The professor's lectures help, a coat with braid helps more */
  function* bluff(o) {
    let r = 0;
    for (let k = 0; k < (o.tries || 2) && r !== 1; k++) {
      r = 0;
      GAADI.nerve({
        v: null,
        skip: o.skip,
        need: o.need || 2,
        hard: Math.max(0.6, (o.hard || 1) - (has('prof') ? 0.22 : 0) + k * 0.12),
        title: o.title,
        lines: o.lines,
        ok: () => {
          r = 1;
        },
        no: w => {
          r = w === 'slip' ? 2 : 3;
        },
      });
      yield () => r > 0;
      if (r === 1) break;
      if (r === 2 && o.no) say(o.who, o.no[k % o.no.length], 2.6);
      if (k + 1 < (o.tries || 2)) {
        yield secs(r === 2 ? 2.4 : 0.5);
        if (r === 3) {
          sideMark(o.x, o.z, { label: o.back || 'Go back and try again', r: 1.6 });
          yield () => away(o.x, o.z) < 2.2 && !PL.on;
          sideClear();
        }
      }
    }
    return r === 1;
  }
  /* everybody in the list down, or gone */
  function* brawl(L, label) {
    SIDE.obj = () => label + '  ·  ' + L.filter(p => p.st !== 'down' && !p.gone).length;
    yield () => L.every(p => p.st === 'down' || p.gone || !PEDS.includes(p));
    SIDE.obj = null;
  }

  /* ---------- men who look about. What one of them sees of you adds up; at the top somebody shouts ---------- */
  const offBeat = (p, run) => {
    p.keep = false;
    p.foe = p.st === 'down';
    if (p.st === 'down') {
      /* a man who was only knocked over gets up again. By then it is finished for him too */ p.mad = false;
      p.brain = (q, dt) => {
        if (q.st === 'down') pedAI(q, dt);
        else offBeat(q, true);
      };
      return;
    }
    if ((H.sorry || (!p.mad && !run)) && !p.gone) {
      /* nobody has hit anybody: he just goes home */ p.mad = p.foe = false;
      GAADI.standBy(p, 2 + rng() * 2);
      return;
    }
    if (away(p.x, p.z) > 45 || GAADI.unseen(p.x, p.z)) p.gone = true;
    else {
      p.mad = false;
      p.brain = null;
      p.mode = 'flee';
      p.fx = p.x - PL.x;
      p.fz = p.z - PL.z;
      p.tm = 5;
    }
  };
  function man(T, X, Z, yaw, o = {}) {
    const p = makeFoe(T, X, Z, { hp: o.hp || 44, arm: o.arm ?? 0.15 });
    Object.assign(p, {
      brain: o.brain || watchBrain,
      gy: yaw,
      sw: o.sw ?? 0.95,
      tw: rng() * 7,
      beat: o.beat || null,
      bi: 0,
      bt: 0,
      busy: 0,
      y: Math.max(0, groundAt(X, Z, 0.6)),
      yaw,
    });
    H.men.push(p);
    SIDE.junk.push(() => offBeat(p));
    return p;
  }
  const guard = (T, s, x, z, yaw, o = {}) => {
    const [X, Z] = SW(s, x, z);
    return man(T, X, Z, s.yaw + yaw, Object.assign({}, o, { beat: o.beat ? o.beat.map(q => SW(s, q[0], q[1])) : null }));
  };
  function sees(p, tw = p.tw) {
    if (p.busy > 0 || p.st === 'down' || PL.on) return 0;
    const dx = PL.x - p.x,
      dz = PL.z - p.z,
      d = hyp(dx, dz);
    if (d > 9.5) return 0;
    const y = p.wk ? p.yaw : p.gy + p.sw * Math.sin(tw * 0.75);
    if (d > 1.5 && Math.abs(wrapA(Math.atan2(dx, dz) - y)) > 0.82) return 0;
    return clearSight(p.x, p.y + 1.55, p.z, PL.x, PL.y + (PL.low ? 0.8 : 1.3), PL.z) ? 0.25 + 0.75 * (1 - d / 9.5) : 0;
  }
  function watchBrain(p, dt) {
    if (p.st === 'down') {
      pedAI(p, dt);
      if (!H.loud && H.at) alarm(p, 'Oye! Somebody is lying here!');
      return;
    }
    if (p.stun > 0) {
      p.stun -= dt;
      if (!H.loud) alarm(p, 'Oye! He hit me!');
      return;
    }
    p.tw += dt;
    p.sp = 0;
    p.wk = false;
    if (p.busy > 0) {
      p.busy -= dt;
      p.st = p.lookUp ? 'idle' : 'listen';
      const q = p.busyAt;
      if (q) p.yaw = dampA(p.yaw, Math.atan2(q.x - p.x, q.z - p.z), 5, dt);
      if (p.busy <= 0) p.lookUp = 0;
      return;
    }
    if (p.beat && (p.bt -= dt) < 0) {
      const [x, z] = p.beat[p.bi];
      p.wk = true;
      if (GAADI.step_(p, x, z, 1.1, dt, 0.25) < 0.32) {
        p.bi = (p.bi + 1) % p.beat.length;
        p.bt = 2.2 + rng() * 2;
        p.gy = p.yaw;
      }
      return;
    }
    p.st = 'idle';
    p.yaw = dampA(p.yaw, p.gy + p.sw * Math.sin(p.tw * 0.75), 4, dt);
  }
  /* loud from here on: whoever watched now runs at you. The job goes on, it only pays less */
  function alarm(p, line) {
    if (H.loud) return;
    H.loud = true;
    H.watch = null;
    H.sus = 0;
    if (line) say(H.who[p ? 0 : 1], line, 2.4);
    if (!H.told) {
      H.told = 1;
      UI.hint('Too loud, and you want to stop?   {call}  say sorry and leave');
      UI.toast('Crooks never ring the police');
    }
    for (const q of H.men)
      if (q.st !== 'down' && !q.gone) {
        q.brain = foeBrain;
        q.mad = true;
        q.busy = 0;
      }
    if (p) SND.shout(p);
    SND.jingle('start');
    if (has('dagdu')) helper();
  }
  function susStep(dt) {
    let s = 0,
      soon = 0;
    if (H.watch && !PL.on && PL.item && PL.item === H.need && H.watch(PL.x, PL.z))
      for (const p of H.men)
        if (p.brain === watchBrain) {
          s = Math.max(s, sees(p));
          if (has('shitti')) soon = Math.max(soon, sees(p, p.tw + 0.9));
        }
    H.sight = s;
    if (soon && !s && !H.wh) {
      H.wh = 1;
      SND.jingle('blip');
      UI.toast('Shanta whistles: somebody turns round');
    }
    if (!soon) H.wh = 0;
    if (!H.watch) {
      H.sus = Math.max(0, H.sus - dt * (H.beat ? 0.045 : 1));
      return;
    }
    const k = (PL.sp > 3.3 ? 2.3 : PL.sp > 0.4 ? 1 : 0.6) * (PL.low ? 0.7 : 1);
    H.sus = clamp(H.sus + (s ? s * k * 0.62 : -0.15) * dt, 0, 1);
    if (H.sus >= 1) {
      const p = H.men.find(q => sees(q)) || H.men[0];
      alarm(p, pick(['Oye! Put that down!', 'Seth! He is walking out with the accounts!', 'Stop! Visitors leave with nothing!']));
    }
  }
  /* ---------- friends on the spot, and what they do at your sign ---------- */
  /* while a job runs F means the club's car, also when somebody has parked closer to you than that */
  if (typeof nearestVehicle === 'function') {
    const nv = nearestVehicle;
    nearestVehicle = function (r) {
      const v = nv(r),
        c = H.car;
      if (!v || v === c || !c || !SIDE.on || c.gone || c.noEnter || !VEHS.includes(c) || Math.abs(c.y0 - PL.y) > 2) return v;
      const [x, z] = inFrame(c, PL.x, PL.z);
      return hyp(Math.max(0, Math.abs(x) - c.S.hw), Math.max(0, Math.abs(z) - c.S.hl)) < 3.2 ? c : v;
    };
  }
  /* somebody made for a job also counts as what he looks like: the street addresses him, and he answers, by that word (extra keeps the role of the passer-by he was made from) */
  if (typeof extra === 'function' && typeof ROLENAME !== 'undefined') {
    const ex = extra;
    extra = function (x, z, yaw, o = {}) {
      const p = ex(x, z, yaw, o);
      if (o.role && ROLE[o.role]) p.role = p.o.role = ROLENAME[o.role] || o.role;
      return p;
    };
  }
  function crewAt(k, x, z, yaw) {
    const C = CREW[k],
      p = extra(x, z, yaw, { role: C.role, shirt: C.shirt });
    if (C.big) p.o.size = 1.12;
    p.khel = k;
    H.mate = H.mate || {};
    H.mate[k] = p;
    return p;
  }
  function helper() {
    const q = H.mate && H.mate.dagdu;
    let x = PL.x,
      z = PL.z;
    if (q && !q.gone) {
      x = q.x;
      z = q.z;
      q.gone = true;
      q.keep = false;
    } else {
      const h = GAADI.hidden(PL.x, PL.z, 8, 20);
      if (h) [x, z] = h;
    }
    const p = makeFriend(x, z);
    Object.assign(p.o, { shirt: srgb('#c24a2a'), size: 1.14, scarf: null });
    p.hp = 190;
    p.weapon = null;
    H.friend = p;
    SIDE.junk.push(() => {
      p.friend = false;
      p.keep = false;
      if (p.st !== 'down') GAADI.standBy(p, 1.2);
    });
    say('Dagdu', 'Finally! My knees were getting cold.', 2.4);
    return p;
  }
  /* the way out that is always there: say sorry, leave with nothing, nobody runs after you */
  function sorry() {
    if (!H.loud || !H.men.some(p => p.st !== 'down' && !p.gone)) return false;
    H.sorry = true;
    say(
      'Arjun',
      pick([
        'Wrong house! Sorry! Lovely house!',
        'Sorry, sorry! I was looking for the dentist!',
        'I apologise. To everybody. In alphabetical order.',
      ]),
      3,
    );
    PL.act = null;
    sideEnd(false, 'You said sorry and left. No harm done');
    return true;
  }
  function callCrew() {
    if (H.loud) return sorry();
    if (H.used || !H.men.length || H.loud) return false;
    const k = ['phugga', 'prof'].find(has);
    if (!k) return false;
    const awake = H.men.filter(p => p.brain === watchBrain && p.st !== 'down');
    if (!awake.length) return false;
    H.used = true;
    if (k === 'phugga') {
      const m = H.mate && H.mate.phugga,
        x = m ? m.x : PL.x,
        z = m ? m.z : PL.z;
      balloons(x, (m ? m.y : PL.y) + 2, z);
      for (const p of awake) {
        p.busy = 12;
        p.lookUp = 1;
        p.busyAt = { x, z };
      }
      say('Rukhsana', 'Arre! Arre! My whole week is flying away!', 3);
    } else {
      let b = 1e9,
        f = null;
      for (const p of awake) {
        const d = far(p, PL);
        if (d < b) {
          b = d;
          f = p;
        }
      }
      f.busy = 26;
      f.busyAt = (H.mate && H.mate.prof) || PL;
      say('Professor Kulkarni', 'Young man, do you know why the 8:14 was late in 1987? Sit. It is a long story.', 4);
    }
    SND.ui(1);
    return true;
  }
  /* a hundred of them, real ones, on strings, up and away */
  const BL = { m: null, L: [], t: 0 };
  function balloons(x, y, z) {
    const R = RNG((GAME.t * 60) | 0);
    BL.t = 14;
    BL.L = Array.from({ length: 90 }, () => ({
      x: x + R.r(-0.5, 0.5),
      y: y + R.r(-0.4, 0.5),
      z: z + R.r(-0.5, 0.5),
      v: R.r(1.5, 2.7),
      a: R() * TAU,
      w: R.r(0.5, 1.3),
      c: R.i(0, 5),
      d: R.r(0, 1.1),
    }));
  }
  const BC = ['#d8321f', '#f0b429', '#2f8fd8', '#3fae5a', '#d84a9a', '#f0ece2'].map(srgb);
  function drawBalloons(dt) {
    const m = BL.m;
    if (!m) return;
    if (BL.t <= 0) {
      if (m.visible) m.visible = false;
      return;
    }
    BL.t -= dt;
    let n = 0;
    for (const b of BL.L) {
      if ((b.d -= dt) > 0) {
        _v1.set(b.x, b.y - 0.3, b.z);
      } else {
        b.y += b.v * dt;
        b.a += b.w * dt;
        b.x += (Math.sin(b.a) * 0.5 + 0.35) * dt;
        b.z += Math.cos(b.a * 0.8) * 0.5 * dt;
        _v1.set(b.x, b.y, b.z);
      }
      _e1.set(Math.sin(b.a) * 0.12, b.a * 0.3, Math.cos(b.a) * 0.12, 'YXZ');
      _q1.setFromEuler(_e1);
      _wm.compose(_v1, _q1, _sc.set(1, 1, 1));
      m.setMatrixAt(n, _wm);
      const c = BC[b.c];
      m.instanceColor.setXYZ(n++, c[0], c[1], c[2]);
    }
    m.count = n;
    m.visible = n > 0;
    m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  }

  /* ============================================================
   THREE OF THEM, AND ONE IS THE RIGHT ONE: things change places on a table, you keep your eye on one. Cups with a ball, or red ledgers
   ============================================================ */
  const CUP = { on: null, m: {} };
  /* whoever moves them has his hands on them: on the two that change places, or on the one he lifts; from one to the next they let go and move over, quickly.
   Caught with an empty table he turns up his right palm, and there it is. st 'cups' */
  {
    ONCPU.add('cups');
    const a = procPre;
    procPre = function (c) {
      a(c);
      if (c.st !== 'cups') return;
      const C = CUP.on,
        k = C && C.o.kind === 'book';
      bendF(k ? 0.3 : 0.52);
      adj(4, 1, 0, 0, 0.06);
      adj(5, 1, 0, 0, 0.06);
      if (C) EX.grip(c, k ? 0.1 : 0.46);
    };
    const b = procPost,
      T = [0, 0, 0];
    procPost = function (c) {
      b(c);
      const C = CUP.on;
      if (c.st !== 'cups' || !C) return;
      const o = C.o,
        G = CUP.m[o.kind],
        cup = o.kind === 'cup',
        mix = C.ph === 'mix',
        open = C.ph === 'open',
        caught = open && C.res === 2,
        at = s => C.slot.indexOf(s),
        x = Math.sin(c.yaw),
        z = Math.cos(c.yaw);
      let i, j;
      if (mix) {
        i = C.a;
        j = C.b;
      } else if (C.ph === 'pick' || caught) {
        i = at(0);
        j = at(2);
      } else {
        i = open && C.got < 3 ? C.got : C.win;
        j = i !== C.win && !C.palm ? C.win : at(C.slot[i] === 2 ? 0 : 2);
      }
      /* slots count from your left, which is his right. His arms never cross: where the two cups pass each other, each hand takes over the other one */ const left =
          C.slot[i] > C.slot[j],
        sw = mix ? smooth(0.42, 0.58, smooth(0, 1, C.t / o.sp)) : 0,
        q = C.from ? smooth(0, mix ? 0.3 : 0.22, mix ? C.t / o.sp : C.t) : 1,
        H_ = (C.hand = C.hand || { L: [0, 0, 0], R: [0, 0, 0] });
      for (const [L, k, k2] of [
        ['L', left ? i : j, left ? j : i],
        ['R', left ? j : i, left ? i : j],
      ]) {
        const a = G[k].position,
          b = G[k2].position,
          s = L === 'L' ? 1 : -1,
          px = lerp(a.x, b.x, sw),
          py = lerp(a.y, b.y, sw) + 0.035 * Math.sin(sw * PI),
          pz = lerp(a.z, b.z, sw),
          tl = G[k].rotation.x,
          d = cup ? 0.05 - 0.094 * Math.sin(tl) : 0.185,
          h = H_[L],
          pay = caught && L === 'R' ? smooth(0.1, 0.55, C.t) : 0;
        T[0] = px - x * d;
        T[1] = py + (cup ? 0.062 + 0.094 * Math.cos(tl) : 0.088);
        T[2] = pz - z * d;
        if (pay) {
          const u = o.x - z * 0.13 - x * 0.02,
            w = o.z + x * 0.13 - z * 0.02;
          T[0] = lerp(T[0], u, pay);
          T[1] = lerp(T[1], o.y + 0.2, pay);
          T[2] = lerp(T[2], w, pay);
        }
        for (let n = 0; n < 3; n++) h[n] = q < 1 ? lerp(C.from[L][n], T[n], q) : T[n];
        const far = q < 1 ? Math.min(0.05, Math.hypot(T[0] - C.from[L][0], T[2] - C.from[L][2]) * 0.3) * Math.sin(q * PI) : 0;
        reach(c, L, h[0], h[1] + far, h[2], s * 0.8, -0.35, -0.5, 1, true);
        for (let n = 0; n < 2; n++) {
          /* turning the wrist also turns where the fingers point: twice round */ EX.fing(
            c,
            L,
            pay ? 0 : -s * 0.1,
            lerp(cup ? -0.7 : -0.2, -0.12, pay),
            1,
          );
          if (!n) EX.along(c, L, pay ? lerp(-s, s, pay) : -s, 0, pay ? 1 - Math.abs(pay * 2 - 1) : 0, 0.85);
        }
        if (pay) C.open = EX.gripAt(false);
      }
    };
  }
  /* the hands start for the next pair from wherever they are */
  const moveOver = C => {
    C.from = C.hand ? { L: C.hand.L.slice(), R: C.hand.R.slice() } : null;
  };
  /* o: { x, y, z, yaw (towards you), kind: 'cup' | 'book', n: swaps, sp: seconds each, title, dev, who, line, cheat, done(i) } done: 1 right, 0 wrong, -1 walked away, 2 caught him cheating */
  function cups(o) {
    const C = (CUP.on = {
      o,
      slot: [0, 1, 2],
      win: Math.floor(rng() * 3),
      ph: 'show',
      t: 0,
      k: 0,
      a: 0,
      b: 1,
      lift: [0, 0, 0],
      got: -1,
      palm: false,
      end: 0,
    });
    if (o.man && o.man.st !== 'down') {
      C.was = o.man.st === 'cups' ? 'idle' : o.man.st;
      o.man.st = 'cups';
      o.man.yaw = o.yaw;
    }
    const G = CUP.m[o.kind];
    for (const q of G) q.visible = true;
    placeCups(C);
    openPanel({
      title: o.title,
      dev: o.dev,
      sub: o.sub || '',
      who: o.who,
      line: o.line,
      noItem: 1,
      verb: 'This one',
      back: 'Give up',
      light: 0.9,
      cam: () => camAt(o.x, o.y + 0.06, o.z, o.yaw, 1.25, 0.82, 0.34, 40),
      close: () => {
        if (CUP.on === C) endCups(C, C.got < 0 ? -1 : C.res);
      },
      rows: () =>
        C.ph !== 'pick'
          ? [
              {
                n:
                  C.ph === 'show'
                    ? 'Look where it is'
                    : C.ph === 'mix'
                      ? 'Keep your eye on it'
                      : C.res === 1
                        ? 'That is the one'
                        : 'Not that one',
                s: C.ph === 'mix' ? 'They change places' : '',
                pic: o.pic,
                p: null,
                off: () => ' ',
              },
            ]
          : ['Left', 'Middle', 'Right']
              .map((n, i) => ({
                n,
                s: '',
                pic: o.pic,
                p: null,
                d: o.foot || '',
                buy: () => {
                  choose(C, i);
                  return undefined;
                },
              }))
              .concat(
                o.cheat !== undefined
                  ? [
                      {
                        n: '“Open your hand, bhau.”',
                        s: 'If you think it is under none of them',
                        pic: 'it_carton',
                        p: null,
                        buy: () => {
                          choose(C, 9);
                          return undefined;
                        },
                      },
                    ]
                  : [],
              ),
    });
  }
  /* seen from where you sit, left is left */
  const slotAt = (o, i) => {
    const u = (i - 1) * (o.kind === 'cup' ? 0.19 : 0.36),
      c = Math.cos(o.yaw),
      s = Math.sin(o.yaw);
    return [o.x + u * c, o.y, o.z - u * s];
  };
  function placeCups(C) {
    const o = C.o,
      G = CUP.m[o.kind],
      c = Math.cos(o.yaw),
      s = Math.sin(o.yaw);
    for (let i = 0; i < 3; i++) {
      let [x, y, z] = slotAt(o, C.slot[i]);
      if (C.ph === 'mix' && (i === C.a || i === C.b)) {
        const e = smooth(0, 1, C.t / o.sp),
          p = slotAt(o, C.slot[C.a]),
          q = slotAt(o, C.slot[C.b]),
          f = i === C.a ? e : 1 - e,
          w = Math.sin(e * PI) * (i === C.a ? 1 : -1) * (o.kind !== 'cup' ? 0.1 : Math.abs(C.slot[C.a] - C.slot[C.b]) > 1 ? 0.102 : 0.064);
        x = lerp(p[0], q[0], f) + s * w;
        z = lerp(p[2], q[2], f) + c * w;
        y += o.kind === 'cup' ? 0 : (i === C.a ? 0.07 : 0.14) * Math.sin(e * PI);
      }
      const m = G[i];
      m.position.set(x, y + C.lift[i] * 0.13, z);
      m.rotation.set(o.kind === 'cup' ? -C.lift[i] * 0.5 : 0, o.yaw, 0, 'YXZ');
      m.updateMatrixWorld();
    }
    const b = G[3];
    if (!b) return;
    const q = G[C.win].position;
    b.visible = !C.palm && (o.kind === 'cup' || C.ph === 'show' || (C.ph === 'open' && (C.res === 1 || C.t > 0.9)));
    b.position.set(q.x, o.y + (o.kind === 'cup' ? 0.021 : 0.0) + (o.kind === 'book' ? C.lift[C.win] * 0.13 : 0), q.z);
    if (C.palm && C.res === 2 && C.ph === 'open' && C.open) {
      b.visible = C.t > 0.22;
      b.position.set(C.open[0], C.open[1] + 0.034, C.open[2]);
    }
    b.rotation.set(0, o.yaw, 0);
    b.updateMatrixWorld();
  }
  function cupStep(dt) {
    const C = CUP.on;
    if (!C) return;
    const o = C.o;
    C.t += dt;
    if (!PANEL.on) {
      endCups(C, C.got < 0 ? -1 : C.res);
      return;
    }
    if (C.ph === 'show') {
      const k = smooth(0.25, 0.6, C.t) * (1 - smooth(1.5, 1.95, C.t));
      C.lift[C.win] = k;
      if (C.t > 2.1) {
        C.ph = 'mix';
        C.t = 0;
        C.lift = [0, 0, 0];
        moveOver(C);
        nextSwap(C);
        panelRows(false);
      }
    } else if (C.ph === 'mix') {
      if (C.t >= o.sp) {
        const q = C.slot[C.a];
        C.slot[C.a] = C.slot[C.b];
        C.slot[C.b] = q;
        SND.step(0.35);
        C.t = 0;
        C.k++;
        if (o.cheat && C.k === Math.ceil(o.n * 0.6)) {
          C.palm = true;
          SND.ui(0);
        }
        moveOver(C);
        if (C.k >= o.n) {
          C.ph = 'pick';
          panelRows(false);
          panelSay(o.who, pick(o.ask || ['Well? Where?', 'Take your time. Not too much.', 'My mother also looks at me like that.']));
        } else nextSwap(C);
      }
    } else if (C.ph === 'open') {
      const i = C.got;
      if (i < 3) C.lift[i] = Math.min(1, C.lift[i] + dt * 4);
      if (C.t > 0.9 && C.got !== C.win && !C.palm) C.lift[C.win] = Math.min(1, C.lift[C.win] + dt * 4);
      if (C.t > 2.1) {
        endCups(C, C.res);
        return;
      }
    }
    placeCups(C);
  }
  function nextSwap(C) {
    C.a = Math.floor(rng() * 3);
    C.b = (C.a + 1 + Math.floor(rng() * 2)) % 3;
  }
  function choose(C, i) {
    if (C.ph !== 'pick') return;
    const j = i > 2 ? 9 : C.slot.indexOf(i);
    C.got = j;
    C.res = i > 2 ? (C.palm ? 2 : 0) : !C.palm && j === C.win ? 1 : 0;
    C.ph = 'open';
    C.t = 0;
    moveOver(C);
    SND.jingle(C.res ? 'blip' : 'fail');
    panelRows(false);
  }
  function endCups(C, r) {
    if (CUP.on !== C) return;
    CUP.on = null;
    if (C.o.man && C.o.man.st === 'cups') C.o.man.st = C.was || 'idle';
    for (const q of CUP.m[C.o.kind]) q.visible = false;
    if (PANEL.on) closePanel();
    C.o.done(r ?? -1);
  }
  function* pickOne(o) {
    let r = null;
    o.done = q => {
      r = q;
    };
    yield () => !PANEL.on;
    cups(o);
    yield () => r !== null;
    yield secs(0.3);
    return r;
  }

  /* ============================================================
   AWAY WITH IT: into the car, and out from under them
   ============================================================ */
  /* the club's own car waits round the corner, so nobody has to walk home with a trunk */
  function clubCar(s, d = 26) {
    const q = SW(s, d, 3.4),
      r = roadSpot(q[0], q[1], 80, 5),
      v = jobCar('khel', 'hatch', r, { paint: srgb('#e9e2cf') });
    jobCarOff(v);
    H.car = v;
    return v;
  }
  /* what belongs to a job is picked up before anybody sells you tea over it */
  const NAMED = { khata: 'the ledgers', block: 'the printing block', peti: 'a crate', thaili: 'the bag' },
    pickJob = () => {
      if (!SIDE.on || PL.on || PL.item || !H.at) return null;
      for (const t of ITEMS.list)
        if (t.cell === 'khel' && NAMED[t.k] && away(t.x, t.z) < 1.45 && Math.abs(t.y - PL.y) < 1.2)
          return { txt: 'Pick up ' + NAMED[t.k], fn: () => take(t) };
      return null;
    };
  /* take it to the car: with both hands full nobody runs far */
  function* load(k, label) {
    H.need = k;
    H.put = null;
    SIDE.obj = () => (PL.item === k ? 'Put ' + label + ' in the car' : 'Pick up ' + label);
    const m = sideMark(H.car.x, H.car.z, { label: 'The club’s car', r: 2 });
    yield () => {
      m.x = H.car.x;
      m.z = H.car.z;
      if (H.car.gone || H.car.wrecked) {
        sideEnd(false, 'The car is gone');
        return false;
      }
      return !!H.put;
    };
    sideClear();
    SIDE.obj = null;
    H.need = null;
  }
  const putAway = () => {
    const v = H.car;
    if (!H.need || PL.item !== H.need || !v || PL.on || far(v, PL) > v.S.hl + 1.3) return null;
    return {
      txt: 'Put it in the car',
      fn: () => {
        PL.item = null;
        ITEMS.hold = null;
        PL.weapon = 'fist';
        UI.weapon();
        PL.pickT = 0.4;
        SND.door();
        H.put = v;
      },
    };
  };
  /* a car full of men in a bad mood. It wants your bumper, not your life */
  function hunter(T, x, z) {
    const at = farSpot(x, z, 60, 110),
      v = callVeh('suv', { at, paint: srgb('#17181b') }, null);
    v.script = null;
    v.hunt = { T, t: 0, lost: 0, near: 0, say: 2 + rng() * 3 };
    v.hp = 100;
    H.cars.push(v);
    SIDE.junk.push(() => {
      if (v.hunt) {
        v.hunt = null;
        driveOff(v);
        if (v.ai === 'rocky') v.ai = 'parked';
      }
    });
    return v;
  }
  function huntDrive(v, dt) {
    const q = v.hunt,
      c = PL.on || PL,
      d = far(v, c),
      sp = PL.on ? Math.abs(PL.on.v) : PL.sp || 0;
    q.t += dt;
    if (v.hp < 22 || v.wrecked) {
      v.hunt = null;
      v.ai = 'parked';
      v.keep = false;
      v.noEnter = false;
      v.left = 0;
      UI.toast('One of them needs a mechanic');
      return;
    }
    q.lost = d > 125 ? q.lost + dt : Math.max(0, q.lost - dt);
    if (q.lost > 5 || q.t > 150) {
      v.hunt = null;
      driveOff(v);
      if (v.ai === 'rocky') v.ai = 'parked';
      UI.toast('One of them has lost you');
      return;
    }
    if ((q.say -= dt) < 0 && d < 30) {
      q.say = 9 + rng() * 6;
      say(H.who[0], pick(q.T.say || ['Stop there!', 'Oye! You!']), 2.4);
    }
    if (d < 9 && sp < 1.6) {
      q.near += dt;
      driveVeh(v, 0, 1, 0, true, dt);
      hitSolids(v);
      settle(v, dt);
      if (q.near > 0.8 && Math.abs(v.v) < 0.8) {
        v.hunt = null;
        v.ai = 'parked';
        v.driver = null;
        v.hd = null;
        v.keep = v.noEnter = false;
        v.left = 0;
        for (const s of [-1, 1]) {
          const w = toWorld(v, s * (v.S.hw + 0.7), 0.3);
          if (!distSolid(w[0], w[1], 0.3)) {
            const p = makeFoe(q.T, w[0], w[1], { mad: true, arm: 0.3 });
            p.life = 40;
            SIDE.junk.push(() => offBeat(p));
          }
        }
        SND.door();
      }
      return;
    }
    q.near = 0;
    if (d < 24 && PL.on) {
      const w = PL.on,
        s = Math.sin(w.yaw),
        k = Math.cos(w.yaw),
        side = inFrame(w, v.x, v.z)[0] > 0 ? 1 : -1,
        l = Math.min(1, d / 16);
      pathDrive(v, dt, w.x + k * side * 0.9 - s * 1.6 + w.vx * l, w.z - s * side * 0.9 - k * 1.6 + w.vz * l, sp + 2.6 + d * 0.3, false);
    } else followRoute(v, dt, c.x, c.z, 15.5 + Math.min(10, d * 0.075));
  }
  const chasing = () => H.cars.filter(v => v.hunt);
  function* shakeOff() {
    SIDE.obj = () => {
      const L = chasing(),
        d = L.length ? Math.min(...L.map(v => away(v.x, v.z))) : 0;
      return 'Lose them  ·  ' + L.length + (L.length > 1 ? ' cars' : ' car') + '  ·  ' + Math.round(d) + ' m';
    };
    const T = [];
    for (const v of H.cars) {
      const m = marker(v.x, v.z, { icon: 'X', r: 0.001, col: [1.8, 0.2, 0.1], label: 'After you' });
      T.push([v, m]);
      SIDE.junk.push(() => unmark(m));
    }
    yield () => {
      for (const [v, m] of T) {
        m.x = v.x;
        m.z = v.z;
        m.hide = !v.hunt;
      }
      return !chasing().length;
    };
    for (const [, m] of T) unmark(m);
    SIDE.obj = null;
  }

  /* ============================================================
   JOB ONE. COMPOUND INTEREST: Chakravadh Seth lends a hundred and takes back four. One red ledger holds all the names
   ============================================================ */
  const DEN = () => SETS.L.find(s => s.n === 'den'),
    inDen = (x, z) => {
      const s = DEN(),
        dx = x - s.x,
        dz = z - s.z,
        a = dx * s.c - dz * s.s,
        b = dx * s.s + dz * s.c;
      return Math.abs(a) < 5.2 && b < 0.6 && b > -7.2;
    };
  /* the Seth sits on his mattress behind the low desk, and stays there when everything is over, until you have gone */
  function seat(s) {
    let p = H.seat;
    if (p && !p.gone && p.st !== 'down' && PEDS.includes(p)) return p;
    const [x, z] = SW(s, 0.05, -6.02);
    p = H.seat = extra(x, z, s.yaw, { role: 'uncle', shirt: '#f1ece0', stay: 1 });
    p.o.size = 0.98;
    p.o.prop = p.o.bag = p.o.umb = null;
    p.o.phone = 0;
    p.o.hold = 'xleg';
    p.y = s.y + 0.405;
    return p;
  }
  function denPeople(quiet) {
    const s = DEN(),
      P = {};
    const put = (k, x, z, yaw, o) => {
      const [X, Z] = SW(s, x, z),
        p = extra(X, Z, s.yaw + yaw, o);
      p.y = Math.max(0, groundAt(X, Z, 0.6));
      return (P[k] = p);
    };
    P.seth = seat(s);
    put('munim', 0, -4.87, 0, { role: 'ajoba', shirt: '#dcd6c4' });
    P.gate = guard(SETH, s, 2.05, 0.75, 0.2, { sw: 0.5 });
    if (quiet) {
      guard(SETH, s, -2.2, -2.4, 1.2, {
        beat: [
          [-2.0, -1.4],
          [-1.9, -3.6],
        ],
      });
      guard(SETH, s, 3.0, -3.3, -1.0, { sw: 1.15 });
    }
    return P;
  }
  /* the friends you picked stand where they are of use */
  function denCrew() {
    const s = DEN(),
      W = (x, z) => SW(s, x, z);
    H.mate = {};
    if (has('phugga')) crewAt('phugga', ...W(-3.6, 1.6), s.yaw + 1.2);
    if (has('prof')) crewAt('prof', ...W(3.4, 1.7), s.yaw - 1.6);
    if (has('dagdu')) crewAt('dagdu', ...W(-5.8, 1.4), s.yaw);
    if (has('shitti')) crewAt('shitti', ...W(5.7, 1.5), s.yaw + 0.4);
    if (has('meter')) {
      const p = crewAt('meter', ...W(23, 1.5), s.yaw);
      void p;
    }
  }
  function* denA() {
    const s = DEN(),
      g = SW(s, 1.0, 1.7);
    begin_();
    yield* arrive(...SW(s, 0, 3), 'Chakravadh Finance', { r: 7, slow: 3 });
    if (H.late) {
      clubCar(s);
      return yield* denAway(s, false);
    }
    const P = denPeople(true);
    denCrew();
    clubCar(s);
    SIDE.obj = null;
    yield* tellMe('Arjun', 'One coat, one file, and no idea what I am talking about. Exactly like a real auditor.', 3.6);
    sideMark(...g, { label: 'The gate', r: 1.4 });
    yield () => away(...g) < 1.6 && !PL.on;
    sideClear();
    P.gate.busy = 999;
    P.gate.busyAt = PL;
    yield* tellMe('Seth’s man', 'Closed for poor people. Come back when you are poorer.', 2.8);
    const ok = yield* bluff({
      title: 'Department of Compound Interest',
      who: 'Seth’s man',
      need: 2.1,
      hard: 1.0,
      x: g[0],
      z: g[1],
      skip: P.gate,
      lines: [
        'Inspection. Compound. Very compound.',
        'Where is the form behind the form?',
        'I ask the questions. You bring the chai.',
        'This gate is not in my register.',
      ],
      no: ['Department of what?', 'My brother-in-law is in that department. There is no such department.'],
    });
    if (!ok) {
      alarm(P.gate, 'That is no auditor. Look at those hands. That is a mechanic!');
    } else {
      yield* tellMe('Seth’s man', 'Saheb! Why did you not say so? Mind the bicycles.', 2.6);
    }
    /* the desk: three ledgers that look the same */ const d = SW(s, 0, -3.72);
    let r = -1,
      tries = 0;
    while (r !== 1 && !H.loud) {
      sideMark(...d, { label: 'The desk', r: 1.2 });
      yield () => H.loud || away(...d) < 1.5;
      sideClear();
      if (H.loud) break;
      const [x, z] = SW(s, 0, -4.44);
      if (!tries) yield* tellMe('Munim', 'The one with the yellow thread, saheb. I only have to find it. They all look alike to me.', 3.4);
      r = yield* pickOne({
        x,
        y: s.y + 0.782,
        z,
        yaw: s.yaw,
        man: P.munim,
        kind: 'book',
        n: 5 + tries,
        sp: 0.6 - 0.05 * tries,
        title: 'The right ledger',
        dev: 'खरी वही',
        who: 'Munim',
        line: 'This one has the yellow thread. Now, where did I put it down...',
        pic: 'paper',
        ask: ['Which was it, saheb? You were watching.'],
      });
      if (r === 1) break;
      tries++;
      if (r === 0) {
        if (tries > 1) {
          alarm(null, 'An auditor who cannot read! Boys!');
          break;
        }
        yield* tellMe('Munim', 'That is the laundry book, saheb. Once more.', 2.8);
      }
    }
    yield* carryOut(s, SW(s, 0.95, -3.95));
    H.watch = null;
    return yield* denAway(s, !H.loud);
  }
  function* denAway(s, quiet) {
    H.cp = 1;
    yield* mountUp(H.car, 'The club’s car');
    if (quiet) {
      yield secs(5);
      say('Seth (shouting)', 'Department of WHAT? After him!', 3);
    }
    const n = Math.max(1, (quiet ? 1 : 2) + 1 - (has('meter') ? 1 : 0));
    H.cars = [];
    for (let i = 0; i < n; i++) hunter(SETH, PL.x, PL.z);
    if (has('meter')) say('Meter Mohan (phone)', 'I have parked across the lane. Sideways. One of them will be late.', 3.4);
    yield* shakeOff();
    yield* arrive(...SW(CLUB(), 1.4, 3.2), 'Fanas Cricket Club', { r: 6, slow: 3 });
    return settleUp('den', 'a', [
      ['In the red ledger', 1900],
      [quiet ? 'Nobody heard a thing' : 'The whole lane heard it', quiet ? 450 : 0],
    ]);
  }
  /* cell: nobody tidies it away with the things of the street; sv: the saved list of street things you have already taken does not count for it, or the second match would find an empty floor */
  const LOOT = { cell: 'khel', sv: 1 };
  /* the bundle lies where the munim put it; out past the men, slowly */
  function* carryOut(s, at) {
    const t = newItem('khata', at[0], groundAt(at[0], at[1], 0.6), at[1], s.yaw, LOOT);
    SIDE.junk.push(() => {
      const i = ITEMS.list.findIndex(q => q.k === 'khata');
      if (i >= 0) ITEMS.list.splice(i, 1);
      if (PL.item === 'khata') {
        PL.item = null;
        ITEMS.hold = null;
        UI.weapon();
      }
    });
    void t;
    if (!H.loud) H.watch = inDen;
    if (!H.loud)
      UI.hint(
        'Walk, don’t run. Pass behind their backs' +
          (['phugga', 'prof'].some(has) ? '   {call} call ' + (has('phugga') ? 'Rukhsana' : 'the professor') : ''),
      );
    yield* load('khata', 'the ledgers');
  }

  /* ---------- the other way: no coat, no fists. Everybody he ever cheated comes along, with a band ---------- */
  const PROC = { on: null };
  function followers(L) {
    PROC.on = { L, trail: [[PL.x, PL.z]], t: 0, join: 4, tune: true };
    for (const p of L) {
      p.hold = false;
      p.brain = procBrain;
    }
    if (typeof playTune === 'function') playTune('baraat', PL.x, PL.z, 70);
    SIDE.junk.push(procEnd);
  }
  function procBrain(p, dt) {
    const Q = PROC.on;
    if (p.st === 'down') {
      pedAI(p, dt);
      return;
    }
    if (!Q) {
      p.brain = null;
      return;
    }
    const i = Q.L.indexOf(p),
      r = i >> 1,
      T = Q.trail,
      j = Math.max(0, T.length - 1 - Math.round((1.7 + r * 1.15) / 0.5)),
      q = T[j],
      n = T[Math.min(T.length - 1, j + 1)],
      a = Math.atan2(n[0] - q[0], n[1] - q[1]),
      s = i % 2 ? 0.55 : -0.55,
      x = q[0] + Math.cos(a) * s,
      z = q[1] - Math.sin(a) * s,
      d = hyp(x - p.x, z - p.z);
    if (Q.at) {
      stand_(p, Q.at, dt, i);
      return;
    }
    if (d < 0.35) {
      p.sp = damp(p.sp || 0, 0, 8, dt);
      p.st = p.id % 3 ? 'cheer' : 'wave';
      if (!HUM.clip.cheer) p.st = 'wave';
      p.yaw = dampA(p.yaw, a, 5, dt);
    } else GAADI.step_(p, x, z, Math.min(3.4, 1.4 + d * 0.7), dt, 0.2);
  }
  const stand_ = (p, at, dt, i) => {
    const a = at[2] + (i - 4.5) * 0.22,
      x = at[0] + Math.sin(a) * (3.0 + (i % 3) * 0.9),
      z = at[1] + Math.cos(a) * (3.0 + (i % 3) * 0.9);
    if (GAADI.step_(p, x, z, 2.2, dt, 0.3) < 0.5) {
      p.yaw = dampA(p.yaw, Math.atan2(at[0] - p.x, at[1] - p.z), 5, dt);
      p.st = ((GAME.t * 0.4 + p.id) | 0) % 3 ? 'listen' : 'talk';
    }
  };
  function procStep(dt) {
    const Q = PROC.on;
    if (!Q) return;
    const T = Q.trail,
      l = T[T.length - 1];
    if (hyp(PL.x - l[0], PL.z - l[1]) > 0.5) {
      T.push([PL.x, PL.z]);
      if (T.length > 60) T.shift();
    }
    if (typeof TUNES !== 'undefined' && TUNES.on) {
      TUNES.on.x = PL.x;
      TUNES.on.z = PL.z;
    }
    if (Q.at || (Q.join -= dt) > 0 || Q.L.length >= 12) return;
    Q.join = 3.5;
    let f = null,
      b = 9;
    for (const p of PEDS) {
      if (!GAADI.plain(p) || p.lead) continue;
      const d = away(p.x, p.z);
      if (d < b) {
        b = d;
        f = p;
      }
    }
    if (f) {
      GAADI.loose(f);
      f.keep = true;
      f.brain = procBrain;
      f.join = 1;
      Q.L.push(f);
      if (rng() < 0.5)
        say(
          'Passer-by',
          pick([
            'Whose wedding? Never mind, I am coming!',
            'Seth’s place? He has my uncle’s radio!',
            'Is there food after?',
            'Finally! I am bringing my mother-in-law.',
          ]),
          2.4,
        );
    }
  }
  function procEnd() {
    const Q = PROC.on;
    if (!Q) return;
    PROC.on = null;
    if (typeof playTune === 'function') playTune(null);
    for (const p of Q.L) if (!p.gone && p.st !== 'down') GAADI.standBy(p, 1.5 + rng() * 3);
  }
  const ARGUE = [
    {
      q: 'You borrowed one hundred. With interest that is four hundred. Simple!',
      a: [
        '“Simple is one kind of interest, Seth. This is the other kind.”',
        '“Can I pay it in small coins?”',
        '“My cousin is in the police.”',
      ],
    },
    {
      q: 'And where is your receipt? No receipt, no talk.',
      a: ['“In your own ledger. Page forty. Under your tea stain.”', '“The rain took it.”', '“A goat ate it. I have the goat.”'],
    },
    {
      q: 'If I forgive one, tomorrow all of them will come!',
      a: [
        '“They are not coming tomorrow. Turn round. Count them.”',
        '“Then forgive half of one.”',
        '“I will tell nobody. I will only print it.”',
      ],
    },
    {
      q: 'And what do I get for it? Hm? Air?',
      a: [
        '“A garland, a photograph, and the band stops playing.”',
        '“My blessings, in instalments.”',
        '“A free ride to the airport. One way.”',
      ],
    },
  ];
  function* argue() {
    let good = 0;
    const Q = ARGUE.map(q => q);
    for (let i = 0; i < 4; i++) {
      const q = Q[i],
        O = [0, 1, 2].sort(() => rng() - 0.5).filter(k => !(has('prof') && k === 2));
      let r = -1;
      openPanel({
        title: 'Chakravadh Seth',
        dev: 'चक्रवाढ सेठ',
        sub: 'He wants ' + (3 - good) + (3 - good === 1 ? ' good answer more' : ' good answers'),
        who: 'Seth',
        line: q.q,
        verb: 'Say it',
        back: 'Say nothing',
        noItem: 1,
        light: 0.8,
        cam: () => camAt(H.seth.x, H.seth.y + 0.62, H.seth.z, H.seth.yaw + 0.32, 2.1, 0.1, 0.3, 42),
        rows: O.map(k => ({
          n: q.a[k],
          s: '',
          pic: ['paper', 'chai', 'cards'][k],
          p: null,
          buy: () => {
            r = k;
            closePanel();
            return undefined;
          },
        })),
      });
      yield () => r >= 0 || !PANEL.on;
      if (r === 0) {
        good++;
        SND.jingle('blip');
        say(pick(['The tailor', 'The bandmaster', 'Everybody']), pick(['Shabaash!', 'He has you there, Seth!', 'Ha! Page forty!']), 1.8);
      } else {
        SND.jingle('fail');
        say('Seth', pick(['Ha! Next!', 'Is that all you have?', 'I have heard better from a parrot.']), 1.8);
      }
      yield secs(2);
      if (good >= 3) return true;
      if (good + 3 - i < 3) return false;
    }
    return good >= 3;
  }
  function* denB() {
    const s = DEN(),
      c = SW(s, 46, 3.4),
      k = sidewalkNear(c[0], c[1], 90);
    begin_();
    yield* arrive(k[0], k[1], 'The corner where they wait', { r: 5, slow: 3, foot: 1 });
    const L = [];
    for (let i = 0; i < 5; i++) {
      const p = extra(k[0] + Math.cos(i * 1.2) * 1.6, k[1] + Math.sin(i * 1.2) * 1.6, rng() * TAU, {
        role: ['uncle', 'saree', 'man', 'labour', 'suit'][i],
      });
      L.push(p);
    }
    const P = denPeople(false);
    H.seth = P.seth;
    H.men = [];
    yield* tellMe(
      'Bandmaster Babban',
      'He has my big horn, so we play with what is left. Slowly, bhau. This is a procession, not a bus.',
      4.2,
    );
    followers(L);
    const g = SW(s, 0, 1.2);
    sideMark(...g, { label: 'Chakravadh Finance', r: 2.4 });
    SIDE.obj = () => {
      const Q = PROC.on;
      return Q && Q.L.length && away(Q.L[0].x, Q.L[0].z) > 11
        ? 'Wait for them'
        : 'Lead them to the gate  ·  ' + (Q ? Q.L.length : 0) + ' people';
    };
    let lag = 0;
    yield dt => {
      const Q = PROC.on;
      if (!Q) return true;
      const d = away(Q.L[0].x, Q.L[0].z);
      lag = d > 40 ? lag + dt : 0;
      if (lag > 14) {
        sideEnd(false, 'The procession has gone home without you');
        return false;
      }
      return away(...g) < 2.6 && d < 9 && !PL.on;
    };
    sideClear();
    SIDE.obj = null;
    const n = PROC.on ? PROC.on.L.length : 5,
      at = SW(s, 0.4, -4.0);
    PROC.on.at = [at[0], at[1], s.yaw];
    if (typeof playTune === 'function') playTune(null);
    const f = SW(s, 0.55, -3.35);
    sideMark(...f, { label: 'The Seth', r: 1.2 });
    yield () => away(...f) < 1.5;
    sideClear();
    PL.yaw = Math.atan2(H.seth.x - PL.x, H.seth.z - PL.z);
    const ok = yield* argue();
    if (!ok) return { fail: 'He did not budge. But he has seen how many you are' };
    yield* tellMe('Seth', 'Take it! Take everything! Only tell the band to stop!', 3.2);
    for (const p of PROC.on.L) p.st = 'cheer';
    SND.jingle('win');
    if (typeof playTune === 'function') playTune('baraat', PL.x, PL.z, 80);
    yield secs(5);
    if (typeof MINDS !== 'undefined') MINDS.repAdd(s.x, s.z, 0.3);
    H.won.pledges = 1;
    return settleUp('den', 'b', [
      ['From the union’s kitty', 1100],
      [n + ' people came', n * 20],
    ]);
  }

  /* ---------- before every job: a clean slate ---------- */
  function begin_(who = ['Seth’s man', 'Seth']) {
    const c = H.from;
    Object.assign(H, {
      who,
      from: 0,
      cp: 0,
      late: c,
      sorry: false,
      talk: 0,
      friend: null,
      men: [],
      cars: [],
      sus: 0,
      loud: false,
      watch: null,
      used: false,
      mate: null,
      car: null,
      need: null,
      put: null,
      at: 1,
    });
    SIDE.junk.unshift(() => {
      H.men = [];
      H.cars = [];
      H.friend = null;
      H.watch = null;
      H.at = null;
      H.need = null;
      H.sus = 0;
      if (CUP.on) {
        const C = CUP.on;
        CUP.on = null;
        if (C.o.man && C.o.man.st === 'cups') C.o.man.st = C.was || 'idle';
        for (const q of CUP.m[C.o.kind]) q.visible = false;
        if (PANEL.on) closePanel();
      }
      if (GAADI.N.on) GAADI.nerveEnd(0, 'step');
      echoEnd();
      H.give = null;
      H.smash = false;
      H.beat = null;
    });
  }
  /* what it was worth, and who gets what of it. Paid by the engine, once */
  function settleUp(k, ap, L) {
    const gross = L.reduce((a, q) => a + q[1], 0),
      car = H.car,
      dents = car ? Math.max(0, Math.round((100 - car.hp) * 4)) : 0,
      again = H.won[k + ap] ? 0.55 : 1;
    const S = [...L];
    if (dents) S.push(['Dents in the club’s car', -dents]);
    if (again < 1) S.push(['They were poorer this time', -Math.round(gross * 0.45)]);
    let t = gross * again - dents;
    for (const c of H.crew) {
      const q = Math.round((t * CREW[c].cut) / 100);
      S.push([CREW[c].n + '  ·  ' + CREW[c].cut + '%', -q]);
    }
    const cut = H.crew.reduce((a, c) => a + CREW[c].cut, 0),
      net = Math.max(100, Math.round((t * (1 - cut / 100)) / 10) * 10);
    H.won[k + ap] = 1;
    H.won[k] = 1;
    H.prep[k + ap] = 0;
    H.n.big++;
    H.bill = { k, S, net };
    H.billT = 1.2;
    H.again = null;
    return { pay: net, note: '' };
  }
  function showBill() {
    const b = H.bill,
      J = BIG[b.k];
    H.bill = null;
    SND.jingle('money');
    openPanel({
      title: J.n,
      dev: J.dev,
      sub: 'Close of play',
      who: 'Professor Kulkarni',
      line: pick([
        'I have written it down in pencil. Pencil is wisdom.',
        'Well played. The other side is still looking for the ball.',
        'Nobody was hurt, except in their feelings.',
      ]),
      page:
        '<table class="khb">' +
        b.S.map(
          ([n, v]) =>
            `<tr${v < 0 ? ' class="m"' : ''}><td>${esc(n)}</td><td>${v < 0 ? '−' : v ? '+' : ''}${v ? rs(Math.abs(v)) : '·'}</td></tr>`,
        ).join('') +
        `<tr class="t"><td>${esc(tr_('For you'))}</td><td>${rs(b.net)}</td></tr></table>`,
      back: 'Good',
      noItem: 1,
      light: 0.6,
      cam: () => camAt(PL.x, PL.y + 1.2, PL.z, PL.yaw + 0.5, 3, 0.08, 0.32, 40),
    });
  }
  const tr_ = t => (typeof tr === 'function' ? tr(t) : t);

  /* ---------- the errands ---------- */
  /* a coat with braid on it from the tailor of the wedding bands, and back before it gets creased */
  function* prepCoat() {
    begin_();
    const t = sidewalkNear(620, -1540, 160),
      p = extra(t[0], t[1], t[2], { role: 'uncle', shirt: '#7a8a9a' });
    yield* arrive(t[0], t[1], 'The tailor of the wedding bands', { r: 2.2, foot: 1 });
    p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
    p.st = 'talk';
    yield* tellMe(
      'Tailor',
      'An official coat? I only have bandmaster coats. Look: gold braid, six buttons. In this you can arrest people.',
      4.6,
    );
    say('Arjun', 'Perfect. Nobody argues with buttons.', 2.6);
    H.coat = 1;
    yield* arrive(...SW(CLUB(), 1.4, 3.2), 'Fanas Cricket Club', { r: 5, slow: 3 });
    H.prep.dena = 1;
    return { pay: 40, say: 'The coat hangs behind the scoreboard' };
  }
  /* three people who owe him, and whom he owes more */
  const OWE = [
    ['Kasim the tailor', 'uncle', 'He has all three of my machines. I sew by hand now. My own trousers fall down.', 480, -1420],
    ['Mrs. Pawar', 'saree', 'My husband’s bicycle, the cooker, the radio. He even wrote down the parrot.', -60, -2150],
    [
      'Bandmaster Babban',
      'man',
      'He took the big horn. Do you know what a wedding sounds like without the big horn? Like an argument.',
      700,
      -2160,
    ],
  ];
  function* prepAsk() {
    begin_();
    let n = 0;
    for (const [nm, role, line, x, z] of OWE) {
      const q = sidewalkNear(x, z, 160),
        p = extra(q[0], q[1], q[2], { role });
      yield* arrive(q[0], q[1], nm, { r: 2.2, foot: 1 });
      p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
      p.st = 'talk';
      yield* tellMe(nm, line, 4.4);
      say('Arjun', ['Tomorrow. Bring everybody you know.', 'Then come. And bring the parrot.', 'Then play without it. Louder.'][n], 2.6);
      p.st = 'wave';
      yield secs(2.2);
      n++;
    }
    H.prep.denb = 1;
    return { pay: 40, say: 'Three of them will come. And whoever they meet on the way' };
  }

  /* ============================================================
   JOB TWO. HOUSE FULL: false tickets for a film nobody has ever seen. The block they are printed from is the whole business
   ============================================================ */
  const TOUT = gang('Ticket touts', 'तिकीटवाले', '#8a2a5a'),
    WORKS = () => SETS.L.find(s => s.n === 'press'),
    PRESS = { m: null, a: 0, bpm: 0, hp: 6, shake: 0 };
  /* the moving half of the press: a wheel, and a jaw that opens towards you */
  function pressStep(dt) {
    const m = PRESS.m,
      s = WORKS();
    if (!m || !s) return;
    const on = !!s.on;
    for (const q of m) q.visible = on;
    if (!on) return;
    PRESS.a = (PRESS.a + ((dt * PRESS.bpm) / 60) * TAU) % TAU;
    PRESS.shake = Math.max(0, PRESS.shake - dt * 3);
    const j = PRESS.shake * 0.02 * Math.sin(GAME.t * 60),
      put = (q, x, y, z, rx) => {
        const w = SW(s, x + j, z);
        q.position.set(w[0], s.y + y, w[1]);
        q.rotation.set(rx, s.yaw, 0, 'YXZ');
        q.updateMatrixWorld();
      };
    put(m[0], 2.07, 0.632, -3.53, PRESS.a);
    put(m[1], 1.45, 0.632, -3.53, PRESS.hp > 0 ? 0.85 * (0.5 - 0.5 * Math.cos(PRESS.a)) : 1.25);
    if (PRESS.bpm && PRESS.la > PRESS.a) {
      const d = away(m[0].position.x, m[0].position.z);
      if (d < 26) {
        SND.clank(0.16 * (1 - d / 26));
        SND.thud(0.3 * (1 - d / 26));
      }
    }
    PRESS.la = PRESS.a;
  }
  const pressAt = () => {
    const s = WORKS();
    return s ? SW(s, 1.45, -2.62) : [9e9, 9e9];
  };
  /* paper in the air: a day's work of tickets, coming down for a long time */
  const PAPER = { m: null, L: [], t: 0 };
  function paper(x, y, z, n = 110) {
    const R = RNG((GAME.t * 60) | 0);
    PAPER.t = 11;
    PAPER.L = Array.from({ length: n }, () => ({
      x: x + R.r(-0.3, 0.3),
      y: y + R.r(0, 0.4),
      z: z + R.r(-0.3, 0.3),
      vx: R.r(-1.6, 1.6),
      vy: R.r(2.2, 5.6),
      vz: R.r(-1.6, 1.6),
      a: R() * TAU,
      b: R() * TAU,
      w: R.r(-5, 5),
      c: R.i(0, 2),
    }));
  }
  const PC = [
    [0.95, 0.46, 0.52],
    [0.95, 0.78, 0.3],
    [0.42, 0.62, 0.85],
  ];
  function drawPaper(dt) {
    const m = PAPER.m;
    if (!m) return;
    if (PAPER.t <= 0) {
      if (m.visible) m.visible = false;
      return;
    }
    PAPER.t -= dt;
    let n = 0;
    for (const p of PAPER.L) {
      const f = p.y > 0.22;
      if (f) {
        p.vy = Math.max(-1.15, p.vy - 7.5 * dt);
        p.vx *= Math.exp(-1.1 * dt);
        p.vz *= Math.exp(-1.1 * dt);
        p.a += p.w * dt;
        p.b += p.w * 0.7 * dt;
        p.x += (p.vx + 0.5 * Math.sin(p.a)) * dt;
        p.z += (p.vz + 0.5 * Math.cos(p.b)) * dt;
        p.y += p.vy * dt;
      }
      _v1.set(p.x, Math.max(p.y, 0.215), p.z);
      _e1.set(f ? p.a : 0, p.b, f ? p.b * 0.6 : 0, 'YXZ');
      _q1.setFromEuler(_e1);
      _wm.compose(_v1, _q1, _sc.set(1, 1, 1));
      m.setMatrixAt(n, _wm);
      const c = PC[p.c];
      m.instanceColor.setXYZ(n++, c[0], c[1], c[2]);
    }
    m.count = n;
    m.visible = true;
    m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  }
  function hitPress() {
    if (PRESS.hp <= 0) return;
    PRESS.hp--;
    PRESS.shake = 1;
    const s = WORKS(),
      [x, z] = SW(s, 1.45, -3.55);
    burst('spark', x, s.y + 1.0, z, 10);
    SND.clank(0.9);
    SND.thud(0.8);
    shake(0.25);
    paper(x, s.y + 1.1, z, PRESS.hp ? 34 : 110);
    if (!PRESS.hp) {
      PRESS.bpm = 0;
      SND.crash(0.5);
      say('Arjun', 'House empty.', 2);
    }
  }
  /* a line of people in front of a picture house, with one gap in it */
  function queueUp(at, n = 9) {
    const Q = [],
      t = at[2] + PI / 2,
      c = Math.sin(t),
      d = Math.cos(t);
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 0.72,
        x = at[0] + c * u,
        z = at[1] + d * u;
      if (i === n >> 1) {
        H.gap = [x, z, t];
        continue;
      }
      if (blockAt(x, z) < 0 || distSolid(x, z, 0.25)) continue;
      const p = extra(x, z, t, { role: ['man', 'saree', 'student', 'uncle', 'suit', 'office'][i % 6] });
      p.st = i % 3 ? 'idle' : 'talk';
      Q.push(p);
    }
    return Q;
  }
  /* he looks for a man with a box. In the line everybody carries something */
  function seekBrain(p, dt) {
    if (p.st === 'down') {
      pedAI(p, dt);
      return;
    }
    if (p.stun > 0 || !H.hide) {
      p.brain = foeBrain;
      p.mad = true;
      return;
    }
    p.sk = (p.sk || rng() * 6) + dt;
    const g = H.gap,
      a = p.sk * 0.35 + p.id,
      x = g[0] + Math.sin(a) * 4.2,
      z = g[1] + Math.cos(a) * 4.2;
    if (GAADI.step_(p, x, z, 1.5, dt, 0.4) < 0.6) {
      p.st = 'idle';
      p.yaw += Math.sin(p.sk * 2) * dt * 2;
    }
  }
  function* hideInLine(L) {
    const g = H.gap;
    let t = 0;
    H.hide = false;
    sideMark(g[0], g[1], { label: 'The gap in the line', r: 0.9 });
    SIDE.obj = () => (t > 0 ? 'Look like a man who wants a ticket  ·  ' + Math.ceil(7 - t) : 'Hide in the line at the picture house');
    yield dt => {
      const inn = away(g[0], g[1]) < 0.85 && PL.sp < 0.5 && !PL.on,
        all = L.every(p => p.st === 'down' || p.gone);
      if (all) return true;
      if (inn) {
        if (!H.hide && L.every(p => p.st === 'down' || p.gone || far(p, PL) > 3.2)) {
          H.hide = true;
          PL.yaw = g[2];
          for (const p of L) if (p.st !== 'down') p.brain = seekBrain;
          say('Arjun', 'Excuse me. Is this the line for the donkeys?', 2.4);
        }
        if (H.hide) t += dt;
      } else if (H.hide) {
        H.hide = false;
        t = 0;
      }
      return t > 7;
    };
    sideClear();
    SIDE.obj = null;
    H.hide = false;
    for (const p of L) offBeat(p);
  }
  function* pressRoad() {
    const s = WORKS();
    begin_(['Tout', 'Tout']);
    yield* arrive(...SW(s, 0.5, 3), 'House Full Printing Works', { r: 7, slow: 3 });
    clubCar(s, -24);
    PRESS.hp = 6;
    PRESS.bpm = 40;
    SIDE.junk.push(() => {
      PRESS.bpm = 0;
      H.smash = false;
      H.beat = null;
      H.hide = false;
    });
    H.mate = {};
    if (has('phugga')) crewAt('phugga', ...SW(s, -6.2, 1.5), s.yaw + 1);
    if (has('prof')) crewAt('prof', ...SW(s, 4.4, 1.6), s.yaw - 1.6);
    if (has('dagdu')) crewAt('dagdu', ...SW(s, 6.1, 1.4), s.yaw);
    if (has('shitti')) crewAt('shitti', ...SW(s, -7.4, 1.4), s.yaw + 0.4);
    return s;
  }
  function* pressA() {
    const s = yield* pressRoad();
    if (H.late) {
      H.men = [];
      return yield* pressAway();
    }
    const M = [
      [-0.6, -0.6, 0.2],
      [2.0, -0.9, -0.2],
      [0.4, -2.6, 0],
      [3.4, -2.2, -0.5],
    ].map(([x, z, a]) => guard(TOUT, s, x, z, a, { hp: 40, arm: 0.25 }));
    const c = SW(s, -3.1, 1.15);
    sideMark(...c, { label: 'The counter', r: 1.2 });
    yield () => away(...c) < 1.6 && !PL.on;
    sideClear();
    yield* tellMe('Arjun', 'Two for “Toofan at Ten Past Nine”. The balcony, please.', 2.8);
    yield* tellMe('Tout', 'Balcony four hundred. Behind the pillar one fifty. Complaining is free, over there, by the drain.', 3.8);
    alarm(M[0], 'He is not here for the film! Boys!');
    if (has('phugga') && !H.used) {
      H.used = true;
      const m = H.mate.phugga;
      balloons(m.x, m.y + 2, m.z);
      for (const p of M.slice(0, 2)) {
        p.stun = 3.5;
      }
      say('Rukhsana', 'Surprise!', 1.6);
    }
    let late = false;
    SIDE.obj = () => 'Clear the yard  ·  ' + H.men.filter(p => p.st !== 'down' && !p.gone).length;
    yield () => {
      const L = H.men.filter(p => p.st !== 'down' && !p.gone);
      if (!late && L.length < 2) {
        late = true;
        for (let i = 0; i < (has('shitti') ? 1 : 2); i++) {
          const h = GAADI.hidden(s.x, s.z, 9, 24);
          if (h) {
            const p = makeFoe(TOUT, h[0], h[1], { mad: true, hp: 42, arm: 0.3 });
            H.men.push(p);
            SIDE.junk.push(() => offBeat(p));
          }
        }
        return false;
      }
      return late && !L.length;
    };
    SIDE.obj = null;
    const w = pressAt();
    H.smash = true;
    sideMark(...w, { label: 'The press', r: 1.1 });
    SIDE.obj = () => 'Break the press  {hit}  ·  ' + (6 - PRESS.hp) + ' of 6';
    yield () => PRESS.hp <= 0;
    H.smash = false;
    SIDE.obj = null;
    sideClear();
    yield* tellMe('Arjun', 'And this goes with me. No block, no tickets.', 2.4);
    const k = SW(s, 0.2, -2.6);
    newItem('block', k[0], groundAt(k[0], k[1], 0.6), k[1], s.yaw, LOOT);
    lose('block');
    const f = SW(s, 60, 3),
      at = sidewalkNear(f[0], f[1], 90);
    queueUp(at);
    SIDE.obj = () => 'Pick up the printing block';
    yield () => PL.item === 'block';
    SIDE.obj = null;
    const L = [];
    for (let i = 0; i < 3; i++) {
      const h = GAADI.hidden(PL.x, PL.z, 11, 24);
      if (!h) continue;
      const p = makeFoe(TOUT, h[0], h[1], { mad: true, hp: 44, arm: 0.3 });
      L.push(p);
      H.men.push(p);
      SIDE.junk.push(() => offBeat(p));
    }
    if (L.length) {
      say('Tout', 'There! He has the block!', 2.2);
      yield* hideInLine(L);
      yield* tellMe('Woman in the line', 'They have gone, bhau. You can breathe. And you were not before me.', 3.2);
    }
    yield* load('block', 'the block');
    return yield* pressAway();
  }
  function* pressAway() {
    H.cp = 1;
    yield* mountUp(H.car, 'The club’s car');
    yield* arrive(...SW(CLUB(), 1.4, 3.2), 'Fanas Cricket Club', { r: 6, slow: 3 });
    return settleUp('press', 'a', [
      ['Taken back at the counter', 1700],
      ['One press, in small pieces', 500],
    ]);
  }
  /* the other way: the press runs on, only the letters change */
  function hitBeat() {
    const B = H.beat;
    if (!B || B.cd > 0) return;
    B.cd = 0.55;
    const off = Math.abs(wrapA(PRESS.a - PI));
    PL.pickT = 0.42;
    if (off < 0.8) {
      B.n++;
      SND.jingle('blip');
      if (B.n < 5) UI.toast(['A D goes in', 'Then an O', 'N and K', 'E'][B.n - 1] || '');
    } else {
      B.bad++;
      SND.clank(0.7);
      shake(0.2);
      H.sus = Math.min(1, H.sus + 0.36);
      say('Tout', pick(['Oye! What was that noise?', 'Careful with my press!', 'Did the press just say “ow”?']), 2);
      if (H.sus >= 1) alarm(H.men[0], 'He is changing the letters!');
    }
  }
  function* pressB() {
    const s = yield* pressRoad();
    const M = [guard(TOUT, s, 2.2, 0.75, 0.1, { sw: 0.5 }), guard(TOUT, s, -0.4, -2.9, 0.8), guard(TOUT, s, 3.5, -4.4, -0.8)];
    PL.pickT = 0;
    const c = H.car,
      cm = sideMark(c.x, c.z, { label: 'The false block is in the car', r: 2 });
    H.give = 'block';
    yield () => {
      cm.x = c.x;
      cm.z = c.z;
      return PL.item === 'block';
    };
    H.give = null;
    sideClear();
    lose('block');
    const g = SW(s, 0.7, 1.5);
    sideMark(...g, { label: 'The gate', r: 1.3 });
    yield () => away(...g) < 1.6 && !PL.on;
    sideClear();
    const ok = yield* bluff({
      title: 'Delivery',
      who: 'Tout',
      need: 1.9,
      hard: 0.95,
      x: g[0],
      z: g[1],
      skip: M[0],
      lines: [
        'New letters for the press. The old ones are tired.',
        'Sign here. In pencil. Pencil is fine.',
        'Heavy? No, no. This is my normal face.',
      ],
      no: ['We ordered nothing. We never order. We take.', 'Letters? At this hour?'],
    });
    if (!ok) alarm(M[0], 'That is Arjun, the mechanic!');
    else yield* tellMe('Tout', 'By the press. And don’t touch the wheel. It has eaten better men.', 2.8);
    if (!H.loud) {
      const w = pressAt();
      sideMark(...w, { label: 'The press', r: 1.1 });
      yield () => H.loud || away(...w) < 1.5;
      if (!H.loud) {
        if (PL.item === 'block') {
          PL.item = null;
          ITEMS.hold = null;
          PL.weapon = 'fist';
          UI.weapon();
        }
        UI.hint('Change a letter each time the jaw stands open  {act}');
        H.beat = { n: 0, bad: 0, cd: 0 };
        PRESS.bpm = 36;
        SIDE.obj = () => 'Five letters, one at a time  ·  ' + H.beat.n + ' of 5';
        yield dt => {
          const B = H.beat;
          B.cd -= dt;
          if (B.n >= 5 || H.loud) return true;
          if (away(...w) > 9) {
            alarm(H.men[0], 'Where is he going?');
          }
          return false;
        };
        SIDE.obj = null;
      }
      sideClear();
      H.beat = null;
    }
    if (H.loud) {
      yield* brawl(H.men, 'Not so clever after all. Clear the yard');
      H.smash = true;
      SIDE.obj = () => 'Then break it  {hit}  ·  ' + (6 - PRESS.hp) + ' of 6';
      yield () => PRESS.hp <= 0;
      H.smash = false;
      SIDE.obj = null;
      yield* arrive(...SW(CLUB(), 1.4, 3.2), 'Fanas Cricket Club', { r: 6, slow: 3 });
      return settleUp('press', 'b', [['What was in the till', 900]]);
    }
    yield* tellMe('Arjun', 'Finished! Prints like new. Better than new.', 2.6);
    const o = SW(s, 0.7, 3.4);
    sideMark(...o, { label: 'Walk away. Slowly', r: 2 });
    yield () => away(...o) < 2.4;
    sideClear();
    let faded = false;
    fadeTo(
      () => {
        const q = SW(s, -1.0, 3.6);
        PL.vx = PL.vz = 0;
        if (PL.on) exitVehicle(true);
        placePlayer(q[0], q[1], s.yaw + PI);
        SIDE.x = PL.x;
        SIDE.z = PL.z;
        faded = true;
      },
      'दुसऱ्या दिवशी',
      'The next evening, a quarter to nine',
    );
    yield () => faded && !GAME.fade;
    const P = [];
    for (let i = 0; i < 8; i++) {
      const h = SW(s, -5 + i * 1.3, 4.5 + (i % 3) * 1.1);
      if (distSolid(h[0], h[1], 0.3)) continue;
      const p = extra(h[0], h[1], s.yaw + PI, { role: ['uncle', 'saree', 'man', 'suit', 'student', 'office', 'man', 'uncle'][i] });
      p.hold = false;
      p.brain = (p, dt) => {
        if (p.st === 'down') {
          pedAI(p, dt);
          return;
        }
        const [x, z] = SW(s, -1.6 + i * 0.55, 0.9 - (i % 2) * 0.7);
        if (GAADI.step_(p, x, z, 2.6, dt, 0.3) < 0.6) {
          p.st = 'talk';
          p.pz = i % 2 ? 'fist' : null;
        }
      };
      P.push(p);
    }
    yield* tellMe('Customer', '“Admit one DONKEY”? Who is the donkey? WHO IS THE DONKEY?', 3.4);
    say('Another', 'I paid four hundred for this! Four hundred!', 2.4);
    for (const p of H.men) offBeat(p, true);
    const q = SW(s, 1.45, -3.5);
    paper(q[0], s.y + 1.2, q[1]);
    SND.jingle('win');
    yield secs(3.2);
    yield* tellMe('Tout', 'Take your money! Take everybody’s money! It was a printing mistake!', 3.2);
    for (const p of P) {
      p.pz = null;
      p.st = 'cheer';
    }
    if (typeof MINDS !== 'undefined') MINDS.repAdd(s.x, s.z, 0.25);
    return settleUp('press', 'b', [
      ['Money back, and a finder’s share', 1500],
      ['Nobody was hit', 250],
    ]);
  }
  const lose = k =>
    SIDE.junk.push(() => {
      const i = ITEMS.list.findIndex(q => q.k === k && q.cell === 'khel');
      if (i >= 0) ITEMS.list.splice(i, 1);
      if (PL.item === k) {
        PL.item = null;
        ITEMS.hold = null;
        PL.weapon = 'fist';
        UI.weapon();
      }
    });
  /* milk for a wrestler: five litres, open can, Mumbai roads */
  function* prepMilk() {
    begin_();
    const q = sidewalkNear(-820, -2250, 160),
      p = extra(q[0], q[1], q[2], { role: 'man', shirt: '#eae6d8' });
    yield* arrive(q[0], q[1], 'The dairy', { r: 3, foot: 1 });
    p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
    p.st = 'talk';
    yield* tellMe('Dairyman', 'For Dagdu? Five litres, no lid. He says lids are for people who are afraid.', 3.8);
    let m = 100,
      lv = null;
    SIDE.obj = () => 'Milk for Dagdu  ·  ' + Math.round(m) + '% still in the can';
    const e = SW(CLUB(), 1.4, 3.2);
    sideMark(...e, { label: 'Fanas Cricket Club', r: 4 });
    yield dt => {
      const v = PL.on;
      if (v) {
        if (lv && lv[0] === v) {
          const ax = (v.vx - lv[1]) / dt,
            az = (v.vz - lv[2]) / dt,
            a = hyp(ax, az);
          if (a > 5.5) m = Math.max(0, m - (a - 5.5) * dt * 1.6);
        }
        lv = [v, v.vx, v.vz];
      } else {
        lv = null;
        if (PL.sp > 4) m = Math.max(0, m - dt * 4);
      }
      if (m <= 0) {
        sideEnd(false, 'The can is empty. The road is very white');
        return false;
      }
      return away(...e) < 6.5 && (!v || Math.abs(v.v) < 3);
    };
    sideClear();
    SIDE.obj = null;
    H.prep.pressa = 1;
    say(
      'Dagdu',
      m > 70
        ? 'Full! Now I can hear the ocean in my arms.'
        : m > 35
          ? 'Half. Then I will hit them half as hard.'
          : 'This is a taste. I asked for milk.',
      3,
    );
    return { pay: 30 + Math.round(m / 5) * 5, say: 'Dagdu is ready' };
  }
  /* letters are cut the wrong way round. Which plate will print the right words? */
  function* prepStamp() {
    begin_();
    const q = sidewalkNear(300, -1500, 160),
      p = extra(q[0], q[1], q[2], { role: 'ajoba', shirt: '#cfc7b2' });
    yield* arrive(q[0], q[1], 'The stamp maker', { r: 2.4, foot: 1 });
    p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
    p.st = 'talk';
    yield* tellMe('Stamp maker', 'I cut three. Only one prints ADMIT ONE DONKEY. My glasses are at my sister’s.', 3.8);
    let n = 0;
    for (;;) {
      let r = -1;
      const O = [
        ['YEKNOD  ENO  TIMDA', 1],
        ['DONKEY  ONE  ADMIT', 0],
        ['YEKNOM  ENO  TIMDA', 0],
      ].sort(() => rng() - 0.5);
      openPanel({
        title: 'Three plates',
        dev: 'तीन ठसे',
        sub: 'Letters are cut the wrong way round',
        who: 'Stamp maker',
        line: n ? 'No, that is the one for the zoo.' : 'Which one, bhau?',
        verb: 'This one',
        back: 'Think',
        noItem: 1,
        light: 0.8,
        cam: () => GAADI.camTwo(p),
        rows: O.map(([t, k]) => ({
          n: t,
          s: '',
          pic: 'paper',
          p: null,
          buy: () => {
            r = k;
            closePanel();
            return undefined;
          },
        })),
      });
      yield () => r >= 0 || !PANEL.on;
      if (r === 1) break;
      n++;
      SND.jingle('fail');
      yield secs(0.6);
    }
    yield* tellMe('Stamp maker', 'Ah, you read like a printer. Take it, take it. Ten rupees. No, for a donkey it is free.', 3.4);
    yield* arrive(...SW(CLUB(), 1.4, 3.2), 'Fanas Cricket Club', { r: 5, slow: 3 });
    H.prep.pressb = 1;
    return { pay: 40, say: 'The false block is in the club’s car' };
  }

  /* ============================================================
   JOB THREE. HIGH TIDE: four hundred telephones, all stolen from pockets in local trains, leave the city in crates by the plank jetty
   ============================================================ */
  const SMUG = Object.assign(gang('Smugglers', 'तस्कर', '#2a5a6a'), {
      say: [
        'Those are our telephones! We stole them fairly!',
        'I am the real Bala!',
        'I do not even have mumps!',
        'Give back the crates! One of them is ringing!',
      ],
    }),
    PJ = () => ({ x: LINKJ.x, z: LINKJ.z, yaw: LINKJ.yaw, c: Math.cos(LINKJ.yaw), s: Math.sin(LINKJ.yaw) }),
    LAUNCH = { v: null, P: null, free: false, bye: 0 };
  /* ---------- whistles over the water: four notes, four directions. Hear them, give them back ---------- */
  const ECHO = { on: null },
    NOTE = [659, 880, 740, 523],
    ARR = ['←', '↑', '→', '↓'];
  const tone = i => {
    if (typeof voiceAt === 'function' && typeof TUNES !== 'undefined' && TUNES.C)
      voiceAt(TUNES.C.currentTime + 0.01, NOTE[i], 0.24, 0.22, 0, 'reed');
    else SND.ui(i & 1);
    const e = H.el.echo;
    if (e) {
      const b = e.b[i];
      b.classList.remove('hit');
      void b.offsetWidth;
      b.classList.add('hit');
    }
  };
  function echoStart(n, who) {
    ECHO.on = { seq: Array.from({ length: n }, () => Math.floor(rng() * 4)), i: 0, t: 0.7, ph: 'play', held: false, res: 0, who, idle: 0 };
    H.el.echo.classList.add('on');
    document.body.classList.add('nv');
    H.el.echo.s.textContent = tr_('Listen');
  }
  function echoEnd() {
    if (!ECHO.on) return;
    ECHO.on = null;
    H.el.echo.classList.remove('on');
    document.body.classList.remove('nv');
  }
  function echoStep(dt) {
    const E = ECHO.on;
    if (!E) return;
    E.t -= dt;
    if (E.ph === 'play') {
      if (E.t < 0) {
        if (E.i < E.seq.length) {
          tone(E.seq[E.i++]);
          E.t = 0.46;
        } else {
          E.ph = 'back';
          E.i = 0;
          E.idle = 0;
          H.el.echo.s.textContent = tr_('Now you');
        }
      }
    } else if (E.ph === 'back') {
      E.idle += dt;
      if (E.idle > 9) echoNote(-1);
    } else if (E.t < 0) {
      E.res = E.ph === 'good' ? 1 : 2;
    }
  }
  function echoNote(d) {
    const E = ECHO.on;
    if (!E || E.ph !== 'back') return;
    E.idle = 0;
    if (d >= 0) tone(d);
    if (d === E.seq[E.i]) {
      if (++E.i >= E.seq.length) {
        E.ph = 'good';
        E.t = 0.7;
        H.el.echo.s.textContent = tr_('That is it');
      }
    } else {
      E.ph = 'bad';
      E.t = 0.9;
      SND.jingle('fail');
      H.el.echo.s.textContent = tr_('Wrong tune');
    }
  }
  function* whistle(R, o) {
    let miss = 0;
    for (let k = 0; k < R.length;) {
      echoStart(R[k], o.who);
      yield () => ECHO.on === null || ECHO.on.res > 0;
      const r = ECHO.on ? ECHO.on.res : 2;
      echoEnd();
      if (r === 1) {
        k++;
        if (k < R.length) say(o.who, pick(o.yes || ['Good. Longer.', 'Again.']), 1.4);
      } else {
        miss++;
        say(o.who, pick(o.no || ['That was a pigeon. Again.', 'You whistle like a kettle.']), 2);
        if (miss >= (o.tries || 3)) return false;
      }
      yield secs(1.2);
    }
    return true;
  }
  /* the launch: one of the fast boats, in the colour of dirty water, with somebody at the helm who knows the way */
  function launchAt(x, z, yaw) {
    const v = newCraft('speed', x, seaY(x, z), z, yaw, { route: 1, noEnter: true, khel: 1, lights: 0 }),
      look = c => {
        const o = ROLE.man(RNG(rng() * 1e9));
        o.shirt = srgb(c);
        o.ty0 = o.ty;
        o.prop = o.hold = o.bag = o.umb = null;
        o.phone = 0;
        return o;
      };
    v.helm = look('#2a5a6a');
    v.hand = look('#6a5a3a');
    VEHS.push(v);
    Object.assign(LAUNCH, { v, P: null, free: false, there: false, stop: false, yaw: undefined, top: 9 });
    SIDE.junk.push(() => {
      /* she sails off by herself if anybody is looking */ if (v === PL.on) {
        v.route = 0;
        v.khel = 0;
        if (LAUNCH.v === v) LAUNCH.v = null;
      } else if (away(v.x, v.z) > 300 || !v.helm) {
        v.gone = 1;
        if (LAUNCH.v === v) LAUNCH.v = null;
      } else {
        LAUNCH.free = true;
        LAUNCH.P = null;
        LAUNCH.top = 14;
        LAUNCH.bye = 40;
      }
    });
    return v;
  }
  const HAND = { root: [0.4, 0.05, -0.75], yaw: 0.35, lean: 0 },
    _lu = { t: 0, s: 0 },
    wet = (x0, z0, x1, z1) => {
      const n = Math.ceil(hyp(x1 - x0, z1 - z0) / 6),
        a = Math.atan2(x1 - x0, z1 - z0),
        c = Math.cos(a) * 2.6,
        s = Math.sin(a) * 2.6;
      for (let i = 1; i <= n; i++) {
        const x = lerp(x0, x1, i / n),
          z = lerp(z0, z1, i / n);
        if (seaBed(x, z) > -2.4 || hullBlock(x + c, z - s) || hullBlock(x - c, z + s)) return false;
      }
      return true;
    };
  /* where to next, out there: straight on with a swing in it, but never onto sand or stones */
  const roam = v => {
    const b = v.yaw + 0.75 * Math.sin(GAME.t * 0.31 + v.id);
    for (const k of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) {
      const a = b + k,
        x = v.x + Math.sin(a) * 105,
        z = v.z + Math.cos(a) * 105;
      if (hyp(x - JETTY.x, z - JETTY.z) < 1100 && wet(v.x, v.z, x, z)) return [x, z];
    }
    return [v.x + Math.sin(v.yaw) * 30, v.z + Math.cos(v.yaw) * 30];
  };
  const go_ = (P, top, stop, yaw) => Object.assign(LAUNCH, { P, top, stop, yaw, there: false, t: 0 });
  function launchStep(dt) {
    const v = LAUNCH.v,
      P = LAUNCH.P;
    if (!v || v === PL.on || v.gone) return;
    _lu.t = _lu.s = 0;
    if (LAUNCH.free && (!P || !P.length)) LAUNCH.P = [roam(v)];
    if (P && P.length) {
      const [x, z] = P[0],
        last = P.length === 1 && LAUNCH.stop,
        dx = x - v.x,
        dz = z - v.z,
        d = hyp(dx, dz),
        f = v.ux * Math.sin(v.yaw) + v.uz * Math.cos(v.yaw),
        want = Math.min(LAUNCH.top, last ? 0.9 + d * 0.22 : P.length === 2 && LAUNCH.stop ? 3.2 + d * 0.12 : 99);
      LAUNCH.t += dt;
      _lu.s = clamp(wrapA(Math.atan2(dx, dz) - v.yaw) * 1.6, -1, 1);
      _lu.t = f < want ? clamp((want - f) * 0.5, 0.12, 1) : -clamp((f - want) * 0.3, 0, 1);
      if (d < (last ? 2.4 : 13)) {
        P.shift();
        if (!P.length) LAUNCH.there = true;
      }
    } else {
      const k = Math.exp(-2.4 * dt);
      v.ux *= k;
      v.uz *= k;
      if (LAUNCH.yaw !== undefined && LAUNCH.there) v.yaw = dampA(v.yaw, LAUNCH.yaw, 0.9, dt);
    }
    const n = Math.max(1, Math.ceil(dt / 0.017));
    for (let i = 0; i < n; i++) boatStep(v, _lu, dt / n);
    v.vx = v.vz = 0; /* everything in the list of vehicles drifts by vx, vz: she has moved already */
  }
  /* men who step from a boat onto planks and back: a hop, not a miracle */
  function hopTo(p, x, z, y, s, then) {
    p.hop = { x0: p.x, y0: p.y, z0: p.z, x, y, z, t: 0, s, then };
    p.hold = false;
    p.brain = hopBrain;
  }
  function hopBrain(p, dt) {
    const h = p.hop;
    h.t += dt;
    const u = Math.min(1, h.t / h.s),
      e = u * u * (3 - 2 * u);
    p.x = lerp(h.x0, h.x, e);
    p.z = lerp(h.z0, h.z, e);
    p.y = lerp(h.y0, h.y, e) + Math.sin(u * PI) * 0.5;
    p.yaw = dampA(p.yaw, Math.atan2(h.x - h.x0, h.z - h.z0), 9, dt);
    p.sp = 0;
    p.st = u < 1 ? 'jump' : 'idle';
    if (u >= 1) {
      p.brain = null;
      p.hold = true;
      if (h.then) h.then(p);
    }
  }
  /* and two who jump the other way. They swim to the next beach, not very happily */
  const _kq = new THREE.Quaternion(),
    _kv = new V3();
  function swimBrain(p, dt) {
    const q = p.sw,
      w = seaY(p.x, p.z);
    q.t += dt;
    const sp = q.t < 1.4 ? 0 : 1.15;
    q.sp = damp(q.sp, sp, 1.6, dt);
    q.ph += dt * (sp ? 0.52 : 0.4);
    q.cyc = Math.floor(q.ph);
    p.st = q.sp > 0.5 ? 'breast' : 'float';
    q.st = p.st;
    q.tilt = damp(q.tilt, p.st === 'breast' ? 1.12 : 0.2, 3, dt);
    p.yaw = dampA(p.yaw, q.a, 1.4, dt);
    q.x += Math.sin(p.yaw) * q.sp * dt;
    q.z += Math.cos(p.yaw) * q.sp * dt;
    q.y = damp(q.y, w - 0.1, 4, dt);
    if (!p.rootQ) p.rootQ = new THREE.Quaternion();
    p.rootQ.setFromAxisAngle(_kv.set(0, 1, 0), p.yaw).multiply(_kq.setFromAxisAngle(_kv.set(1, 0, 0), q.tilt));
    _kv.set(0, 1.3 * (p.o.size || 1), 0).applyQuaternion(p.rootQ);
    p.x = q.x - _kv.x;
    p.y = q.y - _kv.y;
    p.z = q.z - _kv.z;
    p.sp = 0;
    p.gy = -60;
    if (q.t > 45 || away(p.x, p.z) > 150) p.gone = true;
  }
  function overboard(v, look, side) {
    const x = v.x + Math.cos(v.yaw) * side * 2.3,
      z = v.z - Math.sin(v.yaw) * side * 2.3,
      p = extra(x, z, v.yaw + (side * PI) / 2, {});
    if (look) p.o = look;
    p.o.prop = p.o.hold = null;
    p.sw = { x, z, y: SEA_Y - 0.7, ph: rng(), cyc: 0, roll: 0, sp: 0, t: 0, tilt: 0.3, a: v.yaw + side * (1.4 + rng() * 0.5), st: 'float' };
    p.hold = false;
    p.brain = swimBrain;
    swimBrain(p, 0.01);
    burst('splash', x, SEA_Y, z, 18);
    return p;
  }
  /* as near to the jetty as a car can come: a free place on the promenade from which a straight way leads to the road */
  function carBy(W, r) {
    const q = roadSpot(...W(0, -10), r, 5);
    for (const [x, z] of [
      [4, -11],
      [-4, -11],
      [7, -14],
      [-7, -14],
      [10, -18],
      [-10, -18],
      [0, -20],
      [14, -14],
      [-14, -14],
    ]) {
      const p = W(x, z),
        d = hyp(q.x - p[0], q.z - p[1]),
        n = Math.ceil(d / 1.8);
      if (!LAND(p[0], p[1]) || Math.abs(groundAt(p[0], p[1], 1) - CURB) > 0.12 || distSolid(p[0], p[1], 2.7)) continue;
      let ok = true;
      for (let i = 1; i < n && ok; i++) {
        const X = lerp(p[0], q.x, i / n),
          Z = lerp(p[1], q.z, i / n);
        if (distSolid(X, Z, 1.35) || !LAND(X, Z)) ok = false;
      }
      if (ok) return { x: p[0], z: p[1], yaw: Math.atan2(q.x - p[0], q.z - p[1]) };
    }
    return q;
  }
  function* launchA() {
    const J = PJ(),
      W = (x, z) => [J.x + x * J.c + z * J.s, J.z - x * J.s + z * J.c];
    begin_(['Smuggler', 'Smuggler']);
    yield* arrive(...W(0, -9), 'The plank jetty', { r: 7, slow: 3 });
    {
      const v = jobCar('khel', 'hatch', carBy(W, 120), { paint: srgb('#e9e2cf') });
      jobCarOff(v);
      H.car = v;
    }
    if (H.late) return yield* launchAway();
    if (has('shitti')) {
      const q = W(-0.7, 9);
      crewAt('shitti', q[0], q[1], J.yaw).y = 0.22;
    }
    if (has('prof')) {
      const q = W(0.6, 6);
      crewAt('prof', q[0], q[1], J.yaw).y = 0.22;
    }
    const e = W(0, 24.8);
    sideMark(...e, { label: 'The end of the jetty', r: 1.4 });
    yield () => away(...e) < 2 && !PL.on;
    sideClear();
    const dock = W(0.4, 29.7),
      mid = W(-15, 33.5),
      o =
        [
          [-60, 165],
          [-95, 120],
          [-20, 170],
          [20, 170],
          [60, 165],
          [-40, 100],
        ]
          .map(q => W(...q))
          .find(q => wet(q[0], q[1], mid[0], mid[1])) || W(-22, 90),
      v = launchAt(o[0], o[1], Math.atan2(mid[0] - o[0], mid[1] - o[1]));
    yield* tellMe('Arjun', 'A lamp out there. Now, how did Shanta’s tune go?', 2.8);
    const ok = yield* whistle([3, 4, 5], {
      who: 'From the launch',
      tries: has('shitti') ? 4 : 3,
      yes: ['...good. Longer.', '...once more.'],
      no: ['...who is that? The bird man? Again!', '...my grandmother whistles better. Again!'],
    });
    if (!ok) {
      LAUNCH.free = true;
      LAUNCH.top = 12;
      return { fail: 'The lamp went out. They have turned round' };
    }
    go_([mid, dock], 11, true, J.yaw + PI / 2);
    SIDE.obj = () => 'The launch is coming in';
    let t = 0;
    yield dt => (t += dt) > 48 || LAUNCH.there;
    SIDE.obj = null;
    if (!LAUNCH.there) {
      v.x = dock[0];
      v.z = dock[1];
      v.yaw = J.yaw + PI / 2;
      v.ux = v.uz = 0;
      LAUNCH.P = null;
      LAUNCH.there = true;
    }
    yield secs(1.2);
    const A = [];
    for (const [x, z, k] of [
      [-0.45, 25.9, 'hand'],
      [0.55, 24.0, 'helm'],
    ]) {
      const q = W(x, z),
        p = extra(v.x + (k === 'hand' ? 0.4 : -0.4), v.z, J.yaw + PI, { role: 'man' });
      p.o = v[k] || p.o;
      v[k] = null;
      p.y = v.y + 0.1;
      hopTo(p, q[0], q[1], 0.22, 0.9, p => {
        p.gy_ = 1;
      });
      A.push(p);
      yield secs(0.7);
    }
    yield secs(0.6);
    for (const p of A) p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
    yield* tellMe('Smuggler', pick(['You are not Bala.', 'Where is Bala?']) + ' Bala always comes himself.', 2.4);
    const y = yield* bluff({
      title: 'Bala’s cousin',
      who: 'Smuggler',
      need: 1.9,
      hard: 1.0,
      x: e[0],
      z: e[1],
      lines: ['Bala has mumps. Both sides.', 'He says hello. He says it very quietly.', 'Two crates, same as always. Whatever is always.'],
      no: ['Bala has no cousin. Bala has no friends!', 'What is Bala’s dog called? Quick!'],
    });
    const off = () => {
        for (const p of A)
          hopTo(p, v.x, v.z, v.y, 0.8, p => {
            p.gone = true;
            p.keep = false;
            if (!v.helm) v.helm = p.o;
            else v.hand = p.o;
          });
      },
      sail = top => go_([W(17, 42), W(4, 95), o, W(o[0] > J.x ? 60 : -60, 420)], top, false);
    if (!y) {
      say('Smuggler', 'Cast off! Cast off! He is somebody!', 2.2);
      off();
      yield secs(1.4);
      sail(16);
      yield secs(3.4);
      return { fail: 'They cast off, crates and all' };
    }
    yield* tellMe('Smuggler', 'Mumps! Stand over there. Further. Take your crates and give him oranges.', 3.2);
    for (let i = 0; i < 2; i++) {
      const q = W(i ? 0.55 : -0.5, 22 - i * 1.7);
      newItem('peti', q[0], 0.22, q[1], J.yaw + i, LOOT);
      lose('peti');
      SND.thud(0.4);
      yield secs(0.5);
    }
    off();
    yield secs(1.3);
    sail(13);
    yield* load('peti', 'a crate');
    yield* load('peti', 'the other crate');
    return yield* launchAway();
  }
  function* launchAway() {
    H.cp = 1;
    yield* mountUp(H.car, 'The club’s car');
    yield* tellMe('A voice', 'Oye! I am Bala! Who are YOU?', 2.4);
    H.who = ['Bala', 'Bala'];
    H.cars = [];
    for (let i = 0; i < (has('meter') ? 1 : 2); i++) hunter(SMUG, PL.x, PL.z);
    yield* shakeOff();
    yield* arrive(...SW(CLUB(), 1.4, 3.2), 'Fanas Cricket Club', { r: 6, slow: 3 });
    H.won.phones = 1;
    return settleUp('launch', 'a', [
      ['Reward from the railway passengers’ union', 2000],
      ['Bala never hit anybody', 200],
    ]);
  }
  const JW = (x, z) => [
      JETTY.x + x * Math.cos(JETTY.yaw) + z * Math.sin(JETTY.yaw),
      JETTY.z - x * Math.sin(JETTY.yaw) + z * Math.cos(JETTY.yaw),
    ],
    sailing = () => PL.on && PL.on.S.craft === 'sea';
  function* launchB() {
    begin_(['Smuggler', 'Smuggler']);
    yield* arrive(...JW(0, 4), 'The stone jetty at the Gateway', { r: 7, slow: 3 });
    SIDE.obj = () => 'Take one of the fast boats at the jetty';
    yield () => sailing();
    const me = PL.on,
      a0 = Math.atan2(me.x - JETTY.x, me.z - JETTY.z),
      o = [0.5, -0.5, 0, 1, -1]
        .map(k => [me.x + Math.sin(a0 + k) * 190, me.z + Math.cos(a0 + k) * 190])
        .find(q => seaBed(q[0], q[1]) < -3) || [me.x + Math.sin(a0) * 190, me.z + Math.cos(a0) * 190],
      v = launchAt(o[0], o[1], a0);
    LAUNCH.free = true;
    LAUNCH.top = 12.5;
    LAUNCH.P = null;
    yield* tellMe('Meter Mohan (phone)', 'There! Low in the water, no lights, smells of other people’s telephones!', 3);
    const m = marker(v.x, v.z, { icon: 'X', r: 0.001, col: [1.8, 0.2, 0.1], label: 'The launch' });
    SIDE.junk.push(() => unmark(m));
    let hold = 0,
      lost = 0;
    SIDE.obj = () =>
      hold > 0 ? 'Stay beside her  ·  ' + Math.ceil(9 - hold) : 'Catch the launch  ·  ' + Math.round(away(v.x, v.z)) + ' m';
    yield dt => {
      m.x = v.x;
      m.z = v.z;
      if (v.gone || v.wrecked) {
        sideEnd(false, 'She went down with everything in her');
        return false;
      }
      const d = away(v.x, v.z),
        on = sailing();
      lost = d > 420 || !on ? lost + dt : 0;
      if (lost > 20) {
        sideEnd(false, 'The launch has gone round the point');
        return false;
      }
      hold = d < 17 && on ? hold + dt * (has('dagdu') ? 1.4 : 1) : Math.max(0, hold - dt * 0.5);
      LAUNCH.top = 12.5 + (d < 60 ? 2.5 : 0);
      return hold > 9;
    };
    SIDE.obj = null;
    LAUNCH.free = false;
    LAUNCH.P = null;
    const L = [overboard(v, v.helm, -1), overboard(v, v.hand, 1)];
    v.helm = v.hand = null;
    SND.splash(0.9);
    void L;
    say('Smuggler', 'Swim! She is yours! Take her! I can’t even swim! Oh. I can.', 3.4);
    v.noEnter = false;
    yield secs(2.5);
    SIDE.obj = () => 'Take the helm of the launch  {enter}';
    m.label = 'Climb across';
    let gone = 0;
    yield dt => {
      m.x = v.x;
      m.z = v.z;
      if (v.gone || v.wrecked) {
        sideEnd(false, 'She went down with everything in her');
        return false;
      }
      gone = away(v.x, v.z) > 200 ? gone + dt : 0;
      if (gone > 20) {
        sideEnd(false, 'You left the launch behind');
        return false;
      }
      return PL.on === v;
    };
    unmark(m);
    v.route = 0;
    SIDE.obj = null;
    SIDE.must = v;
    yield* arrive(...JW(8.6, 45), 'The jetty at the Gateway', { r: 11, slow: 4 });
    SIDE.must = null;
    H.won.phones = 1;
    return settleUp('launch', 'b', [
      ['Reward from the railway passengers’ union', 2000],
      ['A launch for the coast fishermen', 700],
    ]);
  }
  /* the tune, from the one who knows it */
  function* prepTune() {
    begin_();
    const s = CLUB(),
      q = SW(s, 1.05, -2.6);
    yield* arrive(...q, 'Shanta, behind the scoreboard', { r: 1.6, foot: 1 });
    yield* tellMe(
      'Shanta',
      'They whistle over the water, and the right man whistles it back. Listen. Then the arrows. Not your mouth, please.',
      4.2,
    );
    const ok = yield* whistle([2, 3, 4], { who: 'Shanta', tries: 5 });
    if (!ok) return { fail: 'Shanta has a headache now' };
    H.prep.launcha = 1;
    return { pay: 40, say: 'You know the tune' };
  }
  /* a boat that starts: fetch the float for the fuel, and try her out */
  function* prepBoat() {
    begin_();
    const J = JETTY,
      bm = JW(1.2, 9),
      b = extra(bm[0], bm[1], JETTY.yaw + PI, { role: 'labour' });
    b.y = Math.max(0.2, groundAt(bm[0], bm[1], 1.2));
    yield* arrive(...JW(0, 4), 'The stone jetty at the Gateway', { r: 7, slow: 3 });
    yield* tellMe('Boatman', 'Take her out to the float and back. If you both return, you can borrow her.', 3.4);
    SIDE.obj = () => 'Take a fast boat at the jetty';
    yield () => sailing();
    SIDE.obj = null;
    const a = Math.atan2(PL.on.x - J.x, PL.on.z - J.z),
      f =
        [0, 0.4, -0.4, 0.8, -0.8]
          .map(k => [PL.on.x + Math.sin(a + k) * 240, PL.on.z + Math.cos(a + k) * 240])
          .find(q => seaBed(q[0], q[1]) < -2.5) || JW(0, 260);
    yield* arrive(f[0], f[1], 'The float', { r: 12 });
    say('Arjun', 'She turns, she stops, she floats. More than I can say for Rani.', 2.8);
    yield* arrive(...JW(8.6, 45), 'Back to the jetty', { r: 11, slow: 5 });
    H.prep.launchb = 1;
    return { pay: 60, say: 'The boats are yours to borrow' };
  }

  /* ============================================================
   SMALL MATCHES: a bag full of other people's coins, three cups that are all empty, and things that want to go home
   ============================================================ */
  const COLL = Object.assign(gang('Golu’s men', 'गोलूची माणसं', '#6a2a5a'), { say: ['My bag!'] });
  /* along a pavement, both ways from a point: free places to stand, a few metres apart */
  function row(q, n, d = 8) {
    const L = [],
      a = q[2] + PI / 2,
      s = Math.sin(a),
      c = Math.cos(a);
    for (let i = 0; i < 40 && L.length < n; i++) {
      const u = ((i + 1) >> 1) * (i & 1 ? d : -d) * 0.5,
        x = q[0] + s * u,
        z = q[1] + c * u;
      if (blockAt(x, z) < 0 || distSolid(x, z, 0.45) || L.some(o => hyp(o[0] - x, o[1] - z) < d * 0.8)) continue;
      L.push([x, z, q[2]]);
    }
    return L;
  }
  /* nothing in the way between two places */ const free_ = (a, b, r = 0.48) => {
    const n = Math.ceil(hyp(a[0] - b[0], a[1] - b[1]) / 0.7);
    for (let i = 0; i <= n; i++) if (distSolid(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), r)) return false;
    return true;
  };
  const FEES = [
    ['Safety money, kaka.', 'Safety from whom?', 'From me. Who else?'],
    ['Weekly fee for the footpath.', 'It is not your footpath!', 'That is why it is only weekly.'],
    ['Insurance, tai.', 'Against what?', 'Against not having insurance.'],
  ];
  function goluBrain(p, dt) {
    const G = H.golu;
    if (p.st === 'down') {
      pedAI(p, dt);
      if (!H.loud && H.at) alarm(G && G.q !== p ? G.q : p, 'Oye! What did you do?');
      return;
    }
    if (p.stun > 0) {
      p.stun -= dt;
      if (!H.loud) alarm(p, 'My bag! I mean, their bag! I mean, MY bag!');
      return;
    }
    if (!G) return;
    p.sp = 0;
    if (p === G.q) {
      /* the cousin keeps one step behind */ const a = G.p.yaw + PI + 0.5;
      if (GAADI.step_(p, G.p.x + Math.sin(a) * 1.5, G.p.z + Math.cos(a) * 1.5, 1.6, dt, 0.3) < 0.5) {
        p.st = 'idle';
        p.yaw = dampA(p.yaw, G.p.yaw, 4, dt);
      }
      return;
    }
    if (H.talk) {
      p.st = 'listen';
      p.yaw = dampA(p.yaw, Math.atan2(PL.x - p.x, PL.z - p.z), 6, dt);
      return;
    }
    if (G.t > 0) {
      const o = G.t,
        T = G.S[G.i],
        L = FEES[G.i % 3];
      G.t -= dt;
      p.st = 'talk';
      const hear = away(p.x, p.z) < 34;
      for (const [k, w] of [
        [4.6, 0],
        [2.9, 1],
        [1.4, 2],
      ])
        if (o > k && G.t <= k && hear) say(w === 1 ? T.nm : 'Golu', L[w], 1.7);
      if (T) T.st = o > 1.5 && o < 3 ? 'talk' : 'listen';
      if (G.t <= 0) {
        if (T) {
          T.st = 'idle';
          T.paid = 1;
          SND.jingle('blip');
        }
        G.i++;
      }
      return;
    }
    const T = G.S[G.i];
    if (!T) {
      if (GAADI.step_(p, G.out[0], G.out[1], 1.7, dt, 0.4) < 1.2) G.left = true;
      return;
    }
    const x = T.x + Math.sin(T.yaw) * 1.25,
      z = T.z + Math.cos(T.yaw) * 1.25;
    if (GAADI.step_(p, x, z, 1.35, dt, 0.3) < 0.45) {
      p.yaw = Math.atan2(T.x - x, T.z - z);
      G.t = 5;
    }
  }
  function* bagJob() {
    begin_(['Golu', 'Golu']);
    let q = null,
      R = [];
    for (let i = 0; i < 16; i++) {
      q = dropSpots(1, 150, 470)[0];
      if (!q) continue;
      const L = row([q[0], q[1], q[2] ?? 0], 3);
      if (L.length < 3) continue;
      L.sort((a, b) => (a[0] - b[0]) * Math.cos(q[2]) - (a[1] - b[1]) * Math.sin(q[2]));
      if (!R.length) R = L;
      /* he needs a clear way from one to the next */ const F = L.map(p => [p[0] + Math.sin(q[2]) * 1.2, p[1] + Math.cos(q[2]) * 1.2]);
      if (free_(F[0], F[1]) && free_(F[1], F[2])) {
        R = L;
        break;
      }
    }
    if (R.length < 3) return { fail: 'No sign of Golu today' };
    const F = sidewalkNear(q[0], q[1], 60),
      S = R.map(([x, z], i) => {
        const p = extra(x, z, F[2], { role: ['flowers', 'veg', 'coconut'][i] });
        p.nm = ['Flower seller', 'Vegetable seller', 'Coconut seller'][i];
        return p;
      }),
      out = row([q[0], q[1], F[2]], 9, 12).pop() || F;
    STALL.forEach((m, i) => {
      const p = S[i],
        a = p.yaw;
      m.position.set(p.x + Math.sin(a) * 0.55, p.y, p.z + Math.cos(a) * 0.55);
      m.rotation.y = a;
      m.visible = true;
      m.updateMatrixWorld();
    });
    SIDE.junk.push(() => {
      for (const m of STALL) m.visible = false;
      H.golu = null;
    });
    yield* arrive(S[0].x, S[0].z, 'Golu’s round', { r: 13 });
    const a0 = row([S[0].x, S[0].z, F[2]], 5, 5).pop() || F,
      G = (H.golu = { S, i: 0, t: 0, out, left: false });
    G.p = man(COLL, a0[0], a0[1], 0, { brain: goluBrain, hp: 46, arm: 0.1 });
    G.q = man(COLL, a0[0] + 0.8, a0[1] + 0.8, 0, { brain: goluBrain, hp: 34, arm: 0.1 });
    G.p.o.size = 1.06;
    const m = sideMark(G.p.x, G.p.z, { label: 'Golu', r: 1.4 });
    UI.hint('He collects from three sellers. Talk the bag out of him, or take it');
    let won = 0;
    while (!won) {
      SIDE.obj = () => (H.loud ? null : 'Golu and the bag  ·  stall ' + Math.min(3, G.i + 1) + ' of 3');
      yield () => {
        m.x = G.p.x;
        m.z = G.p.z;
        if (G.left) {
          sideEnd(false, 'Golu has gone home with the bag');
          return false;
        }
        return H.loud || H.talk || G.p.st === 'down';
      };
      if (H.loud || G.p.st === 'down') {
        yield* brawl([G.p, G.q], 'Golu and his cousin');
        won = 2;
        break;
      }
      const ok = yield* bluff({
        title: 'A new route',
        who: 'Golu',
        need: 1.8,
        hard: 0.95,
        tries: 1,
        skip: G.p,
        x: G.p.x,
        z: G.p.z,
        lines: [
          'New rule. Bags are collected by taxi now.',
          'The boss says you look tired. Sit.',
          'Count it? I trust you. That is the new rule also.',
        ],
        no: ['Which boss? I am the boss!'],
      });
      H.talk = 0;
      if (ok) won = 1;
      else alarm(G.p, 'Which boss? I am the boss!');
    }
    SIDE.obj = null;
    sideClear();
    if (won === 1) {
      yield* tellMe('Golu', 'By taxi? Finally! My shoulder is finished. Here. Tell the boss I said hello.', 3.2);
      PL.item = 'thaili';
      PL.weapon = 'fist';
      UI.weapon();
      for (const p of [G.p, G.q]) {
        p.mad = false;
        offBeat(p);
      }
      H.men = [];
    } else {
      const b = G.p;
      newItem('thaili', b.x + 0.5, groundAt(b.x, b.z, 0.6), b.z + 0.3, 0, LOOT);
    }
    lose('thaili');
    H.rest = [...S];
    H.keep = 0;
    SIDE.junk.push(() => {
      H.rest = null;
    });
    SIDE.obj = () => (PL.item !== 'thaili' ? 'Pick up the bag' : 'Give it back to the sellers  ·  ' + H.rest.length);
    for (const p of S) {
      p.st = 'wave';
    }
    let far_ = 0;
    yield dt => {
      const T = H.rest[0];
      if (T && (!SIDE.mk || SIDE.mk.o !== T)) {
        const k = sideMark(T.x, T.z, { label: T.nm, r: 1.2 });
        k.o = T;
      }
      far_ = S.every(p => away(p.x, p.z) > 95) ? far_ + dt : 0;
      if (far_ > 12) {
        sideEnd(false, 'The bag stayed behind');
        return false;
      }
      return H.keep || !H.rest.length;
    };
    sideClear();
    if (PL.item === 'thaili') {
      PL.item = null;
      ITEMS.hold = null;
      UI.weapon();
    }
    H.n.bag++;
    if (H.keep) {
      if (typeof MINDS !== 'undefined') MINDS.repAdd(S[0].x, S[0].z, -0.35);
      return { pay: 420, say: 'Kept. Three sellers know your face now' };
    }
    if (typeof MINDS !== 'undefined') MINDS.repAdd(S[0].x, S[0].z, 0.3);
    return { pay: 170, note: won === 1 ? 'without a blow' : '', say: 'Three people have eaten today because of you' };
  }
  const bagActs = () => {
    const G = H.golu;
    if (!G || PL.on) return null;
    if (H.rest && PL.item === 'thaili') {
      for (const p of H.rest)
        if (away(p.x, p.z) < 1.9)
          return {
            txt: 'Give back their share',
            fn: () => {
              H.rest = H.rest.filter(q => q !== p);
              p.st = 'wave';
              PL.pickT = 0.4;
              SND.jingle('blip');
              say(
                p.nm,
                pick([
                  'May your wheels never see a pothole, bhau.',
                  'All of it? Even the coins? Sit, eat something!',
                  'I will tell everybody. Everybody!',
                ]),
                2.4,
              );
            },
          };
      if (H.rest.length === G.S.length && H.rest.every(p => away(p.x, p.z) > 20))
        return {
          txt: 'Keep the bag for yourself',
          fn: () => {
            H.keep = 1;
          },
        };
    }
    if (!H.loud && !H.talk && !H.rest && G.p.st !== 'down' && away(G.p.x, G.p.z) < 2.3 && !GAADI.N.on)
      return {
        txt: 'Talk to Golu',
        fn: () => {
          H.talk = 1;
        },
      };
    return null;
  };
  let STALL = [];

  /* ---------- three cups, one ball, one man with long sleeves ---------- */
  const HARISH = [
    'Look with your eyes, not with your heart!',
    'My hands are honest. My sleeves I cannot speak for.',
    'Even my own mother has never won.',
  ];
  function cupTable() {
    const s = SETS.L.find(q => q.n === 'teen');
    if (!s || H.cupN >= 3) {
      say('Harish', H.cupN > 3 ? 'You? Not you again. Not today.' : 'Three games a day, bhau. More is not a game, it is a habit.', 2.8);
      return;
    }
    let bet = 0;
    openPanel({
      title: 'Three cups',
      dev: 'तीन कप',
      sub: 'Game ' + (H.cupN + 1) + ' of 3 today',
      who: 'Harish',
      line: pick(HARISH),
      verb: 'Put it down',
      back: 'Leave',
      light: 0.9,
      cam: () => {
        const [x, z] = SW(s, 0, -1.15);
        return camAt(x, s.y + 1.05, z, s.yaw + 0.5, 2.5, 0.22, 0.32, 40);
      },
      rows: [50, 100, 200].map(n => ({
        n: rs(n),
        s: n > PL.money ? '' : 'Win ' + rs(n * 2),
        pic: 'cards',
        p: null,
        off: () => (n > PL.money ? 'Not enough money' : ''),
        d: 'Find the ball and he pays double. If you think there is no ball at all, ask him to open his hand.',
        buy: () => {
          bet = n;
          closePanel();
          return undefined;
        },
      })),
    });
    H.cupT = () => {
      if (PANEL.on) return;
      H.cupT = null;
      if (!bet || PL.money < bet) return;
      const q = deal('Three cups', bet);
      if (q && q.ok === false) return;
      H.cupN++;
      saveSoon();
      const [x, z] = SW(s, 0, -1.25),
        cheat = H.cupN > 1 || rng() < 0.35;
      cups({
        x,
        y: s.y + 0.736,
        z,
        yaw: s.yaw,
        man: H.har,
        kind: 'cup',
        n: 5 + H.cupN * 2,
        sp: 0.52 - H.cupN * 0.05,
        title: 'Three cups',
        dev: 'तीन कप',
        who: 'Harish',
        line: 'Here is the ball. Say goodbye to it.',
        pic: 'cards',
        cheat: cheat ? 1 : 0,
        done: r => {
          if (r === 1) {
            earn('Three cups', bet * 2);
            say('Harish', 'You were lucky. Come back and be unlucky.', 2.6);
          } else if (r === 2) {
            earn('Three cups, all of them empty', bet * 3);
            H.n.cups++;
            H.cupN = 4;
            SND.jingle('win');
            respect(1);
            if (typeof MINDS !== 'undefined') MINDS.repAdd(s.x, s.z, 0.15);
            say('Harish', 'How did that get in there? What a sleeve! I will speak to my tailor!', 3.4);
          } else if (r === 0)
            say('Harish', pick(['Empty! Like my conscience.', 'So close! No, not close.', 'The ball sends its regards.']), 2.6);
          else say('Harish', 'Leaving? The ball will miss you.', 2.2);
          saveSoon();
        },
      });
    };
  }
  /* he is there from morning to night, unless somebody has just looked up his sleeve */
  function harish() {
    const s = SETS.L.find(q => q.n === 'teen');
    if (!s) return;
    const d = away(s.x, s.z),
      open = DAY.h > 9 && DAY.h < 22.5;
    if (d < 80 && open && !H.har) {
      const [x, z] = SW(s, 0, -1.58),
        p = (H.har = extra(x, z, s.yaw, { stay: 1, role: 'kurta' }));
      p.y = Math.max(0, groundAt(x, z, 0.6));
      p.st = 'talk';
      p.o.prop = p.o.hold = null;
    } else if (H.har && (d > 110 || (!open && d > 40))) {
      H.har.gone = true;
      H.har.keep = false;
      H.har = null;
    }
  }
  const nearCups = () => {
    const s = SETS.L.find(q => q.n === 'teen');
    if (!s || !H.har || H.har.gone || H.har.st === 'down' || PL.on || SIDE.on || GAME.active) return false;
    const [x, z] = SW(s, 0, -0.35);
    return away(x, z) < 1.6;
  };

  /* ---------- home again: whatever was won back goes to the people it belongs to ---------- */
  const HOMES = {
    pledges: {
      t: 'What people had to leave',
      L: [
        ['Kasim the tailor', 'uncle', 'My machines! Listen: tak-tak-tak. My trousers can come home.', 480, -1420, 0],
        ['Mrs. Pawar', 'saree', 'His bicycle! Sit down, sit. The parrot also says thank you. It says it all day.', -60, -2150, 1],
        ['Bandmaster Babban', 'man', 'The big horn! Quiet, everybody. Listen... That was the goat. Now listen.', 700, -2160, 2],
      ],
    },
    phones: {
      t: 'Telephones that will not stop ringing',
      L: [
        ['Dabbawala Vithoba', 'dabbawala', 'Forty-one missed calls. All from my wife. Can you take it back?', 240, 240, 3],
        ['Miss Fernandes', 'office', 'My phone! With two hundred photographs of my lunch!', 860, 300, 3],
        ['Ajoba at the bench', 'ajoba', 'I did not know it was gone. I thought nobody was calling.', -120, -420, 3],
      ],
    },
  };
  let GOODS = [];
  function homeJob(k) {
    return function* () {
      begin_();
      const Q = HOMES[k],
        s = CLUB(),
        a = SW(s, 1.4, 3.2);
      yield* arrive(...a, 'Fanas Cricket Club', { r: 8, slow: 3 });
      const v = jobCar(
        'khelhome',
        k === 'phones' ? 'hatch' : 'tempo',
        roadSpot(...SW(s, -9, 3.4), 80, 5),
        k === 'phones' ? { paint: srgb('#e9e2cf') } : {},
      );
      jobCarOff(v);
      yield* tellMe('Professor Kulkarni', 'I have made a list. Three names, three addresses, one apology each.', 3);
      yield* mountUp(v, k === 'phones' ? 'The club’s car' : 'The club’s tempo');
      SIDE.junk.push(() => {
        for (const m of GOODS) m.visible = false;
      });
      for (let i = 0; i < Q.L.length; i++) {
        const [who, role, line, x, z, g] = Q.L[i],
          q = sidewalkNear(x, z, 170),
          r = roadSpot(q[0], q[1], 50, 5),
          p = extra(q[0], q[1], q[2], { role });
        yield* arrive(r.x, r.z, who, { r: 6, slow: 1.2 });
        p.st = 'wave';
        const m = GOODS[g],
          b = q[2] + 1.0;
        m.position.set(q[0] + Math.sin(b) * 0.95, Math.max(0, groundAt(q[0], q[1], 0.6)), q[1] + Math.cos(b) * 0.95);
        m.rotation.y = q[2] + 0.4;
        m.updateMatrixWorld();
        m.visible = true;
        SND.thud(0.5);
        SND.jingle('blip');
        yield* tellMe(who, line, 4);
        p.st = 'cheer';
        if (typeof MINDS !== 'undefined') MINDS.repAdd(p.x, p.z, 0.15);
      }
      H.won[k] = 0;
      H.n.home++;
      return { pay: 220, say: 'Everything is back where it belongs' };
    };
  }
  const small = () =>
    [
      {
        n: 'Golu’s bag',
        s: 'A collector and his cousin',
        pic: 'it_carton',
        p: null,
        d: 'Every week Golu collects “safety money” from people who sell flowers and vegetables. This week the bag could go the other way.',
        buy: () => {
          closePanel();
          if (!sideStart({ k: 'khelbag', n: 'Golu’s bag', dev: 'गोलूची पिशवी', r: 3, run: bagJob, khel: ['bag', '', 1] }))
            UI.toast('Finish what you are doing first');
          return undefined;
        },
      },
      {
        n: 'Three empty cups',
        s: H.n.cups ? 'Caught ' + H.n.cups + (H.n.cups === 1 ? ' time' : ' times') : 'A man with long sleeves',
        pic: 'cards',
        p: null,
        d: 'Harish has a table, three cups and a ball. Mostly the ball is somewhere else. Three games a day, and you can ask him to open his hand.',
        buy: () => {
          const q = SETS.L.find(q => q.n === 'teen');
          closePanel();
          if (q) UI.setWay(...SW(q, 0, 1), { label: 'Three cups' });
          return undefined;
        },
      },
    ].concat(
      ['pledges', 'phones']
        .filter(k => H.won[k])
        .map(k => ({
          n: 'Home again',
          s: HOMES[k].t,
          pic: 'it_carton',
          p: null,
          d: 'Three names, three addresses. Take everything back to the people it belongs to.',
          buy: () => {
            closePanel();
            if (!sideStart({ k: 'khelhome', n: 'Home again', dev: 'परत घरी', r: 3, run: homeJob(k), khel: ['home', '', 1] }))
              UI.toast('Finish what you are doing first');
            return undefined;
          },
        })),
    );

  /* ============================================================
   THE BOARD
   ============================================================ */
  const CLUB = () => SETS.L.find(s => s.n === 'club');
  const BIG = {
    den: {
      k: 'den',
      n: 'Compound Interest',
      dev: 'चक्रवाढ',
      who: 'Chakravadh Seth, money lender',
      d: 'He lends a hundred and takes back four. One red ledger holds all the names. Without it nobody owes him anything.',
      ap: {
        a: {
          n: 'Spin: the auditor',
          s: 'Quiet',
          d: 'Walk in as the Department of Compound Interest, find the right ledger, carry it out behind their backs.',
          prep: ['A coat with authority', 'Fetch it from the tailor of the wedding bands', prepCoat],
          run: denA,
        },
        b: {
          n: 'Swing: the procession',
          s: 'Peaceful',
          d: 'No fists. Everybody he ever cheated walks to his gate with a band, and you do the talking.',
          prep: ['Ask three people', 'They owe him. He owes them more', prepAsk],
          run: denB,
        },
      },
    },
    press: {
      k: 'press',
      n: 'House Full',
      dev: 'हाऊसफुल्ल',
      who: 'Ticket touts near Opera House',
      d: 'They print tickets for a film nobody has ever seen. The block they print from is the whole business.',
      ap: {
        a: {
          n: 'Pace: the bouncer',
          s: 'Loud',
          d: 'Clear the yard, break the press, carry the block away and vanish in the line at the picture house.',
          prep: ['Milk for a wrestler', 'Five litres from the dairy, no lid', prepMilk],
          run: pressA,
        },
        b: {
          n: 'Spin: the wrong letter',
          s: 'Clever',
          d: 'Deliver a new block and change the letters while the press is running. Tomorrow every ticket admits one donkey.',
          prep: ['Letters the wrong way round', 'From the stamp maker', prepStamp],
          run: pressB,
        },
      },
    },
    launch: {
      k: 'launch',
      n: 'High Tide',
      dev: 'भरती',
      who: 'Smugglers at the plank jetty',
      d: 'Four hundred telephones, stolen from pockets in local trains, leave by sea. They could also come home.',
      ap: {
        a: {
          n: 'Spin: Bala’s cousin',
          s: 'Quiet',
          d: 'Whistle the right answer over the water, be somebody’s cousin, and carry the crates to the car.',
          prep: ['Shanta’s tune', 'Hear it, give it back', prepTune],
          run: launchA,
        },
        b: {
          n: 'Pace: a boat for a boat',
          s: 'Loud',
          d: 'Catch the launch in the harbour, stay beside her until they jump, and sail her home.',
          prep: ['Out to the float', 'Show the boatman that you can', prepBoat],
          run: launchB,
        },
      },
    },
  };
  const jobOf = (J, a, prep) => ({
    k: prep ? 'khelprep' : 'khel_' + J.k + a,
    n: prep ? J.ap[a].prep[0] : J.n,
    dev: prep ? 'नेट प्रॅक्टिस' : J.dev,
    r: prep ? 1 : a === 'b' ? 8 : 5,
    run: prep ? J.ap[a].prep[2] : J.ap[a].run,
    khel: [J.k, a, prep ? 1 : 0],
  });
  function play(J, a, from = 0) {
    const need = !H.prep[J.k + a];
    H.from = need ? 0 : from;
    if (PANEL.on) closePanel();
    if (!H.open()) {
      UI.toast('Not yet. First the city has to know you');
      return;
    }
    if (!sideStart(jobOf(J, a, need))) UI.toast('Finish what you are doing first');
    else H.again = null;
  }
  function board(tab = 0) {
    const J = BIG[H.plan] || BIG.den,
      s = CLUB(),
      [x, z] = SW(s, 2.95, -1.82);
    H.plan = J.k;
    const jobs = () =>
      Object.values(BIG).map(q => ({
        n: q.n,
        s: q.who,
        pic: 'paper',
        p: null,
        has: () => (q.k === H.plan ? 'CHOSEN' : H.won[q.k] ? 'WON' : false),
        again: 1,
        d: q.d,
        buy: () => {
          H.plan = q.k;
          panelGoTab(1);
          return undefined;
        },
      }));
    const way = () => {
      const q = BIG[H.plan];
      return Object.entries(q.ap).map(([a, w]) => ({
        n: w.n,
        s: w.s + '  ·  ' + (H.prep[q.k + a] ? 'ready' : 'first: ' + w.prep[0]),
        pic: a === 'a' ? 'cards' : 'chai',
        p: null,
        has: () => (H.won[q.k + a] ? 'WON' : false),
        again: 1,
        d: w.d + (H.prep[q.k + a] ? '' : ' First an errand: ' + w.prep[0].toLowerCase() + '. ' + w.prep[1] + '.'),
        buy: () => {
          play(q, a);
          return undefined;
        },
      }));
    };
    const men = () =>
      Object.entries(CREW).map(([k, c]) => ({
        n: c.n,
        s: c.s,
        pic: 'it_tyre',
        p: null,
        has: () => (has(k) ? 'IN  ·  ' + c.cut + '%' : false),
        again: 1,
        d:
          c.d +
          ' Takes ' +
          c.cut +
          '% of what comes in.' +
          (H.crew.length >= 2 && !has(k) ? ' Two come along, no more: he replaces the first.' : ''),
        buy: () => {
          if (has(k)) H.crew = H.crew.filter(q => q !== k);
          else {
            H.crew.push(k);
            if (H.crew.length > 2) H.crew.shift();
            say(c.n, HELLO[k], 2.2);
          }
          saveSoon();
          repaint();
          return false;
        },
      }));
    openPanel({
      title: 'The other plan',
      dev: 'दुसरा डाव',
      sub: 'Fanas Cricket Club',
      who: 'Professor Kulkarni',
      line: H.crew.length
        ? pick([
            'We play against crooks only. It is in the rules of the club.',
            'The front says we are losing. The back says otherwise.',
            'Spin, swing or pace? A gentleman chooses before tea.',
          ])
        : 'First choose two for your side. Even a genius cannot bat at both ends.',
      tabs: [
        { n: 'The match', rows: jobs },
        { n: 'How to play it', rows: way },
        { n: 'Your side', rows: men },
        { n: 'Small matches', rows: small },
      ],
      tab,
      verb: 'Choose',
      back: 'Leave',
      noItem: 1,
      light: 0.7,
      cam: () => camAt(x, s.y + 1.95, z, s.yaw - 0.06 + PI, 3.1, 0.02, 0.34, 46),
    });
  }
  /* the names on the back of the board are written again */ const repaint = () => {
    const s = CLUB();
    if (s && s.paint) for (const b of s.boards) if (b.plan) s.paint(b);
  };
  const HELLO = {
    meter: 'I am ready. I have been ready since Tuesday.',
    phugga: 'My balloons are ready. My lungs also.',
    dagdu: 'Milk first. Then justice.',
    prof: 'Ah. In 1974 we had a similar case. Let me begin at the beginning.',
    shitti: 'One whistle: careful. Two whistles: run. Three: I have seen a friend.',
  };
  const nearBoard = () => {
    const s = CLUB();
    if (!s || PL.on || GAME.active) return false;
    const [x, z] = SW(s, 2.95, -3.0);
    return away(x, z) < 1.9;
  };

  /* ---------- they are there when you come by: at the carrom board, by the thermos, at the ropes ---------- */
  function lounge() {
    const q = H.seat;
    if (q && (q.gone || away(q.x, q.z) > 75 || q.st === 'down')) {
      if (q.st === 'down') q.keep = q.hold = false;
      else q.gone = true;
      H.seat = null;
    }
    const s = CLUB();
    if (!s) return;
    const d = away(s.x, s.z);
    if (d < 85 && !H.lounge && !GAME.active) {
      H.lounge = Object.entries(CREW).map(([k, c]) => {
        const [x, z] = SW(s, c.at[0], c.at[1]),
          p = extra(x, z, s.yaw + c.at[2], { stay: 1, role: c.role, shirt: c.shirt });
        if (c.big) p.o.size = 1.12;
        if (k === 'phugga') p.o.phone = 0;
        p.y = Math.max(0, groundAt(x, z, 0.6));
        p.khel = k;
        p.hold = false;
        p.mode = 'keep';
        p.ky = p.yaw;
        p.tm = 2 + rng() * 5;
        return p;
      });
    } else if (H.lounge && d > 120) {
      for (const p of H.lounge) {
        p.gone = true;
        p.keep = false;
      }
      H.lounge = null;
    }
  }

  /* ============================================================
   ON THE SCREEN, ON THE KEYS, IN THE LOOP
   ============================================================ */
  {
    const st = document.createElement('style');
    st.textContent = `#khl{right:22px;bottom:204px;min-width:176px;background:#14110de8;border-radius:5px;padding:6px 12px 7px 11px;font-size:13.5px;line-height:1.25;opacity:0;transform:translateX(12px);transition:.2s;border-right:5px solid #ffd23c}#khl.on{opacity:1;transform:none}body:has(#phn.on) #khl{bottom:250px}#khl b{display:block;font-size:15px}#khl i{display:block;height:5px;margin-top:5px;background:#fff3;border-radius:3px;overflow:hidden}#khl u{display:block;height:100%;width:0;background:#ffd23c}#khl.hi{border-color:#ff5a3c}#khl.hi u{background:#ff5a3c}body.bz #khl{opacity:0!important}
#eko{left:50%;bottom:60px;width:230px;height:190px;margin-left:-115px;opacity:0;visibility:hidden;transform:translateY(12px);transition:.15s}#eko.on{opacity:1;visibility:visible;transform:none}#eko b{position:absolute;width:62px;height:62px;border-radius:50%;background:#14110de8;border:4px solid #8a7440;display:grid;place-items:center;font:700 30px/1 "Khand",sans-serif;color:#fff3d6}#eko b:nth-child(1){left:12px;top:64px}#eko b:nth-child(2){left:84px;top:0}#eko b:nth-child(3){left:156px;top:64px}#eko b:nth-child(4){left:84px;top:64px}#eko b.hit{animation:eko .38s}#eko span{position:absolute;left:0;right:0;bottom:12px;text-align:center;font-size:17px;font-weight:700;color:#ffd23c;text-shadow:0 2px 3px #000}@keyframes eko{0%{background:#ffd23c;color:#14110d;transform:scale(1.18)}100%{background:#14110de8;color:#fff3d6;transform:none}}
.khb{width:100%;border-collapse:collapse;font-size:17px;margin:4px 0 8px}.khb td{padding:5px 4px;border-bottom:1px solid #fff3d61f}.khb td+td{text-align:right;font-weight:700;color:#9fe0a4;white-space:nowrap}.khb .m td+td{color:#ff9f88}.khb .t td{font-size:23px;font-weight:700;color:#ffd23c!important;border:0;padding-top:12px}`;
    document.head.appendChild(st);
  }
  Object.assign(BIND, { call: ['H', 13] });
  function drawChip() {
    const e = H.el.chip;
    if (!e) return;
    const on = !!H.watch || H.sus > 0.02,
      C = !H.used && H.men.length && !H.loud ? (has('phugga') ? 'Rukhsana' : has('prof') ? 'Professor' : '') : '';
    if (on !== e._on) {
      e._on = on;
      e.classList.toggle('on', on);
    }
    if (!on) return;
    const t = H.sight ? 'He is looking' : H.sus > 0.5 ? 'They wonder' : 'Nobody minds you',
      k = t + C + PAD.on;
    if (k !== e._k) {
      e._k = k;
      e.b.textContent = t;
      e.s.innerHTML = C ? glyph('call') + ' <span></span>' : '';
      if (C) e.s.querySelector('span').textContent = C;
      e.classList.toggle('hi', H.sight > 0);
    }
    e.u.style.width = Math.round(H.sus * 100) + '%';
  }
  /* a brawl among crooks is their own affair: nobody rings the police over it, as in the fights of the story. Only there, only on foot; whatever happens on the way home counts as always */
  const fray = () =>
    !!(SIDE.on && H.at && !PL.on && (H.hide || (H.loud && H.men.some(p => !p.gone && PEDS.includes(p) && away(p.x, p.z) < 45))));
  let slow = 0;
  HOOK.sim.push(dt => {
    const F = fray();
    if (F !== !!H.nh) {
      H.nh = F;
      GAME.noHeat = F;
    }
    if (SIDE.on && H.at) {
      susStep(dt);
      procStep(dt);
    }
    launchStep(dt);
    if (LAUNCH.bye > 0 && LAUNCH.v && ((LAUNCH.bye -= dt) <= 0 || away(LAUNCH.v.x, LAUNCH.v.z) > 320)) {
      LAUNCH.v.gone = 1;
      LAUNCH.v = null;
      LAUNCH.bye = 0;
    }
    pressStep(dt);
    cupStep(dt);
    echoStep(dt);
    if (H.cupT) H.cupT();
    if (H.bill && !SIDE.on && (H.billT -= dt) < 0 && !PANEL.on && !GAME.fade) showBill();
    if ((slow -= dt) < 0) {
      slow = 0.6;
      lounge();
      harish();
      if (H.lh !== undefined && DAY.h < H.lh - 12) {
        H.day++;
        H.cupN = 0;
      }
      H.lh = DAY.h;
      if (H.again && (H.again.t -= 0.6) < 0) H.again = null;
      /* saved with the ledgers in his arms, loaded without the job: then they are not his */ if (
        PL.item &&
        !SIDE.on &&
        IT[PL.item] &&
        IT[PL.item].job
      ) {
        PL.item = null;
        UI.weapon();
      }
    }
  });
  HOOK.draw.push(dt => {
    drawChip();
    drawBalloons(dt);
    drawPaper(dt);
  });
  const giveOut = () => {
      const v = H.car;
      return H.give && v && !PL.on && !PL.item && far(v, PL) < v.S.hl + 1.3
        ? {
            txt: 'Take the block out of the car',
            fn: () => {
              PL.item = H.give;
              PL.weapon = 'fist';
              UI.weapon();
              PL.pickT = 0.4;
              SND.door();
            },
          }
        : null;
    },
    change = () => (H.beat && away(...pressAt()) < 1.9 ? { txt: 'Change a letter', fn: hitBeat } : null);
  {
    const f = () =>
      nearBoard()
        ? { txt: 'The other plan', fn: () => board() }
        : change() || pickJob() || putAway() || giveOut() || bagActs() || (nearCups() ? { txt: 'Three cups', fn: cupTable } : null);
    f.first = true;
    HOOK.act.push(f);
  }
  HOOK.save.khel = {
    get: () => ({ prep: H.prep, won: H.won, crew: H.crew, n: H.n, cupN: H.cupN, day: H.day, plan: H.plan }),
    set: s => {
      s = s || {};
      H.prep = s.prep || {};
      H.won = s.won || {};
      H.crew = (s.crew || []).filter(k => CREW[k]);
      Object.assign(H.n, { big: 0, bag: 0, cups: 0, home: 0 }, s.n);
      H.cupN = s.cupN || 0;
      H.day = s.day || 0;
      H.plan = s.plan || null;
      H.again = H.bill = H.cupT = null;
      repaint();
    },
  };
  HOOK.load.push(async () => {
    const e = (H.el.chip = document.createElement('div'));
    e.id = 'khl';
    e.innerHTML = '<b></b><span></span><i><u></u></i>';
    $('hud').appendChild(e);
    Object.assign(e, { b: e.querySelector('b'), s: e.querySelector('span'), u: e.querySelector('u') });
    const q = (H.el.echo = document.createElement('div'));
    q.id = 'eko';
    q.innerHTML = ARR.map(a => `<b>${a}</b>`).join('') + '<span></span>';
    $('hud').appendChild(q);
    q.b = [...q.querySelectorAll('b')];
    q.s = q.querySelector('span');
    HOOK.key.unshift(c => c === 'KeyH' && !PL.on && !!SIDE.on && !!H.at && !PANEL.on && callCrew());
    {
      const ra = rockyAI;
      rockyAI = function (v, dt) {
        if (v.hunt && !v.gone) huntDrive(v, dt);
        else ra(v, dt);
      };
    }
    {
      const st = strike;
      strike = function (a) {
        if (H.smash && a.k !== 'throw' && !PL.on && away(...pressAt()) < 2.3) hitPress();
        st(a);
      };
    }
    /* one at the helm of the launch, one standing by the engine */ {
      const db = drawBoatParts;
      drawBoatParts = function (v, T, d, near, lit) {
        db(v, T, d, near, lit);
        if (!v.khel || v === PL.on || !near || v.soot || !HUM.ready || d > [14, 24, 40, 60][Q.level]) return;
        if (v.helm) craftPerson(v, 'P', _cM, _cQ, HELM.speed, 'helm', v.helm).wh = (v.steer || 0) * 0.9;
        if (v.hand) craftPerson(v, 'O', _cM, _cQ, HAND, 'stand', v.hand);
      };
    }
    /* the arrows of the tune come from the keys or the stick alike */ {
      const ri = readInput;
      readInput = function (dt) {
        ri(dt);
        const E = ECHO.on;
        if (!E) return;
        const x = IN.mx,
          y = IN.my,
          m = Math.max(Math.abs(x), Math.abs(y));
        IN.mx = IN.my = IN.thr = IN.steer = 0;
        IN.run = false;
        if (m < 0.35) E.held = false;
        else if (m > 0.65 && !E.held) {
          E.held = true;
          echoNote(Math.abs(x) > Math.abs(y) ? (x < 0 ? 0 : 2) : y > 0 ? 1 : 3);
        }
      };
    }
    /* a controller: D-pad down calls the crew (on foot L3 means crouch and R1 loads the weapon), and turns no clock while a job runs; the D-pad also whistles like the stick, and meanwhile opens no phone */
    {
      const pp = padPlay;
      padPlay = function () {
        const h = PAD.hit;
        if (PANEL.on || h[btnOf('pause')]) return pp();
        if (ECHO.on) {
          for (const [b, d] of [
            [14, 0],
            [12, 1],
            [15, 2],
            [13, 3],
          ])
            if (h[b]) echoNote(d);
          return;
        }
        if (
          h[13] &&
          !PL.on &&
          SIDE.on &&
          H.at &&
          !(PHONE.on || PCAM.on || WHL.on || (typeof TALK !== 'undefined' && TALK.on)) &&
          (callCrew() || PAD.ps)
        )
          h[13] = false;
        pp();
      };
    }
    /* what a failed job leaves: a second chance from the phone */ {
      const f = sideEnd;
      sideEnd = function (ok, txt, pay, note) {
        const J = SIDE.on;
        f(ok, txt, pay, note);
        if (J && J.khel && !ok && !J.khel[2]) H.again = { J: J.khel[0], a: J.khel[1], t: 600, cp: H.cp };
      };
    }
    JOBX.push(
      () =>
        H.again && !SIDE.on
          ? {
              t: 'Once more: ' + BIG[H.again.J].n,
              s: H.again.cp ? 'From the club’s car on: what was in it is still in it' : 'The same plan, from the start',
              ic: 'star',
              go: () => {
                const A = H.again;
                phoneOff();
                play(BIG[A.J], A.a, A.cp);
              },
            }
          : null,
      () =>
        H.open() && CLUB()
          ? {
              t: 'Fanas Cricket Club',
              s: H.n.big ? 'Matches won behind the board: ' + H.n.big : 'They play against crooks only',
              ic: 'star',
              go: () => {
                const [x, z] = SW(CLUB(), 1.4, 3.4);
                phoneOff();
                UI.setWay(x, z, { label: 'Fanas Cricket Club' });
              },
            }
          : null,
    );
    STATX.push(() => (H.n.big ? ['Second innings won', H.n.big] : null));
    MAIL.push([
      'club',
      () => H.open(),
      'Professor Kulkarni',
      'Fanas Cricket Club seeks one night batsman with a driving licence. We play against crooks only. Come behind the scoreboard on the maidan, not in front of it.',
    ]);
    if (typeof SPOTK !== 'undefined' && CLUB()) {
      SPOTK.club = {
        n: 'Fanas Cricket Club',
        d: 'फणस क्रिकेट क्लब',
        c: '#7fd88a',
        i: 'M4 5h16v10H4zM6 7v6h12V7zM6 15h1.800v5H6zM16.200 15H18v5h-1.800zM8 8.500h3v3H8zM12.500 8.500h3.500v1.200h-3.500zM12.500 10.500h3.500v1.200h-3.500z',
        tip: 'Fanas Cricket Club. The scoreboard has a back side: jobs against crooks, planned over chai',
      };
      const [x, z] = SW(CLUB(), 1.0, 1.5);
      spotAdd('club', x, z, 'Fanas Cricket Club', () => !H.open());
    }
    if (typeof SPOTK !== 'undefined') {
      const q = SETS.L.find(q => q.n === 'teen');
      if (q) {
        SPOTK.teen = {
          n: 'Three cups',
          d: 'तीन कप',
          c: '#e8a41c',
          i: 'M4.500 17.500l1.200-6h2.600l1.200 6zM9.700 17.500l1.200-6h2.600l1.200 6zM14.900 17.500l1.200-6h2.600l1.200 6zM12 5a2 2 0 110 4 2 2 0 010-4z',
          tip: 'A folding table, three cups, a man with long sleeves. Three games a day',
        };
        const [x, z] = SW(q, 0, 0.4);
        spotAdd('teen', x, z, 'Three cups');
      }
    }
    words();
    build();
  });
  /* ---------- in Hindi and Marathi, as people say it. One line each: English | Hindi | Marathi; {v} is whatever stands there ---------- */
  function words() {
    if (typeof WORDS_ === 'undefined') return;
    const add = (l, q = l.split('|')) => {
      if (q.length === 3 && !WORDS_[q[0]]) WORDS_[q[0]] = [q[1], q[2]];
    };
    for (const l of `The other plan|दूसरी योजना|दुसरा डाव
The match|मुक़ाबला|सामना
How to play it|कैसे खेलें|कसं खेळायचं
Your side|आपकी टीम|तुमचा संघ
Small matches|छोटे मुक़ाबले|छोटे सामने
Choose|चुनें|निवडा
CHOSEN|चुना|निवडला
WON|जीता|जिंकला
Quiet|चुपचाप|गुपचूप
Loud|धूमधड़ाका|धडाक्यात
Clever|चालाकी|चलाखी
Peaceful|शांति से|शांततेत
ready|तैयार|तयार
Compound Interest|चक्रवृद्धि|चक्रवाढ
House Full|हाउसफुल|हाऊसफुल्ल
High Tide|ज्वार|भरती
Chakravadh Seth, money lender|चक्रवाढ सेठ, साहूकार|चक्रवाढ सेठ, सावकार
Ticket touts near Opera House|ऑपेरा हाउस के पास टिकट के दलाल|ऑपेरा हाऊसजवळचे तिकीट दलाल
Smugglers at the plank jetty|लकड़ी की जेटी पर तस्कर|लाकडी धक्क्यावरचे तस्कर
Spin: the auditor|स्पिन: ऑडिटर|फिरकी: ऑडिटर
Swing: the procession|स्विंग: जुलूस|स्विंग: मिरवणूक
Pace: the bouncer|तेज़: बाउंसर|वेगवान: बाउन्सर
Spin: the wrong letter|स्पिन: ग़लत अक्षर|फिरकी: चुकीचं अक्षर
Spin: Bala’s cousin|स्पिन: बाला का भाई|फिरकी: बाळाचा भाऊ
Pace: a boat for a boat|तेज़: नाव के बदले नाव|वेगवान: बोटीला बोट
A coat with authority|रौबदार कोट|रुबाबदार कोट
Ask three people|तीन लोगों से पूछें|तिघांना विचारा
Milk for a wrestler|पहलवान के लिए दूध|पैलवानासाठी दूध
Letters the wrong way round|उल्टे अक्षर|उलटी अक्षरं
Shanta’s tune|शांता की धुन|शांताची धून
Out to the float|बोये तक और वापस|बोयापर्यंत आणि परत
Fanas Cricket Club|फणस क्रिकेट क्लब|फणस क्रिकेट क्लब
Pahelwan Dagdu|पहलवान दगडू|पैलवान दगडू
Professor Kulkarni|प्रोफ़ेसर कुलकर्णी|प्रोफेसर कुलकर्णी
Meter Mohan|मीटर मोहन|मीटर मोहन
Rukhsana|रुख़साना|रुखसाना
Shanta|शांता|शांता
Harish|हरीश|हरीश
Golu|गोलू|गोलू
Drives. One car less behind you|गाड़ी चलाता है। पीछे एक गाड़ी कम|गाडी चालवतो. मागे एक गाडी कमी
A hundred balloons go up, and nobody looks at you|सौ गुब्बारे उड़ते हैं, आपको कोई नहीं देखता|शंभर फुगे उडतात, तुमच्याकडे कोणी बघत नाही
Stands beside you when it gets loud|हंगामे में आपके साथ खड़ा|राडा झाला की तुमच्या बाजूला
Talks anybody to sleep. Your needle swings less|बातों से सुला देता है। सुई कम डोलती है|बोलून झोपवतो. काटा कमी हलतो
Whistles before somebody turns round|कोई मुड़े उससे पहले सीटी|कोणी वळायच्या आधी शिट्टी
Chakravadh Finance|चक्रवाढ फ़ाइनेंस|चक्रवाढ फायनान्स
House Full Printing Works|हाउसफुल प्रिंटिंग वर्क्स|हाऊसफुल्ल प्रिंटिंग वर्क्स
The plank jetty|लकड़ी की जेटी|लाकडी धक्का
The end of the jetty|जेटी का सिरा|धक्क्याचं टोक
The stone jetty at the Gateway|गेटवे की पत्थर की जेटी|गेटवेचा दगडी धक्का
The jetty at the Gateway|गेटवे की जेटी|गेटवेचा धक्का
The gate|फाटक|फाटक
The desk|मेज़|टेबल
The counter|काउंटर|काउंटर
The press|छपाई मशीन|छपाई यंत्र
The Seth|सेठ|सेठ
The dairy|डेयरी|डेअरी
The stamp maker|मुहर बनाने वाला|शिक्के बनवणारा
The float|बोया|बोया
The launch|लॉन्च|लाँच
The club’s car|क्लब की गाड़ी|क्लबची गाडी
The club’s tempo|क्लब का टेम्पो|क्लबचा टेम्पो
The false block is in the car|नक़ली ठप्पा गाड़ी में है|खोटा ठसा गाडीत आहे
The gap in the line|लाइन में ख़ाली जगह|रांगेतली जागा
Walk away. Slowly|चल दीजिए। धीरे-धीरे|निघा. हळूहळू
Go back and try again|वापस जाकर फिर कोशिश करें|परत जाऊन पुन्हा प्रयत्न करा
Put it in the car|गाड़ी में रखें|गाडीत ठेवा
Take the block out of the car|गाड़ी से ठप्पा निकालें|गाडीतून ठसा काढा
Change a letter|एक अक्षर बदलें|एक अक्षर बदला
Take the helm of the launch  {enter}|लॉन्च का पहिया सँभालें  {enter}|लाँचचं चाक हातात घ्या  {enter}
Climb across|उस पर चढ़ें|तिच्यावर चढा
Pick up {v}|{v} उठाएँ|{v} उचला
Put {v} in the car|{v} गाड़ी में रखें|{v} गाडीत ठेवा
the ledgers|बहीखाते|वह्या
the block|ठप्पा|ठसा
the printing block|छपाई का ठप्पा|छपाईचा ठसा
a crate|एक पेटी|एक पेटी
the other crate|दूसरी पेटी|दुसरी पेटी
the bag|थैली|पिशवी
Lose them|पीछा छुड़ाएँ|त्यांना चुकवा
{n} car|{n} गाड़ी|{n} गाडी
{n} cars|{n} गाड़ियाँ|{n} गाड्या
{n} people|{n} लोग|{n} जण
Clear the yard|आँगन ख़ाली करें|अंगण मोकळं करा
Not so clever after all. Clear the yard|चालाकी नहीं चली। आँगन ख़ाली करें|चलाखी फसली. अंगण मोकळं करा
Break the press  {hit}|मशीन तोड़ें  {hit}|यंत्र मोडा  {hit}
Then break it  {hit}|फिर उसे तोड़ें  {hit}|मग ते मोडा  {hit}
Wait for them|उनका इंतज़ार करें|त्यांची वाट बघा
Lead them to the gate|उन्हें फाटक तक ले चलें|त्यांना फाटकापर्यंत न्या
Catch the launch|लॉन्च को पकड़ें|लाँच गाठा
Stay beside her|उसके साथ-साथ रहें|तिच्या बाजूला राहा
The launch is coming in|लॉन्च आ रही है|लाँच येतेय
Take one of the fast boats at the jetty|जेटी से एक तेज़ नाव लें|धक्क्यावरची एक वेगवान बोट घ्या
Take a fast boat at the jetty|जेटी से एक तेज़ नाव लें|धक्क्यावरची एक वेगवान बोट घ्या
Hide in the line at the picture house|सिनेमा की लाइन में छिपें|सिनेमाच्या रांगेत लपा
Look like a man who wants a ticket|ऐसे दिखें कि टिकट चाहिए|तिकीट हवंय असं दाखवा
Five letters, one at a time|पाँच अक्षर, एक-एक करके|पाच अक्षरं, एकेक करून
Change a letter each time the jaw stands open  {act}|जब मशीन का जबड़ा खुले, एक अक्षर बदलें  {act}|यंत्राचा जबडा उघडला की एक अक्षर बदला  {act}
{n} of {m}|{m} में से {n}|{m} पैकी {n}
Milk for Dagdu|दगडू का दूध|दगडूचं दूध
{n}% still in the can|केन में अभी {n}%|कॅनमध्ये अजून {n}%
Back to the jetty|वापस जेटी पर|परत धक्क्यावर
Shanta, behind the scoreboard|शांता, स्कोरबोर्ड के पीछे|शांता, स्कोअरबोर्डच्या मागे
Shanta whistles: somebody turns round|शांता की सीटी: कोई मुड़ रहा है|शांताची शिट्टी: कोणीतरी वळतंय
The corner where they wait|वह मोड़ जहाँ वे इंतज़ार कर रहे हैं|ते वाट बघतायत तो कोपरा
The right ledger|सही बही|खरी वही
Delivery|डिलीवरी|डिलिव्हरी
Bala’s cousin|बाला का भाई|बाळाचा भाऊ
A new route|नया रास्ता|नवा मार्ग
Department of Compound Interest|चक्रवृद्धि विभाग|चक्रवाढ विभाग
Letters are cut the wrong way round|अक्षर उल्टे काटे जाते हैं|अक्षरं उलटी कोरतात
Three plates|तीन ठप्पे|तीन ठसे
Think|सोचें|विचार करा
Leave|चलें|निघा
A collector and his cousin|वसूली वाला और उसका भाई|वसुलीवाला आणि त्याचा भाऊ
Chakravadh Seth|चक्रवाढ सेठ|चक्रवाढ सेठ
Golu has gone home with the bag|गोलू थैली लेकर घर चला गया|गोलू पिशवी घेऊन घरी गेला
He did not budge. But he has seen how many you are|वह टस से मस नहीं हुआ। पर उसने देख लिया कि आप कितने हैं|तो हलला नाही. पण तुम्ही किती जण आहात ते त्याने पाहिलं
Shanta has a headache now|शांता के सिर में दर्द हो गया|शांताचं डोकं दुखायला लागलं
She went down with everything in her|वह सब कुछ लेकर डूब गई|ती सगळ्यासकट बुडाली
The bag stayed behind|थैली पीछे रह गई|पिशवी मागेच राहिली
The can is empty. The road is very white|केन ख़ाली। सड़क एकदम सफ़ेद|कॅन रिकामा. रस्ता अगदी पांढरा
The car is gone|गाड़ी चली गई|गाडी गेली
The lamp went out. They have turned round|बत्ती बुझ गई। वे लौट गए|दिवा विझला. ते परत फिरले
The launch has gone round the point|लॉन्च मोड़ के पार निकल गई|लाँच टोकापलीकडे निघून गेली
The procession has gone home without you|जुलूस आपके बिना घर चला गया|मिरवणूक तुमच्याशिवाय घरी गेली
They cast off, crates and all|वे पेटियों समेत निकल गए|ते पेट्यांसकट निघून गेले
You left the launch behind|आप लॉन्च पीछे छोड़ आए|तुम्ही लाँच मागे सोडलीत
No sign of Golu today|आज गोलू का कोई पता नहीं|आज गोलूचा पत्ता नाही
One of them needs a mechanic|उनमें से एक को मैकेनिक चाहिए|त्यातल्या एकाला मेकॅनिक हवाय
One of them has lost you|एक ने आपको खो दिया|एकाला तुम्ही सापडत नाही
From the club’s car on: what was in it is still in it|क्लब की गाड़ी से आगे: सामान अब भी उसमें है|क्लबच्या गाडीपासून पुढे: सामान अजून त्यातच आहे
Second innings won|दूसरी पारी की जीत|दुसऱ्या डावातले विजय
Listen|सुनिए|ऐका
Now you|अब आप|आता तुम्ही
That is it|बिल्कुल सही|अगदी बरोबर
Wrong tune|ग़लत धुन|चुकीची धून
Look where it is|देखिए कहाँ है|कुठे आहे ते बघा
Keep your eye on it|नज़र मत हटाइए|नजर हटवू नका
They change places|जगह बदलते हैं|जागा बदलतात
That is the one|वही है|तोच
Not that one|वह नहीं|तो नाही
Left|बायाँ|डावा
Middle|बीच वाला|मधला
Right|दायाँ|उजवा
This one|यह वाला|हा
Give up|छोड़ दें|सोडून द्या
“Open your hand, bhau.”|“हाथ खोलो, भाऊ।”|“हात उघड, भाऊ.”
If you think it is under none of them|अगर लगे कि किसी के नीचे नहीं|कशाखालीच नाही असं वाटलं तर
Three cups|तीन कप|तीन कप
Three empty cups|तीन ख़ाली कप|तीन रिकामे कप
Game {n} of 3 today|आज का खेल: 3 में से {n}|आजचा खेळ: 3 पैकी {n}
Put it down|दाँव रखें|पैसे ठेवा
Not enough money|पैसे कम हैं|पैसे कमी आहेत
Golu’s bag|गोलू की थैली|गोलूची पिशवी
Golu’s round|गोलू का चक्कर|गोलूची फेरी
Golu and the bag|गोलू और थैली|गोलू आणि पिशवी
stall {n} of 3|ठेला {n}/3|गाडी {n}/3
Golu and his cousin|गोलू और उसका भाई|गोलू आणि त्याचा भाऊ
Talk to Golu|गोलू से बात करें|गोलूशी बोला
Pick up the bag|थैली उठाएँ|पिशवी उचला
Give it back to the sellers|बेचने वालों को लौटाएँ|विक्रेत्यांना परत करा
Give back their share|उनका हिस्सा लौटाएँ|त्यांचा वाटा परत द्या
Keep the bag for yourself|थैली ख़ुद रख लें|पिशवी स्वतःकडे ठेवा
Flower seller|फूलवाला|फुलवाला
Vegetable seller|सब्ज़ीवाला|भाजीवाला
Coconut seller|नारियलवाला|नारळवाला
Home again|फिर घर|परत घरी
What people had to leave|लोग जो गिरवी छोड़ गए|लोकांनी गहाण ठेवलेलं
Telephones that will not stop ringing|फ़ोन जो बजते ही रहते हैं|वाजतच राहणारे फोन
Close of play|दिन का खेल ख़त्म|खेळ संपला
For you|आपके|तुमचे
Good|अच्छा|छान
He is looking|वह देख रहा है|तो बघतोय
They wonder|उन्हें शक है|त्यांना शंका आहे
Nobody minds you|किसी का ध्यान नहीं|कोणाचं लक्ष नाही
Professor|प्रोफ़ेसर|प्रोफेसर
Say it|कह दें|बोला
Say nothing|चुप रहें|गप्प राहा
After you|आपके पीछे|तुमच्या मागे
Finish what you are doing first|पहले हाथ का काम पूरा करें|आधी हातातलं काम संपवा
Not yet. First the city has to know you|अभी नहीं। पहले शहर आपको जाने|अजून नाही. आधी शहराला तुमची ओळख होऊ दे
Too loud, and you want to stop?   {call}  say sorry and leave|बहुत हंगामा? रुकना है?   {call}  माफ़ी माँगकर निकलें|फार राडा? थांबायचंय?   {call}  माफी मागून निघा
You said sorry and left. No harm done|माफ़ी माँगी और निकल आए। कोई नुक़सान नहीं|माफी मागून निघालात. काही बिघडलं नाही
You know the tune|धुन याद हो गई|धून पाठ झाली
Dagdu is ready|दगडू तैयार है|दगडू तयार आहे
The coat hangs behind the scoreboard|कोट स्कोरबोर्ड के पीछे टँगा है|कोट स्कोअरबोर्डच्या मागे टांगलाय
The false block is in the club’s car|नक़ली ठप्पा क्लब की गाड़ी में है|खोटा ठसा क्लबच्या गाडीत आहे
The boats are yours to borrow|नावें अब आप ले सकते हैं|बोटी आता तुम्ही नेऊ शकता
Everything is back where it belongs|सब कुछ अपनी जगह लौट आया|सगळं आपापल्या जागी परत आलं
Three people have eaten today because of you|आपकी वजह से आज तीन घरों में खाना बना|तुमच्यामुळे आज तिघांच्या घरी चूल पेटली
Kept. Three sellers know your face now|रख ली। अब तीन दुकानदार आपका चेहरा जानते हैं|ठेवून घेतली. आता तीन विक्रेते तुमचा चेहरा ओळखतात
Once more: {v}|एक बार फिर: {v}|पुन्हा एकदा: {v}
The same plan, from the start|वही योजना, शुरू से|तोच डाव, पहिल्यापासून
They play against crooks only|ये सिर्फ़ बदमाशों से खेलते हैं|हे फक्त बदमाशांशी खेळतात
Matches won behind the board: {n}|बोर्ड के पीछे जीते मुक़ाबले: {n}|बोर्डामागे जिंकलेले सामने: {n}`.split('\n'))
      add(l);
    if (typeof LINES_ !== 'undefined') {
      LINES_.L = null;
      LINES_.m.clear();
    }
    if (typeof TRW !== 'undefined') for (const id of ['khl', 'eko']) if (!TRW.L.includes(id)) TRW.L.push(id);
  }
  /* cups, ball, ledgers with and without their yellow thread, balloons, and the bundle to carry */
  function build() {
    const mesh = f => {
        const g = new GB(900);
        f(g);
        const m = new THREE.Mesh(g.geo(), MAT.kit);
        m.castShadow = m.receiveShadow = true;
        m.visible = false;
        m.layers.set(LAYER_DYN);
        scene.add(m);
        return m;
      },
      cup = g => {
        g.mat(K.brass, 0xffffff, 0.22, 0.9);
        g.lathe(
          0,
          0,
          [
            [0.05, 0],
            [0.0505, 0.006],
            [0.046, 0.045],
            [0.04, 0.085],
            [0.036, 0.092],
            [0.001, 0.094],
          ],
          20,
        );
        g.lathe(
          0,
          0,
          [
            [0.034, 0.088],
            [0.044, 0.045],
            [0.048, 0.002],
          ],
          20,
        );
      },
      book = thread => g => {
        g.mat(K.cotton, 0xa8201c, 0.8);
        g.box(-0.12, 0, -0.17, 0.12, 0.009, 0.17);
        g.box(-0.12, 0.042, -0.17, 0.12, 0.051, 0.17);
        g.box(-0.123, 0, -0.17, -0.114, 0.051, 0.17);
        g.mat(K.carton, [1, 0.95, 0.82], 0.9);
        g.box(-0.114, 0.009, -0.162, 0.112, 0.042, 0.162, 'td');
        g.mat(K.rope, 0xe8dcc0, 0.8);
        g.box(-0.124, -0.001, -0.006, 0.121, 0.053, 0.006);
        void thread;
      };
    CUP.m.cup = [
      mesh(cup),
      mesh(cup),
      mesh(cup),
      mesh(g => {
        g.mat(K.plastic, 0xd8321f, 0.35);
        g.ball(0, 0, 0, 0.02, 0.02, 14, 10, undefined, -1);
      }),
    ];
    CUP.m.book = [
      mesh(book()),
      mesh(book()),
      mesh(book()),
      mesh(g => {
        g.mat(K.cotton, 0xf0b41c, 0.7);
        g.box(0.02, -0.002, -0.171, 0.032, 0.054, 0.171);
        g.lathe(
          0.026,
          0.02,
          [
            [0.001, 0.056],
            [0.016, 0.058],
            [0.018, 0.062],
            [0.001, 0.065],
          ],
          10,
        );
      }),
    ];
    if (WORKS())
      PRESS.m = [
        mesh(g => {
          g.mat(K.paint, 0x23282a, 0.42, 0.45);
          const P = [];
          for (let i = 0; i <= 31; i++) {
            const a = (i / 30) * TAU;
            P.push([0, Math.cos(a) * 0.4, Math.sin(a) * 0.4]);
          }
          g.tube(P, 0.036, 8);
          SETS.disk(g, 0, 0, 0, 0, 0.07, 0.11, 14);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * TAU;
            g.tube(
              [
                [0, Math.cos(a) * 0.06, Math.sin(a) * 0.06],
                [0, Math.cos(a + 0.25) * 0.22, Math.sin(a + 0.25) * 0.22],
                [0, Math.cos(a) * 0.385, Math.sin(a) * 0.385],
              ],
              0.017,
              6,
            );
          }
        }),
        mesh(g => {
          g.mat(K.paint, 0x23282a, 0.42, 0.45);
          g.box(-0.27, 0.22, -0.055, 0.27, 0.54, -0.01);
          for (const s of [-1, 1]) g.box(s * 0.21 - 0.025, -0.02, -0.03, s * 0.21 + 0.025, 0.24, 0.015);
          g.mat(K.carton, [0.98, 0.62, 0.66], 0.9);
          g.box(-0.1, 0.3, -0.06, 0.1, 0.46, -0.055, 'f');
        }),
      ];
    {
      const g = new GB(60);
      g.mat(K.carton, 0xffffff, 0.85);
      for (const s of [1, -1]) {
        const h = 0.045,
          w = 0.075,
          y = s * 0.0008;
        g.quad(
          ...(s > 0
            ? [
                [-h, y, w],
                [h, y, w],
                [h, y, -w],
                [-h, y, -w],
              ]
            : [
                [-h, y, -w],
                [h, y, -w],
                [h, y, w],
                [-h, y, w],
              ]),
        );
      }
      const m = (PAPER.m = new THREE.InstancedMesh(g.geo(), MAT.kit, 110));
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(330).fill(1), 3);
      m.instanceColor.setUsage(THREE.DynamicDrawUsage);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      m.count = 0;
      m.visible = false;
      m.layers.set(LAYER_DYN);
      scene.add(m);
    }
    /* what three people sell on the pavement: flowers, vegetables, green coconuts. Each on its own crate */ const crate = g => {
      g.mat(K.timber, 0xa8824e, 0.8);
      for (const y of [0.02, 0.14, 0.26])
        for (const s of [-1, 1]) {
          g.box(-0.36, y, s * 0.24 - 0.01, 0.36, y + 0.085, s * 0.24 + 0.01);
          g.box(s * 0.36 - 0.01, y, -0.24, s * 0.36 + 0.01, y + 0.085, 0.24);
        }
      g.box(-0.36, 0.3, -0.24, 0.36, 0.315, 0.24, 'd');
    };
    STALL = [
      mesh(g => {
        crate(g);
        const R = RNG(5);
        g.mat(K.coir, 0xb98a56, 0.9);
        g.lathe(
          0,
          0,
          [
            [0.001, 0.322],
            [0.26, 0.322],
            [0.32, 0.43],
            [0.335, 0.44],
            [0.31, 0.435],
            [0.25, 0.35],
            [0.001, 0.35],
          ],
          18,
        );
        for (let i = 0; i < 118; i++) {
          const a = i * 2.3999,
            r = Math.sqrt((i + 0.5) / 118) * 0.285,
            q = ((i * 7) % 118) / 118;
          g.mat(K.flower, r < 0.14 ? 0xf28a1c : Math.floor(((a / TAU) * 4) % 4) & 1 ? 0xf4b81e : q < 0.5 ? 0xf6f0e2 : 0xc8283c, 0.8);
          g.ball(
            Math.sin(a) * r,
            0.405 + 0.095 * Math.cos((r / 0.285) * 1.45) + R.r(-0.006, 0.006),
            Math.cos(a) * r,
            0.036,
            0.03,
            7,
            4,
            undefined,
            0,
          );
        }
        for (let k = 0; k < 4; k++) {
          const x = -0.27 + k * 0.18;
          for (let i = 0; i < 9; i++) {
            g.mat(K.flower, k & 1 ? 0xf28a1c : 0xf6f0e2, 0.8);
            g.ball(x, 0.29 - i * 0.03, 0.258, 0.021, 0.018, 6, 4, undefined, -1);
          }
        }
      }),
      mesh(g => {
        crate(g);
        const R = RNG(9),
          heap = (x, z, c, r, n, l) => {
            for (let i = 0; i < n; i++) {
              const a = i * 2.4,
                q = Math.sqrt(i / n) * 0.155;
              g.mat(K.plain, c, 0.45);
              if (l)
                SETS.tilt(g, x + Math.sin(a) * q, 0.33 + (1 - i / n) * 0.07, z + Math.cos(a) * q, PI / 2, a, 0, g =>
                  g.tube(
                    [
                      [0, -l, 0],
                      [0, 0, 0.008],
                      [0, l, 0],
                    ],
                    r,
                    7,
                  ),
                );
              else g.ball(x + Math.sin(a) * q, 0.335 + r * 0.7 + (1 - i / n) * 0.08, z + Math.cos(a) * q, r, r * 0.9, 9, 6, undefined, -1);
            }
          };
        heap(-0.21, 0.09, 0xc8321f, 0.038, 26);
        heap(0.03, 0.1, 0x5a2a5c, 0.04, 21);
        heap(0.25, 0.08, 0x4f8a2c, 0.015, 30, 0.085);
        heap(-0.13, -0.12, 0xe07a24, 0.017, 26, 0.085);
        heap(0.13, -0.12, 0xd8c8a4, 0.043, 20);
        void R;
      }),
      mesh(g => {
        crate(g);
        const R = RNG(13);
        for (let i = 0; i < 17; i++) {
          const l = i < 10 ? 0 : i < 15 ? 1 : 2,
            n = [10, 5, 2][l],
            j = i - [0, 10, 15][l],
            x = l === 0 ? -0.27 + (j % 5) * 0.135 : l === 1 ? -0.22 + j * 0.11 : -0.06 + j * 0.13,
            z = l === 0 ? -0.1 + ((j / 5) | 0) * 0.19 : l === 1 ? -0.01 : 0;
          g.mat(K.plain, [0x5f8a34, 0x6f9a3c, 0x7f8f3a][R.i(0, 2)], 0.5);
          g.ball(x, 0.395 + l * 0.115, z, 0.08, 0.092, 11, 7, undefined, -1);
          g.mat(K.wood, 0x8a7a4a, 0.8);
          g.cyl(x + 0.008, 0.395 + l * 0.115 + 0.084, z, 0.016, 0.395 + l * 0.115 + 0.104, 0.01, 6);
          void n;
        }
      }),
    ];
    GOODS = [
      mesh(g => SETS.sewing(g)),
      mesh(g => SETS.cycle(g, 0x1f5a3a)),
      mesh(g => {
        g.sub(0, 0, 0, 0);
        SETS.horn(g);
      }),
      mesh(g => ITEMGEO.peti(g)),
    ];
    const b = new GB(700);
    b.mat(K.plain, 0xffffff, 0.18);
    b.ball(0, 0, 0, 0.135, 0.165, 14, 10, undefined, -1);
    b.mat(K.plain, 0xe8e0d0, 0.6);
    b.tube(
      [
        [0, -0.165, 0],
        [0.01, -0.4, 0.01],
        [-0.01, -0.66, 0],
      ],
      0.0022,
      3,
    );
    const m = (BL.m = new THREE.InstancedMesh(b.geo(), MAT.kit, 90));
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(270).fill(1), 3);
    m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.castShadow = true;
    m.count = 0;
    m.visible = false;
    m.layers.set(LAYER_DYN);
    scene.add(m);
  }
  /* something for both hands: nine red ledgers tied with rope */
  /* they have to be known before the game makes its item meshes, and that is before HOOK.load */
  if (typeof buildItems === 'function') {
    const b = buildItems;
    buildItems = function () {
      IT.khata = { n: 'Bundle of ledgers', job: 1, two: 1, dmg: 12, pow: 1.5, m: 7, w2: 0.17, h: 0.34 };
      ITEMGEO.khata = g => {
        const R = RNG(77);
        for (let i = 0; i < 7; i++) {
          g.push();
          g.sub(R.r(-0.01, 0.01), i * 0.049, R.r(-0.01, 0.01), R.r(-0.07, 0.07));
          g.mat(K.cotton, R.b(0.8) ? 0xa8201c : 0x7a1a3a, 0.8);
          g.box(-0.115, 0, -0.165, 0.115, 0.008, 0.165);
          g.box(-0.115, 0.038, -0.165, 0.115, 0.046, 0.165);
          g.box(-0.118, 0, -0.165, -0.11, 0.046, 0.165);
          g.mat(K.carton, [1, 0.95, 0.82], 0.9);
          g.box(-0.11, 0.008, -0.158, 0.108, 0.038, 0.158, 'td');
          g.pop();
        }
        g.mat(K.rope, 0xd8c8a0, 0.8);
        g.box(-0.132, -0.004, -0.01, 0.128, 0.35, 0.01);
        g.box(-0.01, -0.004, -0.18, 0.01, 0.35, 0.18);
        g.lathe(
          0,
          0,
          [
            [0.001, 0.35],
            [0.022, 0.354],
            [0.024, 0.364],
            [0.001, 0.372],
          ],
          8,
        );
      };
      /* a cloth bag with a string, heavy with coins */ IT.thaili = { n: 'Bag of coins', job: 1, dmg: 8, pow: 1.2, m: 3, w2: 0.1, h: 0.24 };
      ITEMGEO.thaili = g => {
        g.mat(K.canvas, 0x8a5a7a, 0.85);
        g.lathe(
          0,
          0,
          [
            [0.001, 0.002],
            [0.075, 0.004],
            [0.108, 0.035],
            [0.112, 0.085],
            [0.092, 0.135],
            [0.05, 0.172],
            [0.03, 0.184],
            [0.034, 0.196],
            [0.06, 0.226],
            [0.068, 0.232],
            [0.052, 0.222],
            [0.02, 0.196],
          ],
          16,
        );
        g.mat(K.rope, 0xe8dcc0, 0.8);
        g.lathe(
          0,
          0,
          [
            [0.034, 0.178],
            [0.04, 0.184],
            [0.034, 0.191],
            [0.028, 0.184],
          ],
          12,
        );
        g.tube(
          [
            [0.036, 0.184, 0],
            [0.075, 0.15, 0.02],
            [0.09, 0.11, 0.035],
          ],
          0.0035,
          4,
        );
        g.mat(K.cotton, 0xe8a41c, 0.85);
        g.box(-0.03, 0.055, 0.1075, 0.034, 0.115, 0.1125, 'b');
      };
      /* the printing block in its box; a crate that rings when you shake it */ IT.block = {
        n: 'Printing block',
        job: 1,
        two: 1,
        dmg: 14,
        pow: 1.8,
        m: 8,
        w2: 0.19,
        h: 0.2,
      };
      ITEMGEO.block = g => {
        g.mat(K.timber, 0x9a7448, 0.7);
        g.box(-0.19, 0, -0.14, 0.19, 0.11, 0.14);
        g.mat(K.brass, 0xffffff, 0.25, 0.85);
        g.box(-0.17, 0.11, -0.12, 0.17, 0.135, 0.12);
        g.mat(K.metal, 0x6a7074, 0.4, 0.8);
        for (let i = 0; i < 9; i++)
          for (let j = 0; j < 3; j++)
            g.box(-0.15 + i * 0.034, 0.135, -0.085 + j * 0.065, -0.128 + i * 0.034, 0.145, -0.05 + j * 0.065, 'd');
        g.mat(K.rope, 0xc8b48a, 0.8);
        for (const s of [-1, 1])
          g.tube(
            [
              [s * 0.19, 0.05, -0.05],
              [s * 0.225, 0.065, 0],
              [s * 0.19, 0.05, 0.05],
            ],
            0.007,
            5,
          );
      };
      IT.peti = { n: 'Crate of telephones', job: 1, two: 1, dmg: 20, pow: 2.6, m: 10, w2: 0.23, h: 0.3 };
      ITEMGEO.peti = g => {
        g.mat(K.timber, 0xb08a58, 0.8);
        g.box(-0.225, 0.012, -0.165, 0.225, 0.275, 0.165);
        g.mat(K.timber, 0x8a6a40, 0.8);
        for (const y of [0.03, 0.13, 0.23])
          for (const s of [-1, 1]) g.box(-0.235, y, s * 0.166 - 0.008, 0.235, y + 0.05, s * 0.166 + 0.008);
        for (const s of [-1, 1])
          for (const e of [-1, 1]) g.box(s * 0.222 - 0.012, 0, e * 0.165 - 0.012, s * 0.222 + 0.012, 0.29, e * 0.165 + 0.012);
        g.mat(K.plain, 0x1f4a6a, 0.6);
        g.box(-0.1, 0.1, 0.175, 0.1, 0.2, 0.177, 'b');
      };
      b();
    };
  }
  /* the one place that says from when on the club plays; the story may put another condition here: KHEL.open = () => ... */
  H.open = () => GAME.mission > 2;
  return Object.assign(H, {
    CREW,
    BIG,
    SETH,
    TOUT,
    SMUG,
    CUP,
    PROC,
    PRESS,
    ECHO,
    LAUNCH,
    echoNote,
    hitBeat,
    hitPress,
    pressAt,
    paper,
    PJ,
    board,
    play,
    cups,
    choose,
    guard,
    sees,
    alarm,
    callCrew,
    hunter,
    chasing,
    settleUp,
    nearBoard,
    balloons,
    jobOf,
    small,
    homeJob,
    cupTable,
    go: go_,
    JW,
  });
})();
