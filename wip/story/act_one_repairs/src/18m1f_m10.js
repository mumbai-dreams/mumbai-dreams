/* ============================================================
   18m1f  M10 "OLD FRIENDS, NEW DEBTS": two offers on the same morning, and only one of them can be taken. Fifteen thousand for a night with forty boxes of "waste paper",
          or three hundred and lunch for a wardrobe on a handcart. Both ways are whole, both leave a paper in his hands, both lead to a very polite gentleman who praises everything in the garage but one thing
          MIS.x.way = 'sultan' | 'local' for this round; the first answer ever given is kept in the canon: CANON.picked('m10.job')
   ============================================================ */
const M10 = { c: null };
const m10At = (u, v) => GRJ.w(u, v),
  m10P = (u, y, v) => GRJ.p(u, y, v);
/* the front of the nearest house: [x, z, the way it looks, how far] */
const m10Wall = (x, z) => {
  let b = null,
    d = 1e9;
  for (let k = 0; k < MAP.nb; k++) {
    if (Math.abs(MAP.bx[k] - x) + Math.abs(MAP.bz[k] - z) > 60) continue;
    const B = bInfo(k),
      s = Math.sin(B.yaw),
      c = Math.cos(B.yaw),
      dx = x - B.x,
      dz = z - B.z,
      l = clamp(dx * c - dz * s, -B.w / 2 + 1.2, B.w / 2 - 1.2),
      fx = B.x + (s * B.d) / 2 + l * c,
      fz = B.z + (c * B.d) / 2 - l * s,
      e = hyp(fx - x, fz - z);
    if (e < d) {
      d = e;
      b = [fx + s * 0.06, fz + c * 0.06, B.yaw, e];
    }
  }
  return b && d < 14 ? b : [x, z, 0, 99];
};
const M10AT = () =>
  M10.at ||
  (M10.at = (() => {
    const sp = (x, z) => {
        const s = roadSpot(x, z, 50, 5);
        return { x: s.x, z: s.z, yaw: s.yaw, F: spotAt(s.x, s.z, s.yaw) };
      },
      ward = sp(372, -1217),
      cold = sp(1290, -1590),
      flat = sp(112, -1246),
      sis = sp(130, -1500);
    for (const q of [ward, cold, flat, sis]) q.wall = m10Wall(...q.F(4.5, 0));
    return { ward, cold, flat, sis };
  })());

/* ============================================================ things: boxes, a wardrobe with a parrot, a door that breathes cold ============================================================ */
const M10B = { w: 0.335, h: 0.285, d: 0.41 };
HOOK.load.push(() => {
  const pl = K.plain,
    mt = K.metal,
    wd = K.timber ?? K.wood,
    mesh = (g, mat) => {
      const m = new THREE.Mesh(g, mat || MAT.kit);
      m.castShadow = m.receiveShadow = true;
      m.visible = false;
      m.frustumCulled = false;
      m.layers.set(LAYER_DYN);
      scene.add(m);
      return m;
    },
    kit = (n, f) => {
      const g = new GB(n);
      g.at(0, 0, 0, 0);
      f(g);
      return g.geo();
    };
  /* forty boxes in a row of layers; the first n of them are shown. Cardboard and label are two meshes with the same order */
  const { w, h, d } = M10B,
    one = (g, x, y, z, r) => {
      g.push();
      g.mtx(new M4().makeRotationY(r).setPosition(x, y, z));
      g.mat(K.carton ?? pl, 0xd2a56a, 0.8);
      if (g.boxUV && typeof BOXC !== 'undefined')
        g.boxUV(-w / 2, 0, -d / 2, w / 2, h, d / 2, { f: BOXC.plain, b: BOXC.plain, l: BOXC.plain, r: BOXC.plain, d: BOXC.plain });
      else g.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, '');
      g.mat(pl, 0x8a6a3e, 0.9);
      g.box(-w / 2 - 0.001, h * 0.97, -0.022, w / 2 + 0.001, h + 0.002, 0.022, '');
      g.mtx(null);
      g.pop();
    };
  const lab = (L, side) => {
    const [cx, cy, cw, ch] = A1B.cell.box,
      P = [],
      U = [],
      N = [],
      I = [];
    for (const [x, y, z, r] of L)
      for (const s of side) {
        const a = r + (s > 0 ? 0 : PI),
          c = Math.cos(a),
          q = Math.sin(a),
          b = P.length / 3,
          zz = d / 2 + 0.0015,
          hw = w * 0.4,
          y0 = y + h * 0.12,
          y1 = y + h * 0.86;
        for (const [lx, ly] of [
          [-hw, y0],
          [hw, y0],
          [hw, y1],
          [-hw, y1],
        ]) {
          P.push(x + lx * c + zz * q, ly, z - lx * q + zz * c);
          N.push(q, 0, c);
          U.push((cx + 2 + ((lx / hw + 1) / 2) * (cw - 4)) / 1024, 1 - (cy + 2 + (ly === y0 ? 1 : 0) * (ch - 4)) / 1024);
        }
        I.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    return g;
  };
  const set = (L, side) => ({
    n: L.length,
    a: mesh(
      kit(L.length * 260, g => {
        for (const q of L) one(g, ...q);
      }),
    ),
    b: mesh(lab(L, side), A1B.paperMat),
    show(n) {
      const k = clamp(n | 0, 0, this.n);
      for (const m of [this.a, this.b]) {
        m.visible = k > 0;
        m.geometry.setDrawRange(0, ((m.geometry.index ? m.geometry.index.count : 0) / this.n) * k);
      }
    },
  });
  const R = RNG(40),
    pile = [],
    bed = [];
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 4; x++)
      for (let z = 0; z < 2; z++)
        pile.push([(x - 1.5) * (w + 0.03) + R.r(-0.01, 0.01), y * (h + 0.003), (z - 0.5) * (d + 0.03), R.r(-0.05, 0.05)]);
  for (let y = 0; y < 2; y++)
    for (let z = 0; z < 5; z++)
      for (let x = 0; x < 4; x++) bed.push([(x - 1.5) * (w + 0.012), 0.645 + y * (h + 0.003), -1.62 + z * (d + 0.006), R.r(-0.02, 0.02)]);
  M10.pile = set(pile, [1]);
  M10.bed = set(bed, [-1]);
  M10.fly = Array.from({ length: 5 }, () => set([[0, -h / 2, 0, 0]], [1, -1]));
  /* the wardrobe on its back, teak, two mirrors looking at the sky, a chair, a bundle, and a cage whose door stands open. Origin: the middle of its underside */
  M10.load = mesh(
    kit(9000, g => {
      g.mat(wd, 0x6e3f22, 0.32);
      g.box(-0.5, 0, -0.98, 0.5, 0.46, 0.98);
      g.mat(wd, 0x5a3018, 0.3);
      for (const z of [-0.98, 0.9]) g.box(-0.53, -0.01, z, 0.53, 0.49, z + 0.08);
      for (const x of [-0.505, 0.455]) g.box(x, 0.46, -0.88, x + 0.05, 0.485, 0.9);
      g.box(-0.03, 0.46, -0.88, 0.03, 0.488, 0.9);
      g.mat(mt, 0xc9d6de, 0.04, 1);
      for (const s of [-1, 1]) g.box(s * 0.24 - 0.16, 0.461, -0.3, s * 0.24 + 0.16, 0.468, 0.78);
      g.mat(K.brass ?? mt, 0xb98b36, 0.3, 0.9);
      for (const s of [-1, 1]) {
        g.ball(s * 0.06, 0.492, -0.42, 0.014, 0.012, 8, 4);
        g.lathe(
          s * 0.06,
          -0.52,
          [
            [0.001, 0.49],
            [0.016, 0.49],
            [0.012, 0.496],
            [0.001, 0.497],
          ],
          10,
        );
      }
      g.mat(wd, 0x7a4a2a, 0.35);
      g.box(-0.44, 0.462, -0.86, 0.44, 0.474, -0.5, '');
      /* two ropes round it all */ g.mat(K.jute ?? pl, 0xb08a4a, 0.95);
      for (const z of [-0.66, 0.52]) {
        g.tube(
          [
            [-0.515, -0.02, z],
            [-0.515, 0.47, z],
            [-0.3, 0.5, z],
            [0.3, 0.5, z],
            [0.515, 0.47, z],
            [0.515, -0.02, z],
          ],
          0.009,
          6,
        );
      }
      /* a bundle in a bed sheet, a chair with its legs up */ g.mat(K.cotton ?? pl, 0x7a3f6a, 0.9);
      g.ball(-0.22, 0.6, 0.7, 0.22, 0.15, 12, 8);
      g.mat(K.cotton ?? pl, 0xe0c060, 0.9);
      g.tube(
        [
          [-0.3, 0.74, 0.7],
          [-0.22, 0.78, 0.7],
          [-0.14, 0.74, 0.7],
        ],
        0.02,
        6,
      );
      g.mat(wd, 0x8a5a30, 0.4);
      g.box(0.08, 0.5, 0.56, 0.44, 0.53, 0.92, '');
      for (const [x, z] of [
        [0.1, 0.58],
        [0.42, 0.58],
        [0.1, 0.9],
        [0.42, 0.9],
      ])
        g.tube(
          [
            [x, 0.53, z],
            [x + (x > 0.2 ? 0.02 : -0.02), 0.92, z],
          ],
          0.014,
          6,
        );
      /* the cage and who lives in it */ const cx = 0.26,
        cz = -0.72,
        y0 = 0.49;
      g.mat(K.brass ?? mt, 0xb98b36, 0.3, 0.9);
      g.lathe(
        cx,
        cz,
        [
          [0.001, y0],
          [0.125, y0],
          [0.13, y0 + 0.03],
          [0.12, y0 + 0.03],
          [0.001, y0 + 0.01],
        ],
        18,
      );
      for (let i = 0; i < 14; i++) {
        if (i === 3 || i === 4) continue;
        const a = (i / 14) * TAU;
        g.tube(
          [
            [cx + Math.sin(a) * 0.122, y0 + 0.02, cz + Math.cos(a) * 0.122],
            [cx + Math.sin(a) * 0.122, y0 + 0.24, cz + Math.cos(a) * 0.122],
            [cx + Math.sin(a) * 0.07, y0 + 0.32, cz + Math.cos(a) * 0.07],
            [cx, y0 + 0.35, cz],
          ],
          0.0022,
          4,
        );
      }
      g.lathe(
        cx,
        cz,
        [
          [0.12, y0 + 0.165],
          [0.124, y0 + 0.168],
          [0.12, y0 + 0.172],
        ],
        18,
      );
      g.tube(
        [
          [cx, y0 + 0.35, cz],
          [cx + 0.02, y0 + 0.39, cz],
          [cx, y0 + 0.41, cz],
          [cx - 0.02, y0 + 0.39, cz],
        ],
        0.003,
        5,
      );
      g.mat(wd, 0x8a6a4a, 0.6);
      g.tube(
        [
          [cx - 0.1, y0 + 0.11, cz],
          [cx + 0.1, y0 + 0.11, cz],
        ],
        0.005,
        5,
      );
      g.mat(pl, 0x4f9a3a, 0.6);
      g.ball(cx, y0 + 0.165, cz, 0.03, 0.046, 10, 7);
      g.ball(cx, y0 + 0.22, cz + 0.01, 0.023, 0.022, 9, 6);
      g.tube(
        [
          [cx, y0 + 0.14, cz - 0.018],
          [cx, y0 + 0.06, cz - 0.055],
          [cx, y0 + 0.02, cz - 0.075],
        ],
        0.01,
        5,
      );
      g.mat(pl, 0xc8382c, 0.4);
      g.ball(cx, y0 + 0.217, cz + 0.034, 0.008, 0.01, 6, 4);
      g.mat(pl, 0xd8566a, 0.6);
      g.lathe(
        cx,
        cz + 0.006,
        [
          [0.021, y0 + 0.198],
          [0.025, y0 + 0.203],
          [0.021, y0 + 0.208],
        ],
        10,
      );
      g.mat(pl, 0x14100c, 0.3);
      for (const s of [-1, 1]) g.ball(cx + s * 0.018, y0 + 0.226, cz + 0.02, 0.0036, 0.0036, 5, 3);
    }),
  );
  M10.drawer = mesh(
    kit(1200, g => {
      g.mat(wd, 0x7a4a2a, 0.4);
      g.box(-0.4, 0, -0.22, 0.4, 0.012, 0.22, '');
      g.box(-0.4, 0, -0.22, -0.385, 0.13, 0.22);
      g.box(0.385, 0, -0.22, 0.4, 0.13, 0.22);
      g.box(-0.4, 0, -0.22, 0.4, 0.13, -0.205);
      g.mat(wd, 0x6e3f22, 0.32);
      g.box(-0.42, -0.02, 0.205, 0.42, 0.16, 0.225);
      g.mat(mt, 0xc9ced1, 0.2, 0.95);
      for (let i = 0; i < 7; i++) {
        const x = 0.06 + i * 0.042;
        g.tube(
          [
            [x, 0.02, 0.15],
            [x, 0.022, 0.02],
          ],
          0.0035,
          5,
        );
        g.ball(x, 0.022, -0.015, 0.013, 0.004, 8, 4);
      }
      g.mat(K.brass ?? mt, 0xb98b36, 0.3, 0.9);
      g.ball(0, 0.07, 0.236, 0.016, 0.014, 8, 5);
    }),
  );
  /* the rope between a bus and a cart: one metre along z, stretched to fit */ M10.rope = mesh(
    kit(300, g => {
      g.mat(K.jute ?? pl, 0xb08a4a, 0.95);
      g.tube(
        [
          [0, 0, 0],
          [0, -0.02, 0.5],
          [0, 0, 1],
        ],
        0.011,
        6,
      );
    }),
  );
  /* the cold store: the body of an old refrigerated lorry stands against the wall. A heavy leaf, strips of plastic with gaps between them, light behind everything, and at the height of a face a sheet that has gone blind */
  M10.gate = mesh(
    kit(4000, g => {
      const D = 1.15;
      g.mat(K.paint ?? pl, 0x8d9a98, 0.5, 0.3);
      g.box(-1.4, 0, 0, -1.3, 2.75, D);
      g.box(1.3, 0, 0, 1.4, 2.75, D);
      g.box(-1.4, 2.62, 0, 1.4, 2.75, D);
      for (let i = 0; i < 9; i++)
        for (const s of [-1, 1])
          g.box(s * 1.4 - (s > 0 ? 0 : 0.02), 0.05, 0.06 + i * 0.12, s * 1.4 + (s > 0 ? 0.02 : 0), 2.7, 0.11 + i * 0.12);
      g.mat(mt, 0x6f7a7c, 0.5, 0.5);
      g.box(-1.32, 0, D - 0.1, -1.1, 2.64, D + 0.03);
      g.box(1.1, 0, D - 0.1, 1.32, 2.64, D + 0.03);
      g.box(-1.32, 2.42, D - 0.1, 1.32, 2.66, D + 0.03);
      g.box(-1.32, 0, 0.02, 1.32, 0.1, D);
      g.mat(K.paint ?? pl, 0x4a6b70, 0.45, 0.3);
      g.push();
      g.mtx(new M4().makeRotationY(-1.9).setPosition(1.3, 0, D + 0.02));
      g.box(0, 0.04, -0.1, 2.16, 2.44, 0.02);
      g.mat(mt, 0xb4b8bb, 0.3, 0.9);
      g.box(1.95, 1.0, 0.02, 2.05, 1.3, 0.06);
      g.tube(
        [
          [2.0, 1.05, 0.08],
          [2.0, 1.25, 0.08],
        ],
        0.016,
        7,
      );
      g.mtx(null);
      g.pop();
      g.mat(pl, 0xdfeef4, 0.4, 0, 1.5);
      g.quad([-1.29, 0.1, 0.03], [1.29, 0.1, 0.03], [1.29, 2.6, 0.03], [-1.29, 2.6, 0.03]);
      g.mat(pl, 0xe4f0f3, 0.3, 0, 0.3);
      g.quad([-1.1, 1.36, D - 0.05], [1.1, 1.36, D - 0.05], [1.1, 2.44, D - 0.05], [-1.1, 2.44, D - 0.05]);
      const R = RNG(5);
      for (let i = 0; i < 11; i++) {
        if (i === 5) continue;
        const x = -1.09 + i * 0.2,
          k = R.r(-0.03, 0.03),
          y0 = 0.14 + R() * 0.08;
        g.quad([x, y0, D - 0.04 + k], [x + 0.135, y0, D - 0.035 + k], [x + 0.135, 1.4, D - 0.04], [x, 1.4, D - 0.04]);
      }
    }),
  );
  /* the back door of the ward office: a bulb over two steps */ M10.back = mesh(
    kit(900, g => {
      g.mat(wd, 0x5a6a52, 0.5);
      g.box(-0.55, 0.3, -0.05, 0.55, 2.35, 0.03);
      g.mat(pl, 0x0c0d0e, 0.9);
      g.box(-0.47, 0.32, 0.031, 0.47, 2.27, 0.034, 'f');
      g.mat(K.stone ?? pl, 0x8a857a, 0.8);
      g.box(-0.8, 0, 0, 0.8, 0.15, 0.62);
      g.box(-0.7, 0.15, 0, 0.7, 0.3, 0.32);
      g.mat(mt, 0x3a3630, 0.5, 0.6);
      g.tube(
        [
          [0, 2.62, 0],
          [0, 2.7, 0.22],
          [0, 2.6, 0.3],
        ],
        0.012,
        6,
      );
      g.mat(pl, 0xffe2a8, 0.2, 0, 2.4);
      g.ball(0, 2.56, 0.3, 0.045, 0.055, 10, 7);
    }),
  );
  /* papers of this day: what falls out of a split box, sixty years of rent, his card, the ring that a glass leaves on a book */
  M10.sheet = A1B.ink(0.21, 0.297, 560, 792);
  M10.line = A1B.ink(0.37, 0.4, 740, 800);
  M10.page = A1B.ink(0.207, 0.292, 621, 876);
  M10.dust = A1B.sheet('dust', 0.92, 0.31, { deep: 1 });
  M10.dust.layers.set(LAYER_DYN);
  const f = () => {
    M10.sheet.draw(m10Roll);
    M10.line.draw(m10Rent);
    m10Page(0);
  };
  f();
  M10.li = SUBS.li;
  M10.paint = f;
  if (typeof handFont === 'function') handFont(f);
  if (!CAST.priest10) CAST.priest10 = CAST.sir;
});
/* a page of the roll: one house, fourteen rooms, everybody by name */
function m10Roll(g, w, h) {
  const P = CASEBOARD.pen,
    R = RNG(71),
    i = SUBS.li || 0,
    dev = i > 0;
  P.paper(g, w, h, '#e2d3a8', R, { fold: [[0, 0.5]] });
  P.put(
    g,
    m9V('ASSESSMENT ROLL  1971', 'कर निर्धारण सूची  1971', 'कर आकारणी यादी  1971'),
    w / 2,
    60,
    dev ? P.F.head(38) : P.F.type(33, 1),
    '#1c1a16',
    'center',
    w - 50,
  );
  P.put(
    g,
    m9V('Ward C  ·  Chandan Lane', 'वार्ड सी  ·  चंदन गली', 'विभाग सी  ·  चंदन गल्ली'),
    w / 2,
    98,
    P.F.sans(26, 600),
    '#4a463e',
    'center',
  );
  P.rule(g, 28, 114, w - 56, '#1c1a16', 3);
  P.put(g, m9V('Meher Mansion', 'मेहर मैंशन', 'मेहर मॅन्शन'), 34, 156, P.F.hand(38, 1), '#23303c');
  const N = [
    ['1', ['D. Mistry', 'डी. मिस्त्री', 'डी. मिस्त्री'], 4],
    ['2', ['Y. Shaikh', 'वाई. शेख़', 'वाय. शेख'], 6],
    ['3', ['A. Lobo', 'ए. लोबो', 'ए. लोबो'], 5],
    ['4', ['R. Solanki', 'आर. सोलंकी', 'आर. सोळंकी'], 3],
    ['5', ['K. Iyer', 'के. अय्यर', 'के. अय्यर'], 2],
    ['6', ['S. Kaur', 'एस. कौर', 'एस. कौर'], 4],
    ['7', ['P. Mhatre', 'पी. म्हात्रे', 'पी. म्हात्रे'], 5],
    ['8', ['H. Ansari', 'एच. अंसारी', 'एच. अन्सारी'], 3],
    ['9', ['V. Pednekar', 'वी. पेडणेकर', 'व्ही. पेडणेकर'], 4],
  ];
  let y = 204;
  for (const [n, t, k] of N) {
    P.put(g, n, 58, y, P.F.type(26), '#1c1a16', 'right');
    P.put(g, m9V(...t), 84, y, P.F.hand(31), '#23303c');
    P.put(g, String(k), w - 70, y, P.F.hand(31), '#23303c', 'center');
    P.rule(g, 30, y + 11, w - 60, 'rgba(60,50,30,.35)', 1.2);
    y += 46;
  }
  P.put(g, '...', 84, y - 6, P.F.type(30), '#1c1a16');
  P.put(g, m9V('14 rooms, 41 persons', '14 कमरे, 41 लोग', '14 खोल्या, 41 माणसं'), 34, h - 96, P.F.hand(36, 1), '#23303c');
  P.stamp(g, w - 100, h - 110, 58, -0.25, '#5b2f8a', m9V('WARD C', 'वार्ड सी', 'विभाग सी'), '1971');
  P.thumb(g, 60, h - 40, 44, 0.5, 0.3);
}
/* the lining of a drawer */
function m10Rent(g, w, h) {
  const P = CASEBOARD.pen,
    R = RNG(64),
    i = SUBS.li || 0;
  g.fillStyle = '#c9b27c';
  g.fillRect(0, 0, w, h);
  const M = [
    ['January', 'जनवरी', 'जानेवारी'],
    ['February', 'फ़रवरी', 'फेब्रुवारी'],
    ['March', 'मार्च', 'मार्च'],
    ['April', 'अप्रैल', 'एप्रिल'],
    ['May', 'मई', 'मे'],
    ['June', 'जून', 'जून'],
  ];
  let n = 0;
  for (let y = -20; y < h; y += 176)
    for (let x = -30 - (((y / 176) | 0) % 2) * 90; x < w; x += 262) {
      g.save();
      g.translate(x + R.r(-9, 9), y + R.r(-8, 8));
      g.rotate(R.r(-0.05, 0.05));
      g.fillStyle = 'rgba(40,24,8,.28)';
      g.fillRect(5, 7, 270, 190);
      g.beginPath();
      g.rect(0, 0, 270, 190);
      g.clip();
      P.paper(g, 270, 190, ['#efe2be', '#e4d2a4', '#e9d8b0', '#dccb98'][n % 4], R);
      P.put(g, m9V('RENT RECEIPT', 'किराया रसीद', 'भाडे पावती'), 135, 38, P.F.sans(25, 700), '#5a2a1a', 'center', 240);
      P.put(g, m9V('Meher Mansion, room 3', 'मेहर मैंशन, कमरा 3', 'मेहर मॅन्शन, खोली 3'), 16, 76, P.F.hand(24), '#23303c', 'left', 240);
      P.put(
        g,
        m9V(...M[n % 6]) + ' ' + (1964 + ((n / 3) | 0) * 4) + '     ₹ ' + (11 + ((n / 3) | 0) * 7),
        16,
        110,
        P.F.hand(24),
        '#23303c',
        'left',
        240,
      );
      P.stamp(g, 214, 142, 32, R.r(-0.4, 0.4), '#8c2a4a', m9V('PAID', 'प्राप्त', 'मिळाले'), '');
      g.restore();
      n++;
    }
}
/* the open ledger: its right page with the last two lines, and round the very last one the ring of a wet glass */
function m10Page(wet) {
  M10.wet = wet;
  M10.page.draw((g, w, h) => {
    const P = CASEBOARD.pen,
      R = RNG(8),
      dev = (SUBS.li || 0) > 0,
      F = s => P.F.hand(dev ? s * 0.92 : s);
    P.paper(g, w, h, '#efe6c8', R);
    for (let y = 66; y < h - 20; y += 52) P.rule(g, 18, y, w - 36, 'rgba(70,110,160,.34)', 1.6);
    g.strokeStyle = 'rgba(190,50,40,.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(74, 0);
    g.lineTo(74, h);
    g.stroke();
    const s = CANON.line('site'),
      l = CANON.line('last');
    P.write(g, m9V(...s.who), 92, 106, w - 190, 52, F(34), P.INK.baba, { seed: 3 });
    P.write(g, m9V(...s.work), 92, 210, w - 200, 52, F(32), P.INK.baba, { seed: 4 });
    P.put(g, '₹ ' + s.sum, w - 30, 210, F(34), P.INK.baba, 'right');
    P.write(g, m9V(...s.note), 92, 262, w - 130, 52, F(32), P.INK.baba, { seed: 5 });
    P.write(g, m9V(...l.home), 92, 418, w - 130, 52, F(32), P.INK.baba, { seed: 6 });
    g.strokeStyle = 'rgba(176,32,24,.85)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(88, 404);
    g.bezierCurveTo(180, 396, 320, 412, w - 70, 402);
    g.stroke();
    P.write(g, m9V(...l.note), 150, 560, 330, 52, P.F.hand(dev ? 34 : 37, 1), P.INK.baba, { seed: 12 });
    if (!wet) return;
    const x = 312,
      y = 578;
    g.fillStyle = 'rgba(96,54,18,.15)';
    g.beginPath();
    g.arc(x, y, 168, 0, 6.29);
    g.fill();
    for (let k = 0; k < 16; k++) {
      g.strokeStyle = `rgba(92,48,14,${(0.1 + R() * 0.34).toFixed(3)})`;
      g.lineWidth = 3 + R() * 10;
      const a = R() * 6.28;
      g.beginPath();
      g.ellipse(x + R() * 5, y + R() * 5, 168 + R() * 9, 165 + R() * 9, 0, a, a + 3 + R() * 3);
      g.stroke();
    }
    g.fillStyle = 'rgba(255,248,230,.30)';
    g.beginPath();
    g.ellipse(x - 112, y - 124, 22, 8, -0.8, 0, 6.29);
    g.fill();
    g.fillStyle = 'rgba(92,48,14,.5)';
    g.beginPath();
    g.ellipse(x + 150, y + 152, 9, 13, 0.6, 0, 6.29);
    g.fill();
  });
}
/* boxes and wardrobe go where their vehicle goes */
const _m10a = new M4(),
  _m10b = new M4(),
  _m10c = new M4(),
  _m10q = new THREE.Quaternion(),
  _m10e = new THREE.Euler(),
  _m10v = new V3(),
  _m10s = new V3(1, 1, 1);
