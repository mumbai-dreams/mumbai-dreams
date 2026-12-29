/* ============================================================
   01b  CLOTH LAYERS of the kit array: cotton, shirting, denim, saree silk, printed sheet, towel, vest, canvas, tarpaulin, jute.
        White in the picture takes the tint; the spare channel says where the picture keeps its own colour (white ground of a
        check, gold thread, stains). Thread, crease and wear are in the height, so cloth catches the light like cloth.
   ============================================================ */
/* |noise| summed over octaves: creases instead of round bumps, 0 along every crease */
function billow(S, px, py, oct, seed, gain = 0.5) {
  const o = new Float32Array(S * S),
    t = new Float32Array(S * S);
  let a = 1,
    s = 0;
  for (let i = 0; i < oct; i++) {
    const p = px << i,
      q = py << i;
    if (p > S || q > S) break;
    t.fill(0);
    tnoise(S, p, q, seed + i * 131, t, 1);
    for (let k = 0; k < t.length; k++) o[k] += a * Math.abs(t[k] * 2 - 1);
    s += a;
    a *= gain;
  }
  const k = 1.5 / s;
  for (let i = 0; i < o.length; i++) o[i] = Math.min(1, o[i] * k);
  return o;
}
/* jittered cells: nearest distance, gap to the second nearest (0 on the border between two) and a number for each cell */
function voro(S, nx, ny, seed, jit = 0.92) {
  const R = RNG(seed),
    n = nx * ny,
    px = new Float32Array(n),
    py = new Float32Array(n),
    id = new Float32Array(n),
    F = new Float32Array(S * S),
    G = new Float32Array(S * S),
    I = new Float32Array(S * S);
  for (let i = 0; i < n; i++) {
    px[i] = 0.5 + (R() - 0.5) * jit;
    py[i] = 0.5 + (R() - 0.5) * jit;
    id[i] = R();
  }
  for (let y = 0, o = 0; y < S; y++) {
    const v = (y / S) * ny,
      cy = Math.floor(v),
      fy = v - cy;
    for (let x = 0; x < S; x++, o++) {
      const u = (x / S) * nx,
        cx = Math.floor(u),
        fx = u - cx;
      let a = 9,
        b = 9,
        k = 0;
      for (let j = -1; j < 2; j++) {
        const Y = ((cy + j + ny) % ny) * nx;
        for (let i = -1; i < 2; i++) {
          const q = Y + ((cx + i + nx) % nx),
            dx = i + px[q] - fx,
            dy = j + py[q] - fy,
            d = dx * dx + dy * dy;
          if (d < a) {
            b = a;
            a = d;
            k = q;
          } else if (d < b) b = d;
        }
      }
      F[o] = Math.sqrt(a);
      G[o] = Math.sqrt(b) - F[o];
      I[o] = id[k];
    }
  }
  return { f: F, g: G, id: I };
}
/* lay n little shapes over each other, the highest one wins. shape(p, q, k) takes -1..1 across the stamp and gives a height, 0 = nothing there. b1 = half width of the last ones laid */
function stamps(S, n, seed, a0, a1, asp, shape, o = {}) {
  const R = RNG(seed),
    H = new Float32Array(S * S),
    I = new Float32Array(S * S),
    P = new Float32Array(S * S);
  for (let k = 0; k < n; k++) {
    const x0 = R() * S,
      y0 = R() * S,
      t = o.ang ? o.ang(R) : R() * TAU,
      c = Math.cos(t),
      s = Math.sin(t),
      a = (lerp(a0, a1, R()) * S) / 512,
      b = a * asp,
      ex = Math.ceil(Math.abs(c) * a + Math.abs(s) * b),
      ey = Math.ceil(Math.abs(s) * a + Math.abs(c) * b),
      id = R(),
      lift = ((o.lift ?? 0.4) * k) / n;
    for (let j = -ey; j <= ey; j++) {
      const Y = ((((Math.floor(y0) + j) % S) + S) % S) * S;
      for (let i = -ex; i <= ex; i++) {
        const p = (i * c + j * s) / a,
          q = (-i * s + j * c) / b;
        if (p < -1 || p > 1 || q < -1 || q > 1) continue;
        const h = shape(p, q, id);
        if (h <= 0) continue;
        const m = Y + ((((Math.floor(x0) + i) % S) + S) % S),
          z = h + lift;
        if (z > H[m]) {
          H[m] = z;
          I[m] = id;
          P[m] = p;
        }
      }
    }
  }
  return { h: H, id: I, p: P };
}
/* push a field sideways by two others: value noise loses its square grain. turn: also rotate it 45 degrees (still tiles) */
function bend(S, a, n1, n2, k, turn) {
  const o = new Float32Array(S * S),
    M = S - 1;
  for (let y = 0, i = 0; y < S; y++)
    for (let x = 0; x < S; x++, i++) {
      let X = x + (n1[i] - 0.5) * k + S * 8,
        Y = y + (n2[i] - 0.5) * k + S * 8;
      if (turn) {
        const t = X + Y;
        Y = X - Y + S * 16;
        X = t;
      }
      const x0 = X | 0,
        y0 = Y | 0,
        fx = X - x0,
        fy = Y - y0,
        a0 = (y0 & M) * S,
        b0 = ((y0 + 1) & M) * S,
        x1 = x0 & M,
        x2 = (x0 + 1) & M,
        p = a[a0 + x1] * (1 - fx) + a[a0 + x2] * fx,
        q = a[b0 + x1] * (1 - fx) + a[b0 + x2] * fx;
      o[i] = p + (q - p) * fy;
    }
  return o;
}
/* thin straight scratches, wrapped round the tile */
function scratches(S, n, l0, l1, seed, ang) {
  const R = RNG(seed),
    o = new Float32Array(S * S);
  for (let k = 0; k < n; k++) {
    let x = R() * S,
      y = R() * S;
    const a = ang ? ang(R) : R() * TAU,
      L = (lerp(l0, l1, R() * R()) * S) / 512,
      dx = Math.cos(a),
      dy = Math.sin(a),
      bend = (R() - 0.5) * 0.006,
      w = R.r(0.35, 1);
    let t = a;
    for (let i = 0; i < L; i++) {
      t += bend;
      x += Math.cos(t);
      y += Math.sin(t);
      const q = (((Math.floor(y) % S) + S) % S) * S + (((Math.floor(x) % S) + S) % S),
        f = w * Math.min(1, Math.min(i, L - i) / (L * 0.25 + 1));
      if (f > o[q]) o[q] = f;
    }
  }
  return o;
}

