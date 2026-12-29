/* ============================================================
   17e  HANDS AND FEET. A step is heard when the foot of the skeleton really comes down: one layer for the shoe, one for the ground,
        one for the water on it, for you and for everybody close by. Blows, falls, tin, glass, shutters, coins
   ============================================================ */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, ding, bub, puff, hit, room, sing } = T,
    r = 24000,
    N = 4,
    set = (name, S, seed, fn, lu, n = N) => {
      for (let v = 0; v < n; v++)
        make[name + v] = () => {
          const x = F((r * S) | 0),
            R = rng(seed + v * 7);
          fn(x, R, v);
          return hit(r, [x], lu);
        };
    };
  const D = (x, R, t, L, a) => {
    for (const [f, d, g] of L) ding(x, t * r, f * R.r(0.95, 1.05), d * R.r(0.85, 1.15), a * g, r, false);
  };
  /* ---------- shoes: heel, then toe, and for sandals the clap of the sole against the heel ---------- */
  set(
    'sh_rubber',
    0.24,
    1001,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [92, 0.055, 1],
          [210, 0.025, 0.35],
        ],
        1,
      );
      puff(x, 0.003 * r, 6, 0.5, 0.2, r, R, false, 0.6);
      puff(x, 0.014 * r, 20, 0.1, 0.35, r, R, false, 5);
      const t = R.r(0.062, 0.085);
      D(x, R, t, [[128, 0.035, 0.4]], 1);
      puff(x, t * r, 7, 0.22, 0.2, r, R, false, 1);
    },
    -20,
  );
  set(
    'sh_leather',
    0.24,
    1011,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [172, 0.035, 0.8],
          [610, 0.02, 0.6],
          [1430, 0.013, 0.55],
          [2650, 0.008, 0.35],
        ],
        1,
      );
      puff(x, 0.003 * r, 1.5, 0.5, 0.65, r, R, false);
      const t = R.r(0.07, 0.095);
      D(
        x,
        R,
        t,
        [
          [230, 0.025, 0.4],
          [880, 0.014, 0.28],
          [1900, 0.008, 0.15],
        ],
        1,
      );
      puff(x, t * r, 5, 0.16, 0.35, r, R, false, 0.5);
    },
    -20,
  );
  set(
    'sh_chappal',
    0.3,
    1021,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [120, 0.04, 0.5],
          [430, 0.02, 0.5],
          [980, 0.013, 0.4],
        ],
        1,
      );
      puff(x, 0.003 * r, 3.6, 0.9, 0.46, r, R, false, 0.2);
      const t = R.r(0.15, 0.185);
      puff(x, t * r, 2.6, 0.42, 0.55, r, R, false);
      D(x, R, t, [[760, 0.012, 0.22]], 1);
    },
    -20,
  );
  set(
    'sh_slipper',
    0.3,
    1031,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [105, 0.045, 0.6],
          [290, 0.022, 0.5],
          [740, 0.012, 0.3],
        ],
        1,
      );
      puff(x, 0.003 * r, 4.5, 0.8, 0.36, r, R, false, 0.3);
      const t = R.r(0.15, 0.19);
      puff(x, t * r, 3.2, 0.5, 0.48, r, R, false);
      sing(
        x,
        t + 0.004,
        0.03,
        u => 980 - 260 * u,
        u => 0.1 * Math.sin(Math.PI * u),
        [1, 0.4],
        r,
        R,
      );
    },
    -20,
  );
  set(
    'sh_heel',
    0.2,
    1041,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [310, 0.02, 0.4],
          [930, 0.016, 0.8],
          [2150, 0.012, 0.7],
          [3900, 0.007, 0.4],
        ],
        1,
      );
      puff(x, 0.003 * r, 1, 0.4, 0.8, r, R, false);
      const t = R.r(0.055, 0.075);
      puff(x, t * r, 4, 0.2, 0.36, r, R, false, 0.5);
    },
    -21,
  );
  set(
    'sh_boot',
    0.28,
    1051,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [70, 0.08, 1.2],
          [185, 0.045, 0.7],
          [560, 0.02, 0.3],
        ],
        1,
      );
      puff(x, 0.003 * r, 8, 0.5, 0.3, r, R, false, 0.5);
      const t = R.r(0.08, 0.1);
      D(x, R, t, [[95, 0.05, 0.6]], 1);
      puff(x, t * r, 9, 0.28, 0.28, r, R, false, 1);
    },
    -19,
  );
  /* ---------- grounds ---------- */
  const grit = (x, R, n, t0, t1, a, lo, hi) => {
    for (let i = 0; i < n; i++) puff(x, (t0 + R() * (t1 - t0)) * r, R.r(0.25, 0.9), a * R() * R(), R.r(lo, hi), r, R, false);
  };
  set(
    'gr_road',
    0.22,
    1101,
    (x, R) => {
      grit(x, R, 34, 0.002, 0.11, 0.9, 0.6, 0.92);
      puff(x, 0.004 * r, 18, 0.1, 0.5, r, R, false, 3);
    },
    -23,
  );
  set(
    'gr_pave',
    0.2,
    1111,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [345, 0.028, 0.6],
          [1120, 0.016, 0.35],
          [2050, 0.01, 0.2],
        ],
        1,
      );
      grit(x, R, 14, 0.002, 0.09, 0.6, 0.6, 0.9);
    },
    -23,
  );
  set(
    'gr_stone',
    0.3,
    1121,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [520, 0.05, 0.6],
          [1680, 0.03, 0.35],
          [3100, 0.018, 0.2],
        ],
        1,
      );
      grit(x, R, 7, 0.002, 0.08, 0.4, 0.7, 0.95);
      room([x], r, 0.35, 0.25, 0.4, false);
    },
    -23,
  );
  set(
    'gr_tile',
    0.26,
    1131,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [790, 0.04, 0.6],
          [2300, 0.022, 0.4],
          [4100, 0.012, 0.2],
        ],
        1,
      );
      room([x], r, 0.28, 0.22, 0.4, false);
    },
    -23,
  );
  set(
    'gr_grass',
    0.3,
    1141,
    (x, R) => {
      puff(x, 0.002 * r, 26, 0.5, 0.5, r, R, false, 7);
      for (let i = 0; i < 16; i++) puff(x, (0.004 + R() * 0.15) * r, R.r(1.5, 4), 0.35 * R(), R.r(0.5, 0.72), r, R, false, 0.8);
      D(x, R, 0.004, [[82, 0.05, 0.25]], 1);
    },
    -24,
  );
  set(
    'gr_sand',
    0.32,
    1151,
    (x, R) => {
      puff(x, 0.002 * r, 42, 0.7, 0.44, r, R, false, 10);
      grit(x, R, 60, 0.004, 0.17, 0.5, 0.5, 0.8);
      D(x, R, 0.006, [[74, 0.05, 0.3]], 1);
    },
    -23,
  );
  set(
    'gr_wet',
    0.26,
    1161,
    (x, R) => {
      puff(x, 0.002 * r, 8, 0.6, 0.52, r, R, false, 0.6);
      puff(x, 0.02 * r, 34, 0.16, 0.7, r, R, false, 8);
      for (let i = 0; i < 7; i++) bub(x, (0.012 + R() * 0.1) * r, R.lg(1100, 3800), R.r(0.008, 0.02), 0.25 * R(), r, 0.2, false);
    },
    -23,
  );
  set(
    'gr_puddle',
    0.5,
    1171,
    (x, R) => {
      puff(x, 0.002 * r, 34, 1, 0.36, r, R, false, 5);
      puff(x, 0.012 * r, 60, 0.3, 0.62, r, R, false, 12);
      for (let i = 0; i < 20; i++)
        bub(x, (0.015 - Math.log(R() + 0.02) * 0.05) * r, R.lg(380, 2100), R.r(0.014, 0.045), 0.42 * R(), r, 0.25, false);
      for (let i = 0; i < 9; i++) bub(x, (0.12 + R() * 0.28) * r, R.lg(1500, 4200), 0.012, 0.16 * R(), r, 0.2, false);
    },
    -21,
  );
  set(
    'gr_metal',
    0.45,
    1181,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [205, 0.16, 0.8],
          [545, 0.12, 0.6],
          [1330, 0.09, 0.45],
          [2760, 0.06, 0.3],
          [4300, 0.03, 0.15],
        ],
        1,
      );
      puff(x, 0.003 * r, 2, 0.3, 0.5, r, R, false);
    },
    -23,
  );
  set(
    'gr_wood',
    0.3,
    1191,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [128, 0.09, 1],
          [288, 0.06, 0.6],
          [620, 0.03, 0.35],
          [1240, 0.015, 0.2],
        ],
        1,
      );
      if (R() < 0.4)
        sing(
          x,
          0.05,
          0.09,
          u => 330 + 80 * u,
          u => 0.05 * Math.sin(Math.PI * u),
          [1, 0.5, 0.4, 0.3],
          r,
          R,
          { rough: [38, 0.8], jit: 1 },
        );
    },
    -23,
  );
  set(
    'gr_stones',
    0.34,
    1201,
    (x, R) => {
      for (let i = 0; i < 15; i++) {
        const t = 0.002 + R() * R() * 0.16;
        ding(x, t * r, R.lg(800, 3400), 0.014, 0.5 * R(), r, false, R() * 6);
        puff(x, t * r, 1.2, 0.4 * R(), 0.6, r, R, false);
      }
      D(x, R, 0.004, [[90, 0.05, 0.4]], 1);
    },
    -22,
  );
  /* cloth against cloth */ set(
    'cloth',
    0.34,
    1211,
    (x, R) => {
      puff(x, 0.004 * r, 45, 0.6, 0.62, r, R, false, 22);
      puff(x, 0.1 * r, 40, 0.35, 0.55, r, R, false, 20);
      bq(x, 'hp', 900, 0.7, r, 0, false);
    },
    -27,
  );
  /* ---------- blows ---------- */
  set(
    'hit_body',
    0.3,
    1301,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [88, 0.09, 1.2],
          [150, 0.055, 0.8],
          [310, 0.025, 0.4],
        ],
        1,
      );
      puff(x, 0.003 * r, 7, 0.7, 0.24, r, R, false, 0.2);
      puff(x, 0.002 * r, 2, 0.5, 0.55, r, R, false);
      puff(x, 0.02 * r, 26, 0.12, 0.55, r, R, false, 8);
    },
    -17,
  );
  set(
    'hit_face',
    0.24,
    1311,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [140, 0.06, 0.8],
          [420, 0.022, 0.6],
          [1100, 0.012, 0.4],
        ],
        1,
      );
      puff(x, 0.002 * r, 3.2, 1, 0.5, r, R, false);
      puff(x, 0.008 * r, 9, 0.3, 0.3, r, R, false);
    },
    -17,
  );
  set(
    'hit_bat',
    0.34,
    1321,
    (x, R) => {
      D(
        x,
        R,
        0.003,
        [
          [84, 0.08, 0.9],
          [455, 0.045, 0.8],
          [1190, 0.03, 0.5],
          [2320, 0.018, 0.3],
        ],
        1,
      );
      puff(x, 0.003 * r, 5, 0.7, 0.34, r, R, false);
    },
    -16,
  );
  set(
    'swing',
    0.34,
    1331,
    (x, R, v) => {
      const n = x.length,
        f0 = [420, 520, 620, 330][v];
      let l = 0,
        b = 0;
      for (let i = 0; i < n; i++) {
        const u = i / n,
          e = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 3),
          f = f0 * (1 + 2.6 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 2)),
          g = 2 * Math.sin((Math.PI * f) / r);
        l += g * b;
        b += g * (R.n() - l - 0.5 * b);
        x[i] = b * e;
      }
    },
    -22,
  );
  /* a body comes down: hip, shoulder, arm */ set(
    'fall',
    0.62,
    1341,
    (x, R) => {
      let t = 0.004;
      for (const a of [1, 0.6, 0.35]) {
        D(
          x,
          R,
          t,
          [
            [66, 0.11, 1.2],
            [118, 0.07, 0.6],
            [240, 0.03, 0.25],
          ],
          a,
        );
        puff(x, t * r, 14, 0.45 * a, 0.2, r, R, false, 1);
        puff(x, (t + 0.01) * r, 30, 0.12 * a, 0.55, r, R, false, 10);
        t += R.r(0.09, 0.17);
      }
    },
    -18,
  );
  /* tin: a barricade, a bin, a shutter kicked */ set(
    'tin',
    0.8,
    1351,
    (x, R, v) => {
      const f = [246, 318, 402, 512][v];
      D(
        x,
        R,
        0.003,
        [
          [f, 0.3, 0.8],
          [f * 2.31, 0.34, 0.7],
          [f * 3.62, 0.26, 0.6],
          [f * 5.18, 0.2, 0.5],
          [f * 7.4, 0.13, 0.35],
          [f * 10.1, 0.08, 0.2],
        ],
        1,
      );
      puff(x, 0.003 * r, 4, 0.7, 0.55, r, R, false);
      const t = R.r(0.12, 0.22);
      D(
        x,
        R,
        t,
        [
          [f * 1.02, 0.2, 0.3],
          [f * 3.7, 0.15, 0.3],
          [f * 5.4, 0.1, 0.2],
        ],
        1,
      );
      puff(x, t * r, 3, 0.25, 0.6, r, R, false);
    },
    -18,
  );
  /* steel folding up: a deep blow, sheet buckling in many small jerks, then bits that land */ set(
    'crash',
    1.5,
    1361,
    (x, R, v) => {
      D(
        x,
        R,
        0.004,
        [
          [48, 0.2, 1.5],
          [83, 0.15, 1.1],
          [139, 0.09, 0.7],
        ],
        1,
      );
      puff(x, 0.003 * r, 26, 1, 0.3, r, R, false, 0.4);
      for (let i = 0; i < 70; i++) {
        const t = 0.004 + Math.pow(R(), 2.2) * 0.42,
          a = Math.exp(-t * 6) * R();
        ding(x, t * r, R.lg(240, 3300), R.r(0.02, 0.09), a * 0.55, r, false, R() * 6);
        puff(x, t * r, R.r(1, 6), a * 0.7, R.r(0.3, 0.7), r, R, false);
      }
      for (let i = 0; i < 12; i++) {
        const t = 0.25 + R() * 1.0;
        ding(x, t * r, R.lg(900, 4200), R.r(0.03, 0.1), 0.1 * R(), r, false, R() * 6);
        puff(x, t * r, 1.5, 0.08 * R(), 0.7, r, R, false);
      }
    },
    -14,
  );
  set(
    'glass',
    1.2,
    1371,
    (x, R) => {
      puff(x, 0.002 * r, 5, 1, 0.9, r, R, false);
      puff(x, 0.004 * r, 40, 0.4, 0.85, r, R, false, 2);
      for (let i = 0; i < 85; i++) {
        const t = 0.003 + Math.pow(R(), 2.4) * 0.85;
        ding(x, t * r, R.lg(2300, 10500), R.r(0.015, 0.07), 0.3 * R() * Math.exp(-t * 2.4), r, false, R() * 6);
      }
      bq(x, 'hp', 900, 0.7, r, 0, false);
    },
    -17,
  );
  set(
    'crack',
    0.3,
    1381,
    (x, R) => {
      puff(x, 0.002 * r, 1.4, 1, 0.85, r, R, false);
      for (let i = 0; i < 9; i++) {
        const t = 0.003 + R() * 0.1;
        puff(x, t * r, 0.7, 0.5 * R(), 0.9, r, R, false);
        ding(x, t * r, R.lg(1800, 6500), 0.02, 0.2 * R(), r, false, R() * 6);
      }
    },
    -20,
  );
  set(
    'plunge',
    1.6,
    1391,
    (x, R) => {
      puff(x, 0.003 * r, 60, 1, 0.26, r, R, false, 4);
      puff(x, 0.02 * r, 150, 0.55, 0.5, r, R, false, 20);
      D(x, R, 0.004, [[62, 0.16, 0.9]], 1);
      for (let i = 0; i < 90; i++)
        bub(x, (0.03 - Math.log(R() + 0.008) * 0.2) * r, R.lg(190, 1500), R.r(0.02, 0.07), 0.5 * R() * R(), r, 0.3, false);
      for (let i = 0; i < 40; i++) bub(x, (0.25 + R() * 0.9) * r, R.lg(1100, 4300), 0.012, 0.14 * R(), r, 0.2, false);
    },
    -16,
    2,
  );
  /* ---------- small things ---------- */
  set(
    'coins',
    0.5,
    1401,
    (x, R) => {
      for (let i = 0, t = 0.003; i < 5; i++, t += R.r(0.03, 0.09))
        for (const [f, d, a] of [
          [R.r(3900, 4500), 0.08, 1],
          [R.r(6900, 7900), 0.06, 0.7],
          [R.r(9800, 11000), 0.03, 0.4],
        ])
          ding(x, t * r, f, d, a * (1 - i * 0.14) * 0.5, r, false, R() * 6);
    },
    -23,
    3,
  );
  set(
    'bag',
    0.5,
    1411,
    (x, R) => {
      for (let i = 0; i < 26; i++) puff(x, (0.004 + R() * 0.34) * r, R.r(0.5, 3.5), 0.6 * R() * R(), R.r(0.6, 0.92), r, R, false);
      bq(x, 'hp', 1100, 0.7, r, 0, false);
    },
    -25,
    3,
  );
  set(
    'till',
    0.85,
    1421,
    (x, R) => {
      for (let i = 0; i < 4; i++) {
        puff(x, (0.004 + i * 0.022) * r, 1.5, 0.4, 0.6, r, R, false);
        ding(x, (0.004 + i * 0.022) * r, 1500, 0.012, 0.3, r, false);
      }
      for (const [f, d, a] of [
        [2093, 0.5, 1],
        [4190, 0.3, 0.4],
        [6280, 0.16, 0.2],
      ])
        ding(x, 0.1 * r, f, d, a * 0.6, r, false);
      D(
        x,
        R,
        0.16,
        [
          [150, 0.07, 0.9],
          [420, 0.04, 0.6],
        ],
        1,
      );
      puff(x, 0.16 * r, 9, 0.5, 0.4, r, R, false);
    },
    -21,
    1,
  );
  /* a rolling shutter, forty slats one after the other, and the bang at the end */ set(
    'shutter',
    3.3,
    1431,
    (x, R, v) => {
      let t = 0.02;
      const T1 = 2.75;
      while (t < T1) {
        const u = t / T1,
          a = 0.35 + 0.5 * u * (v ? 1 : 1 - u * 0.4);
        for (const [f, d, g] of [
          [410, 0.05, 0.5],
          [980, 0.045, 0.7],
          [1730, 0.035, 0.55],
          [2900, 0.025, 0.35],
        ])
          ding(x, t * r, f * R.r(0.93, 1.07), d, a * g * R.r(0.4, 1) * 0.5, r, false, R() * 6);
        puff(x, t * r, 3, a * 0.4, 0.55, r, R, false);
        t += 0.115 - 0.07 * Math.sin(Math.PI * Math.min(1, u * 1.05)) + R.n() * 0.008;
      }
      D(
        x,
        R,
        T1 + 0.03,
        [
          [92, 0.14, 1.2],
          [205, 0.16, 0.9],
          [520, 0.2, 0.6],
          [1240, 0.16, 0.4],
        ],
        1,
      );
      puff(x, (T1 + 0.03) * r, 9, 0.8, 0.4, r, R, false);
      room([x], r, 0.7, 0.2, 0.4, false);
    },
    -18,
    2,
  );
});