const m10Fix = (m, v, x, y, z, roll = 0) => {
  _m10a.compose(_m10v.set(v.x, v.y ?? v.y0, v.z), _m10q.setFromEuler(_m10e.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ')), _m10s);
  _m10b.makeRotationZ(roll).setPosition(x, y, z);
  m.matrixAutoUpdate = false;
  m.matrix.multiplyMatrices(_m10a, _m10b);
  m.matrixWorldNeedsUpdate = true;
};
HOOK.draw.push(dt => {
  const c = M10.c;
  if (!c || !M10.pile) return;
  const v = c.van;
  if (v && c.bed > 0) {
    M10.bed.show(c.bed);
    for (const m of [M10.bed.a, M10.bed.b]) m10Fix(m, v, 0, 0, 0);
  } else M10.bed.show(0);
  const k = c.cart;
  if (k && c.lift !== undefined) {
    const L = M10.load;
    L.visible = true;
    if (c.lift >= 1) m10Fix(L, k, 0, 0.81, -0.5, c.tilt || 0);
    else {
      const [x, z, yaw] = c.from,
        s = smooth(0, 1, c.lift),
        q = toWorld(k, 0, -0.5);
      L.matrixAutoUpdate = false;
      _m10c.makeRotationY(lerp(yaw, yaw + wrapA(k.yaw - yaw), s));
      _m10c.setPosition(lerp(x, q[0], s), lerp(CURB, (k.y0 || 0) + 0.81, Math.min(1, s * 1.6)) + 0.12 * Math.sin(s * PI), lerp(z, q[1], s));
      L.matrix.copy(_m10c);
      L.matrixWorldNeedsUpdate = true;
    }
  } else if (M10.load) M10.load.visible = false;
  /* what is in the air */ for (const f of c.air || []) {
    const S = M10.fly[f.i];
    if (!S) continue;
    f.t += dt;
    if (f.kind === 'fall') {
      if (f.y > f.g + 0.15) {
        f.vy -= 9.8 * dt;
        f.x += f.vx * dt;
        f.z += f.vz * dt;
        f.y = Math.max(f.g + 0.15, f.y + f.vy * dt);
        f.a += dt * 3;
        if (f.y <= f.g + 0.15) {
          SFX('crate');
          f.y = f.g + 0.145;
          f.a = Math.round(f.a / PI) * PI;
        }
      }
    }
    S.show(f.t > 40 ? 0 : 1);
    _m10c.makeRotationFromEuler(_m10e.set(f.a || 0, f.yaw || 0, 0, 'YXZ'));
    _m10c.setPosition(f.x, f.y, f.z);
    for (const m of [S.a, S.b]) {
      m.matrixAutoUpdate = false;
      m.matrix.copy(_m10c);
      m.matrixWorldNeedsUpdate = true;
    }
  }
  const b = c.bus,
    r = M10.rope;
  if (r) {
    r.visible = !!(b && c.tied && k);
    if (r.visible) {
      const p = toWorld(b, 0, -b.S.hl + 0.05),
        q = toWorld(k, 0, k.S.hl - 0.1),
        a = [p[0], 0.78, p[1]],
        e = [q[0], 0.86, q[1]],
        l = Math.hypot(e[0] - a[0], e[1] - a[1], e[2] - a[2]) || 1;
      r.matrixAutoUpdate = false;
      r.matrix.compose(
        _m10v.set(...a),
        _m10q.setFromUnitVectors(new V3(0, 0, 1), new V3((e[0] - a[0]) / l, (e[1] - a[1]) / l, (e[2] - a[2]) / l)),
        new V3(1, 1, l),
      );
      r.matrixWorldNeedsUpdate = true;
    }
  }
  if (M10.li !== SUBS.li && M10.paint) {
    M10.li = SUBS.li;
    M10.paint();
  }
});
const m10Fall = (c, x, y, z, vx, vz) => {
  const i = (c.fi = (((c.fi ?? 0) + 1) % 4) + 1),
    L = c.air || (c.air = []);
  c.air = L.filter(f => f.i !== i);
  c.air.push({ i, kind: 'fall', x, y, z, vx, vz, vy: 1.2, a: 0, yaw: fxr() * 6, t: 0, g: Math.max(0, groundAt(x, z, 0.3)) });
  A1B.throw(x, y, z, 3, [vx * 0.3, vz * 0.3]);
};
function m10Clean() {
  const c = M10.c;
  if (!c) return;
  M10.c = null;
  CASEBOARD.ask = null;
  A1B.crew(0);
  for (const a of Object.values(c.A || {})) a.leave();
  for (const v of [c.van, c.cart, c.bus, c.dusty])
    if (v) {
      if (PL.on === v) exitVehicle(true);
      A1B.gone(v);
    }
  GRJ.free();
  A1B.up();
  if (M10.pile) {
    M10.pile.show(0);
    M10.bed.show(0);
    for (const f of M10.fly) f.show(0);
  }
  for (const m of [
    M10.load,
    M10.drawer,
    M10.rope,
    M10.gate,
    M10.back,
    M10.dust,
    M10.sheet && M10.sheet.m,
    M10.line && M10.line.m,
    M10.page && M10.page.m,
  ])
    if (m) m.visible = false;
}
TIDYUP.push(m10Clean);
const m10Put = (c, id, x, z, yaw) => {
    const A = c.A;
    if (A[id]) {
      A[id].put(x, z, yaw);
      A[id].look = null;
      return A[id];
    }
    const a = (A[id] = standIn(id, x, z, yaw));
    a.p.hp = 1e4;
    a.look = null;
    return a;
  },
  m10Off = (c, ...L) => {
    for (const id of L)
      if (c.A[id]) {
        c.A[id].leave();
        delete c.A[id];
      }
  };
const m10Hold = (v, ai = 'rocky') => {
  v.ai = ai;
  v.mind = q => {
    q.vx = q.vz = 0;
  };
  return v;
};

/* ============================================================ morning, two offers ============================================================ */
function m10Morning(c) {
  A1B.crew();
  A1B.clear(...m10At(0, 6), 20);
  m10Put(c, 'tai', ...m10At(-4.62, 0.92), GRJ.yaw);
  m10Put(c, 'imran', ...m10At(1.95, 2.7), GRJ.yaw + PI + 0.5);
  m10Put(c, 'philomena', ...m10At(3.65, 2.9), GRJ.yaw + PI - 0.5);
  m10Dusty(c);
  return c;
}
/* a customer's car that nobody has fetched since the rains began: white, and grey with dust. The bonnet is a slate */
function m10Dusty(c, on) {
  if (!c.dusty || !VEHS.includes(c.dusty)) {
    const [x, z] = m10At(-1.25, -2.9);
    c.dusty = m10Hold(
      newVeh('sedan', x, z, GRJ.yaw, { ai: 'parked', keep: true, noEnter: true, prop: 1, driver: null, lights: 0, paint: srgb('#c9c2ae') }),
    );
    c.dusty.y = c.dusty.y0 = CURB + 0.012;
    VEHS.push(c.dusty);
  }
  if (M10.dust) {
    const m = M10.dust,
      v = c.dusty;
    m.visible = !!on;
    const q = toWorld(v, 0, 1.36);
    m.position.set(q[0], v.y0 + 0.902, q[1]);
    m.rotation.set(-PI / 2 + 0.12, v.yaw, 0, 'YXZ');
  }
}
function* m10Choice(c) {
  const im = c.A.imran,
    ph = c.A.philomena;
  im.look = ph.look = 'me';
  UI.obj('Fifteen thousand, or three hundred and lunch');
  const i = yield* ANSWER(
    '',
    null,
    [
      ['The boxes. We need the money.', 'बक्से। पैसे चाहिए हमें।', 'खोकी. आपल्याला पैसे हवेत.'],
      ['The wardrobe. I have not had breakfast.', 'अलमारी। मैंने नाश्ता नहीं किया।', 'कपाट. मी नाश्ता केला नाही.'],
    ],
    { t: 1e4 },
  );
  UI.obj('');
  const way = i === 1 ? 'local' : 'sultan';
  if (way === 'sultan')
    yield* A1B.talk(
      [
        'philomena',
        [
          'Money is like a wardrobe, son. One never gets it out through the door again.',
          'पैसा अलमारी जैसा है, बेटा। एक बार अंदर आया, तो दरवाज़े से निकलता नहीं।',
          'पैसा कपाटासारखा असतो, बाळा. एकदा आत आला, की दारातून बाहेर निघत नाही.',
        ],
      ],
      [
        'imran',
        [
          'At eleven tonight. Wear something dark. And something warm.',
          'रात ग्यारह बजे। कुछ काला पहन। और कुछ गरम।',
          'रात्री अकराला. काहीतरी काळं घाल. आणि काहीतरी गरम.',
        ],
      ],
    );
  else
    yield* A1B.talk(
      [
        'imran',
        [
          'Fish curry. He leaves fifteen thousand lying there for fish curry.',
          'मच्छी करी। पंद्रह हज़ार छोड़ दिए, मच्छी करी के लिए।',
          'फिश करी. पंधरा हजार सोडले, फिश करीसाठी.',
        ],
      ],
      ['raghu', ['What is in the boxes?', 'बक्सों में क्या है?', 'खोक्यांत काय आहे?']],
      [
        'imran',
        [
          'Waste paper. ... I will take Salim. He never asks.',
          'रद्दी। ... मैं सलीम को ले जाता हूँ। वो पूछता नहीं।',
          'रद्दी. ... मी सलीमला नेतो. तो विचारत नाही.',
        ],
      ],
    );
  return way;
}

/* ============================================================ the fifteen thousand ============================================================ */
function m10Night(c, k) {
  const W = M10AT().ward,
    F = W.F;
  m10Off(c, 'tai', 'philomena', 'imran');
  if (c.dusty) {
    A1B.gone(c.dusty);
    c.dusty = null;
  }
  M10.dust.visible = false;
  if (!c.van || !VEHS.includes(c.van)) {
    c.van = A1B.bare(
      newVeh('mini', W.x, W.z, W.yaw, { ai: 'parked', keep: true, noEnter: true, driver: null, lights: 0, paint: srgb('#d9d4c4') }),
    );
    VEHS.push(c.van);
  }
  A1B.put(c.van, W.x, W.z, W.yaw);
  c.van.noEnter = true;
  c.van.lights = 0;
  A1B.clear(W.x, W.z, 13);
  c.pile = F(3.1, -1.35);
  const y = Math.max(0, groundAt(c.pile[0], c.pile[1], 0.4));
  for (const m of [M10.pile.a, M10.pile.b]) {
    m.matrixAutoUpdate = true;
    m.position.set(c.pile[0], y, c.pile[1]);
    m.rotation.y = W.yaw - PI / 2;
  }
  M10.pile.show(k ? 0 : 40);
  c.bed = k ? 40 : 0;
  if (W.wall[3] < 12) {
    M10.back.position.set(W.wall[0], Math.max(0, groundAt(...F(4, 0), 0.4)), W.wall[1]);
    M10.back.rotation.y = W.wall[2];
    M10.back.visible = true;
  }
  const im = m10Put(c, 'imran', ...F(2.35, -0.35), W.yaw - PI / 2 - 0.25);
  im.look = null;
  return c;
}
/* catching: Imran throws in time, the key when the box is there. Three rounds, each a little faster */
const M10HAU = [
    ['Hau!', 'हौ!', 'हौ!'],
    ['And!', 'और!', 'आणि!'],
    ['Next!', 'अगला!', 'पुढचं!'],
  ],
  M10DROP = [
    ['Not on the feet!', 'पैरों पे नहीं!', 'पायांवर नको!'],
    ['They pay for paper, brother, not for pulp!', 'वो काग़ज़ के पैसे देते हैं भाई, लुगदी के नहीं!', 'ते कागदाचे पैसे देतात भाऊ, लगद्याचे नाही!'],
    ['With your hands! Your hands!', 'हाथों से! हाथों से!', 'हातांनी! हातांनी!'],
  ];
function* m10Catch(c) {
  const v = c.van,
    im = c.A.imran,
    F = M10AT().ward.F,
    y0 = v.y0 + 0.645,
    me = toWorld(v, 0.12, -0.85);
  let n = 0,
    miss = 0;
  A1B.stay('stir', me[0], y0, me[1], v.yaw + PI / 2);
  MIS.view = () => {
    const p = toWorld(v, -2.5, -3.2),
      l = toWorld(v, 1.35, -0.65);
    return [[p[0], y0 + 2.05, p[1]], [l[0], y0 + 0.85, l[1]], 46];
  };
  const R = [
    [1, 1.9, 0.95],
    [17, 1.55, 0.86],
    [36, 1.28, 0.78],
  ];
  UI.hint('{act} when the box is in front of you');
  for (let r = 0; r < 3; r++) {
    n = R[r][0] - 1;
    M10.pile.show(40 - n);
    c.bed = n - (c.lost || 0);
    if (r) yield A1B.wait(0.7);
    for (let i = 0; i < 5; i++) {
      const T = R[r][2],
        split = r === 1 && i === 4,
        h0 = im.b,
        a = [h0.x, (h0.y || 0) + 1.35, h0.z],
        e = [me[0], y0 + 1.18, me[1]],
        f = { i: 0, kind: 'throw', x: a[0], y: a[1], z: a[2], a: 0, yaw: v.yaw + PI / 2, t: 0 };
      im.g('throw_');
      SUBS.cap(M10HAU[(n + i) % 3], 0.7);
      SFX('steps');
      M10.pile.show(40 - n - 1);
      c.air = (c.air || []).filter(q => q.i).concat(f);
      let t = 0,
        got = 0,
        was = true;
      c.thr = { t: 0, T };
      yield dt => {
        t += dt;
        c.thr.t = t;
        const u = t / T,
          k = Math.min(1.25, u);
        f.x = lerp(a[0], e[0], k);
        f.z = lerp(a[2], e[2], k);
        f.y = lerp(a[1], e[1], k) + 0.62 * 4 * k * (1 - k);
        f.a = -0.5 * k;
        const held = !!(KEY.KeyE || (PAD.on && PAD.b[btnOf('act')] > 0.5) || M10.press);
        if (held && !was) {
          if (u > 0.74 && u < 1.16) got = 1;
          else if (u > 0.35) got = -1;
        }
        was = held;
        UI.obj('Catch the boxes  ·  ' + (n + 1) + ' / 40');
        MIS.bar([sat(1 - Math.abs(1 - u) * 2.2), ['Now', 'अब', 'आत्ता'], u > 0.74 && u < 1.16]);
        return (got === 1 && u > 0.86) || u >= 1.22;
      };
      n++;
      c.air = c.air.filter(q => q !== f);
      M10.fly[0].show(0);
      if (got === 1) {
        PL.person.at = 0;
        SFX('crate');
        c.bed = n - (c.lost || 0);
        if (split) {
          yield* m10Split(c);
          A1B.stay('stir', me[0], y0, me[1], v.yaw + PI / 2);
          const q = v;
          MIS.view = () => {
            const p = toWorld(q, -2.5, -3.2),
              l = toWorld(q, 1.35, -0.65);
            return [[p[0], y0 + 2.05, p[1]], [l[0], y0 + 0.85, l[1]], 46];
          };
        }
      } else {
        miss++;
        c.lost = MIS.x.fell = (MIS.x.fell || 0) + 1;
        m10Fall(c, f.x, f.y, f.z, (e[0] - a[0]) * 0.5, (e[2] - a[2]) * 0.5);
        SUBS.show('imran', M10DROP[(miss - 1) % 3]);
        if (split) yield* m10Split(c);
        if (miss > 3) {
          A1B.up();
          MIS.bar();
          UI.obj('');
          return 'He pays for paper, not for pulp';
        }
        yield A1B.wait(0.5);
      }
      yield A1B.wait(Math.max(0.15, R[r][1] - T));
    }
    if (r < 2) {
      A1B.dark(() => {});
      yield A1B.wait(0.75);
    }
  }
  M10.pile.show(0);
  c.bed = 40 - (c.lost || 0);
  A1B.up();
  MIS.bar();
  UI.obj('');
  MIS.x.lost = c.lost || 0;
  return '';
}
/* one of them splits, and the waste paper has names */
function* m10Split(c) {
  const v = c.van,
    q = toWorld(v, 0.55, -0.75),
    y = v.y0 + 1.5;
  A1B.up();
  MIS.bar();
  UI.obj('');
  SFX('smash');
  A1B.throw(q[0], y, q[1], 9, [0.3, 0.3]);
  yield* film('M10_split', c);
  {
    const p = toWorld(v, 0.12, -0.85);
    A1B.stay('idle', p[0], v.y0 + 0.645, p[1], v.yaw + PI / 2);
    MIS.view = () => {
      const a = toWorld(v, -1.5, -2.2),
        b = toWorld(v, 0.5, -0.8);
      return [[a[0], y + 0.75, a[1]], [b[0], y - 0.15, b[1]], 38];
    };
  }
  const i = yield* ANSWER(
    '',
    null,
    [
      ['(Fold the sheet and keep it)', '(पन्ना मोड़ के रख लो)', '(कागद घडी करून ठेवा)'],
      ['(Put it back into the box)', '(वापस बक्से में डाल दो)', '(परत खोक्यात ठेवा)'],
    ],
    { t: 20, mute: 1 },
  );
  MIS.x.sheet = i === 0 ? 1 : 0;
  CANON.know('archive', 'boxes');
  CANON.pick('m10.sheet', i === 0 ? 'kept' : 'back');
  SFX('paper');
  A1B.up();
}
/* from the back door to the docks, before the other lorry comes */
function* m10Docks(c) {
  const v = c.van,
    C = M10AT().cold,
    im = c.A.imran,
    T = 330;
  v.noEnter = false;
  v.lights = 1;
  let t = 0,
    res = '',
    out = 0,
    side = 0,
    cool = 3,
    hp = v.hp,
    law = 0,
    last = v.yaw,
    sh = null,
    sm = null,
    job = null;
  const mk = marker(v.x, v.z, { icon: 'M', label: 'The small lorry', r: 2 });
  UI.setRoute(mk);
  UI.obj('Get in and drive  {enter}');
  yield () => PL.on === v;
  im.ride(v, 'l');
  im.look = null;
  Object.assign(mk, { x: C.x, z: C.z, label: 'The cold store' });
  UI.setRoute(mk);
  /* somewhere on the way a constable stands with a torch */ const W = A1B.way([v.x, v.z], [C.x, C.z]);
  A1B.clear(C.x, C.z, 11, W);
  const wp = W[Math.min(W.length - 1, Math.round(W.length * 0.45))];
  if (wp) {
    const s = roadSpot(wp[0], wp[1], 40, 5),
      F = spotAt(s.x, s.z, s.yaw);
    sh = m10Put(c, 'shinde', ...F(2.0, 6), s.yaw + PI);
    sh.hold('R', 'torch');
    c.law = s;
  }
  const talk = A1B.co(
    A1B.talk(
      3,
      [
        'imran',
        [
          'Remember the loudspeakers for the school festival? You dropped one, and we told them it was the rain.',
          'याद है, स्कूल के जलसे के लाउडस्पीकर? तूने एक गिराया, और हमने बोला, बारिश थी।',
          'आठवतं, शाळेच्या गॅदरिंगचे लाउडस्पीकर? तू एक पाडलास, आणि आपण म्हणालो, पाऊस होता.',
        ],
      ],
      ['raghu', ['It was in January.', 'जनवरी थी।', 'जानेवारी होता.']],
      ['imran', ['And they believed us!', 'और उन्होंने मान लिया!', 'आणि त्यांनी मान्य केलं!']],
      7,
      ['raghu', ['What do you need seven and a half thousand for?', 'साढ़े सात हज़ार का तू करेगा क्या?', 'साडेसात हजारांचं तू करणार काय?']],
      [
        'imran',
        [
          'Half of my half is spent already. I owe somebody.',
          'मेरे आधे का आधा तो जा चुका। किसी का देना है।',
          'माझ्या अर्ध्यातला अर्धा गेलाच. कोणाचं तरी देणं आहे.',
        ],
      ],
      ['raghu', ['Whom?', 'किसका?', 'कोणाचं?']],
      ['imran', ['Also somebody with a good telephone voice.', 'उसकी भी फ़ोन पे आवाज़ अच्छी है।', 'त्याचाही फोनवर आवाज चांगला आहे.']],
    ),
  );
  yield dt => {
    t += dt;
    cool -= dt;
    A1B.slow(c, W, dt);
    if (job) {
      if (job.step(dt)) job = null;
    } else talk.step(dt);
    if (v.gone || v.hp < 30) {
      res = 'The small lorry has given up';
      return true;
    }
    if (PL.on !== v) {
      out += dt;
      UI.obj('Back into the lorry  {enter}');
      if (out > 25) {
        res = 'At two came the other lorry';
        return true;
      }
      return false;
    }
    out = 0;
    /* what is not tied down has its own opinion about corners */ const rate = Math.abs(wrapA(v.yaw - last)) / Math.max(dt, 0.001);
    last = v.yaw;
    side = damp(side, rate * Math.abs(v.v), 5, dt);
    const jolt = v.hp < hp - 0.8;
    hp = v.hp;
    if ((side > 5.8 || jolt) && cool < 0 && c.bed > 0) {
      cool = 1.6;
      c.lost = MIS.x.fell = (MIS.x.fell || 0) + 1;
      c.bed--;
      const q = toWorld(v, side > 5.8 ? -0.9 * Math.sign(v.steer || 1) : 0.3, -2.1);
      m10Fall(c, q[0], v.y0 + 1.2, q[1], v.vx * 0.5, v.vz * 0.5);
      if (!UI.talking) SUBS.show('imran', M10DROP[(MIS.x.fell - 1) % 3]);
      if (MIS.x.fell > 7) {
        res = 'He counts them. Too many lie in the road';
        return true;
      }
    }
    /* the torch */ if (sh && law < 2) {
      const d = hyp(v.x - sh.p.x, v.z - sh.p.z);
      if (law === 0 && d < 46) {
        law = 1;
        sm = marker(sh.p.x, sh.p.z, { icon: 'M', label: 'Constable Shinde', r: 3 });
        sh.look = 'me';
        sh.g('stop', { d: 9 });
        SFX('whistle');
      }
      if (law === 1) {
        if (d < 8.5 && Math.abs(v.v) < 0.8) {
          law = 2;
          unmark(sm);
          job = A1B.co(m10Law(c, sh));
        } else if (d > 40 && (v.x - sh.p.x) * Math.sin(v.yaw) + (v.z - sh.p.z) * Math.cos(v.yaw) > 0) {
          law = 3;
          unmark(sm);
          SUBS.show('shinde', [
            'Rathod! I know your number, I have written it down four times!',
            'राठौड़! तेरा नंबर मुझे याद है, चार बार लिख चुका हूँ!',
            'राठोड! तुझा नंबर मला पाठ आहे, चारदा लिहिलाय!',
          ]);
        }
      }
    }
    UI.obj(
      law === 1
        ? 'A torch in the road. Stop beside it'
        : job
          ? 'Constable Shinde has a question'
          : 'Forty boxes to the cold store at the docks',
    );
    MIS.bar(
      [1 - t / T, ['Until two', 'दो बजे तक', 'दोन वाजेपर्यंत'], t > T - 50],
      [sat(1 - side / 5.8), ['The boxes', 'बक्से', 'खोकी'], side > 3.6],
    );
    if (t > T) {
      res = 'At two came the other lorry';
      return true;
    }
    return !job && hyp(v.x - C.x, v.z - C.z) < 7 && Math.abs(v.v) < 1.6;
  };
  MIS.x.quick = t < T * 0.75 ? 1 : 0;
  MIS.x.lost = c.lost || 0;
  if (sm) unmark(sm);
  talk.stop();
  m10Off(c, 'shinde');
  MIS.bar();
  UI.obj('');
  unmark(mk);
  return res;
}
function* m10Law(c, sh) {
  yield* A1B.talk([
    'shinde',
    ['Rathod. At one in the morning. What is in there?', 'राठौड़। रात के एक बजे। क्या है इसमें?', 'राठोड. रात्री एक वाजता. काय आहे यात?'],
  ]);
  const i = yield* ANSWER(
    '',
    null,
    [
      ['Waste paper.', 'रद्दी।', 'रद्दी.'],
      ['The city. 1962 to 1998.', 'शहर। 1962 से 1998।', 'शहर. 1962 ते 1998.'],
      ['(Say nothing)', '(चुप रहो)', '(गप्प राहा)'],
    ],
    { t: 9 },
  );
  yield* A1B.talk(
    [
      'shinde',
      i === 0
        ? [
            'From the ward office? My application for leave lies in there. From 1997.',
            'वार्ड ऑफ़िस की? मेरी छुट्टी की अर्ज़ी है उसमें। 1997 की।',
            'वॉर्ड ऑफिसची? माझा रजेचा अर्ज आहे त्यात. 1997 चा.',
          ]
        : i === 1
          ? [
              'Then my application for leave is in there too. From 1997.',
              'तो मेरी छुट्टी की अर्ज़ी भी उसी में है। 1997 की।',
              'मग माझा रजेचा अर्जही त्यातच आहे. 1997 चा.',
            ]
          : [
              'I see. Paper. My application for leave must be in there. From 1997.',
              'समझा। काग़ज़। मेरी छुट्टी की अर्ज़ी उसी में होगी। 1997 की।',
              'समजलं. कागद. माझा रजेचा अर्ज त्यातच असणार. 1997 चा.',
            ],
    ],
    ['raghu', ['Did you want to go anywhere?', 'कहीं जाना था?', 'कुठे जायचं होतं?']],
    [
      'shinde',
      [
        'To my own wedding. Drive on. And if you find it, put it on top.',
        'अपनी ही शादी में। जाओ। और मिल जाए, तो सबसे ऊपर रखना।',
        'स्वतःच्याच लग्नाला. जा. आणि सापडला, तर सगळ्यात वर ठेव.',
      ],
    ],
  );
}

/* ============================================================ the three hundred ============================================================ */
function m10Noon(c, k) {
  const P = M10AT(),
    W = P.flat,
    F = W.F;
  m10Off(c, 'tai', 'imran');
  if (c.dusty) {
    A1B.gone(c.dusty);
    c.dusty = null;
  }
  M10.dust.visible = false;
  if (!c.cart || !VEHS.includes(c.cart)) {
    c.cart = A1B.bare(newVeh('handcart', W.x, W.z, W.yaw, { ai: 'parked', keep: true, noEnter: true, driver: null }));
    VEHS.push(c.cart);
  }
  A1B.clear(W.x, W.z, 14);
  A1B.put(c.cart, W.x, W.z, W.yaw);
  c.cart.noEnter = true;
  const q = F(2.55, -0.4);
  c.from = [q[0], q[1], W.yaw];
  c.lift = k ? 1 : 0;
  c.tilt = 0;
  const g = m10Put(c, 'gawde', ...F(2.4, 1.15), W.yaw + PI),
    p = m10Put(c, 'philomena', ...F(3.7, 0.4), W.yaw - PI / 2);
  if (k) m10Ride(c);
  void g;
  void p;
  return c;
}
const m10Ride = c => {
  const p = c.A.philomena;
  p.stow(c.cart, 0, 0.81 + 0.475 - 0.46, -0.62, 0, 'sit1');
  p.look = null;
};
/* "Hau!" Two men, one wardrobe. The key when he shouts, not before */
const M10EARLY = [
    ['Not yet! My back heard you!', 'अभी नहीं! मेरी कमर ने सुन लिया!', 'अजून नाही! माझ्या कंबरेने ऐकलं!'],
    ['On “hau”! Before “hau” she is only furniture!', '“हौ” पे! “हौ” से पहले ये बस फ़र्नीचर है!', '“हौ” वर! “हौ” च्या आधी हे फक्त फर्निचर आहे!'],
  ],
  M10WAIT = [
    ['Slowly ...', 'धीरे ...', 'हळू ...'],
    ['Wait ...', 'रुक ...', 'थांब ...'],
    ['Breathe ...', 'साँस ले ...', 'श्वास घे ...'],
    ['How is your mother?', 'माँ कैसी है?', 'आई कशी आहे?'],
  ];
function* m10Lift(c) {
  const F = M10AT().flat.F,
    g = c.A.gawde,
    W = M10AT().flat;
  let i = 0,
    e = 0;
  {
    const [x, z] = F(2.4, -1.75);
    A1B.stay('stir', x, Math.max(0, groundAt(x, z, 0.4)), z, W.yaw);
  }
  g.g('wipe', { bend: 0.5 });
  MIS.view = () => [atH(F(-1.9, -3.3), 1.85), atH(F(2.0, -0.2), 0.75), 44];
  UI.obj('Lift when he shouts “hau!”  {act}');
  yield* A1B.talk([
    'gawde',
    [
      'I say “hau”, you lift. Three times. More words are bad for the back.',
      'मैं बोलूँ “हौ”, तू उठा। तीन बार। ज़्यादा बातें कमर के लिए ठीक नहीं।',
      'मी म्हणेन “हौ”, तू उचल. तीनदा. जास्त बोलणं कंबरेला बरं नाही.',
    ],
  ]);
  while (i < 3) {
    let t = 0,
      k = 0,
      q = 1.0 + fxr() * 1.1,
      hit = 0,
      was = true;
    const say = [M10WAIT[(i + e) % 4], i > 0 ? M10WAIT[(i + e + 1) % 4] : null].filter(Boolean),
      press = () => {
        const h = !!(KEY.KeyE || (PAD.on && PAD.b[btnOf('act')] > 0.5) || M10.press),
          r = h && !was;
        was = h;
        return r;
      };
    yield dt => {
      t += dt;
      if (t > q) {
        if (k < say.length) {
          SUBS.cap(say[k++], 1.0);
          q = t + 1.0 + fxr() * 1.0;
        } else return true;
      }
      if (press()) {
        hit = -1;
        return true;
      }
      return false;
    };
    if (hit < 0) {
      SUBS.show('gawde', M10EARLY[e++ % 2]);
      yield () => !UI.talking;
      continue;
    }
    SUBS.cap(['“Hau!”', '“हौ!”', '“हौ!”'], 0.8);
    SFX('horn');
    c.hau = 1;
    t = 0;
    yield dt => {
      t += dt;
      if (press()) {
        hit = 1;
        return true;
      }
      return t > 0.75;
    };
    c.hau = 0;
    if (hit < 1) {
      e++;
      SUBS.show('gawde', ['She has fallen asleep again. Once more.', 'ये फिर सो गई। एक बार और।', 'हे परत झोपलं. पुन्हा एकदा.']);
      yield () => !UI.talking;
      continue;
    }
    i++;
    const a = c.lift,
      b = i / 3;
    SFX('creak');
    let s = 0;
    yield dt => {
      s = Math.min(1, s + dt * 1.7);
      c.lift = lerp(a, b, s);
      return s >= 1;
    };
    if (i === 3) SFX('crate');
  }
  A1B.up();
  g.drop('wipe');
  UI.obj('');
  c.lift = 1;
  m10Ride(c);
  yield* A1B.talk(
    ['raghu', ['Aunty. You want to ride up there?', 'आंटी। आप ऊपर बैठेंगी?', 'आँटी. तुम्ही वर बसणार?']],
    ['philomena', ['I have paid.', 'मैंने पैसे दिए हैं।', 'मी पैसे दिलेत.']],
  );
}
/* she steers, he pulls */
function* m10Haul(c, stage) {
  const v = c.cart,
    P = M10AT(),
    g = c.A.gawde,
    T = stage ? 135 : 140;
  const B = stage ? P.sis : m10Bus(c);
  v.noEnter = false;
  A1B.clear(B.x, B.z, stage ? 13 : 9, A1B.way([v.x, v.z], [B.x, B.z]));
  if (PL.on !== v) {
    const mk = marker(v.x, v.z, { icon: 'M', label: 'The handcart', r: 1.8 });
    UI.setRoute(mk);
    UI.obj('Take the crossbar  {enter}');
    yield () => PL.on === v;
    unmark(mk);
  }
  const mk = marker(B.x, B.z, { icon: 'M', label: stage ? 'Her sister’s house' : 'J S S Road', r: 3 });
  UI.setRoute(mk);
  let t = 0,
    out = 0,
    w = 0,
    res = '',
    vv = 0,
    cool = 1;
  const L = stage
    ? A1B.talk(1.5, [
        'philomena',
        [
          'There, the blue door. My sister is deaf, so she will be pleased.',
          'वो रहा, नीला दरवाज़ा। मेरी बहन बहरी है, इसलिए ख़ुश होगी।',
          'ते बघ, निळं दार. माझी बहीण बहिरी आहे, म्हणून खूश होईल.',
        ],
      ])
    : A1B.talk(
        1.5,
        ['philomena', ['Left! ... The other left!', 'बाएँ! ... दूसरा वाला बायाँ!', 'डावीकडे! ... दुसरं डावं!']],
        2,
        [
          'raghu',
          [
            'Why the wardrobe, aunty? A new one costs less than the lunch.',
            'अलमारी ही क्यों, आंटी? नई वाली खाने से सस्ती पड़ेगी।',
            'कपाटच का, आँटी? नवीन जेवणापेक्षा स्वस्त पडेल.',
          ],
        ],
        [
          'philomena',
          [
            'They have told me there never was a room 3. Then the wardrobe at least shall stand somewhere.',
            'उन्होंने कहा, कमरा 3 कभी था ही नहीं। तो कम से कम अलमारी तो कहीं खड़ी रहे।',
            'ते म्हणाले, खोली 3 कधी नव्हतीच. मग निदान कपाट तरी कुठेतरी उभं राहू दे.',
          ],
        ],
        1.2,
        () => SUBS.cap(['a parrot: “Room three! Room three!”', 'तोता: “कमरा तीन! कमरा तीन!”', 'पोपट: “खोली तीन! खोली तीन!”'], 2.4),
        2.2,
        ['raghu', ['What does he say?', 'ये क्या बोलता है?', 'हा काय म्हणतो?']],
        [
          'philomena',
          ['Our address. Nobody has told him yet.', 'हमारा पता। उसे अभी किसी ने बताया नहीं।', 'आमचा पत्ता. त्याला अजून कोणी सांगितलं नाही.'],
        ],
        [
          'philomena',
          [
            'Good morning, Mrs D’Souza! Yes, I am moving! Yes, now!',
            'गुड मॉर्निंग, मिसेस डिसूज़ा! हाँ, घर बदल रही हूँ! हाँ, अभी!',
            'गुड मॉर्निंग, मिसेस डिसूझा! हो, घर बदलतेय! हो, आत्ताच!',
          ],
        ],
      );
  const talk = A1B.co(L);
  yield dt => {
    t += dt;
    talk.step(dt);
    /* the bus goes on without them */ if (stage && c.bus && c.away && c.away(dt)) {
      A1B.gone(c.bus);
      c.bus = null;
    }
    if (PL.on !== v) {
      out += dt;
      UI.obj('Back to the crossbar  {enter}');
      if (out > 25) {
        res = 'She found somebody else, and he did not get lunch either';
        return true;
      }
      return false;
    }
    out = 0;
    if (g && (w -= dt) < 0) {
      w = 0.45;
      const q = toWorld(v, 1.35, -1.9);
      g.walk(q[0], q[1], { sp: clamp(hyp(q[0] - g.p.x, q[1] - g.p.z) * 1.1, 0.4, 3), yaw: v.yaw });
    }
    /* a knock, and a drawer looks out */ cool -= dt;
    if (vv - Math.abs(v.v) > 0.75 && !(IN.brk > 0.2) && cool < 0)
      m10Bump(c, () => {
        cool = 2;
      });
    vv = Math.abs(v.v);
    c.tilt = damp(c.tilt, -0.05 * (v.steer || 0), 4, dt);
    UI.obj(stage ? 'The last metres to her sister' : 'Pull the wardrobe to J S S Road');
    MIS.bar([1 - t / T, ['Until lunch', 'खाने तक', 'जेवणापर्यंत']], [sat(1 - (MIS.x.fell || 0) / 4), ['The wardrobe', 'अलमारी', 'कपाट']]);
    if ((MIS.x.fell || 0) >= 4) {
      res = 'The wardrobe survived a war and two husbands. Not you';
      return true;
    }
    if (t > T) {
      res = 'The curry is cold, and she says so';
      return true;
    }
    return hyp(v.x - B.x, v.z - B.z) < (stage ? 5.2 : 3.4);
  };
  talk.stop();
  MIS.bar();
  UI.obj('');
  unmark(mk);
  if (!res && !stage) MIS.x.quick = t < T * 0.75 ? 1 : 0;
  return res;
}
const M10OW = [
  ['That was the good drawer!', 'वो अच्छी वाली दराज़ थी!', 'तो चांगला खण होता!'],
  ['Two husbands, and neither of them knocked!', 'दो पति थे, किसी ने ठोका नहीं इसको!', 'दोन नवरे होते, कोणी धडकवलं नव्हतं!'],
  [
    'The mirror! Seven years of bad luck, and I had plans!',
    'शीशा! सात साल की मनहूसियत, और मेरे तो प्लान थे!',
    'आरसा! सात वर्षं अपशकुन, आणि माझे तर प्लॅन होते!',
  ],
];
const m10Bump = (c, f) => {
  MIS.x.fell = (MIS.x.fell || 0) + 1;
  SFX('crate');
  CAM.shake = 0.3;
  SUBS.show('philomena', M10OW[(MIS.x.fell - 1) % 3]);
  if (f) f();
};
/* a red bus at the kerb of the main road, its ladder just as high as a rope end */
function m10Bus(c) {
  if (!c.way) {
    c.way = A1B.way([204, -1302], [92, -1472]);
    if (c.way.length < 8) {
      const N = [
        [205, -1300],
        [183, -1344],
        [171, -1363],
        [129, -1425],
        [92, -1474],
      ];
      c.way = [];
      for (let i = 0; i + 1 < N.length; i++)
        for (let k = 0; k < 8; k++) c.way.push([lerp(N[i][0], N[i + 1][0], k / 8), lerp(N[i][1], N[i + 1][1], k / 8)]);
      c.way.push(N[N.length - 1]);
    }
  }
  const W = c.way,
    D = [0];
  for (let i = 1; i < W.length; i++) D.push(D[i - 1] + hyp(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]));
  c.D = D;
  if (!c.bus) {
    const q = m10On(c, 10);
    c.bus = m10Hold(newVeh('bus', q[0], q[1], q[2], { ai: 'parked', keep: true, noEnter: true, lights: 0.4 }));
    c.bus.y = c.bus.y0 = 0;
    VEHS.push(c.bus);
    A1B.clear(q[0], q[1], 12);
  }
  const b = c.bus,
    r = toWorld(b, 0, -b.S.hl - 2.6);
  return { x: r[0], z: r[1] };
}
const m10On = (c, s) => {
  const W = c.way,
    D = c.D;
  let i = 0;
  while (i < D.length - 2 && D[i + 1] < s) i++;
  const k = (s - D[i]) / Math.max(0.01, D[i + 1] - D[i]),
    a = W[i],
    b = W[i + 1],
    n = W[Math.min(W.length - 1, i + 2)],
    y0 = Math.atan2(b[0] - a[0], b[1] - a[1]),
    y1 = Math.atan2(n[0] - b[0] || Math.sin(y0), n[1] - b[1] || Math.cos(y0));
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), y0 + wrapA(y1 - y0) * sat(k)];
};
/* and off it goes, with the cart, the wardrobe, the parrot and Philomena Lobo */
function* m10Tow(c) {
  const v = c.cart,
    b = c.bus,
    g = c.A.gawde,
    tot = c.D[c.D.length - 1],
    gap = b.S.hl + v.S.hl + 1.5;
  A1B.clear(b.x, b.z, 9);
  const p0 = [v.x, v.z, v.yaw];
  let s = 10,
    sp = 0,
    o = 0,
    ov = 0,
    t = 0,
    cool = 0,
    gust = 2.5,
    end = 0,
    n = 0,
    res = '',
    stop = tot - 14;
  g.look = 'me';
  g.path = null;
  SUBS.show('gawde', ['The rope! She has the ROPE!', 'रस्सी! रस्सी फँस गई!', 'दोरी! दोरी अडकली!']);
  c.tied = 1;
  SFX('horn');
  const talk = A1B.co(
    A1B.talk(
      2.4,
      [
        'philomena',
        [
          'Driver! DRIVER! ... Ah. This is much better.',
          'ड्राइवर! ड्राइवर!! ... अरे वाह। ये तो बढ़िया है।',
          'ड्रायव्हर! ड्रायव्हर!! ... अरे वा. हे तर मस्त आहे.',
        ],
      ],
      2,
      () => SUBS.cap(['a parrot: “Next stop! Next stop!”', 'तोता: “अगला स्टॉप! अगला स्टॉप!”', 'पोपट: “पुढचा स्टॉप! पुढचा स्टॉप!”'], 2.2),
      2,
      [
        'philomena',
        [
          'In sixty-four years this city has never moved me so quickly!',
          'चौंसठ साल में इस शहर ने मुझे इतनी जल्दी कहीं नहीं पहुँचाया!',
          'चौसष्ट वर्षांत या शहराने मला इतक्या लवकर कुठेच नेलं नाही!',
        ],
      ],
      3,
      ['raghu', ['Aunty! Hold on!', 'आंटी! पकड़ के!', 'आँटी! घट्ट धरा!']],
      ['philomena', ['To what? I am the load!', 'किसको? मैं ही तो सामान हूँ!', 'कशाला? मीच तर सामान आहे!']],
    ),
  );
  yield dt => {
    t += dt;
    talk.step(dt);
    if (PL.on !== v && !end) {
      enterVehicle(v);
    }
    const want = end ? 0 : Math.min(7.4, Math.sqrt(Math.max(0, stop - s) * 2.6));
    sp += clamp(want - sp, -3.4 * dt, 1.5 * dt);
    s += sp * dt;
    const q = m10On(c, s),
      w = m10On(c, Math.max(0, s - gap)),
      ease = sat(t / 1.4);
    Object.assign(b, { x: q[0], z: q[1], yaw: q[2], v: sp });
    b.spin = (b.spin || 0) + sp * dt;
    b.vx = Math.sin(q[2]) * sp;
    b.vz = Math.cos(q[2]) * sp;
    /* the cart swings by itself; he holds against it */ if ((gust -= dt) < 0) {
      gust = 2.4 + fxr() * 1.6;
      ov += (fxr() < 0.5 ? -1 : 1) * (0.7 + fxr() * 0.7) * sat(sp / 6);
    }
    ov += (1.15 * o * sat(sp / 5) + 3.6 * (IN.steer || 0) - 1.1 * ov) * dt;
    o += ov * dt;
    if (Math.abs(o) > 1.75 && (cool -= dt) < 0) {
      cool = 1.3;
      o = Math.sign(o) * 1.45;
      ov = -Math.sign(o) * 1.6;
      m10Bump(c);
      if (MIS.x.fell >= 4) {
        res = 'The wardrobe survived a war and two husbands. Not you';
        return true;
      }
    } else cool = Math.max(0, cool - dt);
    M10.sw = [o, ov];
    const x = lerp(p0[0], w[0] + Math.cos(w[2]) * o, ease),
      z = lerp(p0[1], w[1] - Math.sin(w[2]) * o, ease),
      y = p0[2] + wrapA(w[2] + clamp(-o * 0.22 - ov * 0.05, -0.5, 0.5) - p0[2]) * ease;
    Object.assign(v, { x, z, yaw: y, v: sp, vx: Math.sin(y) * sp, vz: Math.cos(y) * sp, w: 0 });
    PL.x = x;
    PL.z = z;
    c.tilt = damp(c.tilt || 0, o * 0.05, 5, dt);
    CAM.shake = Math.max(CAM.shake, 0.03 * sat(sp / 6));
    if (!end && sp < 0.1 && stop - s < 1.2) {
      end = 1;
      MIS.acts = [
        () => ({
          txt: 'Untie the rope  ·  ' + n + ' / 3',
          fn: () => {
            n++;
            SFX('paper');
          },
        }),
      ];
    }
    UI.obj(end ? 'It stands. Untie the rope, quickly  {act}' : 'Hold against the swing  {move}');
    MIS.bar(
      [sat(1 - Math.abs(o) / 1.75), ['Straight', 'सीधे', 'सरळ'], Math.abs(o) > 1.2],
      [sat(1 - (MIS.x.fell || 0) / 4), ['The wardrobe', 'अलमारी', 'कपाट']],
    );
    return n >= 3;
  };
  MIS.acts = null;
  talk.stop();
  MIS.bar();
  UI.obj('');
  c.tied = 0;
  v.v = v.vx = v.vz = 0;
  if (res) return res;
  {
    let e = 0;
    c.away = f => {
      e = Math.min(6.5, e + 1.6 * f);
      s += e * f;
      const q = m10On(c, Math.min(tot - 0.5, s));
      Object.assign(b, { x: q[0], z: q[1], yaw: q[2], v: e });
      return s >= tot - 1 || hyp(b.x - PL.x, b.z - PL.z) > 60;
    };
  }
  g.put(...toWorld(v, 1.4, -2.4), v.yaw);
  g.look = null;
  yield* A1B.talk(['philomena', ['Why have we stopped?', 'रुक क्यों गए?', 'थांबलो का?']]);
  return '';
}

