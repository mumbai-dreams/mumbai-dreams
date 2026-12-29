/* ============================================================
   18r  FOOD AND DRINK: held in the hand, bitten away a mouthful at a time, picked from a plate, sipped and steaming;
        standing, walking, on a bench or at the wheel. Paper and cups go into the next bin
   ============================================================ */
/* the same food as it is held: +z is the end he bites, the fingers close round the middle. P(colour) starts a part and says what it is like inside */
const crisp = (g, r, y0, y1, cols, seed, seg = 26) => {
  /* a rough fried ball, flattened */ const R = RNG(seed),
    n = 9,
    h = (y1 - y0) / 2,
    m = (y0 + y1) / 2;
  const b = g.v;
  g.mat(K.plain, cols[0], 0.7);
  g.lathe(
    0,
    0,
    Array.from({ length: n + 1 }, (_, k) => {
      const a = -PI / 2 + (PI * k) / n;
      return [Math.max(0.0004, r * Math.cos(a)), m + h * Math.sin(a)];
    }),
    seg,
  );
  g.rough = (g.rough || []).concat([[b, g.v, 0.0022, seed]]);
};
const bunHalf = (g, r, y0, y1, top, col, seed) => {
  const b = g.v,
    h = y1 - y0;
  g.mat(K.plain, col, top ? 0.42 : 0.75);
  g.lathe(
    0,
    0,
    top
      ? [
          [0.0004, y0],
          [r * 0.6, y0],
          [r * 0.93, y0 + 0.001],
          [r, y0 + h * 0.18],
          [r * 1.01, y0 + h * 0.4],
          [r * 0.94, y0 + h * 0.68],
          [r * 0.74, y0 + h * 0.88],
          [r * 0.42, y0 + h * 0.98],
          [0.0004, y1],
        ]
      : [
          [0.0004, y0],
          [r * 0.55, y0],
          [r * 0.9, y0 + h * 0.1],
          [r, y0 + h * 0.45],
          [r * 1.0, y0 + h * 0.8],
          [r * 0.95, y1 - 0.0005],
          [r * 0.6, y1],
          [0.0004, y1],
        ],
    28,
  );
  g.warp = (g.warp || []).concat([[b, g.v, 3.6]]);
  g.rough = (g.rough || []).concat([[b, g.v, 0.0003, seed]]);
};
/* a page of yesterday's paper round the back */
const paperWrap = (g, r, y0, y1, z0, seed = 3) => {
  const R = RNG(seed),
    n = 22,
    L = [];
  for (let i = 0; i <= n; i++) {
    const a = PI * 0.36 + (PI * 1.28 * i) / n,
      k = r * (1.05 + 0.05 * R()),
      x = Math.sin(a) * k,
      z = z0 + Math.cos(a) * k,
      t = y1 + (R() - 0.5) * 0.012;
    L.push([
      [x * 0.55, y0 - 0.004, z0 + (z - z0) * 0.55],
      [x * 0.98, y0 + 0.006, z0 + (z - z0) * 0.98],
      [x, (y0 + t) / 2, z],
      [x * 1.04, t, z0 + (z - z0) * 1.04],
    ]);
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++) {
      const a = L[i],
        b = L[i + 1],
        sh = 0.86 + 0.14 * R();
      g.mat(K.plain, [0.8 * sh, 0.77 * sh, 0.69 * sh], 0.95);
      g.quad(a[k], b[k], b[k + 1], a[k + 1]);
      g.quad(b[k], a[k], a[k + 1], b[k + 1]);
      if (k && i % 2) {
        g.mat(K.plain, 0x6a675e, 0.95);
        for (let q = 1; q < 5; q++) {
          const f = q / 5,
            P = (u, v) => [0, 1, 2].map(c => lerp(lerp(a[k][c], b[k][c], u), lerp(a[k + 1][c], b[k + 1][c], u), v) * (c === 1 ? 1 : 1.006));
          g.quad(P(0.08, f), P(0.9, f), P(0.9, f + 0.06), P(0.08, f + 0.06));
        }
      }
    }
};
const HANDF = {
  vada(g, P) {
    P('#f1e1b9');
    bunHalf(g, 0.044, -0.03, -0.013, 0, 0xd8a868, 1);
    P('#7c2d14');
    g.mat(K.plain, 0x9a3414, 0.9);
    g.lathe(
      0,
      0,
      [
        [0.0004, -0.0135],
        [0.037, -0.0135],
        [0.039, -0.0118],
        [0.036, -0.0105],
        [0.0004, -0.0105],
      ],
      26,
    );
    P('#e3b13c');
    crisp(g, 0.04, -0.013, 0.012, ['#cf8a26'], 4);
    P('#3f8a34');
    g.mat(K.plain, 0x3d8a34, 0.7);
    g.lathe(
      0,
      0,
      [
        [0.0004, 0.0095],
        [0.039, 0.0095],
        [0.042, 0.0112],
        [0.038, 0.0128],
        [0.0004, 0.0128],
      ],
      26,
    );
    P('#f1e1b9');
    bunHalf(g, 0.045, 0.012, 0.038, 1, 0xa7601f, 2);
    P(null);
    paperWrap(g, 0.05, -0.032, 0.012, 0);
  },
  schez(g, P) {
    P('#f1e1b9');
    bunHalf(g, 0.044, -0.03, -0.013, 0, 0xd8a868, 1);
    P('#c22412');
    g.mat(K.plain, 0xc8240f, 0.5);
    g.lathe(
      0,
      0,
      [
        [0.0004, -0.0135],
        [0.041, -0.0135],
        [0.045, -0.0118],
        [0.04, -0.01],
        [0.0004, -0.01],
      ],
      26,
    );
    P('#e3b13c');
    crisp(g, 0.04, -0.013, 0.012, ['#cf7a26'], 5);
    P('#c22412');
    g.mat(K.plain, 0xc8240f, 0.5);
    g.lathe(
      0,
      0,
      [
        [0.0004, 0.0095],
        [0.041, 0.0095],
        [0.044, 0.0112],
        [0.04, 0.0128],
        [0.0004, 0.0128],
      ],
      26,
    );
    P('#f1e1b9');
    bunHalf(g, 0.045, 0.012, 0.038, 1, 0xa7601f, 6);
    P(null);
    paperWrap(g, 0.05, -0.032, 0.012, 0, 8);
  },
  samosa(g, P) {
    P('#e6c25a');
    const A = [0, -0.016, 0.046],
      n = 9,
      pt = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)),
      T = [
        [0, 0.034, -0.018],
        [-0.042, -0.022, -0.03],
        [0.042, -0.022, -0.03],
      ],
      C = [0, -0.003, -0.026];
    g.mat(K.plain, 0xc98a3a, 0.6);
    const face = (a, b, c, bulge) => {
      const N = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new V3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(),
        W = (u, v) => {
          const w = 1 - u - v,
            h = bulge * 27 * u * v * w * 0.5;
          return [0, 1, 2].map(i => a[i] * w + b[i] * u + c[i] * v + N.getComponent(i) * h);
        };
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n - i; j++) {
          const p = W(i / n, j / n),
            q = W((i + 1) / n, j / n),
            r = W(i / n, (j + 1) / n);
          const t3 = (x, y, z) => {
            const b0 = g.v;
            for (const k of [x, y, z]) g.vert(k[0], k[1], k[2], N.x, N.y, N.z, k[0], k[1]);
            g.tri(b0, b0 + 1, b0 + 2);
          };
          t3(p, q, r);
          if (j < n - i - 1) t3(q, W((i + 1) / n, (j + 1) / n), r);
        }
    };
    const [t, l, r] = T;
    face(A, r, t, 0.01);
    face(A, t, l, 0.01);
    face(A, l, r, 0.006);
    face(t, r, l, 0.008);
    g.mat(K.plain, 0xb87428, 0.6);
    for (const [a, b] of [
      [t, l],
      [t, r],
      [l, r],
    ])
      g.tube(
        Array.from({ length: 9 }, (_, i) => {
          const p = pt(a, b, i / 8),
            s = Math.sin(i * 2.6) * 0.0012;
          return [p[0], p[1] + s, p[2]];
        }),
        0.0028,
        6,
      );
    g.rough = [[0, g.v, 0.0011, 12]];
  },
  bun(g, P) {
    P('#f6ead0');
    bunHalf(g, 0.046, -0.022, 0.0, 0, 0xcf9a55, 7);
    P('#fbe9a6');
    g.mat(K.plain, 0xf8df8c, 0.35);
    g.lathe(
      0,
      0,
      [
        [0.0004, -0.0005],
        [0.044, -0.0005],
        [0.046, 0.0015],
        [0.043, 0.0035],
        [0.0004, 0.0035],
      ],
      26,
    );
    P('#f6ead0');
    bunHalf(g, 0.047, 0.003, 0.03, 1, 0x9c5a22, 8);
  },
  brun(g, P) {
    P('#f6ead0');
    bunHalf(g, 0.043, -0.022, 0.0, 0, 0xb8843f, 17);
    P('#fbe9a6');
    g.mat(K.plain, 0xf8df8c, 0.35);
    g.lathe(
      0,
      0,
      [
        [0.0004, -0.0005],
        [0.042, -0.0005],
        [0.044, 0.0015],
        [0.041, 0.0035],
        [0.0004, 0.0035],
      ],
      26,
    );
    P('#f6ead0');
    bunHalf(g, 0.044, 0.003, 0.032, 1, 0x7c4418, 18);
  },
  pav(g, P) {
    P('#f6ead0');
    bunHalf(g, 0.04, -0.02, 0.024, 1, 0xa9652a, 9);
  },
  cake(g, P) {
    P('#efcf7a');
    const b = g.v;
    g.mat(K.plain, 0xb06c26, 0.7);
    g.lathe(
      0,
      0,
      [
        [0.0004, -0.024],
        [0.026, -0.024],
        [0.031, -0.004],
        [0.034, 0.006],
        [0.031, 0.015],
        [0.02, 0.021],
        [0.0004, 0.023],
      ],
      26,
    );
    g.rough = [[b, g.v, 0.0012, 21]];
    P(null);
    g.mat(K.plain, 0xe8dcc0, 0.9);
    const n = 40;
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n,
        c = (TAU * (i + 1)) / n,
        r = i % 2 ? 0.0285 : 0.0262,
        s = i % 2 ? 0.0262 : 0.0285,
        q = (R, t, y) => [Math.sin(t) * R, y, Math.cos(t) * R];
      g.quad(q(r, a, -0.026), q(s, c, -0.026), q(s * 1.18, c, -0.002), q(r * 1.18, a, -0.002));
      g.quad(q(s, c, -0.026), q(r, a, -0.026), q(r * 1.18, a, -0.002), q(s * 1.18, c, -0.002));
    }
  },
  croll(g, P) {
    P('#fff6e2');
    const b = g.v,
      n = 34;
    g.mat(K.plain, 0xc98638, 0.5);
    for (let i = 0; i < 6; i++) {
      const z = -0.045 + i * 0.0155,
        r = 0.012 + i * 0.0018;
      g.tube(
        Array.from({ length: 23 }, (_, k) => {
          const a = (TAU * k) / 22;
          return [Math.sin(a) * r, Math.cos(a) * r, z + (k / 22) * 0.0155];
        }),
        0.0062,
        7,
      );
    }
    g.rough = [[b, g.v, 0.0006, 23]];
    P('#fff9ec');
    g.mat(K.plain, 0xfffaf0, 0.55);
    for (let q = 0; q < 5; q++) {
      const a = q * 2.4,
        r = q ? 0.008 : 0;
      g.ball(Math.sin(a) * r, Math.cos(a) * r - 0.006, 0.05 + (q ? 0 : 0.004), 0.01, 0.01, 9, 7);
    }
  },
  biscuit(g, P) {
    P('#e2b46a');
    g.mat(K.plain, 0xd9a352, 0.7);
    const n = 7,
      W = 0.021,
      H = 0.0032,
      L = 0.031;
    const V = (x, z, y) => [x, y, z];
    for (let i = 0; i < n; i++)
      for (let k = 0; k < n; k++) {
        const x0 = -W + (2 * W * i) / n,
          x1 = -W + (2 * W * (i + 1)) / n,
          z0 = -L + (2 * L * k) / n,
          z1 = -L + (2 * L * (k + 1)) / n;
        g.quad(V(x0, z1, H), V(x1, z1, H), V(x1, z0, H), V(x0, z0, H));
        g.quad(V(x1, z1, -H), V(x0, z1, -H), V(x0, z0, -H), V(x1, z0, -H));
        if (!i) g.quad(V(x0, z0, -H), V(x0, z1, -H), V(x0, z1, H), V(x0, z0, H));
        if (i === n - 1) g.quad(V(x1, z1, -H), V(x1, z0, -H), V(x1, z0, H), V(x1, z1, H));
        if (k === n - 1) g.quad(V(x0, z1, -H), V(x1, z1, -H), V(x1, z1, H), V(x0, z1, H));
        if (!k) g.quad(V(x1, z0, -H), V(x0, z0, -H), V(x0, z0, H), V(x1, z0, H));
      }
    g.mat(K.plain, 0xb98038, 0.8);
    for (const x of [-0.012, -0.004, 0.004, 0.012])
      for (const z of [-0.022, -0.011, 0, 0.011, 0.022]) g.bx(x, H, z, 0.0016, 0.0004, 0.0016);
  },
  khari(g, P) {
    P('#f0d9a0');
    g.mat(K.plain, 0xdba456, 0.6);
    const R = RNG(5),
      n = 8;
    for (let l = 0; l < 7; l++) {
      const y = -0.011 + l * 0.0034,
        w = 0.02 - (l % 2) * 0.0015,
        z0 = -0.04 + R() * 0.003,
        z1 = 0.04 - R() * 0.003;
      g.mat(K.plain, [0xdba456, 0xe8c07a, 0xc98a3c][l % 3], 0.6);
      for (let k = 0; k < n; k++) {
        const a = lerp(z0, z1, k / n),
          b = lerp(z0, z1, (k + 1) / n),
          h = 0.0026,
          d = Math.sin(k * 1.7 + l) * 0.0008;
        g.box(-w, y + d, a, w, y + h + d, b);
      }
    }
  },
  ladoo(g, P) {
    P('#e8902a');
    const b = g.v;
    crisp(g, 0.023, -0.022, 0.022, ['#e58a1e'], 31, 24);
    g.mat(K.plain, 0x9a5a28, 0.6);
    const R = RNG(3);
    for (let q = 0; q < 5; q++) {
      const a = R() * TAU,
        e = R.r(0.2, 1.2);
      g.ball(Math.sin(a) * Math.cos(e) * 0.0222, Math.sin(e) * 0.0215, Math.cos(a) * Math.cos(e) * 0.0222, 0.0028, 0.0022, 6, 4);
    }
  },
  paan(g, P) {
    P('#7a2a1a');
    g.mat(K.plain, 0x2f7a2c, 0.35);
    const T = [
        [0, -0.004, 0.03],
        [-0.026, -0.004, -0.022],
        [0.026, -0.004, -0.022],
      ],
      U = T.map(p => [p[0] * 0.8, 0.013, p[2] * 0.8 - 0.001]);
    const f = (a, b, c) => {
      const N = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new V3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(),
        i = g.v;
      for (const k of [a, b, c]) g.vert(k[0], k[1], k[2], N.x, N.y, N.z, k[0], k[2]);
      g.tri(i, i + 1, i + 2);
    };
    f(U[0], U[2], U[1]);
    f(T[0], T[1], T[2]);
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      g.quad(T[j], T[i], U[i], U[j]);
      g.quad(T[i], T[j], U[j], U[i]);
    }
    g.mat(K.plain, 0x8a1410, 0.5);
    g.ball(0, 0.015, -0.004, 0.005, 0.004, 8, 5);
    g.mat(K.wood, 0xd8b878, 0.7);
    g.tube(
      [
        [0, 0.024, -0.004],
        [0, -0.002, -0.003],
      ],
      0.0007,
      5,
    );
  },
  bits(g, P) {
    P(null);
    const R = RNG(9);
    for (let q = 0; q < 6; q++) {
      g.mat(K.plain, [0xd8b04a, 0xc98a2c, 0xe6cf8a][q % 3], 0.7);
      g.ball(R.r(-0.01, 0.01), R.r(-0.004, 0.006), R.r(-0.004, 0.012), R.r(0.003, 0.005), 0.003, 7, 4);
    }
  },
};
/* way: bite / sip / straw / dish; n mouthfuls; hot: steam; left: what he is left with; cr: colour of the crumbs; g: held model (bite) */
const EATS = {
  vada: { g: 'vada', n: 5, hot: 1, left: 'paper', cr: '#dba552' },
  schez: { g: 'schez', n: 5, hot: 1, left: 'paper', cr: '#dba552' },
  samosa: { g: 'samosa', n: 4, hot: 1, left: 'paper', cr: '#c98a3a' },
  bunmaska: { g: 'bun', n: 5, cr: '#e8cf9c' },
  brun: { g: 'brun', n: 5, cr: '#b8843f' },
  pavs: { g: 'pav', n: 4, left: 'paper', cr: '#e8cf9c' },
  cake: { g: 'cake', n: 3, left: 'paper', cr: '#d8a040' },
  creamroll: { g: 'croll', n: 4, left: 'paper', cr: '#d8a868' },
  biscuit: { g: 'biscuit', n: 2, left: 'packet', cr: '#d9a352' },
  ration: { g: 'biscuit', n: 3, cr: '#d9a352' },
  nankhatai: { g: 'biscuit', n: 2, cr: '#e6cf8a' },
  chikki: { g: 'biscuit', n: 3, cr: '#b87a30' },
  toast: { g: 'khari', n: 3, cr: '#c98a3c' },
  khari: { g: 'khari', n: 3, cr: '#e8c07a' },
  ladoo: { g: 'ladoo', n: 2, cr: '#e8902a' },
  paan: { g: 'paan', n: 1, left: 'paper' },
  elaichi: { g: 'bits', n: 1 },
  saunf: { g: 'bits', n: 2 },
  chips: { g: 'bits', n: 3, left: 'packet', cr: '#e6c34a' },
  farsan: { g: 'bits', n: 3, left: 'packet', cr: '#d8b04a' },
  tinfruit: { w: 'dish', n: 4, left: 'tin' },
};
const eatWay = k =>
  EATS[k] ||
  (/^(bhaji|cutlet|wada|egg|idli|misal|kheema|curry|dosa|poori|thali|fishthali|fruitplate|gulab|jalebi)$/.test(k)
    ? (EATS[k] = { w: 'dish', n: /thali|dosa|curry|misal|kheema/.test(k) ? 7 : 5, hot: !/fruitplate|gulab/.test(k) })
    : (EATS[k] = {
        w: k === 'coconutw' ? 'straw' : 'sip',
        n: 4,
        hot: /^(chai|chai2|coffee)$/.test(k),
        left: /^(chai|chai2|coffee)$/.test(k) ? 'cup' : /milk|ors/.test(k) ? 'packet' : null,
      }));
