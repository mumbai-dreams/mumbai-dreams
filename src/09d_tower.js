/* ============================================================
   09d  MEGH MAHAL, the palace in the clouds: one family's house of 170 metres at the foot of Malabar Hill, at the end of a lane off
        Walkeshwar Road. An invented house with an invented name. Glass storeys of very different heights are pushed left and right
        between hanging gardens, a lattice of bronze is wound round them like the end of a sari, and a peacock's fan stands on top.
        This file: the plot, the outlines and everything that is seen from the other side of the bay. 09e: what is only seen from near.
        Own frame: origin in the middle of the house, +z to the gate (east-south-east, towards Chowpatty), +x to the right of somebody who
        stands at the gate
   ============================================================ */
const TWR = {
  x: -1957.04,
  z: -2278.01,
  yaw: 1.2347,
  w: 32,
  zb: -33,
  zf: 37.4,
  lane: 44,
  far: [],
  near: null,
  job: null,
  y: CURB + 0.02,
  glow: null,
  eyes: [],
  R: 470,
};
TWR.c = Math.cos(TWR.yaw);
TWR.s = Math.sin(TWR.yaw);
const twW = (x, z) => [TWR.x + x * TWR.c + z * TWR.s, TWR.z - x * TWR.s + z * TWR.c],
  twL = (x, z) => {
    const a = x - TWR.x,
      b = z - TWR.z;
    return [a * TWR.c - b * TWR.s, a * TWR.s + b * TWR.c];
  };
LMK.tower = { x: TWR.x, z: TWR.z, r: 37 };
/* ---------- a plot is made free: houses, lamps, trees and street things that the old plan put there go. The last house on the list takes the free number, so all others keep their looks (as in 00c) ---------- */
function clearPlot(X, Z, yaw, u0, v0, u1, v1, pad = 0.8) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    in_ = (x, z, m) => {
      const a = x - X,
        b = z - Z,
        u = a * c - b * s,
        v = a * s + b * c;
      return u > u0 - m && u < u1 + m && v > v0 - m && v < v1 + m;
    };
  const R = hyp(Math.max(Math.abs(u0), Math.abs(u1)), Math.max(Math.abs(v0), Math.abs(v1))) + 30,
    hit = i => {
      if (Math.abs(MAP.bx[i] - X) > R || Math.abs(MAP.bz[i] - Z) > R) return false;
      const C = Math.cos(MAP.bYaw[i]),
        S = Math.sin(MAP.bYaw[i]);
      for (let a = -4; a <= 4; a++)
        for (let b = -4; b <= 4; b++) {
          const u = (a / 8) * MAP.bw[i],
            v = (b / 8) * MAP.bd[i];
          if (in_(MAP.bx[i] + u * C + v * S, MAP.bz[i] - u * S + v * C, pad)) return true;
        }
      return false;
    };
  let n = MAP.nb,
    gone = 0;
  const KS = ['bx', 'bz', 'bYaw', 'bw', 'bd', 'bf', 'bs', 'bzn', 'bg'];
  for (let i = n - 1; i >= 0; i--)
    if (hit(i)) {
      n--;
      gone++;
      for (const k of KS) MAP[k][i] = MAP[k][n];
    }
  if (gone) {
    for (const k of KS) MAP[k] = MAP[k].slice(0, n);
    MAP.nb = n;
  }
  const thin = (o, m) => {
    const K = [];
    for (let i = 0; i < o.n; i++) if (!in_(o.x[i], o.z[i], m)) K.push(i);
    if (K.length < o.n) {
      const n0 = o.n;
      for (const k in o)
        if (o[k] && o[k].length === n0 && typeof o[k] !== 'string') {
          const A = o[k];
          o[k] = A.constructor.from(K, i => A[i]);
        }
      o.n = K.length;
    }
  };
  thin(MAP.lamps, 0.4);
  thin(MAP.trees, 1.4);
  thin(MAP.props, 1.2);
  return gone;
}
clearPlot(TWR.x, TWR.z, TWR.yaw, -TWR.w, TWR.zb, TWR.w, TWR.zf);

/* ---------- outlines: a rectangle with round corners, or an ellipse, walked left to right as seen from outside. [x, z, normal x, normal z, metres so far]; the last point is the first again ---------- */
function twRing(hw, hd, r, o = {}) {
  const P = [],
    cx = o.cx || 0,
    cz = o.cz || 0,
    n = o.n || 5;
  let s = 0;
  const put = (x, z, a, b) => {
    const q = P[P.length - 1];
    if (q) s += hyp(x + cx - q[0], z + cz - q[1]);
    P.push([x + cx, z + cz, a, b, s]);
  };
  if (o.ell) {
    const m = o.m || 44;
    for (let i = 0; i <= m; i++) {
      const t = (i / m) * TAU + PI,
        a = Math.sin(t),
        b = Math.cos(t),
        l = hyp(a / hw, b / hd);
      put(a * hw, b * hd, a / hw / l, b / hd / l);
    }
    return P;
  }
  const go = (x0, z0, x1, z1, a, b) => {
      const l = hyp(x1 - x0, z1 - z0),
        m = Math.max(1, Math.round(l / (o.bay || 1e3)));
      for (let i = P.length ? 1 : 0; i <= m; i++) put(lerp(x0, x1, i / m), lerp(z0, z1, i / m), a, b);
    },
    turn = (x, z, t0) => {
      for (let i = 1; i <= n; i++) {
        const t = t0 + ((i / n) * PI) / 2;
        put(x + r * Math.sin(t), z + r * Math.cos(t), Math.sin(t), Math.cos(t));
      }
    };
  go(-hw + r, hd, hw - r, hd, 0, 1);
  turn(hw - r, hd - r, 0);
  go(hw, hd - r, hw, -hd + r, 1, 0);
  turn(hw - r, -hd + r, PI / 2);
  go(hw - r, -hd, -hw + r, -hd, 0, -1);
  turn(-hw + r, -hd + r, PI);
  go(-hw, -hd + r, -hw, hd - r, -1, 0);
  turn(-hw + r, hd - r, PI * 1.5);
  return P;
}
/* a strip round an outline from (offset o0, height y0) to (o1, y1); the light side is outside, or inside with back */
function twBand(g, R, o0, y0, o1, y1, back = false, a = 0, b = R.length - 1) {
  const dy = y1 - y0,
    d = o1 - o0,
    l = hyp(dy, d) || 1,
    k = back ? -1 : 1,
    ny = (-d / l) * k,
    m = (dy / l) * k;
  let p = -1;
  for (let i = a; i <= b; i++) {
    const q = R[i],
      v = g.vert(q[0] + q[2] * o0, y0, q[1] + q[3] * o0, q[2] * m, ny, q[3] * m, q[4], y0);
    g.vert(q[0] + q[2] * o1, y1, q[1] + q[3] * o1, q[2] * m, ny, q[3] * m, q[4], y0 + l);
    if (p >= 0) {
      if (back) {
        g.tri(p, p + 1, v + 1);
        g.tri(p, v + 1, v);
      } else {
        g.tri(p, v, v + 1);
        g.tri(p, v + 1, p + 1);
      }
    }
    p = v;
  }
  return g;
}
function twCap(g, R, o, y, up = true, us = 1) {
  let cx = 0,
    cz = 0;
  const n = R.length - 1;
  for (let i = 0; i < n; i++) {
    cx += R[i][0] / n;
    cz += R[i][1] / n;
  }
  const c = g.vert(cx, y, cz, 0, up ? 1 : -1, 0, cx * us, cz * us);
  let p = -1;
  for (const q of R) {
    const x = q[0] + q[2] * o,
      z = q[1] + q[3] * o,
      v = g.vert(x, y, z, 0, up ? 1 : -1, 0, x * us, z * us);
    if (p >= 0) up ? g.tri(c, p, v) : g.tri(c, v, p);
    p = v;
  }
  return g;
}
/* storeys of glass with rooms behind them: one cell of the facade sheet to a bay and a floor */
function twFac(F, g, R, o, y0, y1, nf, lay, bay, tint, sd, lit, a = 0, b = R.length - 1) {
  const L = R[R.length - 1][4],
    k = Math.round(L / bay) / L,
    W = (x, z) => [g.ox + x * g.cs + z * g.sn, g.oz - x * g.sn + z * g.cs],
    N = (x, z) => [x * g.cs + z * g.sn, -x * g.sn + z * g.cs];
  F.top = 1e4;
  F.age = 0;
  for (let i = a; i < b; i++) {
    const p = R[i],
      q = R[i + 1];
    if (q[4] - p[4] < 0.02) continue;
    F.wallN(
      W(p[0] + p[2] * o, p[1] + p[3] * o),
      W(q[0] + q[2] * o, q[1] + q[3] * o),
      N(p[2], p[3]),
      N(q[2], q[3]),
      g.oy + y0,
      g.oy + y1,
      p[4] * k + (sd & 3),
      q[4] * k + (sd & 3),
      sd & 1,
      (sd & 1) + nf,
      lay,
      0,
      tint,
      sd,
      lit,
    );
  }
}

