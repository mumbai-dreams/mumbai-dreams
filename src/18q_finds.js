/* ============================================================
   18q  FOR THE CURIOUS: forty lost brass tiffins, a dozen ramps, cricket on open ground, a wall of awards, and a few
        magic words. All of it can be ignored, none of it can be collected twice
   ============================================================ */
const TIFF = {
  at: [
    [-4.4, 5.9],
    [1842.7, 152.2],
    [406.4, 1443.8],
    [1156.8, -1241.1],
    [1329.3, 109.6],
    [1086.9, 588.9],
    [122.1, 1953.2],
    [-113.4, -796.3],
    [413.5, -816.9],
    [-498.4, 888.5],
    [907, -558.6],
    [678.2, -1751.9],
    [1611.5, -1558.5],
    [305, 643.4],
    [801, 1004.7],
    [368, -2224.2],
    [-466.2, -2055.7],
    [677.8, 32.3],
    [-201, -1590.8],
    [-371.3, 2122.2],
    [334.5, -1379],
    [933.6, -2173],
    [1329, -1945.4],
    [528.7, 2147],
    [1520.3, -290.6],
    [-3204.2, -1665.3],
    [-2686.3, -2123.8],
    [-365.8, -2627.3],
    [-966.1, -2574.8],
    [123.3, -1881.6],
    [704.4, -2668.6],
    [1548.2, -2600.5],
    [-1439.3, -2356.3],
    [-3288.7, -834.4],
    [695, 623.9],
    [797.4, 1711.6],
    [152.3, 1196.2],
    [711.7, -1300],
    [-836.7, -1927.9],
    [1092.5, -1651.4],
  ],
  got: {},
  hint: {},
  m: null,
  near: null,
  t: 0,
  ch: 0,
  ok: {},
};
const tiffN = () => Object.keys(TIFF.got).length;
/* a brass tiffin, three storeys and a handle, a little dented by its adventures */
if (!WARE.brassbox)
  WARE.brassbox = g => {
    g.mat(K.metal, 0xd9a637, 0.24, 0.95);
    for (let i = 0; i < 3; i++) {
      const y = i * 0.058;
      g.lathe(
        0,
        0,
        [
          [0.001, y],
          [0.066, y],
          [0.07, y + 0.006],
          [0.07, y + 0.05],
          [0.073, y + 0.054],
          [0.07, y + 0.058],
        ],
        26,
      );
    }
    g.lathe(
      0,
      0,
      [
        [0.072, 0.174],
        [0.074, 0.184],
        [0.06, 0.2],
        [0.02, 0.208],
        [0.012, 0.216],
        [0.016, 0.224],
        [0.001, 0.23],
      ],
      26,
    );
    g.mat(K.metal, 0xb98522, 0.3, 0.9);
    for (const s of [-1, 1]) {
      g.box(s * 0.073 - 0.004, 0.004, -0.011, s * 0.073 + 0.004, 0.196, 0.011);
      g.box(s * 0.079 - 0.004, 0.075, -0.015, s * 0.079 + 0.006, 0.115, 0.015);
    }
    g.tube(
      [
        [-0.075, 0.19, 0],
        [-0.07, 0.245, 0],
        [-0.035, 0.272, 0],
        [0.035, 0.272, 0],
        [0.07, 0.245, 0],
        [0.075, 0.19, 0],
      ],
      0.0055,
      7,
    );
  };
