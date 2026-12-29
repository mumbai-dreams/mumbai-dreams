/* ============================================================
   14d  FLYING: true roof heights, helipads, the helicopter and its autopilot, rotor wash, parachute, falls.
        newHeli(kind, x, y, z, yaw)          kind 'police' or 'civil'
        flyTo(h, x, y, z, yaw, dt)           smooth autopilot, call it every simulation step
        h.lightOn, h.aimX, h.aimZ            searchlight: a beam in the air and a bright patch on whatever it meets
   ============================================================ */
/* ---------- everything a craft or a pair of feet can meet above the street ---------- */
const ROOF = { g: new Grid(40), deep: [], nb: 0, cache: new Map(), lm: [], inf: [], ready: false },
  DECK = { g: new Grid(16), L: [] };
/* a walkable slab: jetties, pads, stairs. y at the back (-hd) and at the front (+hd), t thickness */
function addDeck(x, z, hw, hd, yaw, ya, yb = ya, o = {}) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    ex = Math.abs(hw * c) + Math.abs(hd * s),
    ez = Math.abs(hw * s) + Math.abs(hd * c),
    d = Object.assign({ x, z, hw, hd, c, s, ya, yb, t: 0.5 }, o);
  DECK.g.addBox(x - ex, z - ez, x + ex, z + ez, DECK.L.length);
  DECK.L.push(d);
  return d;
}
function deckAt(x, z, y) {
  const l = DECK.g.at(x, z);
  if (!l) return -99;
  let b = -99;
  for (const i of l) {
    const d = DECK.L[i],
      dx = x - d.x,
      dz = z - d.z,
      u = dx * d.c - dz * d.s,
      v = dx * d.s + dz * d.c;
    if (d.r ? u * u + v * v > d.r * d.r : Math.abs(u) > d.hw || Math.abs(v) > d.hd) continue;
    const h = lerp(d.ya, d.yb, sat((v + d.hd) / (2 * d.hd)));
    if (h <= y + 0.75 && h > b) b = h;
  }
  return b;
}
function roofIndex() {
  ROOF.nb = MAP.nb;
  for (let i = 0; i < MAP.nb; i++) {
    const c = Math.abs(Math.cos(MAP.bYaw[i])),
      s = Math.abs(Math.sin(MAP.bYaw[i])),
      hw = MAP.bw[i] / 2 + 2.6,
      hd = MAP.bd[i] / 2 + 2.6;
    ROOF.g.addBox(MAP.bx[i] - hw * c - hd * s, MAP.bz[i] - hw * s - hd * c, MAP.bx[i] + hw * c + hd * s, MAP.bz[i] + hw * s + hd * c, i);
  }
  for (const l of DEEP.by.values())
    for (const q of l) {
      const hw = q.w / 2,
        hd = q.d / 2,
        a = Math.abs(q.ax),
        b = Math.abs(q.az);
      ROOF.g.addBox(q.x - hw * a - hd * b, q.z - hw * b - hd * a, q.x + hw * a + hd * b, q.z + hw * b + hd * a, ROOF.nb + ROOF.deep.length);
      ROOF.deep.push(q);
    }
  /* walls on the ground now know how high they are, so a camera, a walker or a car above them passes over */ const by = new Map();
  for (let i = 0; i < MAP.nb; i++) by.set(MAP.bx[i] + ',' + MAP.bz[i], i);
  const bd = new Map();
  for (const q of ROOF.deep) if (q.solid) bd.set(q.x + ',' + q.z, q);
  for (let i = 0; i < SOLID.x.length; i++)
    if (SOLID.h[i] >= 999 && !SOLID.r[i]) {
      const k = SOLID.x[i] + ',' + SOLID.z[i],
        b = by.get(k);
      if (b !== undefined) {
        const f = bInfo(b);
        SOLID.h[i] = yOf(f, f.fl) + 0.03;
      } else if (bd.has(k)) SOLID.h[i] = bd.get(k).H + 0.03;
    }
  MAP.infill.forEach((r, q) => {
    const H = Math.max(2, 4 + MAP.infF[q] * 3.1 - DEEP.drop);
    let x0 = 1e9,
      z0 = 1e9,
      x1 = -1e9,
      z1 = -1e9;
    for (let i = 0; i < r.length; i += 2) {
      x0 = Math.min(x0, r[i]);
      x1 = Math.max(x1, r[i]);
      z0 = Math.min(z0, r[i + 1]);
      z1 = Math.max(z1, r[i + 1]);
    }
    ROOF.inf.push([x0, z0, x1, z1, H, r]);
  });
  ROOF.infG = new Grid(60);
  ROOF.inf.forEach((q, i) => ROOF.infG.addBox(q[0], q[1], q[2], q[3], i));
  landmarkRoofs();
  ROOF.ready = true;
}
/* one house as boxes [x, z, cos, sin, half width, half depth, y0, y1]; made when somebody first comes near */
function roofBoxes(id) {
  let B = ROOF.cache.get(id);
  if (B) return B;
  B = [];
  if (ROOF.cache.size > 900) ROOF.cache.clear();
  if (id < ROOF.nb) {
    const b = bInfo(id),
      c = Math.cos(b.yaw),
      s = Math.sin(b.yaw),
      put = (x0, x1, z0, z1, y0, y1) => {
        const x = (x0 + x1) / 2,
          z = (z0 + z1) / 2;
        B.push([b.x + x * c + z * s, b.z - x * s + z * c, c, s, (x1 - x0) / 2, (z1 - z0) / 2, y0, y1]);
      },
      rim = (x0, x1, z0, z1, y, h) => {
        put(x0, x0 + 0.24, z0, z1, y, y + h);
        put(x1 - 0.24, x1, z0, z1, y, y + h);
        put(x0, x1, z0, z0 + 0.24, y, y + h);
        put(x0, x1, z1 - 0.24, z1, y, y + h);
      };
    if (b.marine) {
      const y = yOf(b, b.fl);
      put(-b.w / 2, b.w / 2, -b.d / 2, b.d / 2, 0, y);
      rim(-b.w / 2, b.w / 2, -b.d / 2, b.d / 2, y, 1.15);
      put(-1.9, 1.9, b.d / 2 - 1.6, b.d / 2 + 1.2, y, y + 4.2);
    } else {
      const p = planOf(b),
        n = p.T.length;
      p.T.forEach((t, i) => {
        let x0 = 1e9,
          x1 = -1e9,
          z0 = 1e9,
          z1 = -1e9;
        for (const e of t.E) {
          x0 = Math.min(x0, e.a[0]);
          x1 = Math.max(x1, e.a[0]);
          z0 = Math.min(z0, e.a[1]);
          z1 = Math.max(z1, e.a[1]);
        }
        const y = yOf(b, t.k1);
        put(x0, x1, z0, z1, yOf(b, t.k0), y);
        if (b.tile && t.roof) {
          const m = Math.min(x1 - x0, z1 - z0);
          for (const k of [0.1, 0.22, 0.34]) put(x0 + m * k, x1 - m * k, z0 + m * k, z1 - m * k, y, y + m * 0.27 * (k * 2 + 0.12));
        } else if (t.k0 || n === 1) rim(x0, x1, z0, z1, y, t.deck ? 1 : 0.85);
      });
      for (const q of p.extra) put(q.x0, q.x1, q.zb, q.zf, yOf(b, q.k0), yOf(b, b.fl) + q.up);
    }
  } else {
    const q = ROOF.deep[id - ROOF.nb],
      c = q.ax,
      s = -q.az,
      h = k => hash(q.s * 0.37 + k * 11.9),
      hw = q.w / 2,
      hd = q.d / 2,
      put = (x0, x1, z0, z1, y0, y1) => {
        const x = (x0 + x1) / 2,
          z = (z0 + z1) / 2;
        B.push([q.x + x * q.ax - z * q.az, q.z + x * q.az + z * q.ax, c, s, (x1 - x0) / 2, (z1 - z0) / 2, y0, y1]);
      };
    put(-hw, hw, -hd, hd, q.low, q.H);
    if (h(1) < 0.2 && Math.min(q.w, q.d) > 5) {
      const m = Math.min(hw, hd);
      for (const k of [0.25, 0.5, 0.75]) put(-hw + m * k, hw - m * k, -hd + m * k, hd - m * k, q.H, q.H + m * 0.55 * k);
    } else {
      put(-hw, -hw + 0.22, -hd, hd, q.H, q.H + 0.8);
      put(hw - 0.22, hw, -hd, hd, q.H, q.H + 0.8);
      put(-hw, hw, -hd, -hd + 0.22, q.H, q.H + 0.8);
      put(-hw, hw, hd - 0.22, hd, q.H, q.H + 0.8);
      if (q.w >= 5) {
        const sx = h(3) < 0.5 ? 1 : -1,
          sz = h(4) < 0.5 ? 1 : -1;
        if (h(5) < 0.62) put(sx * hw * 0.52 - 1.35, sx * hw * 0.52 + 1.35, sz * hd * 0.5 - 1.5, sz * hd * 0.5 + 1.5, q.H, q.H + 2.5);
      }
    }
  }
  ROOF.cache.set(id, B);
  return B;
}
/* the monuments, by hand: boxes [x0,z0,x1,z1,y0,y1] and round towers [x,z,r at the bottom,y0,r at the top,y1] in each one's own frame */
function landmarkRoofs() {
  const L = ROOF.lm,
    at = (x, z, yaw, R, box, rnd = []) => L.push({ x, z, c: Math.cos(yaw), s: Math.sin(yaw), R, box, rnd }),
    sub = (x, z, yaw, dx, dz, dy) => {
      const c = Math.cos(yaw),
        s = Math.sin(yaw);
      return [x + dx * c + dz * s, z - dx * s + dz * c, yaw + dy];
    };
  at(
    1009,
    1438,
    0.672,
    32,
    [
      [-10, -6.5, 10, 6.5, 14.8, 22.1],
      [-10, -6.5, -5, 6.5, 0, 22],
      [5, -6.5, 10, 6.5, 0, 22],
      [-22.2, -5.6, -10, 5.6, 0, 14.1],
      [10, -5.6, 22.2, 5.6, 0, 14.1],
    ],
    [-10, 10]
      .flatMap(x => [-6.5, 6.5].map(z => [x, z, 2.1, 0, 1.6, 28]))
      .concat([-22.2, 22.2].flatMap(x => [-5.6, 5.6].map(z => [x, z, 1.2, 0, 1, 16.2]))),
  );
  at(
    838,
    1463,
    PI / 2,
    68,
    [
      [-59, -20, 59, 20, 0, 24.4],
      [-56, -16, 56, 16, 24, 27.4],
      [-54, -13.5, 54, 13.5, 27, 29.7],
      [-11.5, -11.5, 11.5, 11.5, 24, 29.7],
    ],
    [
      [0, 0, 11, 29, 11, 39.4],
      [0, 0, 10, 39, 3, 53.8],
      [0, 0, 0.9, 53, 0.3, 69],
      [-59, 20, 5.6, 0, 5.6, 27.8],
      [59, 20, 5.6, 0, 5.6, 27.8],
      [-59, 20, 5, 27, 1, 35.4],
      [59, 20, 5, 27, 1, 35.4],
      [-59, -20, 5, 0, 5, 26.6],
      [59, -20, 5, 0, 5, 26.6],
      [-59, -20, 4.6, 26, 1, 33.4],
      [59, -20, 4.6, 26, 1, 33.4],
      [-20.8, 20.2, 3.6, 0, 3, 28],
      [20.8, 20.2, 3.6, 0, 3, 28],
      [-20.8, 20.2, 3, 27, 0.8, 33],
      [20.8, 20.2, 3, 27, 0.8, 33],
      ...[-24.5, 24.5].flatMap(x => [-9.5, 9.5].map(z => [x, z, 3.2, 24, 1, 36])),
    ],
  );
  at(847, 1383, PI / 2, 22, [[-17.4, -12.4, 17.4, 12.4, 0, 80.9]]);
  at(
    1098,
    -520,
    -1.45,
    68,
    [
      [-46, -10, 46, 7, 0, 18.6],
      [-46, -7.5, 46, 1.5, 18, 22.2],
      [-46, -4.6, 46, -1.4, 22, 25],
      [-57, -12, -45, 28, 0, 19.2],
      [45, -12, 57, 28, 0, 19.2],
      [-54, -12, -48, 28, 19, 24.2],
      [48, -12, 54, 28, 19, 24.2],
      [-52, -12, -50, 28, 24, 28.6],
      [50, -12, 52, 28, 24, 28.6],
      [-13, -12, 13, 7, 0, 25.4],
      [-9, 6, 9, 10.4, 0, 28],
      [-5, 6, 5, 10.4, 28, 33],
      [-9.4, -12.4, 9.4, 6.4, 25, 27.2],
    ],
    [
      [0, -3, 9, 27, 9, 36.6],
      [0, -3, 8.6, 36, 2.6, 50],
      [0, -3, 1.6, 49, 0.5, 62],
      ...[-13, 13].flatMap(x => [7, -12].map(z => [x, z, 1.7, 0, 0.6, 37])),
      [-9, 9.6, 1.9, 0, 0.5, 39],
      [9, 9.6, 1.9, 0, 0.5, 39],
    ],
  );
  at(
    976,
    -524,
    PI / 2 + 0.05,
    22,
    [
      [-8, -8, 8, 9.2, 0, 34.2],
      [-6.8, -6.8, 6.8, 6.8, 34, 47.2],
    ],
    [
      [0, 0, 6.3, 47, 5.8, 52.6],
      [0, 0, 5.8, 52, 1.2, 62.4],
      [0, 0, 0.8, 62, 0.3, 73],
      ...[-8, 8].flatMap(x => [8, -8].map(z => [x, z, 1.5, 0, 0.4, 47])),
    ],
  );
  for (const s of [-1, 1]) {
    const [a, b, y] = sub(976, -524, PI / 2 + 0.05, 0, 0, s * 0.58),
      [c, d, e] = sub(a, b, y, s * 30, -9, 0);
    at(c, d, e, 28, [
      [-26, -8, 26, 8.7, 0, 21.9],
      [-26, -5, 26, 5, 21, 25],
      [-26, -2, 26, 2, 25, 27.8],
    ]);
  }
  at(
    530,
    590,
    -PI / 2,
    12,
    [
      [-6.8, -6.8, 6.8, 6.8, 0, 40.4],
      [-5.2, -5.2, 5.2, 5.2, 40, 54.2],
      [-4, -4, 4, 4, 54, 67.2],
    ],
    [[0, 0, 4.2, 67, 0.3, 86]],
  );
  {
    const [a, b, y] = sub(530, 590, -PI / 2, 0, -22, 0);
    at(a, b, y, 37, [
      [-34, -9, 34, 9.8, 0, 15.8],
      [-34, -5.6, 34, 5.6, 15, 19],
      [-34, -2, 34, 2, 19, 21.7],
    ]);
  }
  at(
    540,
    425,
    -PI / 2,
    48,
    [
      [-44, -14, 44, 12.8, 0, 21.9],
      [-44, -9, 44, 7, 21, 25.6],
      [-44, -4, 44, 2, 25, 29.8],
      [-7, 6, 7, 17, 0, 32.4],
      [-3.4, 6, 3.4, 17, 32, 37],
      [-1, 6, 1, 17, 37, 41],
    ],
    [
      [-7.4, 16.4, 2, 0, 0.5, 52],
      [7.4, 16.4, 2, 0, 0.5, 52],
      [-44, 12, 1.9, 0, 0.5, 34],
      [44, 12, 1.9, 0, 0.5, 34],
    ],
  );
  at(
    800,
    880,
    0.52,
    47,
    [
      [-44, -14, 44, 13.4, 0, 14],
      [-12, -12, 12, 17.2, 0, 19.8],
    ],
    [
      [0, 0, 11.2, 19, 11.2, 26],
      [0, 0, 10.6, 26, 2.4, 39.4],
      [0, 0, 1, 39, 0.3, 49],
      ...[
        [-12, 16],
        [12, 16],
        [-12, -12],
        [12, -12],
      ].map(p => [p[0], p[1], 2.4, 19, 0.8, 26.4]),
    ],
  );
  at(1180, 352, -1.4, 40, [
    [-30, -26, 30, -4, 0, 16.7],
    [-23.6, -4, 23.6, 2.8, 12, 17],
    [-12, -4, 12, 2.8, 17, 19.6],
    [-23, -4, 23, 6, 0, 4],
  ]);
  at(
    1050,
    -1310,
    -1.4,
    48,
    [
      [-40, -26, 40, 23, 0, 11.6],
      [-40, -20, 40, -8, 11, 16],
      [-40, -16, 40, -12, 16, 20.4],
      [-40, 4, 40, 16, 11, 16],
      [-40, 8, 40, 12, 16, 20.4],
      [-36.4, 13.6, -27.6, 22.4, 0, 30.2],
    ],
    [[-32, 18, 5.6, 30, 0.3, 42.4]],
  );
  at(258, 120, 0, 43, [
    [-23, -35, 23, 37, 0, 9.2],
    [-20.5, -30.5, 20.5, 12.5, 9, 31.2],
  ]);
  for (const [x, z, r, h] of [
    [72, -408, 88, 24],
    [-20, 318, 74, 15],
  ])
    L.push({
      x,
      z,
      c: 1,
      s: 0,
      R: r + 7,
      box: [],
      rnd: [0, 1, 2, 3].map(i => {
        const a = (i / 4) * TAU + 0.78;
        return [Math.sin(a) * (r + 5), Math.cos(a) * (r + 5), 1.2, 0, 1.2, 53];
      }),
      bowl: [r, h],
    });
}
/* is this point inside something? _ah gets the shortest way out */
const _ah = { x: 0, y: 1, z: 0, d: 0, top: 0 };
function boxHit(q, x, y, z) {
  if (y <= q[6] || y >= q[7]) return false;
  const dx = x - q[0],
    dz = z - q[1],
    u = dx * q[2] - dz * q[3],
    v = dx * q[3] + dz * q[2],
    a = q[4] - Math.abs(u),
    b = q[5] - Math.abs(v);
  if (a <= 0 || b <= 0) return false;
  const t = q[7] - y;
  _ah.top = q[7];
  if (t < a && t < b && t < 1.4) {
    _ah.x = 0;
    _ah.y = 1;
    _ah.z = 0;
    _ah.d = t;
  } else if (a < b) {
    const s = Math.sign(u) || 1;
    _ah.x = q[2] * s;
    _ah.z = -q[3] * s;
    _ah.y = 0;
    _ah.d = a;
  } else {
    const s = Math.sign(v) || 1;
    _ah.x = q[3] * s;
    _ah.z = q[2] * s;
    _ah.y = 0;
    _ah.d = b;
  }
  return true;
}
function airHit(x, y, z) {
  const l = ROOF.g.at(x, z);
  if (l) for (const id of l) for (const q of roofBoxes(id)) if (boxHit(q, x, y, z)) return true;
  for (const m of ROOF.lm) {
    const dx = x - m.x,
      dz = z - m.z;
    if (dx * dx + dz * dz > m.R * m.R) continue;
    const u = dx * m.c - dz * m.s,
      v = dx * m.s + dz * m.c;
    for (const b of m.box)
      if (y > b[4] && y < b[5] && u > b[0] && u < b[2] && v > b[1] && v < b[3]) {
        const cx = (b[0] + b[2]) / 2,
          cz = (b[1] + b[3]) / 2,
          a = (b[2] - b[0]) / 2 - Math.abs(u - cx),
          c = (b[3] - b[1]) / 2 - Math.abs(v - cz),
          t = b[5] - y;
        _ah.top = b[5];
        if (t < a && t < c && t < 1.4) {
          _ah.x = _ah.z = 0;
          _ah.y = 1;
          _ah.d = t;
        } else {
          const s = a < c ? [Math.sign(u - cx) || 1, 0] : [0, Math.sign(v - cz) || 1];
          _ah.x = s[0] * m.c + s[1] * m.s;
          _ah.z = -s[0] * m.s + s[1] * m.c;
          _ah.y = 0;
          _ah.d = Math.min(a, c);
        }
        return true;
      }
    for (const r of m.rnd) {
      if (y < r[3] || y > r[5]) continue;
      const ex = u - r[0],
        ez = v - r[1],
        d = hyp(ex, ez),
        R = lerp(r[2], r[4], (y - r[3]) / (r[5] - r[3]));
      if (d > R) continue;
      const nx = ex / (d || 1),
        nz = ez / (d || 1);
      _ah.top = r[5];
      _ah.x = nx * m.c + nz * m.s;
      _ah.z = -nx * m.s + nz * m.c;
      _ah.y = 0;
      _ah.d = R - d;
      return true;
    }
    if (m.bowl) {
      const [r, h] = m.bowl,
        d = hyp(dx, dz);
      if (d < r + 2.4 && y < h + 2.8) {
        const lip = d > r * 0.74 ? h + 2.8 : d > r * 0.62 ? lerp(1.2, h * 0.72, (d - r * 0.62) / (r * 0.12)) : 0;
        if (y < lip && !(d > r * 0.74 && d < r - 1 && y < h - 1.5)) {
          const t = lip - y,
            i = d < r * 0.95 ? -1 : 1;
          _ah.top = lip;
          if (t < 1.4) {
            _ah.x = _ah.z = 0;
            _ah.y = 1;
            _ah.d = t;
          } else {
            _ah.x = (dx / d) * i;
            _ah.z = (dz / d) * i;
            _ah.y = 0;
            _ah.d = 0.4;
          }
          return true;
        }
      }
    }
  }
  const b = bridgeAt(x, z);
  if (b.on && b.y > 3 && y < b.y + 0.1 && y > b.y - 3.6) {
    _ah.top = b.y;
    if (y > b.y - 1.2) {
      _ah.x = _ah.z = 0;
      _ah.y = 1;
      _ah.d = b.y - y;
    } else {
      const s = Math.sign(b.lat) || 1;
      _ah.x = b.dz * s;
      _ah.z = -b.dx * s;
      _ah.y = 0;
      _ah.d = 9.9 - Math.abs(b.lat);
    }
    return true;
  }
  if (BR.pyl && y < 152)
    for (const p of BR.pyl) {
      const dx = x - p.x,
        dz = z - p.z;
      if (dx * dx + dz * dz > 130 * 130) continue;
      const i = p.pi ?? (p.pi = BR.P.reduce((a, q, k) => (hyp(q.x - p.x, q.z - p.z) < hyp(BR.P[a].x - p.x, BR.P[a].z - p.z) ? k : a), 0)),
        Q = BR.P[i],
        u = dx * Q.dz - dz * Q.dx,
        v = dx * Q.dx + dz * Q.dz,
        av = Math.abs(v);
      let hit = false,
        cx = 0,
        hw = 0;
      if (av < 3.8) {
        if (y > 90) {
          hw = 3.9;
          hit = Math.abs(u) < hw && av < 2.5;
        } else {
          const yy = Math.max(y, SEA_Y);
          cx =
            yy < Q.y
              ? lerp(21, 14.4, sat((yy + 0.7) / (Q.y + 0.7)))
              : yy < Q.y + 14
                ? lerp(14.4, 12.4, (yy - Q.y) / 14)
                : lerp(12.4, 2.8, (yy - Q.y - 14) / (76 - Q.y));
          cx *= Math.sign(u) || 1;
          hw = 3;
          hit = Math.abs(u - cx) < hw;
        }
      }
      if (hit) {
        const a = hw - Math.abs(u - cx),
          c = 3.8 - av;
        _ah.top = 152;
        const s = a < c ? [Math.sign(u - cx) || 1, 0] : [0, Math.sign(v) || 1];
        _ah.x = s[0] * Q.dz + s[1] * Q.dx;
        _ah.z = -s[0] * Q.dx + s[1] * Q.dz;
        _ah.y = 0;
        _ah.d = Math.min(a, c);
        return true;
      }
      /* the fan of stays: two thin sheets */ if (av > 6 && av < 122 && y > Q.y) {
        const k = av / 122,
          top = lerp(147, Q.y, k),
          low = Q.y + (1 - Math.min(1, k * 1.0)) * 0 + Math.max(0, 1 - av / 14) * 60,
          w = lerp(1.6, 10, sat((147 - y) / 128));
        if (y < top && y > low && Math.abs(Math.abs(u) - w) < 0.35) {
          const s = Math.abs(u) > w ? Math.sign(u) : -Math.sign(u);
          _ah.top = 152;
          _ah.x = s * Q.dz;
          _ah.z = -s * Q.dx;
          _ah.y = 0;
          _ah.d = 0.5;
          _ah.wire = 1;
          return true;
        }
      }
    }
  return false;
}
/* highest roof under a point, not above ymax */
function roofAt(x, z, ymax) {
  if (!ROOF.ready) return -99;
  let b = -99;
  const l = ROOF.g.at(x, z),
    P = q => {
      if (q[7] > ymax || q[7] <= b) return;
      const dx = x - q[0],
        dz = z - q[1];
      if (Math.abs(dx * q[2] - dz * q[3]) < q[4] && Math.abs(dx * q[3] + dz * q[2]) < q[5]) b = q[7];
    };
  if (l) for (const id of l) for (const q of roofBoxes(id)) P(q);
  const f = ROOF.infG.at(x, z);
  if (f)
    for (const i of f) {
      const q = ROOF.inf[i];
      if (q[4] < ymax && q[4] > b && x > q[0] && x < q[2] && z > q[1] && z < q[3] && inRing(q[5], x, z)) b = q[4];
    }
  for (const m of ROOF.lm) {
    const dx = x - m.x,
      dz = z - m.z;
    if (dx * dx + dz * dz > m.R * m.R) continue;
    const u = dx * m.c - dz * m.s,
      v = dx * m.s + dz * m.c;
    for (const q of m.box) if (q[5] <= ymax && q[5] > b && u > q[0] && u < q[2] && v > q[1] && v < q[3]) b = q[5];
    for (const r of m.rnd) if (r[5] <= ymax && r[5] > b && hyp(u - r[0], v - r[1]) < r[4]) b = r[5];
    if (m.bowl) {
      const [r, h] = m.bowl,
        d = hyp(dx, dz),
        t = d > r + 2.4 ? 0 : d > r * 0.74 ? h + 2.8 : d > r * 0.62 ? lerp(1.2, h * 0.72, (d - r * 0.62) / (r * 0.12)) : CURB + 0.4;
      if (t <= ymax && t > b) b = t;
    }
  }
  return b;
}
/* the ground, the bridge, decks and roofs together: what you would land on */
const baseGround = groundAt;
let LOWK = 0; /* low stages, steps and wet sand lie where the walking code expects sea, so it is shown them this much higher */
groundAt = function (x, z, y = 0) {
  if (LOWK) {
    const k = LOWK;
    LOWK = 0;
    const q = groundAt(x, z, y - k);
    LOWK = k;
    return q < SOLIDG ? -99 : q + k;
  }
  let g = baseGround(x, z, y);
  if (g > 3.6 && y < g - 3.6) g = quayBy(x, z) ? 0 : SEA_Y - 1.2;
  /* under the bridge there is water, not its deck */ g = coastGround(x, z, g);
  const d = deckAt(x, z, y);
  if (d > g) g = d;
  if (y > 3.1 && ROOF.ready) {
    const r = roofAt(x, z, y + 0.55);
    if (r > g) g = r;
  }
  if (g < -1) {
    const b = Math.max(shoreAt(x, z), y > -5 ? stonesAt(x, z, y) : -99);
    if (b > g) g = b;
  }
  return g;
};
const under = (x, y, z) => {
  const g = groundAt(x, z, y);
  return g < -1 ? Math.max(g, seaY(x, z)) : g;
};

