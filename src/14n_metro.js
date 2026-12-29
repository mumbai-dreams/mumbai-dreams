/* ============================================================
   14n  THE METRO: one line deep under the old town with three stations. Same line coordinates (s, o) as the railway above, so its floors, people and trains use
        the same code. RAIL.ug = the station (or true in the tunnel) when the player is down there; then "where on the railway is this" is answered by this line.
        A station is built once, in its own frame (X towards the street entrance, Z along the platform), and set down where the player is. The company is invented
   ============================================================ */
/* heights: hall, platform, rail, the two ceilings; up = how much higher the twin of an entrance lies that people see from the street */
const MY = { hall: -53.5, plat: -59.1, rail: -60.2, hc: -50.35, pc: -54.9, cc: -50.75, up: 50 },
  MTO = 6.72,
  MPW = 5,
  MPSD = 4.72,
  MHX = 8,
  MHZ = [-26, 20],
  MGZ = -12.4;
const MSTN = [
  { id: 'MC', mr: 'चर्चगेट', hi: 'चर्चगेट', en: 'CHURCHGATE', x: 213.1, z: 56.5, r: 1, col: 0x14858c, ent: 0 },
  { id: 'MH', mr: 'हुतात्मा चौक', hi: 'हुतात्मा चौक', en: 'HUTATMA CHOWK', x: 758, z: 334, r: 1, col: 0xc4622a, ent: 1 },
  {
    id: 'MS',
    mr: 'छत्रपती शिवाजी महाराज टर्मिनस',
    hi: 'छत्रपति शिवाजी महाराज टर्मिनस',
    en: 'CHHATRAPATI SHIVAJI MAHARAJ TERMINUS',
    short: 'CSMT',
    x: 985,
    z: -557,
    r: -1,
    col: 0x8a7a1c,
    ent: 1,
  },
];
/* ---------- the line: straights and arcs [length, change of direction], east, south-east, east, then north under the big terminus ---------- */
{
  const [A, B, C] = MSTN,
    R = 200,
    th = (54 * PI) / 180,
    sn = Math.sin(th),
    cs = Math.cos(th),
    L1 = (B.z - A.z - 2 * R * (1 - cs)) / sn,
    x1 = A.x + 48 + 2 * R * sn + L1 * cs,
    R2 = C.x - B.x - 48,
    seg = [
      [298, 0],
      [R * th, -th],
      [L1, 0],
      [R * th, th],
      [B.x + 48 - x1, 0],
      [(R2 * PI) / 2, PI / 2],
      [B.z - R2 - C.z + 268, 0],
    ];
  const pos = s => {
    let x = A.x - 250,
      z = A.z,
      a = PI / 2;
    for (const [l, d] of seg) {
      const q = Math.min(s, l),
        k = d / l;
      if (Math.abs(k) < 1e-9) {
        x += Math.sin(a) * q;
        z += Math.cos(a) * q;
      } else {
        const b = a + k * q;
        x += (Math.cos(a) - Math.cos(b)) / k;
        z += (Math.sin(b) - Math.sin(a)) / k;
        a = b;
      }
      if ((s -= q) <= 1e-9) break;
    }
    return [x, z];
  };
  const tot = seg.reduce((a, q) => a + q[0], 0),
    n = Math.floor(tot / 10) + 1,
    P = new Float64Array(n * 2);
  for (let i = 0; i < n; i++) P.set(pos(i * 10), i * 2);
  const M = (RAIL.M = Object.create(RailLine.prototype));
  Object.assign(M, {
    k: 'M',
    p: P,
    n,
    len: (n - 1) * 10,
    end: -1e4,
    K: [[0, MY.rail]],
    cover: [],
    plat: [],
    T: { T1: () => -MTO, T2: () => MTO },
    L: () => -9,
    E: () => 9,
  });
  M.y = () => MY.rail;
  M.covered = () => true;
  A.sc = 250;
  B.sc = seg.slice(0, 5).reduce((a, q) => a + q[0], 0) - 48;
  C.sc = tot - 268;
  RAIL.buf.M = 6;
}
RPH.M = { f: new Map(), b: new Map() };
for (const S of MSTN) {
  const a = RAIL.M.at(S.sc, 0, {});
  Object.assign(S, {
    k: 'M',
    kind: 'metro',
    L: RAIL.M,
    y: MY.plat,
    s0: S.sc - 45,
    s1: S.sc + 45,
    stop: S.sc - 42,
    yaw: Math.atan2(a.dx * S.r, a.dz * S.r),
    items: [],
    hall: [],
    tracks: { T1: 1, T2: 2 },
  });
  S.cs = Math.cos(S.yaw);
  S.sn = Math.sin(S.yaw);
  S.plat = [{ a: S.s0, b: S.s1, l: () => -MPSD, r: () => MPSD, eL: true, eR: true, nl: 1, nr: 2, S, lane: 3.42 }];
}
/* a station's own frame -> line, -> world, and back */
const mSO = (S, X, Z) => [S.sc + S.r * Z, -S.r * X],
  mW = (S, X, Z) => [S.x + X * S.cs + Z * S.sn, S.z - X * S.sn + Z * S.cs],
  mL = (S, x, z) => {
    const dx = x - S.x,
      dz = z - S.z;
    return [dx * S.cs - dz * S.sn, dx * S.sn + dz * S.cs];
  };
