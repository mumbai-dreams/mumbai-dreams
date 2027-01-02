/* ============================================================
   13g  SIX MORE RANGOLI: kolam, lotus, peacock, ring of lamps, alpana, mandana. Flat shapes in powder, a few millimetres high,
        at most six colours each. Drawn as seen from the street: x to the right, y up the picture
   ============================================================ */
{
  const WHITE = 0xf6f2ea,
    step = 0.0015;
  /* one drawing: every new colour lies a hair above the last one */
  const sheet = g => {
    let h = 0.003 - step,
      was = null;
    const tri = (a, b, c) => {
        const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0,
          k = g.v;
        for (const p of up ? [a, b, c] : [a, c, b]) g.vert(p[0], h, -p[1], 0, 1, 0, p[0], p[1]);
        g.tri(k, k + 1, k + 2);
      },
      ink = c => {
        if (c === was) return;
        was = c;
        g.mat(K.sand, c, 1);
        h += step;
      };
    return {
      /* a filled outline that can be seen whole from its middle m */
      fill(c, P, m) {
        ink(c);
        m = m || [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
        P.forEach((p, i) => tri(m, p, P[(i + 1) % P.length]));
      },
      /* lines of one colour, all in one layer; w is half the width, or a function of 0..1 along the line */
      lines(c, L, w, shut) {
        ink(c);
        for (const P of L) {
          const n = P.length,
            at = i => (shut ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]),
            E = P.map((p, i) => {
              const a = at(i - 1),
                b = at(i + 1),
                x = b[0] - a[0],
                y = b[1] - a[1],
                q = (typeof w === 'function' ? w(i / (n - 1)) : w) / (Math.hypot(x, y) || 1);
              return [
                [p[0] - y * q, p[1] + x * q],
                [p[0] + y * q, p[1] - x * q],
              ];
            });
          for (let i = 0; i < (shut ? n : n - 1); i++) {
            const [a, b] = E[i],
              [d, e] = E[(i + 1) % n];
            tri(a, b, e);
            tri(a, e, d);
          }
        }
      },
      /* pinches of powder, all in one layer */
      dots(c, L, r) {
        ink(c);
        const n = g.lo ? 4 : 8;
        for (const p of L) for (let i = 1; i < n - 1; i++) tri(round(p, r, n, 0), round(p, r, n, i), round(p, r, n, i + 1));
      },
    };
  };
  const round = (p, r, n, i) => [p[0] + Math.sin((i / n) * TAU) * r, p[1] + Math.cos((i / n) * TAU) * r],
    ring = (r, n, x = 0, y = 0, turn = 0) => Array.from({ length: n }, (_, i) => round([x, y], r, n, i + turn)),
    turned = (P, a, x = 0, y = 0) => {
      const s = Math.sin(a),
        c = Math.cos(a);
      return P.map(p => [x + p[0] * c + p[1] * s, y - p[0] * s + p[1] * c]);
    },
    /* a leaf or petal from the middle outwards: length l, half width w, widest at t */
    petal = (l, w, n, t = 0.5) => {
      const o = [],
        e = Math.log(0.5) / Math.log(t);
      for (let i = 0; i <= n; i++) o.push([w * Math.sin(PI * Math.pow(i / n, e)), (l * i) / n]);
      for (let i = n - 1; i > 0; i--) o.push([-o[i][0], o[i][1]]);
      return o;
    },
    /* a soft line through points */
    soft = (P, k, shut) => {
      const n = P.length,
        o = [],
        at = i => (shut ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]);
      for (let i = 0; i < (shut ? n : n - 1); i++)
        for (let j = 0; j < k; j++) {
          const t = j / k,
            [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
          o.push(
            [0, 1].map(
              q =>
                0.5 *
                (2 * b[q] +
                  (c[q] - a[q]) * t +
                  (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
                  (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t),
            ),
          );
        }
      if (!shut) o.push(P[n - 1]);
      return o;
    };

  /* the line of a kolam: it runs slantwise between the dots and turns back wherever there is no next dot */
  const kolamLines = (has, D, a) => {
    const seen = new Set(),
      out = [];
    for (const [i0, j0] of D)
      for (const [x0, y0] of [
        [1, 1],
        [1, -1],
      ]) {
        /* start on the right side of a dot */
        let i = i0,
          j = j0,
          ex = 1,
          ey = 0,
          dx = -x0,
          dy = y0;
        const P = [];
        for (;;) {
          const k = [2 * i + ex, 2 * j + ey, dx, dy].join();
          if (seen.has(k)) break;
          seen.add(k);
          /* and the same place on the way back, so that no line is drawn twice */
          const on = has(i + ex, j + ey),
            r = on ? 0.5 : 0.62;
          seen.add([2 * i + ex, 2 * j + ey, on || !ex ? -dx : dx, on || ex ? -dy : dy].join());
          P.push([(i + ex * r) * a, (j + ey * r) * a]);
          if (ex) {
            ex = 0;
            ey = dy;
          } else {
            ey = 0;
            ex = dx;
          }
          /* on the next side now: over to the neighbour, or back */
          if (has(i + ex, j + ey)) {
            i += ex;
            j += ey;
            ex = -ex;
            ey = -ey;
          } else if (ex) dx = -dx;
          else dy = -dy;
        }
        if (P.length > 2) out.push(P);
      }
    return out;
  };

  const DRAW = [
    /* kolam, Tamil Nadu: rice flour in one unbroken line round a grid of dots, here on a wash of red kaavi */
    (s, lo) => {
      const a = 0.225,
        has = (i, j) => Math.abs(i) + Math.abs(j) <= 2,
        D = [];
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (has(i, j)) D.push([i, j]);
      s.fill(0x9a3324, ring(0.66, lo ? 12 : 32), [0, 0]);
      s.lines(
        WHITE,
        kolamLines(has, D, a).map(P => soft(P, lo ? 2 : 5, true)),
        lo ? 0.013 : 0.011,
        true,
      );
      s.dots(
        WHITE,
        D.map(p => [p[0] * a, p[1] * a]),
        0.021,
      );
    },
    /* a lotus from the side, open on the water */
    (s, lo) => {
      const n = lo ? 5 : 10,
        leaf = (c, l, w, L) => L.forEach(q => s.fill(c, turned(petal(l, w, n, 0.55), q, 0, -0.26), turned([[0, l * 0.5]], q, 0, -0.26)[0]));
      s.fill(WHITE, ring(0.66, lo ? 14 : 40), [0, 0]);
      s.fill(0x1f5fa8, ring(0.63, lo ? 14 : 40), [0, 0]);
      leaf(0x2a8a46, 0.52, 0.1, [-1.72, 1.72]);
      for (const [l, w, L] of [
        [0.56, 0.115, [-1.22, 1.22]],
        [0.64, 0.125, [-0.8, 0.8]],
        [0.72, 0.13, [-0.4, 0.4]],
        [0.76, 0.135, [0]],
      ]) {
        leaf(WHITE, l, w, L);
        leaf(0xe0246a, l - 0.045, w - 0.02, L);
      }
      leaf(0xf6b41e, 0.3, 0.06, [-0.42, 0, 0.42]);
      s.lines(
        WHITE,
        [-0.4, -0.49].map((y, k) =>
          soft(
            [-3, -2, -1, 0, 1, 2, 3].map(i => [i * (0.12 - k * 0.03), y + (i & 1 ? 0.018 : -0.018)]),
            lo ? 1 : 4,
          ),
        ),
        0.009,
      );
    },
    /* a peacock with its tail open */
    (s, lo) => {
      const n = lo ? 9 : 11,
        o = [0, -0.3],
        A = Array.from({ length: n }, (_, i) => ((i / (n - 1)) * 2 - 1) * 1.66),
        tip = (q, r) => [o[0] + Math.sin(q) * r, o[1] + Math.cos(q) * r],
        B = 0x1f4fb0;
      for (const [c, d] of [
        [WHITE, 0],
        [0x1f8a5a, 0.022],
      ])
        for (const q of A) {
          const r = 0.84 - 0.2 * Math.abs(q / 1.66);
          s.fill(c, turned(petal(r - d, 0.125 - d, lo ? 5 : 9, 0.76), q, o[0], o[1]), tip(q, r * 0.6));
        }
      const eye = A.map(q => tip(q, (0.84 - 0.2 * Math.abs(q / 1.66)) * 0.78));
      s.dots(0xf6b41e, eye, 0.058);
      s.dots(B, eye, 0.03);
      /* body, neck and head, with a white edge so that they stand out from the tail */
      const neck = soft(
        [
          [0, -0.46],
          [-0.02, -0.3],
          [0.02, -0.12],
          [-0.02, 0.03],
        ],
        lo ? 2 : 6,
      );
      for (const [c, d] of [
        [WHITE, 0.018],
        [B, 0],
      ]) {
        s.lines(c, [neck], t => 0.125 - 0.09 * Math.pow(t, 0.7) + d);
        s.dots(c, [[-0.03, 0.05]], 0.062 + d);
      }
      s.fill(0xf07a1e, [
        [-0.08, 0.075],
        [-0.17, 0.035],
        [-0.08, 0.025],
      ]);
      s.lines(
        B,
        [-0.5, 0, 0.5].map(q => [
          [-0.02, 0.1],
          [-0.02 + Math.sin(q) * 0.11, 0.1 + Math.cos(q) * 0.11],
        ]),
        0.008,
      );
      s.dots(
        0xf6b41e,
        [-0.5, 0, 0.5].map(q => [-0.02 + Math.sin(q) * 0.12, 0.1 + Math.cos(q) * 0.12]),
        0.018,
      );
      s.dots(WHITE, [[-0.045, 0.06]], 0.014);
    },
    /* eight clay lamps round a star, for the evening of Lakshmi puja */
    (s, lo) => {
      const A = Array.from({ length: 8 }, (_, i) => (i / 8) * TAU),
        star = (r, q, n) => Array.from({ length: n * 2 }, (_, i) => round([0, 0], i & 1 ? r * q : r, n * 2, i));
      s.fill(WHITE, ring(0.66, lo ? 16 : 40), [0, 0]);
      s.fill(0x5a2a8a, ring(0.635, lo ? 16 : 40), [0, 0]);
      const put = (c, P, y) =>
        A.forEach(q => {
          const x = Math.sin(q) * 0.37,
            z = Math.cos(q) * 0.37;
          s.fill(c, turned(P, q, x, z), turned([[0, y]], q, x, z)[0]);
        });
      put(0xf6c52a, petal(0.22, 0.05, lo ? 3 : 7, 0.36), 0.08);
      put(0xf07a1e, petal(0.13, 0.026, lo ? 3 : 6, 0.36), 0.05);
      put(
        0xc0392b,
        [
          [-0.105, 0.03],
          [-0.085, -0.03],
          [-0.045, -0.065],
          [0.045, -0.065],
          [0.085, -0.03],
          [0.105, 0.03],
          [0, 0.005],
        ],
        -0.03,
      );
      s.fill(WHITE, star(0.27, 0.56, 8), [0, 0]);
      s.fill(0xf07a1e, star(0.235, 0.56, 8), [0, 0]);
      s.fill(0xf6c52a, star(0.13, 0.5, 8), [0, 0]);
      if (!lo)
        s.dots(
          WHITE,
          A.map(q => [Math.sin(q + PI / 8) * 0.55, Math.cos(q + PI / 8) * 0.55]),
          0.021,
        );
    },
    /* alpana, Bengal: white rice paste on a red earth floor, a vine of leaves round a flower */
    (s, lo) => {
      const n = 12,
        wave = Array.from({ length: n * 2 }, (_, i) => round([0, 0], i & 1 ? 0.5 : 0.4, n * 2, i));
      s.fill(0xa63c22, ring(0.68, lo ? 14 : 40), [0, 0]);
      s.lines(WHITE, [ring(0.64, lo ? 14 : 48)], 0.009, true);
      s.lines(WHITE, [soft(wave, lo ? 1 : 4, true)], 0.011, true);
      wave.forEach((p, i) => {
        const q = Math.atan2(p[0], p[1]),
          out = !(i & 1),
          l = out ? 0.17 : 0.15,
          a = out ? q + 0.5 : q + PI - 0.5;
        s.fill(WHITE, turned(petal(l, 0.032, lo ? 2 : 6, 0.45), a, p[0], p[1]));
      });
      for (let i = 0; i < 8; i++) s.fill(WHITE, turned(petal(0.25, 0.062, lo ? 3 : 8, 0.62), (i / 8) * TAU));
      for (let i = 0; i < 8 && !lo; i++)
        s.fill(0xa63c22, turned(petal(0.13, 0.022, 5, 0.6), (i / 8) * TAU, Math.sin((i / 8) * TAU) * 0.09, Math.cos((i / 8) * TAU) * 0.09));
      s.dots(0xa63c22, [[0, 0]], 0.05);
      s.dots(WHITE, [[0, 0]], 0.028);
    },
    /* mandana, Rajasthan: chalk white on a square of red geru, all straight lines */
    (s, lo) => {
      const sq = (r, t = 0.5) => ring(r, 4, 0, 0, t),
        W = lo ? 0.014 : 0.012,
        four = f => [0, 1, 2, 3].map(i => turned(f, (i / 4) * TAU));
      s.fill(0x9c2f1c, sq(0.84), [0, 0]);
      s.lines(
        WHITE,
        [0, 1, 2, 3].map(i => [sq(0.79)[i], sq(0.79)[(i + 1) % 4]]),
        W,
      );
      s.lines(
        WHITE,
        [0, 1, 2, 3].map(i => [sq(0.74, 0)[i], sq(0.74, 0)[(i + 1) % 4]].map(p => [p[0] * 0.72, p[1] * 0.72])),
        W,
      );
      for (const q of four([
        [0.3, 0.5],
        [0.5, 0.5],
        [0.5, 0.3],
      ]))
        s.fill(WHITE, q);
      for (const q of four([
        [-0.11, 0.37],
        [0, 0.48],
        [0.11, 0.37],
      ]))
        s.fill(0xf0a41e, q);
      s.fill(WHITE, sq(0.36), [0, 0]);
      s.fill(0x9c2f1c, sq(0.325), [0, 0]);
      for (const [c, k, l] of [
        [0xf0a41e, 0.5, 0.27],
        [WHITE, 0, 0.21],
      ])
        for (let i = 0; i < 4; i++) {
          const P = [
            [0, 0],
            [0.045, 0.1],
            [0, l],
            [-0.045, 0.1],
          ];
          s.fill(c, turned(P, ((i + k) / 4) * TAU));
        }
      s.dots(0x9c2f1c, [[0, 0]], 0.03);
    },
  ];
  DRAW.forEach((f, i) => {
    FGEO['rang' + (i + 3)] = g => f(sheet(g), g.lo);
  });
}
