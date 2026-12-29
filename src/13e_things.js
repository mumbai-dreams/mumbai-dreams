/* ============================================================
   13e  WHAT THE STREET CARRIES: tiffin crates, fish baskets, tea racks, brooms, hats, and the wares spread out beside a seller
   ============================================================ */
const lathe2 = (g, x, z, P, n) => {
  g.lathe(x, z, P, n);
  g.lathe(x, z, P.map(p => [Math.max(0.001, p[0] - 0.003), p[1]]).reverse(), n);
}; /* a thin shell seen from both sides */
/* woven basket with a rolled rim: r at the bottom, R at the top */
function basket(g, x, y, z, r, R, h, col = 0xffffff) {
  g.st('cane', col, 0.8);
  lathe2(
    g,
    x,
    z,
    [
      [0.001, y],
      [r, y],
      [lerp(r, R, 0.55), y + h * 0.5],
      [R, y + h],
    ],
    18,
  );
  g.st('bamboo', 0xc09050, 0.7);
  const P = ring3(R, g.dl ? 9 : 16, y + h).map(p => [p[0] + x, p[1], p[2] + z]);
  g.tube(P, 0.01, 5);
}
/* a loose heap: a dome with a rough crown */
function heap(g, x, y, z, r, h, seg = 14) {
  const P = [];
  for (let k = 0; k <= 4; k++) {
    const a = ((k / 4) * PI) / 2;
    P.push([Math.max(0.001, r * Math.cos(a)), y + h * Math.sin(a)]);
  }
  g.lathe(x, z, P, seg);
}
function suitcase(g, x, y, z, w, h, d, c, ch = 0) {
  g.st('leather', c, 0.55, 0, ch);
  g.rbox(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, 0.022);
  g.st('leather', 0x2a211a, 0.6);
  for (const s of [-0.27, 0.27])
    g.rbox(x + s * w - 0.018, y - 0.003, z - d / 2 - 0.004, x + s * w + 0.018, y + h + 0.003, z + d / 2 + 0.004, 0.003);
  g.st('steel', 0xc9b070, 0.3, 1);
  for (const s of [-0.27, 0.27])
    g.box(x + s * w - 0.014, y + h * 0.5 - 0.02, z + d / 2 + 0.004, x + s * w + 0.014, y + h * 0.5 + 0.02, z + d / 2 + 0.01, 'b');
  g.st('leather', 0x2a211a, 0.6);
  g.tube(
    [
      [x - 0.07, y + h * 0.5 - 0.0, z + d / 2 + 0.004],
      [x - 0.05, y + h * 0.5, z + d / 2 + 0.035],
      [x + 0.05, y + h * 0.5, z + d / 2 + 0.035],
      [x + 0.07, y + h * 0.5, z + d / 2 + 0.004],
    ],
    0.009,
    5,
  );
}
function sack(g, x, y, z, w, h, d, c = 0xffffff) {
  g.st('jute', c, 0.92);
  g.ell(
    [
      [y, w * 0.3, d * 0.3, z],
      [y + h * 0.06, w * 0.46, d * 0.46, z],
      [y + h * 0.35, w * 0.52, d * 0.54, z],
      [y + h * 0.72, w * 0.48, d * 0.47, z],
      [y + h * 0.88, w * 0.3, d * 0.28, z],
      [y + h * 0.94, w * 0.1, d * 0.1, z],
      [y + h, w * 0.17, d * 0.15, z],
    ],
    14,
    true,
    x,
  );
  g.tube(
    [
      [x - w * 0.1, y + h * 0.94, z],
      [x, y + h * 0.94, z + d * 0.1],
      [x + w * 0.1, y + h * 0.94, z],
      [x, y + h * 0.94, z - d * 0.1],
      [x - w * 0.1, y + h * 0.94, z],
    ],
    0.008,
    4,
  );
}
const chaiGlass = (g, x, y, z) => {
  g.st('glassy', 0xc07a3e, 0.12);
  g.lathe(
    x,
    z,
    [
      [0.001, y + 0.001],
      [0.021, y],
      [0.024, y + 0.058],
    ],
    9,
  );
  g.st('glassy', 0xdfe8ea, 0.08);
  g.lathe(
    x,
    z,
    [
      [0.024, y + 0.058],
      [0.027, y + 0.075],
      [0.025, y + 0.075],
      [0.023, y + 0.057],
    ],
    9,
  );
  g.st('plain', 0x9a5a2c, 0.3);
  g.disc(x, y + 0.057, z, 0.023, g.sg(9));
};
const kettle = (g, x, y, z, k = 1) => {
  g.st('steel', 0xc9cdd0, 0.28, 1);
  g.lathe(
    x,
    z,
    [
      [0.055 * k, y],
      [0.085 * k, y + 0.02 * k],
      [0.092 * k, y + 0.07 * k],
      [0.07 * k, y + 0.12 * k],
      [0.045 * k, y + 0.135 * k],
      [0.046 * k, y + 0.145 * k],
      [0.012 * k, y + 0.165 * k],
      [0.014 * k, y + 0.18 * k],
      [0.001, y + 0.184 * k],
    ],
    16,
  );
  g.tube(
    [
      [x, y + 0.055 * k, z + 0.085 * k],
      [x, y + 0.085 * k, z + 0.125 * k],
      [x, y + 0.135 * k, z + 0.145 * k],
    ],
    0.014 * k,
    6,
    0.008 * k,
  );
  g.tube(
    [
      [x, y + 0.13 * k, z - 0.062 * k],
      [x, y + 0.2 * k, z - 0.06 * k],
      [x, y + 0.235 * k, z],
      [x, y + 0.2 * k, z + 0.06 * k],
      [x, y + 0.13 * k, z + 0.062 * k],
    ],
    0.0055 * k,
    5,
  );
  g.st('wood', 0x2b1c12, 0.5);
  g.tube(
    [
      [x, y + 0.229 * k, z - 0.03 * k],
      [x, y + 0.238 * k, z],
      [x, y + 0.229 * k, z + 0.03 * k],
    ],
    0.01 * k,
    6,
  );
};
/* a ring of four corners keeps them all when seen from afar: with every second one gone it folded onto itself and its points were no numbers */
{
  const f = PGB.prototype.tube;
  PGB.prototype.tube = function (p, r, seg = 5, r1) {
    const n = p.length - 1,
      a = p[0],
      b = p[n];
    return this.dl > 1 && n === 4 && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-5
      ? GB.prototype.tube.call(this, p, r, 3, r1)
      : f.call(this, p, r, seg, r1);
  };
}
{
  const base = defineThings;
  defineThings = function () {
    base();
    /* a phone that is read: top edge away from the body, screen up towards the face */
    thing('phoneT', RGRIP, 26, g => {
      g.tilt(0.72, -0.42, 0, 0.012, 0.05, 0.02);
      g.st('glassy', 0x101214, 0.12);
      g.rbox(-0.037, -0.075, -0.004, 0.037, 0.075, 0.004, 0.003);
      g.st('glassy', 0x9fc4e8, 0.1);
      g.box(-0.034, -0.07, -0.0046, 0.034, 0.07, -0.0042, 'f');
      g.flat();
    });
    /* ---- loads on the head ---- */
    const padRing = g => {
      g.st('gamcha', 0xffffff, 0.9, 0, 2);
      g.tube(ring3(0.075, 14, 0.012), 0.024, 7);
    };
    thing('crate', ONHEAD, 0, g => {
      padRing(g);
      g.st('wood', 0xe6cfa4, 0.7);
      g.rbox(-0.235, 0.035, -0.8, 0.235, 0.055, 0.8, 0.004);
      for (const s of [-1, 1]) g.rbox(s * 0.235 - 0.01, 0.035, -0.82, s * 0.235 + 0.01, 0.135, 0.82, 0.003);
      for (const s of [-1, 1]) g.rbox(-0.235, 0.035, s * 0.81 - 0.01, 0.235, 0.135, s * 0.81 + 0.01, 0.003);
      const C = [0xd8dbde, 0xcfd3d6, 0xe0dcc8, 0xb9c4cc];
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 11; j++) {
          if (g.dl > 1 && (i + j) & 1) continue;
          const h = hash(i * 31 + j * 7);
          tiffin(g, -0.15 + i * 0.15, 0.056, -0.72 + j * 0.144, 0.98 + 0.1 * h, h < 0.75 ? 2 : 3, C[Math.floor(h * 4)]);
        }
      if (!g.dl) {
        g.st('paint', 0xb3261e, 0.6);
        for (let q = 0; q < 14; q++) {
          const h = hash(q * 13);
          g.disc(-0.15 + (q % 3) * 0.15, 0.056 + 0.14, -0.72 + Math.floor(h * 11) * 0.144, 0.01, 6);
        }
      }
    });
    thing('cases', ONHEAD, 0, g => {
      padRing(g);
      suitcase(g, 0, 0.035, 0, 0.68, 0.2, 0.44, 0xffffff, 1);
      g.push();
      g.at(0, 0, 0, 0.12);
      suitcase(g, 0.02, 0.24, 0.01, 0.56, 0.17, 0.38, 0x3a4a5e);
      g.pop();
    });
    thing('fishb', ONHEAD, 0, g => {
      padRing(g);
      basket(g, 0, 0.03, 0, 0.2, 0.295, 0.125, 0xe8c890);
      g.st('fish', 0xffffff, 0.22);
      heap(g, 0, 0.125, 0, 0.275, 0.085, 18);
      if (g.dl < 2)
        for (let i = 0; i < 9; i++) {
          const a = i * 2.1,
            r = 0.07 + 0.018 * i;
          g.tilt(PI / 2 - 0.12, a * 1.7, 0, Math.sin(a) * r, 0.212 - r * 0.16, Math.cos(a) * r);
          g.st('fish', 0xeef4f6, 0.2);
          g.ell(
            [
              [-0.1, 0.004, 0.004, 0],
              [-0.05, 0.02, 0.011, 0],
              [0.01, 0.024, 0.013, 0],
              [0.07, 0.01, 0.005, 0],
              [0.1, 0.022, 0.003, 0],
            ],
            7,
          );
          g.flat();
        }
    });
    thing('pan', ONHEAD, 0, g => {
      padRing(g);
      g.st('steel', 0x6a6c6c, 0.6, 1);
      lathe2(
        g,
        0,
        0,
        [
          [0.001, 0.03],
          [0.09, 0.034],
          [0.17, 0.065],
          [0.235, 0.125],
          [0.245, 0.128],
        ],
        20,
      );
      g.st('rubble', 0xffffff, 0.95);
      heap(g, 0, 0.1, 0, 0.215, 0.085, 16);
    });
    thing('bundle', ONHEAD, 0, g => {
      padRing(g);
      g.st('cotton', 0xffffff, 0.9, 0, 1);
      g.ell(
        [
          [0.03, 0.13, 0.12, 0],
          [0.07, 0.25, 0.23, 0],
          [0.17, 0.31, 0.28, 0.01],
          [0.28, 0.27, 0.25, 0],
          [0.36, 0.15, 0.14, 0],
          [0.385, 0.05, 0.05, 0],
          [0.42, 0.09, 0.08, 0],
          [0.45, 0.03, 0.03, 0],
        ],
        18,
      );
      g.st('cotton', 0xc9c2b0, 0.9, 0, 2);
      for (const s of [-1, 1])
        (g.tilt(0, 0, s * 0.9, s * 0.03, 0.4, 0),
          g.ell(
            [
              [0, 0.015, 0.02, 0],
              [0.06, 0.045, 0.03, 0],
              [0.12, 0.012, 0.01, 0],
            ],
            7,
          ),
          g.flat());
    });
    thing('matka', ONHEAD, 0, g => {
      padRing(g);
      g.st('steel', 0xd4d7da, 0.22, 1);
      g.lathe(
        0,
        0,
        [
          [0.06, 0.03],
          [0.13, 0.06],
          [0.165, 0.13],
          [0.15, 0.2],
          [0.085, 0.245],
          [0.07, 0.265],
          [0.098, 0.285],
          [0.094, 0.29],
          [0.066, 0.268],
        ],
        20,
      );
    });
    thing('veg', ONHEAD, 0, g => {
      padRing(g);
      basket(g, 0, 0.03, 0, 0.19, 0.285, 0.14, 0xe0bc80);
      const c = [0x4f8a34, 0x6fa04a, 0xc23a26, 0xe2902c, 0x7fae52, 0x5a2f5e];
      for (let i = 0; i < (g.dl > 1 ? 9 : 26); i++) {
        const a = i * 2.4,
          r = 0.235 * Math.sqrt((i + 0.5) / 26);
        g.st('coconut', c[(i * 5) % 6], 0.5);
        g.dome(Math.sin(a) * r, 0.125, Math.cos(a) * r, 0.052, 0.075 + 0.05 * (1 - r / 0.24), 8, 4);
      }
    });
    /* ---- in the hand ---- */
    thing('case', RGRIP, 50, g => {
      suitcase(g, 0, -0.5, -0.0, 0.001, 0.001, 0.001, 0xffffff, 1);
      g.push();
      g.at(0, 0, 0, PI / 2);
      suitcase(g, 0, -0.52, 0, 0.52, 0.4, 0.2, 0xffffff, 1);
      g.pop();
      g.st('leather', 0x2a211a, 0.6);
      g.tube(
        [
          [0, -0.12, -0.08],
          [0, -0.01, -0.05],
          [0, -0.01, 0.05],
          [0, -0.12, 0.08],
        ],
        0.01,
        6,
      );
    });
    thing('sackL', LGRIP, 45, g => sack(g, 0, -0.5, 0, 0.3, 0.52, 0.26));
    thing('tins', RGRIP, 45, g => {
      for (const [x, z, k] of [
        [0, -0.1, 1],
        [0.02, 0.055, 1.05],
        [-0.03, 0.19, 0.95],
      ]) {
        tiffin(g, x, -0.3, z, k, 3, z > 0.1 ? 0xb9c4cc : 0xd8dbde);
        g.st('steel', 0x8a8e90, 0.4, 1);
        g.tube(
          [
            [x, -0.06, z],
            [0, 0.0, z * 0.15],
          ],
          0.003,
          3,
        );
      }
    });
    thing('rack', RGRIP, 45, g => {
      g.st('steel', 0x8f9496, 0.4, 1);
      const w = 0.085,
        l = 0.14;
      for (const y of [-0.3, -0.235])
        g.tube(
          [
            [-w, y, -l],
            [w, y, -l],
            [w, y, l],
            [-w, y, l],
            [-w, y, -l],
          ],
          0.003,
          4,
        );
      g.tube(
        [
          [0, -0.3, -l],
          [0, -0.3, l],
        ],
        0.0025,
        3,
      );
      for (const z of [-0.047, 0.047]) {
        g.tube(
          [
            [-w, -0.3, z],
            [w, -0.3, z],
          ],
          0.0025,
          3,
        );
        g.tube(
          [
            [-w, -0.235, z],
            [w, -0.235, z],
          ],
          0.0025,
          3,
        );
      }
      g.tube(
        [
          [0, -0.3, -l],
          [0, -0.05, -l * 0.55],
          [0, 0.0, 0],
          [0, -0.05, l * 0.55],
          [0, -0.3, l],
        ],
        0.004,
        5,
      );
      for (const x of [-0.043, 0.043]) for (const z of [-0.093, 0, 0.093]) chaiGlass(g, x, -0.297, z);
    });
    thing('kettleL', LGRIP, 45, g => kettle(g, 0, -0.305, 0, 1.25));
    thing('glass', RGRIP, 22, g => chaiGlass(g, 0, -0.02, 0.02));
    thing('cane', RGRIP, 60, g => {
      g.st('wood', 0x5a3420, 0.45);
      g.tube(
        [
          [0, -0.9, 0.03],
          [0, -0.4, 0.02],
          [0, -0.02, 0.0],
        ],
        0.0095,
        7,
        0.0115,
      );
      g.tube(
        [
          [0, -0.03, 0],
          [0, 0.012, 0.004],
          [0, 0.022, 0.035],
          [0, 0.004, 0.075],
          [0, -0.03, 0.085],
        ],
        0.012,
        7,
      );
      g.st('plain', 0x1a1a1a, 0.7);
      g.tube(
        [
          [0, -0.905, 0.03],
          [0, -0.87, 0.03],
        ],
        0.013,
        6,
      );
    });
    thing('staff', RGRIP, 60, g => {
      g.st('bamboo', 0xa8743c, 0.6);
      g.tube(
        [
          [0, -1.02, 0.02],
          [0.01, -0.2, 0.0],
          [-0.005, 0.52, 0.01],
        ],
        0.014,
        7,
        0.011,
      );
      g.st('cotton', 0xe8801c, 0.8);
      g.tube(
        [
          [0, 0.34, 0.006],
          [0, 0.44, 0.007],
        ],
        0.019,
        7,
      );
    });
    thing('kaman', LGRIP, 40, g => {
      g.st('steel', 0xc08a40, 0.3, 1);
      g.lathe(
        0,
        0,
        [
          [0.05, -0.31],
          [0.085, -0.28],
          [0.092, -0.22],
          [0.07, -0.165],
          [0.05, -0.15],
          [0.062, -0.13],
          [0.058, -0.128],
          [0.046, -0.15],
        ],
        14,
      );
      g.tube(
        [
          [-0.055, -0.145, 0],
          [-0.045, -0.04, 0],
          [0, 0.0, 0],
          [0.045, -0.04, 0],
          [0.055, -0.145, 0],
        ],
        0.006,
        6,
      );
    });
    thing('broom', RGRIP, 60, g => {
      /* the municipal long broom: a bundle of stiff twigs on a pole */ g.tilt(-0.42, 0, 0);
      g.st('bamboo', 0xc79a58, 0.7);
      g.tube(
        [
          [0, 0.46, 0],
          [0, -0.2, 0],
          [0, -0.78, 0],
        ],
        0.013,
        7,
      );
      g.st('jute', 0x8a5a34, 0.9);
      g.tube(
        [
          [0, -0.7, 0],
          [0, -0.8, 0],
        ],
        0.03,
        8,
      );
      g.flat();
      g.tilt(-0.42, 0, 0);
      g.st('hair', 0xb8925a, 0.95);
      for (let i = 0; i < (g.dl > 1 ? 8 : 26); i++) {
        const a = i * 2.4,
          r = 0.1 * Math.sqrt((i + 0.5) / 26);
        g.tube(
          [
            [Math.sin(a) * r * 0.18, -0.76, Math.cos(a) * r * 0.18],
            [Math.sin(a) * r * 1.4, -1.0, Math.cos(a) * r * 0.7],
            [Math.sin(a) * r * 2.1, -1.24, Math.cos(a) * r * 0.9],
          ],
          0.0075,
          3,
          0.003,
        );
      }
      g.flat();
    });
    thing('paper', MIDG, 45, g => {
      g.st('news', 0xffffff, 0.85);
      const w = 0.27,
        y0 = -0.1,
        y1 = 0.3;
      for (const s of [-1, 1]) {
        const a = [0, y0, 0.05],
          b = [s * w, y0 + 0.01, -0.01],
          c = [s * w, y1, 0.03],
          d = [0, y1 - 0.01, 0.09];
        s > 0 ? g.quad(a, b, c, d) : g.quad(b, a, d, c);
        const k = p => [p[0], p[1], p[2] - 0.003];
        s > 0 ? g.quad(k(b), k(a), k(d), k(c)) : g.quad(k(a), k(b), k(c), k(d));
      }
    });
    thing('papers', LGRIP, 45, g => {
      for (let i = 0; i < 9; i++) {
        const o = (hash(i * 7) - 0.5) * 0.02;
        g.st('news', i % 3 === 1 ? 0xf2d9c8 : 0xffffff, 0.85);
        g.rbox(-0.13 + o, 0.035 + i * 0.013, -0.27, 0.13 + o, 0.047 + i * 0.013, 0.1, 0.003);
      }
    });
    thing('conetray', MIDG, 60, g => {
      basket(g, 0, -0.03, 0.1, 0.17, 0.24, 0.07, 0xe0bc80);
      g.st('nuts', 0xffffff, 0.7);
      heap(g, 0, 0.015, 0.1, 0.215, 0.085);
      g.st('steel', 0x9a9ea0, 0.4, 1);
      g.lathe(
        0.1,
        0.2,
        [
          [0.035, 0.05],
          [0.045, 0.09],
        ],
        9,
      );
      g.st('news', 0xffffff, 0.85);
      for (let i = 0; i < 7; i++) {
        const a = -1.9 + i * 0.28;
        g.tilt(0.5, a, 0, Math.sin(a) * 0.19, 0.055, 0.1 + Math.cos(a) * 0.19);
        g.lathe(
          0,
          0,
          [
            [0.002, -0.05],
            [0.022, 0.055],
          ],
          7,
        );
        g.flat();
      }
      g.st('web', 0x7a3a24, 0.85);
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.22, 0.03, 0.07],
            [s * 0.17, 0.25, -0.12],
            [s * 0.09, 0.44, -0.3],
          ],
          0.006,
          4,
        );
    });
    thing('brush', RGRIP, 25, g => {
      g.st('wood', 0xa06a3a, 0.5);
      g.rbox(-0.022, -0.035, -0.075, 0.022, -0.01, 0.075, 0.006);
      g.st('hair', 0x2a2018, 0.95);
      g.box(-0.018, -0.06, -0.068, 0.018, -0.034, 0.068, 't');
    });
    thing('books', LGRIP, 35, g => {
      const c = [0x7a2a24, 0x2b4a6a, 0xd9d2c2];
      for (let i = 0; i < 3; i++) {
        g.st('leather', c[i], 0.6);
        g.rbox(-0.055 + i * 0.034, -0.13, -0.11, -0.025 + i * 0.034, 0.13 - i * 0.012, 0.1, 0.004);
        g.st('plain', 0xeae4d2, 0.8);
        g.box(-0.051 + i * 0.034, 0.126 - i * 0.012, -0.105, -0.029 + i * 0.034, 0.131 - i * 0.012, 0.092, 'd');
      }
    });
    thing('flowersR', RGRIP, 45, g => {
      for (let q = 0; q < 5; q++) {
        g.st(q & 1 ? 'marigold' : 'jasmine', 0xffffff, 0.8);
        const x = (q - 2) * 0.035;
        g.tube(
          [
            [x, 0.0, 0],
            [x * 1.4, -0.22, 0.04],
            [x * 1.7, -0.46, 0.01],
            [x * 1.3, -0.5, -0.03],
            [x, -0.24, -0.04],
            [x, 0.0, -0.01],
          ],
          0.019,
          6,
        );
      }
    });
    thing('fanR', RGRIP, 30, g => {
      g.st('cane', 0xffffff, 0.8);
      g.tilt(-0.3, 0, 0);
      g.box(-0.11, 0.06, -0.003, 0.11, 0.25, 0.003);
      g.st('bamboo', 0xb88a50, 0.7);
      g.tube(
        [
          [0, -0.05, 0],
          [0, 0.08, 0],
        ],
        0.009,
        6,
      );
      g.flat();
    });
    thing('ladle', RGRIP, 30, g => {
      g.st('steel', 0xb9bdc0, 0.35, 1);
      g.tilt(-0.5, 0, 0);
      g.tube(
        [
          [0, 0.05, 0],
          [0, -0.26, 0],
        ],
        0.005,
        5,
      );
      g.lathe(
        0,
        0,
        [
          [0.001, -0.275],
          [0.045, -0.262],
          [0.05, -0.255],
        ],
        12,
      );
      g.flat();
    });
    /* ---- on the body ---- */
    /* the cloth across the lap of a woman who sits cross-legged: without it one looks down into the skirt */
    thing('lap', GROUND, 35, g => {
      g.st('cotton', 0xffffff, 0.82, 0, 1);
      /* down the middle: ahead, height, left edge, its height, right edge, its height */ let P = [
        [0.07, 0.3, 0.13, 0.262, -0.16, 0.252],
        [0.16, 0.318, 0.19, 0.25, -0.175, 0.242],
        [0.24, 0.318, 0.23, 0.246, -0.185, 0.235],
        [0.32, 0.312, 0.25, 0.246, -0.19, 0.23],
        [0.4, 0.29, 0.25, 0.243, -0.185, 0.222],
        [0.452, 0.24, 0.225, 0.205, -0.165, 0.19],
        [0.48, 0.16, 0.165, 0.15, -0.115, 0.145],
        [0.45, 0.075, 0.085, 0.075, -0.045, 0.075],
      ];
      const m = g.dl > 1 ? 3 : g.dl ? 5 : 11;
      if (g.dl > 1) P = P.filter((_, i) => i % 2 === 0 || i === 7);
      g.sheet(
        P.map(([z, y, l, ly, r, ry], i) => {
          const R = [];
          for (let k = 0; k < m; k++) {
            const t = k / (m - 1),
              v = t * 2 - 1,
              s = 1 - v * v,
              e = lerp(ry, ly, t);
            R.push([lerp(r, l, t), e + (y - e) * s + 0.008 * Math.sin(v * 12 + i * 0.7) * s, z + 0.012 * s]);
          }
          return R;
        }),
      );
    });
    thing('camera', CHEST, 40, g => {
      g.st('leather', 0x17181a, 0.55);
      g.rbox(-0.062, -0.045, 0.008, 0.062, 0.04, 0.052, 0.008);
      g.rbox(-0.022, 0.036, 0.012, 0.022, 0.058, 0.046, 0.006);
      g.tilt(PI / 2, 0, 0, 0, -0.004, 0.05);
      g.st('plain', 0x101112, 0.35);
      g.lathe(
        0,
        0,
        [
          [0.034, 0],
          [0.036, 0.045],
          [0.032, 0.055],
        ],
        16,
      );
      g.st('glassy', 0x20304a, 0.05);
      g.disc(0, 0.05, 0, 0.03, g.sg(16));
      g.flat();
      g.st('web', 0x26282c, 0.85);
      for (const s of [-1, 1])
        g.bow(
          [
            [s * 0.06, 0.035, 0.022],
            [s * 0.075, 0.1, 0.03],
            [s * 0.078, 0.17, 0.012],
            [s * 0.07, 0.205, -0.05],
          ],
          0.009,
        );
    });
    thing('lanyard', CHEST, 30, g => {
      g.st('web', 0xffffff, 0.8, 0, 1);
      for (const s of [-1, 1])
        g.bow(
          [
            [s * 0.012, -0.115, 0.033],
            [s * 0.04, 0.02, 0.036],
            [s * 0.062, 0.13, 0.022],
            [s * 0.07, 0.2, -0.045],
          ],
          0.007,
          0.002,
        );
      g.st('plain', 0xf4f4f0, 0.35);
      g.rbox(-0.028, -0.205, 0.032, 0.028, -0.118, 0.036, 0.002);
      g.st('plain', 0xffffff, 0.4, 0, 1);
      g.box(-0.028, -0.135, 0.0362, 0.028, -0.118, 0.0368, 'bltdr');
      g.st('plain', 0x8a6a52, 0.5);
      g.box(-0.014, -0.17, 0.0362, 0.01, -0.142, 0.0368, 'bltdr');
    });
    thing('whistle', CHEST, 20, g => {
      g.st('web', 0x1d2a4a, 0.8);
      g.tube(
        [
          [-0.075, 0.19, -0.02],
          [-0.06, 0.1, 0.03],
          [-0.05, 0.02, 0.038],
        ],
        0.0035,
        4,
      );
      g.st('steel', 0xd0d4d8, 0.25, 1);
      g.tilt(0, 0, PI / 2, -0.04, 0.012, 0.04);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.012],
          [0.011, -0.01],
          [0.011, 0.01],
          [0.001, 0.012],
        ],
        9,
      );
      g.flat();
    });
    thing('badge', ARMO, 40, g => {
      /* the licensed porter's brass armband */ g.st('steel', 0xe0b45a, 0.3, 1);
      g.tilt(0, 0, 0.8);
      g.lathe(
        0,
        0,
        [
          [0.062, -0.03],
          [0.063, 0.03],
        ],
        16,
      );
      g.tilt(0, 0, 0.8);
      g.rbox(-0.078, -0.04, -0.03, -0.06, 0.04, 0.03, 0.006);
      g.flat();
    });
    thing('basketB', BACK, 0, g => {
      basket(g, 0, -0.36, -0.16, 0.15, 0.22, 0.5, 0xd8b070);
      g.st('web', 0x6a4a2a, 0.85);
      for (const s of [-1, 1])
        g.bow(
          [
            [s * 0.1, 0.12, -0.02],
            [s * 0.105, 0.18, 0.08],
            [s * 0.108, 0.135, 0.195],
            [s * 0.108, 0.04, 0.225],
            [s * 0.12, -0.09, 0.195],
            [s * 0.15, -0.18, 0.09],
          ],
          0.018,
        );
    });
    /* ---- on the head: y runs from the ears (.05) to the crown (.21) ---- */
    thing('topi', HEADO, 0, g => {
      g.st('cotton', 0xffffff, 0.85, 0, 1);
      const N = g.sg(52),
        rx = 0.0905,
        rz = 0.11,
        y0 = t => 0.135 + 0.012 * Math.cos(t),
        top = t => 0.232 - 0.03 * Math.pow(Math.abs(Math.sin(t)), 1.5),
        P = (t, k) => {
          const s = Math.abs(Math.sin(t)),
            w = 1 - 0.25 * k * s + 0.04 * Math.sin(k * PI) * s;
          return [Math.sin(t) * rx * w, lerp(y0(t), top(t), k), Math.cos(t) * rz * (1 + 0.05 * k)];
        };
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU,
          b = ((i + 1) / N) * TAU;
        for (const [k0, k1] of [
          [0, 0.25],
          [0.25, 0.5],
          [0.5, 0.75],
          [0.75, 1],
        ])
          g.quad(P(a, k0), P(b, k0), P(b, k1), P(a, k1));
        /* the fold along the top */ const A = P(a, 1),
          B = P(b, 1),
          c = z => [0, 0.205, clamp(z, -0.095, 0.095)];
        g.quad(A, B, c(B[2]), c(A[2]));
      }
      g.st('cotton', 0xd8d4c8, 0.85, 0, 1);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU,
          b = ((i + 1) / N) * TAU,
          q = 1.012,
          A = P(a, 0),
          B = P(b, 0),
          C = P(b, 0.16),
          D = P(a, 0.16);
        g.quad(
          [A[0] * q, A[1] - 0.002, A[2] * q],
          [B[0] * q, B[1] - 0.002, B[2] * q],
          [C[0] * q, C[1], C[2] * q],
          [D[0] * q, D[1], D[2] * q],
        );
      }
    });
    thing('helmet', HEADO, 0, g => {
      g.st('paint', 0xffffff, 0.28, 0, 1);
      const P = [];
      for (let k = 0; k <= 7; k++) {
        const a = ((k / 7) * PI) / 2;
        P.push([0.108 * Math.cos(a) + 0.001, 0.13 + 0.125 * Math.sin(a), 0.125 * Math.cos(a) + 0.001, 0]);
      }
      g.ell(
        P.map(p => [p[1], p[0], p[2], 0.0]),
        24,
      );
      g.ell(
        [
          [0.122, 0.122, 0.15, 0.012],
          [0.13, 0.118, 0.142, 0.01],
          [0.136, 0.106, 0.124, 0],
        ],
        24,
      );
      for (const x of [-0.026, 0, 0.026]) {
        const Q = [];
        for (let k = 0; k <= 6; k++) {
          const a = -1.15 + (k / 6) * 2.3;
          Q.push([x, 0.132 + 0.128 * Math.cos(a), 0.126 * Math.sin(a)]);
        }
        g.tube(Q, 0.006, 5);
      }
      g.st('web', 0x3a3a3a, 0.8);
      for (const s of [-1, 1])
        g.tube(
          [
            [s * 0.092, 0.13, 0.0],
            [s * 0.08, 0.03, 0.025],
            [s * 0.03, -0.035, 0.07],
            [0, -0.038, 0.075],
          ],
          0.004,
          4,
        );
    });
    thing('helmetB', HEADO, 0, g => {
      g.st('paint', 0xffffff, 0.12, 0, 1);
      g.ell(
        [
          [-0.03, 0.098, 0.118, -0.012],
          [0.03, 0.124, 0.142, -0.006],
          [0.1, 0.13, 0.15, 0],
          [0.17, 0.118, 0.138, 0],
          [0.225, 0.08, 0.095, 0],
          [0.252, 0.02, 0.025, 0],
        ],
        24,
      );
      g.st('glassy', 0x0c1014, 0.05);
      const N = g.sg(14);
      for (let i = 0; i < N; i++) {
        const p = (k, y, r) => {
          const a = -1.15 + (k / N) * 2.3;
          return [Math.sin(a) * 0.128 * r, y, Math.cos(a) * 0.15 * r];
        };
        g.quad(p(i, 0.035, 1.035), p(i + 1, 0.035, 1.035), p(i + 1, 0.128, 1.022), p(i, 0.128, 1.022));
      }
      g.st('paint', 0x1c1e22, 0.4);
      for (const s of [-1, 1]) {
        g.tilt(0, 0, (s * PI) / 2, s * 0.128, 0.09, 0.03);
        g.cyl(0, -0.006, 0, 0.018, 0.006, 0.018, 10);
        g.flat();
      }
    });
    thing('pcap', HEADO, 0, g => {
      /* peaked cap */ g.st('cotton', 0xffffff, 0.7, 0, 1);
      g.ell(
        [
          [0.128, 0.0915, 0.111, 0],
          [0.172, 0.0935, 0.114, 0],
        ],
        24,
      );
      g.ell(
        [
          [0.172, 0.096, 0.117, 0],
          [0.196, 0.128, 0.146, 0.004],
          [0.212, 0.134, 0.152, 0.006],
          [0.222, 0.118, 0.134, 0.004],
          [0.226, 0.05, 0.06, 0],
          [0.227, 0.001, 0.001, 0],
        ],
        24,
      );
      g.st('cotton', 0xffffff, 0.6, 0, 2);
      g.ell(
        [
          [0.138, 0.0935, 0.1135, 0],
          [0.162, 0.0945, 0.115, 0],
        ],
        24,
      );
      g.st('leather', 0x111214, 0.18);
      const N = g.sg(12),
        V = (k, r, y) => {
          const a = -1.05 + (k / N) * 2.1;
          return [Math.sin(a) * 0.094 * (1 + r * 0.25), y - 0.03 * r * Math.cos(a), Math.cos(a) * 0.113 + r * 0.055 * Math.cos(a)];
        };
      for (let i = 0; i < N; i++) {
        g.quad(V(i, 1, 0.13), V(i + 1, 1, 0.13), V(i + 1, 0, 0.134), V(i, 0, 0.134));
        g.quad(V(i + 1, 1, 0.126), V(i, 1, 0.126), V(i, 0, 0.13), V(i + 1, 0, 0.13));
      }
      g.st('steel', 0xd9b45a, 0.3, 1);
      g.tilt(PI / 2 - 0.25, 0, 0, 0, 0.185, 0.137);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.006],
          [0.016, 0.003],
          [0.018, 0],
        ],
        10,
      );
      g.flat();
    });
    thing('ring', HEADO, 0, g => {
      /* the porter's rolled cloth */ g.st('gamcha', 0xffffff, 0.9, 0, 1);
      for (let q = 0; q < 3; q++) {
        const P = [];
        const n = g.dl ? 10 : 20;
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * TAU;
          P.push([
            Math.sin(a) * (0.092 - q * 0.004),
            0.142 + q * 0.022 + 0.01 * Math.sin(a * 2 + q * 2),
            Math.cos(a) * (0.112 - q * 0.004),
          ]);
        }
        g.tube(P, 0.019, 7);
      }
      g.ell(
        [
          [0.185, 0.08, 0.098, 0],
          [0.205, 0.055, 0.07, 0],
          [0.212, 0.001, 0.001, 0],
        ],
        14,
      );
    });
    thing('turban', HEADO, 0, g => {
      /* six metres of cloth: broad flat bands laid one over the other, crossing to a peak above the forehead */ g.st(
        'cotton',
        0xffffff,
        0.8,
        0,
        1,
      );
      const N = g.sg(36),
        M = g.dl > 1 ? 7 : g.dl ? 14 : 26,
        row = [];
      for (let k = 0; k <= M; k++) {
        const v = k / M,
          o = [];
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * TAU,
            f = Math.max(0, Math.cos(a)),
            s = Math.sin(a),
            l = v * 6.5 + 0.9 * Math.abs(s) * (1 - v) + (v < 0.8 ? 0.25 * s : 0),
            w = l - Math.floor(l),
            rb = 0.0065 * (1 - w) * (w < 0.08 ? w / 0.08 : 1),
            R = v < 0.55 ? lerp(0.0885, 0.112, Math.sin(((v / 0.55) * PI) / 2)) : lerp(0.112, 0.012, Math.pow((v - 0.55) / 0.45, 1.7)),
            y = lerp(0.098 + 0.034 * f - 0.02 * Math.max(0, -Math.cos(a)), 0.252, v) + 0.012 * f * Math.sin(v * PI);
          o.push([s * (R + rb), y, Math.cos(a) * (R * 1.19 + rb) + 0.003]);
        }
        row.push(o);
      }
      g.sheet(row);
    });
    thing('jata', HEADO, 0, g => {
      /* a holy man's coiled locks */ g.st('hair', 0xffffff, 0.95, 0, 2);
      g.ell(
        [
          [0.095, 0.096, 0.114, -0.012],
          [0.15, 0.094, 0.11, -0.008],
          [0.195, 0.074, 0.086, -0.004],
          [0.222, 0.03, 0.034, 0],
        ],
        18,
      );
      for (let q = 0; q < 4; q++) {
        const P = [],
          r = 0.052 - q * 0.01;
        for (let i = 0; i <= 12; i++) {
          const a = (i / 12) * TAU + q;
          P.push([Math.sin(a) * r, 0.218 + q * 0.024 + i * 0.0015, Math.cos(a) * r - 0.01]);
        }
        g.tube(P, 0.017, 6);
      }
      for (let i = 0; i < 9; i++) {
        const a = PI * 0.42 + (i / 8) * PI * 1.16;
        g.tube(
          [
            [Math.sin(a) * 0.086, 0.1, Math.cos(a) * 0.1 - 0.01],
            [Math.sin(a) * 0.1, 0.02, Math.cos(a) * 0.104 - 0.02],
            [Math.sin(a) * 0.105, -0.09 - 0.02 * (i % 3), Math.cos(a) * 0.1 - 0.03],
          ],
          0.013,
          5,
          0.008,
        );
      }
    });
    thing('hood', HEADO, 0, g => {
      /* the hood of a raincoat: open in front, a small peak over the brow, a collar that closes under the chin */ g.st(
        'plain',
        0xffffff,
        0.26,
        0,
        1,
      );
      const N = g.dl > 1 ? 9 : g.dl ? 14 : 24,
        V = [
          [0.252, 0.02, 0.025, 0.1],
          [0.243, 0.07, 0.085, 0.3],
          [0.215, 0.112, 0.132, 0.52],
          [0.165, 0.131, 0.156, 0.78],
          [0.105, 0.135, 0.16, 0.92],
          [0.045, 0.13, 0.15, 0.92],
          [-0.01, 0.118, 0.132, 0.8],
          [-0.055, 0.108, 0.116, 0.5],
          [-0.095, 0.118, 0.122, 0.26],
          [-0.135, 0.15, 0.138, 0.1],
        ],
        row = [];
      for (const [y, rx, rz, op] of V) {
        const o = [];
        for (let i = 0; i <= N; i++) {
          const a = op + ((TAU - 2 * op) * i) / N,
            pk = y > 0.15 ? 0.022 * Math.max(0, Math.cos(a)) ** 3 : 0;
          o.push([Math.sin(a) * rx, y, Math.cos(a) * (rz + pk) - 0.012]);
        }
        row.push(o);
      }
      g.sheet(row);
      g.sheet(row.map(r => r.map(p => [p[0] * 0.965, p[1] - 0.004, p[2] * 0.965]).reverse()));
      g.st('plain', 0xd8d8d8, 0.3, 0, 1);
      for (const s of [0, N])
        g.tube(
          row.slice(1).map(r => r[s]),
          0.0055,
          4,
        );
    });
    thing('sunhat', HEADO, 0, g => {
      g.st('cane', 0xffffff, 0.8, 0, 1);
      g.ell(
        [
          [0.118, 0.175, 0.195, 0.004],
          [0.128, 0.13, 0.15, 0.002],
          [0.132, 0.094, 0.114, 0],
          [0.19, 0.088, 0.106, 0],
          [0.222, 0.068, 0.082, 0],
          [0.228, 0.001, 0.001, 0],
        ],
        24,
      );
      g.st('cotton', 0xffffff, 0.7, 0, 2);
      g.ell(
        [
          [0.134, 0.096, 0.116, 0],
          [0.156, 0.0935, 0.113, 0],
        ],
        24,
      );
    });
    thing('gajra', { b: HB.head, m: [0, 1.6, -0.1], f: [0, 1.56, -0.18] }, 45, g => {
      g.st('jasmine', 0xffffff, 0.8);
      const P = [];
      for (let i = 0; i <= 12; i++) {
        const a = -2.0 + (i / 12) * 4.0;
        P.push([Math.sin(a) * 0.062, 0.055 + Math.cos(a) * 0.05, -0.02 - 0.018 * Math.cos(a)]);
      }
      g.tube(P, 0.015, 6);
      g.tube(
        [
          [-0.05, 0.035, -0.02],
          [-0.045, -0.05, -0.03],
          [-0.04, -0.12, -0.02],
        ],
        0.012,
        5,
      );
      g.tube(
        [
          [0.05, 0.035, -0.02],
          [0.045, -0.04, -0.03],
          [0.044, -0.1, -0.02],
        ],
        0.012,
        5,
      );
    });
    thing('bindi', { b: HB.head, m: [0, 1.72, 0.13], f: [0, 1.64, 0.0735] }, 8, g => {
      g.tilt(PI / 2 - 0.12, 0, 0);
      g.st('plain', 0xffffff, 0.5, 0, 1);
      g.disc(0, 0.0012, 0, 0.0042, 10);
      g.flat();
    });
  };
}