/* ---------- the house in numbers. V: closed storeys, D: gardens in the open air between them ---------- */
const TV_ = {
    garage: { y0: 11.4, y1: 27.4, hw: 19, hd: 14.5, r: 4.5, nf: 4 },
    A: { y0: 37.2, y1: 57.2, hw: 13.4, hd: 11, r: 4.6, cx: 4.2, cz: -0.8, nf: 5 },
    drum: { y0: 66.8, y1: 79.8, hw: 14.6, hd: 11.8, ell: 1, cx: 0.4, cz: 0.4, nf: 1 },
    B: { y0: 87.6, y1: 115.6, hw: 11.6, hd: 10.6, r: 2.6, cx: -4.4, cz: 0.6, nf: 7 },
    C: { y0: 124, y1: 144, hw: 12.4, hd: 10.2, r: 5.6, cx: 3.4, cz: -0.8, nf: 4 },
    lounge: { y0: 145.2, y1: 151, hw: 9.4, hd: 7.6, ell: 1, cx: 0.4, cz: -1, nf: 1 },
  },
  TD_ = [
    { k: 'court', y: 28.4, hw: 19.6, hd: 15.1, r: 5, top: 37.2 },
    { k: 'pool', y: 58.2, hw: 17, hd: 13.4, r: 2.6, cx: -5, cz: 2.2, top: 66.8 },
    { k: 'hang', y: 80.8, hw: 15.6, hd: 12.8, r: 5, cx: 1.4, cz: 0.4, top: 87.6 },
    { k: 'shrine', y: 116.6, hw: 14.2, hd: 12.6, r: 5, cx: -0.6, cz: 1.3, top: 124 },
    { k: 'crown', y: 145.2, hw: 13.4, hd: 11, r: 5.6, cx: 3, cz: -0.8, top: 0 },
  ],
  TCORE = [
    [-10.6, -14, -3.6, -5.6, 151.8],
    [4, -13.2, 10, -5.4, 146],
  ],
  TPAD = { x: 0, z: 3.2, y: 160, R: 9.6 };
const twO = (v, bay) => twRing(v.hw, v.hd, v.r, { cx: v.cx, cz: v.cz, ell: v.ell, bay });
/* the wound lattice: t = 0 at its foot in front of the garage, 1 under the crown; v = -1 lower edge, 1 upper edge */
const TRIB = { th0: 0.62, th1: 8.8, y0: 23, y1: 147, h: 6.1, T: null };
function twRib(t, v = 0, o = 0) {
  const th = lerp(TRIB.th0, TRIB.th1, t),
    y = lerp(TRIB.y0, TRIB.y1, t),
    k = smooth(20, 58, y),
    a = lerp(20.9, 17.6, k),
    b = lerp(16.4, 15.6, k),
    s = Math.sin(th),
    c = Math.cos(th),
    e = 0.58,
    x = a * Math.sign(s) * Math.pow(Math.abs(s), e),
    z = b * Math.sign(c) * Math.pow(Math.abs(c), e);
  let nx = (Math.sign(s) * Math.pow(Math.abs(s), 2 - e)) / a,
    nz = (Math.sign(c) * Math.pow(Math.abs(c), 2 - e)) / b;
  const l = hyp(nx, nz) || 1;
  nx /= l;
  nz /= l;
  const h = TRIB.h * (0.12 + 0.88 * smooth(0, 0.16, t)) * (0.1 + 0.9 * smooth(0, 0.11, 1 - t)),
    q = v * 0.5 + o + 0.35 * Math.sin(t * 34) * (1 - Math.abs(v) * 0.4);
  return [x + nx * q, y + v * h + 0.35 * Math.sin(t * 21 + 1), z + nz * q, nx, nz];
}
/* places on it at equal steps of about dl metres */
function twRibSteps(dl) {
  const N = 700,
    S = [0];
  let p = twRib(0);
  for (let i = 1; i <= N; i++) {
    const q = twRib(i / N);
    S.push(S[i - 1] + hyp(q[0] - p[0], q[1] - p[1], q[2] - p[2]));
    p = q;
  }
  const n = Math.round(S[N] / dl),
    T = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const w = (S[N] * i) / n;
    while (j < N - 1 && S[j + 1] < w) j++;
    T.push((j + (w - S[j]) / (S[j + 1] - S[j] || 1)) / N);
  }
  return T;
}
/* tuft() works on finished places: hand it the middle of the ball in the world */
const twTuft = (g, b, x, y, z, k) => tuft(g, b, g.ox + x * g.cs + z * g.sn, g.oy + y, g.oz - x * g.sn + z * g.cs, k);
const TBRONZE = 0x6a4a2c,
  TSTONE = 0xf0e6d4,
  TTEAL = 0x1f9c98,
  TGOLD = 0xffb85a;

