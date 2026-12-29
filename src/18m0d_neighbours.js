/* ============================================================
   18m0d  THE PEOPLE WHO REMEMBER, and M04 CHAI ON CREDIT.
          neighbour({ id, since, at, ok, says }) gives somebody of the cast a place in the street for good: they stand there at their hours, and what they say
          depends on what he once answered them.
          M04: at five in the morning a truck has cleared away a vegetable stall that, on paper, never stood there. Four crates lie in the lanes. Whoever has taken one
          in wants a word first. By ten stall 22 stands before the garage, and at night he writes the first line of his own into his father's ledger
   ============================================================ */

/* ---------- people with a place of their own. since = after which mission, at() = [x, z, yaw], ok() = is it their hour, says() = the lines he may hear now, one after the other ---------- */
const NEIGH = { L: [], t: 0 };
const neighbour = o => {
  NEIGH.L.push(o);
  return o;
};
NEIGH.off = id => {
  for (const q of NEIGH.L)
    if (q.a && (!id || q.id === id)) {
      if (CINE.all.has(q.a)) q.a.leave();
      q.a = null;
    }
};
HOOK.sim.push(dt => {
  for (const q of NEIGH.L)
    if (q.a && q.talk > 0 && (q.talk -= dt) <= 0) {
      q.a.look = undefined;
      q.a.turn(q.at()[2]);
    }
  if ((NEIGH.t -= dt) > 0) return;
  NEIGH.t = 0.8;
  if (!GAME.on) return;
  for (const q of NEIGH.L) {
    if (q.a && (!CINE.all.has(q.a) || q.a.p.gone)) q.a = null;
    /* an older story is being told again: they have not met yet */
    if (q.a && q.since && campPast(q.since)) NEIGH.off(q.id);
  }
  if (GAME.fade || CINE.on) return;
  for (const q of NEIGH.L) {
    const [x, z, yaw] = q.at(),
      d = hyp(PL.x - x, PL.z - z),
      ok = (!q.since || (campDone(q.since) && !campPast(q.since))) && q.ok();
    if (!q.a && ok && d < 62) {
      q.a = standIn(q.id, x, z, yaw);
      q.a.known = true;
      if (q.anim) q.a.anim = q.anim;
    } else if (q.a && (d > 78 || (!ok && d > 26))) {
      q.a.leave();
      q.a = null;
    }
  }
});
NEIGH.say = q => {
  const L = q.says(),
    a = q.a;
  q.n = ((q.n ?? -1) + 1) % L.length;
  q.talk = 7;
  a.look = 'me';
  a.turn({ x: PL.x, z: PL.z });
  SUBS.show(q.id, L[q.n]);
};
{
  const f = () => {
    if (PL.on || CINE.on || GAME.active || UI.talking) return null;
    let b = 1.9,
      r = null;
    for (const q of NEIGH.L) {
      if (!q.a) continue;
      const d = hyp(PL.x - q.a.b.x, PL.z - q.a.b.z);
      if (d < b) {
        b = d;
        r = q;
      }
    }
    return r ? { txt: 'Talk', fn: () => NEIGH.say(r) } : null;
  };
  /* somebody who has something to say goes before the shop behind them */
  f.first = true;
  HOOK.act.push(f);
}
HOOK.load.push(() => {
  /* nobody stands in the street twice: whoever is in a scene is not at his place meanwhile */
  const f = Film.prototype.cast;
  Film.prototype.cast = function (id, ...r) {
    NEIGH.off(id);
    return f.call(this, id, ...r);
  };
  /* three answers instead of two: the arrows go one by one */
  const g = CINE.asked;
  CINE.asked = function (dt) {
    const C = this.ask;
    if (!C || C.done || C.opts.length < 3) return g.call(this, dt);
    const K = this.kp || (this.kp = {}),
      hit = {},
      h = PAD.on ? PAD.hit : [];
    for (const k of ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'KeyE', 'Enter', 'Digit1', 'Digit2', 'Digit3']) {
      hit[k] = KEY[k] && !K[k];
      K[k] = KEY[k];
    }
    const tilt = PAD.on ? (PAD.lx < -0.6 ? -1 : PAD.lx > 0.6 ? 1 : 0) : 0,
      push = tilt !== this.tilt ? tilt : 0;
    this.tilt = tilt;
    if ((C.wait -= dt) > 0) return;
    const was = C.i;
    if (hit.ArrowLeft || hit.KeyA || h[14] || push < 0) C.i = Math.max(0, C.i - 1);
    if (hit.ArrowRight || hit.KeyD || h[15] || push > 0) C.i = Math.min(C.opts.length - 1, C.i + 1);
    for (let i = 0; i < 3; i++)
      if (hit['Digit' + (i + 1)]) {
        C.i = i;
        C.done = true;
      }
    if (hit.KeyE || hit.Enter || h[0]) C.done = true;
    if ((C.t -= dt) <= 0) C.done = true;
    if (was !== C.i || C.done) SND.ui(C.done ? 1 : 0);
    CARD.asking(C);
  };
});

/* ============================================================
   M04  CHAI ON CREDIT
   ============================================================ */
