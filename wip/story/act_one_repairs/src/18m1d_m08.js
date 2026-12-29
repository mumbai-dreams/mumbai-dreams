/* ============================================================
   18m1d  M08 "NOTICE OF DEMOLITION": ten past six, rain, and a digger in the lane, twelve days early. It is not won with fists: carry the family's things across the lane between two gusts,
          knock the neighbours out of bed, bring tea to two day labourers, stand in the way, and find the one line in the order that cannot be true
          M8.digger(x, z, yaw) puts the machine somewhere else, for later stories
   ============================================================ */
const M8 = { c: null, parts: null, at: null };

/* ============================================================ the machine: tracks, a house that turns, a boom in two pieces and a bucket, each a mesh of its own ============================================================ */
const M8J = {
  boom: [0, 1.55, 0.75],
  stick: [0, 2.35, 2.55],
  bucket: [0, -1.72, 0.46],
}; /* the joints, each in the frame of the piece before it */
function m8Build() {
  const pa = K.paint ?? K.plain,
    mt = K.metal,
    pl = K.plain,
    y1 = 0xd99a1c,
    dk = 0x2a2b2c,
    mud = 0x5a4634,
    mesh = f => {
      const g = new GB(5000);
      g.at(0, 0, 0, 0);
      f(g);
      const m = new THREE.Mesh(g.geo(), MAT.kit);
      m.castShadow = m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      m.visible = false;
      m.layers.set(LAYER_DYN);
      scene.add(m);
      return m;
    },
    along = (g, pts, z0, z1) => {
      g.push();
      g.mtx(new M4().makeRotationY(-PI / 2));
      g.extrude(
        pts.map(([z, y]) => [z, y]),
        [],
        z0,
        z1,
        true,
      );
      g.mtx(null);
      g.pop();
    };
  const P = {};
  P.base = mesh(g => {
    for (const s of [-1, 1]) {
      const x = s * 0.98;
      g.mat(K.rubber ?? pl, dk, 0.85);
      along(
        g,
        [
          [-1.35, 0.1],
          [-1.62, 0.3],
          [-1.62, 0.52],
          [-1.38, 0.74],
          [1.38, 0.74],
          [1.62, 0.52],
          [1.62, 0.3],
          [1.35, 0.1],
        ],
        -x - 0.23,
        -x + 0.23,
      );
      g.mat(mt, 0x4a443c, 0.7, 0.4);
      for (let i = 0; i < 26; i++) {
        const z = -1.36 + i * 0.109;
        g.box(x - 0.25, 0.735, z, x + 0.25, 0.765, z + 0.06);
        g.box(x - 0.25, 0.075, z, x + 0.25, 0.105, z + 0.06);
      }
      for (const z of [-1.28, 1.28]) {
        g.push();
        g.mtx(new M4().makeRotationZ(PI / 2).setPosition(x + s * 0.235, 0.42, z));
        g.mat(mt, 0x6a6258, 0.6, 0.5);
        g.lathe(
          0,
          0,
          [
            [0.001, 0],
            [0.26, 0],
            [0.28, 0.02],
            [0.1, 0.03],
            [0.001, 0.035],
          ],
          16,
        );
        g.mtx(null);
        g.pop();
      }
      g.mat(K.jute ?? pl, mud, 0.95);
      g.box(x - 0.22, 0.1, -1.2, x + 0.22, 0.13, 1.2, '');
    }
    g.mat(mt, 0x3a3630, 0.7, 0.4);
    g.box(-0.78, 0.34, -0.75, 0.78, 0.72, 0.75);
    g.lathe(
      0,
      0,
      [
        [0.62, 0.72],
        [0.62, 0.86],
        [0.001, 0.87],
      ],
      22,
    );
    g.mat(pa, y1, 0.5, 0.15);
    g.box(-1.0, 0.2, 1.72, 1.0, 0.52, 1.8);
    for (const s of [-1, 1]) g.box(s * 0.55 - 0.05, 0.32, 1.4, s * 0.55 + 0.05, 0.44, 1.74);
  });
  P.house = mesh(g => {
    g.mat(pa, y1, 0.48, 0.15);
    g.box(-1.12, 0.86, -1.55, 1.12, 1.02, 0.85);
    g.box(-1.1, 1.02, -1.62, 1.1, 1.92, -0.35);
    g.mat(pa, 0x2a2b2c, 0.6);
    g.box(-1.12, 1.02, -1.92, 1.12, 1.72, -1.55);
    g.mat(pa, y1, 0.48, 0.15);
    g.box(-0.3, 1.02, -0.3, 1.1, 1.55, 0.15);
    g.mat(mt, 0x5b5b58, 0.6, 0.5);
    for (let i = 0; i < 7; i++) g.box(1.101, 1.15 + i * 0.09, -1.4, 1.108, 1.19 + i * 0.09, -0.6);
    g.mat(mt, 0x3a3630, 0.6, 0.5);
    g.lathe(
      0.7,
      -1.2,
      [
        [0.055, 1.92],
        [0.055, 2.3],
        [0.07, 2.32],
        [0.05, 2.33],
      ],
      10,
    );
    /* the cab, open at the side, a garland and a horn of a lorry */ g.mat(pa, y1, 0.48, 0.15);
    g.box(0.24, 1.02, -0.28, 1.1, 1.12, 0.92);
    for (const [x, z] of [
      [0.26, 0.88],
      [1.06, 0.88],
      [0.26, -0.26],
      [1.06, -0.26],
    ])
      g.box(x - 0.035, 1.1, z - 0.035, x + 0.035, 2.42, z + 0.035);
    g.box(0.18, 2.42, -0.34, 1.14, 2.5, 0.98);
    g.mat(pl, 0x1a1a1c, 0.6);
    g.box(0.45, 1.12, -0.12, 0.9, 1.32, 0.34);
    g.box(0.45, 1.32, -0.16, 0.9, 1.8, -0.05);
    g.mat(mt, 0x55585c, 0.5, 0.6);
    for (const x of [0.42, 0.93])
      g.tube(
        [
          [x, 1.12, 0.55],
          [x, 1.62, 0.5],
        ],
        0.016,
        6,
      );
    g.mat(pl, 0xb3241c, 0.4);
    for (const x of [0.42, 0.93]) g.ball(x, 1.65, 0.5, 0.035, 0.035, 8, 5);
    for (let i = 0; i < 9; i++) {
      g.mat(K.cotton ?? pl, i & 1 ? 0xe8871e : 0xf2c230, 0.8);
      g.ball(0.26 + i * 0.1, 2.36 - 0.06 * Math.sin((i / 8) * PI), 0.925, 0.035, 0.035, 6, 4);
    }
  });
  P.boom = mesh(g => {
    g.mat(pa, y1, 0.48, 0.15);
    along(
      g,
      [
        [-0.16, -0.1],
        [0.1, -0.2],
        [0.62, 0.8],
        [1.6, 1.7],
        [2.68, 2.24],
        [2.66, 2.5],
        [2.5, 2.52],
        [1.42, 2.06],
        [0.32, 1.18],
        [-0.2, 0.1],
      ],
      -0.17,
      0.17,
    );
    g.mat(mt, 0x9a9da0, 0.3, 0.85);
    g.tube(
      [
        [0.0, -0.35, 0.55],
        [0.0, 0.62, 0.92],
      ],
      0.055,
      9,
    );
    g.mat(mt, 0xc4c8ca, 0.2, 0.95);
    g.tube(
      [
        [0.0, 0.62, 0.92],
        [0.0, 0.98, 1.06],
      ],
      0.034,
      9,
    );
    g.mat(mt, 0x9a9da0, 0.3, 0.85);
    g.tube(
      [
        [0, 2.02, 1.42],
        [0, 2.62, 2.34],
      ],
      0.05,
      9,
    );
    g.mat(K.rubber ?? pl, 0x1a1a1b, 0.8);
    for (const s of [-1, 1])
      g.tube(
        [
          [s * 0.19, 0.1, 0.1],
          [s * 0.2, 1.15, 0.62],
          [s * 0.2, 2.0, 1.55],
          [s * 0.19, 2.42, 2.45],
        ],
        0.014,
        5,
      );
  });
  P.stick = mesh(g => {
    g.mat(pa, y1, 0.48, 0.15);
    along(
      g,
      [
        [-0.3, 0.42],
        [-0.14, 0.52],
        [0.14, 0.1],
        [0.52, -1.62],
        [0.5, -1.82],
        [0.36, -1.8],
        [-0.12, -0.25],
      ],
      -0.13,
      0.13,
    );
    g.mat(mt, 0x9a9da0, 0.3, 0.85);
    g.tube(
      [
        [0, 0.36, -0.1],
        [0, -0.92, 0.36],
      ],
      0.044,
      8,
    );
    g.mat(mt, 0xc4c8ca, 0.2, 0.95);
    g.tube(
      [
        [0, -0.92, 0.36],
        [0, -1.35, 0.52],
      ],
      0.028,
      8,
    );
  });
  P.bucket = mesh(g => {
    const w = 0.46,
      S = [
        [-0.02, 0.1],
        [0.16, 0.06],
        [0.62, -0.28],
        [0.74, -0.62],
        [0.62, -0.9],
        [0.38, -0.92],
        [0.02, -0.42],
        [-0.1, -0.08],
      ];
    g.mat(mt, 0x6a5e50, 0.65, 0.45);
    for (const s of [-1, 1]) along(g, S, s > 0 ? -w : w - 0.035, s > 0 ? -w + 0.035 : w);
    for (let i = 1; i < 5; i++) {
      const [z0, y0] = S[i],
        [z1, y1_] = S[i + 1];
      g.quad([-w, y0, z0], [w, y0, z0], [w, y1_, z1], [-w, y1_, z1]);
      g.quad([-w, y1_, z1 - 0.03], [w, y1_, z1 - 0.03], [w, y0, z0 - 0.03], [-w, y0, z0 - 0.03]);
    }
    g.mat(mt, 0xb4b0a6, 0.35, 0.85);
    for (let i = 0; i < 5; i++) {
      const x = -w + 0.08 + i * 0.19;
      g.quad([x, -0.92, 0.4], [x + 0.09, -0.92, 0.4], [x + 0.065, -1.08, 0.3], [x + 0.025, -1.08, 0.3]);
      g.quad([x + 0.09, -0.9, 0.37], [x, -0.9, 0.37], [x + 0.025, -1.08, 0.295], [x + 0.065, -1.08, 0.295]);
    }
  });
  M8.parts = P;
  M8.cap = A1B.sheet('cap', 1.05, 0.27);
  M8.hire = A1B.sheet('hire', 0.95, 0.29);
  for (const m of [M8.cap, M8.hire]) {
    m.matrixAutoUpdate = false;
    m.layers.set(LAYER_DYN);
  }
}
HOOK.load.push(m8Build);
/* everything else in the street sees a lorry of the same size: only the drawing is another one */
{
  const f = vrDraw;
  vrDraw = function (v) {
    if (!v.ghost) return f(v);
  };
}
{
  const f = drawDriver;
  drawDriver = function (v, q) {
    if (!v.ghost) f(v, q);
  };
}
M8.digger = function (x, z, yaw) {
  const v = newVeh('truck', x, z, yaw, { ghost: 1, ai: 'parked', keep: true, noEnter: true, prop: 1, driver: null, lights: 0 });
  v.y = v.y0 = Math.max(0, groundAt(x, z, 0.5));
  v.dg = { turn: 0, boom: -0.1, stick: 0.55, bucket: 0.2, T: { turn: 0, boom: -0.1, stick: 0.55, bucket: 0.2 }, shake: 0 };
  VEHS.push(v);
  M8.at = v;
  return v;
};
const _m8 = Array.from({ length: 6 }, () => new M4()),
  _m8q = new THREE.Quaternion(),
  _m8e = new THREE.Euler(),
  _m8v = new V3(),
  _m8o = new V3(1, 1, 1);