/* the guide map and other clever things: mark some of the missing ones for good */
function tiffinHint(n = 5) {
  const L = TIFF.at
    .map((p, i) => [i, away(p[0], p[1])])
    .filter(q => !TIFF.got[q[0]] && !TIFF.hint[q[0]])
    .sort((a, b) => a[1] - b[1])
    .slice(0, n);
  for (const q of L) TIFF.hint[q[0]] = 1;
  saveSoon();
  return L.length;
}
const TPRIZE = {
  10: [500, 'Ten! The dabbawalas are talking about you.'],
  20: [1000, 'Twenty! Free tea at every tapri that recognises you. None will.'],
  30: [2000, 'Thirty! Somewhere thirty offices are eating lunch again.'],
  40: [6000, 'All forty. The Dabbawala Association gives you gold paint, and a tear.'],
};
/* the city grows: when a stall or a heap has come to stand on the spot, the tiffin lies beside it. Looked at once, before anybody can see it */
const placeFree = (x, z) => {
  if (distSolid(x, z, 0.15) || blockAt(x, z) < 0 || !LAND(x, z) || Math.abs(groundAt(x, z, 1.2) - CURB) > 0.06) return false;
  let n = 0;
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU,
      X = x + Math.sin(a) * 0.8,
      Z = z + Math.cos(a) * 0.8;
    if (!distSolid(X, Z, 0.33) && Math.abs(groundAt(X, Z, 1.2) - CURB) < 0.3) n++;
  }
  return n > 3;
};
function tiffFree(i) {
  const T = TIFF,
    p = T.at[i];
  if (T.ok[i]) return;
  T.ok[i] = 1;
  if (placeFree(p[0], p[1])) return;
  for (let r = 0.6; r < 11; r += 0.5)
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TAU + r,
        x = p[0] + Math.sin(a) * r,
        z = p[1] + Math.cos(a) * r;
      if (placeFree(x, z)) {
        T.at[i] = [Math.round(x * 10) / 10, Math.round(z * 10) / 10];
        return;
      }
    }
}
HOOK.sim.push(dt => {
  const T = TIFF;
  if ((T.t -= dt) < 0) {
    T.t = 0.5;
    T.near = null;
    let b = 60;
    T.at.forEach((p, i) => {
      if (T.got[i]) return;
      const d = away(p[0], p[1]);
      if (d < b) {
        b = d;
        T.near = i;
      }
    });
    if (T.near !== null) tiffFree(T.near);
  }
  const i = T.near;
  if (i === null || i === undefined || T.got[i]) return;
  const p = T.at[i],
    d = away(p[0], p[1]);
  if ((T.ch -= dt) < 0 && d < 22) {
    T.ch = d < 9 ? 1.5 : 3;
    SND.jingle('blip');
    burst('spark', p[0] + 0.05, CURB + 0.22, p[1], d < 9 ? 3 : 2);
  }
  if (d < 1.15 && !PL.on && Math.abs(PL.y - CURB) < 1.2 && !PANEL.on) {
    T.got[i] = 1;
    T.near = null;
    const n = tiffN();
    earn('Brass tiffin', 75, 'tiffin' + i);
    UI.banner('डबा सापडला!', 'Brass tiffin ' + n + ' of ' + T.at.length);
    SND.jingle('win');
    if (!LIFE.seen.tiffin) {
      LIFE.seen.tiffin = 1;
      UI.toast('Lost lunch boxes shine and chime. The guide map from a book stall marks a few.');
    }
    const q = TPRIZE[n];
    if (q) {
      earn('Tiffins found: ' + n, q[0], 'tiffins' + n);
      UI.toast(q[1] + '  +₹' + q[0]);
      respect(4);
    }
    saveSoon();
  }
});
HOOK.draw.push(() => {
  const T = TIFF,
    i = T.near;
  if (i === null || i === undefined || T.got[i]) {
    if (T.m) T.m.visible = false;
    return;
  }
  if (!T.m) {
    T.m = new THREE.Mesh(wareGeo('brassbox'), MAT.kit);
    T.m.castShadow = T.m.receiveShadow = true;
    scene.add(T.m);
  }
  const p = T.at[i];
  T.m.position.set(p[0], CURB, p[1]);
  T.m.rotation.y = i;
  T.m.visible = true;
});
/* ---------- ramps: planks and scaffolding left by a contractor who never came back ---------- */
const carY = v => (v.D && v.D.Yv !== undefined && !v.S.craft ? v.D.Y : v.y0),
  RAMP = { car: 0, L: 5.2, W: 3.6, H: 1.5, near: [], t: 0, m: null, fly: null, best: 0, done: {}, slow: 0 },
  RAMPS = [
    [423.2, 105.9, 0.235],
    [148.3, -616.7, 0.154],
    [872.8, -468.5, 2.459],
    [359.3, 776.2, 0.192],
    [1025.2, 342.9, 1.074],
    [330.4, 1379.9, 0.029],
    [913.1, 1337.3, 0.812],
    [-634.9, 987.2, 5.554],
    [-232.3, -1333.9, 0.187],
    [1384.9, -1526.1, 4.83],
    [-970.1, -2092.3, 4.112],
    [1479.6, -2617.2, 2.444],
  ];
