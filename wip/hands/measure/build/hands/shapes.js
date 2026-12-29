/* shapes.js: what a body is made of, measured from the real meshes of build/people.json, for tests of hands.
   new Body(meshes, skeleton, ['b_biz', 'h_biz'], fat) knows, for any solved skeleton: the skin points of both hands, capsules of every finger bone, and how deep a point is
   inside trunk, head, legs, or the other arm. Independent of the collision code of the game, so that it can test it. Lengths in metres of a person of size 1, x left, y up, z ahead */
const fs = require('fs'), zlib = require('zlib');
const UNIT = 6.2564e-5, FATS = 0.064;                       /* step of the stored points; how far full weight moves the skin along its normal */
const HAND = [9, 13], FORE = [8, 12], UPPER = [7, 11], F0 = [25, 40];   /* joints: [left, right] */

/* ---------- the meshes ---------- */
class Meshes {
  constructor(file) {
    const d = JSON.parse(fs.readFileSync(file, 'utf8')), b = zlib.gunzipSync(Buffer.from(d.bin, 'base64'));
    this.H = d.h;
    this.raw = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
    this.done = new Map();
  }
  un(T, o, n, c) {
    const s = new T(this.raw, o, n * c), r = new T(n * c);
    for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { r[i * c + k] = v + s[k * n + i]; v = r[i * c + k]; } }
    return r;
  }
  /* { v, p: points in metres, n: normals, w: weights, j: joints, k: kind of surface, t: triangles } */
  part(name) {
    if (this.done.has(name)) return this.done.get(name);
    const P = this.H.parts.find(p => p.n === name), l = P && P.lod[0];
    if (!l) return null;
    const q = this.un(Int16Array, l.p, l.v, 3), p = new Float32Array(l.v * 3);
    for (let i = 0; i < p.length; i++) p[i] = q[i] * UNIT;
    const m = { name, v: l.v, p, n: this.un(Int8Array, l.n, l.v, 4), w: this.un(Uint8Array, l.w, l.v, 4), j: this.un(Uint8Array, l.j, l.v, 4), k: this.un(Int16Array, l.k, l.v, 1), t: Uint16Array.from(this.un(Int16Array, l.t, l.i, 1)) };
    this.done.set(name, m);
    return m;
  }
}