HOOK.draw.push(dt => {
  const P = M8.parts,
    v = M8.at;
  if (!P) return;
  const on = !!v && !v.gone && VEHS.includes(v) && hyp(v.x - camera.position.x, v.z - camera.position.z) < 220;
  for (const k in P) P[k].visible = on;
  if (M8.cap) M8.cap.visible = M8.hire.visible = on;
  if (!on) return;
  const D = v.dg;
  for (const k in D.T) D[k] = damp(D[k], D.T[k], k === 'turn' ? 1.1 : 1.5, dt);
  D.shake = Math.max(0, D.shake - dt);
  const t = GU.uTime.value,
    j = D.on ? 0.006 * Math.sin(t * 61) + 0.004 * Math.sin(t * 43) : 0;
  const [A, B, C, E, F, G] = _m8;
  A.compose(_m8v.set(v.x, v.y0 + j * 0.4, v.z), _m8q.setFromEuler(_m8e.set(0, v.yaw, 0)), _m8o);
  P.base.matrix.copy(A);
  B.makeRotationY(D.turn).setPosition(0, j, 0);
  B.premultiply(A);
  P.house.matrix.copy(B);
  C.makeRotationX(D.boom).setPosition(...M8J.boom);
  C.premultiply(B);
  P.boom.matrix.copy(C);
  E.makeRotationX(D.stick).setPosition(...M8J.stick);
  E.premultiply(C);
  P.stick.matrix.copy(E);
  F.makeRotationX(D.bucket).setPosition(...M8J.bucket);
  F.premultiply(E);
  P.bucket.matrix.copy(F);
  G.makeRotationY(PI).setPosition(0, 1.4, -1.925);
  M8.cap.matrix.multiplyMatrices(B, G);
  G.makeRotationY(-PI / 2).setPosition(-1.115, 1.48, -0.98);
  M8.hire.matrix.multiplyMatrices(B, G);
  for (const k in P) P[k].matrixWorldNeedsUpdate = true;
  M8.cap.matrixWorldNeedsUpdate = M8.hire.matrixWorldNeedsUpdate = true;
  /* a diesel of forty years: made here, a knock at a time */ if (D.on && AUD.on() && AUD.note && (D.nt = (D.nt || 0) - dt) < 0) {
    const d = hyp(v.x - camera.position.x, v.z - camera.position.z),
      g = 0.22 * sat(1.15 - d / 70);
    D.nt = v.v > 0.05 ? 0.085 : 0.115;
    if (g > 0.01) {
      const t0 = AUD.C.currentTime + 0.01;
      AUD.note('sawtooth', 41 + fxr() * 5, t0, 0.006, g, 0.1, 240, AUD.bus);
      if (v.v > 0.05 && fxr() < 0.3) AUD.note('square', 320 + fxr() * 400, t0, 0.002, g * 0.1, 0.05, 1800, AUD.bus);
    }
  }
  if (D.on && fxr() < dt * 14) {
    const q = toWorld(v, 0.7, -1.2);
    burst('smoke', q[0], v.y0 + 2.35, q[1], 1, 0, 0);
  }
});
/* where the teeth of the bucket are now: [x, y, z] */
M8.teeth = v => {
  const m = M8.parts && M8.parts.bucket.matrix.elements;
  if (!m) return [v.x, 3, v.z];
  const x = 0,
    y = -1.0,
    z = 0.34;
  return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
};

/* ============================================================ the family's things ============================================================ */
const M8THINGS = {
  trunk8: {
    n: 'Aai’s trunk',
    say: [
      'Aai’s trunk. Wedding saris, and every letter from the electricity board.',
      'आई का ट्रंक। शादी की साड़ियाँ, और बिजली दफ़्तर की हर चिट्ठी।',
      'आईची ट्रंक. लग्नाच्या साड्या, आणि वीज मंडळाचं प्रत्येक पत्र.',
    ],
    at: [-2.2, -2.6],
  },
  sew8: {
    n: 'Sewing machine',
    say: [
      'The sewing machine. Half the lane has been married in this.',
      'सिलाई मशीन। आधी गली की शादी इसी पे सिली है।',
      'शिलाई मशीन. अर्ध्या गल्लीचं लग्न यावर शिवलंय.',
    ],
    at: [-0.5, -3.2],
  },
  books8: {
    n: 'Kavya’s books',
    say: [
      'Kavya’s engineering books. “Strength of Materials.” The material is me.',
      'काव्या की इंजीनियरिंग की किताबें। “पदार्थों की मज़बूती।” पदार्थ मैं हूँ।',
      'काव्याची इंजिनिअरिंगची पुस्तकं. “पदार्थांची ताकद.” पदार्थ मी आहे.',
    ],
    at: [2.1, -2.4],
  },
  bills8: {
    n: 'Box of receipts',
    say: [
      'Forty years of receipts. This one must not get wet. This one least of all.',
      'चालीस साल की रसीदें। ये नहीं भीगनी चाहिए। ये तो बिल्कुल नहीं।',
      'चाळीस वर्षांच्या पावत्या. या भिजता कामा नयेत. या तर अजिबातच नाही.',
    ],
    at: [3.9, -2.9],
  },
  tulsi8: {
    n: 'Tulsi',
    wet: 1,
    say: [
      'And the tulsi. She is the only one who may get wet.',
      'और तुलसी। भीगने की इजाज़त बस इसी को है।',
      'आणि तुळस. भिजायची परवानगी फक्त हिलाच आहे.',
    ],
    at: [-3.1, 0.55],
  },
};
const m8Items = () => {
  if (IT.trunk8) return;
  const pl = K.plain,
    mt = K.metal;
  Object.assign(IT, {
    trunk8: { n: M8THINGS.trunk8.n, two: 1, dmg: 5, pow: 1, m: 14, w2: 0.3, h: 0.34 },
    sew8: { n: M8THINGS.sew8.n, two: 1, dmg: 5, pow: 1, m: 11, w2: 0.22, h: 0.32 },
    books8: { n: M8THINGS.books8.n, two: 1, dmg: 5, pow: 1, m: 9, w2: 0.17, h: 0.34 },
    bills8: { n: M8THINGS.bills8.n, two: 1, dmg: 5, pow: 1, m: 6, w2: 0.22, h: 0.3 },
    tulsi8: { n: M8THINGS.tulsi8.n, two: 1, dmg: 5, pow: 1, m: 6, w2: 0.15, h: 0.46 },
    tray8: { n: 'Tea for two', two: 1, dmg: 1, pow: 1, m: 1, w2: 0.16, h: 0.1 },
  });
  Object.assign(ITEMGEO, {
    trunk8(g) {
      g.mat(mt, 0x5f7f6a, 0.45, 0.5);
      g.box(-0.36, 0.0, -0.21, 0.36, 0.3, 0.21, 'd');
      g.mat(mt, 0x6d8f79, 0.42, 0.5);
      g.box(-0.37, 0.3, -0.22, 0.37, 0.345, 0.22);
      g.mat(mt, 0xc0b48a, 0.35, 0.8);
      for (const x of [-0.22, 0.22]) g.box(x - 0.03, 0.24, 0.21, x + 0.03, 0.33, 0.222);
      g.box(-0.03, 0.2, 0.21, 0.03, 0.3, 0.225);
      for (const x of [-0.355, 0.335]) for (const z of [-0.21, 0.19]) g.box(x, 0.0, z, x + 0.02, 0.3, z + 0.02);
      g.mat(pl, 0xd3402c, 0.6);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        g.ball(-0.12 + Math.cos(a) * 0.05, 0.12 + Math.sin(a) * 0.05, 0.212, 0.024, 0.024, 6, 3);
      }
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.365, 0.2, -0.06],
            [s * 0.395, 0.15, -0.05],
            [s * 0.395, 0.15, 0.05],
            [s * 0.365, 0.2, 0.06],
          ],
          0.006,
          5,
        );
    },
    sew8(g) {
      g.mat(K.wood, 0x7a4e2c, 0.5);
      g.box(-0.26, 0, -0.11, 0.26, 0.055, 0.11);
      g.mat(pl, 0x141416, 0.2, 0.2);
      g.box(-0.24, 0.055, -0.075, 0.22, 0.085, 0.075);
      g.box(0.1, 0.085, -0.045, 0.19, 0.27, 0.045);
      g.box(-0.2, 0.235, -0.04, 0.19, 0.315, 0.04);
      g.box(-0.2, 0.12, -0.028, -0.13, 0.24, 0.028);
      g.mat(mt, 0xc9ced1, 0.25, 0.9);
      g.tube(
        [
          [-0.165, 0.12, 0],
          [-0.165, 0.088, 0],
        ],
        0.004,
        5,
      );
      g.box(-0.21, 0.086, -0.05, -0.1, 0.09, 0.05);
      g.mat(mt, 0xd2a94a, 0.3, 0.9);
      g.box(-0.1, 0.262, 0.0402, 0.08, 0.268, 0.0412);
      g.box(-0.1, 0.285, 0.0402, 0.08, 0.291, 0.0412);
      g.push();
      g.mtx(new M4().makeRotationZ(-PI / 2).setPosition(0.2, 0.255, 0));
      g.mat(mt, 0xb9bdc0, 0.3, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.05, 0],
          [0.075, 0.004],
          [0.078, 0.014],
          [0.075, 0.024],
          [0.05, 0.026],
        ],
        18,
      );
      g.mtx(null);
      g.pop();
      g.tube(
        [
          [0.228, 0.255, 0],
          [0.245, 0.3, 0.01],
          [0.29, 0.305, 0.01],
        ],
        0.006,
        5,
      );
      g.mat(pl, 0xe9e4d6, 0.7);
      g.lathe(
        0.02,
        0,
        [
          [0.012, 0.315],
          [0.012, 0.36],
          [0.001, 0.361],
        ],
        9,
      );
    },
    books8(g) {
      const R = RNG(14),
        C = [0x7a1f1a, 0x1f3f5c, 0x2f5a3a, 0x7a1f1a, 0x3a2a1c, 0x1f3f5c, 0x8a6a2a];
      let y = 0;
      for (let i = 0; i < 7; i++) {
        const h = 0.038 + R() * 0.018,
          w = 0.135 + R() * 0.02,
          d = 0.1 + R() * 0.012,
          o = (R() - 0.5) * 0.025;
        g.mat(K.leather ?? pl, C[i], 0.6);
        g.box(-w + o, y, -d, w + o, y + 0.004, d);
        g.box(-w + o, y + h - 0.004, -d, w + o, y + h, d);
        g.box(-w + o, y, -d, -w + 0.006 + o, y + h, d);
        g.mat(pl, 0xe9e2cc, 0.9);
        g.box(-w + 0.006 + o, y + 0.004, -d + 0.006, w - 0.006 + o, y + h - 0.004, d - 0.006);
        g.mat(mt, 0xd2a94a, 0.4, 0.7);
        g.box(-w - 0.001 + o, y + h * 0.3, -d * 0.5, -w + o, y + h * 0.7, d * 0.5);
        y += h;
      }
      g.mat(K.jute ?? pl, 0xb08a4a, 0.9);
      g.tube(
        [
          [-0.17, y + 0.004, 0],
          [0.17, y + 0.004, 0],
          [0.172, y * 0.5, 0],
          [0.17, -0.002, 0],
        ],
        0.004,
        4,
      );
      g.tube(
        [
          [-0.17, y + 0.004, 0],
          [-0.172, y * 0.5, 0],
          [-0.17, -0.002, 0],
        ],
        0.004,
        4,
      );
    },
    bills8(g) {
      g.mat(K.carton ?? pl, 0xffffff, 0.7);
      g.boxUV(-0.22, 0, -0.16, 0.22, 0.24, 0.16, { f: BOXC.plain, b: BOXC.plain, l: BOXC.plain, r: BOXC.plain, d: BOXC.plain });
      const R = RNG(9);
      for (let i = 0; i < 26; i++) {
        g.mat(pl, [0xefe3bd, 0xf2ecd8, 0xe6d7a8, 0xd9e2e4][i % 4], 0.9);
        const x = -0.2 + i * 0.0155,
          h = 0.245 + R() * 0.05;
        g.box(x, 0.02, -0.145 + R() * 0.02, x + 0.006, h, 0.13 + R() * 0.02);
      }
      g.mat(K.jute ?? pl, 0xa8864a, 0.9);
      g.tube(
        [
          [-0.225, 0.12, 0.165],
          [0.225, 0.12, 0.165],
        ],
        0.004,
        4,
      );
    },
    tulsi8(g) {
      g.mat(K.terra ?? K.brick, 0xffffff, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.085, 0],
          [0.095, 0.02],
          [0.115, 0.15],
          [0.13, 0.17],
          [0.13, 0.195],
          [0.112, 0.2],
          [0.105, 0.18],
          [0.001, 0.178],
        ],
        18,
      );
      g.mat(K.soil ?? pl, 0x3a2a1c, 0.95);
      g.disc(0, 0.182, 0, 0.104, 14);
      g.mat(pl, 0xf2ede0, 0.8);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        g.ball(Math.sin(a) * 0.106, 0.09, Math.cos(a) * 0.106, 0.01, 0.01, 5, 3);
      }
      const R = RNG(21);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU,
          r = 0.05 + R() * 0.05,
          h = 0.17 + R() * 0.12;
        g.mat(pl, 0x4a3a28, 0.8);
        g.tube(
          [
            [0, 0.18, 0],
            [Math.sin(a) * r * 0.5, 0.18 + h * 0.6, Math.cos(a) * r * 0.5],
            [Math.sin(a) * r, 0.18 + h, Math.cos(a) * r],
          ],
          0.004,
          4,
        );
        for (let k = 0; k < 7; k++) {
          g.mat(pl, k & 1 ? 0x4f7a3a : 0x3f6a30, 0.8);
          const u = 0.35 + k * 0.1,
            b = a + (R() - 0.5) * 1.6;
          g.ball(Math.sin(a) * r * u + Math.sin(b) * 0.03, 0.18 + h * u, Math.cos(a) * r * u + Math.cos(b) * 0.03, 0.024, 0.009, 6, 3);
        }
      }
    },
    tray8(g) {
      g.mat(mt, 0xc4c8cb, 0.3, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.0],
          [0.15, 0.0],
          [0.162, 0.018],
          [0.158, 0.018],
          [0.147, 0.006],
          [0.001, 0.006],
        ],
        22,
      );
      for (const x of [-0.05, 0.05]) {
        g.mat(pl, 0xb9703a, 0.1);
        g.lathe(
          x,
          0,
          [
            [0.001, 0.01],
            [0.0235, 0.01],
            [0.0265, 0.066],
          ],
          12,
        );
        g.mat(pl, 0xd8a56a, 0.35);
        g.disc(x, 0.0665, 0, 0.0262, 12);
        g.mat(pl, 0xe8efe9, 0.05);
        g.lathe(
          x,
          0,
          [
            [0.0255, 0.008],
            [0.027, 0.066],
            [0.029, 0.086],
            [0.0278, 0.0865],
          ],
          12,
        );
      }
    },
  });
};
{
  const f = buildItems;
  buildItems = function () {
    m8Items();
    return f.apply(this, arguments);
  };
}
HOOK.load.push(m8Items);

