/* ============================================================
   18m0  ACT I, "The City Doesn't Wait": what the missions M01 to M05 share (the weather of a mission, the garage GRJ, the borrowed car,
         messages, talk on the road) and the first of them. M01 LAST STOP, HOME: the local in the rain, Imran's car, a farewell, a key,
         an old man who pays for a house that never existed, and the first crossed-out address in his father's ledger.
   Of a scene, place() and end() carry the story; run() only carries the pictures and may be replaced by a later file
   ============================================================ */
const ACTI = { tug: 0, was: null, old: null, acts: {}, t: 0 };
const tx3 = L => SUBS.tx(L),
  sayName = id => CAST[id].name[SUBS.li] || CAST[id].name[0];

/* ---------- the weather and the hour belong to the mission until it is over; into the save goes the weather from before ---------- */
ACTI.sky = function (rain, h) {
  if (!this.rain) this.rain = { auto: WX.auto, target: WX.target };
  WX.auto = false;
  WX.target = rain;
  if (Math.abs(WX.rain - rain) > 0.45) WX.rain = rain;
  if (rain > 0.2) GU.uWet.value = 1;
  if (h !== undefined) {
    setHour(h);
    MIS.day(h);
  }
};
ACTI.skyOff = function () {
  const w = this.rain;
  if (!w) return;
  this.rain = null;
  WX.auto = w.auto;
  if (w.auto) WX.t = Math.min(WX.t || 50, 50);
  else WX.target = w.target;
};
HOOK.load.push(() => {
  if (typeof SV === 'undefined' || !SV.text) return;
  const f = SV.text;
  SV.text = function (...a) {
    const w = ACTI.rain;
    if (!w) return f.apply(this, a);
    const o = [WX.auto, WX.target];
    WX.auto = w.auto;
    WX.target = w.auto ? 0 : w.target;
    try {
      return f.apply(this, a);
    } finally {
      [WX.auto, WX.target] = o;
    }
  };
});

/* ---------- Rathod Motors (09f, 18w) as the story sees it. GRJ.at(place) = [x, y, z, yaw].
   Without those files the same places as bare points of the street, so that nothing in the story depends on them ---------- */
const GRJ = {
  P: {
    bay: [-1.25, 1.15, PI],
    inside: [-0.9, -2.2, 0],
    notice: [2.75, 0.95, PI],
    switch: [-2.45, -0.98, -PI / 2],
    ledger: [6.36, -2.12, 1.15],
    photo: [8.55, -1.72, PI / 2],
    calendar: [8.5, -0.78, PI / 2],
    stool: [7.12, -4.98, 2.2],
    board: [7.88, -7.62, PI / 2],
    scooter: [7.08, -5.75, -2.2],
    rani: [2.75, -2.25, PI],
    bench: [7.88, -6.15, PI / 2],
    farewell: [-7.1, -0.2, PI],
    widow: [-8.35, -2.35, 1.9],
    sister: [-8.65, -1.75, 1.8],
    yard: [-6.6, -1.6, 0],
    kerb: [1.6, 6.1, PI / 2],
    tai: [-4.62, 0.92, 0],
  },
  yaw: 0.2144,
  on: () => typeof RATHOD !== 'undefined' && typeof RG !== 'undefined' && !!RG.r,
  w: (u, v) => (typeof rtW === 'function' ? rtW(u, v) : [130.894 + u * 0.9771 + v * 0.2128, -1085.147 - u * 0.2128 + v * 0.9771]),
  at(k, i = 0) {
    const own = k === 'bay' || k === 'inside',
      r = !own && this.on() ? RATHOD.at(k, i) : null;
    if (r) return r;
    const q = k === 'guest' ? [-8.6 + (i % 5) * 0.86, i < 5 ? -0.85 : 0.35, PI] : this.P[k] || this.P.bay,
      [x, z] = this.w(q[0], q[1]);
    return [x, CURB, z, wrapA(this.yaw + q[2]), k === 'guest' && i < 5 ? 1 : 0];
  },
  xz(k, i) {
    const q = this.at(k, i);
    return [q[0], q[2]];
  },
  /* a point of the house for the lens: metres along the front, height, metres out to the lane */
  p(u, y, v) {
    const [x, z] = this.w(u, v);
    return [x, CURB + y, z];
  },
  set(o, show) {
    if (this.on()) RATHOD.set(o, show);
    else Object.assign((ACTI.st = ACTI.st || {}), o);
  },
  open: () => (GRJ.on() ? RATHOD.sh[0].k : ACTI.st && ACTI.st.sh0 ? 1 : 0),
  /* what he has looked at: stl stool, cal calendar, brd tool board, ran Rani, ph photograph, sw switch */
  seen: () => (GRJ.on() ? RG.seen : (ACTI.seen = ACTI.seen || {})),
  /* what can be done at a place while the story wants something else there than the house itself */
  use(k, txt, fn) {
    ACTI.acts[k] = { txt, fn, own: 1 };
    if (this.on() && k !== 'bay') RATHOD.use[k] = ACTI.acts[k];
  },
  free(k) {
    for (const q of k ? [k] : Object.keys(ACTI.acts)) {
      if (this.on() && RATHOD.use[q] === ACTI.acts[q]) delete RATHOD.use[q];
      delete ACTI.acts[q];
    }
  },
  read(what, o = {}) {
    let ok = false;
    try {
      ok = this.on() && RATHOD.read(what, o);
    } catch (e) {
      console.warn('read ' + what, e.message);
    }
    if (ok) return;
    if (o.look) for (const q of CANON.LEDGER) o.look(q.id);
    if (o.close) o.close();
  },
  /* the flame under the photograph */
  lamp(on) {
    if (this.on() && RATHOD.lamp) RATHOD.lamp(on ? 1 : 0);
  },
  dump: () => (GRJ.on() ? JSON.stringify(HOOK.save.rathod.get()) : null),
  load(s) {
    if (s && this.on()) HOOK.save.rathod.set(JSON.parse(s));
  },
};
/* only for a game without 18w: the prompts of the places, from here */
ACTI.near = () => {
  if (GRJ.on() || PL.on) return null;
  let b = 1.5,
    r = null;
  for (const k in ACTI.acts) {
    const [x, z] = GRJ.xz(k),
      d = hyp(x - PL.x, z - PL.z);
    if (d < b) {
      b = d;
      r = ACTI.acts[k];
    }
  }
  return r;
};

