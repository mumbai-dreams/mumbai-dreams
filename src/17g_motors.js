/* ============================================================
   17g  ENGINES, TYRES, HORNS. Each engine is built from its own firing order: pressure pulses of the cylinders down a pipe of a
        certain length into its silencer, breath, valve ticks, knock of a diesel, the whine of a fan. One loop for every few hundred
        revs; while driving the two nearest are blended and their speed follows the crankshaft, so the pipe keeps its own voice
   ============================================================ */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, ding, bub, puff, wash, cut, wob, kload, loop, hit, pan2, clamp, lerp, room, sing, sat } = T,
    r = 32000;
  function motor(o, rpm, k) {
    /* k: place on the rev range 0..1 */
    const rev = 60 / rpm,
      cyc = rev * (o.two ? 1 : 2),
      nc = Math.max(o.two ? 24 : 10, Math.round((k < 0.1 ? 2.1 : 1.35) / cyc)),
      n = Math.round(nc * cyc * r),
      R = rng(o.seed + rpm),
      e = F(n),
      v = F(n),
      x = F(n),
      at = (c, p) => ((c + p) % nc) * cyc * r,
      L = lerp(0.45, 1, k),
      t1 = o.t1 * 0.001 * r,
      t2 = o.t2 * 0.001 * r,
      tn = 0.0022 * r,
      V = q => (Array.isArray(q) ? lerp(q[0], q[1], Math.sqrt(k)) : q);
    const put = (y, i, t, a) => {
      const m = Math.min(n, (t * 9) | 0),
        f = i - (i | 0);
      let j = i | 0;
      for (let q = 0; q < m; q++) {
        const u = Math.max(0, q - f) / t;
        y[(j + q) % n] += a * u * Math.exp(1 - u);
      }
    };
    for (let c = 0; c < nc; c++) {
      const wk = o.skip && R() < V(o.skip) ? R.r(0.18, 0.45) : 1;
      o.cyl.forEach((ca, q) => {
        const p = q / o.cyl.length + R.n() * 0.0035,
          i = at(c, p + 1e-6),
          a = ca * wk * (1 + R.n() * V(o.jit)) * (R() < (o.miss || 0) * (1 - k) ? 0.2 : 1);
        put(e, i, t1, a);
        put(e, i, t2, (-a * t1) / t2);
        put(v, i, tn, a);
        if (o.knock) {
          const kk = V(o.knock) * R.r(0.6, 1.3);
          for (const [f, d, g] of [
            [1150, 0.01, 0.6],
            [1930, 0.008, 1],
            [2870, 0.006, 0.7],
            [4200, 0.004, 0.4],
          ])
            ding(x, i, f * R.r(0.98, 1.02), d, kk * g * 0.5, r, true, R() * 6);
          puff(x, i, 1.1, kk * 0.5, 0.75, r, R);
        }
      });
      /* valves, tappets, chain */ const nt = o.cyl.length * 2;
      for (let q = 0; q < nt; q++) {
        const i = at(c, (q + 0.37) / nt + R.n() * 0.004),
          a = V(o.tick) * R.r(0.4, 1);
        ding(x, i, (q % 2 ? 2350 : 3150) * R.r(0.97, 1.03), 0.007, a, r, true, R() * 6);
        ding(x, i, 5200 * R.r(0.95, 1.05), 0.004, a * 0.6, r, true, R() * 6);
      }
    }
    /* down the pipe and back: the open end turns the pulse round */ {
      const D = Math.max(8, (((2 * o.pipe) / 500) * r) | 0),
        b = F(D);
      let p = 0,
        l = 0;
      for (let pass = 0; pass < 2; pass++)
        for (let i = 0; i < n; i++) {
          l += (b[p] - l) * 0.55;
          const y = e[i] - l * o.refl;
          b[p] = y;
          p = p + 1 === D ? 0 : p + 1;
          if (pass) e[i] = y;
        }
    }
    const raw = Float32Array.from(e);
    for (const [t, f, q, g] of o.eq) bq(e, t, f, q, r, g);
    bq(raw, 'hp', 500, 0.7, r);
    let pe = 0;
    for (let i = 0; i < n; i++) pe += e[i] * e[i];
    pe = Math.sqrt(pe / n);
    let l = 0;
    const hz = 1 - Math.exp((-TAU * o.hiss[1]) / r);
    let nv = 0;
    for (let i = 0; i < n; i++) nv += v[i];
    nv /= n;
    /* breath: rushing gas behind every pulse */ for (let i = 0; i < n; i++) {
      l += (R.n() - l) * hz;
      x[i] = x[i] * pe * 5 + e[i] + raw[i] * (o.leak || 0) + l * (v[i] * 0.7 + nv * 0.3) * V(o.hiss[0]) * pe * 9;
    }
    /* fan, turbo, belts: tones locked to the crank */ for (const [teeth, a] of o.whine || []) {
      const w = (TAU * teeth * nc * (o.two ? 1 : 2)) / n,
        g = V(a) * pe * 3;
      if (w > Math.PI * 0.9) continue;
      for (let i = 0; i < n; i++) x[i] += g * Math.sin(w * i + 0.4 * Math.sin(((TAU * i) / n) * 3));
    }
    if (o.fan) {
      const w = cut(
          wash(
            1 << 15,
            r,
            [
              [125, -6],
              [250, 0],
              [500, 0],
              [1000, -4],
              [2000, -10],
              [4000, -18],
            ],
            o.seed,
            1,
          ),
          n,
          3000,
        )[0],
        g = V(o.fan) * pe;
      for (let i = 0; i < n; i++) x[i] += w[i] * g;
    }
    if (o.top) bq(x, 'hs', 850, 0.6, r, o.top);
    bq(x, 'hp', o.hp || 22, 0.7, r);
    sat(x, 1.1 / (pe * 4 + 1e-9));
    return loop(r, [x], -23 + (o.lu || 0));
  }
  /* t1 t2: how fast the pressure rises and falls (ms) · pipe: metres · refl: how much comes back · eq: silencer and body · [idle, flat out] */
  const M = {
    /* old four-cylinder taxi: uneven, blowing a little at the joint, tappets you can count */ taxi: {
      rpm: [820, 1500, 2400, 3500, 4700],
      cyl: [1, 0.8, 1.07, 0.72],
      jit: [0.13, 0.06],
      miss: 0.03,
      t1: 0.9,
      t2: 4.5,
      pipe: 3.2,
      refl: 0.62,
      leak: 0.22,
      eq: [
        ['lp', 640, 0.8, 0],
        ['pk', 145, 1.2, 4],
        ['pk', 430, 1.4, 5],
      ],
      hiss: [[0.05, 0.11], 1500],
      tick: [0.11, 0.05],
      whine: [[23, [0.004, 0.02]]],
      top: 9,
      seed: 11,
    },
    /* rickshaw, two-stroke single: misses every other beat when it idles, rings in its little tin silencer, blower fan */ auto: {
      rpm: [1350, 2300, 3300, 4400, 5600],
      two: 1,
      cyl: [1],
      jit: [0.22, 0.08],
      skip: [0.46, 0.02],
      t1: 0.42,
      t2: 2.3,
      pipe: 0.78,
      refl: 0.7,
      leak: 0.25,
      eq: [
        ['pk', 320, 1.6, 7],
        ['pk', 790, 2, 5],
        ['pk', 1750, 2, 4],
        ['lp', 4300, 0.7, 0],
      ],
      hiss: [[0.1, 0.16], 2600],
      tick: [0.1, 0.05],
      whine: [
        [13, [0.01, 0.05]],
        [26, [0.004, 0.018]],
      ],
      hp: 45,
      top: 2,
      seed: 23,
    },
    /* city bus: six slow cylinders of diesel, a fan like a gale, a thread of turbo */ bus: {
      rpm: [620, 1050, 1550, 2200],
      cyl: [1, 0.92, 1.05, 0.96, 1.03, 0.88],
      jit: 0.06,
      t1: 1.6,
      t2: 7,
      pipe: 4.6,
      refl: 0.5,
      eq: [
        ['lp', 430, 0.8, 0],
        ['pk', 92, 1, 4],
        ['pk', 230, 1.3, 3],
      ],
      hiss: [[0.05, 0.1], 1100],
      tick: [0.03, 0.02],
      knock: [0.24, 0.1],
      whine: [
        [211, [0.002, 0.01]],
        [17, [0.006, 0.012]],
      ],
      fan: [0.35, 1.0],
      top: 2,
      seed: 37,
    },
    /* everyday 100 cc motorcycle */ bike: {
      rpm: [1350, 2800, 4500, 6500, 8500],
      cyl: [1],
      jit: [0.12, 0.05],
      miss: 0.04,
      t1: 0.6,
      t2: 3,
      pipe: 1.15,
      refl: 0.66,
      leak: 0.14,
      eq: [
        ['lp', 1700, 0.8, 0],
        ['pk', 190, 1.4, 5],
        ['pk', 540, 1.8, 5],
      ],
      hiss: [[0.06, 0.1], 2400],
      tick: [0.1, 0.05],
      hp: 35,
      top: 8,
      seed: 41,
    },
    /* the big old single that says dug-dug-dug */ bullet: {
      rpm: [900, 1700, 2700, 4000],
      cyl: [1],
      jit: [0.14, 0.06],
      miss: 0.05,
      t1: 1.3,
      t2: 7,
      pipe: 1.7,
      refl: 0.52,
      leak: 0.1,
      eq: [
        ['lp', 760, 0.8, 0],
        ['pk', 78, 1.1, 6],
        ['pk', 310, 1.5, 4],
      ],
      hiss: [[0.05, 0.1], 1500],
      tick: [0.08, 0.04],
      top: 8,
      seed: 53,
    },
    /* gearless scooter: soft, belt and fan */ scooter: {
      rpm: [1700, 3600, 5400, 7200],
      cyl: [1],
      jit: [0.1, 0.04],
      t1: 0.85,
      t2: 3.4,
      pipe: 0.95,
      refl: 0.6,
      eq: [
        ['lp', 950, 0.8, 0],
        ['pk', 170, 1.3, 4],
      ],
      hiss: [[0.05, 0.09], 1800],
      tick: [0.05, 0.03],
      whine: [[31, [0.004, 0.02]]],
      fan: [0.1, 0.35],
      hp: 35,
      top: 7,
      seed: 61,
    },
    /* modern petrol car: you hear almost nothing */ car: {
      rpm: [780, 1600, 2600, 3900, 5500],
      cyl: [1, 0.97, 1.02, 0.98],
      jit: 0.03,
      t1: 1.2,
      t2: 5,
      pipe: 3.6,
      refl: 0.55,
      eq: [
        ['lp', 270, 0.8, 0],
        ['pk', 110, 1, 3],
      ],
      hiss: [[0.03, 0.07], 900],
      tick: [0.035, 0.02],
      fan: [0.18, 0.35],
      top: 5,
      seed: 71,
    },
    /* four-cylinder diesel jeep */ jeep: {
      rpm: [800, 1500, 2300, 3300, 4200],
      cyl: [1, 0.9, 1.05, 0.87],
      jit: 0.06,
      t1: 1.25,
      t2: 5.5,
      pipe: 3.4,
      refl: 0.55,
      eq: [
        ['lp', 520, 0.8, 0],
        ['pk', 105, 1, 4],
        ['pk', 300, 1.4, 3],
      ],
      hiss: [[0.05, 0.1], 1300],
      tick: [0.03, 0.02],
      knock: [0.3, 0.12],
      whine: [[167, [0.002, 0.01]]],
      fan: [0.15, 0.5],
      top: 6,
      seed: 83,
    },
    /* small goods carrier, two diesel cylinders: tak-tak-tak */ tempo: {
      rpm: [950, 1700, 2600, 3600],
      cyl: [1, 0.84],
      jit: 0.09,
      t1: 1.0,
      t2: 4.6,
      pipe: 1.9,
      refl: 0.6,
      leak: 0.12,
      eq: [
        ['lp', 900, 0.8, 0],
        ['pk', 160, 1.2, 5],
        ['pk', 480, 1.5, 4],
      ],
      hiss: [[0.06, 0.11], 1700],
      tick: [0.03, 0.02],
      knock: [0.42, 0.18],
      fan: [0.1, 0.3],
      top: 6,
      seed: 97,
    },
  };
  make.MOTORS = M;
  for (const k in M)
    M[k].rpm.forEach((q, i) => {
      make['mot_' + k + i] = () => motor(M[k], q, i / (M[k].rpm.length - 1));
    });

  /* rubber on the road: strongest near 900 Hz; on a wet road the water hisses above it */
  make.tyre_dry = () =>
    loop(
      24000,
      wash(
        1 << 16,
        24000,
        [
          [63, -17],
          [125, -13],
          [250, -10],
          [500, -4],
          [1000, 0],
          [2000, -6],
          [4000, -15],
          [8000, -25],
        ],
        601,
        1,
      ),
    );
  make.tyre_wet = () =>
    loop(
      32000,
      wash(
        1 << 17,
        32000,
        [
          [125, -24],
          [250, -17],
          [500, -10],
          [1000, -4],
          [2000, 0],
          [4000, 0],
          [8000, -4],
          [15000, -12],
        ],
        602,
        1,
      ),
    );
  /* a sliding tyre sticks and slips about a thousand times a second, never quite evenly */ make.skid = () => {
    const n = 1 << 16,
      x = F(n),
      g = wob(n, 40, 603),
      h = wob(n, 9, 604),
      R = rng(605);
    for (const [f, a] of [
      [930, 1],
      [1085, 0.8],
      [1410, 0.35],
    ]) {
      let c = 0;
      const inc = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        inc[i] = f * (1 + 0.035 * g(i) + 0.03 * h(i));
        c += inc[i];
      }
      const fix = (Math.round(c / r) * r) / c;
      let p = 0;
      for (let i = 0; i < n; i++) {
        p += (inc[i] * fix) / r;
        for (let k = 1; k < 5; k++) x[i] += a * Math.sin(TAU * p * k) * [0, 1, 0.6, 0.3, 0.16][k] * (0.8 + 0.3 * h(i));
      }
    }
    const w = wash(
      n,
      r,
      [
        [500, -12],
        [1000, -2],
        [2000, 0],
        [4000, -6],
        [8000, -14],
      ],
      606,
      1,
    )[0];
    for (let i = 0; i < n; i++) x[i] += w[i] * 0.55;
    return loop(r, [x]);
  };
  /* loose panels, bolts, a tin number plate */ make.rattle = () => {
    const S = 3,
      n = r * S,
      x = F(n),
      R = rng(611);
    for (let c = 0; c < 26 * S; c++) {
      const t = R() * S;
      for (let k = 0, m = (1 + R() * 4) | 0; k < m; k++) {
        const i = ((t + k * R.r(0.012, 0.03)) % S) * r,
          a = R.r(0.1, 0.8);
        ding(x, i, R.lg(700, 3600), R.r(0.01, 0.035), a, r, true, R() * 6);
        puff(x, i, 0.8, a * 0.5, 0.7, r, R);
      }
    }
    bq(x, 'hp', 350, 0.7, r);
    return loop(r, [x]);
  };
  const one = (S, seed, fn, lu) => () => {
    const x = F((r * S) | 0),
      R = rng(seed);
    fn(x, R);
    return hit(r, [x], lu);
  };
  /* starting: the starter growls against each compression, then the first firings */
  const crank = (x, R, S, comp, f, a) => {
    const n = (S * r) | 0;
    let p = 0,
      q = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n,
        c = 0.5 + 0.5 * Math.sin((TAU * comp * i) / r - 1.4),
        g = f * (1 - 0.22 * c) * Math.min(1, u * 9 + 0.3);
      p += g / r;
      q += (g * 7.3) / r;
      const e = a * Math.min(1, i / 300) * Math.min(1, (n - i) / 900);
      x[i] +=
        e *
        ((0.5 + 0.5 * c) * (Math.sin(TAU * p) + 0.6 * Math.sin(TAU * 2 * p + 1) + 0.4 * Math.sin(TAU * 3 * p)) * 0.4 +
          0.09 * Math.sin(TAU * q) +
          0.05 * Math.sin(TAU * q * 2.01) +
          R.n() * 0.2 * c);
    }
    bq(x, 'lp', 3600, 0.7, r, 0, false);
  };
  make.start_old = one(
    1.15,
    621,
    (x, R) => {
      crank(x, R, 1.05, 5.4, 190, 1);
      for (let i = 0; i < 5; i++) {
        puff(x, (0.72 + i * 0.072) * r, 9, 0.5 + i * 0.12, 0.25, r, R, false, 1);
        ding(x, (0.72 + i * 0.072) * r, 88, 0.06, 0.9, r, false);
      }
    },
    -20,
  );
  make.start_new = one(
    0.62,
    622,
    (x, R) => {
      crank(x, R, 0.52, 9.5, 270, 0.8);
      for (let i = 0; i < 4; i++) ding(x, (0.33 + i * 0.05) * r, 95, 0.05, 0.5, r, false);
    },
    -23,
  );
  make.start_big = one(
    1.4,
    623,
    (x, R) => {
      crank(x, R, 1.2, 4.6, 150, 1);
      for (let i = 0; i < 6; i++) {
        ding(x, (0.75 + i * 0.09) * r, 62, 0.09, 1, r, false);
        puff(x, (0.75 + i * 0.09) * r, 12, 0.4, 0.2, r, R, false, 1);
      }
    },
    -20,
  );
  make.start_kick = one(
    0.62,
    624,
    (x, R) => {
      for (let i = 0; i < 13; i++) {
        const t = 0.01 + i * 0.013;
        ding(x, t * r, 1650 + i * 40, 0.012, 0.4, r, false);
        puff(x, t * r, 2, 0.4, 0.6, r, R, false);
      }
      puff(x, 0.16 * r, 40, 0.5, 0.3, r, R, false, 8);
      for (const t of [0.25, 0.33, 0.4, 0.46, 0.52]) {
        ding(x, t * r, 240, 0.03, 0.9, r, false);
        ding(x, t * r, 640, 0.02, 0.5, r, false);
        puff(x, t * r, 5, 0.6, 0.4, r, R, false);
      }
    },
    -20,
  );
  for (let v = 0; v < 3; v++)
    make['pop' + v] = one(
      0.28,
      631 + v,
      (x, R) => {
        let t = 0.003;
        for (let i = 0; i <= v; i++) {
          puff(x, t * r, 5, 1 - i * 0.3, 0.32, r, R, false, 0.4);
          ding(x, t * r, R.r(110, 170), 0.06, 1, r, false);
          ding(x, t * r, R.r(380, 620), 0.03, 0.5, r, false);
          t += R.r(0.05, 0.09);
        }
      },
      -19,
    );
  make.gear = one(
    0.2,
    635,
    (x, R) => {
      for (const [t, a] of [
        [0.002, 0.5],
        [0.055, 1],
      ]) {
        ding(x, t * r, 310, 0.03, a, r, false);
        ding(x, t * r, 1240, 0.02, a * 0.5, r, false);
        ding(x, t * r, 2650, 0.012, a * 0.3, r, false);
        puff(x, t * r, 3, a * 0.5, 0.45, r, R, false);
      }
    },
    -24,
  );
  /* air brakes let go, and the doors of a bus */ make.airbrake = one(
    1.0,
    641,
    (x, R) => {
      const n = x.length;
      for (let i = 0; i < n; i++) {
        const t = i / r;
        x[i] = R.n() * (Math.min(1, t / 0.004) * Math.exp(-t / 0.16) + 0.28 * Math.exp(-Math.pow((t - 0.42) / 0.09, 2)));
      }
      bq(x, 'hp', 1400, 0.7, r, 0, false);
      bq(x, 'pk', 5200, 0.8, r, 6, false);
      ding(x, 60, 210, 0.05, 0.5, r, false);
    },
    -20,
  );
  for (let v = 0; v < 2; v++)
    make['brakesq' + v] = one(
      1.3,
      645 + v,
      (x, R) => {
        const f = [2130, 2780][v];
        sing(
          x,
          0.02,
          1.15,
          u => f * (1 - 0.035 * u + 0.006 * Math.sin(u * 60)),
          u => Math.min(1, u * 7) * Math.pow(1 - u, 0.7) * (0.75 + 0.25 * Math.sin(u * 95)),
          [1, 0.35, 0.22, 0.06],
          r,
          R,
          { jit: 0.15 },
        );
        puff(x, r * 0.02, 300, 0.05, 0.5, r, R, false, 80);
      },
      -23,
    );
  /* wheels over a kerb or a hole */ for (let v = 0; v < 3; v++)
    make['bump' + v] = one(
      0.42,
      651 + v,
      (x, R) => {
        for (const t of [0.004, 0.06 + v * 0.02]) {
          const a = t < 0.01 ? 1 : 0.6;
          ding(x, t * r, 64 + v * 9, 0.11, a * 1.2, r, false);
          ding(x, t * r, 143, 0.07, a * 0.7, r, false);
          puff(x, t * r, 14, a * 0.5, 0.16, r, R, false, 1);
        }
        for (let i = 0; i < 9; i++) ding(x, (0.02 + R() * 0.16) * r, R.lg(900, 3400), 0.02, R() * 0.22, r, false, R() * 6);
      },
      -19,
    );
  /* doors: thin old steel, modern soft shut, a heavy cab, the folding doors of a bus, a side stand */
  const DOOR = {
    old: [
      [86, 0.09, 1],
      [205, 0.07, 0.7],
      [530, 0.05, 0.5],
      [1180, 0.04, 0.4],
      [2350, 0.03, 0.3],
    ],
    car: [
      [72, 0.1, 1.2],
      [165, 0.06, 0.7],
      [340, 0.03, 0.25],
    ],
    big: [
      [60, 0.12, 1.3],
      [138, 0.09, 0.9],
      [310, 0.06, 0.5],
      [880, 0.03, 0.2],
    ],
  };
  for (const k in DOOR) {
    make['door_' + k + '_o'] = one(
      0.42,
      661 + k.length,
      (x, R) => {
        /* latch, then the hinge */ for (const [t, a] of [
          [0.003, 0.8],
          [0.045, 0.5],
        ]) {
          ding(x, t * r, 1720, 0.012, a, r, false);
          ding(x, t * r, 3300, 0.008, a * 0.6, r, false);
          puff(x, t * r, 2, a * 0.6, 0.6, r, R, false);
        }
        if (k !== 'car')
          sing(
            x,
            0.09,
            0.26,
            u => 520 + 190 * u + 60 * Math.sin(u * 30),
            u => 0.05 * Math.sin(Math.PI * u),
            [1, 0.6, 0.5, 0.3],
            r,
            R,
            { rough: [47, 0.7], jit: 1 },
          );
        puff(x, 0.08 * r, 70, 0.05, 0.3, r, R, false, 30);
      },
      -24,
    );
    make['door_' + k + '_c'] = one(
      0.5,
      671 + k.length,
      (x, R) => {
        const i = 0.004 * r;
        for (const [f, d, a] of DOOR[k]) ding(x, i, f * R.r(0.98, 1.02), d, a, r, false);
        puff(x, i, k === 'car' ? 9 : 5, 0.8, k === 'car' ? 0.12 : 0.3, r, R, false);
        ding(x, 0.022 * r, 1500, 0.01, 0.35, r, false);
        puff(x, 0.022 * r, 2, 0.3, 0.55, r, R, false);
        if (k === 'old')
          for (let q = 0; q < 7; q++) ding(x, (0.05 + R() * 0.16) * r, R.lg(1100, 3900), 0.03, 0.16 * R(), r, false, R() * 6);
      },
      -18,
    );
  }
  make.door_bus = one(
    1.35,
    681,
    (x, R) => {
      const n = x.length;
      for (let i = 0; i < n; i++) {
        const t = i / r;
        x[i] = R.n() * 0.35 * (Math.min(1, t / 0.01) * Math.exp(-t / 0.3) + 0.3 * (t > 0.75 ? Math.exp(-(t - 0.75) / 0.12) : 0));
      }
      bq(x, 'hp', 1100, 0.7, r, 0, false);
      for (const t of [0.12, 0.3, 0.47, 0.8]) {
        ding(x, t * r, 190, 0.06, 0.6, r, false);
        ding(x, t * r, 930, 0.04, 0.4, r, false);
        puff(x, t * r, 6, 0.5, 0.35, r, R, false);
      }
    },
    -20,
  );
  make.stand = one(
    0.4,
    685,
    (x, R) => {
      for (const [t, a] of [
        [0.004, 0.5],
        [0.09, 1],
      ])
        for (const [f, d, g] of [
          [640, 0.05, 0.6],
          [1790, 0.07, 1],
          [3420, 0.05, 0.6],
          [5600, 0.03, 0.3],
        ])
          ding(x, t * r, f, d, a * g, r, false, R() * 6);
    },
    -23,
  );

  /* the street as a whole, for everything too far to be a voice of its own: sixteen vehicles of all kinds going by, each with its engine, tyres, bend in pitch */
  /* the engines and tyres made just before are kept until the street has used them */ const KEPT = {};
  for (const n in make)
    if (/^(mot_|tyre_)/.test(n)) {
      const f = make[n];
      make[n] = () => {
        const o = f();
        KEPT[n] = { r: o.r, c: [o.c[0].slice()] };
        return o;
      };
    }
  const passes = wet => () => {
    const q = 24000,
      S = 19,
      n = q * S,
      x = [F(n), F(n)],
      R = rng(wet ? 692 : 691),
      kept = n => KEPT[n] || (KEPT[n] = make[n]()),
      ty = kept(wet ? 'tyre_wet' : 'tyre_dry'),
      eng = (k, i) => (wet ? { r: q, c: [F(8)] } /* tyres drown them */ : kept('mot_' + k + i)),
      kinds = [
        'taxi',
        'taxi',
        'car',
        'car',
        'auto',
        'auto',
        'bike',
        'bike',
        'jeep',
        'tempo',
        'bus',
        'scooter',
        'taxi',
        'car',
        'bike',
        'auto',
        'car',
        'bullet',
      ],
      lv = { taxi: 1, car: 0.45, auto: 1.35, bike: 1.1, jeep: 0.9, tempo: 1.2, bus: 1.9, scooter: 0.7, bullet: 1.4 };
    kinds.forEach((k, j) => {
      const e = eng(k, Math.min(2, M[k].rpm.length - 2)),
        v = R.r(7, 13),
        side = j % 2 ? 1 : -1,
        lat = side > 0 ? R.r(9, 14) : R.r(16, 24),
        tc = ((j + R()) * S) / kinds.length,
        pr = R.r(0.8, 1.12),
        E0 = e.c[0],
        T0 = ty.c[0],
        me = E0.length,
        mt = T0.length;
      let pe = R() * me,
        pt = R() * mt,
        l = 0;
      const D = 7.5;
      for (let i = (-D * q) | 0; i < D * q; i++) {
        const t = i / q,
          X = side * v * t,
          d = Math.hypot(X, lat),
          g = (9 / d) * Math.min(1, (D - Math.abs(t)) / 2),
          vr = (X * side * v) / d,
          dp = 340 / (340 + vr);
        pe += (dp * pr * e.r) / q;
        while (pe >= me) pe -= me;
        pt += ((dp * ty.r) / q) * 0.95;
        while (pt >= mt) pt -= mt;
        const a = pe | 0,
          b = pt | 0,
          s = (wet ? 0 : E0[a] * lv[k] * 0.9) + (T0[b] * (wet ? 1.5 : k === 'bus' ? 1.1 : 0.6) * v) / 10;
        l += (s - l) * Math.min(1, (11 / d) * 2.2);
        const h = ((((tc * q + i) | 0) % n) + n) % n,
          p = clamp(X / d, -1, 1),
          P0 = Math.cos(((p + 1) * Math.PI) / 4),
          P1 = Math.sin(((p + 1) * Math.PI) / 4);
        x[0][h] += l * g * P0;
        x[1][h] += l * g * P1;
      }
    });
    room(x, q, 1.0, 0.18);
    if (wet) for (const n in KEPT) delete KEPT[n];
    return loop(q, x);
  };
  make.street = passes(0);
  make.street_wet = passes(1);
  /* the breath of the whole city from streets away */ make.roar = () => {
    const q = 16000,
      n = 1 << 18,
      x = wash(
        n,
        q,
        [
          [31, -9],
          [63, 0],
          [125, -2],
          [250, -6],
          [500, -9],
          [1000, -11],
          [2000, -20],
          [4000, -34],
        ],
        695,
        2,
        0.3,
      ),
      g = wob(n, 7, 696),
      h = wob(n, 9, 697),
      g2 = wob(n, 23, 698);
    for (let i = 0; i < n; i++) {
      x[0][i] *= 1 + 0.16 * g(i) + 0.06 * g2(i);
      x[1][i] *= 1 + 0.16 * h(i) + 0.06 * g2(i);
    }
    return loop(q, x);
  };
});

