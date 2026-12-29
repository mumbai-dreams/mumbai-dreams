/* ============================================================
   19ga  THE TOY SHOP: how the invented weapons look and sound. Nothing here is a model of anything real:
         Popat, a parrot that spits glass marbles; Dabba, a taxi-coloured crank organ fed from a tiffin box; Dhappa, a dholak that throws rubber balls.
         Held things have their origin in the middle of the closed right hand: x to the left, y up along the grip, z the way it points.
         MUZ = where the ball comes out, FORE = where the left hand holds on, both in that frame
   ============================================================ */
const { MUZ, FORE, MAGAT, HOLSTER } = (() => {
  const G = ITEMGEO,
    B = {
      green: 0x2f9a3c,
      dark: 0x1d6b32,
      red: 0xc8321f,
      cream: 0xf6efd8,
      black: 0x171513,
      yellow: 0xf2b21a,
      steel: 0xd3d8da,
      brass: 0xd9a441,
    };
  const RX = a => new M4().makeRotationX(a),
    at = (x, y, z, m) => {
      const q = m ? m.clone() : new M4();
      q.elements[12] = x;
      q.elements[13] = y;
      q.elements[14] = z;
      return q;
    },
    inn = (g, m, f) => {
      g.push();
      g.mtx(g.m ? g.m.clone().multiply(m) : m);
      f();
      g.pop();
    };
  /* turned about the z axis: P = [[r, z], ...] from the back to the front, sx and sy squeeze it */
  const along = (g, x, y, P, seg = 12, sx = 1, sy = 1) =>
    inn(g, at(x, y, 0, new M4().makeScale(sx, sy, 1).multiply(RX(PI / 2))), () => g.lathe(0, 0, P, seg));
  const orb = (g, x, y, z, r, seg = 10, sx = 1, sy = 1, sz = 1) =>
    inn(g, at(x, y, z, new M4().makeScale(sx, sy, sz)), () =>
      g.lathe(
        0,
        0,
        [
          [0.001, -r],
          [r * 0.5, -r * 0.866],
          [r * 0.866, -r * 0.5],
          [r, 0],
          [r * 0.866, r * 0.5],
          [r * 0.5, r * 0.866],
          [0.001, r],
        ],
        seg,
      ),
    );
  const MUZ = { popat: [0, 0.044, 0.176], dabba: [0, 0.056, 0.545], dhappa: [0, 0.1, 0.44], gulel: [0, 0.108, 0.03], rocket: [0, 0.3, 0] },
    FORE = { dabba: [0, -0.028, 0.235], dhappa: [0, -0.018, 0.262] },
    MAGAT = { popat: [0, 0.0125, 0.1], dabba: [0, 0.0775, 0.09], dhappa: [0, 0.125, 0.2] };

  /* ---------- Popat: green enamel, red beak, a glass tube of marbles under the throat ---------- */
  G.h_popat = g => {
    g.mat(K.wood, 0xc98a4e, 0.42);
    g.tube(
      [
        [0, -0.066, -0.022],
        [0, -0.048, -0.0145],
        [0, -0.02, -0.005],
        [0, 0.02, 0.001],
      ],
      0.0172,
      10,
      0.015,
    );
    orb(g, 0, -0.066, -0.022, 0.0186, 10, 1, 0.62, 1);
    g.mat(K.brass, 0xffffff, 0.3, 0.9);
    for (const y of [-0.036, 0.004])
      g.tube(
        [
          [0, y, y * 0.28 - 0.001],
          [0, y + 0.004, y * 0.28],
        ],
        0.0182,
        12,
      );
    /* breast, neck and head in one line */ g.mat(K.plain, B.green, 0.26);
    along(
      g,
      0,
      0.045,
      [
        [0.003, -0.088],
        [0.0095, -0.078],
        [0.0185, -0.045],
        [0.0245, -0.005],
        [0.025, 0.03],
        [0.0215, 0.06],
        [0.019, 0.08],
        [0.0205, 0.098],
        [0.0238, 0.116],
        [0.0236, 0.134],
        [0.018, 0.15],
        [0.012, 0.157],
        [0.0095, 0.157],
      ],
      18,
      1,
      1.08,
    );
    g.mat(K.plain, 0x8fc53a, 0.32);
    along(
      g,
      0,
      0.0385,
      [
        [0.002, -0.04],
        [0.0175, -0.01],
        [0.0225, 0.03],
        [0.019, 0.058],
        [0.004, 0.074],
      ],
      14,
      0.82,
      1.0,
    );
    /* the collar of a ring-necked parrot */ g.mat(K.plain, 0xd6476a, 0.4);
    along(
      g,
      0,
      0.045,
      [
        [0.02, 0.072],
        [0.0222, 0.0745],
        [0.0222, 0.0785],
        [0.02, 0.081],
      ],
      18,
      1,
      1.08,
    );
    g.mat(K.plain, B.black, 0.4);
    along(
      g,
      0,
      0.045,
      [
        [0.0212, 0.0665],
        [0.0222, 0.068],
        [0.0222, 0.071],
        [0.0205, 0.0725],
      ],
      18,
      1,
      1.08,
    );
    /* wings folded along the sides, blue at the tips */ for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        g.mat(K.plain, [0x237a35, 0x1f6d35, 0x1b6a52, 0x1d5f8a][i], 0.34);
        orb(g, s * (0.0232 - i * 0.0008), 0.05 - i * 0.0055, 0.022 - i * 0.026, 0.027 - i * 0.002, 10, 0.2, 0.5, 1.0);
      }
      /* eye */ g.mat(K.plain, 0xf7f2e2, 0.2);
      orb(g, s * 0.0205, 0.0545, 0.1225, 0.0072, 10, 0.55, 1, 1);
      g.mat(K.plain, B.black, 0.12);
      orb(g, s * 0.024, 0.0545, 0.124, 0.0038, 8, 0.55, 1, 1);
    }
    /* the hooked beak and the brass mouth */ g.mat(K.plain, B.red, 0.22);
    g.tube(
      [
        [0, 0.054, 0.14],
        [0, 0.0615, 0.158],
        [0, 0.0595, 0.178],
        [0, 0.049, 0.189],
        [0, 0.038, 0.1885],
      ],
      0.015,
      10,
      0.0022,
    );
    g.tube(
      [
        [0, 0.034, 0.144],
        [0, 0.0285, 0.16],
        [0, 0.0275, 0.171],
      ],
      0.01,
      9,
      0.003,
    );
    g.mat(K.brass, 0xffffff, 0.28, 0.9);
    along(
      g,
      0,
      0.044,
      [
        [0.0092, 0.15],
        [0.0104, 0.151],
        [0.0104, 0.1755],
        [0.0084, 0.176],
        [0.008, 0.156],
      ],
      12,
    );
    g.mat(K.plain, 0x0c0b0a, 0.9);
    along(
      g,
      0,
      0.044,
      [
        [0.0082, 0.162],
        [0.001, 0.1605],
      ],
      10,
    );
    /* tail feathers: the lever he cocks */ for (const [x, c, l] of [
      [-0.0085, 0x1d5f8a, 0.06],
      [0.0085, 0x1d5f8a, 0.06],
      [0, 0x2a8fb0, 0.078],
    ]) {
      g.mat(K.plain, c, 0.36);
      inn(g, at(x, 0.048 + (x ? 0 : 0.004), -0.08, RX(-0.1).multiply(new M4().makeRotationY(-x * 14))), () => {
        g.box(-0.0065, -0.002, -l, 0.0065, 0.002, 0);
        g.box(-0.0045, -0.0016, -l - 0.01, 0.0045, 0.0016, -l);
      });
    }
    /* guard and trigger, and two rings that hold the glass */ g.mat(K.brass, 0xffffff, 0.3, 0.9);
    g.tube(
      [
        [0, 0.024, 0.048],
        [0, 0.0, 0.046],
        [0, -0.008, 0.034],
        [0, -0.004, 0.018],
        [0, 0.004, 0.01],
      ],
      0.0024,
      6,
    );
    g.tube(
      [
        [0, 0.022, 0.028],
        [0, 0.008, 0.031],
        [0, 0.002, 0.036],
      ],
      0.0028,
      6,
    );
    for (const z of [0.052, 0.146])
      along(
        g,
        0,
        0.0125,
        [
          [0.0112, z - 0.0035],
          [0.0128, z - 0.0025],
          [0.0128, z + 0.0025],
          [0.0112, z + 0.0035],
        ],
        12,
      );
    g.tube(
      [
        [0, 0.024, 0.052],
        [0, 0.031, 0.052],
      ],
      0.003,
      5,
    );
    g.tube(
      [
        [0, 0.024, 0.146],
        [0, 0.032, 0.146],
      ],
      0.003,
      5,
    );
  };
  /* the tube: two brass caps and thin bars like a lantern, so that the marbles in it can be counted. They are drawn one by one */
  G.h_ptube = g => {
    g.mat(K.brass, 0xffffff, 0.3, 0.9);
    for (const z of [-0.049, 0.044])
      along(
        g,
        0,
        0,
        [
          [0.001, z],
          [0.0098, z],
          [0.0098, z + 0.005],
          [0.001, z + 0.005],
        ],
        12,
      );
    g.mat(K.plain, 0xbfe3e0, 0.05);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + PI / 4;
      g.tube(
        [
          [Math.sin(a) * 0.0091, Math.cos(a) * 0.0091, -0.045],
          [Math.sin(a) * 0.0091, Math.cos(a) * 0.0091, 0.045],
        ],
        0.0009,
        4,
      );
    }
  };
  /* glass marbles: a coloured twist in clear glass, small and very smooth */ const MC = [
    [0x1fb5a6, 0xf4f0dc],
    [0xe8902a, 0x7a2a12],
    [0xc2283c, 0xf6d9b0],
    [0x3064d8, 0xdfeef6],
  ];
  MC.forEach(([a, b], i) => {
    G['h_m' + i] = g => {
      g.mat(K.plain, a, 0.04, 0, 0.05);
      orb(g, 0, 0, 0, 0.008, 12);
      g.mat(K.plain, b, 0.05);
      const P = [];
      for (let k = 0; k <= 10; k++) {
        const t = (k / 10) * PI,
          w = k * 0.5 + i;
        P.push([Math.sin(t) * Math.sin(w) * 0.0079, Math.cos(t) * 0.0079, Math.sin(t) * Math.cos(w) * 0.0079]);
      }
      g.tube(P, 0.0011, 4);
    };
  });

  /* ---------- Dabba: black below, yellow on top like the cab, a brass car horn for a mouth, a crank, and a two-storey tiffin box ---------- */
  G.h_dabba = g => {
    const pin = z => {
      g.mat(K.wood, 0xd9a25e, 0.4);
      g.tube(
        [
          [0, -0.086, z - 0.012],
          [0, -0.07, z - 0.01],
          [0, -0.04, z - 0.004],
          [0, 0.03, z],
        ],
        0.015,
        10,
        0.0162,
      );
      orb(g, 0, -0.088, z - 0.0125, 0.0165, 10, 1, 0.8, 1);
      g.mat(K.plain, 0xb3271f, 0.4);
      g.tube(
        [
          [0, -0.077, z - 0.0113],
          [0, -0.072, z - 0.0103],
        ],
        0.0166,
        10,
      );
    };
    pin(0);
    pin(0.235);
    /* the box */ g.mat(K.plain, B.black, 0.3);
    g.box(-0.026, 0.028, -0.105, 0.026, 0.06, 0.3);
    g.mat(K.plain, B.yellow, 0.28);
    g.box(-0.0265, 0.06, -0.108, 0.0265, 0.0775, 0.303);
    g.mat(K.plain, 0xe9e2cc, 0.4);
    for (const s of [-1, 1]) g.box(s * 0.0262 - 0.0006, 0.0565, -0.1, s * 0.0262 + 0.0006, 0.059, 0.296);
    g.mat(K.brass, 0xffffff, 0.32, 0.9);
    for (const s of [-1, 1]) for (const z of [-0.085, 0.055, 0.175, 0.285]) orb(g, s * 0.0262, 0.044, z, 0.0034, 7, 0.6);
    g.tube(
      [
        [0, 0.029, 0.055],
        [0, 0.0, 0.052],
        [0, -0.01, 0.036],
        [0, -0.004, 0.016],
        [0, 0.004, 0.012],
      ],
      0.0028,
      6,
    );
    g.tube(
      [
        [0, 0.027, 0.03],
        [0, 0.01, 0.034],
        [0, 0.003, 0.04],
      ],
      0.003,
      6,
    );
    /* cradle for the box of food */ g.mat(K.metal, B.steel, 0.3, 0.9);
    g.lathe(
      0,
      0.09,
      [
        [0.05, 0.0775],
        [0.0635, 0.079],
        [0.0635, 0.087],
        [0.0605, 0.087],
        [0.0605, 0.081],
        [0.05, 0.0795],
      ],
      22,
    );
    /* pump tube and horn */ g.mat(K.brass, 0xffffff, 0.24, 0.92);
    along(
      g,
      0,
      0.056,
      [
        [0.0155, 0.3],
        [0.0155, 0.318],
        [0.0125, 0.322],
        [0.0125, 0.405],
        [0.0145, 0.409],
        [0.0145, 0.419],
        [0.0125, 0.423],
        [0.0135, 0.455],
        [0.019, 0.485],
        [0.03, 0.512],
        [0.045, 0.534],
        [0.0545, 0.545],
        [0.0565, 0.5455],
        [0.055, 0.542],
        [0.044, 0.53],
        [0.0285, 0.506],
        [0.0165, 0.478],
      ],
      20,
    );
    g.mat(K.plain, 0x0d0c0b, 0.9);
    along(
      g,
      0,
      0.056,
      [
        [0.017, 0.48],
        [0.001, 0.478],
      ],
      12,
    );
    /* the rubber bulb that gives it its breath */ g.mat(K.rubber, 0x33302c, 0.55);
    orb(g, 0, 0.118, -0.062, 0.036, 14, 0.92, 1, 1.12);
    g.mat(K.brass, 0xffffff, 0.3, 0.9);
    g.tube(
      [
        [0, 0.118, -0.026],
        [0, 0.108, -0.008],
        [0, 0.08, 0],
      ],
      0.0062,
      8,
    );
    /* shoulder roll: a checked towel tied to a bent pipe */ g.mat(K.metal, B.steel, 0.35, 0.85);
    for (const s of [-1, 1])
      g.tube(
        [
          [s * 0.012, 0.055, -0.1],
          [s * 0.012, 0.05, -0.15],
          [s * 0.012, 0.038, -0.19],
        ],
        0.005,
        6,
      );
    g.mat(K.check, 0xd83a30, 0.9);
    inn(g, at(0, 0.036, -0.196, new M4().makeRotationZ(PI / 2)), () =>
      g.lathe(
        0,
        0,
        [
          [0.001, -0.058],
          [0.022, -0.056],
          [0.0285, -0.04],
          [0.0295, 0],
          [0.0285, 0.04],
          [0.022, 0.056],
          [0.001, 0.058],
        ],
        14,
      ),
    );
    g.mat(K.rope, 0xe8dcc0, 0.9);
    for (const x of [-0.022, 0.022])
      inn(g, at(x, 0.036, -0.196, new M4().makeRotationZ(PI / 2)), () =>
        g.lathe(
          0,
          0,
          [
            [0.0296, -0.003],
            [0.0318, 0],
            [0.0296, 0.003],
          ],
          12,
        ),
      );
  };
  G.h_crank = g => {
    g.mat(K.metal, B.steel, 0.3, 0.9);
    g.tube(
      [
        [0.006, 0, 0],
        [-0.012, 0, 0],
      ],
      0.007,
      8,
    );
    g.tube(
      [
        [-0.01, 0, 0],
        [-0.012, 0.044, 0],
      ],
      0.0042,
      6,
    );
    g.mat(K.plain, 0xb3271f, 0.3);
    g.tube(
      [
        [-0.012, 0.044, 0],
        [-0.042, 0.044, 0],
      ],
      0.0082,
      8,
    );
    orb(g, -0.042, 0.044, 0, 0.0092, 8);
  };
  /* the tiffin box: origin at the middle of its bottom */ G.h_tiffin = g => {
    g.mat(K.metal, B.steel, 0.2, 0.95);
    for (const y of [0, 0.06])
      g.lathe(
        0,
        0,
        [
          [0.001, y + 0.001],
          [0.052, y + 0.001],
          [0.0575, y + 0.006],
          [0.0585, y + 0.05],
          [0.0605, y + 0.0515],
          [0.0605, y + 0.057],
          [0.058, y + 0.0585],
        ],
        24,
      );
    g.lathe(
      0,
      0,
      [
        [0.0595, 0.1185],
        [0.059, 0.124],
        [0.048, 0.1295],
        [0.012, 0.1315],
        [0.012, 0.137],
        [0.001, 0.138],
      ],
      24,
    );
    g.mat(K.metal, 0xa9afb3, 0.35, 0.9);
    for (const s of [-1, 1]) {
      g.box(s * 0.062 - 0.003, 0.004, -0.01, s * 0.062 + 0.003, 0.15, 0.01);
      g.tube(
        [
          [s * 0.062, 0.15, 0],
          [s * 0.058, 0.166, 0],
          [s * 0.04, 0.174, 0],
          [0, 0.176, 0],
        ],
        0.0042,
        6,
      );
    }
    g.mat(K.plain, 0xb3271f, 0.4);
    g.box(-0.02, 0.17, -0.0055, 0.02, 0.1815, 0.0055);
    /* the painted mark every carrier's box has, an invented one */ g.mat(K.plain, 0xd9322a, 0.5);
    for (const s of [-1, 1]) {
      g.box(-0.012, 0.085, s * 0.0592 - 0.0008, 0.012, 0.09, s * 0.0592 + 0.0008);
      g.box(-0.0025, 0.076, s * 0.0592 - 0.0008, 0.0025, 0.099, s * 0.0592 + 0.0008);
    }
  };

  /* ---------- Dhappa: a small dholak with a painted tin pipe ---------- */
  G.h_dhappa = g => {
    const cy = 0.1,
      pin = (z, y1) => {
        g.mat(K.wood, 0xb9793f, 0.4);
        g.tube(
          [
            [0, -0.072, z - 0.01],
            [0, -0.05, z - 0.006],
            [0, y1, z],
          ],
          0.0158,
          10,
          0.0165,
        );
        orb(g, 0, -0.074, z - 0.0105, 0.0178, 10, 1, 0.8, 1);
      };
    pin(0, 0.05);
    pin(0.262, 0.064);
    g.mat(K.wood, 0x8a4a22, 0.34);
    along(
      g,
      0,
      cy,
      [
        [0.048, -0.075],
        [0.0555, -0.05],
        [0.0655, 0],
        [0.069, 0.045],
        [0.0655, 0.09],
        [0.056, 0.14],
        [0.049, 0.165],
      ],
      22,
    );
    /* skins, hoops and the lacing between them */ for (const [z, s] of [
      [-0.078, -1],
      [0.166, 1],
    ]) {
      g.mat(K.rope, 0xe9d9b0, 0.8);
      along(
        g,
        0,
        cy,
        [
          [0.049, z - 0.006],
          [0.0565, z - 0.004],
          [0.058, z],
          [0.0565, z + 0.004],
          [0.049, z + 0.006],
        ],
        22,
      );
      g.mat(K.leather, 0xe8d3ac, 0.7);
      if (s < 0) {
        along(
          g,
          0,
          cy,
          [
            [0.001, z - 0.003],
            [0.05, z - 0.003],
          ].reverse(),
          20,
        );
        g.mat(K.plain, 0x1c1714, 0.75);
        along(
          g,
          0,
          cy,
          [
            [0.001, z - 0.0042],
            [0.021, z - 0.0042],
          ].reverse(),
          16,
        );
      }
    }
    g.mat(K.rope, 0xf0e2bd, 0.8);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        b = a + PI / 12,
        p = (q, r, z) => [Math.sin(q) * r, cy + Math.cos(q) * r, z];
      g.tube([p(a, 0.057, -0.074), p((a + b) / 2, 0.07, 0.045), p(b, 0.057, 0.162)], 0.002, 4);
      g.tube([p(a, 0.057, -0.074), p(a - PI / 24, 0.07, 0.045), p(a - PI / 12, 0.057, 0.162)], 0.002, 4);
    }
    g.mat(K.plain, 0xd9322a, 0.5);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      orb(g, Math.sin(a) * 0.0685, cy + Math.cos(a) * 0.0685, -0.012, 0.0046, 6);
    }
    /* the pipe, painted like the back of a lorry */ const band = (c, z0, z1, r = 0.0425) => {
      g.mat(K.plain, c, 0.34);
      along(
        g,
        0,
        cy,
        [
          [r, z0],
          [r, z1],
        ],
        22,
      );
    };
    band(0xc02a22, 0.165, 0.42);
    g.mat(K.plain, 0xf4c430, 0.34);
    along(
      g,
      0,
      cy,
      [
        [0.0425, 0.41],
        [0.0465, 0.414],
        [0.048, 0.424],
        [0.048, 0.438],
        [0.0455, 0.442],
        [0.0405, 0.441],
        [0.0385, 0.425],
        [0.0385, 0.3],
      ],
      22,
    );
    for (const [c, z] of [
      [0xf4c430, 0.19],
      [0x1f7a4a, 0.2],
      [0xf6efd8, 0.21],
      [0xf4c430, 0.352],
      [0x1f5fa8, 0.362],
      [0xf6efd8, 0.372],
    ])
      band(c, z, z + 0.0065, 0.0431);
    g.mat(K.plain, 0x0e0c0b, 0.95);
    along(
      g,
      0,
      cy,
      [
        [0.0386, 0.33],
        [0.001, 0.328],
      ],
      14,
    );
    /* the hole on top where the balls go in, with a brass lip */ g.mat(K.plain, 0x15110f, 0.9);
    inn(g, at(0, cy + 0.04, 0.2, new M4().makeScale(1, 1, 1)), () => g.disc(0, 0.004, 0, 0.0345, 16));
    g.mat(K.brass, 0xffffff, 0.3, 0.9);
    inn(g, at(0, cy + 0.0395, 0.2), () =>
      g.lathe(
        0,
        0,
        [
          [0.035, 0.0],
          [0.0385, 0.003],
          [0.0385, 0.008],
          [0.0352, 0.008],
          [0.0342, 0.003],
        ],
        18,
      ),
    );
    /* marigolds, because it is a festival */ for (const [a, c] of [
      [-0.7, 0xf08a1c],
      [0, 0xf4b81e],
      [0.7, 0xf08a1c],
    ]) {
      g.mat(K.plain, c, 0.8);
      orb(g, Math.sin(a) * 0.0465, cy + Math.cos(a) * 0.0465, 0.3, 0.01, 7, 1, 0.8, 1);
    }
  };
  G.h_rball = g => {
    g.mat(K.rubber, 0xe0392c, 0.5);
    orb(g, 0, 0, 0, 0.033, 16);
    g.mat(K.plain, 0xf4c430, 0.5);
    g.lathe(
      0,
      0,
      [
        [0.0318, -0.0075],
        [0.0332, -0.006],
        [0.0332, 0.006],
        [0.0318, 0.0075],
      ],
      16,
    );
  };

  /* ---------- what lies about: a cloth bag of marbles, a full tiffin box, a net of balls. g_ = the thing itself, dropped by somebody ---------- */
  G.w_popat = g => {
    const R = RNG(31);
    g.mat(K.jute, 0xd8b878, 0.95);
    g.lathe(
      0,
      0,
      [
        [0.001, 0.002],
        [0.06, 0.004],
        [0.084, 0.03],
        [0.086, 0.062],
        [0.066, 0.096],
        [0.034, 0.112],
        [0.028, 0.118],
        [0.046, 0.134],
        [0.05, 0.138],
      ],
      18,
    );
    g.mat(K.rope, 0xb3271f, 0.8);
    g.lathe(
      0,
      0,
      [
        [0.03, 0.112],
        [0.0345, 0.1155],
        [0.03, 0.119],
      ],
      12,
    );
    for (let i = 0; i < 16; i++) {
      const a = R() * TAU,
        r = 0.098 + R() * 0.07;
      g.push();
      g.mtx(new M4().makeScale(1.25, 1.25, 1.25).setPosition(Math.sin(a) * r, 0.01, Math.cos(a) * r));
      G['h_m' + (i % 4)](g);
      g.pop();
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = i ? 0.02 : 0;
      g.push();
      g.mtx(new M4().makeScale(1.25, 1.25, 1.25).setPosition(Math.sin(a) * r, 0.128 + (i ? 0 : 0.009), Math.cos(a) * r));
      G['h_m' + (i % 4)](g);
      g.pop();
    }
  };
  G.w_dabba = g => {
    g.push();
    g.mtx(new M4());
    G.h_tiffin(g);
    g.pop();
    g.mat(K.towel, 0xe8e0cc, 0.95);
    g.box(-0.095, 0, -0.085, 0.095, 0.004, 0.085);
  };
  G.w_dhappa = g => {
    for (const [x, y, z] of [
      [-0.036, 0.034, 0.02],
      [0.036, 0.034, 0.02],
      [0, 0.034, -0.042],
      [0, 0.09, 0],
    ]) {
      g.push();
      g.mtx(new M4().makeRotationZ(x * 9 + z * 5).setPosition(x, y, z));
      G.h_rball(g);
      g.pop();
    }
    g.mat(K.rope, 0x2f8f5a, 0.8);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU,
        p = (r, y, q) => [Math.sin(a + q) * r, y, Math.cos(a + q) * r];
      g.tube([p(0.06, 0.004, 0), p(0.086, 0.04, 0.2), p(0.06, 0.1, 0.45), p(0.01, 0.15, 0.7)], 0.0016, 4);
      g.tube([p(0.06, 0.004, 0), p(0.086, 0.04, -0.2), p(0.06, 0.1, -0.45), p(0.01, 0.15, -0.7)], 0.0016, 4);
    }
    g.tube(
      [
        [0, 0.148, 0],
        [0.004, 0.172, 0.004],
        [-0.004, 0.186, 0],
      ],
      0.004,
      5,
    );
  };
  const lie =
    (k, ...more) =>
    g => {
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0, 0.034, 0));
      G['h_' + k](g);
      for (const [m, x, y, z] of more) {
        g.push();
        g.mtx(g.m.clone().multiply(new M4().makeTranslation(x, y, z)));
        G[m](g);
        g.pop();
      }
      g.pop();
    };
  G.g_popat = lie('popat', ['h_ptube', ...MAGAT.popat]);
  G.g_dabba = lie('dabba', ['h_tiffin', ...MAGAT.dabba], ['h_crank', -0.03, 0.052, 0.02]);
  G.g_dhappa = lie('dhappa');
  /* drawn in the shop and in the choice of weapons: the whole thing, side on, its middle at the origin */ const whole = (
    k,
    c,
    ...more
  ) => {
    WARE['s_' + k] = g => {
      const M = new M4().makeRotationY(-PI / 2).multiply(new M4().makeTranslation(-c[0], -c[1], -c[2]));
      g.push();
      g.mtx(M);
      G['h_' + k](g);
      for (const [m, x, y, z] of more) {
        g.push();
        g.mtx(M.clone().multiply(new M4().makeTranslation(x, y, z)));
        G[m](g);
        g.pop();
      }
      g.pop();
    };
  };
  whole(
    'popat',
    [0, 0.01, 0.045],
    ['h_ptube', ...MAGAT.popat],
    ...Array.from({ length: 8 }, (_, i) => ['h_m' + (i % 4), 0, MAGAT.popat[1], 0.1 - 0.0385 + i * 0.011]),
  );
  whole('dabba', [0, 0.06, 0.17], ['h_tiffin', ...MAGAT.dabba], ['h_crank', -0.03, 0.052, 0.02]);
  whole('dhappa', [0, 0.06, 0.18], ['h_rball', 0, 0.108, 0.2]);
  for (const k of ['popat', 'dabba', 'dhappa']) {
    WARE['it_w_' + k] = g => G['w_' + k](g);
    WARE['it_g_' + k] = WARE['s_' + k];
  }

  /* where it hangs when it is put away. b: belt | back, place and direction in the frame of hips or chest: x left, y up, z ahead */
  const HOLSTER = {
    gulel: ['belt', [0.165, 0.02, -0.095], [0.15, 1, -0.2], [0.9, 0, -0.3]],
    popat: ['belt', [-0.205, 0.055, 0.0], [0.02, -1, 0.16], [0, 0.16, 1]],
    dabba: ['back', [0.045, -0.045, -0.15], [0.52, 0.82, 0.1], [-0.82, 0.52, 0]],
    dhappa: ['back', [-0.045, -0.075, -0.165], [-0.52, 0.82, 0.1], [0.82, 0.52, 0]],
  };
  return { MUZ, FORE, MAGAT, HOLSTER };
})();

