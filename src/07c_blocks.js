/* ============================================================
   07c  BLOCK MIDDLES: behind every street front lies a crowded mesh of smaller
        houses. Seen from the Sea Link, a flyover or a rooftop they are the city
   ============================================================ */
const DEEP = { by: new Map(), n: 0, drop: 5.2 };
function fillBlocks(cs) {
  const inR = (r, x, z) => {
    let o = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
      if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) o = !o;
    return o;
  };
  MAP.infill.forEach((r, q) => {
    let best = 0,
      ax = 1,
      az = 0;
    for (let i = 0, n = r.length; i < n; i += 2) {
      const dx = r[(i + 2) % n] - r[i],
        dz = r[(i + 3) % n] - r[i + 1],
        l = hyp(dx, dz);
      if (l > best) {
        best = l;
        ax = dx / l;
        az = dz / l;
      }
    }
    let u0 = 1e9,
      u1 = -1e9,
      v0 = 1e9,
      v1 = -1e9;
    for (let i = 0; i < r.length; i += 2) {
      const u = r[i] * ax + r[i + 1] * az,
        v = -r[i] * az + r[i + 1] * ax;
      u0 = Math.min(u0, u);
      u1 = Math.max(u1, u);
      v0 = Math.min(v0, v);
      v1 = Math.max(v1, v);
    }
    const W = (u, v) => [u * ax - v * az, u * az + v * ax],
      h = k => hash(q * 57.3 + k * 3.71);
    let k = 0,
      row = 0;
    const fits = (u, v, w, d) => {
      for (const a of [0, 0.5, 1])
        for (const b of [0, 0.5, 1]) {
          const p = W(u - 0.7 + a * (w + 1.4), v - 0.7 + b * (d + 1.4));
          if (!inR(r, p[0], p[1])) return false;
        }
      return true;
    };
    const put = (u, v, w, d, s) => {
      const p = W(u + w / 2, v + d / 2),
        t = h((k += 1)),
        fl = Math.max(1, MAP.infF[q] + (t < 0.24 ? -1 : t < 0.66 ? 0 : t < 0.92 ? 1 : 2)),
        key = Math.floor(p[0] / cs) + ',' + Math.floor(p[1] / cs);
      let c = DEEP.by.get(key);
      if (!c) DEEP.by.set(key, (c = []));
      c.push({
        x: p[0],
        z: p[1],
        ax,
        az,
        w,
        d,
        H: 4 + fl * 3.1 + h(k + 0.3) * 0.7 - 0.3,
        low: Math.max(2, 4 + MAP.infF[q] * 3.1 - DEEP.drop) - 0.1,
        s: Math.floor(h(k + 0.6) * 65535),
      });
      DEEP.n++;
    };
    for (let v = v0 + 0.8; v < v1; row++) {
      const d = 8.2 + h(++k) * 5;
      for (let u = u0 + 0.8 + h(++k) * 3; u < u1;) {
        const w = 7 + h(++k) * 8.5;
        if (fits(u, v, w, d)) put(u, v, w, d);
        else
          for (const a of [0, 0.5])
            for (const b of [0, 0.5]) if (fits(u + a * w, v + b * d, w * 0.48, d * 0.48)) put(u + a * w, v + b * d, w * 0.48, d * 0.48);
        u += w + (h(++k) < 0.3 ? 1.7 + h(k + 0.1) * 1.8 : 0.12);
      }
      v += d + (row & 1 ? 2 + h(++k) * 1.6 : 0.12);
    }
  });
}
function deepHouse(F, q) {
  const { x, z, ax, az, w, d, H, low, s } = q,
    hw = w / 2,
    hd = d / 2,
    P = (a, b) => [x + a * ax - b * az, z + a * az + b * ax],
    h = k => hash(s * 0.37 + k * 11.9),
    set = TINT[[4, 3, 1, 4][s & 3]],
    tint = set[(s >> 2) % set.length],
    C = [P(-hw, hd), P(hw, hd), P(hw, -hd), P(-hw, -hd)],
    NN = [
      [-az, ax],
      [ax, az],
      [az, -ax],
      [-ax, -az],
    ],
    v1 = 4 + ((s >> 6) & 3),
    v0 = v1 - (H - low) / 3.1,
    tile = h(1) < 0.2 && Math.min(w, d) > 5;
  F.age = 0.15 + h(2) * 0.85;
  F.top = H + (tile ? 0 : 0.8);
  for (let i = 0; i < 4; i++) {
    const l = i & 1 ? d : w,
      n = Math.max(1, Math.round(l / 3.3)),
      u = (s >> (i + 3)) & 3;
    F.wallN(
      C[i],
      C[(i + 1) % 4],
      NN[i],
      NN[i],
      low,
      H,
      u,
      u + n,
      v0,
      v1,
      (s >> i) & 1 ? FL.side : s & 32 ? FL.plain : FL.plain2,
      0,
      tint,
      s + i * 7,
      0.8,
    );
  }
  F.top = 1e4;
  if (tile) {
    const e = 0.55,
      along = w >= d,
      a = hw + e,
      b = hd + e,
      m = Math.min(a, b),
      rise = m * 0.55,
      R0 = along ? P(-a + m * 0.9, 0) : P(0, b - m * 0.9),
      R1 = along ? P(a - m * 0.9, 0) : P(0, -b + m * 0.9),
      c = [P(-a, b), P(a, b), P(a, -b), P(-a, -b)],
      y = H - 0.1,
      sl = (n, L, w1) => {
        const b0 = F.v,
          l = hyp(rise, m),
          ny = m / l,
          k = rise / l,
          len = [0, w1, w1 * 0.75, w1 * 0.25];
        L.forEach((p, i) =>
          F.vx(
            p[0],
            p[2],
            p[1],
            n[0] * k,
            ny,
            n[1] * k,
            L.length === 3 && i === 2 ? w1 / 3.2 : len[i] / 1.6,
            p[2] > y + 0.1 ? l / 1.6 : 0,
            FL.tile,
            2,
            WHITE,
            s,
            1,
          ),
        );
        for (let i = 1; i < L.length - 1; i++) F.ix.p3(b0, b0 + i, b0 + i + 1);
      },
      A = (p, yy) => [p[0], p[1], yy],
      T = H + rise;
    if (along) {
      sl(NN[0], [A(c[0], y), A(c[1], y), A(R1, T), A(R0, T)], a * 2);
      sl(NN[1], [A(c[1], y), A(c[2], y), A(R1, T)], b * 2);
      sl(NN[2], [A(c[2], y), A(c[3], y), A(R0, T), A(R1, T)], a * 2);
      sl(NN[3], [A(c[3], y), A(c[0], y), A(R0, T)], b * 2);
    } else {
      sl(NN[0], [A(c[0], y), A(c[1], y), A(R0, T)], a * 2);
      sl(NN[1], [A(c[1], y), A(c[2], y), A(R1, T), A(R0, T)], b * 2);
      sl(NN[2], [A(c[2], y), A(c[3], y), A(R1, T)], a * 2);
      sl(NN[3], [A(c[3], y), A(c[0], y), A(R0, T), A(R1, T)], b * 2);
    }
    return;
  }
  const I = [P(-hw + 0.2, hd - 0.2), P(hw - 0.2, hd - 0.2), P(hw - 0.2, -hd + 0.2), P(-hw + 0.2, -hd + 0.2)],
    dim = tint.map(v => v * 0.84),
    box = (cx, cz, bw, bd, y0, y1, lay, t) => {
      const c = [P(cx - bw, cz + bd), P(cx + bw, cz + bd), P(cx + bw, cz - bd), P(cx - bw, cz - bd)];
      for (let i = 0; i < 4; i++)
        if (lay === FL.side) F.wallN(c[i], c[(i + 1) % 4], NN[i], NN[i], y0, y1, i, i + 1, 1, 2, lay, 0, t, s + i, 0.9);
        else F.strip(c[i], c[(i + 1) % 4], NN[i], NN[i], y0, y1, t, s);
      F.quad3(
        c.map(p => [p[0], y1, p[1]]),
        [0, 1, 0],
        FL.roof,
        2,
        t,
        s,
      );
    };
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    F.strip(C[i], C[j], NN[i], NN[i], H, H + 0.8, tint, s);
    F.strip(I[j], I[i], [-NN[i][0], -NN[i][1]], [-NN[i][0], -NN[i][1]], H, H + 0.8, dim, s);
    F.quad3(
      [
        [C[i][0], H + 0.8, C[i][1]],
        [C[j][0], H + 0.8, C[j][1]],
        [I[j][0], H + 0.8, I[j][1]],
        [I[i][0], H + 0.8, I[i][1]],
      ],
      [0, 1, 0],
      FL.plain,
      0,
      tint,
      s,
    );
  }
  F.poly(C, H + 0.02, true, FL.roof, 2, WHITE, s);
  if (w < 5) return;
  const sx = h(3) < 0.5 ? 1 : -1,
    sz = h(4) < 0.5 ? 1 : -1;
  if (h(5) < 0.62) box(sx * hw * 0.52, sz * hd * 0.5, 1.35, 1.5, H, H + 2.5, FL.side, tint);
  if (h(6) < 0.36) box(-sx * hw * 0.4, sz * hd * 0.35, w * 0.22, d * 0.2, H, H + 2.2 + h(7), FL.side, [0.75, 0.78, 0.8]);
  if (h(8) < 0.7) {
    const r = 0.6 + h(9) * 0.2,
      c = [-sx * hw * 0.55, -sz * hd * 0.5],
      y0 = H + 0.2,
      y1 = y0 + 1.4,
      m = 7;
    let a = P(c[0] + r, c[1]),
      na = NN[1];
    const ring = [];
    for (let i = 1; i <= m; i++) {
      const t = (i / m) * TAU,
        e = P(c[0] + Math.cos(t) * r, c[1] - Math.sin(t) * r),
        n = [Math.cos(t) * ax + Math.sin(t) * az, Math.cos(t) * az - Math.sin(t) * ax];
      F.wallN(a, e, na, n, y0, y1, 0.15, 0.18, 0.15, 0.18, FL.roof, 2, [0.055, 0.058, 0.062], s, 0);
      ring.push(e);
      a = e;
      na = n;
    }
    F.poly(ring, y1, true, FL.roof, 2, [0.075, 0.078, 0.082], s);
  }
}
