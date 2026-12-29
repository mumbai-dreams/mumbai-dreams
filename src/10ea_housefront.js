/* ============================================================
   10ea  GROUND FLOORS WITHOUT A SHOP, built: doors with steps and name boards, letter boxes, brass plates, shutters, office panes, godowns, scooters under the house,
         gates with a watchman's chair, pipes and meters. The painted half is in 02b (same measures), which kind stands where is decided in 07ea.
         And the houses one remembers a street by: post office, school, library, talkies ...
   ============================================================ */
const HOUSEN = [
  ['SHANTI NIWAS', 'शांती निवास'],
  ['ANAND BHUVAN', 'आनंद भुवन'],
  ['SAGAR DARSHAN', 'सागर दर्शन'],
  ['NOOR MANZIL', 'नूर मंझिल'],
  ['ROSE VILLA', 'रोझ व्हिला'],
  ['LAXMI SADAN', 'लक्ष्मी सदन'],
  ['SOHRAB HOUSE', 'सोहराब हाऊस'],
  ['MARIA COTTAGE', 'मारिया कॉटेज'],
  ['PRAKASH KUNJ', 'प्रकाश कुंज'],
  ['HIRA MAHAL', 'हिरा महाल'],
  ['SURYODAY', 'सूर्योदय'],
  ['MADHUBAN', 'मधुबन'],
  ['PEARL COURT', 'पर्ल कोर्ट'],
  ['SAGAR KINARA', 'सागर किनारा'],
  ['KASTURI', 'कस्तुरी'],
  ['VASANT VIHAR', 'वसंत विहार'],
  ['GULISTAN', 'गुलिस्तान'],
  ['NEW ERA HOUSE', 'न्यू एरा हाऊस'],
  ['MANGAL DEEP', 'मंगल दीप'],
  ['PALM VIEW', 'पाम व्ह्यू'],
  ['SATYAM', 'सत्यम'],
  ['EVERGREEN', 'एव्हरग्रीन'],
  ['CHANDRA LOK', 'चंद्र लोक'],
  ['BAHAR', 'बहार'],
  ['RUBY MANSION', 'रुबी मॅन्शन'],
  ['GOKUL', 'गोकुळ'],
  ['ASHA KIRAN', 'आशा किरण'],
  ['FIRDAUS', 'फिरदौस'],
  ['LILY COURT', 'लिली कोर्ट'],
  ['JEEVAN JYOT', 'जीवन ज्योत'],
  ['SEA BREEZE', 'सी ब्रीझ'],
  ['NAVJIVAN', 'नवजीवन'],
  ['MOTI BUILDING', 'मोती बिल्डिंग'],
  ['SHREE KRUPA', 'श्री कृपा'],
  ['AMAN HOUSE', 'अमन हाऊस'],
  ['TULSI BUILDING', 'तुळशी बिल्डिंग'],
];
const FIRMS = [
  ['SHAH & MEHTA', 'Chartered Accountants'],
  ['DESAI & KHAN', 'Advocates'],
  ['D’SOUZA & IYER', 'Architects'],
  ['NEW HARBOUR SHIPPING', 'Clearing & Forwarding'],
  ['MARATHE & CO.', 'Cotton Brokers'],
  ['KULKARNI ASSOCIATES', 'Income Tax'],
  ['IRANI BROTHERS', 'Share Brokers'],
  ['GOMES & NAIR', 'Solicitors'],
  ['ORIENTAL TEA TRADERS', '2nd Floor'],
  ['COASTAL SURVEYORS', 'Est. 1948'],
  ['DR. PATIL', 'Consulting Rooms'],
  ['MONSOON FILMS', 'Knock Twice'],
  ['PINTO & SONS', 'Typists · Notary'],
  ['EASTERN DYES', 'Godown at rear'],
  ['AGARWAL & RAO', 'Marine Insurance'],
  ['SILVER THREAD', 'Exports'],
];
let HFP = null;
/* models of their own, laid down again and again: near, and a far one of a few faces */
function houseThings() {
  if (HFP) return HFP;
  const S = {},
    mk = (k, n, fn) => {
      S[k] = [];
      for (let i = 0; i < n; i++) {
        const g = new GB(1600),
          sd = k.length * 977 + k.charCodeAt(0) * 31 + i * 6007;
        fn(g, RNG(sd), i, 0);
        const h = g.ix.n;
        fn(g, RNG(sd), i, 1);
        S[k].push(g.proto(h));
      }
    },
    ring = (x, y, r, n) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);
  /* a scooter on its stand, nose to +x. Tint 0: the paint */
  mk('scoot', 2, (g, R, i, q) => {
    const paint = () => g.slot(K.paint, 1, 0.32, 0.1);
    if (q) {
      paint();
      g.box(-0.62, 0.3, -0.19, 0.05, 0.74, 0.19, 'd');
      g.box(0.42, 0.3, -0.19, 0.62, 0.98, 0.19, 'd');
      g.mat(K.rubber, 0x161616, 0.8);
      g.box(-0.55, 0, -0.05, -0.17, 0.36, 0.05, 'd');
      g.box(0.42, 0, -0.05, 0.8, 0.36, 0.05, 'd');
      return;
    }
    for (const x of [-0.36, 0.6]) {
      g.mat(K.rubber, 0x141414, 0.85);
      g.extrude(ring(x, 0.205, 0.205, 14), [], -0.045, 0.045, true);
      g.mat(K.metal, 0xa9adb0, 0.4, 0.6);
      g.extrude(ring(x, 0.205, 0.1, 8), [], -0.052, 0.052, true);
    }
    paint();
    const cowl = [
      [-0.66, 0.34],
      [-0.67, 0.52],
      [-0.6, 0.68],
      [-0.44, 0.75],
      [-0.06, 0.73],
      [0.05, 0.6],
      [0.07, 0.34],
      [-0.1, 0.27],
      [-0.56, 0.29],
    ];
    g.extrude(cowl, [], -0.2, 0.2, true);
    g.box(0.02, 0.265, -0.17, 0.46, 0.315, 0.17);
    g.extrude(
      [
        [0.4, 0.3],
        [0.47, 0.28],
        [0.66, 0.97],
        [0.59, 1.0],
      ],
      [],
      -0.21,
      0.21,
      true,
    );
    g.extrude(
      [
        [0.42, 0.36],
        [0.5, 0.44],
        [0.66, 0.46],
        [0.8, 0.38],
        [0.83, 0.29],
        [0.44, 0.29],
      ],
      [],
      -0.075,
      0.075,
      true,
    );
    g.box(0.555, 0.96, -0.13, 0.7, 1.09, 0.13);
    g.mat(K.rubber, 0x1c1a18, 0.6);
    g.extrude(
      [
        [-0.56, 0.745],
        [-0.54, 0.81],
        [-0.3, 0.845],
        [-0.02, 0.83],
        [0.03, 0.75],
      ],
      [],
      -0.135,
      0.135,
      true,
    );
    g.mat(K.metal, 0xb8bcbe, 0.35, 0.7);
    g.tube(
      [
        [0.6, 1.03, -0.34],
        [0.62, 1.05, 0],
        [0.6, 1.03, 0.34],
      ],
      0.013,
      5,
    );
    for (const s of [-1, 1]) {
      g.mat(K.rubber, 0x141414, 0.8);
      g.tube(
        [
          [0.6, 1.03, s * 0.24],
          [0.6, 1.03, s * 0.36],
        ],
        0.019,
        5,
      );
      g.mat(K.metal, 0x222426, 0.3, 0.5);
      g.tube(
        [
          [0.6, 1.04, s * 0.2],
          [0.57, 1.22, s * 0.27],
        ],
        0.006,
        3,
      );
      g.box(0.555, 1.2, s * 0.27 - 0.05, 0.575, 1.28, s * 0.27 + 0.05);
    }
    g.mat(K.ceramic, 0xf3efdc, 0.2);
    g.extrude(ring(0, 0, 0.001, 3), [], 0, 0);
    g.ball(0.7, 1.02, 0, 0.062, 0.062, 8, 4);
    g.mat(K.plastic, 0xb3201a, 0.3);
    g.box(-0.69, 0.55, -0.05, -0.655, 0.61, 0.05);
    g.mat(K.paint, 0xeae6da, 0.5);
    g.box(-0.7, 0.38, -0.1, -0.675, 0.47, 0.1);
    g.mat(K.metal, 0x3a3c3e, 0.5, 0.5);
    g.tube(
      [
        [-0.1, 0.28, 0.16],
        [-0.05, 0.02, 0.24],
      ],
      0.012,
      4,
    );
    if (i) {
      /* a box behind the seat */ g.mat(K.plastic, 0x2a2b2d, 0.6);
      g.box(-0.86, 0.76, -0.17, -0.56, 1.02, 0.17);
    }
  });
  /* the watchman's chair. Tint 0: plastic, or steel with a wooden seat */
  mk('chair', 2, (g, R, i, q) => {
    g.slot(i ? K.wood : K.plastic, 1, 0.5);
    g.box(-0.21, 0.41, -0.2, 0.21, 0.445, 0.21);
    if (q) {
      g.box(-0.21, 0.445, -0.21, 0.21, 0.84, -0.18);
      g.box(-0.2, 0, -0.19, 0.2, 0.41, -0.17, 'td');
      return;
    }
    for (const x of [-0.18, 0.18]) {
      g.slot(i ? K.metal : K.plastic, 1, 0.5, i ? 0.5 : 0, i ? 0.5 : 1);
      g.tube(
        [
          [x * 1.12, 0, 0.2],
          [x, 0.42, 0.17],
        ],
        0.017,
        5,
      );
      g.tube(
        [
          [x * 1.12, 0, -0.24],
          [x, 0.42, -0.18],
          [x * 0.98, 0.86, -0.27],
        ],
        0.017,
        5,
      );
      if (!i) {
        g.tube(
          [
            [x * 1.12, 0.42, 0.17],
            [x * 1.2, 0.64, 0.15],
            [x * 1.15, 0.65, -0.2],
          ],
          0.015,
          5,
        );
      }
    }
    g.slot(i ? K.wood : K.plastic, 1, 0.5);
    for (let y = 0; y < 3; y++) g.box(-0.18, 0.55 + y * 0.11, -0.245 - y * 0.012, 0.18, 0.62 + y * 0.11, -0.225 - y * 0.012);
  });
  return (HFP = S);
}
const HF_PAINT = ['#8a2c26', '#2f4f6e', '#b9bcbe', '#2a2c30', '#3f6a55', '#b08a34', '#d8d4c8', '#6a2f4a'].map(srgb),
  HF_CHAIR = ['#c9c5ba', '#7a2a24', '#2f5a86', '#3a6a4a'].map(srgb),
  HF_WOOD = ['#7a5a3c', '#4f6f62', '#5a7488', '#6a4a34'].map(srgb);
