/* ============================================================
   14l  THE COACH: one suburban coach modelled inside and out, 20.6 m from coupler to coupler. Cab, motor and trailer coaches are the same mesh:
        parts that only some of them have carry a mask and fold away in the shader. So a whole train of twelve is one draw per level of detail
        local axes: x to the left of travel away from the terminus, y up from the rail head, z along the coach (cab at +z)
   ============================================================ */
/* masks: which coaches show a part. The instance carries the same bits */
const CO = { CAB: 1, MOT: 2, TRL: 4, LAD: 8, FST: 16, DIV: 32, GEN: 64, eLAD: 128, eFST: 256, eGEN: 512 },
  NOCAB = CO.MOT | CO.TRL; /* e..: the same class, only where the coach has its last bay (no cab) */
const coachBits = (t, c) => {
  const b = { C: CO.CAB, M: CO.MOT, T: CO.TRL }[t],
    k = { L: CO.LAD, F: CO.FST, D: CO.DIV }[c] || CO.GEN;
  return b | k | (t === 'C' ? 0 : c === 'L' ? CO.eLAD : c === 'F' ? CO.eFST : CO.eGEN);
};
/* what a vertex does: 0 nothing, 1 wheel, 2 fan, 3 hanging strap, 4 lower arm of the pantograph, 5 upper arm, 6 its head, 7 lamp, 9 lit board */
const FY = 1.14,
  BW = 1.62,
  IW = 1.54,
  HL = 10,
  CEIL = 3.32,
  DW = 0.64,
  DTOP = 3.02,
  WY0 = 1.92,
  WY1 = 2.72,
  PIV = 7.15,
  WR = 0.476,
  AXL = 1.45,
  PANZ = 5.6,
  PANY = 3.86,
  PANL = 1.36;
/* outside of the body from the sill over the roof: [y, half width] */
const BODYP = [
  [0.98, 1.6],
  [1.14, 1.62],
  [1.62, 1.62],
  [1.7, 1.62],
  [2.9, 1.62],
  [3.02, 1.612],
  [3.14, 1.585],
  [3.3, 1.5],
  [3.45, 1.36],
  [3.58, 1.12],
  [3.69, 0.78],
  [3.765, 0.4],
  [3.79, 0],
];
const bodyX = y => {
  let i = 1;
  while (i < BODYP.length - 1 && y > BODYP[i][0]) i++;
  const a = BODYP[i - 1],
    b = BODYP[i];
  return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1));
};
/* the cab's face: how far forward the skin is at x, y */
const faceZ = (x, y) => HL - 0.46 * smooth(1.86, 3.6, y) - 0.3 * Math.pow(clamp((Math.abs(x) - 0.95) / 0.67, 0, 1), 2) - 0.05 * x * x;
/* openings in a side: [z0, z1, y0, y1, kind] */
const SECT = [
    [-10 + 0.1, -7.45 - DW],
    [-7.45 + DW, -2.5 - DW],
    [-2.5 + DW, 2.5 - DW],
    [2.5 + DW, 7.45 - DW],
    [7.45 + DW, 10 - 0.1],
  ],
  WINS = SECT.map(([a, b], i) => {
    const n = i % 4 ? 3 : 1,
      w = 0.92,
      g = 0.13,
      m = (a + b) / 2,
      t = n * w + (n - 1) * g;
    return Array.from({ length: n }, (_, j) => [m - t / 2 + j * (w + g), m - t / 2 + j * (w + g) + w]);
  });
/* seats: benches for three on both sides of the aisle, back to back between the doors. [z of the backrest, faces +1 or -1] */
const BENCH = [];
SECT.forEach(([a, b], i) => {
  const l = b - a,
    back = 0.05;
  if (i % 4) BENCH.push([a + 0.125, 1], [(a + b) / 2 - 0.012, -1], [(a + b) / 2 + 0.012, 1], [b - 0.125, -1]);
  else if (i) BENCH.push([a + 0.125, 1], [b - 0.05, -1]);
  else BENCH.push([a + 0.05, 1], [b - 0.125, -1]);
});
const SEATX = [0.66, 1.0, 1.34],
  AISLE = 0.47,
  STRX = 0.43,
  STRY = 3.1;
class TrainB extends RailB {
  constructor(n) {
    super(n);
    this.mv = new Buf(Float32Array, n * 4);
    this.mk = this.ma = this.mb = this.mm = this.lv = this.cb = 0;
  }
  move(k = 0, a = 0, b = 0) {
    this.mk = k;
    this.ma = a;
    this.mb = b;
    return this;
  }
  only(m = 0) {
    this.mm = m;
    return this;
  }
  inside(k = 0) {
    this.cb = k;
    return this;
  }
  /* paint of the livery: 1 body, 2 band, 3 line, 4 roof; k = shade */
  liv(i, k = 1, rough = 0.34, layer = RK.paint) {
    this.mat(layer, [k, k, k], rough);
    this.lv = i;
    return this;
  }
  mat(...a) {
    this.lv = 0;
    return super.mat(...a);
  }
  vert(x, y, z, nx, ny, nz, u, v) {
    this.mv.p4(this.mk + 16 * this.lv, this.ma, this.mb, this.mm + 1024 * Math.round(clamp(this.cb, 0, 1) * 31));
    return super.vert(x, y, z, nx, ny, nz, u, v);
  }
  geo() {
    const g = super.geo();
    g.setAttribute('aMv', new THREE.BufferAttribute(this.mv.out(), 4));
    return g;
  }
}
/* ---------- walls with openings ----------
   ys: heights where the paint changes. holes: [z0, z1, y0, y1]. X(y): where the skin is. sd: which side. pick(y): material. cut(y): the end of the skin at +z */