/* ---------- seen from everywhere: 20,000 triangles of walls, slabs, lattice, gardens and light ---------- */
function twBuildFar() {
  const g = new GB(60000),
    F = new FB(),
    H = new GB(3000),
    L = new LB(),
    Rn = RNG(1911);
  for (const b of [g, H]) b.at(TWR.x, CURB, TWR.z, TWR.yaw);
  const W = (x, y, z) => {
    const q = twW(x, z);
    return [q[0], y + CURB, q[1]];
  };
  const stone = (c = TSTONE, r = 0.5) => g.mat(K.stone, c, r),
    bronze = (k = 1) => g.mat(K.metal, [0.155 * k, 0.085 * k, 0.04 * k], 0.34, 0.85),
    warm = (em, c = TGOLD) => g.mat(K.ceramic, c, 0.5, 0, em);
  /* the two stone shafts that carry everything, with a slit of light for every landing */
  for (const [x0, z0, x1, z1, y1] of TCORE) {
    stone(0xe2d5bd, 0.6);
    g.box(x0, 0, z0, x1, y1, z1, 'd');
    stone(TSTONE, 0.5);
    const w = x1 - x0,
      d = z1 - z0;
    for (const [cx, cz, l, a] of [
      [(x0 + x1) / 2, z0, w, PI],
      [x0, (z0 + z1) / 2, d, -PI / 2],
      [x1, (z0 + z1) / 2, d, PI / 2],
    ]) {
      g.push();
      g.sub(cx, 0, cz, a);
      for (const [u, k] of [
        [-l / 2 + 0.55, 1.1],
        [l / 2 - 0.55, 1.1],
        [-l * 0.17, 0.5],
        [l * 0.17, 0.5],
      ])
        g.box(u - k / 2, 11, 0, u + k / 2, y1, 0.22, 'bd');
      for (let y = 11.5; y < y1 - 1; y += 4) {
        g.box(-l / 2, y - 0.16, 0, l / 2, y + 0.16, 0.14, 'bdlr');
      }
      for (let y = 13; y < y1 - 3; y += 4) {
        g.mat(K.ceramic, [0.17, 0.105, 0.05], 0.1, 0, 0.55);
        g.box(-l * 0.17 + 0.32, y, 0, l * 0.17 - 0.32, y + 1.7, 0.05, 'bdtlr');
        g.mat(K.metal, [0.2, 0.115, 0.052], 0.34, 0.85);
        g.box(-0.05, y, 0.05, 0.05, y + 1.7, 0.12, 'bd');
        g.box(-l * 0.17 + 0.32, y - 0.1, 0, l * 0.17 - 0.32, y, 0.16, 'b');
      }
      stone(TSTONE, 0.5);
      g.pop();
    }
    g.box(x0 - 0.3, y1, z0 - 0.3, x1 + 0.3, y1 + 0.4, z1 + 0.3);
  }
  /* closed storeys: slabs that stand out like trays, glass between them */
  for (const k of ['A', 'B', 'C']) {
    const v = TV_[k],
      R0 = twO(v, 3.2),
      R = twO(v),
      fh = (v.y1 - v.y0) / v.nf,
      bay = { A: 3.3, B: 2.9, C: 2.6 }[k];
    twFac(
      F,
      g,
      R0,
      0,
      v.y0,
      v.y1,
      v.nf,
      FL.glass,
      bay,
      { A: [0.96, 1.0, 1.02], B: [1.06, 1.0, 0.92], C: [0.92, 1.02, 1.04] }[k],
      { A: 21, B: 34, C: 55 }[k],
      0.78,
    );
    for (let i = 0; i <= v.nf; i++) {
      const y = v.y0 + i * fh,
        e = i === 0 || i === v.nf ? 0.95 : k === 'B' ? (i % 2 ? 0.35 : 1.15) : 0.62,
        t = i === 0 || i === v.nf ? 0.55 : 0.26;
      stone(i % v.nf ? 0xf4ecde : TSTONE);
      twBand(g, R, e, y - t, e, y + 0.14);
      twBand(g, R, e, y + 0.14, 0, y + 0.14);
      twBand(g, R, 0, y - t, e, y - t);
      warm(0.34, 0xffc27a);
      if (k !== 'B' || !(i % 2)) twBand(g, R, e + 0.012, y - t + 0.03, e + 0.012, y - t + 0.1);
    }
  }
  /* gardens: floor, warm wooden ceiling under the next storey, hedge and planting, leaning struts of steel */
  TD_.forEach((d, di) => {
    const R = twO(d),
      y = d.y;
    stone(0xe9dfcc);
    twBand(g, R, 0, y - 1.05, 0.12, y - 0.3);
    twBand(g, R, 0.12, y - 0.3, 0.12, y + 0.02);
    twBand(g, R, -0.5, y - 1.05, 0, y - 1.05);
    twCap(g, R, 0, y - 1.05, false);
    g.mat(K.stone, 0xd8cbb2, 0.42);
    twCap(g, R, 0.1, y, true);
    warm(0.3, 0xffc27a);
    twBand(g, R, 0.135, y - 0.27, 0.135, y - 0.19);
    /* a trough of stone along the edge */ const Q = twRing(d.hw - 0.1, d.hd - 0.1, d.r, { cx: d.cx, cz: d.cz, bay: 1.7, n: 6 });
    stone(0xcfc2a8, 0.6);
    twBand(g, Q, 0, y, 0, y + 0.62);
    twBand(g, Q, 0, y + 0.62, -0.1, y + 0.62);
    twBand(g, Q, -1.02, y + 0.62, -1.02, y, true);
    g.mat(K.grass, [0.2, 0.33, 0.13], 0.9);
    let p = -1;
    for (let i = 0; i < Q.length; i++) {
      const q = Q[i],
        j = i === Q.length - 1 ? 0 : i,
        h = 0.35 + 0.65 * hash(j * 7 + di * 91),
        w = 0.1 + 0.2 * hash(j * 13 + di);
      const a = g.vert(q[0] - q[2] * 0.98, y + 0.6, q[1] - q[3] * 0.98, -q[2], 0.2, -q[3], q[4], 0);
      g.vert(q[0] - q[2] * 0.6, y + 0.55 + h, q[1] - q[3] * 0.6, -q[2] * 0.5, 0.85, -q[3] * 0.5, q[4], 1);
      g.vert(q[0] + q[2] * w * 0.4, y + 0.45 + h * 0.75, q[1] + q[3] * w * 0.4, q[2] * 0.7, 0.7, q[3] * 0.7, q[4], 1.7);
      /* what hangs over the edge, deeper here than there */ const dr =
        d.k === 'crown' ? 0.5 : (d.k === 'hang' ? 2.4 : 1.1) * (0.2 + 1.2 * Math.pow(hash(j * 31 + di * 7), 2));
      g.vert(q[0] + q[2] * (0.18 + w * 0.5), y - 0.1 - dr * 0.5, q[1] + q[3] * (0.18 + w * 0.5), q[2], 0.1, q[3], q[4], 2.7);
      g.vert(q[0] + q[2] * 0.16, y - 0.15 - dr, q[1] + q[3] * 0.16, q[2], -0.2, q[3], q[4], 3.4);
      if (p >= 0)
        for (let e = 0; e < 4; e++) {
          g.tri(p + e + 1, a + e + 1, a + e);
          g.tri(p + e + 1, a + e, p + e);
        }
      p = a;
    }
    /* leaves over all of it, and strings of them that hang down */ const cc = [d.cx || 0, y - 6, d.cz || 0],
      len = Q[Q.length - 1][4];
    for (let s = 0, i = 0; s < len; s += d.k === 'hang' ? 0.62 : 0.8) {
      while (i < Q.length - 2 && Q[i + 1][4] < s) i++;
      const a = Q[i],
        b = Q[i + 1],
        t = (s - a[4]) / (b[4] - a[4] || 1),
        x = lerp(a[0], b[0], t),
        z = lerp(a[1], b[1], t),
        nx = lerp(a[2], b[2], t),
        nz = lerp(a[3], b[3], t);
      if (d.k === 'pool' && x < -7 && z > 9) continue;
      L.card(
        [x - nx * Rn.r(0.1, 0.8), y + Rn.r(0.9, 1.5), z - nz * Rn.r(0.1, 0.8)],
        [x - nx * 2, y - 0.5, z - nz * 2],
        Rn.r(0.42, 0.72),
        Rn,
        Rn.b(0.6),
        0.5,
      );
      if (Rn.b(d.k === 'hang' ? 0.62 : d.k === 'crown' ? 0.12 : 0.34)) {
        const n = d.k === 'hang' ? Rn.i(3, 8) : Rn.i(1, 4);
        for (let q = 0; q < n; q++)
          L.card(
            [x + nx * (0.22 + Rn.r(0, 0.16)), y + 0.25 - q * 0.55, z + nz * (0.22 + Rn.r(0, 0.16))],
            [x - nx * 3, y - q * 0.55 - 1, z - nz * 3],
            Rn.r(0.3, 0.52) * (1 - q * 0.05),
            Rn,
            Rn.b(0.4),
            0.4 + q * 0.12,
          );
      }
    }
    void cc;
    if (!d.top) return;
    /* the ceiling glows */ const up = Object.values(TV_).find(v => v.y0 === d.top),
      U = twO(up);
    g.mat(K.timber, 0xd8a468, 0.5, 0, 0.03);
    twCap(g, U, 0.9, d.top - 0.56, false);
    warm(0.42, 0xffc98a);
    for (const [o, w] of [
      [-1.6, 0.14],
      [-5.2, 0.1],
    ])
      twBand(g, U, o, d.top - 0.575, o - w, d.top - 0.575);
    /* struts */ bronze(1.5);
    const h0 = y,
      h1 = d.top - 0.5,
      sx = Math.min(d.hw, up.hw) - 2.2,
      sz = Math.min(d.hd, up.hd) - 1.9,
      cx = ((d.cx || 0) + (up.cx || 0)) / 2,
      cz = ((d.cz || 0) + (up.cz || 0)) / 2;
    for (const [a, b] of [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      const X = cx + a * sx * 0.8,
        Z = cz + b * sz * 0.86;
      for (const q of [-1, 1])
        g.tube(
          [
            [X, h0, Z],
            [X + q * 2.3, h1, Z + b * 0.5],
          ],
          0.19,
          6,
          0.13,
        );
    }
    g.tube(
      [
        [cx, h0, cz + sz * 0.9],
        [cx - 2.0, h1, cz + sz],
      ],
      0.19,
      6,
      0.13,
    );
    g.tube(
      [
        [cx, h0, cz + sz * 0.9],
        [cx + 2.0, h1, cz + sz],
      ],
      0.19,
      6,
      0.13,
    );
  });
  /* the foot: stone block with the door for cars on the left, glass hall on the right */
  stone(0xe6dac4, 0.55);
  g.box(-18.4, 0, -13.6, -8, 11.4, 13, 'dtf');
  g.extrude(rectPts(-18.4, 0, -8, 11.4), [rectPts(-16.2, 0.01, -10.6, 4.6)], 12.4, 13);
  g.mat(K.plaster, 0xe6e2d8, 0.6, 0, 0.016);
  g.quad([-16.2, 0, 5.6], [-10.6, 0, 5.6], [-10.6, 4.6, 5.6], [-16.2, 4.6, 5.6]);
  g.quad([-16.2, 0, 12.4], [-16.2, 0, 5.6], [-16.2, 4.6, 5.6], [-16.2, 4.6, 12.4]);
  g.quad([-10.6, 0, 5.6], [-10.6, 0, 12.4], [-10.6, 4.6, 12.4], [-10.6, 4.6, 5.6]);
  warm(0.5, 0xfff0d8);
  g.quad([-16.2, 4.6, 5.6], [-10.6, 4.6, 5.6], [-10.6, 4.6, 12.4], [-16.2, 4.6, 12.4]);
  g.mat(K.metal, 0x8a8e92, 0.4, 0.6);
  g.quad([-16.2, 0.06, 12.9], [-10.6, 0.06, 12.9], [-10.6, 0.06, 5.6], [-16.2, 0.06, 5.6]);
  stone(0xe6dac4, 0.55);
  stone(0xf2e9d8, 0.45);
  for (let y = 1.4; y < 11; y += 1.6) {
    g.box(-18.48, y, -13.68, -7.96, y + 0.07, 12.3, 'f');
    if (y > 4.8) g.box(-18.48, y, 12.3, -7.96, y + 0.07, 13.08, 'b');
    else {
      g.box(-18.48, y, 12.3, -16.4, y + 0.07, 13.08, 'b');
      g.box(-10.4, y, 12.3, -7.96, y + 0.07, 13.08, 'b');
    }
  }
  g.mat(K.stone, 0xf4ead6, 0.16);
  g.box(-8, 0, -11, 18, 0.95, 12, 'd');
  for (let i = 0; i < 5; i++) g.box(-4 + i * 0.02, 0, 12, 13 - i * 0.02, 0.95 - (i + 1) * 0.16, 12.9 + i * 0.42, 'bd');
  stone(0xefe4ce, 0.5);
  g.box(-8, 0.9, -11, 18, 11.4, -10.2);
  g.mat(K.timber, 0xd9ab70, 0.45, 0, 0.022);
  g.box(-8, 11.0, -11, 18, 11.4, 12);
  warm(0.4, 0xffcf96);
  for (const z of [-7, 0, 7]) g.box(-7, 10.94, z - 0.12, 17, 11.0, z + 0.12, 't');
  for (let i = 0; i < 6; i++) {
    const x = -5.6 + i * 4.6;
    twLotus(g, x, 0.1, 13.6, 11.3, 0.62, 9);
  }
  for (const z of [4.4, -4.8]) twLotus(g, 18.6, 0.1, z, 11.3, 0.62, 9);
  /* garage: four floors behind one sheet of glass, cars stand on them (09e and the vehicles' own renderer) */
  {
    const v = TV_.garage,
      R = twO(v, 3),
      fh = 4;
    for (let i = 0; i <= 4; i++) {
      const y = v.y0 + i * fh;
      g.mat(K.concrete, 0xcfc8ba, 0.5);
      twCap(g, R, 0, y - 0.32, false);
      g.mat(K.stone, 0x8f8a82, 0.22);
      if (i < 4) twCap(g, R, 0, y + 0.02, true);
      bronze(1.2);
      twBand(g, R, 0.16, y - 0.34, 0.16, y + 0.16);
      twBand(g, R, 0.16, y + 0.16, 0, y + 0.16);
      twBand(g, R, 0, y - 0.34, 0.16, y - 0.34);
      warm(0.36, 0xfff0d8);
      if (i) for (const z of [11.4, 6.4]) g.box(-16, y - 0.36, z - 0.07, 16, y - 0.325, z + 0.07, 't');
    }
    stone(0x5c5650, 0.6);
    g.box(-18.6, v.y0, -5, 18.6, v.y1 - 0.3, -4.6, 'btd');
    /* back and flanks: stone fins with dark gaps */ stone(TSTONE);
    const n = R.length - 1;
    for (let i = 0; i < n; i++) {
      const p = R[i],
        q = R[i + 1];
      if (Math.max(p[1], q[1]) > 3) continue;
      twBand(g, R, 0.02, v.y0, 0.02, v.y1 - 0.3, false, i, i + 1);
    }
    for (let i = 0; i < 9; i++) {
      const z = 2 - i * 1.75;
      for (const s of [-1, 1]) g.box(s > 0 ? 19 : -19.5, v.y0 + 0.2, z - 0.16, s > 0 ? 19.5 : -19, v.y1 - 0.4, z + 0.16);
    }
    for (let i = 0; i < 17; i++) g.box(-15.2 + i * 1.9 - 0.16, v.y0 + 0.2, -15, -15.2 + i * 1.9 + 0.16, v.y1 - 0.4, -14.5);
  }
  /* the ballroom: one storey of thirteen metres, clear glass, ribs that swell like a drum */
  {
    const v = TV_.drum,
      R = twO(v),
      m = R.length - 1;
    for (const [y, e] of [
      [v.y0, 0.9],
      [v.y1, 1.1],
    ]) {
      stone();
      twBand(g, R, e, y - 0.55, e, y + 0.2);
      twBand(g, R, e, y + 0.2, 0, y + 0.2);
      twBand(g, R, 0, y - 0.55, e, y - 0.55);
      warm(0.36, 0xffc27a);
      twBand(g, R, e + 0.012, y - 0.5, e + 0.012, y - 0.42);
    }
    g.mat(K.wood, 0xc88a52, 0.3);
    twCap(g, R, 0, v.y0 + 0.05, true, 0.6);
    g.mat(K.timber, 0xe0b070, 0.5, 0, 0.035);
    twCap(g, R, 0, v.y1 - 0.5, false);
    bronze(1.3);
    for (let i = 0; i < m; i += 2) {
      const q = R[i],
        P = [];
      for (let k = 0; k <= 6; k++) {
        const u = k / 6,
          o = 0.14 + 0.85 * Math.sin(u * PI);
        P.push([q[0] + q[2] * o, lerp(v.y0 + 0.1, v.y1 - 0.1, u), q[1] + q[3] * o]);
      }
      g.tube(P, 0.1, 4);
    }
    for (const u of [0.34, 0.68])
      twBand(g, R, 0.1 + 0.85 * Math.sin(u * PI), lerp(v.y0, v.y1, u) - 0.07, 0.1 + 0.85 * Math.sin(u * PI), lerp(v.y0, v.y1, u) + 0.07);
    /* chandeliers as they look from the bay */ warm(0.5, 0xffd9a0);
    for (const [x, z, r] of [
      [-7, 2, 1.0],
      [0.4, 3.2, 1.5],
      [7.6, 2, 1.0],
    ])
      g.ball(x, v.y1 - 4.4, z, r, r * 1.1, 8, 4, null, -0.9);
    g.mat(K.plaster, 0xf0dcb8, 0.6, 0, 0.02);
    g.box(-9, v.y0, -5.3, 9, v.y1 - 0.5, -5.0, 'btd');
  }
  /* lounge under the pad, the roof that carries it, struts like stalks */
  {
    const v = TV_.lounge,
      R = twO(v);
    twFac(F, g, R, 0, v.y0, v.y1, 1, FL.glass, 2.6, [1.05, 1, 0.92], 77, 1);
    stone();
    twBand(g, R, 1.5, v.y1 - 0.1, 1.7, v.y1 + 0.5);
    twBand(g, R, 0, v.y1 - 0.1, 1.5, v.y1 - 0.1);
    twCap(g, R, 1.7, v.y1 + 0.5, true);
    warm(0.4);
    twBand(g, R, 1.72, v.y1 + 0.02, 1.73, v.y1 + 0.1);
    bronze(1.4);
    const P = TPAD;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        s = Math.sin(a),
        c = Math.cos(a);
      g.tube(
        [
          [s * 4.2, v.y1 + 0.4, P.z - 2 + c * 3.4],
          [s * 5.0, v.y1 + 4, P.z - 1.2 + c * 4.4],
          [s * (P.R - 0.9), P.y - 0.5, P.z + c * (P.R - 0.9)],
        ],
        0.17,
        6,
        0.12,
      );
    }
    g.push();
    g.sub(P.x, 0, P.z, 0);
    const gl = [];
    padTop(g, P.R, P.y, { t: 0.5, under: 1, net: 1, em: 0.012, glow: gl, col: 0x46505a });
    g.pop();
    TWR.padGlow = gl.map(q => [q[0] + P.x, q[1], q[2] + P.z, ...q.slice(3)]);
    bronze(1.3);
    g.lathe(
      0,
      P.z,
      [
        [P.R - 0.02, P.y - 0.62],
        [P.R + 0.16, P.y - 0.45],
        [P.R + 0.16, P.y - 0.12],
        [P.R - 0.02, P.y - 0.04],
      ],
      40,
    );
    /* lift tower and the way across to the pad */ stone();
    g.box(-1.9, 145, -11.2, 1.9, 163.6, -7.6, 'd');
    g.box(-2.2, 163.6, -11.5, 2.2, 163.95, -7.1);
    g.mat(K.metal, 0xb9bec2, 0.3, 0.8);
    g.box(-0.75, P.y, -7.6, 0.75, P.y + 2.25, -7.56, 'b');
    warm(0.6);
    g.box(-0.6, P.y + 2.45, -7.6, 0.6, P.y + 2.58, -7.52, 'b');
    g.mat(K.stone, 0xbdb3a2, 0.5);
    g.box(-1.9, P.y - 0.3, -7.6, 1.9, P.y, P.z - P.R + 0.5);
  }
  twPool(g, H);
  twShrine(g);
  twSari(g);
  const Cl = twCloth();
  twCrest(g);
  twSiteFar(g, L, Rn);
  /* glass that is looked through: hall, garage, ballroom, pool */
  {
    H.mat(0, 0xffffff, 0.5);
    const v = TV_.garage,
      R = twO(v, 3);
    let a = -1;
    for (let i = 0; i < R.length - 1; i++)
      if (Math.min(R[i][1], R[i + 1][1]) >= 1.5) twBand(H, R, 0.02, v.y0 + 0.1, 0.02, v.y1 - 0.3, false, i, i + 1);
    void a;
    twBand(H, twO(TV_.drum), 0.02, TV_.drum.y0, 0.02, TV_.drum.y1);
    H.quad([-8, 0.95, 12], [18, 0.95, 12], [18, 11, 12], [-8, 11, 12]);
    H.quad([18, 0.95, 12], [18, 0.95, -10.2], [18, 11, -10.2], [18, 11, 12]);
  }
  const add = (geo, mat, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = o.cast !== false;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.userData.lm = 'tower far ' + o.n;
    if (geo.index) onceOnGPU(geo);
    if (o.order) m.renderOrder = o.order;
    scene.add(m);
    TWR.far.push(m);
    return m;
  };
  add(g.geo(), MAT.kit, { n: 'kit' });
  add(F.geo(), MAT.fac, { n: 'glass storeys' });
  add(twLeaves(L), MAT.leaf, { n: 'leaves' });
  twGlass();
  add(H.geo(), TWR.glass, { n: 'clear glass', cast: false, order: 28 });
  add(Cl, TWR.cloth, { n: 'cloth', cast: false, order: 27 });
  void W;
}
/* leaf cards from the house's frame to the world */
function twLeaves(L) {
  const q = L.geo(),
    a = q.attributes.position.array,
    b = q.attributes.normal.array;
  for (let i = 0; i < a.length; i += 3) {
    const p = twW(a[i], a[i + 2]),
      x = b[i],
      z = b[i + 2];
    a[i] = p[0];
    a[i + 1] += CURB;
    a[i + 2] = p[1];
    b[i] = x * TWR.c + z * TWR.s;
    b[i + 2] = -x * TWR.s + z * TWR.c;
  }
  q.computeBoundingSphere();
  return q;
}
/* clear glass: what it mirrors of the sky, nearly nothing else. By day more mirror than window */
function twGlass() {
  if (TWR.glass) return;
  TWR.glass = patch(
    std({
      color: 0x10181a,
      roughness: 0.04,
      transparent: true,
      opacity: 0.2,
      envMapIntensity: 1.25,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    'twglass',
    {
      phys: 'material.specularColor=vec3(.09);',
      norm: 'if(dot(normal,normalize(vViewPosition))<0.) normal=-normal;',
      emis: 'float fr=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),3.); diffuseColor.a=mix(.10,.80,fr);',
    },
  );
}
/* the cloth between the bars: a web of bronze thread with the eyes of peacock feathers woven into it, half open to the light. After dark light runs along the thread */
function twCloth() {
  const T = twRibSteps(2.35),
    n = T.length - 1,
    M = 6,
    P = [],
    N = [],
    U = [],
    I = [];
  let s = 0,
    p0 = null;
  for (let i = 0; i <= n; i++) {
    const m = twRib(T[i]);
    if (p0) s += hyp(m[0] - p0[0], m[1] - p0[1], m[2] - p0[2]);
    p0 = m;
    for (let j = 0; j <= M; j++) {
      const q = twRib(T[i], (j / M) * 2 - 1, 0.05),
        [x, z] = twW(q[0], q[2]);
      P.push(x, q[1] + CURB, z);
      N.push(q[3] * TWR.c + q[4] * TWR.s, 0, -q[3] * TWR.s + q[4] * TWR.c);
      U.push(s, q[1] - m[1]);
      if (i < n && j < M) {
        const a = i * (M + 1) + j,
          b = a + M + 1;
        I.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeBoundingSphere();
  if (!TWR.cloth)
    TWR.cloth = patch(
      std({ color: 0xffffff, roughness: 0.38, metalness: 0.8, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
      'twcloth',
      {
        vp: 'varying vec2 vSu;',
        vb: 'vSu=uv;',
        fp: 'varying vec2 vSu; float ln_(float d,float r,float t,float w){ return 1.-smoothstep(t,t+w+1e-4,abs(d-r)); }',
        map: `vec2 q_=vSu/1.7; float rw_=floor(q_.y*1.15); vec2 f_=vec2(fract(q_.x+.5*mod(rw_,2.))-.5,(fract(q_.y*1.15)-.5)/1.15); float d_=length(f_*vec2(1.,1.12)),w_=fwidth(q_.x)+fwidth(q_.y),fa_=smoothstep(.10,.45,w_); float rg_=max(ln_(d_,.40,.018,w_),max(ln_(d_,.27,.016,w_),ln_(f_.x+f_.y*.0,.5*sign(f_.x),.012,w_)*.7)),ey_=1.-smoothstep(.13,.131+w_,d_); vec2 h_=fract(vSu*vec2(9.,9.)+vec2(vSu.y*9.,-vSu.x*9.))-.5; float wv_=.30+.22*(1.-smoothstep(.10,.34,length(h_)))*(1.-smoothstep(.02,.12,w_)); float al_=mix(max(max(rg_,ey_)*.95,wv_),.46,fa_); vec3 gd_=vec3(.72,.43,.16),tl_=mix(vec3(.03,.42,.40),vec3(.03,.07,.38),1.-smoothstep(.05,.09,d_)); diffuseColor=vec4(mix(gd_*(.75+.4*rg_),tl_,ey_*(1.-fa_)),al_);`,
        norm: 'if(!gl_FrontFacing) normal=-normal;',
        emis: `float s1_=max(0.,.5+.5*sin(uTime*.9-vSu.x*.148)),sh_=.35+.9*s1_*s1_*s1_*s1_; totalEmissiveRadiance+=(gd_*vec3(1.5,1.1,.7)*(.10+rg_*.95*(1.-fa_)+.30*fa_)+tl_*ey_*3.2*(1.-fa_))*sh_*uLampK*uGlow*.62;`,
      },
    );
  return g;
}
/* a round pillar that opens like a lotus under the beam */
function twLotus(g, x, y0, z, y1, r, seg) {
  g.mat(K.stone, 0xf6eedd, 0.45);
  const h = y1 - y0;
  g.lathe(
    x,
    z,
    [
      [r * 1.75, y0],
      [r * 1.75, y0 + 0.35],
      [r * 1.35, y0 + 0.55],
      [r * 1.5, y0 + 0.75],
      [r, y0 + 1.05],
      [r * 0.84, y0 + h * 0.55],
      [r * 0.92, y1 - 2.1],
      [r * 1.25, y1 - 1.7],
      [r * 1.05, y1 - 1.45],
      [r * 1.7, y1 - 0.7],
      [r * 2.35, y1 - 0.12],
      [r * 2.35, y1],
    ],
    seg,
  );
  g.mat(K.brass, 0xd8a850, 0.5, 0.8);
  g.lathe(
    x,
    z,
    [
      [r * 0.93, y1 - 2.35],
      [r * 1.05, y1 - 2.25],
      [r * 0.93, y1 - 2.15],
    ],
    seg,
  );
}
/* the pool hangs out over the corner as a tub of glass, lit from inside */
function twPool(g, H) {
  const y = 58.2,
    x0 = -22.6,
    x1 = -8.2,
    z0 = 9.2,
    z1 = 16.4;
  g.mat(K.stone, 0xf4ecdc, 0.3);
  g.box(x0 - 0.5, y - 0.02, z0 - 0.5, x1 + 0.5, y + 0.1, z0, 'd');
  g.box(x1, y - 0.02, z0, x1 + 0.5, y + 0.1, z1 - 0.3, 'd');
  /* water: sides and bottom glow in the blue of tiles */ g.mat(K.ceramic, 0x37b8c4, 0.2, 0, 0.055);
  g.quad([x0, y - 1.7, z1], [x1, y - 1.7, z1], [x1, y - 0.06, z1], [x0, y - 0.06, z1]);
  g.quad([x0, y - 1.7, z0], [x0, y - 1.7, z1], [x0, y - 0.06, z1], [x0, y - 0.06, z0]);
  g.quad([x1, y - 1.7, z1], [x1, y - 1.7, z0], [x1, y - 0.06, z0], [x1, y - 0.06, z1]);
  g.quad([x0, y - 1.7, z0], [x1, y - 1.7, z0], [x1, y - 1.7, z1], [x0, y - 1.7, z1]);
  g.mat(K.ceramic, 0x2fa2b4, 0.06, 0, 0.035);
  g.quad([x0, y - 0.07, z1], [x1, y - 0.07, z1], [x1, y - 0.07, z0], [x0, y - 0.07, z0]);
  H.mat(0, 0xffffff, 0.5);
  H.box(x0 - 0.06, y - 1.78, z0, x1 + 0.06, y + 0.55, z1 + 0.06, 'btd');
  g.mat(K.metal, [0.2, 0.12, 0.06], 0.35, 0.85);
  for (const [a, b, c, d] of [
    [x0 - 0.1, z1 + 0.02, x1 + 0.1, z1 + 0.12],
    [x0 - 0.12, z0, x0 - 0.02, z1 + 0.1],
  ]) {
    g.box(a, y - 1.86, b, c, y - 1.72, d);
    g.box(a, y + 0.5, b, c, y + 0.56, d);
  }
  for (let i = 0; i < 4; i++) {
    const x = lerp(x0 + 0.6, x1 - 0.6, i / 3);
    g.tube(
      [
        [x, y - 1.8, z1 - 0.2],
        [x * 0.55, y - 7.4, 8.4],
      ],
      0.13,
      5,
    );
  }
}
/* a small lit niche for prayer on the third garden, facing sunrise. A lamp, bells, marigolds: no more is shown */
function twShrine(g) {
  const y = 116.62,
    z = 7.4;
  g.mat(K.sandstone, 0xffffff, 0.5);
  g.box(-2.5, y, z - 2.2, 2.5, y + 0.5, z + 1.1);
  g.box(-2.1, y + 0.5, z - 2.0, 2.1, y + 0.8, z + 0.7);
  g.extrude(rectPts(-1.9, y + 0.8, 1.9, y + 4.5), [pointedArch(-1.05, 1.05, y + 0.82, y + 2.6, y + 3.7, 5)], z - 0.3, z + 0.25);
  g.box(-1.9, y + 0.8, z - 1.9, -1.5, y + 4.5, z - 0.3);
  g.box(1.5, y + 0.8, z - 1.9, 1.9, y + 4.5, z - 0.3);
  g.box(-1.9, y + 4.5, z - 1.9, 1.9, y + 4.75, z + 0.4);
  let h = 4.75;
  for (let i = 0; i < 5; i++) {
    const w = 1.62 - i * 0.28;
    g.box(-w, y + h, z - 0.85 - w * 0.8, w, y + h + 0.34, z - 0.85 + w * 0.8);
    h += 0.34;
  }
  g.mat(K.brass, 0xe0a83c, 0.4, 0.85);
  g.lathe(
    0,
    z - 0.85,
    [
      [0.26, y + h],
      [0.34, y + h + 0.16],
      [0.12, y + h + 0.34],
      [0.2, y + h + 0.46],
      [0.02, y + h + 0.8],
    ],
    10,
  );
  g.mat(K.ceramic, 0xffae54, 0.6, 0, 0.16);
  g.quad([-1.5, y + 0.8, z - 1.6], [1.5, y + 0.8, z - 1.6], [1.5, y + 4.4, z - 1.6], [-1.5, y + 4.4, z - 1.6]);
  g.mat(K.ceramic, 0xffd9a0, 0.5, 0, 0.5);
  g.ball(0, y + 1.35, z - 1.1, 0.16, 0.24, 8, 4, null, -0.9);
}
/* the end of the sari: two slanting families of bars between gold borders */
function twSari(g) {
  const T = twRibSteps(2.35),
    n = T.length - 1,
    M = 5,
    P = (i, j, o = 0) => {
      const q = twRib(T[clamp(i, 0, n)], (j / M) * 2 - 1, o);
      return [q[0], q[1], q[2]];
    };
  /* borders: a broad one below, a narrow one above, each with a line of light */ for (const [j, r] of [
    [0, 0.24],
    [M, 0.17],
  ]) {
    g.mat(K.brass, 0xd9a748, 0.38, 0.9);
    const L = [];
    for (let i = 0; i <= n; i++) L.push(P(i, j));
    g.tube(L, r, 5);
    g.mat(K.ceramic, 0xffc060, 0.4, 0, 0.55);
    g.tube(
      L.map((p, i) => {
        const q = twRib(T[i]);
        return [p[0] + q[3] * r * 1.05, p[1] + (j ? -0.12 : 0.16), p[2] + q[4] * r * 1.05];
      }),
      0.055,
      3,
    );
  }
  g.mat(K.brass, 0xd9a748, 0.4, 0.9);
  {
    const L = [];
    for (let i = 0; i <= n; i++) L.push(P(i, 0.55));
    g.tube(L, 0.07, 3);
  }
  /* arms that hold it to the floors */ g.mat(K.metal, [0.2, 0.12, 0.06], 0.4, 0.85);
  for (let i = 2; i < n - 1; i += 4)
    for (const j of [1, 4]) {
      const p = P(i, j);
      g.tube([p, [p[0] * 0.72, p[1] - 0.8, p[2] * 0.7]], 0.1, 4, 0.14);
    }
}
/* gold ring, turquoise, deep blue. Drawn round the current origin, facing +z, and again from behind */
function twEye(g, r, seg) {
  const R = (a, b, z0, z1) => {
    let p = -1;
    for (let i = 0; i <= seg; i++) {
      const t = (i / seg) * TAU,
        c = Math.cos(t),
        s = Math.sin(t),
        v = g.vert(c * a, s * a, z0, 0, 0, 1, c * a, s * a);
      g.vert(c * b, s * b, z1, 0, 0, 1, c * b, s * b);
      if (p >= 0) {
        g.tri(p, p + 1, v + 1);
        g.tri(p, v + 1, v);
      }
      p = v;
    }
  };
  for (const k of [0, 1]) {
    g.push();
    if (k) g.sub(0, 0, 0, PI);
    g.mat(K.brass, 0xe2b04c, 0.35, 0.9);
    R(r * 0.74, r, 0.05, 0.02);
    g.mat(K.ceramic, TTEAL, 0.3, 0, 0.1);
    R(r * 0.36, r * 0.74, 0.035, 0.05);
    g.mat(K.ceramic, 0x20328f, 0.3, 0, 0.09);
    R(0, r * 0.36, 0.055, 0.035);
    g.pop();
  }
}
/* the fan of feathers on the roof: what tells this house from all others */
function twCrest(g) {
  const N = 11,
    B = [0, 148.6, -11.6];
  TWR.eyes = [];
  TWR.fan = [];
  for (let i = 0; i < N; i++) {
    const u = (i / (N - 1)) * 2 - 1,
      a = u * 1.22,
      l = 27.5 - 6.5 * u * u,
      P = [];
    for (let k = 0; k <= 9; k++) {
      const t = k / 9,
        q = a * (0.62 + 0.38 * t);
      P.push([B[0] + Math.sin(q) * l * t + u * 2.2 * (1 - t), B[1] + Math.cos(q) * l * t, B[2] - 2.1 * t * t - 0.4 * Math.abs(u)]);
    }
    g.mat(K.metal, [0.34, 0.19, 0.08], 0.32, 0.9);
    g.tube(P, 0.26, 6, 0.1);
    const e = P[9],
      ang = a;
    /* the vane: thin sheets of green bronze on both sides of the quill, narrow below, broad under the eye */ {
      const nv = 7,
        W = t => 1.42 * Math.pow(Math.sin(clamp((t - 0.3) / 0.74, 0, 1) * PI * 0.8), 0.8) + 0.05,
        at = t => {
          const m = clamp(t, 0, 1) * 9,
            j = Math.min(8, Math.floor(m));
          return [0, 1, 2].map(c => lerp(P[j][c], P[j + 1][c], m - j));
        };
      for (const s of [-1, 1]) {
        g.mat(K.metal, i & 1 ? [0.05, 0.19, 0.17] : [0.07, 0.24, 0.2], 0.36, 0.7, 0.012);
        g.sheet(
          2,
          nv,
          (u, v) => {
            const t = lerp(0.94, 0.32, v),
              p = at(t),
              w = W(t) * u;
            return [
              p[0] + (Math.cos(ang) * s * w + Math.sin(ang) * w * 0.55),
              p[1] + (-Math.sin(ang) * s * w + Math.cos(ang) * w * 0.55),
              p[2] - 0.05 - 0.1 * u,
              0.75 + 0.4 * (1 - u),
            ];
          },
          (u, v) => [u * 1.5, v * 14],
          { back: 1 },
        );
      }
    }
    TWR.fan.push([P, ang]);
    g.push();
    g.sub(e[0], e[1] + 0.1, e[2], 0);
    twEye(g, 1.62, 18);
    g.mat(K.ceramic, 0xffc060, 0.4, 0, 0.5);
    const C = [];
    for (let k = 0; k <= 20; k++) {
      const t = (k / 20) * TAU;
      C.push([Math.cos(t) * 1.7, Math.sin(t) * 1.7, 0]);
    }
    g.tube(C, 0.05, 3);
    g.pop();
    TWR.eyes.push([e[0], e[1] + 0.1, e[2]]);
  }
  /* two hoops tie the feathers together, a lamp for aircraft on the highest */ g.mat(K.metal, [0.34, 0.19, 0.08], 0.32, 0.9);
  for (const t of [0.4, 0.66]) {
    const L = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 10 - 1,
        a = u * 1.22,
        l = 27.5 - 6.5 * u * u,
        q = a * (0.62 + 0.38 * t);
      L.push([Math.sin(q) * l * t + u * 2.2 * (1 - t), B[1] + Math.cos(q) * l * t, B[2] - 2.1 * t * t - 0.4 * Math.abs(u)]);
    }
    g.tube(L, 0.12, 5);
  }
  g.mat(K.stone, 0xe9dfcc, 0.5);
  g.box(-3.4, 144.4, -13.0, 3.4, 149.2, -10.4);
  const T = TWR.eyes[(N - 1) / 2];
  g.mat(K.metal, 0xd0d0ca, 0.5, 0.3);
  g.tube(
    [
      [T[0], T[1] + 1.7, T[2]],
      [T[0], T[1] + 3.4, T[2]],
    ],
    0.05,
    5,
  );
  g.mat(K.ceramic, 0xff3018, 0.4, 0, 0.9);
  g.ball(T[0], T[1] + 3.5, T[2], 0.16, 0.2, 6, 3, null, -0.9);
  TWR.beacon = [T[0], T[1] + 3.6, T[2]];
}
/* what the plot looks like from the houses round it: paving, lawns, wall, palms as dark heads */
function twSiteFar(g, L, Rn) {
  const y = 0.03,
    w = TWR.w,
    zf = TWR.zf,
    zb = TWR.zb;
  g.mat(K.stone, 0xcbbfa8, 0.5);
  g.quad([-w, y, zf + 0.6], [w, y, zf + 0.6], [w, y, zb], [-w, y, zb]);
  g.mat(K.grass, 0xffffff, 0.9);
  for (const [a, b, c, d] of [
    [-31, 17, -13.4, 36],
    [13.4, 15.5, 31, 36],
    [-31, -32, -20.5, 13],
    [20.5, -32, 31, 12],
  ])
    g.quad([a, y + 0.05, d], [c, y + 0.05, d], [c, y + 0.05, b], [a, y + 0.05, b]);
  g.mat(K.paver, 0xb8b0a4, 0.5);
  {
    const S = 36,
      r0 = 5.1,
      r1 = 11.2,
      zc = 25.6;
    let p = -1;
    for (let i = 0; i <= S; i++) {
      const t = (i / S) * TAU,
        s = Math.sin(t),
        c = Math.cos(t),
        v = g.vert(s * r1, y + 0.015, zc + c * Math.min(r1, 11.4), 0, 1, 0, s * r1, c * r1);
      g.vert(s * r0, y + 0.015, zc + c * r0, 0, 1, 0, s * r0, c * r0);
      if (p >= 0) {
        g.tri(p, v, v + 1);
        g.tri(p, v + 1, p + 1);
      }
      p = v;
    }
    g.quad([-3.9, y + 0.02, zf + 3.4], [3.9, y + 0.02, zf + 3.4], [3.9, y + 0.02, 34.5], [-3.9, y + 0.02, 34.5]);
    g.quad([-16.6, y + 0.02, 22], [-10.2, y + 0.02, 24], [-10.6, y + 0.02, 13], [-16.4, y + 0.02, 13]);
  }
  /* wall round the garden */ const wall = (x0, z0, x1, z1) => {
    const l = hyp(x1 - x0, z1 - z0),
      a = Math.atan2(-(z1 - z0), x1 - x0);
    g.push();
    g.sub((x0 + x1) / 2, 0, (z0 + z1) / 2, a);
    g.mat(K.sandstone, 0xfff4e0, 0.55);
    g.box(-l / 2, 0, -0.2, l / 2, 2.35, 0.2, 'd');
    g.mat(K.stone, 0xefe4cf, 0.5);
    g.box(-l / 2, 2.35, -0.28, l / 2, 2.52, 0.28);
    g.pop();
  };
  wall(-w, zf, -5.9, zf);
  wall(9.4, zf, w, zf);
  wall(-w, zb, -w, zf);
  wall(w, zb, w, zf);
  wall(-w, zb, w, zb);
  for (const [x, z] of TPALM) {
    g.mat(K.palm, 0xe8dccb, 0.8);
    g.tube(
      [
        [x, 0, z],
        [x + 0.5, 4.5, z],
        [x + 1.2, 8.4, z + 0.1],
      ],
      0.2,
      5,
      0.12,
    );
    g.mat(K.grass, [0.22, 0.34, 0.12], 0.9);
    g.ball(x + 1.2, 8.3, z + 0.1, 1.9, 1.0, 7, 3, null, -0.5);
  }
  for (const [x, yy, z, s] of TTREE) {
    g.mat(K.bark, 0xd8c8b4, 0.8);
    g.tube(
      [
        [x, yy, z],
        [x + 0.05, yy + 2.6 * s, z],
      ],
      0.16 * s + 0.03,
      5,
      0.09,
    );
    g.mat(K.grass, [0.17, 0.28, 0.1], 0.9);
    const b = g.v;
    g.ball(x, yy + 4.7 * s, z, 2.3 * s, 1.35 * s, 8, 4, null, -0.85);
    twTuft(g, b, x, yy + 4.7 * s, z, 0.3);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4,
        e = Rn.r(-0.3, 1.2),
        q = Rn.r(0.75, 1.1);
      L.card(
        [x + Math.cos(a) * Math.cos(e) * 3.3 * s * q, yy + (4.9 + Math.sin(e) * 1.7 * q) * s, z + Math.sin(a) * Math.cos(e) * 3.3 * s * q],
        [x, yy + 4.2 * s, z],
        1.15 * s,
        Rn,
        i % 2 === 0,
        0.5,
      );
    }
  }
}
/* palms on the ground and round the pool, small trees in every garden: x, height of the floor, z, size */
const TPALM = [
    [-24, 30],
    [-27, 22],
    [24, 30],
    [27, 22],
    [-26, 6],
    [26, 4],
    [-27, -10],
    [27, -12],
    [22, 14.5],
    [-22.5, 15.5],
  ],
  TTREE = [
    [-15, 28.4, 9.5, 0.82],
    [-9, 28.4, 12, 0.74],
    [14.5, 28.4, 10, 0.86],
    [8, 28.4, 12.2, 0.72],
    [15.6, 28.4, -4, 0.8],
    [-15.6, 28.4, -5, 0.8],
    [1, 28.4, 11.4, 0.6],
    [-12, 80.8, 8.6, 0.62],
    [14, 80.8, 8.8, 0.66],
    [6, 80.8, 10.4, 0.58],
    [-4, 80.8, 10.6, 0.56],
    [14.6, 80.8, -5, 0.6],
    [-11.8, 80.8, -4, 0.6],
    [-10.5, 116.6, 9.6, 0.68],
    [10.4, 116.6, 9.8, 0.68],
    [-11.6, 116.6, -3, 0.62],
    [11.6, 116.6, -4, 0.62],
    [12.6, 145.2, 6.6, 0.5],
    [-9.6, 145.2, 6.4, 0.5],
    [30, 0, -22, 1.1],
    [-29, 0, -24, 1.15],
    [29.5, 0, 12, 1],
    [-29.6, 0, -2, 1],
  ];
/* ---------- solid for walkers, cars and rotor blades ---------- */
function twSolids() {
  const add = (x0, z0, x1, z1, h) => {
      const [x, z] = twW((x0 + x1) / 2, (z0 + z1) / 2);
      return addSolid(x, z, (x1 - x0) / 2, (z1 - z0) / 2, TWR.yaw, h + CURB);
    },
    w = TWR.w;
  add(-18.5, -13.8, -8, 13.1, 11.4);
  add(-8, -11.2, 18.1, 12.1, 11.4);
  for (let i = 0; i < 6; i++) {
    const [x, z] = twW(-5.6 + i * 4.6, 13.6);
    addPost(x, z, 1.05, 11);
  }
  for (const z of [4.4, -4.8]) {
    const [x, q] = twW(18.6, z);
    addPost(x, q, 1.05, 11);
  }
  for (const [a, b, c, d] of [
    [-w, TWR.zf, -5.9, TWR.zf],
    [9.4, TWR.zf, w, TWR.zf],
    [-w, TWR.zb, w, TWR.zb],
    [-w, TWR.zb, -w, TWR.zf],
    [w, TWR.zb, w, TWR.zf],
  ])
    add(Math.min(a, c) - 0.25, Math.min(b, d) - 0.25, Math.max(a, c) + 0.25, Math.max(b, d) + 0.25, 2.5);
  for (const [x, z] of TPALM) {
    const q = twW(x, z);
    addPost(q[0], q[1], 0.3, 8);
  }
  for (const [x, y, z, s] of TTREE)
    if (!y) {
      const q = twW(x, z);
      addPost(q[0], q[1], 0.3 * s, 7);
    }
  {
    const q = twW(0, 25.6);
    addPost(q[0], q[1], 5.0, 0.75);
  }
  TWR.gate = add(-4.6, TWR.zf - 1.16, 4.6, TWR.zf - 0.8, 2.4);
  /* gate posts, guard's house, the birds on their plinths, pillars of the canopy, vases */ const zf = TWR.zf;
  for (const s of [-1, 1]) {
    add(s * 5.2 - 0.72, zf - 0.72, s * 5.2 + 0.72, zf + 0.72, 3.5);
    const q = twW(4.5 + s * 9.2, 17.1);
    addSolid(q[0], q[1], 1.25, 1.6, TWR.yaw - s * 0.3, 2.6 + CURB);
    const c = twW(4.5 + s * 5.5, 19.4);
    addPost(c[0], c[1], 0.46, 7);
  }
  add(5.9, zf - 2.6, 9.6, zf - 0.05, 3);
  for (const x of [-3.2, 12.4]) {
    const q = twW(x, 15);
    addPost(q[0], q[1], 0.62, 1.3);
  }
}
/* for the helicopter and for feet: every storey and every garden floor as a box in the house's own frame [x0, z0, x1, z1, y0, y1] */
function twBoxes() {
  const B = [],
    b = (v, y0, y1, o = 0) =>
      B.push([(v.cx || 0) - v.hw - o, (v.cz || 0) - v.hd - o, (v.cx || 0) + v.hw + o, (v.cz || 0) + v.hd + o, y0 + CURB, y1 + CURB]);
  B.push([-18.4, -13.8, 18, 13, 0, 11.4 + CURB]);
  for (const v of Object.values(TV_))
    if (v.ell)
      for (const [a, c] of [
        [1, 0.42],
        [0.76, 0.78],
        [0.42, 1],
      ])
        B.push([
          (v.cx || 0) - v.hw * a,
          (v.cz || 0) - v.hd * c,
          (v.cx || 0) + v.hw * a,
          (v.cz || 0) + v.hd * c,
          v.y0 + CURB,
          v.y1 + 0.5 + CURB,
        ]);
    else b(v, v.y0, v.y1, 0.5);
  for (const d of TD_)
    if (d.k === 'pool')
      B.push(
        [-22.1, d.cz - d.hd - 0.1, -8.2, 9.2, d.y - 1.05 + CURB, d.y + CURB],
        [-8.2, d.cz - d.hd - 0.1, d.cx + d.hw + 0.1, d.cz + d.hd + 0.1, d.y - 1.05 + CURB, d.y + CURB],
        [-22.6, 9.2, -8.2, 16.4, d.y - 1.8 + CURB, d.y - 0.36 + CURB],
      );
    else b(d, d.y - 1.05, d.y, 0.1);
  for (const c of TCORE) B.push([c[0], c[1], c[2], c[3], 0, c[4] + CURB]);
  B.push([-1.9, -11.2, 1.9, -7.6, 140, 163.95 + CURB]);
  B.push([-3.6, -13.2, 3.6, -10.4, 143, 150 + CURB]);
  for (const [x, y] of [
    [5, 177.5],
    [11.5, 174],
    [17, 168],
    [22.5, 161],
  ])
    B.push([-x, -14.6, x, -11.2, 150, y + CURB]);
  return B;
}
{
  const f = landmarkRoofs;
  landmarkRoofs = function () {
    f();
    TWR.lm = { x: TWR.x, z: TWR.z, c: TWR.c, s: TWR.s, R: 31, box: twBoxes(), rnd: [] };
    ROOF.lm.push(TWR.lm);
    const [x, z] = twW(TPAD.x, TPAD.z),
      y = TPAD.y + CURB;
    addDeck(x, z, TPAD.R, TPAD.R, 0, y, y, { r: TPAD.R });
    const [a, b] = twW(0, (TPAD.z - TPAD.R + 0.5 - 7.6) / 2);
    addDeck(a, b, 1.9, (TPAD.z - TPAD.R + 0.5 + 7.6) / 2, TWR.yaw, y, y);
    /* five steps up to the hall */ const [e, h] = twW(4.5, 13.3);
    addDeck(e, h, 8.4, 1.32, TWR.yaw, CURB + 0.9, CURB + 0.06);
  };
}
/* light on the ground and up the walls, baked with the street lamps */
for (const [x, z, i, r] of [
  [-12, 20, 1.3, 22],
  [12, 20, 1.3, 22],
  [0, 32, 0.9, 18],
  [-24, 0, 1.1, 22],
  [24, 0, 1.1, 22],
  [-10, -22, 1.1, 22],
  [12, -22, 1.1, 22],
  [0, 3, 1.5, 24],
]) {
  const q = twW(x, z);
  EXTRA_LIGHTS.push([q[0], q[1], i, r]);
}
/* points of light that still show from Nariman Point: along the sari, in the feathers' eyes, under each garden */
function twGlows() {
  const G = (TWR.glow = new Glows(330, { dynamic: true, min: 0.0011 })),
    T = twRibSteps(2.35),
    n = T.length - 1;
  TWR.gl = [];
  const add = (x, y, z, s, r, g, b, k, u) => {
    const q = twW(x, z);
    TWR.gl.push([G.n, r, g, b, k, u]);
    G.add(q[0], y + CURB, q[1], s, r, g, b);
  };
  for (let i = 0; i <= n; i++)
    for (const v of [-1, 1]) {
      const q = twRib(T[i], v, 0.4);
      add(q[0] + q[3] * 0.3, q[1], q[2] + q[4] * 0.3, 0.62, 1.5, 0.82, 0.26, 1, T[i]);
    }
  for (let i = 2; i < n; i += 2) {
    const q = twRib(T[i], 0, 0.5);
    add(q[0], q[1], q[2], 0.7, 0.1, 0.85, 0.8, 2, T[i]);
  }
  TWR.eyes.forEach((e, i) => {
    add(e[0], e[1], e[2], 2.1, 0.08, 0.95, 0.88, 3, i / 10);
    add(e[0], e[1], e[2] + 0.1, 0.8, 1.5, 0.9, 0.3, 1, i / 10);
  });
  add(...TWR.beacon, 1.5, 2.4, 0.12, 0.08, 4, 0);
  for (const d of TD_)
    if (d.top)
      for (const [a, b] of [
        [-0.6, 0.8],
        [0.6, 0.8],
        [0, 0.9],
        [-0.8, 0],
        [0.8, 0],
      ])
        add((d.cx || 0) + a * d.hw, d.top - 0.8, (d.cz || 0) + b * d.hd, 1.5, 1.05, 0.6, 0.22, 0, 0);
  for (const q of TWR.padGlow || []) add(q[0], q[1], q[2], q[3], q[4], q[5], q[6], 0, 0);
  G.commit();
  scene.add(G.mesh);
}
/* a slow shimmer runs up the cloth and through the fan, as when the bird shakes its tail */
function twShimmer() {
  const G = TWR.glow;
  if (!G) return;
  const t = GU.uTime.value,
    on = GU.uLampK.value > 0.02;
  G.mesh.visible = on;
  if (!on) return;
  const C = G.col.array;
  for (const [i, r, g, b, k, u] of TWR.gl) {
    let m = 1;
    if (k === 1) m = 0.55 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.9 - u * 22), 4);
    else if (k === 2) m = 0.25 + 1.1 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.9 - u * 22 + 1.6), 3);
    else if (k === 3) m = 0.6 + 0.5 * Math.sin(t * 1.3 - u * 5);
    else if (k === 4) m = Math.sin(t * 3.2) > 0.2 ? 1 : 0.06;
    C[i * 3] = r * m;
    C[i * 3 + 1] = g * m;
    C[i * 3 + 2] = b * m;
  }
  G.col.needsUpdate = true;
}
function buildTower() {
  twBuildFar();
  twSolids();
  twGlows();
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    buildTower();
  };
}
