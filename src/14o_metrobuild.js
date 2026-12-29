/* ============================================================
   14o  THE METRO'S ROOMS: hall, gates, stairs and escalators, platform behind glass, the way up to the street. One builder for all three stations; the colour of
        the station, its name and its mural are chosen in the shader. The light of all lamps is worked out once per corner and stored there, so it costs nothing
   ============================================================ */
class MetroB extends RailB {
  constructor(n) {
    super(n);
    this.lb = new Buf(Uint8Array, 4096);
    this.ac = 0;
  }
  mat(...a) {
    this.ac = 0;
    return super.mat(...a);
  }
  /* in the colour of the station, k = shade */ acc(k = 1, rough = 0.35, layer = RK.plain) {
    this.mat(layer, [k, k, k], rough);
    this.ac = 1;
    return this;
  }
  vert(...a) {
    this.lb.p4(0, 0, 0, this.ac * 255);
    return super.vert(...a);
  }
  /* pictures: sign() from the railway's sheet, pic() from the metro's own; own: the row of the station you are in */
  sign(cx, cy, cz, rx, rz, hw, hh, cell, glow = 0, layer = 248) {
    return super.sign(cx, cy, cz, rx, rz, hw, hh, cell, glow, layer);
  }
  pic(cx, cy, cz, rx, rz, hw, hh, cell, glow = 0, own) {
    return super.sign(cx, cy, cz, rx, rz, hw, hh, cell, glow, own ? 249 : RK.atlas);
  }
  geo(lamps) {
    const G = super.geo(),
      n = this.v,
      A = this.lb.a.slice(0, n * 4);
    if (lamps) bakeLamps(lamps, G, A, n);
    G.setAttribute('aLi', new THREE.BufferAttribute(A, 4, true));
    return G;
  }
}
/* lamps: [x, y, z, strength, zone]; all shine downwards. zone 0 hall and corridor, 1 platform. What bounces back from floor and walls is a constant per zone */
const MAMB = [0.2, 0.2];
function bakeLamps(L, G, A, n) {
  const P = G.attributes.position.array,
    N = G.attributes.normal.array,
    C = G.attributes.aCol.array,
    Z = [L.filter(l => !l[4]), L.filter(l => l[4])];
  for (const z of Z) z.sort((a, b) => a[2] - b[2]);
  for (let i = 0; i < n; i++) {
    const x = P[i * 3],
      y = P[i * 3 + 1],
      z = P[i * 3 + 2],
      nx = N[i * 4] / 127,
      ny = N[i * 4 + 1] / 127,
      nz = N[i * 4 + 2] / 127,
      low = y < MY.pc + 0.02,
      well = low && y > MY.plat + 0.1 && Math.abs(x) < 2.35 && ((z > -14.3 && z < -1.9) || (z > 9.9 && z < 22.3));
    let e = 0;
    for (const k of well ? [0, 1] : [low ? 1 : 0]) {
      const q = Z[k],
        f = well ? (k ? sat((MY.plat + 3.5 - y) / 3.5) : sat((y - MY.plat - 0.5) / 4)) : 1;
      let a = 0,
        b = q.length;
      while (a < b) {
        const m = (a + b) >> 1;
        q[m][2] < z - 9 ? (a = m + 1) : (b = m);
      }
      for (; a < q.length && q[a][2] < z + 9; a++) {
        const l = q[a],
          dx = l[0] - x,
          dy = l[1] - y,
          dz = l[2] - z,
          d2 = dx * dx + dy * dy + dz * dz + 0.25;
        if (d2 > 110) continue;
        const d = Math.sqrt(d2),
          c1 = ((nx * dx + ny * dy + nz * dz) / d) * 0.85 + 0.15,
          c2 = dy / d;
        if (c1 > 0 && c2 > 0) e += ((l[3] * c1 * (0.25 + 0.75 * c2)) / d2) * f;
      }
    }
    const am = MAMB[low ? 1 : 0] * (ny < -0.5 ? 1.75 : ny > 0.5 ? 0.8 : 1.15),
      s = (e + am) * (0.4 + (0.6 * C[i * 4 + 3]) / 255),
      t = low ? [0.97, 1, 1.04] : [1.04, 1, 0.93];
    for (let k = 0; k < 3; k++) A[i * 4 + k] = Math.min(255, Math.sqrt((s * t[k]) / 4) * 255);
  }
}
const STEEL = [RK.inox, 0xc9ced1, 0.42, 0.85],
  DSTEEL = [RK.paint, 0x2c3033, 0.5, 0.3],
  ENAM = 0xe9e7df,
  GRAN = [RK.granite, 0xb9b4aa, 0.42],
  GRAND = [RK.granite, 0x4c4a4b, 0.4];