/* ---------- until Rani runs (M03) the car that is "his" on the map, on the phone and in the save is Imran's old one ---------- */
ACTI.keepLoan = () => campAt('M03') >= 0 && !campDone('M03') && !ACTI.raniRuns;
ACTI.wants = () => !!(GAME.active && GAME.active.id === 'M01') || ACTI.keepLoan();
ACTI.car = function (x, z, yaw) {
  let t = GAME.taxi;
  if (!(t && t.loan && VEHS.includes(t) && !t.gone && !t.wrecked && t.hp >= 20)) {
    const on = !!t && PL.on === t,
      s = x !== undefined ? { x, z, yaw } : t && VEHS.includes(t) && !t.wrecked ? t : roadSpot(PL.x, PL.z, 160, 5),
      v = newVeh('hatch', s.x, s.z, s.yaw || 0, { ai: 'mine', keep: true, lights: 0.5, sign: 0, paint: srgb('#8b968f'), hp: 44, loan: 1 });
    v.H = Object.assign({}, v.H, { a: 4.6, vmax: 20 });
    if (on) exitVehicle(true);
    if (t) {
      if (!t.loan) this.old = { t, x: t.x, z: t.z, yaw: t.yaw };
      const i = VEHS.indexOf(t);
      if (i >= 0) VEHS.splice(i, 1);
    }
    VEHS.push(v);
    GAME.taxi = t = v;
    v.y0 = v.y = Math.max(0, groundAt(v.x, v.z, 0.5));
    if (on) enterVehicle(v);
  }
  if (x !== undefined && PL.on !== t) {
    Object.assign(t, { x, z, yaw, vx: 0, vz: 0, v: 0, w: 0, vy: 0, pitch: 0, roll: 0, steer: 0, ai: 'mine' });
    t.y0 = t.y = Math.max(0, groundAt(x, z, 0.5));
  }
  return t;
};
/* his own cab comes back: to the kerb before the garage, or to where it stood */
ACTI.cab = function (home) {
  const t = GAME.taxi,
    o = this.old;
  this.old = null;
  if (!t || !t.loan) return;
  if (PL.on === t) exitVehicle(true);
  const i = VEHS.indexOf(t);
  if (i >= 0) VEHS.splice(i, 1);
  t.gone = true;
  t.keep = false;
  const v = (o && o.t) || newVeh('taxi', t.x, t.z, t.yaw, { sign: 1, lights: 0.5 }),
    k = home ? GRJ.at('kerb') : null,
    s = k ? { x: k[0], z: k[2], yaw: k[3] } : o || roadSpot(t.x, t.z, 90, 5);
  Object.assign(v, { x: s.x, z: s.z, yaw: s.yaw, gone: 0, keep: true, vx: 0, vz: 0, v: 0, w: 0, ai: 'mine' });
  v.y0 = v.y = Math.max(0, groundAt(v.x, v.z, 0.5));
  if (!VEHS.includes(v)) VEHS.push(v);
  GAME.taxi = v;
};
HOOK.load.push(() => {
  {
    const f = ensureTaxi;
    ensureTaxi = function () {
      if (ACTI.wants()) return ACTI.car();
      if (GAME.taxi && GAME.taxi.loan) ACTI.cab(false);
      return f();
    };
  }
  /* parts and paint of his own cab are not for a borrowed car */
  if (typeof dressVeh === 'function') {
    const f = dressVeh;
    dressVeh = function (v, r) {
      return v && v.loan && r && r.id === 0 ? v : f(v, r);
    };
  }
  /* a cough goes through the whole car */
  {
    const f = playerDrive;
    playerDrive = function (dt) {
      if (ACTI.tug > 0) {
        ACTI.tug -= dt;
        if (ACTI.tug % 0.26 > 0.09) IN.thr *= 0.08;
      }
      f(dt);
    };
  }
  /* a message of the story has answers of its own, and whoever answers gets an answer back */
  if (typeof answer === 'function') {
    const f = answer;
    answer = function (m, r) {
      const had = m.re;
      f(m, r);
      if (had || !m.re || !m.key || !m.o) return;
      const q = (ACTI.asks[m.key] || [])[m.o.indexOf(r)];
      if (q) ACTI.back.push({ t: 5, id: m.st, L: q[1], f: q[2] });
    };
    const g = appMessages;
    appMessages = function () {
      const A = g();
      PHONE.msg.forEach((m, i) => {
        if (!m.st || !A.rows[i]) return;
        A.rows[i].go = () => {
          m.read = true;
          pApp(() => ({
            t: m.at,
            d: m.who,
            ok: 'Reply',
            pre: '<div class="bub">' + esc(m.txt) + '</div>' + (m.re ? '<div class="bub me">' + esc(m.re) + '</div>' : ''),
            rows: m.re || !m.o ? [] : m.o.map(r => ({ t: r, ic: 'msg', go: () => answer(m, r) })),
          }));
        };
      });
      return A;
    };
  }
  /* "New game" was chosen: the ink pictures and the train. (A saved game that was left in M01 goes on at its last checkpoint) */
  {
    const f = startGame;
    startGame = function (cont) {
      ACTI.fresh = !cont;
      return f.apply(this, arguments);
    };
  }
});
HOOK.sim.push(dt => {
  const b = ACTI.back[0];
  if (b && (b.t -= dt) <= 0) {
    ACTI.back.shift();
    if (b.f) b.f();
    ACTI.mail(b.id, b.L);
  }
  if ((ACTI.t -= dt) > 0) return;
  ACTI.t = 0.7;
  if (!GAME.on || GAME.active || GAME.fade || CINE.on || CINE.reel || PL.dead || !GAME.taxi) return;
  if (ACTI.wants()) {
    if (!GAME.taxi.loan) ACTI.car();
  } else if (GAME.taxi.loan) ACTI.cab(false);
});
/* a message on the phone, in the language he reads. re = [[his answer, what comes back, what it does], ...]. key = a fixed name for these answers: with it (and ACTI.asks[key] filled
   when the game loads) they still work after the game was closed. The message itself is in the save */
ACTI.asks = {};
ACTI.back = [];
ACTI.mail = function (id, L, re, key) {
  sendMail(sayName(id), tx3(L));
  const m = PHONE.msg[0];
  m.st = id;
  m.late = 1;
  if (!re) return;
  m.o = re.map(r => tx3(r[0]));
  m.key = key || id + '.' + Math.round(GAME.t * 10);
  this.asks[m.key] = re;
};
/* the old car coughs: a stumble in the engine, a cloud over the bonnet. near = how loud, 0 to 1 */
ACTI.cough = function (v, near = 1) {
  const q = toWorld(v, 0, v.S.hl * 0.72);
  burst('steam', q[0], v.y0 + 0.95, q[1], 6);
  if (v === PL.on) {
    ACTI.tug = 0.52;
    CAM.shake = Math.max(CAM.shake, 0.32);
  }
  if (near < 0.03 || !AUD.on()) return;
  const t = AUD.C.currentTime + 0.01;
  for (const [d, f, g] of [
    [0, 74, 0.5],
    [0.13, 58, 0.42],
    [0.3, 82, 0.55],
    [0.41, 49, 0.4],
  ])
    AUD.note('sawtooth', f, t + d, 0.008, g * near, 0.13, 460, AUD.bus);
};
/* talk while something else goes on. B = blocks of lines: [when, [[who, line, silence after it, options], ...]]; the first block whose moment has come is said to its end */
const talker = B => {
  let cur = null,
    i = 0,
    gap = 0.8;
  return dt => {
    if (UI.talking || CINE.on || GAME.fade || (gap -= dt) > 0) return;
    if (!cur || i >= cur.length) {
      const k = B.findIndex(b => b[0]());
      if (k < 0) return;
      cur = B.splice(k, 1)[0][1];
      i = 0;
    }
    const [id, L, g, o] = cur[i++];
    SUBS.show(id, L, o || {});
    gap = g ?? 0.35;
  };
};
/* a conversation, or anything else written as a generator, that goes on beside the main step of a mission: step(dt) until it is done, val = what it gave back */
const beside = gen => {
  let w = null,
    over = false,
    val;
  return {
    step(dt) {
      for (let n = 0; n < 40 && !over; n++) {
        if (w && !w(dt)) return false;
        dt = 0;
        const r = gen.next();
        if (r.done) {
          over = true;
          val = r.value;
        } else w = typeof r.value === 'function' ? r.value : wait(r.value || 0);
      }
      return over;
    },
    get done() {
      return over;
    },
    get val() {
      return val;
    },
  };
};
/* he in white, for the farewell; and in his own clothes again */
const inWhite = on => {
  if (typeof lookApply === 'function') lookApply(on ? { top: 'kurta', shirt: srgb('#efebe0'), pant: srgb('#e4dfd1') } : undefined);
  ACTI.white = !!on;
};
/* the name of the story over a picture: big calm letters, the other language small below */
const storyTitle = on => {
  const e = CARD.el && CARD.el.t;
  if (!e || !e.classList) return;
  if (on) {
    if (!ACTI.tc) ACTI.tc = e.innerHTML;
    const dev = SUBS.li > 0,
      n = [
        ['The Price of Tomorrow', 'उद्याची किंमत'],
        ['आने वाले कल की क़ीमत', 'The Price of Tomorrow'],
        ['उद्याची किंमत', 'The Price of Tomorrow'],
      ][SUBS.li] || ['', ''],
      big = dev
        ? 'font:700 138px/1 Teko,"Baloo 2",sans-serif;letter-spacing:.01em'
        : 'font:400 92px/1.08 Anton,"Barlow Condensed",sans-serif;letter-spacing:.055em;text-transform:uppercase',
      small = dev
        ? 'font:600 30px/1.4 "Barlow Condensed",sans-serif;letter-spacing:.32em;text-transform:uppercase'
        : 'font:600 54px/1.15 Teko,"Baloo 2",sans-serif;letter-spacing:.02em';
    e.innerHTML = `<b style='${big};color:#fff'>${n[0]}</b><span style='${small};color:#ffd98a'>${n[1]}</span>`;
    e.style.top = '34%';
    e.style.textShadow = '0 2px 30px #000b';
  } else if (ACTI.tc)
    setTimeout(() => {
      if (e.classList.contains('on')) return;
      e.innerHTML = ACTI.tc;
      e.style.top = e.style.textShadow = '';
    }, 1400);
  e.classList.toggle('on', !!on);
};
/* somebody of the neighbourhood in white, on a chair or standing. q = a place of the garage */
const WHITES = ['#ece8dc', '#e3ded0', '#f0ece2'];
const mourner = (S, i, q) => {
  const w = srgb(WHITES[i % 3]),
    f = i % 4 === 0,
    sr = !!HUM.by.saree,
    p = newPerson(RNG(4100 + i * 17), 0, q[0], q[1], q[2], q[3]),
    skin = srgb(['#8f5b3b', '#7d4d31', '#a06a45', '#845236'][i % 4]);
  p.o = f
    ? {
        ty: sr ? 'saree' : 'kurti',
        k: 'f',
        skin,
        shirt: w,
        tunic: w,
        pant: srgb('#d9d3c4'),
        size: 0.92,
        age: 0.6,
        fat: 0.3,
        step: sr ? 0.72 : undefined,
        g: sr
          ? [
              ['saree_skirt', w, srgb('#c9c3b4'), 'check'],
              ['saree_pallu', w, srgb('#c9c3b4'), 'check'],
            ]
          : [],
      }
    : {
        ty: ['uncle', 'kurta', 'shop'][i % 3],
        k: 'm',
        skin,
        shirt: w,
        pant: srgb('#d9d3c4'),
        size: 0.95 + (i % 3) * 0.02,
        age: 0.45 + (i % 3) * 0.2,
        fat: (i % 3) * 0.2,
        g: [],
      };
  if (!HUM.by[p.o.ty]) p.o.ty = 'office';
  p.o.umb = p.o.prop = null;
  p.o.phone = 0;
  p.var = 1;
  const a = new Actor('any', p);
  p.brain = actBrain;
  p.hold = p.keep = p.onWalk = true;
  p.hp = 1e4;
  PEDS.push(p);
  if (q[4]) {
    a.sit(q[0], q[2], q[3], q[1] + 0.45);
    a.anim = f ? 'fsit' : 'sit1';
  } else a.put(q[0], q[2], q[3]);
  S.own.push(a);
  S.A['g' + i] = a;
  return a;
};
/* how the garage stands at each point of that evening. 0: shut and dark; 3: chairs in the yard; 4: the first shutter is up; 5: the customer has been there; 6: all have gone in to eat.
   The notice has been on the second shutter since the day his father died (the ink pictures say so). jump = at once, nobody is looking */
