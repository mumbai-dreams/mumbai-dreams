/* ============================================================
   13d  WHO IS WHO: what each kind of person wears, carries and does with their hands, and where in the city they belong
   ============================================================ */
/* cloth that has been worn and washed: every hue has a limit to how strong it may be, lowest for pinks and greens */
const DYEMAX = [
  [0, 0.66],
  [28, 0.68],
  [48, 0.6],
  [75, 0.46],
  [120, 0.38],
  [165, 0.4],
  [200, 0.5],
  [225, 0.55],
  [265, 0.44],
  [300, 0.4],
  [335, 0.46],
  [360, 0.66],
];
const washed = h => {
  const c = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255),
    mx = Math.max(...c),
    mn = Math.min(...c),
    d = mx - mn;
  if (d < 0.02) return srgb('#' + h);
  const [r, g, b] = c,
    hu = ((mx === r ? (g - b) / d : mx === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360;
  let i = 0;
  while (DYEMAX[i + 1][0] < hu) i++;
  const [a0, l0] = DYEMAX[i],
    [a1, l1] = DYEMAX[i + 1],
    lim = l0 + ((l1 - l0) * (hu - a0)) / (a1 - a0),
    s = d / mx,
    s1 = Math.min(s, lim + (s - lim) * 0.12),
    v = mx * (s1 > 0.3 ? Math.min(1, 0.75 / mx) : 1);
  return srgb(
    '#' +
      c
        .map(x =>
          Math.round(clamp(v * (1 - (s1 * (mx - x)) / d), 0, 1) * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
  );
};
const hexes = s => s.split(' ').map(washed),
  vivid = s => s.split(' ').map(c => srgb('#' + c)); /* vivid: dyed for the job - porters' red, saffron, safety gear */
const TONE = hexes('8f5b3b a06a45 7d4d31 b27b54 6d432a 97633f a9734c 845236'),
  BLACK = srgb('#141414'),
  KHAKI = srgb('#a88a55'),
  SHIRT = hexes('e9e6de 9bb7d1 c9a26a a8483a 3f6f8a 6b8f5a d8c25a 7a4a6e d9d9d9 4a5560 c8743c 2f7a78 e7d9bd 6f86a8'),
  PANT = hexes('23262c 3a3f4a 4a3a2c 1f2c44 5b5a54 2d2a28 6a5a42 34465e');
/* sari and suit colours in pairs: the cloth and its border */
const pairs = s => s.split(' ').map(p => p.split('/').map(washed));
const SAREE = pairs('b8223a/e6b93c 1f7a5c/e0c040 d9772a/8c1f4a 5a2f86/e3b23c 1f5fa0/e8e0cc d13f7d/3f8a6a e0b52e/a3231d 2a8f96/f0d9a0'),
  SILK = pairs('8e1530/c9962e 0f5a48/a81f3a 5b1f63/c9962e b5521a/6a1038 123f7a/b8862a 7a1f4a/1f6a5a c98a1e/8a1a24 1d5a5e/b5662a'),
  COTTON = pairs(
    'c8543a/f0dfc0 3f7f8f/f2e6cc d6a23a/7a2a24 7a8f4a/e9d9a8 b5768f/4a2f5e e6dcc6/a03a2a 8fa8bf/274868 9a5a3a/ecd9b0 d98f8f/6a2a3a 5f7f6a/f0e6c8',
  ),
  WIDOW = pairs('efeae0/8f9aa6 e6e2d6/6a7f8f dcd8d0/7a6a5a'),
  KOLI = pairs('1f7a4a/d8b02a b52a3a/2a5a3a 2a5fa0/e0b030 8a2a6a/e8c040'),
  PRINTS = ['flower', 'chiff', 'leher', 'bandh', 'flower', 'check'];
const DENIM = hexes('3d5270 2f4058 5a7090 23304a 465a6a'),
  TEE = hexes('d9d9d4 2b2d31 a83a32 3f6f8a d8a83a 3f7a5a 8a8f96 6a3f6e e0ddd2 c86a3a 24406a'),
  FORMAL = hexes('eceae4 b9cbdc d8d0c0 cfd9e4 e6dfe6 a9bccf f0ece0 c7d3c2'),
  DHOTI = hexes('f0ece2 e6e0d2 eae6dc'),
  LUNGI = pairs('2f5f9a/e8e6dc 7a2a34/e6d8b8 3a6a4a/e8e0c0 5a4a8a/d8d0e0 8a5a2a/efe4c8 34506e/c9a24a'),
  BURQ = hexes('17171a 1d1b22 20242c 241c26');
const MEN = ['office', 'uncle', 'kurta', 'youth', 'cap', 'longhair', 'mouche', 'clerk', 'shop'],
  WOMEN = ['salwar', 'salwar', 'tee', 'kurti', 'kurti', 'burqa', 'jacket'],
  ROUGHS = ['cap', 'youth', 'longhair', 'mouche', 'shop'];
/* body types: sex, then the parts every one of them has. Clothes in o.g are added per person: [part, first colour, second colour, fabric, can be dropped] */
const TYPES = {
  raghu: 'm h_hero b_hero',
  office: 'm h_biz b_biz',
  uncle: 'm h_a14 b_a14',
  kurta: 'm h_a15 b_a15',
  youth: 'm h_a17 b_a11',
  cap: 'm h_wood b_wood',
  longhair: 'm h_med b_a09',
  police: 'm h_pol b_pol',
  mouche: 'm h_poln b_a14',
  clerk: 'm h_med b_biz',
  shop: 'm h_biz b_a08',
  salwar: 'f h_f06 b_f06',
  tee: 'f h_f08 b_f08',
  kurti: 'f h_fmed b_fmed',
  burqa: 'f h_f10 b_f10',
  jacket: 'f h_f05 b_f05',
  saree: 'f h_fmed b_blouse',
  lungi: 'm h_a14 b_a11s',
  ganji: 'm h_a11 b_ganji',
  ganjis: 'm h_a11 b_ganjis',
  jogger: 'm h_a08 b_run',
  doctor: 'm h_med b_med',
};
function buildTypes() {
  HUM.types = [];
  let i = 0;
  for (const [n, s] of Object.entries(TYPES)) {
    const q = s.split(' '),
      T = { n, s: q[0], i: i++, hero: n === 'raghu', parts: q.slice(1).map(k => HUM.parts[k]) };
    HUM.types.push(T);
    HUM.by[n] = T;
  }
  for (const s of Object.values(HUM.sk)) s.up = [s.rest[64], s.rest[65], s.rest[66]];
}
/* the list of parts to draw for one person */
function dress(c, T) {
  const o = c.o,
    W = [],
    add = (n, a, b, fab, loose, when) => {
      const P = HUM.parts[n] || HUM.parts[n + '@' + T.s];
      if (!P) {
        console.warn('no part', n);
        return;
      }
      if (n === 'beardL' || n === 'beardS') {
        const k = Math.min(1, (o.age || 0) % 1);
        a = [lerp(0.03, 0.46, k), lerp(0.023, 0.44, k), lerp(0.019, 0.41, k)];
        fab = 'strand';
      }
      W.push({
        P,
        a: packC(a || WHITE),
        b: packC(b || a || WHITE),
        fab: (typeof fab === 'string' ? ST[fab] : fab || 0) * 4096,
        far: P.small,
        loose: !!loose,
        when: when || null,
        wp: false,
      });
    };
  const own = !o.ty0 || o.ty0 === o.ty;
  add((own && o.head) || T.parts[0].n);
  add((own && o.body) || T.parts[1].n);
  if (!T.hero && o.ty !== 'burqa') add('neckp', o.skin); /* a script that changes o.ty gets that type's own clothes */
  if (o.g && own) for (const [n, a, b, fab, loose, when] of o.g) add(n, a, b, fab, loose, when);
  if (o.g && own && o.k === 'f' && (o.hold === 'xleg' || o.hold === 'garland')) {
    const q = o.g.find(q => q[0] === 'saree_skirt' || q[0] === 'nauvari');
    if (q) add('lap', q[1], q[2], 0, true, o.hold);
  }
  if (o.umb && !c.noUmb) add('umb', o.umb, o.umb, 0, true);
  if (o.ball) add('ball', null, null, 0, true);
  if (o.bag) add(o.k === 'f' ? 'purse' : 'laptop', o.bag, o.bag);
  if (o.phone) {
    add('phoneT', null, null, 0, true, 'text');
    add('phoneP', null, null, 0, true, 'photo');
    add('phoneC', null, null, 0, true, 'call');
  }
  if (o.prop === 'lathi') {
    add('lathiH');
    W[W.length - 1].wp = true;
  }
  c.wo = o;
  return (c.wear = W);
}
/* ---------- what the hands are doing. x left, y up, z ahead, metres from the person's own feet; every one is a pure function of the clip's clock, so it can be baked ---------- */
const clipHold = (m, f, bones, fing) => c => overlay(c, CLP(c.o.k === 'f' ? f : m), bones, fing, 1),
  RA = [10, 11, 12, 13],
  LA = [6, 7, 8, 9],
  UPB = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const wv = (c, T) => {
    const p = c.hu * Math.max(1, Math.round(c.cl.d / T));
    return p - Math.floor(p);
  },
  sn = (c, T, o = 0) => Math.sin((wv(c, T) + o) * TAU),
  fem = c => c.o.k === 'f',
  sk_ = c => (fem(c) ? 0.955 : 1);
const Rh = (c, x, y, z, px = -0.6, py = -1, pz = -0.2, w = 1) => {
    const k = sk_(c);
    reach(c, 'R', x * k, y * k, z * k, px, py, pz, w);
  },
  Lh = (c, x, y, z, px = 0.6, py = -1, pz = -0.2, w = 1) => {
    const k = sk_(c);
    reach(c, 'L', x * k, y * k, z * k, px, py, pz, w);
  };
/* wrist position in the person's own space, as the clip has it */
const _lw = [0, 0, 0],
  wrist = (c, b) => {
    const q = [-RQ[0], -RQ[1], -RQ[2], RQ[3]];
    qv(_lw, 0, q, 0, WP[b * 3] - RP[0], WP[b * 3 + 1] - RP[1], WP[b * 3 + 2] - RP[2]);
    _lw[0] /= RS;
    _lw[1] /= RS;
    _lw[2] /= RS;
    return _lw;
  };
const hangArm = (c, s, z0 = 0.03, y = 0.885) => {
  const w = wrist(c, s < 0 ? 13 : 9),
    z = z0 + w[2] * 0.3;
  reach(c, s < 0 ? 'R' : 'L', s * (fem(c) ? 0.215 : 0.255), y * (fem(c) ? 0.985 : 1), z, s * 0.5, -0.2, -1);
};
const crossLeg = (c, h = 0.115) => {
    c.dip = h - c.rp[1];
  },
  folded = c => {
    reach(c, 'l', -0.13, 0.075, 0.25, 1, 0.16, 0.55);
    reach(c, 'r', 0.15, 0.06, 0.17, -1, 0.16, 0.55);
  };
const key = (c, T, K) => {
  const u = wv(c, T) * K.length,
    i = Math.floor(u),
    t = smooth(0.0, 0.38, u - i),
    a = K[(i + K.length - 1) % K.length],
    b = K[i];
  return a.map((v, j) => lerp(v, b[j], t));
};
/* turn an open hand at the wrist: straight fingers along f, palm facing n, both in the person's own space (x left, y up, z ahead), k = how much of it */
const turnHand = (c, l, fx, fy, fz, nx, ny, nz, k = 1) => {
  const h = l ? 9 : 13,
    m = (l ? 31 : 46) * 3,
    p = hollow(l),
    F = [SK.lt[m], SK.lt[m + 1], SK.lt[m + 2]],
    fr = (f, n) => {
      const a = Math.hypot(f[0], f[1], f[2]);
      f = f.map(v => v / a);
      const d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
      n = n.map((v, i) => v - f[i] * d);
      const b = Math.hypot(n[0], n[1], n[2]);
      n = n.map(v => v / b);
      return [f, n, [f[1] * n[2] - f[2] * n[1], f[2] * n[0] - f[0] * n[2], f[0] * n[1] - f[1] * n[0]]];
    },
    A = fr(F, p),
    w = [0, 0, 0],
    v = [0, 0, 0];
  qv(w, 0, RQ, 0, fx, fy, fz);
  qv(v, 0, RQ, 0, nx, ny, nz);
  const B = fr(w, v),
    M = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M.push(B[0][i] * A[0][j] + B[1][i] * A[1][j] + B[2][i] * A[2][j]);
  const q = [0, 0, 0, 1];
  qFromM(q, 0, M);
  qnl(WQ, h * 4, WQ, h * 4, q, 0, k);
  if (NBn === NB)
    for (const i of l ? LFIN : RFIN) {
      qnl(c.q, i * 4, c.q, i * 4, SK.rq, i * 4, k);
      fkBone(i, c.q);
    }
};
/* the left hand on the pole that the right one holds, dy above it: put it there, see where its hollow has come to, and move it by the difference */
const onPole = (c, dy, px = 0.9, py = -0.6, pz = -0.2, dx = 0, dz = 0) => {
  const P = [0, 0, 0, 0, 0, 0];
  inFist(13, P, 0, false);
  toW(_lw, 0, 0, 0);
  const o = [_lw[0], _lw[1], _lw[2]];
  toW(_lw, dx, dy, dz);
  const T = [P[0] + _lw[0] - o[0], P[1] + _lw[1] - o[1], P[2] + _lw[2] - o[2]],
    W = T.slice();
  for (let n = 0; n < 3; n++) {
    reach(c, 'L', W[0], W[1], W[2], px, py, pz, 1, true);
    inFist(9, P, 3, true);
    for (let i = 0; i < 3; i++) W[i] += T[i] - P[3 + i];
  }
};
/* the hollow of a fist to a place in the person's own space (left when l) */
const fistTo = (c, l, x, y, z, px, py, pz) => {
  const P = [0, 0, 0],
    T = [0, 0, 0],
    k = sk_(c);
  toW(T, x * k, y * k, z * k);
  const W = T.slice();
  for (let n = 0; n < 3; n++) {
    reach(c, l ? 'L' : 'R', W[0], W[1], W[2], px, py, pz, 1, true);
    inFist(l ? 9 : 13, P, 0, l);
    for (let i = 0; i < 3; i++) W[i] += T[i] - P[i];
  }
};
const HOLD = {
  '': {},
  photo: {},
  umb: { q: clipHold('umb', 'fumb', LA, LFIN) },
  text: { q: clipHold('text', 'ftext', [4, 5].concat(RA), RFIN) },
  call: { q: clipHold('call', 'fcall', RA, RFIN) },
  lathi: {
    fr: 1,
    p: c => {
      if (!c.cl.v) Rh(c, -0.3, 0.98, 0.16, -0.6, -0.6, -0.5);
    },
  },
  ball: { fr: 1, p: c => Rh(c, -0.25, 1.22 + 0.02 * sn(c, 3), 0.3) },
  /* loads: hanging from one hand or both, on the head, on the back */
  bagR: { fr: 1, p: c => hangArm(c, -1) },
  bagL: { fl: 1, p: c => hangArm(c, 1) },
  bags: {
    fr: 1,
    fl: 1,
    p: c => {
      hangArm(c, -1);
      hangArm(c, 1);
    },
  },
  crate: {
    fr: 1,
    fl: 1,
    pre: c => {
      adj(4, 1, 0, 0, -0.06);
    },
    p: c => {
      Rh(c, -0.262, 1.735, 0.1, -1, -0.25, 0.25);
      Lh(c, 0.262, 1.735, 0.1, 1, -0.25, 0.25);
    },
  },
  head1: { fr: 1, p: c => Rh(c, -0.275, 1.845, 0.06, -1, -0.1, 0.2) },
  head2: {
    fr: 1,
    fl: 1,
    p: c => {
      Rh(c, -0.275, 1.845, 0.06, -1, -0.1, 0.2);
      Lh(c, 0.275, 1.845, 0.06, 1, -0.1, 0.2);
    },
  },
  head0: { p: c => hangArm(c, 1) },
  case2: {
    fr: 1,
    fl: 1,
    p: c => {
      Rh(c, -0.3, 1.8, 0.06, -1, -0.1, 0.2);
      hangArm(c, 1);
    },
  },
  strap: { fr: 1, p: c => Rh(c, -0.115, 1.24, 0.155, -0.8, -1, -0.1) },
  bookL: { fl: 1, p: c => Lh(c, 0.17, 1.07, 0.2, 0.8, -1, -0.5) },
  tray: {
    fr: 1,
    fl: 1,
    p: c => {
      Rh(c, -0.255, 0.985, 0.25, -0.8, -0.6, -0.6);
      Lh(c, 0.255, 0.985, 0.25, 0.8, -0.6, -0.6);
    },
  },
  /* leaning on something */
  cane: {
    fr: 1,
    pre: c => {
      if (c.cl.v) bendF(0.1);
      adj(5, 1, 0, 0, -0.08);
    },
    p: c => {
      const s = c.cl.v ? sn(c, c.cl.d) : 0;
      Rh(c, -0.27, 0.905 + 0.03 * Math.max(0, s), 0.13 + 0.13 * (c.cl.v ? -Math.cos(wv(c, c.cl.d) * TAU) : 0), -0.6, -0.6, -0.8);
    },
  },
  staff: {
    fr: 1,
    fl: 1,
    p: c => {
      const m = c.cl.v;
      Rh(
        c,
        -0.29,
        1.08 + (m ? 0.03 * Math.max(0, sn(c, c.cl.d)) : 0),
        0.16 + (m ? -0.13 * Math.cos(wv(c, c.cl.d) * TAU) : 0),
        -0.6,
        -0.7,
        -0.6,
      );
      hangArm(c, 1);
    },
  },
  backO: {
    pre: c => {
      bendF(0.13);
      adj(5, 1, 0, 0, -0.1);
    },
    p: c => {
      Lh(c, 0.045, 0.915, -0.165, 1, 0.1, -0.7);
      Rh(c, -0.035, 0.945, -0.19, -1, 0.1, -0.7);
    },
  },
  back: {
    p: c => {
      Lh(c, 0.045, 0.925, -0.165, 1, 0.1, -0.7);
      Rh(c, -0.035, 0.955, -0.19, -1, 0.1, -0.7);
    },
  },
  push: {
    fr: 1,
    fl: 1,
    pre: c => {
      bendF(0.22);
      adj(5, 1, 0, 0, -0.16);
    },
    p: c => {
      Rh(c, -0.24, 1.0, 0.47, -0.7, -0.7, -0.2);
      Lh(c, 0.24, 1.0, 0.47, 0.7, -0.7, -0.2);
    },
  },
  pull: {
    fr: 1,
    fl: 1,
    pre: c => {
      bendF(0.2);
      adj(5, 1, 0, 0, -0.18);
    },
    p: c => {
      Rh(c, -0.3, 0.86, -0.1, -0.3, 0.1, -1);
      Lh(c, 0.3, 0.86, -0.1, 0.3, 0.1, -1);
    },
  },
  broom: {
    fr: 1,
    fl: 1,
    yr: c => 0.62 * sn(c, 2.1),
    pre: c => {
      bendF(0.13);
      twist(0.2 * sn(c, 2.1));
    },
    p: c => {
      const s = 0.62 * sn(c, 2.1);
      Rh(c, -0.1 + 0.07 * s, 1.13, 0.22, -0.9, -0.5, -0.3);
      Lh(c, 0.02 + 0.1 * Math.sin(s), 1.0, 0.27 + 0.03 * Math.cos(s), 0.9, -0.4, -0.3);
    },
  },
  /* small things people do */
  glass: {
    fr: 1,
    pre: c => {
      const s = bump(wv(c, 6) * 6 - 4.2, 1.6);
      adj(5, 1, 0, 0, -0.14 * s);
    },
    p: c => {
      const s = bump(wv(c, 6) * 6 - 4.2, 1.6);
      Rh(c, lerp(-0.17, -0.085, s), lerp(1.1, 1.485, s), lerp(0.235, 0.175, s), -0.9, -0.9, 0);
    },
  },
  paper: {
    fr: 1,
    fl: 1,
    pre: c => {
      adj(4, 1, 0, 0, 0.1);
      adj(5, 1, 0, 0, 0.16);
    },
    p: c => {
      Rh(c, -0.26, 1.09, 0.27, -0.8, -1, -0.1);
      Lh(c, 0.26, 1.09, 0.27, 0.8, -1, -0.1);
    },
  },
  papers: { fl: 1, p: c => Lh(c, 0.16, 1.04, 0.22, 0.8, -0.8, -0.5) },
  fold: {
    p: c => {
      Lh(c, -0.105, 1.135, 0.185, 0.9, -0.55, 0.35);
      Rh(c, 0.095, 1.175, 0.215, -0.9, -0.55, 0.35);
    },
  },
  hips: {
    fr: 1,
    fl: 1,
    p: c => {
      Lh(c, 0.205, 1.01, 0.045, 1, 0.05, -0.55);
      Rh(c, -0.205, 1.01, 0.045, -1, 0.05, -0.55);
    },
  },
  lean: {
    pre: c => {
      adj(0, 1, 0, 0, -0.09);
    },
    p: c => {
      Lh(c, -0.105, 1.135, 0.16, 0.9, -0.55, 0.35);
      Rh(c, 0.095, 1.175, 0.19, -0.9, -0.55, 0.35);
      reach(c, 'r', -0.1, 0.4, -0.1, -0.1, 0.2, 1);
    },
  },
  serve: {
    fr: 1,
    p: c => {
      const s = 0.5 - 0.5 * Math.cos(wv(c, 3.4) * TAU);
      Rh(c, lerp(-0.2, -0.1, s), lerp(1.02, 1.16, s), lerp(0.26, 0.5, s));
      Lh(c, 0.2, 0.99, 0.3);
    },
  },
  fry: {
    fr: 1,
    p: c => {
      Rh(c, -0.14 + 0.07 * sn(c, 1.3), 1.06, 0.38 + 0.06 * sn(c, 1.3, 0.25));
      Lh(c, 0.23, 0.98, 0.29);
    },
  },
  fanS: {
    fr: 1,
    p: c => {
      Rh(c, -0.1 + 0.09 * sn(c, 0.62), 0.47, 0.45, -1, -0.4, -0.1);
      Lh(c, 0.17, 0.45, 0.38 + 0.02 * sn(c, 2.6), 1, -0.4, -0.1);
    },
  } /* squatting before the coals */,
  fan: {
    fr: 1,
    p: c => {
      Rh(c, -0.12 + 0.09 * sn(c, 0.62), 0.96, 0.34);
      Lh(c, 0.17, 0.95, 0.34 + 0.02 * sn(c, 2.6));
    },
  },
  offer: {
    fr: 1,
    p: c => {
      Rh(c, -0.17, 1.22 + 0.03 * sn(c, 2.4), 0.36);
    },
  },
  hawk: {
    p: c => {
      const s = bump(wv(c, 7) * 7 - 1, 2.6);
      if (s > 0.02) Lh(c, lerp(0.24, 0.095, s), lerp(0.89, 1.545, s), lerp(0.05, 0.175, s), 0.9, -0.7, 0);
    },
  },
  /* traffic police: stop this side, come on that side, everyone wait */
  signal: {
    p: c => {
      const k = key(c, 9, [
        [0.62, 1.44, 0.12, -0.24, 1.05, 0.2],
        [0.62, 1.44, 0.12, -0.1, 1.52, 0.26],
        [0.62, 1.44, 0.12, -0.24, 1.05, 0.3],
        [0.24, 0.95, 0.1, -0.2, 1.82, 0.16],
        [0.24, 0.95, 0.1, -0.62, 1.44, 0.1],
        [0.1, 1.5, 0.26, -0.62, 1.44, 0.1],
      ]);
      Lh(c, k[0], k[1], k[2], 0.3, -0.6, -0.6);
      Rh(c, k[3], k[4], k[5], -0.6, -0.6, -0.4);
    },
  },
  /* a strap overhead; a phone in the lap */
  textS: {
    fr: 0.7,
    pre: c => {
      adj(4, 1, 0, 0, 0.12);
      adj(5, 1, 0, 0, 0.22);
    },
    p: c => {
      Rh(c, -0.06, 0.915 + 0.005 * sn(c, 2.3), 0.285, -0.9, -0.8, -0.1);
      Lh(c, 0.1, 0.8, 0.24, 0.9, -0.7, -0.1);
    },
  },
  /* on the ground: cross-legged behind the wares, or on the haunches (that one is a clip) */
  xleg: {
    pre: c => crossLeg(c),
    p: c => {
      folded(c);
      Rh(c, -0.13 + 0.02 * sn(c, 2.2), 0.4, 0.27, -1, -0.5, -0.1);
      Lh(c, 0.13, 0.4, 0.27 + 0.02 * sn(c, 2.2), 1, -0.5, -0.1);
    },
  },
  garland: {
    fr: 1,
    fl: 1,
    pre: c => {
      crossLeg(c);
      adj(4, 1, 0, 0, 0.16);
      adj(5, 1, 0, 0, 0.18);
    },
    p: c => {
      folded(c);
      const s = sn(c, 1.5);
      Rh(c, -0.09 - 0.05 * Math.max(0, s), 0.5 + 0.06 * Math.max(0, s), 0.27, -1, -0.5, -0.1);
      Lh(c, 0.07, 0.47, 0.28, 1, -0.5, -0.1);
    },
  },
  shine: {
    fr: 1,
    pre: c => {
      crossLeg(c);
      bendF(0.24);
    },
    p: c => {
      folded(c);
      Rh(c, -0.02 + 0.13 * sn(c, 0.7), 0.43, 0.42, -1, -0.3, -0.1);
      Lh(c, 0.16, 0.33, 0.4, 1, -0.4, -0.1);
    },
  },
  /* two people side by side, sitting: the talk comes from the waist up */
  chatL: { q: clipHold('talkL', 'talkL', UPB, LFIN.concat(RFIN)) },
  chatR: { q: clipHold('talkR', 'talkR', UPB, LFIN.concat(RFIN)) },
  hearL: { q: clipHold('lisL', 'lisL', UPB, LFIN.concat(RFIN)) },
  hearR: { q: clipHold('lisR', 'lisR', UPB, LFIN.concat(RFIN)) },
  sipS: {
    fr: 1,
    p: c => {
      const s = bump(wv(c, 6) * 6 - 4, 1.7);
      Rh(c, lerp(-0.16, -0.09, s), lerp(0.84, 1.13, s), lerp(0.3, 0.22, s), -0.9, -0.9, 0);
    },
  },
};
const STAND = new Set([
  'walk',
  'idle',
  'talk',
  'listen',
  'squat',
]); /* c.ho: what this moment asks of the hands (leaning, a glass of tea), over the habit in o.hold */
function holdOf(c) {
  const o = c.o,
    s = c.st;
  if (s === 'photo') return 'photo';
  if (s === 'sit') return HOLD[c.sh] ? c.sh : '';
  if (!STAND.has(s)) return '';
  if (c.ho) return c.ho;
  if (o.hold && o.ty0 === o.ty) return o.hold;
  if (o.ball) return 'ball';
  if (o.umb && !c.noUmb) return 'umb';
  if (o.phone && s !== 'talk') return c.var % 3 === 0 ? 'call' : 'text';
  if (o.prop === 'lathi') return 'lathi';
  if (o.hs && s !== 'talk' && (o.ty0 === undefined || o.ty0 === o.ty)) return o.hs;
  return '';
}
/* the poses the streets need most, ready before the first frame */
function prebake() {
  HUM.budget = 1e9;
  const G = (s, L, h = '', st = 0) => {
    for (const n of L) getMove(HUM.sk[s], CLP(n), h, st);
  };
  G('m', ['walk1', 'walk2', 'stroll', 'brisk', 'cool', 'idle1', 'idle2', 'wait', 'look', 'talk1', 'talk2', 'listen', 'sit1', 'sit2']);
  G('f', ['fwalk1', 'fwalk2', 'fstroll', 'fidle1', 'fwait', 'flook', 'ftalk1', 'ftalk2', 'flisten', 'fsit']);
  G('f', ['fwalk1', 'fstroll'], '', 0.72);
  for (const h of ['umb', 'text', 'bagR']) {
    G('m', ['walk1', 'walk2'], h);
    G('f', ['fwalk1'], h);
  }
  /* sellers must not be seen standing up while their pose is worked out */ for (const h of [
    'shine',
    'fry',
    'serve',
    'papers',
    'glass',
    'lean',
    'fold',
    'back',
  ])
    G('m', ['idle1'], h);
  for (const h of ['xleg', 'garland', 'fold']) G('f', ['fidle1'], h);
  G('m', ['idle1'], 'signal');
  G('m', ['walk1'], 'pull');
  G('m', ['squat0'], 'fanS');
  G('f', ['squat0'], 'fanS');
}
/* ---------- the wardrobe. Each entry returns an outfit; o.g lists extra parts, o.hold a fixed job for the hands, o.pace the walking speed ---------- */
const HM = ['h_biz', 'h_a08', 'h_a11', 'h_poln', 'h_med', 'h_mx1', 'h_mx2', 'h_mx3', 'h_mx4', 'h_mx5', 'h_mx6'],
  HFEM = ['h_fmed', 'h_f05', 'h_f08', 'h_fx1', 'h_fx2', 'h_fx3', 'h_fx4', 'h_fx5'],
  HFB = ['h_fmed', 'h_fx1', 'h_fx2', 'h_fx5'],
  HFY = ['h_f05', 'h_f08', 'h_fx3', 'h_fx4', 'h_fx1'],
  HMO = ['h_a14', 'h_mx3', 'h_poln', 'h_a14'],
  HMW = ['h_poln', 'h_a11', 'h_a14', 'h_mx1', 'h_mx4', 'h_mx5', 'h_mx2'],
  BUN = new Set(['h_fmed', 'h_fx1', 'h_fx2', 'h_fx5', 'h_fx6']); /* everyone, tied hair, young, old, working men */
const someone = (R, k, ty, x) => {
  const f = k === 'f',
    o = Object.assign(
      {
        ty,
        k: f ? 'f' : 'm',
        skin: R.p(TONE),
        shirt: R.p(SHIRT),
        pant: R.p(PANT),
        size: f ? R.r(0.9, 0.985) : R.r(0.915, 1.0),
        face: Math.floor(R() * 16777215),
        fat: R.r(-0.35, 0.45),
        age: 0,
        beard: 0,
        g: [],
      },
      x,
    );
  if (!f && o.beard === 0 && !o.clean) o.beard = R.b(0.42) ? 1 : R.b(0.35) ? 3 : 0;
  return o;
};
const sariOn = (o, col, fab) => {
  o.shirt = col[1];
  o.g.push(['saree_skirt', col[0], col[1], fab], ['saree_pallu', col[0], col[1], fab]);
  o.step = 0.72;
  o.pace = [0.72, 1.02];
  return o;
};
const deep = c => {
  const l = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15;
  return c.map(v => (v * 0.7 + l * 0.3) * 0.34);
}; /* the darker, duller shade of a colour */
const jewels = (R, o) => {
  if (R.b(0.75)) o.g.push(['bindi', R.p(hexes('8a1020 b0142a 2a1020'))]);
  if (BUN.has(o.head) && R.b(0.42)) o.g.push(['gajra']);
  return o;
};
const ROLE = {
  office: R => {
    const o = someone(R, 'm', R.p(['office', 'clerk', 'mouche']), {
      shirt: R.p(FORMAL),
      fat: R.r(-0.1, 0.8),
      head: R.p(HM),
      pace: [1.25, 1.6],
    });
    if (R.b(0.62)) o.g.push(['lanyard', R.p(hexes('1f4f8f 8a1f24 1f6a4a 2a2a30'))]);
    if (R.b(0.55)) {
      o.g.push(['laptop']);
      if (R.b(0.4)) o.hs = 'strap';
    } else if (R.b(0.4)) o.g.push(['pack', R.p(hexes('1d2026 2a3340 3a3a3e')), R.p(hexes('30343c 22262e'))]);
    if (R.b(0.24)) o.phone = 1;
    return o;
  },
  officeF: R => {
    const c = R.p(SAREE),
      k = R(),
      o = someone(R, 'f', k < 0.5 ? 'kurti' : k < 0.72 ? 'jacket' : 'saree', { head: R.p(HFEM), pace: [1.1, 1.4] });
    if (o.ty === 'kurti') {
      o.shirt = R.p(COTTON)[0];
      o.pant = R.p(PANT);
      if (R.b(0.4)) o.g.push(['stole', c[0], c[1], R.p(PRINTS)]);
    }
    if (o.ty === 'saree') sariOn(o, R.p(COTTON), R.p(['chiff', 'check', 'flower']));
    o.g.push(['lanyard', R.p(hexes('1f4f8f 8a1f24 2a2a30'))]);
    o.bag = R.p(hexes('3a241a 6a3a24 1d1a1c 7a2a30 a8845a'));
    if (R.b(0.25)) o.phone = 1;
    return jewels(R, o);
  },
  student: R => {
    const t = R.p(['longhair', 'youth', 'tee_', 'shop']),
      o = someone(R, 'm', t === 'tee_' ? 'longhair' : t, {
        shirt: R.p(TEE),
        pant: R.p(DENIM),
        fat: R.r(-0.45, 0.15),
        head: R.p(['h_med', 'h_a08', 'h_mx2', 'h_a09', 'h_mx6', 'h_a11', 'h_a17', 'h_mx4']),
        pace: [1.15, 1.5],
      });
    if (t === 'shop' && R.b(0.5)) o.body = 'b_a17';
    o.g.push(['pack', R.p(hexes('22262e 7a2a24 24406a 3f5a3a 4a4a50 a8642a')), R.p(hexes('30343c 1a1c20 5a5a60'))]);
    if (R.b(0.35)) o.phone = 1;
    else if (R.b(0.3)) o.hs = 'strap';
    return o;
  },
  studentF: R => {
    const o = someone(R, 'f', R.p(['tee', 'tee', 'kurti']), { pant: R.p(DENIM), fat: R.r(-0.4, 0.1), head: R.p(HFY), pace: [1.05, 1.35] });
    o.shirt = o.ty === 'tee' ? R.p(TEE) : R.p(COTTON)[0];
    if (o.ty === 'kurti' && R.b(0.5)) {
      const c = R.p(SAREE);
      o.g.push(['stole', c[0], c[1], R.p(PRINTS)]);
    }
    if (R.b(0.6)) o.g.push(['pack', R.p(hexes('7a2a3a 24406a 3f5a4a 5a4a6a b06a7a')), R.p(hexes('30343c 5a5a60'))]);
    else {
      o.g.push(['books', null, null, 0, true]);
      o.hold = 'bookL';
    }
    if (!o.hold && R.b(0.4)) o.phone = 1;
    return o;
  },
  uncle: R => {
    const o = someone(R, 'm', R.p(['uncle', 'mouche', 'cap', 'office', 'youth']), {
        shirt: R.p(SHIRT),
        fat: R.r(0.1, 1),
        age: R.b(0.45) ? R.r(0.25, 0.8) : 0,
        head: R.p(['h_a14', 'h_poln', 'h_mx1', 'h_mx3', 'h_a11', 'h_mx4']),
        pace: [0.85, 1.2],
      }),
      k = R();
    if (k < 0.22) {
      o.g.push(['shopbag', R.p(hexes('d8d4c8 c23a2a 2f6a8a d8a83a 3f7a4a')), null, 0, true]);
      o.hold = 'bagR';
    } else if (k < 0.36) {
      o.g.push(['tote', null, null, 0, true]);
      o.hold = 'bagL';
    } else if (k < 0.62) o.hs = 'back';
    else if (k < 0.72) o.phone = 1;
    return o;
  },
  man: R => {
    const t = R.p(['shop', 'youth', 'cap', 'mouche', 'longhair', 'clerk']),
      o = someone(R, 'm', t, {
        head: t === 'cap' && R.b(0.5) ? 'h_wood' : R.p(HM),
        pant: R.b(0.4) ? R.p(DENIM) : R.p(PANT),
        pace: [1.0, 1.45],
      }),
      k = R();
    if (t === 'longhair') o.shirt = R.p(TEE);
    if (k < 0.16) o.phone = 1;
    else if (k < 0.26) {
      o.g.push(['shopbag', R.p(hexes('d8d4c8 c23a2a 2f6a8a d8a83a 3f7a4a')), null, 0, true]);
      o.hold = 'bagR';
    } else if (k < 0.36) o.g.push(['pack', R.p(hexes('22262e 4a4a50 3a2a24')), R.p(hexes('30343c 1a1c20'))]);
    return o;
  },
  kurta: R => {
    const o = someone(R, 'm', 'kurta', {
      k: 'm',
      shirt: R.p(R.b(0.7) ? DHOTI : hexes('cfd8df d9c7a0 8fa0a8 b8a88a 6a7f8a')),
      fat: R.r(-0.1, 0.9),
      head: R.p(['h_a15', 'h_a15', 'h_a14', 'h_poln', 'h_mx6', 'h_mx3']),
      age: R.b(0.3) ? R.r(0.3, 0.9) : 0,
      pace: [0.95, 1.25],
    });
    if (o.head !== 'h_a15' && R.b(0.45)) o.g.push(['bandi', R.p(hexes('3a2a20 24303a 4a2a2a 5a5444 2a3a2c')), null, 'cotton']);
    if (R.b(0.3)) o.hs = 'back';
    return o;
  },
  sardar: R => {
    const o = someone(R, 'm', R.p(['uncle', 'office', 'kurta']), {
      shirt: R.p(FORMAL),
      head: 'h_poln',
      beard: 2,
      fat: R.r(0.0, 0.8),
      pace: [1.0, 1.4],
    });
    o.g.push(['turban', R.p(hexes('1f3f7a 8a1f2a e08a2a 2a2a30 1f5a4a 5a2a5a c9b48a'))], [R.b(0.7) ? 'beardS' : 'beardL']);
    return o;
  },
  saree: R => {
    const silk = R.b(0.38),
      o = someone(R, 'f', 'saree', { head: R.p(R.b(0.7) ? HFB : HFEM), fat: R.r(-0.1, 0.85) });
    sariOn(o, silk ? R.p(SILK) : R.b(0.5) ? R.p(SAREE) : R.p(COTTON), silk ? 'silk' : R.p(PRINTS));
    const k = R();
    if (k < 0.42) o.bag = R.p(hexes('3a241a 6a3a24 1d1a1c 7a2a30 a8845a'));
    else if (k < 0.62) {
      o.g.push(['shopbag', R.p(hexes('d8d4c8 c23a2a 2f6a8a d8a83a')), null, 0, true]);
      o.hold = 'bagR';
    } else if (k < 0.74) {
      o.g.push(['tote', null, null, 0, true]);
      o.hold = 'bagL';
    }
    return jewels(R, o);
  },
  aaji: R => {
    const o = someone(R, 'f', 'saree', { head: 'h_fx6', age: R.r(0.65, 1), fat: R.r(0.0, 0.7), size: R.r(0.86, 0.92) });
    if (R.b(0.4)) {
      o.head = 'h_fx6n';
      const c = R.p(R.b(0.5) ? WIDOW : COTTON),
        q = R.p(['chiff', 'check']);
      sariOn(o, c, q);
      o.g.push(['odhni', c[0], c[1], q]);
    } else sariOn(o, R.p(R.b(0.5) ? WIDOW : COTTON), R.p(['chiff', 'check']));
    o.pace = [0.55, 0.72];
    return o;
  },
  ajoba: R => {
    const o = someone(R, 'm', R.p(['uncle', 'kurta', 'uncle']), {
      head: R.p(HMO),
      age: R.r(0.75, 1),
      fat: R.r(-0.3, 0.6),
      size: R.r(0.88, 0.95),
      shirt: R.p(FORMAL),
      pace: [0.55, 0.75],
    });
    if (R.b(0.55)) {
      o.g.push(['cane', null, null, 0, true]);
      o.hold = 'cane';
    } else o.hs = 'backO';
    if (R.b(0.3)) o.g.push(['topi', DHOTI[0]]);
    return o;
  },
  suit: R => {
    const c = R.p(SAREE),
      o = someone(R, 'f', 'kurti', {
        head: R.p(HFEM),
        shirt: c[0],
        pant: R.p([DHOTI[0], DHOTI[1], deep(c[0]), BLACK, deep(c[1])]),
        fat: R.r(-0.2, 0.6),
        pace: [0.95, 1.25],
      });
    o.g.push([R.b(0.6) ? 'dupatta' : 'stole', c[1], c[0], R.p(PRINTS)]);
    if (R.b(0.5)) o.bag = R.p(hexes('3a241a 6a3a24 1d1a1c a8845a'));
    else if (R.b(0.2)) o.phone = 1;
    return jewels(R, o);
  },
  hijab: R => {
    const c = R.p(SAREE),
      o = someone(R, 'f', 'salwar', { shirt: c[0], pant: R.b(0.5) ? deep(c[0]) : R.p([deep(c[1]), BLACK, c[1]]), pace: [0.95, 1.25] });
    if (R.b(0.5)) o.bag = R.p(hexes('3a241a 1d1a1c a8845a'));
    return o;
  },
  burqa: R => {
    const o = someone(R, 'f', 'burqa', { shirt: R.p(BURQ), pace: [0.9, 1.15] });
    if (R.b(0.45)) {
      o.g.push(['shopbag', R.p(hexes('d8d4c8 c23a2a 2f6a8a')), null, 0, true]);
      o.hold = 'bagR';
    }
    return o;
  },
  modern: R => {
    const o = someone(R, 'f', R.p(['tee', 'jacket', 'tee']), {
      shirt: R.p(TEE),
      pant: R.p(DENIM),
      head: R.p(HFY),
      fat: R.r(-0.4, 0.3),
      pace: [1.05, 1.4],
    });
    if (R.b(0.6)) o.bag = R.p(hexes('3a241a 6a3a24 1d1a1c 7a2a30 a8845a'));
    if (R.b(0.4)) o.phone = 1;
    return o;
  },
  jogger: R =>
    someone(R, 'm', 'jogger', {
      g: [['calf_m']],
      shirt: R.p(TEE),
      pant: R.p(hexes('1d2026 24304a 3a3a3e 5a1f24')),
      head: R.p(['h_a08', 'h_biz', 'h_a11', 'h_med', 'h_a17', 'h_mx2', 'h_mx5']),
      fat: R.r(-0.4, 0.4),
      run: 1,
      pace: [2.5, 3.1],
    }),
  joggerF: R =>
    someone(R, 'f', 'tee', {
      shirt: R.p(TEE),
      pant: R.p(hexes('1d2026 24304a 3a3a3e')),
      head: R.p(HFB),
      fat: R.r(-0.4, 0.2),
      run: 1,
      pace: [2.3, 2.75],
    }),
  walker: R =>
    someone(R, 'm', R.p(['longhair', 'youth', 'longhair']), {
      shirt: R.p(TEE),
      pant: R.p(hexes('1d2026 24304a 3a3a3e')),
      head: R.p(['h_a14', 'h_mx1', 'h_poln', 'h_mx3']),
      fat: R.r(0.2, 1),
      age: R.b(0.5) ? R.r(0.4, 0.9) : 0,
      pace: [1.5, 1.8],
    }),
  tourist: R => {
    const f = R.b(0.45),
      o = someone(R, f ? 'f' : 'm', f ? 'tee' : R.p(['shop', 'youth', 'longhair']), {
        shirt: R.p(TEE),
        pant: R.p(hexes('8a7a5a 6a6a5a 3d5270 a89a7a')),
        head: f ? R.p(['h_f08', 'h_f05']) : R.p(['h_a08', 'h_a11', 'h_mx5']),
        skin: R.p(hexes('c89a78 b98563 d0a488 a9734c')),
        clean: 1,
        pace: [0.8, 1.1],
      });
    if (R.b(0.6)) o.g.push(['sunhat', R.p(hexes('e6d8b4 d0b890 c9a878')), R.p(hexes('2a2a30 7a2a24 24406a'))]);
    o.g.push(['camera'], ['pack', R.p(hexes('3f5a3a a8642a 24406a 4a4a50')), R.p(hexes('30343c 5a5a60'))]);
    return o;
  },
  sadhu: R => {
    const saf = R.p(vivid('d9741c cf6618 dc842c c4601c')),
      o = someone(R, 'm', 'kurta', {
        shirt: saf,
        head: 'h_poln',
        beard: 2,
        age: R.r(0.45, 0.95),
        fat: R.r(-0.45, 0.1),
        hair: 1,
        pace: [0.7, 0.95],
      });
    o.g.push(
      ['jata', saf, o.age > 0.6 ? [0.42, 0.4, 0.37] : [0.05, 0.04, 0.035]],
      ['beardL'],
      ['towel', saf, srgb('#f0c060'), 'cotton'],
      ['staff', null, null, 0, true],
      ['kaman', null, null, 0, true],
    );
    o.hold = 'staff';
    return o;
  },
  /* people at work */
  dabbawala: R => {
    const w = R.p(DHOTI),
      o = someone(R, 'm', R.p(['uncle', 'office', 'mouche']), {
        shirt: w,
        pant: R.p(DHOTI),
        head: R.p(HMW),
        beard: 1,
        fat: R.r(-0.2, 0.4),
        age: R.b(0.3) ? R.r(0.3, 0.7) : 0,
        pace: [1.35, 1.6],
      });
    o.g.push(['topi', DHOTI[0]]);
    if (R.b(0.6)) {
      o.g.push(['crate', null, null, 0, true]);
      o.hold = 'crate';
    } else {
      o.g.push(['tins', null, null, 0, true]);
      o.hold = 'bagR';
    }
    return o;
  },
  coolie: R => {
    const r = R.p(vivid('a8221c 9c2420 b02c22')),
      o = someone(R, 'm', R.p(['lungi', 'youth', 'youth']), {
        shirt: r,
        pant: R.p(hexes('4a4438 3a3a3a 6a5a42')),
        head: R.p(HMW),
        beard: R.b(0.7) ? 1 : 3,
        fat: R.r(-0.3, 0.3),
        pace: [1.1, 1.4],
      });
    o.g.push(['badge'], ['ring', r, srgb('#efe6d8')]);
    if (o.ty === 'lungi') o.g.push(['lungi', DHOTI[0], DHOTI[1], 'cotton'], ['calf_m']);
    if (R.b(0.7)) {
      o.g.push(['cases', R.p(hexes('7a2a24 24406a 4a3a2a 2a4a3a 6a6a70')), null, 0, true], ['sackL', null, null, 0, true]);
      o.hold = 'case2';
    } else {
      o.g.push(['case', R.p(hexes('7a2a24 24406a 4a3a2a')), null, 0, true]);
      o.hold = 'bagR';
    }
    return o;
  },
  labour: R => {
    const l = R.p(LUNGI),
      o = someone(R, 'm', R.p(['ganjis', 'ganji', 'ganjis']), {
        shirt: R.p(DHOTI),
        pant: R.p(PANT),
        head: R.p(HMW),
        fat: R.r(-0.4, 0.1),
        pace: [1.0, 1.3],
      });
    if (o.ty === 'ganjis') o.g.push(['lungi_half', l[0], l[1], R.p(['madras', 'cotton'])], ['calf_m']);
    o.g.push([R.b(0.5) ? 'gamcha' : 'towel', R.p(hexes('b02a20 2f5a8a 3f7a4a')), srgb('#efe6d8'), 'gamcha']);
    return o;
  },
  porter: R => {
    const o = ROLE.labour(R),
      k = R();
    if (k < 0.45) {
      o.g.push(['bundle', R.p(hexes('d8d0c0 8a5a3a 5a6a8a a04a3a')), R.p(DHOTI), 0, true], ['ring', DHOTI[1]]);
      o.hold = 'head1';
    } else {
      o.g.push(['sackL', null, null, 0, true]);
      o.hold = 'bagL';
    }
    return o;
  },
  chaiwala: R => {
    const o = someone(R, 'm', R.p(['ganji', 'youth', 'lungi']), {
      shirt: R.p(SHIRT),
      pant: R.p(PANT),
      fat: R.r(-0.4, 0.3),
      pace: [1.15, 1.4],
    });
    if (o.ty === 'lungi') {
      const l = R.p(LUNGI);
      o.g.push(['lungi', l[0], l[1], 'madras'], ['calf_m']);
    }
    o.g.push(
      ['rack', null, null, 0, true],
      ['kettleL', null, null, 0, true],
      ['towel', R.p(hexes('b02a20 2f5a8a')), srgb('#efe6d8'), 'gamcha'],
    );
    o.hold = 'bags';
    return o;
  },
  koli: R => {
    const c = R.p(KOLI),
      o = someone(R, 'f', 'saree', { head: R.p(HFB), shirt: R.p(KOLI)[0], fat: R.r(0.1, 0.7), size: R.r(0.9, 0.96), pace: [1.0, 1.25] });
    o.g.push(
      ['nauvari', c[0], c[1], 'check'],
      ['saree_pallu', c[0], c[1], 'check'],
      ['calf_f'],
      ['gajra'],
      ['bindi', srgb('#b0142a')],
      ['fishb', null, null, 0, true],
    );
    o.hold = 'head1';
    return o;
  },
  veg: R => {
    const o = someone(R, 'f', 'saree', { head: R.p(HFB), fat: R.r(-0.2, 0.5) });
    sariOn(o, R.p(COTTON), R.p(['check', 'flower']));
    o.g.push(['veg', null, null, 0, true]);
    o.hold = 'head1';
    o.pace = [0.9, 1.1];
    return jewels(R, o);
  },
  sweeper: R => {
    const o = someone(R, 'm', 'youth', {
      shirt: srgb('#9a8a5a'),
      pant: srgb('#6a5f42'),
      head: R.p(HMW),
      fat: R.r(-0.3, 0.3),
      pace: [0.42, 0.55],
    });
    o.g.push(['vest_hv', srgb('#ff6a10'), null, 'hivis'], ['broom', null, null, 0, true]);
    o.hold = 'broom';
    return o;
  },
  traffic: R => {
    const o = someone(R, 'm', 'youth', {
      shirt: srgb('#f2f2ee'),
      pant: KHAKI,
      head: R.p(['h_poln', 'h_mx1', 'h_mx4', 'h_mx3']),
      beard: 1,
      fat: R.r(0.0, 0.6),
      size: R.r(0.95, 1.0),
    });
    o.g.push(['pcap', srgb('#efeee8'), srgb('#20304a')], ['whistle'], ['gloves_m', WHITE, null, 'cotton']);
    return o;
  },
  guard: R => {
    const c = R.p(hexes('4a5f80 5a6a7a 6a6a5a')),
      o = someone(R, 'm', 'youth', {
        shirt: c,
        pant: srgb('#23283a'),
        head: R.p(HMW),
        beard: 1,
        fat: R.r(-0.1, 0.7),
        age: R.b(0.4) ? 0.5 : 0,
      });
    o.g.push(['pcap', srgb('#23283a'), srgb('#a8863a')], ['whistle']);
    o.hs = R.p(['back', '', 'fold']);
    return o;
  },
  police: R => someone(R, 'm', 'police', { shirt: KHAKI, pant: KHAKI, prop: 'lathi', beard: 1, clean: 1, fat: R.r(-0.1, 0.5) }),
  rider: R => {
    const c = R.p([
        ['e23a2a', '1d1d20'],
        ['f07a1a', '1d1d20'],
        ['1f8a5a', 'f0f0ea'],
        ['f2c21a', '2a2a2a'],
      ]).map(x => srgb('#' + x)),
      o = someone(R, 'm', R.p(['longhair', 'youth']), {
        shirt: c[0],
        pant: R.p(DENIM),
        fat: R.r(-0.4, 0.3),
        head: R.p(HM),
        pace: [1.3, 1.6],
      });
    o.g.push(['box', c[0], c[1]], ['helmetB', R.p(hexes('1a1a1e 7a1a1a 24406a c8c8c8'))]);
    o.rig = o.g;
    return o;
  },
  builder: R => {
    const o = someone(R, 'm', R.p(['youth', 'ganji', 'youth']), {
      shirt: R.p(hexes('5a6a8a 7a6a5a 8a8a80 4a5a4a')),
      pant: R.p(PANT),
      head: R.p(HMW),
      fat: R.r(-0.4, 0.2),
      pace: [0.95, 1.2],
    });
    o.g.push(['helmet', R.p(vivid('e8b01c e8b01c e4e4de 2f5f9c'))]);
    if (o.ty === 'youth') o.g.push(['vest_hv', R.p(hexes('ff6a10 c8e010')), null, 'hivis']);
    return o;
  },
  builderF: R => {
    const o = someone(R, 'f', 'saree', { head: R.p(['h_fmedn', 'h_fx2n']), fat: R.r(-0.3, 0.2) });
    const c = R.p(COTTON),
      q = R.p(['flower', 'chiff']);
    sariOn(o, c, q);
    o.g.push(['odhni', c[0], c[1], q], ['pan', null, null, 0, true]);
    o.hold = 'head1';
    o.pace = [0.85, 1.05];
    return o;
  },
  /* sellers: the goods beside them are placed by the simulation */
  peanut: R => {
    const o = someone(R, 'm', R.p(['youth', 'lungi', 'cap']), {
      head: R.p(['h_a14', 'h_mx4', 'h_wood', 'h_mx1']),
      fat: R.r(-0.3, 0.3),
      pace: [0.6, 0.8],
    });
    if (o.ty === 'lungi') {
      const l = R.p(LUNGI);
      o.g.push(['lungi', l[0], l[1], 'madras'], ['calf_m']);
    }
    o.g.push(['conetray', null, null, 0, true]);
    o.hold = 'tray';
    return o;
  },
  balloon: R => {
    const o = someone(R, 'm', R.p(['youth', 'cap', 'shop']), { ball: 1, pace: [0.6, 0.85] });
    return o;
  },
  flowers: R => {
    const o = someone(R, 'f', 'saree', { head: R.p(['h_fmed', 'h_fx2', 'h_fx6']), fat: R.r(0.0, 0.7), age: R.b(0.4) ? R.r(0.4, 0.9) : 0 });
    sariOn(o, R.p(COTTON), R.p(['check', 'flower']));
    o.g.push(['gajra']);
    o.hold = 'garland';
    return jewels(R, o);
  },
  shine: R => {
    const o = someone(R, 'm', R.p(['ganji', 'youth']), { fat: R.r(-0.4, 0.2), head: R.p(HMW) });
    o.g.push(['brush', null, null, 0, true], ['towel', R.p(hexes('b02a20 2f5a8a')), srgb('#efe6d8'), 'gamcha']);
    o.hold = 'shine';
    return o;
  },
  news: R => {
    const o = someone(R, 'm', R.p(['uncle', 'youth', 'cap']), {
      head: R.p(['h_a14', 'h_wood', 'h_poln']),
      age: R.b(0.5) ? R.r(0.3, 0.8) : 0,
    });
    o.g.push(['papers', null, null, 0, true]);
    o.hold = 'papers';
    return o;
  },
  cook: R => {
    const o = someone(R, 'm', 'uncle', { shirt: R.p(SHIRT), fat: R.r(0.1, 0.9), head: R.p(HMW) });
    o.g.push(['apron', R.p(hexes('e8e4d8 2f5a8a 7a2a24 3f6a4a')), null, 'cotton'], ['ladle', null, null, 0, true]);
    if (R.b(0.4)) o.g.push(['towel', R.p(hexes('b02a20 2f5a8a')), srgb('#efe6d8'), 'gamcha']);
    o.hold = 'fry';
    return o;
  },
  bhel: R => {
    const o = ROLE.peanut(R);
    o.g = o.g.filter(q => q[0] !== 'conetray');
    o.g.push(['towel', R.p(hexes('b02a20 2f5a8a')), srgb('#efe6d8'), 'gamcha']);
    o.hold = 'serve';
    return o;
  },
  corn: R => {
    const o = someone(R, R.b(0.4) ? 'f' : 'm', 'youth', { fat: R.r(-0.3, 0.3), head: R.p(HMW) });
    if (o.k === 'f') {
      o.ty = 'saree';
      o.head = R.p(HFB);
      o.beard = 0;
      sariOn(o, R.p(COTTON), 'check');
    }
    o.g.push(['fanR', null, null, 0, true]);
    o.hold = 'fanS';
    return o;
  },
  coconut: R => {
    const o = R.b(0.5) ? ROLE.labour(R) : ROLE.bhel(R);
    o.hold = 'serve';
    return o;
  },
  vegseller: R => {
    const o = ROLE.flowers(R);
    o.g = o.g.filter(q => q[0] !== 'gajra');
    o.hold = 'xleg';
    return o;
  },
  fishseller: R => {
    const o = ROLE.koli(R);
    o.g = o.g.filter(q => q[0] !== 'fishb');
    o.hold = 'xleg';
    return o;
  },
  vadapav: R => ROLE.cook(R),
  panipuri: R => ROLE.bhel(R),
  gola: R => ROLE.bhel(R),
  cane: R => ROLE.coconut(R),
  paan: R => {
    const o = ROLE.uncle(R);
    o.g = o.g.filter(q => !q[4]);
    o.g.push(['towel', R.p(hexes('b02a20 2f5a8a')), srgb('#efe6d8'), 'gamcha']);
    o.phone = 0;
    o.hs = null;
    o.hold = 'serve';
    return o;
  },
  hathgadi: R => {
    const o = ROLE.labour(R);
    o.hold = 'pull';
    o.pace = [0.7, 0.85];
    return o;
  },
  keeper: R => {
    const o = R.b(0.72) ? ROLE.uncle(R) : ROLE.suit(R);
    o.hold = o.hs = null;
    o.phone = 0;
    o.g = o.g.filter(q => !q[4]);
    return o;
  },
};
ROLE.shop = R => {
  const o = ROLE.man(R);
  return o;
};
/* how often each kind turns up, by the character of the street */
const MIXES = {
  bazaar:
    'man 20 uncle 14 saree 18 suit 12 hijab 6 burqa 8 kurta 9 porter 7 labour 4 student 3 studentF 3 aaji 3 ajoba 2 sardar 1.5 chaiwala 2 veg 2 rider 1.5 dabbawala 1.5 koli 1',
  station:
    'office 22 officeF 14 student 8 studentF 7 man 14 uncle 8 saree 8 suit 7 coolie 6 dabbawala 4 burqa 2 hijab 2 kurta 2 aaji 1.5 ajoba 1.5 sardar 1.5 rider 1 tourist 1 porter 1',
  office:
    'office 34 officeF 22 man 10 student 5 studentF 4 uncle 6 dabbawala 5 chaiwala 4 rider 3 suit 4 saree 4 sardar 2 kurta 1 tourist 1',
  promenade:
    'man 12 modern 12 saree 9 suit 9 uncle 8 student 10 studentF 10 ajoba 5 aaji 5 walker 6 office 5 officeF 3 tourist 4 kurta 2 sardar 2 burqa 2 hijab 2',
  tourist:
    'tourist 16 man 14 modern 10 saree 12 suit 10 student 8 studentF 8 uncle 8 kurta 3 burqa 3 hijab 3 sardar 2 ajoba 2 aaji 2 sadhu .6',
  causeway:
    'man 14 modern 14 tourist 9 saree 11 suit 11 student 8 studentF 8 uncle 7 burqa 4 hijab 3 kurta 3 office 3 porter 1.5 koli 1 rider 2 sardar 1.5',
  dock: 'labour 16 porter 14 man 18 office 14 uncle 10 officeF 5 kurta 5 saree 4 coolie 1 rider 2 builder 3 chaiwala 3',
  home: 'man 14 uncle 13 saree 17 suit 13 aaji 5 ajoba 5 student 8 studentF 8 modern 4 burqa 3 hijab 3 kurta 3 veg 2 rider 2 koli 1 sardar 1.5 dabbawala 1',
};
for (const k in MIXES) {
  const q = MIXES[k].split(' '),
    L = [];
  let t = 0;
  for (let i = 0; i < q.length; i += 2) L.push([q[i], (t += +q[i + 1])]);
  L.t = t;
  MIXES[k] = L;
}
const drawMix = (R, k) => {
  const L = MIXES[k] || MIXES.home,
    x = R() * L.t;
  for (const q of L) if (x <= q[1]) return q[0];
  return 'man';
};
/* p.role: one short fixed word for what somebody is; p.o.k says man or woman */
const ROLENAME = {
  officeF: 'office',
  studentF: 'student',
  joggerF: 'jogger',
  builderF: 'builder',
  shop: 'man',
  fishseller: 'koli',
  panipuri: 'bhel',
  gola: 'bhel',
  cane: 'coconut',
  paan: 'vendor',
};
const roleOf = (R, k) => {
  const o = ROLE[k](R);
  o.role = ROLENAME[k] || k;
  if (o.beard && o.k === 'm') o.age = Math.min(0.99, o.age || 0) + o.beard;
  return o;
};
/* into a raincoat and out of it again */
const RAINCOL = vivid('d8b020 2a4a7a 3a6a4a 7a2a2a 1f2630 c86a2a 4a8a8a e0dcc8'),
  COATABLE = new Set(['office', 'clerk', 'mouche', 'shop', 'youth', 'cap', 'longhair', 'uncle', 'tee', 'kurti', 'jacket', 'jogger']);
function coatOn(p, R) {
  const o = p.o;
  if (
    o.coat ||
    !COATABLE.has(o.ty) ||
    o.ty0 !== o.ty ||
    o.ball ||
    o.prop ||
    o.rig ||
    (o.g || []).some(q =>
      ['saree_skirt', 'lungi', 'lungi_half', 'pack', 'box', 'apron', 'vest_hv', 'helmet', 'nauvari', 'crate', 'turban'].includes(q[0]),
    )
  )
    return false;
  const f = o.k === 'f',
    c = R.p(RAINCOL);
  o.coat = { body: o.body, g: o.g, bag: o.bag };
  o.body = f ? 'b_f08' : 'b_a09';
  o.g = (o.g || [])
    .filter(q => q[4] || q[0] === 'bindi')
    .concat([
      [f ? 'raincoat_f' : 'raincoat_m', c, c, 'oil'],
      ['hood', c],
    ]);
  o.bag = null;
  o.umb = null;
  p.ub = null;
  p.wear = null;
  return true;
}
function coatOff(p) {
  const o = p.o,
    c = o.coat;
  if (!c) return;
  o.body = c.body;
  o.g = c.g;
  o.bag = c.bag;
  o.coat = null;
  p.wear = null;
}
/* the older entry point: police, crews, cab drivers, and 0 for anyone at all */
function outfit(R, kind) {
  if (typeof kind === 'string' && ROLE[kind]) return roleOf(R, kind);
  if (kind === 'goon' || kind === 'cabbie') {
    const ty = R.p(ROUGHS),
      o = someone(R, 'm', ty, { head: ty === 'cap' ? 'h_wood' : R.p(HM), shirt: ty === 'longhair' ? R.p(TEE) : R.p(SHIRT) });
    o.age += o.beard;
    o.role = kind === 'goon' ? 'goon' : 'driver';
    return o;
  }
  const o = roleOf(R, drawMix(R, 'home'));
  o.hold = o.hs = null;
  o.g = o.g.filter(q => !q[4]);
  return o;
}
