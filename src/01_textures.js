/* ============================================================
   01  PROCEDURAL PBR TEXTURES  (canvas + typed arrays, no files)
   ============================================================ */
const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h || w;
  return c;
};
/* tileable value noise, px*py lattice cells across the tile */
function tnoise(S, px, py, seed, out, amp) {
  const g = new Float32Array(px * py),
    R = RNG(seed);
  for (let i = 0; i < g.length; i++) g[i] = R();
  const ax = p => {
    const a = new Int32Array(S),
      b = new Int32Array(S),
      f = new Float32Array(S);
    for (let i = 0; i < S; i++) {
      const u = (i / S) * p,
        k = Math.floor(u),
        t = u - k;
      a[i] = k % p;
      b[i] = (k + 1) % p;
      f[i] = t * t * (3 - 2 * t);
    }
    return [a, b, f];
  };
  const [xa, xb, xf] = ax(px),
    [ya, yb, yf] = ax(py);
  for (let y = 0, o = 0; y < S; y++) {
    const r0 = ya[y] * px,
      r1 = yb[y] * px,
      fy = yf[y];
    for (let x = 0; x < S; x++, o++) {
      const t = xf[x],
        a = g[r0 + xa[x]],
        b = g[r0 + xb[x]],
        c = g[r1 + xa[x]],
        d = g[r1 + xb[x]],
        p = a + (b - a) * t,
        q = c + (d - c) * t;
      out[o] += amp * (p + (q - p) * fy);
    }
  }
}
function fbm(S, px, py, oct, seed, gain = 0.5) {
  const o = new Float32Array(S * S);
  let a = 1,
    s = 0;
  for (let i = 0; i < oct; i++) {
    const p = px << i,
      q = py << i;
    if (p > S || q > S) break;
    tnoise(S, p, q, seed + i * 131, o, a);
    s += a;
    a *= gain;
  }
  /* stretch to a useful 0..1 range */
  let mn = 1e9,
    mx = -1e9;
  for (let i = 0; i < o.length; i++) {
    if (o[i] < mn) mn = o[i];
    if (o[i] > mx) mx = o[i];
  }
  const k = 1 / (mx - mn);
  for (let i = 0; i < o.length; i++) o[i] = (o[i] - mn) * k;
  return o;
}
/* pack albedo/height/rough/extra float planes into two byte arrays, flipped so v goes up */
function packLayer(S, alb, hgt, rgh, ext, aoOut, nStr, outA, outN, off) {
  for (let y = 0; y < S; y++) {
    const yu = ((y + S - 1) % S) * S,
      yd = ((y + 1) % S) * S,
      yo = y * S,
      dst = off + (S - 1 - y) * S * 4;
    for (let x = 0; x < S; x++) {
      const i = yo + x,
        l = hgt[yo + ((x + S - 1) % S)],
        r = hgt[yo + ((x + 1) % S)],
        u = hgt[yu + x],
        d = hgt[yd + x];
      const nx = (l - r) * nStr,
        ny = (d - u) * nStr,
        il = 1 / Math.sqrt(nx * nx + ny * ny + 1),
        k = dst + x * 4;
      outA[k] = alb[i * 3];
      outA[k + 1] = alb[i * 3 + 1];
      outA[k + 2] = alb[i * 3 + 2];
      outA[k + 3] = aoOut[i];
      outN[k] = 127.5 + 127.5 * nx * il;
      outN[k + 1] = 127.5 + 127.5 * ny * il;
      outN[k + 2] = rgh[i];
      outN[k + 3] = ext[i];
    }
  }
}

