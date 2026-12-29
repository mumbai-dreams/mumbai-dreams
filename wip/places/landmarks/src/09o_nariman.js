/* ============================================================
   09o  THE POINT: the towers that stand where Marine Drive ends, as one sees them from Chowpatty. Invented houses with invented names:
        Patang House, a white lattice with a kite of neon that turns on its roof · Samachar House, bronze fins and the news of the hour running round its top · the hotel Samudra, whose
        balconies move like the sea in front of it · Moti and Manik, a white and a red tower hand in hand · Kosh Bhavan, a treasury of grey concrete · Sagar Kinara, where people live.
        Every house has a frame of its own: origin at its middle on the pavement, +z to the sea (Kosh Bhavan: to the avenue), +x to the right of somebody who stands before it
   ============================================================ */
const npAt = (x, z, yaw, hw, hd, h) => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return {
    x,
    z,
    yaw,
    c,
    s,
    hw,
    hd,
    h,
    w: (a, b) => [x + a * c + b * s, z - a * s + b * c],
    l: (X, Z) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c],
  };
};
const NPT = {
  far: [],
  kite: npAt(-287.88, 591.12, 4.2, 15, 17, 103),
  news: npAt(-324.12, 645, 4.1, 16.6, 15.6, 92),
  hotel: npAt(-423.7, 768, 4.02, 48, 8, 112),
  twin: npAt(-481.6, 849.4, 4.03, 41, 15, 138),
  bank: npAt(-515.62, 891.12, 5.61, 15.4, 9, 92),
  home: npAt(-551.75, 930.88, 4.02, 15.4, 13, 116),
  run: 0,
  line: '',
  t: 0,
  m: [],
  on: false,
};
for (const k of ['kite', 'news', 'hotel', 'twin', 'bank', 'home']) {
  const p = NPT[k];
  clearPlot(p.x, p.z, p.yaw, -p.hw, -p.hd, p.hw, p.hd, -0.4);
  LMK['np' + k] = { x: p.x, z: p.z, r: Math.min(p.hw, p.hd) + 1 };
}
clearPlot(NPT.hotel.x, NPT.hotel.z, NPT.hotel.yaw, 12, -16, 47, 8, -0.4);
const npWhite = (g, k = 1) => g.mat(K.plaster, [0.9 * k, 0.9 * k, 0.87 * k], 0.62),
  npConc = (g, k = 1) => g.mat(K.concrete, [0.66 * k, 0.63 * k, 0.56 * k], 0.7),
  npGran = (g, k = 1) => g.mat(K.stone, [0.2 * k, 0.19 * k, 0.19 * k], 0.28),
  npBronze = (g, k = 1) => g.mat(K.metal, [0.24 * k, 0.17 * k, 0.11 * k], 0.38, 0.75);
/* words in tubes of light on a frame: h = height of the letters, back = seen from behind as well */
function npNeon(g, s, x, y, z, h, r, col, em) {
  let X = x - ((s.length * 0.8 - 0.2) * h) / 2;
  for (const c of s) {
    const L = MCABC[c];
    if (L)
      for (const l of L) {
        const P = [];
        for (let i = 0; i < l.length; i += 2) P.push([X + l[i] * h, y + l[i + 1] * h, z]);
        g.mat(K.ceramic, col, 0.25, 0, em);
        g.tube(P, r, 5);
      }
    X += h * (c === ' ' ? 0.5 : 0.8);
  }
}
/* foot of a tower: glass hall two storeys high between piers, a slab over it, steps, planters */
function npHall(g, F, hw, hd, h, sd, o = {}) {
  const R = twRing(hw, hd, o.r || 0.4, { bay: 4, n: 3, cx: o.cx, cz: o.cz });
  twFac(F, g, R, 0, 0.3, h, 2, o.lay ?? FL.lobby, o.bay || 3.2, o.tint || [1, 1, 1], sd, 0.9);
  npGran(g);
  twBand(g, R, 0.12, 0, 0.12, 0.36);
  twBand(g, R, 0.12, 0.36, 0, 0.36);
  return R;
}
function npRoofs(g, R, y, x = 0, z = 0, w = 8, d = 6, h = 3.4) {
  g.mat(K.concrete, [0.5, 0.49, 0.46], 0.8);
  twCap(g, R, 0, y);
  g.mat(K.plaster, [0.72, 0.71, 0.67], 0.8);
  g.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, 'd');
  g.mat(K.galv, [0.55, 0.57, 0.57], 0.5, 0.4);
  for (const s of [-1, 1]) {
    g.box(x + s * (w / 2 + 2.2) - 1.3, y, z - 1.6, x + s * (w / 2 + 2.2) + 1.3, y + 1.9, z + 1.6, 'd');
    g.mat(K.plain, [0.06, 0.06, 0.06], 0.6);
    for (const v of [-0.8, 0.8])
      g.lathe(
        x + s * (w / 2 + 2.2),
        z + v,
        [
          [0.55, y + 1.9],
          [0.58, y + 2.1],
          [0.5, y + 2.1],
          [0.02, y + 2.0],
        ],
        12,
      );
    g.mat(K.galv, [0.55, 0.57, 0.57], 0.5, 0.4);
  }
  g.mat(K.plain, [0.04, 0.04, 0.045], 0.6);
  g.lathe(
    x - w * 0.22,
    z,
    [
      [1.1, y + h],
      [1.15, y + h + 1.7],
      [0.5, y + h + 2.0],
      [0.02, y + h + 2.05],
    ],
    14,
  );
}

