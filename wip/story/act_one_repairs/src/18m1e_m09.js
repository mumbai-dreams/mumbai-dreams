/* ============================================================
   18m1e  M09 "THE EMPTY CHAIR": the lane tells him who his father was in the last weeks. Five people, each of them talks while the hands do something else: hold the lamp, leaf through eleven letters,
          pull a handcart, put two stands under a car, shell peas. Then white and yellow slips against the lamp, and in the evening a chair in which nobody has sat since 1986
          M9.slip(g, w, h, i, yellow) paints slip i (0 to 3), for whoever wants to show one
   ============================================================ */
const M9 = { c: null, T: 450 };
const m9At = (u, v) => GRJ.w(u, v),
  m9P = (u, y, v) => GRJ.p(u, y, v),
  m9V = (e, h, m) => [e, h, m][SUBS.li || 0];

/* ============================================================ things made for this day ============================================================ */
/* the lamp on the bench, in the frame of the garage: where the screwdriver goes, one after the other */
const M9LAMP = {
  at: [8.52, 0.9, -6.72],
  pts: [
    [-0.1, 0.335, 0],
    [0, 0.05, 0.06],
    [0, 0.2, 0],
    [0.02, 0.06, 0.23],
    [-0.07, 0.02, -0.11],
    [-0.1, 0.335, 0],
    [0.03, 0.04, -0.03],
  ],
};
/* a stand on three legs, its pin in the third hole */
function m9Stand(g, x = 0) {
  const pl = K.plain,
    mt = K.metal;
  g.mat(K.paint ?? pl, 0xa92318, 0.45, 0.2);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5,
      dx = Math.sin(a),
      dz = Math.cos(a);
    g.tube(
      [
        [x + dx * 0.025, 0.23, dz * 0.025],
        [x + dx * 0.125, 0.01, dz * 0.125],
      ],
      0.012,
      6,
    );
    g.mat(mt, 0x7a1a12, 0.5, 0.5);
    g.box(x + dx * 0.125 - 0.024, 0, dz * 0.125 - 0.024, x + dx * 0.125 + 0.024, 0.008, dz * 0.125 + 0.024);
    g.mat(K.paint ?? pl, 0xa92318, 0.45, 0.2);
  }
  g.lathe(
    x,
    0,
    [
      [0.022, 0.1],
      [0.026, 0.1],
      [0.026, 0.25],
      [0.02, 0.25],
    ],
    12,
  );
  g.mat(mt, 0xb4b8bb, 0.35, 0.85);
  g.tube(
    [
      [x, 0.12, 0],
      [x, 0.315, 0],
    ],
    0.014,
    8,
  );
  g.box(x - 0.045, 0.315, -0.022, x + 0.045, 0.325, 0.022);
  g.box(x - 0.045, 0.325, -0.022, x - 0.032, 0.345, 0.022);
  g.box(x + 0.032, 0.325, -0.022, x + 0.045, 0.345, 0.022);
  g.mat(mt, 0xd2d5d8, 0.25, 0.9);
  g.tube(
    [
      [x - 0.045, 0.215, 0],
      [x + 0.05, 0.215, 0],
    ],
    0.0045,
    5,
  );
}
HOOK.load.push(() => {
  const pl = K.plain,
    mt = K.metal,
    wd = K.timber ?? K.wood,
    mesh = f => {
      const g = new GB(6000);
      g.at(0, 0, 0, 0);
      f(g);
      const m = new THREE.Mesh(g.geo(), MAT.kit);
      m.castShadow = m.receiveShadow = true;
      m.visible = false;
      m.layers.set(LAYER_DYN);
      scene.add(m);
      return m;
    };
  /* four school desks with a bench each, worn by three generations of elbows, and a board on an easel. u, v = where the pupil sits; he looks away from the lane */
  const desk = (g, u, v, open) => {
    g.mat(mt, 0x39443f, 0.55, 0.6);
    for (const s of [-0.44, 0.44]) {
      g.tube(
        [
          [u + s, 0, v + 0.12],
          [u + s, 0.4, v + 0.1],
        ],
        0.016,
        6,
      );
      g.tube(
        [
          [u + s, 0, v - 0.6],
          [u + s, 0.55, v - 0.52],
        ],
        0.016,
        6,
      );
      g.tube(
        [
          [u + s, 0.02, v + 0.16],
          [u + s, 0.02, v - 0.66],
        ],
        0.014,
        6,
      );
      g.tube(
        [
          [u + s, 0.22, v + 0.11],
          [u + s, 0.3, v - 0.56],
        ],
        0.01,
        5,
      );
    }
    g.mat(wd, 0x7d5836, 0.45);
    g.box(u - 0.5, 0.4, v - 0.15, u + 0.5, 0.432, v + 0.15, '');
    g.mat(wd, 0x6f4c2e, 0.5);
    g.box(u - 0.5, 0.54, v - 0.68, u + 0.5, 0.56, v - 0.26, '');
    g.box(u - 0.5, 0.54, v - 0.68, u - 0.48, 0.735, v - 0.26);
    g.box(u + 0.48, 0.54, v - 0.68, u + 0.5, 0.735, v - 0.26);
    g.box(u - 0.5, 0.54, v - 0.28, u + 0.5, 0.662, v - 0.26);
    g.box(u - 0.5, 0.54, v - 0.68, u + 0.5, 0.74, v - 0.66);
    g.mat(wd, 0x7d5836, 0.4);
    g.box(u - 0.5, 0.735, v - 0.7, u + 0.5, 0.752, v - 0.6, '');
    if (!open) {
      g.quad([u - 0.5, 0.667, v - 0.245], [u + 0.5, 0.667, v - 0.245], [u + 0.5, 0.745, v - 0.6], [u - 0.5, 0.745, v - 0.6]);
      g.quad([u - 0.5, 0.65, v - 0.245], [u + 0.5, 0.65, v - 0.245], [u + 0.5, 0.667, v - 0.245], [u - 0.5, 0.667, v - 0.245]);
    }
    g.mat(pl, 0x1a1c22, 0.3);
    g.disc(u + 0.36, 0.7525, v - 0.65, 0.022, 12);
  };
  M9.SEAT = [
    [-8.5, -3.3],
    [-6.9, -3.3],
    [-8.5, -1.8],
    [-6.9, -1.8],
  ];
  M9.school = mesh(g => {
    M9.SEAT.forEach(([u, v], i) => desk(g, u, v, i === 3));
    g.mat(wd, 0x6f4c2e, 0.5);
    for (const s of [-1, 1]) {
      g.tube(
        [
          [-7.7 + s * 0.62, 0, -5.55],
          [-7.7 + s * 0.4, 2.02, -5.78],
        ],
        0.02,
        6,
      );
    }
    g.tube(
      [
        [-7.7, 0, -6.15],
        [-7.7, 1.98, -5.8],
      ],
      0.02,
      6,
    );
    g.box(-8.36, 0.92, -5.72, -7.04, 0.945, -5.58, '');
    g.box(-8.47, 0.945, -5.735, -6.93, 1.985, -5.715);
    g.mat(pl, 0xf2efe6, 0.9);
    for (let i = 0; i < 4; i++) g.box(-8.2 + i * 0.09, 0.945, -5.66, -8.14 + i * 0.09, 0.957, -5.648);
    g.mat(K.cotton ?? pl, 0x8a7f9a, 0.9);
    g.box(-7.4, 0.945, -5.69, -7.27, 0.975, -5.62);
  });
  M9.lid = mesh(g => {
    g.mat(wd, 0x7d5836, 0.4);
    g.quad([-0.5, 0.003, 0.352], [0.5, 0.003, 0.352], [0.5, 0.003, 0], [-0.5, 0.003, 0]);
    g.mat(wd, 0x8a6a4a, 0.6);
    g.quad([-0.5, -0.014, 0], [0.5, -0.014, 0], [0.5, -0.014, 0.352], [-0.5, -0.014, 0.352]);
    g.mat(wd, 0x6f4c2e, 0.5);
    g.quad([-0.5, -0.014, 0.352], [0.5, -0.014, 0.352], [0.5, 0.003, 0.352], [-0.5, 0.003, 0.352]);
    g.quad([-0.5, 0.003, 0], [-0.5, 0.003, 0.352], [-0.5, -0.014, 0.352], [-0.5, -0.014, 0]);
    g.quad([0.5, 0.003, 0.352], [0.5, 0.003, 0], [0.5, -0.014, 0], [0.5, -0.014, 0.352]);
    /* what a pupil has cut into it: a heart, and S R */ g.mat(wd, 0xb08a5c, 0.7);
    g.tube(
      [
        [-0.06, 0.004, 0.2],
        [-0.1, 0.004, 0.16],
        [-0.06, 0.004, 0.25],
        [-0.02, 0.004, 0.16],
        [-0.06, 0.004, 0.2],
      ],
      0.0022,
      4,
    );
    g.tube(
      [
        [0.06, 0.004, 0.16],
        [0.03, 0.004, 0.175],
        [0.06, 0.004, 0.2],
        [0.03, 0.004, 0.235],
      ],
      0.0022,
      4,
    );
    g.tube(
      [
        [0.1, 0.004, 0.235],
        [0.1, 0.004, 0.16],
        [0.13, 0.004, 0.175],
        [0.1, 0.004, 0.2],
        [0.135, 0.004, 0.235],
      ],
      0.0022,
      4,
    );
  });
  /* the lamp of the desk, undressed: foot, neck, socket, its green hat beside it, two screws in the lid of a jar */
  M9.lamp = mesh(g => {
    g.mat(K.paint ?? pl, 0x2f5a48, 0.35, 0.2);
    g.lathe(
      0,
      0,
      [
        [0.001, 0.04],
        [0.03, 0.038],
        [0.075, 0.022],
        [0.092, 0.01],
        [0.092, 0],
        [0.001, 0],
      ],
      22,
    );
    g.mat(mt, 0xb08d4a, 0.35, 0.85);
    g.tube(
      [
        [0, 0.036, 0],
        [0, 0.2, 0],
        [-0.012, 0.27, 0],
        [-0.05, 0.318, 0],
        [-0.085, 0.333, 0],
      ],
      0.0075,
      8,
    );
    g.push();
    g.mtx(new M4().makeRotationZ(PI / 2 + 0.35).setPosition(-0.085, 0.335, 0));
    g.mat(pl, 0x1c1a18, 0.4);
    g.lathe(
      0,
      0,
      [
        [0.001, -0.01],
        [0.019, -0.01],
        [0.021, 0.02],
        [0.019, 0.046],
        [0.001, 0.046],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    g.mat(K.paint ?? pl, 0x2f5a48, 0.3, 0.2);
    g.push();
    g.mtx(new M4().makeRotationX(0.18).setPosition(0.02, 0.02, 0.235));
    g.lathe(
      0,
      0,
      [
        [0.026, 0.105],
        [0.034, 0.1],
        [0.06, 0.07],
        [0.106, 0.012],
        [0.112, 0.0],
        [0.104, 0.01],
        [0.056, 0.064],
        [0.03, 0.094],
      ],
      24,
    );
    g.mtx(null);
    g.pop();
    g.mat(pl, 0x2a2622, 0.7);
    g.tube(
      [
        [0, 0.012, -0.09],
        [-0.04, 0.008, -0.12],
        [-0.1, 0.006, -0.1],
        [-0.16, 0.006, -0.16],
        [-0.1, 0.006, -0.24],
        [0.06, 0.006, -0.3],
        [0.3, 0.01, -0.31],
      ],
      0.0035,
      5,
    );
    g.mat(mt, 0xc6b27a, 0.3, 0.85);
    g.lathe(
      -0.15,
      0.11,
      [
        [0.001, 0.003],
        [0.03, 0.003],
        [0.034, 0.012],
        [0.036, 0.012],
        [0.032, 0],
        [0.001, 0],
      ],
      16,
    );
    for (const [x, z] of [
      [-0.16, 0.1],
      [-0.142, 0.118],
      [-0.15, 0.098],
    ])
      g.ball(x, 0.008, z, 0.0045, 0.004, 6, 4);
  });
  /* a screwdriver, its point at the origin */ M9.tool = mesh(g => {
    g.mat(mt, 0xc4c8cb, 0.25, 0.9);
    g.tube(
      [
        [0, 0, 0],
        [0, 0.1, 0],
      ],
      0.0032,
      6,
    );
    g.mat(pl, 0xb3341e, 0.35);
    g.lathe(
      0,
      0,
      [
        [0.006, 0.1],
        [0.012, 0.108],
        [0.0135, 0.15],
        [0.012, 0.188],
        [0.001, 0.196],
      ],
      10,
    );
  });
  /* a trolley jack, low and red, its handle towards the pavement; a stand on three legs, its pin in the third hole */
  M9.jack = mesh(g => {
    g.mat(K.paint ?? pl, 0xa92318, 0.4, 0.2);
    g.box(-0.1, 0.05, -0.3, -0.075, 0.13, 0.26);
    g.box(0.075, 0.05, -0.3, 0.1, 0.13, 0.26);
    g.box(-0.075, 0.06, 0.16, 0.075, 0.12, 0.26);
    g.quad([-0.045, 0.12, -0.14], [0.045, 0.12, -0.14], [0.04, 0.31, 0.1], [-0.04, 0.31, 0.1]);
    g.quad([0.045, 0.085, -0.12], [-0.045, 0.085, -0.12], [-0.04, 0.28, 0.12], [0.04, 0.28, 0.12]);
    g.mat(mt, 0x8a8d90, 0.4, 0.8);
    g.lathe(
      0,
      0.115,
      [
        [0.001, 0.335],
        [0.05, 0.335],
        [0.052, 0.31],
        [0.02, 0.3],
        [0.02, 0.26],
      ],
      14,
    );
    g.mat(mt, 0x2a2b2c, 0.5, 0.5);
    for (const [x, z, r] of [
      [-0.115, 0.22, 0.045],
      [0.115, 0.22, 0.045],
      [-0.11, -0.27, 0.035],
      [0.11, -0.27, 0.035],
    ]) {
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2).setPosition(x, r, z));
      g.lathe(
        0,
        0,
        [
          [0.001, -0.014],
          [r, -0.014],
          [r, 0.014],
          [0.001, 0.014],
        ],
        14,
      );
      g.mtx(null);
      g.pop();
    }
    g.mat(mt, 0xb4b8bb, 0.3, 0.85);
    g.tube(
      [
        [0, 0.11, -0.28],
        [0.02, 0.36, -0.86],
      ],
      0.013,
      7,
    );
    g.mat(pl, 0x1a1a1b, 0.7);
    g.tube(
      [
        [0.0155, 0.29, -0.74],
        [0.02, 0.36, -0.86],
      ],
      0.018,
      7,
    );
  });
  M9.st = [mesh(g => m9Stand(g)), mesh(g => m9Stand(g))];
  /* peas: a steel plate full of pods on her side, a bowl on his */
  M9.pods = mesh(g => {
    const R = RNG(31);
    g.mat(mt, 0xc6cacd, 0.25, 0.9);
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.135, 0],
        [0.165, 0.028],
        [0.16, 0.03],
        [0.132, 0.005],
        [0.001, 0.005],
      ],
      26,
    );
    for (let i = 0; i < 46; i++) {
      const a = R() * TAU,
        r = Math.sqrt(R()) * 0.115,
        y = 0.012 + (1 - r / 0.13) * 0.045 * R(),
        b = R() * PI,
        x = Math.sin(a) * r,
        z = Math.cos(a) * r,
        l = 0.03 + R() * 0.012;
      g.mat(pl, [0x6d9a3a, 0x7faa45, 0x5f8a34, 0x86b04e][i % 4], 0.5);
      g.tube(
        [
          [x - Math.cos(b) * l, y, z - Math.sin(b) * l],
          [x, y + 0.006, z],
          [x + Math.cos(b) * l, y, z + Math.sin(b) * l],
        ],
        0.0062,
        5,
      );
    }
  });
  M9.bowl = mesh(g => {
    g.mat(mt, 0xc6cacd, 0.25, 0.9);
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.055, 0],
        [0.088, 0.048],
        [0.084, 0.049],
        [0.052, 0.004],
        [0.001, 0.004],
      ],
      22,
    );
  });
  M9.peas = mesh(g => {
    const R = RNG(33);
    g.mat(pl, 0x7fb03f, 0.35);
    for (let i = 0; i < 70; i++) {
      const a = R() * TAU,
        r = Math.sqrt(R()) * 0.062;
      g.ball(Math.sin(a) * r, 0.012 + 0.02 * (1 - r / 0.07) + R() * 0.01, Math.cos(a) * r, 0.0052, 0.0052, 6, 4);
    }
  });
  /* what can be read: the board, the letters, the two slips one behind the other */
  M9.chalk = A1B.ink(1.5, 1.0, 768, 512);
  M9.letter = A1B.ink(0.21, 0.297, 560, 792);
  M9.pair = A1B.ink(0.27, 0.2, 864, 640, { cut: 1, glow: 1 });
  const cv = () => {
    const c = document.createElement('canvas');
    c.width = 672;
    c.height = 474;
    return c;
  };
  M9.cw = cv();
  M9.cy = cv();
  const f = () => M9.chalk.draw(m9Chalk);
  f();
  if (typeof handFont === 'function') handFont(f);
  if (!CAST.courier9)
    CAST.courier9 = {
      name: ['Courier', 'कूरियर वाला', 'कुरिअरवाला'],
      col: '#ffcf9a',
      f0: 150,
      rate: 6.6,
      tract: 1.03,
      talk: 'talk1',
      listen: 'idle2',
      idle: 'idle1',
      pace: 1.4,
      seed: 341,
      wear: () => ({
        ty: 'tee',
        head: FACE('h_mx4'),
        k: 'm',
        skin: srgb('#8f5b3b'),
        shirt: srgb('#d8582a'),
        pant: srgb('#2a2e36'),
        size: 0.97,
        fat: -0.2,
        g: [],
      }),
    };
});
const m9Items = () => {
  if (IT.stand9) return;
  Object.assign(IT, {
    stand9: { n: 'Two stands', two: 1, dmg: 5, pow: 1, m: 9, w2: 0.22, h: 0.34 },
    stand9b: { n: 'One stand', two: 1, dmg: 5, pow: 1, m: 5, w2: 0.13, h: 0.34 },
  });
  Object.assign(ITEMGEO, {
    stand9(g) {
      m9Stand(g, -0.14);
      m9Stand(g, 0.14);
    },
    stand9b(g) {
      m9Stand(g, 0);
    },
  });
};
{
  const f = buildItems;
  buildItems = function () {
    m9Items();
    return f.apply(this, arguments);
  };
}
HOOK.load.push(m9Items);