/* ============================================================ where everything is ============================================================ */
const m8At = (u, v) => GRJ.w(u, v);
/* the dry place across the lane: a blue sheet on four bamboo poles that a neighbour has put up over his scooter */
const m8Dry = () =>
  M8.dry ||
  (M8.dry = (() => {
    for (const v of [10.6, 10.2, 9.8, 11.0])
      for (const u of [-4.5, -6, -3, 6, -7.5]) {
        const q = m8At(u, v);
        if (
          [
            [0, 0],
            [1.3, 0],
            [-1.3, 0],
            [0, 0.8],
          ].every(([a, b]) => {
            const w = m8At(u + a, v + b);
            return !distSolid(w[0], w[1], 0.3);
          })
        )
          return [u, v, ...q];
      }
    return [-4.5, 10.2, ...m8At(-4.5, 10.2)];
  })());
HOOK.load.push(() => {
  const g = new GB(1500);
  g.at(0, 0, 0, 0);
  g.mat(K.tarp ?? K.canvas ?? K.plain, 0x2a63a8, 0.55);
  const N = 8,
    y = (u, v) => 2.28 - 0.3 * (v - 0.5) - 0.16 * Math.sin(u * PI) * Math.sin(v * PI);
  g.sheet(
    N,
    N,
    (u, v) => [(u - 0.5) * 3.6, y(u, v) + 0.05 * Math.sin(u * 19) * Math.sin(v * 13), (v - 0.5) * 2.3, 1, 0],
    (u, v) => [u * 3, v * 2],
    { back: true },
  );
  g.mat(K.bamboo ?? K.wood, 0xc79a58, 0.7);
  for (const [a, b] of [
    [-1.72, -1.05],
    [1.72, -1.05],
    [-1.72, 1.05],
    [1.72, 1.05],
  ])
    g.tube(
      [
        [a, 0, b],
        [a, 2.36 - (0.3 * b) / 2.3, b],
      ],
      0.024,
      7,
    );
  const m = (M8.tarp = new THREE.Mesh(g.geo(), MAT.kit));
  m.castShadow = m.receiveShadow = true;
  m.visible = false;
  scene.add(m);
});
function m8Tarp(on) {
  const m = M8.tarp;
  if (!m) return;
  m.visible = !!on;
  if (on) {
    const d = m8Dry();
    m.position.set(d[2], Math.max(0, groundAt(d[2], d[3], 0.5)), d[3]);
    m.rotation.y = GRJ.yaw + PI;
  }
}
/* four doors in the lane. What people say through a door at ten past six */
const M8DOOR = [
  {
    id: 'neighbour',
    say: [
      ['Is it the water?', 'पानी आया क्या?', 'पाणी आलं का?'],
      ['A digger!', 'बुलडोज़र!', 'बुलडोझर!'],
      ['Then I will put on trousers.', 'तो फिर पैंट पहन लेता हूँ।', 'मग पँट घालतो.'],
    ],
  },
  {
    id: 'gawde',
    say: [
      ['Who has died?', 'कौन मर गया?', 'कोण गेलं?'],
      ['Nobody yet! A digger!', 'अभी कोई नहीं! बुलडोज़र!', 'अजून कोणी नाही! बुलडोझर!'],
      [
        'I am coming. I will bring the cart, it has never let anything pass.',
        'आता हूँ। गाड़ी भी लाता हूँ, उसने आज तक किसी को जाने नहीं दिया।',
        'आलो. गाडीही आणतो, तिने आजवर कोणाला जाऊ दिलं नाही.',
      ],
    ],
  },
  {
    id: 'sir',
    say: [
      ['Name and class?', 'नाम और क्लास?', 'नाव आणि इयत्ता?'],
      ['Arjun Rathod, sir! They want to pull us down!', 'अर्जुन राठौड़, सर! हमें गिराने आए हैं!', 'अर्जुन राठोड, सर! आम्हाला पाडायला आलेत!'],
      ['Without a written application? One moment.', 'बिना लिखित अर्ज़ी के? एक मिनट।', 'लेखी अर्जाशिवाय? एक मिनिट.'],
    ],
  },
  {
    id: 'baban',
    say: [
      ['The bus is not running yet!', 'बस अभी चालू नहीं हुई!', 'बस अजून सुरू झाली नाही!'],
      ['Pednekar kaka! The garage!', 'पेडणेकर काका! गैरेज!', 'पेडणेकर काका! गॅरेज!'],
      [
        'They took my house on paper. This one they will not get in the rain.',
        'मेरा घर काग़ज़ पे ले गए। ये वाला बारिश में नहीं ले जाएँगे।',
        'माझं घर कागदावर नेलं. हे पावसात नेऊ देणार नाही.',
      ],
    ],
  },
];
const m8Doors = () =>
  M8.doors ||
  (M8.doors = (() => {
    const S = [
      [-19, 1],
      [16, 1],
      [-16, -1],
      [13, -1],
    ];
    return S.map(([u, s], i) => {
      const [x, z] = m8At(u, s > 0 ? 0.4 : 10.4),
        q = { x, z };
      pushOut(q, 0.45);
      let b = null,
        d = 1e9;
      for (let k = 0; k < MAP.nb; k++) {
        if (Math.abs(MAP.bx[k] - x) + Math.abs(MAP.bz[k] - z) > 34) continue;
        const B = bInfo(k),
          fx = B.x + (Math.sin(B.yaw) * B.d) / 2,
          fz = B.z + (Math.cos(B.yaw) * B.d) / 2,
          e = hyp(fx - x, fz - z);
        if (e < d) {
          d = e;
          b = [fx + Math.sin(B.yaw) * 0.62, fz + Math.cos(B.yaw) * 0.62, B.yaw + PI];
        }
      }
      return Object.assign(
        { x: q.x, z: q.z, yaw: s > 0 ? GRJ.yaw + PI : GRJ.yaw },
        d < 7 ? { x: b[0], z: b[1], yaw: b[2] } : {},
        M8DOOR[i],
      );
    });
  })());