ACTI.stage = function (n, jump) {
  GRJ.set({
    power: 0,
    shut: 0,
    comp: 0,
    rani: 0,
    rustom: 0,
    scoot: n < 5 ? 1 : 0,
    note: 1,
    grow: 0,
    bed: 0,
    rec: n < 5 ? 0 : 1,
    farewell: n > 2 && n < 6 ? 1 : 0,
    sh0: n < 4 ? 0 : 1,
    sh1: 0,
  });
  if (jump && GRJ.on()) for (const s of RATHOD.sh) s.k = s.w;
  if (n < 6) GRJ.lamp(0);
};
/* a mission that is only played again, or watched again, leaves the garage as it found it */
ACTI.keep = () => {
  if (!ACTI.was) ACTI.was = [GRJ.dump()];
};
ACTI.clear = function () {
  GRJ.free();
  this.skyOff();
  this.tug = 0;
  if (this.lit) LIFE.torch = false;
  this.lit = false;
  if (this.white) inWhite(false);
  const w = this.was;
  this.was = null;
  if (w) GRJ.load(w[0]);
  else if (this.run && !this.won) GRJ.set({ farewell: 0 });
  this.run = this.won = false;
};
TIDYUP.push(() => ACTI.clear());
/* the phone is his lamp */
ACTI.phone = () => {
  LIFE.torch = true;
  ACTI.lit = true;
};

/* ============================================================
   M01  LAST STOP, HOME
   ============================================================ */
/* platform two of Marine Lines where the sixth coach stops, the foot of the stairs, the kerb outside */
const ML1 = {
  foot: [-69.9, -1090.8],
  stand() {
    try {
      const M = STID.ML,
        p = M.L.at(M.stop + 6.5 * COLEN, -2.6, {});
      if (Number.isFinite(p.x + M.y)) return [p.x, p.z, Math.atan2(-p.dx, -p.dz), M.y];
    } catch (e) {
      void e;
    }
    return [-147, -1203, 0.6, -4.43];
  },
  kerb: () => roadSpot(-49, -1058.8, 60, 4),
  /* at = where he stood at the checkpoint: that place, if it is on the platform, else the sixth coach */
  put(at) {
    let [x, z, yaw, y] = this.stand();
    if (at && hyp(at[0] - x, at[1] - z) < 140 && Math.abs(groundAt(at[0], at[1], y + 0.4) - y) < 0.3) [x, z] = at;
    placePlayer(x, z, yaw);
    if (groundAt(x, z, y + 0.4) < y + 0.6) PL.y = PL.topY = y;
    PL.fallY = undefined;
    syncPerson();
    CAM.snap = true;
  },
};
/* Imran's car at the kerb, and he beside her or in her */
const imranAt = (c, seat) => {
  const K = ML1.kerb(),
    v = (c.v = ACTI.car(K.x, K.z, K.yaw));
  v.hp = 44;
  if (!c.im || !CINE.all.has(c.im)) c.im = standIn('imran', K.x, K.z, K.yaw);
  v.noEnter = !seat;
  if (seat) {
    c.im.anim = null;
    c.im.ride(v, 'l');
    c.im.look = undefined;
    return v;
  }
  const q = toWorld(v, v.S.hw + 1.0, 1.75);
  c.im.put(q[0], q[1], Math.atan2(ML1.foot[0] - q[0], ML1.foot[1] - q[1]));
  c.im.anim = 'wave';
  c.im.look = 'me';
  return v;
};
/* a hand laid on the shoulder of somebody: a.g('pat', { at: shoulderOf(b), bend: 0.05 }). Face to face the right hand finds the left shoulder (side 1) */
const shoulderOf =
  (o, side = 1) =>
  () => {
    const b = o.b,
      l = 0.17 * side;
    return [b.x + Math.cos(b.yaw) * l, b.y + 1.42 * (o.size || 1), b.z - Math.sin(b.yaw) * l];
  };
/* he stands at the door of the driver */
const atDoor = v => {
  const q = toWorld(v, -(v.S.hw + 0.75), v.S.drv ? v.S.drv[2] : 0);
  placePlayer(q[0], q[1], v.yaw + PI / 2);
};

/* ---------- the scenes ---------- */
/* 18kd_arrival.js has the real one. This one only says what has to be said, on the platform */
if (!SCN.M01_train)
  SCN.M01_train = {
    black: 1,
    place(S) {
      S.sky({ h: 18.83, rain: 0.85 });
      const [x, z, yaw, y] = ML1.stand();
      S.go(x, z);
      S.hero(x, z, yaw, y);
    },
    *run(S) {
      const [x, z, yaw, y] = ML1.stand(),
        F = spotAt(x, z, yaw),
        r = S.A.raghu;
      r.hold('R', 'phone', 'ear');
      S.cut(S.wide(atH(F(1.5, 7), y + 1.7), r, { p2: atH(F(1.2, 4.4), y + 1.65), d: 14, fov: 34, raw: 1, see: [], name: 'the platform' }));
      yield 1.5;
      yield* S.say(
        'imran',
        ['Five years, brother. You remember where home is?', 'पाँच साल, भाई। याद है घर कहाँ है?', 'पाच वर्षं, भावा. घर कुठे आहे, आठवतंय?'],
        { vo: 1, phone: 1 },
      );
      yield* S.say('raghu', ['Unless somebody moved it.', 'किसी ने हटा ना दिया हो, तो।', 'कोणी हलवलं नसेल, तर.'], { stay: 1 });
      yield* S.say('imran', ['Give it another month.', 'एक महीना और रुक जा।', 'अजून एक महिना थांब.'], { vo: 1, phone: 1, gap: 0.6 });
      yield* S.say(
        'imran',
        [
          'I am outside the station. Listen for the car that coughs.',
          'स्टेशन के बाहर हूँ। जो गाड़ी खाँस रही हो, वो मेरी।',
          'स्टेशनबाहेर आहे. जी गाडी खोकत असेल, ती माझी.',
        ],
        { vo: 1, phone: 1, gap: 0.4 },
      );
      r.hold('R', null);
    },
    end() {
      ML1.put();
    },
  };
/* tried again, or from the journal: the same film without the ink pictures before it (19v listens to the name) */
SCN.M01_train2 = SCN.M01_train;

