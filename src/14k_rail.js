/* ============================================================
   14k  THE RAILWAY: its own material and builder, the bed, rails, sleepers, points, walls, cuttings, road bridges, overhead wires, signals, plants.
        Everything follows the plan in 00c. Built in pieces round the player, a slice of a millisecond at a time
   ============================================================ */
/* ---------- textures: a second array beside the city's, only for railway things ---------- */
const RK = {
  plain: 0,
  ballast: 1,
  concrete: 2,
  rust: 3,
  polish: 4,
  paint: 5,
  inox: 6,
  kota: 7,
  tactile: 8,
  sheet: 9,
  chequer: 10,
  perf: 11,
  rubble: 12,
  glaze: 13,
  vinyl: 14,
  slats: 15,
  granite: 16,
  soil: 17,
  louvre: 18,
  leaf: 19,
  atlas: 250,
  led: 251,
};
const RK_M = [1, 1.3, 2.4, 0.8, 0.5, 1.6, 0.6, 1.2, 0.6, 2.2, 0.5, 0.192, 2.6, 1.2, 1.0, 1.2, 1.5, 2.6, 0.4, 0.5]; /* metres per repeat */
function makeRailTex(S) {
  const N = RK_M.length,
    A = new Uint8Array(S * S * 4 * N),
    B = new Uint8Array(S * S * 4 * N),
    n1 = fbm(S, 4, 4, 6, 1311),
    n2 = fbm(S, 9, 9, 5, 1329, 0.6),
    n3 = fbm(S, 40, 40, 3, 1357, 0.7),
    st = fbm(S, 26, 2, 5, 1391),
    sx = fbm(S, 2, 40, 4, 1393),
    wh = fbm(S, S / 2, S / 2, 1, 1305),
    n5 = fbm(S, 3, 3, 5, 1377);
  const alb = new Float32Array(S * S * 3),
    h = new Float32Array(S * S),
    ro = new Float32Array(S * S),
    ex = new Float32Array(S * S),
    ao = new Float32Array(S * S),
    o = [0, 0, 0, 0.5, 0.8, 0, 1];
  const layer = (id, str, fn) => {
    for (let y = 0, i = 0; y < S; y++)
      for (let x = 0; x < S; x++, i++) {
        o[3] = 0.5;
        o[4] = 0.8;
        o[5] = 0;
        o[6] = 1;
        fn(x / S, y / S, i);
        alb[i * 3] = clamp(o[0], 0, 1) * 255;
        alb[i * 3 + 1] = clamp(o[1], 0, 1) * 255;
        alb[i * 3 + 2] = clamp(o[2], 0, 1) * 255;
        h[i] = o[3];
        ro[i] = clamp(o[4], 0, 1) * 255;
        ex[i] = clamp(o[5], 0, 1) * 255;
        ao[i] = clamp(o[6], 0, 1) * 255;
      }
    packLayer(S, alb, h, ro, ex, ao, (str * S) / 512, A, B, id * S * S * 4);
  };
  const c = (r, g, b, k = 1) => {
      o[0] = r * k;
      o[1] = g * k;
      o[2] = b * k;
    },
    mix = (r, g, b, t) => {
      o[0] += (r - o[0]) * t;
      o[1] += (g - o[1]) * t;
      o[2] += (b - o[2]) * t;
    };
  /* stones: nearest and second nearest of scattered points, tiling. -> [edge distance, id, slope x, slope y] */
  const W = [0, 0, 0, 0],
    cells = (u, v, n, seed, m = n) => {
      const X = u * n,
        Y = v * m,
        i = Math.floor(X),
        j = Math.floor(Y);
      let a = 9,
        b = 9,
        id = 0,
        px = 0,
        py = 0;
      for (let q = -1; q < 2; q++)
        for (let p = -1; p < 2; p++) {
          const I = (i + p + n) % n,
            J = (j + q + m) % m,
            k = I * 57 + J * 131 + seed,
            hx = hash(k),
            hy = hash(k + 7777),
            dx = i + p + hx - X,
            dy = j + q + hy - Y,
            d = dx * dx + dy * dy;
          if (d < a) {
            b = a;
            a = d;
            id = k;
            px = dx;
            py = dy;
          } else if (d < b) b = d;
        }
      W[0] = Math.sqrt(b) - Math.sqrt(a);
      W[1] = hash(id * 3 + 1);
      W[2] = px;
      W[3] = py;
      return W;
    };
  layer(RK.plain, 1.2, (u, v, i) => {
    c(1, 1, 1, 0.93 + 0.07 * n2[i]);
    o[3] = n3[i] * 0.05;
    o[4] = 0.72 + 0.18 * n1[i];
  });
  /* broken basalt: flat-sided stones thrown on top of each other, the highest one shows. Brown with iron dust */
  {
    const n = 24,
      st_ = [],
      E = 6;
    for (let q = 0; q < n * n * 2; q++) {
      const c = [],
        a0 = hash(q * 7 + 1) * TAU,
        r = 0.52 + 0.42 * hash(q * 7 + 2);
      for (let e = 0; e < E; e++) {
        const a = a0 + ((e + (hash(q * 31 + e) - 0.5) * 0.7) / E) * TAU,
          d = r * (0.7 + 0.38 * hash(q * 17 + e * 3));
        c.push(Math.cos(a), Math.sin(a), d);
      }
      st_.push({
        x: hash(q * 7 + 3),
        y: hash(q * 7 + 4),
        h: hash(q * 7 + 5) * 0.55,
        tx: (hash(q * 7 + 6) - 0.5) * 0.8,
        ty: (hash(q * 7 + 7) - 0.5) * 0.8,
        t: hash(q * 7 + 8),
        c,
      });
    }
    layer(RK.ballast, 15, (u, v, i) => {
      const X = u * n,
        Y = v * n,
        I = Math.floor(X),
        Jj = Math.floor(Y);
      let bh = -0.35,
        bt = 0,
        be = 0;
      for (let j = -1; j < 2; j++)
        for (let k = -1; k < 2; k++) {
          const id = ((I + k + n) % n) + ((Jj + j + n) % n) * n;
          for (let l = 0; l < 2; l++) {
            const s = st_[id + l * n * n],
              dx = X - (I + k + s.x),
              dy = Y - (Jj + j + s.y);
            if (dx * dx + dy * dy > 1.1) continue;
            let e = 9;
            const c = s.c;
            for (let m = 0; m < 18 && e > 0; m += 3) e = Math.min(e, c[m + 2] - dx * c[m] - dy * c[m + 1]);
            if (e <= 0) continue;
            const h = s.h + dx * s.tx + dy * s.ty + Math.min(e * 2.6, 0.42);
            if (h > bh) {
              bh = h;
              bt = s.t;
              be = e;
            }
          }
        }
      const lo = sat((bh + 0.3) / 0.95),
        k = (0.52 + 0.6 * bt) * (0.34 + 0.66 * smooth(0.02, 0.55, lo)) * (0.84 + 0.3 * n3[i]);
      c(0.5, 0.475, 0.44, k);
      mix(0.4 * k, 0.27 * k, 0.175 * k, smooth(0.35, 0.8, n1[i] * 0.55 + hash(bt * 9e4) * 0.45) * 0.75);
      if (bt > 0.94) mix(0.66 * k, 0.64 * k, 0.6 * k, 0.8);
      o[3] = lo * 1.0 + n3[i] * 0.05;
      o[4] = 0.88;
      o[6] = 0.3 + 0.7 * smooth(0, 0.5, lo);
    });
  }
  layer(RK.concrete, 4, (u, v, i) => {
    const pit = n3[i] > 0.8 ? (n3[i] - 0.8) * 3 : 0;
    c(1, 0.985, 0.95, 0.6 + 0.2 * n1[i] - 0.2 * smooth(0.5, 0.92, st[i]) - pit * 0.3 + 0.05 * wh[i]);
    o[3] = 0.5 + n3[i] * 0.12 + n2[i] * 0.08 - pit * 0.5;
    o[4] = 0.8 + 0.12 * n2[i];
    o[6] = 1 - pit;
  });
  layer(RK.rust, 4, (u, v, i) => {
    const a = n2[i] * 0.6 + n3[i] * 0.4;
    c(lerp(0.24, 0.42, a), lerp(0.135, 0.225, a), lerp(0.085, 0.125, a), 0.85 + 0.3 * n1[i]);
    o[3] = n3[i] * 0.5 + n2[i] * 0.3;
    o[4] = 0.86;
  });
  layer(RK.polish, 0.8, (u, v, i) => {
    const k = 0.74 + 0.2 * sx[i] + 0.06 * wh[i];
    c(1, 0.985, 0.96, k);
    o[3] = sx[i] * 0.14;
    o[4] = 0.3 + 0.3 * sx[i];
  });
  layer(RK.paint, 1.6, (u, v, i) => {
    const s = smooth(0.52, 0.95, st[i]) * 0.22,
      d = smooth(0.55, 0.9, n1[i]) * 0.12,
      chip = smooth(0.9, 0.93, n2[i] * 0.62 + n3[i] * 0.38);
    c(1, 0.99, 0.97, 0.97 - s - d);
    if (chip > 0.01) mix(0.33, 0.19, 0.12, chip);
    o[3] = n2[i] * 0.1 + n3[i] * 0.05 - chip * 0.25;
    o[4] = 0.5 + 0.25 * n2[i] + chip * 0.3;
    o[5] = chip;
  });
  layer(RK.inox, 1.0, (u, v, i) => {
    const k = 0.8 + 0.13 * sx[i] + 0.05 * wh[i] - 0.04 * smooth(0.6, 0.95, n1[i]);
    c(0.97, 0.985, 1, k);
    o[3] = sx[i] * 0.1;
    o[4] = 0.42 + 0.22 * sx[i] + 0.12 * n2[i];
  });
  /* kota stone slabs, polished by a million feet a day */
  layer(RK.kota, 3, (u, v, i) => {
    const a = u * 2,
      b = v * 2,
      fa = a % 1,
      fb = b % 1,
      e = sat(Math.min(fa, 1 - fa, fb, 1 - fb) * 70),
      hh = hash(Math.floor(a) * 17 + Math.floor(b) * 5 + 3),
      k = (0.7 + 0.22 * hh) * (0.86 + 0.26 * n1[i]) * (0.42 + 0.58 * e);
    c(lerp(0.5, 0.56, hh), lerp(0.53, 0.55, hh), lerp(0.47, 0.5, hh), k);
    mix(0.2, 0.17, 0.14, smooth(0.84, 0.9, n2[i] * 0.5 + n3[i] * 0.5) * 0.45);
    o[3] = e * 0.28 + n2[i] * 0.05;
    o[4] = 0.34 + 0.34 * n2[i] + (1 - e) * 0.3;
    o[6] = 0.55 + 0.45 * e;
  });
  /* warning tiles for blind feet: rows of low domes */
  layer(RK.tactile, 8, (u, v, i) => {
    const a = (u * 2) % 1,
      b = (v * 2) % 1,
      e = sat(Math.min(a, 1 - a, b, 1 - b) * 40),
      p = ((a * 6) % 1) - 0.5,
      q = ((b * 6) % 1) - 0.5,
      d = Math.sqrt(p * p + q * q),
      dome = 1 - smooth(0.2, 0.36, d),
      wear = smooth(0.45, 0.85, n1[i]);
    c(0.86, 0.6, 0.1, (0.8 + 0.12 * hash(Math.floor(u * 2) * 3 + Math.floor(v * 2) * 7) + 0.1 * dome) * (0.5 + 0.5 * e));
    mix(0.42, 0.36, 0.26, wear * (0.12 + 0.2 * (1 - dome)));
    o[3] = dome * 0.55 + e * 0.2;
    o[4] = 0.62 + 0.2 * n2[i];
    o[6] = 0.6 + 0.4 * e;
  });
  /* troughed roof sheeting */
  layer(RK.sheet, 9, (u, v, i) => {
    const p = (u * 11) % 1,
      w = smooth(0.1, 0.24, p) * (1 - smooth(0.56, 0.7, p)),
      rust = smooth(0.7, 0.86, n1[i] * 0.5 + st[i] * 0.45 + (w < 0.2 ? 0.08 : 0));
    c(1, 1, 1, (0.6 + 0.2 * n2[i]) * (0.8 + 0.2 * w) - 0.12 * smooth(0.5, 0.9, st[i]));
    mix(0.34, 0.185, 0.1, rust * 0.85);
    o[3] = w * 0.9 + n3[i] * 0.05 * rust;
    o[4] = lerp(0.52, 0.88, rust);
    o[5] = lerp(0.55, 0.05, rust);
    o[6] = 0.62 + 0.38 * w;
  });
  layer(RK.chequer, 5, (u, v, i) => {
    const a = u * 12,
      b = v * 12,
      I = Math.floor(a),
      Jj = Math.floor(b),
      x = a - I - 0.5,
      y = b - Jj - 0.5,
      s = (I + Jj) & 1 ? 1 : -1,
      p = (x + s * y) * 0.7071,
      q = (x - s * y) * 0.7071,
      bar = 1 - smooth(0.8, 1.2, Math.max(Math.abs(p) / 0.4, Math.abs(q) / 0.13)),
      k = 0.62 + 0.14 * n2[i] + 0.2 * bar - 0.16 * smooth(0.5, 0.9, n1[i]);
    c(1, 0.99, 0.97, k);
    o[3] = bar * 0.5 + n3[i] * 0.05;
    o[4] = 0.62 - 0.22 * bar + 0.1 * n2[i];
  });
  layer(RK.perf, 7, (u, v, i) => {
    const a = u * 16,
      r = Math.floor(v * 18.475),
      b = v * 18.475 - r,
      x = ((a + (r & 1) * 0.5) % 1) - 0.5,
      y = b - 0.5,
      d = Math.sqrt(x * x + y * y * 0.75),
      hole = 1 - smooth(0.26, 0.32, d);
    c(1, 1, 1, (0.8 + 0.1 * sx[i]) * (1 - 0.93 * hole));
    o[3] = -hole * 0.8;
    o[4] = 0.4 + 0.2 * sx[i] + hole * 0.5;
    o[6] = 1 - 0.85 * hole;
  });
  /* black basalt laid in cement, soot and green damp */
  layer(RK.rubble, 9, (u, v, i) => {
    const wv = v + (n5[i] - 0.5) * 0.03,
      r = Math.floor(wv * 9),
      fv = wv * 9 - r,
      uu = u * 5 + hash((r % 9) + 40) * 0.8,
      cc = Math.floor(uu),
      fu = uu - cc,
      w = 0.5 + (hash((cc % 5) * 31 + (r % 9) * 7) - 0.5) * 0.3,
      half = fu < w ? 0 : 1,
      f2 = half ? (fu - w) / (1 - w) : fu / w,
      l2 = half ? 1 - w : w,
      e = sat(Math.min(Math.min(f2, 1 - f2) * l2 * 1.9, Math.min(fv, 1 - fv)) * 9),
      t = hash((cc % 5) * 131 + (r % 9) * 57 + half * 17),
      t2 = hash(t * 1e5),
      k = (0.62 + 0.55 * t) * (0.82 + 0.3 * n2[i]) * (0.9 + 0.2 * n3[i]);
    c(lerp(0.26, 0.37, t2), lerp(0.255, 0.335, t2), lerp(0.26, 0.29, t2), k);
    if (t2 > 0.82) c(0.44, 0.34, 0.25, k);
    const j = 1 - smooth(0.25, 0.75, e);
    mix(0.5, 0.48, 0.44, j * 0.75);
    mix(0.085, 0.08, 0.075, smooth(0.45, 0.92, st[i]) * 0.7);
    mix(0.13, 0.165, 0.075, smooth(0.62, 0.82, n1[i]) * (0.35 + 0.5 * j));
    o[3] = smooth(0, 1, e) * 0.7 + n2[i] * 0.28 + n3[i] * 0.1;
    o[4] = 0.86;
    o[6] = 0.55 + 0.45 * e;
  });
  layer(RK.glaze, 2.4, (u, v, i) => {
    const a = u * 8,
      r = Math.floor(v * 16),
      b = v * 16 - r,
      x = a + (r & 1) * 0.5,
      cc = Math.floor(x),
      fa = x - cc,
      e = sat(Math.min(Math.min(fa, 1 - fa) * 2, Math.min(b, 1 - b)) * 14),
      t = hash((cc % 8) * 37 + r * 101);
    c(1, 0.995, 0.97, (0.86 + 0.1 * t) * (0.45 + 0.55 * e) - 0.1 * smooth(0.6, 0.95, st[i]));
    o[3] = e * 0.35 + (t - 0.5) * 0.06;
    o[4] = 0.16 + 0.1 * n2[i] + (1 - e) * 0.6;
    o[6] = 0.7 + 0.3 * e;
  });
  layer(RK.vinyl, 1.6, (u, v, i) => {
    const sp = wh[i] > 0.86 ? 0.16 : wh[i] < 0.12 ? -0.1 : 0,
      sc = smooth(0.7, 0.9, sx[i]) * 0.08,
      dirt = smooth(0.45, 0.85, n1[i]) * 0.08;
    c(1, 1, 1, 0.72 + sp + sc - dirt);
    o[3] = n3[i] * 0.05;
    o[4] = 0.58 + 0.22 * n2[i];
  });
  layer(RK.slats, 6, (u, v, i) => {
    const p = v * 10,
      f = p % 1,
      e = sat(Math.min(f, 1 - f) * 12),
      k = (0.62 + 0.35 * hash(Math.floor(p) + 5)) * (0.72 + 0.45 * sx[i]) * (0.16 + 0.84 * smooth(0.15, 0.7, e));
    c(0.62, 0.4, 0.23, k);
    o[3] = smooth(0, 0.8, e) * 0.7 + sx[i] * 0.15;
    o[4] = 0.46 + 0.25 * n2[i];
    o[6] = 0.3 + 0.7 * e;
  });
  layer(RK.granite, 1.4, (u, v, i) => {
    const a = u * 2,
      b = v * 2,
      fa = a % 1,
      fb = b % 1,
      e = sat(Math.min(fa, 1 - fa, fb, 1 - fb) * 110),
      sp = wh[i] > 0.78 ? 0.3 : wh[i] < 0.2 ? -0.28 : 0;
    c(1, 0.97, 0.93, (0.62 + sp * 0.8 + 0.1 * n3[i] - 0.05 * smooth(0.6, 0.95, n1[i])) * (0.6 + 0.4 * e));
    o[3] = e * 0.1;
    o[4] = 0.22 + 0.22 * n2[i] + (1 - e) * 0.4;
  });
  /* cinders, soil, flattened litter colours and low weeds */
  layer(RK.soil, 7, (u, v, i) => {
    const k = 0.62 + 0.5 * n2[i] + 0.25 * n3[i],
      g = smooth(0.52, 0.74, n1[i]) * (0.5 + 0.5 * n3[i]);
    c(0.3, 0.255, 0.205, k);
    mix(0.2 * k, 0.27 * k, 0.1 * k, g * 0.85);
    if (wh[i] > 0.965) mix(0.62, 0.6, 0.56, 0.6);
    o[3] = n3[i] * 0.5 + n2[i] * 0.3 + g * 0.3;
    o[4] = 0.93;
    o[6] = 0.6 + 0.4 * n3[i];
  });
  layer(RK.louvre, 8, (u, v, i) => {
    const f = (v * 10) % 1,
      w = smooth(0, 0.75, f) * (1 - smooth(0.86, 1, f));
    c(1, 1, 1, (0.25 + 0.7 * w) * (0.9 + 0.12 * n2[i]));
    o[3] = w;
    o[4] = 0.55 + 0.2 * n2[i];
    o[6] = 0.3 + 0.7 * w;
  });
  layer(RK.leaf, 3, (u, v, i) => {
    const m = Math.abs(u - 0.5),
      rib = 1 - smooth(0.0, 0.03, m),
      vn = 1 - smooth(0.0, 0.12, Math.abs(((v * 9 + m * 5) % 1) - 0.5) * 2);
    c(1, 1, 1, 0.72 + 0.24 * n2[i] + 0.14 * rib + 0.05 * vn - 0.2 * smooth(0.7, 0.9, n5[i]));
    o[3] = rib * 0.4 + vn * 0.15 + n3[i] * 0.05;
    o[4] = 0.52 + 0.2 * n2[i];
  });
  const tex = (d, s) => {
    const t = new THREE.DataArrayTexture(d, S, S, N);
    t.format = THREE.RGBAFormat;
    t.type = THREE.UnsignedByteType;
    if (s) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  return { a: tex(A, true), n: tex(B, false), S, N, raw: A };
}
/* ---------- builder: the city's GB with railway layers and a baked shade per vertex (g.ao) ---------- */
class RailB extends GB {
  constructor(n) {
    super(n);
    this.ab = new Buf(Uint8Array, 4096);
    this.ao = 1;
    this.dim = 1; /* dim: daylight left under a deck, on top of ao */
  }
  mat(layer, col = 0xffffff, rough = 0.5, metal = 0, em = 0) {
    this.lay = layer;
    this.col = Array.isArray(col) ? col : RailB.c(col);
    this.ro = rough;
    this.me = metal;
    this.em = em;
    this.us = 1 / (RK_M[layer] || 1);
    return this;
  }
  vert(x, y, z, nx, ny, nz, u, v) {
    this.ab.p1(clamp(this.ao, 0, 1) * this.dim * 255);
    return super.vert(x, y, z, nx, ny, nz, u, v);
  }
  /* four corners with their own shade */
  quadA(a, b, c, d, A, flip) {
    const n = this.ab.n;
    this.quad(a, b, c, d, flip);
    for (let i = 0; i < 4; i++) this.ab.a[n + i] = clamp(A[i], 0, 1) * this.dim * 255;
    return this;
  }
  /* quad with its own uv in metres: along a->b is u, a->d is v */
  quadM(a, b, c, d, u0 = 0, v0 = 0, A) {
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
      w = Math.sqrt(ux * ux + uy * uy + uz * uz),
      h = Math.sqrt(vx * vx + vy * vy + vz * vz),
      i = this.v;
    nx /= l;
    ny /= l;
    nz /= l;
    const k = this.ao;
    [
      [a, 0, 0],
      [b, w, 0],
      [c, w, h],
      [d, 0, h],
    ].forEach(([p, u, v], q) => {
      if (A) this.ao = A[q];
      this.vert(p[0], p[1], p[2], nx, ny, nz, u0 + u, v0 + v);
    });
    this.ao = k;
    this.tri(i, i + 1, i + 2);
    this.tri(i, i + 2, i + 3);
    return this;
  }
  /* box with its edges taken off, so light catches them */
  bev(x0, y0, z0, x1, y1, z1, b = 0.012, skip = '') {
    b = Math.min(b, (x1 - x0) * 0.45, (y1 - y0) * 0.45, (z1 - z0) * 0.45);
    const X = [x0, x0 + b, x1 - b, x1],
      Y = [y0, y0 + b, y1 - b, y1],
      Z = [z0, z0 + b, z1 - b, z1],
      S = c => skip.includes(c);
    if (!S('f')) this.quad([X[1], Y[1], z1], [X[2], Y[1], z1], [X[2], Y[2], z1], [X[1], Y[2], z1]);
    if (!S('b')) this.quad([X[2], Y[1], z0], [X[1], Y[1], z0], [X[1], Y[2], z0], [X[2], Y[2], z0]);
    if (!S('l')) this.quad([x0, Y[1], Z[1]], [x0, Y[1], Z[2]], [x0, Y[2], Z[2]], [x0, Y[2], Z[1]]);
    if (!S('r')) this.quad([x1, Y[1], Z[2]], [x1, Y[1], Z[1]], [x1, Y[2], Z[1]], [x1, Y[2], Z[2]]);
    if (!S('t')) this.quad([X[1], y1, Z[2]], [X[2], y1, Z[2]], [X[2], y1, Z[1]], [X[1], y1, Z[1]]);
    if (!S('d')) this.quad([X[1], y0, Z[1]], [X[2], y0, Z[1]], [X[2], y0, Z[2]], [X[1], y0, Z[2]]);
    if (!S('t')) {
      this.quad([X[1], Y[2], z1], [X[2], Y[2], z1], [X[2], y1, Z[2]], [X[1], y1, Z[2]]);
      this.quad([X[2], Y[2], z0], [X[1], Y[2], z0], [X[1], y1, Z[1]], [X[2], y1, Z[1]]);
      this.quad([x0, Y[2], Z[1]], [x0, Y[2], Z[2]], [X[1], y1, Z[2]], [X[1], y1, Z[1]]);
      this.quad([x1, Y[2], Z[2]], [x1, Y[2], Z[1]], [X[2], y1, Z[1]], [X[2], y1, Z[2]]);
    }
    if (!S('d')) {
      this.quad([X[1], y0, Z[2]], [X[2], y0, Z[2]], [X[2], Y[1], z1], [X[1], Y[1], z1]);
      this.quad([X[2], y0, Z[1]], [X[1], y0, Z[1]], [X[1], Y[1], z0], [X[2], Y[1], z0]);
      this.quad([X[1], y0, Z[1]], [X[1], y0, Z[2]], [x0, Y[1], Z[2]], [x0, Y[1], Z[1]]);
      this.quad([X[2], y0, Z[2]], [X[2], y0, Z[1]], [x1, Y[1], Z[1]], [x1, Y[1], Z[2]]);
    }
    this.quad([X[2], Y[1], z1], [x1, Y[1], Z[2]], [x1, Y[2], Z[2]], [X[2], Y[2], z1]);
    this.quad([x0, Y[1], Z[2]], [X[1], Y[1], z1], [X[1], Y[2], z1], [x0, Y[2], Z[2]]);
    this.quad([x1, Y[1], Z[1]], [X[2], Y[1], z0], [X[2], Y[2], z0], [x1, Y[2], Z[1]]);
    this.quad([X[1], Y[1], z0], [x0, Y[1], Z[1]], [x0, Y[2], Z[1]], [X[1], Y[2], z0]);
    if (!S('t'))
      for (const [x, X_, z, Z_, o] of [
        [x1, X[2], z1, Z[2], 0],
        [x0, X[1], z1, Z[2], 1],
        [x1, X[2], z0, Z[1], 1],
        [x0, X[1], z0, Z[1], 0],
      ]) {
        const n = [Math.sign(x - X_), 1, Math.sign(z - Z_)].map(v => v * 0.577),
          i = this.v;
        this.vert(X_, Y[2], z, ...n, X_, z);
        this.vert(x, Y[2], Z_, ...n, x, Z_);
        this.vert(X_, y1, Z_, ...n, X_, Z_);
        o ? this.tri(i, i + 2, i + 1) : this.tri(i, i + 1, i + 2);
      }
    return this;
  }
  bevc(cx, y, cz, sx, sy, sz, b, skip) {
    return this.bev(cx - sx / 2, y, cz - sz / 2, cx + sx / 2, y + sy, cz + sz / 2, b, skip);
  }
  /* a profile [[across, up], ...] carried along a path of { x, y, z, rx, rz } (rx, rz = unit vector to the right). closed: the profile is a ring. U: metres of profile start, len: metres along */
  sweep(P, prof, o = {}) {
    const n = prof.length,
      m = P.length,
      b = this.v,
      cl = o.closed,
      cnt = cl ? n + 1 : n,
      sharp = o.sharp !== false,
      E = [];
    let q = 0;
    for (let j = 0; j < cnt - 1; j++) {
      const a = prof[j % n],
        c = prof[(j + 1) % n],
        l = hyp(c[0] - a[0], c[1] - a[1]) || 1e-6;
      E.push([a, c, -(c[1] - a[1]) / l, (c[0] - a[0]) / l, q, (q += l)]);
    } /* a profile runs clockwise, seen along the path: up on the left, over the top, down on the right */
    const L = [0];
    for (let i = 1; i < m; i++) L.push(L[i - 1] + hyp(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z, (P[i].y || 0) - (P[i - 1].y || 0)));
    const g = o.flip ? -1 : 1,
      l0 = o.l0 || 0;
    for (let j = 0; j < E.length; j++) {
      const [a, c, na, nu, q0, q1] = E[j],
        v0 = this.v;
      if (o.mats && o.mats[j]) this.mat(...o.mats[j]);
      const sA = this.ao,
        aa = a[2] ?? sA,
        ac = c[2] ?? sA;
      for (let i = 0; i < m; i++) {
        const p = P[i],
          X = na * g,
          Y = nu * g,
          nx = p.rx * X,
          nz = p.rz * X;
        this.ao = aa;
        this.vert(p.x + p.rx * a[0], (p.y || 0) + a[1], p.z + p.rz * a[0], nx, Y, nz, l0 + L[i], q0);
        this.ao = ac;
        this.vert(p.x + p.rx * c[0], (p.y || 0) + c[1], p.z + p.rz * c[0], nx, Y, nz, l0 + L[i], q1);
      }
      this.ao = sA;
      for (let i = 0; i < m - 1; i++) {
        const k = v0 + i * 2;
        if (g > 0) {
          this.tri(k, k + 1, k + 3);
          this.tri(k, k + 3, k + 2);
        } else {
          this.tri(k, k + 3, k + 1);
          this.tri(k, k + 2, k + 3);
        }
      }
    }
    return this;
  }
  /* a picture from the atlas on a flat board: centre, right vector (rx, rz), half sizes, cell [x, y, w, h] in atlas pixels, how much it glows */
  sign(cx, cy, cz, rx, rz, hw, hh, cell, glow = 0, layer = RK.atlas) {
    const L = this.lay,
      C = this.col,
      R = this.ro,
      M = this.me,
      E = this.em,
      U = this.us,
      S = layer === RK.led ? 1 : 1 / RATL;
    this.lay = layer;
    this.col = [1, 1, 1];
    this.ro = 0.45;
    this.me = 0;
    this.em = glow;
    this.us = 1;
    const [x, y, w, h] = cell,
      u0 = x * S,
      u1 = (x + w) * S,
      v0 = 1 - (y + h) * S,
      v1 = 1 - y * S,
      i = this.v,
      nx = -rz,
      nz = rx;
    this.vert(cx - rx * hw, cy - hh, cz - rz * hw, nx, 0, nz, u0, v0);
    this.vert(cx + rx * hw, cy - hh, cz + rz * hw, nx, 0, nz, u1, v0);
    this.vert(cx + rx * hw, cy + hh, cz + rz * hw, nx, 0, nz, u1, v1);
    this.vert(cx - rx * hw, cy + hh, cz - rz * hw, nx, 0, nz, u0, v1);
    this.tri(i, i + 1, i + 2);
    this.tri(i, i + 2, i + 3);
    this.lay = L;
    this.col = C;
    this.ro = R;
    this.me = M;
    this.em = E;
    this.us = U;
    return this;
  }
  geo() {
    const g = super.geo(),
      c = g.attributes.aCol.array,
      a = this.ab.a;
    for (let i = 0; i < this.v; i++) c[i * 4 + 3] = a[i];
    return g;
  }
}
{
  const m = new Map();
  RailB.c = h => {
    let c = m.get(h);
    if (!c) m.set(h, (c = srgb(h)));
    return c;
  };
}
const RATL = 2048;
/* ---------- material: same light, haze and lamps as the city; dust, rust runs and rain laid over everything so no metre repeats ---------- */
const RTX = { a: { value: null }, n: { value: null }, atl: { value: null }, led: { value: null } };
function railMat(key, p = {}, x = {}) {
  return patch(std(p), key, {
    u: Object.assign({ uRA: RTX.a, uRN: RTX.n, uAtl: RTX.atl, uLed: RTX.led }, x.u),
    vp: 'attribute vec4 aSrf,aCol; varying vec4 vSrf; varying vec4 vCol; varying vec2 vKuv;' + (x.vp || ''),
    vb: 'vSrf=aSrf; vCol=vec4(aCol.rgb*aCol.rgb,aCol.a); vKuv=uv;' + (x.vb || ''),
    fp:
      'precision highp sampler2DArray; uniform sampler2DArray uRA,uRN; uniform sampler2D uAtl,uLed; varying vec4 vSrf; varying vec4 vCol; varying vec2 vKuv;' +
      COTAN +
      (x.fp || ''),
    map: `float ly=floor(vSrf.x*255.+.5),pic=step(200.,ly); vec2 kx_=dFdx(vKuv),ky_=dFdy(vKuv); vec4 kA,kN; if(pic>.5){ kA=ly>250.5?textureGrad(uLed,vKuv,kx_,ky_):textureGrad(uAtl,vKuv,kx_,ky_); kA.a=1.; kN=vec4(.5,.5,.5,0.); } else { kA=textureGrad(uRA,vec3(vKuv,ly),kx_,ky_); kN=textureGrad(uRN,vec3(vKuv,ly),kx_,ky_); }
 float own_=pic>.5?1.:kN.a*step(4.5,ly)*step(ly,9.5); vec3 tint_=vCol.rgb; ${x.tint || ''} diffuseColor.rgb=kA.rgb*mix(tint_,vec3(1.),own_)*(.4+.6*kA.a);
 vec3 gN_=normalize(cross(dFdx(vWPos),dFdy(vWPos))+vec3(0.,1e-9,0.)); float up_=abs(gN_.y),dz_=length(vWPos-cameraPosition); vec4 nv_=texture2D(uNoise,vWPos.xz*.083+vWPos.y*.061),nw_=texture2D(uNoise,vec2(dot(vWPos.xz,vec2(.31,.27)),vWPos.y*.05)+.37); if(pic<.5) diffuseColor.rgb*=.80+.26*nv_.r+.14*nv_.g; ${x.map || ''}`,
    rough: `roughnessFactor=clamp(kN.b*vSrf.y*2.*(.86+.28*nv_.g),.04,1.); float out_=smoothstep(.25,.75,vCol.a); float wtop=uWet*smoothstep(.55,.95,up_)*out_; roughnessFactor*=mix(1.,.42,wtop); diffuseColor.rgb*=mix(1.,.74,wtop);`,
    metal: 'metalnessFactor=vSrf.z*(1.-own_);',
    norm: 'normal=bumpN(normal,-vViewPosition,vKuv,(kN.xy*2.-1.)*(1.-smoothstep(25.,90.,dz_)),1.);' + (x.norm || ''),
    ao:
      'reflectedLight.indirectDiffuse*=vCol.a; reflectedLight.indirectSpecular*=vCol.a*vCol.a; reflectedLight.directDiffuse*=smoothstep(.02,.40,vCol.a);' +
      (x.ao || ''),
    emis: 'totalEmissiveRadiance+=(pic>.5?kA.rgb:vCol.rgb)*vSrf.w*14.*mix(.5,1.,min(1.,uGlow));' + (x.emis || ''),
  });
}
/* ---------- the plan read as building instructions ---------- */
const GAUGE = 0.874,
  SLP = 0.65,
  SEG = 40,
  PLH = 0.92; /* rail centre from track centre (broad gauge), sleeper spacing, length of a near piece, platform above rail */
RAIL.buf = { W: 27, C: 5 }; /* where the tracks end at the terminus */
/* every pair of rails: from s0 to s1 at offset f(s). Crossovers and ladders are blends from one track to another */
RAIL.ways = {};
for (const k in RAIL.L) {
  const L = RAIL.L[k],
    T = L.T,
    W = (RAIL.ways[k] = []),
    way = (n, a, b, f, o = {}) => W.push(Object.assign({ n, s0: a, s1: b, f }, o)),
    X = (n, p, q, a, b) => {
      const P = typeof p === 'string' ? T[p] : p,
        Qq = T[q];
      way(
        n,
        a,
        b,
        s => {
          const t = clamp((s - a) / (b - a), 0, 1),
            h = t * t * (3 - 2 * t);
          return P(s) * (1 - h) + Qq(s) * h;
        },
        { x: 1, a: P, b: Qq },
      );
    };
  if (k === 'W') {
    for (const t of ['T1', 'T2', 'T3', 'T4']) way(t, RAIL.buf.W, L.len, T[t]);
    X('X12', 'T1', 'T2', 396, 474);
    X('X21', 'T2', 'T1', 396, 474);
    X('X34', 'T3', 'T4', 396, 474);
    X('X43', 'T4', 'T3', 396, 474);
    X('X23', 'T2', 'T3', 700, 782);
    X('X32', 'T3', 'T2', 800, 882);
  } else {
    way('T1', 5, L.len, T.T1);
    way('T2', 5, L.len, T.T2);
    way('P1', 5, 728, T.P1);
    way('P2', 5, 728, T.P2);
    way('P5', 5, 452, T.P5, { x: 1, a: null, b: T.T2 });
    way('P6', 5, 575, T.P6, { x: 1, a: null, b: T.T2 });
    X('Y21', 'P2', 'T1', 512, 592);
    X('Y12', 'P1', 'P2', 432, 506);
    X('X12', 'T1', 'T2', 600, 682);
    X('X21', 'T2', 'T1', 600, 682);
  }
}
/* the wire hangs lower in the cuttings and lowest under the bridges: [contact, carrying wire] above the rail */
function wireAt(L, s) {
  const d = smooth(0.45, 1, (0.58 - L.y(s)) / 5.93);
  let a = lerp(5.5, 4.72, d),
    b = lerp(6.9, 5.2, d);
  for (const c of L.cover) {
    const q = s < c[0] ? c[0] - s : s > c[1] ? s - c[1] : 0,
      k = 1 - smooth(0, 60, q);
    a = lerp(a, 4.6, k);
    b = lerp(b, 4.64, k);
  }
  return [a, b];
}
const railPath = (L, f, a, b, ds, dy = 0) => {
  const P = [],
    n = Math.max(1, Math.ceil((b - a) / ds - 1e-6));
  for (let i = 0; i <= n; i++) {
    const s = a + ((b - a) * i) / n,
      q = L.at(s, f(s));
    P.push({ x: q.x, y: L.y(s) + dy, z: q.z, rx: -q.dz, rz: q.dx, s });
  }
  return P;
};
const RAILP = [
  [-0.075, 0, 0.5],
  [-0.075, 0.012, 0.6],
  [-0.0085, 0.042, 0.5],
  [-0.0085, 0.128, 0.6],
  [-0.036, 0.14, 0.7],
  [-0.036, 0.16, 1],
  [-0.026, 0.1715, 1],
  [0.026, 0.1715, 1],
  [0.036, 0.16, 1],
  [0.036, 0.14, 0.7],
  [0.0085, 0.128, 0.6],
  [0.0085, 0.042, 0.5],
  [0.075, 0.012, 0.6],
  [0.075, 0, 0.5],
];
const RAILM = (() => {
    const r = [RK.rust, 0xffffff, 0.5],
      w = [RK.rust, 0xd8c8b8, 0.42],
      top = [RK.polish, 0xe9ecef, 0.34, 0.95];
    return [r, r, r, r, w, w, top, w, w, r, r, r, r];
  })(),
  RAILFM = [
    [RK.rust, 0xffffff, 0.5],
    [RK.polish, 0xd6d8da, 0.42, 0.9],
    [RK.rust, 0xffffff, 0.5],
  ];
/* which ways run at s, left to right */
const waysAt = (k, s, x = true) => {
  const o = [];
  for (const w of RAIL.ways[k]) if (s >= w.s0 && s <= w.s1 && (x || !w.x)) o.push([w.f(s), w]);
  return o.sort((a, b) => a[0] - b[0]);
};
/* do two ways share their rails here? then only the first is laid */
const merged = (w, s) => w.x && ((w.a && Math.abs(w.f(s) - w.a(s)) < 0.035) || (w.b && Math.abs(w.f(s) - w.b(s)) < 0.035));
/* ---------- the bed: stones heaped under each track, cinders and weeds between it and the walls ---------- */
const BEDP = [
  [-2.55, -0.44, 0.7],
  [-1.8, -0.205, 0.9],
  [-1.12, -0.2, 0.85],
  [0, -0.215, 0.8],
  [1.12, -0.2, 0.85],
  [1.8, -0.205, 0.9],
  [2.55, -0.44, 0.7],
];
function bedPiece(g, k, a, b) {
  const L = RAIL.L[k];
  g.at(0, 0, 0);
  for (const w of RAIL.ways[k]) {
    const s0 = Math.max(a, w.s0 - 3),
      s1 = Math.min(b, w.s1 + (w.s1 < L.len - 9 && !w.x ? 3 : 0));
    if (s1 - s0 < 0.5) continue;
    const P = railPath(L, w.f, s0, s1, 5, w.x ? -0.012 : 0),
      n = P.length,
      C = BEDP.length,
      base = g.v;
    g.mat(RK.ballast, 0xffffff, 0.5);
    P.forEach((p, i) => {
      g.dim = coverDim(L, p.s);
      const h = hash(Math.round(p.s / 5) * 7 + w.n.charCodeAt(1) * 31),
        oil = 0.72 + 0.2 * h;
      BEDP.forEach((q, j) => {
        const mid = j === 3,
          near = j === 2 || j === 4,
          X = p.x + p.rx * q[0],
          Z = p.z + p.rz * q[0];
        g.col = mid ? [oil * 0.74, oil * 0.7, oil * 0.66] : near ? [0.98, 0.78, 0.62] : [0.95 + 0.15 * h, 0.95 + 0.13 * h, 0.95 + 0.1 * h];
        g.ao = q[2];
        const nx = j < 2 ? -0.3 : j > 4 ? 0.3 : 0;
        g.vert(X, p.y + q[1], Z, p.rx * nx, 0.95, p.rz * nx, X, Z);
      });
    });
    g.ao = 1;
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < C - 1; j++) {
        const v = base + i * C + j;
        g.tri(v, v + 1, v + C + 1);
        g.tri(v, v + C + 1, v + C);
      }
  }
  /* cess: a floor from wall to wall, a little lower than the feet of the stones */
  const n = Math.max(1, Math.ceil((b - a) / 5)),
    base = g.v,
    m = 5;
  for (let i = 0; i <= n; i++) {
    const s = a + ((b - a) * i) / n;
    g.dim = coverDim(L, s);
    const l = L.L(s) - 0.06,
      e = L.E(s) + 0.06,
      y = L.y(s) - 0.415;
    for (let j = 0; j < m; j++) {
      const o = lerp(l, e, j / (m - 1)),
        q = L.at(s, o),
        d = j === 0 || j === m - 1;
      g.mat(RK.soil, d ? 0xb9b0a0 : 0xffffff, 0.5);
      g.ao = d ? 0.5 : 1;
      g.vert(q.x, y + (d ? 0.05 : -0.02 * (j & 1)), q.z, 0, 1, 0, q.x, q.z);
    }
  }
  g.ao = 1;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m - 1; j++) {
      const v = base + i * m + j;
      g.tri(v, v + 1, v + m + 1);
      g.tri(v, v + m + 1, v + m);
    }
}
function railsPiece(g, k, a, b, far) {
  const L = RAIL.L[k];
  for (const w of RAIL.ways[k]) {
    let s0 = Math.max(a, w.s0),
      s1 = Math.min(b, w.s1);
    if (s1 - s0 < 0.3) continue;
    if (w.x) {
      while (s0 < s1 && merged(w, s0)) s0 += 0.5;
      while (s1 > s0 && merged(w, s1)) s1 -= 0.5;
      if (s1 - s0 < 0.5) continue;
    }
    for (const q of [-GAUGE, GAUGE]) {
      const P = railPath(L, s => w.f(s) + q, s0, s1, far ? 6 : 2.5, -0.1715 - (w.x ? 0.0015 : 0));
      g.ao = 0.9;
      if (far)
        g.sweep(
          P,
          [
            [-0.036, 0.0, 0.4],
            [-0.036, 0.169, 1],
            [0.036, 0.169, 1],
            [0.036, 0, 0.4],
          ],
          { mats: RAILFM },
        );
      else g.sweep(P, RAILP, { mats: RAILM });
      g.ao = 1;
    }
  }
}
/* concrete sleepers; where tracks part, one long bearer carries them all */
function sleeperRow(g, k, a, b, fine) {
  const L = RAIL.L[k],
    q = {};
  for (let i = Math.ceil(a / SLP); i * SLP < b; i++) {
    const s = i * SLP,
      W = waysAt(k, s),
      iv = [];
    for (const [o, w] of W) {
      const l = o - 1.375,
        r = o + 1.375,
        p = iv[iv.length - 1];
      if (p && l < p[1] + 0.22) {
        p[1] = Math.max(p[1], r);
        if (!merged(w, s)) p[2].push(o);
      } else iv.push([l, r, [o]]);
    }
    const y = L.y(s) - 0.1795;
    for (const [l, r, T] of iv) {
      const c = (l + r) / 2,
        h = (r - l) / 2,
        a_ = L.at(s, c, q),
        t = hash(i * 13 + Math.round(c)),
        yaw = Math.atan2(-a_.dz, a_.dx);
      /* local x = across, z = along */ g.at(a_.x, y, a_.z, Math.atan2(a_.dx, a_.dz) + PI);
      g.mat(RK.concrete, [0.36 + 0.13 * t, 0.315 + 0.12 * t, 0.265 + 0.11 * t], 0.5);
      const one = T.length === 1;
      /* local +x is the right hand going away once turned by half a circle: see below */ const R = 1;
      const sec = one
        ? [
            [-h, 0],
            [-h + 0.55, 0],
            [-0.42, -0.035],
            [0.42, -0.035],
            [h - 0.55, 0],
            [h, 0],
          ]
        : [
            [-h, 0],
            [h, 0],
          ];
      for (let j = 0; j < sec.length - 1; j++) {
        const [x0, y0] = sec[j],
          [x1, y1] = sec[j + 1];
        g.ao = 1;
        g.quad([x0, y0, 0.085], [x1, y1, 0.085], [x1, y1, -0.085], [x0, y0, -0.085]);
        g.quadA([x0, y0 - 0.11, 0.135], [x1, y1 - 0.11, 0.135], [x1, y1, 0.085], [x0, y0, 0.085], [0.35, 0.35, 1, 1]);
        g.quadA([x1, y1 - 0.11, -0.135], [x0, y0 - 0.11, -0.135], [x0, y0, -0.085], [x1, y1, -0.085], [0.35, 0.35, 1, 1]);
      }
      g.quadA([h + 0.03, -0.11, 0.13], [h + 0.03, -0.11, -0.13], [h, 0, -0.085], [h, 0, 0.085], [0.35, 0.35, 1, 1]);
      g.quadA([-h - 0.03, -0.11, -0.13], [-h - 0.03, -0.11, 0.13], [-h, 0, 0.085], [-h, 0, -0.085], [0.35, 0.35, 1, 1]);
      if (fine)
        for (const o of T)
          for (const e of [-GAUGE, GAUGE]) {
            const x = o - c + e;
            fine.at(g.ox, g.oy, g.oz, 0);
            fine.cs = g.cs;
            fine.sn = g.sn;
            clip(fine, x);
          }
    }
  }
  g.at(0, 0, 0);
  if (fine) fine.at(0, 0, 0);
  g.ao = 1;
}
/* rail pad, two spring clips and the iron they sit in */
function clip(g, x) {
  g.mat(RK.vinyl, 0x26262a, 0.8);
  g.ao = 0.7;
  g.box(x - 0.088, 0, -0.07, x + 0.088, 0.01, 0.07, 'd');
  g.ao = 1;
  g.mat(RK.rust, 0xcab6a6, 0.5);
  for (const e of [-1, 1]) {
    g.box(x + e * 0.118 - 0.017, 0, -0.034, x + e * 0.118 + 0.017, 0.034, 0.034, 'd');
    const Q = [
      [0.126, 0.024, -0.052],
      [0.122, 0.046, 0.03],
      [0.08, 0.044, 0.044],
      [0.06, 0.022, -0.014],
    ].map(p => [x + e * p[0], p[1], p[2]]);
    g.tube(Q, 0.0095, 3);
  }
}

