/* ============================================================
   18wd  RATHOD MOTORS after the fire. RATHOD.set({ burnt: 0 | 1 | 2 }): 0 as always; 1 the morning after: soot, charred beams, the glass gone, the first shutter warped and stuck half way;
         2 cleaned, but the walls still black: a tarpaulin before the office, a door on two trestles for a desk. The ledger, the case board and his father's photograph stay where they are in all three.
         RATHOD.at('fire', i): 0 on the desk, 1 the beam over it, 2 on the bench, 3 the foot of the first shutter, 4 the tap in the yard where a bucket is filled
         RATHOD.blaze(0..1): what one sees of the fire from the lane: light behind the slots and the office window that flickers over road and people, smoke out of every gap, air that trembles. The flames themselves belong to the mission
         HAZE.at(x, y, z, metres, strength): hot air over anything that burns, call it every step
   ============================================================ */
/* where it burned: u, v, reach, how strongly */
const BURN = {
  at: [
    [7.4, -1.6, 2.2, 1],
    [8.75, -5.4, 1.9, 0.97],
  ],
  stuck: 0.46,
  c0: new Map(),
  n: -1,
};
const burnStep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/* soot at a point of the workshop, 0 to 1. Smoke hung under the ceiling: above its lower edge everything is black, below it nearly clean, and the edge sinks towards the fire. Over desk and bench a black V stands on wall, floor and things */
function sootAt(u, y, v) {
  const n = Math.sin(u * 2.3 + v * 1.7) * 0.5 + Math.sin(u * 5.1 - v * 4.3 + y * 2.1) * 0.3 + Math.sin(u * 11.7 + v * 9.1 - y * 6.3) * 0.2,
    far = hyp((u - 8) * 0.9, v + 3.2),
    y0 = 1.1 + 0.24 * far + 0.16 * n;
  let s = burnStep(y0 - 0.16, y0 + 0.4, y) * clamp(1.06 - 0.065 * far, 0.3, 0.98);
  for (const [a, b, r, k] of BURN.at) {
    const d = hyp(u - a, v - b);
    s = Math.max(s, k * (1 - burnStep(r * (0.44 + 0.17 * y), r * (0.8 + 0.24 * y), d + n * 0.22)));
  }
  return clamp(s, 0, 1);
}
/* and on the house: a black tongue out of the office window up over the gallery, smoke above the bays */
function sootFront(u, y, v) {
  if (v < -1) return 0;
  const n = Math.sin(u * 7.3 + y * 5.1) * Math.sin(y * 3.7 - u * 2.2),
    w = 1.35 + 0.3 * Math.max(0, y - 1.5),
    d = Math.abs(u - 7.4),
    a = (1 - burnStep(w - 0.4, w + 0.45, d + n * 0.22)) * burnStep(0.05, 1.25, y) * (1 - burnStep(5.0, 7.4, y)),
    b = burnStep(2.85, 3.5, y + n * 0.2) * (1 - burnStep(4.42, 4.9, y)) * Math.exp(-(((u - 5) / 4.6) ** 2)) * 0.85;
  return clamp(Math.max(a, b), 0, 1);
}
/* a beam that burned: thinner here, thicker there, ash on its upper side */
function charBeam(g, a, b, w, h, R) {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const P = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
      k = i > n - 3 ? 0.55 : R.r(0.74, 1.02),
      c = R.r(0.01, 0.026);
    g.mat(K.timber, [c, c * 0.92, c * 0.86], 0.95);
    beamAt(g, P(i / n), P((i + 1.02) / n), w * k, h * k);
    if (R() < 0.6) {
      const p = P((i + 0.5) / n),
        q = R.r(0.16, 0.3);
      g.mat(K.plain, [q, q * 0.97, q * 0.92], 1);
      g.bx(p[0], p[1] + (h * k) / 2 - 0.002, p[2], R.r(0.05, 0.16), 0.006, w * k * 0.7);
    }
  }
}
/* what is left of a pane: splinters that still sit in the putty */
function glassTeeth(g, u0, u1, y0, y1, z, R, n = 9) {
  const T = (a, b, c) => {
    g.quad(a, b, c, c);
    g.quad(b, a, c, c);
  };
  for (let i = 0; i < n; i++) {
    const e = (R() * 4) | 0,
      t = R.r(0.04, 0.9),
      w = R.r(0.03, 0.11),
      l = R.r(0.02, 0.06) + R() ** 3 * 0.16,
      k = R.r(0.7, 1.2);
    g.mat(K.plain, [0.17 * k, 0.235 * k, 0.215 * k], 0.03, 0.08);
    if (e < 2) {
      const x = lerp(u0, u1 - w, t),
        y = e ? y1 : y0,
        s = e ? -1 : 1;
      T([x, y, z], [x + w, y, z], [x + w * R.r(0.1, 0.9), y + s * Math.min(l, (y1 - y0) * 0.5), z]);
    } else {
      const y = lerp(y0, y1 - w, t),
        x = e === 2 ? u0 : u1,
        s = e === 2 ? 1 : -1;
      T([x, y, z], [x, y + w, z], [x + s * Math.min(l, (u1 - u0) * 0.4), y + w * R.r(0.1, 0.9), z]);
    }
  }
}

