/* ============================================================
   10i  OVER THE STREET AND ON ITS WALLS: cables from house to house in bundles, with junction boxes and coils of what was too long, party flags on strings,
        banners across the lanes, tarpaulins roped over narrow market lanes, bills pasted on blank walls. Parties, films and classes are invented (03b_street_art.js).
        Drawn with the street cells, from fixed numbers per street, so it is the same every time. Nothing hangs lower than 4 m over a lane or 5 m over a wider street.
   ============================================================ */
/* printed cloth: P(u, v) -> [x, y, z], u left to right, v from the foot up */
SB.prototype.cloth = function (nu, nv, P, uv, glow = 0) {
  const r = uvOf(uv),
    b = this.v,
    e = 0.01;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu,
        v = j / nv,
        p = P(u, v),
        a = P(Math.min(1, u + e), v),
        c = P(Math.max(0, u - e), v),
        d = P(u, Math.min(1, v + e)),
        f = P(u, Math.max(0, v - e)),
        ux = a[0] - c[0],
        uy = a[1] - c[1],
        uz = a[2] - c[2],
        vx = d[0] - f[0],
        vy = d[1] - f[1],
        vz = d[2] - f[2];
      let nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      this.p.p3(p[0], p[1], p[2]);
      this.n.p3(nx / l, ny / l, nz / l);
      this.u.p2(lerp(r[0], r[2], u), lerp(r[1], r[3], v));
      this.g.p1(glow);
      this.v++;
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const k = b + j * (nu + 1) + i,
        m = k + nu + 1;
      this.ix.p3(k, k + 1, m + 1);
      this.ix.p3(k, m + 1, m);
    }
};
const OVERK = { bazaar: 1, back: 1, opera: 0.75, colaba: 0.5, dock: 0.4, fort: 0.3, church: 0.2, ballard: 0.25, cuffe: 0.3, malabar: 0.2 },
  FLAGC = [
    ['#0c7a86', '#e9fbf6'],
    ['#6a2a8a', '#f6e27a'],
    ['#b8860b', '#fff8e2'],
    ['#e0641a', '#e9b02a'],
    ['#c42a22', '#f2efe6', '#1f7a4a', '#e8b81c', '#2a5aa8'],
  ].map(l => l.map(srgb));