/* ---------- craft in general ---------- */
const CRAFTS = [];
const CRS = {
  heli: {
    craft: 'air',
    name: 'Helicopter',
    hw: 1.12,
    hl: 1.95,
    h: 2.9,
    wb: [1.2, -1.2],
    tr: 1,
    wr: 0.3,
    drv: [-0.345, 0.985, 0.48],
    whl: [0, 1.1, 1, 0.1, 0.3],
    head: [[0, 0.9, 2.55]],
    tail: [],
    pose: 'fly',
    two: false,
  },
};
const CRH = { heli: { a: 5, vmax: 60, st: 0.5, grip: 5, mass: 1.6, K: 0, C: 0, rl: 0, pt: 0, br: 5, eng: 'heli' } };
function newCraft(type, x, y, z, yaw, o = {}) {
  const v = Object.assign(
    {
      id: _vid++,
      type,
      S: CRS[type],
      H: CRH[type],
      x,
      z,
      y,
      y0: y,
      yaw,
      vx: 0,
      vz: 0,
      v: 0,
      w: 0,
      ux: 0,
      uy: 0,
      uz: 0,
      steer: 0,
      spin: 0,
      pitch: 0,
      roll: 0,
      pv: 0,
      rv: 0,
      vy: 0,
      pitch0: 0,
      brake: 0,
      lights: 0,
      turn: 0,
      sign: 0,
      paint: WHITE,
      driver: null,
      ai: 'craft',
      hp: 100,
      off: 0,
      stuck: 0,
      honk: 0,
      smoke: 0,
      keep: true,
      soot: 0,
      lv: 0,
      home: [x, y, z, yaw],
    },
    o,
  );
  CRAFTS.push(v);
  return v;
}
const dropCraft = v => {
  let i = CRAFTS.indexOf(v);
  if (i >= 0) CRAFTS.splice(i, 1);
  i = VEHS.indexOf(v);
  if (i >= 0) VEHS.splice(i, 1);
};
function newHeli(kind, x, y, z, yaw = 0) {
  const up = y > under(x, y, z) + 1.5,
    v = newCraft('heli', x, y, z, yaw, {
      kind,
      lv: kind === 'police' ? 0 : 1,
      rpm: up ? 1 : 0,
      eng: up,
      down: !up,
      ra: 0,
      ta: 0,
      bl: 0,
      land: 0,
      aimX: x,
      aimZ: z,
      lightOn: false,
      name: kind === 'police' ? 'Police Helicopter' : 'Helicopter',
    });
  if (kind === 'police') {
    v.S = Object.assign({}, v.S, { name: 'Police Helicopter' });
  }
  return v;
}
/* the general vehicle code must leave them alone */
{
  const vd = vrDraw;
  vrDraw = function (v) {
    if (v.S.craft) return;
    vd(v);
  };
  const bm = bodyMotion;
  bodyMotion = function (v, ax, ay, dt) {
    if (v.S.craft) return;
    bm(v, ax, ay, dt);
  };
  const st = settle;
  settle = function (v, dt) {
    return v.S.craft ? v.y0 : st(v, dt);
  };
  const hs = hitSolids;
  hitSolids = function (v) {
    return v.S.craft ? 0 : hs(v);
  };
  const da = dynAI;
  dynAI = function (v, dt) {
    if (v.S.craft) {
      v.vx = v.vz = 0;
      v.ai = 'craft';
      return;
    }
    da(v, dt);
  };
}

/* the bodywork file only knows road vehicles */ HOOK.load.push(() => {
  if (typeof vehicleWear === 'function') {
    const w = vehicleWear;
    vehicleWear = function (v, dt) {
      if (!v.S.craft) w(v, dt);
    };
  }
  if (typeof hurtVehicle === 'function') {
    const h = hurtVehicle;
    hurtVehicle = function (v, ...a) {
      if (!v.S.craft) h(v, ...a);
    };
  }
});