{
  const S = SND,
    pick = (n, k = 4) => n + ((fxr() * k) | 0),
    G = S.guard,
    shotAt = (p, o) => Object.assign({ x: p.x, z: p.z, y: (p.y || 0) + 0.1, see: 1 }, o);
  /* ---------- what lies under a foot ---------- */
  const railG = new Grid(24),
    RAILS = HOOK.load.push(async () => {
      for (const r of MAP.rails || [])
        for (let i = 2; i < r.length; i += 2) {
          const L = hyp(r[i] - r[i - 2], r[i + 1] - r[i - 1]),
            n = Math.max(1, Math.ceil(L / 8));
          for (let q = 0; q < n; q++) {
            const x = lerp(r[i - 2], r[i], q / n),
              z = lerp(r[i - 1], r[i + 1], q / n);
            railG.addBox(x, z, x, z, [x, z]);
          }
        }
    });
  const inBeach = (x, z) => {
    for (const r of MAP.beach) if (inRing(r, x, z)) return true;
    return false;
  };
  S.ground = (x, z, y = 0) => {
    if (typeof PL !== 'undefined' && NEARBY_SND.room > 0.5 && hyp(x - PL.x, z - PL.z) < 9) return 'tile';
    const b = bridgeAt(x, z);
    if (b.on && b.y > 1 && y > b.y - 1) return 'road';
    const k = blockAt(x, z),
      base = k >= 0 ? (k >= medOff ? 0.32 : CURB) : 0;
    if (y > base + 0.75) {
      for (const v of VEHS) if (hyp(v.x - x, v.z - z) < v.S.hl + 0.4 && y > v.y0 + 0.4) return 'metal';
      return typeof deckAt === 'function' && deckAt(x, z) ? 'wood' : 'stone';
    }
    if (k >= 0) {
      if (k >= medOff) return 'pave';
      if (PARKLAY[MAP.btype[k]]) return 'grass';
      if (inRing(PLAZA, x, z)) return 'stone';
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++) {
          const l = railG.cell(Math.floor(x / 24) + i, Math.floor(z / 24) + j);
          if (l) for (const e of l) if (hyp(e[0] - x, e[1] - z) < 2.6) return 'stones';
        }
      return 'pave';
    }
    return inBeach(x, z) ? 'sand' : 'road';
  };
  const HARD = { road: 1, pave: 1, stone: 1.05, tile: 1, metal: 0.8, wood: 0.8, stones: 0.55, grass: 0.34, sand: 0.18 };
  /* who wears what */ const SHOE = { canvas: 'rubber', runner: 'rubber', leathers: 'leather', kolhapuri: 'chappal', hawai: 'slipper' },
    WEAR = {
      office: ['leather', 'leather', 'rubber'],
      uncle: ['leather', 'chappal'],
      kurta: ['chappal', 'chappal', 'leather'],
      youth: ['rubber'],
      tee: ['rubber', 'slipper'],
      shop: ['slipper', 'chappal'],
      salwar: ['heel', 'slipper', 'chappal'],
      kurti: ['heel', 'rubber', 'chappal'],
      burqa: ['heel', 'rubber'],
      police: ['boot'],
      goon: ['rubber', 'slipper'],
      cabbie: ['chappal', 'slipper'],
    };
  const shoeOf = p => {
    if (p === PL.person) return SHOE[typeof LIFE !== 'undefined' && LIFE.look.shoes] || 'rubber';
    if (p._shoe) return p._shoe;
    const o = p.o || {},
      L = p.cop ? ['boot'] : WEAR[o.ty] || (o.k === 'f' ? ['heel', 'slipper', 'chappal'] : ['rubber', 'chappal', 'leather', 'slipper']);
    return (p._shoe = L[(hash((p.id || 1) * 37 + 5) * L.length) | 0]);
  };
  /* one foot set down with weight w (0..1.2) */ S.foot = G((p, w, x, z) => {
    const me = p === PL.person,
      y = me ? PL.y : p.y,
      g = S.ground(x, z, y),
      wet = GU.uWet.value,
      pud =
        typeof puddleAt === 'function'
          ? puddleAt(x, z)
          : wet > 0.75 && g === 'road' && hash(Math.floor(x * 0.7) * 7919 + Math.floor(z * 0.7)) < 0.14
            ? 1
            : 0,
      covered = NEARBY_SND.cover && me,
      flood = typeof floodAt === 'function' ? floodAt(x, z) : 0,
      r = 0.93 + fxr() * 0.14,
      o = me ? { near: 1, pan: 0, cat: 'step', pri: 1.6 } : { x, z, y: y + 0.1, ref: 1.5, max: 15, cat: 'step', pri: 0.4, see: 1 },
      k = (me ? 0.36 : 0.46) * w;
    S.shot(pick('sh_' + shoeOf(p)), Object.assign({ g: k * HARD[g], rate: r }, o));
    S.shot(
      pick('gr_' + g),
      Object.assign({ g: k * (g === 'sand' || g === 'grass' || g === 'stones' ? 1 : 0.62), rate: r * (0.96 + fxr() * 0.08) }, o),
    );
    if (flood > 0.02 || pud > 0.5) S.shot(pick('gr_puddle'), Object.assign({ g: k * 1.05, rate: 0.9 + fxr() * 0.25 }, o));
    else if (wet > 0.45 && !covered && g !== 'tile' && g !== 'sand')
      S.shot(pick('gr_wet'), Object.assign({ g: k * 0.62 * smooth(0.45, 0.9, wet), rate: 0.92 + fxr() * 0.2 }, o));
    S.lastFoot = [GAME.t, x, z, g, w, me];
  });
  /* ---------- the skeleton tells when a foot lands: it has been up, and is down again (the lowest fifth of its own swing) ---------- */
  const near = 13,
    FOOT = [
      [16, 17],
      [20, 21],
    ];
  S.feet = 0;
  /* everybody else is usually drawn from movement worked out beforehand, and the skeleton in WP is then somebody else's. Their steps come from the clip: 13e notes when each foot stands (cl.con, 32 moments of the cycle);
     the foot lands where a stand begins after the longest time in the air */
  const lands = cl =>
    cl._land || !cl.con
      ? cl._land
      : (cl._land = cl.con.map(o => {
          let best = 0,
            at = 0;
          for (let i = 0; i < 32; i++)
            if (o[i] && !o[(i + 31) % 32]) {
              let n = 0;
              while (n < 32 && !o[(i + 31 - n) % 32]) n++;
              if (n > best) {
                best = n;
                at = i / 32;
              }
            }
          return at;
        }));
  const others = (c, sp) => {
    const cl = c.cl,
      was = c._u;
    c._u = c.ph;
    const L = cl && cl.v && lands(cl);
    if (!L || was === undefined || c._ucl !== cl) {
      c._ucl = cl;
      return;
    }
    const du = (c.ph - was + 1) % 1;
    if (!(du > 0 && du < 0.4)) return;
    for (let i = 0; i < 2; i++) {
      const b = (L[i] - was + 1) % 1;
      if (b === 0 || b > du) continue;
      S.feet++;
      if (fxr() < 0.08) continue;
      const s = i ? -0.09 : 0.09;
      S.foot(c, sp > 4.7 ? 1.05 : sp > 2.2 ? 0.72 : 0.4 + 0.1 * sp, c.x + Math.cos(c.yaw) * s, c.z - Math.sin(c.yaw) * s);
      if (sp > 2.6 && fxr() < 0.3) S.shot(pick('cloth'), shotAt(c, { ref: 1.5, max: 10, g: 0.1, cat: 'step', pri: 0.1 }));
    }
  };
  function watch(c) {
    if (!S.ok || !GAME.on) return;
    const me = c === PL.person,
      dx = c.x - S.ear.x,
      dz = c.z - S.ear.z;
    if (!me && dx * dx + dz * dz > near * near) {
      c._u = undefined;
      return;
    }
    const f = !me ? null : c._f || (c._f = [0, 1].map(() => ({ lo: 9, hi: -9, up: false, t: 0 }))),
      t = GAME.t;
    /* a fall ends when the hips reach the ground */ if (c.st === 'down') {
      if (c.rd && !c._fell) {
        const P = c.rd.P,
          g = c.rd.g;
        if (P[1] - g < 0.3) {
          c._fell = 1;
          S.fall(c, me ? 1 : 0.8);
        }
      }
      return;
    }
    c._fell = 0;
    const sp = Math.abs(me ? PL.sp : c.sp || 0);
    if (sp < 0.35 || (me && (PL.air || PL.on || PL.sea || PL.low)) || c.st === 'ride' || c.st === 'drive' || c.st === 'sit') {
      if (me)
        for (const q of f) {
          q.up = false;
          q.lo = 9;
          q.hi = -9;
        }
      else c._u = undefined;
      return;
    }
    if (!me) {
      others(c, sp);
      return;
    }
    for (let i = 0; i < 2; i++) {
      const q = f[i],
        a = FOOT[i][0] * 3,
        h = WP[a + 1] - c.y;
      const k = 0.012;
      q.lo = Math.min(h, q.lo + (h - q.lo) * k);
      q.hi = Math.max(h, q.hi + (h - q.hi) * k);
      const R = q.hi - q.lo;
      if (R < 0.035) continue;
      const u = (h - q.lo) / R;
      if (u > 0.55) q.up = true;
      else if (q.up && u < 0.2 && t - q.t > 0.16) {
        q.up = false;
        q.t = t;
        S.feet++;
        const w = sp > 4.7 ? 1.05 : sp > 2.2 ? 0.72 : 0.4 + 0.1 * sp;
        S.foot(c, w, WP[FOOT[i][1] * 3], WP[FOOT[i][1] * 3 + 2]);
        if (sp > 2.6) S.shot(pick('cloth'), { g: 0.1, near: 1, cat: 'step', pri: 0.2 });
      }
    }
  }
  {
    const f = drawPerson;
    drawPerson = function (c, lod) {
      f(c, lod);
      watch(c);
    };
  }
  /* the game also asks for steps by distance; while the skeleton is walking those are left to it. Everything else (landing, climbing, a latch) is played */
  S.step = G(v => {
    if ((v === 0.8 || v === 0.45) && !PL.on && !PL.air && PL.sp > 0.5 && HUM.ready) return;
    if (PL.on) {
      S.shot(pick('cloth'), { g: 0.22 * v, near: 1, cat: 'step' });
      return;
    }
    if (v >= 0.95) {
      S.foot(PL.person, 1.15, PL.x, PL.z);
      S.shot(pick('fall'), { g: 0.3, near: 1, cat: 'hit', rate: 1.25 });
    } else if (v < 0.55) S.shot(pick('cloth'), { g: 0.4 * v, near: 1, cat: 'step' });
    else S.foot(PL.person, v * 0.9, PL.x, PL.z);
  });
  S.fall = G((p, w = 1) => {
    const g = S.ground(p.x, p.z, p.y),
      o = p === PL.person ? { near: 1 } : shotAt(p, { ref: 3, max: 45 });
    S.shot(pick('fall'), Object.assign({ g: 0.72 * w, cat: 'hit', pri: 1.5, rate: 0.93 + fxr() * 0.14 }, o));
    S.shot(pick('gr_' + g), Object.assign({ g: 0.5 * w, cat: 'hit', rate: 0.7 }, o));
    if (GU.uWet.value > 0.6 && g !== 'tile') S.shot(pick('gr_puddle'), Object.assign({ g: 0.45 * w, cat: 'water', rate: 0.75 }, o));
  });
  /* ---------- the old names, better things behind them ---------- */
  const at0 = { near: 1, cat: 'hit', pri: 2 };
  S.whoosh = G(v => {
    S.shot(pick('swing'), Object.assign({ g: 0.42 * v, rate: v > 0.8 ? 0.78 + fxr() * 0.1 : 1 + fxr() * 0.2 }, at0));
    S.shot(pick('cloth'), { g: 0.16 * v, near: 1, cat: 'step', pri: 0.3 });
  });
  S.punch = G(v => {
    S.shot(
      pick(v > 0.9 ? 'hit_bat' : fxr() < 0.4 ? 'hit_face' : 'hit_body'),
      Object.assign({ g: 0.95 * v, rate: 0.92 + fxr() * 0.16 }, at0),
    );
    if (v > 0.5 && fxr() < 0.5)
      S.shot(pick('grunt'), { g: 0.3 * v, near: 1, at: 0.05, bus: 'speech', cat: 'voice', rate: 0.9 + fxr() * 0.2 });
  });
  S.thud = G(v => {
    if (v < 0.15) {
      S.shot(pick('clink', 3), { g: 0.9 * v, near: 1, cat: 'hit' });
      return;
    }
    S.shot(pick('fall'), Object.assign({ g: 0.62 * v, rate: 1.05 + fxr() * 0.2 }, at0));
  });
  S.clank = G(v => S.shot(pick('tin'), Object.assign({ g: 0.75 * v, rate: 0.85 + fxr() * 0.35 }, at0)));
  S.crash = G(v => {
    S.shot(pick('crash'), Object.assign({ g: 0.3 + 0.75 * v, rate: 1.15 - 0.28 * v + fxr() * 0.08, pri: 3 }, { near: 1, cat: 'hit' }));
    if (v > 0.55) S.shot(pick('glass'), Object.assign({ g: 0.35 * v, at: 0.04, rate: 0.85 + fxr() * 0.2 }, at0));
  });
  S.glass = G(k => S.shot(pick(k < 0.6 ? 'crack' : 'glass'), Object.assign({ g: 0.55 * Math.max(0.5, k), rate: 0.9 + fxr() * 0.2 }, at0)));
  S.splash = G(v => {
    if (v < 0.5) S.shot(pick('gr_puddle'), Object.assign({ g: 0.3 + v, rate: 0.8 + fxr() * 0.3 }, at0));
    else S.shot(pick('plunge', 2), Object.assign({ g: Math.min(1, 0.8 * v), rate: 1.05 - 0.15 * v }, at0));
  });
  S.coins = G((v = 1) => S.shot(pick('coins', 3), Object.assign({ g: 0.5 * v }, at0)));
  S.bag = G((v = 1) => S.shot(pick('bag', 3), Object.assign({ g: 0.6 * v }, at0)));
  S.till = G((v = 1) => S.shot('till0', Object.assign({ g: 0.55 * v }, at0)));
  S.plate = G((v = 1) => S.shot(pick('steel'), Object.assign({ g: 0.4 * v }, at0)));
  /* a shutter somewhere: d metres away, or a place */ const shutter = G((d, down, x, z) => {
    const o = x !== undefined ? { x, z, ref: 4, max: 60, see: 1 } : { g: 1 };
    S.shot(
      pick('shutter', 2),
      Object.assign({ g: 0.8 * (x !== undefined ? 1 : sat(1 - d / 26) * 0.8), rate: 0.92 + fxr() * 0.16, cat: 'door' }, o),
    );
  });
  HOOK.load.push(async () => {
    S.shutter = shutter;
  });
  S.shutter = shutter;
  /* air at last, after a dive */ S.gasp = G(() => {
    S.shot('grunt' + (PL.person && PL.person.o && PL.person.o.k === 'f' ? 1 : 0), {
      g: 0.5,
      near: 1,
      rate: 1.25,
      bus: 'speech',
      cat: 'voice',
      pri: 2,
    });
    S.shot(pick('cloth'), { g: 0.8, near: 1, cat: 'step', rate: 0.7 });
  });
  /* money changing hands is heard as coins, once */ {
    const j = S.jingle;
    S.jingle = k => {
      j(k);
      if (k === 'money') S.coins(0.7);
    };
  }
}
