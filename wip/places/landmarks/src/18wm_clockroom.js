/* ============================================================
   18wm  THE ROOM BEHIND THE CLOCK, twenty-two metres over the old market: brick, four round windows of milky glass on which the hands throw their shadows, an iron
         clockwork as big as a bed, a pendulum, a weight on a rope, a ladder that comes up through the floor, and a coat that somebody never fetched.
         Outside: 09m_markettower.js. For missions, all on MCLOCK:
         open(1|0)   makes the room at once and keeps it | gives it back when nobody is near
         at('work'|'crank'|'glass'|'hatch'|'lens'|'bench'|'coat'|'door')  -> [x, y, z, yaw] on the map; 'door' is down in the arcade
         hands(hour) · swing(angle) · weight(0 at the floor .. 1 wound up) · crank(angle) · wheels(turns of the great wheel) · light(0..1) · lamp(0..1)
         run(1|0)    the clock goes by itself: hands by the hour of the day, pendulum, wheels, weight. door = 1 lets the player climb up on his own
   ============================================================ */
const MCR = {
  r: null,
  job: null,
  want: 0,
  sol: [],
  esc: 0,
  tgt: 0,
  side: 0,
  turn: 0,
  sw: 0,
  wt: 0,
  cr: 0,
  lamp: 1,
  go: 0,
  dry: 0,
  inn: false,
};
/* places in the room: x to the left of somebody who looks out at the street, z = 0 the street wall, minus = into the room; the last number is where one looks (0 = at the street) */
MCR.AT = {
  work: [0.05, 0, -1.55, PI],
  crank: [-1.58, 0, -2.72, PI / 2],
  glass: [0.35, 0, -0.55, 0],
  hatch: [1.85, 0, -3.75, -0.5],
  lens: [2.05, 1.55, -0.75, -2.6],
  bench: [-1.75, 0, -1.05, -2.3],
  coat: [2.05, 0, -1.6, PI / 2],
  door: [-0.5, -22.2, 3.0, PI],
};
MCLOCK.at = k => {
  const q = MCR.AT[k];
  if (!q) return null;
  const p = MCLOCK.p(q[0], MCLOCK.floor + q[1], q[2] + MCLOCK.inn);
  if (k === 'door') p[1] = CURB;
  return [p[0], p[1], p[2], wrapA(MCLOCK.yaw + q[3])];
};
/* the arbors: height, depth; the wheels: [arbor, x, radius, teeth, which way and how fast it turns with the great wheel] */
const MCA = { a: [1.16, -2.8], b: [1.5, -2.62], c: [1.74, -2.86], f: [1.7, -2.6], p: [1.95, -3.3], px: 0.34 },
  MCG = [
    ['a', 0.04, 0.33, 72, 1],
    ['b', 0.2, 0.2, 48, -7.2],
    ['c', 0.34, 0.125, 30, 43.2],
    ['a', 0.6, 0.29, 64, 1],
    ['f', 0.47, 0.13, 36, -9],
  ];