/* ---------- the helicopter ---------- */
const HF = {
  tilt: 0.42,
  bank: 0.46,
  climb: 10.5,
  sink: 8.5,
  yaw: 1.3,
  top: 430,
  hull: [
    [0, 1.1, 2.62],
    [0.8, 1.25, 0.5],
    [-0.8, 1.25, 0.5],
    [0, 2.55, -0.2],
    [0, 1.7, -3.6],
    [0, 1.65, -6.5],
    [0, 2.7, -6.3],
    [0.55, 1.0, 1.9],
    [-0.55, 1.0, 1.9],
    [1.06, 0.2, 1.9],
    [-1.06, 0.2, 1.9],
    [1.06, 0.2, -1.4],
    [-1.06, 0.2, -1.4],
  ],
};
const _hp = [0, 0, 0],
  _hu = { p: 0, b: 0, t: 0, l: 0 };
/* a point of the airframe in the world */
function hullPoint(v, p, o = _hp) {
  const sp = Math.sin(v.pitch),
    cp = Math.cos(v.pitch),
    sr = Math.sin(v.roll),
    cr = Math.cos(v.roll),
    sy = Math.sin(v.yaw),
    cy = Math.cos(v.yaw),
    x1 = p[0] * cr - p[1] * sr,
    y1 = p[0] * sr + p[1] * cr,
    y2 = y1 * cp - p[2] * sp,
    z2 = y1 * sp + p[2] * cp;
  o[0] = v.x + x1 * cy + z2 * sy;
  o[1] = v.y + y2;
  o[2] = v.z - x1 * sy + z2 * cy;
  return o;
}
function heliStep(v, u, dt) {
  const ok = v.hp > 0 && !v.wrecked,
    t = GU.uTime.value;
  v.rpm = clamp(v.rpm + (v.eng && ok ? dt / 3 : -dt / (ok ? 8 : 6)), 0, 1);
  const om = v.rpm * 41 * dt;
  v.ra = (v.ra + om) % TAU;
  v.ta = (v.ta + om * 5.3) % TAU;
  if (v.down && !(u.l > 0.05 && v.rpm > 0.86)) {
    v.ux = v.uy = v.uz = 0;
    v.wy = 0;
    v.pitch = damp(v.pitch, 0, 6, dt);
    v.roll = damp(v.roll, 0, 6, dt);
    v.pv = v.rv = 0;
    if (v.rpm > 0.3) {
      v.pitch += Math.sin(t * 31) * 0.0006 * v.rpm;
      v.roll += Math.sin(t * 27) * 0.0008 * v.rpm;
    }
    v.y0 = v.y;
    v.v = 0;
    return 0;
  }
  v.down = false;
  const sy = Math.sin(v.yaw),
    cy = Math.cos(v.yaw),
    g = under(v.x, v.y, v.z),
    h = Math.max(0, v.y - g),
    pw = smooth(0.62, 0.9, v.rpm),
    rain = GU.uRain.value;
  let f = v.ux * sy + v.uz * cy,
    l = v.ux * cy - v.uz * sy;
  const sp = hyp(f, l);
  /* stick centred: the nose comes up by itself and she stops and hangs there */ let tp =
      Math.abs(u.p) > 0.05 ? u.p * HF.tilt * (1 - 0.34 * sat((f * Math.sign(u.p)) / 60)) : clamp(-f * 0.036, -0.25, 0.25),
    tr = Math.abs(u.b) > 0.05 ? u.b * HF.bank : clamp(l * 0.045, -0.25, 0.25);
  tr -= u.t * 0.3 * sat(f / 26);
  if (h < 1.2) {
    tp *= 0.5;
    tr *= 0.4;
  }
  const gu = Math.sin(t * 0.9 + v.id) * 0.6 + Math.sin(t * 2.3 + v.id * 2) * 0.4,
    gw = Math.sin(t * 1.3 + v.id * 3) * 0.6 + Math.sin(t * 3.1) * 0.4,
    wd = 0.25 + rain * 1.5;
  tp += gu * 0.007 * (1 + rain * 4);
  tr += gw * 0.008 * (1 + rain * 4);
  v.pv += ((tp - v.pitch) * 15 - v.pv * 5.8) * dt;
  v.rv += ((tr - v.roll) * 15 - v.rv * 5.8) * dt;
  v.pitch += v.pv * dt;
  v.roll += v.rv * dt;
  const sr = Math.sin(v.roll),
    cr = Math.cos(v.roll),
    sn = Math.sin(v.pitch),
    G = 19 * pw;
  f += (cr * sn * G - f * 0.01 - f * Math.abs(f) * 0.00118) * dt;
  l += (-sr * G - l * 0.06 - l * Math.abs(l) * 0.005) * dt;
  f += gu * wd * 0.25 * dt;
  l += gw * wd * 0.3 * dt;
  /* at speed she flies where the nose points */ const k = 1 - Math.exp(-0.95 * sat(Math.abs(f) / 18) * dt),
    l0 = l;
  l -= l * k;
  f += Math.sign(f) * Math.abs(l0 * k) * 0.35;
  const turn =
    u.t * HF.yaw * (1 - 0.42 * sat(f / 55)) - ((9.8 * Math.tan(v.roll)) / Math.max(Math.abs(f), 15)) * sat((Math.abs(f) - 3) / 14) * 0.85;
  v.wy = damp(v.wy || 0, ok ? turn : 5.2, ok ? 3.4 : 0.8, dt);
  v.yaw += v.wy * dt;
  const s2 = Math.sin(v.yaw),
    c2 = Math.cos(v.yaw);
  {
    /* keep the world's velocity while she turns under it, let some follow */ const wx = sy * f + cy * l,
      wz = cy * f - sy * l;
    v.ux = wx;
    v.uz = wz;
    f = wx * s2 + wz * c2;
    l = wx * c2 - wz * s2;
  }
  let ty = u.l > 0 ? HF.climb * u.l * sat((HF.top - v.y) / 40) : u.l * HF.sink;
  if (ty < 0) ty = Math.max(ty, -(1.1 + h * 0.85));
  /* the cushion of air near the ground */ if (h < 4 && ty <= 0) ty += (1 - h / 4) * 0.5 * sat(-ty);
  if (!ok) v.uy = Math.max(-26, v.uy - 8.5 * dt);
  else v.uy = damp(v.uy, ty * pw - (1 - pw) * 14, u.l < 0 && h < 9 ? 4.4 : u.l ? 2.0 : 2.6, dt);
  boundPull(v, dt);
  v.x += v.ux * dt;
  v.z += v.uz * dt;
  v.y += v.uy * dt;
  v.v = f;
  return heliTouch(v, dt);
}
/* what she runs into: walls, wires, water, the ground */
function heliTouch(v, dt) {
  let imp = 0,
    wet = false;
  v.hitT = Math.max(0, (v.hitT || 0) - dt);
  const bang = (n, d, x, y, z, rotor) => {
    v.x += _ah.x * d;
    v.y += _ah.y * d;
    v.z += _ah.z * d;
    const vn = v.ux * _ah.x + v.uy * _ah.y + v.uz * _ah.z;
    if (vn < 0) {
      v.ux -= 1.35 * vn * _ah.x;
      v.uy -= 1.35 * vn * _ah.y;
      v.uz -= 1.35 * vn * _ah.z;
    }
    const p = Math.max(0, -vn);
    if (v.hitT <= 0) {
      const dm = rotor ? 7 + p * 2.4 : p > 1.2 ? p * p * 0.34 + 1 : 0;
      if (dm > 0.5) {
        v.hp = Math.max(0, v.hp - dm * tune.crash_damage);
        v.hitT = 0.28;
        v.wy = (v.wy || 0) + (rng() - 0.5) * Math.min(3, p * 0.5 + (rotor ? 1 : 0));
        v.rv += (rng() - 0.5) * Math.min(2.4, p * 0.25);
        v.pv += (rng() - 0.5) * Math.min(1.6, p * 0.2);
        burst('spark', x, y, z, rotor ? 16 : Math.min(20, (4 + p * 2) | 0));
        if (rotor) {
          SND.clank(1);
          SND.crash(0.45);
        } else SND.crash(sat(p / 14));
        if (p > 4) burst('smoke', x, y, z, 5);
      }
    }
    imp = Math.max(imp, p + (rotor ? 3 : 0));
  };
  for (let i = 0; i < HF.hull.length; i++) {
    const q = hullPoint(v, HF.hull[i]);
    if (airHit(q[0], q[1], q[2]) && _ah.d < 3) bang(0, Math.min(_ah.d, 0.6), q[0], q[1], q[2], false);
  }
  if (v.rpm > 0.25 && !v.down)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + v.ra * 0.13,
        q = hullPoint(v, [Math.sin(a) * 4.85, 3.08, Math.cos(a) * 4.85]);
      if (airHit(q[0], q[1], q[2])) {
        const w = _ah.wire;
        _ah.wire = 0;
        bang(0, Math.min(_ah.d, 0.45), q[0], q[1], q[2], true);
        if (w) v.hp = Math.max(0, v.hp - 14);
        break;
      }
    }
  /* skids */ let g = -99,
    lo = 99;
  for (const [a, b] of [
    [1.06, 1.7],
    [-1.06, 1.7],
    [1.06, -1.3],
    [-1.06, -1.3],
    [0, 0],
  ]) {
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      G = groundAt(v.x + a * c + b * s, v.z - a * s + b * c, v.y + 0.5);
    if (G > g) g = G;
    if (G < lo) lo = G;
  }
  if (g < -1) {
    const w = seaY(v.x, v.z);
    if (v.y < w + 0.1) {
      wet = true;
      if (!v.sunk) {
        v.sunk = 1;
        v.hp = 0;
        v.blown = v.noEnter = true;
        SND.splash(1.6);
        for (let i = 0; i < 4; i++) burst('splash', v.x + (rng() - 0.5) * 5, w, v.z + (rng() - 0.5) * 5, 24);
        shake(1);
      }
      v.uy = damp(v.uy, -1.1, 3, dt);
      v.ux *= Math.exp(-2.5 * dt);
      v.uz *= Math.exp(-2.5 * dt);
      v.rpm = Math.max(0, v.rpm - dt);
      v.roll = damp(v.roll, 1.2, 0.5, dt);
      if (v.y < -9) v.gone = 1;
    }
  } else if (v.y <= g) {
    const vs = -v.uy,
      hs = hyp(v.ux, v.uz);
    v.y = g;
    if (vs > 4.3) {
      const dm = Math.pow(vs - 3.4, 2) * 1.7;
      v.hp = Math.max(0, v.hp - dm * tune.crash_damage);
      imp = Math.max(imp, vs * 1.3);
      SND.crash(sat(vs / 12));
      burst('spark', v.x, g + 0.1, v.z, 14);
    } else if (vs > 0.8) {
      SND.thud(0.35 + vs * 0.12);
      imp = Math.max(imp, vs * 0.5);
    }
    if (hs > 6 && v.hitT <= 0) {
      v.hp = Math.max(0, v.hp - (hs - 4) * 0.8);
      v.hitT = 0.25;
      SND.clank(0.7);
      burst('spark', v.x, g + 0.06, v.z, 10);
      imp = Math.max(imp, hs * 0.5);
    }
    v.uy = 0;
    const fr = Math.exp(-5 * dt);
    v.ux *= fr;
    v.uz *= fr;
    v.wy *= fr;
    if ((hs < 1.4 && Math.abs(v.pitch) < 0.3 && Math.abs(v.roll) < 0.3) || (v.hp <= 0 && hs < 3)) {
      v.down = true;
      v.ux = v.uz = 0;
    }
  }
  v.y0 = v.y;
  v.ground = Math.max(g, g < -1 ? seaY(v.x, v.z) : g);
  v.gy = g;
  if (v.hp <= 0 && !v.fail) heliFail(v);
  if (v.fail && !wet && !v.blown && (v.y <= g + 0.05 || (imp > 5 && v.failT > 0.6))) {
    blowUp(v);
  }
  if (v.fail) {
    v.failT = (v.failT || 0) + dt;
    if ((v.smT = (v.smT || 0) - dt) < 0) {
      v.smT = 0.05;
      const q = hullPoint(v, [0, 2.4, -0.8]);
      burst('smoke', q[0], q[1], q[2], 1, v.ux * 0.4, v.uz * 0.4);
      if (rng() < 0.5) flame(q[0], q[1], q[2], 0.8);
    }
  } else if (v.hp < 45 && v.rpm > 0.3 && (v.smT = (v.smT || 0) - dt) < 0) {
    v.smT = lerp(0.05, 0.22, v.hp / 45);
    const q = hullPoint(v, [0, 2.45, -1]);
    burst('smoke', q[0], q[1], q[2], 1, v.ux * 0.5, v.uz * 0.5);
  }
  return imp;
}
function heliFail(v) {
  v.fail = 1;
  v.failT = 0;
  v.eng = false;
  if (v === PL.on) {
    UI.toast(v.sunk ? 'Swim for it!  {enter}' : 'Tail rotor gone. Jump!  {enter} then {jump}');
  }
}
/* fire balls and burning bits */
{
  const bu = blowUp;
  blowUp = function (v) {
    bu(v);
    if (v.S.craft) craftBlast(v);
  };
}
const flame = (x, y, z, s, vx = 0, vy = 1.4, vz = 0) => {
  if (FX.P.length < 520)
    FX.P.push({
      x: x + (fxr() - 0.5) * s,
      y,
      z: z + (fxr() - 0.5) * s,
      vx: vx + (fxr() - 0.5) * 1.6,
      vy: vy + fxr() * 2,
      vz: vz + (fxr() - 0.5) * 1.6,
      t: 0,
      life: 0.35 + fxr() * 0.5,
      sz: s * (0.6 + fxr() * 0.5),
      gr: 0,
      a: 1,
      g: -2,
      sp: 1,
      col: [2.6, 0.85 + fxr() * 0.5, 0.16],
    });
};
function craftBlast(v) {
  v.soot = 1;
  v.lights = 0;
  v.lightOn = false;
  for (let i = 0; i < 46; i++) {
    const a = fxr() * TAU,
      e = fxr();
    flame(
      v.x + Math.sin(a) * 1.5,
      v.y + 0.8 + e * 2,
      v.z + Math.cos(a) * 1.5,
      1.5 + fxr() * 1.6,
      Math.sin(a) * 5 * e,
      3 + 6 * fxr(),
      Math.cos(a) * 5 * e,
    );
  }
  for (let i = 0; i < 14; i++) {
    const a = fxr() * TAU,
      q = 6 + fxr() * 9;
    if (FX.P.length < 540)
      FX.P.push({
        x: v.x,
        y: v.y + 1.4,
        z: v.z,
        vx: Math.sin(a) * q,
        vy: 5 + fxr() * 8,
        vz: Math.cos(a) * q,
        t: 0,
        life: 1.4 + fxr(),
        sz: 0.22,
        gr: 0,
        a: 1,
        g: 13,
        sp: 1,
        col: [2.8, 1.2, 0.3],
      });
  }
  v.burnT = 14;
}