/* what a mouthful does to the shape: everything in front of the teeth moves back to the edge they left, and shows its inside */
const EATG = {};
function biteAt(j, a, z1, rb) {
  const X = [0, -0.52, 0.52, 0, -0.4, 0.4, 0],
    row = [0, 0.55, 0.55, 1.5, 2.0, 2.0, 2.9];
  return [X[j % 7] * a, z1 + rb * 0.3 - row[j % 7] * rb * 0.82];
}
function eatGeo(name, s) {
  const id = name + s;
  if (EATG[id]) return EATG[id];
  const g = new GB(3000),
    parts = [];
  const P = c => {
    if (parts.length) parts[parts.length - 1][1] = g.v;
    parts.push([g.v, 0, c === null ? null : srgb(c)]);
  };
  HANDF[name](g, P, s);
  parts[parts.length - 1][1] = g.v;
  const G = g.geo(),
    p = G.attributes.position,
    N = G.attributes.normal,
    C = G.attributes.aCol;
  for (const [a, b, q] of g.warp || [])
    for (let i = a; i < b; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        r = hyp(x, z);
      if (r < 1e-5) continue;
      const c = Math.abs(x / r),
        d = Math.abs(z / r),
        f = Math.pow(Math.pow(c, q) + Math.pow(d, q), -1 / q);
      p.setX(i, x * f);
      p.setZ(i, z * f);
    }
  for (const [a, b, h, sd] of g.rough || [])
    for (let i = a; i < b; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        n = Math.sin(x * 410 + sd) * Math.sin(y * 530 + sd * 2) * Math.sin(z * 470 + sd * 3) + 0.5 * Math.sin(x * 990 + z * 830 + sd);
      p.setXYZ(i, x + N.getX(i) * n * h, y + N.getY(i) * n * h, z + N.getZ(i) * n * h);
      const t = 1 + n * clamp(h * 60, 0.035, 0.2);
      C.setXYZ(i, sat(C.getX(i) * t), sat(C.getY(i) * t), sat(C.getZ(i) * t));
    }
  let a = 0,
    z1 = -1;
  for (const [u, v, c] of parts)
    if (c)
      for (let i = u; i < v; i++) {
        a = Math.max(a, Math.abs(p.getX(i)));
        z1 = Math.max(z1, p.getZ(i));
      }
  const rb = Math.max(0.011, a * 0.62),
    R = RNG(77);
  for (const [u, v, c] of parts) {
    if (!c) continue;
    for (let i = u; i < v; i++) {
      const x = p.getX(i);
      let z = p.getZ(i),
        y = p.getY(i),
        cut = null;
      for (let j = 0; j < s; j++) {
        const [bx, bz] = biteAt(j, a, z1, rb),
          dx = x - bx;
        if (Math.abs(dx) >= rb) continue;
        /* teeth leave a row of small scallops */ const e =
          bz - Math.sqrt(rb * rb - dx * dx) + 0.0011 * Math.cos(Math.asin(dx / rb) * 13) + 0.0008 * Math.sin(y * 900 + j);
        if (z > e) {
          z = e;
          cut = [bx - x, bz - z];
        }
      }
      if (!cut) continue;
      const l = hyp(cut[0], cut[1]) || 1,
        k = 0.84 + 0.26 * R();
      p.setZ(i, z);
      N.setXYZ(i, cut[0] / l, 0.15 * (R() - 0.5), cut[1] / l);
      C.setXYZ(i, Math.sqrt(sat(c[0] * k)), Math.sqrt(sat(c[1] * k)), Math.sqrt(sat(c[2] * k)));
    }
  }
  p.needsUpdate = N.needsUpdate = C.needsUpdate = true;
  G.computeBoundingBox();
  G.userData.z1 = z1;
  return (EATG[id] = G);
}
/* a plate gets emptier: whole pieces go one after the other, the one he is at gets smaller */
function dishGeo(k, s, n) {
  const id = k + ':' + s;
  if (EATG[id]) return EATG[id];
  const G0 = wareGeo(k),
    G = G0.clone(),
    p = G.attributes.position,
    m = p.count,
    id_ = new Map(),
    up = Array.from({ length: m }, (_, i) => i),
    find = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    };
  for (let i = 0; i < m; i++) {
    const q = Math.round(p.getX(i) * 4e3) + ',' + Math.round(p.getY(i) * 4e3) + ',' + Math.round(p.getZ(i) * 4e3);
    if (id_.has(q)) up[find(i)] = find(id_.get(q));
    else id_.set(q, i);
  }
  const ix = G.index.array;
  for (let i = 0; i < ix.length; i += 3) {
    const a = find(ix[i]);
    up[find(ix[i + 1])] = a;
    up[find(ix[i + 2])] = a;
  }
  const S = new Map();
  for (let i = 0; i < m; i++) {
    const r = find(i);
    let q = S.get(r);
    if (!q) S.set(r, (q = { v: [], b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }));
    q.v.push(i);
    const c = [p.getX(i), p.getY(i), p.getZ(i)];
    for (let e = 0; e < 3; e++) {
      q.b[e] = Math.min(q.b[e], c[e]);
      q.b[e + 3] = Math.max(q.b[e + 3], c[e]);
    }
  }
  const w = q => Math.max(q.b[3] - q.b[0], q.b[5] - q.b[2]),
    wn = q => Math.min(q.b[3] - q.b[0], q.b[5] - q.b[2]),
    L = [...S.values()].sort((a, b) => wn(b) - wn(a)),
    W = w(L[0]),
    srf = G.attributes.aSrf;
  /* the plate is the widest piece; bowls and rims are metal or china round a hollow */ const lay = q => srf.getX(q.v[0]),
    pl = lay(L[0]),
    food = L.filter(q => q !== L[0] && (w(q) < W * 0.8 || wn(q) < W * 0.4) && !(lay(q) === pl && pl !== srf.getX(L[L.length - 1].v[0])));
  food.sort((a, b) => a.b[4] - b.b[4]).reverse();
  const tot = food.length,
    gone = (tot * s) / n;
  food.forEach((q, i) => {
    const f = 1 - sat(gone - i);
    if (f > 0.999) return;
    const cx = (q.b[0] + q.b[3]) / 2,
      cz = (q.b[2] + q.b[5]) / 2,
      y0 = q.b[1];
    const lx = q.b[3] - q.b[0],
      lz = q.b[5] - q.b[2],
      kx = lx > lz * 1.8 ? f : lz > lx * 1.8 ? 1 : Math.sqrt(f),
      kz = lz > lx * 1.8 ? f : lx > lz * 1.8 ? 1 : Math.sqrt(f);
    for (const v of q.v)
      p.setXYZ(
        v,
        cx + (p.getX(v) - cx) * kx,
        y0 + (p.getY(v) - y0) * Math.pow(f, 0.7) - (f < 0.01 ? 0.003 : 0),
        cz + (p.getZ(v) - cz) * kz * (f < 0.01 ? 0 : 1),
      );
  });
  p.needsUpdate = true;
  return (EATG[id] = G);
}
/* ---------- the act of eating ---------- */
const MORSEL = {
  bhaji: '#c98a2c',
  cutlet: '#8a4a20',
  wada: '#c07a2a',
  egg: '#f0c23a',
  idli: '#f4f0e6',
  misal: '#c23a1a',
  kheema: '#8a4a2a',
  curry: '#d8702a',
  dosa: '#c98a3c',
  poori: '#d8a040',
  thali: '#efe6cc',
  fishthali: '#d8a060',
  fruitplate: '#e2483a',
  gulab: '#6a2a12',
  jalebi: '#f08a1a',
  tinfruit: '#f2c23a',
};
const BEAT = { bite: 1.5, sip: 1.65, straw: 1.8, dish: 1.3 },
  FOODM = { a: null, b: null },
  morselGeo = k => {
    const id = 'mo_' + k;
    if (EATG[id]) return EATG[id];
    const g = new GB(200);
    g.mat(K.plain, MORSEL[k] || 0xd8b070, 0.7);
    if (k === 'panipuri') {
      g.ball(0, -0.004, 0, 0.0205, 0.0225, 14, 10, undefined, -1);
      g.mat(K.plain, '#55702a', 0.12);
      g.disc(0, 0.0186, 0, 0.0085, 12);
    } else {
      g.ball(0, 0, 0, 0.011, 0.009, 9, 6);
      g.ball(0.007, 0.003, 0.004, 0.007, 0.006, 8, 5);
    }
    return (EATG[id] = g.geo());
  };