const rampAt = (r, x, z) => {
  const c = Math.cos(r[2]),
    s = Math.sin(r[2]),
    dx = x - r[0],
    dz = z - r[1],
    lx = dx * c - dz * s,
    lz = dx * s + dz * c;
  return Math.abs(lx) > RAMP.W / 2 || lz < 0 || lz > RAMP.L ? -1 : RAMP.H * Math.pow(lz / RAMP.L, 1.25);
};
{
  const ga = groundAt;
  groundAt = function (x, z, y = 0) {
    const g = ga(x, z, y);
    for (const r of RAMP.near) {
      const h = rampAt(r, x, z);
      if (h < 0) continue;
      const t = Math.max(g, r[3] + h);
      if (y > t - (RAMP.car ? 0.02 : 0.35)) return t;
    }
    return g;
  };
  /* a car asks from .6 above its wheels: it can drive up the planks, not up their side */ const dv = driveVeh;
  driveVeh = function (v, a, b, c, d, dt) {
    if (v !== PL.on || !RAMP.near.length) return dv(v, a, b, c, d, dt);
    RAMP.car = 1;
    dv(v, a, b, c, d, dt);
    RAMP.car = 0;
  };
  /* leaving the top edge: the slope has given the vehicle its climb. The springs model carries its own height (D.Y, D.Yv), the simple one v.vy */ const st =
    settle;
  settle = function (v, dt) {
    if (v !== PL.on || !RAMP.near.length) return st(v, dt);
    let on = 0;
    for (const r of RAMP.near) {
      const h = rampAt(r, v.x + Math.sin(v.yaw) * v.S.hl * 0.5, v.z + Math.cos(v.yaw) * v.S.hl * 0.5);
      if (h > 0.12) on = 1;
    }
    const sp = hyp(v.vx, v.vz),
      was = v.ramp,
      D = v.D && v.D.Yv !== undefined ? v.D : null;
    v.ramp = on;
    if (was && !on && sp > 6 && !RAMP.fly) {
      const up = Math.min(8.2, sp * 0.36);
      if (D) D.Yv = Math.max(D.Yv, up);
      else v.vy = up;
      RAMP.fly = { v, t: 0, x: v.x, z: v.z, y: carY(v), top: 0, yaw: v.yaw };
    }
    const a = v.vy,
      g = st(v, dt);
    if (!D && RAMP.fly && RAMP.fly.v === v && a > 0 && v.y0 < g + 0.05) {
      v.y0 = g + 0.06;
      v.vy = a - 16 * dt;
    }
    return g;
  };
}
HOOK.sim.push(dt => {
  const R = RAMP;
  if ((R.t -= dt) < 0) {
    R.t = 0.4;
    const was = R.near.length;
    R.near = GAME.on ? RAMPS.filter(r => away(r[0], r[1]) < 70) : [];
    if (R.near.length && !was) rampMesh();
  }
  const f = R.fly;
  if (!f) return;
  const v = f.v;
  f.t += dt;
  const Y = carY(v),
    gap = Y - Math.max(0, groundAt(v.x, v.z, Y + 0.2));
  f.top = Math.max(f.top, gap);
  if (v !== PL.on || f.t > 5) {
    rampEnd(null);
    return;
  }
  if (f.t > 0.2 && gap < 0.07) {
    const d = hyp(v.x - f.x, v.z - f.z);
    rampEnd(f.t > 0.45 && d > 8 ? d : null);
  }
});
function rampEnd(d) {
  const R = RAMP,
    f = R.fly;
  R.fly = null;
  if (!f || d === null) return;
  const i = RAMPS.reduce((b, r, k) => (hyp(r[0] - f.x, r[1] - f.z) < hyp(RAMPS[b][0] - f.x, RAMPS[b][1] - f.z) ? k : b), 0),
    v = f.v;
  SND.thud(1.2);
  shake(0.7);
  for (let k = 0; k < 4; k++) burst('smoke', v.x + (rng() - 0.5) * 1.6, v.y0 + 0.1, v.z + (rng() - 0.5) * 1.6, 3);
  const first = !R.done[i],
    big = d > R.best + 0.5;
  R.done[i] = Math.max(R.done[i] || 0, Math.round(d * 10) / 10);
  if (big) R.best = Math.round(d * 10) / 10;
  const n = Object.keys(R.done).length,
    p = first ? 150 : big ? 60 : 0;
  if (p) earn('Flying over a building site', p, first ? 'ramp' + i : undefined);
  UI.banner(
    d.toFixed(1) + ' m',
    (first ? 'Ramp ' + n + ' of ' + RAMPS.length : big ? 'Your longest yet' : 'Nicely landed') +
      '  ·  ' +
      f.t.toFixed(1) +
      ' seconds in the air' +
      (p ? '  ·  +₹' + p : ''),
  );
  if (first && n === RAMPS.length) {
    earn('All the ramps', 4000, 'ramps');
    respect(5);
    UI.toast('Every ramp in the city. The contractor wants his planks back.  +₹4000');
  }
  saveSoon();
}
/* the tall end stands on its scaffolding: nothing drives or walks in from behind */ HOOK.load.push(() => {
  for (const r of RAMPS) {
    r[3] = Math.max(0, groundAt(r[0], r[1], 1.2));
    if (!Number.isFinite(r[3])) r[3] = CURB;
    addSolid(r[0] + Math.sin(r[2]) * 4.6, r[1] + Math.cos(r[2]) * 4.6, RAMP.W / 2 - 0.1, 0.55, r[2], r[3] + 0.45);
  }
  for (const p of PITCH) pitchFree(p);
});
/* slow motion while he flies, from the side */
{
  const sm = simulate;
  simulate = function (dt) {
    sm(RAMP.fly && RAMP.fly.t > 0.1 ? dt * 0.42 : dt);
  };
  const uc = updateCamera;
  updateCamera = function (dt) {
    uc(dt);
    const f = RAMP.fly;
    if (!f || PANEL.on || f.t < 0.1) return;
    const v = f.v,
      a = f.yaw + 1.35,
      d = 7.5 + f.t * 2;
    if (!f.cam) {
      f.cam = [f.x + Math.sin(f.yaw) * 7 + Math.sin(a) * d, f.y + 1.1, f.z + Math.cos(f.yaw) * 7 + Math.cos(a) * d];
      if (distSolid(f.cam[0], f.cam[2], 0.4)) f.cam[0] = null;
    }
    if (f.cam[0] === null) return;
    camera.position.set(...f.cam);
    camera.lookAt(v.x, carY(v) + 0.7, v.z);
    CAM.snap = true;
  };
}
function rampMesh() {
  if (RAMP.m) return;
  const g = new GB(3000),
    { L, W, H } = RAMP,
    n = 7;
  const y = t => H * Math.pow(t, 1.25);
  g.mat(K.wood, 0xc9a878, 0.85);
  for (let i = 0; i < 6; i++) {
    const x0 = -W / 2 + (i * W) / 6 + 0.012,
      x1 = x0 + W / 6 - 0.024;
    for (let k = 0; k < n; k++) {
      const a = k / n,
        b = (k + 1) / n;
      g.mat(K.wood, [0xc9a878, 0xb8946a, 0xd4b68a][(i * 3 + k * 5) % 3], 0.85);
      g.quad([x1, y(a) + 0.01, a * L], [x0, y(a) + 0.01, a * L], [x0, y(b) + 0.01, b * L], [x1, y(b) + 0.01, b * L]);
    }
    g.mat(K.wood, 0x8a6a48, 0.9);
    g.quad([x0, H - 0.05, L], [x1, H - 0.05, L], [x1, H + 0.01, L], [x0, H + 0.01, L]);
  }
  g.mat(K.metal, 0xd8881a, 0.55, 0.5);
  for (const x of [-W / 2, 0, W / 2]) {
    for (let k = 2; k <= n; k += 1) {
      const t = k / n;
      g.tube(
        [
          [x, 0, t * L - 0.05],
          [x, y(t) - 0.01, t * L - 0.05],
        ],
        0.026,
        6,
      );
    }
    g.tube(
      [
        [x, 0.02, 0.3],
        [x, 0.02, L - 0.05],
      ],
      0.024,
      6,
    );
    g.tube(
      [
        [x, y(0.4) * 0.5, 0.4 * L],
        [x, H - 0.1, L - 0.05],
      ],
      0.022,
      6,
    );
  }
  for (let k = 2; k <= n; k++) {
    const t = k / n;
    g.tube(
      [
        [-W / 2, y(t) - 0.05, t * L - 0.05],
        [W / 2, y(t) - 0.05, t * L - 0.05],
      ],
      0.024,
      6,
    );
  }
  g.mat(K.plain, 0xf2c21a, 0.5);
  g.box(-W / 2 - 0.02, H - 0.3, L + 0.002, W / 2 + 0.02, H - 0.08, L + 0.02);
  g.mat(K.plain, 0x161616, 0.5);
  for (let i = 0; i < 9; i++) {
    const x = -W / 2 + (i * W) / 9;
    g.quad([x + 0.02, H - 0.3, L + 0.024], [x + 0.18, H - 0.3, L + 0.024], [x + 0.3, H - 0.08, L + 0.024], [x + 0.14, H - 0.08, L + 0.024]);
  }
  const m = (RAMP.m = new THREE.InstancedMesh(g.geo(), MAT.kit, RAMPS.length));
  RAMPS.forEach((r, i) => {
    _e1.set(0, r[2], 0);
    _q1.setFromEuler(_e1);
    _wm.compose(_v1.set(r[0], Math.max(0, r[3] ?? CURB), r[1]), _q1, _sc.set(1, 1, 1));
    m.setMatrixAt(i, _wm);
  });
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  scene.add(m);
}
/* ---------- six balls of cricket ---------- */
const CRIC = { on: null, best: 0 },
  PITCH = [
    [511.7, 128.3, 0],
    [155.6, -462.8, 1.047],
    [87.7, 694.4, 3.142],
    [739.6, -824.3, 0],
    [1289.5, 447.5, 3.142],
    [779.2, 973.2, 1.047],
  ];