/* ---------- a surface as distances from an axis: rows along it, columns round it; the largest distance counts ---------- */
class Round {
  constructor(o, a, len, r0, cols = 48, step = 0.012, over = 0.03) {
    this.o = o; this.a = a; this.len = len; this.cols = cols; this.step = step; this.s0 = -over;
    this.rows = Math.max(2, Math.ceil((len + 2 * over) / step) + 1);
    this.R = new Float32Array(this.rows * cols).fill(-1);
    this.cx = new Float32Array(this.rows); this.cz = new Float32Array(this.rows);
    /* two directions square to the axis */
    const h = Math.abs(a[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], d = h[0] * a[0] + h[1] * a[1] + h[2] * a[2];
    let v = [h[0] - a[0] * d, h[1] - a[1] * d, h[2] - a[2] * d];
    const l = Math.hypot(...v); this.v = v = v.map(x => x / l);
    this.u = [v[1] * a[2] - v[2] * a[1], v[2] * a[0] - v[0] * a[2], v[0] * a[1] - v[1] * a[0]];
    this.max = 0;
  }
  flat(x, y, z, q) {
    const X = x - this.o[0], Y = y - this.o[1], Z = z - this.o[2], a = this.a, u = this.u, v = this.v;
    q[0] = X * a[0] + Y * a[1] + Z * a[2]; q[1] = X * u[0] + Y * u[1] + Z * u[2]; q[2] = X * v[0] + Y * v[1] + Z * v[2];
    return q;
  }
  add(x, y, z) {
    const q = this.flat(x, y, z, _q), i = Math.round((q[0] - this.s0) / this.step);
    if (i < 0 || i >= this.rows) return;
    const e = q[1] - this.cx[i], f = q[2] - this.cz[i], r = Math.hypot(e, f), j = ((Math.round((Math.atan2(e, f) / (2 * Math.PI)) * this.cols) % this.cols) + this.cols) % this.cols, k = i * this.cols + j;
    if (r > this.R[k]) this.R[k] = r;
    if (r > this.max) this.max = r;
  }
  /* holes between the points take the value of their neighbours round the axis; empty rows stay empty */
  fill() {
    const { R, cols, rows } = this;
    for (let i = 0; i < rows; i++) {
      const row = R.subarray(i * cols, i * cols + cols);
      if (!row.some(v => v >= 0)) continue;
      const c = Float32Array.from(row);
      for (let j = 0; j < cols; j++)
        if (row[j] < 0) {
          let a = 1, b = 1;
          while (row[(j - a + cols * 9) % cols] < 0) a++;
          while (row[(j + b) % cols] < 0) b++;
          c[j] = (row[(j - a + cols * 9) % cols] * b + row[(j + b) % cols] * a) / (a + b);
        }
      row.set(c);
    }
    return this;
  }
  /* shortest way from a point inside to the surface, metres */
  way(x, y, z) {
    const { R, cols, rows, step } = this, q = this.flat(x, y, z, [0, 0, 0]), i0 = Math.max(0, Math.floor((q[0] - this.s0 - 0.2) / step)), i1 = Math.min(rows - 1, Math.ceil((q[0] - this.s0 + 0.2) / step));
    if (!this.sn) { this.sn = Array.from({ length: cols }, (_, j) => Math.sin((j / cols) * 2 * Math.PI)); this.cs = Array.from({ length: cols }, (_, j) => Math.cos((j / cols) * 2 * Math.PI)); }
    let best = 9;
    for (let i = i0; i <= i1; i++) { const a = i * step + this.s0 - q[0]; if (a * a >= best) continue; for (let j = 0; j < cols; j++) { const r = R[i * cols + j]; if (r < 0) continue; const b = this.cx[i] + r * this.sn[j] - q[1], c = this.cz[i] + r * this.cs[j] - q[2], d = a * a + b * b + c * c; if (d < best) best = d; } }
    return Math.sqrt(best);
  }
  /* how deep a point lies under the surface along its radius (above zero = inside), -9 = beyond the ends */
  depth(x, y, z) {
    const q = this.flat(x, y, z, _q), s = (q[0] - this.s0) / this.step, i = Math.floor(s);
    if (i < 0 || i >= this.rows - 1) return -9;
    const t = s - i, cx = this.cx[i] * (1 - t) + this.cx[i + 1] * t, cz = this.cz[i] * (1 - t) + this.cz[i + 1] * t, e = q[1] - cx, f = q[2] - cz, r = Math.sqrt(e * e + f * f);
    if (r > this.max + 0.03) return -9;
    const w = (Math.atan2(e, f) / (2 * Math.PI) + 1) * this.cols, j = Math.floor(w), k = w - j, c = this.cols, j0 = j % c, j1 = (j + 1) % c, R = this.R;
    const a = R[i * c + j0], b = R[i * c + j1], g = R[(i + 1) * c + j0], h = R[(i + 1) * c + j1];
    if (a < 0 || g < 0) return -9;
    return (a * (1 - k) + b * k) * (1 - t) + (g * (1 - k) + h * k) * t - r;
  }
}
const _q = [0, 0, 0];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* turning a point by a quaternion, and back */
const turn = (Q, i, x, y, z, o) => {
  const a = Q[i], b = Q[i + 1], c = Q[i + 2], w = Q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx;
  return o;
};
const back = (Q, i, x, y, z, o) => {
  const a = -Q[i], b = -Q[i + 1], c = -Q[i + 2], w = Q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx;
  return o;
};

class Body {
  /* sk: { par, lt, rest (3 x 4 per joint), ib (its inverse) } as the game keeps it */
  constructor(meshes, sk, names, fat = 0, o = {}) {
    this.sk = sk; this.fat = fat;
    const P = (this.J = i => [sk.rest[i * 12 + 3], sk.rest[i * 12 + 7], sk.rest[i * 12 + 11]]);
    const parts = names.map(n => meshes.part(n)).filter(Boolean), body = parts.find(m => m.name[0] === 'b') || parts[0];
    /* skin with the wearer's weight on it */
    const pts = m => {
      const q = new Float32Array(m.p);
      if (fat) for (let i = 0; i < m.v; i++) { const g = ((FATS * m.n[i * 4 + 3]) / 127) * Math.max(-0.1, fat); for (let a = 0; a < 3; a++) q[i * 3 + a] += (m.n[i * 4 + a] / 127) * g; }
      return q;
    };
    const main = m => { const r = new Uint8Array(m.v); for (let i = 0; i < m.v; i++) { let b = 0; for (let e = 1; e < 4; e++) if (m.w[i * 4 + e] > m.w[i * 4 + b]) b = e; r[i] = m.j[i * 4 + b]; } return r; };
    this.hands(body, pts(body), main(body), P);
    /* limbs and trunk */
    const seg = (a, b, cols, over) => new Round(P(a), unit(sub(P(b), P(a))), Math.hypot(...sub(P(b), P(a))), 0, cols, 0.012, over);
    const T = (this.trunk = new Round([0, 0.74, 0], [0, 1, 0], 0.86, 0, 72, 0.012, 0)), S = { thigh: [seg(14, 15, 32, 0.02), seg(18, 19, 32, 0.02)], shin: [seg(15, 16, 28, 0.02), seg(19, 20, 28, 0.02)], upper: [seg(7, 8, 28, 0.02), seg(11, 12, 28, 0.02)], fore: [seg(8, 9, 28, 0), seg(12, 13, 28, 0)], palm: [seg(9, 31, 24, 0.012), seg(13, 46, 24, 0.012)] };
    this.S = S;
    const head = (this.head = { o: null, a: 24, e: 14, R: null, max: 0 }), hp = P(5);
    head.o = [hp[0], hp[1] + 0.085, hp[2] + 0.03]; head.R = new Float32Array(head.a * head.e).fill(-1);
    const trunkOf = new Set([0, 1, 2, 3, 6, 10, 4]), L = [[14, S.thigh[0]], [18, S.thigh[1]], [15, S.shin[0]], [19, S.shin[1]], [7, S.upper[0]], [11, S.upper[1]], [8, S.fore[0]], [12, S.fore[1]], [9, S.palm[0]], [13, S.palm[1]]], byJ = new Map(L);
    /* first the middle line of the trunk */
    const lo = new Float32Array(T.rows).fill(9), hi = new Float32Array(T.rows).fill(-9);
    const each = f => { for (const m of parts) { const q = pts(m), g = main(m); f(m, q, g); } };
    const tris = f => each((m, q, g) => {
      for (let t = 0; t < m.t.length; t += 3) {
        const A = m.t[t], B = m.t[t + 1], C = m.t[t + 2];
        if (m.k[A] > 511 && m.k[A] < 768) continue; /* hair */
        const a = A * 3, b = B * 3, c = C * 3, to = f(g[A]);
        if (!to) continue;
        const n = Math.min(14, Math.ceil(Math.max(Math.hypot(q[a] - q[b], q[a + 1] - q[b + 1], q[a + 2] - q[b + 2]), Math.hypot(q[a] - q[c], q[a + 1] - q[c + 1], q[a + 2] - q[c + 2])) / 0.008));
        for (let e = 0; e <= n; e++) for (let h = 0; h <= n - e; h++) { const u = e / n || 0, v = h / n || 0, w = 1 - u - v; to(q[a] * w + q[b] * u + q[c] * v, q[a + 1] * w + q[b + 1] * u + q[c + 1] * v, q[a + 2] * w + q[b + 2] * u + q[c + 2] * v); }
      }
    });
    tris(j => trunkOf.has(j) && ((x, y, z) => { if (x > 0.07 || x < -0.07) return; const r = Math.round((y - 0.74) / T.step); if (r >= 0 && r < T.rows) { if (z < lo[r]) lo[r] = z; if (z > hi[r]) hi[r] = z; } }));
    { const ok = r => hi[r] - lo[r] > 0.09, mid = r => (hi[r] + lo[r]) / 2; let last = -1; for (let r = 0; r < T.rows; r++) if (ok(r)) { if (last < 0) for (let i = 0; i < r; i++) T.cz[i] = mid(r); else for (let i = last + 1; i < r; i++) T.cz[i] = mid(last) + ((mid(r) - mid(last)) * (i - last)) / (r - last); T.cz[r] = mid(r); last = r; } for (let i = last + 1; i < T.rows; i++) T.cz[i] = T.cz[last]; }
    /* axes u, v of the upright trunk: v = ahead, u = to one side; its middle stays at 0 */
    tris(j => (j === 5 || (j > 21 && j < 25) ? (x, y, z) => this.headAdd(x, y, z) : (M => M && ((x, y, z) => M.add(x, y, z)))(trunkOf.has(j) ? T : byJ.get(j))));
    T.fill(); for (const k in S) for (const M of S[k]) M.fill();
    const h = head.R; let mean = 0, n = 0; for (const v of h) if (v > 0) { mean += v; n++; } for (let i = 0; i < h.length; i++) if (h[i] < 0) h[i] = n ? mean / n : 0;
    this.low = [P(1)[1], P(2)[1], P(3)[1]];
  }
  headAdd(x, y, z) {
    const H = this.head, X = x - H.o[0], Y = y - H.o[1], Z = z - H.o[2], r = Math.hypot(X, Y, Z) || 1e-6, i = Math.min(H.e - 1, Math.floor((Math.acos(Y / r) / Math.PI) * H.e)), j = Math.floor(((Math.atan2(X, Z) / (2 * Math.PI) + 1) % 1) * H.a), k = i * H.a + j;
    if (r > H.R[k]) H.R[k] = r;
    if (r > H.max) H.max = r;
  }
  headWay(x, y, z) {
    const H = this.head, X = x - H.o[0], Y = y - H.o[1], Z = z - H.o[2]; let best = 9;
    for (let i = 0; i < H.e; i++) for (let j = 0; j < H.a; j++) { const r = H.R[i * H.a + j], a = ((i + 0.5) / H.e) * Math.PI, b = ((j + 0.5) / H.a) * 2 * Math.PI, s = Math.sin(a), d = (r * s * Math.sin(b) - X) ** 2 + (r * Math.cos(a) - Y) ** 2 + (r * s * Math.cos(b) - Z) ** 2; if (d < best) best = d; }
    return Math.sqrt(best);
  }
  headDepth(x, y, z) {
    const H = this.head, X = x - H.o[0], Y = y - H.o[1], Z = z - H.o[2], r = Math.sqrt(X * X + Y * Y + Z * Z);
    if (r > H.max) return -9;
    return H.R[Math.min(H.e - 1, Math.floor((Math.acos(Math.max(-1, Math.min(1, Y / (r || 1e-6)))) / Math.PI) * H.e)) * H.a + Math.floor(((Math.atan2(X, Z) / (2 * Math.PI) + 1) % 1) * H.a)] - r;
  }
  /* skin points of both hands and forearms, finger capsules, and each hand's own directions in the resting pose */
  hands(m, q, main, P) {
    this.pt = []; this.cap = []; this.dir = [];
    for (const s of [0, 1]) {
      const h = HAND[s], f0 = F0[s], wrist = P(h), knuckle = P(f0 + 6), X = unit(sub(knuckle, wrist)), side = sub(P(f0 + 3), P(f0 + 12));
      /* the palm looks where the fingers bend to: from the line of the knuckles, its sign from the thumb, which stands on the palm's side of the hand's middle plane, checked with the skin */
      let N = unit(cross(X, side)), T = unit(sub(side, X.map(v => v * dot(side, X))));
      const by = new Map();
      for (let i = 0; i < m.v; i++) { const j = main[i]; if (j === h || (j >= f0 && j < f0 + 15) || j === FORE[s]) { let l = by.get(j); if (!l) by.set(j, (l = [])); l.push(i); } }
      /* tip of the thumb and pads: the thumb's end lies on the palm's side */
      if (dot(sub(P(f0 + 2), wrist), N) < 0) N = N.map(v => -v);
      this.dir.push({ X, N, T });
      /* capsules: joint, end point (in the joint's resting frame), radius from the skin */
      for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) {
        const b = f0 + f * 3 + j, A = P(b), V = by.get(b) || [];
        let E = j < 2 ? P(b + 1) : null;
        if (!E) { const prev = unit(sub(A, P(b - 1))); let far = 0; for (const i of V) far = Math.max(far, dot(sub([q[i * 3], q[i * 3 + 1], q[i * 3 + 2]], A), prev)); E = A.map((v, k) => v + prev[k] * Math.max(0.012, far - 0.007)); }
        const ax = unit(sub(E, A)), len = Math.hypot(...sub(E, A)), R = [];
        for (const i of V) { const d = sub([q[i * 3], q[i * 3 + 1], q[i * 3 + 2]], A), t = Math.max(0, Math.min(len, dot(d, ax))); R.push(Math.hypot(d[0] - ax[0] * t, d[1] - ax[1] * t, d[2] - ax[2] * t)); }
        R.sort((a, b) => a - b);
        this.cap.push({ s, f, j, b, a: A, e: E, r: R.length ? R[R.length >> 1] : 0.008 });
      }
      /* points spread evenly over the skin of every bone */
      for (const [j, V] of by) {
        const fore = j === FORE[s], want = j === h ? 30 : fore ? 18 : 7;
        let L = V;
        if (fore) { const A = P(j), ax = unit(sub(wrist, A)), len = Math.hypot(...sub(wrist, A)); L = V.filter(i => dot(sub([q[i * 3], q[i * 3 + 1], q[i * 3 + 2]], A), ax) > len * 0.35); }
        const pick = [], D = new Float32Array(L.length).fill(1e9);
        let at = 0;
        for (let n = 0; n < want && L.length; n++) {
          const i = L[at]; pick.push(i); let best = -1;
          for (let k = 0; k < L.length; k++) { const d = Math.hypot(q[L[k] * 3] - q[i * 3], q[L[k] * 3 + 1] - q[i * 3 + 1], q[L[k] * 3 + 2] - q[i * 3 + 2]); if (d < D[k]) D[k] = d; if (D[k] > best) { best = D[k]; at = k; } }
          if (best < 1e-4) break;
        }
        for (const i of pick) {
          const nr = [m.n[i * 4] / 127, m.n[i * 4 + 1] / 127, m.n[i * 4 + 2] / 127], w = [], J = [];
          let sum = 0; for (let e = 0; e < 4; e++) if (m.w[i * 4 + e] > 5) { J.push(m.j[i * 4 + e]); w.push(m.w[i * 4 + e]); sum += m.w[i * 4 + e]; }
          this.pt.push({ s, j, p: [q[i * 3], q[i * 3 + 1], q[i * 3 + 2]], J, w: w.map(v => v / sum), fore, pad: !fore && dot(nr, N) > 0.45, part: fore ? 'forearm' : j === h ? 'palm' : ['thumb', 'index', 'middle', 'ring', 'little'][Math.floor((j - f0) / 3)], end: !fore && j !== h && (j - f0) % 3 === 2 });
        }
      }
    }
    this.w = new Float64Array(this.pt.length * 3); this.cw = new Float64Array(this.cap.length * 6);
  }
  /* bring everything into the pose P, Q (places and turnings of the joints in the world), size s */
  pose(P, Q, s) {
    this.P = P; this.Q = Q; this.s = s;
    const ib = this.sk.ib, o = [0, 0, 0], w = this.w;
    const put = (j, p, k, g, out) => { const b = j * 12, x = ib[b] * p[0] + ib[b + 1] * p[1] + ib[b + 2] * p[2] + ib[b + 3], y = ib[b + 4] * p[0] + ib[b + 5] * p[1] + ib[b + 6] * p[2] + ib[b + 7], z = ib[b + 8] * p[0] + ib[b + 9] * p[1] + ib[b + 10] * p[2] + ib[b + 11]; turn(Q, j * 4, x * s, y * s, z * s, o); out[k] += g * (o[0] + P[j * 3]); out[k + 1] += g * (o[1] + P[j * 3 + 1]); out[k + 2] += g * (o[2] + P[j * 3 + 2]); };
    w.fill(0);
    for (let i = 0; i < this.pt.length; i++) { const t = this.pt[i]; for (let e = 0; e < t.J.length; e++) put(t.J[e], t.p, i * 3, t.w[e], w); }
    this.spheres();
    this.cw.fill(0);
    for (let i = 0; i < this.cap.length; i++) { const c = this.cap[i]; put(c.b, c.a, i * 6, 1, this.cw); put(c.b, c.e, i * 6 + 3, 1, this.cw); }
  }
  /* middle and reach of every region in this pose: points further off need no closer look */
  spheres() {
    const S = this.S, P = this.P, s = this.s, B = this.ball || (this.ball = new Float64Array(12 * 4)), mid = (k, a, b, r) => { B[k * 4] = (P[a * 3] + P[b * 3]) / 2; B[k * 4 + 1] = (P[a * 3 + 1] + P[b * 3 + 1]) / 2; B[k * 4 + 2] = (P[a * 3 + 2] + P[b * 3 + 2]) / 2; const l = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]) / 2; const R = Math.hypot(l + 0.04 * s, r * s) + 0.12; B[k * 4 + 3] = R * R; };
    mid(0, 0, 4, this.trunk.max); mid(1, 5, 5, this.head.max + 0.1); mid(2, 14, 15, S.thigh[0].max); mid(3, 18, 19, S.thigh[1].max); mid(4, 15, 16, S.shin[0].max); mid(5, 19, 20, S.shin[1].max); mid(6, 8, 9, S.fore[0].max); mid(7, 12, 13, S.fore[1].max); mid(8, 7, 8, S.upper[0].max); mid(9, 11, 12, S.upper[1].max); mid(10, 9, 31, S.palm[0].max); mid(11, 13, 46, S.palm[1].max);
    const l = Math.hypot(P[0] - P[12], P[1] - P[13], P[2] - P[14]) / 2 + 0.12 * s; B[3] = (Math.hypot(l, this.trunk.max * s) + 0.12) ** 2;
  }
  far(k, x, y, z) { const B = this.ball, i = k * 4, a = x - B[i], b = y - B[i + 1], c = z - B[i + 2]; return a * a + b * b + c * c > B[i + 3]; }
  /* a point of the world in the resting space, as joint j carries it */
  rest(j, x, y, z, o) {
    const R = this.sk.rest, b = j * 12, P = this.P, k = 1 / this.s;
    back(this.Q, j * 4, (x - P[j * 3]) * k, (y - P[j * 3 + 1]) * k, (z - P[j * 3 + 2]) * k, o);
    const X = o[0], Y = o[1], Z = o[2];
    o[0] = R[b] * X + R[b + 1] * Y + R[b + 2] * Z + R[b + 3]; o[1] = R[b + 4] * X + R[b + 5] * Y + R[b + 6] * Z + R[b + 7]; o[2] = R[b + 8] * X + R[b + 9] * Y + R[b + 10] * Z + R[b + 11];
    return o;
  }
  /* metres inside the own body (below zero: outside) and where. s: the side the point belongs to; fore: a point of the forearm */
  inside(x, y, z, s, fore, out) {
    const o = _o, L = this.low, S = this.S, t = 1 - s;
    let best = -9, what = '';
    const see = (d, n, m) => { if (d > best) { best = d; what = n; out.m = m; out.x = o[0]; out.y = o[1]; out.z = o[2]; } };
    /* trunk: the joint whose stretch of the back this height belongs to */
    if (!this.far(0, x, y, z)) { let j = 0; this.rest(2, x, y, z, o); const h = o[1]; j = h < L[0] ? 0 : h < L[1] ? 1 : h < L[2] ? 2 : 3; if (j !== 2) this.rest(j, x, y, z, o); if (o[1] > 0.74 && o[1] < 1.6) { const d = this.trunk.depth(o[0], o[1], o[2]); if (d > -1) see(d, o[1] > 1.5 ? 'neck' : o[2] < this.trunk.cz[Math.max(0, Math.min(this.trunk.rows - 1, Math.round((o[1] - 0.74) / 0.012)))] ? 'back' : o[1] > 1.22 ? 'chest' : o[1] > 0.95 ? 'belly' : 'hips', this.trunk); } }
    if (!this.far(1, x, y, z)) { this.rest(5, x, y, z, o); see(this.headDepth(o[0], o[1], o[2]), 'head', null); }
    for (let e = 0; e < 2; e++) {
      if (!this.far(2 + e, x, y, z)) { this.rest(e ? 18 : 14, x, y, z, o); see(S.thigh[e].depth(o[0], o[1], o[2]), 'thigh', S.thigh[e]); }
      if (!this.far(4 + e, x, y, z)) { this.rest(e ? 19 : 15, x, y, z, o); see(S.shin[e].depth(o[0], o[1], o[2]), 'shin', S.shin[e]); }
    }
    if (!this.far(6 + t, x, y, z)) { this.rest(FORE[t], x, y, z, o); see(S.fore[t].depth(o[0], o[1], o[2]), 'other forearm', S.fore[t]); }
    if (!this.far(8 + t, x, y, z)) { this.rest(UPPER[t], x, y, z, o); see(S.upper[t].depth(o[0], o[1], o[2]), 'other arm', S.upper[t]); }
    if (!fore && !this.far(10 + t, x, y, z)) { this.rest(HAND[t], x, y, z, o); see(S.palm[t].depth(o[0], o[1], o[2]), 'other hand', S.palm[t]); }
    out.d = best * this.s; out.what = what;
    return out;
  }
}
const _o = [0, 0, 0];
/* shortest way out for what inside() has found */
Body.prototype.wayOut = function (o) { return (o.m ? o.m.way(o.x, o.y, o.z) : this.headWay(o.x, o.y, o.z)) * this.s; };
/* nearest distance of two stretches a-b and c-d (six numbers each, from k and l on) */
function segSeg(A, k, B, l) {
  const ux = A[k + 3] - A[k], uy = A[k + 4] - A[k + 1], uz = A[k + 5] - A[k + 2], vx = B[l + 3] - B[l], vy = B[l + 4] - B[l + 1], vz = B[l + 5] - B[l + 2], wx = A[k] - B[l], wy = A[k + 1] - B[l + 1], wz = A[k + 2] - B[l + 2];
  const a = ux * ux + uy * uy + uz * uz, b = ux * vx + uy * vy + uz * vz, c = vx * vx + vy * vy + vz * vz, d = ux * wx + uy * wy + uz * wz, e = vx * wx + vy * wy + vz * wz, D = a * c - b * b;
  let s = D < 1e-12 ? 0 : Math.max(0, Math.min(1, (b * e - c * d) / D)), t = c < 1e-12 ? 0 : (b * s + e) / c;
  if (t < 0) { t = 0; s = Math.max(0, Math.min(1, -d / (a || 1))); } else if (t > 1) { t = 1; s = Math.max(0, Math.min(1, (b - d) / (a || 1))); }
  return Math.hypot(wx + ux * s - vx * t, wy + uy * s - vy * t, wz + uz * s - vz * t);
}