/* his chair stood in the middle of it. It still stands: two rungs gone from the back, a hole where the seat was */
function charChair(g) {
  const R = RNG(33),
    c = (k = 1) => {
      const q = R.r(0.012, 0.024) * k;
      g.mat(K.timber, [q, q * 0.94, q * 0.88], 0.95);
    },
    ash = () => {
      const q = R.r(0.2, 0.32);
      g.mat(K.plain, [q, q * 0.97, q * 0.93], 1);
    };
  for (const x of [-0.22, 0.22]) {
    c();
    g.tube(
      [
        [x, 0, 0.22],
        [x * 1.01, 0.34, 0.222],
        [x, 0.64, 0.22],
      ],
      0.019,
      7,
      0.013,
    );
    c();
    g.tube(
      [
        [x, 0, -0.24],
        [x, 0.45, -0.21],
        [x * 0.97, 0.8, -0.255],
        [x * 0.95, x < 0 ? 1.0 : 0.93, -0.285],
      ],
      0.02,
      7,
      0.01,
    );
    c();
    g.tube(
      [
        [x, 0.645, 0.24],
        [x, 0.66, 0],
        [x, 0.645, -0.24],
      ],
      0.02,
      7,
      0.012,
    );
  }
  /* what is left of the seat: the frame, and a rim of boards like teeth */ for (const [a, b] of [
    [
      [-0.235, 0.438, 0.215],
      [0.235, 0.438, 0.215],
    ],
    [
      [-0.235, 0.438, -0.205],
      [0.235, 0.438, -0.205],
    ],
    [
      [-0.22, 0.438, -0.2],
      [-0.22, 0.438, 0.215],
    ],
    [
      [0.22, 0.438, -0.2],
      [0.22, 0.438, 0.215],
    ],
  ]) {
    c();
    beamAt(g, a, b, 0.035, 0.032);
  }
  for (let i = 0; i < 9; i++) {
    const x = -0.205 + i * 0.0512,
      l = [0.13, 0.2, 0.09, 0.05, 0.04, 0.06, 0.1, 0.19, 0.16][i],
      m = [0.1, 0.05, 0.04, 0.03, 0.05, 0.03, 0.07, 0.09, 0.15][i];
    c(1.2);
    g.box(x - 0.022, 0.441, 0.2 - l, x + 0.022, 0.452, 0.2);
    c(1.2);
    g.box(x - 0.022, 0.441, -0.19, x + 0.022, 0.452, -0.19 + m);
    if (i % 2) {
      ash();
      g.box(x - 0.02, 0.452, 0.2 - l, x + 0.02, 0.4545, 0.2 - l + 0.02, 'd');
    }
  }
  /* the back: one rung whole, one hanging by one end */ c();
  g.tube(
    [
      [-0.212, 0.62, -0.245],
      [0, 0.63, -0.272],
      [0.212, 0.62, -0.245],
    ],
    0.011,
    6,
  );
  c();
  g.tube(
    [
      [-0.212, 0.78, -0.262],
      [-0.05, 0.74, -0.3],
      [0.08, 0.6, -0.315],
    ],
    0.011,
    6,
    0.006,
  );
  c();
  g.tube(
    [
      [-0.21, 0.985, -0.284],
      [-0.08, 0.995, -0.305],
      [0.03, 0.985, -0.31],
    ],
    0.019,
    6,
    0.008,
  );
  ash();
  for (let i = 0; i < 12; i++) {
    const a = R() * TAU,
      d = R() * 0.3;
    g.box(Math.cos(a) * d - 0.012, 0.004, Math.sin(a) * d - 0.008, Math.cos(a) * d + 0.012, 0.014, Math.sin(a) * d + 0.008, 'd');
  }
}
/* the tea glass on the bench, cracked by the heat */
function burstGlass(g) {
  const R = RNG(4);
  g.mat(K.plain, [0.3, 0.34, 0.32], 0.06, 0.05);
  g.lathe(
    0,
    0,
    [
      [0.001, 0.002],
      [0.026, 0.002],
      [0.029, 0.012],
      [0.03, 0.03],
    ],
    12,
    0.6,
    5.2,
  );
  for (let i = 0; i < 9; i++) {
    const a = R() * TAU,
      d = 0.03 + R() * 0.07,
      s = R.r(0.006, 0.018),
      x = Math.cos(a) * d,
      z = Math.sin(a) * d;
    g.quad([x - s, 0.003, z], [x, 0.0034, z + s * 0.8], [x + s, 0.003, z], [x, 0.0034, z - s * 0.5]);
  }
  g.mat(K.plain, [0.045, 0.022, 0.01], 0.2);
  g.disc(0.01, 0.0016, 0.01, 0.034, 12);
}
/* a board that hung in the smoke: its rim is black, one corner is eaten away. Everything in the middle can still be read */
function singe(g, x0, y0, x1, y1, z) {
  const R = RNG(58),
    n = 40;
  g.mat(K.plain, [0.012, 0.009, 0.007], 0.95);
  for (const [a, b, s] of [
    [
      [x0, y0],
      [x1, y0],
      [0, 1],
    ],
    [
      [x1, y1],
      [x0, y1],
      [0, -1],
    ],
    [
      [x0, y1],
      [x0, y0],
      [1, 0],
    ],
    [
      [x1, y0],
      [x1, y1],
      [-1, 0],
    ],
  ])
    for (let i = 0; i < n; i++) {
      const p = i / n,
        q = (i + 1) / n,
        w = t => {
          const x = lerp(a[0], b[0], t),
            y = lerp(a[1], b[1], t),
            c = hyp(x - x0, y - y0);
          return 0.012 + 0.016 * Math.abs(Math.sin(t * 23 + x * 5)) + 0.2 * Math.exp((-c * c) / 0.05) + R() * 0.008;
        },
        P = (t, k) => [lerp(a[0], b[0], t) + s[0] * k, lerp(a[1], b[1], t) + s[1] * k, z];
      g.quad(P(p, 0), P(q, 0), P(q, w(q)), P(p, w(p)));
    }
}
/* half of August is gone. What hangs there still has the ring on it: strips of different length, brown and curled where the fire stopped. Drawn in the frame of the wall, where the whole calendar hung */
function burntCalendar(g, pap) {
  const X = 0.98,
    Y = 1.62,
    W = 0.34,
    H = 0.53,
    n = 30,
    cut = i => {
      const t = i / (n - 1),
        a = t < 0.34 ? 0.47 - 0.1 * t : t < 0.46 ? lerp(0.436, 0.1, (t - 0.34) / 0.12) : 0.045 + 0.03 * Math.sin(t * 19);
      return clamp(a + 0.022 * Math.sin(i * 2.3) + 0.016 * Math.sin(i * 5.1), 0, 0.9);
    };
  for (let i = 0; i < n; i++) {
    const u0 = i / n,
      u1 = (i + 1) / n,
      b = cut(i),
      x0 = X - W / 2 + u0 * W,
      x1 = X - W / 2 + u1 * W,
      y = v => Y - H / 2 + v * H,
      Z = (v, u) => 0.004 + 0.055 * Math.max(0, 0.55 - v) ** 1.5 * (1 - u * 0.5) + 0.004 * Math.sin(u * 9),
      z = v => Z(v, u0),
      zr = v => Z(v, u1);
    pap();
    const m = lerp(b, 1, 0.4);
    g.face([x0, y(b), z(b)], [x1, y(b), zr(b)], [x1, y(m), zr(m)], [x0, y(m), z(m)], u0, b, u1, m);
    g.face([x0, y(m), z(m)], [x1, y(m), zr(m)], [x1, y(1), zr(1)], [x0, y(1), z(1)], u0, m, u1, 1);
    /* the burnt edge: black, then a brown breath over the paper */ const e = 0.02 + 0.012 * Math.sin(i * 3.7);
    g.mat(K.plain, [0.01, 0.008, 0.007], 0.95);
    g.quad(
      [x0, y(b) - 0.006, z(b) + 0.0022],
      [x1, y(b) - 0.006, z(b) + 0.0022],
      [x1, y(b) + e * 0.5, z(b) + 0.0016],
      [x0, y(b) + e * 0.5, z(b) + 0.0016],
    );
    g.mat(K.plain, [0.085, 0.042, 0.018], 0.9);
    g.quad(
      [x0, y(b) + e * 0.5, z(b) + 0.0012],
      [x1, y(b) + e * 0.5, z(b) + 0.0012],
      [x1, y(b) + e * 0.9, z(b) + 0.0009],
      [x0, y(b) + e * 0.9, z(b) + 0.0009],
    );
  }
}