function m8Clean() {
  const c = M8.c;
  if (!c) return;
  M8.c = null;
  A1B.crew(0);
  GRJ.set({ rustom: 1 });
  for (const a of Object.values(c.A || {})) a.leave();
  for (const f of c.foes || []) {
    f.gone = true;
    f.keep = false;
  }
  A1B.gone(c.dg);
  if (M8.at === c.dg) M8.at = null;
  GRJ.free();
  m8Tarp(false);
  for (let i = ITEMS.list.length - 1; i >= 0; i--) if (/8$/.test(ITEMS.list[i].k)) ITEMS.list.splice(i, 1);
  if (PL.item && /8$/.test(PL.item)) {
    PL.item = null;
    ITEMS.hold = null;
    UI.weapon();
  }
  MIS.view = null;
}
TIDYUP.push(m8Clean);

/* gusts: eight seconds hard, five seconds when the rain takes breath. Whoever carries paper runs then */
function m8Gust(c, dt) {
  c.gt = (c.gt || 0) + dt;
  const p = c.gt % 13,
    hard = p < 8;
  c.gust = damp(c.gust ?? 0.8, hard ? 1 : 0.16, 2.2, dt);
  WX.target = 0.35 + 0.65 * c.gust;
  WX.rain = damp(WX.rain, WX.target, 1.4, dt);
  if (hard !== c.hard) {
    c.hard = hard;
    if (!hard) SUBS.cap(['the rain takes breath', 'बारिश साँस ले रही है', 'पाऊस दम घेतोय'], 1.8);
  }
}
const m8Open = (x, z) => {
  const a = x - GRJ.w(0, 0)[0],
    b = z - GRJ.w(0, 0)[1],
    u = a * Math.cos(GRJ.yaw) - b * Math.sin(GRJ.yaw),
    v = a * Math.sin(GRJ.yaw) + b * Math.cos(GRJ.yaw),
    d = m8Dry();
  return (
    !(v < 0.1 && v > -10 && u > -3.4 && u < 9.2) &&
    !(Math.abs(u - d[0]) < 1.9 && Math.abs(v - d[1]) < 1.35) &&
    !(Math.abs(u + 4.62) < 1.5 && v > 0.2 && v < 2.6)
  );
};
const M8WET = [
  ['Wet! ... It will dry. Paper forgets slowly.', 'भीग गया! ... सूख जाएगा। काग़ज़ देर से भूलता है।', 'भिजलं! ... वाळेल. कागद हळूहळू विसरतो.'],
  ['Run when the rain takes breath, not when you do!', 'तब भाग जब बारिश साँस ले, जब तू ले तब नहीं!', 'पाऊस दम घेतो तेव्हा पळ, तू घेतोस तेव्हा नाही!'],
];
/* what he carries and what lies in the open gets wet; under the blue sheet it counts as saved */
function m8Things(c, dt) {
  const d = m8Dry();
  for (const k in M8THINGS) {
    const T = M8THINGS[k];
    if (c.safe.has(k)) continue;
    const own = PL.item === k,
      it = own ? null : ITEMS.list.find(q => q.k === k),
      x = own ? PL.x : it ? it.x : 0,
      z = own ? PL.z : it ? it.z : 0;
    if (!own && !it) {
      if (c.put && PL.item !== k) {
        const q = m8At(...T.at);
        newItem(k, q[0], CURB + 0.02, q[1], GRJ.yaw);
      }
      continue;
    }
    if (own && !c.said.has(k) && !UI.talking) {
      c.said.add(k);
      SUBS.show('raghu', T.say, { vo: 1 });
    }
    if (!T.wet && m8Open(x, z)) {
      c.wet[k] = (c.wet[k] || 0) + dt * (c.gust > 0.5 ? 0.3 : 0.045);
      if (c.wet[k] >= 1 && !c.spoilt.has(k)) {
        c.spoilt.add(k);
        MIS.x.wet = (MIS.x.wet || 0) + 1;
        SND.ui(0);
        if (!UI.talking) SUBS.show('kavya', M8WET[MIS.x.wet % 2]);
      }
    }
    if (!own && it && !it.fly && hyp(x - d[2], z - d[3]) < 2.0) {
      c.safe.add(k);
      MIS.x.safe = [...c.safe];
      SND.ui(1);
    }
  }
}
/* whoever is awake comes and stands before the shutter */
function m8Line(c) {
  const n = Object.keys(c.A).length;
  void n;
  let i = 0;
  for (const id of c.awake) {
    const a = c.A[id];
    if (!a || a.stood) continue;
    a.stood = 1;
    const [x, z] = m8At(-2.6 + 1.5 * c.stand++, 1.35 + 0.25 * (i++ % 2));
    a.walk(x, z, { sp: 1.7, yaw: GRJ.yaw });
  }
}
function* m8Knock(c, D) {
  const a = c.A[D.id] || (c.A[D.id] = standIn(D.id, D.x, D.z, D.yaw));
  a.put(D.x + Math.sin(D.yaw) * 400, D.z, 0);
  for (let i = 0; i < 3; i++) {
    SFX('thud');
    yield A1B.wait(0.26);
  }
  yield A1B.wait(0.5);
  yield* A1B.talk([D.id, D.say[0], { vo: 1 }], ['raghu', D.say[1]], [D.id, D.say[2], { vo: 1 }]);
  a.put(D.x, D.z, D.yaw + PI);
  c.awake.add(D.id);
  MIS.x.awake = [...c.awake];
  m8Line(c);
}

/* ---------- first part: it comes along the lane ---------- */
function* m8Carry(c) {
  const v = c.dg,
    D = m8Doors(),
    T = 150;
  let t = 0,
    job = null,
    res = '';
  c.put = 1;
  m8Tarp(true);
  const d = m8Dry(),
    dm = marker(d[2], d[3], { icon: 'M', label: 'Dry', r: 1.5 });
  UI.hint('Pick up {act}, put down {drop}. Cross the lane when the rain takes breath');
  /* at least two come whatever they think of him; the others only to a man they know */ const like = CANON.get('trust.workshop') >= 45;
  MIS.acts = [
    () => {
      if (job || UI.talking || PL.on || PL.item) return null;
      for (const q of D)
        if (!c.awake.has(q.id) && !c.deaf.has(q.id) && hyp(q.x - PL.x, q.z - PL.z) < 1.5)
          return {
            txt: 'Knock',
            fn: () => {
              job = A1B.co(
                like || c.awake.size < 2 || q.id === 'gawde' || q.id === 'baban'
                  ? m8Knock(c, q)
                  : (function* () {
                      for (let i = 0; i < 3; i++) {
                        SFX('thud');
                        yield 0.26;
                      }
                      yield 0.8;
                      c.deaf.add(q.id);
                      yield* A1B.talk([
                        q.id,
                        [
                          'Rathod? Which Rathod? ... Come in daylight.',
                          'राठौड़? कौन राठौड़? ... उजाले में आना।',
                          'राठोड? कोण राठोड? ... उजेडात या.',
                        ],
                        { vo: 1 },
                      ]);
                    })(),
              );
            },
          };
      return null;
    },
  ];
  const dk = D.map(q => marker(q.x, q.z, { icon: 'M', label: 'Door', r: 1.0 }));
  yield dt => {
    /* nothing left to do: it does not keep him waiting */ const idle = !job && c.safe.size > 4 && c.awake.size + c.deaf.size > 3;
    t += dt * (idle ? 6 : 1);
    if (job && job.step(dt)) job = null;
    m8Gust(c, dt);
    m8Things(c, dt);
    D.forEach((q, i) => {
      if (dk[i] && (c.awake.has(q.id) || c.deaf.has(q.id))) {
        unmark(dk[i]);
        dk[i] = null;
      }
    });
    /* the machine */ const e = smooth(0, 1, sat(t / T)),
      u = lerp(-66, -1.6, sat(t / T)),
      [x, z] = m8At(u, 6.7);
    v.v = t < T ? 0.44 : 0;
    v.x = x;
    v.z = z;
    v.yaw = m7Yaw;
    v.y0 = v.y = 0;
    v.spin += dt;
    if (v.dg) v.dg.on = 1;
    void e;
    if (hyp(PL.x - x, PL.z - z) < 2.6 && t < T) {
      const n = hyp(PL.x - x, PL.z - z) || 1;
      PL.x += ((PL.x - x) / n) * 2 * dt;
      PL.z += ((PL.z - z) / n) * 2 * dt;
    }
    const n = c.safe.size,
      w = c.awake.size;
    UI.obj('Bring five things under the blue sheet  ·  ' + n + ' / 5');
    MIS.bar(
      [sat(t / T), ['The digger', 'बुलडोज़र', 'बुलडोझर'], 1],
      [c.gust, ['Rain', 'बारिश', 'पाऊस'], 1],
      [w / 4, ['Awake', 'जागे हुए', 'जागे']],
    );
    return t >= T && !job;
  };
  unmark(dm);
  dk.forEach(m => m && unmark(m));
  MIS.acts = null;
  MIS.bar();
  UI.obj('');
  return res;
}