/* ---------- flying it yourself ---------- */
const flying = () => (PL.on && PL.on.S.craft === 'air' ? PL.on : null);
function heliInput(o) {
  const k = c => (KEY[c] ? 1 : 0);
  o.p = Math.max(k('KeyW'), k('ArrowUp')) - Math.max(k('KeyS'), k('ArrowDown'));
  o.t = Math.max(k('KeyA'), k('ArrowLeft')) - Math.max(k('KeyD'), k('ArrowRight'));
  o.b = k('KeyE') - k('KeyQ');
  o.l = k('Space') - Math.max(k('ShiftLeft'), k('ShiftRight'), k('ControlLeft'));
  if (PAD.on && PAD.gp) {
    const b = PAD.b;
    if (PAD.lx || PAD.ly) {
      o.p = -PAD.ly;
      o.b = PAD.lx;
    }
    if (b[4] > 0.3 || b[5] > 0.3) o.t = (b[4] > 0.3 ? 1 : 0) - (b[5] > 0.3 ? 1 : 0);
    if (b[6] > 0.05 || b[7] > 0.05) o.l = b[7] - b[6];
  }
  if (GAME.lock > 0) o.p = o.t = o.b = o.l = 0;
  return o;
}
function playerFly(v, dt) {
  IN.horn = false;
  heliInput(_hu);
  if (v.hp <= 0) _hu.l = _hu.p = _hu.b = _hu.t = 0;
  if (_hu.l > 0) v.eng = v.hp > 0;
  const n = Math.max(1, Math.ceil(dt / 0.017));
  let imp = 0;
  for (let i = 0; i < n; i++) {
    imp = Math.max(imp, heliStep(v, _hu, dt / n));
    if (v !== PL.on) return;
  }
  v.vx = v.ux;
  v.vz = v.uz;
  v.lights = 1;
  if (imp > 1.4) {
    shake(sat(imp / 11));
    if (imp > 7) hurtPlayer((imp - 6) * 2, 0, 0, false);
    GAME.onCrash && GAME.onCrash(imp);
  }
  if (v !== PL.on) return;
  /* people under the skids */ if (v.y < v.ground + 1.6) {
    const sp = hyp(v.ux, v.uz);
    for (const p of PEDS) {
      if (p.st === 'down' || (p.hold && !p.foe)) continue;
      const [lx, lz] = inFrame(v, p.x, p.z);
      if (Math.abs(lx) > 1.4 || lz > 2.9 || lz < -2.2 || Math.abs(p.y - v.y) > 1.8) continue;
      if (sp > 3 || v.uy < -1.5) {
        const l = sp || 1;
        hitPed(p, 40, v.ux / l, v.uz / l, Math.min(7, sp), 'player');
      } else {
        p.x += Math.sign(lx || 1) * Math.cos(v.yaw) * 0.1;
        p.z -= Math.sign(lx || 1) * Math.sin(v.yaw) * 0.1;
      }
    }
  }
  PL.x = v.x;
  PL.y = v.y;
  PL.z = v.z;
  PL.yaw = v.yaw;
  PL.sp = 0;
  PL.st = Math.min(100, PL.st + dt * 14);
  PL.hurt = Math.max(0, PL.hurt - dt * 1.6);
  if (v.sunk && v.y < SEA_Y - 1.1) {
    exitVehicle(true);
  }
}
{
  const pd = playerDrive;
  playerDrive = function (dt) {
    const v = PL.on;
    if (!v.S.craft) return pd(dt);
    v.S.craft === 'air' ? playerFly(v, dt) : playerSail(v, dt);
  };
}
/* autopilot: leans, turns and climbs like a pilot would, and stays above the roofs */
function flyTo(h, x, y, z, yaw, dt) {
  h.auto = GAME.t;
  h.eng = h.hp > 0;
  const dx = x - h.x,
    dz = z - h.z,
    d = hyp(dx, dz),
    sp = Math.min(h.topSpeed || 42, d * 0.42 + 1),
    sy = Math.sin(h.yaw),
    cy = Math.cos(h.yaw),
    wx = d > 0.5 ? (dx / d) * sp : 0,
    wz = d > 0.5 ? (dz / d) * sp : 0;
  let ex = wx - h.ux,
    ez = wz - h.uz;
  /* look ahead for anything tall, along the way she moves and the way she wants to go; no faster than she can climb over it */ if (
    (h.lookT = (h.lookT || 0) - dt) < 0
  ) {
    h.lookT = 0.2;
    const v = hyp(h.ux, h.uz);
    let top = under(h.x, 400, h.z),
      lim = 99;
    for (const [ax, az, on] of [
      [v > 1 ? h.ux / v : 0, v > 1 ? h.uz / v : 0, v > 1],
      [d > 1 ? dx / d : 0, d > 1 ? dz / d : 0, d > 1],
    ])
      if (on)
        for (let r = 7; r < Math.min(v * 3 + 24, 140); r += 7)
          for (const q of [-6, 0, 6]) {
            const T = under(h.x + ax * r - az * q, 400, h.z + az * r + ax * q);
            if (T > top) top = T;
            if (T + 6 > h.y) lim = Math.min(lim, Math.max(0, r - 13) / ((T + 7 - h.y) / 8 + 0.3));
          }
    h.safe = top + 9;
    h.lim = lim;
  }
  if (sp > h.lim) {
    const k = Math.max(0.5, h.lim) / sp;
    ex -= wx * (1 - k);
    ez -= wz * (1 - k);
  }
  const ty = Math.max(y, h.landing ? y : h.safe),
    want = yaw === undefined || yaw === null ? (d > 9 ? Math.atan2(dx, dz) : h.yaw) : yaw,
    da = wrapA(want - h.yaw);
  const f = ex * sy + ez * cy,
    l = ex * cy - ez * sy;
  _hu.p = clamp(f * 0.16, -1, 1);
  _hu.b = clamp(-l * 0.14, -1, 1);
  if (Math.abs(_hu.p) < 0.06) _hu.p = 0.06 * Math.sign(_hu.p || 1);
  if (Math.abs(_hu.b) < 0.06) _hu.b = 0.06 * Math.sign(_hu.b || 1);
  _hu.t = clamp(da * 1.5, -1, 1);
  _hu.l = clamp((ty - h.y) * 0.16 - h.uy * 0.06, -1, 1);
  if (h.down && ty > h.y + 1) _hu.l = 1;
  heliStep(h, _hu, dt);
  h.vx = h.vz = 0;
  h.lights = 1;
  return d;
}

/* ---------- getting in and out, also on roofs and in mid-air ---------- */
{
  const en = enterVehicle;
  enterVehicle = function (v) {
    if (!v.S.craft) return en(v);
    if (PL.item && !IT[PL.item].w && typeof letGo === 'function') letGo();
    if (v.driver && v.crewOut) v.crewOut(v);
    v.ai = 'player';
    v.driver = HERO.shirt;
    v.lights = 1;
    v.vx = v.vz = 0;
    v.auto = 0;
    PL.on = v;
    PL.sea = 0;
    PL.chute = null;
    loopEv('act');
    PL.act = null;
    PL.block = false;
    CAM.base = v.yaw;
    CAM.off = 0;
    CAM.pitch = -0.2;
    MOUSE.t = 0;
    SND.door();
    SND.engine(null);
    UI.vehicle(v);
    if (v.S.craft === 'air') {
      v.eng = true;
      if (v.kind === 'police' && !v.taken) {
        v.taken = 1;
        addHeat(1.6);
      }
      UI.hint(
        PAD.on
          ? '{lift} up   {sink} down   {pitch} lean and bank   {turnL}{turnR} turn   {enter} get out'
          : '{lift} up   {sink} down   {pitch} lean   {turnL}{turnR} turn   {bankL}{bankR} bank   {enter} get out',
      );
    } else UI.hint('{gas} throttle   {brake} back   {steer} steer   {enter} get off');
    GAME.onEnter && GAME.onEnter(v);
  };
  const ex = exitVehicle;
  exitVehicle = function (force) {
    const v = PL.on;
    if (!v || !v.S.craft) {
      ex(force);
      if (!PL.on) syncPerson();
      /* a blast that kills makes a ragdoll of the figure before the next step has moved it here */ return;
    }
    if (v.S.craft === 'sea') {
      leaveBoat(v, force);
      if (!PL.on) syncPerson();
      return;
    }
    const h = v.y - (v.ground ?? under(v.x, v.y, v.z)),
      c = Math.cos(v.yaw),
      s = Math.sin(v.yaw);
    if (!force && !v.down && h > 0.7) {
      if (!(GAME.t - (v.askT ?? -9) < 2.2)) {
        v.askT = GAME.t;
        UI.toast(h > 14 ? 'Press {enter} again to jump. {jump} opens the parachute' : 'Set her down first, or press {enter} again to jump');
        return;
      }
    }
    let done = false;
    if (v.down || h < 1.6)
      for (const [ox, oz] of [
        [-1.75, 0.5],
        [1.75, 0.5],
        [-1.75, -0.6],
        [1.75, -0.6],
        [0, 3.4],
      ]) {
        const x = v.x + ox * c + oz * s,
          z = v.z - ox * s + oz * c,
          g = groundAt(x, z, v.y + 0.5);
        if (Math.abs(g - v.y) > 1.1 || airHit(x, g + 0.9, z) || (v.y < 3 && distSolid(x, z, 0.3))) continue;
        PL.x = x;
        PL.z = z;
        PL.y = g;
        done = true;
        break;
      }
    if (!done) {
      PL.x = v.x - 1.7 * c;
      PL.z = v.z + 1.7 * s;
      PL.y = v.y + 0.4;
    }
    PL.yaw = v.yaw + (done ? PI / 2 : 0);
    PL.vx = done ? 0 : v.ux;
    PL.vz = done ? 0 : v.uz;
    PL.vy = done ? 0 : v.uy * 0.5;
    PL.air = !done;
    PL.on = null;
    v.ai = 'craft';
    v.driver = null;
    v.vx = v.vz = 0;
    v.eng = false;
    v.lights = v.down ? 0.0 : 1;
    v.land = 0;
    CAM.yaw = CAM.base + CAM.off;
    CAM.snap = false;
    PL.person.st = 'idle';
    PL.act = null;
    if (v.sunk || (!done && under(PL.x, PL.y, PL.z) < SEA_Y + 1 && PL.y < SEA_Y + 1)) {
      PL.sea = 0.5;
      PL.y = Math.min(PL.y, SEA_Y);
      PL.air = false;
    }
    SND.door();
    UI.vehicle(null);
    syncPerson();
    GAME.onExit && GAME.onExit(v);
  };
}

/* ---------- on foot high up: parapets, hard landings, the parachute ---------- */
const CHUTE = { open: 12, bag: true };
{
  const pf = playerFoot;
  playerFoot = function (dt) {
    if (PL.sea > 0) return swimStep(dt);
    if (PL.chute) return chuteStep(dt);
    const v0 = PL.vy,
      a0 = PL.air,
      x0 = PL.x,
      z0 = PL.z,
      y0 = PL.y;
    if (PL.vy < -52) PL.vy = -52;
    const low = lowGround();
    if (low) {
      LOWK = 3;
      PL.y += 3;
      try {
        pf(dt);
      } finally {
        LOWK = 0;
        PL.y -= 3;
        syncPerson();
      }
      lowStep(x0, z0, dt);
    } else pf(dt);
    if (PL.dead || PL.sea > 0) {
      if (PL.sea > 0 && v0 < -24) hurtPlayer((-v0 - 22) * 2.2, 0, 0, false);
      PL.fallY = undefined;
      return;
    }
    if (PL.y > 3.4 && PL.on === null) roofStep(x0, z0);
    if (PL.air) {
      PL.fallY = Math.max(PL.fallY ?? PL.y, PL.y);
      if (PL.vy < -9 && PL.person.st === 'jump') PL.person.st = 'fall';
    } else {
      if (a0 && v0 < -12.5) {
        /* about four metres and up */ const d = (-v0 - 11) * 6.2;
        SND.thud(1.3);
        shake(sat(d / 60));
        const l = Math.max(0.1, PL.sp);
        hurtPlayer(d, (PL.vx / l) * 3, (PL.vz / l) * 3, d > 14);
      }
      PL.fallY = undefined;
    }
  };
}
/* standing on (or dropping towards) something between the quay and the water */
function lowGround() {
  if (PL.on || PL.y > 2.2) return false;
  const g = groundAt(PL.x, PL.z, PL.y + 0.3);
  return g > SOLIDG && g < -0.85;
}
function lowStep(x0, z0, dt) {
  const g = groundAt(PL.x, PL.z, PL.y + 0.4),
    w = seaY(PL.x, PL.z),
    d = w - PL.y;
  if (g < SOLIDG) return;
  /* wading is slow, and past the chest you swim */ if (d > 0.08) {
    const k = 1 - 0.58 * sat(d / 1.05);
    PL.x = x0 + (PL.x - x0) * k;
    PL.z = z0 + (PL.z - z0) * k;
    if (PL.sp > 0.8 && (PL.wadeT = (PL.wadeT || 0) - dt * PL.sp) < 0) {
      PL.wadeT = 0.9;
      burst('spray', PL.x, w, PL.z, (4 + d * 5) | 0, PL.vx * 0.35, PL.vz * 0.35);
      if (SND.wade) SND.wade(sat(d + 0.3));
    }
    if (d > 1.12 && !PL.air) {
      PL.sea = 0.01;
      PL.air = false;
      PL.vy = 0;
      return;
    }
  }
  for (const v of CRAFTS) {
    /* a hull alongside is solid */ if (v.S.craft !== 'sea' || PL.y > v.y + 0.75) continue;
    const [lx, lz] = inFrame(v, PL.x, PL.z),
      a = v.S.hw + 0.25 - Math.abs(lx),
      b = v.S.hl + 0.25 - Math.abs(lz);
    if (a <= 0 || b <= 0) continue;
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      q = a < b ? [Math.sign(lx) * a, 0] : [0, Math.sign(lz) * b];
    PL.x += q[0] * c + q[1] * s;
    PL.z += -q[0] * s + q[1] * c;
  }
  syncPerson();
}
/* walls round a roof, sheds on top of it */
function roofStep(x0, z0) {
  const f = PL.y + 0.45,
    l = ROOF.g.at(PL.x, PL.z);
  if (!l) return;
  for (const id of l)
    for (const q of roofBoxes(id)) {
      if (q[7] < f || q[6] > PL.y + 1.6) continue;
      const dx = PL.x - q[0],
        dz = PL.z - q[1],
        u = dx * q[2] - dz * q[3],
        v = dx * q[3] + dz * q[2],
        a = q[4] + 0.28 - Math.abs(u),
        b = q[5] + 0.28 - Math.abs(v);
      if (a <= 0 || b <= 0) continue;
      if (a < b) {
        const s = (Math.sign(u) || 1) * a;
        PL.x += q[2] * s;
        PL.z -= q[3] * s;
      } else {
        const s = (Math.sign(v) || 1) * b;
        PL.x += q[3] * s;
        PL.z += q[2] * s;
      }
    }
}
function openChute() {
  if (PL.chute || PL.on || !PL.air || PL.sea || PL.dead) return false;
  const h = PL.y - under(PL.x, PL.y, PL.z);
  if (h < 5) return false;
  if ((PL.fallY ?? PL.y) - under(PL.x, PL.y, PL.z) < CHUTE.open) return false;
  PL.chute = { t: 0, yaw: PL.yaw, w: 0, sw: 0, sv: 0, fl: 0, v: Math.max(4, hyp(PL.vx, PL.vz)) };
  if (PL.item && !IT[PL.item].w) letGo();
  SND.whoosh(1.4);
  if (SND.canopy) SND.canopy(1);
  shake(0.5);
  return true;
}
function chuteStep(dt) {
  const c = PL.chute,
    p = PL.person;
  c.t += dt;
  const op = smooth(0, 1.3, c.t),
    tn = -IN.mx,
    fl = IN.my < -0.2 ? 1 : 0,
    dv = IN.my > 0.2 ? 1 : 0;
  c.w = damp(c.w, tn * (1.15 + 0.5 * dv), 2.6, dt);
  c.yaw += c.w * dt;
  c.fl = damp(c.fl, fl, 3, dt);
  const sv = lerp(8.5, 12.5, dv) * (1 - 0.55 * c.fl),
    sink = lerp(5.0, 8.2, dv) * (1 - 0.58 * c.fl) + Math.abs(c.w) * 0.8;
  c.v = damp(c.v, sv, 1.2, dt);
  const s = Math.sin(c.yaw),
    q = Math.cos(c.yaw);
  PL.vx = damp(PL.vx, s * c.v, lerp(0.6, 2.6, op), dt);
  PL.vz = damp(PL.vz, q * c.v, lerp(0.6, 2.6, op), dt);
  PL.vx += GU.uRain.value * 0.9 * dt;
  PL.vz -= GU.uRain.value * 0.7 * dt;
  PL.vy = damp(PL.vy, -sink, lerp(0.8, 2.4, op), dt);
  c.sv += ((-c.w * 0.42 - c.sw) * 9 - c.sv * 2.6) * dt;
  c.sw += c.sv * dt;
  PL.x += PL.vx * dt;
  PL.y += PL.vy * dt;
  PL.z += PL.vz * dt;
  PL.yaw = c.yaw;
  PL.sp = 0;
  PL.air = true;
  PL.st = Math.min(100, PL.st + dt * 10);
  PL.hurt = Math.max(0, PL.hurt - dt * 1.6);
  p.st = 'hang';
  if (airHit(PL.x, PL.y + 1, PL.z) || airHit(PL.x, PL.y + 5.5, PL.z)) {
    if (_ah.y > 0.5) {
    } else {
      PL.x += _ah.x * Math.min(1.2, _ah.d);
      PL.z += _ah.z * Math.min(1.2, _ah.d);
      const vn = PL.vx * _ah.x + PL.vz * _ah.z;
      if (vn < 0) {
        PL.vx -= 1.5 * vn * _ah.x;
        PL.vz -= 1.5 * vn * _ah.z;
        if (vn < -5) {
          hurtPlayer(-vn * 1.2, 0, 0, false);
          SND.thud(1);
        }
      }
      c.yaw = dampA(c.yaw, Math.atan2(_ah.x, _ah.z), 3, dt);
    }
  }
  const g = groundAt(PL.x, PL.z, PL.y + 0.3);
  if (g < -1) {
    if (PL.y < seaY(PL.x, PL.z) - 0.4) {
      dropChute();
      PL.sea = 0.01;
      PL.air = false;
      SND.splash(0.8);
      burst('splash', PL.x, SEA_Y, PL.z, 18);
      return;
    }
  } else if (PL.y <= g) {
    PL.y = g;
    const hard = -PL.vy;
    dropChute();
    PL.air = false;
    PL.vy = 0;
    const k = hard > 7.4 ? 1 : 0;
    if (k) hurtPlayer((hard - 6) * 5, PL.vx, PL.vz, true);
    else {
      p.st = 'idle';
      PL.landT = 0.5;
      SND.step(1);
      SND.thud(0.4);
    }
    if (!k) {
      PL.vx *= 0.5;
      PL.vz *= 0.5;
    }
  }
  syncPerson();
  PL.fallY = undefined;
}
function dropChute() {
  const c = PL.chute;
  if (!c) return;
  PL.chute = null;
  CHUTEFX.drop.push({ x: PL.x, y: PL.y, z: PL.z, yaw: c.yaw, t: 0, vx: PL.vx * 0.4, vz: PL.vz * 0.4 });
  if (SND.canopy) SND.canopy(0);
}
const CHUTEFX = { m: null, drop: [] };
/* ---------- keys ---------- */
HOOK.load.push(() => {
  BIND.lift = ['Space', 7];
  BIND.sink = ['Shift', 6];
  BIND.pitch = ['W S', 'L'];
  BIND.turnL = ['A', 4];
  BIND.turnR = ['D', 5];
  BIND.bankL = ['Q', null];
  BIND.bankR = ['E', null];
  BIND.dive = ['Ctrl', 1];
  BIND.up = ['Space', 2];
  BIND.chute = ['Space', 2];
  CTRL.air = [
    ['Up, down', 'lift', 'sink'],
    ['Lean forward, back', 'pitch'],
    ['Turn', 'turnL', 'turnR'],
    ['Bank', 'bankL', 'bankR'],
    ['Landing light', 'lights'],
    ['Jump out, get out', 'enter'],
    ['Open parachute', 'chute'],
    ['Swim up, dive', 'up', 'dive'],
  ];
});
HOOK.key.push(c => {
  if (flying()) {
    const v = PL.on;
    if (c === 'KeyL') {
      v.land = v.land ? 0 : 1;
      SND.ui(1);
      return true;
    }
    if (c === 'KeyE' || c === 'KeyQ' || c === 'KeyG' || c === 'Space') return true;
    return false;
  }
  if (c === 'Space' && !PL.on && PL.air && !PL.chute && !PL.sea && !PL.dead) return openChute();
  if (PL.chute) {
    if (c === 'KeyF' || c === 'KeyE') {
      const v = PL.vy;
      dropChute();
      PL.vy = v;
      PL.fallY = PL.y;
      PL.person.st = 'jump';
      return true;
    }
    if (c === 'Space' || c === 'KeyQ') return true;
  }
  return false;
});
/* Ctrl is a modifier, so the main keyboard code skips it and every key pressed with it: only in the air and in the water it counts. It must never close the tab */
const ctrlOn = () => GAME.on && !GAME.paused && !UI.mapOpen && (flying() || PL.sea > 0 || (PL.on && PL.on.S.craft === 'sea'));
addEventListener(
  'keydown',
  e => {
    if (!ctrlOn() || e.metaKey || e.altKey) return;
    if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
      KEY.ControlLeft = true;
      e.preventDefault();
    } else if (e.ctrlKey && GAMEKEYS.has(e.code)) {
      e.preventDefault();
      if (!e.repeat) {
        KEY[e.code] = true;
        onKey(e.code);
      }
    }
  },
  true,
);
addEventListener('keyup', e => {
  if (e.code === 'ControlLeft' || e.code === 'ControlRight') KEY.ControlLeft = false;
});
addEventListener('beforeunload', e => {
  if (KEY.ControlLeft && GAME.on && ctrlOn()) {
    e.preventDefault();
    e.returnValue = '';
  }
});