/* ---------- Patang House ---------- */
function npKiteHouse(g, F) {
  const P = NPT.kite,
    H = 6.8,
    fh = 3.72,
    n = 25,
    top = H + n * fh,
    hw = 13.4,
    R = twRing(hw, hw, 0.9, { bay: 2.95, n: 2 });
  g.at(P.x, CURB, P.z, P.yaw);
  npHall(g, F, 11.2, 11.2, H, 911, { tint: [1.05, 1.05, 1.0] });
  twFac(F, g, R, 0, H, top, n, FL.office, 2.95, [0.94, 0.98, 1.02], 921, 0.55);
  /* the lattice: ribs from the pilotis to the sky, a deep sill on every floor */ npWhite(g, 0.92);
  twBand(g, R, 0, H - 0.06, 0.7, H - 0.06, true);
  for (let f = 0; f <= n; f++) {
    const y = H + f * fh;
    npWhite(g, f % 5 ? 1 : 0.95);
    twBand(g, R, 0.52, y - 0.3, 0.52, y + 0.62);
    twBand(g, R, 0.52, y + 0.62, 0, y + 0.62);
    npWhite(g, 0.7);
    twBand(g, R, 0, y - 0.3, 0.52, y - 0.3, false);
  }
  for (let k = 0; k < 4; k++) {
    g.push();
    g.sub(0, 0, 0, (k * PI) / 2);
    for (let i = 0; i <= 9; i++) {
      const x = -hw + 0.15 + (i * (2 * hw - 0.3)) / 9;
      npWhite(g, 1.02);
      g.box(x - 0.22, H - 0.3, hw, x + 0.22, top + 2.2, hw + 0.92, 'b');
      if (i % 3 === 0) {
        npWhite(g, 0.97);
        g.lathe(
          x,
          hw + 0.3,
          [
            [0.62, 0.3],
            [0.56, 0.9],
            [0.5, H * 0.6],
            [0.62, H - 0.3],
          ],
          12,
        );
        npGran(g);
        g.lathe(
          x,
          hw + 0.3,
          [
            [0.74, 0],
            [0.74, 0.28],
            [0.62, 0.3],
          ],
          12,
        );
      }
    }
    g.pop();
  }
  npWhite(g);
  const T = twRing(hw + 0.9, hw + 0.9, 1.4, { n: 2 });
  twBand(g, T, 0, top + 1.5, 0, top + 2.4);
  twBand(g, T, 0, top + 2.4, -0.5, top + 2.4);
  twBand(g, T, -0.5, top + 1.5, -0.5, top + 2.4, true);
  twBand(g, T, -0.5, top + 1.5, 0, top + 1.5, true);
  npRoofs(g, R, top + 0.1, 0, -4.5, 9, 6, 3.2);
  /* canopy over the door, the name, steps */ npWhite(g);
  g.box(-5.4, 4.55, hw + 0.9, 5.4, 4.95, hw + 3.6);
  g.mat(K.ceramic, [1, 0.84, 0.58], 0.3, 0, 0.1);
  g.quad([-5, 4.54, hw + 3.4], [-5, 4.54, hw + 1.1], [5, 4.54, hw + 1.1], [5, 4.54, hw + 3.4]);
  npNeon(g, 'PATANG HOUSE', 0, 5.05, hw + 3.5, 0.62, 0.035, [1, 0.22, 0.1], 0.55);
  npGran(g, 1.3);
  g.box(-6, 0, hw - 2.2, 6, 0.15, hw + 3.1);
  g.box(-5.6, 0.15, hw - 2.2, 5.6, 0.3, hw + 2.7);
  /* turntable and mast of the kite */ g.mat(K.paint, [0.55, 0.56, 0.55], 0.5, 0.4);
  g.lathe(
    0,
    3.6,
    [
      [2.0, top],
      [2.0, top + 0.5],
      [1.2, top + 0.9],
      [1.1, top + 1.6],
      [0.02, top + 1.65],
    ],
    18,
  );
  P.top = top + 1.6;
  P.kz = 3.6;
}
/* a kite as children fly it in January: two sticks, a paper of four colours, a tail of bows. By day painted steel, after dark tubes of light */
function npKiteGeo() {
  const g = new GB(5200),
    a = 4.6,
    b = 6.3,
    y = 9.2,
    C = [
      [1, 0.1, 0.05],
      [1, 0.62, 0.06],
      [1, 0.1, 0.32],
      [1, 0.9, 0.22],
    ],
    S = [
      [0, y + b],
      [a, y + 0.9],
      [0, y - b * 0.86],
      [-a, y + 0.9],
    ],
    M = [0, y + 0.9];
  g.mat(K.paint, [0.6, 0.6, 0.58], 0.5, 0.4);
  g.tube(
    [
      [0, 0, 0],
      [0, y + b * 0.9, 0],
    ],
    0.16,
    7,
  );
  g.tube(
    [
      [-a, y + 0.9, 0],
      [-a * 0.5, y + 1.8, 0],
      [0, y + 2.1, 0],
      [a * 0.5, y + 1.8, 0],
      [a, y + 0.9, 0],
    ],
    0.09,
    5,
  );
  for (const s of [-1, 1])
    for (const z of [-1, 1])
      g.tube(
        [
          [s * 1.1, 0, z * 0.9],
          [0, y - 3.4, 0],
        ],
        0.08,
        5,
      );
  g.mat(K.galv, [0.42, 0.44, 0.45], 0.6, 0.5);
  for (let i = 0; i < 4; i++) {
    const p = S[i],
      q = S[(i + 1) % 4],
      m = M;
    for (const s of [-1, 1]) {
      g.mat(
        K.paint,
        C[i].map(v => v * 0.62),
        0.55,
        0.1,
      );
      const T = [
          [p[0], p[1], s * 0.1],
          [q[0], q[1], s * 0.1],
          [m[0], m[1], s * 0.1],
        ],
        cw = (T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[1][1] - T[0][1]) * (T[2][0] - T[0][0]);
      cw > 0 === s > 0 ? g.quad(T[0], T[1], T[2], T[2]) : g.quad(T[1], T[0], T[2], T[2]);
      for (let k = 0; k < 4; k++) {
        const t = 0.08 + k * 0.24,
          l = (u, v) => [lerp(u[0], v[0], t), lerp(u[1], v[1], t), s * 0.22];
        g.mat(K.ceramic, C[(i + (k >> 1)) % 4], 0.25, 0, 0.8);
        g.tube([l(p, m), l(q, m)], 0.065, 5);
      }
    }
  }
  /* the tail: a curve with five bows */ const Q = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    Q.push([Math.sin(t * 5.2) * (0.5 + 1.5 * t), y - b * 0.86 - t * 3.2, 0]);
  }
  g.mat(K.ceramic, [1, 0.86, 0.55], 0.25, 0, 0.8);
  g.tube(Q, 0.06, 5);
  for (let i = 0; i < 5; i++) {
    const p = Q[2 + i * 3 - (i === 4 ? 1 : 0)] || Q[14],
      s = 0.55;
    g.mat(K.ceramic, C[i % 4], 0.25, 0, 0.8);
    for (const z of [-0.12, 0.12])
      g.tube(
        [
          [p[0], p[1], z],
          [p[0] + s, p[1] + 0.32, z],
          [p[0] + s, p[1] - 0.32, z],
          [p[0] - s, p[1] + 0.32, z],
          [p[0] - s, p[1] - 0.32, z],
          [p[0], p[1], z],
        ],
        0.05,
        4,
      );
  }
  return g.geo();
}