const M04 = {
  c: null,
  show: 0,
  /* who has taken in what: [a place in the street, what is in the crate]. The guard stands before the gate in the blue fence */
  WHO: { mhatre: [[74, -1046], 'aub'], pinky: [[158, -1022], 'oni'], hamid: [[196, -1048], 'tom'], mahadev: [null, 'chi'] },
  /* metres of the house: where stall 22 stands from now on, before the window of the office */
  at: [7.0, 2.55],
  /* what lies where on the cart */
  slot: { aub: -0.69, oni: -0.23, tom: 0.23, chi: 0.69 },
};
M04.ids = Object.keys(M04.WHO);
M04.on = () => !!M04.show || (campDone('M04') && !campPast('M04'));
/* [x, z, yaw] of somebody: on the pavement, face to the street */
M04.spot = id => {
  const C = (M04.S = M04.S || {});
  if (C[id]) return C[id];
  if (id === 'mahadev') return (C[id] = [241.6, -1231.2, Math.atan2(0.872, -0.49)]);
  return (C[id] = kerbside(kerbAt(M04.WHO[id][0])));
};
/* where his crate stands: beside him, a little behind */
M04.lies = id => {
  const [x, z, yaw] = M04.spot(id);
  return spotAt(x, z, yaw)(id === 'pinky' ? 0 : 0.85, id === 'pinky' ? 2.6 : 0.1);
};
HOOK.load.push(() => {
  const sr = !!HUM.by.saree;
  Object.assign(CAST, {
    mhatre: {
      name: ['Mhatre', 'म्हात्रे', 'म्हात्रे'],
      full: ['Vasant Mhatre, postman', 'वसंत म्हात्रे, डाकिया', 'वसंत म्हात्रे, पोस्टमन'],
      col: '#d8c08c',
      f0: 122,
      rate: 5.0,
      tract: 0.99,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 1.25,
      seed: 251,
      wear: () => ({
        ty: 'clerk',
        head: FACE('h_mx5'),
        k: 'm',
        skin: srgb('#97633f'),
        shirt: srgb('#a08c5e'),
        pant: srgb('#8a7850'),
        size: 0.97,
        age: 0.55,
        g: [['topi', srgb('#8f7c50')], ['laptop'], ['mail', null, null, 0, true]],
      }),
    },
    hamid: {
      name: ['Hamid Chacha', 'हामिद चाचा', 'हमीद चाचा'],
      full: ['Hamid Chacha, baker', 'हामिद चाचा, बेकरी वाले', 'हमीद चाचा, बेकरीवाले'],
      col: '#f0c79c',
      f0: 104,
      rate: 5.4,
      tract: 0.96,
      grit: 0.35,
      talk: 'talk2',
      listen: 'laugh',
      idle: 'idle2',
      pace: 1.1,
      seed: 253,
      wear: () => ({
        ty: 'kurta',
        head: FACE('h_mx1'),
        k: 'm',
        skin: srgb('#a9734c'),
        shirt: srgb('#e9e4d8'),
        pant: srgb('#d8d2c2'),
        size: 1.0,
        age: 0.6,
        fat: 0.5,
        beard: 1,
        g: [],
      }),
    },
    pinky: {
      name: ['Pinky', 'पिंकी', 'पिंकी'],
      full: ['Pinky, captain', 'पिंकी, कप्तान', 'पिंकी, कॅप्टन'],
      col: '#9fe0a8',
      f0: 246,
      rate: 6.8,
      tract: 1.22,
      talk: 'ftalk2',
      listen: 'flisten',
      idle: 'fidle1',
      pace: 1.6,
      seed: 255,
      wear: () => ({
        ty: HUM.by.jacket ? 'jacket' : 'kurti',
        head: FACE('h_f08'),
        k: 'f',
        skin: srgb('#8f5b3b'),
        shirt: srgb('#2f7fb8'),
        tunic: srgb('#2f7fb8'),
        pant: srgb('#23283a'),
        size: 0.92,
        age: 0.05,
        g: [],
      }),
    },
    mahadev: {
      name: ['Mahadev', 'महादेव', 'महादेव'],
      full: ['Mahadev, watchman', 'महादेव, चौकीदार', 'महादेव, पहारेकरी'],
      col: '#b7c4d6',
      f0: 108,
      rate: 4.4,
      tract: 0.97,
      grit: 0.4,
      talk: 'talk1',
      listen: 'listen',
      idle: 'wait',
      pace: 0.95,
      seed: 257,
      wear: () => ({
        ty: 'police',
        head: FACE('h_a15'),
        k: 'm',
        skin: srgb('#7d4d31'),
        shirt: srgb('#6d8296'),
        pant: srgb('#23283a'),
        size: 0.98,
        age: 0.6,
        g: [],
      }),
    },
  });
  void sr;

  /* ---------- crates of slats, each with something else in it ---------- */
  const crate = (g, k) => {
    const X = 0.21,
      Z = 0.165,
      H = 0.19,
      Q = RNG({ aub: 11, oni: 12, tom: 13, chi: 14 }[k]);
    g.mat(K.wood, 0xb48f5e, 0.8);
    g.box(-X, 0, -Z, X, 0.014, Z);
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * X - 0.014, 0, z * Z - 0.014, x * X + 0.014, H, z * Z + 0.014);
    for (const y of [0.03, 0.115]) {
      for (const z of [-1, 1]) g.box(-X, y, z * Z - 0.006, X, y + 0.06, z * Z + 0.006);
      for (const x of [-1, 1]) g.box(x * X - 0.006, y, -Z, x * X + 0.006, y + 0.06, Z);
    }
    const C = {
      aub: [0x3a2148, 0x4a2a58, 0x2f1a3c],
      oni: [0xa8596b, 0xb96f6a, 0x96485c],
      tom: [0xc2311d, 0xcf4a24, 0xb0261b],
      chi: [0x3f7d2a, 0x4f8f34, 0x356b25],
    }[k];
    /* what lies deeper down */
    g.mat(K.plain, C[2], 0.9);
    g.box(-X + 0.012, 0.014, -Z + 0.012, X - 0.012, 0.132, Z - 0.012);
    if (k === 'chi') {
      for (let i = 0; i < 74; i++) {
        g.mat(K.plain, C[i % 3], 0.35);
        const a = Q() * TAU,
          x = Q.r(-X + 0.05, X - 0.05),
          z = Q.r(-Z + 0.04, Z - 0.04),
          y = 0.15 + Q() * 0.055 * (1 - (x / X) ** 2),
          l = Q.r(0.03, 0.045);
        g.tube(
          [
            [x - Math.cos(a) * l, y, z - Math.sin(a) * l],
            [x, y + 0.008, z],
            [x + Math.cos(a) * l, y + Q.r(-0.01, 0.012), z + Math.sin(a) * l],
          ],
          0.0058,
          4,
          0.002,
        );
      }
      return;
    }
    const n = k === 'aub' ? 15 : 28,
      r = k === 'aub' ? 0.036 : 0.031;
    for (let i = 0; i < n; i++) {
      g.mat(K.plain, C[i % 3], k === 'oni' ? 0.6 : 0.24);
      const w = k === 'aub' ? 5 : 7,
        x = -X + 0.045 + ((i % w) + 0.5) * ((2 * X - 0.09) / w) + Q.r(-0.008, 0.008),
        z = -Z + 0.04 + (Math.floor(i / w) + 0.5) * ((2 * Z - 0.08) / Math.ceil(n / w)) + Q.r(-0.008, 0.008),
        y = 0.145 + 0.045 * (1 - (x / X) ** 2) * (1 - (z / Z) ** 2);
      g.lathe(
        x,
        z,
        k === 'aub'
          ? [
              [0.001, y - 0.03],
              [r * 0.9, y - 0.012],
              [r, y + 0.014],
              [r * 0.7, y + 0.05],
              [r * 0.3, y + 0.068],
              [0.001, y + 0.07],
            ]
          : [
              [0.001, y - r],
              [r * 0.8, y - r * 0.6],
              [r, y],
              [r * 0.82, y + r * 0.58],
              [r * 0.3, y + r * (k === 'oni' ? 1.02 : 0.86)],
              [0.001, y + r * (k === 'oni' ? 1.3 : 0.82)],
            ],
        8,
      );
      if (k !== 'oni') {
        g.mat(K.plain, 0x4c7a34, 0.6);
        const t = y + (k === 'aub' ? 0.066 : r * 0.8);
        for (let j = 0; j < 4; j++)
          g.tube(
            [
              [x, t, z],
              [x + Math.cos(j * 1.6) * r * 0.5, t - 0.004, z + Math.sin(j * 1.6) * r * 0.5],
            ],
            0.004,
            3,
            0.001,
          );
      }
    }
  };
  for (const k in M04.slot) CINE.prop['cr_' + k] = { pose: 'tray', up: 1, two: 1, g: g => crate(g, k) };

  /* ---------- a vegetable seller's cart: boards on four bicycle wheels, the old blue of Chandan Lane, a plate with its number. full = also the roof, the scales, the lamp ---------- */
  const cart = (g, full) => {
    const IRON = [K.metal, 0x3a3d40, 0.5, 0.7],
      WOOD = [K.wood, 0x9a7c58, 0.75],
      BLUE = [K.paint, 0x2f6f92, 0.5];
    for (const x of [-0.62, 0.62]) {
      g.mat(...IRON);
      g.tube(
        [
          [x, 0.3, -0.52],
          [x, 0.3, 0.52],
        ],
        0.017,
        6,
      );
      for (const z of [-0.52, 0.52]) {
        const ring = r => Array.from({ length: 21 }, (_, i) => [x + Math.cos((i / 20) * TAU) * r, 0.3 + Math.sin((i / 20) * TAU) * r, z]);
        g.mat(K.rubber ?? K.plain, 0x1f1d1b, 0.85);
        g.tube(ring(0.28), 0.019, 5);
        g.mat(...IRON);
        g.tube(ring(0.256), 0.008, 4);
        for (let i = 0; i < 12; i++)
          g.tube(
            [
              [x, 0.3, z],
              [x + Math.cos((i / 12) * TAU) * 0.255, 0.3 + Math.sin((i / 12) * TAU) * 0.255, z],
            ],
            0.0035,
            3,
          );
        g.lathe(
          x,
          z,
          [
            [0.001, 0.27],
            [0.03, 0.272],
            [0.03, 0.328],
            [0.001, 0.33],
          ],
          8,
        );
      }
    }
    g.mat(K.wood, 0x7a5f42, 0.8);
    for (const x of [-0.62, 0.62]) for (const z of [-0.4, 0.4]) g.box(x - 0.035, 0.29, z - 0.03, x + 0.035, 0.72, z + 0.03);
    for (const z of [-0.4, 0.4]) g.box(-0.98, 0.7, z - 0.035, 0.98, 0.78, z + 0.035);
    g.mat(...WOOD);
    for (let i = 0; i < 8; i++) g.box(-0.96, 0.78, -0.54 + i * 0.135 + 0.004, 0.96, 0.805, -0.54 + (i + 1) * 0.135 - 0.004);
    for (const z of [-0.36, 0.36])
      g.tube(
        [
          [-0.95, 0.76, z],
          [-1.34, 0.9, z],
        ],
        0.021,
        6,
      );
    g.tube(
      [
        [-1.34, 0.9, -0.4],
        [-1.34, 0.9, 0.4],
      ],
      0.02,
      6,
    );
    g.mat(...BLUE);
    for (const z of [-0.55, 0.55]) g.box(-0.97, 0.79, z - 0.011, 0.97, 0.89, z + 0.011);
    for (const x of [-0.97, 0.97]) g.box(x - 0.011, 0.79, -0.55, x + 0.011, 0.89, 0.55);
    /* the plate: 22 */
    g.box(-0.2, 0.49, 0.552, 0.2, 0.775, 0.566);
    g.mat(K.paint, 0xf2ead2, 0.5);
    for (const x of [-0.15, 0.02])
      for (const [a, b, c, d] of [
        [0, 0.17, 0.13, 0.2],
        [0.1, 0.1, 0.13, 0.2],
        [0, 0.085, 0.13, 0.115],
        [0, 0, 0.03, 0.1],
        [0, 0, 0.13, 0.03],
      ])
        g.box(x + a, 0.532 + b, 0.566, x + c, 0.532 + d, 0.57);
    if (!full) return;
    /* four poles, a patched sheet over them that sags where last week's rain stood */
    g.mat(K.wood, 0xb79a5e, 0.7);
    for (const x of [-0.93, 0.93])
      for (const z of [-0.5, 0.5])
        g.tube(
          [
            [x, 0.6, z],
            [x, z > 0 ? 2.2 : 2.02, z],
          ],
          0.017,
          6,
        );
    for (const z of [-0.5, 0.5])
      g.tube(
        [
          [-1.05, z > 0 ? 2.2 : 2.02, z],
          [1.05, z > 0 ? 2.2 : 2.02, z],
        ],
        0.014,
        5,
      );
    g.mat(K.tarp, 0x3f7aa6, 0.85);
    g.sheet(
      12,
      8,
      (u, v) => [
        lerp(-1.14, 1.14, u),
        lerp(2.0, 2.27, v) - 0.11 * Math.sin(u * PI) * Math.sin(v * PI) - 0.02 * Math.sin(u * 19),
        lerp(-0.72, 0.86, v),
        1 - 0.1 * Math.sin(u * 23 + v * 6),
        0,
      ],
      (u, v) => [u * 2, v * 1.5],
      { back: true },
    );
    /* scales with two pans */
    g.mat(K.brass ?? K.metal, 0xb9974a, 0.35, 0.85);
    g.tube(
      [
        [0.8, 0.8, -0.34],
        [0.8, 1.6, -0.34],
      ],
      0.011,
      6,
    );
    g.tube(
      [
        [0.5, 1.57, -0.34],
        [0.8, 1.6, -0.34],
        [1.1, 1.56, -0.34],
      ],
      0.009,
      5,
    );
    for (const [x, y] of [
      [0.5, 1.57],
      [1.1, 1.56],
    ]) {
      g.lathe(
        x,
        -0.34,
        [
          [0.001, y - 0.43],
          [0.09, y - 0.42],
          [0.125, y - 0.385],
          [0.12, y - 0.385],
          [0.085, y - 0.412],
          [0.001, y - 0.42],
        ],
        14,
      );
      for (let i = 0; i < 3; i++)
        g.tube(
          [
            [x, y, -0.34],
            [x + Math.cos(i * 2.1) * 0.12, y - 0.385, -0.34 + Math.sin(i * 2.1) * 0.12],
          ],
          0.002,
          3,
        );
    }
    /* coriander in a tub, a pile of old paper to wrap things in, a lamp on its wire */
    g.mat(K.galv ?? K.metal, 0x9aa3a6, 0.4, 0.6);
    g.lathe(
      -0.74,
      -0.32,
      [
        [0.1, 0.81],
        [0.13, 0.96],
        [0.122, 0.96],
        [0.095, 0.83],
        [0.001, 0.83],
      ],
      14,
    );
    const Q = RNG(22);
    for (let i = 0; i < 46; i++) {
      g.mat(K.plain, [0x3f7a2f, 0x4d8a38, 0x356a28][i % 3], 0.7);
      const a = Q() * TAU,
        r = Math.sqrt(Q()) * 0.1;
      g.tube(
        [
          [-0.74 + Math.cos(a) * r * 0.7, 0.92, -0.32 + Math.sin(a) * r * 0.7],
          [-0.74 + Math.cos(a) * r * 1.5, 1.02 + Q() * 0.08, -0.32 + Math.sin(a) * r * 1.5],
        ],
        0.006,
        3,
        0.011,
      );
    }
    g.mat(K.paper ?? K.plain, 0xd9d2bf, 0.9);
    for (let i = 0; i < 6; i++)
      g.box(-0.42 + i * 0.004, 0.806 + i * 0.006, -0.46 - i * 0.003, -0.12 + i * 0.004, 0.811 + i * 0.006, -0.24 - i * 0.003);
    g.mat(...IRON);
    g.tube(
      [
        [0, 2.1, 0.1],
        [0, 1.86, 0.1],
      ],
      0.004,
      3,
    );
    g.mat(K.plain, 0xffefcf, 0.3, 0, 0.9);
    g.lathe(
      0,
      0.1,
      [
        [0.001, 1.79],
        [0.022, 1.8],
        [0.03, 1.825],
        [0.022, 1.85],
        [0.01, 1.865],
        [0.001, 1.866],
      ],
      10,
    );
  };
  CINE.prop.cart22 = { up: 1, g: g => cart(g, false) };
  CINE.prop.stall22 = { up: 1, g: g => cart(g, true) };

  /* the ground it stands on is only in the way while it stands there */
  const [x, z] = GRJ.w(...M04.at);
  M04.solid = addSolid(x, z, 1.0, 0.58, GRJ.yaw, CURB + 1.1);
  SOLID.h[M04.solid] = -9;

  /* ---------- from then on they are part of the street ---------- */
  const day = (a, b) => DAY.h > a && DAY.h < b,
    by = (id, W, more) => () => [W[CANON.picked('m04.' + id)] || more[0], ...more];
  neighbour({
    id: 'lata',
    since: 'M04',
    at: () => [...GRJ.w(M04.at[0] + 0.1, M04.at[1] - 1.02), GRJ.yaw],
    ok: () => day(7.5, 20.7),
    says: () => [
      [
        'Thirty a kilo. For you thirty as well. We are a business now.',
        'तीस रुपये किलो। आपके लिए भी तीस। अब हम धंधा करते हैं।',
        'तीस रुपये किलो. तुमच्यासाठीही तीस. आता आपण धंदा करतोय.',
      ],
      [
        'Stall twenty-two is open. Write that on your list, whoever has one.',
        'ठेला नंबर बाईस खुला है। जिसके पास लिस्ट हो, लिख ले।',
        'टपरी नंबर बावीस उघडी आहे. ज्याच्याकडे यादी असेल, त्याने लिहून घ्या.',
      ],
      ['The soft tomatoes are for the captain. Do not touch.', 'नरम टमाटर कप्तान के हैं। हाथ मत लगाना।', 'मऊ टोमॅटो कॅप्टनचे आहेत. हात लावू नका.'],
    ],
  });
  neighbour({
    id: 'mhatre',
    since: 'M04',
    at: () => M04.spot('mhatre'),
    ok: () => day(9, 17.5),
    says: by(
      'mhatre',
      {
        asked: [
          'Thirty-one letters. Still thirty-one. I count them every evening.',
          'इकत्तीस चिट्ठियाँ। अब भी इकत्तीस। रोज़ शाम को गिनता हूँ।',
          'एकतीस पत्रं. अजूनही एकतीस. रोज संध्याकाळी मोजतो.',
        ],
        help: [
          'Twenty-nine. Two have found their hand. One of them cried. The other one paid the postage.',
          'उनतीस। दो को उनका हाथ मिल गया। एक रोया। दूसरे ने टिकट के पैसे दिए।',
          'एकोणतीस. दोघांना त्यांचा हात मिळाला. एक रडला. दुसऱ्याने तिकिटाचे पैसे दिले.',
        ],
        stamp: [
          'Nothing to sign today. But I have kept the pen ready.',
          'आज दस्तख़त के लिए कुछ नहीं। पर पेन तैयार रखा है।',
          'आज सहीसाठी काही नाही. पण पेन तयार ठेवलंय.',
        ],
      },
      [
        [
          'A street does not end because somebody takes the sign down.',
          'बोर्ड उतार देने से गली ख़त्म नहीं होती।',
          'पाटी काढली म्हणून गल्ली संपत नाही.',
        ],
      ],
    ),
  });
  neighbour({
    id: 'hamid',
    since: 'M04',
    at: () => M04.spot('hamid'),
    ok: () => day(6, 19),
    says: by(
      'hamid',
      {
        bread: [
          'Lata came at four. As always. Bread is bread.',
          'लता चार बजे आई थी। हमेशा की तरह। पाव तो पाव है।',
          'लता चार वाजता आली होती. नेहमीसारखी. पाव तो पाव.',
        ],
        fan: [
          'Listen. Do you hear it? ... Exactly. Nothing. My wife slept till six.',
          'सुन। कुछ सुनाई दिया? ... वही तो। कुछ नहीं। बीवी छह बजे तक सोई।',
          'ऐक. काही ऐकू आलं? ... तेच तर. काहीच नाही. बायको सहापर्यंत झोपली.',
        ],
        paid: ['Purse in the pocket, son of Suresh.', 'बटुआ अंदर, सुरेश के बेटे।', 'पाकीट आत, सुरेशच्या मुला.'],
      },
      [
        [
          'At five in the morning I see everything. Nobody ever asks the baker.',
          'सुबह पाँच बजे मैं सब देखता हूँ। बेकरी वाले से कोई पूछता ही नहीं।',
          'पहाटे पाचला मी सगळं बघतो. बेकरीवाल्याला कोणी विचारतच नाही.',
        ],
      ],
    ),
  });
  neighbour({
    id: 'pinky',
    since: 'M04',
    at: () => M04.spot('pinky'),
    ok: () => day(7, 9.5) || day(16.5, 19),
    says: by(
      'pinky',
      {
        tin: [
          'It rings! Four hundred and twelve, and no fight since Thursday.',
          'बजता है! चार सौ बारह, और गुरुवार से एक भी झगड़ा नहीं।',
          'वाजतो! चारशे बारा, आणि गुरुवारपासून एकही भांडण नाही.',
        ],
        declared: ['We declared. We lost. It was worth it.', 'पारी घोषित की। हार गए। मज़ा आ गया।', 'डाव घोषित केला. हरलो. मजा आली.'],
        lata: [
          'We play without stumps now. Nobody is ever out. It takes longer.',
          'अब बिना स्टंप के खेलते हैं। कोई आउट ही नहीं होता। टाइम ज़्यादा लगता है।',
          'आता स्टंपशिवाय खेळतो. कोणीच आउट होत नाही. वेळ जास्त लागतो.',
        ],
      },
      [['Can you bowl? No? Then you are the umpire.', 'बॉलिंग आती है? नहीं? तो आप अंपायर।', 'बॉलिंग येते? नाही? मग तुम्ही अंपायर.']],
    ),
  });
  neighbour({
    id: 'mahadev',
    since: 'M04',
    at: () => M04.spot('mahadev'),
    ok: () => day(8, 20),
    says: by(
      'mahadev',
      {
        logic: ['Still nothing here. I have counted it twice.', 'अब भी यहाँ कुछ नहीं। दो बार गिन चुका हूँ।', 'अजूनही इथे काही नाही. दोनदा मोजलं.'],
        tea: [
          'Two glasses on the book of Rathod. The second one I drank slowly.',
          'राठौड़ के खाते में दो गिलास। दूसरा मैंने धीरे-धीरे पिया।',
          'राठोडच्या खात्यावर दोन ग्लास. दुसरा मी हळूहळू प्यायलो.',
        ],
        window: [
          'Which window was it? ... When I walk round now, I look at that corner.',
          'कौन सी खिड़की थी? ... अब चक्कर लगाता हूँ, तो उस कोने को देख लेता हूँ।',
          'कोणती खिडकी होती? ... आता फेरी मारताना त्या कोपऱ्याकडे बघतो.',
        ],
      },
      [['The shoes are the company’s. The feet are my own.', 'जूते कंपनी के हैं। पैर मेरे अपने।', 'बूट कंपनीचे आहेत. पाय माझे स्वतःचे.']],
    ),
  });
});
/* the cart, what lies on it, what still lies in the lanes, and what stands on Rani's roof */
const _m4q = new THREE.Quaternion(),
  _m4e = new THREE.Euler();
