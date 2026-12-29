/* ============================================================
   10  FACADE DETAIL: Art Deco sea front (always present) and the
       street-level clutter that is built around the player as you move
   ============================================================ */
const ACCENT = ['#8c2f24', '#24606b', '#3f6a4a', '#b5762a', '#5d3a5e', '#7a5a34'].map(srgb);
const YB = CURB - 0.05;
const edgeGrid = new Grid(48);
MAP.edges.forEach((e, i) => {
  if (e.cls === 6) return;
  for (let s = 0; s <= e.len; s += 20) {
    const a = edgeAt(e, s, {});
    edgeGrid.addBox(a.x, a.z, a.x, a.z, i);
  }
});
const pale = (t, k = 1) => [t[0] * k, t[1] * k, t[2] * k];
/* rounded balcony: half (or part) ellipse in plan with a solid banded parapet */
function curvedBalcony(g, cx, y, cz, r, sq, a0, a1, tint, acc, rail, lod) {
  const seg = Math.max(5, Math.round((a1 - a0) * r * 0.85)),
    c = (p, m) => g.lathe(cx, cz, p, seg, a0, a1, true, m || sq);
  g.mat(K.plaster, tint, 0.52);
  if (!lod) {
    c([
      [0.02, y - 0.16],
      [r, y - 0.16],
    ]);
    c([
      [r, y - 0.16],
      [r, y + (rail ? 0.34 : 1.0)],
    ]);
    return;
  }
  c([
    [r + 0.002, y - 0.13],
    [r + 0.05, y - 0.1],
    [r + 0.05, y - 0.02],
    [r + 0.002, y + 0.02],
  ]);
  if (rail) {
    c([
      [r, y + 0.34],
      [r - 0.1, y + 0.34],
      [r - 0.1, y],
    ]);
    g.mat(K.metal, 0x2f3a3c, 0.4, 0.4);
    for (const h of [0.5, 0.68, 0.86, 1.02]) {
      const P = [];
      for (let i = 0; i <= seg; i++) {
        const a = a0 + ((a1 - a0) * i) / seg;
        P.push([cx + Math.sin(a) * (r - 0.05), y + h, cz + Math.cos(a) * (r - 0.05) * sq]);
      }
      g.tube(P, 0.025, 3);
    }
  } else {
    c([
      [r + 0.002, y + 0.92],
      [r + 0.07, y + 0.94],
      [r + 0.07, y + 1.03],
      [r - 0.16, y + 1.03],
      [r - 0.16, y + 0.02],
    ]);
    g.mat(K.plaster, acc, 0.5);
    for (const h of [0.3, 0.46, 0.62])
      c([
        [r + 0.004, y + h - 0.035],
        [r + 0.035, y + h],
        [r + 0.004, y + h + 0.035],
      ]);
  }
}
/* lod 0 = massing that is always loaded, lod 1 = mouldings, rails and garden walls added near the player */
function marineBuilding(g, F, S, b, lod) {
  const R = RNG(b.sd * 31 + 7),
    { w, d, gh, fh, fl, tint } = b,
    hw = w / 2,
    hd = d / 2,
    nf = fl - 1,
    H = b.H,
    acc = R.p(ACCENT),
    T = pale(tint, 0.98),
    pat = b.sd % 4;
  g.at(b.x, YB, b.z, b.yaw);
  const c0 = Math.cos(b.yaw),
    s0 = Math.sin(b.yaw),
    wl = (x0, z0, x1, z1, y0, y1, u0, u1, v0, v1, lay, sd = b.sd, lit = 1.15) =>
      F.wall(
        b.x + x0 * c0 + z0 * s0,
        b.z - x0 * s0 + z0 * c0,
        b.x + x1 * c0 + z1 * s0,
        b.z - x1 * s0 + z1 * c0,
        YB + y0,
        YB + y1,
        u0,
        u1,
        v0,
        v1,
        lay,
        0,
        tint,
        sd,
        lit,
      ),
    fy = k => gh + k * fh;
  if (!lod)
    for (let k = 0; k < nf; k++) {
      const y = fy(k) + fh * 0.815;
      g.mat(K.plaster, T, 0.5);
      g.box(-hw - 0.55, y, hd, hw + 0.55, y + 0.09, hd + 0.72, 'b');
      for (const s of [-1, 1]) g.box(s < 0 ? -hw - 0.55 : hw, y, hd - 3.6, s < 0 ? -hw : hw + 0.55, y + 0.09, hd, s < 0 ? 'rf' : 'lf');
    }
  else
    for (let k = 0; k < nf; k++) {
      g.mat(K.plaster, acc, 0.5);
      g.box(-hw - 0.03, fy(k) + 0.1, hd, hw + 0.03, fy(k) + 0.2, hd + 0.05, 'bd');
      g.box(-hw - 0.03, fy(k) + 0.3, hd, hw + 0.03, fy(k) + 0.37, hd + 0.05, 'bd');
    }
  const stair = (tw, up) => {
    const z = hd + 1.0;
    if (!lod) {
      wl(-tw, z, tw, z, gh, H + up, 1, 2, 0, nf + 1, FL.deco2, b.sd + 5, 1.7);
      g.mat(K.plaster, T, 0.5);
      g.box(-tw - 0.02, gh, hd - 1.6, -tw, H + up, z, 'rd');
      g.box(tw, gh, hd - 1.6, tw + 0.02, H + up, z, 'ld');
      for (const x of [-tw, -tw * 0.36, tw * 0.36, tw]) g.box(x - 0.13, gh - 0.2, z, x + 0.13, H + up + 0.9, z + 0.32, 'b');
      g.box(-tw - 0.25, H + up, hd - 1.6, tw + 0.25, H + up + 0.35, z + 0.2);
      g.box(-tw * 0.72, H + up + 0.35, hd - 1.4, tw * 0.72, H + up + 1.15, z - 0.1, 'd');
      g.box(-tw * 0.42, H + up + 1.15, hd - 1.2, tw * 0.42, H + up + 1.95, z - 0.35, 'd');
    } else {
      for (const x of [-tw, -tw * 0.36, tw * 0.36, tw]) g.dome(x, H + up + 0.9, z + 0.16, 0.16, 0.3, 6, 2);
      g.mat(K.plaster, acc, 0.5);
      g.box(-tw * 0.73, H + up + 0.5, z - 0.1, tw * 0.73, H + up + 0.62, z - 0.06, 'b');
      g.box(-tw * 0.73, H + up + 0.82, z - 0.1, tw * 0.73, H + up + 0.94, z - 0.06, 'b');
      g.mat(K.metal, 0xb8bcc0, 0.4, 0.5);
      g.tube(
        [
          [0, H + up + 1.95, hd - 0.4],
          [0, H + up + 5.2, hd - 0.4],
        ],
        0.05,
        4,
        0.02,
      );
    }
  };
  if (pat === 0) {
    const rx = Math.min(4.3, hw / 2 - 1.15),
      cx = hw / 2 + 0.85;
    stair(1.75, 2.4);
    for (let k = 0; k < nf; k++)
      for (const s of [-1, 1]) curvedBalcony(g, s * cx, fy(k), hd, rx, 1.55 / rx, -PI / 2, PI / 2, T, acc, k % 2 === 1 && b.sd & 16, lod);
  } else if (pat === 1) {
    stair(1.5, 1.6);
    for (let k = 0; k < nf; k++) {
      curvedBalcony(g, hw - 0.3, fy(k), hd - 0.4, 1.75, 1.35, -PI / 2, PI * 0.92, T, acc, false, lod);
      curvedBalcony(g, -hw + 0.3, fy(k), hd - 0.4, 1.75, 1.35, -PI * 0.92, PI / 2, T, acc, false, lod);
    }
  } else if (pat === 2) {
    const r = Math.min(3.5, hw / 2 - 0.6),
      cx = hw / 2 + 0.15,
      sq = 1.7 / r,
      n = 8;
    for (const s of [-1, 1]) {
      if (!lod) {
        for (let i = 0; i < n; i++) {
          const a = -PI / 2 + (PI * i) / n,
            e = -PI / 2 + (PI * (i + 1)) / n;
          wl(
            s * cx + Math.sin(a) * r,
            hd + Math.cos(a) * r * sq,
            s * cx + Math.sin(e) * r,
            hd + Math.cos(e) * r * sq,
            gh,
            H,
            (i * 3) / n,
            ((i + 1) * 3) / n,
            (b.sd >> 3) & 3,
            ((b.sd >> 3) & 3) + nf,
            FL.deco,
            b.sd + s,
            1.4,
          );
        }
        for (let k = 0; k <= nf; k++) {
          g.mat(K.plaster, T, 0.5);
          const y = k < nf ? fy(k) + fh * 0.815 : H;
          g.lathe(
            s * cx,
            hd,
            [
              [r, y],
              [r + 0.62, y],
              [r + 0.62, y + 0.1],
              [r - 0.02, y + 0.1],
            ],
            9,
            -PI / 2,
            PI / 2,
            true,
            sq * 1.06,
          );
        }
        g.lathe(
          s * cx,
          hd,
          [
            [0.02, gh - 0.02],
            [r + 0.1, gh - 0.02],
          ],
          9,
          -PI / 2,
          PI / 2,
          true,
          sq,
        );
        g.lathe(
          s * cx,
          hd,
          [
            [r, H + 0.1],
            [r, H + 1.05],
            [r - 0.15, H + 1.05],
            [r - 0.15, H + 0.1],
          ],
          9,
          -PI / 2,
          PI / 2,
          true,
          sq,
        );
      } else {
        g.mat(K.plaster, acc, 0.5);
        for (let k = 0; k < nf; k++)
          g.lathe(
            s * cx,
            hd,
            [
              [r + 0.01, fy(k) + 0.1],
              [r + 0.06, fy(k) + 0.15],
              [r + 0.01, fy(k) + 0.22],
            ],
            12,
            -PI / 2,
            PI / 2,
            true,
            sq * 1.02,
          );
      }
    }
    if (!lod) {
      g.mat(K.plaster, T, 0.5);
      g.box(-2.6, H + 1.1, hd - 0.4, 2.6, H + 2.3, hd + 0.15);
      g.box(-1.5, H + 2.3, hd - 0.35, 1.5, H + 3.1, hd + 0.1, 'd');
    }
  } else {
    for (let k = 0; k < nf; k++)
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? -hw + 1 : 2.1,
          x1 = s < 0 ? -2.1 : hw - 1,
          e = s < 0 ? x0 : x1;
        if (!lod) {
          g.mat(K.plaster, T, 0.5);
          g.box(x0, fy(k) - 0.15, hd, x1, fy(k) + 0.42, hd + 1.35, 'b');
        }
        curvedBalcony(g, e, fy(k), hd, 1.35, 1, s < 0 ? -PI / 2 : 0, s < 0 ? 0 : PI / 2, T, acc, true, lod);
        if (lod) {
          g.mat(K.metal, 0x2f3a3c, 0.4, 0.4);
          for (const h of [0.58, 0.78, 0.98]) g.box(x0, fy(k) + h - 0.02, hd + 1.26, x1, fy(k) + h + 0.02, hd + 1.31, 'b');
          for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 6) g.bx(x, fy(k) + 0.42, hd + 1.285, 0.05, 0.58, 0.05, 'td');
        }
      }
    stair(1.7, 3);
  }
  if (!lod) {
    g.mat(K.plaster, T, 0.5);
    g.box(-hw - 0.08, H + 1.08, hd - 0.3, hw + 0.08, H + 1.24, hd + 0.12);
    g.box(-hw * 0.82, H + 1.2, hd - 0.28, -hw * 0.55, H + 1.75, hd + 0.05, 'd');
    g.box(hw * 0.55, H + 1.2, hd - 0.28, hw * 0.82, H + 1.75, hd + 0.05, 'd');
    return;
  }
  const ny = pat === 2 ? H + 1.7 : gh - 0.55,
    nz = pat === 2 ? hd + 0.18 : hd + 1.42;
  S.add(b.x + nz * s0, YB + ny, b.z + nz * c0, c0, -s0, 1.9, 0.42, SIGN.deco(b.sd % 16), 0.18);
  if (pat !== 2) {
    g.mat(K.plaster, T, 0.5);
    g.lathe(
      0,
      hd + 0.1,
      [
        [0.02, gh - 0.95],
        [2.5, gh - 0.95],
      ],
      12,
      -PI / 2,
      PI / 2,
      true,
      0.56,
    );
    g.lathe(
      0,
      hd + 0.1,
      [
        [2.5, gh - 0.95],
        [2.5, gh - 0.1],
        [2.35, gh - 0.05],
        [0.02, gh - 0.05],
      ],
      12,
      -PI / 2,
      PI / 2,
      true,
      0.56,
    );
  }
  g.mat(K.plaster, pale(tint, 0.9), 0.55);
  const zf = hd + 1.9;
  for (const [a, e] of [
    [-hw, -2.2],
    [2.2, hw],
  ]) {
    g.box(a, 0, zf, e, 0.75, zf + 0.16);
    g.mat(K.metal, 0x27302f, 0.5, 0.3);
    for (let x = a + 0.15; x < e; x += 0.4) g.bx(x, 0.75, zf + 0.08, 0.035, 0.55, 0.035, 'tdb');
    g.box(a, 1.26, zf + 0.06, e, 1.31, zf + 0.1);
    g.mat(K.plaster, pale(tint, 0.9), 0.55);
  }
  for (const x of [-2.2, 2.2]) {
    g.bx(x, 0, zf + 0.08, 0.5, 1.6, 0.5);
    g.mat(K.ceramic, 0xffcf8a, 0.4, 0, 0.5);
    g.dome(x, 1.62, zf + 0.08, 0.17, 0.3, 8, 3);
    g.mat(K.plaster, pale(tint, 0.9), 0.55);
  }
  g.mat(K.plastic, 0x1f2022, 0.6);
  for (let i = 0; i < 2; i++) g.cyl(R.r(-hw * 0.6, hw * 0.6), H, -hd * R.r(0.1, 0.6), 0.75, H + 1.5, 0.72, 9);
}
/* ------------------------------------------------------------------ near detail ------------------------------------------------------------------ */
const CLOTH = ['#a8382c', '#2f5c84', '#c08f34', '#3c7050', '#7c3c68', '#b85c30', '#3a868c'].map(srgb),
  CREAM_ = [0.76, 0.72, 0.62],
  TINS = [
    [1, 1, 1],
    [0.8, 0.92, 1.05],
    [1, 0.93, 0.82],
    [0.7, 0.95, 0.82],
  ],
  TARPS = ['#2a63a8', '#2a63a8', '#2f6fae', '#c87a2c', '#3f7a5c'].map(srgb);