/* a wheel of iron or brass: teeth, rim, six spokes. In the frame of f.g, axis along x */
function mcWheel(g, x, y, z, R, n, w, brass, sharp) {
  g.push();
  g.sub(x, y, z, PI / 2);
  brass ? g.mat(K.brass, 0xc8a45a, 0.32, 0.9) : g.mat(K.metal, 0x3a3d3c, 0.45, 0.75);
  const O = [],
    d = TAU / n,
    h = Math.min(0.028, R * 0.12),
    H = [];
  for (let i = 0; i < n; i++) {
    const a = i * d;
    O.push([Math.cos(a) * (R - h), Math.sin(a) * (R - h)]);
    if (sharp) O.push([Math.cos(a + d * 0.75) * R, Math.sin(a + d * 0.75) * R]);
    else
      O.push(
        [Math.cos(a + d * 0.3) * R, Math.sin(a + d * 0.3) * R],
        [Math.cos(a + d * 0.55) * R, Math.sin(a + d * 0.55) * R],
        [Math.cos(a + d * 0.85) * (R - h), Math.sin(a + d * 0.85) * (R - h)],
      );
  }
  if (R > 0.11)
    for (let k = 0; k < 6; k++) {
      const a0 = (k * TAU) / 6 + 0.16,
        a1 = ((k + 1) * TAU) / 6 - 0.16,
        r0 = R * 0.24,
        r1 = R - h - Math.max(0.022, R * 0.13),
        P = [];
      for (let i = 0; i <= 4; i++) {
        const a = lerp(a0, a1, i / 4);
        P.push([Math.cos(a) * r1, Math.sin(a) * r1]);
      }
      for (let i = 2; i >= 0; i--) {
        const a = lerp(a0 + 0.22, a1 - 0.22, i / 2);
        P.push([Math.cos(a) * r0, Math.sin(a) * r0]);
      }
      H.push(P.reverse());
    }
  g.extrude(O, H, -w / 2, w / 2, true);
  g.pop();
}
const mcRod = (g, a, b, r, s = 7) => g.tube([a, b], r, s);
/* a few engraved letters as strokes: x, y = lower left corner, h = their height */
const MCABC = {
  B: [
    [0, 0, 0, 1, 0.42, 1, 0.52, 0.88, 0.52, 0.62, 0.42, 0.52, 0, 0.52],
    [0.42, 0.52, 0.56, 0.4, 0.56, 0.12, 0.44, 0, 0, 0],
  ],
  O: [[0.14, 0, 0, 0.16, 0, 0.84, 0.14, 1, 0.44, 1, 0.58, 0.84, 0.58, 0.16, 0.44, 0, 0.14, 0]],
  M: [[0, 0, 0, 1, 0.3, 0.4, 0.6, 1, 0.6, 0]],
  A: [
    [0, 0, 0.3, 1, 0.6, 0],
    [0.12, 0.34, 0.48, 0.34],
  ],
  Y: [
    [0, 1, 0.3, 0.5, 0.6, 1],
    [0.3, 0.5, 0.3, 0],
  ],
  1: [[0.12, 0.8, 0.32, 1, 0.32, 0]],
  8: [
    [
      0.3, 0.54, 0.08, 0.68, 0.08, 0.9, 0.2, 1, 0.4, 1, 0.52, 0.9, 0.52, 0.68, 0.3, 0.54, 0.04, 0.36, 0.04, 0.1, 0.16, 0, 0.44, 0, 0.56,
      0.1, 0.56, 0.36, 0.3, 0.54,
    ],
  ],
  2: [[0.04, 0.8, 0.16, 1, 0.44, 1, 0.56, 0.84, 0.54, 0.62, 0.02, 0, 0.58, 0]],
  F: [
    [0, 0, 0, 1, 0.52, 1],
    [0, 0.52, 0.42, 0.52],
  ],
  I: [[0.28, 0, 0.28, 1]],
  R: [
    [0, 0, 0, 1, 0.42, 1, 0.54, 0.88, 0.54, 0.64, 0.42, 0.52, 0, 0.52],
    [0.3, 0.52, 0.56, 0],
  ],
  E: [
    [0.52, 0, 0, 0, 0, 1, 0.52, 1],
    [0, 0.52, 0.42, 0.52],
  ],
  C: [[0.58, 0.86, 0.44, 1, 0.14, 1, 0, 0.86, 0, 0.14, 0.14, 0, 0.44, 0, 0.58, 0.14]],
  D: [[0, 0, 0, 1, 0.38, 1, 0.58, 0.8, 0.58, 0.2, 0.38, 0, 0, 0]],
  G: [[0.58, 0.86, 0.44, 1, 0.14, 1, 0, 0.86, 0, 0.14, 0.14, 0, 0.44, 0, 0.58, 0.14, 0.58, 0.48, 0.34, 0.48]],
  H: [
    [0, 0, 0, 1],
    [0.58, 0, 0.58, 1],
    [0, 0.5, 0.58, 0.5],
  ],
  J: [[0.5, 1, 0.5, 0.16, 0.36, 0, 0.14, 0, 0, 0.16]],
  K: [
    [0, 0, 0, 1],
    [0.56, 1, 0, 0.42],
    [0.18, 0.6, 0.58, 0],
  ],
  L: [[0, 1, 0, 0, 0.52, 0]],
  N: [[0, 0, 0, 1, 0.58, 0, 0.58, 1]],
  P: [[0, 0, 0, 1, 0.42, 1, 0.56, 0.86, 0.56, 0.6, 0.42, 0.46, 0, 0.46]],
  S: [[0.56, 0.86, 0.42, 1, 0.14, 1, 0.02, 0.88, 0.02, 0.64, 0.14, 0.54, 0.44, 0.48, 0.56, 0.36, 0.56, 0.14, 0.42, 0, 0.14, 0, 0, 0.14]],
  T: [
    [0, 1, 0.6, 1],
    [0.3, 1, 0.3, 0],
  ],
  U: [[0, 1, 0, 0.16, 0.14, 0, 0.44, 0, 0.58, 0.16, 0.58, 1]],
  V: [[0, 1, 0.3, 0, 0.6, 1]],
  W: [[0, 1, 0.14, 0, 0.3, 0.62, 0.46, 0, 0.6, 1]],
  6: [[0.5, 0.95, 0.25, 1, 0.06, 0.7, 0.02, 0.3, 0.1, 0.06, 0.3, 0, 0.5, 0.08, 0.58, 0.3, 0.48, 0.5, 0.28, 0.56, 0.08, 0.44]],
};
function mcLetters(g, s, x, y, z, h) {
  const w = 0.05 * h;
  for (const c of s) {
    const L = MCABC[c === '9' ? 6 : c];
    if (L)
      for (const l of L)
        for (let i = 0; i + 3 < l.length; i += 2) {
          const q = c === '9' ? j => [x + (0.6 - l[j]) * h, y + (1 - l[j + 1]) * h] : j => [x + l[j] * h, y + l[j + 1] * h],
            a = q(i),
            b = q(i + 2),
            dx = b[0] - a[0],
            dy = b[1] - a[1],
            d = hyp(dx, dy),
            ux = (dx / d) * w,
            uy = (dy / d) * w;
          g.quad(
            [a[0] - ux + uy, a[1] - uy - ux, z],
            [b[0] + ux + uy, b[1] + uy - ux, z],
            [b[0] + ux - uy, b[1] + uy + ux, z],
            [a[0] - ux - uy, a[1] - uy + ux, z],
          );
        }
    x += h * (c === ' ' ? 0.42 : 0.74);
  }
}
function* mcThings(f, r) {
  const g = f.g,
    C = -MCLOCK.inn,
    H = r.h,
    R = f.R,
    ao = (x, y, z, nx, ny) => (ny < -0.5 ? 0.5 : 0.62 + 0.38 * Math.min(1, Math.max(0, y) / 0.5)),
    done = () => f.done(ao),
    part = (k, fn) => {
      done();
      const v0 = f.b.nv;
      fn();
      done();
      r.rg = r.rg || {};
      r.rg[k] = { a: v0, b: f.b.nv, p: f.b.p ? f.b.p.slice(v0 * 3, f.b.nv * 3) : null };
    },
    side = (k, fn) => {
      g.push();
      g.sub(0, 0, C, (k * PI) / 2 + PI);
      fn(k);
      g.pop();
    },
    iron = (c = 0x2f3a34, q = 0.5) => g.mat(K.paint, c, q, 0.35),
    steel = (q = 0.3) => g.mat(K.metal, 0xb9bdbf, q, 0.9),
    brass = () => g.mat(K.brass, 0xc8a45a, 0.3, 0.9),
    wood = (c = 0x7a5a3e, q = 0.7) => g.mat(K.timber, c, q);
  f.fr(0, 0, 0, 0);
  /* ---- four walls of brick with a deep round hole each, limewash up to the knee, an iron ring round the glass ---- */
  for (let k = 0; k < 4; k++) {
    side(k, () => {
      const D = MCLOCK.yd - MCLOCK.floor,
        holes = [ring(0, D, MCLOCK.r - 0.015, 40)],
        slit = k === 0 || k === 3;
      if (slit) holes.push(pointedArch(-2.66, -2.32, 23.2 - MCLOCK.floor, 25 - MCLOCK.floor, 25.5 - MCLOCK.floor, 3));
      g.mat(K.brick, [1, 0.97, 0.93], 0.85);
      g.extrude(rectPts(-2.8, 0, 2.8, H), holes, 0.06 - MCLOCK.zg, C, false);
      {
        const strip = (y0, y1, o, w) => {
          const P = [],
            n = 26;
          for (let i = 0; i <= n; i++) P.push([lerp(-2.8, 2.8, i / n), y0]);
          for (let i = n; i >= 0; i--) P.push([lerp(-2.8, 2.8, i / n), y1 + w * (R() - 0.5)]);
          g.extrude(P, [], C, C + o);
        };
        g.mat(K.plaster, [0.72, 0.76, 0.71], 0.85);
        strip(0.1, 0.77, 0.005, 0.006);
        g.mat(K.plaster, [0.4, 0.17, 0.12], 0.7);
        strip(0.77, 0.815, 0.006, 0.007);
        g.mat(K.plaster, [0.2, 0.17, 0.15], 0.8);
        strip(0, 0.11, 0.007, 0.018);
      }
      iron(0x33463c);
      {
        const o = [];
        for (let i = 0; i <= 32; i++) {
          const a = (i / 32) * TAU;
          o.push([Math.sin(a) * 1.93, D + Math.cos(a) * 1.93, C + 0.03]);
        }
        g.tube(o, 0.055, 6);
        for (let i = 0; i < 12; i++) {
          const a = ((i + 0.5) / 12) * TAU;
          g.ball(Math.sin(a) * 1.93, D + Math.cos(a) * 1.93, C + 0.085, 0.026, 0.026, 6, 3, null, -1);
        }
      }
      /* the works behind the hands: plate, three small wheels, the rod that brings the time from the middle of the room */ iron(0x2f3a34);
      g.push();
      g.sub(0, D, 0.07 - MCLOCK.zg, 0);
      g.extrude(ring(0, 0, 0.17, 18), [], 0, 0.03);
      brass();
      for (const [x, y, q] of [
        [0, 0, 0.1],
        [0.09, 0.08, 0.055],
        [-0.1, 0.06, 0.06],
      ])
        g.extrude(ring(x, y, q, 16), [], 0.035, 0.055);
      steel();
      g.extrude(ring(0, 0, 0.022, 8), [], 0.055, 0.1);
      g.pop();
      mcRod(g, [0, D, -0.13], [0, D, C - 0.72], 0.015, 6);
      iron();
      g.box(-1.9, D - 0.018, C - 0.05, 1.9, D + 0.018, C - 0.02);
      g.box(-0.05, D - 0.05, C - 0.07, 0.05, D + 0.05, C);
    });
    yield;
  }
  done();
  yield;
  /* ---- floor of planks with a hatch in it, the ladder, the dark below; beams and boards above with a way for the sound of the bell ---- */
  {
    const hx0 = 1.45,
      hx1 = 2.42,
      hz0 = -5.194,
      hz1 = -4.4;
    for (let i = 0; i < 28; i++) {
      const z1 = -i * 0.2,
        z0 = z1 - 0.194,
        k = 0.82 + 0.26 * R();
      wood([0.44 * k, 0.33 * k, 0.23 * k], 0.75);
      const q = (a, b) => g.quad([a, 0, z1], [b, 0, z1], [b, 0, z0], [a, 0, z0]);
      if (z1 <= hz1 + 0.02 && z0 >= hz0 - 0.02) {
        q(-2.8, hx0);
        q(hx1, 2.8);
      } else if (R() < 0.5) q(-2.8, 2.8);
      else {
        const m = R.r(-1.6, 1.6);
        q(-2.8, m - 0.004);
        q(m + 0.004, 2.8);
      }
    }
    g.mat(K.plain, 0x0b0907, 0.9);
    g.quad([-2.8, -0.004, 0], [2.8, -0.004, 0], [2.8, -0.004, hz1], [-2.8, -0.004, hz1]);
    g.quad([-2.8, -0.004, hz1], [hx0, -0.004, hz1], [hx0, -0.004, -5.6], [-2.8, -0.004, -5.6]);
    g.quad([hx1, -0.004, hz1], [2.8, -0.004, hz1], [2.8, -0.004, -5.6], [hx1, -0.004, -5.6]);
    g.quad([hx0, -0.004, hz0], [hx1, -0.004, hz0], [hx1, -0.004, -5.6], [hx0, -0.004, -5.6]);
    wood(0x4a3828, 0.8);
    g.quad([hx0, -0.6, hz0], [hx1, -0.6, hz0], [hx1, 0, hz0], [hx0, 0, hz0]);
    g.quad([hx1, -0.6, hz0], [hx1, -0.6, hz1], [hx1, 0, hz1], [hx1, 0, hz0]);
    g.quad([hx0, -0.6, hz1], [hx0, -0.6, hz0], [hx0, 0, hz0], [hx0, 0, hz1]);
    g.quad([hx1, -0.6, hz1], [hx0, -0.6, hz1], [hx0, 0, hz1], [hx1, 0, hz1]);
    g.mat(K.plain, 0x070605, 0.95);
    g.quad([hx0, -0.6, hz1], [hx1, -0.6, hz1], [hx1, -0.6, hz0], [hx0, -0.6, hz0]);
    wood(0x6a4e34, 0.7);
    for (const [a, b, c, d] of [
      [hx0 - 0.07, hz0 - 0.07, hx1 + 0.07, hz0],
      [hx0 - 0.07, hz1, hx1 + 0.07, hz1 + 0.07],
      [hx0 - 0.07, hz0, hx0, hz1],
      [hx1, hz0, hx1 + 0.07, hz1],
    ])
      g.box(a, 0, b, c, 0.06, d, 'd');
    wood(0x9a7a52, 0.65);
    for (const x of [1.7, 2.16]) mcRod(g, [x, -0.6, -4.42], [x, 1.12, -4.86], 0.028, 6);
    for (let i = 0; i < 6; i++) {
      const u = (i + 0.4) / 6;
      mcRod(g, [1.7, lerp(-0.6, 1.12, u), lerp(-4.42, -4.86, u)], [2.16, lerp(-0.6, 1.12, u), lerp(-4.42, -4.86, u)], 0.017, 5);
    }
    /* the lid leans at the wall */ g.push();
    g.sub(2.78, 0.02, -4.78, PI / 2);
    for (let i = 0; i < 5; i++) {
      const k = 0.85 + 0.2 * R();
      wood([0.42 * k, 0.31 * k, 0.21 * k], 0.75);
      g.box(-0.47 + i * 0.19, 0, -0.09, -0.47 + i * 0.19 + 0.184, 0.94, -0.055);
    }
    iron(0x2c2a28);
    for (const y of [0.16, 0.74]) g.box(-0.45, y, -0.112, 0.46, y + 0.05, -0.09, 'f');
    g.pop();
    wood(0x4a3626, 0.75);
    for (const x of [-1.02, 1.02]) g.box(x - 0.11, H - 0.3, -5.6, x + 0.11, H - 0.02, 0, 't');
    for (let i = 0; i < 28; i++) {
      const z1 = -i * 0.2,
        z0 = z1 - 0.194,
        k = 0.7 + 0.3 * R();
      wood([0.3 * k, 0.23 * k, 0.17 * k], 0.8);
      const q = (a, b) => g.quad([a, H - 0.03, z0], [b, H - 0.03, z0], [b, H - 0.03, z1], [a, H - 0.03, z1]);
      if (z0 < C + 0.8 && z1 > C - 0.8) {
        q(-2.8, -0.8);
        q(0.8, 2.8);
      } else q(-2.8, 2.8);
    }
    g.mat(K.plain, 0x120f0c, 0.9);
    for (const [a, b, c, d] of [
      [-0.8, C + 0.8, 0.8, C + 0.8],
      [0.8, C + 0.8, 0.8, C - 0.8],
      [0.8, C - 0.8, -0.8, C - 0.8],
      [-0.8, C - 0.8, -0.8, C + 0.8],
    ])
      g.quad([a, H - 0.03, b], [a, H + 1.8, b], [c, H + 1.8, d], [c, H - 0.03, d]);
  }
  done();
  yield;
  /* ---- the bench the works stand on, two cast sides, rails, brass bushes ---- */
  wood(0x5a4230, 0.7);
  for (const z of [C - 0.38, C + 0.38]) {
    g.box(-1.15, 0.62, z - 0.08, 1.15, 0.8, z + 0.08);
    for (const x of [-0.98, 0.98]) g.box(x - 0.08, 0, z - 0.08, x + 0.08, 0.62, z + 0.08, 'td');
  }
  for (const x of [-0.98, 0.98]) g.box(x - 0.05, 0.16, C - 0.32, x + 0.05, 0.28, C + 0.32, 'fb');
  g.box(-0.92, 0.18, C - 0.42, 0.92, 0.28, C - 0.36);
  iron(0x4a6a58, 0.45);
  for (const x of [-0.8, 0.8]) {
    g.push();
    g.sub(x, 0.8, C, PI / 2);
    g.extrude(
      [
        [-0.44, 0],
        [0.44, 0],
        [0.4, 0.1],
        [0.23, 0.92],
        [0.13, 1.1],
        [-0.13, 1.1],
        [-0.23, 0.92],
        [-0.4, 0.1],
      ],
      [
        [
          [-0.28, 0.13],
          [0.28, 0.13],
          [0.14, 0.82],
          [0.0, 0.92],
          [-0.14, 0.82],
        ],
      ],
      -0.028,
      0.028,
      true,
    );
    g.pop();
  }
  for (const [y, z] of [
    [0.86, C - 0.36],
    [0.86, C + 0.36],
    [1.84, C - 0.08],
    [1.84, C + 0.08],
  ])
    g.box(-0.8, y - 0.03, z - 0.03, 0.8, y + 0.03, z + 0.03);
  brass();
  for (const k of ['a', 'b', 'c', 'f'])
    for (const x of [-0.84, 0.84]) {
      g.push();
      g.sub(x, MCA[k][0], MCA[k][1], PI / 2);
      g.extrude(ring(0, 0, 0.042, 12), [], -0.012, 0.012, true);
      g.pop();
    }
  steel();
  for (const [k, a, b, q] of [
    ['a', -0.98, 0.86, 0.024],
    ['b', -0.8, 0.8, 0.014],
    ['c', -0.8, 0.8, 0.011],
    ['f', 0.2, 0.8, 0.011],
  ])
    mcRod(g, [a, MCA[k][0], MCA[k][1]], [b, MCA[k][0], MCA[k][1]], q, 8);
  /* maker's plate and the little dial for setting the hands */ brass();
  g.box(-0.34, 1.0, C + 0.392, 0.1, 1.13, C + 0.398, 'b');
  g.mat(K.plain, 0x1c140c, 0.7);
  mcLetters(g, 'BOMBAY 1869', -0.305, 1.041, C + 0.3985, 0.049);
  g.push();
  g.sub(MCA.px, 1.52, C + 0.3, 0);
  g.extrude(ring(0, 0, 0.115, 20), [], 0, 0.012);
  g.mat(K.ceramic, 0xf2ead2, 0.3);
  g.extrude(ring(0, 0, 0.096, 20), [], 0.012, 0.016);
  g.mat(K.plain, 0x17130f, 0.5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      s = Math.sin(a),
      c = Math.cos(a);
    g.quad(
      [s * 0.074 - c * 0.003, c * 0.074 + s * 0.003, 0.018],
      [s * 0.074 + c * 0.003, c * 0.074 - s * 0.003, 0.018],
      [s * 0.09 + c * 0.003, c * 0.09 - s * 0.003, 0.018],
      [s * 0.09 - c * 0.003, c * 0.09 + s * 0.003, 0.018],
    );
  }
  g.pop();
  done();
  yield;
  /* drums with their ropes */ for (const [x0, x1, q] of [
    [-0.68, -0.06, 0.15],
    [0.64, 0.76, 0.1],
  ]) {
    const P = [
        [0.02, 0],
        [q + 0.03, 0],
        [q + 0.03, 0.02],
        [q, 0.022],
      ],
      L = x1 - x0;
    for (let i = 0, n = 2 * Math.round((L - 0.05) / 0.03); i <= n; i++) P.push([q + (i & 1 ? 0.015 : 0.001), 0.024 + (i / n) * (L - 0.05)]);
    P.push([q + 0.03, L - 0.02], [q + 0.03, L], [0.02, L]);
    g.push();
    g.mtx(new THREE.Matrix4().makeRotationZ(-PI / 2).setPosition(x0, MCA.a[0], MCA.a[1]));
    g.mat(K.rope, 0xcbb184, 0.8);
    g.lathe(0, 0, P, 18);
    g.mtx(null);
    g.pop();
  }
  done();
  yield;
  /* the wheels, each a part of its own */ MCG.forEach(([k, x, q, n, s], i) =>
    part('g' + i, () => {
      mcWheel(g, x, MCA[k][0], MCA[k][1], q, n, i === 2 ? 0.012 : 0.026, i !== 0 && i !== 3, i === 2);
      if (i === 1) mcWheel(g, 0.04, MCA.b[0], MCA.b[1], 0.062, 10, 0.05, false);
      if (i === 2) mcWheel(g, 0.2, MCA.c[0], MCA.c[1], 0.05, 8, 0.04, false);
      if (i === 4) {
        mcWheel(g, 0.6, MCA.f[0], MCA.f[1], 0.045, 8, 0.04, false);
        g.mat(K.metal, 0x3a4042, 0.5, 0.7);
        for (const e of [-1, 1]) {
          g.box(0.66, MCA.f[0] - 0.07, MCA.f[1] + e * 0.03 - 0.002, 0.76, MCA.f[0] + 0.07, MCA.f[1] + e * 0.03 + 0.002);
        }
        g.box(0.7, MCA.f[0] - 0.012, MCA.f[1] - 0.17, 0.72, MCA.f[0] + 0.012, MCA.f[1] + 0.17);
        g.box(0.64, MCA.f[0] - 0.09, MCA.f[1] + 0.15, 0.78, MCA.f[0] + 0.09, MCA.f[1] + 0.154);
        g.box(0.64, MCA.f[0] - 0.09, MCA.f[1] - 0.154, 0.78, MCA.f[0] + 0.09, MCA.f[1] - 0.15);
      }
    }),
  );
  yield;
  /* the pendulum: a rod of ash, a heavy lens of iron with a brass edge, and the anchor that lets the wheel go tooth by tooth */
  iron(0x4a6a58, 0.45);
  g.box(MCA.px - 0.05, 1.9, C - 0.52, MCA.px + 0.05, 2.0, C - 0.06);
  g.box(MCA.px - 0.09, 1.8, C - 0.1, MCA.px + 0.09, 1.9, C - 0.04);
  part('pend', () => {
    const [y, z] = MCA.p,
      x = MCA.px;
    steel(0.35);
    g.box(x - 0.012, y - 0.12, z - 0.001, x + 0.012, y + 0.01, z + 0.001);
    wood(0xb08a5a, 0.5);
    g.box(x - 0.018, y - 1.18, z - 0.009, x + 0.018, y - 0.1, z + 0.009);
    g.push();
    g.sub(x, y - 1.1, z, 0);
    g.mat(K.metal, 0x4a4d4e, 0.4, 0.8);
    const n = 20;
    for (const e of [-1, 1])
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU,
          p = (q, t, w) => [Math.sin(t) * q, Math.cos(t) * q, e * w];
        const Q = [p(0.15, a, 0.012), p(0.15, b, 0.012), p(0.085, b, 0.04), p(0.085, a, 0.04)];
        g.quad(...(e > 0 ? Q.reverse() : Q));
        const T = [p(0.085, a, 0.04), p(0.085, b, 0.04), p(0.001, b, 0.046), p(0.001, a, 0.046)];
        g.quad(...(e > 0 ? T.reverse() : T));
      }
    brass();
    g.extrude(ring(0, 0, 0.158, 24), [ring(0, 0, 0.148, 24)], -0.013, 0.013, true);
    steel();
    g.box(-0.007, -0.24, -0.007, 0.007, -0.14, 0.007);
    g.box(-0.03, -0.215, -0.02, 0.03, -0.195, 0.02);
    g.pop();
  });
  part('anch', () => {
    const [y, z] = MCA.c;
    g.push();
    g.sub(MCA.px, y + 0.17, z, PI / 2);
    steel(0.3);
    g.extrude(
      [
        [-0.105, -0.115],
        [-0.085, -0.125],
        [-0.075, -0.04],
        [0, -0.012],
        [0.075, -0.04],
        [0.085, -0.125],
        [0.105, -0.115],
        [0.1, -0.02],
        [0.02, 0.022],
        [-0.02, 0.022],
        [-0.1, -0.02],
      ],
      [],
      -0.01,
      0.01,
      true,
    );
    g.pop();
    steel();
    mcRod(g, [MCA.px, y + 0.17, z - 0.02], [MCA.px, y + 0.1, MCA.p[1] + 0.02], 0.008, 5);
  });
  yield;
  /* the rod of time: up from the works, four bevel wheels in a little cage, held by two irons from the beams */ steel();
  mcRod(g, [0, 1.86, C], [0, 2.72, C], 0.015, 7);
  iron();
  g.box(-0.11, 2.66, C - 0.11, 0.11, 2.69, C + 0.11);
  g.box(-0.11, 2.92, C - 0.11, 0.11, 2.95, C + 0.11);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) g.box(a * 0.1 - 0.01, 2.69, C + b * 0.1 - 0.01, a * 0.1 + 0.01, 2.92, C + b * 0.1 + 0.01, 'td');
  for (const a of [-1, 1]) mcRod(g, [a * 0.08, 2.95, C], [a * 1.02, H - 0.28, C], 0.012, 6);
  brass();
  g.lathe(
    0,
    C,
    [
      [0.02, 2.7],
      [0.07, 2.71],
      [0.035, 2.755],
      [0.01, 2.76],
    ],
    14,
  );
  for (let k = 0; k < 4; k++) {
    g.push();
    g.sub(0, 2.8, C, (k * PI) / 2);
    g.mtx(new THREE.Matrix4().makeRotationX(PI / 2));
    g.lathe(
      0,
      0,
      [
        [0.01, 0.03],
        [0.032, 0.034],
        [0.068, 0.085],
        [0.02, 0.092],
      ],
      14,
    );
    g.mtx(null);
    g.pop();
  }
  done();
  yield;
  /* ---- the weight: rope over two pulleys into the corner, five discs of iron on a rod between two boards ---- */
  g.mat(K.rope, 0xb89c70, 0.8);
  mcRod(g, [-0.36, MCA.a[0] + 0.14, C - 0.14], [-0.36, 5.56, C - 0.2], 0.012, 5);
  mcRod(g, [-0.36, 5.66, C - 0.2], [-2.3, 5.66, -4.92], 0.012, 5);
  iron(0x2c2f30);
  for (const [x, z, a] of [
    [-0.36, C - 0.2, 0.9],
    [-2.36, -4.95, 0.9],
  ]) {
    g.push();
    g.sub(x, 5.6, z, a);
    g.extrude(ring(0, 0, 0.085, 16), [], -0.02, 0.02, true);
    g.box(-0.02, -0.01, -0.035, 0.02, 0.24, -0.025);
    g.box(-0.02, -0.01, 0.025, 0.02, 0.24, 0.035);
    g.pop();
  }
  wood(0x5a4636, 0.75);
  g.box(-2.79, 0, -5.24, -2.72, 5.5, -4.66, 'l');
  g.box(-2.02, 0, -5.58, -1.95, 5.5, -5.1);
  part('rope', () => {
    g.mat(K.rope, 0xb89c70, 0.8);
    mcRod(g, [-2.38, 0, -5.02], [-2.38, 1, -5.02], 0.012, 5);
  });
  part('wght', () => {
    iron(0x26292a, 0.5);
    for (let i = 0; i < 6; i++)
      g.lathe(
        -2.38,
        -5.02,
        [
          [0.02, 0.02 + i * 0.115],
          [0.205, 0.02 + i * 0.115],
          [0.215, 0.035 + i * 0.115],
          [0.215, 0.115 + i * 0.115],
          [0.205, 0.13 + i * 0.115],
          [0.02, 0.13 + i * 0.115],
        ],
        18,
      );
    steel(0.4);
    mcRod(g, [-2.38, 0.7, -5.02], [-2.38, 0.96, -5.02], 0.016, 6);
    const q = [];
    for (let i = 0; i <= 8; i++) q.push([-2.38 + Math.sin((i / 8) * TAU) * 0.04, 1.0 - Math.cos((i / 8) * TAU) * 0.04, -5.02]);
    g.tube(q, 0.01, 4);
  });
  part('crank', () => {
    const [y, z] = MCA.a;
    steel(0.35);
    g.box(-1.03, y - 0.04, z - 0.04, -0.95, y + 0.04, z + 0.04);
    g.box(-1.03, y - 0.32, z - 0.018, -1.005, y + 0.02, z + 0.018);
    wood(0x8a5a34, 0.4);
    mcRod(g, [-1.03, y - 0.3, z], [-1.19, y - 0.3, z], 0.02, 8);
  });
  yield;
  /* ---- what people left here: bench with a vice and oil cans, a lantern, a coat and a cap on a nail, a calendar, a slate with strokes, a stool, cotton waste ---- */
  {
    wood(0x6a4c34, 0.65);
    g.box(-2.78, 0.7, -1.45, -2.18, 0.76, -0.1);
    for (const z of [-1.38, -0.17]) for (const x of [-2.72, -2.26]) g.box(x - 0.03, 0, z - 0.03, x + 0.03, 0.7, z + 0.03, 'td');
    g.box(-2.76, 0.22, -1.42, -2.22, 0.25, -0.12);
    iron(0x31424a, 0.5);
    g.box(-2.34, 0.76, -0.5, -2.18, 0.86, -0.38);
    g.box(-2.2, 0.82, -0.52, -2.12, 0.92, -0.36);
    steel();
    mcRod(g, [-2.34, 0.87, -0.44], [-1.98, 0.87, -0.44], 0.01, 6);
    for (const [x, z, h, c] of [
      [-2.6, -0.32, 0.16, 0x8a3a2a],
      [-2.48, -0.72, 0.12, 0x33463c],
      [-2.62, -1.1, 0.2, 0x8d8a7a],
    ]) {
      g.mat(K.paint, c, 0.45, 0.4);
      g.lathe(
        x,
        z,
        [
          [0.05, 0.76],
          [0.055, 0.77],
          [0.055, 0.76 + h * 0.6],
          [0.012, 0.76 + h],
          [0.006, 0.76 + h * 1.9],
        ],
        12,
      );
    }
    g.mat(K.cotton, [0.62, 0.58, 0.5], 0.95);
    for (let i = 0; i < 5; i++)
      g.ball(-2.4 + R.r(-0.08, 0.08), 0.78 + R.r(0, 0.03), -0.95 + R.r(-0.08, 0.08), 0.05, 0.035, 6, 3, null, -0.6);
    brass();
    g.box(-2.72, 0.765, -0.8, -2.5, 0.772, -0.77);
    steel(0.4);
    g.box(-2.66, 0.765, -1.32, -2.42, 0.775, -1.29);
    /* old lantern on the beam */ iron(0x2c2a28);
    mcRod(g, [-1.02, H - 0.3, -1.2], [-1.02, 4.62, -1.2], 0.006, 4);
    g.lathe(
      -1.02,
      -1.2,
      [
        [0.09, 4.2],
        [0.095, 4.24],
        [0.085, 4.25],
      ],
      12,
    );
    g.lathe(
      -1.02,
      -1.2,
      [
        [0.07, 4.5],
        [0.09, 4.52],
        [0.05, 4.58],
        [0.02, 4.63],
      ],
      12,
    );
    g.mat(K.ceramic, 0xf4ead0, 0.15);
    g.lathe(
      -1.02,
      -1.2,
      [
        [0.055, 4.25],
        [0.078, 4.36],
        [0.055, 4.49],
      ],
      12,
    );
    /* coat and cap */ wood(0x4a3626);
    g.box(2.74, 1.7, -1.95, 2.79, 1.78, -1.35, 'r');
    g.mat(K.cotton, [0.34, 0.33, 0.24], 0.9);
    GB.prototype.sheet.call(
      g,
      8,
      6,
      (u, v) => {
        const a = (u - 0.5) * 2,
          w = lerp(0.1, 0.27, Math.min(1, v * 2.2));
        return [
          2.72 - 0.1 * Math.cos(a * 1.35) * (0.55 + 0.6 * v) - 0.02 * Math.sin(u * 19 + v * 3),
          1.74 - v * 1.02,
          -1.8 + a * w,
          0.86 + 0.14 * Math.cos(u * 19),
        ];
      },
      (u, v) => [u * 0.7, v],
      { back: 1, cr: 0.4 },
    );
    g.mat(K.cotton, [0.33, 0.32, 0.23], 0.9);
    for (const e of [-1, 1])
      g.tube(
        [
          [2.7, 1.63, -1.8 + e * 0.13],
          [2.665, 1.52, -1.8 + e * 0.2],
          [2.655, 1.28, -1.8 + e * 0.235],
          [2.67, 1.03, -1.8 + e * 0.225],
        ],
        0.048,
        7,
      );
    g.tube(
      [
        [2.735, 1.7, -1.885],
        [2.665, 1.725, -1.86],
        [2.645, 1.7, -1.8],
        [2.665, 1.725, -1.74],
        [2.735, 1.7, -1.715],
      ],
      0.022,
      5,
    );
    g.mat(K.cotton, [0.3, 0.29, 0.21], 0.9);
    g.ball(2.66, 1.77, -1.48, 0.1, 0.07, 10, 4, null, -0.1);
    g.box(2.55, 1.755, -1.55, 2.63, 1.765, -1.41);
    /* a stool, a slate, a calendar of that year */ wood(0x7a5a3e);
    g.lathe(
      1.55,
      -0.62,
      [
        [0.17, 0.44],
        [0.18, 0.46],
        [0.18, 0.48],
        [0.01, 0.485],
      ],
      14,
    );
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      mcRod(
        g,
        [1.55 + Math.sin(a) * 0.1, 0.45, -0.62 + Math.cos(a) * 0.1],
        [1.55 + Math.sin(a) * 0.19, 0, -0.62 + Math.cos(a) * 0.19],
        0.016,
        5,
      );
    }
    side(1, () => {
      wood(0x5a4230);
      g.box(1.98, 1.3, C + 0.01, 2.52, 1.72, C + 0.03, 'b');
      g.mat(K.plain, 0x1c2122, 0.8);
      g.quad([2.01, 1.33, C + 0.031], [2.49, 1.33, C + 0.031], [2.49, 1.69, C + 0.031], [2.01, 1.69, C + 0.031]);
      g.mat(K.plain, 0xd8d6cc, 0.9);
      for (let r0 = 0; r0 < 3; r0++)
        for (let i = 0; i < 13; i++) {
          if (r0 === 2 && i > 5) continue;
          const x = 2.04 + i * 0.034,
            y = 1.62 - r0 * 0.11,
            s = i % 5 === 4 ? 0.1 : 0;
          if (s)
            g.quad(
              [x - 0.15, y + 0.004, C + 0.032],
              [x + 0.012, y + 0.066, C + 0.032],
              [x + 0.012, y + 0.073, C + 0.032],
              [x - 0.15, y + 0.011, C + 0.032],
            );
          else
            g.quad(
              [x, y, C + 0.032],
              [x + 0.005, y, C + 0.032],
              [x + 0.005 + R.r(-0.004, 0.004), y + 0.07, C + 0.032],
              [x + R.r(-0.004, 0.004), y + 0.07, C + 0.032],
            );
        }
    });
    side(2, () => {
      g.mat(K.print, 0xf2e2c0, 0.7);
      g.quad([-2.45, 1.35, C + 0.012], [-2.1, 1.35, C + 0.012], [-2.1, 1.85, C + 0.012], [-2.45, 1.85, C + 0.012]);
      g.mat(K.metal, 0x55585a, 0.5, 0.6);
      g.box(-2.285, 1.86, C, -2.265, 1.88, C + 0.03);
    });
  }
  done();
  yield;
  /* one bulb on its wire */ g.mat(K.cable, 0x17140f, 0.7);
  mcRod(g, [1.02, H - 0.3, -1.75], [1.02, 3.34, -1.75], 0.005, 4);
  brass();
  g.lathe(
    1.02,
    -1.75,
    [
      [0.016, 3.3],
      [0.018, 3.36],
      [0.004, 3.37],
    ],
    8,
  );
  part('glow', () => {
    g.mat(K.ceramic, 0xffdca0, 0.3, 0, 0.98);
    g.ball(1.02, 3.255, -1.75, 0.034, 0.045, 9, 6, null, -1);
  });
  g.mat(K.ceramic, 0xb8a888, 0.2);
  g.ball(1.02, 3.255, -1.75, 0.03, 0.04, 8, 5, null, -1);
  done();
  f.solid(-1.2, C - 0.5, 1.05, C + 0.42, 1.3);
  f.solid(-2.8, -1.48, -2.14, 0, 0.8);
  f.solid(-2.8, -5.6, -1.94, -4.62, 2);
  f.solid(1.4, -5.3, 2.48, -4.22, 0.9);
  f.solid(1.36, -0.82, 1.74, -0.43, 0.5);
}

