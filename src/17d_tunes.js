/* ============================================================
   17d  TUNES: the instruments of the radio and of the bands in the street, and the rules by which their music is made up.
        Everything follows from a number, the seed of a song, so a song can be entered anywhere. No tune is written down here and none is
        taken from anywhere: a melody is walked out by rule in a scale, phrase by phrase, the way a beginner is taught: ask, answer, come home.
        RMUSIC.song(seed, style) · RMUSIC.bar(song, number of the bar, start, where to) · RMUSIC.sign(station, start, where to) -> seconds
   ============================================================ */
/* ---------- the instruments, worked out the way real ones make their sound. A second shift for the workshop: made after everything the street needs ---------- */
BANK.later.push(function (T, make) {
  const { TAU, F, rng, bq, ding, puff, wash, wob, loop, hit, room, sing, sat } = T,
    r = 32000,
    one =
      (S, seed, fn, lu = -18) =>
      () => {
        const x = F((r * S) | 0),
          R = rng(seed);
        fn(x, R);
        return hit(r, [x], lu);
      };
  /* a reed organ note that can be held: whole periods only, two reeds four cents apart beat once in the loop, bellows breathe. The loop is exact, so it can be held for ever */
  const NOTES = { a: 110, d: 146.83, g: 196, c: 261.63, f: 349.23, b: 466.16 };
  const reed = (f, seed, bright) => () => {
    const P = Math.round(r / f),
      f0 = r / P,
      k = Math.max(1, Math.round(f0 * 0.0023 * 1.6)),
      S = 1.6,
      n = Math.round(f0 * S) * P,
      x = F(n),
      R = rng(seed),
      H = Array.from(
        { length: 26 },
        (_, i) =>
          Math.pow(i + 1, -0.95) *
          (i % 2 ? 0.82 : 1) *
          (1 + 0.9 * Math.exp(-Math.pow(Math.log2((f0 * (i + 1)) / 1150) / 0.8, 2))) *
          bright(i),
      );
    for (let h = 0; h < H.length; h++) {
      if (f0 * (h + 1) > r * 0.44) break;
      const w = (TAU * (h + 1)) / P,
        w2 = (TAU * ((h + 1) * Math.round(f0 * S) + k * (h + 1))) / n,
        p = R() * 6,
        q = R() * 6;
      for (let i = 0; i < n; i++) x[i] += H[h] * (Math.sin(w * i + p) + 0.75 * Math.sin(w2 * i + q));
    }
    const g = wob(n, 5, seed + 1);
    for (let i = 0; i < n; i++) x[i] *= 1 + 0.05 * g(i);
    return loop(r, [x]);
  };
  for (const k in NOTES) make['harm_' + k] = reed(NOTES[k], 2001 + k.charCodeAt(0), () => 1);
  /* plucked wire. While it swings down on a flat bridge (sitar, tanpura) it lies on it and is a little shorter, and leaves with a corner in it: that is the buzz.
     What we hear is the pull on the bridge, not the swing itself, hence the difference of two samples at the end. loss = dB a second, damp = how fast the brightness goes */
  const wire =
    (f, buzz, damp, pick, loss, near = 1) =>
    (x, R) => {
      const n = x.length,
        L = r / f,
        N = Math.ceil(L) + 6,
        d = F(N),
        M = Math.floor(L),
        g = Math.pow(10, -loss / 20 / f),
        at = k => d[((k % N) + N) % N];
      let e = 0;
      for (let i = 0; i < M; i++) {
        const u = i / L;
        d[i] = (u < pick ? u / pick : (1 - u) / (1 - pick)) + R.n() * 0.1;
        e += d[i];
      }
      for (let i = 0; i < M; i++) d[i] -= e / M;
      let p = M % N,
        y1 = 0,
        y0 = 0,
        dc = 0;
      for (let i = 0; i < n; i++) {
        const q = p - (L - damp) + buzz * (y0 > 0 ? y0 : 0) * L,
          j = Math.floor(q),
          z = q - j,
          a = at(j - 1),
          b = at(j),
          c = at(j + 1),
          v = b + 0.5 * z * (c - a + z * (2 * a - 5 * b + 4 * c - at(j + 2) + z * (3 * (b - c) + at(j + 2) - a)));
        let y = (v * (1 - damp) + y1 * damp) * g;
        y1 = v;
        dc += (y - dc) * 0.0006;
        y -= dc * 0.02;
        d[p] = y;
        p = (p + 1) % N;
        x[i] = ((near * (y - y0) * r) / (TAU * f)) * 0.5 + (1 - near) * y;
        y0 = y;
      }
      bq(x, 'hp', Math.min(70, f * 0.7), 0.7, r, 0, false);
      for (let i = 0; i < n; i++) x[i] *= Math.min(1, i / 30, (n - i) / (r * 0.25));
    };
  /* the gourd and the wooden neck */ const gourd = w => (x, R) => {
    w(x, R);
    bq(x, 'pk', 290, 1.1, r, 4, false);
    bq(x, 'pk', 2700, 0.9, r, 3, false);
    bq(x, 'lp', 8200, 0.7, r, 0, false);
  };
  [
    ['l', 130.81],
    ['m', 196],
    ['h', 293.66],
  ].forEach(([k, f], i) => {
    make['sitar_' + k] = one(2.3, 2101 + i, gourd(wire(f, 0.05, 0.08, 0.12, 6 + i * 1.5)), -19);
  });
  [
    ['s', 130.81],
    ['p', 98],
    ['S', 65.41],
  ].forEach(([k, f], i) => {
    make['tanp_' + k] = one(4.2, 2111 + i, gourd(wire(f, 0.07, 0.05, 0.3, 4)), -22);
  });
  make.bass_a = one(1.5, 2121, wire(55, 0, 0.5, 0.2, 9, 0.3));
  make.bass_d = one(1.4, 2122, wire(82.4, 0, 0.5, 0.2, 10, 0.3));
  make.mando = one(0.7, 2123, wire(392, 0.01, 0.12, 0.1, 22), -19);
  /* a singer holding "aa": throat pulses through her mouth. The pitch swings five times a second and the loop closes on whole swings */
  [
    ['l', 293.66, 2401],
    ['h', 466.16, 2402],
  ].forEach(([k, f, seed]) => {
    make['vox_' + k] = () => {
      const S = 2,
        n = r * S,
        x = [F(n), F(n)],
        R = rng(seed),
        FM = [
          [840, 110, 1],
          [1280, 130, 0.62],
          [2850, 190, 0.3],
          [3500, 260, 0.22],
          [4400, 380, 0.1],
        ],
        mouth = q => {
          let a = 0;
          for (const [c, w, g] of FM) a += g / Math.sqrt(1 + Math.pow((q - c) / w, 2));
          return a;
        };
      for (let v = 0; v < 3; v++) {
        const c = Math.round(f * [1, 1.0035, 0.9965][v] * S) / S,
          vb = Math.round([5.4, 5.05, 5.75][v] * S) / S,
          a = R() * 6,
          dp = ([0.0062, 0.0085, 0.0075][v] * c) / vb,
          gv = [1, 0.24, 0.24][v],
          l = [0.707, 0.92, 0.38][v],
          m = [0.707, 0.38, 0.92][v];
        for (let h = 1; c * h < r * 0.42; h++) {
          const ph = R() * 6,
            g0 = gv * Math.pow(h, -1.15);
          /* the mouth stays still while the pitch swings, so every partial also swells and fades: that makes it a throat and not an organ */ const lo =
              mouth(c * h * 0.985),
            hi = mouth(c * h * 1.015);
          for (let i = 0; i < n; i++) {
            const w = (TAU * vb * i) / r + a,
              s = g0 * (lo + (hi - lo) * (0.5 + 0.5 * Math.cos(w))) * Math.sin((TAU * c * h * i) / r + h * dp * Math.sin(w) + ph);
            x[0][i] += s * l;
            x[1][i] += s * m;
          }
        }
      }
      const w = wash(
        1 << 16,
        r,
        [
          [500, -26],
          [1000, -14],
          [2000, -16],
          [4000, -12],
          [8000, -16],
        ],
        seed + 5,
        1,
      )[0];
      for (let i = 0; i < n; i++) {
        const b = w[i % (1 << 16)] * 0.012 * Math.min(1, i / 3000, (n - i) / 3000);
        x[0][i] += b;
        x[1][i] += b;
      }
      room(x, r, 1.1, 0.22, 0.4);
      return loop(r, x);
    };
  });
  /* tabla: the black patch makes the right drum's partials fall on 1 2 3 4 5; the left one slides under the heel of the hand */
  const skin = (x, t, f, P, a, bend, R) => {
      const L = x.length;
      for (const [q, d, g] of P) {
        let ph = R() * 0.4;
        for (let i = (t * r) | 0, j = 0; i < L && j < d * r * 1.4; i++, j++) {
          const u = j / r;
          ph += (TAU * f * q * (1 + bend(u))) / r;
          x[i] += Math.sin(ph) * g * a * Math.exp((-6.9 * u) / d) * Math.min(1, j / 14);
        }
      }
    },
    flat = () => 0,
    up = b => u => b * (1 - Math.exp(-u * 9)) - b * 0.5 * Math.exp(-u * 60),
    DY = 277.2,
    tick = (x, t, a, R, tone = 0.6) => puff(x, t * r, 1.6, a, tone, r, R, false);
  make.tab_na = one(0.42, 2201, (x, R) => {
    skin(
      x,
      0.002,
      DY,
      [
        [1, 0.06, 0.25],
        [2, 0.2, 0.5],
        [3, 0.34, 1],
        [4, 0.16, 0.35],
        [5, 0.1, 0.2],
      ],
      0.9,
      flat,
      R,
    );
    tick(x, 0.002, 0.5, R);
  });
  make.tab_tin = one(0.95, 2202, (x, R) => {
    skin(
      x,
      0.002,
      DY,
      [
        [1, 0.9, 1],
        [2, 0.55, 0.55],
        [3, 0.3, 0.2],
        [4, 0.15, 0.1],
      ],
      0.9,
      flat,
      R,
    );
    tick(x, 0.002, 0.22, R, 0.5);
  });
  make.tab_tu = one(0.7, 2203, (x, R) => {
    skin(
      x,
      0.002,
      DY * 0.985,
      [
        [1, 0.6, 1],
        [2, 0.2, 0.2],
      ],
      1,
      flat,
      R,
    );
  });
  make.tab_te = one(0.16, 2204, (x, R) => {
    skin(
      x,
      0.002,
      DY * 1.03,
      [
        [1, 0.04, 0.5],
        [1.6, 0.03, 0.5],
        [2.4, 0.02, 0.4],
      ],
      0.7,
      flat,
      R,
    );
    tick(x, 0.002, 0.9, R, 0.5);
  });
  make.tab_ge = one(0.85, 2205, (x, R) => {
    skin(
      x,
      0.002,
      82,
      [
        [1, 0.75, 1],
        [2.1, 0.22, 0.28],
        [3.3, 0.08, 0.15],
      ],
      1.1,
      up(0.24),
      R,
    );
    tick(x, 0.002, 0.18, R, 0.3);
  });
  make.tab_ka = one(0.14, 2206, (x, R) => {
    skin(
      x,
      0.002,
      150,
      [
        [1, 0.03, 0.5],
        [2.7, 0.02, 0.4],
      ],
      0.8,
      flat,
      R,
    );
    tick(x, 0.002, 0.9, R, 0.42);
  });
  /* the big drums of a procession and the kettle drum that rattles over them */ make.dhol = one(
    0.7,
    2211,
    (x, R) => {
      skin(
        x,
        0.002,
        71,
        [
          [1, 0.42, 1.3],
          [1.59, 0.24, 0.6],
          [2.14, 0.16, 0.4],
          [2.65, 0.1, 0.3],
        ],
        1,
        u => 0.25 * Math.exp(-u * 34),
        R,
      );
      puff(x, 0.002 * r, 9, 0.55, 0.22, r, R, false);
    },
    -16,
  );
  make.dhol_t = one(
    0.22,
    2212,
    (x, R) => {
      skin(
        x,
        0.002,
        262,
        [
          [1, 0.09, 0.8],
          [1.6, 0.06, 0.6],
          [2.3, 0.04, 0.4],
        ],
        1,
        flat,
        R,
      );
      puff(x, 0.002 * r, 3, 0.9, 0.5, r, R, false);
    },
    -18,
  );
  for (let v = 0; v < 2; v++)
    make['tasha' + v] = one(
      0.17,
      2213 + v,
      (x, R) => {
        skin(
          x,
          0.001,
          410 + v * 22,
          [
            [1, 0.06, 0.7],
            [1.59, 0.05, 0.7],
            [2.14, 0.04, 0.5],
            [2.92, 0.03, 0.4],
          ],
          1,
          u => 0.12 * Math.exp(-u * 70),
          R,
        );
        puff(x, 0.001 * r, 4.5, 1, 0.72, r, R, false);
      },
      -18,
    );
  make.lezim = one(
    0.22,
    2221,
    (x, R) => {
      for (let k = 0; k < 26; k++) ding(x, (0.002 + Math.pow(R(), 1.5) * 0.07) * r, R.r(4200, 9500), 0.045, 0.3 * R(), r, false, R() * 6);
    },
    -22,
  );
  make.manjira = one(
    1.1,
    2222,
    (x, R) => {
      for (const [f, d, a] of [
        [2790, 0.9, 1],
        [2822, 0.8, 0.7],
        [5480, 0.5, 0.5],
        [7710, 0.3, 0.35],
        [11200, 0.15, 0.2],
      ])
        ding(x, 40, f, d, a, r, false, R() * 6);
    },
    -22,
  );
  /* bamboo flute: breath first, then the note */ [
    ['l', 523.25],
    ['h', 784],
  ].forEach(([k, f], q) => {
    make['flute_' + k] = () => {
      const P = r / f,
        n = Math.round(Math.round(f * 1.5) * P),
        x = F(n),
        R = rng(2301 + q),
        w = wash(
          1 << 15,
          r,
          [
            [250, -24],
            [500, -12],
            [1000, -4],
            [2000, -6],
            [4000, -12],
            [8000, -20],
          ],
          2303 + q,
          1,
        )[0],
        S = n / r,
        vb = Math.round(5.2 * S) / S;
      let ph = 0;
      for (let i = 0; i < n; i++) {
        ph += (((TAU * f * Math.round(f * S)) / (f * S)) * (1 + 0.0055 * Math.sin((TAU * vb * i) / r))) / r;
        x[i] =
          Math.sin(ph) + 0.17 * Math.sin(2 * ph + 0.5) + 0.09 * Math.sin(3 * ph + 1) + 0.02 * Math.sin(4 * ph) + w[i % (1 << 15)] * 0.05;
      }
      return loop(r, [x]);
    };
  });
  /* eight fiddles that never quite agree */ [
    ['l', 196],
    ['m', 329.63],
    ['h', 554.37],
  ].forEach(([k, f], q) => {
    make['str_' + k] = () => {
      const S = 2.6,
        n = (r * S) | 0,
        x = [F(n), F(n)],
        R = rng(2321 + q);
      for (let v = 0; v < 8; v++) {
        const c = Math.round(f * (1 + R.n() * 0.0045) * S) / S,
          vb = Math.round(R.r(5, 6.4) * S) / S,
          a = R() * 6,
          p = (v % 2 ? 1 : -1) * R.r(0.1, 0.8),
          l = Math.cos((p + 1) * 0.785),
          m = Math.sin((p + 1) * 0.785),
          dp = (R.r(0.003, 0.007) * c) / vb;
        for (let h = 1; h < 24 && c * h < r * 0.42; h++) {
          const g =
              Math.pow(h, -1.05) *
              (1 +
                1.2 * Math.exp(-Math.pow(Math.log2((c * h) / 1100) / 0.5, 2)) +
                0.9 * Math.exp(-Math.pow(Math.log2((c * h) / 2600) / 0.4, 2))),
            ph = R() * 6;
          for (let i = 0; i < n; i++) {
            const s = g * Math.sin((TAU * c * h * i) / r + h * dp * Math.sin((TAU * vb * i) / r + a) + ph);
            x[0][i] += s * l;
            x[1][i] += s * m;
          }
        }
      }
      room(x, r, 1.3, 0.3, 0.4);
      return loop(r, x);
    };
  });
  /* electric piano for the rain station */ [
    ['l', 110],
    ['m', 220],
    ['h', 440],
  ].forEach(([k, f], q) => {
    make['ep_' + k] = one(2.4, 2341 + q, (x, R) => {
      const n = x.length;
      for (let i = 0; i < n; i++) {
        const t = i / r,
          e = Math.exp(-t * (1.1 + f / 400));
        x[i] =
          e * Math.sin(TAU * f * t + (1.5 * Math.exp(-t * 3.4) + 0.22) * Math.sin(TAU * f * t)) +
          0.12 * Math.exp(-t * 16) * Math.sin(TAU * f * 14 * t);
      }
    });
  });
  make.vinyl = () => {
    const S = 5,
      n = r * S,
      x = F(n),
      R = rng(2351);
    for (let i = 0; i < 11 * S; i++) puff(x, R() * n, R.r(0.1, 0.5), 0.4 * R() * R(), 0.95, r, R);
    const w = wash(
      1 << 18,
      r,
      [
        [63, -6],
        [250, -16],
        [1000, -22],
        [4000, -18],
        [8000, -20],
      ],
      2352,
      1,
    )[0];
    for (let i = 0; i < n; i++) x[i] += w[i] * 0.01 * Math.min(1, Math.min(i, n - i) / 3000);
    return loop(r, [x]);
  };
  make.lofi_kick = one(
    0.4,
    2361,
    (x, R) => {
      skin(x, 0.001, 47, [[1, 0.35, 1.2]], 1, u => 1.6 * Math.exp(-u * 32), R);
    },
    -17,
  );
  make.lofi_snare = one(
    0.3,
    2362,
    (x, R) => {
      skin(
        x,
        0.001,
        182,
        [
          [1, 0.1, 0.7],
          [1.6, 0.06, 0.4],
        ],
        1,
        flat,
        R,
      );
      puff(x, 30, 34, 0.8, 0.62, r, R, false);
      bq(x, 'lp', 6000, 0.7, r, 0, false);
    },
    -19,
  );
  make.lofi_hat = one(
    0.09,
    2363,
    (x, R) => {
      puff(x, 20, 11, 1, 0.95, r, R, false);
      bq(x, 'hp', 5200, 0.7, r, 0, false);
    },
    -25,
  );
  /* the wedding band: three trumpets that have walked four kilometres, a clarinet over them, plates */
  [
    ['l', 233.08],
    ['h', 466.16],
  ].forEach(([k, f], q) => {
    make['brass_' + k] = () => {
      const S = 2,
        n = r * S,
        x = [F(n), F(n)],
        R = rng(2371 + q);
      for (let v = 0; v < 3; v++) {
        const c = Math.round(f * [1, 1.0055, 0.994][v] * S) / S,
          vb = Math.round([4.8, 5.5, 5.1][v] * S) / S,
          a = R() * 6,
          l = [0.707, 0.9, 0.42][v],
          m = [0.707, 0.42, 0.9][v];
        for (let h = 1; c * h < r * 0.42 && h < 26; h++) {
          const g = Math.pow(h, -0.55) * Math.exp(-Math.pow((c * h) / 3600, 2)) * (h === 1 ? 0.7 : 1),
            ph = R() * 0.6,
            dp = (0.0035 * c) / vb;
          for (let i = 0; i < n; i++) {
            const w = (TAU * vb * i) / r + a,
              s = g * (1 + 0.1 * Math.sin(w * 1 + h)) * Math.sin((TAU * c * h * i) / r + h * dp * Math.sin(w) + ph);
            x[0][i] += s * l;
            x[1][i] += s * m;
          }
        }
      }
      return loop(r, x);
    };
  });
  make.clar_m = () => {
    const f = 440,
      S = 2,
      n = r * S,
      x = F(n),
      R = rng(2375);
    for (let h = 1; h < 16; h++) {
      const g = (h % 2 ? 1 : 0.16) * Math.pow(h, -0.9) * (h > 9 ? 0.5 : 1),
        ph = R() * 6;
      for (let i = 0; i < n; i++) x[i] += g * Math.sin((TAU * f * h * i) / r + h * 0.3 * Math.sin((TAU * 5.5 * i) / r) + ph);
    }
    return loop(r, [x]);
  };
  make.plates = one(
    1.3,
    2376,
    (x, R) => {
      for (let k = 0; k < 60; k++) ding(x, 30 + R() * 200, R.lg(900, 11000), R.r(0.25, 1.2), 0.35 * R(), r, false, R() * 6);
      puff(x, 20, 30, 0.7, 0.9, r, R, false);
    },
    -20,
  );
  /* the floor of a dance hall */ make.sub = one(
    0.5,
    2381,
    (x, R) => {
      for (let i = 0; i < x.length; i++) {
        const t = i / r;
        x[i] = Math.tanh(1.8 * Math.sin(TAU * 55 * t)) * Math.min(1, i / 160) * Math.exp(-t * 5);
      }
    },
    -18,
  );
});

