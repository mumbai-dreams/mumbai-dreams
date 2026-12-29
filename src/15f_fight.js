/* ============================================================
   15f  FIGHTING WITH HANDS: blows that flow into each other, heavy ones, kicks, things in the hand, a guard that can turn a blow aside,
        stepping out of the way, grabbing and throwing. Nobody is struck on the ground and nobody dies: beaten men go to their knees or lie
        and hold their ribs, then get up and limp off.
        BLOWS[name] = the numbers of a blow; its picture is the pose 'f_' + name. PL.act.F and p.F point at them.
        A beaten man stays st 'down' for everybody who counts; p.vst says what he looks like meanwhile (yield, limp).
        An opponent who is only knocked over is st 'floor': drawn like 'down', but missions don't count him as beaten
   ============================================================ */
const BLOWS = {},
  HITK = { down: false, t: 0 },
  NUDGE = { x: 0, z: 0, f: 0, r: 0 };
Object.assign(PL, { counter: 0, string: 0 });
addEventListener(
  'mousedown',
  e => {
    if (e.button === 0) {
      HITK.down = true;
      HITK.t = 0;
    }
  },
  true,
);
addEventListener(
  'mouseup',
  e => {
    if (e.button === 0) HITK.down = false;
  },
  true,
);
addEventListener('blur', () => {
  HITK.down = false;
});
const hitHeld = () => HITK.down || (PAD.on && (PAD.b[1] > 0.5 || PAD.b[7] > 0.5));
/* your own blow runs on its clock and waits in the wind-up while the button is held; theirs hangs there first, long enough to be read */
function blowTime(c, F) {
  if (c === PL.person) return c.at;
  const pre = c.pre || 0.3,
    l = c.lead || 0.12;
  if (c.at < 0) return F.tw * smooth(-pre, -pre + 0.17, c.at);
  return c.at < l ? F.tw + (c.at / l) * (F.hit - F.tw) : F.hit + (c.at - l);
}
/* kf: which foot leaves the ground (1 left, 2 right), until 'back'; the other one stays planted */
function blowDef(name, n, keys, o = {}) {
  const F = (BLOWS[name] = Object.assign(
      {
        name,
        k: 'punchR',
        st: 'f_' + name,
        arc: 0.95,
        kb: 2,
        rng: 1.45,
        hy: 'head',
        side: 0,
        stun: 0.34,
        stam: 3,
        free: 0.2,
        mul: 1,
        back: n.dur * 0.8,
      },
      n,
    )),
    M = (F.M = mkMove(keys, { base: o.base }));
  POSES[F.st] = {
    feet: n.feet ?? 2,
    bl: 0.06,
    rel: 0.16,
    clip: o.clip || 'idle1',
    v(c, b, V) {
      const t = blowTime(c, F);
      moveAt(M, t, V);
      b.free = F.air ? 3 : F.kf && t > F.tw * 0.5 && t < F.back ? F.kf : 0;
    },
  };
}
/* ---------- the blows. Left foot forward; x left, y up, z towards him, metres ---------- */
blowDef('jab', { k: 'punchL', dur: 0.34, hit: 0.115, tw: 0.05, dmg: 9, chain: 0.2, side: 1, stun: 0.32, stam: 2, near: 0.92 }, [
  [0, {}],
  [0.05, { ry: -0.26, tw: -0.08, L: [0.13, 1.4, 0.32], pz: 0.01 }],
  [
    0.115,
    {
      ry: -0.56,
      tw: -0.3,
      bd: 0.19,
      pz: 0.07,
      dip: -0.09,
      L: [0.02, 1.5, 0.72],
      Lp: [0.5, -0.55, 0],
      R: [-0.1, 1.41, 0.23],
      hp: 0.05,
      l: [0.12, 0.102, 0.33],
    },
    'x',
  ],
  [0.16, { L: [0.03, 1.49, 0.68] }],
  [0.32, { $: 1 }],
]);
blowDef('cross', { dur: 0.42, hit: 0.15, tw: 0.065, dmg: 12, chain: 0.25, side: -1, stun: 0.36, near: 0.94 }, [
  [0, {}],
  [0.065, { ry: -0.46, tw: -0.36, R: [-0.17, 1.35, 0.16], dip: -0.09 }],
  [
    0.15,
    {
      ry: 0.16,
      tw: 0.42,
      sb: 0.05,
      bd: 0.23,
      pz: 0.11,
      dip: -0.105,
      R: [0, 1.49, 0.78],
      Rp: [-0.6, -0.5, 0],
      L: [0.15, 1.4, 0.21],
      ra: -0.1,
      rf: 0.75,
      r: [-0.14, 0.165, -0.18],
      l: [0.12, 0.102, 0.3],
    },
    'x',
  ],
  [0.21, { R: [0.01, 1.48, 0.73] }],
  [0.4, { $: 1 }],
]);
blowDef('hook', { k: 'punchL', dur: 0.46, hit: 0.175, tw: 0.08, dmg: 13, chain: 0.28, side: 1, stun: 0.42, rng: 1.4, near: 0.76 }, [
  [0, {}],
  [0.08, { ry: -0.02, tw: 0.26, L: [0.36, 1.36, 0.17], Lp: [1, -0.1, -0.35], dip: -0.1 }],
  [
    0.175,
    {
      ry: -0.62,
      tw: -0.6,
      L: [-0.09, 1.5, 0.58],
      Lp: [1, 0.3, 0.1],
      bd: 0.17,
      sb: -0.06,
      pz: 0.09,
      R: [-0.13, 1.42, 0.21],
      la: -0.5,
      lf: 0.45,
      l: [0.12, 0.12, 0.28],
    },
    'x',
  ],
  [0.24, { L: [-0.24, 1.47, 0.38], ry: -0.68 }],
  [0.44, { $: 1 }],
]);
blowDef('upper', { dur: 0.52, hit: 0.2, tw: 0.1, dmg: 16, chain: 0.32, side: -1, stun: 0.48, rng: 1.3, kb: 2.4, down: 0.25, near: 0.74 }, [
  [0, {}],
  [0.1, { dip: -0.18, ry: -0.42, tw: -0.3, bd: 0.34, sb: 0.08, R: [-0.21, 1.04, 0.2], Rp: [-0.6, -0.6, -0.6] }],
  [
    0.2,
    {
      dip: -0.02,
      ry: 0.16,
      tw: 0.4,
      bd: -0.05,
      hp: -0.08,
      pz: 0.12,
      R: [-0.02, 1.58, 0.55],
      Rp: [-0.4, -1, 0.1],
      rf: 0.7,
      ra: -0.1,
      L: [0.16, 1.36, 0.23],
    },
    'x',
  ],
  [0.27, { R: [0, 1.72, 0.48] }],
  [0.5, { $: 1 }],
]);
blowDef(
  'knee',
  { k: 'kick', kf: 2, back: 0.38, dur: 0.5, hit: 0.2, tw: 0.09, dmg: 15, chain: 0.32, side: -1, stun: 0.5, rng: 1.15, hy: 'body', kb: 2.8 },
  [
    [0, {}],
    [0.09, { dip: -0.05, L: [0.16, 1.46, 0.46], R: [-0.16, 1.46, 0.46], gl: 0.5, gr: 0.5, r: [-0.15, 0.16, -0.2] }],
    [
      0.2,
      {
        dip: -0.005,
        rx: -0.16,
        ry: 0.06,
        tw: 0.12,
        bd: 0.16,
        pz: 0.2,
        hp: 0.1,
        r: [-0.09, 0.56, 0.12],
        rp: [-0.15, 0.2, 1],
        rf: 0.9,
        L: [0.15, 1.22, 0.3],
        R: [-0.15, 1.22, 0.3],
        l: [0.07, 0.125, 0.12],
        lf: 0.25,
      },
      'x',
    ],
    [0.27, { r: [-0.09, 0.5, 0.1] }],
    [0.48, { $: 1 }],
  ],
);
blowDef(
  'front',
  {
    k: 'kick',
    kf: 2,
    back: 0.46,
    dur: 0.58,
    hit: 0.23,
    tw: 0.11,
    dmg: 15,
    chain: 0.38,
    side: -1,
    stun: 0.46,
    rng: 1.85,
    hy: 'body',
    kb: 4.4,
    down: 0.15,
  },
  [
    [0, {}],
    [
      0.11,
      {
        dip: -0.05,
        rx: -0.05,
        r: [-0.1, 0.5, 0.16],
        rp: [-0.2, 0.3, 1],
        rf: 0.6,
        L: [0.16, 1.38, 0.3],
        R: [-0.2, 1.3, 0.2],
        l: [0.09, 0.102, 0.16],
      },
    ],
    [
      0.23,
      {
        rx: -0.26,
        bd: 0.22,
        pz: 0.12,
        r: [-0.05, 1.0, 0.88],
        rf: -0.5,
        lf: 0.22,
        l: [0.09, 0.12, 0.16],
        L: [0.24, 1.26, 0.2],
        R: [-0.3, 1.18, 0.04],
      },
      'x',
    ],
    [0.31, { r: [-0.05, 0.94, 0.76] }],
    [0.42, { rx: -0.06, r: [-0.1, 0.42, 0.22], rf: 0 }],
    [0.56, { $: 1 }],
  ],
);
blowDef(
  'round',
  {
    k: 'kick',
    kf: 2,
    back: 0.58,
    dur: 0.68,
    hit: 0.27,
    tw: 0.13,
    dmg: 21,
    chain: 0.46,
    side: -1,
    stun: 0.55,
    rng: 1.75,
    kb: 4.6,
    down: 0.55,
    heavy: 1,
    stam: 6,
  },
  [
    [0, {}],
    [0.1, { ry: 0.06, tw: 0, l: [0.1, 0.102, 0.24], la: 0.55, dip: -0.08, r: [-0.22, 0.3, -0.08] }],
    [
      0.18,
      {
        ry: 0.5,
        rz: 0.14,
        r: [-0.42, 0.78, 0.1],
        rp: [-0.9, 0.4, 0.6],
        la: 1.0,
        lf: 0.25,
        rx: -0.08,
        L: [0.25, 1.34, 0.26],
        R: [-0.34, 1.2, 0.06],
      },
    ],
    [
      0.27,
      {
        ry: 0.92,
        rz: 0.4,
        tw: -0.26,
        bd: 0,
        px: 0.05,
        r: [0.08, 1.14, 0.84],
        rp: [-0.9, 0.5, 0.4],
        rf: 0.9,
        la: 1.35,
        lf: 0.35,
        L: [0.22, 1.36, 0.2],
        R: [-0.5, 1.06, -0.12],
      },
      'x',
    ],
    [0.36, { ry: 1.06, r: [0.28, 0.98, 0.68] }],
    [0.5, { ry: 0.26, rz: 0.08, r: [-0.24, 0.4, 0.08], la: 0.5 }],
    [0.66, { $: 1 }],
  ],
);
blowDef(
  'hay',
  {
    dur: 0.8,
    hit: 0.36,
    tw: 0.22,
    dmg: 28,
    chain: 0.56,
    side: -1,
    stun: 0.6,
    rng: 1.7,
    kb: 4.8,
    down: 0.75,
    heavy: 1,
    stam: 9,
    near: 1.06,
  },
  [
    [0, {}],
    [0.12, { ry: -0.74, tw: -0.46, dip: -0.12, bd: 0.08, R: [-0.42, 1.33, -0.14], Rp: [-1, -0.2, -0.6], L: [0.18, 1.4, 0.4], pz: -0.05 }],
    [0.24, { ry: -0.82, R: [-0.46, 1.4, -0.2] }],
    [
      0.36,
      {
        ry: 0.4,
        tw: 0.5,
        bd: 0.34,
        pz: 0.22,
        dip: -0.14,
        R: [0.07, 1.46, 0.92],
        Rp: [-1, 0.35, -0.2],
        rf: 0.9,
        ra: 0.2,
        r: [-0.1, 0.17, -0.08],
        L: [0.2, 1.24, 0.1],
        l: [0.12, 0.102, 0.36],
      },
      'x',
    ],
    [0.46, { ry: 0.58, R: [0.28, 1.22, 0.74], bd: 0.4 }],
    [0.76, { $: 1 }],
  ],
);
/* low, out of the crouch: takes his feet away */
blowDef(
  'sweep',
  {
    k: 'kick',
    kf: 2,
    back: 0.56,
    dur: 0.66,
    hit: 0.25,
    tw: 0.11,
    dmg: 8,
    chain: 0.5,
    side: -1,
    stun: 0.5,
    rng: 1.6,
    hy: 'legs',
    kb: 1.4,
    down: 1,
    stam: 6,
  },
  [
    [0, { dip: -0.3, bd: 0.45, L: [0.2, 0.98, 0.3], R: [-0.2, 0.96, 0.22] }],
    [
      0.11,
      { dip: -0.5, ry: -0.3, bd: 0.55, l: [0.1, 0.102, 0.1], r: [-0.34, 0.12, -0.16], L: [0.26, 0.62, 0.24], R: [-0.24, 0.84, 0.1], gl: 0 },
    ],
    [
      0.25,
      {
        ry: 0.7,
        dip: -0.54,
        bd: 0.46,
        r: [0.02, 0.15, 0.86],
        rp: [-0.6, 0.6, 0.6],
        rf: 0.5,
        la: 0.9,
        L: [0.34, 0.4, -0.1],
        R: [-0.36, 0.9, 0.16],
      },
      'x',
    ],
    [0.36, { ry: 1.0, r: [0.34, 0.14, 0.62] }],
    [0.62, { $: 1 }],
  ],
);
/* at full tilt the shoulder does it; the legs keep running */
blowDef(
  'charge',
  {
    k: 'kick',
    dur: 0.56,
    hit: 0.15,
    tw: 0.05,
    dmg: 18,
    chain: 9,
    side: -1,
    stun: 0.6,
    rng: 1.35,
    arc: 0.7,
    kb: 5.6,
    down: 0.9,
    heavy: 1,
    hy: 'body',
    stam: 10,
    feet: 1,
    free: 1,
  },
  [
    [0, {}],
    [0.09, { ry: 0.58, tw: 0.2, bd: 0.42, dip: -0.1, pz: 0.04, R: [-0.08, 1.18, 0.2], Rp: [-1, -0.3, -0.4], L: [0.16, 1.18, 0.24] }],
    [0.15, { ry: 0.84, bd: 0.52, pz: 0.14, dip: -0.14 }, 'x'],
    [0.32, { ry: 0.6, bd: 0.38 }],
    [0.54, { ry: 0, tw: 0, bd: 0.1, pz: 0, dip: -0.03, L: [0.24, 1.12, 0.24], R: [-0.24, 1.12, 0.24] }],
  ],
  { base: { wl: 0, wr: 0, ry: 0, tw: 0, hk: 0.6 }, clip: c => loco(c) },
);
/* out of a jump: knees up, one leg out */
blowDef(
  'fly',
  {
    k: 'kick',
    dur: 0.62,
    hit: 0.16,
    tw: 0.07,
    dmg: 20,
    chain: 9,
    side: -1,
    stun: 0.6,
    rng: 1.8,
    kb: 5.2,
    down: 0.85,
    heavy: 1,
    stam: 6,
    air: true,
    free: 1,
  },
  [
    [0, { dip: 0, l: [0.1, 0.34, -0.1], r: [-0.1, 0.4, 0.02] }],
    [0.07, { rx: -0.12, r: [-0.09, 0.62, 0.14], l: [0.1, 0.46, -0.12], rp: [-0.1, 0.3, 1] }],
    [
      0.16,
      {
        rx: -0.34,
        bd: 0.3,
        r: [-0.04, 0.98, 0.84],
        rf: -0.4,
        l: [0.12, 0.52, -0.04],
        lf: 0.8,
        lp: [0.2, 0, 1],
        L: [0.3, 1.3, 0.22],
        R: [-0.36, 1.16, -0.06],
      },
      'x',
    ],
    [0.34, { r: [-0.05, 0.9, 0.72] }],
    [0.6, { rx: 0, r: [-0.12, 0.3, 0.1], l: [0.12, 0.26, 0.02], rf: 0.3, lf: 0.3 }],
  ],
);
/* with a bat, a rod or a lathi: across, back again, down from above. The thing in the hand gives the force (19c) */
const BATB = { L: [0.16, 1.2, 0.3], R: [-0.24, 1.3, 0.16], Rp: [-1, -0.6, -0.2], gl: 0.6 };
blowDef(
  'bat1',
  {
    k: 'swing',
    dur: 0.52,
    hit: 0.21,
    tw: 0.11,
    dmg: 34,
    mul: 0.82,
    chain: 0.32,
    side: -1,
    stun: 0.5,
    rng: 2.05,
    arc: 1.3,
    kb: 4.6,
    down: 0.3,
    bat: 1,
    stam: 5,
  },
  [
    [0, {}],
    [0.11, { ry: -0.66, tw: -0.5, R: [-0.52, 1.46, -0.1], Rp: [-1, 0.1, -0.5], L: [0.2, 1.26, 0.3], dip: -0.1 }],
    [
      0.21,
      {
        ry: 0.16,
        tw: 0.38,
        bd: 0.2,
        pz: 0.1,
        R: [-0.04, 1.26, 0.7],
        Rp: [-1, 0.2, 0],
        L: [0.24, 1.16, 0.06],
        rf: 0.7,
        r: [-0.14, 0.16, -0.16],
      },
      'x',
    ],
    [0.28, { ry: 0.46, tw: 0.56, R: [0.38, 1.14, 0.46] }],
    [0.5, { $: 1 }],
  ],
  { base: BATB },
);
blowDef(
  'bat2',
  {
    k: 'swing',
    dur: 0.52,
    hit: 0.2,
    tw: 0.1,
    dmg: 34,
    mul: 0.82,
    chain: 0.34,
    side: 1,
    stun: 0.5,
    rng: 2.05,
    arc: 1.3,
    kb: 4.6,
    down: 0.3,
    bat: 1,
    stam: 5,
  },
  [
    [0, { ry: 0.3, tw: 0.45, R: [0.3, 1.2, 0.4] }],
    [0.1, { ry: 0.46, tw: 0.62, R: [0.42, 1.34, 0.2], Rp: [-0.4, -0.4, 1], L: [0.3, 1.1, 0.1], dip: -0.1 }],
    [0.2, { ry: -0.1, tw: -0.1, pz: 0.1, R: [-0.1, 1.34, 0.7], Rp: [-0.8, -0.6, 0.2], L: [0.26, 1.12, 0.04] }, 'x'],
    [0.28, { ry: -0.5, tw: -0.4, R: [-0.6, 1.34, 0.3] }],
    [0.5, { $: 1 }],
  ],
  { base: BATB },
);
blowDef(
  'bat3',
  {
    k: 'swing',
    dur: 0.74,
    hit: 0.32,
    tw: 0.18,
    dmg: 34,
    mul: 1.2,
    chain: 0.52,
    side: 0,
    stun: 0.7,
    rng: 2.0,
    arc: 0.9,
    kb: 4.2,
    down: 0.8,
    bat: 1,
    heavy: 1,
    stam: 9,
  },
  [
    [0, {}],
    [0.1, { R: [-0.24, 1.78, 0.02], Rp: [-1, 0.3, 0.2], L: [0.06, 1.7, 0.1], bd: -0.05, dip: -0.04, hp: 0.15 }],
    [0.2, { R: [-0.18, 1.94, -0.1], L: [0.02, 1.86, -0.02], bd: -0.16, pz: -0.04 }],
    [
      0.32,
      { R: [-0.06, 1.14, 0.66], Rp: [-1, -0.2, 0], L: [0.06, 1.1, 0.56], bd: 0.46, dip: -0.16, pz: 0.16, rf: 0.7, r: [-0.14, 0.16, -0.14] },
      'x',
    ],
    [0.42, { R: [-0.04, 0.92, 0.6], bd: 0.54 }],
    [0.72, { $: 1 }],
  ],
  { base: BATB },
);
const GRIPB = { ry: -0.05, tw: 0, bd: 0.14, L: [0.13, 1.38, 0.44], R: [-0.13, 1.38, 0.44], gl: 0.85, gr: 0.85 };
/* while he holds somebody by the collar */
blowDef(
  'kneeh',
  {
    k: 'kick',
    kf: 2,
    back: 0.32,
    dur: 0.4,
    hit: 0.15,
    tw: 0.06,
    dmg: 10,
    chain: 0.3,
    side: -1,
    stun: 0.5,
    rng: 1.3,
    hy: 'body',
    kb: 0,
    held: 1,
  },
  [
    [0, {}],
    [0.06, { r: [-0.15, 0.16, -0.26], bd: 0.1 }],
    [
      0.15,
      {
        rx: -0.12,
        bd: 0.22,
        pz: 0.08,
        r: [-0.08, 0.56, 0.12],
        rp: [-0.15, 0.2, 1],
        rf: 0.9,
        l: [0.09, 0.12, 0.06],
        lf: 0.2,
        L: [0.13, 1.3, 0.36],
        R: [-0.13, 1.3, 0.36],
      },
      'x',
    ],
    [0.38, { $: 1 }],
  ],
  { base: GRIPB },
);
blowDef(
  'hurl',
  { k: 'kick', dur: 0.5, hit: 0.16, tw: 0.06, dmg: 9, chain: 9, side: -1, stun: 0.5, rng: 1.3, hy: 'body', kb: 6, held: 1 },
  [
    [0, {}],
    [0.06, { ry: -0.45, tw: -0.35, bd: 0.05, L: [0.2, 1.34, 0.3], R: [-0.12, 1.34, 0.28] }],
    [
      0.18,
      {
        ry: 0.4,
        tw: 0.45,
        bd: 0.34,
        pz: 0.14,
        L: [0.1, 1.26, 0.74],
        R: [-0.16, 1.24, 0.7],
        gl: 0.2,
        gr: 0.2,
        rf: 0.8,
        r: [-0.13, 0.17, -0.1],
      },
      'x',
    ],
    [0.3, { L: [0.12, 1.16, 0.66], R: [-0.2, 1.14, 0.62] }],
    [0.48, { $: 1, L: [0.2, 1.1, 0.26], R: [-0.2, 1.1, 0.26] }],
  ],
  { base: GRIPB },
);
/* somebody on the ground is only pushed off with the foot */
blowDef(
  'push',
  { k: 'kick', kf: 2, back: 0.4, dur: 0.52, hit: 0.2, tw: 0.09, dmg: 0, chain: 9, side: -1, rng: 1.5, hy: 'legs', kb: 3, stam: 2 },
  [
    [0, {}],
    [0.09, { r: [-0.1, 0.36, 0.06], rp: [-0.2, 0.3, 1], dip: -0.05, L: [0.26, 1.16, 0.2], R: [-0.28, 1.14, 0.1] }],
    [0.2, { r: [-0.05, 0.24, 0.6], rx: -0.1, rf: -0.35, L: [0.32, 1.18, 0.16], R: [-0.34, 1.14, 0.02] }, 'x'],
    [0.32, { r: [-0.08, 0.22, 0.44] }],
    [0.5, { $: 1 }],
  ],
  { base: { ry: 0, tw: 0, bd: 0.1, gl: 0.4, gr: 0.4, L: [0.24, 1.1, 0.22], R: [-0.24, 1.1, 0.18] } },
);
/* ---------- guard, held, struck, beaten ---------- */
{
  const LOW = mkMove([[0, {}]]),
    HIGH = mkMove([
      [
        0,
        {
          dip: -0.1,
          bd: 0.22,
          hp: 0.14,
          tw: -0.06,
          ry: -0.22,
          L: [0.09, 1.47, 0.37],
          R: [-0.1, 1.46, 0.34],
          Lp: [0.22, -1, 0.3],
          Rp: [-0.22, -1, 0.3],
        },
      ],
    ]),
    t_ = new Float32Array(PVN),
    mix = (V, A, k) => {
      for (let i = 0; i < PVN; i++) V[i] = lerp(V[i], A[i], k);
    };
  POSES.guard = {
    feet: 2,
    bl: 0.11,
    rel: 0.2,
    clip: 'idle1',
    v(c, b, V) {
      const hi = c === PL.person ? PL.block : c.grd > 0;
      b.hi = damp(b.hi || 0, hi ? 1 : 0, 18, FDT);
      moveAt(LOW, 0, V);
      moveAt(HIGH, 0, t_);
      mix(V, t_, b.hi);
      const t = c.t + c.id,
        o = c === PL.person ? 1 + 2.2 * sat(1 - PL.st / 45) : 1;
      V[PN.dip] -= 0.014 * o * (1 + Math.sin(t * 5.2));
      if (o > 1) V[PN.bd] += 0.05 * (o - 1) * (1 + 0.5 * Math.sin(t * 5.2));
      V[PN.px] += 0.012 * Math.sin(t * 2.6);
      for (const h of ['L', 'R']) {
        V[PN[h] + 1] += 0.014 * Math.sin(t * 5.2 + (h === 'L' ? 0.6 : 1.7));
        V[PN[h]] += 0.01 * Math.sin(t * 3.1 + (h === 'L' ? 0 : 2));
      }
    },
  };
  /* b.ha: where it came from, 0 = in front, + = from his left; b.hb: a body blow; b.hk: how hard */
  const S0 = mkMove([
    [0, { dip: -0.06, ry: -0.22, tw: -0.06, bd: 0.12, gl: 0.7, gr: 0.7, L: [0.17, 1.36, 0.36], R: [-0.16, 1.34, 0.27], hk: 0.5, rf: 0.2 }],
  ]);
  POSES.hit = {
    feet: 2,
    bl: 0.05,
    rel: 0.2,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(S0, 0, V);
      const a = b.ha || 0,
        k = b.hk ?? 0.7,
        d = 0.3 + k * 0.22,
        u = c.at / d,
        t = smooth(0, 0.16, u) * (1 - smooth(0.34, 1, u)),
        C = Math.cos(a),
        S = Math.sin(a);
      if (b.hb) {
        V[PN.bd] += (0.62 * k + 0.1) * t * Math.max(0.2, C);
        V[PN.dip] -= 0.09 * k * t;
        V[PN.hp] += 0.35 * t;
        V[PN.sb] -= S * 0.34 * k * t;
        for (const h of ['L', 'R']) {
          const i = PN[h],
            s = h === 'L' ? 1 : -1;
          V[i] = lerp(V[i], 0.09 * s, t);
          V[i + 1] = lerp(V[i + 1], 1.02, t);
          V[i + 2] = lerp(V[i + 2], 0.22, t);
        }
      } else {
        V[PN.hp] -= 0.62 * k * t * C;
        V[PN.bd] -= 0.3 * k * t * C;
        V[PN.hy] -= 0.85 * k * t * S;
        V[PN.tw] -= 0.5 * k * t * S;
        V[PN.sb] -= 0.24 * k * t * S;
        /* the guard bursts open, further on the side that was struck */ const l = 0.5 + 0.5 * S,
          r = 1 - l;
        V[PN.L] += (0.06 + 0.2 * l) * k * t;
        V[PN.L + 1] -= (0.02 + 0.22 * l) * k * t;
        V[PN.L + 2] -= (0.17 + 0.08 * l) * k * t * Math.max(0.3, C);
        V[PN.R] -= (0.08 + 0.2 * r) * k * t;
        V[PN.R + 1] -= (0.06 + 0.24 * r) * k * t;
        V[PN.R + 2] -= (0.12 + 0.08 * r) * k * t * Math.max(0.3, C);
      }
    },
  };
  const HM = mkMove([[0, { dip: -0.09 }]], { base: Object.assign({}, GRIPB, { wl: 0, wr: 0 }) });
  POSES.grip = {
    feet: c => (Math.abs(c.sp) > 0.3 ? 1 : 2),
    bl: 0.12,
    clip: c => loco(c),
    v(c, b, V) {
      moveAt(HM, 0, V);
    },
  };
  const GM = mkMove([
    [
      0,
      {
        ry: 0,
        tw: 0,
        bd: -0.1,
        hp: 0.05,
        dip: -0.05,
        L: [0.1, 1.3, 0.3],
        R: [-0.1, 1.3, 0.3],
        gl: 0.8,
        gr: 0.8,
        l: [0.12, 0.102, -0.06],
        r: [-0.12, 0.13, -0.28],
        rf: 0.4,
      },
    ],
  ]);
  POSES.gripd = {
    feet: 2,
    bl: 0.12,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(GM, 0, V);
      const t = GAME.t * 9 + c.id;
      V[PN.tw] += 0.16 * Math.sin(t);
      V[PN.sb] += 0.07 * Math.sin(t * 0.7);
      V[PN.hy] += 0.2 * Math.sin(t * 0.8);
    },
  };
  /* enough: down on one knee, then both, hands up and open */ const YM = mkMove(
    [
      [
        0,
        {
          ry: 0,
          tw: 0,
          bd: 0.1,
          dip: -0.1,
          hk: 0.4,
          hp: 0.1,
          gl: 0,
          gr: 0,
          L: [0.2, 1.1, 0.3],
          R: [-0.2, 1.1, 0.3],
          l: [0.12, 0.102, 0.04],
          r: [-0.12, 0.13, -0.16],
          rf: 0.5,
        },
      ],
      [
        0.32,
        { dip: -0.36, bd: 0.3, l: [0.13, 0.102, 0.16], r: [-0.14, 0.1, -0.34], rf: 1.3, L: [0.26, 0.9, 0.34], R: [-0.26, 0.92, 0.34] },
      ],
      [
        0.62,
        {
          dip: -0.46,
          bd: 0.12,
          l: [0.13, 0.09, -0.36],
          r: [-0.13, 0.09, -0.36],
          lf: 1.5,
          rf: 1.5,
          L: [0.28, 1.02, 0.3],
          R: [-0.28, 1.02, 0.3],
        },
      ],
      [0.95, { bd: 0.04, hp: -0.05, L: [0.3, 1.18, 0.2], R: [-0.3, 1.18, 0.2], Lp: [0.8, -1, 0], Rp: [-0.8, -1, 0] }],
      [1.4, { bd: 0.1, hp: 0.12 }],
    ],
    { base: { lp: [0.1, 0.2, 1], rp: [-0.1, 0.2, 1] } },
  );
  POSES.yield = {
    feet: 0,
    bl: 0.14,
    rel: 0.3,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(YM, c.vt || 0, V);
      const t = c.t * 1.9 + c.id;
      V[PN.bd] += 0.035 * Math.sin(t);
      V[PN.hy] += 0.12 * Math.sin(t * 0.4);
    },
  };
}
/* what a beaten man looks like while he counts as down */
function looksLike(c) {
  return c.up !== undefined && !c.vst && (c.gu || c.rd) && (c.st === 'down' || c.st === 'floor')
    ? 'getup' /* 15l */
    : c.st === 'floor'
      ? 'down'
      : c.vst && c.st === 'down'
        ? c.vst
        : '';
}
{
  const an = animate;
  animate = function (c, dt) {
    const v = looksLike(c),
      s = c.st;
    if (!v) return an(c, dt);
    c.vt = (c.vt || 0) + dt;
    c.st = v;
    try {
      an(c, dt);
    } finally {
      c.st = s;
    }
  };
}
HOOK.load.push(async () => {
  const dp = drawPerson;
  drawPerson = function (c, l) {
    const v = looksLike(c),
      s = c.st;
    if (!v) return dp(c, l);
    c.st = v;
    try {
      return dp(c, l);
    } finally {
      c.st = s;
    }
  };
});
/* knocked over. An opponent with something left gets up again */
function floorHim(p, vx, vz, ko) {
  /* a man in a duel or on his way up a step has a brain of his own that knows no 'floor': he only staggers */ if (
    (p.duel || p.step) &&
    p.hp > 0
  ) {
    p.st = 'reel';
    p.at = 0;
    p.stun = 0.9;
    p.wind = p.rec = 0;
    p.vx = vx * 0.5;
    p.vz = vz * 0.5;
    bodyOf(p).rd = 0;
    return;
  }
  topple(p, vx, vz, ko);
  p.bt_ = null;
  p.wind = p.rec = 0;
  if (p.foe && GAME.tok === p.id) GAME.tok = 0;
  if (p.foe && GAME.tok2 === p.id) GAME.tok2 = 0;
  if (p.foe && p.hp > 0) {
    p.st = 'floor';
    p.stun = ko + 1.2;
  }
}
/* ============================================================
   YOUR SIDE
   ============================================================ */