/* ---------- the view from outside, and from the pilot's seat ---------- */
const CC = { h: 0, y: 0, r: 0 };
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    if (PL.on && PL.on.S.craft) return craftCamera(dt);
    if (!PL.on && (PL.chute || PL.sea > 0 || (PL.air && PL.fallY !== undefined && PL.fallY - PL.y > 6))) return looseCamera(dt);
    uc(dt);
  };
}
/* shorten the boom until nothing solid stands between the eye and the craft */
function boomFree(tx, ty, tz, dx, dy, dz, dist, lo) {
  const n = Math.max(6, Math.ceil(dist / 1.4));
  for (let i = 2; i <= n; i++) {
    const q = (dist * i) / n,
      x = tx + dx * q,
      y = ty + dy * q,
      z = tz + dz * q;
    if (airHit(x, y, z) || (y < 8 && solidUp(x, z, 0.3, y))) return Math.max(lo, (dist * (i - 1.4)) / n);
  }
  return dist;
}
function solidUp(x, z, r, y) {
  for (const k of solidsNear(x, z, r))
    if (y < SOLID.h[k] && (SOLID.hw[k] > 0.8 || SOLID.hd[k] > 0.8) && circleSolid(x, z, r, k)) return true;
  return false;
}
function craftCamera(dt) {
  const v = PL.on,
    air = v.S.craft === 'air',
    sens = 0.0022 * (GAME.sens || 1),
    mx = MOUSE.dx * sens,
    my = MOUSE.dy * sens;
  MOUSE.dx = MOUSE.dy = 0;
  MOUSE.t += dt;
  const sp = hyp(v.ux, v.uz),
    f = v.v,
    alt = air ? v.y - (v.ground ?? 0) : 0;
  CAM.off = wrapA(CAM.off - mx);
  CAM.pitch = clamp(CAM.pitch - my, -1.35, 0.75);
  const rest = air ? -0.17 - 0.13 * smooth(12, 120, alt) + clamp(-(v.uy || 0) * 0.012, -0.1, 0.1) : -0.13;
  if (MOUSE.t > 1.5) {
    CAM.off *= Math.exp(-1.9 * dt * sat((Math.abs(f) - 2) / 9));
    CAM.pitch = damp(CAM.pitch, rest, 1.0 * sat((sp + Math.abs(v.uy || 0)) / 6), dt);
  }
  CAM.base = dampA(CAM.base ?? v.yaw, v.yaw, air ? 2.6 : 2.4 + sp * 0.05, dt);
  CAM.yaw = CAM.base + CAM.off + (IN.back ? PI : 0);
  const kick = q => {
    CAM.shake = Math.max(0, CAM.shake - dt * 2.6);
    return CAM.shake * CAM.shake * 0.22 + (air && v.rpm > 0.5 ? 0.0025 : 0);
  };
  if (CAM.mode === 2) {
    /* seat */ const S = air ? [-0.345, 1.72, 0.68] : v.S.eye,
      q = hullPoint(v, S),
      k = kick(),
      t = GU.uTime.value * 40;
    camera.position.set(q[0] + Math.sin(t) * k, q[1] + Math.sin(t * 1.7) * k, q[2]);
    _cE.set(v.pitch * 0.85, v.yaw, v.roll * 0.7, 'YXZ');
    _cQ.setFromEuler(_cE);
    _q2.setFromEuler(_e1.set(-(CAM.pitch - rest) + 0.1, PI + CAM.off + (IN.back ? PI : 0), 0, 'YXZ'));
    /* a camera looks down its own -z */ camera.quaternion.copy(_cQ).multiply(_q2);
    CAM.yaw = v.yaw + CAM.off;
    CAM.p.copy(camera.position);
    CAM.v.set(0, 0, 0);
    CAM.dist = 6;
    if (Math.abs(camera.fov - 66) > 0.1) {
      camera.fov = CAM.fov = 66;
      camera.updateProjectionMatrix();
    }
    return;
  }
  const dist0 =
      (air ? 12.5 + sp * 0.055 + smooth(20, 160, alt) * 3 : v.S.cam + sp * 0.11) * CAM.zoom * tune.camera_distance * [1, 1.45][CAM.mode],
    cp = Math.cos(CAM.pitch),
    sn = Math.sin(CAM.pitch),
    dx = -Math.sin(CAM.yaw) * cp,
    dz = -Math.cos(CAM.yaw) * cp,
    dy = -sn,
    ty = v.y + (air ? 2.3 : v.S.camY),
    L = boomFree(v.x, ty, v.z, dx, dy, dz, dist0, 4.5);
  CAM.dist = L < CAM.dist ? damp(CAM.dist, L, 14, dt) : damp(CAM.dist, L, 2.2, dt);
  const gx = v.x + dx * CAM.dist,
    gz = v.z + dz * CAM.dist;
  let gy = ty + dy * CAM.dist;
  const fl = Math.max(groundAt(gx, gz, Math.min(gy, v.y + 4)), seaY(gx, gz)) + 0.55;
  if (gy < fl) gy = fl;
  if (CAM.snap || hyp(CAM.p.x - gx, CAM.p.z - gz) > 60) {
    CAM.p.set(gx, gy, gz);
    CAM.v.set(0, 0, 0);
    CAM.snap = false;
    CAM.look.set(v.x, ty, v.z);
  }
  const kf = air ? 46 : 60,
    cf = 2 * Math.sqrt(kf),
    n = Math.ceil(dt / 0.008),
    h = dt / n;
  for (let i = 0; i < n; i++) {
    CAM.v.x += ((gx - CAM.p.x) * kf - CAM.v.x * cf) * h;
    CAM.v.y += ((gy - CAM.p.y) * kf - CAM.v.y * cf) * h;
    CAM.v.z += ((gz - CAM.p.z) * kf - CAM.v.z * cf) * h;
    CAM.p.addScaledVector(CAM.v, h);
  }
  /* carried along with the craft, a little behind when she pulls away */ CAM.p.x += v.ux * dt * 0.94;
  CAM.p.y += (v.uy || 0) * dt * 0.85;
  CAM.p.z += v.uz * dt * 0.94;
  const ahead = air ? Math.min(7, sp * 0.1) : Math.min(5, sp * 0.16),
    lx = v.x + Math.sin(v.yaw) * ahead * Math.cos(CAM.off),
    lz = v.z + Math.cos(v.yaw) * ahead * Math.cos(CAM.off);
  CAM.look.x = damp(CAM.look.x, lx, 12, dt) + v.ux * dt * 0.92;
  CAM.look.y = damp(CAM.look.y, ty, 12, dt) + (v.uy || 0) * dt * 0.85;
  CAM.look.z = damp(CAM.look.z, lz, 12, dt) + v.uz * dt * 0.92;
  if (CAM.look.distanceTo(_v1.set(lx, ty, lz)) > 14) CAM.look.set(lx, ty, lz);
  const q = kick(),
    t = GU.uTime.value * 40;
  camera.position.set(CAM.p.x + Math.sin(t * 1.1) * q, CAM.p.y + Math.sin(t * 1.7) * q, CAM.p.z + Math.cos(t * 1.3) * q);
  CC.r = damp(CC.r, clamp(-v.roll * 0.16, -0.09, 0.09), 3, dt);
  camera.up.set(0, 1, 0);
  camera.lookAt(CAM.look.x, CAM.look.y, CAM.look.z);
  if (Math.abs(CC.r) > 0.001) camera.rotateZ(CC.r);
  const fov = (air ? 60 : 57) + (air ? 12 : 13) * sat(sp / (air ? 60 : 24));
  CAM.fov = damp(CAM.fov, fov, 2.4, dt);
  if (Math.abs(camera.fov - CAM.fov) > 0.02) {
    camera.fov = CAM.fov;
    camera.updateProjectionMatrix();
  }
}
/* falling, hanging under the canopy, swimming: free look round the hero */
function looseCamera(dt) {
  const sens = 0.0022 * (GAME.sens || 1),
    sea = PL.sea > 0,
    ch = PL.chute;
  CAM.yaw = wrapA(CAM.yaw - MOUSE.dx * sens);
  CAM.pitch = clamp(CAM.pitch - MOUSE.dy * sens, -1.3, sea && PL.under ? 1.1 : 0.55);
  if (MOUSE.dx || MOUSE.dy) MOUSE.t = 0;
  MOUSE.dx = MOUSE.dy = 0;
  MOUSE.t += dt;
  CAM.base = undefined;
  CAM.off = 0;
  if (ch && MOUSE.t > 1.6) {
    CAM.yaw = dampA(CAM.yaw, ch.yaw, 1.1, dt);
    CAM.pitch = damp(CAM.pitch, -0.42, 0.8, dt);
  }
  const dist0 = (ch ? 8.6 : sea ? 3.7 : 5.2) * CAM.zoom * tune.camera_distance * [1, 1.4, 0.75][CAM.mode],
    cp = Math.cos(CAM.pitch),
    sn = Math.sin(CAM.pitch),
    yaw = CAM.yaw + (IN.back ? PI : 0),
    dx = -Math.sin(yaw) * cp,
    dz = -Math.cos(yaw) * cp,
    dy = -sn,
    tx = PL.x,
    ty = PL.y + (ch ? 2.5 : sea ? (PL.camY ?? 1.5) : 1.3),
    tz = PL.z,
    L = boomFree(tx, ty, tz, dx, dy, dz, dist0, 1.4);
  CAM.dist = L < CAM.dist ? damp(CAM.dist, L, 18, dt) : damp(CAM.dist, L, 3, dt);
  const gx = tx + dx * CAM.dist,
    gz = tz + dz * CAM.dist;
  let gy = ty + dy * CAM.dist;
  const g = groundAt(gx, gz, gy),
    w = seaY(gx, gz);
  /* the lens is either clearly above the water or clearly below it */ if (g < -1) {
    if (sea && PL.under) {
      gy = Math.max(gy, seaBed(gx, gz) + 0.35);
      if (gy > w - 0.3) gy = w - 0.3;
    } else gy = Math.max(gy, w + 0.34, g + 0.3);
  } else if (gy < g + 0.3) gy = g + 0.3;
  if (CAM.snap || hyp(CAM.p.x - gx, CAM.p.z - gz) > 30) {
    CAM.p.set(gx, gy, gz);
    CAM.v.set(0, 0, 0);
    CAM.snap = false;
  }
  const k = sea ? 9 : 16;
  CAM.p.x = damp(CAM.p.x, gx, k, dt) + PL.vx * dt * 0.9;
  CAM.p.z = damp(CAM.p.z, gz, k, dt) + PL.vz * dt * 0.9;
  CAM.p.y = damp(CAM.p.y, gy, sea ? 8 : k, dt) + (sea ? 0 : PL.vy * dt * 0.95);
  if (g < -1 && !(sea && PL.under)) CAM.p.y = Math.max(CAM.p.y, seaY(CAM.p.x, CAM.p.z) + 0.22);
  CAM.look.set(tx, ty, tz);
  CAM.shake = Math.max(0, CAM.shake - dt * 2.6);
  const q = CAM.shake * CAM.shake * 0.22,
    t = GU.uTime.value * 40;
  camera.position.set(CAM.p.x + Math.sin(t * 1.1) * q, CAM.p.y + Math.sin(t * 1.7) * q, CAM.p.z);
  camera.lookAt(tx, ty, tz);
  CAM.fov = damp(CAM.fov, 60 + (sea ? 0 : 14 * sat(-PL.vy / 45)), 3, dt);
  if (Math.abs(camera.fov - CAM.fov) > 0.02) {
    camera.fov = CAM.fov;
    camera.updateProjectionMatrix();
  }
}
/* ---------- seen from the air the city must reach the horizon ---------- */
const HIGH = { a: 0, R: null, t: 0 }; /* a: 0 in the street .. 1 well above the roofs */
{
  const cc = cullCity;
  cullCity = function (x, z, k = 1) {
    cc(x, z, k);
    const a = HIGH.a;
    if (a < 0.02 || k !== 1) return;
    for (const c of CITY.cells) {
      const d = hyp(c.c.x - x, c.c.z - z) - c.r;
      c.m.visible = d < lerp(c.H > 34 ? 3400 : 1650, 5600, a);
      c.m.castShadow = d < 90 + 330 * a;
    }
  };
}
{
  const hs = headStep;
  headStep = function () {
    const v = PL.on,
      cr = v && v.S.craft;
    hs();
    if (cr && headSpot) headSpot.intensity = 0;
    highShadow();
    if (typeof seaStep === 'function') seaStep();
  };
}
/* higher up the sun's shadow box grows and rises with the camera */
function highShadow() {
  const a = HIGH.a,
    sc = sunLight.shadow.camera,
    k = 1 + 3 * a;
  if (sc.zoom !== 1 / k) {
    sc.zoom = 1 / k;
    sc.updateProjectionMatrix();
  }
  if (a > 0.02) {
    const up = Math.round((camera.position.y * 0.55 * a) / 4) * 4;
    sunLight.position.y += up;
    sunLight.target.position.y += up;
    sunLight.updateMatrixWorld();
    sunLight.target.updateMatrixWorld();
  }
}
function highStep(dt) {
  const y = camera.position.y,
    a = smooth(14, 75, y);
  HIGH.a = a;
  HIGH.t -= dt;
  const far = a > 0.02 ? 15000 : 5200;
  if (camera.far !== far) {
    camera.far = far;
    camera.near = a > 0.02 ? 0.22 : 0.12;
    camera.updateProjectionMatrix();
  }
  if (HIGH.t < 0) {
    HIGH.t = 0.5;
    if (!HIGH.R) HIGH.R = [STREAM.near.R.slice(), STREAM.mid.R.slice()];
    const l = Q.level,
      h = PL.y;
    STREAM.near.R[l] = HIGH.R[0][l] * (1 - 0.62 * smooth(45, 120, h));
    STREAM.mid.R[l] = HIGH.R[1][l] * (1 + 0.55 * smooth(20, 70, h));
  }
}
/* the puddle mirror is not worth its price from a hundred metres up */
{
  const rm = renderMirror;
  renderMirror = function () {
    const y = camera.position.y;
    if (y > 135) {
      GU.uReflOn.value = 0;
      return;
    }
    if (reflectRT) GU.uReflOn.value = 1 - smooth(95, 135, y);
    rm();
  };
}
/* ---------- speed and height ---------- */
const FHUD = { el: null };
function hudCraft() {
  if (!FHUD.el) {
    const s = document.createElement('style');
    s.textContent =
      '#alt{right:22px;bottom:128px;text-align:right;opacity:0;transition:opacity .25s;white-space:nowrap}#alt.on{opacity:1}#alt b{font:700 34px/.9 "Khand",sans-serif;color:#fff3d6}#alt small{font:700 17px/1 "Khand",sans-serif;color:#ffd66b;margin-left:4px}#alt i{display:inline-block;width:0;height:0;border:7px solid transparent;margin:0 9px 2px 0;vertical-align:middle}#air{left:50%;bottom:78px;width:210px;transform:translateX(-50%);opacity:0;transition:opacity .3s}#air.on{opacity:1}#air span{font:700 16px/1 "Khand",sans-serif;color:#cfeaf2}#air div{height:8px;background:#0b1a22c0;border-radius:2px;overflow:hidden;margin-top:4px}#air div i{display:block;height:100%;background:#6fd0e8}#keys1 .col.w{grid-column:1/-1;margin-top:10px}#keys1 .col.w>section{display:grid;grid-template-columns:repeat(3,1fr);gap:0 26px}';
    document.head.appendChild(s);
    const h = $('hud'),
      a = document.createElement('div');
    a.id = 'alt';
    a.className = 'sh';
    a.innerHTML = '<i></i><b>0</b><small>m up</small>';
    h.appendChild(a);
    const b = document.createElement('div');
    b.id = 'air';
    b.className = 'sh';
    b.innerHTML = '<span>Breath</span><div><i></i></div>';
    h.appendChild(b);
    FHUD.el = { a, ai: a.firstChild, ab: a.querySelector('b'), b, bi: b.querySelector('i') };
  }
  const E = FHUD.el,
    v = flying(),
    high = v || PL.chute || (!PL.on && PL.air && PL.y > 14),
    h = v ? v.y - (v.ground ?? 0) : PL.y - (FHUD.g ?? 0);
  E.a.classList.toggle('on', !!high);
  if (high) {
    if (!v && (FHUD.t = (FHUD.t || 0) - 1) < 0) {
      FHUD.t = 8;
      FHUD.g = Math.max(SEA_Y, under(PL.x, PL.y, PL.z));
    }
    const k = Math.max(0, Math.round(h));
    if (k !== FHUD.k) {
      FHUD.k = k;
      E.ab.textContent = k;
    }
    const vy = v ? v.uy : PL.vy,
      st = vy > 0.8 ? 1 : vy < -0.8 ? -1 : 0;
    if (st !== FHUD.s) {
      FHUD.s = st;
      E.ai.style.borderBottomColor = st > 0 ? '#5fd37a' : 'transparent';
      E.ai.style.borderTopColor = st < 0 ? (vy < -6 ? '#ff6a4a' : '#ffd23c') : 'transparent';
      E.ai.style.marginBottom = st > 0 ? '9px' : '-5px';
    }
  }
  const br = PL.breath ?? 1,
    on = PL.sea > 0 && br < 0.995;
  E.b.classList.toggle('on', on);
  if (on) {
    E.bi.style.width = br * 100 + '%';
    E.bi.style.background = br < 0.3 ? '#ff6a4a' : '#6fd0e8';
  }
  /* the prompt says what kind of thing it is */ if (UI.at !== FHUD.at) {
    FHUD.at = UI.at;
    if (UI.at && UI.at.startsWith('Drive ')) {
      const n = nearestVehicle(3);
      if (n && n.S.craft) UI.el.atxt.textContent = (n.S.craft === 'air' ? 'Fly ' : 'Take ') + n.S.name;
    }
  }
}
{
  const pc = paintControls;
  paintControls = function () {
    pc();
    const P = $('keys1');
    if (!P || !CTRL.air) return;
    const g = a => a.map(glyph).join(' '),
      w = t => (typeof tr === 'function' ? tr(t) : t),
      e = document.createElement('div');
    e.className = 'col w';
    e.innerHTML =
      '<h3>' +
      w('In the air and in the water') +
      '</h3><section>' +
      CTRL.air
        .map(([t, ...a]) => {
          const k = g(a);
          return k.trim() ? `<div><span>${w(t)}</span><span>${k}</span></div>` : '';
        })
        .join('') +
      '</section>';
    P.appendChild(e);
  };
}