/* ---------- inside: the room is built anew for each of the three states (its sign in 18w has the number in it) ---------- */
/* the desk of the second state: a door from the scrap yard on two trestles, as high as the old one */
function fireTable(f, at) {
  const g = f.g,
    B = (...a) => g.box(...a),
    R = RNG(21);
  at(7.35, 0, -1.75, 0);
  for (const s of [-1, 1]) {
    g.mat(K.timber, 0xa98458, 0.75);
    const x = s * 0.6;
    for (const t of [-1, 1]) {
      beamAt(g, [x - 0.16, 0, t * 0.3], [x - 0.02, 0.7, t * 0.24], 0.05, 0.035);
      beamAt(g, [x + 0.16, 0, t * 0.3], [x + 0.02, 0.7, t * 0.24], 0.05, 0.035);
      beamAt(g, [x - 0.125, 0.19, t * 0.285], [x + 0.125, 0.19, t * 0.285], 0.022, 0.06);
    }
    beamAt(g, [x, 0.695, -0.36], [x, 0.695, 0.36], 0.075, 0.055);
  }
  g.mat(
    K.timber,
    srgb(0x6f9488).map(v => v * 1.5),
    0.7,
  );
  B(-0.98, 0.722, -0.4, 0.98, 0.7625, 0.4);
  g.mat(
    K.timber,
    srgb(0x5f8478).map(v => v * 1.5),
    0.7,
  );
  /* its panels look down: the smooth side is up, with a patch of older paint and the hole of the lock */ for (const [a, b] of [
    [-0.86, -0.1],
    [0.1, 0.86],
  ])
    B(a, 0.714, -0.28, b, 0.722, 0.28, 't');
  g.mat(K.plain, 0x15120f, 0.9);
  g.disc(0.9, 0.7632, 0.05, 0.012, 10);
  g.mat(K.timber, [0.5, 0.36, 0.22], 0.85);
  for (let i = 0; i < 7; i++) {
    const x = R.r(-0.9, 0.8),
      z = R.r(-0.36, 0.3);
    B(x, 0.7625, z, x + R.r(0.03, 0.16), 0.7631, z + R.r(0.01, 0.05), 'd');
  }
  /* what was saved: the tin with the cash, a lantern, two pens in a glass */ g.mat(K.galv, [0.1, 0.15, 0.12], 0.7, 0.4);
  B(-0.7, 0.7625, 0.1, -0.44, 0.85, 0.28, 'd');
  g.mat(K.brass, 0x7a5c28, 0.5, 0.8);
  g.tube(
    [
      [-0.61, 0.85, 0.19],
      [-0.61, 0.875, 0.19],
      [-0.53, 0.875, 0.19],
      [-0.53, 0.85, 0.19],
    ],
    0.005,
    5,
  );
  g.mat(K.galv, 0x9a3a28, 0.45, 0.4);
  g.lathe(
    0.7,
    0.16,
    [
      [0.075, 0.7625],
      [0.08, 0.8],
      [0.05, 0.825],
      [0.045, 0.84],
    ],
    14,
  );
  g.lathe(
    0.7,
    0.16,
    [
      [0.042, 1.0],
      [0.055, 1.015],
      [0.02, 1.05],
      [0.001, 1.052],
    ],
    14,
  );
  g.mat(K.plain, 0xdfe6e0, 0.06);
  g.lathe(
    0.7,
    0.16,
    [
      [0.04, 0.84],
      [0.054, 0.9],
      [0.04, 0.99],
    ],
    14,
  );
  g.mat(K.galv, 0x9a3a28, 0.45, 0.4);
  for (const s of [-1, 1])
    g.tube(
      [
        [0.7 + s * 0.078, 0.8, 0.16],
        [0.7 + s * 0.085, 0.92, 0.16],
        [0.7 + s * 0.04, 1.04, 0.16],
      ],
      0.005,
      5,
    );
  g.tube(
    Array.from({ length: 9 }, (_, i) => {
      const a = (i / 8) * PI;
      return [0.7 + Math.cos(a) * 0.085, 0.93 + Math.sin(a) * 0.19, 0.16];
    }),
    0.003,
    4,
  );
  g.mat(K.plain, 0xbfd0d2, 0.06);
  g.lathe(
    0.3,
    0.26,
    [
      [0.028, 0.7625],
      [0.034, 0.85],
      [0.031, 0.85],
      [0.026, 0.77],
      [0.001, 0.77],
    ],
    12,
  );
  for (const [a, c] of [
    [0.4, 0x1c3c8a],
    [2.6, 0x23262a],
  ]) {
    g.mat(K.plastic, c, 0.4);
    g.tube(
      [
        [0.3 + Math.sin(a) * 0.01, 0.772, 0.26 + Math.cos(a) * 0.01],
        [0.3 + Math.sin(a) * 0.032, 0.915, 0.26 + Math.cos(a) * 0.032],
      ],
      0.0038,
      5,
    );
  }
  f.done();
  f.solid(-0.98, -0.42, 0.98, 0.42, 0.78);
}
function* fireRoom(f, r, b) {
  const g = f.g,
    R = RNG(77),
    at = (u, y, v, yaw = 0) => f.fr(u - RTR.u, y, v, yaw),
    H = RTR.h,
    B = (...a) => g.box(...a),
    [, r1] = RTH.rm;
  at(0, 0, 0);
  if (b === 1) {
    /* two beams came down at one end, a third lies across the bench */ charBeam(
      g,
      [5.75, H - 0.1, -3.0],
      [8.55, 2.45, -0.7],
      0.15,
      0.2,
      R,
    );
    charBeam(g, [6.9, H - 0.06, -4.3], [8.75, 2.72, -7.9], 0.14, 0.2, R);
    charBeam(g, [8.8, 1.02, -7.2], [8.28, 0.99, -4.75], 0.12, 0.15, R);
    charBeam(g, [8.72, 0.06, -3.28], [8.05, 2.02, -3.31], 0.1, 0.13, R);
    f.done();
    yield;
    /* water that ran out of the buckets, black and still, the floor round it dark and wet */ for (const [u, v, a, c] of [
      [7.0, -2.95, 0.5, 0.27],
      [6.1, -4.55, 0.72, 0.33],
      [7.75, -4.3, 0.42, 0.24],
      [5.05, -5.7, 0.46, 0.2],
      [6.75, -4.2, 0.22, 0.13],
    ]) {
      const n = 44,
        E = (k, i) => {
          const q = (i / n) * TAU,
            w =
              1 + 0.2 * Math.sin(q * 2 + u) + 0.13 * Math.sin(q * 3 + v * 2) + 0.07 * Math.sin(q * 7 + u * 3) + 0.04 * Math.sin(q * 13 + v);
          return [u + Math.cos(q) * a * w * k, v + Math.sin(q) * c * w * k];
        },
        disc = (k, y, col, ro) => {
          g.mat(K.plain, col, ro);
          const v0 = g.vert(u, y, v, 0, 1, 0, 0, 0);
          for (let i = 0; i < n; i++) {
            const [x, z] = E(k, i);
            g.vert(x, y, z, 0, 1, 0, x, z);
          }
          for (let i = 0; i < n; i++) g.tri(v0, v0 + 1 + ((i + 1) % n), v0 + 1 + i);
        };
      for (let q = 0; q < 4; q++)
        disc(1.34 - q * 0.1, 0.003 + q * 0.0004, [0.115 - q * 0.028, 0.108 - q * 0.026, 0.096 - q * 0.023], 0.5 - q * 0.11);
      disc(1, 0.0048, [0.013, 0.0128, 0.0125], 0.03);
    }
    f.done();
    yield;
    /* ash and charcoal where things stood, plaster that fell */ for (const [u, v, a, h] of [
      [8.45, -0.75, 0.42, 0.1],
      [6.55, -1.15, 0.36, 0.07],
      [7.9, -2.75, 0.4, 0.09],
      [8.35, -4.4, 0.32, 0.06],
      [8.2, -6.9, 0.3, 0.07],
    ]) {
      const c = R.r(0.02, 0.034);
      g.mat(K.plaster, [c, c * 0.97, c * 0.93], 1);
      gsheet(
        g,
        18,
        5,
        (t, w) => {
          const q = t * TAU,
            k = 1 + 0.18 * Math.sin(q * 3 + u) + 0.1 * Math.sin(q * 5 + v * 3),
            e = 1 - w;
          return [
            u + Math.sin(q) * a * k * w,
            0.003 + h * 0.62 * e * e * (1 + 0.25 * Math.sin(q * 4 + w * 5)),
            v + Math.cos(q) * a * k * w * 0.8,
            0.7 + 0.6 * Math.abs(Math.sin(q * 6 + w * 9)),
          ];
        },
        (t, w) => [t * 2, w],
        { wrap: true },
      );
      for (let i = 0; i < 34; i++) {
        const q = R() * TAU,
          d = Math.sqrt(R()) * a * 1.35,
          s = R.r(0.012, 0.045),
          k = R() < 0.3 ? R.r(0.3, 0.5) : R.r(0.012, 0.03);
        g.mat(R() < 0.5 ? K.timber : K.plaster, [k, k * 0.96, k * 0.9], 0.95);
        g.push();
        g.sub(u + Math.cos(q) * d, 0.004, v + Math.sin(q) * d * 0.8, R() * 3);
        B(-s, 0, -s * 0.5, s, s * 0.7, s * 0.5, 'd');
        g.pop();
      }
      f.done();
      yield;
    }
    /* the glass lies on both sides of the partition */ for (let i = 0; i < 60; i++) {
      const u = R.r(5.3, 8.6),
        v = R() < 0.5 ? -3.4 + R.r(-0.5, 0.5) : -0.35 - R() * R() * 1.1,
        s = R.r(0.012, 0.05),
        a = R() * 3;
      g.mat(K.plain, [0.3, 0.38, 0.37], 0.05, 0.1);
      const c = Math.cos(a) * s,
        d = Math.sin(a) * s;
      g.quad([u - c, 0.0055, v - d], [u + d, 0.006, v - c], [u + c * R.r(0.4, 1), 0.0058, v + d], [u - d * 0.6, 0.0055, v + c * 0.7]);
    }
    f.done();
    yield;
    /* the telephone has run over the edge of the desk like a candle */ g.mat(K.plastic, 0x0b0b0c, 0.55);
    g.lathe(
      7.91,
      -1.67,
      [
        [0.14, 0.7625],
        [0.13, 0.775],
        [0.085, 0.8],
        [0.045, 0.812],
        [0.001, 0.815],
      ],
      16,
      0,
      TAU,
      true,
      0.8,
    );
    g.tube(
      [
        [8.0, 0.772, -1.62],
        [8.14, 0.77, -1.6],
        [8.17, 0.7, -1.6],
        [8.165, 0.6, -1.61],
      ],
      0.022,
      6,
      0.008,
    );
    f.done();
  }
  /* where the certificate hung the wall kept its colour */ if (b) {
    at(r1, 0, -1.72, -PI / 2);
    const k = b === 1 ? 0.3 : 0.48;
    g.mat(K.plain, [k * 0.92, k * 0.9, k * 0.74], 0.9);
    g.quad([-0.735, 1.674, 0.0022], [-0.385, 1.674, 0.0022], [-0.385, 1.926, 0.0022], [-0.735, 1.926, 0.0022]);
    g.mat(K.metal, 0x3a3532, 0.6, 0.6);
    g.box(-0.563, 1.935, 0, -0.557, 1.941, 0.014);
    f.done();
    at(0, 0, 0);
  }
  if (b === 2) {
    /* swept, and the first white on the wall: a bucket of lime, a brush, new boards that wait */ for (let i = 0; i < 6; i++) {
      const k = R.r(0.9, 1.15);
      g.mat(K.timber, [0.62 * k, 0.46 * k, 0.29 * k], 0.8);
      beamAt(g, [8.55 + i * 0.012, 0.02, -8.05 + i * 0.115], [8.93, 2.9 + (i % 3) * 0.08, -8.05 + i * 0.115], 0.1, 0.028);
    }
    g.mat(K.galv, 0x9da09c, 0.5, 0.6);
    g.lathe(
      8.42,
      -3.86,
      [
        [0.12, 0],
        [0.155, 0.27],
        [0.165, 0.275],
        [0.15, 0.27],
        [0.118, 0.02],
        [0.001, 0.02],
      ],
      18,
    );
    g.mat(K.plaster, 0xf0ece0, 0.9);
    g.disc(8.42, 0.22, -3.86, 0.145, 16);
    g.mat(K.wood, 0x9a7a4c, 0.6);
    g.tube(
      [
        [8.4, 0.2, -3.84],
        [8.3, 0.52, -3.72],
      ],
      0.013,
      6,
    );
    g.mat(K.jute, 0xd8d2c2, 0.95);
    g.box(8.36, 0.14, -3.9, 8.45, 0.23, -3.8);
    f.done();
    yield;
    /* lime over soot: it needs three coats, this is the first */ for (let i = 0; i < 13; i++) {
      const x = -4.05 - i * 0.105,
        y0 = 0.25 + R.r(-0.05, 0.1),
        y1 = 1.9 + R.r(-0.35, 0.3) * (i > 8 ? 1.4 : 0.5) - (i > 9 ? 0.5 : 0),
        k = R.r(0.46, 0.62);
      g.mat(K.plaster, [k, k * 0.97, k * 0.9], 0.95);
      g.quad([r1 - 0.004, y0, x - 0.12], [r1 - 0.004, y0, x], [r1 - 0.004, y1, x], [r1 - 0.004, y1 - R.r(0, 0.1), x - 0.12]);
    }
    f.done();
  }
}
{
  const f = rathodRoom;
  rathodRoom = function* (F, r) {
    const b = RATHOD.st.burnt | 0;
    if (!b) {
      r.mark = null;
      yield* f(F, r);
      return;
    }
    let n = 0,
      own = 0;
    const go = () => {
      const Q = F.b;
      if (!Q || !Q.c || !Q.p) return;
      for (; n < Q.nv; n++) {
        if (own) continue;
        const u = Q.p[n * 3] + RTR.u,
          y = Q.p[n * 3 + 1],
          v = Q.p[n * 3 + 2];
        let s = sootAt(u, y, v) * (b === 1 ? 1 : y > 0.95 ? 0.74 : 0.16);
        /* soot does not stick to his white outlines: the board can still be read */ if (
          u > 8.9 &&
          y > 1.15 &&
          y < 2.47 &&
          v < -4.4 &&
          v > -8
        )
          s *= 0.66;
        const k = Math.sqrt(1 - 0.955 * s);
        for (let q = 0; q < 3; q++) Q.c[n * 4 + q] *= k;
        Q.s[n * 4 + 1] = Math.max(Q.s[n * 4 + 1], 235 * s);
        if (s > 0.3) Q.s[n * 4 + 2] *= 1 - s;
      }
    };
    /* what is already the colour of coal keeps it */ r.mark = o => {
      if (o) go();
      else {
        own = 1;
        go();
        own = 0;
      }
    };
    try {
      for (const q of f(F, r)) {
        go();
        yield q;
      }
      go();
    } finally {
      r.mark = null;
    }
    yield* fireRoom(F, r, b);
    yield;
  };
}

