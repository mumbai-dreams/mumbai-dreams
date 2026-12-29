/* ============================================================
   10d  STOCK: the things shops, carts and stalls have on show, each modelled once and stamped where needed.
        Fruit has its own skin, sacks are jute, cartons are printed, tins and packets carry (invented) labels.
   ============================================================ */
/* cells of the picture sheets, as [u, v, width, height] with a hair of margin */
const qCell = (i, nx, ny, m = 0.006) => {
  const w = 1 / nx,
    h = 1 / ny,
    c = i % nx,
    r = (i / nx) | 0;
  return [c * w + m * w, 1 - (r + 1) * h + m * h, w * (1 - 2 * m), h * (1 - 2 * m)];
};
const FRU = ['citrus', 'apple', 'mango', 'onion'].reduce((o, k, i) => ((o[k] = qCell(i, 2, 2, 0.012)), o), {}),
  VEG = ['banana', 'husk', 'greens', 'fried'].reduce((o, k, i) => ((o[k] = qCell(i, 2, 2, 0.012)), o), {}),
  BOXC = ['side', 'label', 'top', 'plain'].reduce((o, k, i) => ((o[k] = qCell(i, 2, 2, 0.004)), o), {});
const PKT = i => qCell(i, 4, 4, 0.01),
  JAR = i => qCell(i, 4, 2, 0.012),
  PRT = {
    police: [0, 0.755, 1, 0.24],
    low: [0, 0.505, 1, 0.24],
    rice: [0.004, 0.256, 0.49, 0.24],
    dal: [0.506, 0.256, 0.49, 0.24],
    chai: [0.004, 0.006, 0.242, 0.238],
    card: i => [0.254 + (i % 3) * 0.25, i < 3 ? 0.129 : 0.004, 0.242, 0.117],
  };
