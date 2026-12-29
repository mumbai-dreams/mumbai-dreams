/* ============================================================
   09  LANDMARKS  (modelled at their true map positions; the Sea Link
       is the one exception, moved south to the mouth of Back Bay)
   ============================================================ */
const EXTRA_LIGHTS = [];
window.EXTRA_LIGHTS = EXTRA_LIGHTS; /* x, z, intensity, radius, white? */
const LMK = {}; /* name -> {x,z,r} used by map + missions */
const STONE = 0xffffff,
  TRIM = 0xf3e2bd,
  REDST = 0xa8553a,
  DARK = 0x1a1512,
  CREAM = 0xf6ecd8;
/* ---- reusable architectural parts ---- */
function cornice(g, x0, z0, x1, z1, y, h = 0.5, o = 0.45) {
  g.box(x0 - o, y, z0 - o, x1 + o, y + h * 0.45, z1 + o);
  g.box(x0 - o * 0.55, y - h * 0.5, z0 - o * 0.55, x1 + o * 0.55, y, z1 + o * 0.55, 't');
  g.box(x0 - o * 1.25, y + h * 0.45, z0 - o * 1.25, x1 + o * 1.25, y + h, z1 + o * 1.25);
}
function dentils(g, x0, x1, y, z, s = 0.28, gap = 0.3) {
  const n = Math.floor((x1 - x0) / (s + gap));
  for (let i = 0; i < n; i++) g.bx(x0 + ((i + 0.5) * (x1 - x0)) / n, y, z + 0.12, s, 0.3, 0.26, 'bt');
}
/* run of arches between x0..x1 with a dim warm interior behind */
function arcade(g, x0, x1, y0, y1, n, z0, z1, o = {}) {
  g.arc = [x0, x1, n];
  const w = (x1 - x0) / n,
    pier = o.pier || w * 0.2,
    sp = y0 + (y1 - y0) * (o.sp || 0.55),
    ap = y0 + (y1 - y0) * (o.ap || 0.86),
    H = [];
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w + pier / 2,
      b = x0 + (i + 1) * w - pier / 2;
    H.push(o.round ? roundArch(a, b, y0 + 0.02, ap - (b - a) / 2, 6) : pointedArch(a, b, y0 + 0.02, sp, ap, 4));
  }
  g.extrude(rectPts(x0, y0, x1, y1), H, z0, z1);
  if (o.trim) {
    const c = [g.lay, g.col, g.ro, g.us];
    g.mat(o.trimLay ?? K.sandstone, o.trim, 0.5);
    for (let i = 0; i < n; i++) {
      const a = x0 + i * w + pier / 2 - 0.14,
        b = x0 + (i + 1) * w - pier / 2 + 0.14;
      /* one open band, so no bar crosses the opening */ const out = o.round
          ? roundArch(a, b, sp, ap - (b - a) / 2 + 0.14, 6)
          : pointedArch(a, b, sp, sp + 0.02, ap + 0.22, 4),
        inn = o.round
          ? roundArch(a + 0.14, b - 0.14, sp, ap - (b - a) / 2 + 0.14, 6)
          : pointedArch(a + 0.14, b - 0.14, sp, sp + 0.03, ap, 4);
      g.extrude(out.concat(inn.reverse()), [], z1, z1 + 0.1);
    }
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * w;
      g.bx(x, sp - 0.16, (z0 + z1) / 2, pier + 0.22, 0.22, z1 - z0 + 0.28);
      g.bx(x, y0, (z0 + z1) / 2, pier + 0.2, 0.35, z1 - z0 + 0.26);
    }
    g.lay = c[0];
    g.col = c[1];
    g.ro = c[2];
    g.us = c[3];
  }
}
/* a lit window: small panes, no two equally bright, dark glazing bars in front */
function pane(g, x0, x1, y0, y1, z, col, em, size = 1.05) {
  const k = [g.lay, g.col, g.ro, g.me, g.em, g.us],
    w = x1 - x0,
    h = y1 - y0,
    nx = clamp(Math.round(w / size / 0.8), 1, 6),
    ny = clamp(Math.round(h / size), 1, 16),
    c = srgb(col),
    sd = ((x0 * 37) | 0) + ((z * 11) | 0) + ((y0 * 5) | 0);
  g.mat(K.ceramic, col, 0.5);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const q = 0.62 + 0.62 * hash(sd + i * 17 + j * 131),
        t = 0.55 + 0.45 * hash(sd + i * 7 + j * 29);
      g.em = Math.min(1, em * q * (1.15 - (0.4 * j) / ny));
      g.col = [c[0] * q, c[1] * q * t * 1.05, c[2] * q * t];
      g.quad(
        [x0 + (w * i) / nx, y0 + (h * j) / ny, z],
        [x0 + (w * (i + 1)) / nx, y0 + (h * j) / ny, z],
        [x0 + (w * (i + 1)) / nx, y0 + (h * (j + 1)) / ny, z],
        [x0 + (w * i) / nx, y0 + (h * (j + 1)) / ny, z],
      );
    }
  g.mat(K.wood, 0x4a3426, 0.6);
  const b = Math.min(0.045, w * 0.03);
  for (let i = 0; i <= nx; i++) {
    const x = x0 + (w * i) / nx,
      a = i % nx ? b : b * 1.7;
    g.quad([x - a, y0, z + 0.03], [x + a, y0, z + 0.03], [x + a, y1, z + 0.03], [x - a, y1, z + 0.03]);
  }
  for (let j = 0; j <= ny; j++) {
    const y = y0 + (h * j) / ny,
      a = j % ny ? b : b * 1.7;
    g.quad([x0, y - a, z + 0.035], [x1, y - a, z + 0.035], [x1, y + a, z + 0.035], [x0, y + a, z + 0.035]);
  }
  [g.lay, g.col, g.ro, g.me, g.em, g.us] = k;
}
function glowWall(g, x0, x1, y0, y1, z, col = 0xffb469, em = 0.035, dark = 0x3a2616) {
  /* lit interior seen through arches: lamplight on old plaster, bright at lamp height, falling to dark at floor and vault; doors, windows and hanging lamps along it */
  const s = [g.lay, g.col, g.ro, g.me, g.em, g.us];
  g.mat(K.plaster, dark, 0.7);
  g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  const n = g.arc && g.arc[0] === x0 && g.arc[1] === x1 ? g.arc[2] : Math.max(1, Math.round((x1 - x0) / 3.7)),
    h = y1 - y0,
    c = srgb(col); /* one bay to an arch */
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n,
      b = x0 + ((x1 - x0) * (i + 1)) / n,
      m = (a + b) / 2,
      H = hash(((x0 * 13) | 0) + i * 7 + ((z * 11) | 0)),
      k = 0.55 + 0.75 * H;
    g.mat(K.plaster, col, 0.7, 0, 0);
    const vv = (x, y, e) => {
      g.em = Math.min(1, em * 0.72 * e * k);
      g.col = [c[0] * (0.6 + 0.4 * Math.min(1, e)), c[1] * (0.45 + 0.55 * Math.min(1, e)), c[2] * (0.3 + 0.7 * Math.min(1, e))];
      return g.vert(x, y, z + 0.02, 0, 0, 1, x, y);
    };
    const q = [
      vv(a, y0, 0.12),
      vv(m, y0, 0.25),
      vv(b, y0, 0.12),
      vv(a, y0 + h * 0.62, 0.3),
      vv(m, y0 + h * 0.62, 1.25),
      vv(b, y0 + h * 0.62, 0.3),
      vv(a, y1, 0.06),
      vv(m, y1, 0.3),
      vv(b, y1, 0.06),
    ];
    for (const [p, r, t] of [
      [0, 1, 4],
      [0, 4, 3],
      [1, 2, 5],
      [1, 5, 4],
      [3, 4, 7],
      [3, 7, 6],
      [4, 5, 8],
      [4, 8, 7],
    ])
      g.tri(q[p], q[r], q[t]);
    if (b - a < 1.9 || h < 3.4) continue;
    const tall = h > 6 && b - a > 3,
      w = tall ? Math.min(1.35, (b - a) * 0.28) : Math.min(0.82, (b - a) * 0.24),
      top = y0 + (tall ? 3.3 : Math.min(2.55, h * 0.55));
    if (H < 0.42 || tall) {
      /* double doors with lit glass over them */ g.mat(K.wood, H < 0.2 ? 0x8a5a3c : 0x5f6f60, 0.55, 0, 0.002);
      for (const e of [-1, 1]) {
        g.box(e < 0 ? m - w : m + 0.015, y0, z + 0.03, e < 0 ? m - 0.015 : m + w, top, z + 0.1, 'bdt');
        for (const [p, r] of [
          [0.1, 0.42],
          [0.5, 0.92],
        ])
          g.box(m + e * w * 0.5 - w * 0.32, y0 + (top - y0) * p, z + 0.1, m + e * w * 0.5 + w * 0.32, y0 + (top - y0) * r, z + 0.125, 'bd');
      }
      pane(g, m - w, m + w, top + 0.06, top + (tall ? 1.5 : 0.62), z + 0.06, col, em * 2.4, tall ? 0.7 : 0.5);
    } else if (H < 0.8) pane(g, m - w * 0.8, m + w * 0.8, y0 + 1.0, top + 0.3, z + 0.05, col, em * 1.9, 0.62);
    else {
      /* a framed notice */ g.mat(K.wood, 0x7a5236, 0.5, 0, 0.002);
      g.box(m - 0.55, y0 + 1.15, z + 0.02, m + 0.55, y0 + 2.0, z + 0.07, 'b');
      g.mat(K.carton, 0xe8dcc0, 0.6, 0, em * 0.5);
      g.quad(
        [m - 0.49, y0 + 1.21, z + 0.075],
        [m + 0.49, y0 + 1.21, z + 0.075],
        [m + 0.49, y0 + 1.94, z + 0.075],
        [m - 0.49, y0 + 1.94, z + 0.075],
      );
    }
    /* hanging lamp */ const ly = y0 + h * 0.66;
    g.mat(K.ceramic, col, 0.5, 0, Math.min(1, em * 9));
    g.ball(m, ly, z + 0.8, 0.13, 0.12, 6, 3, null, -0.95);
    g.mat(K.brass, 0x6a5a3a, 0.7, 0.5);
    g.quad([m - 0.012, ly + 0.1, z + 0.8], [m + 0.012, ly + 0.1, z + 0.8], [m + 0.012, y1, z + 0.8], [m - 0.012, y1, z + 0.8]);
  }
  [g.lay, g.col, g.ro, g.me, g.em, g.us] = s;
}
/* ribbed dome with lantern and spire */
function ribDome(g, x, y, z, r, h, o = {}) {
  const seg = o.seg || 16,
    p = [];
  for (let k = 0; k <= 9; k++) {
    const a = ((k / 9) * PI) / 2;
    p.push([Math.max(0.02, r * Math.pow(Math.cos(a), o.pw || 0.82) * (1 + (o.bulge || 0.03) * Math.sin(a * 2))), y + h * Math.sin(a)]);
  }
  g.mat(o.lay ?? K.tile, o.col ?? 0xffffff, 0.55);
  g.lathe(x, z, p, seg * 2);
  g.mat(o.ribLay ?? K.plaster, o.rib ?? CREAM, 0.55);
  for (let i = 0; i < (o.ribs || 8); i++) {
    const a = (i / (o.ribs || 8)) * TAU + 0.001;
    g.tube(
      p.slice(0, 9).map(q => [x + Math.sin(a) * q[0] * 1.01, q[1], z + Math.cos(a) * q[0] * 1.01]),
      r * 0.035,
      4,
      r * 0.02,
    );
  }
  g.lathe(
    x,
    z,
    [
      [r * 1.08, y - 0.5],
      [r * 1.12, y - 0.2],
      [r * 1.04, y + 0.1],
    ],
    seg,
  );
  const lr = r * 0.2,
    ly = y + h * 0.96;
  g.lathe(
    x,
    z,
    [
      [lr * 1.3, ly - 0.2],
      [lr * 1.3, ly + 0.25],
      [lr, ly + 0.3],
      [lr, ly + r * 0.42],
      [lr * 1.35, ly + r * 0.46],
      [lr * 1.35, ly + r * 0.52],
    ],
    8,
  );
  g.mat(o.lay ?? K.tile, o.col ?? 0xffffff, 0.5);
  g.dome(x, ly + r * 0.52, z, lr * 1.2, r * 0.26, 8, 4, 0.08);
  g.mat(K.metal, 0xcfa94e, 0.35, 0.7);
  g.tube(
    [
      [x, ly + r * 0.74, z],
      [x, ly + r * (o.spire || 1.25), z],
    ],
    r * 0.022,
    4,
    0.02,
  );
  g.lathe(
    x,
    z,
    [
      [0.02, ly + r * 0.8],
      [r * 0.05, ly + r * 0.85],
      [0.02, ly + r * 0.9],
    ],
    6,
  );
}
function chhatri(g, x, y, z, r, h, o = {}) {
  const n = 8;
  g.mat(o.lay ?? K.basalt, o.col ?? STONE, 0.5);
  g.cyl(x, y, z, r * 1.25, y + 0.3, r * 1.25, 8);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    g.cyl(x + Math.sin(a) * r, y + 0.3, z + Math.cos(a) * r, 0.13 * r, y + h, 0.11 * r, 5, false);
  }
  g.lathe(
    x,
    z,
    [
      [r * 1.05, y + h],
      [r * 1.5, y + h + 0.08],
      [r * 1.45, y + h + 0.2],
      [r * 1.05, y + h + 0.3],
    ],
    8,
  );
  if (o.dome) g.mat(o.domeLay ?? K.plaster, o.dome, 0.5);
  g.dome(x, y + h + 0.3, z, r * 1.05, r * 1.15, 10, 5, 0.1);
  g.mat(K.metal, 0xcfa94e, 0.35, 0.7);
  g.tube(
    [
      [x, y + h + 0.3 + r * 1.1, z],
      [x, y + h + 0.3 + r * 1.9, z],
    ],
    0.06 * r,
    4,
    0.01,
  );
}
function turret(g, x, y0, z, r, y1, sp, o = {}) {
  const n = o.n || 8;
  g.mat(o.lay ?? K.sandstone, o.col ?? STONE, 0.5);
  g.lathe(
    x,
    z,
    [
      [r * 1.15, y0],
      [r * 1.15, y0 + 0.8],
      [r, y0 + 1],
      [r, y1],
    ],
    n,
  );
  g.mat(o.trimLay ?? K.sandstone, o.trim ?? TRIM, 0.5);
  for (const f of o.bands || [0.35, 0.68, 1]) {
    const y = lerp(y0, y1, f);
    g.lathe(
      x,
      z,
      [
        [r, y - 0.25],
        [r * 1.2, y - 0.1],
        [r * 1.2, y + 0.12],
        [r, y + 0.3],
      ],
      n,
    );
  }
  if (sp) {
    g.mat(o.spLay ?? K.sandstone, o.spCol ?? 0xd9c49b, 0.5);
    g.pyramid(x, y1 + 0.2, z, r * 1.1, sp, n, 0.12);
    g.mat(K.metal, 0x9a7b3a, 0.4, 0.7);
    g.tube(
      [
        [x, y1 + sp, z],
        [x, y1 + sp + r * 0.9, z],
      ],
      0.05,
      4,
      0.01,
    );
  }
}
function pinnacles(g, x0, x1, y, z, n, s = 0.5, h = 2.2) {
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n);
    g.bx(x, y, z, s, h * 0.4, s);
    g.pyramid(x, y + h * 0.4, z, s * 0.62, h * 0.6, 4);
  }
}
function balustrade(g, x0, x1, y, z, h = 1, st = 0.34) {
  const n = Math.max(1, Math.round((x1 - x0) / st));
  g.box(x0, y + h - 0.14, z - 0.1, x1, y + h, z + 0.1);
  g.box(x0, y, z - 0.09, x1, y + 0.12, z + 0.09);
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    g.bx(x, y + 0.12, z, 0.1, h - 0.26, 0.1, 'td');
  }
}
function clockFace(g, x, y, z, r, yaw = 0) {
  g.push();
  g.sub(x, y, z, yaw);
  g.mat(K.sandstone, TRIM, 0.5);
  const o = [];
  for (let i = 0; i < 24; i++) o.push([Math.cos((i / 24) * TAU) * r * 1.18, Math.sin((i / 24) * TAU) * r * 1.18]);
  const q = o.map(p => [p[0] / 1.18, p[1] / 1.18]);
  g.extrude(o, [q], -0.1, 0.16);
  g.mat(K.ceramic, 0xfff0c8, 0.4, 0, 0.085);
  g.extrude(q, [], -0.1, 0.04);
  g.mat(K.paint, 0x1b1410, 0.5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      c = Math.cos(a),
      s = Math.sin(a),
      l = i % 3 ? 0.1 : 0.17;
    g.quad(
      [c * r * 0.92 - s * 0.05 * r, s * r * 0.92 + c * 0.05 * r, 0.07],
      [c * r * (0.92 - l) - s * 0.05 * r, s * r * (0.92 - l) + c * 0.05 * r, 0.07],
      [c * r * (0.92 - l) + s * 0.05 * r, s * r * (0.92 - l) - c * 0.05 * r, 0.07],
      [c * r * 0.92 + s * 0.05 * r, s * r * 0.92 - c * 0.05 * r, 0.07],
    );
  }
  for (const [a, l, w] of [
    [2.35, 0.78, 0.035],
    [0.62, 0.52, 0.055],
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a);
    g.quad(
      [-c * 0.1 * r + s * w * r, -s * 0.1 * r - c * w * r, 0.09],
      [c * l * r + s * w * 0.5 * r, s * l * r - c * w * 0.5 * r, 0.09],
      [c * l * r - s * w * 0.5 * r, s * l * r + c * w * 0.5 * r, 0.09],
      [-c * 0.1 * r - s * w * r, -s * 0.1 * r + c * w * r, 0.09],
    );
  }
  g.pop();
}
/* facade sheets in a landmark's local frame */
function lwall(F, g, x0, z0, x1, z1, y0, y1, nb, v0, nf, lay, tint = WHITE, sd = 7, lit = 1.1) {
  const a = [g.ox + x0 * g.cs + z0 * g.sn, g.oz - x0 * g.sn + z0 * g.cs],
    b = [g.ox + x1 * g.cs + z1 * g.sn, g.oz - x1 * g.sn + z1 * g.cs];
  F.wall(a[0], a[1], b[0], b[1], g.oy + y0, g.oy + y1, sd & 3, (sd & 3) + nb, v0, v0 + nf, lay, 0, tint, sd, lit);
}
function lbox(F, g, x0, z0, x1, z1, y0, y1, bay, nf, lay, tint, sd, skip = '') {
  const n = a => Math.max(1, Math.round(a / bay));
  if (!skip.includes('f')) lwall(F, g, x0, z1, x1, z1, y0, y1, n(x1 - x0), 0, nf, lay, tint, sd);
  if (!skip.includes('r')) lwall(F, g, x1, z1, x1, z0, y0, y1, n(z1 - z0), 0, nf, lay, tint, sd + 1);
  if (!skip.includes('b')) lwall(F, g, x1, z0, x0, z0, y0, y1, n(x1 - x0), 0, nf, lay, tint, sd + 2);
  if (!skip.includes('l')) lwall(F, g, x0, z0, x0, z1, y0, y1, n(z1 - z0), 0, nf, lay, tint, sd + 3);
}
const solidLocal = (g, x0, z0, x1, z1, h) => {
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  addSolid(g.ox + cx * g.cs + cz * g.sn, g.oz - cx * g.sn + cz * g.cs, (x1 - x0) / 2, (z1 - z0) / 2, Math.atan2(g.sn, g.cs), h);
};
const lightLocal = (g, x, z, I, r, w) => EXTRA_LIGHTS.push([g.ox + x * g.cs + z * g.sn, g.oz - x * g.sn + z * g.cs, I, r, w]);

