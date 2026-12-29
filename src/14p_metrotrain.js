/* ============================================================
   14p  THE METRO TRAIN: four cooled coaches, long seats along the walls, doors that open together with those of the glass wall. Same frame as the suburban
        coach: x left, y up from the rail, z along; coach 0 is turned round. It runs by the same timetable machine: a turn comes south, turns in the dark, goes north
   ============================================================ */
const MF = 1.1,
  MBW = 1.6,
  MIW = 1.5,
  MHL = 10.42,
  MCEIL = 3.22,
  MDW = 0.7,
  MDT = 3.12,
  MDZ = [-7.875, -2.625, 2.625, 7.875];
const FMM = {
  id: 'M',
  NCO: 4,
  COLEN: 21,
  RAKEL: 84,
  DOORZ: MDZ,
  DW: MDW - 0.04,
  FY: MF,
  BW: MBW,
  IW: MIW,
  HL: MHL,
  CEIL: MCEIL,
  AISLE: 0.98,
  PIV: 7.4,
  RAKE: ['C', 'T', 'T', 'C'],
  RCLS: ['G', 'L', 'G', 'G'],
  CSPOT: [],
  RBOX: [],
  gap: 0.4,
  late: 5,
  wait: 2.8,
  deep: 1.75,
  seatH: 0.435,
};
const MSEC = [
  [-10.2, -8.68],
  [-7.07, -3.43],
  [-1.82, 1.82],
  [3.43, 7.07],
  [8.68, 10.2],
]; /* walls between the doors: a long seat in each */
{
  const C = FMM.CSPOT;
  MSEC.forEach(([a, b], i) => {
    const n = Math.floor((b - a - 0.1) / 0.5),
      m = (a + b) / 2;
    for (const s of [-1, 1]) {
      for (let k = 0; k < n; k++) C.push([s * 1.2, m + (k - (n - 1) / 2) * 0.5, (-s * PI) / 2, 0]);
      FMM.RBOX.push([Math.min(s * 0.98, s * 1.6), Math.max(s * 0.98, s * 1.6), a - 0.04, b + 0.04, i === 4]);
    }
  });
  for (const z of MDZ) for (const s of [-1, 1]) for (const d of [-1, 1]) C.push([s * 1.18, z + d * 0.48, s * (PI / 2 - d * 0.4), 1]);
  for (const z of MDZ) for (const x of [-0.55, 0.55]) for (const d of [-1, 1]) C.push([x, z + d * 0.22, hash(x * 9 + z * 3 + d) * TAU, 2]);
  for (let i = 0; i < 26; i++) {
    const z = -9.4 + i * 0.74;
    if (MDZ.some(q => Math.abs(q - z) < MDW)) continue;
    C.push([i & 1 ? 0.5 : -0.5, z, ((i & 1 ? 1 : -1) * PI) / 2 + (hash(i * 3) - 0.5) * 0.5, 3]);
  }
}
const MBODY = [
    [0.92, 1.56],
    [1.02, 1.6],
    [1.85, 1.6],
    [2.96, 1.6],
    [3.16, 1.585],
    [3.4, 1.48],
    [3.6, 1.24],
    [3.74, 0.86],
    [3.8, 0.42],
    [3.81, 0],
  ],
  mbX = y => {
    let i = 1;
    while (i < MBODY.length - 1 && y > MBODY[i][0]) i++;
    const a = MBODY[i - 1],
      b = MBODY[i];
    return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1));
  };
/* the face: a raked dark screen over a coloured chin */ const mfZ = (x, y) =>
  MHL +
  0.02 -
  0.62 * smooth(1.75, 3.75, y) -
  0.1 * smooth(1.2, 0.7, y) -
  0.34 * Math.pow(clamp((Math.abs(x) - 0.85) / 0.75, 0, 1), 2) -
  0.06 * x * x;