function skin(g, sd, z0, z1, ys, holes, X, out, pick, cut, shade) {
  const Z = new Set([z0, z1]),
    Y = new Set(ys);
  for (const h of holes) {
    Z.add(clamp(h[0], z0, z1));
    Z.add(clamp(h[1], z0, z1));
    Y.add(h[2]);
    Y.add(h[3]);
  }
  const zs = [...Z].sort((a, b) => a - b),
    yl = [...Y].filter(y => y >= ys[0] - 1e-6 && y <= ys[ys.length - 1] + 1e-6).sort((a, b) => a - b),
    f = sd > 0 === out;
  for (let j = 0; j < yl.length - 1; j++) {
    const a = yl[j],
      b = yl[j + 1],
      m = (a + b) / 2;
    let s = null;
    const put = e => {
      if (s === null) return;
      pick(m);
      const ea = e === z1 && cut ? cut(a) : e,
        eb = e === z1 && cut ? cut(b) : e,
        xa = X(a) * sd,
        xb = X(b) * sd,
        P = [
          [xa, a, ea],
          [xa, a, s],
          [xb, b, s],
          [xb, b, eb],
        ];
      const A = shade ? [shade(a), shade(a), shade(b), shade(b)] : null;
      if (f) g.quadA(P[0], P[1], P[2], P[3], A || [g.ao, g.ao, g.ao, g.ao]);
      else g.quadA(P[1], P[0], P[3], P[2], A ? [A[1], A[0], A[3], A[2]] : [g.ao, g.ao, g.ao, g.ao]);
      s = null;
    };
    for (let i = 0; i < zs.length - 1; i++) {
      const mz = (zs[i] + zs[i + 1]) / 2,
        hole = holes.some(h => mz > h[0] && mz < h[1] && m > h[2] && m < h[3]);
      if (hole) put(zs[i]);
      else if (s === null) s = zs[i];
    }
    put(z1);
  }
}
/* the thickness of the wall round an opening. skip: 'd' no sill */
function reveal(g, sd, h, x0, x1, skip = '') {
  const [a, b, c, d] = h,
    X = v => v * sd,
    q = (...P) => (sd > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]));
  q([X(x0), c, a], [X(x1), c, a], [X(x1), d, a], [X(x0), d, a]);
  q([X(x1), c, b], [X(x0), c, b], [X(x0), d, b], [X(x1), d, b]);
  if (!skip.includes('d')) q([X(x0), c, b], [X(x1), c, b], [X(x1), c, a], [X(x0), c, a]);
  q([X(x0), d, a], [X(x1), d, a], [X(x1), d, b], [X(x0), d, b]);
}
/* a rod along z or any two points */
const rod = (g, a, b, r = 0.016, n = 6) => g.tube([a, b], r, n);
/* ---------- running gear ---------- */
function bogie(g, z, q, motor) {
  const IR = [RK.rust, 0x5c5049, 0.6],
    FR = [RK.paint, 0x2b2e30, 0.7, 0.2],
    ST = [RK.polish, 0xb9b4ac, 0.4, 0.9];
  g.inside(0);
  if (q > 1) {
    g.mat(RK.plain, 0x1c1a19, 0.8);
    g.ao = 0.5;
    g.box(-1.22, 0.16, z - 2.0, 1.22, 0.92, z + 2.0, 't');
    g.ao = 1;
    return;
  }
  for (const e of [-AXL, AXL]) {
    const az = z + e;
    g.move(1, WR, az);
    for (const s of [-1, 1]) {
      /* wheel: tread, flange, dished disc */ const w = s * 0.872,
        n = q ? 14 : 26,
        R = [
          [WR - 0.1, w + s * 0.062],
          [WR - 0.012, w + s * 0.064],
          [WR, w + s * 0.052],
          [WR + 0.004, w - s * 0.03],
          [WR + 0.03, w - s * 0.04],
          [WR + 0.03, w - s * 0.062],
          [WR - 0.055, w - s * 0.064],
        ],
        D = [
          [0.1, w + s * 0.055],
          [0.17, w + s * 0.036],
          [WR - 0.13, w + s * 0.01],
          [WR - 0.1, w + s * 0.062],
        ];
      const ring = (P, out) => {
        for (let i = 0; i < P.length - 1; i++) {
          const b = g.v;
          let na = P[i + 1][0] - P[i][0],
            nr = -(P[i + 1][1] - P[i][1]);
          const l = hyp(na, nr) || 1;
          na /= l;
          nr /= l;
          for (let j = 0; j <= n; j++) {
            const a = (j / n) * TAU,
              c = Math.cos(a),
              d = Math.sin(a);
            for (const k of [i, i + 1])
              g.vert(P[k][1], WR + P[k][0] * c, az + P[k][0] * d, na * s, nr * c * s, nr * d * s, a * 0.4, k * 0.1);
          }
          for (let j = 0; j < n; j++) {
            const k = b + j * 2;
            s > 0 === out > 0 ? (g.tri(k, k + 1, k + 3), g.tri(k, k + 3, k + 2)) : (g.tri(k, k + 3, k + 1), g.tri(k, k + 2, k + 3));
          }
        }
      };
      g.mat(...ST);
      ring(R.slice(2, 4), 1);
      g.mat(...IR);
      ring(R.slice(0, 3), 1);
      ring(R.slice(3), 1);
      ring(D, 1);
      if (!q) {
        /* holes in the disc make the turning visible */ g.mat(RK.plain, 0x080808, 0.9);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU,
            c = Math.cos(a),
            d = Math.sin(a),
            b = g.v,
            x = w + s * 0.0225,
            r = 0.235;
          g.vert(x, WR + r * c, az + r * d, s, 0, 0, 0, 0);
          for (let m = 0; m <= 8; m++) {
            const t = (m / 8) * TAU;
            g.vert(x, WR + r * c + 0.042 * Math.cos(t), az + r * d + 0.042 * Math.sin(t), s, 0, 0, 0, 0);
          }
          for (let m = 0; m < 8; m++) s > 0 ? g.tri(b, b + 1 + m, b + 2 + m) : g.tri(b, b + 2 + m, b + 1 + m);
        }
        g.mat(RK.paint, 0xe9e4d2, 0.5);
        const c = 1,
          b = g.v;
        g.quad(
          [w + s * 0.063, WR + 0.3, az - s * 0.03 * -1],
          [w + s * 0.063, WR + 0.3, az - s * 0.03],
          [w + s * 0.063, WR + 0.36, az - s * 0.03],
          [w + s * 0.063, WR + 0.36, az + s * 0.03],
        );
      }
    }
    g.mat(...IR);
    if (!q) {
      const b = g.v,
        n = 8;
      for (const x of [-0.8, 0.8])
        for (let j = 0; j <= n; j++) {
          const a = (j / n) * TAU;
          g.vert(x, WR + 0.085 * Math.cos(a), az + 0.085 * Math.sin(a), 0, Math.cos(a), Math.sin(a), x, a);
        }
      for (let j = 0; j < n; j++) {
        g.tri(b + j, b + j + 1, b + n + 2 + j);
        g.tri(b + n + 1 + j, b + j, b + n + 2 + j);
      }
    }
    g.move();
    for (const s of [-1, 1]) {
      /* axle box, coil springs, stop */ const x = s * 1.1;
      g.mat(...IR);
      if (q) {
        g.bx(x, WR - 0.15, az, 0.2, 0.3, 0.32);
        continue;
      }
      g.bev(x - 0.11, WR - 0.15, az - 0.15, x + 0.11, WR + 0.13, az + 0.15, 0.03);
      g.mat(RK.paint, 0xd8a91c, 0.5);
      g.push();
      g.mtx(new M4().makeRotationZ((-s * PI) / 2).setPosition(x + s * 0.11, WR, az));
      g.lathe(
        0,
        0,
        [
          [0.095, 0],
          [0.09, 0.03],
          [0.03, 0.045],
          [0.001, 0.045],
        ],
        10,
      );
      g.mtx(null);
      g.pop();
      g.mat(RK.paint, 0x1e2122, 0.5);
      for (const d of [-0.26, 0.26]) {
        for (let k = 0; k < 5; k++)
          g.lathe(
            x,
            az + d,
            [
              [0.055, 0.5 + k * 0.052],
              [0.082, 0.515 + k * 0.052],
              [0.082, 0.53 + k * 0.052],
              [0.055, 0.545 + k * 0.052],
            ],
            8,
          );
      }
    }
  }
  /* side frames, dipping between the axles; cross beam, air bags, dampers, brake gear */
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? 1.02 : -1.2,
      x1 = s > 0 ? 1.2 : -1.02;
    g.mat(...FR);
    const P = [
      [-1.95, 0.74, 0.86],
      [-1.05, 0.74, 0.9],
      [-0.62, 0.5, 0.74],
      [0.62, 0.5, 0.74],
      [1.05, 0.74, 0.9],
      [1.95, 0.74, 0.86],
    ];
    for (let i = 0; i < P.length - 1; i++) {
      const [a, l0, h0] = P[i],
        [b, l1, h1] = P[i + 1],
        X = s > 0 ? x1 : x0,
        Y = s > 0 ? x0 : x1,
        za = z + a,
        zb = z + b;
      const o = [
          [X, l0, za],
          [X, l1, zb],
          [X, h1, zb],
          [X, h0, za],
        ],
        w = [
          [Y, l0, za],
          [Y, l1, zb],
          [Y, h1, zb],
          [Y, h0, za],
        ];
      g.ao = 0.85;
      s > 0 ? g.quad(o[1], o[0], o[3], o[2]) : g.quad(o[0], o[1], o[2], o[3]);
      g.ao = 0.5;
      s > 0 ? g.quad(w[0], w[1], w[2], w[3]) : g.quad(w[1], w[0], w[3], w[2]);
      const up = [o[3], o[2], w[2], w[3]],
        dn = [o[1], o[0], w[0], w[1]];
      g.ao = 0.9;
      s > 0 ? g.quad(up[1], up[0], up[3], up[2]) : g.quad(...up);
      g.ao = 0.4;
      s > 0 ? g.quad(dn[1], dn[0], dn[3], dn[2]) : g.quad(...dn);
      g.ao = 1;
    }
    if (q) continue;
    g.mat(RK.vinyl, 0x141414, 0.8);
    g.lathe(
      s * 1.05,
      z,
      [
        [0.2, 0.72],
        [0.25, 0.77],
        [0.21, 0.82],
        [0.25, 0.87],
        [0.2, 0.93],
      ],
      14,
    );
    g.mat(RK.polish, 0x8f959a, 0.4, 0.8);
    rod(g, [s * 1.24, 0.6, z - 0.55], [s * 1.24, 0.92, z - 0.2], 0.028);
    g.mat(RK.paint, 0xd8a91c, 0.5);
    rod(g, [s * 1.24, 0.6, z - 0.55], [s * 1.24, 0.76, z - 0.375], 0.04, 7);
    g.mat(...FR);
    for (const e of [-AXL + 0.52, AXL - 0.52]) {
      g.bx(s * 0.872, 0.36, z + e, 0.11, 0.26, 0.07);
      rod(g, [s * 0.872, 0.6, z + e], [s * 0.6, 0.66, z + e], 0.03, 5);
    }
    g.mat(RK.vinyl, 0x101010, 0.8);
    g.tube(
      [
        [s * 1.12, 0.7, z + 0.8],
        [s * 1.18, 0.52, z + 1.0],
        [s * 1.14, 0.6, z + 1.3],
      ],
      0.012,
      4,
    ); /* sand pipe and life guard at the outer end */
  }
  g.mat(...FR);
  g.ao = 0.5;
  g.box(-1.02, 0.5, z - 0.3, 1.02, 0.74, z + 0.3);
  if (!q)
    for (const e of [-1, 1]) {
      /* traction motors with their gear cases */ g.mat(RK.paint, 0x33383a, 0.6, 0.3);
      g.bev(-0.62, 0.22, z + e * 0.78 - 0.3, 0.42, 0.74, z + e * 0.78 + 0.3, 0.08);
      g.mat(...IR);
      g.bev(0.44, 0.18, z + e * 1.12 - 0.42, 0.66, 0.78, z + e * 1.12 + 0.42, 0.1);
    }
  g.ao = 1;
}
/* boxes slung under the floor between the bogies */
function underframe(g, q) {
  const B = (x0, y0, z0, x1, z1, c = 0x4a5052, lay = RK.paint) => {
      g.mat(lay, c, 0.6, 0.25);
      g.ao = 0.8;
      q ? g.box(x0, y0, z0, x1, 0.95, z1, 't') : g.bev(x0, y0, z0, x1, 0.95, z1, 0.02, 't');
      g.ao = 1;
    },
    DK = [RK.paint, 0x26292b, 0.7, 0.2];
  g.mat(...DK);
  g.ao = 0.45;
  g.quad([-1.58, 0.96, -HL + 0.1], [1.58, 0.96, -HL + 0.1], [1.58, 0.96, HL - 0.5], [-1.58, 0.96, HL - 0.5]);
  g.ao = 0.8;
  for (const s of [-1, 1]) g.box(s > 0 ? 1.34 : -1.46, 0.78, -HL + 0.25, s > 0 ? 1.46 : -1.34, 0.98, HL - 0.6, 't');
  g.ao = 1;
  if (q > 1) {
    g.mat(RK.plain, 0x2c2f31, 0.8);
    g.ao = 0.6;
    g.box(-1.3, 0.34, -4.6, 1.3, 0.95, 4.6, 't');
    g.ao = 1;
    return;
  }
  const face = (x, y0, z0, y1, z1) => {
    if (q) return;
    const s = Math.sign(x),
      X = x + s * 0.004,
      m = (z0 + z1) / 2;
    g.mat(RK.louvre, 0x5a6062, 0.6, 0.3);
    const Q = [
      [X, y0 + 0.06, m - 0.02],
      [X, y0 + 0.06, z0 + 0.06],
      [X, y1 - 0.08, z0 + 0.06],
      [X, y1 - 0.08, m - 0.02],
    ];
    s > 0 ? g.quad(...Q) : g.quad(Q[1], Q[0], Q[3], Q[2]);
    g.mat(RK.polish, 0x9aa0a4, 0.4, 0.8);
    for (const z of [m + 0.1, z1 - 0.12]) g.bx(X, (y0 + y1) / 2, z, 0.02, 0.09, 0.03);
  };
  /* motor coach: converter, transformer with cooling ribs, blower */ g.only(CO.MOT);
  B(-1.44, 0.3, -4.7, 1.44, -2.5);
  face(1.44, 0.3, -4.7, 0.95, -2.5);
  face(-1.44, 0.3, -4.7, 0.95, -2.5);
  B(-1.3, 0.22, -2.2, 1.3, 1.2, 0x5d6467);
  if (!q)
    for (let i = 0; i < 16; i++)
      for (const s of [-1, 1]) {
        g.mat(RK.paint, 0x5d6467, 0.6, 0.25);
        g.bx(s * 1.34, 0.3, -2.05 + i * 0.205, 0.1, 0.55, 0.02);
      }
  B(-1.4, 0.38, 1.6, 1.4, 3.0, 0x3f4547);
  face(1.4, 0.38, 1.6, 0.95, 3.0);
  face(-1.4, 0.38, 1.6, 0.95, 3.0);
  B(-1.2, 0.45, 3.4, 0.3, 4.6, 0x50585b);
  /* the others: batteries, compressor, air tanks */ g.only(CO.CAB | CO.TRL);
  B(-1.42, 0.42, -4.4, -0.3, -2.2, 0x586063);
  face(-1.42, 0.42, -4.4, 0.95, -2.2);
  B(0.35, 0.42, -4.2, 1.42, -2.8, 0x3c4244);
  face(1.42, 0.42, -4.2, 0.95, -2.8);
  B(-1.36, 0.36, 2.0, 1.36, 3.6, 0x474d50);
  face(1.36, 0.36, 2.0, 0.95, 3.6);
  face(-1.36, 0.36, 2.0, 0.95, 3.6);
  g.mat(RK.paint, 0x2f3436, 0.5, 0.3);
  for (const [x, z0, z1] of [
    [-0.75, -1.6, 1.4],
    [0.0, -1.9, 1.1],
    [0.75, -1.6, 1.4],
  ]) {
    if (q) {
      g.box(x - 0.2, 0.42, z0, x + 0.2, 0.84, z1);
      continue;
    }
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 0.64, z0));
    g.lathe(
      0,
      0,
      [
        [0.02, -0.06],
        [0.14, -0.04],
        [0.2, 0.04],
        [0.2, z1 - z0 - 0.04],
        [0.14, z1 - z0 + 0.04],
        [0.02, z1 - z0 + 0.06],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
    for (const z of [z0 + 0.4, z1 - 0.4]) g.bx(x, 0.62, z, 0.43, 0.34, 0.04);
  }
  g.only();
  if (!q) {
    g.mat(RK.vinyl, 0x151515, 0.8);
    for (const x of [-0.95, 0.92])
      g.tube(
        [
          [x, 0.88, -5.2],
          [x, 0.86, 5.2],
        ],
        0.025,
        5,
      );
    g.mat(RK.polish, 0x8c9296, 0.5, 0.7);
    g.tube(
      [
        [1.25, 0.9, -5.0],
        [1.25, 0.9, 5.0],
      ],
      0.018,
      5,
    );
  }
}
/* couplers, hoses, jumper cables between coaches */
function ends(g, q) {
  const z = -HL;
  if (q > 1) return;
  g.mat(RK.rust, 0x6b625c, 0.6);
  for (const [Z, d, m] of [
    [z, -1, 0],
    [HL, 1, NOCAB],
  ]) {
    g.only(m);
    g.ao = 0.7;
    g.box(-0.1, 0.72, Math.min(Z, Z + d * 0.32), 0.1, 0.94, Math.max(Z, Z + d * 0.32));
    g.box(-0.2, 0.66, Math.min(Z - d * 0.02, Z + d * 0.06), 0.2, 1.0, Math.max(Z - d * 0.02, Z + d * 0.06));
    if (q) continue;
    g.ao = 1;
    g.mat(RK.vinyl, 0x121212, 0.8);
    for (const x of [-0.62, -0.45, 0.45, 0.62])
      g.tube(
        [
          [x, 0.92, Z],
          [x * 1.02, 0.62, Z + d * 0.12],
          [x * 1.0, 0.52, Z + d * 0.3],
        ],
        0.022,
        5,
      );
    for (const x of [-1.05, 1.05])
      g.tube(
        [
          [x, 2.85, Z],
          [x, 2.6, Z + d * 0.16],
          [x, 2.5, Z + d * 0.3],
        ],
        0.028,
        5,
      );
    g.mat(RK.rust, 0x6b625c, 0.6);
  }
  g.only();
  g.ao = 1;
}
/* ---------- the shell ---------- */
const PAINTY = [0.98, 1.14, 1.62, 1.7, 2.9, 3.02, 3.14],
  livAt = g => y => (y < 1.14 ? g.liv(2, 0.55, 0.5) : y < 1.62 ? g.liv(2) : y < 1.7 ? g.liv(3) : y < 3.02 ? g.liv(1) : g.liv(2));
