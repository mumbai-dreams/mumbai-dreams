/* ============================================================
   16i  MEGH MAHAL, its life: the near parts are made in small slices when somebody comes close, real trees stand in the gardens, cars turn
        slowly behind the glass of the garage, guards keep the gate, the family's car comes and goes, guests sign the visitors' book and
        ride from garden to garden up to the roof. Nothing in the house can be opened or taken
   ============================================================ */
const TWL = {
  tr: [],
  cars: [],
  gu: [],
  bed: null,
  men: null,
  sh: null,
  gk: 0,
  gw: 0,
  leaf: [],
  ls: [],
  door: null,
  dk: 0,
  dw: 0,
  guest: false,
  said: 0,
  car: { v: null, st: 'home', t: 18, s: 0, P: null, wait: 0 },
  t: 0,
};
/* ---------- made once, at the start ---------- */
/* the trees of the ground and of every garden, one kind to a draw call */
function twTrees() {
  const c = new C3(),
    put = (t, L) =>
      treeGeo(t).forEach((g, i) => {
        const m = new THREE.InstancedMesh(g, i ? MAT.leaf : MAT.kit, L.length);
        if (i) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 3), 3);
        L.forEach(([x, y, z, s], j) => {
          const q = twW(x, z),
            h = hash(j * 17 + t * 5);
          _eu.set(0, TWR.yaw + (t === 2 ? (h - 0.5) * 0.5 : h * 6), 0, 'YXZ');
          m.setMatrixAt(j, _m4.compose(_ps.set(q[0], y + CURB, q[1]), _qt.setFromEuler(_eu), _sc.set(s, s * (0.94 + 0.12 * h), s)));
          if (i) {
            c.setRGB(0.86 + 0.2 * h, 0.92 + 0.12 * hash(j * 7 + 1), 0.8 + 0.2 * h);
            m.instanceColor.setXYZ(j, c.r, c.g, c.b);
          }
        });
        m.castShadow = m.receiveShadow = true;
        m.userData.lm = 'tower trees';
        m.computeBoundingSphere();
        m.visible = false;
        scene.add(m);
        TWL.tr.push(m);
      });
  put(
    2,
    TPALM.map(([x, z]) => [x, 0, z, 0.97]),
  );
  put(4, TTREE);
}
/* one half of the gate: bronze bars under a rising rail, half a peacock's fan in gold. Its outer post at x = 0, s = which way it reaches. Both halves run on wheels behind the wall to the left, the right one twice as far:
   leaves that swing would sweep through the ring round the fountain or through a car that waits */