/* q = 0 close by, with everything inside; 1 = seen in passing or from the next coach */
function metroShell(g, gl, q) {
  const INOX = [RK.inox, 0xd3d8da, 0.42, 0.8],
    DARK = [RK.plain, 0x0c1013, 0.16],
    AQ = [RK.paint, 0x14858c, 0.3],
    doors = MDZ.map(z => [z - MDW, z + MDW, MF, MDT]),
    wins = MSEC.map(([a, b], i) =>
      i % 4 ? [a + 0.52, b - 0.52, 1.92, 2.86] : i ? [a + 0.3, b - 0.22, 1.92, 2.86] : [a + 0.22, b - 0.3, 1.92, 2.86],
    ),
    E0 = 8.6;
  const pick = y =>
      y < 1.06
        ? g.mat(...DARK)
        : y < 1.3
          ? g.mat(...INOX)
          : y < 1.46
            ? g.mat(...AQ)
            : y < 1.8
              ? g.mat(...INOX)
              : y < 2.98
                ? g.mat(...DARK)
                : y < 3.18
                  ? g.mat(...AQ)
                  : g.mat(RK.paint, 0xd9dcda, 0.45),
    ys = [0.92, 1.06, 1.3, 1.46, 1.8, 2.98, 3.18, 3.4, 3.6, 3.74, 3.81],
    T = CO.TRL,
    C_ = CO.CAB;
  g.inside(0);
  for (const s of [-1, 1]) {
    g.only();
    skin(g, s, -MHL, E0, ys, doors.concat(wins.slice(0, 4)), mbX, true, pick);
    g.only(T);
    skin(g, s, E0, MHL, ys, [wins[4]], mbX, true, pick);
    g.only(C_);
    skin(g, s, E0, MHL, ys, [], mbX, true, pick, y => mfZ(mbX(y), y));
    g.only();
    if (!q)
      for (const h of doors) {
        g.mat(...INOX);
        reveal(g, s, h, MIW, MBW);
      }
    if (!q)
      for (const [i, h] of wins.entries()) {
        g.only(i === 4 ? T : 0);
        g.mat(...DARK);
        reveal(g, s, h, MIW, MBW);
      }
    g.only();
  }
  /* cooling units on the roof, underframe, running gear */ for (const z of [-5.2, 5.2]) {
    g.mat(RK.paint, 0xc4c9c8, 0.5);
    g.bev(-1.05, 3.62, z - 1.9, 1.05, 3.96, z + 1.9, 0.06, 'd');
    if (!q) {
      g.mat(RK.louvre, 0x8f9596, 0.5);
      for (const s of [-1, 1]) {
        const x = s * 1.056,
          P = [
            [x, 3.68, z - 1.6],
            [x, 3.68, z + 1.6],
            [x, 3.92, z + 1.6],
            [x, 3.92, z - 1.6],
          ];
        s > 0 ? g.quad(P[1], P[0], P[3], P[2]) : g.quad(...P);
      }
      g.mat(RK.plain, 0x15181a, 0.7);
      for (const e of [-0.8, 0.8]) g.disc(0, 3.965, z + e, 0.42, 18);
    }
  }
  g.mat(RK.paint, 0x24282a, 0.7);
  g.ao = 0.5;
  g.quad([-1.56, 0.93, -MHL], [1.56, 0.93, -MHL], [1.56, 0.93, MHL - 0.5], [-1.56, 0.93, MHL - 0.5]);
  for (const [a, b, w] of [
    [-4.6, -2.2, 1.3],
    [-1.8, 1.2, 1.36],
    [1.6, 4.6, 1.3],
  ])
    g.box(-w, 0.4, a, w, 0.93, b, 't');
  g.ao = 1;
  for (const s of [-1, 1]) bogie(g, s * 7.4, q ? 2 : 1);
  /* ends: open gangway, or the face */ const gang = (z, d, m) => {
    g.only(m);
    const W0 = 0.72,
      H1 = MF + 2.0,
      F = (P, M, a = 1) => {
        g.mat(...M);
        g.ao = a;
        d > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]);
        g.ao = 1;
      };
    const Q = (x0, y0, x1, y1, zz, M, a) =>
      F(
        [
          [x0, y0, zz],
          [x1, y0, zz],
          [x1, y1, zz],
          [x0, y1, zz],
        ],
        M,
        a,
      );
    Q(-1.56, 0.95, -W0, 3.3, z, DARK, 0.7);
    Q(W0, 0.95, 1.56, 3.3, z, DARK, 0.7);
    Q(-W0, H1, W0, 3.3, z, DARK, 0.7);
    const z1 = z + d * 0.1;
    g.mat(RK.vinyl, 0x25282a, 0.8);
    g.ao = 0.7;
    const R = (a, b, c, e) => {
      const P = [
        [a, b, z - d * 0.12],
        [c, e, z - d * 0.12],
        [c, e, z1],
        [a, b, z1],
      ];
      d > 0 ? g.quad(P[1], P[0], P[3], P[2]) : g.quad(...P);
    };
    /* seen from inside */ g.inside(0.25);
    R(W0, MF, W0, H1);
    R(-W0, H1, -W0, MF);
    R(W0, H1, -W0, H1);
    g.mat(RK.chequer, 0x8d9396, 0.5, 0.4);
    R(-W0, MF, W0, MF);
    g.inside(0);
    g.ao = 1;
    g.only();
  };
  gang(-MHL, -1, 0);
  gang(MHL, 1, T);
  g.only(C_);
  {
    const X = [-1.6, -1.2, -0.6, 0, 0.6, 1.2, 1.6],
      Y = [0.92, 1.2, 1.55, 1.92, 2.3, 2.7, 3.0, 3.3, 3.6, 3.81];
    for (let j = 0; j < Y.length - 1; j++)
      for (let i = 0; i < 6; i++) {
        const w = y => mbX(y) / 1.6,
          P = (x, y) => [x * w(y), y, mfZ(x * w(y), y)],
          m = (Y[j] + Y[j + 1]) / 2,
          xm = Math.abs((X[i] + X[i + 1]) / 2);
        if (m > 1.92 && m < 3.0 && xm < 1.3) continue;
        m < 1.0 ? g.mat(...DARK) : m < 1.5 ? g.mat(...AQ) : m < 3.05 ? g.mat(...DARK) : g.mat(RK.paint, 0xd9dcda, 0.45);
        g.quad(P(X[i], Y[j]), P(X[i + 1], Y[j]), P(X[i + 1], Y[j + 1]), P(X[i], Y[j + 1]));
      }
    /* lamps, the lit destination, the coupler */ for (const s of [-1, 1])
      for (const [k, x, c] of [
        [0, 1.02, 0xfff6e4],
        [1, 0.72, 0xff2a18],
      ]) {
        g.move(7, k);
        g.mat(RK.plain, c, 0.2, 0, 0.03);
        const y = 1.68,
          zz = mfZ(x, y) + 0.012;
        g.quad([s * x - 0.13, y - 0.045, zz], [s * x + 0.13, y - 0.045, zz], [s * x + 0.13, y + 0.045, zz], [s * x - 0.13, y + 0.045, zz]);
        g.move();
      }
    g.mat(RK.plain, 0x050607, 0.2);
    g.quad(
      [-0.8, 3.02, mfZ(0.5, 3.0) + 0.012],
      [0.8, 3.02, mfZ(0.5, 3.0) + 0.012],
      [0.8, 3.24, mfZ(0.5, 3.22) + 0.012],
      [-0.8, 3.24, mfZ(0.5, 3.22) + 0.012],
    );
    g.move(9, 0);
    g.sign(0, 3.13, mfZ(0, 3.1) + 0.016, 1, 0, 0.74, 0.085, [0, 0.4688, 0.5, 0.1152], 0.24, RK.led);
    g.move();
    g.mat(RK.paint, 0x2a2e30, 0.6, 0.3);
    g.bx(0, 0.52, MHL - 0.2, 0.3, 0.26, 0.5);
  }
  g.only();
  g.only(C_);
  gl.only(C_);
  {
    gl.mat(RK.plain, 0xffffff, 0.05);
    gl.inside(0);
    const X = [-1.2, -0.6, 0, 0.6, 1.2],
      Y = [1.92, 2.3, 2.7, 3.0],
      w = y => mbX(y) / 1.6,
      P = (x, y) => [x * w(y), y, mfZ(x * w(y), y)];
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) gl.quad(P(X[i], Y[j]), P(X[i + 1], Y[j]), P(X[i + 1], Y[j + 1]), P(X[i], Y[j + 1]));
  }
  gl.only();
  g.only();
  /* panes */ gl.inside(0.3);
  for (const [i, h] of wins.entries()) {
    gl.only(i === 4 ? T : 0);
    for (const s of [-1, 1]) {
      const x = s * 1.575,
        P = [
          [x, h[2], h[1]],
          [x, h[2], h[0]],
          [x, h[3], h[0]],
          [x, h[3], h[1]],
        ];
      s > 0 ? gl.quad(...P) : gl.quad(P[1], P[0], P[3], P[2]);
      s > 0 ? gl.quad(P[1], P[0], P[3], P[2]) : gl.quad(...P);
    }
  }
  gl.only();
  /* door leaves: slide outwards along the skin (kind 10: a = side + 2 x way, b = nothing) */ for (const z of MDZ)
    for (const s of [-1, 1])
      for (const d of [-1, 1]) {
        for (const G of [g, gl]) G.move(10, s, d);
        const x0 = MBW - 0.055,
          x1 = MBW + 0.012,
          a = d > 0 ? z + 0.004 : z - MDW,
          b = d > 0 ? z + MDW : z - 0.004;
        g.inside(0);
        g.mat(...INOX);
        const bx = (y0, y1, z0, z1) => g.box(Math.min(s * x0, s * x1), y0, z0, Math.max(s * x0, s * x1), y1, z1);
        bx(MF + 0.01, 1.86, a, b);
        bx(2.92, MDT - 0.01, a, b);
        bx(1.86, 2.92, a, a + 0.09);
        bx(1.86, 2.92, b - 0.09, b);
        g.mat(...AQ);
        const xs = s * (x1 + 0.002),
          P = [
            [xs, 1.3, b],
            [xs, 1.3, a],
            [xs, 1.46, a],
            [xs, 1.46, b],
          ];
        s > 0 ? g.quad(...P) : g.quad(P[1], P[0], P[3], P[2]);
        const xg = s * (MBW - 0.02),
          R = [
            [xg, 1.86, b - 0.09],
            [xg, 1.86, a + 0.09],
            [xg, 2.92, a + 0.09],
            [xg, 2.92, b - 0.09],
          ];
        gl.inside(0.3);
        s > 0 ? gl.quad(...R) : gl.quad(R[1], R[0], R[3], R[2]);
        s > 0 ? gl.quad(R[1], R[0], R[3], R[2]) : gl.quad(...R);
        for (const G of [g, gl]) G.move();
      }
  metroRoom(g, q, doors, wins, E0);
}
function metroRoom(g, q, doors, wins, E0) {
  const T = CO.TRL,
    C_ = CO.CAB,
    LINE = [RK.plain, 0xe6e8e4, 0.35],
    zc = 8.62,
    PO = [RK.polish, 0xd9dee0, 0.22, 0.95];
  const F = (m, a, b) => {
    g.only(m);
    for (let i = 0; i < 4; i++) {
      const x0 = lerp(-MIW, MIW, i / 4),
        x1 = lerp(-MIW, MIW, (i + 1) / 4);
      g.mat(RK.vinyl, 0x7d8a90, 0.5);
      g.inside(0.4);
      g.ao = 0.75;
      g.quad([x0, MF, b], [x1, MF, b], [x1, MF, a], [x0, MF, a]);
    }
    g.ao = 1;
  };
  F(0, -MHL, E0);
  F(T, E0, MHL);
  F(C_, E0, zc);
  g.only();
  if (!q)
    for (const z of MDZ)
      for (const s of [-1, 1]) {
        g.mat(RK.paint, 0xe3b11c, 0.5);
        g.inside(0.4);
        g.quad(
          [Math.min(s * 1.36, s * 1.6), MF + 0.004, z + MDW],
          [Math.max(s * 1.36, s * 1.6), MF + 0.004, z + MDW],
          [Math.max(s * 1.36, s * 1.6), MF + 0.004, z - MDW],
          [Math.min(s * 1.36, s * 1.6), MF + 0.004, z - MDW],
        );
      }
  const pick = y => {
      g.inside(y < 1.6 ? 0.4 : 0.52);
      g.mat(...LINE);
    },
    sh = y => (y < 1.5 ? 0.55 : 0.8),
    holes = doors.concat(wins.slice(0, 4));
  for (const s of [-1, 1]) {
    g.only();
    skin(g, s, -MHL, E0, [MF, 1.6, 2.98], holes, () => MIW, false, pick, null, sh);
    g.only(T);
    skin(g, s, E0, MHL, [MF, 1.6, 2.98], [wins[4]], () => MIW, false, pick, null, sh);
    g.only(C_);
    skin(g, s, E0, zc, [MF, 2.98], [], () => MIW, false, pick, null, sh);
  }
  g.only();
  /* ceiling with two unbroken bands of light and the cool-air slots between */ const P = [
    [MIW, 2.98],
    [1.3, 3.12],
    [1.02, MCEIL],
    [0.86, MCEIL],
    [0.62, MCEIL],
    [0.1, MCEIL + 0.02],
    [-0.1, MCEIL + 0.02],
    [-0.62, MCEIL],
    [-0.86, MCEIL],
    [-1.02, MCEIL],
    [-1.3, 3.12],
    [-MIW, 2.98],
  ];
  for (const [m, a, b] of [
    [0, -MHL, E0],
    [T, E0, MHL],
    [C_, E0, zc],
  ]) {
    g.only(m);
    for (let i = 0; i < P.length - 1; i++) {
      const [x0, y0] = P[i],
        [x1, y1] = P[i + 1],
        lit = i === 3 || i === 7;
      g.inside(lit ? 0.9 : 0.62);
      lit ? g.mat(RK.plain, 0xf6faff, 0.3, 0, 0.34) : i === 5 ? g.mat(RK.louvre, 0xc4c8c8, 0.5) : g.mat(RK.plain, 0xf1f2ee, 0.4);
      g.ao = 0.75;
      g.quad([x1, y1, a], [x0, y0, a], [x0, y0, b], [x1, y1, b]);
    }
  }
  g.only();
  g.ao = 1;
  /* ends */ const wall = (z, d, m) => {
    g.only(m);
    g.inside(0.45);
    g.mat(...LINE);
    g.ao = 0.7;
    const Q = (x0, y0, x1, y1) => {
      const R = [
        [x0, y0, z],
        [x1, y0, z],
        [x1, y1, z],
        [x0, y1, z],
      ];
      d > 0 ? g.quad(...R) : g.quad(R[1], R[0], R[3], R[2]);
    };
    Q(-MIW, MF, -0.72, MF + 2.0);
    Q(0.72, MF, MIW, MF + 2.0);
    Q(-MIW, MF + 2.0, MIW, 3.24);
    g.only();
    g.ao = 1;
  };
  wall(-MHL + 0.01, 1, 0);
  wall(MHL - 0.01, -1, T);
  g.only(C_);
  g.inside(0.4);
  g.mat(...LINE);
  g.quad([MIW, MF, zc], [-MIW, MF, zc], [-MIW, 3.24, zc], [MIW, 3.24, zc]);
  g.mat(RK.plain, 0x23282b, 0.3);
  g.quad([0.42, MF, zc - 0.006], [-0.42, MF, zc - 0.006], [-0.42, 3.05, zc - 0.006], [0.42, 3.05, zc - 0.006]);
  g.only();
  /* the long seats: moulded, in two blues, one priority pair by the door */ MSEC.forEach(([a, b], i) => {
    g.only(i === 4 ? T : 0);
    const n = Math.floor((b - a - 0.1) / 0.5),
      m = (a + b) / 2;
    for (const s of [-1, 1]) {
      const X = v => s * v,
        za = m - n * 0.25,
        zb = m + n * 0.25;
      if (q) {
        g.mat(RK.vinyl, 0x2b7f97, 0.5);
        g.inside(0.4);
        g.box(Math.min(X(1.0), X(1.48)), MF + 0.36, za, Math.max(X(1.0), X(1.48)), MF + 0.45, zb);
        g.box(Math.min(X(1.4), X(1.49)), MF + 0.45, za, Math.max(X(1.4), X(1.49)), MF + 0.92, zb, 'd');
      } else
        for (let k = 0; k < n; k++) {
          const z0 = za + k * 0.5 + 0.012,
            z1 = z0 + 0.476,
            col = i % 4 && (k === 0 || k === n - 1) && s > 0 ? 0xd98a1f : k & 1 ? 0x2b7f97 : 0x23708a,
            pr = [
              [1.0, 0.4],
              [1.01, 0.435],
              [1.1, 0.445],
              [1.32, 0.425],
              [1.4, 0.45],
              [1.45, 0.62],
              [1.475, 0.9],
              [1.49, 0.92],
            ];
          for (let j = 0; j < pr.length - 1; j++) {
            const [p, y0] = pr[j],
              [r, y1] = pr[j + 1];
            g.mat(RK.paint, col, 0.32);
            g.inside(j < 4 ? 0.46 : 0.5);
            g.ao = j === 0 ? 0.6 : 0.9;
            const Q = [
              [X(p), MF + y0, z0],
              [X(p), MF + y0, z1],
              [X(r), MF + y1, z1],
              [X(r), MF + y1, z0],
            ];
            s > 0 ? g.quad(...Q) : g.quad(Q[1], Q[0], Q[3], Q[2]);
          }
          g.ao = 1;
        }
      g.mat(RK.paint, 0xc7cccb, 0.45);
      g.inside(0.25);
      g.ao = 0.5;
      g.box(Math.min(X(1.1), X(1.48)), MF, za, Math.max(X(1.1), X(1.48)), MF + 0.36, zb, 'td');
      g.ao = 1;
      if (!q)
        for (const [z, d] of [
          [a, 1],
          [b, -1],
        ])
          if (Math.abs(z) < 10) {
            /* glass screen and bent rail at the end of a seat */ g.mat(...PO);
            g.inside(0.5);
            g.tube(
              [
                [X(1.0), MF + 0.32, z],
                [X(0.98), MF + 1.2, z],
                [X(0.98), MCEIL - 0.02, z],
              ],
              0.017,
              8,
            );
            g.tube(
              [
                [X(0.985), MF + 0.55, z],
                [X(1.48), MF + 0.55, z],
              ],
              0.012,
              6,
            );
            g.tube(
              [
                [X(0.985), MF + 1.22, z],
                [X(1.48), MF + 1.22, z],
              ],
              0.012,
              6,
            );
            g.mat(RK.plain, 0x9fc6cc, 0.1);
            g.quad(
              [X(1.02), MF + 0.58, z + 0.003],
              [X(1.46), MF + 0.58, z + 0.003],
              [X(1.46), MF + 1.19, z + 0.003],
              [X(1.02), MF + 1.19, z + 0.003],
            );
            void d;
          }
    }
  });
  g.only();
  if (q) {
    g.inside(0);
    return;
  }
  /* rails with handles, posts, the plan of the line and the lit text over the doors */ g.inside(0.55);
  for (const s of [-1, 1]) {
    const x = s * 0.74;
    for (const [m, a, b] of [
      [0, -MHL + 0.1, E0],
      [T, E0, MHL - 0.1],
    ]) {
      g.only(m);
      g.mat(...PO);
      rod(g, [x, MF + 1.92, a], [x, MF + 1.92, b], 0.016, 7);
    }
    for (let i = 0; i < 42; i++) {
      const z = -10 + i * 0.485;
      g.only(z > 8.5 ? T : 0);
      if (i % 6 === 3) {
        g.mat(...PO);
        rod(g, [x, MF + 1.92, z], [x, MCEIL, z], 0.011, 5);
        continue;
      }
      if (MDZ.some(d => Math.abs(d - z) < 0.3)) continue;
      const ph = hash(i * 7 + s);
      g.move(3, MF + 1.92, ph * TAU);
      g.mat(RK.vinyl, 0x2a2c2e, 0.6);
      const y0 = MF + 1.78,
        w = 0.014;
      g.quad([x - w, y0, z + 0.003], [x + w, y0, z + 0.003], [x + w, MF + 1.935, z + 0.003], [x - w, MF + 1.935, z + 0.003]);
      g.quad([x + w, y0, z - 0.003], [x - w, y0, z - 0.003], [x - w, MF + 1.935, z - 0.003], [x + w, MF + 1.935, z - 0.003]);
      g.mat(RK.paint, 0xe0b428, 0.35);
      g.tube(
        [
          [x, y0 + 0.01, z],
          [x, y0 - 0.02, z + 0.034],
          [x, y0 - 0.1, z + 0.06],
          [x, y0 - 0.11, z],
          [x, y0 - 0.1, z - 0.06],
          [x, y0 - 0.02, z - 0.034],
          [x, y0 + 0.01, z],
        ],
        0.008,
        5,
      );
      g.move();
    }
  }
  g.only();
  for (const z of MDZ) {
    g.mat(...PO);
    for (const [a, b] of [
      [0, MF],
      [0, MCEIL + 0.01],
    ])
      (g.lathe(
        0,
        z,
        [
          [0.05, b - 0.01 * (b > 2)],
          [0.03, b + 0.02 - 0.04 * (b > 2)],
        ],
        10,
      ),
        void a);
    rod(g, [0, MF, z], [0, MCEIL + 0.01, z], 0.019, 9);
    for (const s of [-1, 1]) {
      g.mat(RK.plain, 0xf0f1ee, 0.4);
      g.box(Math.min(s * 1.36, s * MIW), 3.0 - 0.05, z - 0.95, Math.max(s * 1.36, s * MIW), 3.12, z + 0.95);
      const r = s;
      g.mat(RK.plain, 0x07090a, 0.2);
      g.bx(s * 1.352, 2.985, z + s * 0.46, 0.012, 0.12, 0.86);
      g.move(9, 1);
      g.sign(s * 1.344, 3.045, z + s * 0.46, 0, r, 0.42, 0.052, [0, 0.5938, 0.75, 0.1855], 0.22, RK.led);
      g.move();
      g.sign(s * 1.355, 3.04, z - s * 0.46, 0, r, 0.44, 0.07, MCELL.map, 0.05);
    }
  }
  g.inside(0);
}
/* ---------- the timetable: a turn comes from the north, turns round behind Churchgate where nobody sees it, and goes north again ---------- */
for (const S of MSTN) {
  STID[S.id] = S;
  S.fm = FMM;
}
{
  const M = RAIL.M,
    U = new RunPath('M', () => MTO, 6, M.len - 6),
    N = new RunPath('M', () => -MTO, 6, M.len - 6),
    term = { id: 'MX', k: 'M', kind: 'term', mr: MDEST[1][0], hi: MDEST[1][1], en: MDEST[1][2], stop: 14, s0: 0, s1: 100, L: M },
    out = M.len - 10,
    call = P => MSTN.map(S => ({ id: S.id, x: P.d(S.stop) }));
  const lim = P => x => {
      const s = P.s(x),
        e = P.s(x + 84);
      let v =
        s > MSTN[1].sc - 40 && e < MSTN[2].sc - 200 && s < MSTN[1].sc + 330 ? 15.5 : s > MSTN[0].sc && s < MSTN[1].sc - 90 ? 16.5 : 20;
      for (const S of MSTN) if (e > S.s0 - 4 && s < S.s1 + 4) v = Math.min(v, 15);
      return v;
    },
    a = call(U),
    b = call(N);
  a.end = true;
  a.v0 = 14;
  b.v0 = 0;
  SVC.metro = {
    id: 'metro',
    k: 'M',
    term,
    pf: [1, 1],
    calls: MSTN.map(S => S.id),
    mode: 'S',
    dest: [0],
    home: 1,
    ph: 0.4,
    hk: 0.74,
    fm: FMM,
    up: { 1: { P: U, p: runProfile(U, -1, U.d(out) - 84, U.d(term.stop), a, lim(U)) } },
    dn: { 1: { P: N, p: runProfile(N, 1, N.d(term.stop), N.d(out) - 84, b, lim(N)) } },
  };
}
/* doors of the train and of the glass wall: how far open, 0..1 */
const metroOpen = (arr, dep) => smooth(arr + 0.8, arr + 2.6, TT.t) * (1 - smooth(dep - 3.6, dep - 1.8, TT.t));
function metroDoors(u) {
  const st = u.st;
  if (!st || st.st === 1 || st.v > 0.05) return 0;
  const p = st.st ? u.dn.p : u.up.p,
    t0 = st.st ? u.D : u.A - p.T;
  for (const c of p.calls) if (TT.t > t0 + c.arr - 0.1 && TT.t < t0 + c.dep) return metroOpen(t0 + c.arr, t0 + c.dep);
  return 0;
}
/* ---------- materials ---------- */
const MTX = {
  atl: { value: null },
  led: { value: null },
  acc: { value: new V3(1, 1, 1) },
  row: { value: 0 },
  L: { value: 1 },
  amb: { value: 0.1 },
  g: null,
  key: '',
};
function metroMat(key, p = {}, u = {}, x = {}) {
  return railMat(key, p, {
    u: Object.assign({ uAtl: MTX.atl, uLed: MTX.led, uOld: RTX.atl, uAcc: MTX.acc, uRow: MTX.row, uML: MTX.L, uMA: MTX.amb }, u),
    vp: 'attribute vec4 aLi; uniform vec3 uAcc; uniform float uRow; varying vec3 vLi;',
    vb: ` vLi=aLi.rgb*aLi.rgb*4.; vCol.rgb*=mix(vec3(1.),uAcc,aLi.a); if(abs(aSrf.x*255.-249.)<.5) vKuv.y-=uRow*${(MROW / 2048).toFixed(6)};`,
    fp: 'varying vec3 vLi; uniform float uML,uMA; uniform sampler2D uOld;',
    map: (x.map || '') + ' if(abs(ly-248.)<.5){ kA.rgb=textureGrad(uOld,vKuv,kx_,ky_).rgb; diffuseColor.rgb=kA.rgb*vCol.rgb; }',
    emis: x.emis ?? ' totalEmissiveRadiance+=diffuseColor.rgb*vLi*uML;',
    ao: ' reflectedLight.indirectDiffuse*=uMA;',
    norm: x.norm,
  });
}
const PANEX = {
  map: 'diffuseColor.rgb=vec3(.02,.03,.03);',
  emis: '',
  norm: ' diffuseColor.a=mix(.10,.72,pow(max(1.-abs(dot(normalize(vViewPosition),normal)),0.),3.5));',
};
const MRV = `{ float cb_=floor(aMv.w/1024.+.0005); int mk_=int(aMv.w-cb_*1024.+.5),bt_=int(iTr.x+.5),kd_=int(mod(aMv.x,16.)+.5); vTr=vec3(cb_>.5?cb_/31.:max(0.,objectNormal.x*iTs.z)*.34*(1.-iTs.w),iTs.w,0.);
 if(kd_==1){ float c=cos(iTr.y),s=sin(iTr.y); vec2 q=transformed.yz-aMv.yz; transformed.yz=aMv.yz+vec2(q.x*c-q.y*s,q.x*s+q.y*c); }
 else if(kd_==3){ float d=aMv.y-transformed.y; transformed.x+=d*(iTs.x+.05*sin(uTime*2.6+aMv.z)); transformed.z+=d*(iTs.y+.04*sin(uTime*2.1+aMv.z*1.7)); }
 else if(kd_==7){ int l=int(mod(iTr.w,8.)+.5); vTr.z=(aMv.y<.5?(l&1):((l>>1)&1))>0?1.:0.; }
 else if(kd_==9){ if(aMv.y<.5) vKuv.x+=floor(iTr.w/8.+.01)*.5; }
 else if(kd_==10){ if(aMv.y*iTr.z>0.) transformed.z+=aMv.z*abs(iTr.z)*${(MDW - 0.03).toFixed(2)}; }
 if(mk_!=0&&(mk_&bt_)==0) transformed=vec3(0.,-60.,0.); vCol.a*=1.-.93*iTs.w; }`;
