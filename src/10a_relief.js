/* ============================================================
   10a  RELIEF: everything that sticks out of a wall, built close to the player on
        every face of a building that can be seen, lined up with the painted cells
   ============================================================ */
const LEAFY = [
  [0.62, 0.78, 0.5],
  [0.5, 0.66, 0.42],
  [0.8, 0.9, 0.6],
]; /* tints for the leaves of potted plants */
const GRILLS = [0x35332f, 0x8d9294, 0x5c2f22, 0x24463c, 0xcfcabd].map(srgb),
  PIPES = [0x6f6b63, 0x8a867c, 0x5a3a2a, 0xb9b4a6].map(srgb),
  WOODS = ['#6fae92', '#b07a4c', '#5f9ac4', '#c08a50', '#96604a', '#efe2bc', '#8fb8a8', '#d9c08a'].map(srgb);
/* a cage of bars over a window, with the things people keep in it */
function boxGrill(g, f, x0, x1, y0, y1, d, col, R) {
  const m = 0.022,
    w = x1 - x0;
  g.mat(K.metal, col, 0.55, 0.35);
  g.box(x0, y0 - 0.03, 0, x1, y0, d, 'b');
  if (R.b(0.55)) {
    g.mat(K.corrugated, [0.55, 0.62, 0.7], 0.5);
    g.quad([x0 - 0.06, y1 - 0.02, d + 0.12], [x1 + 0.06, y1 - 0.02, d + 0.12], [x1 + 0.06, y1 + 0.14, 0], [x0 - 0.06, y1 + 0.14, 0]);
    g.quad([x1 + 0.06, y1 - 0.03, d + 0.12], [x0 - 0.06, y1 - 0.03, d + 0.12], [x0 - 0.06, y1 + 0.13, 0], [x1 + 0.06, y1 + 0.13, 0]);
  }
  f.mat(K.metal, col, 0.55, 0.35);
  const n = Math.max(4, Math.round(w / 0.16));
  for (let q = 0; q <= n; q++) f.bx(x0 + (w * q) / n, y0, d - m / 2, m, y1 - y0, m, 'tdb');
  for (const h of [0.33, 0.66, 0.99]) f.box(x0, y0 + (y1 - y0) * h - m, d - m, x1, y0 + (y1 - y0) * h, d, 'b');
  for (const x of [x0, x1]) {
    f.bx(x, y0, d * 0.5, m, y1 - y0, m, 'td');
    for (const h of [0.33, 0.66, 0.99]) f.box(x - m / 2, y0 + (y1 - y0) * h - m, 0, x + m / 2, y0 + (y1 - y0) * h, d, 'b');
  }
  if (R.b(0.6)) {
    let x = x0 + 0.12;
    while (x < x1 - 0.12) {
      const k = R();
      if (k < 0.55) f.stamp(R.p(STOCK.pot), x, y0, d * 0.55, R() * TAU, R.r(0.75, 1), [R.p(LEAFY)]);
      else if (k < 0.75) {
        f.mat(K.plastic, R.p([0x2a63a8, 0xb9372c, 0xd8d8d2, 0x3f7a52]), 0.6);
        f.box(x - 0.1, y0, d * 0.3, x + 0.1, y0 + R.r(0.12, 0.3), d * 0.7);
      }
      x += R.r(0.24, 0.5);
    }
  }
  if (R.b(0.18)) {
    const a = x0 + R() * w * 0.4,
      c = Math.min(x1, a + R.r(0.4, 0.8));
    drapeOver(f, a, c, y1 - 0.28, R.r(0.5, 0.85), d + 0.02, R);
  }
}
function acUnit(g, f, x, y, z, fh) {
  g.stamp(STOCK.ac[Math.floor(hash(x * 91 + y * 57) * 3)], x, y, z);
  f.mat(K.plastic, 0xcfcfc8, 0.6);
  f.box(x + 0.43, y - fh * 0.5, z, x + 0.46, y + 0.2, z + 0.035, 'btd');
}
function balcony(g, f, x0, x1, y, d, o, R, fh) {
  /* o: 0 solid parapet, 1 iron rail, 2 dwarf wall and rail, 3 grilled to the ceiling */
  g.mat(K.concrete, o.T, 0.6);
  g.box(x0, y - 0.06, 0, x1, y + 0.1, d, 'b');
  g.mat(K.plaster, o.tr, 0.55);
  g.box(x0 - 0.02, y - 0.02, d - 0.02, x1 + 0.02, y + 0.06, d + 0.03, 'b');
  const wall = h => {
      g.mat(K.plaster, o.T, 0.55);
      g.box(x0, y + 0.1, d - 0.1, x1, y + h, d);
      g.box(x0, y + 0.1, 0, x0 + 0.09, y + h, d - 0.1, 'b');
      g.box(x1 - 0.09, y + 0.1, 0, x1, y + h, d - 0.1, 'b');
      g.mat(K.plaster, o.tr, 0.55);
      g.box(x0 - 0.03, y + h, d - 0.13, x1 + 0.03, y + h + 0.07, d + 0.03);
    },
    rail = (y0, y1) => {
      g.mat(K.metal, o.ir, 0.5, 0.35);
      f.mat(K.metal, o.ir, 0.5, 0.35);
      const n = Math.max(5, Math.round((x1 - x0) / 0.2));
      for (let q = 0; q <= n; q++) f.bx(x0 + 0.02 + (q * (x1 - x0 - 0.04)) / n, y0, d - 0.04, 0.02, y1 - y0, 0.02, 'tdb');
      g.box(x0, y1, d - 0.065, x1, y1 + 0.045, d - 0.01);
      for (const x of [x0 + 0.015, x1 - 0.015]) {
        g.box(x - 0.015, y1, 0, x + 0.015, y1 + 0.045, d - 0.06, 'b');
        for (let q = 1; q < 4; q++) f.bx(x, y0, (d * q) / 4, 0.02, y1 - y0, 0.02, 'td');
      }
    };
  if (o.k === 0) wall(1.02);
  else if (o.k === 1) rail(y + 0.1, y + 1.02);
  else if (o.k === 2) {
    wall(0.5);
    rail(y + 0.57, y + 1.05);
  } else {
    wall(0.9);
    g.mat(K.metal, o.ir, 0.5, 0.35);
    f.mat(K.metal, o.ir, 0.5, 0.35);
    const n = Math.max(6, Math.round((x1 - x0) / 0.24)),
      yt = y + fh - 0.28;
    for (let q = 0; q <= n; q++) f.bx(x0 + 0.02 + (q * (x1 - x0 - 0.04)) / n, y + 0.97, d - 0.05, 0.02, yt - y - 0.97, 0.02, 'tdb');
    for (const h of [0.4, 0.75, 1])
      f.box(x0, y + 0.97 + (yt - y - 0.97) * h - 0.02, d - 0.06, x1, y + 0.97 + (yt - y - 0.97) * h + 0.005, d - 0.035);
  }
  if (R.b(0.3)) {
    const a = x0 + 0.1 + R() * Math.max(0.1, x1 - x0 - 1),
      cw = R.r(0.4, 0.8);
    drapeOver(f, a, a + cw, y + 1.1, R.r(0.6, 0.85), d + 0.045, R);
  }
  if (o.k < 3 && R.b(0.4))
    for (let q = 0; q < 3; q++) {
      const x = x0 + 0.2 + R() * (x1 - x0 - 0.4);
      f.stamp(R.p(STOCK.pot), x, y + 1.09, d - 0.06, R() * TAU, R.r(0.85, 1.15), [R.p(LEAFY)]);
    }
}
/* ground floor without shops: steps, porch, window cages, wall lamps; a canopy and planters where an office has its doors */
function streetLevel(g, f, b, t, W, R, tr, T, ir, pc) {
  const { gh, sd, st } = b,
    lobby = groundLay(b) === FL.lobby;
  if (st === 7 || b.fg & BF.ARC) return;
  for (const e of t.E) {
    if (!e.road || e.l < 2.4 || (b.fg & BF.SHOP && (!e.f || shopSide(b, e.f)))) continue;
    const A = W.P(e.a),
      B = W.P(e.b),
      n = W.N(e.na),
      h = e.l / 2,
      nb = Math.max(1, Math.round(e.n)),
      bw = e.l / nb,
      u0 = Math.round(e.u);
    g.at((A[0] + B[0]) / 2, YB, (A[1] + B[1]) / 2, Math.atan2(n[0], n[1]));
    f.at((A[0] + B[0]) / 2, YB, (A[1] + B[1]) / 2, Math.atan2(n[0], n[1]));
    let gate = false;
    if (!lobby) {
      g.mat(K.concrete, pale(T, 0.62), 0.7);
      g.box(-h, 0, 0, h, 0.42, 0.07, 'bd');
    }
    for (let j = 0; j < nb; j++) {
      const c = (u0 + j) & 3,
        x = -h + (j + 0.5) * bw;
      if (lobby) {
        if (c === 0 && !gate) {
          gate = true;
          const w = bw * 0.62,
            d = 2.3,
            y = gh * 0.9;
          g.mat(K.metal, 0xb9bec2, 0.35, 0.7);
          g.box(x - w, y, 0, x + w, y + 0.22, d, 'b');
          g.mat(K.ceramic, 0xfff0d0, 0.4, 0, 0.55);
          for (const q of [-0.5, 0, 0.5]) g.box(x + q * w - 0.12, y - 0.02, d * 0.45, x + q * w + 0.12, y - 0.002, d * 0.45 + 0.24, 't');
          g.mat(K.metal, 0x8f969a, 0.35, 0.7);
          for (const s of [-1, 1])
            g.tube(
              [
                [x + s * (w - 0.2), y + 0.2, d - 0.2],
                [x + s * (w - 0.2), y + 1.5, 0.05],
              ],
              0.025,
              5,
            );
          g.mat(K.concrete, 0xa7a099, 0.5);
          for (let q = 0; q < 2; q++) g.box(x - w - 0.1 + q * 0.1, q * 0.11, 0, x + w + 0.1 - q * 0.1, (q + 1) * 0.11, 1.3 - q * 0.4, 'bd');
        } else if (c !== 3 && R.b(0.55)) {
          g.mat(K.concrete, 0x8d877f, 0.6);
          g.box(x - bw * 0.4, 0, 0.25, x + bw * 0.4, 0.48, 0.85, 'bd');
          for (let q = 0; q < 6; q++) {
            const X = x - bw * 0.34 + q * bw * 0.135,
              s = R.r(0.2, 0.3),
              t = R.r(0.55, 0.8),
              v = f.v;
            f.mat(K.veg, [t, t * 1.15, t * 0.8], 0.7);
            f.ball(X, 0.5, 0.55, s, R.r(0.35, 0.75), 8, 3, VEG.greens, -0.1, R() * 6);
            tuft(f, v, f.ox + X * f.cs + 0.55 * f.sn, f.oy + 0.5, f.oz - X * f.sn + 0.55 * f.cs, 0.2);
          }
        }
        g.mat(K.plaster, [0.42, 0.41, 0.4], 0.4);
        g.bx(-h + j * bw, 0.05, 0.1, 0.42, gh - 0.25, 0.22, 'bd');
        if (j === nb - 1) g.bx(h - 0.02, 0.05, 0.1, 0.42, gh - 0.25, 0.22, 'bd');
        continue;
      }
      if (c === 0) {
        /* street door: steps, hood on brackets, lamp */ g.mat(K.concrete, 0xa59d92, 0.6);
        for (let q = 0; q < 2; q++)
          g.box(x - bw * 0.34 + q * 0.06, q * 0.13, 0, x + bw * 0.34 - q * 0.06, (q + 1) * 0.13, 0.75 - q * 0.32, 'bd');
        g.mat(K.concrete, tr, 0.6);
        const y = gh * 0.86;
        g.box(x - bw * 0.4, y, 0, x + bw * 0.4, y + 0.12, 1.05, 'b');
        for (const s of [-1, 1])
          g.extrude(
            [
              [0, y - 0.55],
              [0.09, y - 0.55],
              [0.09, y],
              [0, y],
            ],
            [],
            0,
            0.1,
          );
        g.mat(K.ceramic, 0xffcf8a, 0.4, 0, 0.8);
        g.dome(x + bw * 0.33, y - 0.5, 0.16, 0.07, 0.13, 8, 3);
      } else if (c === 1) {
        g.mat(K.concrete, tr, 0.6);
        g.box(x - bw * 0.4, gh * 0.755, 0, x + bw * 0.4, gh * 0.775 + 0.05, 0.42, 'b');
        boxGrill(g, f, x - bw * 0.345, x + bw * 0.345, gh * 0.27, gh * 0.69, 0.22, ir, R);
      } else if (c === 2) {
        g.mat(K.plaster, tr, 0.55);
        for (const s of [-1, 1]) g.bx(x + s * bw * 0.45, 0, 0.08, 0.16, gh * 0.82, 0.16, 'bd');
        g.box(x - bw * 0.5, gh * 0.8, 0, x + bw * 0.5, gh * 0.86, 0.2, 'b');
      }
      if (R.b(0.35)) {
        g.mat(K.paint, 0x6b7274, 0.5, 0.2);
        g.box(x + bw * 0.36, 1.0, 0, x + bw * 0.5, 1.55, 0.16, 'b'); /* meter box */
      }
    }
  }
}
function* relief(g, S, b, R) {
  const p = planOf(b),
    W = frameOf(b),
    f = g.F,
    { st, sd, fh, gh, tint } = b,
    vo = (sd >> 2) & 3,
    T = pale(tint, 0.97),
    tr = trimOf(b),
    ownLay = layOf(b),
    Y = k => gh + (k - 1) * fh,
    ir = GRILLS[(sd >> 4) % 5],
    balK = (sd >> 7) % 4,
    pc = PIPES[(sd >> 6) % 4],
    wood = WOODS[(sd >> 5) % 8],
    goth = st === 2,
    roof = Y(b.fl);
  for (const t of p.T) {
    if (!t.k0) {
      streetLevel(g, f, b, t, W, R, tr, T, ir, pc);
      continue;
    }
    const E = t.E,
      m = E.length,
      yt = Y(t.k1);
    for (let i = 0; i < m; i++) {
      const e = E[i];
      if (e.cheek || e.fr >= t.k1) continue;
      if (i) yield 0;
      const pv = E[(i + m - 1) % m],
        nx = E[(i + 1) % m],
        A = W.P(e.a),
        B = W.P(e.b),
        n = W.N([-(e.b[1] - e.a[1]) / e.l, (e.b[0] - e.a[0]) / e.l]),
        th = Math.atan2(n[0], n[1]),
        L = e.l,
        h = L / 2,
        nb = Math.max(1, Math.round(e.n)),
        bw = L / nb,
        k0 = Math.max(t.k0, e.fr),
        k1 = Math.min(t.k1, b.tower ? 12 : 99),
        y0 = Y(k0),
        front = e.road || b.tower || st > 5,
        lay = front ? ownLay : FL.side,
        u0 = Math.round(e.u);
      g.at((A[0] + B[0]) / 2, YB, (A[1] + B[1]) / 2, th);
      f.at((A[0] + B[0]) / 2, YB, (A[1] + B[1]) / 2, th);
      const openL = pv.fr <= k0 && !e.out,
        openR = nx.fr <= k0 && !e.out;
      /* lines that run right round the building */
      if (st === 0 && t.roof) {
        g.mat(K.plaster, tr, 0.52);
        for (const d of [0.42, 0.58, 0.74]) g.box(-h, yt - d - 0.05, 0, h, yt - d + 0.02, 0.05, 'b');
      }
      if (st === 5 && front) {
        g.mat(K.plaster, tr, 0.55);
        const q = e.arc ? 1 : nb * 2;
        for (let j = e.arc ? 1 : 0; j <= q; j++) g.bx(-h + (L * j) / q, y0 - 0.05, 0.15, 0.11, yt - y0 + 0.05, 0.3, 'bd');
      }
      if (st === 6) {
        g.mat(K.metal, 0x9aa3a8, 0.35, 0.7);
        const q = e.arc ? 1 : nb * 3;
        for (let j = 0; j < q; j++) g.bx(-h + (L * j) / q, y0, 0.08, 0.045, yt - y0, 0.16, 'bd');
        if ((sd >> 4) % 3 === 0 && !e.arc) {
          g.mat(K.metal, 0xb9c2c6, 0.4, 0.5);
          for (let k = k0; k < k1; k++) g.box(-h, Y(k) + fh * 0.84, 0, h, Y(k) + fh * 0.88, 0.42, 'b');
        }
      }
      if (e.arc) continue;
      if (st === 7) {
        g.mat(K.plaster, T, 0.6);
        for (let j = 0; j <= nb; j++) g.bx(clamp(-h + bw * j, -h + 0.2, h - 0.2), y0, 0.1, 0.4, yt - y0, 0.2, 'bd');
        continue;
      }
      /* rainwater and waste pipes: every wall has some */
      const pipe = (x, r) => {
        g.mat(K.metal, pc, 0.55, 0.1);
        g.tube(
          [
            [x, y0 - (k0 === 1 && !front ? gh - 0.2 : 0), r + 0.03],
            [x, yt - 0.15, r + 0.03],
          ],
          r,
          6,
        );
        f.mat(K.metal, 0x4a463e, 0.6, 0.2);
        for (let y = y0 + 0.8; y < yt - 0.4; y += fh) f.box(x - r - 0.02, y, 0, x + r + 0.02, y + 0.07, r * 2 + 0.05, 'b');
      };
      if (st !== 5 && st !== 6 && !(front && st === 3)) {
        const s = R.b() ? 1 : -1;
        if (L > 3) pipe(s * (h - 0.16), 0.055);
        if (!front && L > 6) {
          pipe(s * (h - 0.36), 0.035);
          if (R.b(0.6)) pipe(-s * h * R.r(0.05, 0.5), 0.05);
        }
      }
      if (front && st === 3) {
        /* gallery: posts, rail, balusters, washing. The floor slab is the ledge itself */ const o = 0.98,
          a = -h - (pv.road && pv.fr <= k0 && !pv.arc ? o : 0) + 0.06,
          c = h + (nx.road && nx.fr <= k0 && !nx.arc ? o : 0) - 0.06,
          w = c - a,
          np = Math.max(1, Math.round(w / bw));
        for (let k = k0; k < k1; k++) {
          const y = Y(k),
            pw = 0.12;
          g.mat(K.plaster, wood, 0.5);
          for (let j = 0; j <= np; j++) {
            const x = a + pw / 2 + ((w - pw) * j) / np;
            g.bx(x, y + 0.04, o - 0.08, pw, fh - 0.15, pw, 'd');
            if (sd % 3)
              for (const s of [-1, 1])
                if (j + s >= 0 && j + s <= np) {
                  f.mat(K.plaster, wood, 0.5);
                  f.extrude(
                    [
                      [x + s * 0.05, y + fh - 0.62],
                      [x + s * 0.5, y + fh - 0.15],
                      [x + s * 0.05, y + fh - 0.15],
                    ],
                    [],
                    o - 0.1,
                    o - 0.05,
                    true,
                  );
                }
          }
          g.box(a, y + 0.93, o - 0.13, c, y + 1.0, o - 0.03);
          g.box(a, y + 0.16, o - 0.11, c, y + 0.21, o - 0.05);
          f.mat(K.plaster, wood, 0.5);
          if (sd % 5 === 0) {
            f.mat(K.metal, 0x2c3230, 0.5, 0.4);
          }
          const q = Math.round(w / 0.24);
          for (let j = 0; j < q; j++) f.bx(a + ((j + 0.5) * w) / q, y + 0.2, o - 0.08, 0.035, 0.74, 0.035, 'tdb');
          if (R.b(0.4)) washing(f, a + 0.15, c - 0.15, y + fh - 0.42, o + 0.1, R);
        }
        /* a roof over the top gallery */ if (t.roof && !b.tile) {
          g.mat(K.corrugated, 0xffffff, 0.55);
          const y = yt - 0.12;
          g.quad([a - 0.1, y - 0.32, o + 0.42], [c + 0.1, y - 0.32, o + 0.42], [c + 0.1, y, 0.9], [a - 0.1, y, 0.9]);
          g.quad([c + 0.1, y - 0.34, o + 0.42], [a - 0.1, y - 0.34, o + 0.42], [a - 0.1, y - 0.02, 0.9], [c + 0.1, y - 0.02, 0.9]);
        }
        continue;
      }
      if (st === 1 && front) {
        /* stone corners, brackets under the cornice */ g.mat(K.plaster, tr, 0.5);
        for (const [s, on] of [
          [-1, openL || pv.fr > k0],
          [1, openR || nx.fr > k0],
        ])
          if (on && !e.out)
            for (let y = y0 + 0.1, q = 0; y < yt - 0.5; y += 0.46, q++) {
              const w = q & 1 ? 0.34 : 0.52;
              g.box(s < 0 ? -h - 0.035 : h - w, y, 0, s < 0 ? -h + w : h + 0.035, y + 0.38, 0.045, 'b');
            }
        const q = Math.max(2, Math.round(L / 0.85));
        for (let j = 0; j < q; j++) {
          const x = -h + ((j + 0.5) * L) / q;
          g.bx(x, yt - 0.62, 0.15, 0.16, 0.28, 0.3, 'bt');
        }
      }
      if (goth && front) {
        g.mat(K.sandstone, TRIM, 0.5);
        for (let j = 1; j < nb; j++) g.bx(-h + j * bw, y0 - 0.15, 0.12, 0.36, yt - y0, 0.26, 'bd');
      }
      for (let k = k0; k < k1; k++) {
        const y = Y(k),
          row = 3 - ((vo + k - 1) & 3);
        for (let j = 0; j < nb; j++) {
          const xl = -h + j * bw,
            x = xl + bw / 2,
            cell = (CELLS[lay] || [])[row * 4 + ((u0 + j) & 3)] || {};
          if (goth && front) {
            g.mat(K.sandstone, TRIM, 0.5);
            g.box(x - bw * 0.42, y + fh * 0.1, 0, x + bw * 0.42, y + fh * 0.14, 0.3, 'b');
            continue;
          }
          if (st === 1 && front) {
            g.mat(K.plaster, tr, 0.5);
            g.box(x - bw * 0.3, y + fh * 0.095, 0, x + bw * 0.3, y + fh * 0.13, 0.26, 'b');
            for (const s of [-1, 1]) f.bx(x + s * bw * 0.24, y + fh * 0.03, 0.09, 0.1, fh * 0.065, 0.16, 'bt');
            if (k === 1 && sd % 5 < 2 && !e.out) balcony(g, f, x - bw * 0.48, x + bw * 0.48, y - 0.02, 1.05, { k: 1, T, tr, ir }, R, fh);
            if (cell.ac && R.b(0.6)) acUnit(g, f, xl + cell.ac[0] * bw, y + (1 - cell.ac[1]) * fh - 0.28, 0, fh);
            continue;
          }
          if (st === 5) {
            if (R.b(0.1)) acUnit(g, f, x + R.r(-0.3, 0.3), y + 0.12, 0, fh);
            continue;
          }
          if (st === 6) continue;
          if (cell.bal) {
            balcony(
              g,
              f,
              x - bw * 0.47,
              x + bw * 0.47,
              y,
              e.out ? 0.6 : 1.0,
              { k: st === 0 ? (balK & 1) * 2 : balK, T: st === 0 ? T : (sd >> 9) % 3 ? T : tr, tr, ir },
              R,
              fh,
            );
            continue;
          }
          if (cell.win)
            for (const [wx, wy, ww, wh] of cell.win) {
              const a = xl + wx * bw,
                c = a + ww * bw,
                y1 = y + (1 - wy) * fh,
                y2 = y1 - wh * fh,
                big = ww > 0.3;
              if (st !== 0 || !front) {
                g.mat(K.concrete, tr, 0.6);
                g.box(a - 0.12, y1 + 0.05, 0, c + 0.12, y1 + 0.12, big ? 0.48 : 0.26, 'b');
              }
              g.mat(K.plaster, tr, 0.55);
              g.box(a - 0.06, y2 - 0.08, 0, c + 0.06, y2 - 0.01, 0.12, 'b');
              if (big && st !== 0 && hash(sd + k * 13.7 + j * 5.1 + i) < (cell.grill ? 0.72 : 0.22))
                boxGrill(g, f, a - 0.08, c + 0.08, y2 - 0.05, y1 + 0.02, 0.4, ir, R);
            }
          if (cell.pipe && !front) {
            /* branch pipes join the stack */ const [px, pr] = cell.pipe[0],
              x = xl + px * bw;
            g.mat(K.metal, pc, 0.55, 0.1);
            g.tube(
              [
                [x, y, 0.07],
                [x, y + fh, 0.07],
              ],
              Math.max(0.04, pr * bw),
              6,
            );
          }
          if (cell.ac && R.b(0.85)) acUnit(g, f, xl + cell.ac[0] * bw, y + (1 - cell.ac[1]) * fh - 0.28, 0, fh);
        }
      }
      /* cables tacked up the wall */ if (st !== 5 && st !== 6 && R.b(0.5) && L > 4) {
        f.mat(K.rubber, 0x1c1a19, 0.5);
        const x = R.r(-h * 0.7, h * 0.7),
          y = Math.min(yt - 0.3, y0 + fh * R.i(1, 3));
        f.tube(
          [
            [x, y0 - 0.1, 0.03],
            [x + R.r(-0.05, 0.05), (y + y0) / 2, 0.03],
            [x, y, 0.03],
            [x + R.r(-1, 1), y + 0.25, 0.03],
          ],
          0.012,
          3,
        );
      }
      if (goth && e.road && t.roof) {
        const q = Math.max(1, Math.round(nb / 3)),
          H = yt;
        for (let j = 0; j < q; j++) {
          const x = -h + ((j + 0.5) * L) / q,
            r = Math.min(2.4, (L / q) * 0.36);
          g.mat(K.sandstone, 0xffffff, 0.5);
          g.extrude(
            [
              [x - r, H],
              [x + r, H],
              [x + r, H + 1.2],
              [x, H + 1.2 + r * 1.35],
              [x - r, H + 1.2],
            ],
            [pointedArch(x - r * 0.4, x + r * 0.4, H + 0.4, H + 1.2, H + 2.1, 3)],
            -0.35,
            0.12,
            true,
          );
          g.mat(K.sandstone, TRIM, 0.5);
          g.pyramid(x, H + 1.1 + r * 1.35, -0.1, 0.2, 1.1, 4);
        }
        pinnacles(g, -h + 0.2, h - 0.2, H + 0.9, -0.05, Math.max(1, Math.round(L / 5)), 0.42, 2);
      }
    }
  }
  for (const q of p.extra)
    if (q.kind === 'stair') {
      /* ribs up the stair tower */ const c = W.P([(q.x0 + q.x1) / 2, q.zf]),
        w = (q.x1 - q.x0) / 2,
        y1 = roof + q.up;
      g.at(c[0], YB, c[1], b.yaw);
      g.mat(K.plaster, tr, 0.5);
      for (const x of [-w, -w * 0.36, w * 0.36, w]) g.bx(x, gh - 0.1, 0.1, 0.2, y1 - gh + (Math.abs(x) < w ? 0.9 : 0.35), 0.22, 'bd');
    }
  g.at(b.x, YB, b.z, b.yaw);
  f.at(b.x, YB, b.z, b.yaw);
}