function twLeafGeo(s) {
  const g = new GB(9000),
    L = 4.54,
    top = u => 2.35 + 0.85 * smooth(0, 1, u),
    T = (P, r, n = 5, r1) =>
      g.tube(
        P.map(([x, y, z]) => [x * s, y, z || 0]),
        r,
        n,
        r1,
      );
  g.mat(K.metal, [0.21, 0.118, 0.055], 0.34, 0.85);
  {
    const R = [];
    for (let i = 0; i <= 10; i++) R.push([(L * i) / 10, top(i / 10)]);
    T(R, 0.055, 6);
    T(
      R.map(p => [p[0], p[1] - 0.26]),
      0.022,
      4,
    );
  }
  T(
    [
      [0, 0.06],
      [0, 2.4],
    ],
    0.07,
    7,
  );
  T(
    [
      [L, 0.1],
      [L, top(1)],
    ],
    0.05,
    6,
  );
  T(
    [
      [0, 0.14],
      [L, 0.14],
    ],
    0.05,
    6,
  );
  T(
    [
      [0, 0.52],
      [L, 0.52],
    ],
    0.03,
    5,
  );
  for (let i = 1; i < 24; i++) {
    const x = (L * i) / 24;
    T(
      [
        [x, 0.14],
        [x, top(i / 24) - 0.02],
      ],
      0.015,
      4,
    );
  }
  g.mat(K.brass, 0xdca648, 0.35, 0.9);
  for (let i = 1; i < 24; i++) {
    const x = (L * i) / 24,
      y = top(i / 24);
    T(
      [
        [x, y, 0],
        [x, y + 0.16, 0],
      ],
      0.026,
      4,
      0.002,
    );
  }
  /* the fan: six feathers from the lock */ const C = [L - 0.05, 0.62];
  for (let i = 0; i < 6; i++) {
    const a = (-(i + 0.35) / 6) * PI * 0.5,
      l = 1.92 + 0.12 * i,
      P = [];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      P.push([C[0] + Math.sin(a * (0.75 + 0.25 * t)) * (0.25 + l * t), C[1] + Math.cos(a * (0.75 + 0.25 * t)) * (0.25 + l * t) * 0.98, 0]);
    }
    g.mat(K.brass, 0xdca648, 0.35, 0.9);
    T(P, 0.026, 5, 0.014);
    const e = P[4];
    g.push();
    g.sub(e[0] * s, e[1], 0, 0);
    twEye(g, 0.185, 12);
    g.pop();
    for (let k = 1; k < 4; k++)
      for (const q of [-1, 1]) {
        const p = P[k],
          b = a + q * 0.55;
        g.mat(K.brass, 0xc99a44, 0.4, 0.85);
        T([p, [p[0] + Math.sin(b) * 0.3, p[1] + Math.cos(b) * 0.3, 0]], 0.01, 3);
      }
  }
  g.mat(K.brass, 0xdca648, 0.35, 0.9);
  g.lathe(
    0,
    0,
    [
      [0.1, 2.4],
      [0.12, 2.46],
      [0.05, 2.56],
      [0.1, 2.66],
      [0.01, 2.78],
    ],
    8,
  );
  g.mat(K.metal, [0.12, 0.1, 0.09], 0.4, 0.8);
  for (const x of [0.4, L - 0.4]) {
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(x * s, 0.075, -0.025));
    g.lathe(
      0,
      0,
      [
        [0.01, 0],
        [0.075, 0],
        [0.075, 0.05],
        [0.01, 0.05],
      ],
      12,
    );
    g.mtx(null);
    g.pop();
  }
  return g.geo();
}
/* the shutter of the car lift: ribs of bronze with a line of small lights */
function twDoorGeo() {
  const g = new GB(2000);
  for (let i = 0; i < 15; i++) {
    g.mat(K.metal, [0.24, 0.135, 0.062], 0.34, 0.85);
    g.box(-2.78, i * 0.305, -0.05, 2.78, i * 0.305 + 0.285, 0.05);
    g.mat(K.metal, [0.1, 0.06, 0.03], 0.5, 0.7);
    g.box(-2.78, i * 0.305 + 0.285, -0.03, 2.78, i * 0.305 + 0.305, 0.03, 'lr');
  }
  g.mat(K.ceramic, 0xffd9a0, 0.5, 0, 0.35);
  g.box(-2.6, 0.06, 0.05, 2.6, 0.1, 0.056, 'bdlrt');
  return g.geo();
}
/* the name on the wall: letters cut into brass. An own small picture on the material of the shop boards */
function twPlate() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 192;
  const x = c.getContext('2d'),
    G = x.createLinearGradient(0, 0, 768, 192);
  for (const [k, q] of [
    [0, '#b98a3c'],
    [0.35, '#e2bd6c'],
    [0.6, '#c99a48'],
    [1, '#a97a32'],
  ])
    G.addColorStop(k, q);
  x.fillStyle = G;
  x.fillRect(0, 0, 768, 192);
  x.strokeStyle = '#4a2f12';
  x.lineWidth = 3;
  x.strokeRect(9, 9, 750, 174);
  x.lineWidth = 1.5;
  x.strokeRect(17, 17, 734, 158);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const cut = (t, f, X, Y) => {
    x.font = f;
    x.fillStyle = 'rgba(255,238,190,.75)';
    x.fillText(t, X + 1.5, Y + 2);
    x.fillStyle = '#3a220c';
    x.fillText(t, X, Y);
  };
  cut('MEGH MAHAL', "62px 'Yatra One',serif", 416, 66);
  cut('मेघ महाल', "58px 'Yatra One',serif", 416, 134);
  /* a feather's eye beside it */ for (const [r, q] of [
    [44, '#5a3a14'],
    [38, '#e6c06a'],
    [30, '#1d8d88'],
    [16, '#22327e'],
  ]) {
    x.fillStyle = q;
    x.beginPath();
    x.ellipse(92, 88, r * 0.82, r, 0, 0, TAU);
    x.fill();
  }
  x.strokeStyle = '#5a3a14';
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(92, 130);
  x.quadraticCurveTo(94, 152, 84, 168);
  x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = MAT.sign.clone();
  m.onBeforeCompile = MAT.sign.onBeforeCompile;
  m.customProgramCacheKey = MAT.sign.customProgramCacheKey;
  m.map = t;
  const S = new SB();
  S.add(-8.6, 0.9, TWR.zf + 0.262, 1, 0, 1.72, 0.43, [0, 0, 1, 1], 0.1);
  /* and once more on two posts at the mouth of the lane, for those who come up from the beach */ S.add(
    6.6,
    2.55,
    94.5 + 0.035,
    1,
    0,
    1.3,
    0.325,
    [0, 0, 1, 1],
    0.3,
  );
  S.add(6.6, 2.55, 94.5 - 0.035, -1, 0, 1.3, 0.325, [0, 0, 1, 1], 0.3);
  const g = S.geo(),
    p = g.attributes.position.array,
    n = g.attributes.normal.array;
  for (let i = 0; i < p.length; i += 3) {
    const q = twW(p[i], p[i + 2]),
      a = n[i],
      b = n[i + 2];
    p[i] = q[0];
    p[i + 1] += CURB;
    p[i + 2] = q[1];
    n[i] = a * TWR.c + b * TWR.s;
    n[i + 2] = -a * TWR.s + b * TWR.c;
  }
  g.computeBoundingSphere();
  const M = new THREE.Mesh(g, m);
  M.matrixAutoUpdate = false;
  M.receiveShadow = true;
  M.userData.lm = 'tower name';
  scene.add(M);
  TWL.plate = M;
  {
    const g = new GB(300).at(TWR.x, CURB, TWR.z, TWR.yaw);
    g.mat(K.metal, [0.22, 0.125, 0.058], 0.34, 0.85);
    for (const e of [-1.05, 1.05]) {
      g.lathe(
        6.6 + e,
        94.5,
        [
          [0.1, 0],
          [0.1, 0.1],
          [0.045, 0.16],
          [0.04, 2.98],
          [0.07, 3.02],
          [0.01, 3.12],
        ],
        8,
      );
      const q = twW(6.6 + e, 94.5);
      addPost(q[0], q[1], 0.08, 3);
    }
    g.box(5.24, 2.17, 94.475, 7.96, 2.93, 94.525);
    const m = new THREE.Mesh(g.geo(), MAT.kit);
    m.castShadow = m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.userData.lm = 'tower signpost';
    scene.add(m);
    TWL.post = m;
  }
}
/* where feet stop: walls, stone troughs, shafts on the floors in the open air (cars and the helicopter have solids of their own, see 09d) */
function twFeet() {
  const B = (x0, z0, x1, z1, y0, y1, r = 0) => {
    const q = twW((x0 + x1) / 2, (z0 + z1) / 2);
    return bodySolid(q[0], q[1], (x1 - x0) / 2, (z1 - z0) / 2, TWR.yaw + r, y1 + CURB, y0 + CURB);
  };
  for (const d of TD_) {
    const x = d.cx || 0,
      z = d.cz || 0,
      w = d.hw - 0.55,
      e = d.hd - 0.55,
      y = d.y,
      r = d.r,
      h = y + 1.12;
    if (d.k === 'pool') {
      B(-22, z - e - 0.5, -21, 9.2, y - 0.4, h);
      B(-8.2, z + e - 0.5, x + w, z + e + 0.5, y - 0.4, h);
      B(-22.6, 9.2, -22.3, 16.4, y - 1, y + 0.55);
      B(-22.6, 16.2, -8.2, 16.5, y - 1, y + 0.55);
    } else {
      B(x - w - 0.5, z - e + r - 1.3, x - w + 0.5, z + e - r + 1.3, y - 0.4, h);
      B(x - w + r - 1.3, z + e - 0.5, x + w - r + 1.3, z + e + 0.5, y - 0.4, h);
    }
    B(x + w - 0.5, z - e + r - 1.3, x + w + 0.5, z + e - r + 1.3, y - 0.4, h);
    B(x - w + r - 1.3, z - e - 0.5, x + w - r + 1.3, z - e + 0.5, y - 0.4, h);
    for (const [a, b] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      if (d.k === 'pool' && a < 0 && b > 0) continue;
      const X = x + a * (d.hw - r + (r - 0.55) * 0.7071),
        Z = z + b * (d.hd - r + (r - 0.55) * 0.7071);
      B(X - r * 0.58, Z - 0.5, X + r * 0.58, Z + 0.5, y - 0.4, h, (a * b * PI) / 4);
    }
    if (d.top) {
      const up = Object.values(TV_).find(v => v.y0 === d.top),
        sx = Math.min(d.hw, up.hw) - 2.2,
        sz = Math.min(d.hd, up.hd) - 1.9,
        cx = (x + (up.cx || 0)) / 2,
        cz = (z + (up.cz || 0)) / 2;
      for (const [a, b] of [
        [-0.8, 0.86],
        [0.8, 0.86],
        [-0.8, -0.86],
        [0.8, -0.86],
        [0, 0.9],
      ]) {
        const q = twW(cx + a * sx, cz + b * sz);
        bodySolid(q[0], q[1], 0.24, 0.24, 0, y + 3 + CURB, y + CURB, 0.24);
      }
    }
  }
  for (const c of TCORE) B(c[0], c[1], c[2], c[3] + 0.14, 11.4, c[4]);
  {
    const v = TV_.lounge;
    for (const [a, c] of [
      [1, 0.42],
      [0.76, 0.78],
      [0.42, 1],
    ])
      B(v.cx - v.hw * a, v.cz - v.hd * c, v.cx + v.hw * a, v.cz + v.hd * c, v.y0, v.y1);
  }
  B(-2.5, 5.2, 2.5, 8.5, 116.6, 121.5);
  const y = TPAD.y;
  B(-1.9, -11.2, 1.9, -7.55, y - 1, y + 3.6);
  for (const s of [-1, 1]) B(s * 1.9 - 0.1, -7.6, s * 1.9 + 0.1, -5.9, y - 0.4, y + 1.1);
}
/* a machine of its own stands on the roof, like on the other pads (14d builds, marks and refills whatever is on this list) */
{
  const [x, z] = twW(TPAD.x, TPAD.z + 1.2);
  PADS.push({ id: 'tower', name: 'Megh Mahal helipad', heli: 'civil', x, z, yaw: TWR.yaw + PI / 2, y: TPAD.y + CURB });
}
/* stops of the lift: garden, height, where one steps out (house frame) */
const TSTOPS = [
  ['Lift up to the swing garden', 28.4],
  ['Lift up to the pool garden', 58.2],
  ['Lift up to the hanging garden', 80.8],
  ['Lift up to the garden of lamps', 116.6],
  ['Lift up to the roof', TPAD.y],
];
/* who else is up there: house frame x, z, which way he looks, who, what he does */
const TGUESTS = [
  [
    [11.8, 11.6, 0.2, 'saree', 'idle'],
    [12.7, 11.4, -0.5, 'kurta', 'talk'],
    [-14.2, -1.5, 1.2, 'sweeper', 'broom'],
  ],
  [
    [5.6, 13.4, 0.1, 'modern', 'idle'],
    [6.5, 13.3, -0.5, 'office', 'listen'],
    [-6.4, 5.6, -1.9, 'tourist', 'idle'],
  ],
  [
    [-9.8, 10.6, -0.3, 'tourist', 'idle'],
    [3.0, 11.4, 0.2, 'officeF', 'idle'],
    [12.8, -2, 1.5, 'sweeper', 'broom'],
  ],
  [
    [-1.7, 10.9, PI, 'saree', 'idle'],
    [1.8, 11.1, PI, 'ajoba', 'idle'],
  ],
  [[6.4, 6.6, 0.8, 'guard', 'idle']],
];
function twGuests(i) {
  const L = TWL.gu;
  while (L.length) {
    const p = L.pop();
    if (p.st !== 'down') {
      p.keep = p.hold = false;
      p.gone = 1;
    }
  }
  for (const [x, z, a, role, st] of TGUESTS[i] || []) {
    const q = twW(x, z),
      p = extra(q[0], q[1], TWR.yaw + a, { role, st, stay: 1 });
    p.y = (i === 4 ? TPAD.y : TSTOPS[i][1]) + CURB;
    L.push(p);
  }
}
function twRide(i) {
  TWL.guest = true;
  twGuests(i);
  if (i === 3) SND.shot && SND.shot('bell_temple', { g: 0.16, at: 1.6, lp: 3200, bus: 'amb', cat: 'amb' });
  if (i < 0) {
    const q = twW(5, 16.6);
    return liftTo(q[0], q[1], CURB, TWR.yaw);
  }
  const y = TSTOPS[i][1] + CURB,
    q = i === 4 ? twW(0, -5.9) : twW(-7.1, -4.0);
  liftTo(q[0], q[1], y, TWR.yaw);
}
ACT1.push(() => {
  const l = twL(PL.x, PL.z);
  if (Math.abs(l[0]) > 34 || Math.abs(l[1]) > 46) return;
  const y = PL.y - CURB,
    at = (x, z, r = 1.9) => hyp(l[0] - x, l[1] - z) < r,
    hot = WANTED.stars > 0;
  if (y < 1.6) {
    /* the hall is only for looking in; the lift for guests stands behind its doors */ if (
      l[0] > 2.8 &&
      l[0] < 7.2 &&
      l[1] > 12 &&
      l[1] < 14.3
    )
      return hot ? null : { txt: TSTOPS[0][0], fn: () => twRide(0) };
    if (!hot && TWL.gw < 1 && l[1] > TWR.zf && at(8, TWR.zf + 1.1, 2.3)) return { txt: "Sign the visitors' book", fn: twSign };
    return;
  }
  for (let i = 0; i < 5; i++) {
    if (Math.abs(y - TSTOPS[i][1]) > 1.2) continue;
    if (i === 4) return at(0, -6.6, 2.1) ? { txt: 'Lift down to the gate', fn: () => twRide(-1) } : undefined;
    if (at(-7.1, -4.4)) return { txt: TSTOPS[i + 1][0], fn: () => twRide(i + 1) };
    if (at(7, -4.2)) return { txt: 'Lift down to the gate', fn: () => twRide(-1) };
  }
});
/* from the driver's seat: the guard opens for a car that waits at the gate */
HOOK.act.push(() => {
  const v = PL.on;
  if (!v || v.S.craft || TWL.gw || WANTED.stars > 0 || Math.abs(v.v) > 2) return null;
  const l = twL(v.x, v.z);
  return Math.abs(l[0]) < 5 && l[1] > TWR.zf + 1 && l[1] < TWR.zf + 22 ? { txt: 'Ask the guard to open', fn: twSign } : null;
});
const TGUARD = [
  'Good. The garden is open to guests, day and night.',
  'Please keep to the left, bhau. The fountain does not move.',
  'Name, time, purpose. "To look." Everybody writes that.',
  'The birds are made of stone. People still bring them rice.',
  'Take the lift from garden to garden. Leave the flowers where they are.',
];
function twSign() {
  TWL.gw = 1;
  TWL.hold = GAME.t + 11;
  TWL.guest = true;
  UI.say('Guard', TGUARD[TWL.said++ % TGUARD.length]);
  const g = TWL.men && TWL.men[0];
  if (g && !g.gone && g.st !== 'down' && typeof MINDS !== 'undefined' && MINDS.gesture) MINDS.gesture(g, 'namaste');
}
/* ---------- the family's car ---------- */
const TWIN = [
    [-1.95, 64],
    [-1.95, 46],
    [-1.0, 39.6],
    [-2.6, 35.6],
    [-6.4, 31.4],
    [-8.1, 26.8],
    [-9.6, 21.8],
    [-12.6, 16.4],
    [-13.4, 12.4],
    [-13.4, 8.2],
  ],
  TWOUT = [
    [-13.4, 8.2],
    [-13.4, 13],
    [-12.2, 17],
    [-9.4, 22.4],
    [-8.0, 27.0],
    [-6.2, 31.6],
    [-2.4, 35.4],
    [0.6, 39.4],
    [1.95, 47],
    [1.95, 62],
  ];