/* breaks from a to b about d apart, with some that must be there */
const breaks = (a, b, d, must = []) => {
  const M = [a, ...must.filter(m => m > a + 0.01 && m < b - 0.01).sort((x, y) => x - y), b],
    o = [a];
  for (let i = 1; i < M.length; i++) {
    const n = Math.max(1, Math.round((M[i] - M[i - 1]) / d));
    for (let k = 1; k <= n; k++) o.push(lerp(M[i - 1], M[i], k / n));
  }
  return o;
};
/* a level sheet of slabs. f(x, z) sets the material of a slab, or returns false for none. up = 1 floor, -1 ceiling */
function sheet(g, xs, zs, y, up, f) {
  for (let j = 0; j < zs.length - 1; j++)
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i],
        b = xs[i + 1],
        c = zs[j],
        d = zs[j + 1];
      if (f((a + b) / 2, (c + d) / 2) === false) continue;
      up > 0 ? g.quad([a, y, d], [b, y, d], [b, y, c], [a, y, c]) : g.quad([a, y, c], [b, y, c], [b, y, d], [a, y, d]);
    }
}
/* a wall of enamel panels from A to B, seen with A on the left. rows: [y0, y1, material or 'acc' + shade]; gaps: [u0, u1, height of the opening] */
const WROW = h => [
  [0, 0.15, GRAND],
  [0.15, 1.02, [RK.plain, ENAM, 0.28]],
  [1.02, 1.09, 1],
  [1.09, 2.28, [RK.plain, 0xf1efe8, 0.28]],
  [2.28, 2.6, 0.62],
  [2.6, h, [RK.perf, 0xd9dad6, 0.5, 0.1]],
];
function mwall(g, A, B, y, h, gaps = [], rows = WROW(h), pw = 1.2) {
  const l = hyp(B[0] - A[0], B[1] - A[1]),
    ux = (B[0] - A[0]) / l,
    uz = (B[1] - A[1]) / l,
    nx = -uz,
    nz = ux,
    P = (u, v, d = 0) => [A[0] + ux * u + nx * d, y + v, A[1] + uz * u + nz * d],
    cuts = breaks(
      0,
      l,
      pw,
      gaps.flatMap(q => [q[0], q[1]]),
    );
  const open = (u, v) => gaps.some(q => u > q[0] && u < q[1] && v < q[2]);
  g.mat(RK.plain, 0x26282a, 0.8);
  g.ao = 0.8;
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i],
      b = cuts[i + 1],
      m = (a + b) / 2;
    let y0 = 0;
    for (const q of gaps) if (m > q[0] && m < q[1]) y0 = q[2];
    if (y0 < h) g.quad(P(a, y0, -0.01), P(b, y0, -0.01), P(b, h, -0.01), P(a, h, -0.01));
  }
  for (const [y0, y1, M] of rows)
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i],
        b = cuts[i + 1],
        k = 0.97 + 0.06 * hash(i * 7 + y0 * 91 + l);
      if (open((a + b) / 2, (y0 + y1) / 2)) continue;
      if (typeof M === 'number') g.acc(M * k);
      else {
        g.mat(...M);
        g.col = g.col.map(v => v * k);
      }
      const e = y1 - y0 > 0.2 ? 0.005 : 0,
        lo = y0 < 0.2 ? 0.55 : 0.9,
        hi = y1 > h - 0.1 ? 0.75 : 1;
      g.quadA(P(a + 0.005, y0 + e), P(b - 0.005, y0 + e), P(b - 0.005, y1 - e), P(a + 0.005, y1 - e), [lo, lo, hi, hi]);
    }
  g.ao = 1;
  /* the sides and the head of an opening */ for (const [a, b, t] of gaps) {
    g.mat(...STEEL);
    const f = (u0, v0, u1, v1) => {
      const p = [P(u0, v0, -0.42), P(u0, v0, 0.015), P(u1, v1, 0.015), P(u1, v1, -0.42)];
      g.quad(...p);
    };
    f(a, t, a, 0);
    f(b, 0, b, t);
    f(b, t, a, t);
  }
}
/* ---------- steps and escalators. Frame: origin at the middle of the upper edge, +z down the flight ---------- */
function flight(g, gl, D, o = {}) {
  const T = MRUN(D),
    q = stairT(D),
    hw = STW,
    zs = [];
  let t = q.t0,
    y = 0; /* the stairs: tread, riser, a dark strip at the edge */
  const tread = (z0, z1, yy) => {
    g.mat(RK.granite, 0xa9a59c, 0.5);
    g.quadA([-hw, yy, z1], [hw, yy, z1], [hw, yy, z0], [-hw, yy, z0], [1, 1, 0.72, 0.72]);
    g.mat(RK.vinyl, 0xd9a514, 0.7);
    g.quad([-hw, yy + 0.003, z1], [hw, yy + 0.003, z1], [hw, yy + 0.003, z1 - 0.045], [-hw, yy + 0.003, z1 - 0.045]);
  };
  const rise = (z, y0, y1) => {
    g.mat(RK.granite, 0x85817a, 0.5);
    g.quadA([-hw, y0, z], [hw, y0, z], [hw, y1, z], [-hw, y1, z], [0.6, 0.6, 0.95, 0.95]);
  };
  tread(0, t, 0);
  for (let i = 0; i < q.n; i++) {
    rise(t, y - q.h, y);
    y -= q.h;
    const t1 = t + (i === q.n - 1 ? T - t : q.g + (i === q.k - 1 ? 1.25 : 0));
    tread(t, t1, y);
    t = t1;
  }
  /* handrails in the middle and on the inner sides */ const rail = (x, r = 0.021) => {
    const P = [];
    for (let u = 0.1; u < T; u += T / 14) P.push([x, stairY(u, D) + 0.92, u]);
    P.push([x, stairY(T, D) + 0.92, T]);
    g.mat(RK.polish, 0xd2d7da, 0.28, 0.95);
    g.tube(P, r, 8);
    for (let i = 0; i < P.length; i += 2)
      g.tube(
        [
          [x, P[i][1] - 0.92, P[i][2]],
          [x, P[i][1], P[i][2]],
        ],
        0.016,
        6,
      );
  };
  rail(0);
  for (const s of [-1, 1]) {
    const P = [];
    for (let u = 0.3; u < T; u += T / 14) P.push([s * (hw - 0.06), stairY(u, D) + 0.92, u]);
    g.mat(RK.polish, 0xd2d7da, 0.28, 0.95);
    g.tube(P, 0.019, 7);
  }
  /* escalators: decks, skirts, glass, moving rail; the steps themselves are drawn by drawMetro */
  const pts = [];
  for (const u of [-0.55, 0, 0.6, 0.85, 1.0, 1.2, 1.4, 1.65, 2.2]) pts.push(u);
  const e = 1.2 + D / TAN30;
  for (let u = 3.2; u < e - 1.2; u += 1.0) pts.push(u);
  for (const u of [-1.0, -0.45, -0.2, 0, 0.2, 0.45, 0.8, 1.3, 1.85]) pts.push(e + u);
  const path = (dy, a = -9, b = 99) =>
    pts
      .filter(u => u >= a && u <= b)
      .map(u => ({ x: 0, y: escY(u, D) + dy, z: u, rx: 1, rz: 0 }))
      .reverse(); /* uphill, so that right is +x */
  for (const c of [-ESCX, ESCX]) {
    for (const s of [-1, 1]) {
      const x = c + s * (EW + 0.02),
        X = c + s * 0.6,
        F = s > 0;
      g.mat(...STEEL);
      /* skirt and deck */ const prof = [
        [x, -0.3],
        [x, 0.05],
        [lerp(x, X, 0.25), 0.11],
        [X, 0.12],
        [X, -0.3],
      ];
      g.sweep(path(0), F ? prof : prof.slice().reverse());
      /* yellow brushes along the skirt */ g.mat(RK.vinyl, 0x1b1c1d, 0.8);
      const br = [
        [x - s * 0.004, 0.012],
        [x - s * 0.022, 0.016],
        [x - s * 0.022, 0.034],
        [x - s * 0.004, 0.04],
      ];
      g.sweep(path(0, 0.5, e + 0.8), F ? br : br.slice().reverse());
      const gx = c + s * 0.54;
      gl.mat(RK.plain, 0xdfeeee, 0.06);
      const pn = [
        [gx, 0.115],
        [gx, 0.9],
      ];
      gl.sweep(path(0, -0.3, e + 1.6), pn);
      gl.sweep(path(0, -0.3, e + 1.6), pn.slice().reverse());
      g.mat(RK.vinyl, 0x101112, 0.55);
      const HR = [
        [-0.035, 0],
        [-0.035, 0.025],
        [-0.02, 0.042],
        [0.02, 0.042],
        [0.035, 0.025],
        [0.035, 0],
        [0.018, -0.008],
        [-0.018, -0.008],
      ].map(p => [gx + p[0], p[1] + 0.9]);
      g.sweep(path(0, -0.3, e + 1.6), HR, { closed: true });
      for (const [u, d] of [
        [-0.3, -1],
        [e + 1.3, 1],
      ]) {
        const y0 = escY(u, D) + 0.5,
          R = 0.4,
          P = [];
        const zz = d > 0 ? Math.max(...pts.filter(q => q <= e + 1.6)) : Math.min(...pts.filter(q => q >= -0.3));
        for (let k = 0; k <= 8; k++) {
          const a = (k / 8) * PI;
          P.push([gx, y0 + R * Math.cos(a) + 0.015, zz + d * R * Math.sin(a)]);
        }
        g.tube(P, 0.034, 7);
        gl.mat(RK.plain, 0xdfeeee, 0.06);
        const b = gl.v;
        gl.vert(gx, y0, zz, 1, 0, 0, 0, 0);
        for (let k = 0; k <= 8; k++) {
          const a = (k / 8) * PI;
          gl.vert(gx, y0 + (R - 0.02) * Math.cos(a), zz + d * (R - 0.02) * Math.sin(a), 1, 0, 0, 0, 0);
        }
        for (let k = 0; k < 8; k++) {
          gl.tri(b, b + 1 + k, b + 2 + k);
          gl.tri(b, b + 2 + k, b + 1 + k);
        }
      }
    }
    /* landing plates with their combs */ for (const [a, b, yy] of [
      [-0.1, 0.78, 0],
      [e + 0.42, T, -D],
    ]) {
      g.mat(RK.chequer, 0xaab0b3, 0.4, 0.75);
      g.quad([c - EW, yy + 0.006, b], [c + EW, yy + 0.006, b], [c + EW, yy + 0.006, a], [c - EW, yy + 0.006, a]);
      g.mat(RK.paint, 0xe0ac16, 0.5);
      const z = yy ? a : b,
        w = yy ? 0.05 : -0.05;
      g.quad(
        [c - EW, yy + 0.009, Math.max(z, z + w)],
        [c + EW, yy + 0.009, Math.max(z, z + w)],
        [c + EW, yy + 0.009, Math.min(z, z + w)],
        [c - EW, yy + 0.009, Math.min(z, z + w)],
      );
    }
    /* the gap between steps and stairs is closed */ g.mat(...STEEL);
    const s = Math.sign(c),
      gs = [
        [s * hw, 0.06],
        [s * (ESCX - 0.6), 0.12],
      ];
    g.sweep(path(0), s > 0 ? gs : gs.slice().reverse());
    const dn = [
      [s * (hw + 0.001), -0.6],
      [s * (hw + 0.001), 0.06],
    ];
    g.sweep(path(0, -0.1), s > 0 ? dn : dn.slice().reverse());
  }
}
const flightAt = (g, B) => {
  const [x, z] = bankPt(B, 0, 0);
  return g.at(x, B.y, z, B.ax === 'z' ? (B.d > 0 ? 0 : PI) : B.d > 0 ? PI / 2 : -PI / 2);
};
/* a glass balustrade with a steel rail, from A to B */
function balus(g, gl, A, B, y, h = 1.08) {
  const l = hyp(B[0] - A[0], B[1] - A[1]),
    n = Math.max(1, Math.round(l / 1.3)),
    P = (t, v) => [lerp(A[0], B[0], t), y + v, lerp(A[1], B[1], t)];
  g.mat(...STEEL);
  g.tube([P(0, h), P(1, h)], 0.026, 8);
  for (let i = 0; i <= n; i++) {
    const p = P(i / n, 0);
    g.bx(p[0], y, p[2], 0.045, h, 0.045, 'd');
  }
  g.tube([P(0, 0.06), P(1, 0.06)], 0.03, 6);
  gl.mat(RK.plain, 0xdfeeee, 0.06);
  for (let i = 0; i < n; i++) {
    const a = (i + 0.06) / n,
      b = (i + 0.94) / n;
    gl.quad(P(a, 0.1), P(b, 0.1), P(b, h - 0.06), P(a, h - 0.06));
    gl.quad(P(b, 0.1), P(a, 0.1), P(a, h - 0.06), P(b, h - 0.06));
  }
}
/* ---------- where the lamps hang ---------- */
const MDOOR = Array.from({ length: 16 }, (_, j) => -39.375 + j * 5.25); /* doors along the platform, Z */
function metroLamps() {
  const L = [];
  for (let z = -25; z < 20; z += 2) for (const x of [-6.3, -3.1, 3.1, 6.3]) L.push([x, MY.hc - 0.05, z, 2.75, 0]);
  for (let z = -44; z < 45; z += 2) for (const x of [-3.35, 3.35]) L.push([x, MY.pc - 0.05, z, 6.6, 1]);
  for (let z = -44; z < 45; z += 2) for (const x of [-4.62, 4.62]) L.push([x, MY.plat + 2.2, z, 0.9, 1]);
  return L;
}
const entLamps = v => {
  const L = [];
  if (v) {
    for (let x = 9; x < 20; x += 2) L.push([x, MY.cc - 0.05, -18, 3.4, 0]);
    for (let z = -15; z < -7; z += 2) L.push([18.1, MY.cc - 0.05, z, 3.4, 0]);
  } else for (let x = 9; x < 17.5; x += 2) L.push([x, MY.cc - 0.05, -18, 3.4, 0]);
  const B = MENT[v].pit;
  for (let t = 1; t < MRUN(B.D); t += 1.5)
    for (const w of [-2.1, 2.1]) {
      const p = bankPt(B, t, w);
      L.push([p[0], bankY(B, t, 2) + 2.1, p[1], 1.1, 0]);
    }
  return L;
};
/* ---------- the hall: tickets, checks, gates, the ways down ---------- */
const GATES = Array.from({ length: 7 }, (_, i) => -3.75 + i * 0.9).concat([2.9]); /* X of the gate cabinets; the last gap is the wide one */
function metroHall(g, gl) {
  const y = MY.hall,
    h = MY.hc - y,
    [z0, z1] = MHZ,
    hole = (x, z) => Math.abs(x) < 2.2 && ((z > -9.6 && z < -2) || (z > 10 && z < 17.6)),
    xs = breaks(-MHX, MHX, 1, [-2.2, 2.2]),
    zs = breaks(z0, z1, 1, [-9.6, -2, 10, 17.6]);
  sheet(g, xs, zs, y, 1, (x, z) => {
    if (hole(x, z)) return false;
    const edge = Math.abs(x) > 7.1 || z < z0 + 1 || z > z1 - 1,
      k = 0.95 + 0.08 * hash(Math.round(x * 2) * 31 + Math.round(z * 2) * 7);
    g.mat(...(edge ? GRAND : GRAN));
    g.col = g.col.map(v => v * k);
    g.ao = edge ? 0.75 : 1;
  });
  g.ao = 1;
  /* the yellow way for blind feet: from the corridor to the wide gate and on to both flights */ g.mat(RK.tactile, 0xffffff, 0.5);
  const strip = (a, b, c, d) =>
    g.quad(
      [Math.min(a, c), y + 0.006, Math.max(b, d)],
      [Math.max(a, c), y + 0.006, Math.max(b, d)],
      [Math.max(a, c), y + 0.006, Math.min(b, d)],
      [Math.min(a, c), y + 0.006, Math.min(b, d)],
    );
  strip(2.2, -18.15, 8, -17.85);
  strip(2.19, -17.85, 2.49, 9.2);
  strip(-1.6, 9.2, 2.49, 9.5);
  strip(-1.6, -1.4, 2.19, -1.1);
  /* ceiling: perforated panels, slats down the middle, four lines of light */ const lines = [-6.3, -3.1, 3.1, 6.3];
  sheet(g, breaks(-MHX, MHX, 1, [-6.4, -6.2, -3.2, -3, 3, 3.2, 6.2, 6.4]), breaks(z0, z1, 1.2), MY.hc, -1, (x, z) => {
    if (lines.some(l => Math.abs(x - l) < 0.11)) return false;
    Math.abs(x) < 3 ? g.mat(RK.louvre, 0xe8e6de, 0.5) : g.mat(RK.perf, 0xe4e3dc, 0.5);
  });
  for (const l of lines) {
    g.mat(...DSTEEL);
    g.box(l - 0.1, MY.hc - 0.02, z0, l + 0.1, MY.hc + 0.06, z1, 'tdfb');
    for (let z = z0 + 0.1; z < z1 - 1; z += 2.4) {
      g.mat(RK.plain, 0xfff1dc, 0.3, 0, 0.3);
      g.box(l - 0.055, MY.hc - 0.012, z, l + 0.055, MY.hc + 0.03, z + 2.28, 't');
    }
  }
  /* walls */ const R = WROW(h);
  mwall(g, [-MHX, z1], [-MHX, z0], y, h, [], R);
  mwall(g, [MHX, z0], [MHX, z1], y, h, [[z0 * -1 - 20.2, z0 * -1 - 15.8, 2.72]], R);
  mwall(g, [-MHX, z0], [MHX, z0], y, h, [], R);
  mwall(g, [MHX, z1], [-MHX, z1], y, h, [], R);
  /* the mural opposite the corridor, a row per station; the name on every wall */ g.mat(...STEEL);
  g.bev(-MHX, y + 0.84, -25.55, -MHX + 0.05, y + 2.96, -13.0, 0.015, 'l');
  g.pic(-MHX + 0.054, y + 1.9, -19.28, 0, -1, 6.18, 0.98, MCELL.mural, 0.012, 1);
  for (const [x, z, rx, rz] of [
    [-MHX + 0.012, 4, 0, -1],
    [MHX - 0.012, 4, 0, 1],
    [MHX - 0.012, -8, 0, 1],
    [2.6, z0 + 0.012, 1, 0],
    [0, z1 - 0.012, -1, 0],
  ])
    g.pic(x, y + 2.44, z, rx, rz, 1.86, 0.135, MCELL.name, 0.02, 1);
  /* columns with a bright collar */ for (const x of [-4.6, 4.6])
    for (const z of [-22.6, -7.2, 0.4, 8, 15.6]) {
      g.mat(...STEEL);
      g.lathe(
        x,
        z,
        [
          [0.46, y],
          [0.46, y + 0.1],
          [0.42, y + 0.13],
        ],
        24,
      );
      g.mat(RK.plain, 0xf0eee7, 0.25);
      g.lathe(
        x,
        z,
        [
          [0.41, y + 0.13],
          [0.41, y + 2.44],
        ],
        24,
      );
      g.acc(0.9, 0.3);
      g.lathe(
        x,
        z,
        [
          [0.415, y + 2.0],
          [0.425, y + 2.02],
          [0.425, y + 2.26],
          [0.415, y + 2.28],
        ],
        24,
      );
      g.mat(RK.plain, 0xfff0d8, 0.3, 0, 0.13);
      g.lathe(
        x,
        z,
        [
          [0.4, y + 2.44],
          [0.4, y + 2.52],
        ],
        24,
      );
      g.mat(RK.plain, 0xf0eee7, 0.3);
      g.lathe(
        x,
        z,
        [
          [0.41, y + 2.52],
          [0.47, y + 2.8],
          [0.66, y + 3.02],
          [0.95, MY.hc],
        ],
        24,
      );
    }
  /* gates: seven cabinets, one wide passage, glass beside them */ for (const x of GATES) {
    g.mat(...STEEL);
    g.bev(x - 0.13, y, MGZ - 0.75, x + 0.13, y + 0.94, MGZ + 0.75, 0.05, 'd');
    g.mat(RK.plain, 0x0c0f11, 0.12);
    g.bev(x - 0.115, y + 0.94, MGZ - 0.72, x + 0.115, y + 0.985, MGZ + 0.72, 0.012, 'd');
    for (const d of [-1, 1]) {
      g.acc(1, 0.3);
      g.bx(x, y + 0.2, MGZ + d * 0.752, 0.2, 0.55, 0.01);
      g.mat(RK.plain, d < 0 ? 0x35e07a : 0xff4a30, 0.3, 0, d < 0 ? 0.1 : 0.06);
      g.quad(
        [x - 0.05 * -d, y + 0.8, MGZ + d * 0.762],
        [x + 0.05 * -d, y + 0.8, MGZ + d * 0.762],
        [x + 0.05 * -d, y + 0.88, MGZ + d * 0.762],
        [x - 0.05 * -d, y + 0.88, MGZ + d * 0.762],
      );
      g.mat(RK.plain, 0x4fb7ff, 0.3, 0, 0.06);
      g.quad(
        [x - 0.07, y + 0.988, MGZ + d * 0.5 + 0.07],
        [x + 0.07, y + 0.988, MGZ + d * 0.5 + 0.07],
        [x + 0.07, y + 0.988, MGZ + d * 0.5 - 0.07],
        [x - 0.07, y + 0.988, MGZ + d * 0.5 - 0.07],
      );
    }
  }
  balus(g, gl, [-7.95, MGZ], [-3.9, MGZ], y, 1.2);
  balus(g, gl, [3.05, MGZ], [5.2, MGZ], y, 1.2);
  /* the counter: steel below, glass above, a lit sign on top */ {
    const a = 5.2,
      b = 7.98,
      c = MGZ - 1.25,
      d = MGZ + 1.25;
    g.mat(...STEEL);
    for (const [x0, zz0, x1, zz1] of [
      [a, c, b, c + 0.08],
      [a, d - 0.08, b, d],
      [a, c, a + 0.08, d],
    ])
      g.box(x0, y, zz0, x1, y + 0.98, zz1);
    g.mat(RK.granite, 0x2f2d2e, 0.25);
    g.bev(a - 0.1, y + 0.98, c - 0.14, b, y + 1.02, c + 0.3, 0.012);
    g.bev(a - 0.1, y + 0.98, d - 0.3, b, y + 1.02, d + 0.14, 0.012);
    g.mat(...STEEL);
    for (const [x, z] of [
      [a + 0.04, c + 0.04],
      [a + 0.04, d - 0.04],
      [6.6, c + 0.04],
      [6.6, d - 0.04],
    ])
      g.bx(x, y + 1.0, z, 0.05, 1.32, 0.05);
    g.acc(0.8, 0.35);
    g.bev(a - 0.06, y + 2.3, c - 0.06, b, y + 2.62, d + 0.06, 0.03);
    gl.mat(RK.plain, 0xdfeeee, 0.06);
    for (const [p, q] of [
      [
        [a + 0.06, c + 0.04],
        [6.58, c + 0.04],
      ],
      [
        [6.62, c + 0.04],
        [b, c + 0.04],
      ],
      [
        [a + 0.06, d - 0.04],
        [6.58, d - 0.04],
      ],
      [
        [6.62, d - 0.04],
        [b, d - 0.04],
      ],
      [
        [a + 0.04, c + 0.06],
        [a + 0.04, d - 0.06],
      ],
    ]) {
      const V = (e, v) => [e[0], y + v, e[1]];
      gl.quad(V(p, 1.18), V(q, 1.18), V(q, 2.3), V(p, 2.3));
      gl.quad(V(q, 1.18), V(p, 1.18), V(p, 2.3), V(q, 2.3));
    }
    g.pic(6.56, y + 2.46, c - 0.066, -1, 0, 1.12, 0.14, MCELL.care, 0.14);
    g.pic(6.56, y + 2.46, d + 0.066, 1, 0, 1.12, 0.14, MCELL.care, 0.14);
    g.pic(a - 0.066, y + 2.46, MGZ, 0, 1, 1.05, 0.13, MCELL.care, 0.14);
    g.mat(RK.paint, 0xd9d5c8, 0.5);
    g.bev(a + 0.4, y, MGZ - 0.45, b, y + 0.76, MGZ + 0.45, 0.02, 'd');
    g.mat(RK.plain, 0x10161c, 0.2);
    for (const z of [-0.3, 0.3]) g.bx(6.5, y + 0.8, MGZ + z, 0.4, 0.28, 0.04);
  }
  /* ticket machines, the plan of the line */ for (const [i, x] of [-6.6, -5.3, -4.0].entries()) {
    g.at(x, y, z0, 0);
    g.mat(RK.plain, 0xe8e6de, 0.35);
    g.bev(-0.46, 0, 0, 0.46, 1.92, 0.52, 0.035, 'b');
    g.acc(0.95, 0.35);
    g.bev(-0.46, 1.92, 0, 0.46, 2.2, 0.56, 0.03, 'b');
    g.pic(0, 2.06, 0.564, 1, 0, 0.42, 0.1, MCELL.tickets, 0.16);
    g.mat(RK.plain, 0x0b0e11, 0.15);
    g.bev(-0.36, 1.02, 0.52, 0.36, 1.62, 0.535, 0.01);
    g.pic(0, 1.32, 0.538, 1, 0, 0.33, 0.27, MCELL.screen, 0.1);
    g.mat(...DSTEEL);
    g.bx(-0.18, 0.74, 0.525, 0.26, 0.16, 0.03);
    g.bx(0.22, 0.74, 0.525, 0.14, 0.1, 0.03);
    g.mat(RK.plain, 0x39e07a, 0.3, 0, 0.12);
    g.bx(0.22, 0.86, 0.53, 0.1, 0.012, 0.02);
    void i;
  }
  g.at(0, 0, 0);
  g.mat(...STEEL);
  g.bev(-2.7, y + 0.92, z0, 0.9, y + 2.12, z0 + 0.05, 0.012, 'b');
  g.pic(-0.9, y + 1.52, z0 + 0.055, 1, 0, 1.74, 0.55, MCELL.map, 0.05);
  /* snacks in the corner */ g.at(5.6, y, -24.4, 0);
  g.acc(0.85, 0.4);
  g.bev(-1.9, 0, 0.55, 1.9, 0.98, 1.0, 0.03, 'd');
  g.mat(RK.granite, 0x2f2d2e, 0.25);
  g.bev(-1.98, 0.98, 0.45, 1.98, 1.03, 1.08, 0.012);
  g.mat(RK.plain, 0xf0eee7, 0.4);
  g.box(-1.95, 0, -1.55, 1.95, 2.7, -1.45, 'b');
  g.acc(0.7, 0.4);
  g.bev(-2.0, 2.3, 0.5, 2.0, 2.74, 1.0, 0.04);
  g.pic(0, 2.52, 1.006, 1, 0, 1.7, 0.17, MCELL.snack, 0.16);
  for (const x of [-1.9, 1.9]) {
    g.mat(...STEEL);
    g.bx(x, 1.0, 0.75, 0.05, 1.3, 0.05);
  }
  g.mat(RK.paint, 0xb9a98c, 0.5);
  for (const yy of [1.25, 1.65, 2.05]) {
    g.box(-1.8, yy, -1.46, 1.8, yy + 0.03, -1.18);
    for (let i = 0; i < 22; i++) {
      const x = -1.7 + i * 0.16,
        k = hash(i * 3 + yy * 77),
        w = 0.1 + 0.03 * k;
      g.mat(RK.vinyl, [0xc23a2a, 0xe0a51e, 0x2f7a45, 0x2a5f9e, 0xd8d2c2, 0x7a3a86][(k * 6) | 0], 0.5);
      k < 0.5
        ? g.bx(x, yy + 0.03, -1.32, w, 0.14 + 0.12 * k, 0.1)
        : g.lathe(
            x,
            -1.32,
            [
              [0.04, yy + 0.03],
              [0.042, yy + 0.18],
              [0.018, yy + 0.22],
              [0.018, yy + 0.25],
            ],
            8,
          );
    }
  }
  g.mat(...STEEL);
  g.bev(-1.5, 1.03, 0.6, -0.85, 1.48, 0.98, 0.04);
  g.mat(RK.plain, 0x101214, 0.2);
  g.bx(-1.18, 1.1, 0.985, 0.3, 0.16, 0.01);
  g.mat(RK.paint, 0xd8d2c2, 0.4);
  for (let i = 0; i < 5; i++)
    g.lathe(
      -0.6 + i * 0.1,
      0.8,
      [
        [0.026, 1.03],
        [0.036, 1.12],
      ],
      10,
    );
  gl.mat(RK.plain, 0xdfeeee, 0.06);
  gl.box(0.1, 1.03, 0.62, 1.7, 1.42, 0.99);
  for (let i = 0; i < 12; i++) {
    g.mat(RK.slats, i & 1 ? 0xffd9a0 : 0xffbb70, 0.7);
    g.bev(0.2 + (i % 6) * 0.25, 1.05 + (i > 5 ? 0.17 : 0), 0.72, 0.38 + (i % 6) * 0.25, 1.12 + (i > 5 ? 0.17 : 0), 0.9, 0.02);
  }
  g.at(0, 0, 0);
  /* security: a frame to walk through, the box for bags */ g.at(5.7, y, -18, PI / 2);
  g.mat(RK.plain, 0xd4d6d3, 0.4);
  for (const s of [-1, 1]) g.bev(s * 0.6 - 0.09, 0, -0.28, s * 0.6 + 0.09, 2.12, 0.28, 0.03, 'd');
  g.bev(-0.69, 2.12, -0.28, 0.69, 2.34, 0.28, 0.03);
  g.mat(RK.plain, 0x36e07c, 0.3, 0, 0.16);
  g.bx(0, 2.2, 0.285, 0.16, 0.06, 0.01);
  g.at(5.4, y, -15.0, 0);
  g.mat(RK.plain, 0xcfd2d0, 0.4);
  g.bev(-0.42, 0.3, -0.75, 0.42, 1.36, 0.75, 0.05, 'd');
  g.mat(...DSTEEL);
  g.box(-0.4, 0.22, -1.35, 0.4, 0.62, 1.35, 'd');
  g.box(-0.4, 0, -1.2, 0.4, 0.22, 1.2, 'td');
  g.mat(RK.vinyl, 0x131415, 0.7);
  g.quad([-0.34, 0.625, 1.34], [0.34, 0.625, 1.34], [0.34, 0.625, -1.34], [-0.34, 0.625, -1.34]);
  g.at(0, 0, 0);
  /* seats, bins, green in the paid part */ const F = (k, x, z, t) => {
    g.at(x, y, z, t);
    FURN[k](g);
    g.at(0, 0, 0);
  };
  F('seats', -7.4, 2.2, PI / 2);
  F('seats', -7.4, 5.2, PI / 2);
  F('seats', 7.4, 2.2, -PI / 2);
  F('seats', 7.4, 5.2, -PI / 2);
  F('bins', 7.6, -5.2, -PI / 2);
  F('bins', -7.6, 8.6, PI / 2);
  F('bins', -2.2, -25.6, 0);
  for (const [x, z] of [
    [-6.9, 11.4],
    [6.9, 11.4],
    [-6.9, -4],
    [-2.4, 19.2],
    [2.4, 19.2],
  ]) {
    g.at(x, y, z, hash(x + z) * 6);
    g.mat(RK.granite, 0x5b5856, 0.35);
    g.lathe(
      0,
      0,
      [
        [0.26, 0],
        [0.36, 0.52],
        [0.38, 0.56],
        [0.33, 0.56],
        [0.32, 0.5],
      ],
      16,
    );
    g.mat(RK.soil, 0x8a7a66, 0.8);
    g.disc(0, 0.5, 0, 0.32, 12);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4,
        r = 0.1 + 0.02 * i,
        H = 1.45 - i * 0.045,
        c = Math.cos(a),
        s = Math.sin(a),
        w = 0.065,
        L = 0.3 + 0.018 * i,
        b = [c * r * 0.5, 0.5, s * r * 0.5],
        m = [c * r * 1.6, H, s * r * 1.6],
        e = [c * (r * 1.6 + L), H - 0.1 - 0.012 * i, s * (r * 1.6 + L)];
      g.mat(RK.leaf, 0x4d7a3a, 0.5);
      g.tube([b, m], 0.008, 4);
      const Q = [
        [m[0] - s * w * 0.3, m[1], m[2] + c * w * 0.3],
        [lerp(m[0], e[0], 0.5) - s * w, lerp(m[1], e[1], 0.5) + 0.05, lerp(m[2], e[2], 0.5) + c * w],
        e,
        [lerp(m[0], e[0], 0.5) + s * w, lerp(m[1], e[1], 0.5) + 0.05, lerp(m[2], e[2], 0.5) - c * w],
      ];
      g.quad(Q[0], Q[1], Q[2], Q[3]);
      g.quad(Q[3], Q[2], Q[1], Q[0]);
    }
    g.at(0, 0, 0);
  }
  /* the ways down: glass round the openings, a sign over each, boards with the next trains over the gates */ for (const B of MBANK) {
    const a = B.z,
      b = B.z + B.d * 7.6;
    for (const s of [-1, 1]) balus(g, gl, [s * 2.27, Math.min(a, b)], [s * 2.27, Math.max(a, b)], y);
    balus(g, gl, [-2.27, b + B.d * 0.05], [2.27, b + B.d * 0.05], y);
    g.mat(...STEEL);
    /* edge of the slab */ const e = (p, q) => {
      g.quad([p[0], MY.pc, p[1]], [q[0], MY.pc, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]);
    };
    g.mat(RK.plain, 0xe9e7df, 0.35);
    const l = Math.min(a, b),
      m = Math.max(a, b);
    e([-2.2, m], [-2.2, l]);
    e([2.2, l], [2.2, m]);
    B.d > 0 ? e([2.2, b], [-2.2, b]) : e([-2.2, b], [2.2, b]);
    g.pic(0, MY.pc + 0.75, b - B.d * 0.012, -B.d, 0, 1.95, 0.24, MCELL.plats, 0.1);
    mHang(g, 0, MY.hc, a + B.d * 0.5, 0, 2.0, 0.42, B.d > 0 ? MCELL.down : MCELL.down, B.d > 0 ? MCELL.exitw : MCELL.exitw, -B.d);
  }
  for (const B of MBANK) {
    flightAt(g, B);
    flightAt(gl, B);
    flight(g, gl, B.D);
    g.at(0, 0, 0);
    gl.at(0, 0, 0);
  }
  mHang(g, -0.4, MY.hc, MGZ + 0.2, 0, 2.6, 0.52, null, MCELL.exitw, 1);
  mHang(g, 6.4, MY.hc, -20.9, 0, 1.1, 0.3, MCELL.exitw, MCELL.exitw, 1);
}
/* a board on two rods: front and back picture (null = the lit board with the next trains). d = +1: the front looks towards -z */
function mHang(g, x, y, z, turn, hw, h, a, b, d = 1) {
  g.push();
  g.sub(x, y, z, turn + (d > 0 ? PI : 0));
  g.mat(...DSTEEL);
  for (const s of [-0.8, 0.8]) g.bx(s * hw, -0.3, 0, 0.03, 0.3, 0.03);
  g.bev(-hw, -0.3 - h, -0.07, hw, -0.3, 0.07, 0.015);
  for (const [c, s] of [
    [a, 1],
    [b, -1],
  ])
    if (c) g.pic(0, -0.3 - h / 2, s * 0.073, s, 0, hw - 0.04, h / 2 - 0.03, c, 0.13);
    else if (c === null) {
      const L = hw > 2 ? MCELL.ledh : MCELL.led;
      RailB.prototype.sign.call(g, 0, -0.3 - h / 2, s * 0.073, s, 0, hw - 0.05, h / 2 - 0.03, L, 0.26, RK.led);
    }
  g.pop();
}
/* ---------- the platform behind its glass wall, and the troughs of the two tracks ---------- */
function metroPlatform(g, gl) {
  const y = MY.plat,
    top = MY.pc,
    blk = z =>
      MBANK.some(B => {
        const f = B.z + B.d * MRUN(B.D);
        return z > Math.min(B.z, f) && z < Math.max(B.z, f);
      });
  sheet(g, breaks(-MPSD, MPSD, 1.05, [-4.25, -3.95, -2.3, 2.3, 3.95, 4.25]), breaks(-45, 45, 1, [-14.2, -2, 10, 22.2]), y, 1, (x, z) => {
    const a = Math.abs(x),
      k = 0.95 + 0.08 * hash(Math.round(x * 2) * 31 + Math.round(z * 2) * 7 + 5);
    if (a < 2.3 && blk(z)) return false;
    a > 4.25 ? g.mat(...GRAND) : a > 3.95 ? g.mat(RK.tactile, 0xffffff, 0.5) : g.mat(...GRAN);
    g.col = g.col.map(v => v * k);
    g.ao = a > 4.25 ? 0.8 : 1;
  });
  g.ao = 1;
  for (const s of [-1, 1]) for (const z of MDOOR) floorPic(g, s * 3.32, y + 0.006, z, s, 0.62, 0.95, MCELL.queue);
  sheet(g, breaks(-MPSD, MPSD, 1.1, [-3.46, -3.24, 3.24, 3.46]), breaks(-45, 45, 1.2, [-9.6, -2, 10, 17.6]), top, -1, (x, z) => {
    const a = Math.abs(x);
    if (Math.abs(a - 3.35) < 0.12) return false;
    if (a < 2.3 && ((z > -9.6 && z < -2) || (z > 10 && z < 17.6))) return false;
    a < 2.4 ? g.mat(RK.louvre, 0xdedcd4, 0.5) : g.mat(RK.perf, 0xe4e3dc, 0.5);
  });
  for (const s of [-1, 1]) {
    g.mat(...DSTEEL);
    g.box(s * 3.35 - 0.11, top - 0.02, -45, s * 3.35 + 0.11, top + 0.06, 45, 'tdfb');
    for (let z = -44.9; z < 44; z += 2.4) {
      g.mat(RK.plain, 0xf2f7ff, 0.3, 0, 0.34);
      g.box(s * 3.35 - 0.06, top - 0.012, z, s * 3.35 + 0.06, top + 0.03, z + 2.28, 't');
    }
  }
  for (const z of [-40, -32.5, -25, 4, 30.5, 38]) {
    g.mat(...STEEL);
    g.lathe(
      0,
      z,
      [
        [0.5, y],
        [0.5, y + 0.1],
        [0.46, y + 0.13],
      ],
      24,
    );
    g.mat(RK.plain, 0xf0eee7, 0.25);
    g.lathe(
      0,
      z,
      [
        [0.45, y + 0.13],
        [0.45, y + 3.2],
      ],
      24,
    );
    g.acc(0.9, 0.3);
    g.lathe(
      0,
      z,
      [
        [0.455, y + 2.0],
        [0.465, y + 2.02],
        [0.465, y + 2.44],
        [0.455, y + 2.46],
      ],
      24,
    );
    g.mat(RK.plain, 0xf0eee7, 0.3);
    g.lathe(
      0,
      z,
      [
        [0.45, y + 3.2],
        [0.52, y + 3.6],
        [0.75, y + 3.95],
        [1.1, top],
      ],
      24,
    );
    for (const r of [0, PI]) {
      g.at(0, y, z, r);
      g.pic(0, 1.55, 0.47, 1, 0, 0.3, 0.11, MCELL.name2, 0.02, 1);
    }
    g.at(0, 0, 0);
  }
  const F = (k, x, z, t) => {
    g.at(x, y, z, t);
    FURN[k](g);
    g.at(0, 0, 0);
  };
  for (const z of [-36.2, -28.8, 26.6, 34.2]) {
    F('seats', 0, z + 0.42, 0);
    F('seats', 0, z - 0.42, PI);
  }
  F('seats', -1.0, -1.35, 0);
  F('seats', 1.3, 9.35, PI);
  for (const z of [-42.6, -21.6, 25, 42.4]) F('bins', 0, z, PI / 2);
  for (const [x, z] of [
    [1.6, -1.72],
    [-1.6, 9.72],
  ])
    F('phonebox', x, z, z < 0 ? 0 : PI);
  /* the closed space under each flight: panels up to the deck of the escalator, an end wall with the plan of the line */ for (const B of MBANK) {
    const T = MRUN(B.D),
      cols = breaks(0.02, T - 0.05, 0.8);
    for (const s of [-1, 1])
      for (let i = 0; i < cols.length - 1; i++) {
        const a = cols[i],
          b = cols[i + 1],
          ya = Math.min(top, B.y + escY(a, B.D) + 0.1),
          yb = Math.min(top, B.y + escY(b, B.D) + 0.1),
          za = B.z + B.d * a,
          zb = B.z + B.d * b,
          x = s * 2.3,
          k = 0.97 + 0.06 * hash(i * 13 + s);
        const Q = (A, Bb, Ya, Yb, lo) => {
          const P = [
            [x, lo, A],
            [x, lo, Bb],
            [x, Yb, Bb],
            [x, Ya, A],
          ];
          s > 0 === Bb > A ? g.quad(P[1], P[0], P[3], P[2]) : g.quad(...P);
        };
        g.mat(...GRAND);
        g.ao = 0.7;
        Q(za, zb, y + 0.15, y + 0.15, y);
        g.mat(RK.plain, ENAM, 0.28);
        g.col = g.col.map(v => v * k);
        g.ao = 1;
        Q(za, zb, Math.max(y + 0.15, Math.min(ya, y + 1.02)), Math.max(y + 0.15, Math.min(yb, y + 1.02)), y + 0.15);
        if (Math.max(ya, yb) > y + 1.02) {
          g.acc(1);
          Q(za, zb, Math.max(y + 1.02, Math.min(ya, y + 1.09)), Math.max(y + 1.02, Math.min(yb, y + 1.09)), y + 1.02);
          g.mat(RK.plain, 0xf1efe8, 0.28);
          g.col = g.col.map(v => v * k);
          Q(za, zb, Math.max(ya, y + 1.09), Math.max(yb, y + 1.09), y + 1.09);
        }
      }
    const z = B.z - B.d * 0.02,
      r = -B.d;
    mwall(
      g,
      r > 0 ? [-2.3, z] : [2.3, z],
      r > 0 ? [2.3, z] : [-2.3, z],
      y,
      top - y,
      [],
      [
        [0, 0.15, GRAND],
        [0.15, 1.02, [RK.plain, ENAM, 0.28]],
        [1.02, 1.09, 1],
        [1.09, 3.0, [RK.plain, 0xf1efe8, 0.28]],
        [3.0, top - y, 0.62],
      ],
      1.15,
    );
    g.mat(...STEEL);
    g.bev(-1.5, y + 1.3, Math.min(z, z + r * 0.05), 1.5, y + 2.34, Math.max(z, z + r * 0.05), 0.012);
    g.pic(0, y + 1.82, z + r * 0.055, r, 0, 1.44, 0.46, MCELL.map, 0.05);
    g.pic(0, y + 3.4, z + r * 0.012, r, 0, 1.86, 0.135, MCELL.name, 0.02, 1);
  }
  /* ends */ for (const e of [-1, 1]) {
    mwall(
      g,
      e < 0 ? [-MPSD, -45] : [MPSD, 45],
      e < 0 ? [MPSD, -45] : [-MPSD, 45],
      y,
      top - y,
      [],
      [
        [0, 0.15, GRAND],
        [0.15, 1.02, [RK.plain, ENAM, 0.28]],
        [1.02, 1.09, 1],
        [1.09, 3.0, [RK.plain, 0xf1efe8, 0.28]],
        [3.0, top - y, 0.62],
      ],
      1.18,
    );
    g.pic(0, y + 3.36, e * 44.985, -e, 0, 1.86, 0.135, MCELL.name, 0.02, 1);
    g.at(e * 2.9, y, e * 44.97, e > 0 ? PI : 0);
    g.mat(...STEEL);
    g.bev(-0.52, 0, -0.02, 0.52, 2.16, 0.03, 0.01, 'b');
    g.mat(RK.paint, 0xc9ccc9, 0.4);
    g.quad([-0.45, 0.02, 0.034], [0.45, 0.02, 0.034], [0.45, 2.08, 0.034], [-0.45, 2.08, 0.034]);
    g.at(0, 0, 0);
  }
  /* the glass wall: posts at the doors, panes between, a lit header with the names; above it closed to the ceiling */ for (const e of [
    -1, 1,
  ]) {
    const x0 = e > 0 ? 4.74 : -4.98,
      x1 = e > 0 ? 4.98 : -4.74,
      xi = e * 4.72,
      r = e > 0 ? 1 : -1;
    g.mat(...STEEL);
    g.bev(x0, y + 2.22, -45, x1, y + 2.34, 45, 0.01, 'fb');
    g.acc(0.95, 0.3);
    g.box(x0, y + 2.34, -45, x1, y + 2.8, 45, 'fb');
    g.mat(...STEEL);
    g.box(x0, y + 2.8, -45, x1, y + 2.86, 45, 'fb');
    g.mat(RK.plain, 0xf2f8ff, 0.3, 0, 0.22);
    g.box(e * 4.69 - 0.025, y + 2.225, -44.8, e * 4.69 + 0.025, y + 2.255, 44.8, 'fb');
    mwall(
      g,
      e > 0 ? [4.8, -45] : [-4.8, 45],
      e > 0 ? [4.8, 45] : [-4.8, -45],
      y + 2.86,
      top - y - 2.86,
      [],
      [[0, top - y - 2.86, [RK.perf, 0xdcdbd4, 0.5]]],
      1.5,
    );
    for (const [j, z] of MDOOR.entries()) {
      for (const d of [-1, 1]) {
        g.mat(...STEEL);
        g.bev(x0, y, z + d * 1.02 - 0.07, x1, y + 2.22, z + d * 1.02 + 0.07, 0.012, 'td');
        g.mat(...DSTEEL);
        g.bx(e * 4.732, y + 1.25, z + d * 1.02, 0.012, 0.16, 0.07);
      }
      g.pic(e * 4.728, y + 2.57, z, 0, r, 0.86, 0.17, MCELL.door, 0.1);
      const zz = j < 15 ? z + 2.625 : 0;
      if (j < 15) {
        g.pic(e * 4.728, y + 2.57, zz, 0, r, 1.24, 0.165, MCELL.name2, 0.1, 1);
      }
    }
    for (let j = -1; j < 16; j++) {
      const a = j < 0 ? -45 : MDOOR[j] + 1.09,
        b = j > 14 ? 45 : MDOOR[j + 1] - 1.09,
        n = Math.max(1, Math.round((b - a) / 1.06));
      g.mat(...STEEL);
      g.bev(x0 + 0.03, y, a, x1 - 0.03, y + 0.16, b, 0.01, 'dfb');
      for (let i = 0; i <= n; i++)
        if (i && i < n) g.box(x0 + 0.06, y + 0.16, lerp(a, b, i / n) - 0.025, x1 - 0.06, y + 2.22, lerp(a, b, i / n) + 0.025, 'td');
      gl.mat(RK.plain, 0xdfeeee, 0.06);
      for (let i = 0; i < n; i++) {
        const c = lerp(a, b, i / n) + 0.03,
          d = lerp(a, b, (i + 1) / n) - 0.03,
          x = e * 4.86;
        gl.quad([x, y + 0.16, d], [x, y + 0.16, c], [x, y + 2.22, c], [x, y + 2.22, d]);
        gl.quad([x, y + 0.16, c], [x, y + 0.16, d], [x, y + 2.22, d], [x, y + 2.22, c]);
      }
    }
  }
  /* the troughs */ for (const e of [-1, 1]) trough(g, e);
  for (const z of [-30, -8, 14, 36]) for (const s of [-1, 1]) mHang(g, s * 3.0, top, z, 0, 1.5, 0.46, null, null, 1);
}
/* a picture lying on the floor: centre, half width across, half length towards the track on side s */
function floorPic(g, x, y, z, s, hw, hl, cell) {
  const S = 1 / RATL,
    [cx, cy, w, h] = cell;
  g.mat(RK.plain, 0xffffff, 0.6);
  g.lay = RK.atlas;
  g.us = 1;
  const u0 = cx * S,
    u1 = (cx + w) * S,
    v0 = 1 - (cy + h) * S,
    v1 = 1 - cy * S,
    i = g.v;
  /* its top edge looks at the track */ for (const [a, b, u, v] of [
    [-1, -1, u0, v0],
    [1, -1, u1, v0],
    [1, 1, u1, v1],
    [-1, 1, u0, v1],
  ])
    g.vert(x + s * b * hw, y, z + s * a * hl, 0, 1, 0, u, v);
  g.tri(i, i + 1, i + 2);
  g.tri(i, i + 2, i + 3);
}
/* one track in its trough: slab, two rails on strips, drain, side of the platform, far wall with cables and lit posters */
function trough(g, e, a = -45, b = 45) {
  const c = e * MTO,
    yb = MY.rail - 0.36,
    y = MY.plat,
    zs = breaks(a, b, 3);
  const V = (X0, X1, y0, y1, M, ao = [1, 1]) => {
    g.mat(...M);
    for (let i = 0; i < zs.length - 1; i++) {
      const P = [
        [X0, y0, zs[i + 1]],
        [X1, y1, zs[i + 1]],
        [X1, y1, zs[i]],
        [X0, y0, zs[i]],
      ];
      e > 0 ? g.quadA(...P, [ao[0], ao[1], ao[1], ao[0]]) : g.quadA(P[1], P[0], P[3], P[2], [ao[1], ao[0], ao[0], ao[1]]);
    }
  };
  const CO_ = [RK.concrete, 0xb4b0a6, 0.6],
    CD = [RK.concrete, 0x8a867e, 0.7];
  V(e * 5.02, e * 5.3, yb, yb, CD, [0.35, 0.5]);
  V(e * 5.3, e * 8.4, yb, yb, CO_, [0.5, 0.6]);
  V(e * 8.4, e * 9, yb, yb, CD, [0.6, 0.4]);
  V(e * 5.02, e * 5.02, y - 0.02, yb, CD, [0.7, 0.3]);
  V(e * 4.95, e * 5.1, y, y, [RK.chequer, 0x9aa0a3, 0.5, 0.6], [0.8, 0.7]);
  V(e * 5.1, e * 5.02, y, y - 0.12, DSTEEL, [0.6, 0.5]);
  V(e * 9, e * 9, yb, y + 0.3, CD, [0.4, 0.7]);
  V(e * 9, e * 9, y + 0.3, MY.pc, [RK.concrete, 0xc3bfb4, 0.55], [0.8, 0.6]);
  V(e * 9, e * 4.98, MY.pc, MY.pc, CD, [0.45, 0.45]);
  for (const s of [-1, 1]) {
    const x = c + s * 0.752;
    g.mat(RK.concrete, 0x9c988e, 0.6);
    g.ao = 0.75;
    g.box(x - 0.17, yb, a, x + 0.17, MY.rail - 0.172, b, 'dfb');
    g.mat(RK.rust, 0xe0d0c0, 0.5);
    g.box(x - 0.055, MY.rail - 0.172, a, x + 0.055, MY.rail - 0.15, b, 'dfb');
    g.box(x - 0.012, MY.rail - 0.15, a, x + 0.012, MY.rail - 0.04, b, 'tdfb');
    g.box(x - 0.034, MY.rail - 0.04, a, x + 0.034, MY.rail, b, 'tfb');
    g.mat(RK.polish, 0xe4e7ea, 0.3, 0.95);
    g.quad(
      [x - 0.034, MY.rail + 0.001, b],
      [x + 0.034, MY.rail + 0.001, b],
      [x + 0.034, MY.rail + 0.001, a],
      [x - 0.034, MY.rail + 0.001, a],
    );
    g.ao = 1;
  }
  /* the wire is a rail under the ceiling */ g.mat(RK.inox, 0xc9a07a, 0.4, 0.7);
  g.box(c - 0.03, MY.pc - 0.42, a, c + 0.03, MY.pc - 0.3, b, 'fb');
  g.mat(...DSTEEL);
  for (let z = a + 3; z < b; z += 6) g.bx(c, MY.pc - 0.3, z, 0.05, 0.3, 0.05, 'td');
  /* trays with cables, posters in boxes of light, a handrail along the wall */ for (const [k, yy] of [y + 0.55, y + 0.38].entries()) {
    g.mat(...DSTEEL);
    g.box(Math.min(e * 8.74, e * 9), yy - 0.03, a, Math.max(e * 8.74, e * 9), yy, b, 'fb');
    for (let q = 0; q < 3; q++) {
      g.mat(RK.vinyl, [0x1a1b1c, 0x2a3f5c, 0x54231f][(q + k) % 3], 0.7);
      g.box(e * (8.8 + q * 0.06) - 0.02, yy, a, e * (8.8 + q * 0.06) + 0.02, yy + 0.045, b, 'dfb');
    }
  }
  if (b - a > 80)
    for (const [i, z] of [-34.1, -23.6, -13.1, -2.6, 7.9, 18.4, 28.9, 39.4].entries()) {
      const x = e * 8.985,
        r = -e;
      g.mat(...DSTEEL);
      g.bev(Math.min(e * 8.9, e * 9), y + 0.72, z - 1.32, Math.max(e * 8.9, e * 9), y + 2.62, z + 1.32, 0.02);
      g.sign(e * 8.895, y + 1.67, z - 0.62, 0, -r, 0.58, 0.8, RC_['f' + ((i * 3 + (e > 0 ? 1 : 0)) % 8)], 0.075);
      g.sign(e * 8.895, y + 1.67, z + 0.62, 0, -r, 0.58, 0.8, RC_['f' + ((i * 3 + (e > 0 ? 4 : 2)) % 8)], 0.075);
      void x;
    }
  /* the ends: a wall with the round mouth of the tunnel */ if (b - a > 80)
    for (const d of [-1, 1]) {
      const cx = -c * d,
        S = [
          [-5 * e * d, yb],
          [-9 * e * d, yb],
          [-9 * e * d, MY.pc],
          [-5 * e * d, MY.pc],
        ],
        H = [];
      for (let k = 0; k < 28; k++) {
        const q = (k / 28) * TAU;
        H.push([cx + 1.93 * Math.cos(q), Math.max(yb + 0.01, MY.rail + 2.0 + 2.62 * Math.sin(q))]);
      }
      g.at(0, 0, d * 45, d > 0 ? PI : 0);
      g.mat(RK.concrete, 0xaaa69b, 0.6);
      g.ao = 0.5;
      g.extrude(S, [H], 0, 0.02);
      g.ao = 1;
      g.at(0, 0, 0);
    }
}
/* ---------- the way up: corridor, landing, flight between two walls; top = the same thing as people see it from the street, with parapet, roof and sign ---------- */
function metroEntrance(g, gl, v, top) {
  const E = MENT[v],
    y = MY.hall,
    h = MY.cc - y,
    B = E.pit,
    T = MRUN(B.D),
    R = [
      [0, 0.15, GRAND],
      [0.15, 1.02, [RK.plain, ENAM, 0.28]],
      [1.02, 1.09, 1],
      [1.09, h, [RK.plain, 0xf1efe8, 0.28]],
    ];
  for (const [x0, x1, z0, z1] of E.rooms) {
    sheet(g, breaks(x0, x1, 1.05), breaks(z0, z1, 1.05), y, 1, (x, z) => {
      const k = 0.95 + 0.08 * hash(Math.round(x * 3) * 31 + Math.round(z * 3) * 7);
      g.mat(...GRAN);
      g.col = g.col.map(c => c * k);
    });
    sheet(g, breaks(x0, x1, 1.1), breaks(z0, z1, 1.1), MY.cc, -1, () => g.mat(RK.perf, 0xe4e3dc, 0.5));
  }
  const W = (A, C) => mwall(g, A, C, y, h, [], R, 1.15);
  if (v) {
    W([8, -20.2], [20.3, -20.2]);
    W([20.3, -20.2], [20.3, -12.2]);
    W([20.3, -7.8], [15.9, -7.8]);
    W([15.9, -7.8], [15.9, -15.8]);
    W([15.9, -15.8], [8, -15.8]);
  } else {
    W([8, -20.2], [17.7, -20.2]);
    W([17.7, -20.2], [17.7, -15.8]);
    W([13.3, -15.8], [8, -15.8]);
  }
  /* light down the middle, the yellow way, posters */ const lamp = (x0, z0, x1, z1) => {
      g.mat(...DSTEEL);
      g.box(x0 - 0.1, MY.cc - 0.03, z0 - 0.1, x1 + 0.1, MY.cc + 0.01, z1 + 0.1, 't');
      g.mat(RK.plain, 0xfff1dc, 0.3, 0, 0.28);
      g.box(x0 - 0.05, MY.cc - 0.045, z0 - 0.05, x1 + 0.05, MY.cc - 0.02, z1 + 0.05, 't');
    },
    tac = (a, b, c, d) => {
      g.mat(RK.tactile, 0xffffff, 0.5);
      g.quad([a, y + 0.006, d], [c, y + 0.006, d], [c, y + 0.006, b], [a, y + 0.006, b]);
    };
  const ad = (x, z, rx, rz, i) => {
    const nx = -rz,
      nz = rx;
    g.mat(...DSTEEL);
    g.bev(
      Math.min(x - Math.abs(rx) * 0.46, x + nx * 0.04),
      y + 1.18,
      Math.min(z - Math.abs(rz) * 0.46, z + nz * 0.04),
      Math.max(x + Math.abs(rx) * 0.46, x + nx * 0.04),
      y + 2.42,
      Math.max(z + Math.abs(rz) * 0.46, z + nz * 0.04),
      0.01,
    );
    g.sign(x + nx * 0.046, y + 1.8, z + nz * 0.046, rx, rz, 0.42, 0.58, RC_['f' + (i % 8)], 0.07);
  };
  if (v) {
    lamp(9, -18, 19.2, -18);
    lamp(18.1, -15.2, 18.1, -8.6);
    tac(8, -18.15, 18.25, -17.85);
    tac(17.95, -17.85, 18.25, -10);
    tac(18.25, -10.15, 20.0, -9.85);
    for (const [i, x] of [10.2, 12.4, 14.6].entries()) ad(x, -15.8, -1, 0, i);
    for (const [i, x] of [10.2, 12.4, 14.6].entries()) ad(x, -20.2, 1, 0, i + 3);
    ad(15.9, -12, 0, -1, 6);
    mHang(g, 18.1, MY.cc + 0.22, -14.6, 0, 1.9, 0.36, MCELL.exitw, MCELL.down, 1);
  } else {
    lamp(9, -18, 16.6, -18);
    tac(8, -18.15, 15.65, -17.85);
    tac(15.35, -17.85, 15.65, -16.0);
    for (const [i, x] of [10.0, 12.2].entries()) ad(x, -20.2, 1, 0, i + 2);
    ad(10.6, -15.8, -1, 0, 5);
    ad(17.7, -18, 0, 1, 6);
    mHang(g, 12.4, MY.cc + 0.22, -18, PI / 2, 1.9, 0.36, MCELL.down, MCELL.exitw, 1);
  }
  /* the flight and its walls */ flightAt(g, B);
  flightAt(gl, B);
  flight(g, gl, B.D);
  const cols = breaks(0, T, 0.9);
  for (const s of [-1, 1])
    for (let i = 0; i < cols.length - 1; i++) {
      const a = cols[i],
        b = cols[i + 1],
        x = s * 2.2,
        ya = escY(a, B.D) + 0.05,
        yb = escY(b, B.D) + 0.05,
        lv = [0, 0.55, 1];
      for (let q = 0; q < 2; q++) {
        const A0 = lerp(ya, 0, lv[q]),
          A1 = lerp(ya, 0, lv[q + 1]),
          B0 = lerp(yb, 0, lv[q]),
          B1 = lerp(yb, 0, lv[q + 1]),
          d = u => sat(0.16 + 0.84 * Math.exp(u * 0.75)),
          k = 0.97 + 0.06 * hash(i * 13 + s * 5 + q);
        g.mat(RK.plain, 0xf1efe8, 0.28);
        g.col = g.col.map(c => c * k);
        const P = [
            [x, A0, a],
            [x, B0, b],
            [x, B1, b],
            [x, A1, a],
          ],
          S = [d(A0), d(B0), d(B1), d(A1)];
        s > 0 ? g.quadA(...P, S) : g.quadA(P[1], P[0], P[3], P[2], [S[1], S[0], S[3], S[2]]);
      }
      g.acc(0.9);
      const l = 0.1;
      if (ya < -0.3) {
        const P = [
          [x - s * 0.012, ya + 0.9, a],
          [x - s * 0.012, yb + 0.9, b],
          [x - s * 0.012, yb + 0.9 + l, b],
          [x - s * 0.012, ya + 0.9 + l, a],
        ];
        if (yb + 1.0 < 0 && ya + 1.0 < 0) s > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]);
      }
      if (i % 2 === 1 && ya + 2.1 < 0.6) {
        g.mat(RK.plain, 0xfff1dc, 0.3, 0, 0.24);
        const m = (a + b) / 2,
          ym = Math.min(-0.25, escY(m, B.D) + 1.95);
        g.bx(x - s * 0.02, ym, m, 0.03, 0.07, 0.62);
      }
    }
  /* end of the hole over the landing */ g.ao = 0.6;
  g.mat(RK.plain, 0xe9e7df, 0.4);
  g.quad([2.2, -B.D + h, T], [-2.2, -B.D + h, T], [-2.2, 0, T], [2.2, 0, T]);
  g.ao = 1;
  if (!top) {
    g.at(0, 0, 0);
    gl.at(0, 0, 0);
    return;
  }
  /* ---------- in the street: parapet, posts, roof, lit name, pylon ---------- */ const st = [RK.granite, 0x9b948a, 0.5],
    cap = [RK.granite, 0x4c4a4b, 0.35];
  for (const s of [-1, 1]) {
    g.mat(...st);
    g.box(Math.min(s * 2.2, s * 2.46), 0, -0.05, Math.max(s * 2.2, s * 2.46), 0.46, T + 0.26, 'td');
    g.mat(...cap);
    g.bev(Math.min(s * 2.16, s * 2.5), 0.46, -0.09, Math.max(s * 2.16, s * 2.5), 0.51, T + 0.3, 0.012);
    balusL(g, gl, s * 2.33, 0.51, 0.1, T + 0.13);
  }
  g.mat(...st);
  g.box(-2.2, 0, T, 2.2, 0.46, T + 0.26, 'td');
  g.mat(...cap);
  g.bev(-2.5, 0.46, T - 0.04, 2.5, 0.51, T + 0.3, 0.012);
  balusC(g, gl, T + 0.13, 0.51, -2.3, 2.3);
  g.mat(RK.chequer, 0x8c9194, 0.5, 0.6);
  g.quad([-2.2, 0.012, 0], [2.2, 0.012, 0], [2.2, 0.012, -0.35], [-2.2, 0.012, -0.35]);
  g.mat(RK.tactile, 0xffffff, 0.5);
  g.quad([-2.2, 0.012, -0.45], [2.2, 0.012, -0.45], [2.2, 0.012, -0.75], [-2.2, 0.012, -0.75]);
  const zr = [-1.5, -0.2, 1.6, 3.4, 5.2, 7.0, T, T + 0.7],
    ry = z => 3.42 - 0.55 * sat((z + 1.5) / (T + 2.2)),
    xr = [-2.75, -1.9, -0.95, 0, 0.95, 1.9, 2.75],
    cv = x => 0.26 * (1 - (x / 2.75) ** 2);
  for (let i = 0; i < zr.length - 1; i++)
    for (let j = 0; j < 6; j++) {
      const a = zr[i],
        b = zr[i + 1],
        c = xr[j],
        d = xr[j + 1],
        P = (x, z, o) => [x, ry(z) + cv(x) + o, z];
      g.mat(RK.sheet, 0xb9c2c4, 0.45, 0.4);
      g.quad(P(c, b, 0.06), P(d, b, 0.06), P(d, a, 0.06), P(c, a, 0.06));
      g.mat(RK.slats, 0xffe2c0, 0.5);
      g.ao = 0.55;
      g.quad(P(c, a, 0), P(d, a, 0), P(d, b, 0), P(c, b, 0));
      g.ao = 1;
    }
  g.acc(0.95, 0.35);
  for (const s of [-1, 1]) {
    const x = s * 2.75;
    for (let i = 0; i < zr.length - 1; i++) {
      const a = zr[i],
        b = zr[i + 1],
        P = [
          [x, ry(a) - 0.1, a],
          [x, ry(b) - 0.1, b],
          [x, ry(b) + 0.08, b],
          [x, ry(a) + 0.08, a],
        ];
      s > 0 ? g.quad(P[1], P[0], P[3], P[2]) : g.quad(...P);
      s > 0 ? g.quad(...P.map(p => [p[0] - 0.02, p[1], p[2]])) : g.quad(...[P[1], P[0], P[3], P[2]].map(p => [p[0] + 0.02, p[1], p[2]]));
    }
  }
  g.bev(-2.78, ry(-1.5) - 0.14, -1.6, 2.78, ry(-1.5) + 0.4, -1.46, 0.015);
  g.pic(0, ry(-1.5) + 0.13, -1.606, -1, 0, 2.5, 0.22, MCELL.fascia, 0.16);
  g.bev(-2.78, ry(T + 0.7) - 0.12, T + 0.66, 2.78, ry(T + 0.7) + 0.34, T + 0.78, 0.015);
  g.pic(0, ry(T + 0.7) + 0.11, T + 0.786, 1, 0, 2.3, 0.2, MCELL.fascia, 0.1);
  for (const z of [-0.05 + 0.2, T * 0.5, T + 0.13])
    for (const s of [-1, 1]) {
      g.mat(...STEEL);
      g.cyl(s * 2.33, 0.51, z, 0.055, ry(z) + 0.02, 0.055, 12, false);
      g.lathe(
        s * 2.33,
        z,
        [
          [0.1, 0.51],
          [0.1, 0.54],
          [0.055, 0.58],
        ],
        12,
      );
    }
  for (const z of [0.15, T * 0.5, T + 0.13]) {
    g.mat(...DSTEEL);
    const P = xr.map(x => [x * 0.97, ry(z) + cv(x) - 0.05, z]);
    g.tube(P, 0.045, 6);
  }
  for (const x of [-1.2, 1.2])
    for (let z = 0.6; z < T - 0.5; z += 2.2) {
      g.mat(RK.plain, 0xfff1dc, 0.3, 0, 0.3);
      g.box(x - 0.05, ry(z + 0.7) + cv(x) - 0.1, z, x + 0.05, ry(z + 0.7) + cv(x) - 0.04, z + 1.4);
    }
  /* the pylon with the name, lit from inside, beside the head of the steps */ g.sub(3.45, 0, -1.0, 0);
  g.mat(RK.granite, 0x4c4a4b, 0.4);
  g.bev(-0.52, 0, -0.2, 0.52, 0.22, 0.2, 0.02, 'd');
  g.mat(RK.paint, 0x0f2f3a, 0.35);
  g.bev(-0.44, 0.22, -0.13, 0.44, 3.7, 0.13, 0.035, 'd');
  g.acc(1, 0.3);
  g.bev(-0.45, 1.96, -0.135, 0.45, 2.04, 0.135, 0.01);
  for (const s of [-1, 1]) {
    g.pic(0, 3.12, s * 0.135, s, 0, 0.4, 0.4, MCELL.msign, 0.13);
    g.pic(0, 2.34, s * 0.136, s, 0, 0.4, 0.146, MCELL.name3, 0.12, 1);
    g.pic(0, 1.7, s * 0.136, s, 0, 0.4, 0.037, MCELL.down, 0.12);
  }
  g.at(0, 0, 0);
  gl.at(0, 0, 0);
}
const balusL = (g, gl, x, y, z0, z1) => {
    g.push();
    gl.push();
    balus(g, gl, [x, z0], [x, z1], y, 0.62);
    g.pop();
    gl.pop();
  },
  balusC = (g, gl, z, y, x0, x1) => balus(g, gl, [x0, z], [x1, z], y, 0.62);