/* ---------- the parts that move ---------- */
const mcSpin = (k, y0, z0, a) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  homeMove(MCR.r, k, (x, y, z) => {
    const u = y - y0,
      v = z - z0;
    return [x, y0 + u * c - v * s, z0 + u * s + v * c];
  });
};
MCLOCK.wheels = t => {
  MCR.turn = t;
  if (!MCR.r || !MCR.r.ready) return;
  MCG.forEach(([k, , , , s], i) => mcSpin('g' + i, MCA[k][0], MCA[k][1], t * s * TAU));
};
/* every time the pendulum passes the middle one half tooth goes by */
MCLOCK.swing = a => {
  const M = MCR;
  M.sw = a;
  const s = a > 0.004 ? 1 : a < -0.004 ? -1 : M.side;
  if (s !== M.side) {
    if (M.side) M.tgt++;
    M.side = s;
  }
  if (!M.r || !M.r.ready) return;
  const c = Math.cos(a),
    q = Math.sin(a),
    [y0] = MCA.p,
    x0 = MCA.px;
  homeMove(M.r, 'pend', (x, y, z) => {
    const u = x - x0,
      v = y - y0;
    return [x0 + u * c - v * q, y0 + u * q + v * c, z];
  });
  mcSpin('anch', MCA.c[0] + 0.17, MCA.c[1], clamp(a * 0.9, -0.1, 0.1));
};
MCLOCK.weight = k => {
  MCR.wt = k = clamp(k, 0, 1);
  if (!MCR.r || !MCR.r.ready) return;
  const y0 = lerp(0.03, 4.35, k);
  homeMove(MCR.r, 'wght', (x, y, z) => [x, y + y0, z]);
  homeMove(MCR.r, 'rope', (x, y, z) => [x, lerp(y0 + 1.03, 5.62, y), z]);
};
MCLOCK.crank = a => {
  MCR.cr = a;
  if (MCR.r && MCR.r.ready) mcSpin('crank', MCA.a[0], MCA.a[1], a);
};
MCLOCK.lamp = k => {
  MCR.lamp = k;
};
MCLOCK.run = on => {
  MCR.go = on ? 1 : 0;
};
MCLOCK.door = 0;
MCLOCK.state = () => ({ hour: MCLOCK.hour, weight: MCR.wt, run: MCR.go, lit: MCLOCK.lit, door: MCLOCK.door });

