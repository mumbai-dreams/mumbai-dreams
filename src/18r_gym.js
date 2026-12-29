/* ============================================================
   18r  KANKHAR VYAYAMSHALA: training as a game of rhythm. Nine movements (poses in 13g) with the beat in the hands: arrows run towards a ring, a press in time is a clean repetition.
        Four things grow, slowly, and only after a night's sleep: power, breath, legs, balance. Each changes a little of what Arjun can do, and a little of how he looks. Whoever stays
        away for days loses some of it again. The third set for the same muscles on one day brings nothing: rest is also training.
        No numbers to lift, nothing to eat, nobody is laughed at: it is in the rules on the wall
   ============================================================ */
const GYM = (() => {
  const VAL = ['power', 'breath', 'legs', 'balance'],
    VN = { power: ['Power', 'ताकद'], breath: ['Breath', 'दम'], legs: ['Legs', 'पाय'], balance: ['Balance', 'तोल'] },
    zero = () => ({ power: 0, breath: 0, legs: 0, balance: 0 });
  const G = {
    v: zero(),
    due: zero(),
    sore: zero(),
    idle: 0,
    n: {},
    won: {},
    day: 0,
    duelDay: {},
    sunday: -99,
    /* the day of the last tournament */ cups: 0,
    milk: 0,
    salute: -1,
    on: null,
    el: {},
    men: null,
    hang: 0,
    round: null,
    bill: null,
    lh: undefined,
    sack: { x: 0, z: 0, vx: 0, vz: 0, m: null },
  };
  /* something in a moment: counted in game time, so a pause is a pause */ const LATER = [],
    later = (t, f) => LATER.push([t, f]);
  const lv = k => sat(G.v[k] / 100),
    pick = a => a[Math.floor(rng() * a.length)],
    say = (w, t, s) => UI.say(w, t, s),
    S_ = () => SETS.L.find(s => s.n === 'akhara'),
    W = (x, z) => SETS.world(S_(), x, z),
    away_ = (x, z) => hyp(PL.x - x, PL.z - z),
    tr_ = t => (typeof tr === 'function' ? tr(t) : t);

  /* ---------- the nine. T: seconds for one repetition, from the first to the last; at: [when in it, which arrow] (0 left, 1 up, 2 right, 3 down); v: what it is good for ---------- */
  const E = {
    dand: {
      n: 'Dands',
      dev: 'दंड',
      T: [2.9, 2.1],
      reps: 10,
      at: () => [
        [0.3, 3],
        [0.66, 1],
      ],
      v: { power: 0.5, breath: 0.5 },
      spot: [-2.05, -3.15, PI / 2],
      cam: [0.55, 0.95, 3.2, 0.42],
      pit: 1,
      d: 'Down through the arms, chest up, and back over the hips. The oldest exercise in the yard.',
    },
    baithak: {
      n: 'Baithaks',
      dev: 'बैठका',
      T: [2.1, 1.45],
      reps: 14,
      at: () => [
        [0.3, 3],
        [0.74, 1],
      ],
      v: { legs: 0.8, breath: 0.2 },
      spot: [-1.9, -3.2, 0.25],
      cam: [0.9, 1.25, 3.1, 0.85],
      pit: 1,
      d: 'Down on the toes, up with a swing of the arms. The knees do the counting.',
    },
    gada: {
      n: 'The mace',
      dev: 'गदा',
      T: [1.95, 1.45],
      reps: 14,
      at: m => [[0.76, m ? 2 : 0]],
      alt: 1,
      v: { power: 0.7, balance: 0.3 },
      spot: [-2.0, -3.6, 0],
      cam: [1.3, 1.55, 3.4, 1.25],
      pit: 1,
      d: 'Over one shoulder, behind the back, over the other. The mace swings; you only suggest.',
    },
    mudgar: {
      n: 'The clubs',
      dev: 'मुदगर',
      T: [1.3, 0.92],
      reps: 20,
      at: m => [[0.52, m ? 0 : 2]],
      alt: 2,
      v: { power: 0.35, balance: 0.35, breath: 0.3 },
      spot: [-1.5, -2.75, 0],
      cam: [-1.0, 1.5, 2.9, 1.2],
      pit: 1,
      d: 'One in each hand, one circle at a time. They do not always take turns.',
    },
    pole: {
      n: 'The pole',
      dev: 'मल्लखांब',
      v: { balance: 0.9, power: 0.1 },
      spot: [-3.75, -5.35, -PI / 2],
      cam: [1.9, 1.6, 4.4, 1.6],
      d: 'Up, lean back with empty hands, head down, and stand on the top. Keep level, then press up.',
    },
    pull: {
      n: 'Pull-ups',
      dev: 'पुल-अप',
      T: [2.8, 2.3],
      reps: 8,
      at: () => [
        [0.22, 1],
        [0.8, 3],
      ],
      v: { power: 0.8, balance: 0.2 },
      spot: [1.7, -3.05, 0],
      cam: [1.4, 1.5, 3.0, 1.35],
      d: 'Chin over the pipe, and down slowly. The way down counts as well.',
    },
    bench: {
      n: 'The bench',
      dev: 'बाकडं',
      T: [2.6, 2.1],
      reps: 8,
      at: () => [
        [0.36, 3],
        [0.66, 1],
      ],
      v: { power: 0.85, breath: 0.15 },
      spot: [1.45, -4.35, 0],
      cam: [-2.1, 1.35, 1.7, 0.75],
      d: 'A pipe with two cement tins. Nobody knows what they weigh, and nobody asks.',
    },
    rope: {
      n: 'Skipping',
      dev: 'दोरीच्या उड्या',
      T: [0.95, 0.52],
      reps: 40,
      at: () => [[0.27, 1]],
      v: { breath: 0.6, legs: 0.4 },
      spot: [2.35, -1.0, 0],
      cam: [-1.0, 1.2, 3.2, 0.95],
      d: 'One jump for every turn, and the turns get faster.',
    },
    bag: {
      n: 'The sack',
      dev: 'गोणी',
      T: [0.86, 0.58],
      reps: 24,
      at: () => [[0.42, pick([0, 2, 0, 2, 1])]],
      v: { power: 0.5, breath: 0.5 },
      spot: [3.04, -1.55, PI / 2],
      cam: [-1.2, 1.5, 2.6, 1.2],
      d: 'Left, right, and now and then a foot. The sack has no opinion.',
    },
  };
  const ARR = ['←', '↑', '→', '↓'];
  /* ---------- what it changes: a little ---------- */
  const GAIN = {
    hit: () => 1 + 0.18 * lv('power'),
    wind: () => 0.3 * lv('breath'),
    jump: () => 1 + 0.05 * lv('legs'),
    hold: () => 15 + 30 * lv('balance'),
  };
  function train(k, acc, part = 1) {
    const q = E[k],
      out = [];
    for (const v in q.v) {
      const s = G.sore[v],
        g = 3.4 * q.v[v] * part * (0.25 + 0.75 * acc) * Math.max(0, 1 - s) * (1 - G.v[v] / 135);
      G.due[v] = Math.min(9, G.due[v] + g);
      G.sore[v] = Math.min(1, s + 0.42 * q.v[v] * part + 0.04);
      out.push([v, g]);
    }
    G.idle = 0;
    G.n[k] = (G.n[k] || 0) + 1;
    return out;
  }
  /* rest is where it happens: h hours of it, deep when he sleeps */
  function rest(h, deep) {
    let up = 0;
    for (const v of VAL) {
      const d = G.due[v] * (deep ? sat(h / 6) : 1 - Math.pow(0.96, h));
      G.due[v] -= d;
      G.v[v] = Math.min(100, G.v[v] + d);
      up += d;
      G.sore[v] = Math.max(0, G.sore[v] - h * (deep ? 0.16 : 0.035));
    }
    G.idle += h;
    if (G.idle > 96) for (const v of VAL) G.v[v] = Math.max(0, G.v[v] - h * 0.12);
    return up;
  }
  /* the body follows the four numbers, over minutes, so nobody ever sees it move */
  const goal = () => ({
    arm: lv('power') * 0.85 + lv('balance') * 0.15,
    chest: lv('power') * 0.6 + lv('breath') * 0.4,
    waist: lv('breath') * 0.5 + lv('legs') * 0.3 + lv('balance') * 0.2,
    leg: lv('legs'),
  });
  /* how much of it shows on him, 0 to 1. He is a strong man from the first day (the hero of the story), so the yard adds only a little: at 1 the upper arm gets 21 % thicker, which was made for a slimmer figure */
  G.flesh = 0.6;
  const body = now => {
    const g = goal();
    for (const k in g) {
      const u = g[k] * G.flesh;
      EX.BUILD[k] = now ? u : damp(EX.BUILD[k], u, 1 / 200, 0.5);
    }
  };

  /* ============================================================
   A SET: notes on a line, a body that follows the clock
   ============================================================ */
  const WIN = 0.175,
    FINE = 0.085;
  function start(k, o = {}) {
    const q = E[k],
      s = S_();
    if (!s || G.on || PL.on || PL.dead || PL.sea || GAME.fade) return false;
    if (WANTED.stars) {
      say('Vastad', 'Not with the police behind you. They also want to train, but differently.', 3);
      return false;
    }
    if (GAME.active && !o.rival) {
      UI.toast('Finish what you are doing first');
      return false;
    }
    if (PL.item && typeof letGo === 'function') letGo();
    if (typeof armsOff === 'function') armsOff(true);
    for (const p of G.men || [])
      if (p.gym && !MEN[p.gk].own && o.rival !== p && (p.gym.k === k || (q.pit && E[p.gym.k].pit))) makeRoom(p, k);
    const [x, z] = W(q.spot[0], q.spot[1]),
      yaw = s.yaw + q.spot[2],
      A = (G.on = Object.assign(
        {
          k,
          q,
          x,
          z,
          yaw,
          y: s.y + (q.pit ? 0.05 : 0.012),
          t: -2.6,
          f: 0,
          i: 0,
          notes: [],
          rep: [],
          hit: 0,
          fine: 0,
          miss: 0,
          run: 0,
          row: 0,
          w: 0,
          ww: 0,
          end: 0,
          rival: null,
          him: 0,
          cam: 0,
          last: -9,
          ls: 'guard',
          a: 0,
          av: 0,
          u: 0,
          held: 0,
          top: 0,
          held2: false,
        },
        o,
      ));
    if (k !== 'pole') {
      let t = 0,
        m = 0;
      for (let i = 0; i < (o.reps || q.reps); i++) {
        const n = o.reps || q.reps,
          T = lerp(q.T[0], q.T[1], i / Math.max(1, n - 1));
        m = q.alt === 2 ? (rng() < 0.68 ? 1 - m : m) : q.alt ? i & 1 : 0;
        A.rep.push([t, T, m]);
        for (const [u, d] of q.at(m)) A.notes.push({ t: t + u * T, d, i, h: 0 });
        t += T;
      }
      A.len = t;
    }
    if (o.rival) {
      const p = o.rival,
        off = RIVAL[k] || [0, -1.35];
      p.gym = null;
      p.duel = A;
      const [X, Z] = W(q.spot[0] + off[0], q.spot[1] + off[1]);
      A.rx = X;
      A.rz = Z;
      Object.assign(p, { brain: rivalBrain, ex: { k, u: 0, m: 0, w: 0, f: 0 } });
      for (const n of A.notes) n.r = rng() < o.skill * 0.55 ? 2 : rng() < o.skill ? 1 : 0;
    }
    PL.vx = PL.vz = 0;
    PL.act = null;
    PL.block = false;
    PL.mo = { k: 'gym', t: 0, step: stepHim };
    G.el.box.classList.add('on');
    document.body.classList.add('gy');
    G.el.t.textContent = q.n;
    G.el.s.textContent = '';
    G.el.q.innerHTML = glyph('leave') + ' ' + esc(tr_('Stop'));
    G.el.box.classList.toggle('bal', k === 'pole');
    for (const c of G.el.ch) c.style.opacity = 0;
    if (!G.n[k] && !o.rival)
      UI.hint(
        k === 'pole'
          ? 'Keep level with left and right. When the ring is full, press up'
          : k === 'rope'
            ? 'Press up for every jump, when the arrow is in the ring'
            : 'Press each arrow when it is in the ring',
      );
    SND.jingle('start');
    return true;
  }
  const RIVAL = { dand: [0, -1.5], baithak: [-1.5, 0], gada: [-1.5, 1.2], mudgar: [-1.9, 0], rope: [-1.3, 0] };
  /* his own clock during a set; walking code calls it instead of the legs */
  function stepHim(dt) {
    const A = G.on,
      p = PL.person;
    if (!A) {
      PL.mo = null;
      return;
    }
    /* first he walks over to the place, like anybody would */ if (!A.here) {
      const dx = A.x - PL.x,
        dz = A.z - PL.z,
        d = hyp(dx, dz);
      A.go = (A.go || 0) + dt;
      if ((d > 0.1 || (A.rival && hyp(A.rival.x - A.rx, A.rival.z - A.rz) > 0.15)) && A.go < 6 && !A.end) {
        if (d <= 0.1) {
          PL.yaw = dampA(PL.yaw, A.yaw, 6, dt);
          PL.sp = p.sp = 0;
          p.st = 'idle';
          return;
        }
        const v = Math.min(2.3, 0.7 + d * 2.2),
          a = Math.atan2(dx, dz),
          k = Math.min(1, (v * dt) / d);
        PL.x += dx * k;
        PL.z += dz * k;
        PL.yaw = dampA(PL.yaw, a, 9, dt);
        PL.y = damp(PL.y, floorAt(PL.x, PL.z, PL.y, 0.3), 14, dt);
        PL.sp = p.sp = v;
        PL.vx = PL.vz = 0;
        p.st = 'walk';
        return;
      }
      if (A.q.pit && G.salute !== G.day && !A.rival && !A.end) {
        /* the first of the day: a hand to the earth, then to the forehead */ A.sal = (A.sal || 0) + dt / 2.3;
        const e = (p.ex = p.ex || {});
        Object.assign(e, { k: 'salute', u: Math.min(1, A.sal), m: 0, w: 0, f: sat(A.sal * 6) });
        PL.x = damp(PL.x, A.x, 6, dt);
        PL.z = damp(PL.z, A.z, 6, dt);
        PL.yaw = dampA(PL.yaw, S_().yaw, 7, dt);
        PL.y = damp(PL.y, A.y, 9, dt);
        PL.sp = p.sp = 0;
        p.st = 'gym';
        if (A.sal < 1) return;
        G.salute = G.day;
      }
      A.here = 1;
    }
    A.t += dt;
    A.f = Math.min(1, A.f + (dt / 0.5) * (A.end ? -1.4 : 1));
    if (A.end) {
      A.end += dt;
      if (A.f <= 0 || A.end > 1.2) {
        finish();
        return;
      }
    }
    PL.x = damp(PL.x, A.x, 9, dt);
    PL.z = damp(PL.z, A.z, 9, dt);
    PL.yaw = dampA(PL.yaw, A.yaw, 9, dt);
    PL.y = damp(PL.y, A.y, 9, dt);
    PL.sp = 0;
    PL.vx = PL.vz = PL.vy = 0;
    PL.air = false;
    PL.st = Math.min(100, PL.st + dt * 6);
    A.w *= Math.exp(-2.6 * dt);
    const e = (p.ex = p.ex || { k: '', u: 0, m: 0, w: 0, f: 0 });
    if (A.k === 'pole') {
      poleStep(A, dt, e);
      p.st = 'gym';
      return;
    }
    if (A.k === 'bag') {
      const d = A.t - A.last;
      p.st = d >= 0 && d < 0.42 ? A.ls : 'guard';
      p.at = d < 0.42 ? d : A.t % 9;
      if (!A.end) judge(A);
      return;
    }
    let i = A.i;
    while (i < A.rep.length - 1 && A.t >= A.rep[i + 1][0]) i++;
    A.i = i;
    const r = A.rep[i],
      u = A.t < 0 ? (A.k === 'rope' ? 0.77 : 0) : A.end ? A.eu : (A.t - r[0]) / r[1];
    if (!A.end) A.eu = u % 1;
    e.k = A.k;
    e.u = u >= 1 ? (A.k === 'rope' ? u % 1 : 1) : Math.max(0, u);
    e.m = r[2];
    e.w = A.w * Math.sin(A.t * 11);
    e.f = smooth(0, 1, A.f);
    p.st = 'gym';
    p.sp = 0;
    if (!A.end) judge(A);
  }
  /* time runs past the notes */
  function judge(A) {
    for (const n of A.notes) {
      if (n.t > A.t) break;
      if (!n.tick) {
        n.tick = 1;
        SND.step(0.28);
        if (n.r !== undefined) {
          A.him += n.r;
          if (!n.r && A.rival && A.rival.ex) A.rival.wob = 1;
        }
      }
      if (!n.h && A.t - n.t > WIN) missed(A, n);
    }
    if (A.t > A.len + 0.15) {
      A.end = 0.01;
      A.done = 1;
    }
  }
  function missed(A, n) {
    n.h = -1;
    A.miss++;
    A.run++;
    A.row = 0;
    A.w = 1;
    SND.clank(0.14);
    rumble(0.35, 0, 90);
    flash('late', 'Too late');
    if (A.run === 3) coach('miss');
    if (A.run >= 5 && !A.rival) {
      A.end = 0.01;
      A.tired = 1;
    }
    if (A.k === 'rope') {
      /* the rope catches on his toes: everything waits a moment */ for (const r of A.rep) if (r[0] > A.t - 0.1) r[0] += 0.55;
      for (const q of A.notes) if (!q.h) q.t += 0.55;
      A.len += 0.55;
    }
  }
  function press(d) {
    const A = G.on;
    if (!A || A.end) return;
    if (A.k === 'pole') {
      if (d === 1) poleUp(A);
      return;
    }
    if (A.t < -0.4) return;
    let b = null;
    for (const n of A.notes) if (!n.h && Math.abs(n.t - A.t) < WIN + 0.03 && (!b || Math.abs(n.t - A.t) < Math.abs(b.t - A.t))) b = n;
    if (!b) {
      const n = A.notes.find(n => !n.h);
      if (n && n.t - A.t < 0.5) {
        flash('late', 'Too early');
        A.row = 0;
        A.w = Math.max(A.w, 0.4);
      }
      return;
    }
    if (b.d !== d && !(A.k === 'rope')) {
      missed(A, b);
      flash('late', 'Wrong way');
      return;
    }
    const e = Math.abs(b.t - A.t),
      f = e < FINE;
    b.h = f ? 2 : 1;
    A.hit++;
    A.run = 0;
    if (f) {
      A.fine++;
      A.row++;
    } else A.row = 0;
    flash(f ? 'fine' : 'good', f ? 'In time!' : 'Good');
    SND.thud(f ? 0.42 : 0.26);
    rumble(0, f ? 0.42 : 0.2, 45);
    if (f && A.row % 4 === 0) {
      SND.jingle('blip');
      if (A.row === 8) coach('good');
    }
    if (A.k === 'bag') {
      A.last = A.t;
      A.ls = d === 1 ? 'kick' : d ? 'punchR' : 'punchL';
      PL.person.at = 0;
      const a = A.yaw + (d === 1 ? 0 : d ? 0.5 : -0.5),
        i = d === 1 ? 2.6 : 1.7;
      later(0.11, () => {
        G.sack.vx += Math.sin(a) * i;
        G.sack.vz += Math.cos(a) * i;
        SND.thud(0.6);
      });
    }
    if (A.k === 'rope') SND.step(0.5);
  }
  const SAY = {
    good: [
      'Shabaash! The earth is clapping.',
      'Like a clock. A good clock, not the one at the station.',
      'Again like that, and again, for ten years.',
    ],
    miss: ['Breathe. The earth is not going anywhere.', 'Don’t fight it. Listen to it.', 'My first week I fell over standing still.'],
    tired: ['Enough. Sit. Even the pole rests at night.', 'Stop there. Tomorrow the arms will thank you, not today.'],
  };
  let coachT = 0;
  const coach = k => {
    if (GAME.t < coachT) return;
    coachT = GAME.t + 7;
    say('Vastad', pick(SAY[k]), 2.8);
  };
  function flash(c, t) {
    const e = G.el.w;
    e.textContent = t;
    e.className = '';
    void e.offsetWidth;
    e.className = c;
  }
  function finish() {
    const A = G.on;
    if (!A) return;
    G.on = null;
    if (PL.mo && PL.mo.k === 'gym') PL.mo = null;
    PL.person.st = 'idle';
    if (A.k === 'pole' && A.fall) {
      PL.y = A.y;
    }
    if (typeof armsOff === 'function') armsOff(false);
    G.el.box.classList.remove('on');
    document.body.classList.remove('gy');
    CAM.snap = true;
    CAM.yaw = PL.yaw + 0.3;
    const p = A.rival;
    if (p) {
      p.duel = null;
      p.st = 'idle';
      p.brain = gymBrain;
      p.wait = 6;
    }
    if (A.quit) return;
    settle_(A);
  }
  function stop(why) {
    const A = G.on;
    if (!A) return false;
    if (A.end) return true;
    A.end = 0.01;
    if (!A.done && A.i < 3 && A.hit < 4 && !(A.top > 1)) A.quit = 1;
    A.stop = why || 1;
    return true;
  }

  /* ---------- the pole: a level in the body, seven holds ---------- */
  const HOLDS = ['Hands on the wood', 'On the pole', 'Higher', 'Empty hands', 'Head down', 'Up again', 'On the top', 'Hands together'];
  function poleStep(A, dt, e) {
    const hold = Math.floor(A.u + 1e-6),
      mv = A.to !== undefined;
    if (A.end) {
      e.f = smooth(0, 1, A.f);
      e.k = 'pole';
      e.u = A.u;
      e.w = A.a * 0.4;
      return;
    }
    if (A.slip || A.down) {
      /* down again: in good order, or because the pole was oiled this morning */ const u0 = A.u,
        k = A.slip ? 3.4 : 1.7;
      A.u -= dt * k;
      if (u0 > 5 && A.u <= 5) A.u = 2 - (5 - A.u);
      if (A.u <= 0) {
        A.u = 0;
        A.end = 0.01;
        if (A.slip) {
          A.fall = 1;
          SND.thud(0.8);
          shake(0.2);
        }
      }
      e.k = 'pole';
      e.u = A.u;
      e.w = A.slip ? Math.sin(A.t * 14) * 0.5 : 0;
      e.f = smooth(0, 1, A.f);
      return;
    }
    if (mv) {
      A.u = Math.min(A.to, A.u + dt * (A.to === 6 ? 0.75 : 1.0));
      if (A.u >= A.to) {
        A.u = A.to;
        A.to = undefined;
        A.top = Math.max(A.top, A.u);
        A.held = 0;
        SND.thud(0.3);
        if (A.u >= 7) {
          A.done = 1;
          coach('good');
          say('Everybody', 'Waah! Waah!', 2);
          SND.jingle('win');
        }
      }
    } else {
      const h = A.u,
        hard =
          /* ordinary hands reach the top every second time at first, nearly always once they have learned it */ [
            0, 0.55, 0.95, 1.35, 1.5, 1.05, 1.8, 1.45,
          ][hold] *
          (1 - 0.35 * lv('balance')),
        inp = clamp((KEY.KeyD || KEY.ArrowRight ? 1 : 0) - (KEY.KeyA || KEY.ArrowLeft ? 1 : 0) + (PAD.on ? A.pad || 0 : 0), -1, 1);
      A.av += (A.a * 2.4 * hard + Math.sin(A.t * 1.7 + hold * 2) * 0.7 * hard + Math.sin(A.t * 3.9) * 0.32 * hard - inp * 3.1) * dt;
      A.av *= Math.exp(-1.1 * dt);
      A.a += A.av * dt;
      if (h < 1) A.a = damp(A.a, 0, 6, dt);
      if (Math.abs(A.a) < 0.55) A.held = Math.min(1, A.held + dt / (h < 1 ? 0.5 : h === 7 ? 2.4 : 1.7));
      else A.held = Math.max(0, A.held - dt * 0.4);
      if (Math.abs(A.a) > 1) {
        A.slip = 0.01;
        A.miss++;
        SND.shout(PL.person);
        say('Arjun', 'Oh oh oh oh!', 1.4);
        flash('late', 'Slipping!');
      }
      if (h === 7 && A.held >= 1) A.down = 1;
    }
    e.k = 'pole';
    e.u = A.u;
    e.m = 0;
    e.w = A.a * 0.55;
    e.f = smooth(0, 1, A.f);
  }
  function poleUp(A) {
    if (A.to !== undefined || A.slip || A.down || A.u >= 7) return;
    if (A.held < 1) {
      flash('late', 'Hold it first');
      A.av += (rng() - 0.5) * 0.8;
      return;
    }
    A.to = Math.floor(A.u + 1e-6) + 1;
    A.a *= 0.4;
    A.av *= 0.3;
    flash('fine', HOLDS[A.to]);
    SND.step(0.6);
  }

  /* ---------- what a set was worth ---------- */
  function settle_(A) {
    const k = A.k,
      q = A.q,
      tot = k === 'pole' ? 7 : A.notes.length,
      acc = k === 'pole' ? sat(A.top / 7) : (A.fine + 0.62 * (A.hit - A.fine)) / tot,
      part = k === 'pole' ? sat(0.25 + A.top / 7) : sat((A.done ? A.rep.length : A.i + 1) / A.rep.length),
      sore = Math.max(...Object.keys(q.v).map(v => G.sore[v]));
    const L = train(k, acc, part);
    if (A.done && k !== 'pole') G.best = Object.assign(G.best || {}, { [k]: Math.max((G.best || {})[k] || 0, Math.round(acc * 100)) });
    if (A.tired) coach('tired');
    let duel = null;
    if (A.rival) {
      const you = A.fine * 2 + (A.hit - A.fine),
        him = A.notes.reduce((a, n) => a + (n.r || 0), 0);
      duel = { you, him, won: you > him || (you === him && A.fine > 0), nm: A.rnm };
    }
    G.bill = { A, L, acc, sore, duel, t: 0.5 };
    saveSoon();
  }
  const bar = v => {
    const a = G.v[v],
      d = G.due[v];
    return `<tr><td>${esc(tr_(VN[v][0]))}</td><td class="b"><i style="width:${a.toFixed(1)}%"></i><u style="left:${a.toFixed(1)}%;width:${Math.min(100 - a, d).toFixed(1)}%"></u></td><td>${Math.round(a)}</td></tr>`;
  };
  const table = () => '<table class="gyt">' + VAL.map(bar).join('') + '</table>';
  function showBill() {
    const b = G.bill,
      A = b.A,
      q = A.q,
      w = b.duel;
    G.bill = null;
    let line;
    if (w)
      line = w.won
        ? pick(['Again tomorrow! I was only warming up. For a year.', 'You breathe like a buffalo. That is a compliment.'])
        : pick(['Good! Very good! Come tomorrow, I need the company.', 'Close. The rope noticed.']);
    else
      line =
        b.sore > 0.8
          ? 'These muscles have worked enough today. Now sleep on it. Rest is also training.'
          : A.k === 'pole' && A.fall
            ? 'Everybody slides down. The question is who climbs up again.'
            : b.acc > 0.85
              ? pick(SAY.good)
              : b.acc > 0.5
                ? 'Good. Not pretty, but good. The earth has seen worse.'
                : 'Slowly. First the time, then the strength.';
    if (w && w.won) duelWon(A);
    const D = G.round;
    openPanel({
      title: q.n,
      dev: q.dev,
      sub: w
        ? 'You ' + w.you + '  ·  ' + w.nm + ' ' + w.him
        : A.k === 'pole'
          ? HOLDS[Math.floor(A.top + 1e-6)]
          : A.hit + ' of ' + A.notes.length + ' in time',
      who: w ? w.nm : 'Vastad',
      line,
      page:
        table() +
        `<p class="gyp">${esc(tr_(D ? D.w.filter(Boolean).length + ' of 3 won so far' : b.sore > 0.8 ? 'Enough for these muscles today' : 'What you earned today grows while you sleep'))}</p>`,
      back: D && D.i < 3 ? 'Next round' : 'Good',
      noItem: 1,
      light: 0.5,
      cam: () => camAt(PL.x, PL.y + 1.15, PL.z, PL.yaw + 0.55, 2.9, 0.06, 0.32, 40),
      close: () => {
        if (G.round) nextRound(w && w.won);
      },
    });
  }

  /* ============================================================
   THE PEOPLE OF THE YARD
   ============================================================ */
  const MEN = {
    vastad: { n: 'Vastad', role: 'ajoba', at: [-0.55, -1.15, 0.35], x: { size: 0.97 } },
    bhima: {
      n: 'Bhima',
      role: 'labour',
      look: R => {
        const o = someone(R, 'm', 'ganjis', {
          shirt: srgb('#ece6d6'),
          pant: srgb('#3a3a3a'),
          head: 'h_poln',
          fat: 0.95,
          size: 1.11,
          beard: 3,
        });
        o.g = [['lungi_half', srgb('#a8261c'), srgb('#efe6d8'), 'cotton'], ['calf_m']];
        return o;
      },
      does: ['baithak', 'gada', 'mudgar'],
      at: [-3.2, -3.0, 0.3],
    },
    rinku: { n: 'Rinku', role: 'joggerF', x: { size: 0.95 }, own: 1, does: ['rope'], at: [1.05, -1.0, 0], home: [1.05, -1.0, 0] },
    bunty: { n: 'Bunty', role: 'jogger', does: ['pull', 'bench'], at: [2.9, -3.7, -0.6] },
  };
  const nm = p => MEN[p.gk].n,
    SETN = { baithak: 12, gada: 10, mudgar: 14, pull: 7, bench: 6, rope: 46 };
  function lounge() {
    const s = S_();
    if (!s) return;
    const d = away_(s.x, s.z),
      open = DAY.h > 5.2 && DAY.h < 22.8;
    if (d < 95 && open && !G.men)
      G.men = Object.entries(MEN).map(([k, c], i) => {
        const [x, z] = W(c.at[0], c.at[1]),
          p = extra(x, z, s.yaw + c.at[2], { stay: 1, role: ROLE[c.role] ? c.role : 'man' });
        if (c.look) {
          p.o = c.look(RNG(1931 + i));
          p.o.ty0 = p.o.ty;
          p.wear = null;
        }
        if (c.x) for (const q in c.x) p.o[q] = q === 'shirt' ? srgb(c.x[q]) : c.x[q];
        p.o.prop = p.o.hold = p.o.bag = p.o.umb = p.o.ball = null;
        p.o.phone = 0;
        p.o.hs = null;
        if (k === 'vastad') p.o.hs = 'back';
        p.gk = k;
        p.gym = null;
        p.wait = 1 + i * 1.7;
        p.di = i;
        p.y = s.y + 0.012;
        p.hold = false;
        p.brain = gymBrain;
        return p;
      });
    else if (G.men && (d > 125 || (!open && d > 45))) {
      if (G.on && G.on.rival) return;
      for (const p of G.men) {
        p.gone = true;
        p.keep = false;
      }
      G.men = null;
    }
  }
  const taken = (k, me) =>
    MEN[me.gk].own
      ? false
      : (G.on && (G.on.k === k || (G.on.q.pit && E[k].pit))) ||
        (G.men || []).some(p => p !== me && p.gym && (p.gym.k === k || (E[k].pit && E[p.gym.k].pit)));
  /* they train too: a set, a breather, the next thing that is free */
  function gymBrain(p, dt) {
    if (p.st === 'down') {
      pedAI(p, dt);
      return;
    }
    if (p.stun > 0) {
      p.stun -= dt;
      if (!p.told) {
        p.told = 1;
        say(nm(p), 'Oye! Keep it in the pit!', 2.4);
      }
      return;
    }
    p.told = 0;
    p.sp = 0;
    const c = MEN[p.gk],
      s = S_();
    if (!s) return;
    const near = away_(p.x, p.z) < 3.2,
      q = p.gym;
    if (q) {
      const e = p.ex,
        x = E[q.k],
        T = lerp(x.T[0], x.T[1], 0.4) * (p.gk === 'rinku' ? 0.62 : 1.05);
      q.t += dt;
      q.f = Math.min(1, q.f + (dt / 0.55) * (q.off ? -1.4 : 1));
      let u = q.t / T;
      if (u >= q.n && !q.off) q.off = 1;
      if (q.off) u = q.eu ?? (q.eu = u % 1);
      const i = Math.floor(u);
      e.k = q.k;
      e.u = u - i;
      e.m = x.alt ? i & 1 : 0;
      e.w = 0;
      e.f = smooth(0, 1, q.f);
      p.st = 'gym';
      p.x = damp(p.x, q.x, 8, dt);
      p.z = damp(p.z, q.z, 8, dt);
      p.yaw = dampA(p.yaw, q.yaw, 8, dt);
      p.y = q.y;
      if (q.off && q.f <= 0) {
        p.gym = null;
        p.st = 'idle';
        p.wait = 7 + rng() * 9;
      }
      return;
    }
    p.wait -= dt;
    const h = p.go || W(c.at[0], c.at[1]),
      d = hyp(h[0] - p.x, h[1] - p.z);
    if (d > 0.3) {
      GAADI.step_(p, h[0], h[1], 1.2, dt, 0.25);
      p.y = floorAt(p.x, p.z, s.y + 0.02, 0.3);
      if ((p.stk = (p.stk || 0) + dt) > 9) {
        p.x = h[0];
        p.z = h[1];
        p.stk = 0;
      }
      return;
    }
    p.stk = 0;
    p.st = near && p.wait > 0 ? 'listen' : 'idle';
    if (near) p.yaw = dampA(p.yaw, Math.atan2(PL.x - p.x, PL.z - p.z), 4, dt);
    else p.yaw = dampA(p.yaw, s.yaw + c.at[2], 3, dt);
    if (p.wait > 0 || !c.does || (near && away_(p.x, p.z) < 1.7)) return;
    if (p.go) {
      const k = p.next;
      if (taken(k, p)) {
        p.go = null;
        p.wait = 5;
        return;
      }
      const x = E[k],
        o = p.gk === 'rinku' ? c.home : x.spot;
      p.gym = { k, t: 0, f: 0, n: SETN[k] || 8, x: h[0], z: h[1], yaw: s.yaw + o[2], y: s.y + (x.pit ? 0.05 : 0.012) };
      p.ex = { k, u: 0, m: 0, w: 0, f: 0 };
      p.go = null;
    } else {
      const L = c.does.filter(k => !taken(k, p));
      if (!L.length) {
        p.wait = 4;
        return;
      }
      const k = (p.next = L[(p.di = (p.di || 0) + 1) % L.length]),
        o = p.gk === 'rinku' ? c.home : E[k].spot;
      p.go = W(o[0] + (p.gk === 'bhima' ? -1.0 : 0), o[1] + (p.gk === 'bhima' ? -0.9 : 0));
    }
  }
  function makeRoom(p, k) {
    p.gym.off = 1;
    p.go = null;
    p.wait = 14;
    say(nm(p), pick(['Come, come. I was only dusting it.', 'All yours. I have kept it warm.']), 2.2);
    void k;
  }
  /* side by side with him: the same clock, his own mistakes */
  function rivalBrain(p, dt) {
    const A = p.duel,
      e = p.ex;
    if (!A || !G.on || p.st === 'down') {
      p.brain = gymBrain;
      p.duel = null;
      if (p.st !== 'down') p.st = 'idle';
      return;
    }
    if (!A.here) {
      const dx = A.rx - p.x,
        dz = A.rz - p.z,
        d = hyp(dx, dz),
        v = Math.min(2.5, 0.7 + d * 2.2);
      if (d > 0.1) {
        const k = Math.min(1, (v * dt) / d);
        p.x += dx * k;
        p.z += dz * k;
        p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
        p.sp = v;
        p.st = 'walk';
      } else {
        p.sp = 0;
        p.st = 'idle';
        p.yaw = dampA(p.yaw, A.yaw, 6, dt);
      }
      p.y = floorAt(p.x, p.z, p.y, 0.3);
      return;
    }
    p.x = damp(p.x, A.rx, 9, dt);
    p.z = damp(p.z, A.rz, 9, dt);
    p.yaw = dampA(p.yaw, A.yaw, 9, dt);
    p.y = A.y;
    const r = A.rep[A.i],
      u = A.t < 0 ? (A.k === 'rope' ? 0.77 : 0) : (A.t - r[0]) / r[1];
    p.wob = (p.wob || 0) * Math.exp(-2.6 * dt);
    e.k = A.k;
    e.u = u >= 1 ? (A.k === 'rope' ? u % 1 : 1) : Math.max(0, u);
    e.m = r[2];
    e.w = p.wob * Math.sin(A.t * 11);
    e.f = smooth(0, 1, A.f);
    p.st = 'gym';
    p.sp = 0;
  }

  /* ---------- a word with Vastad, a contest, a small tournament ---------- */
  const VS = {
    baithak: ['bhima', 'Bhima', 0.84, 'Baithaks against Bhima', 'He has legs like the pillars of the flyover.'],
    gada: ['bhima', 'Bhima', 0.78, 'The mace against Bhima', 'He talks to his mace. Sometimes it answers.'],
    rope: ['rinku', 'Rinku', 0.86, 'Skipping against Rinku', 'Champion of three districts and one ferry.'],
    dand: ['bhima', 'Bhima', 0.74, 'Dands against Bhima', 'His beard touches the earth before his chest does.'],
  };
  function duel(k, skill) {
    const v = VS[k],
      p = (G.men || []).find(p => p.gk === v[0]);
    if (!p || p.st === 'down') {
      UI.toast('He is not here just now');
      return false;
    }
    if (p.gym) p.gym = null;
    return start(k, { rival: p, rnm: v[1], skill: skill ?? v[2], reps: k === 'rope' ? 34 : k === 'dand' ? 8 : 12 });
  }
  function duelWon(A) {
    if (G.round) return;
    const k = A.k;
    G.won[k] = (G.won[k] || 0) + 1;
    if (G.duelDay[k] !== G.day) {
      G.duelDay[k] = G.day;
      if (G.won[k] === 1) {
        respect(3);
        earn('Won a round of sugarcane juice', 60);
      } else respect(1);
    }
  }
  const DANGAL = [
      ['baithak', 0.8],
      ['rope', 0.84],
      ['gada', 0.82],
    ],
    dangalOpen = () => G.day - G.sunday >= 7;
  function dangal() {
    G.sunday = G.day;
    G.round = { i: 0, w: [] };
    saveSoon();
    UI.banner('दंगल', 'The Sunday tournament  ·  three rounds');
    say('Vastad', 'Three rounds. Who wins two takes the brass mace. Who loses two takes a glass of milk. Both are good.', 5);
    later(2.6, () => G.round && nextRound());
  }
  function nextRound(won) {
    const D = G.round;
    if (!D) return;
    if (won !== undefined) {
      D.w.push(!!won);
    }
    if (D.i >= 3) {
      endDangal();
      return;
    }
    const [k, s] = DANGAL[D.i++];
    later(0.5, () => {
      if (G.round === D && !duel(k, s)) {
        G.round = null;
        UI.toast('The tournament is put off');
        G.sunday = -99;
      }
    });
  }
  function endDangal() {
    const D = G.round,
      w = D.w.filter(Boolean).length;
    G.round = null;
    if (w >= 2) {
      G.cups++;
      respect(6);
      earn('The brass mace of the Kankhar tournament', 600);
      UI.banner('शाब्बास!', 'The brass mace is yours  ·  ' + w + ' of 3');
      SND.jingle('win');
      for (const p of G.men || [])
        if (!p.gym) {
          p.st = 'cheer';
        }
      say('Vastad', 'It hangs on the wall under your name. Nobody will steal it: nobody can lift it.', 4.5);
    } else {
      UI.banner('दंगल', w + ' of 3. There is always another Sunday');
      say('Vastad', 'You lost on your feet. That is how one learns to win.', 4);
      G.sore.power = Math.max(0, G.sore.power - 0.2);
    }
    saveSoon();
  }
  function talk() {
    const s = S_(),
      p = (G.men || []).find(p => p.gk === 'vastad');
    if (!s || !p) return;
    const wk = VAL.slice().sort((a, b) => G.v[a] + G.sore[a] * 60 - G.v[b] - G.sore[b] * 60)[0],
      tip = {
        power: 'Today the mace or the bench. The arms are rested.',
        breath: 'Take the rope. The breath is the first thing to come and the first to go.',
        legs: 'Baithaks today. Everything stands on the legs, also the head.',
        balance: 'The pole is oiled. Balance is only courage that sits still.',
      }[wk],
      sore = VAL.every(v => G.sore[v] > 0.7);
    openPanel({
      title: 'Vastad',
      dev: 'वस्ताद',
      sub: 'Kankhar Vyayamshala',
      who: 'Vastad',
      line: sore
        ? 'Enough for today. Go, eat, sleep. What you did here grows at night.'
        : G.n.dand || G.n.rope || G.n.baithak
          ? tip
          : 'First salute the earth. Then ask it for something.',
      verb: 'Choose',
      back: 'Leave',
      noItem: 1,
      light: 0.6,
      cam: () => GAADI.camTwo(p),
      bars: () => VAL.map(v => [tr_(VN[v][0]), sat(G.v[v] / 100), sat((G.v[v] + G.due[v]) / 100)]),
      tabs: [
        {
          n: 'Advice',
          rows: () =>
            [
              ['power', 'Hits a little harder'],
              ['breath', 'Sprints a little longer'],
              ['legs', 'Jumps a little higher'],
              ['balance', 'Hangs on a ledge a little longer'],
            ].map(([v, t]) => ({
              n: VN[v][0],
              s: G.sore[v] > 0.85 ? 'rested tomorrow' : t,
              pic: 'dumbb',
              p: null,
              d:
                {
                  power: 'The mace, the bench, pull-ups, the sack.',
                  breath: 'Skipping, dands, the sack.',
                  legs: 'Baithaks and skipping.',
                  balance: 'The pole, and the clubs.',
                }[v] + ' Yellow is yours. Green was earned today and comes with sleep.',
              buy: () => undefined,
            })),
        },
        {
          n: 'Friendly rivals',
          rows: () =>
            Object.entries(VS).map(([k, v]) => ({
              n: v[3],
              s: G.won[k] ? 'Won ' + G.won[k] + (G.won[k] === 1 ? ' time' : ' times') : 'Not won yet',
              pic: 'dumbb',
              p: null,
              d: v[4] + ' The same exercise side by side; who keeps time better wins.',
              buy: () => {
                closePanel();
                later(0.25, () => duel(k));
                return undefined;
              },
            })),
        },
        {
          n: 'The tournament',
          rows: () => [
            {
              n: 'The brass mace',
              s: dangalOpen() ? 'Today' : 'Again in ' + (7 - G.day + G.sunday) + ' days',
              pic: 'dumbb',
              p: null,
              off: () => (dangalOpen() ? '' : 'Once a week is enough'),
              d: 'Baithaks against Bhima, skipping against Rinku, and the mace. Two rounds out of three. No fee, no betting, one glass of milk for everybody.',
              buy: () => {
                closePanel();
                dangal();
                return undefined;
              },
            },
          ],
        },
        {
          n: 'Milk',
          rows: () => [
            {
              n: 'A glass of milk with almonds',
              s: 'Arms and legs recover sooner',
              pic: 'lassi',
              p: 10,
              d: 'Twice a day. The third glass is only thirst.',
              off: () => (G.milk >= 2 ? 'Two a day' : ''),
              buy: () => {
                G.milk++;
                for (const v of VAL) G.sore[v] = Math.max(0, G.sore[v] - 0.16);
                PL.st = 100;
                PL.hp = Math.min(100, PL.hp + 6);
                saveSoon();
                return 'Milk is not free. Smiles are.';
              },
            },
          ],
        },
      ],
    });
  }
  /* the pit has four things to do, everything else is what it looks like */
  function pitPanel() {
    const s = S_();
    openPanel({
      title: 'The pit',
      dev: 'आखाडा',
      sub: 'Red earth, sieved this morning',
      who: 'Vastad',
      line: 'Touch the earth, then your forehead. Now begin.',
      verb: 'Begin',
      back: 'Leave',
      noItem: 1,
      light: 0.8,
      cam: () => {
        const [x, z] = W(-2.0, -3.6);
        return camAt(x, s.y + 0.9, z, s.yaw + 0.5, 5.6, 0.18, 0.3, 42);
      },
      rows: ['dand', 'baithak', 'gada', 'mudgar'].map(k => {
        const q = E[k];
        return {
          n: q.n,
          s:
            Object.keys(q.v)
              .map(v => tr_(VN[v][0]))
              .join('  ·  ') + (Object.keys(q.v).every(v => G.sore[v] > 0.85) ? '  ·  ' + tr_('rested tomorrow') : ''),
          pic: 'dumbb',
          p: null,
          d: q.d + ((G.best || {})[k] ? '  Best: ' + G.best[k] + '%.' : ''),
          buy: () => {
            closePanel();
            later(0.2, () => start(k));
            return undefined;
          },
        };
      }),
    });
  }
  function near() {
    const s = S_();
    if (!s || PL.on || G.on || PL.mo || PL.sea || SIDE.on || GAME.active || away_(s.x, s.z) > 11) return null;
    const dx = PL.x - s.x,
      dz = PL.z - s.z,
      x = dx * s.c - dz * s.s,
      z = dx * s.s + dz * s.c,
      at = (a, b, r) => hyp(x - a, z - b) < r;
    const v = (G.men || []).find(p => p.gk === 'vastad');
    if (v && away_(v.x, v.z) < 1.7) return { txt: 'Talk to Vastad', fn: talk };
    for (const [k, a, b, r] of [
      ['pole', -3.75, -5.35, 1.25],
      ['bench', 1.45, -4.3, 1.0],
      ['pull', 1.7, -2.9, 0.95],
      ['rope', 2.35, -1.0, 0.75],
      ['bag', 3.45, -1.55, 0.8],
    ])
      if (at(a, b, r))
        return {
          txt: { pole: 'Climb the pole', bench: 'Lie down on the bench', pull: 'Pull-ups', rope: 'Skipping', bag: 'The sack' }[k],
          fn: () => start(k),
        };
    if (x > -4.6 && x < 0.3 && z > -6.4 && z < -1.7) return { txt: 'Train in the pit', fn: pitPanel };
    return null;
  }

  /* ============================================================
   THE LINE OF ARROWS, THE LEVEL, THE CAMERA, THE THINGS IN HANDS
   ============================================================ */
  {
    const st = document.createElement('style');
    st.textContent = `#gyl{left:50%;bottom:44px;width:560px;margin-left:-280px;height:104px;opacity:0;visibility:hidden;transform:translateY(14px);transition:.18s;color:#fff3d6}#gyl.on{opacity:1;visibility:visible;transform:none}#gyl .h{display:flex;justify-content:space-between;align-items:baseline;font-size:15px;padding:0 6px 5px}#gyl .h b{font-size:20px}#gyl .h i{font-style:normal;opacity:.8;font-size:14px}#gyl .l{position:relative;height:62px;background:linear-gradient(90deg,#14110de8 78%,#14110d00);border-radius:32px 0 0 32px;overflow:hidden}#gyl .g{position:absolute;left:22px;top:5px;width:52px;height:52px;box-sizing:border-box;border:4px solid #ffd23c;border-radius:50%;box-shadow:0 0 0 3px #14110d}#gyl .c{position:absolute;left:-26px;top:7px;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;font:700 27px/1 "Khand",sans-serif;background:#fff3d6;color:#14110d;will-change:transform;opacity:0}#gyl .c.o{background:#2f8a52;color:#fff}#gyl .c.x{background:#a8321f;color:#fff}
#gyw{left:50%;bottom:162px;width:300px;margin-left:-150px;text-align:center;font-weight:700;font-size:25px;opacity:0;text-shadow:0 2px 4px #000}#gyw.fine{color:#ffd23c;animation:gyw .6s}#gyw.good{color:#9fe0a4;animation:gyw .6s}#gyw.late{color:#ff9f88;animation:gyw .7s}@keyframes gyw{0%{opacity:0;transform:scale(.8)}20%{opacity:1;transform:scale(1.08)}70%{opacity:1;transform:none}100%{opacity:0}}
#gyl .v{display:none;position:absolute;left:0;right:0;top:0;bottom:0}#gyl.bal .v{display:block}#gyl.bal .g,#gyl.bal .c{display:none}#gyl.bal .l{border-radius:32px;background:#14110de8}#gyl .v s{position:absolute;top:23px;height:16px;left:12%;right:12%;border-radius:8px;background:linear-gradient(90deg,#a8321f,#d8a03a 22%,#2f8a52 34%,#2f8a52 66%,#d8a03a 78%,#a8321f);text-decoration:none}#gyl .v i{position:absolute;top:13px;width:8px;height:36px;margin-left:-4px;border-radius:4px;background:#fff3d6;box-shadow:0 0 0 3px #14110d;left:50%}#gyl .v u{position:absolute;left:12%;bottom:5px;height:6px;border-radius:3px;background:#ffd23c;width:0}
body.gy #obj,body.gy #act,body.gy #act2,body.gy #act3{opacity:0!important}.gyt{width:100%;border-collapse:collapse;font-size:17px;margin:2px 0 6px}.gyt td{padding:7px 4px}.gyt td:last-child{text-align:right;font-weight:700;width:44px}.gyt .b{position:relative;width:58%}.gyt .b:before{content:"";position:absolute;left:4px;right:4px;top:50%;height:10px;margin-top:-5px;border-radius:5px;background:#fff2}.gyt .b i,.gyt .b u{position:absolute;top:50%;height:10px;margin-top:-5px;border-radius:5px;margin-left:4px}.gyt .b i{left:0;background:#ffd23c}.gyt .b u{background:#ffd23c66}.gyp{font-size:14.5px;opacity:.85;margin:4px 0}`;
    document.head.appendChild(st);
  }
  function drawLine() {
    const A = G.on,
      L = G.el;
    if (!A) return;
    if (A.k === 'pole') {
      L.nd.style.left = 50 + clamp(A.a, -1.05, 1.05) * 38 + '%';
      L.fl.style.width = A.held * 76 + '%';
      const h = HOLDS[Math.floor((A.to ?? A.u) + 1e-6)];
      if (h !== A.hs) {
        A.hs = h;
        L.s.textContent = tr_(h);
      }
      return;
    }
    let k = 0;
    for (const n of A.notes) {
      const x = (n.t - A.t) * 168;
      if (x < -60 || k >= L.ch.length) {
        if (x < -60) continue;
        break;
      }
      if (x > 560) break;
      const c = L.ch[k++];
      if (c._d !== n.d) {
        c._d = n.d;
        c.textContent = ARR[n.d];
      }
      const cl = n.h > 0 ? 'c o' : n.h < 0 ? 'c x' : 'c';
      if (c.className !== cl) c.className = cl;
      c.style.opacity = x < 0 ? (n.h > 0 ? Math.max(0, 1 + x / 30) : Math.max(0, 1 + x / 60)) : 1;
      c.style.transform = `translateX(${(50 + x).toFixed(1)}px)`;
    }
    for (; k < L.ch.length; k++) if (L.ch[k].style.opacity !== '0') L.ch[k].style.opacity = 0;
    const t =
      A.t < 0
        ? String(Math.ceil(-A.t))
        : A.rival
          ? tr_('You') + ' ' + (A.fine * 2 + A.hit - A.fine) + '  ·  ' + A.rnm + ' ' + A.him
          : Math.min(A.rep.length, A.i + 1) + ' / ' + A.rep.length;
    if (t !== A.hs) {
      A.hs = t;
      L.s.textContent = t;
    }
  }
  /* arrows from the keys, at the moment they go down; a stick counts when it leaves the middle */
  const KD = { KeyA: 0, ArrowLeft: 0, KeyW: 1, ArrowUp: 1, Space: 1, KeyD: 2, ArrowRight: 2, KeyS: 3, ArrowDown: 3 };
  HOOK.key.unshift(c => {
    const A = G.on;
    if (!A || PANEL.on) return false;
    if (c === 'Escape' || c === 'KeyF' || c === 'Backspace') return stop();
    if (KD[c] !== undefined) {
      press(KD[c]);
      return true;
    }
    return ['KeyE', 'KeyQ', 'KeyG', 'KeyH', 'KeyI', 'KeyM', 'KeyR', 'Tab', 'KeyC'].includes(c);
  });
  {
    const f = GAME.onFail;
    GAME.onFail = w => {
      if (G.on) {
        G.on.quit = 1;
        finish();
      }
      G.round = null;
      f && f(w);
    };
  }
  HOOK.act.push(Object.assign(() => near(), { first: true }));
  let slow = 0;
  HOOK.sim.push(dt => {
    for (let i = LATER.length - 1; i >= 0; i--) if ((LATER[i][0] -= dt) <= 0) LATER.splice(i, 1)[0][1]();
    if (G.on && (PL.dead || PL.on || PL.sea || !PL.mo || PL.mo.k !== 'gym')) {
      G.on.quit = 1;
      finish();
    }
    if (G.bill && !G.on && (G.bill.t -= dt) < 0 && !PANEL.on && !GAME.fade) showBill();
    /* what the body has learned */ const st = PL.st,
      d = st - (G.ls ?? st);
    if (d < 0 && !PL.on && PL.sp > 3) PL.st = st - d * GAIN.wind();
    G.ls = PL.st;
    if (PL.air && !G.j && PL.vy > 3) {
      G.j = 1;
      PL.vy *= GAIN.jump();
    } else if (!PL.air) G.j = 0;
    if (PL.mo && PL.person.st === 'dangle') {
      const m = GAIN.hold();
      G.hang += dt;
      if (G.hang > m * 0.72 && !G.ht) {
        G.ht = 1;
        UI.toast('Your fingers are getting tired');
      }
      if (G.hang > m) {
        PL.mo.down = true;
        G.hang = 0;
      }
    } else if (!PL.mo && !PL.air) {
      G.hang = Math.max(0, G.hang - dt * 3);
      if (!G.hang) G.ht = 0;
    }
    /* the sack on its chain */ const q = G.sack;
    q.vx += -q.x * 9.2 * dt;
    q.vz += -q.z * 9.2 * dt;
    const f = Math.exp(-1.5 * dt);
    q.vx *= f;
    q.vz *= f;
    q.x = clamp(q.x + q.vx * dt, -0.5, 0.5);
    q.z = clamp(q.z + q.vz * dt, -0.5, 0.5);
    if ((slow -= dt) < 0) {
      slow = 0.5;
      lounge();
      body();
      const h = DAY.h;
      if (G.lh !== undefined) {
        let p = h - G.lh;
        if (p < -12) {
          p += 24;
          G.day++;
          G.milk = 0;
        }
        if (p > 0 && p < 12) rest(Math.min(p, 1.5), false);
      }
      G.lh = h;
    }
  });
  /* a night, or an hour on somebody's bench */
  {
    const pt = passTime;
    passTime = function (h) {
      pt(h);
      const u = rest(h, true);
      G.lh = DAY.h;
      if (h >= 3) {
        if (DAY.h < h) {
          G.day++;
          G.milk = 0;
        }
        body(1);
        if (u > 0.8) later(3.6, () => UI.toast('You slept on it, and it grew'));
      }
    };
  }
  {
    const d = deal;
    deal = function (what, cost, ...a) {
      const r = d(what, cost, ...a);
      if (cost > 0 && r && r.ok !== false && /\bchai\b/i.test(what || '')) for (const v of VAL) G.sore[v] = Math.max(0, G.sore[v] - 0.05);
      return r;
    };
  }
  {
    const s = strike;
    strike = function (a) {
      const d = a.dmg;
      if (d) a.dmg = d * GAIN.hit();
      try {
        s(a);
      } finally {
        a.dmg = d;
      }
    };
  }
  /* the stick */ {
    const ri = readInput;
    readInput = function (dt) {
      ri(dt);
      const A = G.on;
      if (!A) return;
      const x = IN.mx,
        y = IN.my,
        m = Math.max(Math.abs(x), Math.abs(y));
      A.pad = PAD.on ? clamp(x + PAD.b[15] - PAD.b[14], -1, 1) : 0;
      if (PAD.on) {
        if (m < 0.4) A.held2 = false;
        else if (m > 0.7 && !A.held2) {
          A.held2 = true;
          press(Math.abs(x) > Math.abs(y) ? (x < 0 ? 0 : 2) : y > 0 ? 1 : 3);
        }
      }
      IN.mx = IN.my = 0;
      IN.run = false;
    };
  }
  {
    const at = attack;
    attack = function () {
      if (!G.on) at();
    };
  }
  /* a controller: the D-pad plays the arrows like the stick, circle stops as the screen says, and nothing else gets through. Wrapped when all files are there, so that it stands in front of phone, wheel and talk */
  HOOK.load.push(() => {
    const pp = padPlay;
    padPlay = function () {
      const h = PAD.hit;
      if (!G.on || PANEL.on || h[btnOf('pause')]) return pp();
      if (h[1] || h[3]) {
        stop();
        return;
      }
      for (const [b, d] of [
        [14, 0],
        [12, 1],
        [15, 2],
        [13, 3],
      ])
        if (h[b]) press(d);
    };
  });
  /* somebody has put a camera on the wall */
  {
    const uc = updateCamera,
      L = [0, 0, 0],
      P = [0, 0, 0];
    updateCamera = function (dt) {
      const A = G.on;
      if (!A || PANEL.on) {
        uc(dt);
        return;
      }
      const [cx, cy, cz, ty] = A.q.cam,
        s = S_();
      let tx = A.q.spot[0],
        tz = A.q.spot[1],
        y = ty,
        X = tx + cx,
        Z = tz + cz,
        Y = cy;
      if (A.rival) {
        const o = RIVAL[A.k] || [0, 0];
        tx += o[0] / 2;
        tz += o[1] / 2;
        X = tx + cx * 1.1;
        Z = tz + cz * 1.35;
        Y += 0.2;
      }
      if (A.k === 'pole') {
        const h = EX.X.pole.at(A.u)[1];
        tx += 0.5;
        X = tx + 1.5;
        Z = tz + 4.5;
        y = damp(L[1] || h, 0.35 + h * 0.82, 3, dt);
        Y = 0.9 + h * 0.55;
      }
      const t = W(tx, tz),
        p = W(X, Z),
        a = [t[0], s.y + y, t[1]],
        b = [p[0], s.y + Y, p[1]],
        k = A.cam ? 4 : 99;
      A.cam = 1;
      for (let i = 0; i < 3; i++) {
        L[i] = damp(L[i], a[i], k, dt);
        P[i] = damp(P[i], b[i], k, dt);
      }
      MOUSE.dx = MOUSE.dy = 0;
      camera.position.set(...P);
      camera.lookAt(...L);
      if (Math.abs(camera.fov - 44) > 0.1) {
        camera.fov = CAM.fov = 44;
        camera.updateProjectionMatrix();
      }
      CAM.snap = true;
    };
  }
  HOOK.draw.push(() => {
    drawLine();
    const s = S_(),
      q = G.sack;
    if (!s || !q.m) return;
    if (q.m.visible !== !!s.on) q.m.visible = !!s.on;
    if (G.trophy) G.trophy.visible = !!s.on && G.cups > 0;
    if (!s.on) return;
    const [x, z] = W(4.02, -1.55);
    q.m.position.set(x, s.y + 2.33, z);
    _e1.set(-q.z, s.yaw, q.x, 'XZY');
    q.m.quaternion.setFromEuler(_e1);
    q.m.updateMatrixWorld();
    const b = G.bar;
    if (b) {
      const u = (G.on && G.on.k === 'bench') || (G.men || []).some(p => p.gym && p.gym.k === 'bench');
      b.visible = !u;
    }
  });
  /* maces, clubs, bar and rope follow the hands of whoever is posed this frame */
  const INST = {};
  {
    const pb = peopleBegin;
    peopleBegin = function () {
      pb();
      for (const k in INST) INST[k].n = 0;
    };
    const pe = peopleEnd;
    peopleEnd = function () {
      pe();
      for (const k in INST) {
        const q = INST[k];
        q.m.count = q.n;
        q.m.visible = q.n > 0;
        if (q.n) q.m.instanceMatrix.needsUpdate = true;
      }
    };
    const ca = carry;
    carry = function (c, d) {
      ca(c, d);
      if (c.st === 'gym' && c.ex)
        EX.props(c, (k, m) => {
          const q = INST[k];
          if (q && q.n < 6) q.m.setMatrixAt(q.n++, m);
        });
    };
  }
  HOOK.load.push(async () => {
    const b = document.createElement('div');
    b.id = 'gyl';
    b.innerHTML =
      '<div class="h"><b></b><i></i><span></span></div><div class="l"><div class="g"></div>' +
      '<div class="c"></div>'.repeat(9) +
      '<div class="v"><s></s><i></i><u></u></div></div>';
    const w = document.createElement('div');
    w.id = 'gyw';
    $('hud').appendChild(b);
    $('hud').appendChild(w);
    G.el = {
      box: b,
      w,
      t: b.querySelector('.h b'),
      s: b.querySelector('.h span'),
      q: b.querySelector('.h i'),
      ch: [...b.querySelectorAll('.c')],
      nd: b.querySelector('.v i'),
      fl: b.querySelector('.v u'),
    };
    const s = S_();
    if (!s) return;
    EX.X.pull.BAR = 2.2 - 0.012;
    for (const k in EX.GEO) {
      const g = new GB(1600);
      EX.GEO[k](g);
      const m = new THREE.InstancedMesh(g.geo(), MAT.kit, 6);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.castShadow = true;
      m.frustumCulled = false;
      m.count = 0;
      m.visible = false;
      m.layers.set(LAYER_DYN);
      scene.add(m);
      INST[k] = { m, n: 0 };
    }
    const one = (f, dyn) => {
      const g = new GB(1600);
      f(g);
      const m = new THREE.Mesh(g.geo(), MAT.kit);
      m.castShadow = m.receiveShadow = true;
      m.visible = false;
      if (dyn) m.layers.set(LAYER_DYN);
      scene.add(m);
      return m;
    };
    /* a sack of canvas, stitched, patched, full of old cloth and sand, on a chain */ G.sack.m = one(g => {
      g.mat(K.metal, 0x8a8f94, 0.4, 0.7);
      for (let i = 0; i < 7; i++) {
        const y = -0.02 - i * 0.042,
          P = [];
        for (let k = 0; k <= 8; k++) {
          const a = (k / 8) * TAU;
          P.push(i & 1 ? [Math.cos(a) * 0.014, y + Math.sin(a) * 0.026, 0] : [0, y + Math.sin(a) * 0.026, Math.cos(a) * 0.014]);
        }
        g.tube(P, 0.0045, 4);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.4;
        g.tube(
          [
            [0, -0.31, 0],
            [Math.sin(a) * 0.15, -0.46, Math.cos(a) * 0.15],
          ],
          0.006,
          4,
        );
      }
      g.mat(K.canvas, 0xb09a70, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.001, -1.62],
          [0.1, -1.615],
          [0.158, -1.57],
          [0.176, -1.4],
          [0.178, -1.05],
          [0.17, -0.72],
          [0.162, -0.52],
          [0.15, -0.462],
          [0.1, -0.45],
          [0.001, -0.445],
        ],
        20,
      );
      g.mat(K.leather, 0x4a2c1a, 0.6);
      for (const y of [-0.5, -1.0, -1.52]) {
        const r = y > -0.6 ? 0.1625 : y > -1.2 ? 0.1795 : 0.1735;
        g.lathe(
          0,
          0,
          [
            [r, y - 0.022],
            [r + 0.003, y - 0.018],
            [r + 0.003, y + 0.018],
            [r, y + 0.022],
          ],
          20,
        );
      }
      g.mat(K.canvas, 0x7a3a2a, 0.85);
      g.push();
      g.sub(0, 0, 0, 0.3);
      g.sheet(
        6,
        4,
        (u, v) => {
          const a = (u - 0.5) * 0.9;
          return [Math.sin(a) * 0.1805, -0.72 - v * 0.2, Math.cos(a) * 0.1805];
        },
        (u, v) => [u * 0.2, v * 0.2],
      );
      g.pop();
    }, 1);
    /* the bar rests in its forks; the brass mace waits for a name */ const put = (m, x, y, z, a) => {
      const [X, Z] = W(x, z);
      m.position.set(X, s.y + y, Z);
      m.rotation.y = s.yaw + a;
      m.updateMatrixWorld();
      return m;
    };
    G.bar = put(
      one(g => EX.GEO.bar(g), 1),
      1.45,
      1.045,
      -5.02,
      0,
    );
    G.trophy = put(
      one(g => {
        SETS.tilt(g, 0, 0, 0, 0, 0, -1.18, g => {
          g.mat(K.brass, 0xffffff, 0.22, 0.92);
          g.cyl(0, -0.42, 0, 0.017, 0.4, 0.017, 10);
          g.lathe(
            0,
            0,
            [
              [0.001, 0.37],
              [0.045, 0.39],
              [0.085, 0.44],
              [0.105, 0.51],
              [0.098, 0.58],
              [0.07, 0.64],
              [0.03, 0.675],
              [0.014, 0.7],
              [0.001, 0.72],
            ],
            20,
          );
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU;
            g.ball(Math.sin(a) * 0.088, 0.545, Math.cos(a) * 0.088, 0.022, 0.03, 8, 6, undefined, -1);
          }
          g.lathe(
            0,
            0,
            [
              [0.001, -0.45],
              [0.022, -0.445],
              [0.026, -0.43],
              [0.017, -0.41],
            ],
            10,
          );
        });
        g.mat(K.paint, 0x7a1420, 0.6);
        g.box(-0.36, -0.26, -0.03, 0.36, -0.16, -0.012);
        g.mat(K.brass, 0xffffff, 0.3, 0.8);
        g.box(-0.22, -0.235, -0.012, 0.22, -0.185, -0.008, 'b');
      }, 1),
      -1.55,
      1.36,
      -6.73,
      0,
    );
    if (typeof SPOTK !== 'undefined') {
      SPOTK.gym = {
        n: 'Kankhar Vyayamshala',
        d: 'कणखर व्यायामशाळा',
        c: '#e8703a',
        i: 'M3 10h2V8h2.500v3h9V8H19v2h2v4h-2v2h-2.500v-3h-9v3H5v-2H3z',
        tip: 'An akhara with a pit of red earth and a street gym under one roof. Training is a game of rhythm',
      };
      const [x, z] = W(0, 1.2);
      spotAdd('gym', x, z, 'Kankhar Vyayamshala');
    }
    STATX.push(() =>
      VAL.some(v => G.v[v] >= 1) ? ['Power, breath, legs, balance', VAL.map(v => Math.round(G.v[v])).join('  ·  ')] : null,
    );
    MAIL.push([
      'gym',
      () => G.open(),
      'Vastad',
      'Arjun, in this pit you learned to fall, and to stand up again. Five years, and not one visit. Kankhar Vyayamshala, near Opera House, where it always was. No fee. Bring your own back.',
    ]);
    body(1);
    if (typeof WORDS_ !== 'undefined') words();
  });
  HOOK.save.gym = {
    get: () => ({
      v: G.v,
      due: G.due,
      sore: G.sore,
      idle: G.idle,
      n: G.n,
      won: G.won,
      day: G.day,
      dd: G.duelDay,
      dangal: G.sunday,
      cups: G.cups,
      milk: G.milk,
      best: G.best || {},
      sal: G.salute,
    }),
    set: s => {
      s = s || {};
      for (const k of ['v', 'due', 'sore']) G[k] = Object.assign(zero(), s[k]);
      G.idle = s.idle || 0;
      G.n = s.n || {};
      G.won = s.won || {};
      G.day = s.day || 0;
      G.duelDay = s.dd || {};
      G.sunday = s.dangal ?? -99;
      G.cups = s.cups || 0;
      G.milk = s.milk || 0;
      G.salute = s.sal ?? -1;
      G.best = s.best || {};
      G.round = G.bill = null;
      G.lh = undefined;
      if (G.on) {
        G.on.quit = 1;
        finish();
      }
      body(1);
    },
  };
  function words() {
    const add = (l, q = l.split('|')) => {
      if (q.length === 3 && !WORDS_[q[0]]) WORDS_[q[0]] = [q[1], q[2]];
    };
    for (const l of `Kankhar Vyayamshala|कणखर व्यायामशाला|कणखर व्यायामशाळा
Power|ताक़त|ताकद
Breath|दम|दम
Legs|टाँगें|पाय
Balance|संतुलन|तोल
Dands|दंड|दंड
Baithaks|बैठक|बैठका
The mace|गदा|गदा
The clubs|मुगदर|मुदगर
The pole|मल्लखंब|मल्लखांब
Pull-ups|पुल-अप|पुल-अप
The bench|बेंच|बाकडं
Skipping|रस्सी कूद|दोरीच्या उड्या
The sack|बोरी|गोणी
The pit|अखाड़ा|आखाडा
Red earth, sieved this morning|लाल मिट्टी, आज सुबह छानी हुई|लाल माती, आज सकाळी चाळलेली
Train in the pit|अखाड़े में कसरत करें|आखाड्यात व्यायाम करा
Climb the pole|मल्लखंब पर चढ़ें|मल्लखांबावर चढा
Lie down on the bench|बेंच पर लेटें|बाकड्यावर झोपा
Talk to Vastad|उस्ताद से बात करें|वस्तादांशी बोला
Vastad|उस्ताद|वस्ताद
How you stand|आप कहाँ हैं|तुम्ही कुठे आहात
Friendly rivals|दोस्ताना मुक़ाबला|मैत्रीची चुरस
The tournament|दंगल|दंगल
Milk|दूध|दूध
The brass mace|पीतल की गदा|पितळी गदा
A glass of milk with almonds|बादाम वाला दूध|बदाम घातलेलं दूध
Arms and legs recover sooner|हाथ-पैर जल्दी सँभलते हैं|हातपाय लवकर सावरतात
Two a day|दिन में दो|दिवसाला दोन
Once a week is enough|हफ़्ते में एक बार काफ़ी है|आठवड्यातून एकदा पुरे
Today|आज|आज
Again in {n} days|{n} दिन बाद फिर|{n} दिवसांनी पुन्हा
Baithaks against Bhima|भीमा के साथ बैठक|भीमासोबत बैठका
The mace against Bhima|भीमा के साथ गदा|भीमासोबत गदा
Skipping against Rinku|रिंकू के साथ रस्सी कूद|रिंकूसोबत दोरीच्या उड्या
Dands against Bhima|भीमा के साथ दंड|भीमासोबत दंड
Not won yet|अभी जीता नहीं|अजून जिंकलं नाही
Begin|शुरू करें|सुरू करा
Next round|अगला दौर|पुढची फेरी
In time!|सही ताल!|अचूक ताल!
Too late|देर हो गई|उशीर झाला
Too early|जल्दी कर दी|घाई झाली
Wrong way|ग़लत तरफ़|चुकीची बाजू
Hold it first|पहले सँभलें|आधी स्थिर व्हा
Slipping!|फिसले!|घसरलात!
Hands on the wood|लकड़ी पर हाथ|लाकडावर हात
On the pole|खंभे पर|खांबावर
Higher|और ऊपर|अजून वर
Empty hands|हाथ छोड़कर|हात सोडून
Head down|सिर नीचे|डोकं खाली
Up again|फिर ऊपर|पुन्हा वर
On the top|चोटी पर|टोकावर
Hands together|हाथ जोड़कर|हात जोडून
{n} of {m} in time|{m} में से {n} ताल पर|{m} पैकी {n} तालात
rested tomorrow|कल तक आराम|उद्यापर्यंत आराम
What you earned today grows while you sleep|आज की मेहनत नींद में रंग लाती है|आजची मेहनत झोपेत रंग आणते
Enough for these muscles today|इन पेशियों के लिए आज इतना काफ़ी|या स्नायूंना आज एवढं पुरे
Advice|सलाह|सल्ला
Hits a little harder|वार थोड़ा भारी|फटका थोडा जोरात
Sprints a little longer|थोड़ी लंबी दौड़|थोडी लांब धाव
Jumps a little higher|थोड़ी ऊँची छलाँग|थोडी उंच उडी
Hangs on a ledge a little longer|छज्जे पर थोड़ा ज़्यादा लटके|कठड्याला थोडा जास्त वेळ लटके
You slept on it, and it grew|नींद ली और ताक़त बढ़ी|झोप झाली आणि ताकद वाढली
Your fingers are getting tired|उँगलियाँ थक रही हैं|बोटं दमतायत
Press each arrow when it is in the ring|हर तीर को घेरे में आते ही दबाएँ|प्रत्येक बाण वर्तुळात आला की दाबा
Press up for every jump, when the arrow is in the ring|हर कूद पर, तीर घेरे में आते ही ऊपर दबाएँ|प्रत्येक उडीला, बाण वर्तुळात आला की वर दाबा
Keep level with left and right. When the ring is full, press up|बाएँ-दाएँ से संतुलन रखें। पट्टी भरते ही ऊपर दबाएँ|डावी-उजवीकडे तोल सांभाळा. पट्टी भरली की वर दाबा
Stop|बस|थांबा
You {n}|आप {n}|तुम्ही {n}
Bhima {n}|भीमा {n}|भीमा {n}
Rinku {n}|रिंकू {n}|रिंकू {n}
Bhima|भीमा|भीमा
Rinku|रिंकू|रिंकू
Bunty|बंटी|बंटी
He is not here just now|वह अभी यहाँ नहीं है|तो आत्ता इथे नाही
The tournament is put off|दंगल टल गया|दंगल पुढे ढकललं
{n} of 3 won so far|अब तक 3 में से {n} जीते|आतापर्यंत 3 पैकी {n} जिंकले
Won {n} time|{n} बार जीते|{n} वेळा जिंकलात
Won {n} times|{n} बार जीते|{n} वेळा जिंकलात
Touch the earth, then your forehead. Now begin.|मिट्टी छुएँ, फिर माथा। अब शुरू।|माती कपाळाला लावा. आता सुरू.
You|आप|तुम्ही`.split('\n'))
      add(l);
    if (typeof LINES_ !== 'undefined') {
      LINES_.L = null;
      LINES_.m.clear();
    }
    if (typeof TRW !== 'undefined') for (const id of ['gyl', 'gyw']) if (!TRW.L.includes(id)) TRW.L.push(id);
  }
  /* when Vastad writes; the yard itself is always open. The story may change it: GYM.open = () => ... */
  G.open = () => GAME.mission > 3;
  return Object.assign(G, {
    E,
    K: GAIN,
    W,
    poleUp,
    LATER,
    VAL,
    VS,
    start,
    stop,
    press,
    train,
    rest,
    body,
    lounge,
    talk,
    pitPanel,
    duel,
    dangal,
    near,
    table,
    goal,
    HOLDS,
    showBill,
  });
})();