HOOK.draw.push(() => {
  const c = M04.c,
    on = M04.on();
  if (M04.solid !== undefined) SOLID.h[M04.solid] = on ? CURB + 1.1 : -9;
  if (!on) return;
  const [x, z] = GRJ.w(...M04.at);
  if (hyp(camera.position.x - x, camera.position.z - z) < 90) {
    const full = !M04.show || M04.show > 1,
      sn = Math.sin(GRJ.yaw),
      cs = Math.cos(GRJ.yaw);
    _m4q.setFromAxisAngle(YAX, GRJ.yaw);
    CINE.show(full ? 'stall22' : 'cart22', x, CURB, z, _m4q);
    /* the crates lean towards the customers */
    _m4q.setFromEuler(_m4e.set(0.2, GRJ.yaw, 0, 'YXZ'));
    for (const k in M04.slot)
      if (full || (c && c.cart.includes(k)))
        CINE.show('cr_' + k, x + cs * M04.slot[k] + sn * 0.3, CURB + 0.86, z - sn * M04.slot[k] + cs * 0.3, _m4q);
  }
  if (!c) return;
  for (const id of M04.ids) {
    if (!c.who[id]) continue;
    const k = M04.WHO[id][1];
    if (c.cart.includes(k) || c.roof.includes(k) || c.hands === k) continue;
    const [a, b] = M04.lies(id);
    if (hyp(PL.x - a, PL.z - b) > 90) continue;
    _m4q.setFromAxisAngle(YAX, M04.spot(id)[2] + 0.3);
    CINE.show('cr_' + k, a, Math.max(0, groundAt(a, b, 0.5)), b, _m4q);
  }
  const v = c.v;
  if (v && c.roof.length && VEHS.includes(v)) {
    _m4q.setFromEuler(_m4e.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ'));
    c.roof.forEach((k, i) => {
      const lx = i & 1 ? 0.25 : -0.25,
        lz = -0.42 + (i >> 1) * 0.4,
        q = toWorld(v, lx, lz);
      CINE.show('cr_' + k, q[0], v.y + vehTop(v, lx, lz) + 0.01, q[1], _m4q);
    });
  }
});

/* ---------- the four of them. talk() = what is said, ask = his three answers: [key, words, a hint, what comes back] ---------- */
M04.say = {
  mhatre: {
    k: 6,
    first: [
      [
        'mhatre',
        [
          'Aubergines. No sender, no stamp. By the rules they stay with me for fourteen days.',
          'बैंगन। न भेजने वाला, न टिकट। नियम से चौदह दिन मेरे पास रहेंगे।',
          'वांगी. पाठवणारा नाही, तिकीट नाही. नियमाने चौदा दिवस माझ्याकडे राहणार.',
        ],
      ],
      ['raghu', ['They belong to stall twenty-two. Chandan Lane.', 'बाईस नंबर ठेले के हैं। चंदन गली।', 'बावीस नंबर टपरीची आहेत. चंदन गल्ली.'], 0.5],
      [
        'mhatre',
        [
          'They gave me a new list of streets. That lane is not on it. ... I have thirty-one letters for it in this bag.',
          'गलियों की नई लिस्ट दी है। वो गली उसमें नहीं है। ... इस थैले में उसकी इकत्तीस चिट्ठियाँ हैं।',
          'गल्ल्यांची नवी यादी दिलीय. ती गल्ली त्यात नाही. ... या पिशवीत तिची एकतीस पत्रं आहेत.',
        ],
        0.9,
      ],
    ],
    ask: [
      [
        'asked',
        ['Why do you still carry them?', 'फिर भी साथ लेकर घूमते हैं?', 'तरीही सोबत घेऊन फिरता?'],
        [
          [
            'mhatre',
            [
              'The lane has moved out. The people have not. One day somebody will ask.',
              'गली चली गई है। लोग नहीं। किसी दिन कोई तो पूछेगा।',
              'गल्ली गेलीय. माणसं नाही. एक दिवस कोणीतरी विचारेल.',
            ],
            1.0,
          ],
          [
            'mhatre',
            [
              'And now take the aubergines. The rules have seen nothing.',
              'और अब बैंगन ले जाइए। नियम ने कुछ नहीं देखा।',
              'आणि आता वांगी घेऊन जा. नियमांनी काही बघितलं नाही.',
            ],
            0.4,
          ],
        ],
      ],
      [
        'help',
        ['Come by. We will look for the people together.', 'आते रहिए। लोगों को मिलके ढूँढेंगे।', 'येत जा. माणसं मिळून शोधू.'],
        [
          [
            'mhatre',
            [
              'A letter I only give into a hand. ... But two look better than one. Take the aubergines.',
              'चिट्ठी मैं हाथ में ही देता हूँ। ... पर दो लोग ढूँढें तो अच्छा है। बैंगन ले जाइए।',
              'पत्र मी फक्त हातातच देतो. ... पण दोघांनी शोधलं तर बरं. वांगी घेऊन जा.',
            ],
            0.8,
          ],
        ],
      ],
      [
        'stamp',
        ['Then put a stamp on them. I will deliver them.', 'तो मुहर लगा दीजिए। पहुँचा मैं दूँगा।', 'मग शिक्का मारा. पोचवतो मी.'],
        [['mhatre', ['... Registered. Sign here.', '... रजिस्टर्ड। यहाँ दस्तख़त।', '... रजिस्टर्ड. इथे सही.'], 0.8, 'thud']],
      ],
    ],
  },
  pinky: {
    k: 5,
    first: [
      ['pinky', ['Stop! Not one step! That is the wicket.', 'रुको! एक क़दम नहीं! वो स्टंप है।', 'थांबा! एक पाऊल नाही! तो स्टंप आहे.']],
      ['raghu', ['That is a crate of onions.', 'वो प्याज़ की क्रेट है।', 'ती कांद्याची क्रेट आहे.'], 0.3],
      [
        'pinky',
        [
          'It is a crate of onions that has not been out since six o’clock.',
          'ये प्याज़ की वो क्रेट है जो छह बजे से आउट नहीं हुई।',
          'ही कांद्याची ती क्रेट आहे, जी सहापासून आउट झालेली नाही.',
        ],
        0.6,
      ],
    ],
    ask: [
      [
        'tin',
        [
          'I have an old oil tin in the garage. It rings when it is hit.',
          'गैरेज में तेल का पुराना डिब्बा है। गेंद लगे तो बजता है।',
          'गॅरेजमध्ये तेलाचा जुना डबा आहे. बॉल लागला की वाजतो.',
        ],
        [
          [
            'pinky',
            [
              'It rings? Then nobody can lie about it! ... Change of wicket!',
              'बजता है? फिर तो कोई झूठ नहीं बोल सकता! ... स्टंप बदलो!',
              'वाजतो? मग कोणी खोटं बोलू शकत नाही! ... स्टंप बदला!',
            ],
            0.6,
          ],
        ],
      ],
      [
        'declared',
        ['Who is batting?', 'बैटिंग किसकी है?', 'बॅटिंग कोणाची?'],
        [
          ['pinky', ['Me. Since Monday.', 'मेरी। सोमवार से।', 'माझी. सोमवारपासून.'], 0.3],
          [
            'raghu',
            [
              'Then declare, captain. One has to know when.',
              'तो पारी घोषित करो, कप्तान। पता होना चाहिए, कब।',
              'मग डाव घोषित कर, कॅप्टन. कधी, ते कळलं पाहिजे.',
            ],
            0.7,
          ],
          ['pinky', ['... Declared. At four hundred and eleven.', '... घोषित। चार सौ ग्यारह पर।', '... घोषित. चारशे अकरावर.'], 0.6],
        ],
      ],
      [
        'lata',
        ['Lata has not sold one onion today.', 'लता ने आज एक भी प्याज़ नहीं बेचा।', 'लताने आज एकही कांदा विकला नाही.'],
        [
          [
            'pinky',
            [
              'It is Lata tai’s? She gives us the soft tomatoes. For the umpire.',
              'लता ताई की है? वो हमें नरम टमाटर देती हैं। अंपायर के लिए।',
              'लता ताईंची आहे? त्या आम्हाला मऊ टोमॅटो देतात. अंपायरसाठी.',
            ],
            0.4,
          ],
          ['pinky', ['Take it. We play without.', 'ले जाओ। हम बिना स्टंप के खेलेंगे।', 'घेऊन जा. आम्ही स्टंपशिवाय खेळू.'], 0.5],
        ],
      ],
    ],
  },
  hamid: {
    k: 6,
    first: [
      [
        'hamid',
        [
          'Tomatoes! Forty a kilo! Fresh from the truck!',
          'टमाटर! चालीस रुपये किलो! ट्रक से ताज़ा उतरे!',
          'टोमॅटो! चाळीस रुपये किलो! ट्रकमधून ताजे उतरलेले!',
        ],
      ],
      ['raghu', ['Since when does a bakery sell tomatoes?', 'बेकरी में टमाटर कब से मिलने लगे?', 'बेकरीत टोमॅटो कधीपासून मिळायला लागले?'], 0.3],
      [
        'hamid',
        [
          'Since five o’clock. They fell before my door. What falls before my door is my daily bread.',
          'पाँच बजे से। मेरे दरवाज़े पे गिरे। मेरे दरवाज़े पे जो गिरे, वो मेरी रोज़ी।',
          'पाच वाजल्यापासून. माझ्या दारात पडले. माझ्या दारात जे पडतं, ती माझी रोजी.',
        ],
        0.6,
      ],
    ],
    ask: [
      [
        'fan',
        [
          'What does your oven fan say? One hears it from the corner.',
          'आपकी भट्ठी का पंखा क्या कहता है? नुक्कड़ तक सुनाई देता है।',
          'तुमच्या भट्टीचा पंखा काय म्हणतो? नाक्यापर्यंत ऐकू येतो.',
        ],
        [
          ['hamid', ['It says: Rathod is closed.', 'कहता है: राठौड़ बंद है।', 'म्हणतो: राठोड बंद आहे.'], 0.5],
          ['raghu', ['Rathod is open. Tomorrow at ten.', 'राठौड़ खुला है। कल दस बजे।', 'राठोड उघडं आहे. उद्या दहाला.'], 0.7],
          [
            'hamid',
            ['... Take the tomatoes. Before I raise the price.', '... टमाटर ले जा। दाम बढ़ाने से पहले।', '... टोमॅटो घेऊन जा. भाव वाढवायच्या आधी.'],
            0.5,
          ],
        ],
      ],
      [
        'bread',
        [
          'They are Lata’s. She has bought your bread for eleven years.',
          'लता के हैं। ग्यारह साल से पाव आपसे ही लेती है।',
          'लताचे आहेत. अकरा वर्षं पाव तुमच्याकडूनच घेते.',
        ],
        [
          [
            'hamid',
            [
              'Twelve. The first year on credit. ... Take them.',
              'बारह। पहला साल उधारी पे। ... ले जा।',
              'बारा. पहिलं वर्ष उधारीवर. ... घेऊन जा.',
            ],
            0.9,
          ],
        ],
      ],
      [
        'paid',
        ['Forty a kilo. Here is the money.', 'चालीस रुपये किलो। ये लीजिए।', 'चाळीस रुपये किलो. हे घ्या.'],
        [
          [
            'hamid',
            [
              'Put that away. I only wanted to see whose son you are. He also reached for his purse first.',
              'रख इसे। देखना था, किसका बेटा है। वो भी पहले जेब में हाथ डालता था।',
              'ठेव ते. बघायचं होतं, कोणाचा मुलगा आहेस. तोही आधी खिशात हात घालायचा.',
            ],
            1.0,
          ],
        ],
      ],
    ],
  },
  mahadev: {
    k: 6,
    first: [
      [
        'mahadev',
        ['There is nothing here. I am guarding it.', 'यहाँ कुछ नहीं है। मैं उसी की रखवाली कर रहा हूँ।', 'इथे काहीही नाही. मी त्याचीच राखण करतोय.'],
      ],
      ['raghu', ['Beside you stands a crate of chillies.', 'आपके पास मिर्ची की क्रेट रखी है।', 'तुमच्याशेजारी मिरच्यांची क्रेट आहे.'], 0.3],
      [
        'mahadev',
        [
          'It stands on the land. And on this land there has never been anything. I have it in writing.',
          'वो ज़मीन पे रखी है। और इस ज़मीन पे कभी कुछ था ही नहीं। लिखा हुआ है मेरे पास।',
          'ती जागेवर आहे. आणि या जागेवर कधीच काही नव्हतं. लेखी आहे माझ्याकडे.',
        ],
        0.9,
      ],
    ],
    ask: [
      [
        'tea',
        ['When did you last have tea, kaka?', 'आख़िरी बार चाय कब पी, काका?', 'शेवटचा चहा कधी घेतलात, काका?'],
        [
          [
            'mahadev',
            [
              'At gate two? Never. The tea stops at gate one.',
              'गेट दो पे? कभी नहीं। चाय गेट एक पे रुक जाती है।',
              'गेट दोनवर? कधीच नाही. चहा गेट एकवरच थांबतो.',
            ],
            0.5,
          ],
          [
            'raghu',
            [
              'Sunanda Tai pours until nine. Say it goes on the book of Rathod.',
              'सुनंदा ताई नौ बजे तक पिलाती हैं। कहना, राठौड़ के खाते में।',
              'सुनंदा ताई नऊपर्यंत देतात. सांगा, राठोडच्या खात्यावर.',
            ],
            0.9,
          ],
          [
            'mahadev',
            [
              '... I see no crate. Where did you say it was not?',
              '... मुझे कोई क्रेट नहीं दिख रही। कहाँ नहीं है, कहा आपने?',
              '... मला कुठलीच क्रेट दिसत नाही. कुठे नाहीये म्हणालात?',
            ],
            0.4,
          ],
        ],
      ],
      [
        'logic',
        ['Then nobody will miss it.', 'तो किसी को उसकी कमी भी नहीं खलेगी।', 'मग कोणाला तिची उणीवही भासणार नाही.'],
        [
          [
            'mahadev',
            [
              '... That is correct. I shall look at the crane for a while.',
              '... ये तो सही है। मैं ज़रा क्रेन देख लेता हूँ।',
              '... बरोबर आहे. मी जरा क्रेन बघतो.',
            ],
            0.8,
          ],
        ],
      ],
      [
        'window',
        [
          'I broke a window in there when I was nine.',
          'नौ साल का था, तब इसी के अंदर एक काँच तोड़ा था।',
          'नऊ वर्षांचा होतो, तेव्हा इथेच आत एक काच फोडली होती.',
        ],
        [
          [
            'mahadev',
            [
              'I come from such a place as well. Another town. The same fence.',
              'मैं भी ऐसी ही जगह से हूँ। शहर दूसरा। फ़ेंस यही।',
              'मीही अशाच जागेतून आलोय. शहर वेगळं. कुंपण हेच.',
            ],
            1.0,
          ],
          ['mahadev', ['Take it. And mind the nail.', 'ले जाओ। और कील से बचके।', 'घेऊन जा. आणि खिळ्याला जप.'], 0.4],
        ],
      ],
    ],
  },
};
for (const id of M04.ids) {
  SCN['M04_' + id] = {
    /* whoever skips it is still asked */
    firm: 1,
    place(S, c) {
      const [x, z, yaw] = M04.spot(id),
        F = spotAt(x, z, yaw);
      S.sky({ h: 8.7, rain: 0 });
      S.go(x, z);
      S.set(x, z, 4.5);
      const h = S.hero(...F(0.3, 1.5), yaw + PI),
        a = c && c.who && c.who[id] && CINE.all.has(c.who[id]) ? S.use(id, c.who[id]) : S.cast(id, x, z, yaw);
      a.anim = null;
      a.put(x, z, yaw);
      a.look = h.look = undefined;
      S.side = id === 'hamid' ? -1 : 1;
      S.F = F;
    },
    *run(S, c) {
      const r = S.A.raghu,
        a = S.A[id],
        T = M04.say[id],
        F = S.F,
        q = M04.lies(id);
      const speak = function* (L) {
        for (const [who, t, gap, sfx] of L) {
          if (sfx) SFX(sfx);
          yield* S.say(who, t, { to: who === id ? 'raghu' : id, gap: gap ?? 0.35 });
        }
      };
      a.look = undefined;
      S.cut(
        S.wide(atH(F(2.9, 3.4), CURB + 1.5), atH(F(0.2, 0.4), CURB + 1.15), {
          p2: atH(F(2.5, 3.0), CURB + 1.5),
          d: 6,
          fov: 38,
          see: [a],
          name: id,
        }),
      );
      yield 1.0;
      yield* speak(T.first.slice(0, 2));
      a.look = [q[0], CURB + 0.2, q[1]];
      yield 0.5;
      a.look = undefined;
      yield* speak(T.first.slice(2));
      S.cut(S.close(r, a, {}));
      const p = yield* S.choose(
          id,
          ['What do you say?', 'क्या कहेंगे?', 'काय म्हणाल?'],
          T.ask.map(o => [o[0], o[1]]),
          { t: 24 },
        ),
        o = T.ask.find(e => e[0] === p) || T.ask[0];
      yield* S.say('raghu', o[1], { to: id, k: 'close', gap: 0.5 });
      yield* speak(o[2]);
      /* he bends down for it */
      r.turn({ x: q[0], z: q[1] });
      r.g('take', { d: 1.5 });
      yield 0.9;
      SFX('thud');
      void c;
    },
    end(S, c) {
      const p = (S.pick && S.pick[id]) || (window.PICK && window.PICK[id]) || M04.say[id].ask[0][0];
      CANON.pick('m04.' + id, p);
      CANON.add(id, M04.say[id].k, p);
      CANON.add('trust.workshop', 1, 'a crate from ' + id);
      if (id === 'mhatre') CANON.know('address', 'post');
      const [x, z, yaw] = M04.spot(id),
        h = spotAt(x, z, yaw)(0.75, 1.25),
        a = c && c.who && c.who[id];
      if (a && CINE.all.has(a)) {
        a.look = undefined;
        a.put(x, z, yaw);
      }
      placePlayer(h[0], h[1], yaw + 0.3);
    },
  };
}

SCN.M04_open = {
  place(S) {
    S.sky({ h: 8.2, rain: 0 });
    const q = GRJ.at('tapri'),
      t = GRJ.at('tai');
    S.go(q[0], q[2]);
    S.set(q[0], q[2], 6);
    S.hero(q[0], q[2], q[3], q[1]).hold('R', 'glass');
    S.cast('tai', t[0], t[2], t[3]).hold('R', 'kettle', 'low');
    S.cast('lata', ...GRJ.w(-3.05, 3.7), GRJ.yaw - 2.3);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      l = S.A.lata,
      t = S.A.tai,
      p = (a, y, b) => GRJ.p(a, y, b);
    r.turn(l);
    r.look = l;
    S.cut(
      S.wide(p(-1.2, 1.65, 7.2), p(-4.2, 1.2, 2.8), { p2: p(-1.7, 1.6, 6.5), d: 7, fov: 38, see: [l, r], name: 'Thursday, eight o’clock' }),
    );
    yield 1.4;
    yield* S.say(
      'lata',
      [
        'Stall twenty-two. Eleven years. At five this morning it was gone.',
        'ठेला नंबर बाईस। ग्यारह साल। आज सुबह पाँच बजे, ग़ायब।',
        'टपरी नंबर बावीस. अकरा वर्षं. आज पहाटे पाचला, गायब.',
      ],
      { to: 'raghu', k: 'over', gap: 0.5 },
    );
    yield* S.say('raghu', ['Who takes a vegetable stall?', 'सब्ज़ी का ठेला कौन ले जाता है?', 'भाजीची टपरी कोण घेऊन जातं?'], {
      to: 'lata',
      k: 'close',
    });
    yield* S.say(
      'lata',
      [
        'A truck, and a man with a list. He read it to the end and said: there is no twenty-two.',
        'एक ट्रक, और लिस्ट वाला आदमी। पूरी पढ़ी, फिर बोला: बाईस नंबर है ही नहीं।',
        'एक ट्रक, आणि यादीवाला माणूस. शेवटपर्यंत वाचली, मग म्हणाला: बावीस नंबर नाहीच.',
      ],
      { to: 'raghu', k: 'close', gap: 0.9 },
    );
    t.look = l;
    l.look = t;
    t.g('give', { d: 1.6 });
    yield* S.say('tai', ['Drink.', 'पी।', 'पी.'], { to: 'lata', k: 'over', gap: 0.4 });
    yield* S.say('lata', ['I have no change, Tai.', 'छुट्टे नहीं हैं, ताई।', 'सुट्टे नाहीत, ताई.'], { to: 'tai', k: 'close', gap: 0.4 });
    yield* S.say('tai', ['Did I ask you for money? I asked you to drink.', 'पैसे माँगे मैंने? पीने को कहा है।', 'पैसे मागितले का मी? पी म्हटलं.'], {
      to: 'lata',
      k: 'close',
      gap: 0.8,
    });
    l.look = undefined;
    l.hold('R', 'glass');
    yield* S.say('raghu', ['And the vegetables?', 'और सब्ज़ी?', 'आणि भाजी?'], { to: 'lata', k: 'over' });
    yield* S.say(
      'lata',
      [
        'Four crates. At every corner he put one down. If there is no stall, where should the tomatoes come from.',
        'चार क्रेट। हर मोड़ पे एक उतार दी। ठेला ही नहीं, तो टमाटर कहाँ से आएँगे।',
        'चार क्रेट. प्रत्येक वळणावर एक उतरवली. टपरीच नाही, तर टोमॅटो कुठून येणार.',
      ],
      { to: 'raghu', k: 'close', gap: 0.9 },
    );
    r.hold('R', null);
    SFX('clink');
    yield* S.say(
      'raghu',
      ['Rani likes passengers who do not talk.', 'रानी को चुप रहने वाली सवारी पसंद है।', 'राणीला न बोलणारे प्रवासी आवडतात.'],
      { to: 'lata', k: 'over', gap: 0.8 },
    );
  },
  end(S) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    const [x, z] = GRJ.w(0.4, 4.3);
    placePlayer(x, z, GRJ.yaw + 0.3);
  },
};
SCN.M04_stall = {
  place(S, c) {
    S.sky({ h: 10.05, rain: 0 });
    M04.stage();
    M04.show = 2;
    if (c && c.who) M04.home(c);
    const at = (u, v) => GRJ.w(u, v),
      put = (id, u, v, y) => S.cast(id, ...at(u, v), GRJ.yaw + y);
    S.go(...at(5.2, 1.6));
    S.set(...at(7, 3.6), 6);
    const k = GRJ.at('kerb'),
      v = GAME.taxi;
    if (v && VEHS.includes(v) && !v.loan) S.park(v, k[0], k[2], k[3]);
    S.hero(...at(5.3, 1.75), GRJ.yaw + 1.2);
    put('lata', 7.1, 1.5, 0);
    put('mhatre', 5.95, 3.95, PI - 0.3);
    put('hamid', 7.75, 4.05, PI + 0.1);
    put('pinky', 8.75, 3.6, PI + 0.7);
    put('mahadev', 6.7, 4.75, PI);
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      l = S.A.lata,
      h = S.A.hamid,
      m = S.A.mhatre,
      p = (a, y, b) => GRJ.p(a, y, b);
    S.cut(S.wide(p(3.6, 1.75, 7.6), p(7.0, 1.25, 2.6), { p2: p(4.2, 1.7, 7.0), d: 8, fov: 42, see: [l], name: 'stall 22, ten o’clock' }));
    yield 1.8;
    h.g('point', { d: 1.4 });
    yield* S.say('hamid', ['Tomatoes! Forty a kilo!', 'टमाटर! चालीस रुपये किलो!', 'टोमॅटो! चाळीस रुपये किलो!'], { to: 'lata', stay: 1 });
    yield* S.say('lata', ['Thirty. And you get the soft ones.', 'तीस। और आपको नरम वाले मिलेंगे।', 'तीस. आणि तुम्हाला मऊ मिळतील.'], {
      to: 'hamid',
      k: 'over',
      gap: 0.2,
    });
    yield* S.say('pinky', ['The soft ones are ours!', 'नरम वाले हमारे हैं!', 'मऊ आमचे आहेत!'], { to: 'lata', k: 'close', gap: 0.5 });
    m.look = p(6.9, 0.7, 3.1);
    yield* S.say(
      'mhatre',
      [
        'Stall twenty-two ... care of Rathod Motors. Now I have an address.',
        'ठेला बाईस ... मार्फ़त राठौड़ मोटर्स। अब मेरे पास पता है।',
        'टपरी बावीस ... मार्फत राठोड मोटर्स. आता माझ्याकडे पत्ता आहे.',
      ],
      { to: 'lata', k: 'close', gap: 1.1 },
    );
    l.walk(...GRJ.w(6.3, 1.6), { sp: 0.8 });
    yield* S.until(S.there(l), 2);
    l.turn(r);
    r.turn(l);
    yield* S.say('lata', ['It is not legal here either, is it?', 'यहाँ भी तो क़ानूनी नहीं है, ना?', 'इथेही कायदेशीर नाहीच ना?'], {
      to: 'raghu',
      k: 'over',
      gap: 0.5,
    });
    yield* S.say(
      'raghu',
      [
        'Until the thirtieth nobody can say whose ground this is. So put your cart on it.',
        'तीस तारीख़ तक कोई नहीं कह सकता, ये ज़मीन किसकी है। तो लगा दो ठेला।',
        'तीस तारखेपर्यंत कोणी सांगू शकत नाही, ही जागा कोणाची आहे. मग लावा गाडी.',
      ],
      { to: 'lata', k: 'close', gap: 1.4 },
    );
  },
  end(S, c) {
    M04.show = 2;
    if (c && c.who) M04.home(c);
    const [x, z] = GRJ.w(4.6, 2.2);
    placePlayer(x, z, GRJ.yaw + 0.5);
  },
};
SCN.M04_pen = {
  place(S) {
    S.sky({ h: 20.8, rain: 0 });
    M04.stage(1);
    M04.show = 2;
    const q = GRJ.at('notice');
    S.go(q[0], q[2]);
    S.set(...GRJ.w(3.2, 2.2), 4);
    S.hero(...GRJ.w(2.55, 1.15), GRJ.yaw + PI);
    S.cast('lata', ...GRJ.w(4.05, 2.0), GRJ.yaw - 2.2).hold('R', 'envelope', 'chest');
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      l = S.A.lata,
      p = (a, y, b) => GRJ.p(a, y, b),
      N = p(2.75, 1.5, 0),
      lamp = [p(3.4, 2.5, 1.6), p(2.8, 1.4, 0.2), 1.8];
    r.look = N;
    S.cut(S.wide(p(4.9, 1.7, 2.9), p(2.9, 1.45, 0.4), { p2: p(4.6, 1.65, 2.6), d: 6, fov: 34, see: [r], lamp, name: 'closing time' }));
    yield 1.2;
    l.walk(...GRJ.w(3.45, 1.35), { sp: 0.8 });
    yield* S.until(S.there(l), 3);
    l.turn(r);
    r.turn(l);
    r.look = undefined;
    l.g('give', { d: 1.7 });
    r.g('take', { d: 1.5 });
    S.later(0.9, () => {
      l.hold('R', null);
      r.hold('R', 'envelope', 'read');
      SFX('paper');
    });
    yield* S.say(
      'lata',
      [
        'My licence. Stamped, and paid for. They say it was never issued.',
        'मेरा लाइसेंस। मुहर है, पैसे भरे हैं। कहते हैं, कभी जारी ही नहीं हुआ।',
        'माझा परवाना. शिक्का आहे, पैसे भरलेत. म्हणतात, कधी दिलाच नाही.',
      ],
      { to: 'raghu', k: 'over', gap: 0.6 },
    );
    r.turn(GRJ.yaw + PI);
    r.look = N;
    l.look = N;
    S.cut(S.wide(p(3.3, 1.62, 1.75), N, { p2: p(3.1, 1.58, 1.3), d: 6, fov: 30, raw: 1, lamp, name: 'two papers' }));
    yield 2.6;
    yield* S.say('lata', ['What does it say?', 'क्या लिखा है?', 'काय लिहिलंय?'], { to: 'raghu', k: 'close', gap: 0.6 });
    yield* S.say(
      'raghu',
      [
        'The same hand, twice. Once it gives, once it takes.',
        'एक ही हाथ, दो बार। एक बार देता है, एक बार लेता है।',
        'एकच हात, दोनदा. एकदा देतो, एकदा घेतो.',
      ],
      { to: 'lata', k: 'close', gap: 0.8 },
    );
    yield* S.say(
      'raghu',
      [
        'Look at the pen. A split nib. Two lines, where one should be.',
        'क़लम देखो। फटी हुई निब। जहाँ एक लकीर होनी थी, वहाँ दो।',
        'पेन बघ. चिरलेली निब. जिथे एक रेघ हवी, तिथे दोन.',
      ],
      { to: 'lata', k: 'over', gap: 0.5 },
    );
    yield* S.say('lata', ['A clerk who cannot afford a new one.', 'बेचारा बाबू, नई के पैसे नहीं होंगे।', 'बिचारा कारकून, नव्याचे पैसे नसतील.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.5,
    });
    yield* S.say('raghu', ['Or one who is fond of this one.', 'या उसे इसी से लगाव है।', 'किंवा याच पेनवर जीव असेल.'], {
      to: 'lata',
      k: 'close',
      gap: 1.4,
    });
  },
  end(S) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    const q = GRJ.at('notice');
    placePlayer(q[0], q[2], q[3]);
  },
};
SCN.M04_end = {
  place(S) {
    S.sky({ h: 21.3, rain: 0 });
    M04.stage(1);
    M04.show = 2;
    const q = GRJ.at('ledger');
    S.go(q[0], q[2]);
    S.hero(q[0], q[2], q[3], q[1]);
    S.cast('tai', ...GRJ.w(4.5, -3.9), GRJ.yaw + 0.8).hold('R', 'glass');
    S.side = 1;
  },
  *run(S) {
    const r = S.A.raghu,
      t = S.A.tai,
      p = (a, y, b) => GRJ.p(a, y, b),
      B = p(7.17, 0.78, -1.8),
      lamp = [p(6.9, 1.8, -2.4), B, 1.5];
    r.look = B;
    r.g('point', { d: 5 });
    S.cut(S.wide(p(8.2, 1.45, -0.9), r, { p2: p(8.0, 1.45, -1.05), d: 8, fov: 30, raw: 1, lamp, name: 'the first line of his own' }));
    yield 1.6;
    yield* S.say(
      'raghu',
      [
        'Gaikwad, Lata. Stall 22. Transport, four crates.',
        'गायकवाड, लता। ठेला 22। ढुलाई, चार क्रेट।',
        'गायकवाड, लता. टपरी 22. वाहतूक, चार क्रेट.',
      ],
      { stay: 1, gap: 0.8 },
    );
    t.walk([GRJ.w(5.05, -3.0), GRJ.w(5.5, -2.75)], { sp: 0.8 });
    yield* S.until(S.there(t), 3);
    t.turn(r);
    yield* S.say('tai', ['And what does she pay?', 'और वो कितना देगी?', 'आणि ती किती देणार?'], { to: 'raghu', k: 'over', gap: 0.7 });
    yield* S.say('raghu', ['Whenever she can.', 'जब हो सके तब।', 'जमेल तेव्हा.'], { to: 'tai', k: 'close', gap: 1.5 });
    yield* S.say('tai', ['Your father’s handwriting was worse.', 'तेरे बाबा की लिखावट इससे ख़राब थी।', 'तुझ्या बाबांचं अक्षर याहून वाईट होतं.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.8,
    });
    r.turn(t);
    r.look = undefined;
    t.g('give', { d: 1.7 });
    r.g('take', { d: 1.5 });
    S.later(0.9, () => {
      t.hold('R', null);
      r.hold('R', 'glass');
      SFX('clink');
    });
    yield 1.4;
    yield* S.say('raghu', ['And the tea?', 'और चाय?', 'आणि चहा?'], { to: 'tai', k: 'over', gap: 0.4 });
    yield* S.say('tai', ['Write it down.', 'लिख ले।', 'लिहून ठेव.'], { to: 'raghu', k: 'close', gap: 1.8 });
  },
  end(S) {
    if (S.A.raghu) S.A.raghu.hold('R', null);
    const q = GRJ.at('ledger');
    placePlayer(q[0], q[2], q[3]);
  },
};
for (const n of ['M04_open', 'M04_stall', 'M04_pen', 'M04_end', ...M04.ids.map(id => 'M04_' + id)]) {
  SCN[n].again = () => {
    ACTI.keep();
    M04.stage();
    M04.show = 1;
    return {};
  };
  SCN[n].tidy = () => {
    if (CINE.reel && CINE.reel.L.length && !CINE.reel.stop) return;
    M04.show = 0;
    ACTI.clear();
  };
}

