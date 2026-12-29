/* ============================================================
   18m3b  M16 "CLUB RULES": a dance floor in a yard without a roof, and fourteen windows behind it. Whoever lights the fourteenth goes down to the telephone, and the yard is shut for good.
          The hands: hold the rope at the gate and decide who comes in; fetch two hundred pairs of headphones; keep two records in step by their chalk marks, the third time with the plates
          of the angry neighbours as the beat; draw the slider down exactly as fast as the headphones go through the rows; lay a loudspeaker on its face until the water in a plate trembles;
          and at the end, the unpaid bills on a nail
          DECKS = two decks that play the songs of 17d with a speed of their own (DECKS.deck, DECKS.vol the loudspeakers, DECKS.leak what escapes from the headphones, DECKS.shoes sixty shoes on cement)
   ============================================================ */
const M16 = { c: null, T: 14 };
const M16F = typeof RAT !== 'undefined' ? A2B.frame(RAT.x, RAT.z, RAT.yaw) : A2B.frame(123.22, -1494.03, 3.525);
/* the yard: u metres to the right of somebody who looks in from the lane, v towards the lane; a = 0 looks out, PI looks in */
const m16At = (u, v) => M16F.at(u, v),
  m16P = (u, y, v) => M16F.p(u, y, v),
  m16Yaw = a => M16F.yaw + a,
  M16UP = 1.05,
  m16V = (e, h, m) => [e, h, m][SUBS.li || 0];

/* ============================================================ music with a speed of its own ============================================================ */
const DECKS = { on: 0, D: [], vol: 0, v: 0, leak: 0, shoes: 0, sb: 0, deep: 0 };
DECKS.song = (style, seed) => {
  if (typeof RMUSIC === 'undefined') return null;
  for (let s = seed; s < seed + 60; s++) {
    const q = RMUSIC.song(s, style);
    if (q.m === 4) return q;
  }
  return null;
};
/* b = where the needle is, in beats; rate = how fast the record turns; vt = how loud it shall be */
DECKS.deck = (style, bpm, seed, o) =>
  Object.assign({ style, q: style === 'plates' ? null : DECKS.song(style, seed), bpm, rate: 1, b: 16, n: 64, v: 0, vt: 0, g: null }, o);
DECKS.start = () => {
  if (DECKS.on) return;
  DECKS.on = 1;
  if (typeof MUSIC !== 'undefined') {
    DECKS.score = MUSIC.score;
    MUSIC.score = 0;
  }
  if (typeof BANK !== 'undefined' && BANK.second && !BANK.late) BANK.second();
};
DECKS.stop = () => {
  if (!DECKS.on) return;
  DECKS.on = 0;
  DECKS.D.length = 0;
  DECKS.vol = DECKS.v = DECKS.leak = DECKS.shoes = DECKS.deep = 0;
  if (DECKS.score !== undefined && typeof MUSIC !== 'undefined') MUSIC.score = DECKS.score;
  DECKS.score = undefined;
  if (DECKS.out && SND.C)
    for (const g of [DECKS.out, DECKS.thin]) {
      const t = SND.C.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0, t, 0.12);
    }
};
/* one sixteenth: d = the record, n = its number, t = when, B = seconds of a beat now */
DECKS.play = (d, n, t, B) => {
  const M = RMUSIC,
    o = d.g,
    i = ((n % 16) + 16) % 16,
    h = i / 4,
    half = i % 2 === 0,
    e = i / 2,
    R = fxr;
  if (d.style === 'plates') {
    /* fourteen kitchens, and none of them has practised */ if (i % 4 === 0) {
      M.hit(o, 'plates', t + R() * 0.012, 0.42, 0.92 + R() * 0.2);
      M.hit(o, 'tasha0', t + R() * 0.02, 0.16, 0.7);
    }
    if (half && i % 4 === 2) M.hit(o, 'plates', t + R() * 0.03, 0.2, 1.25 + R() * 0.3);
    if (i === 7 || i === 15) M.hit(o, 'manjira', t, 0.16);
    return;
  }
  const q = d.q;
  if (!q) return;
  const L = q.sc.length,
    deg = k => q.root + q.sc[((k % L) + L) % L] + 12 * Math.floor(k / L),
    [f, k] = q.at(Math.floor(n / 16) % q.bars),
    full = f !== 'i' && f !== 'o',
    c = q.CH[f][k % q.CH[f].length],
    tri = L === 5 ? [c, c + 2, c + 3] : [c, c + 2, c + 4];
  if (full)
    for (const [bt, a, l, v] of (f === 'B' ? q.B : f === 'I' ? q.I : q.A)[(k >> 1) % 4])
      if (Math.abs(bt - (k % 2) * 4 - h) < 0.02) {
        const w = d.style === 'club' ? 'ep' : f === 'I' ? q.answer : q.lead,
          nn = deg(a) + (w === 'flute' || w === 'clar' ? 12 : 0);
        if (w === 'sitar' || w === 'mando' || w === 'ep') M.pluck(o, w, nn, t, 0.34 * v);
        else M.hold(o, w, nn, t, l * B * 0.92, 0.25 * v, { a: 0.03, r: 0.08 });
      }
  if (d.style === 'club') {
    if (i % 4 === 0) M.hit(o, 'lofi_kick', t, 0.85, 1.12);
    if (i % 4 === 2) M.hit(o, 'lofi_hat', t, 0.3);
    if (i === 4 || i === 12) M.hit(o, 'lofi_snare', t, 0.4, 1.2);
    if (half && '01101011'[e] === '1') M.pluck(o, 'sub', deg(c) - 24, t, 0.45);
    if (i === 0) for (const a of tri) M.pluck(o, 'ep', deg(a), t, 0.1);
    return;
  }
  if (d.style === 'band') {
    if ([0, 6, 12].includes(i)) M.hit(o, 'dhol', t, 0.74);
    if ([2, 4, 8, 10].includes(i)) M.hit(o, 'dhol_t', t, 0.26);
    if (half) M.hit(o, 'tasha0', t, i % 8 ? 0.14 : 0.24);
    else if (R() < 0.7) M.hit(o, 'tasha1', t, 0.11);
    if (i === 0 && k % 2 === 0) M.hit(o, 'plates', t, 0.2);
    return;
  }
  if (half) {
    for (const s of [['ge', 'na'], ['ge'], ['na'], ['tin'], ['na'], ['ka'], ['ge', 'tin'], ['na']][e])
      M.hit(o, 'tab_' + s, t, { ge: 0.55, na: 0.4, tin: 0.38, ka: 0.28 }[s]);
    if (e % 2) M.hit(o, 'lezim', t, 0.09);
  }
  if (i % 8 === 0) {
    M.pluck(o, 'bass', deg(i ? tri[2] : c) - 24, t, 0.5);
    M.hit(o, 'dhol', t, 0.42);
  }
  if (i === 0 && full) for (const a of tri) M.hold(o, 'str', deg(a), t, 4 * B, 0.05, { a: 0.18, r: 0.25 });
};
/* a shoe on cement, dry and near. There are many of them, and no two come down together */
DECKS.shoe = (t, g) => {
  const C = SND.C,
    s = C.createBufferSource(),
    b = C.createBiquadFilter(),
    e = C.createGain();
  s.buffer = AUD.nz;
  b.type = 'bandpass';
  b.frequency.value = 520 + fxr() * 1500;
  b.Q.value = 1.1;
  e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(g, t + 0.003);
  e.gain.exponentialRampToValueAtTime(0.0004, t + 0.05 + fxr() * 0.05);
  s.connect(b);
  b.connect(e);
  e.connect(SND.bus.fx.in);
  s.start(t, fxr());
  s.stop(t + 0.14);
  s.onended = () => e.disconnect();
};
DECKS.step = dt => {
  if (!DECKS.on) return;
  const C = SND.ok ? SND.C : null,
    ready = !!(C && SND.bus && SND.bus.music && typeof RMUSIC !== 'undefined' && BANK.late);
  DECKS.v = damp(DECKS.v, DECKS.vol, 7, dt);
  if (ready && !DECKS.out) {
    DECKS.out = C.createGain();
    DECKS.wall = C.createBiquadFilter();
    DECKS.wall.type = 'lowpass';
    DECKS.thin = C.createGain();
    DECKS.high = C.createBiquadFilter();
    DECKS.high.type = 'highpass';
    DECKS.high.frequency.value = 2600;
    DECKS.in = C.createGain();
    DECKS.out.gain.value = DECKS.thin.gain.value = 0;
    DECKS.in.connect(DECKS.out);
    DECKS.out.connect(DECKS.wall);
    DECKS.wall.connect(SND.bus.music.in);
    DECKS.in.connect(DECKS.high);
    DECKS.high.connect(DECKS.thin);
    DECKS.thin.connect(SND.bus.music.in);
  }
  /* outside the walls only the bass comes through, and less with every metre */
  if (ready) {
    const t = C.currentTime,
      p = camera.position,
      [u, v] = M16F.of(p.x, p.z),
      inn = Math.abs(u) < 9 && v < -1 && v > -19,
      d = Math.hypot(u, v + 15),
      g = inn ? 1 / (1 + Math.max(0, d - 5) * 0.05) : 0.62 / (1 + Math.max(0, d - 14) * 0.07);
    DECKS.out.gain.setTargetAtTime(DECKS.v * g * 1.5, t, 0.04);
    DECKS.thin.gain.setTargetAtTime(DECKS.leak * (inn ? 0.5 : 0), t, 0.1);
    DECKS.wall.frequency.setTargetAtTime(DECKS.deep ? 105 : inn ? 15000 : 420, t, 0.12);
    DECKS.t = DECKS.t === undefined || Math.abs(DECKS.t - t) > 0.12 ? t : DECKS.t + dt + (t - DECKS.t - dt) * 0.06;
  }
  for (const d of DECKS.D) {
    const sp = (d.bpm * d.rate) / 60;
    d.b += dt * sp;
    d.v = damp(d.v, d.vt, 6, dt);
    if (!ready) {
      d.n = Math.ceil(d.b * 4);
      continue;
    }
    if (!d.g) {
      d.g = C.createGain();
      d.g.gain.value = 0;
      d.g.connect(DECKS.in);
    }
    d.g.gain.setTargetAtTime(d.v, C.currentTime, 0.03);
    if (d.n / 4 < d.b - 0.3) d.n = Math.ceil(d.b * 4);
    while (d.n / 4 < d.b + 0.12 * sp) {
      if (d.v > 0.02) DECKS.play(d, d.n, Math.max(C.currentTime + 0.002, DECKS.t + (d.n / 4 - d.b) / sp), 60 / (d.bpm * d.rate));
      d.n++;
    }
  }
  if (DECKS.shoes > 0) {
    const d = DECKS.D[0],
      sp = d ? (d.bpm * d.rate) / 60 : 1.8;
    DECKS.sb += dt * sp;
    if (DECKS.sb >= 0.5) {
      DECKS.sb -= 0.5;
      if (ready && typeof AUD !== 'undefined' && AUD.nz)
        for (let i = 0, n = (2 + fxr() * 5) | 0; i < n; i++)
          DECKS.shoe(C.currentTime + 0.01 + Math.abs(fxr() + fxr() - 1) * 0.13, DECKS.shoes * (0.05 + fxr() * 0.11));
    }
  }
};
HOOK.sim.push(dt => DECKS.step(dt));
TIDYUP.push(DECKS.stop);

/* ============================================================ things made for this night ============================================================ */
/* the old bass box, front to +z; carried it is the same thing */
function m16Box(g) {
  const m = K.metal,
    p = K.plain;
  g.mat(K.wood, 0x1b1a1c, 0.7);
  g.box(-0.29, 0, -0.24, 0.29, 0.72, 0.24);
  g.mat(m, 0x55575b, 0.5, 0.6);
  for (const a of [-1, 1]) for (const b of [0, 0.66]) g.box(a * 0.29 - 0.03, b, 0.2, a * 0.29 + 0.03, b + 0.06, 0.252);
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 0.36, 0.243));
  g.mat(m, 0x6a6c70, 0.35, 0.8);
  g.lathe(
    0,
    0,
    [
      [0.262, 0],
      [0.26, 0.01],
      [0.24, 0.012],
    ],
    26,
  );
  g.mat(K.rubber, 0x2c2d31, 0.5);
  g.lathe(
    0,
    0,
    [
      [0.24, 0.01],
      [0.232, 0.022],
      [0.206, 0.016],
      [0.192, 0.002],
    ],
    26,
  );
  g.mat(p, 0x4a4b50, 0.75);
  g.lathe(
    0,
    0,
    [
      [0.192, 0.002],
      [0.072, 0.006],
    ],
    26,
  );
  g.mat(p, 0x2a2b2e, 0.3);
  g.lathe(
    0,
    0,
    [
      [0.074, 0.007],
      [0.058, 0.03],
      [0.001, 0.038],
    ],
    18,
  );
  g.mtx(null);
  g.pop();
  g.mat(m, 0x8a8d90, 0.4, 0.7);
  for (const a of [-1, 1])
    g.tube(
      [
        [a * 0.292, 0.44, -0.07],
        [a * 0.325, 0.46, -0.07],
        [a * 0.325, 0.46, 0.07],
        [a * 0.292, 0.44, 0.07],
      ],
      0.009,
      6,
    );
}
/* a pair of headphones lying down: hoop and two cups */
function m16Ears(g, x, y, z, a, col) {
  const c = Math.cos(a),
    s = Math.sin(a),
    P = (u, h, v) => [x + u * c + v * s, y + h, z - u * s + v * c];
  g.mat(K.plain, 0x15161a, 0.5);
  g.tube(
    Array.from({ length: 9 }, (_, i) => {
      const t = (i / 8) * PI;
      return P(Math.cos(t) * 0.082, 0.02, Math.sin(t) * 0.1);
    }),
    0.006,
    5,
  );
  for (const k of [-1, 1]) {
    const q = P(k * 0.082, 0, 0);
    g.mat(K.plain, 0x15161a, 0.5);
    g.lathe(
      q[0],
      q[2],
      [
        [0.001, q[1]],
        [0.036, q[1]],
        [0.038, q[1] + 0.034],
        [0.001, q[1] + 0.036],
      ],
      14,
    );
    g.mat(K.plain, col, 0.3, 0, 0.5);
    g.lathe(
      q[0],
      q[2],
      [
        [0.03, q[1] + 0.036],
        [0.026, q[1] + 0.0375],
        [0.02, q[1] + 0.036],
      ],
      14,
    );
  }
}
const M16EAR = [0x3f8fe0, 0x3fc070, 0xe05040];
HOOK.load.push(() => {
  const p = K.plain,
    mt = K.metal;
  /* the two records. Four chalk strokes, one of them long: that is the one */
  M16.disc = [0xb3341e, 0x2f6f9a].map(col =>
    A2B.mesh(g => {
      g.mat(p, 0x0c0c0e, 0.22);
      g.lathe(
        0,
        0,
        [
          [0.1485, 0],
          [0.1485, 0.003],
          [0.052, 0.0036],
          [0.001, 0.0036],
        ],
        44,
      );
      g.mat(p, col, 0.5);
      g.disc(0, 0.0044, 0, 0.05, 22);
      g.mat(p, 0xf6f2e4, 0.9, 0, 0.12);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU,
          s = Math.sin(a),
          c = Math.cos(a),
          w = i ? 0.0035 : 0.0065,
          r0 = i ? 0.098 : 0.056,
          r1 = 0.146,
          q = (r, k) => [s * r + c * k * w, 0.0052, c * r - s * k * w];
        g.quad(q(r0, 1), q(r0, -1), q(r1, -1), q(r1, 1));
      }
    }, 3000),
  );
  /* a small lamp beside each record: it blinks when the chalk goes past the needle */ M16.cue = [0xff9a3c, 0x58b8ff].map(col =>
    A2B.mesh(
      g => {
        g.mat(p, col, 0.3, 0, 1);
        g.ball(0, 0, 0, 0.017, 0.013, 10, 6);
      },
      400,
      { cast: false },
    ),
  );
  M16.bass = A2B.mesh(m16Box);
  M16.grey = A2B.mesh(g => {
    /* the transmitter */ g.mat(mt, 0x7d8286, 0.55, 0.4);
    g.box(-0.17, 0, -0.11, 0.17, 0.11, 0.11);
    for (let i = 0; i < 3; i++) {
      g.mat(p, 0x1c1d21, 0.4);
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(-0.09 + i * 0.09, 0.055, 0.11));
      g.lathe(
        0,
        0,
        [
          [0.018, 0],
          [0.016, 0.02],
          [0.001, 0.021],
        ],
        12,
      );
      g.mtx(null);
      g.pop();
      g.mat(p, M16EAR[i], 0.3, 0, 1);
      g.ball(-0.09 + i * 0.09, 0.092, 0.111, 0.006, 0.006, 8, 5);
    }
    g.mat(mt, 0xb9bdc2, 0.3, 0.9);
    g.tube(
      [
        [0.14, 0.11, -0.07],
        [0.15, 0.52, -0.08],
      ],
      0.003,
      5,
    );
  });
  /* cartons with headphones: one stack for the ramp, the same for the roof of a cab */ M16.crate = A2B.mesh(g => {
    const R = RNG(16);
    for (const [x, z] of [
      [-0.33, 0.02],
      [0.33, -0.02],
    ]) {
      g.mat(K.carton ?? p, 0xb58a58, 0.85);
      g.box(x - 0.3, 0, z - 0.25, x + 0.3, 0.36, z + 0.25);
      g.mat(p, 0xd9c08a, 0.5);
      g.box(x - 0.3, 0.361, z - 0.03, x + 0.3, 0.3625, z + 0.03, 't');
      g.mat(p, 0x2a2622, 0.8);
      for (let i = 0; i < 5; i++)
        g.box(x - 0.2 + i * 0.085, 0.12, z + 0.2505, x - 0.15 + i * 0.085, 0.12 + 0.05 + R() * 0.05, z + 0.2515, 'f');
    }
    g.mat(K.rope, 0xc8b27a, 0.9);
    for (const x of [-0.45, 0.45])
      g.tube(
        [
          [x, 0, 0.27],
          [x, 0.375, 0.27],
          [x, 0.375, -0.27],
          [x, 0, -0.27],
        ],
        0.006,
        5,
      );
  });
  M16.pile = A2B.mesh(g => {
    const R = RNG(161);
    for (let i = 0; i < 26; i++) m16Ears(g, R.r(-0.42, 0.42), ((i / 9) | 0) * 0.042, R.r(-0.17, 0.17), R() * TAU, M16EAR[i % 3]);
  }, 26000);
  /* a steel plate with water, and the rings that run over it */ M16.plate = A2B.mesh(g => {
    g.mat(mt, 0xc6cacd, 0.22, 0.95);
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.138, 0],
        [0.158, 0.026],
        [0.163, 0.026],
        [0.161, 0.023],
        [0.14, -0.004],
        [0.001, -0.004],
      ],
      34,
    );
    g.mat(p, 0x27323a, 0.04, 0.35);
    g.disc(0, 0.0145, 0, 0.147, 34);
  }, 3000);
  M16.ring = [0, 1, 2].map(() =>
    A2B.mesh(
      g => {
        g.mat(p, 0xe9f2f6, 0.1, 0.2, 0.12);
        g.lathe(
          0,
          0,
          [
            [0.96, 0],
            [0.985, 1],
            [1, 1],
            [1.02, 0],
          ],
          40,
        );
      },
      1200,
      { cast: false },
    ),
  );
  /* a glass of warm milk, and what he had in his ears */ M16.milk = A2B.mesh(g => {
    g.mat(K.jar ?? p, 0xe8eeee, 0.1);
    g.lathe(
      0,
      0,
      [
        [0.028, 0],
        [0.031, 0.002],
        [0.035, 0.118],
        [0.033, 0.118],
        [0.029, 0.005],
        [0.001, 0.005],
      ],
      18,
    );
    g.mat(p, 0xf6f0e2, 0.35);
    g.lathe(
      0,
      0,
      [
        [0.028, 0.006],
        [0.0325, 0.098],
        [0.001, 0.098],
      ],
      18,
    );
  }, 1500);
  M16.wool = A2B.mesh(g => {
    g.mat(K.cotton ?? p, 0xf4f1ea, 0.95);
    g.ball(-0.014, 0.011, 0, 0.013, 0.011, 8, 5);
    g.ball(0.016, 0.01, 0.008, 0.012, 0.01, 8, 5);
  }, 500);
  /* his switch on the wall by the steps: the loudspeakers, all of them */ M16.lever = A2B.mesh(g => {
    g.mat(mt, 0x3b4148, 0.5, 0.5);
    g.box(-0.13, -0.19, 0, 0.13, 0.19, 0.1);
    g.mat(p, 0xd23c2a, 0.4);
    g.tube(
      [
        [0, 0.02, 0.1],
        [0, 0.1, 0.2],
      ],
      0.016,
      7,
    );
    g.ball(0, 0.11, 0.21, 0.028, 0.028, 10, 6);
  });
  M16.slip = A1B.ink(0.21, 0.3, 588, 840, { cut: 1 });
  M16.wax = A1B.ink(0.105, 0.15, 336, 480);
  if (M16.wax) {
    const f = () => M16.wax.draw(m16Card);
    f();
    if (typeof handFont === 'function') handFont(f);
  }
  A2B.card('bass16', {
    shape: 'box',
    size: [0.58, 0.72, 0.48],
    kg: 14,
    two: 1,
    mid: [0, 0.36, 0],
    solid: [{ box: [0, 0.36, 0, 0.29, 0.36, 0.24], round: 0.01 }],
    hold: [{ type: 'hook', at: [0.325, 0.46, 0], n: [-1, 0, 0], f: [0, -0.5, 0.86] }],
  });
});
const m16Items = () => {
  if (IT.bass16) return;
  IT.bass16 = { n: 'The old bass box', two: 1, dmg: 8, pow: 1.2, m: 14, w2: 0.3, h: 0.72 };
  ITEMGEO.bass16 = m16Box;
};
{
  const f = buildItems;
  buildItems = function () {
    m16Items();
    return f.apply(this, arguments);
  };
}
HOOK.load.push(m16Items);