/* ---------- who sounds like what. lv: strength beside the others · horn: see HORNS · door, start: which knock · old: rattles, squeaks, pops ---------- */
const MOTORX = {
  taxi: { fam: 'taxi', lv: 0.62, door: 'old', start: 'old', horn: 'taxi', old: 0.8, tyre: 0.8 },
  auto: { fam: 'auto', lv: 0.66, door: '', start: 'kick', horn: 'auto', old: 0.7, tyre: 0.4 },
  bus: { fam: 'bus', lv: 0.95, door: 'bus', start: 'big', horn: 'bus', old: 0.6, tyre: 1.3, air: 1 },
  hatch: { fam: 'car', lv: 0.34, door: 'car', start: 'new', horn: 'car', old: 0.1, tyre: 0.8 },
  sedan: { fam: 'car', lv: 0.3, door: 'car', start: 'new', horn: 'car', old: 0, tyre: 0.8 },
  suv: { fam: 'jeep', lv: 0.42, door: 'car', start: 'new', horn: 'suv', old: 0.1, tyre: 1 },
  police: { fam: 'jeep', lv: 0.52, door: 'big', start: 'big', horn: 'suv', old: 0.4, tyre: 1 },
  tempo: { fam: 'tempo', lv: 0.68, door: 'big', start: 'old', horn: 'tempo', old: 0.7, tyre: 0.9 },
  bike: { fam: 'bike', lv: 0.56, door: 'stand', start: 'kick', horn: 'bike', old: 0.2, tyre: 0.35 },
  scooter: { fam: 'scooter', lv: 0.42, door: 'stand', start: 'new', horn: 'bike', old: 0.1, tyre: 0.3 },
  truck: { fam: 'bus', lv: 1.0, door: 'big', start: 'big', horn: 'tempo', old: 0.7, tyre: 1.4, air: 1, rate: 0.92 },
  trike: { fam: 'tempo', lv: 0.6, door: '', start: 'kick', horn: 'auto', old: 0.8, tyre: 0.4 },
  ambulance: { fam: 'jeep', lv: 0.5, door: 'big', start: 'big', horn: 'suv', old: 0.2, tyre: 1 },
  /* moved by legs and arms: no engine at all */ cycle: { fam: '', lv: 0.1, door: '', start: '', horn: 'bell', old: 0, tyre: 0.1 },
  handcart: { fam: '', lv: 0.1, door: '', start: '', horn: 'call', old: 0, tyre: 0.2 },
};
const MOTOR = (() => {
  const S = SND,
    T = S.tools,
    V = { own: null, L: [], max: 8, tokens: 2, n: 0 },
    FAM = { taxi: 5, auto: 5, bus: 4, bike: 5, bullet: 4, scooter: 4, car: 5, jeep: 5, tempo: 4 },
    RPM = {
      taxi: [820, 1500, 2400, 3500, 4700],
      auto: [1350, 2300, 3300, 4400, 5600],
      bus: [620, 1050, 1550, 2200],
      bike: [1350, 2800, 4500, 6500, 8500],
      bullet: [900, 1700, 2700, 4000],
      scooter: [1700, 3600, 5400, 7200],
      car: [780, 1600, 2600, 3900, 5500],
      jeep: [800, 1500, 2300, 3300, 4200],
      tempo: [950, 1700, 2600, 3600],
    };
  /* gears by speed (metres a second) for vehicles whose gearbox nobody works out */ const GEAR = {
    taxi: [0, 6, 12, 19, 40],
    auto: [0, 5, 9, 14, 24],
    bus: [0, 4.5, 9, 14, 30],
    bike: [0, 7, 13, 20, 50],
    bullet: [0, 8, 15, 23, 50],
    scooter: null,
    car: [0, 8, 15, 24, 60],
    jeep: [0, 6, 12, 20, 60],
    tempo: [0, 4, 8, 13, 30],
  };
  const kind = v => {
    const k =
      v._mx ||
      (v._mx = Object.assign(
        {},
        MOTORX[v.type] || MOTORX[{ taxi: 'taxi', auto: 'auto', bus: 'bus', bike: 'bike' }[v.H && v.H.eng]] || MOTORX.hatch,
      ));
    if (!k.set) {
      k.set = 1;
      const h = hash((v.id || 1) * 7919 + 13);
      if (v.type === 'bike' && h < 0.22) {
        k.fam = 'bullet';
        k.lv = 0.66;
      }
      k.rate = (k.rate || 1) * (0.93 + 0.14 * hash((v.id || 1) * 31 + 5));
      k.tone = 0.75 + 0.5 * hash((v.id || 1) * 17 + 3);
      k.sq = hash((v.id || 1) * 53 + 1);
    }
    return k;
  };
  V.kind = kind;
  /* revs 0..1 from speed, as an ear would guess them: up through the gears, a dip at each change */
  function revs(v, fam, dt) {
    const sp = Math.abs(v.v || 0),
      a = ((v.v || 0) - (v.sv ?? v.v ?? 0)) / Math.max(1e-3, dt);
    v.sv = v.v || 0;
    v.sa = damp(v.sa || 0, clamp(a, -6, 6), 5, dt);
    const D = v.D;
    if (D && Number.isFinite(D.rpm)) {
      v.sr = sat((D.rpm - 0.13) / 0.87);
      v.sg = D.g;
      return;
    }
    const g = GEAR[fam];
    let r;
    if (!g) r = sp < 0.4 ? 0 : sat(0.34 + sp / 26 + (v.sa > 0.2 ? 0.16 : 0));
    else {
      let i = v.sg || 0;
      const up = v.sa > 0.8 ? 1.06 : 0.86;
      while (i < g.length - 2 && sp > g[i + 1] * up) i++;
      while (i > 0 && sp < g[i] * (up - 0.22)) i--;
      if (i !== v.sg) {
        v.shT = 0.22;
        v.sg = i;
      }
      r = sp < 0.35 ? 0 : sat(0.1 + (0.82 * (sp - g[i] * 0.45)) / (g[i + 1] * 1.06 - g[i] * 0.45));
    }
    if (v.shT > 0) {
      v.shT -= dt;
      r *= 0.72;
    }
    v.sr = damp(v.sr ?? 0, r, 6, dt);
  }
  /* ---------- one engine with its tyres ---------- */
  function voice(v, own) {
    const C = S.C,
      k = kind(v),
      n = FAM[k.fam],
      B0 = BANK.buf('mot_' + k.fam + 0);
    if (!B0) return null;
    for (let i = 1; i < n; i++) if (!BANK.buf('mot_' + k.fam + i)) return null;
    const t = C.currentTime + 0.005,
      q = { v, k, own, fam: k.fam, g: [], s: [], w: 0, off: 0 };
    q.pan = C.createStereoPanner ? C.createStereoPanner() : null;
    q.out = T.gain(0);
    if (q.pan) {
      q.out.connect(q.pan);
      q.pan.connect(own ? S.bus.veh.in : S.bus.veh.out);
    } else q.out.connect(own ? S.bus.veh.in : S.bus.veh.out);
    q.lp = T.filt('lowpass', 3000, -3, q.out);
    q.mix = T.gain(1, q.lp);
    q.body = T.filt('peaking', 260 * k.tone, 1.1, q.lp);
    q.body.gain.value = 3;
    q.mix.disconnect();
    q.mix.connect(q.body);
    for (let i = 0; i < n; i++) {
      const s = C.createBufferSource(),
        g = T.gain(0, q.mix);
      s.buffer = BANK.buf('mot_' + k.fam + i);
      s.loop = true;
      s.connect(g);
      s.start(t, 0);
      q.s.push(s);
      q.g.push(g);
    }
    const tb = [BANK.buf('tyre_dry'), BANK.buf('tyre_wet')];
    q.tg = [T.gain(0, q.out), T.gain(0, q.out)];
    tb.forEach((b, i) => {
      if (!b) return;
      const s = C.createBufferSource();
      s.buffer = b;
      s.loop = true;
      s.connect(q.tg[i]);
      s.start(t, fxr() * b.duration * 0.9);
      q.s.push(s);
      if (i === 0) q.ts = s;
      else q.ws = s;
    });
    if (own && k.old) {
      const b = BANK.buf('rattle');
      if (b) {
        q.rg = T.gain(0, q.out);
        const s = C.createBufferSource();
        s.buffer = b;
        s.loop = true;
        s.connect(q.rg);
        s.start(t, fxr() * 2);
        q.s.push(s);
      }
    }
    v.snd = q;
    V.n++;
    return q;
  }
  function drop(q, fade = 0.12) {
    if (q.off) return;
    q.off = 1;
    const t = S.C.currentTime;
    T.to(q.out.gain, 0, fade / 3);
    for (const s of q.s)
      try {
        s.stop(t + fade + 0.05);
      } catch (e) {}
    q.s[0].onended = () => {
      (q.pan || q.out).disconnect();
    };
    if (q.v.snd === q) q.v.snd = null;
    V.n--;
  }
  const cv_ = { x: 0, z: 0, vx: 0, vz: 0, ok: 0 };
  function drive(q, dt, thr) {
    const v = q.v,
      k = q.k,
      R = RPM[k.fam],
      n = R.length,
      rate = k.rate,
      r = v.sr || 0,
      rpm = lerp(R[0], R[n - 1] * 1.06, r),
      tau = q.own ? 0.035 : 0.06;
    let dop = 1,
      g = 1,
      lp = 20000,
      pan = 0;
    if (!q.own) {
      const h = S.hear(v.x, v.z, k.fam === 'bus' ? 7.5 : 5.5, 105);
      g = h.g;
      lp = h.lp;
      pan = h.pan;
      q.b = damp(q.b ?? ((q.bt = 0), S.blocked(v.x, v.z)), q.bt || 0, 4, dt);
      g *= 1 - 0.6 * q.b;
      lp *= 1 - 0.8 * q.b;
      const dx = v.x - S.ear.x,
        dz = v.z - S.ear.z,
        d = Math.max(1, hyp(dx, dz)),
        vr = (((v.vx || 0) - cv_.vx) * dx + ((v.vz || 0) - cv_.vz) * dz) / d;
      dop = clamp(340 / (340 + vr), 0.84, 1.2);
    }
    /* the two loops nearest to these revs; all of them turn in step, so the blend never beats */ let i = 0;
    while (i < n - 2 && rpm > R[i + 1]) i++;
    const u = sat(Math.log(rpm / R[i]) / Math.log(R[i + 1] / R[i]));
    for (let j = 0; j < n; j++) {
      const w = j === i ? Math.pow(1 - u, 0.7) : j === i + 1 ? Math.pow(u, 0.7) : 0;
      if (Math.abs((q.g[j].w ?? -1) - w) > 0.004) {
        q.g[j].w = w;
        T.to(q.g[j].gain, w, tau);
      }
      T.to(q.s[j].playbackRate, (rpm / R[j]) * rate * dop, tau);
    }
    const lv = k.lv * (0.36 + 0.42 * r + 0.4 * thr * (0.45 + 0.55 * r)) * (v.D && v.D.stall > 0 ? 0 : 1),
      seat = q.own && NEARBY_SND.seal > 0.3 ? 1 : 0;
    T.to(q.mix.gain, lv, 0.05);
    T.to(q.lp.frequency, Math.min(lp, (q.own && seat ? 1500 : 1500 + 9000 * k.tone) * (0.45 + 0.55 * sat(thr * 0.8 + r * 0.5))), 0.05);
    T.to(q.out.gain, g * (q.own ? 2.2 : 2.5), q.w ? 0.06 : 0.1);
    q.w = 1;
    if (q.pan) T.to(q.pan.pan, pan, 0.06);
    const sp = Math.abs(v.v || 0),
      wet = smooth(0.35, 0.9, GU.uWet.value),
      fl = v.D && v.D.fl > 0.03 ? 1 + 6 * v.D.fl : 1,
      ty = k.tyre * Math.pow(Math.min(1.3, sp / 16), 1.35) * 0.62 * (seat ? 0.55 : 1);
    T.to(q.tg[0].gain, ty * (1 - 0.55 * wet), 0.08);
    T.to(q.tg[1].gain, ty * wet * 1.05 * fl, 0.08);
    if (q.ts) T.to(q.ts.playbackRate, (0.72 + 0.3 * Math.min(1.4, sp / 16)) * dop, 0.1);
    if (q.ws) T.to(q.ws.playbackRate, (0.8 + 0.22 * Math.min(1.4, sp / 16)) * dop, 0.1);
    if (q.rg) T.to(q.rg.gain, k.old * (0.1 * sat(sp / 16) + 0.55 * sat((Math.abs(v.pv || 0) + Math.abs(v.rv || 0)) * 0.9)), 0.04);
    q.lvl = lv * g;
  }

  /* ---------- horns: a steel tongue, a pipe or a disc that rings near 3 kHz. f: notes, pk: where it shouts, k: brightness ---------- */
  const HORNS = {
      taxi: [
        { f: [398, 502], pk: 2350, k: 0.9 },
        { f: [434], pk: 2700, k: 1 },
        { f: [371, 466], pk: 1900, k: 0.7 },
      ],
      auto: [
        { f: [622], pk: 3150, k: 1 },
        { f: [548, 655], pk: 2900, k: 0.9 },
        { f: [236], pk: 880, k: 0.5, bulb: 1 },
      ],
      bike: [
        { f: [742], pk: 3600, k: 1 },
        { f: [655], pk: 3200, k: 0.9 },
      ],
      car: [
        { f: [421, 506], pk: 1550, k: 0.55 },
        { f: [440, 554], pk: 1750, k: 0.6 },
        { f: [403, 482], pk: 1400, k: 0.5 },
      ],
      suv: [
        { f: [352, 440], pk: 1350, k: 0.5 },
        { f: [370, 466], pk: 1500, k: 0.55 },
      ],
      bus: [
        { f: [220, 277, 330], pk: 780, k: 0.45 },
        { f: [207, 262], pk: 700, k: 0.45 },
      ],
      tempo: [{ f: [392, 494], pk: 1500, k: 0.8 }],
    },
    WAVE = new Map();
  /* the musical pressure horn of lorries, and of anyone who has one fitted: notes in a row */ const MEL = {
      taxi: [0, 4, 7, 4, 9, 7, 4, 7],
      auto: [0, 3, 0, 3, 7, 3, 0, 3],
      bus: [0, 5, 9, 12, 9, 5, 9, 12],
      car: [0, 4, 7, 12, 7, 4, 7, 12],
      bike: [0, 2, 4, 7, 4, 2, 4, 7],
      tempo: [0, 7, 4, 7, 12, 7, 4, 7],
      foot: [0],
    },
    BASE = { taxi: 392, auto: 523, bus: 262, car: 440, bike: 587, tempo: 349, foot: 392 };
  const wave = (f, h) => {
    const key = Math.round(f) + ':' + h.pk;
    let w = WAVE.get(key);
    if (!w) {
      const n = 42,
        re = new Float32Array(n),
        im = new Float32Array(n),
        R = RNG(Math.round(f) + h.pk);
      for (let i = 1; i < n; i++) {
        const q = f * i,
          a =
            Math.pow(i, -(1.15 - 0.55 * h.k)) * (1 + 5.5 * h.k * Math.exp(-Math.pow(Math.log2(q / h.pk) / 0.55, 2))) * (q > 7000 ? 0.3 : 1),
          p = R() * TAU;
        re[i] = a * Math.cos(p);
        im[i] = a * Math.sin(p);
      }
      w = S.C.createPeriodicWave(re, im);
      WAVE.set(key, w);
    }
    return w;
  };
  function blow(h, pit, dst, t, len, g) {
    /* one press of the button; len = 0: until told */ const C = S.C,
      e = T.gain(0, dst),
      os = h.f.map((f, i) => {
        const o = C.createOscillator(),
          F = f * pit;
        o.setPeriodicWave(wave(f, h));
        o.connect(e);
        o.start(t);
        o.frequency.setValueAtTime(F * (h.bulb ? 1.1 : 0.955), t);
        o.frequency.linearRampToValueAtTime(F * (1 + i * 0.0013), t + (h.bulb ? 0.05 : 0.024));
        if (len) {
          o.frequency.setValueAtTime(F, t + len);
          o.frequency.linearRampToValueAtTime(F * (h.bulb ? 0.86 : 0.97), t + len + 0.045);
          o.stop(t + len + 0.12);
        }
        return o;
      }),
      p = g / Math.sqrt(h.f.length);
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(p, t + 0.011);
    e.gain.setTargetAtTime(p * 0.82, t + 0.02, 0.06);
    if (len) {
      e.gain.setValueAtTime(p * 0.82, t + len);
      e.gain.setTargetAtTime(0, t + len, 0.013);
    }
    const b = { e, os, end: null };
    os[0].onended = () => {
      e.disconnect();
      b.end && b.end();
    };
    return b;
  }
  const hornOf = v => {
    const L = HORNS[kind(v).horn] || HORNS.car,
      h = hash((v.id || 3) * 101 + 7);
    return [L[Math.min(L.length - 1, (h * h * L.length * 1.15) | 0)], 0.955 + 0.09 * hash((v.id || 3) * 13 + 1)];
  };
  /* your own, for as long as you hold it */ let H = null;
  S.hornOn = (on, v) => {
    if (!S.ok) return;
    const C = S.C,
      t = C.currentTime;
    if (on && !H) {
      const tune_ = !v || !v.type || v.type === 'tempo' || v.type === 'truck',
        g = T.gain(1, S.bus.veh.in);
      if (tune_) {
        const e = v && v.H ? (v.type ? 'tempo' : v.H.eng) : 'taxi',
          lp = T.filt('lowpass', 3400, -3, g),
          h = { f: [1], pk: 1500, k: 0.8 },
          o = [1, 1.26].map((m, i) => {
            const q = C.createOscillator();
            q.setPeriodicWave(wave(BASE[e] || 392, h));
            q.connect(T.gain(i ? 0.11 : 0.24, lp));
            q.frequency.value = (BASE[e] || 392) * m;
            q.start(t);
            return q;
          });
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(1, t + 0.015);
        H = { g, o, k: MEL[e] ? e : 'taxi', i: 0, t };
        S.hornTick();
      } else {
        const [h, p] = hornOf(v),
          lp = T.filt('lowpass', 7500, -3, g),
          b = blow(h, p, lp, t + 0.002, 0, 0.29);
        H = { g, o: b.os, e: b.e };
      }
    } else if (!on && H) {
      const h = H;
      H = null;
      T.to(h.g.gain, 0, 0.016);
      for (const o of h.o) {
        try {
          o.frequency.setTargetAtTime(o.frequency.value * 0.965, t, 0.02);
        } catch (e) {}
        o.stop(t + 0.16);
      }
      h.o[0].onended = () => h.g.disconnect();
    }
  };
  S.hornTick = () => {
    const h = H;
    if (!h || !h.k) return;
    const C = S.C,
      m = MEL[h.k],
      st = 0.102;
    if (h.t < C.currentTime - 0.3) h.t = C.currentTime;
    while (h.t < C.currentTime + 0.25) {
      const f = BASE[h.k] * Math.pow(2, m[h.i % m.length] / 12);
      h.o[0].frequency.setValueAtTime(f, h.t);
      h.o[1].frequency.setValueAtTime(f * 1.26, h.t);
      h.g.gain.setValueAtTime(0.55, h.t + st * 0.86);
      h.g.gain.linearRampToValueAtTime(1, h.t + st);
      h.t += st;
      h.i++;
    }
  };
  /* the others: never two alike, never all the time. A purse of horn presses fills slowly; near ones may always speak */
  const STYLE = {
    taxi: [[0.1, 0.07, 0.1], [0.34], [0.09, 0.06, 0.09, 0.06, 0.2], [0.16]],
    auto: [[0.07, 0.05, 0.07, 0.05, 0.07], [0.22], [0.06, 0.05, 0.16], [0.09, 0.06, 0.09]],
    bus: [[0.62], [0.28, 0.12, 0.75], [0.9]],
    car: [[0.22], [0.12, 0.08, 0.13], [0.45]],
    suv: [[0.3], [0.14, 0.09, 0.3]],
    bike: [[0.08, 0.06, 0.08], [0.07, 0.05, 0.07, 0.05, 0.13], [0.18]],
    tempo: [[0.35, 0.08, 0.35], [0.5]],
  };
  S.horn3D = v => {
    if (!S.ok || !v) return;
    {
      const q = kind(v).horn;
      if (q === 'bell' || q === 'call') {
        if (S.C.currentTime < (v.hnT || 0)) return;
        v.hnT = S.C.currentTime + 3 + fxr() * 3;
        S.shot(q === 'bell' ? 'bell_cycle' : 'shout' + ((fxr() * 3) | 0) * 2, {
          x: v.x,
          z: v.z,
          ref: q === 'bell' ? 4 : 3,
          max: 60,
          g: 0.5,
          bus: 'veh',
          cat: 'horn',
          rate: 0.92 + fxr() * 0.16,
        });
        return;
      }
    }
    const h0 = S.hear(v.x, v.z, 6, 150),
      d = h0.d,
      k = kind(v),
      t = S.C.currentTime;
    if (h0.g < 0.006 || t < (v.hnT || 0)) return;
    if (d > 13) {
      if (V.tokens < 1) return;
      V.tokens -= 1;
    }
    v.hnT = t + 1.4 + fxr() * 2.5;
    const w = S.blocked(v.x, v.z),
      calm = S.calm ? 0.34 : 1,
      g = Math.min(0.32, 0.37 * h0.g) * calm * (1 - 0.5 * w) * (k.horn === 'bus' ? 1.15 : 1),
      rec = S.may('horn', 2 - d / 80, g, 1.6);
    if (!rec) return;
    const p = S.C.createStereoPanner ? S.C.createStereoPanner() : T.gain(1);
    if (p.pan) p.pan.value = h0.pan;
    p.connect(S.bus.veh.out);
    let lb = null;
    const lp = T.filt('lowpass', Math.max(700, Math.min(7500, h0.lp) * (1 - 0.75 * w)), -3, p),
      P = STYLE[k.horn] || STYLE.car,
      s = P[((hash((v.id || 1) * 3 + 11) * P.length + (fxr() < 0.3 ? 1 : 0)) | 0) % P.length],
      [hn, pit] = hornOf(v);
    let T0 = t + d / 340;
    if (k.horn === 'tempo' && fxr() < 0.6) {
      const m = MEL.tempo,
        n = 6 + ((fxr() * 6) | 0);
      for (let i = 0; i < n; i++) lb = blow({ f: [349 * Math.pow(2, m[i % 8] / 12)], pk: 1500, k: 0.8 }, pit, lp, T0 + i * 0.104, 0.085, g);
      T0 += n * 0.104;
    } else
      for (let i = 0; i < s.length; i += 2) {
        const len = s[i] * (0.85 + fxr() * 0.4);
        lb = blow(hn, pit, lp, T0, len, g);
        T0 += len + (s[i + 1] || 0) + 0.02;
      }
    rec.t = T0 + 0.1;
    rec.stop = () => T.to(lp.frequency, 60, 0.02);
    if (lb) lb.end = () => p.disconnect();
  };
  /* the horns of streets you cannot see: only their dullest part gets here */
  S.farHorn = () => {
    if (!S.ok) return;
    const L = ['taxi', 'taxi', 'auto', 'auto', 'car', 'car', 'bike', 'bus', 'tempo'],
      k = L[(fxr() * L.length) | 0],
      h = HORNS[k][(fxr() * HORNS[k].length) | 0],
      s = STYLE[k][(fxr() * STYLE[k].length) | 0],
      g = (0.011 + 0.034 * fxr() * fxr()) * (S.calm ? 0.5 : 1),
      rec = S.may('far', 0.2, g, 1.5);
    if (!rec) return;
    const p = S.C.createStereoPanner ? S.C.createStereoPanner() : T.gain(1);
    if (p.pan) p.pan.value = fxr() * 1.5 - 0.75;
    p.connect(S.bus.veh.out);
    const lp = T.filt('lowpass', 750 + fxr() * 1100, -3, p);
    let t = S.C.currentTime + 0.02;
    const pit = 0.95 + fxr() * 0.1;
    let lb = null;
    for (let i = 0; i < s.length; i += 2) {
      lb = blow(h, pit, lp, t, s[i], g);
      t += s[i] + (s[i + 1] || 0) + 0.02;
    }
    if (lb) lb.end = () => p.disconnect();
  };

  /* ---------- sirens: our own patterns. Police: three quick hoots up, one long slide down. Ambulance: two notes and a lift ---------- */
  const SIR = [];
  S.sirens = true;
  function siren(i) {
    if (SIR[i]) return SIR[i];
    const C = S.C,
      q = { v: null, t: 0 };
    q.p = C.createStereoPanner ? C.createStereoPanner() : T.gain(1);
    q.p.connect(S.bus.veh.out);
    q.g = T.gain(0, q.p);
    q.lp = T.filt('lowpass', 5000, -3, q.g);
    q.bp = T.filt('peaking', 1500, 0.9, q.lp);
    q.bp.gain.value = 7;
    q.a = T.gain(0.5, q.bp);
    const re = new Float32Array(24),
      im = new Float32Array(24);
    for (let k = 1; k < 24; k++) im[k] = Math.pow(k, -1.05) * (k % 2 ? 1 : 0.55);
    q.o = C.createOscillator();
    q.o.setPeriodicWave(C.createPeriodicWave(re, im));
    q.o.frequency.value = 600;
    q.o.connect(q.a);
    q.o.start();
    return (SIR[i] = q);
  }
  function sirens(dt) {
    const t = S.C.currentTime,
      L = [];
    for (const v of VEHS)
      if (v.siren && !v.gone && (v.type === 'police' || v.type === 'ambulance' || v.ai === 'chase')) {
        const d = hyp(v.x - S.ear.x, v.z - S.ear.z);
        if (d < 420) L.push([d, v]);
      }
    L.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < 2; i++) {
      const e = L[i];
      if (!e) {
        if (SIR[i] && SIR[i].v) {
          SIR[i].v = null;
          T.to(SIR[i].g.gain, 0, 0.15);
        }
        continue;
      }
      const q = siren(i),
        v = e[1];
      if (q.v !== v) {
        q.v = v;
        q.t = t;
      }
      const h = S.hear(v.x, v.z, 12, 420),
        w = (q.w = damp(q.w || 0, S.blocked(v.x, v.z), 3, dt));
      T.to(q.g.gain, 0.3 * h.g * (1 - 0.5 * w) * (S.calm ? 0.5 : 1) * (i ? 0.6 : 1), 0.1);
      T.to(q.p.pan || q.p.gain, q.p.pan ? h.pan : 1, 0.1);
      T.to(q.lp.frequency, h.lp * (1 - 0.7 * w), 0.1);
      if (q.t < t - 0.5) q.t = t;
      const f = q.o.frequency,
        a = q.a.gain,
        on = (T0, d) => {
          a.setValueAtTime(0, T0);
          a.linearRampToValueAtTime(0.5, T0 + 0.02);
          a.setValueAtTime(0.5, T0 + d - 0.03);
          a.linearRampToValueAtTime(0, T0 + d);
        };
      while (q.t < t + 0.4) {
        if (v.type === 'ambulance') {
          for (const [o, d, f0, f1] of [
            [0, 0.42, 660, 660],
            [0.44, 0.42, 880, 880],
            [0.88, 0.6, 740, 1110],
          ]) {
            f.setValueAtTime(f0, q.t + o);
            f.linearRampToValueAtTime(f1, q.t + o + d);
            on(q.t + o, d);
          }
          q.t += 1.62;
        } else {
          const n = e[0] < 22 ? 5 : 3;
          for (let k = 0; k < n; k++) {
            const o = k * 0.235;
            f.setValueAtTime(610 + 40 * k, q.t + o);
            f.exponentialRampToValueAtTime(1120 + 45 * k, q.t + o + 0.19);
            on(q.t + o, 0.205);
          }
          const o = n * 0.235 + 0.04;
          f.setValueAtTime(1240, q.t + o);
          f.exponentialRampToValueAtTime(565, q.t + o + 1.25);
          on(q.t + o, 1.27);
          q.t += o + 1.45;
        }
      }
    }
  }

  /* ---------- doors, starting, stopping ---------- */
  let last = null,
    sk = null;
  S.door = v => {
    if (!S.ok) return;
    v = v && v.type ? v : PL.on || (last && hyp(last.x - PL.x, last.z - PL.z) < 6 ? last : null);
    let x = PL.x,
      z = PL.z;
    if (!v) {
      let b = 60;
      for (const q of VEHS) {
        const d = hyp(q.x - S.ear.x, q.z - S.ear.z);
        if (d < b && q.S && !q.S.craft) {
          b = d;
          v = q;
        }
      }
    }
    if (v) {
      x = v.x;
      z = v.z;
    }
    const k = v ? kind(v).door : 'old',
      o = { x, z, ref: 4, max: 45, cat: 'door', bus: 'fx', near: PL.on === v || hyp(x - PL.x, z - PL.z) < 4, see: 1 };
    if (k === 'bus') S.shot('door_bus', Object.assign({ g: 0.75 }, o));
    else if (k === 'stand') S.shot('stand', Object.assign({ g: 0.55 }, o));
    else if (k) {
      S.shot('door_' + k + '_o', Object.assign({ g: 0.6 }, o));
      S.shot('door_' + k + '_c', Object.assign({ g: 0.95, at: 0.34, rate: 0.97 + fxr() * 0.06 }, o));
    } else S.shot('gear', Object.assign({ g: 0.5 }, o));
  };
  S.engine = v => {
    if (!v) {
      V.hold = V.want = null;
      if (V.own) {
        const q = V.own;
        V.own = null;
        last = q.v;
        if (V.dead) drop(V.dead, 0.05);
        if (RUNS(q.v)) {
          drop(q);
          return;
        }
        q.dying = 0.45;
        V.dead = q;
      }
      return;
    }
    if (v.S && v.S.craft) return;
    last = v;
    if (!kind(v).fam) return;
    V.hold = V.want = v;
    V.cold = v.eon || v.ai === 'lane' ? 0 : 1;
  };
  S.engTick = (v, thr, dt) => {
    V.thr = thr;
  };
  S.skid = k => {
    V.skid = k;
  };
  S.crank = v => {
    if (!S.ok || S.C.currentTime < (V.ck || 0)) return;
    const k = kind(v);
    V.ck = S.C.currentTime + 1.05;
    S.shot('start_' + k.start, { g: 0.6, near: 1, bus: 'veh', cat: 'door', len: k.start === 'big' ? 0.75 : k.start === 'old' ? 0.7 : 0.3 });
  };
  /* a wheel drops into a hole or over a hump, yours or a neighbour's; k: how hard, about 0..1.5 */ S.susp = (v, k) => {
    if (!S.ok || !v || !(k > 0.08)) return;
    const t = S.C.currentTime;
    if (t < (v.bpT || 0)) return;
    v.bpT = t + 0.16;
    const f = kind(v),
      me = v === PL.on || v === V.hold,
      r = (f.fam === 'bus' ? 0.8 : f.fam === 'bike' || f.fam === 'scooter' ? 1.25 : 1) * (0.93 + fxr() * 0.14);
    S.shot(
      'bump' + ((fxr() * 3) | 0),
      Object.assign(
        { g: Math.min(0.95, 0.2 + k * 0.55) * (me ? 1 : 0.6), rate: r, bus: 'veh', cat: 'hit' },
        me ? { near: 1 } : { x: v.x, z: v.z, ref: 4, max: 40, see: 1, pri: 0.5 },
      ),
    );
  };
  S.gear = () => S.shot('gear', { g: 0.42, near: 1, bus: 'veh', cat: 'door', pri: 0.5, rate: 0.9 + fxr() * 0.2 });

  const RUNS = v =>
    v !== PL.on &&
    v !== V.hold &&
    !v.gone &&
    kind(v).fam &&
    !v.dead &&
    !(v.S && v.S.craft) &&
    (v.ai === 'lane' || (v.ai === 'dyn' && v.driver) || v.ai === 'chase' || v.ai === 'rocky' || v.script || v.idling);
  let tp = 0;
  function tick(dt) {
    if (!S.ok || !GAME.on || GAME.paused) return;
    const C = S.C,
      E = S.ear;
    if (dt > 0) {
      if (cv_.ok) {
        const vx = (E.x - cv_.x) / dt,
          vz = (E.z - cv_.z) / dt;
        if (hyp(vx, vz) < 70) {
          cv_.vx = damp(cv_.vx, vx, 8, dt);
          cv_.vz = damp(cv_.vz, vz, 8, dt);
        } else cv_.vx = cv_.vz = 0;
      }
      cv_.x = E.x;
      cv_.z = E.z;
      cv_.ok = 1;
    }
    V.tokens = Math.min(3, V.tokens + dt * 0.42 * (0.3 + 0.7 * S.rush()) * (S.calm ? 0.25 : 1));
    /* yours */ const me = PL.on || V.hold;
    if (me && !(me.S && me.S.craft) && kind(me).fam && V.want !== me && (!V.own || V.own.v !== me)) S.engine(me);
    if (V.want) {
      const v = V.want;
      if (V.cold) {
        if (V.cold === 1) {
          const k = kind(v);
          S.shot('start_' + k.start, { g: 0.62, near: 1, bus: 'veh', cat: 'door', pri: 3, at: 0.12 });
          V.cold = 2;
          V.ct = { old: 0.85, new: 0.42, big: 1.0, kick: 0.42 }[k.start];
        } else if ((V.ct -= dt) < 0) V.cold = 0;
      }
      if (!V.cold) {
        if (V.own && V.own.v !== v) drop(V.own);
        if (v.snd) drop(v.snd);
        const q = voice(v, true);
        if (q) {
          V.own = q;
          V.want = null;
          v.eon = 1;
          v.sr = 0.42;
          v.blip = 0.35;
        }
      }
    }
    if (V.own && V.own.v !== me && !V.want) {
      S.engine(null);
    }
    const o = V.own;
    if (o) {
      const v = o.v,
        th = v.D && v.D.thr !== undefined ? (v.D.sh > 0 ? 0 : v.D.thr) : v.shT > 0 ? 0 : V.thr || 0,
        g0 = v.sg;
      revs(v, o.fam, dt);
      if (v.blip > 0) {
        v.blip -= dt;
        v.sr = Math.max(v.sr, 0.3 * sat(v.blip * 5));
      }
      if (Math.abs(v.v || 0) < 0.5 && !v.D) v.sr = damp(v.sr, 0.55 * (V.thr || 0), 6, dt);
      if (g0 !== undefined && v.sg !== g0 && Math.abs(v.v || 0) > 0.4 && o.fam !== 'scooter') S.gear();
      drive(o, dt, th);
      const k = o.k;
      /* off the throttle at high revs the old ones spit */ if (o.pt > 0.7 && th < 0.1 && v.sr > 0.55 && fxr() < k.old * 0.5)
        S.shot('pop' + ((fxr() * 3) | 0), { g: 0.34, near: 1, bus: 'veh', cat: 'hit', rate: 0.9 + fxr() * 0.3, at: 0.05 });
      o.pt = th;
      /* kerbs and holes */ const vy = dt > 0 ? (v.y0 - (o.y ?? v.y0)) / dt : 0,
        kick = Math.abs((v.pv || 0) - (o.pv || 0)) + Math.abs(vy - (o.vy || 0)) * 0.25;
      o.y = v.y0;
      o.vy = vy;
      o.pv = v.pv || 0;
      o.bt = (o.bt || 0) - dt;
      if (kick > 0.32 && o.bt < 0 && Math.abs(v.v || 0) > 1.2) {
        o.bt = 0.22;
        S.susp(v, kick);
      }
      /* the last metre before standing still */ const sp = Math.abs(v.v || 0);
      if ((o.sp || 0) > 1.0 && sp <= 1.0 && v.brake) {
        if (k.air) S.shot('airbrake', { g: 0.42, near: 1, bus: 'veh', cat: 'door', at: 0.25 });
        if (k.old > 0.3 && fxr() < k.old * 0.55)
          S.shot('brakesq' + ((fxr() * 2) | 0), { g: 0.16, near: 1, bus: 'veh', cat: 'hit', rate: 0.9 + fxr() * 0.2, len: 0.7 });
      }
      o.sp = sp;
      /* sliding rubber: it sings on dry road, only rushes on wet */ sk = sk || [
        S.bed('skid', { near: 1, bus: 'veh' }),
        S.bed('tyre_wet', { near: 1, bus: 'veh' }),
      ];
      const s = V.skid || 0,
        w = smooth(0.35, 0.85, GU.uWet.value);
      sk[0].set(s > 0.02 ? 0.62 * s * (1 - 0.8 * w) : 0, 0, 9000, 0.05, 0.85 + 0.25 * s);
      sk[1].set(s > 0.02 ? 0.5 * s * w : 0, 0, 12000, 0.06, 1.1);
    } else if (sk && sk[0].g) {
      sk[0].set(0);
      sk[1].set(0);
    }
    if (V.dead) {
      const q = V.dead;
      q.dying -= dt;
      q.v.sr = 0;
      T.to(q.out.gain, 0, 0.12);
      if (!q.dc) {
        q.dc = 1;
        q.s.forEach(s => T.to(s.playbackRate, 0.35, 0.16));
        q.v.eon = 0;
      }
      if (q.dying < 0) {
        drop(q, 0.05);
        V.dead = null;
      }
    }
    /* the nearest of the rest, each keeping its voice while it matters */
    if ((tp -= dt) < 0) {
      tp = 0.12;
      V.max = [4, 6, 8, 10][Q.level] ?? 8;
      const L = [];
      for (const v of VEHS) {
        if (!RUNS(v)) {
          if (v.ai === 'parked' || v.ai === 'mine') v.eon = 0;
          if (v.snd && v.snd !== V.own && v.snd !== V.dead) drop(v.snd);
          continue;
        }
        v.eon = 1;
        const h = S.hear(v.x, v.z, 5.5, 105);
        if (h.g < 0.012) {
          if (v.snd) drop(v.snd);
          continue;
        }
        L.push([h.g * kind(v).lv * (v.snd ? 1.3 : 1) * (0.6 + Math.min(1, Math.abs(v.v || 0) / 8)), v]);
      }
      L.sort((a, b) => b[0] - a[0]);
      L.forEach((e, i) => {
        const v = e[1];
        if (i >= V.max) {
          if (v.snd) drop(v.snd);
        } else if (!v.snd) {
          v.sr = v.sr ?? 0.2;
          voice(v, false);
        }
      });
      V.L = V.L.filter(q => !q.off && VEHS.includes(q.v));
      for (const e of L.slice(0, V.max)) if (e[1].snd && !V.L.includes(e[1].snd)) V.L.push(e[1].snd);
    }
    let ob = 0;
    V.fr = (V.fr || 0) + 1;
    const d1 = dt;
    for (let i = 0; i < V.L.length; i++) {
      const q = V.L[i];
      if (q.off) continue;
      const v = q.v;
      if (!VEHS.includes(v)) {
        drop(q);
        continue;
      }
      /* the others are looked at every second picture, turn and turn about */ q.dt = (q.dt || 0) + d1;
      if ((V.fr + i) % 2 && q.w) continue;
      const dt = q.dt;
      q.dt = 0;
      revs(v, q.fam, dt);
      if (ob < 2 && (q.bc = (q.bc || fxr()) - dt) < 0) {
        q.bc = 0.35;
        q.bt = S.blocked(v.x, v.z);
        ob++;
      }
      const sp = Math.abs(v.v || 0);
      drive(q, dt, sat(0.22 + (v.sa || 0) / 2.4));
      if ((q.sp || 0) > 0.7 && sp <= 0.7 && (v.sa || 0) < -0.3) {
        if (q.k.air) S.shot('airbrake', { x: v.x, z: v.z, ref: 6, max: 60, g: 0.4, bus: 'veh', cat: 'door', at: 0.2 });
        else if (q.k.old > 0.5 && q.k.sq < 0.4)
          S.shot('brakesq' + (q.k.sq < 0.2 ? 0 : 1), {
            x: v.x,
            z: v.z,
            ref: 5,
            max: 55,
            g: 0.17,
            bus: 'veh',
            cat: 'hit',
            rate: 0.9 + q.k.sq * 0.5,
          });
      }
      q.sp = sp;
      /* a word to whoever is in front, or to nobody */ if (
        sp > 2 &&
        fxr() < dt * 0.012 * S.rush() * (q.k.horn === 'auto' || q.k.horn === 'bike' ? 1.6 : 1) * (S.calm ? 0.2 : 1)
      )
        S.horn3D(v);
    }
    sirens(dt);
  }
  HOOK.draw.push(tick);
  V.tick = tick;
  V.drop = drop;
  V.HORNS = HORNS;
  V.SIR = SIR;
  return V;
})();