const KEEP = new Map(); /* where shopkeepers stand: building -> spots */
const WAVE = 1.3 / 14; /* one wave of corrugated sheet, as painted in the kit layer, so the real waves sit on the painted ones */
/* the board over the shop: ply or tin, a raised frame round the picture, straps back to the wall */
function signBox(g, x, y, z, hw, hh, dep, R, lit) {
  const tin = lit || R.b(0.4),
    fc = tin ? R.p([0x8d9294, 0x3a3d3f, 0xb8bcbd]) : R.p([0xb08a5c, 0x7a5a3c, 0xc9a878]),
    F = z + dep,
    e = 0.036,
    k = F + (tin ? 0.034 : 0.044);
  g.mat(tin ? K.paint : K.wood, tin ? 0x787b7c : 0x8a7a68, 0.6, tin ? 0.2 : 0);
  g.box(x - hw - e, y - hh - e, z, x + hw + e, y + hh + e, F, 'bf');
  g.mat(tin ? K.metal : K.wood, fc, 0.55, tin ? 0.5 : 0);
  const X0 = x - hw,
    X1 = x + hw,
    Y0 = y - hh,
    Y1 = y + hh;
  for (const [a, b, c, d] of [
    [X0 - e, Y1 - 0.008, X1 + e, Y1 + e],
    [X0 - e, Y0 - e, X1 + e, Y0 + 0.008],
    [X0 - e, Y0, X0 + 0.008, Y1],
    [X1 - 0.008, Y0, X1 + e, Y1],
  ])
    g.quad([a, b, k], [c, b, k], [c, d, k], [a, d, k]);
  g.nearOnly(() => {
    const q = F - 0.01;
    g.box(X0 - e, Y0 - e, q, X1 + e, Y1 + e, k, 'fb');
    /* inner lip */ g.quad(
      [X0 + 0.008, Y1 - 0.008, k],
      [X1 - 0.008, Y1 - 0.008, k],
      [X1 - 0.008, Y1 - 0.008, q],
      [X0 + 0.008, Y1 - 0.008, q],
    );
    g.quad([X0 + 0.008, Y0 + 0.008, q], [X1 - 0.008, Y0 + 0.008, q], [X1 - 0.008, Y0 + 0.008, k], [X0 + 0.008, Y0 + 0.008, k]);
    g.mat(K.paint, 0x4a4640, 0.6, 0.3);
    for (const s of [-0.72, 0.72]) {
      const a = x + s * hw - 0.018,
        b = a + 0.036;
      g.quad([a, Y1 + 0.04, k + 0.004], [b, Y1 + 0.04, k + 0.004], [b, Y1 + 0.055, z], [a, Y1 + 0.055, z]);
      g.quad([a, Y1 - 0.05, k + 0.005], [b, Y1 - 0.05, k + 0.005], [b, Y1 + 0.042, k + 0.005], [a, Y1 + 0.042, k + 0.005]);
      g.bx(x + s * hw, Y1 - 0.038, k + 0.009, 0.013, 0.013, 0.008, 'bd');
    }
  });
}
/* a bare bulb: holder, flex up to whatever it hangs from, glass */
function bulb(f, x, y, z, up, col = 0xffc46a, em = 1, seg = 5) {
  f.nearOnly(() => {
    f.mat(K.rubber, 0x1a1918, 0.5);
    f.tube(
      [
        [x, y + up, z - 0.02],
        [x, y + 0.055, z],
      ],
      0.0035,
      3,
    );
    f.lathe(
      x,
      z,
      [
        [0.017, y],
        [0.012, y + 0.06],
      ],
      5,
    );
  });
  f.mat(K.ceramic, col, 0.4, 0, em);
  f.lathe(
    x,
    z,
    seg > 5
      ? [
          [0.004, y - 0.098],
          [0.026, y - 0.086],
          [0.04, y - 0.056],
          [0.034, y - 0.026],
          [0.018, y - 0.004],
          [0.013, y + 0.004],
        ]
      : [
          [0.008, y - 0.095],
          [0.04, y - 0.055],
          [0.03, y - 0.014],
          [0.013, y + 0.004],
        ],
    seg,
  );
}
function shopFront(g, S, b, R, z, awn) {
  const f = g.F,
    kp = [],
    day = RASTA.shops();
  /* after hours the goods are inside and the bulb is off */ KEEP.set(b.sd + ':' + (b.x | 0), kp);
  if (!STOCK) STOCK = stock();
  if (!WASH) WASH = garments();
  let last = -1;
  const n = Math.max(1, Math.round(b.w / 3.5)),
    bw = b.w / n,
    c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    W = (x, zz) => [b.x + x * c + zz * s, b.z - x * s + zz * c],
    top = b.gh;
  for (let i = 0; i < n; i++) {
    const c0 = Math.floor(hash(b.sd + i * 17) * 16),
      kk0 = (c0 & 3) + (3 - (c0 >> 2)) * 4,
      x = -b.w / 2 + (i + 0.5) * bw,
      sy = top - 0.62,
      sh = Math.min(0.44, bw * 0.125),
      sw = bw * 0.485,
      dep = R.r(0.14, 0.3),
      gl = R.b(0.55) ? R.r(0.35, 0.9) : 0.04,
      open = kk0 % 5 !== 4;
    signBox(g, x, sy, z, sw, sh, dep, R, gl > 0.3 && R.b(0.5));
    let p = W(x, z + dep + 0.02);
    S.add(p[0], YB + sy, p[1], c, -s, sw, sh, SIGN.shop((last = signFor(kk0, R, last))), gl, 0.0);
    if (R.b(0.5)) {
      /* tube light above the board: batten, tube, two arms */ const y = sy + sh + 0.12,
        zt = z + dep + 0.17;
      g.mat(K.ceramic, R.b(0.6) ? 0xdff4ff : 0xffd9a0, 0.4, 0, 0.55);
      g.tube(
        [
          [x - sw * 0.6, y + 0.012, zt],
          [x + sw * 0.6, y + 0.012, zt],
        ],
        0.015,
        4,
      );
      g.nearOnly(() => {
        g.mat(K.metal, 0xc4c8c8, 0.5, 0.2);
        g.box(x - sw * 0.62, y + 0.03, zt - 0.022, x + sw * 0.62, y + 0.062, zt + 0.022);
        g.mat(K.paint, 0x54504a, 0.6, 0.2);
        for (const q of [-0.4, 0.4])
          g.tube(
            [
              [x + sw * q, y + 0.062, zt],
              [x + sw * q, y + 0.1, z + dep * 0.6],
              [x + sw * q, sy + sh, z],
            ],
            0.009,
            3,
          );
      });
    }
    if (R.b(0.27)) {
      /* projecting blade sign */ const y = top + R.r(0.7, 1.5),
        l = R.r(1, 1.35),
        hh = l * 0.25;
      g.mat(K.metal, 0x8a8d8e, 0.5, 0.3);
      g.box(x - 0.055, y - hh - 0.02, z + 0.27, x + 0.055, y + hh + 0.02, z + 0.31 + l * 1.02, 'lr');
      g.mat(K.paint, 0x4a4743, 0.6, 0.3);
      g.box(x - 0.02, y + hh + 0.05, z, x + 0.02, y + hh + 0.09, z + l * 1.05 + 0.3, 'b');
      g.nearOnly(() => {
        g.box(x - 0.02, y - hh - 0.09, z, x + 0.02, y - hh - 0.05, z + l * 0.6, 'b');
        g.tube(
          [
            [x, y + hh + 0.09, z + l * 0.9 + 0.3],
            [x, y + hh + 0.75, z + 0.02],
          ],
          0.006,
          3,
        );
        for (const q of [0.2, 0.85]) g.box(x - 0.008, y + hh, z + 0.28 + l * q, x + 0.008, y + hh + 0.06, z + 0.3 + l * q, 'td');
      });
      const uv = SIGN.blade(R.i(0, 11)),
        gb = R.b(0.5) ? 0.7 : 0.08;
      p = W(x - 0.056, z + 0.29 + l * 0.51);
      S.add(p[0], YB + y, p[1], s, c, l * 0.5, l * 0.25, uv, gb);
      p = W(x + 0.056, z + 0.29 + l * 0.51);
      S.add(p[0], YB + y, p[1], -s, -c, l * 0.5, l * 0.25, uv, gb);
    }
    let ay = top - 1.12,
      az = z + 0.16,
      kx = 1e3;
    if (awn && R.b(0.62)) {
      /* rusted corrugated sheet, tarpaulin or striped cloth over the pavement */ const y1 = top - 1.18,
        y0 = y1 - R.r(0.35, 0.6),
        o = R.r(1.1, 1.7),
        x0 = x - bw * 0.48,
        x1 = x + bw * 0.48,
        k = R();
      const w = x1 - x0,
        m = w / 3.36,
        [L, T] = k < 0.5 ? [STOCK.a_tin, [R.p(TINS)]] : k < 0.76 ? [STOCK.a_tarp, [R.p(TARPS)]] : [STOCK.a_cloth, [R.p(CLOTH), CREAM_]];
      g.stamp(R.p(L), x, y1, z, 0, m, T, { sy: (y1 - y0) / 0.47 / m, sz: o / 1.4 / m, mx: R.b(0.5) ? -1 : 1 });
      ay = y1 - (y1 - y0) * 0.3 - 0.1;
      az = z + o * 0.28;
    }
    {
      const cc = Math.floor(hash(b.sd + i * 17) * 16),
        kk = (cc & 3) + (3 - (cc >> 2)) * 4;
      if (kk % 5 !== 4 && hash(b.sd * 3 + i * 7) < 0.62) {
        const o = (hash(b.sd + i * 5) - 0.5) * bw * 0.5,
          q = W(x + o, z + 0.4);
        kx = x + o;
        kp.push([q[0], q[1], b.yaw + (hash(i + b.sd) - 0.5) * 0.7, b.sd * 31 + i]);
      }
    }
    f.part_(day, () => {
      if (R.b(0.6)) bulb(f, x + R.r(-0.8, 0.8), top - 1.5, z + R.r(0.3, 0.9), 0.32);
    });
    if (open)
      f.part_(day, () => {
        /* what hangs at the sides of the opening */ const sd = R.b(0.5) ? 1 : -1;
        if ([0, 2, 8, 11].includes(kk0) && R.b(0.72))
          for (let q = R.i(2, 5), a = 0; q > 0; q--, a += 0.125)
            f.stamp(STOCK.strip[R.i(0, 2)], x + sd * (bw * 0.43 - a), ay, az + R.r(-0.03, 0.03), R.r(-0.3, 0.3), 1);
        else if ((kk0 === 1 || kk0 === 12) && R.b(0.85))
          for (const e of R.b(0.6) ? [-1, 1] : [sd]) {
            const m = kk0 === 1 || R.b(0.35),
              L = m ? WASH.drape : [WASH.shirt[3], WASH.kurta[1], WASH.shirt[1]],
              P = R.p(L);
            f.mat(K.metal, 0x9a9d9e, 0.5, 0.5);
            f.tube(
              [
                [x + e * bw * 0.24, ay + 0.02, az],
                [x + e * bw * 0.47, ay + 0.02, az],
              ],
              0.008,
              4,
            );
            f.stamp(P, x + e * bw * 0.36, ay, az, 0, m ? 0.98 : 1, [m ? R.p(LINEN.sari) : R.p(LINEN.tee), R.p(LINEN.edge)], {
              w: 0.5,
              lay: m || R.b(0.5) ? undefined : [K.cotton, R.b() ? K.check : K.stripe],
            });
          }
        if (hash(b.sd * 7 + i * 3) < 0.16) {
          const m = Math.max(2, Math.round((bw * 0.9) / 1.05)),
            l = (bw * 0.9) / m;
          for (let q = 0; q < m; q++) f.stamp(STOCK.toran[(b.sd + q) & 1], x + (q + 0.5 - m / 2) * l, top - 1.08, z + 0.1, 0, l);
        }
        /* goods on the step, to suit the shop */ if (R.b(0.68)) {
          const L = ONSTEP[kk0] || ['cartons'],
            end = x + bw * 0.34;
          let gx = x - bw * 0.44;
          if (kk0 === 13) {
            /* fruit seller: a second row on a plank behind the first */ f.mat(K.timber, 0xe8dcc4, 0.5);
            f.box(gx, 0.34, z + 0.1, end, 0.37, z + 0.52);
            for (const q of [gx + 0.05, (gx + end) / 2, end - 0.05]) f.box(q - 0.02, 0, z + 0.14, q + 0.02, 0.34, z + 0.48, 't');
            let hx = gx + 0.02;
            while (hx < end - 0.5) hx += putStock(f, R.p(L.slice(0, 9)), hx, 0.37, z + 0.31, 0, R, end - hx) + 0.03 || 0.5;
          }
          while (gx < end) {
            if (R.b(0.12)) {
              gx += R.r(0.3, 0.6);
              continue;
            }
            /* leave the shopkeeper room to stand */ if (gx + 0.5 > kx - 0.3 && gx < kx + 0.34) {
              gx = kx + 0.34;
              continue;
            }
            const room = gx < kx ? Math.min(end - gx + 0.2, kx - 0.28 - gx) : end - gx + 0.2,
              w = putStock(f, R.p(L), gx, 0, z + (kk0 === 13 ? 0.8 : 0.34) + R.r(-0.03, 0.04), R.r(-0.06, 0.06), R, room);
            gx += w ? w + R.r(0.01, 0.09) : 0.4;
          }
        }
      });
  }
}
/* the two big builders a cell is made with, used again for cell after cell. A cell is built in slices (10c_stream.js), so a pair belongs to one cell until that cell is finished */
const DET = [];
/* light: for a cell far away, without the small parts (see part_ in 06_builder.js) */
function* detailCell(ci, cj, light) {
  const pair = DET.pop() || [new GB(90000), new GB(220000)],
    cs = CITY.dcs,
    g = pair[0].reset(),
    S = new SB(),
    F = new FB(),
    f = (g.F = pair[1].reset()),
    out = [],
    x0 = ci * cs,
    z0 = cj * cs,
    seen = CITY.byCell.get(ci + ',' + cj) || [],
    R0 = RNG((ci * 7349) ^ (cj * 9151) ^ 0x5bd1);
  g.lite = f.lite = !!light;
  for (const i of seen) {
    const b = bInfo(i);
    if (b.st === 7 && b.fl < 3) {
      continue;
    }
    const R = RNG(b.sd * 17 + 3),
      hd = b.d / 2;
    g.at(b.x, YB, b.z, b.yaw);
    f.at(b.x, YB, b.z, b.yaw);
    let z = hd;
    if (b.marine) {
      marineBuilding(g, F, S, b, 1);
      continue;
    }
    if (b.fg & BF.ARC) {
      /* covered pavement arcade: arches carry the upper floors out over the walk */ const o = 2.45;
      z = hd + o;
      const n = Math.max(2, Math.round(b.w / 3.9));
      const goth = b.st === 2;
      if (goth) g.mat(K.sandstone, 0xffffff, 0.5);
      else g.mat(K.plaster, pale(b.tint, 0.92), 0.55);
      arcade(g, -b.w / 2, b.w / 2, 0, b.gh, n, z - 0.75, z, {
        pier: 0.8,
        sp: 0.52,
        ap: 0.86,
        round: !goth,
        trim: goth ? 0xb5613f : 0xf3ead6,
        trimLay: goth ? K.sandstone : K.plaster,
      });
      g.mat(K.plaster, pale(b.tint, 0.6), 0.7);
      g.quad([-b.w / 2, b.gh - 0.02, hd], [b.w / 2, b.gh - 0.02, hd], [b.w / 2, b.gh - 0.02, z - 0.7], [-b.w / 2, b.gh - 0.02, z - 0.7]);
      for (let i = 0; i < n; i++)
        if (R.b(0.7)) {
          const x = -b.w / 2 + ((i + 0.5) * b.w) / n;
          g.mat(K.ceramic, 0xffd08a, 0.4, 0, 0.9);
          g.lathe(
            x,
            hd + o * 0.5,
            [
              [0.04, b.gh - 0.86],
              [0.12, b.gh - 0.76],
              [0.1, b.gh - 0.66],
              [0.05, b.gh - 0.62],
            ],
            8,
          );
          g.mat(K.brass, 0x8a7a50, 0.7, 0.6);
          g.lathe(
            x,
            hd + o * 0.5,
            [
              [0.055, b.gh - 0.63],
              [0.03, b.gh - 0.56],
              [0.01, b.gh - 0.54],
              [0.01, b.gh],
            ],
            5,
          );
          if (R.b(0.55)) {
            const c = Math.cos(b.yaw),
              s = Math.sin(b.yaw),
              zz = z + 0.09,
              sw = (b.w / n) * 0.42;
            S.add(
              b.x + x * c + zz * s,
              YB + b.gh - 0.05,
              b.z - x * s + zz * c,
              c,
              -s,
              sw,
              sw * 0.25,
              SIGN.shop(R.i(0, SIGN.nShop - 1)),
              R.b(0.4) ? 0.6 : 0.05,
            );
          }
        }
    }
    if (b.fg & BF.SHOP) shopFront(g, S, b, R, hd, !(b.fg & BF.ARC));
    /* shops go round the corner on the sides that face a street */ if (b.fg & BF.SHOP)
      for (const e of planOf(b).T[0].E)
        if (e.f && e.road && e.l > 3 && shopSide(b, e.f)) {
          const W = frameOf(b),
            A = W.P(e.a),
            B = W.P(e.b),
            n = W.N(e.na),
            q = Object.assign({}, b, {
              x: (A[0] + B[0]) / 2,
              z: (A[1] + B[1]) / 2,
              yaw: Math.atan2(n[0], n[1]),
              w: e.l,
              sd: b.sd + e.f * 101,
            });
          g.at(q.x, YB, q.z, q.yaw);
          f.at(q.x, YB, q.z, q.yaw);
          shopFront(g, S, q, R, 0, true);
        }
    g.at(b.x, YB, b.z, b.yaw);
    f.at(b.x, YB, b.z, b.yaw);
    if (b.fl > 1) yield* relief(g, S, b, R);
    roofLife(g, f, b);
    pasteUp(S, f, b);
    if (b.st === 2 && b.fg & (BF.RR | BF.RL) && b.fl > 3) {
      /* corner turret */ const s = b.fg & BF.RR ? 1 : -1;
      turret(g, s * (b.w / 2 - 0.2), b.gh, z - 0.2, 1.5, b.H + 2.5, 5.5, { bands: [0.2, 0.5, 0.8, 1] });
    }
    /* roof clutter: black water tanks, dishes, rain sheets */ if (!b.tile && b.fl < 12) {
      if (R.b(0.35)) {
        const x = R.r(-0.4, 0.4) * b.w;
        g.mat(K.galv, 0xe4e6e6, 0.5, 0.3);
        g.tube(
          [
            [x, b.H, hd - 1],
            [x, b.H + 1.4, hd - 1],
          ],
          0.03,
          4,
        );
        g.push();
        g.sub(x, b.H + 1.4, hd - 0.9, 0.6);
        g.lathe(
          0,
          0,
          [
            [0.02, 0],
            [0.3, 0.05],
            [0.42, 0.16],
          ],
          9,
        );
        g.pop();
      }
    }
    /* painted hoarding on some roofs facing the main roads */ if (b.sd % 23 === 0 && b.fl >= 3 && b.fl < 9 && !b.tile) {
      const c = Math.cos(b.yaw),
        s = Math.sin(b.yaw),
        hh = 3.1,
        y = b.H + 1.2 + hh;
      g.mat(K.paint, 0x5a544c, 0.6, 0.3);
      for (const q of [-2.4, 0, 2.4]) {
        g.box(q - 0.06, b.H, hd - 0.9, q + 0.06, y + hh, hd - 0.78);
        g.tube(
          [
            [q, y, hd - 0.85],
            [q, b.H, hd - 2.6],
          ],
          0.05,
          4,
        );
      }
      S.add(b.x + (hd - 0.75) * s, YB + y, b.z + (hd - 0.75) * c, c, -s, hh, hh, SIGN.hoard(b.sd % 8), 0.55);
    }
    yield 0;
  }
  yield* streetThings(g, f, S, ci, cj);
  wires(f, x0, z0, cs, R0);
  yield 0;
  yield* overhead(g, f, S, x0, z0, cs);
  yield 0;
  const add = (G, mat, k) => {
    if (!G.v) return;
    const m = new THREE.Mesh(G.geo(), mat);
    m.receiveShadow = true;
    m.castShadow = k !== 'fine';
    m.matrixAutoUpdate = false;
    if (k === 'fine') {
      m.layers.set(LAYER_NOREF);
      m.userData.fine = 1;
    }
    onceOnGPU(m.geometry);
    out.push(m);
  };
  add(f, MAT.kit, 'fine');
  yield 0;
  add(g, MAT.kit);
  yield 0;
  add(S, MAT.sign);
  if (!DET.length) DET.push(pair);
  return out;
}
/* sagging, tangled overhead cable: along the kerb, across the lane, knotted at the poles */
function wires(g, x0, z0, cs, R) {
  const ids = new Set();
  for (let i = Math.floor(x0 / 48); i <= Math.floor((x0 + cs) / 48); i++)
    for (let j = Math.floor(z0 / 48); j <= Math.floor((z0 + cs) / 48); j++) {
      const l = edgeGrid.cell(i, j);
      if (l) for (const k of l) ids.add(k);
    }
  const sag = (a, b, s, n = 5) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - s * 4 * t * (1 - t), lerp(a[2], b[2], t)]);
    }
    return o;
  };
  g.at(0, 0, 0, 0);
  for (const id of ids) {
    const e = MAP.edges[id];
    if (e.cls < 2 || e.cls === 5 || e.len < 26) continue;
    const m = edgeAt(e, e.len / 2, {});
    if (m.x < -260 && m.z > -1900 && m.x > -1500) {
    }
    if (m.x < -1500) continue;
    const RR = RNG(id * 97 + 5),
      n = Math.floor(e.len / 25),
      sd = RR.b(0.5) ? 1 : -1;
    let prev = null;
    for (let k = 0; k <= n; k++) {
      const a = edgeAt(e, 5 + (k * (e.len - 10)) / Math.max(1, n), {}),
        q_ = polesAt(e)[k];
      if (!q_) continue;
      const px = q_[0],
        pz = q_[1],
        sd = q_[2],
        inn = px >= x0 && px < x0 + cs && pz >= z0 && pz < z0 + cs,
        h = 7.2 + RR() * 1.2;
      if (inn) {
        const tone = RR.p([0x8a8f8c, 0x7f8378, 0x9a9c96, 0x6f7a78]);
        g.mat(K.paint, tone, 0.55, 0.25);
        g.lathe(
          px,
          pz,
          [
            [0.13, 0],
            [0.115, 0.9],
            [0.075, h + 0.5],
          ],
          7,
        );
        g.nearOnly(() => {
          /* yellow and black at the foot */ for (let q = 0; q < 4; q++) {
            g.mat(K.paint, q & 1 ? 0x1f1e1c : 0xd8a820, 0.55);
            g.lathe(
              px,
              pz,
              [
                [0.134 - q * 0.004, 0.25 + q * 0.22],
                [0.13 - q * 0.004, 0.47 + q * 0.22],
              ],
              7,
            );
          }
        });
        g.push();
        g.at(px, 0, pz, Math.atan2(a.dx, a.dz));
        g.mat(K.galv, 0xb9bcb8, 0.6, 0.5);
        g.box(-0.75, h, -0.05, 0.75, h + 0.1, 0.05);
        g.nearOnly(() => {
          g.mat(K.ceramic, RR.b(0.5) ? 0x6a3420 : 0xe4e2da, 0.7);
          for (const x of [-0.66, -0.4, 0.4, 0.66])
            g.lathe(
              x,
              0,
              [
                [0.03, h + 0.1],
                [0.044, h + 0.13],
                [0.024, h + 0.16],
                [0.04, h + 0.19],
                [0.012, h + 0.23],
              ],
              5,
            );
          g.mat(K.galv, 0xffffff, 0.6, 0.5);
          for (const e of [-1, 1])
            g.tube(
              [
                [e * 0.5, h + 0.02, 0],
                [0, h - 0.42, 0.06],
              ],
              0.014,
              3,
            );
        });
        if (RR.b(0.4)) {
          /* junction box: doors, hinges, a pipe down */ g.mat(K.paint, RR.p([0x8f938c, 0x5f7f6a, 0xa3a08e]), 0.5, 0.1);
          g.box(-0.28, 3.1, 0.1, 0.28, 4, 0.4);
          g.nearOnly(() => {
            g.box(-0.25, 3.13, 0.4, -0.005, 3.97, 0.415, 'b');
            g.box(0.005, 3.13, 0.4, 0.25, 3.97, 0.415, 'b');
            g.box(-0.31, 4, 0.08, 0.31, 4.03, 0.45, 'b');
            g.mat(K.galv, 0xffffff, 0.5, 0.5);
            g.tube(
              [
                [0.12, 3.12, 0.25],
                [0.12, 0.1, 0.16],
              ],
              0.022,
              4,
            );
          });
        }
        if (RR.b(0.3)) {
          /* pole transformer */ g.mat(K.paint, RR.p([0x6f7a72, 0x7c8288]), 0.5, 0.15);
          g.lathe(
            0.45,
            0,
            [
              [0.3, h - 1.6],
              [0.34, h - 1.5],
              [0.34, h - 0.5],
              [0.3, h - 0.4],
              [0.05, h - 0.35],
            ],
            9,
          );
          g.nearOnly(() => {
            for (let q = 0; q < 9; q++) {
              const w = (q / 9) * TAU;
              g.push();
              g.sub(0.45, 0, 0, w);
              g.box(-0.006, h - 1.42, 0.33, 0.006, h - 0.6, 0.42, 'btd');
              g.pop();
            }
            g.mat(K.ceramic, 0x6a3420, 0.7);
            for (const x of [0.33, 0.57])
              g.lathe(
                x,
                0,
                [
                  [0.03, h - 0.38],
                  [0.05, h - 0.3],
                  [0.026, h - 0.24],
                  [0.045, h - 0.18],
                  [0.01, h - 0.1],
                ],
                5,
              );
          });
        }
        g.pop();
        g.at(0, 0, 0, 0);
        /* a fat taped bundle down the pole, knots and drop loops */ g.mat(K.cable, 0xffffff, 0.5);
        g.nearOnly(() => {
          const sx = a.dx * 0.14,
            sz = a.dz * 0.14;
          g.tube(
            [
              [px + sx, h - 0.1, pz + sz],
              [px + sx * 1.1, h * 0.6, pz + sz * 1.1],
              [px + sx * 1.2, 2.3, pz + sz * 1.2],
            ],
            0.032,
            5,
            0.024,
          );
        });
        g.mat(K.rubber, 0x1a1918, 0.5);
        for (let q = 0; q < 2; q++) {
          const r = RR.r(0.18, 0.42),
            P = [];
          for (let t = 0; t <= 7; t++) {
            const w = (t / 7) * TAU;
            P.push([px + Math.cos(w) * r * a.dx + 0.08, h - 0.5 - q * 0.3 + Math.sin(w) * r, pz + Math.cos(w) * r * a.dz + 0.05]);
          }
          g.tube(P, 0.012, 3);
        }
        if (prev)
          for (let q = 0; q < 6; q++) {
            const o = (q - 2.5) * 0.26;
            g.mat(q === 3 ? K.cable : K.rubber, q === 3 ? 0xffffff : 0x1a1918, 0.5);
            g.tube(
              sag(
                [prev.x + a.dz * o, prev.h + (q & 1 ? 0.1 : -0.25 * (q >> 1)), prev.z - a.dx * o],
                [px + a.dz * o, h + (q & 1 ? 0.1 : -0.25 * (q >> 1)), pz - a.dx * o],
                RR.r(0.35, 1.05),
              ),
              q === 3 ? 0.03 : RR.r(0.01, 0.018),
              q === 3 ? 4 : 3,
            );
          }
        g.mat(K.rubber, 0x1a1918, 0.5);
        if (RR.b(0.75))
          for (let q = 0; q < RR.i(2, 5); q++) {
            const t = RR.r(-7, 7),
              y = RR.r(4.6, 7.6),
              qx = px - a.dz * (e.hw * 2 + RR.r(2, 3)) * sd + a.dx * t,
              qz = pz + a.dx * (e.hw * 2 + RR.r(2, 3)) * sd + a.dz * t;
            g.tube(sag([px, h - RR() * 0.5, pz], [qx, y, qz], RR.r(0.3, 0.9)), RR.r(0.009, 0.016), 3);
          }
      }
      prev = { x: px, z: pz, h };
    }
  }
}
/* ----- stream detail cells round the player: at most one new cell each frame ----- */
CITY.byCell = new Map();
CITY.queue = [];
function indexDetail() {
  const cs = CITY.dcs;
  for (let i = 0; i < MAP.nb; i++) {
    const k = Math.floor(MAP.bx[i] / cs) + ',' + Math.floor(MAP.bz[i] / cs);
    let c = CITY.byCell.get(k);
    if (!c) CITY.byCell.set(k, (c = []));
    c.push(i);
  }
}
function buildMarine() {
  /* sea-front row in groups of about 200 m */
  const G = new Map();
  for (let i = 0; i < MAP.nb; i++) {
    const b = bInfo(i);
    if (!b.marine) continue;
    const k = Math.floor(b.z / 260) + ',' + Math.floor(b.x / 520);
    let a = G.get(k);
    if (!a) G.set(k, (a = [new GB(40000), new FB(), new SB()]));
    marineBuilding(a[0], a[1], a[2], b, 0);
  }
  for (const [g, F, S] of G.values()) {
    const a = new THREE.Mesh(g.geo(), MAT.kit);
    a.castShadow = a.receiveShadow = true;
    scene.add(a);
    if (F.v) {
      const f = new THREE.Mesh(F.geo(), MAT.fac);
      f.castShadow = f.receiveShadow = true;
      scene.add(f);
    }
  }
}

/* hide far low-rise cells (haze has swallowed them); the mirror pass keeps an even shorter list */
function cullCity(x, z, k = 1) {
  for (const c of CITY.cells) {
    const d = hyp(c.c.x - x, c.c.z - z) - c.r;
    c.m.visible = d < (c.H > 34 ? 3400 : 1650) * k;
    c.m.castShadow = d < 90;
  }
}
