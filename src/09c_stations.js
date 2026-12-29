/* ============================================================
   09c  STATIONS: Churchgate, Marine Lines and Charni Road on the western line, CSMT and Masjid on the central one.
        Everything is placed in line coordinates (s along the track, o to its right), so floors, stairs and obstacles are plain boxes there: the same
        numbers build the picture and carry the feet. The railway company is invented: "Saat Bet Rail", seven islands
   ============================================================ */
const STN = [
  {
    id: 'CG',
    k: 'W',
    kind: 'term',
    mr: 'चर्चगेट',
    hi: 'चर्चगेट',
    en: 'CHURCHGATE',
    s0: 26,
    s1: 282,
    conc: [5.4, 26, -20.7, 20.7],
    tracks: { T1: 1, T2: 2, T3: 3, T4: 4 },
    col: 0x2f6f8f,
  },
  {
    id: 'ML',
    k: 'W',
    kind: 'cut',
    mr: 'मरीन लाईन्स',
    hi: 'मरीन लाइन्स',
    en: 'MARINE LINES',
    s0: 1232,
    s1: 1496,
    conc: [1209.6, 1232, 0, 0],
    tracks: { T1: 1, T2: 2, T3: 3, T4: 4 },
    col: 0x2d7d6d,
  },
  {
    id: 'CR',
    k: 'W',
    kind: 'grade',
    mr: 'चर्नी रोड',
    hi: 'चर्नी रोड',
    en: 'CHARNI ROAD',
    s0: 2117,
    s1: 2381,
    fob: 2249,
    gate: { 1: [2239.4, 2244.6], [-1]: [2242.4, 2248.1] },
    tracks: { T1: 1, T2: 2, T3: 3, T4: 4 },
    col: 0x8a4a2c,
  },
  {
    id: 'CS',
    k: 'C',
    kind: 'term',
    mr: 'छत्रपती शिवाजी महाराज टर्मिनस',
    hi: 'छत्रपति शिवाजी महाराज टर्मिनस',
    en: 'CHHATRAPATI SHIVAJI MAHARAJ TERMINUS',
    short: 'CSMT',
    s0: 4,
    s1: 264,
    conc: [-27, 4, -32.2, 32.8],
    tracks: { P1: 1, P2: 2, T1: 3, T2: 4, P5: 5, P6: 6 },
    col: 0x7a2f2a,
  },
  {
    id: 'MJ',
    k: 'C',
    kind: 'cut',
    mr: 'मस्जिद',
    hi: 'मस्जिद',
    en: 'MASJID',
    s0: 1061,
    s1: 1326,
    conc: [1040, 1061, 0, 0],
    tracks: { T1: 1, T2: 2 },
    col: 0x3f5f8a,
  },
];
const EDGE = 1.75; /* platform edge from the track centre */
for (const S of STN) {
  const L = (S.L = RAIL.L[S.k]),
    T = Object.keys(S.tracks),
    off = T.map(t => L.T[t]);
  S.y = L.y((S.s0 + S.s1) / 2) + 0.92;
  S.plat = [];
  const add = (l, r, eL, eR, nl, nr, a = S.s0, b = S.s1) => S.plat.push({ a, b, l, r, eL, eR, nl, nr, S });
  if (S.kind === 'cut' && T.length === 2)
    add(
      s => off[0](s) + EDGE,
      s => off[1](s) - EDGE,
      true,
      true,
      1,
      2,
    );
  else if (S.kind === 'term') {
    if (S.id === 'CS')
      add(
        s => L.L(s),
        s => off[0](s) - EDGE,
        false,
        true,
        0,
        1,
      );
    for (let i = 0; i < T.length - 1; i++)
      add(
        s => off[i](s) + EDGE,
        s => off[i + 1](s) - EDGE,
        true,
        true,
        i + 1,
        i + 2,
      );
    if (S.id === 'CS')
      add(
        s => off[5](s) + EDGE,
        s => L.E(s),
        true,
        false,
        6,
        0,
      );
  } else {
    add(
      s => L.L(s),
      s => off[0](s) - EDGE,
      false,
      true,
      0,
      1,
    );
    add(
      s => off[1](s) + EDGE,
      s => off[2](s) - EDGE,
      true,
      true,
      2,
      3,
    );
    add(
      s => off[3](s) + EDGE,
      s => L.E(s),
      true,
      false,
      4,
      0,
    );
  }
}
/* ---------- floors to stand on and things to bump into, filed by s ---------- */
const RPH = { W: { f: new Map(), b: new Map() }, C: { f: new Map(), b: new Map() }, cs: 4 };
const rphPut = (M, a, b, o) => {
  for (let i = Math.floor(a / RPH.cs); i <= Math.floor(b / RPH.cs); i++) {
    let l = M.get(i);
    if (!l) M.set(i, (l = []));
    l.push(o);
  }
};
/* a floor from s a..b, offset l..r (numbers or functions of s), height y (number or function of s) */
function railFloor(k, a, b, l, r, y, o = {}) {
  const F = v => (typeof v === 'function' ? v : () => v),
    q = Object.assign({ a, b, l: F(l), r: F(r), y: F(y) }, o);
  rphPut(RPH[k].f, a, b, q);
  return q;
}
/* a solid box; its underside y0 and top y1 */
function railBlock(k, a, b, l, r, y0, y1, o) {
  const q = Object.assign({ a, b, l, r, y0, y1 }, o);
  rphPut(RPH[k].b, a - 1, b + 1, q);
  return q;
}