/* ---------- Samachar House ---------- */
function npNewsHouse(g, F) {
  const P = NPT.news,
    H = 8.2,
    fh = 3.6,
    n = 20,
    top = H + n * fh,
    hw = 13.2,
    hd = 12.4,
    R = twRing(hw, hd, 0.3, { bay: 1.65, n: 1 });
  g.at(P.x, CURB, P.z, P.yaw);
  npHall(g, F, hw - 1.6, hd - 1.6, H, 931, { tint: [1.05, 0.95, 0.82] });
  twFac(F, g, R, 0, H, top, n, FL.glass, 3.3, [1.05, 0.86, 0.66], 941, 0.72);
  npBronze(g, 0.7);
  for (let f = 0; f <= n; f++) {
    const y = H + f * fh;
    twBand(g, R, 0.16, y - 0.55, 0.16, y + 0.16);
    twBand(g, R, 0.16, y + 0.16, 0, y + 0.16);
  }
  twBand(g, R, 0, H - 0.5, 0.9, H - 0.5, true);
  for (let k = 0; k < 4; k++) {
    const A = k & 1 ? hd : hw,
      B = k & 1 ? hw : hd;
    g.push();
    g.sub(0, 0, 0, (k * PI) / 2);
    for (let i = 0; i <= 16; i++) {
      const x = -A + (i * 2 * A) / 16;
      npBronze(g, i % 4 ? 1 : 1.25);
      g.box(x - 0.07, H - 0.5, B, x + 0.07, top - 5.2, B + (i % 4 ? 0.62 : 0.95), 'b');
    }
    for (let i = 0; i < 4; i++) {
      const x = -A + ((i + 0.5) * A) / 2;
      npGran(g, 1.5);
      g.bx(x, 0, B - 0.5, 1.1, H - 0.5, 1.1, 'td');
    }
    g.pop();
  }
  /* two blades of granite carry lifts and stairs and go on over the roof; between them the mast */ for (const s of [-1, 1]) {
    npGran(g, 1.35);
    const x = s * (hw + 0.9);
    g.box(x - 1.5, 0, -4.4, x + 1.5, top + 9, 2.8, 'd');
    npBronze(g, 0.8);
    for (let i = 1; i < 23; i++) g.box(x - 1.53, i * 4.1, -4.43, x + 1.53, i * 4.1 + 0.1, 2.83, 'td');
    g.mat(K.ceramic, [0.8, 0.92, 1], 0.3, 0, 0.07);
    g.quad(
      ...(s > 0
        ? [
            [x + 1.52, 9, -0.95],
            [x + 1.52, 9, -1.65],
            [x + 1.52, top + 6, -1.65],
            [x + 1.52, top + 6, -0.95],
          ]
        : [
            [x - 1.52, 9, -1.65],
            [x - 1.52, 9, -0.95],
            [x - 1.52, top + 6, -0.95],
            [x - 1.52, top + 6, -1.65],
          ]),
    );
  }
  npRoofs(g, R, top + 0.1, 0, -3, 10, 7, 4.2);
  {
    const y0 = top + 4.3;
    g.mat(K.paint, [0.78, 0.16, 0.1], 0.5, 0.3);
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      g.tube(
        [
          [a * 1.5, y0, -3 + b * 1.5],
          [a * 0.35, y0 + 26, -3 + b * 0.35],
        ],
        0.09,
        4,
      );
    for (let i = 0; i < 12; i++) {
      const t = i / 12,
        u = (i + 1) / 12,
        w = 1.5 - 1.15 * t,
        v = 1.5 - 1.15 * u;
      g.mat(K.paint, i & 1 ? [0.84, 0.84, 0.8] : [0.78, 0.16, 0.1], 0.5, 0.3);
      for (let k = 0; k < 4; k++) {
        const c = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ],
          p = c[k],
          q = c[(k + 1) % 4];
        g.tube(
          [
            [p[0] * w, y0 + 26 * t, -3 + p[1] * w],
            [q[0] * v, y0 + 26 * u, -3 + q[1] * v],
          ],
          0.05,
          3,
        );
      }
    }
    g.tube(
      [
        [0, y0 + 26, -3],
        [0, y0 + 33, -3],
      ],
      0.06,
      4,
    );
    g.mat(K.plain, [0.86, 0.86, 0.84], 0.4);
    for (const [x, y, a] of [
      [1.5, y0 + 12, 0.6],
      [-1.4, y0 + 15, -0.8],
      [0.9, y0 + 19, 0.2],
    ]) {
      g.push();
      g.sub(x, y, -3 + 1.1, a);
      g.extrude(ring(0, 0, 0.8, 14), [], 0, 0.22);
      g.pop();
    }
  }
  /* the frame of the running band */ P.y0 = top - 4.6;
  P.y1 = top - 1.0;
  P.R = twRing(hw + 1.05, hd + 1.05, 0.5, { bay: 6, n: 3 });
  npBronze(g, 0.5);
  twBand(g, P.R, 0.1, P.y0 - 0.45, 0.1, P.y0);
  twBand(g, P.R, 0.1, P.y1, 0.1, P.y1 + 0.45);
  twBand(g, P.R, 0.1, P.y1 + 0.45, -1.05, P.y1 + 0.45);
  twBand(g, P.R, 0.1, P.y0 - 0.45, -1.05, P.y0 - 0.45, true);
  twBand(g, P.R, 0.1, P.y0, 0, P.y0);
  twBand(g, P.R, 0, P.y1, 0.1, P.y1, false);
  /* entrance: a slab of bronze on two legs, the name in light */ npBronze(g, 0.8);
  g.box(-6.2, 5.0, hd - 0.6, 6.2, 5.8, hd + 3.4);
  npNeon(g, 'SAMACHAR HOUSE', 0, 5.13, hd + 3.44, 0.54, 0.032, [1, 0.74, 0.3], 0.45);
  npGran(g, 1.3);
  g.box(-7, 0, hd - 2.4, 7, 0.15, hd + 2.9);
  g.box(-6.6, 0.15, hd - 2.4, 6.6, 0.3, hd + 2.5);
}
/* what runs round its top: hour, weather, tide, cricket, streets, and what he himself had a hand in. Dots of amber light */
function npNewsText() {
  const h = hourNow(),
    D = [],
    z = v => String(v).padStart(2, '0'),
    H = Math.floor(h),
    day = typeof CANON !== 'undefined' && CANON.day ? CANON.day() : 1;
  D.push('SAMACHAR ' + z(H) + ':' + z(Math.floor(h * 60) % 60));
  D.push(
    WX.rain > 0.55
      ? 'HEAVY RAIN OVER THE CITY, DRIVE SLOWLY'
      : WX.rain > 0.1
        ? 'LIGHT RAIN, UMBRELLAS OUT'
        : WX.sky > 0.6
          ? 'CLOUDY, MORE RAIN BY NIGHT'
          : 'DRY, ' + (H > 10 && H < 17 ? 33 : 28) + ' DEGREES',
  );
  D.push('HIGH TIDE ' + z(((((day * 50) / 60 + 1.6) | 0) % 12) + 12) + ':' + z((day * 50) % 60));
  const S = typeof SDL !== 'undefined' && SDL.on && SDL.M;
  D.push(
    S
      ? 'LEHAR STADIUM: ' + S.runs + ' FOR ' + S.out + (S.inn === 2 ? ', ' + S.tgt + ' TO BEAT' : '')
      : 'LEHAR STADIUM: TICKETS AT THE SOUTH GATE',
  );
  D.push(
    [
      'SURYA ONE GROWS BY ANOTHER FLOOR',
      'WESTERN LINE: EVERY TRAIN IS A FAST TRAIN IF YOU RUN',
      'PRICE OF CUTTING CHAI UNCHANGED, SAYS EVERY STALL',
      'KALBADEVI: ROAD WORKS TO END LAST YEAR',
      'WARD C STILL SERVING TOKEN 037',
    ][day % 5],
  );
  if (typeof MCLOCK !== 'undefined') {
    const s = MCLOCK.state && MCLOCK.state();
    D.push(s && s.run ? 'OLD MARKET: THE CLOCK GOES AGAIN' : 'OLD MARKET: STILL TEN PAST FOUR');
  }
  return D.join('   +++   ') + '   +++   ';
}
function npNewsPaint() {
  const N = NPT,
    s = npNewsText();
  if (s === N.line) return;
  N.line = s;
  const g = N.cv.getContext('2d');
  g.font = '700 27px "Khand"';
  const w = Math.min(4000, g.measureText(s).width);
  N.cv.width !== 2048 && (N.cv.width = 2048);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#000';
  g.fillRect(0, 0, 2048, 64);
  g.fillStyle = '#fff';
  g.font = '700 27px "Khand"';
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  const half = Math.min(w, 2048),
    k = (2048 / w) * 2;
  /* the line runs over two rows of the sheet */ g.save();
  g.scale(k, 1);
  g.fillText(s, 0, 17);
  g.fillText(s, -2048 / k, 49);
  g.restore();
  void half;
  N.len = (w / 27) * 3.6 * 0.86;
  N.tex.needsUpdate = true;
  if (N.u) N.u.uLen.value = N.len;
}
function npNewsMesh() {
  const N = NPT,
    P = N.news;
  N.cv = cv(2048, 64);
  const t = (N.tex = new THREE.CanvasTexture(N.cv));
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  N.u = { uLen: { value: 100 }, uRun: { value: 0 }, uTxt: { value: t } };
  const m = patch(std({ color: 0x0b0a09, roughness: 0.35 }), 'npnews', {
    u: N.u,
    vp: 'varying vec2 vBand;',
    vb: 'vBand=uv;',
    fp: 'varying vec2 vBand; uniform sampler2D uTxt; uniform float uLen,uRun;',
    emis: `{ float u_=(vBand.x+uRun)/uLen; u_-=floor(u_); vec2 px_=vec2(uLen*8.,30.),q_=vec2(u_,vBand.y); float near_=1.-smoothstep(.35,.9,max(fwidth(vBand.x)*8.,fwidth(vBand.y)*30.)); vec2 c_=(floor(q_*px_)+.5)/px_; vec2 e_=mix(q_,c_,near_); float two_=step(.5,e_.x); vec2 s_=vec2(e_.x*2.-two_,two_>.5?mix(.03,.47,e_.y):mix(.53,.97,e_.y)); float a_=textureLod(uTxt,s_,near_>.5?0.:.5).r; vec2 d_=fract(q_*px_)-.5; float dot_=mix(1.,1.7*(1.-smoothstep(.30,.46,length(d_))),near_); totalEmissiveRadiance+=vec3(1.,.50,.10)*(smoothstep(.35,.65,a_)*dot_*(.55+2.1*uGlow)+.012); }`,
  });
  const R = P.R,
    p = [],
    n = [],
    u = [],
    ix = [];
  R.forEach((q, i) => {
    for (const y of [0, 1]) {
      p.push(q[0], lerp(P.y0, P.y1, y), q[1]);
      n.push(q[2], 0, q[3]);
      u.push(q[4], y);
    }
    if (i) {
      const v = i * 2 - 2;
      ix.push(v, v + 2, v + 3, v, v + 3, v + 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  const o = new THREE.Mesh(g, m);
  o.position.set(P.x, CURB, P.z);
  o.rotation.y = P.yaw;
  o.matrixAutoUpdate = false;
  o.updateMatrix();
  o.userData.lm = 'point news band';
  scene.add(o);
  N.far.push(o);
  N.band = o;
  npNewsPaint();
  if (typeof signFonts !== 'undefined' && signFonts.p)
    signFonts.p
      .then(() => {
        N.line = '';
        npNewsPaint();
      })
      .catch(() => {});
}

/* ---------- the hotel Samudra ---------- */
function npHotel(g, F) {
  const P = NPT.hotel,
    H = 10.4,
    fh = 3.28,
    n = 29,
    top = H + n * fh,
    hw = 37,
    z0 = -5.6,
    z1 = 5.4;
  g.at(P.x, CURB, P.z, P.yaw);
  /* foot: hall and shops, a roof garden on it, the canopy as a wave */ {
    const R = twRing(46.6, 7.4, 2.4, { bay: 5.4, n: 3, cz: -0.2 });
    twFac(F, g, R, 0, 0.3, H - 1, 2, FL.lobby, 3.6, [1.06, 1.02, 0.94], 951, 0.95);
    npGran(g, 1.2);
    twBand(g, R, 0.12, 0, 0.12, 0.36);
    twBand(g, R, 0.12, 0.36, 0, 0.36);
    npWhite(g);
    twBand(g, R, 0.55, H - 1.1, 0.55, H + 0.9);
    twBand(g, R, 0.55, H + 0.9, 0.2, H + 0.9);
    twBand(g, R, 0.2, H, 0.2, H + 0.9, true);
    twBand(g, R, 0, H - 1.1, 0.55, H - 1.1, true);
    g.mat(K.promen, [0.72, 0.66, 0.56], 0.7);
    twCap(g, R, 0.2, H);
    for (let i = 0; i < 13; i++) {
      const x = -45 + i * 7.5;
      npWhite(g, 0.96);
      g.box(x - 0.28, 0.3, 7.1, x + 0.28, H - 1, 7.7, 'td');
    }
  }
  {
    const P0 = [],
      m = 26;
    for (let i = 0; i <= m; i++) {
      const t = i / m,
        x = -12 + 24 * t;
      P0.push([x, 5.0 + 0.75 * Math.sin(t * PI * 3) + 0.5 * Math.sin(t * PI)]);
    }
    for (let i = 0; i < m; i++) {
      const [a, b] = [P0[i], P0[i + 1]];
      npWhite(g);
      g.quad([a[0], a[1], 12.6], [b[0], b[1], 12.6], [b[0], b[1], 7.2], [a[0], a[1], 7.2]);
      g.quad([a[0], a[1] - 0.34, 12.6], [b[0], b[1] - 0.34, 12.6], [b[0], b[1], 12.6], [a[0], a[1], 12.6]);
      g.mat(K.ceramic, [1, 0.86, 0.62], 0.3, 0, 0.06);
      g.quad([b[0], b[1] - 0.34, 12.6], [a[0], a[1] - 0.34, 12.6], [a[0], a[1] - 0.34, 7.2], [b[0], b[1] - 0.34, 7.2]);
    }
    g.mat(K.metal, 0xb9bdbf, 0.3, 0.9);
    for (const x of [-10.5, -3.6, 3.6, 10.5])
      g.tube(
        [
          [x, 0.1, 11.8],
          [x * 0.96, 4.9, 10.6],
        ],
        0.16,
        8,
      );
  }
  /* the slab: rooms behind balconies whose edge is a wave, and the wave wanders from floor to floor */ const R = twRing(
    hw,
    (z1 - z0) / 2,
    3.4,
    { bay: 3.7, n: 4, cz: (z0 + z1) / 2 },
  );
  twFac(F, g, R, 0, H, top, n, FL.glass, 3.7, [0.86, 1.0, 1.06], 961, 0.62);
  const m = 36,
    W = (t, f) => 1.35 + 0.95 * Math.sin(t * TAU * 1.9 + f * 0.42) + 0.35 * Math.sin(t * TAU * 4.3 - f * 0.23);
  for (const s of [1, -1])
    for (let f = 0; f <= n; f++) {
      const y = H + f * fh,
        e = f === n ? 0.5 : 1;
      let q = null;
      for (let i = 0; i <= m; i++) {
        const t = i / m,
          x = lerp(-hw + 1.2, hw - 1.2, t) * s,
          z = s > 0 ? z1 : z0,
          o = Math.max(0.12, W(s > 0 ? t : 1 - t, f) * smooth(0, 0.07, Math.min(t, 1 - t)) * (s > 0 ? 1 : 0.7)),
          r = [x, z + s * o, z];
        if (q) {
          npWhite(g, 0.98 + 0.04 * (f & 1));
          g.quad([q[0], y - 0.28, q[1]], [r[0], y - 0.28, r[1]], [r[0], y + 0.82 * e, r[1]], [q[0], y + 0.82 * e, q[1]]);
          g.quad(
            [q[0], y + 0.82 * e, q[1]],
            [r[0], y + 0.82 * e, r[1]],
            [r[0], y + 0.82 * e, r[1] - s * 0.1],
            [q[0], y + 0.82 * e, q[1] - s * 0.1],
          );
          npWhite(g, 0.66);
          g.quad([q[0], y - 0.28, q[2]], [r[0], y - 0.28, r[2]], [r[0], y - 0.28, r[1]], [q[0], y - 0.28, q[1]]);
        }
        q = r;
      }
    }
  for (let i = 1; i < 20; i++) {
    const x = -hw + i * 3.7;
    npWhite(g, 0.9);
    g.box(x - 0.09, H, z1, x + 0.09, top, z1 + 0.55, 'bt');
  }
  for (const s of [-1, 1]) {
    npWhite(g, 0.95);
    g.box(s * hw - 0.5, H, -2.6, s * hw + 0.5, top + 5, 2.4, 'd');
    g.mat(K.ceramic, [0.72, 0.9, 1], 0.3, 0, 0.06);
    g.quad(
      ...(s > 0
        ? [
            [hw + 0.52, H + 2, 0.35],
            [hw + 0.52, H + 2, -0.55],
            [hw + 0.52, top + 3, -0.55],
            [hw + 0.52, top + 3, 0.35],
          ]
        : [
            [-hw - 0.52, H + 2, -0.55],
            [-hw - 0.52, H + 2, 0.35],
            [-hw - 0.52, top + 3, 0.35],
            [-hw - 0.52, top + 3, -0.55],
          ]),
    );
  }
  /* roof: a terrace with a lounge, the name of the house in light over the bay */ npWhite(g);
  twBand(g, R, 0.3, top - 0.3, 0.3, top + 1.1);
  twBand(g, R, 0.3, top + 1.1, 0, top + 1.1);
  npRoofs(g, R, top + 0.1, -12, -1.5, 16, 6, 3.6);
  g.mat(K.paint, [0.34, 0.36, 0.37], 0.5, 0.5);
  for (let i = 0; i <= 12; i++) {
    const x = -15 + i * 2.5;
    g.tube(
      [
        [x, top, 1.2],
        [x, top + 8.4, 3.4],
      ],
      0.07,
      4,
    );
    g.tube(
      [
        [x, top, 3.4],
        [x, top + 8.4, 3.4],
      ],
      0.07,
      4,
    );
  }
  for (const y of [2.9, 8.2])
    g.tube(
      [
        [-15.6, top + y, 3.4],
        [15.6, top + y, 3.4],
      ],
      0.08,
      4,
    );
  npNeon(g, 'SAMUDRA', 0, top + 3.2, 3.62, 4.8, 0.13, [0.36, 0.86, 1], 0.85);
  P.top = top;
}

/* ---------- Moti and Manik ---------- */
function npTwins(g, F) {
  const P = NPT.twin,
    H = 9.2,
    fh = 3.5,
    n = 34,
    top = H + n * fh,
    r = 11.6;
  g.at(P.x, CURB, P.z, P.yaw);
  {
    const R = twRing(38.5, 13.6, 6, { bay: 5, n: 5 });
    twFac(F, g, R, 0, 0.3, H - 0.8, 2, FL.lobby, 3.6, [1, 1.02, 1.04], 971, 0.9);
    npGran(g, 1.2);
    twBand(g, R, 0.12, 0, 0.12, 0.36);
    twBand(g, R, 0.12, 0.36, 0, 0.36);
    npWhite(g, 0.96);
    twBand(g, R, 0.6, H - 0.9, 0.6, H + 0.7);
    twBand(g, R, 0.6, H + 0.7, 0.2, H + 0.7);
    twBand(g, R, 0.2, H, 0.2, H + 0.7, true);
    twBand(g, R, 0, H - 0.9, 0.6, H - 0.9, true);
    g.mat(K.promen, [0.66, 0.62, 0.56], 0.7);
    twCap(g, R, 0.2, H);
  }
  for (const s of [-1, 1]) {
    const cx = s * 23.2,
      R = twRing(r, r, 0, { ell: 1, m: 40, cx }),
      red = s > 0,
      lat = k =>
        red ? g.mat(K.metal, [0.46 * k, 0.1 * k, 0.07 * k], 0.35, 0.55) : g.mat(K.plain, [0.86 * k, 0.86 * k, 0.84 * k], 0.35, 0.1);
    twFac(F, g, R, 0, H, top, n, FL.glass, 3.05, red ? [1.12, 0.78, 0.74] : [0.9, 1.0, 1.04], red ? 981 : 991, 0.58);
    for (let f = 1; f <= n; f++) {
      lat(0.8);
      twBand(g, R, 0.1, H + f * fh - 0.24, 0.1, H + f * fh + 0.1);
    }
    /* two families of ribs that climb round the house against each other and make a net of diamonds; they go on over the roof to a slanted crown */ const N = 11,
      tw = 2.15,
      st = 20;
    for (const d of [-1, 1])
      for (let i = 0; i < N; i++) {
        let q = null;
        for (let k = 0; k <= st + 3; k++) {
          const t = k / st,
            a = (i / N) * TAU + d * t * tw * (red ? 1 : 0.8),
            y = H - 0.4 + t * (top - H),
            lim = top + 6.5 + 5.5 * Math.sin(a - (red ? 0.6 : 2.4)),
            o = r + 0.46,
            p = [cx + Math.sin(a) * o, Math.min(y, lim), Math.cos(a) * o, Math.sin(a), Math.cos(a)];
          if (q && q[1] < p[1] - 0.01) {
            const w = 0.2,
              A = (v, e, h) => [v[0] + v[4] * e + v[3] * h, v[1], v[2] - v[3] * e + v[4] * h];
            lat(1);
            g.quad(A(q, -w, 0.16), A(q, w, 0.16), A(p, w, 0.16), A(p, -w, 0.16));
            lat(0.72);
            g.quad(A(q, w, 0.16), A(q, w, -0.3), A(p, w, -0.3), A(p, w, 0.16));
            g.quad(A(q, -w, -0.3), A(q, -w, 0.16), A(p, -w, 0.16), A(p, -w, -0.3));
            if (y > top) {
              lat(0.8);
              g.quad(A(q, w, -0.3), A(q, -w, -0.3), A(p, -w, -0.3), A(p, w, -0.3));
            }
          }
          q = p;
        }
      }
    {
      const C = [];
      for (let i = 0; i <= 44; i++) {
        const a = (i / 44) * TAU;
        C.push([cx + Math.sin(a) * (r + 0.42), top + 6.5 + 5.5 * Math.sin(a - (red ? 0.6 : 2.4)), Math.cos(a) * (r + 0.42)]);
      }
      lat(1);
      g.tube(C, 0.3, 6);
      g.mat(K.ceramic, red ? [1, 0.16, 0.1] : [0.92, 0.96, 1], 0.3, 0, red ? 0.75 : 0.55);
      g.tube(
        C.map(p => [cx + (p[0] - cx) * 0.985, p[1] - 0.36, p[2] * 0.985]),
        0.1,
        4,
      );
    }
    npRoofs(g, R, top + 0.1, cx, 0, 8, 7, 3.2);
  }
  /* the bridge between them, two storeys of a restaurant over the bay */ {
    const y = H + 23 * fh,
      x0 = -12.4,
      x1 = 12.4,
      R = [
        [x0, 4.6, 0, 1, 0],
        [x1, 4.6, 0, 1, 24.8],
      ],
      Q = [
        [x1, -4.6, 0, -1, 0],
        [x0, -4.6, 0, -1, 24.8],
      ];
    for (const k of [R, Q]) twFac(F, g, k, 0, y, y + 7, 2, FL.glass, 3.1, [1, 1, 1], 1001, 0.95);
    npWhite(g);
    g.box(x0, y - 0.7, -4.9, x1, y, 4.9, 'lr');
    g.box(x0, y + 7, -4.9, x1, y + 7.6, 4.9, 'lr');
    for (const z of [-4.75, 4.75])
      for (let i = 0; i < 6; i++) {
        const a = x0 + (i * 24.8) / 6,
          b = a + 24.8 / 6;
        beamAt(g, [a, i & 1 ? y + 7 : y, z], [b, i & 1 ? y : y + 7, z], 0.3, 0.3);
      }
    g.mat(K.ceramic, [1, 0.84, 0.56], 0.3, 0, 0.22);
    g.box(x0, y - 0.78, -4.6, x1, y - 0.7, -4.4, 'tlr');
    g.box(x0, y - 0.78, 4.4, x1, y - 0.7, 4.6, 'tlr');
  }
  /* names over the two doors */ for (const s of [-1, 1]) {
    npWhite(g);
    g.box(s * 23.2 - 4.4, 4.9, 13.2, s * 23.2 + 4.4, 5.3, 16.8);
    npNeon(g, s < 0 ? 'MOTI' : 'MANIK', s * 23.2, 5.36, 16.7, 0.8, 0.04, s < 0 ? [0.92, 0.96, 1] : [1, 0.2, 0.12], 0.6);
    g.mat(K.metal, 0xb9bdbf, 0.3, 0.9);
    for (const x of [-4, 4])
      g.tube(
        [
          [s * 23.2 + x, 0, 16.4],
          [s * 23.2 + x, 4.9, 16.4],
        ],
        0.1,
        7,
      );
  }
}

/* ---------- Kosh Bhavan ---------- */
function npBank(g, F) {
  const P = NPT.bank,
    H = 7.6,
    fh = 3.62,
    n = 20,
    top = H + n * fh,
    hw = 13.6,
    hd = 7.2;
  g.at(P.x, CURB, P.z, P.yaw);
  npHall(g, F, hw - 1.2, hd - 0.9, H, 1011, { tint: [0.92, 0.92, 0.9] });
  const R = twRing(hw, hd, 0.2, { bay: 3.4, n: 1 });
  twFac(F, g, R, -0.55, H, top, n, FL.office, 3.4, [0.86, 0.86, 0.84], 1021, 0.42);
  /* every floor is a tray of concrete with a sloping lip and a deep shadow under it */ for (let f = 0; f <= n; f++) {
    const y = H + f * fh,
      u = f >= n - 2 ? 1.2 : 0,
      k = 0.92 + 0.12 * hash(f * 3.7);
    npConc(g, k);
    twBand(g, R, 0.3 + u, y - 0.62, 1.05 + u, y + 0.1);
    twBand(g, R, 1.05 + u, y + 0.1, 1.05 + u, y + 0.62);
    npConc(g, k * 0.92);
    twBand(g, R, 1.05 + u, y + 0.62, -0.5, y + 1.02);
    npConc(g, k * 0.6);
    twBand(g, R, -0.5, y - 0.62, 0.3 + u, y - 0.62);
  }
  /* piers between them, four towers at the corners that carry it all */ for (let k = 0; k < 4; k++) {
    const A = k & 1 ? hd : hw,
      B = k & 1 ? hw : hd,
      m = k & 1 ? 4 : 8;
    g.push();
    g.sub(0, 0, 0, (k * PI) / 2);
    for (let i = 1; i < m; i++) {
      const x = -A + (i * 2 * A) / m;
      npConc(g, 0.86);
      g.box(x - 0.26, H, B - 0.55, x + 0.26, top, B + 0.34, 'tb');
      if (i & 1) {
        npConc(g, 0.95);
        g.box(x - 0.62, 0, B - 1.1, x + 0.62, H, B + 0.5, 'td');
      }
    }
    g.pop();
  }
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const x = a * (hw + 0.3),
        z = b * (hd + 0.3);
      npConc(g, 1.02);
      g.box(x - 1.7, 0, z - 1.7, x + 1.7, top + 5.4, z + 1.7, 'd');
      npConc(g, 0.7);
      for (let i = 1; i < 21; i++) {
        g.box(x - 1.72, i * 3.62, z - 1.72, x + 1.72, i * 3.62 + 0.07, z + 1.72, 'td');
      }
    }
  npRoofs(g, R, top + 0.5, 0, 0, 9, 6, 3.4);
  /* the coin: a lotus in a ring, gilded, lit from below */ g.push();
  g.sub(0, top + 3.6, hd + 2.36);
  npConc(g, 0.9);
  g.box(-3.4, -3.6, -2.1, 3.4, 3.4, -0.25);
  g.mat(K.brass, [0.92, 0.72, 0.32], 0.3, 0.85);
  g.extrude(ring(0, 0, 2.9, 30), [ring(0, 0, 2.55, 30)], -0.25, 0.06);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      c = Math.cos(a),
      s = Math.sin(a),
      q = (u, v) => [u * c + v * s, v * c - u * s];
    g.extrude([q(0, 0.5), q(0.42, 1.3), q(0.26, 2.0), q(0, 2.4), q(-0.26, 2.0), q(-0.42, 1.3)], [], -0.25, 0.04);
  }
  g.extrude(ring(0, 0, 0.5, 14), [], -0.25, 0.12);
  g.mat(K.ceramic, [1, 0.8, 0.44], 0.3, 0, 0.3);
  g.box(-3, -3.5, -0.1, 3, -3.3, 0.3);
  g.pop();
  npConc(g, 0.95);
  g.box(-5, 4.4, hd - 0.2, 5, 5.4, hd + 3.2);
  npNeon(g, 'KOSH BHAVAN', 0, 4.62, hd + 3.24, 0.54, 0.03, [1, 0.82, 0.48], 0.4);
  npGran(g, 1.3);
  g.box(-6, 0, hd - 1.6, 6, 0.15, hd + 2.7);
  g.box(-5.6, 0.15, hd - 1.6, 5.6, 0.3, hd + 2.3);
}

/* ---------- Sagar Kinara ---------- */
function npHome(g, F) {
  const P = NPT.home,
    H = 7.0,
    fh = 3.14,
    n = 33,
    top = H + n * fh,
    hw = 11.4,
    hd = 9.4,
    R = twRing(hw, hd, 3.6, { bay: 3.8, n: 4 }),
    Rn = RNG(77);
  g.at(P.x, CURB, P.z, P.yaw);
  npHall(g, F, hw - 1, hd - 1, H, 1031, { r: 3 });
  twFac(F, g, R, 0, H, top, n, FL.col, 3.8, [1.02, 0.94, 0.82], 1041, 0.66);
  /* a balcony right round, deeper at the corners, with a white lip; here and there somebody has closed his with glass, hung a mat out, let a creeper grow */ const D =
      R.map(q => {
        const t = Math.abs(q[2] * q[3]) * 2;
        return 1.15 + 0.95 * t;
      }),
    T = (y0, d0, y1, d1, back) => {
      let p = -1;
      for (let i = 0; i < R.length; i++) {
        const q = R[i],
          a = D[i] * d0,
          b = D[i] * d1,
          l = hyp(y1 - y0, b - a) || 1,
          k = back ? -1 : 1,
          m = ((y1 - y0) / l) * k,
          ny = (-(b - a) / l) * k,
          v = g.vert(q[0] + q[2] * a, y0, q[1] + q[3] * a, q[2] * m, ny, q[3] * m, q[4], y0);
        g.vert(q[0] + q[2] * b, y1, q[1] + q[3] * b, q[2] * m, ny, q[3] * m, q[4], y0 + l);
        if (p >= 0) back ? (g.tri(p, p + 1, v + 1), g.tri(p, v + 1, v)) : (g.tri(p, v, v + 1), g.tri(p, v + 1, p + 1));
        p = v;
      }
    };
  for (let f = 0; f <= n; f++) {
    const y = H + f * fh;
    g.mat(K.plaster, [0.92, 0.88, 0.78], 0.7);
    T(y - 0.24, 1, y + 0.16, 1);
    g.mat(K.plaster, [0.6, 0.57, 0.5], 0.8);
    T(y - 0.24, 0, y - 0.24, 1, true);
    if (f < n) {
      g.mat(K.terra, [0.52, 0.36, 0.27], 0.7);
      T(y + 0.005, 1, y + 0.005, 0);
      g.mat(K.plaster, f % 4 ? [0.86, 0.62, 0.42] : [0.8, 0.55, 0.36], 0.75);
      T(y + 0.16, 0.985, y + 0.86, 0.985);
      T(y + 0.16, 0.94, y + 0.86, 0.94, true);
      g.mat(K.plaster, [0.92, 0.88, 0.78], 0.7);
      T(y + 0.86, 0.985, y + 0.86, 0.94, false);
      for (let i = 1; i < R.length - 1; i++) {
        const h = Rn(),
          q = R[i],
          p = R[i + 1];
        if (p[4] - q[4] < 1.5) continue;
        const A = (v, d, yy) => [v[0] + v[2] * d, yy, v[1] + v[3] * d];
        if (h < 0.1) {
          g.mat(K.ceramic, [0.24, 0.32, 0.34], 0.1);
          g.quad(
            A(q, D[i] * 0.97, y + 0.86),
            A(p, D[i + 1] * 0.97, y + 0.86),
            A(p, D[i + 1] * 0.97, y + fh - 0.24),
            A(q, D[i] * 0.97, y + fh - 0.24),
          );
        } else if (h < 0.17) {
          g.mat(
            K.stripe,
            [
              [0.7, 0.2, 0.12],
              [0.2, 0.4, 0.5],
              [0.75, 0.6, 0.2],
            ][Rn.i ? Rn.i(0, 2) : 0],
            0.9,
          );
          const t0 = 0.2 + 0.3 * Rn(),
            mid = (t, yy) => {
              const a = A(q, D[i] * 1.01, yy),
                b = A(p, D[i + 1] * 1.01, yy);
              return [lerp(a[0], b[0], t), yy, lerp(a[2], b[2], t)];
            };
          g.quad(mid(t0, y + 0.1), mid(t0 + 0.3, y + 0.1), mid(t0 + 0.3, y + 0.88), mid(t0, y + 0.88));
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    g.mat(K.plaster, [0.8, 0.55, 0.36], 0.75);
    g.box(s * hw - 0.5, H, -2.2, s * hw + 0.5, top + 6.5, 2.2, 'd');
  }
  npRoofs(g, R, top + 0.1, 0, -1, 9, 7, 5.2);
  g.mat(K.plaster, [0.92, 0.88, 0.78], 0.7);
  for (let i = 0; i < 9; i++) g.box(-8 + i * 2 - 0.12, top + 5.4, 2.6, -8 + i * 2 + 0.12, top + 5.7, 8.6);
  for (const z of [2.8, 8.4]) g.box(-8.6, top + 5.1, z - 0.14, 8.6, top + 5.4, z + 0.14);
  for (const x of [-8.4, 8.4]) for (const z of [2.8, 8.4]) g.box(x - 0.14, top, z - 0.14, x + 0.14, top + 5.1, z + 0.14, 'td');
  g.mat(K.plaster, [0.92, 0.88, 0.78], 0.7);
  g.box(-3.6, 3.9, hd - 1.2, 3.6, 4.3, hd + 3.0);
  npNeon(g, 'SAGAR KINARA', 0, 4.36, hd + 2.9, 0.44, 0.026, [1, 0.8, 0.5], 0.35);
}

/* ---------- what is seen from the pavement: doors, planters, bollards, flags, a barrier, a stall of newspapers ---------- */
function npTub(g, x, y, z, s, kind, R) {
  npWhite(g, 0.92);
  g.box(x - 0.55 * s, y, z - 0.55 * s, x + 0.55 * s, y + 0.62 * s, z + 0.55 * s, 'td');
  npWhite(g, 0.8);
  for (const [a, b, c, d] of [
    [-0.55, -0.55, 0.55, -0.45],
    [-0.55, 0.45, 0.55, 0.55],
    [-0.55, -0.45, -0.45, 0.45],
    [0.45, -0.45, 0.55, 0.45],
  ])
    g.quad(
      [x + a * s, y + 0.62 * s, z + d * s],
      [x + c * s, y + 0.62 * s, z + d * s],
      [x + c * s, y + 0.62 * s, z + b * s],
      [x + a * s, y + 0.62 * s, z + b * s],
    );
  g.mat(K.bark, [0.2, 0.15, 0.1], 0.95);
  g.quad(
    [x - 0.45 * s, y + 0.56 * s, z + 0.45 * s],
    [x + 0.45 * s, y + 0.56 * s, z + 0.45 * s],
    [x + 0.45 * s, y + 0.56 * s, z - 0.45 * s],
    [x - 0.45 * s, y + 0.56 * s, z - 0.45 * s],
  );
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      u = Math.sqrt((i + 0.5) / 26),
      l = (0.55 + 0.45 * R()) * s,
      w = (kind ? 0.055 : 0.1) * s,
      q = [Math.sin(a), Math.cos(a)],
      bx = x + q[0] * 0.3 * u * s,
      bz = z + q[1] * 0.3 * u * s,
      h = y + 0.56 * s,
      e = h + (kind ? 1.25 - 0.5 * u : 0.75 - 0.25 * u) * l * 1.1,
      o = l * (0.25 + 0.55 * u);
    kind === 1 ? g.mat(K.palm, [0.3, 0.55 + 0.2 * R(), 0.2], 0.6) : g.mat(K.palm, [0.55 + 0.45 * R(), 0.4 + 0.35 * R(), 0.2], 0.6);
    const p0 = [bx, h, bz],
      pm = [bx + q[0] * o * 0.5, lerp(h, e, 0.72), bz + q[1] * o * 0.5],
      p1 = [bx + q[0] * o, e - 0.04, bz + q[1] * o],
      n = [q[1] * w, -q[0] * w],
      A = (p, m) => [p[0] + n[0] * m, p[1], p[2] + n[1] * m];
    g.quad(A(p0, -0.3), A(p0, 0.3), A(pm, 1), A(pm, -1));
    g.quad(A(pm, -1), A(pm, 1), A(p1, 0.1), A(p1, -0.1));
    g.quad(A(p0, 0.3), A(p0, -0.3), A(pm, -1), A(pm, 1));
    g.quad(A(pm, 1), A(pm, -1), A(p1, -0.1), A(p1, 0.1));
  }
}
function npDoor(g, x, y, z, w, h, col) {
  g.mat(K.metal, col, 0.3, 0.85);
  for (const s of [-1, 1]) g.box(x + (s * w) / 2 - 0.09, y, z - 0.05, x + (s * w) / 2 + 0.09, y + h, z + 0.16);
  g.box(x - w / 2, y + h - 0.18, z - 0.05, x + w / 2, y + h, z + 0.16);
  g.box(x - 0.04, y, z, x + 0.04, y + h - 0.18, z + 0.1);
  for (const s of [-1, 1]) {
    g.mat(K.ceramic, [0.16, 0.2, 0.21], 0.05);
    g.box(
      Math.min(x + s * 0.05, x + s * (w / 2 - 0.09)),
      y,
      z + 0.02,
      Math.max(x + s * 0.05, x + s * (w / 2 - 0.09)),
      y + h - 0.18,
      z + 0.05,
    );
    g.mat(K.brass, 0xffffff, 0.3, 0.9);
    g.tube(
      [
        [x + s * 0.22, y + 0.85, z + 0.13],
        [x + s * 0.22, y + 1.65, z + 0.13],
      ],
      0.02,
      6,
    );
  }
}
const npPost = (g, x, z, R) => {
  g.mat(K.metal, 0xb4b8ba, 0.3, 0.9);
  g.lathe(
    x,
    z,
    [
      [0.09, 0],
      [0.09, 0.78],
      [0.07, 0.84],
      [0.02, 0.86],
    ],
    10,
  );
  g.mat(K.plain, [0.8, 0.62, 0.08], 0.5);
  g.lathe(
    x,
    z,
    [
      [0.092, 0.6],
      [0.092, 0.7],
    ],
    10,
  );
  void R;
};
function* npFine(add) {
  const N = NPT,
    R = RNG(515);
  let g;
  const at = k => {
    const p = N[k];
    g.at(p.x, CURB, p.z, p.yaw);
    return p;
  };
  g = new GB(16000);
  {
    const P = at('hotel');
    void P;
    for (const x of [-2.6, 0, 2.6]) npDoor(g, x, 0.12, 7.32, 2.3, 2.9, [0.72, 0.56, 0.3]);
    g.mat(K.stone, [0.46, 0.18, 0.14], 0.35);
    g.box(-5.2, 0, 7.4, 5.2, 0.06, 12.2, 'd');
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) npTub(g, s * (9.4 + i * 9.2), 0, 8.45, 0.95, i & 1, R);
    for (let i = 0; i < 6; i++) {
      const x = -22 + i * 1.5 - (i > 2 ? -39 : 0),
        c = [
          [0.75, 0.12, 0.1],
          [0.9, 0.62, 0.12],
          [0.1, 0.42, 0.52],
          [0.86, 0.84, 0.78],
          [0.18, 0.3, 0.58],
          [0.24, 0.48, 0.24],
        ][i];
      g.mat(K.metal, 0xd0d4d6, 0.3, 0.9);
      g.lathe(
        x,
        8.6,
        [
          [0.12, 0],
          [0.1, 0.3],
          [0.045, 0.5],
          [0.03, 8.4],
          [0.07, 8.45],
          [0.01, 8.6],
        ],
        8,
      );
      g.mat(K.saree, c, 0.8);
      GB.prototype.sheet.call(
        g,
        7,
        3,
        (u, v) => [x + 0.04 + u * 1.5, 8.3 - v * 0.95 - u * 0.1, 8.6 + 0.12 * Math.sin(u * 7 + i) * u, 1],
        (u, v) => [u * 1.5, v],
        { back: 1 },
      );
    }
    for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) npPost(g, -14 + i * 3.5, 9.6, R);
  }
  add(g, 'hotel');
  yield 0;
  g = new GB(16000);
  {
    at('kite');
    for (const x of [-2.3, 2.3]) npDoor(g, x, 0.3, 11.25, 2.2, 2.7, [0.78, 0.8, 0.8]);
    for (const s of [-1, 1]) {
      npTub(g, s * 7.6, 0, 16.2, 1, 1, R);
      npTub(g, s * 10.6, 0, 16.2, 0.8, 0, R);
      for (let i = 0; i < 3; i++) npPost(g, s * (2 + i * 2.1), 17.1, R);
    }
    yield 0;
    at('news');
    npDoor(g, 0, 0.3, 10.85, 2.8, 2.8, [0.36, 0.25, 0.15]);
    /* a stall of newspapers and magazines at the corner */ {
      const x = -10.4,
        z = 14.6;
      g.mat(K.paint, [0.16, 0.3, 0.42], 0.5, 0.3);
      g.box(x - 1.3, 0, z - 0.5, x + 1.3, 0.82, z + 0.45, 'd');
      g.box(x - 1.35, 0.82, z - 0.55, x + 1.35, 0.86, z + 0.6);
      for (const s of [-1, 1]) g.box(x + s * 1.28 - 0.03, 0.86, z - 0.52, x + s * 1.28 + 0.03, 2.25, z - 0.46, 'td');
      g.mat(K.stripe, [0.72, 0.16, 0.12], 0.9);
      g.quad([x - 1.5, 2.05, z + 0.85], [x + 1.5, 2.05, z + 0.85], [x + 1.5, 2.36, z - 0.6], [x - 1.5, 2.36, z - 0.6]);
      g.quad([x + 1.5, 2.045, z + 0.85], [x - 1.5, 2.045, z + 0.85], [x - 1.5, 2.355, z - 0.6], [x + 1.5, 2.355, z - 0.6]);
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 2; j++) {
          const u = x - 1.08 + i * 0.43,
            v = z - 0.18 + j * 0.42,
            h = 0.03 + 0.08 * R();
          g.mat(K.print, [0.86, 0.84, 0.78], 0.9);
          g.box(u - 0.17, 0.86, v - 0.15, u + 0.17, 0.86 + h, v + 0.15, 'd');
        }
      g.mat(K.print, [0.95, 0.9, 0.82], 0.7);
      for (let i = 0; i < 6; i++)
        g.quad(
          [x - 1.12 + i * 0.38, 1.32, z - 0.48],
          [x - 0.8 + i * 0.38, 1.32, z - 0.48],
          [x - 0.8 + i * 0.38, 1.78, z - 0.5],
          [x - 1.12 + i * 0.38, 1.78, z - 0.5],
        );
    }
    for (const s of [-1, 1]) {
      npTub(g, s * 8.2, 0, 14.9, 0.9, s > 0 ? 1 : 0, R);
      for (let i = 0; i < 3; i++) npPost(g, s * (2.2 + i * 1.8), 15.6, R);
    }
  }
  add(g, 'patang, samachar');
  yield 0;
  g = new GB(16000);
  {
    at('twin');
    for (const s of [-1, 1]) {
      npDoor(g, s * 23.2, 0.12, 13.72, 2.6, 2.9, s < 0 ? [0.8, 0.82, 0.84] : [0.52, 0.16, 0.12]);
      for (const e of [-1, 1]) npTub(g, s * 23.2 + e * 6.2, 0, 15.1, 0.95, e > 0 ? 1 : 0, R);
    }
    for (let i = 0; i < 6; i++) npTub(g, -10 + i * 4, 0, 14.9, 0.7, i & 1, R);
    yield 0;
    at('bank');
    npDoor(g, 0, 0.3, 6.45, 2.8, 2.9, [0.62, 0.48, 0.24]);
    /* cabin and barrier */ {
      const x = 9.2,
        z = 9.9;
      g.mat(K.plain, [0.84, 0.82, 0.74], 0.6);
      g.box(x - 0.7, 0, z - 0.7, x + 0.7, 0.95, z + 0.7, 'd');
      g.mat(K.ceramic, [0.2, 0.25, 0.26], 0.06);
      g.box(x - 0.68, 0.95, z - 0.68, x + 0.68, 1.85, z + 0.68, 'td');
      g.mat(K.plain, [0.84, 0.82, 0.74], 0.6);
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          g.box(x + a * 0.67 - 0.04, 0.95, z + b * 0.67 - 0.04, x + a * 0.67 + 0.04, 1.85, z + b * 0.67 + 0.04, 'td');
      g.box(x - 0.85, 1.85, z - 0.85, x + 0.85, 2.0, z + 0.85);
      g.mat(K.paint, [0.82, 0.8, 0.74], 0.5, 0.3);
      g.tube(
        [
          [x + 1.2, 1.02, z],
          [x + 4.4, 1.05, z],
        ],
        0.045,
        6,
      );
      for (let i = 0; i < 4; i++) {
        g.mat(K.paint, [0.74, 0.1, 0.08], 0.5, 0.3);
        g.tube(
          [
            [x + 1.5 + i * 0.8, 1.024 + i * 0.008, z],
            [x + 1.9 + i * 0.8, 1.028 + i * 0.008, z],
          ],
          0.048,
          6,
        );
      }
      g.mat(K.paint, [0.2, 0.22, 0.22], 0.5, 0.3);
      g.box(x + 0.95, 0, z - 0.14, x + 1.25, 1.12, z + 0.14);
    }
    for (const s of [-1, 1]) npTub(g, s * 7, 0, 10.2, 0.8, 0, R);
    yield 0;
    at('home');
    npDoor(g, 0, 0.12, 8.52, 2.2, 2.6, [0.66, 0.5, 0.3]);
    for (const s of [-1, 1]) {
      npTub(g, s * 4.6, 0, 11.0, 0.95, 1, R);
      npTub(g, s * 7.4, 0, 10.8, 0.75, 0, R);
    }
    g.mat(K.stone, [0.4, 0.36, 0.32], 0.4);
    g.box(-3.4, 0, 8.3, 3.4, 0.12, 12.2, 'd');
  }
  add(g, 'twins, bank, homes');
  yield 0;
}

/* ---------- put up while the city is loading ---------- */
function buildPoint() {
  const N = NPT,
    add = (geo, mat, n, o = {}) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = o.cast !== false;
      m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      m.userData.lm = 'point ' + n;
      if (geo.index) onceOnGPU(geo);
      scene.add(m);
      N.far.push(m);
      return m;
    },
    F = new FB();
  for (const [f, n, v] of [
    [npKiteHouse, 'patang house', 9000],
    [npNewsHouse, 'samachar house', 12000],
    [npHotel, 'hotel samudra', 52000],
    [npTwins, 'moti and manik', 42000],
    [npBank, 'kosh bhavan', 14000],
    [npHome, 'sagar kinara', 46000],
  ]) {
    const g = new GB(v);
    f(g, F);
    add(g.geo(), MAT.kit, n);
  }
  add(F.geo(), MAT.fac, 'glass storeys');
  N.k = add(npKiteGeo(), MAT.kit, 'kite');
  npTurn(0.6);
  npNewsMesh();
  for (const k of ['kite', 'news', 'bank', 'home']) {
    const p = N[k],
      q = { kite: [14, 14], news: [13.4, 12.6], bank: [15, 8.6], home: [11.6, 9.6] }[k];
    addSolid(p.x, p.z, q[0], q[1], p.yaw, p.h + CURB);
  }
  addSolid(N.hotel.x, N.hotel.z, 46.6, 7.4, N.hotel.yaw, N.hotel.h + CURB);
  addSolid(N.twin.x, N.twin.z, 38.5, 13.6, N.twin.yaw, N.twin.h + CURB);
  /* lights that are seen across the bay */ const G = (N.glow = new Glows(60, { min: 0.0012 })),
    at = (p, x, y, z, s, r, g, b) => {
      const q = p.w(x, z);
      G.add(q[0], y + CURB, q[1], s, r, g, b);
    };
  at(N.news, 0, N.news.y1 + 39.5, -3, 1.5, 2.2, 0.1, 0.06);
  at(N.news, 0, N.news.y1 + 20, -1.6, 1.0, 1.8, 0.1, 0.06);
  for (let i = 0; i < 7; i++) at(N.hotel, -11.6 + i * 3.84, N.hotel.top + 5.6, 4.1, 3.2, 0.1, 0.34, 0.46);
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      at(
        N.twin,
        s * 23.2 + Math.sin(a) * 12,
        128.2 + 6.1 + 5.5 * Math.sin(a - (s > 0 ? 0.6 : 2.4)),
        Math.cos(a) * 12,
        1.8,
        s > 0 ? 0.9 : 0.5,
        s > 0 ? 0.07 : 0.55,
        s > 0 ? 0.05 : 0.62,
      );
    }
  for (let i = 0; i < 4; i++) at(N.twin, -9 + i * 6, 88.6, 5, 1.2, 0.8, 0.6, 0.32);
  at(N.bank, 0, 81, 10.2, 2.6, 0.55, 0.38, 0.14);
  G.commit();
  scene.add(G.mesh);
}
const npm_ = new THREE.Matrix4(),
  npv_ = new THREE.Vector3();