/* the card on the workbench: thick paper, two lines, a seal of dark wax */
function m16Card(g, w, h) {
  const P = CASEBOARD.pen,
    R = RNG(16);
  P.paper(g, w, h, '#efe6d0', R);
  g.strokeStyle = 'rgba(109,22,38,.55)';
  g.lineWidth = 3;
  g.strokeRect(16, 16, w - 32, h - 32);
  P.put(g, 'Raat Rani', w / 2, 118, '400 50px "Yatra One"', '#6d1626', 'center');
  P.put(g, m16V('Friday.', 'शुक्रवार।', 'शुक्रवार.'), w / 2, 190, P.F.hand(36), '#2a2320', 'center');
  P.write(g, m16V('A table is kept free.', 'एक मेज़ ख़ाली रखी है।', 'एक टेबल राखून ठेवलंय.'), 50, 240, w - 100, 38, P.F.hand(32), '#2a2320', {
    seed: 4,
  });
  P.put(g, 'S. B.', w - 54, 330, P.F.hand(40, 1), '#2a2320', 'right');
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${(96 + R() * 26) | 0},${(14 + R() * 12) | 0},${(28 + R() * 12) | 0},.5)`;
    g.beginPath();
    const a = R() * TAU,
      r = R() * 12;
    g.ellipse(w / 2 + Math.cos(a) * r, 402 + Math.sin(a) * r, 34 + R() * 8, 32 + R() * 8, a, 0, TAU);
    g.fill();
  }
  g.strokeStyle = 'rgba(48,6,14,.7)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(w / 2, 402, 25, 0, TAU);
  g.stroke();
  P.put(g, 'S B', w / 2, 414, '700 30px "Khand"', 'rgba(48,6,14,.8)', 'center');
}

/* ============================================================ bills on a nail ============================================================ */
const M16BILL = [
  {
    n: ['The bar · Saturday the 23rd', 'बार · शनिवार, 23 तारीख़', 'बार · शनिवार, 23 तारीख'],
    t: ['Said he was the owner. I am the owner.', 'बोला, मालिक है। मालिक मैं हूँ।', 'म्हणाला, मालक आहे. मालक मी आहे.'],
    s: '₹ 480',
  },
  {
    n: ['Table 2 · Friday the 22nd', 'मेज़ 2 · शुक्रवार, 22 तारीख़', 'टेबल 2 · शुक्रवार, 22 तारीख'],
    t: [
      'Cried from ten to one. I did not ask for the money.',
      'दस से एक बजे तक रोया। पैसे मैंने माँगे नहीं।',
      'दहापासून एकपर्यंत रडला. पैसे मी मागितले नाहीत.',
    ],
    s: '₹ 120',
  },
  {
    n: ['Table 4 · Saturday the 16th', 'मेज़ 4 · शनिवार, 16 तारीख़', 'टेबल 4 · शनिवार, 16 तारीख'],
    t: [
      'Stag party, nine persons. They left the bridegroom here.',
      'शादी से पहले की पार्टी, नौ लोग। दूल्हे को यहीं छोड़ गए।',
      'लग्नाआधीची पार्टी, नऊ जण. नवऱ्यामुलाला इथेच सोडून गेले.',
    ],
    s: '₹ 2,310',
  },
  {
    n: ['The rope · Friday the 15th', 'रस्सी · शुक्रवार, 15 तारीख़', 'दोरी · शुक्रवार, 15 तारीख'],
    t: [
      'Went in as two, came out as three. Paid for two.',
      'दो अंदर गए, तीन बाहर आए। पैसे दो के दिए।',
      'दोघे आत गेले, तिघे बाहेर आले. पैसे दोघांचे दिले.',
    ],
    s: '₹ 30',
  },
  {
    n: ['Table 6 · Saturday the 9th', 'मेज़ 6 · शनिवार, 9 तारीख़', 'टेबल 6 · शनिवार, 9 तारीख'],
    t: [
      'Surya Cityworks. Six persons, eleven glasses. 22:37 the telephone. All six up and gone. The ice was still whole.',
      'सूर्या सिटीवर्क्स। छह लोग, ग्यारह गिलास। 22:37 टेलीफ़ोन। छहों उठे और गए। बर्फ़ अभी साबुत थी।',
      'सूर्या सिटीवर्क्स. सहा जण, अकरा ग्लास. 22:37 टेलिफोन. सहाही उठले आणि गेले. बर्फ अजून अख्खा होता.',
    ],
    s: '₹ 4,860',
    hot: 1,
  },
];
function m16Slip(g, w, h, i) {
  const P = CASEBOARD.pen,
    R = RNG(800 + i),
    B = M16BILL[i],
    dev = (SUBS.li || 0) > 0;
  P.paper(g, w, h, ['#f1ead6', '#efe5cc', '#f3eddc'][i % 3], R, { fold: [[0, 0.5]] });
  P.put(g, 'RAAT RANI', w / 2, 92, '400 50px "Yatra One"', '#6d1626', 'center');
  P.put(g, m16V('Unpaid', 'बाक़ी', 'बाकी'), w - 40, 140, P.F.hand(30, 1), P.INK.red, 'right');
  P.rule(g, 34, 158, w - 68, '#6d1626', 3);
  P.write(g, m16V(...B.n), 44, 214, w - 88, 46, P.F.hand(dev ? 32 : 34, 1), '#2a2320', { seed: i });
  P.write(g, m16V(...B.t), 44, 300, w - 88, 50, P.F.hand(dev ? 34 : 37), '#23407c', { seed: i + 9 });
  P.rule(g, 34, h - 176, w - 68, 'rgba(60,50,40,.5)', 2);
  P.put(g, B.s, w - 48, h - 118, P.F.hand(48, 1), '#2a2320', 'right');
  /* the hole of the nail */ g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.arc(w / 2 + R.r(-8, 8), 34, 7, 0, TAU);
  g.fill();
  g.globalCompositeOperation = 'source-over';
}

/* ============================================================ the yard and those who are in it ============================================================ */
/* in which order they wake up. The last two are the heaviest sleepers of the house */ const M16WIN = [
  7, 2, 4, 10, 0, 12, 6, 8, 1, 13, 5, 3, 9, 11,
];
/* n windows are lit; behind some of them somebody stands with a plate */
function m16Win(c, n) {
  n = clamp(Math.round(n), 0, 14);
  if (c.win !== undefined && n > c.win) SFX('click');
  c.win = n;
  M16WIN.forEach((w, i) => RAAT.win(w, i < n ? 1 : 0));
  c.plates = c.plates || {};
  M16WIN.forEach((w, i) => {
    const on = i < n && i % 2 === 0 && i > 1 && c.angry && (Q.level > 0 || i < 5),
      p = c.plates[w];
    if (on && !p) {
      const q = RAAT.who(w);
      c.plates[w] = A2B.folk(1600 + w * 7, ['uncle', 'saree', 'kurti', 'shirt'][w % 4], q[0], q[1], q[2], q[3], 'cheer');
    } else if (!on && p) {
      A1B.drop([p]);
      delete c.plates[w];
    }
  });
}
const m16Lit = (c, more) =>
  MIS.bar(
    [c.win / 14, [`Windows lit: ${c.win} of 14`, `जली खिड़कियाँ: 14 में से ${c.win}`, `उजेड असलेल्या खिडक्या: 14 पैकी ${c.win}`], c.win > 10],
    ...(more ? [more] : []),
  );
/* the dancers. on: how many of them already wear headphones */
function m16Floor(c, st = 'dance') {
  if (c.F) return c.F;
  const N = [10, 16, 24, 30][clamp(Q.level, 0, 3)],
    KD = ['student', 'modern', 'tee', 'kurti', 'shirt', 'youth'];
  c.F = [];
  for (let i = 0; i < N; i++) {
    const q = RAAT.at('floor', i);
    c.F.push(A2B.folk(1700 + i * 37, KD[(i * 5 + 2) % 6], q[0], q[1], q[2], q[3], st));
  }
  return c.F;
}
const m16All = (c, st, some = 1) =>
  (c.F || []).forEach((p, i) => {
    p.now = ((i * 7) % 10) / 10 < some ? st : p.now;
  });
const m16Ears_ = (c, k) => {
  const F = c.F || [],
    n = Math.round(F.length * k);
  F.forEach((p, i) => {
    const on = i < n;
    if (!!p.ear !== on) {
      p.ear = on;
      A2B.wear(p, 'earph', on, srgb(M16EAR[(i * 7 + 1) % 3]));
    }
  });
  c.ears = n;
};
const m16Put = (c, id, u, v, a, h = 0) => {
    const A = c.A;
    if (!A[id]) {
      A[id] = standIn(id, ...m16At(u, v), m16Yaw(a));
      A[id].p.hp = 1e4;
    }
    const [x, z] = m16At(u, v);
    A[id].put(x, z, m16Yaw(a), h ? CURB + h : undefined);
    A[id].look = null;
    return A[id];
  },
  m16Off = (c, ...L) => {
    for (const id of L)
      if (c.A[id]) {
        c.A[id].leave();
        delete c.A[id];
      }
  };
const m16Sit = (a, k, i) => {
  const q = RAAT.at(k, i);
  a.sit(q[0], q[2], q[3], CURB + q[4]);
  a.look = null;
  return a;
};
/* records and lamps on the desk: b = beats, f = how bright the lamp is */
const M16DESK = [
  [0.68, 2.2562, -17.0],
  [-0.76, 2.2562, -17.0],
];
function m16Desk(D) {
  M16.disc.forEach((m, i) => {
    const d = D[i];
    m.visible = !!d;
    if (!d) return;
    const [u, h, v] = M16DESK[i];
    A2B.set(m, M16F, u, h, v, 0.95 - (d.b / 4) * TAU);
  });
  M16.cue.forEach((m, i) => {
    const d = D[i],
      f = d ? sat(1 - (((d.b % 1) + 1) % 1) * 3.2) : 0;
    m.visible = f > 0.04;
    if (f > 0.04) {
      const [u, , v] = M16DESK[i];
      A2B.set(m, M16F, u + (i ? -0.19 : 0.19), 2.262, v + 0.15);
      m.scale.setScalar(0.5 + f * 0.9);
    }
  });
}
function m16Clean() {
  const c = M16.c;
  DECKS.stop();
  if (!c) return;
  M16.c = null;
  for (const a of Object.values(c.A || {})) a.leave();
  A1B.drop(c.F);
  A1B.drop(Object.values(c.plates || {}));
  if (typeof RAAT !== 'undefined') RAAT.own();
  A1B.up();
  A2B.marks(null);
  for (const m of [
    ...(M16.disc || []),
    ...(M16.cue || []),
    ...(M16.ring || []),
    M16.bass,
    M16.grey,
    M16.crate,
    M16.pile,
    M16.plate,
    M16.milk,
    M16.wool,
    M16.lever,
    M16.slip && M16.slip.m,
    M16.wax && M16.wax.m,
  ])
    if (m) m.visible = false;
  if (PL.item === 'bass16') A1B.give();
  for (let i = ITEMS.list.length - 1; i >= 0; i--) if (ITEMS.list[i].k === 'bass16') ITEMS.list.splice(i, 1);
}
TIDYUP.push(m16Clean);
/* the state of the yard: 0 before ten, 1 loud, 2 two hundred ears, 3 after closing */
function m16Set(c, k) {
  if (typeof RNIGHT !== 'undefined' && RNIGHT.on) RNIGHT.clear();
  RAAT.lamps(k === 3 ? 0.35 : 1);
  RAAT.open(1);
  RAAT.rope(k === 3 ? 0 : 1);
  c.k = k;
  A2B.set(M16.lever, M16F, -4.25, 0.64, -15.37);
  if (k < 3) {
    DECKS.start();
    if (!DECKS.D.length) DECKS.D = [DECKS.deck('club', 118, 1605, { vt: 1 })];
    m16Floor(c);
  }
  return c;
}

/* who is where: 0 the queue before ten, 1 the loud yard, 2 the quiet one, 3 after closing */
function m16Cast(c, k) {
  const A = c.A,
    put = (id, x, z, yaw, y) => {
      const a = A[id] || (A[id] = standIn(id, x, z, yaw));
      a.p.hp = 1e4;
      a.put(x, z, yaw, y > CURB + 0.3 ? y : undefined);
      a.look = null;
      a.st = 'idle';
      for (const q in a.h) a.h[q] = null;
      return a;
    },
    at = (id, p, i) => {
      const q = RAAT.at(p, i);
      return put(id, q[0], q[2], q[3], q[1]);
    },
    win = (id, w) => {
      const q = RAAT.who(w);
      return put(id, q[0], q[2], q[3], q[1]);
    },
    by = (id, u, v, a, h) => {
      const q = m16At(u, v);
      return put(id, q[0], q[1], m16Yaw(a), h ? CURB + h : 0);
    };
  c.at = at;
  c.by = by;
  c.winAt = win;
  if (k < 1) {
    at('olga', 'gate', 3);
    [
      ['dancer2', 2],
      ['dancer1', 3],
      ['sixteen', 4],
      ['baliram', 6],
      ['mummy', 7],
      ['omkar', 9],
    ].forEach(([id, i]) => at(id, 'rope', i));
    A.baliram.hold('R', 'tuba', 'chest');
    A.mummy.hold('R', 'tiffin');
    A.omkar.hold('R', 'envelope');
    at('flory', 'dj', 0);
    at('pushpa', 'bar', 0);
    return;
  }
  if (k < 3) {
    by('olga', 3.6, -13.4, PI - 0.5);
    at('pushpa', 'bar', 0);
    for (const [id, i] of [
      ['lucky', 3],
      ['monty', 5],
    ])
      m16Sit(A[id] || at(id, 'six', i), 'six', i);
    m16Off(c, 'omkar');
    if (A.sixteen && !MIS.x.boy) m16Off(c, 'sixteen');
    if (!A.dancer1) {
      by('dancer1', -1.15, -13.35, 1.2);
      by('dancer2', -0.2, -13.2, -1.7);
    } else {
      A.dancer1.put(...m16At(-1.15, -13.35), m16Yaw(1.2));
      A.dancer2.put(...m16At(-0.2, -13.2), m16Yaw(-1.7));
    }
    A.dancer1.st = A.dancer2.st = 'dance';
    if (MIS.x.tuba) {
      by('baliram', -5.45, -13.9, 1.1).hold('R', 'tuba', 'chest');
    } else m16Off(c, 'baliram');
    by('mummy', 5.75, -12.1, PI / 2 + 0.3).hold('R', 'tiffin');
    if (c.gone1) m16Off(c, 'sultan');
    else {
      m16Sit(A.sultan || at('sultan', 'one', 1), 'one', 1);
      A2B.set(M16.milk, M16F, -7.02, 0.752, -12.86);
    }
    if (k < 2) {
      at('flory', 'dj', 0);
      win('philomena', 2);
      win('hertz', 7);
    } else {
      by('flory', 1.75, -17.55, -0.4, M16UP);
      win('philomena', 2);
      win('hertz', 7);
    }
    A2B.set(M16.bass, M16F, -5.35, 0, -12.6, 1.35);
    return;
  }
  for (const id of [
    'lucky',
    'monty',
    'sultan',
    'dancer1',
    'dancer2',
    'baliram',
    'mummy',
    'hertz',
    'philomena',
    'agnes',
    'chintu',
    'sixteen',
  ])
    m16Off(c, id);
  A1B.drop(c.F);
  c.F = null;
  by('olga', 4.75, -3.6, PI / 2 + 0.15);
  by('flory', -0.9, -14.5, 0.3);
  by('pushpa', 5.4, -11.0, PI / 2);
  A2B.set(M16.pile, M16F, 6.28, 1.1, -3.9, PI / 2);
  M16.bass.visible = false;
  A2B.set(M16.milk, M16F, -7.02, 0.752, -12.86);
  A2B.set(M16.wool, M16F, -6.9, 0.752, -12.74);
}
/* the light that comes with somebody's name: a lens at the height of a window */
const m16Lens = (w, o = {}) => {
  const [u, f] = RAT.win[w],
    y = RAT.fy[f] + 1.52;
  return [m16P(u + (o.x ?? 0.9), y + 0.12, -18.6 + (o.d ?? 3.6)), m16P(u + 0.06, y, -19.2)];
};

/* ============================================================ films ============================================================ */
SCN.M16_open = {
  /* a card with a seal, and a job that nobody has asked for */
  place(S, c) {
    S.go(...m16At(0, 3));
    S.sky({ h: 21.6, rain: 0, cover: 0.35 });
    m16Set(c, 0);
    m16Cast(c, 0);
    m16Win(c, 3);
    RAAT.now();
    const r = S.hero(...m16At(2.4, 6.4), m16Yaw(PI + 0.35));
    r.look = m16P(0, 4.4, 0);
    const o = c.A.olga;
    S.use('olga', o);
    o.put(...m16At(-1.15, -1.25), m16Yaw(0.15));
    o.look = null;
    S.side = 1;
    S.yaw = m16Yaw(PI);
    DECKS.vol = 0.75;
  },
  *run(S, c) {
    const r = S.A.raghu,
      o = S.A.olga,
      G = m16P;
    r.walk([m16At(1.6, 3.6), m16At(0.35, 0.15)], { sp: 1.15, yaw: m16Yaw(PI) });
    S.cut(S.wide(G(4.4, 1.55, 7.4), G(-0.3, 2.75, -0.6), { p2: G(3.7, 1.5, 6.5), d: 9, fov: 46, see: [r], name: 'the gate at night' }));
    S.sfx('ring', ['a bass in the wall, and over it the lane', 'दीवार में एक बेस, और उसके ऊपर गली', 'भिंतीत एक बेस, आणि त्यावर गल्ली']);
    yield* S.until(S.there(r), 8);
    r.look = o;
    o.look = r;
    yield* S.say('olga', ['Name?', 'नाम?', 'नाव?'], { to: 'raghu', k: 'over', gap: 0.3 });
    yield* S.dip(() => {
      r.g('give', { d: 6 });
      A2B.set(M16.wax.m, M16F, 0.06, 1.42, -0.42, 0.12, -0.42);
      S.cut(
        S.wide(G(0.17, 1.6, -0.02), G(0.06, 1.415, -0.42), {
          p2: G(0.14, 1.56, -0.09),
          d: 5,
          fov: 26,
          raw: 1,
          see: [],
          name: 'wine-red wax',
        }),
      );
    });
    yield 2.3;
    M16.wax.m.visible = false;
    yield* S.say('raghu', ['Rathod. There is supposed to be a table.', 'राठौड़। कोई मेज़ रखी है, सुना है।', 'राठोड. एक टेबल राखून ठेवलंय म्हणे.'], {
      to: 'olga',
      k: 'close',
      gap: 0.2,
    });
    yield* S.say(
      'olga',
      [
        'Table one. It is always free. That is what he pays for.',
        'मेज़ नंबर एक। हमेशा ख़ाली रहती है। इसी के तो पैसे देते हैं।',
        'टेबल एक. नेहमी रिकामं असतं. त्याचेच तर पैसे देतात.',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
    yield* S.say(
      'olga',
      [
        'Once a year he comes, drinks warm milk, and stuffs cotton wool in his ears.',
        'साल में एक बार आते हैं, गरम दूध पीते हैं, और कानों में रुई डाल लेते हैं।',
        'वर्षातून एकदा येतात, गरम दूध पितात, आणि कानात कापूस घालतात.',
      ],
      { to: 'raghu', stay: 1, gap: 0.4 },
    );
    yield* S.say('raghu', ['In a dance hall?', 'नाचने की जगह पे?', 'नाचायच्या जागी?'], { to: 'olga', k: 'over', gap: 0.2 });
    yield* S.say(
      'olga',
      [
        'And you are the one who pulled my mother’s wardrobe through half the city. With her on top.',
        'और तुम वो हो, जिसने मेरी माँ की अलमारी आधे शहर में खींची। माँ को ऊपर बिठाकर।',
        'आणि तू तो, ज्याने माझ्या आईचं कपाट अर्ध्या शहरातून ओढलं. आईला वर बसवून.',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
    yield* S.say('raghu', ['Philomena is your mother?', 'फ़िलोमेना तुम्हारी माँ हैं?', 'फिलोमेना तुझी आई?'], { to: 'olga', k: 'close', gap: 0.2 });
    yield* S.say(
      'olga',
      [
        'Olga. The one with the ice factory. She says it like the name of an illness.',
        'ओल्गा। बर्फ़ के कारख़ाने वाली। माँ ऐसे बोलती है, जैसे किसी बीमारी का नाम हो।',
        'ओल्गा. बर्फाच्या कारखान्यावाली. आई ते एखाद्या आजाराच्या नावासारखं सांगते.',
      ],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
    yield* S.say(
      'olga',
      [
        'My doorman became a father at half past six. Can you say no?',
        'मेरा दरबान साढ़े छह बजे बाप बन गया। तुम्हें मना करना आता है?',
        'माझा दरवान साडेसहाला बाप झाला. तुला नाही म्हणता येतं?',
      ],
      { to: 'raghu', k: 'over', gap: 0.3 },
    );
    yield* S.say('raghu', ['I drive a taxi in this city.', 'मैं इस शहर में टैक्सी चलाता हूँ।', 'मी या शहरात टॅक्सी चालवतो.'], {
      to: 'olga',
      k: 'close',
      gap: 0.5,
    });
    yield* S.say('olga', ['Then you have the job.', 'तो नौकरी पक्की।', 'मग नोकरी पक्की.'], { to: 'raghu', k: 'close', gap: 0.4 });
    S.cut(
      S.wide(G(1.35, 1.95, -0.15), G(1.98, 2.3, -1.97), { p2: G(1.45, 2.0, -0.35), d: 9, fov: 36, raw: 1, see: [], name: 'three rules' }),
    );
    yield* S.say(
      'olga',
      [
        'Three rules. Everybody dances. Nobody films. The neighbours sleep.',
        'तीन नियम। सब नाचेंगे। कोई वीडियो नहीं बनाएगा। पड़ोसी सोएँगे।',
        'तीन नियम. सगळे नाचतील. कोणी व्हिडिओ काढणार नाही. शेजारी झोपतील.',
      ],
      { vo: 1, stay: 1, gap: 0.5 },
    );
    yield* S.dip(() => {
      r.put(...m16At(-0.9, -5.0), m16Yaw(PI));
      o.put(...m16At(0.35, -5.1), m16Yaw(PI));
      r.look = o.look = G(0, 8, -18.6);
      S.cut(
        S.wide(G(-3.4, 2.0, -3.9), G(0.4, 7.4, -18.6), {
          p2: G(-2.9, 2.0, -4.4),
          d: 11,
          fov: 58,
          raw: 1,
          see: [],
          name: 'fourteen windows',
        }),
      );
    });
    yield* S.say('olga', ['And that is the third one. Fourteen windows.', 'और ये रहा तीसरा। चौदह खिड़कियाँ।', 'आणि हा तिसरा. चौदा खिडक्या.'], {
      vo: 1,
      stay: 1,
      gap: 0.6,
    });
    yield* S.say(
      'olga',
      [
        'When all of them are lit, somebody goes down to the telephone. One more complaint, says the ward, and I am shut. For good.',
        'सब जल गईं, तो कोई नीचे टेलीफ़ोन तक जाएगा। वॉर्ड कहता है, एक शिकायत और, और मैं बंद। हमेशा के लिए।',
        'सगळ्यांत उजेड झाला, की कोणीतरी खाली टेलिफोनपाशी जातं. वॉर्ड म्हणतो, अजून एक तक्रार, आणि मी बंद. कायमची.',
      ],
      { to: 'raghu', shot: S.close(o, r, { d: 1.6, ang: 0.2 }), gap: 0.4 },
    );
    yield* S.say('raghu', ['Have you tried playing softer?', 'धीमा बजाकर देखा है?', 'हळू वाजवून बघितलंय?'], {
      to: 'olga',
      shot: S.close(r, o, { d: 1.6 }),
      gap: 0.2,
    });
    yield* S.say('olga', ['Tell that to my sister.', 'ये मेरी बहन को बताओ।', 'हे माझ्या बहिणीला सांग.'], {
      to: 'raghu',
      shot: S.close(o, r, { d: 1.5, ang: 0.15 }),
      gap: 0.3,
    });
    S.cut(S.wide(G(1.9, 2.75, -14.6), G(0, 2.55, -17.6), { fov: 34, see: [], raw: 1, name: 'and the sister' }));
    S.use('flory', c.A.flory);
    c.A.flory.st = 'dance';
    yield* S.say(
      'flory',
      [
        'Eighty per cent of a song is bass! The rest is packaging!',
        'गाने का अस्सी परसेंट बेस होता है! बाक़ी सब पैकिंग!',
        'गाण्याचे ऐंशी टक्के बेस असतो! बाकी सगळं पॅकिंग!',
      ],
      { stay: 1, gap: 0.5 },
    );
  },
  end(S, c) {
    m16Set(c, 0);
    m16Cast(c, 0);
    m16Win(c, 3);
    RAAT.now();
    M16.wax.m.visible = false;
    DECKS.vol = 0.75;
    const q = RAAT.at('rope', 0);
    placePlayer(q[0], q[2], m16Yaw(0.3));
    if (S) S.yaw = m16Yaw(0.3);
  },
  again: () => M16.show(),
};
SCN.M16_plates = {
  /* the first record, and fourteen kitchens answer */
  place(S, c) {
    S.go(...m16At(0.6, -14.2));
    S.sky({ h: 22.05, rain: 0, cover: 0.35 });
    m16Set(c, 1);
    m16Cast(c, 1);
    m16Win(c, 3);
    RAAT.now();
    c.angry = 1;
    DECKS.vol = 1;
    for (const id of ['olga', 'flory', 'philomena', 'hertz', 'lucky']) S.use(id, c.A[id]);
    const r = S.hero(...m16At(1.5, -13.9), m16Yaw(PI + 0.3));
    r.look = c.A.flory;
    c.A.flory.st = 'dance';
    S.side = -1;
    S.yaw = m16Yaw(PI);
  },
  *run(S, c) {
    const r = S.A.raghu,
      o = S.A.olga,
      f = S.A.flory,
      l = S.A.lucky,
      h = S.A.hertz,
      p = S.A.philomena,
      G = m16P;
    S.cut(
      S.wide(G(-4.9, 3.5, -15.1), G(1.4, 1.2, -7.6), {
        p2: G(-4.0, 3.8, -14.9),
        d: 8,
        fov: 56,
        raw: 1,
        see: [],
        name: 'the floor begins to move',
      }),
    );
    S.sfx('ring', ['the loudspeakers, all four', 'चारों लाउडस्पीकर', 'चारही लाउडस्पीकर']);
    yield 3.2;
    S.cut(
      S.wide(G(-1.4, 1.6, -7.2), G(0.2, 7.3, -18.6), {
        p2: G(-1.4, 1.6, -7.9),
        d: 9,
        fov: 54,
        raw: 1,
        see: [],
        name: 'one window, and another',
      }),
    );
    for (const n of [4, 5, 6]) {
      yield 0.75;
      m16Win(c, n);
    }
    yield 0.7;
    {
      const [a, b] = m16Lens(2);
      p.g('down', { d: 1 });
      DECKS.D.length < 2 && DECKS.D.push(DECKS.deck('plates', 118, 1, { vt: 0.9 }));
      if (DECKS.D[1]) DECKS.D[1].b = DECKS.D[0] ? DECKS.D[0].b : 16;
      S.cut(S.wide(a, b, { fov: 28, raw: 1, see: [], name: 'a plate and a ladle' }));
      p.st = 'cheer';
    }
    S.sfx('clank', ['a steel plate. Then five of them', 'एक स्टील की थाली। फिर पाँच', 'एक स्टीलचं ताट. मग पाच']);
    yield 1.6;
    yield* S.say(
      'philomena',
      [
        'Olga! I buried your father to softer music!',
        'ओल्गा! तेरे बाप को मैंने इससे धीमे संगीत पे दफ़नाया था!',
        'ओल्गा! तुझ्या बापाला मी यापेक्षा हळू संगीतावर पुरलं होतं!',
      ],
      { stay: 1, gap: 0.2 },
    );
    p.st = 'idle';
    yield* S.say('olga', ['Mummy, there was a brass band!', 'मम्मी, वहाँ ब्रास बैंड था!', 'मम्मी, तिथे ब्रास बँड होता!'], {
      shot: S.wide(G(2.6, 1.9, -16.0), G(3.55, 1.55, -13.5), { fov: 32, raw: 1, see: [], name: 'the eldest looks up' }),
      gap: 0.2,
    });
    yield* S.say(
      'flory',
      ['They are in time! Olga, listen, they are in time!', 'ये तो ताल में हैं! ओल्गा, सुन, ताल में हैं!', 'ते तालात आहेत! ओल्गा, ऐक, तालात आहेत!'],
      { shot: S.wide(G(1.7, 2.7, -14.9), G(0, 2.6, -17.6), { fov: 32, raw: 1, see: [], name: 'the youngest hears music' }), gap: 0.3 },
    );
    {
      const [a, b] = m16Lens(7, { x: -0.8 });
      yield* S.say(
        'hertz',
        [
          'I have an exam at eight! Your bass has fifty-two hertz, I have measured it with my teeth!',
          'सुबह आठ बजे मेरा पेपर है! तुम्हारा बेस बावन हर्ट्ज़ का है, मैंने दाँतों से नापा है!',
          'सकाळी आठला माझा पेपर आहे! तुमचा बेस बावन्न हर्ट्झचा आहे, मी दातांनी मोजलाय!',
        ],
        { shot: S.wide(a, b, { fov: 28, raw: 1, see: [], name: 'the second floor has an exam' }), gap: 0.3 },
      );
    }
    yield* S.say('lucky', ['Louder! We paid for loud!', 'और ज़ोर से! हमने ज़ोर के पैसे दिए हैं!', 'अजून जोरात! आम्ही मोठ्या आवाजाचे पैसे दिलेत!'], {
      shot: S.wide(G(-4.35, 1.5, -6.6), G(-5.95, 1.25, -5.0), { fov: 36, raw: 1, see: [], name: 'table six' }),
      gap: 0.4,
    });
    yield* S.dip(() => {
      r.put(...m16At(2.35, -12.7), m16Yaw(PI - 0.9));
      r.look = o;
      o.look = r;
    });
    yield* S.say('raghu', ['And if it were softer?', 'और धीमा कर दें तो?', 'आणि हळू केलं तर?'], {
      to: 'olga',
      shot: S.two(r, o, { d: 2.5 }),
      gap: 0.2,
    });
    yield* S.say(
      'olga',
      [
        'Then they go home, and I cannot pay for the roof.',
        'तो ये घर चले जाएँगे, और मैं छत के पैसे नहीं भर पाऊँगी।',
        'मग हे घरी जातील, आणि मला छपराचे पैसे भरता येणार नाहीत.',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
    yield* S.say('raghu', ['You have no roof.', 'छत तो है नहीं।', 'छप्पर तर नाहीच.'], { to: 'olga', k: 'close', gap: 0.2 });
    yield* S.say('olga', ['Because I could not pay for it.', 'क्योंकि पैसे नहीं भर पाई।', 'कारण पैसे भरता आले नाहीत.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.6,
    });
    yield* S.dip(() => {
      r.put(...m16At(1.15, -14.7), m16Yaw(PI + 0.1));
      r.look = f;
      f.st = 'idle';
      f.look = r;
      S.cut(S.wide(G(2.5, 2.35, -15.0), G(0.35, 2.35, -17.0), { fov: 40, raw: 1, see: [], name: 'how many ears' }));
    });
    yield* S.say(
      'raghu',
      [
        'Flory! The things on your ears. How many of those have you got?',
        'फ्लोरी! ये जो कानों पे है। कितने हैं ऐसे?',
        'फ्लोरी! कानावर जे आहे ते. किती आहेत असे?',
      ],
      { stay: 1, gap: 0.2 },
    );
    yield* S.say('flory', ['One. I have only one head.', 'एक। सिर भी तो एक ही है।', 'एक. डोकंही एकच आहे.'], { stay: 1, gap: 0.4 });
    yield* S.say(
      'raghu',
      [
        'Chintu told me about a film. Two hundred people dance, and nobody may hear it, because in front somebody is saying “I love you”.',
        'चिंटू ने एक फ़िल्म का बताया था। दो सौ लोग नाचते हैं, और आवाज़ नहीं आनी चाहिए, क्योंकि आगे कोई “आई लव यू” बोल रहा है।',
        'चिंटूने एका पिक्चरबद्दल सांगितलं होतं. दोनशे लोक नाचतात, आणि आवाज यायला नको, कारण पुढे कोणीतरी “आय लव्ह यू” म्हणतोय.',
      ],
      { shot: S.close(r, f, { d: 1.6, ang: 0.2 }), gap: 0.3 },
    );
    yield* S.say('olga', ['Two hundred?', 'दो सौ?', 'दोनशे?'], {
      shot: S.wide(G(2.3, 1.75, -15.6), G(3.55, 1.58, -13.45), { fov: 28, raw: 1, see: [], name: 'she counts' }),
      gap: 0.3,
    });
    yield* S.say('raghu', ['Two hundred pairs of ears.', 'दो सौ जोड़ी कान।', 'दोनशे जोड्या कान.'], {
      shot: S.close(r, f, { d: 1.35, ang: 0.1 }),
      gap: 0.7,
    });
  },
  end(S, c) {
    m16Set(c, 1);
    m16Cast(c, 1);
    c.angry = 1;
    m16Win(c, 6);
    RAAT.now();
    DECKS.vol = 1;
    if (DECKS.D.length < 2) DECKS.D.push(DECKS.deck('plates', 118, 1, { vt: 0.55 }));
    DECKS.D[1].vt = 0.55;
    const [x, z] = m16At(-3.9, -11.4);
    placePlayer(x, z, m16Yaw(-1.9));
    if (S) S.yaw = m16Yaw(-1.9);
  },
  again: () => M16.show(),
};
SCN.M16_sultan = {
  /* the first time that one sees him. He is polite, and the milk is warm */
  place(S, c) {
    S.go(...m16At(-4.4, -12.2));
    S.sky({ h: 22.2, rain: 0, cover: 0.35 });
    m16Set(c, 1);
    m16Cast(c, 1);
    c.angry = 1;
    m16Win(c, 6);
    RAAT.now();
    DECKS.vol = 0.55;
    if (DECKS.D[1]) DECKS.D[1].vt = 0.3;
    S.use('sultan', c.A.sultan);
    const r = S.hero(...m16At(-3.4, -11.3), m16Yaw(-1.75));
    r.look = c.A.sultan;
    S.side = 1;
    S.yaw = m16Yaw(-PI / 2);
  },
  *run(S, c) {
    const r = S.A.raghu,
      s = S.A.sultan,
      G = m16P;
    r.walk(...m16At(-4.75, -12.15), { sp: 1.0, yaw: m16Yaw(-PI / 2 - 0.2) });
    S.cut(
      S.wide(G(-6.15, 1.22, -12.05), G(-7.03, 0.84, -12.88), {
        p2: G(-6.25, 1.16, -12.15),
        d: 6,
        fov: 30,
        raw: 1,
        see: [],
        name: 'warm milk',
      }),
    );
    yield 2.4;
    yield* S.say(
      'sultan',
      ['Rathod. Sit down. It is what a table is for.', 'राठौड़। बैठो। मेज़ इसी के लिए होती है।', 'राठोड. बस. टेबल त्यासाठीच असतं.'],
      { to: 'raghu', shot: S.close(s, r, { d: 1.8 }), gap: 0.4 },
    );
    yield* S.say('raghu', ['You are S. B.', 'आप एस. बी. हैं।', 'तुम्ही एस. बी. आहात.'], {
      to: 'sultan',
      shot: S.close(r, s, { d: 1.7 }),
      gap: 0.3,
    });
    yield* S.say(
      'sultan',
      [
        'On cards. Otherwise Sultan Baig. ... Your father always remained standing, too.',
        'कार्ड पर। वैसे सुल्तान बेग। ... तुम्हारे वालिद भी हमेशा खड़े रहते थे।',
        'कार्डावर. एरवी सुलतान बेग. ... तुझे वडीलही नेहमी उभेच राहायचे.',
      ],
      { to: 'raghu', shot: S.close(s, r, { d: 1.6, ang: 0.15 }), gap: 0.6 },
    );
    yield* S.say(
      'sultan',
      [
        'Fourteen windows. I could say one sentence into this telephone, and they would be dark.',
        'चौदह खिड़कियाँ। इस फ़ोन में एक जुमला कहूँ, तो सब बुझ जाएँगी।',
        'चौदा खिडक्या. या फोनमध्ये मी एक वाक्य बोललो, तर सगळ्या विझतील.',
      ],
      { to: 'raghu', k: 'over', gap: 0.4 },
    );
    yield* S.say('raghu', ['What sentence?', 'कौन सा जुमला?', 'कोणतं वाक्य?'], { to: 'sultan', k: 'close', gap: 0.5 });
    DECKS.vol = 0.3;
    yield* S.say('sultan', ['“Good night.”', '“शब-ब-ख़ैर।”', '“शुभ रात्री.”'], {
      to: 'raghu',
      shot: S.close(s, r, { d: 1.25, ang: 0.1 }),
      gap: 1.1,
    });
    yield* S.say('sultan', ['It depends on who says it.', 'बात इसकी है कि कह कौन रहा है।', 'कोण म्हणतंय, त्यावर असतं.'], {
      to: 'raghu',
      stay: 1,
      gap: 0.7,
    });
    yield* S.say('raghu', ['Then they would lie awake in the dark.', 'फिर वो अँधेरे में जागते रहेंगे।', 'मग ते अंधारात जागे राहतील.'], {
      to: 'sultan',
      shot: S.close(r, s, { d: 1.4, ang: 0.1 }),
      gap: 0.5,
    });
    DECKS.vol = 0.55;
    yield* S.say(
      'sultan',
      [
        'Yes. ... It took your father nineteen years to say that to me so briefly.',
        'हाँ। ... इतने कम लफ़्ज़ों में यही बात कहने में तुम्हारे वालिद को उन्नीस साल लगे।',
        'हो. ... हेच इतक्या थोडक्यात सांगायला तुझ्या वडिलांना एकोणीस वर्षं लागली.',
      ],
      { to: 'raghu', shot: S.close(s, r, { d: 1.6 }), gap: 0.5 },
    );
    yield* S.say(
      'sultan',
      [
        'Then a smaller sentence. Your two hundred ears, here at the gate, in eight minutes. Nobody is frightened. You owe me a glass of milk.',
        'तो छोटा जुमला। तुम्हारे दो सौ कान, यहीं गेट पर, आठ मिनट में। कोई डरेगा नहीं। तुम पर मेरा एक गिलास दूध उधार।',
        'मग छोटं वाक्य. तुझे दोनशे कान, इथे गेटपाशी, आठ मिनिटांत. कोणी घाबरणार नाही. तू मला एक ग्लास दूध देणं लागशील.',
      ],
      { to: 'raghu', shot: S.two(s, r, { d: 2.4 }), gap: 0.4 },
    );
  },
  end(S, c) {
    m16Set(c, 1);
    m16Cast(c, 1);
    c.angry = 1;
    m16Win(c, 6);
    RAAT.now();
    DECKS.vol = 0.8;
    if (DECKS.D[1]) DECKS.D[1].vt = 0.5;
    const [x, z] = m16At(-4.75, -12.15);
    placePlayer(x, z, m16Yaw(-PI / 2 - 0.2));
    if (S) S.yaw = m16Yaw(-PI / 2);
  },
  again: () => M16.show(),
};

/* ============================================================ the rope ============================================================ */
const m16Shift = c => {
  const L = (c.wait || []).filter(id => c.A[id]);
  L.forEach((id, i) => {
    const a = c.A[id],
      q = RAAT.at('rope', 2 + i + (i > 2 ? 1 : 0));
    if (hyp(a.p.x - q[0], a.p.z - q[2]) > 0.25) a.walk(q[0], q[2], { sp: 0.8, yaw: q[3] });
  });
};
/* somebody comes to the rope */
function* m16Come(c, ids, o = {}) {
  const L = [].concat(ids);
  c.wait = (c.wait || []).filter(id => !L.includes(id));
  L.forEach((id, i) => {
    const a = c.A[id];
    a.look = 'me';
    a.walk(
      [
        ...(o.from || [m16At(-2.0, 1.35)]),
        m16At(-0.3 + i * 0.55, 0.95),
        m16At((i - (L.length - 1) / 2) * 0.62 + (o.u || 0), -0.33 + (i ? 0.28 : 0)),
      ],
      { sp: o.sp || 1.05, yaw: m16Yaw(PI - 0.15) },
    );
  });
  yield A1B.wait(0.6);
  m16Shift(c);
  let t = 0;
  const a = c.A[L[0]];
  yield dt => (t += dt) > 9 || !a.path;
}
/* and goes in, or away again */
function* m16In(
  c,
  ids,
  to = [
    [0.4, -5.4],
    [2.4, -9.0],
  ],
) {
  RAAT.rope(0);
  SFX('clink');
  const L = [].concat(ids);
  L.forEach((id, i) => {
    const a = c.A[id];
    a.look = null;
    a.walk([m16At(0.1 + i * 0.2, -1.7), m16At(0.25 - i * 0.3, -3.4), ...to.map(q => m16At(q[0] + i * 0.5, q[1]))], { sp: 1.25 });
  });
  yield A1B.wait(1.5 + L.length * 0.5);
  RAAT.rope(1);
  SFX('click');
}
const m16Away = (c, ids, side = 1) => {
  for (const id of [].concat(ids)) {
    const a = c.A[id];
    a.look = null;
    a.walk([m16At(1.3 * side, 1.6), m16At(7.5 * side, 3.2), m16At(16 * side, 3.4)], { sp: 1.2 });
  }
};
const m16Say = (...L) => A1B.talk(...L);
const M16Q = [
  /* two who have been coming since there was still a roof */
  function* (c) {
    yield* m16Come(c, ['dancer2', 'dancer1']);
    const i = yield* ANSWER(
      'dancer2',
      [
        'Two. Like every Friday. He does not hear well.',
        'दो। हर शुक्रवार की तरह। इनको कम सुनाई देता है।',
        'दोन. दर शुक्रवारसारखे. यांना नीट ऐकू येत नाही.',
      ],
      [
        ['Go in. The floor is dry.', 'जाइए। फ़र्श सूखा है।', 'या आत. फरशी कोरडी आहे.'],
        ['(Not tonight)', '(आज नहीं)', '(आज नको)'],
      ],
      { t: 14 },
    );
    if (i === 1) {
      MIS.x.wrong = (MIS.x.wrong || 0) + 1;
      yield* m16Say([
        'olga',
        ['Arjun! Those are the only two who can dance!', 'अर्जुन! नाचना तो बस इन्हीं दो को आता है!', 'अर्जुन! नाचता तर फक्त याच दोघांना येतं!'],
      ]);
    } else
      yield* m16Say(
        ['dancer1', ['What did he say?', 'क्या बोला?', 'काय म्हणाला?']],
        ['dancer2', ['That is why we dance, son.', 'इसीलिए तो नाचते हैं, बेटा।', 'म्हणून तर नाचतो, बाळा.']],
      );
    yield* m16In(
      c,
      ['dancer2', 'dancer1'],
      [
        [0.6, -5.6],
        [0.2, -9.5],
      ],
    );
  },
  /* twenty-two since Tuesday */
  function* (c) {
    yield* m16Come(c, 'sixteen');
    yield* m16Say(
      ['sixteen', ['One. I am twenty-two.', 'एक। मैं बाईस का हूँ।', 'एक. मी बावीस वर्षांचा आहे.']],
      ['raghu', ['Since when?', 'कब से?', 'कधीपासून?']],
      ['sixteen', ['Since ... Tuesday.', 'मं... मंगलवार से।', 'मं... मंगळवारपासून.']],
    );
    const L = [
      ['(Look him up and down)', '(ऊपर से नीचे तक देखें)', '(वरपासून खालपर्यंत बघा)'],
      ['Come back in five years. I will keep the place.', 'पाँच साल बाद आना। जगह रखूँगा।', 'पाच वर्षांनी ये. जागा ठेवतो.'],
      ['Go in, uncle.', 'जाइए, अंकल।', 'या आत, काका.'],
    ];
    let i = yield* ANSWER('', null, L, { t: 14 });
    if (i === 0) {
      c.low = 1;
      CAM.snap = true;
      yield* m16Say(['', ['(School shoes. Inside it says: 11 B.)', '(स्कूल के जूते। अंदर लिखा है: 11 ब।)', '(शाळेचे बूट. आत लिहिलंय: 11 ब.)'], 0.6]);
      c.low = 0;
      CAM.snap = true;
      i = 1 + (yield* ANSWER('', null, L.slice(1), { t: 14 }));
    }
    if (i === 2) {
      MIS.x.boy = 1;
      MIS.x.wrong = (MIS.x.wrong || 0) + 1;
      yield* m16Say(['sixteen', ['Thank you, sir! I mean ... thank you.', 'थैंक यू सर! मतलब ... थैंक यू।', 'थँक यू सर! म्हणजे ... थँक यू.']]);
      yield* m16In(c, 'sixteen', [
        [2.0, -5.6],
        [4.9, -8.6],
      ]);
      return;
    }
    yield* m16Say(
      ['sixteen', ['And what will they play then?', 'और तब क्या बजेगा?', 'आणि तेव्हा काय वाजवतील?']],
      [
        'raghu',
        ['Something worse. Then you will be old enough.', 'कुछ और बुरा। तब तू उसके लायक़ होगा।', 'काहीतरी अजून वाईट. तेव्हा तू त्याच्या लायक असशील.'],
      ],
    );
    A2B.wear(c.A.sixteen.p, 'painted', 0);
    yield* m16Say(['sixteen', ['It itches anyway.', 'वैसे भी खुजली हो रही थी।', 'तसंही खाजतच होतं.']]);
    m16Away(c, 'sixteen');
  },
  /* no drums, says Olga. She is not a drum */
  function* (c) {
    yield* m16Come(c, 'baliram');
    yield* m16Say(
      ['baliram', ['Room for two?', 'दो की जगह है?', 'दोघांना जागा आहे?']],
      ['raghu', ['Baliram! ... No drums, she says.', 'बलीराम! ... ढोल मना है, वो कहती है।', 'बळीराम! ... ढोल नको, ती म्हणते.']],
      [
        'baliram',
        [
          'Drum? She is from 1931. She has never been called a drum.',
          'ढोल? ये 1931 की है। आज तक किसी ने इसको ढोल नहीं कहा।',
          'ढोल? ही 1931 ची आहे. आजपर्यंत हिला कोणी ढोल म्हटलं नाही.',
        ],
      ],
    );
    const i = yield* ANSWER(
      'baliram',
      [
        'She can also whisper. Nobody has ever asked her to.',
        'ये फुसफुसा भी सकती है। किसी ने कभी कहा नहीं।',
        'ही कुजबुजूही शकते. कोणी कधी सांगितलं नाही.',
      ],
      [
        ['Go in, both of you. Softly.', 'जाओ, दोनों। धीरे से।', 'जा आत, दोघंही. हळूच.'],
        ['Not tonight, friend.', 'आज नहीं, यार।', 'आज नको, मित्रा.'],
      ],
      { t: 14 },
    );
    if (i === 0) {
      MIS.x.tuba = 1;
      yield* m16In(c, 'baliram', [
        [-2.4, -5.6],
        [-5.2, -11.0],
      ]);
    } else {
      MIS.x.wrong = (MIS.x.wrong || 0) + 1;
      yield* m16Say([
        'baliram',
        ['Then we wait outside. She is used to it.', 'तो हम बाहर रुकते हैं। इसको आदत है।', 'मग आम्ही बाहेर थांबतो. हिला सवय आहे.'],
      ]);
      c.A.baliram.walk([m16At(1.4, 1.4), m16At(5.6, 1.1)], { sp: 1, yaw: m16Yaw(0.3) });
    }
  },
  /* the night shift */
  function* (c) {
    yield* m16Come(c, 'mummy');
    yield* m16Say(
      [
        'mummy',
        [
          'Son, is this the hospital? My daughter has the night shift.',
          'बेटा, अस्पताल यही है? मेरी बेटी की नाइट ड्यूटी है।',
          'बाळा, हॉस्पिटल हेच का? माझ्या मुलीची रात्रपाळी आहे.',
        ],
      ],
      0.5,
      ['raghu', ['Which ward?', 'कौन सा वॉर्ड?', 'कोणता वॉर्ड?']],
    );
    const i = yield* ANSWER(
      'mummy',
      ['The big hall, she says. Where nobody sleeps.', 'बोलती है, बड़ा हॉल। जहाँ कोई सोता नहीं।', 'म्हणते, मोठा हॉल. जिथे कोणी झोपत नाही.'],
      [
        ['Yes, Aunty. Visiting hours have just begun.', 'हाँ, आंटी। मिलने का वक़्त अभी शुरू हुआ।', 'हो, आँटी. भेटायची वेळ आत्ताच सुरू झाली.'],
        ['No, Aunty. This is a dance hall.', 'नहीं, आंटी। ये नाचने की जगह है।', 'नाही, आँटी. ही नाचायची जागा आहे.'],
      ],
      { t: 16 },
    );
    CANON.pick('m16.mother', i ? 'truth' : 'lie');
    MIS.x.mum = i ? 'truth' : 'lie';
    if (i)
      yield* m16Say(
        ['mummy', ['... A dance hall.', '... नाचने की जगह।', '... नाचायची जागा.'], 1.1],
        [
          'mummy',
          ['Does she at least get something to eat there?', 'वहाँ उसे कुछ खाने को तो मिलता है?', 'तिथे तिला निदान काही खायला तरी मिळतं का?'],
        ],
      );
    else
      yield* m16Say([
        'mummy',
        [
          'Then I will only put down the tiffin. She forgets to eat.',
          'तो मैं बस डिब्बा रख दूँ। वो खाना भूल जाती है।',
          'मग मी फक्त डबा ठेवते. ती जेवायचं विसरते.',
        ],
      ]);
    yield* m16In(c, 'mummy', [
      [2.6, -5.4],
      [5.2, -9.6],
      [5.75, -12.1],
    ]);
  },
  /* people who are expected, by themselves */
  function* (c) {
    const l = c.A.lucky || c.by('lucky', 8.5, 3.0, -PI / 2),
      m = c.A.monty || c.by('monty', 9.4, 3.3, -PI / 2);
    yield* m16Come(c, ['lucky', 'monty'], { from: [m16At(4.5, 2.4)], sp: 1.4 });
    yield* m16Say(
      [
        'lucky',
        [
          'Surya Cityworks! Table six. We do not queue, boss. We are expected.',
          'सूर्या सिटीवर्क्स! मेज़ छह। हम लाइन में नहीं लगते, बॉस। हमारा इंतज़ार हो रहा है।',
          'सूर्या सिटीवर्क्स! टेबल सहा. आम्ही रांगेत उभे राहत नाही, बॉस. आमची वाट बघतायत.',
        ],
      ],
      ['raghu', ['By whom?', 'कौन कर रहा है?', 'कोण बघतंय?']],
      ['lucky', ['By us!', 'हम!', 'आम्हीच!']],
    );
    const i = yield* ANSWER(
      '',
      null,
      [
        ['The queue begins at the wall.', 'लाइन दीवार से शुरू होती है।', 'रांग भिंतीपासून सुरू होते.'],
        ['Go in. Before I think about it.', 'जाओ। इससे पहले कि मैं सोचूँ।', 'जा आत. मी विचार करायच्या आत.'],
      ],
      { t: 14 },
    );
    if (i === 0) {
      yield* m16Say(
        [
          'lucky',
          ['Do you know who sells the forty-first floor?', 'पता है इकतालीसवीं मंज़िल कौन बेचता है?', 'एकेचाळिसावा मजला कोण विकतो, माहितीय?'],
        ],
        [
          'raghu',
          ['Somebody who knows how to wait for the lift.', 'कोई, जिसे लिफ़्ट का इंतज़ार करना आता है।', 'कोणीतरी, ज्याला लिफ्टची वाट बघता येते.'],
        ],
        [
          'olga',
          [
            'Let them in, Arjun. They always pay. Except once.',
            'आने दो, अर्जुन। ये हमेशा पैसे देते हैं। एक बार छोड़कर।',
            'येऊ दे, अर्जुन. हे नेहमी पैसे देतात. एकदा सोडून.',
          ],
        ],
      );
      MIS.x.queue = 1;
    } else
      yield* m16Say([
        'olga',
        ['Table six. They always pay. Except once.', 'मेज़ छह। हमेशा पैसे देते हैं। एक बार छोड़कर।', 'टेबल सहा. नेहमी पैसे देतात. एकदा सोडून.'],
      ]);
    yield* m16In(c, ['lucky', 'monty'], [[-3.4, -4.9]]);
  },
  /* and one who does not want to dance */
  function* (c) {
    yield* m16Come(c, 'omkar');
    yield* m16Say(
      ['omkar', ['Are the people from Surya here tonight?', 'सूर्या वाले आज आए हैं?', 'सूर्यावाले आज आलेत का?']],
      ['raghu', ['Table six. Just gone in. One?', 'मेज़ छह। अभी अंदर गए। एक?', 'टेबल सहा. आत्ताच आत गेले. एक?']],
      0.7,
      ['omkar', ['No. Then I will come later.', 'नहीं। तो मैं बाद में आऊँगा।', 'नाही. मग मी नंतर येतो.']],
      ['raghu', ['You do not want to dance?', 'नाचना नहीं है?', 'नाचायचं नाही?']],
      ['omkar', ['I only wanted to pay for something.', 'बस किसी चीज़ के पैसे देने थे।', 'फक्त एका गोष्टीचे पैसे द्यायचे होते.']],
    );
    m16Away(c, 'omkar', -1);
    yield A1B.wait(1.6);
  },
];
function* m16Rope(c) {
  const q = RAAT.at('rope', 0);
  A1B.stay('idle', q[0], q[1], q[2], m16Yaw(0.42));
  c.wait = ['dancer2', 'dancer1', 'sixteen', 'baliram', 'mummy', 'omkar'];
  MIS.view = () => (c.low ? [m16P(0.46, 0.74, -1.5), m16P(0.0, 0.1, -0.3), 32] : [m16P(-0.52, 1.7, -3.55), m16P(-0.1, 1.28, 0.2), 42]);
  CAM.snap = true;
  const n = c.g || 0;
  c.g = n;
  UI.obj('Hold the rope until ten');
  for (; c.g < M16Q.length; c.g++) {
    yield* M16Q[c.g](c);
    yield A1B.wait(0.5);
  }
  A1B.up();
  UI.obj('');
  if (UI.talking) yield () => !UI.talking;
}

/* ============================================================ one glass of milk ============================================================ */
function* m16Favour(c) {
  const s = c.A.sultan;
  s.look = 'me';
  UI.obj('One glass of milk, or a drive through the night');
  const i = yield* ANSWER(
    '',
    null,
    [
      ['Thank you. I have a car.', 'शुक्रिया। मेरे पास गाड़ी है।', 'धन्यवाद. माझ्याकडे गाडी आहे.'],
      ['One glass of milk. Agreed.', 'एक गिलास दूध। मंज़ूर।', 'एक ग्लास दूध. मान्य.'],
    ],
    { t: 1e4 },
  );
  UI.obj('');
  const way = i === 1 ? 'sultan' : 'own';
  CANON.pick('m16.favour', way);
  MIS.x.way = way;
  if (way === 'own')
    yield* m16Say([
      'sultan',
      [
        'He has a car. ... Drive carefully. Windows do not wait.',
        'गाड़ी है इनके पास। ... सँभलकर चलाना। खिड़कियाँ इंतज़ार नहीं करतीं।',
        'यांच्याकडे गाडी आहे. ... सांभाळून चालव. खिडक्या वाट बघत नाहीत.',
      ],
    ]);
  else {
    s.hold('R', 'phone', 'ear');
    yield* m16Say(0.5, [
      'sultan',
      ['The ears. Eight minutes. ... Thank you.', 'कान। आठ मिनट। ... शुक्रिया।', 'कान. आठ मिनिटं. ... आभारी आहे.'],
      0.6,
    ]);
    s.hold('R', null);
    yield* m16Say(['sultan', ['You see? I am polite.', 'देखा? मैं तमीज़ से पेश आता हूँ।', 'बघितलंस? मी सभ्यपणे वागतो.']]);
  }
  s.look = null;
  return way;
}

/* ============================================================ two hundred pairs of ears ============================================================ */
M16.store = [640, -1180];
/* he sings while the windows light up one after the other */
const M16SONG = [
  [
    '“Rani, Rani, two hundred ears! Nobody sings and everyone hears!”',
    '“रानी, रानी, दो सौ कान! चुप है रात, पर नाचे जान!”',
    '“राणी, राणी, दोनशे कान! रात्र गप्प, पण नाचे प्राण!”',
  ],
  [
    '“Rani, Rani, turn to the right! There goes a man who sleeps at night!”',
    '“रानी, रानी, मोड़ के चल! सोने वाला सोए कल!”',
    '“राणी, राणी, वळून चल! झोपणारा झोपेल कल!”',
  ],
];
function* m16Fetch(c) {
  const v = ensureTaxi(),
    K = m16At(5.5, 5),
    kb = roadSpot(K[0], K[1], 60, 5),
    st = roadSpot(M16.store[0], M16.store[1], 90, 5),
    A = c.A;
  RAAT.rope(0);
  v.noEnter = false;
  v.hp = Math.max(v.hp, 90);
  if (hyp(v.x - K[0], v.z - K[1]) > 40 && PL.on !== v) {
    A1B.clear(kb.x, kb.z, 7);
    A1B.put(v, kb.x, kb.z, kb.yaw);
  }
  const mk = marker(v.x, v.z, { icon: 'M', label: 'Rani', r: 2 }),
    Wd = A1B.way([kb.x, kb.z], [st.x, st.z]);
  let t = 0,
    out = 0,
    res = '',
    next = 34,
    stage = 0,
    called = 0;
  UI.setRoute(mk);
  let talk = A1B.co(
    m16Say(
      0.8,
      [
        'raghu',
        [
          'Chintu! The two hundred who dance without a sound. Where are their ears?',
          'चिंटू! वो दो सौ, जो बिना आवाज़ के नाचते हैं। उनके कान कहाँ हैं?',
          'चिंटू! ते दोनशे, जे आवाजाविना नाचतात. त्यांचे कान कुठे आहेत?',
        ],
      ],
      [
        'chintu',
        [
          'In the store. I am lying on them. They are softer than my bed.',
          'स्टोर में। मैं उन्हीं पर लेटा हूँ। मेरे बिस्तर से नरम हैं।',
          'स्टोअरमध्ये. मी त्यांच्यावरच झोपलोय. माझ्या अंथरुणापेक्षा मऊ आहेत.',
        ],
        0,
      ],
    ),
  );
  const sx = st.x + Math.cos(st.yaw) * -2.6,
    sz = st.z + Math.sin(st.yaw) * 2.6;
  const more = [
    () => [
      'olga',
      [
        'Seven, and somebody is throwing slippers! They do not match!',
        'सात, और कोई चप्पलें फेंक रहा है! जोड़ी भी नहीं बनती!',
        'सात, आणि कोणीतरी चपला फेकतंय! जोडीही जमत नाही!',
      ],
    ],
    () => [
      'olga',
      [
        'The second floor has come down in pyjamas and is explaining my own loudspeaker to me!',
        'दूसरी मंज़िल पजामे में नीचे आ गई है, और मुझे मेरा ही लाउडस्पीकर समझा रही है!',
        'दुसरा मजला पायजम्यात खाली आलाय, आणि मला माझाच लाऊडस्पीकर समजावतोय!',
      ],
    ],
    () => [
      'olga',
      [
        'Twelve! Arjun! The thirteenth has a hearing aid, he will need longer!',
        'बारह! अर्जुन! तेरहवें के पास हियरिंग एड है, उसको वक़्त लगेगा!',
        'बारा! अर्जुन! तेराव्याकडे कानाचं यंत्र आहे, त्याला वेळ लागेल!',
      ],
    ],
  ];
  yield dt => {
    t += dt;
    talk.step(dt);
    if (stage) A1B.slow(c, Wd, dt);
    if (stage > 0 && t > next) {
      next += 34;
      m16Win(c, c.win + 1);
      if (c.win === 8 || c.win === 10 || c.win === 12)
        if (!UI.talking && more[called]) {
          const q = more[called++]();
          SUBS.show(q[0], q[1], { phone: 1 });
        }
      if (c.win >= 14) {
        res = 'Fourteen windows. Somebody has gone down to the telephone';
        return true;
      }
    }
    m16Lit(c);
    if (v.gone || v.hp < 25) {
      res = 'Rani has had enough for tonight';
      return true;
    }
    if (PL.on !== v) {
      out += dt;
      UI.obj(stage ? 'Back to Rani  {enter}' : 'Fetch the headphones. Rani stands in the lane');
      if (stage && out > 40) {
        res = 'The headphones never came';
        return true;
      }
      if (!stage) {
        mk.x = v.x;
        mk.z = v.z;
      }
      return false;
    }
    out = 0;
    if (!stage) {
      stage = 1;
      t = 0;
      next = 34;
      Object.assign(mk, { x: st.x, z: st.z, label: 'The film company’s store', r: 4 });
      UI.setRoute(mk);
      RAAT.rope(1);
      if (!A.chintu) {
        A.chintu = standIn('chintu', sx, sz, Math.atan2(st.x - sx, st.z - sz));
        A.chintu.p.hp = 1e4;
      }
      A1B.clear(st.x, st.z, 9, Wd);
      A2B.set(M16.crate, A2B.frame(sx, sz, st.yaw), 0.1, 0, -1.1);
    }
    if (stage === 1) {
      UI.obj('Two hundred headphones, at the film company’s store');
      if (hyp(v.x - st.x, v.z - st.z) < 6.5 && Math.abs(v.v) < 1.2) {
        stage = 2;
        talk.stop();
        c.job = 1;
        return true;
      }
    }
    return false;
  };
  if (res) {
    unmark(mk);
    MIS.bar();
    return res;
  }
  /* cartons on the roof, singer in front */
  {
    const h = A.chintu;
    v.noEnter = true;
    h.look = 'me';
    yield* m16Say([
      'chintu',
      [
        'Two hundred! One of them smells of lemon. I have a suspicion.',
        'दो सौ! एक में से नींबू की ख़ुशबू आती है। मुझे शक है किसी पर।',
        'दोनशे! एकाला लिंबाचा वास येतोय. मला एकावर संशय आहे.',
      ],
      0,
    ]);
    A1B.dark(() => {
      m16Load(v);
      h.ride(v, 'l');
      h.look = null;
      SFX('door');
    });
    yield () => !GAME.fade;
    v.noEnter = false;
  }
  const Wb = A1B.way([st.x, st.z], [kb.x, kb.z]),
    gate = roadSpot(...m16At(0, 5), 60, 5);
  Object.assign(mk, { x: gate.x, z: gate.z, label: 'Raat Rani', r: 4 });
  UI.setRoute(mk);
  talk = A1B.co(
    (function* () {
      yield* m16Say(
        1.2,
        [
          'chintu',
          [
            'I have sung in four films. In every one a man stood in front of me and moved his mouth. Listen.',
            'मैंने चार फ़िल्मों में गाया है। हर बार कोई मेरे आगे खड़ा होकर मुँह हिलाता था। सुनो।',
            'मी चार पिक्चरमध्ये गायलोय. प्रत्येक वेळी कोणीतरी माझ्यापुढे उभं राहून तोंड हलवत होता. ऐका.',
          ],
        ],
        ['chintu', M16SONG[0]],
        0.8,
      );
      const i = yield* ANSWER(
        'chintu',
        ['And?', 'और?', 'आणि?'],
        [
          ['Loud.', 'ऊँचा।', 'मोठ्याने.'],
          ['Like a star.', 'स्टार जैसा।', 'स्टारसारखं.'],
          ['Louder. We have a bend ahead.', 'और ज़ोर से। आगे मोड़ है।', 'अजून जोरात. पुढे वळण आहे.'],
        ],
        { t: 8 },
      );
      yield* m16Say(
        [
          'chintu',
          [
            ['That is what the director said, too.', 'डायरेक्टर ने भी यही कहा था।', 'डायरेक्टरनेही हेच म्हटलं होतं.'],
            ['Then you know more than four directors.', 'तो तुम चार डायरेक्टरों से ज़्यादा समझते हो।', 'मग तुम्हाला चार डायरेक्टरांपेक्षा जास्त कळतं.'],
            ['At last a man with ears!', 'आख़िर कोई कान वाला मिला!', 'शेवटी एक कान असलेला माणूस!'],
          ][i],
        ],
        0.6,
        ['chintu', M16SONG[1]],
        3,
        ['raghu', ['Chintu. What are the ears for, in the film?', 'चिंटू। फ़िल्म में ये कान किस काम के हैं?', 'चिंटू. पिक्चरमध्ये हे कान कशासाठी असतात?']],
        [
          'chintu',
          [
            'She says it three times: “I love you.” Two hundred people must not disturb. It is the most beautiful silence I have ever carried a clapper into.',
            'वो तीन बार बोलती है: “आई लव यू।” दो सौ लोगों को आवाज़ नहीं करनी। इतनी ख़ूबसूरत ख़ामोशी में मैंने कभी क्लैप नहीं मारा।',
            'ती तीनदा म्हणते: “आय लव्ह यू.” दोनशे लोकांनी आवाज करायचा नाही. इतक्या सुंदर शांततेत मी कधी क्लॅप मारला नाही.',
          ],
        ],
      );
    })(),
  );
  yield dt => {
    t += dt;
    talk.step(dt);
    m16Load(v);
    A1B.slow(c, Wb, dt);
    if (t > next) {
      next += 34;
      m16Win(c, c.win + 1);
      if ((c.win === 10 || c.win === 12) && !UI.talking && more[called]) {
        const q = more[called++]();
        SUBS.show(q[0], q[1], { phone: 1 });
      }
      if (c.win >= 14) {
        res = 'Fourteen windows. Somebody has gone down to the telephone';
        return true;
      }
    }
    m16Lit(c);
    if (v.gone || v.hp < 25) {
      res = 'Two hundred headphones lie on the road';
      return true;
    }
    if (PL.on !== v) {
      out += dt;
      UI.obj('Back to Rani  {enter}');
      if (out > 25) {
        res = 'The headphones never came';
        return true;
      }
      return false;
    }
    out = 0;
    UI.obj('Bring the ears to Raat Rani');
    return hyp(v.x - gate.x, v.z - gate.z) < 7 && Math.abs(v.v) < 1.4;
  };
  talk.stop();
  ASK.shut();
  unmark(mk);
  MIS.bar();
  UI.obj('');
  if (!res) {
    MIS.x.win = Math.min(c.win, 9);
    MIS.x.fast = c.win <= 11 ? 1 : 0;
  }
  return res;
}
/* the cartons on the roof of the cab */
const m16Load = v => {
  m10Fix(M16.crate, v, 0, (typeof vehTop === 'function' ? vehTop(v, 0, -0.15) : 1.5) + 0.01, -0.15);
  M16.crate.visible = true;
};

/* ============================================================ two records in step ============================================================ */
const M16TURN = [
  {
    o: ['club', 122, 1611],
    off: -0.36,
    e: 0,
    T: 60,
    say: [
      'flory',
      [
        'The left one is on air, the right one wants to. Watch the chalk! Push with the finger, brake with the thumb!',
        'बायाँ वाला चल रहा है, दायाँ वाला चलना चाहता है। चॉक देखो! उँगली से धक्का, अँगूठे से ब्रेक!',
        'डावी चालू आहे, उजवीला चालू व्हायचंय. खडू बघ! बोटाने ढकल, अंगठ्याने ब्रेक!',
      ],
    ],
    ok: ['flory', ['Seventy per cent of all DJs cannot do that!', 'सत्तर परसेंट डीजे ये कर ही नहीं पाते!', 'सत्तर टक्के डीजेंना हे जमतच नाही!']],
  },
  {
    o: ['film', 116, 1623],
    off: 0.3,
    e: -0.03,
    T: 66,
    say: [
      'flory',
      [
        'Now a slow one! She was born slower. Pushing alone does not help, pull the speed up a little!',
        'अब एक सुस्त वाली! ये पैदाइशी सुस्त है। सिर्फ़ धक्के से नहीं होगा, स्पीड थोड़ी ऊपर करो!',
        'आता एक संथ! ही जन्मापासूनच संथ आहे. नुसतं ढकलून नाही होणार, स्पीड जरा वर ओढ!',
      ],
    ],
    ok: ['chintu', ['He is mixing! Arjun Bhai is mixing!', 'मिक्स कर रहा है! अर्जुन भाई मिक्स कर रहा है!', 'मिक्स करतोय! अर्जुन भाई मिक्स करतोय!']],
  },
  {
    o: ['band', 108, 1637],
    off: -0.28,
    e: 0.025,
    T: 80,
    plates: 1,
    say: [
      'flory',
      [
        'And now the difficult one. The neighbours! They have no slider. Put the next record under their plates!',
        'और अब मुश्किल वाला। पड़ोसी! उनके पास स्लाइडर नहीं है। अगला रिकॉर्ड उनकी थालियों के नीचे लगाओ!',
        'आणि आता अवघड. शेजारी! त्यांच्याकडे स्लायडर नाही. पुढची रेकॉर्ड त्यांच्या ताटांखाली लाव!',
      ],
    ],
    ok: null,
  },
];
const m16Wrap = x => x - Math.round(x);
function* m16Mix(c, from = 0) {
  const f = c.A.flory;
  {
    const q = RAAT.at('dj', 0);
    A1B.stay('stir', q[0], q[1], q[2], m16Yaw(0));
  }
  c.by('flory', 1.8, -17.55, -0.9, M16UP);
  f.look = null;
  f.st = 'squat';
  A2B.set(M16.grey, M16F, 1.72, M16UP, -17.05, -0.3);
  MIS.view = () => [m16P(0, 3.24, -15.66), m16P(0, 2.3, -17.22), 45];
  CAM.snap = true;
  let res = '';
  for (let k = from; k < M16TURN.length && !res; k++) {
    const T = M16TURN[k];
    MIS.x.turn = k;
    let miss = c.miss || 0;
    /* what is on air: the last record, or fourteen kitchens */ const A = T.plates
      ? DECKS.deck('plates', 104, 1, { vt: 1, v: 0.6 })
      : DECKS.D.find(d => d.style !== 'plates' && d.vt > 0.5) || DECKS.deck(...M16TURN[0].o, { vt: 1 });
    A.vt = 1;
    const old = T.plates ? DECKS.D.find(d => d.style !== 'plates') : null,
      B = DECKS.deck(...T.o, { vt: 0.42 });
    B.bpm = A.bpm;
    B.rate = 1 + T.e;
    B.b = 16 + (A.b % 4) + T.off;
    B.n = Math.ceil(B.b * 4);
    if (old) old.vt = 0.1;
    DECKS.D = old ? [A, B, old] : [A, B];
    m16Desk([A, B]);
    if (T.plates) c.clap = A;
    const talk = A1B.co(m16Say(0.4, T.say));
    let t = 0,
      hold = 0,
      done = 0,
      near = 0,
      wait = 0,
      hint = 0;
    UI.obj(T.e ? 'Bring the two beats together. Up and down is the speed  {look}' : 'Bring the two beats together  {look}');
    MIS.acts = [
      () =>
        done === 1
          ? {
              txt: 'Throw the next one in',
              fn: () => {
                done = 2;
              },
            }
          : null,
    ];
    yield dt => {
      talk.step(dt);
      if (!UI.talking || t > 6) t += dt;
      const [x, y] = A1B.hand(dt);
      if (T.plates) {
        A.rate = 1 + 0.035 * Math.sin(t * 0.45) + 0.015 * Math.sin(t * 1.3);
        if (old && old.vt > 0.02 && t > 3) old.vt = 0;
      }
      B.b += clamp(x * 1.25, -0.5 * dt, 0.5 * dt);
      B.rate = clamp(B.rate + y * 0.09, 0.9, 1.1);
      const ph = m16Wrap(B.b - A.b),
        good = Math.abs(ph) < 0.085;
      near = good ? near + dt : 0;
      if (good) hold = Math.min(1, hold + (dt * (A.bpm / 60)) / 8);
      else hold = Math.max(0, hold - dt * 0.22);
      A2B.marks({
        goal: 0.5,
        me: 0.5 + clamp(ph, -0.5, 0.5),
        w: 0.085,
        hold,
        cap:
          done === 1
            ? ['Now!', 'अब!', 'आता!']
            : Math.abs(ph) < 0.085
              ? ['In step', 'ताल में', 'तालात']
              : ph < 0
                ? ['Behind: push', 'पीछे है: धक्का दो', 'मागे आहे: ढकल']
                : ['Ahead: brake', 'आगे है: ब्रेक', 'पुढे आहे: ब्रेक'],
      });
      m16Desk([A, B]);
      if (hold >= 1 && !done) {
        done = 1;
        wait = 0;
        SFX('press');
      }
      if (done === 1 && (wait += dt) > 5) {
        done = 0;
        hold = 0.5;
      }
      if (!hint && t > 26 && hold < 0.3) {
        hint = 1;
        if (!UI.talking)
          SUBS.show(
            'flory',
            T.e
              ? [
                  'The speed! It runs away from you, so change the speed, then nudge!',
                  'स्पीड! ये हाथ से निकल रही है। पहले स्पीड बदलो, फिर हल्का धक्का!',
                  'स्पीड! ती हातातून निसटतेय. आधी स्पीड बदल, मग हलकासा धक्का!',
                ]
              : ['Little pushes! She is a record, not a taxi!', 'छोटे-छोटे धक्के! रिकॉर्ड है, टैक्सी नहीं!', 'छोटे छोटे धक्के! रेकॉर्ड आहे, टॅक्सी नाही!'],
          );
      }
      MIS.bar(
        [
          1 - t / T.T,
          T.plates
            ? ['Until their arms get tired', 'जब तक उनके हाथ न थकें', 'त्यांचे हात दमेपर्यंत']
            : ['The record on air', 'चल रहा रिकॉर्ड', 'चालू असलेली रेकॉर्ड'],
        ],
        [1 - miss / 3, ['The floor', 'फ़्लोर', 'फ्लोअर']],
      );
      return done === 2 || t > T.T;
    };
    talk.stop();
    MIS.acts = null;
    A2B.marks(null);
    if (done !== 2) {
      c.miss = ++miss;
      A.vt = 0;
      B.vt = 0;
      m16All(c, 'idle');
      SFX('whistle');
      SUBS.cap(
        [
          'no music. Thirty people stand about and look at him',
          'संगीत बंद। तीस लोग खड़े हैं और उसे देख रहे हैं',
          'संगीत बंद. तीस लोक उभे आहेत आणि त्याच्याकडे बघतायत',
        ],
        2.4,
      );
      if (miss >= 3) {
        res = 'Three times no music. The floor has gone home';
        break;
      }
      yield A1B.wait(2.2);
      m16All(c, 'dance');
      if (!T.plates) {
        DECKS.D = [DECKS.deck(...M16TURN[0].o, { vt: 1 })];
      }
      k--;
      continue;
    }
    /* the new one takes over: four beats in which both sound */ SFX('click');
    B.vt = 1;
    B.rate = A.rate;
    if (!T.plates) A.vt = 0;
    m16All(c, 'cheer', 0.5);
    let e = 0;
    yield dt => {
      m16Desk([A, B]);
      return (e += dt) > 1.7;
    };
    m16All(c, 'dance');
    if (!T.plates) DECKS.D = [B];
    if (T.ok) yield* m16Say(T.ok);
    MIS.x.turn = k + 1;
  }
  MIS.bar();
  UI.obj('');
  A2B.marks(null);
  if (!res) c.clap = null;
  f.st = 'idle';
  A1B.up();
  return res;
}

/* ============================================================ and then nothing ============================================================ */
/* the headphones go from hand to hand through the rows; the slider follows them */
function* m16Fade(c) {
  const F = c.F,
    f = c.A.flory,
    q = RAAT.at('dj', 0);
  A1B.stay('stir', q[0], q[1], q[2], m16Yaw(0));
  c.by('flory', 1.9, -17.2, -0.5, M16UP);
  MIS.view = () => [m16P(1.75, 4.15, -18.35), m16P(-0.45, 0.9, -10.2), 54];
  CAM.snap = true;
  let L = 1,
    k = 0,
    n = 0,
    loud = 0,
    soft = 0,
    res = '',
    t = 0,
    pace = 0.9;
  const N = F.length,
    talk = A1B.co(
      m16Say(
        0.3,
        [
          'flory',
          [
            'The ears are going round! With every row you take a little away. Not too fast, not too slow!',
            'कान बँट रहे हैं! हर क़तार के साथ थोड़ा कम करो। न ज़्यादा तेज़, न ज़्यादा धीरे!',
            'कान वाटले जातायत! प्रत्येक रांगेबरोबर थोडं कमी कर. फार भरभर नको, फार हळू नको!',
          ],
        ],
        5,
        ['chintu', ['Third row! Who had the lemon?', 'तीसरी क़तार! नींबू वाला किसके पास गया?', 'तिसरी रांग! लिंबूवाला कोणाकडे गेला?']],
      ),
    );
  UI.obj('Draw the slider down as fast as the headphones go round  {look}');
  DECKS.shoes = 0.2;
  DECKS.leak = 0;
  yield dt => {
    t += dt;
    talk.step(dt);
    const [x, y] = A1B.hand(dt);
    L = sat(L + clamp((Math.abs(y) > Math.abs(x) ? y : x) * 1.7, -0.9 * dt, 0.9 * dt));
    const goal = 1 - k,
      e = L - goal;
    if (e > -0.17) {
      k = Math.min(1, k + (dt / 25) * pace * (t < 2.5 ? 0 : 1));
      if (Math.round(k * N) !== n) {
        n = Math.round(k * N);
        m16Ears_(c, k);
        pace = [0.6, 1.7, 0.9, 1.35, 0.5][(n >> 2) % 5];
      }
    }
    DECKS.vol = L;
    DECKS.leak = k * 0.55;
    DECKS.shoes = 0.2 + 0.8 * k * (1 - L);
    loud = e > 0.13 ? loud + dt : Math.max(0, loud - dt);
    soft = e < -0.13 ? soft + dt : Math.max(0, soft - dt);
    if (soft > 0.4)
      F.forEach((p, i) => {
        if (i >= n && i % 2) p.now = 'idle';
      });
    else if (t % 1 < dt) m16All(c, 'dance');
    if (loud > 2.6) {
      loud = 0;
      m16Win(c, c.win + 1);
      if (!UI.talking)
        SUBS.show('olga', [
          'A window! You are louder than the ones who still need it!',
          'एक खिड़की! जितनों को ज़रूरत है, उससे ज़्यादा तेज़ हो तुम!',
          'एक खिडकी! ज्यांना गरज आहे त्यापेक्षा जास्त मोठं वाजवतोयस!',
        ]);
      if (c.win >= 14) {
        res = 'Fourteen windows. Somebody has gone down to the telephone';
        return true;
      }
    }
    A2B.marks({
      goal: sat(goal),
      me: L,
      w: 0.13,
      hold: k,
      cap:
        e > 0.13
          ? ['Too loud', 'ज़्यादा तेज़', 'फार मोठं']
          : e < -0.13
            ? ['Too soft: they hear nothing', 'ज़्यादा धीमा: उन्हें सुनाई नहीं देता', 'फार हळू: त्यांना ऐकू येत नाही']
            : ['With the rows', 'क़तारों के साथ', 'रांगांबरोबर'],
    });
    m16Lit(c, [k, ['Headphones on', 'हेडफ़ोन लग गए', 'हेडफोन लागले']]);
    return k >= 1 && L < 0.04;
  };
  talk.stop();
  A2B.marks(null);
  MIS.bar();
  UI.obj('');
  DECKS.vol = 0;
  if (!res) {
    m16Ears_(c, 1);
    m16All(c, 'dance');
  }
  A1B.up();
  return res;
}
SCN.M16_ears = {
  /* three channels, and three minutes under a table */
  place(S, c) {
    S.go(...m16At(0.6, -14.3));
    S.sky({ h: 22.55, rain: 0, cover: 0.35 });
    m16Set(c, 1);
    m16Cast(c, 1);
    c.angry = 1;
    m16Win(c, Math.max(8, MIS.x.win || 8));
    RAAT.now();
    DECKS.vol = 0.7;
    if (DECKS.D[1]) DECKS.D[1].vt = 0.4;
    A2B.set(M16.crate, M16F, -0.55, M16UP, -15.85);
    for (const id of ['olga', 'flory']) S.use(id, c.A[id]);
    c.A.flory.put(...m16At(-0.45, -16.35), m16Yaw(0.1), CURB + M16UP);
    c.A.olga.put(...m16At(1.35, -14.55), m16Yaw(PI + 0.4));
    const r = S.hero(...m16At(0.25, -14.45), m16Yaw(PI));
    r.look = c.A.flory;
    if (MIS.x.way !== 'sultan') {
      const h = c.A.chintu || c.by('chintu', -1.5, -14.6, PI - 0.3);
      h.put(...m16At(-1.5, -14.6), m16Yaw(PI - 0.3));
      S.use('chintu', h);
    }
    S.side = 1;
    S.yaw = m16Yaw(PI);
  },
  *run(S, c) {
    const r = S.A.raghu,
      o = S.A.olga,
      f = S.A.flory,
      h = S.A.chintu,
      G = m16P;
    S.cut(
      S.wide(G(-2.6, 2.55, -14.2), G(-0.4, 1.55, -15.9), { p2: G(-2.2, 2.5, -14.3), d: 7, fov: 44, raw: 1, see: [], name: 'two cartons' }),
    );
    f.look = G(-0.55, 1.4, -15.85);
    f.g('take', { d: 1.6 });
    SFX('crate');
    yield 1.4;
    if (h) {
      yield* S.say(
        'chintu',
        [
          'Two hundred. I have to give them back before the shooting, at seven.',
          'दो सौ। सात बजे शूटिंग से पहले लौटाने हैं।',
          'दोनशे. सातला शूटिंगच्या आधी परत द्यायचे आहेत.',
        ],
        { to: 'olga', shot: S.close(h, o, { d: 1.7 }), gap: 0.2 },
      );
      yield* S.say('olga', ['And if one is missing?', 'और एक कम निकला तो?', 'आणि एक कमी निघाला तर?'], {
        to: 'chintu',
        k: 'over',
        gap: 0.2,
      });
      yield* S.say(
        'chintu',
        [
          'Then somebody will dance without music. At seven in the morning that happens anyway.',
          'तो कोई बिना संगीत के नाचेगा। सुबह सात बजे वैसे भी यही होता है।',
          'मग कोणीतरी संगीताविना नाचेल. सकाळी सातला तसंही हेच होतं.',
        ],
        { to: 'olga', k: 'close', gap: 0.4 },
      );
    } else {
      yield* S.say(
        'olga',
        [
          'A milk van. They came with a milk van. And two litres, still warm.',
          'दूध की गाड़ी। ये दूध की गाड़ी में आए। साथ में दो लीटर, अभी गरम।',
          'दुधाची गाडी. हे दुधाच्या गाडीतून आले. सोबत दोन लिटर, अजून गरम.',
        ],
        { to: 'raghu', shot: S.close(o, r, { d: 1.7 }), gap: 0.3 },
      );
      yield* S.say('raghu', ['Seven minutes and forty seconds.', 'सात मिनट चालीस सेकंड।', 'सात मिनिटं चाळीस सेकंद.'], {
        to: 'olga',
        k: 'close',
        gap: 0.2,
      });
      yield* S.say(
        'olga',
        ['He is polite. That is what frightens people.', 'तमीज़दार आदमी है। लोग इसी से डरते हैं।', 'माणूस सभ्य आहे. लोक त्यालाच घाबरतात.'],
        { to: 'raghu', k: 'close', gap: 0.5 },
      );
    }
    yield* S.say(
      'flory',
      [
        'Three channels! Blue is old songs, green is new ones, and red ...',
        'तीन चैनल! नीला पुराने गाने, हरा नए, और लाल ...',
        'तीन चॅनल! निळा जुनी गाणी, हिरवा नवी, आणि लाल ...',
      ],
      { shot: S.wide(G(0.55, 2.45, -14.9), G(-0.42, 2.45, -16.4), { fov: 32, raw: 1, see: [], name: 'blue, green and red' }), gap: 0.3 },
    );
    yield* S.say('raghu', ['And red?', 'और लाल?', 'आणि लाल?'], { shot: S.close(r, f, { d: 1.5 }), gap: 0.2 });
    yield* S.say('flory', ['Nobody admits to red.', 'लाल कोई मानता नहीं।', 'लाल कोणी कबूल करत नाही.'], {
      shot: S.wide(G(0.4, 2.5, -15.1), G(-0.42, 2.5, -16.4), { fov: 28, raw: 1, see: [], name: 'nobody admits to red' }),
      gap: 0.5,
    });
    yield* S.say(
      'flory',
      [
        'I need three minutes under this table, until the grey box talks. If the music stops, they go home. If it gets louder, Mummy comes down.',
        'इस मेज़ के नीचे मुझे तीन मिनट चाहिए, जब तक ये डिब्बा बोलने न लगे। संगीत रुका, तो सब घर। तेज़ हुआ, तो मम्मी नीचे।',
        'या टेबलाखाली मला तीन मिनिटं हवीत, हा डबा बोलायला लागेपर्यंत. संगीत थांबलं, तर सगळे घरी. मोठं झालं, तर मम्मी खाली.',
      ],
      { stay: 1, gap: 0.3 },
    );
    yield* S.say('raghu', ['And who plays?', 'और बजाएगा कौन?', 'आणि वाजवणार कोण?'], { shot: S.close(r, f, { d: 1.4 }), gap: 0.7 });
    yield* S.say('raghu', ['I repair pumps.', 'मैं पंप ठीक करता हूँ।', 'मी पंप दुरुस्त करतो.'], { stay: 1, gap: 0.3 });
    yield* S.say('flory', ['A pump has a beat, too.', 'पंप की भी ताल होती है।', 'पंपालाही ताल असतो.'], {
      shot: S.wide(G(0.4, 2.5, -15.1), G(-0.42, 2.5, -16.4), { fov: 28, raw: 1, see: [], name: 'a pump has a beat, too' }),
      gap: 0.5,
    });
  },
  end(S, c) {
    m16Set(c, 1);
    m16Cast(c, 1);
    c.angry = 1;
    m16Win(c, Math.max(8, MIS.x.win || 8));
    RAAT.now();
    DECKS.vol = 1;
    if (DECKS.D[1]) DECKS.D.length = 1;
    if (DECKS.D[0]) DECKS.D[0].vt = 1;
    A2B.set(M16.crate, M16F, -2.9, M16UP, -16.9, 0.3);
    if (MIS.x.way !== 'sultan' && !c.A.chintu) c.by('chintu', -2.0, -17.2, 0.5, M16UP);
    if (c.A.chintu) c.by('chintu', -2.0, -17.2, 0.5, M16UP).look = null;
    const q = RAAT.at('dj', 0);
    placePlayer(q[0], q[2], q[3]);
    PL.y = q[1];
    if (S) S.yaw = q[3];
  },
  again: () => M16.show(),
};
SCN.M16_band = {
  /* for the first time in two years the house and the yard are of one opinion */
  place(S, c) {
    S.go(...m16At(0.8, -13.2));
    S.sky({ h: 22.7, rain: 0, cover: 0.35 });
    m16Set(c, 1);
    m16Cast(c, 1);
    c.angry = 1;
    m16Win(c, Math.max(9, c.win || 9));
    RAAT.now();
    DECKS.vol = 0.9;
    if (!DECKS.D.some(d => d.style === 'band'))
      DECKS.D = [DECKS.deck('plates', 104, 1, { vt: 0.8, v: 0.8 }), DECKS.deck('band', 104, 1637, { vt: 1, v: 1 })];
    for (const id of ['olga', 'philomena', 'hertz']) S.use(id, c.A[id]);
    c.by('flory', 0.95, -16.3, 0.1, M16UP);
    S.use('flory', c.A.flory);
    const q = RAAT.at('dj', 0);
    S.hero(q[0], q[2], q[3], q[1]).look = m16P(0, 5, -18.6);
    S.side = 1;
    S.yaw = m16Yaw(PI);
  },
  *run(S, c) {
    const p = S.A.philomena,
      h = S.A.hertz,
      o = S.A.olga,
      f = S.A.flory,
      G = m16P;
    m16All(c, 'cheer');
    S.cut(
      S.wide(G(-2.9, 1.55, -6.4), G(0.3, 5.2, -18.6), {
        p2: G(-2.3, 1.6, -6.9),
        d: 8,
        fov: 58,
        raw: 1,
        see: [],
        name: 'applause for fourteen kitchens',
      }),
    );
    S.sfx('cheer', [
      'thirty people clap their hands above their heads, up to the windows',
      'तीस लोग हाथ ऊपर उठाकर तालियाँ बजाते हैं, खिड़कियों की तरफ़',
      'तीस लोक हात वर करून टाळ्या वाजवतात, खिडक्यांकडे बघून',
    ]);
    yield 1.6;
    if (DECKS.D[0] && DECKS.D[0].style === 'plates') DECKS.D[0].vt = 0;
    DECKS.vol = 0.5;
    yield 1.4;
    {
      const [a, b] = m16Lens(7, { x: 0.8 });
      h.look = G(0, 1, -9);
      yield* S.say(
        'hertz',
        ['Mrs Lobo! They are clapping at us!', 'मिसेस लोबो! ये हम पे तालियाँ बजा रहे हैं!', 'मिसेस लोबो! हे आपल्यावर टाळ्या वाजवतायत!'],
        { shot: S.wide(a, b, { fov: 28, raw: 1, see: [], name: 'at us' }), gap: 0.2 },
      );
    }
    {
      const [a, b] = m16Lens(2, { x: -0.7 });
      p.look = G(0, 1, -9);
      yield* S.say('philomena', ['Not at us. For us.', 'हम पे नहीं। हमारे लिए।', 'आपल्यावर नाही. आपल्यासाठी.'], {
        shot: S.wide(a, b, { fov: 26, raw: 1, see: [], name: 'for us' }),
        gap: 0.5,
      });
    }
    yield* S.say('olga', ['Mummy! You were the drums!', 'मम्मी! ढोल तो आप थीं!', 'मम्मी! ढोल तर तूच होतीस!'], {
      shot: S.wide(G(2.6, 1.9, -16.0), G(3.55, 1.55, -13.5), { fov: 32, raw: 1, see: [], name: 'she calls up' }),
      gap: 0.2,
    });
    p.g('chin', { d: 1.6 });
    yield* S.say(
      'philomena',
      [
        'I was the time, child. Somebody in this family has to be.',
        'मैं ताल थी, बेटी। इस घर में किसी को तो होना पड़ता है।',
        'मी ताल होते, बाळा. या घरात कोणाला तरी व्हावंच लागतं.',
      ],
      { stay: 1, gap: 0.6 },
    );
    yield* S.say('flory', ['It talks! The grey box talks! Ears!', 'बोल रहा है! डिब्बा बोल रहा है! कान लाओ!', 'बोलतोय! डबा बोलतोय! कान आणा!'], {
      shot: S.wide(G(-0.5, 2.6, -14.6), G(0.92, 2.35, -16.4), { fov: 32, raw: 1, see: [], name: 'the grey box talks' }),
      gap: 0.4,
    });
    m16All(c, 'dance');
  },
  end(S, c) {
    m16Set(c, 1);
    m16Cast(c, 1);
    c.angry = 1;
    m16Win(c, Math.max(9, Math.min(c.win || 9, 10)));
    RAAT.now();
    DECKS.vol = 1;
    const b = DECKS.D.find(d => d.style === 'band') || DECKS.deck('band', 104, 1637, { v: 0.5 });
    b.vt = 1;
    DECKS.D = [b];
    m16All(c, 'dance');
    A2B.set(M16.grey, M16F, 1.72, M16UP, -17.05, -0.3);
    A2B.set(M16.crate, M16F, -2.9, M16UP, -16.9, 0.3);
    const q = RAAT.at('dj', 0);
    placePlayer(q[0], q[2], q[3]);
    PL.y = q[1];
    if (S) S.yaw = q[3];
  },
  again: () => M16.show(),
};
SCN.M16_silence = {
  /* the loudest quiet in the whole city */
  place(S, c) {
    S.go(...m16At(0.8, -10));
    S.sky({ h: 22.9, rain: 0, cover: 0.2 });
    m16Set(c, 2);
    m16Cast(c, 2);
    c.angry = 0;
    m16Win(c, Math.max(6, c.win || 8));
    RAAT.now();
    m16Ears_(c, 1);
    m16All(c, 'dance');
    if (!DECKS.D.length) DECKS.D = [DECKS.deck('band', 104, 1637, { vt: 1 })];
    DECKS.vol = 0;
    DECKS.leak = 0.12;
    DECKS.shoes = 1;
    for (const id of ['olga', 'philomena', 'hertz', 'flory']) S.use(id, c.A[id]);
    const r = S.hero(...m16At(2.55, -13.9), m16Yaw(PI - 1.3));
    r.look = null;
    S.side = -1;
    S.yaw = m16Yaw(PI);
  },
  *run(S, c) {
    const r = S.A.raghu,
      o = S.A.olga,
      p = S.A.philomena,
      h = S.A.hertz,
      G = m16P;
    S.cut(S.wide(G(-0.4, 7.0, -4.4), G(0, 0.4, -10.4), { p2: G(-0.2, 7.6, -5.0), d: 9, fov: 50, raw: 1, see: [], name: 'only shoes' }));
    S.sfx('steps', ['only shoes', 'सिर्फ़ जूते', 'फक्त चपला']);
    yield 4.2;
    S.cut(
      S.wide(G(1.0, 0.38, -5.6), G(-0.6, 0.34, -9.6), {
        p2: G(0.7, 0.36, -5.9),
        d: 7,
        fov: 40,
        raw: 1,
        see: [],
        name: 'sixty of them on cement',
      }),
    );
    yield 2.6;
    yield* S.say('flory', ['Can you hear me?', 'मेरी आवाज़ आ रही है?', 'माझा आवाज येतोय?'], { vo: 1, stay: 1, gap: 0.3 });
    m16All(c, 'cheer');
    S.cut(S.wide(G(-3.4, 2.7, -14.6), G(0.6, 1.1, -8.2), { fov: 52, raw: 1, see: [], name: 'thirty hands go up' }));
    yield 1.7;
    m16All(c, 'dance');
    {
      const [a, b] = m16Lens(7, { x: -0.8 });
      h.look = G(0, 1, -9);
      yield* S.say('hertz', ['What are they doing?', 'ये कर क्या रहे हैं?', 'हे करतायत काय?'], {
        shot: S.wide(a, b, { fov: 28, raw: 1, see: [], name: 'what are they doing' }),
        gap: 0.3,
      });
    }
    {
      const [a, b] = m16Lens(2, { x: 0.8 });
      p.look = G(0, 1, -9);
      yield* S.say('philomena', ['Dancing.', 'नाच रहे हैं।', 'नाचतायत.'], {
        shot: S.wide(a, b, { fov: 26, raw: 1, see: [], name: 'dancing' }),
        gap: 0.3,
      });
      yield* S.say('hertz', ['To what?', 'किस पर?', 'कशावर?'], { vo: 1, stay: 1, gap: 1.0 });
      yield* S.say(
        'philomena',
        ['To nothing. ... At last something decent.', 'किसी पर नहीं। ... आख़िर कुछ ढंग का।', 'कशावरच नाही. ... शेवटी काहीतरी बरं.'],
        { stay: 1, gap: 0.4 },
      );
    }
    S.cut(
      S.wide(G(-1.8, 1.6, -8.4), G(0.2, 7.6, -18.6), {
        p2: G(-1.8, 1.6, -9.0),
        d: 12,
        fov: 56,
        raw: 1,
        see: [],
        name: 'one after the other',
      }),
    );
    {
      let n = c.win;
      const st = Math.min(0.55, 4.6 / Math.max(1, n));
      while (n > 1) {
        m16Win(c, --n);
        SFX('click');
        yield st;
      }
    }
    yield 0.8;
    SUBS.cap(
      [
        'a parrot, in the only lit window: “Boom. Boom. Boom.”',
        'एक तोता, अकेली जली खिड़की में: “धम। धम। धम।”',
        'एक पोपट, एकमेव उजेड असलेल्या खिडकीत: “धम. धम. धम.”',
      ],
      2.6,
    );
    yield 2.6;
    yield* S.say('philomena', ['He misses it already.', 'इसको अभी से याद आ रही है।', 'याला आत्तापासूनच आठवण येतेय.'], {
      vo: 1,
      stay: 1,
      gap: 0.3,
    });
    m16Win(c, 0);
    SFX('click');
    yield 1.2;
    o.look = G(1, 6, -12);
    yield* S.say(
      'olga',
      [
        'Two years. ... For the first time one can hear that there is no roof.',
        'दो साल। ... पहली बार सुनाई देता है कि छत नहीं है।',
        'दोन वर्षं. ... पहिल्यांदाच ऐकू येतंय, की छप्पर नाही.',
      ],
      { to: 'raghu', shot: S.two(o, r, { d: 2.4 }), gap: 1.2 },
    );
  },
  end(S, c) {
    m16Set(c, 2);
    m16Cast(c, 2);
    c.angry = 0;
    m16Win(c, 0);
    RAAT.now();
    m16Ears_(c, 1);
    m16All(c, 'dance');
    if (!DECKS.D.length) DECKS.D = [DECKS.deck('band', 104, 1637, { vt: 1 })];
    DECKS.D.length = 1;
    DECKS.D[0].vt = 1;
    DECKS.vol = 0;
    DECKS.leak = 0.3;
    DECKS.shoes = 1;
    A2B.set(M16.grey, M16F, 1.72, M16UP, -17.05, -0.3);
    A2B.set(M16.crate, M16F, -2.9, M16UP, -16.9, 0.3);
    const [x, z] = m16At(4.9, -9.2);
    placePlayer(x, z, m16Yaw(PI + 0.9));
    if (S) S.yaw = m16Yaw(PI + 0.9);
  },
  again: () => M16.show(),
};
SCN.M16_wall = {
  /* one window lights up again, and this time it is not too loud */
  place(S, c) {
    S.go(...m16At(4.6, -11.2));
    S.sky({ h: 23.1, rain: 0, cover: 0.2 });
    m16Set(c, 2);
    m16Cast(c, 2);
    c.angry = 0;
    m16Win(c, 0);
    RAAT.now();
    m16Ears_(c, 1);
    m16All(c, 'dance');
    if (!DECKS.D.length) DECKS.D = [DECKS.deck('band', 104, 1637, { vt: 1 })];
    DECKS.vol = 0;
    DECKS.leak = 0.12;
    DECKS.shoes = 0.9;
    m16Red(c);
    c.A.mummy.put(...m16At(5.55, -10.9), m16Yaw(PI / 2));
    c.A.mummy.hold('R', 'tiffin');
    for (const id of ['mummy', 'pushpa', 'olga', 'philomena', 'flory', 'hertz', 'lucky']) S.use(id, c.A[id]);
    c.A.pushpa.look = c.A.mummy;
    const r = S.hero(...m16At(4.5, -9.0), m16Yaw(PI + 0.5));
    r.look = c.A.mummy;
    S.side = 1;
    S.yaw = m16Yaw(PI / 2);
  },
  *run(S, c) {
    const r = S.A.raghu,
      o = S.A.olga,
      p = S.A.philomena,
      m = S.A.mummy,
      u = S.A.pushpa,
      l = S.A.lucky,
      h = S.A.hertz,
      f = S.A.flory,
      G = m16P,
      lie = MIS.x.mum !== 'truth';
    m.look = u;
    S.cut(
      S.wide(G(4.55, 1.62, -9.3), G(6.6, 1.35, -10.8), { p2: G(4.65, 1.6, -9.5), d: 8, fov: 42, raw: 1, see: [], name: 'the night shift' }),
    );
    yield* S.say('pushpa', ['Mummy?!', 'मम्मी?!', 'आई?!'], { stay: 1, gap: 0.7 });
    m.look = G(0, 1.4, -9);
    if (lie) {
      yield* S.say('mummy', ['The poor people. Are they all ill?', 'बेचारे लोग। सब बीमार हैं?', 'बिचारे लोक. सगळे आजारी आहेत?'], {
        to: 'pushpa',
        shot: S.close(m, u, { d: 1.6 }),
        gap: 0.8,
      });
      yield* S.say('pushpa', ['... They cannot sleep, Mummy.', '... इनको नींद नहीं आती, मम्मी।', '... यांना झोप येत नाही, आई.'], {
        to: 'mummy',
        k: 'close',
        gap: 0.5,
      });
    } else {
      yield* S.say('mummy', ['So this is your night duty.', 'तो ये है तेरी नाइट ड्यूटी।', 'तर ही तुझी रात्रपाळी.'], {
        to: 'pushpa',
        shot: S.close(m, u, { d: 1.6 }),
        gap: 0.8,
      });
      yield* S.say(
        'pushpa',
        [
          'Somebody has to give them something to drink, Mummy.',
          'किसी को तो इन्हें कुछ पिलाना है, मम्मी।',
          'यांना कोणीतरी प्यायला द्यायला हवं ना, आई.',
        ],
        { to: 'mummy', k: 'close', gap: 0.5 },
      );
    }
    l.st = 'dance';
    S.cut(S.wide(G(-1.6, 1.55, -7.7), G(-3.35, 1.05, -6.3), { fov: 46, raw: 1, see: [], name: 'the gentleman in orange' }));
    yield* S.say('mummy', ['And that gentleman? The one in orange?', 'और वो साहब? नारंगी वाले?', 'आणि ते गृहस्थ? केशरीवाले?'], {
      vo: 1,
      stay: 1,
      gap: 0.7,
    });
    yield* S.say('pushpa', ['That is sales, Mummy.', 'वो सेल्स में हैं, मम्मी।', 'ते सेल्समध्ये आहेत, आई.'], {
      to: 'mummy',
      shot: S.close(u, m, { d: 1.6 }),
      gap: 0.4,
    });
    yield* S.say(
      'mummy',
      [
        'God. And nothing can be done? ... Eat something, child.',
        'हे भगवान। और कोई इलाज नहीं? ... कुछ खा ले, बेटी।',
        'देवा. आणि काहीच इलाज नाही? ... काहीतरी खा, बाळा.',
      ],
      { to: 'pushpa', shot: S.close(m, u, { d: 1.5 }), gap: 0.7 },
    );
    /* the window */ const a = c.by('agnes', 0.55, -18.2, PI, M16UP);
    {
      const q = RAAT.who(2);
      a.put(q[0], q[2], q[3], q[1]);
    }
    S.use('agnes', a);
    {
      const q = RAAT.who(2),
        w = m16At(0.72, -19.35);
      p.put(w[0], w[1], q[3], q[1]);
    }
    S.cut(S.wide(G(-1.2, 1.7, -9.4), G(0.1, 5.1, -18.6), { p2: G(-1.0, 1.8, -10.2), d: 6, fov: 40, raw: 1, see: [], name: 'one window' }));
    yield 0.9;
    m16Win(c, 1);
    RAAT.win(7, 0);
    RAAT.win(2, 1);
    SFX('click');
    a.st = 'wave';
    yield 2.0;
    yield* S.dip(() => {
      c.by('agnes', -2.35, -17.95, 1.1, M16UP);
      c.by('philomena', -1.35, -17.75, -0.4, M16UP);
      a.st = 'idle';
      c.by('hertz', -3.5, -17.0, 1.2, M16UP);
      o.put(...m16At(-2.6, -14.5), m16Yaw(PI));
      r.put(...m16At(-1.7, -14.45), m16Yaw(PI));
      a.look = o;
      p.look = o;
      o.look = p;
      r.look = a;
      h.look = a;
      m16Win(c, 0);
      S.cut(
        S.wide(G(-3.9, 1.75, -13.4), G(-1.9, 2.3, -17.7), { p2: G(-3.6, 1.8, -13.6), d: 9, fov: 42, raw: 1, see: [], name: 'a complaint' }),
      );
    });
    yield* S.say('philomena', ['My sister wants to complain.', 'मेरी बहन शिकायत करना चाहती है।', 'माझ्या बहिणीला तक्रार करायचीय.'], {
      to: 'olga',
      stay: 1,
      gap: 0.3,
    });
    yield* S.say('olga', ['It is as quiet as in church!', 'गिरजाघर जैसी शांति है!', 'चर्चसारखी शांतता आहे!'], {
      to: 'philomena',
      shot: S.close(o, p, { d: 1.8 }),
      gap: 0.3,
    });
    yield* S.say('philomena', ['That is what she is complaining about.', 'इसी की तो शिकायत है।', 'त्याचीच तर तक्रार आहे.'], {
      to: 'olga',
      shot: S.wide(G(-2.5, 2.35, -15.6), G(-1.4, 2.42, -17.75), { fov: 30, raw: 1, see: [], name: 'that is the complaint' }),
      gap: 0.7,
    });
    a.look = r;
    a.g('stop', { d: 2.4 });
    S.cut(S.wide(G(-1.75, 2.45, -16.1), G(-2.35, 2.45, -17.95), { fov: 30, raw: 1, see: [], name: 'she speaks with her hands' }));
    S.sfx('ring', ['her hands: quick, wide, and quite plain', 'उसके हाथ: तेज़, खुले, और बिल्कुल साफ़', 'तिचे हात: भरभर, मोकळे, आणि अगदी स्पष्ट']);
    yield 2.4;
    yield* S.say(
      'philomena',
      [
        'She has heard nothing since she was nine. She asks: who has switched off the wall?',
        'नौ साल की उम्र से इसे कुछ सुनाई नहीं देता। पूछ रही है: दीवार किसने बंद कर दी?',
        'नऊ वर्षांची असल्यापासून तिला काही ऐकू येत नाही. ती विचारतेय: भिंत कोणी बंद केली?',
      ],
      { stay: 1, gap: 0.7 },
    );
    yield* S.say('raghu', ['The wall?', 'दीवार?', 'भिंत?'], { to: 'philomena', shot: S.close(r, p, { d: 1.6 }), gap: 0.3 });
    a.g('heart', { d: 2.6 });
    yield* S.say(
      'philomena',
      [
        'Every Friday at ten the wall behind her bed begins to breathe. Then she gets up and dances. ... Two years. And I thought it was her circulation.',
        'हर शुक्रवार दस बजे इसके पलंग के पीछे की दीवार साँस लेने लगती है। तब ये उठकर नाचती है। ... दो साल। और मैं समझती रही, ब्लड प्रेशर है।',
        'दर शुक्रवारी दहाला तिच्या पलंगामागची भिंत श्वास घ्यायला लागते. मग ती उठून नाचते. ... दोन वर्षं. आणि मला वाटायचं, रक्तदाब असेल.',
      ],
      {
        shot: S.wide(G(-0.55, 2.5, -16.1), G(-1.55, 2.42, -17.8), { fov: 34, raw: 1, see: [], name: 'the wall begins to breathe' }),
        gap: 0.9,
      },
    );
    yield* S.say(
      'flory',
      [
        'For two years I had one real fan in that house.',
        'दो साल से उस घर में मेरी एक असली फ़ैन थी।',
        'दोन वर्षांपासून त्या घरात माझी एक खरी फॅन होती.',
      ],
      { vo: 1, stay: 1, gap: 0.7 },
    );
    yield* S.say(
      'hertz',
      [
        'Fifty-two hertz. One does not hear that. One has it, in the bones.',
        'बावन हर्ट्ज़। ये सुनाई नहीं देता। हड्डियों में होता है।',
        'बावन्न हर्ट्झ. ते ऐकू येत नाही. ते हाडांत असतं.',
      ],
      { shot: S.wide(G(-2.2, 2.45, -15.5), G(-3.45, 2.42, -17.0), { fov: 30, raw: 1, see: [], name: 'in the bones' }), gap: 0.3 },
    );
    yield* S.say(
      'raghu',
      [
        'Then the wall gets it back. And only the wall. A loudspeaker on its face.',
        'तो दीवार को वो वापस मिलेगा। सिर्फ़ दीवार को। लाउडस्पीकर, मुँह के बल।',
        'मग भिंतीला ते परत मिळेल. आणि फक्त भिंतीला. लाऊडस्पीकर, पालथा.',
      ],
      { to: 'philomena', shot: S.close(r, p, { d: 1.4 }), gap: 0.4 },
    );
    yield* S.say(
      'philomena',
      [
        'Take my plate. Water in it. When it trembles, she has it. When I have it too, I come down again.',
        'मेरी थाली ले लो। इसमें पानी। जब काँपे, तो इसे मिल गया। अगर मुझे भी मिला, तो मैं फिर नीचे आऊँगी।',
        'माझं ताट घे. त्यात पाणी. ते थरथरलं, की तिला मिळालं. मलाही मिळालं, तर मी परत खाली येईन.',
      ],
      { shot: S.wide(G(-0.55, 2.5, -16.1), G(-1.55, 2.42, -17.8), { fov: 32, raw: 1, see: [], name: 'my plate' }), gap: 0.5 },
    );
  },
  end(S, c) {
    m16Set(c, 2);
    m16Cast(c, 2);
    c.angry = 0;
    m16Win(c, 0);
    RAAT.now();
    m16Ears_(c, 1);
    m16All(c, 'dance');
    if (!DECKS.D.length) DECKS.D = [DECKS.deck('band', 104, 1637, { vt: 1 })];
    DECKS.D.length = 1;
    DECKS.D[0].vt = 1;
    DECKS.vol = 0;
    DECKS.leak = 0.3;
    DECKS.shoes = 0.9;
    m16Red(c);
    c.by('mummy', 5.55, -10.9, PI / 2);
    c.by('agnes', -3.35, -18.12, PI, M16UP);
    c.by('philomena', -3.95, -17.55, 2.4, M16UP).look = c.A.agnes;
    c.by('hertz', -3.6, -16.75, 2.7, M16UP);
    A2B.set(M16.grey, M16F, 1.72, M16UP, -17.05, -0.3);
    M16.crate.visible = false;
    const [x, z] = m16At(-3.9, -14.0);
    placePlayer(x, z, m16Yaw(PI + 0.9));
    if (S) S.yaw = m16Yaw(PI + 0.9);
  },
  again: () => M16.show(),
};

/* ============================================================ the red channel ============================================================ */
/* Lucky as everybody will remember him */
const m16Red = c => {
  const l = c.A.lucky;
  if (!l) return;
  l.put(...m16At(-3.35, -6.3), m16Yaw(PI - 0.4));
  l.look = null;
  A2B.wear(l.p, 'earph', 1, srgb(M16EAR[2]));
  l.st = 'dance';
};
function* m16Lucky(c) {
  const l = c.A.lucky,
    m = c.A.monty,
    P = [
      [-4.9, -6.4],
      [-1.9, -8.3],
      [2.1, -10.3],
      [-1.6, -12.5],
      [-4.2, -14.55],
    ].map(q => m16At(...q));
  let res = '',
    t = 0,
    go = 0,
    boom = 0,
    got = 0,
    say = 0;
  const mk = marker(l.p.x, l.p.z, { icon: 'M', label: 'Lucky', r: 1.2 }),
    set = () => {
      go = 1;
      l.st = 'idle';
      l.look = null;
      l.walk(P, { sp: 1.12, yaw: m16Yaw(PI) });
    };
  UI.obj('Lucky wants his loudspeakers back. Get the red ones over his ears before he is at the switch');
  if (!UI.talking)
    SUBS.show('lucky', ['(whispers) I have paid for loud!', '(फुसफुसाकर) मैंने ज़ोर के पैसे दिए हैं!', '(कुजबुजत) मी मोठ्या आवाजाचे पैसे दिलेत!']);
  set();
  MIS.acts = [
    () =>
      go === 1 && !PL.on && !got && hyp(l.p.x - PL.x, l.p.z - PL.z) < 1.45 && Math.abs(l.p.y - PL.y) < 0.8
        ? {
            txt: 'Put the red ones on his ears',
            fn: () => {
              got = 1;
            },
          }
        : null,
  ];
  yield dt => {
    t += dt;
    mk.x = l.p.x;
    mk.z = l.p.z;
    m16Lit(c);
    if (got) return true;
    if (!say && t > 4) {
      say = 1;
      if (!UI.talking)
        SUBS.show('monty', [
          '(whispers) Boss, to the left! He is behind you!',
          '(फुसफुसाकर) बॉस, बाएँ! वो पीछे है!',
          '(कुजबुजत) बॉस, डावीकडे! तो मागे आहे!',
        ]);
    }
    if (go === 1 && !l.path) {
      go = 2;
      boom = 0;
      l.g('point', { at: m16P(-4.25, 0.75, -15.4), d: 1.4 });
    }
    if (go === 2 && (boom += dt) > 0.7) {
      go = 3;
      boom = 0;
      DECKS.vol = 1;
      SFX('thud');
      SUBS.cap(['the loudspeakers, all four, for two seconds', 'चारों लाउडस्पीकर, दो सेकंड के लिए', 'चारही लाऊडस्पीकर, दोन सेकंदांसाठी'], 2);
      MIS.x.boom = (MIS.x.boom || 0) + 1;
      m16Win(c, c.win + 5);
      if (c.win >= 14) {
        res = 'Fourteen windows. Somebody has gone down to the telephone';
        return true;
      }
    }
    if (go === 3) {
      boom += dt;
      if (boom > 1.9 && DECKS.vol) {
        DECKS.vol = 0;
        SFX('click');
        if (!UI.talking)
          SUBS.show('olga', ['The switch! Who left the switch on?', 'स्विच! स्विच किसने चालू छोड़ा?', 'स्विच! स्विच कोणी चालू ठेवला?']);
      }
      if (boom > 4) {
        go = 4;
        boom = 0;
        l.walk([m16At(-4.6, -11), m16At(-4.9, -6.4)], { sp: 1.5 });
      }
    }
    if (go === 4 && !l.path) set();
    return false;
  };
  DECKS.vol = 0;
  MIS.acts = null;
  MIS.bar();
  UI.obj('');
  unmark(mk);
  if (res) return res;
  /* what happens in a man when he hears the red channel */ l.path = null;
  l.v = 0;
  l.turn([PL.x, PL.z]);
  l.look = 'me';
  A2B.wear(l.p, 'earph', 1, srgb(M16EAR[2]));
  SFX('press');
  yield* m16Say(
    0.4,
    ['lucky', ['Hey! I have paid for—', 'ऐ! मैंने पैसे दिए हैं इसके—', 'ए! मी पैसे दिलेत याचे—'], 0.9],
    ['lucky', ['... Oh.', '... ओह।', '... ओह.'], 0.8],
    [
      'lucky',
      [
        'Oh! This was playing when I got my driving licence!',
        'ओह! जब मेरा लाइसेंस बना था, तब यही बज रहा था!',
        'ओह! माझं लायसन्स निघालं तेव्हा हेच वाजत होतं!',
      ],
      0.3,
    ],
  );
  l.look = null;
  l.st = 'dance';
  yield* m16Say(
    0.8,
    ['chintu', ['Which one has he got?', 'इसको कौन सा मिला?', 'याला कोणता मिळाला?']],
    ['raghu', ['Red.', 'लाल।', 'लाल.'], 0.3],
    ['monty', ['... Are there any more of the red ones?', '... लाल वाले और हैं क्या?', '... लालवाले अजून आहेत का?'], 0.4],
  );
  if (m) {
    A2B.wear(m.p, 'earph', 1, srgb(M16EAR[2]));
  }
  return '';
}

/* ============================================================ the wall gets it back ============================================================ */
/* the box on its face before the old arch, the plate on its back */
const m16Face = () => {
    A2B.set(M16.bass, M16F, -2.5, M16UP + 0.256, -18.42, 0, PI / 2);
  },
  m16Plate = () => {
    A2B.set(M16.plate, M16F, -2.5, M16UP + 0.5, -18.06);
  };
function* m16Wall(c) {
  const A = c.A,
    at = m16At(-5.35, -12.6),
    to = m16At(-2.5, -17.55);
  let res = '';
  A2B.set(M16.bass, M16F, -5.35, 0, -12.6, 1.35);
  const mk = marker(at[0], at[1], { icon: 'M', label: 'The old bass box', r: 1.1 });
  let take = 0;
  if (PL.item !== 'bass16') {
    UI.obj('Fetch the old bass box from beside table one');
    MIS.acts = [
      () =>
        !PL.on && hyp(PL.x - at[0], PL.z - at[1]) < 1.5
          ? {
              txt: 'Take the old bass box',
              fn: () => {
                take = 1;
              },
            }
          : null,
    ];
    yield () => take;
    M16.bass.visible = false;
    A1B.take('bass16');
    SFX('creak');
    if (!UI.talking)
      SUBS.show('olga', [
        'Careful! It is the only thing here that is older than the debts.',
        'सँभल के! यहाँ क़र्ज़ से पुरानी बस यही एक चीज़ है।',
        'सांभाळून! इथे कर्जापेक्षा जुनी एवढी एकच वस्तू आहे.',
      ]);
  }
  /* up the steps, to the arch behind which her bed stands */ Object.assign(mk, {
    x: to[0],
    z: to[1],
    y: CURB + M16UP,
    label: 'The walled-up arch',
    r: 1.1,
  });
  let laid = 0,
    lost = 0;
  MIS.acts = [
    () =>
      PL.item === 'bass16' && hyp(PL.x - to[0], PL.z - to[1]) < 1.35 && PL.y > CURB + 0.7
        ? {
            txt: 'Lay it on its face',
            fn: () => {
              laid = 1;
            },
          }
        : PL.item !== 'bass16' && ITEMS.list.some(q => q.k === 'bass16')
          ? null
          : null,
  ];
  yield dt => {
    UI.obj(PL.item === 'bass16' ? 'Carry it up the steps, to the arch. Behind it stands her bed' : 'Pick the bass box up again');
    if (PL.item !== 'bass16' && !ITEMS.list.some(q => q.k === 'bass16')) {
      if ((lost += dt) > 1.5) {
        lost = 0;
        A1B.take('bass16');
      }
    } else lost = 0;
    return laid;
  };
  A1B.give();
  for (let i = ITEMS.list.length - 1; i >= 0; i--) if (ITEMS.list[i].k === 'bass16') ITEMS.list.splice(i, 1);
  unmark(mk);
  MIS.acts = null;
  m16Face();
  SFX('thud');
  CAM.shake = 0.2;
  /* the knob, the water, and her hands */
  {
    const q = m16At(-1.45, -17.75);
    A1B.stay('squat', q[0], CURB + M16UP, q[1], m16Yaw(-PI / 2 - 0.25));
  }
  MIS.view = () => [m16P(-1.12, 2.62, -16.22), m16P(-2.66, 1.72, -18.2), 45];
  CAM.snap = true;
  yield A1B.wait(0.8);
  m16Plate();
  SFX('splash');
  const a = A.agnes;
  a.look = null;
  a.g('wall', { d: 1e4 });
  DECKS.deep = 1;
  UI.obj('Turn it up until the water trembles, and not one window wakes  {look}');
  let L = 0,
    hold = 0,
    t = 0,
    over = 0,
    e = 0,
    lit = 0,
    tip = 0;
  const talk = A1B.co(
    m16Say(
      1,
      [
        'hertz',
        [
          'Slowly! Water does not lie. Aunties do, water does not.',
          'धीरे! पानी झूठ नहीं बोलता। आंटियाँ बोलती हैं, पानी नहीं।',
          'हळू! पाणी खोटं बोलत नाही. आँट्या बोलतात, पाणी नाही.',
        ],
      ],
      7,
      ['philomena', ['She says: warmer.', 'कहती है: और गरम।', 'म्हणते: अजून ऊब.']],
    ),
  );
  yield dt => {
    t += dt;
    talk.step(dt);
    const [x, y] = A1B.hand(dt);
    L = sat(L + clamp((Math.abs(y) > Math.abs(x) ? y : x) * 1.0, -0.55 * dt, 0.55 * dt));
    /* the song itself is now thick, now thin */ const s = 0.78 + 0.2 * Math.sin(t * 0.62) + 0.1 * Math.sin(t * 1.47 + 1);
    e = damp(e, L * s, 5, dt);
    const goal = 0.52,
      w = 0.1,
      good = Math.abs(e - goal) < w;
    DECKS.vol = e * 1.1;
    hold = good ? Math.min(1, hold + dt / 7) : Math.max(0, hold - dt * 0.05);
    over = e > goal + w + 0.03 ? over + dt : Math.max(0, over - dt * 0.7);
    if (over > 1.5) {
      over = 0;
      m16Win(c, c.win + 3);
      lit = 1;
      if (!UI.talking) SUBS.show('philomena', ['Now I have it, too! Too much!', 'अब मुझे भी मिल गया! ज़्यादा है!', 'आता मलाही मिळालं! जास्त आहे!']);
      if (c.win >= 14) {
        res = 'Fourteen windows. Somebody has gone down to the telephone';
        return true;
      }
    }
    if (!tip && t > 24 && hold < 0.4) {
      tip = 1;
      if (!UI.talking)
        SUBS.show('hertz', [
          'The song breathes! When it swells, give way a little!',
          'गाना साँस लेता है! जब फूले, तो थोड़ा कम करो!',
          'गाणं श्वास घेतं! ते फुगलं, की जरा कमी कर!',
        ]);
    }
    m16Rings(e, dt);
    a.mood = hold > 0.2 ? 'friendly' : a.mood;
    if (hold > 0.45 && !a.shut) {
      a.shut = 1;
      if (a.eyesShut) a.eyesShut(60);
    }
    A2B.marks({
      goal,
      me: e,
      w,
      hold,
      cap:
        e < goal - w
          ? ['The water is still', 'पानी चुप है', 'पाणी शांत आहे']
          : e > goal + w
            ? ['Too much: they will wake up', 'ज़्यादा है: सब जाग जाएँगे', 'जास्त आहे: सगळे जागे होतील']
            : ['It trembles', 'काँप रहा है', 'थरथरतंय'],
    });
    m16Lit(c);
    return hold >= 1;
  };
  talk.stop();
  MIS.bar();
  A2B.marks(null);
  UI.obj('');
  if (!res) {
    MIS.x.still = lit || MIS.x.boom ? 0 : 1;
    M16.level = L;
  }
  A1B.up();
  return res;
}
/* rings that run outwards over the water: none, one, three */
let _m16r = 0;
const m16Rings = (e, dt) => {
  _m16r += dt;
  const a = sat((e - 0.3) / 0.3);
  M16.ring.forEach((m, i) => {
    const s = (_m16r * 1.5 + i / 3) % 1,
      on = a > 0.08 + i * 0.28;
    if (!on) {
      m.visible = false;
      return;
    }
    A2B.set(m, M16F, -2.5, M16UP + 0.515, -18.06);
    const r = 0.012 + 0.128 * s;
    m.scale.set(r, 0.0022 + 0.006 * a * (1 - s), r);
  });
};
/* both palms on a wall in front of her, or raised for a dance */
if (typeof CINE !== 'undefined' && CINE.pose && !CINE.pose.wall)
  CINE.pose.wall = {
    d: 9,
    in: 0.8,
    out: 0.6,
    post: (c, k) => {
      const q = (s, y) => [c.x + Math.sin(c.yaw) * 0.4 + Math.cos(c.yaw) * s, c.y + y, c.z + Math.cos(c.yaw) * 0.4 - Math.sin(c.yaw) * s],
        n = [Math.sin(c.yaw), 0, Math.cos(c.yaw)];
      if (typeof ARM !== 'undefined' && ARM.put) {
        ARM.put(c, true, { P: q(0.19, 1.3), at: 'palm', f: [0, 1, 0], n, k });
        ARM.put(c, false, { P: q(-0.19, 1.3), at: 'palm', f: [0, 1, 0], n, k });
      } else if (typeof handAt === 'function') {
        handAt(c, true, q(0.19, 1.3), [0, 1, 0], n, k);
        handAt(c, false, q(-0.19, 1.3), [0, 1, 0], n, k);
      }
    },
  };
SCN.M16_agnes = {
  /* what she dances, they dance */
  place(S, c) {
    S.go(...m16At(-3.2, -14.6));
    S.sky({ h: 23.4, rain: 0, cover: 0.15 });
    m16Set(c, 2);
    m16Cast(c, 2);
    c.angry = 0;
    m16Win(c, 0);
    RAAT.now();
    m16Ears_(c, 1);
    m16All(c, 'dance');
    m16Red(c);
    if (!DECKS.D.length) DECKS.D = [DECKS.deck('band', 104, 1637, { vt: 1 })];
    DECKS.vol = 0.45;
    DECKS.deep = 1;
    DECKS.leak = 0.1;
    DECKS.shoes = 0.5;
    m16Face();
    m16Plate();
    const a = c.by('agnes', -3.35, -18.12, PI, M16UP),
      p = c.by('philomena', -4.05, -17.45, 2.6, M16UP);
    c.by('hertz', -3.4, -16.75, 2.7, M16UP);
    a.g('wall', { d: 1e4 });
    a.look = null;
    for (const id of ['agnes', 'philomena', 'hertz', 'flory', 'olga']) S.use(id, c.A[id]);
    if (c.A.baliram) S.use('baliram', c.A.baliram);
    c.A.olga.put(...m16At(-3.0, -14.4), m16Yaw(PI));
    p.look = a;
    const r = S.hero(...m16At(-1.35, -17.55), m16Yaw(-PI / 2), CURB + M16UP);
    r.look = a;
    S.side = 1;
    S.yaw = m16Yaw(PI);
  },
  *run(S, c) {
    const r = S.A.raghu,
      a = S.A.agnes,
      p = S.A.philomena,
      o = S.A.olga,
      b = S.A.baliram,
      G = m16P;
    S.tick = dt => m16Rings(0.52, dt);
    S.cut(
      S.wide(G(-2.2, 1.95, -17.35), G(-2.5, 1.56, -18.06), {
        p2: G(-2.25, 1.9, -17.45),
        d: 5,
        fov: 30,
        raw: 1,
        see: [],
        name: 'water that hears',
      }),
    );
    yield 2.6;
    if (a.eyesShut) a.eyesShut(9);
    S.cut(
      S.wide(G(-1.9, 2.62, -17.55), G(-3.35, 2.52, -18.2), {
        p2: G(-2.0, 2.6, -17.6),
        d: 8,
        fov: 32,
        raw: 1,
        see: [],
        name: 'both hands on the wall',
      }),
    );
    S.sfx('ring', ['nothing to be heard. Nothing at all', 'कुछ सुनाई नहीं देता। कुछ भी नहीं', 'काहीच ऐकू येत नाही. अजिबात काही']);
    yield 3.6;
    a.drop('wall');
    yield 0.5;
    a.turn(m16Yaw(0.35));
    a.look = G(0, 1, -9);
    yield 0.8;
    a.st = 'dance';
    S.cut(
      S.wide(G(-4.9, 2.2, -14.0), G(-2.9, 1.95, -17.9), {
        p2: G(-4.4, 2.25, -13.6),
        d: 7,
        fov: 44,
        raw: 1,
        see: [],
        name: 'she lets go of the wall',
      }),
    );
    yield 2.8;
    m16All(c, 'cheer');
    S.cut(
      S.wide(G(-3.9, 3.6, -18.2), G(0.4, 0.9, -9.2), {
        p2: G(-3.4, 3.8, -18.25),
        d: 8,
        fov: 56,
        raw: 1,
        see: [],
        name: 'what she dances, they dance',
      }),
    );
    yield 1.6;
    for (let i = 0; i < 4; i++) {
      m16All(c, i % 2 ? 'cheer' : 'dance');
      yield 0.8;
    }
    m16All(c, 'dance');
    yield* S.say('philomena', ['So that is it.', 'तो ये है वो।', 'तर हे आहे ते.'], {
      shot: S.wide(G(-2.55, 2.5, -16.2), G(-4.05, 2.42, -17.5), { fov: 30, raw: 1, see: [], name: 'so that is it' }),
      gap: 0.3,
    });
    yield* S.say('raghu', ['What?', 'क्या?', 'काय?'], { vo: 1, stay: 1, gap: 0.3 });
    yield* S.say(
      'philomena',
      [
        'What she has been telling me every Friday for two years.',
        'जो ये दो साल से हर शुक्रवार मुझे बता रही थी।',
        'जे ती दोन वर्षांपासून दर शुक्रवारी मला सांगत होती.',
      ],
      { stay: 1, gap: 0.9 },
    );
    if (b) {
      yield* S.dip(() => {
        b.hold('R', 'tuba', 'chest');
        b.put(...m16At(-1.95, -17.05), m16Yaw(PI - 0.15), CURB + M16UP);
        b.look = a;
        a.put(...m16At(-2.75, -17.2), m16Yaw(0.9), CURB + M16UP);
        a.st = 'idle';
        a.look = b;
        r.put(...m16At(-0.9, -16.6), m16Yaw(-1.9), CURB + M16UP);
        r.look = b;
        S.cut(
          S.wide(G(-4.0, 2.35, -15.3), G(-2.2, 2.25, -17.5), {
            p2: G(-3.8, 2.35, -15.5),
            d: 8,
            fov: 38,
            raw: 1,
            see: [],
            name: 'born in 1931',
          }),
        );
      });
      yield* S.say(
        'baliram',
        ['May she, too? Quite low. She has practised.', 'ये भी? एकदम धीमे। इसने रियाज़ किया है।', 'हीसुद्धा? अगदी हळू. हिने रियाझ केलाय.'],
        { stay: 1, gap: 0.4 },
      );
      m16Tuba();
      S.sfx('ring', ['a tuba, as soft as a cat on a roof', 'एक ट्यूबा, इतना धीमा जैसे छत पर बिल्ली', 'एक ट्युबा, छपरावरच्या मांजरीइतका हळू']);
      a.g('heart', { d: 3 });
      yield 3.4;
      yield* S.say('baliram', ['See? She can.', 'देखा? आता है इसको।', 'बघितलंत? येतं हिला.'], { stay: 1, gap: 0.8 });
    }
    yield* S.say('olga', ['Per cent, Flory?', 'कितने परसेंट, फ्लोरी?', 'किती टक्के, फ्लोरी?'], { shot: S.close(o, r, { d: 1.8 }), gap: 0.3 });
    yield* S.say('flory', ['Hundred.', 'सौ।', 'शंभर.'], { vo: 1, stay: 1, gap: 1.0 });
  },
  end(S, c) {
    DECKS.deep = 0;
    DECKS.stop();
    m16Set(c, 3);
    m16Cast(c, 3);
    m16Win(c, 0);
    RAAT.now();
    for (const m of [M16.plate, ...M16.ring, M16.grey, M16.crate, ...M16.disc, ...M16.cue]) m.visible = false;
    const [x, z] = m16At(1.4, -7.4);
    placePlayer(x, z, m16Yaw(PI - 2.0));
    if (S) S.yaw = m16Yaw(1.1);
  },
  again: () => M16.show(),
};
/* the softest note a tuba has */
const m16Tuba = () => {
  const C = SND.ok && SND.C;
  if (!C || typeof RMUSIC === 'undefined' || !BANK.late) return;
  const g = C.createGain();
  g.gain.value = 0.55;
  g.connect(SND.bus.music.in);
  const t = C.currentTime + 0.1;
  RMUSIC.hold(g, 'brass', -26, t, 1.5, 0.34, { a: 0.25, r: 0.5 });
  RMUSIC.hold(g, 'brass', -31, t + 1.7, 1.9, 0.34, { a: 0.25, r: 0.9 });
};

/* ============================================================ the nail ============================================================ */
function* m16Bills(c) {
  const h = m16At(4.95, -3.75),
    mk = marker(h[0], h[1], { icon: 'M', label: 'Olga', r: 1.2 }),
    o = c.A.olga;
  let go = 0;
  UI.obj('Say good night to Olga');
  o.look = 'me';
  MIS.acts = [
    () =>
      !PL.on && hyp(PL.x - h[0], PL.z - h[1]) < 1.9
        ? {
            txt: 'Say good night',
            fn: () => {
              go = 1;
            },
          }
        : null,
  ];
  yield () => go;
  unmark(mk);
  MIS.acts = null;
  UI.obj('');
  {
    const q = m16At(4.75, -4.35);
    A1B.stay('idle', q[0], CURB, q[1], m16Yaw(PI / 2 - 0.3));
  }
  o.put(...m16At(5.2, -3.1), m16Yaw(PI + 0.5));
  o.look = 'me';
  yield* m16Say([
    'olga',
    [
      'Paid bills go into the stove. Unpaid ones on the nail. Have a look whether our friends from Surya have left us something again.',
      'चुके हुए बिल चूल्हे में। बाक़ी वाले कील पर। देखना ज़रा, सूर्या वाले दोस्त फिर कुछ छोड़ गए क्या।',
      'भरलेली बिलं चुलीत. राहिलेली खिळ्यावर. बघ जरा, सूर्याचे मित्र परत काही सोडून गेलेत का.',
    ],
  ]);
  let i = 0,
    turn = 1,
    res = 0;
  const S = M16.slip,
    at = k => {
      const [x, y, z] = m16P(5.45, 1.36 + (1 - k) * 0.1, -3.95 + (1 - k) * 0.16);
      S.m.position.set(x, y, z);
      S.m.rotation.set(-0.18 - (1 - k) * 0.7, m16Yaw(-PI / 2), 0, 'YXZ');
      S.m.visible = true;
    };
  S.draw((g, w, q) => m16Slip(g, w, q, 0));
  at(1);
  SFX('paper');
  MIS.view = () => [m16P(4.93, 1.52, -3.96), m16P(5.45, 1.355, -3.95), 40];
  CAM.snap = true;
  MIS.acts = [
    () =>
      turn < 1 || res
        ? null
        : i < M16BILL.length - 1
          ? {
              txt: 'The next bill',
              fn: () => {
                i++;
                turn = 0;
              },
            }
          : {
              txt: 'Take it off the nail',
              fn: () => {
                res = 1;
              },
            },
  ];
  let said = 0;
  yield dt => {
    UI.obj(i < M16BILL.length - 1 ? 'Leaf through the unpaid bills  {act}' : 'Saturday the 9th');
    if (turn < 1) {
      const b = turn;
      turn = Math.min(1, turn + dt * 3.4);
      if (b < 0.5 && turn >= 0.5) {
        S.draw((g, w, q) => m16Slip(g, w, q, i));
        SFX('paper');
      }
      at(Math.abs(turn - 0.5) * 2);
    }
    if (i === M16BILL.length - 1 && !said && turn >= 1) {
      said = 1;
      SUBS.show('raghu', ['The 9th. ... Twenty-two thirty-seven.', 'नौ तारीख़। ... बाईस सैंतीस।', 'नऊ तारीख. ... बावीस सदतीस.']);
    }
    return res;
  };
  MIS.acts = null;
  UI.obj('');
  if (UI.talking) yield () => !UI.talking;
  S.m.visible = false;
  A1B.up();
  CANON.know('bill', 'nail');
}
SCN.M16_close = {
  /* ice that was still whole */
  place(S, c) {
    S.go(...m16At(3.6, -4.6));
    S.sky({ h: 2.2, rain: 0, cover: 0.1 });
    m16Set(c, 3);
    m16Cast(c, 3);
    m16Win(c, 0);
    RAAT.now();
    const o = c.A.olga;
    S.use('olga', o);
    o.put(...m16At(4.75, -3.2), m16Yaw(PI - 0.3));
    const r = S.hero(...m16At(4.2, -4.45), m16Yaw(0.35));
    r.hold('R', 'paper');
    r.look = o;
    o.look = r;
    S.side = 1;
    S.yaw = m16Yaw(PI / 2);
  },
  *run(S, c) {
    const r = S.A.raghu,
      o = S.A.olga,
      G = m16P;
    S.cut(S.wide(G(1.6, 1.6, -7.6), G(4.6, 1.35, -3.6), { p2: G(1.9, 1.58, -7.2), d: 9, fov: 44, raw: 1, see: [], name: 'after closing' }));
    yield* S.say(
      'olga',
      [
        'Table six. I told you: they always pay. Except once.',
        'मेज़ छह। बोला था न: ये हमेशा पैसे देते हैं। एक बार छोड़कर।',
        'टेबल सहा. म्हटलं होतं ना: हे नेहमी पैसे देतात. एकदा सोडून.',
      ],
      { stay: 1, gap: 0.4 },
    );
    yield* S.say('raghu', ['You wrote down the minute.', 'आपने मिनट तक लिखा है।', 'तुम्ही मिनिटापर्यंत लिहिलंय.'], {
      to: 'olga',
      k: 'over',
      gap: 0.2,
    });
    yield* S.say(
      'olga',
      [
        'Always. When, and why. Otherwise nobody believes a woman with an ice factory.',
        'हमेशा। कब, और क्यों। वरना बर्फ़ के कारख़ाने वाली औरत पे कौन यक़ीन करता है।',
        'नेहमी. कधी, आणि का. नाहीतर बर्फाच्या कारखान्यावालीवर कोण विश्वास ठेवतो.',
      ],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
    yield* S.say(
      'olga',
      [
        'A telephone rang. One of them picked up. He said nothing, he only listened. Then he looked round, and all six stood up as if it had been one chair.',
        'एक फ़ोन बजा। एक ने उठाया। कुछ बोला नहीं, बस सुना। फिर सबकी तरफ़ देखा, और छहों ऐसे उठे जैसे एक ही कुर्सी हो।',
        'एक फोन वाजला. एकाने उचलला. काही बोलला नाही, फक्त ऐकलं. मग सगळ्यांकडे बघितलं, आणि सहाही जण असे उठले, जणू एकच खुर्ची होती.',
      ],
      { to: 'raghu', k: 'close', gap: 0.8 },
    );
    yield* S.say('raghu', ['That was the night my father died.', 'उसी रात मेरे बाबा गए।', 'त्याच रात्री माझे बाबा गेले.'], {
      to: 'olga',
      shot: S.close(r, o, { d: 1.35, ang: 0.1 }),
      gap: 1.2,
    });
    yield* S.say('olga', ['... I did not know that.', '... मुझे नहीं पता था।', '... मला माहीत नव्हतं.'], {
      to: 'raghu',
      shot: S.close(o, r, { d: 1.35, ang: 0.1 }),
      gap: 0.7,
    });
    /* the one who wanted to pay for something */ const k = c.by('omkar', 0.3, 1.2, PI);
    S.use('omkar', k);
    k.hold('R', 'envelope');
    k.walk([m16At(0.3, -2.2), m16At(2.9, -4.1)], { sp: 1.05, yaw: m16Yaw(PI / 2 - 0.1) });
    S.cut(S.wide(G(5.6, 1.62, -6.2), G(0.9, 1.35, -2.4), { fov: 42, raw: 1, see: [], name: 'somebody at the gate' }));
    yield* S.until(S.there(k), 8);
    k.look = o;
    o.look = k;
    r.look = k;
    yield* S.say(
      'omkar',
      ['Table six. The 9th. What is still open?', 'मेज़ छह। नौ तारीख़। कितना बाक़ी है?', 'टेबल सहा. नऊ तारीख. किती बाकी आहे?'],
      { to: 'olga', shot: S.close(k, o, { d: 1.7 }), gap: 0.3 },
    );
    yield* S.say(
      'olga',
      [
        'Four thousand eight hundred and sixty. You were not even sitting there.',
        'चार हज़ार आठ सौ साठ। तुम तो वहाँ बैठे भी नहीं थे।',
        'चार हजार आठशे साठ. तू तर तिथे बसलाही नव्हतास.',
      ],
      { to: 'omkar', shot: S.close(o, k, { d: 1.6 }), gap: 0.4 },
    );
    yield* S.say('omkar', ['No. I was on duty.', 'नहीं। मैं ड्यूटी पर था।', 'नाही. मी ड्यूटीवर होतो.'], {
      to: 'olga',
      shot: S.close(k, o, { d: 1.45 }),
      gap: 0.7,
    });
    k.g('give', { d: 1.3 });
    yield 0.7;
    k.hold('R', null);
    o.hold('R', 'envelope');
    SFX('paper');
    yield* S.say('olga', ['And you pay for them?', 'और पैसे तुम दे रहे हो?', 'आणि पैसे तू देतोयस?'], { to: 'omkar', k: 'over', gap: 0.3 });
    yield* S.say('omkar', ['Somebody has to.', 'किसी को तो देने हैं।', 'कोणीतरी द्यायला हवेत.'], { to: 'olga', k: 'close', gap: 0.9 });
    k.look = r;
    yield* S.say(
      'omkar',
      [
        'You are Kavya’s brother. She was a year below me. She was always right. Tell her that.',
        'आप काव्या के भाई हैं। मुझसे एक साल पीछे थी। हमेशा सही होती थी। उसे बता दीजिए।',
        'तुम्ही काव्याचे भाऊ. ती माझ्या एक वर्ष मागे होती. नेहमी बरोबर असायची. तिला सांगा.',
      ],
      { to: 'raghu', shot: S.close(k, r, { d: 1.6 }), gap: 0.3 },
    );
    yield* S.say('raghu', ['And you?', 'और तुम?', 'आणि तू?'], { to: 'omkar', k: 'close', gap: 0.5 });
    yield* S.say('omkar', ['I was always punctual.', 'मैं हमेशा वक़्त पर होता था।', 'मी नेहमी वेळेवर असायचो.'], {
      to: 'raghu',
      shot: S.close(k, r, { d: 1.35, ang: 0.1 }),
      gap: 0.9,
    });
    k.look = null;
    k.walk([m16At(0.9, -3.2), m16At(0, 1.4), m16At(-6, 3.4)], { sp: 1.3 });
    S.cut(S.wide(G(5.9, 1.6, -5.3), G(3.2, 1.35, -3.2), { fov: 44, raw: 1, see: [], name: 'he goes quickly' }));
    yield 1.5;
    o.look = r;
    r.look = o;
    yield* S.say('olga', ['Paid. Then it goes into the stove.', 'चुक गया। तो अब चूल्हे में।', 'भरलं. मग आता चुलीत.'], {
      to: 'raghu',
      shot: S.close(o, r, { d: 1.6 }),
      gap: 0.3,
    });
    yield* S.say('raghu', ['Give it to me.', 'मुझे दे दीजिए।', 'मला द्या.'], { to: 'olga', k: 'close', gap: 0.3 });
    yield* S.say('olga', ['What do you want with a paid bill?', 'चुके हुए बिल का क्या करोगे?', 'भरलेल्या बिलाचं काय करणार?'], {
      to: 'raghu',
      k: 'close',
      gap: 0.3,
    });
    yield* S.say('raghu', ['I would like to know who rang.', 'जानना है, फ़ोन किसने किया था।', 'फोन कोणी केला होता, ते बघायचंय.'], {
      to: 'olga',
      shot: S.close(r, o, { d: 1.35, ang: 0.1 }),
      gap: 0.9,
    });
    S.cut(
      S.wide(G(-6.15, 1.2, -12.1), G(-6.98, 0.82, -12.8), {
        p2: G(-6.25, 1.14, -12.2),
        d: 9,
        fov: 28,
        raw: 1,
        see: [],
        name: 'what he left on the table',
      }),
    );
    yield* S.say(
      'olga',
      [
        'He took it out of his ears at half past eleven. He said, one could hear the shoes.',
        'साढ़े ग्यारह बजे उसने कानों से रुई निकाल ली। बोला, जूते सुनाई दे रहे हैं।',
        'साडेअकराला त्याने कानातला कापूस काढला. म्हणाला, चपला ऐकू येतायत.',
      ],
      { vo: 1, stay: 1, gap: 0.5 },
    );
    yield* S.say(
      'olga',
      MIS.x.way === 'sultan'
        ? ['And that the next milk is yours.', 'और ये कि अगला दूध तुम्हारी तरफ़ से।', 'आणि हे, की पुढचं दूध तुझ्याकडून.']
        : [
            'And: “He drove himself.” He sounded almost pleased.',
            'और ये: “ख़ुद चलाकर गया।” ऐसे बोला, जैसे अच्छा लगा हो।',
            'आणि हे: “स्वतः चालवत गेला.” असं म्हणाला, जणू आवडलंच.',
          ],
      { vo: 1, stay: 1, gap: 1.2 },
    );
  },
  end(S, c) {
    CANON.know('bill', 'olga');
    CANON.know('bill', 'omkar');
    m16Clean();
    if (typeof RAAT !== 'undefined') RAAT.own();
    const [x, z] = m16At(1.2, 2.2);
    placePlayer(x, z, m16Yaw(0.4));
    if (S) S.yaw = m16Yaw(0.4);
  },
  again: () => M16.show(),
};
M16.show = () => {
  const c = { show: 1, A: {} };
  if (M16.c) m16Clean();
  M16.c = c;
  return c;
};
{
  const f = CINE.reelStep;
  CINE.reelStep = function () {
    const R = this.reel;
    f.call(this);
    if (R && !this.reel && M16.c && M16.c.show) m16Clean();
  };
}

/* ============================================================ the mission ============================================================ */
campaign({
  id: 'M16',
  title: 'Club Rules',
  dev: 'क्लबचे नियम',
  act: 'Act II',
  brief: 'A card with a wine-red seal. Raat Rani, Friday, a table is kept free.',
  at: () => m16At(0.6, 2.6),
  medal: ['At the rope: everybody in who belongs there', () => !MIS.x.wrong],
  medal2: ['After the silence not one window lights up again', () => !!MIS.x.still],
  films: ['M16_open', 'M16_plates', 'M16_sultan', 'M16_ears', 'M16_band', 'M16_silence', 'M16_wall', 'M16_agnes', 'M16_close'],
  faces: ['olga', 'flory', 'sultan', 'philomena', 'agnes', 'omkar', 'lucky', 'chintu', 'baliram'],
  told: [
    'Raat Rani, table six, Saturday the 9th. At 22:37 a telephone rings, somebody listens, and six people from Surya leave their glasses with the ice still whole. A young engineer has paid for them. He was not there, he says. He was on duty.',
    'रात रानी, मेज़ छह, शनिवार, 9 तारीख़। 22:37 पर एक फ़ोन बजता है, कोई सुनता है, और सूर्या के छह लोग गिलास छोड़कर चले जाते हैं, बर्फ़ अभी साबुत। एक नौजवान इंजीनियर ने पैसे चुका दिए। वो वहाँ था नहीं, कहता है। ड्यूटी पर था।',
    'रात राणी, टेबल सहा, शनिवार, 9 तारीख. 22:37 ला एक फोन वाजतो, कोणीतरी ऐकतं, आणि सूर्याचे सहा जण ग्लास सोडून निघून जातात, बर्फ अजून अख्खा. एका तरुण इंजिनीअरने त्यांचे पैसे भरले. तो तिथे नव्हता, म्हणतो. ड्यूटीवर होता.',
  ],
  *run() {
    const k = MIS.take();
    m16Clean();
    A1B.begin(k);
    const c = (M16.c = { A: {}, miss: 0 }),
      bad = w => ({ fail: w });
    MIS.quiet();
    campDay(19);
    ACTI.sky(0, [21.6, 22.3, 22.6, 22.8, 22.95, 23.2, 2.1][k] ?? 21.6);
    if (k < 1) {
      yield* film('M16_open', c);
      yield* m16Rope(c);
      yield* film('M16_plates', c);
      yield* film('M16_sultan', c);
      yield* m16Favour(c);
      MIS.x.win = 6;
      MIS.cp(1);
    } else if (k < 2) {
      SCN.M16_sultan.end(null, c);
    }
    if (k < 2) {
      if (MIS.x.way === 'sultan') {
        if (!cineOff()) {
          fadeTo(() => {
            setHour(22.5);
          }, 'Eight minutes later');
          yield () => !GAME.fade;
        }
        MIS.x.win = 8;
      } else {
        const e = yield* m16Fetch(c);
        if (e) return bad(e);
        if (PL.on) exitVehicle(true);
      }
      yield* film('M16_ears', c);
      MIS.x.turn = 0;
      MIS.cp(2);
    } else if (k < 3) SCN.M16_ears.end(null, c);
    if (k < 3) {
      const e = yield* m16Mix(c, 0);
      if (e) return bad(e);
      yield* film('M16_band', c);
      MIS.cp(3);
    } else if (k < 4) SCN.M16_band.end(null, c);
    if (k < 4) {
      const e = yield* m16Fade(c);
      if (e) return bad(e);
      yield* film('M16_silence', c);
      MIS.cp(4);
    } else if (k < 5) {
      SCN.M16_silence.end(null, c);
      MIS.x.boom = 0;
    }
    if (k < 5) {
      const e = yield* m16Lucky(c);
      if (e) return bad(e);
      yield* film('M16_wall', c);
      MIS.cp(5);
    } else if (k < 6) SCN.M16_wall.end(null, c);
    if (k < 6) {
      const e = yield* m16Wall(c);
      if (e) return bad(e);
      yield* film('M16_agnes', c);
      MIS.cp(6);
    } else SCN.M16_agnes.end(null, c);
    setHour(2.1);
    yield* m16Bills(c);
    yield* film('M16_close', c);
    if (MIS.x.way === 'sultan') CANON.add('sultan', 6, 'You owe him a glass of milk');
    else CANON.add('sultan', 2, 'You drove yourself');
    CANON.add('tai', 3, 'Philomena told everybody');
    CANON.add('chintu', 4, 'two hundred ears');
    return MIS.pay(2000);
  },
});
storyWords(`Hold the rope until ten|दस बजे तक रस्सी सँभालें|दहापर्यंत दोरी सांभाळा
One glass of milk, or a drive through the night|एक गिलास दूध, या रात में एक चक्कर|एक ग्लास दूध, किंवा रात्रीची एक फेरी
Fetch the headphones. Rani stands in the lane|हेडफ़ोन लाएँ। रानी गली में खड़ी है|हेडफोन आणा. राणी गल्लीत उभी आहे
The film company’s store|फ़िल्म कंपनी का स्टोर|फिल्म कंपनीचं स्टोअर
Two hundred headphones, at the film company’s store|फ़िल्म कंपनी के स्टोर से दो सौ हेडफ़ोन|फिल्म कंपनीच्या स्टोअरमधून दोनशे हेडफोन
Back to Rani  {enter}|रानी में वापस  {enter}|राणीत परत  {enter}
Bring the ears to Raat Rani|कान रात रानी तक पहुँचाएँ|कान रात राणीपर्यंत पोचवा
Raat Rani|रात रानी|रात राणी
Bring the two beats together  {look}|दोनों तालें मिलाएँ  {look}|दोन्ही ताल जुळवा  {look}
Bring the two beats together. Up and down is the speed  {look}|दोनों तालें मिलाएँ। ऊपर-नीचे से स्पीड बदलती है  {look}|दोन्ही ताल जुळवा. वर-खाली केल्याने स्पीड बदलते  {look}
Throw the next one in|अगला वाला चला दें|पुढची चालू करा
Draw the slider down as fast as the headphones go round  {look}|जितनी तेज़ी से हेडफ़ोन बँटें, उतनी तेज़ी से स्लाइडर नीचे करें  {look}|हेडफोन जितक्या वेगाने वाटले जातील, तितक्या वेगाने स्लायडर खाली करा  {look}
Lucky wants his loudspeakers back. Get the red ones over his ears before he is at the switch|लकी को लाउडस्पीकर वापस चाहिए। स्विच तक पहुँचने से पहले उसके कानों पर लाल वाले लगा दें|लकीला लाऊडस्पीकर परत हवेत. तो स्विचपाशी पोचायच्या आत त्याच्या कानांवर लालवाले चढवा
Put the red ones on his ears|लाल वाले उसके कानों पर लगाएँ|लालवाले त्याच्या कानांवर चढवा
The old bass box|पुराना बेस बॉक्स|जुना बेस बॉक्स
Fetch the old bass box from beside table one|मेज़ एक के पास से पुराना बेस बॉक्स लाएँ|टेबल एकच्या बाजूचा जुना बेस बॉक्स आणा
Take the old bass box|पुराना बेस बॉक्स उठाएँ|जुना बेस बॉक्स उचला
Carry it up the steps, to the arch. Behind it stands her bed|सीढ़ियों से ऊपर, मेहराब तक ले जाएँ। उसके पीछे उनका पलंग है|पायऱ्यांवरून वर, कमानीपर्यंत न्या. तिच्यामागे त्यांचा पलंग आहे
Pick the bass box up again|बेस बॉक्स फिर से उठाएँ|बेस बॉक्स परत उचला
The walled-up arch|बंद मेहराब|बुजवलेली कमान
Lay it on its face|इसे मुँह के बल रखें|तो पालथा ठेवा
Turn it up until the water trembles, and not one window wakes  {look}|आवाज़ इतनी बढ़ाएँ कि पानी काँपे, पर एक भी खिड़की न जागे  {look}|पाणी थरथरेपर्यंत आवाज वाढवा, पण एकही खिडकी जागी होऊ देऊ नका  {look}
Say good night to Olga|ओल्गा को शुभ रात्रि कहें|ओल्गाला शुभ रात्री म्हणा
Say good night|शुभ रात्रि कहें|शुभ रात्री म्हणा
Leaf through the unpaid bills  {act}|बाक़ी बिल पलटें  {act}|राहिलेली बिलं चाळा  {act}
Saturday the 9th|शनिवार, 9 तारीख़|शनिवार, 9 तारीख
The next bill|अगला बिल|पुढचं बिल
Take it off the nail|इसे कील से उतारें|ते खिळ्यावरून काढा
Eight minutes later|आठ मिनट बाद|आठ मिनिटांनंतर
Fourteen windows. Somebody has gone down to the telephone|चौदह खिड़कियाँ। कोई नीचे टेलीफ़ोन तक चला गया|चौदा खिडक्या. कोणीतरी खाली टेलिफोनपाशी गेलं
Rani has had enough for tonight|रानी का आज के लिए बस हो गया|राणीचं आजच्यासाठी बास झालं
Two hundred headphones lie on the road|दो सौ हेडफ़ोन सड़क पर पड़े हैं|दोनशे हेडफोन रस्त्यावर पडलेत
The headphones never came|हेडफ़ोन आए ही नहीं|हेडफोन आलेच नाहीत
Three times no music. The floor has gone home|तीन बार संगीत बंद। फ़्लोर घर चला गया|तीनदा संगीत बंद. फ्लोअर घरी गेला
A card with a wine-red seal. Raat Rani, Friday, a table is kept free.|गहरी लाल मुहर वाला एक कार्ड। रात रानी, शुक्रवार, एक मेज़ ख़ाली रखी है।|गडद लाल मोहरेचं एक कार्ड. रात राणी, शुक्रवार, एक टेबल राखून ठेवलंय.
At the rope: everybody in who belongs there|रस्सी पर: जो अंदर के लायक़ है, वो अंदर|दोरीपाशी: ज्याची जागा आत आहे, तो आत
After the silence not one window lights up again|ख़ामोशी के बाद एक भी खिड़की फिर न जले|शांततेनंतर एकही खिडकी परत उजळू नये
You owe him a glass of milk|तुम पर उसका एक गिलास दूध उधार है|तू त्याला एक ग्लास दूध देणं लागतोस
You drove yourself|तुम ख़ुद चलाकर गए|तू स्वतः चालवत गेलास
two hundred ears|दो सौ कान|दोनशे कान`);
