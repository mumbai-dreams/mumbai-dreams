/* ============================================================
   01c  GOODS AND STREET LAYERS of the kit array: plastic, carton, sawn timber, fruit, chipped paint, zinc, rubber, leather, clay,
        glaze, packets, rope, bamboo, jars, brass, coir, flowers, grain, cable, stencilled plates. All made here, no files.
        All brand names are ordinary words (chivda, tea, soap), not real companies.
   ============================================================ */
/* one canvas drawing read back once: lettering and packets only */
const inkOf = (S, draw) => {
  const c = cv(S, S),
    g = c.getContext('2d', { willReadFrequently: true });
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  draw(g);
  return g.getImageData(0, 0, S, S).data;
};
const fitText = (g, t, x, y, w, size, wt, fam, col) => {
  const F = s => `${wt} ${s}px "${fam}", "Nirmala UI", "Kohinoor Devanagari", sans-serif`;
  g.font = F(size);
  const m = g.measureText(t).width;
  if (m > w) g.font = F((size * w) / m);
  g.fillStyle = col;
  g.fillText(t, x, y);
};
/* what runs down from a patch: each column keeps the last value and lets it fade */
function runs(S, m, fade) {
  const o = Float32Array.from(m);
  for (let q = 0; q < 2; q++)
    for (let y = 0; y < S; y++) {
      const a = y * S,
        b = ((y + S - 1) % S) * S;
      for (let x = 0; x < S; x++) {
        const v = o[b + x] * fade[x];
        if (v > o[a + x]) o[a + x] = v;
      }
    }
  return o;
}