/* twenty-odd metres of nothing in the way; if somebody built there, a few steps further or turned a little */
const stripFree = (x, z, a) => {
  const s = Math.sin(a),
    c = Math.cos(a);
  for (let t = -3; t < 22; t += 1.4)
    for (const u of [-1.5, 0, 1.5]) {
      const X = x + s * t + c * u,
        Z = z + c * t - s * u;
      if (distSolid(X, Z, 0.35) || blockAt(X, Z) < 0 || Math.abs(groundAt(X, Z, 1.2) - CURB) > 0.1) return false;
    }
  return true;
};
function pitchFree(p) {
  if (stripFree(p[0], p[1], p[2])) return;
  for (let r = 0; r < 26; r += 2)
    for (let k = 0; k < (r ? 10 : 1); k++) {
      const b = (k / 10) * TAU + r,
        x = p[0] + Math.sin(b) * r,
        z = p[1] + Math.cos(b) * r;
      for (let q = 0; q < 8; q++) {
        const a = p[2] + (q * PI) / 4;
        if (stripFree(x, z, a)) {
          p[0] = x;
          p[1] = z;
          p[2] = a;
          return;
        }
      }
    }
}
function cricStart(x, z, yaw) {
  if (CRIC.on || PL.on || GAME.active || SIDE.on || GAME.fade || PL.dead) return;
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    P = (f, r) => [x + s * f + c * r, z + c * f - s * r];
  const C = (CRIC.on = {
    x,
    z,
    yaw,
    P,
    ball: 0,
    runs: 0,
    ph: 'walk',
    t: 0,
    hits: [],
    men: [],
    log: [],
    b: [0, 0, 0],
    v: null,
    w: PL.weapon,
    it: null,
  });
  if (PL.item) letGo();
  const mk = (f, r, a, o, st) => {
    const q = P(f, r),
      p = extra(q[0], q[1], yaw + a, Object.assign({ stay: 1 }, o));
    p.st = st || 'idle';
    p.pf = [f, r];
    C.men.push(p);
    return p;
  };
  C.bowler = mk(19, 0.5, PI, { ty: 'youth', role: 'student', shirt: '#e8e6df' });
  mk(-3.4, 0, 0, { ty: 'cap', role: 'man' }, 'cower');
  mk(12, 9, PI + 0.6, { ty: 'youth', role: 'student' });
  mk(15, -8, PI - 0.5, { ty: 'mouche', role: 'man' });
  if (Q.level > 0) {
    mk(26, 4, PI + 0.2, { ty: 'cap', role: 'student' });
    mk(6, -10, PI / 2, { ty: 'kurta', role: 'uncle' }, 'listen');
  }
  GAME.active = { title: 'Six balls', side: 1, cric: 1 };
  LIFE.pose = { st: 'batidle', p: [x + c * 0.55, CURB, z - s * 0.55, yaw - PI / 2 + 0.35], w: 'bat' };
  UI.banner(
    'सहा चेंडू!',
    'Six balls. Press {hit} or {act} as the ball reaches you'.replace(/\{(\w+)\}/g, (m, a) =>
      PAD.on ? (a === 'hit' ? 'the button' : 'cross') : BIND[a][0],
    ),
  );
  SND.jingle('start');
  cricGear(C);
  cricNext();
}
const CRICM = { ball: null, gear: null };
function cricGear(C) {
  if (!CRICM.gear) {
    const g = new GB(500);
    g.mat(K.wood, 0xd8b98a, 0.6);
    for (const q of [-0.11, 0, 0.11]) g.cyl(q, 0, 0, 0.018, 0.71, 0.018, 8);
    g.box(-0.12, 0.71, -0.012, 0.12, 0.728, 0.012);
    g.mat(K.brick, 0xffffff, 0.9);
    for (const q of [-0.2, 0.2]) g.box(q - 0.1, 0, 17.4, q + 0.1, 0.15, 17.5);
    g.mat(K.plain, 0xf0ece0, 0.9);
    g.box(-1.2, 0.003, 1.1, 1.2, 0.006, 1.16);
    g.box(-1.2, 0.003, 16.9, 1.2, 0.006, 16.96);
    CRICM.gear = new THREE.Mesh(g.geo(), MAT.kit);
    CRICM.gear.castShadow = CRICM.gear.receiveShadow = true;
    scene.add(CRICM.gear);
    const b = new GB(200);
    b.mat(K.plain, 0xc8281c, 0.5);
    b.dome(0, 0, 0, 0.037, 0.037, 12, 5);
    b.lathe(
      0,
      0,
      [
        [0.001, -0.037],
        [0.026, -0.026],
        [0.037, 0],
      ],
      12,
    );
    CRICM.ball = new THREE.Mesh(b.geo(), MAT.kit);
    CRICM.ball.castShadow = true;
    scene.add(CRICM.ball);
  }
  const q = C.P(-1.1, 0);
  CRICM.gear.position.set(q[0], CURB, q[1]);
  CRICM.gear.rotation.y = C.yaw;
  CRICM.gear.visible = CRICM.ball.visible = true;
}
function cricNext() {
  const C = CRIC.on;
  if (C.ball >= 6) {
    cricEnd();
    return;
  }
  C.ball++;
  C.ph = 'run';
  C.t = 0;
  C.sw = null;
  C.side = (rng() - 0.5) * 0.7;
  C.T = clamp(1.02 - 0.05 * C.ball - 0.1 * rng() - (CRIC.best > 24 ? 0.08 : 0), 0.62, 1.1);
  C.slow = rng() < 0.22 ? 1.25 : 1;
  C.res = null;
  for (const p of C.men) if (p !== C.bowler && p.st === 'cheer') p.st = 'idle';
}
function cricSwing() {
  const C = CRIC.on;
  if (!C || C.sw !== null || C.ph === 'done') return true;
  if (C.ph === 'run' && C.t < 1.2) return true;
  C.sw = C.ph === 'ball' ? C.t : -1;
  if (LIFE.pose) LIFE.pose.st = 'swing';
  PL.person.at = 0;
  SND.whoosh(0.8);
  return true;
}
function cricEnd(quit) {
  const C = CRIC.on;
  if (!C) return;
  CRIC.on = null;
  GAME.active = null;
  LIFE.pose = null;
  for (const p of C.men) sendAway(p);
  CRICM.gear.visible = CRICM.ball.visible = false;
  UI.obj('');
  if (quit) {
    UI.toast('Bat down. They ask the goat instead.');
    return;
  }
  const r = C.runs,
    best = r > CRIC.best;
  if (best) CRIC.best = r;
  const p = r * 4;
  if (p) earn('Six balls of cricket', p);
  respect(r > 17 ? 2 : 1);
  UI.banner(r + ' runs', C.log.join('  ') + (best && r ? '  ·  your best' : '') + (p ? '  ·  +₹' + p : ''));
  SND.jingle(r > 11 ? 'win' : 'blip');
  UI.say(
    'Bowler',
    r === 36
      ? 'Six sixes. I am changing my name and my sport.'
      : r > 20
        ? 'Were you ever selected? You should complain.'
        : r > 8
          ? 'Not bad for a man who sits all day.'
          : 'The bat is the flat side, uncle.',
    3.4,
  );
  saveSoon();
}
HOOK.sim.push(dt => {
  const C = CRIC.on;
  if (!C) return;
  if (PL.dead || PL.on || WANTED.stars > 2) {
    cricEnd(true);
    return;
  }
  C.t += dt;
  const B = C.b,
    P = C.P;
  UI.obj('Ball ' + C.ball + ' of 6  ·  ' + C.runs + ' runs  ·  ' + (C.log.join(' ') || '-'));
  if (C.ph === 'run') {
    const k = sat((C.t - 0.7) / 1.1),
      q = P(19 - 2.6 * k, 0.5);
    C.bowler.x = q[0];
    C.bowler.z = q[1];
    C.bowler.st = k > 0 && k < 1 ? 'walk' : 'idle';
    C.bowler.sp = k > 0 && k < 1 ? 2.4 : 0;
    C.bowler.yaw = C.yaw + PI;
    B[0] = 16.4;
    B[1] = 1.0;
    B[2] = 0.5;
    if (C.t > 1.9) {
      C.ph = 'ball';
      C.t = 0;
      C.bowler.st = 'punchR';
      C.bowler.at = 0;
      SND.whoosh(0.4);
    }
  } else if (C.ph === 'ball') {
    const T = C.T * C.slow,
      u = C.t / T;
    if (C.t > 0.3 && C.bowler.st === 'punchR') C.bowler.st = 'idle';
    B[0] = lerp(16.4, 0.35, u);
    B[2] = lerp(0.5, C.side, u);
    const b = 0.72;
    B[1] = u < b ? lerp(1.95, 0.04, Math.pow(u / b, 1.5)) : 0.04 + Math.sin(sat(((u - b) / (1.28 - b)) * 0.62) * PI) * 0.62;
    if (!C.bn && u > b) {
      C.bn = 1;
      SND.thud(0.2);
    }
    if (C.sw !== null && C.sw >= 0 && !C.res) {
      const e = Math.abs(C.t + 0.02 - T),
        at = C.sw;
      if (C.t > at + 0.1 || C.t >= T) {
        const off = Math.abs(at + 0.1 - T);
        C.res = off < 0.045 ? 6 : off < 0.085 ? 4 : off < 0.13 ? 2 : off < 0.19 ? 1 : 0;
        if (C.res) {
          C.ph = 'hit';
          C.t = 0;
          C.bn = 0;
          SND.thud(0.5 + C.res * 0.08);
          SND.clank(0.12);
          const a = (at + 0.1 - T) * 7 + (rng() - 0.5) * 0.5,
            sp = [0, 9, 13, 19, 21, 0, 24][C.res];
          C.v = [Math.cos(a) * sp, C.res === 6 ? 13.5 : C.res === 4 ? 5 : 3, Math.sin(a) * sp];
        } else ((C.res = null), (C.sw = -2));
      }
    }
    if (u > 1.12 && C.ph === 'ball') {
      C.bn = 0;
      const out = Math.abs(C.side) < 0.16 && C.sw !== null;
      C.ph = 'done';
      C.t = 0;
      C.log.push(out ? 'W' : '0');
      if (out) {
        SND.clank(0.3);
        UI.say('Everybody', 'HOWZAAAT!', 1.6);
        for (const p of C.men) p.st = 'cheer';
        C.runs = Math.max(0, C.runs - 2);
      } else SND.thud(0.15);
    }
    if (u > 1.12) {
      B[0] = Math.max(-3.2, B[0]);
    }
  } else if (C.ph === 'hit') {
    C.v[1] -= 9.8 * dt;
    B[0] += C.v[0] * dt;
    B[1] += C.v[1] * dt;
    B[2] += C.v[2] * dt;
    if (B[1] < 0.04) {
      B[1] = 0.04;
      C.v[1] = Math.abs(C.v[1]) * 0.45;
      C.v[0] *= 0.75;
      C.v[2] *= 0.75;
    }
    if (C.t > 0.5 && !C.sc) {
      C.sc = 1;
      C.runs += C.res;
      C.log.push(String(C.res));
      if (C.res > 3) {
        for (const p of C.men) p.st = 'cheer';
        SND.jingle('blip');
        UI.say(
          'Crowd',
          C.res === 6
            ? pickL(['SIXER!', 'Into the balcony! That aunty will not give it back!', 'Gone! Taxi for the ball!'])
            : 'FOUR! All along the ground!',
          1.8,
        );
      }
    }
    if (C.t > (C.res > 3 ? 2.1 : 1.4)) {
      C.sc = 0;
      C.ph = 'done';
      C.t = 0.5;
    }
  } else if (C.ph === 'done' && C.t > 1.0) cricNext();
  if (LIFE.pose && LIFE.pose.st === 'swing' && PL.person.at > 0.55) LIFE.pose.st = 'batidle';
  const q = P(B[0], B[2]);
  if (CRICM.ball) CRICM.ball.position.set(q[0], CURB + B[1], q[1]);
});
/* behind the batsman; a big hit is followed into the sky */
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    const C = CRIC.on;
    if (!C || PANEL.on) {
      uc(dt);
      return;
    }
    MOUSE.dx = MOUSE.dy = 0;
    const h = C.ph === 'hit',
      a = C.P(-4.6, -1.15),
      q = C.P(C.b[0], C.b[2]),
      t = h ? [q[0], CURB + C.b[1], q[1]] : (z => [z[0], CURB + 1.15, z[1]])(C.P(9, 0.2));
    if (!C.cl) {
      C.cl = t.slice();
    }
    for (let i = 0; i < 3; i++) C.cl[i] = damp(C.cl[i], t[i], h ? 7 : 5, dt);
    camera.position.set(a[0], CURB + 1.75, a[1]);
    camera.lookAt(...C.cl);
    if (Math.abs(camera.fov - 46) > 0.1) {
      camera.fov = CAM.fov = 46;
      camera.updateProjectionMatrix();
    }
    CAM.yaw = C.yaw;
    CAM.snap = true;
  };
  const at = attack;
  attack = function () {
    if (CRIC.on) {
      cricSwing();
      return;
    }
    at();
  };
}
HOOK.key.unshift(c => {
  if (!CRIC.on) return false;
  if (c === 'Escape' || c === 'KeyF') {
    cricEnd(true);
    return true;
  }
  if (c === 'KeyE' || c === 'Enter' || c === 'Space') return cricSwing();
  return ['KeyQ', 'KeyG', 'KeyI', 'KeyP', 'KeyM', 'Tab'].includes(c);
});
{
  const f = GAME.onFail;
  GAME.onFail = w => {
    if (CRIC.on) cricEnd(true);
    f && f(w);
  };
}
const pitchNear = () => {
  for (const p of PITCH) if (away(p[0], p[1]) < 5) return p;
  return null;
};
firstAct(() => {
  if (PL.on || CRIC.on || GAME.active || SIDE.on) return null;
  const p = pitchNear();
  return p ? { txt: 'Bat six balls', fn: () => cricStart(p[0], p[1], p[2]) } : null;
});
HAPPEN.push({
  k: 'cricket',
  w: 3,
  max: 120,
  when: h => h > 6 && h < 20,
  at: () => {
    for (let i = 0; i < 22; i++) {
      const s = evtSpot(20, 60, 0.8);
      if (!s) continue;
      const o = edgeAt(s[3].e, s[3].s, {}),
        a = Math.atan2(o.dx, o.dz) + (rng() < 0.5 ? PI : 0),
        n = Math.sin(a),
        c = Math.cos(a);
      let ok = true;
      for (let t = -5; t < 21 && ok; t += 1.3)
        for (const u of [-1, 1])
          if (distSolid(s[0] + n * t + c * u, s[1] + c * t - n * u, 0.35) || blockAt(s[0] + n * t + c * u, s[1] + c * t - n * u) < 0)
            ok = false;
      if (ok) return [s[0], s[1], a, s[3]];
    }
    return null;
  },
  run: function* (s) {
    const p = cast(s[0], s[1], s[2], { role: 'student', ty: 'youth', st: 'wave' });
    evtMark(p, 'Street cricket');
    yield () => dist(p) < 14;
    UI.say(
      'Boy with a bat',
      pickL(['Uncle! We are one player short! Six balls?', 'Taxi uncle! Can you bat, or only honk?']).replace('Boy', 'Man'),
      3,
    );
    let go = false;
    EVT.act = {
      p,
      txt: 'Bat six balls',
      r: 2.6,
      fn: () => {
        go = true;
      },
    };
    yield () => go;
    evtEnd();
    cricStart(s[0], s[1], s[2]);
  },
});
/* ---------- the wall of awards ---------- */
const AWARD = { got: {}, off: false },
  AWARDS = [
    ['bohni', 'Bohni', 'भवानी', 'Drive your first paying passenger', () => GAME.stats.fares > 0],
    ['meter', 'The meter never sleeps', 'मीटर डाऊन', 'Twenty-five fares', () => GAME.stats.fares > 24],
    ['half', 'Half the city', 'अर्धी मुंबई', 'Win back three neighbourhoods', () => TURF.filter(t => t.own).length > 2],
    ['all', 'Six out of six', 'आपली मुंबई', 'Win back all six neighbourhoods', () => TURF.every(t => t.own)],
    ['necklace', 'Once round the necklace', 'नेकलेस', 'Finish the Necklace Night Race', () => RACE.best > 0],
    ['racer', 'Nobody asked for the tea', 'पहिला नंबर', 'Finish all three street races', () => COURSES.every(c => sideN(c.k) > 0)],
    ['honest', 'Honest work', 'मेहनत', 'Ten jobs on the side', () => GIGS.reduce((a, J) => a + sideN(J.k), 0) > 9],
    ['every', 'Jack of all trades', 'सगळं येतं', 'Every kind of side job at least once', () => GIGS.every(J => sideN(J.k) > 0)],
    ['tif10', 'Lunch is found', 'डबेवाला', 'Ten lost tiffins', () => tiffN() > 9],
    ['tif40', 'Red dot, yellow dot', 'चाळीस डबे', 'All forty lost tiffins', () => tiffN() > 39],
    ['ramp', 'Horn OK, wings OK', 'भरारी', 'Fly off a ramp and land', () => Object.keys(RAMP.done).length > 0],
    ['ramps', 'Air traffic', 'आकाशवाणी', 'Every ramp in the city', () => Object.keys(RAMP.done).length >= RAMPS.length],
    ['far', 'Longer than a local train', 'लांब उडी', 'Fly twenty-five metres', () => RAMP.best >= 25],
    ['bat', 'Selected at last', 'फलंदाज', 'Twenty runs in six balls', () => CRIC.best > 19],
    ['six', 'Six sixes', 'सहा षटकार', 'Thirty-six runs in six balls', () => CRIC.best > 35],
    ['garage', 'Papers in your name', 'मालक', 'Own a second vehicle', () => GARAGE.list.length > 0],
    ['fleet', 'Fleet owner', 'ताफा', 'Own six vehicles', () => GARAGE.list.length > 5],
    [
      'tuned',
      'Rustom’s masterpiece',
      'उस्तादी',
      'One vehicle with the best of everything',
      () => [GARAGE.own, ...GARAGE.list].some(r => ['eng', 'brk', 'tyr', 'sus'].every(k => (r.up[k] || 0) >= PARTS[k].p.length)),
    ],
    [
      'gifts',
      'A generous hand',
      'दिलदार',
      'Give presents worth a thousand rupees',
      () => Object.values(LIFE.gifts).reduce((a, b) => a + b, 0) >= 1000,
    ],
    ['foodie', 'Eats out', 'खवय्या', 'Twenty-five things eaten or drunk', () => LIFE.meals > 24],
    ['helper', 'Good neighbour', 'माणुसकी', 'Help in ten street happenings', () => Object.values(EVT.n).reduce((a, b) => a + b, 0) > 9],
    ['walk', 'Who needs a taxi', 'पायपीट', 'Walk ten kilometres', () => (PHONE.wm || 0) > 1e4],
    ['drive', 'A hundred on the clock', 'शंभर किलोमीटर', 'Drive a hundred kilometres', () => (PHONE.km || 0) > 1e5],
    ['photo', 'The city through your eyes', 'छायाचित्रकार', 'Take ten pictures', () => (LIFE.pics || 0) > 9],
    ['wanted', 'Famous for the wrong reasons', 'पाच तारे', 'Five stars at once', () => (PHONE.top || 0) > 4],
    ['lakh', 'Lakhpati', 'लखपती', 'One lakh rupees in hand', () => PL.money >= 1e5],
    ['legend', 'Legend of the meter', 'मीटरचा राजा', 'The highest standing in the union', () => rankI() >= RANKS.length - 1],
  ];