function kitFabric({ S, layer, setc, own, n1, n2, n3, n5, st, wh }) {
  const tv = fbm(S, S / 2, 6, 2, 701, 0.7),
    th = fbm(S, 6, S / 2, 2, 709, 0.7),
    cr = bend(S, billow(S, 4, 2, 3, 719, 0.42), n1, n2, 110, 1),
    cr2 = bend(S, billow(S, 3, 2, 3, 733, 0.38), n5, n1, 130),
    F = S / 512,
    line = (x, c, w) => 1 - smooth(w * 0.5, w * 0.5 + 0.004, Math.abs(x - c)),
    fr = x => x - Math.floor(x);
  /* plain woven cotton: uneven threads, creases from wringing, washed-out patches */
  layer(K.cotton, 4, (u, v, i, o) => {
    const t = tv[i] + th[i] - 1,
      k = 0.91 + 0.055 * t + 0.05 * (n5[i] - 0.5) - 0.05 * (1 - smooth(0, 0.1, cr[i]));
    setc(o, 1, 0.995, 0.985, k);
    o[3] = cr[i] * 0.7 + cr2[i] * 0.8 + t * 0.05;
    o[4] = 0.86;
    o[6] = 0.72 + 0.28 * smooth(0, 0.16, cr[i]);
  });
  /* checked shirting on a white ground: broad band, two hair lines, half tone where only one thread is dyed */
  layer(K.check, 4, (u, v, i, o) => {
    const x = fr(u * 4),
      y = fr(v * 4),
      b = q => (q < 0.4 ? 1 : 0) + 0.85 * line(q, 0.58, 0.03) + 0.85 * line(q, 0.82, 0.03),
      cx = b(x),
      cy = b(y),
      tw = (((u * S + v * S) / F) & 3) < 2 ? 1 : 0,
      c = Math.min(1, (cx + cy) * 0.5 + (cx + cy === 1 ? (tw - 0.5) * 0.16 : 0)),
      t = tv[i] + th[i] - 1,
      k = 0.92 + 0.07 * t + 0.05 * (n5[i] - 0.5);
    setc(o, 1, 1, 1, k * lerp(1, cx + cy > 1.5 ? 0.72 : 0.95, c));
    o[5] = 1 - c;
    if (o[5] > 0.5) {
      o[1] *= 0.99;
      o[2] *= 0.965;
    }
    o[3] = cr[i] * 0.62 + cr2[i] * 0.72 + t * 0.05;
    o[4] = 0.84;
    o[6] = 0.72 + 0.28 * smooth(0, 0.16, cr[i]);
  });
  /* banker's stripe with a hair line between */
  layer(K.stripe, 4, (u, v, i, o) => {
    const x = fr(u * 12),
      c = Math.max(smooth(0.3, 0.33, x) * (1 - smooth(0.57, 0.6, x)), line(x, 0.92, 0.05) * 0.8),
      t = tv[i] + th[i] - 1,
      k = 0.92 + 0.07 * t + 0.05 * (n5[i] - 0.5);
    setc(o, 1, 1, 1, k);
    o[5] = 1 - c * 0.92;
    if (o[5] > 0.5) o[2] *= 0.97;
    o[3] = cr[i] * 0.62 + cr2[i] * 0.72 + t * 0.05;
    o[4] = 0.84;
    o[6] = 0.72 + 0.28 * smooth(0, 0.16, cr[i]);
  });
  /* denim: steep twill, pale weft showing through, worn along the creases */
  layer(K.denim, 6, (u, v, i, o) => {
    const d = (((u * S * 1.0 + v * S * 2) / F) % 6) / 6,
      tw = Math.abs(d - 0.5) * 2,
      f = wh[i] * 0.5 + tv[i] * 0.5,
      wear = smooth(0.38, 0.95, n1[i] * 0.6 + n2[i] * 0.4) * 0.5 + (1 - smooth(0, 0.12, cr[i])) * 0.4;
    setc(o, 1, 1, 1, 0.58 + 0.26 * tw + 0.26 * f + wear * 0.16);
    own(o, 0.8, 0.84, 0.88, sat(smooth(0.6, 0.86, f) * 0.2 + wear * 0.2));
    o[3] = cr[i] * 0.55 + cr2[i] * 0.4 + tw * 0.14 + f * 0.06;
    o[4] = 0.88;
    o[6] = 0.7 + 0.3 * smooth(0, 0.16, cr[i]);
  });
  /* saree: 1.1 m from edge to edge. Broad woven border at the foot, narrow one at the top, small gold butti scattered between. The mesh gives the borders their own tint */
  {
    const gold = (o, k) => setc(o, 0.86, 0.66, 0.3, k),
      flower = (dx, dy, r) => {
        const d = hyp(dx, dy) / r,
          a = Math.atan2(dy, dx);
        return d < 0.22 ? 1 : d < 0.62 + 0.38 * Math.cos(a * 5) && d > 0.32 ? 1 : 0;
      },
      pais = (dx, dy, r) => {
        /* mango motif */ const y = dy / r,
          x = dx / r - 0.42 * sat(y) * sat(y),
          w = y < 0 ? Math.sqrt(sat(1 - y * y * 1.8)) * 0.62 : 0.62 * sat(1 - y / 1.35) ** 0.8,
          q = Math.abs(x) / Math.max(0.02, w);
        return q < 1 && y > -0.75 && y < 1.35 ? (q > 0.72 || (Math.abs(x) < 0.12 && Math.abs(y + 0.1) < 0.3) ? 1 : 0.15) : 0;
      };
    layer(K.saree, 5, (u, v, i, o) => {
      const y = 1 - v,
        t = tv[i] * 0.4 + th[i] * 1.2 - 0.8;
      let z = 0; /* z = gold thread here */
      if (y < 0.15) {
        const p = fr(u * 14) - 0.5;
        if (y < 0.014 || (y > 0.024 && y < 0.029) || (y > 0.098 && y < 0.103)) z = 1;
        else if (y < 0.098)
          z = Math.max(pais((p / 14) * 1.1, (y - 0.058) * 1.1, 0.026), line(fr(u * 14), 0.0, 0.05) * (y > 0.04 && y < 0.08 ? 1 : 0));
        else {
          const q = Math.abs(fr(u * 28) - 0.5) * 2;
          z = y < 0.103 + 0.045 * (1 - q) ? (q > 0.15 ? 1 : 0.2) : 0;
        }
      } else if (y > 0.945) {
        if (y > 0.985 || (y > 0.968 && y < 0.974)) z = 1;
        else if (y < 0.968) {
          const q = Math.abs(fr(u * 28) - 0.5) * 2;
          z = y > 0.968 - 0.02 * (1 - q) ? 1 : 0;
        }
      } else {
        const g = y * 9.3,
          r = Math.floor(g),
          x = u * 9 + (r & 1) * 0.5,
          fx = fr(x) - 0.5,
          fy = g - r - 0.5;
        z = flower(fx / 9, fy / 9.3, 0.0165);
      }
      const slub = 0.88 + 0.16 * t + 0.06 * (n5[i] - 0.5);
      if (z > 0.5) gold(o, 0.74 + 0.34 * wh[i]);
      else setc(o, 1, 1, 1, slub * (z > 0 ? 0.86 : 1));
      o[5] = z > 0.5 ? 1 : 0;
      o[3] = cr2[i] * 0.7 + t * 0.07 + z * 0.1;
      o[4] = z > 0.5 ? 0.38 : 0.56;
      o[6] = 0.8 + 0.2 * smooth(0, 0.14, cr2[i]);
    });
  }
  /* block-printed bedsheet: the tint is the ink, the cloth stays off-white */
  layer(K.sheet, 4, (u, v, i, o) => {
    const jx = (n2[i] - 0.5) * 0.01,
      jy = (n1[i] - 0.5) * 0.01,
      g = (v + jy) * 4,
      r = Math.floor(g),
      x = (u + jx) * 4 + (r & 1) * 0.5,
      dx = fr(x) - 0.5,
      dy = g - r - 0.5,
      d = hyp(dx, dy),
      a = Math.atan2(dy, dx);
    let p = 0;
    if (d < 0.055) p = 1;
    else if (d < 0.075) p = 0;
    else if (d < 0.185 + 0.045 * Math.cos(a * 8)) p = Math.abs(fr((a / TAU) * 8 + 0.5) - 0.5) < 0.42 ? 0.85 : 0;
    else if (d < 0.3 + 0.055 * Math.cos(a * 8 + PI) && d > 0.235) p = 0.7;
    else {
      /* sprigs in the corners */ const e = hyp(Math.abs(dx) - 0.5, dy),
        b = Math.atan2(dy, Math.abs(dx) - 0.5),
        e2 = hyp(dx, Math.abs(dy) - 0.5);
      if (e < 0.1 + 0.05 * Math.cos(b * 4)) p = 1;
      else if (e2 < 0.06 + 0.035 * Math.cos(Math.atan2(Math.abs(dy) - 0.5, dx) * 6)) p = 0.9;
    }
    const ink = p * (0.72 + 0.28 * smooth(0.25, 0.5, n3[i])) * (0.86 + 0.14 * wh[i]),
      t = tv[i] + th[i] - 1,
      k = 0.9 + 0.07 * t;
    setc(o, 1, lerp(0.985, 1, ink), lerp(0.94, 1, ink), k * lerp(1, 0.92, ink));
    o[5] = 1 - ink;
    o[3] = cr[i] * 0.62 + cr2[i] * 0.72 + t * 0.06;
    o[4] = 0.86;
    o[6] = 0.74 + 0.26 * smooth(0, 0.16, cr[i]);
  });
  /* terry towel: loops everywhere, a flat woven band with two stripes near the end */
  {
    const lp = fbm(S, S / 4, S / 4, 2, 751, 0.6);
    layer(K.towel, 7, (u, v, i, o) => {
      const y = 1 - v,
        band = smooth(0.105, 0.11, y) * (1 - smooth(0.165, 0.17, y)),
        s = Math.max(line(y, 0.12, 0.01), line(y, 0.155, 0.01), line(y, 0.2, 0.016), line(y, 0.075, 0.016)),
        t = tv[i] + th[i] - 1,
        k = lerp(0.7 + 0.32 * lp[i], 0.9 + 0.1 * t, band);
      setc(o, 1, 1, 1, k);
      o[5] = s * 0.85;
      o[3] = lerp(lp[i] * 0.55, 0.22 + t * 0.06, band) + cr2[i] * 0.5;
      o[4] = 0.95;
      o[6] = lerp(0.55 + 0.45 * lp[i], 1, band);
    });
  }
  /* ribbed vest */
  layer(K.knit, 5, (u, v, i, o) => {
    const r = Math.abs(fr(u * 32) - 0.5) * 2,
      e = Math.abs(fr(v * 64 + r * 0.9) - 0.5) * 2,
      k = 0.74 + 0.2 * (1 - r * r) + 0.06 * e + 0.05 * (n5[i] - 0.5);
    setc(o, 1, 1, 0.99, k);
    o[3] = (1 - r * r) * 0.42 + e * 0.1 + cr2[i] * 0.55;
    o[4] = 0.9;
    o[6] = 0.62 + 0.38 * (1 - r * r);
  });
  /* awning canvas: basket weave, a stitched seam, tide marks from old rain, mildew along the damp foot */
  layer(K.canvas, 6, (u, v, i, o) => {
    const wx = Math.floor((u * S) / F / 2) & 1,
      wy = Math.floor((v * S) / F / 2) & 1,
      w = wx ^ wy,
      x = u * 2,
      fx = fr(x + 0.5) - 0.5,
      sm = 1 - smooth(0.01, 0.013, Math.abs(fx)),
      stc = Math.abs(Math.abs(fx) - 0.0085) < 0.0022 && fr(v * 60) < 0.62 ? 1 : 0,
      tide = smooth(0.018, 0, Math.abs(n1[i] - 0.56)) * 0.6 + smooth(0.016, 0, Math.abs(n5[i] - 0.42)) * 0.5,
      mil = smooth(0.62, 0.98, n2[i] * 0.5 + n3[i] * 0.34 + v * 0.3),
      dirt = smooth(0.45, 0.9, st[i]) * 0.5;
    const k = (0.8 + 0.1 * w + 0.1 * (tv[i] + th[i] - 0.8)) * (1 - 0.1 * tide) * (1 - 0.22 * dirt) * (1 - 0.1 * sm);
    setc(o, 1, 0.99, 0.97, k);
    own(o, 0.52, 0.46, 0.34, tide * 0.3 + dirt * 0.16);
    own(o, 0.16, 0.165, 0.12, mil * 0.62);
    if (stc) {
      setc(o, 0.88, 0.86, 0.8, 1);
      o[5] = 0.9;
    }
    o[3] = w * 0.1 + cr2[i] * 0.42 + sm * 0.16 + stc * 0.08;
    o[4] = 0.88;
    o[6] = 0.82 + 0.18 * smooth(0, 0.12, cr2[i]);
  });
  /* blue plastic tarpaulin: flat woven tape with a shine, squares where it was folded, scuffs, dust in the creases */
  {
    const sc = scratches(S, 90, 20, 130, 761);
    layer(K.tarp, 6, (u, v, i, o) => {
      const fx = Math.abs(fr(u * 3 + (n2[i] - 0.5) * 0.05) - 0.5),
        fy = Math.abs(fr(v * 3 + (n2[i] - 0.5) * 0.05) - 0.5),
        fold = Math.max(1 - smooth(0, 0.02, fx), 1 - smooth(0, 0.02, fy)),
        a = Math.floor((u * S) / F / 2) & 1,
        b = Math.floor((v * S) / F / 2) & 1,
        w = a ^ b,
        cz = 1 - smooth(0, 0.1, cr2[i]),
        wear = sat(fold * 0.55 * smooth(0.3, 0.7, n1[i]) + cz * 0.22 + sc[i] * 0.55),
        dirt = smooth(0.4, 1, n5[i] * 0.7 + n2[i] * 0.3) * 0.8;
      setc(o, 1, 1, 1, 0.86 + 0.1 * w + (n1[i] - 0.5) * 0.12);
      own(o, 0.52, 0.46, 0.37, dirt * (0.3 + 0.3 * n3[i]));
      own(o, 0.84, 0.88, 0.92, wear * 0.42);
      o[3] = cr2[i] * 0.75 + fold * 0.16 + w * 0.035;
      o[4] = 0.4 + 0.25 * dirt + 0.22 * wear;
      o[6] = 0.8 + 0.2 * smooth(0, 0.1, cr2[i]);
    });
  }
  /* jute sacking: thick uneven yarn with dark holes between, loose fibres */
  {
    const n = 96,
      hr = RNG(771),
      ta = Float32Array.from({ length: n }, () => hr.r(0.62, 1.05)),
      tb = Float32Array.from({ length: n }, () => hr.r(0.62, 1.05)),
      fz = scratches(S, 420, 8, 34, 773);
    layer(K.jute, 8, (u, v, i, o) => {
      const x = u * n + (n2[i] - 0.5) * 1.2,
        y = v * n + (n1[i] - 0.5) * 1.6,
        a = ((Math.floor(x) % n) + n) % n,
        b = ((Math.floor(y) % n) + n) % n,
        fx = (x - Math.floor(x) - 0.5) * 2,
        fy = (y - Math.floor(y) - 0.5) * 2,
        ha = sat(1 - (fx / ta[a]) ** 2),
        hb = sat(1 - (fy / tb[b]) ** 2),
        up = (a ^ b) & 1,
        z = up ? Math.max(ha, hb * 0.72) : Math.max(hb, ha * 0.72),
        f = fz[i],
        k = (0.34 + 0.66 * z) * (0.8 + 0.3 * (up ? ta[a] : tb[b]) * wh[i] + 0.1 * n5[i]);
      setc(o, 0.8, 0.64, 0.42, k);
      if (f > 0.4) {
        o[0] = lerp(o[0], 0.86, 0.5 * f);
        o[1] = lerp(o[1], 0.73, 0.5 * f);
        o[2] = lerp(o[2], 0.52, 0.5 * f);
      }
      o[3] = z * 0.5 + f * 0.18 + cr2[i] * 0.5;
      o[4] = 0.95;
      o[6] = 0.3 + 0.7 * z;
    });
  }
}