/* the house wall one meets going from (x, z) in direction (dx, dz): [distance, house] */
function wallAcross(x, z, dx, dz, from) {
  for (let d = from; d < from + 8; d += 0.3) {
    const i = RASTA.house(x + dx * d, z + dz * d);
    if (i >= 0) {
      let a = d - 0.3,
        c = d;
      for (let k = 0; k < 4; k++) {
        const m = (a + c) / 2;
        if (RASTA.house(x + dx * m, z + dz * m) >= 0) c = m;
        else a = m;
      }
      return [c, i];
    }
  }
  return null;
}
function* overhead(g, f, S, x0, z0, cs) {
  if (!RASTA.house) return;
  const ids = new Set(),
    far = f.lite;
  for (let i = Math.floor(x0 / 48); i <= Math.floor((x0 + cs) / 48); i++)
    for (let j = Math.floor(z0 / 48); j <= Math.floor((z0 + cs) / 48); j++) {
      const l = edgeGrid.cell(i, j);
      if (l) for (const k of l) ids.add(k);
    }
  const a = {},
    sag = (A, B, s, n) => {
      const o = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        o.push([lerp(A[0], B[0], t), lerp(A[1], B[1], t) - s * 4 * t * (1 - t), lerp(A[2], B[2], t)]);
      }
      return o;
    };
  let n = 0;
  for (const id of ids) {
    const e = MAP.edges[id];
    if (e.cls < 2 || e.cls > 4 || e.len < 26 || e.quay) continue;
    edgeAt(e, e.len / 2, a);
    const zn = RASTA.zoneAt(a.x, a.z),
      k0 = OVERK[zn];
    if (!k0) continue;
    const Q = RNG(id * 191 + 7),
      party = Q.i(0, 2),
      covered = e.cls === 4 && (zn === 'bazaar' || zn === 'back') && e.hw < 3.6 && Q.b(0.3);
    let last = -99,
      prev = null;
    for (let s = 5 + Q() * 8, k = 0; s < e.len - 5; s += Q.r(6, 14) / k0, k++) {
      const R = RNG(id * 7919 + k * 104729 + 3),
        t = R();
      edgeAt(e, s, a);
      if (a.x < x0 || a.x >= x0 + cs || a.z < z0 || a.z >= z0 + cs) continue;
      const L = wallAcross(a.x, a.z, a.dz, -a.dx, e.hw),
        M = wallAcross(a.x, a.z, -a.dz, a.dx, e.hw);
      if (!L || !M || L[0] + M[0] > 26) continue;
      const lo = e.cls === 4 ? 4.4 : 5.6,
        h1 = bInfo(L[1]).H,
        h2 = bInfo(M[1]).H,
        top = Math.min(h1, h2),
        at = (w, y, o = 0) => [a.x + a.dz * w + a.dx * o, y, a.z - a.dx * w + a.dz * o],
        W1 = L[0] - 0.04,
        W2 = -M[0] + 0.04;
      if (top < lo + 0.4) continue;
      if (++n % 4 === 0) yield 0;
      g.at(0, 0, 0, 0);
      f.at(0, 0, 0, 0);
      /* along the fronts, from hook to hook */ {
        const P = [at(W1 - 0.1, R.r(lo + 0.2, Math.min(h1 - 0.3, lo + 2.2))), at(W2 + 0.1, R.r(lo + 0.2, Math.min(h2 - 0.3, lo + 2.2)))];
        if (prev && prev.k === k - 1)
          for (let q = 0; q < 2; q++) {
            const A = prev.P[q],
              B = P[q];
            if (Math.abs(prev.w[q] - (q ? W2 : W1)) > 0.9 || R.b(0.2)) continue;
            for (let c = 0, m = far ? 1 : R.i(1, 4); c < m; c++) {
              const th = !far && R.b(0.25),
                dy = c * 0.07;
              f.mat(th ? K.cable : K.rubber, th ? 0xffffff : 0x1a1918, 0.5);
              f.tube(
                sag([A[0], A[1] - dy, A[2]], [B[0], B[1] - dy, B[2]], R.r(0.12, 0.55), far ? 2 : 4),
                th ? 0.024 : R.r(0.008, 0.014),
                3,
              );
            }
          }
        prev = { k, P, w: [W1, W2] };
      }
      if (covered && t < 0.55) {
        /* tarpaulin from wall to wall */ const l = R.r(3.2, 5.2),
          ya = R.r(lo - 0.1, lo + 0.5),
          yb = ya + R.r(-0.35, 0.35),
          bag = R.r(0.25, 0.55),
          wa = W1 - R.r(0.1, 0.4),
          wb = R.b(0.7) ? W2 + R.r(0.1, 0.4) : lerp(W1, W2, 0.66),
          ph = R() * 9;
        g.mat(R.b(0.8) ? K.tarp : K.canvas, R.p(SHEETC), 0.5);
        g.sheet(
          far ? 2 : 9,
          far ? 2 : 8,
          (u, v) => {
            const p = at(
              lerp(wa, wb, v),
              lerp(ya, yb, v) - bag * Math.sin(v * PI) * (0.65 + 0.35 * Math.sin(u * PI)) - (far ? 0 : 0.03 * Math.sin(u * 19 + ph) * v),
              (u - 0.5) * l + 0.06 * Math.sin(v * 9 + ph),
            );
            return [p[0], p[1], p[2], 1, 0.05];
          },
          (u, v) => [u * l, -v * (wa - wb)],
          { back: 1 },
        );
        if (!far) {
          f.mat(K.rope, 0xd0b888, 0.5);
          for (const o of [-0.5, 0, 0.5]) {
            f.tube([at(wa, ya, o * l), at(W1, ya + 0.25, o * l * 1.1)], 0.008, 3);
            f.tube([at(wb, yb, o * l), at(W2, yb + 0.3, o * l * 1.1)], 0.008, 3);
          }
        }
        last = s;
        continue;
      }
      if (t > 0.9 && s - last > 40 && L[0] + M[0] > 6.4 && top > lo + 1.6) {
        /* banner: seen from both ends of the street */ last = s;
        const w = Math.min(4.6, L[0] + M[0] - 2.4),
          h = w / 2,
          c = (W1 + W2) / 2 + R.r(-0.4, 0.4),
          y1 = Math.max(lo + h * 0.4 + 0.3, Math.min(top - 0.5, lo + h + R.r(0.3, 1.1))),
          dr = R.r(-0.25, 0.25),
          i = R.b(0.5) ? [0, 2, 0][party] : R.i(0, 3),
          ph = R() * 9;
        for (const s2 of [1, -1])
          S.cloth(
            far ? 1 : 8,
            far ? 1 : 4,
            (u, v) => {
              const q = (u - 0.5) * w * s2,
                z = 0.07 * Math.sin(u * 5 + ph) * (1 - v) + 0.05 * Math.sin(v * 7 + u * 3);
              return at(
                c + q,
                y1 - h * (1 - v) + (dr * q) / w - 0.1 * Math.sin(u * PI) * v,
                s2 * 0.012 + (s2 > 0 ? z : 0.07 * Math.sin((1 - u) * 5 + ph) * (1 - v) + 0.05 * Math.sin(v * 7 + (1 - u) * 3)),
              );
            },
            SIGN.banner(i),
          );
        if (!far) {
          f.mat(K.rope, 0xe0d8c4, 0.5);
          for (const q of [-1, 1])
            for (const v of [0, 1])
              f.tube([at(c + (q * w) / 2, y1 - h * (1 - v) + (dr * q) / 2), at(q > 0 ? W1 : W2, y1 - h * (1 - v) * 0.8 + 0.35)], 0.007, 3);
        }
        continue;
      }
      if (t > 0.78 && t <= 0.9) {
        /* small flags on a string, across and back */ const C = R.b(0.7) ? FLAGC[party] : R.p(FLAGC),
          y1 = R.r(lo + 0.1, Math.min(top - 0.3, lo + 2)),
          m = R.i(1, 3);
        let A = at(W1, y1, 0);
        for (let q = 0; q < m; q++) {
          const B = at(q & 1 ? W1 : W2, y1 + R.r(-0.3, 0.3), (q + 1) * 1.7),
            P = sag(A, B, R.r(0.2, 0.5), 6),
            l = hyp(B[0] - A[0], B[2] - A[2]),
            cnt = Math.floor(l / (far ? 0.9 : 0.34)),
            ux = (B[0] - A[0]) / l,
            uz = (B[2] - A[2]) / l;
          if (!far) {
            f.mat(K.rope, 0xe8e0cc, 0.5);
            f.tube(P, 0.004, 3);
          }
          for (let c = 0; c < cnt; c++) {
            const u = (c + 0.5) / cnt,
              x = lerp(A[0], B[0], u),
              y = lerp(A[1], B[1], u) - 0.35 * 4 * u * (1 - u) * 0.9,
              z = lerp(A[2], B[2], u),
              w = far ? 0.28 : 0.11;
            f.mat(K.cotton, C[c % C.length], 0.5);
            const b = f.v;
            f.vert(x - ux * w, y, z - uz * w, -uz, 0, ux, 0, 0);
            f.vert(x + ux * w, y, z + uz * w, -uz, 0, ux, w * 2, 0);
            f.sway(0.6);
            f.vert(x, y - (far ? 0.34 : 0.27), z, -uz, 0, ux, w, -0.27);
            f.sway(0);
            f.tri(b, b + 2, b + 1);
            f.tri(b, b + 1, b + 2);
          }
          A = B;
        }
        continue;
      }
      /* cables: power, telephone, television, and nobody takes the dead ones down */ const c = far ? 2 : R.i(2, 6),
        y1 = R.r(lo, Math.min(h1 - 0.3, lo + 4)),
        y2 = R.r(lo, Math.min(h2 - 0.3, lo + 4)),
        o1 = R.r(-1.5, 1.5);
      for (let q = 0; q < c; q++) {
        const th = R.b(0.2);
        f.mat(th ? K.cable : K.rubber, th ? 0xffffff : R.b(0.15) ? 0x5a5a58 : 0x1a1918, 0.5);
        f.tube(
          sag(
            at(W1, y1 + q * R.r(-0.12, 0.12), o1 + q * 0.1),
            at(W2, y2 + q * R.r(-0.12, 0.12), -o1 + R.r(-1, 1)),
            R.r(0.2, 0.8),
            far ? 3 : 6,
          ),
          th ? 0.026 : R.r(0.008, 0.014),
          th ? 4 : 3,
        );
      }
      if (far) continue;
      if (R.b(0.42)) {
        /* junction box on the wall where they end: grey tin, a door that does not shut, loops in and out, a coil */ const sd = R.b(0.5)
            ? 1
            : -1,
          P = at(sd > 0 ? W1 : W2, Math.max(2.7, (sd > 0 ? y1 : y2) - R.r(0.5, 1.6)), sd > 0 ? o1 : -o1),
          nx = -a.dz * sd,
          nz = a.dx * sd;
        f.at(P[0], P[1], P[2], Math.atan2(nx, nz));
        const w = R.r(0.15, 0.24),
          h = R.r(0.2, 0.32);
        f.mat(K.paint, R.p([0x8a8f8c, 0x6f7a78, 0x9a9486, 0x4f5c66]), 0.6, 0.2);
        f.box(-w, -h, 0, w, h, 0.15, 'b');
        f.mat(K.rubber, 0x161616, 0.6);
        f.box(-w + 0.015, -h + 0.02, 0.1505, w - 0.015, -h + 0.028, 0.1515, 'blrtd');
        f.push();
        f.sub(-w, 0, 0.152, -R.r(0.0, 0.9));
        f.mat(K.paint, 0x9aa09c, 0.6, 0.2);
        f.box(0, -h + 0.02, -0.004, w * 2 - 0.02, h - 0.02, 0.006);
        f.pop();
        const up = (sd > 0 ? y1 : y2) - P[1];
        f.mat(K.rubber, 0x1a1918, 0.5);
        for (let q = 0; q < R.i(3, 6); q++) {
          const x = R.r(-w, w) * 0.8;
          f.tube(
            [
              [x, h, 0.06],
              [x + R.r(-0.1, 0.1), h + up * 0.4, 0.1 + R() * 0.1],
              [R.r(-0.1, 0.1), up, 0.03],
            ],
            R.r(0.007, 0.012),
            3,
          );
        }
        for (let q = 0; q < R.i(1, 4); q++) {
          const x = R.r(-w, w) * 0.8;
          f.tube(
            [
              [x, -h, 0.07],
              [x + R.r(-0.2, 0.2), -h - 0.3, 0.14],
              [x + R.r(-0.4, 0.4), -h - 0.15 + R() * 0.2, 0.06],
              [x + R.r(-0.5, 0.5), -h - R.r(0.4, 1.4), 0.02],
            ],
            R.r(0.006, 0.011),
            3,
          );
        }
        if (R.b(0.5)) {
          const r = R.r(0.13, 0.22),
            O = [];
          for (let q = 0; q <= 26; q++) {
            const b = (q / 26) * TAU * 2.1;
            O.push([w + 0.32 + Math.sin(b) * r, -0.1 + Math.cos(b) * r * 1.15, 0.05 + q * 0.0016]);
          }
          f.mat(R.b(0.5) ? K.cable : K.rubber, R.b(0.5) ? 0xffffff : 0x1a1918, 0.5);
          f.tube(O, 0.01, 4);
        }
      }
    }
  }
  g.at(0, 0, 0, 0);
  f.at(0, 0, 0, 0);
}
/* bills on blank stretches of house wall: a row of the same one, over the remains of others */
function pasteUp(S, f, b) {
  if (b.marine || b.fg & (BF.SHOP | BF.ARC | BF.MAR) || b.st === 7) return;
  const zn = b.zn,
    k0 =
      zn === ZN.bazaar || zn === ZN.back
        ? 0.85
        : zn === ZN.opera || zn === ZN.dock || zn === ZN.colaba
          ? 0.65
          : zn === ZN.malabar || zn === ZN.nariman
            ? 0.15
            : 0.4,
    R = RNG(b.sd * 41 + 3),
    W = frameOf(b);
  for (const e of planOf(b).T[0].E) {
    if (!e.road || e.l < 3) continue;
    const nb = Math.max(1, Math.round(e.n)),
      bw = e.l / nb,
      u0 = Math.round(e.u),
      A = W.P(e.a),
      B = W.P(e.b),
      n = W.N(e.na),
      rx = (B[0] - A[0]) / e.l,
      rz = (B[1] - A[1]) / e.l;
    for (let j = 0; j < nb; j++) {
      if (((u0 + j) & 3) !== 3 || !R.b(k0) || bw < 1.4) continue;
      const m = lerp(0, e.l, (j + 0.5) / nb),
        s = R.r(0.85, 1.15),
        w = 0.25 * s,
        h = 0.315 * s,
        cols = Math.min(Math.floor((bw * 0.86) / (w * 2)), R.i(2, 6)),
        rows = R.b(0.35) ? 2 : 1,
        main = R.i(0, 9),
        y0 = CURB + R.r(1.25, 1.7),
        xs = m - (cols - 1) * w + R.r(-0.15, 0.15);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          if (R.b(0.1)) continue;
          const q = xs + c * w * 2.02 + R.r(-0.015, 0.015),
            y = y0 + r * h * 2.03 + R.r(-0.02, 0.02),
            o = 0.012 + 0.0012 * ((c + r) % 3);
          S.add(A[0] + rx * q + n[0] * o, y, A[1] + rz * q + n[1] * o, rx, rz, w, h, SIGN.bill(R.b(0.78) ? main : R.i(0, 9)), 0);
        }
    }
  }
}