let awT = 3;
HOOK.sim.push(dt => {
  if ((awT -= dt) > 0) return;
  awT = 2;
  if (AWARD.off || GAME.fade || PANEL.on) return;
  for (const [k, n, d, , f] of AWARDS)
    if (!AWARD.got[k]) {
      let ok = false;
      try {
        ok = f();
      } catch (e) {}
      if (!ok) continue;
      AWARD.got[k] = 1;
      UI.banner(d, n);
      UI.toast('Award ' + Object.keys(AWARD.got).length + ' of ' + AWARDS.length);
      SND.jingle('win');
      respect(2);
      saveSoon();
      return;
    }
});
/* ---------- magic words, typed on the phone ---------- */
const near_ = (r, f) => {
    for (const p of PEDS) if (away(p.x, p.z) < r && p.st !== 'down' && !p.cop && !p.foe) f(p);
  },
  rideNow = (t, n) => {
    if (!VEH[t]) return 'Not in stock today.';
    const s = roadSpot(PL.x + Math.sin(PL.yaw) * 7, PL.z + Math.cos(PL.yaw) * 7, 60, 5);
    vehiclesNear(s.x, s.z, 5, v => {
      if (v !== PL.on && !v.keep) v.gone = true;
    });
    const v = newVeh(t, s.x, s.z, s.yaw, { ai: 'parked', lights: 0.4 });
    v.y0 = v.y = groundAt(s.x, s.z, 30);
    VEHS.push(v);
    return n;
  };
