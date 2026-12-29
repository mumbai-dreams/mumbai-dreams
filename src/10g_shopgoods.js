/* ============================================================
   10g  SHOP KIT, part two: THINGS. One small real model of everything that stands, hangs or lies in a shop, and the machine that sets
        them out. A room is one mesh: every packet on its shelves is copied into it, so four hundred things cost one draw call, and each
        can still be taken away by itself. Real metres, foot of the thing at 0, its face towards +z
   ============================================================ */
/* the kit builder, with parts that get their print or colour only when the thing is set out: fl 1 print, 2 first colour, 3 second colour, 4 cloth */
const SKPALE = { [K.wood]: 1.3, [K.stone]: 1.7, [K.sand]: 1.6, [K.bark]: 1.6 },
  KX2 = (a, b) => (K[a] !== undefined ? K[a] : b);
class SKB extends GB {
  constructor(n = 500) {
    super(n);
    this.fl = 0;
    this.cl = null;
    this.want = null;
  }
  vert(...a) {
    const i = super.vert(...a);
    this.nr.a[i * 4 + 3] = this.fl;
    return i;
  }
  /* indoors wood, stone and earth would drink the light of two tubes: they are set a little paler than in the street */
  mat(l, c, r, m, e) {
    this.fl = 0;
    super.mat(l, c, r, m, e);
    const k = SKPALE[l];
    if (k) this.col = this.col.map(v => Math.min(1.6, v * k));
    return this;
  }
  print(ro = 0.42, em = 0) {
    this.lay = 64;
    this.col = [1, 1, 1];
    this.ro = ro;
    this.me = 0;
    this.em = em;
    this.us = 1;
    this.fl = 1;
    this.cl = null;
    return this;
  }
  tint(k, ro = 0.5, me = 0, sh = 1, lay = K.plain) {
    this.mat(lay, 0xffffff, ro, me);
    this.col = [sh * sh, sh * sh, sh * sh];
    this.fl = 1 + k;
    return this;
  }
  cloth(ro = 0.85, sh = 1) {
    this.lay = 64;
    this.col = [sh * sh, sh * sh, sh * sh];
    this.ro = ro;
    this.me = 0;
    this.em = 0;
    this.us = 2;
    this.fl = 4;
    return this;
  }
  /* tiles, 1.2 m to the picture, in a colour of their own */
  tiled(id, col, ro = 0.34) {
    const c = GT.C[id];
    this.fl = 0;
    this.cl = null;
    this.lay = 64 + c.l;
    this.col = srgb(col);
    this.ro = ro;
    this.me = 0;
    this.em = 0;
    this.us = 1 / 1.2;
    this.want && this.want.add(c);
    return this;
  }
  /* a fixed picture, for walls and furniture */
  cell(id, ro = 0.5, em = 0) {
    const c = GT.C[id];
    this.print(ro, em);
    this.fl = 0;
    this.lay = 64 + c.l;
    this.cl = c;
    this.want && this.want.add(c);
    return this;
  }
  /* a-b-c-d from bottom left, counter-clockwise from the front; u, v 0..1 across the picture */
  face(a, b, c, d, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = d[0] - a[0],
      vy = d[1] - a[1],
      vz = d[2] - a[2];
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1,
      q = this.cl,
      U = u => (q ? q.u0 + (q.u1 - q.u0) * u : u),
      W = v => (q ? q.v0 + (q.v1 - q.v0) * v : v),
      i = this.v;
    nx /= l;
    ny /= l;
    nz /= l;
    this.vert(a[0], a[1], a[2], nx, ny, nz, U(u0), W(v0));
    this.vert(b[0], b[1], b[2], nx, ny, nz, U(u1), W(v0));
    this.vert(c[0], c[1], c[2], nx, ny, nz, U(u1), W(v1));
    this.vert(d[0], d[1], d[2], nx, ny, nz, U(u0), W(v1));
    this.tri(i, i + 1, i + 2);
    this.tri(i, i + 2, i + 3);
    return this;
  }
  /* a sheet through a grid of points P[row][col] = [x,y,z], smooth, uv across it (or given) */
  sheet(P, u0 = 0, v0 = 0, u1 = 1, v1 = 1, uv) {
    const n = P.length,
      m = P[0].length,
      b = this.v;
    for (let r = 0; r < n; r++)
      for (let c = 0; c < m; c++) {
        const p = P[r][c],
          e = P[r][Math.min(m - 1, c + 1)],
          w = P[r][Math.max(0, c - 1)],
          t = P[Math.min(n - 1, r + 1)][c],
          d = P[Math.max(0, r - 1)][c],
          ax = e[0] - w[0],
          ay = e[1] - w[1],
          az = e[2] - w[2],
          bx = t[0] - d[0],
          by = t[1] - d[1],
          bz = t[2] - d[2];
        let nx = ay * bz - az * by,
          ny = az * bx - ax * bz,
          nz = ax * by - ay * bx;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        const q = uv ? uv(r / (n - 1), c / (m - 1)) : [u0 + ((u1 - u0) * c) / (m - 1), v0 + ((v1 - v0) * r) / (n - 1)];
        this.vert(p[0], p[1], p[2], nx / l, ny / l, nz / l, q[0], q[1]);
      }
    for (let r = 0; r < n - 1; r++)
      for (let c = 0; c < m - 1; c++) {
        const i = b + r * m + c;
        this.tri(i, i + 1, i + m + 1);
        this.tri(i, i + m + 1, i + m);
      }
    return this;
  }
  /* a wall of a round thing with a picture wrapped over its front, u running a0..a1 */
  wrap(r0, y0, r1, y1, seg = 8, a0 = -PI / 2, a1 = PI / 2, u0 = 0, u1 = 1, v0 = 0, v1 = 1) {
    const b = this.v;
    for (let k = 0; k < 2; k++)
      for (let j = 0; j <= seg; j++) {
        const a = a0 + ((a1 - a0) * j) / seg,
          s = Math.sin(a),
          c = Math.cos(a),
          r = k ? r1 : r0;
        this.vert(s * r, k ? y1 : y0, c * r, s, 0, c, u0 + ((u1 - u0) * j) / seg, k ? v1 : v0);
      }
    for (let j = 0; j < seg; j++) {
      this.tri(b + j, b + j + 1, b + seg + 2 + j);
      this.tri(b + j, b + seg + 2 + j, b + seg + 1 + j);
    }
    return this;
  }
}
const GP = {},
  GPC = {};
{
  const P = K.plain,
    M = K.metal,
    W = K.wood,
    IRON = 0x8d949a,
    STEEL = 0xc9ced2;
  /* a label right round a tin: what is printed faces the front third, the ends of the paper meet at the back */ const LBL = (
    g,
    r,
    y0,
    y1,
  ) => {
    g.wrap(r, y0, r, y1, 4, -1.15, 1.15);
    g.wrap(r, y0, r, y1, 2, 1.15, PI, 0.985, 0.9);
    g.wrap(r, y0, r, y1, 2, -PI, -1.15, 0.1, 0.015);
  };
  const pillow = (g, T, back = true) => {
    /* a filled bag: rows of [height, half thickness, half width] */ const mk = (s, cs) =>
      T.map(([y, t, w]) => cs.map(c => [c * w * s, y, s * t * Math.sqrt(Math.max(0, 1 - c * c))]));
    /* the picture goes by real heights and widths, or the title ends up in the seam */ const uv = (cs, s) => (r, c) => [
        0.5 + s * 0.5 * cs[Math.round(c * (cs.length - 1))],
        T[Math.round(r * (T.length - 1))][0],
      ],
      A = [-1, -0.66, 0, 0.66, 1],
      B = [-1, 0, 1];
    g.print(0.26);
    g.sheet(mk(1, A), 0, 0, 1, 1, uv(A, 1));
    if (back) g.sheet(mk(-1, B), 0, 0, 1, 1, uv(B, 1));
  };
  const sph = (g, r, sy = 1, seg = 8, rg = 5, cx = 0, cy = r * sy, cz = 0) => {
    const p = [];
    for (let i = 0; i <= rg; i++) {
      const a = -PI / 2 + (i / rg) * PI;
      p.push([Math.max(0.0006, Math.cos(a) * r), cy + Math.sin(a) * r * sy]);
    }
    g.lathe(cx, cz, p, seg);
  };
  Object.assign(GP, {
    /* ---- packing: unit size, set to measure when used ---- */
    box(g) {
      g.print(0.5);
      const a = 0.5;
      g.face([-a, 0, a], [a, 0, a], [a, 1, a], [-a, 1, a]);
      g.face([a, 0, a], [a, 0, -a], [a, 1, -a], [a, 1, a], 0.9, 0, 1, 1);
      g.face([-a, 0, -a], [-a, 0, a], [-a, 1, a], [-a, 1, -a], 0, 0, 0.1, 1);
      g.face([-a, 1, a], [a, 1, a], [a, 1, -a], [-a, 1, -a], 0, 0.93, 1, 1);
    },
    pkt(g) {
      /* biscuits: a soft tube with pinched ends */ const n = [
          [-0.5, 0.3],
          [-0.455, 0.34],
          [-0.44, 0.92],
          [0, 1],
          [0.44, 0.92],
          [0.455, 0.34],
          [0.5, 0.3],
        ],
        R = [
          [0.5, 0.06],
          [0.5, 0.94],
          [0.42, 1],
          [-0.42, 1],
        ];
      g.print(0.24);
      g.sheet([0.03, 0.5, 0.97].map(v => n.map(([x, s]) => [x, 0.5 + (v - 0.5) * s, 0.5 * (s * (1 - Math.abs(v - 0.5) * 0.24))])));
      g.sheet(
        [0.5, -0.5].map(z => n.map(([x, s]) => [x, 0.5 + 0.47 * s, z * s * 0.88])),
        0,
        0.9,
        1,
        1,
      );
    },
    pouch(g) {
      pillow(g, [
        [0, 0.06, 0.485],
        [0.06, 0.12, 0.49],
        [0.24, 0.48, 0.5],
        [0.62, 0.46, 0.5],
        [0.92, 0.1, 0.487],
        [1, 0.05, 0.485],
      ]);
    },
    bag(g) {
      /* a standing bag, five to thirty kilos */ pillow(g, [
        [0, 0.4, 0.46],
        [0.06, 0.47, 0.5],
        [0.35, 0.5, 0.5],
        [0.7, 0.46, 0.49],
        [0.88, 0.3, 0.47],
        [0.95, 0.1, 0.44],
        [1, 0.07, 0.45],
      ]);
    },
    tin(g) {
      g.print(0.34);
      LBL(g, 0.5, 0.03, 0.955);
      g.mat(M, STEEL, 0.3, 0.85);
      g.wrap(0.515, 0, 0.515, 0.035, 6);
      g.lathe(
        0,
        0,
        [
          [0.52, 0.955],
          [0.52, 0.995],
          [0.47, 0.985],
        ],
        10,
      );
      g.disc(0, 0.985, 0, 0.48, 10);
    },
    drum(g) {
      GP.tin(g);
      g.mat(M, 0x9aa0a4, 0.4, 0.7);
      g.tube(
        [
          [-0.51, 0.84, 0],
          [-0.44, 0.6, 0.42],
          [0, 0.5, 0.56],
          [0.44, 0.6, 0.42],
          [0.51, 0.84, 0],
        ],
        0.012,
        4,
      );
    },
    can(g) {
      g.print(0.2);
      LBL(g, 0.5, 0.06, 0.92);
      g.mat(M, STEEL, 0.25, 0.9);
      g.wrap(0.38, 0, 0.5, 0.06, 6);
      g.lathe(
        0,
        0,
        [
          [0.5, 0.92],
          [0.42, 0.99],
          [0.37, 0.975],
        ],
        8,
      );
      g.disc(0, 0.975, 0, 0.38, 8);
    },
    jar(g) {
      /* sweets, biscuits, pickle: what is in it is the first colour, the lid the second */ g.tint(1, 0.3);
      g.wrap(0.485, 0.04, 0.485, 0.76, 9, 0, TAU);
      g.lathe(
        0,
        0,
        [
          [0.485, 0.74],
          [0.38, 0.81],
        ],
        9,
      );
      g.mat(P, 0xf6fafa, 0.05);
      g.wrap(0.492, 0.1, 0.492, 0.7, 1, 0.98, 1.1);
      g.tint(2, 0.35);
      g.lathe(
        0,
        0,
        [
          [0.42, 0.8],
          [0.42, 0.98],
          [0.001, 1],
        ],
        9,
      );
      g.print(0.4);
      g.wrap(0.497, 0.22, 0.497, 0.56, 4, -0.9, 0.9);
    },
    pet(g) {
      g.tint(1, 0.07);
      g.lathe(
        0,
        0,
        [
          [0.44, 0.0],
          [0.5, 0.05],
          [0.47, 0.27],
        ],
        8,
      );
      g.lathe(
        0,
        0,
        [
          [0.47, 0.52],
          [0.49, 0.62],
          [0.36, 0.78],
          [0.19, 0.9],
        ],
        8,
      );
      g.print(0.35);
      g.wrap(0.48, 0.27, 0.48, 0.52, 4, -1.2, 1.2);
      g.tint(2, 0.4);
      g.wrap(0.48, 0.27, 0.48, 0.52, 4, 1.2, TAU - 1.2);
      g.lathe(
        0,
        0,
        [
          [0.23, 0.895],
          [0.23, 0.99],
          [0.001, 1],
        ],
        7,
      );
    },
    gbot(g) {
      g.tint(1, 0.06);
      g.lathe(
        0,
        0,
        [
          [0.48, 0],
          [0.5, 0.5],
          [0.42, 0.62],
          [0.22, 0.76],
          [0.2, 0.95],
        ],
        8,
      );
      g.print(0.4);
      g.wrap(0.51, 0.16, 0.51, 0.42, 4, -1.12, 1.12);
      g.mat(M, 0xb8322a, 0.35, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.25, 0.945],
          [0.25, 0.99],
          [0.001, 1],
        ],
        7,
      );
    },
    vial(g) {
      g.tint(1, 0.12);
      g.lathe(
        0,
        0,
        [
          [0.49, 0],
          [0.5, 0.62],
          [0.3, 0.74],
          [0.27, 0.8],
        ],
        7,
      );
      g.print(0.45);
      g.wrap(0.51, 0.1, 0.51, 0.57, 4, -1.1, 1.1);
      g.tint(2, 0.4);
      g.wrap(0.32, 0.79, 0.32, 0.99, 7, 0, TAU);
      g.disc(0, 0.99, 0, 0.32, 7);
    },
    sach(g) {
      /* a strip of eight sachets on a nail */ const n = 8,
        w = 0.029,
        h = 0.066;
      for (let i = 0; i < n; i++) {
        const y = -i * h,
          z = Math.sin(i * 1.7) * 0.004;
        g.print(0.2);
        g.face([-w, y - h + 0.003, z + 0.003], [w, y - h + 0.003, z + 0.003], [w, y - 0.003, z], [-w, y - 0.003, z]);
        g.face(
          [w, y - h + 0.003, z + 0.001],
          [-w, y - h + 0.003, z + 0.001],
          [-w, y - 0.003, z - 0.003],
          [w, y - 0.003, z - 0.003],
          0.1,
          0.1,
          0.9,
          0.9,
        );
      }
    },
    blis(g) {
      /* a card on a peg */ g.print(0.35);
      g.face([-0.03, -0.094, 0.003], [0.03, -0.094, 0.003], [0.03, 0, 0.003], [-0.03, 0, 0.003]);
      g.mat(P, 0xe8eef0, 0.12);
      g.box(-0.019, -0.076, 0.003, 0.019, -0.03, 0.013, 'b');
      g.mat(M, STEEL, 0.35, 0.7);
      g.box(-0.0015, -0.012, -0.02, 0.0015, -0.009, 0.03, 'b');
    },
    cart(g) {
      /* a brown carton with its strip of tape */ g.mat(P, 0xb58a56, 0.88);
      g.box(-0.5, 0, -0.5, 0.5, 1, 0.5, 'd');
      g.mat(P, 0xcaa570, 0.35);
      g.box(-0.5005, 0.001, -0.06, 0.5005, 1.0015, 0.06, 'dfb');
      g.mat(P, 0x6a4a28, 0.8);
      g.box(-0.3, 0.3, 0.5, 0.02, 0.36, 0.5015, 'b');
      g.box(-0.3, 0.42, 0.5, -0.06, 0.46, 0.5015, 'b');
    },
    /* ---- cloth ---- */
    bolt(g) {
      /* a bolt on its shelf, the round fold in front. unit: 1 long */ const n = 6,
        pr = [];
      for (let i = 0; i <= n; i++) {
        const a = -PI / 2 + (i / n) * PI;
        pr.push([0.5 + Math.sin(a) * 0.5, Math.cos(a)]);
      }
      g.cloth(0.8);
      const L = pr.map(([y, z]) => [-0.5, -0.25, 0, 0.25, 0.5].map(x => [x, y, 0.32 + z * 0.18]));
      g.sheet(L, 0, 0, 1, 1, (r, c) => [c * 0.9, r * 0.22]);
      g.cloth(0.8, 0.8);
      g.face([-0.5, 1, 0.32], [0.5, 1, 0.32], [0.5, 1, -0.5], [-0.5, 1, -0.5], 0, 0, 0.9, 0.5);
      for (const s of [-1, 1])
        for (let i = 1; i < 4; i++) {
          g.cloth(0.9, i & 1 ? 0.66 : 0.95);
          const h = i * 0.15;
          g.face(
            [s * 0.501, h, -0.3 * s],
            [s * 0.501, h, 0.34 * s].map((v, k) => v),
            [s * 0.501, h + 0.13, 0.34 * s],
            [s * 0.501, h + 0.13, -0.3 * s],
            0,
            0,
            0.3,
            0.04,
          );
        }
    },
    fold(g) {
      /* something folded, in its pile */ const y = [0, 0.18, 0.5, 0.82, 1],
        z = [0.4, 0.485, 0.5, 0.485, 0.4];
      g.cloth(0.82);
      g.sheet(
        y.map((v, i) => [-0.5, 0, 0.5].map(x => [x, v, z[i]])),
        0,
        0,
        1,
        1,
        (r, c) => [c * 0.5, r * 0.06],
      );
      g.cloth(0.82, 0.92);
      g.face([-0.5, 1, 0.4], [0.5, 1, 0.4], [0.5, 1, -0.5], [-0.5, 1, -0.5], 0, 0, 0.5, 0.4);
      for (const s of [-1, 1]) {
        g.cloth(0.85, 0.72);
        g.face([s * 0.5, 0, 0.4 * s], [s * 0.5, 0, -0.5 * s], [s * 0.5, 1, -0.5 * s], [s * 0.5, 1, 0.4 * s], 0, 0, 0.4, 0.05);
      }
    },
    foldb(g) {
      /* a sari with its gold edge */ GP.fold(g);
      g.tint(2, 0.35, 0.35);
      const y = [0.06, 0.5, 0.94],
        z = [0.452, 0.507, 0.452];
      g.sheet(y.map((v, i) => [0.3, 0.44].map(x => [x, v, z[i]])));
      g.face([0.3, 1.004, 0.41], [0.44, 1.004, 0.41], [0.44, 1.004, -0.5], [0.3, 1.004, -0.5]);
    },
    drape(g) {
      /* cloth hung over a rope: one metre wide, two long, falling in folds. Second colour: its border */ const N = 17,
        z = (u, v) => Math.sin(u * 23) * (0.02 + 0.034 * v) + Math.sin(u * 9 + 1) * 0.02 * v,
        X = u => (u - 0.5) * (1 - 0.1 * Math.abs(Math.sin(u * 11.5))),
        rows = [0, 0.3, 0.7, 1].map(v => 1 - v);
      g.cloth(0.62);
      const S = (d, v0, v1, f) =>
        [v0, (v0 + v1) / 2, v1].map(v =>
          Array.from({ length: N }, (_, i) => {
            const u = i / (N - 1);
            return [X(u) * (d > 0 ? 1 : -1), -v * 2, d * (0.016 + z(d > 0 ? u : 1 - u, v))];
          }),
        );
      g.sheet(S(1, 0.92, 0), 0, 0, 1, 1, (r, c) => [c * 1.05, r * 1.84]);
      g.sheet(S(-1, 0.92, 0), 0, 0, 1, 1, (r, c) => [c * 1.05, r * 1.84]);
      g.print(0.35);
      g.fl = 5;
      g.sheet(S(1, 1, 0.92), 0, 0, 1, 1);
      g.sheet(S(-1, 1, 0.92), 0, 0, 1, 1);
      g.cloth(0.62, 1.05);
      g.sheet(
        [-1, -0.4, 0.4, 1].map(t => [0, 0.25, 0.5, 0.75, 1].map(u => [X(u), 0.012 * (1 - t * t), t * -0.018])),
        0,
        0,
        1,
        1,
        (r, c) => [c, r * 0.05],
      );
    },

    shirt(g) {
      /* on its hanger */ g.mat(M, STEEL, 0.3, 0.8);
      g.tube(
        [
          [0, 0.02, 0],
          [0.012, 0.045, 0],
          [-0.004, 0.06, 0],
          [-0.012, 0.045, 0],
        ],
        0.0022,
        3,
      );
      g.mat(W, 0xb98a52, 0.5);
      g.tube(
        [
          [-0.17, -0.055, 0],
          [0, -0.012, 0],
          [0.17, -0.055, 0],
        ],
        0.007,
        4,
      );
      const T = [
        [-0.7, 0.23, 0.04],
        [-0.3, 0.225, 0.056],
        [-0.07, 0.2, 0.045],
        [-0.03, 0.075, 0.034],
      ];
      for (const s of [1, -1]) {
        g.cloth(0.82, s > 0 ? 1 : 0.86);
        g.sheet(
          T.map(([y, w, t]) =>
            (s > 0 ? [-1, -0.5, 0, 0.5, 1] : [-1, 0, 1]).map(c => [
              c * w * s,
              y + (Math.abs(c) === 1 ? -0.004 : 0),
              s * t * Math.sqrt(1 - c * c * 0.98),
            ]),
          ),
          0,
          0,
          1,
          1,
          (r, c) => [c * 0.46, r * 0.67],
        );
        g.cloth(0.85, 0.94);
        g.sheet(
          [
            [-0.4, 0.268, 0.03],
            [-0.21, 0.258, 0.042],
            [-0.075, 0.19, 0.04],
          ].map(([y, x, t]) =>
            [-1, 0, 1].map(c => [s * x + c * (y < -0.3 ? 0.062 : 0.055), y + (c * s > 0 ? 0.02 : -0.02), t * (1 - c * c) + 0.001]),
          ),
        );
        g.sheet(
          [
            [-0.4, 0.268, 0.03],
            [-0.21, 0.258, 0.042],
            [-0.075, 0.19, 0.04],
          ].map(([y, x, t]) =>
            [1, 0, -1].map(c => [s * x + c * (y < -0.3 ? 0.062 : 0.055), y + (c * s > 0 ? 0.02 : -0.02), -t * (1 - c * c) - 0.001]),
          ),
        );
      }
      g.cloth(0.8, 1.1);
      for (const s of [-1, 1])
        g.face(
          [s * 0.008 - (s < 0 ? 0.07 : 0), -0.085 + (s < 0 ? 0.05 : 0), s < 0 ? 0.036 : 0.048],
          [s * 0.008 + (s > 0 ? 0.07 : 0), -0.085 + (s > 0 ? 0.05 : 0), s > 0 ? 0.036 : 0.048],
          [s > 0 ? 0.06 : -0.004, -0.018, 0.034],
          [s > 0 ? 0.004 : -0.06, -0.018, 0.034],
          0,
          0,
          0.1,
          0.1,
        );
      g.mat(P, 0xf0ece0, 0.35);
      for (let i = 0; i < 5; i++)
        g.quad(
          [-0.005, -0.165 - i * 0.1, 0.0575],
          [0.005, -0.165 - i * 0.1, 0.0575],
          [0.005, -0.155 - i * 0.1, 0.0575],
          [-0.005, -0.155 - i * 0.1, 0.0575],
        );
    },
    kurti(g) {
      g.mat(M, STEEL, 0.3, 0.8);
      g.tube(
        [
          [0, 0.02, 0],
          [0.012, 0.045, 0],
          [-0.004, 0.06, 0],
          [-0.012, 0.045, 0],
        ],
        0.0022,
        3,
      );
      const T = [
        [-1.02, 0.27, 0.055],
        [-0.62, 0.225, 0.05],
        [-0.38, 0.185, 0.052],
        [-0.18, 0.2, 0.058],
        [-0.06, 0.185, 0.042],
        [-0.02, 0.07, 0.03],
      ];
      for (const s of [1, -1]) {
        g.cloth(0.7, s > 0 ? 1 : 0.85);
        g.sheet(
          T.map(([y, w, t], r) =>
            [-1, -0.6, -0.2, 0.2, 0.6, 1].map((c, i) => [
              c * w * s,
              y,
              s * (t * Math.sqrt(1 - c * c * 0.98) + (r < 2 ? Math.sin(i * 2.6) * 0.012 : 0)),
            ]),
          ),
          0,
          0,
          1,
          1,
          (r, c) => [c * 0.5, r],
        );
        g.cloth(0.75, 0.92);
        g.sheet(
          [
            [-0.46, 0.315],
            [-0.24, 0.275],
            [-0.07, 0.18],
          ].map(([y, x]) => [-1, 0, 1].map(c => [s * x + c * 0.05, y + c * s * 0.015, 0.036 * (1 - c * c)])),
        );
        g.sheet(
          [
            [-0.46, 0.315],
            [-0.24, 0.275],
            [-0.07, 0.18],
          ].map(([y, x]) => [1, 0, -1].map(c => [s * x + c * 0.05, y + c * s * 0.015, -0.036 * (1 - c * c)])),
        );
      }
      g.print(0.4);
      g.fl = 5;
      g.sheet(
        [
          [-1.02, 0.272, 0.058],
          [-0.95, 0.264, 0.057],
        ].map(([y, w, t]) =>
          [-1, -0.6, -0.2, 0.2, 0.6, 1].map((c, i) => [c * w, y, t * Math.sqrt(1 - c * c * 0.98) + Math.sin(i * 2.6) * 0.012 + 0.002]),
        ),
      );
      g.sheet(
        [
          [-0.3, 0.05],
          [-0.03, 0.042],
        ].map(([y, w]) => [-1, 0, 1].map(c => [c * w, y, 0.062 - Math.abs(c) * 0.004])),
        0,
        0,
        0.3,
        1,
      );
    },

    form(g) {
      /* the tailor's dummy */ g.cloth(0.8);
      g.lathe(
        0,
        0,
        [
          [0.13, 0.82],
          [0.165, 0.92],
          [0.15, 1.06],
          [0.125, 1.16],
          [0.155, 1.32],
          [0.16, 1.4],
          [0.11, 1.47],
          [0.05, 1.5],
          [0.045, 1.58],
          [0.001, 1.6],
        ],
        12,
        0,
        TAU,
        true,
        0.72,
      );
      g.mat(W, 0x4a2c18, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.02, 0.06],
          [0.02, 0.82],
        ],
        6,
      );
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        g.tube(
          [
            [0, 0.16, 0],
            [Math.sin(a) * 0.2, 0.015, Math.cos(a) * 0.2],
          ],
          0.014,
          4,
        );
      }
    },
    /* ---- on the feet ---- */
    shoe(g) {
      const L = [
        [-0.13, 0.032, 0.05],
        [-0.1, 0.038, 0.07],
        [-0.04, 0.034, 0.066],
        [0.03, 0.038, 0.052],
        [0.085, 0.044, 0.04],
        [0.125, 0.034, 0.03],
        [0.142, 0.012, 0.022],
      ];
      g.tint(2, 0.7);
      g.lathe(0, 0, [[0.001, 0]], 3);
      const S = L.map(([z, w]) => [
        [-w - 0.003, 0.0, z],
        [-w - 0.004, 0.018, z],
        [w + 0.004, 0.018, z],
        [w + 0.003, 0, z],
      ]);
      g.sheet(S.map(r => r.slice(0, 2)).reverse());
      g.sheet(S.map(r => r.slice(2)));
      g.sheet(
        [
          [-0.13, 0.036],
          [-0.142, 0.001],
        ].map(([z, w]) => [
          [-w, 0, z],
          [-w, 0.018, z],
        ]),
      );
      g.tint(1, 0.45);
      g.sheet(
        L.map(([z, w, h]) =>
          [-1, -0.8, -0.35, 0.35, 0.8, 1]
            .map((c, i) => [c * w * (Math.abs(c) === 1 ? 1 : 0.96), 0.018 + (h - 0.01) * [0, 0.62, 1, 1, 0.62, 0][i], z])
            .reverse(),
        ),
      );
      g.mat(P, 0x141210, 0.9);
      g.face([-0.024, 0.087, -0.045], [0.024, 0.087, -0.045], [0.024, 0.083, -0.118], [-0.024, 0.083, -0.118]);
      g.mat(P, 0xf0ece4, 0.8);
      for (let i = 0; i < 3; i++) g.box(-0.02, 0.073 - i * 0.008, -0.012 + i * 0.02, 0.02, 0.078 - i * 0.008, -0.005 + i * 0.02, 'bd');
    },
    chap(g) {
      const O = [
        [-0.125, 0.03],
        [-0.09, 0.036],
        [0, 0.032],
        [0.07, 0.045],
        [0.11, 0.036],
        [0.13, 0.01],
      ];
      g.tint(2, 0.8);
      const s = O.map(([z, w]) => [
        [-w, 0.016, z],
        [w, 0.016, z],
      ]);
      g.sheet(s.slice().reverse());
      for (const q of [-1, 1])
        g.sheet(
          O.map(([z, w]) =>
            q > 0
              ? [
                  [w, 0, z],
                  [w, 0.016, z],
                ]
              : [
                  [-w, 0.016, z],
                  [-w, 0, z],
                ],
          ),
        );
      g.tint(1, 0.55);
      for (const q of [-1, 1])
        g.tube(
          [
            [0.0, 0.018, 0.075],
            [q * 0.022, 0.045, 0.045],
            [q * 0.038, 0.018, -0.01],
          ],
          0.0075,
          4,
        );
      g.tube(
        [
          [-0.036, 0.018, 0.02],
          [0, 0.052, 0.03],
          [0.036, 0.018, 0.02],
        ],
        0.007,
        4,
      );
    },
    /* ---- paper ---- */
    book(g) {
      /* upright, its back to you. unit */ g.print(0.5);
      g.face([-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 1, 0.5], [-0.5, 1, 0.5]);
      g.mat(P, 0xe9dfc4, 0.9);
      g.face([-0.5, 0.985, 0.48], [0.5, 0.985, 0.48], [0.5, 0.985, -0.5], [-0.5, 0.985, -0.5]);
      g.tint(1, 0.5);
      g.face([0.5, 0, 0.5], [0.5, 0, -0.5], [0.5, 1, -0.5], [0.5, 1, 0.5]);
      g.face([-0.5, 0, -0.5], [-0.5, 0, 0.5], [-0.5, 1, 0.5], [-0.5, 1, -0.5]);
    },
    cover(g) {
      g.print(0.35);
      g.face([-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 1, 0.5], [-0.5, 1, 0.5]);
      g.mat(P, 0xe9dfc4, 0.9);
      g.box(-0.49, 0.005, -0.5, 0.5, 0.995, 0.49, 'fdb');
    },
    flat(g) {
      /* lying, its cover up */ g.print(0.35);
      g.face([-0.5, 1, 0.5], [0.5, 1, 0.5], [0.5, 1, -0.5], [-0.5, 1, -0.5]);
      g.mat(P, 0xe9dfc4, 0.9);
      g.box(-0.5, 0, -0.5, 0.5, 0.99, 0.5, 'td');
    },
    /* ---- fruit and vegetables ---- */
    ball(g) {
      g.tint(1, 0.42);
      sph(g, 0.5, 0.94, 7, 4);
      g.tint(1, 0.6, 0, 0.45);
      g.disc(0, 0.93, 0, 0.1, 4);
    },
    egg(g) {
      g.tint(1, 0.45);
      sph(g, 0.5, 1.35);
    },
    mango(g) {
      g.tint(1, 0.36);
      const b = g.v;
      sph(g, 0.5, 0.84, 9, 6);
      for (let i = b; i < g.v; i++) {
        const x = g.p.a[i * 3],
          y = g.p.a[i * 3 + 1];
        g.p.a[i * 3] = x * 1.35 + (y - 0.4) * 0.25;
      }
      g.tint(2, 0.5);
      g.bx(0.13, 0.82, 0, 0.07, 0.05, 0.07);
    },
    nana(g) {
      /* a hand of bananas */ for (let i = 0; i < 6; i++) {
        const a = (i - 2.5) * 0.23,
          s = Math.sin(a),
          c = Math.cos(a);
        g.tint(1, 0.5, 0, 0.92 + (i & 1) * 0.08);
        g.tube(
          [
            [s * 0.015, 0.115, 0.0],
            [s * 0.045, 0.085, c * 0.035],
            [s * 0.08, 0.04, c * 0.055],
            [s * 0.11, 0.012, c * 0.045 + 0.02],
            [s * 0.125, 0.004, c * 0.02 + 0.035],
          ],
          0.0155,
          5,
          0.008,
        );
      }
      g.mat(P, 0x5a4a1c, 0.8);
      g.bx(0, 0.105, 0, 0.035, 0.028, 0.026);
    },
    pine(g) {
      g.tint(1, 0.75);
      const p = [
        [0.3, 0],
        [0.46, 0.06],
        [0.5, 0.18],
        [0.47, 0.36],
        [0.36, 0.5],
        [0.12, 0.56],
      ];
      g.lathe(0, 0, p, 9, 0, TAU, false);
      g.mat(K.grass, 0x5a8a3c, 0.7);
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4,
          r = 0.06 + (i % 3) * 0.06,
          l = 0.3 + (i % 4) * 0.08;
        g.tube(
          [
            [Math.sin(a) * r * 0.5, 0.52, Math.cos(a) * r * 0.5],
            [Math.sin(a) * r * 2, 0.52 + l * 0.6, Math.cos(a) * r * 2],
            [Math.sin(a) * r * 4, 0.52 + l, Math.cos(a) * r * 4],
          ],
          0.04,
          3,
          0.004,
        );
      }
    },
    cob(g) {
      g.tint(1, 0.6);
      g.lathe(
        0,
        0,
        [
          [0.06, 0],
          [0.22, 0.06],
          [0.24, 0.5],
          [0.16, 0.9],
          [0.02, 1],
        ],
        7,
      );
      g.mat(K.grass, 0x7fa84a, 0.8);
      for (const a of [0.5, 2.6, 4.6])
        g.tube(
          [
            [Math.sin(a) * 0.16, 0.0, Math.cos(a) * 0.16],
            [Math.sin(a) * 0.3, 0.35, Math.cos(a) * 0.3],
            [Math.sin(a) * 0.34, 0.72, Math.cos(a) * 0.34],
          ],
          0.1,
          4,
          0.01,
        );
    },
    cone(g) {
      g.tint(1, 0.55);
      g.lathe(
        0,
        0,
        [
          [0.02, 0],
          [0.28, 0.55],
          [0.42, 0.9],
          [0.3, 1],
          [0.001, 1.02],
        ],
        7,
      );
      g.mat(K.grass, 0x4f8a34, 0.8);
      for (const a of [0.4, 2.5, 4.4])
        g.tube(
          [
            [0, 1, 0],
            [Math.sin(a) * 0.3, 1.25, Math.cos(a) * 0.3],
          ],
          0.07,
          3,
          0.01,
        );
    },
    caul(g) {
      const R = RNG(5);
      g.tint(1, 0.9);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          r = i ? 0.28 : 0;
        sph(g, 0.22, 0.8, 6, 4, Math.sin(a) * r, 0.52 - r * 0.3, Math.cos(a) * r);
      }
      g.mat(K.grass, 0x7fae5a, 0.8);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        g.sheet(
          [
            [0.1, 0.02, 0.16],
            [0.44, 0.3, 0.24],
            [0.5, 0.72, 0.14],
          ].map(([r, y, w]) =>
            [-1, 0, 1].map(c => [
              Math.sin(a) * (r + c * c * -0.05) + Math.cos(a) * w * c,
              y,
              Math.cos(a) * (r + c * c * -0.05) - Math.sin(a) * w * c,
            ]),
          ),
        );
      }
    },
    leaf(g) {
      /* a tied bunch of greens */ const R = RNG(11);
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4,
          r = 0.03 + R() * 0.05,
          h = R.r(0.16, 0.24),
          l = R.r(0.05, 0.085);
        g.tint(1, 0.8, 0, R.r(0.75, 1.1));
        g.tube(
          [
            [Math.sin(a) * 0.01, 0, Math.cos(a) * 0.01],
            [Math.sin(a) * r, h * 0.7, Math.cos(a) * r],
          ],
          0.0032,
          3,
        );
        const x = Math.sin(a) * r,
          z = Math.cos(a) * r,
          X = Math.cos(a),
          Z = -Math.sin(a);
        g.sheet(
          [
            [h * 0.55, 0.01, 0],
            [h * 0.8, l * 0.55, 0.018],
            [h, 0.008, 0.045],
          ].map(([y, w, o]) =>
            [-1, 0, 1].map(c => [x + X * w * c + Math.sin(a) * (o + c * c * 0.012), y, z + Z * w * c + Math.cos(a) * (o + c * c * 0.012)]),
          ),
        );
        g.sheet(
          [
            [h, 0.008, 0.045],
            [h * 0.8, l * 0.55, 0.018],
            [h * 0.55, 0.01, 0],
          ].map(([y, w, o]) =>
            [-1, 0, 1].map(c => [
              x + X * w * c + Math.sin(a) * (o + c * c * 0.012 - 0.001),
              y,
              z + Z * w * c + Math.cos(a) * (o + c * c * 0.012 - 0.001),
            ]),
          ),
        );
      }
      g.mat(P, 0xe8dcc0, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.016, 0.05],
          [0.016, 0.062],
        ],
        6,
      );
    },
    grape(g) {
      const R = RNG(4);
      g.tint(1, 0.3);
      for (let i = 0; i < 15; i++) {
        const y = -0.02 - (i >> 2) * 0.022,
          r = 0.03 * (1 - (i >> 2) * 0.2),
          a = i * 1.9;
        sph(g, 0.0125, 1.1, 5, 3, Math.sin(a) * r, y, Math.cos(a) * r);
      }
    },
    coco(g) {
      g.tint(1, 0.9, 0, 1, K.bark);
      sph(g, 0.5, 1.12, 8, 6);
    },
    melon(g) {
      g.tint(1, 0.35);
      sph(g, 0.5, 0.92, 12, 6);
      g.tint(2, 0.35);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        g.sheet(
          [-1.1, -0.4, 0.4, 1.1].map(q =>
            [-0.1, 0.1].map(c => [
              Math.sin(a + c * Math.cos(q)) * Math.cos(q) * 0.505,
              0.46 + Math.sin(q) * 0.465,
              Math.cos(a + c * Math.cos(q)) * Math.cos(q) * 0.505,
            ]),
          ),
        );
      }
    },
    /* ---- sweets, bread ---- */
    lad(g) {
      g.tint(1, 0.7);
      sph(g, 0.5, 0.9, 7, 4);
    },
    brf(g) {
      g.tint(1, 0.75);
      g.prism(
        [
          [-0.5, 0],
          [0, 0.32],
          [0.5, 0],
          [0, -0.32],
        ],
        0,
        0.8,
        true,
      );
      g.mat(M, 0xe4e6ea, 0.22, 0.7);
      g.prism(
        [
          [-0.42, 0],
          [0, 0.26],
          [0.42, 0],
          [0, -0.26],
        ],
        0.8,
        0.83,
        true,
      );
    },
    sq(g) {
      g.tint(1, 0.75);
      g.bx(0, 0, 0, 1, 0.7, 1, 'd');
      g.tint(2, 0.5);
      g.bx(0, 0.7, 0, 0.94, 0.1, 0.94, 'd');
    },
    jal(g) {
      const p = [];
      for (let i = 0; i <= 26; i++) {
        const a = (i / 26) * TAU * 2.6,
          r = 0.1 + (0.36 * i) / 26;
        p.push([Math.sin(a) * r, 0.1, Math.cos(a) * r]);
      }
      g.tint(1, 0.22);
      g.tube(p, 0.075, 4);
    },
    pav(g) {
      for (let x = -1; x <= 1; x++)
        for (let z = 0; z < 2; z++) {
          g.mat(P, 0xe8c88e, 0.85);
          g.bx(x * 0.068, 0, z * 0.068 - 0.034, 0.068, 0.026, 0.068, 'd');
          g.mat(P, 0xb0602a, 0.42);
          g.dome(x * 0.068, 0.024, z * 0.068 - 0.034, 0.04, 0.03, 7, 3, 0.3);
        }
    },
    loaf(g) {
      g.print(0.24);
      const T = [
        [0, 0.5],
        [0.55, 0.5],
        [0.8, 0.54],
        [0.95, 0.42],
        [1, 0.2],
      ];
      g.sheet(
        T.map(([y, w]) => [-0.5, -0.25, 0, 0.25, 0.5].map(x => [x, y, w])),
        0,
        0,
        1,
        1,
        (r, c) => [c, T[Math.round(r * 4)][0]],
      );
      g.sheet(
        T.map(([y, w]) => [0.5, 0, -0.5].map(x => [x, y, -w])),
        0,
        0,
        1,
        1,
      );
      g.mat(P, 0xd8a866, 0.8);
      for (const s of [-1, 1]) g.face([s * 0.5, 0, s * 0.5], [s * 0.5, 0, -s * 0.5], [s * 0.5, 0.9, -s * 0.45], [s * 0.5, 0.9, s * 0.45]);
    },
    bun(g) {
      g.tint(1, 0.45);
      g.lathe(
        0,
        0,
        [
          [0.36, 0],
          [0.5, 0.14],
          [0.46, 0.36],
          [0.28, 0.52],
          [0.001, 0.58],
        ],
        9,
      );
    },
    cake(g) {
      g.tint(1, 0.55);
      g.lathe(
        0,
        0,
        [
          [0.5, 0],
          [0.5, 0.46],
          [0.44, 0.5],
          [0.001, 0.5],
        ],
        16,
      );
      g.tint(2, 0.5);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        g.dome(Math.sin(a) * 0.4, 0.49, Math.cos(a) * 0.4, 0.075, 0.1, 6, 2);
      }
      g.mat(P, 0xc8202a, 0.25);
      for (let i = 0; i < 9; i += 1) {
        const a = (i / 9) * TAU;
        g.dome(Math.sin(a) * 0.4, 0.585, Math.cos(a) * 0.4, 0.03, 0.035, 5, 2);
      }
      g.lathe(
        0,
        0,
        [
          [0.501, 0.02],
          [0.515, 0.05],
          [0.501, 0.08],
        ],
        16,
      );
    },
    slice(g) {
      g.tint(1, 0.7);
      g.prism(
        [
          [-0.5, 0.4],
          [0.5, 0.4],
          [0, -0.6],
        ],
        0,
        0.5,
        true,
      );
      g.tint(2, 0.5);
      g.prism(
        [
          [-0.5, 0.4],
          [0.5, 0.4],
          [0, -0.6],
        ],
        0.5,
        0.6,
        true,
      );
      g.mat(P, 0xc8202a, 0.25);
      g.dome(0, 0.6, 0.15, 0.1, 0.12, 6, 2);
    },
    vada(g) {
      g.tint(1, 0.55);
      g.lathe(
        0,
        0,
        [
          [0.3, 0],
          [0.5, 0.22],
          [0.48, 0.46],
          [0.26, 0.66],
          [0.001, 0.7],
        ],
        8,
        0,
        TAU,
        false,
      );
    },
    smsa(g) {
      g.tint(1, 0.55);
      g.lathe(
        0,
        0,
        [
          [0.5, 0],
          [0.52, 0.1],
          [0.3, 0.5],
          [0.02, 0.92],
        ],
        3,
        0.5,
      );
    },
    /* ---- pots and pans ---- */
    tray(g) {
      g.mat(P, STEEL, 0.22, 0.92);
      g.box(-0.5, 0, -0.5, 0.5, 0.008, 0.5, 'd');
      for (const [a, b, c, d] of [
        [-0.5, 0.48, 0.5, 0.5],
        [-0.5, -0.5, 0.5, -0.48],
        [-0.5, -0.48, -0.48, 0.48],
        [0.48, -0.48, 0.5, 0.48],
      ])
        g.box(a, 0.008, b, c, 0.032, d, 'd');
    },
    lota(g) {
      g.tint(1, 0.22, 0.92, 1, P);
      g.lathe(
        0,
        0,
        [
          [0.22, 0],
          [0.42, 0.1],
          [0.5, 0.32],
          [0.42, 0.56],
          [0.26, 0.7],
          [0.26, 0.78],
          [0.4, 0.88],
        ],
        12,
      );
      g.mat(P, 0x1c1c1e, 0.8);
      g.disc(0, 0.8, 0, 0.28, 10);
    },
    handi(g) {
      g.tint(1, 0.22, 0.92, 1, P);
      g.lathe(
        0,
        0,
        [
          [0.3, 0],
          [0.46, 0.1],
          [0.5, 0.3],
          [0.46, 0.52],
          [0.5, 0.56],
          [0.52, 0.58],
          [0.46, 0.58],
          [0.44, 0.52],
        ],
        14,
      );
      g.tint(1, 0.22, 0.92, 0.95, P);
      g.lathe(
        0,
        0,
        [
          [0.52, 0.585],
          [0.4, 0.64],
          [0.06, 0.68],
          [0.05, 0.74],
          [0.08, 0.77],
          [0.001, 0.79],
        ],
        14,
      );
    },
    bowls(g) {
      const p = [[0.28, 0]];
      for (let i = 0; i < 5; i++) p.push([0.49, 0.2 + i * 0.15], [0.455, 0.215 + i * 0.15]);
      g.tint(1, 0.22, 0.92, 1, P);
      g.lathe(0, 0, p, 9);
      g.tint(1, 0.22, 0.92, 0.7, P);
      g.lathe(
        0,
        0,
        [
          [0.46, 0.815],
          [0.3, 0.7],
          [0.001, 0.68],
        ],
        9,
      );
    },
    plates(g) {
      const p = [[0.36, 0]];
      for (let i = 0; i < 6; i++) p.push([0.5, 0.1 + i * 0.14], [0.44, 0.115 + i * 0.14]);
      g.tint(1, 0.22, 0.92, 1, P);
      g.lathe(0, 0, p, 10);
      g.tint(1, 0.22, 0.92, 0.9, P);
      g.lathe(
        0,
        0,
        [
          [0.45, 0.815],
          [0.36, 0.75],
          [0.001, 0.75],
        ],
        10,
      );
    },
    stand(g) {
      /* a big plate on edge */ g.tint(1, 0.22, 0.92, 1, P);
      const q = new M4().makeRotationX(PI / 2 - 0.16).setPosition(0, 0.5, -0.06);
      g.mtx(q);
      g.lathe(
        0,
        0,
        [
          [0.001, 0],
          [0.36, 0.0],
          [0.45, 0.035],
          [0.5, 0.075],
          [0.485, 0.08],
        ],
        16,
      );
      g.mtx(null);
    },
    glas(g) {
      g.tint(1, 0.22, 0.92, 1, P);
      g.lathe(
        0,
        0,
        [
          [0.36, 0],
          [0.38, 0.02],
          [0.5, 1],
          [0.47, 1],
          [0.35, 0.1],
        ],
        10,
      );
    },
    cooker(g) {
      g.tint(1, 0.22, 0.92, 1, P);
      g.lathe(
        0,
        0,
        [
          [0.46, 0],
          [0.5, 0.04],
          [0.5, 0.56],
          [0.53, 0.58],
          [0.53, 0.62],
          [0.42, 0.68],
          [0.001, 0.71],
        ],
        14,
      );
      g.mat(P, 0x17171a, 0.4);
      g.box(-0.05, 0.56, 0.48, 0.05, 0.66, 1.05);
      g.box(-0.04, 0.55, -0.68, 0.04, 0.62, -0.48);
      g.mat(M, 0x8d949a, 0.3, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.05, 0.71],
          [0.05, 0.8],
          [0.07, 0.82],
          [0.001, 0.86],
        ],
        6,
      );
    },
    kadhai(g) {
      g.tint(1, 0.22, 0.92, 1, P);
      g.lathe(
        0,
        0,
        [
          [0.1, 0],
          [0.32, 0.07],
          [0.46, 0.22],
          [0.5, 0.34],
          [0.48, 0.34],
          [0.44, 0.22],
          [0.3, 0.09],
          [0.001, 0.04],
        ],
        14,
      );
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.49, 0.3, -0.1],
            [s * 0.6, 0.34, -0.06],
            [s * 0.6, 0.34, 0.06],
            [s * 0.49, 0.3, 0.1],
          ],
          0.018,
          4,
        );
    },
    bucket(g) {
      g.tint(1, 0.4);
      g.lathe(
        0,
        0,
        [
          [0.36, 0],
          [0.38, 0.02],
          [0.49, 0.94],
          [0.52, 0.95],
          [0.52, 1],
          [0.47, 1],
          [0.36, 0.06],
          [0.001, 0.05],
        ],
        14,
      );
      g.mat(M, STEEL, 0.3, 0.8);
      g.tube(
        [
          [-0.5, 0.94, 0],
          [-0.36, 0.7, 0.38],
          [0, 0.62, 0.52],
          [0.36, 0.7, 0.38],
          [0.5, 0.94, 0],
        ],
        0.014,
        4,
      );
    },
    tiffin(g) {
      const p = [];
      for (let i = 0; i < 3; i++) p.push([0.49, i * 0.27 + 0.005], [0.49, i * 0.27 + 0.24], [0.53, i * 0.27 + 0.255]);
      g.mat(P, STEEL, 0.2, 0.92);
      g.lathe(0, 0, [...p, [0.5, 0.84]], 10);
      g.disc(0, 0.845, 0, 0.5, 10);
      g.mat(M, 0xaab0b4, 0.35, 0.8);
      g.box(-0.58, 0, -0.05, -0.54, 1.02, 0.05, 'd');
      g.box(0.54, 0, -0.05, 0.58, 1.02, 0.05, 'd');
      g.box(-0.58, 1.02, -0.05, 0.58, 1.07, 0.05);
    },
    roll(g) {
      /* a rolled mattress standing on its end */ g.cloth(0.9);
      g.wrap(0.5, 0, 0.5, 1, 12, 0, TAU, 0, 2.2, 0, 0.9);
      g.cloth(0.9, 0.8);
      g.disc(0, 1, 0, 0.5, 12);
      g.mat(P, 0xf0e8d8, 0.9);
      g.lathe(
        0,
        0,
        [
          [0.4, 1.004],
          [0.36, 1.006],
        ],
        12,
        0,
        TAU,
      );
      g.lathe(
        0,
        0,
        [
          [0.24, 1.004],
          [0.2, 1.006],
        ],
        10,
        0,
        TAU,
      );
      g.mat(P, 0xb8a070, 0.9);
      for (const y of [0.25, 0.72])
        g.lathe(
          0,
          0,
          [
            [0.507, y],
            [0.507, y + 0.02],
          ],
          12,
        );
    },
    flow(g) {
      /* tea on its way from the spout to the glass */ g.mat(P, 0x9a5a28, 0.1);
      g.lathe(
        0,
        0,
        [
          [0.003, -1],
          [0.0026, -0.5],
          [0.004, 0],
        ],
        5,
      );
    },
    kettle(g) {
      g.tint(1, 0.22, 0.92, 1, P);
      g.lathe(
        0,
        0,
        [
          [0.42, 0],
          [0.5, 0.06],
          [0.48, 0.34],
          [0.32, 0.58],
          [0.3, 0.6],
          [0.1, 0.66],
          [0.001, 0.72],
        ],
        12,
      );
      g.tube(
        [
          [0.42, 0.22, 0],
          [0.62, 0.42, 0],
          [0.72, 0.58, 0],
        ],
        0.07,
        5,
        0.035,
      );
      g.mat(P, 0x1c1a18, 0.5);
      g.tube(
        [
          [-0.34, 0.52, 0],
          [-0.26, 0.86, 0],
          [0.26, 0.86, 0],
          [0.34, 0.52, 0],
        ],
        0.03,
        5,
      );
    },
    flask(g) {
      g.tint(1, 0.35);
      g.lathe(
        0,
        0,
        [
          [0.44, 0],
          [0.5, 0.03],
          [0.5, 0.66],
          [0.36, 0.76],
        ],
        10,
      );
      g.tint(2, 0.4);
      g.lathe(
        0,
        0,
        [
          [0.38, 0.76],
          [0.4, 0.78],
          [0.38, 0.98],
          [0.001, 1],
        ],
        10,
      );
    },
    /* ---- machines ---- */
    tv(g) {
      /* unit width, a real screen in it */ g.mat(P, 0x0e0e11, 0.3);
      g.box(-0.5, 0.06, -0.02, 0.5, 0.64, 0.02, '');
      g.mat(P, 0xffffff, 0.12, 0, 1);
      g.lay = 61;
      g.us = 1;
      g.fl = 6;
      g.face([-0.488, 0.078, 0.0212], [0.488, 0.078, 0.0212], [0.488, 0.628, 0.0212], [-0.488, 0.628, 0.0212]);
      g.mat(P, 0x141417, 0.4);
      g.box(-0.14, 0, -0.09, 0.14, 0.012, 0.09);
      g.box(-0.03, 0.012, -0.02, 0.03, 0.08, 0.01);
    },
    radio(g) {
      g.tint(1, 0.4);
      g.box(-0.5, 0, -0.13, 0.5, 0.56, 0.13);
      g.mat(P, 0x24201c, 0.7);
      g.box(-0.45, 0.06, 0.13, 0.1, 0.5, 0.136, 'b');
      g.mat(P, 0xf2ead0, 0.3);
      g.box(0.15, 0.28, 0.13, 0.45, 0.48, 0.137, 'b');
      g.mat(M, STEEL, 0.3, 0.8);
      for (const x of [0.22, 0.38]) {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 0.15, 0.13));
        g.lathe(
          0,
          0,
          [
            [0.05, 0],
            [0.05, 0.03],
            [0.001, 0.032],
          ],
          8,
        );
        g.mtx(null);
        g.pop();
      }
      g.tube(
        [
          [0.42, 0.56, 0],
          [0.18, 1.0, 0],
        ],
        0.006,
        4,
      );
      g.tube(
        [
          [-0.44, 0.56, 0],
          [-0.4, 0.68, 0],
          [0.1, 0.68, 0],
          [0.14, 0.56, 0],
        ],
        0.018,
        4,
      );
    },
    spk(g) {
      g.mat(W, 0x7a4a26, 0.45);
      g.box(-0.5, 0, -0.42, 0.5, 1.6, 0.42);
      g.mat(P, 0x26262a, 0.8);
      g.box(-0.44, 0.06, 0.42, 0.44, 1.54, 0.43, 'b');
      for (const [y, r] of [
        [0.52, 0.34],
        [1.18, 0.2],
      ]) {
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, y, 0.43));
        g.mat(P, 0x5a5a60, 0.45);
        g.lathe(
          0,
          0,
          [
            [r, 0.02],
            [r * 0.9, 0.035],
            [r * 0.8, 0.02],
            [r * 0.34, -0.02 + 0.03],
            [r * 0.28, 0.03],
            [0.001, 0.045],
          ],
          12,
        );
        g.mtx(null);
        g.pop();
      }
    },
    fan(g) {
      /* a table fan */ g.tint(1, 0.4);
      g.lathe(
        0,
        0,
        [
          [0.36, 0],
          [0.36, 0.04],
          [0.1, 0.07],
          [0.05, 0.1],
          [0.05, 0.42],
        ],
        12,
      );
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 0.8, -0.06));
      g.tint(2, 0.35);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        g.sheet([0.08, 0.24, 0.4].map(r => [-0.5, 0, 0.5].map(c => [Math.sin(a + c) * r, 0.07 + c * 0.06, Math.cos(a + c) * r])));
        g.sheet([0.4, 0.24, 0.08].map(r => [-0.5, 0, 0.5].map(c => [Math.sin(a + c) * r, 0.068 + c * 0.06, Math.cos(a + c) * r])));
      }
      g.mat(M, STEEL, 0.3, 0.8);
      for (const r of [0.45, 0.3, 0.15])
        g.tube(
          Array.from({ length: 17 }, (_, i) => [Math.sin((i / 16) * TAU) * r, 0.13 - r * 0.1, Math.cos((i / 16) * TAU) * r]),
          0.008,
          3,
        );
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        g.tube(
          [
            [0, 0.14, 0],
            [Math.sin(a) * 0.45, 0.085, Math.cos(a) * 0.45],
            [Math.sin(a) * 0.34, -0.02, Math.cos(a) * 0.34],
          ],
          0.005,
          3,
        );
      }
      g.tint(1, 0.4);
      g.lathe(
        0,
        0,
        [
          [0.13, -0.12],
          [0.15, -0.04],
          [0.1, 0.02],
          [0.001, 0.03],
        ],
        10,
      );
      g.mtx(null);
      g.pop();
    },
    mixer(g) {
      g.tint(1, 0.35);
      g.lathe(
        0,
        0,
        [
          [0.46, 0],
          [0.5, 0.04],
          [0.38, 0.34],
          [0.3, 0.38],
        ],
        10,
      );
      g.mat(M, STEEL, 0.25, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.26, 0.38],
          [0.32, 0.44],
          [0.4, 0.9],
          [0.42, 0.92],
        ],
        12,
      );
      g.mat(P, 0x17171a, 0.4);
      g.lathe(
        0,
        0,
        [
          [0.42, 0.92],
          [0.4, 0.98],
          [0.1, 1],
          [0.001, 1.05],
        ],
        12,
      );
      g.tube(
        [
          [0.4, 0.86, 0],
          [0.62, 0.84, 0],
          [0.6, 0.54, 0],
          [0.34, 0.52, 0],
        ],
        0.045,
        4,
      );
      g.mat(P, 0xf0f0ea, 0.4);
      g.bx(0, 0.16, 0.44, 0.16, 0.1, 0.05);
    },
    iron(g) {
      g.tint(1, 0.35);
      g.extrude(
        [
          [-0.5, 0.1],
          [0.5, 0.1],
          [0.46, 0.26],
          [-0.12, 0.4],
          [-0.38, 0.3],
        ],
        [],
        -0.18,
        0.18,
        true,
      );
      g.mat(M, STEEL, 0.2, 0.9);
      g.box(-0.5, 0, -0.2, 0.5, 0.1, 0.2);
      g.mat(P, 0x17171a, 0.4);
      g.tube(
        [
          [-0.26, 0.34, 0],
          [-0.2, 0.62, 0],
          [0.34, 0.62, 0],
          [0.4, 0.28, 0],
        ],
        0.05,
        5,
      );
    },
    phn(g) {
      /* a phone leaning on its little stand */ g.mat(P, 0x101014, 0.15);
      const q = new M4().makeRotationX(-0.32).setPosition(0, 0.012, 0);
      g.mtx(q);
      g.box(-0.036, 0, -0.004, 0.036, 0.152, 0.004);
      g.print(0.08, 0.5);
      g.face([-0.033, 0.004, 0.0045], [0.033, 0.004, 0.0045], [0.033, 0.148, 0.0045], [-0.033, 0.148, 0.0045]);
      g.mtx(null);
      g.mat(P, 0xe8ecee, 0.1);
      g.box(-0.03, 0, -0.05, 0.03, 0.006, 0.03);
      g.box(-0.012, 0.006, -0.05, 0.012, 0.06, -0.042);
    },
    clock(g) {
      /* on the wall: the dial tells the real time */ g.push();
      g.mtx(new M4().makeRotationX(PI / 2));
      g.tint(1, 0.35);
      g.lathe(
        0,
        0,
        [
          [0.5, 0],
          [0.5, 0.1],
          [0.46, 0.14],
          [0.43, 0.1],
        ],
        20,
      );
      g.mtx(null);
      g.pop();
      g.mat(P, 0xffffff, 0.2);
      g.lay = 60;
      g.us = 1;
      g.face([-0.44, -0.44, 0.09], [0.44, -0.44, 0.09], [0.44, 0.44, 0.09], [-0.44, 0.44, 0.09]);
    },
    wat(g) {
      /* a wrist watch on its cushion */ g.mat(P, 0xe8e0d0, 0.8);
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.032, 0.03, 0));
      g.lathe(
        0,
        0,
        [
          [0.02, 0],
          [0.026, 0.01],
          [0.026, 0.054],
          [0.02, 0.064],
        ],
        7,
      );
      g.tint(1, 0.5);
      g.wrap(0.0275, 0.022, 0.0275, 0.042, 7, 0, TAU);
      g.mtx(null);
      g.pop();
      g.push();
      g.mtx(new M4().makeRotationX(0.7).setPosition(0, 0.0505, 0.0185));
      g.tint(2, 0.25, 0.85, 1, M);
      g.lathe(
        0,
        0,
        [
          [0.0195, 0],
          [0.0175, 0.008],
        ],
        9,
      );
      g.mat(P, 0xffffff, 0.1);
      g.mtx(null);
      g.pop();
      g.lay = 60;
      g.us = 1;
      g.mtx(new M4().makeRotationX(0.7 - PI / 2).setPosition(0, 0.056, 0.0231));
      g.face([-0.0175, -0.0175, 0], [0.0175, -0.0175, 0], [0.0175, 0.0175, 0], [-0.0175, 0.0175, 0]);
      g.mtx(null);
    },
    spec(g) {
      g.tint(1, 0.3);
      for (const s of [-1, 1]) {
        g.tube(
          Array.from({ length: 9 }, (_, i) => [s * 0.031 + Math.sin((i / 8) * TAU) * 0.025, 0.022 + Math.cos((i / 8) * TAU) * 0.019, 0.0]),
          0.0019,
          3,
        );
        g.tube(
          [
            [s * 0.056, 0.03, 0],
            [s * 0.061, 0.03, -0.1],
            [s * 0.056, 0.018, -0.135],
          ],
          0.0019,
          3,
        );
      }
      g.tube(
        [
          [-0.007, 0.028, 0],
          [0.007, 0.028, 0],
        ],
        0.0019,
        3,
      );
      g.tint(2, 0.04);
      for (const s of [-1, 1]) {
        const b = g.v,
          x = s * 0.031;
        g.vert(x, 0.022, 0.001, 0, 0, 1, 0, 0);
        for (let i = 0; i <= 8; i++)
          g.vert(x + Math.sin((i / 8) * TAU) * 0.0245, 0.022 + Math.cos((i / 8) * TAU) * 0.0185, 0, Math.sin(i) * 0.2, 0, 0.98, 0, 0);
        for (let i = 0; i < 8; i++) g.tri(b, b + i + 2, b + i + 1);
      }
    },
    pc(g) {
      g.mat(P, 0x17171a, 0.4);
      g.box(-0.25, 0.12, -0.02, 0.25, 0.43, 0.015);
      g.box(-0.09, 0, -0.09, 0.09, 0.012, 0.07);
      g.box(-0.02, 0.012, -0.03, 0.02, 0.14, -0.01);
      g.mat(P, 0xffffff, 0.2, 0, 0.8);
      g.lay = 62;
      g.us = 1;
      g.face([-0.24, 0.13, 0.0155], [0.24, 0.13, 0.0155], [0.24, 0.42, 0.0155], [-0.24, 0.42, 0.0155]);
      g.mat(P, 0x222226, 0.6);
      g.box(-0.22, 0, 0.1, 0.22, 0.02, 0.24);
      g.mat(P, 0x3a3a40, 0.5);
      for (let r = 0; r < 4; r++) g.box(-0.21, 0.02, 0.112 + r * 0.03, 0.21, 0.026, 0.134 + r * 0.03, 'd');
      g.mat(P, 0x222226, 0.4);
      g.dome(0.29, 0, 0.17, 0.028, 0.022, 8, 2);
    },
    copier(g) {
      g.mat(P, 0xd8dad6, 0.5);
      g.box(-0.42, 0, -0.32, 0.42, 0.62, 0.32);
      g.mat(P, 0x4a5058, 0.5);
      g.box(-0.42, 0.62, -0.32, 0.42, 0.7, 0.32);
      g.mat(P, 0xe6e8e4, 0.45);
      g.box(-0.42, 0.74, -0.32, 0.42, 0.98, 0.3);
      g.mat(P, 0x2a2d32, 0.4);
      g.box(-0.42, 0.98, -0.32, 0.42, 1.06, 0.26);
      g.mat(P, 0x8ac4e8, 0.3, 0, 0.7);
      g.box(0.1, 0.9, 0.3, 0.34, 0.96, 0.304, 'b');
      g.mat(P, 0xc2c6c2, 0.6);
      for (let i = 0; i < 3; i++) {
        g.box(-0.4, 0.05 + i * 0.19, 0.32, 0.4, 0.21 + i * 0.19, 0.335);
        g.mat(P, 0x4a5058, 0.5);
        g.box(-0.1, 0.16 + i * 0.19, 0.335, 0.1, 0.18 + i * 0.19, 0.345);
        g.mat(P, 0xc2c6c2, 0.6);
      }
      g.box(-0.6, 0.7, -0.24, -0.42, 0.72, 0.2);
      g.mat(P, 0xffffff, 0.9);
      g.box(-0.58, 0.72, -0.14, -0.4, 0.735, 0.1);
    },
    till(g) {
      /* billing machine with its drawer and paper */ g.mat(P, 0x2c2f34, 0.45);
      g.box(-0.2, 0, -0.2, 0.2, 0.1, 0.2);
      g.mat(P, 0x3a3e44, 0.5);
      g.box(-0.185, 0.02, 0.2, 0.185, 0.085, 0.206, 'b');
      g.mat(M, STEEL, 0.3, 0.8);
      g.box(-0.02, 0.05, 0.206, 0.02, 0.058, 0.214);
      g.mat(P, 0xdcded8, 0.5);
      g.extrude(
        [
          [-0.16, 0.1],
          [0.13, 0.1],
          [0.13, 0.15],
          [-0.16, 0.24],
        ],
        [],
        -0.17,
        0.17,
        true,
      );
      g.mat(P, 0x17191c, 0.3);
      g.box(-0.1, 0.27, -0.03, 0.1, 0.38, -0.015);
      g.box(-0.01, 0.2, -0.03, 0.01, 0.28, -0.02);
      g.mat(P, 0x9ae8b0, 0.3, 0, 0.9);
      g.box(-0.085, 0.285, -0.015, 0.085, 0.365, -0.0135, 'b');
      g.mat(P, 0xffffff, 0.9);
      g.box(0.06, 0.22, -0.09, 0.12, 0.32, -0.088);
    },
    scale(g) {
      g.mat(P, 0xe8e4d8, 0.45);
      g.box(-0.17, 0, -0.15, 0.17, 0.08, 0.17);
      g.mat(P, 0x1c1f22, 0.3);
      g.box(-0.1, 0.022, 0.17, 0.1, 0.062, 0.172, 'b');
      g.mat(P, 0xff4a2a, 0.3, 0, 1);
      for (let i = 0; i < 4; i++) g.box(-0.075 + i * 0.04, 0.03, 0.172, -0.052 + i * 0.04, 0.054, 0.1728, 'b');
      g.mat(M, STEEL, 0.25, 0.85);
      g.box(-0.2, 0.1, -0.16, 0.2, 0.112, 0.16);
      g.lathe(
        0,
        0,
        [
          [0.05, 0.08],
          [0.05, 0.1],
        ],
        8,
      );
      g.mat(P, 0xe8e4d8, 0.45);
      g.box(-0.1, 0.08, -0.17, 0.1, 0.36, -0.15);
      g.mat(P, 0x1c1f22, 0.3);
      g.box(-0.085, 0.27, -0.15, 0.085, 0.34, -0.149, 'b');
    },
    sew(g) {
      g.mat(P, 0x15141a, 0.22);
      g.box(-0.24, 0, -0.09, 0.24, 0.045, 0.09);
      g.box(0.14, 0.045, -0.05, 0.23, 0.27, 0.05);
      g.extrude(
        [
          [-0.22, 0.22],
          [0.23, 0.22],
          [0.23, 0.3],
          [-0.16, 0.31],
          [-0.22, 0.28],
        ],
        [],
        -0.045,
        0.045,
        true,
      );
      g.box(-0.215, 0.1, -0.035, -0.145, 0.24, 0.035);
      g.mat(M, 0xd8b45a, 0.3, 0.8);
      g.box(-0.1, 0.245, 0.0455, 0.12, 0.262, 0.0465, 'b');
      g.box(-0.18, 0.002, 0.0905, 0.18, 0.01, 0.0912, 'b');
      g.mat(M, STEEL, 0.25, 0.85);
      g.box(-0.185, 0.045, -0.004, -0.178, 0.1, 0.004);
      g.push();
      g.mtx(new M4().makeRotationZ(-PI / 2).setPosition(0.235, 0.23, 0));
      g.lathe(
        0,
        0,
        [
          [0.03, 0],
          [0.075, 0.004],
          [0.075, 0.024],
          [0.06, 0.028],
          [0.001, 0.028],
        ],
        12,
      );
      g.mtx(null);
      g.pop();
      g.tint(1, 0.6);
      g.lathe(
        0.05,
        0,
        [
          [0.012, 0.31],
          [0.017, 0.315],
          [0.013, 0.37],
          [0.001, 0.372],
        ],
        6,
      );
    },
    /* ---- ornaments ---- */
    bang(g) {
      /* a rod of bangles in five sets; the single rings are drawn round it */ const p = [[0.0318, 0]];
      for (let i = 0; i < 5; i++) p.push([0.0354, i * 0.039 + 0.0195], [0.0318, i * 0.039 + 0.039]);
      g.print(0.2);
      const b = g.v;
      g.lathe(0, 0, p, 8);
      for (let k = b; k < g.v; k++) {
        const j = k - b;
        g.uv.a[k * 2] = (j % 9) / 8;
        g.uv.a[k * 2 + 1] = Math.floor(j / 9) / 10;
      }
      g.mat(P, 0x5a1c2c, 0.8);
      g.disc(0, 0.195, 0, 0.031, 6);
    },
    neck(g) {
      g.mat(P, 0x5a0f1f, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.1, 0],
          [0.105, 0.12],
          [0.07, 0.19],
          [0.034, 0.225],
          [0.032, 0.28],
        ],
        9,
        0,
        TAU,
        true,
        0.6,
      );
      g.disc(0, 0.28, 0, 0.033, 6);
      g.mat(M, 0xe6b84a, 0.2, 0.9);
      for (const [y, r, d] of [
        [0.235, 0.04, 0.02],
        [0.205, 0.064, 0.045],
        [0.17, 0.087, 0.075],
      ]) {
        const p = [];
        for (let i = 0; i <= 6; i++) {
          const a = -1.35 + (i / 6) * 2.7;
          p.push([Math.sin(a) * r, y - Math.cos(a) * d, Math.cos(a) * r * 0.62 + 0.012]);
        }
        g.tube(p, 0.0042, 3);
        if (d > 0.03) for (let i = 1; i < 6; i++) g.dome(p[i][0], p[i][1] - 0.01, p[i][2] + 0.001, 0.0065, 0.01, 4, 1);
      }
      g.mat(P, 0xc81c3a, 0.1);
      g.dome(0, 0.08, 0.066, 0.01, 0.012, 5, 2);
    },
    rings(g) {
      g.mat(P, 0x4a1020, 0.9);
      g.box(-0.5, 0, -0.5, 0.5, 0.16, 0.5, 'db');
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 4; c++) {
          const x = -0.36 + c * 0.24,
            z = -0.32 + r * 0.32;
          g.mat(M, 0xe6b84a, 0.2, 0.9);
          g.tube(
            [
              [x - 0.045, 0.16, z],
              [x - 0.03, 0.235, z],
              [x + 0.03, 0.235, z],
              [x + 0.045, 0.16, z],
            ],
            0.012,
            3,
          );
          g.mat(P, [0xc81c3a, 0xf4f8ff, 0x1f8a4a, 0x2a5ac8][(r + c) % 4], 0.06);
          g.dome(x, 0.243, z, 0.022, 0.026, 4, 1);
        }
    },
    bar(g) {
      g.mat(M, 0xe6b84a, 0.2, 0.9);
      g.tube(
        Array.from({ length: 13 }, (_, i) => [Math.sin((i / 12) * TAU) * 0.031, 0.006, Math.cos((i / 12) * TAU) * 0.031]),
        0.0055,
        5,
      );
    },
    att(g) {
      /* scent in cut glass */ g.tint(1, 0.05);
      g.lathe(
        0,
        0,
        [
          [0.4, 0],
          [0.5, 0.22],
          [0.3, 0.56],
          [0.13, 0.66],
        ],
        6,
      );
      g.mat(M, 0xe0b04a, 0.22, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.16, 0.66],
          [0.09, 0.77],
          [0.15, 0.88],
          [0.001, 1],
        ],
        5,
      );
    },
    /* ---- tools and spare parts ---- */
    ham(g) {
      g.mat(W, 0xb98a52, 0.6);
      g.lathe(
        0,
        0,
        [
          [0.013, -0.3],
          [0.011, -0.1],
          [0.013, 0],
        ],
        6,
      );
      g.mat(M, IRON, 0.4, 0.8);
      g.box(-0.055, -0.005, -0.013, 0.035, 0.024, 0.013);
      g.extrude(
        [
          [0.035, 0.024],
          [0.035, 0.004],
          [0.08, -0.01],
          [0.082, -0.004],
        ],
        [],
        -0.006,
        0.006,
        true,
      );
    },
    span(g) {
      g.mat(M, STEEL, 0.3, 0.85);
      g.extrude(
        [
          [-0.008, -0.2],
          [0.008, -0.2],
          [0.007, -0.02],
          [0.02, 0.012],
          [0.018, 0.034],
          [0.007, 0.02],
          [-0.007, 0.02],
          [-0.018, 0.034],
          [-0.02, 0.012],
          [-0.007, -0.02],
        ],
        [],
        -0.003,
        0.003,
        true,
      );
    },
    plir(g) {
      g.tint(1, 0.5);
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.006, -0.03, 0],
            [s * 0.022, -0.08, 0],
            [s * 0.018, -0.17, 0],
          ],
          0.0065,
          4,
        );
      g.mat(M, IRON, 0.35, 0.8);
      g.extrude(
        [
          [-0.013, -0.034],
          [0.013, -0.034],
          [0.012, 0],
          [0.004, 0.04],
          [-0.004, 0.04],
          [-0.012, 0],
        ],
        [],
        -0.005,
        0.005,
        true,
      );
    },
    saw(g) {
      g.mat(M, STEEL, 0.3, 0.85);
      g.extrude(
        [
          [-0.2, 0.0],
          [0.18, -0.03],
          [0.18, 0.05],
          [-0.2, 0.028],
        ],
        [],
        -0.001,
        0.001,
        true,
      );
      g.tint(1, 0.5);
      g.extrude(
        [
          [0.17, -0.05],
          [0.27, -0.04],
          [0.27, 0.05],
          [0.17, 0.06],
        ],
        [
          [
            [0.195, -0.02],
            [0.245, -0.015],
            [0.245, 0.025],
            [0.195, 0.03],
          ],
        ],
        -0.01,
        0.01,
        true,
      );
    },
    coil(g) {
      g.tint(1, 0.5);
      for (let i = 0; i < 4; i++)
        g.tube(
          Array.from({ length: 15 }, (_, k) => [
            Math.sin((k / 14) * TAU) * 0.085,
            -0.09 + Math.cos((k / 14) * TAU) * 0.085,
            -0.018 + i * 0.012,
          ]),
          0.0068,
          4,
        );
    },
    lock(g) {
      g.mat(M, 0xd8a848, 0.3, 0.8);
      g.box(-0.5, 0, -0.2, 0.5, 0.72, 0.2);
      g.mat(M, STEEL, 0.25, 0.9);
      g.tube(
        [
          [-0.3, 0.7, 0],
          [-0.3, 1.0, 0],
          [0, 1.22, 0],
          [0.3, 1.0, 0],
          [0.3, 0.7, 0],
        ],
        0.075,
        5,
      );
      g.mat(P, 0x1c1814, 0.6);
      g.box(-0.07, 0.22, 0.2, 0.07, 0.44, 0.205, 'b');
    },
    tyre(g) {
      const q = [];
      for (let i = 0; i <= 8; i++) {
        const a = -PI * 0.5 + (i / 8) * PI;
        q.push([0.36 + Math.cos(a) * 0.14, 0.12 + Math.sin(a) * 0.12]);
      }
      g.mat(P, 0x17171a, 0.9);
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 0.5, -0.12));
      g.lathe(0, 0, q, 18);
      g.lathe(
        0,
        0,
        [
          [0.37, 0.235],
          [0.33, 0.2],
          [0.33, 0.04],
          [0.37, 0.005],
        ].reverse(),
        18,
      );
      g.mtx(null);
      g.pop();
    },
    pipe(g) {
      g.tint(1, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.5, 0],
          [0.5, 1],
        ],
        7,
      );
      g.mat(P, 0x141210, 0.9);
      g.disc(0, 1, 0, 0.5, 7);
    },
    brush(g) {
      g.tint(1, 0.5);
      g.box(-0.03, -0.13, -0.008, 0.03, -0.02, 0.008);
      g.mat(M, STEEL, 0.3, 0.8);
      g.box(-0.032, -0.02, -0.01, 0.032, 0.012, 0.01);
      g.mat(P, 0x2a2018, 0.95);
      g.box(-0.031, 0.012, -0.009, 0.031, 0.062, 0.009);
    },
    umbc(g) {
      /* a closed umbrella, hung by its hook */ g.mat(P, 0x2a1a10, 0.5);
      g.tube(
        [
          [0, -0.06, 0],
          [0, 0.0, 0],
          [0.022, 0.024, 0],
          [0.044, 0.004, 0],
        ],
        0.008,
        5,
      );
      g.tint(1, 0.75);
      g.lathe(
        0,
        0,
        [
          [0.012, -0.62],
          [0.022, -0.5],
          [0.034, -0.24],
          [0.04, -0.1],
          [0.018, -0.06],
        ],
        8,
        0,
        TAU,
        false,
      );
      g.mat(M, STEEL, 0.3, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.003, -0.68],
          [0.004, -0.6],
        ],
        4,
      );
    },
    umbo(g) {
      /* an open one, hanging from the ceiling */ const n = 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU,
          S = [
            [0.03, 0],
            [0.26, -0.05],
            [0.44, -0.15],
            [0.52, -0.26],
          ],
          L = (q, k) => S.map(([r, y]) => [Math.sin(q) * r * k, y - (1 - k) * 0.06, Math.cos(q) * r * k]);
        const A = L(a, 1),
          M_ = L((a + b) / 2, 0.945),
          B = L(b, 1);
        g.tint(1 + (i & 1), 0.7);
        g.sheet(S.map((_, r) => [A[r], M_[r], B[r]]).reverse());
        g.tint(1 + (i & 1), 0.8, 0, 0.7);
        g.sheet(S.map((_, r) => [A[r], M_[r], B[r]]));
      }
      g.mat(M, STEEL, 0.3, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.006, -0.6],
          [0.006, 0.06],
        ],
        5,
      );
    },
    /* ---- play and music ---- */
    orb(g) {
      g.tint(1, 0.4);
      sph(g, 0.5, 1, 9, 6);
      g.tint(2, 0.4);
      g.wrap(0.504, 0.45, 0.504, 0.55, 9, 0, TAU);
    },
    cbat(g) {
      g.mat(W, 0xe2be82, 0.5);
      g.box(-0.052, 0, -0.014, 0.052, 0.56, 0.014);
      g.box(-0.03, 0.02, 0.014, 0.03, 0.5, 0.03);
      g.tint(1, 0.7);
      g.lathe(
        0,
        0,
        [
          [0.016, 0.55],
          [0.016, 0.82],
          [0.001, 0.83],
        ],
        7,
      );
      g.tint(1, 0.5);
      g.box(-0.044, 0.34, -0.0148, 0.044, 0.46, -0.014);
    },
    rack(g) {
      g.tint(1, 0.4);
      g.tube(
        Array.from({ length: 15 }, (_, i) => [Math.sin((i / 14) * TAU) * 0.105, 0.52 + Math.cos((i / 14) * TAU) * 0.135, 0]),
        0.007,
        4,
      );
      g.tube(
        [
          [0, 0.38, 0],
          [0, 0, 0],
        ],
        0.012,
        5,
      );
      g.mat(P, 0xf0f0e8, 0.5);
      for (let i = -3; i < 4; i++) {
        const h = Math.sqrt(1 - (i / 4) ** 2) * 0.13;
        g.box(i * 0.025 - 0.0008, 0.52 - h, -0.0008, i * 0.025 + 0.0008, 0.52 + h, 0.0008, 'td');
      }
      for (let i = -4; i < 5; i++) {
        const w = Math.sqrt(1 - (i / 5) ** 2) * 0.1;
        g.box(-w, 0.52 + i * 0.025 - 0.0008, -0.0008, w, 0.52 + i * 0.025 + 0.0008, 0.0008, 'lr');
      }
    },
    cup(g) {
      g.mat(M, 0xe0b04a, 0.2, 0.88);
      g.lathe(
        0,
        0,
        [
          [0.3, 0],
          [0.06, 0.16],
          [0.05, 0.34],
          [0.2, 0.44],
          [0.34, 0.62],
          [0.38, 0.92],
        ],
        9,
      );
      g.mat(M, 0x8a6a2a, 0.4, 0.8);
      g.disc(0, 0.86, 0, 0.36, 8);
      g.mat(M, 0xe0b04a, 0.2, 0.88);
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.36, 0.84, 0],
            [s * 0.56, 0.8, 0],
            [s * 0.28, 0.54, 0],
          ],
          0.03,
          3,
        );
      g.mat(P, 0x1c1814, 0.4);
      g.box(-0.34, -0.12, -0.34, 0.34, 0, 0.34, 'd');
    },
    ted(g) {
      g.tint(1, 0.95);
      sph(g, 0.115, 1.1, 7, 4, 0, 0.13, 0);
      sph(g, 0.088, 0.95, 7, 4, 0, 0.315, 0.01);
      for (const s of [-1, 1]) {
        sph(g, 0.03, 1, 5, 2, s * 0.068, 0.388, 0);
        sph(g, 0.048, 0.9, 5, 3, s * 0.085, 0.045, 0.085);
        g.tube(
          [
            [s * 0.09, 0.2, 0.02],
            [s * 0.14, 0.13, 0.07],
          ],
          0.036,
          5,
          0.03,
        );
      }
      g.tint(2, 0.9);
      sph(g, 0.07, 1.05, 6, 3, 0, 0.125, 0.052);
      sph(g, 0.036, 0.8, 5, 3, 0, 0.295, 0.075);
      g.mat(P, 0x141210, 0.2);
      for (const s of [-1, 1]) sph(g, 0.008, 1, 4, 2, s * 0.034, 0.335, 0.086);
      sph(g, 0.011, 0.7, 4, 2, 0, 0.305, 0.108);
    },
    tcar(g) {
      g.tint(1, 0.3);
      g.extrude(
        [
          [-0.5, 0.1],
          [0.5, 0.1],
          [0.5, 0.24],
          [0.3, 0.28],
          [0.14, 0.44],
          [-0.24, 0.44],
          [-0.38, 0.28],
          [-0.5, 0.26],
        ],
        [],
        -0.21,
        0.21,
        true,
      );
      g.mat(P, 0x1c2a34, 0.1);
      g.extrude(
        [
          [-0.2, 0.4],
          [0.1, 0.4],
          [0.22, 0.29],
          [-0.32, 0.29],
        ],
        [],
        -0.213,
        0.213,
        true,
      );
      g.mat(P, 0x17171a, 0.8);
      for (const x of [-0.29, 0.29])
        for (const z of [-0.2, 0.2]) {
          g.push();
          g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 0.1, z - 0.03));
          g.lathe(
            0,
            0,
            [
              [0.1, 0],
              [0.1, 0.06],
              [0.05, 0.062],
              [0.001, 0.062],
            ],
            9,
          );
          g.mtx(null);
          g.pop();
        }
    },
    guit(g) {
      const o = [],
        q = [
          [0, 0],
          [0.15, 0.02],
          [0.19, 0.12],
          [0.15, 0.22],
          [0.115, 0.28],
          [0.135, 0.36],
          [0.12, 0.44],
          [0.04, 0.475],
        ];
      for (const [x, y] of q) o.push([x, y]);
      for (const [x, y] of q.slice(1).reverse()) o.push([-x, y]);
      g.tint(1, 0.25, 0, 1, W);
      g.extrude(o, [], -0.045, 0.045, true);
      g.mat(P, 0x14100c, 0.8);
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 0.29, 0.0455));
      g.disc(0, 0, 0, 0.045, 12);
      g.mtx(null);
      g.pop();
      g.mat(W, 0x3a2010, 0.5);
      g.box(-0.024, 0.44, 0.03, 0.024, 0.82, 0.055);
      g.box(-0.034, 0.82, 0.02, 0.034, 0.95, 0.042);
      g.box(-0.05, 0.12, 0.045, 0.05, 0.135, 0.055);
      g.mat(M, 0xd8d8d0, 0.3, 0.8);
      for (let i = 0; i < 6; i++) g.box(-0.016 + i * 0.0064 - 0.0005, 0.13, 0.058, -0.016 + i * 0.0064 + 0.0005, 0.86, 0.059, 'td');
    },
    tab(g) {
      g.tint(1, 0.35);
      g.lathe(
        0,
        0,
        [
          [0.3, 0],
          [0.46, 0.12],
          [0.5, 0.4],
          [0.44, 0.86],
          [0.42, 0.92],
        ],
        14,
      );
      g.mat(P, 0xe8dcc0, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.45, 0.86],
          [0.46, 0.92],
          [0.43, 0.955],
          [0.001, 0.955],
        ],
        14,
      );
      g.mat(P, 0x17130f, 0.7);
      g.disc(0, 0.958, 0, 0.16, 12);
      g.mat(P, 0xc8a878, 0.8);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU,
          b = a + 0.26;
        g.tube(
          [
            [Math.sin(a) * 0.46, 0.9, Math.cos(a) * 0.46],
            [Math.sin(b) * 0.505, 0.42, Math.cos(b) * 0.505],
            [Math.sin(a) * 0.36, 0.06, Math.cos(a) * 0.36],
          ],
          0.012,
          3,
        );
      }
    },
    harm(g) {
      g.tint(1, 0.3, 0, 1, W);
      g.box(-0.5, 0, -0.22, 0.5, 0.34, 0.22);
      g.box(-0.5, 0.34, -0.22, 0.5, 0.5, -0.02);
      g.mat(P, 0xf6f2e6, 0.3);
      g.box(-0.44, 0.34, 0.0, 0.44, 0.358, 0.19);
      g.mat(P, 0x141210, 0.3);
      for (let i = 0; i < 20; i++) if (i % 7 !== 2 && i % 7 !== 6) g.box(-0.42 + i * 0.043, 0.358, 0.0, -0.402 + i * 0.043, 0.376, 0.11);
      g.mat(M, 0xd8b45a, 0.3, 0.8);
      for (let i = 0; i < 6; i++) g.dome(-0.35 + i * 0.14, 0.1, 0.22, 0.02, 0.02, 6, 2);
    },
    /* ---- flowers ---- */
    garl(g) {
      /* a hanging string of marigolds */ const R = RNG(7);
      for (let i = 0; i < 13; i++) {
        g.tint(1 + (i % 4 === 3 ? 1 : 0), 0.9, 0, R.r(0.85, 1.1));
        const y = -0.03 - i * 0.046,
          a = R() * 3;
        g.lathe(
          R.r(-0.004, 0.004),
          R.r(-0.004, 0.004),
          [
            [0.01, y - 0.021],
            [0.03, y - 0.004],
            [0.01, y + 0.021],
          ],
          6,
          a,
          a + TAU,
          false,
        );
      }
      g.mat(P, 0x5a7a34, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.7],
          [0.012, -0.66],
          [0.01, -0.63],
        ],
        5,
      );
    },
    heap(g) {
      /* a basket heaped with petals */ g.mat(W, 0xb98a4e, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.36, 0],
          [0.4, 0.02],
          [0.49, 0.24],
          [0.52, 0.26],
          [0.52, 0.3],
          [0.47, 0.29],
        ],
        14,
        0,
        TAU,
        false,
      );
      g.print(0.95);
      const b = g.v,
        R = RNG(3);
      g.dome(0, 0.24, 0, 0.47, 0.22, 16, 6);
      for (let i = b; i < g.v; i++) g.p.a[i * 3 + 1] += R.r(-0.022, 0.022);
      g.print(0.95);
      g.col = [1.12, 1.12, 1.12];
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4,
          r = Math.sqrt(i / 16) * 0.38;
        g.lathe(
          Math.sin(a) * r,
          Math.cos(a) * r,
          [
            [0.05, 0.4 - r * r],
            [0.052, 0.43 - r * r],
            [0.02, 0.47 - r * r],
            [0.001, 0.472 - r * r],
          ],
          6,
          0,
          TAU,
          false,
        );
      }
      for (let i = b; i < g.v; i++) {
        g.uv.a[i * 2] = clamp(g.p.a[i * 3] * 1.0 + 0.5, 0, 1);
        g.uv.a[i * 2 + 1] = clamp(g.p.a[i * 3 + 2] * 1.0 + 0.5, 0, 1);
      }
    },
    rose(g) {
      g.mat(P, 0x3f6a30, 0.7);
      g.tube(
        [
          [0, 0, 0],
          [0.01, 0.18, 0.005],
          [0, 0.36, 0],
        ],
        0.0042,
        3,
      );
      for (const [y, a] of [
        [0.16, 0.4],
        [0.24, 2.6],
      ])
        g.sheet(
          [
            [0, 0.004],
            [0.035, 0.017],
            [0.07, 0.003],
          ].map(([l, w]) =>
            [-1, 0, 1].map(c => [Math.sin(a) * l + Math.cos(a) * w * c, y + l * 0.5, Math.cos(a) * l - Math.sin(a) * w * c]),
          ),
        );
      g.tint(1, 0.75);
      g.lathe(
        0,
        0,
        [
          [0.006, 0.35],
          [0.022, 0.365],
          [0.026, 0.39],
          [0.018, 0.41],
          [0.01, 0.405],
          [0.014, 0.395],
        ],
        7,
        0,
        TAU,
        false,
      );
    },
    /* ---- furniture ---- */
    sack(g) {
      /* an open gunny sack: what is in it takes the first colour */ g.mat(KX2('jute', K.sand), 0xd8bc8c, 0.95);
      g.lathe(
        0,
        0,
        [
          [0.36, 0],
          [0.47, 0.06],
          [0.5, 0.3],
          [0.47, 0.62],
          [0.44, 0.78],
          [0.47, 0.84],
          [0.5, 0.8],
          [0.485, 0.74],
        ],
        14,
      );
      g.tint(1, 0.85, 0, 1.12, KX2('grain', K.plain));
      g.dome(0, 0.74, 0, 0.43, 0.17, 14, 4);
    },
    crate(g) {
      g.tint(1, 0.5);
      for (const [x0, z0, x1, z1] of [
        [-0.5, 0.48, 0.5, 0.5],
        [-0.5, -0.5, 0.5, -0.48],
        [-0.5, -0.48, -0.48, 0.48],
        [0.48, -0.48, 0.5, 0.48],
      ]) {
        g.box(x0, 0.02, z0, x1, 0.3, z1);
        g.box(x0, 0.4, z0, x1, 0.62, z1);
        g.box(x0, 0.72, z0, x1, 1, z1);
      }
      for (const x of [-0.49, 0.49]) for (const z of [-0.49, 0.49]) g.bx(x, 0, z, 0.05, 1, 0.05);
      g.box(-0.48, 0.02, -0.48, 0.48, 0.06, 0.48);
    },
    bask(g) {
      g.mat(KX2('bamboo', W), 0xc8a068, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.34, 0],
          [0.4, 0.03],
          [0.49, 0.8],
          [0.53, 0.86],
          [0.53, 1],
          [0.46, 0.96],
          [0.38, 0.1],
          [0.001, 0.06],
        ],
        14,
        0,
        TAU,
        false,
      );
    },
    chair(g) {
      /* one piece of plastic */ g.tint(1, 0.45);
      g.sheet(
        [
          [0.44, 0.22],
          [0.42, 0.0],
          [0.4, -0.19],
          [0.52, -0.225],
          [0.72, -0.25],
          [0.86, -0.27],
        ]
          .map(([y, z], r) => [-1, -0.5, 0, 0.5, 1].map(c => [c * (r > 4 ? 0.17 : 0.21), y - (r < 3 ? 0.015 * (1 - c * c) : 0), z]))
          .reverse(),
      );
      g.tint(1, 0.5, 0, 0.85);
      g.sheet(
        [
          [0.44, 0.22],
          [0.42, 0.0],
          [0.4, -0.19],
          [0.52, -0.225],
          [0.72, -0.25],
          [0.86, -0.27],
        ].map(([y, z], r) =>
          [-1, 0, 1].map(c => [c * (r > 4 ? 0.17 : 0.21), y - 0.012 - (r < 3 ? 0.015 * (1 - c * c) : 0), z - (r > 2 ? 0.012 : 0)]),
        ),
      );
      g.tint(1, 0.5, 0, 0.92);
      for (const [x, z] of [
        [-0.2, 0.2],
        [0.2, 0.2],
        [-0.19, -0.18],
        [0.19, -0.18],
      ])
        g.tube(
          [
            [x, 0.42, z],
            [x * 1.12, 0, z * 1.15],
          ],
          0.02,
          4,
          0.016,
        );
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.21, 0.42, 0.19],
            [s * 0.235, 0.62, 0.15],
            [s * 0.235, 0.64, -0.14],
            [s * 0.2, 0.62, -0.23],
          ],
          0.015,
          4,
        );
    },
    chairw(g) {
      g.tint(1, 0.5, 0, 1, W);
      g.lathe(
        0,
        0,
        [
          [0.19, 0.43],
          [0.205, 0.44],
          [0.205, 0.455],
          [0.001, 0.452],
        ],
        14,
      );
      for (const [x, z] of [
        [-0.14, 0.13],
        [0.14, 0.13],
        [-0.13, -0.14],
        [0.13, -0.14],
      ])
        g.tube(
          [
            [x, 0.43, z],
            [x * 1.25, 0, z * 1.3],
          ],
          0.014,
          5,
        );
      g.tube(
        [
          [-0.15, 0.44, -0.13],
          [-0.17, 0.72, -0.2],
          [-0.1, 0.88, -0.23],
          [0, 0.91, -0.235],
          [0.1, 0.88, -0.23],
          [0.17, 0.72, -0.2],
          [0.15, 0.44, -0.13],
        ],
        0.014,
        5,
      );
      g.tube(
        [
          [-0.07, 0.46, -0.17],
          [-0.08, 0.7, -0.21],
          [0, 0.79, -0.225],
          [0.08, 0.7, -0.21],
          [0.07, 0.46, -0.17],
        ],
        0.009,
        4,
      );
      g.tube(
        Array.from({ length: 13 }, (_, i) => [Math.sin((i / 12) * TAU) * 0.155, 0.2, Math.cos((i / 12) * TAU) * 0.155]),
        0.008,
        4,
      );
    },
    stool(g) {
      g.tint(1, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.135, 0.4],
          [0.15, 0.42],
          [0.15, 0.45],
          [0.001, 0.448],
        ],
        12,
      );
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2 + 0.78;
        g.tube(
          [
            [Math.sin(a) * 0.12, 0.42, Math.cos(a) * 0.12],
            [Math.sin(a) * 0.18, 0, Math.cos(a) * 0.18],
          ],
          0.018,
          4,
        );
      }
      g.lathe(
        0,
        0,
        [
          [0.15, 0.2],
          [0.155, 0.22],
          [0.15, 0.24],
        ],
        12,
      );
    },
    bench(g) {
      g.tint(1, 0.6, 0, 1, W);
      g.box(-0.5, 0.42, -0.15, 0.5, 0.46, 0.15);
      for (const x of [-0.42, 0.42]) {
        g.box(x - 0.03, 0, -0.13, x + 0.03, 0.42, -0.08);
        g.box(x - 0.03, 0, 0.08, x + 0.03, 0.42, 0.13);
      }
      g.box(-0.42, 0.16, -0.02, 0.42, 0.2, 0.02);
    },
    tabl(g) {
      /* laminated top on a steel frame. unit size, 1 high */ g.tint(1, 0.3);
      g.box(-0.5, 0.96, -0.5, 0.5, 0.985, 0.5);
      g.mat(M, 0xb8bcc0, 0.3, 0.8);
      g.box(-0.505, 0.955, -0.505, 0.505, 0.972, 0.505, 'td');
      for (const x of [-0.44, 0.44]) for (const z of [-0.42, 0.42]) g.bx(x, 0, z, 0.05, 0.955, 0.06, 'td');
    },
    tablm(g) {
      /* marble on iron legs */ g.mat(K.stone, 0xe8e4dc, 0.18);
      g.box(-0.5, 0.95, -0.5, 0.5, 0.99, 0.5);
      g.mat(M, 0x1c1c1e, 0.5, 0.5);
      for (const x of [-0.36, 0.36])
        for (const s of [-1, 1])
          g.tube(
            [
              [x, 0.95, s * 0.32],
              [x * 0.9, 0.5, s * 0.12],
              [x, 0, s * 0.4],
            ],
            0.028,
            4,
          );
      g.box(-0.34, 0.46, -0.02, 0.34, 0.5, 0.02);
    },
    bchair(g) {
      /* the barber's throne */ g.mat(M, STEEL, 0.25, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.28, 0],
          [0.28, 0.03],
          [0.06, 0.07],
          [0.05, 0.1],
          [0.05, 0.44],
        ],
        14,
      );
      g.tint(1, 0.35);
      g.box(-0.26, 0.46, -0.24, 0.26, 0.58, 0.26);
      g.box(-0.25, 0.56, -0.34, 0.25, 1.1, -0.22);
      g.box(-0.12, 1.12, -0.34, 0.12, 1.3, -0.24);
      g.mat(M, STEEL, 0.25, 0.85);
      for (const s of [-1, 1]) {
        g.tube(
          [
            [s * 0.29, 0.5, -0.22],
            [s * 0.29, 0.76, -0.24],
            [s * 0.29, 0.76, 0.14],
            [s * 0.29, 0.5, 0.2],
          ],
          0.016,
          5,
        );
        g.box(s * 0.29 - 0.035, 0.76, -0.22, s * 0.29 + 0.035, 0.8, 0.16);
      }
      g.box(-0.02, 0.28, 0.2, 0.02, 0.32, 0.46);
      g.box(-0.18, 0.22, 0.42, 0.18, 0.25, 0.56);
      g.box(-0.01, 1.06, -0.3, 0.01, 1.14, -0.28);
    },
    sofa(g) {
      g.tint(1, 0.55);
      g.box(-0.5, 0.1, -0.36, 0.5, 0.4, 0.34);
      g.box(-0.5, 0.4, -0.36, 0.5, 0.82, -0.18);
      for (const s of [-1, 1]) g.box(s > 0 ? 0.5 : -0.6, 0.1, -0.36, s > 0 ? 0.6 : -0.5, 0.58, 0.34);
      g.tint(1, 0.55, 0, 1.12);
      for (const s of [-1, 1]) g.box(s > 0 ? 0.01 : -0.48, 0.4, -0.16, s > 0 ? 0.48 : -0.01, 0.48, 0.33);
      g.mat(W, 0x2a1a10, 0.5);
      for (const x of [-0.52, 0.52]) for (const z of [-0.3, 0.28]) g.bx(x, 0, z, 0.05, 0.1, 0.05);
    },
    cup2(g) {
      /* a steel cupboard */ g.tint(1, 0.4, 0.2);
      g.box(-0.5, 0, -0.5, 0.5, 1, 0.5);
      g.tint(1, 0.4, 0.2, 0.8);
      g.box(-0.004, 0.03, 0.5, 0.004, 0.97, 0.506, 'b');
      g.mat(M, STEEL, 0.25, 0.85);
      g.box(0.03, 0.44, 0.5, 0.055, 0.54, 0.54);
      g.box(-0.055, 0.44, 0.5, -0.03, 0.54, 0.54);
    },
    safe(g) {
      g.tint(1, 0.45, 0.3);
      g.box(-0.5, 0, -0.5, 0.5, 1, 0.5);
      g.tint(1, 0.4, 0.3, 1.2);
      g.box(-0.42, 0.08, 0.5, 0.42, 0.92, 0.54);
      g.mat(M, 0xd8b45a, 0.25, 0.85);
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(-0.1, 0.5, 0.54));
      g.lathe(
        0,
        0,
        [
          [0.1, 0],
          [0.1, 0.06],
          [0.001, 0.065],
        ],
        12,
      );
      g.mtx(null);
      g.pop();
      g.box(0.14, 0.36, 0.54, 0.18, 0.64, 0.62);
    },
    bin(g) {
      g.tint(1, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.36, 0],
          [0.4, 0.02],
          [0.5, 0.96],
          [0.53, 1],
          [0.48, 1],
          [0.38, 0.1],
          [0.001, 0.08],
        ],
        12,
      );
      g.mat(P, 0x1c1a18, 0.9);
      g.disc(0, 0.72, 0, 0.45, 10);
    },
    matka(g) {
      g.mat(KX2('terra', K.sand), 0xc8703f, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.1, 0],
          [0.36, 0.1],
          [0.5, 0.36],
          [0.44, 0.62],
          [0.24, 0.78],
          [0.24, 0.84],
          [0.3, 0.88],
        ],
        14,
      );
      g.mat(M, STEEL, 0.25, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.31, 0.885],
          [0.31, 0.905],
          [0.001, 0.91],
        ],
        12,
      );
    },
    extg(g) {
      g.mat(P, 0xc8201c, 0.3);
      g.lathe(
        0,
        0,
        [
          [0.05, 0],
          [0.075, 0.02],
          [0.075, 0.4],
          [0.03, 0.47],
          [0.026, 0.5],
        ],
        12,
      );
      g.mat(P, 0x17171a, 0.5);
      g.box(-0.05, 0.5, -0.012, 0.05, 0.55, 0.012);
      g.tube(
        [
          [0.02, 0.5, 0],
          [0.09, 0.44, 0.01],
          [0.095, 0.22, 0.02],
        ],
        0.008,
        4,
      );
      g.mat(P, 0xf4f4ee, 0.5);
      g.wrap(0.076, 0.16, 0.076, 0.3, 4, -0.7, 0.7);
    },
    dumb(g) {
      g.mat(P, 0x1c1c20, 0.6);
      for (const s of [-1, 1])
        for (const [a, r] of [
          [0.075, 0.5],
          [0.13, 0.42],
        ]) {
          g.push();
          g.mtx(new M4().makeRotationZ(PI / 2).setPosition(s * a + 0.02, 0.06, 0));
          g.lathe(
            0,
            0,
            [
              [0.001, 0],
              [r * 0.12, 0],
              [r * 0.12, 0.045],
              [0.001, 0.045],
            ],
            8,
          );
          g.mtx(null);
          g.pop();
        }
      g.mat(M, STEEL, 0.3, 0.85);
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.07, 0.06, 0));
      g.lathe(
        0,
        0,
        [
          [0.013, 0],
          [0.013, 0.14],
        ],
        6,
      );
      g.mtx(null);
      g.pop();
    },
    stove(g) {
      g.mat(M, STEEL, 0.3, 0.85);
      g.box(-0.5, 0, -0.28, 0.5, 0.16, 0.28);
      for (const x of [-0.24, 0.24]) {
        g.mat(P, 0x17171a, 0.6);
        g.lathe(
          x,
          0,
          [
            [0.17, 0.16],
            [0.17, 0.175],
            [0.1, 0.18],
          ],
          12,
        );
        for (let i = 0; i < 4; i++) {
          const a = (i * PI) / 2;
          g.tube(
            [
              [x + Math.sin(a) * 0.16, 0.18, Math.cos(a) * 0.16],
              [x + Math.sin(a) * 0.06, 0.215, Math.cos(a) * 0.06],
            ],
            0.01,
            3,
          );
        }
        g.mat(P, 0x5a9af0, 0.4, 0, 1);
        g.lathe(
          x,
          0,
          [
            [0.06, 0.178],
            [0.075, 0.195],
            [0.05, 0.205],
          ],
          12,
        );
        g.mat(P, 0x1c1c20, 0.5);
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 0.08, 0.28));
        g.lathe(
          0,
          0,
          [
            [0.035, 0],
            [0.035, 0.03],
            [0.001, 0.03],
          ],
          8,
        );
        g.mtx(null);
        g.pop();
      }
    },
    gas(g) {
      g.tint(1, 0.45);
      g.lathe(
        0,
        0,
        [
          [0.13, 0],
          [0.15, 0.02],
          [0.155, 0.1],
          [0.155, 0.42],
          [0.1, 0.52],
          [0.05, 0.54],
        ],
        14,
      );
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        g.tube(
          [
            [Math.sin(a) * 0.1, 0.5, Math.cos(a) * 0.1],
            [Math.sin(a) * 0.11, 0.6, Math.cos(a) * 0.11],
          ],
          0.01,
          4,
        );
      }
      g.lathe(
        0,
        0,
        [
          [0.11, 0.59],
          [0.12, 0.605],
          [0.11, 0.62],
        ],
        14,
      );
      g.mat(M, 0xc8a04a, 0.35, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.02, 0.54],
          [0.02, 0.6],
          [0.001, 0.6],
        ],
        6,
      );
    },
    /* ---- for single trades ---- */
    hbag(g) {
      g.tint(1, 0.45);
      g.sheet(
        [
          [0, 0.15, 0.055],
          [0.05, 0.165, 0.062],
          [0.14, 0.15, 0.05],
          [0.21, 0.125, 0.022],
        ].map(([y, w, t]) => [-1, -0.6, 0, 0.6, 1].map(c => [c * w, y - 0.28, t * Math.sqrt(1 - c * c * 0.96)])),
      );
      g.tint(1, 0.5, 0, 0.85);
      g.sheet(
        [
          [0, 0.15, 0.055],
          [0.05, 0.165, 0.062],
          [0.14, 0.15, 0.05],
          [0.21, 0.125, 0.022],
        ].map(([y, w, t]) => [1, 0, -1].map(c => [c * w, y - 0.28, -t * Math.sqrt(1 - c * c * 0.96)])),
      );
      g.tint(1, 0.5, 0, 0.8);
      g.tube(
        [
          [-0.09, -0.08, 0],
          [-0.07, 0.0, 0],
          [0, 0.03, 0],
          [0.07, 0.0, 0],
          [0.09, -0.08, 0],
        ],
        0.007,
        4,
      );
      g.mat(M, 0xd8b45a, 0.25, 0.85);
      g.box(-0.018, -0.135, 0.042, 0.018, -0.105, 0.05, 'b');
      g.tint(2, 0.5);
      g.box(-0.11, -0.2, 0.052, 0.11, -0.19, 0.058, 'b');
    },
    bpack(g) {
      g.tint(1, 0.7);
      g.sheet(
        [
          [-0.44, 0.13, 0.07],
          [-0.4, 0.15, 0.095],
          [-0.2, 0.15, 0.09],
          [-0.05, 0.125, 0.06],
          [0.0, 0.07, 0.03],
        ].map(([y, w, t]) => [-1, -0.7, 0, 0.7, 1].map(c => [c * w, y, t * Math.sqrt(1 - c * c * 0.92)])),
      );
      g.tint(1, 0.8, 0, 0.7);
      g.sheet(
        [
          [-0.44, 0.13],
          [-0.2, 0.15],
          [0, 0.07],
        ].map(([y, w]) => [1, 0, -1].map(c => [c * w, y, -0.02])),
      );
      g.tint(2, 0.7);
      g.sheet(
        [
          [-0.4, 0.1, 0.115],
          [-0.3, 0.108, 0.125],
          [-0.22, 0.1, 0.105],
        ].map(([y, w, t]) => [-1, -0.6, 0, 0.6, 1].map(c => [c * w, y, t - 0.02 * c * c])),
      );
      g.mat(P, 0x1c1c20, 0.6);
      g.tube(
        [
          [-0.03, -0.01, 0],
          [0, 0.05, 0],
          [0.03, -0.01, 0],
        ],
        0.006,
        4,
      );
      g.box(-0.1, -0.205, 0.098, 0.1, -0.2, 0.104, 'b');
    },
    suit(g) {
      g.tint(1, 0.4);
      g.box(-0.5, 0.06, -0.17, 0.5, 1.36, 0.17);
      g.tint(1, 0.4, 0, 0.7);
      for (let i = 0; i < 6; i++) g.box(-0.4 + i * 0.15, 0.12, 0.17, -0.36 + i * 0.15, 1.3, 0.185, 'b');
      g.mat(P, 0x17171a, 0.5);
      for (const x of [-0.4, 0.4]) for (const z of [-0.12, 0.12]) g.bx(x, 0, z, 0.07, 0.07, 0.07);
      g.box(-0.12, 1.36, -0.02, 0.12, 1.4, 0.02);
      g.mat(M, STEEL, 0.3, 0.8);
      for (const x of [-0.18, 0.18]) g.box(x - 0.012, 1.36, -0.15, x + 0.012, 1.72, -0.13);
      g.box(-0.19, 1.7, -0.155, 0.19, 1.74, -0.125);
    },
    cyc(g) {
      /* a new roadster on its stand, seen from the side */ const w = x => {
        g.mat(P, 0x17171a, 0.85);
        g.tube(
          Array.from({ length: 19 }, (_, i) => [x + Math.sin((i / 18) * TAU) * 0.33, 0.34 + Math.cos((i / 18) * TAU) * 0.33, 0]),
          0.016,
          4,
        );
        g.mat(M, STEEL, 0.25, 0.85);
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * PI;
          g.tube(
            [
              [x + Math.sin(a) * 0.315, 0.34 + Math.cos(a) * 0.315, 0],
              [x - Math.sin(a) * 0.315, 0.34 - Math.cos(a) * 0.315, 0],
            ],
            0.0022,
            3,
          );
        }
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 0.34, -0.04));
        g.lathe(
          0,
          0,
          [
            [0.02, 0],
            [0.02, 0.08],
          ],
          6,
        );
        g.mtx(null);
        g.pop();
      };
      w(-0.52);
      w(0.54);
      g.tint(1, 0.3);
      const T = (a, b, r = 0.015) =>
        g.tube(
          [
            [a[0], a[1], 0],
            [b[0], b[1], 0],
          ],
          r,
          5,
        );
      T([-0.12, 0.3], [-0.22, 0.8]);
      T([-0.18, 0.74], [0.36, 0.78], 0.013);
      T([-0.12, 0.3], [0.38, 0.68]);
      T([-0.52, 0.34], [-0.12, 0.3], 0.01);
      T([-0.52, 0.34], [-0.2, 0.74], 0.01);
      T([0.35, 0.84], [0.54, 0.34], 0.014);
      g.mat(P, 0x1c1410, 0.5);
      g.extrude(
        [
          [-0.36, 0.86],
          [-0.1, 0.87],
          [-0.14, 0.92],
          [-0.36, 0.93],
        ],
        [],
        -0.06,
        0.06,
        true,
      );
      g.mat(M, STEEL, 0.25, 0.85);
      g.tube(
        [
          [0.18, 0.98, -0.26],
          [0.32, 0.98, -0.12],
          [0.34, 0.92, 0],
          [0.32, 0.98, 0.12],
          [0.18, 0.98, 0.26],
        ],
        0.01,
        5,
      );
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(-0.12, 0.3, 0.02));
      g.lathe(
        0,
        0,
        [
          [0.09, 0],
          [0.09, 0.006],
          [0.001, 0.006],
        ],
        12,
      );
      g.mtx(null);
      g.pop();
      g.box(-0.14, 0.12, 0.03, -0.1, 0.3, 0.05);
      g.mat(P, 0x17171a, 0.7);
      g.box(-0.18, 0.1, 0.03, -0.06, 0.13, 0.13);
      g.mat(P, 0x1c1c20, 0.5);
      g.sheet(
        [
          [-0.8, 0.46],
          [-0.74, 0.62],
          [-0.58, 0.72],
          [-0.42, 0.7],
        ].map(([x, y]) => [0.035, -0.035].map(z => [x, y, z])),
      );
    },
    cam(g) {
      /* a camera on three legs */ g.mat(P, 0x17171a, 0.5);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.3;
        g.tube(
          [
            [0, 1.22, 0],
            [Math.sin(a) * 0.34, 0, Math.cos(a) * 0.34],
          ],
          0.014,
          4,
          0.01,
        );
      }
      g.box(-0.05, 1.2, -0.05, 0.05, 1.26, 0.05);
      g.box(-0.075, 1.27, -0.045, 0.075, 1.375, 0.035);
      g.box(-0.03, 1.375, -0.03, 0.03, 1.41, 0.03);
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 1.32, 0.035));
      g.lathe(
        0,
        0,
        [
          [0.044, 0],
          [0.048, 0.01],
          [0.048, 0.09],
          [0.042, 0.1],
          [0.036, 0.085],
        ],
        12,
      );
      g.mat(P, 0x2a2a5a, 0.03);
      g.disc(0, 0.086, 0, 0.037, 12);
      g.mtx(null);
      g.pop();
    },
    lite(g) {
      /* the studio's white umbrella */ g.mat(P, 0x17171a, 0.5);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        g.tube(
          [
            [0, 0.5, 0],
            [Math.sin(a) * 0.36, 0, Math.cos(a) * 0.36],
          ],
          0.012,
          4,
        );
      }
      g.tube(
        [
          [0, 0.3, 0],
          [0, 1.85, 0],
        ],
        0.013,
        5,
      );
      const q = new M4().makeRotationX(PI / 2 + 0.25).setPosition(0, 1.86, 0.02);
      g.mtx(q);
      g.mat(P, 0xf6f6f2, 0.8, 0, 0.35);
      g.lathe(
        0,
        0,
        [
          [0.48, 0.24],
          [0.4, 0.1],
          [0.22, 0.02],
          [0.001, 0],
        ],
        10,
        0,
        TAU,
        false,
      );
      g.mat(P, 0x1c1c1e, 0.7);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.004],
          [0.22, 0.016],
          [0.4, 0.096],
          [0.48, 0.238],
        ],
        10,
        0,
        TAU,
        false,
      );
      g.mtx(null);
    },
    keyr(g) {
      /* a dozen key blanks on their hooks */ for (let i = 0; i < 12; i++) {
        const x = (i - 5.5) * 0.032;
        i % 3 ? g.mat(M, 0xd8b45a, 0.3, 0.85) : g.mat(M, STEEL, 0.28, 0.85);
        g.push();
        g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, -0.012, 0.008));
        g.disc(0, 0, 0, 0.0115, 7);
        g.mtx(null);
        g.pop();
        g.box(x - 0.0028, -0.056, 0.006, x + 0.0028, -0.022, 0.0082, 'bdt');
        g.box(x + 0.0028, -0.052, 0.006, x + 0.0055, -0.044, 0.0082, 'bdtl');
        g.box(x - 0.001, 0, 0, x + 0.001, 0.003, 0.014, 'bd');
      }
    },
    barb(g) {
      /* a loaded barbell across its rack, 1.5 m */ g.mat(M, STEEL, 0.25, 0.9);
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2).setPosition(0.75, 0, 0));
      g.lathe(
        0,
        0,
        [
          [0.014, 0],
          [0.014, 1.5],
        ],
        8,
      );
      g.mat(P, 0x1c1c20, 0.6);
      for (const y of [0.1, 0.15, 1.31, 1.36])
        g.lathe(
          0,
          0,
          [
            [0.001, y],
            [0.2, y],
            [0.21, y + 0.01],
            [0.21, y + 0.03],
            [0.2, y + 0.04],
            [0.001, y + 0.04],
          ],
          16,
        );
      g.mat(P, 0xc8281c, 0.5);
      for (const y of [0.195, 1.27])
        g.lathe(
          0,
          0,
          [
            [0.001, y],
            [0.13, y],
            [0.13, y + 0.035],
            [0.001, y + 0.035],
          ],
          14,
        );
      g.mtx(null);
      g.pop();
    },
    cfan(g) {
      /* what turns: the motor and three blades, its middle on the axis */ g.tint(1, 0.4);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.055],
          [0.07, -0.05],
          [0.105, -0.02],
          [0.105, 0.02],
          [0.06, 0.05],
          [0.001, 0.055],
        ],
        12,
      );
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU,
          X = Math.sin(a),
          Z = Math.cos(a),
          B = [
            [0.09, 0.02],
            [0.17, 0.035],
            [0.24, 0.062],
            [0.62, 0.055],
            [0.66, 0.04],
          ],
          f = (r, c, o) => [X * r + Z * c, -0.012 + c * -0.16 + o, Z * r - X * c];
        g.tint(1, 0.35);
        g.sheet(B.map(([r, w]) => [-w, w].map(c => f(r, c, 0.002))));
        g.tint(1, 0.35, 0, 0.8);
        g.sheet(B.map(([r, w]) => [w, -w].map(c => f(r, c, -0.002))));
        g.tint(2, 0.4);
        g.sheet(
          [
            [0.54, 0.0575],
            [0.57, 0.0565],
          ].map(([r, w]) => [w, -w].map(c => f(r, c, -0.0032))),
        );
      }
    },
    xbed(g) {
      /* the doctor's bench */ g.mat(M, STEEL, 0.3, 0.8);
      for (const x of [-0.85, 0.85]) for (const z of [-0.26, 0.26]) g.bx(x, 0, z, 0.04, 0.62, 0.04);
      g.box(-0.9, 0.6, -0.3, 0.9, 0.64, 0.3);
      g.tint(1, 0.4);
      g.box(-0.9, 0.64, -0.3, 0.9, 0.74, 0.3);
      g.mat(P, 0xf4f4f0, 0.8);
      g.box(-0.88, 0.74, -0.27, -0.52, 0.82, 0.27);
      g.tint(2, 0.8);
      g.box(-0.5, 0.742, -0.302, 0.9, 0.752, 0.302);
      g.box(-0.5, 0.5, 0.3, 0.9, 0.752, 0.306, 'b');
    },
    dent(g) {
      /* the chair everybody knows */ g.mat(M, STEEL, 0.25, 0.85);
      g.lathe(
        0,
        0,
        [
          [0.3, 0],
          [0.3, 0.04],
          [0.07, 0.08],
          [0.07, 0.38],
        ],
        14,
      );
      g.tint(1, 0.35);
      g.sheet(
        [
          [-0.95, 0.52],
          [-0.4, 0.46],
          [0.1, 0.5],
          [0.62, 0.98],
          [0.86, 1.16],
        ]
          .map(([x, y]) => [-0.27, -0.1, 0.1, 0.27].map(z => [x, y + z * z * 0.5, -z]))
          .map(r => r),
      );
      g.tint(1, 0.4, 0, 0.7);
      g.sheet(
        [
          [-0.95, 0.52],
          [-0.4, 0.46],
          [0.1, 0.5],
          [0.62, 0.98],
          [0.86, 1.16],
        ].map(([x, y]) => [0.27, 0, -0.27].map(z => [x, y - 0.08, -z])),
      );
      g.mat(P, 0xf0f2f2, 0.3);
      g.tube(
        [
          [-0.1, 0.08, -0.42],
          [-0.1, 1.3, -0.42],
          [0.15, 1.85, -0.3],
          [0.48, 1.78, -0.1],
        ],
        0.022,
        5,
      );
      g.push();
      g.sub(0.55, 1.7, -0.06);
      g.lathe(
        0,
        0,
        [
          [0.05, 0.1],
          [0.15, 0.06],
          [0.17, 0],
        ],
        12,
      );
      g.mat(P, 0xfffaf0, 0.3, 0, 1);
      g.disc(0, 0.004, 0, 0.15, 12, -1);
      g.pop();
      g.mat(P, 0xe8eef0, 0.3);
      g.box(-0.42, 0.7, 0.34, 0.02, 0.72, 0.62);
      g.mat(M, STEEL, 0.25, 0.85);
      for (let i = 0; i < 5; i++) g.box(-0.38 + i * 0.07, 0.72, 0.4, -0.374 + i * 0.07, 0.728, 0.56);
      g.tube(
        [
          [-0.2, 0.1, 0.3],
          [-0.2, 0.7, 0.48],
        ],
        0.018,
        5,
      );
    },
    pleaf(g) {
      /* betel leaves in a wet stack */ for (let i = 0; i < 4; i++) {
        g.tint(1, 0.35, 0, 0.8 + i * 0.07);
        g.push();
        g.sub((i % 2) * 0.008, i * 0.006, 0, i * 0.5);
        g.sheet(
          [
            [-0.055, 0.004],
            [-0.035, 0.04],
            [0, 0.048],
            [0.03, 0.032],
            [0.062, 0.002],
          ]
            .map(([z, w]) => [-1, 0, 1].map(c => [c * w, 0.004 + c * c * 0.01 + z * z * 1.5, z]))
            .reverse(),
        );
        g.pop();
      }
    },
    stin(g) {
      /* the paanwala's little brass boxes */ for (let i = 0; i < 6; i++) {
        const x = ((i % 3) - 1) * 0.078,
          z = ((i / 3) | 0) * 0.078 - 0.039;
        g.mat(M, 0xd8b45a, 0.28, 0.85);
        g.lathe(
          x,
          z,
          [
            [0.034, 0],
            [0.036, 0.05],
          ],
          9,
        );
        g.mat(P, [0xf4f0e4, 0x8a2a1c, 0xc8963c, 0x5a7a3a, 0xc81c5a, 0x6a4a2a][i], 0.6);
        g.disc(x, 0.044, z, 0.035, 9);
      }
    },
    spool(g) {
      g.tint(1, 0.6);
      g.lathe(
        0,
        0,
        [
          [0.012, 0],
          [0.018, 0.006],
          [0.013, 0.062],
          [0.01, 0.066],
        ],
        7,
      );
    },
    sausg(g) {
      g.tint(1, 0.5);
      g.tube(
        [
          [0, 0, 0],
          [0, -0.12, 0.01],
          [0.004, -0.26, 0],
        ],
        0.01,
        5,
      );
    },
    tawa(g) {
      g.mat(M, 0x2c2c2e, 0.55, 0.5);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.01],
          [0.42, 0.014],
          [0.5, 0.04],
          [0.5, 0.055],
          [0.44, 0.03],
        ],
        18,
      );
      g.tint(1, 0.6);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.26;
        g.lathe(
          Math.sin(a) * 0.25,
          Math.cos(a) * 0.25,
          [
            [0.09, 0.018],
            [0.1, 0.05],
            [0.08, 0.085],
            [0.001, 0.09],
          ],
          7,
          0,
          TAU,
          false,
        );
      }
    },
    oilk(g) {
      /* a big pan of hot oil with things frying in it */ GP.kadhai(g);
      g.mat(P, 0xc88a24, 0.06);
      g.disc(0, 0.25, 0, 0.455, 14);
      g.tint(1, 0.6);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          r = Math.sqrt(i / 9) * 0.34;
        g.dome(Math.sin(a) * r, 0.245, Math.cos(a) * r, 0.085, 0.06, 6, 2);
      }
    },
  });
}
/* ---------- a thing ready to be copied: flat arrays ---------- */
function skProto(k) {
  let q = GPC[k];
  if (q) return q;
  const g = new SKB(400),
    dish = k.startsWith('w:') ? k.slice(2) : '' /* a dish of the bazaar's own list (18d), also when a thing of the same name lives here */,
    f = dish ? 0 : GP[k];
  if (f) f(g);
  else if (typeof WARE !== 'undefined' && WARE[dish || k]) WARE[dish || k](g);
  else return null;
  const nv = g.v,
    ni = g.ix.n,
    c = new Uint8Array(nv * 4),
    a = g.c.a;
  for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) c[i * 4 + j] = clamp(Math.sqrt(a[i * 3 + j]) * 200, 0, 255);
  const p = g.p.a.slice(0, nv * 3);
  let x0 = 9,
    y0 = 9,
    z0 = 9,
    x1 = -9,
    y1 = -9,
    z1 = -9;
  for (let i = 0; i < nv * 3; i += 3) {
    x0 = Math.min(x0, p[i]);
    x1 = Math.max(x1, p[i]);
    y0 = Math.min(y0, p[i + 1]);
    y1 = Math.max(y1, p[i + 1]);
    z0 = Math.min(z0, p[i + 2]);
    z1 = Math.max(z1, p[i + 2]);
  }
  return (GPC[k] = {
    k,
    nv,
    ni,
    p,
    n: g.nr.a.slice(0, nv * 4),
    u: g.uv.a.slice(0, nv * 2),
    c,
    s: g.s.a.slice(0, nv * 4),
    i: Uint16Array.from(g.ix.a.subarray(0, ni)),
    b: [x0, y0, z0, x1, y1, z1],
  });
}
/* colours as the kit keeps them (square root of linear light, 200 = full, so there is room for a little more than white) */
const TC = {},
  tcol = h => TC[h] || (TC[h] = srgb(h).map(v => Math.sqrt(v)));