/* ============================================================
   HELIPADS: over the water at Nariman Point, at the Malabar end of the Sea Link, on a tall roof, and the police pad on the grass
   ============================================================ */
const PIER = { x: -339.1, z: 556, yaw: -2.06, pad: 51 };
const inFr = (f, u, v) => {
  const c = Math.cos(f.yaw),
    s = Math.sin(f.yaw);
  return [f.x + u * c + v * s, f.z - u * s + v * c];
};
const PADS = [
  { id: 'pier', name: 'Nariman Point helipad', heli: 'civil', y: 0.95 },
  { id: 'malabar', name: 'Malabar helipad', x: -3246, z: -602, yaw: 0.06, heli: 'civil', y: 0.42 },
  { id: 'roof', name: 'Rooftop helipad', heli: 'civil', roof: [-364, 1233] },
  { id: 'police', name: 'Police helipad', heli: 'police', y: 0.34, green: [-60, -760] },
];
{
  const [x, z] = inFr(PIER, 0, PIER.pad);
  Object.assign(PADS[0], { x, z, yaw: PIER.yaw + PI / 2 });
  /* houses keep off, lamps shine on it */ LMK.pad2 = { x: PADS[1].x, z: PADS[1].z, r: 8 };
  for (const p of [PADS[0], PADS[1]])
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.6;
      EXTRA_LIGHTS.push([p.x + Math.sin(a) * 7, p.z + Math.cos(a) * 7, 0.75, 15, 1]);
    }
  for (let v = 6; v < 40; v += 11) {
    const [a, b] = inFr(PIER, 0, v);
    EXTRA_LIGHTS.push([a, b, 0.9, 13]);
  }
}
/* the circle, the H, the lights and the net. Drawn round the current origin at height y */
function padTop(g, R, y, o = {}) {
  const seg = 40,
    em = o.em || 0;
  g.mat(K.concrete, o.col || 0x5a6468, 0.85);
  g.lathe(
    0,
    0,
    [
      [R, y - (o.t || 0.5)],
      [R, y],
    ],
    seg,
  );
  g.lathe(
    0,
    0,
    [
      [R, y],
      [0.02, y],
    ],
    seg,
  );
  if (o.under) {
    g.mat(K.concrete, 0x9a958a, 0.8);
    g.lathe(
      0,
      0,
      [
        [0.02, y - o.t],
        [R, y - o.t],
      ],
      seg,
    );
  }
  /* expansion joints and rubber marks */ g.mat(K.plain, 0x1a1c1e, 0.9);
  for (const q of [-R * 0.5, 0, R * 0.5]) {
    const w = Math.sqrt(R * R - q * q) - 0.1;
    g.box(-w, y, q - 0.012, w, y + 0.006, q + 0.012, 'd');
    g.box(q - 0.012, y, -w, q + 0.012, y + 0.006, w, 'd');
  }
  for (const [x, z, l] of [
    [1.06, 0.4, 3.2],
    [-1.06, 0.4, 3.2],
    [1.4, -1.6, 2.4],
    [-0.8, -1.8, 2.1],
    [0.4, 1.7, 1.8],
  ])
    g.box(x - 0.05, y + 0.004, z - l / 2, x + 0.05, y + 0.009, z + l / 2, 'd');
  const wh = () => g.mat(K.concrete, 0xf6f4ec, 0.7, 0, em),
    yl = () => g.mat(K.concrete, 0xf2b418, 0.7, 0, em),
    top = (x0, z0, x1, z1) => g.quad([x0, y + 0.013, z1], [x1, y + 0.013, z1], [x1, y + 0.013, z0], [x0, y + 0.013, z0]);
  wh();
  const h = R * 0.3,
    w = R * 0.2,
    b = R * 0.072;
  top(-w - b, -h, -w + b, h);
  top(w - b, -h, w + b, h);
  top(-w + b, -b, w - b, b);
  yl();
  g.lathe(
    0,
    0,
    [
      [R * 0.62, y + 0.012],
      [R * 0.585, y + 0.012],
    ],
    seg,
  );
  wh();
  for (let i = 0; i < 20; i++)
    if (i % 2 === 0)
      g.lathe(
        0,
        0,
        [
          [R - 0.22, y + 0.012],
          [R - 0.62, y + 0.012],
        ],
        3,
        (i / 20) * TAU,
        ((i + 1) / 20) * TAU,
      );
  g.lathe(
    0,
    0,
    [
      [R - 0.02, y + 0.011],
      [R - 0.14, y + 0.011],
    ],
    seg,
  );
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU,
      x = Math.sin(a) * (R - 0.34),
      z = Math.cos(a) * (R - 0.34);
    g.mat(K.metal, 0xd8b020, 0.5);
    g.lathe(
      x,
      z,
      [
        [0.11, y],
        [0.1, y + 0.07],
        [0.075, y + 0.1],
      ],
      10,
    );
    g.mat(K.plain, 0x4dff86, 0.3, 0, 0.75);
    g.dome(x, y + 0.1, z, 0.062, 0.07, 9, 3);
    (o.glow || PADGLOW).push([x, y + 0.17, z, 0.55, 0.1, 1.2, 0.35]);
  }
  if (o.net) {
    /* catch net on bent arms */ g.mat(K.metal, 0x8a9094, 0.5, 0.5);
    const n = 28,
      P = (i, r, h) => {
        const a = (i / n) * TAU;
        return [Math.sin(a) * r, y + h, Math.cos(a) * r];
      };
    for (let i = 0; i < n; i++) {
      g.tube([P(i, R - 0.02, -0.12), P(i, R + 1.35, -0.02)], 0.03, 5);
      g.tube([P(i, R + 1.35, -0.02), P(i + 1, R + 1.35, -0.02)], 0.024, 4);
      for (const r of [0.35, 0.7, 1.02]) g.tube([P(i, R + r, -0.16 + r * 0.06), P(i + 1, R + r, -0.16 + r * 0.06)], 0.007, 3);
      for (const f of [0.25, 0.5, 0.75]) g.tube([P(i + f, R + 0.02, -0.13), P(i + f, R + 1.34, -0.03)], 0.006, 3);
    }
  }
}
const PADGLOW = [],
  SOCKS = [];
function mast(g, x, y, z, h, W) {
  g.mat(K.metal, 0xf2f2ee, 0.5);
  g.cyl(x, y, z, 0.055, y + h, 0.035, 8);
  for (let i = 0; i < 4; i++) {
    g.mat(K.metal, i & 1 ? 0xf2f2ee : 0xc4351d, 0.5);
    g.cyl(x, y + (h * i) / 4, z, 0.06 - i * 0.005, y + (h * (i + 1)) / 4, 0.055 - i * 0.005, 8, false);
  }
  g.mat(K.concrete, 0xb0aa9e, 0.8);
  g.bx(x, y - 0.02, z, 0.6, 0.22, 0.6);
  g.mat(K.plain, 0xff3a22, 0.3, 0, 0.9);
  g.dome(x, y + h + 0.02, z, 0.06, 0.09, 8, 3);
  SOCKS.push(W(x, z).concat(y + h - 0.25));
}
const solidIn = (g, x0, z0, x1, z1, h) => solidLocal(g, x0, z0, x1, z1, h),
  deckIn = (g, x0, z0, x1, z1, ya, yb = ya, o) => {
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2;
    return addDeck(
      g.ox + cx * g.cs + cz * g.sn,
      g.oz - cx * g.sn + cz * g.cs,
      (x1 - x0) / 2,
      (z1 - z0) / 2,
      Math.atan2(g.sn, g.cs),
      ya,
      yb,
      o,
    );
  };