/* ============================================================ the evening after: a gentleman ============================================================ */
function m10Evening(c) {
  A1B.crew();
  for (const id of Object.keys(c.A)) if (id !== 'kavya') m10Off(c, id);
  for (const k of ['van', 'cart', 'bus'])
    if (c[k]) {
      A1B.gone(c[k]);
      c[k] = null;
    }
  c.lift = undefined;
  c.bed = 0;
  for (const m of [M10.gate, M10.back, M10.drawer, M10.line.m, M10.sheet.m]) m.visible = false;
  for (const f of M10.fly) f.show(0);
  M10.pile.show(0);
  c.air = null;
  A1B.clear(...m10At(0, 6), 18);
  m10Dusty(c, c.wrote);
  const L = m10Book();
  if (M10.page) {
    const m = M10.page.m;
    if (M10.wet !== !!c.ringOn) m10Page(!!c.ringOn);
    m.position.set(...m10P(L[0], L[1], L[2]));
    m.rotation.set(-PI / 2, GRJ.yaw + PI, 0, 'YXZ');
    m.visible = true;
  }
  return c;
}
/* the right page of the open ledger, as he sees it from his father's chair: u, height, v. And where on it the glass stood */
const m10Book = () => (typeof RBOOK !== 'undefined' ? [RBOOK.U[0] - RBOOK.w / 2 + 0.002, 0.7925, RBOOK.U[1]] : [7.06, 0.7925, -1.8]),
  m10Spot = () => {
    const b = m10Book();
    return [b[0], b[1], b[2] - 0.046];
  };