/* chalk: one sentence twice, and the comma decides who has had lunch */
function m9Chalk(g, w, h) {
  const R = RNG(12),
    P = CASEBOARD.pen;
  g.fillStyle = '#22302b';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(220,230,220,${(0.01 + R() * 0.03).toFixed(3)})`;
    g.beginPath();
    g.ellipse(R() * w, R() * h, 40 + R() * 120, 6 + R() * 16, R() - 0.5, 0, 6.29);
    g.fill();
  }
  const L = [
    ['Shinde caught the thief, eating a vada pav.', 'शिंदे ने चोर को पकड़ा, वड़ापाव खाते हुए।', 'शिंद्यांनी चोराला पकडलं, वडापाव खाताना.'],
    ['Shinde caught the thief eating a vada pav.', 'शिंदे ने चोर को पकड़ा वड़ापाव खाते हुए।', 'शिंद्यांनी चोराला पकडलं वडापाव खाताना.'],
  ];
  let y = 120;
  P.write(g, m9V('The comma', 'अल्पविराम', 'स्वल्पविराम'), 40, 66, w - 80, 44, P.F.hand(40, 1), 'rgba(250,236,170,.92)', { seed: 3 });
  g.fillStyle = 'rgba(240,240,230,.7)';
  g.fillRect(40, 80, 210, 3);
  for (const q of L) y = P.write(g, m9V(...q), 40, y + 44, w - 80, 52, P.F.hand(43), 'rgba(242,243,236,.90)', { seed: y | 0 }) + 26;
}

/* ============================================================ eleven letters ============================================================ */
const M9LET = [
  [
    ['that I am a mechanic.', 'कि मैं मैकेनिक हूँ।', 'की मी मेकॅनिक आहे.'],
    ['Good. And?', 'अच्छा। आगे?', 'छान. पुढे?'],
  ],
  [
    ['that you are a thief.', 'कि आप चोर हैं।', 'की तुम्ही चोर आहात.'],
    ['Not in the first sentence, Suresh.', 'पहले ही वाक्य में नहीं, सुरेश।', 'पहिल्याच वाक्यात नको, सुरेश.'],
  ],
  [
    ['with regret that you are a thief.', 'खेद के साथ कि आप चोर हैं।', 'खेदाने, की तुम्ही चोर आहात.'],
    ['Better.', 'पहले से अच्छा।', 'आधीपेक्षा बरं.'],
  ],
  [
    ['that there was a house.', 'कि वहाँ एक मकान था।', 'की तिथे एक घर होतं.'],
    ['Which?', 'कौन सा?', 'कोणतं?'],
  ],
  [
    ['that I mended its pump for nineteen years.', 'कि उसका पंप मैंने उन्नीस साल ठीक किया।', 'की त्याचा पंप मी एकोणीस वर्षं दुरुस्त केला.'],
    ['This is evidence.', 'ये सबूत है।', 'हा पुरावा आहे.'],
  ],
  [
    [
      'that nobody mends the pump of a house that does not exist.',
      'कि जो मकान है ही नहीं, उसका पंप कोई ठीक नहीं करता।',
      'की जे घर नाहीच, त्याचा पंप कोणी दुरुस्त करत नाही.',
    ],
    ['10 / 10', '10 / 10', '10 / 10'],
  ],
  [
    ['that I have a list.', 'कि मेरे पास एक सूची है।', 'की माझ्याकडे एक यादी आहे.'],
    ['Do not tell them that.', 'ये उन्हें मत बताओ।', 'हे त्यांना सांगू नकोस.'],
  ],
  [
    ['that I have no list.', 'कि मेरे पास कोई सूची नहीं है।', 'की माझ्याकडे कुठलीच यादी नाही.'],
    ['Nobody will believe you.', 'कोई यक़ीन नहीं करेगा।', 'कोणी विश्वास ठेवणार नाही.'],
  ],
  [['that I have a son.', 'कि मेरा एक बेटा है।', 'की मला एक मुलगा आहे.'], null],
  [
    ['that the son writes better than I do.', 'कि बेटा मुझसे अच्छा लिखता है।', 'की मुलगा माझ्यापेक्षा चांगलं लिहितो.'],
    ['Then ask him.', 'तो उसी से कहो।', 'मग त्यालाच सांग.'],
  ],
  [null, null],
];
M9.page = function (g, w, h, i) {
  const P = CASEBOARD.pen,
    R = RNG(90 + i),
    dev = (SUBS.li || 0) > 0;
  P.paper(g, w, h, ['#f3efe2', '#f1ecdc', '#f4f0e4'][i % 3], R, {
    fold: [
      [0, 0.34],
      [0, 0.67],
    ],
  });
  for (let y = 118; y < h - 30; y += 46) P.rule(g, 26, y + 10, w - 52, 'rgba(70,110,160,.34)', 1.2);
  P.rule(g, 78, 20, 1.6, 'rgba(190,70,60,.4)', h - 40);
  const [a, b] = M9LET[i];
  let y = P.write(g, m9V('Respected Sir,', 'आदरणीय महोदय,', 'आदरणीय महोदय,'), 92, 118, w - 120, 46, P.F.hand(dev ? 33 : 36), P.INK.baba, {
    seed: i,
  });
  y = P.write(g, m9V('I wish to state', 'मैं कहना चाहता हूँ', 'मला सांगायचं आहे'), 92, y, w - 120, 46, P.F.hand(dev ? 33 : 36), P.INK.baba, {
    seed: i + 3,
  });
  if (a) {
    const y0 = y,
      e = P.write(g, m9V(...a), 92, y, w - 120, 46, P.F.hand(dev ? 32 : 35), P.INK.baba, { seed: i + 9 });
    g.strokeStyle = 'rgba(35,64,124,.85)';
    g.lineWidth = 3;
    g.lineCap = 'round';
    for (let q = y0; q < e - 8; q += 46) {
      g.beginPath();
      g.moveTo(88, q - 9 + R() * 4);
      g.bezierCurveTo(w * 0.4, q - 16 + R() * 8, w * 0.6, q - 4 - R() * 8, w - 50 - R() * 40, q - 10 + R() * 5);
      g.stroke();
    }
    y = e;
  }
  if (b) P.write(g, m9V(...b), 130, h - 130, w - 160, 48, P.F.hand(dev ? 34 : 38, 1), P.INK.red, { seed: i + 20 });
  if (i === 10) {
    /* the pen rested here for a while */ g.fillStyle = 'rgba(30,56,116,.9)';
    g.beginPath();
    g.ellipse(w * 0.6, 178, 7, 6, 0.3, 0, 6.29);
    g.fill();
    g.fillStyle = 'rgba(30,56,116,.25)';
    g.beginPath();
    g.ellipse(w * 0.6, 179, 13, 11, 0.3, 0, 6.29);
    g.fill();
  }
  P.thumb(g, w - 60, h - 60, 40, 0.3, 0.3);
  P.put(g, i + 1 + ' / 11', w - 26, 42, P.F.hand(24), P.INK.grey, 'right');
};

/* ============================================================ four slips, white and yellow ============================================================ */
/* line of the ledger, number, what the yellow one says in the space between the lines, how many */
const M9SLIP = [
  {
    id: 'pednekar',
    no: 1187,
    who: [
      ['Baban, Sushila.', 'बबन, सुशीला।', 'बबन, सुशीला.'],
      ['The tap drips.', 'नल टपकता है।', 'नळ गळतो.'],
    ],
    n: '2',
  },
  {
    id: 'lobo',
    no: 1190,
    who: [
      ['Philomena, Rita, Olga, Flory.', 'फ़िलोमेना, रीटा, ओल्गा, फ्लोरी।', 'फिलोमेना, रिटा, ओल्गा, फ्लोरी.'],
      ['And the grandmother.', 'और नानी।', 'आणि आजी.'],
    ],
    n: '5',
  },
  {
    id: 'gawde',
    no: 1195,
    who: [
      ['Tukaram.', 'तुकाराम।', 'तुकाराम.'],
      ['And a dog called Manager.', 'और मैनेजर नाम का कुत्ता।', 'आणि मॅनेजर नावाचा कुत्रा.'],
    ],
    n: '1 ½',
  },
  { id: 'us', no: 1201, who: [['Suresh, Savita, Kavya,', 'सुरेश, सविता, काव्या,', 'सुरेश, सविता, काव्या,'], null], n: '4' },
];
M9.slip = function (g, w, h, i, yellow) {
  const S = M9SLIP[i],
    P = CASEBOARD.pen,
    R = RNG(700 + i * 2 + (yellow ? 1 : 0)),
    L = 66,
    y0 = 176,
    dev = (SUBS.li || 0) > 0,
    row =
      S.id === 'us'
        ? {
            who: ['S. Rathod', 'एस. राठौड़', 'एस. राठोड'],
            home: ['Over the workshop, Dhobi Talao', 'गैरेज के ऊपर, धोबी तालाब', 'गॅरेजच्या वर, धोबी तलाव'],
            work: ['Everything that is broken here', 'यहाँ जो कुछ टूटा है, सब', 'इथे जे जे मोडलंय, ते सगळं'],
            sum: 0,
          }
        : CANON.line(S.id);
  P.paper(g, w, h, yellow ? '#eed98a' : '#f4efe2', R);
  g.globalAlpha = yellow ? 0.5 : 1;
  P.put(g, m9V('RATHOD MOTORS', 'राठौड़ मोटर्स', 'राठोड मोटर्स'), 30, 62, P.F.head(38), '#7a1f1a');
  P.put(g, 'No. ' + S.no, w - 30, 60, P.F.num(34), P.INK.grey, 'right');
  P.rule(g, 24, 82, w - 48, '#7a1f1a', 3);
  g.globalAlpha = 1;
  /* the ruled lines are what the eye fits together */ for (let k = 0; k < 5; k++)
    P.rule(g, 24, y0 + k * L - 32, w - 48, 'rgba(60,100,160,.55)', 2.2);
  if (!yellow) {
    const T = [row.who, row.home, row.work];
    T.forEach((t, k) => P.write(g, m9V(...t), 34, y0 + k * L - 44, w - 70, 40, P.F.hand(dev ? 28 : 31), P.INK.baba, { seed: k + i * 5 }));
    if (row.sum) P.put(g, '₹ ' + row.sum, w - 34, y0 + 3 * L - 42, P.F.hand(34, 1), P.INK.baba, 'right');
    return;
  }
  /* the yellow one: what went through by itself, pale, and what he wrote on it afterwards, between the lines */ const Y = 34;
  let y = y0 + Y - 40;
  g.globalAlpha = 1;
  for (const t of S.who) {
    if (t) P.write(g, m9V(...t), 210, y + 2, w - 240, 36, P.F.hand(dev ? 27 : 29, 1), '#2b3350', { seed: y | 0 });
    y += L;
  }
  if (S.id === 'us') {
    const a = m9V('Arjun', 'अर्जुन', 'अर्जुन'),
      F = P.F.hand(dev ? 28 : 30, 1);
    [
      [210, y0 + L + Y - 38],
      [340, y0 + L + Y - 36],
      [470, y0 + L + Y - 39],
    ].forEach(([x, q], k) => {
      P.write(g, a, x, q, 130, 36, F, 'rgba(43,51,80,.75)', { seed: 40 + k });
      g.strokeStyle = 'rgba(43,51,80,.85)';
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(x - 6, q - 8);
      g.lineTo(x + 92, q - 13 + k * 2);
      g.stroke();
    });
    P.write(g, a, 210, y0 + 2 * L + Y - 34, 260, 48, P.F.hand(dev ? 40 : 46, 1), '#1b2340', { seed: 47 });
    P.put(g, '3', w - 96, h - 34, P.F.hand(46, 1), 'rgba(43,51,80,.7)', 'center');
    g.strokeStyle = 'rgba(43,51,80,.85)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(w - 114, h - 44);
    g.lineTo(w - 78, h - 56);
    g.stroke();
  }
  P.put(g, S.n, w - 52, h - 32, P.F.hand(52, 1), '#1b2340', 'center');
  g.strokeStyle = '#2b3350';
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(w - 52, h - 50, 32, 28, 0.2, 0.3, 6.5);
  g.stroke();
};
/* both sheets on one card, the yellow one behind. o: x, y, r = how far it is off; s = how much light comes through (0 to 1); hot = how brown the middle is */
M9.show2 = function (o) {
  M9.pair.draw((g, W, H) => {
    const cx = W / 2,
      cy = H / 2,
      k = W / 0.27;
    g.clearRect(0, 0, W, H);
    g.save();
    g.translate(cx + o.x * k, cy + o.y * k);
    g.rotate(o.r);
    g.drawImage(M9.cy, -336, -237);
    g.restore();
    g.globalCompositeOperation = 'multiply';
    g.drawImage(M9.cw, cx - 336, cy - 237);
    g.globalCompositeOperation = 'source-over';
    if (o.s < 1) {
      g.globalAlpha = 1 - o.s;
      g.drawImage(M9.cw, cx - 336, cy - 237);
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'source-atop';
    const q = g.createRadialGradient(cx, cy, 40, cx, cy, W * 0.56);
    q.addColorStop(0, `rgba(255,226,160,${(0.2 * o.s).toFixed(3)})`);
    q.addColorStop(0.5, `rgba(90,50,14,${(0.1 + 0.16 * o.s).toFixed(3)})`);
    q.addColorStop(1, `rgba(24,12,4,${(0.24 + 0.42 * o.s).toFixed(3)})`);
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    if (o.hot > 0.25) {
      const b = g.createRadialGradient(cx, cy + 20, 4, cx, cy + 20, 60 + 150 * o.hot),
        a = sat((o.hot - 0.25) / 0.75);
      b.addColorStop(0, `rgba(46,20,6,${(a * 0.95).toFixed(3)})`);
      b.addColorStop(0.6, `rgba(120,62,16,${(a * 0.5).toFixed(3)})`);
      b.addColorStop(1, 'rgba(150,90,30,0)');
      g.fillStyle = b;
      g.fillRect(0, 0, W, H);
    }
    g.globalCompositeOperation = 'source-over';
  });
  M9.pair.m.material.emissiveIntensity = lerp(0.16, 1.15, o.s);
};

/* ============================================================ the lane that afternoon ============================================================ */
function m9Clean() {
  const c = M9.c;
  if (!c) return;
  M9.c = null;
  A1B.crew(0);
  CASEBOARD.ask = null;
  GRJ.set({ power: 1, rustom: 1 });
  if (c.job) c.job.stop();
  for (const a of Object.values(c.A || {})) a.leave();
  for (const v of [c.cart, c.hatch])
    if (v) {
      if (PL.on === v) exitVehicle(true);
      A1B.gone(v);
    }
  GRJ.free();
  A1B.up();
  for (const m of [
    M9.school,
    M9.lid,
    M9.lamp,
    M9.tool,
    M9.jack,
    ...(M9.st || []),
    M9.pods,
    M9.bowl,
    M9.peas,
    M9.chalk && M9.chalk.m,
    M9.letter && M9.letter.m,
    M9.pair && M9.pair.m,
  ])
    if (m) m.visible = false;
  if (/^stand9/.test(PL.item || '')) A1B.give();
  for (let i = ITEMS.list.length - 1; i >= 0; i--) if (/^stand9/.test(ITEMS.list[i].k)) ITEMS.list.splice(i, 1);
}
TIDYUP.push(m9Clean);
const _m9x = new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), -PI / 2),
  _m9y = new V3(0, 1, 0);
/* he lies on his back under the car, the shoes towards the pavement; the left shoe is never still, as long as he feels safe */
function m9Lie(a, u, v) {
  const [x, z] = m9At(u, v);
  a.put(x, z, GRJ.yaw + PI);
  a.floor = Math.max(0, groundAt(x, z, 0.5)) + 0.13;
  a.p.y = a.floor;
  a.st = typeof POSES !== 'undefined' && POSES.lie ? 'lie' : 'idle';
  a.look = null;
  a.wig = 1;
  a.p.brain = (p, dt) => {
    a.step(dt);
    a.wt = (a.wt || 0) + dt * a.wig;
    p.rootQ.setFromAxisAngle(_m9y, p.yaw + 0.035 * Math.sin(a.wt * 6)).multiply(_m9x);
  };
}
/* k: 1 the afternoon, 2 the evening, 3 the night */
function m9Set(c, k) {
  const A = c.A,
    put = (id, u, v, a) => {
      if (A[id]) return A[id];
      const [x, z] = m9At(u, v),
        p = (A[id] = standIn(id, x, z, GRJ.yaw + a));
      p.p.hp = 1e4;
      p.look = null;
      return p;
    },
    off = id => {
      if (A[id]) {
        A[id].leave();
        delete A[id];
      }
    };
  A1B.crew();
  if (c.k === k) return c;
  c.k = k;
  A1B.clear(...m9At(0, 6), 24);
  put('tai', -4.62, 0.92, 0);
  const seat = (id, i) => {
    const [u, v] = M9.SEAT[i],
      a = put(id, u, v, PI);
    a.sit(...m9At(u, v), GRJ.yaw + PI, CURB + 0.432);
    return a;
  };
  if (k === 1) {
    put('rustom', 7.86, -6.72, PI / 2);
    put('sir', -7.7, -5.0, 0);
    A.sir.hold('R', 'pen');
    seat('shinde', 0);
    seat('bai', 1);
    put('gawde', 7.9, 9.3, PI - 0.5);
    const s = put('savita', -7.18, 1.33, 2.39);
    s.sit(...m9At(-7.18, 1.33), GRJ.yaw + 2.39, CURB + 0.48);
    if (!c.cart) {
      const [x, z] = m9At(9.8, 8.1);
      c.cart = newVeh('handcart', x, z, m7Yaw, { ai: 'parked', keep: true, noEnter: true, driver: null });
      c.cart.y = c.cart.y0 = 0;
      VEHS.push(c.cart);
    }
    if (!c.hatch) {
      const [x, z] = m9At(-9.6, 5.85);
      c.hatch = newVeh('hatch', x, z, m7Yaw, {
        ai: 'parked',
        keep: true,
        noEnter: true,
        prop: 1,
        driver: null,
        lights: 0,
        paint: srgb('#7f8a4a'),
      });
      c.hatch.ai = 'rocky';
      c.hatch.mind = v => {
        v.vx = v.vz = v.v = 0;
        v.y0 = v.y = 0.1;
        v.pitch = -0.045;
        v.roll = -0.06;
      };
      VEHS.push(c.hatch);
    }
    put('imran', -8.9, 4.2, PI);
    m9Lie(A.imran, -8.9, 4.2);
    A1B.lay(M9.school, 0, 0, 0);
    A1B.lay(M9.chalk.m, -7.7, 1.465, -5.712);
    m9Lid(0);
    A1B.lay(M9.lamp, ...M9LAMP.at);
    A1B.lay(M9.jack, ...m9Car(0.42, 0.92), PI);
    if (M9.st)
      M9.st.forEach((m, i) => {
        if (c.set > i) A1B.lay(m, ...m9Car(0.58, i ? -0.95 : 0.55));
      });
    A1B.lay(M9.pods, -7.42, 0.485, 1.02);
    A1B.lay(M9.bowl, -6.98, 0.485, 1.56, 0.3);
  } else {
    for (const id of ['savita', 'imran', 'bai', 'courier9']) off(id);
    for (const m of [M9.lamp, M9.tool, M9.jack, ...(M9.st || []), M9.pods, M9.bowl, M9.peas, M9.letter.m]) m.visible = false;
    if (c.hatch) {
      A1B.gone(c.hatch);
      c.hatch = null;
    }
    A1B.lay(M9.school, 0, 0, 0);
    A1B.lay(M9.chalk.m, -7.7, 1.465, -5.712);
    m9Lid(0);
    if (!c.cart) {
      const [x, z] = m9At(9.8, 8.1);
      c.cart = newVeh('handcart', x, z, m7Yaw, { ai: 'parked', keep: true, noEnter: true, driver: null });
      VEHS.push(c.cart);
    }
    A1B.put(c.cart, ...m9At(9.8, 8.15), m7Yaw);
    c.cart.noEnter = true;
    const at = (id, u, v, a) => {
      const p = put(id, u, v, a);
      p.put(...m9At(u, v), GRJ.yaw + a);
      p.look = null;
      for (const q in p.h) p.h[q] = null;
      return p;
    };
    if (k === 2) {
      at('rustom', 5.4, -4.1, 1.4);
      at('gawde', 7.9, 9.3, PI - 0.5);
      at('sir', -6.9, -0.4, 0.3);
      at('shinde', -2.2, 6.2, -1.9);
    } else {
      at('rustom', 1.2, 0.9, -0.9);
      at('gawde', 6.9, 5.6, -1.2);
      at('sir', -7.2, 0.2, 0.9);
      at('shinde', 1.4, 6.4, -1.8);
      at('neighbour', -9.4, 3.9, 1.7);
    }
  }
  return c;
}
const m9Car = (x, z) => {
  const c = M9.c,
    v = c && c.hatch,
    q = v ? toWorld(v, x, z) : m9At(-9.6 + z, 5.85 - x),
    o = GRJ.w(0, 0),
    a = q[0] - o[0],
    b = q[1] - o[1],
    s = Math.sin(GRJ.yaw),
    k = Math.cos(GRJ.yaw);
  return [a * k - b * s, -CURB + Math.max(0, groundAt(q[0], q[1], 0.3)), a * s + b * k];
};
const m9Lid = k => {
  const [u, v] = M9.SEAT[3];
  A1B.lay(M9.lid, u, 0.745, v - 0.6, 0, 0.216 - 1.75 * k);
};

/* ============================================================ five who saw him every day ============================================================ */
/* the lamp. Rustom talks as long as he can see what he does */
const M9DARK = [
  ['Light, dikra!', 'बत्ती, दीकरा!', 'दिवा, दीकरा!'],
  [
    'On the screw. Not on me. I know what I look like.',
    'पेंच पे। मुझ पे नहीं। मुझे पता है मैं कैसा दिखता हूँ।',
    'स्क्रूवर. माझ्यावर नको. मी कसा दिसतो ते मला माहीत आहे.',
  ],
  ['Your father I had to tell only once.', 'तेरे बाप को एक ही बार बोलना पड़ता था।', 'तुझ्या बापाला एकदाच सांगावं लागायचं.'],
];
function* m9Lamp(c) {
  const r = c.A.rustom,
    [lu, ly, lv] = M9LAMP.at,
    P = M9LAMP.pts,
    pos = q => m9P(lu + q[0], ly + q[1], lv + q[2]),
    from = m9P(7.55, 1.42, -5.72),
    fu = 0.714,
    fv = -0.7;
  let a = -0.2,
    b = -0.1,
    T = P[0].slice(),
    k = 0,
    tt = 3,
    dark = 0,
    q = 0,
    tick = 0,
    lit = false;
  {
    const [x, z] = m9At(7.1, -5.3);
    A1B.stay('idle', x, CURB, z, GRJ.yaw + 2.36);
  }
  MIS.view = () => [m9P(7.4, 1.66, -5.62), m9P(8.46, 0.98, -6.66), 34];
  c.goal = 'Keep the light on his hand  {look}';
  r.g('work', {
    at: () => {
      const w = pos(T);
      return [w[0], w[1] + 0.15, w[2]];
    },
    bend: 0.3,
  });
  r.look = null;
  const talk = A1B.co(
    A1B.talk(
      [
        'rustom',
        [
          'Higher. No. There. This lamp was the first thing in this house that he bought new. And now the wire has given up.',
          'ऊपर। नहीं। वहाँ। ये लैंप इस घर की पहली नई चीज़ थी जो उसने ख़रीदी। अब तार ने जवाब दे दिया।',
          'वर. नाही. तिथे. हा दिवा म्हणजे या घरातली पहिली नवी वस्तू, जी त्याने घेतली. आता वायरने मान टाकलीय.',
        ],
      ],
      ['raghu', ['What was he like, at the end?', 'आख़िर में कैसे थे वो?', 'शेवटी कसे होते ते?']],
      [
        'rustom',
        [
          'Quiet. He was always quiet. But this was another sort. Three times a day he sat down at that desk and wrote.',
          'चुप। चुप तो हमेशा था। पर ये दूसरी वाली चुप्पी थी। दिन में तीन बार उस टेबल पे बैठता और लिखता।',
          'गप्प. गप्प तर नेहमीच असायचा. पण ही वेगळी शांतता होती. दिवसातून तीनदा त्या टेबलापाशी बसायचा आणि लिहायचा.',
        ],
      ],
      ['raghu', ['Bills?', 'बिल?', 'बिलं?']],
      [
        'rustom',
        [
          'Everything twice. White and yellow. For thirty years one sheet was enough. I say: Suresh, paper costs money. He says: forgetting costs more.',
          'सब कुछ दो बार। सफ़ेद और पीला। तीस साल एक काग़ज़ काफ़ी था। मैंने कहा: सुरेश, काग़ज़ के पैसे लगते हैं। बोला: भूलने के ज़्यादा लगते हैं।',
          'सगळं दोनदा. पांढरं आणि पिवळं. तीस वर्षं एक कागद पुरायचा. मी म्हणालो: सुरेश, कागदाला पैसे पडतात. म्हणाला: विसरायला जास्त पडतात.',
        ],
      ],
      ['raghu', ['Where are the yellow ones?', 'पीले वाले कहाँ हैं?', 'पिवळे कुठे आहेत?']],
      [
        'rustom',
        [
          'That I asked too. He says: what you do not know, you cannot tell over the wrong tea.',
          'मैंने भी पूछा था। बोला: जो तुझे पता नहीं, वो तू ग़लत चाय पे बता नहीं सकता।',
          'मीही विचारलं होतं. म्हणाला: जे तुला माहीत नाही, ते तू चुकीच्या चहावर सांगू शकत नाहीस.',
        ],
      ],
      0.5,
      [
        'rustom',
        [
          'On the Friday he brings me his chair. The leg. I weld it, I paint it, green, of course. Till Monday it stood here by the compressor, and he drank his tea standing, like a customer.',
          'शुक्रवार को अपनी कुर्सी ले आया। पाया टूटा था। वेल्ड किया, पेंट किया, हरा ही, और क्या। सोमवार तक यहीं कंप्रेसर के पास खड़ी रही, और वो ग्राहक की तरह खड़े-खड़े चाय पीता रहा।',
          'शुक्रवारी स्वतःची खुर्ची घेऊन आला. पाय मोडला होता. वेल्ड केला, रंग दिला, हिरवाच, अर्थात. सोमवारपर्यंत इथेच कॉम्प्रेसरपाशी होती, आणि तो गिऱ्हाईकासारखा उभ्याने चहा पीत होता.',
        ],
      ],
      0.4,
      [
        'rustom',
        [
          'So. When the current comes back, she will burn. Everything here comes back, one only has to ask three times.',
          'लो। बिजली आएगी, तो जलेगा। यहाँ सब लौट आता है, बस तीन बार पूछना पड़ता है।',
          'झालं. वीज आली की पेटेल. इथे सगळं परत येतं, फक्त तीनदा विचारावं लागतं.',
        ],
      ],
    ),
  );
  yield dt => {
    const [x, y] = A1B.hand(dt);
    a = clamp(a + x, -0.4, 0.4);
    b = clamp(b + y, -0.34, 0.34);
    if ((tt -= dt) < 0) {
      tt = 4.6 + fxr() * 2.2;
      k = (k + 1) % P.length;
    }
    for (let i = 0; i < 3; i++) T[i] += clamp(P[k][i] - T[i], -0.24 * dt, 0.24 * dt);
    const w = pos(T),
      t = m9P(lu - 0.06 + fu * b + 0.7 * a, ly + 0.08, lv + 0.06 + fv * b + 0.714 * a),
      d = [t[0] - from[0], t[1] - from[1], t[2] - from[2]],
      e = [w[0] - from[0], w[1] - from[1], w[2] - from[2]],
      dl = Math.hypot(...d),
      el = Math.hypot(...e),
      cs = (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / (dl * el || 1),
      off = Math.acos(clamp(cs, -1, 1));
    lit = off < (lit ? 0.098 : 0.08);
    M9.off = off;
    M9.aim = [a, b];
    M9.tar = [w, from, lu, ly, lv];
    A1B.beam = { p: from, t: [from[0] + d[0] * 1.6, from[1] + d[1] * 1.6, from[2] + d[2] * 1.6], k: 9, a: 0.115, f: 0.1 };
    const s = GU.uTime.value;
    A1B.lay(M9.tool, lu + T[0], ly + T[1], lv + T[2], lit ? (s * 5) % TAU : s * 0.3, 0.28);
    if (lit && (tick -= dt) < 0) {
      tick = 0.62;
      SFX('clink');
    }
    if (lit) dark = 0;
    else if ((dark += dt) > 1.5 && !UI.talking) {
      dark = -2.5;
      MIS.x.dark = (MIS.x.dark || 0) + 1;
      SUBS.show('rustom', M9DARK[q++ % 3]);
    }
    return (lit || UI.talking) && talk.step(dt);
  };
  M9.tool.visible = false;
  r.drop('work');
  A1B.up();
  c.goal = '';
  return true;
}

/* the desk. Eleven beginnings */
function* m9Desk(c) {
  const s = c.A.sir,
    sh = c.A.shinde,
    [u, v] = M9.SEAT[3];
  s.look = sh;
  yield* A1B.talk(
    ['sir', ['Constable Shinde. Who was eating the vada pav?', 'हवलदार शिंदे। वड़ापाव कौन खा रहा था?', 'हवालदार शिंदे. वडापाव कोण खात होतं?']],
    ['shinde', ['That depends on the comma, sir.', 'वो तो अल्पविराम पे है, सर।', 'ते स्वल्पविरामावर आहे, सर.']],
    ['sir', ['And in truth?', 'और सच में?', 'आणि खरं?']],
    ['shinde', ['In truth, both of us, sir.', 'सच में, दोनों, सर।', 'खरं म्हणजे, दोघंही, सर.']],
  );
  s.look = 'me';
  yield* A1B.talk(['sir', ['Rathod. The last row is free.', 'राठौड़। आख़िरी बेंच ख़ाली है।', 'राठोड. शेवटचा बाक रिकामा आहे.']]);
  let go = 0;
  const q = m9At(u + 0.1, v + 0.35),
    mk = marker(q[0], q[1], { icon: 'M', label: 'The last row', r: 0.9 });
  c.goal = 'Sit down in the last row';
  c.acts = [
    () =>
      hyp(q[0] - PL.x, q[1] - PL.z) < 1.5
        ? {
            txt: 'Sit down',
            fn: () => {
              go = 1;
            },
          }
        : null,
  ];
  yield () => go;
  unmark(mk);
  c.acts = null;
  c.goal = '';
  {
    const [x, z] = m9At(u, v);
    A1B.stay('sit', x, CURB + 0.432 - 0.46, z, GRJ.yaw + PI);
  }
  MIS.view = () => [m9P(u + 0.3, 1.36, v + 0.3), m9P(u, 0.86, v - 0.55), 46];
  yield* A1B.talk(
    [
      'sir',
      [
        'That was his place. Seven to eight, for three weeks. His knees never fitted.',
        'ये उनकी जगह थी। सात से आठ, तीन हफ़्ते। घुटने कभी अंदर नहीं आए।',
        'ही त्यांची जागा. सात ते आठ, तीन आठवडे. गुडघे कधी मावलेच नाहीत.',
      ],
    ],
    ['raghu', ['Baba? At school?', 'बाबा? स्कूल में?', 'बाबा? शाळेत?']],
    ['sir', ['Lift the lid.', 'ढक्कन उठाओ।', 'झाकण उचल.']],
  );
  go = 0;
  c.goal = 'Lift the lid  {act}';
  c.acts = [
    () => ({
      txt: 'Lift the lid',
      fn: () => {
        go = 1;
      },
    }),
  ];
  yield () => go;
  c.acts = null;
  c.goal = '';
  SFX('creak');
  let k = 0;
  yield dt => {
    k = Math.min(1, k + dt * 1.5);
    m9Lid(smooth(0, 1, k));
    return k >= 1;
  };
  let i = 0,
    turn = 1;
  const L = M9.letter,
    put = f => A1B.lay(L.m, u - 0.02 + (1 - f) * 0.1, 0.7 + f * 0.055, v - 0.43, 0.06 - f * 0.1, -PI / 2 + 0.62 * f);
  L.draw((g, w, h) => M9.page(g, w, h, 0));
  SFX('paper');
  MIS.view = () => [m9P(u + 0.02, 1.2, v - 0.16), m9P(u - 0.01, 0.74, v - 0.455), 40];
  const said = {
    1: ['sir', ['I told him: not in the first sentence.', 'मैंने बोला: पहले वाक्य में नहीं।', 'मी म्हणालो: पहिल्या वाक्यात नको.']],
    5: [
      'sir',
      [
        'For that one he got full marks. He wanted it in writing.',
        'उस पे पूरे नंबर मिले। उन्हें लिखित में चाहिए थे।',
        'त्याला पूर्ण गुण मिळाले. त्यांना ते लेखी हवे होते.',
      ],
    ],
  };
  /* small letters on a far screen: the page stands under the picture as well */ const aloud = i => {
    const [a, b] = M9LET[i],
      q = k => (a ? '“... ' + a[k] + '”' : ['“I wish to state”', '“मैं कहना चाहता हूँ”', '“मला सांगायचं आहे”'][k]) + (b ? '   ' + b[k] : '');
    SUBS.cap([q(0), q(1), q(2)], 3.4);
  };
  aloud(0);
  c.goal = 'Read what he wrote';
  let wait = 0.6;
  const next = () => {
    if (wait > 0 || i >= 10) return;
    i++;
    wait = 0.7;
    turn = 0;
    L.draw((g, w, h) => M9.page(g, w, h, i));
    SFX('paper');
    aloud(i);
    if (said[i]) SUBS.show(...said[i], { vo: 1 });
  };
  c.acts = [() => (i < 10 ? { txt: 'Next letter  ·  ' + (i + 1) + ' / 11', fn: next } : null)];
  let end = 0;
  yield dt => {
    wait -= dt;
    turn = Math.min(1, turn + dt * 4);
    put(smooth(0, 1, turn));
    if (i >= 10) end += dt;
    return end > 2.6 && !UI.talking;
  };
  c.acts = null;
  c.goal = '';
  yield* A1B.talk(
    ['raghu', ['This one just stops.', 'ये तो बस रुक गई है।', 'ही तर नुसती थांबलीय.']],
    0.4,
    [
      'sir',
      [
        'That was the Friday. Four words. Then he looked at the clock and went. I thought: tomorrow.',
        'वो शुक्रवार था। चार शब्द। फिर घड़ी देखी और चले गए। मैंने सोचा: कल।',
        'तो शुक्रवार होता. तीन शब्द. मग घड्याळ बघितलं आणि गेले. मला वाटलं: उद्या.',
      ],
    ],
    0.8,
    ['raghu', ['And on the Saturday?', 'और शनिवार को?', 'आणि शनिवारी?']],
    [
      'sir',
      ['On the Saturday I left the lamp on until ten.', 'शनिवार को मैंने दस बजे तक बत्ती जलाए रखी।', 'शनिवारी मी दहा वाजेपर्यंत दिवा चालू ठेवला.'],
    ],
    1.2,
  );
  L.m.visible = false;
  m9Lid(0);
  SFX('thud');
  MIS.view = () => [m9P(u + 0.55, 1.3, v + 0.55), m9P(-7.65, 1.32, -4.9), 40];
  s.hold('R', 'envelope');
  yield* A1B.talk([
    'sir',
    [
      'He gave me something to keep. Yellow slips. “Not in the same house, sir.” I have corrected nothing. There was nothing to correct.',
      'एक चीज़ मुझे रखने दी थी। पीली पर्चियाँ। “एक ही घर में नहीं, सर।” मैंने कुछ नहीं सुधारा। सुधारने को कुछ था ही नहीं।',
      'एक गोष्ट त्यांनी माझ्याकडे ठेवायला दिली. पिवळ्या चिठ्ठ्या. “एकाच घरात नको, सर.” मी काहीच दुरुस्त केलं नाही. दुरुस्त करण्यासारखं काही नव्हतंच.',
    ],
  ]);
  s.hold('R', null);
  SFX('paper');
  yield* A1B.talk([
    'sir',
    [
      'And, Rathod: you do not write better than he did. I have marked both of you.',
      'और राठौड़: तुम उनसे अच्छा नहीं लिखते। दोनों की कॉपियाँ मैंने जाँची हैं।',
      'आणि राठोड: तू त्यांच्यापेक्षा चांगलं लिहीत नाहीस. दोघांचेही पेपर मी तपासलेत.',
    ],
  ]);
  A1B.up();
  {
    const [x, z] = m9At(u + 0.15, v + 0.55);
    placePlayer(x, z, GRJ.yaw + PI);
  }
  s.look = null;
  CANON.know('copies', 'sir');
  return true;
}

/* the handcart. Forty metres, and she has her own opinion about left and right */
function* m9Pull(c) {
  const g = c.A.gawde,
    v = c.cart,
    [ex, ez] = m9At(46, 6.7);
  g.look = 'me';
  if (!c.asked) {
    c.asked = 1;
    yield* A1B.talk([
      'gawde',
      [
        'My back has taken the day off. Pull her to the corner for me. Then ask.',
        'मेरी कमर आज छुट्टी पे है। इसे नुक्कड़ तक खींच दे। फिर पूछ।',
        'माझी कंबर आज रजेवर आहे. हिला कोपऱ्यापर्यंत ओढ. मग विचार.',
      ],
    ]);
  }
  v.noEnter = false;
  const mk = marker(v.x, v.z, { icon: 'M', label: 'The handcart', r: 1.8 });
  c.goal = 'Take the crossbar  {enter}';
  let t = 0;
  yield dt => PL.on === v || (t += dt) > 25;
  if (PL.on !== v) {
    unmark(mk);
    c.goal = '';
    v.noEnter = true;
    return false;
  }
  Object.assign(mk, { x: ex, z: ez, label: 'The corner', r: 2.4 });
  c.goal = 'Pull her to the corner';
  const talk = A1B.co(
    A1B.talk(
      1,
      ['gawde', ['From the shoulders. Not from the temper.', 'कंधों से। ग़ुस्से से नहीं।', 'खांद्यांनी. रागाने नको.']],
      0.5,
      [
        'gawde',
        [
          'Four nights he borrowed her. He puts two hundred into my hand. I say: are you mad? He says: rent.',
          'चार रात उधार ले गया। हाथ में दो सौ रखे। मैंने कहा: पागल है क्या? बोला: किराया।',
          'चार रात्री उसनी नेली. हातात दोनशे ठेवले. म्हणालो: वेडा आहेस का? म्हणाला: भाडं.',
        ],
      ],
      ['raghu', ['What did he carry?', 'क्या ढोया?', 'काय वाहिलं?']],
      [
        'gawde',
        [
          'Did I ask? In the morning she stood there, washed. Thirty years I have pulled her. Under the dirt was my father’s name.',
          'मैंने पूछा क्या? सुबह यहीं खड़ी थी, धुली हुई। तीस साल से खींच रहा हूँ। मैल के नीचे मेरे बाप का नाम निकला।',
          'मी विचारलं का? सकाळी इथेच उभी होती, धुतलेली. तीस वर्षं ओढतोय. मळाखाली माझ्या बापाचं नाव निघालं.',
        ],
      ],
      0.5,
      ['raghu', ['And Baba?', 'और बाबा?', 'आणि बाबा?']],
      [
        'gawde',
        [
          'Wet to the skin, and smiling. With that back! I say: at our age one carries grandchildren. He says: these are lighter, Tukaram. There are only names in them.',
          'सिर से पाँव तक भीगा, और मुस्कुरा रहा था। उस कमर के साथ! मैंने कहा: इस उमर में लोग पोते उठाते हैं। बोला: ये हल्के हैं, तुकाराम। इनमें बस नाम हैं।',
          'नखशिखांत भिजलेला, आणि हसत होता. त्या कंबरेसकट! म्हटलं: या वयात लोक नातवंडं उचलतात. म्हणाला: ही हलकी आहेत, तुकाराम. यांत फक्त नावं आहेत.',
        ],
      ],
    ),
  );
  let out = 0,
    w = 0,
    said = false;
  yield dt => {
    if ((w -= dt) < 0) {
      w = 0.45;
      const q = toWorld(v, 1.35, -0.2 + Math.max(0, v.v) * 0.5);
      g.walk(q[0], q[1], { sp: clamp(hyp(q[0] - g.p.x, q[1] - g.p.z) * 1.1, 0.4, 2.6), yaw: v.yaw });
    }
    if (PL.on !== v) {
      out += dt;
      return out > 12;
    }
    out = 0;
    if (!said && talk.step(dt)) said = true;
    const near = hyp(v.x - ex, v.z - ez) < 4;
    if (near && !said) c.goal = 'Let him finish';
    return near && said && Math.abs(v.v) < 1.9;
  };
  unmark(mk);
  c.goal = '';
  if (out > 0) {
    v.noEnter = true;
    g.walk(...m9At(7.9, 9.3), { sp: 1.6, yaw: GRJ.yaw + PI - 0.5 });
    A1B.put(v, ...m9At(9.8, 8.1), m7Yaw);
    return false;
  }
  v.vx = v.vz = v.v = 0;
  exitVehicle(true);
  v.noEnter = true;
  g.turn([PL.x, PL.z]);
  yield* A1B.talk([
    'gawde',
    [
      'Here. You pull like him: always a little to the left.',
      'बस, यहीं। तू भी उसी की तरह खींचता है: हमेशा थोड़ा बाएँ को।',
      'बस, इथेच. तूही त्याच्यासारखाच ओढतोस: नेहमी जरा डावीकडे.',
    ],
  ]);
  g.look = null;
  return true;
}

/* one jack, and a man under the car */
function* m9Stands(c) {
  const im = c.A.imran,
    v = c.hatch;
  if (!c.shout) {
    c.shout = 1;
    yield* A1B.talk(
      ['raghu', ['Imran. Come out from under there.', 'इमरान। बाहर निकल वहाँ से।', 'इम्रान. बाहेर ये तिथून.']],
      [
        'imran',
        ['Two minutes, brother. It is only the exhaust.', 'दो मिनट, भाई। बस साइलेंसर है।', 'दोन मिनिटं, भाऊ. फक्त सायलेन्सर आहे.'],
        { vo: 1 },
      ],
      ['raghu', ['Out! Now!', 'बाहर! अभी!', 'बाहेर! आत्ता!']],
      [
        'imran',
        [
          'The jack is good, it is Ger ... Oh. ... Sorry. Sorry, brother.',
          'जैक अच्छा है, जर्म ... ओह। ... सॉरी। सॉरी, भाई।',
          'जॅक चांगला आहे, जर्म ... ओह. ... सॉरी. सॉरी, भाऊ.',
        ],
        { vo: 1 },
      ],
    );
    im.wig = 0;
    const [x, z] = m9At(-7.9, 4.15);
    im.p.brain = idleBrain;
    im.st = 'idle';
    im.floor = undefined;
    im.put(x, z, GRJ.yaw + PI * 0.8);
    im.look = 'me';
  }
  const q = GRJ.at('board'),
    s = [m9Car(1.3, 0.55), m9Car(1.3, -0.95)].map(p => m9At(p[0], p[2]));
  let got = /^stand9/.test(PL.item || '');
  const mk = marker(q[0], q[2], { icon: 'M', label: 'Baba’s hook', r: 0.9 });
  if (!got) {
    c.goal = 'Fetch the two stands from Baba’s hook';
    GRJ.use('board', 'Take both stands', () => {
      got = true;
    });
    yield () => got;
    GRJ.free('board');
    A1B.take('stand9');
    SFX('clank');
    yield* A1B.talk([
      'raghu',
      [
        'Two. Always two. He made me say it before every meal.',
        'दो। हमेशा दो। हर खाने से पहले बुलवाते थे मुझसे।',
        'दोन. नेहमी दोन. प्रत्येक जेवणाआधी म्हणायला लावायचे.',
      ],
      { vo: 1 },
    ]);
  }
  for (let i = c.set || 0; i < 2; i++) {
    let go = 0;
    Object.assign(mk, { x: s[i][0], z: s[i][1], label: i ? 'The second stand' : 'The first stand', r: 0.8 });
    c.goal = i ? 'Now the second one' : 'Put the stands under the car';
    c.acts = [
      () =>
        /^stand9/.test(PL.item || '') && hyp(s[i][0] - PL.x, s[i][1] - PL.z) < 1.1
          ? {
              txt: i ? 'Set the second stand' : 'Set the first stand',
              fn: () => {
                go = 1;
              },
            }
          : null,
    ];
    yield () => go;
    c.acts = null;
    const w = m9Car(0.58, i ? -0.95 : 0.55),
      p = m9Car(1.75, i ? -1.35 : 1.0);
    A1B.stay('stir', s[i][0], Math.max(0, groundAt(s[i][0], s[i][1], 0.5)), s[i][1], GRJ.yaw);
    MIS.view = () => [m9P(p[0], 0.52, p[2]), m9P(w[0], 0.24, w[2]), 44];
    yield A1B.wait(0.7);
    A1B.lay(M9.st[i], w[0], w[1], w[2], 0.3);
    SFX('clank');
    c.set = i + 1;
    if (i) A1B.give();
    else A1B.take('stand9b');
    yield A1B.wait(0.8);
    A1B.up();
  }
  unmark(mk);
  c.goal = '';
  yield* A1B.talk(['imran', ['Two?', 'दो?', 'दोन?']], ['raghu', ['Two. Now you may lie down.', 'दो। अब लेट जा।', 'दोन. आता झोप.']]);
  m9Lie(im, -8.9, 4.2);
  {
    const [x, z] = m9At(-8.3, 3.2);
    A1B.stay('idle', x, Math.max(0, groundAt(x, z, 0.5)), z, GRJ.yaw - 0.4);
  }
  MIS.view = () => [m9P(-7.35, 0.62, 2.75), m9P(-9.1, 0.32, 4.75), 38];
  im.wig = 1;
  yield* A1B.talk(['raghu', ['When did you see him last?', 'आख़िरी बार कब देखा था उन्हें?', 'शेवटचं कधी पाहिलंस त्यांना?']]);
  /* the shoe has stopped */ im.wig = 0;
  yield A1B.wait(1.3);
  yield* A1B.talk(
    [
      'imran',
      [
        'On the Sunday. He sat in his chair, with his tea, like always. He shouts: Imran, your exhaust! Ha! And here I lie.',
        'इतवार को। अपनी कुर्सी पे बैठे थे, चाय के साथ, हमेशा की तरह। चिल्लाए: इमरान, तेरा साइलेंसर! हा! और देख, मैं यहीं पड़ा हूँ।',
        'रविवारी. आपल्या खुर्चीत बसले होते, चहा घेऊन, नेहमीसारखे. ओरडले: इम्रान, तुझा सायलेन्सर! हा! आणि बघ, मी इथेच पडलोय.',
      ],
      { vo: 1 },
    ],
    ['raghu', ['And how was he?', 'और कैसे थे?', 'आणि कसे होते?']],
    0.5,
  );
  im.wig = 0.5;
  yield* A1B.talk(
    [
      'imran',
      [
        'As always. ... Every month he asked me what a ticket to you costs. He never bought one. He says: I only want to know how far away he is. In rupees.',
        'हमेशा जैसे। ... हर महीने पूछते थे, तेरे पास आने का टिकट कितने का है। ख़रीदा कभी नहीं। बोले: बस जानना है, कितनी दूर है वो। रुपयों में।',
        'नेहमीसारखेच. ... दर महिन्याला विचारायचे, तुझ्याकडे यायचं तिकीट कितीला आहे. घेतलं कधीच नाही. म्हणायचे: फक्त कळायला हवं, तो किती लांब आहे. रुपयांत.',
      ],
      { vo: 1 },
    ],
    0.9,
    [
      'imran',
      ['Hand me the ten spanner. Something got into my eye.', 'दस नंबर का पाना दे। आँख में कुछ गया है।', 'दहा नंबरचा पाना दे. डोळ्यात काहीतरी गेलंय.'],
      { vo: 1 },
    ],
  );
  im.wig = 1;
  A1B.up();
  CANON.pick('m09.sunday', 'heard');
  return true;
}

/* the peas. She talks as long as the hands have something to do */
function* m9Peas(c) {
  const m = c.A.savita;
  m.look = null;
  {
    const [x, z] = m9At(-6.86, 1.75);
    A1B.stay('sit', x, CURB + 0.02, z, GRJ.yaw + PI / 2 + 0.25);
  }
  MIS.view = () => [m9P(-5.05, 1.28, 0.1), m9P(-7.05, 0.92, 1.52), 36];
  A1B.lay(M9.peas, -6.98, 0.485, 1.56);
  let hot = 2.4,
    n = 0,
    idle = 0,
    nag = 0;
  c.goal = 'Shell the peas while she talks  {act}';
  c.acts = [
    () => ({
      txt: 'Open a pod',
      fn: () => {
        hot = 2.3;
        n++;
        SFX('pod');
        PL.person.at = 0;
      },
    }),
  ];
  const say = (id, L, o) => A1B.talk([id, L, o]),
    ELSE = ['Ask me something else.', 'कुछ और पूछ।', 'दुसरं काहीतरी विचार.'],
    ask = function* (L, right, deep) {
      const left = L.map((q, i) => i);
      while (true) {
        const i = yield* ANSWER(
            '',
            null,
            left.map(k => L[k]),
            { t: 30 },
          ),
          k = left[i];
        if (k === right) return;
        m.g('no');
        yield* say('savita', deep && k === deep[0] ? deep[1] : ELSE);
        left.splice(i, 1);
      }
    };
  const talk = A1B.co(
    (function* () {
      yield* say('savita', [
        'Sit. Half of them are empty this year. One has to open them all the same.',
        'बैठ। इस साल आधी ख़ाली निकलती हैं। खोलनी तो फिर भी पड़ती हैं।',
        'बस. यंदा अर्ध्या रिकाम्याच निघतात. उघडाव्या तर लागतातच.',
      ]);
      yield* ask(
        [
          ['Where did he go at night?', 'रात को कहाँ जाते थे?', 'रात्री कुठे जायचे?'],
          ['Was somebody after him?', 'कोई उनके पीछे था?', 'कोणी त्यांच्या मागावर होतं का?'],
          ['What did he like to eat?', 'खाने में क्या पसंद था?', 'जेवायला काय आवडायचं?'],
        ],
        2,
      );
      yield* A1B.talk(
        [
          'savita',
          [
            'He ate two bhakris. I made three. The third he carried downstairs under his shirt, for the night school. He thought I did not know. I always made that one thicker.',
            'दो भाकरी खाते थे। मैं तीन बनाती थी। तीसरी क़मीज़ के नीचे छुपा के ले जाते, रात की क्लास के लिए। समझते थे मुझे पता नहीं। वो वाली मैं मोटी बनाती थी।',
            'दोन भाकऱ्या खायचे. मी तीन करायचे. तिसरी शर्टाखाली लपवून खाली न्यायचे, रात्रशाळेसाठी. वाटायचं मला माहीत नाही. ती मी जाडच करायचे.',
          ],
        ],
        0.6,
      );
      yield* ask(
        [
          ['Did he sleep well?', 'नींद आती थी उन्हें?', 'झोप लागायची का त्यांना?'],
          ['Did he talk about me?', 'मेरे बारे में कुछ कहते थे?', 'माझ्याबद्दल काही बोलायचे का?'],
          ['Was he afraid?', 'डरते थे?', 'घाबरलेले होते का?'],
        ],
        0,
        [1, ['The full ones are on your side. Go on.', 'भरी हुई तेरी तरफ़ हैं। खोल।', 'भरलेल्या तुझ्या बाजूला आहेत. उघड.']],
      );
      yield* A1B.talk(
        [
          'savita',
          [
            'No. He counted. I heard it through the wall. Conductor, two. Dressmaker, five. I say: Suresh, what are you counting? He says: plates.',
            'नहीं। गिनते रहते थे। दीवार के उस पार सुनाई देता। कंडक्टर, दो। दर्ज़िन, पाँच। मैंने कहा: क्या गिनते हो जी? बोले: थालियाँ।',
            'नाही. मोजत असायचे. भिंतीपलीकडून ऐकू यायचं. कंडक्टर, दोन. शिंपीण, पाच. म्हटलं: काय मोजताय? म्हणाले: ताटं.',
          ],
        ],
        0.8,
        ['raghu', ['Aai. On my side they are all full.', 'आई। मेरी तरफ़ तो सब भरी हुई हैं।', 'आई. माझ्या बाजूला तर सगळ्या भरलेल्याच आहेत.']],
        0.5,
        ['savita', ['Are they?', 'अच्छा?', 'हो का?']],
        0.8,
      );
    })(),
  );
  yield dt => {
    hot -= dt;
    M9.peas.scale.set(0.5 + 0.5 * sat(n / 22), 0.35 + 1.1 * sat(n / 26), 0.5 + 0.5 * sat(n / 22));
    if (hot > 0 || UI.talking || ASK.on) {
      idle = 0;
      return talk.step(dt);
    }
    if ((idle += dt) > 3 && !nag) {
      nag = 1;
      SUBS.show('savita', [
        'The hands, Arjun. The mouth runs by itself.',
        'हाथ चला, अर्जुन। मुँह तो अपने आप चलता है।',
        'हात चालव, अर्जुन. तोंड आपोआप चालतं.',
      ]);
    }
    return false;
  };
  c.acts = null;
  c.goal = '';
  A1B.up();
  {
    const [x, z] = m9At(-5.9, 1.9);
    placePlayer(x, z, GRJ.yaw + 1.2);
  }
  return true;
}
const M9TALK = {
  rustom: { n: 'Rustom Irani', txt: 'Hold the lamp for Rustom', f: m9Lamp, spot: 'bench' },
  sir: { n: 'Kulkarni Sir', txt: 'Ask Kulkarni Sir', f: m9Desk },
  gawde: { n: 'Tukaram Gawde', txt: 'Ask Tukaram Gawde', f: m9Pull },
  imran: { n: 'Imran', txt: 'Ask Imran', f: m9Stands },
  savita: { n: 'Aai', txt: 'Sit down with Aai', f: m9Peas },
};
/* free order, as long as the day lasts. Rustom and Kulkarni Sir he needs, the others he would regret */
function* m9Talks(c) {
  const T = M9.T,
    told = c.told;
  let t = MIS.x.t || 0,
    res = '';
  const mk = {};
  for (const k in M9TALK)
    if (!told.has(k)) {
      const b = c.A[k].b;
      mk[k] = marker(b.x, b.z, { icon: 'M', label: M9TALK[k].n, r: 1.6 });
    }
  const start = k => {
    c.cur = k;
    c.job = A1B.co(M9TALK[k].f(c));
  };
  if (!told.has('rustom'))
    GRJ.use('bench', M9TALK.rustom.txt, () => {
      if (!c.job && !UI.talking) start('rustom');
    });
  MIS.acts = [
    () => {
      if (c.acts) {
        for (const f of c.acts) {
          const a = f();
          if (a) return a;
        }
        return null;
      }
      if (c.job || UI.talking || PL.on) return null;
      for (const k in M9TALK) {
        if (told.has(k) || M9TALK[k].spot) continue;
        const b = c.A[k].b,
          d = k === 'imran' ? hyp(m9At(-8.8, 3.6)[0] - PL.x, m9At(-8.8, 3.6)[1] - PL.z) : hyp(b.x - PL.x, b.z - PL.z);
        if (d < 2.1) return { txt: M9TALK[k].txt, fn: () => start(k) };
      }
      return null;
    },
  ];
  yield dt => {
    t += dt;
    MIS.x.t = t;
    DAY.h = lerp(16.35, 18.8, sat(t / T));
    for (const k in mk) {
      const b = c.A[k].b;
      mk[k].hide = !!c.job || told.has(k);
      if (k === 'gawde') {
        mk[k].x = b.x;
        mk[k].z = b.z;
      }
    }
    if (c.job && c.job.step(dt)) {
      const k = c.cur,
        ok = c.job.value;
      c.job = null;
      c.acts = null;
      c.goal = '';
      if (ok) {
        told.add(k);
        MIS.x.told = [...told];
        SND.ui(1);
        if (k === 'rustom') GRJ.free('bench');
        if (mk[k]) {
          unmark(mk[k]);
          delete mk[k];
        }
        MIS.x.set = c.set || 0;
        MIS.cp(1);
      }
    }
    UI.obj(c.goal || (c.job ? '' : 'Ask those who saw him every day  ·  ' + told.size + ' / 5'));
    if (!c.goal || t > T * 0.8) MIS.bar([1 - sat(t / T), ['Daylight', 'दिन की रोशनी', 'दिवसाचा उजेड'], t > T * 0.8]);
    else MIS.bar();
    if (c.job) return false;
    if (told.size >= 5) return true;
    if (t > T) {
      if (!told.has('sir') || !told.has('rustom')) res = 'It has grown dark. What they know, they have taken home with them';
      return true;
    }
    return false;
  };
  for (const k in mk) unmark(mk[k]);
  GRJ.free('bench');
  MIS.acts = null;
  MIS.bar();
  UI.obj('');
  return res;
}

/* ============================================================ white and yellow against the lamp ============================================================ */
const M9READ = [
  [
    [
      'raghu',
      [
        '“Baban, Sushila. The tap drips.” ... Two. That is who sleeps there.',
        '“बबन, सुशीला। नल टपकता है।” ... दो। ये वो हैं जो वहाँ सोते हैं।',
        '“बबन, सुशीला. नळ गळतो.” ... दोन. तिथे झोपणारी माणसं आहेत ही.',
      ],
    ],
  ],
  [
    [
      'raghu',
      [
        '“Philomena, Rita, Olga, Flory. And the grandmother.” Dressmaker, five. ... Plates. He counted plates.',
        '“फ़िलोमेना, रीटा, ओल्गा, फ्लोरी। और नानी।” दर्ज़िन, पाँच। ... थालियाँ। वो थालियाँ गिन रहे थे।',
        '“फिलोमेना, रिटा, ओल्गा, फ्लोरी. आणि आजी.” शिंपीण, पाच. ... ताटं. ते ताटं मोजत होते.',
      ],
    ],
  ],
  [
    ['rustom', ['One and a half?', 'डेढ़?', 'दीड?']],
    ['raghu', ['“Tukaram. And a dog called Manager.”', '“तुकाराम। और मैनेजर नाम का कुत्ता।”', '“तुकाराम. आणि मॅनेजर नावाचा कुत्रा.”']],
    ['rustom', ['The dog was the one. Tukaram was the half.', 'एक तो कुत्ता था। आधा तुकाराम।', 'एक तो कुत्रा होता. अर्धा तुकाराम.']],
  ],
  [
    1.2,
    ['rustom', ['Read, dikra.', 'पढ़, दीकरा।', 'वाच, दीकरा.']],
    0.6,
    [
      'raghu',
      [
        '“Suresh, Savita, Kavya.” ... And me. Struck out. Three times.',
        '“सुरेश, सविता, काव्या।” ... और मैं। कटा हुआ। तीन बार।',
        '“सुरेश, सविता, काव्या.” ... आणि मी. खोडलेला. तीनदा.',
      ],
    ],
    0.5,
    ['rustom', ['And?', 'और?', 'आणि?']],
    ['raghu', ['And written in again. Four times.', 'और फिर लिखा हुआ। चार बार।', 'आणि परत लिहिलेला. चारदा.']],
    0.6,
    ['rustom', ['He never could throw anything away.', 'कुछ फेंकना उसके बस का था ही नहीं।', 'काही फेकून देणं त्याला कधी जमलंच नाही.']],
    1.2,
  ],
];
function* m9Slips(c) {
  const spot = GRJ.at('desk');
  {
    let go = 0;
    const mk = marker(spot[0], spot[2], { icon: 'M', label: 'His desk', r: 0.9 });
    UI.setRoute(mk);
    UI.obj('Lay white and yellow side by side under his lamp');
    GRJ.use('ledger', 'Lay out the slips', () => {
      go = 1;
    });
    GRJ.use('desk', 'Lay out the slips', () => {
      go = 1;
    });
    if (!GRJ.on())
      MIS.acts = [
        () =>
          hyp(spot[0] - PL.x, spot[2] - PL.z) < 1.2
            ? {
                txt: 'Lay out the slips',
                fn: () => {
                  go = 1;
                },
              }
            : null,
      ];
    yield () => go;
    GRJ.free('ledger');
    GRJ.free('desk');
    MIS.acts = null;
    unmark(mk);
    UI.obj('');
  }
  const r = c.A.rustom;
  if (r) r.look = 'me';
  if (!MIS.x.slip)
    yield* A1B.talk(
      [
        'raghu',
        [
          'White from his book. Yellow from the school. The same numbers.',
          'सफ़ेद उनकी बही से। पीली स्कूल से। नंबर वही।',
          'पांढरी त्यांच्या वहीतून. पिवळी शाळेतून. क्रमांक तेच.',
        ],
      ],
      [
        'rustom',
        [
          'One half shows where. The other shows who. He did gearboxes like that: two halves, and neither will turn alone.',
          'एक आधा बताता है कहाँ। दूसरा बताता है कौन। गियरबॉक्स भी ऐसे ही बनाता था: दो हिस्से, अकेले कोई नहीं घूमता।',
          'एक अर्धा सांगतो कुठे. दुसरा सांगतो कोण. गिअरबॉक्सही असेच करायचा: दोन भाग, एकटा कुठलाच फिरत नाही.',
        ],
      ],
    );
  const L = [6.86, 1.16, -1.52],
    E = [6.44, 1.42, -2.06],
    at = k => m9P(lerp(L[0], E[0], k), lerp(L[1], E[1], k), lerp(L[2], E[2], k)),
    m = M9.pair.m;
  A1B.stay('idle', spot[0], spot[1], spot[2], spot[3]);
  MIS.view = () => [m9P(...E), at(0.12), 23];
  for (let i = MIS.x.slip || 0; i < 4; i++) {
    M9.slip(M9.cw.getContext('2d'), 672, 474, i, 0);
    M9.slip(M9.cy.getContext('2d'), 672, 474, i, 1);
    const R = RNG(50 + i * 7),
      sg = R.b(0.5) ? 1 : -1;
    let x = sg * R.r(0.03, 0.046),
      y = (R.b(0.5) ? 1 : -1) * R.r(0.018, 0.03),
      rot = 0,
      s = 0,
      hot = 0,
      fit = 0,
      on = false;
    const tol = [0.0042, 0.0036, 0.0032, 0.003][i];
    UI.obj('Hold them against the lamp and move the yellow one until the lines meet');
    UI.hint('Hold {act} against the lamp, let go before it burns');
    const face = () => {
      const q = at(lerp(0.52, 0.3, s)),
        e = m9P(...E);
      m.position.set(...q);
      m.lookAt(...e);
      m.visible = true;
    };
    let done = false,
      was = 0;
    yield dt => {
      const held = !!(KEY.KeyE || (PAD.on && PAD.b[btnOf('act')] > 0.5) || M9.hold),
        [dx, dy] = A1B.hand(dt, 0.3);
      on = held;
      s = damp(s, held ? 1 : 0, 7, dt);
      hot = clamp(hot + (held ? 0.115 : -0.3) * dt, 0, 1);
      if (held !== !!was) {
        was = held;
        if (held) SFX('paper');
      }
      if (fit < 1) {
        x = clamp(x + dx, -0.05, 0.05);
        y = clamp(y - dy, -0.036, 0.036);
      }
      const d = Math.hypot(x, y);
      if (d < tol && s > 0.7) {
        fit = Math.min(1, fit + dt * 1.9);
        x = damp(x, 0, 8, dt);
        y = damp(y, 0, 8, dt);
      } else fit = Math.max(0, fit - dt * 3);
      rot = sg * d * 2.6;
      M9.fit = { x, y, s, hot, fit, tol };
      M9.show2({ x, y, r: rot, s, hot });
      face();
      MIS.bar([1 - hot, ['The paper', 'काग़ज़', 'कागद'], hot > 0.6], [sat(1 - d / 0.05), ['The lines', 'लकीरें', 'रेघा']]);
      if (fit >= 1) done = true;
      return done || hot >= 1;
    };
    if (!done) {
      M9.show2({ x, y, r: rot, s: 1, hot: 1 });
      SFX('hiss');
      burst('smoke', ...at(0.4), 5, 0, 0);
      yield A1B.wait(1.1);
      m.visible = false;
      A1B.up();
      MIS.bar();
      return 'The slip is burnt. He wrote everything twice, not three times';
    }
    SFX('click');
    MIS.bar();
    UI.obj('');
    let k = 0;
    const read = A1B.co(A1B.talk(...M9READ[i]));
    yield dt => {
      k += dt;
      hot = Math.max(0, hot - dt * 0.3);
      s = damp(s, 1, 4, dt);
      M9.show2({ x: 0, y: 0, r: 0, s, hot: 0 });
      face();
      return read.step(dt) && k > 1.4;
    };
    MIS.x.slip = i + 1;
    MIS.cp(2);
  }
  m.visible = false;
  A1B.up();
  MIS.bar();
  UI.obj('');
  CANON.know('copies', 'slips');
  return '';
}
/* his board: from now on it hangs there with everything they know */
function* m9Board(c) {
  const q = GRJ.at('case');
  let go = 0;
  CASEBOARD.live.add('M09');
  CASEBOARD.fresh();
  if (!GRJ.on() || cineOff()) return;
  const r = c.A.rustom,
    mk = marker(q[0], q[2], { icon: 'M', label: 'His board', r: 0.9 });
  if (r) {
    r.walk(...m9At(5.5, -2.9), { sp: 1.1, yaw: GRJ.yaw + 0.9 });
  }
  SUBS.show('rustom', [
    'And now? You cannot carry all that in your head. Behind you hangs his board for things that do not fit yet.',
    'और अब? इतना सब सिर में नहीं रहेगा। पीछे उसका बोर्ड टँगा है, उन चीज़ों का जो अभी बैठती नहीं।',
    'आणि आता? एवढं सगळं डोक्यात राहणार नाही. मागे त्याचा बोर्ड आहे, अजून न जुळणाऱ्या गोष्टींचा.',
  ]);
  UI.obj('Pin it to his board');
  CASEBOARD.ask = {
    txt: 'Pin it to his board',
    fn: () => {
      go = 1;
    },
  };
  yield () => go;
  CASEBOARD.ask = null;
  unmark(mk);
  UI.obj('');
  let shut = false;
  CASEBOARD.onShut = () => {
    shut = true;
  };
  let open = false;
  try {
    open = CASEBOARD.open({ force: 1, at: 'slips' });
  } catch (e) {
    console.log('case board: ' + e.message);
  }
  if (open) yield () => shut || !CASEBOARD.V.on;
  CASEBOARD.onShut = null;
}

/* ============================================================ the chair ============================================================ */
function* m9Chair(c) {
  m9Set(c, 3);
  ACTI.sky(0, 21.2);
  GRJ.set({ power: 1, sh0: 1, sh1: 1 });
  const [cx, cz] = m9At(-3.42, 1.92),
    yaw = GRJ.yaw + 0.22,
    A = c.A,
    all = ['tai', 'gawde', 'rustom', 'sir', 'shinde', 'neighbour'].map(k => A[k]).filter(Boolean);
  A.tai.look = 'me';
  yield* A1B.talk(
    ['tai', ['I am closing. Sit down for a minute.', 'बंद कर रही हूँ। एक मिनट बैठ जा।', 'बंद करतेय. एक मिनिट बस जरा.']],
    ['raghu', ['Where?', 'कहाँ?', 'कुठे?']],
  );
  A.tai.look = [cx, CURB + 0.6, cz];
  let go = 0,
    t = 0,
    n = 0;
  const mk = marker(cx, cz, { icon: 'M', label: 'His chair', r: 1 });
  UI.obj('She says nothing. She only looks at the chair');
  GRJ.use('chair', 'Sit down in his chair', () => {
    go = 1;
  });
  if (!GRJ.on())
    MIS.acts = [
      () =>
        hyp(cx - PL.x, cz - PL.z) < 1.3
          ? {
              txt: 'Sit down in his chair',
              fn: () => {
                go = 1;
              },
            }
          : null,
    ];
  yield dt => {
    t += dt;
    if (t > 35 && !n) {
      n = 1;
      SUBS.show('tai', ['It is only a chair.', 'बस एक कुर्सी है।', 'नुसती खुर्ची आहे.']);
    }
    for (const a of all) a.look = hyp(cx - PL.x, cz - PL.z) < 2.2 ? 'me' : a.look;
    return go;
  };
  GRJ.free('chair');
  MIS.acts = null;
  unmark(mk);
  UI.obj('');
  yield* film('M09_chair', c);
  /* the telephone. It has waited five years, it can wait another minute */
  A1B.stay('sit', cx, CURB, cz, yaw);
  MIS.view = () => [m9P(-2.55, 1.16, 3.35), m9P(-3.38, 1.02, 1.98), 34];
  let k = 0;
  while (true) {
    const i = yield* ANSWER(
      '',
      null,
      [
        ['(Play the message)', '(मैसेज चलाओ)', '(मेसेज ऐका)'],
        k ? ['(The tea first)', '(पहले चाय)', '(आधी चहा)'] : ['(Not yet)', '(अभी नहीं)', '(अजून नाही)'],
      ],
      { t: 1e4, mute: 1 },
    );
    if (i === 0) break;
    k++;
    yield A1B.wait(3.5);
    if (k > 2) break;
  }
  A1B.up();
  yield* film('M09_voice', c);
}

/* ============================================================ the films ============================================================ */
SCN.M09_open = {
  /* a stranger wants to sit down */
  place(S, c) {
    m9Set(c, 1);
    S.go(...m9At(-3.4, 3.4));
    S.sky({ h: 16.35, rain: 0, cover: 0.35 });
    GRJ.set({ power: 0, sh0: 1, sh1: 1 });
    if (GRJ.on()) for (const s of RATHOD.sh) s.k = s.w;
    const A = c.A;
    for (const k of ['tai', 'gawde', 'rustom', 'savita']) S.use(k, A[k]);
    A.gawde.put(...m9At(0.6, 5.4), GRJ.yaw - 1.9);
    A.rustom.put(...m9At(-1.0, 0.7), GRJ.yaw - 0.8);
    S.hero(...m9At(0.4, 1.1), GRJ.yaw - 1.2);
    S.prop('glass', ...m9At(-4.72, 1.76), 0, CURB + 0.24);
    S.side = 1;
    S.yaw = GRJ.yaw;
    const w = S.cast('courier9', ...m9At(-4.4, 2.75), GRJ.yaw + PI * 0.9);
    w.hold('R', 'glass');
    A.tai.look = null;
  },
  *run(S, c) {
    const w = S.A.courier9,
      t = S.A.tai,
      g = S.A.gawde,
      u = S.A.rustom,
      r = S.A.raghu,
      G = m9P,
      CH = G(-3.42, 0.55, 1.92);
    S.cut(S.wide(G(-1.9, 0.72, 3.5), G(-3.7, 0.55, 1.95), { p2: G(-2.2, 0.74, 3.3), d: 6, fov: 34, see: [], name: 'the chair' }));
    S.card();
    yield 2.2;
    w.look = CH;
    w.walk(...m9At(-3.42, 2.42), { sp: 0.9, yaw: GRJ.yaw + 0.22 });
    S.cut(S.wide(G(-1.2, 1.35, 4.5), G(-3.7, 0.95, 2.1), { fov: 40, see: [w, t], name: 'he turns round to sit' }));
    yield* S.until(S.there(w), 5);
    w.g('hips', { d: 0.8 });
    yield 0.45;
    yield* S.say('tai', ['Not that one!', 'वो वाली नहीं!', 'ती नाही!'], { shot: S.close(t, w, { d: 1.5 }), gap: 0 });
    yield* S.say('gawde', ['Arre, up!', 'अरे, उठ!', 'अरे, ऊठ!'], { shot: S.close(g, w, { d: 1.7, ang: 0.2 }), gap: 0 });
    yield* S.say('rustom', ['Dikra, no!', 'दीकरा, नहीं!', 'दीकरा, नको!'], { shot: S.close(u, w, { d: 1.6, ang: -0.2 }), gap: 0.2 });
    w.look = t;
    yield* S.say('courier9', ['Is it broken?', 'टूटी है क्या?', 'मोडलीय का?'], { to: 'tai', shot: S.two(w, t, { d: 2.3 }), gap: 0.2 });
    yield* S.say('tai', ['Since 1986.', '1986 से।', '1986 पासून.'], { to: 'courier9', k: 'close', gap: 0.5 });
    yield* S.say('courier9', ['It has been broken since 1986?', '1986 से टूटी पड़ी है?', '1986 पासून मोडलेली?'], {
      to: 'tai',
      k: 'close',
      gap: 0.2,
    });
    yield* S.say(
      'tai',
      ['Taken. Drink standing, it goes down straighter.', 'किसी की है। खड़े-खड़े पी, सीधी उतरेगी।', 'कोणाचीतरी आहे. उभ्याने पी, सरळ उतरेल.'],
      { to: 'courier9', k: 'over', gap: 0.4 },
    );
    w.look = G(-4.72, 0.3, 1.76);
    yield* S.say('courier9', ['And whose tea is that?', 'और वो चाय किसकी है?', 'आणि तो चहा कोणाचा?'], { stay: 1, gap: 0.4 });
    t.look = r;
    S.cut(S.close(t, r, { d: 1.4, ang: 0.2 }));
    yield 0.8;
    yield* S.say('tai', ['Also taken.', 'वो भी किसी की है।', 'तोही कोणाचातरी.'], { stay: 1, gap: 0.6 });
    S.cut(S.close(r, t, { d: 1.7, ang: 0.3 }));
    r.look = CH;
    yield 0.6;
    yield* S.say(
      'raghu',
      [
        'For five years I had one message from him, and never played it. These people had him every day.',
        'पाँच साल मेरे पास उनका एक मैसेज था, और वो भी कभी चलाया नहीं। इन लोगों के पास वो रोज़ थे।',
        'पाच वर्षं माझ्याकडे त्यांचा एक मेसेज होता, तोही कधी ऐकला नाही. या माणसांकडे ते रोज होते.',
      ],
      { vo: 1, stay: 1, gap: 0.8 },
    );
  },
  end(S, c) {
    const k = c.k;
    m9Set(c, 1);
    void k;
    GRJ.set({ power: 0, sh0: 1, sh1: 1 });
    if (GRJ.on()) for (const s of RATHOD.sh) s.k = s.w;
    const A = c.A;
    A.rustom.put(...m9At(7.86, -6.72), GRJ.yaw + PI / 2);
    A.gawde.put(...m9At(7.9, 9.3), GRJ.yaw + PI - 0.5);
    for (const a of Object.values(A)) a.look = null;
    const [x, z] = m9At(-1.4, 2.3);
    placePlayer(x, z, GRJ.yaw - 1.2);
    if (S) S.yaw = GRJ.yaw - 1.2;
  },
  again: () => M9.watch(1),
};
SCN.M09_light = {
  /* the current comes back, and the whole lane says so */
  place(S, c) {
    m9Set(c, 2);
    S.go(...m9At(1.5, 1.2));
    S.sky({ h: 19.15, rain: 0, cover: 0.5 });
    GRJ.set({ power: 0, sh0: 1, sh1: 1 });
    S.hero(...m9At(4.4, -1.4), GRJ.yaw + PI * 0.8);
    S.use('rustom', c.A.rustom);
    c.A.rustom.put(...m9At(5.5, -2.1), GRJ.yaw - 0.6);
    S.A.raghu.hold('L', 'envelope');
    S.side = 1;
    S.yaw = GRJ.yaw + 1;
  },
  *run(S, c) {
    const r = S.A.raghu,
      u = S.A.rustom,
      G = m9P;
    r.look = u;
    u.look = r;
    S.cut(S.two(r, u, { d: 2.2 }));
    yield 0.5;
    yield* S.say(
      'rustom',
      [
        'Three hours without current. In that time your father would have rewired the street.',
        'तीन घंटे से बिजली नहीं। इतने में तेरे बाप ने पूरी गली की वायरिंग कर दी होती।',
        'तीन तास वीज नाही. एवढ्यात तुझ्या बापाने अख्ख्या गल्लीचं वायरिंग केलं असतं.',
      ],
      { stay: 1, gap: 0.3 },
    );
    S.cut(S.wide(G(3.0, 1.5, -0.6), G(7.4, 1.2, -2.0), { fov: 44, see: [], name: 'the lamp' }));
    yield 0.6;
    GRJ.set({ power: 1 }, true);
    S.sfx('ring', ['the whole lane: “Aaaah!”', 'पूरी गली: “आऽऽऽ!”', 'अख्खी गल्ली: “आऽऽऽ!”']);
    yield 1.9;
    yield* S.say('rustom', ['Look at that. She burns.', 'देख। जल रहा है।', 'बघ. पेटला.'], { shot: S.close(u, r, { d: 1.6 }), gap: 0.7 });
  },
  end(S, c) {
    m9Set(c, 2);
    GRJ.set({ power: 1, sh0: 1, sh1: 1 });
    c.A.rustom.put(...m9At(5.4, -4.1), GRJ.yaw + 1.4);
    const [x, z] = m9At(4.6, -1.2);
    placePlayer(x, z, GRJ.yaw + PI * 0.7);
    if (S) S.yaw = GRJ.yaw + PI * 0.7;
  },
  again: () => M9.watch(2),
};
SCN.M09_chair = {
  /* nobody says a word */
  place(S, c) {
    m9Set(c, 3);
    const [x, z] = m9At(-3.42, 1.92),
      A = c.A;
    S.go(x, z);
    S.sky({ h: 21.2, rain: 0, cover: 0.4 });
    GRJ.set({ power: 1 });
    const r = S.hero(x, z, GRJ.yaw + 0.22);
    r.sit(x, z, GRJ.yaw + 0.22, CURB + 0.46);
    for (const k of ['tai', 'gawde', 'rustom', 'sir', 'shinde', 'neighbour'])
      if (A[k]) {
        S.use(k, A[k]);
        A[k].look = r;
      }
    S.side = -1;
    S.yaw = GRJ.yaw + 0.22;
  },
  *run(S, c) {
    const A = c.A,
      r = S.A.raghu,
      t = S.A.tai,
      G = m9P;
    S.cut(S.wide(G(-0.6, 1.3, 5.3), G(-3.5, 0.95, 1.9), { p2: G(-1.0, 1.28, 4.9), d: 8, fov: 38, see: [r], name: 'he sits' }));
    S.sfx('steps', ['nobody says a word', 'कोई एक शब्द नहीं कहता', 'कोणी एक शब्द बोलत नाही']);
    yield 2.4;
    for (const [k, d] of [
      ['gawde', 1.7],
      ['shinde', 1.8],
      ['neighbour', 1.8],
    ])
      if (A[k]) {
        S.cut(S.close(A[k], r, { d, ang: 0.25 }));
        yield 1.15;
        A[k].look = null;
        yield 0.35;
      }
    if (A.gawde) A.gawde.turn(GRJ.yaw + 1.4);
    t.hold('R', 'glass');
    t.walk(...m9At(-3.95, 2.62), { sp: 0.9, yaw: GRJ.yaw + 2.2 });
    S.cut(S.two(r, t, { d: 2.0 }));
    t.look = r;
    yield* S.until(S.there(t), 4);
    t.g('give');
    yield 0.6;
    t.hold('R', null);
    r.hold('R', 'glass');
    S.prop('glass', ...m9At(-3.02, 2.22), 0);
    yield 0.6;
    yield* S.say(
      'tai',
      [
        'Two glasses a day. One he drank. One he let go cold.',
        'दिन के दो गिलास। एक पीते थे। एक ठंडी होने देते थे।',
        'दिवसाला दोन ग्लास. एक प्यायचे. एक गार होऊ द्यायचे.',
      ],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
    yield* S.say('raghu', ['Why?', 'क्यों?', 'का?'], { to: 'tai', k: 'close', gap: 0.9 });
    yield* S.say('tai', ['“In case the boy comes.”', '“लड़का आ गया तो।”', '“पोरगा आला तर.”'], { to: 'raghu', k: 'close', gap: 2.6 });
    S.cut(S.close(r, t, { d: 1.35, ang: 0.3, fov: 24 }));
    r.look = G(-3.02, 0.2, 2.22);
    yield 2.0;
    yield* S.say(
      'tai',
      [
        'Five years. I said: Suresh, tea does not keep that long. He says: then make it fresh.',
        'पाँच साल। मैंने कहा: सुरेश, चाय इतना नहीं टिकती। बोले: तो रोज़ ताज़ी बना।',
        'पाच वर्षं. मी म्हणाले: सुरेश, चहा एवढा टिकत नाही. म्हणाले: मग रोज ताजा कर.',
      ],
      { to: 'raghu', k: 'over', gap: 0.9 },
    );
    t.g('pat');
    yield* S.say('tai', ['That one there is still warm.', 'वो वाली अभी गरम है।', 'तो तिथला अजून गरम आहे.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.6,
    });
    t.look = null;
    t.walk(...m9At(-4.62, 1.0), { sp: 0.9, yaw: GRJ.yaw });
    S.cut(S.wide(G(-1.4, 1.25, 4.4), G(-3.5, 0.9, 1.95), { p2: G(-2.2, 1.18, 3.6), d: 5, fov: 34, see: [r], name: 'alone' }));
    yield 2.6;
  },
  end(S, c) {
    m9Set(c, 3);
    GRJ.set({ power: 1 });
    const [x, z] = m9At(-3.42, 1.92);
    c.A.tai.put(...m9At(-4.62, 0.92), GRJ.yaw);
    for (const a of Object.values(c.A)) a.look = null;
    placePlayer(x, z, GRJ.yaw + 0.22);
    if (S) S.yaw = GRJ.yaw + 0.22;
  },
  again: () => M9.watch(3),
};
SCN.M09_voice = {
  /* thirty-one seconds. After that a telephone rings one floor up */
  place(S, c) {
    m9Set(c, 3);
    const [x, z] = m9At(-3.42, 1.92),
      A = c.A;
    S.go(x, z);
    S.sky({ h: 21.4, rain: 0, cover: 0.4 });
    GRJ.set({ power: 1 });
    const r = S.hero(x, z, GRJ.yaw + 0.22);
    r.sit(x, z, GRJ.yaw + 0.22, CURB + 0.46);
    r.hold('R', 'phone');
    r.hold('L', 'glass');
    for (const k of ['gawde', 'shinde', 'neighbour', 'sir', 'rustom'])
      if (A[k]) {
        A[k].leave();
        delete A[k];
      }
    S.use('tai', A.tai);
    A.tai.look = null;
    S.prop('glass', ...m9At(-3.02, 2.22), 0);
    S.side = -1;
    S.yaw = GRJ.yaw + 0.22;
    const [a, b] = m9At(0.6, 0.55),
      m = S.cast('savita', a, b, GRJ.yaw, CURB + (typeof RTH !== 'undefined' ? RTH.y1 : 4.5));
    m.floor = CURB + (typeof RTH !== 'undefined' ? RTH.y1 : 4.5);
    m.look = null;
  },
  *run(S, c) {
    const r = S.A.raghu,
      m = S.A.savita,
      G = m9P,
      V = CANON.VOICE.say;
    r.look = G(-3.2, 0.95, 2.4);
    S.cut(S.close(r, null, { d: 1.5, ang: 0.35, fov: 26 }));
    S.sfx('beep', ['one message. 31 seconds', 'एक मैसेज। 31 सेकंड', 'एक मेसेज. 31 सेकंद']);
    yield 1.4;
    const shots = [
      () => S.wide(G(-2.5, 1.12, 3.15), G(-3.42, 1.13, 1.98), { p2: G(-2.62, 1.14, 3.02), d: 9, fov: 34, see: [r], name: 'he listens' }),
      null,
      () => S.wide(G(-3.0, 0.55, 3.1), G(-3.05, 0.22, 2.2), { p2: G(-3.0, 0.5, 2.95), d: 7, fov: 26, see: [], name: 'the second glass' }),
      () => S.close(r, null, { d: 1.2, ang: -0.25, fov: 22 }),
      null,
    ];
    for (let i = 0; i < V.length; i++) {
      if (shots[i]) S.cut(shots[i]());
      yield* S.say('suresh', V[i].t, { stay: 1, phone: 1, vo: 1, gap: V[i].gap });
    }
    r.look = undefined;
    S.cut(
      S.wide(G(-0.2, 1.5, 6.6), G(-3.0, 1.3, 1.5), { p2: G(0.1, 1.7, 7.2), d: 10, fov: 40, see: [r], name: 'the lane after the message' }),
    );
    yield 3.4;
    r.hold('R', 'phone', 'ear');
    S.cut(S.wide(G(-1.2, 2.3, 8.4), G(-1.5, 3.4, 0.9), { fov: 51, see: [r, m], name: 'one floor up' }));
    S.sfx('ring', ['one floor up a telephone rings', 'एक मंज़िल ऊपर फ़ोन बजता है', 'एक मजला वर फोन वाजतो']);
    yield 2.2;
    m.hold('R', 'phone', 'ear');
    yield* S.say('savita', ['Yes?', 'हाँ?', 'हं?'], { stay: 1, phone: 1, gap: 0.2 });
    yield* S.say('raghu', ['It is me.', 'मैं हूँ।', 'मी आहे.'], { stay: 1, gap: 0.3 });
    yield* S.say('savita', ['Where are you?', 'कहाँ है तू?', 'कुठे आहेस?'], { stay: 1, phone: 1, gap: 0.1 });
    yield* S.say('raghu', ['Downstairs.', 'नीचे।', 'खाली.'], { shot: S.close(r, null, { d: 1.5, ang: 0.3 }), gap: 0.8 });
    m.look = r;
    yield* S.say('savita', ['Then why do you telephone?', 'तो फ़ोन क्यों कर रहा है?', 'मग फोन कशाला करतोस?'], {
      shot: S.close(m, r, { d: 1.7 }),
      gap: 0.4,
    });
    yield* S.say(
      'raghu',
      [
        'Somebody said I should call you. Not him. You.',
        'किसी ने कहा, तुझे फ़ोन करूँ। उसे नहीं। तुझे।',
        'कोणीतरी म्हणालं, तुला फोन कर. त्यांना नको. तुला.',
      ],
      { shot: S.close(r, null, { d: 1.3, ang: 0.25, fov: 24 }), gap: 2.2 },
    );
    yield* S.say('savita', ['Have you eaten?', 'खाना खाया?', 'जेवलास?'], { shot: S.close(m, r, { d: 1.4 }), gap: 0.5 });
    yield* S.say('raghu', ['No. Have you?', 'नहीं। तूने?', 'नाही. तू?'], { shot: S.close(r, null, { d: 1.4, ang: 0.3 }), gap: 1.3 });
    yield* S.say('savita', ['There are peas.', 'मटर है।', 'मटार आहेत.'], { shot: S.close(m, r, { d: 1.5 }), gap: 1.0 });
    m.hold('R', null);
    r.hold('R', null);
    r.look = G(-3.02, 0.2, 2.22);
    S.cut(S.close(r, null, { d: 1.9, ang: 0.4 }));
    r.hold('L', null);
    r.hold('R', 'glass');
    r.sip = -1.7;
    yield 2.4;
    yield* S.dip(() => {
      r.hold('R', null);
      r.put(...m9At(-4.3, -0.2), GRJ.yaw + PI);
      r.walk(...m9At(-4.1, -3.2), { sp: 1.1 });
      S.things.length = 0;
      S.prop('glass', ...m9At(-3.02, 2.22), 0);
      S.prop('glass', ...m9At(-2.9, 2.12), 0);
      S.cut(
        S.wide(G(-1.7, 0.7, 3.5), G(-3.35, 0.52, 1.95), {
          p2: G(-1.9, 0.72, 3.35),
          d: 9,
          fov: 32,
          see: [],
          name: 'the chair, two glasses',
        }),
      );
    });
    yield 3.6;
  },
  end(S, c) {
    m9Clean();
    GRJ.set({ power: 1, sh0: 1, sh1: 1 });
    const [x, z] = m9At(-2.6, 2.9);
    placePlayer(x, z, GRJ.yaw);
    if (S) S.yaw = GRJ.yaw;
  },
  again: () => M9.watch(3),
};
M9.watch = k => {
  const c = { show: 1, A: {}, told: new Set(), set: 0 };
  if (M9.c) m9Clean();
  M9.c = c;
  void k;
  return c;
};
{
  const f = CINE.reelStep;
  CINE.reelStep = function () {
    const R = this.reel;
    f.call(this);
    if (R && !this.reel && M9.c && M9.c.show) m9Clean();
  };
}

/* ============================================================ the mission ============================================================ */
campaign({
  id: 'M09',
  title: 'The Empty Chair',
  dev: 'रिकामी खुर्ची',
  act: 'Act I',
  brief: 'Nobody sits in the green chair at the tea stall. Ask the lane why.',
  at: () => m9At(-2.2, 3.4),
  medal: ['Let all five of them tell you something', () => (MIS.x.told || []).length >= 5],
  medal2: ['Rustom never has to ask for light', () => (MIS.x.told || []).includes('rustom') && !MIS.x.dark],
  films: ['M09_open', 'M09_light', 'M09_chair', 'M09_voice'],
  faces: ['tai', 'rustom', 'savita', 'sir', 'gawde', 'imran', 'shinde', 'neighbour'],
  told: [
    'Everybody in the lane had a piece of him. Kulkarni Sir had eleven beginnings of a letter. The white slip says where, the yellow one says who, and only together do they say that somebody lived there. And Tai has poured two glasses a day for five years. One of them was mine.',
    'गली में हर किसी के पास उनका एक टुकड़ा था। कुलकर्णी सर के पास एक चिट्ठी की ग्यारह शुरुआतें। सफ़ेद पर्ची बताती है कहाँ, पीली बताती है कौन, और साथ मिलकर ही बताती हैं कि वहाँ कोई रहता था। और ताई पाँच साल से रोज़ दो गिलास भरती रहीं। एक मेरा था।',
    'गल्लीत प्रत्येकाकडे त्यांचा एक तुकडा होता. कुलकर्णी सरांकडे एका पत्राच्या अकरा सुरुवाती. पांढरी चिठ्ठी सांगते कुठे, पिवळी सांगते कोण, आणि दोन्ही मिळूनच सांगतात की तिथे कोणीतरी राहत होतं. आणि ताई पाच वर्षं रोज दोन ग्लास भरत होत्या. त्यातला एक माझा होता.',
  ],
  *run() {
    const k = MIS.take();
    m9Clean();
    A1B.begin(k);
    const c = (M9.c = { A: {}, told: new Set(MIS.x.told || []), set: MIS.x.set || 0 }),
      bad = w => ({ fail: w });
    MIS.quiet();
    campDay(9);
    ACTI.sky(0, k < 2 ? 16.35 : k < 3 ? 19.2 : 21.2);
    GRJ.set({ rustom: 1, power: k < 2 ? 0 : 1, sh0: 1, sh1: 1 });
    if (k < 1) {
      yield* film('M09_open', c);
      MIS.cp(1);
    } else if (k < 2) SCN.M09_open.end(null, c);
    if (k < 2) {
      const e = yield* m9Talks(c);
      if (e) return bad(e);
      yield* film('M09_light', c);
      MIS.cp(2);
    } else SCN.M09_light.end(null, c);
    if (k < 3) {
      const e = yield* m9Slips(c);
      if (e) return bad(e);
      yield* m9Board(c);
      MIS.cp(3);
    }
    {
      const [x, z] = m9At(-1.2, 2.9);
      if (k > 2) placePlayer(x, z, GRJ.yaw - 1.2);
      else if (!cineOff()) {
        A1B.dark(() => {
          placePlayer(x, z, GRJ.yaw - 1.2);
          m9Set(c, 3);
          setHour(21.2);
        });
        yield () => !GAME.fade;
      }
    }
    yield* m9Chair(c);
    CANON.add('tai', 10, 'You sat down in his chair');
    CANON.add('family', 4, 'You telephoned upstairs');
    CANON.add('trust.workshop', 3, 'You asked, and listened');
    return MIS.pay(0);
  },
});
storyWords(`Ask those who saw him every day|उनसे पूछें जो उन्हें रोज़ देखते थे|त्यांना रोज पाहणाऱ्यांना विचारा
Kulkarni Sir|कुलकर्णी सर|कुलकर्णी सर
Aai|आई|आई
Hold the lamp for Rustom|रुस्तम के लिए बत्ती पकड़ें|रुस्तमसाठी दिवा धरा
Keep the light on his hand  {look}|रोशनी उनके हाथ पर रखें  {look}|उजेड त्यांच्या हातावर ठेवा  {look}
Ask Kulkarni Sir|कुलकर्णी सर से पूछें|कुलकर्णी सरांना विचारा
Ask Imran|इमरान से पूछें|इम्रानला विचारा
Sit down with Aai|आई के पास बैठें|आईजवळ बसा
The last row|आख़िरी बेंच|शेवटचा बाक
Sit down in the last row|आख़िरी बेंच पर बैठें|शेवटच्या बाकावर बसा
Sit down|बैठें|बसा
Lift the lid|ढक्कन उठाएँ|झाकण उचला
Lift the lid  {act}|ढक्कन उठाएँ  {act}|झाकण उचला  {act}
Read what he wrote|पढ़ें, उन्होंने क्या लिखा|त्यांनी काय लिहिलं ते वाचा
Next letter|अगली चिट्ठी|पुढचं पत्र
The handcart|हाथगाड़ी|हातगाडी
Take the crossbar  {enter}|डंडा थामें  {enter}|दांडा धरा  {enter}
The corner|नुक्कड़|कोपरा
Pull her to the corner|इसे नुक्कड़ तक खींचें|हिला कोपऱ्यापर्यंत ओढा
Let him finish|उन्हें बात पूरी करने दें|त्यांना बोलणं पूर्ण करू द्या
Baba’s hook|बाबा का हुक|बाबांचा हुक
Fetch the two stands from Baba’s hook|बाबा के हुक से दोनों स्टैंड लाएँ|बाबांच्या हुकावरून दोन्ही स्टँड आणा
Take both stands|दोनों स्टैंड लें|दोन्ही स्टँड घ्या
Two stands|दो स्टैंड|दोन स्टँड
One stand|एक स्टैंड|एक स्टँड
The first stand|पहला स्टैंड|पहिला स्टँड
The second stand|दूसरा स्टैंड|दुसरा स्टँड
Put the stands under the car|स्टैंड गाड़ी के नीचे लगाएँ|स्टँड गाडीखाली लावा
Now the second one|अब दूसरा|आता दुसरा
Set the first stand|पहला स्टैंड लगाएँ|पहिला स्टँड लावा
Set the second stand|दूसरा स्टैंड लगाएँ|दुसरा स्टँड लावा
Shell the peas while she talks  {act}|वो बात करें, तब तक मटर छीलें  {act}|ती बोलतेय तोवर मटार सोला  {act}
Open a pod|एक फली खोलें|एक शेंग सोला
It has grown dark. What they know, they have taken home with them|अँधेरा हो गया। जो उन्हें पता था, वो अपने साथ घर ले गए|अंधार पडला. त्यांना जे माहीत होतं, ते ते घरी घेऊन गेले
His desk|उनकी मेज़|त्यांचं टेबल
Lay white and yellow side by side under his lamp|सफ़ेद और पीली पर्चियाँ उनके लैंप के नीचे रखें|पांढऱ्या आणि पिवळ्या चिठ्ठ्या त्यांच्या दिव्याखाली ठेवा
Lay out the slips|पर्चियाँ बिछाएँ|चिठ्ठ्या मांडा
Hold them against the lamp and move the yellow one until the lines meet|लैंप के आगे रखें, और पीली को तब तक सरकाएँ जब तक लकीरें मिल न जाएँ|दिव्यासमोर धरा, आणि रेघा जुळेपर्यंत पिवळी सरकवा
Hold {act} against the lamp, let go before it burns|{act} दबाए रखें तो लैंप के आगे, जलने से पहले छोड़ दें|{act} दाबून धरा म्हणजे दिव्यासमोर, जळायच्या आत सोडा
The slip is burnt. He wrote everything twice, not three times|पर्ची जल गई। उन्होंने सब दो बार लिखा था, तीन बार नहीं|चिठ्ठी जळाली. त्यांनी सगळं दोनदा लिहिलं होतं, तीनदा नाही
His board|उनका बोर्ड|त्यांचा बोर्ड
Pin it to his board|उनके बोर्ड पर लगाएँ|त्यांच्या बोर्डवर लावा
His chair|उनकी कुर्सी|त्यांची खुर्ची
She says nothing. She only looks at the chair|वो कुछ नहीं कहतीं। बस कुर्सी को देखती हैं|त्या काहीच बोलत नाहीत. फक्त खुर्चीकडे बघतात
Sit down in his chair|उनकी कुर्सी पर बैठें|त्यांच्या खुर्चीत बसा
Nobody sits in the green chair at the tea stall. Ask the lane why.|चाय की दुकान पर हरी कुर्सी पे कोई नहीं बैठता। गली से पूछो, क्यों।|चहाच्या टपरीवरच्या हिरव्या खुर्चीत कोणी बसत नाही. गल्लीला विचारा, का.
Let all five of them tell you something|पाँचों से कुछ न कुछ सुनें|पाचही जणांकडून काहीतरी ऐका
Rustom never has to ask for light|रुस्तम को एक बार भी बत्ती न माँगनी पड़े|रुस्तमला एकदाही दिवा मागावा लागू नये
Start: The Empty Chair|शुरू करें: खाली कुर्सी|सुरू करा: रिकामी खुर्ची`);
