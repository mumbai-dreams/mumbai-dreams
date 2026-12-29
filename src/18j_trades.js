/* ============================================================
   18j  THE PLAN MEETS THE COUNTER: every shop record (18c) gets the trade and the name that hang over its door, the trades the first
        list did not know get their goods, hours and manners, and the panel shows the shop's own board
   ============================================================ */
{
  const bf = bzFace;
  bzFace = function (b, z0, r) {
    bf(b, z0, r);
    const f = BZ.face.get(b.sd + ':' + (b.x | 0) + ':' + (b.z | 0));
    if (f && f.s0 === undefined && b.i !== undefined) {
      const s = PLAN.start.get(b.i * 4 + Math.round((b.sd - Math.floor(hash(b.i * 7 + 3) * 65535)) / 101));
      f.s0 = s === undefined ? -1 : s;
    }
  };
  const bs = bzShop;
  bzShop = function (f, k) {
    if (!(f.s0 >= 0)) return bs(f, k);
    const id = f.s0 + k;
    if (PLAN.fl[id] & PJOIN && k > 0) return bzShop(f, k - 1);
    const old = f.shops && f.shops[k];
    if (old) return old;
    const s = bs(f, k),
      q = bayOf(id),
      n = bayName(q);
    return Object.assign(s, {
      bay: id,
      trade: q.k,
      board: q.t,
      kk: q.shut ? 4 : bayCell(id),
      painted: q.shut,
      name: n.en,
      dev: n.dv,
      sub: n.s,
      wide: q.wide,
      plan: q,
    });
  };
  /* his own plain shutters give way to the painted ones (10e) */ bzRollDown = function () {
    if (BZ.shut) BZ.shut.visible = false;
  };
}
/* the telephone looks for a shop in the streets that are built; when there is none of the kind near by, the plan of the whole city knows one */
{
  const fs = findShop;
  findShop = function (bs) {
    const r = fs(bs);
    if ((r && r[2] < 160) || !PLAN.n) return r;
    let b = r ? r[2] - 20 : 1e9,
      id = -1;
    const cl = i => {
      const q = faceOf(i),
        sd = Math.floor(hash(q.i * 7 + 3) * 65535) + q.f * 101;
      return { board: PLAN.t[i], painted: false, bay: i, h: n => hash(sd * 7 + q.k * 131 + n * 977 + 5) };
    };
    for (let i = 0; i < PLAN.n; i++) {
      if (PLAN.fl[i] & (PSHUT | PJOIN) || !bs.includes(PLAN.t[i])) continue;
      const d = hyp(PLAN.x[i] - PL.x, PLAN.z[i] - PL.z);
      if (d < b && bzOpen(cl(i))) {
        b = d;
        id = i;
      }
    }
    if (id < 0) return r;
    const q = faceOf(id),
      yaw = MAP.bYaw[q.i] + [0, PI / 2, PI, -PI / 2][q.f],
      n = bayName(bayOf(id)),
      p = [PLAN.x[id] + Math.sin(yaw) * 1.45, PLAN.z[id] + Math.cos(yaw) * 1.45];
    return [Object.assign(cl(id), { name: n.en, dev: n.dv, x: PLAN.x[id], z: PLAN.z[id] }), p, b];
  };
}
/* the panel at the counter shows the board you have just walked under */
{
  const op = openPanel;
  openPanel = function (o) {
    op(o);
    const s = o.shop,
      e = PANEL.el;
    if (!BD.on || !s || !s.plan || !e.sign || e.sign.hidden || o.page) return;
    let m = null;
    for (const f of FRONTS.L) if (f.id === s.bay) m = f.m;
    const g = e.sign.getContext('2d');
    g.save();
    try {
      paintBoard(g, null, m && m.st !== 'led' ? m.st : 'tin', s.plan.q, 4, m ? m.sd : s.plan.sd % 9e5, {
        age: 0.15,
        pics: m ? picsOf(m) : null,
      });
    } finally {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.restore();
    }
  };
}
/* ---------- goods the first list did not have. id: [name, price, model, effect, a word about it] ---------- */
{
  const say = (l, s, f) =>
      do_(() => {
        if (f) f();
        return l;
      }, s),
    more = (o, l) => {
      for (const k in l) if (!(k in o)) o[k] = l[k];
    };
  more(GOODX, {
    cover: [
      'Phone cover',
      120,
      'cover',
      say('Now it can fall. It will fall.', 'Survives one more pothole'),
      'Transparent on Monday, yellow by Friday.',
    ],
    charger: [
      'Phone charger',
      250,
      'charger',
      say('Original. Original copy.', 'Fast, says the box'),
      'The wire is the weak point. The wire is always the weak point.',
    ],
    earph: [
      'Earphones',
      180,
      'earph',
      say('Now you cannot hear the horns.', 'Stamina full', () => {
        PL.st = 100;
      }),
      'Left one works. Right one also, if you hold it like this.',
    ],
    recharge: ['Talk time', 99, 'simcard', say('Done. Call your mother.', 'Full talk time'), 'Validity: until you need it.'],
    lockb: [
      'Brass padlock',
      160,
      'lockb',
      say('Seven levers. Do not lose the keys. You will lose the keys.', 'For the room at home'),
      'Heavier than whatever it protects.',
    ],
    hammer: [
      'Claw hammer',
      220,
      'hammer',
      say('One side makes mistakes, the other side removes them.', 'For honest nails only'),
      'Handle of ash wood.',
    ],
    paintpot: [
      'Tin of enamel paint',
      320,
      'paintpot',
      say('Two coats. Between them, patience.', 'Black and yellow in stock'),
      'One litre covers one wall or one argument.',
    ],
    nails: ['Packet of nails', 30, 'nails', say('Hundred grams. Count them, I never do.', 'Always handy'), 'Wrapped in an old exam paper.'],
    tiffinb: [
      'Steel tiffin box',
      380,
      'tiffinb',
      say('Three floors, like a chawl.', 'Lunch travels better'),
      'Clips that click like a camera.',
    ],
    lota: [
      'Copper lota',
      450,
      'lota',
      say('Drink from it in the morning. Grandmother’s orders.', 'Health +20', () => feed(20, 40)),
      'Weighed in front of you.',
    ],
    kadhai: [
      'Iron kadhai',
      520,
      'kadhai',
      say('Season it once, use it for three generations.', 'For the room at home'),
      'Also useful as a gong.',
    ],
    bhavra: [
      'Wooden top',
      40,
      'bhavra',
      say('It hums when it spins properly. Listen.', 'Stamina full', () => {
        PL.st = 100;
      }),
      'Lacquered in Sawantwadi colours.',
    ],
    kite: [
      'Paper kite',
      15,
      'kite',
      say('Mind the wires. The kite never minds the wires.', 'Good wind on the terrace'),
      'Six annas of joy, says my father.',
    ],
    toycar: [
      'Toy taxi',
      180,
      'toycar',
      say('Same colour, better mileage.', 'Black and yellow, of course'),
      'The doors open. More than yours do.',
    ],
    cball: [
      'Season ball',
      250,
      'cball',
      say('Red one for day, neighbours’ windows at any time.', 'Hand-stitched'),
      'Four pieces, eighty stitches.',
    ],
    trophy: ['Winner’s cup', 350, 'trophy', say('We engrave any name. Even the loser’s.', 'You deserve it'), 'Gold colour. Colour.'],
    ironed: [
      'Clothes ironed',
      30,
      'ironed',
      say('You can cut paan with this crease.', 'Better tips for ten minutes', () => addMod('pay', 1.08, 600, 'Crisp shirt')),
      'Coal iron, twelve kilos, no mercy.',
    ],
    wash: [
      'Express wash',
      90,
      'ironed',
      say('Stains gone. Memories also.', 'Better tips for fifteen minutes', () => addMod('pay', 1.1, 900, 'Fresh clothes')),
      'Ready before you have finished your tea.',
    ],
    workout: [
      'One hour of weights',
      60,
      'dumbb',
      say('Last one! No, one more last one!', 'Hits harder for ten minutes', () => {
        PL.st = 25;
        addMod('hit', 1.2, 600, 'Pumped arms');
      }),
      'Mirror included.',
    ],
    surf: [
      'Half an hour of internet',
      20,
      'mouse',
      do_(() => readNews(), 'See what they write about you'),
      'Please do not open other people’s photos.',
    ],
    ticket: [
      'Bus ticket, open date',
      650,
      'ticket',
      say('Window seat. Goa will wait for you.', 'One day'),
      'Sleeper, semi-sleeper or no sleeper.',
    ],
    passbook: [
      'Look at the passbook',
      0,
      'passbook',
      say('Your money is safe with us. Mostly from yourself.', 'Peace of mind'),
      'Stamped, initialled, stamped again.',
    ],
    satchel: [
      'Canvas satchel',
      480,
      'satchel',
      say('Strong stitching. Weak zip. That is how we meet again.', 'Room for more snacks'),
      'Straps from army stock.',
    ],
    trunkb: [
      'Steel trunk',
      900,
      'trunkb',
      say('It has seen more railway platforms than you.', 'For the room at home'),
      'Flowers painted by hand on the lid.',
    ],
    pillow: [
      'Cotton pillow',
      220,
      'pillow',
      say('Semal cotton. Dreams included.', 'Health +30', () => feed(30, 60)),
      'Beaten soft by a man with a bow.',
    ],
    plug: [
      'Spark plug',
      90,
      'plug',
      say('Now she will start on the second try.', 'Your last ride runs a little better', () => {
        if (lastRide && VEHS.includes(lastRide) && !lastRide.wrecked) lastRide.hp = Math.min(100, lastRide.hp + 12);
      }),
      'Gap set by eye, and what an eye.',
    ],
    oil: [
      'Engine oil',
      380,
      'oil',
      say('Golden like ghee. Do not taste it.', 'Your last ride runs better', () => {
        if (lastRide && VEHS.includes(lastRide) && !lastRide.wrecked) lastRide.hp = Math.min(100, lastRide.hp + 25);
      }),
      'One litre, for the old lady.',
    ],
    dupkey: [
      'Duplicate key',
      40,
      'dupkey',
      say('Five minutes, one file, no questions. Actually, one question.', 'For your own door'),
      'Bring the lock or bring the key.',
    ],
    gajra: [
      'Jasmine gajra',
      20,
      'gajra',
      say('Hang it on the mirror. The whole cab will smell of it.', 'Better tips for ten minutes', () =>
        addMod('pay', 1.08, 600, 'Jasmine'),
      ),
      'Threaded this morning.',
    ],
    copies: [
      'Ten copies',
      20,
      'copies',
      say('All ten the same. That is the idea.', 'Slightly warm'),
      'Front and back, one rupee extra for speed.',
    ],
    curd: ['Matka dahi', 40, 'curd', eat_(30, 60), 'Set overnight in a clay pot.'],
    shrikhand: ['Shrikhand', 60, 'shrikhand', eat_(40, 70), 'Hung curd, saffron and no regrets.'],
  });
  const W = K.wood,
    M = K.metal,
    P = K.plain;
  more(WARE, {
    cover(g) {
      g.push();
      g.mtx(new M4().makeRotationX(-0.35));
      g.mat(P, 0x7fd0c0, 0.15);
      g.box(-0.036, 0, -0.004, 0.036, 0.15, 0.004);
      g.mat(P, 0x1c1c1f, 0.3);
      g.box(-0.028, 0.108, 0.004, -0.002, 0.142, 0.006);
      g.mat(P, 0xf6b8c8, 0.4);
      g.extrude(
        [
          [-0.012, 0.05],
          [0, 0.038],
          [0.012, 0.05],
          [0.012, 0.062],
          [0, 0.056],
          [-0.012, 0.062],
        ],
        [],
        0.004,
        0.006,
      );
      g.mtx(null);
      g.pop();
    },
    charger(g) {
      g.mat(P, 0xf4f4f2, 0.3);
      g.bx(0, 0, 0, 0.046, 0.06, 0.03);
      g.mat(M, 0xc9a24a, 0.3, 0.8);
      for (const s of [-1, 1]) g.box(s * 0.011 - 0.002, 0.018, -0.034, s * 0.011 + 0.002, 0.024, -0.015);
      g.mat(P, 0xf4f4f2, 0.4);
      g.tube(
        [
          [0, 0.02, 0.015],
          [0.02, 0.012, 0.05],
          [0.07, 0.006, 0.05],
          [0.08, 0.006, -0.01],
          [0.04, 0.006, -0.05],
        ],
        0.0022,
        5,
      );
    },
    earph(g) {
      g.mat(P, 0x1c1c1f, 0.5);
      g.tube(
        Array.from({ length: 34 }, (_, i) => [
          Math.sin(i * 0.62) * (0.02 + i * 0.0008),
          0.004 + i * 0.0002,
          Math.cos(i * 0.62) * (0.03 + i * 0.0006),
        ]),
        0.0014,
        4,
      );
      g.mat(P, 0xe8e8ea, 0.3);
      for (const s of [-1, 1]) {
        g.dome(s * 0.05, 0.004, 0.04, 0.009, 0.01, 9, 3);
        g.tube(
          [
            [s * 0.05, 0.006, 0.04],
            [s * 0.05, 0.004, 0.015],
          ],
          0.003,
          5,
        );
      }
    },
    simcard(g) {
      g.mat(P, 0x2a6ab8, 0.35);
      g.bx(0, 0, 0, 0.085, 0.0012, 0.054);
      g.mat(P, 0xffffff, 0.4);
      g.bx(0.012, 0.0012, 0, 0.05, 0.0006, 0.02);
      g.mat(M, 0xd9ac45, 0.3, 0.8);
      g.bx(-0.027, 0.0012, 0, 0.014, 0.0008, 0.012);
    },
    lockb(g) {
      g.mat(M, 0xc9a24a, 0.3, 0.8);
      g.box(-0.03, 0, -0.011, 0.03, 0.05, 0.011);
      g.mat(M, 0xd6dadd, 0.2, 0.9);
      g.tube(
        [
          [-0.018, 0.045, 0],
          [-0.018, 0.076, 0],
          [-0.01, 0.092, 0],
          [0.01, 0.092, 0],
          [0.018, 0.076, 0],
          [0.018, 0.045, 0],
        ],
        0.0048,
        8,
      );
      g.mat(P, 0x1a1614, 0.8);
      g.lathe(0, 0, [[0.001, 0.0]], 3);
      g.box(-0.003, 0.016, 0.011, 0.003, 0.03, 0.0116);
    },
    hammer(g) {
      g.push();
      g.mtx(new M4().makeRotationZ(1.25).setPosition(0.12, 0.02, 0));
      g.mat(W, 0xd9b07a, 0.5);
      g.tube(
        [
          [0, 0, 0],
          [0, 0.16, 0.0],
          [0, 0.27, 0],
        ],
        0.013,
        8,
        0.01,
      );
      g.mat(M, 0x5a5f64, 0.35, 0.8);
      g.tube(
        [
          [-0.035, 0.28, 0],
          [0.03, 0.28, 0],
        ],
        0.014,
        9,
      );
      g.tube(
        [
          [-0.03, 0.28, 0],
          [-0.07, 0.272, 0],
          [-0.095, 0.25, 0],
        ],
        0.011,
        6,
        0.003,
      );
      g.mtx(null);
      g.pop();
    },
    paintpot(g) {
      g.mat(M, 0xc9cdd0, 0.3, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.055, 0],
          [0.056, 0.004],
          [0.056, 0.118],
          [0.058, 0.122],
          [0.05, 0.124],
          [0.048, 0.116],
          [0.001, 0.116],
        ],
        22,
      );
      g.mat(P, 0xf2c21a, 0.35);
      g.lathe(
        0,
        0,
        [
          [0.0565, 0.022],
          [0.0565, 0.1],
        ],
        22,
      );
      g.mat(P, 0x17181a, 0.4);
      g.lathe(
        0,
        0,
        [
          [0.057, 0.044],
          [0.057, 0.08],
        ],
        22,
        -0.9,
        0.9,
      );
      g.mat(M, 0x9a9da0, 0.4, 0.8);
      g.tube(
        Array.from({ length: 11 }, (_, i) => [Math.cos((i / 10) * PI) * 0.058, 0.105 - Math.sin((i / 10) * PI) * 0.07, 0.02]),
        0.0016,
        4,
      );
    },
    nails(g) {
      g.mat(P, 0xd8cdb0, 0.9);
      g.box(-0.05, 0, -0.04, 0.05, 0.003, 0.04);
      const R = RNG(3);
      g.mat(M, 0x9a9da0, 0.4, 0.8);
      for (let i = 0; i < 26; i++) {
        const a = R() * TAU,
          x = R.r(-0.03, 0.03),
          z = R.r(-0.022, 0.022),
          l = 0.022,
          y = 0.005 + R() * 0.012;
        g.tube(
          [
            [x - Math.sin(a) * l, y, z - Math.cos(a) * l],
            [x + Math.sin(a) * l, y + 0.002, z + Math.cos(a) * l],
          ],
          0.0015,
          4,
        );
      }
    },
    tiffinb(g) {
      g.mat(M, 0xd2d6d9, 0.22, 0.9);
      for (let i = 0; i < 3; i++)
        g.lathe(
          0,
          0,
          [
            [0.001, i * 0.058],
            [0.062, i * 0.058],
            [0.066, i * 0.058 + 0.006],
            [0.066, i * 0.058 + 0.05],
            [0.069, i * 0.058 + 0.053],
            [0.069, i * 0.058 + 0.058],
          ],
          24,
        );
      g.lathe(
        0,
        0,
        [
          [0.069, 0.174],
          [0.066, 0.184],
          [0.03, 0.19],
          [0.001, 0.191],
        ],
        24,
      );
      g.tube(
        [
          [-0.074, 0.02, 0],
          [-0.076, 0.2, 0],
          [-0.05, 0.225, 0],
          [0.05, 0.225, 0],
          [0.076, 0.2, 0],
          [0.074, 0.02, 0],
        ],
        0.0045,
        6,
      );
    },
    lota(g) {
      g.mat(M, 0xc9703a, 0.24, 0.9);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.035, 0],
          [0.04, 0.006],
          [0.062, 0.04],
          [0.064, 0.066],
          [0.05, 0.094],
          [0.036, 0.104],
          [0.038, 0.114],
          [0.054, 0.124],
          [0.05, 0.125],
          [0.034, 0.112],
        ],
        26,
      );
    },
    kadhai(g) {
      g.mat(M, 0x3a3b3d, 0.5, 0.7);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.05, 0.004],
          [0.1, 0.03],
          [0.128, 0.072],
          [0.124, 0.073],
          [0.095, 0.034],
          [0.001, 0.006],
        ],
        26,
      );
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.122, 0.066, -0.03],
            [s * 0.158, 0.076, -0.02],
            [s * 0.158, 0.076, 0.02],
            [s * 0.122, 0.066, 0.03],
          ],
          0.006,
          6,
        );
    },
    bhavra(g) {
      const C = [0xc8281c, 0xf2c21a, 0x2f8a4a, 0xc8281c];
      [
        [0.004, 0.012],
        [0.018, 0.03],
        [0.034, 0.048],
        [0.036, 0.062],
      ].forEach(([r, y], i, A) => {
        const [r1, y1] = A[i + 1] || [0.01, 0.08];
        g.mat(P, C[i], 0.25);
        g.lathe(
          0,
          0,
          [
            [r, y],
            [r1, y1],
          ],
          18,
        );
      });
      g.mat(P, C[1], 0.25);
      g.lathe(
        0,
        0,
        [
          [0.01, 0.08],
          [0.009, 0.094],
          [0.001, 0.096],
        ],
        12,
      );
      g.mat(M, 0x9a9da0, 0.3, 0.8);
      g.tube(
        [
          [0, 0, 0],
          [0, 0.014, 0],
        ],
        0.0022,
        5,
      );
    },
    kite(g) {
      g.push();
      g.mtx(new M4().makeRotationX(-0.3));
      g.mat(P, 0xd8281c, 0.8);
      g.quad([0, 0, 0], [0.13, 0.15, 0], [0, 0.15, 0], [0, 0.0, 0]);
      g.quad([-0.13, 0.15, 0], [0, 0, 0], [0, 0.15, 0], [-0.13, 0.15, 0]);
      g.mat(P, 0xf2c21a, 0.8);
      g.quad([0, 0.15, 0], [0.13, 0.15, 0], [0, 0.28, 0], [0, 0.28, 0]);
      g.quad([-0.13, 0.15, 0], [0, 0.15, 0], [0, 0.28, 0], [0, 0.28, 0]);
      g.mat(W, 0xd8b679, 0.6);
      g.tube(
        [
          [0, 0, 0.002],
          [0, 0.28, 0.002],
        ],
        0.002,
        4,
      );
      g.tube(
        [
          [-0.13, 0.15, 0.002],
          [0, 0.2, 0.01],
          [0.13, 0.15, 0.002],
        ],
        0.0016,
        4,
      );
      g.mtx(null);
      g.pop();
    },
    toycar(g) {
      g.mat(P, 0x17181a, 0.25);
      g.box(-0.03, 0.012, -0.075, 0.03, 0.04, 0.075);
      g.mat(P, 0xf2c21a, 0.25);
      g.extrude(
        [
          [-0.045, 0.04],
          [0.04, 0.04],
          [0.028, 0.066],
          [-0.03, 0.066],
        ],
        [],
        -0.027,
        0.027,
        true,
      );
      g.mat(P, 0x8ab8d8, 0.1);
      g.box(-0.0275, 0.044, -0.03, 0.0275, 0.061, 0.024, 'td');
      for (const x of [-1, 1])
        for (const z of [-0.046, 0.046]) {
          g.push();
          g.mtx(new M4().makeRotationZ(PI / 2).setPosition(x * 0.03, 0.013, z));
          g.mat(P, 0x141414, 0.7);
          g.lathe(
            0,
            0,
            [
              [0.001, -0.005],
              [0.013, -0.005],
              [0.013, 0.005],
              [0.001, 0.005],
            ],
            12,
          );
          g.mtx(null);
          g.pop();
        }
    },
    cball(g) {
      g.mat(P, 0xa81c1c, 0.3);
      g.dome(0, 0.036, 0, 0.036, 0.036, 18, 7);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.02, 0.006],
          [0.032, 0.02],
          [0.036, 0.036],
        ],
        18,
      );
      g.mat(P, 0xf0ead8, 0.7);
      for (const o of [-0.004, 0.004])
        g.tube(
          Array.from({ length: 25 }, (_, i) => [Math.sin((i / 24) * TAU) * 0.0365, 0.036 + Math.cos((i / 24) * TAU) * 0.0365, o]),
          0.0009,
          3,
        );
    },
    trophy(g) {
      g.mat(P, 0x17181a, 0.3);
      g.bx(0, 0, 0, 0.09, 0.035, 0.09);
      g.mat(M, 0xe2b64a, 0.18, 0.92);
      g.lathe(
        0,
        0,
        [
          [0.03, 0.035],
          [0.012, 0.05],
          [0.01, 0.085],
          [0.022, 0.1],
          [0.044, 0.135],
          [0.052, 0.19],
          [0.048, 0.19],
          [0.04, 0.138],
          [0.001, 0.11],
        ],
        22,
      );
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.05, 0.18, 0],
            [s * 0.085, 0.175, 0],
            [s * 0.08, 0.135, 0],
            [s * 0.04, 0.12, 0],
          ],
          0.005,
          6,
        );
    },
    ironed(g) {
      const C = [0xe8eef4, 0x7fa6c8, 0xf0e6cc, 0xc8d2b8];
      C.forEach((c, i) => {
        g.mat(P, c, 0.85);
        g.box(-0.12 + i * 0.002, i * 0.022, -0.09, 0.12 - i * 0.003, i * 0.022 + 0.02, 0.09);
      });
      g.mat(P, 0xf4f4f0, 0.8);
      g.box(-0.05, 0.088, 0.02, 0.05, 0.0895, 0.07);
    },
    dumbb(g) {
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.0, 0.042, 0));
      g.mat(M, 0xc9cdd0, 0.3, 0.8);
      g.cyl(0, -0.07, 0, 0.013, 0.07, 0.013, 10);
      g.mat(P, 0x232427, 0.6);
      for (const s of [-1, 1]) {
        g.lathe(
          0,
          0,
          [
            [0.001, s * 0.07 - 0.016],
            [0.042, s * 0.07 - 0.016],
            [0.042, s * 0.07 + 0.016],
            [0.001, s * 0.07 + 0.016],
          ],
          14,
        );
        g.lathe(
          0,
          0,
          [
            [0.001, s * 0.1 - 0.012],
            [0.032, s * 0.1 - 0.012],
            [0.032, s * 0.1 + 0.012],
            [0.001, s * 0.1 + 0.012],
          ],
          14,
        );
      }
      g.mtx(null);
      g.pop();
    },
    mouse(g) {
      g.mat(P, 0x2a2b2e, 0.4);
      g.dome(0, 0, 0, 0.032, 0.026, 14, 5, 0.1, 1.7);
      g.mat(P, 0x111214, 0.5);
      g.box(-0.001, 0.024, -0.045, 0.001, 0.027, -0.01);
      g.tube(
        [
          [0, 0.01, -0.05],
          [0.02, 0.006, -0.09],
          [-0.03, 0.004, -0.12],
        ],
        0.0022,
        5,
      );
    },
    ticket(g) {
      g.mat(P, 0xf6e6a8, 0.8);
      g.push();
      g.sub(0, 0, 0, 0.2);
      g.bx(0, 0, 0, 0.15, 0.001, 0.07);
      g.mat(P, 0xc8281c, 0.7);
      g.bx(0, 0.001, -0.026, 0.14, 0.0006, 0.01);
      g.mat(P, 0x2a2420, 0.8);
      for (let i = 0; i < 3; i++) g.bx(-0.02, 0.001, -0.006 + i * 0.013, 0.09, 0.0006, 0.004);
      g.pop();
    },
    passbook(g) {
      g.mat(P, 0x1f4f8a, 0.5);
      g.bx(0, 0, 0, 0.13, 0.008, 0.09);
      g.mat(P, 0xf2c44a, 0.5);
      g.bx(0, 0.008, -0.02, 0.08, 0.0006, 0.014);
      g.bx(0, 0.008, 0.008, 0.05, 0.0006, 0.006);
    },
    satchel(g) {
      g.mat(P, 0x7a6a42, 0.9);
      g.box(-0.13, 0, -0.045, 0.13, 0.19, 0.045);
      g.mat(P, 0x8a7a50, 0.9);
      g.box(-0.133, 0.09, -0.047, 0.133, 0.197, 0.052);
      g.mat(P, 0x4a2f1c, 0.5);
      for (const s of [-1, 1]) g.box(s * 0.07 - 0.012, 0.05, 0.046, s * 0.07 + 0.012, 0.15, 0.056);
      g.mat(M, 0xc9a24a, 0.3, 0.8);
      for (const s of [-1, 1]) g.box(s * 0.07 - 0.015, 0.07, 0.056, s * 0.07 + 0.015, 0.09, 0.06);
      g.mat(P, 0x7a6a42, 0.9);
      g.tube(
        [
          [-0.12, 0.18, 0],
          [-0.1, 0.32, 0],
          [0, 0.37, 0],
          [0.1, 0.32, 0],
          [0.12, 0.18, 0],
        ],
        0.009,
        6,
      );
    },
    trunkb(g) {
      g.mat(M, 0x2f5a7a, 0.4, 0.3);
      g.box(-0.21, 0, -0.13, 0.21, 0.16, 0.13);
      g.mat(M, 0x3a6a8c, 0.4, 0.3);
      g.box(-0.215, 0.16, -0.135, 0.215, 0.2, 0.135);
      g.mat(P, 0xe84a7a, 0.5);
      for (const x of [-0.1, 0, 0.1]) {
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU;
          g.disc(x + Math.sin(a) * 0.022, 0.2005, Math.cos(a) * 0.022, 0.013, 8);
        }
      }
      g.mat(P, 0xf2c44a, 0.5);
      for (const x of [-0.1, 0, 0.1]) g.disc(x, 0.201, 0, 0.01, 8);
      g.mat(M, 0xc9cdd0, 0.3, 0.8);
      g.box(-0.025, 0.12, 0.13, 0.025, 0.18, 0.142);
    },
    pillow(g) {
      g.mat(P, 0xf0ede4, 0.9);
      g.dome(0, 0.045, 0, 0.15, 0.045, 4, 5, 0.55);
      g.lathe(
        0,
        0,
        [
          [0.1, 0.0],
          [0.15, 0.045],
        ],
        4,
      );
      g.mat(P, 0x9ab8d0, 0.9);
    },
    plug(g) {
      g.mat(M, 0xc9cdd0, 0.3, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.007, 0],
          [0.007, 0.018],
          [0.012, 0.02],
          [0.012, 0.03],
          [0.007, 0.032],
        ],
        12,
      );
      g.mat(P, 0xf4f2ec, 0.15);
      g.lathe(
        0,
        0,
        [
          [0.007, 0.032],
          [0.0065, 0.062],
          [0.004, 0.066],
        ],
        12,
      );
      g.mat(M, 0x9a9da0, 0.3, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.004, 0.066],
          [0.0035, 0.076],
          [0.001, 0.077],
        ],
        8,
      );
    },
    oil(g) {
      g.mat(P, 0xc8281c, 0.3);
      g.box(-0.05, 0, -0.03, 0.05, 0.17, 0.03);
      g.box(-0.05, 0.17, -0.03, 0.01, 0.19, 0.03);
      g.mat(P, 0xf2c21a, 0.4);
      g.box(-0.042, 0.04, 0.03, 0.042, 0.12, 0.0312, 'b');
      g.mat(P, 0x17181a, 0.4);
      g.cyl(-0.022, 0.19, 0, 0.014, 0.212, 0.014, 12);
    },
    dupkey(g) {
      g.mat(M, 0xd9ac45, 0.25, 0.85);
      g.tube(
        Array.from({ length: 13 }, (_, i) => [-0.03 + Math.cos((i / 12) * TAU) * 0.013, 0.004, Math.sin((i / 12) * TAU) * 0.013]),
        0.0035,
        6,
      );
      g.box(-0.017, 0.002, -0.003, 0.035, 0.006, 0.003);
      for (const x of [0.014, 0.022, 0.03]) g.box(x, 0.002, 0.003, x + 0.004, 0.006, 0.009);
    },
    gajra(g) {
      g.mat(P, 0xf8f6ec, 0.8);
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 5.4,
          r = 0.058;
        g.dome(Math.sin(a) * r + (i % 2 ? 0.006 : -0.006), 0.004, Math.cos(a) * r, 0.008, 0.011, 6, 2);
      }
      g.mat(P, 0xe8641a, 0.8);
      for (let i = 0; i < 4; i++) {
        const a = 0.6 + i * 1.3;
        g.dome(Math.sin(a) * 0.058, 0.004, Math.cos(a) * 0.058, 0.011, 0.013, 7, 3);
      }
    },
    copies(g) {
      for (let i = 0; i < 7; i++) {
        g.mat(P, 0xf6f5f0, 0.8);
        g.push();
        g.sub(0, i * 0.0016, 0, ((i % 3) - 1) * 0.03);
        g.bx(0, 0, 0, 0.148, 0.0014, 0.21);
        g.pop();
      }
      g.mat(P, 0x2a2a2c, 0.8);
      for (let i = 0; i < 9; i++) g.bx(-0.005, 0.0112, -0.075 + i * 0.018, 0.1, 0.0004, 0.004);
    },
    curd(g) {
      g.mat(P, 0xb5653a, 0.9);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.035, 0],
          [0.055, 0.03],
          [0.056, 0.055],
          [0.046, 0.07],
          [0.05, 0.078],
          [0.044, 0.078],
          [0.042, 0.068],
        ],
        20,
      );
      g.mat(P, 0xf8f4ea, 0.4);
      g.disc(0, 0.068, 0, 0.042, 18);
    },
    shrikhand(g) {
      g.mat(M, 0xc9cdd0, 0.24, 0.88);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.03, 0],
          [0.045, 0.025],
          [0.05, 0.045],
          [0.046, 0.045],
        ],
        20,
      );
      g.mat(P, 0xf6dc7a, 0.4);
      g.dome(0, 0.034, 0, 0.044, 0.02, 16, 4);
      g.mat(P, 0x7fae4a, 0.5);
      for (let i = 0; i < 5; i++) g.bx(Math.sin(i * 1.3) * 0.02, 0.05, Math.cos(i * 1.3) * 0.02, 0.008, 0.003, 0.004);
    },
  });
  const ST = {
    mobile: 'cover charger earph recharge lens battery torch',
    hardware: 'lockb hammer paintpot nails bulb rope torch rod bigbulb',
    copy: 'copies visiting receipts diary pens stamps',
    travel: 'ticket guide newspaper umb trainbook',
    jewel: 'goldset nath kada bangles watchs nokada',
    utensils: 'tiffinb lota kadhai stool gateway',
    toys: 'teddy bhavra kite toycar comic flute',
    sports: 'bat cball hockey trophy runner socks',
    laundry: 'ironed wash gamcha',
    clinic: 'patchup bandage tablets syrup ors',
    gym: 'workout tonic ors gamcha',
    cyber: 'surf copies newspaper chai',
    bank: 'passbook receipts pens',
    fruit: 'coconut fruitplate melon crate coco mosambi',
    dairy: 'milk curd chaas shrikhand aamras falooda',
    cloth: 'dupatta shawl gamcha saree kurta1 pantk',
    garments: 'shirtw shirtb shirtm linen pantd pantk kurta2 kurta1',
    bags: 'satchel trunkb umb umbfix',
    flowers: 'flowers gajra attarme',
    attar: 'attar attarme soap powder hairoil',
    furniture: 'pillow stool frame clockr',
    auto: 'plug oil cbell tyre torch rope battery',
    dryfruit: 'dryfruit kesar chikki farsan nankhatai',
    keys: 'dupkey lockb torch battery',
  };
  for (const k in ST) {
    const i = TRI[k];
    if (!STOCKX[i]) STOCKX[i] = ST[k].split(' ').filter(q => GOODX[q]);
  }
  more(
    HELLOX,
    Object.fromEntries(
      Object.entries({
        mobile: ['Screen gone? Let me see. Oh. Oh no.', 'Full tower here, sir. Only here.'],
        hardware: ['Bolt, nut, washer, or only advice?', 'Everything we have is hard, except the prices. Also those.'],
        copy: ['Both sides? Colour? In how much hurry?', 'The machine is resting. Two minutes.'],
        travel: ['Goa, Pune, or away from here?', 'Window seat is extra. The view is free.'],
        jewel: ['Sit, sit. Water? Tea? Gold?', 'Today’s rate is on the board. Please do not faint.'],
        utensils: ['Knock on it. Hear that? Pure.', 'Sold by weight, like in my grandfather’s time.'],
        toys: ['For how old? For you? No shame.', 'You break it, you play with it.'],
        sports: ['Bat, ball, or excuses?', 'We have trophies for every kind of player.'],
        laundry: ['Starch or no starch? Life is short.', 'Name and number inside the collar, please.'],
        clinic: ['Take a number. You are number one, only.', 'Where does it hurt? And who did it?'],
        gym: ['First day free, second day you cannot walk.', 'No mobile, no mirror selfies. Lift!'],
        cyber: ['Machine number four. The E key is moody.', 'Printing is five rupees. Hope is extra.'],
        bank: ['Form 15, form 16, then form an orderly line.', 'Lunch from one to two. It is always one to two.'],
        fruit: ['Touch, smell, but do not squeeze!', 'Hapus? You came in the right month. Or the wrong one.'],
        dairy: ['Fresh this morning. The buffalo sends regards.', 'Lassi with malai or with more malai?'],
        cloth: ['Feel the fall of this one. Feel it!', 'Two metres twenty for a shirt. For you, two thirty.'],
        garments: ['Trial room is behind the curtain. The curtain is behind the trial.', 'It will shrink a little. So will you.'],
        bags: ['Lifetime guarantee. The life of the bag.', 'Zip also we repair.'],
        flowers: ['For a wedding, or for sorry?', 'Smell! Still talking to the garden.'],
        attar: ['Give me your wrist. Now wait one minute.', 'Rose, oud, or first rain on dry earth?'],
        furniture: ['Sit on it. Jump on it. Buy it.', 'Delivery is by handcart. It will arrive.'],
        auto: ['For which model? Aha. For that, a prayer.', 'Genuine part. From a genuine car.'],
        dryfruit: ['One almond for tasting. One!', 'Good for the brain. You look like you use yours.'],
        keys: ['Locked out? Sit. Everybody sits here once.', 'Only for your own lock, bhau. I ask for proof.'],
      }).map(([k, v]) => [TRI[k], v]),
    ),
  );
  for (const k of ['garments', 'mobile', 'fruit', 'dairy', 'gym', 'flowers']) LATE.add(TRI[k]);
  for (const k of ['bank', 'copy', 'travel', 'jewel', 'utensils', 'toys', 'sports', 'furniture', 'auto', 'cloth', 'clinic', 'bags'])
    EARLY.add(TRI[k]);
}