/* ---------- one ring of tunnel, ten metres: concrete lining, a walkway with a rail, cables, a lamp ---------- */
function tunnelPiece() {
  const g = new MetroB(3000),
    y = MY.rail,
    R = 2.66,
    cy = y + 1.95,
    n = 26,
    H = 5.06,
    yb = y - 0.36,
    A = [];
  for (let i = 0; i <= n; i++) {
    const a = -0.5 * PI - 0.92 + (i / n) * (-TAU + 1.84);
    A.push([Math.cos(a) * -R, cy + Math.sin(a) * R]);
  }
  const zs = [-H, -3.3, -1.68, -1.62, 0, 1.62, 1.68, 3.3, H];
  for (let j = 0; j < zs.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const [x0, y0] = A[i],
        [x1, y1] = A[i + 1],
        seam = zs[j + 1] - zs[j] < 0.1,
        k = seam ? 0.45 : 0.86 + 0.14 * hash(i * 3 + j * 17);
      g.mat(RK.concrete, [0.56 * k, 0.54 * k, 0.5 * k], 0.6);
      g.quad([x0, y0, zs[j]], [x1, y1, zs[j]], [x1, y1, zs[j + 1]], [x0, y0, zs[j + 1]]);
    }
  g.mat(RK.concrete, 0x8f8b81, 0.6);
  g.ao = 0.6;
  g.quad([-1.75, yb, H], [1.75, yb, H], [1.75, yb, -H], [-1.75, yb, -H]);
  g.ao = 1;
  for (const s of [-1, 1]) {
    const x = s * 0.752;
    g.mat(RK.concrete, 0x9c988e, 0.6);
    g.box(x - 0.17, yb, -H, x + 0.17, y - 0.172, H, 'dfb');
    g.mat(RK.rust, 0xe0d0c0, 0.5);
    g.box(x - 0.034, y - 0.15, -H, x + 0.034, y, H, 'dfb');
    g.mat(RK.polish, 0xe4e7ea, 0.3, 0.95);
    g.quad([x - 0.034, y + 0.001, H], [x + 0.034, y + 0.001, H], [x + 0.034, y + 0.001, -H], [x - 0.034, y + 0.001, -H]);
  }
  g.mat(RK.concrete, 0xa39e93, 0.6);
  g.box(1.78, yb, -H, 2.5, y + 0.95, H, 'rdfb');
  g.mat(RK.paint, 0xd9a514, 0.5);
  g.box(2.28, y + 1.95, -H, 2.33, y + 2.0, H, 'fb');
  for (const [k, h] of [
    [0, 2.35],
    [1, 2.55],
    [2, 2.75],
  ]) {
    g.mat(RK.vinyl, [0x191a1b, 0x4d1f1c, 0x1f3450][k], 0.7);
    const a = Math.asin((h - 1.95) / R),
      x = -Math.cos(a) * R + 0.06;
    g.box(x - 0.03, y + h, -H, x + 0.03, y + h + 0.05, H, 'fb');
  }
  g.mat(RK.inox, 0xc9a07a, 0.4, 0.7);
  g.box(-0.03, y + 4.44, -H, 0.03, y + 4.52, H, 'fb');
  g.mat(...DSTEEL);
  g.bx(0, y + 4.52, 0, 0.05, 0.1, 0.05);
  g.box(1.9, y + 3.1, -0.45, 2.1, y + 3.22, 0.45);
  g.mat(RK.plain, 0xeaf3ff, 0.3, 0, 0.42);
  g.box(1.89, y + 3.085, -0.42, 1.99, y + 3.12, 0.42);
  /* its own light: one lamp every ten metres */ const G = g.geo(),
    n_ = g.v,
    P = G.attributes.position.array,
    N = G.attributes.normal.array,
    L = G.attributes.aLi.array;
  for (let i = 0; i < n_; i++) {
    let e = 0.1;
    for (const lz of [-10, 0, 10]) {
      const dx = 1.92 - P[i * 3],
        dy = y + 3.05 - P[i * 3 + 1],
        dz = lz - P[i * 3 + 2],
        d2 = dx * dx + dy * dy + dz * dz + 0.12,
        d = Math.sqrt(d2),
        c = (N[i * 4] * dx + N[i * 4 + 1] * dy + N[i * 4 + 2] * dz) / 127 / d;
      if (c > -0.1) e += (3.0 * (c + 0.1)) / d2;
    }
    for (let k = 0; k < 3; k++) L[i * 4 + k] = Math.min(255, Math.sqrt(Math.min(4, e * [0.94, 1, 1.06][k]) / 4) * 255);
  }
  return G;
}
/* a step of an escalator; a door leaf of the glass wall: frame and pane */
function stepGeo() {
  const g = new MetroB(200),
    w = EW - 0.012;
  g.mat(RK.louvre, 0x9aa1a4, 0.45, 0.7);
  const q = (z0, z1) => {
    g.quad([-w, 0, z1], [w, 0, z1], [w, 0, z0], [-w, 0, z0]);
  };
  q(-0.2, 0.2);
  g.mat(RK.perf, 0x7d8487, 0.5, 0.6);
  g.quad([-w, -0.25, 0.2], [w, -0.25, 0.2], [w, 0, 0.2], [-w, 0, 0.2]);
  g.mat(RK.paint, 0xe0ac16, 0.5);
  for (const s of [-1, 1])
    g.quad(
      [Math.min(s * w, s * (w - 0.03)), 0.002, 0.2],
      [Math.max(s * w, s * (w - 0.03)), 0.002, 0.2],
      [Math.max(s * w, s * (w - 0.03)), 0.002, -0.2],
      [Math.min(s * w, s * (w - 0.03)), 0.002, -0.2],
    );
  g.quad([-w, 0.002, 0.2], [w, 0.002, 0.2], [w, 0.002, 0.17], [-w, 0.002, 0.17]);
  return flatLight(g, 0.62);
}
function leafGeo() {
  const g = new MetroB(200),
    gl = new MetroB(20);
  g.mat(...STEEL);
  for (const [a, b, c, d] of [
    [-0.475, 0.475, 0.02, 0.2],
    [-0.475, 0.475, 2.06, 2.2],
    [-0.475, -0.42, 0.2, 2.06],
    [0.42, 0.475, 0.2, 2.06],
  ])
    g.box(-0.022, c, a, 0.022, d, b);
  g.mat(RK.paint, 0xe0ac16, 0.5);
  g.box(-0.024, 1.02, -0.42, 0.024, 1.1, -0.1);
  gl.mat(RK.plain, 0xdfeeee, 0.06);
  gl.quad([0, 0.2, 0.42], [0, 0.2, -0.42], [0, 2.06, -0.42], [0, 2.06, 0.42]);
  gl.quad([0, 0.2, -0.42], [0, 0.2, 0.42], [0, 2.06, 0.42], [0, 2.06, -0.42]);
  return [flatLight(g, 0.9), flatLight(gl, 0.9)];
}
const flatLight = (g, e) => {
  const G = g.geo(),
    A = G.attributes.aLi.array,
    N = G.attributes.normal.array;
  for (let i = 0; i < g.v; i++) {
    const k = Math.sqrt((e * (0.72 + (0.28 * N[i * 4 + 1]) / 127)) / 4) * 255;
    A[i * 4] = A[i * 4 + 1] = A[i * 4 + 2] = k;
  }
  return G;
};
/* flaps of the ticket gates */ function flapGeo() {
  const g = new MetroB(60);
  g.mat(RK.paint, 0xd8432a, 0.25);
  const P = [
    [0, 0.42],
    [0.24, 0.42],
    [0.3, 0.5],
    [0.3, 0.82],
    [0.24, 0.9],
    [0, 0.9],
  ];
  for (const s of [-1, 1]) {
    const b = g.v;
    for (const [x, y] of P) g.vert(x, y, s * 0.012, 0, 0, s, x, y);
    for (let i = 1; i < 5; i++) s > 0 ? g.tri(b, b + i, b + i + 1) : g.tri(b, b + i + 1, b + i);
  }
  return flatLight(g, 0.9);
}
/* ---------- set down: one station at a time, wherever the player is ---------- */
const LAYER_UG = 9,
  METRO = { S: null, ready: false, m: {}, top: [], env: null, gate: new Float32Array(8), n: 0 };
