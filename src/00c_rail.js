/* ============================================================
   00c  THE RAILWAY'S GROUND PLAN. A line is a reference curve with a distance s from the buffers; tracks, walls and platforms are offsets o beside it
        (+ = right hand going away from the terminus = east). Clears the way through the city's plots, and cuts the railway out of the ground sheets
   ============================================================ */
/* monotone cubic through knots [[s, v], ...]: no overshoot, no kinks */
function pchip(K) {
  const n = K.length,
    X = K.map(k => k[0]),
    Y = K.map(k => k[1]),
    h = [],
    d = [],
    m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) {
    h.push(X[i + 1] - X[i]);
    d.push((Y[i + 1] - Y[i]) / h[i]);
  }
  for (let i = 1; i < n - 1; i++)
    if (d[i - 1] * d[i] > 0) {
      const a = 2 * h[i] + h[i - 1],
        b = h[i] + 2 * h[i - 1];
      m[i] = (a + b) / (a / d[i - 1] + b / d[i]);
    }
  const end = (h0, h1, d0, d1) => {
    let v = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
    if (v * d0 <= 0) v = 0;
    else if (d0 * d1 <= 0 && Math.abs(v) > 3 * Math.abs(d0)) v = 3 * d0;
    return v;
  };
  if (n > 2) {
    m[0] = end(h[0], h[1], d[0], d[1]);
    m[n - 1] = end(h[n - 2], h[n - 3], d[n - 2], d[n - 3]);
  } else m[0] = m[1] = d[0];
  let c = 0;
  const f = s => {
    if (s <= X[0]) return Y[0];
    if (s >= X[n - 1]) return Y[n - 1];
    while (s < X[c]) c--;
    while (s >= X[c + 1]) c++;
    const H = h[c],
      t = (s - X[c]) / H,
      t2 = t * t,
      t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[c] + (t3 - 2 * t2 + t) * H * m[c] + (3 * t2 - 2 * t3) * Y[c + 1] + (t3 - t2) * H * m[c + 1];
  };
  f.s1 = X[n - 1];
  return f;
}
const RCL = 2.5,
  RWT = 0.45; /* track centre to wall, thickness of a retaining wall */
