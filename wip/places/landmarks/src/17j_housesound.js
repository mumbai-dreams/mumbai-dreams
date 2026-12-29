/* ============================================================
   17j  THE HOUSE: what a full cricket ground sounds like when something happens (made in the workshop of 17a, asked for by 16j)
   ============================================================ */
/* a full house: sixty throats on one open vowel, each coming in and letting go in its own time, over a wash of claps and breath. 0 four runs, 1 a six, 2 a groan that turns into applause */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, puff, hit, pan2 } = T;
  for (let v = 0; v < 3; v++)
    make['house' + v] = () => {
      const r = 16000,
        S = [3.6, 5.2, 3.0][v],
        n = (r * S) | 0,
        R = rng(9101 + v * 17),
        x = [F(n), F(n)];
      for (let p = 0; p < 62; p++) {
        const wo = R() < 0.3,
          f0 = wo ? R.r(230, 340) : R.r(125, 215),
          t0 = R.r(0.01, 0.3) * r,
          up = R.r(0.1, 0.45) * r,
          end = n * R.r(0.55, 0.97),
          P = pan2(R.n() * 0.95),
          a = R.r(0.5, 1),
          bend = v === 2 ? -0.22 : R.r(0.1, 0.28),
          vb = R.r(4.2, 6.4),
          vd = R.r(0.004, 0.016),
          br = R.r(0.1, 0.3);
        let ph = R(),
          l = 0,
          g0 = 0;
        for (let i = t0 | 0; i < end; i++) {
          const u = (i - t0) / (end - t0),
            e = Math.min(1, (i - t0) / up) * Math.pow(1 - u, 1.15) * a;
          ph += (f0 * (1 + bend * Math.sin(Math.PI * Math.min(1, u * 1.6)) + vd * Math.sin((TAU * vb * i) / r + p))) / r;
          if (ph >= 1) ph -= 1;
          const q = ph / 0.62,
            g = q < 1 ? q * q * (1 - q) * 6.75 : 0,
            y = (g - g0) * 6 + (R() * 2 - 1) * br * 0.5;
          g0 = g;
          l += (y - l) * 0.62;
          x[0][i] += l * e * P[0];
          x[1][i] += l * e * P[1];
        }
      }
      for (let i = 0; i < (520 * S) / 3; i++) {
        const t = R.r(0.12, S - 0.15) * r,
          c = (R() * 2) | 0;
        puff(x[c], t, R.r(1.2, 3), 0.9 * Math.pow(1 - t / n, 0.7) * R(), 0.62, r, R, false);
      }
      for (const c of x) {
        bq(c, 'pk', 760, 1.6, r, 9, false);
        bq(c, 'pk', 1240, 2.0, r, 7, false);
        bq(c, 'pk', 2700, 1.6, r, 5, false);
        bq(c, 'hp', 170, 0.7, r, 0, false);
        bq(c, 'lp', 5200, 0.7, r, 0, false);
      }
      /* the far side of the ring answers a moment later */ const d1 = (r * 0.11) | 0,
        d2 = (r * 0.19) | 0;
      for (let i = n - 1; i >= d2; i--) {
        const a = x[0][i],
          b = x[1][i];
        x[0][i] = a + x[1][i - d1] * 0.34 + x[0][i - d2] * 0.22;
        x[1][i] = b + x[0][i - d1] * 0.34 + x[1][i - d2] * 0.22;
      }
      for (const c of x) for (let i = 0; i < r * 0.25; i++) c[n - 1 - i] *= i / (r * 0.25);
      return hit(r, x, -15);
    };
});