/* ---------- walls: a low stone wall with iron pales along the street, a basalt face below it where the line goes down ---------- */
const WALLT = CURB + 0.62; /* top of the stone wall; the pales stand on it */
/* openings in the boundary: [side, from, to] */
RAIL.gaps = {
  W: [[-1, 612, 614.6], [1, 742, 744.4], [-1, 1960, 1962.6], [1, 1905, 1907.4], ...STN[2].gapsW],
  C: [
    [1, 640, 643],
    [-1, 700, 702.5],
  ],
};
RAIL.nowall = { W: [[-9, 25.2]], C: [[-9, 3.2]] }; /* open ends: the concourses */
function wallRuns(k, sd, a, b, st = 3) {
  /* stretches of wall in [a, b], as lists of s */
  const L = RAIL.L[k],
    X = L.cover
      .map(c => [c[0], c[1]])
      .concat(
        RAIL.nowall[k],
        RAIL.gaps[k].filter(g => g[0] === sd).map(g => [g[1], g[2]]),
      )
      .sort((p, q) => p[0] - q[0]),
    out = [];
  let s = a;
  for (const [p, q] of X) {
    if (q <= s) continue;
    if (p >= b) break;
    if (p > s) out.push([s, Math.min(p, b)]);
    s = Math.max(s, q);
  }
  if (s < b) out.push([s, b]);
  return out
    .filter(r => r[1] - r[0] > 0.05)
    .map(([p, q]) => {
      const o = [p];
      for (let v = Math.ceil(p / st + 0.01) * st; v < q - 0.01; v += st) o.push(v);
      o.push(q);
      return o;
    });
}
function wallPiece(g, k, a, b, far) {
  const L = RAIL.L[k],
    q = {};
  g.at(0, 0, 0);
  for (const sd of [-1, 1]) {
    const F = sd < 0 ? s => L.L(s) : s => L.E(s);
    for (const R of wallRuns(k, sd, a, b)) {
      const P = R.map(s => {
          const w = L.at(s, F(s));
          return { x: w.x, y: 0, z: w.z, rx: -w.dz * sd, rz: w.dx * sd, s, b: Math.min(L.y(s) - 0.44, CURB) };
        }),
        len = [0];
      for (let i = 1; i < P.length; i++) len.push(len[i - 1] + hyp(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
      const at = (p, o, y) => [p.x + p.rx * o, y, p.z + p.rz * o],
        l0 = R[0],
        face = (o, y0, y1, out, A) => {
          for (let i = 0; i < P.length - 1; i++) {
            const p = P[i],
              c = P[i + 1],
              Y = f => (typeof f === 'function' ? [f(p), f(c)] : [f, f]),
              [a0, a1] = Y(y0),
              [b0, b1] = Y(y1);
            if (b0 - a0 < 0.01 && b1 - a1 < 0.01) continue;
            const u = l0 + len[i],
              m = p.x === undefined,
              V = out ? [at(p, o, a0), at(c, o, a1), at(c, o, b1), at(p, o, b0)] : [at(c, o, a1), at(p, o, a0), at(p, o, b0), at(c, o, b1)];
            if (sd < 0) {
              [V[0], V[1]] = [V[1], V[0]];
              [V[2], V[3]] = [V[3], V[2]];
            }
            const i0 = g.v;
            g.quadM(V[0], V[1], V[2], V[3], 0, 0, A);
            /* courses stay level: v from height, u along the line */ for (let j = 0; j < 4; j++) {
              const e = V[j],
                w = hyp(e[0] - p.x - p.rx * o, e[2] - p.z - p.rz * o);
              g.uv.a[(i0 + j) * 2] = (u + w) * g.us;
              g.uv.a[(i0 + j) * 2 + 1] = e[1] * g.us;
            }
          }
        };
      const deep = P.some(p => p.b < CURB - 0.05),
        sk = -0.035;
      /* the inside: basalt, blackened towards the bottom; the outside: the same stone, whitewashed once */
      g.mat(RK.rubble, 0xffffff, 0.5);
      face(0, p => p.b - 0.08, WALLT, false, deep ? [0.55, 0.55, 1, 1] : [0.7, 0.7, 1, 1]);
      g.mat(RK.rubble, 0xd9d2c4, 0.5);
      face(0.36, -0.05, WALLT, true, [0.65, 0.65, 1, 1]);
      g.mat(RK.concrete, 0xc9c2b4, 0.5);
      for (let i = 0; i < P.length - 1; i++) {
        const p = P[i],
          c = P[i + 1],
          y = WALLT,
          h = 0.09,
          o0 = -0.05,
          o1 = 0.41,
          W = (r, o, Y) => at(r, o, Y),
          K = [
            [o0, y],
            [o0, y + h],
            [o1, y + h],
            [o1, y],
          ];
        for (let j = 0; j < 4; j++) {
          const [u0, v0] = K[j],
            [u1, v1] = K[(j + 1) % 4],
            A = [W(p, u0, v0), W(c, u0, v0), W(c, u1, v1), W(p, u1, v1)];
          if (sd < 0) A.reverse();
          g.quad(...A);
        }
      }
      if (far) {
        /* pales from afar: posts and two rails */ g.mat(RK.paint, 0x33413f, 0.6, 0.4);
        for (let i = 0; i < P.length - 1; i++)
          for (const y of [WALLT + 0.3, WALLT + 1.16]) {
            const p = P[i],
              c = P[i + 1];
            g.tube([at(p, 0.18, y), at(c, 0.18, y)], 0.02, 3);
          }
      } else {
        g.mat(RK.paint, 0x33413f, 0.6, 0.4);
        for (let i = 0; i < P.length - 1; i++) {
          const p = P[i],
            c = P[i + 1],
            l = hyp(c.x - p.x, c.z - p.z),
            n = Math.max(1, Math.round(l / 0.155)),
            T = WALLT + 0.09,
            yaw = Math.atan2(c.x - p.x, c.z - p.z),
            bent = hash(Math.round(p.s * 3) + sd * 77);
          g.at(0, 0, 0);
          for (const y of [T + 0.1, T + 1.06]) g.tube([at(p, 0.18, y), at(c, 0.18, y)], 0.016, 4);
          for (let j = 0; j < n; j++) {
            const t = (j + 0.5) / n,
              x = lerp(p.x + p.rx * 0.18, c.x + c.rx * 0.18, t),
              z = lerp(p.z + p.rz * 0.18, c.z + c.rz * 0.18, t);
            if (bent < 0.04 && Math.abs(j - n / 2) < 1.2) continue;
            g.at(x, T, z, yaw);
            g.quad([-0.009, 0.02, 0.009], [0.009, 0.02, 0.009], [0.009, 1.22, 0.009], [-0.009, 1.22, 0.009]);
            g.quad([0.009, 0.02, -0.009], [-0.009, 0.02, -0.009], [-0.009, 1.22, -0.009], [0.009, 1.22, -0.009]);
            g.quad([0.009, 0.02, 0.009], [0.009, 0.02, -0.009], [0.009, 1.22, -0.009], [0.009, 1.22, 0.009]);
            g.quad([-0.009, 0.02, -0.009], [-0.009, 0.02, 0.009], [-0.009, 1.22, 0.009], [-0.009, 1.22, -0.009]);
            g.pyramid(0, 1.2, 0, 0.02, 0.09, 4);
          }
          g.at(0, 0, 0);
        }
      }
      /* stone piers every third bay, and at the ends */ g.mat(RK.rubble, 0xcfc6b6, 0.5);
      P.forEach((p, i) => {
        if (i && i < P.length - 1 && Math.round(p.s / 3) % 3) return;
        const yaw = Math.atan2(-p.rx * sd, p.rz * -1 * -sd);
        g.at(p.x + p.rx * 0.18, 0, p.z + p.rz * 0.18, Math.atan2(p.rx, p.rz));
        g.mat(RK.rubble, 0xcfc6b6, 0.5);
        g.box(-0.21, WALLT + 0.05, -0.21, 0.21, WALLT + 1.22, 0.21, 'd');
        g.mat(RK.concrete, 0xc9c2b4, 0.5);
        if (far) g.box(-0.26, WALLT + 1.22, -0.26, 0.26, WALLT + 1.34, 0.26);
        else {
          g.bev(-0.26, WALLT + 1.22, -0.26, 0.26, WALLT + 1.33, 0.26, 0.02);
          g.pyramid(0, WALLT + 1.33, 0, 0.33, 0.13, 4);
        }
      });
      g.at(0, 0, 0);
      if (deep && !far) {
        /* piers against the earth, weep holes with green streaks, a drain at the foot */ P.forEach((p, i) => {
          if (p.b > -1.6 || Math.round(p.s / 3) % 2) return;
          g.at(p.x, 0, p.z, Math.atan2(p.rx, p.rz));
          g.mat(RK.rubble, 0xe8e2d8, 0.5);
          const y0 = p.b - 0.1,
            y1 = Math.min(-0.2, p.b + 4.6);
          g.ao = 1;
          g.quadA([0.34, y0, -0.3], [-0.34, y0, -0.3], [-0.3, y1, -0.1], [0.3, y1, -0.1], [0.6, 0.6, 1, 1]);
          g.quadA([-0.34, y0, -0.3], [-0.34, y0, 0], [-0.3, y1, 0], [-0.3, y1, -0.1], [0.45, 0.3, 0.5, 1]);
          g.quadA([0.34, y0, 0], [0.34, y0, -0.3], [0.3, y1, -0.1], [0.3, y1, 0], [0.3, 0.45, 1, 0.5]);
          g.mat(RK.concrete, 0xb5ae9f, 0.5);
          g.quad([0.3, y1, -0.1], [-0.3, y1, -0.1], [-0.3, y1 + 0.12, 0], [0.3, y1 + 0.12, 0]);
        });
        for (let i = 0; i < P.length - 1; i++) {
          const p = P[i],
            c = P[i + 1];
          if (p.b > -1) continue;
          for (const [u, h] of [
            [0.3, 1.1],
            [0.75, 2.3],
          ]) {
            const x = lerp(p.x, c.x, u),
              z = lerp(p.z, c.z, u),
              y = p.b + h;
            g.at(x, y, z, Math.atan2(-p.rx, -p.rz));
            g.mat(RK.plain, 0x0a0a09, 0.9);
            g.ao = 0.5;
            g.quad([-0.045, -0.045, 0.005], [0.045, -0.045, 0.005], [0.045, 0.045, 0.005], [-0.045, 0.045, 0.005]);
            g.mat(RK.soil, 0x8a9a6a, 0.7);
            g.quadA([-0.03, -0.9, 0.004], [0.05, -0.75, 0.004], [0.045, -0.05, 0.004], [-0.045, -0.05, 0.004], [0.3, 0.3, 1, 1]);
            g.ao = 1;
          }
        }
        g.at(0, 0, 0);
      }
    }
  }
  if (!far)
    for (const sd of [-1, 1]) {
      /* an open drain along the foot of each wall, lids here and there; a cable trough on the other hand */ const F =
        sd < 0 ? s => L.L(s) + 0.42 : s => L.E(s) - 0.42;
      const P = railPath(L, F, a, b, 5, -0.42);
      g.mat(RK.concrete, 0x9a948a, 0.55);
      g.sweep(P, [
        [-0.24, -0.02, 1],
        [-0.24, 0.05, 1],
        [-0.17, 0.05, 1],
        [-0.15, -0.22, 0.25],
        [0.15, -0.22, 0.25],
        [0.17, 0.05, 1],
        [0.24, 0.05, 1],
        [0.24, -0.02, 1],
      ]);
      for (let s = Math.ceil(a / 1.0); s < b; s++) {
        if (hash(s * 3 + sd) < 0.45) continue;
        const c = L.at(s, F(s), q),
          t = hash(s * 7 + sd * 3);
        g.at(c.x, L.y(s) - 0.37, c.z, Math.atan2(c.dx, c.dz) + (t - 0.5) * 0.06);
        g.mat(RK.concrete, [0.4 + 0.12 * t, 0.39 + 0.12 * t, 0.37 + 0.11 * t], 0.5);
        g.box(-0.215, 0, -0.49, 0.215, 0.055, 0.49, 'd');
      }
      g.at(0, 0, 0);
    }
}
/* ---------- a street crosses: a deck of concrete girders over the tracks, abutments, parapets with high screens against the wires ---------- */
/* how much daylight is left under a deck: a street bridge keeps a third in its middle, the tunnel none after forty metres */
function coverDim(L, s) {
  for (const [a, b] of L.cover)
    if (s >= a && s <= b)
      return b >= L.len - 1 ? clamp(1 - (s - a) / 38, 0, 1) ** 1.6 : 0.35 + 0.65 * Math.max(0, 1 - Math.min(s - a, b - s) / 14);
  return 1;
}
function coverPiece(g, k, c, i) {
  const L = RAIL.L[k],
    [a, b] = c,
    end = b >= L.len - 1 ? a + 64 : b,
    SO = -0.62,
    q = {};
  const P = (s, o, y) => {
      const p = L.at(s, o, q);
      return [p.x, y, p.z];
    },
    st = 4,
    n = Math.ceil((end - a) / st);
  g.at(0, 0, 0);
  for (let j = 0; j < n; j++) {
    const s0 = a + ((end - a) * j) / n,
      s1 = a + ((end - a) * (j + 1)) / n,
      l0 = L.L(s0),
      l1 = L.L(s1),
      e0 = L.E(s0),
      e1 = L.E(s1),
      y0 = L.y(s0) - 0.5,
      y1 = L.y(s1) - 0.5,
      m = 6,
      dk = s => coverDim(L, s);
    g.mat(RK.rubble, 0xffffff, 0.5);
    const D0 = dk(s0),
      D1 = dk(s1);
    g.quadA(P(s0, l0, y0), P(s1, l1, y1), P(s1, l1, SO + 0.3), P(s0, l0, SO + 0.3), [0.4 * D0, 0.4 * D1, 0.8 * D1, 0.8 * D0]);
    g.quadA(P(s1, e1, y1), P(s0, e0, y0), P(s0, e0, SO + 0.3), P(s1, e1, SO + 0.3), [0.4 * D1, 0.4 * D0, 0.8 * D0, 0.8 * D1]);
    g.mat(RK.concrete, 0x9a958c, 0.5);
    g.quadA(P(s0, e0, SO + 0.28), P(s0, l0, SO + 0.28), P(s1, l1, SO + 0.28), P(s1, e1, SO + 0.28), [
      0.55 * D0,
      0.55 * D0,
      0.55 * D1,
      0.55 * D1,
    ]);
  }
  if (b >= L.len - 1) {
    /* nothing but dark at the far end */ const l = L.L(end),
      e = L.E(end),
      y = L.y(end) - 0.5;
    g.mat(RK.plain, 0x000000, 1);
    g.quadA(P(end, l, y), P(end, e, y), P(end, e, SO + 0.3), P(end, l, SO + 0.3), [0, 0, 0, 0]);
  }
  /* girders: across the tracks, a hand's breadth lower */ g.mat(RK.concrete, 0xb0aa9e, 0.5);
  for (let s = a + 0.3; s < end; s += 1.9) {
    const l = L.L(s) - 0.2,
      e = L.E(s) + 0.2,
      w = 0.24;
    const D = coverDim(L, s);
    g.ao = 0.8 * D;
    g.quad(P(s - w, e, SO), P(s - w, l, SO), P(s + w, l, SO), P(s + w, e, SO));
    g.ao = 0.6 * D;
    g.quad(P(s - w, l, SO), P(s - w, e, SO), P(s - w, e, SO + 0.3), P(s - w, l, SO + 0.3));
    g.quad(P(s + w, e, SO), P(s + w, l, SO), P(s + w, l, SO + 0.3), P(s + w, e, SO + 0.3));
  }
  g.ao = 1;
  /* faces and parapets where the deck ends */ for (const [s, d] of b >= L.len - 1
    ? [[a, -1]]
    : [
        [a, -1],
        [b, 1],
      ]) {
    if (RAIL.noface && RAIL.noface(k, s)) continue;
    const l = L.L(s) - 1.6,
      e = L.E(s) + 1.6,
      p0 = P(s, l, 0),
      p1 = P(s, e, 0),
      len = hyp(p1[0] - p0[0], p1[2] - p0[2]),
      yaw = Math.atan2(-(p1[2] - p0[2]), p1[0] - p0[0]);
    g.at((p0[0] + p1[0]) / 2, 0, (p0[2] + p1[2]) / 2, yaw);
    const f = d < 0 ? 1 : -1,
      H = len / 2;
    g.mat(RK.concrete, 0xc6bfb1, 0.5);
    const z0 = Math.min(0, -f * 0.34),
      z1 = Math.max(0, -f * 0.34);
    g.box(-H, SO - 0.22, z0, H, CURB + 1.02, z1);
    g.bev(-H - 0.04, CURB + 1.02, z0 - 0.05, H + 0.04, CURB + 1.14, z1 + 0.05, 0.025);
    g.mat(RK.concrete, 0xd8d1c2, 0.5);
    for (let x = -H + 1.1; x < H - 0.6; x += 2.2)
      g.box(x - 0.8, CURB + 0.14, f > 0 ? z1 : z0 - 0.035, x + 0.8, CURB + 0.88, f > 0 ? z1 + 0.035 : z0);
    /* warning stripes on the edge that trains pass under */ for (let x = -H, j = 0; x < H - 0.01; x += 0.5, j++) {
      g.mat(RK.paint, j & 1 ? 0x141414 : 0xe0a812, 0.6);
      const X = Math.min(H, x + 0.5),
        zf = f > 0 ? z1 + 0.004 : z0 - 0.004;
      f > 0
        ? g.quad([x, SO - 0.22, zf], [X, SO - 0.22, zf], [X, SO + 0.06, zf], [x, SO + 0.06, zf])
        : g.quad([X, SO - 0.22, zf], [x, SO - 0.22, zf], [x, SO + 0.06, zf], [X, SO + 0.06, zf]);
    }
    /* screens */ g.mat(RK.paint, 0x5d6a68, 0.6, 0.4);
    for (let x = -H + 0.05; x < H; x += 2.2) {
      const X = Math.min(x + 2.2, H - 0.05);
      g.bx(x, CURB + 1.14, (z0 + z1) / 2, 0.06, 1.25, 0.06);
      g.mat(RK.louvre, 0x6d7a78, 0.6, 0.3);
      const zz = (z0 + z1) / 2,
        y0 = CURB + 1.2,
        y1 = CURB + 2.34;
      g.quad([x, y0, zz + 0.012], [X, y0, zz + 0.012], [X, y1, zz + 0.012], [x, y1, zz + 0.012]);
      g.quad([X, y0, zz - 0.012], [x, y0, zz - 0.012], [x, y1, zz - 0.012], [X, y1, zz - 0.012]);
      g.mat(RK.paint, 0x5d6a68, 0.6, 0.4);
      g.box(x, CURB + 2.32, zz - 0.03, X, CURB + 2.38, zz + 0.03);
    }
    g.at(0, 0, 0);
  }
}
/* ---------- overhead line: lattice portals across all tracks, cantilevers with ribbed insulators, contact and carrying wire with droppers ---------- */
RAIL.masts = {};
for (const k in RAIL.L) {
  const L = RAIL.L[k],
    M = (RAIL.masts[k] = []),
    E = L.end;
  let s = k === 'W' ? 30 : 22;
  while (s < E - 8) {
    if (!L.covered(s)) M.push(s);
    const nx = s + (k === 'C' && s > 280 && s < 520 ? 40 : 54),
      c = L.cover.find(q => nx > q[0] - 9 && nx < q[1] + 9);
    s = c ? (s < c[0] - 12 ? c[0] - 6 : c[1] + 6) : nx;
  }
}
RAIL.mastSide = {}; /* stations may move the legs of a portal: [k][index] = [left, right] offsets, or extra legs */
function lattice(g, a, b, w, d, bays, far) {
  /* a lattice girder or leg from a to b (points), w wide across, d deep. Two or four chords with zigzag bracing */
  const ux = b[0] - a[0],
    uy = b[1] - a[1],
    uz = b[2] - a[2],
    l = Math.sqrt(ux * ux + uy * uy + uz * uz),
    t = [ux / l, uy / l, uz / l],
    v = Math.abs(t[1]) > 0.8;
  let r = v ? [d[0], 0, d[2]] : [-t[2], 0, t[0]],
    u = v ? [-d[2], 0, d[0]] : [0, 1, 0];
  const C = (i, p, q) => {
      const f = i / bays;
      return [a[0] + ux * f + r[0] * p + u[0] * q, a[1] + uy * f + r[1] * p + u[1] * q, a[2] + uz * f + r[2] * p + u[2] * q];
    },
    hw = w / 2,
    hd = d.h / 2;
  if (far) {
    const K = [
      [-hw, -hd],
      [hw, -hd],
      [hw, hd],
      [-hw, hd],
    ];
    for (let j = 0; j < 4; j++) {
      const e = K[j],
        f = K[(j + 1) % 4];
      g.quad(C(0, ...e), C(bays, ...e), C(bays, ...f), C(0, ...f));
      g.quad(C(0, ...f), C(bays, ...f), C(bays, ...e), C(0, ...e));
    }
    return;
  }
  for (const p of [-hw, hw]) for (const q of [-hd, hd]) g.tube([C(0, p, q), C(bays, p, q)], 0.038, 4);
  for (let i = 0; i < bays; i++)
    for (const p of [-hw, hw]) {
      g.tube(i & 1 ? [C(i, p, hd), C(i + 1, p, -hd)] : [C(i, p, -hd), C(i + 1, p, hd)], 0.018, 3);
      if (!(i & 1)) g.tube([C(i, p, -hd), C(i, p, hd)], 0.016, 3);
    }
  for (let i = 0; i <= bays; i += 2) for (const q of [-hd, hd]) g.tube([C(i, -hw, q), C(i, hw, q)], 0.016, 3);
}
const INS = [
  [0.02, 0],
  [0.028, 0.01],
  [0.028, 0.03],
  [0.062, 0.045],
  [0.03, 0.06],
  [0.028, 0.085],
  [0.062, 0.1],
  [0.03, 0.115],
  [0.028, 0.14],
  [0.062, 0.155],
  [0.03, 0.17],
  [0.028, 0.195],
  [0.062, 0.21],
  [0.03, 0.225],
  [0.028, 0.26],
  [0.02, 0.27],
];
function insulator(g, a, b, far) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    m = new M4()
      .makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(d[0] / l, d[1] / l, d[2] / l)))
      .setPosition(...a);
  g.mtx(m);
  g.mat(RK.plain, 0x6b2f1d, 0.25);
  g.lathe(
    0,
    0,
    (far
      ? [
          [0.045, 0],
          [0.045, 0.27],
        ]
      : INS
    ).map(p => [p[0], (p[1] / 0.27) * l]),
    far ? 4 : 7,
  );
  g.mtx(null);
}
function mastPiece(g, k, a, b, far) {
  const L = RAIL.L[k];
  g.at(0, 0, 0);
  RAIL.masts[k].forEach((s, i) => {
    if (s < a || s >= b) return;
    const y = L.y(s),
      [hc, hm] = wireAt(L, s),
      low = hm - hc < 0.9,
      S = (RAIL.mastSide[k] || {})[i] || [L.L(s) + 0.28, L.E(s) - 0.28],
      bm = y + hm + (low ? 0.3 : 0.85),
      q = {},
      at = (o, Y) => {
        const p = L.at(s, o, q);
        return [p.x, Y, p.z];
      },
      D = L.at(s, 0),
      GREY = [RK.paint, 0x8f9895, 0.7, 0.35];
    g.mat(...GREY);
    const lo = S[0],
      hi = S[S.length - 1];
    lattice(g, at(lo, bm), at(hi, bm), 0.42, { h: 0.46 }, Math.max(4, Math.round((hi - lo) / 0.95)), far);
    for (const o of S) {
      const f = at(o, y - 0.45);
      lattice(g, f, at(o, bm + 0.2), 0.4, Object.assign([-D.dz, 0, D.dx], { h: 0.4 }), Math.max(3, Math.round((bm - y) / 0.8)), far);
      if (!far) {
        g.mat(RK.concrete, 0xaaa396, 0.5);
        g.at(f[0], f[1], f[2], Math.atan2(D.dx, D.dz));
        g.bev(-0.42, -0.05, -0.42, 0.42, 0.28, 0.42, 0.03);
        g.at(0, 0, 0);
        g.mat(...GREY);
      }
    }
    if (!far) {
      /* number plate on the first leg */ g.mat(RK.paint, 0xe9e4d2, 0.5);
      const p = at(lo + 0.24, y + 1.9);
      g.at(p[0], p[1], p[2], Math.atan2(-D.dz, D.dx));
      g.box(-0.13, -0.17, 0, 0.13, 0.17, 0.012);
      g.mat(RK.paint, 0x16181a, 0.5);
      for (let j = 0; j < 3; j++) g.box(-0.08, 0.06 - j * 0.1, 0.012, -0.08 + 0.05 + 0.09 * hash(i * 7 + j), 0.1 - j * 0.1, 0.015);
      g.at(0, 0, 0);
    }
    waysAt(k, s, false)
      .concat(waysAt(k, s).filter(w => w[1].x && !w[1].a))
      .forEach(([o, w], j) => {
        const st = i & 1 ? 0.2 : -0.2,
          cy = y + hc,
          my = y + hm,
          sd = o > (lo + hi) / 2 ? 1 : -1,
          arm = o + sd * 1.45;
        g.mat(...GREY);
        g.tube([at(arm, bm - 0.2), at(arm, cy + 0.18)], 0.045, far ? 3 : 6);
        if (low) {
          insulator(g, at(arm, cy + 0.3), at(arm - sd * 0.34, cy + 0.22), far);
          g.mat(RK.polish, 0xb7bcc0, 0.4, 0.6);
          g.tube([at(arm - sd * 0.34, cy + 0.22), at(o + st, cy + 0.03)], 0.014, 4);
          return;
        }
        insulator(g, at(arm, my + 0.28), at(arm - sd * 0.36, my + 0.22), far);
        insulator(g, at(arm, cy + 0.42), at(arm - sd * 0.36, cy + 0.5), far);
        g.mat(RK.polish, 0xb7bcc0, 0.4, 0.6);
        g.tube([at(arm - sd * 0.36, my + 0.22), at(o, my + 0.03)], 0.019, 4);
        g.tube([at(arm - sd * 0.36, cy + 0.5), at(o + sd * 0.04, my)], 0.019, 4);
        if (!far) {
          g.tube([at(arm - sd * 0.55, cy + 0.56), at(o - sd * 0.55, cy + 0.3)], 0.014, 4);
          g.tube([at(o - sd * 0.55, cy + 0.3), at(o + st, cy + 0.02)], 0.01, 3);
        }
      });
  });
}
function wirePiece(g, k, a, b) {
  /* from mast to mast; the carrying wire hangs in a curve, the contact wire runs level */
  const L = RAIL.L[k],
    M = RAIL.masts[k],
    q = {},
    P = (o, s, y) => {
      const p = L.at(s, o, q);
      return [p.x, y, p.z];
    };
  g.at(0, 0, 0);
  g.ao = 1;
  for (let i = 0; i < M.length - 1; i++) {
    const s0 = M[i],
      s1 = M[i + 1];
    if (s0 < a || s0 >= b) continue;
    for (const w of RAIL.ways[k]) {
      if ((w.x && w.a !== null) || s1 > w.s1 + 30 || s0 < w.s0 - 9) continue;
      const n = 8,
        C = [],
        T = [];
      for (let j = 0; j <= n; j++) {
        const t = j / n,
          s = lerp(s0, s1, t),
          y = L.y(s),
          h0 = wireAt(L, s),
          sg = (i & 1 ? 0.2 : -0.2) * (1 - 2 * t),
          sag = Math.max(0, h0[1] - h0[0] - 0.18) * 4 * t * (1 - t) * 0.88;
        C.push(P(w.f(s) + sg, s, y + h0[0]));
        T.push(P(w.f(s) + sg * 0.3, s, y + h0[1] - sag));
      }
      g.mat(RK.polish, 0x8a5f42, 0.45, 0.7);
      g.tube(C, 0.0095, 3);
      g.mat(RK.polish, 0x6d6a64, 0.5, 0.6);
      g.tube(T, 0.009, 3);
      for (let j = 1; j < n; j++) if (T[j][1] - C[j][1] > 0.07) g.tube([C[j], T[j]], 0.004, 3);
    }
  }
}
/* ---------- things beside the track: signals, relay boxes, kilometre stones, spare sleepers, weeds and castor plants, stray stones ---------- */
/* signals: [line, s, track, direction trains run past it (+1 away from the terminus)]. 14l sets the lamps */
RAIL.sig = [
  ['W', 287, 'T1', 1],
  ['W', 287, 'T2', 1],
  ['W', 287, 'T3', 1],
  ['W', 287, 'T4', 1],
  ['W', 486, 'T2', -1],
  ['W', 486, 'T4', -1],
  ['W', 905, 'T1', 1],
  ['W', 905, 'T3', 1],
  ['W', 1165, 'T1', 1],
  ['W', 1165, 'T3', 1],
  ['W', 1512, 'T2', -1],
  ['W', 1512, 'T4', -1],
  ['W', 1500, 'T1', 1],
  ['W', 1500, 'T3', 1],
  ['W', 2095, 'T1', 1],
  ['W', 2095, 'T3', 1],
  ['W', 2392, 'T2', -1],
  ['W', 2392, 'T4', -1],
  ['W', 2386, 'T1', 1],
  ['W', 2386, 'T3', 1],
  ['W', 2720, 'T2', -1],
  ['W', 2720, 'T4', -1],
  ['C', 270, 'T1', 1],
  ['C', 270, 'T2', 1],
  ['C', 694, 'T2', -1],
  ['C', 735, 'T1', 1],
  ['C', 1000, 'T1', 1],
  ['C', 1332, 'T2', -1],
  ['C', 1330, 'T1', 1],
].map(([k, s, t, d], i) => ({ k, s, t, d, i, a: 0 }));
const sigSide = q => {
  const L = RAIL.L[q.k],
    o = L.T[q.t](q.s),
    n = waysAt(q.k, q.s, false)
      .map(w => w[0])
      .filter(v => v < o - 0.1)
      .pop(),
    m = waysAt(q.k, q.s, false)
      .map(w => w[0])
      .find(v => v > o + 0.1);
  /* stand on the driver's left where there is room */ const l = q.d > 0 ? -1 : 1,
    room = v => (v === undefined ? 9 : Math.abs(v - o));
  return o + (room(l < 0 ? n : m) > 4.4 ? l : -l) * 2.05;
};
function signalPost(g, q) {
  const L = RAIL.L[q.k],
    o = sigSide(q),
    y = L.y(q.s);
  if (L.covered(q.s)) return;
  fr(g, L, q.s, o, y - 0.42, q.d > 0 ? 0 : PI);
  /* +z looks back at the coming train */ g.mat(RK.concrete, 0xaaa396, 0.5);
  g.bev(-0.28, -0.05, -0.28, 0.28, 0.22, 0.28, 0.03);
  g.mat(RK.paint, 0xd9d7ce, 0.5);
  g.lathe(
    0,
    0,
    [
      [0.07, 0.22],
      [0.06, 3.55],
    ],
    8,
  );
  for (let i = 0; i < 6; i++) {
    g.mat(RK.paint, i & 1 ? 0x17181a : 0xf0ede4, 0.5);
    g.lathe(
      0,
      0,
      [
        [0.073, 0.4 + i * 0.3],
        [0.072, 0.7 + i * 0.3],
      ],
      8,
    );
  }
  g.mat(RK.paint, 0x121416, 0.6);
  g.bev(-0.17, 3.5, 0.02, 0.17, 4.86, 0.2, 0.05);
  g.bev(-0.3, 3.36, 0.18, 0.3, 4.98, 0.2, 0.008);
  for (let i = 0; i < 4; i++) {
    const Y = 3.7 + i * 0.32;
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, Y, 0.2));
    g.lathe(
      0,
      0,
      [
        [0.105, 0],
        [0.118, 0.16],
        [0.112, 0.16],
        [0.098, 0.01],
      ],
      12,
      PI * 0.55,
      PI * 2.45,
    );
    g.mtx(null);
    g.pop();
    g.mat(RK.plain, 0x050506, 0.3);
    g.quad([-0.09, Y - 0.09, 0.201], [0.09, Y - 0.09, 0.201], [0.09, Y + 0.09, 0.201], [-0.09, Y + 0.09, 0.201]);
    g.mat(RK.paint, 0x121416, 0.6);
  }
  g.mat(RK.paint, 0x8f9895, 0.6, 0.4);
  for (const x of [-0.16, 0.16])
    g.tube(
      [
        [x, 0.2, -0.14],
        [x, 3.6, -0.14],
      ],
      0.012,
      4,
    );
  for (let i = 0; i < 11; i++)
    g.tube(
      [
        [-0.16, 0.4 + i * 0.3, -0.14],
        [0.16, 0.4 + i * 0.3, -0.14],
      ],
      0.009,
      3,
    );
  g.mat(RK.paint, 0xe9e4d2, 0.5);
  g.box(-0.15, 2.55, 0.06, 0.15, 2.9, 0.075);
  g.at(0, 0, 0);
}
/* where the lamps of a signal sit in the world */
const sigLamp = (q, i, r = {}) => {
  const L = RAIL.L[q.k],
    a = L.at(q.s, sigSide(q), r),
    b = L.y(q.s) - 0.42 + 3.7 + i * 0.32;
  r.x = a.x - a.dx * q.d * 0.23;
  r.z = a.z - a.dz * q.d * 0.23;
  r.y = b;
  return r;
};
function weed(g, R, h, kind) {
  /* solid leaves: each a folded blade of four triangles */ const n = kind ? 7 : 9,
    green = kind ? [0x4f7a2c, 0x5f8a34, 0x3f6626] : [0x6f7f3a, 0x587030, 0x8a8648];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + R() * 0.9,
      e = kind ? 0.55 + R() * 0.5 : 0.9 + R() * 0.5,
      l = h * (0.55 + 0.5 * R()),
      w = kind ? l * 0.3 : l * 0.06 + 0.008,
      b = kind ? h * (0.25 + 0.65 * R()) : 0,
      ca = Math.cos(a),
      sa = Math.sin(a),
      P = (t, u) => {
        const r = l * t * Math.cos(e - t * 0.7),
          y = b + l * t * Math.sin(e - t * 0.7),
          k = u * w * Math.sin(Math.min(1, t * 1.15 + 0.12) * PI);
        return [ca * r - sa * k, y - Math.abs(k) * 0.35, sa * r + ca * k];
      };
    g.mat(RK.leaf, green[(R() * 3) | 0], 0.55);
    g.ao = 0.75 + 0.25 * R();
    for (const [p, q] of [
      [0, 0.5],
      [0.5, 1],
    ])
      for (const s of [-1, 1]) {
        const A = P(p, 0),
          B = P(q, 0),
          C = P(q, s),
          D = P(p, s);
        s > 0 ? g.quad(A, B, C, D) : g.quad(B, A, D, C);
        s > 0 ? g.quad(B, A, D, C) : g.quad(A, B, C, D);
      }
    if (kind && i % 2 === 0) {
      g.mat(RK.leaf, 0x7a5a3a, 0.6);
      g.tube(
        [
          [0, 0, 0],
          [ca * 0.02, b, sa * 0.02],
        ],
        0.012,
        3,
      );
    }
  }
  g.ao = 1;
}
function trackside(g, k, a, b, fine) {
  const L = RAIL.L[k],
    F = fine || g,
    R = RNG(Math.round(a * 7 + (k === 'C' ? 991 : 0))),
    inSt = s => STN.some(S => S.k === k && s > S.s0 - 6 && s < S.s1 + 9),
    dark = s => L.covered(s);
  for (const q of RAIL.sig) if (q.k === k && q.s >= a && q.s < b) signalPost(g, q);
  for (let s = Math.ceil(a / 90) * 90; s < b; s += 90)
    if (!inSt(s) && !dark(s) && s > 40) {
      /* relay boxes by the wall */ const sd = hash(s) < 0.5 ? -1 : 1,
        o = sd < 0 ? L.L(s) + 1.05 : L.E(s) - 1.05;
      fr(g, L, s, o, L.y(s) - 0.42, sd < 0 ? PI / 2 : -PI / 2);
      g.mat(RK.concrete, 0xaaa396, 0.5);
      g.box(-0.75, 0, -0.3, 0.75, 0.22, 0.3, 'd');
      g.mat(RK.paint, 0xb9bfbc, 0.5, 0.2);
      g.bev(-0.65, 0.22, -0.24, 0.65, 1.45, 0.24, 0.02, 'd');
      g.box(-0.7, 1.45, -0.29, 0.7, 1.5, 0.29);
      g.mat(RK.paint, 0x8d9592, 0.5, 0.2);
      for (const x of [-0.325, 0.325]) {
        g.bev(x - 0.3, 0.27, 0.24, x + 0.3, 1.4, 0.255, 0.006);
        g.mat(RK.louvre, 0x8d9592, 0.5, 0.2);
        g.quad([x - 0.2, 1.1, 0.257], [x + 0.2, 1.1, 0.257], [x + 0.2, 1.32, 0.257], [x - 0.2, 1.32, 0.257]);
        g.mat(RK.paint, 0x8d9592, 0.5, 0.2);
      }
    }
  for (let s = Math.ceil(a / 50) * 50; s < b; s += 50)
    if (!dark(s) && !inSt(s)) {
      const o = L.E(s) - 0.95;
      fr(g, L, s, o, L.y(s) - 0.42, 0);
      g.mat(RK.paint, 0xf0e9d0, 0.55);
      g.bev(-0.16, 0, -0.05, 0.16, s % 200 ? 0.55 : 0.85, 0.05, 0.03, 'd');
      g.mat(RK.paint, 0x1b1d1f, 0.5);
      g.box(-0.09, s % 200 ? 0.3 : 0.55, 0.05, 0.09, s % 200 ? 0.36 : 0.62, 0.053);
    }
  for (let s = Math.ceil(a / 130) * 130 + 37; s < b; s += 130)
    if (!dark(s) && !inSt(s) && L.E(s) - L.T.T2(s) > 2) {
      /* a stack of old sleepers and a length of rail */ const sd = hash(s + 3) < 0.5 ? -1 : 1,
        o = sd < 0 ? L.L(s) + 0.9 : L.E(s) - 0.9;
      for (let i = 0; i < 9; i++) {
        const l = (i / 3) | 0;
        fr(g, L, s + ((i % 3) - 1) * 0.34 + (l & 1 ? 0.08 : 0), o, L.y(s) - 0.42 + l * 0.235, (hash(s + i) - 0.5) * 0.08 + (PI / 2) * 0);
        g.mat(RK.concrete, [0.42 + 0.1 * hash(i + s), 0.39 + 0.1 * hash(i + s), 0.35 + 0.08 * hash(i + s)], 0.5);
        g.bev(-0.55, 0, -0.13, 0.55, 0.22, 0.13, 0.02, l ? '' : 'd');
      }
    }
  /* weeds in the corners nobody walks, thicker in the rains' best places */ const n = Math.round((b - a) * 1.5);
  for (let i = 0; i < n; i++) {
    const s = lerp(a, b, R()),
      sd = R() < 0.5 ? -1 : 1,
      w = sd < 0 ? L.L(s) : L.E(s),
      kd = R() < 0.16 ? 1 : 0,
      o = w - sd * (0.1 + R() * R() * 1.1),
      h = kd ? 0.5 + R() * 0.9 : 0.18 + R() * 0.42;
    if (dark(s) || inSt(s)) continue;
    if (texP(s * 0.05, sd) < 0.35) continue;
    fr(F, L, s, o, L.y(s) - 0.43, R() * TAU);
    weed(F, R, h, kd);
  }
  if (fine)
    for (const w of RAIL.ways[k]) {
      if (w.x) continue;
      const m = Math.round((b - a) * 4);
      for (let i = 0; i < m; i++) {
        const s = lerp(a, b, R());
        if (s < w.s0 || s > w.s1) continue;
        const o = w.f(s) + (R() - 0.5) * 4.2,
          d = Math.abs(o - w.f(s)),
          y = d < 1.7 ? -0.2 : -0.2 - (d - 1.7) * 0.3,
          q = 0.018 + 0.026 * R();
        fr(fine, L, s, o, L.y(s) + y, R() * TAU);
        const t = 0.3 + 0.3 * R();
        fine.mat(RK.plain, [t, t * 0.93, t * 0.85], 0.9);
        fine.quad([-q, 0, q], [q, 0, q * 0.8], [q * 0.6, q, q * 0.3], [-q * 0.5, q * 1.1, q * 0.4]);
        fine.quad([q, 0, -q], [-q, 0, -q * 0.7], [-q * 0.5, q * 1.1, -q * 0.4], [q * 0.6, q, -q * 0.5]);
        fine.quad([-q, 0, -q * 0.7], [-q, 0, q], [-q * 0.5, q * 1.1, q * 0.4], [-q * 0.5, q * 1.1, -q * 0.4]);
        fine.quad([q, 0, q * 0.8], [q, 0, -q], [q * 0.6, q, -q * 0.5], [q * 0.6, q, q * 0.3]);
        fine.quad([-q * 0.5, q * 1.1, q * 0.4], [q * 0.6, q, q * 0.3], [q * 0.6, q, -q * 0.5], [-q * 0.5, q * 1.1, -q * 0.4]);
      }
    }
  g.at(0, 0, 0);
  F.at(0, 0, 0);
}
const texP = (u, v) => {
  const i = Math.floor(u),
    f = u - i,
    a = hash(i * 37 + v * 91),
    b = hash(i * 37 + 37 + v * 91);
  return a + (b - a) * f * f * (3 - 2 * f);
};
/* ---------- where feet stand and what stops them, in line coordinates ---------- */
const _g1 = { L: null, s: 0, o: 0 },
  _g2 = { L: null, s: 0, o: 0 },
  RSTEP = 0.62;