SCN.M01_imran = {
  place(S, c) {
    S.sky({ h: 18.95, rain: 0.75 });
    const K = (S.K = ML1.kerb()),
      v = (S.v = c.v && VEHS.includes(c.v) ? c.v : imranAt(c));
    S.go(K.x, K.z);
    S.park(v, K.x, K.z, K.yaw);
    const P = (S.P = (l, a) => toWorld(v, v.S.hw + l, a));
    S.set(...P(1.4, 1.6), 5.5);
    if (!c.im || !CINE.all.has(c.im)) c.im = standIn('imran', ...P(1.0, 1.75), 0);
    const r = S.hero(...P(4.6, 4.4), 0),
      m = S.use('imran', c.im);
    m.anim = null;
    m.put(...P(1.0, 1.75), 0);
    m.turn(r);
    m.look = r;
    r.turn(m);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      m = S.A.imran,
      v = S.v,
      P = S.P;
    ACTI.cough(v, 0.7);
    r.walk(...P(1.75, 2.6), { sp: 1.35 });
    S.cut(
      S.wide(inCar(v, 5.2, 1.5, 5.6), inCar(v, 1.7, 1.25, 1.6), {
        p2: inCar(v, 4.4, 1.5, 4.9),
        d: 5,
        fov: 36,
        dof: 0.4,
        foc: m,
        see: [m],
        name: 'the car that coughs',
      }),
    );
    yield 1.4;
    yield* S.say(
      'imran',
      [
        'Look at you. Five years, and still no umbrella.',
        'देखो इसको। पाँच साल हो गए, छाता अब भी नहीं।',
        'बघा याला. पाच वर्षं झाली, छत्री अजूनही नाही.',
      ],
      { to: 'raghu', k: 'over' },
    );
    yield* S.until(S.there(r), 3);
    r.turn(m);
    m.turn(r);
    yield* S.say('raghu', ['I was told somebody would bring one.', 'सुना था कोई लेके आएगा।', 'कोणीतरी घेऊन येईल, असं ऐकलं होतं.'], {
      to: 'imran',
      k: 'over',
      gap: 0.5,
    });
    S.cut(S.two(r, m, { d: 2.0, name: 'five years' }));
    if (S.embrace) yield* S.embrace(r, m, { d: 2.8, hold: 2.9 });
    else {
      m.walk(...P(1.45, 2.15), { sp: 0.9 });
      m.g('pat', { d: 2.4, at: shoulderOf(r), bend: 0.05 });
      yield 2.7;
    }
    /* half a step apart again, and both look at the car */
    m.walk(...P(1.05, 1.75), { sp: 0.9 });
    r.look = m.look = inCar(v, 0, 0.9, 1.4);
    ACTI.cough(v, 0.8);
    yield 1.4;
    m.turn(r);
    r.turn(m);
    r.look = m.look = undefined;
    yield* S.say(
      'imran',
      [
        'They wanted to begin at six. Your mother said: we wait for Arjun.',
        'छह बजे शुरू करना था। तेरी माँ ने कहा, अर्जुन का इंतज़ार करेंगे।',
        'सहाला सुरू करायचं होतं. तुझी आई म्हणाली, अर्जुनची वाट बघू.',
      ],
      { to: 'raghu', k: 'close' },
    );
    yield* S.say('raghu', ['How is she?', 'कैसी है वो?', 'कशी आहे ती?'], { to: 'imran', k: 'close' });
    yield* S.say(
      'imran',
      [
        'She has cooked for forty people. She has not eaten.',
        'चालीस लोगों का खाना बनाया है। ख़ुद नहीं खाया।',
        'चाळीस जणांचं जेवण केलंय. स्वतः नाही जेवली.',
      ],
      { to: 'raghu', k: 'over', gap: 0.7 },
    );
    m.hold('R', 'key', 'low');
    m.g('give', { d: 1.6 });
    S.later(0.9, () => {
      m.hold('R', null);
      r.hold('R', 'key', 'low');
      SFX('clink');
    });
    r.g('take', { d: 1.4 });
    yield* S.say(
      'imran',
      ['You drive. I want to see whether you still know the way.', 'तू चला। देखूँ, रास्ता याद है कि नहीं।', 'तू चालव. बघू, रस्ता आठवतो का.'],
      { to: 'raghu', k: 'over', gap: 0.4 },
    );
  },
  end(S, c) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    const v = imranAt(c, true);
    S.keep(c.im);
    c.im.hold('R', null);
    c.im.drop();
    atDoor(v);
  },
};

SCN.M01_farewell = {
  place(S, c) {
    S.sky({ h: 19.75, rain: 0.6 });
    ACTI.stage(3, true);
    const y = GRJ.at('farewell'),
      k = GRJ.at('kerb');
    S.go(y[0], y[2]);
    if (c.im && CINE.all.has(c.im)) c.im.leave();
    c.im = null;
    if (c.v && VEHS.includes(c.v)) S.park(c.v, k[0], k[2], k[3]);
    S.set(y[0], y[2], 9);
    inWhite(true);
    S.hero(y[0], y[2], y[3], y[1]);
    const put = (id, q, o) => {
        const a = S.cast(id, q[0], q[2], q[3]);
        Object.assign(a.p.o, o || {});
        return a;
      },
      w = srgb('#ece8dc'),
      sari = HUM.by.saree
        ? [
            ['saree_skirt', w, srgb('#b9b3a4'), 'check'],
            ['saree_pallu', w, srgb('#b9b3a4'), 'check'],
          ]
        : [];
    put('savita', GRJ.at('widow'));
    put('kavya', GRJ.at('sister'), { g: [], shirt: w, tunic: w, pant: srgb('#d9d3c4') });
    put('rustom', GRJ.at('guest', 7), { shirt: srgb('#e9e4d6') });
    put('imran', GRJ.at('guest', 8), { shirt: srgb('#e4dfd1') });
    put('tai', GRJ.at('guest', 9), { shirt: w, pant: w, g: sari });
    /* the fourth chair stays empty */ for (let i = 0; i < 7; i++) if (i !== 3) mourner(S, i, GRJ.at('guest', i));
    for (const a of Object.values(S.A)) if (!a.hero && a.id !== 'savita') a.look = GRJ.p(-6.9, 1.1, -2.4);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      aai = S.A.savita,
      k = S.A.kavya,
      u = S.A.rustom,
      p = (a, y, b) => GRJ.p(a, y, b);
    /* up the gap between the chairs */
    aai.walk([GRJ.w(-7.15, -1.9), GRJ.w(-6.98, -0.7)], { sp: 0.8 });
    r.turn(aai);
    S.cut(S.wide(p(-2.6, 2.6, 6.4), p(-7.1, 1.0, -0.4), { p2: p(-3.4, 2.3, 5.2), d: 8, fov: 38, see: [], name: 'the yard in the rain' }));
    yield 3.6;
    aai.turn(r);
    aai.g('pat', { d: 1.8, at: shoulderOf(r), bend: 0.04 });
    yield* S.say('savita', ['You came.', 'आ गया तू।', 'आलास.'], { to: 'raghu', k: 'over', mr: 1, gap: 0.6 });
    yield* S.say('raghu', ['I came late, Aai.', 'देर से आया, आई।', 'उशिरा आलो, आई.'], { to: 'savita', k: 'close', mr: 1, gap: 0.5 });
    yield* S.say('savita', ['He was always late too. Sit with us.', 'वो भी हमेशा देर से आते थे। बैठ।', 'तेही नेहमी उशिराच यायचे. बस.'], {
      to: 'raghu',
      k: 'close',
      mr: 1,
      gap: 0.8,
    });
    r.turn(k);
    r.look = k;
    k.look = undefined;
    yield* S.say('kavya', ['The train was at six forty, Anna.', 'ट्रेन छह चालीस की थी, अण्णा।', 'ट्रेन सहा चाळीसची होती, अण्णा.'], {
      to: 'raghu',
      k: 'close',
      mr: 1,
    });
    yield* S.say('raghu', ['It was raining.', 'बारिश थी।', 'पाऊस होता.'], { to: 'kavya', k: 'close', mr: 1 });
    yield* S.say('kavya', ['For five years?', 'पाँच साल से?', 'पाच वर्षं?'], { to: 'raghu', k: 'close', mr: 1, gap: 2.2 });
    k.look = p(-6.9, 0.6, -1.6);
    u.walk([GRJ.w(-6.7, 0.95), GRJ.w(-7.3, 0.5)], { sp: 0.7 });
    yield* S.until(S.there(u), 4);
    u.turn(r);
    r.turn(u);
    r.look = undefined;
    yield* S.say(
      'rustom',
      ['Suresh’s hands. Even the burn is in the same place.', 'सुरेश के हाथ। जलने का निशान भी वहीं है।', 'सुरेशचे हात. भाजल्याची खूणही तिथेच.'],
      { to: 'raghu', k: 'over', gap: 1.4 },
    );
    /* the chairs have emptied, the lamp is low */
    yield* S.dip(() => {
      setHour(20.75);
      for (const a of S.own) if (a !== r && a !== aai) a.leave();
      S.own = [r, aai];
      S.A = { raghu: r, savita: aai };
      S.was = null;
      r.put(...GRJ.w(-6.9, 0.3), GRJ.yaw + PI);
      aai.put(...GRJ.w(-8.3, -2.6), GRJ.yaw + 0.6);
      aai.walk(...GRJ.w(-7.05, -0.62), { sp: 0.75 });
      aai.hold('R', 'key', 'low');
      r.look = p(-6.9, 1.1, -2.4);
      S.cut(S.wide(p(-3.9, 1.7, 3.6), p(-7.0, 1.1, -0.6), { p2: p(-4.4, 1.65, 3.0), d: 7, fov: 34, see: [], name: 'the empty chairs' }));
    });
    yield* S.until(S.there(aai), 5);
    aai.turn(r);
    r.turn(aai);
    r.look = undefined;
    aai.g('give', { d: 1.8 });
    r.g('take', { d: 1.6 });
    S.later(1.0, () => {
      aai.hold('R', null);
      r.hold('R', 'key', 'low');
      SFX('clink');
    });
    yield* S.say(
      'savita',
      [
        'This was in his pocket. Open the shop once. It should not be dark tonight.',
        'ये उनकी जेब में थी। एक बार दुकान खोल दे। आज रात वहाँ अँधेरा नहीं होना चाहिए।',
        'ही त्यांच्या खिशात होती. एकदा दुकान उघड. आज रात्री तिथे अंधार नको.',
      ],
      { to: 'raghu', k: 'over', mr: 1, gap: 1.0 },
    );
  },
  end(S, c) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    ACTI.stage(3, true);
    inWhite(true);
    if (c.im && CINE.all.has(c.im)) c.im.leave();
    c.im = null;
    const k = GRJ.at('kerb'),
      q = GRJ.at('farewell');
    if (PL.on) exitVehicle(true);
    if (c.v && VEHS.includes(c.v)) S.park(c.v, k[0], k[2], k[3]);
    placePlayer(q[0], q[2], GRJ.yaw + 1.34);
  },
};