/* a smooth line through the points, a place every half metre, and how fast a chauffeur takes each of them */
function twLine(P) {
  const L = [],
    q = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      c = P[i + 1],
      d = P[Math.min(P.length - 1, i + 2)],
      n = Math.max(2, Math.round(hyp(c[0] - b[0], c[1] - b[1]) / 0.5));
    for (let k = i ? 1 : 0; k <= n; k++) L.push([q(a[0], b[0], c[0], d[0], k / n), q(a[1], b[1], c[1], d[1], k / n), 0, 0]);
  }
  for (let i = 1; i < L.length; i++) L[i][2] = L[i - 1][2] + hyp(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
  for (let i = 0; i < L.length; i++) {
    const j = clamp(i, 4, L.length - 5),
      a = L[j - 4],
      b = L[j],
      c = L[j + 4],
      t = Math.abs(wrapA(Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1]))) / Math.max(0.5, (c[2] - a[2]) / 2);
    L[i][3] = Math.min(L[i][1] > 44 ? 6.5 : L[i][1] < 15 ? 1.7 : 3.4, Math.sqrt(1.5 / Math.max(0.02, t)));
  }
  return L;
}
function twOn(L, s) {
  let i = clamp(Math.floor(s / 0.5), 0, L.length - 2);
  while (i < L.length - 2 && L[i + 1][2] < s) i++;
  while (i > 0 && L[i][2] > s) i--;
  const a = L[i],
    b = L[i + 1],
    t = sat((s - a[2]) / (b[2] - a[2] || 1));
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[3], b[3], t)];
}
/* something in the way? Vehicles (three rounds each), you, people, measured along the line he will really drive */
function twWay(v, D) {
  const C = TWL.car,
    L = C.L,
    S = v.S,
    Q = [],
    put = (x, z, r, who) => {
      const l = twL(x, z),
        m = twL(v.x, v.z);
      if (hyp(l[0] - m[0], l[1] - m[1]) < D + S.hl + 5) Q.push([l[0], l[1], r, who]);
    };
  C.blk = null;
  vehiclesNear(v.x, v.z, D + 8, q => {
    if (q === v || q.gone || Math.abs(q.y0 - v.y0) > 2) return;
    const s = Math.sin(q.yaw),
      c = Math.cos(q.yaw),
      e = Math.max(0, q.S.hl - q.S.hw);
    for (const k of [-1, 0, 1]) put(q.x + s * e * k, q.z + c * e * k, q.S.hw, q);
  });
  if (!PL.on && PL.y < 2) put(PL.x, PL.z, 0.45);
  for (const p of PEDS) if (Math.abs(p.x - v.x) + Math.abs(p.z - v.z) < D + 9 && p.y < 2 && !p.inV) put(p.x, p.z, 0.35);
  if (!Q.length || !L) return 1e9;
  const end = L[L.length - 1][2];
  for (let s = S.hl - 0.4; s < S.hl + D + 0.1; s += 0.4) {
    const a = C.s + s,
      p = twOn(L, Math.min(a, end));
    if (a > end) {
      const b = twOn(L, end - 1),
        u = a - end;
      p[0] += (p[0] - b[0]) * u;
      p[1] += (p[1] - b[1]) * u;
    }
    for (const q of Q)
      if (hyp(q[0] - p[0], q[1] - p[1]) < S.hw + q[2] + 0.28) {
        C.blk = q[3] || null;
        return s - S.hl;
      }
  }
  return 1e9;
}
/* back among the other cars: on the lane with the driver every car has. d = -1 down to the junction, 1 up to the gate */
function twToLane(v, d) {
  const e = twEdge(867),
    l = twL(v.x, v.z);
  if (!e) {
    v.gone = true;
    return;
  }
  Object.assign(v, {
    ai: 'lane',
    keep: false,
    e,
    d,
    k: 0,
    s: clamp(d < 0 ? l[1] - 44 : 99 - l[1], 0.5, e.len - 0.5),
    off: laneOff(e, 0),
    tOff: laneOff(e, 0),
    fac: 0.9,
    nx: nextLane(e, d),
    nerve: 0.3,
    load: 0.2,
    turn: 0,
  });
  v.vx = Math.sin(v.yaw) * v.v;
  v.vz = Math.cos(v.yaw) * v.v;
}
function twCarNew(st, P) {
  const [x, z] = twW(...P[0]),
    c = twW(...P[1]),
    v = newVeh('luxe', x, z, Math.atan2(c[0] - x, c[1] - z), {
      ai: 'twcar',
      keep: true,
      noEnter: true,
      driver: srgb('#f2f0ea'),
      paint: srgb('#4a0f1c'),
      hp: 100,
      id: 4242,
      sign: 0,
    });
  v.y = v.y0 = groundAt(x, z, 1);
  VEHS.push(v);
  const C = TWL.car;
  C.v = v;
  C.s = 0;
  C.wait = 0;
  C.st = st;
  C.L = twLine(P);
  return v;
}
function twCarStep(dt, d) {
  const C = TWL.car;
  let v = C.v;
  C.t -= dt;
  const at = q => {
    C.v = null;
    C.st = q;
    C.t = 45 + rng() * 80;
  };
  if (v && (v.gone || v.wrecked || v.dead || (v.ai !== 'twcar' && C.st !== 'come'))) {
    v.keep = false;
    v.noEnter = false;
    TWL.dw = 0;
    at('away');
    return;
  }
  if (C.st === 'home') {
    if (C.t > 0 || d > 240) return;
    TWL.dw = 1;
    if (TWL.dk > 0.96) {
      v = twCarNew('out', TWOUT);
      v.lights = 1;
    }
    return;
  }
  if (C.st === 'away') {
    /* it comes up the lane like any other car, and is only made where nobody sees it */ if (
      C.t > 0 ||
      d > 230 ||
      GAME.war ||
      (TWL.men && TWL.men.some(p => p.st === 'down'))
    )
      return;
    const e = twEdge(692),
      a = twW(0, 150),
      n = hyp(a[0] - camera.position.x, a[1] - camera.position.z);
    if (!e || !goneFrom(a[0], a[1], n) || n < 30) {
      C.t = 1.5;
      return;
    }
    let free = true;
    vehiclesNear(a[0], a[1], 12, q => {
      free = free && hyp(q.x - a[0], q.z - a[1]) > 9;
    });
    if (!free) {
      C.t = 1;
      return;
    }
    v = putOnLane('luxe', e, -1, 0, 1.5);
    Object.assign(v, { noEnter: true, driver: srgb('#f2f0ea'), paint: srgb('#4a0f1c'), id: 4242, sign: 0, nx: { e: twEdge(867), d: 1 } });
    VEHS.push(v);
    C.v = v;
    C.st = 'come';
    C.t = 60;
    return;
  }
  if (C.st === 'come') {
    if (v.ai !== 'lane' || C.t < 0) {
      v.noEnter = false;
      at('away');
      return;
    }
    const l = twL(v.x, v.z);
    if (v.e.i !== 867 && v.nx && v.nx.e.i !== 867 && v.e.i === 692) v.nx = { e: twEdge(867), d: 1 };
    if (v.e.i === 867 && v.d > 0 && l[1] < 63.5) {
      C.L = twLine(TWIN);
      C.L.o = l[0] - TWIN[0][0];
      C.s = C.s0 = Math.max(0, TWIN[0][1] - l[1]);
      C.st = 'in';
      C.wait = 0;
      v.ai = 'twcar';
      v.keep = true;
      v.vx = v.vz = 0;
      v.turn = 0;
    }
    return;
  }
  if (!v) return;
  const L = C.L,
    end = L[L.length - 1][2],
    p = twOn(L, C.s),
    l = twL(v.x, v.z),
    out = C.st === 'out';
  /* speed: the bend under the wheels and those he sees coming, then whatever stands in the way */ let want = 9;
  for (let k = 0; k <= 16; k++) {
    const s = C.s + k * 0.6;
    if (s > end) {
      if (!out) want = Math.min(want, Math.sqrt(2 * 0.9 * Math.max(0, end - C.s)));
      break;
    }
    const q = twOn(L, s)[2];
    want = Math.min(want, Math.sqrt(q * q + 2 * 1.3 * k * 0.6));
  }
  const g = twWay(v, 4 + v.v * 1.4);
  if (g < 6) want = Math.min(want, Math.max(0, (g - 1.6) * 0.8));
  /* the gate and the shutter */ const far = out ? TWR.zf - l[1] : l[1] - TWR.zf;
  if (far > -4 && far < (out ? 14 : 26)) {
    TWL.gw = Math.max(TWL.gw, 1);
    TWL.hold = Math.max(TWL.hold || 0, GAME.t + 1.2);
  }
  if (far > 0 && far < 9 && TWL.gk < 0.93) want = Math.min(want, Math.sqrt(2 * 1.4 * Math.max(0, far - 5.6)));
  TWL.dw = out ? (l[1] < 17 ? 1 : 0) : l[1] < 30 ? 1 : 0;
  if (!out && l[1] > 13 && TWL.dk < 0.93) want = Math.min(want, Math.sqrt(2 * 1.2 * Math.max(0, l[1] - 16.4)));
  C.wait = want < 0.1 ? C.wait + dt : 0;
  /* somebody left a car in the way: it is towed off when nobody looks; if that does not help he drives round the block and comes back later */ {
    const b = C.blk;
    if (
      C.wait > 10 &&
      b &&
      b.ai === 'parked' &&
      !b.keep &&
      b !== GAME.taxi &&
      goneFrom(b.x, b.z, hyp(b.x - camera.position.x, b.z - camera.position.z))
    ) {
      b.gone = true;
      C.wait = 1;
    }
  }
  if (C.wait > 22 && l[1] > 46) {
    TWL.dw = 0;
    twToLane(v, out ? -1 : 1);
    at('away');
    return;
  }
  if (C.wait > 45 && goneFrom(v.x, v.z, hyp(v.x - camera.position.x, v.z - camera.position.z)) && d > 60) {
    v.gone = true;
    v.keep = false;
    TWL.dw = 0;
    at(out ? 'away' : 'home');
    return;
  }
  if (g < 3 && C.wait > 4 && C.wait % 7 < dt) SND.horn3D && SND.horn3D(v);
  const a0 = want > v.v ? 1.6 : 3.4,
    was = v.v;
  v.v += clamp(want - v.v, -a0 * dt, a0 * dt);
  if (v.v < 0.02 && want < 0.1) v.v = 0;
  v.brake = v.v < was - 0.001 || (v.v < 0.05 && !out) ? 1 : 0;
  C.s += v.v * dt;
  const S = v.S,
    f = twOn(L, Math.min(end, C.s + S.wb[0])),
    r = twOn(L, Math.max(0, C.s + S.wb[1])),
    w = twW(...(L.o ? [p[0] + L.o * (1 - smooth(C.s0, C.s0 + 9, C.s)), p[1]] : p)),
    F = twW(f[0], f[1]),
    Rr = twW(r[0], r[1]);
  v.x = w[0];
  v.z = w[1];
  if (C.s + S.wb[1] > 0 && C.s + S.wb[0] < end) {
    const y = Math.atan2(F[0] - Rr[0], F[1] - Rr[1]);
    v.steer = damp(v.steer, clamp((wrapA(y - v.yaw) / Math.max(0.004, v.v * dt)) * 3.0, -0.55, 0.55), 6, dt);
    v.yaw = dampA(v.yaw, y, 9, dt);
  }
  v.vx = v.vz = 0;
  v.spin += (v.v * dt) / S.wr;
  settle(v, dt);
  v.turn = out && C.s > end - 14 ? 1 : 0;
  if (out && C.s > end - 0.5) {
    /* from here on it is a car like all the others, and drives off through the town */ twToLane(v, -1);
    at('away');
    return;
  }
  if (!out && C.s > end - 0.12) {
    v.v = 0;
    TWL.dw = 0;
    if (TWL.dk < 0.03) {
      v.gone = true;
      v.keep = false;
      const i = VEHS.indexOf(v);
      if (i >= 0) VEHS.splice(i, 1);
      at('home');
    }
  }
}
/* roads by number, only if they still lie where they did when this was written */
const twEdge = i =>
  TWL['e' + i] || (TWL['e' + i] = MAP.edges.find(e => e.i === i && hyp(e.p[0] - twW(0, 99)[0], e.p[1] - twW(0, 99)[1]) < 70) || null);