/* ---------- the metro's picture sheet, 2048 square. First a block per station: mural, then its name in three sizes; below it what all stations share ---------- */
const MROW = 416,
  MCELL = {
    mural: [0, 0, 2048, 324],
    name: [0, 328, 1120, 82],
    name2: [1124, 328, 620, 82],
    name3: [1748, 328, 224, 82],
    msign: [210, 1858, 190, 190],
    map: [0, 1256, 1010, 320],
    care: [1020, 1256, 512, 64],
    snack: [1020, 1324, 640, 64],
    tickets: [1540, 1256, 268, 64],
    down: [1020, 1392, 760, 70],
    exitw: [1020, 1466, 760, 70],
    plats: [1020, 1540, 640, 78],
    door: [1790, 1392, 250, 50],
    queue: [0, 1584, 200, 306],
    screen: [210, 1584, 330, 270],
    fascia: [760, 1630, 1240, 110],
    led: [0, 0, 1, 0.2754],
    ledh: [0, 0.2813, 1, 0.18],
  };
const MNICE = ['Aarey JVLR', 'Cuffe Parade'],
  METRO3 = ['सात बेट मेट्रो', 'SAAT BET METRO'],
  MDEST = [
    ['आरे जेव्हीएलआर', 'आरे जेवीएलआर', 'AAREY JVLR'],
    ['कफ परेड', 'कफ परेड', 'CUFFE PARADE'],
  ];
