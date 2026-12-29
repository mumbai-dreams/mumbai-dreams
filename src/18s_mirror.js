/* ============================================================
   18s  THE MIRROR: a small dressing room with a round stage. Everything Arjun owns hangs here, and he turns while you choose.
        The same room is the fitting room of the clothes shops, there with price tags
   ============================================================ */
const MIR = { la: 0, on: false, m: null, y: 260, base: 0, spin: 0, turn: 0, shop: null, back: null, try: null, slot: '' };
/* ---- what hangs on the rail. cut: which body; pr: print; each colourway [name, cloth, second, third]. The first ones are his from the start ---- */
const MRAIL = [
  { k: 'khaki', t: 'top', n: 'Driver’s khaki', cut: 'shirt', p: 380, own: 1, cw: [['As it came from the union', null]] },
  {
    k: 'ganji',
    t: 'top',
    n: 'Cotton vest',
    cut: 'ganji',
    p: 90,
    own: 1,
    d: 'For the heat, the night, and washing the taxi.',
    cw: [
      ['White', '#e9e6dc'],
      ['Grey', '#8b8e90'],
      ['Navy', '#26324a'],
    ],
  },
  {
    k: 'plain',
    t: 'top',
    n: 'Cotton shirt',
    cut: 'shirt',
    p: 420,
    cw: [
      ['White', '#e8e6df'],
      ['Sky blue', '#7fa6c8'],
      ['Bottle green', '#2f5a44'],
      ['Maroon', '#7a2430'],
      ['Mustard', '#c08a1e'],
      ['Black', '#1d1d21'],
      ['Pista', '#a8bf94'],
      ['Rose', '#c98a90'],
    ],
  },
  {
    k: 'check',
    t: 'top',
    n: 'Checked shirt',
    cut: 'linen',
    pr: 'checks',
    p: 480,
    cw: [
      ['Red', '#b8322a', '#2a1a1c', '#e8dcc0'],
      ['Blue', '#e4e6e6', '#2a4f86', '#a5161c'],
      ['Green', '#dfe0cf', '#2f6a44', '#c08a1e'],
      ['Brown', '#d8c39a', '#7a4a26', '#2b2320'],
      ['Black and white', '#e6e4dc', '#26262a', '#8a8a8a'],
    ],
  },
  {
    k: 'stripe',
    t: 'top',
    n: 'Striped shirt',
    cut: 'half',
    pr: 'stripes',
    p: 440,
    cw: [
      ['Blue on white', '#e9e9e4', '#4a78b0'],
      ['Red on cream', '#efe4c8', '#a83228'],
      ['Green on white', '#e6eae0', '#3a7a54'],
      ['Black on grey', '#a9acae', '#26282c'],
    ],
  },
  {
    k: 'pin',
    t: 'top',
    n: 'Office shirt',
    cut: 'formal',
    pr: 'pin',
    p: 620,
    d: 'Makes passengers sit up straight.',
    cw: [
      ['White, blue line', '#eceae4', '#3f5f94'],
      ['Blue, white line', '#8fb0cc', '#eef0ee'],
      ['Grey, dark line', '#9a9ea2', '#2b2d33'],
    ],
  },
  {
    k: 'goa',
    t: 'top',
    n: 'Goa shirt',
    cut: 'linen',
    pr: 'goa',
    p: 690,
    d: 'Two hibiscus louder than the horn.',
    cw: [
      ['Sea', '#14708a', '#f0e4c4', '#1f9a6a'],
      ['Sunset', '#d8502a', '#f6d24a', '#7a1f3a'],
      ['Night', '#1c2030', '#e23a5a', '#2f8a5a'],
      ['Banana leaf', '#1f6a40', '#f2c84a', '#0f3f2a'],
    ],
  },
  {
    k: 'dots',
    t: 'top',
    n: 'Dotted shirt',
    cut: 'half',
    pr: 'dots',
    p: 460,
    cw: [
      ['Navy', '#22335a', '#e8e6dc'],
      ['Red', '#a5161c', '#f0e4c4'],
      ['White', '#e9e6dc', '#26262a'],
    ],
  },
  {
    k: 'tee',
    t: 'top',
    n: 'T-shirt',
    cut: 'tee',
    p: 260,
    cw: [
      ['White', '#ece9e2'],
      ['Black', '#1c1c20'],
      ['Taxi yellow', '#e8ac14'],
      ['Sea blue', '#1f7aa0'],
      ['Brick', '#a8442c'],
      ['Grey', '#8d9194'],
      ['Green', '#2f7a4a'],
      ['Pink', '#d86a8a'],
    ],
  },
  {
    k: 'hoops',
    t: 'top',
    n: 'Striped T-shirt',
    cut: 'tee',
    pr: 'hoops',
    p: 300,
    cw: [
      ['Navy and white', '#e9e7e0', '#22335a'],
      ['Red and black', '#a5201c', '#1c1c20'],
      ['Green and cream', '#efe6cc', '#2f6a44'],
    ],
  },
  {
    k: 'print',
    t: 'top',
    n: 'Printed T-shirt',
    cut: 'tee',
    p: 340,
    d: 'Fluent in truck.',
    cw: [
      ['Horn OK Please, black', '#1c1c20', null, null, 'horn'],
      ['Kaali-Peeli, white', '#ece9e2', null, null, 'taxi'],
      ['The 9:04 fast, grey', '#8d9194', null, null, 'local'],
      ['Cutting, brown', '#5a3420', null, null, 'chai'],
      ['Horn OK Please, green', '#1f5a3a', null, null, 'horn'],
      ['Kaali-Peeli, sky', '#8fc0d8', null, null, 'taxi'],
    ],
  },
  {
    k: 'jersey',
    t: 'top',
    n: 'Cricket jersey, Arjun 7',
    cut: 'tee',
    pr: 'jersey',
    p: 780,
    d: 'The selectors have not called. The jersey is ready.',
    cw: [
      ['Blue and saffron', '#1f4fa0', '#e07a1a', '#f0f0ee', 'raghu'],
      ['Maroon and gold', '#6a1424', '#d8a72a', '#f0f0ee', 'raghu'],
      ['Green and white', '#1f6a40', '#e8e8e2', '#e8b82a', 'raghu'],
      ['Black and red', '#1a1a1e', '#b0201c', '#e8e8e2', 'raghu'],
    ],
  },
  {
    k: 'kurta',
    t: 'top',
    n: 'Cotton kurta',
    cut: 'kurta',
    p: 540,
    cw: [
      ['Cream', '#efe6d0'],
      ['Powder blue', '#7fa0b8'],
      ['Saffron', '#d8822e'],
      ['White', '#f0eee8'],
      ['Wine', '#6a1f32'],
      ['Olive', '#6a6a3a'],
      ['Black', '#1e1d22'],
      ['Turmeric', '#d8a41e'],
    ],
  },
  {
    k: 'block',
    t: 'top',
    n: 'Block-print kurta',
    cut: 'kurta',
    pr: 'buti',
    p: 720,
    d: 'Small mangoes, printed by hand. Count them if you have time.',
    cw: [
      ['Indigo', '#26406a', '#e8e2d0', '#c08a1e'],
      ['Madder', '#8f2a20', '#efe0bc', '#26406a'],
      ['White and red', '#efe9da', '#a83228', '#2f6a44'],
      ['Mustard', '#c8921e', '#5a1f1c', '#f0e4c4'],
    ],
  },
  {
    k: 'bandhani',
    t: 'top',
    n: 'Bandhani kurta',
    cut: 'kurta',
    pr: 'bandhani',
    p: 860,
    d: 'Each dot was tied with a thread. By somebody very patient.',
    cw: [
      ['Red', '#a5161c', '#f6e6b0'],
      ['Green', '#1f6a40', '#f6e6b0'],
      ['Peacock', '#0f5a7a', '#f0e2a0'],
      ['Magenta', '#9a1f5a', '#f6e6b0'],
    ],
  },
  {
    k: 'zari',
    t: 'top',
    n: 'Festival kurta, gold thread',
    cut: 'kurta',
    pr: 'zari',
    p: 1650,
    rank: 1,
    d: 'For weddings, Diwali, and one very short argument with a tailor.',
    cw: [
      ['Cream and gold', '#efe4c8', '#c8962e'],
      ['Maroon and gold', '#641424', '#d0a038'],
      ['Royal blue and gold', '#1f2f7a', '#d0a038'],
      ['Bottle green and gold', '#14442e', '#d0a038'],
    ],
  },
  {
    k: 'jacket',
    t: 'top',
    n: 'Jacket',
    cut: 'jacket',
    p: 1450,
    d: 'There are eleven evenings a year when you need it.',
    cw: [
      ['Brown', '#4a2f20'],
      ['Black', '#1c1c20'],
      ['Denim blue', '#35506f'],
      ['Olive', '#4f5236'],
    ],
  },
  {
    k: 'pant',
    t: 'low',
    n: 'Trousers',
    p: 420,
    own: 1,
    cw: [
      ['Dark grey, his own', null],
      ['Khaki', '#8f7446'],
      ['Black', '#1b1d22'],
      ['Light grey', '#70757c'],
      ['Cream', '#cfc6b2'],
      ['Maroon', '#5a1f28'],
      ['Navy', '#22304c'],
      ['White', '#e4e1d8'],
    ],
  },
  {
    k: 'pinp',
    t: 'low',
    n: 'Pin-striped trousers',
    pp: 'pin',
    p: 560,
    cw: [
      ['Navy', '#22304c', '#aab4c0'],
      ['Charcoal', '#33363a', '#b0b2b2'],
      ['Brown', '#4a3626', '#c8b08a'],
    ],
  },
  {
    k: 'denim',
    t: 'low',
    n: 'Jeans',
    pp: 'denim',
    p: 640,
    d: 'Washed by the sea, says the label.',
    cw: [
      ['Dark blue', '#26395a'],
      ['Blue', '#3f5f88'],
      ['Black', '#2b2d33'],
    ],
  },
  {
    k: 'faded',
    t: 'low',
    n: 'Old jeans',
    pp: 'faded',
    p: 580,
    d: 'Somebody was paid to make them look like this.',
    cw: [
      ['Faded blue', '#5a7ca4'],
      ['Stone', '#7d8a94'],
      ['Brown wash', '#7a6248'],
    ],
  },
  {
    k: 'checkp',
    t: 'low',
    n: 'Checked trousers',
    pp: 'checks',
    p: 520,
    d: 'Every uncle, every Sunday.',
    cw: [
      ['Grey', '#8d9194', '#4a4d52'],
      ['Brown', '#8a6a48', '#4a3222'],
      ['Blue', '#5a7088', '#26324a'],
    ],
  },
  {
    k: 'track',
    t: 'low',
    n: 'Track pants',
    pp: 'track',
    p: 380,
    d: 'Two lines down the side. Faster by nothing at all.',
    cw: [
      ['Black', '#1c1d21', '#e8e8e4'],
      ['Navy and red', '#22304c', '#b0281f'],
      ['Maroon and gold', '#5a1624', '#d8a72a'],
    ],
  },
  {
    k: 'lungi',
    t: 'low',
    n: 'Lungi',
    low: 'lungi',
    p: 180,
    d: 'Air conditioning, invented some thousand years ago.',
    cw: [
      ['Blue madras', '#2f5f9a', '#e8e6dc'],
      ['Red madras', '#a5281c', '#f0e4c4'],
      ['Green madras', '#2a6a48', '#efe6c0'],
      ['White', '#eceae2', '#b8862a'],
      ['Purple madras', '#5a2f6a', '#e8d8a8'],
    ],
  },
  { k: 'hero', t: 'head', n: 'His old cap', p: 0, own: 1, o: { head: 'cap', capc: null }, cw: [['As it was', null]] },
  {
    k: 'bare',
    t: 'head',
    n: 'No cap',
    p: 0,
    own: 1,
    o: { head: 'bare', capc: null },
    d: 'Short at the sides, honest on top.',
    cw: [['His own hair', null]],
  },
  {
    k: 'capd',
    t: 'head',
    n: 'Dyed cap',
    p: 130,
    o: { head: 'cap' },
    cw: [
      ['Black', '#1c1c20'],
      ['Red', '#a5201c'],
      ['Blue', '#1f4f9a'],
      ['Taxi yellow', '#e0a010'],
      ['White', '#e6e3da'],
      ['Green', '#2a5a3c'],
    ],
    ck: 'capc',
  },
  {
    k: 'canvasc',
    t: 'head',
    n: 'Canvas cap',
    p: 110,
    o: { head: 'khaki' },
    cw: [
      ['Khaki', null],
      ['Olive', '#565a38'],
      ['Grey', '#7d8186'],
      ['Rust', '#8a4a28'],
      ['Navy', '#26324a'],
    ],
    ck: 'capc',
  },
  {
    k: 'chin',
    t: 'face',
    n: 'Short full beard',
    p: 0,
    own: 1,
    o: { beard: 0, shave: 0 },
    d: 'His own. It arrived five years ago and stayed.',
    cw: [['', null]],
  },
  { k: 'clean', t: 'face', n: 'Clean shave', p: 0, own: 1, o: { beard: 0, shave: 1 }, d: 'Alum, slap, mirror.', cw: [['', null]] },
  { k: 'stub', t: 'face', n: 'Three days', p: 0, own: 1, o: { beard: 3, shave: 1 }, d: 'The hero in the second half.', cw: [['', null]] },
  {
    k: 'mous',
    t: 'face',
    n: 'Proper moustache',
    p: 0,
    own: 1,
    o: { beard: 1, shave: 1 },
    d: 'Policemen salute it by mistake.',
    cw: [['', null]],
  },
  {
    k: 'full',
    t: 'face',
    n: 'Full beard',
    p: 0,
    own: 1,
    o: { beard: 2, shave: 0 },
    d: 'Three weeks in one morning. Do not ask.',
    cw: [['', null]],
  },
  {
    k: 'hairc',
    t: 'face',
    n: 'Hair colour',
    p: 70,
    own: 1,
    o: {},
    cw: [
      ['Black, his own', null],
      ['Henna', '#6a2412'],
      ['Brown', '#3a2010'],
      ['Grey', '#8a8782'],
      ['White', '#c9c6bf'],
    ],
    ck: 'hair',
  },
  {
    k: 'build',
    t: 'body',
    n: 'Build',
    p: 0,
    own: 1,
    o: {},
    cw: [
      ['As he is', 0],
      ['Thin', -0.42],
      ['Solid', 0.45],
      ['Well fed', 0.85],
    ],
    ck: 'fat',
    raw: 1,
  },
  {
    k: 'skin',
    t: 'body',
    n: 'Skin',
    p: 0,
    own: 1,
    o: {},
    cw: [
      ['As he is', null],
      ['Lighter', '#b07a54'],
      ['Wheat', '#a06c48'],
      ['Darker', '#704530'],
      ['Deep', '#4f3022'],
    ],
    ck: 'skin',
  },
];
const RAILBY = {};
for (const g of MRAIL) RAILBY[g.k] = g;
Object.assign(TOPX, { ganji: [null, 'b_ganji'], jacket: [null, 'b_a17'] });
/* what a thing changes on him */
function railLook(g, i) {
  const c = g.cw[i],
    h = v => (typeof v === 'string' ? srgb(v) : (v ?? null));
  if (g.t === 'top') return { top: g.cut, pr: g.pr || null, shirt: h(c[1]), sb: h(c[2]), sc: h(c[3]), gfx: c[4] || null, rt: g.k + i };
  if (g.t === 'low')
    return g.low === 'lungi'
      ? { low: 'lungi', lc: h(c[1]), lb: h(c[2]), rl: g.k + i }
      : { low: null, pp: g.pp || null, pant: h(c[1]), pb: h(c[2]), rl: g.k + i };
  const o = Object.assign({}, g.o);
  if (g.ck) o[g.ck] = g.raw ? c[1] : h(c[1]);
  if (g.t === 'head') o.rh = g.k + i;
  return o;
}
const railOwn = (g, i) => (g.own && (g.t !== 'low' || i === 0) && (g.k !== 'ganji' || i === 0)) || g.p === 0 || !!LIFE.own['r_' + g.k + i],
  railOn = (g, i) => {
    const o = railLook(g, i),
      L = LIFE.look;
    return Object.keys(o).every(k => {
      const a = L[k] ?? null,
        b = o[k] ?? null;
      return Array.isArray(a) && Array.isArray(b)
        ? same3(a, b)
        : (a || null) === (b || null) ||
            (k === 'top' && (a || 'shirt') === b) ||
            (k === 'head' && (a || 'cap') === b) ||
            /^r[tlh]$/.test(k);
    });
  };
