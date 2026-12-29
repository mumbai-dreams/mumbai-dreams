/* ============================================================
   17k  SOUNDS OF THE SIDE STORIES, worked out like all others (17a): a dog's claws, tongue, nose and breath; the gate of a lift with its forty joints and its bolt,
        and the tick of a floor going by. Each of these functions is copied into a worker as text, so it may use nothing but T and make
   ============================================================ */
WORKS.push(function (T, make) {
  const { F, rng, bq, puff, sing } = T,
    one = (len, r, seed, f) => () => {
      const x = F((r * len) | 0);
      f(x, r, rng(seed));
      return { r, c: [x], loop: false };
    },
    noise = (x, r, R, t0, len, a, shape) => {
      const n = (len * r) | 0,
        o = (t0 * r) | 0;
      for (let i = 0; i < n && i + o < x.length; i++) x[i + o] += R.n() * a * shape(i / n);
    };
  /* a claw on stone: a dry tick with a little ring */
  for (let v = 0; v < 4; v++)
    make['claw' + v] = one(0.06, 24000, 9100 + v, (x, r, R) => {
      noise(x, r, R, 0, 0.012, 0.9, u => Math.pow(1 - u, 4));
      noise(x, r, R, 0.009 + v * 0.002, 0.01, 0.45, u => Math.pow(1 - u, 4));
      bq(x, 'hp', 2300 + v * 260, 0.8, r);
      bq(x, 'pk', 4300 + v * 420, 3.2, r, 9);
    });
  /* the tongue in the water */
  for (let v = 0; v < 3; v++)
    make['lap' + v] = one(0.16, 24000, 9120 + v, (x, r, R) => {
      for (let i = 0; i < x.length; i++) {
        const t = i / r,
          f = 420 + v * 70 + 900 * t * 6;
        x[i] += Math.sin(6.283 * f * t) * Math.exp(-t * 46) * 0.5;
      }
      noise(x, r, R, 0.01, 0.07, 0.35, u => Math.sin(Math.PI * u) * (1 - u));
      bq(x, 'pk', 1500 + v * 200, 1.4, r, 7);
    });
  /* two short breaths through the nose */
  for (let v = 0; v < 2; v++)
    make['sniff' + v] = one(0.42, 24000, 9130 + v, (x, r, R) => {
      for (const [t0, a] of [
        [0, 1],
        [0.15 + 0.03 * v, 0.8],
        [0.29, 0.6],
      ])
        noise(x, r, R, t0, 0.085, 0.5 * a, u => Math.sin(Math.PI * u) ** 1.4);
      bq(x, 'bp', 2500 + v * 500, 0.9, r);
    });
  make.pant = one(0.55, 24000, 9140, (x, r, R) => {
    noise(x, r, R, 0, 0.17, 0.4, u => Math.sin(Math.PI * u));
    noise(x, r, R, 0.24, 0.24, 0.28, u => Math.sin(Math.PI * u));
    bq(x, 'bp', 1350, 0.7, r);
  });
  /* a small question, high and falling */
  for (let v = 0; v < 2; v++)
    make['whine' + v] = one(0.62 + v * 0.2, 24000, 9150 + v, (x, r, R) => {
      sing(
        x,
        0.01,
        0.55 + v * 0.18,
        u => (v ? 900 : 760) * (1 + 0.22 * Math.sin(Math.PI * Math.min(1, u * 1.3)) - 0.2 * u),
        u => Math.sin(Math.PI * Math.pow(u, 0.6)) * 0.5,
        [1, 0.32, 0.1, 0.05],
        r,
        R,
        { jit: 0.25, air: 0.1 },
      );
    });
  /* breath out, the head goes down: content */
  make.dogsigh = one(1.1, 24000, 9160, (x, r, R) => {
    noise(x, r, R, 0, 0.95, 0.5, u => Math.min(1, u * 9) * Math.pow(1 - u, 1.6));
    bq(x, 'bp', 900, 0.8, r);
    sing(
      x,
      0.05,
      0.7,
      u => 150 - 40 * u,
      u => (1 - u) * 0.12,
      [1, 0.5, 0.3],
      r,
      R,
      { jit: 0.6, air: 0.4 },
    );
  });
  /* rain out of the coat: ears against the head, twenty times in a second and a half */
  make.dogshake = one(1.5, 24000, 9170, (x, r, R) => {
    for (let i = 0; i < 27; i++) {
      const t = 0.04 + i * 0.052;
      noise(x, r, R, t, 0.03, 0.55 * Math.sin((Math.PI * (i + 1)) / 28), u => Math.pow(1 - u, 2));
    }
    noise(x, r, R, 0, 1.4, 0.12, u => Math.sin(Math.PI * u));
    bq(x, 'bp', 1700, 0.6, r);
    puff(x, 0, 6, 0.1, 0.4, r, R, false);
  });
});
/* ---------- two gates and a needle ---------- */
WORKS.push(function (T, make) {
  const { F, rng, bq, ding, puff } = T,
    one = (len, r, seed, f) => () => {
      const x = F((r * len) | 0);
      f(x, r, rng(seed));
      return { r, c: [x], loop: false };
    };
  /* the gate of a lift: forty joints that run together, and the bolt that falls: kh, chak */
  make.liftgate = one(0.75, 24000, 9201, (x, r, R) => {
    for (let i = 0; i < 26; i++) puff(x, (r * (0.01 + i * 0.013 + R() * 0.006)) | 0, 3, 0.18 + 0.12 * R(), 0.7, r, R, false);
    const y = F(x.length);
    for (const [t, a] of [
      [0.38, 1],
      [0.43, 0.7],
    ]) {
      puff(y, (r * t) | 0, 5, a, 0.6, r, R, false);
      for (const [f, d, g] of [
        [620, 24, 0.5],
        [1480, 30, 0.35],
        [2950, 42, 0.25],
      ])
        for (let i = (t * r) | 0; i < x.length; i++) {
          const u = i / r - t;
          y[i] += Math.sin(6.283 * f * u) * Math.exp(-u * d) * g * a;
        }
    }
    bq(x, 'hp', 900, 0.7, r);
    for (let i = 0; i < x.length; i++) x[i] = x[i] * 0.7 + y[i] * 0.6;
    void ding;
  });
  /* one floor further: a small dry tick behind brass */
  make.liftstep = one(0.25, 24000, 9202, (x, r, R) => {
    puff(x, 0, 3, 0.7, 0.6, r, R, false);
    for (let i = 0; i < x.length; i++) {
      const u = i / r;
      x[i] += (Math.sin(6.283 * 1900 * u) * 0.3 + Math.sin(6.283 * 3270 * u) * 0.16) * Math.exp(-u * 34);
    }
  });
});