/* the kite turns once in forty seconds, and stands a little askew, as a kite does */
function npTurn(a) {
  const N = NPT,
    P = N.kite,
    q = P.w(0, P.kz);
  if (!N.k) return;
  N.k.matrix
    .makeRotationY(P.yaw + a)
    .setPosition(q[0], P.top + CURB, q[1])
    .multiply(npm_.makeRotationZ(0.1))
    .scale(npv_.setScalar(1.4));
  N.k.matrixWorldNeedsUpdate = true;
}
{
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    buildPoint();
  };
}
{
  const f = landmarkRoofs;
  landmarkRoofs = function () {
    f();
    const N = NPT,
      L = (p, box, rnd = []) =>
        ROOF.lm.push({
          x: p.x,
          z: p.z,
          c: p.c,
          s: p.s,
          R: Math.max(p.hw, p.hd) + 8,
          box: box.map(q => [q[0], q[1], q[2], q[3], q[4], q[5] + CURB]),
          rnd: rnd.map(q => [q[0], q[1], q[2], q[3], q[4], q[5] + CURB]),
        });
    L(N.kite, [[-14.4, -14.4, 14.4, 14.4, 0, 102.2]], [[0, 3.6, 7, 102, 7, 125]]);
    L(
      N.news,
      [
        [-15.8, -13.6, 15.8, 13.6, 0, 80.4],
        [-15.8, -4.6, -12.6, 3, 80, 89.4],
        [12.6, -4.6, 15.8, 3, 80, 89.4],
        [-5, -6.6, 5, 0.6, 80, 84.6],
      ],
      [[0, -3, 1.8, 84, 0.4, 118]],
    );
    L(N.hotel, [
      [-47.2, -8.2, 47.2, 8, 0, 10.6],
      [-37.6, -8.2, 37.6, 8.2, 10, 106.6],
      [-15.8, 2.8, 15.8, 4, 106, 114.8],
    ]);
    L(
      N.twin,
      [
        [-39.2, -14.4, 39.2, 14.4, 0, 9.4],
        [-12.4, -5, 12.4, 5, 88.6, 97.6],
      ],
      [
        [-23.2, 0, 12.4, 9, 12.4, 136],
        [23.2, 0, 12.4, 9, 12.4, 136],
      ],
    );
    L(N.bank, [[-15.8, -9.4, 15.8, 9.4, 0, 81.4]]);
    L(N.home, [[-13.6, -11.6, 13.6, 11.6, 0, 112]]);
  };
}
for (const [k, x, z, i, r] of [
  ['kite', 0, 17, 1.2, 14],
  ['news', 0, 16, 1.2, 14],
  ['hotel', -6, 11, 1.4, 16],
  ['hotel', 6, 11, 1.4, 16],
  ['hotel', -34, 10, 0.8, 14],
  ['hotel', 34, 10, 0.8, 14],
  ['twin', -23, 16, 1.1, 14],
  ['twin', 23, 16, 1.1, 14],
  ['bank', 0, 11, 1.1, 12],
  ['home', 0, 13, 1.0, 12],
]) {
  const q = NPT[k].w(x, z);
  EXTRA_LIGHTS.push([q[0], q[1], i, r]);
}
HOOK.draw.push(dt => {
  const N = NPT;
  if (!N.k) return;
  const d = hyp(camera.position.x + 420, camera.position.z - 760);
  if (d > 3200) return;
  {
    const on = d < (N.on ? 330 : 300);
    if (!N.done && d < 380) {
      N.gen =
        N.gen ||
        npFine((g, n) => {
          const m = new THREE.Mesh(g.geo(), MAT.kit);
          m.castShadow = m.receiveShadow = true;
          m.matrixAutoUpdate = false;
          m.visible = !!N.on;
          m.userData.lm = 'point near ' + n;
          onceOnGPU(m.geometry);
          scene.add(m);
          N.m.push(m);
        });
      if (N.gen.next().done) {
        N.done = true;
        N.gen = null;
      }
    }
    if (on !== N.on) {
      N.on = on;
      for (const m of N.m) m.visible = on;
    }
  }
  npTurn(((GU.uTime.value * TAU) / 40) % TAU);
  N.run = (N.run + dt * 7.5) % 1e4;
  if (N.u) N.u.uRun.value = N.run % N.u.uLen.value;
  if ((N.t -= dt) < 0) {
    N.t = 20;
    npNewsPaint();
  }
});
HOOK.load.push(() => {
  if (!NPT.far.length) return;
  const L = [
    ['npkite', 'Patang House', 'पतंग हाऊस', 'A kite of neon turns on its roof. In January the real ones cut each other down.'],
    [
      'npnews',
      'Samachar House',
      'समाचार हाऊस',
      'The news of the hour runs round its top, and nobody on Marine Drive has ever read it to the end.',
    ],
    ['nphotel', 'Hotel Samudra', 'हॉटेल समुद्र', 'Its balconies are never quite still. Look at them long enough and you feel the swell.'],
    ['nptwin', 'Moti and Manik', 'मोती आणि माणिक', 'Pearl and ruby, a hundred and thirty metres, holding hands at the twenty-third floor.'],
    ['npbank', 'Kosh Bhavan', 'कोष भवन', 'Concrete one metre thick, to keep the money cool.'],
    ['nphome', 'Sagar Kinara', 'सागर किनारा', 'Four hundred balconies, four hundred opinions on where to dry a carpet.'],
  ];
  for (const [k, en, mr, s] of L) {
    if (!SIGHTL.some(q => q[0] === k)) SIGHTL.push([k, en, mr]);
    const p = NPT[k.slice(2)],
      q = p.w(0, p.hd + 3);
    if (typeof SIGHTS !== 'undefined') SIGHTS.push([en, Math.round(q[0]), Math.round(q[1]), s]);
  }
  if (typeof WORDS_ !== 'undefined')
    for (const l of [
      'Patang House|पतंग हाउस|पतंग हाऊस',
      'Samachar House|समाचार हाउस|समाचार हाऊस',
      'Hotel Samudra|होटल समुद्र|हॉटेल समुद्र',
      'Moti and Manik|मोती और माणिक|मोती आणि माणिक',
      'Kosh Bhavan|कोष भवन|कोष भवन',
      'Sagar Kinara|सागर किनारा|सागर किनारा',
      L[0][3] +
        '|नियॉन की पतंग इसकी छत पर घूमती है। जनवरी में असली पतंगें एक-दूसरे को काटती हैं।|याच्या गच्चीवर निऑनचा पतंग फिरतो. जानेवारीत खरे पतंग एकमेकांना कापतात.',
      L[1][3] +
        '|इस घड़ी की ख़बरें इसकी चोटी पर दौड़ती हैं, और मरीन ड्राइव पर किसी ने उन्हें आज तक पूरा नहीं पढ़ा।|या घडीच्या बातम्या याच्या माथ्यावर धावतात, आणि मरीन ड्राइव्हवर कोणी त्या आजवर पूर्ण वाचल्या नाहीत.',
      L[2][3] +
        '|इसकी बालकनियाँ कभी पूरी तरह थमती नहीं। देर तक देखो तो लहर महसूस होती है।|याच्या बाल्कन्या कधीच पूर्ण स्थिर नसतात. बराच वेळ बघितलं की लाट जाणवते.',
      L[3][3] + '|मोती और माणिक, एक सौ तीस मीटर, तेईसवीं मंज़िल पर हाथ थामे हुए।|मोती आणि माणिक, एकशे तीस मीटर, तेविसाव्या मजल्यावर हातात हात.',
      L[4][3] + '|एक मीटर मोटा कंक्रीट, ताकि पैसा ठंडा रहे।|एक मीटर जाड काँक्रीट, म्हणजे पैसा गार राहील.',
      L[5][3] + '|चार सौ बालकनियाँ, और क़ालीन कहाँ सुखाएँ इस पर चार सौ रायें।|चारशे बाल्कन्या, आणि गालिचा कुठे वाळवायचा यावर चारशे मतं.',
    ]) {
      const q = l.split('|');
      WORDS_[q[0]] = [q[1], q[2]];
    }
});