const swatch = c => {
  const q = [c[1], c[2], c[3]].filter(v => typeof v === 'string');
  return !q.length
    ? '#8f7446'
    : q.length === 1
      ? q[0]
      : q.length === 2
        ? `linear-gradient(115deg,${q[0]} 0 62%,${q[1]} 62%)`
        : `linear-gradient(115deg,${q[0]} 0 50%,${q[1]} 50% 78%,${q[2]} 78%)`;
};
/* ---- the room ---- */
function hangRow(g, x0, y, z, n, seed) {
  const R = RNG(seed),
    C = [0xb8322a, 0x26406a, 0xe8e6df, 0xc08a1e, 0x2f5a44, 0x7fa6c8, 0x6a1f32, 0xefe6d0, 0x1f7a8a, 0x3a3d44, 0xd8822e];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 0.118 + (R() - 0.5) * 0.03,
      w = 0.19 + R() * 0.04,
      h = 0.62 + R() * 0.22,
      t = 0.03 + R() * 0.018,
      c = C[(i * 5 + seed) % C.length];
    g.mat(K.canvas, c, 0.9);
    const L = [];
    for (let k = 0; k <= 6; k++) {
      const v = k / 6;
      L.push([lerp(0.1, w, Math.min(1, v * 3)) * (1 + 0.04 * Math.sin(v * 9 + i)), y - 0.075 - h * v]);
    }
    for (let k = 0; k < 6; k++) {
      const [a, ya] = L[k],
        [b, yb] = L[k + 1],
        s = Math.sin(k * 1.4 + i) * 0.006,
        u = Math.sin((k + 1) * 1.4 + i) * 0.006,
        ta = t * (k ? 1 : 0.5),
        tb = t;
      g.quad([x - ta + s, ya, z - a], [x - ta + s, ya, z + a], [x - tb + u, yb, z + b], [x - tb + u, yb, z - b], true);
      g.quad([x + tb + u, yb, z - b], [x + tb + u, yb, z + b], [x + ta + s, ya, z + a], [x + ta + s, ya, z - a], true);
      g.quad([x - tb + u, yb, z + b], [x + tb + u, yb, z + b], [x + ta + s, ya, z + a], [x - ta + s, ya, z + a]);
      g.quad([x + tb + u, yb, z - b], [x - tb + u, yb, z - b], [x - ta + s, ya, z - a], [x + ta + s, ya, z - a]);
    }
    g.mat(K.metal, 0xb8bcc0, 0.35, 0.9);
    g.tube(
      [
        [x, y - 0.078, z - 0.1],
        [x, y - 0.045, z],
        [x, y - 0.078, z + 0.1],
      ],
      0.0035,
      5,
    );
    g.tube(
      [
        [x, y - 0.045, z],
        [x, y - 0.012, z],
        [x, y + 0.018, z + 0.01],
        [x, y + 0.012, z + 0.022],
      ],
      0.0025,
      5,
    );
  }
}
function mirRoom() {
  const g = new GB(60000),
    W = 3.3,
    H = 3.1,
    Z = -1.95,
    F = 2.9;
  /* cement tiles, the kind every old building has */ const T = [0xd8cdb4, 0x7a2f28, 0x2f4f5a];
  for (let i = 0; i < 27; i++)
    for (let k = 0; k < 20; k++) {
      const x = -W + i * 0.2445,
        z = Z + k * 0.2445;
      const b = i < 2 || i > 24 || k < 2;
      g.mat(K.tile, b ? T[(i + k) % 2 ? 2 : 0] : T[0], 0.35);
      g.quad([x, 0, z + 0.2425], [x + 0.2425, 0, z + 0.2425], [x + 0.2425, 0, z], [x, 0, z]);
      if (!b) {
        const c = [x + 0.122, z + 0.122],
          r = (i + k) % 2 ? 0.085 : 0.055;
        g.mat(K.tile, (i + k) % 2 ? T[1] : T[2], 0.35);
        g.quad([c[0] - r, 0.0006, c[1]], [c[0], 0.0006, c[1] + r], [c[0] + r, 0.0006, c[1]], [c[0], 0.0006, c[1] - r]);
      }
    }
  g.mat(K.concrete, 0x6a655c, 0.9);
  g.box(-W - 0.1, -0.05, Z - 0.1, W + 0.1, -0.002, F);
  /* walls: oil paint below, whitewash above, damp where the monsoon got in */ const wall = (a, b) => {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const p = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)],
        q = [lerp(a[0], b[0], (i + 1) / n), lerp(a[1], b[1], (i + 1) / n)];
      g.mat(K.plaster, 0x2f7f86, 0.45);
      g.quad([p[0], 0.1, p[1]], [q[0], 0.1, q[1]], [q[0], 1.18, q[1]], [p[0], 1.18, p[1]]);
      g.mat(K.plain, 0x7a2f28, 0.5);
      g.quad([p[0], 1.18, p[1]], [q[0], 1.18, q[1]], [q[0], 1.215, q[1]], [p[0], 1.215, p[1]]);
      g.mat(K.plaster, 0xe9dfc6, 0.9);
      g.quad([p[0], 1.215, p[1]], [q[0], 1.215, q[1]], [q[0], H, q[1]], [p[0], H, p[1]]);
      g.mat(K.wood, 0x5a3a24, 0.6);
      g.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], 0.1, q[1]], [p[0], 0.1, p[1]]);
    }
  };
  wall([-W, Z], [W, Z]);
  wall([-W, F], [-W, Z]);
  wall([W, Z], [W, F]);
  /* the stage */ g.mat(K.wood, 0xb07a48, 0.45);
  g.lathe(
    0,
    0,
    [
      [1.02, 0],
      [1.02, 0.125],
      [1.005, 0.14],
    ],
    48,
  );
  for (let i = 0; i < 13; i++) {
    const x0 = -1.0 + (i * 2) / 13,
      x1 = x0 + 2 / 13 - 0.006,
      z = v => Math.sqrt(Math.max(0, 1.0 - v * v)),
      m = 6;
    g.mat(K.wood, [0xb98650, 0xa8743f, 0xc4925c, 0xb07a48][i % 4], 0.42);
    for (let q = 0; q < m; q++) {
      const a = lerp(x0, x1, q / m),
        b = lerp(x0, x1, (q + 1) / m);
      g.quad([a, 0.1405, z(a)], [b, 0.1405, z(b)], [b, 0.1405, -z(b)], [a, 0.1405, -z(a)]);
    }
  }
  g.mat(K.metal, 0xc8a24a, 0.28, 0.95);
  g.lathe(
    0,
    0,
    [
      [1.022, 0.085],
      [1.036, 0.092],
      [1.036, 0.118],
      [1.022, 0.125],
    ],
    48,
  );
  /* window: shutters open, bars, a bit of bright sky behind */ g.push();
  g.sub(-1.95, 1.05, Z + 0.02, 0);
  g.mat(K.plain, 0xcfe6f2, 0.9, 0, 0.55);
  g.quad([-0.48, 0, 0.004], [0.48, 0, 0.004], [0.48, 1.25, 0.004], [-0.48, 1.25, 0.004]);
  g.mat(K.wood, 0x6a4a2c, 0.5);
  for (const [a, b, c, d] of [
    [-0.55, -0.07, -0.48, 1.32],
    [0.48, -0.07, 0.55, 1.32],
    [-0.55, 1.25, 0.55, 1.32],
    [-0.6, -0.1, 0.6, -0.02],
  ])
    g.box(a, b, 0, c, d, 0.07);
  g.mat(K.metal, 0x3a3d40, 0.5, 0.7);
  for (let i = 1; i < 8; i++)
    g.tube(
      [
        [-0.48 + i * 0.12, 0, 0.035],
        [-0.48 + i * 0.12, 1.25, 0.035],
      ],
      0.007,
      6,
    );
  for (const y of [0.4, 0.85])
    g.tube(
      [
        [-0.48, y, 0.035],
        [0.48, y, 0.035],
      ],
      0.006,
      5,
    );
  for (const s of [-1, 1]) {
    g.push();
    g.sub(s * 0.55, 0, 0.05, s * -0.62);
    g.mat(K.wood, 0x3f7a5a, 0.55);
    g.box(s > 0 ? 0 : -0.5, -0.02, 0, s > 0 ? 0.5 : 0, 1.27, 0.03);
    g.mat(K.wood, 0x2f5f46, 0.6);
    for (let y = 0.08; y < 1.18; y += 0.075) g.box(s > 0 ? 0.06 : -0.44, y, 0.028, s > 0 ? 0.44 : -0.06, y + 0.05, 0.04);
    g.pop();
  }
  g.pop();
  /* steel cupboard with a looking-glass in the door */ g.push();
  g.sub(2.35, 0, Z + 0.3, -0.12);
  g.mat(K.metal, 0x3f6a4a, 0.45, 0.35);
  g.box(-0.48, 0.06, -0.26, 0.48, 1.98, 0.24);
  g.mat(K.metal, 0x355a3f, 0.45, 0.35);
  g.box(-0.47, 0.08, 0.24, -0.005, 1.96, 0.258);
  g.box(0.005, 0.08, 0.24, 0.47, 1.96, 0.258);
  g.mat(K.plain, 0xdfe8ea, 0.03, 1);
  g.box(0.05, 0.42, 0.258, 0.43, 1.86, 0.263, 'blrtd');
  g.mat(K.metal, 0xc8ccd0, 0.25, 1);
  g.box(-0.05, 0.98, 0.258, -0.025, 1.14, 0.285);
  g.tube(
    [
      [-0.1, 1.02, 0.262],
      [-0.1, 1.02, 0.295],
      [-0.1, 1.11, 0.295],
      [-0.1, 1.11, 0.262],
    ],
    0.006,
    6,
  );
  for (const [x, z] of [
    [-0.44, -0.22],
    [0.44, -0.22],
    [-0.44, 0.2],
    [0.44, 0.2],
  ])
    g.box(x - 0.03, 0, z - 0.03, x + 0.03, 0.06, z + 0.03);
  g.mat(K.carton, 0xc9a06a, 0.9);
  g.box(-0.36, 1.98, -0.2, 0.1, 2.22, 0.14);
  g.mat(K.canvas, 0x7a2f28, 0.9);
  g.box(0.14, 1.98, -0.18, 0.42, 2.12, 0.12);
  g.pop();
  /* the rail, a shelf for shoes, hooks for caps */ g.mat(K.metal, 0xb8bcc0, 0.3, 0.95);
  for (const x of [-1.18, 1.3]) {
    g.tube(
      [
        [x, 0, Z + 0.42],
        [x, 1.78, Z + 0.42],
      ],
      0.016,
      8,
    );
    g.tube(
      [
        [x, 0.02, Z + 0.2],
        [x, 0.02, Z + 0.64],
      ],
      0.014,
      6,
    );
  }
  g.tube(
    [
      [-1.18, 1.78, Z + 0.42],
      [1.3, 1.78, Z + 0.42],
    ],
    0.016,
    8,
  );
  hangRow(g, -1.08, 1.78, Z + 0.42, 20, 3);
  g.mat(K.wood, 0x8a6240, 0.55);
  g.box(-1.1, 0.26, Z + 0.22, 1.22, 0.285, Z + 0.6);
  g.mat(K.wood, 0x6a4a2c, 0.5);
  g.box(-0.95, 2.12, Z, 1.05, 2.22, Z + 0.025);
  g.mat(K.metal, 0xc8a24a, 0.3, 0.9);
  for (let i = 0; i < 6; i++)
    g.tube(
      [
        [-0.8 + i * 0.34, 2.17, Z + 0.02],
        [-0.8 + i * 0.34, 2.16, Z + 0.08],
        [-0.8 + i * 0.34, 2.19, Z + 0.095],
      ],
      0.006,
      6,
    );
  /* a bulb on a wire, a calendar, a stool */ g.mat(K.plain, 0x1c1c1c, 0.6);
  g.tube(
    [
      [0.9, H, 0.3],
      [0.9, 2.62, 0.3],
    ],
    0.005,
    5,
  );
  g.mat(K.plastic, 0x2a2320, 0.4);
  g.lathe(
    0.9,
    0.3,
    [
      [0.012, 2.66],
      [0.022, 2.64],
      [0.022, 2.58],
      [0.016, 2.56],
    ],
    10,
  );
  g.mat(K.plain, 0xfff0c8, 0.2, 0, 1);
  g.lathe(
    0.9,
    0.3,
    [
      [0.014, 2.565],
      [0.03, 2.53],
      [0.034, 2.5],
      [0.024, 2.465],
      [0.0008, 2.455],
    ],
    12,
  );
  g.mat(K.plain, 0xf2ead6, 0.9);
  g.box(1.36, 1.45, Z + 0.002, 1.66, 1.92, Z + 0.012);
  g.mat(K.plain, 0xa5281c, 0.8);
  g.box(1.36, 1.8, Z + 0.012, 1.66, 1.92, Z + 0.014);
  g.mat(K.plain, 0x3a3a3a, 0.9);
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 7; c++) g.box(1.385 + c * 0.038, 1.48 + r * 0.058, Z + 0.0125, 1.405 + c * 0.038, 1.505 + r * 0.058, Z + 0.0135);
  g.push();
  g.sub(-2.45, 0, 0.55, 0.4);
  g.mat(K.plastic, 0xb83226, 0.5);
  g.lathe(
    0,
    0,
    [
      [0.001, 0.44],
      [0.155, 0.44],
      [0.17, 0.425],
      [0.165, 0.39],
    ],
    22,
  );
  for (let q = 0; q < 4; q++) {
    const a = (q * PI) / 2 + PI / 4;
    g.tube(
      [
        [Math.sin(a) * 0.13, 0.41, Math.cos(a) * 0.13],
        [Math.sin(a) * 0.19, 0, Math.cos(a) * 0.19],
      ],
      0.02,
      6,
      0.016,
    );
  }
  g.pop();
  /* towel on the stool */ g.mat(K.canvas, 0xe6d9b0, 0.95);
  g.box(-2.56, 0.44, 0.44, -2.34, 0.475, 0.66);
  const m = new THREE.Mesh(g.geo(), MAT.kit);
  m.castShadow = m.receiveShadow = true;
  m.layers.set(LAYER_DYN);
  m.frustumCulled = false;
  const G = new THREE.Group();
  G.add(m);
  /* real shoes on the shelf, real caps on the hooks */ const put = (k, x, y, z, ry, s = 1) => {
    if (!WARE[k]) return;
    const q = new THREE.Mesh(wareGeo(k), MAT.kit);
    q.position.set(x, y, z);
    q.rotation.y = ry;
    q.scale.setScalar(s);
    q.castShadow = q.receiveShadow = true;
    q.layers.set(LAYER_DYN);
    G.add(q);
  };
  ['canvas', 'leathers', 'kolhapuri', 'runner', 'hawai'].forEach((k, i) => put(k, -0.86 + i * 0.44, 0.287, Z + 0.41, 0.2 - i * 0.1));
  ['capb', 'topi', 'capb'].forEach((k, i) => put(k, -0.46 + i * 0.68, 2.1, Z + 0.13, 0.1));
  return G;
}
/* a photographer's afternoon, whatever the hour outside */
const MIRSUN = () =>
  Object.assign({}, dayLook0(12.6), {
    sunEl: 44,
    sunAz: 222,
    sun: lin(1.0, 0.93, 0.82),
    sunI: 3.6,
    fill: lin(0.16, 0.15, 0.14),
    fogD: 0,
    exp: 0.8,
    lampK: 0,
    glow: 0.3,
    env: 1.15,
    flare: 0,
    stars: 0,
  });
