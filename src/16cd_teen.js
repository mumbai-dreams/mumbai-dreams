/* ============================================================
   6. THREE CUPS (तीन कप): a folding table, a parasol, a man with long sleeves. It stands wherever the edge of the maidan leaves room for it
   ============================================================ */
{
  const { add, tilt, rod, disk, letter, worn, YO, LITB } = SETS;
  function buildTeen(g) {
    /* crossed legs, a board, green cloth down to the knees */ g.push();
    g.sub(0, 0, -1.15, 0);
    g.mat(K.timber, 0x8a6236, 0.8);
    for (const z of [-0.21, 0.2]) {
      rod(g, [-0.32, 0, z], [0.32, 0.7, z], 0.014, 6);
      rod(g, [0.32, 0, z + 0.03], [-0.32, 0.7, z + 0.03], 0.014, 6);
    }
    for (const s of [-1, 1]) rod(g, [s * 0.31, 0.03, -0.21], [s * 0.31, 0.03, 0.23], 0.012, 5);
    g.box(-0.42, 0.7, -0.27, 0.42, 0.726, 0.27);
    g.mat(K.cotton, 0x1f6b45, 0.85, 0, LITB);
    g.sheet(
      18,
      9,
      (u, v) => {
        const x = lerp(-0.455, 0.455, u),
          q = v * 1.02,
          t = Math.max(0, q - 0.6);
        return t ? [x, 0.7335 - t, 0.302 + 0.013 * Math.sin(u * 27) * Math.min(1, t * 6)] : [x, 0.7335, -0.298 + q];
      },
      (u, v) => [u * 0.92, v * 1.02],
      { back: true },
    );
    for (const s of [-1, 1])
      g.sheet(
        10,
        4,
        (u, v) => [s * (0.458 + 0.01 * Math.sin(u * 21) * v), 0.7335 - v * 0.3, (s > 0 ? 1 - u : u) * 0.6 - 0.298],
        (u, v) => [u * 0.6, v * 0.3],
        { back: true },
      );
    g.mat(K.cotton, 0xf0b429, 0.85, 0, LITB);
    for (const z of [-0.262, 0.252]) g.box(-0.45, 0.7338, z, 0.45, 0.735, z + 0.014, 'dblr');
    for (const x of [-0.436, 0.422]) g.box(x, 0.7338, -0.262, x + 0.014, 0.735, 0.266, 'dblr');
    /* the tin for the money, a bell for the winner that is still as good as new */ g.mat(K.paint, 0xb03a26, 0.35, 0.2);
    g.lathe(
      0.345,
      -0.185,
      [
        [0.045, 0.735],
        [0.045, 0.8],
        [0.042, 0.803],
        [0.04, 0.742],
      ],
      14,
    );
    g.mat(K.brass, 0xffffff, 0.25, 0.85);
    g.lathe(
      -0.355,
      -0.19,
      [
        [0.036, 0.735],
        [0.036, 0.741],
        [0.03, 0.752],
        [0.013, 0.767],
        [0.004, 0.771],
        [0.004, 0.779],
        [0.001, 0.783],
      ],
      12,
    );
    g.pop();
    /* a stool nobody sits on, a shoulder bag full of cups */ g.mat(K.plastic, 0xb8372c, 0.45);
    g.lathe(
      0.62,
      -1.95,
      [
        [0.155, 0],
        [0.15, 0.02],
        [0.125, 0.36],
        [0.135, 0.385],
        [0.135, 0.41],
        [0.03, 0.415],
      ],
      14,
    );
    g.disc(0.62, 0.415, -1.95, 0.035, 10);
    g.mat(K.canvas, 0x7a6238, 0.85, 0, LITB);
    g.lathe(
      0.62,
      -1.95,
      [
        [0.001, 0.418],
        [0.11, 0.422],
        [0.135, 0.47],
        [0.12, 0.56],
        [0.08, 0.62],
        [0.055, 0.625],
        [0.001, 0.6],
      ],
      14,
    );
    g.mat(K.brass, 0xffffff, 0.22, 0.9);
    for (const [x, z] of [
      [0.59, -1.94],
      [0.65, -1.97],
    ])
      g.lathe(
        x,
        z,
        [
          [0.036, 0.6],
          [0.04, 0.66],
          [0.036, 0.668],
          [0.001, 0.67],
        ],
        12,
      );
    /* the parasol: eight panels, eight ribs, a pole in a block of cement */ g.mat(K.concrete, 0xaaa498, 0.9);
    g.cyl(-0.72, 0, -1.72, 0.2, 0.13, 0.17, 14);
    g.disc(-0.72, 0.13, -1.72, 0.17, 14);
    g.mat(K.galv, 0xc4cacc, 0.35, 0.7);
    g.cyl(-0.72, 0.1, -1.72, 0.019, 2.42, 0.017, 8);
    tilt(g, -0.72, 1.98, -1.72, 0.1, 0, -0.13, g => {
      const N = 8,
        R0 = 1.16,
        H = 0.42,
        at = (a, r) => {
          const f = Math.abs(Math.sin((a * N) / 2));
          return [
            Math.sin(a) * R0 * r * (1 - 0.035 * f * r),
            H * (1 - r * r * 0.92) - 0.045 * f * r * r,
            Math.cos(a) * R0 * r * (1 - 0.035 * f * r),
          ];
        };
      for (let i = 0; i < N; i++) {
        g.mat(K.cotton, i % 2 ? 0xf0b429 : 0xc42f2a, 0.85, 0, LITB);
        g.sheet(
          6,
          6,
          (u, v) => at(((i + u) / N) * TAU, 0.02 + v * 0.98),
          (u, v) => [u * 0.9 * v, v * 1.2],
          { back: true },
        );
        /* the valance */ g.sheet(
          6,
          1,
          (u, v) => {
            const p = at(((i + u) / N) * TAU, 1);
            return [p[0] * (1 + 0.01 * v), p[1] - v * (0.1 + 0.035 * Math.sin(u * PI)), p[2] * (1 + 0.01 * v)];
          },
          (u, v) => [u * 0.9, v * 0.12],
          { back: true },
        );
      }
      g.mat(K.galv, 0xb4babc, 0.35, 0.7);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU;
        g.tube(
          [
            [0, H - 0.012, 0],
            [...at(a, 0.5)].map((q, j) => (j === 1 ? q - 0.014 : q)),
            [...at(a, 0.97)].map((q, j) => (j === 1 ? q - 0.012 : q)),
          ],
          0.0055,
          4,
        );
        rod(
          g,
          [0, 0.06, 0],
          [...at(a, 0.52)].map((q, j) => (j === 1 ? q - 0.016 : q)),
          0.0045,
          4,
        );
      }
      g.lathe(
        0,
        0,
        [
          [0.022, H - 0.02],
          [0.026, H + 0.02],
          [0.012, H + 0.06],
          [0.001, H + 0.075],
        ],
        8,
      );
    });
    /* a lantern on one of the ribs */ g.mat(K.metal, 0x8a6a2a, 0.35, 0.7);
    g.push();
    g.sub(-0.28, 0, -1.42);
    rod(g, [0, 1.78, 0], [0, 2.06, 0], 0.003, 4);
    g.lathe(
      0,
      0,
      [
        [0.05, 1.48],
        [0.054, 1.5],
        [0.036, 1.53],
      ],
      12,
    );
    g.lathe(
      0,
      0,
      [
        [0.036, 1.65],
        [0.06, 1.67],
        [0.022, 1.73],
        [0.009, 1.78],
      ],
      12,
    );
    g.mat(K.plain, 0xffe0a8, 0.3, 0, 0.95);
    g.lathe(
      0,
      0,
      [
        [0.034, 1.53],
        [0.041, 1.59],
        [0.034, 1.65],
      ],
      12,
    );
    g.pop();
    /* the board: two planks and a promise */ g.push();
    g.sub(1.02, 0, -0.86, -0.42);
    g.mat(K.timber, 0x6a4a2c, 0.85);
    g.box(-0.33, 0.1, -0.032, 0.33, 1.02, -0.004);
    for (const s of [-1, 1]) {
      g.box(s * 0.3 - 0.02, 0, -0.034, s * 0.3 + 0.02, 1.05, 0.002);
      rod(g, [s * 0.3, 0.98, -0.03], [s * 0.3, 0, -0.36], 0.013, 5);
    }
    g.pop();
  }
  function promise(k, w, h) {
    k.fillStyle = '#17324a';
    k.fillRect(0, 0, w, h);
    k.strokeStyle = '#ffd23c';
    k.lineWidth = 8;
    k.strokeRect(14, 14, w - 28, h - 28);
    letter(k, 'तीन कप', w / 2, h * 0.16, h * 0.19, { f: YO, wt: 400, c: '#ffd23c', max: w * 0.8 });
    letter(k, 'THREE CUPS', w / 2, h * 0.33, h * 0.1, { c: '#fff3d6', max: w * 0.8 });
    for (let i = 0; i < 3; i++) {
      const x = w * (0.24 + i * 0.26),
        y = h * 0.5;
      k.fillStyle = '#d8a83a';
      k.beginPath();
      k.moveTo(x - w * 0.085, y + h * 0.07);
      k.lineTo(x - w * 0.058, y - h * 0.07);
      k.lineTo(x + w * 0.058, y - h * 0.07);
      k.lineTo(x + w * 0.085, y + h * 0.07);
      k.closePath();
      k.fill();
    }
    letter(k, 'ONE BALL', w / 2, h * 0.66, h * 0.088, { c: '#fff3d6', max: w * 0.8 });
    letter(k, 'HONEST HANDS', w / 2, h * 0.77, h * 0.088, { c: '#fff3d6', max: w * 0.8 });
    letter(k, 'Sleeves not included', w / 2, h * 0.885, h * 0.056, { c: '#ffd23c', max: w * 0.76 });
    worn(k, w, h, 83, 0.6);
  }
  const T = add('teen', 0, 0, 0, {
    build: buildTeen,
    r: 120,
    kw: 1.5,
    kd: 2.4,
    glow: [[-0.28, 1.59, -1.42, 0.34, 1.5, 0.9, 0.42]],
    solid: [
      [0, -1.15, 0.46, 0.3, 0.73],
      [-0.72, -1.72, 0.16, 0.16, 2.4],
      [0.62, -1.95, 0.15, 0.15, 0.6],
      [1.02, -0.92, 0.32, 0.12, 1.0, -0.42],
    ],
    boards: [
      {
        x: 1.02 + 0.006 * Math.sin(-0.42),
        y: 0.56,
        z: -0.86 + 0.006 * Math.cos(0.42),
        yaw: -0.42,
        w: 0.6,
        h: 0.84,
        cell: [0, 0, 512, 716],
        draw: promise,
      },
    ],
  });
  /* beside a road, on open ground of the club's own maidan if there is room, clear of trees, poles and everybody else's corner */
  function plot(cx, cz, R, W, D, ok) {
    const r = RNG(31);
    for (let i = 0; i < 1200; i++) {
      const a = r() * TAU,
        q = Math.sqrt(r()) * R,
        x = cx + Math.sin(a) * q,
        z = cz + Math.cos(a) * q,
        e = nearestEdge(x, z, 40, e => e.cls < 5);
      if (!e || e.d < e.e.hw + 0.6) continue;
      const o = edgeAt(e.e, e.s, {}),
        side = (x - o.x) * o.dz - (z - o.z) * o.dx > 0 ? 1 : -1,
        nx = o.dz * side,
        nz = -o.dx * side,
        X = o.x + nx * (e.e.hw + 1.9),
        Z = o.z + nz * (e.e.hw + 1.9),
        yaw = Math.atan2(-nx, -nz),
        c = Math.cos(yaw),
        s = Math.sin(yaw);
      if (!ok(X, Z, X - (s * D) / 2, Z - (c * D) / 2)) continue;
      let free = true;
      for (let u = -W / 2; u <= W / 2 && free; u += 0.6)
        for (let v = 0; v <= D; v += 0.6) {
          const px = X + c * u - s * v,
            pz = Z - s * u - c * v,
            b = blockAt(px, pz);
          if (b < 0 || b >= medOff || distSolid(px, pz, 0.45) || !LAND(px, pz)) {
            free = false;
            break;
          }
        }
      if (free) return [X, Z, yaw];
    }
    return null;
  }
  HOOK.load.unshift(() => {
    const c = SETS.L.find(q => q.n === 'club'),
      b = c ? blockAt(c.x - c.s * 3, c.z - c.c * 3) : -1,
      alone = (x, z) => SETS.L.every(q => q === T || hyp(q.x - x, q.z - z) > 20),
      p =
        (c && plot(c.x, c.z, 170, 3.4, 3.2, (x, z, mx, mz) => alone(x, z) && blockAt(mx, mz) === b)) ||
        plot(300, 175, 170, 3.4, 3.2, alone);
    if (!p) {
      SETS.L.splice(SETS.L.indexOf(T), 1);
      return;
    }
    Object.assign(T, { x: p[0], z: p[1], yaw: p[2], c: Math.cos(p[2]), s: Math.sin(p[2]) });
  });
}