function shell(g, q) {
  const doors = DOORZ.map(z => [z - DW, z + DW, FY, DTOP]),
    wins = WINS.flat().map(w => [w[0], w[1], WY0, WY1]),
    pick = livAt(g),
    dark = q > 1;
  g.inside(0);
  const E0 = 7.45 + DW,
    common = h => h[1] < E0 + 0.01,
    all = doors.concat(wins);
  for (const sd of [-1, 1]) {
    if (dark) {
      /* from afar: the openings are dark, at night lit, panes in the same plane */ skin(
        g,
        sd,
        -HL,
        E0,
        PAINTY,
        all.filter(common),
        bodyX,
        true,
        pick,
      );
      for (const h of all.filter(common)) {
        g.mat(RK.plain, h[2] < 1.5 ? 0x4c4a45 : 0x3e4345, 0.5);
        g.inside(0.62);
        const x = bodyX((h[2] + h[3]) / 2) * sd,
          P = [
            [x, h[2], h[1]],
            [x, h[2], h[0]],
            [x, h[3], h[0]],
            [x, h[3], h[1]],
          ];
        sd > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]);
        g.inside(0);
      }
    } else skin(g, sd, -HL, E0, PAINTY, all.filter(common), bodyX, true, pick);
    /* the +z end: passengers' section or driver's cab */ const w = wins[wins.length - 1];
    g.only(NOCAB);
    skin(g, sd, E0, HL, PAINTY, [w], bodyX, true, pick);
    if (dark) {
      g.mat(RK.plain, 0x3e4345, 0.5);
      g.inside(0.62);
      const x = bodyX(2.3) * sd,
        P = [
          [x, w[2], w[1]],
          [x, w[2], w[0]],
          [x, w[3], w[0]],
          [x, w[3], w[1]],
        ];
      sd > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]);
      g.inside(0);
    }
    g.only(CO.CAB);
    const cw = [9.02, 9.4, 2.02, 2.74];
    skin(g, sd, E0, 99, PAINTY, q ? [] : [cw], bodyX, true, pick, y => faceZ(bodyX(y), y));
    g.only();
  }
  /* roof */ const R = BODYP.slice(6),
    n = R.length,
    ring = R.map(([y, x]) => [x, y]).concat(
      R.slice(0, -1)
        .reverse()
        .map(([y, x]) => [-x, y]),
    ),
    step = dark ? 2 : 1;
  g.liv(4, 1, 0.55, dark ? RK.paint : RK.paint);
  const strip = (z0, zf) => {
    for (let i = 0; i < ring.length - 1; i += step) {
      const a = ring[i],
        b = ring[Math.min(ring.length - 1, i + step)];
      const A = [a[0], a[1], zf(a[0], a[1])],
        B = [a[0], a[1], z0],
        C = [b[0], b[1], z0],
        D = [b[0], b[1], zf(b[0], b[1])];
      g.quad(A, B, C, D);
    }
  };
  g.only(NOCAB);
  strip(-HL, () => HL);
  g.only(CO.CAB);
  strip(-HL, faceZ);
  g.only();
  /* the flat ends */ const end = (z, d) => {
    const P = BODYP.map(([y, x]) => [x, y]),
      pk = livAt(g);
    for (let i = 0; i < P.length - 1; i++) {
      const [x0, y0] = P[i],
        [x1, y1] = P[i + 1];
      if (y0 >= 3.0) g.liv(2, 0.8);
      else pk((y0 + y1) / 2);
      g.ao = 0.8;
      const A = [
        [-x0, y0, z],
        [x0, y0, z],
        [x1, y1, z],
        [-x1, y1, z],
      ];
      d > 0 ? g.quad(...A) : g.quad(A[1], A[0], A[3], A[2]);
    }
    g.ao = 1;
  };
  end(-HL, -1);
  g.only(NOCAB);
  end(HL, 1);
  g.only();
  face(g, q);
  if (dark) return;
  /* thickness of the wall, frames, bars */ const RV = [RK.inox, 0xc2c7ca, 0.5, 0.5];
  for (const sd of [-1, 1]) {
    for (const h of doors) {
      g.mat(...RV);
      g.ao = 0.85;
      reveal(g, sd, h, IW, BW, 'd');
      g.ao = 1;
      g.mat(RK.chequer, 0xc9ced1, 0.45, 0.7);
      const x0 = sd * (IW - 0.02),
        x1 = sd * (BW + 0.035);
      g.box(Math.min(x0, x1), FY - 0.035, h[0], Math.max(x0, x1), FY + 0.004, h[1], 'd');
      g.mat(RK.paint, 0xe0b01c, 0.5);
      g.box(
        Math.min(sd * (BW - 0.02), sd * (BW + 0.038)),
        FY - 0.03,
        h[0],
        Math.max(sd * (BW - 0.02), sd * (BW + 0.038)),
        FY + 0.007,
        h[1],
        'd',
      );
      if (q) continue;
      /* leaves stand open in their pockets, a hand's breadth showing */ for (const [z, d] of [
        [h[0], 1],
        [h[1], -1],
      ]) {
        g.mat(RK.inox, 0xdfe3e5, 0.35, 0.85);
        const a = Math.min(z, z + d * 0.075),
          b = Math.max(z, z + d * 0.075);
        g.box(sd > 0 ? 1.565 : -1.6, FY + 0.01, a, sd > 0 ? 1.6 : -1.565, DTOP - 0.02, b);
        g.mat(RK.vinyl, 0x111111, 0.8);
        g.box(sd > 0 ? 1.568 : -1.597, FY + 0.01, d > 0 ? b : a - 0.012, sd > 0 ? 1.597 : -1.568, DTOP - 0.02, d > 0 ? b + 0.012 : a);
        /* handrail outside the door */ g.mat(RK.polish, 0xd3d8da, 0.28, 0.95);
        const zz = z - d * 0.1,
          X = sd * (BW + 0.055);
        g.tube(
          [
            [sd * BW, 1.62, zz],
            [X, 1.66, zz],
            [X, 2.66, zz],
            [sd * BW, 2.7, zz],
          ],
          0.014,
          6,
        );
      }
      /* rain strip */ g.liv(2, 0.8);
      g.box(Math.min(sd * 1.605, sd * 1.65), DTOP + 0.015, h[0] - 0.06, Math.max(sd * 1.605, sd * 1.65), DTOP + 0.045, h[1] + 0.06);
    }
    wins.forEach((h, i) => {
      const last = i === wins.length - 1;
      g.only(last ? NOCAB : 0);
      g.mat(RK.paint, 0x33383b, 0.45, 0.3);
      reveal(g, sd, h, IW - 0.01, BW);
      if (q) return;
      const x = sd * BW,
        f = 0.035,
        X = (a, b) => [Math.min(sd * a, sd * b), Math.max(sd * a, sd * b)],
        [p, r] = X(BW - 0.004, BW + 0.012);
      g.mat(RK.inox, 0xb9bfc2, 0.4, 0.8);
      g.box(p, h[2] - f, h[0] - f, r, h[2], h[1] + f);
      g.box(p, h[3], h[0] - f, r, h[3] + f, h[1] + f);
      g.box(p, h[2], h[0] - f, r, h[3], h[0], 'td');
      g.box(p, h[2], h[1], r, h[3], h[1] + f, 'td');
      g.mat(RK.polish, 0x9da3a6, 0.35, 0.9);
      for (let k = 1; k < 6; k++) {
        const y = lerp(h[2], h[3], k / 6);
        rod(g, [sd * (BW - 0.012), y, h[0]], [sd * (BW - 0.012), y, h[1]], 0.0065, 4);
      }
      rod(g, [sd * (BW - 0.012), h[2], (h[0] + h[1]) / 2], [sd * (BW - 0.012), h[3], (h[0] + h[1]) / 2], 0.008, 4);
    });
    g.only();
    if (q) continue;
    /* pressed ribs along the lower panels, where no door is */ for (const [a, b] of SECT)
      for (const y of [1.24, 1.34, 1.44, 1.54]) {
        g.liv(2);
        const m = b > 9 ? NOCAB : 0;
        g.only(m);
        const x = sd * BW,
          X = sd * (BW + 0.009),
          A = [
            [x, y - 0.018, b - 0.04],
            [x, y - 0.018, a + 0.04],
            [X, y - 0.006, a + 0.05],
            [X, y - 0.006, b - 0.05],
          ],
          B = [
            [X, y - 0.006, b - 0.05],
            [X, y - 0.006, a + 0.05],
            [X, y + 0.006, a + 0.05],
            [X, y + 0.006, b - 0.05],
          ],
          C = [
            [X, y + 0.006, b - 0.05],
            [X, y + 0.006, a + 0.05],
            [x, y + 0.018, a + 0.04],
            [x, y + 0.018, b - 0.04],
          ];
        for (const Q of [A, B, C]) sd > 0 ? g.quad(...Q) : g.quad(Q[1], Q[0], Q[3], Q[2]);
      }
    g.only();
    /* who may ride where: striped plates beside the doors and over them */ for (const [c, m] of [
      ['ladies', CO.LAD],
      ['first', CO.FST],
      ['divy', CO.DIV],
    ]) {
      g.only(m);
      for (const z of DOORZ) {
        for (const d of [-1, 1]) {
          const zz = z + d * 1.14;
          if (Math.abs(zz) > 8) continue;
          g.sign(sd * (BW + 0.0115), 1.385, zz, 0, -sd, 0.42, 0.195, RC_[c]);
        }
        g.sign(sd * 1.616, 3.075, z, 0, -sd, 0.3, 0.05, RC_[c]);
      }
    }
    g.only();
    /* number and company on the waist */ g.sign(sd * (BW + 0.002), 2.862, -4.98, 0, -sd, 0.54, 0.06, RC_.brand);
    g.sign(sd * (BW + 0.002), 2.862, 4.98, 0, -sd, 0.54, 0.06, RC_.brand);
    g.mat(RK.paint, 0x17191b, 0.5);
    for (let i = 0; i < 5; i++) {
      const z = sd * (-0.42 + i * 0.09);
      g.bx(sd * (BW + 0.002), 2.77, z, 0.003, 0.065, 0.012 + 0.03 * (i % 3 ? 1 : 0));
    }
    /* rungs under the end doors for the staff */ g.mat(RK.polish, 0x9da3a6, 0.4, 0.8);
    for (const z of [DOORZ[0]])
      for (const y of [0.42, 0.72])
        g.tube(
          [
            [sd * 1.4, y + 0.22, z - 0.22],
            [sd * 1.56, y, z - 0.2],
            [sd * 1.56, y, z + 0.2],
            [sd * 1.4, y + 0.22, z + 0.22],
          ],
          0.013,
          5,
        );
  }
  /* louvred machine room instead of the last window in the motor coach */ g.only(CO.MOT);
  for (const sd of [-1, 1]) {
    const w = wins[wins.length - 1];
    g.mat(RK.louvre, 0xc9c3b2, 0.5, 0.1);
    const x = sd * (BW + 0.014),
      P = [
        [x, WY0 - 0.5, w[1] + 0.28],
        [x, WY0 - 0.5, w[0] - 0.28],
        [x, WY1 + 0.06, w[0] - 0.28],
        [x, WY1 + 0.06, w[1] + 0.28],
      ];
    sd > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]);
  }
  g.only();
  roofGear(g, q);
  if (!q) {
    /* ladder and lamp on the blind end */ g.mat(RK.polish, 0x8c9296, 0.5, 0.7);
    for (const x of [0.74, 1.1]) rod(g, [x, 1.1, -HL - 0.05], [x, 3.35, -HL - 0.05], 0.014);
    for (let i = 0; i < 8; i++) rod(g, [0.74, 1.25 + i * 0.28, -HL - 0.05], [1.1, 1.25 + i * 0.28, -HL - 0.05], 0.011, 5);
  }
}
function roofGear(g, q) {
  const top = x => {
    const y = BODYP.slice(6)
      .map(([a, b]) => [b, a])
      .reverse();
    let i = 1;
    while (i < y.length - 1 && x > y[i][0]) i++;
    return lerp(y[i - 1][1], y[i][1], clamp((x - y[i - 1][0]) / (y[i][0] - y[i - 1][0]), 0, 1));
  };
  /* ventilators in two rows */ for (let i = 0; i < 8; i++) {
    const z = -8.6 + i * 2.25;
    for (const s of [-1, 1]) {
      const x = s * 0.82;
      if (z > 3.6) g.only((NOCAB & ~CO.MOT) | (z < 7.4 ? CO.CAB : 0));
      else g.only();
      g.liv(4, 0.82, 0.6);
      const y = top(0.82) - 0.05;
      if (q) {
        g.bx(x, y, z, 0.34, 0.15, 0.62, 'd');
        continue;
      }
      g.bev(x - 0.17, y, z - 0.31, x + 0.17, y + 0.15, z + 0.31, 0.035, 'd');
      g.mat(RK.louvre, 0x5d6365, 0.7);
      for (const d of [-1, 1]) {
        const X = x + d * 0.173,
          P = [
            [X, y + 0.03, z + 0.26],
            [X, y + 0.03, z - 0.26],
            [X, y + 0.11, z - 0.26],
            [X, y + 0.11, z + 0.26],
          ];
        d > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]);
      }
    }
  }
  g.only();
  if (!q)
    for (const s of [-1, 1]) {
      g.liv(4, 0.75, 0.6);
      g.box(s > 0 ? 1.5 : -1.57, 3.275, -HL + 0.05, s > 0 ? 1.57 : -1.5, 3.3, HL - 0.75);
    }
  /* pantograph, its frame, insulators and the cable down into the coach */ const z0 = PANZ,
    y0 = PANY;
  g.only(CO.MOT);
  g.mat(RK.paint, 0x8a2f22, 0.5, 0.1);
  for (const x of [-0.55, 0.55])
    for (const d of [-0.72, 0.72]) {
      const y = top(0.55) - 0.02;
      if (q) g.bx(x, y, z0 + d, 0.1, y0 - y, 0.1);
      else {
        g.mat(RK.plain, 0x7a3524, 0.3);
        g.lathe(
          x,
          z0 + d,
          [
            [0.05, y],
            [0.085, y + 0.02],
            [0.05, y + 0.04],
            [0.085, y + 0.06],
            [0.05, y + 0.08],
            [0.085, y + 0.1],
            [0.05, y0 - 0.03],
          ],
          9,
        );
      }
    }
  g.mat(RK.paint, 0xb9bfc1, 0.5, 0.5);
  for (const x of [-0.55, 0.55]) g.bx(x, y0 - 0.03, z0, 0.06, 0.06, 1.6);
  for (const d of [-0.72, 0, 0.72]) g.bx(0, y0 - 0.03, z0 + d, 1.1, 0.06, 0.06);
  const arm = (k, x0, x1, r0, r1, n) => {
      const b = g.v;
      for (const t of [0, 1])
        for (let j = 0; j <= n; j++) {
          const a = (j / n) * TAU,
            r = lerp(r0, r1, t);
          g.move(k, t, Math.cos(a) * r);
          g.vert(lerp(x0, x1, t) + Math.sin(a) * r, 0, 0, Math.sin(a), Math.cos(a), 0, a, t * PANL);
        }
      g.move();
      for (let j = 0; j < n; j++) {
        const k_ = b + j,
          m = k_ + n + 1;
        g.tri(k_, k_ + 1, m + 1);
        g.tri(k_, m + 1, m);
        g.tri(k_, m + 1, k_ + 1);
        g.tri(k_, m, m + 1);
      }
    },
    ns = q ? 4 : 8;
  g.mat(RK.paint, 0xa93224, 0.5, 0.3);
  arm(4, 0, 0, 0.055, 0.045, ns);
  if (!q) {
    arm(4, 0.16, 0.05, 0.014, 0.014, 5);
  }
  arm(5, -0.03, -0.42, 0.028, 0.02, ns);
  arm(5, 0.03, 0.42, 0.028, 0.02, ns);
  g.move(6);
  g.mat(RK.polish, 0x3a3d3f, 0.5, 0.6);
  for (const d of q ? [0] : [-0.17, 0.17]) {
    const Y = 0;
    g.tube(
      [
        [-0.98, Y - 0.16, z0 + d],
        [-0.84, Y - 0.03, z0 + d],
        [-0.66, Y, z0 + d],
        [0.66, Y, z0 + d],
        [0.84, Y - 0.03, z0 + d],
        [0.98, Y - 0.16, z0 + d],
      ],
      0.02,
      q ? 4 : 6,
    );
  }
  if (!q) {
    g.mat(RK.paint, 0xb9bfc1, 0.5, 0.5);
    for (const x of [-0.42, 0.42])
      g.tube(
        [
          [x, -0.02, z0 - 0.17],
          [x, -0.05, z0 + 0.17],
        ],
        0.014,
        5,
      );
  }
  g.move();
  if (!q) {
    g.mat(RK.polish, 0xa9653a, 0.35, 0.8);
    g.tube(
      [
        [0.3, y0 + 0.02, z0 - 0.7],
        [0.3, y0 + 0.1, z0 - 1.2],
        [0.3, y0 + 0.08, z0 - 2.2],
        [0.3, top(0.3) - 0.05, z0 - 2.6],
      ],
      0.022,
      6,
    );
    g.mat(RK.plain, 0x7a3524, 0.3);
    g.lathe(
      0.3,
      z0 - 1.7,
      [
        [0.05, top(0.3) - 0.04],
        [0.09, top(0.3) + 0.02],
        [0.05, top(0.3) + 0.05],
        [0.09, top(0.3) + 0.09],
        [0.05, y0 + 0.05],
      ],
      9,
    );
    g.mat(RK.paint, 0x9aa1a3, 0.5, 0.4);
    g.bev(-0.62, top(0.6) - 0.06, 0.6, 0.62, 4.02, 2.0, 0.04, 'd');
  }
  g.only(CO.CAB);
  if (!q) {
    g.mat(RK.polish, 0xb9bdbf, 0.3, 0.9);
    for (const x of [-0.16, 0.16]) {
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, 3.84, 8.7));
      g.lathe(
        0,
        0,
        [
          [0.02, 0],
          [0.022, 0.22],
          [0.045, 0.32],
          [0.085, 0.4],
        ],
        10,
      );
      g.lathe(
        0,
        0,
        [
          [0.082, 0.4],
          [0.04, 0.32],
          [0.02, 0.24],
        ],
        10,
      );
      g.mtx(null);
      g.pop();
    }
  }
  g.only();
}
/* ---------- the driver's end ---------- */
function face(g, q) {
  g.only(CO.CAB);
  const far = q > 1,
    ys = [0.98, 1.14, 1.62, 1.7, 2.04, 2.94, 3.06, 3.28, 3.45, 3.58, 3.69, 3.765, 3.79],
    us = far ? [-1, -0.62, 0, 0.62, 1] : [-1, -0.93, -0.815, -0.5, -0.025, 0.025, 0.5, 0.815, 0.93, 1],
    pick = y =>
      y < 1.14 ? g.liv(2, 0.55, 0.5) : y < 1.62 ? g.liv(3) : y < 1.7 ? g.liv(2) : y < 2.02 ? g.liv(1) : y < 3.06 ? g.liv(2, 0.5) : g.liv(1);
  const P = (u, y) => {
    const x = u * bodyX(y);
    return [x, y, faceZ(x, y)];
  };
  for (let j = 0; j < ys.length - 1; j++)
    for (let i = 0; i < us.length - 1; i++) {
      const a = us[i],
        b = us[i + 1],
        m = (a + b) / 2,
        y0 = ys[j],
        y1 = ys[j + 1];
      const glass = y0 > 2.03 && y1 < 2.95 && Math.abs(m) < 0.815 && Math.abs(m) > 0.025;
      if (glass && !far) continue;
      if (glass || (far && y0 > 2.03 && y1 < 2.95 && Math.abs(m) < 0.7)) g.mat(RK.plain, 0x0c1012, 0.15);
      else pick((y0 + y1) / 2);
      g.quad(P(a, y0), P(b, y0), P(b, y1), P(a, y1));
    }
  const F = (x, y, d = 0.004) => [x, y, faceZ(x, y) + d];
  /* lamps: two white, two red, a board with the destination */ const lamp = (x, y, r, red) => {
    const z = faceZ(x, y);
    if (!far) {
      g.mat(RK.polish, 0xb9bdbf, 0.3, 0.9);
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, y, z - 0.02));
      g.lathe(
        0,
        0,
        [
          [r + 0.03, 0],
          [r + 0.028, 0.05],
          [r + 0.006, 0.055],
          [r, 0.03],
        ],
        q ? 10 : 18,
      );
      g.mtx(null);
      g.pop();
    }
    g.mat(RK.plain, red ? 0xff2414 : 0xf4f6ff, 0.12);
    g.move(7, red ? 1 : 0);
    const b = g.v,
      n = far ? 6 : 14;
    g.vert(x, y, z + 0.03, 0, 0, 1, 0, 0);
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      g.vert(x + Math.sin(a) * r, y + Math.cos(a) * r, z + 0.012, Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.82, 0, 0);
    }
    for (let i = 0; i < n; i++) g.tri(b, b + 2 + i, b + 1 + i);
    g.move();
  };
  for (const s of [-1, 1]) {
    lamp(s * 1.02, 1.4, 0.105, 0);
    lamp(s * 0.74, 1.4, 0.075, 1);
    if (!far) lamp(s * 1.2, 3.16, 0.05, 1);
  }
  lamp(0, 3.42, 0.085, 0);
  g.mat(RK.plain, 0x0a0a0a, 0.3);
  const zb = faceZ(0, 3.17) + 0.012;
  g.box(-0.72, 3.075, zb - 0.06, 0.72, 3.265, zb);
  g.move(9, 0);
  g.sign(0, 3.17, zb + 0.004, 1, 0, 0.69, 0.084, [0, LEDB.y / 1024, 0.5, LEDB.h / 1024], 0.22, RK.led);
  g.move();
  if (far) {
    g.mat(RK.paint, 0xe0b01c, 0.5);
    g.box(-1.25, 0.28, HL - 0.05, 1.25, 0.8, HL + 0.12);
    g.only();
    return;
  }
  /* pillar, wipers, handrails, cow catcher, coupler, hoses */ g.mat(RK.vinyl, 0x101112, 0.7);
  for (const s of [-1, 1]) {
    const a = F(s * 0.16, 2.02, 0.02),
      b = F(s * 0.62, 2.62, 0.03);
    g.tube([a, b], 0.009, 4);
    if (!q) g.tube([F(s * 0.52, 2.4, 0.028), F(s * 0.74, 2.86, 0.028)], 0.012, 4);
    g.mat(RK.polish, 0xd3d8da, 0.28, 0.95);
    if (!q) {
      g.tube([F(s * 1.42, 1.75, 0), F(s * 1.42, 1.78, 0.05), F(s * 1.4, 2.55, 0.06), F(s * 1.4, 2.6, 0)], 0.013, 6);
      g.tube([F(s * 0.1, 1.9, 0), F(s * 0.1, 1.9, 0.05), F(s * 1.1, 1.9, 0.06), F(s * 1.12, 1.9, 0)], 0.013, 6);
    }
    g.mat(RK.vinyl, 0x101112, 0.7);
  }
  g.mat(RK.paint, 0xe0b01c, 0.5);
  const cz = HL - 0.02;
  {
    const T = [
        [-1.42, 0.97, cz - 0.22],
        [-0.55, 0.97, cz + 0.02],
        [0.55, 0.97, cz + 0.02],
        [1.42, 0.97, cz - 0.22],
      ],
      B = [
        [-1.36, 0.26, cz - 0.06],
        [-0.5, 0.26, cz + 0.2],
        [0.5, 0.26, cz + 0.2],
        [1.36, 0.26, cz - 0.06],
      ];
    for (let i = 0; i < 3; i++) {
      g.quad(B[i], B[i + 1], T[i + 1], T[i]);
      g.ao = 0.4;
      g.quad(B[i + 1], B[i], T[i], T[i + 1]);
      g.ao = 1;
      g.mat(RK.paint, 0x17191b, 0.5);
      if (!q)
        for (let k = 0; k < 3; k++) {
          const f = (t, h) => [
              lerp(lerp(B[i][0], B[i + 1][0], t), lerp(T[i][0], T[i + 1][0], t), h),
              lerp(0.26, 0.97, h),
              lerp(lerp(B[i][2], B[i + 1][2], t), lerp(T[i][2], T[i + 1][2], t), h) + 0.004,
            ],
            a = 0.05 + k * 0.32;
          g.quad(f(a, 0.08), f(a + 0.12, 0.08), f(a + 0.24, 0.92), f(a + 0.12, 0.92));
        }
      g.mat(RK.paint, 0xe0b01c, 0.5);
    }
  }
  g.mat(RK.rust, 0x7d746c, 0.55, 0.3);
  g.box(-0.12, 0.86, HL - 0.1, 0.12, 1.06, HL + 0.38);
  g.bev(-0.24, 0.78, HL + 0.3, 0.24, 1.14, HL + 0.52, 0.04);
  if (!q) {
    g.mat(RK.vinyl, 0x121212, 0.8);
    for (const x of [-0.7, -0.5, 0.5, 0.7])
      g.tube(
        [
          [x, 1.0, HL - 0.05],
          [x, 0.76, HL + 0.2],
          [x * 0.96, 0.62, HL + 0.16],
        ],
        0.02,
        5,
      );
  }
  g.sign(0, 1.83, faceZ(0, 1.83) + 0.006, 1, 0, 0.62, 0.066, RC_.brand);
  g.liv(1);
  g.only();
  /* inside the cab, seen through the glass */ if (q) return;
  g.only(CO.CAB);
  g.inside(0.1);
  g.mat(RK.vinyl, 0x3b4246, 0.7);
  g.quad([-1.5, FY, 9.6], [1.5, FY, 9.6], [1.5, FY, 8.2], [-1.5, FY, 8.2]);
  g.mat(RK.paint, 0x39464c, 0.6);
  g.bev(-1.35, FY, 9.02, 1.35, 1.98, 9.55, 0.05, 'd');
  g.quad([-1.35, 1.98, 9.02], [1.35, 1.98, 9.02], [1.35, 2.06, 9.5], [-1.35, 2.06, 9.5]);
  g.mat(RK.plain, 0x0b0e10, 0.2);
  for (const x of [-0.9, -0.45, 0.55]) g.bev(x - 0.17, 2.0, 9.16, x + 0.17, 2.24, 9.24, 0.012);
  g.mat(RK.plain, 0x7fd0c0, 0.3, 0, 0.05);
  for (const x of [-0.9, -0.45, 0.55])
    g.quad([x + 0.15, 2.03, 9.157], [x - 0.15, 2.03, 9.157], [x - 0.15, 2.21, 9.157], [x + 0.15, 2.21, 9.157]);
  g.mat(RK.paint, 0xb3261e, 0.4);
  g.lathe(
    0.1,
    9.2,
    [
      [0.02, 1.98],
      [0.02, 2.1],
      [0.045, 2.11],
      [0.045, 2.14],
    ],
    9,
  );
  g.mat(RK.vinyl, 0x23282c, 0.7);
  g.bev(-0.7, 1.56, 8.4, -0.22, 1.64, 8.85, 0.03);
  g.bev(-0.7, 1.64, 8.34, -0.22, 2.22, 8.44, 0.03);
  g.bx(-0.46, FY, 8.62, 0.1, 0.42, 0.1);
  g.inside(0.12);
  g.mat(RK.paint, 0xcfcabc, 0.6);
  g.quad([-1.54, FY, 8.16], [1.54, FY, 8.16], [1.54, 3.2, 8.16], [-1.54, 3.2, 8.16]);
  g.mat(RK.paint, 0xb9b4a6, 0.6);
  g.quad([-0.95, FY + 0.02, 8.166], [-0.3, FY + 0.02, 8.166], [-0.3, 2.98, 8.166], [-0.95, 2.98, 8.166]);
  g.quad([1.54, 3.22, 8.16], [-1.54, 3.22, 8.16], [-1.35, 3.22, 9.55], [1.35, 3.22, 9.55]);
  for (const s of [-1, 1]) {
    const Q = [
      [s * 1.55, FY, 8.16],
      [s * 1.55, FY, 9.6],
      [s * 1.55, 3.2, 9.4],
      [s * 1.55, 3.2, 8.16],
    ];
    s > 0 ? g.quad(Q[0], Q[1], Q[2], Q[3]) : g.quad(Q[1], Q[0], Q[3], Q[2]);
  }
  g.inside(0);
  g.only();
}
/* ---------- inside: floor, lining, ceiling, benches, screens. q = 1: the simple room seen from a passing distance ---------- */
const LIN = [RK.plain, 0xe4dcc4, 0.42],
  SEATC = { [CO.GEN]: 0x2c6d86, [CO.LAD]: 0x8a3f6a, [CO.DIV]: 0x2c6d86, [CO.FST]: 0x8c2f28 },
  CEI = 3.05;