/* ---------- outside: teeth of glass and black wood in the first state, a tarpaulin in the second. Neither is built before it is needed ---------- */
function buildBurnt(n) {
  const T = RTH;
  if (!T.m.walls || T.m['burnt' + n]) return;
  if (n === 2) {
    burntTarp();
    return;
  }
  const R = RNG(9),
    wi = [6.2, 8.62],
    bays = [0, 1, 2].map(i => [lerp(wi[0], wi[1], i / 3) + 0.025, lerp(wi[0], wi[1], (i + 1) / 3) - 0.025]);
  let g = new GB(3000);
  for (const [a, b] of bays) {
    glassTeeth(g, a, b, 0.955, 1.62, -0.085, R, 8);
    glassTeeth(g, a, b, 1.655, 2.16, -0.085, R, 7);
  }
  glassTeeth(g, 5.2, 5.9, 0.9, 2.04, -0.095, R, 10);
  for (const [a, b] of [
    [5.12, 5.53],
    [5.57, 6.38],
    [6.42, 7.23],
    [7.27, 8.08],
  ])
    glassTeeth(g, a, b, 2.3, 3.02, -0.085, R, 5);
  charBeam(g, [6.35, 3.02, -0.16], [8.75, 2.35, -0.1], 0.1, 0.12, R);
  for (let i = 0; i < 34; i++) {
    const u = R.r(5.4, 8.9),
      v = 0.08 + R() * R() * 1.3,
      s = R.r(0.012, 0.05),
      a = R() * 3,
      c = Math.cos(a) * s,
      d = Math.sin(a) * s;
    if (i % 3) g.mat(K.plain, [0.3, 0.38, 0.37], 0.05, 0.1);
    else g.mat(K.timber, [0.02, 0.018, 0.017], 0.95);
    g.quad([u - c, 0.016, v - d], [u - d * 0.6, 0.016, v + c * 0.7], [u + c, 0.017, v + d], [u + d, 0.017, v - c]);
  }
  rthPut(g.geo(), MAT.kit, 'burnt1');
}
/* a tarpaulin over the whole office front, lashed to nails, with the wind in it */
function burntTarp() {
  const g = new GB(3000);
  g.mat(K.tarp, 0x2f5f86, 0.55);
  g.sheet(
    18,
    12,
    (u, v) => {
      const x = lerp(6.02, 8.8, u),
        e = Math.sin(u * PI) * Math.sin(v * PI);
      return [
        x + (v - 0.5) * 0.05,
        3.2 - v * 2.55 - Math.sin(u * PI) * 0.05 * (1 - v),
        0.07 + 0.13 * e + 0.022 * Math.sin(u * 21 + v * 5) * (1 - v * 0.4) + 0.015 * Math.sin(v * 17 + u * 7),
        0.82 + 0.22 * Math.sin(u * 21 + v * 5 + 1),
      ];
    },
    (u, v) => [u * 2.8, v * 2.55],
    { back: true },
  );
  g.mat(K.rope, 0xc8b48a, 0.8);
  for (const [a, b] of [
    [
      [6.02, 3.2, 0.08],
      [5.86, 3.34, 0.03],
    ],
    [
      [7.4, 3.16, 0.1],
      [7.42, 3.36, 0.03],
    ],
    [
      [8.8, 3.2, 0.08],
      [8.93, 3.36, 0.03],
    ],
    [
      [6.05, 0.66, 0.08],
      [5.95, 0.3, 0.05],
    ],
    [
      [8.77, 0.66, 0.08],
      [8.86, 0.34, 0.06],
    ],
  ])
    g.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.015, (a[2] + b[2]) / 2 + 0.01], b], 0.006, 5);
  g.mat(K.timber, [0.42, 0.31, 0.19], 0.8);
  g.box(5.98, 3.18, 0.02, 8.86, 3.24, 0.06, '');
  rthPut(g.geo(), MAT.kit, 'burnt2');
}
/* the points of the house get their colour again, or the soot */
function burnFront(b) {
  for (const k of ['walls', 'fine', 'shut0', 'shut1', 'frame']) {
    const m = RTH.m[k],
      g = m && m.geometry,
      C = g && g.attributes && g.attributes.aCol;
    if (!C) continue;
    if (!BURN.c0.has(k)) BURN.c0.set(k, C.array.slice());
    const o = BURN.c0.get(k),
      p = m.userData.y || g.attributes.position.array,
      s = k.startsWith('shut');
    C.array.set(o);
    if (b)
      for (let i = 0; i < o.length / 4; i++) {
        const q = sootFront(p[i * 3], p[i * 3 + 1], p[i * 3 + 2] + (s ? -0.165 : 0)) * (b === 1 ? 1 : 0.72);
        if (q > 0.01) {
          const e = Math.sqrt(1 - 0.95 * q);
          C.array[i * 4] = o[i * 4] * e;
          C.array[i * 4 + 1] = o[i * 4 + 1] * e;
          C.array[i * 4 + 2] = o[i * 4 + 2] * e;
        }
      }
    C.needsUpdate = true;
  }
}
/* the first shutter: heat bent it, now it hangs askew. x along the bay from its left end, k 0..1 how strongly */
const shutWarp = (x, y, z) => {
  const t = clamp((x - RTH.bays[0][0]) / 3.5, 0, 1),
    d = clamp((RTH.bh - y) / 1.7, 0, 1);
  return [
    x + 0.03 * Math.sin(y * 3.1) * d,
    y - (0.2 * t - 0.06 + 0.05 * Math.sin(t * 7.5)) * d,
    z + (0.1 * Math.sin(t * 5.6 + y * 1.9) + 0.05 * Math.sin(t * 13 - y * 4)) * d,
  ];
};
RATHOD.warp = i => (i === 0 && RATHOD.st.burnt === 1 ? shutWarp : null);
/* everything that hangs on that number, at once */
RATHOD.burn = function () {
  const b = RATHOD.st.burnt | 0,
    m = RTH.m,
    G = RG;
  if (b === 1) {
    const s = RATHOD.sh[0];
    s.w = BURN.stuck;
    if (!(RATHOD.near < 90)) s.k = s.w;
  } else if (BURN.n === 1) RATHOD.sh[0].w = 1;
  if (b) buildBurnt(b);
  for (const k of [1, 2]) if (m['burnt' + k]) m['burnt' + k].visible = b === k;
  if (m.glass) m.glass.visible = !b;
  if (BURN.n !== b) {
    if (m.walls && (b || BURN.n > 0)) burnFront(b);
    if (RTS.t && (b || BURN.n > 0)) {
      rthPaint(RATHOD.st.grow);
      RTS.t.needsUpdate = true;
    }
    G.kv = [-1, -1];
    G.need.now = 1;
    BURN.n = b;
  }
  /* the tarpaulin keeps the sun out of the office */ const U = G.r && G.r.mat && G.r.mat.uniforms,
    c = U && U.uRc && U.uRc.value[2];
  if (c) {
    if (!BURN.rc) BURN.rc = [c.x, c.y, c.z, c.w];
    if (b === 2) c.x = 9;
    else c.set(...BURN.rc);
  }
};
HOOK.load.push(() => {
  BURN.n = -1;
  RATHOD.burn();
});

