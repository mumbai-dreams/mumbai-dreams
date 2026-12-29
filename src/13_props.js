/* ============================================================
   13  THINGS PEOPLE WEAR AND CARRY: real models with real materials, hung on a grip, the head, the back or the ground
   ============================================================ */
/* joints of the shared skeleton */
const HB = {
  pel: 0,
  sp: 1,
  sp1: 2,
  sp2: 3,
  neck: 4,
  head: 5,
  lc: 6,
  lu: 7,
  lf: 8,
  lh: 9,
  rc: 10,
  ru: 11,
  rf: 12,
  rh: 13,
  lt: 14,
  lk: 15,
  la: 16,
  lb: 17,
  rt: 18,
  rk: 19,
  ra: 20,
  rb: 21,
  jaw: 22,
};
class PGB extends GB {
  constructor(n) {
    super(n);
    this.dl = 0;
  }
  /* st(material, colour, roughness, metal, dye): dye 1 or 2 = coloured per person */
  st(n, c = 0xffffff, rough = 0.8, metal = 0, ch = 0) {
    this.lay = ST[n] + 64 * ch;
    this.col = Array.isArray(c) ? c : srgb(c);
    this.ro = rough;
    this.me = metal;
    this.em = 0;
    this.us = 1 / STM[n];
    return this;
  }
  sg(n) {
    return Math.max(this.dl > 1 ? 3 : 4, Math.round(n / (1 << this.dl)));
  }
  lathe(cx, cz, prof, seg, ...r) {
    return super.lathe(
      cx,
      cz,
      this.dl > 1 && prof.length > 4 ? prof.filter((_, i) => i === 0 || i === prof.length - 1 || i % 2 === 0) : prof,
      this.sg(seg || 12),
      ...r,
    );
  }
  tube(p, r, seg = 5, r1) {
    return super.tube(
      this.dl > 1 && p.length > 4 ? p.filter((_, i) => i === 0 || i === p.length - 1 || i % 2 === 0) : p,
      r,
      this.dl ? 3 : seg,
      r1,
    );
  }
  cyl(cx, y0, cz, r0, y1, r1, seg = 8, cap = true) {
    this.lathe(
      cx,
      cz,
      [
        [r0, y0],
        [r1, y1],
      ],
      seg,
    );
    if (cap) this.disc(cx, y1, cz, r1, this.sg(seg));
    return this;
  }
  dome(cx, y, cz, r, h, seg = 16, rings = 6, ...q) {
    return super.dome(cx, y, cz, r, h, seg, Math.max(2, rings >> this.dl), ...q);
  }
  /* box with worn, rounded edges */
  rbox(x0, y0, z0, x1, y1, z1, e = 0.008) {
    if (this.dl) return this.box(x0, y0, z0, x1, y1, z1);
    const P = (y, d) =>
      [
        [x0 + d, y, z1 - e - d + e],
        [x0 + e, y, z1 - d],
        [x1 - e, y, z1 - d],
        [x1 - d, y, z1 - e],
        [x1 - d, y, z0 + e],
        [x1 - e, y, z0 + d],
        [x0 + e, y, z0 + d],
        [x0 + d, y, z0 + e],
      ].map((p, i) => (i === 0 ? [x0 + d, y, z1 - e] : p));
    const R = [P(y0, e), P(y0 + e, 0), P(y1 - e, 0), P(y1, e)];
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8;
        this.quad(R[k][i], R[k][j], R[k + 1][j], R[k + 1][i]);
      }
    for (const [r, u] of [
      [R[3], 1],
      [R[0], -1],
    ]) {
      const b = this.v;
      for (const p of r) this.vert(p[0], p[1], p[2], 0, u, 0, p[0], p[2]);
      for (let i = 1; i < 7; i++) u > 0 ? this.tri(b, b + i, b + i + 1) : this.tri(b, b + i + 1, b + i);
    }
    return this;
  }
  /* stack of ellipses [y, rx, rz, z] skinned over */
  ell(P, seg = 12, cap = true, x0 = 0) {
    const s = this.sg(seg),
      base = this.v,
      n = P.length;
    let L = 0;
    for (let i = 0; i < n; i++) {
      const p = P[i],
        a = P[Math.max(0, i - 1)],
        b = P[Math.min(n - 1, i + 1)],
        dy = b[0] - a[0],
        dr = (b[1] + b[2] - a[1] - a[2]) / 2,
        l = hyp(dy, dr) || 1;
      if (i) L += hyp(p[0] - P[i - 1][0], p[1] - P[i - 1][1]);
      for (let j = 0; j <= s; j++) {
        const t = (j / s) * TAU,
          sn = Math.sin(t),
          c = Math.cos(t),
          nx = sn / Math.max(1e-3, p[1]),
          nz = c / Math.max(1e-3, p[2]),
          q = hyp(nx, nz) || 1;
        this.vert(
          x0 + sn * p[1],
          p[0],
          c * p[2] + (p[3] || 0),
          ((nx / q) * dy) / l,
          -dr / l,
          ((nz / q) * dy) / l,
          t * (P[0][1] + 0.001) + 0,
          L,
        );
      }
    }
    const up = P[n - 1][0] > P[0][0];
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < s; j++) {
        const a = base + i * (s + 1) + j,
          b = a + s + 1;
        if (up) {
          this.tri(a, a + 1, b + 1);
          this.tri(a, b + 1, b);
        } else {
          this.tri(a, b + 1, a + 1);
          this.tri(a, b, b + 1);
        }
      }
    if (!up)
      for (let k = base * 4; k < this.v * 4; k += 4) {
        this.nr.a[k] *= -1;
        this.nr.a[k + 1] *= -1;
        this.nr.a[k + 2] *= -1;
      }
    return this;
  }
  /* a smooth sheet over a grid of points, facing away from the axis x = z = 0 */
  sheet(R) {
    const n = R.length,
      m = R[0].length,
      b = this.v;
    let sg = 0;
    const N = [],
      up = n * m;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = R[Math.max(0, i - 1)][j],
          c = R[Math.min(n - 1, i + 1)][j],
          cl = hyp(R[i][0][0] - R[i][m - 1][0], R[i][0][2] - R[i][m - 1][2]) < 1e-5,
          d = R[i][j ? j - 1 : cl ? m - 2 : 0],
          e = R[i][j < m - 1 ? j + 1 : cl ? 1 : m - 1],
          ux = c[0] - a[0],
          uy = c[1] - a[1],
          uz = c[2] - a[2],
          vx = e[0] - d[0],
          vy = e[1] - d[1],
          vz = e[2] - d[2],
          x = vy * uz - vz * uy,
          y = vz * ux - vx * uz,
          z = vx * uy - vy * ux,
          l = Math.hypot(x, y, z) || 1;
        N.push([x / l, y / l, z / l]);
        sg += (x * R[i][j][0] + z * R[i][j][2]) / l;
      }
    const s = sg < 0 ? -1 : 1;
    let L = 0;
    for (let i = 0; i < n; i++) {
      if (i) L += hyp(R[i][0][0] - R[i - 1][0][0], R[i][0][1] - R[i - 1][0][1], R[i][0][2] - R[i - 1][0][2]);
      let U = 0;
      for (let j = 0; j < m; j++) {
        const p = R[i][j],
          q = N[i * m + j];
        if (j) U += hyp(p[0] - R[i][j - 1][0], p[2] - R[i][j - 1][2]);
        this.vert(p[0], p[1], p[2], q[0] * s, q[1] * s, q[2] * s, U, L);
      }
    }
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < m - 1; j++) {
        const a = b + i * m + j,
          c = a + 1,
          d = a + m,
          e = d + 1;
        if (s > 0) {
          this.tri(a, c, e);
          this.tri(a, e, d);
        } else {
          this.tri(a, e, c);
          this.tri(a, d, e);
        }
      }
    return this;
  }
  /* turn and place what follows: Euler angles and an offset in metres */
  tilt(rx, ry, rz, x = 0, y = 0, z = 0) {
    return this.mtx(new M4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z));
  }
  flat() {
    return this.mtx(null);
  }
  bow(P, w, th = 0.004) {
    /* a strap: flat ribbon along points, width along x */ for (let i = 0; i < P.length - 1; i++) {
      const a = P[i],
        b = P[i + 1];
      this.quad([a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w, b[1], b[2]], [b[0] - w, b[1], b[2]]);
      this.quad([a[0] + w, a[1], a[2] - th], [a[0] - w, a[1], a[2] - th], [b[0] - w, b[1], b[2] - th], [b[0] + w, b[1], b[2] - th]);
    }
    return this;
  }
}
/* where a thing hangs: a joint row (see 13b) or a rest-pose joint with its origin for men and women */
const RGRIP = 22,
  LGRIP = 23,
  MIDG = 24,
  ONHEAD = 25,
  GROUND = 26,
  HEADO = { b: HB.head, m: [0, 1.587, 0.022], f: [0, 1.522, -0.04] },
  BACK = { b: HB.sp2, m: [0, 1.3, -0.125], f: [0, 1.265, -0.13] },
  CHEST = { b: HB.sp2, m: [0, 1.3, 0.105], f: [0, 1.255, 0.085] },
  HIPO = { b: HB.pel, m: [0, 0.98, 0], f: [0, 0.98, 0] },
  ARMO = { b: HB.ru, m: [-0.3, 1.345, -0.022], f: [-0.25, 1.31, -0.062] };
