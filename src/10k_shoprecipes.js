/* ============================================================
   10k  WHAT EACH TRADE LOOKS LIKE INSIDE, and the hand that opens rooms ahead of you and closes them behind you
   ============================================================ */
const GRAIN = {
  rice: '#f2ecdc',
  dal: '#e0a02c',
  chana: '#c89a5a',
  mung: '#6a8a3a',
  rajma: '#7a2c22',
  sugar: '#f8f8f4',
  atta: '#ead8b0',
  chilli: '#a81c14',
  haldi: '#e0a01c',
  dhania: '#a88a4a',
  jeera: '#7a5a34',
  cashew: '#ead8b4',
  almond: '#a8683a',
  raisin: '#8a5a2c',
  pista: '#9ab06a',
  dates: '#4a2414',
};
/* a row of open sacks along a wall or a counter, each with its card */
const sacks_ = (C, x, z, dx, dz, L) => {
  L.forEach((k, i) => {
    const X = x + dx * i,
      Z = z + dz * i;
    C.fr(X, 0, Z, 0);
    C.b.shade(0.45, 1, 0, 0.6);
    C.put('sack', 0, 0, 0, { sx: 0.44, sy: 0.62, sz: 0.44, yaw: C.R() * 6, t1: tcol(GRAIN[k]), b: C.R.r(0.9, 1.05) });
    C.tag(0, 0.64, 0.08, C.R.p([38, 44, 52, 60, 85, 110, 140]), 2.2, 0xffffff);
    C.done();
    C.solid(-0.22, -0.22, 0.22, 0.22, 0.6);
  });
};
const ropeOf = (C, k, y, z, step, fam, cl, sc = 1) => {
  C.fr(0, 0, 0, 0);
  const { W, R, g } = C;
  g.mat(K.plain, 0xd8c8a0, 0.8);
  g.box(-W, y - 0.003, z - 0.003, W, y + 0.003, z + 0.003, 'lr');
  C.done();
  C.b.shade(0.9, 1);
  let i = R.i(0, 20);
  for (let x = -W + 0.12; x < W - 0.1;) {
    const n = R.i(3, 6),
      c = fam ? GT.C[fam + (i++ % PFAM[fam])] : null,
      t = cl ? R.p(cs_(cl)) : null;
    for (let q = 0; q < n && x < W - 0.1; q++, x += step)
      C.put(k, x, y, z, { cell: c || undefined, t1: t || undefined, s: sc, yaw: R.r(-0.2, 0.2), b: R.r(0.88, 1.05) });
    x += R.r(0.02, 0.14);
  }
};
const VEGP = [
    ['ball', 0.036, 'c81c14 d83c1c e0502c', '#3c7a2c', 3],
    ['ball', 0.034, 'a8442c b85a3a 8a2a3a', null, 3],
    ['egg', 0.034, 'b89a6a a88a5a c8a878', null, 3],
    ['cone', 0.03, '3a1c4a 4a2458 2a1438', null, 2],
    ['caul', 0.19, 'f2ecd8', null, 1],
    ['leaf', 1, '3c7a2c 2f6a24 5a9a3c'],
    ['cone', 0.022, '4a8a2c 5a9a34', null, 2],
    ['cone', 0.026, 'e8701c d8641c', null, 2],
    ['ball', 0.085, '9ac86a b0d484 8abf5c', null, 1],
    ['cob', 0.05, 'f0c83c', null, 1],
  ],
  FRUITP = [
    ['ball', 0.04, 'c81c1c d83c24 b8141c e05a3c', null, 3],
    ['ball', 0.042, 'f0901c e8801c', null, 3],
    ['mango', 0.046, 'f0b01c e8981c f0c83c d8a01c', '#5a7a2c', 3],
    ['nana', 1, 'f0c83c e8bc34 d8c44a'],
    ['ball', 0.043, 'a8c84a b8d05a c8d86a', null, 3],
    ['pine', 0.2, 'c88a2c b8782a'],
    ['grape', 1.3, '4a1c3c 5a7a2c 3a1430 7a9a3c'],
    ['melon', 0.13, '2f6a34 3c7a3c', '#9ac07a', 1],
    ['ball', 0.046, 'b8283c a01c34', '#7a1424', 2],
    ['coco', 0.066, '6a4a2c 5a3c24', null, 2],
  ],
  FLO = [
    ['heap', 0.4, 'e8841c f0a01c'],
    ['heap', 0.4, 'f0c01c f4d03c'],
    ['heap', 0.4, 'c81c3c a8142c'],
    ['heap', 0.4, 'f4f0e4 f8f4ec'],
    ['rose', 1, 'c8142c e87a9c f0e0c0 f0b03c'],
    ['heap', 0.36, 'f8f6ee f4f0e0'],
    ['heap', 0.4, 'e87aa8 d85a90'],
  ];