/* ---------- how they sound: worked out while the game loads, like everything in 17a ---------- */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, ding, puff, hit, sing, room } = T,
    r = 24000,
    set = (name, S, seed, fn, lu, n = 3) => {
      for (let v = 0; v < n; v++)
        make[name + v] = () => {
          const x = F((r * S) | 0),
            R = rng(seed + v * 7);
          fn(x, R, v);
          return hit(r, [x], lu);
        };
    };
  const D = (x, R, t, L, a) => {
      for (const [f, d, g] of L) ding(x, t * r, f * R.r(0.96, 1.04), d * R.r(0.88, 1.12), a * g, r, false);
    },
    air = (x, R, t, ms, a, tone) => {
      puff(x, t * r, ms, a, tone, r, R, false, 0.8);
    };
  /* a drop in pitch, as of a drum skin or a rubber ball */ const drop = (x, t, d, f0, f1, a, k = 9) => {
    let ph = 0;
    const n = (d * r) | 0,
      i0 = (t * r) | 0;
    for (let i = 0; i < n && i0 + i < x.length; i++) {
      const u = i / r;
      ph += (TAU * (f1 + (f0 - f1) * Math.exp(-u * 26))) / r;
      x[i0 + i] += Math.sin(ph) * a * Math.min(1, i / 20) * Math.exp(-u * k);
    }
  };
  /* Popat: a breath, the click of brass, and a very small parrot */ set(
    's_popat',
    0.34,
    7001,
    (x, R) => {
      air(x, R, 0.002, 11, 1, 0.44);
      air(x, R, 0.006, 34, 0.34, 0.62);
      D(
        x,
        R,
        0.002,
        [
          [1840, 0.03, 0.5],
          [3120, 0.024, 0.4],
          [4700, 0.014, 0.22],
        ],
        0.7,
      );
      drop(x, 0.002, 0.1, 240, 120, 0.8, 34);
      sing(
        x,
        0.014,
        0.075,
        u => 2100 + 900 * u,
        u => 0.16 * Math.sin(Math.PI * u),
        [1, 0.45, 0.2],
        r,
        R,
        { rough: [130, 0.5], jit: 0.5 },
      );
    },
    -15,
  );
  /* Dabba: a knock in the wood, the tiffin rattles, the horn says pip */ set(
    's_dabba',
    0.26,
    7021,
    (x, R, v) => {
      drop(x, 0.002, 0.09, 330, 170, 0.9, 38);
      D(
        x,
        R,
        0.002,
        [
          [455, 0.045, 0.6],
          [930, 0.03, 0.35],
        ],
        0.9,
      );
      D(
        x,
        R,
        0.01 + R() * 0.006,
        [
          [1580, 0.09, 0.3],
          [2710, 0.08, 0.24],
          [3930, 0.05, 0.16],
        ],
        0.7,
      );
      air(x, R, 0.002, 9, 0.7, 0.5);
      sing(
        x,
        0.004,
        0.055,
        u => 415 + 14 * v - 30 * u,
        u => 0.22 * Math.sin(Math.PI * Math.min(1, u * 1.4)),
        [1, 0.8, 0.6, 0.45, 0.3, 0.2],
        r,
        R,
        { jit: 0.3 },
      );
    },
    -16,
    4,
  );
  /* Dhappa: the low side of a dholak, and the ball leaving the pipe */ set(
    's_dhappa',
    0.62,
    7041,
    (x, R) => {
      drop(x, 0.002, 0.55, 168, 66, 1.5, 7.5);
      drop(x, 0.002, 0.2, 372, 196, 0.5, 20);
      air(x, R, 0.002, 16, 0.8, 0.26);
      air(x, R, 0.012, 70, 0.3, 0.34);
      D(
        x,
        R,
        0.004,
        [
          [610, 0.05, 0.25],
          [1130, 0.03, 0.14],
        ],
        0.8,
      );
    },
    -12,
  );
  set(
    's_gulel',
    0.3,
    7051,
    (x, R) => {
      drop(x, 0.002, 0.16, 420, 150, 0.7, 18);
      air(x, R, 0.002, 7, 0.5, 0.7);
      D(
        x,
        R,
        0.004,
        [
          [820, 0.02, 0.4],
          [1610, 0.014, 0.25],
        ],
        0.7,
      );
      for (let i = 0; i < 3; i++) puff(x, (0.03 + i * 0.022) * r, 2, 0.2, 0.7, r, R, false);
    },
    -20,
  );
  /* parts */ set(
    'g_open',
    0.22,
    7101,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [2350, 0.025, 0.6],
          [3980, 0.02, 0.4],
        ],
        0.7,
      );
      puff(x, 0.003 * r, 1.4, 0.5, 0.7, r, R, false);
      puff(x, 0.05 * r, 26, 0.14, 0.7, r, R, false, 12);
    },
    -24,
    2,
  );
  set(
    'g_out',
    0.3,
    7111,
    (x, R) => {
      puff(x, 0.004 * r, 40, 0.22, 0.66, r, R, false, 18);
      D(
        x,
        R,
        0.085,
        [
          [1750, 0.03, 0.5],
          [3240, 0.025, 0.4],
          [5100, 0.015, 0.2],
        ],
        0.8,
      );
      for (let i = 0; i < 5; i++) D(x, R, 0.09 + R() * 0.12, [[R.r(3600, 6200), 0.016, 0.2]], 0.7);
    },
    -23,
    2,
  );
  set(
    'g_in',
    0.34,
    7121,
    (x, R) => {
      for (let i = 0; i < 6; i++) D(x, R, 0.004 + R() * 0.08, [[R.r(3600, 6200), 0.014, 0.16]], 0.7);
      puff(x, 0.012 * r, 34, 0.18, 0.6, r, R, false, 14);
      D(
        x,
        R,
        0.115,
        [
          [980, 0.035, 0.7],
          [2140, 0.03, 0.6],
          [3710, 0.02, 0.3],
        ],
        1,
      );
      puff(x, 0.115 * r, 2.4, 0.8, 0.5, r, R, false);
    },
    -21,
    2,
  );
  set(
    'g_snap',
    0.24,
    7131,
    (x, R) => {
      D(x, R, 0.003, [[1320, 0.02, 0.4]], 0.6);
      D(
        x,
        R,
        0.06,
        [
          [1180, 0.032, 0.8],
          [2580, 0.026, 0.6],
          [4420, 0.016, 0.3],
        ],
        1,
      );
      puff(x, 0.06 * r, 1.8, 0.9, 0.6, r, R, false);
    },
    -20,
    2,
  );
  /* tin box off and on, the crank */ set(
    'g_tinout',
    0.55,
    7141,
    (x, R) => {
      D(x, R, 0.003, [[2600, 0.02, 0.5]], 0.6);
      D(x, R, 0.055, [[2450, 0.02, 0.5]], 0.6);
      D(
        x,
        R,
        0.1,
        [
          [780, 0.2, 0.6],
          [1530, 0.18, 0.5],
          [2590, 0.14, 0.4],
          [3900, 0.08, 0.25],
        ],
        0.55,
      );
      puff(x, 0.1 * r, 4, 0.3, 0.5, r, R, false);
    },
    -20,
    2,
  );
  set(
    'g_tinin',
    0.6,
    7151,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [690, 0.16, 0.8],
          [1410, 0.17, 0.6],
          [2480, 0.13, 0.45],
          [3750, 0.08, 0.3],
        ],
        0.8,
      );
      puff(x, 0.003 * r, 6, 0.6, 0.4, r, R, false);
      for (let i = 0; i < 9; i++) D(x, R, 0.02 + R() * 0.14, [[R.r(3300, 6400), 0.016, 0.13]], 0.7);
      D(
        x,
        R,
        0.19,
        [
          [2500, 0.02, 0.6],
          [4100, 0.015, 0.35],
        ],
        0.7,
      );
    },
    -18,
    2,
  );
  set(
    'g_crank',
    0.42,
    7161,
    (x, R) => {
      for (let i = 0; i < 8; i++) {
        const t = 0.004 + i * 0.04;
        D(
          x,
          R,
          t,
          [
            [1240 + i * 45, 0.014, 0.55],
            [2690, 0.012, 0.4],
            [4350, 0.008, 0.2],
          ],
          0.75,
        );
        puff(x, t * r, 1, 0.4, 0.6, r, R, false);
      }
    },
    -22,
    2,
  );
  /* rubber into the pipe */ set(
    'g_ball',
    0.3,
    7171,
    (x, R) => {
      sing(
        x,
        0.004,
        0.06,
        u => 520 + 180 * u,
        u => 0.22 * Math.sin(Math.PI * u),
        [1, 0.5, 0.5, 0.3],
        r,
        R,
        { rough: [70, 0.7], jit: 1 },
      );
      drop(x, 0.085, 0.16, 210, 118, 0.9, 20);
      puff(x, 0.085 * r, 7, 0.3, 0.3, r, R, false);
    },
    -20,
    3,
  );
  set(
    'g_dry',
    0.16,
    7181,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [640, 0.018, 0.7],
          [1490, 0.014, 0.5],
        ],
        0.9,
      );
      puff(x, 0.003 * r, 1.2, 0.4, 0.5, r, R, false);
    },
    -22,
    2,
  );
  set(
    'g_draw',
    0.34,
    7191,
    (x, R) => {
      puff(x, 0.004 * r, 46, 0.5, 0.6, r, R, false, 20);
      puff(x, 0.12 * r, 34, 0.3, 0.5, r, R, false, 12);
      D(
        x,
        R,
        0.16,
        [
          [410, 0.03, 0.4],
          [1180, 0.02, 0.25],
        ],
        0.6,
      );
      bq(x, 'hp', 500, 0.7, r, 0, false);
    },
    -25,
    2,
  );
  set(
    'g_scoop',
    0.42,
    7201,
    (x, R) => {
      for (let i = 0; i < 16; i++) D(x, R, 0.01 + R() * 0.26, [[R.r(2600, 5200), 0.02, 0.3]], 0.6);
      puff(x, 0.01 * r, 60, 0.2, 0.5, r, R, false, 25);
    },
    -24,
    2,
  );
  /* what the balls say when they land */ set(
    'm_stone',
    0.34,
    7301,
    (x, R) => {
      let t = 0.003,
        a = 1;
      for (let i = 0; i < 3; i++) {
        D(
          x,
          R,
          t,
          [
            [R.r(3900, 4600), 0.03, 0.7],
            [R.r(6600, 7600), 0.022, 0.45],
            [R.r(9200, 10400), 0.012, 0.2],
          ],
          a,
        );
        puff(x, t * r, 0.8, 0.6 * a, 0.85, r, R, false);
        t += R.r(0.05, 0.1);
        a *= 0.34;
      }
    },
    -20,
    4,
  );
  set(
    'm_tin',
    0.36,
    7321,
    (x, R, v) => {
      const f = [520, 640, 760, 905][v];
      D(
        x,
        R,
        0.003,
        [
          [f, 0.12, 0.7],
          [f * 2.7, 0.1, 0.55],
          [f * 4.9, 0.07, 0.4],
          [f * 7.6, 0.04, 0.22],
        ],
        0.9,
      );
      D(x, R, 0.003, [[4300, 0.02, 0.4]], 0.8);
      puff(x, 0.003 * r, 1.4, 0.7, 0.7, r, R, false);
    },
    -19,
    4,
  );
  set(
    'm_glass',
    0.3,
    7341,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [2900, 0.05, 0.6],
          [4700, 0.04, 0.5],
          [7300, 0.025, 0.3],
        ],
        0.9,
      );
      puff(x, 0.003 * r, 1, 0.7, 0.9, r, R, false);
      for (let i = 0; i < 10; i++) ding(x, (0.01 + R() * 0.16) * r, R.lg(3200, 9800), 0.02, 0.16 * R(), r, false, R() * 6);
    },
    -20,
    3,
  );
  set(
    'm_man',
    0.26,
    7361,
    (x, R) => {
      drop(x, 0.002, 0.12, 190, 92, 0.9, 26);
      puff(x, 0.002 * r, 4, 0.9, 0.42, r, R, false);
      puff(x, 0.012 * r, 18, 0.16, 0.55, r, R, false, 5);
    },
    -17,
    3,
  );
  set(
    'm_skull',
    0.22,
    7371,
    (x, R) => {
      D(
        x,
        R,
        0.002,
        [
          [690, 0.022, 0.8],
          [1420, 0.014, 0.5],
          [2300, 0.009, 0.25],
        ],
        0.9,
      );
      drop(x, 0.002, 0.08, 260, 150, 0.5, 34);
      puff(x, 0.002 * r, 2, 0.6, 0.5, r, R, false);
    },
    -17,
    2,
  );
  set(
    'm_rub',
    0.36,
    7381,
    (x, R) => {
      drop(x, 0.002, 0.2, 250, 128, 1, 17);
      puff(x, 0.002 * r, 5, 0.5, 0.34, r, R, false);
      sing(
        x,
        0.004,
        0.05,
        u => 760 - 260 * u,
        u => 0.1 * Math.sin(Math.PI * u),
        [1, 0.4, 0.3],
        r,
        R,
      );
    },
    -19,
    3,
  );
  set(
    'm_drum',
    0.44,
    7391,
    (x, R) => {
      drop(x, 0.002, 0.3, 150, 74, 1, 11);
      D(
        x,
        R,
        0.003,
        [
          [310, 0.1, 0.5],
          [820, 0.07, 0.3],
          [1700, 0.05, 0.16],
        ],
        0.7,
      );
      puff(x, 0.003 * r, 8, 0.5, 0.28, r, R, false);
    },
    -17,
    3,
  );
});
const { armSnd } = (() => {
  const N = { s_dabba: 4, m_stone: 4, m_tin: 4, s_popat: 3, s_dhappa: 3, s_gulel: 3, g_ball: 3, m_glass: 3, m_man: 3, m_rub: 3, m_drum: 3 },
    REF = { s_: [7, 130], g_: [1.6, 16], m_: [3.2, 55] };
  /* true if it was heard (or is simply too far away); false while the workshop has not made it yet: then the caller plays something simpler */
  function armSnd(name, x, z, g = 1, o = {}) {
    if (!SND.ok) return false;
    const n = name + ((fxr() * (N[name] || 2)) | 0);
    if (!(BANK.ab[n] || BANK.raw[n])) return false;
    const [ref, max] = REF[name.slice(0, 2)],
      far = o.near ? {} : { x, z, ref, max };
    SND.shot(
      n,
      Object.assign(
        {
          g: g * (name[0] === 'g' ? 0.55 : name[0] === 'm' ? 0.62 : 0.72),
          rate: 0.95 + fxr() * 0.1,
          cat: name[0] === 'g' ? 'door' : 'hit',
          pri: name[0] === 's' ? 2.4 : 1.2,
          near: o.near,
        },
        far,
      ),
    );
    return true;
  }
  return { armSnd };
})();