/* rails on both sides of a walk, with posts, a mid rail and a kick board; o.gap leaves an opening on one side */
function railing(g, x, z0, z1, ya, yb = ya, col = 0xe9e6dc) {
  const n = Math.max(1, Math.round(Math.abs(z1 - z0) / 1.5));
  g.mat(K.metal, col, 0.45, 0.1);
  const Y = t => lerp(ya, yb, t);
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      z = lerp(z0, z1, t);
    g.tube(
      [
        [x, Y(t), z],
        [x, Y(t) + 1.04, z],
      ],
      0.024,
      6,
    );
  }
  for (const h of [0.55, 1.04])
    g.tube(
      [
        [x, ya + h, z0],
        [x, yb + h, z1],
      ],
      h > 1 ? 0.028 : 0.018,
      6,
    );
}
function lampPost(g, x, y, z, gl) {
  g.mat(K.metal, 0x22302e, 0.42, 0.35);
  g.lathe(
    x,
    z,
    [
      [0.12, y],
      [0.12, y + 0.12],
      [0.06, y + 0.3],
      [0.045, y + 3.1],
      [0.09, y + 3.16],
      [0.04, y + 3.25],
    ],
    8,
  );
  g.mat(K.plain, 0xffb24a, 0.3, 0, 0.8);
  g.lathe(
    x,
    z,
    [
      [0.05, y + 3.24],
      [0.13, y + 3.36],
      [0.13, y + 3.52],
      [0.05, y + 3.62],
    ],
    8,
  );
  g.mat(K.metal, 0x22302e, 0.42, 0.35);
  g.lathe(
    x,
    z,
    [
      [0.17, y + 3.6],
      [0.1, y + 3.7],
      [0.01, y + 3.78],
    ],
    8,
  );
  PADGLOW.push([...g.W(x, z), y + 3.45, 1.0, 1.4, 0.72, 0.22]);
}
function buildPads() {
  const add = (g, big) => {
      const m = new THREE.Mesh(g.geo(), MAT.kit);
      m.castShadow = m.receiveShadow = true;
      m.userData.far = big;
      scene.add(m);
      SITES.push(m);
    },
    W = g => (x, z) => [g.ox + x * g.cs + z * g.sn, g.oz - x * g.sn + z * g.cs],
    loc = (g, L) => {
      for (const q of L) {
        const [a, b] = W(g)(q[0], q[2]);
        PADGLOW.push([a, b, q[1], q[3], q[4], q[5], q[6]]);
      }
    };
  {
    /* 1. the pier at Nariman Point: over the wall and the tetrapods, out to a round platform on piles */ const g = new GB(30000),
      R = 10.5,
      y = PADS[0].y;
    g.W = null;
    g.at(PIER.x, 0, PIER.z, PIER.yaw);
    g.W = W(g);
    const V0 = -6.4,
      V1 = -1.3,
      V2 = PIER.pad - R + 0.4;
    g.mat(K.wood, 0xc2a079, 0.8);
    for (let v = V0; v < V1 - 0.01; v += 0.17) {
      const h = lerp(CURB, y, (v - V0) / (V1 - V0));
      g.box(-1.35, h - 0.05, v, 1.35, h, v + 0.155);
    }
    g.mat(K.metal, 0x6d7478, 0.5, 0.5);
    for (const s of [-1.3, 1.3])
      g.quad(
        ...(s < 0
          ? [
              [s, CURB - 0.02, V0],
              [s, 0, V1],
              [s, y - 0.05, V1],
              [s, CURB, V0],
            ]
          : [
              [s, 0, V1],
              [s, CURB - 0.02, V0],
              [s, CURB, V0],
              [s, y - 0.05, V1],
            ]),
      );
    deckIn(g, -1.35, V0, 1.35, V1, CURB, y);
    deckIn(g, -1.35, V1, 1.35, V2 + 1, y, y);
    g.mat(K.wood, 0xb8966f, 0.8);
    for (let v = V1; v < V2; v += 0.17) g.box(-1.35, y - 0.05, v, 1.35, y - 0.001 * (Math.round(v / 0.17) & 1), v + 0.155);
    g.mat(K.metal, 0x59656b, 0.5, 0.5);
    for (const s of [-1.2, 1.2]) {
      g.box(s - 0.07, y - 0.42, V1, s + 0.07, y - 0.05, V2);
      for (let v = 1; v < V2 - 2; v += 2)
        g.tube(
          [
            [s, y - 0.4, v],
            [s, y - 1.15, v + 1],
            [s, y - 0.4, v + 2],
          ],
          0.035,
          5,
        );
      g.tube(
        [
          [s, y - 1.15, 2],
          [s, y - 1.15, V2 - 1],
        ],
        0.045,
        6,
      );
    }
    for (let v = 5; v < V2 - 1; v += 8.4)
      for (const s of [-1.05, 1.05]) {
        g.mat(K.concrete, 0xb9b3a6, 0.8);
        g.cyl(s * 1.1, -1.5, v, 0.26, y - 0.42, 0.26, 12, false);
        g.mat(K.mossy, 0xffffff, 0.5);
        g.cyl(s * 1.1, -8, v, 0.27, -1.5, 0.27, 12, false);
      }
    for (const s of [-1.3, 1.3]) {
      railing(g, s, V0, V1, CURB, y);
      if (s < 0) railing(g, s, V1, V2, y);
      else {
        railing(g, s, V1, 24, y);
        railing(g, s, 25.7, V2, y);
      }
    }
    solidIn(g, -1.42, V0, -1.24, V2, y + 1.05);
    solidIn(g, 1.24, V0, 1.42, 24, y + 1.05);
    solidIn(g, 1.24, 25.7, 1.42, V2, y + 1.05);
    for (const v of [2, 13, 24, 35]) lampPost(g, -1.55, y - 0.3, v);
    landingStage(g, 1.35, 24, y);
    /* a board with the painted H so people know what it is */ g.mat(K.metal, 0x1d4f8c, 0.45);
    g.box(1.55, 1.6, V0 - 0.1, 2.75, 2.8, V0 - 0.04);
    g.mat(K.metal, 0x9aa2a6, 0.5, 0.4);
    for (const x of [1.65, 2.65])
      g.tube(
        [
          [x, CURB, V0 - 0.15],
          [x, 2.8, V0 - 0.15],
        ],
        0.03,
        6,
      );
    for (const s of [1, -1]) {
      const zz = s > 0 ? V0 - 0.035 : V0 - 0.105;
      g.mat(K.plain, 0xf4f6f8, 0.5, 0, 0.03);
      g.push();
      g.sub(2.15, 0, zz, s > 0 ? 0 : PI);
      g.box(-0.3, 1.85, 0, -0.16, 2.55, 0.008, 'b');
      g.box(0.16, 1.85, 0, 0.3, 2.55, 0.008, 'b');
      g.box(-0.16, 2.13, 0, 0.16, 2.27, 0.008, 'b');
      g.pop();
    }
    const [px, pz] = [PADS[0].x, PADS[0].z];
    g.at(px, 0, pz, PADS[0].yaw);
    g.W = W(g);
    const gl = [];
    padTop(g, R, y, { t: 0.9, under: 1, net: 1, glow: gl });
    loc(g, gl);
    g.mat(K.concrete, 0xa9a397, 0.8);
    for (const q of [0, PI / 2]) {
      g.push();
      g.sub(0, 0, 0, q);
      g.box(-R + 1, y - 1.5, -0.35, R - 1, y - 0.9, 0.35, 't');
      g.pop();
    }
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * TAU,
        x = Math.sin(a) * 7.8,
        z = Math.cos(a) * 7.8;
      g.mat(K.concrete, 0xb9b3a6, 0.8);
      g.cyl(x, -1.5, z, 0.48, y - 0.9, 0.48, 14, false);
      g.lathe(
        x,
        z,
        [
          [0.48, y - 1.5],
          [0.85, y - 0.92],
        ],
        14,
      );
      g.mat(K.mossy, 0xffffff, 0.5);
      g.cyl(x, -8, z, 0.5, -1.5, 0.49, 14, false);
      PIERS.push([...g.W(x, z), 0.6]);
    }
    for (let v = 5; v < V2 - 1; v += 8.4) for (const s of [-1.15, 1.15]) PIERS.push([...inFr(PIER, s, v), 0.35]);
    addDeck(px, pz, R, R, 0, y, y, { r: R });
    mast(g, -4.6, y - 0.4, -R - 0.5, 5.6, g.W);
    g.mat(K.metal, 0xc4281c, 0.4);
    g.push();
    g.sub(R - 1.2, 0, -5, 0);
    g.box(-0.35, y, -0.25, 0.35, y + 0.95, 0.25);
    g.mat(K.metal, 0xe8e8e2, 0.4);
    g.box(-0.2, y + 0.35, 0.25, 0.2, y + 0.75, 0.26);
    g.pop();
    add(g, 1);
  }
  {
    /* 2. Malabar: a low round slab beside the road to the Sea Link */ const P = PADS[1],
      g = new GB(14000),
      gl = [];
    g.at(P.x, 0, P.z, P.yaw);
    g.W = W(g);
    padTop(g, 9.4, P.y, { t: 0.55, glow: gl });
    loc(g, gl);
    g.mat(K.concrete, 0xbdb7aa, 0.8);
    for (let i = 0; i < 3; i++) g.box(8.6 + i * 0.32, 0, -1.4, 9.7 + i * 0.32, P.y - 0.02 - i * 0.13, 1.4, 'd');
    deckIn(g, 8.8, -1.4, 10.4, 1.4, P.y);
    addDeck(P.x, P.z, 9.4, 9.4, 0, P.y, P.y, { r: 9.4 });
    mast(g, -7.4, 0.1, -7.6, 5.2, g.W);
    /* a low chain fence on the road side */ g.mat(K.metal, 0xe8e4d8, 0.5);
    for (let i = 0; i < 17; i++) {
      const a = PI * 0.62 + (i / 16) * PI * 0.76,
        x = Math.sin(a) * 11.6,
        z = Math.cos(a) * 11.6;
      g.cyl(x, 0.1, z, 0.045, 1.0, 0.045, 6);
      if (i < 16) {
        const b = PI * 0.62 + ((i + 1) / 16) * PI * 0.76,
          X = Math.sin(b) * 11.6,
          Z = Math.cos(b) * 11.6;
        for (const h of [0.5, 0.9])
          g.tube(
            [
              [x, h, z],
              [(x + X) / 2, h - 0.1, (z + Z) / 2],
              [X, h, Z],
            ],
            0.012,
            4,
          );
      }
    }
    add(g);
  }
  {
    /* 3. on the roof of a tower: a steel table standing clear of tanks and lift rooms, with a stair down to the terrace */ const P =
      PADS[2];
    let bi = -1,
      b0 = 1e9;
    for (let i = 0; i < MAP.nb; i++) {
      const b = MAP.bf[i];
      if (b < 16) continue;
      const d = hyp(MAP.bx[i] - P.roof[0], MAP.bz[i] - P.roof[1]) + Math.max(0, 30 - Math.min(MAP.bw[i], MAP.bd[i])) * 14;
      if (d < b0) {
        b0 = d;
        bi = i;
      }
    }
    const b = bInfo(bi),
      T = planOf(b).T,
      t = T[T.length - 1];
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (const e of t.E) {
      x0 = Math.min(x0, e.a[0]);
      x1 = Math.max(x1, e.a[0]);
      z0 = Math.min(z0, e.a[1]);
      z1 = Math.max(z1, e.a[1]);
    }
    const f = frameOf(b),
      c = f.P([(x0 + x1) / 2, (z0 + z1) / 2]),
      yr = yOf(b, t.k1) + 0.03,
      y = yr + 3.4,
      R = Math.min(9.6, Math.min(x1 - x0, z1 - z0) / 2 - 1.2),
      g = new GB(24000),
      gl = [];
    Object.assign(P, { x: c[0], z: c[1], y, yaw: b.yaw, R, b: bi, yr });
    ROOF.cache.delete(bi);
    /* the tower's one wall is as high as its higher half: on the terrace of the lower half it pushed people off the roof. Each half gets its own height */ for (
      let i = SOLID.x.length - 1;
      i >= 0;
      i--
    )
      if (SOLID.x[i] === b.x && SOLID.z[i] === b.z && !SOLID.r[i] && SOLID.h[i] > yr + 0.5) {
        const h = SOLID.h[i],
          cs = Math.cos(b.yaw),
          sn = Math.sin(b.yaw);
        SOLID.h[i] = yr;
        for (const q of T)
          if (yOf(b, q.k1) > yr + 1) {
            const X = q.E.map(e => e.a[0]),
              Z = q.E.map(e => e.a[1]),
              u = (Math.min(...X) + Math.max(...X)) / 2,
              v = (Math.min(...Z) + Math.max(...Z)) / 2;
            addSolid(
              b.x + u * cs + v * sn,
              b.z - u * sn + v * cs,
              (Math.max(...X) - Math.min(...X)) / 2,
              (Math.max(...Z) - Math.min(...Z)) / 2,
              b.yaw,
              h,
            );
          }
        break;
      }
    g.at(c[0], 0, c[1], b.yaw);
    g.W = W(g);
    padTop(g, R, y, { t: 0.35, under: 1, net: 1, em: 0.01, glow: gl, col: 0x3f6a52 });
    loc(g, gl);
    g.mat(K.metal, 0x7f888c, 0.5, 0.5);
    for (const u of [-R * 0.62, 0, R * 0.62]) {
      g.box(-R * 0.74, y - 0.75, u - 0.12, R * 0.74, y - 0.35, u + 0.12);
      g.box(u - 0.12, y - 0.72, -R * 0.74, u + 0.12, y - 0.36, R * 0.74);
    }
    for (const u of [-R * 0.62, 0, R * 0.62])
      for (const v of [-R * 0.62, 0, R * 0.62]) {
        if (!u && !v) continue;
        g.mat(K.metal, 0x7f888c, 0.5, 0.5);
        g.box(u - 0.11, yr, v - 0.11, u + 0.11, y - 0.7, v + 0.11, 'td');
        g.mat(K.concrete, 0xa9a397, 0.8);
        g.bx(u, yr - 0.02, v, 0.7, 0.25, 0.7, 'd');
        if (u)
          (g.mat(K.metal, 0x9aa2a6, 0.5, 0.5),
            g.tube(
              [
                [u, yr + 0.3, v],
                [u - Math.sign(u) * R * 0.5, y - 0.8, v],
              ],
              0.03,
              5,
            ));
        solidIn(g, u - 0.14, v - 0.14, u + 0.14, v + 0.14, y - 0.4);
      }
    /* stair from the terrace up to the deck */ const sx = Math.min(R + 1.0, (x1 - x0) / 2 - 1.1),
      n = 17;
    g.mat(K.metal, 0x6d7478, 0.5, 0.5);
    for (let i = 0; i < n; i++) {
      const q = i / (n - 1);
      g.box(
        sx - 0.55,
        lerp(yr + 0.12, y - 0.02, q) - 0.035,
        lerp(-4.4, 1.0, q) - 0.16,
        sx + 0.55,
        lerp(yr + 0.12, y - 0.02, q),
        lerp(-4.4, 1.0, q) + 0.16,
      );
    }
    railing(g, sx + 0.56, -4.5, 1.1, yr + 0.1, y, 0xe8c020);
    railing(g, sx - 0.56, -4.5, -0.2, yr + 0.1, lerp(yr + 0.1, y, 0.77), 0xe8c020);
    deckIn(g, sx - 0.58, -4.6, sx + 0.58, 1.1, yr, y);
    g.box(R - 1.2, y - 0.06, 1.05, sx + 0.58, y - 0.005, 2.6);
    deckIn(g, R - 1.6, 1.05, sx + 0.58, 2.7, y);
    railing(g, sx + 0.56, 1.1, 2.6, y, y, 0xe8c020);
    addDeck(c[0], c[1], R, R, 0, y, y, { r: R });
    /* lift head on the terrace: this is where the lift lets you out */ const lz = -Math.min((z1 - z0) / 2 - 2.2, R + 1.2),
      lx = -((x1 - x0) / 2 - 2.6);
    g.mat(K.plaster, 0xe9e2d2, 0.7);
    g.box(lx - 1.5, yr, lz - 1.3, lx + 1.5, yr + 2.7, lz + 1.3);
    g.mat(K.metal, 0xa8adb0, 0.35, 0.8);
    g.box(lx - 0.6, yr, lz + 1.3, lx + 0.6, yr + 2.1, lz + 1.34);
    g.mat(K.plain, 0x15171a, 0.5);
    g.box(lx - 0.01, yr, lz + 1.34, lx + 0.01, yr + 2.1, lz + 1.345);
    g.mat(K.plain, 0xffd89a, 0.4, 0, 0.5);
    g.box(lx - 0.3, yr + 2.2, lz + 1.3, lx + 0.3, yr + 2.32, lz + 1.38);
    solidIn(g, lx - 1.5, lz - 1.3, lx + 1.5, lz + 1.3, yr + 2.7);
    P.lift = [...g.W(lx, lz + 2.1), yr];
    {
      /* a painted way from the lift to the stair, and you come out facing it */ const a = lz + 2.6,
        foot = -5.3;
      P.foot = [...g.W(sx, foot), yr];
      P.top = [...g.W(sx, 1.9), y];
      P.lyaw = Math.atan2(P.foot[0] - P.lift[0], P.foot[1] - P.lift[1]);
      g.mat(K.plain, 0xe0b41c, 0.7);
      const L = hyp(sx - lx, foot - a),
        n = Math.max(2, Math.floor(L / 1.6));
      for (let i = 0; i < n; i++)
        for (const w of [-0.55, 0.55]) {
          const p = (q, o) => {
              const nx = -(foot - a) / L,
                nz = (sx - lx) / L;
              return [lerp(lx, sx, q) + nx * o, yr + 0.012, lerp(a, foot, q) + nz * o];
            },
            q0 = (i + 0.1) / n,
            q1 = (i + 0.72) / n;
          g.quad(p(q0, w + 0.05), p(q1, w + 0.05), p(q1, w - 0.05), p(q0, w - 0.05));
        }
    }
    const e = nearestEdge(b.x, b.z, 200, q => q.cls < 6),
      o = edgeAt(e.e, e.s, {}),
      dx = o.x - b.x,
      dz = o.z - b.z,
      fd = Math.abs(dx * f.N([0, 1])[0] + dz * f.N([0, 1])[1]) > Math.abs(dx * f.N([1, 0])[0] + dz * f.N([1, 0])[1]);
    let door = null;
    for (const [u, v, a] of (fd
      ? [
          [0, 1, 0],
          [0, -1, PI],
        ]
      : [
          [1, 0, PI / 2],
          [-1, 0, -PI / 2],
        ]
    ).concat([
      [0, 1, 0],
      [1, 0, PI / 2],
      [-1, 0, -PI / 2],
      [0, -1, PI],
    ])) {
      const q = f.P([u * (b.w / 2 + 1.0), v * (b.d / 2 + 1.0)]);
      if (!distSolid(q[0], q[1], 0.5) && groundAt(q[0], q[1]) > -0.5 && dx * (q[0] - b.x) + dz * (q[1] - b.z) > 0) {
        door = [q[0], q[1], b.yaw + a];
        break;
      }
    }
    P.door = door || [...sidewalkNear(b.x, b.z, 120)];
    mast(g, (x1 - x0) / 2 - 1.2, yr, -((z1 - z0) / 2 - 1.2), 6.4, g.W);
    add(g, 1);
  }
  {
    /* 4. the police keep theirs on the grass of the sea-front grounds */ const P = PADS[3];
    let best = 1e9,
      c = null;
    const S = new Set(OPEN.green.map(q => Math.round(q[0] / 5) + ',' + Math.round(q[1] / 5)));
    for (const q of OPEN.green) {
      let ok = true;
      for (let a = 0; a < 12 && ok; a++)
        for (const r of [6, 12, 17]) {
          const x = q[0] + Math.sin((a / 12) * TAU) * r,
            z = q[1] + Math.cos((a / 12) * TAU) * r;
          if (!S.has(Math.round(x / 5) + ',' + Math.round(z / 5))) {
            ok = false;
            break;
          }
        }
      if (!ok) continue;
      const d = hyp(q[0] - P.green[0], q[1] - P.green[1]);
      if (d < best && !distSolid(q[0], q[1], 13)) {
        best = d;
        c = q;
      }
    }
    if (!c) {
      PADS.splice(3, 1);
    } else {
      P.x = c[0];
      P.z = c[1];
      P.yaw = -0.4;
      const g = new GB(9000),
        gl = [];
      g.at(P.x, 0, P.z, P.yaw);
      g.W = W(g);
      padTop(g, 8.4, P.y, { t: 0.4, glow: gl, col: 0x5d6266 });
      loc(g, gl);
      addDeck(P.x, P.z, 8.4, 8.4, 0, P.y, P.y, { r: 8.4 });
      mast(g, 9.4, 0.1, 5.5, 5, g.W);
      g.mat(K.metal, 0x1f4fa0, 0.45);
      for (const s of [-1, 1]) {
        g.bx(s * 3.2, 0.1, 10.4, 2.6, 0.9, 0.08);
        g.mat(K.metal, 0xf1f3f5, 0.45);
        g.bx(s * 3.2, 0.42, 10.4, 2.62, 0.26, 0.09);
        g.mat(K.metal, 0x1f4fa0, 0.45);
      }
      add(g);
    }
  }
  /* a machine on every pad */ for (const P of PADS) {
    P.h = parkHeli(P);
    P.m = marker(P.x, P.z, { icon: 'H', label: P.name, r: 0.001, col: [0.1, 1, 0.5], y: P.y, flat: true });
  }
}
const SITES = [],
  PIERS = [];