/* the garage on an ordinary day; shut = the second shutter is down for the night */
M04.stage = shut =>
  GRJ.set({
    power: 1,
    shut: 1,
    comp: 1,
    rani: 2,
    rustom: 0,
    scoot: 0,
    note: 1,
    grow: 0,
    bed: 0,
    rec: 0,
    farewell: 0,
    sh0: 1,
    sh1: shut ? 0 : 1,
  });
/* everybody of the lanes goes home, everything is on the cart */
M04.home = c => {
  for (const id in c.who) if (CINE.all.has(c.who[id])) c.who[id].leave();
  c.who = {};
  c.roof = [];
  c.cart = Object.keys(M04.slot);
  M04.free(c);
};
/* the crate in his arms: an actor who only carries, while the player walks him about */
M04.arms = (c, k) => {
  M04.free(c);
  c.hands = k;
  const a = (c.a = new Actor('raghu', PL.person));
  a.step = () => {};
  a.hold('R', 'cr_' + k, 'tray');
};
M04.free = c => {
  c.hands = null;
  if (c.a && CINE.all.has(c.a)) c.a.leave();
  c.a = null;
};
/* he looks for the next one, in any order he likes. Gives back who it was */
function* nextCrate(c) {
  const L = M04.ids.filter(id => !MIS.x.got.includes(id)),
    K = L.map(id => {
      const [x, z] = M04.spot(id);
      return marker(x, z, { icon: 'M', label: ['Aubergines', 'Onions', 'Tomatoes', 'Chillies'][M04.ids.indexOf(id)], r: 1.2 });
    });
  for (const id of L) if (!c.who[id]) c.who[id] = standIn(id, ...M04.spot(id));
  let go = null,
    look = 0,
    aim = null;
  MIS.acts = [
    () => {
      if (PL.on || UI.talking) return null;
      const id = L.find(q => hyp(PL.x - M04.spot(q)[0], PL.z - M04.spot(q)[1]) < 2.7);
      return id ? { txt: 'Talk', fn: () => (go = id) } : null;
    },
  ];
  UI.obj('Lata’s crates  ·  ' + MIS.x.got.length + ' / 4');
  yield dt => {
    if ((look -= dt) < 0) {
      look = 2;
      const m = K.slice().sort((a, b) => hyp(PL.x - a.x, PL.z - a.z) - hyp(PL.x - b.x, PL.z - b.z))[0];
      if (m !== aim) UI.setRoute((aim = m));
    }
    return go || (c.v && c.roof.length && !cabOk(c.v));
  };
  MIS.acts = null;
  K.forEach(m => unmark(m));
  UI.obj('');
  return go;
}
/* from the pavement to the roof of the cab, or straight to the cart */
function* stow(c, id) {
  const k = M04.WHO[id][1],
    far = v => hyp(PL.x - v.x, PL.z - v.z);
  M04.arms(c, k);
  const [x, z] = GRJ.w(...M04.at),
    A = marker(x, z, { icon: 'M', label: 'Stall 22', r: 1.6 }),
    B = marker(PL.x, PL.z, { icon: 'M', label: 'Rani', r: 2.6 });
  let done = null;
  const usable = () => {
      const v = GAME.taxi;
      return v && VEHS.includes(v) && !v.loan && !v.wrecked && cabOk(v) ? v : null;
    },
    onRoof = v => {
      c.v = v;
      c.roof.push(k);
      done = 1;
    };
  MIS.acts = [
    () => {
      if (PL.on || UI.talking) return null;
      if (hyp(PL.x - x, PL.z - z) < 2.4)
        return {
          txt: 'Put the crate on the cart',
          fn: () => {
            c.cart.push(k);
            done = 1;
          },
        };
      const v = usable();
      return v && far(v) < v.S.hl + 1.5 ? { txt: 'Put the crate on the roof', fn: () => onRoof(v) } : null;
    },
  ];
  yield () => {
    const v = usable();
    B.hide = !v || far(v) > 170;
    if (v) {
      B.x = v.x;
      B.z = v.z;
    }
    A.hide = !B.hide && far(A) > 45;
    UI.obj(B.hide ? 'Carry the crate to Lata’s cart  {act}' : 'Put the crate on Rani’s roof  {act}');
    /* whoever gets in with it has put it on the roof first */
    if (PL.on) onRoof(PL.on);
    return done;
  };
  MIS.acts = null;
  unmark(A);
  unmark(B);
  UI.obj('');
  M04.free(c);
  SFX('thud');
}
campaign({
  id: 'M04',
  title: 'Chai on Credit',
  dev: 'उधारीचा चहा',
  act: 'Act I',
  brief: 'A stall that never existed, and four crates that need a lift.',
  at: () => GRJ.xz('tapri'),
  medal: ['Bring the tomatoes home without hitting anything', () => !MIS.x.dents],
  par: 540,
  films: ['M04_open', ...M04.ids.map(id => 'M04_' + id), 'M04_stall', 'M04_pen', 'M04_end'],
  faces: ['lata', 'tai'],
  told: [
    'Stall 22 was cleared away because it was not on a list. Four neighbours each kept a crate and wanted a word. Lata’s licence and the notice on the shutter are signed with the same split pen.',
    'ठेला 22 हटा दिया गया, क्योंकि लिस्ट में नहीं था। चार पड़ोसियों ने एक-एक क्रेट सँभाली और दो बातें कीं। लता के लाइसेंस और शटर के नोटिस पर उसी फटी निब के दस्तख़त हैं।',
    'यादीत नाही म्हणून टपरी 22 हटवली. चार शेजाऱ्यांनी एकेक क्रेट सांभाळली आणि दोन शब्द बोलले. लताच्या परवान्यावर आणि शटरवरच्या नोटिशीवर त्याच चिरलेल्या निबेच्या सह्या आहेत.',
  ],
  *run() {
    const k = MIS.take(),
      c = (M04.c = { who: {}, roof: [], cart: [], hands: null }),
      first = MIS.i === GAME.mission && !JOBS.done.has('Chai on Credit'),
      kerb = GRJ.at('kerb');
    MIS.quiet();
    ACTI.run = true;
    ACTI.won = false;
    if (!first) ACTI.keep();
    M04.stage();
    M04.show = 1;
    NEIGH.off();
    MIS.x.got = MIS.x.got || [];
    /* what he had already found is on the cart when he goes on from a checkpoint */
    for (const id of MIS.x.got) c.cart.push(M04.WHO[id][1]);
    const rani = () => {
      const v = ensureTaxi();
      if (PL.on) exitVehicle(true);
      Object.assign(v, { x: kerb[0], z: kerb[2], yaw: kerb[3], vx: 0, vz: 0, v: 0, w: 0, pitch: 0, roll: 0, steer: 0 });
      v.y0 = v.y = Math.max(0, groundAt(v.x, v.z, 0.5));
      v.hp = Math.max(v.hp, 70);
      if (!VEHS.includes(v)) VEHS.push(v);
    };
    if (k < 1) {
      CANON.day(Math.max(4, CANON.day()));
      ACTI.sky(0, 8.2);
      rani();
      yield* film('M04_open', c);
      MIS.cp(1);
    }
    /* ---------- four crates, four neighbours ---------- */
    if (k < 3) {
      ACTI.sky(0, 8.5);
      if (k) {
        rani();
        const [x, z] = GRJ.w(0.4, 4.3);
        placePlayer(x, z, GRJ.yaw + 0.3);
      }
      const b = MIS.bumps;
      while (MIS.x.got.length < 4) {
        const id = yield* nextCrate(c);
        if (!id) return { fail: 'Lata’s vegetables are all over the road' };
        yield* film('M04_' + id, c);
        MIS.x.got.push(id);
        yield* stow(c, id);
        MIS.x.dents = (MIS.x.dents || 0) + (MIS.bumps - (c.b ?? b));
        c.b = MIS.bumps;
        if (MIS.x.got.length === 2) MIS.cp(2);
      }
      if (c.roof.length) {
        const m = marker(kerb[0], kerb[2], { icon: 'M', label: 'Rathod Motors', r: 3.4 });
        UI.setRoute(m);
        let bad = false;
        yield () => {
          const v = PL.on;
          UI.obj(v === c.v ? 'Back to the garage' : 'Back to Rani  {enter}');
          if (!cabOk(c.v)) return (bad = true);
          return hyp(c.v.x - m.x, c.v.z - m.z) < 9 && Math.abs(c.v.v) < 1.6;
        };
        unmark(m);
        UI.obj('');
        if (bad) return { fail: 'Lata’s vegetables are all over the road' };
      }
      MIS.x.dents = (MIS.x.dents || 0) + (MIS.bumps - (c.b ?? b));
      yield* film('M04_stall', c);
      MIS.cp(3);
    }
    M04.home(c);
    M04.show = 2;
    /* ---------- closing time ---------- */
    if (k < 4) {
      yield* turnPage(
        () => {
          ACTI.sky(0, 20.6);
          const [x, z] = GRJ.w(1.2, 2.4);
          placePlayer(x, z, GRJ.yaw + PI);
          c.who.lata = standIn('lata', ...GRJ.w(M04.at[0] + 0.1, M04.at[1] - 1.02), GRJ.yaw);
        },
        'Closing time',
        'Rathod Motors',
      );
      let down = 0,
        got = 0;
      const m = spotMark('front', 1.0);
      UI.obj('Closing time. Pull the second shutter down  {act}');
      GRJ.use('front', 'Pull the shutter down', () => (down = 1));
      if (!GRJ.on()) MIS.acts = [ACTI.near];
      yield () => down;
      GRJ.free('front');
      GRJ.set({ sh1: 0 }, true);
      yield wait(1.6);
      yield* say('raghu', ['There you are again.', 'आ गया तू फिर।', 'आलीस परत.']);
      UI.obj('Lata has a paper of her own. Read the notice again  {act}');
      GRJ.use('notice', 'Hold the licence beside the notice', () => (got = 1));
      yield () => got;
      unmark(m);
      GRJ.free();
      UI.obj('');
      M04.home(c);
      yield* film('M04_pen', c);
      CANON.know('market', 'ledger');
      CANON.know('market', 'licence');
      CANON.know('address', 'lata');
      MIS.cp(4);
    }
    ACTI.sky(0, 21.3);
    yield* film('M04_end', c);
    CANON.add('lata', 8, 'stall 22 stands again');
    CANON.add('tai', 3, 'tea on credit');
    CANON.add('trust.workshop', 4, 'the first line of his own');
    CANON.biz('stall22', { open: 1 });
    ACTI.won = true;
    GRJ.set({ rustom: 1, sh1: 1 });
    return MIS.pay(250);
  },
});
TIDYUP.push(() => {
  const c = M04.c;
  M04.show = 0;
  M04.c = null;
  if (c) M04.home(c);
});
storyWords(`A stall that never existed, and four crates that need a lift.|एक ठेला जो कभी था ही नहीं, और चार क्रेट जिन्हें सवारी चाहिए।|कधीच नसलेली एक टपरी, आणि चार क्रेट ज्यांना गाडी हवीय.
Bring the tomatoes home without hitting anything|टमाटर बिना कहीं टकराए घर पहुँचाएँ|टोमॅटो कुठेही न धडकता घरी आणा
Lata’s crates|लता की क्रेटें|लताच्या क्रेट
Aubergines|बैंगन|वांगी
Onions|प्याज़|कांदे
Tomatoes|टमाटर|टोमॅटो
Chillies|मिर्ची|मिरच्या
Stall 22|ठेला 22|टपरी 22
Talk|बात करें|बोला
Put the crate on the cart|क्रेट ठेले पर रखें|क्रेट गाडीवर ठेवा
Put the crate on the roof|क्रेट छत पर रखें|क्रेट टपावर ठेवा
Carry the crate to Lata’s cart  {act}|क्रेट लता के ठेले तक ले जाएँ  {act}|क्रेट लताच्या गाडीपर्यंत न्या  {act}
Put the crate on Rani’s roof  {act}|क्रेट रानी की छत पर रखें  {act}|क्रेट राणीच्या टपावर ठेवा  {act}
Lata’s vegetables are all over the road|लता की सब्ज़ी सड़क पर बिखर गई|लताची भाजी रस्त्यावर पसरली
Closing time|दुकान बंद करने का वक़्त|दुकान बंद करायची वेळ
Closing time. Pull the second shutter down  {act}|बंद करने का वक़्त। दूसरा शटर नीचे खींचें  {act}|बंद करायची वेळ. दुसरं शटर खाली ओढा  {act}
Pull the shutter down|शटर नीचे खींचें|शटर खाली ओढा
Lata has a paper of her own. Read the notice again  {act}|लता के पास भी एक काग़ज़ है। नोटिस फिर से पढ़ें  {act}|लताकडेही एक कागद आहे. नोटीस पुन्हा वाचा  {act}
Hold the licence beside the notice|लाइसेंस को नोटिस के पास रखकर देखें|परवाना नोटिशीशेजारी धरून बघा
Chai on Credit|उधारी की चाय|उधारीचा चहा`);