function eatNow(k) {
  const E = eatWay(k),
    w = E.w || 'bite';
  if (LIFE.eat) eatEnd(LIFE.eat, true);
  LIFE.meals++;
  const hands = PL.item || PL.weapon === 'bat' || (typeof WPN !== 'undefined' && WPN.cur);
  if (PL.on && (w === 'dish' || PL.on.S.craft)) {
    SND.jingle('blip');
    return;
  }
  if (!PL.on && hands) {
    munch(w, 0);
    return;
  }
  PL.act = null;
  LIFE.eat = {
    k,
    E,
    w,
    n: E.n,
    t: 0,
    d: 0.45 + E.n * BEAT[w],
    drink: w === 'sip' || w === 'straw' ? 1 : 0,
    s: 0,
    u: 0,
    x: PL.x,
    z: PL.z,
    v: PL.on || null,
    st: 0,
  };
}
/* k 0..1: how near the mouth; b: which mouthful; q: place inside it */
const eatAt = e => {
  const u = Math.max(0, (e.t - 0.3) / BEAT[e.w]),
    b = Math.min(e.n - 1, Math.floor(u)),
    q = u - b;
  return { b, q, k: e.t < 0.3 ? 0 : smooth(0, 0.24, q) * (1 - smooth(0.4, 0.62, q)) };
};
const eater = c => {
  const e = LIFE.eat;
  return !!e && (e.v ? PL.on === e.v && c === e.v.hd : !PL.on && c === PL.person && c.st !== 'down');
};
/* left hand for a plate, right for everything else; the driver keeps his left on the wheel */
const _fw = new V3(),
  _lf = new V3(),
  _mo = new V3(),
  _ct = new V3(),
  _hn = new V3(),
  _pn = new V3(),
  _foq = new THREE.Quaternion(),
  _foq2 = new THREE.Quaternion(),
  _fe = new THREE.Euler();