class RailLine {
  constructor(k, D) {
    this.k = k;
    this.p = Float64Array.from(D.p);
    this.n = D.p.length / 2;
    this.len = (this.n - 1) * 10;
    this.end = D.end;
    this.K = D.R;
    this.cover = D.cover;
    this.plat = D.plat;
    this.side = D.side;
    this.T = {};
    for (const t in D.T) this.T[t] = pchip(D.T[t]);
    this.L = this.wall(-1);
    this.E = this.wall(1);
  }
  /* rail level: straight grades with round ends */
  y(s) {
    const K = this.K;
    let y = K[0][1];
    for (let i = 1; i < K.length && s > K[i - 1][0]; i++) {
      const a = K[i - 1],
        b = K[i],
        t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1),
        e = 0.2,
        m = 1.25;
      y = a[1] + (b[1] - a[1]) * (t < e ? (m * t * t) / (2 * e) : t > 1 - e ? 1 - (m * (1 - t) ** 2) / (2 * e) : m * (t - e / 2));
    }
    return y;
  }
  /* point and unit direction at s, o to the right */
  at(s, o = 0, r = {}) {
    const p = this.p,
      u = clamp(s, 0, this.len) / 10,
      i = Math.min(this.n - 2, Math.floor(u)),
      t = u - i,
      a = Math.max(0, i - 1) * 2,
      b = i * 2,
      c = b + 2,
      d = Math.min(this.n - 1, i + 2) * 2,
      t2 = t * t,
      t3 = t2 * t;
    let q = 0;
    const f = (k, D) =>
      D
        ? 0.5 *
          (p[c + k] -
            p[a + k] +
            2 * (2 * p[a + k] - 5 * p[b + k] + 4 * p[c + k] - p[d + k]) * t +
            3 * (3 * p[b + k] - p[a + k] - 3 * p[c + k] + p[d + k]) * t2)
        : 0.5 *
          (2 * p[b + k] +
            (p[c + k] - p[a + k]) * t +
            (2 * p[a + k] - 5 * p[b + k] + 4 * p[c + k] - p[d + k]) * t2 +
            (3 * p[b + k] - p[a + k] - 3 * p[c + k] + p[d + k]) * t3);
    let dx = f(0, 1),
      dz = f(1, 1);
    q = Math.sqrt(dx * dx + dz * dz) || 1;
    dx /= q;
    dz /= q;
    const v = s < 0 ? s : s > this.len ? s - this.len : 0;
    r.x = f(0) - dz * o + dx * v;
    r.z = f(1) + dx * o + dz * v;
    r.dx = dx;
    r.dz = dz;
    return r;
  }
  /* place on a track, facing along it (its own direction, not the reference's) */
  on(t, s, r = {}) {
    const f = this.T[t],
      a = this.at(s, f(s), r),
      e = 0.5,
      k = (f(s + e) - f(s - e)) / (2 * e),
      dx = a.dx - a.dz * k,
      dz = a.dz + a.dx * k,
      l = Math.sqrt(dx * dx + dz * dz);
    r.dx = dx / l;
    r.dz = dz / l;
    r.y = this.y(s);
    return r;
  }
  wall(g) {
    const q = this.side[g < 0 ? 0 : 1],
      T = this.T;
    return s => {
      let o;
      if (typeof q === 'string') o = T[q](s);
      else if (g < 0) o = s < q[1] ? T[q[0]](s) : lerp(T[q[0]](q[1]), T[q[2]](s), clamp((s - q[1]) / 18, 0, 1));
      else o = Math.max(T[q[0]](s), T[q[2]](s));
      let w = RCL;
      for (const [a, b, ww, we] of this.plat) {
        const k = clamp(Math.min((s - a) / 4 + 1, (b - s) / 4 + 1), 0, 1);
        w = Math.max(w, RCL + k * (1.75 + (g < 0 ? ww : we) - RCL));
      }
      return o + g * w;
    };
  }
  covered(s) {
    for (const c of this.cover) if (s >= c[0] && s <= c[1]) return true;
    return false;
  }
}
const RAIL = { L: {}, near: new Grid(20), none: { L: null, s: 0, o: 0 } };
for (const k in RAILDATA.L) RAIL.L[k] = new RailLine(k, RAILDATA.L[k]);
{
  let id = 0;
  RAIL.idx = [];
  for (const k in RAIL.L) {
    const L = RAIL.L[k];
    for (let i = 0; i < L.n - 1; i++) {
      const s = i * 10 + 5,
        back = i ? 6 : 52,
        a = Math.min(L.L(s), i ? 0 : -38) - 5,
        b = Math.max(L.E(s), i ? 0 : 38) + 5,
        A = L.at(s - back, a),
        B = L.at(s - back, b),
        C = L.at(s + 6, a),
        D = L.at(s + 6, b),
        /* the first piece also covers the hall behind the buffers */ X = [A.x, B.x, C.x, D.x],
        Z = [A.z, B.z, C.z, D.z];
      RAIL.idx.push([L, i]);
      RAIL.near.addBox(Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), id++);
    }
  }
}
/* where a point lies beside the railway: { L, s, o }, or L = null when it is more than a few metres outside its walls. pad: metres outside the walls still counted */
const _rl = { L: null, s: 0, o: 0 },
  _rp = {};