/* ---------- while it burns: from the lane ---------- */
const BLAZE = { k: 0, w: 0, t: 0, f: 1 };
RATHOD.blaze = (k, now) => {
  if (k === undefined) return BLAZE.w;
  BLAZE.w = clamp(+k || 0, 0, 1);
  if (now) BLAZE.k = BLAZE.w;
  return BLAZE.w;
};
/* the lamps of the workshop's own light (18w) become two fires: one on the desk, one on the bench */
RATHOD.glow = U => {
  const B = BLAZE;
  if (B.k < 0.01 || !U.uFl) return;
  const F = U.uFl.value,
    C = U.uFc.value,
    t = B.t,
    g = 0.82 + 0.12 * Math.sin(t * 13.1 + 1) + 0.08 * Math.sin(t * 29.3);
  F[0].set(7.4 - RTR.u + 0.12 * Math.sin(t * 5.3), 1.25 + 0.15 * B.f, -1.75, 1.5 * B.k * B.f);
  C[0].setRGB(1, 0.43, 0.12);
  F[1].set(8.45 - RTR.u, 1.45, -5.5 + 0.15 * Math.sin(t * 4.1), 0.95 * B.k * B.k * g);
  C[1].setRGB(1, 0.38, 0.09);
};
HOOK.sim.push(dt => {
  const B = BLAZE;
  if (!B.w && !B.k) return;
  B.k = B.k < B.w ? Math.min(B.w, B.k + dt * 0.16) : Math.max(B.w, B.k - dt * 0.35);
  B.t += dt;
  const t = B.t;
  B.f = 0.8 + 0.12 * Math.sin(t * 9.1 + 1.3 * Math.sin(t * 2.3)) + 0.08 * Math.sin(t * 21.7) + 0.05 * Math.sin(t * 37.9);
  if (RATHOD.near > 240 || typeof BLZ === 'undefined') return;
  const k = B.k * B.f,
    a = rP(7.4, 1.75, 1.0),
    b = rP(2.75, 0.7, 0.85),
    up = Math.max(RATHOD.sh[0].k, RATHOD.sh[1].k);
  BLZ.light(1, a[0], a[1], a[2], 6.4 * k, 2.35 * k, 0.42 * k, 0.1);
  /* the slots of the shutters let less through than an open bay */ const c = k * (0.3 + 0.75 * up);
  BLZ.light(2, b[0], b[1], b[2], 6.4 * c, 2.3 * c, 0.4 * c, 0.13);
  /* smoke finds every gap: over the fanlight, over both shutters, under the eaves of the gallery */ const sm = (
    key,
    u,
    y,
    v,
    hw,
    q,
    size,
  ) => {
    if (q < 0.03) return;
    const p = rP(u, y, v);
    BLZ.fire('rathod ' + key, { x: p[0], y: p[1], z: p[2], yaw: RTH.yaw, hw, hl: 0.25, h: 0.1, ez: 0, k: 0, smoke: Math.min(1, q), size });
  };
  sm('office', 7.0, 2.85, 0.3, 1.7, B.k * 1.0, 0.72);
  sm('bay0', -1.25, 3.05, 0.28, 1.5, (B.k - 0.7) * 1.6, 0.5);
  sm('bay1', 2.75, 3.05, 0.28, 1.5, B.k * 0.6, 0.55);
  sm('eaves', 6.2, 6.9, 1.35, 2.4, B.k * B.k * 0.7, 0.8);
  HAZE.at(...rP(6.9, 3.1, 0.7), 2.6, 0.0022 * k);
});