/* ---------- drawing in line coordinates ---------- */
const _fa = {};
/* frame at (s, o): local +x to the right hand (rising o), +z back towards the terminus, +y up. turn: extra yaw */
function fr(g, L, s, o, y = 0, turn = 0) {
  L.at(s, o, _fa);
  return g.at(_fa.x, y, _fa.z, Math.atan2(-_fa.dx, -_fa.dz) + turn);
}
const pt = (L, s, o, y) => {
  L.at(s, o, _fa);
  return [_fa.x, y, _fa.z];
};
/* strips between neighbouring columns of a cross-section C(s) = [[o, y, shade], ...]; M[j] = material of strip j, null = leave out. The upper or outer side is seen when o rises */
function ribbon(g, L, a, b, ds, C, M) {
  const n = Math.max(1, Math.ceil((b - a) / ds - 1e-6));
  let p = C(a),
    P = p.map(c => pt(L, a, c[0], c[1]));
  g.at(0, 0, 0);
  for (let i = 1; i <= n; i++) {
    const s0 = a + ((b - a) * (i - 1)) / n,
      s = a + ((b - a) * i) / n,
      q = C(s),
      Qq = q.map(c => pt(L, s, c[0], c[1]));
    let w = 0;
    for (let j = 0; j < p.length - 1; j++) {
      const d = hyp(p[j + 1][0] - p[j][0], p[j + 1][1] - p[j][1]);
      if (M[j]) {
        g.mat(...(typeof M[j] === 'function' ? M[j](s0) : M[j]));
        const i0 = g.v;
        g.quadM(P[j], P[j + 1], Qq[j + 1], Qq[j], 0, 0, [p[j][2] ?? 1, p[j + 1][2] ?? 1, q[j + 1][2] ?? 1, q[j][2] ?? 1]);
        const U = g.uv.a,
          us = g.us;
        /* uv: u along the line, v across */ const V = [
          [s0, w],
          [s0, w + d],
          [s, w + d],
          [s, w],
        ];
        for (let e = 0; e < 4; e++) {
          U[(i0 + e) * 2] = V[e][0] * us;
          U[(i0 + e) * 2 + 1] = V[e][1] * us;
        }
      }
      w += d;
    }
    p = q;
    P = Qq;
  }
}
/* ---------- colours of the invented railway ---------- */
const SBR = { blue: 0x274b7a, cream: 0xe9e0cb, yellow: 0xe3ae1c, steel: 0x8b9396, dark: 0x23282b, red: 0xa62a22, green: 0x2f6f4a };
/* ---------- pieces ---------- */
function platformSlab(g, P, a, b, far) {
  const L = P.S.L,
    y = P.S.y,
    R = y - 0.92,
    by = R - 0.45,
    K = [RK.kota, 0xffffff, 0.5],
    cop = [RK.concrete, 0xe2dccd, 0.45],
    tac = [RK.tactile, 0xffffff, 0.5],
    wal = [RK.rubble, 0xf2eadb, 0.5],
    yel = [RK.paint, 0xd9a514, 0.6],
    C = s => {
      const l = P.l(s),
        r = P.r(s),
        o = [];
      if (P.eL)
        o.push(
          [l + 0.16, by, 0.35],
          [l + 0.16, y - 0.15, 0.55],
          [l, y - 0.15, 0.55],
          [l, y - 0.02, 1],
          [l + 0.02, y, 1],
          [l + 0.4, y, 1],
          [l + 0.72, y, 1],
          [l + 1.02, y, 1],
        );
      else o.push([l, y, 0.7]);
      const m0 = o[o.length - 1][0],
        m1 = P.eR ? r - 1.02 : r;
      o.push([(m0 + m1) / 2, y, 0.92]);
      if (P.eR)
        o.push(
          [r - 1.02, y, 1],
          [r - 0.72, y, 1],
          [r - 0.4, y, 1],
          [r - 0.02, y, 1],
          [r, y - 0.02, 1],
          [r, y - 0.15, 0.55],
          [r - 0.16, y - 0.15, 0.55],
          [r - 0.16, by, 0.35],
        );
      else o.push([r, y, 0.7]);
      return o;
    };
  const M = [];
  if (P.eL) M.push(wal, cop, cop, cop, yel, K, tac, K);
  else M.push(K);
  if (P.eR) M.push(K, tac, K, yel, cop, cop, cop, wal);
  else M.push(K);
  ribbon(g, L, a, b, far ? 20 : 5, C, M);
  for (const [s, e, d] of [
    [P.a, a, -1],
    [P.b, b, 1],
  ])
    if (Math.abs(s - e) < 0.01 && (P.S.kind !== 'term' || d > 0)) {
      /* the end: a ramp down to the track, fenced */ const l = P.l(s) + (P.eL ? 0.16 : 0),
        r = P.r(s) - (P.eR ? 0.16 : 0),
        w = Math.min(1.5, (r - l) * 0.4),
        m = (l + r) / 2,
        S1 = s + d * 7,
        q = (S_, o, Y) => pt(L, S_, o, Y),
        Z = (...v) => {
          g.at(0, 0, 0);
          if (d < 0) v.reverse();
          g.quadM(...v);
        };
      g.mat(...K);
      Z(q(s, l, y), q(s, m - w, y), q(s + d * 0.01, m - w, y), q(s + d * 0.01, l, y));
      g.mat(...wal);
      Z(q(s, m - w, y), q(s, l, y), q(s, l, by), q(s, m - w, by));
      Z(q(s, r, y), q(s, m + w, y), q(s, m + w, by), q(s, r, by));
      g.mat(RK.concrete, 0xb9b2a4, 0.5);
      Z(q(s, m - w, y), q(s, m + w, y), q(S1, m + w, by), q(S1, m - w, by));
      g.mat(...wal);
      g.at(0, 0, 0);
      const tri = (o, sd) => {
        const A = q(s, o, by),
          B = q(S1, o, by),
          D = q(s, o, y),
          i = g.v,
          a_ = L.at(s, o),
          n = [-a_.dz * sd, 0, a_.dx * sd];
        for (const p of [A, B, D]) g.vert(p[0], p[1], p[2], ...n, hyp(p[0] - A[0], p[2] - A[2]), p[1]);
        sd * d > 0 ? g.tri(i, i + 1, i + 2) : g.tri(i, i + 2, i + 1);
      };
      tri(m - w, -1);
      tri(m + w, 1);
    }
}
/* roofs: a butterfly over an island on one row of columns, a wing over a side platform with its columns near the wall */
const roofShape = (P, s) => {
  const l = P.l(s),
    r = P.r(s),
    w = r - l;
  if (P.eL && P.eR) {
    const m = (l + r) / 2;
    return {
      m,
      k: [
        [l - 0.28, 4.02],
        [m - 0.12, 3.62],
        [m + 0.12, 3.62],
        [r + 0.28, 4.02],
      ],
    };
  }
  return P.eR
    ? {
        m: l + Math.min(1.35, w * 0.35),
        k: [
          [l + 0.05, 3.5],
          [r + 0.28, 4.02],
        ],
      }
    : {
        m: r - Math.min(1.35, w * 0.35),
        k: [
          [l - 0.28, 4.02],
          [r - 0.05, 3.5],
        ],
      };
};
function platformRoof(g, P, a, b, far) {
  const L = P.S.L,
    y = P.S.y,
    th = 0.05,
    sh = s => {
      const h = hash(Math.round(s / 3.6) * 7 + P.a),
        k = 0.8 + 0.26 * h;
      return [RK.sheet, h < 0.13 ? [0.42 * k, 0.27 * k, 0.19 * k] : [0.46 * k, 0.53 * k, 0.56 * k], 0.5, h < 0.13 ? 0.05 : 0.25];
    },
    un = [RK.sheet, 0xd8d6cb, 0.5, 0.1],
    fa = [RK.paint, P.S.col, 0.5],
    C = s => {
      const K = roofShape(P, s).k,
        U = K.map(k => [k[0], y + k[1] - th, 0.62]),
        T = K.map(k => [k[0], y + k[1], 1]);
      return [...U.slice().reverse(), ...T, U[U.length - 1]];
    },
    n = P.eL && P.eR ? 4 : 2,
    M = [];
  for (let i = 0; i < n - 1; i++) M.push(un);
  M.push(fa);
  for (let i = 0; i < n - 1; i++) M.push(sh);
  M.push(fa);
  ribbon(g, L, a, b, far ? 14.4 : 3.6, C, M);
  /* fascia boards along the eaves */ if (!far)
    for (const e of [P.eL ? 0 : -1, P.eR ? n - 1 : -1])
      if (e >= 0)
        ribbon(
          g,
          L,
          a,
          b,
          7.2,
          s => {
            const k = roofShape(P, s).k[e],
              q = e ? 1 : -1;
            return q > 0
              ? [
                  [k[0], y + k[1] - 0.24, 0.8],
                  [k[0] + 0.03, y + k[1] - 0.24, 0.8],
                  [k[0] + 0.03, y + k[1] + 0.06],
                  [k[0] - 0.02, y + k[1] + 0.06],
                  [k[0] - 0.02, y + k[1] - 0.24, 0.7],
                  [k[0], y + k[1] - 0.24, 0.7],
                ]
              : [
                  [k[0], y + k[1] - 0.24, 0.7],
                  [k[0] + 0.02, y + k[1] - 0.24, 0.7],
                  [k[0] + 0.02, y + k[1] + 0.06],
                  [k[0] - 0.03, y + k[1] + 0.06],
                  [k[0] - 0.03, y + k[1] - 0.24, 0.8],
                  [k[0], y + k[1] - 0.24, 0.8],
                ];
          },
          [fa, fa, fa, fa, fa],
        );
}
function platformColumn(g, P, s, i, far) {
  /* steel box column in the station's colour, cantilever arms, gutter pipe */
  const L = P.S.L,
    y = P.S.y,
    Q_ = roofShape(P, s),
    m = Q_.m,
    K = Q_.k;
  fr(g, L, s, m, y);
  const h = 3.45,
    w = 0.13;
  g.mat(RK.paint, 0xd8d2c2, 0.5);
  if (far) {
    g.box(-w, 0, -w, w, h, w, 'td');
  } else {
    g.bev(-w, 1.45, -w, w, h, w, 0.02, 'td');
    g.mat(RK.paint, P.S.col, 0.5);
    g.bev(-w, 0.42, -w, w, 1.45, w, 0.02, 'td');
    for (let j = 0; j < 4; j++) {
      g.mat(RK.paint, j & 1 ? 0x17181a : 0xe0a812, 0.6);
      g.box(-w - 0.004, 0.42 + j * 0.16, -w - 0.004, w + 0.004, 0.42 + (j + 1) * 0.16, w + 0.004, 'td');
    }
    g.mat(RK.granite, 0x6f6a66, 0.5);
    g.bev(-0.3, 0, -0.3, 0.3, 0.42, 0.3, 0.03, 'd');
  }
  g.mat(RK.paint, 0x77827f, 0.55, 0.3);
  for (const [o, yy] of [K[0], K[K.length - 1]]) {
    const x = o - m,
      d = Math.sign(x),
      a = Math.abs(x);
    if (a < 0.3) continue;
    const tip = yy - 0.09,
      z = 0.055,
      pts = zz => [
        [d * w * 0.6, 3.02, zz],
        [d * a * 0.96, tip - 0.1, zz],
        [d * a * 0.96, tip, zz],
        [d * w * 0.6, 3.44, zz],
      ];
    const A = pts(z),
      B = pts(-z);
    if (d > 0) {
      g.quad(...A);
      g.quad(...B.slice().reverse());
      g.quad(B[0], B[1], A[1], A[0]);
    } else {
      g.quad(...A.slice().reverse());
      g.quad(...B);
      g.quad(A[0], A[1], B[1], B[0]);
    }
  }
  if (!far) {
    g.mat(RK.paint, 0xb9b3a4, 0.55);
    g.tube(
      [
        [w + 0.05, 0.42, w + 0.05],
        [w + 0.05, 3.5, w + 0.05],
      ],
      0.045,
      7,
    );
    for (const q of [1.2, 2.6]) g.box(w - 0.01, q, w - 0.01, w + 0.11, q + 0.04, w + 0.11);
  }
}
/* purlins that carry the sheets from column to column */
function platformBeams(g, P, a, b) {
  const L = P.S.L,
    y = P.S.y;
  g.mat(RK.paint, 0x77827f, 0.55, 0.3);
  const n = roofShape(P, a).k.length,
    at = (s, i, t) => {
      const K = roofShape(P, s).k,
        p = K[i],
        q = K[i + 1];
      return pt(L, s, lerp(p[0], q[0], t), y + lerp(p[1], q[1], t) - 0.085);
    };
  g.at(0, 0, 0);
  for (let i = 0; i < n - 1; i++) {
    if (n > 2 && i === 1) continue;
    for (const t of n > 2 ? [0.12, 0.52, 0.92] : [0.08, 0.36, 0.64, 0.92]) {
      const A = at(a, i, t),
        B = at(b, i, t);
      g.tube([A, B], 0.035, 4);
    }
  }
}
/* ---------- furniture. All pieces stand at the origin, front towards +z ---------- */
const FURN = {
  bench(g) {
    /* two polished slabs back to back on a concrete foot */ g.mat(RK.granite, 0x3a3537, 0.32);
    for (const d of [-1, 1]) {
      g.bev(-0.95, 0.42, Math.min(d * 0.05, d * 0.47), 0.95, 0.465, Math.max(d * 0.05, d * 0.47), 0.012);
    }
    g.push();
    g.mat(RK.granite, 0x453f41, 0.32);
    g.bev(-0.95, 0.52, -0.035, 0.95, 0.88, 0.035, 0.012);
    g.pop();
    g.mat(RK.concrete, 0xb7b0a2, 0.5);
    for (const x of [-0.7, 0.7]) {
      g.bev(x - 0.06, 0, -0.4, x + 0.06, 0.42, 0.4, 0.015, 'td');
      g.box(x - 0.04, 0.42, -0.03, x + 0.04, 0.54, 0.03, 'td');
    }
  },
  seats(g) {
    /* four perforated steel seats on one beam */ g.mat(RK.paint, 0x2b2f31, 0.5, 0.3);
    g.box(-1.15, 0.32, -0.04, 1.15, 0.38, 0.04);
    for (const x of [-0.86, 0.86]) {
      g.tube(
        [
          [x, 0.34, 0],
          [x, 0.04, 0],
        ],
        0.028,
        6,
      );
      g.box(x - 0.03, 0, -0.3, x + 0.03, 0.04, 0.3, 'd');
    }
    for (let i = 0; i < 4; i++) {
      const x = -0.84 + i * 0.56;
      const N = 7,
        P = [
          [0.25, 0.435],
          [0.22, 0.415],
          [0.06, 0.395],
          [-0.14, 0.4],
          [-0.22, 0.44],
          [-0.28, 0.62],
          [-0.33, 0.84],
        ];
      for (let j = 0; j < N - 1; j++) {
        const [z0, y0] = P[j],
          [z1, y1] = P[j + 1];
        g.mat(RK.perf, 0xc5cbce, 0.4, 0.75);
        g.quad([x - 0.24, y0, z0], [x + 0.24, y0, z0], [x + 0.24, y1, z1], [x - 0.24, y1, z1]);
        g.quad([x + 0.24, y0 - 0.006, z0], [x - 0.24, y0 - 0.006, z0], [x - 0.24, y1 - 0.006, z1], [x + 0.24, y1 - 0.006, z1]);
      }
      g.mat(RK.polish, 0xd5d9db, 0.3, 0.9);
      for (const e of [-0.24, 0.24])
        g.tube(
          P.map(p => [x + e, p[1], p[0]]),
          0.01,
          4,
        );
    }
    for (const x of [-1.12, 1.12])
      g.tube(
        [
          [x, 0.36, -0.18],
          [x, 0.6, -0.2],
          [x, 0.62, 0.16],
          [x, 0.38, 0.2],
        ],
        0.014,
        5,
      );
  },
  bins(g) {
    for (const [x, c] of [
      [-0.27, 0x2f7a45],
      [0.27, 0x2a5f9e],
    ]) {
      g.mat(RK.perf, 0xc9ced0, 0.4, 0.7);
      g.lathe(
        x,
        0,
        [
          [0.17, 0.16],
          [0.18, 0.8],
        ],
        14,
      );
      g.mat(RK.plain, 0x0c0d0e, 0.8);
      g.disc(x, 0.74, 0, 0.17, 12);
      g.mat(RK.paint, c, 0.45);
      g.lathe(
        x,
        0,
        [
          [0.185, 0.8],
          [0.195, 0.83],
          [0.185, 0.86],
          [0.15, 0.86],
        ],
        14,
      );
    }
    g.mat(RK.polish, 0xb7bcbf, 0.35, 0.8);
    g.tube(
      [
        [-0.52, 0, 0],
        [-0.52, 1.0, 0],
        [0.52, 1.0, 0],
        [0.52, 0, 0],
      ],
      0.019,
      6,
    );
    g.tube(
      [
        [-0.52, 0.47, 0],
        [0.52, 0.47, 0],
      ],
      0.014,
      5,
    );
    g.sign(0, 1.1, 0.012, 1, 0, 0.3, 0.1, RC_.bin);
    g.mat(RK.paint, 0x2b2f31, 0.5);
    g.box(-0.31, 0.995, -0.012, 0.31, 1.205, 0.01);
  },
  water(g) {
    /* drinking water: a granite trough with taps */ g.mat(RK.glaze, 0xffffff, 0.5);
    g.box(-0.95, 0, -0.32, 0.95, 0.78, 0.22, 'td');
    g.mat(RK.granite, 0x5d5658, 0.3);
    g.bev(-1.0, 0.78, -0.36, 1.0, 0.84, 0.3, 0.015);
    g.mat(RK.glaze, 0xffffff, 0.5);
    g.box(-1.0, 0.84, -0.36, 1.0, 1.95, -0.26, 'd');
    g.mat(RK.granite, 0x2f2b2d, 0.3);
    g.quad([-0.9, 0.846, 0.24], [0.9, 0.846, 0.24], [0.9, 0.846, -0.2], [-0.9, 0.846, -0.2]);
    g.mat(RK.polish, 0xc9cfd2, 0.25, 0.95);
    for (const x of [-0.6, -0.2, 0.2, 0.6]) {
      g.tube(
        [
          [x, 1.18, -0.26],
          [x, 1.18, -0.12],
          [x, 1.1, -0.09],
        ],
        0.017,
        6,
      );
      g.box(x - 0.03, 1.2, -0.16, x + 0.03, 1.215, -0.14);
    }
    g.sign(0, 1.66, -0.255, 1, 0, 0.72, 0.2, RC_.water);
    g.mat(RK.paint, 0x274b7a, 0.5);
    g.box(-1.02, 1.93, -0.38, 1.02, 1.99, -0.2);
  },
  fire(g) {
    /* sand buckets on a rail */ g.mat(RK.paint, 0xa9231c, 0.45);
    g.box(-0.75, 1.25, -0.03, 0.75, 1.3, 0.0);
    for (const x of [-0.7, 0.7]) g.box(x - 0.025, 0, -0.03, x + 0.025, 1.55, 0.01, 'd');
    for (let i = 0; i < 4; i++) {
      const x = -0.51 + i * 0.34;
      g.mat(RK.paint, 0xb3261e, 0.35);
      g.lathe(
        x,
        0.13,
        [
          [0.02, 0.92],
          [0.09, 0.92],
          [0.125, 1.16],
          [0.13, 1.17],
        ],
        12,
      );
      g.mat(RK.soil, 0xe9cf9a, 0.6);
      g.disc(x, 1.12, 0.13, 0.115, 10);
      g.mat(RK.polish, 0x70767a, 0.4, 0.8);
      g.tube(
        [
          [x - 0.125, 1.16, 0.13],
          [x - 0.06, 1.3, 0.07],
          [x + 0.06, 1.3, 0.07],
          [x + 0.125, 1.16, 0.13],
        ],
        0.006,
        4,
      );
    }
    g.mat(RK.paint, 0xa9231c, 0.45);
    g.box(-0.42, 1.38, -0.02, 0.42, 1.56, 0.0);
    g.sign(0, 1.47, 0.004, 1, 0, 0.4, 0.08, RC_.fire);
  },
  weigh(g) {
    /* the weighing machine with its lucky wheel */ g.mat(RK.paint, 0xb3201c, 0.35);
    g.bev(-0.36, 0.14, -0.34, 0.36, 1.62, 0.02, 0.03);
    g.mat(RK.paint, 0xe8b01e, 0.35);
    g.bev(-0.4, 1.62, -0.36, 0.4, 1.92, 0.04, 0.04);
    g.bev(-0.4, 0.0, -0.38, 0.4, 0.14, 0.1, 0.02, 'd');
    g.mat(RK.chequer, 0xb9bec1, 0.45, 0.6);
    g.bev(-0.3, 0.0, 0.1, 0.3, 0.11, 0.62, 0.02, 'd');
    g.mat(RK.vinyl, 0x222326, 0.7);
    g.quad([-0.26, 0.112, 0.58], [0.26, 0.112, 0.58], [0.26, 0.112, 0.16], [-0.26, 0.112, 0.16]);
    g.mat(RK.polish, 0xd8dcde, 0.25, 0.95);
    const ring = [];
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * TAU;
      ring.push([Math.sin(a) * 0.265, 1.28 + Math.cos(a) * 0.265, 0.03]);
    }
    g.tube(ring, 0.022, 5);
    g.sign(0, 1.28, 0.024, 1, 0, 0.25, 0.25, RC_.wheel, 0.16);
    g.sign(0, 1.77, 0.044, 1, 0, 0.36, 0.12, RC_.weigh, 0.22);
    g.sign(0, 0.62, 0.024, 1, 0, 0.27, 0.3, RC_.weigh2, 0.03);
    for (let i = 0; i < 14; i++) {
      const t = (i / 14) * TAU,
        x = Math.sin(t) * 0.325,
        y = 1.28 + Math.cos(t) * 0.315;
      g.mat(RK.plain, [0xff5030, 0xffd040, 0x50e070, 0x50a0ff][i & 3], 0.4, 0, 0.35);
      g.dome(x, y - 0.012, 0.022, 0.015, 0.02, 6, 2);
    }
    g.mat(RK.polish, 0x9aa0a3, 0.3, 0.9);
    g.box(0.22, 0.98, 0.02, 0.3, 1.06, 0.045);
    g.box(-0.1, 0.22, 0.02, 0.1, 0.28, 0.05);
  },
  phonebox(g) {
    /* emergency call point */ g.mat(RK.paint, 0xb3261e, 0.4);
    g.bev(-0.16, 0, -0.12, 0.16, 1.75, 0.12, 0.03, 'd');
    g.mat(RK.polish, 0xc9cfd2, 0.3, 0.9);
    g.bev(-0.12, 1.02, 0.12, 0.12, 1.42, 0.135, 0.008);
    g.mat(RK.plain, 0x2f7bff, 0.3, 0, 0.2);
    g.dome(0, 1.75, 0, 0.07, 0.1, 10, 4);
    g.mat(RK.paint, 0xe0241c, 0.3);
    g.dome(0, 1.14, 0.135, 0.03, 0.02, 8, 2);
    g.sign(0, 1.58, 0.124, 1, 0, 0.14, 0.1, RC_.sos);
  },
  speaker(g) {
    /* horn loudspeaker pair, hangs at the origin */ g.mat(RK.paint, 0xc9c6ba, 0.5);
    for (const d of [-1, 1]) {
      g.push();
      g.sub(0, 0, 0, d > 0 ? 0 : PI);
      const m = [];
      g.mtx(new M4().makeRotationX(PI / 2 + 0.25));
      g.lathe(
        0,
        0,
        [
          [0.04, 0.02],
          [0.05, 0.1],
          [0.09, 0.2],
          [0.16, 0.28],
          [0.17, 0.28],
        ],
        12,
      );
      g.lathe(
        0,
        0,
        [
          [0.16, 0.28],
          [0.085, 0.2],
          [0.045, 0.1],
        ],
        12,
      );
      g.mtx(null);
      g.pop();
    }
    g.box(-0.03, 0.0, -0.03, 0.03, 0.22, 0.03);
  },
  tube(g) {
    /* a lamp: batten and two tubes, hangs at the origin, along z */ g.mat(RK.paint, 0xe9ecec, 0.45);
    g.box(-0.09, 0.02, -0.62, 0.09, 0.07, 0.62);
    g.mat(RK.plain, 0xe9f4ff, 0.3, 0, 0.62);
    for (const x of [-0.045, 0.045]) g.box(x - 0.014, -0.012, -0.58, x + 0.014, 0.02, 0.58, 't');
  },
  cctv(g) {
    g.mat(RK.paint, 0xdadcdc, 0.4);
    g.box(-0.03, 0, -0.03, 0.03, 0.16, 0.03);
    g.dome(0, -0.1, 0, 0.001, 0.001, 6, 2);
    g.mat(RK.plain, 0x101215, 0.1);
    g.lathe(
      0,
      0,
      [
        [0.01, -0.09],
        [0.055, -0.05],
        [0.075, 0],
        [0.08, 0.01],
      ],
      10,
    );
  },
};
/* ---------- the picture sheet: names, boards, notices, invented films, all in three languages ---------- */
const RC_ = {};
{
  let i = 0;
  for (const S of STN) {
    RC_['n' + S.id] = [(i & 1) * 1024, (i >> 1) * 256, 1024, 256];
    i++;
  }
  RC_.map = [1024, 512, 1024, 256];
  for (let j = 0; j < 8; j++) RC_['f' + j] = [j * 256, 768, 256, 384];
  const row = (y, h, L) => {
    let x = 0;
    for (const [n, w] of L) {
      RC_[n] = [x, y, w, h];
      x += w;
    }
  };
  row(1152, 128, [
    ['ticket', 512],
    ['tea', 512],
    ['books', 512],
    ['nocross', 512],
  ]);
  row(1280, 128, [
    ['ladies', 256],
    ['first', 256],
    ['divy', 256],
    ['exit', 512],
    ['fob', 512],
    ['danger', 256],
  ]);
  row(1408, 256, [
    ['wheel', 256],
    ['weigh2', 256],
    ['fares', 512],
    ['menu', 256],
    ['times', 512],
    ['atvm', 256],
  ]);
  row(1664, 128, [
    ['weigh', 256],
    ['water', 512],
    ['help', 256],
    ['bin', 256],
    ['fire', 512],
    ['sos', 256],
  ]);
  row(1792, 128, [
    ['p1', 128],
    ['p2', 128],
    ['p3', 128],
    ['p4', 128],
    ['p5', 128],
    ['p6', 128],
    ['brand', 768],
    ['way', 512],
  ]);
  row(1920, 128, [
    ['mind', 512],
    ['clean', 512],
    ['news', 512],
    ['queue', 512],
  ]);
}
const FILMS = [
  ['रात्र आणि लोकल', 'RAATRA ANI LOCAL', '#101c3a', '#e8b23a', 0],
  ['प्लॅटफॉर्म नंबर ९', 'PLATFORM No. 9', '#7a1f1a', '#ffe08a', 1],
  ['डब्बेवाला', 'DABBEWALA: The Last Mile', '#1f5a46', '#fff0c8', 2],
  ['पावसाची शपथ', 'PAAVSACHI SHAPATH', '#234f7a', '#cfeaff', 3],
  ['हिरो हिरालाल', 'HERO HIRALAL', '#c8501c', '#fff4c0', 4],
  ['सात बेटं', 'SAAT BETA', '#0f6a72', '#ffd86a', 5],
  ['चंद्रकोर', 'CHANDRAKOR', '#3b1c52', '#ffc9de', 6],
  ['टॅक्सी नंबर ११११', 'TAXI No. 1111', '#1a1a18', '#f5b400', 7],
];
function makeRailAtlas() {
  const S = RATL,
    c = cv(S),
    g = c.getContext('2d'),
    R = RNG(4711);
  g.fillStyle = '#c8c2b4';
  g.fillRect(0, 0, S, S);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  const F = (w, s, f) => `${w} ${s}px "${f}", "Nirmala UI", "Kohinoor Devanagari", sans-serif`,
    fit = (t, x, y, w, s, wt, fam, col, st) => {
      g.font = F(wt, s, fam);
      const m = g.measureText(t).width;
      if (m > w) g.font = F(wt, (s * w) / m, fam);
      if (st) {
        g.strokeStyle = st;
        g.lineWidth = s * 0.14;
        g.strokeText(t, x, y);
      }
      g.fillStyle = col;
      g.fillText(t, x, y);
    };
  const box = (n, f, line, lw = 6, r = 10) => {
      const [x, y, w, h] = RC_[n];
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.fillStyle = f;
      g.fillRect(x, y, w, h);
      if (line) {
        g.strokeStyle = line;
        g.lineWidth = lw;
        g.strokeRect(x + r, y + r, w - 2 * r, h - 2 * r);
      }
      return [x, y, w, h, x + w / 2, y + h / 2];
    },
    end = (dirt = 0.16) => {
      /* weather */ g.restore();
    },
    wear = (n, k = 1) => {
      const [x, y, w, h] = RC_[n];
      for (let i = 0; i < 26 * k; i++) {
        g.fillStyle = `rgba(60,44,28,${R.r(0.02, 0.1)})`;
        const a = x + R() * w,
          W = R.r(2, 9);
        g.fillRect(a, y + R() * h * 0.3, Math.min(W, x + w - a), h * R.r(0.3, 0.9));
      }
      const q = g.createLinearGradient(0, y + h * 0.6, 0, y + h);
      q.addColorStop(0, 'rgba(50,36,22,0)');
      q.addColorStop(1, 'rgba(50,36,22,.20)');
      g.fillStyle = q;
      g.fillRect(x, y, w, h);
      for (let i = 0; i < 5 * k; i++) {
        g.fillStyle = `rgba(96,52,24,${R.r(0.15, 0.5)})`;
        g.beginPath();
        g.ellipse(x + R() * w, y + (R() < 0.5 ? R() * 14 : h - R() * 14), R.r(3, 16), R.r(2, 6), 0, 0, TAU);
        g.fill();
      }
    };
  /* station names: black on yellow */ for (const s of STN) {
    const n = 'n' + s.id,
      [x, y, w, h, X] = box(n, '#f0be12', '#14110a', 8, 12);
    fit(s.mr, X, y + 62, w - 110, 84, 700, 'Baloo 2', '#14110a');
    if (s.hi !== s.mr) fit(s.hi, X, y + 130, w - 110, 62, 700, 'Baloo 2', '#14110a');
    else fit(s.hi, X, y + 132, w - 110, 62, 700, 'Baloo 2', '#14110a');
    fit(s.en, X, y + 200, w - 90, 74, 700, 'Khand', '#14110a');
    end();
    wear(n, 1.4);
  }
  {
    /* the line map */ const [x, y, w, h] = box('map', '#f4efe2', '#23282b', 5, 8);
    fit('तुम्ही इथे आहात · आप यहाँ हैं · YOU ARE HERE', x + w / 2, y + 28, w - 60, 28, 700, 'Baloo 2', '#23282b');
    const L = (yy, col, N) => {
      g.strokeStyle = col;
      g.lineWidth = 12;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x + 60, yy);
      g.lineTo(x + w - 60, yy);
      g.stroke();
      N.forEach((t, i) => {
        const X = x + 60 + ((w - 120) * i) / (N.length - 1);
        g.fillStyle = '#fff';
        g.strokeStyle = '#23282b';
        g.lineWidth = 4;
        g.beginPath();
        g.arc(X, yy, 11, 0, TAU);
        g.fill();
        g.stroke();
        g.save();
        g.translate(X + 4, yy - 18);
        g.rotate(-0.42);
        g.textAlign = 'left';
        fit(t, 0, 0, 170, 21, 700, 'Khand', '#23282b');
        g.restore();
        g.textAlign = 'center';
      });
    };
    L(y + 116, '#7a2f86', [
      'Churchgate',
      'Marine Lines',
      'Charni Road',
      'Grant Road',
      'Mumbai Central',
      'Dadar',
      'Bandra',
      'Andheri',
      'Borivali',
      'Virar',
    ]);
    L(y + 214, '#b3261e', ['CSMT', 'Masjid', 'Sandhurst Road', 'Byculla', 'Dadar', 'Kurla', 'Ghatkopar', 'Thane', 'Dombivli', 'Kalyan']);
    end();
    wear('map', 0.6);
  }
  /* invented films, painted */ FILMS.forEach(([mr, en, dark, light, k], j) => {
    const n = 'f' + j,
      [x, y, w, h] = box(n, dark),
      q = g.createLinearGradient(x, y, x + w * 0.4, y + h);
    q.addColorStop(0, light);
    q.addColorStop(0.42, dark);
    q.addColorStop(1, '#0a0806');
    g.fillStyle = q;
    g.fillRect(x, y, w, h);
    g.globalAlpha = 0.22;
    g.fillStyle = light;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + j;
      g.beginPath();
      g.moveTo(x + w * 0.5, y + h * 0.36);
      g.arc(x + w * 0.5, y + h * 0.36, 420, a, a + 0.16);
      g.fill();
    }
    g.globalAlpha = 1;
    const face = (cx, cy, s, dir, sk, hair, cloth, wom) => {
      g.save();
      g.translate(cx, cy);
      g.scale(s * dir, s);
      g.fillStyle = cloth;
      g.beginPath();
      g.moveTo(-92, 170);
      g.quadraticCurveTo(-84, 70, -24, 60);
      g.lineTo(28, 60);
      g.quadraticCurveTo(88, 72, 98, 170);
      g.fill();
      g.fillStyle = hair;
      if (wom) {
        g.beginPath();
        g.ellipse(-8, 16, 54, 88, 0, 0, TAU);
        g.fill();
      }
      g.fillStyle = sk;
      g.fillRect(-17, 26, 38, 46);
      g.beginPath();
      g.ellipse(4, 0, 36, 49, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(0,0,0,.24)';
      g.beginPath();
      g.ellipse(-15, 8, 20, 44, 0, 0, TAU);
      g.fill();
      g.fillStyle = sk;
      g.beginPath();
      g.moveTo(36, -6);
      g.quadraticCurveTo(48, 10, 36, 14);
      g.fill();
      g.fillStyle = hair;
      g.beginPath();
      g.ellipse(-4, -30, 43, 29, -0.1, 0, TAU);
      g.fill();
      g.fillRect(12, -9, 17, 4);
      g.beginPath();
      g.ellipse(21, -1, 5, 3, 0, 0, TAU);
      g.fill();
      if (!wom) {
        g.fillRect(12, 20, 24, 5);
      }
      g.fillStyle = '#9a2f26';
      g.fillRect(14, 27, 18, 4);
      g.restore();
    };
    const sk = ['#b9804f', '#a96f45', '#c99263', '#8f5c3a'],
      cl = ['#e8dcc0', '#26323f', '#b32a22', '#d9a92a', '#2f6b52'];
    if (k === 0) {
      g.fillStyle = '#f7ecc8';
      g.beginPath();
      g.arc(x + 190, y + 70, 34, 0, TAU);
      g.fill();
      g.fillStyle = '#0a0f1e';
      g.fillRect(x + 20, y + 232, w - 40, 52);
      for (let i = 0; i < 7; i++) {
        g.fillStyle = '#ffd98a';
        g.fillRect(x + 32 + i * 29, y + 242, 19, 17);
      }
      face(x + 104, y + 148, 0.92, 1, sk[1], '#12100e', cl[1]);
    } else if (k === 1) {
      face(x + 84, y + 150, 0.86, 1, sk[0], '#15110e', cl[0]);
      face(x + 180, y + 164, 0.74, -1, sk[2], '#1a0f0c', cl[2], 1);
    } else if (k === 2) {
      face(x + 128, y + 140, 1, 1, sk[3], '#eae6dc', '#f2ead4');
      g.fillStyle = '#c9ced1';
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.ellipse(x + 52 + i * 50, y + 262, 22, 9, 0, 0, TAU);
        g.fill();
        g.fillRect(x + 30 + i * 50, y + 262, 44, 26);
      }
    } else if (k === 3) {
      face(x + 100, y + 158, 0.84, 1, sk[1], '#14100d', cl[4]);
      face(x + 172, y + 152, 0.8, -1, sk[2], '#1a0f0c', cl[3], 1);
      g.strokeStyle = 'rgba(220,240,255,.5)';
      g.lineWidth = 2;
      for (let i = 0; i < 70; i++) {
        const a = x + R() * w,
          b = y + R() * h * 0.7;
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(a - 7, b + 26);
        g.stroke();
      }
    } else if (k === 4) {
      g.save();
      g.translate(x + 128, y + 150);
      g.rotate(-0.12);
      face(0, 0, 1.12, 1, sk[0], '#17120e', cl[2]);
      g.fillStyle = '#14161a';
      g.fillRect(4, -11, 40, 13);
      g.restore();
    } else if (k === 5) {
      g.fillStyle = '#0a3f48';
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.ellipse(x + 26 + i * 34, y + 232 - (i % 3) * 16, 30, 20, 0, PI, 0);
        g.fill();
        g.fillRect(x + 25 + i * 34, y + 186 - (i % 3) * 16, 4, 40);
      }
      face(x + 128, y + 132, 0.84, 1, sk[2], '#1a0f0c', cl[3], 1);
    } else if (k === 6) {
      g.strokeStyle = '#fff1d0';
      g.lineWidth = 12;
      g.beginPath();
      g.arc(x + 180, y + 84, 40, 0.9, 4.6);
      g.stroke();
      face(x + 112, y + 158, 0.98, 1, sk[2], '#160d0b', '#b04a7c', 1);
    } else {
      g.fillStyle = '#f5b400';
      g.fillRect(x + 46, y + 176, 164, 40);
      g.fillStyle = '#101010';
      g.fillRect(x + 22, y + 212, 212, 54);
      g.fillStyle = '#ffe9a8';
      for (const a of [44, 212]) {
        g.beginPath();
        g.arc(x + a, y + 238, 13, 0, TAU);
        g.fill();
      }
      face(x + 128, y + 104, 0.72, 1, sk[1], '#14100d', '#b39a63');
    }
    const u = g.createLinearGradient(0, y + 250, 0, y + h);
    u.addColorStop(0, 'rgba(0,0,0,0)');
    u.addColorStop(0.4, 'rgba(0,0,0,.72)');
    g.fillStyle = u;
    g.fillRect(x, y + 250, w, h - 250);
    fit(mr, x + w / 2, y + 306, w - 26, 46, 400, 'Yatra One', light, 'rgba(20,6,4,.9)');
    fit(en, x + w / 2, y + 342, w - 30, 24, 700, 'Khand', '#fff');
    fit(
      ['शुक्रवारपासून', 'गर्दीचा दुसरा आठवडा', 'आता चित्रपटगृहात', 'लवकरच येत आहे'][j & 3],
      x + w / 2,
      y + 366,
      w - 40,
      16,
      600,
      'Baloo 2',
      '#ffffffcc',
    );
    end();
    wear(n, 0.8);
  });
  const tri = (n, bg, fg, a, b, c2, o = {}) => {
    const [x, y, w, h, X] = box(n, bg, o.line === undefined ? fg : o.line, 5, 7),
      L = o.icon ? h * 0.95 : 0,
      W = w - 34 - L;
    fit(a, X + L / 2, y + h * 0.27, W, h * 0.3, 700, 'Baloo 2', fg);
    fit(b, X + L / 2, y + h * 0.54, W, h * 0.25, 700, 'Baloo 2', fg);
    fit(c2, X + L / 2, y + h * 0.8, W, h * 0.27, 700, 'Khand', fg);
    if (o.icon) o.icon(x + h * 0.52, y + h * 0.5, h * 0.34);
    end();
    wear(n, 0.5);
  };
  tri('ticket', '#123f7d', '#ffffff', 'तिकीट खिडकी', 'टिकट खिड़की', 'TICKETS  ·  ₹ 5 / 10');
  tri('tea', '#a8321c', '#ffe9b8', 'चहा · वडा पाव · भजी', 'आपली टपरी', 'CHAI  VADA PAV  SNACKS');
  tri('books', '#f2e6c4', '#7a1f1a', 'वाचनालय', 'पुस्तकें · पत्रिकाएँ', 'BOOKS & PAPERS');
  tri('nocross', '#c4261c', '#ffffff', 'रूळ ओलांडू नका', 'पटरी पार न करें', 'DO NOT CROSS THE TRACKS', {
    icon: (x, y, r) => {
      g.strokeStyle = '#fff';
      g.lineWidth = r * 0.22;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.moveTo(x - r * 0.7, y - r * 0.7);
      g.lineTo(x + r * 0.7, y + r * 0.7);
      g.stroke();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x, y - r * 0.5, r * 0.16, 0, TAU);
      g.fill();
      g.lineWidth = r * 0.16;
      g.beginPath();
      g.moveTo(x, y - r * 0.3);
      g.lineTo(x, y + r * 0.15);
      g.lineTo(x - r * 0.28, y + r * 0.6);
      g.moveTo(x, y + r * 0.15);
      g.lineTo(x + r * 0.28, y + r * 0.6);
      g.stroke();
    },
  });
  {
    const [x, y, w, h] = box('ladies', '#1f7a46');
    g.fillStyle = '#f2f2ea';
    for (let i = -4; i < 14; i++) {
      g.beginPath();
      g.moveTo(x + i * 40, y + h);
      g.lineTo(x + i * 40 + 18, y + h);
      g.lineTo(x + i * 40 + 18 + 60, y);
      g.lineTo(x + i * 40 + 60, y);
      g.fill();
    }
    g.fillStyle = '#1f7a46';
    g.fillRect(x + 18, y + 22, w - 36, h - 44);
    fit('महिला · LADIES', x + w / 2, y + 50, w - 50, 36, 700, 'Baloo 2', '#fff');
    fit('डबा · COLEN', x + w / 2, y + 84, w - 60, 28, 700, 'Khand', '#fff');
    end();
  }
  {
    const [x, y, w, h] = box('first', '#f2f0e6');
    g.fillStyle = '#b3261e';
    for (let i = -4; i < 14; i++) {
      g.beginPath();
      g.moveTo(x + i * 40, y + h);
      g.lineTo(x + i * 40 + 18, y + h);
      g.lineTo(x + i * 40 + 78, y);
      g.lineTo(x + i * 40 + 60, y);
      g.fill();
    }
    g.fillStyle = '#f2f0e6';
    g.fillRect(x + 18, y + 22, w - 36, h - 44);
    fit('प्रथम श्रेणी', x + w / 2, y + 50, w - 50, 36, 700, 'Baloo 2', '#b3261e');
    fit('FIRST CLASS', x + w / 2, y + 84, w - 60, 30, 700, 'Khand', '#b3261e');
    end();
  }
  tri('divy', '#1d5fa8', '#ffffff', 'दिव्यांग', 'दिव्यांग', 'RESERVED SEATS');
  const arrow = d => (x, y, r) => {
    g.fillStyle = '#ffffff';
    g.save();
    g.translate(x, y);
    g.rotate(d);
    g.beginPath();
    g.moveTo(r, 0);
    g.lineTo(0, -r * 0.8);
    g.lineTo(0, -r * 0.3);
    g.lineTo(-r, -r * 0.3);
    g.lineTo(-r, r * 0.3);
    g.lineTo(0, r * 0.3);
    g.lineTo(0, r * 0.8);
    g.fill();
    g.restore();
  };
  tri('exit', '#0f6a3c', '#ffffff', 'बाहेर', 'निकास', 'WAY OUT', { icon: arrow(-PI / 4) });
  tri('fob', '#123f7d', '#ffffff', 'पादचारी पूल', 'पैदल पुल', 'FOOTBRIDGE  ·  ALL PLATFORMS', { icon: arrow(-PI / 4) });
  {
    const [x, y, w, h, X] = box('danger', '#f2f0e6', '#b3261e', 6, 6);
    g.fillStyle = '#b3261e';
    g.beginPath();
    g.moveTo(X + 8, y + 12);
    g.lineTo(X - 26, y + 62);
    g.lineTo(X - 4, y + 62);
    g.lineTo(X - 14, y + 92);
    g.lineTo(X + 26, y + 46);
    g.lineTo(X + 4, y + 46);
    g.fill();
    fit('धोका २५,००० व्होल्ट DANGER', X, y + 110, w - 30, 20, 700, 'Baloo 2', '#b3261e');
    end();
  }
  {
    const [x, y, w, h, X, Y] = box('wheel', '#1b1712');
    for (let i = 0; i < 16; i++) {
      g.fillStyle = ['#c4261c', '#f0be12', '#1f7a46', '#1d5fa8'][i & 3];
      g.beginPath();
      g.moveTo(X, Y);
      g.arc(X, Y, 122, (i / 16) * TAU, ((i + 1) / 16) * TAU);
      g.fill();
    }
    g.fillStyle = '#f6eeda';
    g.beginPath();
    g.arc(X, Y, 78, 0, TAU);
    g.fill();
    for (let i = 0; i < 12; i++) {
      g.save();
      g.translate(X, Y);
      g.rotate((i / 12) * TAU);
      fit(String(i * 10), 0, -62, 30, 20, 700, 'Khand', '#23282b');
      g.restore();
    }
    g.fillStyle = '#c4261c';
    g.save();
    g.translate(X, Y);
    g.rotate(2.2);
    g.beginPath();
    g.moveTo(0, -58);
    g.lineTo(6, 0);
    g.lineTo(-6, 0);
    g.fill();
    g.restore();
    g.fillStyle = '#23282b';
    g.beginPath();
    g.arc(X, Y, 11, 0, TAU);
    g.fill();
    end();
  }
  {
    const [x, y, w, h, X] = box('weigh2', '#f7ead0', '#b3261e', 8, 8);
    fit('तुमचं वजन', X, y + 44, w - 40, 44, 400, 'Yatra One', '#b3261e');
    fit('आणि', X, y + 84, w - 40, 28, 700, 'Baloo 2', '#1b1712');
    fit('तुमचं भविष्य', X, y + 124, w - 40, 44, 400, 'Yatra One', '#123f7d');
    fit('WEIGHT & FORTUNE', X, y + 172, w - 40, 30, 700, 'Khand', '#1b1712');
    fit('₹ 2', X, y + 216, w - 40, 48, 700, 'Baloo 2', '#b3261e');
    end();
  }
  tri('weigh', '#f0be12', '#a3180f', 'वजन', 'नशीब आजमावा', 'LUCKY WEIGHT');
  {
    const [x, y, w, h] = box('fares', '#f4efe2', '#123f7d', 6, 7);
    g.fillStyle = '#123f7d';
    g.fillRect(x + 10, y + 10, w - 20, 40);
    fit('भाडे · किराया · FARES', x + w / 2, y + 31, w - 60, 32, 700, 'Baloo 2', '#fff');
    g.textAlign = 'left';
    [
      ['Marine Lines · मरीन लाईन्स', 5],
      ['Charni Road · चर्नी रोड', 5],
      ['Grant Road · ग्रँट रोड', 5],
      ['Dadar · दादर', 10],
      ['Andheri · अंधेरी', 10],
      ['Borivali · बोरिवली', 15],
      ['Virar · विरार', 20],
    ].forEach((r, i) => {
      fit(r[0], x + 26, y + 72 + i * 26, w - 130, 23, 700, 'Baloo 2', '#23282b');
      fit('₹ ' + r[1], x + w - 86, y + 72 + i * 26, 70, 25, 700, 'Khand', '#b3261e');
    });
    g.textAlign = 'center';
    end();
    wear('fares', 0.5);
  }
  {
    const [x, y, w, h, X] = box('menu', '#1f2320', '#d9a92a', 5, 7);
    fit('आजचा मेनू', X, y + 34, w - 40, 36, 400, 'Yatra One', '#ffd86a');
    g.textAlign = 'left';
    [
      ['कटिंग चहा', 10],
      ['वडा पाव', 20],
      ['समोसा', 18],
      ['कांदा भजी', 25],
      ['पाणी बाटली', 15],
      ['पोहे', 25],
    ].forEach((r, i) => {
      fit(r[0], x + 24, y + 78 + i * 28, 140, 25, 700, 'Baloo 2', '#fff6dc');
      fit('₹' + r[1], x + w - 66, y + 78 + i * 28, 50, 25, 700, 'Khand', '#ffd86a');
    });
    g.textAlign = 'center';
    end();
  }
  {
    const [x, y, w, h] = box('times', '#f4efe2', '#23282b', 5, 7);
    fit('वेळापत्रक · TIMETABLE', x + w / 2, y + 28, w - 60, 28, 700, 'Baloo 2', '#23282b');
    g.fillStyle = '#23282b';
    for (let i = 0; i < 11; i++) {
      g.globalAlpha = 0.75;
      for (let j = 0; j < 9; j++) g.fillRect(x + 22 + j * 53, y + 56 + i * 17, 26 + R() * 14, 6);
      g.globalAlpha = 1;
    }
    g.strokeStyle = 'rgba(35,40,43,.35)';
    g.lineWidth = 1;
    for (let j = 1; j < 9; j++) {
      g.beginPath();
      g.moveTo(x + 16 + j * 53, y + 48);
      g.lineTo(x + 16 + j * 53, y + 246);
      g.stroke();
    }
    end();
    wear('times', 0.6);
  }
  {
    const [x, y, w, h, X] = box('atvm', '#0e2f5c');
    g.fillStyle = '#bfe2ff';
    g.fillRect(x + 22, y + 24, w - 44, 140);
    fit('स्वयंचलित तिकीट', X, y + 54, w - 70, 26, 700, 'Baloo 2', '#0e2f5c');
    for (let i = 0; i < 6; i++) {
      g.fillStyle = ['#1f7a46', '#b3261e', '#d9a514'][i % 3];
      g.fillRect(x + 34 + (i % 3) * 66, y + 80 + ((i / 3) | 0) * 40, 56, 30);
    }
    fit('SMART TICKETS', X, y + 194, w - 40, 30, 700, 'Khand', '#fff');
    fit('कार्ड येथे ठेवा', X, y + 226, w - 40, 24, 700, 'Baloo 2', '#ffd86a');
    end();
  }
  tri('water', '#e9f3f8', '#12507d', 'पिण्याचे पाणी', 'पीने का पानी', 'DRINKING WATER');
  tri('help', '#f0be12', '#14110a', 'मदत', 'सहायता', 'MAY I HELP YOU');
  {
    const [x, y, w, h] = box('bin', '#f4efe2');
    g.fillStyle = '#2f7a45';
    g.fillRect(x, y, w / 2, h);
    g.fillStyle = '#2a5f9e';
    g.fillRect(x + w / 2, y, w / 2, h);
    fit('ओला', x + 64, y + 48, 110, 40, 700, 'Baloo 2', '#fff');
    fit('WET', x + 64, y + 90, 100, 34, 700, 'Khand', '#fff');
    fit('सुका', x + 192, y + 48, 110, 40, 700, 'Baloo 2', '#fff');
    fit('DRY', x + 192, y + 90, 100, 34, 700, 'Khand', '#fff');
    end();
  }
  tri('fire', '#a9231c', '#ffffff', 'आग · FIRE', 'अग्निशमन', 'SAND BUCKETS', { line: null });
  tri('sos', '#ffffff', '#b3261e', 'मदत', 'SOS', 'CALL', { line: null });
  for (let i = 1; i < 7; i++) {
    const [x, y, w, h, X, Y] = box('p' + i, '#123f7d', '#ffffff', 5, 6);
    fit('०१२३४५६'[i], X, y + 42, 90, 60, 700, 'Baloo 2', '#ffd86a');
    fit(String(i), X, y + 92, 90, 54, 700, 'Khand', '#fff');
    end();
  }
  {
    const [x, y, w, h, X] = box('brand', '#7a2f86');
    g.fillStyle = '#ffd86a';
    g.fillRect(x, y + h - 14, w, 6);
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.ellipse(x + 34 + i * 17, y + 74 - (i % 3) * 9, 10, 6, 0, PI, 0);
      g.fill();
    }
    fit('सात बेट रेल', X + 60, y + 44, w - 240, 58, 400, 'Yatra One', '#fff');
    fit('SAAT BET RAIL  ·  SEVEN ISLANDS, ONE LOCAL', X + 60, y + 92, w - 240, 32, 700, 'Khand', '#ffd86a');
    end();
  }
  tri('way', '#0f6a3c', '#ffffff', 'सर्व फलाट', 'सभी प्लेटफॉर्म', 'TO THE TRAINS', { icon: arrow(0) });
  tri('mind', '#f0be12', '#14110a', 'पिवळ्या रेषेच्या मागे उभे राहा', 'पीली रेखा के पीछे खड़े रहें', 'STAND BEHIND THE YELLOW LINE');
  tri('clean', '#1f7a46', '#ffffff', 'स्वच्छ स्थानक, सुंदर स्थानक', 'स्वच्छ स्टेशन', 'KEEP YOUR STATION CLEAN');
  tri('news', '#f4efe2', '#1b1712', 'आजची बातमी · सागरवाणी', 'पावसाचा इशारा', 'SAGARVANI DAILY');
  tri('queue', '#123f7d', '#ffd86a', 'रांगेत या', 'कतार में आएँ', 'PLEASE QUEUE');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