function room(g, q) {
  const E0 = 7.45 + DW,
    zi = HL - 0.06,
    doors = DOORZ.map(z => [z - DW, z + DW, FY, DTOP]),
    wins = WINS.flat().map(w => [w[0], w[1], WY0, WY1]),
    holes = doors.concat(wins).filter(h => h[1] < E0 + 0.01),
    last = wins[wins.length - 1],
    F = (m, a, b) => {
      g.only(m);
      const n = q ? 1 : 6;
      for (let i = 0; i < n; i++) {
        const x0 = lerp(-IW, IW, i / n),
          x1 = lerp(-IW, IW, (i + 1) / n);
        g.mat(RK.vinyl, 0x6d7a72, 0.6);
        g.inside(0.36);
        g.quadA([x0, FY, b], [x1, FY, b], [x1, FY, a], [x0, FY, a], [0.62, 0.62, 0.62, 0.62]);
      }
      g.only();
    };
  F(0, -zi, E0);
  F(NOCAB, E0, zi);
  F(CO.CAB, E0, 8.16);
  if (!q)
    for (const z of DOORZ) {
      g.mat(RK.chequer, 0x9fa6a4, 0.5, 0.3);
      g.ao = 0.7;
      g.quad([-IW, FY + 0.003, z + DW], [IW, FY + 0.003, z + DW], [IW, FY + 0.003, z - DW], [-IW, FY + 0.003, z - DW]);
      g.ao = 1;
    }
  const pick = y => {
      g.inside(y < 1.5 ? 0.34 : 0.5);
      y < 1.42 ? g.mat(RK.plain, 0x8fa09b, 0.5) : g.mat(...LIN);
    },
    sh = y => (y < 1.3 ? 0.45 : y < 2 ? 0.6 : 0.72);
  for (const sd of [-1, 1]) {
    g.only();
    skin(g, sd, -zi, E0, [FY, 1.42, CEI], holes, () => IW, false, pick, null, sh);
    g.only(NOCAB);
    skin(g, sd, E0, zi, [FY, 1.42, CEI], [last], () => IW, false, pick, null, sh);
    g.only(CO.CAB);
    skin(g, sd, E0, 8.16, [FY, CEI], [], () => IW, false, pick, null, sh);
    g.only();
  }
  /* cove and ceiling with a perforated air duct down the middle */ const C = [
    [IW, CEI],
    [1.36, 3.22],
    [1.02, CEIL],
    [0.34, CEIL],
    [0.3, CEIL - 0.05],
    [-0.3, CEIL - 0.05],
    [-0.34, CEIL],
    [-1.02, CEIL],
    [-1.36, 3.22],
    [-IW, CEI],
  ];
  for (const [m, a, b] of [
    [0, -zi, E0],
    [NOCAB, E0, zi],
    [CO.CAB, E0, 8.16],
  ]) {
    g.only(m);
    for (let i = 0; i < C.length - 1; i++) {
      const [x0, y0] = C[i],
        [x1, y1] = C[i + 1];
      g.inside(0.62);
      i === 4 ? g.mat(RK.perf, 0xc9cdca, 0.5, 0.3) : g.mat(RK.plain, 0xf0ebdc, 0.45);
      g.ao = 0.66;
      g.quad([x1, y1, a], [x0, y0, a], [x0, y0, b], [x1, y1, b]);
    }
  }
  g.only();
  g.ao = 1;
  const wall = (z, d, m) => {
    g.only(m);
    g.inside(0.48);
    g.mat(...LIN);
    g.ao = 0.6;
    const P = [
        [-IW, FY, z],
        [IW, FY, z],
        [IW, CEI, z],
        [-IW, CEI, z],
      ],
      T = [
        [-IW, CEI, z],
        [IW, CEI, z],
        [1.02, CEIL, z],
        [-1.02, CEIL, z],
      ];
    for (const Q of [P, T]) d > 0 ? g.quad(...Q) : g.quad(Q[1], Q[0], Q[3], Q[2]);
    g.only();
    g.ao = 1;
  };
  wall(-zi, 1, 0);
  wall(zi, -1, NOCAB);
  wall(8.155, -1, CO.CAB);
  for (const [z, d] of BENCH) for (const s of [-1, 1]) bench(g, z, d, s, q, z > 8);
  /* screens beside the doors */ for (const z of DOORZ)
    for (const d of [-1, 1]) {
      const zz = z + d * (DW + 0.035);
      if (zz > 8) g.only(NOCAB);
      else g.only();
      for (const s of [-1, 1]) {
        const a = s * AISLE,
          b = s * IW,
          x0 = Math.min(a, b),
          x1 = Math.max(a, b);
        g.inside(0.42);
        g.ao = 0.7;
        g.mat(RK.plain, 0x93a39e, 0.45);
        if (q) {
          g.box(x0, FY, zz - 0.015, x1, 2.1, zz + 0.015, 'd');
          continue;
        }
        g.bev(x0, FY + 0.02, zz - 0.014, x1, 2.02, zz + 0.014, 0.006);
        g.mat(RK.perf, 0xb9c0c2, 0.4, 0.7);
        for (const f of [-1, 1]) {
          const Q = [
            [x0 + 0.03, 2.05, zz + f * 0.003],
            [x1, 2.05, zz + f * 0.003],
            [x1, 2.72, zz + f * 0.003],
            [x0 + 0.03, 2.72, zz + f * 0.003],
          ];
          f > 0 ? g.quad(...Q) : g.quad(Q[1], Q[0], Q[3], Q[2]);
        }
        g.ao = 1;
        g.mat(RK.polish, 0xd9dee0, 0.24, 0.95);
        g.inside(0.5);
        rod(g, [a, FY, zz], [a, CEIL - 0.01, zz], 0.019, 8);
        rod(g, [a, 2.04, zz], [b, 2.04, zz], 0.014);
        rod(g, [a, 2.74, zz], [b, 2.74, zz], 0.014);
      }
    }
  g.only();
  g.inside(0);
  g.ao = 1;
}
/* a bench for three: moulded shells on a steel frame. d = the way it faces, s = side of the aisle */
const EDGK = [0, 0.5, 1, 1, 1, 1, 0.8, 0.3, 0];
function bench(g, z, d, s, q, end) {
  const pr = [
      [0.445, 0.405],
      [0.44, 0.435],
      [0.4, 0.452],
      [0.12, 0.432],
      [0.045, 0.45],
      [0.012, 0.52],
      [-0.03, 0.8],
      [-0.042, 1.02],
      [-0.036, 1.045],
    ],
    kinds = [CO.GEN | CO.DIV, CO.LAD, CO.FST];
  for (const m of kinds) {
    g.only(end ? { [CO.LAD]: CO.eLAD, [CO.FST]: CO.eFST }[m] || CO.eGEN : m);
    const col = m === CO.LAD ? 0x8a4070 : m === CO.FST ? 0x7d2a26 : 0x2f6f86;
    if (q) {
      g.mat(RK.vinyl, col, 0.5);
      g.inside(0.36);
      g.ao = 0.6;
      const x0 = Math.min(s * 0.49, s * 1.53),
        x1 = Math.max(s * 0.49, s * 1.53);
      g.box(x0, FY + 0.38, Math.min(z, z + d * 0.44), x1, FY + 0.45, Math.max(z, z + d * 0.44));
      g.box(x0, FY + 0.45, Math.min(z - d * 0.04, z + d * 0.01), x1, FY + 1.04, Math.max(z - d * 0.04, z + d * 0.01), 'd');
      g.ao = 1;
      continue;
    }
    for (const cx of SEATX) {
      const w = 0.165,
        x0 = s * cx - w,
        x1 = s * cx + w,
        soft = m === CO.FST ? 0.03 : 0;
      g.mat(m === CO.FST ? RK.vinyl : RK.paint, col, m === CO.FST ? 0.5 : 0.32);
      const lay = g.lay;
      for (let j = 0; j < pr.length - 1; j++) {
        const [a, y0] = pr[j],
          [b, y1] = pr[j + 1],
          k0 = j > 1 && j < 7 ? soft : 0,
          k1 = j > 0 && j < 6 ? soft : 0,
          up = j < 4,
          X = [x0, x0 + 0.035, x1 - 0.035, x1],
          rm = EDGK[j],
          rn = EDGK[j + 1],
          Y = [0.022, 0, 0, 0.022];
        g.inside(up ? 0.42 : 0.46);
        for (let i = 0; i < 3; i++) {
          const P = (x, e, zz, yy, k) => (up ? [x, FY + yy + e + k, z + d * zz] : [x, FY + yy, z + d * (zz + e * 1.2 + k)]);
          const A = [
            P(X[i], Y[i] * rm, a, y0, k0),
            P(X[i + 1], Y[i + 1] * rm, a, y0, k0),
            P(X[i + 1], Y[i + 1] * rn, b, y1, k1),
            P(X[i], Y[i] * rn, b, y1, k1),
          ];
          g.ao = 0.8;
          d > 0 ? g.quad(A[0], A[1], A[2], A[3]) : g.quad(A[1], A[0], A[3], A[2]);
        }
      }
      /* back and underside of the shell */ g.ao = 0.4;
      g.inside(0.2);
      const u = [
        [0.445, 0.405],
        [0.1, 0.4],
        [-0.02, 0.46],
        [-0.062, 1.03],
      ];
      for (let j = 0; j < 3; j++) {
        const [a, y0] = u[j],
          [b, y1] = u[j + 1],
          A = [
            [x0, FY + y0, z + d * a],
            [x1, FY + y0, z + d * a],
            [x1, FY + y1, z + d * b],
            [x0, FY + y1, z + d * b],
          ];
        d > 0 ? g.quad(A[1], A[0], A[3], A[2]) : g.quad(...A);
      }
      g.ao = 1;
    }
  }
  g.only(end ? NOCAB : 0);
  if (q) {
    g.only();
    return;
  }
  g.inside(0.22);
  g.mat(RK.paint, 0x5b6468, 0.5, 0.3);
  g.ao = 0.6;
  const xa = s * 0.52,
    xb = s * 1.5,
    za = z + d * 0.22;
  g.box(Math.min(xa, xb), FY + 0.345, za - 0.025, Math.max(xa, xb), FY + 0.395, za + 0.025);
  for (const x of [s * 0.62, s * 1.36]) {
    rod(g, [x, FY + 0.35, za], [x, FY + 0.02, za], 0.022, 6);
    g.bx(x, FY + 0.001, za, 0.1, 0.018, 0.16, 'd');
  }
  g.ao = 1;
  /* loop to hold on to at the aisle */ g.mat(RK.polish, 0xe0b428, 0.35, 0.2);
  g.inside(0.5);
  g.tube(
    [
      [s * 0.485, FY + 0.8, z + d * 0.012],
      [s * 0.48, FY + 1.06, z - d * 0.02],
      [s * 0.6, FY + 1.13, z - d * 0.04],
      [s * 0.7, FY + 1.05, z - d * 0.04],
    ],
    0.013,
    6,
  );
  g.only();
}
/* ---------- what hangs, turns and shines inside: only close up ---------- */
function fittings(g) {
  const cabM = z => (z > 8.05 ? NOCAB : 0),
    PO = [RK.polish, 0xd9dee0, 0.24, 0.95];
  g.inside(0.5);
  /* two rows of lamps */ for (let i = 0; i < 9; i++) {
    const z = -8.9 + i * 2.225;
    for (const s of [-1, 1]) {
      g.only(cabM(z + 0.5));
      g.mat(RK.paint, 0xd9d6cb, 0.4);
      g.box(s * 0.66 - 0.075, CEIL - 0.035, z - 0.6, s * 0.66 + 0.075, CEIL, z + 0.6, 't');
      g.mat(RK.plain, 0xf2f8ff, 0.3, 0, 0.42);
      g.box(s * 0.66 - 0.055, CEIL - 0.055, z - 0.57, s * 0.66 + 0.055, CEIL - 0.035, z + 0.57, 't');
    }
  }
  /* fans in wire cages above the benches */ const FZ = [-9.0, -5.9, -4.05, -0.92, 0.92, 4.05, 5.9, 9.0];
  for (const z of FZ)
    for (const s of [-1, 1]) {
      const x = s * 1.02,
        y = CEIL - 0.055;
      g.only(cabM(z));
      g.mat(RK.paint, 0x2d3336, 0.5, 0.3);
      g.lathe(
        x,
        z,
        [
          [0.001, y - 0.075],
          [0.045, y - 0.07],
          [0.05, y - 0.01],
          [0.05, y + 0.02],
        ],
        9,
      );
      const R = [
        [0.205, 0.045],
        [0.2, 0.095],
        [0.135, 0.125],
        [0.065, 0.135],
      ];
      g.mat(RK.polish, 0x8f989c, 0.35, 0.85);
      for (const [r, h] of R.slice(0, 3)) {
        const c = [];
        for (let k = 0; k <= 14; k++) {
          const a = (k / 14) * TAU;
          c.push([x + Math.sin(a) * r, y - h, z + Math.cos(a) * r]);
        }
        g.tube(c, 0.0042, 3);
      }
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU,
          S = Math.sin(a),
          C_ = Math.cos(a);
        g.tube(
          R.map(([r, h]) => [x + S * r, y - h, z + C_ * r]),
          0.0036,
          3,
        );
      }
      g.lathe(
        x,
        z,
        [
          [0.001, y - 0.142],
          [0.03, y - 0.138],
          [0.034, y - 0.125],
        ],
        8,
      );
      g.mat(RK.paint, 0xb7a26a, 0.4, 0.3);
      g.move(2, x, z);
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * TAU,
          S = Math.sin(a),
          C_ = Math.cos(a),
          P = (r, w, h) => [x + S * r + C_ * w, y - 0.075 + h, z + C_ * r - S * w],
          Q = [P(0.04, -0.022, 0.008), P(0.04, 0.022, -0.008), P(0.17, 0.05, -0.016), P(0.17, -0.05, 0.016)];
        g.quad(...Q);
        g.quad(Q[1], Q[0], Q[3], Q[2]);
      }
      g.move();
    }
  /* rails with hanging handles */ for (const s of [-1, 1]) {
    const x = s * STRX;
    g.only();
    g.mat(...PO);
    rod(g, [x, STRY, -HL + 0.08], [x, STRY, 8.0], 0.017, 7);
    g.only(NOCAB);
    rod(g, [x, STRY, 8.0], [x, STRY, HL - 0.08], 0.017, 7);
    for (let i = 0; i < 40; i++) {
      const z = -9.5 + i * 0.487;
      g.only(cabM(z));
      if (i % 5 === 2) {
        g.mat(...PO);
        rod(g, [x, STRY, z], [x, CEIL, z], 0.01, 5);
        continue;
      }
      const ph = hash(i * 7 + s);
      g.move(3, STRY, ph * TAU);
      g.mat(RK.vinyl, 0x2a2c2e, 0.6);
      const w = 0.015,
        y0 = STRY - 0.16;
      g.quad([x - w, y0, z + 0.003], [x + w, y0, z + 0.003], [x + w, STRY + 0.018, z + 0.003], [x - w, STRY + 0.018, z + 0.003]);
      g.quad([x + w, y0, z - 0.003], [x - w, y0, z - 0.003], [x - w, STRY + 0.018, z - 0.003], [x + w, STRY + 0.018, z - 0.003]);
      g.mat(RK.paint, [0xe0b428, 0xe0b428, 0xd9d6cb][i % 3], 0.35);
      g.tube(
        [
          [x, y0 + 0.012, z],
          [x, y0 - 0.02, z + 0.032],
          [x, y0 - 0.105, z + 0.062],
          [x, y0 - 0.115, z + 0.04],
          [x, y0 - 0.115, z - 0.04],
          [x, y0 - 0.105, z - 0.062],
          [x, y0 - 0.02, z - 0.032],
          [x, y0 + 0.012, z],
        ],
        0.0085,
        5,
      );
      g.move();
    }
  }
  g.only();
  /* the post in every doorway, worn bright; yellow grips at the jambs; cover of the door gear; board with the next station */ for (const z of DOORZ)
    for (const s of [-1, 1]) {
      g.mat(...PO);
      rod(g, [s * 1.18, FY, z], [s * 1.18, CEIL - 0.02, z], 0.021, 9);
      g.mat(RK.paint, 0xe0b428, 0.35);
      for (const d of [-1, 1])
        g.tube(
          [
            [s * IW, FY + 0.72, z + d * (DW + 0.055)],
            [s * (IW - 0.055), FY + 0.76, z + d * (DW + 0.055)],
            [s * (IW - 0.055), FY + 1.52, z + d * (DW + 0.055)],
            [s * IW, FY + 1.56, z + d * (DW + 0.055)],
          ],
          0.015,
          6,
        );
      g.mat(RK.vinyl, 0xd9d3c0, 0.5);
      const x0 = Math.min(s * IW, s * 1.4),
        x1 = Math.max(s * IW, s * 1.4);
      g.box(x0, DTOP + 0.005, z - 1.0, x1, DTOP + 0.19, z + 1.0);
      g.sign(s * 1.395, DTOP + 0.1, z - 0.62, 0, s, 0.3, 0.072, RC_.mind, 0.02);
    }
  for (const [z, s] of [
    [-2.5, 1],
    [2.5, -1],
  ]) {
    g.mat(RK.plain, 0x0a0a0a, 0.3);
    g.move();
    const x = s * 1.392;
    g.bx(x, DTOP + 0.035, z + 0.3, 0.02, 0.135, 1.02);
    g.move(9, 1);
    g.sign(x - s * 0.012, DTOP + 0.102, z + 0.3, 0, s, 0.49, 0.06, [0, LEDB.y2 / 1024, 0.75, LEDB.h / 1024], 0.24, RK.led);
    g.move();
  }
  /* racks over the windows */ SECT.forEach(([a, b], i) => {
    g.only(i > 3 ? NOCAB : 0);
    for (const s of [-1, 1]) {
      g.mat(...PO);
      for (const [x, y] of [
        [1.13, 2.8],
        [1.24, 2.785],
        [1.35, 2.78],
        [1.46, 2.785],
      ])
        rod(g, [s * x, y, a + 0.05], [s * x, y, b - 0.05], x < 1.2 ? 0.013 : 0.008, x < 1.2 ? 7 : 4);
      g.mat(RK.paint, 0x5b6468, 0.5, 0.3);
      for (let z = a + 0.1; z < b; z += (b - a - 0.2) / (i % 4 ? 3 : 1) - 0.0001)
        g.tube(
          [
            [s * IW, 2.9, z],
            [s * 1.15, 2.8, z],
            [s * 1.14, 2.76, z],
            [s * IW, 2.74, z],
          ],
          0.009,
          4,
        );
    }
  });
  g.only();
  /* bags on the racks, papers and notices on the cove, alarm chain, fire bottle */ const R = RNG(733);
  for (let i = 0; i < 15; i++) {
    const k = 1 + Math.floor(R() * 3),
      [a, b] = SECT[k],
      z = R.r(a + 0.3, b - 0.3),
      s = R() < 0.5 ? -1 : 1,
      w = R.r(0.13, 0.22),
      h = R.r(0.16, 0.26);
    g.inside(0.4);
    g.mat(RK.vinyl, [0x24282f, 0x3b2a22, 0x243a52, 0x5a2b2a, 0x3d4a33, 0x6b5a3c][(R() * 6) | 0], 0.75);
    g.bev(Math.min(s * 1.17, s * 1.49), 2.795, z - w, Math.max(s * 1.17, s * 1.49), 2.795 + h, z + w, 0.045);
    g.mat(RK.vinyl, 0x141518, 0.7);
    g.tube(
      [
        [s * 1.165, 2.8 + h * 0.4, z - w * 0.5],
        [s * 1.13, 2.8 + h * 0.75, z],
        [s * 1.165, 2.8 + h * 0.4, z + w * 0.5],
      ],
      0.008,
      4,
    );
  }
  g.inside(0.5);
  const ads = ['clean', 'nocross', 'f2', 'f5', 'news', 'f0', 'help', 'f7', 'f3', 'queue'];
  SECT.forEach(([a, b], i) => {
    if (!(i % 4)) return;
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const z = lerp(a, b, (j + 0.5) / 3),
          c = ads[(i * 3 + j + (s > 0 ? 5 : 0)) % ads.length],
          f = c[0] === 'f' && c.length < 3,
          h = 0.105,
          w = f ? 0.075 : ((h * 512) / 128) * 0.72;
        const n = [-s * 0.686, -0.727],
          X = s * 1.45,
          Y = 3.135;
        /* the cove slopes: tilt the sheet with it */ const M = new M4()
          .makeBasis(new V3(0, 0, s), new V3(-s * 0.727, 0.686, 0), new V3(-s * 0.686, -0.727, 0))
          .setPosition(X - s * 0.012, Y - 0.01, z);
        g.mtx(M);
        g.sign(0, 0, 0, 1, 0, w, h, RC_[c], 0.012);
        g.mtx(null);
      }
  });
  for (const [z, s] of [
    [-4.65, 1],
    [0.0, -1],
    [4.65, 1],
  ]) {
    g.mat(RK.paint, 0xb3261e, 0.4);
    g.bx(s * 1.5, 2.755, z, 0.07, 0.05, 0.34);
    g.mat(RK.polish, 0xb3261e, 0.4, 0.3);
    g.tube(
      [
        [s * 1.46, 2.76, z - 0.12],
        [s * 1.44, 2.69, z - 0.1],
        [s * 1.44, 2.69, z + 0.1],
        [s * 1.46, 2.76, z + 0.12],
      ],
      0.009,
      5,
    );
    g.sign(s * 1.532, 2.86, z, 0, s, 0.15, 0.05, RC_.danger);
  }
  for (const [z, s] of [
    [-6.62, 1],
    [6.62, -1],
  ]) {
    g.mat(RK.paint, 0xb3261e, 0.3);
    g.lathe(
      s * 0.6,
      z,
      [
        [0.001, FY + 0.2],
        [0.062, FY + 0.21],
        [0.065, FY + 0.56],
        [0.03, FY + 0.62],
        [0.018, FY + 0.66],
      ],
      12,
    );
    g.mat(RK.vinyl, 0x141414, 0.6);
    g.bx(s * 0.6, FY + 0.655, z, 0.09, 0.035, 0.03);
  }
  g.inside(0);
}
/* window panes slid half shut, the driver's screens */
function panes(g) {
  g.mat(RK.plain, 0xffffff, 0.1);
  g.inside(0.5);
  WINS.flat().forEach(([a, b], i) => {
    g.only(i === WINS.flat().length - 1 ? CO.TRL : 0);
    for (const s of [-1, 1]) {
      const h = hash(i * 13 + s * 5),
        half = h < 0.72,
        z0 = half ? (h < 0.36 ? a : (a + b) / 2) : a,
        z1 = half ? (h < 0.36 ? (a + b) / 2 : b) : b,
        x = s * 1.568;
      if (h > 0.9) continue;
      const P = [
        [x, WY0, z1],
        [x, WY0, z0],
        [x, WY1, z0],
        [x, WY1, z1],
      ];
      s > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]);
      s > 0 ? g.quad(P[1], P[0], P[3], P[2]) : g.quad(...P);
    }
  });
  g.only(CO.CAB);
  g.inside(0);
  const F = (x, y) => [x, y, faceZ(x, y) - 0.006];
  for (const [a, b] of [
    [-0.815 * 1.62, -0.5 * 1.62],
    [-0.5 * 1.62, -0.025 * 1.62],
    [0.025 * 1.62, 0.5 * 1.62],
    [0.5 * 1.62, 0.815 * 1.62],
  ])
    g.quad(F(a, 2.04), F(b, 2.04), F(b, 2.94), F(a, 2.94));
  for (const s of [-1, 1]) {
    const x = s * 1.6,
      P = [
        [x, 2.02, 9.4],
        [x, 2.02, 9.02],
        [x, 2.74, 9.02],
        [x, 2.74, 9.4],
      ];
    s > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]);
  }
  g.only();
}
/* rows of the shared picture for lit boards that trains show: y and height in pixels; two columns of destinations, then two running texts for the coaches */
const LEDB = { y: 616, h: 64, y2: 880 };
/* the whole coach: outside with a room you can look into; the small things inside; the panes; two simpler ones */
function coachMeshes() {
  const M = {},
    mk = (k, f) => {
      const g = new TrainB(20000);
      f(g);
      M[k] = g;
    };
  mk('ext', g => {
    shell(g, 0);
    underframe(g, 0);
    for (const s of [-1, 1]) bogie(g, s * PIV, 0);
    ends(g, 0);
    room(g, 0);
  });
  mk('int', fittings);
  mk('pan', panes);
  mk('mid', g => {
    shell(g, 1);
    underframe(g, 1);
    for (const s of [-1, 1]) bogie(g, s * PIV, 1);
    ends(g, 1);
    room(g, 1);
  });
  mk('far', g => {
    shell(g, 2);
    underframe(g, 2);
    for (const s of [-1, 1]) bogie(g, s * PIV, 2);
  });
  return M;
}