/* ---------- second part: the bucket ---------- */
const M8TEA = [
  ['worker', ['Tea? For us?', 'चाय? हमारे लिए?', 'चहा? आमच्यासाठी?']],
  [
    'worker2',
    [
      'Six hundred rupees a day, and no tea. He said: first the wall, then breakfast.',
      'छह सौ रुपये दिहाड़ी, और चाय नहीं। बोला: पहले दीवार, फिर नाश्ता।',
      'सहाशे रुपये रोज, आणि चहा नाही. म्हणाला: आधी भिंत, मग नाश्ता.',
    ],
  ],
  ['raghu', ['In this lane it is the other way round.', 'इस गली में उल्टा होता है।', 'या गल्लीत उलटं असतं.']],
  [
    'worker',
    [
      'Then we will sit down. One cannot pull down a house with hot tea.',
      'तो हम बैठ जाते हैं। गरम चाय के साथ घर नहीं गिराया जाता।',
      'मग आम्ही बसतो. गरम चहा घेऊन घर पाडता येत नाही.',
    ],
  ],
];
function* m8Bucket(c) {
  const v = c.dg,
    A = c.A,
    dg = v.dg;
  let job = null,
    res = '',
    k = 0,
    drag = 0,
    grab = null,
    tea = 0,
    t = 0,
    law = 0;
  const need = () => c.stand + (tea > 1 ? 2 : 0);
  dg.T.turn = -PI / 2;
  const [bx, bz] = m8At(1.2, 2.6);
  /* one comes in any case */ if (!c.awake.size) {
    c.awake.add('gawde');
    MIS.x.awake = ['gawde'];
    if (!A.gawde) A.gawde = standIn('gawde', ...m8At(-7, 4.0), GRJ.yaw);
    m8Line(c);
    SUBS.show('gawde', [
      'Your machine has woken me. My back is already up.',
      'तेरी मशीन ने जगा दिया। मेरी कमर तो कब की उठी हुई है।',
      'तुझ्या मशीनने जागं केलं. माझी कंबर तर केव्हाचीच उठलीय.',
    ]);
  }
  {
    const [x, z] = GRJ.xz('tapri'),
      q = m8At(-4.62, 1.62);
    void x;
    void z;
    c.tray = q;
    if (!ITEMS.list.some(i => i.k === 'tray8') && PL.item !== 'tray8') newItem('tray8', q[0], CURB + 0.98, q[1], 0);
  }
  const tm = marker(c.tray[0], c.tray[1], { icon: 'M', label: 'Tea for two', r: 0.9 }),
    wm = marker(0, 0, { icon: 'M', label: 'Day labourers', r: 1.6 }),
    lm = marker(0, 0, { icon: 'M', label: 'Constable Shinde', r: 1.4 });
  MIS.acts = [
    () => {
      if (job || UI.talking || PL.on) return null;
      if (PL.item === 'tray8' && m7Near(A.worker, 2.4))
        return {
          txt: 'Give them the tea',
          fn: () => {
            PL.item = null;
            ITEMS.hold = null;
            UI.weapon();
            tea = 1;
            job = A1B.co(
              (function* () {
                A.worker.hold('R', 'glass');
                A.worker2.hold('R', 'glass');
                yield* A1B.talk(...M8TEA);
                for (const [id, i] of [
                  ['worker', 0],
                  ['worker2', 1],
                ]) {
                  const [x, z] = m8At(5.6 + i * 0.7, 4.5);
                  A[id].walk(x, z, { sp: 1.2, yaw: GRJ.yaw, then: a => a.sit(x, z, GRJ.yaw, CURB + 0.1) });
                }
                tea = 2;
              })(),
            );
          },
        };
      if (m7Near(A.shinde, 1.9) && tea > 1 && need() >= 3)
        return {
          txt: 'Show me the order',
          fn: () => {
            law = 1;
          },
        };
      if (m7Near(A.shinde, 1.9))
        return {
          txt: 'Talk to Constable Shinde',
          fn: () => {
            job = A1B.co(
              A1B.talk([
                'shinde',
                [
                  'One man is a nuisance, Rathod. Three are a crowd. A crowd I have to listen to.',
                  'एक आदमी मतलब परेशानी, राठौड़। तीन मतलब भीड़। भीड़ की मुझे सुननी पड़ती है।',
                  'एक माणूस म्हणजे त्रास, राठोड. तीन म्हणजे जमाव. जमावाचं मला ऐकावं लागतं.',
                ],
              ]),
            );
          },
        };
      return null;
    },
  ];
  yield dt => {
    t += dt;
    if (job && job.step(dt)) job = null;
    m8Gust(c, dt);
    m8Things(c, dt);
    v.v = 0;
    dg.on = 1;
    const under = !PL.on && hyp(PL.x - bx, PL.z - bz) < 2.7,
      two = [A.bouncer1, A.bouncer2].filter(Boolean);
    Object.assign(wm, { x: A.worker.b.x, z: A.worker.b.z, hide: PL.item !== 'tray8' });
    Object.assign(lm, { x: A.shinde.b.x, z: A.shinde.b.z, hide: tea < 2 || need() < 3 });
    tm.hide = tea > 0 || PL.item === 'tray8';
    /* the bucket comes down, more slowly the more people it would have to explain */ k +=
      dt * (under ? 0 : 0.0145 * Math.max(0.18, 1 - need() * 0.17));
    dg.T.boom = lerp(-0.42, 0.3, sat(k));
    dg.T.stick = lerp(0.95, 0.3, sat(k));
    dg.T.bucket = lerp(0.1, -0.5, sat(k));
    /* two men lead him out from under it. Politely the first time */ if (under && two.length) {
      drag += dt;
      if (drag > 4.5 && !grab) {
        grab = { t: 0 };
        if (!UI.talking) SUBS.show('bouncer1', M8DRAG[(c.dn = (c.dn ?? -1) + 1) % M8DRAG.length]);
      }
    } else if (!grab) drag = Math.max(0, drag - dt * 0.5);
    if (grab) {
      grab.t += dt;
      two.forEach((a, i) => {
        const s = i ? 1 : -1,
          q = [PL.x + Math.cos(PL.yaw) * 0.55 * s, PL.z - Math.sin(PL.yaw) * 0.55 * s];
        a.walk(q[0], q[1], { sp: 3.2 });
        a.turn([PL.x, PL.z]);
      });
      if (grab.t > 1.1) {
        const [ex, ez] = m8At(-1.2, 6.0 - 1.2),
          dx = ex - PL.x,
          dz = ez - PL.z,
          l = hyp(dx, dz) || 1;
        PL.x += (dx / l) * 2.1 * dt;
        PL.z += (dz / l) * 2.1 * dt;
        PL.vx = PL.vz = 0;
      }
      if (grab.t > 3.4) {
        grab = null;
        drag = 0;
        two.forEach((a, i) => {
          const q = m8At(i ? 4.6 : -0.4, 4.4);
          a.walk(q[0], q[1], { sp: 1.3, yaw: GRJ.yaw + PI });
        });
      }
    }
    /* struck */ for (const id of ['bouncer1', 'bouncer2']) {
      const a = A[id];
      if (a && a.p.hp < 9990) {
        MIS.x.hit = (MIS.x.hit || 0) + 1;
        const { x, z } = a.b;
        a.leave();
        delete A[id];
        grab = null;
        const f = makeFoe(TURF[0], x, z, { hp: 62, arm: 'fist', mad: true });
        f.who = id;
        f.o = CAST[id].wear();
        matter(f, { id });
        (c.foes = c.foes || []).push(f);
        if (MIS.x.hit === 1) {
          SFX('whistle');
          SUBS.show('shinde', [
            'No hands! Hands I have to write down!',
            'हाथ नहीं! हाथ मुझे लिखना पड़ता है!',
            'हात नाही! हात मला लिहावा लागतो!',
          ]);
        }
      }
    }
    for (const id of ['worker', 'worker2', 'shinde'])
      if (A[id] && A[id].p.hp < 9990) {
        res = id === 'shinde' ? 'You struck a policeman. Now the order counts' : 'You struck a man who only wanted his day’s pay';
        return true;
      }
    UI.obj(
      k > 0.8
        ? 'The bucket! Stand in its way'
        : tea < 1
          ? 'Two labourers without tea, a constable with a paper'
          : tea > 1 && need() >= 3
            ? 'Ask Constable Shinde for the order'
            : 'Stand in the way, or wake more neighbours',
    );
    MIS.bar([k, ['The bucket', 'बाल्टी', 'बादली'], 1], [Math.min(1, need() / 3), ['In its way', 'रास्ते में', 'वाटेत']]);
    if (k >= 1) {
      res = 'The first blow has fallen. The gallery is gone';
      return true;
    }
    return law && !job;
  };
  unmark(tm);
  unmark(wm);
  unmark(lm);
  MIS.acts = null;
  MIS.bar();
  UI.obj('');
  dg.T.boom = Math.min(dg.T.boom, -0.1);
  return res;
}
const M8DRAG = [
  ['Brother, please. It is raining, and I have a cold.', 'भाई, प्लीज़। बारिश है, और मुझे ज़ुकाम है।', 'भाऊ, प्लीज. पाऊस आहे, आणि मला सर्दी झालीय.'],
  ['Again? We are paid by the day, not by the metre.', 'फिर? हमें दिहाड़ी मिलती है, मीटर के नहीं।', 'परत? आम्हाला रोजाने पैसे मिळतात, मीटरने नाही.'],
  ['He is as heavy as a gearbox, this one.', 'ये तो गियरबॉक्स जितना भारी है।', 'हा तर गिअरबॉक्सएवढा जड आहे.'],
];