SCN.M01_customer = {
  place(S) {
    S.sky({ h: 21.05, rain: 0.5 });
    ACTI.stage(4, true);
    const [x, z] = GRJ.w(-1.2, -1.6);
    S.go(x, z);
    S.set(...GRJ.w(-1.25, 0.4), 4);
    S.hero(x, z, GRJ.yaw);
    S.cast('baban', ...GRJ.w(-1.3, 1.9), GRJ.yaw + PI).hold('L', 'cash', 'low');
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      b = S.A.baban,
      p = (a, y, v) => GRJ.p(a, y, v),
      lamp = [p(-2.4, 2.4, 2.6), p(-1.25, 1.1, 0), 2.2];
    b.walk(...GRJ.w(-1.3, -0.15), { sp: 0.6 });
    r.turn(b);
    S.cut(
      S.wide(p(0.7, 1.55, -3.4), p(-1.3, 1.25, 0.6), {
        p2: p(0.4, 1.55, -3.0),
        d: 7,
        fov: 34,
        see: [b],
        lamp,
        name: 'in the half-open shutter',
      }),
    );
    yield 2.0;
    b.turn(r);
    yield* S.say(
      'baban',
      ['Your father told me to pay whenever I could.', 'आपके बाबा ने कहा था, जब हो सके तब देना।', 'तुमचे बाबा म्हणाले होते, जमेल तेव्हा द्या.'],
      { to: 'raghu', k: 'over', mr: 1 },
    );
    yield* S.say('raghu', ['You still owe him?', 'अभी भी बाक़ी है?', 'अजून बाकी आहे?'], { to: 'baban', k: 'over', mr: 1 });
    yield* S.say(
      'baban',
      [
        'Apparently. But the building I lived in ... they say it never existed.',
        'लगता तो है। पर जिस इमारत में मैं रहता था ... कहते हैं, वो कभी थी ही नहीं।',
        'दिसतंय तरी. पण मी ज्या इमारतीत राहायचो ... म्हणतात, ती कधी नव्हतीच.',
      ],
      { to: 'raghu', k: 'close', mr: 1, gap: 0.6 },
    );
    yield* S.say('raghu', ['Which building?', 'कौन सी इमारत?', 'कोणती इमारत?'], { to: 'baban', k: 'close', mr: 1 });
    yield* S.say(
      'baban',
      [
        'Meher Mansion, Chandan Lane. Room 9. Thirty-one years.',
        'मेहर मैंशन, चंदन गली। कमरा नौ। इकतीस साल।',
        'मेहर मॅन्शन, चंदन गल्ली. खोली नऊ. एकतीस वर्षं.',
      ],
      { to: 'raghu', k: 'close', mr: 1, gap: 0.5 },
    );
    yield* S.say(
      'raghu',
      [
        'I broke a window there when I was nine.',
        'नौ साल का था, जब वहाँ एक काँच तोड़ा था मैंने।',
        'नऊ वर्षांचा होतो, तेव्हा तिथली एक काच फोडली होती मी.',
      ],
      { to: 'baban', k: 'over', mr: 1 },
    );
    yield* S.say('baban', ['That was mine.', 'मेरी थी वो।', 'माझीच होती ती.'], { to: 'raghu', k: 'close', mr: 1, gap: 1.3 });
    b.g('give', { d: 1.8 });
    r.g('take', { d: 1.5 });
    S.later(0.9, () => {
      b.hold('L', null);
      r.hold('R', 'cash', 'low');
      SFX('paper');
    });
    yield* S.say('baban', ['Two hundred. The rest ...', 'दो सौ हैं। बाक़ी ...', 'दोनशे आहेत. उरलेले ...'], { to: 'raghu', k: 'over', mr: 1 });
    yield* S.say('raghu', ['Whenever you can.', 'जब हो सके तब।', 'जमेल तेव्हा.'], { to: 'baban', k: 'close', mr: 1, gap: 1.6 });
    r.hold('R', null);
    b.walk([GRJ.w(-1.4, 1.6), GRJ.w(-3.4, 4.4), GRJ.w(-9, 6.2)], { sp: 0.95 });
    S.cut(S.past(r, p(-3.2, 1.2, 4.6), { fov: 33, name: 'he goes' }));
    yield 2.4;
    S.sfx('paper', ['a sheet of paper flaps on the metal', 'टीन पर काग़ज़ फड़फड़ाता है', 'पत्र्यावर कागद फडफडतो']);
    yield 1.4;
  },
  end(S) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    ACTI.stage(5, true);
    const [x, z] = GRJ.w(-1.0, -1.2);
    placePlayer(x, z, GRJ.yaw + 0.4);
  },
};

SCN.M01_ledger = {
  place(S) {
    S.sky({ h: 21.4, rain: 0.35 });
    ACTI.stage(5, true);
    const q = GRJ.at('ledger');
    S.go(q[0], q[2]);
    S.hero(q[0], q[2], q[3], q[1]);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      p = (a, y, v) => GRJ.p(a, y, v),
      B = p(7.17, 0.78, -1.8);
    r.look = B;
    S.cut(
      S.wide(p(7.32, 1.28, -2.08), B, {
        p2: p(7.2, 1.16, -2.0),
        d: 6,
        fov: 34,
        raw: 1,
        lamp: [p(6.9, 1.7, -2.4), B, 1.4],
        name: 'crossed out in red',
      }),
    );
    yield 1.6;
    yield* S.say('raghu', ['Chandan Lane. ... Chandan Lane.', 'चंदन गली। ... चंदन गली।', 'चंदन गल्ली. ... चंदन गल्ली.'], { stay: 1, gap: 0.9 });
    S.cut(
      S.wide(p(8.3, 1.5, -0.7), r, {
        p2: p(8.1, 1.5, -0.8),
        d: 6,
        fov: 28,
        raw: 1,
        lamp: [p(7.4, 1.0, -1.6), p(6.4, 1.5, -2.1), 1.6],
        name: 'he counts them',
      }),
    );
    yield 1.0;
    yield* S.say(
      'imran',
      ['Arjun! Nobody will eat without you!', 'अर्जुन! तेरे बिना कोई खाने नहीं बैठ रहा!', 'अर्जुन! तुझ्याशिवाय कोणी जेवायला बसत नाहीये!'],
      { vo: 1, gap: 0.5 },
    );
    r.look = p(0, 1.6, 2);
    yield* S.say('raghu', ['Coming.', 'आया।', 'आलो.'], { stay: 1, gap: 0.4 });
    /* the small lamp under the photograph: it is not dark tonight */
    yield* S.dip(() => {
      const f = GRJ.at('photo');
      r.put(f[0], f[2], f[3]);
      r.look = p(9.0, 1.8, -1.72);
      S.cut(S.wide(p(7.1, 1.62, -2.7), p(9.0, 1.62, -1.72), { p2: p(7.4, 1.62, -2.5), d: 9, fov: 32, raw: 1, name: 'not dark tonight' }));
    });
    yield 0.9;
    GRJ.lamp(1);
    SFX('click');
    yield 2.4;
    r.look = undefined;
    r.walk([GRJ.w(6.2, -2.4), GRJ.w(3.8, -3.2), GRJ.w(-1.1, -1.4), GRJ.w(-1.2, 1.4)], { sp: 1.2 });
    yield 1.6;
    storyTitle(true);
    yield 4.2;
    storyTitle(false);
    yield 0.9;
  },
  end() {
    storyTitle(false);
    ACTI.stage(6, true);
    GRJ.lamp(1);
    inWhite(false);
    const q = GRJ.at('yard');
    placePlayer(q[0], q[2], GRJ.yaw);
  },
};
/* seen again from the journal: the street and the garage as they were that evening, and after the last one as they are now */
for (const n of ['M01_train', 'M01_imran', 'M01_farewell', 'M01_customer', 'M01_ledger']) {
  SCN[n].again = () => {
    ACTI.keep();
    return {};
  };
  SCN[n].tidy = (S, c) => {
    storyTitle(false);
    if (c.im && CINE.all.has(c.im)) c.im.leave();
    ACTI.cab(false);
    if (CINE.reel && CINE.reel.L.length && !CINE.reel.stop) return;
    ACTI.clear();
  };
}

