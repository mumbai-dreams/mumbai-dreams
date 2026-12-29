/* ============================================================
   06  GEOMETRY BUILDER: everything solid in the world is made here
   ============================================================ */
const srgb = h => {
  const c = new C3(h);
  return [c.r, c.g, c.b];
};
class GB {
  constructor(n = 4096) {
    this.p = new Buf(Float32Array, n * 3);
    this.nr = new Buf(Int8Array, n * 4);
    this.uv = new Buf(Float32Array, n * 2);
    this.c = new Buf(Float32Array, n * 3);
    this.s = new Buf(Uint8Array, n * 4);
    this.ix = new Buf(Uint32Array, n * 2);
    this.v = 0;
    this.col = [1, 1, 1];
    this.lay = 0;
    this.ro = 0.5;
    this.me = 0;
    this.em = 0;
    this.us = 1;
    this.m = null;
    this.ox = this.oy = this.oz = 0;
    this.cs = 1;
    this.sn = 0;
    this.sw = 0;
    this.stack = [];
    this.lite = false;
  }
  /* current material */
  mat(layer, col = 0xffffff, rough = 0.5, metal = 0, em = 0) {
    this.lay = layer;
    this.col = Array.isArray(col) ? col : srgb(col);
    this.ro = rough;
    this.me = metal;
    this.em = em;
    this.us = 1 / KIT_M[layer];
    return this;
  }
  /* current transform: translation + yaw, or a full matrix */
  at(x, y, z, yaw = 0) {
    this.ox = x;
    this.oy = y;
    this.oz = z;
    this.cs = Math.cos(yaw);
    this.sn = Math.sin(yaw);
    this.m = null;
    return this;
  }
  mtx(m) {
    this.m = m;
    return this;
  }
  push() {
    this.stack.push([this.ox, this.oy, this.oz, this.cs, this.sn, this.m]);
    return this;
  }
  pop() {
    [this.ox, this.oy, this.oz, this.cs, this.sn, this.m] = this.stack.pop();
    return this;
  }
  /* nested offset in the current frame */
  sub(x, y, z, yaw = 0) {
    const ox = this.ox + x * this.cs + z * this.sn,
      oz = this.oz - x * this.sn + z * this.cs,
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      cs = this.cs * c - this.sn * s,
      sn = this.sn * c + this.cs * s;
    this.ox = ox;
    this.oy += y;
    this.oz = oz;
    this.cs = cs;
    this.sn = sn;
    return this;
  }
  vert(x, y, z, nx, ny, nz, u, v) {
    if (this.m) {
      const e = this.m.elements,
        X = e[0] * x + e[4] * y + e[8] * z + e[12],
        Y = e[1] * x + e[5] * y + e[9] * z + e[13],
        Z = e[2] * x + e[6] * y + e[10] * z + e[14],
        a = e[0] * nx + e[4] * ny + e[8] * nz,
        b = e[1] * nx + e[5] * ny + e[9] * nz,
        c = e[2] * nx + e[6] * ny + e[10] * nz,
        l = 1 / (Math.sqrt(a * a + b * b + c * c) || 1);
      x = X;
      y = Y;
      z = Z;
      nx = a * l;
      ny = b * l;
      nz = c * l;
    }
    const cs = this.cs,
      sn = this.sn;
    this.p.p3(this.ox + x * cs + z * sn, this.oy + y, this.oz - x * sn + z * cs);
    this.nr.p4(
      clamp((nx * cs + nz * sn) * 127, -127, 127),
      clamp(ny * 127, -127, 127),
      clamp((-nx * sn + nz * cs) * 127, -127, 127),
      this.sw,
    );
    this.uv.p2(u * this.us, v * this.us);
    const c = this.col;
    this.c.p3(c[0], c[1], c[2]);
    this.s.p4(this.lay, this.ro * 255, this.me * 255, this.em * 255);
    return this.v++;
  }
  tri(a, b, c) {
    this.ix.p3(a, b, c);
  }
  /* how far the next vertices give in the wind, 0 (pegs, poles) to 1; the shader in MAT.kit moves them */
  sway(k) {
    this.sw = k * 127;
    return this;
  }
  /* paint taken from the tint list given to stamp(): slot 1, 2, 3.. times a shade */
  slot(layer, n, rough = 0.5, metal = 0, k = 1) {
    return this.mat(layer, [-n, k, 0], rough, metal);
  }
  /* a curved sheet from P(u, v) -> [x, y, z, shade, sway]. u runs left to right, v downwards, seen from +z. uv = U(u, v) in metres. wrap: a closed tube. back: also draw the other side.
     cr: how sharp the folds between columns are, 0 = smooth, 1 = creased; with it a fold needs only one column up and one down and still takes the light on its slopes */
  sheet(nu, nv, P, U, o = {}) {
    const w = nu + 1,
      n = w * (nv + 1),
      Q = new Float32Array(n * 3),
      b = this.v,
      col = this.col,
      sw = this.sw,
      us = o.us,
      vs = o.vs,
      ext = new Float32Array(n * 2),
      cr = o.cr || 0,
      slot = col[0] < 0,
      c3 = [0, 0, 0];
    for (let j = 0, k = 0, m = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++, k += 3, m += 2) {
        const p = P(us ? us[i] : i / nu, vs ? vs[j] : j / nv, i, j);
        Q[k] = p[0];
        Q[k + 1] = p[1];
        Q[k + 2] = p[2];
        ext[m] = p[3] ?? 1;
        ext[m + 1] = p[4] ?? 0;
      }
    const put = (m, i, j, nx, ny, nz) => {
      let L = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (L < 1e-9) {
        /* a sheet that runs to a point: never a normal of length zero */ nx = 0;
        ny = 0.6;
        nz = 0.8;
        L = 1;
      }
      const e = ext[m * 2],
        q = U(us ? us[i] : i / nu, vs ? vs[j] : j / nv, i, j);
      c3[0] = slot ? col[0] : col[0] * e;
      c3[1] = col[1] * e;
      c3[2] = col[2] * e;
      this.col = c3;
      this.sw = ext[m * 2 + 1] * 127;
      this.vert(Q[m * 3], Q[m * 3 + 1], Q[m * 3 + 2], nx / L, ny / L, nz / L, q[0], q[1]);
    };
    for (let j = 0, m = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++, m++) {
        const l = o.wrap && i === 0 ? m + nu - 1 : i ? m - 1 : m,
          r = o.wrap && i === nu ? m - nu + 1 : i < nu ? m + 1 : m,
          t = j ? m - w : m,
          d = j < nv ? m + w : m,
          vx = Q[d * 3] - Q[t * 3],
          vy = Q[d * 3 + 1] - Q[t * 3 + 1],
          vz = Q[d * 3 + 2] - Q[t * 3 + 2];
        let nx, ny, nz;
        const N = (a, c) => {
          const ux = Q[c * 3] - Q[a * 3],
            uy = Q[c * 3 + 1] - Q[a * 3 + 1],
            uz = Q[c * 3 + 2] - Q[a * 3 + 2];
          nx = vy * uz - vz * uy;
          ny = vz * ux - vx * uz;
          nz = vx * uy - vy * ux;
          const L = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          nx *= L;
          ny *= L;
          nz *= L;
        };
        N(l, r);
        if (!cr) {
          put(m, i, j, nx, ny, nz);
          continue;
        }
        const ax = nx * (1 - cr),
          ay = ny * (1 - cr),
          az = nz * (1 - cr);
        if (i) {
          N(m - 1, m);
          put(m, i, j, ax + nx * cr, ay + ny * cr, az + nz * cr);
        }
        if (i < nu) {
          N(m, m + 1);
          put(m, i, j, ax + nx * cr, ay + ny * cr, az + nz * cr);
        }
      }
    this.col = col;
    this.sw = sw;
    const W = cr ? nu * 2 : w,
      S = cr ? 2 : 1;
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = b + j * W + i * S,
          c = a + W;
        this.tri(a, c, c + 1);
        this.tri(a, c + 1, a + 1);
        if (o.back) {
          this.tri(a, c + 1, c);
          this.tri(a, a + 1, c + 1);
        }
      }
    return this;
  }
  /* a ball, or its upper part, with uv in one cell [u0, v0, du, dv] of a picture sheet (or metres, if no cell). low: how far down it goes, -1 = whole ball */
  ball(x, y, z, r, ry = r, seg = 8, rings = 4, cell, low = 0, tw = 0) {
    const b = this.v,
      a0 = Math.asin(low);
    for (let k = 0; k <= rings; k++) {
      const e = PI / 2 + ((a0 - PI / 2) * k) / rings,
        c = Math.max(Math.cos(e), 0.001),
        s = Math.sin(e);
      for (let j = 0; j <= seg; j++) {
        const a = (TAU * j) / seg + tw,
          X = Math.sin(a),
          Z = Math.cos(a),
          t = Math.min(0.985, 0.5 + 0.5 * s);
        this.vert(
          x + X * c * r,
          y + s * ry,
          z + Z * c * r,
          X * c,
          (s * r) / ry,
          Z * c,
          cell ? cell[0] + (cell[2] * j) / seg : a * r,
          cell ? cell[1] + cell[3] * t : s * ry,
        );
      }
    }
    for (let k = 0; k < rings; k++)
      for (let j = 0; j < seg; j++) {
        const i = b + k * (seg + 1) + j,
          m = i + seg + 1;
        if (k) this.tri(i, m, i + 1);
        this.tri(i + 1, m, m + 1);
      }
    return this;
  }
  /* a box whose faces each show one cell of a picture sheet: C = { f, b, l, r, t } as [u0, v0, du, dv] */
  boxUV(x0, y0, z0, x1, y1, z1, C) {
    const F = (c, P, n) => {
      if (!c) return;
      const i = this.v,
        q = [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ];
      for (let k = 0; k < 4; k++) this.vert(P[k][0], P[k][1], P[k][2], n[0], n[1], n[2], c[0] + c[2] * q[k][0], c[1] + c[3] * q[k][1]);
      this.tri(i, i + 1, i + 2);
      this.tri(i, i + 2, i + 3);
    };
    F(
      C.f,
      [
        [x0, y0, z1],
        [x1, y0, z1],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      [0, 0, 1],
    );
    F(
      C.b,
      [
        [x1, y0, z0],
        [x0, y0, z0],
        [x0, y1, z0],
        [x1, y1, z0],
      ],
      [0, 0, -1],
    );
    F(
      C.l,
      [
        [x0, y0, z0],
        [x0, y0, z1],
        [x0, y1, z1],
        [x0, y1, z0],
      ],
      [-1, 0, 0],
    );
    F(
      C.r,
      [
        [x1, y0, z1],
        [x1, y0, z0],
        [x1, y1, z0],
        [x1, y1, z1],
      ],
      [1, 0, 0],
    );
    F(
      C.t,
      [
        [x0, y1, z1],
        [x1, y1, z1],
        [x1, y1, z0],
        [x0, y1, z0],
      ],
      [0, 1, 0],
    );
    return this;
  }
  /* a builder is either whole (close up) or light (from afar); a street cell is built once each way, see 10c_stream.js. What f draws here is left out of the other kind:
     it still runs, so that every throw of the dice after it falls the same */
  part_(on, f) {
    if (on) {
      f();
      return this;
    }
    const B = [this.p, this.nr, this.uv, this.c, this.s, this.ix],
      n = B.map(b => b.n),
      v = this.v;
    f();
    B.forEach((b, i) => {
      b.n = n[i];
    });
    this.v = v;
    return this;
  }
  nearOnly(f) {
    return this.part_(!this.lite, f);
  }
  farOnly(f) {
    return this.part_(this.lite, f);
  }
  /* freeze what has been built (at the origin) into a pattern that stamp() lays down again quickly. h: how many indices make the whole version, what follows is the light one; each keeps only its own corners */
  proto(h) {
    const ix = this.ix.out(),
      cut = q => {
        const m = new Int32Array(this.v).fill(-1),
          L = [],
          o = new Uint32Array(q.length);
        for (let i = 0; i < q.length; i++) {
          let k = m[q[i]];
          if (k < 0) {
            k = m[q[i]] = L.length;
            L.push(q[i]);
          }
          o[i] = k;
        }
        const n = L.length,
          pick = (b, w) => {
            const A = b.a,
              r = new b.T(n * w);
            for (let i = 0; i < n; i++) for (let k = 0; k < w; k++) r[i * w + k] = A[L[i] * w + k];
            return r;
          };
        return { n, p: pick(this.p, 3), nr: pick(this.nr, 4), uv: pick(this.uv, 2), c: pick(this.c, 3), s: pick(this.s, 4), ix: o };
      };
    if (h === undefined) return cut(ix);
    const P = cut(ix.slice(0, h));
    P.far = cut(ix.slice(h));
    return P;
  }
  /* lay a pattern in the current frame: T = tints for its slots, mx = -1 mirrors it, o.sy / o.sz stretch it, o.sl slants it along x to follow a sagging line, o.w scales the sway, o.lay swaps layer L[0] for L[1] */
  stamp(P, x, y, z, yaw = 0, k = 1, T, o = {}) {
    if (this.lite && P.far) P = P.far;
    this.push();
    this.sub(x, y, z, yaw);
    const n = P.n,
      b = this.v,
      cs = this.cs,
      sn = this.sn,
      ox = this.ox,
      oy = this.oy,
      oz = this.oz,
      mx = o.mx || 1,
      sx = k * mx,
      sy = k * (o.sy || 1),
      sz = k * (o.sz || 1),
      sl = o.sl || 0,
      w = o.w ?? 1,
      p = this.p,
      nr = this.nr,
      uv = this.uv,
      c = this.c,
      s = this.s,
      ix = this.ix,
      pp = P.p,
      pn = P.nr,
      pu = P.uv,
      pc = P.c,
      ps = P.s,
      L = o.lay;
    p.need(n * 3);
    nr.need(n * 4);
    uv.need(n * 2);
    c.need(n * 3);
    s.need(n * 4);
    ix.need(P.ix.length);
    const A = p.a,
      N = nr.a,
      U = uv.a,
      C = c.a,
      S = s.a,
      I = ix.a;
    let a = p.n,
      d = nr.n,
      u = uv.n,
      e = c.n,
      f = s.n;
    const m = this.m && this.m.elements;
    for (let i = 0; i < n; i++) {
      let X = pp[i * 3] * sx,
        Y = pp[i * 3 + 1] * sy,
        Z = pp[i * 3 + 2] * sz,
        nx = pn[i * 4] * mx,
        ny = pn[i * 4 + 1],
        nz = pn[i * 4 + 2];
      Y += X * sl;
      if (m) {
        const x1 = m[0] * X + m[4] * Y + m[8] * Z + m[12],
          y1 = m[1] * X + m[5] * Y + m[9] * Z + m[13],
          z1 = m[2] * X + m[6] * Y + m[10] * Z + m[14],
          a1 = m[0] * nx + m[4] * ny + m[8] * nz,
          b1 = m[1] * nx + m[5] * ny + m[9] * nz,
          c1 = m[2] * nx + m[6] * ny + m[10] * nz;
        X = x1;
        Y = y1;
        Z = z1;
        nx = a1;
        ny = b1;
        nz = c1;
      }
      A[a++] = ox + X * cs + Z * sn;
      A[a++] = oy + Y;
      A[a++] = oz - X * sn + Z * cs;
      N[d++] = nx * cs + nz * sn;
      N[d++] = ny;
      N[d++] = -nx * sn + nz * cs;
      N[d++] = pn[i * 4 + 3] * w;
      U[u++] = pu[i * 2];
      U[u++] = pu[i * 2 + 1];
      const c0 = pc[i * 3],
        c1 = pc[i * 3 + 1];
      if (c0 < 0) {
        const t = T[-c0 - 1];
        C[e++] = t[0] * c1;
        C[e++] = t[1] * c1;
        C[e++] = t[2] * c1;
      } else {
        C[e++] = c0;
        C[e++] = c1;
        C[e++] = pc[i * 3 + 2];
      }
      const l = ps[i * 4];
      S[f++] = L && l === L[0] ? L[1] : l;
      S[f++] = ps[i * 4 + 1];
      S[f++] = ps[i * 4 + 2];
      S[f++] = ps[i * 4 + 3];
    }
    p.n = a;
    nr.n = d;
    uv.n = u;
    c.n = e;
    s.n = f;
    const q = P.ix,
      l = q.length;
    let h = ix.n;
    if (mx > 0) for (let i = 0; i < l; i++) I[h++] = q[i] + b;
    else
      for (let i = 0; i < l; i += 3) {
        I[h++] = q[i] + b;
        I[h++] = q[i + 2] + b;
        I[h++] = q[i + 1] + b;
      }
    ix.n = h;
    this.v += n;
    this.pop();
    return this;
  }
  /* planar quad a-b-c-d counter-clockwise seen from outside, uv by dominant axis */
  quad(a, b, c, d, flipUV) {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = d[0] - a[0],
      vy = d[1] - a[1],
      vz = d[2] - a[2];
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    const ax = Math.abs(nx),
      ay = Math.abs(ny),
      az = Math.abs(nz),
      f = ay > 0.72 ? p => [p[0], p[2]] : ax > az ? p => [p[2], p[1]] : p => [p[0], p[1]];
    const i = this.v;
    /* a board has its grain along its length, whichever way it lies */ if (
      (this.lay === K.timber || this.lay === K.wood) &&
      ux * ux + uy * uy + uz * uz > vx * vx + vy * vy + vz * vz
    )
      flipUV = !flipUV;
    for (const p of [a, b, c, d]) {
      const t = f(p);
      this.vert(p[0], p[1], p[2], nx, ny, nz, flipUV ? t[1] : t[0], flipUV ? t[0] : t[1]);
    }
    this.tri(i, i + 1, i + 2);
    this.tri(i, i + 2, i + 3);
    return this;
  }
  box(x0, y0, z0, x1, y1, z1, skip = '') {
    if (!skip.includes('f')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    if (!skip.includes('b')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    if (!skip.includes('l')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (!skip.includes('r')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    if (!skip.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (!skip.includes('d')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    return this;
  }
  /* centred box helper: centre x,z ; base y ; size */
  bx(cx, y, cz, sx, sy, sz, skip) {
    return this.box(cx - sx / 2, y, cz - sz / 2, cx + sx / 2, y + sy, cz + sz / 2, skip);
  }
  /* surface of revolution. prof: [[r,y],...] bottom to top */
  lathe(cx, cz, prof, seg = 12, a0 = 0, a1 = TAU, smoothN = true, sq) {
    const base = this.v,
      n = prof.length,
      ns = [];
    for (let k = 0; k < n; k++) {
      const p = prof[Math.max(0, k - 1)],
        q = prof[Math.min(n - 1, k + 1)];
      const dr = q[0] - p[0],
        dy = q[1] - p[1],
        l = hyp(dr, dy) || 1;
      ns.push([dy / l, -dr / l]);
    }
    let vv = 0;
    for (let k = 0; k < n; k++) {
      if (k) vv += hyp(prof[k][0] - prof[k - 1][0], prof[k][1] - prof[k - 1][1]);
      for (let j = 0; j <= seg; j++) {
        const a = a0 + ((a1 - a0) * j) / seg,
          sx = Math.sin(a),
          cz_ = Math.cos(a),
          r = prof[k][0];
        this.vert(
          cx + sx * r,
          prof[k][1],
          cz + cz_ * r * (sq || 1),
          sx * ns[k][0],
          ns[k][1],
          cz_ * ns[k][0],
          (a - a0) * Math.max(r, 0.3),
          vv,
        );
      }
    }
    for (let k = 0; k < n - 1; k++)
      for (let j = 0; j < seg; j++) {
        const i = base + k * (seg + 1) + j,
          m = i + seg + 1;
        this.tri(i, i + 1, m + 1);
        this.tri(i, m + 1, m);
      }
    return this;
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
    if (cap) this.disc(cx, y1, cz, r1, seg);
    return this;
  }
  disc(cx, y, cz, r, seg = 8, up = 1) {
    const c = this.vert(cx, y, cz, 0, up, 0, cx, cz),
      b = this.v;
    for (let j = 0; j <= seg; j++) {
      const a = (TAU * j) / seg,
        x = cx + Math.sin(a) * r,
        z = cz + Math.cos(a) * r;
      this.vert(x, y, z, 0, up, 0, x, z);
    }
    for (let j = 0; j < seg; j++) up > 0 ? this.tri(c, b + j, b + j + 1) : this.tri(c, b + j + 1, b + j);
    return this;
  }
  dome(cx, y, cz, r, h, seg = 16, rings = 6, bulge = 0, sq) {
    const p = [];
    for (let k = 0; k <= rings; k++) {
      const a = ((k / rings) * PI) / 2;
      p.push([Math.max(0.001, r * Math.cos(a) * (1 + bulge * Math.sin(a * 2))), y + h * Math.sin(a)]);
    }
    return this.lathe(cx, cz, p, seg, 0, TAU, true, sq);
  }
  /* tube along points */
  tube(pts, r, seg = 5, r1 = r) {
    const b = this.v,
      n = pts.length;
    let L = 0;
    for (let k = 0; k < n; k++) {
      const p = pts[Math.max(0, k - 1)],
        q = pts[Math.min(n - 1, k + 1)];
      let tx = q[0] - p[0],
        ty = q[1] - p[1],
        tz = q[2] - p[2];
      const l = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
      tx /= l;
      ty /= l;
      tz /= l;
      let ax = Math.abs(ty) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      let ux = ty * ax[2] - tz * ax[1],
        uy = tz * ax[0] - tx * ax[2],
        uz = tx * ax[1] - ty * ax[0];
      const m = Math.sqrt(ux * ux + uy * uy + uz * uz);
      ux /= m;
      uy /= m;
      uz /= m;
      const vx = ty * uz - tz * uy,
        vy = tz * ux - tx * uz,
        vz = tx * uy - ty * ux,
        R = r + ((r1 - r) * k) / (n - 1);
      if (k) L += hyp(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]);
      for (let j = 0; j <= seg; j++) {
        const a = (TAU * j) / seg,
          c = Math.cos(a),
          s = Math.sin(a),
          x = ux * c + vx * s,
          y = uy * c + vy * s,
          z = uz * c + vz * s;
        this.vert(pts[k][0] + x * R, pts[k][1] + y * R, pts[k][2] + z * R, x, y, z, a * R, L);
      }
    }
    for (let k = 0; k < n - 1; k++)
      for (let j = 0; j < seg; j++) {
        const i = b + k * (seg + 1) + j,
          m = i + seg + 1;
        this.tri(i, i + 1, m + 1);
        this.tri(i, m + 1, m);
      }
    return this;
  }
  /* flat polygon with holes in XY, extruded z0..z1 (walls with arched openings) */
  extrude(shape, holes, z0, z1, back = false) {
    const S = shape.map(p => new THREE.Vector2(p[0], p[1])),
      H = holes.map(h => h.map(p => new THREE.Vector2(p[0], p[1])));
    if (THREE.ShapeUtils.isClockWise(S)) S.reverse();
    H.forEach(h => {
      if (!THREE.ShapeUtils.isClockWise(h)) h.reverse();
    });
    const f = THREE.ShapeUtils.triangulateShape(S, H),
      all = S.concat(...H);
    let b = this.v;
    for (const p of all) this.vert(p.x, p.y, z1, 0, 0, 1, p.x, p.y);
    for (const t of f) this.tri(b + t[0], b + t[1], b + t[2]);
    if (back) {
      b = this.v;
      for (const p of all) this.vert(p.x, p.y, z0, 0, 0, -1, p.x, p.y);
      for (const t of f) this.tri(b + t[0], b + t[2], b + t[1]);
    }
    for (const r of [S, ...H])
      for (let i = 0; i < r.length; i++) {
        const p = r[i],
          q = r[(i + 1) % r.length];
        this.quad([p.x, p.y, z1], [p.x, p.y, z0], [q.x, q.y, z0], [q.x, q.y, z1]);
      }
    return this;
  }
  /* extruded polygon in plan (x,z), y0..y1 */
  prism(pts, y0, y1, top = true, bottom = false) {
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i],
        q = pts[(i + 1) % n];
      ar += p[0] * q[1] - q[0] * p[1];
    }
    const P = ar > 0 ? pts.slice().reverse() : pts;
    for (let i = 0; i < n; i++) {
      const p = P[i],
        q = P[(i + 1) % n];
      this.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]);
    }
    if (top || bottom) {
      const S = P.map(p => new THREE.Vector2(p[0], -p[1])),
        f = THREE.ShapeUtils.triangulateShape(S, []);
      if (top) {
        const b = this.v;
        for (const p of P) this.vert(p[0], y1, p[1], 0, 1, 0, p[0], p[1]);
        for (const t of f) this.tri(b + t[0], b + t[1], b + t[2]);
      }
      if (bottom) {
        const b = this.v;
        for (const p of P) this.vert(p[0], y0, p[1], 0, -1, 0, p[0], p[1]);
        for (const t of f) this.tri(b + t[0], b + t[2], b + t[1]);
      }
    }
    return this;
  }
  /* hipped / gabled roof over a rectangle */
  gable(x0, z0, x1, z1, y, h, alongX = true, ov = 0.35) {
    x0 -= ov;
    x1 += ov;
    z0 -= ov;
    z1 += ov;
    const mx = (x0 + x1) / 2,
      mz = (z0 + z1) / 2;
    if (alongX) {
      this.quad([x0, y, z1], [x1, y, z1], [x1, y + h, mz], [x0, y + h, mz]);
      this.quad([x1, y, z0], [x0, y, z0], [x0, y + h, mz], [x1, y + h, mz]);
      const c = this.col,
        l = this.lay,
        us = this.us;
      for (const [x, a, b, s] of [
        [x0 + ov, z0, z1, -1],
        [x1 - ov, z1, z0, 1],
      ]) {
        const i = this.v;
        this.vert(x, y, a, s, 0, 0, a, y);
        this.vert(x, y, b, s, 0, 0, b, y);
        this.vert(x, y + h, mz, s, 0, 0, mz, y + h);
        this.tri(i, i + 1, i + 2);
      }
    } else {
      this.quad([x1, y, z1], [x1, y, z0], [mx, y + h, z0], [mx, y + h, z1], true);
      this.quad([x0, y, z0], [x0, y, z1], [mx, y + h, z1], [mx, y + h, z0], true);
      for (const [z, a, b, s] of [
        [z1 - ov, x0, x1, 1],
        [z0 + ov, x1, x0, -1],
      ]) {
        const i = this.v;
        this.vert(a, y, z, 0, 0, s, a, y);
        this.vert(b, y, z, 0, 0, s, b, y);
        this.vert(mx, y + h, z, 0, 0, s, mx, y + h);
        this.tri(i, i + 1, i + 2);
      }
    }
    return this;
  }
  hip(x0, z0, x1, z1, y, h, ov = 0.4) {
    x0 -= ov;
    x1 += ov;
    z0 -= ov;
    z1 += ov;
    const w = x1 - x0,
      d = z1 - z0;
    if (w >= d) {
      const a = x0 + d / 2,
        b = x1 - d / 2,
        m = (z0 + z1) / 2;
      this.quad([x0, y, z1], [x1, y, z1], [b, y + h, m], [a, y + h, m]);
      this.quad([x1, y, z0], [x0, y, z0], [a, y + h, m], [b, y + h, m]);
      this.quad([x0, y, z0], [x0, y, z1], [a, y + h, m], [a, y + h, m - 0.001]);
      this.quad([x1, y, z1], [x1, y, z0], [b, y + h, m - 0.001], [b, y + h, m]);
    } else {
      const a = z0 + w / 2,
        b = z1 - w / 2,
        m = (x0 + x1) / 2;
      this.quad([x1, y, z1], [x1, y, z0], [m, y + h, a], [m, y + h, b]);
      this.quad([x0, y, z0], [x0, y, z1], [m, y + h, b], [m, y + h, a]);
      this.quad([x0, y, z1], [x1, y, z1], [m, y + h, b], [m - 0.001, y + h, b]);
      this.quad([x1, y, z0], [x0, y, z0], [m - 0.001, y + h, a], [m, y + h, a]);
    }
    return this;
  }
  pyramid(cx, y, cz, r, h, seg = 8, conc = 0) {
    const p = [];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      p.push([Math.max(0.001, r * (1 - t) * (1 - conc * Math.sin(t * PI))), y + h * t]);
    }
    return this.lathe(cx, cz, p, seg);
  }
  /* empty again, but keep the big buffers: the street detail reuses two builders all the time */
  reset() {
    for (const b of [this.p, this.nr, this.uv, this.c, this.s, this.ix]) b.n = 0;
    this.v = 0;
    this.lite = false;
    this.m = null;
    this.sw = 0;
    this.stack.length = 0;
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p.out(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nr.out(), 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv.out(), 2));
    const c = new Uint8Array(this.v * 4),
      s = this.c.a,
      W = this.nr.a;
    const q = v => (v <= 0 ? 0 : v >= 1 ? 255 : Math.sqrt(v) * 255);
    let a0 = -1,
      b0 = 0,
      d0 = 0,
      a1 = 0,
      b1 = 0,
      d1 = 0;
    for (let i = 0, k = 0, t = 0; i < this.v; i++, k += 4, t += 3) {
      if (s[t] !== a0 || s[t + 1] !== b0 || s[t + 2] !== d0) {
        a0 = s[t];
        b0 = s[t + 1];
        d0 = s[t + 2];
        a1 = q(a0);
        b1 = q(b0);
        d1 = q(d0);
      }
      c[k] = a1;
      c[k + 1] = b1;
      c[k + 2] = d1;
      const w = W[k + 3];
      c[k + 3] = w > 0 ? 255 - w * 2 : 255;
    }
    g.setAttribute('aCol', new THREE.BufferAttribute(c, 4, true));
    g.setAttribute('aSrf', new THREE.BufferAttribute(this.s.out(), 4, true));
    const ix = this.ix.a.subarray(0, this.ix.n);
    g.setIndex(new THREE.BufferAttribute(this.v < 65536 ? new Uint16Array(ix) : ix.slice(), 1));
    ball_(g);
    return g;
  }
}
/* bounding sphere round the middle of the box: one pass over plain arrays */
function ball_(g) {
  const p = g.attributes.position.array,
    n = p.length;
  let x0 = 1e9,
    y0 = 1e9,
    z0 = 1e9,
    x1 = -1e9,
    y1 = -1e9,
    z1 = -1e9;
  for (let i = 0; i < n; i += 3) {
    const x = p[i],
      y = p[i + 1],
      z = p[i + 2];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    if (z < z0) z0 = z;
    if (z > z1) z1 = z;
  }
  if (!n) x0 = x1 = y0 = y1 = z0 = z1 = 0;
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    cz = (z0 + z1) / 2;
  let r = 0;
  for (let i = 0; i < n; i += 3) {
    const x = p[i] - cx,
      y = p[i + 1] - cy,
      z = p[i + 2] - cz,
      d = x * x + y * y + z * z;
    if (d > r) r = d;
  }
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), Math.sqrt(r));
}
/* outline helpers */
const pointedArch = (x0, x1, y0, ys, ya, n = 5) => {
  const m = (x0 + x1) / 2,
    w = (x1 - x0) / 2,
    h = ya - ys,
    o = [
      [x1, y0],
      [x1, ys],
    ];
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    o.push([m + w * Math.cos((t * PI) / 2) ** 0.86, ys + h * Math.sin((t * PI) / 2) ** 1.12]);
  }
  for (let k = n - 1; k >= 0; k--) {
    const t = k / n;
    o.push([m - w * Math.cos((t * PI) / 2) ** 0.86, ys + h * Math.sin((t * PI) / 2) ** 1.12]);
  }
  o.push([x0, y0]);
  return o;
};
const roundArch = (x0, x1, y0, ys, n = 8) => {
  const m = (x0 + x1) / 2,
    r = (x1 - x0) / 2,
    o = [[x1, y0]];
  for (let k = 0; k <= n; k++) {
    const a = (PI * k) / n;
    o.push([m + r * Math.cos(a), ys + r * Math.sin(a)]);
  }
  o.push([x0, y0]);
  return o;
};
const rectPts = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
/* signs, plates and posters use a second tiny builder with atlas uvs */
class SB {
  constructor() {
    this.p = new Buf(Float32Array, 1200);
    this.n = new Buf(Float32Array, 1200);
    this.u = new Buf(Float32Array, 800);
    this.g = new Buf(Float32Array, 400);
    this.ix = new Buf(Uint32Array, 600);
    this.v = 0;
  }
  /* quad centre, right vector, up vector, half sizes */
  add(cx, cy, cz, rx, rz, hw, hh, uv, glow = 0, tilt = 0) {
    const r = uvOf(uv),
      nx = -rz,
      nz = rx,
      b = this.v;
    for (const [s, t] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      this.p.p3(cx + rx * hw * s - nx * tilt * t * -1, cy + hh * t, cz + rz * hw * s - nz * tilt * t * -1);
      this.n.p3(nx, 0, nz);
      this.u.p2(s < 0 ? r[0] : r[2], t < 0 ? r[1] : r[3]);
      this.g.p1(glow);
    }
    this.ix.p3(b, b + 1, b + 2);
    this.ix.p3(b, b + 2, b + 3);
    this.v += 4;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p.out(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.n.out(), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.u.out(), 2));
    g.setAttribute('aGlow', new THREE.BufferAttribute(this.g.out(), 1));
    g.setIndex(new THREE.BufferAttribute(this.ix.out(), 1));
    g.computeBoundingSphere();
    return g;
  }
}