/* ---------- people of the house ---------- */
function twPeople(d) {
  const T = TWL;
  if (T.men) {
    if (d > 178 || !GAME.on) {
      for (const p of T.men)
        if (p.st !== 'down') {
          p.keep = false;
          p.gone = 1;
        }
      T.men = null;
    }
    return;
  }
  if (d > 128 || !GAME.on || GAME.war) return;
  const h = hourNow(),
    put = (x, z, yaw, role, st, o = {}) => {
      const q = twW(x, z),
        p = extra(q[0], q[1], TWR.yaw + yaw, { role, st, stay: 1 });
      Object.assign(p, o);
      return p;
    };
  T.men = [
    put(8.0, TWR.zf - 1.45, 0, 'guard', 'idle'),
    put(-7.0, TWR.zf + 1.5, 0.25, 'guard', 'idle'),
    put(9.4, 15.6, 0.3, 'guard', 'idle'),
  ];
  if (h > 6 && h < 11.5) T.men.push(put(-9.6, 30.5, 2.2, 'sweeper', 'broom'));
  if (h > 7 && h < 23) T.men.push(put(-8.8, 15.6, 0.5, 'suit', rng() < 0.5 ? 'phone' : 'idle'));
}
/* ---------- the garage: a dozen cars on slow turntables, nobody drives them ---------- */
function twGarage() {
  const L = [
      ['luxe', '#0f3b34'],
      ['suv', '#e9e4d8'],
      ['sedan', '#7a1218'],
      ['luxe', '#d8c9a4'],
      ['taxi', '#ffffff'],
      ['luxe', '#101a3a'],
      null,
      ['hatch', '#c4622a'],
      ['luxe', '#e9eaec'],
      ['suv', '#14161a'],
      ['luxe', '#5a2a4a'],
      ['sedan', '#c9cccf'],
      ['luxe', '#20242a'],
      null,
      ['suv', '#1d4a3a'],
      ['luxe', '#8c7a50'],
    ],
    clean = i => {
      /* the wear of a car follows from its number: one that has just been washed */ while (hash(i * 31 + 7) > 0.04) i++;
      return i;
    };
  L.forEach((q, i) => {
    if (!q || !VEH[q[0]]) return;
    const [x, z] = twW(-13.2 + (i % 4) * 8.8, 9.2),
      y = TV_.garage.y0 + (i >> 2) * 4 + 0.08 + CURB,
      v = newVeh(q[0], x, z, TWR.yaw + 0.5 + i * 1.3, {
        lights: 0,
        sign: 0,
        paint: srgb(q[1]),
        driver: null,
        id: clean(7001 + i * 97),
        y,
        y0: y,
      });
    v.y = v.y0 = y;
    v.tw = (((i * 7) % 3) - 1) * 0.07 || 0.05;
    v.at = i;
    TWL.cars.push(v);
  });
}
{
  const ad = animalsDraw;
  animalsDraw = function (dt, vis) {
    ad(dt, vis);
    const L = TWL.cars;
    if (!L.length || !vis(TWR.x, TWR.z, 30, 420) || (typeof RAIL !== 'undefined' && RAIL.ug)) return;
    for (const v of L) {
      v.yaw = wrapA(v.yaw + v.tw * dt);
      if (v.at === 1 && TWL.car.st !== 'home') continue;
      vrDraw(v);
    }
  };
}
/* ---------- every step, every frame ---------- */
HOOK.sim.push(dt => {
  if (!TWR.far.length) return;
  const d = hyp(PL.x - TWR.x, PL.z - TWR.z),
    T = TWL;
  if (d > 270 && !T.car.v) {
    T.guest = false;
    if (T.gu.length) twGuests(-1);
    return;
  }
  T.t -= dt;
  if (T.t < 0) {
    T.t = 0.5;
    twPeople(d);
    if (WANTED.stars > 0) T.guest = false;
    if (T.gu.length && PL.y < 20 && !GAME.fade) twGuests(-1);
    /* the fountain is heard */ if (SND.ok && SND.bed && SND.hear) {
      if (!T.bed) T.bed = SND.bed('gutter');
      const q = twW(0, 25.6),
        h = SND.hear(q[0], q[1], 5, 48, 1);
      T.bed.set(h.g * 0.42, h.pan, h.lp, 0.3, 1.15);
    }
  }
  /* a guest who walks up to the gate from inside or out is let through; nobody is ever shut in */ const l = twL(PL.x, PL.z),
    b = PL.on ? PL.on.S.hl + 1 : 1;
  if (
    PL.y < 3 &&
    Math.abs(l[0]) < 5.2 &&
    l[1] < TWR.zf + (T.guest && PL.on ? 22 : 9) &&
    l[1] > TWR.zf - 9 &&
    (l[1] < TWR.zf - 1.3 || T.guest)
  )
    ((T.hold = Math.max(T.hold || 0, GAME.t + 1.5)), (T.gw = 1));
  if (T.gw && GAME.t > (T.hold || 0)) {
    let c = true;
    vehiclesNear(...twW(0, TWR.zf - 1.5), 9, q => {
      const e = twL(q.x, q.z);
      if (Math.abs(e[0]) < 6 && Math.abs(e[1] - TWR.zf + 1.5) < 4 + q.S.hl) c = false;
    });
    if (Math.abs(l[0]) < 5.4 && Math.abs(l[1] - TWR.zf + 2) < 4 + b) c = false;
    for (const p of PEDS)
      if (Math.abs(p.x - TWR.x) < 60 && !p.keep) {
        const e = twL(p.x, p.z);
        if (Math.abs(e[0]) < 5 && Math.abs(e[1] - TWR.zf + 2) < 3.4) {
          c = false;
          break;
        }
      }
    if (c) T.gw = 0;
  }
  const g0 = T.gk,
    d0 = T.dk;
  T.gk = clamp(T.gk + (T.gw ? dt / 2.6 : -dt / 3), 0, 1);
  T.dk = clamp(T.dk + (T.dw ? dt / 3.2 : -dt / 3.2), 0, 1);
  if (g0 !== T.gk) {
    SOLID.h[TWR.gate] = T.gk > 0.55 ? -9 : 2.4 + CURB;
    for (const i of T.ls) SOLID.h[i] = T.gk > 0.55 ? 2.4 + CURB : -9;
    if (g0 === 0 || g0 === 1)
      SND.shot &&
        SND.shot('gr_metal' + (g0 ? 1 : 2), {
          x: twW(0, TWR.zf)[0],
          z: twW(0, TWR.zf)[1],
          ref: 6,
          max: 70,
          g: 0.8,
          rate: 0.34,
          cat: 'door',
        });
  }
  if ((d0 === 0 || d0 === 1) && d0 !== T.dk && SND.shutter) SND.shutter(0, !T.dw, ...twW(-13.4, 13));
  twCarStep(dt, d);
});
HOOK.draw.push(() => {
  if (!TWR.far.length || !TWL.leaf.length) return;
  twShimmer();
  const T = TWL,
    x = camera.position.x - TWR.x,
    z = camera.position.z - TWR.z,
    d = hyp(x, z),
    on = d < (TWF.on ? TWF.R1 : TWF.R0 + 20),
    n = d < 460;
  /* near parts: once, about two milliseconds a frame */ if (!TWF.done && d < TWF.R0 + 60) {
    if (!TWF.gen) TWF.gen = twFine(twAdd);
    const t0 = performance.now();
    do {
      if (TWF.gen.next().done) {
        TWF.done = true;
        TWF.gen = null;
        break;
      }
    } while (performance.now() - t0 < 2.2);
  }
  if (on !== TWF.on) {
    TWF.on = on;
    for (const m of TWF.m) m.visible = on;
  }
  for (const m of T.tr) m.visible = n;
  for (const m of T.leaf) m.visible = n;
  T.door.visible = n;
  T.plate.visible = T.post.visible = d < 230;
  /* small things throw no shadow from far away */ const s = d < 190 ? 1 : 0;
  if (s !== T.sh) {
    T.sh = s;
    for (const m of TWF.m) if (m.material === MAT.kit) m.castShadow = !!s;
    for (const m of T.leaf) m.castShadow = !!s;
  }
  if (T.gk !== T.gd) {
    T.gd = T.gk;
    const k = T.gk * T.gk * (3 - 2 * T.gk);
    for (const i of [0, 1]) {
      const q = twW(i ? 4.58 - 9.16 * k : -4.58 - 4.52 * k, TWR.zf - (i ? 1.05 : 0.91));
      _eu.set(0, TWR.yaw, 0, 'YXZ');
      T.leaf[i].matrix.compose(_ps.set(q[0], CURB, q[1]), _qt.setFromEuler(_eu), _sc.set(1, 1, 1));
      T.leaf[i].matrixWorldNeedsUpdate = true;
    }
  }
  if (T.dk !== T.dd) {
    T.dd = T.dk;
    const q = twW(-13.4, 12.2);
    _eu.set(0, TWR.yaw, 0, 'YXZ');
    T.door.matrix.compose(_ps.set(q[0], CURB + 0.03 + 4.42 * T.dk * T.dk * (3 - 2 * T.dk), q[1]), _qt.setFromEuler(_eu), _sc.set(1, 1, 1));
    T.door.matrixWorldNeedsUpdate = true;
  }
});
HOOK.load.push(async () => {
  if (!TWR.far.length) return;
  twTrees();
  const mk = (g, n) => {
    const m = new THREE.Mesh(g, MAT.kit);
    m.castShadow = m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.visible = false;
    m.userData.lm = n;
    scene.add(m);
    return m;
  };
  TWL.leaf = [mk(twLeafGeo(1), 'tower gate'), mk(twLeafGeo(-1), 'tower gate')];
  TWL.door = mk(twDoorGeo(), 'tower car door');
  twPlate();
  twFeet();
  twGarage();
  /* pushed aside, the halves stand in the way behind the wall */ {
    const q = twW(-6.85, TWR.zf - 0.98);
    TWL.ls.push(bodySolid(q[0], q[1], 2.27, 0.1, TWR.yaw, -9));
  }
  if (!SIGHTL.some(q => q[0] === 'tower')) SIGHTL.push(['tower', 'Megh Mahal', 'मेघ महाल']);
  /* the guided tours stop here too */ if (typeof SIGHTS !== 'undefined') {
    const q = twW(0, 47);
    SIGHTS.push([
      'Megh Mahal',
      Math.round(q[0]),
      Math.round(q[1]),
      'Somebody asked for a garden and got five, one on top of the other. The peacock on the roof is for the clouds.',
    ]);
  }
  if (typeof WORDS_ !== 'undefined')
    for (const l of `Sign the visitors' book|आगंतुक रजिस्टर में नाम लिखें|पाहुण्यांच्या वहीत नाव लिहा
Ask the guard to open|गार्ड से गेट खुलवाएँ|रखवालदाराला गेट उघडायला सांगा
Lift up to the swing garden|लिफ़्ट: ऊपर झूले वाले बाग़ तक|लिफ्ट: वर झोपाळ्याच्या बागेत
Lift up to the pool garden|लिफ़्ट: ऊपर तालाब वाले बाग़ तक|लिफ्ट: वर तलावाच्या बागेत
Lift up to the hanging garden|लिफ़्ट: ऊपर झूलते बाग़ तक|लिफ्ट: वर झुलत्या बागेत
Lift up to the garden of lamps|लिफ़्ट: ऊपर दीयों वाले बाग़ तक|लिफ्ट: वर दिव्यांच्या बागेत
Lift up to the roof|लिफ़्ट: ऊपर छत तक|लिफ्ट: वर गच्चीवर
Somebody asked for a garden and got five, one on top of the other. The peacock on the roof is for the clouds.|किसी ने एक बाग़ माँगा था, पाँच मिल गए, एक के ऊपर एक। छत का मोर बादलों के लिए है।|कोणीतरी एक बाग मागितली, आणि पाच मिळाल्या, एकावर एक. गच्चीवरचा मोर ढगांसाठी आहे.
Megh Mahal helipad|मेघ महाल हेलिपैड|मेघ महाल हेलिपॅड
Lift down to the gate|लिफ़्ट: नीचे गेट तक|लिफ्ट: खाली गेटपाशी
Good. The garden is open to guests, day and night.|ठीक है। बाग़ मेहमानों के लिए दिन-रात खुला है।|ठीक आहे. बाग पाहुण्यांसाठी दिवसरात्र खुली आहे.
Please keep to the left, bhau. The fountain does not move.|बाईं ओर से चलिए, भाऊ। फ़व्वारा अपनी जगह से नहीं हटता।|डावीकडून चला, भाऊ. कारंजं बाजूला होत नाही.
Name, time, purpose. "To look." Everybody writes that.|नाम, समय, काम। "देखने आए हैं।" सब यही लिखते हैं।|नाव, वेळ, काम. "बघायला आलो." सगळे हेच लिहितात.
The birds are made of stone. People still bring them rice.|मोर पत्थर के हैं। लोग फिर भी चावल लाते हैं।|मोर दगडाचे आहेत. तरी लोक तांदूळ आणतात.
Take the lift from garden to garden. Leave the flowers where they are.|लिफ़्ट से एक-एक बाग़ देखिए। फूल वहीं रहने दीजिए।|लिफ्टने एकेक बाग बघा. फुलं तिथेच राहू द्या.`.split(
      '\n',
    )) {
      const q = l.split('|');
      WORDS_[q[0]] = [q[1], q[2]];
    }
});