/* ---------- the train as the platform knows it: twelve coaches of 20.6 m, counted from the terminus end. C cab, M motor with pantograph, T trailer; L ladies, F first class, D reserved for the disabled ---------- */
const COLEN = 20.6,
  NCO = 12,
  DOORZ = [-7.45, -2.5, 2.5, 7.45],
  RAKE = 'C T M T T M T T M T T C'.split(' '),
  RCLS = ['', 'D', 'L', 'F', '', '', '', 'F', 'L', '', 'D', ''];
{
  const st = { CG: 28.6, ML: 1244, CR: 2125.4, CS: 7.4, MJ: 1074 };
  for (const S of STN) S.stop = st[S.id];
}
/* ---------- bigger pieces ---------- */
Object.assign(FURN, {
  kiosk(g) {
    /* tea and vada pav: steel counter, glass case, urn, stove, menu. 3 m wide, 2 m deep, open on the front and both ends */
    g.mat(RK.inox, 0xd6dbdd, 0.45, 0.8);
    g.bev(-1.5, 0.1, 0.42, 1.5, 0.98, 1.0, 0.02, 'd');
    g.bev(-1.5, 0.1, -0.9, -0.98, 0.98, 0.42, 0.02, 'd');
    g.bev(0.98, 0.1, -0.9, 1.5, 0.98, 0.42, 0.02, 'd');
    g.mat(RK.paint, 0x1b1d1f, 0.6);
    g.box(-1.46, 0, -0.86, 1.46, 0.1, 0.95, 'd');
    g.mat(RK.granite, 0x3b3537, 0.3);
    g.bev(-1.56, 0.98, 0.36, 1.56, 1.02, 1.08, 0.012);
    g.box(-1.56, 0.98, -0.9, -0.94, 1.02, 0.36);
    g.box(0.94, 0.98, -0.9, 1.56, 1.02, 0.36);
    g.mat(RK.paint, 0xa8321c, 0.45);
    g.box(-1.5, 0, -1.0, 1.5, 2.95, -0.9);
    g.bev(-1.62, 2.34, -1.02, 1.62, 2.86, 1.14, 0.03);
    g.mat(RK.inox, 0xcfd5d8, 0.4, 0.8);
    for (const x of [-1.47, 1.47]) for (const z of [-0.88, 0.98]) g.box(x - 0.03, 1.02, z - 0.03, x + 0.03, 2.34, z + 0.03, 'td');
    g.sign(0, 2.6, 1.146, 1, 0, 1.45, 0.22, RC_.tea, 0.1);
    g.sign(-1.626, 2.6, 0.06, 0, 1, 0.92, 0.21, RC_.tea, 0.1);
    g.sign(1.626, 2.6, 0.06, 0, -1, 0.92, 0.21, RC_.tea, 0.1);
    g.sign(-0.98, 1.78, -0.892, 1, 0, 0.36, 0.36, RC_.menu, 0.02);
    g.mat(RK.plain, 0xfff0d0, 0.4, 0, 0.5);
    g.box(-1.2, 2.3, -0.2, 1.2, 2.335, -0.12);
    g.box(-1.2, 2.3, 0.6, 1.2, 2.335, 0.68);
    /* shelves with biscuit jars and bottles */ g.mat(RK.inox, 0xb9c0c3, 0.4, 0.7);
    for (const y of [1.3, 1.66, 2.02]) g.box(-0.55, y, -0.9, 1.45, y + 0.02, -0.66);
    const jc = [0xc8452c, 0xe0a53a, 0xe8dcc0, 0x7b9b3c, 0xb06a2c, 0x8a3f7d, 0x2c6b8a];
    for (let i = 0; i < 24; i++) {
      const y = [1.32, 1.68, 2.04][(i / 8) | 0],
        x = -0.44 + (i & 7) * 0.255;
      g.mat(RK.plain, jc[(i * 3 + (i >> 3)) % 7], 0.3);
      if (i >= 16) {
        g.lathe(
          x,
          -0.78,
          [
            [0.035, y],
            [0.036, y + 0.15],
            [0.014, y + 0.2],
            [0.014, y + 0.23],
          ],
          7,
        );
      } else {
        g.lathe(
          x,
          -0.78,
          [
            [0.075, y],
            [0.078, y + 0.02],
            [0.078, y + 0.19],
          ],
          9,
        );
        g.mat(RK.paint, 0xb3261e, 0.4);
        g.lathe(
          x,
          -0.78,
          [
            [0.08, y + 0.19],
            [0.08, y + 0.225],
            [0.0, y + 0.23],
          ],
          9,
        );
      }
    }
    /* glass case with trays of vada and samosa */ g.mat(RK.inox, 0xcfd5d8, 0.4, 0.8);
    for (const y of [1.02, 1.28]) {
      g.box(-0.3, y, 0.45, 0.75, y + 0.02, 0.92);
    }
    for (const x of [-0.3, 0.75]) for (const z of [0.45, 0.92]) g.box(x - 0.012, 1.02, z - 0.012, x + 0.012, 1.56, z + 0.012, 'td');
    g.box(-0.32, 1.56, 0.43, 0.77, 1.58, 0.94);
    const RR = RNG(5);
    for (let i = 0; i < 34; i++) {
      const lo = i < 18;
      g.mat(RK.soil, lo ? 0xe0a04a : 0xd89a52, 0.55);
      const x = -0.24 + RR() * 0.92,
        z = 0.5 + RR() * 0.36,
        y = lo ? 1.045 : 1.305;
      if (lo) g.dome(x, y + 0.012 * (i & 1), z, 0.036, 0.045, 6, 3);
      else g.pyramid(x, y, z, 0.045, 0.06, 3);
    }
    /* urn, kettle on a blue flame, glasses, till */ g.mat(RK.polish, 0xd8dcdf, 0.22, 0.95);
    g.lathe(
      -1.08,
      0.68,
      [
        [0.13, 1.02],
        [0.14, 1.05],
        [0.14, 1.42],
        [0.11, 1.47],
        [0.03, 1.5],
        [0.03, 1.53],
      ],
      14,
    );
    g.tube(
      [
        [-1.08, 1.12, 0.82],
        [-1.08, 1.12, 0.88],
        [-1.08, 1.08, 0.9],
      ],
      0.014,
      5,
    );
    g.mat(RK.paint, 0x24272a, 0.6);
    g.box(1.02, 1.02, -0.55, 1.5, 1.12, 0.05);
    g.mat(RK.plain, 0x4a9cff, 0.3, 0, 0.5);
    g.lathe(
      1.26,
      -0.25,
      [
        [0.08, 1.12],
        [0.1, 1.15],
        [0.06, 1.17],
      ],
      9,
    );
    g.mat(RK.polish, 0xb9bdbf, 0.3, 0.9);
    g.lathe(
      1.26,
      -0.25,
      [
        [0.12, 1.17],
        [0.16, 1.21],
        [0.16, 1.31],
        [0.09, 1.39],
        [0.02, 1.42],
      ],
      12,
    );
    g.tube(
      [
        [1.1, 1.27, -0.25],
        [1.0, 1.34, -0.25],
        [0.96, 1.4, -0.25],
      ],
      0.022,
      5,
      0.014,
    );
    for (let i = 0; i < 9; i++) {
      g.mat(RK.plain, 0xb0703a, 0.2);
      g.cyl(-0.86 + (i % 5) * 0.085, 1.02, 0.55 + ((i / 5) | 0) * 0.1, 0.026, 1.1, 0.032, 7);
    }
    g.mat(RK.paint, 0x5a6266, 0.5);
    g.bev(1.05, 1.02, 0.55, 1.42, 1.18, 0.9, 0.02);
  },
  news(g) {
    /* papers and paperbacks on a sloping rack */ g.mat(RK.slats, 0xffffff, 0.5);
    g.box(-1.1, 0, -0.45, 1.1, 0.7, 0.2, 't');
    g.quad([-1.1, 0.7, 0.22], [1.1, 0.7, 0.22], [1.1, 1.12, -0.3], [-1.1, 1.12, -0.3]);
    g.box(-1.1, 0.7, -0.45, 1.1, 2.1, -0.38);
    g.mat(RK.paint, 0x7a1f1a, 0.5);
    g.bev(-1.18, 2.1, -0.5, 1.18, 2.46, 0.34, 0.02);
    g.sign(0, 2.28, 0.345, 1, 0, 0.72, 0.17, RC_.books, 0.04);
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 7; i++) {
        const x = -0.9 + i * 0.3,
          t = r / 3 + 0.07,
          y = lerp(0.7, 1.12, t) + 0.012,
          z = lerp(0.22, -0.3, t),
          c = RC_[(i * 3 + r) % 5 === 1 ? 'news' : 'f' + ((i * 3 + r * 5) % 8)],
          S = 1 / RATL;
        const w = 0.125,
          d = 0.15;
        g.lay = RK.atlas;
        g.col = [1, 1, 1];
        g.ro = 0.4;
        g.me = 0;
        g.em = 0;
        g.us = 1;
        const b = g.v,
          n = [0, 0.78, 0.62];
        g.vert(x - w, y, z + d * 0.75, ...n, c[0] * S, 1 - (c[1] + c[3]) * S);
        g.vert(x + w, y, z + d * 0.75, ...n, (c[0] + c[2]) * S, 1 - (c[1] + c[3]) * S);
        g.vert(x + w, y + 0.12, z - d * 0.1, ...n, (c[0] + c[2]) * S, 1 - c[1] * S);
        g.vert(x - w, y + 0.12, z - d * 0.1, ...n, c[0] * S, 1 - c[1] * S);
        g.tri(b, b + 1, b + 2);
        g.tri(b, b + 2, b + 3);
      }
    for (let i = 0; i < 6; i++) g.sign(-0.88 + i * 0.35, 1.62, -0.372, 1, 0, 0.14, 0.21, RC_['f' + ((i * 5 + 1) % 8)]);
  },
  atvm(g) {
    g.mat(RK.paint, 0x174a86, 0.4);
    g.bev(-0.32, 0, -0.26, 0.32, 1.3, 0.22, 0.025, 'd');
    g.bev(-0.32, 1.3, -0.26, 0.32, 1.72, 0.04, 0.025);
    g.sign(0, 1.5, 0.045, 1, 0, 0.27, 0.19, RC_.atvm, 0.1);
    g.mat(RK.vinyl, 0x1b1d20, 0.5);
    g.quad([-0.28, 1.301, 0.2], [0.28, 1.301, 0.2], [0.28, 1.301, 0.06], [-0.28, 1.301, 0.06]);
    g.mat(RK.polish, 0xc9cfd2, 0.3, 0.9);
    g.box(-0.12, 0.82, 0.22, 0.12, 0.9, 0.235);
    g.box(-0.2, 1.04, 0.22, -0.04, 1.07, 0.235);
  },
  tickets(g) {
    /* booking office, six windows, 9 m wide, 2.6 m deep: the front */ const W = 4.5;
    g.mat(RK.glaze, 0xffffff, 0.5);
    g.box(-W, 0, -2.6, W, 1.0, 0, 'd');
    g.mat(RK.paint, 0xe9e0cb, 0.5);
    g.box(-W, 2.25, -2.6, W, 3.15, 0);
    g.box(-W, 1.0, -2.6, W, 2.25, -2.5);
    for (const x of [-W + 0.06, W - 0.06]) g.box(x - 0.06, 1.0, -2.5, x + 0.06, 2.25, 0);
    g.mat(RK.granite, 0x3a3537, 0.3);
    g.bev(-W - 0.05, 1.0, -0.25, W + 0.05, 1.05, 0.22, 0.012);
    g.sign(0, 2.86, 0.006, 1, 0, 1.9, 0.24, RC_.ticket, 0.1);
    g.mat(RK.paint, 0x7a2f86, 0.5);
    g.box(-W - 0.03, 3.15, -2.63, W + 0.03, 3.27, 0.06);
    g.box(-W - 0.02, 0.9, 0.0, W + 0.02, 0.99, 0.018);
    for (let i = 0; i < 6; i++) {
      const x = -3.7 + i * 1.48;
      g.mat(RK.paint, 0x174a86, 0.45);
      for (const e of [-0.62, 0.62]) g.box(x + e - 0.04, 1.05, -0.1, x + e + 0.04, 2.25, 0.02);
      g.mat(RK.polish, 0xb9bfc2, 0.35, 0.8);
      for (let j = 0; j < 9; j++)
        g.tube(
          [
            [x - 0.52 + j * 0.13, 1.3, -0.05],
            [x - 0.52 + j * 0.13, 2.25, -0.05],
          ],
          0.007,
          4,
        );
      for (const y of [1.3, 1.72]) g.box(x - 0.58, y, -0.056, x + 0.58, y + 0.018, -0.04);
      g.mat(RK.plain, 0xfff2d6, 0.4, 0, 0.45);
      g.box(x - 0.45, 2.2, -1.2, x + 0.45, 2.23, -1.1);
      /* lit room behind: desk, screen, shelves */ g.mat(RK.paint, 0xcbbf9f, 0.6, 0, 0.012);
      g.quad([x - 0.62, 1.05, -2.48], [x + 0.62, 1.05, -2.48], [x + 0.62, 2.25, -2.48], [x - 0.62, 2.25, -2.48]);
      g.mat(RK.paint, 0x202428, 0.5);
      g.bev(x - 0.22, 1.05, -0.75, x + 0.18, 1.38, -0.68, 0.01);
      g.mat(RK.plain, 0x9fd0ff, 0.3, 0, 0.06);
      g.quad([x + 0.16, 1.09, -0.755], [x - 0.2, 1.09, -0.755], [x - 0.2, 1.35, -0.755], [x + 0.16, 1.35, -0.755]);
      g.mat(RK.paint, 0x8a5f3a, 0.6);
      g.box(x - 0.5, 1.5, -2.46, x + 0.5, 1.53, -2.25);
      for (let j = 0; j < 7; j++) {
        g.mat(RK.paint, [0x7a2f2a, 0x2f5f8a, 0x4a7a4a, 0xb08a3a][j & 3], 0.6);
        g.box(x - 0.45 + j * 0.12, 1.53, -2.44, x - 0.45 + j * 0.12 + 0.09, 1.53 + 0.22 + 0.06 * hash(i * 9 + j), -2.28);
      }
      g.sign(x, 2.45, 0.006, 1, 0, 0.13, 0.13, RC_['p' + ((i % 6) + 1)]);
    }
    /* rails that make a queue */ g.mat(RK.polish, 0xc9cfd2, 0.3, 0.9);
    for (let i = 0; i < 7; i++) {
      const x = -4.44 + i * 1.48;
      g.tube(
        [
          [x, 0, 0.35],
          [x, 0.98, 0.35],
          [x, 1.02, 0.42],
          [x, 1.02, 2.0],
          [x, 0.98, 2.07],
          [x, 0, 2.07],
        ],
        0.022,
        6,
      );
      g.tube(
        [
          [x, 0.52, 0.36],
          [x, 0.52, 2.06],
        ],
        0.015,
        5,
      );
    }
  },
  led(g, S, p) {
    /* indicator board, hangs at the origin, both faces: long side along x */ g.mat(RK.paint, 0x17191b, 0.5);
    g.bev(-1.5, -0.36, -0.11, 1.5, 0.36, 0.11, 0.02);
    g.mat(RK.paint, 0x5a6266, 0.5, 0.3);
    g.box(-1.56, 0.36, -0.14, 1.56, 0.4, 0.14);
    for (const x of [-1.1, 1.1])
      g.tube(
        [
          [x, 0.4, 0],
          [x, 0.95, 0],
        ],
        0.02,
        5,
      );
    const H = 1,
      c = [0, ((p - 1) * 84) / 1024, 1, 84 / 1024];
    g.sign(0, 0, 0.113, 1, 0, 1.44, 0.3, c, 0.16, RK.led);
    g.sign(0, 0, -0.113, -1, 0, 1.44, 0.3, c, 0.16, RK.led);
  },
  clock(g) {
    g.mat(RK.paint, 0x17191b, 0.5);
    g.bev(-0.42, -0.19, -0.08, 0.42, 0.19, 0.08, 0.02);
    g.tube(
      [
        [0, 0.19, 0],
        [0, 0.8, 0],
      ],
      0.018,
      5,
    );
    const c = [0, 504 / 1024, 0.25, 96 / 1024];
    g.sign(0, 0, 0.083, 1, 0, 0.38, 0.145, c, 0.2, RK.led);
    g.sign(0, 0, -0.083, -1, 0, 0.38, 0.145, c, 0.2, RK.led);
  },
  hang(g, S) {
    /* a small station name under the roof */ g.mat(RK.paint, 0x14110a, 0.5);
    g.box(-1.12, -0.3, -0.025, 1.12, 0.3, 0.025);
    for (const x of [-0.9, 0.9])
      g.tube(
        [
          [x, 0.3, 0],
          [x, 0.75, 0],
        ],
        0.014,
        4,
      );
    g.sign(0, 0, 0.027, 1, 0, 1.08, 0.27, RC_['n' + S.id]);
    g.sign(0, 0, -0.027, -1, 0, 1.08, 0.27, RC_['n' + S.id]);
  },
  board(g, S) {
    /* the big yellow name on two posts */ g.mat(RK.concrete, 0xd6cfbe, 0.5);
    for (const x of [-1.75, 1.75]) g.bev(x - 0.1, 0, -0.1, x + 0.1, 2.5, 0.1, 0.02, 'd');
    g.mat(RK.paint, 0x14110a, 0.5);
    g.bev(-2.16, 1.26, -0.05, 2.16, 2.38, 0.05, 0.02);
    g.sign(0, 1.82, 0.052, 1, 0, 2.1, 0.525, RC_['n' + S.id]);
    g.sign(0, 1.82, -0.052, -1, 0, 2.1, 0.525, RC_['n' + S.id]);
  },
  poster(g, S, p) {
    /* framed film poster, back to the wall or column */ g.mat(RK.paint, 0x2b2f31, 0.5);
    g.bev(-0.5, 0, 0, 0.5, 1.44, 0.04, 0.012);
    g.sign(0, 0.72, 0.043, 1, 0, 0.455, 0.68, RC_['f' + (p & 7)]);
  },
  plate(g, S, p) {
    /* printed sign, p = [cell name, half width, half height, both sides] */ const [c, w, h, two] = p;
    g.mat(RK.paint, 0x23282b, 0.5);
    g.box(-w - 0.02, -h - 0.02, two ? -0.015 : 0, w + 0.02, h + 0.02, 0.015);
    g.sign(0, 0, 0.017, 1, 0, w, h, RC_[c]);
    if (two) g.sign(0, 0, -0.017, -1, 0, w, h, RC_[c]);
  },
  booth(g) {
    /* small office: guard and help */ g.mat(RK.paint, 0x2f6f8f, 0.5);
    g.box(-1.3, 0, -1.1, 1.3, 1.0, 1.1, 'd');
    g.mat(RK.paint, 0xe9e0cb, 0.5);
    for (const [x, z] of [
      [-1.24, -1.04],
      [1.24, -1.04],
      [-1.24, 1.04],
      [1.24, 1.04],
    ])
      g.bx(x, 1.0, z, 0.12, 1.45, 0.12);
    g.bev(-1.45, 2.45, -1.25, 1.45, 2.62, 1.25, 0.03);
    g.box(-1.3, 1.0, -1.1, 1.3, 2.45, -1.02);
    g.sign(0, 2.24, 1.106, 1, 0, 0.62, 0.2, RC_.help, 0.06);
    g.mat(RK.plain, 0xfff0d0, 0.4, 0, 0.4);
    g.box(-0.6, 2.38, -0.05, 0.6, 2.42, 0.05);
    g.mat(RK.paint, 0x8a5f3a, 0.6);
    g.box(-1.0, 0.98, 0.75, 1.0, 1.03, 1.16);
  },
});
const SIZE = {
  bench: [0.97, 0.48, 0.9],
  seats: [1.18, 0.34, 0.85],
  bins: [0.55, 0.22, 1.2],
  water: [1.02, 0.38, 2],
  fire: [0.78, 0.28, 1.5],
  weigh: [0.42, 0.62, 1.9],
  phonebox: [0.18, 0.16, 1.8],
  kiosk: [1.58, 1.1, 3],
  news: [1.18, 0.5, 2.4],
  atvm: [0.34, 0.27, 1.72],
  board: [2.1, 0.12, 2.4],
  booth: [1.34, 1.14, 2.6],
}; /* half width, half depth, height, for the feet */
/* ---------- what stands where: worked out once, used by the builder, the feet and the crowd ---------- */
const PBAY = 7.2,
  bayS = P => {
    const o = [];
    const S = P.S,
      a = P.a + (S.kind === 'cut' ? 15 : 5),
      b = P.b - 3;
    for (let s = a; s < b; s += PBAY) {
      if (S.fob && (P.eL && P.eR ? s > S.fob - 13.5 && s < S.fob + 3 : s > S.fob - 3 && s < S.fob + 13.5)) continue;
      o.push(s);
    }
    return o;
  };