function palmAt(R, th) {
  /* middle of the palm, th out from it */ const w = (R ? 13 : 9) * 3,
    i = (R ? 43 : 28) * 3,
    m = (R ? 46 : 31) * 3,
    p = (R ? 52 : 37) * 3;
  const ax = WP[i] - WP[w],
    ay = WP[i + 1] - WP[w + 1],
    az = WP[i + 2] - WP[w + 2],
    bx = WP[p] - WP[w],
    by = WP[p + 1] - WP[w + 1],
    bz = WP[p + 2] - WP[w + 2];
  _pn.set(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx).normalize();
  if (!R) _pn.negate();
  return _hn.set(WP[w] * 0.3 + WP[m] * 0.7, WP[w + 1] * 0.3 + WP[m + 1] * 0.7, WP[w + 2] * 0.3 + WP[m + 2] * 0.7).addScaledVector(_pn, th);
}
/* where the thing in the right hand ought to be, and how it is turned */
function foodPose(c, e) {
  const { b, q, k } = eatAt(e),
    yaw = c.yaw + (c.dyaw || 0),
    m = boneM(5);
  _mo.set(0, 1.601, 0.128).applyMatrix4(m);
  _fw.set(Math.sin(yaw), 0, Math.cos(yaw));
  _lf.set(Math.cos(yaw), 0, -Math.sin(yaw));
  const sit = !!e.v;
  let tilt = 0,
    th = 0.03;
  if (e.w === 'bite' && HANDF[e.E.g].at) {
    /* held by its end, the other end up at the mouth */ const z = HANDF[e.E.g].at(b),
      T = 0.8;
    tilt = -T;
    _ct.copy(_mo).addScaledVector(_fw, Math.cos(T) * z + 0.01);
    _ct.y -= Math.sin(T) * z + 0.004;
    th = 0.026;
  } else if (e.w === 'bite') {
    const g = eatGeo(e.E.g, 0),
      z1 = g.userData.z1,
      a = g.boundingBox.max.x,
      rb = Math.max(0.011, a * 0.62),
      [bx, bz] = biteAt(b, a, z1, rb);
    tilt = lerp(0.55, 0.12, k);
    _ct
      .copy(_mo)
      .addScaledVector(_fw, bz - rb * 0.5 + 0.004)
      .addScaledVector(_lf, bx * 0.8);
    _ct.y -= 0.004;
    th = Math.min(0.034, (g.boundingBox.max.y - g.boundingBox.min.y) / 2 + 0.004);
    e.off = [0, 0];
  } else if (e.w === 'sip' || e.w === 'straw') {
    const g = wareGeo(e.k),
      B = g.boundingBox,
      s = cupS(e),
      h = (B.max.y - B.min.y) * s,
      r = Math.min(B.max.x, B.max.z) * s;
    tilt = e.w === 'straw' ? 0.3 * k : lerp(0.04, 0.72 + 0.13 * b, k);
    /* the rim stays at the lip while the glass tips */ const c_ = Math.cos(tilt),
      s_ = Math.sin(tilt),
      up = h * 0.5,
      ry = up * c_ - r * s_,
      rz = up * s_ + r * c_;
    _ct.copy(_mo).addScaledVector(_fw, e.w === 'straw' ? rz + 0.055 : rz + 0.002);
    _ct.y -= e.w === 'straw' ? ry + 0.055 : ry + 0.003;
    th = Math.min(0.045, r + 0.006);
  } else {
    _ct.copy(_mo).addScaledVector(_fw, 0.012);
    _ct.y -= 0.006;
    th = 0.012;
  }
  /* at rest: before the chest. From a plate: back to the plate */ const d = e.w === 'dish';
  _bv2
    .copy(_mo)
    .addScaledVector(_fw, d ? 0.235 : sit ? 0.2 : 0.245)
    .addScaledVector(_lf, d ? 0.035 : -0.1);
  _bv2.y -= d ? 0.285 : sit ? 0.27 : 0.315;
  if (d) {
    _bv2.x += Math.sin(b * 2.3) * 0.025;
    _bv2.z += Math.cos(b * 1.7) * 0.02;
  }
  const arc = Math.sin(k * PI) * 0.03;
  _ct.lerpVectors(_bv2, _ct, k);
  _ct.addScaledVector(_fw, arc);
  _fe.set(tilt, yaw + PI, 0, 'YXZ');
  _foq.setFromEuler(_fe);
  return { k, b, q, th, tilt };
}
const cupS = e => {
  const g = wareGeo(e.k),
    B = g.boundingBox,
    h = B.max.y - B.min.y,
    w = Math.max(B.max.x - B.min.x, B.max.z - B.min.z);
  return e.k === 'coconutw' ? Math.min(1, 0.17 / w) : Math.min(1, 0.19 / h, 0.085 / Math.min(B.max.x - B.min.x, B.max.z - B.min.z));
};
{
  const pp = procPost;
  procPost = function (c) {
    pp(c);
    if (!eater(c) || NBn < 30) return;
    const e = LIFE.eat,
      w = smooth(0, 0.28, e.t) * (1 - smooth(e.d - 0.22, e.d, e.t));
    if (w <= 0) return;
    const P = foodPose(c, e);
    e.pose = P;
    /* twice: first to learn how the hand lies when it is there, then so that the palm, not the wrist, is at the right place */
    const tx = _ct.x,
      ty = _ct.y,
      tz = _ct.z,
      px = lerp(-0.8, -0.7, P.k),
      py = lerp(-0.9, -0.55, P.k);
    reach(c, 'R', tx - _lf.x * 0.05 - _fw.x * 0.02, ty - 0.06, tz - _lf.z * 0.05 - _fw.z * 0.02, px, py, -0.15, w, true);
    for (let i = 0; i < 2; i++) {
      palmAt(true, P.th);
      reach(c, 'R', tx - (_hn.x - WP[39]), ty - (_hn.y - WP[40]), tz - (_hn.z - WP[41]), px, py, -0.15, w, true);
    }
    if (e.w === 'dish' || (e.w === 'straw' && !e.v)) {
      _ct.set(tx, ty, tz);
      if (e.w === 'dish') {
        _ct.copy(_mo).addScaledVector(_fw, 0.245).addScaledVector(_lf, 0.045);
        _ct.y -= 0.315;
      } else {
        _ct.addScaledVector(_lf, 0.05);
        _ct.y -= 0.02;
      }
      const ax = _ct.x,
        ay = _ct.y,
        az = _ct.z;
      reach(c, 'L', ax + _lf.x * 0.06, ay - 0.03, az + _lf.z * 0.06, 0.8, -0.9, -0.2, w, true);
      palmAt(false, 0.02);
      reach(c, 'L', ax - (_hn.x - WP[27]), ay - (_hn.y - WP[28]) - 0.01, az - (_hn.z - WP[29]), 0.8, -0.9, -0.2, w, true);
    }
  };
}
{
  const pr = procPre;
  procPre = function (c) {
    pr(c);
    if (!eater(c)) return;
    const e = LIFE.eat,
      { q, k } = eatAt(e);
    /* the head comes to meet the food, the mouth opens, then he chews */ adj(5, 1, 0, 0, 0.1 * k);
    const open = e.drink
        ? 0.1 * smooth(0.16, 0.26, q) * (1 - smooth(0.42, 0.5, q))
        : 0.3 * smooth(0.1, 0.24, q) * (1 - smooth(0.3, 0.37, q)),
      chew = !e.drink && e.s && !PL.dead ? smooth(0.4, 0.48, q) * (0.05 + 0.05 * Math.sin(e.t * 15)) : 0;
    if (NBn > 22) adj(22, 1, 0, 0, open + chew);
    if (typeof closeHand === 'function') {
      closeHand(c, false, e.w === 'dish' ? 0.55 : 0.42);
      if (e.w === 'dish') closeHand(c, true, 0.18);
    }
  };
}
function foodMesh(slot, geo) {
  let m = FOODM[slot];
  if (!m) {
    m = FOODM[slot] = new THREE.Mesh(geo, MAT.kit);
    m.matrixAutoUpdate = false;
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.layers.set(LAYER_DYN);
    scene.add(m);
  }
  m.geometry = geo;
  m.visible = true;
  m.matrixWorldNeedsUpdate = true;
  return m;
}
/* called right after his body has been drawn: the bones are still his */
function eatDraw(c) {
  if (!eater(c)) return;
  const e = LIFE.eat,
    P = e.pose;
  if (!P || e.t < 0.12 || e.t > e.d - 0.1) return;
  foodPose(c, e);
  palmAt(true, P.th);
  const at = _hn.clone();
  if (e.w === 'bite') {
    if (e.s >= e.n && !HANDF[e.E.g].at) return;
    const m = foodMesh('a', eatGeo(e.E.g, Math.min(e.s, e.n)));
    m.matrix.compose(at, _foq, _sc.set(1, 1, 1));
  } else if (e.w !== 'dish') {
    const g = wareGeo(e.k),
      B = g.boundingBox,
      s = cupS(e),
      m = foodMesh('a', g);
    _bv.set((-(B.max.x + B.min.x) / 2) * s, (-(B.max.y + B.min.y) / 2) * s, (-(B.max.z + B.min.z) / 2) * s).applyQuaternion(_foq);
    m.matrix.compose(at.add(_bv), _foq, _sc.set(s, s, s));
  } else {
    const g = dishGeo(e.k, e.s, e.n),
      B = g.boundingBox || wareGeo(e.k).boundingBox,
      s = Math.min(1, 0.21 / (B.max.x - B.min.x));
    palmAt(false, 0);
    const m = foodMesh('b', g);
    _fe.set(0, c.yaw + (c.dyaw || 0) + PI, 0, 'YXZ');
    _foq2.setFromEuler(_fe);
    m.matrix.compose(_bv.set(_hn.x, _hn.y + 0.016 - B.min.y * s, _hn.z).addScaledVector(_fw, 0.02), _foq2, _sc.set(s, s, s));
    if (P.q < 0.42 && P.k > 0.02) {
      const q = foodMesh('a', morselGeo(e.k));
      q.matrix.compose(at, _foq, _sc.set(1, 1, 1));
    }
  }
  e.at = at;
}
{
  const pb = pplBegin;
  pplBegin = function () {
    pb();
    if (FOODM.a) FOODM.a.visible = false;
    if (FOODM.b) FOODM.b.visible = false;
  };
}
/* a crunch, a soft bite, a slurp: three short noises */
function munch(w, hard) {
  const A = TUNES.C;
  if (!A) return;
  const t = A.currentTime,
    n = w === 'sip' || w === 'straw' ? 1 : hard ? 4 : 2;
  for (let i = 0; i < n; i++) {
    const L = w === 'sip' ? 0.34 : w === 'straw' ? 0.5 : hard ? 0.045 : 0.07,
      b = A.createBuffer(1, Math.ceil(A.sampleRate * L), A.sampleRate),
      d = b.getChannelData(0);
    for (let k = 0; k < d.length; k++)
      d[k] =
        (Math.random() * 2 - 1) *
        (w === 'sip' || w === 'straw' ? 0.5 + 0.5 * Math.sin((k / A.sampleRate) * 190) : Math.random() < 0.3 ? 1 : 0.2);
    const s = A.createBufferSource(),
      f = A.createBiquadFilter(),
      g = A.createGain(),
      at = t + i * (0.05 + Math.random() * 0.03);
    s.buffer = b;
    f.type = 'bandpass';
    f.Q.value = w === 'sip' ? 2.2 : 1.2;
    const f0 = w === 'sip' ? 900 : w === 'straw' ? 500 : hard ? 2600 : 700;
    f.frequency.setValueAtTime(f0, at);
    if (n === 1) f.frequency.linearRampToValueAtTime(f0 * 2.4, at + L);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(w === 'sip' || w === 'straw' ? 0.05 : 0.07, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0006, at + L);
    s.connect(f);
    f.connect(g);
    g.connect(TUNES.out);
    s.start(at);
    s.stop(at + L);
  }
}
const mistAt = (x, y, z, o) => {
  if (FX.P.length < 440)
    FX.P.push(Object.assign({ x, y, z, vx: 0, vy: 0, vz: 0, t: 0, life: 1, sz: 0.01, gr: 0.03, a: 0.2, g: 0, c: 1 }, o));
};
/* what remains, and what the city thinks of it */
const LEFT = {
  paper: 'The paper goes in his pocket until the next bin',
  cup: 'The empty glass goes back on the counter',
  packet: 'The empty packet goes in his pocket until the next bin',
  tin: 'The empty tin goes in his pocket until the next bin',
  leaf: 'The leaf bowl goes in the next bin. A cow would take it too',
  cob: 'The bare cob travels with him to the next bin',
};
function eatEnd(e, fast) {
  if (LIFE.eat !== e) return;
  LIFE.eat = null;
  const l = e.E.left;
  if (l && l !== 'cup') {
    LIFE.trash = Math.min(20, (LIFE.trash || 0) + 1);
    if (!LIFE.seen.trash) {
      LIFE.seen.trash = 1;
      UI.toast(LEFT[l]);
    }
  }
  const f = e.fin;
  f && f();
}
HOOK.sim.push(dt => {
  /* hunger: a full stomach lasts about half an hour of play. It never hurts, he only gets out of breath sooner */ if (
    GAME.on &&
    !GAME.lock &&
    !PL.dead
  ) {
    LIFE.food = Math.max(0, (LIFE.food ?? 80) - dt / 19);
    if (LIFE.food < 15 && !PL.on && PL.st > 70) PL.st = 70;
    if (LIFE.food < 15 && !LIFE.hung) {
      LIFE.hung = 1;
      UI.say(
        'Arjun',
        pickL([
          'My stomach is doing the talking now.',
          'One vada pav. Is that too much to ask of this city?',
          'Even the horn sounds hungry.',
        ]),
        3,
      );
    }
    if (LIFE.food > 30) LIFE.hung = 0;
  }
  const e = LIFE.eat;
  if (!e) return;
  if (e.v ? PL.on !== e.v : PL.on) {
    eatEnd(e, true);
    return;
  }
  const p = PL.person;
  if (!e.v && (p.st === 'down' || PL.sea > 0)) {
    if (e.at && !e.drink) burst('hit', e.at.x, e.at.y, e.at.z, 3);
    LIFE.eat = null;
    UI.toast(e.drink ? 'Spilled. All of it.' : 'There goes lunch.');
    return;
  }
  /* running, fighting and riding with both hands: the food waits */ if (
    e.v ? e.v.S.two && Math.abs(e.v.v) > 0.6 : PL.sp > 4.4 || PL.air || PL.act || PL.fightT > 0
  ) {
    e.wait = 1;
    if (eatAt(e).k < 0.05) return;
  }
  const a = eatAt(e);
  e.t += dt;
  const z = eatAt(e),
    was = e.t - dt >= 0.3 && a.b === z.b && a.q < 0.34 && z.q >= 0.34;
  if (was) {
    e.s = Math.min(e.n, z.b + 1);
    const E = e.E,
      h = e.at;
    munch(e.w, /samosa|toast|khari|biscuit|chikki|ration|chips|farsan|bhaji|jalebi|dosa|bhutta|puri|bhel|toastw|singdana/.test(e.k));
    if (h && E.cr && e.w === 'bite') {
      const c = srgb(E.cr);
      for (let i = 0; i < 9; i++)
        mistAt(h.x + (fxr() - 0.5) * 0.03, h.y, h.z + (fxr() - 0.5) * 0.03, {
          vx: (fxr() - 0.5) * 0.5,
          vy: 0.1 + fxr() * 0.3,
          vz: (fxr() - 0.5) * 0.5,
          life: 0.55,
          sz: 0.0022 + fxr() * 0.0025,
          gr: 0,
          a: 0.95,
          g: 7,
          tint: c.map(v => v * 0.8),
        });
    }
  }
  if (e.E.hot && e.at && (e.u -= dt) < 0) {
    e.u = 0.09;
    mistAt(e.at.x + (fxr() - 0.5) * 0.02, e.at.y + 0.035, e.at.z + (fxr() - 0.5) * 0.02, {
      vx: (fxr() - 0.5) * 0.05 + (p.vx || 0) * 0.3,
      vy: 0.16 + fxr() * 0.08,
      vz: (fxr() - 0.5) * 0.05 + (p.vz || 0) * 0.3,
      life: 0.9 + fxr() * 0.4,
      sz: 0.01,
      gr: 0.045,
      a: 0.1,
      g: -0.03,
      c: 1.15,
    });
  }
  /* plates belong to the stall */ if (e.w === 'dish' && !e.E.left) {
    const d = hyp(PL.x - e.x, PL.z - e.z);
    if (d > 6 && !e.st) {
      e.st = 1;
      UI.say(
        'Stall owner',
        pickL(['My plate, bhau! The plate!', 'Eat here! The plate has a family.', 'That plate came with the shop!']),
        2.4,
      );
    }
    if (d > 11) {
      eatEnd(e, true);
      UI.toast('He hands the plate to the boy who ran after him');
      return;
    }
  }
  if (e.t > e.d) eatEnd(e);
});
/* bins: MAP.props type 11 are the wet and dry pairs */
const BINS = [];
HOOK.load.push(() => {
  const P = MAP.props;
  for (let i = 0; i < P.n; i++) if (P.t[i] === 11) BINS.push([P.x[i], P.z[i]]);
});
HOOK.act.push(() => {
  if (!(LIFE.trash > 0) || PL.on || PL.item) return null;
  for (const b of BINS)
    if (Math.abs(b[0] - PL.x) < 1.7 && hyp(b[0] - PL.x, b[1] - PL.z) < 1.7)
      return {
        txt: 'Empty his pockets into the bin',
        fn: () => {
          const n = LIFE.trash;
          LIFE.trash = 0;
          LIFE.bin = (LIFE.bin || 0) + n;
          PL.pickT = 0.42;
          SND.thud(0.2);
          UI.toast(n > 4 ? 'The bin has eaten better than he has today' : 'Clean Mumbai, one paper at a time');
          if (LIFE.bin >= 5 * ((LIFE.binR || 0) + 1)) {
            LIFE.binR = (LIFE.binR || 0) + 1;
            respect(1);
          }
          saveSoon();
        },
      };
  return null;
});
/* one small bowl under the clock: it shows only when he could eat something, and how badly */
{
  const b = document.createElement('div');
  b.id = 'belly';
  b.setAttribute('role', 'img');
  b.style.cssText = 'opacity:0;transition:opacity .5s;height:24px;line-height:0;padding:0;margin:2px 0';
  b.innerHTML =
    '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff3d6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 1px 2px #000a)"><defs><clipPath id="bellyc"><rect x="0" y="21" width="24" height="24"/></clipPath></defs><path d="M3 11.500h18a9 9 0 0 1-6.200 8.500h-5.600A9 9 0 0 1 3 11.500z" fill="#e8a01a" stroke="none" clip-path="url(#bellyc)"/><path d="M3 11.500h18a9 9 0 0 1-6.200 8.500h-5.600A9 9 0 0 1 3 11.500zM9 8c-1.300-1.300 1.300-2.200 0-4M14 8c-1.300-1.300 1.300-2.200 0-4"/></svg>';
  const m = document.getElementById('money');
  if (m && m.appendChild) m.appendChild(b);
  let was = -1,
    t = 0;
  HOOK.sim.push(dt => {
    if ((t -= dt) > 0) return;
    t = 0.6;
    const f = LIFE.food ?? 80,
      on = f < 32 && GAME.on,
      k = on ? Math.round(f / 4) : 99;
    if (k === was) return;
    was = k;
    b.style.opacity = on ? 1 : 0;
    b.setAttribute('aria-label', f < 15 ? 'Very hungry' : 'Hungry');
    const r = b.querySelector && b.querySelector('rect');
    if (r) r.setAttribute('y', (20 - 8.5 * sat(f / 32)).toFixed(1));
    const p = b.querySelectorAll ? b.querySelectorAll('path') : [];
    if (p[1]) p[1].setAttribute('stroke', f < 15 ? '#ff8a5a' : '#fff3d6');
  });
}