/* ---------- hot air: the picture trembles a little round one place. Part of the last pass over the finished picture (05), costs one comparison while nothing burns ---------- */
const HAZE = {
  u: { value: new THREE.Vector4(0.5, 0.5, 0.2, 0) },
  q: null,
  k: 0,
  at(x, y, z, r, k) {
    if (!HAZE.q || HAZE.q.k < k) HAZE.q = { x, y, z, r, k };
  },
};
{
  const a = 'void main(){ vec2 uv=vUv; vec2 c=uv-.5;';
  if (FINAL.fs.includes(a))
    FINAL.fs = FINAL.fs.replace(
      a,
      `uniform vec4 uHz;
void main(){ vec2 uv=vUv; if(uHz.w>.00005){ float r=max(uHz.z,.02); vec2 q=(uv-uHz.xy)*vec2(uPx.x/max(uPx.y,1.),1.)/r; float m=exp(-dot(q,q)*1.7)*uHz.w,y=q.y; uv+=m*vec2(sin(y*17.-uT*7.3+1.9*sin(q.x*5.+uT*3.1))+.6*sin(y*39.-uT*13.7+q.x*6.),.5*sin(y*25.-uT*9.1+q.x*9.)); } vec2 c=uv-.5;`,
    );
  else console.warn('hot air: the last pass looks different');
}
HOOK.load.push(() => {
  const f = buildComposer;
  buildComposer = function (w, h) {
    f(w, h);
    finalPass.uniforms.uHz = HAZE.u;
    finalPass.material.uniforms = finalPass.uniforms;
  };
  if (finalPass) {
    finalPass.uniforms.uHz = HAZE.u;
    finalPass.material.uniforms = finalPass.uniforms;
    finalPass.material.needsUpdate = true;
  }
});
HOOK.draw.push(() => {
  const v = HAZE.u.value,
    q = HAZE.q;
  HAZE.q = null;
  if (!q) {
    v.w = v.w > 0.00006 ? v.w * 0.86 : 0;
    return;
  }
  _hz.set(q.x, q.y, q.z);
  const d = _hz.distanceTo(camera.position);
  _hz.project(camera);
  const n = Math.tan((camera.fov * PI) / 360) * 2 * Math.max(d, 0.5);
  if (_hz.z > 1 || d > 90) {
    v.w = 0;
    return;
  }
  v.set(_hz.x * 0.5 + 0.5, _hz.y * 0.5 + 0.5, clamp(q.r / n, 0.03, 1.2), q.k * clamp(1.4 - d / 60, 0.2, 1));
});
const _hz = new V3();