/* the picture-perfect clinic, the photographer's corner and other odd corners */
const EXTRA = {
  *photo(C, o, sg) {
    const { W, D, H, g } = C;
    C.wall('B');
    const cl = C.R.p([0x5a7a9a, 0x8a7a6a, 0x3a5a4a]);
    g.mat(K.plaster, cl, 0.9);
    g.quad([-W + 0.1, 0.04, 0.02], [W - 0.1, 0.04, 0.02], [W - 0.1, H - 0.3, 0.02], [-W + 0.1, H - 0.3, 0.02]);
    g.quad([-W + 0.1, 0.012, 1.1], [W - 0.1, 0.012, 1.1], [W - 0.1, 0.04, 0.02], [-W + 0.1, 0.04, 0.02]);
    C.done();
    C.fr(0, 0, -D + 0.6, 0);
    C.b.shade(0.7, 1, 0, 1);
    C.put('stool', 0, 0, 0, { t1: tcol('#1c1c20') });
    C.fr(0, 0, -D + 1.75, PI);
    C.put('cam', 0, 0, 0, {});
    C.fr(sg * (W - 0.45), 0, -D + 0.95, -sg * 0.8 + (sg > 0 ? 0 : 0));
    C.put('lite', 0, 0, 0, {});
    C.solid(-0.2, -0.2, 0.2, 0.2, 1.4);
    yield;
  },
  *exam(C, o, sg) {
    const { W, D, H, g } = C;
    C.fr(-sg * (W - 0.36), 0, -D + 1.15, PI / 2);
    C.b.shade(0.7, 1, 0, 1);
    C.put('xbed', 0, 0, 0, { t1: tcol('#2a5a4a'), t2: tcol('#e8f0f0') });
    C.solid(-0.9, -0.32, 0.9, 0.32, 0.8);
    C.fr(-sg * (W - 0.72), 0, 0, 0);
    g.mat(K.metal, 0xb8bcc0, 0.3, 0.8);
    g.box(-0.01, 2.02, -D + 0.1, 0.01, 2.04, -D + 2.2);
    g.cloth(0.9);
    g.lay = K.plain;
    g.col = srgb(0x7ab0a0);
    g.fl = 0;
    g.us = 1;
    g.sheet([0.35, 2.02].map(y => Array.from({ length: 15 }, (_, i) => [Math.sin(i * 1.9) * 0.035, y, -D + 1.5 + i * 0.05])));
    g.sheet(
      [0.35, 2.02].map(y =>
        Array.from({ length: 15 }, (_, i) => [Math.sin((14 - i) * 1.9) * 0.035 - 0.002, y, -D + 1.5 + (14 - i) * 0.05]),
      ),
    );
    C.done();
    yield;
  },
  *dent(C, o, sg) {
    const { W, D } = C;
    C.fr(-sg * 0.15, 0, -D + 1.05, sg > 0 ? 0.25 : PI - 0.25);
    C.b.shade(0.8, 1, 0, 1);
    C.put('dent', 0, 0, 0, { t1: tcol(C.R.p(['#2a7a8a', '#3a5a9a', '#5a8a5a'])) });
    C.solid(-0.9, -0.4, 0.9, 0.4, 1);
    yield;
  },
  *copy(C, o, sg) {
    const { W, D, R } = C;
    for (const s of [-1, 1]) {
      C.fr(s * (W - 0.46), 0, -1.35 - (s > 0 ? 0.5 : 0), (-s * PI) / 2);
      C.b.shade(0.7, 1, 0, 1);
      C.put('copier', 0, 0, 0, {});
      C.solid(-0.62, -0.36, 0.45, 0.36, 1.1);
      if (W < 1.5) break;
    }
    yield;
  },
  *keys(C, o, sg) {
    const { W, H, D } = C;
    yield* C.pegs(
      nearS(sg < 0),
      ...C.run(nearS(sg < 0), 0.6, 1.9),
      0.9,
      2.1,
      [
        ['keyr', 0.39],
        ['keyr', 0.39],
        ['keyr', 0.39],
        ['keyr', 0.39],
        ['keyr', 0.39],
        ['keyr', 0.39],
      ].map(r => [...r, , , 0.02]),
      { board: 0x2a4a3a, dy: 0.07 },
    );
  },
};
const kid_ = (id, st, cl, fam, z, sc) => [id, st, cl, fam, z, sc];
/* work rooms */
const WORK = {
  *tailor(C, sg, o) {
    const { r, W, D, R, H, g } = C;
    yield* C.shelf('B', -W + 0.02, W - 0.02, boards_(1.9, 4, 0.5), 0.36, [['bol'], ['sui', 'bol'], ['sui']], { m: WD[2], tag: 0, loft: 1 });
    r.top = 2.3;
    const n = W > 1.6 ? 2 : 1;
    for (let i = 0; i < 2; i++) {
      const s = i ? -sg : sg;
      C.fr(s * (W - 0.34), 0, -1.35 - i * 0.5, (-s * PI) / 2);
      C.b.shade(0.7, 1, 0, 0.8);
      C.put('tabl', 0, 0, 0, { sx: 0.95, sy: 0.74, sz: 0.48, t1: tcol('#8a5a34') });
      C.solid(-0.5, -0.26, 0.5, 0.26, 0.8);
      C.b.shade(1, 1);
      C.put('sew', 0.05, 0.735, -0.02, { t1: R.p(cs_(CLOTHC)) });
      C.put('fold', -0.3, 0.735, 0.02, { sx: 0.26, sy: 0.05, sz: 0.24, t1: R.p(cs_(SHIRTC)), cell: GT.C.fab9 });
      C.b.shade(0.6, 1, 0, 0.5);
      C.put('stool', 0, 0, 0.52, { t1: tcol('#8a5a34') });
      r.seats.push([...C.at(0, 0, 0.52), C.b.yaw + PI]);
      if (i === 0) r.keep.push([s * (W - 0.95), -1.35, (s * PI) / 2]);
      yield;
    }
    /* the cutting table */ C.fr(0, 0, -D + 1.15, 0);
    C.b.shade(0.7, 1, 0, 0.9);
    C.put('tabl', 0, 0, 0, { sx: W * 1.1, sy: 0.92, sz: 0.7, t1: tcol('#b98a58') });
    C.solid(-W * 0.55, -0.36, W * 0.55, 0.36, 0.95);
    r.ctr = { x: 0, z: -D + 1.15, w: W * 1.1, d: 0.7, yaw: 0, h: 0.92 };
    C.b.shade(1, 1);
    C.put('fold', -0.2, 0.912, 0, { sx: 0.7, sy: 0.02, sz: 0.5, t1: R.p(cs_(SHIRTC)), cell: GT.C.fab3, yaw: 0.2 });
    C.put('fold', 0.35, 0.912, 0.05, { sx: 0.3, sy: 0.12, sz: 0.26, t1: R.p(cs_(CLOTHC)), cell: GT.C.fab9 });
    r.keep.push([0.1, -D + 0.62, 0]);
    for (let i = 0; i < 9; i++) C.put('spool', -0.5 + i * 0.035, 0.912, -0.24, { t1: R.p(cs_(CLOTHC)) });
    yield;
    const [a, b] = C.run(nearS(sg > 0), 0.45, 1.15 + 0.2);
    yield* C.rail(nearS(sg > 0), a - 0.1, b + 0.2, 1.95, 0.26, 'shirt', cs_(SHIRTC), { up: H - 1.95, pat: [3, 9, 9, 2] });
    yield;
    C.fr(sg * (r.ox - 0.3), 0, -0.55, -sg * 0.3);
    C.b.shade(0.7, 1, 0, 1.6);
    C.put('form', 0, 0, 0, { t1: R.p(cs_(SHIRTC)), cell: GT.C.fab9 });
    C.solid(-0.2, -0.2, 0.2, 0.2, 1.5);
    r.que.push([-0.2, -D + 1.95, PI], [0.5, -D + 2.2, PI]);
    r.brow.push([-sg * (W - 0.85), -0.75, (-sg * PI) / 2]);
    C.mirror(nearS(sg < 0), C.run(nearS(sg < 0), 0.42, 0.42)[0], 1.2, 0.32, 1.5);
  },
  *laundry(C, sg, o) {
    const { r, W, D, R, H } = C;
    yield* C.shelf('B', -W + 0.02, W - 0.02, boards_(2.2, 5, 0.3), 0.4, [['fol', 'tow'], ['fol'], ['fol', 'tow']], {
      m: WD[4],
      tag: 0,
      bay: 0.62,
    });
    r.top = 2.55;
    yield* C.rail(nearS(sg < 0), ...C.run(nearS(sg < 0), 0.5, D - 0.7), 2.05, 0.28, 'shirt', cs_(SHIRTC), {
      up: H - 2.05,
      pat: [3, 9, 9, 2],
      step: 0.05,
    });
    yield;
    const cz = -Math.min(1.5, D - 1.9);
    C.fr(-sg * 0.3, 0, cz, 0);
    C.b.shade(0.7, 1, 0, 0.9);
    C.put('tabl', 0, 0, 0, { sx: W * 1.3, sy: 0.88, sz: 0.78, t1: tcol('#e8dcc0') });
    C.solid(-W * 0.65, -0.4, W * 0.65, 0.4, 0.9);
    r.ctr = { x: -sg * 0.3, z: cz, w: W * 1.3, d: 0.78, yaw: 0, h: 0.88 };
    C.b.shade(1, 1);
    C.put('fold', 0, 0.87, 0, { sx: W * 1.2, sy: 0.02, sz: 0.72, t1: tcol('#e4dcc8'), cell: GT.C.fab9 });
    C.put('iron', 0.1, 0.89, 0.08, { s: 0.28, yaw: 0.5, t1: tcol('#2a2a2e') });
    C.put('fold', -0.35, 0.89, 0.02, { sx: 0.42, sy: 0.02, sz: 0.55, t1: tcol('#f0f0ea'), cell: GT.C.fab3 });
    for (let i = 0; i < 3; i++)
      C.put('fold', 0.48 + (i % 2) * 0.02, 0.89 + i * 0.04, -0.12, { sx: 0.3, sy: 0.036, sz: 0.26, t1: R.p(cs_(SHIRTC)), cell: GT.C.fab9 });
    r.keep.push([-sg * 0.3, cz - 0.72, 0]);
    r.que.push([-sg * 0.3, cz + 0.8, PI], [-sg * 0.3 + 0.6, cz + 0.95, PI]);
    C.stuff([
      ['bask', sg * (W - 0.34), -0.6, { sx: 0.52, sy: 0.5, sz: 0.52, t1: 0 }],
      ['heap', sg * (W - 0.34), -1.2, { s: 0.52, t1: tcol('#e8e4d8') }],
    ]);
  },
  *cycle(C, sg, o) {
    const { r, W, D, R, H } = C;
    for (let i = 0; i < 3; i++) {
      const z = -0.75 - i * 0.62;
      if (z < -D + 1.2) break;
      C.fr(sg * (W - 0.62) * 0.4, 0, z, 0.0);
      C.b.shade(0.6, 1, 0, 0.9);
      C.put('cyc', 0, 0, 0, { t1: R.p(cs_('c8281c 1c5cb0 1f7a4a 1c1c22 e8b01c')), b: 1 });
      C.solid(-0.85, -0.12, 0.85, 0.12, 1);
      yield;
    }
    yield* C.shelf(
      'B',
      -W + 0.02,
      W - 0.02,
      boards_(1.7, 4, 0.2),
      0.3,
      [
        ['elb', 'sho'],
        ['elb', 'pnt'],
        ['sho', 'elb'],
      ],
      { m: WD[5] },
    );
    r.top = 2.05;
    yield* C.pegs(
      nearS(sg < 0),
      ...C.run(nearS(sg < 0), 0.5, D - 0.4),
      0.9,
      2.2,
      [
        ['span', 0.06],
        ['plir', 0.07, 'c8281c 1c5cb0'],
        ['blis', 0.075, , 'bli'],
      ],
      { board: 0xb98a58, good: 'polish' },
    );
    C.wall(nearS(sg > 0));
    C.b.shade(0.9, 1);
    const [a, b] = C.run(nearS(sg > 0), 0.6, D - 0.5);
    for (let x = a + 0.3; x < b - 0.3; x += 0.34) C.put('tyre', x, 1.55 + R.r(0, 0.1), 0.1, { s: 0.62, sz: 0.5 });
    yield;
    r.keep.push([-sg * W * 0.4, -D + 0.85, 0]);
    r.que.push([-sg * W * 0.55, -0.7, PI]);
    r.ctr = { x: -sg * W * 0.3, z: -D + 1.2, w: 0.7, d: 0.4, yaw: 0, h: 0.8 };
    C.fr(r.ctr.x, 0, r.ctr.z, 0);
    C.put('tabl', 0, 0, 0, { sx: 0.7, sy: 0.8, sz: 0.42, t1: tcol('#8a5a34') });
    C.solid(-0.35, -0.2, 0.35, 0.2, 0.8);
    C.b.shade(1, 1);
    C.put('till', 0.1, 0.79, 0, { yaw: PI });
  },
  *furn(C, sg, o) {
    const { r, W, D, R, H, g } = C,
      cc = () => R.p(cs_('8a5a34 6a3a1c b98a58 9a6a3a')),
      PLA = 'c8281c 1c5cb0 f0ece0 2f8a5a',
      put = (k, x, z, yaw, q, w, d, h, tag = 1) => {
        C.fr(x, q.y || 0, z, yaw);
        C.b.shade(0.65, 1, 0, 0.9);
        C.put(k, 0, 0, 0, q);
        if (!q.y) C.solid(-w, -d, w, d, h);
        if (tag) C.tag(0, h * 0.72, d + 0.012, R.p([1450, 2900, 4800, 7500, 12500]), 2.4);
        C.done();
      };
    /* cupboards stand along the back and down one side, cartons and stools on top of them */ const cup = (x, z, yaw, c) => {
        put('cup2', x, z, yaw, { sx: 0.92, sy: 1.95, sz: 0.5, t1: tcol(c) }, 0.46, 0.26, 1.95);
        if (R.b(0.6)) {
          C.fr(x, 1.95, z, yaw);
          C.b.shade(0.8, 1);
          if (R.b(0.6)) C.put('cart', R.r(-0.12, 0.12), 0, 0, { sx: R.r(0.4, 0.6), sy: R.r(0.22, 0.36), sz: 0.4, yaw: R.r(-0.1, 0.1) });
          else for (let i = 0; i < 3; i++) C.put('stool', (i - 1) * 0.3, 0, 0, { t1: R.p(cs_(PLA)) });
        }
      },
      CU = ['#7a8a6a', '#8a7a5a', '#6a7a8a', '#9a6a3a', '#5a3a24', '#a8583c', '#b8b0a0'];
    const nb = Math.max(1, Math.floor((W * 2 - 0.5) / 1.0));
    for (let i = 0; i < nb; i++) {
      cup(-sg * (W - 0.48 - i * 0.97), -D + 0.3, 0, R.p(CU));
      yield;
    }
    let z = -D + 1.1;
    for (; z < -2.35; z += 0.97) {
      cup(-sg * (W - 0.28), z, (sg * PI) / 2, R.p(CU));
      yield;
    }
    /* sofas face the way in, chairs in rows, a stack of plastic ones by the door */ put(
      'sofa',
      sg * (W - 0.45),
      -1.75,
      (-sg * PI) / 2,
      { sx: 1.5, t1: R.p(cs_('7a2a2c 2a4a6a 8a7a5a 3a5a4a')) },
      0.88,
      0.36,
      0.8,
    );
    yield;
    if (D > 4.4) {
      put('sofa', sg * (W - 0.45), -3.45, (-sg * PI) / 2, { sx: 1.15, t1: R.p(cs_('5a3a24 2a4a6a 8a6a4a 3a5a4a')) }, 0.7, 0.36, 0.8);
      yield;
    }
    {
      const c = R.p(cs_(PLA)),
        x = sg * (W - 0.36);
      C.fr(x, 0, -0.56, -sg * 0.35);
      C.b.shade(0.65, 1, 0, 1);
      for (let i = 0; i < 6; i++) C.put('chair', 0, i * 0.085, -i * 0.012, { t1: c });
      C.solid(-0.24, -0.24, 0.24, 0.24, 1.3);
      C.tag(0, 1.02, 0.24, 450, 2.4);
      C.done();
      yield;
    }
    for (let i = 0; i < (W > 1.7 ? 4 : 2); i++) {
      put(
        i % 2 ? 'chairw' : 'chair',
        -sg * (W - 0.42 - (i >> 1) * 0.55),
        -0.62 - (i % 2) * 0.62,
        sg * 0.5 + i * 0.1,
        { t1: i % 2 ? cc() : R.p(cs_(PLA)) },
        0.22,
        0.22,
        0.85,
      );
      yield;
    }
    /* a table with stools under it, one turned upside down on top */ const tz = -D + 1.55,
      tx = sg * 0.12;
    put('tabl', tx, tz, 0, { sx: 1.05, sy: 0.74, sz: 0.65, t1: cc() }, 0.53, 0.33, 0.75);
    C.b.shade(0.7, 1, 0.7, 1.3);
    C.put('stool', -0.22, 0.735 + 0.46, -0.02, { t1: R.p(cs_(PLA)), roll: PI });
    C.put('kettle', 0.25, 0.735, 0.05, { s: 0.2, t1: tcol('#c8ccd0') });
    C.b.shade(0.45, 0.6, 0, 0.5);
    for (const u of [-0.3, 0.3]) C.put('stool', u, 0, 0, { t1: R.p(cs_('8a5a34 c8281c 1c5cb0')) });
    yield;
    /* rolled mattresses leaning in the corner, mirrors on the wall */ C.fr(sg * (W - 0.22), 0, -D + 0.28, 0);
    C.b.shade(0.6, 1, 0, 1.5);
    for (let i = 0; i < 2; i++)
      C.put('roll', -sg * i * 0.3, 0, 0, {
        sx: 0.28,
        sy: 1.0 + i * 0.12,
        sz: 0.28,
        tilt: -0.05,
        t1: tcol(['#e8e0c8', '#c8d8e0', '#e0b8a8'][R.i(0, 2)]),
        cell: GT.C.fab3,
      });
    C.solid(-0.45, -0.18, 0.16, 0.18, 1.1);
    yield;
    for (const [q, y] of [
      [1.45, 1.55],
      [2.05, 1.5],
    ])
      C.mirror(nearS(sg > 0), C.run(nearS(sg > 0), q, q)[0], y, 0.34, 0.5 + (q > 2 ? 0.2 : 0));
    if (W > 2.2) {
      put('sofa', -sg * 0.2, -2.7, 0, { sx: 1.4, t1: R.p(cs_('7a2a2c 2a4a6a 8a7a5a')) }, 0.84, 0.36, 0.8);
      yield;
    }
    r.keep.push([sg * W * 0.2, -D + 0.95, 0]);
    r.que.push([0, -0.7, PI]);
    r.brow.push([-sg * W * 0.1, -1.6, PI / 2], [sg * 0.2, -1.1, PI]);
    r.top = 2;
  },
  *gym(C, sg, o) {
    const { r, W, D, R, H, g } = C,
      bs = nearS(sg < 0),
      as = nearS(sg > 0),
      F = (n = 0x3a3f44, ro = 0.45) => g.mat(K.metal, n, ro, 0.5),
      RED = R.p([0xc8281c, 0x1c5cb0, 0xe8a01c, 0x2a2a2e]);
    C.mirror(bs, C.run(bs, D * 0.55, D * 0.55)[0], 1.35, D * 0.62, 1.7);
    C.fr(0, 0, 0, 0);
    g.mat(K.plain, 0x2a2a2e, 0.9);
    g.box(-W + 0.05, 0, -D + 0.05, W - 0.05, 0.014, -1.0, 'd');
    g.mat(K.plain, 0x8a8a3a, 0.9);
    for (let z = -1.6; z > -D + 0.4; z -= 1.2) g.box(-W + 0.06, 0.0145, z, W - 0.06, 0.015, z + 0.012, 'd');
    C.done();
    yield;
    /* the rack under the mirror */ C.wall(bs);
    const [a, b] = C.run(bs, 1.1, D - 0.4);
    F();
    for (const [y, z] of [
      [0.28, 0.34],
      [0.62, 0.24],
    ])
      g.box(a, y, z - 0.1, b, y + 0.03, z + 0.1);
    for (const x of [a, (a + b) / 2, b - 0.04]) g.box(x, 0, 0.1, x + 0.04, 0.66, 0.42);
    C.done();
    C.solid(a, 0, b, 0.46, 0.8);
    C.b.shade(0.8, 1, 0, 0.8);
    for (const [y, z] of [
      [0.312, 0.34],
      [0.652, 0.24],
    ])
      for (let x = a + 0.2, j = 0; x < b - 0.15; x += 0.3) {
        if (++j % 3 === 0) yield;
        C.put('dumb', x, y, z, { yaw: PI / 2 + R.r(-0.05, 0.05), s: R.r(0.8, 1.2) });
      }
    yield;
    /* benches with a bar */ const n = Math.max(1, Math.floor((D - 2.4) / 1.5));
    for (let i = 0; i < n; i++) {
      const z = -1.75 - i * 1.5;
      C.fr(-sg * (W - 1.0) * 0.6, 0, z, 0);
      F(RED, 0.4);
      for (const s of [-1, 1]) {
        g.box(s * 0.52 - 0.03, 0, -0.35, s * 0.52 + 0.03, 1.15, -0.29);
        g.box(s * 0.52 - 0.03, 0, -0.6, s * 0.52 + 0.03, 0.04, 0.0);
        g.box(s * 0.52 - 0.03, 1.1, -0.29, s * 0.52 + 0.03, 1.15, -0.2);
      }
      g.box(-0.52, 0.3, -0.34, 0.52, 0.34, -0.3);
      g.mat(K.plain, 0x17171a, 0.5);
      g.box(-0.14, 0.4, -0.55, 0.14, 0.47, 0.62);
      F(0xb8bcc0, 0.4);
      g.box(-0.03, 0, 0.44, 0.03, 0.4, 0.5);
      g.box(-0.22, 0, 0.44, 0.22, 0.03, 0.5);
      C.done();
      C.b.shade(0.9, 1);
      C.put('barb', 0, 1.16, -0.26, {});
      C.solid(-0.8, -0.6, 0.8, 0.62, 1.2);
      r.seats.push([...C.at(0, 0, 0.3), 0]);
      yield;
    }
    /* the pulley machine: a stack of plates in its frame, a bar on a rope, a seat */ C.fr(sg * (W - 0.42), 0, -D + 0.85, (-sg * PI) / 2);
    F(RED, 0.4);
    for (const x of [-0.32, 0.32]) {
      g.box(x - 0.03, 0, -0.3, x + 0.03, 2.15, -0.24);
      g.box(x - 0.03, 0, -0.3, x + 0.03, 0.05, 0.55);
    }
    g.box(-0.35, 2.09, -0.3, 0.35, 2.15, -0.24);
    g.box(-0.03, 2.09, -0.27, 0.03, 2.15, 0.46);
    g.box(-0.32, 0, 0.5, 0.32, 0.05, 0.55);
    F(0x8d949a, 0.3);
    for (const x of [-0.13, 0.13]) g.box(x - 0.008, 0.05, -0.275, x + 0.008, 2.09, -0.262);
    g.mat(K.plain, 0x1c1c20, 0.5);
    for (let i = 0; i < 12; i++) g.box(-0.18, 0.1 + i * 0.062, -0.32, 0.18, 0.155 + i * 0.062, -0.215);
    g.mat(K.plain, 0xf0ece0, 0.5);
    for (let i = 0; i < 12; i++) g.box(-0.03, 0.12 + i * 0.062, -0.214, 0.03, 0.138 + i * 0.062, -0.213, 'b');
    F(0x8d949a, 0.3);
    g.tube(
      [
        [0, 2.08, -0.26],
        [0, 2.06, 0.44],
        [0, 1.78, 0.44],
      ],
      0.006,
      5,
    );
    g.tube(
      [
        [-0.55, 1.7, 0.44],
        [-0.4, 1.78, 0.44],
        [0.4, 1.78, 0.44],
        [0.55, 1.7, 0.44],
      ],
      0.014,
      6,
    );
    g.mat(K.plain, 0x17171a, 0.5);
    g.box(-0.17, 0.46, 0.2, 0.17, 0.53, 0.54);
    F(RED, 0.4);
    g.box(-0.03, 0.05, 0.34, 0.03, 0.46, 0.4);
    C.done();
    C.solid(-0.4, -0.36, 0.4, 0.6, 2.1);
    yield;
    /* a sand bag on its chain, sheets with exercises, plates against the wall */ {
      const x = sg * (W - 0.75),
        z = -1.75;
      C.fr(x, 0, z, 0);
      F(0x8d949a, 0.3);
      for (let i = 0; i < 4; i++) {
        const t = (i / 4) * TAU;
        g.tube(
          [
            [Math.sin(t) * 0.15, 1.72, Math.cos(t) * 0.15],
            [0, 2.0, 0],
          ],
          0.005,
          4,
        );
      }
      g.tube(
        [
          [0, 2.0, 0],
          [0, H, 0],
        ],
        0.007,
        4,
      );
      g.mat(K.plain, RED === 0x2a2a2e ? 0x7a1c1c : RED, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.62],
          [0.15, 0.63],
          [0.17, 0.7],
          [0.17, 1.66],
          [0.15, 1.72],
          [0.001, 1.73],
        ],
        14,
      );
      g.mat(K.plain, 0x17171a, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.1725, 1.02],
          [0.1725, 1.1],
        ],
        14,
      );
      C.done();
      C.solid(-0.18, -0.18, 0.18, 0.18, 1.8);
      yield;
    }
    C.wall(as);
    C.b.shade(0.7, 1, 0, 1);
    for (let i = 0; i < 5; i++)
      C.put('tyre', C.run(as, 2.5 + i * 0.11, 2.5 + i * 0.11)[0], 0.02, 0.1 + (i % 2) * 0.02, {
        s: 0.42 - i * 0.03,
        sz: 0.16,
        tilt: -0.12,
      });
    yield;
    for (let i = 0; i < 3; i++)
      C.paper(as, ['pst9', 'sgn10', 'mag2'][i], C.run(as, 1.0 + i * 0.62, 1.0 + i * 0.62)[0], 2.05, 0.44, i === 1 ? 0.22 : 0.58, {});
    r.que.push([sg * 0.3, -0.8, PI]);
    r.keep.push([sg * (W - 1.2), -D + 1.9, 0]);
    r.brow.push([sg * (W - 1.35), -2.5, (sg * PI) / 2]);
  },
  *press(C, sg, o) {
    const { r, W, D, R, H, g } = C;
    C.fr(-sg * (W - 0.75), 0, -D + 1.2, (sg * PI) / 2);
    C.b.shade(0.7, 1, 0, 1);
    C.put('copier', 0, 0, 0, { sx: 1.5, sy: 1.15, sz: 1.5 });
    C.solid(-0.92, -0.55, 0.7, 0.55, 1.2);
    yield;
    for (let i = 0; i < 6; i++) {
      C.fr(sg * (W - 0.3 - (i % 2) * 0.36), (i >> 1) * 0.26, -D + 0.35 + 0, 0);
      C.b.shade(0.7, 1);
      C.put('flat', 0, 0, 0, { sx: 0.3, sy: 0.25, sz: 0.42, cell: GT.C['pst' + ((i * 3) % 16)] });
    }
    C.fr(sg * (W - 0.5), 0, -D + 0.35, 0);
    C.solid(-0.4, -0.25, 0.3, 0.25, 0.8);
    yield* C.counter(sg * 0.25, -1.45, W * 1.25, 0.5, 0, 'glass', ['nbk', 'gfr'], { c: WD[0] });
    C.onTop(r.ctr, [
      ['till', 0.7, 0],
      ['book', 0, 0.1],
      ['scan', -0.6, 0.3],
    ]);
    r.keep.push([sg * 0.25, -2.05, 0]);
    r.que.push([0, -0.75, PI], [0.6, -0.7, PI]);
    C.wall('B');
    let x = -W + 0.25;
    let i = 0;
    for (; x < W - 0.1; x += 0.34) {
      C.g.cell('pst' + ((i++ * 5) % 16), 0.5);
      C.g.face([x - 0.14, 1.55, 0.006], [x + 0.14, 1.55, 0.006], [x + 0.14, 1.93, 0.006], [x - 0.14, 1.93, 0.006]);
    }
    C.done();
  },
};
const W_ = o => Object.assign({ lay: layStore }, o);
const FLR = {
  cream: [
    ['til0', 0xc8b894],
    ['til2', 0xb0a48c],
    ['til1', 0xb8a88c],
  ],
  white: [['til0', 0xd8d8d0]],
  kota: [[K.stone, 0x7f8a7c, 0.3]],
  marb: [
    ['til0', 0xe0d8c8],
    ['til3', 0xe4dccc],
    ['til2', 0xc8c0b0],
  ],
  red: [[K.concrete, 0x8a4030, 0.3]],
  gr: [[K.concrete, 0xa8a49a, 0.5]],
};
const RX = {
  kirana: W_({
    back: [
      ['bag', 'tnb'],
      ['tnl', 'pch', 'box'],
      ['pch', 'box', 'tnl'],
      ['bis', 'sop', 'box', 'chp'],
      ['box', 'btl', 'tnl'],
      ['box', 'tnb'],
    ],
    side: [['bag'], ['btl', 'big'], ['bis', 'sop'], ['chp', 'box'], ['sop', 'box']],
    inn: ['chc', 'bis', 'sop'],
    ctr: 'lam',
    ads: 1,
    top: [
      ['scale', -0.62, 0],
      ['jars', -0.35, 0.12],
      ['till', 0.85, -0.1],
      ['box', 0.18, 0.25],
      ['box', 0.28, 0.25],
      ['scan', 0.5, 0.3],
    ],
    loft: 1,
    sacks: ['rice', 'dal', 'sugar', 'chana', 'mung', 'rajma', 'atta'],
    hang: 'sch',
    pap: 'sgn0 pst2 sgn6',
    frp: 0.35,
    D: 4.4,
  }),
  general: W_({
    back: [['bag', 'box'], ['cos', 'csb', 'box'], ['sop', 'bis', 'cos'], ['box', 'chp', 'bis'], ['csb', 'btl', 'tnl'], ['box']],
    side: [['big', 'btl'], ['bis', 'chc'], ['chp'], ['sop', 'bis'], ['chp', 'box']],
    inn: ['cos', 'chc', 'sop'],
    top: [
      ['jars', -0.5, 0],
      ['till', 0.8, 0],
      ['scan', 0.3, 0.4],
      ['box', 0.05, 0.3],
    ],
    loft: 1,
    hang: 'sch',
    pap: 'sgn1 pst2 sgn6 pst4',
    frp: 0.8,
    D: 4.6,
  }),
  naval: W_({
    back: [['tnb', 'pnd'], ['tnl', 'pnt'], ['tnl', 'elb'], ['box', 'elb'], ['tnb']],
    side: [['pnt'], ['tnl'], ['elb'], ['tnl']],
    inn: ['elb', 'bli'].filter(k => PD[k]),
    ctr: 'wood',
    top: [
      ['till', 0.7, 0],
      ['book', -0.3, 0],
    ],
    loft: 1,
    pap: 'pic0 sgn1',
    peg: [
      ['coil', 0.22, '8a7a5a c8a878 e8701c', , 0.05],
      ['ham', 0.12],
      ['span', 0.06],
      ['brush', 0.08, 'c8281c 1c5cb0'],
    ],
    D: 4.6,
  }),
  masala: W_({
    back: [['bag'], ['pch', 'can2'], ['can2', 'pch'], ['pch'], ['pch', 'tnl'], ['can2']],
    side: [['pch'], ['can2'], ['pch'], ['pch']],
    inn: ['can2', 'pch'],
    ctr: 'lam',
    ads: 1,
    top: [
      ['scale', -0.4, 0],
      ['till', 0.8, 0],
    ],
    sacks: ['chilli', 'haldi', 'dhania', 'jeera', 'rajma', 'chilli', 'haldi'],
    hang: 'sausg',
    hc: 'a81c14 c8381c',
    pap: 'sgn10 pst15',
    D: 4,
  }),
  dryfruit: W_({
    back: [['bag', 'can2'], ['can2'], ['can2', 'box'], ['can2'], ['box']],
    side: [['can2'], ['can2'], ['box']],
    inn: ['can2'],
    m: WD[1],
    top: [
      ['scale', -0.5, 0],
      ['till', 0.8, 0],
    ],
    sacks: ['cashew', 'almond', 'raisin', 'pista', 'dates', 'almond', 'cashew'],
    pap: 'sgn1 sgn5',
    wa: [0xf0dcc0, 0xe8d8b0],
    D: 4,
  }),
  medical: W_({
    neat: 1,
    back: [['med', 'csb'], ['med'], ['med', 'syr'], ['med'], ['med', 'syr'], ['cos', 'med'], ['med']],
    side: [['cos', 'csb'], ['syr', 'med'], ['cos'], ['csb', 'med']],
    inn: ['cos', 'med', 'syr'],
    n: 7,
    m: WD[3],
    fl: FLR.white,
    wa: [0xe8f0ea, 0xe4ecf0],
    lamp: 'tube',
    top: [
      ['till', 0.75, 0],
      ['scan', 0.3, 0.4],
      ['box', -0.4, 0.1],
    ],
    pap: 'pst3 pst4 sgn6',
    loft: 1,
    frp: 0.5,
    pic: 1,
    D: 4.2,
    sc: 0.3,
  }),
  stationery: W_({
    back: [['nbk'], ['nbk', 'bkl'], ['nbk', 'box'], ['bkc', 'nbk'], ['bks'], ['ele']],
    side: [['nbk'], ['bkc'], ['nbk'], ['bks']],
    inn: ['gfr', 'nbk'],
    pap: 'pst13 sgn1',
    hang: 'bli',
    top: [
      ['till', 0.75, 0],
      ['book', -0.4, 0],
      ['scan', 0.2, 0.4],
    ],
    loft: 1,
    D: 4,
  }),
  books: W_({
    back: [['bks'], ['bks', 'bkl'], ['bks'], ['bks', 'bkc'], ['bks'], ['bkl', 'bks']],
    side: [['bkl', 'bks'], ['bks'], ['bkc'], ['mag'], ['bks']],
    inn: ['bkc', 'mag'],
    m: WD[1],
    ctr: 'wood',
    deep: 1,
    dep: 0.26,
    top: [
      ['till', 0.75, 0],
      ['book', -0.3, 0],
      ['bell', 0.3, 0.4],
    ],
    fl: FLR.cream,
    wa: [0xe9e2cc, 0xd8d8c0],
    pap: 'pst13 pic1',
    tbl: ['bkl', 'mag'],
    D: 5,
    sc: 0.75,
  }),
  gift: W_({
    neat: 1,
    back: [['toy', 'ele'], ['ted', 'gfr'], ['gfr', 'att'], ['toy', 'cup'], ['ted'], ['toy']],
    side: [['gfr'], ['ted'], ['cup', 'gfr'], ['toy']],
    inn: ['att', 'cup', 'wtc'],
    m: WD[3],
    lamp: 'panel',
    top: [
      ['till', 0.75, 0],
      ['scan', 0.2, 0.4],
    ],
    pap: 'sgn4 sgn9',
    D: 4,
  }),
  toys: W_({
    neat: 1,
    back: [['toy'], ['toy', 'car'], ['ted', 'orb'], ['toy'], ['toy', 'ted'], ['toy']],
    side: [['orb', 'car'], ['toy'], ['car', 'ted'], ['toy']],
    inn: ['car', 'toy'],
    m: WD[3],
    lamp: 'panel',
    top: [
      ['till', 0.75, 0],
      ['car', -0.4, 0.1],
    ],
    pap: 'sgn4 sgn9',
    loft: 1,
    wa: [0xf2e2b0, 0xbfd6dc],
    D: 4.4,
  }),
  sports: W_({
    back: [['sho'], ['orb', 'cup'], ['cup'], ['orb'], ['sho', 'orb'], ['cup']],
    side: [['orb'], ['sh2'], ['orb'], ['cup']],
    inn: ['cup'],
    m: WD[3],
    top: [['till', 0.75, 0]],
    pap: 'pst9 sgn4',
    peg: [
      ['rack', 0.26, 'c8281c 1c5cb0 e8b01c', , 0.03],
      ['cbat', 0.16, 'c8281c 1c1c20 1c5cb0', , 0.03],
    ],
    D: 4.4,
  }),
  hardware: W_({
    back: [['pnd', 'pnt'], ['pnt'], ['elb', 'pnt'], ['elb', 'box'], ['elb'], ['ele']],
    side: [['pnt'], ['elb'], ['pnt'], ['elb']],
    inn: ['elb'],
    m: WD[5],
    ctr: 'wood',
    top: [
      ['till', 0.75, 0],
      ['book', -0.2, 0],
    ],
    peg: [
      ['ham', 0.11],
      ['saw', 0.52, 'c8281c e8b01c'],
      ['plir', 0.075, 'c8281c 1c5cb0 e8b01c'],
      ['span', 0.06],
      ['blis', 0.075, , 'bli'],
      ['coil', 0.22, 'c8281c e8b01c 1c5cb0 2f8a5a', , 0.04],
    ],
    pipes: 1,
    pap: 'sgn0 sgn1',
    loft: 1,
    fl: FLR.gr,
    D: 4.8,
    sc: 0.2,
  }),
  electric: W_({
    back: [['ele'], ['elb'], ['elb', 'ele'], ['elb', 'irn'], ['ele', 'mix'], ['ele']],
    side: [['mix'], ['irn', 'elb'], ['elb'], ['fan']],
    inn: ['swb', 'rad', 'elb', 'swc', 'irn'],
    m: WD[3],
    top: [
      ['till', 0.75, 0],
      ['fan', -0.6, 0],
    ],
    peg: [
      ['blis', 0.075, , 'bli'],
      ['coil', 0.22, 'c8281c e8b01c 1c5cb0 2f8a5a', , 0.04],
      ['blis', 0.075, , 'bli'],
    ],
    ceil: 1,
    loft: 1,
    pap: 'pst0 sgn1',
    D: 4.2,
  }),
  tv: W_({
    neat: 1,
    back: [['spk', 'ele'], ['tvs'], ['tvs'], ['rad', 'spk']],
    side: [['spk'], ['rad', 'mix'], ['ele'], ['rad'], ['swb', 'swc']],
    n: 4,
    inn: ['phn', 'rad'],
    m: WD[3],
    lamp: 'panel',
    dep: 0.36,
    top: [
      ['till', 0.75, 0],
      ['scan', 0.2, 0.4],
    ],
    pap: 'sgn4 pst0',
    loft: 1,
    sh: 2.45,
    D: 4.6,
  }),
  utensils: W_({
    back: [['buc', 'coo'], ['han', 'coo'], ['pla', 'bow'], ['sta'], ['lot', 'gls', 'bow'], ['tif', 'ket'], ['han', 'kad']],
    side: [['buc'], ['kad', 'coo'], ['pla', 'bow'], ['fla', 'tif'], ['sta']],
    inn: ['gls', 'bow', 'lot'],
    n: 6,
    m: WD[5],
    ctr: 'wood',
    top: [
      ['till', 0.75, 0],
      ['ket', -0.5, 0],
    ],
    hangP: 1,
    pap: 'sgn1',
    D: 4.6,
    sc: 0.3,
  }),
  bags: W_({
    back: [['ele'], ['sho'], ['sho', 'ele'], ['ele']],
    n: 4,
    side: null,
    inn: ['wtc', 'spc'],
    m: WD[3],
    top: [['till', 0.75, 0]],
    bags: 1,
    pap: 'sgn4 pst7',
    D: 4.4,
  }),
  shoes: W_({
    neat: 1,
    back: [['sho'], ['sho'], ['sho'], ['sho'], ['sho'], ['sho']],
    side: [['sh2'], ['sh2', 'cha'], ['cha'], ['sh2'], ['cha']],
    inn: ['cha', 'sh2'],
    n: 6,
    dep: 0.34,
    m: WD[3],
    ctr: 'lam',
    top: [['till', 0.75, 0]],
    tag: 0,
    pap: 'sgn4 sgn1',
    stools: 1,
    lamp: 'panel',
    D: 4.6,
    sc: 0.15,
  }),
  optical: W_({
    neat: 1,
    back: [['spc'], ['spc'], ['spc'], ['spc'], ['spc'], ['box']],
    side: [['spc'], ['spc'], ['spc'], ['spc'], ['spc']],
    n: 6,
    dep: 0.2,
    inn: ['spc'],
    m: WD[3],
    lamp: 'panel',
    top: [
      ['till', 0.75, 0],
      ['scan', 0.3, 0.4],
    ],
    mirr: 1,
    pap: 'sgn1 mag3',
    wa: [0xe8eef0, 0xf0ece4],
    fl: FLR.marb,
    D: 3.8,
  }),
  watch: W_({
    back: [['wtc'], ['wtc'], ['wtc'], ['wtc'], ['box']],
    side: null,
    n: 5,
    dep: 0.2,
    inn: ['wtc'],
    m: WD[1],
    top: [
      ['till', 0.75, 0],
      ['bell', 0, 0.3],
    ],
    clocks: 1,
    pap: 'sgn1',
    D: 3.4,
  }),
  jewel: W_({
    neat: 1,
    back: [['nec'], ['nec'], ['rng', 'nec'], ['rng'], ['nec']],
    side: [['nec'], ['rng'], ['nec']],
    n: 5,
    dep: 0.26,
    inn: ['rng', 'brc'],
    up: ['nec'],
    m: [K.wood, 0x5a1a1c, 0.35],
    ctr: 'glass',
    lamp: 'warm',
    top: [
      ['till', 0.75, 0],
      ['scale', -0.6, 0],
    ],
    wa: [0xf0dcc0, 0xe8d0b0],
    fl: FLR.marb,
    stools: 1,
    mirr: 1,
    eye: 1,
    pap: 'pst12',
    D: 4.2,
    sc: 0.3,
  }),
  bangles: W_({
    neat: 1,
    back: [['ban'], ['ban'], ['ban'], ['ban'], ['ban'], ['cos']],
    side: [['ban'], ['ban'], ['cos'], ['ban']],
    n: 7,
    dep: 0.22,
    inn: ['ban', 'brc'],
    m: WD[3],
    lamp: 'panel',
    top: [
      ['till', 0.75, 0],
      ['ban', -0.5, 0.1],
      ['ban', -0.4, -0.1],
      ['ban', -0.6, -0.1],
    ],
    mirr: 1,
    stools: 1,
    pap: 'mag2 sgn9',
    wa: [0xf0c8d0, 0xd8c8d8],
    D: 3.8,
  }),
  attar: W_({
    neat: 1,
    back: [['atb'], ['att'], ['atb', 'att'], ['att'], ['atb'], ['box']],
    side: [['att'], ['atb'], ['att']],
    n: 6,
    dep: 0.22,
    inn: ['att', 'atb'],
    m: WD[1],
    lamp: 'warm',
    top: [
      ['till', 0.75, 0],
      ['atb', -0.5, 0.1],
      ['atb', -0.35, 0],
    ],
    pap: 'pic3 sgn5',
    wa: [0xd8e0c8, 0xe8d8b0],
    D: 3.6,
  }),
  umbrella: W_({
    back: [['sho'], ['sho', 'box'], ['sho'], ['box']],
    n: 4,
    side: null,
    inn: ['tow'],
    ctr: 'wood',
    top: [['till', 0.75, 0]],
    umbs: 1,
    pap: 'sgn1',
    D: 3.8,
  }),
  mobile: W_({
    neat: 1,
    back: [['elb', 'box'], ['elb', 'phn'], ['phn'], ['elb'], ['ele']],
    side: null,
    n: 5,
    dep: 0.24,
    inn: ['phn'],
    m: WD[3],
    lamp: 'panel',
    top: [
      ['till', 0.75, 0],
      ['scan', 0.3, 0.4],
      ['phn', -0.4, 0.1],
      ['phn', -0.25, 0.1],
    ],
    peg: [
      ['blis', 0.072, , 'cas', 0.012, 1],
      ['blis', 0.072, , 'bli'],
      ['blis', 0.072, , 'cas', 0.012, 1],
      ['blis', 0.072, , 'bli'],
      ['blis', 0.072, , 'cas', 0.012, 1],
    ],
    pap: 'pst0 pst1',
    wa: [0xf0f0ea, 0xe8e4f0],
    D: 3.6,
  }),
  music: W_({
    back: [['ele', 'spk'], ['rad'], ['ele'], ['spk', 'rad']],
    n: 4,
    side: null,
    inn: ['rad'],
    ctr: 'wood',
    top: [['till', 0.75, 0]],
    band: 1,
    pap: 'pic3 mag5',
    m: WD[1],
    D: 4.2,
  }),
  photo: {
    neat: 1,
    lay: layDesk,
    D: 4.8,
    dz: 1.35,
    fl: FLR.cream,
    wait: 0,
    ex: EXTRA.photo,
    pap: 'pic0 pic1 mag6 mag1 pic4',
    cc: '#2a2a30',
    frames: 1,
  },
  bakery: W_({
    neat: 1,
    back: [['lof'], ['lof'], ['bis', 'lof'], ['can2'], ['box']],
    side: [['lof'], ['bis'], ['lof']],
    n: 5,
    dep: 0.3,
    inn: 0,
    m: WD[3],
    ctr: 'glass',
    cakes: 1,
    top: [
      ['till', 0.8, 0],
      ['jars', -0.6, 0.1],
    ],
    pap: 'pst15 sgn3',
    frp: 0.7,
    wa: [0xf0dcc0, 0xf2e2b0],
    D: 4,
  }),
  sweets: W_({
    neat: 1,
    back: [['box', 'can2'], ['can2'], ['box'], ['can2'], ['box']],
    side: null,
    n: 5,
    dep: 0.3,
    inn: 0,
    sweet: 1,
    ctr: 'glass',
    cd: 0.62,
    m: WD[3],
    fl: FLR.marb,
    lamp: 'panel',
    top: [
      ['scale', -0.7, 0],
      ['till', 0.8, 0],
    ],
    pap: 'sgn1 sgn5 pst15',
    frp: 0.5,
    wa: [0xf0dcc0, 0xf2e2b0],
    D: 4.2,
    sc: 0.2,
  }),
  dairy: W_({
    back: [['tnl', 'btl'], ['btl'], ['tnl'], ['box']],
    side: null,
    n: 4,
    dep: 0.28,
    inn: ['tnl'],
    ctr: 'stone',
    cans: 1,
    m: WD[4],
    fl: FLR.white,
    top: [
      ['scale', -0.6, 0],
      ['till', 0.8, 0],
    ],
    pap: 'sgn3 pst4',
    frp: 1,
    dt: 1,
    dado: 1.6,
    dc: 0xe8eeee,
    D: 3.8,
  }),
  auto: W_({
    back: [['tnb', 'pnt'], ['elb', 'box'], ['elb', 'pnt'], ['box', 'elb'], ['ele', 'elb'], ['ele']],
    side: [['tnb'], ['elb'], ['pnt'], ['elb']],
    inn: ['elb'],
    m: WD[5],
    ctr: 'wood',
    top: [
      ['till', 0.75, 0],
      ['book', -0.3, 0],
    ],
    tyres: 1,
    peg: [
      ['span', 0.06],
      ['plir', 0.075, 'c8281c 1c5cb0'],
      ['coil', 0.22, '1c1c20 2a2a2e', , 0.04],
      ['blis', 0.075, , 'bli'],
    ],
    fl: FLR.gr,
    pap: 'sgn0 sgn1',
    loft: 1,
    D: 4.6,
  }),
  keys: W_({
    back: [['elb'], ['elb', 'box'], ['elb'], ['box']],
    side: null,
    n: 4,
    dep: 0.24,
    inn: ['elb'],
    ctr: 'wood',
    top: [['till', 0.75, 0]],
    ex: EXTRA.keys,
    locks: 1,
    pap: 'sgn1',
    D: 3.2,
  }),
  saree: {
    neat: 1,
    lay: layCloth,
    back: [['sar'], ['sar'], ['sar'], ['sar']],
    show: 'drape',
    fl: FLR.marb,
    D: 5,
    pap: 'mag2 sgn5',
    lamp: 'tube',
    wa: [0xf0dcc0, 0xe9e2cc],
  },
  cloth: {
    lay: layCloth,
    back: [['bol', 'sui'], ['sui'], ['bol'], ['sui', 'bol']],
    show: 'form',
    fl: FLR.cream,
    D: 5,
    pap: 'sgn1 pst14',
    open: ['bol', 'sui'],
  },
  garments: {
    neat: 1,
    lay: layWear,
    back: [['fol'], ['fol'], ['fol'], ['fol', 'tow']],
    r1: ['shirt', SHIRTC],
    r2: ['kurti', CLOTHC],
    pat: [2, 3, 9, 1, 4, 8],
    lamp: 'panel',
    fl: FLR.marb,
    D: 4.8,
    pap: 'sgn4 sgn9',
  },
  tailor: { lay: layWork, work: WORK.tailor, D: 4.4, pap: 'pst14 mag0 sgn7', fl: FLR.cream },
  laundry: { lay: layWork, work: WORK.laundry, D: 4, pap: 'sgn7 sgn6', fl: FLR.kota },
  cycle: { lay: layWork, work: WORK.cycle, D: 4.4, pap: 'sgn0 pst9', fl: FLR.gr },
  furniture: { lay: layWork, work: WORK.furn, D: 5.2, pap: 'sgn4 pst10', fl: FLR.cream },
  gym: { lay: layWork, work: WORK.gym, D: 5.6, pap: 'pst9 sgn10', fl: FLR.gr, lamp: 'panel' },
  press: { lay: layWork, work: WORK.press, D: 4.4, pap: 'pst8 pst10', fl: FLR.gr },
  veg: {
    lay: layEat,
    food: ['thali', 'dosa', 'idli', 'poori', 'wada'],
    menu: 'veg',
    hatch: 1,
    case: ['jar', 'btl'],
    fl: FLR.marb,
    dado: 1.3,
    dt: 1,
    D: 6,
    pap: 'pic2 sgn10',
    fr: 1,
  },
  tea: {
    lay: layEat,
    food: ['chai', 'bunmaska', 'samosa', 'khari'],
    menu: 'tea',
    hatch: 1,
    case: ['jar', 'lof'],
    bench: 1,
    stove: 1,
    lamp: 'bulb',
    fl: FLR.kota,
    dado: 1.2,
    D: 4.4,
    pap: 'sgn2 sgn0',
  },
  irani: {
    lay: layEat,
    food: ['bunmaska', 'chai2', 'brun', 'egg', 'cake'],
    menu: 'irani',
    hatch: 1,
    case: ['jar', 'lof'],
    marble: 1,
    wood: 1,
    cc: '#3a2012',
    fl: [
      ['til1', 0xc8b89a],
      ['til3', 0xd8ccb4],
    ],
    lamp: 'warm',
    dado: 1.2,
    dt: 0,
    dc: 0x6a3f22,
    D: 6,
    pap: 'sgn2 pic1 pic0',
    wa: [0xe9e2cc, 0xcfe0d0],
  },
  malvani: {
    lay: layEat,
    food: ['fishthali', 'curry', 'fishthali'],
    menu: 'malvani',
    hatch: 1,
    case: ['jar', 'btl'],
    fl: FLR.kota,
    dado: 1.3,
    D: 5.4,
    pap: 'pic0 sgn10',
    fr: 1,
  },
  coffee: {
    neat: 1,
    lay: layEat,
    food: ['coffee', 'cutlet', 'cake', 'chai2'],
    menu: 'coffee',
    hatch: 1,
    case: ['cof', 'lof'],
    wood: 1,
    cc: '#6a3a1c',
    big: 0,
    lamp: 'warm',
    fl: FLR.marb,
    D: 5.2,
    pap: 'pic1 mag3',
    wa: [0xe8d8b0, 0xd8c8a8],
  },
  vada: {
    lay: layStall,
    ctr: 'stone',
    back: [['btl', 'big'], ['jar'], ['can', 'btl'], ['box']],
    cook: [
      ['oilk', -0.19, 0.4],
      ['tawa', 0.19, 0.36],
    ],
    tray: [
      ['vada', 0.036, 'c8903c b87a2c', 2],
      ['smsa', 0.04, 'c8903c d8a04a', 2],
      ['pav', 0.9, '', 1],
    ],
    D: 3,
    dt: 1,
    dado: 1.6,
    dc: 0xe8e4da,
    pap: 'sgn3 pst15',
    lamp: 'bulb',
    menu: 'vada',
    frp: 0.4,
  },
  juice: {
    lay: layStall,
    ctr: 'stone',
    back: [['gls', 'btl'], ['btl'], ['gls'], ['btl', 'big']],
    tray: [
      ['ball', 0.04, 'f0901c e8801c', 3],
      ['ball', 0.043, 'a8c84a b8d05a', 3],
      ['mango', 0.046, 'f0b01c e8981c', 2, '#5a7a2c'],
      ['ball', 0.046, 'b8283c a01c34', 2],
    ],
    top: [
      ['mix', 0.78, -0.1],
      ['mix', 0.62, 0.05],
    ],
    hang: ['pine', 0.2, 'c88a2c b8782a'],
    D: 3.2,
    dt: 1,
    dado: 1.6,
    dc: 0xf0f0ea,
    pap: 'pst2 sgn3',
    menu: 'juice',
    frp: 0.9,
    press: 1,
  },
  paan: {
    lay: layStall,
    ctr: 'stone',
    st: 0xb87a4a,
    back: [['jar', 'can2'], ['jar'], ['can2', 'box'], ['box']],
    ys: [1.0, 1.35, 1.7, 2.05],
    tray: [
      ['pleaf', 0.065, '3c8a34 4a9a3c 5aa044', 1],
      ['stin', 0.13, '', 1],
    ],
    ts: 1,
    top: [['jars', 0.3, -0.1]],
    hang: 'sch',
    D: 2.8,
    pap: 'sgn3',
    lamp: 'bulb',
    cb: [K.wood, 0x8a2a1c, 0.4],
    frp: 0.5,
  },
  fruit: {
    lay: layHeap,
    heap: [...FRUITP, ...VEGP],
    hang: ['nana', 1.2, 'e8c83c d8bc34', '#5a4a1c'],
    D: 3.6,
    fl: FLR.gr,
    lamp: 'bulb',
    dado: 0,
    back: [['bag'], ['crt'].filter(k => PD[k]).concat('bag')],
  },
  flowers: {
    lay: layHeap,
    heap: FLO,
    hang: ['garl', 1, 'e8841c f0b01c f4f0e4 c81c3c', '#f0c01c'],
    D: 3.2,
    fl: FLR.gr,
    lamp: 'bulb',
    dado: 0,
    back: [['tow'], ['box']],
  },
  lodge: {
    neat: 1,
    lay: layDesk,
    D: 5,
    sofa: '#7a2a2c',
    fl: FLR.marb,
    lamp: 'warm',
    pap: 'pic0 pst8 pic4',
    desk: 1,
    m: [K.wood, 0x6a3a1c, 0.35],
    keysB: 1,
    wa: [0xf0dcc0, 0xe9e2cc],
  },
  travel: {
    lay: layDesk,
    D: 4.2,
    pap: 'pst7 pst8 pic0 pst7 pic1',
    cc: '#1c5cb0',
    fl: FLR.cream,
    shelf: [['nbk', 'bkl'], ['bkl'], ['nbk']],
  },
  clinic: { neat: 1, lay: layDesk, D: 5.2, pap: 'pst3 pst4 pst3', cc: '#2f8a5a', fl: FLR.white, ex: EXTRA.exam, wa: [0xe8f0ea, 0xe0ecec] },
  dental: {
    neat: 1,
    lay: layDesk,
    D: 5.4,
    dz: 1.9,
    pap: 'pst5 pst5 pst4',
    cc: '#1c8ab0',
    fl: FLR.white,
    ex: EXTRA.dent,
    wa: [0xe8f0f0, 0xe4eef4],
    lamp: 'panel',
  },
  cyber: { lay: layDesk, kind: 'pcs', D: 5.2, pap: 'pst0 sgn2 sgn7', fl: FLR.cream, lamp: 'tube' },
  copy: {
    lay: layDesk,
    D: 4,
    dz: 1.9,
    wait: 0,
    ex: EXTRA.copy,
    pap: 'sgn7 pst13 sgn3',
    fl: FLR.cream,
    shelf: [['nbk'], ['nbk', 'bkl'], ['nbk']],
    sm: WD[5],
  },
  bank: { neat: 1, lay: layDesk, kind: 'bank', D: 5.4, pap: 'pst10 pst11 sgn7 sgn2', fl: FLR.marb, wa: [0xe9e2cc, 0xe8e6e0], eye: 1 },
  salon: {
    neat: 1,
    lay: laySalon,
    D: 4.6,
    pap: 'pst6 mag3 pst6 mag1 mag6',
    fl: FLR.cream,
    lamp: 'tube',
    wa: [0xbfd6dc, 0xf0dcc0, 0xe8e6e0],
  },
};
/* menus in the shop's own prices, painted like the rest of the print */
for (const k of ['tea', 'vada', 'irani', 'veg', 'juice', 'malvani', 'coffee'])
  prn('mnu_' + k, 192, 256, P => {
    const { g, W, H, R } = P;
    g.fillStyle = k === 'coffee' || k === 'juice' ? '#f4ecd8' : '#1c2a24';
    g.fillRect(0, 0, W, H);
    const c = k === 'coffee' || k === 'juice' ? '#5a2414' : '#f4f0e0',
      L = ((typeof MENUS !== 'undefined' && MENUS[k]) || []).slice(0, 9);
    bText(
      P,
      { tea: 'चहा · नाश्ता', vada: 'वडापाव', irani: 'MENU', veg: 'भोजन', juice: 'JUICES', malvani: 'मालवणी', coffee: 'COFFEE' }[k],
      W / 2,
      H * 0.085,
      W * 0.8,
      H * 0.07,
      'bal',
      k === 'juice' ? '#c8401c' : '#f0c04a',
    );
    L.forEach(([n, p], i) => {
      const y = H * (0.2 + i * 0.085);
      bText(P, n, W * 0.07, y, W * 0.62, H * 0.043, 'bal', c, { al: 'left' });
      bText(P, '' + p, W * 0.93, y, W * 0.2, H * 0.043, 'bal', c, { al: 'right' });
    });
  });