/* the way home, Imran beside him. The yellow line goes along J S S Road, past the blue fence that used to be a street.
   The garage is close as the crow flies, but the one-way streets lead round the block: what counts is how much of the way is left */
function* rideHome(c) {
  const v = c.v,
    H = GRJ.at('kerb'),
    T = marker(H[0], H[2], { icon: 'M', label: 'Rathod Motors', r: 3.4 }),
    J = marker(257, -1212, { icon: 'M', label: 'J S S Road', r: 1, hide: true }),
    X = [243, -1233],
    far = () => hyp(PL.x - T.x, PL.z - T.z);
  const measure = () => {
    const r = findRoute(PL.x, PL.z, T.x, T.z, !PL.on);
    return r && r.len > 0 ? r.len : far();
  };
  let via = true,
    left = 1e4,
    look = 0,
    run = 0,
    out = 0,
    fence = -1,
    hit = MIS.bumps,
    hits = 0,
    cg = 0,
    said = '';
  const line = () => UI.setRoute(via ? J : T),
    obj = s => {
      if (s !== said) UI.obj((said = s));
    },
    cough = [70, 470, 880],
    talk = talker([
      [
        () => fence > 0 && run - fence < 260,
        [
          ['raghu', ['Where is Chandan Lane?', 'चंदन गली कहाँ गई?', 'चंदन गल्ली कुठे गेली?'], 0.2],
          ['imran', ['Behind the fence.', 'फ़ेंस के पीछे।', 'कुंपणामागे.'], 0.3],
          ['raghu', ['All of it?', 'पूरी की पूरी?', 'अख्खी?'], 0.4],
          ['imran', ['Read the sign. Tomorrow belongs to everyone.', 'बोर्ड पढ़ ना। आने वाला कल सबका है।', 'बोर्ड वाच. उद्या सगळ्यांचा आहे.'], 1.2],
        ],
      ],
      [
        () => run > 250 && left < 140,
        [
          [
            'imran',
            [
              'The shutter is down. I did not know it could do that on a Monday.',
              'शटर गिरा हुआ है। सोमवार को भी गिर सकता है, पता ही नहीं था।',
              'शटर खाली आहे. सोमवारीही खाली येऊ शकतं, माहीतच नव्हतं.',
            ],
          ],
        ],
      ],
      [
        () => hits > 0,
        [['imran', ['That was there five years ago as well.', 'वो तो पाँच साल पहले भी वहीं था।', 'ते पाच वर्षांपूर्वीही तिथेच होतं.'], 1.0]],
      ],
      [
        () => run > 12,
        [
          [
            'imran',
            [
              'Careful with the clutch. She is older than both our excuses.',
              'क्लच आराम से। हमारे बहानों से भी पुरानी है ये।',
              'क्लच जपून. आपल्या सबबींपेक्षाही जुनी आहे ही.',
            ],
            1.0,
          ],
        ],
      ],
      [
        () => cg > 0,
        [['imran', ['That was not the engine. That was her opinion.', 'ये इंजन नहीं था। इसकी राय थी।', 'ते इंजिन नव्हतं. तिचं मत होतं.'], 1.4]],
      ],
      [
        () => run > 170 && left > 260,
        [
          ['raghu', ['What happened, Imran?', 'हुआ क्या था, इमरान?', 'काय झालं होतं, इम्रान?'], 0.5],
          [
            'imran',
            [
              'The jack slipped. At night, he was alone. Rustom found him in the morning.',
              'जैक फिसल गया। रात को, अकेला था। सुबह रुस्तम ने देखा।',
              'जॅक घसरला. रात्री, एकटाच होता. सकाळी रुस्तमने बघितलं.',
            ],
            0.8,
          ],
          ['raghu', ['... At night.', '... रात को।', '... रात्री.'], 2.5],
        ],
      ],
      [
        () => run > 560 && left > 330 && !(fence > 0 && run - fence < 120),
        [
          [
            'imran',
            [
              'I called on every birthday. You know what you said?',
              'हर जन्मदिन पे फ़ोन किया। पता है तूने क्या कहा?',
              'दर वाढदिवसाला फोन केला. माहितीये तू काय म्हणालास?',
            ],
            0.2,
          ],
          ['raghu', ['What?', 'क्या?', 'काय?'], 0.2],
          [
            'imran',
            [
              '“The number you are calling is switched off.” Five years. Always the same answer.',
              '“आप जिस नंबर पर कॉल कर रहे हैं, वो अभी बंद है।” पाँच साल। हर बार एक ही जवाब।',
              '“आपण संपर्क करू इच्छित असलेला नंबर सध्या बंद आहे.” पाच वर्षं. दर वेळी एकच उत्तर.',
            ],
            1.1,
          ],
          ['raghu', ['... I saw them. All of them.', '... देखे थे मैंने। सारे।', '... पाहिले होते मी. सगळे.'], 0.7],
          ['imran', ['I know.', 'पता है।', 'माहितीये.'], 1.5],
        ],
      ],
    ]);
  if (PL.on !== v) {
    UI.obj('Get in on the driver’s side  {enter}');
    let t = 0;
    yield dt => {
      t += dt;
      return PL.on === v || far() < 40 || (PL.on && t > 20) || t > 90;
    };
  }
  v.lights = 1;
  line();
  obj('Drive home');
  yield dt => {
    const w = PL.on,
      d = far();
    /* she has been through worse, and she will bring him home */
    v.hp = clamp(v.hp, 30, 44);
    if (w) run += Math.abs(w.v) * dt;
    if ((look -= dt) < 0) {
      look = 1.3;
      left = measure();
    }
    if (fence < 0 && hyp(PL.x - X[0], PL.z - X[1]) < 58) fence = run;
    if (via && (hyp(PL.x - J.x, PL.z - J.z) < 40 || (run > 200 && left < 420) || (fence > 0 && run - fence > 40) || d < 30 || !w)) {
      via = false;
      line();
    }
    if (cough.length && run > cough[0] && w === v && v.v > 4) {
      cough.shift();
      cg++;
      ACTI.cough(v);
    }
    if (MIS.bumps > hit) {
      hit = MIS.bumps;
      hits++;
    }
    if (w === v) {
      out = 0;
      talk(dt);
      obj(left < 45 || d < 16 ? 'Stop in front of the garage' : 'Drive home');
    } else {
      out += dt;
      if (out > 9 && !c.nag && d > 60) {
        c.nag = 1;
        SUBS.show(
          'imran',
          [
            'Five years, and now you want to walk? Get in, they are waiting.',
            'पाँच साल बाद, और अब पैदल चलेगा? बैठ जा, सब इंतज़ार कर रहे हैं।',
            'पाच वर्षांनी, आणि आता चालत जाणार? बस, सगळे वाट बघतायत.',
          ],
          { phone: 1 },
        );
      }
      obj(d < 50 ? 'Go to the yard of the garage' : out > 3 ? 'Back to Imran’s car  {enter}' : 'Drive home');
    }
    /* on foot he gets there as well */
    return w ? d < 8 && Math.abs(w.v) < 1.6 : d < 14;
  };
  unmark(T);
  unmark(J);
  UI.obj('');
}

const spotMark = (k, r) => {
  const q = GRJ.xz(k);
  return marker(q[0], q[1], { icon: 'M', label: 'Rathod Motors', r });
};
/* five things of his father's, each with a word of its own */
const LEFTBY = ['stl', 'cal', 'brd', 'ran', 'ph'],
  leftSeen = () => LEFTBY.filter(k => GRJ.seen()[k]).length;