/* what he says to the things that are left */
{
  const say = (k, txt, id, ...l) => {
    const f = RACT[k];
    RACT[k] = () => (RATHOD.st.burnt ? { txt, fn: () => rOnce(id, ...l) } : f ? f() : null);
  };
  say('calendar', 'The calendar', 'cal1', 'Half of August is gone. The ring is still there.');
  say('board', 'The tool board', 'brd1', 'Soot does not stick to white paint. All the outlines are still there.');
  say('stool', 'His stool', 'stl1', 'The glass has burst. The last sip is gone too.');
  {
    const f = RACT.photo;
    RACT.photo = () => {
      const a = f();
      if (RATHOD.st.burnt && RG.diya) a.fn = () => rOnce('ph3', 'Black round the edges. He is still squinting.');
      return a;
    };
  }
  RSPOT.hischair = [7.98, -2.92, -PI / 2, 0.5];
  RACT.hischair = () =>
    RATHOD.st.burnt ? { txt: 'His chair', fn: () => rOnce('chr1', 'It still stands. Buy teak once, he used to say.') } : null;
}
HOOK.load.push(() => {
  if (typeof WORDS_ !== 'undefined')
    for (const l of FIREWORDS.split('\n')) {
      const [a, h, m] = l.split('|');
      if (h && m && !WORDS_[a]) WORDS_[a] = [h, m];
    }
});
const FIREWORDS = `Half of August is gone. The ring is still there.|आधा अगस्त जल गया। लाल घेरा अब भी है।|अर्धा ऑगस्ट जळून गेला. लाल वर्तुळ अजून आहे.
Soot does not stick to white paint. All the outlines are still there.|कालिख सफ़ेद रंग पर नहीं टिकती। सारे आकार अब भी हैं।|काजळी पांढऱ्या रंगावर टिकत नाही. सगळे आकार अजून आहेत.
The glass has burst. The last sip is gone too.|गिलास फट गया। आख़िरी घूँट भी गया।|ग्लास फुटला. शेवटचा घोटही गेला.
Black round the edges. He is still squinting.|किनारे काले पड़ गए। वे अब भी आँखें सिकोड़े हैं।|कडा काळ्या पडल्या. ते अजूनही डोळे बारीक करून बघतात.
His chair|उनकी कुर्सी|त्यांची खुर्ची
It still stands. Buy teak once, he used to say.|अब भी खड़ी है। वे कहते थे: सागवान एक ही बार ख़रीदो।|अजून उभी आहे. ते म्हणायचे: सागवान एकदाच घ्यायचं.`;