function makeMetroAtlas() {
  const c = cv(2048, 2048),
    g = c.getContext('2d'),
    css = h => '#' + h.toString(16).padStart(6, '0'),
    F = (w, s, f) => `${w} ${s}px "${f}", "Nirmala UI", "Kohinoor Devanagari", sans-serif`;
  g.fillStyle = '#ece9e0';
  g.fillRect(0, 0, 2048, 2048);
  g.textBaseline = 'middle';
  const put = (t, x, y, w, s, wt = 700, f = 'Khand', col = '#fff', al = 'left') => {
      g.font = F(wt, s, f);
      const m = g.measureText(t).width;
      if (m > w) g.font = F(wt, (s * w) / m, f);
      g.fillStyle = col;
      g.textAlign = al;
      g.fillText(t, x, y);
      return Math.min(m, w);
    },
    box = (q, col) => {
      g.fillStyle = col;
      g.fillRect(...q);
    },
    arrow = (x, y, r, a, col) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, -r);
      g.lineTo(r * 0.8, r * 0.05);
      g.lineTo(r * 0.3, r * 0.05);
      g.lineTo(r * 0.3, r);
      g.lineTo(-r * 0.3, r);
      g.lineTo(-r * 0.3, r * 0.05);
      g.lineTo(-r * 0.8, r * 0.05);
      g.fill();
      g.restore();
    };
  /* seven islands in a ring: the sign of the invented company */ const mark = (x, y, r, a, b) => {
    g.fillStyle = a;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.fillStyle = b;
    for (let i = 0; i < 7; i++) {
      const q = (i / 7) * TAU,
        d = i % 2 ? 0.5 : 0.62;
      g.beginPath();
      g.ellipse(x + Math.sin(q) * r * d, y - Math.cos(q) * r * d, r * 0.19, r * 0.13, q, 0, TAU);
      g.fill();
    }
  };
  MSTN.forEach((S, i) => {
    const y0 = i * MROW,
      dark = css([0x0d565c, 0x7a3512, 0x4d430c][i]);
    g.save();
    g.beginPath();
    g.rect(0, y0, 2048, 324);
    g.clip();
    g.translate(0, y0);
    MURAL[i](g, 2048, 324);
    /* laid in small tiles */ g.globalAlpha = 0.16;
    g.fillStyle = '#20242a';
    for (let x = 0; x < 2048; x += 12) g.fillRect(x, 0, 1.4, 324);
    for (let y = 0; y < 324; y += 12) g.fillRect(0, y, 2048, 1.4);
    g.globalAlpha = 1;
    g.restore();
    const n = MCELL.name,
      en = S.short || S.en;
    box([0, y0 + 326, 2048, 90], '#f4f2ea');
    {
      const w1 = put(S.mr, 14, y0 + n[1] + 45, 440, 58, 700, 'Baloo 2', dark),
        x2 = 14 + w1 + 40,
        w2 = S.hi === S.mr ? -40 : put(S.hi, x2, y0 + n[1] + 45, 300, 58, 700, 'Baloo 2', dark),
        x3 = x2 + w2 + 40;
      put(en, x3, y0 + n[1] + 43, 1100 - x3, 70, 700, 'Khand', dark);
    }
    {
      const q = MCELL.name2;
      box([q[0], y0 + q[1], q[2], q[3]], css(S.col));
      const s = i === 2 ? 'छ. शि. म. ट.' : S.mr;
      put(s, q[0] + q[2] * 0.27, y0 + q[1] + 44, q[2] * 0.46, 54, 700, 'Baloo 2', '#fff', 'center');
      put(en, q[0] + q[2] * 0.75, y0 + q[1] + 43, q[2] * 0.46, 60, 700, 'Khand', '#fff', 'center');
    }
    {
      const q = MCELL.name3;
      box([q[0], y0 + q[1], q[2], q[3]], css(S.col));
      put(i === 2 ? 'छ. शि. म. ट.' : S.mr, q[0] + 112, y0 + q[1] + 25, 210, 34, 700, 'Baloo 2', '#fff', 'center');
      put(en, q[0] + 112, y0 + q[1] + 60, 210, 36, 700, 'Khand', '#fff', 'center');
    }
  });
  /* the plan of the line: these three with a ring, the others as they are strung along the real shore line of the island */ {
    const [x, y, w, h] = MCELL.map;
    box(MCELL.map, '#f7f5ee');
    box([x, y, w, 62], '#0f2f3a');
    mark(x + 36, y + 31, 22, '#fff', '#0f2f3a');
    put(METRO3[0] + '   ' + METRO3[1], x + 72, y + 33, 620, 40);
    put('मार्ग · LINE 3', x + w - 16, y + 33, 260, 36, 700, 'Khand', '#9fd3d6', 'right');
    const L = [
      'CUFFE PARADE',
      'VIDHAN BHAVAN',
      'CHURCHGATE',
      'HUTATMA CHOWK',
      'CSMT',
      'KALBADEVI',
      'GIRGAON',
      'GRANT ROAD',
      'MAHALAXMI',
      'WORLI',
      'DADAR',
      'BKC',
      'AAREY JVLR',
    ];
    g.strokeStyle = '#1a9aa2';
    g.lineWidth = 12;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x + 44, y + 226);
    g.lineTo(x + w - 44, y + 226);
    g.stroke();
    L.forEach((n, i) => {
      const X = x + 44 + (i * (w - 88)) / (L.length - 1),
        our = i > 1 && i < 5;
      g.fillStyle = our ? '#d8541f' : '#0f2f3a';
      g.beginPath();
      g.arc(X, y + 226, our ? 17 : 10, 0, TAU);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(X, y + 226, our ? 9 : 5, 0, TAU);
      g.fill();
      g.save();
      g.translate(X + 4, y + 200);
      g.rotate(-0.72);
      put(n, 0, 0, 170, our ? 25 : 21, 700, 'Khand', our ? '#b23c0c' : '#23343a');
      g.restore();
    });
    put('कफ परेड ◂', x + 16, y + 290, 300, 30, 700, 'Baloo 2', '#23343a');
    put('▸ आरे जेव्हीएलआर', x + w - 16, y + 290, 340, 30, 700, 'Baloo 2', '#23343a', 'right');
  }
  const bar = (q, col, a, b, ar) => {
    box(q, col);
    const [x, y, w, h] = q;
    let l = x + h * 0.3;
    if (ar !== undefined) {
      arrow(x + h * 0.55, y + h / 2, h * 0.33, ar, '#fff');
      l = x + h * 1.15;
    }
    const n = put(a, l, y + h * 0.54, w * 0.44, h * 0.66, 700, 'Baloo 2');
    put(b, l + n + h * 0.4, y + h * 0.52, x + w - l - n - h * 0.6, h * 0.74);
  };
  bar(MCELL.care, '#0f2f3a', 'ग्राहक सेवा', 'CUSTOMER CARE');
  bar(MCELL.snack, '#5a2a12', 'चहा · कॉफी · नाश्ता', 'TEA  COFFEE  SNACKS');
  bar(MCELL.tickets, '#0f2f3a', 'तिकीट', 'TICKETS');
  bar(MCELL.down, '#0f2f3a', 'गाड्यांकडे · गाड़ियों की ओर', 'TO THE TRAINS', PI);
  bar(MCELL.exitw, '#c79a08', 'बाहेर · बाहर', 'WAY OUT', 0);
  bar(MCELL.door, '#0f2f3a', 'अंतर सांभाळा', 'MIND THE GAP');
  {
    const [x, y, w, h] = MCELL.plats;
    box(MCELL.plats, '#0f2f3a');
    arrow(x + 40, y + h / 2, 24, -PI / 2, '#fff');
    put('1  ' + MDEST[0][0], x + 78, y + 44, 230, 40, 700, 'Baloo 2');
    put('2  ' + MDEST[1][0], x + w - 78, y + 44, 230, 40, 700, 'Baloo 2', '#fff', 'right');
    arrow(x + w - 40, y + h / 2, 24, PI / 2, '#fff');
  }
  /* on the floor before a door: wait at the sides, the middle is for those who get off */ {
    const [x, y, w, h] = MCELL.queue;
    box(MCELL.queue, '#c9c4b8');
    arrow(x + 38, y + h * 0.34, 44, 0, '#1d8f5a');
    arrow(x + w - 38, y + h * 0.34, 44, 0, '#1d8f5a');
    arrow(x + w / 2, y + h * 0.62, 62, PI, '#d2a010');
  }
  {
    const [x, y, w, h] = MCELL.screen;
    box(MCELL.screen, '#0d3b46');
    put('कुठे जायचे?', x + 16, y + 34, 300, 34, 700, 'Baloo 2');
    put('WHERE TO?', x + w - 14, y + 34, 130, 30, 700, 'Khand', '#9fd3d6', 'right');
    MSTN.forEach((S, i) => {
      box([x + 14, y + 66 + i * 48, w - 28, 40], css(S.col));
      put(i === 2 ? 'छ. शि. म. ट.' : S.mr, x + 26, y + 88 + i * 48, 140, 27, 700, 'Baloo 2');
      put(S.short || S.en, x + w - 24, y + 88 + i * 48, 128, 27, 700, 'Khand', '#fff', 'right');
    });
    box([x + 14, y + 216, w - 28, 42], '#e0a51e');
    put('₹10', x + w / 2, y + 239, 200, 36, 700, 'Khand', '#1b1b1b', 'center');
  }
  {
    const [x, y, w, h] = MCELL.fascia;
    box(MCELL.fascia, '#0f2f3a');
    mark(x + 60, y + h / 2, 42, '#fff', '#0f2f3a');
    const n = put(METRO3[0], x + 126, y + 60, 480, 80, 700, 'Baloo 2');
    put(METRO3[1], x + 126 + n + 50, y + 57, w - n - 200, 90);
  }
  {
    const [x, y, w, h] = MCELL.msign;
    box(MCELL.msign, '#0f2f3a');
    mark(x + w / 2, y + 56, 46, '#fff', '#0f2f3a');
    put('मेट्रो', x + w / 2, y + 134, 170, 46, 700, 'Baloo 2', '#fff', 'center');
    put('METRO', x + w / 2, y + 174, 170, 44, 700, 'Khand', '#9fd3d6', 'center');
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  return t;
}
/* three murals: the bay in deco, the arcades of the fort, domes and tiffins */
const MURAL = [
  (g, W, H) => {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#f3c98a');
    sky.addColorStop(0.6, '#ee8f5b');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    for (let i = -14; i <= 14; i++) {
      g.fillStyle = i & 1 ? '#f8dca6' : '#f0a86a';
      const a = -PI / 2 + i * 0.105,
        b = a + 0.105;
      g.beginPath();
      g.moveTo(W * 0.62, 208);
      g.lineTo(W * 0.62 + Math.cos(a) * 1600, 208 + Math.sin(a) * 1600);
      g.lineTo(W * 0.62 + Math.cos(b) * 1600, 208 + Math.sin(b) * 1600);
      g.fill();
    }
    g.fillStyle = '#fbf0c8';
    g.beginPath();
    g.arc(W * 0.62, 208, 86, PI, 0);
    g.fill();
    for (let i = 0; i < 15; i++) {
      const w = 74 + 50 * hash(i * 3),
        x = 20 + i * 78,
        h = 90 + 96 * hash(i * 5 + 1),
        c = ['#f6ead2', '#e7b9a0', '#9fc9c2', '#f0d08a', '#d9e2d6'][i % 5];
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(x, 214 - h, w, h, [26, 26, 0, 0]);
      g.fill();
      g.fillStyle = '#1f6a72';
      for (let y = 230 - h; y < 200; y += 20) g.fillRect(x + 8, y, w - 16, 7);
      g.fillStyle = '#c9653a';
      g.fillRect(x + w / 2 - 5, 200 - h, 10, h - 4);
    }
    for (let r = 0; r < 6; r++)
      for (let i = -1; i < W / 64 + 1; i++) {
        const x = i * 64 + (r & 1 ? 32 : 0),
          y = 232 + r * 19;
        for (const [k, c] of [
          [34, ['#0f5a68', '#14717c'][r & 1]],
          [25, '#e8f0e4'],
          [20, ['#1b8a8f', '#2a9aa0'][r & 1]],
          [11, '#e8f0e4'],
          [7, '#0f5a68'],
        ]) {
          g.fillStyle = c;
          g.beginPath();
          g.arc(x, y + 16, k, PI, 0);
          g.fill();
        }
      }
    for (const x of [1290, 1500, 1820, 1980]) {
      g.strokeStyle = '#4a2f1c';
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(x, 236);
      g.quadraticCurveTo(x + 16, 150, x + 4, 76);
      g.stroke();
      g.lineWidth = 8;
      g.strokeStyle = '#1d5a3a';
      for (let k = 0; k < 9; k++) {
        const a = -PI + (k * PI) / 8;
        g.beginPath();
        g.moveTo(x + 4, 76);
        g.quadraticCurveTo(
          x + 4 + Math.cos(a) * 40,
          58 + Math.sin(a) * 22,
          x + 4 + Math.cos(a) * 78,
          84 + Math.sin(a) * 12 + 14 * Math.abs(Math.cos(a)),
        );
        g.stroke();
      }
    }
  },
  (g, W, H) => {
    g.fillStyle = '#ecd9b4';
    g.fillRect(0, 0, W, H);
    const P = ['#8c2f1c', '#c4622a', '#e0a040', '#3f5f5a', '#d9b98a'];
    for (let i = 0; i < 22; i++) {
      const x = i * 94,
        h = 232;
      g.fillStyle = P[i % 5];
      g.fillRect(x, H - h - 40, 94, h + 40);
      g.fillStyle = i & 1 ? '#f4e6c6' : '#f0d8a4';
      g.fillRect(x, H - h - 46, 94, 8);
      for (const [k, c] of [
        [0, '#f4e6c6'],
        [7, P[(i + 2) % 5]],
        [13, '#2b1c18'],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x + 9 + k, H);
        g.lineTo(x + 9 + k, H - 120);
        g.quadraticCurveTo(x + 12 + k, H - 190 + k, x + 47, H - 218 + k * 1.5);
        g.quadraticCurveTo(x + 82 - k, H - 190 + k, x + 85 - k, H - 120);
        g.lineTo(x + 85 - k, H);
        g.fill();
      }
      g.fillStyle = '#f4e6c6';
      g.beginPath();
      g.arc(x + 47, H - 246, 9, 0, TAU);
      g.fill();
    }
    const X = W * 0.5;
    g.fillStyle = '#ecd9b4';
    g.beginPath();
    g.ellipse(X, H - 10, 230, 60, 0, 0, TAU);
    g.fill();
    for (const [r, y, c] of [
      [190, 16, '#7fa8a4'],
      [120, 74, '#5f8d8a'],
      [66, 132, '#7fa8a4'],
    ]) {
      g.fillStyle = '#f4eeda';
      g.beginPath();
      g.ellipse(X, H - y, r, r * 0.24, 0, 0, TAU);
      g.fill();
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(X, H - y - 7, r * 0.86, r * 0.18, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#f4eeda';
      g.fillRect(X - r * 0.16, H - y - 62, r * 0.32, 58);
    }
    g.strokeStyle = '#eef6f2';
    g.lineWidth = 4;
    for (let k = -6; k <= 6; k++)
      if (k) {
        g.beginPath();
        g.moveTo(X, H - 212);
        g.quadraticCurveTo(X + k * 17, H - 262 + Math.abs(k) * 5, X + k * 26, H - 96 + Math.abs(k) * 9);
        g.stroke();
      }
    for (let i = 0; i < 17; i++) {
      const x = 60 + i * 118 + 40 * hash(i),
        y = H - 34 - 26 * hash(i * 3 + 1);
      if (Math.abs(x - X) < 250) continue;
      g.fillStyle = ['#1c1a1d', '#7a1f1a', '#20506a', '#1c1a1d'][i % 4];
      g.beginPath();
      g.arc(x, y, 40, PI, 0);
      g.fill();
      g.fillRect(x - 2, y - 46, 4, 90);
      for (let k = -1; k < 2; k++) {
        g.fillStyle = '#ecd9b4';
        g.beginPath();
        g.arc(x + k * 27, y + 3, 11, PI, 0);
        g.fill();
      }
    }
  },
  (g, W, H) => {
    g.fillStyle = '#20406a';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = '#e9d28a';
      const x = hash(i) * W,
        y = hash(i * 7 + 2) * 120;
      g.fillRect(x, y, 4, 4);
    }
    const dome = (x, r, h, a, b) => {
      g.fillStyle = a;
      g.fillRect(x - r, H - h, r * 2, h);
      for (let k = 0; k < 3; k++) {
        g.fillStyle = b;
        const q = r * 0.5;
        for (let i = -1; i < 2; i++) {
          g.beginPath();
          g.moveTo(x + i * q * 1.15 - q * 0.36, H - h + 80 + k * 62);
          g.lineTo(x + i * q * 1.15 - q * 0.36, H - h + 44 + k * 62);
          g.arc(x + i * q * 1.15, H - h + 44 + k * 62, q * 0.36, PI, 0);
          g.lineTo(x + i * q * 1.15 + q * 0.36, H - h + 80 + k * 62);
          g.fill();
        }
      }
      g.fillStyle = b;
      g.fillRect(x - r - 6, H - h - 8, r * 2 + 12, 14);
      for (let k = 0; k < 8; k++) {
        g.fillStyle = k & 1 ? '#c9b46a' : '#8a7a1c';
        g.beginPath();
        g.moveTo(x, H - h - 8 - r * 1.35);
        g.quadraticCurveTo(x - r + (k * r) / 4, H - h - 6 - r * 0.9, x - r + (k * r) / 4, H - h - 8);
        g.lineTo(x - r + ((k + 1) * r) / 4, H - h - 8);
        g.quadraticCurveTo(x - r + ((k + 1) * r) / 4, H - h - 6 - r * 0.9, x, H - h - 8 - r * 1.35);
        g.fill();
      }
      g.fillStyle = '#e9d28a';
      g.fillRect(x - 2, H - h - 34 - r * 1.35, 4, 30);
    };
    for (let i = 0; i < 9; i++)
      dome(
        120 + i * 226,
        i === 4 ? 74 : 46 + (i & 1) * 12,
        i === 4 ? 172 : 120 + 34 * (i & 1),
        ['#c98f5a', '#b56a42', '#d9b98a'][i % 3],
        '#3a2418',
      );
    for (let i = 0; i < 24; i++) {
      const x = 6 + i * 86,
        y = H - 62;
      for (let k = 0; k < 3; k++) {
        g.fillStyle = ['#d9dde0', '#e0a51e', '#c23a2a', '#3f8f7a'][(i + k) % 4];
        g.beginPath();
        g.roundRect(x, y + k * 19, 56, 17, 5);
        g.fill();
      }
      g.strokeStyle = '#f2ead2';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x + 6, y);
      g.quadraticCurveTo(x + 28, y - 24, x + 50, y);
      g.stroke();
    }
  },
];