/* ---------- third part: three sentences, one of them a lie ---------- */
function* m8Order(c) {
  const A = c.A,
    s = A.shinde;
  s.turn([PL.x, PL.z]);
  s.look = 'me';
  const dg = c.dg.dg;
  dg.on = 1;
  let ok = false,
    wrong = 0;
  yield* A1B.talk([
    'shinde',
    [
      'Here. Stamped, signed, everything. Read quickly, it is getting wet.',
      'ये लो। मुहर, दस्तख़त, सब है। जल्दी पढ़ो, भीग रहा है।',
      'हे घ्या. शिक्का, सही, सगळं आहे. लवकर वाचा, भिजतोय.',
    ],
  ]);
  const m = M8.paper,
    y = PL.yaw,
    px = PL.x + Math.sin(y) * 0.42,
    pz = PL.z + Math.cos(y) * 0.42,
    py = PL.y + 1.36;
  A1B.stay();
  if (m) {
    m.visible = true;
    m.position.set(px, py, pz);
    m.rotation.set(-0.5, y + PI, 0, 'YXZ');
  }
  MIS.view = () => [[PL.x + Math.sin(y) * 0.06, PL.y + 1.66, PL.z + Math.cos(y) * 0.06], [px, py - 0.01, pz], 42];
  UI.obj('One of these lines cannot be true');
  const ask = A1B.co(
    (function* () {
      while (!ok) {
        const i = yield* ANSWER(
          '',
          null,
          [
            ['“The structure known as Rathod Motors.”', '“राठौड़ मोटर्स नाम की इमारत।”', '“राठोड मोटर्स नावाचं बांधकाम.”'],
            ['“The owner was heard in person on the 11th.”', '“मालिक को 11 तारीख़ को ख़ुद सुना गया।”', '“मालकांचं म्हणणं 11 तारखेला प्रत्यक्ष ऐकलं.”'],
            ['“He consents.”', '“वे सहमत हैं।”', '“ते सहमत आहेत.”'],
          ],
          { t: 60, mute: 1 },
        );
        if (i === 1) {
          ok = true;
          break;
        }
        wrong++;
        MIS.x.wrong = wrong;
        yield* A1B.talk(
          i === 0
            ? [
                'raghu',
                ['No. That is what we are called. Sadly.', 'नहीं। हमारा नाम तो यही है। अफ़सोस।', 'नाही. आपलं नाव तर हेच आहे. दुर्दैवाने.'],
                { vo: 1 },
              ]
            : [
                'raghu',
                [
                  'Baba never consented to anything before lunch. But how to prove that? ... On which day?',
                  'बाबा दोपहर से पहले किसी बात पे राज़ी नहीं होते थे। पर साबित कैसे करूँ? ... किस दिन?',
                  'बाबा दुपारच्या आधी कशालाच राजी व्हायचे नाहीत. पण सिद्ध कसं करू? ... कुठल्या दिवशी?',
                ],
                { vo: 1 },
              ],
        );
      }
    })(),
  );
  yield dt => {
    m8Gust(c, dt);
    m8Things(c, dt);
    return ask.step(dt);
  };
  if (m) m.visible = false;
  A1B.up();
  UI.obj('');
  yield* A1B.talk(
    ['raghu', ['On the 11th, in person?', '11 तारीख़ को? ख़ुद?', '11 तारखेला? स्वतः?']],
    ['shinde', ['That is what it says.', 'यही लिखा है।', 'असंच लिहिलंय.']],
    ['raghu', ['Wait here. Do not let him lower anything.', 'यहीं रुकिए। उसे कुछ नीचे मत करने देना।', 'इथेच थांबा. त्याला काही खाली करू देऊ नका.']],
  );
  /* the card his mother wrote lies under the photograph */ let got = false;
  GRJ.use('photo', 'Take the card', () => {
    got = true;
  });
  const q = GRJ.at('photo'),
    pm = marker(q[0], q[2], { icon: 'M', label: 'His photograph', r: 0.9 });
  UI.setRoute(pm);
  UI.obj('Who can prove where he was on the 11th? Look under his photograph  {act}');
  if (!GRJ.on())
    MIS.acts = [
      () =>
        hyp(q[0] - PL.x, q[2] - PL.z) < 1.3
          ? {
              txt: 'Take the card',
              fn: () => {
                got = true;
              },
            }
          : null,
    ];
  yield dt => {
    m8Gust(c, dt);
    m8Things(c, dt);
    return got;
  };
  GRJ.free('photo');
  MIS.acts = null;
  unmark(pm);
  SUBS.show(
    'raghu',
    [
      'The 9th. She pressed so hard that one can read it from the back.',
      '9 तारीख़। आई ने इतना दबा के लिखा है कि पीछे से भी पढ़ लो।',
      '9 तारीख. आईने इतकं दाबून लिहिलंय की मागूनही वाचता येतं.',
    ],
    { vo: 1 },
  );
  const b = marker(s.b.x, s.b.z, { icon: 'M', label: 'Constable Shinde', r: 1.4 });
  UI.setRoute(b);
  UI.obj('Take the card to Constable Shinde');
  yield dt => {
    m8Gust(c, dt);
    m8Things(c, dt);
    return m7Near(s, 2.0) && !UI.talking;
  };
  unmark(b);
  UI.obj('');
}