function metroBuild() {
  MTX.atl.value = makeMetroAtlas();
  {
    const c = cv(1024, 512);
    MTX.g = c.getContext('2d');
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 8;
    MTX.led.value = t;
  }
  const O = (MAT.metro = metroMat('metro')),
    G = (MAT.metroG = metroMat('metroG', { transparent: true, depthWrite: false }, {}, PANEX)),
    mesh = (g, m, ug = true) => {
      const q = new THREE.Mesh(g, m);
      q.layers.set(ug ? LAYER_UG : LAYER_NOREF);
      q.matrixAutoUpdate = false;
      q.visible = false;
      q.castShadow = !ug && m !== G;
      q.receiveShadow = !ug;
      if (m.transparent) q.renderOrder = 41;
      scene.add(q);
      return q;
    };
  {
    const g = new MetroB(90000),
      gl = new MetroB(9000);
    metroHall(g, gl);
    metroPlatform(g, gl);
    METRO.m.stn = [mesh(g.geo(metroLamps()), O), mesh(gl.geo(), G)];
  }
  METRO.m.ent = [0, 1].map(v => {
    const g = new MetroB(12000),
      gl = new MetroB(3000);
    metroEntrance(g, gl, v, false);
    return [mesh(g.geo(entLamps(v)), O), mesh(gl.geo(), G)];
  });
  /* what stands in the street: the same rooms fifty metres higher, with a roof; own colour and name each */ const geo = [0, 1].map(v => {
    const g = new MetroB(16000),
      gl = new MetroB(3000);
    metroEntrance(g, gl, v, true);
    return [g.geo(entLamps(v)), gl.geo()];
  });
  MSTN.forEach((S, i) => {
    const u = { uAcc: { value: new V3(...srgb(S.col)) }, uRow: { value: i }, uMA: { value: 1 } },
      m = metroMat('metro', {}, u),
      mg = metroMat('metroG', { transparent: true, depthWrite: false }, u, PANEX),
      q = [mesh(geo[S.ent][0], m, false), mesh(geo[S.ent][1], mg, false)];
    for (const e of q) {
      e.matrix.makeRotationY(S.yaw).setPosition(S.x, MY.up, S.z);
      e.matrixWorldNeedsUpdate = true;
    }
    q[1].castShadow = false;
    METRO.top.push(q);
  });
  const inst = (g, m, n, ug = true) => {
      const q = new THREE.InstancedMesh(g, m, n);
      q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      q.frustumCulled = false;
      q.layers.set(ug ? LAYER_UG : LAYER_NOREF);
      q.count = 0;
      q.visible = false;
      if (m.transparent) q.renderOrder = 42;
      scene.add(q);
      return q;
    },
    M = METRO.m,
    sg = stepGeo(),
    lg = leafGeo();
  M.step = inst(sg, O, 180);
  M.stepT = inst(sg, METRO.top[0][0].material, 60, false);
  M.leaf = inst(lg[0], O, 64);
  M.pane = inst(lg[1], G, 64);
  M.flap = inst(flapGeo(), O, 16);
  M.tube = inst(tunnelPiece(), O, 56);
  /* the trains */ const x = {
      vp: 'attribute vec4 aMv,iTr,iTs; uniform float uTime; varying vec3 vTr;',
      vb: MRV,
      fp: 'varying vec3 vTr; uniform float uCabL;',
      ao: ' reflectedLight.directDiffuse*=1.-vTr.y; reflectedLight.indirectDiffuse*=.42;',
    },
    U = { uAtl: MTX.atl, uLed: MTX.led, uCabL: { value: 0.92 } };
  MAT.mtrain = railMat(
    'mtrain',
    {},
    Object.assign({ u: U, emis: ' totalEmissiveRadiance+=diffuseColor.rgb*vTr.x*uCabL+vCol.rgb*vTr.z*26.;' }, x),
  );
  MAT.mtrainP = railMat(
    'mtrainP',
    { transparent: true, depthWrite: false },
    Object.assign(
      {
        u: U,
        map: 'diffuseColor.rgb=vec3(.016,.024,.026);',
        emis: '',
        norm: ' diffuseColor.a=mix(.26,.90,pow(max(1.-abs(dot(normalize(vViewPosition),normal)),0.),3.5));',
      },
      x,
    ),
  );
  const mk = q => {
      const g = new TrainB(12000),
        gl = new TrainB(900);
      metroShell(g, gl, q);
      return [g.geo(), gl.geo()];
    },
    A = mk(0),
    B = mk(1),
    car = (g, m, n) => {
      const q = inst(g, m, n),
        a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4),
        b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      a.setUsage(THREE.DynamicDrawUsage);
      b.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('iTr', a);
      g.setAttribute('iTs', b);
      q.userData = { a, b, n: 0, max: n };
      if (m.transparent) q.renderOrder = 40;
      return q;
    };
  M.car = car(A[0], MAT.mtrain, 6);
  M.carP = car(A[1], MAT.mtrainP, 6);
  M.far = car(B[0], MAT.mtrain, 12);
  METRO.ready = true;
}
const _mm = new Float32Array(16),
  mPut = (I, x, y, z, yaw, sx = 1, sy = 1, sz = 1) => {
    if (I.count >= I.instanceMatrix.count) return;
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      m = _mm;
    m[0] = c * sx;
    m[1] = 0;
    m[2] = -s * sx;
    m[3] = 0;
    m[4] = 0;
    m[5] = sy;
    m[6] = 0;
    m[7] = 0;
    m[8] = s * sz;
    m[9] = 0;
    m[10] = c * sz;
    m[11] = 0;
    m[12] = x;
    m[13] = y;
    m[14] = z;
    m[15] = 1;
    I.instanceMatrix.array.set(m, I.count++ * 16);
  },
  mEnd = I => {
    I.visible = I.count > 0;
    if (I.count) {
      I.instanceMatrix.clearUpdateRanges();
      I.instanceMatrix.addUpdateRange(0, I.count * 16);
      I.instanceMatrix.needsUpdate = true;
    }
  };
/* the moving steps of one flight: keep left, down and up */
const ESCV = 0.5;
function drawSteps(I, S, B, up) {
  const T = 1.2 + B.D / TAN30 + 0.55,
    ph = TT.t * ESCV;
  for (const e of [-1, 1])
    for (let t = 0.72 + ((((ph * escDir(B, e)) % 0.4) + 0.4) % 0.4); t < T; t += 0.4) {
      const [X, Z] = bankPt(B, t, e * ESCX),
        [x, z] = mW(S, X, Z),
        yaw = S.yaw + (B.ax === 'z' ? (B.d > 0 ? 0 : PI) : B.d > 0 ? PI / 2 : -PI / 2);
      mPut(I, x, B.y + up + escY(t, B.D) + 0.006, z, yaw);
    }
}
/* which way the escalator at offset w runs: +1 down, -1 up */
const escDir = (B, w) => (w * B.d > 0 === (B.ax === 'z') ? 1 : -1);