/* what he mutters while something lies open before him: the subtitles are hidden then, so the words stand on the card as well */
const mutter = L => {
  SUBS.show('raghu', L);
  if (typeof PANEL !== 'undefined' && PANEL.on && PANEL.el) panelSay(sayName('raghu'), tx3(L));
};
/* the open book: which lines he has read */
function openBook(c) {
  c.read = c.read || new Set();
  GRJ.read('ledger', {
    look: id => {
      if (!id || c.read.has(id)) return;
      c.read.add(id);
      if (id === 'last') CANON.know('gate2', 'ledger');
      const q = CANON.line(id);
      if (!q || q.st !== 'gone' || id === 'last') return;
      c.red = (c.red || 0) + 1;
      if (c.red === 1) mutter(['Why is the address crossed out?', 'पता क्यों काटा है?', 'पत्ता का खोडलाय?']);
      else if (c.red === 2) mutter(['Another one.', 'एक और।', 'अजून एक.']);
    },
    close: () => (c.shut = 1),
  });
}
/* the notice on the shutter that does not open. He may read it before the old man comes, or after */
function readNotice(c) {
  GRJ.read('notice', {
    close: () => {
      if (c.note) return;
      c.note = 1;
      CANON.know('notice', 'shutter');
      SUBS.show('raghu', ['The thirtieth. Today is the eleventh.', 'तीस तारीख। आज ग्यारह है।', 'तीस तारीख. आज अकरा.']);
    },
  });
}
/* he has the key. The shutter, the dead switch, the phone as a lamp; then his father's things, until somebody sees the light from outside */
function* darkGarage(c) {
  if (GRJ.on()) RG.seen = {};
  else ACTI.seen = {};
  GRJ.use('photo', 'Baba', () => {
    GRJ.seen().ph = 1;
    SUBS.show('raghu', [
      'The same picture. He had it framed. I had it folded.',
      'वही तस्वीर। उन्होंने फ्रेम करवाई थी। मैंने मोड़ के रखी थी।',
      'तोच फोटो. त्यांनी फ्रेम केला होता. मी घडी घालून ठेवला होता.',
    ]);
  });
  GRJ.use('ledger', 'Open the ledger', () => openBook(c));
  GRJ.use('notice', 'Read the notice', () => readNotice(c));
  if (!GRJ.on()) {
    for (const [k, id] of [
      ['stool', 'stl'],
      ['calendar', 'cal'],
      ['board', 'brd'],
      ['rani', 'ran'],
      ['switch', 'sw'],
    ])
      GRJ.use(k, 'Look', () => {
        GRJ.seen()[id] = 1;
      });
    GRJ.use('bay', 'Lift the shutter', () => {
      ACTI.st.sh0 = 1;
      GRJ.free('bay');
    });
    MIS.acts = [ACTI.near];
  }
  if (GRJ.open() < 0.5) {
    const m = spotMark('bay', 1.2);
    UI.obj('Open the shop once: lift the shutter  {act}');
    yield () => GRJ.open() > 0.5;
    unmark(m);
  }
  /* the switch only clicks. Whoever does not look for it finds the same out a little later */
  {
    const m = spotMark('switch', 0.7),
      q = GRJ.at('inside');
    let t = 0;
    UI.obj('Go in. The switch is on the left wall  {act}');
    yield dt => {
      if (hyp(PL.x - q[0], PL.z - q[2]) < 9) t += dt;
      return GRJ.seen().sw || t > 26;
    };
    unmark(m);
    UI.obj('');
    yield () => !UI.talking;
    yield wait(0.5);
    ACTI.phone();
    if (SND.ui) SND.ui(1);
    yield* say('raghu', ['The phone, then.', 'तो फिर फ़ोन ही सही।', 'मग फोनच.']);
  }
  let t = 0,
    last = -1;
  yield dt => {
    t += dt;
    const k = leftSeen();
    if (k !== last) UI.obj('Look round. Nobody has touched anything  ·  ' + (last = k) + ' / 5');
    ACTI.phone();
    return !PANEL.on && ((k > 2 && t > 12 && !UI.talking) || t > 85);
  };
  MIS.x.looked = leftSeen();
  /* somebody has seen the light */
  UI.obj('');
  yield wait(1.4);
  for (let i = 0; i < 3; i++) {
    if (SND.clank) SND.clank(0.3);
    yield wait(0.32);
  }
  yield* say('baban', ['I saw a light. ... Is somebody there?', 'बत्ती दिखी। ... कोई है क्या?', 'उजेड दिसला. ... कोणी आहे का?']);
  const m = spotMark('bay', 1.0),
    q = GRJ.at('inside');
  let w = 0;
  UI.obj('Somebody is at the shutter');
  yield dt => {
    w += dt;
    return hyp(PL.x - q[0], PL.z - q[2]) < 2.6 || w > 16;
  };
  unmark(m);
  UI.obj('');
}
/* the notice on the shutter that does not open, and then the ledger */
function* redLines(c) {
  c.read = c.read || new Set();
  ACTI.phone();
  let shown = '';
  GRJ.use('ledger', 'Open the ledger', () => openBook(c));
  GRJ.use('notice', 'Read the notice', () => readNotice(c));
  if (!GRJ.on()) MIS.acts = [ACTI.near];
  if (!c.note) {
    const m = spotMark('notice', 0.9);
    UI.obj('There is a paper on the other shutter. Read it  {act}');
    yield () => c.note;
    unmark(m);
    UI.obj('');
    yield () => !UI.talking;
  }
  /* whoever has looked into the book before knows the first line already; the others of the same kind he still has to find */
  const b = spotMark('ledger', 0.8);
  c.shut = 0;
  yield () => {
    const s = c.read.has('pednekar')
      ? 'More addresses are crossed out in red. Go through the pages  {act}'
      : 'Look for Pednekar in the ledger  {act}';
    if (s !== shown) UI.obj((shown = s));
    MIS.x.looked = Math.max(MIS.x.looked || 0, leftSeen());
    return (c.red || 0) > 2 ? !UI.talking : c.read.has('pednekar') && c.shut && !PANEL.on;
  };
  unmark(b);
  if (PANEL.on) closePanel();
  UI.obj('');
  CANON.know('address', 'ledger');
  GRJ.free();
}
campaign({
  id: 'M01',
  title: 'Last Stop, Home',
  dev: 'शेवटचा स्टॉप, घर',
  act: 'Act I',
  brief: 'Five years away. Imran waits outside Marine Lines station.',
  at: () => {
    const k = ML1.kerb();
    return [k.x, k.z];
  },
  medal: ['Bring Imran’s car home without a new scratch', () => !MIS.x.scratch],
  medal2: ['Look at all five things he left behind in the garage', () => (MIS.x.looked || 0) >= 5],
  films: ['M01_train', 'M01_imran', 'M01_farewell', 'M01_customer', 'M01_ledger'],
  faces: ['imran', 'savita', 'kavya', 'rustom', 'baban'],
  told: [
    'Arjun came home five years late. His mother gave him a key, and an old man paid a debt for a house that, on paper, never existed.',
    'अर्जुन पाँच साल देर से घर लौटा। आई ने एक चाबी दी, और एक बुज़ुर्ग ने उस घर का क़र्ज़ चुकाया जो काग़ज़ पर कभी था ही नहीं।',
    'अर्जुन पाच वर्षं उशिरा घरी आला. आईने एक किल्ली दिली, आणि एका म्हाताऱ्याने अशा घरापोटी उधारी फेडली, जे कागदावर कधी नव्हतंच.',
  ],
  *run() {
    const k = MIS.take(),
      c = {},
      first = MIS.i === GAME.mission && !JOBS.done.has('Last Stop, Home');
    MIS.quiet();
    ACTI.run = true;
    ACTI.won = false;
    if (!first) ACTI.keep();
    /* ---------- the train ---------- */
    if (k < 1) {
      if (first && !CANON.corners() && PL.money <= 340) {
        /* what is left of five years */
        PL.money = 2500;
        if (typeof KHATA !== 'undefined') KHATA.last = 2500;
      }
      ACTI.stage(0, true);
      ACTI.sky(0.85, 18.83);
      CANON.day(1);
      const ink = ACTI.fresh;
      ACTI.fresh = false;
      yield* film(ink ? 'M01_train' : 'M01_train2', c);
      MIS.seen = true;
      MIS.cp(1);
    }
    /* ---------- the platform, the stairs, the street ---------- */
    if (k < 2) {
      ACTI.sky(0.8, 18.9);
      if (k === 1) {
        ACTI.stage(0, true);
        ML1.put(MIS.at);
      }
      const v = imranAt(c),
        A = marker(...ML1.foot, { icon: 'M', label: 'Stairs', r: 1.3, y: ML1.stand()[3] }),
        B = marker(c.im.b.x, c.im.b.z, { icon: 'M', label: 'Imran', r: 1.6 });
      let t = 0,
        way = 0,
        cg = 1,
        mail = 0,
        ox = PL.x,
        oz = PL.z;
      UI.setRoute(null);
      UI.obj('Find Imran outside the station');
      yield dt => {
        const low = PL.y < -2.2,
          d = hyp(PL.x - B.x, PL.z - B.z);
        t += dt;
        way += Math.min(1, hyp(PL.x - ox, PL.z - oz));
        ox = PL.x;
        oz = PL.z;
        A.hide = !low;
        B.hide = low;
        if (!mail && (way > 16 || t > 11) && !PHONE.on) {
          mail = 1;
          ACTI.mail(
            'kavya',
            [
              'Anna. The train was due at 6.40. Aai has asked four times. I have not.',
              'अण्णा। ट्रेन 6:40 की थी। आई चार बार पूछ चुकी है। मैंने एक बार भी नहीं।',
              'अण्णा. ट्रेन 6.40 ची होती. आईने चार वेळा विचारलं. मी एकदाही नाही.',
            ],
            [
              [
                ['Ten minutes.', 'दस मिनट।', 'दहा मिनिटं.'],
                ['Five years and ten minutes.', 'पाँच साल और दस मिनट।', 'पाच वर्षं आणि दहा मिनिटं.'],
                () => (MIS.x.wrote = 1),
              ],
              [
                ['Tell Aai I am here.', 'आई को बता, मैं पहुँच गया।', 'आईला सांग, पोचलो.'],
                ['Tell her yourself. That is the whole idea.', 'ख़ुद बताओ। वही तो बात है।', 'स्वतः सांग. तोच तर मुद्दा आहे.'],
                () => (MIS.x.wrote = 1),
              ],
            ],
          );
        }
        /* one hears him before one sees him */
        if ((cg -= dt) < 0) {
          cg = 3.4 + rng() * 2.6;
          if (d < 90) ACTI.cough(v, sat(1.1 - d / 75) * (low ? 0.35 : 1));
        }
        return !PL.on && !low && d < 4.6 && Math.abs(PL.y - c.im.b.y) < 1.6;
      };
      unmark(A);
      unmark(B);
      UI.obj('');
      yield* film('M01_imran', c);
      MIS.cp(2);
    }
    /* ---------- the way home ---------- */
    if (k < 3) {
      ACTI.sky(0.7, 19.05);
      if (k === 2) {
        ACTI.stage(0, true);
        atDoor(imranAt(c, true));
      }
      const b = MIS.bumps;
      yield* rideHome(c);
      MIS.x.scratch = MIS.bumps - b;
      MIS.cp(3);
    }
    /* gone on with later: Imran's car stands before the house, as they left it */
    if (k > 2) {
      const h = GRJ.at('kerb');
      c.v = ACTI.car(h[0], h[2], h[3]);
    }
    /* ---------- the farewell ---------- */
    if (k < 4) {
      ACTI.sky(0.6, 19.75);
      yield* film('M01_farewell', c);
      MIS.cp(4);
    }
    /* ---------- the garage in the dark, and the first customer ---------- */
    if (k < 5) {
      ACTI.sky(0.5, 20.8);
      if (k === 4) {
        ACTI.stage(3, true);
        inWhite(true);
        const q = GRJ.at('farewell');
        placePlayer(q[0], q[2], GRJ.yaw + 1.34);
      }
      yield* darkGarage(c);
      yield* film('M01_customer', c);
      CANON.know('address', 'baban');
      CANON.know('address', 'receipt');
      MIS.cp(5);
    }
    /* ---------- the notice and the ledger ---------- */
    ACTI.sky(0.4, 21.2);
    if (k === 5) {
      ACTI.stage(5, true);
      inWhite(true);
      const [x, z] = GRJ.w(-1.0, -1.2);
      placePlayer(x, z, GRJ.yaw + 0.4);
    }
    yield* redLines(c);
    yield* film('M01_ledger', c);
    if (MIS.x.wrote) CANON.add('kavya', 2, 'answered her message');
    CANON.add('imran', 3, 'drove home with him');
    CANON.add('savita', 5, 'opened the shop for one night');
    CANON.add('trust.workshop', 3, 'whenever you can');
    CANON.biz('garage', { open: 0, power: 0, notice: 1, due: 20 });
    ACTI.won = true;
    if (!ACTI.keepLoan()) {
      ACTI.cab(first);
      if (first) GRJ.set({ rani: 2 });
    }
    if (first)
      PHONE.later = {
        t: 9,
        who: sayName('kavya'),
        txt: tx3([
          'Aai asks whether the lamp is still burning. I told her I can see it from here.',
          'आई पूछ रही है दीया अभी जल रहा है क्या। मैंने कहा, यहाँ से दिख रहा है।',
          'आई विचारतेय दिवा अजून चालू आहे का. म्हटलं, इथून दिसतोय.',
        ]),
      };
    return MIS.pay(200);
  },
});
storyWords(`Act I|अंक एक|अंक एक
The Corners|नुक्कड़ के क़िस्से|नाक्यावरच्या गोष्टी
Go on|आगे बढ़ें|पुढे चला
From the start|शुरू से|सुरुवातीपासून
The Corners: the blue star on the map is the next story from the street  {map}|नुक्कड़ के क़िस्से: नक्शे का नीला सितारा सड़क की अगली कहानी है  {map}|नाक्यावरच्या गोष्टी: नकाशावरचा निळा तारा म्हणजे रस्त्यावरची पुढची गोष्ट  {map}
The story goes on here|कहानी यहाँ आगे बढ़ती है|गोष्ट इथे पुढे जाते
Last Stop, Home|आख़िरी स्टॉप, घर|शेवटचा स्टॉप, घर
Five years away. Imran waits outside Marine Lines station.|पाँच साल बाद वापसी। इमरान मरीन लाइन्स स्टेशन के बाहर इंतज़ार कर रहा है।|पाच वर्षांनी परत. इम्रान मरीन लाइन्स स्टेशनबाहेर वाट बघतोय.
Bring Imran’s car home without a new scratch|इमरान की गाड़ी बिना नई खरोंच के घर पहुँचाएँ|इम्रानची गाडी नवीन ओरखडा न लागता घरी न्या
Look at all five things he left behind in the garage|गैरेज में उनकी छोड़ी हुई पाँचों चीज़ें देखें|गॅरेजमध्ये त्यांनी मागे ठेवलेल्या पाचही गोष्टी बघा
Find Imran outside the station|स्टेशन के बाहर इमरान को ढूँढें|स्टेशनबाहेर इम्रानला शोधा
Stairs|सीढ़ियाँ|जिना
Get in on the driver’s side  {enter}|ड्राइवर की तरफ़ से बैठें  {enter}|ड्रायव्हरच्या बाजूने बसा  {enter}
Drive home|घर चलें|घरी चला
Stop in front of the garage|गैरेज के सामने रुकें|गॅरेजसमोर थांबा
Go to the yard of the garage|गैरेज के आँगन में जाएँ|गॅरेजच्या अंगणात जा
Back to Imran’s car  {enter}|वापस इमरान की गाड़ी में  {enter}|परत इम्रानच्या गाडीत  {enter}
Open the shop once: lift the shutter  {act}|एक बार दुकान खोलें: शटर उठाएँ  {act}|एकदा दुकान उघडा: शटर उचला  {act}
Go in. The switch is on the left wall  {act}|अंदर जाएँ। स्विच बाईं दीवार पर है  {act}|आत जा. स्विच डाव्या भिंतीवर आहे  {act}
Look round. Nobody has touched anything|चारों ओर देखें। किसी ने कुछ नहीं छुआ|आजूबाजूला बघा. कोणी काही हलवलेलं नाही
Somebody is at the shutter|शटर पर कोई है|शटरपाशी कोणीतरी आहे
There is a paper on the other shutter. Read it  {act}|दूसरे शटर पर एक काग़ज़ लगा है। उसे पढ़ें  {act}|दुसऱ्या शटरवर एक कागद आहे. तो वाचा  {act}
Look for Pednekar in the ledger  {act}|बही में पेडणेकर को ढूँढें  {act}|वहीत पेडणेकरांना शोधा  {act}
More addresses are crossed out in red. Go through the pages  {act}|और भी पते लाल से काटे गए हैं। पन्ने पलटें  {act}|आणखीही पत्ते लाल रेघेने खोडलेत. पानं चाळा  {act}
Read the notice|नोटिस पढ़ें|नोटीस वाचा
Open the ledger|बही खोलें|वही उघडा
Look|देखें|बघा
Rathod Motors|राठौड़ मोटर्स|राठोड मोटर्स`);
