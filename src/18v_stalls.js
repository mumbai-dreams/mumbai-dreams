/* ============================================================
   18v  THE STREET SELLS TOO: every stall and every mat of the street plan (11d) with somebody behind it is a shop, with its own goods, prices, words and
        regulars, on the same panel and in the same account book as the shops with a door. What he buys to eat he eats on the spot: six pani puris
        one after the other, a sandwich in five colours, a roasted cob that gets barer from the top
   ============================================================ */
/* ---------- small models: the picture on the panel and the thing in his hand ---------- */
/* a three-cornered slice lying flat, its point towards +z, made of narrow columns so that teeth leave round marks. c2: every other column in a second colour (the bars of a grill) */
const wedgeS = (g, w, L, y0, y1, c, c2, ro = 0.85) => {
  const n = 18,
    z0 = -L * 0.42,
    Z = x => z0 + L * Math.max(0, 1 - Math.abs(x) / w);
  for (let i = 0; i < n; i++) {
    const a = -w + (2 * w * i) / n,
      b = -w + (2 * w * (i + 1)) / n,
      A = Z(a),
      B = Z(b);
    g.mat(K.plain, c2 !== undefined && i % 3 === 1 ? c2 : c, ro);
    g.quad([a, y1, A], [b, y1, B], [b, y1, z0], [a, y1, z0]);
    g.quad([b, y0, B], [a, y0, A], [a, y0, z0], [b, y0, z0]);
    g.quad([a, y0, A], [b, y0, B], [b, y1, B], [a, y1, A]);
    g.quad([b, y0, z0], [a, y0, z0], [a, y1, z0], [b, y1, z0]);
  }
};
/* the layers from below: thickness, how far it peeps out, colour */
const SANDW = [
  [0.0105, 1, 0],
  [0.0014, 1.05, 0x3f7a2c],
  [0.004, 1.02, 0xe6cf7a],
  [0.0026, 1.04, 0x8a2350],
  [0.0026, 1.05, 0xb9d08a],
  [0.0032, 1.03, 0xc8351f],
  [0.0012, 1.04, 0x3f7a2c],
  [0.0105, 1, 0],
];
const sandwS = (g, toast, P, y = -0.018, w = 0.05, L = 0.084) => {
  for (const [h, k, c] of SANDW) {
    const b = c || (toast ? 0xcf9444 : 0xf3ead4);
    P && P(c ? '#' + c.toString(16).padStart(6, '0') : '#f8f0dc');
    wedgeS(g, w * k, L * k, y, y + h, b, !c && toast ? 0x7a4a1e : undefined, c ? 0.45 : 0.9);
    y += h;
  }
  P && P(null);
  /* the crust along the back */ g.mat(K.plain, toast ? 0x7a4a1e : 0xb9783a, 0.8);
  for (const q of [y - 0.0105, y - 0.036]) g.box(-w, q - 0.0002, -L * 0.42 - 0.003, w, q + 0.0107, -L * 0.42 + 0.0005);
};
/* corn: the cob, the kernels that are still on it (zc = how far they reach), the husk folded back to hold it by. Grip at 0, point towards +z */
const cobS = (g, zc, z0 = 0.022, z1 = 0.15) => {
  const R = z => 0.0185 * Math.pow(1 - 0.55 * Math.pow(sat((z - z0) / (z1 - z0)), 2.2), 0.8),
    n = 13,
    m = 21,
    rnd = RNG(41);
  g.push();
  g.mtx(new THREE.Matrix4().makeRotationX(PI / 2));
  /* y becomes z */ g.mat(K.plain, 0xe3d2a2, 0.9);
  g.lathe(
    0,
    0,
    [
      [0.0006, z0 - 0.004],
      [R(z0) * 0.8, z0],
      [R(lerp(z0, z1, 0.4)) * 0.8, lerp(z0, z1, 0.4)],
      [R(lerp(z0, z1, 0.75)) * 0.8, lerp(z0, z1, 0.75)],
      [0.004, z1 - 0.002],
      [0.0004, z1],
    ],
    12,
  );
  g.mtx(null);
  g.pop();
  for (let i = 0; i < m; i++) {
    const a = lerp(z0, z1 - 0.004, i / m),
      b = lerp(z0, z1 - 0.004, (i + 0.9) / m);
    for (let j = 0; j < n; j++) {
      const q = rnd(),
        char = Math.sin(j * 0.95 + 1.2) * 0.5 + Math.sin(i * 0.7) * 0.25 + q * 0.5;
      if ((a + b) / 2 > zc) continue;
      const t0 = ((j + 0.06) / n) * TAU,
        t1 = ((j + 0.94) / n) * TAU,
        tm = (t0 + t1) / 2,
        r0 = R((a + b) / 2) * 0.78,
        r1 = R((a + b) / 2) * 1.12,
        P = (r, t, z) => [Math.sin(t) * r, Math.cos(t) * r, z],
        u = 0.22,
        v = (b - a) * 0.22;
      g.mat(K.plain, char > 0.74 ? 0x2c1c0e : char > 0.46 ? 0x9a6220 : q > 0.5 ? 0xf0be3a : 0xe6ac2a, 0.38);
      const A = P(r0, t0, a),
        B = P(r0, t1, a),
        C = P(r0, t1, b),
        D = P(r0, t0, b),
        k = (t1 - t0) * u,
        a_ = P(r1, t0 + k, a + v),
        b_ = P(r1, t1 - k, a + v),
        c_ = P(r1, t1 - k, b - v),
        d_ = P(r1, t0 + k, b - v);
      g.quad(d_, c_, b_, a_);
      g.quad(a_, b_, B, A);
      g.quad(c_, d_, D, C);
      g.quad(d_, a_, A, D);
      g.quad(b_, c_, C, B);
    }
  }
  for (let j = 0; j < 7; j++) {
    const t = (j / 7) * TAU + 0.2,
      s = Math.sin(t),
      c = Math.cos(t),
      l = 0.085 + 0.02 * (j % 3),
      w = 0.011;
    g.mat(K.plain, j % 2 ? 0xb9b86a : 0x9aa653, 0.8);
    const E = (r, z, o) => [s * r + c * o, c * r - s * o, z],
      L = [
        [0.013, 0.026, 0.8],
        [0.024, 0.006, 1],
        [0.021, -0.022, 0.9],
        [0.016, -l * 0.72, 0.6],
        [0.014, -l, 0.08],
      ];
    for (let k = 0; k < 4; k++) {
      const [r, z, f] = L[k],
        [r2, z2, f2] = L[k + 1];
      g.quad(E(r, z, -w * f), E(r, z, w * f), E(r2, z2, w * f2), E(r2, z2, -w * f2));
      g.quad(E(r2, z2, -w * f2), E(r2, z2, w * f2), E(r, z, w * f), E(r, z, -w * f));
    }
  }
};
const cobZ = s => 0.152 - (s / 6) * 0.118;
{
  const P = K.plain,
    leafB = (g, r = 0.076, h = 0.026) => {
      /* a bowl pressed out of dry leaves */ g.mat(K.grass, 0x97924e, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.002],
          [r * 0.62, 0.002],
          [r * 0.9, h * 0.5],
          [r, h],
          [r * 0.985, h + 0.0015],
          [r * 0.86, h * 0.56],
          [r * 0.55, 0.0055],
          [0.001, 0.0055],
        ],
        22,
      );
    };
  /* shell and filling meet in the same ring of corners: then a mouthful takes the whole puri */
  const puri = (g, x, z, y, r) => {
    const n = 14,
      h = r * 1.55,
      o = r * 0.5,
      t = y + h * 0.94;
    g.mat(P, 0xdba650, 0.5);
    g.lathe(
      x,
      z,
      [
        [0.001, y],
        [r * 0.55, y + h * 0.05],
        [r * 0.92, y + h * 0.27],
        [r, y + h * 0.5],
        [r * 0.9, y + h * 0.76],
        [o, t],
      ],
      n,
    );
    g.mat(P, 0x55702a, 0.12);
    g.lathe(
      x,
      z,
      [
        [o, t],
        [o * 0.75, t - h * 0.13],
        [0.001, t - h * 0.15],
      ],
      n,
    );
  };
  const papdi = (g, x, z, y, r) => {
    const n = 16;
    g.mat(P, 0xdca854, 0.6);
    g.lathe(
      x,
      z,
      [
        [0.001, y],
        [r * 0.9, y],
        [r, y + 0.002],
        [r * 0.74, y + 0.0045],
      ],
      n,
    );
    g.mat(P, 0x4c7a2a, 0.3);
    g.lathe(
      x,
      z,
      [
        [r * 0.74, y + 0.0045],
        [r * 0.6, y + 0.0085],
      ],
      n,
    );
    g.mat(P, 0xf0c23c, 0.8);
    g.lathe(
      x,
      z,
      [
        [r * 0.6, y + 0.0085],
        [r * 0.44, y + 0.0125],
        [r * 0.22, y + 0.014],
      ],
      n,
    );
    g.mat(P, 0x9a2c18, 0.3);
    g.lathe(
      x,
      z,
      [
        [r * 0.22, y + 0.014],
        [0.001, y + 0.015],
      ],
      n,
    );
  };
  Object.assign(WARE, {
    panipuri(g) {
      leafB(g, 0.078);
      for (const [x, z] of [
        [-0.036, -0.022],
        [0.001, -0.026],
        [0.037, -0.021],
        [-0.035, 0.023],
        [0.002, 0.021],
        [0.038, 0.024],
      ])
        puri(g, x, z, 0.006, 0.0205);
    },
    sevpuri(g) {
      g.mat(P, 0xd8d2c0, 0.9);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.001],
          [0.08, 0.001],
          [0.09, 0.009],
          [0.088, 0.01],
          [0.078, 0.0035],
          [0.001, 0.0035],
        ],
        26,
      );
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.3;
        papdi(g, Math.sin(a) * 0.049, Math.cos(a) * 0.049, 0.004, 0.026);
      }
      papdi(g, 0, 0, 0.012, 0.026);
    },
    bhel(g) {
      leafB(g, 0.07, 0.032);
      g.mat(P, 0xd9c08a, 0.85);
      g.dome(0, 0.006, 0, 0.054, 0.026, 16, 5);
      const R = RNG(6),
        C = [0xf4ead2, 0xf4ead2, 0xf4ead2, 0xe6d3a4, 0xf2c640, 0xf2c640, 0xd8b04a, 0x4f8a30, 0xb4708a, 0xc83a22];
      for (let i = 0; i < 74; i++) {
        const a = i * 2.4,
          r = Math.sqrt((i + 0.5) / 74) * 0.052,
          y = 0.0045 + 0.026 * Math.sqrt(1 - (r / 0.0545) ** 2) + R() * 0.002,
          c = R.p(C),
          x = Math.sin(a) * r,
          z = Math.cos(a) * r;
        g.mat(P, c, 0.7);
        if (c === 0xf2c640)
          g.tube(
            [
              [x, y, z],
              [x + R.r(-0.01, 0.01), y + 0.005, z + R.r(-0.01, 0.01)],
              [x + R.r(-0.014, 0.014), y + 0.002, z + R.r(-0.014, 0.014)],
            ],
            0.0011,
            4,
          );
        else if (c === 0x4f8a30) g.bx(x, y + 0.003, z, 0.008, 0.0008, 0.006);
        else g.ball(x, y + 0.001, z, R.r(0.0042, 0.006), R.r(0.0036, 0.0046), 6, 3);
      }
    },
    sandw(g) {
      g.mat(P, 0xd8d2c0, 0.9);
      g.box(-0.095, 0, -0.075, 0.095, 0.002, 0.075);
      for (const [x, z, t] of [
        [-0.04, 0.004, 0.35],
        [0.046, -0.006, PI + 0.25],
      ]) {
        g.push();
        g.sub(x, 0, z, t);
        sandwS(g, 0, null, 0.003);
        g.pop();
      }
    },
    toastw(g) {
      g.mat(P, 0xd8d2c0, 0.9);
      g.box(-0.095, 0, -0.075, 0.095, 0.002, 0.075);
      for (const [x, z, t] of [
        [-0.04, 0.004, 0.35],
        [0.046, -0.006, PI + 0.25],
      ]) {
        g.push();
        g.sub(x, 0, z, t);
        sandwS(g, 1, null, 0.003);
        g.pop();
      }
      g.mat(P, 0xc22a18, 0.25);
      g.dome(0.004, 0.002, 0.058, 0.016, 0.006, 12, 3);
    },
    bhutta(g) {
      g.push();
      g.sub(-0.055, 0.022, 0, PI / 2 + 0.12);
      cobS(g, cobZ(0));
      g.pop();
    },
    singdana(g) {
      /* a page of the newspaper rolled into a cone */ g.push();
      g.mtx(new THREE.Matrix4().makeRotationZ(0.1));
      g.mat(P, 0xd6cfba, 0.95);
      g.lathe(
        0,
        0,
        [
          [0.004, 0.002],
          [0.034, 0.118],
          [0.0335, 0.1185],
          [0.026, 0.092],
        ],
        18,
      );
      g.mat(P, 0x6a675e, 0.95);
      for (let i = 0; i < 6; i++)
        g.lathe(
          0,
          0,
          [
            [0.0106 + i * 0.0032, 0.026 + i * 0.0124],
            [0.0116 + i * 0.0032, 0.03 + i * 0.0124],
          ],
          6,
          -0.7,
          0.8,
        );
      const R = RNG(12);
      for (let i = 0; i < 26; i++) {
        const a = R() * TAU,
          r = Math.sqrt(R()) * 0.025;
        g.mat(P, R.p([0xb87a4a, 0xa8683a, 0xc98d58]), 0.6);
        g.ball(Math.sin(a) * r * 1.12, 0.106 + (1 - r / 0.026) * 0.016 + R() * 0.004, Math.cos(a) * r * 1.12, 0.0068, 0.0056, 7, 3);
      }
      g.mtx(null);
      g.pop();
    },
    sabzi(g) {
      /* the week in a cotton bag */ g.mat(K.canvas, 0xd9cfb4, 0.95);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.08, 0],
          [0.092, 0.035],
          [0.088, 0.085],
          [0.08, 0.112],
          [0.076, 0.11],
          [0.08, 0.08],
        ],
        9,
        0.2,
        TAU + 0.2,
        true,
        0.72,
      );
      g.tube(
        [
          [-0.06, 0.108, 0.03],
          [-0.055, 0.185, 0.012],
          [0.0, 0.205, 0],
          [0.055, 0.185, 0.012],
          [0.06, 0.108, 0.03],
        ],
        0.0055,
        6,
      );
      for (const [x, y, z, r, c] of [
        [-0.036, 0.098, 0.008, 0.03, 0xd23a22],
        [0.02, 0.1, 0.024, 0.029, 0xc8321e],
        [0.04, 0.096, -0.018, 0.027, 0xd8a24a],
        [-0.01, 0.104, -0.022, 0.026, 0xb8577a],
      ]) {
        g.mat(P, c, 0.25);
        g.ball(x, y, z, r, r * 0.92, 14, 6);
      }
      g.mat(P, 0x4a2350, 0.2);
      g.tube(
        [
          [0.052, 0.1, 0.01],
          [0.07, 0.15, 0.0],
          [0.074, 0.185, -0.01],
        ],
        0.017,
        9,
        0.01,
      );
      const R = RNG(8);
      for (let i = 0; i < 22; i++) {
        const a = R() * TAU,
          r = R() * 0.026;
        g.mat(K.leaf ?? P, R.b(0.5) ? 0x3f7f2a : 0x5a9a38, 0.7);
        g.tube(
          [
            [-0.055 + r * 0.2, 0.1, -0.012],
            [-0.062 + Math.sin(a) * r, 0.165 + R() * 0.03, -0.012 + Math.cos(a) * r],
          ],
          0.0014,
          4,
          0.0036,
        );
      }
    },
  });
  /* in the hand */
  Object.assign(HANDF, {
    sandw(g, Q) {
      sandwS(g, 0, Q);
    },
    toastw(g, Q) {
      sandwS(g, 1, Q);
    },
    corn(g, Q, s) {
      Q(null);
      cobS(g, cobZ(s));
    },
  });
  HANDF.corn.at = s => cobZ(s) - 0.006;
  Object.assign(EATS, {
    sandw: { g: 'sandw', n: 5, left: 'paper', cr: '#efe4c8' },
    toastw: { g: 'toastw', n: 5, hot: 1, left: 'paper', cr: '#c98a3e' },
    bhutta: { g: 'corn', n: 6, hot: 1, left: 'cob', cr: '#f0be3a' },
    singdana: { g: 'bits', n: 5, left: 'paper', cr: '#b87a4a' },
    panipuri: { w: 'dish', n: 6, left: 'leaf' },
    sevpuri: { w: 'dish', n: 6, left: 'leaf' },
    bhel: { w: 'dish', n: 6, left: 'leaf' },
  });
  Object.assign(MORSEL, { panipuri: '#dba650', sevpuri: '#e8b848', bhel: '#ecdcb0' });
}
/* ---------- goods the shops with a door did not have ---------- */
Object.assign(GOODX, {
  panipuri: ['Pani puri, a round of six', 30, 'panipuri', eat_(18, 80), 'One after the other, no talking in between. He counts, you cry.'],
  sevpuri: ['Sev puri', 40, 'sevpuri', eat_(26, 60), 'Everything at once, and then the crunch.'],
  bhel: ['Bhel puri', 35, 'bhel', eat_(30, 60), 'Eat fast. In four minutes it is soup.'],
  sandw: ['Bombay sandwich', 40, 'sandw', eat_(34, 60), 'Beetroot, potato, cucumber, tomato, and a green chutney with opinions.'],
  toastw: ['Masala toast', 60, 'toastw', eat_(46, 80), 'Pressed over coals until it gives in.'],
  bhutta: ['Roasted corn', 25, 'bhutta', eat_(24, 60), 'Lime, salt, chilli. Tastes best when the sky is dark.'],
  singdana: ['Paper cone of peanuts', 15, 'singdana', eat_(12, 40), 'Still warm from the sand.'],
  sabzi: ['Bag of vegetables', 45, 'sabzi', bag_('sabzi'), 'For the pot at home. Coriander on top is free, that is the law.'],
});
BAGIT.sabzi = { n: 'Bag of vegetables', w: 'sabzi', home: 1 };
/* ---------- the trades of the street: name, in Marathi, goods (the first five are always there), what the seller says ---------- */
const VENDT = {
  vada: [
    'Vada pav stall',
    'गरम वडापाव',
    'vada schez samosa bhaji cutlet soda',
    [
      'Two vada pav? Three? Say three.',
      'Straight from the oil. Blow first, bite later.',
      'Dry chutney, wet chutney, or a short life with both?',
    ],
  ],
  pani: [
    'Pani puri and bhel',
    'पाणीपुरी',
    'panipuri sevpuri bhel soda',
    ['Spicy, medium, or for beginners?', 'Stand here, open wide, no talking.', 'The water is made fresh. The tears also.'],
  ],
  sand: [
    'Sandwich stall',
    'सँडविच',
    'sandw toastw cutlet coldcoffee soda',
    ['Plain, toast, or toast with everything?', 'Butter on both sides. We are not a hospital.', 'I cut it in four. You eat it in three.'],
  ],
  juice: [
    'Sugarcane juice',
    'उसाचा रस',
    'cane mosambi melon kokum fruitplate chaas',
    ['Lime and ginger inside? Of course inside.', 'The bell means it is fresh. Listen to the bell.', 'Full glass, no ice, no questions.'],
  ],
  corn: [
    'Roasted corn',
    'मक्याचं कणीस',
    'bhutta singdana',
    [
      'Choose your cob. Not that one, that one is mine.',
      'More lime? There is always more lime.',
      'When it rains I sell double. Look at the sky.',
    ],
  ],
  paan: [
    'Paan stall',
    'पानाची टपरी',
    'paan2 paan1 elaichi saunf matches newspaper',
    ['The usual leaf for the usual man.', 'Meetha, sada, or life story?', 'News is free with every paan.'],
  ],
  tap: [
    'Tea stall',
    'चहाची टपरी',
    'chai masalachai bunmaska khari1 creamroll biscuit',
    ['Cutting or full? Full is only two cuttings.', 'Glass is hot. Hold it like a secret.', 'Sit on the kerb, that is first class.'],
  ],
  mat0: [
    'Fresh vegetables',
    'ताजी भाजी',
    'sabzi coconut fruitplate haldi goda pickle',
    ['From Vashi this morning. From the ground yesterday.', 'Touch, touch. Do not squeeze.', 'Coriander is free. Do not tell the others.'],
  ],
  mat1: [
    'Shirts on the pavement',
    'स्वस्त कपडे',
    'shirtw shirtb shirtm shirtg pantd pantk kurta2 gamcha',
    ['Export quality! Exported from that shop there.', 'Large is medium, medium is hope.', 'Try it on. The street is the mirror.'],
  ],
  mat2: [
    'Slippers and shoes',
    'चपला',
    'hawai kolhapuri canvas polish socks',
    [
      'Left one, right one, both same price.',
      'Walk ten steps. Come back also ten steps.',
      'These have never lost a race. They have never run one.',
    ],
  ],
  mat3: [
    'Old books',
    'जुनी पुस्तकं',
    'pulp comic history filmbook trainbook guide novelg newspaper',
    [
      'Every book here has already been loved once.',
      'The one you want is at the bottom. It is always at the bottom.',
      'Reading is free up to page four.',
    ],
  ],
  mat4: [
    'Phone covers',
    'मोबाईल कव्हर',
    'cover earph charger battery torch',
    ['Your model? I have nearly your model.', 'Original. Look, it says original.', 'It fits. Press harder.'],
  ],
  mat5: [
    'Pots and pans',
    'भांडी',
    'lota kadhai tiffinb stool',
    [
      'Knock on it. Hear that? That is steel.',
      'Old pots taken in exchange, old husbands not.',
      'By weight, like gold. Not price like gold.',
    ],
  ],
  mat6: [
    'Bangles and earrings',
    'बांगड्या',
    'bangles lac bindi nath gajra kada',
    ['For sister? For wife? For peace?', 'Glass from Firozabad. Careful, it sings.', 'Take two dozen, one always breaks from joy.'],
  ],
  mat7: [
    'Tops, kites and toys',
    'खेळणी',
    'bhavra kite toycar teddy flute cball',
    ['For how old? For you? No shame.', 'Wind it up. Not so much!', 'Guaranteed until the corner.'],
  ],
  mat8: [
    'Umbrellas',
    'छत्र्या',
    'umb umb2 umbfix gamcha',
    ['Clear sky? That is what they all said.', 'Opens with one hand. Closes with a prayer.', 'Rain is my marketing department.'],
  ],
};
for (const k in VENDT) HELLOX['st_' + k] = VENDT[k][3];
/* ---------- which stall he stands at ---------- */
const VENDS = { near: null, t: 0, tea: 0 };
/* the older tea stalls of the map are not in the street plan: they get a record of the same kind the first time he comes by */
function teaOf(t) {
  const o =
    t.o ||
    t.o2 ||
    (t.o2 = {
      k: 'tap',
      i: 0,
      x: t.x,
      z: t.z,
      yaw: t.yaw,
      hw: 1.05,
      hd: 0.55,
      sd: Math.floor(hash(t.x * 3.7 + t.z * 1.3) * 1e9) + 1,
      p: null,
    });
  if (!t.o && (!o.p || o.p.gone || hyp(o.p.x - t.x, o.p.z - t.z) > 2.4)) {
    o.p = null;
    for (const p of PEDS)
      if ((p.role === 'chaiwala' || (p.o && p.o.role === 'chaiwala')) && !p.gone && hyp(p.x - t.x, p.z - t.z) < 2.4) {
        o.p = p;
        break;
      }
  }
  return o;
}
const stallMan = o => {
  const p = o.p;
  return p && !p.gone && p.st !== 'down' && p.mode !== 'flee' && !p.foe ? p : null;
};
function stallAt(x, z) {
  let b = null,
    bd = 1.4;
  const look = o => {
    const dx = x - o.x,
      dz = z - o.z;
    if (dx > 3.6 || dx < -3.6 || dz > 3.6 || dz < -3.6) return;
    const c = Math.cos(o.yaw),
      s = Math.sin(o.yaw),
      u = dx * c - dz * s,
      v = dx * s + dz * c,
      a = Math.max(0, Math.abs(u) - o.hw),
      e = v > o.hd ? v - o.hd : v < -o.hd ? 0.9 - o.hd - v : 0,
      d = Math.sqrt(a * a + e * e);
    if (d < bd && stallMan(o) && VENDT[stallKey(o)]) {
      bd = d;
      b = o;
    }
  };
  for (const o of STREETSELL.L) if (o.p && stallOpen(o)) look(o);
  if (!b) for (const t of TAPRIS) if (!t.o && Math.abs(t.x - x) < 3.6 && Math.abs(t.z - z) < 3.6) look(teaOf(t));
  return b;
}
/* the same kind of record as for a shop with a door (18c), so that panel, prices, regulars and book need not know the difference */
function stallShop(o) {
  const K = stallKey(o),
    T = VENDT[K],
    p = stallMan(o);
  let s = o.shop;
  if (!s) {
    const c = Math.cos(o.yaw),
      n = Math.sin(o.yaw),
      h = i => hash((o.sd % 99991) + i * 977 + 5);
    s = o.shop = {
      stall: o,
      k: 0,
      id: 's' + o.sd,
      kk: -1,
      board: 'st_' + K,
      name: T[0],
      dev: T[1],
      sub: '',
      x: o.x + n * o.hd,
      z: o.z + c * o.hd,
      yaw: o.yaw,
      bw: o.hw * 2,
      top: 2.2,
      painted: false,
      h,
      f: { c, s: n, yaw: o.yaw, x: o.x + n * o.hd, z: o.z + c * o.hd },
    };
    const q = K === 'mat1' ? 0.52 + h(8) * 0.14 : 0.78 + h(8) * 0.22;
    s.stock = T[2]
      .split(' ')
      .filter(id => GOODX[id] && usable(id))
      .map(id => [id, priceAt(GOODX[id][1], q)]);
  }
  if (p && s.pp !== p) {
    s.pp = p;
    const f = p.o && p.o.k === 'f',
      m = typeof MINDS !== 'undefined' && MINDS.of ? MINDS.of(p) : null;
    s.who = ((m && m.nm) || KNAMES[Math.floor(s.h(4) * KNAMES.length)]) + (f ? ' tai' : ' bhau');
  }
  return s;
}
const stallOpenPanel = o => {
  if (!stallMan(o)) {
    UI.toast('Nobody is behind the stall just now');
    return;
  }
  shopOpen(stallShop(o));
};
if (typeof STREETSELL !== 'undefined' && typeof RASTA !== 'undefined') {
  HOOK.sim.push(dt => {
    if ((VENDS.t -= dt) > 0) return;
    VENDS.t = 0.14;
    VENDS.near = PL.on || PL.dead || PL.sea || PL.air || LIFE.pose || PL.y > 1.2 ? null : stallAt(PL.x, PL.z);
  });
  /* a stall goes before the shop behind his back, not before a mission or somebody who has something to say */
  const fa = findAction;
  findAction = function () {
    fa();
    const o = VENDS.near;
    if (
      !o ||
      PANEL.on ||
      PL.on ||
      PL.dead ||
      PL.sea ||
      LIFE.pose ||
      LIFE.eat ||
      GAME.lock > 0 ||
      GAME.war ||
      PL.fightT > 0 ||
      HOME.at ||
      !stallMan(o)
    )
      return;
    const a = GAME.act,
      K = stallKey(o);
    if (K === 'tap' && a && /^Cutting chai/.test(a.txt)) {
      /* one press for the usual glass, in his own hand; the second key asks what else there is */ GAME.act = {
        txt: a.txt,
        fn: () => {
          if (PL.busy > 0) return;
          const q = deal('Cutting chai', 10, () => {
            eatNow('chai');
            feed(40, 100);
          });
          if (!q.ok && q.why === 'money') UI.toast('Not enough money');
        },
      };
      if (!BZ.alt) BZ.alt = { txt: 'What else is there?', fn: () => stallOpenPanel(o) };
      return;
    }
    if (a && !a.shop && !/^(Pick up|Sit down|Eat|Drink)/.test(a.txt)) return;
    const t = Math.atan2(o.x - PL.x, o.z - PL.z),
      at = Math.cos(wrapA(PL.yaw - t));
    if (a && a.shop && at < Math.cos(wrapA(PL.yaw - (a.shop.yaw + PI)))) return;
    if (!a && at < -0.35) return;
    if (a && !a.shop && !BZ.alt) BZ.alt = a;
    else if (a && a.shop) BZ.alt = null;
    GAME.act = { txt: stallShop(o).name, fn: () => stallOpenPanel(o), shop: stallShop(o) };
  };
}