/* a board in the frame a builder stands in. It belongs to the street cell and leaves with it (10e) */
function houseBoard(g, x, y, z, w, h, q, o = {}) {
  if (typeof addBoard !== 'function' || !BD.cur) return null;
  const r = addBoard(
    Object.assign(
      {
        x: g.ox + x * g.cs + z * g.sn,
        y: g.oy + y,
        z: g.oz - x * g.sn + z * g.cs,
        yaw: Math.atan2(g.sn, g.cs) + (o.dy || 0),
        w,
        h,
        st: 'hous',
        q: Object.assign({ t: 0, k: 'hous', a: [q.en, q.dv], b: ['', ''], s: '', d: '', x: '', xd: '', tel: '' }, q),
        sd: ((Math.abs(g.ox * 13 + g.oz * 7 + x * 31) | 0) % 900000) + 11,
        light: 0,
        mode: 0,
        n: 0,
        tilt: 0,
        rot: 0,
        as: w / h,
        range: 90,
      },
      o,
      { dy: undefined },
    ),
  );
  if (r) BD.cur.push(r);
  return r;
}
/* one does not walk through a scooter. The street cells come and go, the places stay the same, so each gets its box once */
/* has the plan of the street (11d) put a stall, a mat or a tap there? */
function stallClose(x, z, r) {
  if (typeof RASTA === 'undefined' || !RASTA.list.length) return false;
  let g = PLAN.stalls;
  if (!g || PLAN.stallsN !== RASTA.list.length) {
    g = PLAN.stalls = new Grid(8);
    PLAN.stallsN = RASTA.list.length;
    RASTA.list.forEach((o, i) => {
      const q = hyp(o.hw || 0.3, o.hd || 0.3) + 1.2;
      g.addBox(o.x - q, o.z - q, o.x + q, o.z + q, i);
    });
  }
  for (const i of g.at(x, z) || []) {
    const o = RASTA.list[i],
      dx = x - o.x,
      dz = z - o.z,
      c = Math.cos(o.yaw || 0),
      s = Math.sin(o.yaw || 0);
    if (Math.max(Math.abs(dx * c - dz * s) - (o.hw || 0.3), Math.abs(dx * s + dz * c) - (o.hd || 0.3)) < r) return true;
  }
  return false;
}
const houseFree = (g, x, z, r = 3.1) => {
    const X = g.ox + x * g.cs + z * g.sn,
      Z = g.oz - x * g.sn + z * g.cs;
    return !shopClose(X, Z, r) && !stallClose(X, Z, 0.95);
  },
  HF_SOLID = new Set();