const railStart = k => (k === 'W' ? 26 : 4);
const inTrack = (L, s, o) => s > railStart(L.k) - 0.05 && s < L.end + 300 && o > L.L(s) - 0.03 && o < L.E(s) + 0.03;
function railBed(L, s, o) {
  let d = 9;
  for (const w of RAIL.ways[L.k]) if (!w.x && s >= w.s0 - 2 && s <= w.s1) d = Math.min(d, Math.abs(o - w.f(s)));
  return L.y(s) - (d < 1.8 ? 0.19 : d < 2.5 ? 0.19 + (d - 1.8) * 0.34 : 0.43);
}
/* the floor under a point at height y: the highest one a step can reach */
/* while the player stands at an open train door the platform reaches across the gap */
const GAPX = { x: 0 };
function railFloorAt(k, s, o, y) {
  const x = GAPX.x;
  let b = -99;
  const l = RPH[k].f.get(Math.floor(s / RPH.cs));
  if (l)
    for (const f of l) {
      if (s < f.a || s > f.b || (x && f.plat ? o < f.l(s) - x || o > f.r(s) + x : o < f.l(s) || o > f.r(s))) continue;
      const h = f.side ? lerp(f.y1, f.y0, clamp(((o - f.e) * f.side) / f.run, 0, 1)) : f.y(s, o);
      if (h <= y + RSTEP && h > b) b = h;
    }
  return b;
}
let RLOW = 0; /* > 0 while the walking or camera code is shown the cutting that much higher, see below */
{
  const ga = groundAt;
  groundAt = function (x, z, y = 0) {
    if (RLOW) {
      const k = RLOW;
      RLOW = 0;
      const g = groundAt(x, z, y - k);
      RLOW = k;
      return g + k;
    }
    if (y < -20 && RAIL.M) {
      const q = metroAt(x, z, 0, _g1);
      return q.L ? railFloorAt('M', q.s, q.o, y) : -99;
    }
    if (!RAIL.near.at(x, z)) return ga(x, z, y);
    const q = railAt(x, z, 34, _g1);
    if (!q.L) return ga(x, z, y);
    const L = q.L,
      s = q.s,
      o = q.o,
      f = railFloorAt(L.k, s, o, y);
    if (inTrack(L, s, o) && !(L.covered(s) && y > -0.55)) return Math.max(f, railBed(L, s, o));
    const g = ga(x, z, y);
    return f > g ? f : g;
  };
}
function railPush(p, r, q) {
  const L = q.L,
    k = L.k;
  let s = q.s,
    o = q.o,
    hit = false;
  const y = p.y,
    l = RPH[k].b.get(Math.floor(s / RPH.cs));
  if (l)
    for (const b of l) {
      if (b.y0 > y + 1.62 || b.y1 < y + 0.4 || s < b.a - r || s > b.b + r || o < b.l - r || o > b.r + r) continue;
      const cs = clamp(s, b.a, b.b),
        co = clamp(o, b.l, b.r),
        ds = s - cs,
        dd = o - co,
        d2 = ds * ds + dd * dd;
      if (d2 > r * r) continue;
      hit = true;
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2),
          m = (r - d) / d;
        s += ds * m;
        o += dd * m;
      } else {
        const e = [s - b.a, b.b - s, o - b.l, b.r - o],
          i = e.indexOf(Math.min(...e));
        if (i === 0) s = b.a - r;
        else if (i === 1) s = b.b + r;
        else if (i === 2) o = b.l - r;
        else o = b.r + r;
      }
    }
  if (inTrack(L, s, o) && !(L.covered(s) && y > -0.55)) {
    /* down between the walls: platform faces and the walls themselves */
    for (const S of STN)
      if (S.k === k && y < S.y - RSTEP)
        for (const P of S.plat) {
          if (s < P.a - r || s > P.b + r) continue;
          const a = P.l(s),
            b = P.r(s);
          if (o < a - r || o > b + r) continue;
          const m = (a + b) / 2,
            w = Math.min(1.5, (b - a) * 0.4);
          hit = true;
          if (s < P.a) {
            if (S.kind !== 'grade' || Math.abs(o - m) > w) s = P.a - r;
          } else if (s > P.b) {
            if (Math.abs(o - m) > w) s = P.b + r;
          } else if (P.eL && (!P.eR || o < m)) o = a - r;
          else o = b + r;
        }
    if (y < -0.9) {
      const a = L.L(s) + r + 0.04,
        b = L.E(s) - r - 0.04;
      if (o < a) {
        o = a;
        hit = true;
      }
      if (o > b) {
        o = b;
        hit = true;
      }
      if (s > L.end + 12) {
        s = L.end + 12;
        hit = true;
      } /* no farther into the tunnel on foot */
    }
    if (s < railStart(k) + r && y < STN[k === 'W' ? 0 : 3].y - RSTEP) {
      s = railStart(k) + r;
      hit = true;
    }
  }
  if (hit) {
    const a = L.at(q.s, q.o, _rp),
      ds = s - q.s,
      dd = o - q.o;
    p.x += a.dx * ds - a.dz * dd;
    p.z += a.dz * ds + a.dx * dd;
    q.s = s;
    q.o = o;
  }
  return hit;
}
{
  const po = pushOut;
  pushOut = function (p, r) {
    if (RLOW) {
      const k = RLOW;
      RLOW = 0;
      p.y -= k;
      const h = pushOut(p, r);
      p.y += k;
      RLOW = k;
      return h;
    }
    if (p.y < -20 && RAIL.M) {
      const q = metroAt(p.x, p.z, 0, _g2);
      return q.L ? railPush(p, r, q) : false;
    }
    if (!RAIL.near.at(p.x, p.z)) return po(p, r);
    const q = railAt(p.x, p.z, 34, _g2);
    if (!q.L) return po(p, r);
    const h = p.y > -1.2 ? po(p, r) : false;
    if (h) railAt(p.x, p.z, 34, q);
    return q.L ? railPush(p, r, q) || h : h;
  };
}
/* ---------- below the level of the sea ----------
   anything lower than a metre counts as water in the walking code, the camera and the diving mask. In the cuttings there is none: the first two are shown the place RUP metres higher */