/* ---------- the buffers of one room, and the hand that sets things out in them ---------- */
class RoomBuf {
  constructor(NV, NI) {
    this.NV = NV;
    this.NI = NI;
    this.p = new Float32Array(NV * 3);
    this.n = new Int8Array(NV * 4);
    this.u = new Float32Array(NV * 2);
    this.c = new Uint8Array(NV * 4);
    this.s = new Uint8Array(NV * 4);
    this.l = new Uint8Array(NV * 4);
    this.i = NV > 65535 ? new Uint32Array(NI) : new Uint16Array(NI);
    this.want = new Set();
    this.reset();
  }
  reset() {
    this.nv = this.ni = 0;
    this.want.clear();
    this.full = false;
    this.frame(0, 0, 0, 0);
    this.shade();
  }
  get used() {
    return Math.max(this.nv / this.NV, this.ni / this.NI);
  }
  /* where the next things go: a corner of the room, turned */
  frame(x, y, z, yaw) {
    this.ox = x;
    this.oy = y;
    this.oz = z;
    this.cs = Math.cos(yaw);
    this.sn = Math.sin(yaw);
    this.yaw = yaw;
    return this;
  }
  /* how dark it is there: a at the height y0, b at y1; and darker by k for every d metres behind the front edge zf */
  shade(a = 1, b = 1, y0 = 0, y1 = 1, zf = 0, d = 1, k = 0, glow = 0) {
    this.sa = a;
    this.sb = b;
    this.y0 = y0;
    this.y1 = y1;
    this.zf = zf;
    this.sd = d;
    this.sk = k;
    this.gl = glow;
    return this;
  }
  /* o: cell (print), t1, t2 (colours), sx sy sz (size), yaw, tilt (leaning back), roll, sp (turning with fan 1 or 2), b (brightness) */
  put(P, x, y, z, o = {}) {
    if (typeof P === 'string') P = skProto(P);
    if (!P) {
      this.miss = (this.miss || 0) + 1;
      return null;
    }
    if (this.nv + P.nv > this.NV || this.ni + P.ni > this.NI) {
      this.full = true;
      return null;
    }
    const nv0 = this.nv,
      ni0 = this.ni,
      sx = o.sx ?? o.s ?? 1,
      sy = o.sy ?? o.s ?? 1,
      sz = o.sz ?? o.s ?? 1,
      yw = o.yaw || 0,
      ca = Math.cos(yw),
      sa = Math.sin(yw),
      ti = o.tilt || 0,
      ct = Math.cos(ti),
      st = Math.sin(ti),
      ro = o.roll || 0,
      cr = Math.cos(ro),
      sr = Math.sin(ro),
      CS = this.cs,
      SN = this.sn,
      cl = o.cell,
      c2 = o.cell2,
      t1 = o.t1,
      t2 = o.t2,
      h = 1 / Math.max(0.001, this.y1 - this.y0),
      br = (o.b ?? 1) * 1.275,
      G = this.gl * 255,
      sp = o.sp || 0;
    if (cl) this.want.add(cl);
    if (c2) this.want.add(c2);
    const A = P.p,
      N = P.n,
      U = P.u,
      C = P.c,
      S = P.s,
      p = this.p,
      n = this.n,
      u = this.u,
      c = this.c,
      s = this.s,
      l = this.l;
    for (let i = 0, a = 0, b = 0, d = nv0 * 3, e = nv0 * 4, f = nv0 * 2; i < P.nv; i++, a += 3, b += 4, d += 3, e += 4, f += 2) {
      let X = A[a] * sx,
        Y = A[a + 1] * sy,
        Z = A[a + 2] * sz,
        nx = N[b],
        ny = N[b + 1],
        nz = N[b + 2],
        q;
      if (ro) {
        q = X * cr - Y * sr;
        Y = X * sr + Y * cr;
        X = q;
        q = nx * cr - ny * sr;
        ny = nx * sr + ny * cr;
        nx = q;
      }
      if (ti) {
        q = Y * ct - Z * st;
        Z = Y * st + Z * ct;
        Y = q;
        q = ny * ct - nz * st;
        nz = ny * st + nz * ct;
        ny = q;
      }
      const x1 = x + X * ca + Z * sa,
        y1 = y + Y,
        z1 = z - X * sa + Z * ca,
        n1 = nx * ca + nz * sa,
        n3 = -nx * sa + nz * ca;
      p[d] = this.ox + x1 * CS + z1 * SN;
      p[d + 1] = this.oy + y1;
      p[d + 2] = this.oz - x1 * SN + z1 * CS;
      n[e] = n1 * CS + n3 * SN;
      n[e + 1] = ny;
      n[e + 2] = -n1 * SN + n3 * CS;
      const fl = N[b + 3];
      let r = C[b],
        g = C[b + 1],
        B = C[b + 2],
        ly = S[b],
        uu = U[(a / 3) * 2],
        vv = U[(a / 3) * 2 + 1];
      if (fl) {
        if (fl === 1) {
          if (cl) {
            uu = cl.u0 + (cl.u1 - cl.u0) * uu;
            vv = cl.v0 + (cl.v1 - cl.v0) * vv;
            ly = 64 + cl.l;
          } else ly = 0;
          if (t1) {
            r *= t1[0];
            g *= t1[1];
            B *= t1[2];
          }
        } else if (fl === 4) {
          if (cl) ly = 64 + cl.l;
          else ly = 0;
          if (t1) {
            r *= t1[0];
            g *= t1[1];
            B *= t1[2];
          }
        } else if (fl === 5) {
          if (c2) {
            /* one strip of the sheet of borders */ uu = uu * 1.0;
            vv = (o.bk + 0.98 - vv * 0.96) / 8;
            ly = 64 + c2.l;
          } else ly = 0;
          if (t2) {
            r *= t2[0];
            g *= t2[1];
            B *= t2[2];
          }
        } else if (fl === 6) {
          /* a screen: which picture it starts with */ uu = uu + (o.scr || 0) * 2;
        } else {
          const t = fl === 2 ? t1 : t2;
          if (t) {
            r *= t[0];
            g *= t[1];
            B *= t[2];
          }
        }
      }
      u[f] = uu;
      u[f + 1] = vv;
      c[e] = Math.min(255, r);
      c[e + 1] = Math.min(255, g);
      c[e + 2] = Math.min(255, B);
      c[e + 3] = 255;
      s[e] = ly;
      s[e + 1] = S[b + 1];
      s[e + 2] = S[b + 2];
      s[e + 3] = S[b + 3];
      q = (y1 - this.y0) * h;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      let ao = this.sa + (this.sb - this.sa) * q;
      if (this.sk) {
        q = (this.zf - z1) / this.sd;
        ao *= 1 - this.sk * (q < 0 ? 0 : q > 1 ? 1 : q);
      }
      l[e] = Math.max(0, Math.min(255, ao * 255));
      l[e + 1] = Math.min(255, br * 200);
      l[e + 2] = G;
      l[e + 3] = sp;
    }
    const I = P.i,
      D = this.i;
    for (let k = 0; k < P.ni; k++) D[ni0 + k] = I[k] + nv0;
    this.nv += P.nv;
    this.ni += P.ni;
    return (this.last = { v0: nv0, v1: this.nv, i0: ni0, i1: this.ni });
  }
  /* what was built by hand (walls, shelves) goes in as it is. ao(x, y, z, nx, ny, nz) gives its own shade */
  add(g, ao) {
    const nv = g.v,
      ni = g.ix.n;
    if (this.nv + nv > this.NV || this.ni + ni > this.NI) {
      this.full = true;
      return null;
    }
    const v0 = this.nv,
      i0 = this.ni,
      p = g.p.a,
      n = g.nr.a,
      c = g.c.a;
    this.p.set(p.subarray(0, nv * 3), v0 * 3);
    this.u.set(g.uv.a.subarray(0, nv * 2), v0 * 2);
    this.s.set(g.s.a.subarray(0, nv * 4), v0 * 4);
    for (let i = 0; i < nv; i++) {
      const e = (v0 + i) * 4,
        a = i * 4,
        b = i * 3;
      this.n[e] = n[a];
      this.n[e + 1] = n[a + 1];
      this.n[e + 2] = n[a + 2];
      this.c[e] = Math.min(255, Math.sqrt(c[b]) * 200);
      this.c[e + 1] = Math.min(255, Math.sqrt(c[b + 1]) * 200);
      this.c[e + 2] = Math.min(255, Math.sqrt(c[b + 2]) * 200);
      this.c[e + 3] = 255;
      this.l[e] = ao ? Math.max(0, Math.min(255, ao(p[b], p[b + 1], p[b + 2], n[a] / 127, n[a + 1] / 127, n[a + 2] / 127) * 255)) : 255;
      this.l[e + 1] = 255;
      this.l[e + 2] = 0;
      this.l[e + 3] = n[a + 3] > 9 ? n[a + 3] - 9 : 0;
    }
    const I = g.ix.a,
      D = this.i;
    for (let k = 0; k < ni; k++) D[i0 + k] = I[k] + v0;
    this.nv += nv;
    this.ni += ni;
    if (g.want) for (const w of g.want) this.want.add(w);
    return (this.last = { v0, v1: this.nv, i0, i1: this.ni });
  }
}