const TH = {}; /* name -> { at, far (metres beyond which it is not drawn), f(g) } */
const thing = (n, at, far, f) => {
  TH[n] = { at, far, f };
};
const ring3 = (r, n, y, o = 0) => {
  const P = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU + o;
    P.push([Math.sin(a) * r, y, Math.cos(a) * r]);
  }
  return P;
};
/* a stack of tiffin tins */
const tiffin = (g, x, y, z, k = 1, tiers = 2, c = 0xd8dbde) => {
  g.st('steel', c, 0.3, 1);
  let q = y;
  for (let i = 0; i < tiers; i++) {
    g.lathe(
      x,
      z,
      [
        [0.056 * k, q],
        [0.06 * k, q + 0.004],
        [0.06 * k, q + 0.058 * k],
        [0.063 * k, q + 0.062 * k],
      ],
      14,
    );
    q += 0.063 * k;
  }
  g.lathe(
    x,
    z,
    [
      [0.063 * k, q],
      [0.061 * k, q + 0.01],
      [0.03 * k, q + 0.02 * k],
      [0.004, q + 0.022 * k],
    ],
    14,
  );
  g.tube(
    [
      [x - 0.064 * k, y + 0.02, z],
      [x - 0.066 * k, q + 0.01, z],
      [x - 0.035 * k, q + 0.055 * k, z],
      [x + 0.035 * k, q + 0.055 * k, z],
      [x + 0.066 * k, q + 0.01, z],
      [x + 0.064 * k, y + 0.02, z],
    ],
    0.0035,
    4,
  );
};
function defineThings() {
  thing('umb', LGRIP, 0, g => {
    g.st('steel', 0x9a9da0, 0.3, 1);
    g.tube(
      [
        [0, -0.02, 0.02],
        [0, 1.1, 0.02],
      ],
      0.006,
      6,
    );
    g.st('wood', 0x5a3a22, 0.5);
    g.tube(
      [
        [0, 0.03, 0.02],
        [0, -0.07, 0.02],
        [0, -0.11, 0.035],
        [0, -0.115, 0.065],
        [0, -0.085, 0.08],
      ],
      0.011,
      6,
    );
    const N = 8,
      S = g.dl > 1 ? 1 : g.dl ? 2 : 4,
      R = [
        [0.012, 1.115],
        [0.2, 1.095],
        [0.38, 1.03],
        [0.51, 0.935],
        [0.585, 0.83],
      ],
      row = R.map(([r, y], k) => {
        const o = [];
        for (let i = 0; i <= N * S; i++) {
          const a = (i / (N * S)) * TAU,
            m = Math.abs(((i / S) % 1) - 0.5) * 2,
            q = 1 - (((1 - m * m) * 0.06 * k) / 4) * 1.2,
            yy = y - ((1 - m * m) * 0.01 * k) / 4 + (k === 4 ? (1 - m * m) * 0.035 : 0);
          o.push([Math.sin(a) * r * q, yy, Math.cos(a) * r * q + 0.02]);
        }
        return o;
      });
    g.st('cotton', 0xffffff, 0.55, 0, 1);
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < N * S; i++) {
        g.quad(row[k + 1][i], row[k + 1][i + 1], row[k][i + 1], row[k][i]);
      }
    if (!g.dl) {
      g.st('steel', 0xb9bcbf, 0.3, 1);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU,
          s = Math.sin(a),
          c = Math.cos(a);
        g.tube(
          [
            [s * 0.56, 0.845, c * 0.56 + 0.02],
            [s * 0.3, 1.03, c * 0.3 + 0.02],
            [s * 0.02, 1.09, c * 0.02 + 0.02],
          ],
          0.0022,
          3,
        );
        g.tube(
          [
            [s * 0.28, 1.035, c * 0.28 + 0.02],
            [0, 0.8, 0.02],
          ],
          0.0022,
          3,
        );
      }
    }
  });
  thing('ball', RGRIP, 0, g => {
    const R = RNG(77),
      col = [0xe23b3b, 0xf2c230, 0x3aa0e8, 0xec6fb0, 0x58b84f, 0xf08a2c, 0xf4f0e4];
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        r = 0.12 + 0.3 * Math.sqrt(i / 17),
        y = 1.5 + 0.62 * R() - r * 0.3,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        s = R.r(0.12, 0.15);
      g.st('glassy', col[i % 7], 0.18);
      g.ell(
        [
          [y - s * 1.25, 0.012, 0.012, z],
          [y - s * 1.0, s * 0.42, s * 0.42, z],
          [y - s * 0.35, s * 0.94, s * 0.94, z],
          [y + s * 0.25, s, s, z],
          [y + s * 0.78, s * 0.66, s * 0.66, z],
          [y + s * 1.02, 0.01, 0.01, z],
        ],
        12,
        true,
        x,
      );
      if (g.dl < 2) {
        g.st('plain', 0xd8d4c8, 0.8);
        g.tube(
          [
            [0, 0, 0],
            [x * 0.5, y * 0.55, z * 0.5],
            [x, y - s * 1.2, z],
          ],
          0.002,
          3,
        );
      }
    }
  });
  /* what a fight is fought with, and the constable's stick at rest */
  thing('bat', GROUND, 0, g => {
    g.st('wood', 0xf0d8a8, 0.5);
    g.rbox(-0.052, 0.24, -0.014, 0.052, 0.8, 0.016, 0.008);
    g.box(-0.03, 0.27, 0.016, 0.03, 0.77, 0.034, 'b');
    g.st('wood', 0xc8a878, 0.5);
    g.tube(
      [
        [0, 0.14, 0],
        [0, 0.25, 0],
      ],
      0.019,
      8,
      0.03,
    );
    g.st('jute', 0xa03024, 0.8);
    g.tube(
      [
        [0, -0.1, 0],
        [0, 0.15, 0],
      ],
      0.0165,
      8,
    );
  });
  const lathi = g => {
    g.st('bamboo', 0xb88a50, 0.55);
    g.tube(
      [
        [0, -0.18, 0],
        [0, 0.3, 0],
        [0, 0.78, 0],
      ],
      0.0125,
      8,
      0.0145,
    );
    g.st('steel', 0xa8a498, 0.35, 1);
    g.tube(
      [
        [0, 0.74, 0],
        [0, 0.785, 0],
      ],
      0.0165,
      8,
    );
  };
  thing('lathi', GROUND, 0, lathi);
  thing('lathiH', RGRIP, 0, g => {
    g.tilt(PI - 0.24, 0, 0);
    lathi(g);
    g.flat();
  });
  /* bags */
  thing('purse', { b: HB.sp1, m: [-0.205, 1.0, -0.02], f: [-0.185, 1.0, -0.02] }, 45, g => {
    g.st('leather', 0xffffff, 0.55, 0, 1);
    g.rbox(-0.045, -0.13, -0.13, 0.045, 0.07, 0.13, 0.02);
    g.st('leather', 0xd8d0c0, 0.5, 0, 1);
    g.rbox(-0.052, -0.02, -0.115, -0.035, 0.075, 0.115, 0.006);
    g.st('steel', 0xd6b25a, 0.3, 1);
    g.rbox(-0.058, -0.012, -0.014, -0.05, 0.012, 0.014, 0.003);
    g.st('leather', 0xb8b0a4, 0.6, 0, 1);
    g.tube(
      [
        [0, 0.06, -0.115],
        [0.02, 0.22, -0.08],
        [0.075, 0.425, -0.05],
        [0.09, 0.432, -0.01],
        [0.055, 0.4, 0.06],
        [0.01, 0.2, 0.1],
        [0, 0.06, 0.115],
      ],
      0.0075,
      5,
    );
  });
  thing('tote', LGRIP, 40, g => {
    g.st('jute', 0xffffff, 0.9);
    g.rbox(-0.05, -0.6, -0.17, 0.05, -0.22, 0.17, 0.015);
    g.st('print', 0xffffff, 0.8);
    g.box(-0.052, -0.5, -0.09, -0.05, -0.32, 0.09, 'fbtdr');
    g.box(0.05, -0.5, -0.09, 0.052, -0.32, 0.09, 'fbtdl');
    g.st('web', 0xb89868, 0.8);
    for (const x of [-0.045, 0.045])
      g.tube(
        [
          [x, -0.24, -0.08],
          [x * 0.4, -0.05, -0.04],
          [0, 0.005, 0],
          [x * 0.4, -0.05, 0.04],
          [x, -0.24, 0.08],
        ],
        0.006,
        4,
      );
  });
  thing('shopbag', RGRIP, 40, g => {
    g.st('cotton', 0xffffff, 0.5, 0, 1);
    const w = 0.13,
      d = 0.05;
    g.quad([-d, -0.5, w], [d, -0.5, w], [d * 0.8, -0.12, w * 0.9], [-d * 0.8, -0.12, w * 0.9]);
    g.quad([d, -0.5, -w], [-d, -0.5, -w], [-d * 0.8, -0.12, -w * 0.9], [d * 0.8, -0.12, -w * 0.9]);
    g.quad([d, -0.5, w], [d, -0.5, -w], [d * 0.8, -0.12, -w * 0.9], [d * 0.8, -0.12, w * 0.9]);
    g.quad([-d, -0.5, -w], [-d, -0.5, w], [-d * 0.8, -0.12, w * 0.9], [-d * 0.8, -0.12, -w * 0.9]);
    g.quad([-d, -0.5, -w], [d, -0.5, -w], [d, -0.5, w], [-d, -0.5, w]);
    g.st('print', 0xffffff, 0.5);
    g.quad([d * 0.98, -0.42, w * 0.5], [d * 0.98, -0.42, -w * 0.5], [d * 0.88, -0.22, -w * 0.5], [d * 0.88, -0.22, w * 0.5]);
    g.quad([-d * 0.98, -0.42, -w * 0.5], [-d * 0.98, -0.42, w * 0.5], [-d * 0.88, -0.22, w * 0.5], [-d * 0.88, -0.22, -w * 0.5]);
    g.st('plain', 0xe8e4da, 0.6);
    for (const x of [-d * 0.8, d * 0.8])
      g.tube(
        [
          [x, -0.13, -0.05],
          [0, 0.0, -0.015],
          [0, 0.0, 0.015],
          [x, -0.13, 0.05],
        ],
        0.0035,
        3,
      );
  });
  thing('laptop', { b: HB.sp, m: [-0.215, 0.98, 0.02], f: [-0.2, 0.98, 0.01] }, 45, g => {
    g.st('web', 0x22252a, 0.85);
    g.rbox(-0.05, -0.16, -0.19, 0.045, 0.13, 0.19, 0.02);
    g.rbox(-0.068, -0.13, -0.15, -0.045, 0.05, 0.15, 0.012);
    g.st('plain', 0x0e1012, 0.5);
    g.box(-0.07, 0.048, -0.15, -0.045, 0.054, 0.15, 'b');
    g.st('steel', 0x9a9ea2, 0.3, 1);
    g.rbox(-0.074, 0.04, 0.1, -0.066, 0.062, 0.118, 0.002);
  });
  thing(
    'sling',
    { b: HB.sp1, m: [0, 0, 0], f: [0, 0, 0] },
    45,
    g => {
      g.st('web', 0x22252a, 0.85);
    },
    1,
  );
  thing('pack', BACK, 0, g => {
    g.st('web', 0xffffff, 0.85, 0, 1);
    g.ell(
      [
        [-0.245, 0.115, 0.075, -0.075],
        [-0.225, 0.145, 0.095, -0.085],
        [-0.05, 0.155, 0.108, -0.085],
        [0.1, 0.145, 0.095, -0.075],
        [0.175, 0.105, 0.065, -0.055],
        [0.195, 0.04, 0.025, -0.045],
      ],
      14,
    );
    g.st('web', 0xd0d0d0, 0.85, 0, 2);
    g.ell(
      [
        [-0.215, 0.105, 0.05, -0.155],
        [-0.195, 0.115, 0.058, -0.155],
        [-0.06, 0.112, 0.055, -0.155],
        [-0.03, 0.095, 0.035, -0.15],
      ],
      12,
    );
    g.st('plain', 0x15171a, 0.5);
    g.tube(
      [
        [-0.1, 0.02, -0.186],
        [0, 0.035, -0.192],
        [0.1, 0.02, -0.186],
      ],
      0.004,
      3,
    );
    g.st('web', 0x30343a, 0.85);
    for (const s of [-1, 1])
      g.bow(
        [
          [s * 0.085, 0.15, 0.005],
          [s * 0.095, 0.185, 0.06],
          [s * 0.1, 0.15, 0.165],
          [s * 0.105, 0.05, 0.215],
          [s * 0.115, -0.08, 0.185],
          [s * 0.135, -0.17, 0.08],
          [s * 0.115, -0.205, -0.02],
        ].map(p => [p[0], p[1], p[2]]),
        0.021,
      );
  });
  thing('box', BACK, 0, g => {
    g.st('web', 0xffffff, 0.6, 0, 1);
    g.rbox(-0.215, -0.27, -0.42, 0.215, 0.2, 0.015, 0.02);
    g.st('web', 0xffffff, 0.6, 0, 2);
    g.box(-0.216, 0.12, -0.421, 0.216, 0.205, 0.016);
    g.st('reflect', 0xd8dade, 0.25, 1);
    g.box(-0.218, 0.085, -0.423, 0.218, 0.105, 0.017, 'td');
    g.st('plain', 0xffffff, 0.5);
    g.box(-0.11, -0.13, -0.4225, 0.11, 0.02, -0.42, 'fltdr');
    g.st('plain', 0xffffff, 0.5, 0, 1);
    g.lathe(0, 0, [[0.001, 0]], 3);
    g.st('web', 0x202327, 0.85);
    for (const s of [-1, 1])
      g.bow(
        [
          [s * 0.1, 0.15, 0.012],
          [s * 0.105, 0.18, 0.08],
          [s * 0.108, 0.135, 0.195],
          [s * 0.108, 0.04, 0.225],
          [s * 0.12, -0.09, 0.195],
          [s * 0.15, -0.18, 0.09],
          [s * 0.14, -0.21, 0.01],
        ],
        0.024,
      );
  });
  thing('phoneT', RGRIP, 26, g => {
    g.tilt(-0.75, 0.5, 0, 0.012, 0.045, 0.012);
    g.st('glassy', 0x101214, 0.12);
    g.rbox(-0.037, -0.075, -0.004, 0.037, 0.075, 0.004, 0.003);
    g.st('glassy', 0x9fc4e8, 0.1);
    g.box(-0.034, -0.07, 0.0042, 0.034, 0.07, 0.0046, 'b');
    g.flat();
  });
  thing('phoneP', MIDG, 30, g => {
    g.st('glassy', 0x101214, 0.12);
    g.rbox(-0.08, -0.005, 0.012, 0.08, 0.075, 0.02, 0.003);
    g.st('glassy', 0x9fc4e8, 0.1);
    g.box(-0.075, 0.0, 0.0112, 0.075, 0.07, 0.0118, 'f');
    g.flat();
  });
  thing('phoneC', { b: HB.head, m: [-0.098, 1.655, 0.045], f: [-0.095, 1.585, -0.03] }, 26, g => {
    g.tilt(0.28, 0, 0.1);
    g.st('glassy', 0x101214, 0.12);
    g.rbox(-0.006, -0.075, -0.037, 0.004, 0.075, 0.037, 0.003);
    g.flat();
  });
}
/* builds every thing at three levels of detail in the layout 13b expects; those fixed to a joint come in a man's and a woman's fit */
function thingParts(sk) {
  defineThings();
  const out = [];
  for (const [n, t] of Object.entries(TH))
    for (const s of typeof t.at === 'number' ? ['*'] : ['m', 'f']) {
      const o = s === '*' ? [0, 0, 0] : t.at[s],
        bone = s === '*' ? t.at : t.at.b,
        lod = [];
      for (let dl = 0; dl < 3; dl++) {
        const g = new PGB(600);
        g.dl = dl;
        g.at(o[0], o[1], o[2], 0);
        t.f(g, s);
        const V = g.v,
          l = {
            v: V,
            sc: 1,
            p: g.p.a,
            k: new Int16Array(V),
            n: new Int8Array(V * 4),
            u: new Uint16Array(V * 2),
            j: new Uint8Array(V * 4),
            w: new Uint8Array(V * 4),
            c: new Uint8Array(V * 4),
            t: g.ix.out(),
          };
        for (let i = 0; i < V; i++) {
          const a = i * 4,
            S = g.s.a;
          l.k[i] = 1280 + S[a];
          for (let e = 0; e < 3; e++) {
            l.n[a + e] = g.nr.a[a + e];
            l.c[a + e] = clamp(Math.sqrt(g.c.a[i * 3 + e]) * 255, 0, 255);
          }
          const r = (S[a + 1] / 255) * 0.5;
          l.c[a + 3] = Math.round((S[a + 2] > 127 ? 0.502 + r * 0.99 : r * 0.99) * 255);
          for (let e = 0; e < 2; e++) l.u[i * 2 + e] = clamp((g.uv.a[i * 2 + e] + 2) / 8, 0, 1) * 65535;
          l.j[a] = bone;
          l.w[a] = 255;
        }
        if (V) lod.push(l);
      }
      if (lod.length) out.push({ n: s === '*' ? n : n + '@' + s, s, k: 'thing', small: t.far, lod });
    }
  return out;
}
/* ---- small matrix helpers: birds and trains use them too ---- */
const MX = [];
for (let i = 0; i < 24; i++) MX.push(new Float32Array(16));
function mSet(o, x, y, z, rx, ry, rz, s = 1) {
  const cx = Math.cos(rx),
    sx = Math.sin(rx),
    cy = Math.cos(ry),
    sy = Math.sin(ry),
    cz = Math.cos(rz),
    sz = Math.sin(rz);
  o[0] = (cy * cz + sy * sx * sz) * s;
  o[1] = cx * sz * s;
  o[2] = (-sy * cz + cy * sx * sz) * s;
  o[3] = 0;
  o[4] = (-cy * sz + sy * sx * cz) * s;
  o[5] = cx * cz * s;
  o[6] = (sy * sz + cy * sx * cz) * s;
  o[7] = 0;
  o[8] = sy * cx * s;
  o[9] = -sx * s;
  o[10] = cy * cx * s;
  o[11] = 0;
  o[12] = x;
  o[13] = y;
  o[14] = z;
  o[15] = 1;
  return o;
}
const _mt = new Float32Array(16);
function mMul(o, a, b) {
  for (let c = 0; c < 4; c++) {
    const x = b[c * 4],
      y = b[c * 4 + 1],
      z = b[c * 4 + 2],
      w = b[c * 4 + 3];
    o[c * 4] = a[0] * x + a[4] * y + a[8] * z + a[12] * w;
    o[c * 4 + 1] = a[1] * x + a[5] * y + a[9] * z + a[13] * w;
    o[c * 4 + 2] = a[2] * x + a[6] * y + a[10] * z + a[14] * w;
    o[c * 4 + 3] = c === 3 ? 1 : 0;
  }
  return o;
}
/* called by 20_main while loading; the things themselves are built with the people */
function buildPeopleParts() {}
function pplBegin() {
  peopleBegin();
}
function pplEnd() {
  if (typeof drawGoods === 'function') drawGoods();
  peopleEnd();
}