/* skins: which cell, which tints */
const FRUITS = {
  orange: [FRU.citrus, ['#e2701a', '#d9831f', '#e0641a']],
  mosambi: [FRU.citrus, ['#b9b23c', '#a9b04a']],
  apple: [FRU.apple, ['#a8201c', '#b53a24', '#8f1a1e']],
  mango: [FRU.mango, ['#e0a62c', '#d8942a', '#b9ad3c']],
  onion: [FRU.onion, ['#8a3a4e', '#9c4a58', '#a8605a']],
  tomato: [FRU.apple, ['#c42a18', '#d23c1c']],
  chikoo: [FRU.mango, ['#8a6238', '#7d5830']],
  guava: [FRU.mango, ['#a9bd5c', '#c0c872']],
};
for (const k in FRUITS) FRUITS[k][1] = FRUITS[k][1].map(h => srgb(h).map(v => Math.min(1, v * 1.35 + 0.012)));
let STOCK = null;
/* push a ball in and out so it is a tuft, not a ball: from vertex b on, round (x, y, z), k = how much. Depends only on the place, so the seam stays shut */
function tuft(g, b, x, y, z, k) {
  const P = g.p.a;
  for (let i = b * 3; i < g.v * 3; i += 3) {
    const a = P[i] - x,
      c = P[i + 1] - y,
      d = P[i + 2] - z,
      s = 1 / (Math.abs(a) + Math.abs(c) + Math.abs(d) + 1e-4),
      n = 1 + (k * (Math.sin(a * s * 9.1 + x * 40) + Math.sin(c * s * 11.3 + 1.7 + z * 30) + Math.sin(d * s * 10.2 + 4.1))) / 2;
    P[i] = x + a * n;
    P[i + 1] = y + c * n;
    P[i + 2] = z + d * n;
  }
}
function stock() {
  /* every thing twice: near, and a far one of a few faces. q = 1 asks for the far one */
  const S = {},
    mk = (k, n, f) => {
      S[k] = [];
      for (let i = 0; i < n; i++) {
        const g = new GB(900),
          sd = k.length * 733 + k.charCodeAt(0) * 57 + k.charCodeAt(k.length - 1) * 11 + i * 6007,
          o = f(g, RNG(sd), i, 0) || {},
          h = g.ix.n;
        f(g, RNG(sd), i, 1);
        S[k].push(Object.assign(g.proto(h), o));
      }
    };
  /* a slatted crate of sawn timber: three slats a side with dark gaps between. The side to the wall is left out */
  const crate = (g, w, d, h, q) => {
    const X = w / 2,
      Z = d / 2;
    if (q) {
      g.mat(K.timber, [0.62, 0.58, 0.52], 0.5);
      g.box(-X, 0, -Z, X, h, Z, 'dbt');
      return;
    }
    g.mat(K.rubber, 0x1c1712, 0.5);
    g.box(-X + 0.012, 0.01, -Z, X - 0.012, h - 0.02, Z - 0.012, 'dbt');
    g.mat(K.timber, 0xf0e6d4, 0.5);
    const n = 3,
      sh = (h / n) * 0.8;
    for (let i = 0; i < n; i++) {
      const y = 0.01 + (i * h) / n;
      g.box(-X, y, Z - 0.012, X, y + sh, Z, 'dblr');
      for (const s of [-1, 1]) g.box(s > 0 ? X - 0.012 : -X, y, -Z, s > 0 ? X : -X + 0.012, y + sh, Z, s > 0 ? 'dblf' : 'dbrf');
    }
    for (const s of [-1, 1]) g.box(s * X - (s > 0 ? 0.036 : 0), 0, Z - 0.002, s * X + (s > 0 ? 0 : 0.036), h + 0.012, Z + 0.01, 'db');
  };
  /* fruit packed in rows and heaped; cell from the fruit sheet, tint in slot 1, each with a shade of its own */
  const heap = (g, R, w, d, y, r, cell, top, sq, q) => {
    if (q) {
      g.slot(K.fruit, 1, 0.5, 0, 0.72);
      const b = g.v;
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 4; i++) {
          const e = i % 3 && j % 2,
            k = (i + j) & 1;
          g.slot(K.fruit, 1, 0.5, 0, k ? 0.92 : 0.5);
          g.vert(
            (i / 3 - 0.5) * w,
            y + (j === 1 && e ? r * 2.6 : r * 0.8) + (k ? r * 0.3 : 0),
            (j / 2 - 0.5) * d,
            (i - 1.5) * 0.3,
            0.85,
            (j - 1) * 0.4,
            cell[0] + (cell[2] * i) / 3,
            cell[1] + (cell[3] * j) / 2,
          );
        }
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 3; i++) {
          const a = b + j * 4 + i;
          g.tri(a, a + 4, a + 5);
          g.tri(a, a + 5, a + 1);
        }
      return;
    }
    const nx = Math.max(2, Math.floor(w / (r * 1.82))),
      nz = Math.max(2, Math.floor(d / (r * 1.8))),
      put = (x, Y, z, low) => {
        g.slot(K.fruit, 1, 0.5, 0, R.r(0.8, 1.08));
        g.ball(x + R.r(-0.004, 0.004), Y, z + R.r(-0.004, 0.004), r * R.r(0.94, 1.06), r * sq, 7, 2, cell, low, R() * TAU);
      };
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        if (i === 0 || i === nx - 1 || j === nz - 1 || !top) put(((i + 0.5 - nx / 2) * w) / nx, y, ((j + 0.5 - nz / 2) * d) / nz, 0.05);
    if (top)
      for (let i = 0; i < nx - 1; i++)
        for (let j = 0; j < nz - 1; j++)
          if (R.b(0.94)) put(((i + 1 - nx / 2) * w) / nx, y + r * 1.22 * R.r(0.9, 1.08), ((j + 1 - nz / 2) * d) / nz, -0.05);
  };
  const cardOn = (g, x, y, z, i, yaw) => {
    g.push();
    g.sub(x, y, z, yaw);
    g.mat(K.bamboo, 0xffffff, 0.5);
    g.box(-0.003, -0.02, -0.003, 0.003, 0.12, 0.003, 'tdb');
    g.mat(K.print, 0xffffff, 0.5);
    const c = PRT.card(i);
    g.boxUV(-0.062, 0.085, 0, 0.062, 0.145, 0.003, { f: c, b: c });
    g.pop();
  };
  for (const k in FRUITS)
    mk('c_' + k, 2, (g, R, i, q) => {
      crate(g, 0.5, 0.42, 0.23, q);
      const r = { onion: 0.04, tomato: 0.04, apple: 0.043, mango: 0.05, chikoo: 0.04, guava: 0.044 }[k] || 0.043;
      if (!q) {
        g.mat(K.coir, 0xd8c8a0, 0.6);
        g.quad([-0.24, 0.17, 0.2], [0.24, 0.17, 0.2], [0.24, 0.17, -0.2], [-0.24, 0.17, -0.2]);
        if (i) cardOn(g, 0.12, 0.3, 0.08, (k.length + i) % 6, 0.2);
      }
      heap(g, R, 0.47, 0.39, 0.215, r, FRUITS[k][0], 1, k === 'mango' ? 0.82 : k === 'onion' ? 0.9 : 0.96, q);
      return { w: 0.54 };
    });
  /* leaf vegetables tied in bunches */
  mk('greens', 2, (g, R, i, q) => {
    crate(g, 0.56, 0.42, 0.2, q);
    for (let n = 0; n < (q ? 1 : 9); n++) {
      const x = q ? 0 : -0.19 + (n % 3) * 0.19 + R.r(-0.02, 0.02),
        z = q ? 0 : -0.12 + ((n / 3) | 0) * 0.12,
        r = q ? 0.24 : R.r(0.085, 0.11),
        t = R.r(0.8, 1.1);
      g.mat(K.veg, [t, t * R.r(0.94, 1.06), t * 0.9], 0.6);
      const B = g.v;
      g.ball(
        x,
        0.2,
        z,
        r,
        q ? 0.1 : r * 0.8,
        q ? 5 : 8,
        q ? 2 : 3,
        [VEG.greens[0] + R() * 0.06, VEG.greens[1], VEG.greens[2] * 0.85, VEG.greens[3]],
        0,
        R() * 6,
      );
      if (!q) tuft(g, B, x, 0.2, z, 0.16);
    }
    return { w: 0.6 };
  });
  /* hands of bananas on their stalk */
  const banana = (g, x, y, z, a, len, r, k) => {
    const P = [];
    for (let i = 0; i <= 3; i++) {
      const t = i / 3,
        e = t * 1.5,
        o = 0.1 + 0.46 * Math.sin(e);
      P.push([x + Math.cos(a) * len * o, y - len * t * 0.82 + len * 0.1 * Math.cos(e * 2), z + Math.sin(a) * len * o]);
    }
    const b = g.v;
    g.mat(K.veg, [k, k, k], 0.5);
    g.tube(P, r, 5, r * 0.5);
    /* skin runs the length of the fruit */ const U = g.uv.a;
    for (let n = b, m = 0; n < g.v; n++, m++) {
      U[n * 2] = VEG.banana[0] + (VEG.banana[2] * (m % 6)) / 5;
      U[n * 2 + 1] = VEG.banana[1] + VEG.banana[3] * (1 - ((m / 6) | 0) / 3);
    }
  };
  mk('bananas', 2, (g, R, i, q) => {
    if (q) {
      g.mat(K.veg, 0xffffff, 0.5);
      const c = VEG.banana;
      g.lathe(
        0,
        0,
        [
          [0.03, 0.16],
          [0.13, 0.24],
          [0.12, 0.56],
          [0.03, 0.66],
        ],
        5,
      );
      const U = g.uv.a;
      for (let n = g.v - 24; n < g.v; n++) {
        U[n * 2] = c[0] + (0.2 * (n % 6)) / 5;
        U[n * 2 + 1] = c[1] + 0.1 + (0.3 * (((n / 6) | 0) % 4)) / 3;
      }
      return;
    }
    for (let h = 0; h < 4; h++)
      for (let n = 0; n < 5; n++) banana(g, 0, 0.62 - h * 0.115, 0, h * 0.8 + (n / 5) * 4.6 + R.r(-0.1, 0.1), 0.19, 0.021, R.r(0.86, 1.08));
    g.mat(K.timber, 0xb9c06a, 0.5);
    g.tube(
      [
        [0, 0.16, 0],
        [0.01, 0.45, 0.005],
        [0, 0.8, 0],
      ],
      0.02,
      4,
      0.014,
    );
    return { w: 0.4 };
  });
  /* green coconuts with their tops off, a dry one here and there */
  mk('coconuts', 2, (g, R, i, q) => {
    if (q) {
      g.mat(K.leather, [0.22, 0.32, 0.08], 0.5);
      g.ball(0, 0.02, 0, 0.4, 0.44, 6, 2, null, 0);
      return;
    }
    let n = 0;
    for (const [ny, nz, y] of [
      [4, 3, 0.1],
      [3, 2, 0.25],
      [2, 1, 0.39],
    ])
      for (let a = 0; a < ny; a++)
        for (let b = 0; b < nz; b++) {
          const x = (a - (ny - 1) / 2) * 0.205 + R.r(-0.01, 0.01),
            z = (b - (nz - 1) / 2) * 0.19 + R.r(-0.01, 0.01),
            dry = n++ % 6 === 5;
          if (nz === 3 && b === 1 && a > 0 && a < 3) continue;
          if (dry) {
            g.mat(K.veg, 0xffffff, 0.5);
            g.ball(x, y, z, 0.088, 0.1, 7, 3, VEG.husk, -0.5, R() * 6);
          } else {
            const k = R.r(0.8, 1.1);
            g.mat(K.leather, [0.25 * k, 0.37 * k, 0.09 * k], 0.5);
            g.ball(x, y, z, 0.1, 0.115, 7, 3, null, -0.5, R() * 6);
            if (ny === 2) {
              g.mat(K.timber, 0xf6efd8, 0.5);
              g.disc(x, y + 0.106, z, 0.04, 6);
            }
          }
        }
    return { w: 0.84 };
  });
  /* jute sack, rim rolled down, heaped with grain (slot 1), the print of the mill on its belly; or tied shut */
  const sack = (g, R, open, q) => {
    const r = 0.2,
      wob = R.r(0, 6),
      W = a => 1 + 0.05 * Math.sin(a * 3 + wob) + 0.03 * Math.sin(a * 5 + wob * 2),
      seg = q ? 5 : 11,
      pr = open
        ? q
          ? [
              [r, 0],
              [r * 1.18, 0.2],
              [r * 1.1, 0.42],
            ]
          : [
              [r * 0.92, 0],
              [r * 1.16, 0.07],
              [r * 1.17, 0.24],
              [r * 1.03, 0.39],
              [r * 1.15, 0.43],
              [r * 1.12, 0.4],
            ]
        : q
          ? [
              [r, 0],
              [r * 1.12, 0.22],
              [r * 0.3, 0.56],
            ]
          : [
              [r * 0.9, 0],
              [r * 1.12, 0.07],
              [r * 1.12, 0.3],
              [r * 0.95, 0.46],
              [r * 0.34, 0.56],
              [r * 0.44, 0.64],
              [r * 0.28, 0.66],
            ];
    g.mat(K.jute, 0xffffff, 0.5);
    const b = g.v;
    let L = 0;
    for (let k = 0; k < pr.length; k++) {
      if (k) L += hyp(pr[k][0] - pr[k - 1][0], pr[k][1] - pr[k - 1][1]);
      const p = pr[Math.max(0, k - 1)],
        e = pr[Math.min(pr.length - 1, k + 1)],
        dr = e[0] - p[0],
        dy = e[1] - p[1],
        l = hyp(dr, dy) || 1;
      for (let j = 0; j <= seg; j++) {
        const a = (j / seg) * TAU,
          w = W(a),
          s = Math.sin(a),
          c = Math.cos(a);
        g.vert(s * pr[k][0] * w, pr[k][1], c * pr[k][0] * w, (s * dy) / l, -dr / l, (c * dy) / l, a * r, L);
      }
    }
    for (let k = 0; k < pr.length - 1; k++)
      for (let j = 0; j < seg; j++) {
        const i = b + k * (seg + 1) + j,
          m = i + seg + 1;
        g.tri(i, i + 1, m + 1);
        g.tri(i, m + 1, m);
      }
    if (!q) {
      const cell = R.b(0.5) ? PRT.rice : PRT.dal,
        d = r * 1.18;
      g.mat(K.print, 0xffffff, 0.5);
      const B = g.v;
      for (let j = 0; j < 2; j++)
        for (let i = 0; i <= 4; i++) {
          const a = lerp(-0.62, 0.62, i / 4),
            y = j ? 0.305 : 0.125,
            w = W(a < 0 ? a + TAU : a) * (d + 0.008) * (j ? 0.965 : 1);
          g.vert(Math.sin(a) * w, y, Math.cos(a) * w, Math.sin(a), 0, Math.cos(a), cell[0] + (cell[2] * i) / 4, cell[1] + cell[3] * j);
        }
      for (let i = 0; i < 4; i++) {
        g.tri(B + i, B + i + 1, B + i + 6);
        g.tri(B + i, B + i + 6, B + i + 5);
      }
    }
    if (open) {
      g.slot(K.grain, 1, 0.5);
      g.ball(0, 0.385, 0, r * 1.02, 0.085, q ? 5 : 10, q ? 1 : 2, null, 0.02);
      if (!q) {
        g.mat(K.galv, 0xffffff, 0.5, 0.6);
        g.push();
        g.sub(0.05, 0.47, 0.03, 0.8);
        g.lathe(
          0,
          0,
          [
            [0.028, 0],
            [0.034, 0.05],
          ],
          6,
        );
        g.box(-0.006, 0.02, 0.03, 0.006, 0.035, 0.13, 'db');
        g.pop();
      }
    } else if (!q) {
      g.mat(K.rope, 0xc8b48a, 0.5);
      g.lathe(
        0,
        0,
        [
          [r * 0.36, 0.55],
          [r * 0.41, 0.565],
          [r * 0.36, 0.58],
        ],
        7,
      );
    }
    return { w: 0.5 };
  };
  mk('sack', 3, (g, R, i, q) => sack(g, R, 1, q));
  mk('sackshut', 2, (g, R, i, q) => sack(g, R, 0, q));
  /* cartons: printed sides, taped top */
  const carton = (g, x, y, z, w, h, d, yaw, t = 1) => {
    g.push();
    g.sub(x, y, z, yaw);
    g.mat(K.carton, [t, t * 0.985, t * 0.96], 0.5);
    g.boxUV(-w / 2, 0, -d / 2, w / 2, h, d / 2, { f: BOXC.side, b: BOXC.plain, l: BOXC.label, r: BOXC.label, t: BOXC.top });
    g.pop();
  };
  mk('cartons', 5, (g, R, i, q) => {
    let y = 0;
    const n = [2, 3, 1, 2, 3][i],
      W = R.r(0.4, 0.5);
    for (let k = 0; k < n; k++) {
      const w = W * R.r(0.88, 1),
        h = R.r(0.2, 0.32),
        d = w * R.r(0.72, 0.85);
      carton(g, R.r(-0.02, 0.02), y, R.r(-0.015, 0.015), w, h, d, R.r(-0.07, 0.07) + (R.b(0.3) ? PI : 0), R.r(0.86, 1.06));
      y += h;
    }
    if (i === 4) carton(g, W * 0.92, 0, 0.02, W * 0.8, 0.26, 0.3, 0.15, 0.95);
    return { w: i === 4 ? 1.0 : 0.56 };
  });
  /* small boxes on a trestle, for chemists and electricians */
  mk('packs', 2, (g, R, i, q) => {
    g.mat(K.timber, 0xffffff, 0.5);
    g.box(-0.36, 0.4, -0.2, 0.36, 0.425, 0.2, 'bd');
    if (!q) {
      for (const s of [-1, 1]) g.bx(s * 0.32, 0, 0.16, 0.035, 0.4, 0.035, 'tdb');
      g.box(-0.33, 0.12, -0.17, 0.33, 0.14, 0.17, 'db');
    }
    carton(g, -0.12, 0.14, 0, 0.34, 0.18, 0.26, 0.05);
    let x = -0.33;
    while (x < 0.26) {
      const w = R.r(0.09, 0.16),
        h = R.r(0.1, 0.2),
        c = PKT(R.i(0, 15));
      g.mat(K.packet, 0xffffff, 0.7);
      g.boxUV(x, 0.425, -0.14, x + w, 0.425 + h, 0.1, q ? { f: c, t: c } : { f: c, l: c, r: c, t: PKT(R.i(0, 15)) });
      x += w + 0.012;
    }
    return { w: 0.76 };
  });
  /* 15 kg oil tins, some stood on others */
  mk('tins', 2, (g, R, i, q) => {
    for (const [x, y, z] of i
      ? [
          [-0.13, 0, 0],
          [0.13, 0, 0.01],
          [0, 0.35, 0],
        ]
      : [
          [-0.13, 0, 0],
          [0.13, 0, 0.02],
        ]) {
      const c = PKT([2, 10, 0, 6][R.i(0, 3)]),
        a = x - 0.117,
        b = x + 0.117;
      g.mat(K.packet, 0xffffff, 0.8, 0.25);
      g.boxUV(a, y + 0.008, z - 0.117, b, y + 0.335, z + 0.117, q ? { f: c, l: c, r: c, t: c } : { f: c, l: c, r: c });
      if (q) continue;
      g.mat(K.galv, 0xffffff, 0.5, 0.7);
      g.box(a - 0.003, y, z - 0.12, b + 0.003, y + 0.014, z + 0.12, 'db');
      g.box(a - 0.003, y + 0.333, z - 0.12, b + 0.003, y + 0.347, z + 0.12, 'db');
      g.cyl(x + 0.06, y + 0.347, z + 0.05, 0.024, y + 0.358, 0.024, 6);
      g.tube(
        [
          [x - 0.05, y + 0.347, z],
          [x, y + 0.372, z],
          [x + 0.03, y + 0.347, z],
        ],
        0.005,
        3,
      );
    }
    return { w: 0.54 };
  });
  /* strings of packets hung from the awning */
  mk('strip', 3, (g, R, i, q) => {
    const c = PKT(i * 5 + R.i(0, 3));
    for (let k = 0; k < 6; k++) {
      const y = -0.06 - k * 0.145,
        a = R.r(-0.35, 0.35),
        ca = Math.cos(a),
        sa = Math.sin(a);
      g.mat(K.packet, 0xffffff, 0.8, 0.3);
      g.sheet(
        q ? 1 : 2,
        1,
        (u, v) => {
          const x = (u - 0.5) * 0.105,
            z = u === 0.5 ? 0.018 : 0;
          return [x * ca + z * sa, y - v * 0.135, -x * sa + z * ca, 1, 0.25 + k * 0.06];
        },
        (u, v) => [c[0] + c[2] * u, c[1] + c[3] * (1 - v)],
        { back: q ? 0 : 1 },
      );
    }
    if (!q) {
      g.mat(K.rope, 0xd8d4c8, 0.5);
      g.tube(
        [
          [0, 0.02, 0],
          [0, -0.08, 0],
        ],
        0.003,
        3,
      );
    }
    return { w: 0.13 };
  });
  /* buckets, mugs, basins: bright moulded plastic (slots 1..3). rim: only the lip shows, the rest sits inside its neighbour */
  const pail = (g, sl, x, y, z, r, h, rim, q) => {
    g.slot(K.plastic, sl, 0.5);
    g.lathe(
      x,
      z,
      rim
        ? [
            [r * 0.94, y + h * 0.78],
            [r * 1.05, y + h * 0.95],
            [r * 1.05, y + h],
            [r * 0.92, y + h * 0.97],
          ]
        : [
            [r * 0.74, y],
            [r * 0.97, y + h * 0.94],
            [r * 1.05, y + h],
            [r * 0.92, y + h * 0.97],
            [r * 0.8, y + h * 0.45],
          ],
      q ? 5 : 10,
    );
  };
  mk('buckets', 3, (g, R, i, q) => {
    if (q) {
      pail(g, 1 + (i % 3), 0, 0, 0, 0.16, 0.4, 0, 1);
      if (i) pail(g, 1 + ((i + 1) % 3), 0.33, 0, 0.05, 0.19, 0.17, 0, 1);
      return;
    }
    for (let k = 0; k < 4; k++) pail(g, 1 + ((k + i) % 3), 0, k * 0.055, 0, 0.155, 0.27, k > 0);
    g.mat(K.metal, 0xc9ccce, 0.5, 0.6);
    g.tube(
      [
        [-0.155, 0.43, 0],
        [-0.09, 0.54, 0.05],
        [0.09, 0.54, 0.05],
        [0.155, 0.43, 0],
      ],
      0.004,
      3,
    );
    if (i) {
      for (let k = 0; k < 3; k++) pail(g, 1 + ((k + i + 1) % 3), 0.33, k * 0.035, 0.05, 0.19, 0.11, k > 0);
      pail(g, 1 + (i % 3), 0.3, 0.2, 0.05, 0.06, 0.1);
    }
    return { w: i ? 0.72 : 0.36 };
  });
  /* steel drum with rolled hoops, chipped paint */
  mk('drum', 2, (g, R, i, q) => {
    const r = 0.19,
      h = i ? 0.58 : 0.44;
    g.slot(K.paint, 1, 0.5, 0.2);
    g.lathe(
      0,
      0,
      q
        ? [
            [r, 0],
            [r, h],
            [0.01, h],
          ]
        : [
            [r, 0],
            [r, h * 0.33 - 0.012],
            [r + 0.01, h * 0.33],
            [r, h * 0.33 + 0.012],
            [r, h * 0.66 - 0.012],
            [r + 0.01, h * 0.66],
            [r, h * 0.66 + 0.012],
            [r + 0.006, h],
            [r - 0.01, h - 0.014],
            [0.01, h - 0.014],
          ],
      q ? 6 : 11,
    );
    return { w: 0.42 };
  });
  /* brooms: sheaves of coconut-leaf sticks bound at the neck, and long-handled ones, in a bucket */
  mk('brooms', 2, (g, R, i, q) => {
    pail(g, 1, 0, 0, 0, 0.13, 0.25, 0, q);
    if (q) {
      g.mat(K.coir, 0xffffff, 0.5);
      g.tube(
        [
          [0, 0.15, 0],
          [0.05, 0.95, 0.03],
        ],
        0.05,
        4,
        0.12,
      );
      return;
    }
    for (let n = 0; n < 6; n++) {
      const a = (n / 6) * TAU + R.r(-0.2, 0.2),
        t = R.r(0.05, 0.11),
        x = Math.cos(a),
        z = Math.sin(a),
        h = R.r(0.82, 1.0);
      if (n % 3) {
        g.mat(K.coir, R.p([0xffffff, 0xe8d8b0, 0xd8b890]), 0.5);
        g.tube(
          [
            [x * 0.05, 0.06, z * 0.05],
            [x * (0.05 + t * 0.5), h * 0.52, z * (0.05 + t * 0.5)],
            [x * (0.075 + t * 1.2), h * 1.06, z * (0.075 + t * 1.2)],
          ],
          0.016,
          5,
          0.058,
        );
        g.slot(K.plastic, 1 + (n % 3), 0.5);
        g.tube(
          [
            [x * (0.05 + t * 0.45), h * 0.44, z * (0.05 + t * 0.45)],
            [x * (0.05 + t * 0.55), h * 0.56, z * (0.05 + t * 0.55)],
          ],
          0.03,
          5,
          0.034,
        );
      } else {
        g.mat(K.bamboo, 0xffffff, 0.5);
        g.tube(
          [
            [x * 0.05, 0.06, z * 0.05],
            [x * (0.07 + t), 1.22, z * (0.07 + t)],
          ],
          0.011,
          4,
        );
        g.mat(K.coir, 0xffffff, 0.5);
        g.tube(
          [
            [x * (0.07 + t), 1.2, z * (0.07 + t)],
            [x * (0.085 + t * 1.1), 1.46, z * (0.085 + t * 1.1)],
          ],
          0.03,
          5,
          0.075,
        );
      }
    }
    return { w: 0.36 };
  });
  mk('coil', 2, (g, R, i, q) => {
    g.mat(i ? K.cable : K.rope, i ? 0xffffff : 0xd8c08a, 0.5);
    if (q) {
      g.lathe(
        0,
        0,
        [
          [0.17, 0],
          [0.18, 0.08],
          [0.12, 0.08],
        ],
        6,
      );
      return;
    }
    for (let k = 0; k < 4; k++) {
      const r = 0.17 - (k > 2 ? 0.03 : 0) + R.r(-0.01, 0.01),
        P = [];
      for (let n = 0; n <= 10; n++) {
        const a = (n / 10) * TAU + k;
        P.push([Math.cos(a) * r, 0.02 + (k % 3) * 0.034 + 0.008 * Math.sin(a * 2), Math.sin(a) * r]);
      }
      g.tube(P, 0.019, 4);
    }
    return { w: 0.4 };
  });
  /* bolts of cloth stacked on their sides; slots 1..3 */
  mk('bolts', 3, (g, R, i, q) => {
    g.mat(K.timber, 0xffffff, 0.5);
    g.box(-0.42, 0, -0.22, 0.42, 0.1, 0.22, 'db');
    let y = 0.1;
    for (let k = 0; k < 5; k++) {
      const h = R.r(0.055, 0.085),
        lay = R.p([K.saree, K.cotton, K.check, K.sheet, K.stripe, K.cotton]),
        o = R.r(-0.02, 0.02),
        sl = 1 + ((k + i) % 3),
        n = q ? 1 : 4;
      g.slot(lay, sl, 0.5, 0, R.r(0.85, 1.05));
      const x0 = -0.38 + o,
        x1 = 0.38 + o,
        b = g.v;
      for (let e = 0; e <= n + 1; e++) {
        const a = -PI / 2 + (PI * Math.min(e, n)) / n,
          top = e > n,
          z = top ? -0.18 : 0.17 + (Math.cos(a) * h) / 2,
          Y = top ? y + h : y + h / 2 + (Math.sin(a) * h) / 2,
          L = top ? 0.5 : e * h * 0.4;
        g.vert(x0, Y, z, 0, top ? 1 : Math.sin(a), top ? 0 : Math.cos(a), x0, L + k * 0.3);
        g.vert(x1, Y, z, 0, top ? 1 : Math.sin(a), top ? 0 : Math.cos(a), x1, L + k * 0.3);
      }
      for (let e = 0; e <= n; e++) {
        const a = b + e * 2;
        g.tri(a, a + 1, a + 3);
        g.tri(a, a + 3, a + 2);
      }
      if (!q)
        for (const s of [-1, 1])
          g.quad(
            ...(s < 0
              ? [
                  [x0, y, -0.18],
                  [x0, y, 0.17],
                  [x0, y + h, 0.17],
                  [x0, y + h, -0.18],
                ]
              : [
                  [x1, y, 0.17],
                  [x1, y, -0.18],
                  [x1, y + h, -0.18],
                  [x1, y + h, 0.17],
                ]),
          );
      y += h + 0.002;
    }
    return { w: 0.9 };
  });
  /* chappals and shoes in rows on a low sloping tray; slots 1..3 */
  mk('shoes', 2, (g, R, i, q) => {
    g.mat(K.timber, 0xe8dcc8, 0.5);
    const H = z => 0.16 + (0.22 - z) * 0.42;
    g.quad([-0.45, H(0.22), 0.22], [0.45, H(0.22), 0.22], [0.45, H(-0.22), -0.22], [-0.45, H(-0.22), -0.22]);
    g.box(-0.45, 0, 0.2, 0.45, 0.19, 0.22, 'bd');
    if (q) {
      for (let r = 0; r < 2; r++) {
        g.slot(K.leather, 1 + r, 0.5);
        g.quad(
          [-0.42, H(0.12 - r * 0.22) + 0.04, 0.12 - r * 0.22],
          [0.42, H(0.12 - r * 0.22) + 0.04, 0.12 - r * 0.22],
          [0.42, H(-0.02 - r * 0.22) + 0.03, -0.02 - r * 0.22],
          [-0.42, H(-0.02 - r * 0.22) + 0.03, -0.02 - r * 0.22],
        );
      }
      return;
    }
    for (let r = 0; r < 2; r++)
      for (let n = 0; n < 8; n++) {
        const x = -0.4 + n * 0.115 + (n & 1 ? -0.018 : 0.018),
          z = 0.1 - r * 0.22,
          sl = 1 + (((n >> 1) + r + i) % 3),
          sole = t => 0.034 * (t < 0.5 ? lerp(0.82, 0.72, t * 2) : lerp(0.72, 1.05, (t - 0.5) * 2)) * (t < 0.06 || t > 0.94 ? 0.72 : 1),
          b = g.v;
        g.mat(K.rubber, 0x2b2320, 0.5);
        for (let a = 0; a <= 4; a++) {
          const t = a / 4,
            zz = z + 0.115 - t * 0.23,
            w = sole(t),
            yy = H(zz) + 0.018;
          g.vert(x - w, yy, zz, 0, 1, 0.3, x - w, zz);
          g.vert(x + w, yy, zz, 0, 1, 0.3, x + w, zz);
        }
        for (let a = 0; a < 4; a++) {
          const e = b + a * 2;
          g.tri(e, e + 1, e + 3);
          g.tri(e, e + 3, e + 2);
        }
        g.slot(K.leather, sl, 0.5);
        g.sheet(
          4,
          i ? 2 : 1,
          (u, v) => {
            const a = PI * u,
              zz = z - 0.035 - (1 - v) * (i ? 0.075 : 0.04);
            return [x - Math.cos(a) * 0.036, H(zz) + 0.018 + Math.sin(a) * (i ? 0.025 + v * 0.02 : 0.03), zz];
          },
          (u, v) => [u * 0.1, v * 0.05],
        );
      }
    return { w: 0.96 };
  });
  /* books in piles on a trestle: cloth and card covers, cut edges */
  mk('books', 2, (g, R, i, q) => {
    g.mat(K.timber, 0xffffff, 0.5);
    g.box(-0.42, 0.34, -0.2, 0.42, 0.365, 0.2, 'bd');
    if (!q) for (const s of [-1, 1]) for (const e of [-1, 1]) g.bx(s * 0.37, 0, e * 0.15, 0.035, 0.34, 0.035, 'tdb');
    for (let p = 0; p < 4; p++) {
      let y = 0.365;
      const X = -0.31 + p * 0.205,
        n = R.i(4, 7);
      if (q) {
        g.mat(K.leather, 0x7a4a3a, 0.5);
        g.bx(X, y, 0, 0.14, n * 0.024, 0.2, 'bd');
        for (let k = 0; k < n * 8; k++) R();
        continue;
      }
      for (let k = n; k > 0; k--) {
        const w = R.r(0.12, 0.16),
          d = R.r(0.18, 0.23),
          h = R.r(0.014, 0.035),
          a = R.r(-0.12, 0.12);
        g.push();
        g.sub(X, y, 0, a);
        g.mat(R.b(0.5) ? K.leather : K.plastic, R.p([0x7a2a22, 0x24466a, 0x3c5a3a, 0xb98a2c, 0x5a3a5e, 0xd8d0bc, 0x2a2a2c, 0xa8582c]), 0.5);
        g.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, k > 1 ? 'dbt' : 'db');
        g.mat(K.timber, [1.05, 1.18, 1.38], 0.5);
        g.box(-w / 2 + 0.004, 0.003, -d / 2, w / 2 + 0.001, h - 0.003, d / 2 + 0.001, 'tdlb');
        g.pop();
        y += h;
      }
    }
    return { w: 0.88 };
  });
  /* crate of soda bottles */
  mk('bottles', 2, (g, R, i, q) => {
    const w = 0.4,
      d = 0.29,
      h = 0.24;
    g.slot(K.plastic, 1, 0.5);
    if (q) {
      g.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, 'db');
      return;
    }
    g.box(-w / 2, 0, -d / 2, w / 2, 0.1, d / 2, 'dbt');
    g.box(-w / 2, h - 0.05, d / 2 - 0.012, w / 2, h, d / 2, 'd');
    for (const s of [-1, 1]) g.box(s > 0 ? w / 2 - 0.012 : -w / 2, h - 0.05, -d / 2, s > 0 ? w / 2 : -w / 2 + 0.012, h, d / 2, 'dbf');
    for (const e of [-1, 0, 1]) g.bx(e * (w / 2 - 0.02), 0.1, d / 2 - 0.006, 0.04, h - 0.15, 0.012, 'tdb');
    for (const s of [-1, 1]) for (const e of [-1, 1]) g.bx(s * (w / 2 - 0.006), 0.1, e * (d / 2 - 0.02), 0.012, h - 0.15, 0.04, 'td');
    g.mat(K.rubber, 0x15130f, 0.5);
    g.quad([-w / 2, 0.1, d / 2 - 0.02], [w / 2, 0.1, d / 2 - 0.02], [w / 2, 0.1, -d / 2], [-w / 2, 0.1, -d / 2]);
    for (let a = 0; a < 5; a++)
      for (let b = 0; b < 3; b++) {
        const x = (a - 2) * 0.076,
          z = (b - 1) * 0.088,
          c = R.p([
            [0.1, 0.22, 0.1],
            [0.3, 0.12, 0.03],
            [0.05, 0.16, 0.16],
            [0.42, 0.2, 0.03],
          ]);
        g.mat(K.ceramic, c, 0.7, 0);
        g.lathe(
          x,
          z,
          b === 2
            ? [
                [0.031, 0.08],
                [0.031, 0.165],
                [0.013, 0.225],
                [0.012, 0.262],
              ]
            : [
                [0.027, 0.18],
                [0.013, 0.225],
                [0.012, 0.262],
              ],
          5,
        );
        g.mat(K.metal, R.p([0xb8372c, 0xd8b23a, 0xd8d8d4]), 0.5, 0.6);
        g.lathe(
          x,
          z,
          [
            [0.016, 0.258],
            [0.002, 0.274],
          ],
          5,
        );
      }
    return { w: 0.44 };
  });
  /* cooking gas cylinder */
  mk('lpg', 1, (g, R, i, q) => {
    g.mat(K.paint, 0xb02a1e, 0.5, 0.15);
    if (q) {
      g.lathe(
        0,
        0,
        [
          [0.15, 0],
          [0.16, 0.4],
          [0.06, 0.56],
        ],
        6,
      );
      return;
    }
    g.lathe(
      0,
      0,
      [
        [0.13, 0],
        [0.16, 0.06],
        [0.16, 0.4],
        [0.13, 0.5],
        [0.05, 0.56],
      ],
      11,
    );
    g.lathe(
      0,
      0,
      [
        [0.095, 0.53],
        [0.105, 0.6],
        [0.105, 0.66],
        [0.097, 0.655],
      ],
      9,
      0.5,
      TAU - 0.5,
    );
    g.mat(K.brass, 0xc89a48, 0.6, 0.8);
    g.cyl(0, 0.55, 0, 0.024, 0.63, 0.02, 6);
    return { w: 0.36 };
  });
  /* marigold string over a doorway, 1 m long, with mango leaves; laid end to end */
  mk('toran', 2, (g, R, i, q) => {
    const P = [],
      n = q ? 2 : 6;
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      P.push([t - 0.5, -0.17 * 4 * t * (1 - t), 0]);
    }
    g.mat(K.flower, i ? 0xe0a010 : 0xe06a0c, 0.6);
    g.tube(P, 0.026, q ? 3 : 5);
    if (!q)
      for (let k = 0; k < 6; k++) {
        const t = (k + 0.5) / 6,
          x = t - 0.5,
          y = -0.17 * 4 * t * (1 - t) - 0.02,
          a = R.r(-0.25, 0.25);
        g.mat(K.veg, [0.62, 0.72, 0.55], 0.6);
        g.sheet(
          1,
          2,
          (u, v) => [x + (u - 0.5) * 0.042 * (v < 0.5 ? 1 : v > 0.9 ? 0.05 : 1.1) + a * v * 0.12, y - v * 0.13, 0.01, 1, 0.3 * v],
          (u, v) => [VEG.greens[0] + u * 0.05 + k * 0.06, VEG.greens[1] + 0.1 + v * 0.1],
        );
      }
    for (const s of [-1, 1]) {
      g.mat(K.flower, i ? 0xe06a0c : 0xe0b020, 0.6);
      g.tube(
        [
          [s * 0.5, 0, 0],
          [s * 0.5, -0.37, 0],
        ],
        0.023,
        q ? 3 : 5,
        0.02,
      );
      if (!q) g.ball(s * 0.5, -0.38, 0, 0.034, 0.03, 5, 2, null, -0.8);
    }
    return { w: 1 };
  });
  /* flower pot: thrown clay with a rolled rim and its saucer, a leafy plant with a few long blades standing out. Slot 1 tints the leaves */
  mk('pot', 5, (g, R, i, q) => {
    const r = 0.085 + 0.02 * (i % 3),
      h = r * 1.7,
      t = i === 4;
    g.mat(t ? K.plastic : K.terra, t ? 0x2f5f8a : [1, 0.97 - 0.05 * (i & 1), 0.92], 0.6);
    if (q) {
      g.lathe(
        0,
        0,
        [
          [r * 0.7, 0],
          [r, h],
        ],
        5,
      );
      g.slot(K.veg, 1, 0.6);
      g.ball(0, h * 0.95, 0, r * 1.7, r * 2.6, 5, 2, VEG.greens);
      return;
    }
    g.lathe(
      0,
      0,
      [
        [r * 1.02, 0],
        [r * 1.1, 0.012],
        [r * 0.72, 0.013],
        [r * 0.95, h * 0.8],
        [r * 1.1, h * 0.82],
        [r * 1.1, h],
        [r * 0.98, h],
        [r * 0.92, h * 0.9],
      ],
      9,
    );
    g.mat(K.sand, 0x5a4632, 0.7);
    g.disc(0, h * 0.9, 0, r * 0.93, 8);
    const n = 3 + (i % 2);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + R(),
        d = r * (k ? 0.75 : 0),
        s = r * R.r(0.85, 1.15);
      g.slot(K.veg, 1, 0.6, 0, R.r(0.85, 1.1));
      const B = g.v,
        X = Math.cos(a) * d,
        Y = h + s * (0.7 + 0.5 * (k % 2)),
        Z = Math.sin(a) * d;
      g.ball(
        X,
        Y,
        Z,
        s,
        s * R.r(1.0, 1.4),
        9,
        4,
        [VEG.greens[0] + 0.05 * k, VEG.greens[1], VEG.greens[2] * 0.62, VEG.greens[3]],
        -0.75,
        R() * 6,
      );
      tuft(g, B, X, Y, Z, 0.26);
    }
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4 + R(),
        l = r * R.r(2.4, 3.6),
        e = R.r(0.6, 1.25),
        ca = Math.cos(a),
        sa = Math.sin(a),
        w = l * 0.17;
      g.slot(K.veg, 1, 0.6, 0, R.r(0.8, 1.15));
      g.sheet(
        1,
        2,
        (u, v) => {
          const o = v * l,
            x = Math.cos(e - v * 0.9) * o,
            y = Math.sin(e + 0.2 - v * 0.5) * o,
            b = (u - 0.5) * w * (v < 0.1 ? 0.6 : v > 0.9 ? 0.1 : 2);
          return [ca * x - sa * b, h * 0.95 + y, sa * x + ca * b, 1, 0.12 * v];
        },
        (u, v) => [VEG.greens[0] + u * 0.04 + k * 0.045, VEG.greens[1] + 0.06 + v * 0.16],
        { back: 1 },
      );
    }
    return { w: r * 2.4, h };
  });
  /* air conditioner, outdoor part, x centred, back at z = .08: louvres, fan behind its guard, brackets, rust under the bolts */
  mk('ac', 3, (g, R, i, q) => {
    const c = [0xdcdcd4, 0xcfd0c6, 0xe2ddcc][i];
    g.mat(K.metal, c, 0.5, 0.1);
    g.box(-0.4, 0, 0.1, 0.4, 0.56, 0.44, 'b');
    if (q) return;
    g.mat(K.plastic, 0x1c1d1e, 0.6);
    const b = g.v;
    g.vert(-0.12, 0.28, 0.4415, 0, 0, 1, -0.12, 0.28);
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * TAU;
      g.vert(-0.12 + Math.cos(a) * 0.215, 0.28 + Math.sin(a) * 0.215, 0.4415, 0, 0, 1, Math.cos(a) * 0.2, Math.sin(a) * 0.2);
    }
    for (let k = 0; k < 10; k++) g.tri(b, b + 1 + k, b + 2 + k);
    g.mat(K.plastic, 0x4a4c4e, 0.6);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + i,
        p = e => [-0.12 + Math.cos(e) * 0.19, 0.28 + Math.sin(e) * 0.19, 0.443];
      g.quad([-0.12, 0.28, 0.444], p(a), p(a + 0.35), p(a + 0.75));
    }
    g.mat(K.metal, c, 0.5, 0.1);
    for (const y of [0.1, 0.2, 0.28, 0.36, 0.46])
      g.quad([-0.335, y - 0.006, 0.447], [0.095, y - 0.006, 0.447], [0.095, y + 0.006, 0.447], [-0.335, y + 0.006, 0.447]);
    for (let k = 0; k < 5; k++) {
      g.mat(K.plastic, 0x3a3b3c, 0.6);
      g.quad(
        [0.14, 0.1 + k * 0.075, 0.4415],
        [0.36, 0.1 + k * 0.075, 0.4415],
        [0.36, 0.125 + k * 0.075, 0.4415],
        [0.14, 0.125 + k * 0.075, 0.4415],
      );
    }
    g.mat(K.paint, 0x6a5a48, 0.6, 0.3);
    for (const o of [-0.33, 0.33]) {
      g.box(o - 0.018, -0.045, 0, o + 0.018, 0, 0.42, 'b');
      g.quad([o - 0.014, -0.3, 0.015], [o + 0.014, -0.3, 0.015], [o + 0.014, -0.045, 0.4], [o - 0.014, -0.045, 0.4]);
    }
    return { w: 0.8 };
  });
  /* ---- awnings, 3.36 m wide, 1.4 m out, .47 m down, hung from y = 0 at the wall; stamped with a stretch to fit ---- */
  /* corrugated iron: lapped sheets with real waves along the edge, none quite level, a brick or two on top */
  mk('a_tin', 4, (g, R, i, q) => {
    const X0 = -1.68,
      X1 = 1.68,
      o = 1.4,
      sl = 0.47 / 1.4;
    let x = X0,
      n = 0;
    if (q) {
      g.slot(K.corrugated, 1, 0.5);
      g.sheet(
        1,
        1,
        (u, v) => [lerp(X0, X1, u), -0.47 * v, o * v],
        (u, v) => [lerp(X0, X1, u), -v * o],
        { back: 1 },
      );
      return;
    }
    while (x < X1 - 0.2) {
      const w = Math.min(X1 - x, R.r(0.74, 0.92)),
        k0 = Math.round((x / WAVE) * 2),
        m = Math.max(3, Math.round(((x + w) / WAVE) * 2) + 1 - k0),
        of = o + R.r(-0.05, 0.08),
        lift = (n++ & 1) * 0.014,
        tw = R.r(-0.022, 0.022);
      g.slot(K.corrugated, 1, 0.5);
      g.sheet(
        m,
        1,
        (u, v, i) => [((k0 + i) * WAVE) / 2, -sl * of * v + lift + ((k0 + i) & 1 ? -0.012 : 0.012) + tw * (i / m - 0.5) * v, of * v],
        (u, v, i) => [((k0 + i) * WAVE) / 2, -of * v],
        { back: 1 },
      );
      x += w;
    }
    g.mat(K.paint, 0x5c5248, 0.55, 0.2);
    g.box(X0 + 0.03, -0.47 - 0.045, o - 0.1, X1 - 0.03, -0.47 - 0.012, o - 0.07, 'b');
    for (const a of [X0 + 0.06, 0, X1 - 0.06])
      g.tube(
        [
          [a, -0.5, o - 0.09],
          [a, -0.6, 0.02],
        ],
        0.014,
        3,
      );
    if (i)
      for (let b = 0; b < i % 3; b++) {
        const v = R.r(0.25, 0.7),
          a = R.r(X0 + 0.3, X1 - 0.3);
        g.push();
        g.sub(a, -0.47 * v + 0.02, o * v, R.r(-0.5, 0.5));
        g.mat(K.brick, i & 1 ? 0xffffff : 0xb8b0a6, 0.6);
        g.bx(0, 0, 0, 0.22, 0.075, 0.11, 'd');
        g.pop();
      }
  });
  /* plastic tarpaulin roped to a bamboo: it bags in the middle and hangs between the ties */
  mk('a_tarp', 3, (g, R, i, q) => {
    const X0 = -1.68,
      w = 3.36,
      o = 1.4,
      bag = R.r(0.09, 0.19),
      ph = R() * 6,
      tie = 3 + (i % 2),
      h = R.r(0.1, 0.2),
      P = (u, v) => {
        const n = Math.abs(Math.sin(u * PI * tie));
        return [
          X0 + w * u + 0.015 * Math.sin(v * 5 + ph),
          -0.47 * v -
            bag * Math.sin(v * PI) * (0.55 + 0.45 * Math.sin(u * PI)) -
            0.045 * n * v -
            0.02 * Math.sin(u * 9 + ph) * Math.sin(v * PI),
          o * v - 0.05 * n * v * v,
          1 - 0.12 * Math.sin(v * PI),
          0.3 * Math.sin(v * PI) + 0.05 * n * v,
        ];
      };
    g.slot(K.tarp, 1, 0.5);
    g.sheet(q ? 2 : 9, q ? 2 : 4, P, (u, v) => [u * w, -v * o * 1.05], { back: 1 });
    g.sheet(
      q ? 1 : 9,
      1,
      (u, v) => {
        const p = P(u, 1);
        return [
          p[0],
          p[1] - v * h * (0.75 + 0.25 * Math.sin(u * 13 + ph)),
          p[2] + 0.012 * Math.sin(u * 21 + ph) * v,
          1 - 0.1 * v,
          0.08 + v * 0.55,
        ];
      },
      (u, v) => [u * w, -o * 1.05 - v * h],
      { back: 1 },
    );
    g.mat(K.bamboo, 0xffffff, 0.5);
    g.tube(
      [
        [X0 - 0.1, -0.482, o - 0.01],
        [X0 + w + 0.1, -0.46, o - 0.01],
      ],
      0.02,
      q ? 3 : 5,
      0.017,
    );
    if (q) return;
    for (const a of [X0 + 0.05, X0 + w - 0.05])
      g.tube(
        [
          [a, -0.5, o - 0.01],
          [a, -0.8, 0.02],
        ],
        0.017,
        4,
        0.02,
      );
    g.mat(K.rope, 0xd8cfb4, 0.5);
    for (let k = 0; k <= tie; k++) {
      const a = X0 + (w * k) / tie;
      g.tube(
        [
          [a - 0.018, -0.446, o - 0.01],
          [a, -0.504, o + 0.014],
          [a + 0.02, -0.62 - 0.05 * (k & 1), o + 0.01],
        ],
        0.005,
        3,
      );
    }
    for (const s of [0, 1])
      g.tube(
        [
          [X0 + w * s, -0.45, o - 0.02],
          [X0 + w * s + (s ? 0.05 : -0.05), 0.42, 0.03],
        ],
        0.0045,
        3,
      );
  });
  /* striped canvas on a folding frame: sewn strips (slots 1 and 2), a sag between the arms, a scalloped edge that lifts in the wind */
  mk('a_cloth', 3, (g, R, i, q) => {
    const X0 = -1.68,
      W = 3.36,
      o = 1.4,
      n = 9,
      w = W / n,
      sag = R.r(0.03, 0.07),
      Y = (x, v) => -0.47 * v - sag * Math.sin(v * PI) * (0.6 + 0.4 * Math.sin(((x - X0) / W) * TAU + 1));
    for (let j = 0; j < n; j++) {
      const a = X0 + j * w,
        ph = R() * 6;
      g.slot(K.canvas, 1 + (j & 1), 0.55);
      g.sheet(
        1,
        q ? 1 : 3,
        (u, v) => {
          const x = a + u * w;
          return [x, Y(x, v), o * v, 1, 0.1 * Math.sin(v * PI)];
        },
        (u, v) => [a + u * w, -v * o],
        { back: 1 },
      );
      g.sheet(
        q ? 1 : 3,
        1,
        (u, v) => {
          const x = a + u * w;
          return [
            x,
            -0.47 - v * (0.14 + (q ? 0.05 : 0.09) * Math.sin(u * PI)),
            o + 0.006 + 0.01 * Math.sin(u * 5 + ph) * v,
            1 - 0.08 * v,
            0.1 + 0.55 * v,
          ];
        },
        (u, v) => [a + u * w, -o - v * 0.22],
        { back: q ? 0 : 1 },
      );
    }
    if (q) return;
    g.mat(K.rope, 0xe4dcc8, 0.5);
    g.tube(
      [
        [X0, -0.466, o + 0.012],
        [X0 + W, -0.466, o + 0.012],
      ],
      0.009,
      4,
    );
    g.mat(K.paint, 0xb8b4a8, 0.5, 0.3);
    g.tube(
      [
        [X0 + 0.02, -0.49, o - 0.03],
        [X0 + W - 0.02, -0.49, o - 0.03],
      ],
      0.015,
      4,
    );
    for (const a of [X0 + 0.06, X0 + W - 0.06]) {
      g.tube(
        [
          [a, -0.49, o - 0.03],
          [a, -0.66, 0.02],
        ],
        0.012,
        3,
      );
      g.tube(
        [
          [a, -0.235 - sag - 0.02, o * 0.5],
          [a, -0.66, 0.02],
        ],
        0.009,
        3,
      );
    }
  });
  return S;
}
/* what stands on the step of each kind of shop: numbers of the painted shop cells in 02_facades.js */
const ONSTEP = {
  0: ['sack', 'sack', 'tins', 'cartons', 'brooms', 'buckets', 'c_onion', 'coil', 'sackshut'],
  1: ['bolts', 'bolts', 'cartons'],
  2: ['tins', 'cartons', 'bottles', 'lpg'],
  3: ['packs', 'cartons', 'packs'],
  5: ['shoes', 'shoes', 'cartons'],
  6: ['cartons', 'coil', 'packs', 'cartons'],
  7: ['books', 'books', 'cartons'],
  8: ['sack', 'sack', 'sack', 'tins', 'drum', 'sackshut'],
  10: ['buckets', 'cartons', 'packs'],
  11: ['bottles', 'lpg', 'tins', 'drum', 'bottles'],
  12: ['bolts', 'cartons', 'bolts'],
  13: ['c_orange', 'c_apple', 'c_mango', 'c_mosambi', 'c_tomato', 'c_onion', 'c_guava', 'c_chikoo', 'greens', 'bananas', 'coconuts'],
  15: ['cartons', 'packs', 'books'],
};
const BRIGHT = ['#b8372c', '#2a63a8', '#3f8a52', '#d8b23a', '#c7659a', '#e4e0d6', '#d0682a', '#3a9aa0'].map(srgb),
  GRAINS = ['#d8ccb0', '#e4dcc4', '#c79a2e', '#a8452a', '#6d5a34', '#8a7a48', '#b8862c'].map(srgb),
  SHOE = ['#3a241a', '#1e1a18', '#7a4a28', '#8a2f2a', '#2f4a6a', '#a8824a'].map(srgb),
  PAINTS2 = ['#2a63a8', '#9a2a22', '#2f6a4a', '#8d9294', '#c8a02c'].map(srgb);
/* lay one thing of the given kind at x, y, z in the current frame; returns its width */
function putStock(f, k, x, y, z, yaw, R, room = 9) {
  const L = STOCK[k],
    P = L[Math.floor(R() * L.length)];
  if (P.w > room) return 0;
  let T;
  if (k.startsWith('c_')) T = [R.p(FRUITS[k.slice(2)][1])];
  else if (k === 'sack') T = [R.p(GRAINS)];
  else if (k === 'shoes') T = [R.p(SHOE), R.p(SHOE), R.p(SHOE)];
  else if (k === 'drum') T = [R.p(PAINTS2)];
  else if (k === 'bolts') T = [R.p(LINEN.sari), R.p(LINEN.print), R.p(LINEN.sari)];
  else T = [R.p(BRIGHT), R.p(BRIGHT), R.p(BRIGHT)];
  f.stamp(P, x + P.w / 2, y, z, yaw, 1, T);
  return P.w;
}