/* where on the metro line is this: straight at the stations, so there it is one subtraction */
function metroAt(x, z, pad = 0, out = _rl) {
  const M = RAIL.M;
  out.L = null;
  for (const S of MSTN) {
    const [X, Z] = mL(S, x, z);
    if (Math.abs(Z) < 47 && Math.abs(X) < 40) {
      [out.s, out.o] = mSO(S, X, Z);
      out.L = M;
      return out;
    }
  }
  let b = 1e9,
    i = 0;
  for (let k = 0; k < M.n; k++) {
    const d = (M.p[k * 2] - x) ** 2 + (M.p[k * 2 + 1] - z) ** 2;
    if (d < b) {
      b = d;
      i = k;
    }
  }
  out.s = i * 10;
  for (let k = 0; k < 3; k++) {
    M.at(out.s, 0, _rp);
    out.s += (x - _rp.x) * _rp.dx + (z - _rp.z) * _rp.dz;
  }
  M.at(out.s, 0, _rp);
  out.o = -(x - _rp.x) * _rp.dz + (z - _rp.z) * _rp.dx;
  if (Math.abs(out.o) < 40 + pad) out.L = M;
  return out;
}
{
  const f = railAt;
  railAt = function (x, z, pad, out) {
    return RAIL.ug ? metroAt(x, z, pad, out) : f(x, z, pad, out);
  };
}
/* ---------- rooms, stairs, obstacles: in the station's frame, filed under the line ---------- */
const mFloor = (S, X0, X1, Z0, Z1, y, o) => {
  const [a, l] = mSO(S, S.r > 0 ? X1 : X0, S.r > 0 ? Z0 : Z1),
    [b, r] = mSO(S, S.r > 0 ? X0 : X1, S.r > 0 ? Z1 : Z0);
  return railFloor('M', a, b, l, r, typeof y === 'function' ? (s, q) => y(-S.r * q, S.r * (s - S.sc)) : y, o);
};
const mBlock = (S, X0, X1, Z0, Z1, y0, y1, o) => {
  const [a, l] = mSO(S, S.r > 0 ? X1 : X0, S.r > 0 ? Z0 : Z1),
    [b, r] = mSO(S, S.r > 0 ? X0 : X1, S.r > 0 ? Z1 : Z0);
  return railBlock('M', a, b, l, r, y0, y1, o);
};
/* a flight between two levels: stairs in the middle, an escalator on either side. t = metres from the edge at the top, D = drop */
const TAN30 = Math.tan(PI / 6),
  MRUN = D => 1.2 + D / TAN30 + 1.3,
  STW = 0.95,
  ESCX = 1.62,
  EW = 0.42; /* half width of the stairs; middle of an escalator, half width of its steps */