function railAt(x, z, pad = 0, out = _rl) {
  out.L = null;
  const l = RAIL.near.at(x, z);
  if (!l) return out;
  let b = 1e9;
  for (const q of l) {
    const [L, i] = RAIL.idx[q],
      p = L.p,
      ax = p[i * 2],
      az = p[i * 2 + 1],
      ex = p[i * 2 + 2] - ax,
      ez = p[i * 2 + 3] - az,
      t = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez),
      u = clamp(t, i ? 0 : -1, i === L.n - 2 ? 2 : 1),
      d = hyp(ax + ex * u - x, az + ez * u - z);
    if (d < b) {
      b = d;
      out.L = L;
      out.s = (i + u) * 10;
    }
  }
  if (!out.L) return out;
  for (let i = 0; i < 2; i++) {
    out.L.at(out.s, 0, _rp);
    out.s += (x - _rp.x) * _rp.dx + (z - _rp.z) * _rp.dz;
  }
  out.L.at(out.s, 0, _rp);
  out.o = -(x - _rp.x) * _rp.dz + (z - _rp.z) * _rp.dx;
  const w = out.L;
  if (out.s < -pad || out.s > w.end + pad || out.o < w.L(out.s) - pad || out.o > w.E(out.s) + pad) out.L = null;
  return out;
}
/* station halls and their forecourts: [line, from, to, left, right] (null = the width of the line) */
RAIL.halls = [
  ['W', 4, 27, -25, 25],
  ['W', 1208.6, 1232.5, null, null],
  ['C', -31, 5, -38, 38],
  ['C', 1039, 1061.5, null, null],
];
const _rh = { L: null, s: 0, o: 0 };
function inHall(x, z, m = 0) {
  const q = railAt(x, z, 46, _rh);
  if (!q.L) return false;
  for (const [k, a, b, l, r] of RAIL.halls)
    if (q.L.k === k && q.s > a - m && q.s < b + m && q.o > (l ?? q.L.L(q.s) - 1.4) - m && q.o < (r ?? q.L.E(q.s) + 1.4) + m) return true;
  return false;
}
/* ---------- the city makes room ---------- */
{
  /* houses drawn on the tracks go; the last house on the list takes the free number, so all others keep their looks */
  const hit = i => {
    const hw = MAP.bw[i] / 2,
      hd = MAP.bd[i] / 2,
      r = hyp(hw, hd),
      c = Math.cos(MAP.bYaw[i]),
      s = Math.sin(MAP.bYaw[i]);
    if (
      !RAIL.near.at(MAP.bx[i], MAP.bz[i]) &&
      !RAIL.near.at(MAP.bx[i] + r, MAP.bz[i]) &&
      !RAIL.near.at(MAP.bx[i] - r, MAP.bz[i]) &&
      !RAIL.near.at(MAP.bx[i], MAP.bz[i] + r) &&
      !RAIL.near.at(MAP.bx[i], MAP.bz[i] - r)
    )
      return false;
    for (let a = -4; a <= 4; a++)
      for (let b = -4; b <= 4; b++) {
        const u = (a / 4) * hw,
          v = (b / 4) * hd;
        const X = MAP.bx[i] + u * c + v * s,
          Z = MAP.bz[i] - u * s + v * c;
        if (railAt(X, Z, 0.9).L || inHall(X, Z)) return true;
      }
    return false;
  };
  let n = MAP.nb;
  RAIL.razed = 0;
  for (let i = n - 1; i >= 0; i--)
    if (hit(i)) {
      n--;
      RAIL.razed++;
      for (const k of ['bx', 'bz', 'bYaw', 'bw', 'bd', 'bf', 'bs', 'bzn', 'bg']) MAP[k][i] = MAP[k][n];
    }
  if (n < MAP.nb) {
    for (const k of ['bx', 'bz', 'bYaw', 'bw', 'bd', 'bf', 'bs', 'bzn', 'bg']) MAP[k] = MAP[k].slice(0, n);
    MAP.nb = n;
  }
  /* lamps, trees and street furniture too; a lane ends at the wall and keeps its barrier */
  const thin = (o, pad) => {
    const K = [];
    for (let i = 0; i < o.n; i++) {
      const q = railAt(o.x[i], o.z[i], pad);
      if ((!q.L || q.L.covered(q.s)) && !inHall(o.x[i], o.z[i], 0.5)) K.push(i);
    }
    if (K.length < o.n) {
      for (const k in o)
        if (o[k] && o[k].length === o.n && typeof o[k] !== 'string') {
          const A = o[k];
          o[k] = A.constructor.from(K, i => A[i]);
        }
      o.n = K.length;
    }
  };
  thin(MAP.lamps, 0.7);
  thin(MAP.trees, 2.2);
  thin(MAP.props, 1.2);
  /* the map shows the tracks as they are built */
  const R = [];
  for (const k in RAIL.L) {
    const L = RAIL.L[k];
    for (const t in L.T) {
      const e = Math.min(L.len, L.T[t].s1),
        P = [];
      for (let s = 0; s <= e; s += 10) {
        const a = L.at(s, L.T[t](s));
        P.push(a.x, a.z);
      }
      R.push(Float32Array.from(P));
    }
  }
  MAP.rails = R;
  /* ground: the blocks and the street sheet with the railway cut out of them */
  const cut = (RAIL.gcut = new Map()),
    poly = q => q.map(r => Float32Array.from(r, v => v / 16));
  for (const i in RAILDATA.cut) cut.set(MAP.blocks[+i], RAILDATA.cut[i].map(poly));
  cut.set(MAP.land, RAILDATA.land.map(poly));
  const tp = triPoly;
  triPoly = function (r) {
    const C = cut.get(r);
    if (!C) return tp(r);
    const S = [],
      T = [];
    for (const q of C) {
      const b = S.length,
        V = q.map(a => {
          const o = [];
          for (let i = 0; i < a.length; i += 2) o.push(new THREE.Vector2(a[i], -a[i + 1]));
          return o;
        });
      if (THREE.ShapeUtils.isClockWise(V[0])) V[0].reverse();
      for (let i = 1; i < V.length; i++) if (!THREE.ShapeUtils.isClockWise(V[i])) V[i].reverse();
      const f = THREE.ShapeUtils.triangulateShape(V[0], V.slice(1));
      for (const v of V) S.push(...v);
      for (const t of f) T.push([t[0] + b, t[1] + b, t[2] + b]);
    }
    return [S, T];
  };
}