/* ---------- KIT ARRAY : tiling materials for all modelled geometry and paving ---------- */
const K = {
  plain: 0,
  concrete: 1,
  sandstone: 2,
  basalt: 3,
  corrugated: 4,
  wood: 5,
  tile: 6,
  plaster: 7,
  brick: 8,
  mossy: 9,
  stone: 10,
  metal: 11,
  paver: 12,
  promen: 13,
  grass: 14,
  sand: 15,
  bark: 16,
  palm: 17,
  /* cloth, 01b: the shader lights these from both sides and lets low sun through */ cotton: 18,
  check: 19,
  stripe: 20,
  denim: 21,
  saree: 22,
  sheet: 23,
  towel: 24,
  knit: 25,
  canvas: 26,
  tarp: 27,
  jute: 28,
  /* goods and street stuff, 01c. fruit, veg, carton, packet, jar and print are picture sheets: uv runs 0..1 over the sheet */ plastic: 29,
  carton: 30,
  timber: 31,
  fruit: 32,
  veg: 33,
  paint: 34,
  galv: 35,
  rubber: 36,
  leather: 37,
  terra: 38,
  ceramic: 39,
  packet: 40,
  rope: 41,
  bamboo: 42,
  jar: 43,
  brass: 44,
  coir: 45,
  flower: 46,
  grain: 47,
  cable: 48,
  print: 49,
  /* 01d: what stalls cook, what hawkers lay out. Picture sheets of 4 x 4 */ food: 50,
  wares: 51,
  /* 01d: glazed wall tiles with grey joints */ wtile: 52,
};
const KIT_M = [
  1, 3, 3.2, 3.2, 1.3, 1.2, 1.6, 4, 1.2, 1.7, 2.4, 1.5, 1.5, 3.6, 4, 5, 1.1, 1.0, 0.6, 0.32, 0.4, 0.5, 1.1, 1.3, 0.7, 0.25, 1.2, 1.1, 0.4,
  0.6, 1, 0.9, 1, 1, 0.8, 0.7, 0.4, 0.35, 0.5, 0.4, 1, 0.12, 0.9, 1, 0.4, 0.3, 0.25, 0.16, 0.5, 1, 1, 1, 0.6,
]; /* metres covered by one repeat */
/* what the shader reads from the spare channel of layers 18 and up (and metal): 1 = keep the picture's own colour, 0 = take the tint */
function makeKit(S) {
  const N = KIT_M.length,
    A = new Uint8Array(S * S * 4 * N),
    B = new Uint8Array(S * S * 4 * N);
  const n1 = fbm(S, 4, 4, 6, 11),
    n2 = fbm(S, 8, 8, 5, 29, 0.6),
    n3 = fbm(S, 32, 32, 4, 57, 0.7),
    st = fbm(S, 24, 2, 5, 91),
    wh = fbm(S, S / 2, S / 2, 1, 5),
    n5 = fbm(S, 3, 3, 5, 77);
  /* fn(u, v, i, o) fills o = r, g, b, height, roughness, spare (see above), occlusion. Bytes go straight into the array (clamped by the view), v up; then one pass turns height into slopes */
  const h = new Float32Array(S * S),
    Ac = new Uint8ClampedArray(A.buffer),
    Bc = new Uint8ClampedArray(B.buffer),
    M = S - 1;
  const layer = (id, str, fn) => {
    const o = [0.5, 0.5, 0.5, 0.5, 0.8, 0, 1],
      n = (str * S) / 512,
      off = id * S * S * 4;
    for (let y = 0, i = 0; y < S; y++) {
      const v = y / S;
      for (let x = 0, k = off + (M - y) * S * 4; x < S; x++, i++, k += 4) {
        o[5] = 0;
        o[6] = 1;
        fn(x / S, v, i, o);
        Ac[k] = o[0] * 255;
        Ac[k + 1] = o[1] * 255;
        Ac[k + 2] = o[2] * 255;
        Ac[k + 3] = o[6] * 255;
        Bc[k + 2] = o[4] * 255;
        Bc[k + 3] = o[5] * 255;
        h[i] = o[3];
      }
    }
    for (let y = 0; y < S; y++) {
      const a = ((y + M) & M) * S,
        b = ((y + 1) & M) * S,
        c = y * S;
      for (let x = 0, k = off + (M - y) * S * 4; x < S; x++, k += 4) {
        const nx = (h[c + ((x + M) & M)] - h[c + ((x + 1) & M)]) * n,
          ny = (h[b + x] - h[a + x]) * n,
          l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1);
        B[k] = 127.5 + nx * l;
        B[k + 1] = 127.5 + ny * l;
      }
    }
  };
  const setc = (o, r, g, b, k) => {
      o[0] = r * k;
      o[1] = g * k;
      o[2] = b * k;
    },
    fr = x => x - Math.floor(x);
  /* lay a patch with its own colour (rust, dirt, print) over a tinted ground: weight w. Solved for a mid tint, so the soft edges neither glow nor go black */
  const own = (o, r, g, b, w) => {
    if (w <= 0.002) return;
    const T = 0.35,
      m0 = o[5],
      m = 1 - (1 - m0) * (1 - w),
      k0 = (T * (1 - m0) + m0) * (1 - w),
      d = 1 / (T * (1 - m) + m);
    o[0] = (o[0] * k0 + r * w) * d;
    o[1] = (o[1] * k0 + g * w) * d;
    o[2] = (o[2] * k0 + b * w) * d;
    o[5] = m;
  };
  /* ashlar masonry: returns [dist to joint 0..1, block hash, block hash2] */
  const ash = [0, 0, 0];
  const ashlar = (u, v, rows, cols, seed, joint) => {
    const r = Math.floor(v * rows),
      fv = v * rows - r,
      hr = hash(r * 7 + seed),
      sh = hr * 0.7;
    let uu = (u * cols + sh) % cols,
      c = Math.floor(uu),
      fu = uu - c;
    /* split some blocks */ const hb = hash(c * 91 + r * 17 + seed);
    if (hb > 0.62) {
      fu = fu * 2;
      if (fu > 1) {
        fu -= 1;
        c += 40;
      }
      ash[0] = Math.min(Math.min(fu, 1 - fu) / cols / 2, Math.min(fv, 1 - fv) / rows) / joint;
    } else ash[0] = Math.min(Math.min(fu, 1 - fu) / cols, Math.min(fv, 1 - fv) / rows) / joint;
    ash[1] = hash(c * 131 + r * 57 + seed * 3);
    ash[2] = hash(c * 77 + r * 211 + seed * 5);
  };
  /* hairline cracks: borders of warped cells, only where the wall has moved; specks of rust with the stain below each; scratches */
  const ck = bend(S, voro(S, 5, 5, 131).g, n1, n2, 90),
    crack = i => (1 - smooth(0.004, 0.022, ck[i])) * smooth(0.48, 0.66, n5[i]),
    rm = new Float32Array(S * S);
  for (let i = 0; i < rm.length; i++) rm[i] = smooth(0.716, 0.728, n2[i] * 0.5 + n3[i] * 0.46 + n5[i] * 0.1);
  const cr_ = bend(S, billow(S, 3, 3, 3, 163, 0.5), n1, n2, 140, 1); /* soft veins */
  const rf = RNG(137),
    rr = runs(
      S,
      rm,
      Float32Array.from({ length: S }, () => 0.9 + 0.09 * rf()),
    ),
    sc = scratches(S, 120, 16, 160, 139);
  layer(K.plain, 2.5, (u, v, i, o) => {
    const k = 0.9 + 0.07 * n2[i] + 0.05 * n3[i] - 0.05 * smooth(0.45, 0.9, st[i]);
    setc(o, k, k, k, 1);
    o[3] = n3[i] * 0.12 + n2[i] * 0.08;
    o[4] = 0.66 + 0.22 * n1[i];
  });
  layer(K.concrete, 5, (u, v, i, o) => {
    const pit = n3[i] > 0.8 ? (n3[i] - 0.8) * 3 : 0,
      jt = fr(v * 3) - 0.5,
      line = 1 - smooth(0.0, 0.01, Math.abs(jt + (n3[i] - 0.5) * 0.008)),
      c = crack(i),
      agg = smooth(0.6, 0.85, wh[i]) * smooth(0.62, 0.8, n1[i]),
      damp = smooth(0.46, 0.8, st[i] * 0.6 + n5[i] * 0.4),
      rs = rr[i] * smooth(0.55, 0.7, n5[i]);
    const k = 0.55 + 0.17 * n1[i] + 0.05 * n2[i] - 0.15 * damp - pit * 0.3 - line * 0.07 - c * 0.17 + agg * 0.04;
    setc(o, 1, 0.985, 0.95, k);
    o[0] = lerp(o[0], 0.44, rs * 0.26);
    o[1] = lerp(o[1], 0.3, rs * 0.26);
    o[2] = lerp(o[2], 0.19, rs * 0.26);
    if (jt < 0.12 && jt > -0.02) {
      o[0] *= 0.985;
      o[2] *= 0.975;
    }
    o[3] = 0.5 + n3[i] * 0.13 + n2[i] * 0.1 + agg * 0.06 - pit * 0.5 - line * 0.12 - c * 0.3;
    o[4] = 0.78 + 0.15 * n2[i];
    o[6] = 1 - pit - c * 0.5;
  });
  /* weathered colonial sandstone: buff ashlar, soot streaks, algae in the joints */
  layer(K.sandstone, 7, (u, v, i, o) => {
    ashlar(u, v, 7, 3, 3, 0.0075);
    const j = sat(ash[0]),
      hh = ash[1],
      er = smooth(0.55, 0.85, n1[i]),
      soot = smooth(0.42, 0.95, st[i]) * 0.6 + smooth(0.6, 0.95, n5[i]) * 0.35,
      moss = (1 - j) * smooth(0.45, 0.7, n2[i]);
    let r = 0.74,
      g = 0.6,
      b = 0.41;
    if (hh > 0.7) {
      r = 0.7;
      g = 0.53;
      b = 0.36;
    } else if (hh < 0.22) {
      r = 0.69;
      g = 0.62;
      b = 0.49;
    } else if (hh > 0.6) {
      r = 0.71;
      g = 0.5;
      b = 0.37;
    }
    let k = (0.8 + 0.28 * ash[2]) * (0.82 + 0.3 * n2[i]) * (0.62 + 0.38 * j) * (1 - 0.55 * soot);
    setc(o, r, g, b, k);
    o[0] = lerp(o[0], 0.17, moss * 0.7);
    o[1] = lerp(o[1], 0.2, moss * 0.7);
    o[2] = lerp(o[2], 0.11, moss * 0.7);
    o[3] = smooth(0, 1, j) * 0.55 + n2[i] * 0.22 + n3[i] * 0.16 - er * 0.12;
    o[4] = 0.74 + 0.2 * n3[i] - moss * 0.1;
    o[6] = 0.55 + 0.45 * j;
  });
  /* yellow basalt of the harbour arch: tighter honey coloured blocks */
  layer(K.basalt, 5, (u, v, i, o) => {
    ashlar(u, v, 8, 3, 23, 0.006);
    const j = sat(ash[0]),
      soot = smooth(0.5, 0.95, st[i]) * 0.5;
    const k = (0.84 + 0.2 * ash[2]) * (0.84 + 0.26 * n1[i]) * (0.66 + 0.34 * j) * (1 - soot * 0.55) * (0.92 + 0.16 * n3[i]);
    if (ash[1] > 0.55) setc(o, 0.8, 0.64, 0.4, k);
    else if (ash[1] > 0.25) setc(o, 0.74, 0.585, 0.37, k);
    else setc(o, 0.7, 0.57, 0.41, k);
    o[3] = smooth(0, 1, j) * 0.4 + n3[i] * 0.2 + n2[i] * 0.1;
    o[4] = 0.7 + 0.2 * n3[i];
    o[6] = 0.6 + 0.4 * j;
  });
  /* rusted corrugated sheet: 14 waves, rust that starts at nails, laps and edges and runs down the valleys */
  {
    const nail = new Float32Array(S * S),
      RN = RNG(149);
    for (const [ny, nx] of [
      [0.045, 7],
      [0.52, 7],
    ])
      for (let q = 0; q < nx; q++) {
        const cx = ((q * 2 + 0.5) / 14) * S,
          cy = (ny + RN.r(-0.006, 0.006)) * S,
          r = (3.2 * S) / 512;
        for (let j = -8; j <= 8; j++)
          for (let i = -8; i <= 8; i++) {
            const d = hyp(i, j) / r,
              k = (((Math.round(cy + j) % S) + S) % S) * S + (((Math.round(cx + i) % S) + S) % S);
            nail[k] = Math.max(nail[k], 1 - smooth(0.8, 1.15, d));
          }
      }
    const seed = Float32Array.from(nail, (v, i) => Math.max(v, rm[i])),
      run = runs(
        S,
        seed,
        Float32Array.from({ length: S }, () => 0.955 + 0.035 * RN()),
      );
    layer(K.corrugated, 6, (u, v, i, o) => {
      const w = 0.5 + 0.5 * Math.cos(u * TAU * 14),
        lap = Math.exp(-(((v - 0.5) / 0.035) ** 2)) * 0.2 + (v > 0.93 ? (v - 0.93) * 3 : 0),
        rust = smooth(0.46, 0.66, n1[i] * 0.58 + st[i] * 0.3 + lap + (1 - w) * 0.07 + run[i] * 0.16),
        flake = smooth(0.6, 0.72, n2[i]) * rust,
        seam = 1 - smooth(0.002, 0.006, Math.abs(v - 0.5)),
        n = nail[i];
      const p = 0.58 + 0.1 * n2[i] + 0.05 * sc[i];
      let r = p * 0.86,
        g = p * 0.945,
        b = p * 0.97;
      const rr2 = lerp(0.45, 0.23, n3[i]),
        rg = lerp(0.23, 0.11, n3[i]),
        rb = lerp(0.105, 0.06, n3[i]);
      r = lerp(r, rr2 + flake * 0.12, rust);
      g = lerp(g, rg + flake * 0.05, rust);
      b = lerp(b, rb, rust);
      const stain = run[i] * (1 - rust) * 0.5;
      r = lerp(r, 0.46, stain);
      g = lerp(g, 0.3, stain);
      b = lerp(b, 0.18, stain);
      const k = (0.58 + 0.42 * w) * (1 - seam * 0.55);
      setc(o, r, g, b, k);
      if (n > 0.5) setc(o, 0.34, 0.27, 0.22, 0.8 + 0.4 * n3[i]);
      o[3] = w * 0.8 + n3[i] * 0.1 * rust - flake * 0.1 - seam * 0.15 + n * 0.22;
      o[4] = lerp(0.36 + 0.12 * n2[i], 0.92, Math.max(rust, stain));
      o[5] = lerp(0.75, 0.1, rust);
      o[6] = 0.55 + 0.45 * w;
    });
  }
  /* boards: every plank its own tree, joints with nails, splits, worn pale on the edges */
  {
    const gw = fbm(S, 6, 2, 4, 151, 0.5),
      gf = fbm(S, 60, 2, 3, 157, 0.65);
    layer(K.wood, 5, (u, v, i, o) => {
      const c = Math.floor(u * 6),
        f = u * 6 - c,
        h = hash(c + 5),
        e = sat(Math.min(f, 1 - f) * 18),
        jy = fr(v + h * 0.83),
        jo = Math.min(jy, 1 - jy),
        bt = sat(jo * 170),
        g = fr(f * 2.2 + h * 7 + gw[i] * (2.6 + 2 * h)),
        ring = smooth(0, 0.6, g) * (1 - smooth(0.85, 1, g)),
        sp = smooth(0.78, 0.85, gf[i]) * smooth(0.4, 0.65, n1[i]),
        nl =
          jo > 0.012 &&
          jo < 0.03 &&
          (Math.abs(f - 0.22) < 0.032 || Math.abs(f - 0.78) < 0.032) &&
          hyp((jo - 0.021) * 60, Math.min(Math.abs(f - 0.22), Math.abs(f - 0.78)) * 18) < 0.5
            ? 1
            : 0,
        wr = (1 - smooth(0.04, 0.2, Math.min(f, 1 - f))) * smooth(0.45, 0.7, n2[i]);
      const k = (0.66 + 0.34 * h) * (0.68 + 0.28 * ring + 0.24 * gf[i]) * (0.42 + 0.58 * e) * (0.5 + 0.5 * bt) * (1 - sp * 0.5) + wr * 0.1;
      setc(o, 0.46, 0.29, 0.17, k);
      if (nl) setc(o, 0.13, 0.11, 0.1, 1);
      o[3] = e * 0.5 * bt + ring * 0.1 + gf[i] * 0.12 - sp * 0.35 - nl * 0.12;
      o[4] = 0.58 + 0.22 * n2[i] + 0.1 * wr;
      o[6] = (0.45 + 0.55 * e) * (0.5 + 0.5 * bt);
    });
  }
  /* red clay / florentine roof tiles */
  layer(K.tile, 7, (u, v, i, o) => {
    const row = Math.floor(v * 7),
      fv = v * 7 - row,
      uu = u * 7 + (row & 1) * 0.5,
      c = Math.floor(uu),
      fu = uu - c,
      arc = Math.sqrt(sat(1 - (fu * 2 - 1) ** 2)),
      lip = fv > 0.86 ? 0.35 : 1,
      hh = hash((c % 7) * 31 + row * 13 + 3);
    const age = smooth(0.5, 0.85, n1[i]),
      k = (0.68 + 0.4 * hh) * (0.55 + 0.45 * arc) * lip * (0.8 + 0.3 * n2[i]);
    setc(o, 0.66, 0.235, 0.13, k);
    o[0] = lerp(o[0], 0.16, age * 0.45);
    o[1] = lerp(o[1], 0.13, age * 0.45);
    o[2] = lerp(o[2], 0.1, age * 0.45);
    o[3] = arc * 0.6 + fv * 0.35;
    o[4] = 0.62 + 0.25 * n2[i];
    o[6] = 0.5 + 0.5 * arc * lip;
  });
  /* lime plaster under many coats: cracks, edges where the top coat has let go, water runs, brush marks */
  layer(K.plaster, 5, (u, v, i, o) => {
    const m = n5[i] * 0.62 + n3[i] * 0.16 + n1[i] * 0.22,
      pl = smooth(0.655, 0.662, m),
      lip = smooth(0.64, 0.655, m) * (1 - pl),
      c = crack(i) * (1 - pl),
      dr = smooth(0.45, 0.95, st[i]),
      k = 0.935 - 0.24 * dr - 0.1 * pl - c * 0.26 + 0.05 * n3[i] - 0.05 * smooth(0.5, 0.8, n2[i]);
    setc(o, 1, 0.985, 0.95, k);
    if (pl > 0.1) {
      o[1] *= 1 - 0.012 * pl;
      o[2] *= 1 - 0.045 * pl;
    }
    o[3] = 0.5 + n2[i] * 0.09 + (pl > 0.5 ? n3[i] * 0.1 : 0) + lip * 0.05 - pl * 0.15 - c * 0.35 + st[i] * 0.04;
    o[4] = 0.8 + 0.12 * n3[i];
    o[6] = 1 - c * 0.5 - pl * 0.06;
  });
  layer(K.brick, 6, (u, v, i, o) => {
    ashlar(u, v, 14, 5, 41, 0.006);
    const j = sat(ash[0]),
      k = (0.7 + 0.45 * ash[1]) * (0.8 + 0.3 * n2[i]);
    setc(o, lerp(0.5, 0.5, j), lerp(0.46, 0.2, j), lerp(0.4, 0.13, j), k);
    o[3] = j * 0.6 + n3[i] * 0.2;
    o[4] = 0.85;
    o[6] = 0.6 + 0.4 * j;
  });
  /* tide-stained concrete for the tetrapods: grey-brown and pitted, olive slime where it stays wet, a crust of barnacles, dark tide marks */
  layer(K.mossy, 8, (u, v, i, o) => {
    const m = smooth(0.5, 0.74, n1[i] * 0.62 + n2[i] * 0.4),
      bk = smooth(0.5, 0.82, n5[i] * 0.75 + st[i] * 0.25),
      pit = n3[i] > 0.72 ? (n3[i] - 0.72) * 3.2 : 0,
      bz = smooth(0.6, 0.72, n2[i]) * smooth(0.45, 0.6, n5[i]),
      barn = wh[i] > 0.8 ? bz * (wh[i] - 0.8) * 5 : 0,
      tide = smooth(0.02, 0, Math.abs(n5[i] - 0.47)) * 0.5;
    const c = (0.43 + 0.2 * n2[i] + 0.08 * n1[i] - pit * 0.3) * (1 - 0.22 * tide);
    o[0] = lerp(c, 0.15 + 0.13 * n3[i], m * 0.85);
    o[1] = lerp(c * 0.975, 0.165 + 0.14 * n3[i], m * 0.85);
    o[2] = lerp(c * 0.92, 0.085 + 0.07 * n3[i], m * 0.85);
    o[0] = lerp(o[0], 0.085, bk * 0.62) + barn * 0.42;
    o[1] = lerp(o[1], 0.083, bk * 0.62) + barn * 0.41;
    o[2] = lerp(o[2], 0.072, bk * 0.62) + barn * 0.37;
    o[3] = 0.5 + n2[i] * 0.25 + m * 0.12 * n3[i] - pit * 0.6 + barn * 0.55;
    o[4] = lerp(0.74, 0.38, m) + barn * 0.3;
    o[6] = 1 - pit * 0.7;
  });
  /* dressed flagstones: soft veins, chipped arrises, stains that stop at a joint */
  layer(K.stone, 4, (u, v, i, o) => {
    const a = u * 3,
      b = v * 3,
      fa = a % 1,
      fb = b % 1,
      d = Math.min(fa, 1 - fa, fb, 1 - fb) - smooth(0.55, 0.85, n3[i]) * 0.012,
      e = sat(d * 40),
      hh = hash(Math.floor(a) * 7 + Math.floor(b) * 13),
      vein = smooth(0.05, 0, Math.abs(cr_[i] - 0.06)) * 0.5,
      st1 = smooth(0.35, 0.8, n2[i] * 0.6 + hh * 0.4),
      pit = n3[i] > 0.84 ? (n3[i] - 0.84) * 2.5 : 0,
      k = (0.66 + 0.16 * hh) * (0.86 + 0.22 * n1[i]) * (0.55 + 0.45 * e) * (1 - 0.1 * st1) * (1 - 0.09 * vein) - pit * 0.2;
    setc(o, 0.86, 0.8 + 0.02 * hh, 0.72 + 0.05 * (hh - 0.5), k);
    o[3] = e * 0.3 + n3[i] * 0.09 + n2[i] * 0.05 - pit * 0.4;
    o[4] = 0.36 + 0.3 * n2[i] + 0.08 * st1;
    o[6] = 0.55 + 0.45 * e;
  });
  /* metal, bare or painted: the tint is the paint. Specks of rust and the stain under them, scratches, a film of dirt */
  layer(K.metal, 3, (u, v, i, o) => {
    const s = smooth(0.35, 0.8, sc[i]),
      d = smooth(0.45, 0.95, st[i]);
    setc(o, 1, 1, 1, 0.93 - 0.12 * d + 0.04 * n2[i] - 0.03 * n3[i]);
    own(o, 0.42, 0.26, 0.15, rr[i] * (1 - rm[i]) * 0.34 * (0.4 + 0.6 * n5[i]));
    own(o, 0.6, 0.58, 0.54, s * 0.3);
    own(o, lerp(0.42, 0.22, n3[i]), lerp(0.21, 0.11, n3[i]), lerp(0.1, 0.06, n3[i]), rm[i] * 0.85);
    o[3] = n3[i] * 0.06 + n2[i] * 0.05 - rm[i] * 0.12 - s * 0.03;
    o[4] = 0.38 + 0.26 * n2[i] + 0.08 * d + rm[i] * 0.35;
  });
  /* interlocking pavement blocks, two faded colours */
  layer(K.paver, 8, (u, v, i, o) => {
    const r = Math.floor(v * 10),
      fv = v * 10 - r,
      uu = u * 5 + (r & 1) * 0.5 + Math.sin(fv * TAU) * 0.055,
      c = Math.floor(uu),
      fu = uu - c,
      chip = smooth(0.58, 0.82, n3[i]) * 0.035,
      e = sat((Math.min(Math.min(fu, 1 - fu) * 2, Math.min(fv, 1 - fv)) - chip) * 13),
      hh = hash((c % 5) * 37 + r * 101),
      red = (r >> 1) % 5 === 1 ? 1 : 0,
      grime = smooth(0.4, 0.9, n1[i]),
      moss = (1 - e) * smooth(0.5, 0.7, n2[i]),
      ex_ = smooth(0.62, 0.82, wh[i]) * 0.1;
    const k = (0.72 + 0.3 * hh) * (0.4 + 0.6 * e) * (0.85 + 0.2 * n2[i]) * (1 - 0.38 * grime) + ex_ * e;
    if (red) setc(o, 0.5, 0.27, 0.21, k);
    else setc(o, 0.47, 0.45, 0.42, k);
    o[0] = lerp(o[0], 0.13, moss * 0.7);
    o[1] = lerp(o[1], 0.16, moss * 0.7);
    o[2] = lerp(o[2], 0.07, moss * 0.7);
    o[3] = e * 0.55 + hh * 0.12 + n3[i] * 0.14 + ex_ * 0.5;
    o[4] = 0.5 + 0.25 * n2[i] + 0.12 * n3[i];
    o[6] = 0.5 + 0.5 * e;
  });
  /* the sea-front slabs: cracked corner to corner here and there, sand in the joints */
  layer(K.promen, 5, (u, v, i, o) => {
    const a = u * 4,
      b = v * 4,
      fa = a % 1,
      fb = b % 1,
      d = Math.min(fa, 1 - fa, fb, 1 - fb) - smooth(0.6, 0.85, n3[i]) * 0.01,
      e = sat(d * 42),
      hh = hash(Math.floor(a) * 17 + Math.floor(b) * 29),
      cr = crack(i) * (hash(Math.floor(a) * 5 + Math.floor(b) * 11) < 0.45 ? 1 : 0.15),
      pit = n3[i] > 0.8 ? (n3[i] - 0.8) * 2.5 : 0,
      k = (0.72 + 0.2 * hh) * (0.55 + 0.45 * e) * (0.82 + 0.3 * n1[i]) * (1 - cr * 0.42) - pit * 0.12;
    setc(o, 0.6, 0.575, 0.53, k);
    const sand = (1 - e) * smooth(0.45, 0.7, n2[i]) * 0.6;
    o[0] = lerp(o[0], 0.52, sand);
    o[1] = lerp(o[1], 0.44, sand);
    o[2] = lerp(o[2], 0.33, sand);
    o[3] = e * 0.4 + n3[i] * 0.14 - cr * 0.35 - pit * 0.3 + sand * 0.15;
    o[4] = 0.42 + 0.3 * n2[i];
    o[6] = 0.6 + 0.4 * e - cr * 0.3;
  });
  layer(K.grass, 7, (u, v, i, o) => {
    const d = smooth(0.55, 0.8, n5[i]),
      b = n3[i] * 0.6 + wh[i] * 0.4,
      k = 0.5 + 0.7 * b;
    setc(o, lerp(0.34, 0.52, d), lerp(0.5, 0.43, d), lerp(0.17, 0.27, d), k);
    o[3] = b * 0.9;
    o[4] = 0.85;
  });
  layer(K.sand, 5, (u, v, i, o) => {
    const k = 0.74 + 0.22 * n1[i] + 0.12 * wh[i] * n3[i];
    setc(o, 0.62, 0.5, 0.36, k);
    o[3] = n2[i] * 0.6 + n3[i] * 0.25;
    o[4] = 0.72 + 0.2 * n1[i];
  });
  /* tree bark: long wandering ridges with dark splits, dry grey crowns, moss and pale lichen on the damp side */
  {
    const w1 = fbm(S, 14, 3, 5, 611, 0.55),
      w2 = fbm(S, 26, 6, 4, 623, 0.6);
    layer(K.bark, 9, (u, v, i, o) => {
      const a = Math.abs(w1[i] - 0.5) * 7,
        b = Math.abs(w2[i] - 0.5) * 6,
        rg = sat(Math.min(a, 0.35 + b)),
        sp = 1 - smooth(0.0, 0.32, rg),
        ms = smooth(0.56, 0.74, n1[i]) * (0.4 + 0.6 * n3[i]),
        li = smooth(0.7, 0.78, n2[i]) * smooth(0.45, 0.6, n5[i]);
      const k = (0.3 + 0.62 * rg) * (0.78 + 0.34 * n3[i]);
      setc(o, 0.47, 0.39, 0.31, k);
      o[0] = lerp(o[0], 0.2 * (0.5 + rg), ms * 0.62);
      o[1] = lerp(o[1], 0.235 * (0.5 + rg), ms * 0.62);
      o[2] = lerp(o[2], 0.1 * (0.5 + rg), ms * 0.62);
      o[0] = lerp(o[0], 0.56, li * 0.55 * rg);
      o[1] = lerp(o[1], 0.57, li * 0.55 * rg);
      o[2] = lerp(o[2], 0.47, li * 0.55 * rg);
      o[3] = rg * 0.8 + n3[i] * 0.22 - sp * 0.25;
      o[4] = 0.86 - ms * 0.2;
      o[6] = 0.32 + 0.68 * smooth(0.02, 0.5, rg);
    });
    /* coconut palm: ring scars, vertical cracks, grey skin */
    layer(K.palm, 7, (u, v, i, o) => {
      const yy = v * 11 + (n1[i] - 0.5) * 0.9,
        fy = yy - Math.floor(yy),
        ring = smooth(0.0, 0.1, fy) * (1 - smooth(0.9, 1, fy)),
        ck = 1 - smooth(0.0, 0.07, Math.abs(w2[i] - 0.5)),
        k = (0.6 + 0.3 * n2[i]) * (0.45 + 0.55 * ring) * (1 - ck * 0.45) * (0.85 + 0.3 * n3[i]);
      setc(o, 0.6, 0.55, 0.48, k);
      o[3] = ring * 0.5 + n3[i] * 0.2 - ck * 0.4 + fy * 0.12;
      o[4] = 0.84;
      o[6] = 0.45 + 0.55 * ring * (1 - ck * 0.6);
    });
  }
  {
    const X = { S, layer, setc, own, n1, n2, n3, n5, st, wh };
    kitFabric(X);
    kitGoods(X);
    kitFood(X);
  }
  const tex = (d, srgb) => {
    const t = new THREE.DataArrayTexture(d, S, S, N);
    t.format = THREE.RGBAFormat;
    t.type = THREE.UnsignedByteType;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    /* 50 MB each: let go once they are on the card */ t.onUpdate = () => {
      t.image.data = null;
      t.onUpdate = null;
    };
    return t;
  };
  let av = 0;
  {
    const o = K.sand * S * S * 4;
    let n = 0;
    for (let i = 0; i < S * S * 4; i += 148, n++) av += Math.pow(A[o + i + 1] / 255, 2.2);
    av /= n;
  } /* mean brightness of the close-up grain, for the shader */
  return { a: tex(A, true), n: tex(B, false), S, raw: A, av };
}