/* what did he not look at? */
const M10SEEN = {
  photo: ['He praised the frame. Twice.', 'फ़्रेम की तारीफ़ की थी। दो बार।', 'फ्रेमचं कौतुक केलं होतं. दोनदा.'],
  stool: [
    'The floor. “One can read forty years in it.” He read it aloud.',
    'फ़र्श। “इसमें चालीस साल पढ़े जा सकते हैं।” ज़ोर से पढ़ा भी।',
    'फरशी. “यात चाळीस वर्षं वाचता येतात.” मोठ्याने वाचलीही.',
  ],
  switch: [
    'Even the switch. “Bakelite!” he said, like other people say “gold”.',
    'स्विच तक। “बैकेलाइट!” ऐसे बोला, जैसे लोग “सोना” बोलते हैं।',
    'स्विचसुद्धा. “बॅकेलाइट!” असं म्हणाला, जसं लोक “सोनं” म्हणतात.',
  ],
};
function* m10Look(c) {
  let got = false;
  const seen = new Set(),
    g = GRJ.at('ledger'),
    mk = marker(g[0], g[2], { icon: 'M', label: 'His desk', r: 1, hide: true });
  let t = 0;
  for (const k in M10SEEN)
    GRJ.use(k, 'Look at it', () => {
      if (UI.talking) return;
      seen.add(k);
      MIS.x.looked = seen.size;
      SUBS.show('raghu', M10SEEN[k], { vo: 1 });
      GRJ.free(k);
    });
  GRJ.use('ledger', 'Lift his glass', () => {
    got = true;
  });
  GRJ.use('desk', 'Lift his glass', () => {
    got = true;
  });
  if (!GRJ.on())
    MIS.acts = [
      () =>
        hyp(g[0] - PL.x, g[2] - PL.z) < 1.3
          ? {
              txt: 'Lift his glass',
              fn: () => {
                got = true;
              },
            }
          : null,
    ];
  UI.obj('He praised everything in this room. What did he not even look at?');
  yield dt => {
    t += dt;
    mk.hide = t < 45 && seen.size < 3;
    return got && !UI.talking;
  };
  GRJ.free();
  MIS.acts = null;
  unmark(mk);
  UI.obj('');
}