function kitGoods({ S, layer, setc, own, n1, n2, n3, n5, st, wh }) {
  const H = S >> 1,
    fr = x => x - Math.floor(x),
    line = (x, c, w) => 1 - smooth(w * 0.5, w * 0.5 + 0.004, Math.abs(x - c)),
    RR = RNG(8101),
    fade = Float32Array.from({ length: S }, () => 0.9 + 0.085 * RR()),
    cr2 = billow(S, 3, 4, 5, 733, 0.5);
  /* noise that repeats every half tile, for the picture sheets of 2 x 2 */
  const h1 = fbm(H, 4, 4, 5, 811),
    h2 = fbm(H, 18, 18, 3, 821, 0.6),
    hs = fbm(H, 26, 2, 4, 829, 0.6),
    hx = fbm(H, 2, 30, 3, 839, 0.6),
    hc = voro(H, 40, 40, 841),
    hq = (x, y) => (y % H) * H + (x % H);
  /* moulded plastic: scuffs, a bleached bloom, dirt in the low places */
  {
    const sc = scratches(S, 130, 8, 80, 851),
      sc2 = scratches(S, 26, 60, 260, 853);
    layer(K.plastic, 2.5, (u, v, i, o) => {
      const s = Math.max(sc[i], sc2[i] * 0.8),
        bl = smooth(0.45, 0.95, n1[i]),
        d = smooth(0.55, 0.95, n5[i] * 0.6 + n3[i] * 0.4);
      setc(o, 1, 1, 1, 0.9 + 0.08 * n2[i] - 0.06 * d);
      own(o, 0.93, 0.93, 0.9, bl * 0.06 + s * 0.16);
      own(o, 0.3, 0.26, 0.2, d * 0.26);
      o[3] = 0.5 + n2[i] * 0.1 - s * 0.06 + n3[i] * 0.03;
      o[4] = 0.34 + 0.16 * n2[i] + s * 0.25 + d * 0.25;
    });
  }
  /* cardboard. Four faces: printed side, label side, taped top, stained side */
  {
    const P = inkOf(S, g => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, S, S);
      const k = S / 512;
      g.save();
      g.scale(k, k);
      const up = (x, y, s) => {
          g.fillStyle = '#1c1a18';
          g.beginPath();
          g.moveTo(x, y - s);
          g.lineTo(x + s * 0.55, y - s * 0.3);
          g.lineTo(x + s * 0.22, y - s * 0.3);
          g.lineTo(x + s * 0.22, y + s * 0.7);
          g.lineTo(x - s * 0.22, y + s * 0.7);
          g.lineTo(x - s * 0.22, y - s * 0.3);
          g.lineTo(x - s * 0.55, y - s * 0.3);
          g.fill();
          g.fillRect(x - s * 0.6, y + s * 0.82, s * 1.2, s * 0.14);
        },
        glass = (x, y, s) => {
          g.fillStyle = '#1c1a18';
          g.beginPath();
          g.moveTo(x - s * 0.45, y - s);
          g.lineTo(x + s * 0.45, y - s);
          g.quadraticCurveTo(x + s * 0.4, y, x + s * 0.08, y + s * 0.08);
          g.lineTo(x + s * 0.08, y + s * 0.7);
          g.lineTo(x + s * 0.4, y + s * 0.86);
          g.lineTo(x - s * 0.4, y + s * 0.86);
          g.lineTo(x - s * 0.08, y + s * 0.7);
          g.lineTo(x - s * 0.08, y + s * 0.08);
          g.quadraticCurveTo(x - s * 0.4, y, x - s * 0.45, y - s);
          g.fill();
        };
      g.fillStyle = '#a3281c';
      g.fillRect(16, 26, 224, 5);
      g.fillRect(16, 130, 224, 5);
      fitText(g, 'कोकण माल', 128, 62, 214, 60, 400, 'Yatra One', '#a3281c');
      fitText(g, 'KOKAN PRODUCE', 128, 110, 208, 34, 700, 'Khand', '#1c1a18');
      up(52, 184, 30);
      up(92, 184, 30);
      glass(146, 182, 30);
      fitText(g, '12 KG', 204, 172, 60, 30, 700, 'Khand', '#1c1a18');
      fitText(g, 'NET WT', 204, 200, 60, 18, 700, 'Khand', '#1c1a18');
      g.fillStyle = '#fefefa';
      g.fillRect(286, 40, 132, 92);
      g.fillStyle = '#1c1a18';
      const R = RNG(33);
      for (let x = 296; x < 404;) {
        const w = R.r(1, 4);
        g.fillRect(x, 92, w, 30);
        x += w + R.r(1.5, 4);
      }
      g.fillRect(296, 52, 80, 5);
      g.fillRect(296, 64, 104, 4);
      g.fillRect(296, 74, 62, 4);
      fitText(g, 'नाजूक काच', 440, 172, 120, 34, 700, 'Baloo 2', '#a3281c');
      fitText(g, 'HANDLE WITH CARE', 340, 212, 150, 24, 700, 'Khand', '#1c1a18');
      glass(456, 90, 32);
      g.restore();
    });
    const fl = fbm(S, 3, S / 4, 3, 861, 0.6);
    layer(K.carton, 5, (u, v, i, o) => {
      const x = u * 2,
        y = v * 2,
        cx = Math.floor(x),
        cy = Math.floor(y),
        fx = x - cx,
        fy = y - cy,
        flu = 0.5 + 0.5 * Math.sin(u * TAU * 56),
        edge = Math.min(fx, 1 - fx, fy, 1 - fy),
        scf = (1 - smooth(0, 0.05, edge + (n3[i] - 0.5) * 0.05)) * 0.5,
        p = i * 4;
      setc(o, 0.76, 0.585, 0.4, (0.86 + 0.1 * n1[i] + 0.06 * fl[i] + 0.025 * flu) * (1 - 0.1 * (1 - smooth(0, 0.02, edge))));
      let h = 0.5 + flu * 0.07 + n2[i] * 0.08,
        r = 0.86;
      const ink = 1 - P[p + 1] / 255,
        wear = smooth(0.18, 0.42, n3[i]) * (0.8 + 0.2 * wh[i]);
      if (cy === 0) {
        if (cx === 1 && fx > 0.117 && fx < 0.633 && fy > 0.156 && fy < 0.516) {
          setc(o, P[p] / 255, P[p + 1] / 255, P[p + 2] / 255, 0.92);
          h += 0.1;
          r = 0.6;
        } else if (ink > 0.15 || P[p] < 230) {
          const w = Math.max(ink, 1 - P[p] / 255) * wear * 0.92;
          o[0] = lerp(o[0], (P[p] / 255) * 0.8, w);
          o[1] = lerp(o[1], (P[p + 1] / 255) * 0.8, w);
          o[2] = lerp(o[2], (P[p + 2] / 255) * 0.8, w);
        }
      } else if (cx === 0) {
        /* top: two flaps under brown tape */ const gap = Math.abs(fy - 0.5),
          tp = 1 - smooth(0.085, 0.09, gap + (n2[i] - 0.5) * 0.008);
        if (gap < 0.008 && !tp) h -= 0.3;
        if (tp > 0.5) {
          const cz = 0.5 + 0.5 * Math.sin(n1[i] * 40);
          setc(o, 0.6, 0.42, 0.23, 0.9 + 0.1 * n2[i] + 0.06 * cz);
          r = 0.28 + 0.2 * cz * n3[i];
          h += 0.16 - (gap < 0.006 ? 0.12 : 0) + cz * 0.03;
        }
      } else {
        const t = smooth(0.02, 0, Math.abs(n5[i] - 0.52)) * 0.5,
          wet = smooth(0.52, 0.56, n5[i]);
        setc(o, 0.74, 0.565, 0.385, (0.88 + 0.1 * n1[i] + 0.03 * flu) * (1 - 0.16 * wet) * (1 - 0.22 * t));
        if (fx > 0.3 && fx < 0.7 && fy > 0.2 && fy < 0.32) {
          const q = hyp(Math.max(0, Math.abs(fx - 0.5) - 0.14) * 1, fy - 0.26) < 0.045;
          if (q) {
            setc(o, 0.1, 0.075, 0.05, 1);
            h -= 0.5;
          }
        }
      }
      if (scf > 0.02) {
        o[0] = lerp(o[0], 0.8, scf * 0.5);
        o[1] = lerp(o[1], 0.68, scf * 0.5);
        o[2] = lerp(o[2], 0.53, scf * 0.5);
      }
      o[3] = h;
      o[4] = r;
      o[5] = 0;
      o[6] = 0.9 + 0.1 * smooth(0, 0.03, edge);
    });
  }
  /* rough sawn pale timber: rings, knots, saw marks, splits, grey weather */
  {
    const w1 = fbm(S, 5, 1, 4, 871, 0.5),
      sp = fbm(S, 30, 1, 3, 877, 0.6),
      kn = [
        [0.22, 0.3, 0.05],
        [0.71, 0.68, 0.065],
        [0.46, 0.93, 0.04],
        [0.9, 0.16, 0.035],
      ];
    const kw = new Float32Array(S * S),
      kd = new Float32Array(S * S),
      M = S - 1;
    for (const [a, b, r] of kn) {
      const ex = Math.ceil(r * 2.4 * S),
        ey = Math.ceil(((r * 2.4) / 0.42) * S),
        X = (a * S) | 0,
        Y = (b * S) | 0;
      for (let j = -ey; j <= ey; j++)
        for (let i = -ex; i <= ex; i++) {
          const x = i / S,
            y = (j / S) * 0.42,
            d = Math.sqrt(x * x + y * y) / r;
          if (d > 2.4) continue;
          const k = ((Y + j) & M) * S + ((X + i) & M);
          kw[k] += (i > 0 ? 1 : -1) * 1.6 * Math.exp(-d * d * 0.8);
          if (d < 1) kd[k] = Math.max(kd[k], 1 - smooth(0.55, 1, d));
        }
    }
    layer(K.timber, 5, (u, v, i, o) => {
      const warp = w1[i] * 7.0 + kw[i],
        kk = kd[i];
      const g = fr(u * 16 + warp),
        ring = smooth(0, 0.55, g) * (1 - smooth(0.82, 1, g)),
        sm = 0.5 + 0.5 * Math.sin(v * TAU * 44 + n2[i] * 5),
        split = smooth(0.8, 0.86, sp[i]),
        gy = smooth(0.45, 0.85, n1[i]) * 0.5;
      const k = (0.66 + 0.2 * ring + 0.1 * wh[i] * st[i] + 0.05 * sm) * (1 - split * 0.55) * (1 - kk * 0.4);
      setc(o, 0.84, 0.655, 0.44, k);
      o[0] = lerp(o[0], 0.6 * k * 1.1, gy);
      o[1] = lerp(o[1], 0.56 * k * 1.1, gy);
      o[2] = lerp(o[2], 0.5 * k * 1.1, gy);
      o[3] = 0.5 + ring * 0.12 + sm * 0.07 + n3[i] * 0.08 - split * 0.45 - kk * 0.08;
      o[4] = 0.84 - kk * 0.2;
      o[6] = 1 - split * 0.6;
    });
  }
  /* fruit skins, 2 x 2: citrus | apple / mango | onion. v runs from the stalk (top) to the base */
  layer(K.fruit, 5, (u, v, i, o) => {
    const x = Math.floor(u * S),
      y = Math.floor(v * S),
      j = hq(x, y),
      c = (x >= H ? 1 : 0) + (y >= H ? 2 : 0),
      fu = fr(u * 2),
      fv = fr(v * 2),
      a = h1[j],
      b = h2[j],
      s = hs[j];
    if (c === 0) {
      const p = 1 - smooth(0.0, 0.55, hc.f[j]),
        sc = smooth(0.8, 0.88, a) * 0.4;
      setc(o, 1, 1, 1, 0.86 + 0.12 * a - p * 0.13);
      o[3] = -p * 0.13 + b * 0.05;
      o[4] = 0.4 + 0.14 * p;
      own(o, 0.42, 0.44, 0.14, smooth(0.13, 0.02, fv + (a - 0.5) * 0.1) * 0.55);
      own(o, 0.52, 0.4, 0.24, sc);
      if (fv < 0.028) {
        setc(o, 0.26, 0.24, 0.11, 1);
        o[5] = 1;
        o[3] = 0.15;
      }
    } else if (c === 1) {
      const str = smooth(0.4, 0.72, s * 0.75 + a * 0.35),
        dot = hc.f[j] < 0.16 && hc.id[j] > 0.45 ? 1 : 0;
      setc(o, 1, 1, 1, 0.8 + 0.22 * b);
      own(o, 0.88, 0.72, 0.34, (1 - str) * 0.62 * smooth(0.02, 0.3, fv));
      own(o, 0.9, 0.82, 0.62, dot * 0.5);
      own(o, 0.36, 0.3, 0.12, smooth(0.1, 0.02, fv) * 0.8);
      o[3] = 0.3 - smooth(0.09, 0, fv) * 0.5 + b * 0.02;
      o[4] = 0.22 + 0.1 * a;
    } else if (c === 2) {
      const bl = smooth(0.35, 0.8, a * 0.6 + (1 - fv) * 0.5),
        dot = hc.f[j] < 0.13 && hc.id[j] > 0.3 ? 1 : 0,
        sp = smooth(0.8, 0.86, b) * smooth(0.4, 0.7, a);
      setc(o, 1, 1, 1, 0.84 + 0.14 * a);
      own(o, 0.8, 0.3, 0.12, bl * 0.3);
      own(o, 0.62, 0.58, 0.2, smooth(0.72, 1, fv) * 0.4);
      own(o, 0.28, 0.18, 0.08, sp * 0.8 + dot * 0.25);
      if (fv < 0.025) {
        setc(o, 0.22, 0.15, 0.08, 1);
        o[5] = 1;
      }
      o[3] = 0.3 + b * 0.03 - sp * 0.06;
      o[4] = 0.32 + 0.12 * b;
    } else {
      const vein = Math.abs(fr(fu * 26 + (a - 0.5) * 0.5) - 0.5) * 2,
        flk = smooth(0.58, 0.62, a),
        rt = smooth(0.1, 0.0, fv) + smooth(0.93, 1, fv);
      setc(o, 1, 1, 1, 0.78 + 0.16 * vein * 0.5 + 0.12 * s);
      own(o, 0.86, 0.74, 0.66, flk * 0.45);
      own(o, 0.55, 0.4, 0.22, sat(rt) * 0.85);
      o[3] = vein * 0.1 + flk * 0.16 + b * 0.02;
      o[4] = 0.3 + 0.15 * (1 - flk);
    }
  });
  /* 2 x 2: banana | dry coconut husk / leaf vegetables | fried snacks */
  {
    const lf = stamps(
        H,
        360,
        881,
        52,
        92,
        0.46,
        (p, q) => {
          const w = Math.sqrt(sat(1 - p * p)) * (1 - 0.35 * p);
          return Math.abs(q) < w ? 0.22 + 0.5 * (1 - Math.abs(q) / w) * 0.6 + (Math.abs(q) < 0.06 ? 0.08 : 0) : 0;
        },
        { lift: 1.4 },
      ),
      fz = fbm(H, 60, 3, 3, 883, 0.7),
      fy2 = voro(H, 9, 9, 887);
    layer(K.veg, 6, (u, v, i, o) => {
      const x = Math.floor(u * S),
        y = Math.floor(v * S),
        j = hq(x, y),
        c = (x >= H ? 1 : 0) + (y >= H ? 2 : 0),
        fu = fr(u * 2),
        fv = fr(v * 2),
        a = h1[j],
        b = h2[j];
      if (c === 0) {
        const rib = 1 - smooth(0, 0.07, Math.abs(fr(fu * 5) - 0.5)),
          sp = smooth(0.7, 0.78, b * 0.75 + a * 0.3),
          end = smooth(0.1, 0, fv) + smooth(0.9, 1, fv);
        setc(o, 0.93, 0.74, 0.2, 0.9 + 0.1 * a);
        o[0] = lerp(o[0], 0.62, smooth(0.3, 0, fv) * 0.6);
        o[1] = lerp(o[1], 0.66, smooth(0.3, 0, fv) * 0.5);
        own(o, 0.32, 0.2, 0.08, sat(sp * 0.8 + rib * 0.22 * smooth(0.3, 0.6, hs[j])));
        own(o, 0.16, 0.11, 0.06, sat(end));
        o[5] = Math.max(o[5], 0.0);
        o[3] = rib * 0.16 + b * 0.03;
        o[4] = 0.48;
      } else if (c === 1) {
        const f = fz[j],
          k = 0.45 + 0.75 * f;
        setc(o, 0.56, 0.4, 0.235, k);
        if (hc.id[j] > 0.8) {
          o[0] *= 1.12;
          o[1] *= 1.1;
        }
        o[3] = f * 0.75;
        o[4] = 0.95;
        o[6] = 0.4 + 0.6 * f;
      } else if (c === 2) {
        const h = lf.h[j],
          id = lf.id[j],
          k = h > 0 ? 0.42 + 0.5 * sat(h * 0.62) : 0.16;
        setc(o, lerp(0.3, 0.46, id), lerp(0.5, 0.62, id), lerp(0.15, 0.22, id), k * 1.12);
        o[3] = h * 0.55;
        o[4] = 0.55;
        o[6] = h > 0 ? 0.5 + 0.5 * sat(h * 0.7) : 0.25;
      } else {
        const f = fy2.f[j],
          g = 1 - f,
          dk = smooth(0.45, 0.9, a * 0.6 + b * 0.5);
        setc(o, 0.8, 0.5, 0.17, 0.66 + 0.42 * g);
        o[0] = lerp(o[0], 0.42, dk * 0.75);
        o[1] = lerp(o[1], 0.2, dk * 0.75);
        o[2] = lerp(o[2], 0.06, dk * 0.75);
        o[3] = g * 0.5 + b * 0.3;
        o[4] = 0.36 + 0.3 * b;
        o[6] = 0.55 + 0.45 * g;
      }
    });
  }
  /* painted steel that has had a life: chips to primer and rust, runs below them, scratches, dust */
  {
    const cm = new Float32Array(S * S),
      sc = scratches(S, 70, 30, 220, 891);
    for (let i = 0; i < cm.length; i++) cm[i] = smooth(0.655, 0.665, n2[i] * 0.62 + n3[i] * 0.34 + n5[i] * 0.1);
    const dr = runs(S, cm, fade);
    layer(K.paint, 4, (u, v, i, o) => {
      const m = n2[i] * 0.62 + n3[i] * 0.34 + n5[i] * 0.1,
        chip = cm[i],
        rim = smooth(0.625, 0.645, m) * (1 - chip),
        s = smooth(0.35, 0.7, sc[i]),
        rn = dr[i] * (1 - chip) * (0.35 + 0.65 * st[i]);
      setc(o, 1, 1, 1, 0.86 + 0.1 * n1[i] + 0.05 * n3[i] - 0.07 * smooth(0.4, 0.9, st[i]));
      own(o, 0.42, 0.24, 0.12, rn * 0.62);
      own(o, 0.3, 0.27, 0.22, smooth(0.5, 0.95, n5[i] * 0.7 + st[i] * 0.3) * 0.2);
      own(o, 0.6, 0.56, 0.5, sat(rim * 0.75 + s * 0.55));
      const q = n3[i];
      own(o, lerp(0.46, 0.2, q), lerp(0.23, 0.1, q), lerp(0.1, 0.06, q), chip);
      o[3] = 0.5 - chip * 0.22 + chip * n3[i] * 0.2 - s * 0.05 + n3[i] * 0.03;
      o[4] = lerp(0.4 + 0.12 * n2[i] + rn * 0.3, 0.93, chip);
      o[6] = 1 - rim * 0.15;
    });
  }
  /* hot-dip zinc: spangle, white bloom, scratches */
  {
    const sp = voro(S, 30, 30, 901, 1),
      sc = scratches(S, 180, 14, 150, 903);
    layer(K.galv, 2.5, (u, v, i, o) => {
      const w = smooth(0.55, 0.85, n1[i] * 0.55 + st[i] * 0.45),
        rs = smooth(0.8, 0.88, n2[i]) * smooth(0.4, 0.6, n5[i]);
      setc(o, 0.97, 0.99, 1, 0.74 + 0.09 * sp.id[i] + 0.06 * n3[i] - 0.025 * (1 - smooth(0, 0.08, sp.g[i])));
      own(o, 0.8, 0.8, 0.77, w * 0.45 + sc[i] * 0.2);
      own(o, 0.38, 0.2, 0.1, rs * 0.8);
      o[3] = sp.id[i] * 0.06 + n3[i] * 0.08 - sc[i] * 0.08 + rs * 0.1;
      o[4] = 0.32 + 0.2 * sp.id[i] + 0.35 * w + rs * 0.3;
    });
  }
  layer(K.rubber, 4, (u, v, i, o) => {
    const d = smooth(0.45, 0.9, n1[i] * 0.5 + n3[i] * 0.5),
      cx = 1 - smooth(0, 0.05, cr2[i]);
    setc(o, 1, 1, 1, 0.78 + 0.14 * n2[i] + 0.08 * wh[i]);
    own(o, 0.46, 0.42, 0.36, d * 0.2);
    own(o, 0.1, 0.1, 0.1, cx * 0.3);
    o[3] = n3[i] * 0.22 + wh[i] * 0.1 - cx * 0.15;
    o[4] = 0.74 + 0.2 * d;
  });
  /* leather: pebbled grain, creases, rubbed high spots */
  {
    const c = voro(S, 84, 84, 911),
      cz = billow(S, 4, 5, 3, 917, 0.5);
    layer(K.leather, 5, (u, v, i, o) => {
      const g = smooth(0, 0.3, c.g[i]),
        f = 1 - smooth(0, 0.07, cz[i]),
        w = smooth(0.5, 0.9, n1[i]);
      setc(o, 1, 1, 1, 0.76 + 0.16 * g - 0.2 * f + 0.1 * (n2[i] - 0.5));
      own(o, 0.62, 0.5, 0.38, w * 0.14 * g);
      o[3] = g * 0.13 - f * 0.2 + n3[i] * 0.03;
      o[4] = 0.42 + 0.16 * (1 - g) + 0.12 * w;
      o[6] = 0.6 + 0.4 * g;
    });
  }
  /* fired clay: wheel rings, salt bloom, a damp foot */
  {
    const rg = fbm(S, 3, 44, 4, 921, 0.6);
    layer(K.terra, 4, (u, v, i, o) => {
      const salt = smooth(0.42, 0.95, n2[i] * 0.55 + n5[i] * 0.3 + n3[i] * 0.22),
        k = 0.8 + 0.2 * n1[i] + 0.12 * (rg[i] - 0.5),
        pit = n3[i] > 0.82 ? (n3[i] - 0.82) * 3 : 0;
      setc(o, 0.77, 0.43, 0.275, k - pit * 0.3);
      o[0] = lerp(o[0], 0.84, salt * 0.34);
      o[1] = lerp(o[1], 0.74, salt * 0.34);
      o[2] = lerp(o[2], 0.62, salt * 0.34);
      own(o, 0.22, 0.16, 0.1, smooth(0.62, 0.8, n1[i]) * smooth(0.3, 0.7, n3[i]) * 0.35);
      o[5] = Math.max(o[5], 0.0);
      o[3] = rg[i] * 0.2 + n3[i] * 0.06 - pit * 0.5;
      o[4] = 0.86;
    });
  }
  /* glazed ware: fine crackle, tea stains, a hard shine */
  {
    const c = voro(S, 15, 15, 931);
    layer(K.ceramic, 2, (u, v, i, o) => {
      const k = (1 - smooth(0, 0.026, c.g[i])) * smooth(0.35, 0.7, n5[i]),
        d = smooth(0.6, 0.95, n1[i] * 0.6 + st[i] * 0.4);
      setc(o, 1, 1, 0.99, 0.93 + 0.05 * n2[i]);
      own(o, 0.5, 0.42, 0.32, k * 0.3 + d * 0.2);
      o[3] = n2[i] * 0.05 - k * 0.03;
      o[4] = 0.09 + 0.06 * n2[i] + d * 0.2;
    });
  }
  /* packets, 4 x 4, foil and paper */
  {
    const N4 = [
      ['चिवडा', 'CHIVDA', '#e8b01e', '#b3261e'],
      ['खारी', 'KHARI', '#2d6fb0', '#ffe38a'],
      ['मसाला', 'MASALA', '#b3261e', '#ffd84a'],
      ['चहा', 'TEA', '#0f5b3a', '#fff6d8'],
      ['पापड', 'PAPAD', '#f0e2c0', '#8e1c14'],
      ['साबण', 'SOAP', '#d9518c', '#ffffff'],
      ['फरसाण', 'FARSAN', '#e2571e', '#fff0b8'],
      ['माचिस', 'MATCHES', '#c92a1e', '#ffe9a8'],
      ['नमकीन', 'NAMKEEN', '#6d1b5e', '#ffd84a'],
      ['टोस्ट', 'RUSK', '#f3c63a', '#5a2f1a'],
      ['हळद', 'HALDI', '#efb21a', '#6b1f3f'],
      ['मिरची', 'MIRCHI', '#a51c16', '#ffffff'],
      ['जिरे', 'JEERA', '#8a6a3a', '#fff6d8'],
      ['बिस्किट', 'GLUCO', '#f4e9c8', '#c92a1e'],
      ['मीठ', 'SALT', '#e9eef2', '#12467a'],
      ['गूळ', 'JAGGERY', '#7a4a1e', '#ffe38a'],
    ];
    const P = inkOf(S, g => {
      const k = S / 512;
      g.save();
      g.scale(k, k);
      const R = RNG(941);
      N4.forEach((n, i) => {
        const x = (i & 3) * 128,
          y = (i >> 2) * 128;
        g.fillStyle = n[2];
        g.fillRect(x, y, 128, 128);
        const q = g.createLinearGradient(x, y, x + 60, y + 128);
        q.addColorStop(0, 'rgba(255,255,255,.22)');
        q.addColorStop(1, 'rgba(0,0,0,.22)');
        g.fillStyle = q;
        g.fillRect(x, y, 128, 128);
        g.save();
        g.beginPath();
        g.rect(x, y, 128, 128);
        g.clip();
        g.fillStyle = n[3];
        g.globalAlpha = 0.9;
        if (i % 3 === 0) {
          g.beginPath();
          g.ellipse(x + 64, y + 50, 54, 28, -0.12, 0, TAU);
          g.fill();
        } else if (i % 3 === 1) {
          g.beginPath();
          g.moveTo(x, y + 30);
          g.quadraticCurveTo(x + 64, y + 6, x + 128, y + 34);
          g.lineTo(x + 128, y + 72);
          g.quadraticCurveTo(x + 64, y + 54, x, y + 76);
          g.fill();
        } else g.fillRect(x + 8, y + 24, 112, 50);
        g.globalAlpha = 1;
        fitText(g, n[0], x + 64, y + 48, 96, 42, 400, 'Yatra One', n[2]);
        fitText(g, n[1], x + 64, y + 88, 104, 22, 700, 'Khand', n[3]);
        for (let q2 = 0; q2 < 9; q2++) {
          g.fillStyle = R.p(['#d9a23a', '#c46a24', '#f1d27a', '#8a4a1a']);
          g.beginPath();
          g.ellipse(x + 20 + R() * 90, y + 108 + R() * 12, R.r(4, 9), R.r(3, 6), R() * 3, 0, TAU);
          g.fill();
        }
        g.fillStyle = 'rgba(255,255,255,.55)';
        g.fillRect(x, y, 128, 6);
        g.fillRect(x, y + 122, 128, 6);
        g.restore();
      });
      g.restore();
    });
    const cz = billow(S, 12, 14, 3, 947, 0.55);
    layer(K.packet, 5, (u, v, i, o) => {
      const p = i * 4,
        fy = fr(v * 4),
        seal = fy < 0.045 || fy > 0.955 ? 1 : 0,
        z = 1 - smooth(0, 0.16, cz[i]);
      setc(o, P[p] / 255, P[p + 1] / 255, P[p + 2] / 255, 0.9 + 0.14 * cz[i]);
      own(o, 1, 1, 1, 1 - o[5] > 0 ? z * 0.22 : 0);
      o[5] = 1;
      o[3] = cz[i] * 0.8 + (seal ? 0.3 * (fr(v * 128) < 0.5 ? 1 : 0) : 0);
      o[4] = 0.24 + 0.14 * cz[i];
      o[6] = 0.85 + 0.15 * smooth(0, 0.1, cz[i]);
    });
  }
  /* laid rope: strands crossing at a slant, hairy */
  {
    const f = fbm(S, 64, 64, 2, 951, 0.6);
    layer(K.rope, 7, (u, v, i, o) => {
      const t = fr((u + v) * 8),
        a = Math.sin(t * PI),
        yarn = 0.5 + 0.5 * Math.sin((u * 2.2 - v) * TAU * 20 + f[i] * 2),
        k = (0.34 + 0.66 * Math.sqrt(a)) * (0.78 + 0.16 * yarn + 0.14 * f[i]);
      setc(o, 1, 1, 1, k);
      o[3] = Math.sqrt(a) * 0.9 + yarn * 0.09 + f[i] * 0.12;
      o[4] = 0.92;
      o[6] = 0.35 + 0.65 * a;
    });
  }
  /* bamboo: a node every 30 cm, fibres, dry patches */
  {
    const fb = fbm(S, 90, 2, 3, 961, 0.6);
    layer(K.bamboo, 5, (u, v, i, o) => {
      const q = fr(v * 3 + (n5[i] - 0.5) * 0.02),
        nd = Math.exp(-(((q - 0.5) / 0.018) ** 2)),
        sh = Math.exp(-(((q - 0.535) / 0.012) ** 2)),
        gr = smooth(0.45, 0.9, n1[i]) * 0.55;
      setc(o, 0.8, 0.67, 0.37, 0.76 + 0.22 * fb[i] + 0.1 * (n2[i] - 0.5) - sh * 0.45 + nd * 0.05);
      o[0] = lerp(o[0], 0.5, gr);
      o[1] = lerp(o[1], 0.56, gr);
      o[2] = lerp(o[2], 0.25, gr);
      own(o, 0.3, 0.22, 0.12, smooth(0.66, 0.8, n2[i] * 0.7 + n3[i] * 0.3) * 0.45);
      o[5] = 0;
      o[3] = nd * 0.55 - sh * 0.35 + fb[i] * 0.08;
      o[4] = 0.46 + 0.2 * n2[i];
      o[6] = 1 - sh * 0.4;
    });
  }
  /* glass jars and tumblers, 4 x 2, seen filled: biscuits | toffee | farsan | khari / boiled sweets | pickle | peanuts | cutting chai */
  {
    const P = inkOf(S, g => {
      const k = S / 512;
      g.save();
      g.scale(k, k);
      const R = RNG(971),
        cell = (i, bg, f) => {
          const x = (i & 3) * 128,
            y = (i >> 2) * 256;
          g.save();
          g.beginPath();
          g.rect(x, y, 128, 256);
          g.clip();
          g.translate(x, y);
          g.fillStyle = bg;
          g.fillRect(0, 0, 128, 256);
          f();
          g.restore();
        },
        ball = (x, y, r, c, hi = 0.5) => {
          for (const o of [-128, 0, 128]) {
            if (x + o < -r || x + o > 128 + r) continue;
            const q = g.createRadialGradient(x + o - r * 0.3, y - r * 0.35, r * 0.1, x + o, y, r);
            q.addColorStop(0, `rgba(255,250,235,${hi})`);
            q.addColorStop(0.35, c);
            q.addColorStop(1, 'rgba(30,14,6,.75)');
            g.fillStyle = c;
            g.beginPath();
            g.arc(x + o, y, r, 0, TAU);
            g.fill();
            g.fillStyle = q;
            g.beginPath();
            g.arc(x + o, y, r, 0, TAU);
            g.fill();
          }
        };
      cell(0, '#3a2414', () => {
        for (let c = 0; c < 4; c++)
          for (let y = 30; y < 256; y += 8) {
            const o = R.r(-2, 2);
            g.fillStyle = R.p(['#c98f4a', '#d39c56', '#bd803c']);
            g.fillRect(c * 32 + 2 + o, y, 29, 6.5);
            g.fillStyle = 'rgba(255,235,190,.35)';
            g.fillRect(c * 32 + 6 + o, y, 18, 2);
          }
      });
      cell(1, '#2a1a14', () => {
        for (let q = 0; q < 210; q++) {
          const x = R() * 128,
            y = 34 + R() * 222,
            c = R.p(['#c8342c', '#e0a82a', '#3f8a4c', '#e8e2d0', '#d86a2a', '#7a3a8a']);
          g.save();
          g.translate(x, y);
          g.rotate(R() * 6);
          g.fillStyle = c;
          g.fillRect(-8, -5, 16, 10);
          g.fillStyle = 'rgba(255,255,255,.45)';
          g.fillRect(-6, -4, 11, 2.5);
          g.fillStyle = 'rgba(0,0,0,.3)';
          g.fillRect(-8, 3, 16, 2);
          g.beginPath();
          g.fillStyle = c;
          g.moveTo(-8, 0);
          g.lineTo(-14, -5);
          g.lineTo(-14, 5);
          g.moveTo(8, 0);
          g.lineTo(14, -5);
          g.lineTo(14, 5);
          g.fill();
          g.restore();
        }
      });
      cell(2, '#7a4a14', () => {
        for (let q = 0; q < 900; q++) {
          g.strokeStyle = R.p(['#e0a53a', '#c98524', '#f0c766', '#a8661c', '#7d9a3a']);
          g.lineWidth = R.r(1.4, 3);
          const x = R() * 128,
            y = 32 + R() * 224,
            a = R() * 6;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 6);
          g.stroke();
        }
      });
      cell(3, '#4a2c14', () => {
        for (let q = 0; q < 95; q++) {
          const x = R() * 128,
            y = 36 + R() * 220;
          g.save();
          g.translate(x, y);
          g.rotate(R.r(-0.5, 0.5));
          for (let l = 0; l < 5; l++) {
            g.fillStyle = ['#e2b56a', '#c88f44', '#efcd8a', '#bb7d34', '#dba95a'][l];
            g.fillRect(-13, -9 + l * 3.6, 26, 3.8);
          }
          g.restore();
        }
      });
      cell(4, '#3a1a18', () => {
        for (let q = 0; q < 190; q++)
          ball(R() * 128, 36 + R() * 220, R.r(6.5, 8.5), R.p(['#d2322a', '#e88a22', '#4c9a3a', '#e6c22e', '#c22a6a']), 0.75);
      });
      cell(5, '#4a1206', () => {
        for (let q = 0; q < 170; q++)
          ball(R() * 128, 30 + R() * 226, R.r(6, 13), R.p(['#9a2a0c', '#b8480f', '#7c1c08', '#c7741c', '#5f7a1c']), 0.35);
      });
      cell(6, '#5a3216', () => {
        for (let q = 0; q < 330; q++) {
          const x = R() * 128,
            y = 34 + R() * 222;
          g.save();
          g.translate(x, y);
          g.rotate(R() * 6);
          g.fillStyle = R.p(['#c07a44', '#a9602f', '#d79a62', '#8a4a24']);
          g.beginPath();
          g.ellipse(0, 0, 8, 5, 0, 0, TAU);
          g.fill();
          g.fillStyle = 'rgba(255,235,205,.4)';
          g.beginPath();
          g.ellipse(-2, -1.6, 4, 1.5, 0, 0, TAU);
          g.fill();
          g.restore();
        }
      });
      cell(7, '#e6e8e2', () => {
        const q = g.createLinearGradient(0, 60, 0, 236);
        q.addColorStop(0, '#f0c898');
        q.addColorStop(0.07, '#d99252');
        q.addColorStop(1, '#b26a30');
        g.fillStyle = q;
        g.fillRect(0, 62, 128, 176);
        g.fillStyle = '#efe0c8';
        g.fillRect(0, 58, 128, 7);
        g.fillStyle = 'rgba(235,240,240,.85)';
        g.fillRect(0, 238, 128, 18);
      });
      g.restore();
    });
    layer(K.jar, 2, (u, v, i, o) => {
      const p = i * 4,
        x = u * 4,
        fx = fr(x),
        tea = x >= 3 && v >= 0.5,
        fy = fr(v * 2),
        rib = tea ? Math.abs(fr(fx * 8) - 0.5) * 2 : 0,
        gl = Math.max(line(fx, 0.22, 0.05), line(fx, 0.7, 0.03) * 0.7) * smooth(0.04, 0.1, fy) * (1 - smooth(0.9, 0.97, fy));
      setc(o, P[p] / 255, P[p + 1] / 255, P[p + 2] / 255, 0.86 + (tea ? 0.16 * (rib - 0.5) : 0));
      o[0] = lerp(o[0], 0.93, gl * 0.42);
      o[1] = lerp(o[1], 0.95, gl * 0.42);
      o[2] = lerp(o[2], 0.95, gl * 0.42);
      if (!tea && fy < 0.11) setc(o, 0.45, 0.47, 0.46, 0.8 + 0.3 * n3[i]);
      o[5] = 1;
      o[3] = rib * 0.5 + n1[i] * 0.12;
      o[4] = 0.05 + 0.06 * n2[i];
    });
  }
  /* beaten brass, copper, steel vessels: hammer marks, tarnish, polish lines. The tint names the metal */
  {
    const c = voro(S, 15, 15, 981),
      sc = scratches(S, 240, 10, 90, 983);
    layer(K.brass, 3, (u, v, i, o) => {
      const d = sat(1 - c.f[i] * 1.5),
        t = smooth(0.45, 0.9, n1[i] * 0.6 + n3[i] * 0.35);
      setc(o, 1, 1, 1, 0.95 - 0.36 * t + 0.06 * n2[i]);
      o[1] *= 1 - t * 0.05;
      o[2] *= 1 - t * 0.12;
      o[3] = -d * d * 0.55 + n3[i] * 0.02 - sc[i] * 0.05;
      o[4] = 0.17 + 0.32 * t + 0.15 * sc[i];
    });
  }
  /* coconut fibre: brooms, brushes, coir */
  {
    const a = fbm(S, 110, 3, 3, 991, 0.7),
      b = scratches(S, 520, 40, 200, 993, R => PI / 2 + R.r(-0.22, 0.22));
    layer(K.coir, 8, (u, v, i, o) => {
      const f = Math.max(a[i], b[i]),
        k = 0.3 + 0.85 * f * (0.8 + 0.2 * n3[i]);
      setc(o, 0.66, 0.47, 0.28, k);
      o[3] = f * 0.9;
      o[4] = 0.93;
      o[6] = 0.3 + 0.7 * smooth(0.2, 0.7, f);
    });
  }
  /* packed marigold heads: every petal takes the tint */
  {
    const p = stamps(
      S,
      860,
      1001,
      27,
      42,
      0.64,
      (p, q) => {
        const r = p * p + q * q;
        return r < 1 && p > -0.8 + 0.12 * Math.sin(q * 9) ? 0.25 + 0.55 * sat(0.5 + p * 0.5) * (1 - q * q * 0.7) : 0;
      },
      { lift: 0.9 },
    );
    layer(K.flower, 8, (u, v, i, o) => {
      const h = p.h[i];
      setc(o, 1, 1, 1, h > 0 ? (0.46 + 0.46 * sat(h * 0.75)) * (0.88 + 0.24 * p.id[i]) : 0.24);
      o[3] = h * 0.8;
      o[4] = 0.72;
      o[6] = h > 0 ? 0.4 + 0.6 * sat(h * 0.8) : 0.2;
    });
  }
  /* rice, dal, chilli flakes, spice: small grains lying every way */
  {
    const p = stamps(
      S,
      5200,
      1011,
      9,
      13,
      0.5,
      (p, q) => {
        const r = 1 - p * p - q * q;
        return r > 0 ? 0.15 + Math.sqrt(r) * 0.8 : 0;
      },
      { lift: 0.5 },
    );
    layer(K.grain, 7, (u, v, i, o) => {
      const h = p.h[i];
      setc(o, 1, 1, 1, h > 0 ? (0.56 + 0.4 * sat(h)) * (0.8 + 0.34 * p.id[i]) : 0.34);
      o[3] = h * 0.6;
      o[4] = 0.72;
      o[6] = h > 0 ? 0.4 + 0.6 * sat(h) : 0.2;
    });
  }
  /* a bundle of cables taped together */
  layer(K.cable, 8, (u, v, i, o) => {
    const x = u * 24 + 1.1 * Math.sin(v * TAU) + (n5[i] - 0.5) * 1.6,
      id = ((Math.floor(x) % 24) + 24) % 24,
      f = (x - Math.floor(x)) * 2 - 1,
      h = Math.sqrt(sat(1 - f * f)),
      y = fr(v + 0.04 * Math.sin(u * TAU)),
      tie = line(y, 0.22, 0.022),
      tape = smooth(0.6, 0.604, y) * (1 - smooth(0.7, 0.704, y)),
      r = hash(id * 7 + 3);
    setc(o, 0.16, 0.16, 0.165, (0.5 + 0.6 * h) * (0.7 + 0.7 * r) + 0.08 * n3[i]);
    if (id % 9 === 2) {
      o[0] *= 1.9;
      o[1] *= 1.75;
      o[2] *= 1.5;
    }
    if (id % 11 === 4) {
      o[0] *= 1.6;
      o[1] *= 0.9;
      o[2] *= 0.9;
    }
    if (id % 13 === 7) o[2] *= 1.35;
    o[3] = h * 0.42;
    o[4] = 0.62;
    o[6] = 0.3 + 0.7 * h;
    if (tape > 0.5) {
      setc(o, 0.11, 0.11, 0.115, 0.9 + 0.3 * n3[i]);
      o[3] = 0.44 + 0.05 * fr(v * 50 + u);
      o[4] = 0.38;
      o[6] = 1;
    }
    if (tie > 0.5) {
      setc(o, 0.74, 0.73, 0.68, 1);
      o[3] = 0.56;
      o[4] = 0.5;
      o[6] = 1;
    }
  });
  /* stencilled plates: police panel | lower panel / two sack prints | stall plate, price cards */
  {
    const P = inkOf(S, g => {
      const k = S / 512;
      g.save();
      g.scale(k, k);
      g.clearRect(0, 0, 512, 512);
      const cut = (x, y, w, h) => {
        /* the bridges that hold a stencil together */ g.globalCompositeOperation = 'destination-out';
        for (let q = x; q < x + w; q += 21) g.fillRect(q, y, 2.2, h);
        g.globalCompositeOperation = 'source-over';
      };
      fitText(g, 'POLICE', 150, 68, 250, 82, 700, 'Khand', '#1b49a0');
      cut(20, 24, 250, 84);
      fitText(g, 'पोलीस', 384, 64, 210, 74, 700, 'Baloo 2', '#1b49a0');
      fitText(g, 'मुंबई पोलीस', 150, 192, 260, 62, 700, 'Baloo 2', '#1b49a0');
      fitText(g, 'रस्ता बंद', 400, 192, 190, 58, 700, 'Baloo 2', '#b3261e');
      fitText(g, 'तांदूळ', 128, 296, 200, 56, 700, 'Baloo 2', '#1f3f7a');
      fitText(g, 'RICE  50 KG', 128, 346, 210, 40, 700, 'Khand', '#1f3f7a');
      g.strokeStyle = '#1f3f7a';
      g.lineWidth = 5;
      g.strokeRect(14, 264, 228, 112);
      fitText(g, 'डाळ', 384, 296, 160, 58, 700, 'Baloo 2', '#a3281c');
      fitText(g, 'TOOR DAL  30 KG', 384, 346, 210, 40, 700, 'Khand', '#a3281c');
      g.beginPath();
      g.strokeStyle = '#a3281c';
      g.arc(384, 320, 54, 0, TAU);
      g.lineWidth = 0;
      fitText(g, 'चहा', 64, 440, 100, 66, 400, 'Yatra One', '#ffe38a');
      fitText(g, 'CUTTING ₹10', 64, 488, 106, 26, 700, 'Khand', '#ffffff');
      ['₹80 किलो', '₹120 किलो', '₹60 डझन', '₹40 किलो', '₹100 किलो', '₹30 डझन'].forEach((t, i) =>
        fitText(g, t, 192 + (i % 3) * 128, 416 + ((i / 3) | 0) * 64, 104, 34, 700, 'Baloo 2', i % 2 ? '#a3281c' : '#1b1b1b'),
      );
      g.restore();
    });
    const cm = new Float32Array(S * S),
      sc = scratches(S, 90, 24, 160, 1021),
      jr = RNG(771),
      ta = Float32Array.from({ length: 96 }, () => jr.r(0.62, 1.05)),
      tb = Float32Array.from({ length: 96 }, () => jr.r(0.62, 1.05));
    /* slide the rust about until it spares the lettering of the two police panels */ let sh = 0,
      sv = 0,
      best = 1e9;
    const M = S - 1,
      rust = (x, y) => {
        const k = (y & M) * S + (x & M);
        return n2[k] * 0.5 + n3[k] * 0.46 + n5[k] * 0.1;
      };
    for (let r = 0; r < S; r += S >> 3)
      for (let q = 0; q < S; q += S >> 5) {
        let t = 0;
        for (let y = 0; y < S / 2; y += 8)
          for (let x = 0; x < S; x += 8) if (P[(y * S + x) * 4 + 3] > 90 && rust(x + q, y + r) > 0.684) t++;
        if (t < best) {
          best = t;
          sh = q;
          sv = r;
        }
      }
    for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) cm[i] = smooth(0.68, 0.692, rust(x + sh, y + sv));
    const dr = runs(S, cm, fade);
    layer(K.print, 4, (u, v, i, o) => {
      const p = i * 4,
        a = P[p + 3] / 255,
        X = u * 512,
        Y = v * 512,
        ink = a * (0.55 + 0.45 * smooth(0.22, 0.5, n3[i]));
      o[5] = 1;
      if (Y >= 256 && Y < 384) {
        /* ink on sacking, same weave as the jute layer at .4 m a repeat */ const x = (u * 512) / 5.33,
          y = (v * 512) / 5.33,
          fx = (fr(x) - 0.5) * 2,
          fy = (fr(y) - 0.5) * 2,
          A = Math.floor(x) % 96,
          B = Math.floor(y) % 96,
          ha = sat(1 - (fx / ta[A]) ** 2),
          hb = sat(1 - (fy / tb[B]) ** 2),
          up = (A ^ B) & 1,
          z = up ? Math.max(ha, hb * 0.72) : Math.max(hb, ha * 0.72),
          k = 0.34 + 0.66 * z,
          w = ink * 0.8 * (0.5 + 0.5 * z);
        setc(o, 0.8, 0.64, 0.42, k * (0.92 + 0.1 * n5[i]));
        o[0] = lerp(o[0], (P[p] / 255) * k, w);
        o[1] = lerp(o[1], (P[p + 1] / 255) * k, w);
        o[2] = lerp(o[2], (P[p + 2] / 255) * k, w);
        o[3] = z * 0.5;
        o[4] = 0.95;
        o[6] = 0.3 + 0.7 * z;
        return;
      }
      let r = 0.93,
        g = 0.935,
        b = 0.92,
        ro = 0.42;
      if (Y < 128) {
        if (Y < 20 || Y > 108) {
          r = 0.12;
          g = 0.3;
          b = 0.64;
        }
      } else if (Y < 256) {
        if (Y < 136 || Y > 248) {
          r = 0.12;
          g = 0.3;
          b = 0.64;
        }
      } else if (X < 128) {
        r = 0.13;
        g = 0.36;
        b = 0.6;
      } else {
        /* price cards */ const cx = Math.abs(fr(X / 128) - 0.5),
          cy = Math.abs(fr(Y / 64) - 0.5);
        r = 0.93;
        g = 0.88;
        b = 0.74;
        ro = 0.8;
        if (cx > 0.47 || cy > 0.45) {
          r = 0.7;
          g = 0.6;
          b = 0.44;
        }
      }
      const tint = 0.88 + 0.1 * n1[i] - 0.1 * smooth(0.4, 0.9, st[i]);
      r *= tint;
      g *= tint;
      b *= tint;
      r = lerp(r, P[p] / 255, ink * 0.95);
      g = lerp(g, P[p + 1] / 255, ink * 0.95);
      b = lerp(b, P[p + 2] / 255, ink * 0.95);
      const card = Y >= 384 && X >= 128,
        chip = card ? 0 : cm[i],
        rn = card ? 0 : dr[i] * (1 - chip) * (0.3 + 0.7 * st[i]) * 0.6,
        s = card ? 0 : smooth(0.35, 0.7, sc[i]) * 0.55,
        q = n3[i],
        dst = smooth(0.5, 0.95, n5[i] * 0.6 + st[i] * 0.4) * 0.28;
      r = lerp(r, 0.44, rn);
      g = lerp(g, 0.26, rn);
      b = lerp(b, 0.14, rn);
      r = lerp(r, 0.34, dst);
      g = lerp(g, 0.3, dst);
      b = lerp(b, 0.25, dst);
      r = lerp(r, 0.58, s);
      g = lerp(g, 0.55, s);
      b = lerp(b, 0.5, s);
      r = lerp(r, 0.46 - 0.26 * q, chip);
      g = lerp(g, 0.23 - 0.13 * q, chip);
      b = lerp(b, 0.1 - 0.04 * q, chip);
      setc(o, r, g, b, 1);
      o[3] = 0.5 - chip * 0.22 + chip * n3[i] * 0.2 - s * 0.05 + a * 0.03;
      o[4] = lerp(ro + 0.1 * n2[i] + rn * 0.3, 0.93, chip);
    });
  }
}