const escY = (t, D) => {
  const e = 0.45,
    a = 1.2,
    b = a + D / TAN30,
    f = u => (u < -e ? 0 : u > e ? u : (u + e) ** 2 / (4 * e));
  return -(f(t - a) - f(t - b)) * TAN30;
};
const stairN = D => Math.round(D / 0.152),
  stairT = D => {
    const n = stairN(D),
      k = Math.floor(n / 2),
      g = 0.285,
      t0 = MRUN(D) - 0.35 - n * g - 1.25;
    return { n, k, g, h: D / n, t0 };
  };
const stairY = (t, D) => {
  const q = stairT(D),
    a = q.t0,
    b = a + q.k * q.g,
    c = b + 1.25;
  return t < a ? 0 : t < b ? (-(t - a) / q.g) * q.h : t < c ? -q.k * q.h : Math.max(-D, -q.k * q.h - ((t - c) / q.g) * q.h);
};
/* the flights of a station: [X or Z of the top edge, direction, drop, level of the top, axis, middle across] */
const MBANK = [
  { z: -2, d: -1, D: 5.6, y: MY.hall, ax: 'z', c: 0 },
  { z: 10, d: 1, D: 5.6, y: MY.hall, ax: 'z', c: 0 },
];
/* entrances: 0 straight on from the foot of the steps you turn into the hall; 1 with one more corner. rooms = [X0, X1, Z0, Z1] */
const MENT = [
  {
    rooms: [[8, 17.7, -20.2, -15.8]],
    pit: { z: -15.8 + MRUN(3.65), d: -1, D: 3.65, y: MY.hall + 3.65, ax: 'z', c: 15.5 },
    way: [
      [12.6, -18],
      [15.5, -17.4],
    ],
  },
  {
    rooms: [
      [8, 20.3, -20.2, -15.8],
      [15.9, 20.3, -15.8, -7.8],
    ],
    pit: { z: 20.3 + MRUN(3.65), d: -1, D: 3.65, y: MY.hall + 3.65, ax: 'x', c: -10 },
    way: [
      [14, -18],
      [18.1, -17.2],
      [18.6, -10.4],
    ],
  },
];
const bankAt = (B, X, Z) => {
  const t = ((B.ax === 'z' ? Z : X) - B.z) * B.d,
    w = (B.ax === 'z' ? X : Z) - B.c;
  return [t, w];
};
const bankY = (B, t, w) => B.y + (Math.abs(w) > 1.0 ? escY(t, B.D) : stairY(t, B.D));
const bankPt = (B, t, w) => (B.ax === 'z' ? [B.c + w, B.z + B.d * t] : [B.z + B.d * t, B.c + w]);
for (const S of MSTN) {
  const E = (S.E = MENT[S.ent]),
    P = E.pit,
    H = MY.hall,
    W = (x0, x1, z0, z1, a = H, b = H + 3.2, o) => mBlock(S, x0, x1, z0, z1, a, b, o),
    up = (B, off = 0) => {
      const T = MRUN(B.D),
        q = [bankPt(B, 0, -2.2), bankPt(B, T, 2.2)],
        x0 = Math.min(q[0][0], q[1][0]),
        x1 = Math.max(q[0][0], q[1][0]),
        z0 = Math.min(q[0][1], q[1][1]),
        z1 = Math.max(q[0][1], q[1][1]);
      return [x0, x1, z0, z1];
    };
  /* floors: hall round its two openings, platform, corridor, flights */
  for (const [a, b] of [
    [MHZ[0], -9.6],
    [-2, 10],
    [17.6, MHZ[1]],
  ])
    mFloor(S, -MHX, MHX, a, b, H);
  for (const [a, b] of [
    [-9.6, -2],
    [10, 17.6],
  ]) {
    mFloor(S, -MHX, -2.2, a, b, H);
    mFloor(S, 2.2, MHX, a, b, H);
  }
  mFloor(S, -MPSD, MPSD, -45, 45, MY.plat, { plat: S.plat[0] });
  for (const r of E.rooms) mFloor(S, ...r, H);
  for (const B of [...MBANK, P]) {
    const [x0, x1, z0, z1] = up(B);
    mFloor(
      S,
      x0,
      x1,
      z0,
      z1,
      (X, Z) => {
        const [t, w] = bankAt(B, X, Z);
        return bankY(B, t, w);
      },
      { bank: B },
    );
  }
  /* walls of the hall and the corridor */ W(-MHX - 0.5, -MHX, MHZ[0], MHZ[1]);
  W(MHX, MHX + 0.5, MHZ[0], -20.2);
  W(MHX, MHX + 0.5, -15.8, MHZ[1]);
  W(-8.5, 8.5, MHZ[0] - 0.5, MHZ[0]);
  W(-8.5, 8.5, MHZ[1], MHZ[1] + 0.5);
  if (S.ent) {
    W(8, 20.8, -20.7, -20.2);
    W(20.3, 20.8, -20.7, -12.2);
    W(8.5, 15.9, -15.8, -15.3);
    W(15.4, 15.9, -15.8, -7.3);
    W(15.4, 20.8, -7.8, -7.3);
  } else {
    W(8, 18.2, -20.7, -20.2);
    W(17.7, 18.2, -20.7, -15.8);
    W(8.5, 13.3, -15.8, -15.3);
  }
  for (const w of [-2.45, 2.2]) {
    const a = bankPt(P, -1, w),
      b = bankPt(P, MRUN(P.D) - 0.02, w + 0.25);
    W(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), H, H + 6);
  }
  /* round the openings in the hall floor: glass; below them the closed space under the steps */ for (const B of MBANK) {
    const T = MRUN(B.D),
      a = B.z,
      b = B.z + B.d * 7.6,
      l = Math.min(a, b),
      h = Math.max(a, b);
    for (const w of [-1, 1]) W(Math.min(w * 2.2, w * 2.32), Math.max(w * 2.2, w * 2.32), l, h, H, H + 1.1);
    W(-2.32, 2.32, Math.min(b, b + B.d * 0.12), Math.max(b, b + B.d * 0.12), H, H + 1.1);
    const f = B.z + B.d * T;
    for (const w of [-1, 1])
      W(Math.min(w * 2.2, w * 2.3), Math.max(w * 2.2, w * 2.3), Math.min(a, f), Math.max(a, f), MY.plat, MY.hall - 0.5);
    W(-2.3, 2.3, Math.min(a, a + B.d * 0.1), Math.max(a, a + B.d * 0.1), MY.plat, MY.hall - 0.5);
  }
  /* rails between steps and escalators on every flight */ for (const B of [...MBANK, P])
    for (const w of [-1.02, 1.02])
      for (let t = 1.0; t < MRUN(B.D) - 0.9; t += 1) {
        const y = B.y + escY(t + 0.5, B.D),
          a = bankPt(B, t, w - 0.04),
          b = bankPt(B, t + 1, w + 0.04);
        W(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), y - 0.4, y + 1.0, { rail: 1 });
      }
  /* the glass wall along the tracks; its doors are looked after in metroPush */ for (const e of [-1, 1])
    for (let j = -1; j < 16; j++) {
      const a = j < 0 ? -45 : -39.375 + j * 5.25 + 0.95,
        b = j > 14 ? 45 : -39.375 + (j + 1) * 5.25 - 0.95;
      W(Math.min(e * 4.72, e * 5.0), Math.max(e * 4.72, e * 5.0), a, b, MY.plat, MY.plat + 3);
    }
  W(-5, 5, -45.4, -45, MY.plat, MY.plat + 3);
  W(-5, 5, 45, 45.4, MY.plat, MY.plat + 3);
}