/* ---------- made when somebody comes, given back when he is gone ---------- */
const mcAll = () => {
  MCLOCK.wheels(MCR.turn);
  MCLOCK.swing(MCR.sw);
  MCLOCK.weight(MCR.wt);
  MCLOCK.crank(MCR.cr);
  MCR.glow = -1;
};
function* mcMake() {
  const r = MCR.r;
  r.solids.length = 0;
  r.rg = {};
  r.ready = 0;
  yield* r.mk ? homeBuild(r) : homeBuildPlain(r);
  for (const i of MCR.sol) SOLID.h[i] = -9;
  const y0 = MCLOCK.y + MCLOCK.floor;
  if (!MCR.sol.length)
    MCR.sol = r.solids.map(q => {
      const p = MCLOCK.p((q[0] + q[2]) / 2, 0, (q[1] + q[3]) / 2 + MCLOCK.inn);
      return bodySolid(p[0], p[2], (q[2] - q[0]) / 2, (q[3] - q[1]) / 2, MCLOCK.yaw, y0 + q[4], y0 - 0.3);
    });
  else
    MCR.sol.forEach((i, k) => {
      SOLID.h[i] = y0 + r.solids[k][4];
    });
  mcAll();
}
const mcDrop = () => {
  const r = MCR.r;
  if (!r || !r.ready) return;
  if (r.slot && r.slot.m) r.slot.m.visible = false;
  r.ready = 0;
  MCR.job = null;
  for (const i of MCR.sol) SOLID.h[i] = -9;
};
MCLOCK.open = k => {
  MCR.want = k ? 1 : 0;
  if (!k || !MCR.r) return 0;
  if (!MCR.r.ready) {
    MCR.job = MCR.job || mcMake();
    while (!MCR.job.next().done);
    MCR.job = null;
  }
  return 1;
};
const mcInside = (x, y, z) => {
  const M = MCLOCK,
    h = y - M.y - M.floor;
  if (h < -1 || h > 5) return false;
  const [a, b] = M.l(x, z);
  return Math.abs(a) < M.inn + 0.05 && Math.abs(b) < M.inn + 0.05;
};
HOOK.load.push(() => {
  const M = MCLOCK;
  if (!M.x) return;
  const [x, y, z] = M.p(0, M.floor, M.inn),
    r = (MCR.r = homeRoom({
      id: -91,
      x,
      y,
      z,
      yaw: M.yaw,
      w: M.inn * 2,
      d: M.inn * 2,
      h: 6,
      sd: 4110,
      rc: [[2.32, 1, 2.66, 3.2]],
      gal: [0, 1, 0],
      lamps: [
        [1.02, 3.2, -1.75, 0.03],
        [0, 0, 0, 0],
      ],
      gen: mcThings,
      lc: [1, 0.78, 0.48],
      li: 1.15,
      hor: 0.05,
      lampK: 1,
    }));
  addDeck(...(q => [q[0], q[2]])(M.p(0, 0, 0)), M.inn, M.inn, M.yaw, y);
  if (MAT.room && MAT.room.uniforms) {
    r.mat = homeMat(r.rc, r.gal);
    const s = typeof ownSlot === 'function' ? ownSlot(27000) : null;
    if (s) {
      s.m.material = r.mat;
      s.m.userData.lm = 'clock room';
      s.m.visible = false;
      r.mk = () => {
        s.b.reset();
        return s;
      };
    }
  }
});
if (typeof roomWhere === 'function') {
  const f = roomWhere;
  roomWhere = function () {
    if (WALK.now && WALK.now === MCR.r) WALK.now = null;
    f();
    if (!WALK.now && MCR.r && MCR.r.ready && mcInside(PL.x, PL.y, PL.z)) WALK.now = MCR.r;
  };
}
HOOK.draw.push(dt => {
  const M = MCLOCK,
    S = MCR,
    r = S.r;
  if (!r) return;
  const C = camera.position,
    d = hyp(C.x - M.x, C.z - M.z);
  /* the clock goes by itself */ if (S.go) {
    const h = typeof hourNow === 'function' ? hourNow() : 12;
    if (Math.abs(h - M.hour) > 0.004) M.hands(h);
  }
  if (M.u) M.u.uNt.value = clamp(TODCUR.lampK ?? 0, 0, 1);
  const near = (d < 60 && C.y > 13) || mcInside(PL.x, PL.y, PL.z);
  if (!r.ready && (near || S.want)) {
    S.job = S.job || mcMake();
    const t = performance.now();
    do {
      if (S.job.next().done) {
        S.job = null;
        break;
      }
    } while (performance.now() - t < 2);
  }
  if (r.ready && !near && !S.want && d > 110) mcDrop();
  if (!r.ready) return;
  S.inn = mcInside(C.x, C.y - 1, C.z);
  if (r.slot && r.slot.m) r.slot.m.visible = d < 26 && C.y > 12;
  if (typeof DRY !== 'undefined') {
    const on = S.inn || mcInside(PL.x, PL.y, PL.z) ? 1 : 0;
    if (on !== S.dry) {
      S.dry = on;
      DRY.a[6].set(r.x, r.z, r.c, r.s);
      DRY.b[6].set(M.inn + 0.1, M.inn * 2 + 0.1, r.y + 6, on);
    }
  }
  const U = r.mat && r.mat.uniforms;
  if (U && U.uFl) {
    const o = RM.u.uOut.value,
      k = S.lamp,
      F = U.uFl.value,
      L = U.uFc.value,
      D = M.yd - M.floor;
    if (M.u) M.u.uCity.value.copy(o);
    U.uIn.value = RM.u.uIn.value * k;
    U.uLk.value[0].setRGB(1, 1, 1);
    r.lampK = k > 0.4 ? 1 : 0;
    const w = lerp(2.1, 0.8, clamp(TODCUR.lampK ?? 0, 0, 1));
    [
      [-2.45, D, -2.8],
      [2.45, D, -2.8],
      [0, D, -5.25],
      [0, D, -0.35],
    ].forEach((q, i) => {
      F[i].set(q[0], q[1], q[2], w);
      L[i].setRGB(o.r, o.g, o.b);
    });
  }
  if (S.glow !== S.lamp) {
    S.glow = S.lamp;
    homeMove(r, 'glow', S.lamp > 0.3 ? (x, y, z) => [x, y, z] : (x, y, z) => [x, y - 90, z]);
  }
  if (S.go) {
    M.swing(0.105 * Math.sin((GU.uTime.value * TAU) / 2.2));
    const w = 0.06 + 0.94 * (1 - ((hourNow() + 16) % 24) / 24);
    if (Math.abs(w - S.wt) > 0.0015) M.weight(w);
  }
  /* the wheels follow the pendulum in little jumps */ if (S.esc !== S.tgt) {
    const g = S.tgt - S.esc;
    S.esc = Math.abs(g) < 0.02 ? S.tgt : S.esc + g * Math.min(1, dt * 22);
    M.wheels(S.esc / 60 / 43.2 + (S.base || 0));
  }
});
/* up and down by himself, once the story lets him */
ACT1.push(() => {
  const M = MCLOCK;
  if (PL.on || PL.dead || !M.door || !MCR.r) return;
  if (PL.y < 3) {
    const q = M.at('door');
    if (hyp(PL.x - q[0], PL.z - q[2]) < 1.8)
      return {
        txt: 'Climb up to the clock',
        fn: () => {
          M.open(1);
          const p = M.at('hatch');
          liftTo(p[0], p[2], p[1], p[3]);
          MCR.want = 0;
        },
      };
    return;
  }
  if (mcInside(PL.x, PL.y, PL.z)) {
    const p = M.at('hatch');
    if (hyp(PL.x - p[0], PL.z - p[2]) < 1.1)
      return {
        txt: 'Climb down to the market',
        fn: () => {
          const q = M.at('door');
          liftTo(q[0], q[2], q[1], q[3] + PI);
        },
      };
  }
});
HOOK.load.push(() => {
  if (typeof WORDS_ !== 'undefined')
    for (const l of [
      'Climb up to the clock|घड़ी तक ऊपर चढ़ें|घड्याळापर्यंत वर चढा',
      'Climb down to the market|नीचे बाज़ार में उतरें|खाली मार्केटमध्ये उतरा',
    ]) {
      const q = l.split('|');
      WORDS_[q[0]] = [q[1], q[2]];
    }
});