const MAGIC = {
  VADAPAV: [
    'Health and breath full',
    () => {
      PL.hp = 100;
      PL.st = 100;
      return 'Fuel of champions. With extra chutney.';
    },
  ],
  KUBER: [
    'Ten thousand rupees',
    () => {
      deal('A gift from above', -10000);
      return 'Ten thousand. Do not tell your landlord.';
    },
  ],
  CHALLAN: [
    'The police lose interest',
    () => {
      shakeOff();
      WANTED.heat = 0;
      return 'Fine paid. In samosas.';
    },
  ],
  TOOFAN: [
    'Storm',
    () => {
      WX.auto = false;
      WX.target = 1;
      return 'June has come early.';
    },
  ],
  DHOOP: [
    'Dry weather',
    () => {
      WX.auto = false;
      WX.target = 0;
      return 'Hang out the washing. Quick.';
    },
  ],
  RAAT: [
    'Night',
    () => {
      setHour(21.8);
      return 'Good night. Said nobody in this city, ever.';
    },
  ],
  SUBAH: [
    'Morning',
    () => {
      setHour(7.4);
      return 'The milk is already late.';
    },
  ],
  LEZIM: [
    'Everybody dances',
    () => {
      near_(45, p => {
        if (p.dz) return;
        const b = p.brain,
          h = p.hold;
        p.dz = 1;
        p.hold = true;
        p.brain = (q, dt) => {
          q.sp = 0;
          q.st = 'dance';
          if ((q.dzt = (q.dzt || 0) + dt) > 22) {
            q.brain = b;
            q.hold = h;
            q.dz = q.dzt = 0;
            q.st = 'idle';
          }
        };
      });
      playTune('baraat', PL.x, PL.z, 60);
      setTimeout(() => {
        if (!EVT.on) playTune(null);
      }, 21000);
      return 'Hands up! Even you, constable.';
    },
  ],
  PAHELWAN: [
    'Fists like a wrestler',
    () => {
      addMod('hit', 4, 300, 'A wrestler’s arms');
      return 'Milk, almonds, four hundred push-ups. Done.';
    },
  ],
  CHANDRA: [
    'Jump like on the moon',
    () => {
      addMod('jump', 1.9, 300, 'Moon shoes');
      addMod('hurt', 0.3, 300, 'Soft landing');
      return 'One small step for a taxi driver.';
    },
  ],
  EXPRESS: [
    'Very fast feet',
    () => {
      addMod('run', 1.6, 300, 'Express legs');
      addMod('st', 1, 300, 'Endless breath');
      return 'Next stop: everywhere.';
    },
  ],
  CHHOTE: [
    'Small people',
    () => {
      near_(70, p => {
        if (!p.o.sz0) p.o.sz0 = p.o.size || 1;
        p.o.size = p.o.sz0 * (p.o.size < 0.7 ? 1 : 0.55);
      });
      return 'Mind your feet.';
    },
  ],
  RICKSHAW: ['A rickshaw', () => rideNow('auto', 'Three wheels, freshly squeezed.')],
  PHATPHATI: ['A motorcycle', () => rideNow('bike', 'Phat phat phat phat.')],
  SETHJI: ['A big sedan', () => rideNow('sedan', 'The seth is at lunch. You have an hour.')],
  DOUBLEDECKER: ['A bus', () => rideNow('bus', 'Upstairs seats are free.')],
  BARAAT: [
    'A wedding, now',
    () => {
      const E = HAPPEN.find(e => e.k === 'baraat');
      evtEnd();
      for (let i = 0; i < 6; i++) {
        const s = E.at();
        if (s) {
          evtStart(E, s);
          return 'You are invited. Everybody is.';
        }
      }
      return 'The street is too narrow for so much joy.';
    },
  ],
  NAKSHA: [
    'All tiffins on the map',
    () => {
      tiffinHint(40);
      return 'Pencil crosses everywhere.';
    },
  ],
};
/* using one closes the wall of awards until the next visit */
function sayWord(w) {
  const q = MAGIC[w.toUpperCase().replace(/[^A-Z]/g, '')];
  if (!q) return null;
  if (!GAME.done && !window.TESTING) {
    AWARD.off = true;
  }
  const r = q[1]();
  SND.jingle('blip');
  return r;
}
HOOK.save.finds = {
  get: () => ({ t: TIFF.got, h: TIFF.hint, r: RAMP.done, rb: RAMP.best, c: CRIC.best, a: AWARD.got, e: EVT.n }),
  set: v => {
    v = v || {};
    TIFF.got = v.t || {};
    TIFF.hint = v.h || {};
    RAMP.done = v.r || {};
    RAMP.best = v.rb || 0;
    CRIC.best = v.c || 0;
    AWARD.got = v.a || {};
    EVT.n = v.e || {};
    TIFF.near = null;
  },
};
HOOK.load.push(() => {
  STATX.push(() => ['Lost tiffins', tiffN() + ' of ' + TIFF.at.length]);
  STATX.push(() => ['Longest flight', RAMP.best ? RAMP.best.toFixed(1) + ' m' : 'not yet']);
  STATX.push(() => ['Best six balls', CRIC.best ? CRIC.best + ' runs' : 'not yet']);
});