function stationPlan(S) {
  const L = S.L,
    I = (S.items = []),
    y = S.y;
  S.posters = 0;
  const put = (t, s, o, turn, dy = 0, p) => I.push({ t, s, o, turn, y: y + dy, p });
  S.plat.forEach((P, q) => {
    const isl = P.eL && P.eR,
      B = (P.bays = bayS(P)),
      W = P.r((P.a + P.b) / 2) - P.l((P.a + P.b) / 2),
      sgn = P.eR ? 1 : -1,
      wall = s => (P.eR ? P.l(s) : P.r(s)),
      face = isl ? 0 : (sgn * PI) / 2;
    B.forEach((s, i) => {
      const m = roofShape(P, s).m,
        mid = s + PBAY / 2,
        h = hash(q * 71 + i * 13 + S.s0),
        last = i === B.length - 1 || B[i + 1] - s > PBAY + 0.1,
        u = i % 12,
        back = d => wall(mid) + sgn * d,
        NN = P.nl || P.nr;
      if (isl) {
        /* boards and lamps hang under the wings */ const w2 = W / 2;
        for (const d of [-1, 1]) put('tube', mid, m + d * w2 * 0.52, 0, 3.66);
        if (u === 2) (put('led', s + 1.4, m + w2 * 0.5, 0, 3.02, P.nr), put('led', s + 1.4, m - w2 * 0.5, 0, 3.02, P.nl));
        if (u === 6 && !last) put('hang', mid, m, 0, 2.95);
        if (u === 9) put('clock', mid, m, PI / 2, 2.86);
        if (i % 4 === 1) put('speaker', s + 0.5, m, 0, 3.2);
        if (i % 7 === 3) put('cctv', mid, m + w2 * 0.3, 0, 3.5);
        if (i % 3 === 0) {
          put('poster', s, m + 0.14, PI / 2, 1.0, S.posters++);
          put('poster', s, m - 0.14, -PI / 2, 1.0, S.posters++);
        } else if (i % 3 === 1) {
          put('plate', s, m + 0.14, PI / 2, 2.35, ['p' + P.nr, 0.2, 0.2]);
          put('plate', s, m - 0.14, -PI / 2, 2.35, ['p' + P.nl, 0.2, 0.2]);
        } else
          (put('plate', s, m + 0.145, PI / 2, 2.3, [['mind', 'nocross', 'clean'][((i / 3) % 3) | 0], 0.42, 0.105]),
            put('plate', s, m - 0.145, -PI / 2, 2.3, [['nocross', 'clean', 'mind'][((i / 3) % 3) | 0], 0.42, 0.105]));
        if (last) return;
        if (u === 4 && W > 5.4) put('kiosk', mid, m, h < 0.5 ? PI / 2 : -PI / 2);
        else if (u === 7) (put('weigh', mid - 1.2, m, PI / 2), put('bins', mid + 1.2, m, PI / 2));
        else if (u === 10 && W > 5.8) put('news', mid, m, h < 0.5 ? PI / 2 : -PI / 2);
        else if (u === 1) put('water', mid, m, PI / 2);
        else if (u === 11) put('phonebox', mid, m, PI / 2);
        else put(h < 0.6 ? 'bench' : 'seats', mid, m, PI / 2);
      } else {
        put('tube', mid, m + sgn * (W * 0.32), 0, 3.6);
        if (u === 2) put('led', s + 1.4, m + sgn * (W - 1.35) * 0.42, 0, 3.0, NN);
        if (u === 7) put('hang', mid, m + sgn * 0.8, 0, 2.95);
        if (i % 4 === 1) put('speaker', s + 0.5, m, 0, 3.12);
        if (i % 3 === 0) put('poster', s, m + sgn * 0.14, face, 1.0, S.posters++);
        else if (i % 3 === 1) put('plate', s, m + sgn * 0.14, face, 2.35, ['p' + NN, 0.2, 0.2]);
        if (last) return;
        const G = S.gate && S.gate[sgn],
          nb = G && mid > G[0] - 1.2 && mid < G[1] + 1.2;
        /* nothing stands before the gates */ if (nb) return;
        if (u === 4) put('kiosk', mid, back(1.12), face);
        else if (u === 8) put('news', mid, back(0.52), face);
        else if (u === 1) put('water', mid, back(0.4), face);
        else if (u === 6) put('fire', mid, back(0.32), face);
        else if (u === 10) (put('bins', mid - 1, back(0.3), face), put('weigh', mid + 1.2, back(0.4), face));
        else if (i % 2) put('bench', mid, back(0.55), face);
        else put('seats', mid, back(0.42), face);
      }
    });
    /* the big names: one at each end facing the trains, and along the wall of a side platform */ const e = P.b - 3.4,
      m2 = (P.l(e) + P.r(e)) / 2;
    put('board', e, m2, 0);
    if (S.kind === 'grade') put('board', P.a + 3.4, (P.l(P.a + 3.4) + P.r(P.a + 3.4)) / 2, 0);
    /* where the ladies' and the first class coaches will stand */ for (let c = 0; c < NCO; c++)
      if (RCLS[c]) {
        const s = S.stop + (c + 0.5) * COLEN,
          n = { L: 'ladies', F: 'first', D: 'divy' }[RCLS[c]];
        if (P.b - s < 6) continue;
        if (P.eR) put('plate', s, P.r(s) + 0.02, 0, 3.42, [n, 0.3, 0.15, 1]);
        if (P.eL) put('plate', s, P.l(s) - 0.02, 0, 3.42, [n, 0.3, 0.15, 1]);
      }
  });
  /* feet: floors and obstacles */
  for (const P of S.plat) {
    railFloor(S.k, P.a, P.b, P.l, P.r, y, { plat: P });
    const w = s => Math.min(1.5, (P.r(s) - P.l(s)) * 0.4);
    const end = (s, d) => {
      const m = (P.l(s) + P.r(s)) / 2,
        W = w(s),
        g0 = L.y(s) - 0.42;
      railFloor(S.k, Math.min(s, s + d * 7), Math.max(s, s + d * 7), m - W, m + W, q => lerp(y, g0, clamp(((q - s) * d) / 7, 0, 1)), {
        ramp: 1,
      });
    };
    end(P.b, 1);
    if (S.kind === 'grade') end(P.a, -1);
    for (const s of P.bays) {
      const m = roofShape(P, s).m;
      railBlock(S.k, s - 0.28, s + 0.28, m - 0.28, m + 0.28, y, y + 3.4);
    }
  }
  for (const q of I) {
    const z = SIZE[q.t];
    if (!z) continue;
    const al = Math.abs(Math.cos(q.turn)) > 0.7,
      ho = al ? z[0] : z[1],
      hs = al ? z[1] : z[0];
    railBlock(S.k, q.s - hs, q.s + hs, q.o - ho, q.o + ho, q.y, q.y + z[2], { item: q });
  }
}
/* ---------- stairs along the line: top at s = a, height y1, going down towards d; l..r wide ---------- */
const stairLen = h => {
  const n = Math.round(h / 0.168);
  return n * 0.3 + (n > 16 ? 1.3 : 0);
};
function stairs(g, L, a, d, l, r, y1, y0, o = {}) {
  const H = y1 - y0,
    n = Math.round(H / 0.168),
    rs = H / n,
    mid = n > 16 ? n >> 1 : -1,
    w = r - l;
  let s = a,
    y = y1;
  const P = (S, O, Y) => pt(L, S, O, Y),
    q = (A, B, C, D) => {
      g.at(0, 0, 0);
      d > 0 ? g.quadM(A, B, C, D) : g.quadM(B, A, D, C);
    },
    prof = [[a, y1]];
  for (let i = 0; i < n; i++) {
    g.mat(RK.granite, 0xb7aea2, 0.55);
    q(P(s, l, y), P(s, r, y), P(s, r, y - rs), P(s, l, y - rs));
    y -= rs;
    /* riser faces down the flight */ const t = i === mid ? 1.6 : 0.3,
      e = s + d * t;
    if (i < n - 1) {
      g.mat(RK.granite, i & 1 ? 0xcfc6b8 : 0xc6bdb0, 0.5);
      q(P(s, l, y), P(s, r, y), P(e, r, y), P(e, l, y));
      g.mat(RK.paint, 0xd9a514, 0.55);
      q(P(e - d * 0.055, l, y + 0.003), P(e - d * 0.055, r, y + 0.003), P(e, r, y + 0.003), P(e, l, y + 0.003));
      prof.push([e, y]);
      s = e;
    }
  }
  const end = s,
    yy = t => {
      let k = 0;
      const u = (t - a) * d;
      if (u <= 0) return y1;
      let S0 = 0;
      for (let i = 0; i < n; i++) {
        const st = i === mid ? 1.6 : 0.3;
        if (i === n - 1) break;
        if (u < S0 + st) return y1 - (i + 1) * rs + rs * (1 - Math.min(1, (u - S0) / Math.min(st, 0.3))) * (i ? 1 : 1);
        S0 += st;
      }
      return y0;
    };
  /* flanks: parapets that follow the flight, handrails, the closed space under it */ const len = Math.abs(end - a),
    N = Math.max(3, Math.round(len / 1.5)),
    nose = t => {
      const i = Math.min(
        prof.length - 1,
        prof.findIndex(p => (p[0] - t) * d >= -1e-6),
      );
      const A = prof[Math.max(0, i - 1)],
        B = prof[i < 0 ? prof.length - 1 : i];
      const k = B[0] === A[0] ? 1 : clamp((t - A[0]) / (B[0] - A[0]), 0, 1);
      return lerp(A[1], B[1], k);
    };
  for (const [e, sg, on] of [
    [l, -1, o.left !== false],
    [r, 1, o.right !== false],
  ]) {
    for (let i = 0; i < N; i++) {
      const s0 = a + (d * len * i) / N,
        s1 = a + (d * len * (i + 1)) / N,
        t0 = nose(s0),
        t1 = nose(s1),
        tk = 0.13,
        A = (S, O, Y) => P(S, O, Y),
        f = (p, c, u, v, fl) => {
          g.at(0, 0, 0);
          fl ? g.quadM(c, p, v, u) : g.quadM(p, c, u, v);
        };
      const outw = sg > 0 === d > 0;
      g.mat(RK.glaze, 0xffffff, 0.5);
      if (on)
        f(
          A(s0, e - sg * 0.001, t0 - 0.02),
          A(s1, e - sg * 0.001, t1 - 0.02),
          A(s1, e - sg * 0.001, t1 + 0.95),
          A(s0, e - sg * 0.001, t0 + 0.95),
          outw,
        );
      g.mat(RK.paint, 0xe9e0cb, 0.5);
      const lo0 = o.open ? t0 - 0.42 : y0 - 0.02,
        lo1 = o.open ? t1 - 0.42 : y0 - 0.02;
      if (on) f(A(s1, e + sg * tk, lo1), A(s0, e + sg * tk, lo0), A(s0, e + sg * tk, t0 + 0.95), A(s1, e + sg * tk, t1 + 0.95), outw);
      else {
        f(A(s1, e, lo1), A(s0, e, lo0), A(s0, e, t0 - 0.0), A(s1, e, t1 - 0.0), outw);
      }
      g.mat(RK.granite, 0x6f6a66, 0.4);
      if (on)
        f(
          A(s0, e - sg * 0.03, t0 + 0.95),
          A(s1, e - sg * 0.03, t1 + 0.95),
          A(s1, e + sg * (tk + 0.03), t1 + 0.95),
          A(s0, e + sg * (tk + 0.03), t0 + 0.95),
          outw,
        );
      if (o.open) {
        g.mat(RK.concrete, 0xb7b0a2, 0.5);
        if (sg > 0) f(A(s0, l, t0 - 0.42), A(s1, l, t1 - 0.42), A(s1, r, t1 - 0.42), A(s0, r, t0 - 0.42), d < 0);
      }
    }
    g.mat(RK.polish, 0xc9cfd2, 0.28, 0.95);
    const R_ = [];
    for (let i = 0; i <= N; i++) {
      const S = a + (d * len * i) / N;
      R_.push(P(S, e - sg * 0.09, nose(S) + 0.98));
    }
    g.at(0, 0, 0);
    g.tube(R_, 0.024, 7);
  }
  if (w > 2.9) {
    const m = (l + r) / 2,
      R_ = [],
      N2 = Math.max(3, Math.round(len / 1.8));
    g.mat(RK.polish, 0xc9cfd2, 0.28, 0.95);
    for (let i = 0; i <= N2; i++) {
      const S = a + (d * len * i) / N2;
      R_.push(P(S, m, nose(S) + 0.95));
      g.tube([P(S, m, nose(S)), P(S, m, nose(S) + 0.95)], 0.022, 6);
    }
    g.tube(R_, 0.026, 7);
  }
  /* end wall under the flight */ if (!o.open) {
  }
  return { a, end, y: nose };
}
/* the same flight for the feet */
function stairFeet(k, a, d, l, r, y1, y0, o = {}) {
  const len = stairLen(y1 - y0) - 0.3,
    H = y1 - y0,
    n = Math.round(H / 0.168),
    mid = n > 16 ? n >> 1 : -1,
    end = a + d * len,
    y = s => {
      let u = clamp((s - a) * d, 0, len),
        m = (mid + 1) * 0.3;
      if (mid > 0) {
        if (u > m) u = Math.max(m, u - 1.3);
        return lerp(y1, y0, clamp(u / (len - 1.3 + 0.3), 0, 1));
      }
      return lerp(y1, y0, clamp(u / (len + 0.001), 0, 1));
    };
  railFloor(k, Math.min(a, end), Math.max(a, end), l, r, y, { stair: d });
  const N = 6;
  for (let i = 0; i < N; i++) {
    const s0 = a + (d * len * i) / N,
      s1 = a + (d * len * (i + 1)) / N,
      yt = Math.max(y(s0), y(s1)),
      yb = o.open ? Math.min(y(s0), y(s1)) - 0.4 : y0 - 0.1;
    for (const [e, on] of [
      [l - 0.07, o.left !== false],
      [r + 0.07, o.right !== false],
    ])
      if (on) railBlock(k, Math.min(s0, s1), Math.max(s0, s1), e - 0.08, e + 0.08, yb, yt + 0.9);
    if (!o.open) railBlock(k, Math.min(s0, s1), Math.max(s0, s1), l, r, y0 - 0.1, Math.min(y(s0), y(s1)) - 0.35, { under: 1 });
  }
  return end;
}
/* ---------- walls, columns and flat roofs for the halls ---------- */
const hallCol = (g, L, s, o, y, h, col) => {
  fr(g, L, s, o, y);
  g.mat(RK.granite, 0x6f6a66, 0.5);
  g.bev(-0.28, 0, -0.28, 0.28, 0.45, 0.28, 0.03, 'd');
  g.mat(RK.paint, col, 0.5);
  g.bev(-0.17, 0.45, -0.17, 0.17, 1.5, 0.17, 0.02, 'td');
  g.mat(RK.paint, 0xe9e0cb, 0.5);
  g.bev(-0.17, 1.5, -0.17, 0.17, h, 0.17, 0.02, 'td');
  g.mat(RK.paint, 0x77827f, 0.55, 0.3);
  g.box(-0.34, h - 0.22, -0.1, 0.34, h, 0.1);
};
function trussRoof(g, L, s0, s1, o0, o1, y, S, far) {
  /* shallow gable on steel trusses, daylight strips in the sheets; ridge runs across the line */
  const m = (s0 + s1) / 2,
    rise = Math.min(2.2, (s1 - s0) * 0.1),
    sh = [RK.sheet, 0xb9c3c6, 0.5, 0.25],
    un = [RK.sheet, 0xd8d6cb, 0.5, 0.1],
    n = Math.max(2, Math.round((o1 - o0) / 5.6));
  const P = (s, o, Y) => pt(L, s, o, Y);
  g.at(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const a = lerp(o0, o1, i / n),
      b = lerp(o0, o1, (i + 1) / n);
    for (const [p, q, yp, yq] of [
      [s0, m, y, y + rise],
      [m, s1, y + rise, y],
    ]) {
      const sky = i % 2 === 1,
        A = [P(p, a, yp), P(p, b, yp), P(q, b, yq), P(q, a, yq)],
        B = [P(p, b, yp - 0.05), P(p, a, yp - 0.05), P(q, a, yq - 0.05), P(q, b, yq - 0.05)];
      g.mat(...sh);
      g.quadM(...A);
      g.mat(...un);
      g.ao = 0.8;
      g.quadM(...B);
      g.ao = 1;
      if (sky && !far) {
        g.mat(RK.plain, 0xdfe9ea, 0.3, 0, 0.012);
        const t0 = 0.22,
          t1 = 0.78,
          u0 = 0.2,
          u1 = 0.8,
          C = (t, u, dy) => P(lerp(p, q, t), lerp(a, b, u), lerp(yp, yq, t) + dy);
        g.quad(C(t0, u1, -0.055), C(t0, u0, -0.055), C(t1, u0, -0.055), C(t1, u1, -0.055));
        g.quad(C(t0, u0, 0.01), C(t0, u1, 0.01), C(t1, u1, 0.01), C(t1, u0, 0.01));
      }
    }
  }
  for (const [s, f] of [
    [s0, 1],
    [s1, -1],
  ]) {
    g.mat(RK.paint, S.col, 0.5);
    const A = [P(s, o0, y - 0.5), P(s, o1, y - 0.5), P(s, o1, y + 0.08), P(s, o0, y + 0.08)];
    f > 0 ? g.quadM(A[1], A[0], A[3], A[2]) : g.quadM(...A);
    f > 0 ? g.quadM(...A) : g.quadM(A[1], A[0], A[3], A[2]);
  }
  if (far) return;
  for (let i = 0; i <= n; i++) {
    const o = lerp(o0, o1, i / n);
    g.mat(RK.paint, 0x77827f, 0.55, 0.3);
    const K = 8,
      B = [],
      T = [];
    for (let j = 0; j <= K; j++) {
      const s = lerp(s0 + 0.1, s1 - 0.1, j / K),
        t = 1 - Math.abs(s - m) / (m - s0);
      B.push(P(s, o, y - 0.42));
      T.push(P(s, o, y - 0.09 + rise * t));
    }
    g.tube(B, 0.045, 4);
    g.tube(T, 0.045, 4);
    for (let j = 0; j < K; j++) {
      g.tube([j < K / 2 ? T[j] : B[j], j < K / 2 ? B[j + 1] : T[j + 1]], 0.024, 3);
      if (j) g.tube([B[j], T[j]], 0.022, 3);
    }
  }
  for (const t of [0.12, 0.32, 0.52, 0.72, 0.92])
    for (const h of [-1, 1]) {
      const s = m + h * (m - s0) * t;
      const Y = y - 0.07 + rise * (1 - t);
      g.tube([P(s, o0, Y), P(s, o1, Y)], 0.034, 4);
    }
}
/* rows of lamps, boards and signs that belong to a hall */
const hallItems = [];
const hang = (S, t, s, o, turn, y, p) => S.hall.push({ t, s, o, turn, y, p });
function hallPlan(S) {
  S.hall = [];
  const L = S.L,
    k = S.k,
    F = (a, b, l, r, y, o) => railFloor(k, a, b, l, r, y, o),
    Bk = (t, s, o, turn, y, p) => {
      hang(S, t, s, o, turn, y, p);
      const z = SIZE[t];
      if (z) {
        const al = Math.abs(Math.cos(turn)) > 0.7,
          ho = al ? z[0] : z[1],
          hs = al ? z[1] : z[0];
        railBlock(k, s - hs, s + hs, o - ho, o + ho, y, y + z[2]);
      }
    };
  if (S.kind === 'term') {
    const [a, b, l, r] = S.conc,
      y = S.y,
      cs = S.id === 'CS';
    F(a, b, l, r, y, { conc: 1 });
    S.hallH = cs ? 7.2 : 6.2;
    const n = cs ? 9 : 6;
    S.cols = [];
    for (let i = 0; i <= n; i++)
      for (const s of cs ? [a + 0.6, (a + b) / 2, b - 0.5] : [a + 0.5, b - 0.6]) {
        const o = lerp(l + 0.5, r - 0.5, i / n);
        if (s > b - 1 && cs && 0) continue;
        S.cols.push([s, o]);
        railBlock(k, s - 0.28, s + 0.28, o - 0.28, o + 0.28, y, y + 6);
      }
    /* steps to the street on both hands, eight of them, a ramp for barrows beside */ S.steps = [];
    for (const [sd, e, w] of cs
      ? [
          [-1, l, [a + 6, b - 3]],
          [1, r, [a + 6, a + 16]],
        ]
      : [
          [-1, l, [12, 24]],
          [1, r, [12, 24]],
        ]) {
      S.steps.push([sd, e, w[0], w[1]]);
      const h = y - CURB,
        run = 8 * 0.32;
      F(w[0], w[1], sd < 0 ? e - run : e, sd < 0 ? e : e + run, null, { side: sd, e, run, y1: y, y0: CURB });
      for (const s of [w[0], w[1]])
        railBlock(k, s - 0.1, s + 0.1, Math.min(e, e + sd * run), Math.max(e, e + sd * run), CURB - 0.2, y + 0.9);
    }
    /* the end walls between steps */ S.edges = [];
    for (const [sd, e] of [
      [-1, l],
      [1, r],
    ]) {
      const g_ = S.steps.find(q => q[0] === sd);
      for (const [p, q] of [
        [a, g_[2]],
        [g_[3], b],
      ])
        if (q - p > 0.3) {
          S.edges.push([sd, e, p, q]);
          railBlock(k, p, q, e - 0.12, e + 0.12, CURB - 0.2, y + 1.05);
        }
    }
    railBlock(k, a - 0.3, a, l, r, CURB - 0.2, y + 6);
    const bw = a + 0.02;
    if (cs) {
      hang(S, 'tickets', a + 2.7, -13, PI, y);
      railBlock(k, a, a + 2.6, -17.6, -8.4, y, y + 3.3);
      hang(S, 'tickets', a + 2.7, 13, PI, y);
      railBlock(k, a, a + 2.6, 8.4, 17.6, y, y + 3.3);
      for (let i = 0; i < 3; i++) Bk('atvm', a + 0.5, -5 + i * 1.1, PI, y);
      hang(S, 'plate', a + 0.34, 0, PI, y + 3.4, ['brand', 2.9, 0.48]);
      hang(S, 'plate', a + 0.34, 0, PI, y + 2.2, ['map', 1.9, 0.475]);
      hang(S, 'plate', a + 0.34, 4.6, PI, y + 2.0, ['fares', 0.95, 0.475]);
      Bk('kiosk', b - 9, -21.5, 0, y);
      Bk('news', b - 9, 22.5, 0, y);
      Bk('booth', (a + b) / 2 - 1.5, 1.2, 0, y);
      for (const o of [-27, -17, 8, 17, 27]) Bk('seats', a + 8, o, 0, y);
      Bk('weigh', a + 0.42, 21, PI, y);
      Bk('weigh', a + 0.42, 22.2, PI, y);
      Bk('water', a + 0.45, -21, PI, y);
      for (let i = 0; i < 6; i++) hang(S, 'led', b - 1.4, S.plat[i + (i > 2 ? 1 : 0)].l(b + 4) + 3, 0, y + 3.5, i + 1);
      hang(S, 'clock', (a + b) / 2, -8, 0, y + 4.1);
      hang(S, 'clock', (a + b) / 2, 12, 0, y + 4.1);
      for (const o of [-26, 26, -30, 30]) hang(S, 'poster', a + 0.02, o, PI, y + 1, Math.abs(o) + (o > 0 ? 1 : 0));
    } else {
      hang(S, 'tickets', a + 0.02, -6.2, PI, y, 1);
      Bk('atvm', a + 0.5, 0.2, PI, y);
      Bk('atvm', a + 0.5, 1.3, PI, y);
      hang(S, 'plate', a + 0.34, 5.4, PI, y + 2.0, ['map', 1.9, 0.475]);
      hang(S, 'plate', a + 0.34, 8.8, PI, y + 2.0, ['fares', 0.95, 0.475]);
      hang(S, 'plate', a + 0.3, 3.2, PI, y + 3.75, ['brand', 2.9, 0.48]);
      hang(S, 'plate', a + 0.3, -6.2, PI, y + 3.85, ['nCG', 2.1, 0.52]);
      Bk('weigh', a + 0.42, 12, PI, y);
      Bk('kiosk', 15.6, 5.4, -PI / 2, y);
      Bk('news', 15.6, -12.2, PI / 2, y);
      for (const o of [-16.4, 13]) Bk('seats', a + 1.0, o, PI, y);
      for (const o of [15.6, 17.0, 18.4, -18.6]) hang(S, 'poster', a + 0.02, o, PI, y + 1, Math.round(o * 3));
      for (let i = 0; i < 4; i++) hang(S, 'led', b - 1.3, [-15.4, -3, 3, 15.4][i], 0, y + 3.35, i + 1);
      hang(S, 'clock', 16, -4, 0, y + 3.9);
      hang(S, 'clock', 16, 9, 0, y + 3.9);
    }
    for (const s of cs ? [a + 6, a + 15, a + 24] : [a + 5.5, a + 14.5])
      for (let o = l + 4; o < r - 2; o += 5.6) hang(S, 'tube', s, o, PI / 2, y + S.hallH - 0.75);
    for (const [sd, e, p, q] of S.steps) hang(S, 'plate', (p + q) / 2, e, (sd * PI) / 2, y + 3.0, ['way', 1.6, 0.4, 1]);
  }
  if (S.kind === 'cut') {
    /* hall on the street bridge, stairs down to every platform */ const [a, b] = S.conc,
      y = CURB + 0.02,
      l = L.L(b) - 0.3,
      r = L.E(b) + 0.3,
      two = S.plat.length === 1;
    S.hallH = 4.4;
    S.deckY = y;
    S.lr = [l, r];
    F(a, b + 0.02, l - 0.2, r + 0.2, y, { conc: 1 });
    S.cols = [];
    const n = two ? 3 : 5;
    for (let i = 0; i <= n; i++)
      for (const s of [a + 2.4, b - 7.5]) {
        const o = lerp(l + 0.4, r - 0.4, i / n);
        S.cols.push([s, o]);
        railBlock(k, s - 0.28, s + 0.28, o - 0.28, o + 0.28, y, y + 4);
      }
    S.flights = S.plat.map(P => {
      const pl = P.l(b + 6),
        pr = P.r(b + 6),
        isl = P.eL && P.eR,
        w = isl ? Math.min(3.6, pr - pl - 3.0) : 2.1,
        m = (pl + pr) / 2,
        q = isl ? [m - w / 2, m + w / 2] : P.eR ? [pl + 0.16, pl + 0.16 + w] : [pr - 0.16 - w, pr - 0.16];
      stairFeet(k, b, 1, q[0], q[1], y, S.y);
      return [q[0], q[1], isl ? 0 : P.eR ? -1 : 1, P];
    });
    /* parapet along the edge of the cutting, open at the stair heads */ S.para = [];
    let o = l - 0.4;
    for (const [p, q] of S.flights) {
      S.para.push([o, p - 0.13]);
      o = q + 0.13;
    }
    S.para.push([o, r + 0.4]);
    for (const [p, q] of S.para) if (q - p > 0.1) railBlock(k, b - 0.18, b + 0.18, p, q, -0.8, y + 1.15);
    const mid = (l + r) / 2,
      tk = two ? l + 5.2 : mid - 4.6;
    hang(S, 'tickets', a + 7.9, tk, PI, y);
    railBlock(k, a + 5.3, a + 7.9, tk - 4.55, tk + 4.55, y, y + 3.3);
    hang(S, 'plate', a + 5.27, tk, 0, y + 1.7, ['map', 1.9, 0.475]);
    hang(S, 'plate', a + 5.27, tk + 3.2, 0, y + 1.7, ['fares', 0.95, 0.475]);
    hang(S, 'plate', a + 5.27, tk - 3.2, 0, y + 1.7, ['times', 0.95, 0.475]);
    Bk('atvm', a + 7.4, tk + 5.4, PI, y);
    Bk('atvm', a + 7.4, tk + 6.4, PI, y);
    if (!two) {
      Bk('kiosk', a + 8, r - 3.4, -PI / 2, y);
      Bk('news', a + 5.6, l + 3.5, 0, y);
      Bk('weigh', a + 13, r - 1.1, -PI / 2, y);
      Bk('bench', a + 12.4, l + 1.0, PI / 2, y);
    } else {
      Bk('kiosk', a + 13.5, r - 1.5, -PI / 2, y);
      Bk('weigh', a + 9.6, r - 0.7, -PI / 2, y);
    }
    for (const [p, q, , P] of S.flights) {
      hang(S, 'plate', b - 0.5, (p + q) / 2, 0, y + 3.0, [P.nl && P.nr ? 'p' + P.nl : 'p' + (P.nl || P.nr), 0.24, 0.24, 1]);
      if (P.nl && P.nr) {
        hang(S, 'plate', b - 0.5, (p + q) / 2 + 0.56, 0, y + 3.0, ['p' + P.nr, 0.24, 0.24, 1]);
      }
      hang(S, 'led', b - 2.6, (p + q) / 2, 0, y + 3.45, P.nl || P.nr);
    }
    hang(S, 'clock', a + 11, mid + 3, 0, y + 3.7);
    for (const s of [a + 3.6, a + 11, b - 3]) for (let o = l + 2.4; o < r - 1; o += 5) hang(S, 'tube', s, o, PI / 2, y + S.hallH - 0.62);
  }
  if (S.fob) {
    /* footbridge over all tracks; booking hall at street level behind platform 4, a gate on the other side */ const f = S.fob,
      y = S.y - 0.92 + 6.62,
      l = L.L(f) + 0.1,
      r = L.E(f) - 0.1;
    S.fy = y;
    F(f - 1.8, f + 1.8, l, r, y, { fob: 1 });
    S.flights = S.plat.map(P => {
      const isl = P.eL && P.eR,
        d = isl ? -1 : 1,
        s0 = f + d * 1.8,
        pl = P.l(f),
        pr = P.r(f),
        m = (pl + pr) / 2,
        q = isl ? [m - 1.3, m + 1.3] : P.eR ? [pl + 0.16, pl + 2.16] : [pr - 2.16, pr - 0.16];
      stairFeet(k, s0, d, q[0], q[1], y, S.y, { open: 1 });
      return [q[0], q[1], d, P];
    });
    /* side walls of the bridge, open at the stair heads */ S.para = { [-1]: [], 1: [] };
    for (const d of [-1, 1]) {
      let o = l;
      for (const [p, q, dd] of S.flights)
        if (dd === d) {
          S.para[d].push([o, p - 0.1]);
          o = q + 0.1;
        }
      S.para[d].push([o, r]);
      for (const [p, q] of S.para[d]) if (q - p > 0.1) railBlock(k, f + d * 1.8 - 0.08, f + d * 1.8 + 0.08, p, q, y - 0.5, y + 1.3);
    }
    railBlock(k, f - 1.8, f + 1.8, l - 0.15, l, y - 0.5, y + 1.3);
    railBlock(k, f - 1.8, f + 1.8, r, r + 0.15, y - 0.5, y + 1.3);
    S.fcol = [];
    for (const P of S.plat) {
      const isl = P.eL && P.eR,
        m = isl ? (P.l(f) + P.r(f)) / 2 : P.eR ? P.l(f) + 0.35 : P.r(f) - 0.35;
      for (const e of [-1.45, 1.45]) {
        S.fcol.push([f + e, m]);
        railBlock(k, f + e - 0.22, f + e + 0.22, m - 0.22, m + 0.22, S.y, y - 0.5);
      }
    }
    /* booking hall: from the pavement up seven steps to platform 4 */ const e = L.E(f),
      h = S.y - CURB;
    S.book = { a: f - 13, b: f + 4, e };
    S.gateE = [f - 6, f - 1.5];
    const gE = S.gateE;
    F(gE[0], gE[1], e, e + 8 * 0.32 + 0.45, null, { side: 1, e: e + 0.45, run: 8 * 0.32, y1: S.y, y0: CURB });
    railBlock(k, gE[0] - 0.1, gE[0], e, e + 3, CURB - 0.2, S.y + 1);
    railBlock(k, gE[1], gE[1] + 0.1, e, e + 3, CURB - 0.2, S.y + 1);
    const W = L.L(f);
    S.gateW = [f - 9, f - 5];
    const gW = S.gateW;
    F(gW[0], gW[1], W - 8 * 0.32 - 0.45, W, null, { side: -1, e: W - 0.45, run: 8 * 0.32, y1: S.y, y0: CURB });
    for (const s of gW) railBlock(k, s - 0.06, s + 0.06, W - 3, W, CURB - 0.2, S.y + 1);
    for (const i of [0, 1, 2]) Bk('atvm', gE[0] - 1.2 - i * 0.95, e - 0.34, -PI / 2, S.y);
    hang(S, 'plate', gE[0] - 2.2, e - 0.06, -PI / 2, S.y + 2.3, ['ticket', 0.9, 0.225]);
    hang(S, 'plate', f, r - 2.4, 0, y + 2.05, ['fob', 1.2, 0.3, 1]);
    for (const [p, q, d, P] of S.flights) {
      hang(S, 'plate', f + d * 1.3, (p + q) / 2, 0, y + 2.1, [P.nl && P.nr ? 'p' + P.nl : 'p' + (P.nl || P.nr), 0.22, 0.22, 1]);
      if (P.nl && P.nr) hang(S, 'plate', f + d * 1.3, (p + q) / 2 + 0.5, 0, y + 2.1, ['p' + P.nr, 0.22, 0.22, 1]);
    }
    for (let o = l + 2; o < r; o += 4.6) hang(S, 'tube', f, o, PI / 2, y + 2.45);
  }
}
/* ---------- the halls as built ---------- */
function streetSteps(g, L, sd, e, a, b, y1, y0) {
  const n = 8,
    r = (y1 - y0) / n,
    P = (s, o, y) => pt(L, s, o, y),
    q = (A, B, C, D) => {
      g.at(0, 0, 0);
      sd > 0 ? g.quadM(A, B, C, D) : g.quadM(B, A, D, C);
    };
  for (let i = 0; i < n; i++) {
    const o0 = e + sd * i * 0.32,
      o1 = e + sd * (i + 1) * 0.32,
      y = y1 - i * r;
    g.mat(RK.granite, 0xb0a79b, 0.55);
    q(P(a, o0, y - r), P(b, o0, y - r), P(b, o0, y), P(a, o0, y));
    if (i < n - 1) {
      g.mat(RK.granite, i & 1 ? 0xcfc6b8 : 0xc4bbae, 0.5);
      q(P(a, o1, y - r), P(b, o1, y - r), P(b, o0, y - r), P(a, o0, y - r));
    }
  }
  for (const s of [a, b]) {
    /* cheek walls and a rail */ const f = s === a ? 1 : -1;
    g.mat(RK.rubble, 0xe9e2d4, 0.5);
    for (const z of [-0.11, 0.11]) {
      const A = P(s + z, e, y0 - 0.1),
        B = P(s + z, e + sd * 2.6, y0 - 0.1),
        C = P(s + z, e + sd * 2.6, y0 + 0.55),
        D = P(s + z, e, y1 + 0.25);
      z > 0 === sd > 0 ? g.quadM(B, A, D, C) : g.quadM(A, B, C, D);
    }
    g.mat(RK.granite, 0x8a827c, 0.4);
    const T = [
      P(s - 0.15, e, y1 + 0.25),
      P(s + 0.15, e, y1 + 0.25),
      P(s + 0.15, e + sd * 2.65, y0 + 0.55),
      P(s - 0.15, e + sd * 2.65, y0 + 0.55),
    ];
    sd > 0 ? g.quadM(...T) : g.quadM(T[1], T[0], T[3], T[2]);
    g.mat(RK.polish, 0xc9cfd2, 0.28, 0.95);
    g.tube([P(s, e - sd * 0.3, y1 + 0.95), P(s, e, y1 + 0.95), P(s, e + sd * 2.5, y0 + 1.25)], 0.024, 6);
    for (const t of [0, 0.5, 1])
      g.tube([P(s, e + sd * 2.5 * t, lerp(y1 + 0.25, y0 + 0.55, t)), P(s, e + sd * 2.5 * t, lerp(y1 + 0.95, y0 + 1.25, t))], 0.018, 5);
  }
}
function edgeRail(g, L, s0, o0, s1, o1, y, h = 1.05) {
  /* a steel railing between two points */ const A = pt(L, s0, o0, y),
    B = pt(L, s1, o1, y),
    n = Math.max(1, Math.round(hyp(B[0] - A[0], B[2] - A[2]) / 1.4)),
    q = (t, Y) => [lerp(A[0], B[0], t), y + Y, lerp(A[2], B[2], t)];
  g.at(0, 0, 0);
  g.mat(RK.polish, 0xc9cfd2, 0.28, 0.95);
  g.tube([q(0, h), q(1, h)], 0.026, 6);
  for (const Y of [0.18, 0.42, 0.66]) g.tube([q(0, Y), q(1, Y)], 0.012, 4);
  for (let i = 0; i <= n; i++) g.tube([q(i / n, 0), q(i / n, h)], 0.021, 5);
}
function parapet(g, L, s, p, q, y, th = 0.3, h = 1.05) {
  /* solid, across the line */ const m = Math.max(1, Math.round((q - p) / 6));
  for (let i = 0; i < m; i++) {
    const a = lerp(p, q, i / m),
      b = lerp(p, q, (i + 1) / m),
      A = pt(L, s, a, 0),
      B = pt(L, s, b, 0),
      w = hyp(B[0] - A[0], B[2] - A[2]) / 2;
    fr(g, L, s, (a + b) / 2, y);
    g.mat(RK.glaze, 0xffffff, 0.5);
    g.box(-w, -0.02, -th / 2, w, h - 0.1, th / 2, 'td');
    g.mat(RK.granite, 0x5d5658, 0.35);
    g.bev(-w - 0.02, h - 0.1, -th / 2 - 0.04, w + 0.02, h, th / 2 + 0.04, 0.015);
  }
}
function buildHall(g, S, far) {
  const L = S.L,
    P = (s, o, y) => pt(L, s, o, y);
  if (S.kind === 'term') {
    const [a, b, l, r] = S.conc,
      y = S.y,
      H = S.hallH;
    ribbon(
      g,
      L,
      a,
      b,
      6,
      () => {
        const o = [];
        for (let i = 0; i <= 8; i++) o.push([lerp(l, r, i / 8), y]);
        return o;
      },
      new Array(8).fill([RK.granite, 0xd8d0c4, 0.5]),
    );
    /* the face towards the tracks, between the platforms */ const way = RAIL.ways[S.k];
    for (const p of S.plat) {
    }
    const gaps = [],
      E = S.plat.map(p => [p.l(b + 0.3), p.r(b + 0.3)]);
    for (const p of E) p[2] = 1;
    let o = l;
    for (const [p, q] of E.sort((u, v) => u[0] - v[0])) {
      if (p - o > 0.3) gaps.push([o, p]);
      o = q;
    }
    if (r - o > 0.3) gaps.push([o, r]);
    g.at(0, 0, 0);
    for (const [p, q] of gaps) {
      g.mat(RK.rubble, 0xe9e2d4, 0.5);
      g.quadM(P(b, q, CURB - 0.1), P(b, p, CURB - 0.1), P(b, p, y - 0.15), P(b, q, y - 0.15), 0, 0, [0.5, 0.5, 0.9, 0.9]);
      g.mat(RK.concrete, 0xe2dccd, 0.45);
      g.quadM(P(b, q, y - 0.15), P(b, p, y - 0.15), P(b, p, y), P(b, q, y));
      g.mat(RK.paint, 0xd9a514, 0.6);
      g.quadM(
        P(b - 0.6, p + 0.1, y + 0.004),
        P(b - 0.6, q - 0.1, y + 0.004),
        P(b - 0.3, q - 0.1, y + 0.004),
        P(b - 0.3, p + 0.1, y + 0.004),
      );
      if (!far) edgeRail(g, L, b - 0.12, p + 0.1, b - 0.12, q - 0.1, y);
    }
    for (const [s, o] of S.cols)
      if (far) {
        fr(g, L, s, o, y);
        g.mat(RK.paint, 0xe9e0cb, 0.5);
        g.box(-0.17, 0, -0.17, 0.17, H, 0.17, 'td');
      } else hallCol(g, L, s, o, y, H, S.col);
    trussRoof(g, L, a - 0.2, b + 0.7, l - 0.8, r + 0.8, y + H, S, far);
    /* back wall, tiled to shoulder height */ const cs = S.id === 'CS';
    g.at(0, 0, 0);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const p = lerp(l, r, i / n),
        q = lerp(l, r, (i + 1) / n);
      g.mat(RK.glaze, 0xffffff, 0.5);
      g.quadM(P(a, q, y), P(a, p, y), P(a, p, y + 1.5), P(a, q, y + 1.5), 0, 0, [0.75, 0.75, 1, 1]);
      g.mat(RK.paint, 0xe9e0cb, 0.5);
      g.quadM(P(a, q, y + 1.5), P(a, p, y + 1.5), P(a, p, y + H + 0.1), P(a, q, y + H + 0.1), 0, 0, [1, 1, 0.7, 0.7]);
      g.mat(RK.paint, S.col, 0.5);
      g.quadM(P(a + 0.012, q, y + 1.5), P(a + 0.012, p, y + 1.5), P(a + 0.012, p, y + 1.62), P(a + 0.012, q, y + 1.62));
      {
        g.mat(...(cs ? [RK.rubble, 0xd9d2c4, 0.5] : [RK.paint, 0xe9e0cb, 0.5]));
        g.quadM(P(a - 0.58, p, CURB - 0.1), P(a - 0.58, q, CURB - 0.1), P(a - 0.58, q, y + H + 0.3), P(a - 0.58, p, y + H + 0.3));
      }
    }
    for (const [sd, e, p, q] of S.steps) streetSteps(g, L, sd, e, p, q, y, CURB);
    for (const [sd, e, p, q] of S.edges) {
      g.at(0, 0, 0);
      g.mat(RK.rubble, 0xe9e2d4, 0.5);
      const A = [P(p, e, CURB - 0.1), P(q, e, CURB - 0.1), P(q, e, y), P(p, e, y)];
      sd < 0 ? g.quadM(A[1], A[0], A[3], A[2]) : g.quadM(...A);
      if (!far) edgeRail(g, L, p, e - sd * 0.1, q, e - sd * 0.1, y);
    }
    /* the name over each street door */ if (!far)
      for (const [sd, e, p, q] of S.steps) {
        const s = (p + q) / 2;
        fr(g, L, s, e + sd * 0.85, y + H - 0.1, (sd * PI) / 2);
        g.mat(RK.paint, 0x14110a, 0.5);
        g.bev(-3.4, 0.06, -0.06, 3.4, 1.72, 0.06, 0.03);
        g.sign(0, 0.89, 0.064, 1, 0, 3.3, 0.8, RC_['n' + S.id], 0.05);
      }
    for (const t in S.tracks) {
      const f = L.T[t];
      fr(g, L, RAIL.buf[S.k], f(RAIL.buf[S.k]), S.y - 0.92 - 0.17);
      bufferStop(g, far);
    }
  }
  if (S.kind === 'cut') {
    const [a, b] = S.conc,
      y = S.deckY,
      [l, r] = S.lr,
      H = S.hallH;
    ribbon(
      g,
      L,
      a,
      b + 0.15,
      6,
      () => {
        const o = [];
        for (let i = 0; i <= 6; i++) o.push([lerp(l - 0.3, r + 0.3, i / 6), y]);
        return o;
      },
      new Array(6).fill([RK.kota, 0xffffff, 0.5]),
    );
    for (const [p, q] of S.para) parapet(g, L, b, p, q, y);
    /* the deck's edge above the tracks */ for (const [p, q] of S.para) {
      const A = P(b + 0.15, p, 0),
        B = P(b + 0.15, q, 0),
        w = hyp(A[0] - B[0], A[2] - B[2]) / 2;
      fr(g, L, b, (p + q) / 2, 0);
      g.mat(RK.concrete, 0xc6bfb1, 0.5);
      g.box(-w, -0.84, -0.17, w, y - 0.02, 0.15, 'f');
    }
    for (const [p, q] of S.flights) stairs(g, L, b, 1, p, q, y, S.y);
    /* from below: underside of the deck, and the back of every flight */ g.at(0, 0, 0);
    g.mat(RK.concrete, 0x9d988d, 0.6);
    for (let i = 0; i < 4; i++) {
      const s0 = lerp(a, b + 0.15, i / 4),
        s1 = lerp(a, b + 0.15, (i + 1) / 4),
        Y = y - 0.12;
      g.quadM(P(s0, r + 0.3, Y), P(s0, l - 0.3, Y), P(s1, l - 0.3, Y), P(s1, r + 0.3, Y), 0, 0, [0.35, 0.35, 0.5, 0.5]);
    }
    for (const [p, q] of S.flights) {
      g.mat(RK.paint, 0xd9d0bb, 0.55);
      g.quadM(
        P(b - 0.01, p - 0.12, S.y - 0.1),
        P(b - 0.01, q + 0.12, S.y - 0.1),
        P(b - 0.01, q + 0.12, y),
        P(b - 0.01, p - 0.12, y),
        0,
        0,
        [0.4, 0.4, 0.55, 0.55],
      );
    }
    /* flat roof on columns, deep fascia with the name towards both streets */ for (const [s, o] of S.cols)
      if (far) {
        fr(g, L, s, o, y);
        g.mat(RK.paint, 0xe9e0cb, 0.5);
        g.box(-0.17, 0, -0.17, 0.17, H, 0.17, 'td');
      } else hallCol(g, L, s, o, y, H, S.col);
    g.at(0, 0, 0);
    const s0 = a + 0.6,
      s1 = b + 2.4,
      l1 = l - 0.3,
      r1 = r + 0.3;
    g.mat(RK.plain, 0xd9d3c4, 0.5);
    g.ao = 0.75;
    g.quadM(P(s0, r1, y + H), P(s0, l1, y + H), P(s1, l1, y + H), P(s1, r1, y + H));
    g.ao = 1;
    g.mat(RK.concrete, 0xb7b0a2, 0.55);
    g.quadM(P(s0, l1, y + H + 0.7), P(s0, r1, y + H + 0.7), P(s1, r1, y + H + 0.7), P(s1, l1, y + H + 0.7));
    for (const [A, B] of [
      [
        [s0, l1],
        [s0, r1],
      ],
      [
        [s1, r1],
        [s1, l1],
      ],
      [
        [s1, l1],
        [s0, l1],
      ],
      [
        [s0, r1],
        [s1, r1],
      ],
    ]) {
      g.mat(RK.paint, S.col, 0.5);
      const p = P(A[0], A[1], y + H - 0.12),
        q = P(B[0], B[1], y + H - 0.12);
      g.quadM(q, p, [p[0], y + H + 0.82, p[2]], [q[0], y + H + 0.82, q[2]]);
      g.mat(RK.paint, 0xe9e0cb, 0.5);
    }
    for (const [s, o, t, w] of [
      [s0 - 0.02, (l + r) / 2, 0, 1],
      [(s0 + s1) / 2, r1 + 0.02, PI / 2, 1],
      [(s0 + s1) / 2, l1 - 0.02, -PI / 2, 1],
    ]) {
      fr(g, L, s, o, y + H + 0.36, t);
      g.mat(RK.paint, 0x14110a, 0.5);
      g.box(-3.3, -0.5, 0, 3.3, 1.2, 0.09);
      g.sign(0, 0.35, 0.095, 1, 0, 3.2, 0.8, RC_['n' + S.id], 0.05);
    }
  }
  if (S.fob) {
    const f = S.fob,
      y = S.fy,
      l = L.L(f) + 0.1,
      r = L.E(f) - 0.1;
    g.at(0, 0, 0);
    ribbon(
      g,
      L,
      f - 1.8,
      f + 1.8,
      3.6,
      () => {
        const o = [];
        for (let i = 0; i <= 5; i++) o.push([lerp(l, r, i / 5), y]);
        return o;
      },
      new Array(5).fill([RK.chequer, 0xb9bec1, 0.6, 0.2]),
    );
    /* two plate girders, cross beams */ for (const d of [-1, 1]) {
      const s = f + d * 1.86;
      for (let i = 0; i < 8; i++) {
        const p = lerp(l - 0.1, r + 0.1, i / 8),
          q = lerp(l - 0.1, r + 0.1, (i + 1) / 8),
          A = P(s, p, 0),
          B = P(s, q, 0),
          w = hyp(A[0] - B[0], A[2] - B[2]) / 2;
        fr(g, L, s, (p + q) / 2, y);
        g.mat(RK.paint, 0x5f7f86, 0.55, 0.2);
        g.box(-w, -0.52, -0.02, w, 0.06, 0.02);
        g.box(-w, -0.55, -0.12, w, -0.51, 0.12);
        g.box(-w, 0.05, -0.12, w, 0.09, 0.12);
        for (const x of [-w * 0.5, w * 0.5]) g.box(x - 0.012, -0.51, -0.1, x + 0.012, 0.05, 0.1, 'td');
      }
    }
    g.at(0, 0, 0);
    g.mat(RK.paint, 0x5f7f86, 0.55, 0.2);
    g.ao = 0.7;
    g.quadM(P(f - 1.84, r, y - 0.1), P(f - 1.84, l, y - 0.1), P(f + 1.84, l, y - 0.1), P(f + 1.84, r, y - 0.1));
    g.ao = 1;
    for (const d of [-1, 1])
      for (const [p, q] of S.para[d])
        if (q - p > 0.1) {
          const m = Math.max(1, Math.round((q - p) / 2.4));
          for (let i = 0; i < m; i++) {
            const u = lerp(p, q, i / m),
              v = lerp(p, q, (i + 1) / m),
              A = P(f + d * 1.8, u, 0),
              B = P(f + d * 1.8, v, 0),
              w = hyp(A[0] - B[0], A[2] - B[2]) / 2;
            fr(g, L, f + d * 1.8, (u + v) / 2, y, d > 0 ? PI : 0);
            g.mat(RK.paint, S.col, 0.5);
            g.box(-w, 0.08, -0.02, w, 1.0, 0.02);
            g.mat(RK.paint, 0x77827f, 0.5, 0.3);
            for (const x of [-w, w]) g.box(x - 0.03, 0, -0.03, x + 0.03, 2.75, 0.03);
            g.box(-w, 1.0, -0.035, w, 1.06, 0.035);
            if (!far) {
              for (const Y of [1.32, 1.58, 1.84])
                g.tube(
                  [
                    [-w, Y, 0],
                    [w, Y, 0],
                  ],
                  0.012,
                  4,
                );
            }
          }
        }
    /* roof over the bridge */ ribbon(
      g,
      L,
      f - 2.3,
      f + 2.3,
      2.3,
      s => {
        const o = [],
          h = y + 2.78 + (s < f - 0.1 || s > f + 0.1 ? 0 : 0.42);
        for (let i = 0; i <= 8; i++) o.push([lerp(l - 0.5, r + 0.5, i / 8), h]);
        return o;
      },
      new Array(8).fill([RK.sheet, 0xb9c3c6, 0.5, 0.25]),
    );
    {
      const o = [];
      for (let i = 8; i >= 0; i--) o.push(lerp(l - 0.5, r + 0.5, i / 8));
      ribbon(
        g,
        L,
        f - 2.3,
        f + 2.3,
        2.3,
        s => o.map(v => [v, y + 2.73 + (s < f - 0.1 || s > f + 0.1 ? 0 : 0.42), 0.8]),
        new Array(8).fill([RK.sheet, 0xd8d6cb, 0.5, 0.1]),
      );
    }
    for (const [s, o] of S.fcol) {
      fr(g, L, s, o, S.y);
      g.mat(RK.paint, 0x5f7f86, 0.55, 0.2);
      g.bev(-0.16, 0.45, -0.16, 0.16, y - S.y - 0.5, 0.16, 0.02, 'td');
      g.mat(RK.concrete, 0xb7b0a2, 0.5);
      g.bev(-0.26, 0, -0.26, 0.26, 0.45, 0.26, 0.03, 'd');
    }
    for (const [p, q, d] of S.flights) stairs(g, L, f + d * 1.8, d, p, q, y, S.y, { open: 1 });
    /* gates: steps on both hands, a porch with the name towards the road */ const E = L.E(f),
      W = L.L(f);
    streetSteps(g, L, 1, E + 0.45, S.gateE[0], S.gateE[1], S.y, CURB);
    streetSteps(g, L, -1, W - 0.45, S.gateW[0], S.gateW[1], S.y, CURB);
    g.at(0, 0, 0);
    g.mat(RK.granite, 0xc4bbae, 0.5);
    for (const [e, sd, [p, q]] of [
      [E, 1, S.gateE],
      [W, -1, S.gateW],
    ]) {
      const A = [P(p, e, S.y), P(p, e + sd * 0.46, S.y), P(q, e + sd * 0.46, S.y), P(q, e, S.y)];
      sd > 0 ? g.quadM(...A) : g.quadM(A[1], A[0], A[3], A[2]);
    }
    for (const [e, sd, [p, q]] of [
      [E + 0.45, 1, S.gateE],
      [W - 0.45, -1, S.gateW],
    ]) {
      const m = (p + q) / 2,
        w = (q - p) / 2 + 1.1;
      for (const s of [m - w, m + w])
        for (const o of [e - sd * 0.3, e + sd * 3.1]) {
          fr(g, L, s, o, o === e - sd * 0.3 ? S.y : CURB);
          const h = S.y + 3.1 - (o === e - sd * 0.3 ? S.y : CURB);
          g.mat(RK.paint, 0xe9e0cb, 0.5);
          g.bev(-0.13, 0, -0.13, 0.13, h, 0.13, 0.02, 'td');
        }
      fr(g, L, m, e + sd * 1.4, S.y + 3.1, (sd * PI) / 2);
      g.mat(RK.paint, S.col, 0.5);
      g.bev(-w - 0.3, 0, -2.0, w + 0.3, 0.22, 2.1, 0.03);
      g.mat(RK.paint, 0x14110a, 0.5);
      g.bev(-2.6, 0.22, 1.9, 2.6, 1.5, 2.02, 0.03);
      g.sign(0, 0.86, 2.024, 1, 0, 2.5, 0.6, RC_['n' + S.id], 0.05);
      g.mat(RK.plain, 0xe9f4ff, 0.3, 0, 0.6);
      g.box(-0.6, -0.05, -0.04, 0.6, 0, 0.04);
    }
  }
  if (!far)
    for (const q of S.hall) {
      fr(g, L, q.s, q.o, q.y, q.turn);
      FURN[q.t](g, S, q.p);
    }
}
function bufferStop(g, far) {
  /* steel frame with two rubber heads, a lamp and red-and-white beam */ g.mat(RK.concrete, 0xb7b0a2, 0.5);
  g.bev(-1.5, -0.25, -0.1, 1.5, 0.28, 1.0, 0.03, 'd');
  g.mat(RK.paint, 0xa9231c, 0.5);
  for (const x of [-0.95, 0.95]) {
    g.box(x - 0.1, 0.2, -0.12, x + 0.1, 1.35, 0.12);
    g.quad([x - 0.08, 0.28, 0.95], [x + 0.08, 0.28, 0.95], [x + 0.08, 1.25, 0.12], [x - 0.08, 1.25, 0.12]);
    g.quad([x + 0.08, 0.28, 0.8], [x - 0.08, 0.28, 0.8], [x - 0.08, 1.1, 0.1], [x + 0.08, 1.1, 0.1]);
  }
  for (let i = 0; i < 8; i++) {
    g.mat(RK.paint, i & 1 ? 0xf0ede4 : 0xb3261e, 0.5);
    g.box(-1.4 + i * 0.35, 0.92, -0.22, -1.05 + i * 0.35, 1.26, -0.12);
  }
  if (far) return;
  for (const x of [-0.95, 0.95]) {
    g.mat(RK.vinyl, 0x1a1a1c, 0.8);
    g.push();
    g.mtx(new M4().makeRotationX(-PI / 2).setPosition(x, 1.09, -0.22));
    g.lathe(
      0,
      0,
      [
        [0.05, 0],
        [0.2, 0.02],
        [0.22, 0.06],
        [0.2, 0.2],
        [0.17, 0.24],
        [0.01, 0.25],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
  }
  g.mat(RK.paint, 0x1b1d1f, 0.5);
  g.bev(-0.12, 1.26, -0.16, 0.12, 1.52, 0.02, 0.02);
  g.mat(RK.plain, 0xff2a1a, 0.3, 0, 0.8);
  g.push();
  g.mtx(new M4().makeRotationX(-PI / 2).setPosition(0, 1.4, -0.16));
  g.dome(0, 0, 0, 0.07, 0.04, 10, 3);
  g.mtx(null);
  g.pop();
}
/* ---------- a whole station, a little at a time. part: 'shell' (floors, roofs, halls) or 'things' in one of three lengths ---------- */
const NLEN = 3,
  partOf = (S, s) => clamp(Math.floor(((s - S.s0) / (S.s1 - S.s0)) * NLEN), 0, NLEN - 1);
function* stationShell(S, far) {
  const g = new RailB(far ? 6000 : 30000);
  for (const P of S.plat) {
    platformSlab(g, P, P.a, P.b, far);
    yield 0;
    const B = P.bays;
    let i0 = 0;
    for (let i = 0; i < B.length; i++) {
      platformColumn(g, P, B[i], i, far);
      const last = i === B.length - 1 || B[i + 1] - B[i] > PBAY + 0.1;
      if (!last && !far) platformBeams(g, P, B[i], B[i + 1]);
      if (last) {
        platformRoof(g, P, B[i0] - 1.6, B[i] + 1.6, far);
        i0 = i + 1;
      }
      if (i % 6 === 5) yield 0;
    }
  }
  buildHall(g, S, far);
  return g;
}
function* stationThings(S, n) {
  const g = new RailB(30000);
  let c = 0;
  for (const q of S.items) {
    if (partOf(S, q.s) !== n) continue;
    fr(g, S.L, q.s, q.o, q.y, q.turn);
    FURN[q.t](g, S, q.p);
    if (++c % 5 === 0) yield 0;
  }
  return g;
}
const runAll = G => {
  let r;
  do r = G.next();
  while (!r.done);
  return r.value;
};
for (const S of STN) {
  stationPlan(S);
  hallPlan(S);
}
RAIL.noface = (k, s) => (k === 'W' && s === 1232) || (k === 'C' && s === 1061);
{
  const S = STN[2];
  RAILGATES_(S);
}
function RAILGATES_(S) {
  S.gapsW = [
    [1, S.gateE[0], S.gateE[1]],
    [-1, S.gateW[0], S.gateW[1]],
  ];
}
