/* ============================================================
   17i  THE SOUND OF A BURST, worked out like everything in 17a: a crack that tears, a thump under it, a roar that rolls off between the houses,
        glass that rains, sheet metal that lands, the breath of burning fuel. blast0..2 near, blastfar0..1 from streets away, whoomp0..1 when fuel catches,
        drop0..1 a car falling back on the road, glassrain0..1, tyrepop0..1, fire_loop and fire_crackle for as long as something burns.
        SND.deaf(k): your ears after one that was too close
   ============================================================ */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, ding, puff, wash, wob, loop, hit, room, clamp, lerp } = T;
  /* noise whose cut-off falls: bright at the bang, dull a moment later. f(t) = Hz, a(t) = strength */
  const sweep = (x, r, R, f, a) => {
    let l = 0,
      b = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / r,
        g = 2 * Math.sin(Math.PI * Math.min(0.24, f(t) / r)),
        h = R.n() - l - 1.25 * b;
      b += g * h;
      l += g * b;
      x[i] += l * a(t);
    }
  };
  const thump = (x, r, f0, f1, k, dec, a, t0 = 0) => {
    let ph = 0;
    for (let i = (t0 * r) | 0; i < x.length; i++) {
      const t = i / r - t0;
      ph += (TAU * (f1 + (f0 - f1) * Math.exp(-t * k))) / r;
      const e = Math.exp(-t * dec) * Math.min(1, t * 700);
      if (e < 1e-4 && t > 0.1) break;
      x[i] += Math.sin(ph) * e * a;
    }
  };
  const add = (x, y, i0, g) => {
    for (let i = 0; i < y.length && i + i0 < x.length; i++) x[i + i0] += y[i] * g;
  };
  for (let v = 0; v < 3; v++)
    make['blast' + v] = () => {
      const r = 32000,
        n = (r * 4.2) | 0,
        R = rng(7100 + v * 13),
        x = F(n),
        y = F(n),
        tail = F(n);
      /* the crack */ puff(x, 0.001 * r, 1.1, 2.6, 0.95, r, R, false);
      puff(x, 0.003 * r, 9, 2.4, 0.72, r, R, false);
      /* it tears: a handful of blows on each other's heels */ for (let i = 0; i < 9; i++) {
        const t = 0.004 + Math.pow(R(), 1.6) * 0.16;
        puff(x, t * r, R.r(3, 16), R.r(0.5, 1.5) * Math.exp(-t * 7), R.r(0.35, 0.75), r, R, false);
      }
      thump(x, r, 128 - v * 9, 31, 13, 4.6, 2.5);
      thump(x, r, 66, 27, 5, 2.5, 1.5, 0.012);
      /* the part that a small speaker can still give */ thump(x, r, 245 - v * 14, 92, 14, 6.2, 1.7, 0.004);
      {
        const u = wob(n, 420, 7250 + v);
        sweep(
          x,
          r,
          R,
          t => 250 + 6200 * Math.exp(-t * 6.6),
          t => 2.5 * Math.exp(-t * 3.7) * Math.min(1, t * 400) * (0.75 + 0.45 * u((t * r) | 0) * Math.exp(-t * 2.2)),
        );
      }
      /* fire rolling up after it */ const w = wob(n, 26, 7200 + v);
      sweep(
        tail,
        r,
        R,
        t => 120 + 420 * Math.exp(-t * 1.1),
        t => 1.25 * Math.min(1, t * 6) * Math.exp(-t * 1.35),
      );
      for (let i = 0; i < n; i++) x[i] += tail[i] * (1 + 0.45 * w(i));
      for (let i = 0; i < n; i++) x[i] = Math.tanh(x[i] * 1.15);
      /* pieces come down */ for (let i = 0; i < 26; i++) {
        const t = 0.55 + Math.pow(R(), 0.8) * 2.9,
          a = R.r(0.02, 0.15) * Math.exp(-(t - 0.5) * 0.5),
          f = R.lg(260, 1900);
        for (const k of [1, 2.31, 3.62, 5.2])
          ding(x, t * r, f * k * R.r(0.97, 1.03), R.r(0.05, 0.3) / Math.sqrt(k), a / k, r, false, R() * 6);
        puff(x, t * r, R.r(2, 7), a * 1.2, 0.5, r, R, false);
      }
      y.set(x);
      /* the street gives it back, a little different on each side */ const wet = [Float32Array.from(x), Float32Array.from(x)];
      wet.forEach((c, k) => {
        bq(c, 'lp', 1500 - k * 200, 0.6, r, 0, false);
      });
      for (const [t, g] of [
        [0.09, 0.3],
        [0.19, 0.24],
        [0.34, 0.17],
        [0.52, 0.12],
        [0.83, 0.07],
      ]) {
        add(x, wet[0], ((t + R() * 0.02) * r) | 0, g);
        add(y, wet[1], ((t + 0.012 + R() * 0.025) * r) | 0, g);
      }
      return hit(r, [x, y], -8.5);
    };
  for (let v = 0; v < 2; v++)
    make['blastfar' + v] = () => {
      const r = 16000,
        n = (r * 5) | 0,
        R = rng(7300 + v * 11),
        x = F(n),
        w = wob(n, 22, 7310 + v);
      thump(x, r, 74, 30, 5, 2.4, 1.6);
      sweep(
        x,
        r,
        R,
        t => 90 + 620 * Math.exp(-t * 3.2),
        t => 1.8 * Math.min(1, t * 60) * Math.exp(-t * 1.7),
      );
      for (let i = 0; i < n; i++) x[i] *= 1 + 0.35 * w(i);
      const c = Float32Array.from(x);
      for (const [t, g] of [
        [0.23, 0.5],
        [0.55, 0.38],
        [0.95, 0.24],
        [1.6, 0.14],
      ])
        add(x, c, ((t + R() * 0.05) * r) | 0, g);
      return hit(r, [x], -13);
    };
  /* fuel that catches: a breath in, then a soft heavy push */ for (let v = 0; v < 2; v++)
    make['whoomp' + v] = () => {
      const r = 24000,
        n = (r * 1.5) | 0,
        R = rng(7400 + v * 9),
        x = F(n);
      sweep(
        x,
        r,
        R,
        t => 130 + 900 * Math.exp(-Math.pow((t - 0.13) * 7, 2)),
        t => 2.2 * (t < 0.13 ? Math.pow(t / 0.13, 2) : Math.exp(-(t - 0.13) * 4.2)),
      );
      thump(x, r, 88, 42, 9, 6, 1.5, 0.1);
      for (let i = 0; i < 40; i++) puff(x, (0.15 + R() * 1.1) * r, R.r(0.4, 2), 0.25 * R() * R(), R.r(0.5, 0.9), r, R, false);
      return hit(r, [x], -15);
    };
  /* a ton of steel let fall */ for (let v = 0; v < 2; v++)
    make['drop' + v] = () => {
      const r = 24000,
        n = (r * 1.7) | 0,
        R = rng(7500 + v * 7),
        x = F(n);
      thump(x, r, 92, 38, 18, 8, 2.0);
      for (const [t, g] of [
        [0, 1],
        [R.r(0.05, 0.09), 0.8],
        [R.r(0.22, 0.3), 0.35],
      ]) {
        puff(x, (t + 0.003) * r, 11, g, 0.34, r, R, false);
        for (const [f, d, a] of [
          [118, 0.22, 0.9],
          [211, 0.26, 0.8],
          [347, 0.3, 0.6],
          [560, 0.24, 0.5],
          [918, 0.2, 0.34],
          [1490, 0.14, 0.24],
          [2600, 0.08, 0.14],
        ])
          ding(x, (t + 0.003) * r, f * R.r(0.95, 1.05), d, a * g * 0.6, r, false, R() * 6);
      }
      for (let i = 0; i < 30; i++) {
        const t = 0.05 + Math.pow(R(), 1.5) * 1.1;
        ding(x, t * r, R.lg(700, 4200), R.r(0.02, 0.08), 0.16 * R() * Math.exp(-t * 2), r, false, R() * 6);
        puff(x, t * r, 1.6, 0.12 * R(), 0.7, r, R, false);
      }
      return hit(r, [x], -13);
    };
  /* panes that went up come down: a hundred little bells over two seconds */ for (let v = 0; v < 2; v++)
    make['glassrain' + v] = () => {
      const r = 32000,
        n = (r * 2.8) | 0,
        R = rng(7600 + v * 5),
        x = F(n),
        y = F(n);
      for (let i = 0; i < 190; i++) {
        const t = 0.02 + Math.pow((R() + R()) / 2, 1.1) * 2.3,
          a = Math.pow(R(), 2) * 0.5 * Math.exp(-Math.abs(t - 0.7) * 0.9),
          c = R() < 0.5 ? x : y;
        ding(c, t * r, R.lg(2400, 11500), R.r(0.012, 0.07), a, r, false, R() * 6);
        if (R() < 0.3) puff(c, t * r, 0.8, a * 0.7, 0.92, r, R, false);
      }
      for (let i = 0; i < n; i++) {
        const a = x[i],
          b = y[i];
        x[i] = a + b * 0.35;
        y[i] = b + a * 0.35;
      }
      return hit(r, [x, y], -19);
    };
  for (let v = 0; v < 2; v++)
    make['tyrepop' + v] = () => {
      const r = 24000,
        n = (r * 1.2) | 0,
        R = rng(7700 + v * 5),
        x = F(n);
      puff(x, 0.001 * r, 2.2, 2.4, 0.8, r, R, false);
      puff(x, 0.002 * r, 14, 1.5, 0.45, r, R, false);
      thump(x, r, 190, 70, 30, 22, 1.3);
      let l = 0,
        h = 0;
      for (let i = (r * 0.02) | 0; i < n; i++) {
        const t = i / r,
          w = R.n();
        l += (w - l) * 0.55;
        h += (l - h) * 0.12;
        x[i] += (l - h) * 0.34 * Math.exp(-t * 4.6) * (0.75 + 0.25 * Math.sin(t * 160));
      }
      /* rubber slapping */ for (let i = 0; i < 4; i++)
        puff(x, (0.1 + i * 0.11 + R() * 0.03) * r, 9, 0.3 * (1 - i * 0.2), 0.22, r, R, false);
      return hit(r, [x], -13);
    };
  /* the roar: air dragged in from all sides, uneven; and the spitting on top of it */
  make.fire_loop = () => {
    const r = 24000,
      n = (r * 7) | 0,
      x = wash(
        1 << 17,
        r,
        [
          [31, -14],
          [63, -4],
          [125, 0],
          [250, -2],
          [500, -8],
          [1000, -15],
          [2000, -22],
          [4000, -29],
          [8000, -36],
        ],
        7801,
      )[0],
      a = wob(1 << 17, 40, 7802),
      b = wob(1 << 17, 190, 7803);
    for (let i = 0; i < x.length; i++) x[i] *= Math.max(0.15, 1 + 0.42 * a(i) + 0.2 * b(i));
    void n;
    return loop(r, [x], -21);
  };
  make.fire_crackle = () => {
    const r = 24000,
      x = F(1 << 17),
      R = rng(7811),
      w = wob(1 << 17, 13, 7812);
    for (let i = 0; i < 620; i++) {
      const p = R() * x.length,
        k = Math.max(0, 0.55 + 0.6 * w(p | 0)),
        a = Math.pow(R(), 3.2) * k;
      puff(x, p, R.r(0.25, 1.6), a, R.r(0.55, 0.95), r, R, true);
      if (R() < 0.25) ding(x, p, R.lg(500, 2600), R.r(0.008, 0.03), a * 0.6, r, true, R() * 6);
      if (R() < 0.05) {
        puff(x, p, R.r(5, 14), a * 1.6 + 0.05, 0.3, r, R, true);
      }
    }
    for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 1.8) / 1.8;
    return loop(r, [x], -27);
  };
});
/* too close: for a second or two everything comes through wool, with a thin tone in it */
{
  let busy = 0;
  SND.deaf = k => {
    if (!SND.ready() || !(k > 0.05)) return;
    const T = SND.tools,
      C = SND.C,
      N = SND.N,
      t = C.currentTime,
      d = 1.1 + 1.9 * k;
    if (t < busy) return;
    busy = t + d + 0.4;
    const f = T.filt('lowpass', lerp(2400, 420, k), -2);
    N.sum.disconnect(N.master);
    N.sum.connect(f);
    f.connect(N.master);
    f.frequency.setValueAtTime(lerp(2400, 420, k), t + 0.16);
    f.frequency.exponentialRampToValueAtTime(17000, t + d);
    setTimeout(
      () => {
        try {
          f.disconnect();
          N.sum.disconnect(f);
        } catch (e) {}
        N.sum.connect(N.master);
      },
      (d + 0.15) * 1000,
    );
    for (const [q, g] of [
      [3720, 0.02],
      [5210, 0.008],
    ]) {
      const e = T.gain(0, N.master);
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(g * k, t + 0.12);
      e.gain.exponentialRampToValueAtTime(0.0001, t + d * 1.25);
      T.osc('sine', q, e, t, t + d * 1.3);
    }
  };
}