const RUP = 30,
  _g3 = { L: null, s: 0, o: 0 },
  inCut = (x, y, z, q = _g3) => (y < -0.5 && y > -9.5 && RAIL.near.at(x, z) && railAt(x, z, 1.5, q).L && q.L.y(q.s) < -0.4 ? q : null);
{
  const f = seaY;
  seaY = function (x, z) {
    if (!RAIL.near.at(x, z)) return f(x, z);
    const q = railAt(x, z, 36, _g3),
      L = q.L;
    /* as far into the tunnel as the floor above reaches */ return L && L.y(q.s) < -0.4 && q.o > L.L(q.s) - 1.5 && q.o < L.E(q.s) + 1.5
      ? -60
      : f(x, z);
  };
}
/* the walking and camera code itself is wrapped in 16e_ride.js, after the file that replaces it */
/* the simple tracks and trains of the first version are gone */
buildTrains = function () {};
updateTrains = function () {};
/* streets, cars and the camera know the walls as ordinary solids */
function railSolids() {
  for (const k in RAIL.L) {
    const L = RAIL.L[k];
    for (const sd of [-1, 1])
      for (const R of wallRuns(k, sd, 0, L.end))
        for (let i = 0; i < R.length - 1; i++) {
          const a = R[i],
            b = R[i + 1],
            F = sd < 0 ? s => L.L(s) - 0.18 : s => L.E(s) + 0.18,
            A = L.at(a, F(a), {}),
            B = L.at(b, F(b), {});
          addSolid(
            (A.x + B.x) / 2,
            (A.z + B.z) / 2,
            0.19,
            hyp(A.x - B.x, A.z - B.z) / 2 + 0.02,
            Math.atan2(B.x - A.x, B.z - A.z),
            WALLT + 1.3,
          );
        }
    for (const c of L.cover)
      for (const s of c[1] >= L.len - 1 ? [c[0]] : c) {
        const A = L.at(s, L.L(s) - 1.6, {}),
          B = L.at(s, L.E(s) + 1.6, {});
        if (RAIL.noface(k, s)) continue;
        addSolid((A.x + B.x) / 2, (A.z + B.z) / 2, hyp(A.x - B.x, A.z - B.z) / 2, 0.18, Math.atan2(-(B.z - A.z), B.x - A.x), CURB + 2.3);
      }
  }
  /* outer edges of halls and steps, against cars */ for (const S of STN)
    if (S.kind === 'term')
      for (const [sd, e, a, b] of S.edges.concat(
        S.steps.map(q => [q[0], q[1] + q[0] * 2.7, q[2] - 0.15, q[2] + 0.15]),
        S.steps.map(q => [q[0], q[1] + q[0] * 2.7, q[3] - 0.15, q[3] + 0.15]),
      )) {
        const A = S.L.at(a, e, {}),
          B = S.L.at(b, e, {});
        addSolid((A.x + B.x) / 2, (A.z + B.z) / 2, 0.14, hyp(A.x - B.x, A.z - B.z) / 2, Math.atan2(B.x - A.x, B.z - A.z), CURB + 0.75);
      }
}
/* ---------- drawn round the player ----------
   base: 240 m of bed, bridges and the simple version of rails, walls and wires (one draw; the simple version of a stretch is blanked out of the index while the fine one stands there)
   near: 40 m of everything properly modelled · fine: rail clips, stones and weeds of the same 40 m · shell / far: a station's floors, roofs and halls · things: a third of its furniture */