function parkHeli(P) {
  const h = newHeli(P.heli, P.x, P.y, P.z, P.yaw);
  h.pad = P;
  h.home = [P.x, P.y, P.z, P.yaw];
  VEHS.push(h);
  return h;
}
/* a new one stands ready some time after the last has gone */
function padStep(dt) {
  for (const P of PADS) {
    const h = P.h;
    if (h && !h.gone && CRAFTS.includes(h)) {
      if (h !== PL.on && h.down && hyp(h.x - P.x, h.z - P.z) > 14) P.wait = (P.wait || 0) + dt;
      else P.wait = 0;
      if (P.wait < 90 || hyp(PL.x - P.x, PL.z - P.z) < 260) continue;
      P.wait = 0;
    } else {
      P.wait = (P.wait || 0) + dt;
      if (P.wait < 40 || hyp(PL.x - P.x, PL.z - P.z) < 160) continue;
      P.wait = 0;
    }
    if (h && CRAFTS.includes(h) && h !== PL.on && hyp(h.x - PL.x, h.z - PL.z) > 300) dropCraft(h);
    P.h = parkHeli(P);
  }
}
/* socks in the wind */
function drawSocks() {
  if (!CFX.sock) {
    const g = new GB(900),
      n = 5;
    for (let i = 0; i < n; i++) {
      g.mat(K.plain, i & 1 ? 0xf4f0e6 : 0xf0641e, 0.8);
      const a = i / n,
        b = (i + 1) / n,
        r = t => 0.26 - 0.13 * t;
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2));
      g.lathe(
        0,
        0,
        [
          [r(a), a * 2.3],
          [r(b), b * 2.3],
        ],
        14,
      );
      g.lathe(
        0,
        0,
        [
          [r(b) - 0.004, b * 2.3],
          [r(a) - 0.004, a * 2.3],
        ],
        14,
      );
      g.pop();
      g.mtx(null);
    }
    g.mat(K.metal, 0x55595c, 0.5, 0.6);
    {
      const P = [];
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * TAU;
        P.push([Math.cos(a) * 0.262, Math.sin(a) * 0.262, 0]);
      }
      g.tube(P, 0.01, 4);
    }
    const m = (CFX.sock = new THREE.InstancedMesh(g.geo(), MAT.kit2, 8));
    m.frustumCulled = false;
    m.castShadow = true;
    m.count = 0;
    m.layers.set(LAYER_DYN);
    scene.add(m);
  }
  const m = CFX.sock,
    t = GU.uTime.value;
  let n = 0;
  const w = 0.35 + 0.5 * GU.uRain.value;
  SOCKS.forEach((s, i) => {
    if (n >= 8 || hyp(s[0] - camera.position.x, s[1] - camera.position.z) > 320) return;
    _cE.set(
      0.75 - w * 0.75 + Math.sin(t * 2.1 + i) * 0.08 + Math.sin(t * 5.3 + i) * 0.04,
      2.36 + Math.sin(t * 0.5 + i * 2) * 0.25 + Math.sin(t * 1.9) * 0.08,
      0,
      'YXZ',
    );
    _cM2.compose(_cP.set(s[0], s[2], s[1]), _q2.setFromEuler(_cE), _cS);
    m.instanceMatrix.array.set(_cM2.elements, n++ * 16);
  });
  m.count = n;
  m.visible = n > 0;
  if (n) m.instanceMatrix.needsUpdate = true;
}
{
  const al = addLandmarkGlows;
  addLandmarkGlows = function (G) {
    al(G);
  };
  const um = updateMarkers;
  updateMarkers = function () {
    const L = MARK.list.filter(m => m.flat && !m.hide);
    for (const m of L) m.hide = true;
    um();
    for (const m of L) m.hide = false;
  };
}
/* ---------- the lift in the tower with the pad on top ---------- */
/* things that answer the action key before a passer-by who would like to talk (he moves to the second key) */
const ACT1 = [];
{
  const fa = findAction;
  findAction = function () {
    fa();
    if (GAME.act || PL.on || PL.dead || PL.sea || GAME.lock > 0 || PL.person.st === 'down') return;
    for (const f of ACT1) {
      const a = f();
      if (a) {
        GAME.act = a;
        return;
      }
    }
  };
}
ACT1.push(() => {
  const P = PADS.find(q => q.lift);
  if (!P || PL.on || PL.sea) return;
  if (hyp(PL.x - P.door[0], PL.z - P.door[1]) < 2.6 && PL.y < 3)
    return { txt: 'Lift to the rooftop helipad', fn: () => liftTo(P.lift[0], P.lift[1], P.lift[2], P.lyaw) };
  if (hyp(PL.x - P.lift[0], PL.z - P.lift[1]) < 2.2 && Math.abs(PL.y - P.lift[2]) < 1.5)
    return { txt: 'Lift down to the street', fn: () => liftTo(P.door[0], P.door[1], CURB, P.door[2]) };
});
function liftTo(x, z, y, yaw) {
  SND.door();
  fadeTo(
    () => {
      PL.x = x;
      PL.z = z;
      PL.y = y;
      PL.vx = PL.vy = PL.vz = 0;
      PL.air = false;
      PL.yaw = yaw;
      CAM.yaw = yaw;
      CAM.pitch = -0.08;
      CAM.snap = true;
      PL.fallY = undefined;
      syncPerson();
      populateReset();
      PL.y = y;
    },
    '',
    '',
  );
  UI.bT = 0.01;
}
/* ---------- start, every step, every frame ---------- */
HOOK.load.push(async () => {
  await loadCraftModels();
  makeCraftMaterials();
  craftSkins([512, 1024, 2048, 2048][Q.level]);
  buildCraftRenderer();
  buildCraftFX();
  roofIndex();
  buildPads();
  if (PADGLOW.length) {
    const G = new Glows(PADGLOW.length);
    for (const q of PADGLOW) G.add(q[0], q[2], q[1], q[3], q[4], q[5], q[6]);
    G.commit();
    scene.add(G.mesh);
    CFX.padGlow = G.mesh;
  }
});
let washT = 0,
  duckT = 0;
HOOK.sim.push(dt => {
  for (let i = CRAFTS.length - 1; i >= 0; i--) {
    const v = CRAFTS[i];
    if (v.gone) {
      if (v === PL.on) exitVehicle(true);
      dropCraft(v);
      continue;
    }
    if (v === PL.on) continue;
    v.vx = v.vz = 0;
    if (v.S.craft !== 'air') {
      boatIdle(v, dt);
      continue;
    }
    if (v.auto && GAME.t - v.auto < 0.25) continue;
    if (!v.down || v.rpm > 0) {
      v.eng = false;
      if (hyp(v.x - PL.x, v.z - PL.z) < 1500 || !v.down) heliStep(v, { p: 0, b: 0, t: 0, l: 0 }, Math.min(dt, 0.034));
    }
    if (v.soot && (v.burnT = (v.burnT || 0) - dt) > 0) {
      if (rng() < dt * 22) flame(v.x + (rng() - 0.5) * 1.6, v.y + 0.5 + rng(), v.z + (rng() - 0.5) * 2.4, 0.9);
      if (rng() < dt * 9) burst('smoke', v.x, v.y + 1.8, v.z, 1);
    } else if (v.soot && (v.deadT = (v.deadT || 0) + dt) > 60 && hyp(v.x - PL.x, v.z - PL.z) > 120) v.gone = 1;
  }
  padStep(dt);
  washT -= dt;
  duckT -= dt;
  for (const v of CRAFTS) {
    if (v.type !== 'heli' || v.rpm < 0.5 || v.soot) continue;
    const h = v.y - (v.ground ?? 0);
    if (h > 15 || hyp(v.x - camera.position.x, v.z - camera.position.z) > 130) continue;
    if (washT < 0) rotorWash(v, h);
    if (duckT < 0)
      for (const p of PEDS) {
        const dx = p.x - v.x,
          dz = p.z - v.z,
          d = hyp(dx, dz);
        if (d > 17 || d < 0.1 || p.brain || p.hold || (p.keep && p.cop) || p.st === 'down' || p.mode === 'flee' || Math.abs(p.y - v.y) > 16)
          continue;
        if (d < 7 + h * 0.1) {
          p.mode = 'flee';
          p.fx = dx;
          p.fz = dz;
          p.tm = 4;
          p.cross = false;
          if (p.st === 'sit') p.y = CURB;
        } else if (rng() < 0.5) {
          p.duck = 1.2 + rng() * 2.2;
          p.was = p.st;
          p.brain = duckBrain;
          p.dkx = dx;
          p.dkz = dz;
        }
      }
  }
  if (washT < 0) washT = 0.045;
  if (duckT < 0) duckT = 0.5;
  highStep(dt);
});
function duckBrain(p, dt) {
  if (p.st === 'down') {
    p.brain = null;
    return;
  }
  p.duck -= dt;
  p.sp = 0;
  p.st = 'cower';
  p.yaw = dampA(p.yaw, Math.atan2(p.dkx, p.dkz), 6, dt);
  if (p.duck < 0) {
    p.brain = null;
    p.st = p.was === 'sit' ? 'sit' : 'idle';
  }
}
function rotorWash(v, h) {
  const k = (1 - h / 15) * smooth(0.5, 0.9, v.rpm),
    sea = v.gy < -1,
    n = sea ? 3 : 2;
  for (let i = 0; i < n; i++) {
    if (fxr() > k * 1.15) continue;
    const a = fxr() * TAU,
      r = 3.8 + fxr() * 4.5 + h * 0.25,
      s = Math.sin(a),
      c = Math.cos(a),
      x = v.x + s * r,
      z = v.z + c * r,
      y = sea ? seaY(x, z) : v.ground;
    if (FX.P.length > 430) return;
    const wet = GU.uWet.value,
      sp = 6 + fxr() * 6;
    if (sea)
      FX.P.push({
        x,
        y: y + 0.1,
        z,
        vx: s * sp,
        vy: 0.8 + fxr() * 1.9,
        vz: c * sp,
        t: 0,
        life: 0.7 + fxr() * 0.5,
        sz: 0.28,
        gr: 2.0,
        a: 0.26,
        g: 3.2,
        c: 1.15,
      });
    else
      FX.P.push({
        x,
        y: y + 0.08,
        z,
        vx: s * sp,
        vy: 0.35 + fxr() * 0.9,
        vz: c * sp,
        t: 0,
        life: 0.8 + fxr() * 0.6,
        sz: 0.22,
        gr: 1.7,
        a: v.y > 6 ? 0.07 : 0.15,
        g: 0.4,
        c: lerp(0.62, 0.95, wet),
      });
  }
}
HOOK.draw.push(dt => {
  hudCraft();
  drawSocks();
});
{
  const ey = eyeStep;
  eyeStep = function (dt) {
    ey(dt);
    const u = finalPass.uniforms;
    if (PL.on && PL.on.S.craft === 'air') u.uSpeed.value *= 0.18;
    if (typeof waterLens === 'function') waterLens(dt, u);
  };
}