/* ---------- ASPHALT : albedo + (normal.xy, roughness, height) ---------- */
function makeAsphalt(S) {
  const A = new Uint8Array(S * S * 4),
    B = new Uint8Array(S * S * 4),
    n1 = fbm(S, 3, 3, 6, 301),
    n2 = fbm(S, 9, 9, 5, 317),
    gr = fbm(S, (S / 5) | 0, (S / 5) | 0, 2, 331, 0.8),
    wh = fbm(S, S / 2, S / 2, 1, 347),
    ck = fbm(S, 5, 5, 5, 359, 0.55),
    ck2 = fbm(S, 7, 7, 4, 383, 0.55),
    pt = fbm(S, 2, 2, 3, 397);
  const alb = new Float32Array(S * S * 3),
    h = new Float32Array(S * S),
    ro = new Float32Array(S * S),
    ex = new Float32Array(S * S),
    ao = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) {
    const cr = Math.max(
        smooth(0.01, 0, Math.abs(ck[i] - 0.5)) * smooth(0.45, 0.6, n1[i]),
        smooth(0.008, 0, Math.abs(ck2[i] - 0.46)) * smooth(0.5, 0.62, pt[i]),
      ),
      patch = smooth(0.6, 0.615, pt[i]),
      tar = smooth(0.03, 0, Math.abs(pt[i] - 0.607)) * 0.8,
      chip = gr[i] > 0.7 ? (gr[i] - 0.7) * 2.2 : 0;
    let k = 0.105 + 0.05 * n2[i] + 0.03 * n1[i] + chip * 0.22 * (1 - patch * 0.5) - patch * 0.03 - cr * 0.07 - tar * 0.03;
    k = Math.max(0.02, k);
    alb[i * 3] = k * 1.02 * 255;
    alb[i * 3 + 1] = k * 1.0 * 255;
    alb[i * 3 + 2] = k * 0.985 * 255;
    h[i] = 0.5 + gr[i] * 0.24 * (1 - patch * 0.55) + n2[i] * 0.1 - cr * 0.5 + tar * 0.1;
    ro[i] = clamp(0.62 + 0.22 * n2[i] + 0.1 * gr[i] - tar * 0.3 - patch * 0.06, 0, 1) * 255;
    ex[i] = clamp(n1[i] * 0.55 + n2[i] * 0.25 + (h[i] - 0.5) * 0.5 - cr * 0.3, 0, 1) * 255;
    ao[i] = (1 - cr * 0.6) * 255;
  }
  packLayer(S, alb, h, ro, ex, ao, (5.5 * S) / 1024, A, B, 0);
  const t = (d, s) => {
    const x = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
    if (s) x.colorSpace = THREE.SRGBColorSpace;
    x.wrapS = x.wrapT = THREE.RepeatWrapping;
    x.minFilter = THREE.LinearMipmapLinearFilter;
    x.magFilter = THREE.LinearFilter;
    x.generateMipmaps = true;
    x.anisotropy = 8;
    x.needsUpdate = true;
    return x;
  };
  return { a: t(A, false), n: t(B, false) };
}
/* ---------- shared noise: r low fbm, g mid fbm, b billow, a fine ---------- */
function makeNoise() {
  const S = 512,
    d = new Uint8Array(S * S * 4),
    a = fbm(S, 4, 4, 7, 901, 0.55),
    b = fbm(S, 8, 8, 6, 911, 0.5),
    c = fbm(S, 6, 6, 6, 921, 0.55),
    e = fbm(S, 64, 64, 3, 931, 0.6);
  for (let i = 0; i < S * S; i++) {
    d[i * 4] = a[i] * 255;
    d[i * 4 + 1] = b[i] * 255;
    d[i * 4 + 2] = (1 - Math.abs(c[i] * 2 - 1)) * 255;
    d[i * 4 + 3] = e[i] * 255;
  }
  const x = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
  x.wrapS = x.wrapT = THREE.RepeatWrapping;
  x.minFilter = THREE.LinearMipmapLinearFilter;
  x.magFilter = THREE.LinearFilter;
  x.generateMipmaps = true;
  x.anisotropy = 4;
  x.needsUpdate = true;
  return x;
}
/* water: normal.xy + height */
function makeWaterN() {
  const S = 512,
    a = fbm(S, 6, 9, 6, 1201, 0.52),
    b = fbm(S, 11, 7, 5, 1213, 0.55),
    h = new Float32Array(S * S);
  for (let i = 0; i < h.length; i++) h[i] = (1 - Math.abs(a[i] * 2 - 1)) * 0.6 + b[i] * 0.5;
  const A = new Uint8Array(S * S * 4),
    B = new Uint8Array(S * S * 4),
    z = new Float32Array(S * S * 3),
    o = Float32Array.from(h, v => v * 230);
  packLayer(S, z, h, o, o, o, 7, A, B, 0);
  const x = new THREE.DataTexture(B, S, S, THREE.RGBAFormat);
  x.wrapS = x.wrapT = THREE.RepeatWrapping;
  x.minFilter = THREE.LinearMipmapLinearFilter;
  x.magFilter = THREE.LinearFilter;
  x.generateMipmaps = true;
  x.anisotropy = 8;
  x.needsUpdate = true;
  return x;
}
