/* ============================================================
   18p  THINGS THAT HAPPEN: now and then the street has something going on near you. One at a time, never during a job or a
        mission, and walking past is always allowed
   ============================================================ */
const EVT = { on: null, co: null, wait: null, t: 75, n: {}, last: '', junk: [], x: 0, z: 0, life: 0, seen: 0 },
  HAPPEN = [];
/* a small orchestra of its own: a wedding band, a man with a harmonium. Louder as you come closer */
const TUNES = { C: null, vol: 0.8, out: null, on: null };
{
  const AC = window.AudioContext || window.webkitAudioContext,
    i = SND.init,
    v = SND.vol;
  SND.init = () => {
    if (AC && !window.GAME_AUDIO)
      try {
        window.GAME_AUDIO = new AC();
      } catch (e) {}
    i();
    if (!TUNES.C && window.GAME_AUDIO && window.GAME_AUDIO.createGain) {
      TUNES.C = window.GAME_AUDIO;
      TUNES.out = TUNES.C.createGain();
      TUNES.out.gain.value = TUNES.vol;
      TUNES.out.connect(TUNES.C.destination);
    }
  };
  SND.vol = x => {
    TUNES.vol = x;
    if (TUNES.out) TUNES.out.gain.value = x * tune.volume;
    v(x);
  };
}
/* one voice, one drum */
function voiceAt(t, f, d, g, pan, kind) {
  const C = TUNES.C;
  if (!C || g < 0.003) return;
  const p = C.createStereoPanner ? C.createStereoPanner() : C.createGain();
  if (p.pan) p.pan.value = pan;
  p.connect(TUNES.out);
  const e = C.createGain(),
    lp = C.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = kind === 'brass' ? 2400 : 1500;
  lp.Q.value = 0.8;
  e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(g, t + (kind === 'brass' ? 0.025 : 0.05));
  e.gain.setValueAtTime(g * 0.8, t + d * 0.7);
  e.gain.linearRampToValueAtTime(0, t + d);
  lp.connect(e);
  e.connect(p);
  for (const [ty, m, a] of kind === 'brass'
    ? [
        ['sawtooth', 1, 0.5],
        ['sawtooth', 1.006, 0.4],
        ['square', 0.5, 0.14],
      ]
    : [
        ['square', 1, 0.22],
        ['sawtooth', 2, 0.12],
        ['sawtooth', 1.004, 0.22],
      ]) {
    const o = C.createOscillator(),
      q = C.createGain();
    o.type = ty;
    o.frequency.value = f * m;
    if (kind !== 'brass') {
      o.detune.setValueAtTime(0, t);
      o.detune.linearRampToValueAtTime(9, t + d);
    }
    q.gain.value = a;
    o.connect(q);
    q.connect(lp);
    o.start(t);
    o.stop(t + d + 0.02);
  }
}
function drumAt(t, hi, g, pan) {
  const C = TUNES.C;
  if (!C || g < 0.004) return;
  const p = C.createStereoPanner ? C.createStereoPanner() : C.createGain();
  if (p.pan) p.pan.value = pan;
  p.connect(TUNES.out);
  const e = C.createGain(),
    o = C.createOscillator(),
    f = hi ? 340 : 96,
    d = hi ? 0.09 : 0.24;
  o.type = hi ? 'triangle' : 'sine';
  o.frequency.setValueAtTime(f * 1.7, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
  e.gain.setValueAtTime(g, t);
  e.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(e);
  e.connect(p);
  o.start(t);
  o.stop(t + d + 0.02);
}
/* scores: semitones over a root, one number per eighth; null holds the note */
const SCORES = {
  baraat: {
    bpm: 138,
    root: 349,
    kind: 'brass',
    m: [
      0,
      0,
      4,
      5,
      7,
      null,
      5,
      4,
      5,
      5,
      4,
      0,
      2,
      null,
      null,
      null,
      0,
      0,
      4,
      5,
      7,
      null,
      9,
      7,
      5,
      4,
      2,
      4,
      0,
      null,
      null,
      null,
      7,
      7,
      9,
      11,
      12,
      null,
      11,
      9,
      7,
      9,
      7,
      5,
      4,
      null,
      null,
      null,
      5,
      5,
      4,
      2,
      4,
      4,
      2,
      0,
      2,
      4,
      2,
      -3,
      0,
      null,
      null,
      null,
    ],
    d: 'X.x.X.xxX.x.Xxx.',
  },
  street: {
    bpm: 92,
    root: 262,
    kind: 'reed',
    m: [0, null, 1, 4, 5, null, 4, 1, 0, null, null, -4, -2, null, 0, null, 5, null, 7, 8, 7, 5, 4, null, 5, 4, 1, 4, 0, null, null, null],
    d: 'X..x..x.X..x.xx.',
  },
};
function playTune(k, x, z, r = 60) {
  TUNES.on = k ? { s: SCORES[k], x, z, r, i: 0, t: TUNES.C ? TUNES.C.currentTime + 0.1 : 0 } : null;
}
HOOK.sim.push(() => {
  const T = TUNES.on,
    C = TUNES.C;
  if (!T || !C) return;
  const now = C.currentTime,
    step = 30 / T.s.bpm;
  if (T.t < now) T.t = now + 0.05;
  while (T.t < now + 0.35) {
    const dx = T.x - camera.position.x,
      dz = T.z - camera.position.z,
      d = hyp(dx, dz),
      g = Math.pow(Math.max(0, 1 - d / T.r), 1.6),
      c = Math.cos(CAM.yaw),
      s = Math.sin(CAM.yaw),
      pan = clamp(-(dx * c - dz * s) / Math.max(6, d), -1, 1) * 0.7,
      n = T.s.m[T.i % T.s.m.length],
      b = T.s.d[T.i % T.s.d.length];
    if (g > 0.004) {
      if (n !== null) {
        let L = 1;
        while (T.s.m[(T.i + L) % T.s.m.length] === null && L < 6) L++;
        voiceAt(T.t, T.s.root * Math.pow(2, n / 12), step * L * 0.95, g * 0.16, pan, T.s.kind);
        if (T.s.kind === 'brass') voiceAt(T.t, T.s.root * 0.5 * Math.pow(2, n / 12), step * L * 0.9, g * 0.08, pan * 0.5, 'brass');
      }
      if (b !== '.') drumAt(T.t, b === 'x', g * (b === 'X' ? 0.5 : 0.16), -pan * 0.3);
    }
    T.t += step;
    T.i++;
  }
});
/* ---------- the engine ---------- */
const evtFree = () =>
  GAME.on &&
  !EVT.on &&
  !GAME.active &&
  !SIDE.on &&
  !GAME.war &&
  !GAME.raid &&
  !RACE.on &&
  FARE.st !== 2 &&
  !PANEL.on &&
  !PHONE.cam &&
  !GAME.fade &&
  !PL.dead &&
  !PL.sea &&
  WANTED.stars === 0 &&
  GAME.lock <= 0;
function evtStart(E, spot) {
  const V = EVT;
  if (V.on) evtEnd();
  V.on = E;
  V.wait = null;
  V.junk = [];
  V.life = 0;
  V.seen = 0;
  V.x = spot[0];
  V.z = spot[1];
  V.last = E.k;
  V.mk = null;
  V.co = E.run(spot);
  evtNext();
}
function evtNext() {
  const V = EVT;
  let r;
  try {
    r = V.co.next();
  } catch (e) {
    console.error('event ' + (V.on && V.on.k) + ': ' + ((e && e.stack) || e));
    evtEnd();
    return;
  }
  if (!V.on) return;
  if (r.done) {
    V.n[V.on.k] = (V.n[V.on.k] || 0) + 1;
    evtEnd();
  } else V.wait = r.value;
}
function evtEnd() {
  const V = EVT;
  if (!V.on) return;
  V.on = V.co = V.wait = null;
  V.t = 100 + rng() * 120;
  if (V.mk) {
    unmark(V.mk);
    V.mk = null;
  }
  V.act = null;
  playTune(null);
  for (const f of V.junk.splice(0)) f();
}
HOOK.sim.push(dt => {
  const V = EVT;
  if (V.on) {
    V.life += dt;
    const d = away(V.x, V.z);
    if (d < 30) V.seen = 1;
    if (d > 95 || V.life > (V.on.max || 150) || GAME.active || GAME.war || RACE.on || WANTED.stars > 2 || PL.dead) {
      evtEnd();
      return;
    }
    if (V.wait && !V.wait(dt)) return;
    evtNext();
    return;
  }
  if (!evtFree()) return;
  if ((V.t -= dt) > 0) return;
  V.t = 8;
  if (PL.on && Math.abs(PL.on.v) > 14) return;
  const h = clockH(),
    L = HAPPEN.filter(E => E.k !== V.last && (!E.when || E.when(h)));
  for (let i = 0; i < 6; i++) {
    let w = L.reduce((a, E) => a + E.w, 0) * rng();
    const E = L.find(e => (w -= e.w) <= 0) || L[0];
    if (!E) return;
    const s = E.at ? E.at() : evtSpot(28, 60);
    if (s) {
      evtStart(E, s);
      return;
    }
  }
});
/* a piece of pavement near you, a little ahead if possible */
function evtSpot(r0, r1, free = 1.2) {
  for (let i = 0; i < 26; i++) {
    const a = (PL.on ? PL.on.yaw : CAM.yaw) + (rng() - 0.5) * (i < 14 ? 1.8 : TAU),
      r = lerp(r0, r1, rng()),
      x = PL.x + Math.sin(a) * r,
      z = PL.z + Math.cos(a) * r,
      q = sidewalkNear(x, z, 60),
      d = away(q[0], q[1]);
    if (d < r0 * 0.7 || d > r1 * 1.4 || distSolid(q[0], q[1], free) || blockAt(q[0], q[1]) < 0 || !LAND(q[0], q[1])) continue;
    const e = nearestEdge(q[0], q[1], 40, e => e.cls < 5);
    return e ? [q[0], q[1], Math.atan2(...(o => [o.x - q[0], o.z - q[1]])(edgeAt(e.e, e.s, {}))), e] : null;
  }
  return null;
}
/* people of an event go home when it is over */
const cast = (x, z, yaw, o) => {
    const p = extra(x, z, yaw, Object.assign({ stay: 1 }, o));
    EVT.junk.push(() => {
      if (!p.gone) sendAway(p);
    });
    return p;
  },
  evtMark = (p, label) => {
    const V = EVT;
    if (V.mk) unmark(V.mk);
    V.mk = marker(p.x, p.z, { icon: '!', label, r: 1.4, col: [1.3, 0.5, 0.9] });
    V.mk.follow = p;
    return V.mk;
  },
  dist = p => away(p.x, p.z);
HOOK.sim.push(() => {
  const m = EVT.mk;
  if (m && m.follow) {
    m.x = m.follow.x;
    m.z = m.follow.z;
  }
});
firstAct(() => {
  const a = EVT.on && EVT.act;
  return a && !PL.on && hyp(a.p.x - PL.x, a.p.z - PL.z) < (a.r || 2) ? { txt: a.txt, fn: a.fn } : null;
});
const askE = (p, txt, r) => {
  let hit = false;
  EVT.act = {
    p,
    txt,
    r,
    fn: () => {
      hit = true;
      EVT.act = null;
    },
  };
  return () => hit;
};
const thanks = (n, what, once) => {
  if (n) {
    earn(what, n, once);
    UI.toast('+₹' + n);
  }
  respect(1);
  SND.jingle('blip');
};
/* ---------- a bag is snatched, on foot ---------- */
HAPPEN.push({
  k: 'bag',
  w: 3,
  max: 90,
  run: function* (s) {
    const v = cast(s[0], s[1], s[2], { role: 'saree', ty: 'kurti', st: 'wave' }),
      e = s[3],
      o = edgeAt(e.e, e.s, {}),
      dir = (s[0] - PL.x) * o.dx + (s[1] - PL.z) * o.dz > 0 ? 1 : -1,
      t = cast(s[0] + o.dx * dir * 3, s[1] + o.dz * dir * 3, Math.atan2(o.dx * dir, o.dz * dir), {
        ty: 'youth',
        role: 'man',
        shirt: '#2b2d31',
      });
    t.hold = false;
    t.hp = 26;
    let free = true;
    SND.shout(v);
    UI.say('Woman', pickL(['My bag! Stop him! My bag!', 'Chor! Chor! Somebody catch him!', 'That is my bag! The keys are in it!']), 2.6);
    evtMark(t, 'Bag thief');
    t.brain = (p, dt) => {
      if (p.st === 'down' || !free) {
        p.sp = 0;
        return;
      }
      p.st = 'walk';
      const near = dist(p) < 16;
      p.sp = damp(p.sp, near ? 5.0 : 3.8, 4, dt);
      let y = Math.atan2(o.dx * dir, o.dz * dir);
      if (dist(p) < 7) y = Math.atan2(p.x - PL.x, p.z - PL.z);
      p.yaw = dampA(p.yaw, y + Math.sin(p.t * 1.7) * 0.25, 6, dt);
      p.x += Math.sin(p.yaw) * p.sp * dt;
      p.z += Math.cos(p.yaw) * p.sp * dt;
      if (pushOut(p, 0.32)) p.yaw += 0.9;
      p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y + 0.4)), 14, dt);
    };
    let miss = 0;
    yield dt => {
      EVT.x = t.x;
      EVT.z = t.z;
      miss = dist(t) > 60 ? miss + dt : 0;
      if (miss > 5) return true;
      return t.st === 'down' || (!PL.on && dist(t) < 1.15 && t.st !== 'down');
    };
    if (miss > 5) {
      if (EVT.seen) UI.say('Woman', 'Gone. The bag was empty anyway. Let him be surprised.', 3);
      return;
    }
    free = false;
    t.brain = null;
    if (t.st !== 'down') {
      t.st = 'cower';
      t.hold = true;
    }
    UI.say('Thief', pickL(['Okay, okay! It smells of onions anyway!', 'You run fast for a taxi driver.', 'Take it. I have a cramp.']), 2.2);
    yield askE(t, 'Take the bag back', 2.4);
    SND.jingle('blip');
    evtMark(v, 'Her bag');
    EVT.x = v.x;
    EVT.z = v.z;
    v.st = 'wave';
    yield () => dist(v) < 2.4 && !PL.on;
    v.st = 'talk';
    UI.say(
      'Woman',
      pickL(['God bless you, beta. Here, for tea. And samosas.', 'You ran after him! For me! I will tell my whole building.']),
      2.8,
    );
    thanks(90, 'A bag brought back');
    yield secs(3);
  },
});
/* ---------- a car that will not start ---------- */
HAPPEN.push({
  k: 'push',
  w: 3,
  max: 200,
  at: () => {
    const s = evtSpot(26, 58);
    if (!s) return null;
    const r = roadSpot(s[0], s[1], 40, 4);
    let ok = !bridgeAt(r.x, r.z).on;
    vehiclesNear(r.x, r.z, 9, v => {
      if (v.keep || v === PL.on) ok = false;
    });
    return ok ? [r.x, r.z, r.yaw] : null;
  },
  run: function* (s) {
    vehiclesNear(s[0], s[1], 8, v => {
      if (!v.keep && v !== PL.on) v.gone = true;
    });
    const c = newVeh(pickL(['hatch', 'taxi', 'sedan']), s[0], s[1], s[2], { ai: 'parked', keep: true, noEnter: true, lights: 0.3 });
    c.y0 = c.y = groundAt(s[0], s[1], 30);
    VEHS.push(c);
    EVT.junk.push(() => {
      c.keep = false;
      c.noEnter = false;
      c.turn = 0;
      if (c.driver) driveOff(c);
      else c.left = 0;
    });
    const sn = Math.sin(s[2]),
      cs = Math.cos(s[2]);
    let sp = null;
    for (const q of [-1, 1]) {
      const x = s[0] + q * cs * (c.S.hw + 1),
        z = s[1] - q * sn * (c.S.hw + 1);
      if (!distSolid(x, z, 0.35)) sp = [x, z];
    }
    const p = cast(...(sp || [s[0] + cs * 2, s[1] - sn * 2]), s[2] + PI, { ty: 'uncle', role: 'uncle', st: 'wave' });
    evtMark(p, 'Needs a push');
    let push = 0,
      told = 0;
    EVT.push = { c, k: 0 };
    yield dt => {
      c.turn = 1 + (((GU.uTime.value * 2) | 0) % 2);
      if (dist(p) < 16 && !told) {
        told = 1;
        p.st = 'talk';
        UI.say(
          'Driver',
          pickL([
            'Bhau! Battery is dead! One push, please!',
            'She was fine yesterday. Help me push?',
            'Push from behind, I will do the shouting.',
          ]),
          3,
        );
        UI.toast('Stand behind the car and walk into it');
      }
      const S = c.S,
        [lx, lz] = inFrame(c, PL.x, PL.z),
        at = !PL.on && Math.abs(lx) < S.hw && lz < -S.hl + 0.1 && lz > -S.hl - 0.75 && Math.cos(PL.yaw - c.yaw) > 0.6,
        go = at && (IN.my > 0.3 || IN.mx || KEY.KeyW) ? 1 : 0;
      EVT.push.k = damp(EVT.push.k, go, 5, dt);
      const v = 1.15 * EVT.push.k;
      if (go && !hitsAhead(c)) {
        c.x += Math.sin(c.yaw) * v * dt;
        c.z += Math.cos(c.yaw) * v * dt;
        c.spin += (v * dt) / S.wr;
        c.v = v;
        push += v * dt;
        PL.x += Math.sin(c.yaw) * v * dt * 0.9;
        PL.z += Math.cos(c.yaw) * v * dt * 0.9;
        PL.st = Math.max(5, PL.st - 4 * dt);
        EVT.x = c.x;
        EVT.z = c.z;
      } else c.v = 0;
      if (push > 0) UI.obj('Pushing  ·  ' + Math.min(100, Math.round((push / 9) * 100)) + ' per cent');
      return push > 9;
    };
    EVT.push = null;
    UI.obj('');
    for (let i = 0; i < 4; i++) burst('smoke', c.x - Math.sin(c.yaw) * c.S.hl, c.y0 + 0.4, c.z - Math.cos(c.yaw) * c.S.hl, 4);
    SND.horn3D(c);
    p.st = 'talk';
    UI.say('Driver', pickL(['It lives! You are a good man with good shoulders!', 'Do not let it stop! No, let ME not let it stop!']), 2.8);
    thanks(60, 'Pushed a car');
    yield secs(2.2);
    p.gone = true;
    p.keep = false;
    c.driver = srgb('#c9c2b0');
    c.noEnter = false;
    SND.door();
    driveOff(c);
    yield secs(0.5);
  },
});
const hitsAhead = c => {
  let bad = false;
  const x = c.x + Math.sin(c.yaw) * (c.S.hl + 1.2),
    z = c.z + Math.cos(c.yaw) * (c.S.hl + 1.2);
  vehiclesNear(x, z, 3, q => {
    if (q !== c) bad = true;
  });
  return bad || distSolid(x, z, 0.7);
};
/* both hands on the boot while he pushes */
{
  const pp = procPost;
  procPost = function (c) {
    pp(c);
    const q = EVT.push;
    if (!q || c !== PL.person || q.k < 0.05 || c.st === 'down') return;
    const v = q.c,
      s = Math.sin(v.yaw),
      k = Math.cos(v.yaw),
      [lx] = inFrame(v, c.x, c.z),
      y = v.y0 + Math.min(1.02, v.S.h * 0.62);
    for (const [l, o] of [
      ['L', 0.22],
      ['R', -0.22],
    ]) {
      const x = clamp(lx, -v.S.hw + 0.3, v.S.hw - 0.3) + o;
      reach(c, l, v.x + x * k - s * (v.S.hl - 0.06), y, v.z - x * s - k * (v.S.hl - 0.06), l === 'L' ? 0.5 : -0.5, -1, -0.3, q.k, true);
    }
  };
}
/* ---------- two men and one opinion ---------- */
HAPPEN.push({
  k: 'quarrel',
  w: 3,
  max: 80,
  run: function* (s) {
    const c = Math.cos(s[2]),
      n = Math.sin(s[2]),
      a = cast(s[0] + c * 0.75, s[1] - n * 0.75, 0, { ty: 'uncle', role: 'uncle' }),
      b = cast(s[0] - c * 0.75, s[1] + n * 0.75, 0, { ty: 'youth', role: 'man' });
    a.yaw = Math.atan2(b.x - a.x, b.z - a.z);
    b.yaw = a.yaw + PI;
    const W = [0, 1, 2].map(i =>
      cast(s[0] + Math.sin(s[2] + 2 + i * 0.7) * 2.6, s[1] + Math.cos(s[2] + 2 + i * 0.7) * 2.6, s[2] + 2 + i * 0.7 + PI, {
        role: 'man',
        ty: ['cap', 'mouche', 'kurta'][i],
      }),
    );
    evtMark(a, 'A quarrel');
    const L = pickL([
      [
        ['Uncle', 'It was OUT! The umpire was asleep!'],
        ['Young man', 'He was asleep because you were explaining the rules!'],
        ['Uncle', '1996! I was there!'],
        ['Young man', 'You were in Pune!'],
      ],
      [
        ['Uncle', 'My foot was on that seat first!'],
        ['Young man', 'Your foot is not a ticket!'],
        ['Uncle', 'In 1979 people stood up for a foot!'],
        ['Young man', 'In 1979 people had seats!'],
      ],
      [
        ['Uncle', 'Vada pav with ketchup? KETCHUP?'],
        ['Young man', 'It is my vada pav!'],
        ['Uncle', 'It belongs to the city!'],
        ['Young man', 'Then let the city pay for it!'],
      ],
    ]);
    yield () => EVT.seen;
    const done = askE(a, 'Step between them', 3);
    let i = 0,
      t = 0,
      fist = 0;
    yield dt => {
      t -= dt;
      if (t <= 0) {
        t = 3.1;
        const l = L[i++ % 4];
        if (dist(a) < 26) UI.say(l[0], l[1], 2.7);
        a.st = i % 2 ? 'talk' : 'idle';
        b.st = i % 2 ? 'idle' : 'talk';
        if (i > 5) {
          fist++;
          const [p, q] = fist % 2 ? [a, b] : [b, a];
          p.st = 'punchR';
          p.at = 0;
          setTimeout(() => {
            if (p.st === 'punchR') p.st = 'idle';
            if (q.st !== 'down') {
              q.st = 'hit';
              q.at = 0;
              SND.punch(0.4);
            }
          }, 260);
        }
      }
      return done() || i > 11 || a.st === 'down' || b.st === 'down';
    };
    EVT.act = null;
    if (a.st === 'down' || b.st === 'down') {
      UI.say('Bystander', 'That is one way to end a discussion.', 2.6);
      yield secs(3);
      return;
    }
    if (i > 11) {
      UI.say('Uncle', 'Same time tomorrow? Good. Bring your father also.', 3);
      a.st = b.st = 'talk';
      yield secs(3);
      return;
    }
    PL.act = null;
    a.st = b.st = 'listen';
    UI.say(
      'Arjun',
      pickL([
        'Uncle. Brother. One chai, two halves. Finished.',
        'Whoever talks next pays the bill.',
        'Gentlemen, the whole street is late because of you.',
      ]),
      2.8,
    );
    yield secs(3);
    a.st = b.st = 'talk';
    for (const w of W) w.st = 'cheer';
    UI.say('Uncle', pickL(['He has a point. Annoying, but a point.', 'Fine. But it WAS out.']), 2.6);
    thanks(0);
    UI.toast('The street approves');
    PL.hp = Math.min(100, PL.hp + 10);
    yield secs(3);
  },
});
/* ---------- a lost visitor: point the right way ---------- */
HAPPEN.push({
  k: 'lost',
  w: 3,
  max: 120,
  run: function* (s) {
    const p = cast(s[0], s[1], s[2], { role: 'tourist', ty: 'tee', shirt: '#d8a83a', st: 'talk' });
    evtMark(p, 'Lost');
    const D = DROPS()
        .map(q => [q[0], q[1], q[2], hyp(q[1] - s[0], q[2] - s[1])])
        .filter(q => q[3] > 350 && q[3] < 2600),
      d = D[Math.floor(rng() * D.length)];
    if (!d) return;
    yield () => dist(p) < 12;
    p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
    UI.say(
      'Visitor',
      pickL([
        'Excuse me! The map says I am in the sea.',
        'Sir? Three people told me three directions.',
        'Hello! I think I have walked past this goat twice.',
      ]),
      2.8,
    );
    yield askE(p, 'Help the visitor', 2.4);
    const W = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
      b = Math.round(((Math.atan2(d[1] - PL.x, -(d[2] - PL.z)) + TAU) % TAU) / (TAU / 8)) % 8,
      opts = [b, (b + 3) % 8, (b + 5) % 8].sort(() => rng() - 0.5),
      step = Math.round(d[3] / 100) / 10;
    let ans = null;
    openPanel({
      title: 'Which way to ' + d[0] + '?',
      dev: 'रस्ता कुठे?',
      who: 'Visitor',
      line: 'I am looking for ' + d[0] + '. Please. My shoes are melting.',
      noItem: 1,
      verb: 'Point',
      back: 'Shrug',
      cam: () => camAt(p.x, CURB + 1.35, p.z, p.yaw + 0.3, 2.3, 0.04, 0.32, 40),
      rows: () =>
        opts
          .map(o => ({
            n: 'Straight ' + W[o],
            s: 'About ' + step + ' kilometres',
            pic: 'map',
            p: null,
            d: 'North is towards CSMT and Dadar, south is towards Colaba, west is the sea.',
            buy: () => {
              ans = o;
              closePanel();
            },
          }))
          .concat([
            {
              n: 'Put it on my map too',
              s: 'A look at the phone is not cheating',
              pic: 'lens',
              p: null,
              buy: () => {
                if (UI.way) {
                  unmark(UI.way);
                  UI.way = null;
                }
                const r = roadSpot(d[1], d[2], 200, 5);
                UI.way = marker(r.x, r.z, { icon: 'W', r: 1.4, col: [0.4, 1, 1.6], label: d[0] });
                UI.setRoute(UI.way);
                return 'Ah, the blue line! So it is that way.';
              },
            },
          ]),
      close: () => {
        if (ans === null) ans = -1;
      },
    });
    yield () => ans !== null;
    if (ans === b) {
      UI.say('Visitor', pickL(['Finally somebody who knows! Thank you, thank you!', 'You are a human compass, sir.']), 2.8);
      thanks(50, 'Showed the way');
    } else if (ans >= 0) {
      UI.say('Visitor', 'That way? Really? ...All right. Goodbye, civilisation.', 3);
      if (typeof sendMail === 'function')
        setTimeout(
          () =>
            sendMail('Lost visitor', 'Hello sir, I followed your direction. I am in a place called Thane. It is nice. I live here now.'),
          45000,
        );
    } else UI.say('Visitor', 'No? I will ask the goat.', 2.6);
    const y = Math.atan2(d[1] - p.x, d[2] - p.z);
    p.yaw = ans === b ? y : y + 2;
    p.st = 'idle';
    yield secs(2.5);
  },
});
/* ---------- the street musician ---------- */
HAPPEN.push({
  k: 'music',
  w: 2,
  max: 170,
  when: h => h > 8 && h < 23,
  run: function* (s) {
    const p = cast(s[0], s[1], s[2], { ty: 'kurta', role: 'kurta', shirt: '#c98a3a' });
    p.st = 'sit';
    p.sitOn = null;
    p.box = 1;
    const B = musicBox(p);
    EVT.junk.push(() => {
      B.visible = false;
    });
    evtMark(p, 'Street music');
    playTune('street', s[0], s[1], 42);
    const F = [0, 1, 2].map(i =>
      cast(s[0] + Math.sin(s[2] + (i - 1) * 0.7) * 2.7, s[1] + Math.cos(s[2] + (i - 1) * 0.7) * 2.7, s[2] + (i - 1) * 0.7 + PI, {
        role: ['uncle', 'suit', 'student'][i],
        ty: ['cap', 'salwar', 'youth'][i],
      }),
    );
    for (const f of F) f.st = 'listen';
    let t = 0;
    const paid = askE(p, 'Give ten rupees', 2.6);
    yield dt => {
      t += dt;
      if (t > 9 && dist(p) < 15) {
        t = 0;
        PL.st = Math.min(100, PL.st + 20);
      }
      return paid();
    };
    const q = deal('For the musician', 10);
    if (!q.ok) {
      UI.say('Musician', 'Ten rupees you do not have? Then this one is on me.', 3);
    } else {
      UI.say(
        'Musician',
        pickL(['For you, the monsoon song. It has fourteen verses.', 'May your clutch live long.', 'A man with ears! In this city!']),
        3,
      );
      respect(1);
      for (const f of F) f.st = 'cheer';
    }
    addMod('st', 1, 120, 'A song in the head');
    yield secs(24);
  },
});
const MBOX = { m: null };
function musicBox(p) {
  if (!MBOX.m) {
    const g = new GB(900);
    g.mat(K.wood, 0x7a3a1c, 0.45);
    g.box(-0.26, 0, -0.13, 0.26, 0.2, 0.13);
    g.box(-0.27, 0.2, -0.02, 0.27, 0.235, 0.14);
    g.mat(K.plain, 0xf2ecdc, 0.3);
    for (let i = 0; i < 21; i++) g.box(-0.24 + i * 0.023, 0.235, 0.02, -0.24 + i * 0.023 + 0.021, 0.245, 0.13);
    g.mat(K.plain, 0x141414, 0.3);
    for (let i = 0; i < 20; i++)
      if (![2, 6, 9, 13, 16].includes(i)) g.box(-0.24 + i * 0.023 + 0.014, 0.245, 0.02, -0.24 + i * 0.023 + 0.029, 0.255, 0.08);
    g.mat(K.plain, 0x5a1a18, 0.7);
    g.quad([-0.25, 0.02, -0.14], [-0.25, 0.28, -0.24], [0.25, 0.28, -0.24], [0.25, 0.02, -0.14]);
    g.quad([0.25, 0.02, -0.14], [0.25, 0.28, -0.24], [-0.25, 0.28, -0.24], [-0.25, 0.02, -0.14]);
    g.mat(K.metal, 0xd8b45a, 0.3, 0.9);
    g.lathe(
      0.55,
      0.1,
      [
        [0.001, 0.004],
        [0.07, 0.006],
        [0.1, 0.045],
        [0.105, 0.05],
      ],
      16,
    );
    for (let i = 0; i < 7; i++) g.disc(0.55 + Math.sin(i * 2.1) * 0.04, 0.012 + i * 0.003, 0.1 + Math.cos(i * 2.7) * 0.04, 0.014, 10);
    MBOX.m = new THREE.Mesh(g.geo(), MAT.kit);
    MBOX.m.castShadow = MBOX.m.receiveShadow = true;
    scene.add(MBOX.m);
  }
  const m = MBOX.m;
  m.position.set(p.x + Math.sin(p.yaw) * 0.52, CURB, p.z + Math.cos(p.yaw) * 0.52);
  m.rotation.y = p.yaw + PI;
  m.visible = true;
  return m;
}
/* ---------- a wedding on the move ---------- */
HAPPEN.push({
  k: 'baraat',
  w: 2,
  max: 170,
  when: h => h > 16 || h < 1,
  at: () => {
    for (let i = 0; i < 14; i++) {
      const a = CAM.yaw + (rng() - 0.5) * 2,
        r = 40 + rng() * 25,
        q = nearestEdge(PL.x + Math.sin(a) * r, PL.z + Math.cos(a) * r, 40, e => e.cls > 1 && e.cls < 5 && e.len > 60);
      if (!q || bridgeAt(PL.x + Math.sin(a) * r, PL.z + Math.cos(a) * r).on) continue;
      const o = edgeAt(q.e, clamp(q.s, 30, q.e.len - 20), {});
      if (away(o.x, o.z) < 24) continue;
      return [o.x, o.z, Math.atan2(o.dx, o.dz), q];
    }
    return null;
  },
  run: function* (s) {
    const e = s[3].e,
      S0 = clamp(s[3].s, 30, e.len - 20),
      side = e.two ? -1 : 0,
      half = e.two ? e.hw * 0.5 : 0;
    let pos = S0;
    const at = (ds, lat) => {
        const o = edgeAt(e, clamp(pos + ds, 1, e.len - 1), {}),
          w = side * half + lat;
        return [o.x - o.dz * w, o.z + o.dx * w, Math.atan2(o.dx, o.dz)];
      },
      A = [],
      put = (ds, lat, o, st) => {
        const q = at(ds, lat),
          p = cast(q[0], q[1], q[2], o);
        p.st = st;
        p.par = [ds, lat];
        p.hold = false;
        A.push(p);
        return p;
      };
    const car0 = at(-5.5, 0);
    vehiclesNear(car0[0], car0[1], 16, v => {
      if (!v.keep && v !== PL.on) v.gone = true;
    });
    const c = newVeh('sedan', car0[0], car0[1], car0[2], {
      ai: 'parked',
      keep: true,
      noEnter: true,
      lights: 1,
      driver: srgb('#f2ecd8'),
      paint: srgb('#f4f1e8'),
    });
    c.y0 = c.y = groundAt(car0[0], car0[1], 30);
    VEHS.push(c);
    const rec = { v: c },
      fits = { garland: 1, lights: 1 };
    EVT.deco = { c, fits };
    EVT.junk.push(() => {
      EVT.deco = null;
      c.keep = false;
      c.noEnter = false;
      c.fit = null;
      driveOff(c);
    });
    for (let i = 0; i < 2; i++) {
      const p = put(-1.4, i ? 0.8 : -0.8, { ty: 'cap', role: 'man', shirt: '#b01e1a' }, 'dance');
      p.drum = 1;
      p.st = 'idle';
    }
    for (let i = 0; i < 2; i++) {
      const p = put(-2.5, i ? 0.9 : -0.9, { ty: 'cap', role: 'man', shirt: '#b01e1a' }, 'idle');
      p.horn = 1;
    }
    const R = [
        ['suit', 'kurti'],
        ['kurta', 'kurta'],
        ['saree', 'kurti'],
        ['uncle', 'uncle'],
        ['modern', 'tee'],
        ['student', 'youth'],
        ['suit', 'salwar'],
      ],
      n = [4, 5, 6, 7][Q.level];
    for (let i = 0; i < n; i++)
      put(0.6 + (i >> 1) * 1.35 + rng() * 0.4, (i % 2 ? 0.75 : -0.75) + (rng() - 0.5) * 0.5, { role: R[i][0], ty: R[i][1] }, 'dance');
    evtMark(A[4], 'A wedding');
    let play = 0,
      joined = 0,
      say = 0,
      turn = 0;
    const join = askE(A[4], 'Dance', 4);
    yield dt => {
      play += dt;
      if (TUNES.on === null) playTune('baraat', s[0], s[1], 75);
      pos = Math.min(e.len - 8, pos + 0.38 * dt);
      for (const p of A) {
        if (p.st === 'down') continue;
        const q = at(p.par[0], p.par[1]);
        p.x = damp(p.x, q[0], 3, dt);
        p.z = damp(p.z, q[1], 3, dt);
        p.y = Math.max(0, groundAt(p.x, p.z, 0.5));
        if (p.st !== 'dance') p.yaw = dampA(p.yaw, q[2], 3, dt);
        else p.yaw += Math.sin(play * 1.3 + p.par[0] * 3) * dt * 1.2;
      }
      const q = at(-5.5, 0);
      c.x = q[0];
      c.z = q[1];
      c.yaw = q[2];
      c.spin += (0.38 * dt) / c.S.wr;
      c.v = 0.38;
      const m = at(0, 0);
      EVT.x = m[0];
      EVT.z = m[1];
      if (TUNES.on) {
        TUNES.on.x = m[0];
        TUNES.on.z = m[1];
      }
      if (EVT.act) EVT.act.p = { x: m[0], z: m[1] };
      if (EVT.seen && !say) {
        say = 1;
        UI.say(
          'Uncle of the bride',
          pickL(['Come, come! In this family everybody is a relative!', 'Traffic? What traffic? Today the road is ours!']),
          3,
        );
      }
      if (join() && !joined) {
        joined = 0.01;
        LIFE.pose = { st: 'dance', p: [PL.x, PL.y, PL.z, PL.yaw] };
      }
      if (joined) {
        joined += dt;
        if (LIFE.pose) LIFE.pose.p[3] += dt * 0.8;
        if (joined > 9 || PL.on) return true;
      }
      return play > 150;
    };
    if (joined) {
      LIFE.pose = null;
      PL.hp = Math.min(100, PL.hp + 25);
      PL.st = 100;
      UI.say(
        'Uncle of the bride',
        pickL(['Who taught you that step? A washing machine?', 'Whose side are you from? Never mind! Take a ladoo!']),
        3,
      );
      if (!bagAdd('pedha')) feed(20, 40);
      thanks(0);
      addMod('run', 1.06, 120, 'Dancing feet');
      UI.toast('A box of pedha for the road');
      yield secs(6);
    }
  },
});
/* the band's drums and horns, and the flowers on the groom's car */
const BAND = { drum: null, horn: null };
function bandMesh(k) {
  if (BAND[k]) return BAND[k];
  const g = new GB(600);
  if (k === 'drum') {
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2));
    g.mat(K.wood, 0xa8401c, 0.5);
    g.lathe(
      0,
      0,
      [
        [0.13, -0.24],
        [0.17, 0],
        [0.13, 0.24],
      ],
      18,
    );
    g.mat(K.plain, 0xf0e4c8, 0.7);
    g.lathe(
      0,
      0,
      [
        [0.13, 0.24],
        [0.001, 0.245],
      ],
      18,
    );
    g.lathe(
      0,
      0,
      [
        [0.001, -0.245],
        [0.13, -0.24],
      ],
      18,
    );
    g.mat(K.metal, 0xd8b45a, 0.3, 0.8);
    for (const y of [-0.23, 0.23])
      g.lathe(
        0,
        0,
        [
          [0.135, y - 0.012],
          [0.14, y],
          [0.135, y + 0.012],
        ],
        18,
      );
    g.mtx(null);
    g.pop();
    g.mat(K.plain, 0xe8c23a, 0.8);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU,
        b = a + 0.35;
      g.tube(
        [
          [-0.23, Math.cos(a) * 0.134, Math.sin(a) * 0.134],
          [0, Math.cos(b) * 0.174, Math.sin(b) * 0.174],
          [0.23, Math.cos(a) * 0.134, Math.sin(a) * 0.134],
        ],
        0.004,
        4,
      );
    }
  } else {
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2));
    g.mat(K.metal, 0xe0b84a, 0.2, 0.95);
    g.lathe(
      0,
      0,
      [
        [0.012, 0],
        [0.011, 0.28],
        [0.016, 0.4],
        [0.035, 0.48],
        [0.075, 0.52],
        [0.07, 0.515],
        [0.012, 0.4],
      ],
      18,
    );
    g.mtx(null);
    g.pop();
    g.tube(
      [
        [0, 0, 0.1],
        [0, -0.07, 0.14],
        [0, -0.07, 0.28],
        [0, 0, 0.32],
      ],
      0.011,
      7,
    );
    for (let i = 0; i < 3; i++) g.cyl(0, 0.005, 0.16 + i * 0.035, 0.009, 0.05, 0.009, 8);
  }
  const m = new THREE.InstancedMesh(g.geo(), MAT.kit, 4);
  m.frustumCulled = false;
  m.castShadow = true;
  m.layers.set(LAYER_DYN);
  m.count = 0;
  scene.add(m);
  return (BAND[k] = m);
}
HOOK.draw.push(() => {
  const on = EVT.on && EVT.on.k === 'baraat';
  if (!on) {
    for (const k of ['drum', 'horn']) if (BAND[k]) BAND[k].visible = false;
    if (EVT.dm) EVT.dm.visible = false;
    return;
  }
  const n = { drum: 0, horn: 0 };
  for (const p of PEDS) {
    const k = p.drum ? 'drum' : p.horn ? 'horn' : null;
    if (!k || p.st === 'down') continue;
    const m = bandMesh(k),
      s = Math.sin(p.yaw),
      c = Math.cos(p.yaw),
      z = k === 'drum' ? 0.27 : 0.14;
    _e1.set(k === 'drum' ? 0 : -0.12, p.yaw, k === 'drum' ? 0.1 : 0, 'YXZ');
    _q1.setFromEuler(_e1);
    _wm.compose(_v1.set(p.x + s * z, p.y + (k === 'drum' ? 1.0 : 1.5), p.z + c * z), _q1, _sc.set(1, 1, 1));
    m.instanceMatrix.array.set(_wm.elements, n[k]++ * 16);
  }
  for (const k of ['drum', 'horn']) {
    const m = BAND[k];
    if (!m) continue;
    m.count = n[k];
    m.visible = n[k] > 0;
    m.instanceMatrix.needsUpdate = true;
  }
  const D = EVT.deco,
    g = D && fitGeo(D.c.type, D.fits);
  if (!g) return;
  if (!EVT.dm) {
    EVT.dm = new THREE.Mesh(g, MAT.kit);
    EVT.dm.matrixAutoUpdate = false;
    EVT.dm.frustumCulled = false;
    EVT.dm.castShadow = true;
    EVT.dm.layers.set(LAYER_DYN);
    scene.add(EVT.dm);
  }
  const v = D.c;
  _e1.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ');
  _q1.setFromEuler(_e1);
  EVT.dm.matrix.compose(_v1.set(v.x, v.y, v.z), _q1, _sc.set(1, 1, 1));
  EVT.dm.matrixWorldNeedsUpdate = true;
  EVT.dm.visible = true;
});
{
  const pp = procPost;
  procPost = function (c) {
    pp(c);
    if (c.st === 'down' || !(c.drum || c.horn)) return;
    const t = GU.uTime.value * 14.4;
    if (c.drum) {
      reach(c, 'R', -0.3, 1.06 + 0.07 * Math.max(0, Math.sin(t)), 0.3, -0.8, -0.8, -0.3);
      reach(c, 'L', 0.3, 1.06 + 0.05 * Math.max(0, Math.sin(t * 2 + 1)), 0.3, 0.8, -0.8, -0.3);
    } else {
      reach(c, 'R', -0.045, 1.47, 0.3, -0.9, -0.8, 0);
      reach(c, 'L', 0.045, 1.44, 0.36, 0.9, -0.8, 0);
    }
  };
}