/* ---------- how a song is made up and played ---------- */
const RMUSIC = (() => {
  const S = SND,
    T = S.tools,
    M = {},
    semi = n => Math.pow(2, n / 12),
    hz = n => 261.63 * semi(n); /* n = semitones above middle Sa = C */
  const PITCH = {
    harm: [
      ['a', 110],
      ['d', 146.83],
      ['g', 196],
      ['c', 261.63],
      ['f', 349.23],
      ['b', 466.16],
    ],
    flute: [
      ['l', 523.25],
      ['h', 784],
    ],
    str: [
      ['l', 196],
      ['m', 329.63],
      ['h', 554.37],
    ],
    vox: [
      ['l', 293.66],
      ['h', 466.16],
    ],
    sitar: [
      ['l', 130.81],
      ['m', 196],
      ['h', 293.66],
    ],
    ep: [
      ['l', 110],
      ['m', 220],
      ['h', 440],
    ],
    bass: [
      ['a', 55],
      ['d', 82.4],
    ],
    mando: [['', 392]],
    brass: [
      ['l', 233.08],
      ['h', 466.16],
    ],
    clar: [['m', 440]],
    sub: [['', 55]],
  };
  const near = (inst, f) => {
    let b = 9,
      r = null;
    for (const q of PITCH[inst]) {
      const d = Math.abs(Math.log2(f / q[1]));
      if (d < b) {
        b = d;
        r = q;
      }
    }
    return [r[0] ? inst + '_' + r[0] : inst, f / r[1]];
  };
  /* a held note: reed, bow, flute, voice, brass. from = the pitch it slides out of */
  M.hold = (dst, inst, n, t, len, g, o = {}) => {
    const C = S.C,
      [name, r] = near(inst, hz(n)),
      b = BANK.buf(name);
    if (!b || g < 0.002) return;
    const s = C.createBufferSource(),
      a = T.gain(0, dst),
      at = o.a ?? 0.04,
      rl = o.r ?? 0.08;
    s.buffer = b;
    s.loop = true;
    if (o.from !== undefined && o.from !== n) {
      s.playbackRate.setValueAtTime(r * semi(o.from - n), t);
      s.playbackRate.linearRampToValueAtTime(r, t + Math.min(0.16, len * 0.4));
    } else s.playbackRate.value = r;
    const g1 = g * (1 + (o.swell || 0));
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + at);
    if (len > at + 0.02) a.gain.linearRampToValueAtTime(g1, t + len);
    a.gain.linearRampToValueAtTime(0, t + Math.max(len, at) + rl);
    s.connect(a);
    s.start(t, fxr() * b.duration * 0.8);
    s.stop(t + Math.max(len, at) + rl + 0.02);
    s.onended = () => a.disconnect();
  };
  M.hit = (dst, name, t, g, r = 1) => {
    const b = BANK.buf(name);
    if (!b || g < 0.003) return;
    const s = S.C.createBufferSource(),
      a = T.gain(g, dst);
    s.buffer = b;
    s.playbackRate.value = r;
    s.connect(a);
    s.start(t);
    s.onended = () => a.disconnect();
  };
  M.pluck = (dst, inst, n, t, g) => {
    const [name, r] = near(inst, hz(n));
    M.hit(dst, name, t, g, r);
  };
  /* scales in semitones, named after the hour or weather they suit */ const SC = {
    bright: [0, 2, 4, 6, 7, 9, 11],
    plain: [0, 2, 4, 5, 7, 9, 11],
    hill: [0, 2, 4, 7, 9],
    rain: [0, 2, 5, 7, 10],
    late: [0, 2, 3, 5, 7, 8, 10],
    dusk: [0, 1, 3, 5, 7, 8, 10],
    road: [0, 2, 3, 5, 7, 9, 10],
  };
  const deg = (sc, d) => sc[((d % sc.length) + sc.length) % sc.length] + 12 * Math.floor(d / sc.length),
    pc = (sc, d) => ((deg(sc, d) % 12) + 12) % 12;
  /* three notes that stand together; with five-note scales the third of them is nearer */ const triad = (sc, c) =>
    sc.length === 5 ? [c, c + 2, c + 3] : [c, c + 2, c + 4];
  /* rhythms of one bar in beats */ const RH = {
    4: [
      [1, 1, 1, 1],
      [1.5, 0.5, 1, 1],
      [0.5, 0.5, 1, 2],
      [1, 0.5, 0.5, 2],
      [2, 1, 1],
      [0.5, 0.5, 0.5, 0.5, 1, 1],
      [1.5, 0.5, 2],
      [3, 1],
      [1, 1, 0.5, 0.5, 1],
    ],
    3: [[1, 1, 1], [2, 1], [1.5, 0.5, 1], [1, 0.5, 0.5, 1], [3], [0.5, 0.5, 1, 1]],
  };
  /* one phrase: two bars that start on a and settle on z, mostly step by step, with one larger step somewhere. A note = [beat, degree, length, strength] */
  const phrase = (R, sc, m, a, z, busy) => {
    const N = [],
      L = sc.length,
      few = RH[m].filter(r => r.length < 4),
      bars = [R.p(busy ? RH[m] : few), R.p(few)],
      cnt = bars[0].length + bars[1].length,
      leap = 1 + ((R() * Math.max(1, cnt - 2)) | 0);
    let d = a,
      i = 0,
      t = 0;
    for (const b of bars)
      for (const l of b) {
        if (i) {
          const left = cnt - i - 1,
            need = z - d;
          let st = !left
            ? need
            : Math.abs(need) > left
              ? Math.sign(need) * Math.ceil(Math.abs(need) / (left + 1))
              : i === leap
                ? R.p([-3, -2, 2, 3, 2])
                : R.p([-1, -1, 1, 1, 1, -1, 0, 1]);
          d += st;
          if (left && d > L + 4) d -= 2;
          if (left && d < -3) d += 2;
        }
        N.push([t, d, l, (t % m === 0 ? 1 : 0.86) * R.r(0.88, 1)]);
        t += l;
        i++;
      }
    return N;
  };
  /* eight bars: ask, answer, wander, come home. The answer begins like the question, that is what makes it one tune */
  const verse = (R, sc, m, lo, busy) => {
    const L = sc.length,
      five = L === 5 ? 3 : 4,
      a = phrase(R, sc, m, lo + R.p([0, 2, five]), lo + R.p([1, five, 2]), busy),
      tail = z => {
        const b = a.map(n => n.slice()),
          k = b.length;
        b[k - 1][1] = lo + z;
        if (k > 2) b[k - 2][1] = lo + z + R.p([1, 1, -1]);
        if (k > 4 && Math.abs(b[k - 3][1] - b[k - 2][1]) > 3) b[k - 3][1] = b[k - 2][1] + R.p([1, 2]);
        return b;
      };
    return [a, tail(0), phrase(R, sc, m, lo + five, lo + five + R.p([0, 1, -1]), true), tail(0)];
  };
  /* the chord under a bar is the one the tune itself leans on most there; it does not change without a reason */
  const under = (sc, V, m, bars) => {
    const out = [];
    let was = 0;
    for (let k = 0; k < bars; k++) {
      const ph = V[(k >> 1) % 4],
        off = (k % 2) * m;
      let best = 0,
        s0 = -99;
      for (let c = 0; c < sc.length; c++) {
        const tr = triad(sc, c);
        if (sc.length > 5 && deg(sc, tr[2]) - deg(sc, c) !== 7) continue;
        const P = tr.map(d => pc(sc, d));
        let s = c === 0 ? 0.5 : c === 3 || c === 4 ? 0.2 : 0;
        if (c === was) s += 0.4;
        if (k === 0 || k === bars - 1) s += c === 0 ? 2 : 0;
        for (const [t, d, l] of ph) {
          const a = Math.max(t, off),
            b = Math.min(t + l, off + m);
          if (b <= a) continue;
          s += (P.includes(pc(sc, d)) ? 1 : -0.8) * (b - a) * (a === off ? 1.5 : 1);
        }
        if (s > s0) {
          s0 = s;
          best = c;
        }
      }
      out.push((was = best));
    }
    return out;
  };
  M.song = (seed, style) => {
    const R = RNG(seed * 7919 + 17),
      film = style === 'film',
      folk = style === 'folk',
      lofi = style === 'lofi',
      band = style === 'band',
      club = style === 'club',
      desk = style === 'desk';
    R.p = a => a[(R() * a.length) | 0];
    R.r = (a, b) => a + (b - a) * R();
    const kind = film ? R.p(['kehrva', 'kehrva', 'dadra', 'fast']) : folk ? R.p(['procession', 'procession', 'boat', 'stage']) : style,
      m = kind === 'dadra' || kind === 'boat' || kind === 'stage' ? 3 : 4,
      sc =
        SC[
          film
            ? R.p(['bright', 'plain', 'hill', 'dusk', 'late', 'road'])
            : folk
              ? R.p(['hill', 'plain', 'road', 'rain'])
              : band
                ? R.p(['plain', 'hill', 'bright'])
                : club
                  ? R.p(['late', 'dusk'])
                  : desk
                    ? SC.hill && 'hill'
                    : R.p(['late', 'rain', 'road'])
        ],
      bpm = {
        kehrva: [98, 114],
        dadra: [150, 176],
        fast: [118, 130],
        procession: [112, 122],
        boat: [168, 186],
        stage: [190, 214],
        lofi: [72, 82],
        band: [124, 136],
        club: [122, 128],
        desk: [112, 116],
      }[kind],
      b0 = R.r(...bpm),
      root = R.p([-5, -3, -2, 0, 2]);
    const A = verse(R, sc, m, 0, film || band),
      B = verse(R, sc, m, sc.length === 5 ? 3 : 4, true),
      I = verse(R, sc, m, 2, true),
      form = lofi ? 'iAABAIABAo' : folk && m === 4 ? 'iIAIBIAo' : band ? 'iAABABAABA' : club || desk ? 'AABA' : 'iAAIBAIBAo',
      bars = [...form].reduce((n, f) => n + (f === 'i' || f === 'o' ? 4 : 8), 0);
    const lead = film
        ? R.p(['flute', 'harm', 'mando', 'sitar', 'harm', 'vox'])
        : folk
          ? R.p(['harm', 'flute', 'harm'])
          : band
            ? 'brass'
            : R.p(['ep', 'sitar', 'flute']),
      answer = film ? R.p(['sitar', 'str', 'mando', 'flute'].filter(q => q !== lead)) : folk ? 'harm' : band ? 'clar' : 'ep',
      CH = { A: under(sc, A, m, 8), B: under(sc, B, m, 8), I: under(sc, I, m, 8), i: [0, 0, 0, 0], o: [0, 0, 0, 0] };
    const q = {
      seed,
      style,
      kind,
      m,
      bpm: b0,
      beat: 60 / b0,
      blen: (m * 60) / b0,
      bars,
      form,
      sc,
      root,
      lead,
      answer,
      A,
      B,
      I,
      CH,
      len: (bars * m * 60) / b0,
      sw: lofi ? 0.16 : film ? 0.03 : 0,
    };
    q.at = b => {
      let k = 0;
      for (const f of form) {
        const n = f === 'i' || f === 'o' ? 4 : 8;
        if (b < k + n) return [f, b - k, n];
        k += n;
      }
      return ['o', 3, 4];
    };
    return q;
  };
  /* the cycle of eight is dha ge na ti, na ka dhi na; the cycle of six dha dhi na, ta ti na. Every beginner's first lesson */
  const T8 = [['ge', 'na'], ['ge2'], ['na'], ['tin'], ['na'], ['ka'], ['ge', 'tin'], ['na']],
    T6 = [
      [['ge', 'na'], [], ['ge', 'tin'], [], ['na'], ['te']],
      [['ka', 'na'], [], ['tin'], [], ['na'], ['te']],
    ],
    TG = { ge: 0.55, ge2: 0.3, na: 0.4, tin: 0.38, ka: 0.28, te: 0.18 };
  const LV = { vox: 0.26, flute: 0.26, harm: 0.24, str: 0.2, sitar: 0.4, mando: 0.32, ep: 0.34, brass: 0.27, clar: 0.13 };
  /* everything that sounds in bar b, beginning at time t */
  M.bar = (q, b, t, dst) => {
    const solo = q.solo,
      [f, k, n] = q.at(b),
      B = q.beat,
      R = RNG(q.seed * 131 + b * 17),
      hum = () => (R() - 0.5) * 0.012,
      c = q.CH[f][k % q.CH[f].length],
      P = d => q.root + deg(q.sc, d),
      tri = triad(q.sc, c),
      full = f !== 'i' && f !== 'o',
      last = k === n - 1,
      line = f === 'B' ? q.B : f === 'I' ? q.I : q.A,
      half = B / 2,
      nh = q.m * 2,
      ph = line[(k >> 1) % 4],
      off = (k % 2) * q.m;
    let prev;
    const play = (inst, d, x, l, v, o) => {
      const up = inst === 'flute' || inst === 'clar' ? 12 : 0,
        nn = P(d) + up,
        g = v * LV[inst];
      if (inst === 'sitar' || inst === 'mando' || inst === 'ep') {
        M.pluck(dst, inst, nn, x, g);
        if (inst === 'mando') for (let r = 1; r * 0.085 < l * 0.9; r++) M.pluck(dst, inst, nn, x + r * 0.085, g * (0.42 + 0.2 * (r % 2)));
      } else M.hold(dst, inst, nn, x, l * (q.style === 'band' ? 0.84 : 0.95), g, Object.assign({ from: prev }, o));
      prev = nn;
    };
    /* ---- the tune ---- */ if (full && q.style !== 'club' && q.style !== 'desk')
      for (const [bt, d, l, v] of ph) {
        if (bt < off || bt >= off + q.m) continue;
        const x = t + (bt - off) * B + hum() + (q.sw && (bt * 2) % 2 ? q.sw * B * 0.5 : 0),
          inst = solo ? 'harm' : f === 'I' ? q.answer : q.lead;
        if (R() > 0.4 || q.style === 'band') prev = undefined;
        if (q.style === 'lofi' && R() < 0.3) continue;
        play(inst, d, x, l * B, v, { a: inst === 'vox' ? 0.07 : inst === 'brass' ? 0.025 : 0.03, r: inst === 'brass' ? 0.05 : 0.09 });
        /* a quick ornament from the note above */ if (l >= 1 && R() < 0.22)
          play(inst, d + 1, x + l * B * 0.72, B * 0.1, v * 0.8, { a: 0.01, r: 0.02 });
        if (q.style === 'film' && f === 'B' && !solo) M.hold(dst, 'str', P(d), x, l * B, 0.1 * v, { a: 0.06, r: 0.12 });
        if (q.style === 'band') M.hold(dst, 'clar', P(d) + 12, x + 0.01, l * B * 0.9, LV.clar * v, { a: 0.03, r: 0.05 });
      }
    /* the band answers where the tune takes breath */ if (full && f !== 'I' && k % 2 && q.style === 'film' && !solo) {
      const e = ph[ph.length - 1];
      if (e[2] >= 1.5)
        for (let i = 0; i < 3; i++)
          M.pluck(dst, q.lead === 'sitar' ? 'mando' : 'sitar', P(tri[2 - i]) + 12, t + (q.m - 1.5 + i * 0.5) * B + hum(), 0.15);
    }
    /* ---- under it ---- */ if (solo) {
      for (const d of [0, q.sc.length === 5 ? 3 : 4]) M.hold(dst, 'harm', P(d) - 12, t, q.m * B, 0.07, { a: 0.06, r: 0.1 });
    } else if (q.style === 'film') {
      if (full) for (const d of tri) M.hold(dst, 'str', P(d), t, q.m * B, 0.055, { a: 0.18, r: 0.25, swell: last ? 0.5 : 0.15 });
      else for (const d of [0, tri.length === 3 && q.sc.length === 5 ? 3 : 4]) M.pluck(dst, 'sitar', P(d) - 12, t + d * 0.5 * B, 0.26);
    } else if (q.style === 'folk' && q.m === 3) {
      for (const d of [c, tri[2]]) M.hold(dst, 'harm', P(d) - 12, t, q.m * B * 0.98, 0.08, { a: 0.05, r: 0.06 });
    } else if (q.style === 'lofi' && k % 2 === 0) {
      const ch = [c, c + 2, c + 4, c + 6];
      ch.forEach((d, i) => M.pluck(dst, 'ep', P(d), t + i * 0.018, 0.17));
      if (R() < 0.6) ch.slice(1).forEach((d, i) => M.pluck(dst, 'ep', P(d), t + 2.5 * B + i * 0.012, 0.1));
    } else if (q.style === 'desk') {
      for (const d of tri) M.hold(dst, 'str', P(d), t, q.m * B, 0.05, { a: 0.3, r: 0.4 });
      M.pluck(dst, 'ep', P(c) - 12, t, 0.22);
      for (const h of [3, 4, 7]) M.pluck(dst, 'ep', P(tri[h % 3]) + 12, t + h * half, 0.06);
    } else if (q.style === 'club') {
      for (let h = 0; h < 8; h++) if (h % 2 && R() < 0.8) for (const d of tri) M.pluck(dst, 'ep', P(d), t + h * half, 0.1);
    }
    /* ---- bass ---- */ if (q.style === 'club') {
      for (let h = 0; h < 8; h++) if ('01101011'[h] === '1') M.pluck(dst, 'sub', P(c) - 24, t + h * half, 0.45);
    } else if (!solo && q.style !== 'folk' && q.style !== 'band' && q.style !== 'desk' && f !== 'i') {
      M.pluck(dst, 'bass', P(c) - 24, t + hum(), 0.5);
      if (q.m === 4) M.pluck(dst, 'bass', P(R() < 0.5 ? tri[2] : c) - 24, t + (q.style === 'lofi' ? 2.5 : 2) * B + hum(), 0.38);
      if (last && q.style === 'film') M.pluck(dst, 'bass', P(c + 1) - 24, t + (q.m - 0.5) * B, 0.34);
    }
    /* ---- skins ---- */ const hit = (nm, h, g, r = 1) =>
        M.hit(dst, nm, t + h * half + hum() + (h % 2 && q.sw ? q.sw * half : 0), g * (0.86 + 0.28 * R()), r),
      r0 = semi(clamp(q.root, -3, 2) * 0.8);
    if (q.style === 'film') {
      const Pn = q.m === 3 ? T6[k % 2] : T8;
      for (let h = 0; h < nh; h++)
        for (const s of Pn[h] || [])
          hit(s === 'ge2' ? 'tab_ge' : 'tab_' + s, h, TG[s] * (h ? 0.85 : 1), s[0] === 'g' || s === 'ka' ? 1 : r0);
      if (q.kind === 'fast' || last)
        for (let h = 0; h < nh; h++) if (R() < (last ? 0.7 : 0.35)) M.hit(dst, 'tab_te', t + (h + 0.5) * half, 0.2, r0);
      if (!solo) {
        if (k % 2 === 0) M.hit(dst, 'manjira', t, 0.1);
        for (let h = 1; h < nh; h += 2) hit('lezim', h, 0.07);
      }
    } else if ((q.style === 'folk' && q.m === 4) || q.style === 'band') {
      const D = [1, 0, 0, 0.6, 0, 0, 1, 0.5],
        G = [0, 1, 1, 0, 1, 1, 0, 0],
        w = q.style === 'band' ? 0.7 : 1;
      for (let h = 0; h < 8; h++) {
        if (D[h]) hit('dhol', h, 0.8 * D[h]);
        if (G[h]) hit('dhol_t', h, 0.34 * w);
        M.hit(dst, 'tasha0', t + h * half, (h % 4 ? 0.2 : 0.34) * w);
        if (R() < 0.8) M.hit(dst, 'tasha1', t + (h + 0.5) * half, 0.16 * w);
        if (last && h > 3) {
          M.hit(dst, 'tasha0', t + (h + 0.25) * half, 0.2 * w);
          M.hit(dst, 'tasha1', t + (h + 0.75) * half, 0.22 * w);
        }
        if (h % 2 === 0 && w === 1) hit('lezim', h, 0.28);
      }
      if (w < 1 && k % 2 === 0) M.hit(dst, 'plates', t, 0.22);
    } else if (q.style === 'folk') {
      for (let h = 0; h < nh; h++) {
        if (h === 0 || h === 3) hit('tab_ge', h, 0.6);
        if (h === 0 || h === 2 || h === 3 || h === 5) hit('dhol_t', h, h ? 0.24 : 0.34);
        if (h % 2 === 0) hit('manjira', h, 0.07);
      }
      if (last) for (let h = 0; h < nh; h++) M.hit(dst, 'dhol_t', t + (h + 0.5) * half, 0.2);
    } else if (q.style === 'club') {
      for (let h = 0; h < 8; h++) {
        if (h % 2 === 0) M.hit(dst, 'lofi_kick', t + h * half, 0.85, 1.12);
        else M.hit(dst, 'lofi_hat', t + h * half, 0.3);
        if (h === 2 || h === 6) M.hit(dst, 'lofi_snare', t + h * half, 0.4, 1.2);
      }
    } else if (q.style === 'desk') {
      for (let h = 0; h < 8; h++) hit('lofi_hat', h, h % 2 ? 0.06 : 0.1);
    } else if (f !== 'i') {
      hit('lofi_kick', 0, 0.75);
      if (k % 2) hit('lofi_kick', 5, 0.5);
      else hit('lofi_kick', 3, 0.4);
      hit('lofi_snare', 2, 0.42);
      hit('lofi_snare', 6, 0.42);
      for (let h = 0; h < 8; h++) if (R() < 0.9) hit('lofi_hat', h, h % 2 ? 0.13 : 0.2);
      if (R() < 0.25) hit('tab_na', 7, 0.14);
    }
  };
  /* the sign of a station: two seconds, always the same */
  M.sign = (id, t, dst) => {
    if (id === 'taxi') {
      M.hit(dst, 'tab_ge', t, 0.6);
      M.hit(dst, 'tab_na', t, 0.45);
      [0, 4, 7, 12, 16].forEach((n, i) => M.pluck(dst, 'sitar', n, t + i * 0.13, 0.34));
      M.hit(dst, 'tab_tin', t + 0.65, 0.45);
      M.hold(dst, 'flute', 19, t + 0.72, 0.8, 0.2, { from: 16, r: 0.3 });
      M.hit(dst, 'manjira', t + 0.72, 0.16);
      return 2.1;
    }
    if (id === 'lofi') {
      [-9, -2, 3, 5, 10].forEach((n, i) => M.pluck(dst, 'ep', n, t + i * 0.21, 0.24));
      M.pluck(dst, 'ep', 15, t + 1.25, 0.16);
      return 2.7;
    }
    if (id === 'dhol') {
      for (let i = 0; i < 14; i++) M.hit(dst, 'tasha' + (i % 2), t + i * 0.058, 0.1 + 0.022 * i);
      [0.84, 1.06, 1.28].forEach((d, i) => {
        M.hit(dst, 'dhol', t + d, 0.8);
        M.hit(dst, 'lezim', t + d, 0.3);
      });
      M.hold(dst, 'harm', 7, t + 1.28, 0.4, 0.22);
      M.hold(dst, 'harm', 12, t + 1.28, 0.4, 0.2);
      return 2.1;
    }
    if (id === 'news') {
      [0, 0.16, 0.32, 0.64].forEach((d, i) => {
        M.pluck(dst, 'ep', i < 3 ? 7 : 14, t + d, 0.3);
        M.pluck(dst, 'ep', i < 3 ? 0 : 7, t + d, 0.2);
      });
      for (let i = 0; i < 10; i++) M.hit(dst, 'lofi_hat', t + i * 0.16, 0.12);
      for (const n of [-5, 2, 7]) M.hold(dst, 'str', n, t + 0.64, 0.9, 0.08, { a: 0.1, r: 0.5 });
      return 2.3;
    }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 7; j++) M.pluck(dst, 'mando', j % 2 ? 19 : 16, t + i * 0.75 + j * 0.055, 0.2);
    M.hold(dst, 'brass', 7, t + 1.5, 0.16, 0.16);
    M.hold(dst, 'brass', 2, t + 1.72, 0.5, 0.16, { from: 7, r: 0.15 });
    return 2.6;
  };
  M.deg = deg;
  M.triad = triad;
  M.pc = pc;
  return M;
})();