/* ============================================================ the films ============================================================ */
function m8Set(c, k) {
  const A = c.A,
    put = (id, u, v, a) => {
      if (A[id]) return A[id];
      const [x, z] = m8At(u, v),
        p = (A[id] = standIn(id, x, z, GRJ.yaw + a));
      p.p.hp = 1e4;
      p.look = null;
      return p;
    };
  if (!c.dg || !VEHS.includes(c.dg)) {
    const [x, z] = m8At(k > 1 ? -1.6 : -66, 6.7);
    c.dg = M8.digger(x, z, m7Yaw);
    c.dg.ai = 'rocky';
    c.dg.mind = () => {};
  }
  A1B.clear(...m8At(0, 6), 26);
  const D = c.dg;
  if (!A.dagdu) {
    A.dagdu = standIn('dagdu', D.x, D.z, D.yaw);
    A.dagdu.look = null;
  }
  A.dagdu.stow(D, 0.67, 1.32 - 0.46, 0.1, 0, 'sit1');
  A1B.crew();
  put('tai', -4.62, 0.92, 0);
  put('kavya', -5.4, 3.4, PI * 0.8);
  if (k > 1) {
    put('worker', 6.2, 5.2, PI);
    put('worker2', 7.1, 5.0, PI);
    put('shinde', 4.0, 5.6, PI * 0.9);
    put('bouncer1', -0.4, 4.4, PI);
    put('bouncer2', 4.6, 4.4, PI);
    D.dg.T.turn = D.dg.turn = -PI / 2;
    D.x = m8At(-1.6, 6.7)[0];
    D.z = m8At(-1.6, 6.7)[1];
  }
  return c;
}
SCN.M08_open = {
  /* a spoon in a glass begins to ring */
  place(S, c) {
    m8Set(c, 1);
    S.go(...m8At(6.4, -1.6));
    S.sky({ h: 6.16, rain: 0.9, cover: 1 });
    GRJ.set({ sh0: 0, sh1: 0, power: 1 });
    if (GRJ.on()) for (const s of RATHOD.sh) s.k = s.w = 0;
    const [x, z] = m8At(7.28, -2.66);
    S.hero(x, z, GRJ.yaw);
    S.A.raghu.sit(x, z, GRJ.yaw, CURB + 0.46);
    S.A.raghu.g('doze');
    S.prop('glass', ...m8At(7.05, -1.72), 0, CURB + 0.8);
    S.side = 1;
    S.yaw = GRJ.yaw;
  },
  *run(S, c) {
    const r = S.A.raghu,
      D = c.dg,
      G = (u, y, v) => GRJ.p(u, y, v);
    S.cut(
      S.wide(G(6.62, 0.98, -1.28), G(7.05, 0.82, -1.72), {
        p2: G(6.72, 0.94, -1.38),
        d: 5,
        fov: 26,
        dof: 1,
        raw: 1,
        see: [],
        lamp: [G(6.5, 1.5, -1.2), G(7.05, 0.82, -1.72), 0.7],
        name: 'the spoon',
      }),
    );
    S.card();
    yield 1.2;
    for (let i = 0; i < 6; i++) {
      S.sfx('clink', i ? null : ['a spoon rings in a glass', 'गिलास में चम्मच बज रहा है', 'ग्लासात चमचा वाजतोय']);
      CAM.shake = Math.max(CAM.shake, 0.16 + i * 0.03);
      yield 0.3;
    }
    S.cut(S.wide(G(5.9, 1.35, -1.35), r, { fov: 30, dof: 0.7, foc: r, see: [r], name: 'he wakes' }));
    r.drop();
    yield 0.5;
    r.look = [...G(7, 3.4, 1)];
    yield* S.say('raghu', ['A train? ... We have no train.', 'ट्रेन? ... यहाँ तो ट्रेन नहीं है।', 'ट्रेन? ... इथे तर ट्रेन नाही.'], {
      stay: 1,
      gap: 0.4,
    });
    CAM.shake = 0.4;
    yield 0.5;
    yield* S.dip(() => {
      const [x, z] = m8At(-1.25, -1.0);
      r.put(x, z, GRJ.yaw);
      r.look = D;
      GRJ.set({ sh0: 1 }, true);
      const [dx, dz] = m8At(-34, 6.7);
      D.x = dx;
      D.z = dz;
      D.dg.on = 1;
      S.cut(S.wide(G(-1.9, 1.62, -3.4), G(-1.3, 1.5, 2), { p2: G(-1.8, 1.6, -2.7), d: 5, fov: 40, see: [], name: 'the shutter' }));
    });
    S.sfx('ring', ['the chain, the rain, a diesel', 'ज़ंजीर, बारिश, एक डीज़ल', 'साखळी, पाऊस, एक डिझेल']);
    yield 2.2;
    {
      let t = 0;
      const f = dt => {
        t += dt;
        const [x, z] = m8At(-34 + t * 0.55, 6.7);
        D.x = x;
        D.z = z;
        D.v = 0.5;
        return false;
      };
      S.later(0, () => {});
      const [px, pz] = m8At(-2.2, 6.2);
      S.cut(S.wide([px, 1.15, pz], [D.x, 1.7, D.z], { fov: 24, name: 'the digger' }));
      let n = 0;
      yield dt => {
        f(dt);
        return (n += dt) > 2.6;
      };
    }
    r.look = undefined;
    const k = S.cast('kavya2', ...m8At(-3.9, 1.3), GRJ.yaw + 2.2);
    k.look = r;
    S.cut(S.two(r, k, { d: 2.2 }));
    yield* S.say('kavya2', ['Twelve days! They said twelve days!', 'बारह दिन! बोले थे बारह दिन!', 'बारा दिवस! बारा दिवस म्हणाले होते!'], {
      to: 'raghu',
      k: 'close',
      gap: 0.2,
    });
    yield* S.say('raghu', ['Perhaps their calendar is wet.', 'शायद उनका कैलेंडर भीग गया।', 'त्यांचं कॅलेंडर भिजलं असेल.'], {
      to: 'kavya2',
      k: 'close',
      gap: 0.3,
    });
    yield* S.say(
      'kavya2',
      [
        'I hold the phone, you hold the house! The paper first!',
        'मैं फ़ोन सँभालती हूँ, तू घर सँभाल! पहले काग़ज़!',
        'मी फोन सांभाळते, तू घर सांभाळ! आधी कागद!',
      ],
      { to: 'raghu', k: 'close', gap: 0.2 },
    );
  },
  end(S, c) {
    m8Set(c, 1);
    GRJ.set({ sh0: 1, sh1: 1, power: 1 });
    if (GRJ.on()) for (const s of RATHOD.sh) s.w = 1;
    const [x, z] = m8At(-1.2, -0.8);
    placePlayer(x, z, GRJ.yaw);
    if (S) S.yaw = GRJ.yaw;
  },
  again: () => M8.show(),
};
SCN.M08_men = {
  /* it stands before the house. The men who came with it have umbrellas */
  place(S, c) {
    m8Set(c, 2);
    S.go(...m8At(-1, 2.8));
    S.sky({ h: 6.35, rain: 0.8, cover: 1 });
    const [x, z] = m8At(1.0, 1.7);
    S.hero(x, z, GRJ.yaw);
    for (const id of ['shinde', 'bouncer1', 'bouncer2', 'dagdu', 'worker', 'worker2']) S.use(id, c.A[id]);
    c.dg.dg.on = 1;
    c.dg.dg.T.boom = -0.42;
    c.dg.dg.T.stick = 0.95;
    S.side = -1;
    S.yaw = GRJ.yaw;
    S.A.raghu.look = c.A.shinde;
    const [a, b] = m8At(2.4, 3.6);
    c.A.shinde.put(a, b, GRJ.yaw + PI);
    c.A.shinde.hold('L', 'paper');
  },
  *run(S, c) {
    const r = S.A.raghu,
      s = S.A.shinde,
      G = (u, y, v) => GRJ.p(u, y, v);
    s.look = r;
    S.cut(
      S.wide(G(-3.6, 1.1, 1.3), G(0.3, 2.35, 5.1), { p2: G(-3.2, 1.2, 1.2), d: 6, fov: 50, see: [], name: 'the bucket over the house' }),
    );
    yield 1.8;
    yield* S.say(
      'shinde',
      [
        'Rathod Motors? Clear the building. I have an order.',
        'राठौड़ मोटर्स? इमारत ख़ाली करो। मेरे पास आदेश है।',
        'राठोड मोटर्स? इमारत रिकामी करा. माझ्याकडे आदेश आहे.',
      ],
      { to: 'raghu', shot: S.two(r, s, { d: 2.3 }), gap: 0.2 },
    );
    yield* S.say('raghu', ['For the 30th.', '30 तारीख़ का।', '30 तारखेचा.'], { to: 'shinde', k: 'close', gap: 0.3 });
    yield* S.say(
      'shinde',
      [
        'For this morning. I only carry the paper, Rathod. In this weather even that is hard.',
        'आज सुबह का। मैं तो बस काग़ज़ उठाता हूँ, राठौड़। इस मौसम में वो भी मुश्किल है।',
        'आज सकाळचा. मी फक्त कागद वाहतो, राठोड. या हवेत तेही कठीण आहे.',
      ],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
  },
  end(S, c) {
    m8Set(c, 2);
    const s = c.A.shinde,
      [a, b] = m8At(4.0, 4.6);
    s.put(a, b, GRJ.yaw + PI * 0.95);
    s.hold('L', 'paper');
    s.look = null;
    const [x, z] = m8At(0.4, 1.6);
    placePlayer(x, z, GRJ.yaw);
    if (S) S.yaw = GRJ.yaw;
    c.dg.dg.on = 1;
  },
  again: () => M8.show(),
};
SCN.M08_tiffin = {
  /* the man with the paper changes sides by three steps. The man with the machine has breakfast */
  place(S, c) {
    m8Set(c, 2);
    S.go(...m8At(1, 3));
    S.sky({ h: 6.9, rain: 0.5, cover: 1 });
    const A = c.A,
      [x, z] = m8At(1.2, 2.6),
      [a, b] = m8At(2.5, 3.3);
    S.hero(x, z, GRJ.yaw + 0.8);
    A.shinde.put(a, b, GRJ.yaw + PI + 0.8);
    A.shinde.hold('L', 'paper');
    S.A.raghu.hold('R', 'envelope');
    let i = 0;
    for (const id of ['gawde', 'sir', 'baban', 'neighbour']) {
      const p = A[id] || (c.awake.has(id) || c.show ? (A[id] = standIn(id, x, z, 0)) : null);
      if (!p) continue;
      const [e, f] = m8At(-2.9 + i * 0.95, 1.5 + 0.3 * (i % 2));
      p.put(e, f, GRJ.yaw + 0.4);
      S.use(id, p);
      i++;
    }
    for (const id of ['shinde', 'dagdu', 'bouncer1', 'worker']) if (A[id]) S.use(id, A[id]);
    if (A.bouncer1) {
      const [e, f] = m8At(-1.2, 5.0);
      A.bouncer1.put(e, f, m7Yaw);
    }
    S.side = 1;
    S.yaw = GRJ.yaw;
  },
  *run(S, c) {
    const A = c.A,
      r = S.A.raghu,
      s = S.A.shinde,
      D = c.dg,
      g = S.A.dagdu,
      G = (u, y, v) => GRJ.p(u, y, v);
    r.g('give');
    S.cut(S.two(r, s, { d: 2.0 }));
    yield 0.8;
    yield* S.say(
      'raghu',
      [
        'My father died on the 9th. On the 11th, when you heard him, he was on my shoulder.',
        'मेरे बाबा 9 तारीख़ को गुज़रे। 11 को, जब आपने उन्हें सुना, वो मेरे कंधे पर थे।',
        'माझे बाबा 9 तारखेला गेले. 11 ला, तुम्ही त्यांचं ऐकलंत तेव्हा, ते माझ्या खांद्यावर होते.',
      ],
      { to: 'shinde', k: 'close', gap: 0.7 },
    );
    const W = {
      gawde: ['I had him at the front, on the left.', 'आगे, बाईं तरफ़ मैं था।', 'पुढे, डाव्या बाजूला मी होतो.'],
      baban: ['Behind, on the right. He was light.', 'पीछे, दाईं तरफ़। हल्के थे वो।', 'मागे, उजव्या बाजूला. हलके होते ते.'],
      sir: ['I held the umbrella. He would have laughed.', 'मैंने छतरी पकड़ी थी। वो हँसते।', 'मी छत्री धरली होती. ते हसले असते.'],
      neighbour: ['And I carried the shoes.', 'और जूते मैंने उठाए थे।', 'आणि चपला मी उचलल्या होत्या.'],
    };
    for (const id of ['gawde', 'baban', 'sir', 'neighbour'])
      if (S.A[id]) {
        S.A[id].look = s;
        yield* S.say(id, W[id], { to: 'shinde', shot: S.close(S.A[id], s, { d: 1.7, ang: 0.3 }), gap: 0.35 });
      }
    s.look = null;
    S.cut(S.close(s, r, { d: 1.5 }));
    yield 1.4;
    yield* S.say(
      'shinde',
      [
        '“Heard in person.” ... They might at least have looked who was still alive.',
        '“ख़ुद सुना गया।” ... कम से कम इतना तो देख लेते कि ज़िंदा कौन है।',
        '“प्रत्यक्ष ऐकलं.” ... निदान जिवंत कोण आहे एवढं तरी बघायचं होतं.',
      ],
      { stay: 1, gap: 0.6 },
    );
    {
      /* round Arjun, to his other side */ s.walk([m8At(1.5, 3.75), m8At(0.55, 3.2), m8At(0.45, 1.5)], { sp: 1.0, yaw: GRJ.yaw });
      /* from the lane, so that he walks across the picture, past Arjun, into their row */ S.cut(
        S.wide(G(2.6, 1.5, 6.6), G(-0.6, 1.15, 1.6), { fov: 40, see: [s], name: 'three steps' }),
      );
      S.sfx('steps', ['three steps in the rain', 'बारिश में तीन क़दम', 'पावसात तीन पावलं']);
      yield* S.until(S.there(s), 5);
      yield 0.5;
    }
    if (A.bouncer1) {
      A.bouncer1.look = g;
    }
    S.cut(S.wide(G(1.2, 1.6, 3.4), [D.x, 2.2, D.z], { fov: 34, see: [], name: 'dagdu in his cab' }));
    yield 0.9;
    D.dg.on = 0;
    S.sfx('thud', ['the diesel dies', 'डीज़ल बंद हो जाता है', 'डिझेल बंद पडतं']);
    yield 1.4;
    g.hold('R', 'tiffin');
    S.sfx('clink', ['a tiffin box is opened', 'टिफ़िन खुलता है', 'डबा उघडतो']);
    const from = (u, y, v) => S.wide(G(u, y, v), g, { fov: 26, dof: 0.6, foc: g, name: 'breakfast' });
    yield* S.say('dagdu', ['The machine has broken down.', 'मशीन ख़राब हो गई।', 'मशीन बिघडलं.'], { shot: from(-0.2, 1.8, 3.2), gap: 0.4 });
    if (S.A.bouncer1)
      yield* S.say('bouncer1', ['What is wrong with it?', 'क्या हुआ इसको?', 'काय झालं याला?'], {
        shot: S.close(S.A.bouncer1, null, { d: 1.8 }),
        gap: 0.5,
      });
    g.hold('R', null);
    g.g('eat');
    yield* S.say('dagdu', ['I am thinking.', 'सोच रहा हूँ।', 'विचार करतोय.'], { shot: from(-0.2, 1.8, 3.2), gap: 1.6 });
    yield* S.say(
      'dagdu',
      [
        'Suresh-bhau fixed this gearbox three times. He never asked me what I use it for.',
        'सुरेश भाऊ ने ये गियरबॉक्स तीन बार ठीक किया। कभी नहीं पूछा, मैं इससे करता क्या हूँ।',
        'सुरेशभाऊंनी हा गिअरबॉक्स तीनदा दुरुस्त केला. मी याने काय करतो, हे कधीच विचारलं नाही.',
      ],
      { stay: 1, gap: 1.0 },
    );
  },
  end(S, c) {
    m8Set(c, 2);
    c.dg.dg.on = 0;
    if (c.A.shinde) {
      const [x, z] = m8At(0.45, 1.5);
      c.A.shinde.put(x, z, GRJ.yaw);
    }
    const [x, z] = m8At(1.35, 2.2);
    placePlayer(x, z, GRJ.yaw);
    if (S) S.yaw = GRJ.yaw;
  },
  again: () => M8.show(),
};
SCN.M08_end = {
  /* the rain has stopped. A key that nobody has asked for */
  place(S, c) {
    for (const id of Object.keys(c.A)) {
      c.A[id].leave();
      delete c.A[id];
    }
    A1B.gone(c.dg);
    c.dg = null;
    m8Tarp(false);
    S.go(...m8At(4.8, -7.4));
    S.sky({ h: 11.6, rain: 0, cover: 0.5 });
    GRJ.set({ sh0: 1, sh1: 1, power: 1, bed: 0 });
    const [x, z] = m8At(4.7, -7.9);
    S.hero(x, z, GRJ.yaw + PI);
    const [a, b] = m8At(3.5, -7.3);
    S.cast('savita', a, b, GRJ.yaw + PI * 0.75);
    S.A.raghu.look = S.A.savita;
    S.side = 1;
    S.yaw = GRJ.yaw + PI;
  },
  *run(S, c) {
    const r = S.A.raghu,
      m = S.A.savita,
      G = (u, y, v) => GRJ.p(u, y, v);
    m.hold('R', 'key');
    S.cut(S.wide(G(6.6, 1.55, -5.4), G(4.3, 1.25, -7.8), { p2: G(6.2, 1.5, -5.7), d: 6, fov: 38, see: [m, r], name: 'the back door' }));
    yield 1.0;
    yield* S.say('savita', ['The tulsi has a new leaf.', 'तुलसी में नया पत्ता आया है।', 'तुळशीला नवं पान आलंय.'], {
      to: 'raghu',
      k: 'over',
      gap: 0.4,
    });
    yield* S.say('raghu', ['She was in the rain, Aai. I am sorry.', 'वो बारिश में रह गई थी, आई। सॉरी।', 'ती पावसात राहिली, आई. सॉरी.'], {
      to: 'savita',
      k: 'close',
      gap: 0.5,
    });
    yield* S.say(
      'savita',
      [
        'Upstairs there is a bed for you, and you sleep down here on a chair.',
        'ऊपर तेरे लिए बिस्तर लगा है, और तू यहाँ नीचे कुर्सी पे सोता है।',
        'वर तुझ्यासाठी अंथरूण घातलंय, आणि तू इथे खाली खुर्चीवर झोपतोस.',
      ],
      { to: 'raghu', k: 'close', gap: 0.4 },
    );
    yield* S.say('raghu', ['The chair does not ask what I ate.', 'कुर्सी ये नहीं पूछती कि क्या खाया।', 'खुर्ची विचारत नाही, काय खाल्लंस म्हणून.'], {
      to: 'savita',
      k: 'close',
      gap: 0.7,
    });
    m.g('give');
    yield* S.say('savita', ['Here. The room at the back.', 'ले। पीछे वाला कमरा।', 'घे. मागची खोली.'], { to: 'raghu', k: 'over', gap: 0.4 });
    m.hold('R', null);
    r.hold('R', 'key');
    r.look = undefined;
    yield* S.say('raghu', ['Whose was it?', 'किसका था?', 'कोणाची होती?'], { to: 'savita', k: 'close', gap: 0.4 });
    yield* S.say(
      'savita',
      ['He slept there when he worked late.', 'देर तक काम होता, तो वो वहीं सोते थे।', 'उशिरापर्यंत काम असलं, की ते तिथे झोपायचे.'],
      { to: 'raghu', k: 'close', gap: 1.0 },
    );
    yield* S.say('savita', ['Or when I was right.', 'या जब मैं सही होती थी।', 'किंवा मी बरोबर असले की.'], { stay: 1, gap: 0.9 });
    m.walk(...m8At(1.6, -5.2), { sp: 0.8 });
    GRJ.set({ bed: 1 }, true);
    S.sfx('door', ['a door that has not been opened for a while', 'एक दरवाज़ा जो काफ़ी दिन से नहीं खुला', 'बरेच दिवस न उघडलेलं दार']);
    yield* S.dip(() => {
      const [x, z] = m8At(4.95, -10.0);
      r.put(x, z, GRJ.yaw - 2.6);
      r.look = G(4.3, 0.6, -11);
      S.cut(S.wide(G(6.6, 1.62, -9.7), G(4.75, 1.02, -10.75), { p2: G(6.4, 1.55, -9.8), d: 8, fov: 54, see: [], name: 'the cot' }));
    });
    yield 2.0;
    yield* S.say('raghu', ['He must have worked late very often.', 'बहुत देर तक काम करते होंगे।', 'फार वेळा उशिरापर्यंत काम करत असणार.'], {
      stay: 1,
      vo: 1,
      gap: 1.6,
    });
  },
  end(S, c) {
    GRJ.set({ bed: 1, sh0: 1, sh1: 1 });
    m8Clean();
    const [x, z] = m8At(4.6, -7.6);
    placePlayer(x, z, GRJ.yaw);
    if (S) S.yaw = GRJ.yaw;
  },
  again: () => M8.show(),
};
M8.show = () => {
  const c = {
    show: 1,
    A: {},
    safe: new Set(),
    awake: new Set(['gawde', 'baban', 'sir', 'neighbour']),
    said: new Set(),
    spoilt: new Set(),
    deaf: new Set(),
    wet: {},
    stand: 0,
  };
  if (M8.c) m8Clean();
  M8.c = c;
  return c;
};
{
  const f = CINE.reelStep;
  CINE.reelStep = function () {
    const R = this.reel;
    f.call(this);
    if (R && !this.reel && M8.c && M8.c.show) m8Clean();
  };
}
HOOK.load.push(() => {
  M8.paper = A1B.sheet('order', 0.21, 0.297);
  /* she appears twice in one morning: once for the lens, once with the telephone across the lane */ if (CAST.kavya && !CAST.kavya2)
    CAST.kavya2 = Object.assign({}, CAST.kavya);
});

/* ============================================================ the mission ============================================================ */
campaign({
  id: 'M08',
  title: 'Notice of Demolition',
  dev: 'पाडण्याची नोटीस',
  act: 'Act I',
  brief: 'Ten past six, rain, and a digger in the lane. Twelve days early.',
  at: () => m8At(1.0, 2.8),
  medal: ['Nobody is struck', () => !MIS.x.hit],
  medal2: ['Everything stays dry', () => !MIS.x.wet && (MIS.x.safe || []).length > 4],
  films: ['M08_open', 'M08_men', 'M08_tiffin', 'M08_end'],
  faces: ['shinde', 'savita', 'kavya', 'dagdu', 'tai', 'gawde', 'sir', 'neighbour'],
  told: [
    'The order said my father had been heard on the 11th and agreed. On the 11th we carried him. The digger broke down out of courtesy, and Aai gave me the key to the room where he slept when she was right.',
    'आदेश में लिखा था कि बाबा को 11 तारीख़ को सुना गया और वो राज़ी थे। 11 को हम उन्हें कंधे पर ले गए थे। बुलडोज़र शराफ़त से ख़राब हो गया, और आई ने उस कमरे की चाबी दी जहाँ वो सोते थे जब आई सही होती थी।',
    'आदेशात लिहिलं होतं, बाबांचं म्हणणं 11 तारखेला ऐकलं आणि ते राजी होते. 11 ला आम्ही त्यांना खांदा दिला होता. बुलडोझर सौजन्याने बिघडला, आणि आईने त्या खोलीची किल्ली दिली, जिथे ती बरोबर असली की ते झोपायचे.',
  ],
  *run() {
    const k = MIS.take();
    m8Clean();
    A1B.begin(k);
    const c = (M8.c = {
        A: {},
        safe: new Set(MIS.x.safe || []),
        awake: new Set(MIS.x.awake || []),
        deaf: new Set(),
        said: new Set(),
        spoilt: new Set(),
        wet: {},
        stand: 0,
        gust: 0.8,
      }),
      bad = w => ({ fail: w });
    MIS.quiet();
    campDay(8);
    ACTI.sky(0.9, [6.16, 6.2, 6.4, 6.7][k] ?? 6.7);
    GRJ.set({ power: 1, rustom: 0, sh0: 1, sh1: 1 });
    if (k < 1) {
      yield* film('M08_open', c);
      MIS.cp(1);
    } else if (k === 1) SCN.M08_open.end(null, c);
    if (k < 2) {
      const e = yield* m8Carry(c);
      if (e) return bad(e);
      yield* film('M08_men', c);
      MIS.cp(2);
    } else {
      SCN.M08_men.end(null, c);
      m8Tarp(true);
      c.put = 1;
      for (const id of c.awake) c.A[id] = c.A[id] || standIn(id, ...m8At(-2, 2), GRJ.yaw);
      m8Line(c);
    }
    if (k < 3) {
      const e = yield* m8Bucket(c);
      if (e) return bad(e);
      MIS.cp(3);
    }
    yield* m8Order(c);
    yield* film('M08_tiffin', c);
    CANON.know('heard', 'order');
    CANON.know('heard', 'card');
    CANON.know('heard', 'constable');
    yield* film('M08_end', c);
    CANON.add('trust.workshop', 6, 'stood before the digger');
    if (!MIS.x.hit) CANON.add('savita', 4, 'nobody was struck');
    CANON.add('neha', 2, 'Constable Shinde wrote it down');
    CANON.biz('garage', { bed: 1 });
    ACTI.sky(0, 11.7);
    GRJ.set({ rustom: 1 });
    return MIS.pay(0) || 0;
  },
});
storyWords(`Aai’s trunk|आई का ट्रंक|आईची ट्रंक
Sewing machine|सिलाई मशीन|शिलाई मशीन
Kavya’s books|काव्या की किताबें|काव्याची पुस्तकं
Box of receipts|रसीदों का डिब्बा|पावत्यांचा खोका
Tulsi|तुलसी|तुळस
Tea for two|दो चाय|दोन चहा
Bring five things under the blue sheet|पाँच चीज़ें नीली ताड़पत्री के नीचे ले जाएँ|पाच वस्तू निळ्या ताडपत्रीखाली न्या
Pick up {act}, put down {drop}. Cross the lane when the rain takes breath|उठाएँ {act}, रखें {drop}। जब बारिश साँस ले तब गली पार करें|उचला {act}, ठेवा {drop}. पाऊस दम घेतो तेव्हा गल्ली ओलांडा
Dry|सूखी जगह|कोरडी जागा
Door|दरवाज़ा|दार
Day labourers|दिहाड़ी मज़दूर|रोजंदारी मजूर
Constable Shinde|हवलदार शिंदे|हवालदार शिंदे
Give them the tea|उन्हें चाय दें|त्यांना चहा द्या
Show me the order|आदेश दिखाइए|आदेश दाखवा
Talk to Constable Shinde|हवलदार शिंदे से बात करें|हवालदार शिंदेंशी बोला
The bucket! Stand in its way|बाल्टी! उसके रास्ते में खड़े हों|बादली! तिच्या वाटेत उभे राहा
Two labourers without tea, a constable with a paper|दो मज़दूर बिना चाय के, एक हवलदार काग़ज़ के साथ|दोन मजूर चहाविना, एक हवालदार कागदासह
Ask Constable Shinde for the order|हवलदार शिंदे से आदेश माँगें|हवालदार शिंदेंकडे आदेश मागा
Stand in the way, or wake more neighbours|रास्ते में खड़े हों, या और पड़ोसियों को जगाएँ|वाटेत उभे राहा, किंवा आणखी शेजाऱ्यांना उठवा
One of these lines cannot be true|इनमें से एक लाइन सच नहीं हो सकती|यातली एक ओळ खरी असू शकत नाही
Who can prove where he was on the 11th? Look under his photograph  {act}|11 तारीख़ को वो कहाँ थे, कौन साबित करेगा? उनकी तस्वीर के नीचे देखें  {act}|11 तारखेला ते कुठे होते, कोण सिद्ध करेल? त्यांच्या फोटोखाली बघा  {act}
Take the card|कार्ड लें|कार्ड घ्या
His photograph|उनकी तस्वीर|त्यांचा फोटो
Take the card to Constable Shinde|कार्ड हवलदार शिंदे के पास ले जाएँ|कार्ड हवालदार शिंदेंकडे न्या
You struck a policeman. Now the order counts|आपने पुलिस वाले पर हाथ उठाया। अब आदेश ही चलेगा|तुम्ही पोलिसावर हात उचललात. आता आदेशच चालणार
You struck a man who only wanted his day’s pay|आपने उसे मारा जो बस अपनी दिहाड़ी चाहता था|ज्याला फक्त त्याचा रोज हवा होता, त्याला तुम्ही मारलंत
The first blow has fallen. The gallery is gone|पहली चोट पड़ गई। बरामदा गया|पहिला घाव बसला. गॅलरी गेली
Ten past six, rain, and a digger in the lane. Twelve days early.|छह बजकर दस, बारिश, और गली में बुलडोज़र। बारह दिन पहले।|सहा वाजून दहा, पाऊस, आणि गल्लीत बुलडोझर. बारा दिवस आधी.
Nobody is struck|किसी पर हाथ न उठे|कोणावरही हात उगारला जाऊ नये
Everything stays dry|सब कुछ सूखा रहे|सगळं कोरडं राहावं
Start: Notice of Demolition|शुरू करें: गिराने का आदेश|सुरू करा: पाडण्याचा आदेश`);