/* ---------- Gateway of India ---------- */
function buildGateway(g) {
  g.at(1009, CURB, 1438, 0.672);
  LMK.gateway = { x: 1009, z: 1438, r: 34 };
  const S = () => g.mat(K.basalt, 0xffffff, 0.52),
    S2 = () => g.mat(K.basalt, 0xfff0d2, 0.5);
  S();
  for (let i = 0; i < 4; i++) g.box(-24 + i * 0.5, i * 0.22, -10.5 + i * 0.5, 24 - i * 0.5, (i + 1) * 0.22, 10.5 - i * 0.5, 'd');
  const y0 = 0.88;
  /* centre block: arched on all four sides */
  for (const s of [1, -1]) {
    const m = new M4().makeRotationY(s > 0 ? 0 : PI);
    g.mtx(m);
    S();
    g.extrude(rectPts(-10, y0, 10, 20), [pointedArch(-4.9, 4.9, y0 + 0.02, 9.4, 15.4, 7)], 4.9, 6.5, true);
    S2();
    g.extrude(pointedArch(-5.35, 5.35, y0, 9.4, 15.95, 7), [pointedArch(-4.9, 4.9, y0 + 0.01, 9.4, 15.4, 7)], 6.5, 6.75);
    g.extrude(rectPts(-6.9, y0, 6.9, 17.4), [rectPts(-6.4, y0 + 0.01, 6.4, 16.9)], 6.5, 6.85);
    for (const y of [17.9, 19.2]) {
      g.box(-10.2, y, 6.4, 10.2, y + 0.3, 6.95);
    }
    dentils(g, -10, 10, 18.75, 6.5, 0.34, 0.34);
    for (let i = 0; i < 17; i++) g.bx(-9.6 + i * 1.2, 18.3, 6.62, 0.7, 0.34, 0.2);
    for (const q of [-1, 1]) {
      /* carved panels + jali beside the big arch */ g.extrude(
        rectPts(q * 8.35 - 0.95, 2.2, q * 8.35 + 0.95, 15.4),
        [
          pointedArch(q * 8.35 - 0.66, q * 8.35 + 0.66, 2.5, 5, 6.1, 3),
          pointedArch(q * 8.35 - 0.66, q * 8.35 + 0.66, 7, 9.4, 10.5, 3),
          pointedArch(q * 8.35 - 0.66, q * 8.35 + 0.66, 11.4, 13.6, 14.7, 3),
        ],
        6.45,
        6.72,
      );
    }
  }
  for (const s of [1, -1]) {
    g.mtx(new M4().makeRotationY((s * PI) / 2));
    S();
    g.extrude(rectPts(-4.9, y0, 4.9, 20), [pointedArch(-2.7, 2.7, y0 + 0.02, 7.4, 11, 6)], 8.6, 10, true);
    g.box(-6.6, 17.9, 9.9, 6.6, 18.2, 10.3);
    g.box(-6.6, 19.2, 9.9, 6.6, 19.5, 10.3);
  }
  g.mtx(null);
  S();
  g.box(-10, 20, -6.5, 10, 20.6, 6.5);
  g.mat(K.basalt, 0xb89968, 0.6);
  g.quad([-8.6, 19.95, -4.9], [8.6, 19.95, -4.9], [8.6, 19.95, 4.9], [-8.6, 19.95, 4.9]);
  S();
  balustrade(g, -9.4, 9.4, 20.6, 6.2, 1.5, 0.42);
  balustrade(g, -9.4, 9.4, 20.6, -6.2, 1.5, 0.42);
  for (const s of [-1, 1]) {
    g.mtx(new M4().makeRotationY(PI / 2).setPosition(s * 9.7, 0, 0));
    balustrade(g, -6, 6, 20.6, 0, 1.5, 0.42);
  }
  g.mtx(null);
  /* four turrets with domed pavilions */
  for (const [x, z] of [
    [-10, 6.5],
    [10, 6.5],
    [-10, -6.5],
    [10, -6.5],
  ]) {
    S();
    g.lathe(
      x,
      z,
      [
        [2.0, y0],
        [2.0, y0 + 1],
        [1.72, y0 + 1.3],
        [1.72, 20.4],
        [2.25, 20.8],
        [2.25, 21.3],
      ],
      8,
    );
    S2();
    for (const y of [4.6, 8.8, 13, 17])
      g.lathe(
        x,
        z,
        [
          [1.74, y - 0.22],
          [1.98, y - 0.08],
          [1.98, y + 0.1],
          [1.74, y + 0.26],
        ],
        8,
      );
    chhatri(g, x, 21.3, z, 1.62, 2.9, { col: 0xffffff });
  }
  /* side halls */
  for (const q of [-1, 1]) {
    const a = q < 0 ? -22.2 : 10,
      b = q < 0 ? -10 : 22.2,
      m = (a + b) / 2;
    for (const s of [1, -1]) {
      g.mtx(s > 0 ? null : new M4().makeRotationY(PI));
      const A = s > 0 ? a : -b,
        B = s > 0 ? b : -a,
        M = (A + B) / 2;
      S();
      g.extrude(
        rectPts(A, y0, B, 12.6),
        [
          pointedArch(M - 2.3, M + 2.3, y0 + 0.02, 5.6, 8.6, 5),
          pointedArch(M - 5, M - 3.2, y0 + 1, 4.2, 5.4, 3),
          pointedArch(M + 3.2, M + 5, y0 + 1, 4.2, 5.4, 3),
        ],
        4.4,
        5.6,
        true,
      );
      S2();
      g.extrude(pointedArch(M - 2.65, M + 2.65, y0, 5.6, 9.02, 5), [pointedArch(M - 2.3, M + 2.3, y0 + 0.01, 5.6, 8.6, 5)], 5.6, 5.82);
      g.box(A, 10.3, 5.5, B, 10.6, 5.95);
      dentils(g, A, B, 11.5, 5.6, 0.3, 0.32);
      g.box(A - 0.1, 12, 5.4, B + 0.1, 12.4, 6.05);
    }
    g.mtx(null);
    S();
    g.box(a, 12.4, -5.6, b, 13, 5.6);
    balustrade(g, a + 0.2, b - 0.2, 13, 5.3, 1.1, 0.4);
    balustrade(g, a + 0.2, b - 0.2, 13, -5.3, 1.1, 0.4);
    const ex = q * 22.2;
    g.mtx(new M4().makeRotationY((q * PI) / 2).setPosition(ex, 0, 0));
    S();
    g.extrude(rectPts(-5.6, y0, 5.6, 12.4), [pointedArch(-1.9, 1.9, y0 + 0.02, 5.2, 7.9, 5)], -1.2, 0, true);
    g.mtx(null);
    for (const z of [5.6, -5.6]) {
      S();
      g.lathe(
        ex,
        z,
        [
          [1.2, y0],
          [1.2, y0 + 0.8],
          [1, y0 + 1],
          [1, 13.6],
          [1.3, 13.9],
          [1.3, 14.2],
        ],
        8,
      );
      g.dome(ex, 14.2, z, 1.1, 1.3, 8, 4, 0.1);
      g.tube(
        [
          [ex, 15.4, z],
          [ex, 16.4, z],
        ],
        0.06,
        4,
        0.01,
      );
    }
  }
  /* warm light inside the vault */ for (const x of [-7.4, 7.4]) {
    g.mat(K.paint, 0x3a3d3f, 0.5, 0.4);
    g.bx(x, 0.9, 0, 0.62, 0.12, 0.62, 'd');
    g.mat(K.ceramic, 0xffb255, 0.5, 0, 0.5);
    g.bx(x, 1.02, 0, 0.5, 0.05, 0.5, 'd');
  }
  g.mat(K.basalt, 0xffffff, 0.6);
  g.quad([-8.6, y0 + 0.02, 4.9], [8.6, y0 + 0.02, 4.9], [8.6, y0 + 0.02, -4.9], [-8.6, y0 + 0.02, -4.9]);
  /* steps down into the harbour */ g.mat(K.stone, 0xcabfa6, 0.45);
  for (let i = 0; i < 15; i++) g.box(-15, -i * 0.22 - 0.3, 20 + i * 0.42, 15, -i * 0.22 - 0.08, 20.6 + i * 0.42, 'b');
  for (const [x0, x1] of [
    [-22.2, -16.4],
    [-13.6, -5],
    [5, 13.6],
    [16.4, 22.2],
  ]) {
    solidLocal(g, x0, 3.6, x1, 6.9, 30);
    solidLocal(g, x0, -6.9, x1, -3.6, 30);
  }
  for (const [x, z] of [
    [-14, 12],
    [0, 13],
    [14, 12],
    [-14, -12],
    [0, -13],
    [14, -12],
    [0, 0],
  ])
    lightLocal(g, x, z, 1.7, 24);
}
/* ---------- Taj Mahal Palace hotel ---------- */
function buildTaj(g, F) {
  const cx = 838,
    cz = 1463;
  g.at(cx, CURB, cz, PI / 2);
  LMK.taj = { x: cx, z: cz, r: 60 };
  const W = 59,
    D = 20,
    gh = 5.4,
    fh = 4.5,
    H = gh + 4 * fh,
    B = () => g.mat(K.basalt, 0xc9c2bb, 0.5),
    C = () => g.mat(K.plaster, 0xfaf1df, 0.5),
    T = [1.0, 0.98, 0.95];
  lbox(F, g, -W, -D, W, D, gh, H, 3.9, 4, FL.taj, T, 12);
  /* street arcade */ B();
  arcade(g, -W, W, 0, gh, 30, D - 3.4, D + 0.25, { pier: 1.0, sp: 0.5, ap: 0.84, trim: 0xfaf1df, trimLay: K.plaster });
  glowWall(g, -W, W, 0.2, gh, D - 3.2, 0xffb868, 0.05);
  g.mat(K.stone, 0xe9dfcf, 0.3);
  g.quad([-W, 0.12, D + 0.2], [W, 0.12, D + 0.2], [W, 0.12, D - 3.4], [-W, 0.12, D - 3.4]);
  B();
  g.box(-W, 0, -D, -W + 0.3, gh, D - 3.4);
  g.box(W - 0.3, 0, -D, W, gh, D - 3.4);
  g.box(-W, 0, -D, W, gh, -D + 0.3);
  /* the streets behind and beside it: lit windows in moulded arches, a door every few bays, plinth and string course */
  const blind = (hw, d, y1, n, trim = 0xfaf1df) => {
    const w = (2 * hw) / n;
    B();
    arcade(g, -hw, hw, 0, y1, n, d - 0.02, d + 0.34, { pier: w * 0.42, sp: 0.56, ap: 0.84, trim, trimLay: K.plaster });
    for (let i = 0; i < n; i++) {
      const m = -hw + (i + 0.5) * w,
        r = w * 0.29,
        door = i % 5 === 2,
        y0 = door ? 0.1 : 1.35;
      glowWall(g, m - r, m + r, y0, y1 * 0.84, d + 0.02, i % 3 ? 0xffb868 : 0xffd9a0, 0.05);
      if (!door) {
        B();
        g.box(m - r, 0, d, m + r, 1.3, d + 0.22);
        g.mat(K.plaster, trim, 0.5);
        g.box(m - r - 0.1, 1.28, d, m + r + 0.1, 1.42, d + 0.44);
      }
      g.mat(K.wood, door ? 0x5a3522 : 0xe9dfcf, 0.5);
      const ty = y1 * 0.56;
      g.box(m - 0.05, y0, d + 0.05, m + 0.05, y1 * 0.82, d + 0.13);
      g.box(m - r, ty - 0.05, d + 0.05, m + r, ty + 0.05, d + 0.13);
      if (!door) g.box(m - r, (y0 + ty) / 2 - 0.03, d + 0.05, m + r, (y0 + ty) / 2 + 0.03, d + 0.11);
      else for (const s of [-1, 1]) g.box(s < 0 ? m - r : m + 0.05, 0.1, d + 0.05, s < 0 ? m - 0.05 : m + r, 1.25, d + 0.11);
    }
    g.mat(K.basalt, 0x9a928a, 0.6);
    g.box(-hw - 0.1, 0, d, hw + 0.1, 0.56, d + 0.52);
    g.mat(K.plaster, trim, 0.5);
    g.box(-hw, y1 - 0.28, d, hw, y1 + 0.06, d + 0.52);
  };
  for (const [a, hw, d, n] of [
    [PI, W, D, 30],
    [PI / 2, D, W, 10],
    [-PI / 2, D, W, 10],
  ]) {
    g.push();
    g.sub(0, 0, 0, a);
    blind(hw, d, gh, n);
    g.pop();
  }
  /* continuous first-floor balcony and string courses */ C();
  g.box(-W - 0.3, gh - 0.25, D, W + 0.3, gh + 0.1, D + 1.7);
  balustrade(g, -W, W, gh + 0.1, D + 1.55, 1.05, 0.42);
  for (let i = 0; i <= 30; i++) g.box(-W + i * 3.933 - 0.16, gh - 0.95, D + 0.2, -W + i * 3.933 + 0.16, gh - 0.25, D + 1.35, 'bt');
  for (let f = 1; f < 4; f++) {
    g.box(-W - 0.12, gh + f * fh - 0.14, D, W + 0.12, gh + f * fh + 0.12, D + 0.3);
  }
  /* projecting oriel stacks with little curved hoods */
  for (const x of [-49, -39.4, -29.6, -13.6, 13.6, 29.6, 39.4, 49]) {
    const w = 2.05,
      d = D + 1.9;
    lwall(F, g, x - w, d, x + w, d, gh, H - 0.4, 1, 0, 4, FL.taj, T, (31 + x) | 0, 1.5);
    lwall(F, g, x + w, d, x + w, D, gh, H - 0.4, 1, 0, 4, FL.side, T, 3, 0.2);
    lwall(F, g, x - w, D, x - w, d, gh, H - 0.4, 1, 0, 4, FL.side, T, 3, 0.2);
    C();
    for (let f = 0; f <= 4; f++) {
      const y = gh + f * fh;
      g.box(x - w - 0.25, y - 0.16, D, x + w + 0.25, y + 0.14, d + 0.55);
      if (f < 4 && f > 0) balustrade(g, x - w, x + w, y + 0.14, d + 0.42, 0.85, 0.36);
    }
    for (const q of [-1, 1]) {
      g.cyl(x + q * w, gh, d, 0.16, H - 0.4, 0.16, 6, false);
    }
    g.mat(K.tile, 0xffffff, 0.5);
    g.dome(x, H - 0.3, d - 0.9, 2.5, 1.9, 12, 4, 0.06, 0.72);
  }
  /* cornice, steep red roof with dormers */ C();
  cornice(g, -W, -D, W, D, H, 0.9, 0.8);
  dentils(g, -W, W, H - 0.75, D + 0.1, 0.3, 0.36);
  g.mat(K.tile, 0xffffff, 0.55);
  g.quad([-W, H + 0.9, D], [W, H + 0.9, D], [W - 5, H + 6.2, D - 6.5], [-W + 5, H + 6.2, D - 6.5]);
  g.quad([W, H + 0.9, -D], [-W, H + 0.9, -D], [-W + 5, H + 6.2, -D + 6.5], [W - 5, H + 6.2, -D + 6.5]);
  g.quad([-W, H + 0.9, -D], [-W, H + 0.9, D], [-W + 5, H + 6.2, D - 6.5], [-W + 5, H + 6.2, -D + 6.5]);
  g.quad([W, H + 0.9, D], [W, H + 0.9, -D], [W - 5, H + 6.2, -D + 6.5], [W - 5, H + 6.2, D - 6.5]);
  g.mat(K.concrete, 0x9b8f80, 0.7);
  g.quad([-W + 5, H + 6.2, D - 6.5], [W - 5, H + 6.2, D - 6.5], [W - 5, H + 6.2, -D + 6.5], [-W + 5, H + 6.2, -D + 6.5]);
  for (let i = 0; i < 9; i++) {
    const x = -48 + i * 12;
    if (Math.abs(x) < 8) continue;
    C();
    g.extrude(
      [
        [x - 1.5, H + 0.9],
        [x + 1.5, H + 0.9],
        [x + 1.5, H + 3.4],
        [x, H + 5],
        [x - 1.5, H + 3.4],
      ],
      [pointedArch(x - 0.7, x + 0.7, H + 1.4, H + 2.7, H + 3.6, 3)],
      D - 5.5,
      D - 0.6,
    );
    pane(g, x - 0.8, x + 0.8, H + 1.3, H + 3.6, D - 1, 0xffb868, 0.05, 1.0);
    g.mat(K.tile, 0xffffff, 0.55);
    g.quad([x + 1.8, H + 3.2, D - 0.3], [x + 1.8, H + 3.2, D - 5.6], [x, H + 5.3, D - 5.6], [x, H + 5.3, D - 0.3], true);
    g.quad([x - 1.8, H + 3.2, D - 5.6], [x - 1.8, H + 3.2, D - 0.3], [x, H + 5.3, D - 0.3], [x, H + 5.3, D - 5.6], true);
  }
  /* corner and flanking towers with red Florentine domes */
  const tower = (x, z, r, top, dh, sd) => {
    g.push();
    const n = 8;
    for (let k = 0; k < n; k++) {
      const a = ((k - 0.5) / n) * TAU,
        b = ((k + 0.5) / n) * TAU;
      lwall(
        F,
        g,
        x + Math.sin(a) * r,
        z + Math.cos(a) * r,
        x + Math.sin(b) * r,
        z + Math.cos(b) * r,
        gh,
        top,
        1,
        0,
        Math.round((top - gh) / fh),
        FL.taj,
        T,
        sd + k,
        1.3,
      );
    }
    B();
    g.lathe(
      x,
      z,
      [
        [r * 1.08, 0],
        [r * 1.08, 1],
        [r, 1.2],
        [r, gh],
      ],
      8,
      -PI / 8,
      TAU - PI / 8,
    );
    C();
    for (let y = gh; y < top; y += fh)
      g.lathe(
        x,
        z,
        [
          [r, y - 0.2],
          [r * 1.12, y - 0.1],
          [r * 1.12, y + 0.14],
          [r, y + 0.25],
        ],
        8,
        -PI / 8,
        TAU - PI / 8,
      );
    g.lathe(
      x,
      z,
      [
        [r, top - 0.8],
        [r * 1.22, top - 0.1],
        [r * 1.22, top + 0.5],
        [r * 1.02, top + 0.6],
      ],
      8,
      -PI / 8,
      TAU - PI / 8,
    );
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      g.bx(x + Math.sin(a) * r * 1.12, top + 0.5, z + Math.cos(a) * r * 1.12, 0.28, 1.3, 0.28);
    }
    g.pop();
    ribDome(g, x, top + 0.9, z, r * 0.98, dh, { pw: 0.74, bulge: 0.05, ribs: 8 });
  };
  tower(-W, D, 5, H + 3.4, 7.2, 40);
  tower(W, D, 5, H + 3.4, 7.2, 60);
  tower(-W, -D, 4.6, H + 2.2, 6.4, 80);
  tower(W, -D, 4.6, H + 2.2, 6.4, 90);
  tower(-20.8, D + 0.2, 3.1, H + 3.6, 4.8, 21);
  tower(20.8, D + 0.2, 3.1, H + 3.6, 4.8, 28);
  /* the great central dome on its arcaded drum */
  {
    const r = 9.6,
      y = H + 5.6;
    g.mat(K.basalt, 0xd8d0c6, 0.5);
    g.box(-11.5, H, -11.5, 11.5, y, 11.5);
    C();
    cornice(g, -11.5, -11.5, 11.5, 11.5, y, 0.7, 0.5);
    for (let k = 0; k < 8; k++) {
      g.push();
      g.sub(0, 0, 0, (k / 8) * TAU);
      const w = r * Math.tan(PI / 8);
      g.mat(K.basalt, 0xe6ddd0, 0.5);
      g.extrude(rectPts(-w, y + 0.7, w, y + 9), [pointedArch(-1.9, 1.9, y + 2, y + 5.6, y + 7.6, 5)], r - 0.8, r);
      pane(g, -2.2, 2.2, y + 1.8, y + 7.8, r - 0.75, 0xffb868, 0.06, 1.0);
      C();
      g.extrude(pointedArch(-2.2, 2.2, y + 1.8, y + 5.6, y + 8, 5), [pointedArch(-1.9, 1.9, y + 1.81, y + 5.6, y + 7.6, 5)], r, r + 0.22);
      g.bx(-0.08, y + 2, r - 0.3, 0.16, 5, 0.16);
      g.pop();
      g.push();
      g.sub(0, 0, 0, ((k + 0.5) / 8) * TAU);
      C();
      g.bx(0, y + 0.7, r * 1.06, 0.8, 9.4, 0.8);
      g.pyramid(0, y + 10.1, r * 1.06, 0.62, 2, 4);
      g.pop();
    }
    C();
    g.lathe(
      0,
      0,
      [
        [r, y + 8.8],
        [r * 1.16, y + 9.3],
        [r * 1.16, y + 9.8],
        [r * 1.02, y + 10],
      ],
      24,
    );
    ribDome(g, 0, y + 10.2, 0, r, 14.2, { pw: 0.72, bulge: 0.04, ribs: 16, seg: 20, spire: 1.5 });
  }
  for (const [x, z] of [
    [-24.5, 9.5],
    [24.5, 9.5],
    [-24.5, -9.5],
    [24.5, -9.5],
  ]) {
    ribDome(g, x, H + 7.4, z, 3.2, 4.6, { pw: 0.74, ribs: 8 });
    g.mat(K.basalt, 0xe6ddd0, 0.5);
    g.lathe(
      x,
      z,
      [
        [3.1, H + 2],
        [3.1, H + 7.2],
      ],
      8,
    );
  }
  solidLocal(g, -W, -D, W, D - 3.4, 40);
  for (let i = 0; i <= 30; i += 1) {
    const lx = -W + i * 3.933;
    addPost(g.ox + lx * g.cs + (D - 0.1) * g.sn, g.oz - lx * g.sn + (D - 0.1) * g.cs, 0.5, 5);
  }
  for (let i = -5; i <= 5; i++) lightLocal(g, i * 11, D + 4.5, 0.95, 17);
  /* modern tower wing */
  g.at(847, CURB, 1383, PI / 2);
  const w = 16.5,
    d = 11.5,
    th = 74;
  lbox(F, g, -w, -d, w, d, 5, th, 3.3, 21, FL.taj, [1.02, 0.98, 0.9], 5);
  B();
  arcade(g, -w, w, 0, 5, 8, d - 1.2, d + 0.1, { pier: 0.9 });
  glowWall(g, -w, w, 0.2, 5, d - 1.2, 0xffc884, 0.06);
  g.box(-w, 0, -d, w, 5, d - 1.6, 't');
  for (const [a, hw, e, n] of [
    [PI, w, d, 8],
    [PI / 2, d, w, 6],
    [-PI / 2, d, w, 6],
  ]) {
    g.push();
    g.sub(0, 0, 0, a);
    blind(hw, e, 5, n);
    g.pop();
  }
  C();
  for (let f = 1; f < 21; f++) {
    const y = 5 + f * 3.286;
    for (const s of [1, -1]) g.box(-w - 0.5, y - 0.12, s > 0 ? d : -d - 0.55, w + 0.5, y + 0.08, s > 0 ? d + 0.55 : -d);
  }
  for (let k = 0; k < 4; k++) {
    g.push();
    g.sub(0, 0, 0, (k * PI) / 2);
    const a = k % 2 ? d : w,
      b = k % 2 ? w : d;
    C();
    arcade(g, -a - 0.9, a + 0.9, th, th + 6, k % 2 ? 5 : 7, b - 0.2, b + 0.9, { pier: 0.8, sp: 0.45, ap: 0.8 });
    g.pop();
  }
  g.mat(K.concrete, 0xd9d0c0, 0.7);
  g.box(-w, th, -d, w, th + 5.4, d);
  g.mat(K.plaster, 0xfaf1df, 0.5);
  cornice(g, -w, -d, w, d, th + 6, 0.7, 1.1);
  solidLocal(g, -w, -d, w, d, 80);
}
/* ---------- CSMT, the great Gothic railway terminus ---------- */
function buildCSMT(g, F) {
  const cx = 1098,
    cz = -520;
  g.at(cx, CURB, cz, -1.45);
  LMK.csmt = { x: 1062, z: -516, r: 50 };
  const S = () => g.mat(K.sandstone, 0xffffff, 0.52),
    S2 = () => g.mat(K.sandstone, TRIM, 0.5),
    R2 = () => g.mat(K.sandstone, REDST, 0.5),
    T = [1, 0.97, 0.92];
  const range = (x0, x1, z0, z1, H, nf, front, sd) => {
    /* two-storey pointed verandah in front of lit rooms */ lbox(F, g, x0, z0, x1, z1, 0, H, 3.8, nf, FL.goth, T, sd);
    if (front) {
      const n = Math.round((x1 - x0) / 3.6),
        h1 = 5.8;
      S();
      arcade(g, x0, x1, 0, h1, n, z1 + 2.2, z1 + 3, { pier: 0.85, sp: 0.5, ap: 0.82, trim: 0xb5613f });
      arcade(g, x0, x1, h1 + 0.5, h1 + 5.6, n, z1 + 2.2, z1 + 3, { pier: 0.8, sp: 0.5, ap: 0.82, trim: 0xb5613f });
      glowWall(g, x0, x1, 0.2, h1, z1 + 0.06, 0xffae5c, 0.04);
      glowWall(g, x0, x1, h1 + 0.5, h1 + 5.6, z1 + 0.06, 0xffae5c, 0.035);
      S2();
      g.box(x0 - 0.2, h1, z1 - 0.1, x1 + 0.2, h1 + 0.5, z1 + 3.4);
      balustrade(g, x0, x1, h1 + 0.5, z1 + 2.95, 0.95, 0.4);
      g.box(x0 - 0.2, h1 + 5.6, z1 - 0.1, x1 + 0.2, h1 + 6.1, z1 + 3.5);
      balustrade(g, x0, x1, h1 + 6.1, z1 + 3.2, 0.9, 0.5);
    }
    S2();
    cornice(g, x0, z0, x1, z1, H, 0.8, 0.5);
    for (let i = 0; i < n4(x1 - x0); i++) g.bx(x0 + 1.9 + i * 3.8, H - 0.9, z1 + 0.2, 0.34, 0.7, 0.5, 'bt');
  };
  const n4 = l => Math.round(l / 3.8);
  range(-46, -13, -10, 4, 17.6, 3, true, 9);
  range(13, 46, -10, 4, 17.6, 3, true, 17);
  g.mat(K.tile, 0xb9a79a, 0.6);
  g.gable(-46, -10, -13, 4, 18.4, 6.4, true, 0.6);
  g.gable(13, -10, 46, 4, 18.4, 6.4, true, 0.6);
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const x = s * (18 + i * 7.6);
      S();
      g.extrude(
        [
          [x - 1.6, 18.4],
          [x + 1.6, 18.4],
          [x + 1.6, 20.6],
          [x, 23.4],
          [x - 1.6, 20.6],
        ],
        [pointedArch(x - 0.75, x + 0.75, 18.9, 20.2, 21.6, 3)],
        0.5,
        3.8,
      );
      pane(g, x - 0.8, x + 0.8, 18.8, 21.6, 3.5, 0xffae5c, 0.05, 1.0);
      S2();
      g.pyramid(x, 23.4, 3.6, 0.25, 1.4, 4);
    }
  /* projecting end pavilions with gabled fronts and spired turrets */
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -57 : 45,
      x1 = x0 + 12,
      m = (x0 + x1) / 2,
      z1 = 27;
    lbox(F, g, x0, -12, x1, z1, 0, 19, 3.9, 3, FL.goth, T, 40 + s);
    S();
    g.extrude(
      [
        [x0, 0],
        [x1, 0],
        [x1, 19],
        [m, 28.5],
        [x0, 19],
      ],
      [
        pointedArch(m - 1.9, m + 1.9, 0.02, 4.2, 6.6, 5),
        pointedArch(m - 4.4, m - 2.6, 1.6, 4.2, 5.6, 3),
        pointedArch(m + 2.6, m + 4.4, 1.6, 4.2, 5.6, 3),
        pointedArch(m - 3.3, m - 0.3, 8.4, 13, 15.2, 4),
        pointedArch(m + 0.3, m + 3.3, 8.4, 13, 15.2, 4),
        ring(m, 20.2, 2.1, 14),
      ],
      z1,
      z1 + 0.9,
    );
    glowWall(g, x0 + 0.4, x1 - 0.4, 0.2, 6.4, z1 + 0.06, 0xffae5c, 0.055);
    glowWall(g, x0 + 0.4, x1 - 0.4, 8.2, 15.4, z1 + 0.06, 0xffc27a, 0.06);
    R2();
    g.extrude(ring(m, 20.2, 2.5, 18), [ring(m, 20.2, 2.1, 18)], z1 + 0.9, z1 + 1.1);
    g.mat(K.ceramic, 0xffc27a, 0.4, 0, 0.07);
    g.extrude(ring(m, 20.2, 2.1, 14), [], z1 + 0.1, z1 + 0.4);
    S2();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      g.tube(
        [
          [m, 20.2, z1 + 0.7],
          [m + Math.cos(a) * 2.1, 20.2 + Math.sin(a) * 2.1, z1 + 0.7],
        ],
        0.12,
        4,
      );
    }
    g.mat(K.tile, 0xb9a79a, 0.6);
    g.gable(x0, -12, x1, z1 + 0.4, 19, 9.4, false, 0.5);
    S2();
    for (const y of [7.2, 16.4]) g.box(x0 - 0.3, y, z1 + 0.8, x1 + 0.3, y + 0.5, z1 + 1.3);
    for (const x of [x0, x1]) {
      turret(g, x, 0, z1 + 0.4, 1.5, 23, 7.5);
      turret(g, x, 0, -12, 1.4, 21, 6);
    }
    g.pyramid(m, 28.3, z1 + 0.4, 0.5, 2.6, 6);
    for (const x of [x0, x1])
      for (let k = 0; k < 6; k++) {
        S();
        g.bx(x + (x === x0 ? -0.35 : 0.35), 0, -8 + k * 6, 0.9, 15, 1.1);
        g.pyramid(x + (x === x0 ? -0.35 : 0.35), 15, -8 + k * 6, 0.7, 2, 4);
      }
    solidLocal(g, x0, -12, x1, z1 + 1, 30);
  }
  /* centre block: porch, clock gable, turrets, ribbed stone dome */
  {
    lbox(F, g, -13, -12, 13, 7, 0, 25, 3.7, 5, FL.goth, T, 77);
    S();
    g.extrude(
      [
        [-9, 0],
        [9, 0],
        [9, 25],
        [0, 36],
        [-9, 25],
      ],
      [
        pointedArch(-2.4, 2.4, 0.02, 5.6, 8.6, 6),
        pointedArch(-7.4, -3.6, 0.02, 4.8, 7.4, 5),
        pointedArch(3.6, 7.4, 0.02, 4.8, 7.4, 5),
        pointedArch(-6.8, -3.4, 10.6, 14.6, 16.8, 4),
        pointedArch(-1.7, 1.7, 10.6, 15.2, 17.6, 4),
        pointedArch(3.4, 6.8, 10.6, 14.6, 16.8, 4),
      ],
      9,
      10.2,
    );
    g.box(-9, 0, 7, -8.2, 25, 9);
    g.box(8.2, 0, 7, 9, 25, 9);
    glowWall(g, -8.4, 8.4, 0.2, 8.8, 8.4, 0xffb25e, 0.07);
    glowWall(g, -8.4, 8.4, 10.4, 17.8, 8.4, 0xffc27a, 0.06);
    R2();
    for (const [a, b, y, ys, ya] of [
      [-2.4, 2.4, 0, 5.6, 8.6],
      [-7.4, -3.6, 0, 4.8, 7.4],
      [3.6, 7.4, 0, 4.8, 7.4],
      [-1.7, 1.7, 10.6, 15.2, 17.6],
    ])
      g.extrude(
        pointedArch(a - 0.34, b + 0.34, ys, ys + 0.01, ya + 0.45, 6),
        [pointedArch(a, b, ys + 0.002, ys + 0.02, ya, 6)],
        10.2,
        10.45,
      );
    S2();
    for (const y of [9.2, 18.4, 24.6]) g.box(-9.3, y, 9.9, 9.3, y + 0.55, 10.7);
    pinnacles(g, -8.4, 8.4, 9.75, 10.4, 8, 0.4, 1.4);
    clockFace(g, 0, 22.2, 10.3, 2.15);
    for (const x of [-9, 9]) turret(g, x, 0, 9.6, 1.75, 30, 9);
    for (const [x, z] of [
      [-13, 7],
      [13, 7],
      [-13, -12],
      [13, -12],
    ])
      turret(g, x, 0, z, 1.5, 29, 8);
    g.mat(K.tile, 0xb9a79a, 0.6);
    g.gable(-9, -12, 9, 10, 25.2, 10.6, false, 0.3);
    const y = 27,
      r = 8.4;
    S();
    g.push();
    g.sub(0, 0, -3, 0);
    g.box(-9.4, 24, -9.4, 9.4, y, 9.4);
    for (let k = 0; k < 8; k++) {
      g.push();
      g.sub(0, 0, 0, (k / 8) * TAU);
      const w = r * Math.tan(PI / 8);
      S();
      g.extrude(
        rectPts(-w, y, w, y + 8.4),
        [pointedArch(-2.5, -0.25, y + 1.2, y + 4.8, y + 6.6, 4), pointedArch(0.25, 2.5, y + 1.2, y + 4.8, y + 6.6, 4)],
        r - 0.7,
        r,
      );
      pane(g, -2.7, 2.7, y + 1, y + 6.8, r - 0.6, 0xffb25e, 0.055, 1.0);
      S2();
      g.extrude(
        [
          [-2.9, y + 8],
          [2.9, y + 8],
          [0, y + 12.4],
        ],
        [],
        r - 0.4,
        r + 0.25,
      );
      g.pop();
      g.push();
      g.sub(0, 0, 0, ((k + 0.5) / 8) * TAU);
      S();
      g.bx(0, y, r * 1.08, 1, 9.6, 1);
      S2();
      g.pyramid(0, y + 9.6, r * 1.08, 0.72, 3.6, 4);
      g.pop();
    }
    g.lathe(
      0,
      0,
      [
        [r, y + 8.2],
        [r * 1.12, y + 8.6],
        [r * 1.12, y + 9.1],
        [r, y + 9.3],
      ],
      16,
    );
    g.pop();
    g.push();
    g.sub(0, 0, -3, 0);
    ribDome(g, 0, y + 9.4, 0, r * 0.98, 13.6, {
      lay: K.sandstone,
      col: 0xd9c8a8,
      ribLay: K.sandstone,
      rib: 0xf3e2bd,
      pw: 0.74,
      bulge: 0.02,
      ribs: 16,
      seg: 20,
      spire: 0.84,
    });
    /* statue of a torch-bearer on the lantern (simple figure) */ g.mat(K.stone, 0xe9e2d2, 0.5);
    const ty = y + 9.4 + 13.6 * 0.96 + r * 0.8;
    g.lathe(
      0,
      0,
      [
        [0.9, ty],
        [0.75, ty + 1.4],
        [0.5, ty + 2.6],
        [0.62, ty + 3.3],
        [0.2, ty + 3.7],
      ],
      8,
    );
    g.dome(0, ty + 3.7, 0, 0.33, 0.6, 8, 4);
    g.tube(
      [
        [0.4, ty + 3.2, 0],
        [1, ty + 4, 0.1],
        [1.05, ty + 5, 0.1],
      ],
      0.14,
      5,
    );
    g.mat(K.ceramic, 0xffd08a, 0.4, 0, 0.4);
    g.dome(1.05, ty + 5, 0.1, 0.22, 0.5, 6, 3);
    g.pop();
    solidLocal(g, -13, -12, 13, 10.4, 40);
  }
  solidLocal(g, -46, -10, -13, 7, 24);
  solidLocal(g, 13, -10, 46, 7, 24);
  /* forecourt railings and lawn */ S();
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -44 : 8,
      x1 = s < 0 ? -8 : 44;
    g.box(x0, 0, 31, x1, 0.7, 31.4);
    g.mat(K.metal, 0x23302b, 0.5, 0.3);
    for (let k = 0; k <= (x1 - x0) / 0.5; k++) g.bx(x0 + k * 0.5, 0.7, 31.2, 0.05, 1.2, 0.05, 'd');
    g.box(x0, 1.7, 31.15, x1, 1.78, 31.25);
    g.mat(K.grass, 0xffffff, 0.6);
    g.box(x0 + 1, 0, 11, x1 - 1, 0.22, 30, 'd');
    S();
    solidLocal(g, x0, 31, x1, 31.4, 1.9);
  }
  for (const [x, z] of [
    [-36, 12],
    [-24, 12],
    [-11, 15],
    [0, 17],
    [11, 15],
    [24, 12],
    [36, 12],
    [-51, 32],
    [51, 32],
  ])
    lightLocal(g, x, z, 1.0, 20);
}
const ring = (cx, cy, r, n) => {
  const o = [];
  for (let i = 0; i < n; i++) o.push([cx + Math.cos((i / n) * TAU) * r, cy + Math.sin((i / n) * TAU) * r]);
  return o;
};
/* ---------- civic Gothic: corporation building, university clock tower, court ---------- */
function buildCivic(g, F) {
  const S = () => g.mat(K.sandstone, 0xffffff, 0.52),
    S2 = () => g.mat(K.sandstone, TRIM, 0.5),
    T = [1, 0.96, 0.9];
  {
    /* V-shaped municipal building facing the terminus */ g.at(976, CURB, -524, PI / 2 + 0.05);
    LMK.bmc = { x: 976, z: -524, r: 26 };
    const H = 21;
    for (const s of [-1, 1]) {
      g.push();
      g.sub(0, 0, 0, s * 0.58);
      g.push();
      g.sub(s * 30, 0, -9, 0);
      lbox(F, g, -26, -8, 26, 8, 0, H, 3.8, 4, FL.goth, T, 60 + s);
      S();
      arcade(g, -26, 26, 0, 5.2, 13, 8, 8.7, { pier: 0.9, trim: 0xb5613f });
      glowWall(g, -26, 26, 0.2, 5.2, 8.05, 0xffae5c, 0.04);
      S2();
      cornice(g, -26, -8, 26, 8, H, 0.8, 0.5);
      g.mat(K.tile, 0xc9b2a4, 0.6);
      g.gable(-26, -8, 26, 8, H + 0.8, 6, true, 0.5);
      for (let i = 0; i < 5; i++) {
        const x = -20 + i * 10;
        S();
        g.extrude(
          [
            [x - 1.8, H + 0.8],
            [x + 1.8, H + 0.8],
            [x + 1.8, H + 3.4],
            [x, H + 6.6],
            [x - 1.8, H + 3.4],
          ],
          [pointedArch(x - 0.8, x + 0.8, H + 1.4, H + 3, H + 4.4, 3)],
          4,
          8.3,
        );
        turret(g, x + 5, H, 8, 0.7, H + 4, 3.4, { bands: [1] });
      }
      solidLocal(g, -26, -8, 26, 8.7, 28);
      g.pop();
      g.pop();
    }
    lbox(F, g, -8, -8, 8, 8, 0, 34, 4, 7, FL.goth, T, 91);
    S();
    g.extrude(
      [
        [-8, 0],
        [8, 0],
        [8, 27],
        [0, 34],
        [-8, 27],
      ],
      [pointedArch(-2.6, 2.6, 0.02, 6, 9.4, 6), pointedArch(-5.6, -1, 13, 18, 20.6, 4), pointedArch(1, 5.6, 13, 18, 20.6, 4)],
      8,
      9.2,
    );
    glowWall(g, -7.6, 7.6, 0.2, 21, 8.05, 0xffb25e, 0.055);
    clockFace(g, 0, 25.6, 9.3, 1.7);
    S2();
    for (const y of [11, 22.6]) g.box(-8.3, y, 8.9, 8.3, y + 0.5, 9.8);
    for (const [x, z] of [
      [-8, 8],
      [8, 8],
      [-8, -8],
      [8, -8],
    ])
      turret(g, x, 0, z, 1.35, 40, 7);
    S();
    g.box(-6.4, 34, -6.4, 6.4, 46, 6.4);
    for (let k = 0; k < 4; k++) {
      g.push();
      g.sub(0, 0, 0, (k * PI) / 2);
      S();
      g.extrude(rectPts(-6.4, 34, 6.4, 46), [pointedArch(-4.6, -0.5, 36, 41, 43.8, 4), pointedArch(0.5, 4.6, 36, 41, 43.8, 4)], 6.4, 7);
      pane(g, -5, 5, 35.8, 44, 6.5, 0xffb25e, 0.05, 1.0);
      g.pop();
    }
    S2();
    cornice(g, -6.6, -6.6, 6.6, 6.6, 46, 0.9, 0.7);
    for (const [x, z] of [
      [-6.4, 6.4],
      [6.4, 6.4],
      [-6.4, -6.4],
      [6.4, -6.4],
    ]) {
      S2();
      g.pyramid(x, 46.9, z, 1, 5, 6);
    }
    S();
    g.lathe(
      0,
      0,
      [
        [5.7, 46.9],
        [5.7, 51.5],
        [6.3, 51.9],
        [6.3, 52.4],
      ],
      8,
    );
    ribDome(g, 0, 52.4, 0, 5.8, 9.4, { lay: K.sandstone, col: 0xdccaa6, ribLay: K.sandstone, pw: 0.72, ribs: 8, spire: 1.7 });
    solidLocal(g, -8, -8, 8, 9.2, 60);
    for (const x of [-26, -8, 8, 26]) lightLocal(g, x, 16, 0.9, 18);
  }
  {
    /* university clock tower beside the Oval */ g.at(530, CURB, 590, -PI / 2);
    LMK.rajabai = { x: 530, z: 590, r: 14 };
    S();
    const w = 5.6;
    g.box(-w - 1, 0, -w - 1, w + 1, 1.4, w + 1);
    for (let k = 0; k < 4; k++) {
      g.push();
      g.sub(0, 0, 0, (k * PI) / 2);
      S();
      g.extrude(
        rectPts(-w, 1.4, w, 40),
        [
          pointedArch(-2.4, 2.4, 1.42, 6.6, 10, 6),
          pointedArch(-2.6, -0.4, 15, 21, 23, 4),
          pointedArch(0.4, 2.6, 15, 21, 23, 4),
          pointedArch(-2.6, -0.4, 27, 35, 37.4, 4),
          pointedArch(0.4, 2.6, 27, 35, 37.4, 4),
        ],
        w - 0.8,
        w,
      );
      pane(g, -3, 3, 1.5, 38, w - 0.8, 0xffb25e, 0.045, 1.5);
      S2();
      for (const y of [12.4, 25, 39.6]) g.box(-w - 0.5, y, w - 0.2, w + 0.5, y + 0.7, w + 0.6);
      S();
      g.extrude(
        [
          [-w + 0.5, 40.2],
          [w - 0.5, 40.2],
          [w - 0.5, 52],
          [0, 57],
          [-w + 0.5, 52],
        ],
        [ring(0, 47, 2.6, 18)],
        w - 1.6,
        w - 0.4,
      );
      g.push();
      clockFace(g, 0, 47, w - 0.5, 2.5);
      g.pop();
      S();
      g.extrude(rectPts(-3.2, 54, 3.2, 66), [pointedArch(-2.6, -0.3, 56, 61.5, 63.8, 4), pointedArch(0.3, 2.6, 56, 61.5, 63.8, 4)], 3, 3.8);
      pane(g, -2.8, 2.8, 55.6, 64, 3.05, 0xffc27a, 0.07, 1.0);
      S2();
      g.extrude(
        [
          [-3, 65.6],
          [3, 65.6],
          [0, 71],
        ],
        [],
        3,
        3.9,
      );
      g.pop();
    }
    S();
    g.box(-w + 0.5, 40, -w + 0.5, w - 0.5, 54, w - 0.5);
    for (const [x, z] of [
      [-w, w],
      [w, w],
      [-w, -w],
      [w, -w],
    ]) {
      turret(g, x, 0, z, 1.25, 44, 9);
      S();
      g.lathe(
        x * 0.62,
        z * 0.62,
        [
          [0.9, 54],
          [0.9, 66],
        ],
        6,
      );
      S2();
      g.pyramid(x * 0.62, 66, z * 0.62, 1, 5, 6);
    }
    S2();
    g.lathe(
      0,
      0,
      [
        [4.4, 66],
        [4.8, 66.5],
        [4.2, 67],
      ],
      8,
    );
    g.mat(K.sandstone, 0xe0cfa8, 0.5);
    g.pyramid(0, 67, 0, 4, 16, 8, 0.1);
    g.mat(K.metal, 0xcfa94e, 0.35, 0.7);
    g.tube(
      [
        [0, 82.5, 0],
        [0, 86, 0],
      ],
      0.1,
      4,
      0.02,
    );
    solidLocal(g, -w - 1, -w - 1, w + 1, w + 1, 90);
    g.push();
    g.sub(0, 0, -22, 0);
    lbox(F, g, -34, -9, 34, 9, 0, 15, 3.8, 3, FL.goth, T, 33);
    S();
    arcade(g, -34, 34, 0, 5.4, 17, 9, 9.8, { trim: 0xb5613f });
    glowWall(g, -34, 34, 0.2, 5.4, 9.05, 0xffae5c, 0.04);
    S2();
    cornice(g, -34, -9, 34, 9, 15, 0.7, 0.5);
    g.mat(K.tile, 0xc9b2a4, 0.6);
    g.gable(-34, -9, 34, 9, 15.7, 6, true, 0.5);
    solidLocal(g, -34, -9, 34, 9.8, 20);
    for (const x of [-34, -17, 17, 34]) turret(g, x, 0, 9.4, 1.2, 20, 7);
    g.pop();
    for (const [x, z] of [
      [-9, 9],
      [9, 9],
      [-28, -8],
      [28, -8],
    ])
      lightLocal(g, x, z, 0.9, 18);
  }
  {
    /* high court range */ g.at(540, CURB, 425, -PI / 2);
    LMK.court = { x: 540, z: 425, r: 40 };
    lbox(F, g, -44, -14, 44, 12, 0, 21, 3.8, 4, FL.goth, T, 14);
    S();
    arcade(g, -44, 44, 0, 5.4, 22, 12, 12.8, { trim: 0xb5613f });
    glowWall(g, -44, 44, 0.2, 5.4, 12.05, 0xffae5c, 0.04);
    S2();
    cornice(g, -44, -14, 44, 12, 21, 0.8, 0.5);
    g.mat(K.tile, 0xc9b2a4, 0.6);
    g.gable(-44, -14, 44, 12, 21.8, 8, true, 0.5);
    S();
    g.box(-7, 0, 6, 7, 32.1, 16);
    g.extrude(
      [
        [-7, 0],
        [7, 0],
        [7, 32],
        [0, 41],
        [-7, 32],
      ],
      [pointedArch(-2.6, 2.6, 0.02, 6, 9.4, 6), pointedArch(-3.6, 3.6, 14, 22, 26, 6)],
      16,
      17,
    );
    glowWall(g, -5, 5, 0.2, 27, 16.05, 0xffb25e, 0.05);
    g.mat(K.tile, 0xc9b2a4, 0.6);
    g.gable(-7, 6, 7, 17, 32.2, 9, false, 0.4);
    for (const x of [-7.4, 7.4]) turret(g, x, 0, 16.4, 1.9, 38, 14);
    for (const x of [-44, 44]) turret(g, x, 0, 12, 1.8, 25, 9);
    solidLocal(g, -44, -14, 44, 12.8, 30);
    solidLocal(g, -7, 10, 7, 17, 30);
    for (const x of [-34, -17, 0, 17, 34]) lightLocal(g, x, 20, 0.8, 17);
  }
}
/* ---------- museum dome, town hall, market, station, stadiums, fountain ---------- */
function buildMinor(g, F) {
  const S = () => g.mat(K.basalt, 0xe9dcc8, 0.52),
    C = () => g.mat(K.plaster, 0xf6f1e6, 0.5);
  {
    g.at(800, CURB, 880, 0.52);
    LMK.museum = { x: 800, z: 880, r: 34 };
    lbox(F, g, -44, -14, 44, 12, 0, 13, 3.9, 3, FL.taj, [1, 0.92, 0.8], 8);
    S();
    arcade(g, -44, 44, 0, 6, 19, 12, 13.4, { pier: 1.1 });
    glowWall(g, -44, 44, 0.2, 6, 12.05, 0xffb868, 0.035);
    C();
    cornice(g, -44, -14, 44, 12, 13, 0.9, 0.7);
    balustrade(g, -44, 44, 13.9, 12.4, 1.2, 0.6);
    S();
    g.box(-12, 0, -12, 12, 19, 16);
    g.extrude(rectPts(-12, 0, 12, 19), [pointedArch(-3.4, 3.4, 0.02, 7, 11.2, 6)], 16, 17.2);
    glowWall(g, -4, 4, 0.2, 11.4, 16.05, 0xffb868, 0.05);
    C();
    cornice(g, -12, -12, 12, 17, 19, 0.8, 0.6);
    g.lathe(
      0,
      0,
      [
        [10.4, 19.8],
        [10.4, 25],
        [11.2, 25.5],
        [11.2, 26],
      ],
      16,
    );
    ribDome(g, 0, 26, 0, 10.4, 13, { lay: K.plaster, col: 0xe7e6e0, rib: 0xffffff, pw: 0.72, bulge: 0.05, ribs: 16, seg: 18, spire: 0.9 });
    for (const [x, z] of [
      [-12, 16],
      [12, 16],
      [-12, -12],
      [12, -12],
      [-44, 12],
      [44, 12],
    ])
      chhatri(g, x, 19.8 - (Math.abs(x) > 20 ? 6 : 0), z, 2, 3.4, { dome: 0xe7e6e0 });
    solidLocal(g, -44, -14, 44, 13.4, 20);
    for (const x of [-30, -12, 12, 30]) lightLocal(g, x, 20, 0.7, 18);
  }
  {
    /* town hall steps */ g.at(1180, CURB, 352, -1.4);
    LMK.townhall = { x: 1172, z: 350, r: 22 };
    const n = 18;
    g.mat(K.stone, 0xe6dfd2, 0.5);
    for (let i = 0; i < n; i++) g.box(-24, i * 0.22, -4, 24, (i + 1) * 0.22, 19 - i * 0.75, 'bd');
    const y = n * 0.22;
    C();
    g.box(-30, 0, -26, 30, y + 12, -4);
    for (let i = 0; i < 8; i++) {
      const x = -19.6 + i * 5.6;
      g.lathe(
        x,
        1,
        [
          [1.02, y],
          [1.02, y + 0.3],
          [0.86, y + 0.5],
          [0.7, y + 9.2],
          [0.95, y + 9.6],
          [1.1, y + 9.8],
        ],
        12,
      );
    }
    g.box(-23, y + 9.8, -4, 23, y + 12, 2.4);
    g.extrude(
      [
        [-23.6, y + 12],
        [23.6, y + 12],
        [0, y + 17.4],
      ],
      [],
      -4,
      2.6,
    );
    cornice(g, -30, -26, 30, -4, y + 12, 0.7, 0.5);
    glowWall(g, -21, 21, y + 0.2, y + 8, -3.9, 0xffc27a, 0.04);
    solidLocal(g, -30, -26, 30, -4, 18);
    solidLocal(g, -23, -4, 23, 6, 3);
    for (const x of [-18, 0, 18]) lightLocal(g, x, 14, 0.7, 18);
  }
  {
    /* old market with clock tower */ g.at(1050, CURB, -1310, -1.4);
    LMK.crawford = { x: 1036, z: -1308, r: 26 };
    lbox(F, g, -40, -26, 40, 22, 0, 11, 4, 2, FL.goth, [1, 0.95, 0.88], 19);
    g.mat(K.sandstone, 0xffffff, 0.5);
    arcade(g, -40, 40, 0, 5.6, 16, 22, 23, { trim: 0xb5613f });
    glowWall(g, -40, 40, 0.2, 5.6, 22.05, 0xffc27a, 0.07);
    g.mat(K.tile, 0xffffff, 0.55);
    g.gable(-40, -26, 40, -2, 11.4, 9, true, 0.8);
    g.gable(-40, -2, 40, 22, 11.4, 9, true, 0.8);
    g.push();
    g.sub(-32, 0, 18, 0);
    g.mat(K.sandstone, 0xffffff, 0.5);
    g.box(-4, 0, -4, 4, 30, 4);
    for (let k = 0; k < 4; k++) {
      g.push();
      g.sub(0, 0, 0, (k * PI) / 2);
      clockFace(g, 0, 25, 4.1, 1.8);
      g.mat(K.sandstone, TRIM, 0.5);
      for (const y of [9, 19, 29.6]) g.box(-4.4, y, 3.6, 4.4, y + 0.5, 4.5);
      g.pop();
    }
    g.mat(K.tile, 0xffffff, 0.5);
    g.pyramid(0, 30.2, 0, 5.6, 12, 4);
    g.pop();
    solidLocal(g, -40, -26, 40, 23, 20);
    for (const x of [-30, -10, 10, 30]) lightLocal(g, x, 28, 0.7, 16, 1);
  }
  {
    /* Churchgate terminus */ g.at(258, CURB, 120, 0);
    LMK.churchgate = { x: 258, z: 120, r: 30 };
    C();
    g.box(-23, 0, -35, 23, 9, 35);
    arcade(g, -23, 23, 0, 7, 7, 35, 37, { round: true, pier: 1.4, ap: 0.92 });
    glowWall(g, -23, 23, 0.2, 7, 35.05, 0xdff2ff, 0.07, 0x59656b);
    lbox(F, g, -20, -30, 20, 12, 9, 30, 3.6, 6, FL.office, [0.95, 0.92, 0.86], 22);
    g.mat(K.concrete, 0xcfc8bb, 0.6);
    g.box(-20.5, 30, -30.5, 20.5, 31, 12.5);
    solidLocal(g, -23, -35, 23, 37, 30);
    lightLocal(g, -12, 42, 0.8, 16, 1);
    lightLocal(g, 12, 42, 0.8, 16, 1);
  }
  /* cricket grounds */
  const stadium = (x, z, r, name, h) => {
    g.at(x, CURB, z, 0);
    LMK[name] = { x, z, r };
    const seg = 40;
    g.mat(K.concrete, 0xd6cfc2, 0.6);
    g.lathe(
      0,
      0,
      [
        [r, 0],
        [r, h * 0.62],
        [r + 1.2, h * 0.66],
        [r + 1.2, h * 0.72],
      ],
      seg,
    );
    g.mat(K.metal, 0x2c62a6, 0.5);
    {
      /* seating bowl, seen from inside */ const p = [
        [r - 0.5, h * 0.72],
        [r * 0.62, 1.2],
      ];
      g.lathe(0, 0, p, seg);
    }
    g.mat(K.grass, 0x9fe07a, 0.8, 0, 0.012);
    g.disc(0, 0.4, 0, r * 0.64, 32);
    g.mat(K.sand, 0xffffff, 0.8);
    g.box(-1.6, 0.42, -11, 1.6, 0.46, 11);
    /* white fabric canopy */ g.mat(K.canvas, 0xf6f8fb, 0.5, 0, 0.01);
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * TAU,
        b = ((i + 1) / seg) * TAU,
        R1 = r + 2.5,
        R0 = r * 0.74,
        w = Math.sin(i * PI) + (i & 1 ? 0.9 : -0.3);
      g.quad(
        [Math.sin(a) * R1, h + w, Math.cos(a) * R1],
        [Math.sin(b) * R1, h + (i & 1 ? -0.3 : 0.9), Math.cos(b) * R1],
        [Math.sin(b) * R0, h + 2.6, Math.cos(b) * R0],
        [Math.sin(a) * R0, h + 2.6, Math.cos(a) * R0],
      );
      g.quad(
        [Math.sin(b) * R1, h + (i & 1 ? -0.3 : 0.9) - 0.05, Math.cos(b) * R1],
        [Math.sin(a) * R1, h + w - 0.05, Math.cos(a) * R1],
        [Math.sin(a) * R0, h + 2.5, Math.cos(a) * R0],
        [Math.sin(b) * R0, h + 2.5, Math.cos(b) * R0],
      );
      g.quad(
        [Math.sin(a) * (r + 1), h * 0.72, Math.cos(a) * (r + 1)],
        [Math.sin(b) * (r + 1), h * 0.72, Math.cos(b) * (r + 1)],
        [Math.sin(b) * R1, h, Math.cos(b) * R1],
        [Math.sin(a) * R1, h, Math.cos(a) * R1],
      );
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.78,
        X = Math.sin(a) * (r + 5),
        Z = Math.cos(a) * (r + 5);
      g.mat(K.metal, 0xb9bdc0, 0.5, 0.3);
      g.cyl(X, 0, Z, 0.9, 46, 0.5, 8);
      g.push();
      g.sub(X, 46, Z, a + PI);
      g.box(-4.5, -1, -0.4, 4.5, 6, 0.2);
      g.mat(K.ceramic, 0xf3fbff, 0.4, 0, 1);
      for (let p = 0; p < 6; p++)
        for (let q = 0; q < 4; q++)
          g.quad(
            [-4.1 + p * 1.42, -0.6 + q * 1.6, 0.25],
            [-3 + p * 1.42, -0.6 + q * 1.6, 0.25],
            [-3 + p * 1.42, 0.6 + q * 1.6, 0.25],
            [-4.1 + p * 1.42, 0.6 + q * 1.6, 0.25],
          );
      g.pop();
      LMK.floods = LMK.floods || [];
      LMK.floods.push([x + X, 49, z + Z]);
      addPost(x + X, z + Z, 1, 46);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      addSolid(x + Math.sin(a) * r, z + Math.cos(a) * r, r * 0.14, 1.6, a, h);
    }
  };
  stadium(72, -408, 88, 'wankhede', 24);
  stadium(-20, 318, 74, 'brabourne', 15);
  {
    /* Flora Fountain on the nearest island */ let b = 1e9,
      bi = -1;
    MAP.blocks.forEach((r, i) => {
      const B = blockBox[i],
        x = (B[0] + B[2]) / 2,
        z = (B[1] + B[3]) / 2,
        d = hyp(x - 690, z - 270);
      if (d < b && B[2] - B[0] < 60 && B[3] - B[1] < 60) {
        b = d;
        bi = i;
      }
    });
    const B = blockBox[bi],
      x = (B[0] + B[2]) / 2,
      z = (B[1] + B[3]) / 2;
    LMK.flora = { x, z, r: 8 };
    g.at(x, CURB, z, 0.4);
    g.mat(K.stone, 0xefe7d8, 0.4);
    g.lathe(
      0,
      0,
      [
        [4.6, 0],
        [4.6, 0.7],
        [4.2, 0.8],
        [4.2, 0.3],
      ],
      16,
    );
    g.mat(K.plain, 0x2b4a55, 0.1);
    g.disc(0, 0.55, 0, 4.2, 16);
    g.mat(K.stone, 0xefe7d8, 0.4);
    g.lathe(
      0,
      0,
      [
        [1.8, 0.3],
        [1.5, 1.6],
        [2.4, 2.1],
        [2.5, 2.3],
        [0.9, 2.35],
        [0.7, 3.8],
        [1.5, 4.1],
        [1.55, 4.25],
        [0.5, 4.3],
        [0.42, 5.2],
        [0.7, 5.4],
        [0.5, 6.2],
        [0.3, 7],
        [0.12, 7.4],
      ],
      12,
    );
    g.dome(0, 7.3, 0, 0.25, 0.35, 8, 3);
    addPost(x, z, 4.6, 7);
    EXTRA_LIGHTS.push([x, z, 1, 16, 1]);
  }
}
/* ---------- Bandra-Worli style Sea Link, drivable ---------- */
const BR = { e: null, L: 0, hw: 8.6, H: 20 };
function bridgeY(s) {
  return BR.H * smooth(0, 400, s) * smooth(0, 430, BR.L - s) + 5 * Math.exp(-(((s - BR.L * 0.47) / 420) ** 2));
}
function buildSeaLink() {
  const e = (BR.e = MAP.edges.find(q => q.cls === 6));
  BR.L = e.len;
  const L = e.len,
    o = {},
    step = 10,
    n = Math.ceil(L / step),
    P = [];
  for (let i = 0; i <= n; i++) {
    const s = Math.min(L, i * step),
      a = edgeAt(e, s, {});
    P.push({ s, x: a.x, z: a.z, y: bridgeY(s) });
  }
  for (let i = 0; i <= n; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(n, i + 1)],
      l = hyp(b.x - a.x, b.z - a.z);
    P[i].dx = (b.x - a.x) / l;
    P[i].dz = (b.z - a.z) / l;
  }
  BR.P = P;
  const W = 9.4,
    gd = new GB(60000),
    at = (p, o, y) => [p.x + p.dz * o, p.y + y, p.z - p.dx * o];
  /* driving surface */ {
    const pos = [],
      nor = [],
      uv = [],
      mk = [],
      ix = [];
    let v = 0;
    const strip = (o0, o1, c, dy, s0, s1) => {
      for (let i = 0; i <= n; i++) {
        const p = P[i],
          a = at(p, o0, dy),
          b = at(p, o1, dy);
        pos.push(...a, ...b);
        nor.push(0, 1, 0, 0, 1, 0);
        uv.push(o0, p.s, o1, p.s);
        mk.push(...c, ...c);
        if (i < n && (s0 == null || ((p.s / 10) | 0) % 2 === 0)) {
          const k = v + i * 2;
          ix.push(k, k + 1, k + 3, k, k + 3, k + 2);
        }
      }
      v += (n + 1) * 2;
    };
    strip(W, -W, [0, 0, 0], 0.02);
    for (const q of [-8.3, 8.3]) strip(q + 0.07, q - 0.07, [0.62, 0.62, 0.6], 0.035);
    for (const q of [-0.55, 0.55]) strip(q + 0.07, q - 0.07, [0.7, 0.47, 0.06], 0.035);
    for (const q of [-4.4, 4.4]) strip(q + 0.07, q - 0.07, [0.62, 0.62, 0.6], 0.035, 0, 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('aMark', new THREE.Float32BufferAttribute(mk, 3));
    g.setIndex(ix);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT.deck);
    m.receiveShadow = true;
    scene.add(m);
  }
  /* box girder, crash barriers, median */
  const cc = () => gd.mat(K.concrete, 0xdad4c8, 0.55);
  const loop = (pts, close) => {
    for (let i = 0; i < n; i++) {
      const p = P[i],
        q = P[i + 1];
      for (let k = 0; k < pts.length - (close ? 0 : 1); k++) {
        const a = pts[k],
          b = pts[(k + 1) % pts.length];
        gd.quad(at(p, a[0], a[1]), at(q, a[0], a[1]), at(q, b[0], b[1]), at(p, b[0], b[1]));
      }
    }
  };
  cc();
  loop(
    [
      [W, 0],
      [W + 0.9, 0.0],
      [W + 0.9, -1],
      [4.8, -3.1],
      [-4.8, -3.1],
      [-W - 0.9, -1],
      [-W - 0.9, 0],
      [-W, 0],
    ].reverse(),
  );
  for (const s of [-1, 1]) {
    const b = [
      [W + 0.5, 0],
      [W + 0.5, 1],
      [W + 0.2, 1],
      [W - 0.05, 0],
    ].map(q => [q[0] * s, q[1]]);
    loop(s > 0 ? b : b.reverse());
  }
  loop([
    [0.32, 0],
    [0.16, 0.95],
    [-0.16, 0.95],
    [-0.32, 0],
  ]);
  gd.mat(K.metal, 0x9aa2a6, 0.5, 0.4);
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const a = at(P[i], s * (W + 0.35), 1.45),
        b = at(P[i + 1], s * (W + 0.35), 1.45);
      gd.tube([a, b], 0.05, 4);
    }
  /* piers */ cc();
  for (let s = 60; s < L - 60; s += 52) {
    const i = Math.round(s / step),
      p = P[i];
    if (p.y < 4) continue;
    if (Math.abs(s - (L * 0.47 - 128)) < 60 || Math.abs(s - (L * 0.47 + 128)) < 60 || Math.abs(s - L * 0.47) < 130) continue;
    const yaw = Math.atan2(p.dx, p.dz);
    gd.at(p.x, 0, p.z, yaw);
    for (const q of [-4.4, 4.4]) {
      gd.lathe(
        q,
        0,
        [
          [1.7, SEA_Y - 2],
          [1.5, p.y - 6],
          [2.4, p.y - 3.2],
        ],
        8,
      );
    }
    gd.box(-7.2, p.y - 4, -1.5, 7.2, p.y - 3, 1.5);
    gd.mat(K.mossy, 0xffffff, 0.5);
    gd.box(-8, SEA_Y - 2, -3, 8, SEA_Y + 1.1, 3);
    cc();
    gd.at(0, 0, 0, 0);
  }
  /* twin inverted-Y pylons with fanned stays */
  BR.pyl = [];
  const cab = new GB(20000);
  cab.mat(K.plastic, 0xe9e4d6, 0.6, 0.1, 0.006);
  for (const s0 of [L * 0.47 - 128, L * 0.47 + 128]) {
    const i = Math.round(s0 / step),
      p = P[i],
      yaw = Math.atan2(p.dx, p.dz),
      top = 148,
      join = 90;
    BR.pyl.push({ x: p.x, z: p.z, top });
    gd.at(p.x, 0, p.z, yaw);
    cc();
    gd.mat(K.mossy, 0xffffff, 0.5);
    gd.box(-24, SEA_Y - 2, -7, 24, SEA_Y + 2.4, 7);
    gd.mat(K.concrete, 0xf1e6d2, 0.55, 0, 0.004);
    for (const q of [-1, 1]) {
      const sec = [
        [q * 21, SEA_Y + 2, 6, 7.4],
        [q * 14.4, p.y, 5, 6.6],
        [q * 12.4, p.y + 14, 4.6, 6.2],
        [q * 2.8, join, 4, 5.6],
        [q * 2.3, top, 2.8, 4.4],
      ];
      for (let k = 0; k < 4; k++) {
        const a = sec[k],
          b = sec[k + 1],
          r = (c, sx, sz) => [c[0] + (sx * c[2]) / 2, c[1], (sz * c[3]) / 2];
        const A = [r(a, -1, 1), r(a, 1, 1), r(a, 1, -1), r(a, -1, -1)],
          B2 = [r(b, -1, 1), r(b, 1, 1), r(b, 1, -1), r(b, -1, -1)];
        for (let f = 0; f < 4; f++) {
          const g2 = (f + 1) % 4;
          gd.quad(A[f], A[g2], B2[g2], B2[f]);
        }
      }
    }
    gd.box(-13.4, p.y - 6.2, -2.4, 13.4, p.y - 3.4, 2.4);
    gd.box(-3.6, join - 2, -1.9, 3.6, top, 1.9);
    gd.box(-3.2, top, -1.9, 3.2, top + 2, 1.9);
    gd.at(0, 0, 0, 0);
    for (const dir of [-1, 1])
      for (let c = 1; c <= 20; c++) {
        const s = s0 + dir * (9 + c * 5.7),
          a = edgeAt(e, s, {}),
          y = bridgeY(s),
          hy = join + 6 + (c / 20) * (top - join - 9);
        for (const q of [-1, 1]) {
          const from = [p.x + p.dz * q * 1.6, hy, p.z - p.dx * q * 1.6],
            to = [a.x + a.dz * q * (W + 0.6), y + 0.6, a.z - a.dx * q * (W + 0.6)];
          cab.tube([from, to], 0.13, 3);
          {
            const l = hyp(from[0] - to[0], from[1] - to[1], from[2] - to[2]),
              at2 = d => [to[0] + ((from[0] - to[0]) * d) / l, to[1] + ((from[1] - to[1]) * d) / l, to[2] + ((from[2] - to[2]) * d) / l];
            gd.mat(K.galv, 0xe4e8ea, 0.5, 0.5);
            gd.tube([at2(-0.4), at2(2.4)], 0.2, 5);
            gd.mat(K.rubber, 0x26241f, 0.5);
            gd.tube([at2(2.35), at2(2.75)], 0.23, 5, 0.15);
          }
          if (c === 20 || c === 1) (BR.fan = BR.fan || []).push(from, to);
        }
      }
  }
  const m = new THREE.Mesh(gd.geo(), MAT.kit);
  m.castShadow = false;
  m.receiveShadow = true;
  scene.add(m);
  const m2 = new THREE.Mesh(cab.geo(), MAT.kit);
  scene.add(m2);
  /* faint sheets so the stays still read from across the bay */
  {
    const p = [],
      f = BR.fan;
    for (let i = 0; i < f.length; i += 8)
      for (const q of [0, 1]) {
        const a = f[i + q * 2],
          b = f[i + q * 2 + 1],
          c = f[i + 4 + q * 2],
          d = f[i + 5 + q * 2];
        p.push(...a, ...b, ...d, ...a, ...d, ...c);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: Object.assign({}, GU),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
        vertexShader: 'varying vec3 vWPos; void main(){ vWPos=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
        fragmentShader:
          GLSL_SHARED +
          'void main(){ float d=length(vWPos-cameraPosition); float k=smoothstep(350.,1300.,d)*.30; vec3 c=mix(vec3(.10,.085,.08),vec3(.9,.62,.34),.18*uLampK); gl_FragColor=vec4(applyHaze(c,vWPos),k); }',
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = 60;
    scene.add(m);
  }
  /* where the player meets it */ LMK.sealink = { x: P[Math.round(n * 0.47)].x, z: P[Math.round(n * 0.47)].z, r: 200 };
}
function buildLandmarks() {
  const g = new GB(160000),
    F = new FB();
  buildGateway(g);
  buildTaj(g, F);
  const m1 = [g.geo(), F.geo()];
  const g2 = new GB(160000),
    F2 = new FB();
  buildCSMT(g2, F2);
  buildCivic(g2, F2);
  const g3 = new GB(60000),
    F3 = new FB();
  buildMinor(g3, F3);
  for (const [a, b] of [
    [g, F],
    [g2, F2],
    [g3, F3],
  ]) {
    const m = new THREE.Mesh(a === g ? m1[0] : a.geo(), MAT.kit);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    const f = new THREE.Mesh(a === g ? m1[1] : b.geo(), MAT.fac);
    f.castShadow = f.receiveShadow = true;
    scene.add(f);
  }
  buildSeaLink();
}