/* whom you mean: the man you hold, the one the camera looks at, a man you are fighting, else whoever is close */
const aimFoe = () => PL.held || fightFoe(3.6) || nearestFoe(3.0) || nearestPed(1.6),
  beatenNear = r => {
    let b = r,
      f = null;
    for (const p of PEDS)
      if (p.st === 'down' && p.foe && !p.gone) {
        const x = p.rd ? p.rd.P[0] : p.x,
          z = p.rd ? p.rd.P[2] : p.z,
          d = hyp(x - PL.x, z - PL.z);
        if (d < b && Math.abs(wrapA(Math.atan2(x - PL.x, z - PL.z) - PL.yaw)) < 1.4) {
          b = d;
          f = p;
        }
      }
    return f;
  };
function pickBlow(tg) {
  if (PL.held) return 'kneeh';
  if (PL.air) return 'fly';
  const d = tg ? hyp(tg.x - PL.x, tg.z - PL.z) : 9,
    n = PL.string;
  if (!tg && beatenNear(1.35)) return 'push';
  if (PL.weapon === 'bat') return ['bat1', 'bat2', 'bat3'][n % 3];
  if (PL.sp > 4.4 && n === 0) return 'charge';
  if (PL.low) return 'sweep';
  const w = footWish();
  if (tg && w.l > 0.4 && w.x * Math.sin(PL.yaw) + w.z * Math.cos(PL.yaw) < -0.35) return 'front'; /* a kick to keep him off */
  switch (n % 4) {
    case 0:
      return d > 1.75 && d < 2.6 ? 'front' : 'jab';
    case 1:
      return 'cross';
    case 2:
      return d < 0.95 ? 'upper' : 'hook';
    default:
      return d < 0.95 ? 'knee' : 'round';
  }
}
function startAct(name, tg, o = {}) {
  const F = BLOWS[name],
    p = PL.person;
  if (F.heavy && PL.st < F.stam) {
    if (o.hard) return null;
    name = F.bat ? 'bat1' : 'cross';
    return startAct(name, tg, o);
  }
  const pw = lerp(0.5, 1, sat(PL.st / 26));
  /* out of breath: the blows lose their weight */ PL.st = Math.max(0, PL.st - F.stam);
  PL.combo = PL.string;
  PL.string++;
  PL.lastHit = performance.now();
  PL.fightT = Math.max(PL.fightT || 0, tg ? 3 : 1.2);
  PL.block = false;
  if (name !== 'sweep') PL.low = false;
  /* the step into it: as far as he is away, no further */ const d = tg ? hyp(tg.x - PL.x, tg.z - PL.z) : 0,
    want = F.near || (F.bat ? 1.25 : name === 'front' || name === 'round' || name === 'sweep' ? 1.1 : F.hy === 'body' ? 0.7 : 0.88),
    need = F.held || name === 'push' ? 0 : tg ? clamp(d - want, -0.12, 1.5) : 0.2,
    T = Math.max(0.08, F.hit - (o.from || 0)),
    I = F.bat && PL.item && IT[PL.item];
  const a = (PL.act = Object.assign({}, F, {
    F,
    t: o.from || 0,
    done: false,
    tg,
    wait: false,
    pw,
    vel: q => (name === 'charge' ? 6.0 * (1 - smooth(0.15, 0.5, q.t)) : q.t < F.hit && !q.wait ? (need / T) * 1.15 : 0),
    step: actStep,
  }));
  if (I && I.w) {
    a.dmg = I.dmg;
    a.rng = I.rng;
    a.power = I.pow;
  }
  p.st = F.st;
  p.at = a.t;
  if (tg) faceOn(p, 'angry', F.heavy ? 1.2 : 0.8, F.heavy ? 1 : 0.7);
  if (tg) {
    if (PL.sp < 1 && !tg.gripped) PL.yaw = dampA(PL.yaw, Math.atan2(tg.x - PL.x, tg.z - PL.z), 60, 0.02);
  } else if (PL.sp < 1 && name !== 'push') PL.yaw = dampA(PL.yaw, CAM.yaw, 60, 0.05);
  /* a jump kick reaches for him */ if (F.air && tg) {
    const w = clamp((d - 0.95) / 0.36, 0, 4.8),
      x = (tg.x - PL.x) / (d || 1),
      z = (tg.z - PL.z) / (d || 1),
      v = PL.vx * x + PL.vz * z;
    if (v < w) {
      PL.vx += x * (w - v);
      PL.vz += z * (w - v);
      PL.v0 = Math.max(PL.v0 || 0, w);
    }
  }
  if (!o.quiet) SND.whoosh(F.heavy || F.bat ? 1 : 0.55);
  loopEv('act');
  return a;
}
/* a tap goes straight through; a held button waits in the wind-up and becomes the heavy one; the next tap flows on once the blow has landed */
function actStep(dt, a) {
  const F = a.F;
  if (!a.done && !F.heavy && !F.held && !F.air && F.name !== 'push' && F.name !== 'sweep' && hitHeld() && a.t >= F.tw) {
    HITK.t += dt;
    a.t = F.tw;
    PL.person.at = a.t;
    a.wait = true;
    if (HITK.t > 0.15) {
      const tg = a.tg,
        d = tg ? hyp(tg.x - PL.x, tg.z - PL.z) : 1;
      HITK.down = false;
      const h = startAct(F.bat ? 'bat3' : d > 1.5 ? 'round' : 'hay', tg, { from: 0.05, hard: 1 });
      if (!h) {
        a.wait = false;
        HITK.t = 0;
      }
      PL.string = 0;
    }
    return;
  }
  a.wait = false;
  /* the leg stays out until it meets somebody or he comes down */ if ((F.air || F.name === 'charge') && !a.done && a.t > F.hit - 0.03) {
    let near = false;
    for (const p of PEDS)
      if (upright(p) && !p.friend && Math.abs(p.y - PL.y) < 1.4) {
        const x = p.x - PL.x,
          z = p.z - PL.z;
        if (hyp(x, z) < (F.air ? 1.25 : 0.95) && Math.abs(wrapA(Math.atan2(x, z) - PL.yaw)) < 1) near = true;
      }
    a.w8 = (a.w8 || 0) + dt;
    if (!near && (F.air ? PL.air : a.w8 < 0.3)) {
      a.t = F.hit - 0.025;
      PL.person.at = a.t;
    } else if (near) a.t = F.hit;
  }
  /* the guard may cut the recovery short */ if (a.done && IN.block && a.t > F.hit + 0.1 && !F.held) {
    PL.act = null;
    PL.string = 0;
    return;
  }
  if (a.queue && a.done && a.t > F.chain) {
    a.queue = false;
    const tg = aimFoe();
    PL.act = null;
    startAct(pickBlow(tg), tg);
  }
}
attack = function () {
  if (!GAME.on || GAME.paused || PL.dead || UI.mapOpen || GAME.lock > 0 || PL.on || PL.ride || PL.mo) return;
  const p = PL.person;
  if (p.st === 'down' || PL.sea) return;
  const a = PL.act;
  if (a) {
    if (!a.F || a.t > a.F.tw) a.queue = true;
    return;
  }
  if (performance.now() - PL.lastHit > 1000) PL.string = 0;
  HITK.t = 0;
  const tg = aimFoe();
  startAct(pickBlow(tg), tg);
};
{
  const st = strike;
  strike = function (a) {
    if (!a.F) return st(a);
    const F = a.F;
    if (F.name === 'hurl') {
      throwNow(a);
      return;
    }
    if (F.name === 'push') {
      pushOff(a);
      return;
    }
    const L = [];
    if (F.held) {
      if (PL.held) L.push([PL.held, 0.7]);
    } else
      for (const p of PEDS) {
        if (!upright(p) || p.friend || (p.hold && !p.foe) || p.gripped) continue;
        const dx = p.x - PL.x,
          dz = p.z - PL.z,
          d = hyp(dx, dz);
        if (d > a.rng || Math.abs(wrapA(Math.atan2(dx, dz) - PL.yaw)) > a.arc || Math.abs(p.y - PL.y) > 1.1) continue;
        L.push([p, d]);
      }
    if (!L.length) {
      const n = DYN.length,
        t0 = DYN.map(o => o.dyn.t);
      st(a);
      /* a stool or a crate sent flying hits whoever is behind it */ DYN.forEach((o, i) => {
        if (i >= n || o.dyn.t < t0[i]) {
          o.hurl = 1.1;
          const f = fightFoe(8);
          if (f && F.k === 'kick') {
            const x = f.x - o.x,
              z = f.z - o.z,
              l = hyp(x, z) || 1;
            if (Math.abs(wrapA(Math.atan2(x, z) - PL.yaw)) < 0.8) {
              o.dyn.vx = (x / l) * 7.5;
              o.dyn.vz = (z / l) * 7.5;
            }
          }
        }
      });
      return;
    }
    L.sort((x, y) => (x[0] === a.tg ? -1 : y[0] === a.tg ? 1 : x[1] - y[1]));
    let n = 0,
      r = 0;
    for (const [p] of L) {
      r = Math.max(r, landBlow(p, a));
      if (++n >= (F.bat ? 3 : 1)) break;
    }
    /* the feeling of it: a short stop, a dull sound, the camera goes with the blow */ const h = F.heavy || F.bat;
    if (r > 1) {
      SND.punch(h ? 1 : 0.7);
      if (h) SND.thud(0.6);
    } else SND.thud(0.5);
    shake(r < 2 ? 0.14 : h ? 0.5 : 0.26);
    GAME.hitstop = tune.hit_pause * (r > 2 ? 2 : h ? 1.5 : r > 1 ? 0.9 : 0.5);
    const k = (h ? 0.1 : 0.05) * (r > 1 ? 1 : 0.5);
    NUDGE.x += Math.sin(PL.yaw) * k;
    NUDGE.z += Math.cos(PL.yaw) * k;
    NUDGE.f -= h ? 2.6 : 1.1;
    NUDGE.r += (F.side || 0) * (h ? 0.012 : 0.006);
    PL.fightT = 5;
    loopEv('result');
  };
}
/* flinch: remember where it came from */
function flinch(p, nx, nz, k, body) {
  const b = bodyOf(p);
  faceOn(p, 'pain', 0.5 + k * 0.5, Math.min(1, 0.5 + k * 0.5));
  b.ha = wrapA(Math.atan2(-nx, -nz) - p.yaw);
  b.hb = !!body;
  b.hk = k;
  if (p.st === 'hit') p.at = 0;
}
{
  const hp = hitPed;
  hitPed = function (p, d, nx, nz, kb, by) {
    hp(p, d, nx, nz, kb, by);
    if (p.st === 'hit') flinch(p, nx, nz, clamp(0.35 + d / 30, 0.4, 1.1), false);
  };
}
/* 1 = blocked, 2 = landed, 3 = he goes down */
function landBlow(p, a) {
  const F = a.F,
    dx = p.x - PL.x,
    dz = p.z - PL.z,
    d = hyp(dx, dz) || 1,
    nx = dx / d,
    nz = dz / d,
    face = Math.abs(wrapA(Math.atan2(-nx, -nz) - p.yaw)) < 1.2;
  let dmg = a.dmg * F.mul * tune.damage_dealt * (0.92 + rng() * 0.16) * (PL.counter > 0 ? 1.6 : 1) * (a.pw ?? 1),
    dn = (F.down || 0) * (a.pw ?? 1);
  PL.counter = 0;
  if (p.grd > 0 && face && !(p.stun > 0)) {
    if (!F.heavy && F.hy !== 'legs') {
      p.grd = 0.3;
      p.vx = nx * 1.1;
      p.vz = nz * 1.1;
      p.hp = Math.max(1, p.hp - dmg * 0.12);
      putOv(p, 'nudge', 0.3, F.side || 1, 0.8);
      burst('hit', p.x - nx * 0.3, p.y + 1.35, p.z - nz * 0.3, 2);
      p.cd = Math.min(p.cd || 0, 0.3);
      return 1;
    }
    /* a heavy one goes through */ p.grd = 0;
    dmg *= 0.6;
    dn *= 0.5;
  }
  hitPed(p, dmg, nx, nz, F.kb, 'player');
  const sx = (F.side || 0) * 0.7;
  if (p.st === 'hit') {
    flinch(p, nx + sx * nz, nz - sx * nx, clamp(0.35 + dmg / 30, 0.4, 1.15), F.hy !== 'head');
    p.stun = Math.max(p.stun || 0, F.stun * 0.95);
  }
  p.slamT = 0.55;
  if (F.hy === 'head') burst('drip', p.x - nx * 0.12, p.y + 1.62, p.z - nz * 0.12, F.heavy ? 5 : 2);
  if (F.heavy && F.hy === 'head' && typeof bloodHit === 'function' && rng() < 0.5)
    bloodHit(p.x - nx * 0.1, p.y + 1.5, p.z - nz * 0.1, nx, nz, 0.08 + 0.1 * rng());
  if (p.st === 'down') {
    p.vx = nx * (F.kb * 0.75 + 0.8);
    p.vz = nz * (F.kb * 0.75 + 0.8);
    if (p.foe && !p.who && !F.heavy && rng() < 0.55) giveIn(p);
    return 3;
  }
  if (rng() < dn && !F.held) {
    floorHim(p, nx * (F.kb * 0.7 + 0.8), nz * (F.kb * 0.7 + 0.8), 1.5 + rng() * 1.3);
    SND.thud(0.8);
    burst('hit', p.x, p.y + 0.2, p.z, 6);
    return 3;
  }
  return 2;
}
/* ---------- the guard, a blow turned aside, out of the way ---------- */
{
  const hp = hurtPlayer;
  hurtPlayer = function (d, vx, vz, kd) {
    const l = hyp(vx || 0, vz || 0);
    if (PL.on || kd || l < 0.5 || PL.dead) return hp(d, vx, vz, kd);
    if (PL.mo && PL.mo.k === 'roll' && PL.mo.t < 0.42) {
      SND.whoosh(0.4);
      return;
    }
    const nx = vx / l,
      nz = vz / l,
      front = Math.abs(wrapA(Math.atan2(-nx, -nz) - PL.yaw)) < 1.5;
    let q = null,
      b = 2.7;
    for (const p of PEDS)
      if ((p.foe || p.cop || p.scrap) && upright(p)) {
        const e = hyp(p.x - PL.x, p.z - PL.z);
        if (e < b && Math.abs(wrapA(Math.atan2(p.x - PL.x, p.z - PL.z) - Math.atan2(-nx, -nz))) < 0.7) {
          b = e;
          q = p;
        }
      }
    if (PL.held) letGoOf(true);
    if (PL.block && !front) {
      PL.block = false;
      IN.block = false;
      hp(d, vx, vz, kd);
      flinch(PL.person, nx, nz, 0.8, false);
      return;
    }
    if (PL.block && PL.blockT < 0.24 && q) {
      /* just in time: he stands wide open */ PL.counter = 1.2;
      GAME.hitstop = 0.1;
      SND.clank(0.5);
      SND.thud(0.4);
      burst('hit', PL.x - nx * 0.4, PL.y + 1.4, PL.z - nz * 0.4, 7);
      shake(0.22);
      q.wind = q.rec = 0;
      q.grd = 0;
      q.st = 'reel';
      q.at = 0;
      q.stun = 0.85;
      q.vx = -nx * 1.6;
      q.vz = -nz * 1.6;
      bodyOf(q).rd = 0;
      q.cd = 1;
      PL.string = 0;
      loopEv('result');
      return;
    }
    if (PL.block) {
      PL.st = Math.max(0, PL.st - 7);
      putOv(PL.person, 'nudge', 0.28, rng() < 0.5 ? 1 : -1, 0.8);
      PL.vx += nx * 1.2;
      PL.vz += nz * 1.2;
      NUDGE.x += nx * 0.03;
      NUDGE.z += nz * 0.03;
      if (PL.st < 2) {
        PL.block = false;
        putOv(PL.person, 'stagger', 0.6, 1, 1);
      }
    } else {
      flinch(PL.person, nx, nz, clamp(d / 11, 0.4, 1.1), rng() < 0.35);
      NUDGE.x += nx * 0.07;
      NUDGE.z += nz * 0.07;
      NUDGE.r += 0.014 * (rng() < 0.5 ? 1 : -1);
      if (PL.act && PL.act.F && !PL.act.F.heavy && !PL.act.done) PL.act = null;
    }
    hp(d, vx, vz, kd);
  };
}
/* Space with the guard up: over the shoulder. A direction tapped twice in a fight: a quick hop, still facing him */
function dodge(w) {
  if (PL.st < 8) return;
  PL.st -= 8;
  const has = w.l > 0.2;
  PL.block = false;
  PL.act = null;
  rollMo(has ? Math.atan2(w.x, w.z) : wrapA(PL.yaw + PI), 5.4, 0.54, { dodge: 1 });
}
const TAP = { k: '', t: -9 };
addEventListener('keydown', e => {
  if (e.repeat) return;
  tapKey(e.code);
});
function tapKey(c) {
  if (!GAME.on || GAME.paused || PL.on || PL.ride || !['KeyA', 'KeyD', 'KeyS'].includes(c)) {
    if (c !== 'ShiftLeft') TAP.k = '';
    return;
  }
  if (
    TAP.k === c &&
    GAME.t - TAP.t < 0.28 &&
    PL.fightT > 0 &&
    !PL.air &&
    !PL.mo &&
    !PL.act &&
    !PL.held &&
    PL.person.st !== 'down' &&
    PL.st > 6
  ) {
    TAP.k = '';
    sideStep(c === 'KeyA' ? 1 : c === 'KeyD' ? -1 : 0);
    return;
  }
  TAP.k = c;
  TAP.t = GAME.t;
}
function sideStep(s) {
  PL.st -= 6;
  const f = fightFoe(6),
    y = f ? Math.atan2(f.x - PL.x, f.z - PL.z) : CAM.yaw,
    a = s ? y + (s * PI) / 2 : y + PI;
  letLoose();
  setSt('guard');
  PL.yaw = y;
  SND.step(0.8);
  PL.mo = {
    k: 'roll',
    t: 0,
    step(dt, m) {
      const u = m.t / 0.26,
        v = 5.6 * (1 - u * u);
      PL.vx = Math.sin(a) * v;
      PL.vz = Math.cos(a) * v;
      PL.x += PL.vx * dt;
      PL.z += PL.vz * dt;
      pushOut(PL, 0.3);
      heroVehicles(dt);
      PL.y = floorAt(PL.x, PL.z, PL.y);
      PL.yaw = y;
      if (u >= 1) {
        PL.mo = null;
        PL.vx *= 0.3;
        PL.vz *= 0.3;
        SND.step(0.6);
      }
    },
  };
}
/* ---------- by the collar: G close to an opponent. A blow = the knee; G or Space = thrown the way you push ---------- */
function tryGrab() {
  if (PL.on || PL.ride || PL.mo || PL.act || PL.air || PL.item || PL.dead || PL.person.st === 'down') return false;
  const p = fightFoe(1.55) || nearestFoe(1.35);
  if (!p || p.st === 'down' || p.cop || p.duel || (p.kit && p.close > 0)) return false;
  const a = Math.atan2(p.x - PL.x, p.z - PL.z);
  if ((Math.abs(wrapA(a - PL.yaw)) > 1.4 && Math.abs(wrapA(a - CAM.yaw)) > 1.2) || (p.wind > 0 && p.wind < 0.1)) return false;
  PL.held = p;
  faceOn(p, 'worried', 2.6);
  faceOn(PL.person, 'angry', 1.5, 0.8);
  p.gripped = true;
  p.brain0 = p.brain;
  p.brain = heldBrain;
  p.gt = 0;
  p.wind = p.rec = 0;
  p.stun = 0;
  p.grd = 0;
  PL.string = 0;
  PL.fightT = 5;
  PL.yaw = a;
  PL.block = false;
  SND.shout(p);
  SND.thud(0.35);
  return true;
}
function heldBrain(p, dt) {
  if (PL.held !== p || PL.person.st === 'down' || PL.dead || PL.on || !upright(p)) {
    p.gripped = false;
    if (PL.held === p) PL.held = null;
    p.brain = p.brain0 || null;
    return;
  }
  p.gt += dt;
  const s = Math.sin(PL.yaw),
    c = Math.cos(PL.yaw);
  p.x = damp(p.x, PL.x + s * 0.66, 18, dt);
  p.z = damp(p.z, PL.z + c * 0.66, 18, dt);
  p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y + 0.3)), 14, dt);
  p.yaw = dampA(p.yaw, wrapA(PL.yaw + PI), 14, dt);
  p.sp = 0;
  p.mad = true;
  if (p.st !== 'hit' || p.at > 0.4) p.st = 'gripd';
  if (pushOut(p, 0.26)) {
    PL.x -= s * 0.5 * dt;
    PL.z -= c * 0.5 * dt;
  }
  if (p.gt > 2.6) letGoOf(true);
}
/* he tears himself loose, both take a step back */
function letGoOf(torn) {
  const p = PL.held;
  if (!p) return;
  PL.held = null;
  p.gripped = false;
  p.brain = p.brain0 || null;
  if (torn && p.st !== 'down') {
    const s = Math.sin(PL.yaw),
      c = Math.cos(PL.yaw);
    p.st = 'hit';
    p.at = 0;
    p.stun = 0.3;
    p.vx = s * 1.8;
    p.vz = c * 1.8;
    PL.vx = -s * 1.4;
    PL.vz = -c * 1.4;
    putOv(PL.person, 'stagger', 0.45, 1, 0.6);
  }
}
function throwHeld() {
  if (!PL.held || (PL.act && !PL.act.done)) return;
  const w = footWish();
  if (w.l > 0.3) PL.yaw = Math.atan2(w.x, w.z);
  PL.act = null;
  startAct('hurl', PL.held);
}
function throwNow() {
  const p = PL.held;
  if (!p) return;
  const s = Math.sin(PL.yaw),
    c = Math.cos(PL.yaw);
  PL.held = null;
  p.gripped = false;
  p.brain = p.brain0 || null;
  p.x = PL.x + s * 0.72;
  p.z = PL.z + c * 0.72;
  p.yaw = wrapA(PL.yaw + PI);
  const hp0 = p.hp;
  hitPed(p, BLOWS.hurl.dmg * tune.damage_dealt, s, c, 6, 'player');
  if (p.st !== 'down') floorHim(p, s * 6.4, c * 6.4, 1.8 + rng());
  else {
    p.vx = s * 5.5;
    p.vz = c * 5.5;
  }
  void hp0;
  p.slamT = 0.9;
  p.thrown = 1;
  SND.whoosh(1);
  SND.punch(0.6);
  shake(0.3);
  NUDGE.x += s * 0.08;
  NUDGE.z += c * 0.08;
  GAME.hitstop = tune.hit_pause;
  loopEv('result');
}
HOOK.key.unshift(c => {
  if (PL.on || PL.ride || GAME.paused || UI.mapOpen || GAME.lock > 0 || (typeof PANEL !== 'undefined' && PANEL.on)) return false;
  if (PL.held && (c === 'KeyG' || c === 'Space')) {
    throwHeld();
    return true;
  }
  if (PL.held && c === 'KeyF') {
    letGoOf(true);
    return true;
  }
  return c === 'KeyG' && (PL.fightT > 0 || !!fightFoe(1.6)) && tryGrab();
});
/* thrown or knocked into something: it hurts, and the thing shows it. Kicked stools and crates find somebody too */
HOOK.sim.push(dt => {
  PL.counter = Math.max(0, PL.counter - dt);
  if (PL.held && !PL.act) {
    PL.person.st = 'grip';
    PL.fightT = 2;
  }
  for (const o of DYN)
    if (o.hurl > 0) {
      o.hurl -= dt;
      const d = o.dyn,
        sp = hyp(d.vx, d.vz);
      if (sp < 2.2) continue;
      for (const p of PEDS)
        if (p.foe && upright(p) && hyp(p.x - o.x, p.z - o.z) < 0.55) {
          o.hurl = 0;
          hitPed(p, 9 * tune.damage_dealt, d.vx / sp, d.vz / sp, 2.5, 'player');
          if (p.st !== 'down') {
            p.stun = 0.7;
            bodyOf(p).hb = true;
          }
          SND.thud(0.9);
          d.vx *= -0.2;
          d.vz *= -0.2;
          break;
        }
    }
  for (let i = 0; i < PEDS.length; i++) {
    const p = PEDS[i];
    if (!(p.slamT > 0)) continue;
    p.slamT -= dt;
    const r = p.rd,
      ux = r ? (r.P[0] - r.O[0]) * 90 : p.vx || 0,
      uz = r ? (r.P[2] - r.O[2]) * 90 : p.vz || 0,
      w = r ? Math.max(r.wallV || 0, r.carV || 0) : 0;
    let sp = hyp(ux, uz);
    if (sp < 2.3 && w < 2.2) continue;
    sp = sp || 1;
    const nx = ux / sp,
      nz = uz / sp,
      x = p.x + nx * 0.34,
      z = p.z + nz * 0.34;
    let hit = false;
    if (w >= 2.2) {
      hit = true;
      if (r.carW && r.carV >= (r.wallV || 0)) struck(r.carW, x, z, nx, nz, Math.min(4, 1 + w * 0.4), 'body');
      r.wallV = r.carV = 0;
    } else if (!r) hit = bodyHit(x, z, 0.12, p.y + 0.5);
    if (!hit && !r)
      vehiclesNear(x, z, 5, v => {
        const l = vLoc(v, x, z);
        if (!hit && Math.abs(l[0]) < v.S.hw + 0.06 && Math.abs(l[1]) < v.S.hl + 0.06 && Math.abs(v.y0 - p.y) < 1.2) {
          hit = true;
          struck(v, x, z, nx, nz, Math.min(4, 1 + sp * 0.4), 'body');
        }
      });
    if (!hit && p.thrown)
      for (const q of PEDS)
        if (q !== p && (q.foe || q.scrap) && upright(q) && !q.gripped && hyp(q.x - x, q.z - z) < 0.5) {
          hitPed(q, 7, nx, nz, 2, 'player');
          if (q.st !== 'down') floorHim(q, nx * 3, nz * 3, 1.4 + rng());
          hit = true;
          break;
        }
    if (!hit) continue;
    p.slamT = 0;
    p.thrown = 0;
    p.vx *= -0.15;
    p.vz *= -0.15;
    SND.thud(1);
    shake(0.3);
    burst('hit', x, p.y + 1, z, 5);
    if (p.foe && p.hp > 0) {
      p.hp -= p.st === 'floor' ? 8 : 5;
      if (p.hp <= 0) {
        if (p.st !== 'floor') p.at = 0;
        p.st = 'down';
        p.up = undefined;
        p.bt_ = null;
        p.ko = 99;
        onFoeDown(p);
      }
    }
    if (p.st === 'hit' || p.st === 'reel') p.stun = Math.max(p.stun || 0, 0.55);
  }
});
/* ============================================================
   THE OTHER SIDE
   ============================================================ */