function houseSolid(g, x, z, yaw, hw, hd, h) {
  if (typeof addSolid !== 'function') return;
  const X = g.ox + x * g.cs + z * g.sn,
    Z = g.oz - x * g.sn + z * g.cs,
    k = Math.round(X * 5) + ',' + Math.round(Z * 5);
  if (HF_SOLID.has(k)) return;
  HF_SOLID.add(k);
  addSolid(X, Z, hw, hd, Math.atan2(g.sn, g.cs) + yaw, h);
}
/* one bay. x: its middle, c: door window gate wall, r: make-up. T wall colour, tr trim, ir ironwork */
function houseBay(g, f, b, x, bw, c, r, R, T, tr, ir, o = {}) {
  const S = houseThings(),
    gh = b.gh,
    X = s => x + (s - 0.5) * bw,
    Y = t => gh * (1 - t),
    posh = POSHZ.includes(b.zn) || BIZZ.includes(b.zn),
    stone = [0.62, 0.59, 0.55],
    base = (x0, x1) => {
      if (x1 - x0 > 0.03) {
        g.mat(K.concrete, pale(T, 0.62), 0.7);
        g.box(x0, 0, 0, x1, 0.42, 0.07, 'bd');
      }
    };
  const steps = (x0, x1, n = 2, m = K.concrete) => {
      g.mat(m, stone, 0.6);
      for (let q = 0; q < n; q++)
        g.box(x0 - 0.14 + q * 0.06, q * 0.13, 0, x1 + 0.14 - q * 0.06, (q + 1) * 0.13, 0.3 + (n - q) * 0.24, 'bd');
    },
    frame = (x0, x1, y1, w, d, y0 = 0.05) => {
      g.box(x0 - w, y0, 0, x0, y1 + w, d, 'bd');
      g.box(x1, y0, 0, x1 + w, y1 + w, d, 'bd');
      g.box(x0, y1, 0, x1, y1 + w, d, 'b');
    },
    lamp = (lx, ly, lz = 0.16) => {
      g.mat(K.metal, 0x33312e, 0.5, 0.4);
      g.box(lx - 0.02, ly + 0.1, 0, lx + 0.02, ly + 0.14, lz, 'b');
      g.mat(K.ceramic, 0xffcf8a, 0.4, 0, 0.8);
      g.dome(lx, ly, lz, 0.075, 0.12, 8, 3);
    },
    chair = (cx, cz, p) => {
      if (R.b(p)) f.stamp(S.chair[R.b(0.35) ? 1 : 0], cx, 0.05, cz, R.r(-0.5, 0.5), 1, [R.p(HF_CHAIR)]);
    },
    pots = (px, pz, n) => {
      for (let q = 0; q < n; q++) f.stamp(R.p(STOCK.pot), px + q * 0.27, 0.05, pz, R() * TAU, R.r(1.2, 1.7), [R.p(LEAFY)]);
    };
  if (c === 0) {
    const q = r === 1 ? HCELL.flat : r === 2 ? HCELL.office : r === 3 ? HCELL.stair : { x0: 0.28, x1: 0.72, y0: 0.16 },
      x0 = X(q.x0),
      x1 = X(q.x1),
      y1 = Y(q.y0),
      nm = HOUSEN[Math.floor(hash(b.sd * 3 + b.i) * HOUSEN.length)];
    base(X(0), x0 - 0.12);
    base(x1 + 0.12, X(1));
    if (r === 0) {
      steps(x0 - 0.1, x1 + 0.1);
      g.mat(K.concrete, tr, 0.6);
      const y = gh * 0.86;
      if (!o.board) {
        g.box(x - bw * 0.4, y, 0, x + bw * 0.4, y + 0.12, 1.0, 'b');
        for (const s of [-1, 1]) {
          g.push();
          g.sub(x + s * bw * 0.33, 0, 0);
          g.prism(
            [
              [-0.05, 0],
              [0.05, 0],
              [0.05, 0.5],
              [-0.05, 0.5],
            ],
            y - 0.1,
            y,
            false,
            true,
          );
          g.box(-0.05, y - 0.42, 0, 0.05, y - 0.1, 0.12, 'bt');
          g.pop();
        }
      }
      lamp(x + bw * 0.35, y - 0.55);
      if (R.b(0.6)) houseBoard(g, x1 + 0.24, 1.72, 0.012, 0.34, 0.2, { en: nm[0], dv: nm[1], look: 'plate' }, { range: 45 });
    } else if (r === 1) {
      steps(x0, x1, 1, K.stone);
      g.mat(K.plaster, tr, 0.5);
      frame(x0, x1, y1, bw * 0.05, 0.08);
      const y = y1 + bw * 0.05 + 0.06;
      if (!o.board) {
        g.mat(K.concrete, tr, 0.55);
        g.box(x0 - 0.38, y, 0, x1 + 0.38, y + 0.24, 1.05, 'b');
        g.mat(K.ceramic, 0xfff0cc, 0.4, 0, 0.6);
        g.box(x - 0.14, y - 0.02, 0.42, x + 0.14, y - 0.002, 0.7, 't');
        houseBoard(g, x, y + 0.12, 1.056, Math.min(x1 - x0 + 0.5, 1.9), 0.2, { en: nm[0], dv: nm[1], look: 'name' }, { range: 80 });
      }
      /* the leaf that is shut, and the letter boxes */ f.mat(K.metal, [0.1, 0.17, 0.14], 0.5, 0.4);
      for (let s = 0; s < 7; s++) f.bx(x0 + 0.05 + s * bw * 0.034, 0.06, 0.035, 0.022, y1 - 0.42, 0.022, 'td');
      const lx = X(0.77),
        lw = (bw * 0.17) / 2,
        ly = Y(0.61),
        lh = (gh * 0.19) / 4;
      if (lx + lw * 2 < X(1)) {
        f.mat(K.wood, [0.3, 0.22, 0.15], 0.6);
        f.box(lx - 0.02, ly - 0.02, 0, lx + lw * 2 + 0.02, ly + lh * 4 + 0.02, 0.02, 'b');
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 2; i++) {
            const t = R.r(0.34, 0.5);
            f.mat(K.paint, [t * 0.85, t, t * 0.92], 0.5, 0.2);
            f.box(lx + i * lw + 0.008, ly + j * lh + 0.008, 0.02, lx + (i + 1) * lw - 0.008, ly + (j + 1) * lh - 0.008, 0.1, 'b');
            f.mat(K.rubber, 0x0e0e0e, 0.8);
            f.box(lx + i * lw + 0.03, ly + (j + 0.72) * lh, 0.1, lx + (i + 1) * lw - 0.03, ly + (j + 0.78) * lh, 0.102, 'blrtd');
            if (R.b(0.7)) {
              f.mat(K.plaster, 0xe9e4d4, 0.7);
              f.box(lx + i * lw + 0.04, ly + (j + 0.3) * lh, 0.1, lx + (i + 1) * lw - 0.05, ly + (j + 0.52) * lh, 0.1015, 'blrtd');
            }
          }
      }
      chair(X(0.1), 0.5, posh ? 0.55 : 0.14);
      if (posh && R.b(0.6)) pots(X(0.12), 0.24, 1);
    } else if (r === 2) {
      steps(x0, x1, 2, K.stone);
      g.mat(K.stone, [0.56, 0.53, 0.5], 0.45);
      frame(x0, x1, y1, bw * 0.06, 0.11);
      const y = y1 + bw * 0.06;
      if (!o.board) g.box(x0 - 0.3, y, 0, x1 + 0.3, y + 0.14, 0.42, 'b');
      /* teak and frosted glass keep their colours, whatever the house is painted */ {
        const w = (x1 - x0) / 2,
          ty = Y(q.y0 + 0.165);
        g.mat(K.wood, [0.25, 0.14, 0.075], 0.45);
        g.box(x0, 0.26, 0, x1, ty, 0.022, 'btd');
        g.box(x0, ty, 0, x1, ty + 0.07, 0.05, 'b');
        g.mat(K.ceramic, [0.56, 0.62, 0.6], 0.25);
        for (const s of [0, 1]) {
          const a = x0 + s * w;
          g.box(a + w * 0.16, lerp(0.26, ty, 0.46), 0.022, a + w * 0.84, lerp(0.26, ty, 0.92), 0.027, 'btdlr');
          g.box(a + 0.05, ty + 0.1, 0, a + w - 0.05, y1 - 0.04, 0.02, 'btdlr');
        }
        g.mat(K.wood, [0.33, 0.2, 0.11], 0.4);
        for (const s of [0, 1]) g.box(x0 + s * w + w * 0.16, 0.42, 0.022, x0 + s * w + w * 0.84, lerp(0.26, ty, 0.36), 0.038, 'b');
        g.mat(K.brass, 0xb08a3a, 0.35, 0.8);
        for (const s of [-1, 1])
          g.box(x + s * 0.07 - 0.012, lerp(0.26, ty, 0.4), 0.022, x + s * 0.07 + 0.012, lerp(0.26, ty, 0.56), 0.07, 'b');
        g.box(x0 + 0.02, 0.27, 0.022, x1 - 0.02, 0.42, 0.028, 'btdlr');
      }
      lamp(x0 - 0.24, y1 - 0.55);
      const n = 2 + R.i(0, 2),
        F = [],
        o0 = R.i(0, FIRMS.length - 1);
      for (let i = 0; i < n; i++) F.push(FIRMS[(o0 + i * 5) % FIRMS.length]);
      const h = n * 0.155;
      houseBoard(g, x1 + bw * 0.06 + 0.27, 1.5, 0.016, 0.44, h, { en: F[0][0], dv: '', look: 'brass', firms: F }, { range: 45 });
      chair(X(0.06), 0.55, 0.35);
    } else {
      steps(x0, x1, 1);
      g.mat(K.wood, HF_WOOD[b.sd % 4], 0.6);
      frame(x0, x1, y1, 0.1, 0.08);
      if (!o.board) {
        const y = y1 + 0.28,
          a = x0 - 0.3,
          e = x1 + 0.3;
        g.mat(K.corrugated, 0xb9b4aa, 0.6);
        g.quad([a, y - 0.2, 0.92], [e, y - 0.2, 0.92], [e, y + 0.1, 0], [a, y + 0.1, 0]);
        g.quad([e, y - 0.215, 0.92], [a, y - 0.215, 0.92], [a, y + 0.085, 0], [e, y + 0.085, 0]);
        g.mat(K.wood, HF_WOOD[b.sd % 4], 0.6);
        for (const s of [a + 0.08, e - 0.08])
          g.tube(
            [
              [s, y - 0.55, 0.02],
              [s, y - 0.2, 0.8],
            ],
            0.022,
            4,
          );
      }
      houseBoard(g, x, y1 + 0.02, 0.088, 0.62, 0.13, { en: nm[0], dv: nm[1], look: 'plate' }, { range: 50 });
      if (R.b(0.5)) {
        /* a stone seat beside the door */ g.mat(K.stone, [0.5, 0.48, 0.45], 0.6);
        g.box(X(0.02), 0.36, 0.02, x0 - 0.16, 0.44, 0.4);
        g.box(X(0.03), 0.05, 0.06, X(0.03) + 0.14, 0.36, 0.36, 'td');
        g.box(x0 - 0.32, 0.05, 0.06, x0 - 0.18, 0.36, 0.36, 'td');
      }
    }
    return;
  }
  if (c === 1) {
    base(X(0), X(1));
    if (r === 0) {
      g.mat(K.concrete, tr, 0.6);
      g.box(x - bw * 0.4, gh * 0.755, 0, x + bw * 0.4, gh * 0.775 + 0.05, 0.42, 'b');
      boxGrill(g, f, x - bw * 0.345, x + bw * 0.345, gh * 0.27, gh * 0.69, 0.22, ir, R);
      return;
    }
    const q = r === 1 ? HCELL.shut : r === 2 ? HCELL.pane : HCELL.jaali,
      x0 = X(q.x0),
      x1 = X(q.x1),
      y0 = Y(q.y1),
      y1 = Y(q.y0);
    if (r === 1) {
      g.mat(K.concrete, tr, 0.6);
      g.box(x0 - 0.16, y1 + gh * 0.135, 0, x1 + 0.16, y1 + gh * 0.135 + 0.07, 0.4, 'b');
      g.box(x0 - 0.08, y0 - 0.08, 0, x1 + 0.08, y0, 0.16, 'b');
      const w = (x1 - x0) * 0.24,
        m = [0.42, 0.3, 0.2];
      for (const s of [-1, 1]) {
        const a = s * R.r(0.75, 1.25);
        g.push();
        g.sub(s < 0 ? x0 : x1, 0, 0.02, a);
        g.mat(K.wood, m, 0.6);
        const p = s < 0 ? [0, w] : [-w, 0];
        g.box(p[0], y0 + 0.02, -0.015, p[1], y1 - 0.02, 0.015);
        g.nearOnly(() => {
          for (let i = 0; i < 9; i++) {
            const y = lerp(y0 + 0.08, y1 - 0.1, i / 8);
            f.push();
            f.at(g.ox, g.oy, g.oz, Math.atan2(g.sn, g.cs));
            f.mat(K.wood, [m[0] * 0.8, m[1] * 0.8, m[2] * 0.8], 0.6);
            f.box(p[0] + 0.03, y - 0.012, 0.015, p[1] - 0.03, y + 0.012, 0.026, 'b');
            f.pop();
          }
        });
        g.pop();
      }
      if (R.b(0.7))
        for (let i = 0; i < 3; i++)
          if (R.b(0.7)) f.stamp(R.p(STOCK.pot), lerp(x0 + 0.3, x1 - 0.3, i / 2), y0, 0.08, R() * TAU, R.r(0.7, 0.95), [R.p(LEAFY)]);
      if (R.b(0.22)) drapeOver(f, x0 + 0.25, x0 + R.r(0.6, 0.95), y0 + 0.02, R.r(0.35, 0.55), 0.175, R);
    } else if (r === 2) {
      g.mat(K.ceramic, [0.54, 0.59, 0.58], 0.25);
      g.box(x0, y0, 0, x1, lerp(y1, y0, 0.2), 0.012, 'btdlr');
      g.mat(K.metal, [0.36, 0.32, 0.28], 0.45, 0.3);
      for (let i = 0; i <= 4; i++) g.bx(lerp(x0, x1, i / 4), y0, 0.035, 0.045, y1 - y0, 0.07, 'btd');
      g.box(x0 - 0.02, y1 - 0.03, 0, x1 + 0.02, y1 + 0.03, 0.09, 'b');
      g.box(x0 - 0.02, lerp(y1, y0, 0.2) - 0.02, 0, x1 + 0.02, lerp(y1, y0, 0.2) + 0.02, 0.07, 'b');
      g.mat(K.concrete, tr, 0.6);
      g.box(x0 - 0.1, y0 - 0.09, 0, x1 + 0.1, y0 - 0.02, 0.17, 'b');
      if (R.b(0.55)) acUnit(g, f, X(R.r(0.22, 0.78)), y1 + 0.34, 0, 1.2);
      if (R.b(0.5)) {
        const F = R.p(FIRMS);
        houseBoard(g, x, y0 - 0.24, 0.012, Math.min(1.5, bw * 0.45), 0.17, { en: F[0], dv: F[1], look: 'brass1' }, { range: 60 });
      }
    } else {
      g.mat(K.concrete, tr, 0.6);
      frame(x0, x1, y1, 0.07, 0.06, y0);
      g.box(x0 - 0.07, y0 - 0.07, 0, x1 + 0.07, y0, 0.08, 'b');
      g.box(x0 - 0.18, y1 + 0.16, 0, x1 + 0.18, y1 + 0.23, 0.38, 'b');
      f.mat(K.concrete, pale(T, 0.9), 0.7);
      for (let i = 1; i < 3; i++) f.bx(lerp(x0, x1, i / 3), y0, 0.025, 0.06, y1 - y0, 0.05, 'btd');
      f.box(x0, (y0 + y1) / 2 - 0.025, 0, x1, (y0 + y1) / 2 + 0.025, 0.05, 'b');
    }
    return;
  }
  if (c === 2) {
    if (r === 0) {
      g.mat(K.plaster, tr, 0.55);
      for (const s of [-1, 1]) g.bx(x + s * bw * 0.45, 0, 0.08, 0.16, gh * 0.82, 0.16, 'bd');
      if (!o.board) g.box(x - bw * 0.5, gh * 0.8, 0, x + bw * 0.5, gh * 0.86, 0.2, 'b');
      f.mat(K.metal, [0.16, 0.18, 0.18], 0.5, 0.4);
      for (let i = 0; i < 9; i++) f.bx(X(0.1 + i * 0.1), 0.06, 0.03, 0.028, gh * 0.74, 0.028, 'td');
      for (const y of [0.42, 0.75]) f.box(X(0.08), gh * y, 0.02, X(0.92), gh * y + 0.04, 0.04, 'b');
      return;
    }
    if (r === 1) {
      const q = HCELL.godown,
        x0 = X(q.x0),
        x1 = X(q.x1),
        y1 = Y(q.y0);
      g.mat(K.metal, [0.3, 0.33, 0.32], 0.55, 0.25);
      g.box(x0 - 0.04, y1 - 0.26, 0, x1 + 0.04, y1 + 0.12, 0.26, 'b');
      for (const s of [x0 - 0.05, x1 - 0.01]) g.box(s, 0.05, 0, s + 0.06, y1 - 0.26, 0.08, 'btd');
      /* the shutter's own grey, whatever colour the house has */ const sc = [
        [0.2, 0.23, 0.22],
        [0.13, 0.19, 0.23],
        [0.24, 0.22, 0.17],
      ][b.sd % 3];
      g.mat(K.metal, sc, 0.55, 0.2);
      g.box(x0, 0.1, 0, x1, y1 - 0.26, 0.022, 'btd');
      houseBoard(
        g,
        x,
        lerp(0.1, y1, 0.58),
        0.044,
        Math.min(1.5, bw * 0.45),
        0.46,
        { en: 'GODOWN', dv: 'गोदाम', look: 'stencil' },
        { range: 110 },
      );
      f.mat(
        K.metal,
        sc.map(v => v * 1.5),
        0.5,
        0.25,
      );
      for (let i = 0; i < 20; i++) {
        const y = lerp(0.12, y1 - 0.3, i / 19);
        f.box(x0, y, 0.02, x1, y + 0.028, 0.036, 'blr');
      }
      g.mat(K.concrete, stone, 0.75);
      g.box(x0, 0, 0, x1, 0.1, 0.55, 'bd');
      for (const s of [x0 - 0.1, x1 + 0.1])
        g.lathe(
          s,
          0.3,
          [
            [0.1, 0],
            [0.1, 0.55],
            [0.05, 0.64],
            [0.001, 0.66],
          ],
          8,
        );
      houseBoard(
        g,
        x1 - 0.3,
        1.95,
        0.046,
        0.34,
        0.24,
        { en: 'No. ' + (1 + Math.floor(hash(b.sd * 7 + x * 3) * 48)), dv: '', look: 'plate' },
        { range: 50 },
      );
      if (R.b(0.42)) {
        let sx = x0 + 0.35;
        for (let i = 0; i < 3; i++) {
          const P = STOCK[R.p(['sack', 'cartons', 'sack'])];
          if (P) f.stamp(R.p(P), sx, 0.1, 0.34, R.r(-0.2, 0.2), 1, [[0.8, 0.72, 0.55]]);
          sx += 0.52;
        }
      }
      return;
    }
    if (r === 2) {
      const q = HCELL.park;
      for (const s of [q.x0, q.x1]) {
        g.mat(K.plaster, tr, 0.6);
        g.bx(X(s), 0, 0.15, bw * 0.09, gh * 0.88, 0.3, 'bd');
        for (let i = 0; i < 4; i++) {
          g.mat(K.paint, i & 1 ? [0.6, 0.46, 0.1] : [0.035, 0.033, 0.03], 0.5);
          g.bx(X(s), 0.22 + i * 0.15, 0.15, bw * 0.09 + 0.008, 0.15, 0.308, 'btd');
        }
      }
      g.mat(K.concrete, tr, 0.6);
      if (!o.board) {
        g.box(X(0), Y(q.y0), 0, X(1), Y(q.y0) + 0.34, 0.34, 'b');
        if (R.b(0.6))
          houseBoard(
            g,
            x,
            Y(q.y0) + 0.17,
            0.35,
            Math.min(1.5, bw * 0.45),
            0.22,
            { en: 'RESIDENTS ONLY', dv: 'फक्त रहिवाशांसाठी', look: 'name' },
            { range: 60 },
          );
      }
      const n = R.i(1, 3);
      for (let i = 0; i < n; i++) {
        const sx = X([0.26, 0.74, 0.5][i]),
          sz = R.r(0.62, 0.8),
          a = [0.35, PI - 0.35, 0.1][i] + R.r(-0.15, 0.15),
          P = R.p(S.scoot),
          k = R.r(0.96, 1.03),
          c0 = R.p(HF_PAINT);
        if (houseFree(g, sx, sz)) {
          f.stamp(P, sx, 0.05, sz, a, k, [c0]);
          houseSolid(g, sx, sz, a, 0.82, 0.26, 1.05);
        }
      }
      chair(X(0.94), 0.62, 0.22);
      return;
    }
    const q = HCELL.gate,
      x0 = X(q.x0),
      x1 = X(q.x1),
      h = Y(q.y0) + 0.06;
    for (const s of [-1, 1]) {
      const px = s < 0 ? x0 - bw * 0.05 : x1 + bw * 0.05;
      g.mat(K.plaster, tr, 0.55);
      g.bx(px, 0, 0.13, bw * 0.1, h, 0.34, 'd');
      g.box(px - bw * 0.06, h, -0.02, px + bw * 0.06, h + 0.1, 0.34, 'b');
      g.mat(K.ceramic, 0xfff2d6, 0.35, 0, 0.7);
      g.lathe(
        px,
        0.14,
        [
          [0.05, h + 0.1],
          [0.06, h + 0.14],
          [0.13, h + 0.22],
          [0.14, h + 0.3],
          [0.09, h + 0.39],
          [0.001, h + 0.42],
        ],
        10,
      );
    }
    f.mat(K.metal, [0.09, 0.13, 0.12], 0.5, 0.45);
    const n = Math.round((x1 - x0) / 0.15);
    for (let i = 0; i <= n; i++)
      f.bx(lerp(x0 + 0.02, x1 - 0.02, i / n), 0.1, 0.1, 0.024, h - 0.3 + 0.1 * Math.sin((i / n) * PI), 0.024, 'd');
    g.mat(K.metal, [0.09, 0.13, 0.12], 0.5, 0.45);
    for (const y of [0.16, h * 0.52, h - 0.34]) g.box(x0, y, 0.085, x1, y + 0.045, 0.115);
    houseBoard(
      g,
      x0 - bw * 0.05,
      1.42,
      0.306,
      Math.min(0.34, bw * 0.095),
      0.15,
      { en: String(2 + Math.floor(hash(b.sd * 5 + 1) * 88)), dv: '', look: 'plate' },
      { range: 45 },
    );
    chair(X(R.b() ? 0.04 : 0.96), 0.72, 0.75);
    if (R.b(0.85))
      for (const s of [0.05, 0.3, 0.62, 0.95])
        for (let i = 0; i < 4; i++) {
          const t = R.r(0.55, 0.8),
            v = f.v,
            bx = X(s) + R.r(-0.25, 0.25),
            by = h + R.r(-0.05, 0.25);
          f.mat(K.veg, R.b(0.25) ? [t * 1.1, t * 0.35, t * 0.62] : [t, t * 1.15, t * 0.8], 0.7);
          f.ball(bx, by, 0.02, R.r(0.16, 0.3), R.r(0.14, 0.24), 7, 3, VEG.greens, -0.3, R() * 6);
          /* it wants the place in the world */ tuft(f, v, f.ox + bx * f.cs + 0.02 * f.sn, f.oy + by, f.oz - bx * f.sn + 0.02 * f.cs, 0.25);
        }
    return;
  }
  base(X(0), X(1));
  if (r === 2) {
    for (const s of [0.142, 0.812]) {
      g.mat(K.metal, [0.42, 0.4, 0.37], 0.55, 0.15);
      g.tube(
        [
          [X(s), 0.1, 0.07],
          [X(s), gh * 0.97, 0.07],
        ],
        0.042,
        7,
      );
      f.mat(K.metal, 0x4a463e, 0.6, 0.2);
      for (const y of [0.2, 0.5, 0.8]) f.box(X(s) - 0.07, gh * y, 0, X(s) + 0.07, gh * y + 0.05, 0.13, 'b');
    }
    g.mat(K.paint, [0.5, 0.53, 0.51], 0.5, 0.2);
    g.box(X(0.36), Y(0.47), 0, X(0.62), Y(0.3), 0.14, 'b');
    f.mat(K.rubber, 0x141414, 0.7);
    for (let i = 0; i < 3; i++)
      f.tube(
        [
          [X(0.41 + i * 0.08), Y(0.47), 0.07],
          [X(0.41 + i * 0.08) + 0.02, Y(0.47) - 0.3, 0.03],
          [X(0.142), Y(0.47) - 0.45, 0.05],
        ],
        0.009,
        3,
      );
  } else if (r === 3 && R.b(0.4)) {
    g.mat(K.stone, [0.52, 0.5, 0.47], 0.6);
    g.box(X(0.12), 0.38, 0.06, X(0.86), 0.46, 0.46);
    for (const s of [0.18, 0.8]) g.box(X(s) - 0.08, 0.05, 0.1, X(s) + 0.08, 0.38, 0.42, 'td');
  }
  if (R.b(b.zn === ZN.fort ? 0.1 : 0.16) && bw > 2.8) {
    const a = R.b() ? 0.08 : PI - 0.08,
      P = R.p(S.scoot),
      c0 = R.p(HF_PAINT);
    if (houseFree(g, x, 0.52)) {
      f.stamp(P, x, 0.05, 0.52, a, 1, [c0]);
      houseSolid(g, x, 0.52, a, 0.82, 0.26, 1.05);
    }
  }
}
/* the colours one house uses */
const houseTones = b => [pale(b.tint, 0.97), trimOf(b), GRILLS[(b.sd >> 4) % 5]];
/* a door or a window in a row of shops: called from 10e in the frame of the house */
function houseInRow(g, f, b, x, bw, z, u, R) {
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    [T, tr, ir] = houseTones(b);
  for (const q of [g, f]) q.at(b.x + x * c + z * s, YB, b.z - x * s + z * c, b.yaw);
  houseBay(g, f, b, 0, bw, u[0], u[1], R, T, tr, ir);
  for (const q of [g, f]) q.at(b.x, YB, b.z, b.yaw);
}
{
  const sl = streetLevel;
  streetLevel = function (g, f, b, t, W, R, tr, T, ir, pc) {
    if (b.st === 7) return;
    if (groundLay(b) === FL.lobby) {
      sl(g, f, b, t, W, R, tr, T, ir, pc);
      return;
    }
    const mk = PLAN.markAt && PLAN.markAt.get(b.i),
      mark = mk && !mk.shop ? mk : null;
    for (const e of t.E) {
      if (!e.road || e.l < 2.4 || (b.fg & BF.SHOP && (!e.f || shopSide(b, e.f)))) continue;
      const A = W.P(e.a),
        B = W.P(e.b),
        n = W.N(e.na),
        h = e.l / 2,
        nb = Math.max(1, Math.round(e.n)),
        bw = e.l / nb,
        u0 = Math.round(e.u),
        yaw = Math.atan2(n[0], n[1]);
      for (const q of [g, f]) q.at((A[0] + B[0]) / 2, YB, (A[1] + B[1]) / 2, yaw);
      for (let j = 0; j < nb; j++) {
        const c = (u0 + j) & 3;
        houseBay(g, f, b, -h + (j + 0.5) * bw, bw, c, houseRow(b, e.f, j, c), R, T, tr, ir, { board: mark && !e.f });
        if (c !== 0 && c !== 2 && R.b(0.16)) {
          g.mat(K.paint, 0x6b7274, 0.5, 0.2);
          g.box(-h + (j + 0.86) * bw, 1.0, 0, -h + j * bw + bw, 1.55, 0.16, 'b');
        }
      }
      if (mark && !e.f) {
        try {
          /* what belongs to it stands before a bare stretch of its wall, never before a door */ const at = q => {
            for (let j = 0; j < nb; j++) if (((u0 + j) & 3) === q) return -h + (j + 0.5) * bw;
            return null;
          };
          houseMark(g, f, b, mark, h, R, at(3) ?? at(1) ?? -h + 0.6, at(3) !== null, bw);
        } catch (x) {
          if (!houseMark.told) {
            houseMark.told = 1;
            console.warn('10ea: ' + x.message);
          }
        }
      }
    }
  };
}
/* a house that is something: its long board under the first floor, and what stands before such a house */
function houseMark(g, f, b, m, h, R, x, bare, bw) {
  const M = MARKHOUSE[m.k],
    w = Math.min(h * 2 - 0.5, 7.2),
    bh = Math.min(0.78, b.gh * 0.2),
    y = b.gh * 0.985 - bh / 2,
    z = 0.36,
    col = M[2];
  g.mat(K.metal, 0x3a3835, 0.5, 0.3);
  g.box(-w / 2 - 0.05, y - bh / 2 - 0.05, z - 0.08, w / 2 + 0.05, y + bh / 2 + 0.05, z, 'b');
  for (const s of [-0.8, 0, 0.8]) g.box((s * w) / 2 - 0.03, y - 0.03, 0, (s * w) / 2 + 0.03, y + 0.03, z - 0.08, 'b');
  houseBoard(g, 0, y, z + 0.012, w, bh, { en: m.en, dv: m.dv, look: 'civic', col }, { range: 400, light: 0.8, mode: 2, n: 4 });
  for (const s of [-1, 1]) {
    const lx = s * w * 0.36;
    g.mat(K.metal, 0x2e2c2a, 0.5, 0.4);
    g.tube(
      [
        [lx, y + bh / 2 + 0.05, z],
        [lx, y + bh / 2 + 0.3, z + 0.22],
        [lx, y + bh / 2 + 0.24, z + 0.4],
      ],
      0.016,
      4,
    );
    g.lathe(
      lx,
      z + 0.4,
      [
        [0.065, y + bh / 2 + 0.14],
        [0.05, y + bh / 2 + 0.2],
        [0.018, y + bh / 2 + 0.25],
      ],
      8,
    );
  }
  const P = (px, pz, r, y0, y1, c) => {
    g.mat(K.paint, c, 0.4, 0.1);
    g.lathe(
      px,
      pz,
      [
        [r * 1.12, y0],
        [r * 1.12, y0 + 0.1],
        [r, y0 + 0.12],
        [r, y1],
        [r * 1.16, y1 + 0.03],
        [r * 1.16, y1 + 0.1],
        [r * 0.7, y1 + 0.2],
        [0.001, y1 + 0.24],
      ],
      14,
    );
  };
  if (m.k === 'post') {
    P(x, 0.62, 0.21, 0.05, 1.28, [0.52, 0.05, 0.035]);
    if (houseFree(g, x, 0.62, 2.4)) houseSolid(g, x, 0.62, 0, 0.24, 0.24, 1.5);
    f.mat(K.rubber, 0x0c0c0c, 0.8);
    f.box(x - 0.11, 1.1, 0.62 + 0.2, x + 0.11, 1.13, 0.62 + 0.222, 'b');
    f.mat(K.plaster, 0xefe9da, 0.6);
    f.box(x - 0.08, 0.8, 0.62 + 0.2, x + 0.08, 0.98, 0.62 + 0.216, 'b');
  } else if (m.k === 'talkies') {
    /* posters of the week in frames, a string of bulbs under the board */ g.mat(K.ceramic, 0xffdf9a, 0.4, 0, 0.9);
    const n = Math.round(w / 0.28);
    for (let i = 0; i <= n; i++)
      g.lathe(
        -w / 2 + (w * i) / n,
        z + 0.03,
        [
          [0.001, y - bh / 2 - 0.13],
          [0.032, y - bh / 2 - 0.09],
          [0.02, y - bh / 2 - 0.05],
        ],
        6,
      );
    if (bare)
      for (const s of bw > 2.9 ? [-1, 1] : [0]) {
        const px = x + s * 0.62;
        houseBoard(
          g,
          px,
          1.45,
          0.075,
          1.0,
          1.4,
          {
            en: R.p(['MONSOON EXPRESS', 'LAST LOCAL', 'TAXI NO. 7', 'DOSTI AUR DUSHMANI']),
            dv: R.p(['आजपासून', 'हाऊस फुल्ल', 'रोज ३ खेळ']),
            look: 'film',
            col: R.p(['#8a1f3a', '#1f3a6a', '#6a3a12']),
          },
          { range: 120 },
        );
        g.mat(K.wood, 0x3a2416, 0.5);
        g.box(px - 0.56, 0.7, 0, px + 0.56, 2.2, 0.06, 'b');
      }
  } else if (m.k === 'hall') {
    /* a gate of cloth and marigolds */ for (const s of [-1, 1]) {
      g.mat(K.cotton, [0.62, 0.1, 0.2], 0.6);
      g.bx(s * 1.35, 0.05, 0.7, 0.2, 2.3, 0.2, 'd');
      f.mat(K.cotton, [0.8, 0.42, 0.05], 0.8);
      for (let i = 0; i < 9; i++) f.ball(s * 1.35, 0.35 + i * 0.23, 0.82, 0.055, 0.05, 6, 3);
    }
    g.mat(K.cotton, [0.66, 0.12, 0.22], 0.6);
    g.sheet(
      10,
      2,
      (u, v) => {
        const px = lerp(-1.45, 1.45, u);
        return [px, 2.62 - v * 0.34 - 0.12 * Math.sin(u * PI * 4) ** 2 * v, 0.72 + 0.05 * Math.sin(u * 20) * v];
      },
      (u, v) => [u * 2, v * 0.4],
      { back: 1 },
    );
  } else if (m.k === 'dispensary') {
    /* a green cross that shines */ g.mat(K.ceramic, 0x3ad08a, 0.4, 0, 0.8);
    const px = h - 0.35,
      py = b.gh * 0.6;
    g.box(px - 0.05, py - 0.22, 0.34, px + 0.05, py + 0.22, 0.42);
    g.box(px - 0.22, py - 0.06, 0.34, px + 0.22, py + 0.06, 0.42);
    g.mat(K.metal, 0x55524d, 0.5, 0.3);
    g.box(px - 0.03, py - 0.03, 0, px + 0.03, py + 0.03, 0.34, 'bf');
  } else if (m.k === 'school') {
    /* the bell */ g.mat(K.metal, 0x5a5650, 0.5, 0.3);
    g.box(x - 0.03, 2.05, 0, x + 0.03, 2.11, 0.42, 'b');
    g.mat(K.brass, 0xb08a3a, 0.4, 0.7);
    g.lathe(
      x,
      0.38,
      [
        [0.15, 1.74],
        [0.13, 1.8],
        [0.09, 1.92],
        [0.05, 2.0],
        [0.001, 2.03],
      ],
      12,
    );
  } else if (m.k === 'exchange') {
    /* a telephone box */ if (houseFree(g, x, 0.55, 2.6)) houseSolid(g, x, 0.55, 0, 0.46, 0.42, 2.4);
    g.mat(K.paint, [0.6, 0.34, 0.03], 0.45);
    g.box(x - 0.45, 0.05, 0.15, x + 0.45, 2.25, 0.2, 'd');
    g.box(x - 0.45, 0.05, 0.2, x - 0.4, 2.25, 0.95, 'bd');
    g.box(x + 0.4, 0.05, 0.2, x + 0.45, 2.25, 0.95, 'bd');
    g.box(x - 0.47, 2.15, 0.13, x + 0.47, 2.42, 0.97, 'd');
    f.mat(K.plastic, 0x1c1c1e, 0.4);
    f.box(x - 0.12, 1.15, 0.2, x + 0.12, 1.5, 0.32, 'b');
    f.tube(
      [
        [x - 0.16, 1.18, 0.34],
        [x - 0.18, 1.32, 0.36],
        [x - 0.16, 1.46, 0.34],
      ],
      0.025,
      5,
    );
  } else {
    /* papers and notices in a case, two chairs */ g.mat(K.wood, 0x5a3a22, 0.5);
    g.box(x - 0.55, 1.05, 0, x + 0.55, 1.85, 0.07, 'b');
    f.mat(K.plaster, 0xe9e2cf, 0.8);
    for (let i = 0; i < 4; i++)
      f.box(x - 0.48 + i * 0.245, 1.14 + (i & 1) * 0.03, 0.07, x - 0.27 + i * 0.245, 1.74 - (i % 3) * 0.06, 0.074, 'b');
    const S = houseThings();
    for (const s of [0, 1]) f.stamp(S.chair[1], x + 0.9 + s * 0.55, 0.05, 0.55, R.r(-0.3, 0.3), 1, [R.p(HF_CHAIR)]);
  }
}
/* ---------- the plates and boards of houses: marble, brass, painted tin. A make of its own for the board painter ---------- */
if (typeof PAINT !== 'undefined' && typeof BSI !== 'undefined') {
  BSI.hous = BSI.enam;
  PAINT.hous = function (P) {
    const { g, m, W, H, R, q } = P,
      L = q.look,
      t = (s, x, y, w, z, f, c, o = {}) => {
        if (s) bText(P, s, x, y, w, z, f, c, o);
      },
      dv = s => isDev(s);
    if (L === 'brass' || L === 'brass1') {
      const F = q.firms || [[q.en, q.dv]],
        n = F.length,
        h = H / n;
      g.fillStyle = L === 'brass1' ? '#3a332a' : '#6b6258';
      g.fillRect(0, 0, W, H);
      mFill(P, 0, 0, 60);
      F.forEach((e, i) => {
        const y = i * h,
          dk = R.b(0.25),
          q2 = g.createLinearGradient(0, y, W, y + h);
        q2.addColorStop(0, dk ? '#1d1c1a' : '#c9a552');
        q2.addColorStop(0.45, dk ? '#2b2926' : '#e6cb82');
        q2.addColorStop(1, dk ? '#151412' : '#a8812f');
        g.fillStyle = 'rgba(0,0,0,.4)';
        g.fillRect(9, y + 11, W - 14, h - 14);
        g.fillStyle = q2;
        g.fillRect(6, y + 7, W - 14, h - 15);
        if (m) {
          m.fillStyle = 'rgb(0,0,215)';
          m.fillRect(6, y + 7, W - 14, h - 15);
        }
        const c = dk ? '#e2c069' : '#2a2114';
        t(e[0], W / 2, y + h * 0.37, W - 60, h * 0.27, 'bit', c);
        t(e[1], W / 2, y + h * 0.72, W - 80, h * 0.16, 'pop', c);
        g.fillStyle = 'rgba(40,30,12,.8)';
        for (const x of [18, W - 22]) {
          g.beginPath();
          g.arc(x, y + h / 2, 3.5, 0, TAU);
          g.fill();
        }
      });
      return;
    }
    if (L === 'stencil') {
      /* white paint through a tin plate, on whatever is behind: here the grey of the shutter */ g.fillStyle = '#5d625f';
      g.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += H / 7) {
        g.fillStyle = 'rgba(0,0,0,.28)';
        g.fillRect(0, y, W, H / 26);
        g.fillStyle = 'rgba(255,255,255,.10)';
        g.fillRect(0, y + H / 24, W, H / 40);
      }
      mFill(P, 0, 0, 70);
      t(q.en, W / 2, H * 0.34, W * 0.88, H * 0.34, 'arc', 'rgba(238,232,214,.86)');
      t(q.dv, W / 2, H * 0.74, W * 0.6, H * 0.26, 'yat', 'rgba(238,232,214,.80)');
      return;
    }
    if (L === 'civic') {
      g.fillStyle = q.col;
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) {
        g.fillStyle = `rgba(${R.b() ? '255,255,255' : '0,0,0'},${R.r(0.01, 0.04)})`;
        g.fillRect(R() * W, R() * H, R.r(60, 300), R.r(1, 5));
      }
      g.strokeStyle = '#f2ead6';
      g.lineWidth = 6;
      g.strokeRect(12, 12, W - 24, H - 24);
      mFill(P, 0, 0, 90);
      t(q.dv, W / 2, H * 0.35, W - 90, H * 0.33, 'yat', '#fbf4e2', { ex: 4, exc: 'rgba(0,0,0,.45)' });
      t(q.en, W / 2, H * 0.75, W - 110, H * 0.19, 'arc', '#f4d878');
      bWear(P, 0.35 + P.age * 0.3, 0);
      return;
    }
    if (L === 'film') {
      const q2 = g.createLinearGradient(0, 0, 0, H);
      q2.addColorStop(0, '#f0b04a');
      q2.addColorStop(0.5, q.col);
      q2.addColorStop(1, '#140c14');
      g.fillStyle = q2;
      g.fillRect(0, 0, W, H);
      mFill(P, 0, 0, 60);
      g.fillStyle = 'rgba(255,230,160,.9)';
      g.beginPath();
      g.arc(W * 0.5, H * 0.3, W * 0.2, 0, TAU);
      g.fill();
      /* a hero and a taxi against the sun */ g.fillStyle = '#120c12';
      g.beginPath();
      g.arc(W * 0.5, H * 0.27, W * 0.065, 0, TAU);
      g.fill();
      g.beginPath();
      g.moveTo(W * 0.32, H * 0.6);
      g.quadraticCurveTo(W * 0.36, H * 0.37, W * 0.5, H * 0.35);
      g.quadraticCurveTo(W * 0.64, H * 0.37, W * 0.68, H * 0.6);
      g.fill();
      g.fillRect(W * 0.2, H * 0.56, W * 0.6, H * 0.06);
      t(q.en, W / 2, H * 0.73, W * 0.9, H * 0.085, 'ant', '#ffe28a', { out: '#5a0f0a', ow: 0.14 });
      t(q.dv, W / 2, H * 0.88, W * 0.8, H * 0.06, 'yat', '#ffffff');
      return;
    }
    const dk = L === 'plate' ? R.b(0.6) : R.b(0.45),
      v = R.i(0, 2),
      bg = dk ? ['#1f2226', '#2c1f1a', '#20302a'][v] : ['#e9e2d0', '#dcd8cc', '#efe6d6'][v],
      ink = dk ? '#d9b45a' : ['#7a1f18', '#1c1a17', '#1f3a5a'][v];
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const k = R() < 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${k},${k},${k},${R.r(0.01, 0.05)})`;
      g.fillRect(R() * W, R() * H, R.r(4, 60), R.r(1, 6));
    }
    if (!dk)
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = 'rgba(110,100,90,.22)';
        g.lineWidth = R.r(1, 3);
        g.beginPath();
        let x = R() * W,
          y = 0;
        g.moveTo(x, y);
        while (y < H) {
          x += R.r(-20, 60);
          y += R.r(10, 50);
          g.lineTo(x, y);
        }
        g.stroke();
      }
    g.strokeStyle = ink;
    g.lineWidth = 4;
    g.strokeRect(10, 10, W - 20, H - 20);
    mFill(P, 0, 0, 190);
    const o = dk ? { g2: '#a87c2a' } : {};
    if (!q.dv) t(q.en, W / 2, H * 0.5, W - 60, H * 0.48, 'bit', ink, o);
    else if (W / H > 4) {
      t(q.en, W * 0.29, H * 0.52, W * 0.46, H * 0.42, 'bit', ink, o);
      t(q.dv, W * 0.76, H * 0.52, W * 0.4, H * 0.42, 'yat', ink, o);
    } else {
      t(q.dv, W / 2, H * 0.34, W - 60, H * 0.3, 'yat', ink, o);
      t(q.en, W / 2, H * 0.73, W - 70, H * 0.22, 'bit', ink, o);
    }
  };
}