const dayLook0 = dayLook;
dayLook = h => (MIR.on ? MIRSUN() : dayLook0(h));
{
  const hs = highShadow;
  highShadow = function () {
    hs();
    if (!MIR.on) {
      if (MIR.zoom) {
        MIR.zoom = 0;
        const c = sunLight.shadow.camera;
        c.zoom = 1;
        c.updateProjectionMatrix();
      }
      return;
    }
    const c = sunLight.shadow.camera;
    MIR.zoom = 1;
    if (c.zoom !== 26) {
      c.zoom = 26;
      c.updateProjectionMatrix();
    }
    sunLight.target.position.set(PL.x, MIR.y + 1, PL.z);
    sunLight.position.copy(sunLight.target.position).addScaledVector(GU.uSun.value, 300);
    sunLight.updateMatrixWorld();
    sunLight.target.updateMatrixWorld();
  };
}
function openWardrobe(from, s, back, tab = 0) {
  if (MIR.on || GAME.lock > 0 || PL.dead) return;
  if (PL.on) {
    UI.toast('Get out first. There is no room for trousers behind the wheel');
    return;
  }
  if (WANTED.stars > 0) {
    UI.toast('Not while they are looking for you');
    return;
  }
  if (PANEL.on) closePanel();
  MIR.shop = from === 'shop' ? s || true : null;
  MIR.back = back || null;
  mirFade(() => {
    const M = MIR;
    M.on = true;
    M.p = [PL.x, PL.y, PL.z, PL.yaw];
    M.spin = 0;
    M.turn = 0;
    M.ta = 0;
    if (!M.m) {
      M.m = mirRoom();
      scene.add(M.m);
    }
    M.m.position.set(PL.x, M.y, PL.z);
    M.m.visible = true;
    M.m.updateMatrixWorld(true);
    LIFE.pose = { st: 'idle', p: [PL.x, M.y + 0.14, PL.z, 0] };
    PL.y = M.y + 0.14;
    skyEnv();
    mirPanel(tab);
    PANEL.p.set(PL.x + 0.5, M.y + 1.5, PL.z + 4.4);
    PANEL.l.set(PL.x, M.y + 1, PL.z);
  });
}
/* a quick dip to black: nobody should see him fly */
function mirFade(fn) {
  const F = document.createElement('div');
  F.style.cssText = 'position:fixed;inset:0;background:#0b0705;opacity:0;transition:opacity .16s;z-index:60;pointer-events:none';
  document.body.appendChild(F);
  MIR.busy = true;
  requestAnimationFrame(() => (F.style.opacity = 1));
  setTimeout(
    () => {
      fn();
      MIR.busy = false;
      setTimeout(() => {
        F.style.opacity = 0;
        setTimeout(() => F.remove(), 260);
      }, 120);
    },
    window.TESTING ? 0 : 190,
  );
}
function mirClose() {
  const M = MIR;
  if (!M.on) return;
  M.on = false;
  lookApply();
  LIFE.pose = null;
  [PL.x, PL.y, PL.z, PL.yaw] = M.p;
  PL.vx = PL.vz = PL.vy = 0;
  syncPerson();
  M.m.visible = false;
  skyEnv();
  CAM.snap = true;
  saveSoon();
  /* back inside a shop he may walk about in: it has to know that he is there before its panel opens again */ if (
    typeof roomWhere === 'function'
  )
    roomWhere();
  const b = M.back;
  if (b) b();
}
const MTAB = [
  ['top', 'Shirts'],
  ['low', 'Trousers'],
  ['shoes', 'Shoes'],
  ['head', 'Caps'],
  ['face', 'Face'],
  ['extra', 'Extras'],
  ['body', 'Body'],
];
const mirCam = () => {
  const M = MIR,
    r = PANEL.L && PANEL.L[PANEL.i],
    t = (r && r.zone) || 'top',
    q = {
      top: [1.12, 2.5, 36],
      low: [0.8, 2.9, 36],
      shoes: [0.3, 1.7, 34],
      head: [1.62, 1.25, 30],
      face: [1.6, 0.98, 28],
      extra: [1.42, 1.5, 30],
      wrist: [0.98, 1.25, 30],
      body: [0.98, 3.2, 36],
      all: [0.98, 3.3, 36],
    }[t] || [1.0, 3, 36];
  return camAt(PL.x, MIR.y + 0.14 + q[0], PL.z, -PANEL.ang, q[1], t === 'shoes' ? 0.3 : 0.05, 0.36, q[2]);
};
/* one garment: straight on if there is only one colour, otherwise the colours next */
function railRow(g) {
  const n = g.cw.length,
    on = g.cw.findIndex((c, i) => railOn(g, i)),
    mine = g.cw.map((c, i) => i).filter(i => railOwn(g, i)),
    sale = !!MIR.shop,
    i0 = on >= 0 ? on : (mine[0] ?? 0),
    zone = g.t === 'low' ? 'low' : g.t;
  if (g.rank && rankI() < g.rank && !mine.length)
    return sale
      ? {
          n: g.n,
          zone,
          sw: swatch(g.cw[0]),
          p: g.p,
          off: () => 'For known faces only. Work a little more',
          no: 'This one I keep for ' + RANKS[g.rank].n + '. Come back.',
        }
      : null;
  if (!sale && !mine.length) return null;
  const look = () => {
    MIR.try = railLook(g, i0);
    lookApply(MIR.try);
  };
  if (n === 1)
    return {
      n: g.n,
      d: g.d,
      zone,
      sw: swatch(g.cw[0]),
      s: '',
      p: null,
      look,
      has: () => (railOn(g, 0) ? 'WEARING' : false),
      buy: () => {
        lookSet(railLook(g, 0));
        MIR.spin = 1;
      },
    };
  return {
    n: g.n,
    d: g.d,
    zone,
    sw: swatch(g.cw[i0]),
    s: sale ? n + ' colours' : mine.length + (mine.length > 1 ? ' colours' : ' colour'),
    p: sale && !mine.length ? g.p : null,
    look,
    has: () => (on >= 0 ? 'WEARING' : false),
    again: 1,
    buy: () => {
      setTimeout(() => railOpen(g), 0);
    },
    on: () => setTimeout(() => railOpen(g), 0),
  };
}
function railOpen(g) {
  const at = PANEL.tab,
    back = () => mirPanel(at),
    rows = () =>
      g.cw.map((c, i) => {
        const mine = railOwn(g, i);
        if (!mine && !MIR.shop) return null;
        return {
          n: c[0] || g.n,
          zone: g.t,
          sw: swatch(c),
          d: g.d,
          p: mine ? null : g.p,
          s: '',
          look: () => lookApply(railLook(g, i)),
          has: () => (railOn(g, i) ? 'WEARING' : false),
          book: g.n,
          buy: () => {
            const was = LIFE.own['r_' + g.k + i];
            if (!mine) LIFE.own['r_' + g.k + i] = 1;
            lookSet(railLook(g, i));
            MIR.spin = 1;
            SND.step(0.6);
            return was || mine ? undefined : PRAISE[Math.floor(rng() * PRAISE.length)];
          },
        };
      });
  openPanel({
    title: g.n,
    dev: MIR.shop ? 'रंग निवडा' : 'माझे कपडे',
    tab: 0,
    rows,
    verb: MIR.shop ? 'Take it' : 'Wear',
    back: 'Back',
    up: back,
    cam: mirCam,
    turn: 1,
    light: 1,
    noItem: 1,
    look: r => {
      if (!r.look) lookApply();
    },
    close: mirClose,
  });
  const i = g.cw.findIndex((c, k) => railOn(g, k));
  if (i > 0) panelPick(Math.min(i, PANEL.L.length - 1), true);
}
/* things from the old counters: glasses, watches, shoes and whatever he bought there before */
const lookRow = (id, zone) => {
  const G = GOODX[id];
  if (!G) return null;
  const f = G[3],
    own = LIFE.own['w_' + id] || G[1] === 0;
  if (!own && !MIR.shop) return null;
  const r = goodRow(id, own ? 0 : G[1]);
  r.zone = zone;
  r.has = () => (hasLook(f.o) ? 'WEARING' : false);
  r.s = f.o.shoes ? r.s : '';
  r.d = G[4];
  const b = r.buy;
  r.p = own ? null : G[1];
  r.buy = () => {
    LIFE.own['w_' + id] = 1;
    lookSet(f.o);
    MIR.spin = zone === 'shoes' ? 0.5 : 0;
    SND.step(0.6);
    return own ? undefined : PRAISE[Math.floor(rng() * PRAISE.length)];
  };
  r.show = false;
  return r;
};
function mirRows(t) {
  const R = MRAIL.filter(g => g.t === t).map(railRow);
  if (t === 'shoes') {
    R.push({
      n: 'Old black shoes',
      zone: 'shoes',
      pic: 'leathers',
      s: 'What you came in',
      p: null,
      show: false,
      look: () => lookApply({ shoes: null }),
      has: () => (!LIFE.look.shoes ? 'WEARING' : false),
      buy: () => {
        lookSet({ shoes: null });
      },
    });
    for (const id of ['canvas', 'runner', 'leathers', 'kolhapuri', 'hawai']) R.push(lookRow(id, 'shoes'));
  }
  if (t === 'extra') {
    R.push(lookRow('noglass', 'face'));
    for (const id of ['aviator', 'wayfarer', 'roundg', 'reading', 'sporty']) R.push(lookRow(id, 'face'));
    R.push(lookRow('strap', 'wrist'));
    for (const id of ['watchs', 'watchl', 'watchd', 'kada']) R.push(lookRow(id, 'wrist'));
    const G = (k, n, d, o, zone, p, sw) => {
      const own = LIFE.own['r_' + k];
      if (!own && !MIR.shop) return;
      const on = () => LIFE.look.over === o.over && (!o.oc || same3(LIFE.look.oc, o.oc));
      R.push({
        n,
        d,
        zone,
        sw,
        s: '',
        p: own ? null : p,
        look: () => lookApply(o),
        has: () => (on() ? 'WEARING' : false),
        on: () => {
          lookSet({ over: null, oc: null });
        },
        book: n,
        buy: () => {
          LIFE.own['r_' + k] = 1;
          lookSet(o);
          MIR.spin = 1;
          return own ? undefined : PRAISE[Math.floor(rng() * PRAISE.length)];
        },
      });
    };
    for (const [k, n, c] of [
      ['bandi0', 'Waistcoat, brown', '#4a3020'],
      ['bandi1', 'Waistcoat, black', '#1f1f24'],
      ['bandi2', 'Waistcoat, cream', '#d8c9a4'],
      ['bandi3', 'Waistcoat, green', '#26523c'],
    ])
      G(k, n, 'Over a kurta it wins elections.', { over: 'bandi', oc: srgb(c) }, 'top', 520, c);
    for (const [k, n, c] of [
      ['gamcha0', 'Red gamcha', '#b02a20'],
      ['gamcha1', 'Blue gamcha', '#1f5a8a'],
      ['gamcha2', 'Green gamcha', '#2a6a3c'],
    ])
      G(k, n, 'Towel, scarf, dust mask, flag.', { over: 'gamcha', oc: srgb(c) }, 'top', 90, c);
  }
  return R.filter(Boolean);
}
function mirPanel(tab = 0) {
  const s = MIR.shop;
  lookApply();
  openPanel({
    title: s ? 'Fitting room' : 'Arjun’s own clothes',
    dev: s ? 'ट्रायल रूम' : 'माझा अवतार',
    tab,
    tabs: MTAB.map(([t, n]) => ({ n, rows: () => mirRows(t) })),
    verb: s ? 'Choose' : 'Wear',
    back: 'Done',
    turn: 1,
    light: 1,
    noItem: 1,
    foot: s ? 'Tap a thing to see its colours.' : 'More of everything in the clothes, shoe and cap shops.',
    cam: mirCam,
    look: r => {
      if (!r.look) lookApply();
    },
    close: mirClose,
  });
}
/* he turns with the stick or the mouse, slowly by himself when nobody does, once round when something fits */
HOOK.sim.push(dt => {
  const M = MIR;
  if (!M.on || !LIFE.pose || !LIFE.pose.p) return;
  if (Math.abs(PANEL.ang - M.la) > 0.002) M.idle = 0;
  else M.idle = (M.idle || 0) + dt;
  M.la = PANEL.ang;
  if (M.spin > 0) {
    M.spin = Math.max(0, M.spin - dt / 1.5);
    M.turn = TAU * smooth(0, 1, 1 - M.spin);
    if (M.spin === 0) M.turn = 0;
  }
  M.ta += dt;
  const sway = Math.sin(M.ta * 0.45) * 0.42;
  LIFE.pose.p[3] = 0.28 + sway + PANEL.ang * 1.6 + M.turn;
});
HOOK.draw.push(() => {
  if (MIR.on && headSpot) headSpot.intensity = 0;
});
/* the room stands above all roofs: whatever the weather does outside, in here it is dry, also on the lens and on the floor boards */
{
  const rf = renderFrame;
  renderFrame = function (...a) {
    if (!MIR.on) return rf(...a);
    const g = GU,
      W = typeof WATER !== 'undefined' ? WATER : {},
      V = [FX.rain, W.splash, W.drip].filter(m => m && m.visible),
      q = [g.uWet.value, g.uRain.value, g.uFlash.value.w],
      u = finalPass && finalPass.uniforms;
    g.uWet.value = g.uRain.value = g.uFlash.value.w = 0;
    if (u) u.uRainL.value = 0;
    for (const m of V) m.visible = false;
    try {
      return rf(...a);
    } finally {
      [g.uWet.value, g.uRain.value, g.uFlash.value.w] = q;
      for (const m of V) m.visible = true;
    }
  };
}
/* the mirrors that hang in the real shops (10i) are a way in as well: he steps up to one, sees himself, and wants a new shirt */
if (typeof Fit === 'function') {
  const mi = Fit.prototype.mirror;
  Fit.prototype.mirror = function (s, x, y, w, h) {
    mi.call(this, s, x, y, w, h);
    const r = this.r;
    if (!r || r.k === 'home') return;
    this.wall(s);
    const a = this.at(x - w / 2, 0, 0.5),
      b = this.at(x + w / 2, 0, 0.5),
      c = this.at(x, 0, 0),
      d = this.at(x, 0, 0.5);
    (r.mirs = r.mirs || []).push([a[0], a[2], b[0] - a[0], b[2] - a[2], (c[0] - d[0]) * 2, (c[2] - d[2]) * 2]);
  };
  const fa = findAction;
  findAction = function () {
    fa();
    const r = WALK.now;
    if (
      !r ||
      !r.mirs ||
      PL.on ||
      PL.dead ||
      PL.item ||
      PANEL.on ||
      LIFE.pose ||
      MIR.on ||
      GAME.lock > 0 ||
      HANDS.L.length ||
      HANDS.due ||
      !(LOOKNEW() && CUT.C) ||
      (GAME.act && (!GAME.act.shop || BZ.alt))
    )
      return;
    const [u, v] = worldToRoom(r, PL.x, PL.z),
      sx = Math.sin(PL.yaw),
      cx = Math.cos(PL.yaw),
      fu = sx * r.c - cx * r.s,
      fv = sx * r.s + cx * r.c;
    for (const m of r.mirs) {
      const l = m[2] * m[2] + m[3] * m[3] || 1,
        t = clamp(((u - m[0]) * m[2] + (v - m[1]) * m[3]) / l, 0, 1);
      if (hyp(u - m[0] - m[2] * t, v - m[1] - m[3] * t) > 0.75 || fu * m[4] + fv * m[5] < 0.4) continue;
      const q = roomShop(r),
        k = q && roomKeeper(r) && !BZ.owe[q.id] && stockOf(q).some(([id]) => GOODX[id][3].t === 'look') ? fitRow(q) : null,
        act = {
          txt: k ? (k.n === 'Fitting room' ? 'Try things on' : k.n) : 'Look in the mirror',
          fn: () => (k ? k.buy() : openWardrobe('own')),
          shop: q,
        };
      if (GAME.act) BZ.alt = act;
      else GAME.act = act;
      return;
    }
  };
}