const HANDS_ = ['jab', 'cross', 'hook', 'cross', 'front'],
  TURN = { t: -9 };
/* every blow against you hangs in the wind-up for a third of a second; two never land at the same moment */
startBlow = function (p, k) {
  if (p.foe && GAME.t - TURN.t < 0.42) {
    p.cd = 0.12 + rng() * 0.3;
    return;
  }
  if (p.foe) TURN.t = GAME.t;
  const w = k === 'swing' || !!p.weapon,
    n = w
      ? rng() < 0.55
        ? 'bat1'
        : rng() < 0.6
          ? 'bat2'
          : 'bat3'
      : HANDS_[Math.floor(rng() * (hyp(p.x - PL.x, p.z - PL.z) > 1.1 ? 5 : 4))],
    F = BLOWS[n];
  faceOn(p, 'angry', 1.2);
  p.F = F;
  p.st = F.st;
  p.pre = w ? (n === 'bat3' ? 0.46 : 0.36) : n === 'front' ? 0.36 : 0.3;
  p.lead = w ? 0.11 : 0.13;
  p.at = -p.pre;
  p.wind = p.pre + p.lead;
};
{
  const fb = foeBrain;
  foeBrain = function (p, dt) {
    if (p.st === 'down' || p.st === 'floor') {
      beatenStep(p, dt);
      return;
    }
    if (p.grd > 0) p.grd -= dt;
    if (p.st === 'reel' && !(p.stun > 0)) p.st = 'guard';
    fb(p, dt);
    if (p.st === 'down' || !p.mad || p.stun > 0 || p.gripped) return;
    /* he sees it coming, sometimes; the later crews are better at it */ const a = PL.act;
    if (a && a.F && !a.done && a.tg === p && p.seen !== a) {
      p.seen = a;
      if (!(p.wind > 0) && rng() < Math.min(0.32, 0.1 + 0.024 * (GAME.mission || 0)) * (a.F.heavy ? 0.7 : 1)) p.grd = 0.5;
    }
    if (p.grd > 0 && !(p.wind > 0) && !(p.rec > 0)) {
      p.st = 'guard';
      p.sp = 0;
    }
    /* alone and nearly done for: he has had enough */ if (p.hp > 0 && p.hp < 11 && !p.tried && !p.who) {
      p.tried = 1;
      if (rng() < 0.6 && !PEDS.some(q => q !== p && q.foe && q.mad && upright(q) && hyp(q.x - p.x, q.z - p.z) < 14)) {
        p.st = 'down';
        p.hp = 0;
        p.sp = 0;
        p.wind = p.rec = 0;
        p.ko = 99;
        onFoeDown(p);
        giveIn(p);
      }
    }
  };
}
/* friends use the same blows */
{
  const fb = friendBrain;
  friendBrain = function (p, dt) {
    fb(p, dt);
    if (p.wind > 0.19 && p.at === 0 && (p.st === 'punchR' || p.st === 'swing')) {
      p.F = BLOWS[p.st === 'swing' ? 'bat1' : ['jab', 'cross', 'hook'][Math.floor(rng() * 3)]];
      p.st = p.F.st;
      p.pre = 0.08;
      p.lead = 0.12;
      p.at = -0.08;
    }
  };
}
const GIVESAY = [
  'Bas! Bas, bhai!',
  'Theek hai, theek hai! Main jaata hoon.',
  'Maaf kar, boss!',
  'Sod na, bhau. Pure!',
  'I am done, I am done!',
];
/* down on his knees with his hands up */
function giveIn(p) {
  faceOn(p, 'afraid', 6);
  p.vst = 'yield';
  p.vt = 0;
  p.rd = null;
  p.vx = p.vz = 0;
  p.bt_ = { t: 0, ph: 0, lie: 9 };
  SND.shout(p);
  if (!UI.talking && !(GAME.co && GAME.active) && GAME.t > (TURN.say || 0)) {
    TURN.say = GAME.t + 9;
    UI.say('Goon', GIVESAY[Math.floor(rng() * GIVESAY.length)], 1.8);
  }
}
/* the beaten: lie and hold still while the others fight, then get up and limp away. For everybody who counts they stay 'down' all the time */
function beatenStep(p, dt) {
  const f = Math.exp(-4 * dt);
  if ((p.vx || p.vz) && p.vst !== 'limp') {
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.vx *= f;
    p.vz *= f;
    pushOut(p, 0.3);
  }
  const B = p.bt_ || (p.bt_ = { t: 0, ph: 0, lie: 4.5 + rng() * 3 });
  B.t += dt;
  if (p.hp > 0) {
    /* only knocked over: up again */ if (B.t > (p.ko || 2) && p.up === undefined) p.up = 0;
    if (p.up !== undefined && (p.up += dt) > 0.9) {
      p.up = undefined;
      p.st = 'guard';
      p.bt_ = null;
      p.stun = 0;
      p.cd = 0.5 + rng() * 0.5;
    }
    return;
  }
  if (p.who) return;
  const dx = p.x - PL.x,
    dz = p.z - PL.z,
    d = hyp(dx, dz) || 1;
  if (p.vst === 'yield') {
    p.yaw = dampA(p.yaw, Math.atan2(-dx, -dz), 4, dt);
    if (B.t > 5.5 || (B.t > 2 && d > 8)) {
      faceOn(p, 'pain', 20, 0.7);
      p.vst = 'limp';
      p.vt = 0;
      B.ph = 2;
    }
    return;
  }
  if (B.ph === 0) {
    if (B.t > B.lie && (B.t > 14 || !PEDS.some(q => q.foe && q.mad && upright(q) && hyp(q.x - p.x, q.z - p.z) < 12))) {
      B.ph = 1;
      p.up = 0;
    }
    return;
  }
  if (B.ph === 1) {
    p.up += dt;
    if (p.up > 0.9) {
      p.up = undefined;
      p.vst = 'limp';
      p.vt = 0;
      B.ph = 2;
    }
    return;
  }
  B.g = (B.g || 0) + dt;
  p.sp = damp(p.sp || 0, 1.45, 4, dt);
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz) + Math.sin(p.id) * 0.6 + (B.w || 0), 4, dt);
  p.x += Math.sin(p.yaw) * p.sp * dt;
  p.z += Math.cos(p.yaw) * p.sp * dt;
  if (pushOut(p, 0.28)) B.w = (B.w || 0) + (p.id % 2 ? 1 : -1) * 2.2 * dt;
  else B.w = damp(B.w || 0, 0, 0.5, dt);
  p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y + 0.3)), 14, dt);
  const seen =
    ((p.x - camera.position.x) * camF.x + (p.z - camera.position.z) * camF.z) /
      (hyp(p.x - camera.position.x, p.z - camera.position.z) || 1) >
    0.35;
  if (d > 34 || (d > 9 && !seen && B.g > 2) || B.g > 40) {
    p.gone = true;
    p.keep = false;
  }
}
/* push somebody off who lies there: he hurries up */
function pushOff() {
  const p = beatenNear(1.7);
  if (!p) return;
  const s = Math.sin(PL.yaw),
    c = Math.cos(PL.yaw);
  SND.thud(0.35);
  if (p.rd) ragPush(p.rd, s * 1.7, 0.2, c * 1.7);
  else {
    p.vx = s * 2;
    p.vz = c * 2;
  }
  if (p.bt_) {
    p.bt_.lie = Math.min(p.bt_.lie, p.bt_.t + 0.5);
    if (p.vst === 'yield') p.bt_.t = Math.max(p.bt_.t, 5.2);
  }
}
/* first-time hints, one at a time, in the journal's own list (19q): each is gone as soon as it has been done once */
HOOK.load.push(async () => {
  if (typeof COACH === 'undefined' || !COACH.L) return;
  const i = COACH.L.findIndex(q => q.k === 'fight'),
    near = r => !PL.on && !!fightFoe(r);
  COACH.L.splice(
    i + 1,
    0,
    {
      k: 'heavy',
      now: 1,
      w: () => COACH.has('fight') && near(5),
      x: '{heavy}  A heavy blow. It goes through his guard',
      d: () => !!(PL.act && PL.act.F && PL.act.F.heavy),
    },
    {
      k: 'parry',
      now: 1,
      w: () => COACH.has('heavy') && near(5),
      x: 'Raise your guard just before his blow lands  {block}  It glances off, and your next one counts more',
      d: () => PL.counter > 0,
    },
    {
      k: 'grab',
      now: 1,
      w: () => COACH.has('parry') && near(2) && !PL.item,
      x: '{grab}  Take him by the collar. Press it again to throw him',
      d: () => !!PL.held,
    },
  );
});
/* the control lists */
Object.assign(BIND, { heavy: ['Hold left click', 1], grab: ['G', 11], evade: ['Space while blocking', 2] });
CTRL.foot.push(['Heavy blow', 'heavy'], ['Grab a man close by, then throw', 'grab'], ['Roll aside', 'evade']);