prn('tolet', 128, 192, P => {
  const { g, W, H } = P;
  g.fillStyle = '#f4ecd2';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#b3221a';
  g.fillRect(0, 0, W, H * 0.3);
  bText(P, 'FOR SALE', W / 2, H * 0.15, W * 0.9, H * 0.13, 'ant', '#fff');
  bText(P, 'दुकान', W / 2, H * 0.42, W * 0.8, H * 0.13, 'yat', '#241a12');
  bText(P, 'विकणे आहे', W / 2, H * 0.58, W * 0.86, H * 0.11, 'yat', '#241a12');
  bText(P, 'ASK INSIDE', W / 2, H * 0.76, W * 0.8, H * 0.07, 'pop', '#1c4a8a');
  bText(P, 'आत चौकशी करा', W / 2, H * 0.88, W * 0.8, H * 0.06, 'bal', '#1c4a8a');
});
/* others may set something more into a finished room: generator functions (C, r) */ const ROOMX = [];
gtLayout();
/* ---------- the steps of one room ---------- */
function* furnish(r, b) {
  const o = RX[r.k] || RX.general,
    C = new Fit(r, b),
    { W, H, D, R } = C;
  r.cc = R.p(['#8a1c1c', '#1c5cb0', '#2f7a4a', '#c8641c', '#2a2a30', '#e8e0c8']);
  r.keep = [];
  r.que = [];
  r.brow = [];
  r.ctr = null;
  r.bare = o.lay === layDesk || o.lay === laySalon || o.lay === layWork || o.lay === layEat; /* nothing but walls in its mirrors */
  /* lamps: one over the customers, one at the back; long rooms have theirs along the wall */ const lk =
      o.lamp || R.p(['tube', 'tube', 'tube', 'bulb']),
    y = lk === 'bulb' ? Math.min(H - 0.55, 2.75) : lk === 'panel' ? H - 0.05 : Math.min(H - 0.09, 3.1),
    q = lk === 'bulb' || lk === 'warm' ? 0.045 : lk === 'panel' ? 0.26 : 0.6,
    cl =
      lk === 'bulb' || lk === 'warm'
        ? [1, 0.74, 0.46]
        : lk === 'panel'
          ? [0.96, 0.98, 1]
          : R.p([
              [0.9, 0.97, 1],
              [0.9, 0.97, 1],
              [1, 0.95, 0.86],
            ]);
  r.lamps =
    W > 1.45 && lk === 'tube' && R.b(0.4)
      ? [
          [-W + 0.07, Math.min(H - 0.35, 2.9), -D * 0.42, -0.6],
          [W - 0.07, Math.min(H - 0.35, 2.9), -D * 0.72, -0.6],
        ]
      : [
          [0, y, -Math.min(1.25, D * 0.33), q],
          [0, y, -D + Math.min(1.15, D * 0.3), q],
        ];
  r.lc = cl;
  r.li = 0.82 + W * 0.13;
  r.fans =
    lk === 'panel' && R.b(0.5)
      ? []
      : D > 4.4 && W > 1.2
        ? [
            [0, -D * 0.28],
            [0, -D * 0.7],
          ]
        : [[0, -D * 0.48]];
  if (r.fans.length && r.lamps[0][0] === 0)
    for (const f of r.fans)
      for (const l of r.lamps) if (Math.abs(f[1] - l[2]) < 0.72 && lk !== 'panel') f[1] = l[2] - (f[1] < l[2] ? 0.74 : -0.74);
  r.fans = r.fans.filter(f => f[1] < -0.72 && f[1] > -D + 0.55);
  if (lk === 'warm') o.lamp = 'bulb';
  yield* roomShell(C, o);
  yield* o.lay(C, o);
  if (b.full) return;
  const f = r.freeWall || [],
    sg = r.flip ? -1 : 1,
    far = f.length ? f[f.length - 1] : null;
  /* what only this trade has. Where there is hardly room to stand before the counter nothing more is put there */ const roomy =
    !r.ctr || Math.abs(Math.sin(r.ctr.yaw || 0)) > 0.7 || -r.ctr.z - r.ctr.d / 2 > 1.25;
  if (o.frp && R.b(o.frp) && W > 1.15 && (roomy || o.lay === layStall)) {
    const s = r.gate && r.gate[0] > 0 ? 1 : -1;
    if (o.lay === layStall) yield* C.fridge(s * (W - 0.33), -D + 0.8, -s * 0.9);
    else yield* C.fridge(-s * (r.ox - 0.33), -0.56, -s * -0.35);
  }
  if (o.hang === 'sch') ropeOf(C, 'sach', Math.min(2.25, H - 0.5), r.ctr ? r.ctr.z + 0.22 : -0.8, 0.064, 'sch');
  else if (o.hang === 'bli') ropeOf(C, 'blis', Math.min(2.2, H - 0.5), r.ctr ? r.ctr.z + 0.2 : -0.8, 0.075, 'bli');
  else if (o.hang === 'sausg') ropeOf(C, 'sausg', Math.min(2.2, H - 0.5), r.ctr ? r.ctr.z + 0.2 : -0.8, 0.032, null, o.hc);
  else if (Array.isArray(o.hang) && o.lay === layStall) {
    C.fr(0, 0, 0, 0);
    for (let x = -W + 0.3; x < W - 0.2; x += 0.34)
      C.put(o.hang[0], x, 2.35, r.ctr.z - 0.1, { s: o.hang[1], t1: R.p(cs_(o.hang[2])), roll: PI });
  }
  yield;
  if (o.peg)
    for (const [s, a, e] of f.splice(0, 1))
      if (e - a > 0.5)
        yield* C.pegs(s, ...C.run(s, a, e), 0.82, Math.min(2.35, H - 0.4), o.peg, {
          board: R.p([0xb98a58, 0xe8e4da, 0x4a5a5a]),
          good: r.k === 'mobile' ? 'phone2' : 'rod',
        });
  if (o.pipes && f.length) {
    const [s, a] = f[0];
    C.wall(s);
    C.b.shade(0.7, 1, 0, 2);
    yield;
    for (let i = 0; i < 9; i++)
      C.put('pipe', C.run(s, a, a)[0] + (s === 'L' ? 1 : -1) * (0.06 + (i % 5) * 0.055), 0, 0.06 + (i > 4 ? 0.06 : 0), {
        sx: 0.045,
        sz: 0.045,
        sy: R.r(1.7, 2.6),
        tilt: -0.03,
        t1: R.p(cs_('e8e8e4 8a8a8c c8b48a 3a6aa8')),
      });
  }
  if (o.tyres && roomy) {
    const s = r.gate[0] > 0 ? -1 : 1;
    for (let i = 0; i < 4; i++) {
      C.fr(s * (r.ox - 0.3), i * 0.165, -0.42, 0);
      C.b.shade(0.6, 1);
      C.put('tyre', 0, 0.09, 0, { s: 0.56, tilt: PI / 2 });
    }
    C.fr(s * (r.ox - 0.3), 0, -0.42, 0);
    C.solid(-0.28, -0.28, 0.28, 0.28, 0.7);
  }
  if (o.stools && r.ctr && roomy)
    for (const u of [-0.5, 0.1])
      C.stuff([['stool', r.ctr.x + u * r.ctr.w * 0.6, r.ctr.z + 0.62, { t1: R.p(cs_('c8281c 1c5cb0 2f8a5a')) }]]);
  if (o.mirr && f.length) {
    const [s, a] = f.shift();
    C.mirror(s, C.run(s, a + 0.25, a + 0.25)[0], 1.45, 0.32, 0.55);
  }
  yield;
  if (o.clocks)
    for (const [s, a, e] of f.splice(0, 2)) {
      C.wall(s);
      C.b.shade(1, 1);
      const [x0, x1] = C.run(s, a, e);
      for (let y = 1.0; y < Math.min(H - 0.3, 2.5); y += 0.33, yield)
        for (let x = x0 + 0.17; x < x1 - 0.12; x += 0.33)
          C.put('clock', x + R.r(-0.02, 0.02), y, 0, { s: R.r(0.2, 0.3), t1: R.p(cs_('2a2a2e c8281c d8b45a f0ece0 5a3a24 1c5a8a')) });
      yield;
    }
  if (o.umbs) {
    C.fr(0, 0, 0, 0);
    C.b.shade(0.95, 1);
    for (let i = 0; i < 4; i++)
      C.put('umbo', ((i % 2) - 0.5) * W * 1.05, H - 0.06, -0.75 - (i >> 1) * 1.15, {
        s: 0.95,
        t1: R.p(cs_(CLOTHC)),
        t2: R.p(cs_('1c1c20 f0ece0 c8281c 1c5cb0')),
        yaw: R() * 6,
      });
    yield;
    for (const [s, a, e] of f.splice(0, 2))
      yield* C.pegs(
        s,
        ...C.run(s, a, e),
        0.5,
        2.15,
        [
          ['umbc', 0.09, '1c1c20 7a1c2c 1c3c6a 2f5a3c', , 0.06],
          ['umbc', 0.09, '1c1c20 c81c5a 1c5cb0 e0a01c', , 0.06],
        ],
        { board: 0xb98a58, dy: 0.1, good: 'umb', price: 220 },
      );
  }
  if (o.bags) {
    for (const [s, a, e] of f.splice(0, 2))
      yield* C.pegs(
        s,
        ...C.run(s, a, e),
        0.3,
        2.4,
        [
          ['hbag', 0.36, CLOTHC, , 0.09],
          ['hbag', 0.36, '5a2c14 1c1814 8a5a34 c8a878', , 0.09],
          ['bpack', 0.36, '1c3c6a 2a2a30 c8281c 2f6a4a', , 0.04],
        ],
        { dy: 0.06, good: 'frame', price: 650 },
      );
    C.fr(0, 0, 0, 0);
    C.b.shade(0.7, 1, 0, 0.7);
    if (roomy)
      for (let i = 0; i < 3; i++) {
        const x = (r.gate[0] > 0 ? -1 : 1) * (r.ox - 0.28 - i * 0.38);
        C.put('suit', x, 0, -0.42, { s: 0.42 + i * 0.05, yaw: 0.1, t1: R.p(cs_('c8281c 1c3c6a 2a2a30 1f7a6a')) });
        C.solid(x - 0.2, -0.52, x + 0.2, -0.32, 0.7);
        yield;
      }
  }
  if (o.band) {
    C.wall(nearS(r.flip));
    const s = nearS(r.flip),
      [x0, x1] = C.run(s, 0.5, 1.6);
    C.b.shade(1, 1);
    for (let x = x0 + 0.22; x < x1; x += 0.42) {
      C.put('guit', x, 1.35, 0.1, { t1: R.p(cs_('c8843c 8a3a1c 2a1810 d8a04a')) });
      yield;
    }
    C.fr(0, 0, 0, 0);
    for (const [k, x, z, q] of [
      ['tab', -0.35, -0.62, 0.28],
      ['tab', -0.02, -0.58, 0.24],
      ['harm', 0.52, -0.66, 0.56],
    ].filter((_, i) => i !== 1 || W > 2)) {
      C.fr(x * W * 0.9, 0, z, 0.2);
      C.b.shade(0.7, 1, 0, 0.8);
      C.put('tabl', 0, 0, 0, { sx: 0.5, sy: 0.45, sz: 0.42, t1: tcol('#6a3a1c') });
      C.b.shade(1, 1);
      C.put(k, 0, 0.445, 0, { s: q, t1: R.p(cs_(k === 'harm' ? '7a3a1c 5a2414' : 'c8ccd0 b87a4a')) });
      C.solid(-0.25, -0.21, 0.25, 0.21, 0.7);
      yield;
    }
  }
  if (o.hangP) {
    C.fr(0, 0, 0, 0);
    C.g.mat(K.metal, 0x9aa0a4, 0.4, 0.7);
    C.g.box(-W, H - 0.3, -0.62, W, H - 0.285, -0.605);
    C.done();
    C.b.shade(1, 1);
    let n = 0;
    for (let x = -W + 0.2; x < W - 0.15; x += 0.24) {
      C.put(R.p(['kadhai', 'lota', 'bucket']), x, H - 0.3 - 0.22, -0.61, { s: 0.22, t1: R.p(cs_(MET)) });
      if (++n % 4 === 0) yield;
    }
    yield;
  }
  if (o.cans && roomy)
    for (let i = 0; i < 3; i++) {
      const s = r.gate[0] > 0 ? -1 : 1;
      C.fr(s * (r.ox - 0.24 - i * 0.36), 0, -0.48, 0);
      C.b.shade(0.6, 1, 0, 0.6);
      C.put('flask', 0, 0, 0, { sx: 0.32, sy: 0.58, sz: 0.32, t1: tcol('#c8ccd0'), t2: tcol('#b8bcc0') });
      C.solid(-0.16, -0.16, 0.16, 0.16, 0.6);
    }
  if ((o.sweet || o.cakes) && r.ctr) {
    const c = r.ctr,
      L = o.sweet
        ? [
            ['lad', 0.025, 'e8941c f0a83c', 2],
            ['brf', 0.03, 'f0e4c4 d8b48a', 1],
            ['sq', 0.026, 'f4e8d0 e8b4a0', 1, '#5a8a3c'],
            ['lad', 0.023, '6a2414 5a1c10', 2],
            ['sq', 0.026, 'c8843c e0a860', 1, '#f0e4c4'],
            ['jal', 0.045, 'f0901c', 1],
          ]
        : [
            ['cake', 0.11, 'f4e8e0 6a3418 f0b8c8', 1, '#f8f4ec'],
            ['slice', 0.055, 'e8c8a0 6a3418', 1, '#f8f4ec'],
            ['bun', 0.042, 'c8843c b8742c', 1],
            ['pav', 1, '', 1],
          ];
    C.fr(c.x, 0, c.z, c.yaw);
    const n = Math.floor((c.w - 0.1) / 0.31);
    C.b.shade(1, 1);
    C.b.gl = 0.3;
    for (let lv = 0; lv < 2; lv++)
      for (let i = 0; i < n; i++) {
        const t = L[(i + lv * 3) % L.length],
          x = -c.w / 2 + 0.2 + i * 0.31,
          y = lv ? 0.652 : 0.312,
          z = lv ? 0.02 : 0.06;
        C.put('tray', x, y, z, { sx: 0.28, sz: 0.36 - lv * 0.08, sy: 1 });
        C.b.gl = 0.3;
        if (t[0] !== 'lad' && t[0] !== 'sq') yield;
        if (t[0] === 'pav') C.put('pav', x, y + 0.01, z, {});
        else if (t[0] === 'cake') C.put('cake', x, y + 0.01, z, { sx: 0.23, sz: 0.23, sy: 0.16, t1: R.p(cs_(t[2])), t2: tcol(t[4]) });
        else {
          yield* C.pile(t[0], x, y + 0.008, z, 0.25, 0.32 - lv * 0.08, t[1], cs_(t[2]), { lay: t[3], t2: t[4] && tcol(t[4]) });
        }
      }
    yield;
  }
  if (o.locks && f.length) {
    const [s, a, e] = f.shift();
    yield* C.pegs(
      s,
      ...C.run(s, a, e),
      1.0,
      2.1,
      [
        ['lock', 0.07, , , 0.03, 0.045],
        ['lock', 0.085, , , 0.03, 0.055],
        ['lock', 0.1, , , 0.03, 0.07],
      ],
      { board: 0x3a2414, good: 'paperweight', price: 180 },
    );
  }
  if (o.tbl && W > 1.35 && D > 4.2) {
    C.fr((r.gate ? -Math.sign(r.gate[0]) : 1) * 0.15, 0, -1.15, 0);
    C.b.shade(0.7, 1, 0, 0.75);
    C.put('tabl', 0, 0, 0, { sx: 0.95, sy: 0.7, sz: 0.5, t1: tcol('#8a5a34') });
    C.solid(-0.48, -0.25, 0.48, 0.25, 0.75);
    yield* C.fill(-0.45, 0.45, 0.69, 0.24, 0.24, 0.3, ['bkl'], { a: 0.9, k: 0.1, tag: 0 });
    yield* C.fill(-0.45, 0.45, 0.69, -0.01, 0.24, 0.3, ['bkl'], { a: 0.9, k: 0.1, tag: 0 });
    C.done();
    yield;
  }
  if (o.keysB) {
    C.wall('B');
    C.g.mat(K.wood, 0x5a3018, 0.45);
    C.g.box(-0.55, 1.25, 0, 0.55, 2.05, 0.03, 'b');
    C.done();
    for (let k = 0; k < 4; k++, yield) for (const x of [-0.27, 0.27]) C.put('keyr', x, 1.95 - k * 0.19, 0.03, { s: 1.15 });
    C.stuff([
      ['sofa', (r.flip ? 1 : -1) * (W - 0.4), -2.6, { sx: 1.2, sz: 0.9, yaw: ((r.flip ? -1 : 1) * PI) / 2, t1: tcol('#7a2a2c'), sol: 0.4 }],
    ]);
  }
  if (o.frames && f.length)
    for (const [s, a, e] of f) {
      C.wall(s);
      const [x0, x1] = C.run(s, a, Math.min(e, 2.6));
      let i = 0;
      for (let y = 1.15; y < 2.3; y += 0.36)
        for (let x = x0 + 0.22; x < x1 - 0.18; x += 0.42)
          C.paper(s, R.b(0.4) ? 'mag' + (i++ % 8) : 'pic' + (i++ % 5), x, y, 0.3, 0.24, {
            frame: R.p([0x5a2a14, 0xd8b45a, 0x1c1410, 0xf0ece0]),
          });
      yield;
    }
  if (o.menu && o.lay === layStall && f.length) {
    const [s, a] = f.shift();
    C.menu(s, C.run(s, a + 0.45, a + 0.45)[0], 1.75, 0.62, 0.84, o.menu);
  }
  yield* roomWalls(C, o);
  for (const x of ROOMX) yield* x(C, r);
  /* the odds and ends of every shop */ const dx = r.gate ? Math.sign(r.gate[0]) : 1,
    L = [['bin', dx * (r.ox - 0.17), -0.46, { s: 0.27, t1: R.p(cs_('2f8a5a 1c5cb0 c8281c')), sol: 0.13 }]];
  if (R.b(0.5)) L.push(['matka', -dx * (W - 0.24), -D + 0.3, { s: 0.4, sol: 0.2 }]);
  if (R.b(0.55)) L.push(['cart', dx * (W - 0.3), -D + 0.62, { n: R.i(1, 3) }]);
  if (r.keep.length && R.b(0.6))
    L.push([
      'stool',
      r.keep[0][0] + 0.55 * (Math.abs(r.keep[0][0] + 0.55 * dx) > W - 0.3 ? -dx : dx),
      r.keep[0][1] - 0.15,
      { t1: R.p(cs_('c8281c 1c5cb0 8a5a34')), sol: 0 },
    ]);
  C.stuff(L.filter(q => !r.solids.some(s => q[1] > s[0] - 0.12 && q[1] < s[2] + 0.12 && q[2] > s[1] - 0.12 && q[2] < s[3] + 0.12)));
  /* nobody has to stand inside a table: a step to the nearest free place */ const hit = (x, z) =>
    Math.abs(x) > W - 0.22 ||
    z > -0.2 ||
    z < -D + 0.22 ||
    r.solids.some(s => x > s[0] - 0.19 && x < s[2] + 0.19 && z > s[1] - 0.19 && z < s[3] + 0.19);
  for (const k of r.keep)
    if (hit(k[0], k[1]))
      go: for (let e = 0.08; e < 1.5; e += 0.08)
        for (let a = 0; a < 16; a++) {
          const x = k[0] + Math.sin((a / 8) * PI) * e,
            z = k[1] + Math.cos((a / 8) * PI) * e;
          if (!hit(x, z)) {
            k[0] = x;
            k[1] = z;
            break go;
          }
        }
}
