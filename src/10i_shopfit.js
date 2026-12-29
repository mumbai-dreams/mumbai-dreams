/* ============================================================
   10i  FITTING OUT. The shelves, counters, fridges, rails, tables and walls of a shop, and how they are filled. Everything is set out by the
        measure of the real room: a row of soap is as long as the shelf, the last gap stays a gap. Room measures: x to the right as you
        look in from the street, y up from the floor, z = 0 at the street wall and negative inside
   ============================================================ */
/* what can stand on a shelf: [model, print or cloth family, width, height, depth, how many on top of each other, first colours, second colours, which good it is (18g), price when that is not known, flags] */
const cs_ = s => s.split(' ').map(c => tcol('#' + c)),
  CLOTHC = 'a81c3c 1c4a8a e0a01c 2f7a4a 7a2a7a e8641c 1f8a8a c81c6a 5a1428 f0e4cc 2a2a34 8a5a2c d8c89a 4a6a2a e87aa0 3a3a7a',
  SHIRTC = 'f0ece0 a8c0d8 2a3a5a 7a2430 e8d8a8 3c5a44 c8641c 8a98a8 1c1c22 d8b8c0 5a7a9a c0a070',
  MET = 'd0d4d8 c4c8cc d8d0c0 b8bcc0';
const PD = {
  bis: ['pkt', 'bis', 0.165, 0.054, 0.046, 5, , , 'biscuit', 10],
  chp: ['pouch', 'chp', 0.15, 0.205, 0.06, 1, , , 'chips', 20],
  sop: ['box', 'sop', 0.092, 0.052, 0.036, 4, , , 'soap', 32],
  box: ['box', 'box', 0.102, 0.145, 0.055, 2, , , 'garam', 60],
  pch: ['pouch', 'pch', 0.125, 0.175, 0.05, 1, , , 'mirchi', 40],
  tnl: ['tin', 'tnl', 0.086, 0.115, 0.086, 2, , , 'tinfruit', 90],
  tnb: ['tin', 'tnl', 0.15, 0.2, 0.15, 1, , , 'tinfruit', 240],
  btl: [
    'pet',
    'btl',
    0.068,
    0.235,
    0.068,
    1,
    cs_('d87a14 e8601c 1c0c08 a8c850 7a3410 d8ecf4 8a1428 e890b0'),
    cs_('f0a01c f0701c c8281c 3c9a3c f0c040 1c6cb8 a0142c f08ab0'),
    'soda',
    25,
  ],
  big: [
    'pet',
    'btl',
    0.094,
    0.32,
    0.094,
    1,
    cs_('d87a14 e8601c 1c0c08 a8c850 7a3410 d8ecf4 8a1428 e890b0'),
    cs_('f0a01c f0701c c8281c 3c9a3c f0c040 1c6cb8 a0142c f08ab0'),
    'soda',
    60,
  ],
  can: ['can', 'btl', 0.064, 0.118, 0.064, 2, , , 'soda', 40],
  gbt: ['gbot', 'btl', 0.06, 0.225, 0.06, 1, cs_('3a5a2c 4a2a10 c8d8d0 7a1c1c'), , 'sodab', 20],
  wat: ['pet', 'btl', 0.068, 0.225, 0.068, 1, cs_('d8ecf4'), cs_('1c6cb8'), 'soda', 20, 'v5'],
  jar: [
    'jar',
    'chc',
    0.135,
    0.2,
    0.135,
    1,
    cs_('c8843c e8c078 8a4a24 d8401c f0d8a0 b85a8a'),
    cs_('b8281c 1c5cb0 e8b01c 2f7a3c'),
    'chikki',
    5,
  ],
  chc: ['box', 'chc', 0.118, 0.02, 0.046, 7, , , 'chikki', 20],
  bag: ['bag', 'pch', 0.22, 0.33, 0.1, 1, , , 'mirchi', 180, 'v6'],
  sak: ['bag', 'sak', 0.44, 0.64, 0.2, 1, , , 'haldi', 900],
  lof: ['loaf', 'lof', 0.205, 0.115, 0.105, 2, , , 'pavs', 45],
  med: ['box', 'med', 0.112, 0.05, 0.046, 5, , , 'tablets', 35],
  syr: ['vial', 'med', 0.056, 0.135, 0.056, 1, cs_('5a2c0c 7a3c10 2a4a2a'), cs_('f4f4ee 2a2a30 1c6cb8'), 'syrup', 75],
  cos: ['box', 'cos', 0.056, 0.135, 0.05, 1, , , 'powder', 95],
  csb: [
    'vial',
    'cos',
    0.062,
    0.175,
    0.05,
    1,
    cs_('f0e0c0 4aa86a f4c8d8 1c4a8a c8a068 f4a83c'),
    cs_('f8f4ec d8b45a 2a2a30'),
    'hairoil',
    120,
  ],
  bks: ['book', 'bks', 0.032, 0.215, 0.15, 1, , , 'pulp', 120, 'thin'],
  bkc: ['cover', 'bkc', 0.138, 0.205, 0.024, 1, , , 'history', 180],
  mag: ['cover', 'mag', 0.195, 0.265, 0.008, 1, , , 'filmbook', 30],
  nbk: ['flat', 'nbk', 0.175, 0.011, 0.235, 14, , , 'diary', 40],
  bkl: ['flat', 'bkc', 0.138, 0.024, 0.205, 6, , , 'guide', 150],
  ele: ['box', 'ele', 0.27, 0.27, 0.2, 2, , , 'bigbulb', 650],
  swb: ['box', 'ele', 0.085, 0.085, 0.045, 5, , , 'bulb', 60, 'v7'],
  swc: ['box', 'ele', 0.105, 0.08, 0.06, 4, , , 'torch', 45, 'v4'],
  elb: ['box', 'ele', 0.11, 0.12, 0.11, 3, , , 'bulb', 90, 'v2'],
  toy: ['box', 'toy', 0.24, 0.22, 0.12, 2, , , 'toycar', 280],
  sho: ['box', 'sho', 0.315, 0.115, 0.2, 6, , , 'canvas', 550],
  pnt: ['tin', 'pnt', 0.165, 0.185, 0.165, 2, , , 'paint', 420],
  pnd: ['drum', 'pnt', 0.28, 0.34, 0.28, 1, , , 'paint', 1800],
  bol: ['bolt', 'fab', 0.44, 0.062, 0.3, 7, cs_(CLOTHC), , 'cloth', 240, 'cloth'],
  sui: ['bolt', 'fab', 0.44, 0.055, 0.3, 8, cs_('2a2e3a 4a4a4e 6a6458 1c2430 8a8478 3a2a24 5a6470 a09880'), , 'cloth', 380, 'plain'],
  fol: ['fold', 'fab', 0.3, 0.032, 0.26, 9, cs_(SHIRTC), , 'shirtw', 420, 'plain'],
  sar: ['foldb', 'fab', 0.33, 0.036, 0.27, 9, cs_(CLOTHC), cs_('e2b04a'), 'saree', 650, 'cloth'],
  tow: ['fold', 'fab', 0.34, 0.055, 0.3, 6, cs_('e8e4d8 8ac0d8 e8a0a8 a8c890 f0d890'), , 'gamcha', 80, 'plain'],
  sh2: [
    'shoe',
    ,
    0.215,
    0.1,
    0.29,
    1,
    cs_('1c1814 5a2c14 f0ece4 a82420 2a3a5a 3a3a3e 8a5a34'),
    cs_('f0ece4 2a2a2a f0ece4 2a2420'),
    'leathers',
    900,
    'pair',
  ],
  cha: [
    'chap',
    ,
    0.215,
    0.065,
    0.27,
    1,
    cs_('8a4a1c 1c1814 c8281c 1c5cb0 d8a04a e8a0b0'),
    cs_('b8783c 1c1814 f0ece4 5a2c14'),
    'kolhapuri',
    350,
    'pair',
  ],
  han: ['handi', , 0.25, 0.2, 0.25, 2, cs_(MET), , 'bucket', 480],
  lot: ['lota', , 0.125, 0.13, 0.125, 1, cs_('d0d4d8 c87a4a d8b45a'), , 'bucket', 220],
  bow: ['bowls', , 0.13, 0.13, 0.13, 2, cs_(MET), , 'bucket', 180],
  pla: ['plates', , 0.27, 0.13, 0.27, 2, cs_(MET), , 'bucket', 260],
  sta: ['stand', , 0.27, 0.27, 0.1, 1, cs_(MET), , 'bucket', 160],
  gls: ['glas', , 0.072, 0.11, 0.072, 2, cs_(MET), , 'bucket', 45],
  coo: ['cooker', , 0.24, 0.26, 0.24, 1, cs_('d0d4d8 c0c4c8'), , 'bucket', 1450],
  kad: ['kadhai', , 0.28, 0.28, 0.28, 1, cs_('b8bcc0 4a4a4c'), , 'bucket', 520],
  buc: ['bucket', , 0.29, 0.28, 0.29, 2, cs_('1c5cb0 c8281c e8b01c 2f8a5a d0d4d8'), , 'bucket', 160],
  tif: ['tiffin', , 0.14, 0.23, 0.14, 1, , , 'bucket', 390],
  ket: ['kettle', , 0.19, 0.19, 0.19, 1, cs_('d0d4d8 c8a878'), , 'bucket', 310],
  fla: ['flask', , 0.105, 0.29, 0.105, 1, cs_('c8281c 1c5cb0 e8b01c 2a2a30 e0709a'), cs_('f0ece0 2a2a30'), 'bucket', 340],
  rad: ['radio', , 0.3, 0.3, 0.3, 1, cs_('a8241c 2a2a2e e0c890 1c5a6a'), , 'radio', 650],
  spk: ['spk', , 0.2, 0.2, 0.2, 1, , , 'bigradio', 900],
  fan: ['fan', , 0.4, 0.4, 0.4, 1, cs_('f0ece0 2a5a8a c8d0d0'), cs_('6ab0d8 e8c040 d0e8f0'), 'fan', 1250],
  mix: ['mixer', , 0.2, 0.26, 0.2, 1, cs_('f0ece0 c8281c 1c5cb0 e8e4d8'), , 'bigbulb', 2100],
  irn: ['iron', , 0.26, 0.26, 0.2, 1, cs_('1c5cb0 c8281c f0f0ea 2f8a8a'), , 'bigbulb', 780],
  tvs: ['tv', , 0.76, 0.49, 0.2, 1, , , 'tvset', 12500, 'scr'],
  tvm: ['tv', , 0.52, 0.335, 0.16, 1, , , 'tvset', 7900, 'scr'],
  pcs: ['pc', , 0.56, 1, 0.42, 1, , , 'pens', 0, 'unit'],
  phn: ['phn', 'scr', 0.095, 0.16, 0.1, 1, , , 'phone2', 9500, 'unit'],
  wtc: ['wat', , 0.082, 1, 0.08, 1, cs_('5a2c14 1c1814 c8ccd0 d8b45a 1c3c6a'), cs_('d0d4d8 e0b04a'), 'watchs', 900, 'unit'],
  spc: [
    'spec',
    ,
    0.148,
    1,
    0.15,
    1,
    cs_('1c1814 8a5a2c c8a04a a82420 2a3a5a c8ccd0'),
    cs_('2a2a30 d8e4e8 5a3a1c 3a4a3a'),
    'wayfarer',
    300,
    'unit',
  ],
  ban: ['bang', 'bng', 0.08, 0.205, 0.08, 1, , , 'bangles', 60, 'unit'],
  nec: ['neck', , 0.23, 1, 0.13, 1, , , 'goldset', 3750, 'unit'],
  rng: ['rings', , 0.24, 0.24, 0.18, 1, , , 'goldset', 2100],
  brc: ['bar', , 0.08, 1, 0.07, 3, , , 'kada', 1900, 'unit'],
  att: ['att', , 0.056, 0.105, 0.056, 1, cs_('d89a2c a8501c 7ab04a e0b0c0 5a2c5a d8d0a0'), , 'attar', 220],
  atb: ['att', , 0.075, 0.16, 0.075, 1, cs_('d89a2c a8501c 7ab04a e0b0c0 5a2c5a d8d0a0'), , 'attar', 460],
  orb: ['orb', , 0.215, 0.215, 0.215, 1, cs_('f0f0ea c8281c e8841c 1c5cb0'), cs_('1c1c20 f0c040 1c1c20'), 'bat', 380],
  cup: ['cup', , 0.16, 0.23, 0.16, 1, , , 'paperweight', 550],
  ted: ['ted', , 0.3, 1, 0.24, 1, cs_('b87a3c f0d8c0 e890a8 8a5a34 e8e4dc'), cs_('f0dcb8 f8f0e8'), 'teddy', 250, 'unit'],
  car: ['tcar', , 0.26, 0.26, 0.2, 1, cs_('c8281c 1c5cb0 f0c01c 2f8a3c f0f0ea'), , 'toycar', 120],
  tyr: ['tyre', , 0.56, 0.56, 0.17, 1, , , 'tyre', 1600],
  gfr: ['cover', 'pic', 0.23, 0.18, 0.02, 1, , , 'frame', 180],
  can2: ['jar', 'chc', 0.1, 0.15, 0.1, 1, cs_('c8963c e8c078 5a2c14 a8501c d8a860 7a2c1c f0d0a0'), cs_('d8b45a b8281c'), 'dryfruit', 320],
  flw: ['heap', 'ptl', 0.42, 0.42, 0.42, 1, cs_('e8841c f0b01c c81c3c f4f0e8 e87aa0'), , 'flowers', 40],
  cof: ['jar', 'chc', 0.12, 0.18, 0.12, 1, cs_('3a1c0c 5a2c14 7a4018'), cs_('2a2a30 b8281c'), 'filter', 240],
};
const PFAM = {};
{
  for (const c of GT.L) {
    const m = /^([a-z]+)(\d+)$/.exec(c.id);
    if (m) PFAM[m[1]] = Math.max(PFAM[m[1]] || 0, +m[2] + 1);
  }
}
/* one thing off the list: which print, which colours */
function pdOf(id, i) {
  const p = PD[id],
    f = p[10] || '',
    n = p[1] ? PFAM[p[1]] : (p[6] || [1]).length;
  let v = f[0] === 'v' ? +f.slice(1) : i % n;
  const o = {
    id,
    v,
    k: p[0],
    w: p[2],
    h: p[3],
    d: p[4],
    st: p[5],
    good: p[8],
    price: p[9],
    unit: f === 'unit',
    pair: f === 'pair',
    scr: f === 'scr' ? i : 0,
  };
  o.t1 = p[6] ? p[6][i % p[6].length] : null;
  o.t2 = p[7] ? p[7][(i >> 1) % p[7].length] : null;
  if (p[1] === 'fab') {
    o.cell = f === 'plain' ? GT.C.fab9 : GT.C['fab' + [0, 1, 4, 6, 7, 8, 5, 2][(i * 5) % 8]];
  } else if (p[1]) {
    o.cell = GT.C[p[1] + v];
    if (p[1] === 'btl' && p[6]) {
      o.t1 = p[6][v % p[6].length];
      if (p[7]) o.t2 = p[7][v % p[7].length];
    }
  }
  return o;
}
const skReset = g => {
  g.v = 0;
  g.p.n = g.nr.n = g.uv.n = g.c.n = g.s.n = g.ix.n = 0;
  g.stack.length = 0;
  g.m = null;
  g.fl = 0;
  g.cl = null;
  g.at(0, 0, 0, 0);
  return g;
};
const _skg = new SKB(6000);
/* ---------- a room being furnished ---------- */
class Fit {
  constructor(r, b) {
    this.r = r;
    this.b = b;
    this.R = RNG(r.sd + 77);
    this.g = skReset(_skg);
    this.g.want = b.want;
    this.W = r.w / 2;
    this.H = r.h;
    this.D = r.d;
    /* wide shops and weaker machines get a few more gaps */ this.thin = clamp((r.w - 5) * 0.07, 0, 0.2) + [0.28, 0.12, 0, 0][RM.lv];
    this.side = null;
    r.items = [];
    r.solids = [];
    r.panes = [];
    r.seats = [];
    r.lamps = r.lamps || [];
  }
  /* stand in front of a wall: x along it from left to right, z out from it */
  wall(s, z = 0) {
    const { D, W } = this,
      a =
        s === 'L'
          ? [-W + z, 0, -D / 2, PI / 2]
          : s === 'R'
            ? [W - z, 0, -D / 2, -PI / 2]
            : s === 'F'
              ? [0, 0, -0.22 - z, PI]
              : s === 'B'
                ? [0, 0, -D + z, 0]
                : [0, 0, 0, 0];
    this.fr(...a);
    this.side = s;
    return this;
  }
  fr(x, y, z, yaw) {
    this.g.at(x, y, z, yaw);
    this.b.frame(x, y, z, yaw);
    this.side = null;
    return this;
  }
  /* from a..b metres behind the street wall, along a side wall */
  run(s, a, b) {
    const h = this.D / 2;
    return s === 'L' ? [a - h, b - h] : [h - b, h - a];
  }
  done(ao) {
    this.b.add(this.g, ao);
    skReset(this.g);
    this.g.want = this.b.want;
    const b = this.b;
    this.g.at(b.ox, b.oy, b.oz, b.yaw);
    return this;
  }
  /* a rectangle nobody walks through, in the present frame */
  solid(x0, z0, x1, z1, h = 1.2) {
    const b = this.b,
      P = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ].map(([x, z]) => [b.ox + x * b.cs + z * b.sn, b.oz - x * b.sn + z * b.cs]),
      X = P.map(p => p[0]),
      Z = P.map(p => p[1]);
    this.r.solids.push([Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), h]);
  }
  pane(x, y, z, hw, hh, yaw = 0, tilt = 0) {
    const b = this.b;
    this.r.panes.push([b.ox + x * b.cs + z * b.sn, b.oy + y, b.oz - x * b.sn + z * b.cs, hw, hh, b.yaw + yaw, tilt]);
  }
  put(k, x, y, z, o) {
    return this.b.put(k, x, y, z, o);
  }
  /* one product, remembered so that a hand can take it */
  item(p, x, y, z, o = {}) {
    const b = this.b,
      j = o.j ?? 0.06,
      yw = (o.yaw || 0) + (this.R() - 0.5) * j,
      q = p.unit ? { yaw: yw } : { sx: p.w, sy: p.h, sz: p.d, yaw: yw };
    if (!p.unit && GPU1.has(p.k)) {
      q.sx = q.sy = q.sz = undefined;
      q.s = p.w;
    }
    if (p.pair) {
      q.s = 1;
      q.sx = q.sy = q.sz = undefined;
    }
    q.t1 = p.t1;
    q.t2 = p.t2;
    q.cell = p.cell;
    q.scr = p.scr;
    q.b = 0.9 + this.R() * 0.16;
    if (o.tilt) q.tilt = o.tilt;
    let a;
    if (p.pair) {
      a = b.put(p.k, x - 0.054, y, z, q);
      const c = b.put(p.k, x + 0.054, y, z, q);
      if (!a || !c) return null;
      a = { v0: a.v0, v1: c.v1, i0: a.i0, i1: c.i1 };
    } else a = b.put(p.k, x, y, z, q);
    if (!a) return null;
    this.r.items.push({
      p: p.id,
      v: p.v,
      g: p.good,
      c: p,
      x: b.ox + x * b.cs + z * b.sn,
      y: b.oy + y + p.h * 0.5,
      z: b.oz - x * b.sn + z * b.cs,
      w: Math.abs(b.sn) > 0.7 ? p.d : p.w,
      h: p.unit ? 0.16 : p.h,
      d: Math.abs(b.sn) > 0.7 ? p.w : p.d,
      yaw: b.yaw + yw,
      i0: a.i0,
      i1: a.i1,
      v0: a.v0,
      v1: a.v1,
      own: o.own,
    });
    return a;
  }
  /* fill one board. list: ids to choose from. zf: front edge; dep: how deep; hm: free height */
  *fill(x0, x1, y, zf, dep, hm, list, o = {}) {
    const { R, b } = this,
      u = b.used,
      th = this.thin + Math.max(0, u - 0.5) * 1.1;
    if (u > 0.86) return;
    /* what is left belongs to the walls */ b.shade(o.a ?? 0.5, 1, y, y + hm, zf, dep, o.k ?? 0.42, o.glow || 0);
    let x = x0 + 0.012,
      last = '',
      n = 0,
      v = b.nv;
    while (x < x1 - 0.035) {
      let id = R.p(list);
      if (id === last && list.length > 1) id = R.p(list);
      last = id;
      const pi = R.i(0, 96),
        t = pdOf(id, pi);
      if (t.w > x1 - x || (t.h > hm - 0.008 && !t.unit)) {
        const s = list.find(q => PD[q][2] <= x1 - x && PD[q][3] <= hm - 0.008);
        if (!s || ++n > 6) break;
        list = [s];
        continue;
      }
      const m = Math.max(1, t.w > 0.3 ? R.i(1, 2) : Math.round(R.i(2, 5) * (t.w < 0.05 ? 2.4 : 1))),
        start = x,
        gap = t.w < 0.05 ? 0.002 : 0.006,
        kinds = t.id === 'bks' || t.id === 'bkc' || t.id === 'gfr' || t.id === 'fol' || t.id === 'spc' || t.id === 'phn';
      const deep = Math.max(1, Math.min(o.deep || 1, Math.floor(dep / (t.d + 0.01))));
      for (let f = 0; f < m && x + t.w <= x1; f++) {
        const p = kinds ? pdOf(id, pi + f * 7 + R.i(0, 3)) : t,
          top = t.unit ? 1 : Math.max(1, Math.min(t.st, Math.floor((hm - 0.01) / t.h))),
          full = top > 3 ? R.i(Math.ceil(top * 0.5), top) : top > 1 ? R.i(1, top) : 1;
        if (b.nv - v > 500) {
          v = b.nv;
          yield;
        }
        if (R.b((o.gap ?? 0.035) + th)) {
          x += t.w + gap;
          continue;
        }
        for (let j = deep - 1; j >= 0; j--)
          for (let s = 0; s < full; s++) {
            if (p.st > 5 && s % 2 && 0) continue;
            if (
              !this.item(p, x + t.w / 2, y + s * t.h, zf - 0.012 - t.d / 2 - j * (t.d + 0.008), { j: t.w < 0.05 ? 0.01 : 0.07, own: o.own })
            )
              return;
          }
        x += t.w + gap;
      }
      if (o.tag !== 0 && x - start > 0.05) this.tag((start + Math.min(x, x1)) / 2, y - 0.012, zf + (o.tz ?? 0.006), this.r.price(t));
      x += R.r(0, 0.03);
    }
  }
  /* a price on a card */
  tag(x, y, z, p, s = 1, c = 0xfff6d8) {
    const g = this.g,
      w = 0.05 * s,
      h = 0.027 * s,
      t = '₹' + p,
      k = 0.0088 * s * Math.min(1, 5 / t.length);
    g.mat(K.plain, c, 0.6);
    g.box(x - w / 2, y - h / 2, z, x + w / 2, y + h / 2, z + 0.0015, 'b');
    g.cell('dig', 0.7);
    let X = x - (t.length * k) / 2;
    for (const ch of t) {
      const i = '0123456789₹'.indexOf(ch);
      g.face(
        [X, y - 0.0085 * s, z + 0.0021],
        [X + k, y - 0.0085 * s, z + 0.0021],
        [X + k, y + 0.0085 * s, z + 0.0021],
        [X, y + 0.0085 * s, z + 0.0021],
        i / 16 + 0.004,
        0,
        (i + 1) / 16 - 0.004,
        1,
      );
      X += k;
    }
  }
  /* shelves against a wall. ys: heights of the boards; lists: what goes on each, bottom first (the last one repeats) */
  *shelf(s, x0, x1, ys, dep, lists, o = {}) {
    if (x1 - x0 < 0.35) return;
    this.wall(s, o.z || 0);
    const { g } = this,
      L = x1 - x0,
      y0 = o.y0 || 0,
      n = Math.max(1, Math.round(L / (o.bay || 1.0))),
      top = ys[ys.length - 1] + (o.th || 0.34),
      m = o.m || [K.wood, 0x8a5a34, 0.55];
    g.mat(...m);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((L - 0.024) * i) / n;
      g.box(x, y0, 0.004, x + 0.024, top, dep, y0 ? 'b' : 'bd');
    }
    if (o.back !== 0) {
      g.mat(m[0], o.back || m[1], 0.7);
      g.quad([x0, y0 + 0.02, 0.006], [x1, y0 + 0.02, 0.006], [x1, top, 0.006], [x0, top, 0.006]);
    }
    g.mat(...m);
    for (const y of ys) g.box(x0, y - 0.022, 0.006, x1, y, dep, 'b');
    g.box(x0, top - 0.02, 0.006, x1, top, dep, 'b');
    if (ys[0] > 0.2 && !y0) g.box(x0, 0, dep - 0.02, x1, ys[0] - 0.022, dep - 0.008, 'bd');
    g.mat(K.plain, o.rail || 0xe8e4da, 0.4);
    if (o.tag !== 0) for (const y of ys) g.box(x0, y - 0.026, dep, x1, y + 0.002, dep + 0.003, 'b');
    this.done((x, y, z, nx, ny, nz) => (ny < -0.5 ? 0.55 : 0.92));
    if (!y0) this.solid(x0, 0, x1, dep + 0.02, top);
    yield;
    for (let k = 0; k < ys.length; k++) {
      const hm = (k + 1 < ys.length ? ys[k + 1] - 0.022 : top - 0.02) - ys[k],
        l = lists[Math.min(k, lists.length - 1)];
      for (let i = 0; i < n; i++) {
        yield* this.fill(
          x0 + ((L - 0.024) * i) / n + 0.026,
          x0 + ((L - 0.024) * (i + 1)) / n - 0.002,
          ys[k],
          dep - 0.004,
          dep - 0.02,
          hm,
          l,
          { deep: ys[k] < 2.1 && RM.lv > 1 ? o.deep || 1 : 1, tag: ys[k] < 2.0 ? o.tag : 0, a: 0.42 },
        );
        this.done();
        yield;
      }
    }
    if (o.loft) {
      let x = x0;
      while (x < x1 - 0.3) {
        const w = this.R.r(0.32, 0.55),
          h = Math.min(this.R.r(0.22, 0.4), this.H - top - 0.06);
        if (h < 0.12 || x + w > x1) break;
        this.b.shade(0.7, 0.9, top, top + h);
        this.put('cart', x + w / 2, top, dep / 2 + 0.02, {
          sx: w - 0.03,
          sy: h,
          sz: Math.min(0.42, dep + 0.06),
          yaw: this.R.r(-0.06, 0.06),
          b: this.R.r(0.8, 1.05),
        });
        x += w;
      }
      yield;
    }
  }
  /* a counter: middle x, z, facing yaw. kinds: glass (goods inside), lam (laminate), wood, stone */
  *counter(x, z, w, d, yaw, kind, inside, o = {}) {
    this.fr(x, 0, z, yaw);
    const { g } = this,
      a = w / 2,
      h = o.h || (kind === 'stone' ? 0.92 : 0.96),
      y0 = kind === 'glass' ? 0.3 : h - 0.04;
    this.solid(-a, -d / 2, a, d / 2, h);
    const c = o.c || [K.wood, 0x7a4a2a, 0.5];
    g.mat(K.plain, 0x2a241e, 0.8);
    g.box(-a + 0.02, 0, -d / 2 + 0.02, a - 0.02, 0.07, d / 2 - 0.03, 'td');
    typeof c[0] === 'string' ? g.tiled(...c) : g.mat(...c);
    g.box(-a, 0.07, -d / 2, a, y0, d / 2, kind === 'glass' ? 'd' : 'dt');
    if (kind === 'glass') {
      const al = [K.metal, 0xb8bcc0, 0.35, 0.75];
      g.mat(...al);
      const e = 0.011;
      for (const X of [-a, a - e * 2]) for (const Z of [-d / 2, d / 2 - e * 2]) g.box(X, y0, Z, X + e * 2, h, Z + e * 2, 'td');
      for (const Y of [y0, h - e]) {
        g.box(-a, Y, d / 2 - e, a, Y + e, d / 2 + 0.002, 'b');
        g.box(-a, Y, -d / 2, a, Y + e, -d / 2 + e);
        g.box(-a - 0.001, Y, -d / 2, -a + e, Y + e, d / 2);
        g.box(a - e, Y, -d / 2, a + 0.001, Y + e, d / 2);
      }
      g.mat(K.plain, 0xf0ece4, 0.5);
      g.quad([-a, y0, -d / 2 + 0.014], [a, y0, -d / 2 + 0.014], [a, h, -d / 2 + 0.014], [-a, h, -d / 2 + 0.014]);
      g.quad(
        [-a, y0 + 0.003, d / 2 - 0.01],
        [a, y0 + 0.003, d / 2 - 0.01],
        [a, y0 + 0.003, -d / 2 + 0.01],
        [-a, y0 + 0.003, -d / 2 + 0.01],
      );
      const m = (y0 + h) / 2 + 0.01;
      g.mat(K.plain, 0x9ab8b0, 0.08);
      g.box(-a + 0.012, m - 0.006, -d / 2 + 0.03, a - 0.012, m, d / 2 - 0.09, 'b');
      g.mat(K.plain, 0xf4faff, 0.4, 0, 0.55);
      g.box(-a + 0.03, h - 0.022, d / 2 - 0.035, a - 0.03, h - 0.012, d / 2 - 0.02, 't');
      this.done((X, Y, Z, nx, ny) => (Y > y0 && Y < h - 0.02 ? 0.8 : 1));
      this.pane(0, (y0 + h) / 2, d / 2 + 0.001, a, (h - y0) / 2);
      this.pane(0, h + 0.001, 0, a, d / 2, 0, PI / 2);
      this.pane(-a, (y0 + h) / 2, 0, d / 2, (h - y0) / 2, -PI / 2);
      this.pane(a, (y0 + h) / 2, 0, d / 2, (h - y0) / 2, PI / 2);
      if (inside) {
        yield* this.fill(-a + 0.02, a - 0.02, y0 + 0.004, d / 2 - 0.03, d - 0.07, m - y0 - 0.012, inside, {
          deep: 2,
          glow: 0.22,
          k: 0.15,
          a: 0.8,
          tz: -0.02,
          own: 1,
        });
        yield;
        yield* this.fill(-a + 0.02, a - 0.02, m, d / 2 - 0.1, d - 0.16, h - m - 0.03, o.up || inside, {
          deep: 2,
          glow: 0.32,
          k: 0.1,
          a: 0.9,
          tag: 0,
          own: 1,
        });
        this.done();
      }
    } else {
      if (kind === 'stone') {
        g.mat(K.stone, o.top || 0xd8d4cc, 0.18);
        g.box(-a - 0.02, h - 0.04, -d / 2 - 0.01, a + 0.02, h, d / 2 + 0.03);
      } else if (kind === 'wood') {
        g.mat(K.wood, 0x6a3a1c, 0.35);
        g.box(-a - 0.02, h - 0.04, -d / 2 - 0.01, a + 0.02, h, d / 2 + 0.03);
        g.mat(K.wood, 0x5a3018, 0.5);
        for (let X = -a + 0.06; X < a - 0.3; X += 0.62) g.box(X, 0.14, d / 2, Math.min(a - 0.06, X + 0.54), h - 0.12, d / 2 + 0.012, 'b');
      } else {
        g.mat(K.plain, 0xe8e0d0, 0.25);
        g.box(-a - 0.015, h - 0.035, -d / 2 - 0.01, a + 0.015, h, d / 2 + 0.02);
        g.mat(K.plain, o.band || 0xc8a04a, 0.35);
        g.box(-a, h - 0.16, d / 2, a, h - 0.12, d / 2 + 0.004, 'b');
        g.box(-a, 0.1, d / 2, a, 0.14, d / 2 + 0.004, 'b');
      }
      this.done((X, Y, Z, nx, ny, nz) => (nz > 0.5 ? 0.62 + 0.38 * Math.min(1, Y / 0.7) : 0.9));
    }
    if (o.ads && kind !== 'glass') {
      /* what the salesmen stick on it, year after year, never quite straight */ const { R } = this;
      let X = -a + 0.1;
      while (X < a - 0.16) {
        const wd = R.b(0.42),
          id = wd
            ? R.p(['sgn0', 'sgn1', 'sgn6', 'bis' + R.i(0, 7), 'btl' + R.i(0, 7), 'sop' + R.i(0, 5), 'chc0'])
            : R.p(['pst2', 'pch' + R.i(0, 11), 'box' + R.i(0, 13), 'chp' + R.i(0, 7), 'chp' + R.i(0, 7)]),
          c = GT.C[id],
          H1 = wd ? R.r(0.13, 0.19) : R.r(0.3, 0.4),
          W1 = (H1 * c.w) / c.h,
          y = wd ? R.r(0.52, h - 0.32) : R.r(0.4, h - 0.38),
          t = R.r(-0.05, 0.05),
          zf = d / 2 + 0.003 + ((((X * 7) % 1) + 1) % 1) * 0.002;
        if (X + W1 > a - 0.04) break;
        if (R.b(0.86)) {
          g.cell(id, 0.38);
          const q = (u, v) => [X + W1 / 2 + (u * Math.cos(t) - v * Math.sin(t)), y + (u * Math.sin(t) + v * Math.cos(t)), zf];
          g.face(q(-W1 / 2, -H1 / 2), q(W1 / 2, -H1 / 2), q(W1 / 2, H1 / 2), q(-W1 / 2, H1 / 2));
          if (wd && R.b(0.5)) {
            const id2 = 'sop' + R.i(0, 5);
            g.cell(id2, 0.38);
            const y2 = y - H1 / 2 - 0.09;
            g.face([X, y2 - 0.055, zf], [X + 0.22, y2 - 0.055, zf], [X + 0.22, y2 + 0.055, zf], [X, y2 + 0.055, zf]);
          }
        }
        X += W1 + R.r(0.02, 0.16);
      }
      this.done();
    }
    this.r.ctr = this.r.ctr || { x, z, w, d, yaw, h };
    yield;
  }
  /* things that stand about on a counter: pairs of [what, where along it (-1..1), where across] */
  onTop(c, L) {
    this.fr(c.x, 0, c.z, c.yaw);
    const { b, g, R } = this,
      h = c.h;
    b.shade(0.8, 1, h, h + 0.3);
    for (const [k, u, v] of L) {
      const x = u * (c.w / 2 - 0.2),
        z = v * (c.d / 2 - 0.12);
      if (k === 'till') {
        this.put('till', x, h, z, { yaw: PI + R.r(-0.2, 0.2) });
        this.r.till = this.at(x, h, z);
      } else if (k === 'scale') this.put('scale', x, h, z);
      else if (k === 'scan') {
        g.mat(K.plain, 0x2a2a30, 0.4);
        g.box(x - 0.03, h, z - 0.03, x + 0.03, h + 0.01, z + 0.05);
        g.box(x - 0.055, h + 0.01, z - 0.004, x + 0.055, h + 0.165, z + 0.002, 'f');
        g.cell('scan', 0.35);
        g.face(
          [x - 0.055, h + 0.01, z + 0.003],
          [x + 0.055, h + 0.01, z + 0.003],
          [x + 0.055, h + 0.165, z + 0.003],
          [x - 0.055, h + 0.165, z + 0.003],
        );
      } else if (k === 'jars') {
        for (let i = 0; i < 4; i++) {
          const p = pdOf('jar', R.i(0, 60));
          if (Math.abs(x + i * 0.145) < c.w / 2 - 0.06) this.item(p, x + i * 0.145, h, z);
        }
      } else if (k === 'bell') {
        g.mat(K.metal, 0xd8b45a, 0.25, 0.85);
        g.dome(x, h, z, 0.04, 0.035, 10, 3);
        g.box(x - 0.005, h + 0.034, z - 0.005, x + 0.005, h + 0.05, z + 0.005);
      } else if (k === 'book') {
        this.put('flat', x, h, z, { sx: 0.22, sy: 0.03, sz: 0.3, yaw: R.r(-0.3, 0.3), cell: GT.C.nbk1 });
        g.mat(K.plain, 0x1c3c8a, 0.4);
        g.box(x + 0.06, h + 0.03, z - 0.06, x + 0.068, h + 0.038, z + 0.08);
      } else if (k === 'fan') this.put('fan', x, h, z, { s: 0.3, yaw: R.r(-0.6, 0.6), t1: tcol('#e8e4da'), t2: tcol('#7ab0d0') });
      else if (k === 'phone') this.put('phn', x, h, z, { yaw: PI, cell: GT.C.scr0 });
      else if (k === 'dish') {
        this.put('tray', x, h, z, { sx: 0.3, sz: 0.22, sy: 1 });
      } else if (k === 'box') this.item(pdOf('chc', R.i(0, 9)), x, h, z);
      else if (k === 'glass') {
        this.put('glas', x, h, z, { s: 0.07, sy: 0.11, t1: tcol('#d0d4d8') });
      } else if (PD[k]) this.item(pdOf(k, R.i(0, 60)), x, h, z, { j: 0.4 });
    }
    this.done();
  }
  /* present frame -> room */
  at(x, y, z) {
    const b = this.b;
    return [b.ox + x * b.cs + z * b.sn, b.oy + y, b.oz - x * b.sn + z * b.cs];
  }
  /* a cooler with a glass door, lit, humming */
  *fridge(x, z, yaw, L = ['btl', 'big', 'can', 'gbt', 'wat'], o = {}) {
    this.fr(x, 0, z, yaw);
    const { g, R } = this,
      w = o.w || 0.62,
      d = 0.58,
      h = o.h || 1.92,
      a = w / 2,
      c = o.c || R.p([0xc8281c, 0x1c5cb0, 0xf0f0ec, 0x2a2a2e]);
    this.solid(-a, -d / 2, a, d / 2, h);
    g.mat(K.plain, c, 0.35);
    g.box(-a, 0, -d / 2, -a + 0.035, h, d / 2, 'd');
    g.box(a - 0.035, 0, -d / 2, a, h, d / 2, 'd');
    g.box(-a, h - 0.24, -d / 2, a, h, d / 2 + 0.012, 'd');
    g.box(-a, 0, -d / 2, a, 0.2, d / 2 + 0.004, 'd');
    g.mat(K.plain, 0x1c1c1e, 0.7);
    for (let i = 0; i < 5; i++) g.box(-a + 0.05, 0.05 + i * 0.025, d / 2 + 0.004, a - 0.05, 0.062 + i * 0.025, d / 2 + 0.01, 'b');
    g.mat(K.plain, 0xf4f8fa, 0.5);
    g.quad(
      [-a + 0.035, 0.2, -d / 2 + 0.04],
      [a - 0.035, 0.2, -d / 2 + 0.04],
      [a - 0.035, h - 0.24, -d / 2 + 0.04],
      [-a + 0.035, h - 0.24, -d / 2 + 0.04],
    );
    g.quad([-a + 0.036, 0.2, d / 2], [-a + 0.036, 0.2, -d / 2], [-a + 0.036, h - 0.24, -d / 2], [-a + 0.036, h - 0.24, d / 2]);
    g.quad([a - 0.036, 0.2, -d / 2], [a - 0.036, 0.2, d / 2], [a - 0.036, h - 0.24, d / 2], [a - 0.036, h - 0.24, -d / 2]);
    g.mat(K.plain, 0xf4fbff, 0.4, 0, 0.9);
    for (const s of [-1, 1]) g.box(s * (a - 0.055) - 0.008, 0.24, d / 2 - 0.035, s * (a - 0.055) + 0.008, h - 0.27, d / 2 - 0.025, 'td');
    g.mat(K.metal, 0xb8bcc0, 0.35, 0.7);
    for (const s of [-1, 1]) g.box(s * (a - 0.018) - 0.018, 0.2, d / 2 + 0.002, s * (a - 0.018) + 0.018, h - 0.24, d / 2 + 0.028);
    g.box(-a, 0.2, d / 2 + 0.002, a, 0.235, d / 2 + 0.028);
    g.box(-a, h - 0.275, d / 2 + 0.002, a, h - 0.24, d / 2 + 0.028);
    g.box(a - 0.075, 0.85, d / 2 + 0.028, a - 0.055, 1.25, d / 2 + 0.055);
    g.cell(o.top || 'pst2', 0.3, 0.35);
    g.face(
      [-a + 0.02, h - 0.225, d / 2 + 0.0135],
      [a - 0.02, h - 0.225, d / 2 + 0.0135],
      [a - 0.02, h - 0.02, d / 2 + 0.0135],
      [-a + 0.02, h - 0.02, d / 2 + 0.0135],
      0,
      0.55,
      1,
      1,
    );
    const n = 5,
      ys = Array.from({ length: n }, (_, i) => 0.215 + (i * (h - 0.47)) / n);
    g.mat(K.metal, 0xd8dcde, 0.3, 0.6);
    for (const y of ys.slice(1)) g.box(-a + 0.04, y - 0.008, -d / 2 + 0.05, a - 0.04, y, d / 2 - 0.06);
    this.done((X, Y, Z, nx, ny, nz) => 1);
    this.pane(0, h / 2 - 0.02, d / 2 + 0.016, a - 0.03, (h - 0.48) / 2 + 0.01);
    yield;
    for (let i = 0; i < n; i++) {
      yield* this.fill(-a + 0.045, a - 0.045, ys[i], d / 2 - 0.06, d - 0.14, (h - 0.47) / n - 0.01, L, {
        glow: 0.75,
        k: 0.1,
        a: 0.85,
        tag: 0,
        gap: 0.02,
        deep: RM.lv > 2 ? 2 : 1,
      });
      this.done();
      yield;
    }
  }
  /* rail with hangers, or a rope */
  *rail(s, x0, x1, y, z, k, L, o = {}) {
    if (s) this.wall(s);
    const { g, b, R } = this;
    g.mat(K.metal, 0xb8bcc0, 0.3, 0.8);
    g.box(x0, y - 0.01, z - 0.01, x1, y + 0.01, z + 0.01);
    if (o.legs)
      for (const x of [x0 + 0.02, x1 - 0.02]) {
        g.box(x - 0.014, 0, z - 0.014, x + 0.014, y, z + 0.014);
        g.box(x - 0.02, 0, z - 0.22, x + 0.02, 0.025, z + 0.22);
      }
    else for (const x of [x0 + 0.03, x1 - 0.03]) g.box(x - 0.008, y, z - 0.008, x + 0.008, Math.min(this.H, y + (o.up || 0.4)), z + 0.008);
    this.done();
    b.shade(0.72, 1, y - 1.1, y);
    const st = (o.step || 0.055) * (1 + this.thin * 2.2),
      F = [b.ox, b.oy, b.oz, b.yaw];
    let n = 0;
    for (let x = x0 + 0.06; x < x1 - 0.04 && b.used < 0.9; x += st * (1 + Math.max(0, b.used - 0.5) * 2.4) * R.r(0.8, 1.5)) {
      if (++n % 6 === 0) {
        yield;
        this.fr(...F);
        b.shade(0.72, 1, y - 1.1, y);
      }
      const q = {
        yaw: (o.front ? 0 : PI / 2) + R.r(-0.16, 0.16),
        t1: R.p(L),
        cell: GT.C['fab' + (o.plain && R.b(0.6) ? 9 : R.p(o.pat || [2, 3, 9, 9]))],
        t2: tcol('#e2bb62'),
        cell2: GT.C.brd,
        bk: R.i(0, 7),
        b: R.r(0.85, 1.05),
      };
      const a = this.put(k, x, y - 0.045, z, q);
      if (!a) break;
      this.r.items.push({
        p: k,
        v: 0,
        g: o.good || 'shirtw',
        hang: 1,
        ...this.boxAt(x, y - 0.4, z, 0.1, 0.7, 0.42),
        i0: a.i0,
        i1: a.i1,
        v0: a.v0,
        v1: a.v1,
        c: {
          id: k,
          k,
          good: o.good || 'shirtw',
          price: o.price || 420,
          t1: q.t1,
          t2: q.t2,
          cell: q.cell,
          cell2: q.cell2,
          bk: q.bk,
          w: 1,
          h: 1,
          d: 1,
          unit: 1,
          hang: 1,
        },
      });
    }
  }
  boxAt(x, y, z, w, h, d) {
    const p = this.at(x, y, z),
      t = Math.abs(this.b.sn) > 0.7;
    return { x: p[0], y: p[1], z: p[2], w: t ? d : w, h, d: t ? w : d, yaw: this.b.yaw };
  }
  /* a pyramid of round things in a box or on a cloth */
  *pile(k, x, y, z, w, d, r, cols, o = {}) {
    const { R } = this,
      nx = Math.max(1, Math.floor(w / (r * 2))),
      nz = Math.max(1, Math.floor(d / (r * 2))),
      lay = Math.min(o.lay || 3, nx, nz);
    this.b.shade(0.55, 1, y, y + r * 3, z + d / 2, d, 0.15);
    let v = this.b.nv;
    for (let l = 0; l < lay; l++)
      for (let i = 0; i < nx - l; i++)
        for (let j = 0; j < nz - l; j++) {
          if (this.b.nv - v > 700) {
            v = this.b.nv;
            yield;
          }
          if (l < lay - 1 && i > 0 && j > 0 && i < nx - l - 1 && j < nz - l - 1) continue;
          /* nobody sees these */ if (l === lay - 1 && R.b(0.12)) continue;
          if (
            !this.put(k, x + (i - (nx - l - 1) / 2) * r * 2, y + l * r * 1.52, z + (j - (nz - l - 1) / 2) * r * 2, {
              s: r * 2,
              yaw: R() * TAU,
              t1: R.p(cols),
              t2: o.t2,
              roll: R.r(-0.2, 0.2),
              b: R.r(0.85, 1.08),
            })
          )
            return;
        }
  }
  /* walls: pictures, papers, clock, wires */
  paper(s, id, x, y, w, h, o = {}) {
    this.wall(s, o.z || 0);
    const { g } = this;
    if (o.frame) {
      g.mat(K.wood, o.frame, 0.4);
      g.box(x - w / 2 - 0.02, y - h / 2 - 0.02, 0, x + w / 2 + 0.02, y + h / 2 + 0.02, 0.022, 'b');
    }
    const z = o.frame ? 0.0235 : 0.004;
    g.cell(id, o.frame ? 0.12 : 0.55);
    g.face([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z + (o.curl || 0)], [x - w / 2, y + h / 2, z]);
    if (o.garl) {
      /* marigolds over the frame, a small red lamp below */ this.b.shade(1, 1);
      for (const q of [-1, 1])
        this.put('garl', x + q * w * 0.3, y + h / 2 + 0.03, 0.032, {
          roll: q * 0.42,
          sy: Math.min(1, (h + 0.1) / 0.75),
          sx: 0.8,
          sz: 0.8,
          t1: tcol('#e8841c'),
          t2: tcol('#f0c01c'),
        });
      g.mat(K.plain, 0xff5a1c, 0.3, 0, 1);
      g.dome(x, y - h / 2 - 0.045, 0.035, 0.012, 0.02, 6, 2);
      g.mat(K.metal, 0xd8b45a, 0.3, 0.8);
      g.box(x - 0.05, y - h / 2 - 0.055, 0, x + 0.05, y - h / 2 - 0.045, 0.06);
    }
    this.done();
  }
  clock(s, x, y, d = 0.3, c = '#2a2a2e') {
    this.wall(s);
    this.b.shade(1, 1);
    this.put('clock', x, y, 0.0, { s: d, t1: tcol(c) });
  }
  mirror(s, x, y, w, h) {
    this.wall(s);
    const { g } = this;
    g.mat(K.wood, 0x6a3a1c, 0.4);
    g.box(x - w / 2 - 0.03, y - h / 2 - 0.03, 0, x + w / 2 + 0.03, y + h / 2 + 0.03, 0.02, 'b');
    g.mat(K.plain, 0xffffff, 0.03);
    g.lay = 59;
    g.quad([x - w / 2, y - h / 2, 0.0215], [x + w / 2, y - h / 2, 0.0215], [x + w / 2, y + h / 2, 0.0215], [x - w / 2, y + h / 2, 0.0215]);
    this.done();
  }
  /* switches, a meter and the wires that lead to every lamp and fan */
  wires(s, x) {
    this.wall(s);
    const { g, H } = this,
      y = 1.42;
    g.mat(K.wood, 0x5a3a20, 0.5);
    g.box(x - 0.13, y - 0.1, 0, x + 0.13, y + 0.1, 0.03, 'b');
    g.mat(K.plain, 0xf4f0e6, 0.35);
    for (let i = 0; i < 4; i++) {
      g.box(x - 0.11 + i * 0.055, y - 0.02, 0.03, x - 0.07 + i * 0.055, y + 0.04, 0.036, 'b');
      g.box(x - 0.1 + i * 0.055, y + (i & 1 ? 0.008 : -0.012), 0.036, x - 0.08 + i * 0.055, y + (i & 1 ? 0.03 : 0.01), 0.044, 'b');
    }
    g.mat(K.plain, 0x2a2420, 0.5);
    g.box(x - 0.1, y - 0.085, 0.03, x - 0.03, y - 0.035, 0.042, 'b');
    g.mat(K.plain, 0xe4ddcc, 0.6);
    g.box(x - 0.012, y + 0.1, 0, x + 0.012, H - 0.06, 0.014, 'b');
    g.box(x - 0.012, H - 0.075, 0, x + (s === 'R' ? 0.9 : 0.9), H - 0.055, 0.014, 'b');
    g.mat(K.plain, 0x4a4f54, 0.5);
    g.box(x - 0.16, y + 0.16, 0, x + 0.02, y + 0.42, 0.09, 'b');
    g.mat(K.plain, 0xe8f0f0, 0.1);
    g.box(x - 0.13, y + 0.31, 0.09, x - 0.01, y + 0.39, 0.092, 'b');
    this.done();
  }
  /* stools, cartons, bins, a pot of water: what gathers in corners */
  stuff(L) {
    this.fr(0, 0, 0, 0);
    this.b.shade(0.62, 1, 0, 0.5);
    const { R } = this;
    for (const [k, x, z, o] of L) {
      const q = Object.assign({ yaw: R() * TAU }, o);
      if (k === 'cart') {
        q.yaw = R.r(-0.12, 0.12);
        let y = 0;
        for (let i = 0, n = q.n || 1; i < n; i++) {
          const h = R.r(0.24, 0.36);
          this.b.shade(0.62, 1, 0, 0.8);
          this.put('cart', x, y, z, { sx: R.r(0.36, 0.48), sy: h, sz: R.r(0.28, 0.38), yaw: R.r(-0.14, 0.14), b: R.r(0.82, 1.05) });
          y += h;
        }
        this.solid(x - 0.24, z - 0.19, x + 0.24, z + 0.19, y);
      } else {
        this.put(k, x, 0, z, q);
        if (q.sol !== 0) {
          const s = q.sol || 0.18;
          this.solid(x - s, z - s, x + s, z + s, 0.8);
        }
      }
    }
  }
}
/* models whose own sizes already fit when given one scale (the rest are unit boxes) */
const GPU1 = new Set([
  'tv',
  'radio',
  'spk',
  'fan',
  'mixer',
  'iron',
  'cooker',
  'kadhai',
  'tiffin',
  'kettle',
  'cup',
  'tcar',
  'tyre',
  'heap',
  'handi',
  'lota',
  'bowls',
  'plates',
  'stand',
  'orb',
  'bucket',
]);