/* ============================================================ the films ============================================================ */
SCN.M10_open = {
  /* two people, one door, one sentence each */
  place(S, c) {
    m10Morning(c);
    const A = c.A;
    S.go(...m10At(1.4, 2.4));
    S.sky({ h: 10.4, rain: 0, cover: 0.3 });
    GRJ.set({ power: 1, sh0: 1, sh1: 1 });
    if (GRJ.on()) for (const s of RATHOD.sh) s.k = s.w;
    for (const k of ['imran', 'philomena', 'tai']) S.use(k, A[k]);
    A.imran.put(...m10At(-9.5, 4.0), GRJ.yaw + PI / 2);
    A.philomena.put(...m10At(10.5, 4.0), GRJ.yaw - PI / 2);
    A.philomena.hold('L', 'umb');
    S.hero(...m10At(2.75, 1.0), GRJ.yaw);
    S.side = 1;
    S.yaw = GRJ.yaw;
  },
  *run(S, c) {
    const r = S.A.raghu,
      i = S.A.imran,
      p = S.A.philomena,
      G = m10P;
    r.g('wipe');
    /* through the middle of one opening: the pillar stands at .5 to 1 */ S.cut(
      S.wide(G(2.75, 1.65, -3.4), G(2.75, 1.35, 3), { p2: G(2.75, 1.62, -2.7), d: 6, fov: 48, see: [r], name: 'both sides of the door' }),
    );
    S.card();
    i.walk(...m10At(1.95, 2.7), { sp: 2.4, yaw: GRJ.yaw + PI + 0.4 });
    p.walk(...m10At(3.65, 2.8), { sp: 1.65, yaw: GRJ.yaw + PI - 0.4 });
    yield 1.4;
    r.drop('wipe');
    yield* S.until(() => S.there(i)() && S.there(p)(), 7);
    i.look = p.look = r;
    yield* S.say('imran', ['Fifteen thousand. One night.', 'पंद्रह हज़ार। एक रात।', 'पंधरा हजार. एक रात्र.'], {
      to: 'raghu',
      k: 'close',
      gap: 0,
    });
    yield* S.say('philomena', ['Three hundred. And lunch.', 'तीन सौ। और खाना।', 'तीनशे. आणि जेवण.'], { to: 'raghu', k: 'close', gap: 0.5 });
    i.look = p;
    p.look = i;
    S.cut(S.two(i, p, { d: 2.6 }));
    yield 1.1;
    i.look = p.look = r;
    yield* S.say('raghu', ['One after the other.', 'एक-एक करके।', 'एकेक करून.'], { stay: 1, gap: 0.3 });
    yield* S.say(
      'imran',
      [
        'Forty boxes of waste paper. From the ward office to the docks. Tonight.',
        'चालीस बक्से रद्दी। वार्ड ऑफ़िस से गोदी तक। आज रात।',
        'चाळीस खोकी रद्दी. वॉर्ड ऑफिसपासून गोदीपर्यंत. आज रात्री.',
      ],
      { to: 'raghu', k: 'over', gap: 0.3 },
    );
    yield* S.say('raghu', ['Since when is waste paper in a hurry?', 'रद्दी को कब से जल्दी होने लगी?', 'रद्दीला कधीपासून घाई झाली?'], {
      to: 'imran',
      k: 'close',
      gap: 0.3,
    });
    yield* S.say(
      'imran',
      ['Since somebody pays fifteen thousand for it.', 'जब से कोई उसके पंद्रह हज़ार देता है।', 'कोणीतरी तिचे पंधरा हजार देतं, तेव्हापासून.'],
      { to: 'raghu', k: 'close', gap: 0.4 },
    );
    yield* S.say(
      'philomena',
      [
        'I am moving in with my sister. One wardrobe. It has survived a war and two husbands. Gawde has the cart, but his back has resigned.',
        'बहन के यहाँ रहने जा रही हूँ। एक अलमारी है। एक जंग और दो पति झेल चुकी है। गाड़ी गावड़े की है, पर उसकी कमर ने इस्तीफ़ा दे दिया।',
        'बहिणीकडे राहायला चाललेय. एक कपाट आहे. एक युद्ध आणि दोन नवरे झेललेत त्याने. गाडी गावड्यांची आहे, पण त्यांच्या कंबरेने राजीनामा दिलाय.',
      ],
      { to: 'raghu', k: 'over', gap: 0.4 },
    );
    yield* S.say('imran', ['Brother. Fifteen thousand.', 'भाई। पंद्रह हज़ार।', 'भाऊ. पंधरा हजार.'], { to: 'raghu', k: 'close', gap: 0.3 });
    yield* S.say('philomena', ['There will be fish curry.', 'मच्छी करी बनेगी।', 'फिश करी असेल.'], { to: 'raghu', k: 'close', gap: 0.6 });
    S.cut(S.close(r, i, { d: 1.6, ang: 0.2 }));
    yield 0.8;
  },
  end(S, c) {
    m10Morning(c);
    GRJ.set({ sh0: 1, sh1: 1, power: 1 });
    const [x, z] = m10At(2.75, 1.0);
    placePlayer(x, z, GRJ.yaw);
    if (S) S.yaw = GRJ.yaw;
    c.A.philomena.hold('L', 'umb');
  },
  again: () => M10.show(),
};
SCN.M10_night = {
  /* a back door, a bulb, forty boxes */
  place(S, c) {
    m10Night(c, 0);
    const W = M10AT().ward,
      F = W.F;
    S.go(W.x, W.z);
    S.sky({ h: 23.7, rain: 0, cover: 0.5 });
    S.use('imran', c.A.imran);
    c.A.imran.put(...F(3.9, 0.9), W.yaw - PI / 2);
    S.hero(...F(2.2, 1.7), W.yaw + PI / 2 + 0.3);
    S.side = -1;
    S.yaw = W.yaw;
  },
  *run(S, c) {
    const r = S.A.raghu,
      i = S.A.imran,
      F = M10AT().ward.F;
    i.look = r;
    r.look = i;
    S.cut(
      S.wide(atH(F(-2.6, 4.6), 1.5), atH(F(3.0, -0.4), 1.1), {
        p2: atH(F(-2.0, 4.0), 1.45),
        d: 6,
        fov: 40,
        see: [r, i],
        name: 'the back door',
      }),
    );
    yield 1.4;
    yield* S.say(
      'imran',
      [
        'The watchman sleeps until two. At two comes the lorry of the pulp mill. Until then they belong to nobody.',
        'चौकीदार दो बजे तक सोता है। दो बजे लुगदी वाली गाड़ी आती है। तब तक ये किसी के नहीं।',
        'वॉचमन दोन वाजेपर्यंत झोपतो. दोन वाजता लगद्याची गाडी येते. तोवर ही कोणाचीच नाहीत.',
      ],
      { stay: 1, gap: 0.3 },
    );
    yield* S.say(
      'raghu',
      ['Who pays for something that nobody wants?', 'जो किसी को नहीं चाहिए, उसके पैसे कौन देता है?', 'जे कोणालाच नकोय, त्याचे पैसे कोण देतं?'],
      { to: 'imran', k: 'close', gap: 0.3 },
    );
    yield* S.say(
      'imran',
      [
        'Somebody with a good telephone voice. Up you go. I throw, you catch.',
        'कोई है, जिसकी फ़ोन पे आवाज़ अच्छी है। चल, चढ़। मैं फेंकता हूँ, तू पकड़।',
        'कोणीतरी, ज्याचा फोनवर आवाज चांगला आहे. चल, चढ वर. मी टाकतो, तू झेल.',
      ],
      { to: 'raghu', k: 'over', gap: 0.3 },
    );
  },
  end(S, c) {
    m10Night(c, 0);
    const W = M10AT().ward;
    placePlayer(...W.F(1.6, -3.2), W.yaw + PI / 2);
    if (S) S.yaw = W.yaw;
  },
  again: () => M10.show(),
};
SCN.M10_split = {
  /* the roll of a house that never was */
  place(S, c) {
    const v = c.van || (m10Night(c, 0), c.van),
      W = M10AT().ward,
      q = toWorld(v, 0.1, -0.85);
    S.go(W.x, W.z);
    S.sky({ h: 23.9, rain: 0, cover: 0.5 });
    S.use('imran', c.A.imran);
    c.A.imran.put(...W.F(2.35, -0.35), W.yaw - PI / 2);
    const r = S.hero(q[0], q[1], v.yaw + PI / 2, v.y0 + 0.645);
    r.floor = v.y0 + 0.645;
    r.hold('L', 'paper', 'read');
    S.side = 1;
    S.yaw = v.yaw;
  },
  *run(S, c) {
    const r = S.A.raghu,
      i = S.A.imran,
      v = c.van,
      y = v.y0 + 0.645,
      P = (x, h, z) => {
        const q = toWorld(v, x, z);
        return [q[0], y + h, q[1]];
      };
    i.look = r;
    S.cut(S.two(i, r, { d: 2.4 }));
    yield 0.4;
    yield* S.say('imran', ['Careful!', 'सँभाल के!', 'सांभाळून!'], { stay: 1, gap: 0.4 });
    {
      const m = M10.sheet.m;
      m.visible = true;
      m.position.set(...P(0.46, 1.1, -0.85));
      m.rotation.set(-0.62, v.yaw - PI / 2, 0, 'YXZ');
      S.undo.push(() => {
        m.visible = false;
      });
      S.cut(
        S.wide(P(0.06, 1.52, -0.84), P(0.46, 1.09, -0.85), { p2: P(0.12, 1.44, -0.84), d: 9, fov: 33, raw: 1, see: [], name: 'the roll' }),
      );
    }
    yield* S.say(
      'raghu',
      [
        '“Assessment roll, 1971. Chandan Lane. Meher Mansion. Fourteen rooms. Forty-one persons.”',
        '“कर निर्धारण सूची, 1971। चंदन गली। मेहर मैंशन। चौदह कमरे। इकतालीस लोग।”',
        '“कर आकारणी यादी, 1971. चंदन गल्ली. मेहर मॅन्शन. चौदा खोल्या. एक्केचाळीस माणसं.”',
      ],
      { stay: 1, gap: 0.6 },
    );
    M10.sheet.m.visible = false;
    yield* S.say('raghu', ['Imran. This is not waste paper.', 'इमरान। ये रद्दी नहीं है।', 'इम्रान. ही रद्दी नाही.'], {
      to: 'imran',
      k: 'close',
      gap: 0.4,
    });
    yield* S.say(
      'imran',
      [
        'Brother. They pay us for forty boxes. Not for reading.',
        'भाई। पैसे चालीस बक्सों के मिलते हैं। पढ़ने के नहीं।',
        'भाऊ. पैसे चाळीस खोक्यांचे मिळतात. वाचायचे नाही.',
      ],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
  },
  end(S, c) {
    const v = c.van,
      q = toWorld(v, 0.12, -0.85);
    M10.sheet.m.visible = false;
    placePlayer(q[0], q[1], v.yaw + PI / 2);
    PL.y = v.y0 + 0.645;
    if (S) S.yaw = v.yaw + PI / 2;
  },
  again: () => M10.show(),
};
SCN.M10_cold = {
  /* somebody counts to thirty-nine */
  place(S, c) {
    const P = M10AT(),
      C = P.cold,
      F = C.F;
    if (c.show) m10Night(c, 1);
    if (PL.on) exitVehicle(true);
    m10Off(c, 'shinde');
    A1B.put(c.van, C.x, C.z, C.yaw);
    const w = C.wall[3] < 13 ? C.wall : [...F(5, 0), C.yaw - PI / 2],
      y = Math.max(0, groundAt(...F(4, 0), 0.4));
    c.g = spotAt(w[0] + Math.sin(w[2]) * 1.15, w[1] + Math.cos(w[2]) * 1.15, w[2]);
    c.gy = y;
    /* the lorry has moved on by its own length, or it stands before the lens */ {
      const O = c.g(0, 0),
        a = (C.x - O[0]) * Math.sin(w[2]) + (C.z - O[1]) * Math.cos(w[2]);
      A1B.clear(C.x, C.z, 16);
      A1B.put(c.van, ...c.g(6.4, a), C.yaw);
    }
    M10.gate.position.set(w[0], y, w[1]);
    M10.gate.rotation.y = w[2];
    M10.gate.visible = true;
    M10.back.visible = false;
    S.go(w[0], w[1]);
    S.sky({ h: 1.6, rain: 0, cover: 0.5 });
    const G = c.g;
    S.use('imran', c.A.imran);
    c.A.imran.put(...G(-1.7, 2.5), w[2] + PI * 0.85);
    S.hero(...G(0.15, 1.75), w[2] + PI);
    const o = S.cast('storeman', ...G(0.1, -0.5), w[2]);
    o.look = null;
    S.side = 1;
    S.yaw = w[2];
    for (let i = 0; i < 3; i++)
      S.later(1 + i * 1.7, () => {
        const q = G(-0.6 + i * 0.6, 0.3);
        burst('steam', q[0], y + 0.2, q[1], 6, 0, 0);
      });
    c.steam = 0;
  },
  *run(S, c) {
    const r = S.A.raghu,
      i = S.A.imran,
      o = S.A.storeman,
      G = c.g,
      y = c.gy,
      at = (l, h, a) => {
        const q = G(l, a);
        return [q[0], y + h, q[1]];
      },
      puff = () => {
        for (const l of [-0.8, 0, 0.8]) {
          const q = G(l, 0.25);
          burst('steam', q[0], y + 0.15, q[1], 3, 0, 0);
        }
      },
      lost = MIS.x.lost || 0,
      kept = MIS.x.sheet;
    r.look = at(0.1, 1.3, -0.4);
    puff();
    S.cut(S.wide(at(2.4, 1.35, 4.6), at(0, 1.25, 0.2), { p2: at(1.9, 1.35, 4.0), d: 8, fov: 40, see: [r], name: 'the cold store' }));
    yield 1.2;
    yield* S.say(
      'storeman',
      lost
        ? ['Thirty-six. Thirty-seven. ...', 'छत्तीस। सैंतीस। ...', 'छत्तीस. सदतीस. ...']
        : ['Thirty-eight. Thirty-nine. ... Forty.', 'अड़तीस। उनतालीस। ... चालीस।', 'अडतीस. एकोणचाळीस. ... चाळीस.'],
      { stay: 1, vo: 1, gap: 0.9 },
    );
    puff();
    S.cut(S.over(r, o, { d: 1.6 }));
    if (lost) {
      yield* S.say(
        'storeman',
        [
          'There were forty. A road that eats paper is a badly educated road.',
          'चालीस थे। जो सड़क काग़ज़ खा जाए, वो सड़क अनपढ़ है।',
          'चाळीस होती. कागद खाणारा रस्ता म्हणजे अडाणी रस्ता.',
        ],
        { stay: 1, vo: 1, gap: 0.5 },
      );
    } else
      yield* S.say(
        'storeman',
        kept
          ? [
              'And in one of them a sheet is missing. Paper has a weight, young man.',
              'और एक में से एक पन्ना कम है। काग़ज़ का भी वज़न होता है, नौजवान।',
              'आणि एकात एक पान कमी आहे. कागदालाही वजन असतं, तरुण माणसा.',
            ]
          : ['All of them. That happens more rarely than one thinks.', 'सारे के सारे। ऐसा कम ही होता है।', 'सगळीच्या सगळी. असं क्वचितच होतं.'],
        { stay: 1, vo: 1, gap: 0.5 },
      );
    if (kept) {
      yield* S.say('raghu', ['It was torn.', 'वो फट गया था।', 'ते फाटलं होतं.'], {
        to: 'storeman',
        shot: S.close(r, o, { d: 1.5, ang: 0.25 }),
        gap: 0.4,
      });
      yield* S.say(
        'storeman',
        [
          'Paper tears. Keep it. A man should own something that can be read.',
          'काग़ज़ फटता है। रख लो। आदमी के पास पढ़ने लायक़ कुछ होना चाहिए।',
          'कागद फाटतो. ठेव तो. माणसाकडे वाचण्यासारखं काहीतरी असावं.',
        ],
        { stay: 1, vo: 1, gap: 0.6 },
      );
    }
    o.hold('R', 'glass');
    o.g('give', { d: 3 });
    puff();
    S.cut(S.wide(at(-0.9, 1.3, 1.5), at(0.2, 1.15, 0.1), { fov: 30, see: [], name: 'a glass through the strips' }));
    yield 0.8;
    yield* S.say(
      'storeman',
      ['Drink. It is cold where the past is kept.', 'पियो। जहाँ बीता हुआ रखा जाता है, वहाँ ठंड होती है।', 'प्या. जिथे भूतकाळ ठेवतात, तिथे थंडी असते.'],
      { stay: 1, vo: 1, gap: 0.5 },
    );
    o.hold('R', null);
    r.hold('R', 'glass');
    yield* S.say('storeman', ['Fifteen thousand. Count it.', 'पंद्रह हज़ार। गिन लो।', 'पंधरा हजार. मोजून घ्या.'], {
      shot: S.two(r, i, { d: 2.5 }),
      vo: 1,
      gap: 0.3,
    });
    yield* S.say('raghu', ['I trust you.', 'भरोसा है।', 'विश्वास आहे.'], { stay: 1, gap: 0.3 });
    yield* S.say('storeman', ['Do not. Count it. It is more polite.', 'मत करो। गिनो। उसमें ज़्यादा तमीज़ है।', 'ठेवू नका. मोजा. ते जास्त सभ्य आहे.'], {
      shot: S.close(r, o, { d: 1.45, ang: -0.2 }),
      vo: 1,
      gap: 0.7,
    });
    yield* S.say(
      'storeman',
      [
        'And should you ever need something, Rathod: I do not forget who carries well.',
        'और कभी कुछ चाहिए हो, राठौड़: जो ठीक से उठाता है, उसे मैं भूलता नहीं।',
        'आणि कधी काही लागलं, राठोड: जो नीट वाहतो, त्याला मी विसरत नाही.',
      ],
      { stay: 1, vo: 1, gap: 0.8 },
    );
    puff();
    yield* S.dip(() => {
      o.leave();
      S.own.splice(S.own.indexOf(o), 1);
      r.put(...G(-1.2, 5.2), S.yaw + 0.4);
      r.hold('R', null);
      i.put(...G(-2.2, 5.0), S.yaw + 1.2);
      r.look = i;
      i.look = r;
      S.cut(S.two(i, r, { d: 2.1 }));
    });
    yield 0.5;
    yield* S.say('imran', ['Did you see his face?', 'चेहरा देखा उसका?', 'चेहरा पाहिलास त्याचा?'], { stay: 1, gap: 0.4 });
    yield* S.say('raghu', ['No. ... He knew my name.', 'नहीं। ... उसे मेरा नाम पता था।', 'नाही. ... त्याला माझं नाव माहीत होतं.'], {
      to: 'imran',
      k: 'close',
      gap: 1.0,
    });
  },
  end(S, c) {
    if (S && S.A.storeman) S.A.storeman.hold('R', null);
    M10.gate.visible = false;
  },
  again: () => M10.show(),
};
SCN.M10_lunch = {
  /* the good spoons lie on sixty years of rent */
  place(S, c) {
    const P = M10AT(),
      W = P.sis,
      F = W.F;
    if (c.show) {
      m10Noon(c, 1);
    }
    if (PL.on) exitVehicle(true);
    c.lift = undefined;
    /* the empty cart a little further on, out of the picture */ A1B.put(c.cart, ...F(0, 3.4), W.yaw);
    S.go(W.x, W.z);
    S.sky({ h: 13.1, rain: 0, cover: 0.25 });
    const ph = c.A.philomena,
      g = c.A.gawde;
    ph.off(...F(3.0, 0.7), W.yaw - PI / 2);
    S.use('philomena', ph);
    S.use('gawde', g);
    g.put(...F(3.3, -2.3), W.yaw + 0.5);
    g.sit(...F(3.3, -2.3), W.yaw + 0.5, Math.max(0, groundAt(...F(3.3, -2.3), 0.4)) + 0.42);
    S.prop('crate', ...F(3.3, -2.3), W.yaw);
    S.hero(...F(2.4, -0.75), W.yaw + PI / 2 - 0.6);
    const y = (c.fy = Math.max(0, groundAt(...F(2.9, -0.2), 0.4)));
    c.dr = (l, h, a) => {
      const q = F(l, a);
      return [q[0], y + h, q[1]];
    };
    const m = M10.drawer;
    m.position.set(...c.dr(2.95, 0.5, 0.0));
    m.rotation.y = W.yaw - PI / 2;
    m.visible = true;
    S.prop('crate', ...F(2.95, 0.0), W.yaw);
    const l = M10.line.m;
    l.position.set(...c.dr(2.95, 0.5145, 0.2));
    l.rotation.set(-PI / 2, W.yaw - PI / 2, 0, 'YXZ');
    l.visible = true;
    S.undo.push(() => {
      m.visible = l.visible = false;
    });
    S.side = -1;
    S.yaw = W.yaw;
  },
  *run(S, c) {
    const r = S.A.raghu,
      p = S.A.philomena,
      g = S.A.gawde,
      D = c.dr;
    p.look = r;
    g.g('eat');
    S.cut(
      S.wide(D(-1.2, 1.4, -2.9), D(3.0, 0.98, -0.6), {
        p2: D(-0.8, 1.35, -2.7),
        d: 6,
        fov: 44,
        see: [r, p, g],
        name: 'lunch in the street',
      }),
    );
    yield 1.0;
    yield* S.say(
      'philomena',
      [
        'The spoons are in the drawer. Take the good ones. You have earned them, the last hundred metres excepted.',
        'चम्मच दराज़ में हैं। अच्छे वाले लेना। कमाए हैं तूने, आख़िरी सौ मीटर छोड़ के।',
        'चमचे खणात आहेत. चांगले घे. कमावलेस तू, शेवटचे शंभर मीटर सोडून.',
      ],
      { stay: 1, gap: 0.3 },
    );
    r.look = D(2.95, 0.55, 0.1);
    r.g('take');
    S.cut(
      S.wide(D(2.25, 1.22, -0.42), D(2.96, 0.52, 0.14), { p2: D(2.35, 1.1, -0.32), d: 9, fov: 36, raw: 1, see: [], name: 'the lining' }),
    );
    yield 1.8;
    yield* S.say('raghu', ['Aunty. What is this?', 'आंटी। ये क्या है?', 'आँटी. हे काय आहे?'], { stay: 1, gap: 0.2 });
    yield* S.say('philomena', ['Lining. Against moths.', 'काग़ज़ बिछाया है। कीड़ों के लिए।', 'कागद अंथरलाय. किडींसाठी.'], { stay: 1, gap: 0.3 });
    yield* S.say(
      'raghu',
      [
        '“Meher Mansion, room 3. March 1964. Eleven rupees. Paid.” ... And April. And May.',
        '“मेहर मैंशन, कमरा 3। मार्च 1964। ग्यारह रुपये। प्राप्त।” ... और अप्रैल। और मई।',
        '“मेहर मॅन्शन, खोली 3. मार्च 1964. अकरा रुपये. मिळाले.” ... आणि एप्रिल. आणि मे.',
      ],
      { stay: 1, gap: 0.5 },
    );
    yield* S.say(
      'philomena',
      [
        'Every month. My mother put them there. The collector came on the second. When Papa died, he came on the third. He had manners.',
        'हर महीने। मेरी माँ ने बिछाई थीं। वसूली वाला दो तारीख़ को आता था। पापा गुज़रे, तो तीन को आया। तमीज़दार आदमी था।',
        'दर महिन्याला. माझ्या आईने अंथरल्या होत्या. वसुलीवाला दोन तारखेला यायचा. पप्पा गेले, तेव्हा तीनला आला. सभ्य माणूस होता.',
      ],
      { to: 'raghu', shot: S.close(p, r, { d: 1.6 }), gap: 0.4 },
    );
    yield* S.say(
      'raghu',
      [
        'That is sixty years of rent. For a room that never existed.',
        'ये साठ साल का किराया है। उस कमरे का, जो कभी था ही नहीं।',
        'हे साठ वर्षांचं भाडं आहे. कधी नसलेल्या खोलीचं.',
      ],
      { to: 'philomena', shot: S.close(r, p, { d: 1.5, ang: 0.2 }), gap: 0.6 },
    );
    yield* S.say(
      'philomena',
      ['Take them. I know where I lived.', 'ले जा। मुझे पता है मैं कहाँ रहती थी।', 'घेऊन जा. मी कुठे राहायचे ते मला माहीत आहे.'],
      { to: 'raghu', shot: S.close(p, r, { d: 1.35, fov: 24 }), gap: 1.4 },
    );
    yield* S.say('gawde', ['The curry is getting cold.', 'करी ठंडी हो रही है।', 'करी गार होतेय.'], {
      shot: S.close(g, null, { d: 1.8 }),
      gap: 0.5,
    });
    S.sfx('ring', ['a parrot: “Room three!”', 'तोता: “कमरा तीन!”', 'पोपट: “खोली तीन!”']);
    yield 1.4;
  },
  end(S, c) {
    M10.drawer.visible = M10.line.m.visible = false;
    void S;
    void c;
  },
  again: () => M10.show(),
};
SCN.M10_sarin = {
  /* the friendliest man of the whole week */
  place(S, c) {
    c.wrote = 0;
    c.ringOn = 0;
    m10Evening(c);
    S.go(...m10At(3, -1));
    S.sky({ h: 18.6, rain: 0, cover: 0.3 });
    GRJ.set({ power: 1, sh0: 1, sh1: 1 });
    if (GRJ.on()) for (const s of RATHOD.sh) s.k = s.w;
    S.hero(...m10At(1.9, -0.9), GRJ.yaw + 0.3);
    const n = S.cast('sarin', ...m10At(3.4, 6.0), GRJ.yaw + PI);
    n.look = null;
    const k = S.cast('kavya', ...m10At(4.75, 0.55), GRJ.yaw - 1.2);
    k.hold('L', 'paper');
    k.look = null;
    S.side = 1;
    S.yaw = GRJ.yaw;
  },
  *run(S, c) {
    const r = S.A.raghu,
      n = S.A.sarin,
      k = S.A.kavya,
      G = m10P,
      B = m10Spot(),
      go = (u, v, a, sp = 1.05) => n.walk(...m10At(u, v), { sp, yaw: GRJ.yaw + a });
    go(2.7, 0.5, PI);
    r.look = n;
    S.cut(S.wide(G(1.2, 1.5, -3.2), G(2.9, 1.25, 2.2), { p2: G(1.35, 1.5, -2.7), d: 7, fov: 42, see: [n], name: 'clean shoes' }));
    yield* S.until(S.there(n), 7);
    yield* S.say(
      'sarin',
      [
        'May I? ... What a floor. One can read forty years in it.',
        'आ सकता हूँ? ... क्या फ़र्श है। इसमें चालीस साल पढ़े जा सकते हैं।',
        'येऊ का? ... काय फरशी आहे. यात चाळीस वर्षं वाचता येतात.',
      ],
      { to: 'raghu', k: 'close', gap: 0.3 },
    );
    yield* S.say('raghu', ['It is oil.', 'तेल है।', 'तेल आहे.'], { to: 'sarin', k: 'close', gap: 0.3 });
    yield* S.dip(() => {
      n.put(...m10At(8.0, -1.75), GRJ.yaw + PI / 2);
      n.look = G(8.95, 1.6, -1.72);
      r.put(...m10At(5.75, -1.15), GRJ.yaw + 2.0);
      r.look = n;
      S.prop('glass', ...m10At(6.42, -1.42), 0, CURB + 0.7625);
      S.cut(S.wide(G(5.5, 1.55, -0.55), G(8.2, 1.35, -1.9), { fov: 40, see: [n], name: 'he admires' }));
    });
    yield* S.say(
      'sarin',
      [
        'And that frame. Handmade. A good face, your father. I am sorry. I mean that.',
        'और ये फ़्रेम। हाथ का बना। अच्छा चेहरा था आपके पिताजी का। अफ़सोस है। दिल से।',
        'आणि ही फ्रेम. हाताने बनवलेली. चांगला चेहरा होता तुमच्या वडिलांचा. वाईट वाटतं. मनापासून.',
      ],
      { stay: 1, gap: 0.4 },
    );
    yield* S.say('raghu', ['Tea?', 'चाय?', 'चहा?'], { to: 'sarin', k: 'close', gap: 0.2 });
    n.look = r;
    n.hold('R', 'glass');
    S.things.length = 0;
    yield* S.say(
      'sarin',
      ['Gladly. ... Ginger! And from a real glass.', 'ज़रूर। ... अदरक! और असली गिलास में।', 'नक्कीच. ... आलं! आणि खऱ्या ग्लासात.'],
      { shot: S.close(n, r, { d: 1.6 }), gap: 0.4 },
    );
    n.walk(...m10At(7.35, -2.45), { sp: 0.8, yaw: GRJ.yaw + 0 });
    S.cut(S.wide(G(6.2, 1.28, -0.95), G(7.05, 0.84, -1.86), { fov: 34, see: [], name: 'where to put it' }));
    yield* S.until(S.there(n), 4);
    n.g('give', { d: 1.1 });
    yield 0.75;
    n.hold('R', null);
    c.glass = S.prop('glass', ...m10At(B[0], B[2]), 0, CURB + B[1]);
    SFX('clink');
    yield 0.8;
    yield* S.say(
      'sarin',
      [
        'N. Sarin. Surya Cityworks. I shall not waste your time. May I use your bonnet?',
        'एन. सरीन। सूर्या सिटीवर्क्स। आपका वक़्त नहीं लूँगा। आपका बोनट इस्तेमाल कर लूँ?',
        'एन. सरीन. सूर्या सिटीवर्क्स. तुमचा वेळ घेणार नाही. तुमचं बॉनेट वापरू का?',
      ],
      { shot: S.close(n, r, { d: 1.7 }), gap: 0.3 },
    );
    yield* S.dip(() => {
      n.put(...m10At(-0.05, -1.45), GRJ.yaw - PI / 2);
      n.look = G(-1.25, 0.95, -1.55);
      r.put(...m10At(0.95, -0.7), GRJ.yaw - 2.2);
      r.look = G(-1.25, 0.95, -1.55);
      k.put(...m10At(1.5, 0.8), GRJ.yaw - 2.5);
      k.look = G(-1.25, 0.95, -1.55);
      S.cut(
        S.wide(G(-0.3, 1.75, -0.35), G(-1.2, 0.93, -1.55), {
          p2: G(-0.45, 1.65, -0.5),
          d: 8,
          fov: 38,
          raw: 1,
          see: [],
          name: 'a finger in the dust',
        }),
      );
    });
    n.g('point', { at: G(-1.25, 0.92, -1.5), d: 2.6 });
    S.sfx('wipe', ['a finger in the dust', 'धूल में एक उँगली', 'धुळीत एक बोट']);
    yield 1.5;
    c.wrote = 1;
    m10Dusty(c, 1);
    yield 2.0;
    yield* S.say('raghu', ['For a roof that leaks.', 'टपकती छत के।', 'गळक्या छपराचे.'], {
      to: 'sarin',
      shot: S.close(r, n, { d: 1.6, ang: 0.2 }),
      gap: 0.3,
    });
    yield* S.say(
      'sarin',
      ['We pay for the place. The roof we take as it is.', 'पैसे जगह के हैं। छत जैसी है वैसी ले लेंगे।', 'पैसे जागेचे आहेत. छप्पर जसं आहे तसं घेऊ.'],
      { to: 'raghu', shot: S.close(n, r, { d: 1.6 }), gap: 0.3 },
    );
    yield* S.say(
      'kavya',
      [
        'One crore twenty lakh. Anna, that is what the letter says too.',
        'एक करोड़ बीस लाख। अण्णा, चिट्ठी में भी यही लिखा है।',
        'एक कोटी वीस लाख. अण्णा, पत्रातही हेच लिहिलंय.',
      ],
      { shot: S.close(k, r, { d: 1.7, ang: 0.2 }), gap: 0.3 },
    );
    yield* S.say(
      'sarin',
      [
        'With the old ledger, of course. For our archive.',
        'पुरानी बही के साथ, ज़ाहिर है। हमारे आर्काइव के लिए।',
        'जुन्या वहीसकट, अर्थातच. आमच्या आर्काइव्हसाठी.',
      ],
      { to: 'raghu', shot: S.two(n, r, { d: 2.3 }), gap: 0.9 },
    );
    yield* S.say('raghu', ['Of course.', 'ज़ाहिर है।', 'अर्थातच.'], { to: 'sarin', shot: S.close(r, n, { d: 1.4, ang: 0.15 }), gap: 0.4 });
    yield* S.say(
      'sarin',
      [
        'Take your time. Until the 30th. And thank you for the tea. Excellent tea.',
        'आराम से सोचिए। 30 तारीख़ तक। और चाय के लिए शुक्रिया। बेहतरीन चाय।',
        'सावकाश विचार करा. 30 तारखेपर्यंत. आणि चहाबद्दल आभार. उत्तम चहा.',
      ],
      { to: 'raghu', shot: S.close(n, r, { d: 1.6 }), gap: 0.3 },
    );
    n.look = null;
    n.walk([m10At(1.9, 0.6), m10At(3.6, 7.2)], { sp: 1.25 });
    S.cut(S.wide(G(2.4, 1.5, -3.6), G(2.3, 1.3, 2.6), { fov: 44, see: [r, k], name: 'he goes' }));
    yield 2.6;
  },
  end(S, c) {
    c.wrote = 1;
    m10Evening(c);
    GRJ.set({ power: 1, sh0: 1, sh1: 1 });
    const k = m10Put(c, 'kavya', ...m10At(4.75, 0.55), GRJ.yaw - 2.2);
    k.hold('L', 'paper');
    k.look = 'me';
    const [x, z] = m10At(1.6, -1.2);
    placePlayer(x, z, GRJ.yaw + 2.0);
    if (S) S.yaw = GRJ.yaw + 2.0;
  },
  again: () => M10.show(),
};
SCN.M10_ring = {
  /* the last picture of the first act: a ring of tea round one line */
  place(S, c) {
    c.wrote = 1;
    c.ringOn = 0;
    m10Evening(c);
    const B = m10Spot();
    S.go(...m10At(6.4, -1.9));
    S.sky({ h: 19.3, rain: 0, cover: 0.35 });
    GRJ.set({ power: 1 });
    const q = GRJ.at('ledger'),
      r = S.hero(q[0], q[2], q[3]);
    r.look = m10P(B[0], 0.8, B[2]);
    c.glass = S.prop('glass', ...m10At(B[0], B[2]), 0, CURB + B[1]);
    const k = c.A.kavya || m10Put(c, 'kavya', ...m10At(5.6, -0.6), GRJ.yaw + 2.4);
    S.use('kavya', k);
    k.put(...m10At(5.55, -0.75), GRJ.yaw + 2.2);
    k.look = r;
    S.side = -1;
    S.yaw = GRJ.yaw + 1.1;
  },
  *run(S, c) {
    const r = S.A.raghu,
      k = S.A.kavya,
      G = m10P,
      B = m10Spot();
    S.cut(S.wide(G(6.55, 1.3, -1.35), G(B[0], 0.82, B[2]), { p2: G(6.62, 1.2, -1.45), d: 6, fov: 34, raw: 1, see: [], name: 'his glass' }));
    r.g('take');
    yield 1.1;
    S.things.length = 0;
    r.hold('R', 'glass');
    c.ringOn = 1;
    m10Page(true);
    SFX('clink');
    yield 1.5;
    yield* S.say(
      'raghu',
      [
        'The floor. The frame. The switch. He looked at everything in this room, except the thing he came for.',
        'फ़र्श। फ़्रेम। स्विच। इस कमरे की हर चीज़ देखी, बस वो नहीं, जिसके लिए आया था।',
        'फरशी. फ्रेम. स्विच. या खोलीतलं सगळं पाहिलं, फक्त ते नाही, ज्यासाठी आला होता.',
      ],
      { shot: S.close(r, k, { d: 1.5, ang: 0.25 }), gap: 0.7 },
    );
    yield* S.say(
      'kavya',
      ['He stood his tea in the middle of it.', 'उसने अपनी चाय ठीक उसी के बीच में रख दी।', 'त्याने चहा बरोब्बर त्याच्या मधोमध ठेवला.'],
      { to: 'raghu', k: 'close', gap: 0.5 },
    );
    yield* S.say('kavya', ['One crore twenty, Anna. For paper.', 'एक करोड़ बीस, अण्णा। काग़ज़ के।', 'एक कोटी वीस, अण्णा. कागदासाठी.'], {
      to: 'raghu',
      k: 'close',
      gap: 0.5,
    });
    yield* S.say(
      'raghu',
      ['Then it must say more than we have read.', 'तो इसमें उससे ज़्यादा लिखा है, जितना हमने पढ़ा है।', 'मग यात आपण वाचलंय त्यापेक्षा जास्त लिहिलंय.'],
      { to: 'kavya', k: 'close', gap: 0.8 },
    );
    r.hold('R', null);
    yield* S.dip(() => {
      r.put(...m10At(-0.1, -1.4), GRJ.yaw - PI / 2);
      r.look = G(-1.25, 0.93, -1.5);
      r.g('wipe', { y: 0.98 });
      k.put(...m10At(1.2, 0.3), GRJ.yaw - 2.5);
      k.look = r;
      S.cut(S.wide(G(-0.55, 1.55, -0.15), G(-1.0, 0.96, -1.5), { fov: 40, see: [r], name: 'he wipes it away' }));
    });
    S.sfx('wipe', ['a cloth, twice across the bonnet', 'एक कपड़ा, दो बार बोनट पर', 'एक फडका, दोनदा बॉनेटवर']);
    yield 1.0;
    c.wrote = 0;
    m10Dusty(c, 0);
    yield 0.6;
    yield* S.say('kavya', ['Anna! The number!', 'अण्णा! वो रक़म!', 'अण्णा! तो आकडा!'], { shot: S.close(k, r, { d: 1.7 }), gap: 0.2 });
    yield* S.say(
      'raghu',
      [
        'It is a customer’s car. It has to be clean by tomorrow.',
        'ग्राहक की गाड़ी है। कल तक साफ़ चाहिए।',
        'गिऱ्हाइकाची गाडी आहे. उद्यापर्यंत स्वच्छ हवी.',
      ],
      { shot: S.close(r, k, { d: 1.6, ang: 0.2 }), gap: 0.9 },
    );
    yield* S.dip(() => {
      r.put(...m10At(4.4, 1.5), GRJ.yaw + 0.4);
      k.put(...m10At(5.2, 1.6), GRJ.yaw);
      S.cut(
        S.wide(G(B[0] - 0.06, 1.34, B[2] - 0.42), G(B[0], 0.8, B[2]), {
          p2: G(B[0] - 0.03, 1.1, B[2] - 0.26),
          d: 9,
          fov: 24,
          raw: 1,
          see: [],
          name: 'the ring on the page',
        }),
      );
    });
    S.sfx('ring', ['somewhere a train, and the lane goes to sleep', 'कहीं एक ट्रेन, और गली सो जाती है', 'कुठेतरी एक ट्रेन, आणि गल्ली झोपी जाते']);
    yield 4.6;
  },
  end(S, c) {
    c.wrote = 0;
    c.ringOn = 0;
    m10Clean();
    GRJ.set({ power: 1, sh0: 1, sh1: 1 });
    const [x, z] = m10At(2.6, 1.6);
    placePlayer(x, z, GRJ.yaw);
    if (S) S.yaw = GRJ.yaw;
  },
  again: () => M10.show(),
};
M10.show = () => {
  const c = { show: 1, A: {} };
  if (M10.c) m10Clean();
  M10.c = c;
  return c;
};
{
  const f = CINE.reelStep;
  CINE.reelStep = function () {
    const R = this.reel;
    f.call(this);
    if (R && !this.reel && M10.c && M10.c.show) m10Clean();
  };
}

/* ============================================================ the mission ============================================================ */
campaign({
  id: 'M10',
  title: 'Old Friends, New Debts',
  dev: 'जुने मित्र, नवी कर्जं',
  act: 'Act I',
  brief: 'Imran has well-paid work. Philomena Lobo has a wardrobe. There is only one evening.',
  at: () => m10At(1.4, 2.9),
  medal: ['Let nothing fall, whichever way you choose', () => !MIS.x.fell],
  medal2: ['Be there with a quarter of the time to spare', () => !!MIS.x.quick],
  films: ['M10_open', 'M10_night', 'M10_split', 'M10_cold', 'M10_lunch', 'M10_sarin', 'M10_ring'],
  faces: ['imran', 'philomena', 'sarin', 'kavya', 'gawde', 'shinde', 'tai'],
  told: [
    'A polite gentleman offers one crore twenty lakh for a roof that leaks, “with the old ledger, of course”. He praised everything in the garage. Only the book he did not look at, and his tea stood on it the whole time.',
    'एक शरीफ़ आदमी टपकती छत के एक करोड़ बीस लाख दे रहा है, “पुरानी बही के साथ, ज़ाहिर है”। गैरेज की हर चीज़ की तारीफ़ की। बस बही की तरफ़ नहीं देखा, और उसकी चाय पूरे वक़्त उसी पर रखी थी।',
    'एक सभ्य गृहस्थ गळक्या छपराचे एक कोटी वीस लाख देतोय, “जुन्या वहीसकट, अर्थातच”. गॅरेजमधल्या प्रत्येक गोष्टीचं कौतुक केलं. फक्त वहीकडे पाहिलं नाही, आणि त्याचा चहा अख्खा वेळ त्याच वहीवर होता.',
  ],
  *run() {
    const k = MIS.take();
    m10Clean();
    A1B.begin(k);
    const c = (M10.c = { A: {}, lost: MIS.x.lost || 0 }),
      bad = w => ({ fail: w });
    MIS.quiet();
    campDay(11);
    GRJ.set({ rustom: 1, power: 1, sh0: 1, sh1: 1 });
    let way = MIS.x.way || (k ? CANON.picked('m10.job') || 'local' : '');
    if (k) MIS.x.way = way;
    ACTI.sky(0, k < 1 ? 10.4 : k > 2 ? 18.6 : way === 'sultan' ? 23.7 : 11.4);
    if (k < 1) {
      yield* film('M10_open', c);
      way = MIS.x.way = yield* m10Choice(c);
      CANON.pick('m10.job', way);
      if (!cineOff()) {
        A1B.dark(() => {});
        yield A1B.wait(0.7);
      }
      MIS.cp(1);
    }
    if (k < 3 && way === 'sultan') {
      if (k < 2) {
        yield* film('M10_night', c);
        const e = yield* m10Catch(c);
        if (e) return bad(e);
        MIS.cp(2);
      } else {
        m10Night(c, 1);
        c.bed = 40 - c.lost;
        const W = M10AT().ward;
        placePlayer(...W.F(1.7, 0.9), W.yaw - PI / 2);
      }
      const e = yield* m10Docks(c);
      if (e) return bad(e);
      yield* film('M10_cold', c);
      CANON.know('archive', 'imran');
      MIS.x.pay = 7500;
      CANON.add('sultan', 8, 'You carried forty boxes without asking');
      CANON.add('imran', 5, 'You came along');
      MIS.cp(3);
    } else if (k < 3) {
      ACTI.sky(0, 11.4);
      if (k < 2) {
        m10Noon(c, 0);
        const W = M10AT().flat;
        placePlayer(...W.F(2.6, -3.1), W.yaw);
        yield* m10Lift(c);
        const e = yield* m10Haul(c, 0);
        if (e) return bad(e);
        MIS.cp(2);
      } else {
        m10Noon(c, 1);
        const B = m10Bus(c),
          q = m10On(c, 0);
        A1B.put(c.cart, B.x, B.z, q[2]);
        c.A.gawde.put(...toWorld(c.cart, 1.4, -1.6), q[2]);
        placePlayer(...toWorld(c.cart, 1.3, 0.2), q[2]);
        c.cart.noEnter = false;
        enterVehicle(c.cart);
      }
      let e = yield* m10Tow(c);
      if (e) return bad(e);
      e = yield* m10Haul(c, 1);
      if (e) return bad(e);
      yield* film('M10_lunch', c);
      CANON.know('rent', 'receipts');
      CANON.know('rent', 'philomena');
      MIS.x.pay = 300;
      CANON.add('trust.workshop', 6, 'You moved Philomena Lobo’s wardrobe');
      CANON.add('imran', -3, 'You left him alone with the boxes');
      CANON.add('tai', 3, 'Philomena told everybody');
      MIS.cp(3);
    }
    campDay(12);
    yield* film('M10_sarin', c);
    CANON.know('offer', 'sarin');
    CANON.know('offer', 'letter');
    CANON.know('offer', 'kavya');
    yield* m10Look(c);
    yield* film('M10_ring', c);
    CANON.biz('garage', { offer: 12000000 });
    return MIS.pay(MIS.x.pay || 300);
  },
});
storyWords(`Fifteen thousand, or three hundred and lunch|पंद्रह हज़ार, या तीन सौ और खाना|पंधरा हजार, की तीनशे आणि जेवण
{act} when the box is in front of you|बक्सा सामने आए, तब {act}|खोकं समोर आलं की {act}
Catch the boxes|बक्से पकड़ें|खोकी झेला
He pays for paper, not for pulp|वो काग़ज़ के पैसे देता है, लुगदी के नहीं|तो कागदाचे पैसे देतो, लगद्याचे नाही
The small lorry|छोटी लॉरी|छोटी लॉरी
Get in and drive  {enter}|बैठें और चलाएँ  {enter}|बसा आणि चालवा  {enter}
The cold store|कोल्ड स्टोरेज|कोल्ड स्टोरेज
The small lorry has given up|छोटी लॉरी ने जवाब दे दिया|छोट्या लॉरीने मान टाकली
Back into the lorry  {enter}|वापस लॉरी में  {enter}|परत लॉरीत  {enter}
At two came the other lorry|दो बजे दूसरी लॉरी आ गई|दोन वाजता दुसरी लॉरी आली
He counts them. Too many lie in the road|वो गिनता है। बहुत सारे सड़क पर पड़े हैं|तो मोजतो. फार जास्त रस्त्यावर पडलीत
Constable Shinde|हवलदार शिंदे|हवालदार शिंदे
A torch in the road. Stop beside it|सड़क पर एक टॉर्च। उसके पास रुकें|रस्त्यात एक टॉर्च. तिच्याजवळ थांबा
Constable Shinde has a question|हवलदार शिंदे को कुछ पूछना है|हवालदार शिंदेंना काहीतरी विचारायचंय
Forty boxes to the cold store at the docks|चालीस बक्से गोदी के कोल्ड स्टोरेज तक|चाळीस खोकी गोदीतल्या कोल्ड स्टोरेजपर्यंत
Lift when he shouts “hau!”  {act}|जब वो “हौ!” बोलें, तब उठाएँ  {act}|ते “हौ!” म्हणतील तेव्हा उचला  {act}
Her sister’s house|उनकी बहन का घर|त्यांच्या बहिणीचं घर
She found somebody else, and he did not get lunch either|उन्हें कोई और मिल गया, और खाना उसे भी नहीं मिला|त्यांना दुसरं कोणी मिळालं, आणि जेवण त्यालाही मिळालं नाही
Back to the crossbar  {enter}|वापस डंडे पर  {enter}|परत दांड्याकडे  {enter}
The last metres to her sister|बहन के घर तक आख़िरी कुछ मीटर|बहिणीपर्यंत शेवटचे काही मीटर
Pull the wardrobe to J S S Road|अलमारी को जे एस एस रोड तक खींचें|कपाट जे एस एस रोडपर्यंत ओढा
The wardrobe survived a war and two husbands. Not you|अलमारी एक जंग और दो पति झेल गई। आपको नहीं|कपाटाने एक युद्ध आणि दोन नवरे झेलले. तुम्हाला नाही
The curry is cold, and she says so|करी ठंडी हो गई, और वो ये बोल भी रही हैं|करी गार झाली, आणि त्या तसं म्हणतायत
Untie the rope|रस्सी खोलें|दोरी सोडा
It stands. Untie the rope, quickly  {act}|बस रुकी है। जल्दी रस्सी खोलें  {act}|बस थांबलीय. पटकन दोरी सोडा  {act}
Hold against the swing  {move}|झटके के उलट सँभालें  {move}|झोक्याच्या विरुद्ध सावरा  {move}
Look at it|इसे देखें|हे बघा
Lift his glass|उसका गिलास उठाएँ|त्याचा ग्लास उचला
He praised everything in this room. What did he not even look at?|उसने इस कमरे की हर चीज़ की तारीफ़ की। किस चीज़ की तरफ़ देखा तक नहीं?|त्याने या खोलीतल्या प्रत्येक गोष्टीचं कौतुक केलं. कशाकडे पाहिलंसुद्धा नाही?
Imran has well-paid work. Philomena Lobo has a wardrobe. There is only one evening.|इमरान के पास अच्छे पैसों का काम है। फ़िलोमेना लोबो के पास एक अलमारी। और दिन एक ही है।|इम्रानकडे चांगल्या पैशांचं काम आहे. फिलोमेना लोबोकडे एक कपाट. आणि दिवस एकच आहे.
Let nothing fall, whichever way you choose|जो भी रास्ता चुनें, कुछ गिरने न दें|कुठलाही मार्ग निवडा, काहीच पडू देऊ नका
Be there with a quarter of the time to spare|चौथाई वक़्त बाक़ी रहते पहुँचें|पाव वेळ शिल्लक असताना पोचा
Start: Old Friends, New Debts|शुरू करें: पुराने दोस्त, नए क़र्ज़|सुरू करा: जुने मित्र, नवी कर्जं`);