const BASEL = 240,
  RSTR = {
    P: new Map(),
    want: [],
    job: null,
    t: 0,
    ready: false,
    R: {
      base: [520, 700, 900, 1250],
      near: [85, 125, 170, 230],
      fine: [0, 40, 58, 80],
      far: [520, 700, 900, 1250],
      shell: [150, 230, 320, 430],
      things: [80, 120, 165, 220],
    },
  };
function* genBase(k, i) {
  const L = RAIL.L[k],
    a = i * BASEL,
    b = Math.min(L.covered(L.end + 5) ? L.end + 66 : L.end, a + BASEL),
    g = new RailB(20000),
    sw = [];
  const s0 = Math.max(a, RAIL.buf[k]);
  if (b - s0 < 1) return null;
  const cg = new RailB(2000);
  bedPiece(g, k, s0, b);
  g.dim = 1;
  yield 0;
  L.cover.forEach((c, j) => {
    if (c[0] >= a && c[0] < a + BASEL) coverPiece(cg, k, c, j);
  });
  /* the covers throw their shadow on what lies below */ yield 0;
  for (let q = 0; q < BASEL / SEG; q++) {
    const p = Math.max(s0, a + q * SEG),
      e = Math.min(b, a + (q + 1) * SEG),
      n0 = g.ix.n;
    if (e - p > 0.3) {
      g.dim = coverDim(L, (p + e) / 2);
      railsPiece(g, k, p, e, true);
      g.dim = 1;
      wallPiece(g, k, p, Math.min(e, L.end), true);
      mastPiece(g, k, p, e, true);
    }
    sw.push([n0, g.ix.n]);
    yield 0;
  }
  const G = g.geo();
  G.userData.sw = sw;
  G.userData.ix = G.index.array.slice();
  G.index.setUsage(THREE.DynamicDrawUsage);
  return cg.v ? [mkMesh(G, false), mkMesh(cg.geo(), true)] : [mkMesh(G, false)];
}
function* genNear(k, i) {
  const L = RAIL.L[k],
    a = Math.max(RAIL.buf[k], i * SEG),
    b = Math.min(L.end + 66, (i + 1) * SEG),
    g = new RailB(16000),
    f = Q.level ? new RailB(16000) : null;
  if (b - a < 0.5) return null;
  {
    const sh = coverDim(L, a) < 1 || coverDim(L, b) < 1 || coverDim(L, (a + b) / 2) < 1;
    if (!sh) railsPiece(g, k, a, b);
    else
      for (let s = a; s < b - 0.3; s += 8) {
        g.dim = coverDim(L, s + 4);
        railsPiece(g, k, s, Math.min(b, s + 8));
      }
  }
  yield 0;
  for (let s = a; s < b; s += 8) {
    g.dim = coverDim(L, s + 4);
    if (f) f.dim = g.dim;
    sleeperRow(g, k, s, Math.min(b, s + 8), f);
    yield 0;
  }
  g.dim = 1;
  if (f) f.dim = 1;
  if (a < L.end) {
    wallPiece(g, k, a, Math.min(b, L.end));
    yield 0;
  }
  mastPiece(g, k, a, b);
  wirePiece(g, k, a, b);
  yield 0;
  if (L.covered((a + b) / 2)) {
    g.dim = coverDim(L, (a + b) / 2);
    if (f) f.dim = g.dim;
  }
  trackside(g, k, a, b, f);
  g.dim = 1;
  if (f) f.dim = 1;
  yield 0;
  const o = [mkMesh(g.geo(), true)];
  if (f && f.v) {
    yield 0;
    const m = mkMesh(f.geo(), false);
    m.userData.fine = 1;
    o.push(m);
  }
  return o;
}
function* genShell(n, far) {
  const g = yield* stationShell(STN[n], far);
  return [mkMesh(g.geo(), !far, 1)];
}
function* genThings(n, j) {
  const g = yield* stationThings(STN[n], j);
  return g.v ? [mkMesh(g.geo(), true, 1)] : null;
}
function mkMesh(G, cast, mirror) {
  const m = new THREE.Mesh(G, MAT.rail);
  m.castShadow = !!cast;
  m.receiveShadow = true;
  m.matrixAutoUpdate = false;
  if (!mirror) m.layers.set(LAYER_NOREF);
  return m;
}
/* every piece there is, with its middle and reach */
RAIL.pieces = [];
{
  const add = (kind, key, k, s0, s1, gen, o = 0) => {
    const L = RAIL.L[k],
      a = L.at((s0 + s1) / 2, o),
      b = L.at(s0, o, {});
    RAIL.pieces.push({ kind, key, x: a.x, z: a.z, h: hyp(a.x - b.x, a.z - b.z), gen, k, s0, s1 });
  };
  for (const k in RAIL.L) {
    const L = RAIL.L[k],
      E = L.end + 66;
    for (let i = 0; i * BASEL < E; i++) add('base', 'b' + k + i, k, i * BASEL, Math.min(E, (i + 1) * BASEL), () => genBase(k, i));
    for (let i = 0; i * SEG < E; i++) add('near', 'n' + k + i, k, i * SEG, Math.min(E, (i + 1) * SEG), () => genNear(k, i));
  }
  STN.forEach((S, n) => {
    const a = S.conc ? Math.min(S.conc[0], S.s0) : S.s0;
    add('shell', 's' + n, S.k, a, S.s1, () => genShell(n, false));
    add('far', 'f' + n, S.k, a, S.s1, () => genShell(n, true));
    for (let j = 0; j < NLEN; j++)
      add('things', 't' + n + j, S.k, lerp(S.s0, S.s1, j / NLEN), lerp(S.s0, S.s1, (j + 1) / NLEN), () => genThings(n, j));
  });
}
/* blank or bring back the simple version of [s0, s1] in its base piece */
function swapFar(p, near) {
  const b = RSTR.P.get('b' + p.k + Math.floor((p.s0 + 1) / BASEL));
  if (!b || !b.m) return;
  const G = b.m[0].geometry,
    q = G.userData.sw[Math.round((p.s0 % BASEL) / SEG)];
  if (!q) return;
  const A = G.index.array;
  if (near) A.fill(0, q[0], q[1]);
  else A.set(G.userData.ix.subarray(q[0], q[1]), q[0]);
  G.index.addUpdateRange(q[0], q[1] - q[0]);
  G.index.needsUpdate = true;
}
const pieceDist = (p, x, z) => Math.max(0, hyp(p.x - x, p.z - z) - p.h);
function railPut(p, m) {
  for (const q of m || []) {
    scene.add(q);
    q.updateMatrixWorld(true);
  }
  RSTR.P.set(p.key, { p, m });
  if (p.kind === 'near') swapFar(p, true);
  if (p.kind === 'base')
    for (const q of RSTR.P.values())
      if (q.p.kind === 'near' && q.p.k === p.k && q.p.s0 >= p.s0 - 1 && q.p.s0 < p.s0 + BASEL - 1) swapFar(q.p, true);
  RSTR.look = true;
}
function railDrop(key) {
  const c = RSTR.P.get(key);
  if (!c) return;
  for (const q of c.m || []) {
    scene.remove(q);
    q.geometry.dispose();
  }
  RSTR.P.delete(key);
  if (c.p.kind === 'near') swapFar(c.p, false);
  RSTR.look = true;
}
function railStream(x, z, now) {
  const S = RSTR;
  if (!S.ready) return;
  if (now || --S.t < 0) {
    S.t = 9;
    S.want = [];
    for (const p of RAIL.pieces) {
      const r = S.R[p.kind][Q.level],
        d = pieceDist(p, x, z),
        have = S.P.has(p.key);
      if (d < r) {
        if (!have && !(S.job && S.job.p === p)) S.want.push([d + { far: -90, base: -120, shell: -30, near: 0, things: 20 }[p.kind], p]);
      } else if (have && d > r * 1.12 + 25) railDrop(p.key);
    }
    S.want.sort((a, b) => a[0] - b[0]);
  }
  const end = r => {
    railPut(S.job.p, r);
    S.job = null;
  };
  if (now) {
    if (S.job) end(runAll(S.job.g));
    for (const [, p] of S.want) railPut(p, runAll(p.gen()));
    S.want = [];
  } else {
    const t0 = performance.now(),
      ms = Math.min(3, 1 + S.want.length * 0.08);
    do {
      if (!S.job) {
        const w = S.want.shift();
        if (!w) break;
        S.job = { p: w[1], g: w[1].gen() };
      }
      const r = S.job.g.next();
      if (r.done) end(r.value);
    } while (performance.now() - t0 < ms);
  }
  if (S.look || (S.lt = (S.lt || 0) + 1) > 20) {
    S.look = false;
    S.lt = 0;
    for (const { p, m } of S.P.values()) {
      if (!m) continue;
      const d = pieceDist(p, x, z);
      if (p.kind === 'near') {
        m[0].castShadow = d < 95;
        if (m[1]) m[1].visible = d < S.R.fine[Q.level];
      } else if (p.kind === 'far') m[0].visible = !S.P.has('s' + p.key.slice(1));
      else if (p.kind !== 'base') m[0].castShadow = d < 95;
    }
  }
}
/* the sea lies under the whole city as one sheet; where the railway is lower than the sea it has to be cut away */
function cutSea() {
  const W = 512,
    H = 768,
    x0 = -1250,
    z0 = -3100,
    sx = 2900 / W,
    sz = 2500 / H,
    d = new Uint8Array(W * H),
    q = {};
  for (const k in RAIL.L) {
    const L = RAIL.L[k];
    for (let s = 0; s < L.end + 90; s += 2) {
      if (L.y(s) > -1.2) continue;
      for (let o = L.L(s) - 3; o <= L.E(s) + 3; o += 2) {
        const p = L.at(s, o, q),
          i = Math.floor((p.x - x0) / sx),
          j = Math.floor((p.z - z0) / sz);
        if (i >= 0 && j >= 0 && i < W && j < H) d[j * W + i] = 255;
      }
    }
  }
  const t = (RAIL.seaCut = new THREE.DataTexture(d, W, H, THREE.RedFormat));
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  const m = seaMesh && seaMesh.material;
  if (!m || !m.fragmentShader || m.userData.rail) return;
  m.userData.rail = 1;
  m.uniforms.uRailCut = { value: t };
  if (m.fragmentShader.includes('vWPos')) {
    m.fragmentShader = m.fragmentShader.replace(
      /void\s+main\s*\(\s*\)\s*\{/,
      z => `uniform sampler2D uRailCut;\n${z} if(texture2D(uRailCut,(vWPos.xz-vec2(${x0}.,${z0}.))/vec2(2900.,2500.)).r>.5) discard;`,
    );
    m.needsUpdate = true;
  }
}
HOOK.load.push(async () => {
  const S = Q.level ? 512 : 256,
    T = makeRailTex(S);
  RTX.a.value = T.a;
  RTX.n.value = T.n;
  T.raw = null;
  await new Promise(r => setTimeout(r, 0));
  RTX.atl.value = makeRailAtlas();
  makeLed();
  MAT.rail = railMat('rail');
  railSolids();
  cutSea();
  RSTR.ready = true;
});
HOOK.draw.push(() => {
  railStream(camera.position.x, camera.position.z);
});
{
  const f = populateReset;
  populateReset = function () {
    f();
    railStream(PL.x, PL.z, true);
  };
}
/* ---------- the boards: one small canvas, amber on black, for the station the player is at ---------- */
const LED = { c: null, g: null, S: null, t: 0, key: '' };
function makeLed() {
  const c = (LED.c = cv(1024, 1024)),
    g = (LED.g = c.getContext('2d'));
  g.fillStyle = '#050505';
  g.fillRect(0, 0, 1024, 1024);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  RTX.led.value = t;
  paintLed([], '', '');
}
/* rows: [{ dest: [mr, hi, en], mode, min, cars }] per platform; the same place shows Marathi, Hindi and English in turn */
function paintLed(rows, clock, ticker, run = ['', '']) {
  const g = LED.g;
  if (!g) return;
  const F = (w, s, f) => `${w} ${s}px "${f}", "Nirmala UI", "Kohinoor Devanagari", sans-serif`,
    L = Math.floor(LED.t / 3) % 3;
  g.fillStyle = '#060504';
  g.fillRect(0, 0, 1024, 1024);
  g.textBaseline = 'middle';
  const put = (t, x, y, w, s, wt, f, c, al = 'left') => {
    g.font = F(wt, s, f);
    const m = g.measureText(t).width;
    if (m > w) g.font = F(wt, (s * w) / m, f);
    g.fillStyle = c;
    g.textAlign = al;
    g.fillText(t, x, y);
  };
  for (let i = 0; i < 6; i++) {
    const y = i * 84,
      r = rows[i];
    g.fillStyle = '#2a1602';
    g.fillRect(6, y + 6, 84, 72);
    put(String(i + 1), 48, y + 46, 70, 66, 700, 'Khand', '#ffb21a', 'center');
    if (!r) {
      put(['पुढील गाडीची वाट पाहा', 'कृपया प्रतीक्षा करें', 'PLEASE WAIT'][L], 110, y + 45, 880, 46, 700, L < 2 ? 'Baloo 2' : 'Khand', '#c97a10');
      continue;
    }
    put(r.dest[L], 108, y + 45, 470, 62, 700, L < 2 ? 'Baloo 2' : 'Khand', '#ffb21a');
    put(r.mode, 612, y + 45, 60, 60, 700, 'Khand', r.mode === 'F' ? '#ff5a30' : '#6fe06a', 'center');
    put(String(r.cars), 690, y + 45, 60, 54, 700, 'Khand', '#ffb21a', 'center');
    put(r.min, 1014, y + 45, 280, 56, 700, 'Khand', r.min.length > 7 ? '#ff5a30' : '#ffd86a', 'right');
  }
  put(clock, 128, 554, 236, 92, 700, 'Khand', '#ff4a24', 'center');
  put(ticker, 270, 554, 744, 54, 700, 'Baloo 2', '#ffb21a');
  /* where trains go, on their brow; what comes next, inside */ RDEST.forEach((d, i) =>
    put(d[L], (i & 1) * 512 + 256, LEDB.y + (i >> 1) * LEDB.h + 35, 480, 56, 700, L < 2 ? 'Baloo 2' : 'Khand', '#ffb21a', 'center'),
  );
  run.forEach((t, i) => put(t, 384, LEDB.y2 + i * LEDB.h + 35, 740, 50, 700, L < 2 ? 'Baloo 2' : 'Khand', '#ffb21a', 'center'));
  /* the dots of the display */ g.globalAlpha = 0.34;
  g.fillStyle = '#000';
  for (let y = 0; y < 1024; y += 4) g.fillRect(0, y, 1024, 1);
  for (let x = 0; x < 1024; x += 4) g.fillRect(x, 0, 1, 1024);
  g.globalAlpha = 1;
  RTX.led.value.needsUpdate = true;
}