/* ---------- a held thing: triangles; nearest place on it, and on which side of it a point is ---------- */
class Thing {
  /* p: x y z ..., ix: corners or null, m: 16 numbers (columns), as three.js keeps them */
  constructor(p, ix) {
    const n = ix ? ix.length : p.length / 3, T = (this.T = new Float32Array(n * 3));
    for (let i = 0; i < n; i++) { const v = ix ? ix[i] : i; T[i * 3] = p[v * 3]; T[i * 3 + 1] = p[v * 3 + 1]; T[i * 3 + 2] = p[v * 3 + 2]; }
    this.n = n / 3; this.lo = [9, 9, 9]; this.hi = [-9, -9, -9];
    this.N = new Float32Array(this.n * 4);
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const v = T[i * 3 + a]; if (v < this.lo[a]) this.lo[a] = v; if (v > this.hi[a]) this.hi[a] = v; }
    for (let t = 0; t < this.n; t++) {
      const k = t * 9, a = [T[k + 3] - T[k], T[k + 4] - T[k + 1], T[k + 5] - T[k + 2]], b = [T[k + 6] - T[k], T[k + 7] - T[k + 1], T[k + 8] - T[k + 2]], c = cross(a, b), l = Math.hypot(...c) || 1e-12;
      this.N[t * 4] = c[0] / l; this.N[t * 4 + 1] = c[1] / l; this.N[t * 4 + 2] = c[2] / l;
      this.N[t * 4 + 3] = Math.max(Math.hypot(...a), Math.hypot(...b));
    }
    this.sides();
  }
  /* a thing is made of pieces. Each is turned so that its surface looks outwards (its volume tells); a piece without volume is a sheet and has no inside */
  sides() {
    const T = this.T, up = new Int32Array(this.n * 3), key = new Map(), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    for (let i = 0; i < up.length; i++) { const k = Math.round(T[i * 3] * 2e4) + '_' + Math.round(T[i * 3 + 1] * 2e4) + '_' + Math.round(T[i * 3 + 2] * 2e4), q = key.get(k); up[i] = i; if (q === undefined) key.set(k, i); else up[i] = q; }
    for (let t = 0; t < this.n; t++) { const a = top(t * 3), b = top(t * 3 + 1); up[b] = a; up[top(t * 3 + 2)] = a; }
    const P = new Map();
    for (let t = 0; t < this.n; t++) { const g = top(t * 3); let p = P.get(g); if (!p) P.set(g, (p = { t: [], x: 0, y: 0, z: 0 })); p.t.push(t); for (let c = 0; c < 3; c++) { p.x += T[t * 9 + c * 3]; p.y += T[t * 9 + c * 3 + 1]; p.z += T[t * 9 + c * 3 + 2]; } }
    this.sheets = 0;
    for (const p of P.values()) {
      const m = p.t.length * 3, x = p.x / m, y = p.y / m, z = p.z / m; let v = 0, ar = 0;
      for (const t of p.t) { const k = t * 9, a = [T[k] - x, T[k + 1] - y, T[k + 2] - z], b = [T[k + 3] - x, T[k + 4] - y, T[k + 5] - z], c = [T[k + 6] - x, T[k + 7] - y, T[k + 8] - z], n = cross(b, c); v += dot(a, n) / 6; ar += Math.hypot(...cross(sub(b, a), sub(c, a))) / 2; }
      const g = Math.abs(v) / (ar / 2 || 1) < 0.0009 ? 0 : v < 0 ? -1 : 1;
      if (!g) this.sheets++;
      if (g !== 1) for (const t of p.t) for (let a = 0; a < 3; a++) this.N[t * 4 + a] *= g;
    }
  }
  /* o = { d: distance, side: 1 outside / -1 inside, x y z: the place }. Points in the thing's own space */
  near(px, py, pz, o, lim = 1e9) {
    const T = this.T, N = this.N;
    let best = lim * lim, tb = -1, X = 0, Y = 0, Z = 0;
    for (let t = 0, k = 0; t < this.n; t++, k += 9) {
      const ax = T[k], ay = T[k + 1], az = T[k + 2], apx = px - ax, apy = py - ay, apz = pz - az, q = N[t * 4 + 3];
      const far = apx * apx + apy * apy + apz * apz, m = Math.sqrt(best) + q;
      if (far > m * m) continue;
      const abx = T[k + 3] - ax, aby = T[k + 4] - ay, abz = T[k + 5] - az, acx = T[k + 6] - ax, acy = T[k + 7] - ay, acz = T[k + 8] - az;
      const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
      let u = 0, v = 0;
      if (!(d1 <= 0 && d2 <= 0)) {
        const bpx = apx - abx, bpy = apy - aby, bpz = apz - abz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
        if (d3 >= 0 && d4 <= d3) u = 1;
        else {
          const vc = d1 * d4 - d3 * d2, cpx = apx - acx, cpy = apy - acy, cpz = apz - acz, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
          if (vc <= 0 && d1 >= 0 && d3 <= 0) u = d1 / (d1 - d3 || 1);
          else if (d6 >= 0 && d5 <= d6) v = 1;
          else {
            const vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
            if (vb <= 0 && d2 >= 0 && d6 <= 0) v = d2 / (d2 - d6 || 1);
            else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { v = (d4 - d3) / (d4 - d3 + (d5 - d6) || 1); u = 1 - v; }
            else { const g = 1 / (va + vb + vc || 1e-12); u = vb * g; v = vc * g; }
          }
        }
      }
      const x = ax + abx * u + acx * v, y = ay + aby * u + acy * v, z = az + abz * u + acz * v, dx = px - x, dy = py - y, dz = pz - z, d = dx * dx + dy * dy + dz * dz;
      if (d < best - 1e-12) { best = d; tb = t; X = x; Y = y; Z = z; }
    }
    o.d = Math.sqrt(best); o.t = tb; o.x = X; o.y = Y; o.z = Z; o.side = 1;
    if (tb < 0) return o;
    /* inside or outside: in the middle of a triangle its own normal tells, on an edge or a corner the normals of all that meet there, each by its angle */
    const dx = px - X, dy = py - Y, dz = pz - Z, on = (k, a, b) => { const ux = T[b] - T[a], uy = T[b + 1] - T[a + 1], uz = T[b + 2] - T[a + 2], wx = X - T[a], wy = Y - T[a + 1], wz = Z - T[a + 2], l = ux * ux + uy * uy + uz * uz || 1e-12, s = (wx * ux + wy * uy + wz * uz) / l, ex = wx - ux * s, ey = wy - uy * s, ez = wz - uz * s; return s > -1e-4 && s < 1.0001 && ex * ex + ey * ey + ez * ez < 1e-11; };
    const k0 = tb * 9, edge = on(0, k0, k0 + 3) || on(0, k0 + 3, k0 + 6) || on(0, k0 + 6, k0);
    let sum = dx * N[tb * 4] + dy * N[tb * 4 + 1] + dz * N[tb * 4 + 2];
    if (edge) {
      sum = 0;
      for (let t = 0, k = 0; t < this.n; t++, k += 9) {
        const q = N[t * 4 + 3], ax = X - T[k], ay = Y - T[k + 1], az = Z - T[k + 2];
        if (ax * ax + ay * ay + az * az > q * q + 1e-9) continue;
        const e0 = on(0, k, k + 3), e1 = on(0, k + 3, k + 6), e2 = on(0, k + 6, k); if (!(e0 || e1 || e2)) continue;
        let w = Math.PI; if (e0 + e1 + e2 > 1) { const c = e0 && e2 ? k : e0 ? k + 3 : k + 6, p1 = c === k ? k + 3 : c === k + 3 ? k + 6 : k, p2 = c === k ? k + 6 : c === k + 3 ? k : k + 3, a = [T[p1] - T[c], T[p1 + 1] - T[c + 1], T[p1 + 2] - T[c + 2]], b = [T[p2] - T[c], T[p2 + 1] - T[c + 1], T[p2 + 2] - T[c + 2]]; w = Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))); }
        sum += w * (dx * N[t * 4] + dy * N[t * 4 + 1] + dz * N[t * 4 + 2]);
      }
    }
    /* a sheet drawn from both sides has no inside: its two normals cancel */ o.side = sum < -1e-9 ? -1 : 1;
    return o;
  }
}
module.exports = { Meshes, Body, Thing, Round, segSeg, turn, back, unit, dot, cross, sub, HAND, FORE, UPPER, F0 };
