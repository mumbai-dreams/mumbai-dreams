/* ============================================================
   19c  PICK UP: things lying about the street can be lifted, swung, carried and
        thrown; food and cash go straight in the pocket
   ============================================================ */
/* w = swing it, t = throw it, two = both hands. dmg to people, pow = how hard it lands on a car (metres a second), m = weight in kilos */
const IT = {
  rod: { n: 'Iron rod', w: 1, dmg: 44, pow: 6.6, rng: 2.05, m: 3 },
  lathi2: { n: 'Bamboo lathi', w: 1, dmg: 34, pow: 4.4, rng: 2.45, m: 1.2 },
  hockey: { n: 'Hockey stick', w: 1, dmg: 37, pow: 5.4, rng: 2.15, m: 1 },
  plank: { n: 'Broken plank', w: 1, dmg: 30, pow: 4.2, rng: 2.1, m: 2, life: 6 },
  bottle: { n: 'Glass bottle', t: 1, dmg: 26, pow: 2.6, m: 0.6, brk: 1 },
  brick: { n: 'Brick', t: 1, dmg: 46, pow: 6.5, m: 2.8 },
  coco: { n: 'Coconut', t: 1, dmg: 34, pow: 4.6, m: 1.4, r: 0.11, roll: 1 },
  crate: { n: 'Fruit crate', two: 1, dmg: 52, pow: 6.2, m: 9, w2: 0.27, h: 0.32, brk: 2 },
  carton: { n: 'Cardboard box', two: 1, dmg: 16, pow: 2, m: 4, w2: 0.23, h: 0.34 },
  stool: { n: 'Plastic stool', two: 1, dmg: 22, pow: 2.4, m: 1.5, w2: 0.17, h: 0.42 },
  tyre: { n: 'Old tyre', two: 1, dmg: 34, pow: 4.5, m: 8, w2: 0.31, h: 0.19, roll: 1 },
  can: { n: 'Milk can', two: 1, dmg: 40, pow: 5.5, m: 9, w2: 0.16, h: 0.5 },
  cash: { n: 'Cash', get: 1 },
  vada: { n: 'Vada pav', get: 1 },
  water: { n: 'Bottle of water', get: 1 },
};
const ITEMS = { list: [], cells: new Map(), m: {}, hold: null, ring: null, t: 0 };
const ITEMGEO = {
  rod(g) {
    g.mat(K.metal, 0x7a5a48, 0.55, 0.7);
    g.tube(
      [
        [0, -0.12, 0],
        [0.002, 0.4, 0],
        [0, 0.86, 0.004],
      ],
      0.0135,
      7,
    );
    for (let y = -0.05; y < 0.82; y += 0.06)
      g.tube(
        [
          [0, y, 0],
          [0, y + 0.014, 0],
        ],
        0.0155,
        7,
      );
  },
  lathi2(g) {
    g.mat(K.bamboo, 0xffffff, 0.6);
    g.tube(
      [
        [0, -0.35, 0],
        [0.006, 0.3, 0.004],
        [0, 1.12, 0],
      ],
      0.0155,
      8,
    );
    g.mat(K.wood, 0x9a7a45, 0.5);
    for (const y of [-0.1, 0.22, 0.55, 0.86])
      g.tube(
        [
          [0.003, y, 0.002],
          [0.003, y + 0.018, 0.002],
        ],
        0.0185,
        8,
      );
    g.mat(K.metal, 0x9a8a55, 0.4, 0.8);
    g.tube(
      [
        [0, 1.09, 0],
        [0, 1.15, 0],
      ],
      0.0185,
      8,
    );
  },
  hockey(g) {
    g.mat(K.wood, 0xcfa165, 0.45);
    g.tube(
      [
        [0, 0.06, 0],
        [0, 0.62, 0],
      ],
      0.016,
      8,
    );
    g.tube(
      [
        [0, 0.6, 0],
        [0, 0.8, 0.005],
        [0, 0.87, 0.045],
        [0, 0.87, 0.1],
        [0, 0.82, 0.13],
      ],
      0.024,
      8,
    );
    g.mat(K.canvas, 0xb03028, 0.6);
    g.tube(
      [
        [0, -0.1, 0],
        [0, 0.24, 0],
      ],
      0.019,
      8,
    );
  },
  plank(g) {
    g.mat(K.wood, 0xffffff, 0.75);
    g.box(-0.045, -0.12, -0.014, 0.045, 0.74, 0.014);
    g.extrude(
      [
        [-0.045, 0.74],
        [0.045, 0.74],
        [0.02, 0.92],
        [0.004, 0.8],
        [-0.02, 0.88],
      ],
      [],
      -0.012,
      0.012,
      true,
    );
    g.mat(K.metal, 0x5a4a42, 0.6, 0.6);
    for (const y of [0.55, 0.66])
      g.tube(
        [
          [0, y, -0.03],
          [0, y, 0.05],
        ],
        0.003,
        4,
      );
  },
  bottle(g) {
    g.mat(K.ceramic, 0x1f5a34, 0.3);
    g.lathe(
      0,
      0,
      [
        [0.001, -0.1],
        [0.034, -0.1],
        [0.036, -0.07],
        [0.036, 0.06],
        [0.03, 0.1],
        [0.014, 0.145],
        [0.0135, 0.2],
        [0.016, 0.203],
        [0.016, 0.215],
        [0.012, 0.215],
      ],
      12,
    );
    g.mat(K.plain, 0xe9dfc2, 0.7);
    g.lathe(
      0,
      0,
      [
        [0.0366, -0.045],
        [0.0366, 0.045],
      ],
      12,
    );
  },
  brick(g) {
    g.mat(K.brick, 0xffffff, 0.85);
    g.box(-0.055, -0.034, -0.112, 0.055, 0.034, 0.112);
    g.mat(K.concrete, 0xc9c1b2, 0.9);
    g.box(-0.056, 0.02, -0.09, -0.02, 0.036, -0.02);
  },
  coco(g) {
    g.mat(K.bark, 0x8fae4a, 0.75);
    g.lathe(
      0,
      0,
      [
        [0.001, -0.115],
        [0.06, -0.1],
        [0.098, -0.045],
        [0.105, 0.02],
        [0.085, 0.08],
        [0.045, 0.115],
        [0.001, 0.125],
      ],
      14,
    );
    g.mat(K.bark, 0x8a6a3a, 0.8);
    g.lathe(
      0,
      0,
      [
        [0.045, 0.112],
        [0.03, 0.128],
        [0.001, 0.13],
      ],
      10,
    );
  },
  crate(g) {
    g.mat(K.timber, 0xf0e0c4, 0.6);
    for (const z of [-0.18, 0.18]) for (const y of [0.02, 0.13, 0.24]) g.box(-0.26, y, z - 0.009, 0.26, y + 0.075, z + 0.009);
    for (const x of [-0.25, 0.25]) for (const y of [0.02, 0.13, 0.24]) g.box(x - 0.009, y, -0.18, x + 0.009, y + 0.075, 0.18);
    for (const x of [-0.24, 0.24]) for (const z of [-0.17, 0.17]) g.bx(x, 0, z, 0.035, 0.32, 0.035);
    for (let q = 0; q < 4; q++) g.box(-0.25, 0.005, -0.17 + q * 0.092, 0.25, 0.018, -0.1 + q * 0.092);
    const R = RNG(5);
    for (let q = 0; q < 22; q++) {
      g.mat(K.fruit, R.p(FRUITS.orange[1]), 0.5);
      g.ball(
        -0.2 + (q % 6) * 0.08,
        0.22 + (q > 11 ? 0.055 : 0),
        -0.12 + (Math.floor(q / 6) % 4) * 0.08,
        0.042,
        0.042,
        9,
        5,
        FRU.citrus,
        -0.9,
        q * 2.4,
      );
    }
  },
  carton(g) {
    g.mat(K.carton, 0xffffff, 0.5);
    g.boxUV(-0.22, 0, -0.17, 0.22, 0.34, 0.17, { f: BOXC.side, b: BOXC.plain, l: BOXC.label, r: BOXC.label, t: BOXC.top, d: BOXC.plain });
  },
  stool(g) {
    const c = 0xb83226;
    g.mat(K.plastic, c, 0.6);
    g.lathe(
      0,
      0,
      [
        [0.001, 0.405],
        [0.145, 0.405],
        [0.16, 0.39],
        [0.158, 0.36],
        [0.15, 0.36],
      ],
      20,
    );
    for (let q = 0; q < 4; q++) {
      const a = (q * PI) / 2 + PI / 4;
      g.tube(
        [
          [Math.sin(a) * 0.13, 0.38, Math.cos(a) * 0.13],
          [Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2],
        ],
        0.021,
        6,
        0.017,
      );
    }
    g.tube(
      Array.from({ length: 13 }, (_, i) => [Math.sin((i / 12) * TAU) * 0.165, 0.17, Math.cos((i / 12) * TAU) * 0.165]),
      0.008,
      5,
    );
  },
  tyre(g) {
    g.mat(K.rubber, 0x242425, 0.6);
    const P = [];
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * TAU;
      P.push([0.235 + Math.cos(a) * 0.078, 0.095 + Math.sin(a) * 0.092]);
    }
    g.lathe(0, 0, P, 26);
    g.mat(K.rubber, 0x323233, 0.6);
    for (let q = 0; q < 26; q++) {
      const a = (q / 26) * TAU;
      g.push();
      g.sub(Math.sin(a) * 0.305, 0, Math.cos(a) * 0.305, a);
      g.box(-0.018, 0.035, -0.004, 0.018, 0.155, 0.012);
      g.pop();
    }
  },
  can(g) {
    g.mat(K.metal, 0xc4c8ca, 0.35, 0.85);
    g.lathe(
      0,
      0,
      [
        [0.001, 0.0],
        [0.15, 0.0],
        [0.158, 0.02],
        [0.158, 0.32],
        [0.145, 0.36],
        [0.09, 0.41],
        [0.088, 0.45],
        [0.105, 0.455],
        [0.105, 0.475],
        [0.085, 0.5],
        [0.001, 0.505],
      ],
      18,
    );
    for (const s of [-1, 1])
      g.tube(
        [
          [s * 0.155, 0.28, 0],
          [s * 0.195, 0.3, 0],
          [s * 0.195, 0.2, 0],
          [s * 0.157, 0.18, 0],
        ],
        0.009,
        5,
      );
    g.lathe(
      0,
      0,
      [
        [0.1595, 0.1],
        [0.163, 0.11],
        [0.1595, 0.12],
      ],
      18,
    );
  },
  cash(g) {
    g.mat(K.plain, 0xb98fb0, 0.8);
    for (let q = 0; q < 5; q++) {
      g.push();
      g.sub(0, 0.004 + q * 0.004, 0, q * 0.22 - 0.4);
      g.box(-0.075, 0, -0.033, 0.075, 0.003, 0.033);
      g.pop();
    }
    g.mat(K.plain, 0xe8e2d0, 0.8);
    g.box(-0.012, 0, -0.036, 0.012, 0.026, 0.036);
  },
  vada(g) {
    g.mat(K.plain, 0xe9e4d6, 0.85);
    g.box(-0.085, 0.0, -0.075, 0.085, 0.006, 0.075);
    g.mat(K.plain, 0xc98a42, 0.6);
    g.lathe(
      0,
      0,
      [
        [0.066, 0.008],
        [0.068, 0.03],
        [0.06, 0.038],
      ],
      14,
    );
    g.mat(K.plain, 0xa8641c, 0.55);
    g.lathe(
      0,
      0,
      [
        [0.058, 0.036],
        [0.064, 0.05],
        [0.056, 0.062],
      ],
      14,
    );
    g.mat(K.plain, 0xd09a52, 0.55);
    g.dome(0, 0.06, 0, 0.067, 0.035, 14, 4);
    g.mat(K.plain, 0x3f7a34, 0.6);
    g.tube(
      [
        [0.05, 0.012, 0.055],
        [0.085, 0.016, 0.05],
        [0.11, 0.012, 0.03],
      ],
      0.006,
      5,
      0.002,
    );
  },
  water(g) {
    g.mat(K.plain, 0xbfd8e2, 0.08);
    g.lathe(
      0,
      0,
      [
        [0.001, 0],
        [0.034, 0],
        [0.036, 0.02],
        [0.033, 0.06],
        [0.036, 0.1],
        [0.035, 0.15],
        [0.018, 0.19],
        [0.014, 0.205],
      ],
      12,
    );
    g.mat(K.plain, 0x2a6ab8, 0.4);
    g.lathe(
      0,
      0,
      [
        [0.0165, 0.203],
        [0.0165, 0.222],
        [0.001, 0.223],
      ],
      10,
    );
    g.lathe(
      0,
      0,
      [
        [0.0372, 0.07],
        [0.0372, 0.13],
      ],
      12,
    );
  },
};
function buildItems() {
  for (const k in ITEMGEO) {
    const g = new GB(1200);
    ITEMGEO[k](g);
    const m = new THREE.InstancedMesh(g.geo(), MAT.kit, 48);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.count = 0;
    m.layers.set(LAYER_DYN);
    scene.add(m);
    ITEMS.m[k] = m;
  }
  /* a thin ring on the ground shows what can be picked up */ const rg = new THREE.RingGeometry(0.86, 1, 40);
  rg.rotateX(-PI / 2);
  ITEMS.ring = new THREE.InstancedMesh(
    rg,
    new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }),
    12,
  );
  ITEMS.ring.frustumCulled = false;
  ITEMS.ring.count = 0;
  ITEMS.ring.renderOrder = 30;
  ITEMS.ring.layers.set(LAYER_NOREF);
  scene.add(ITEMS.ring);
}
const newItem = (k, x, y, z, yaw = 0, o) => {
  const t = Object.assign(
    { k, x, y, z, yaw, tilt: IT[k].w ? PI / 2 : k === 'bottle' ? PI / 2 : 0, vx: 0, vy: 0, vz: 0, w: 0, fly: false },
    o,
  );
  ITEMS.list.push(t);
  return t;
};
/* what lies where is fixed by the street, so the same corner always has its rod or crate, until someone takes it */
function stockItems(px, pz) {
  const cs = 52,
    R0 = 105,
    ci = Math.floor(px / cs),
    cj = Math.floor(pz / cs),
    n = Math.ceil(R0 / cs);
  for (let i = ci - n; i <= ci + n; i++)
    for (let j = cj - n; j <= cj + n; j++) {
      const k = i + ',' + j;
      if (ITEMS.cells.has(k)) continue;
      ITEMS.cells.set(k, GAME.t);
      const R = RNG((i * 92821) ^ (j * 68917) ^ 4177);
      for (let q = 0, c = R.i(1, 4); q < c; q++) {
        const x = (i + R()) * cs,
          z = (j + R()) * cs,
          e = nearestEdge(x, z, 34, f => f.cls < 6);
        if (!e) continue;
        const o = edgeAt(e.e, e.s, {}),
          s = R.b() ? 1 : -1;
        let spot = null;
        for (const d of [2.9, 2.3, 1.7, 1.2]) {
          const X = o.x + o.dz * (e.e.hw + d) * s,
            Z = o.z - o.dx * (e.e.hw + d) * s;
          if (blockAt(X, Z) >= 0 && !distSolid(X, Z, 0.4)) {
            spot = [X, Z];
            break;
          }
        }
        if (!spot) continue;
        const t = R(),
          kind =
            t < 0.1
              ? 'rod'
              : t < 0.18
                ? 'lathi2'
                : t < 0.24
                  ? 'hockey'
                  : t < 0.34
                    ? 'plank'
                    : t < 0.45
                      ? 'bottle'
                      : t < 0.58
                        ? 'brick'
                        : t < 0.64
                          ? 'coco'
                          : t < 0.73
                            ? 'crate'
                            : t < 0.81
                              ? 'carton'
                              : t < 0.86
                                ? 'stool'
                                : t < 0.9
                                  ? 'tyre'
                                  : t < 0.93
                                    ? 'can'
                                    : t < 0.95
                                      ? 'cash'
                                      : t < 0.98
                                        ? 'vada'
                                        : 'water';
        const it = newItem(kind, spot[0], CURB, spot[1], R() * TAU, { cell: k });
        if (kind === 'cash') it.amt = R.i(2, 12) * 10;
      }
    }
  for (const [k] of ITEMS.cells) {
    const [i, j] = k.split(',').map(Number);
    if (hyp((i + 0.5) * cs - px, (j + 0.5) * cs - pz) > R0 + 95) {
      ITEMS.cells.delete(k);
      for (let q = ITEMS.list.length - 1; q >= 0; q--) if (ITEMS.list[q].cell === k) ITEMS.list.splice(q, 1);
    }
  }
}
function nearestItem(r = 1.75) {
  let b = r,
    f = null;
  for (const t of ITEMS.list) {
    if (t.fly || Math.abs(t.y - PL.y) > 1.1) continue;
    const d = hyp(t.x - PL.x, t.z - PL.z) - Math.max(0, Math.cos(wrapA(Math.atan2(t.x - PL.x, t.z - PL.z) - PL.yaw))) * 0.35;
    if (d < b) {
      b = d;
      f = t;
    }
  }
  return f;
}
function take(t) {
  if (PL.act || PL.person.st === 'down') return;
  const I = IT[t.k],
    q = ITEMS.list.indexOf(t);
  if (q < 0) return;
  ITEMS.list.splice(q, 1);
  PL.pickT = 0.42;
  PL.yaw = Math.atan2(t.x - PL.x, t.z - PL.z);
  SND.jingle('blip');
  if (t.k === 'cash') {
    PL.money += t.amt || 50;
    SND.jingle('money');
    UI.toast('₹' + (t.amt || 50) + ' picked up');
    return;
  }
  if (t.k === 'vada') {
    PL.hp = Math.min(100, PL.hp + 30);
    PL.st = 100;
    UI.toast('Vada pav: health up');
    return;
  }
  if (t.k === 'water') {
    PL.st = 100;
    PL.hp = Math.min(100, PL.hp + 10);
    UI.toast('Cold water: stamina full');
    return;
  }
  if (PL.item) letGo();
  if (PL.stow && I.w) {
    PL.stow = null;
  }
  PL.item = t.k;
  PL.itemLife = t.life ?? I.life ?? 99;
  PL.weapon = I.w ? 'bat' : 'fist';
  UI.weapon();
  UI.toast(I.n + (I.w ? '  ·  {hit} swing   {drop} drop' : '  ·  {hit} throw   {drop} put down'));
}
function letGo(vx = 0, vy = 0, vz = 0) {
  const k = PL.item;
  if (!k) return null;
  const I = IT[k],
    fx = Math.sin(PL.yaw),
    fz = Math.cos(PL.yaw),
    two = I.two,
    H = ITEMS.hold,
    far = hyp(vx, vz) > 1;
  const x = far && H ? H[0] : PL.x + fx * 0.55,
    z = far && H ? H[2] : PL.z + fz * 0.55,
    y = far && H ? H[1] : PL.y + (two ? 0.55 : 0.5);
  PL.item = null;
  PL.weapon = 'fist';
  ITEMS.hold = null;
  UI.weapon();
  const free = !distSolid(x, z, 0.12);
  return newItem(k, free ? x : PL.x, y, free ? z : PL.z, PL.yaw, {
    vx,
    vy,
    vz,
    w: hyp(vx, vz) * (I.roll ? 0.5 : 1),
    fly: true,
    life: PL.itemLife,
    by: 1,
    t: 0,
  });
}
function dropItem() {
  if (!PL.item || PL.on) return;
  letGo(Math.sin(PL.yaw) * 0.6, 0.4, Math.cos(PL.yaw) * 0.6);
  SND.thud(0.3);
}
/* thrown at whoever or whatever stands in line with the camera, else in a lazy arc */
function throwItem() {
  const I = IT[PL.item],
    v = I.two ? Math.max(6.5, 11 - I.m * 0.35) : 17 - I.m * 1.1,
    H = ITEMS.hold || [PL.x, PL.y + 1.6, PL.z];
  let yaw = CAM.yaw,
    up = (I.two ? 3.4 : 3.0) + clamp(CAM.pitch * 5, -1.5, 4),
    best = 0.3,
    aim = null;
  for (const p of PEDS) {
    if (p.st === 'down' || p.friend || (p.hold && !p.foe)) continue;
    const dx = p.x - H[0],
      dz = p.z - H[2],
      d = hyp(dx, dz);
    if (d > 17 || d < 0.6) continue;
    const a = Math.abs(wrapA(Math.atan2(dx, dz) - CAM.yaw)) + (p.foe || p.cop ? 0 : 0.1) + d * 0.004;
    if (a < best) {
      best = a;
      aim = [p.x + ((p.vx || 0) * d) / v, p.y + 1.15, p.z + ((p.vz || 0) * d) / v];
    }
  }
  if (!aim)
    vehiclesNear(PL.x, PL.z, 14, c => {
      const q = nearestOn(c, PL.x, PL.z),
        dx = q[0] - PL.x,
        dz = q[1] - PL.z,
        d = hyp(dx, dz);
      if (Math.abs(c.y0 - PL.y) > 1.5) return;
      const a = d < 1.6 ? 0.1 : Math.abs(wrapA(Math.atan2(c.x - PL.x, c.z - PL.z) - CAM.yaw));
      if (a < best) {
        best = a;
        aim = [c.x, c.y0 + Math.min(0.95, c.S.h * 0.6), c.z];
        if (d < 2.5) aim[3] = d;
      }
    });
  if (aim) {
    const dx = aim[0] - H[0],
      dz = aim[2] - H[2],
      d = Math.max(0.3, aim[3] ?? hyp(dx, dz)),
      t = d / v;
    yaw = Math.atan2(dx, dz);
    up = clamp((aim[1] - H[1]) / t + 6.25 * t, -9, 7);
  }
  PL.yaw = yaw;
  letGo(Math.sin(yaw) * v, up, Math.cos(yaw) * v);
  SND.whoosh(1);
}
function smashItem(t) {
  const I = IT[t.k];
  if (I.brk === 1) {
    SND.clank(1);
    burst('spark', t.x, t.y + 0.1, t.z, 10);
    burst('drip', t.x, t.y + 0.1, t.z, 8);
  } else {
    SND.thud(1);
    burst('hit', t.x, t.y + 0.2, t.z, 8);
    for (let q = 0; q < 2; q++)
      newItem('plank', t.x + (rng() - 0.5) * 0.5, t.y + 0.2, t.z + (rng() - 0.5) * 0.5, rng() * TAU, {
        vx: t.vx * 0.3 + (rng() - 0.5) * 3,
        vy: 2 + rng() * 2,
        vz: t.vz * 0.3 + (rng() - 0.5) * 3,
        w: 6,
        fly: true,
        life: 3,
      });
  }
  const q = ITEMS.list.indexOf(t);
  if (q >= 0) ITEMS.list.splice(q, 1);
}
function flyItem(t, dt) {
  const I = IT[t.k],
    r = I.two ? 0.16 : I.r || 0.05;
  t.t = (t.t || 0) + dt;
  t.vy -= 12.5 * dt;
  const sp = hyp(t.vx, t.vz),
    n = Math.max(1, Math.ceil((sp * dt) / 0.22));
  for (let q = 0; q < n; q++) {
    const px = t.x,
      pz = t.z;
    t.x += (t.vx * dt) / n;
    t.z += (t.vz * dt) / n;
    t.y += (t.vy * dt) / n;
    const hot = t.by && sp > 3.5;
    if (hot)
      for (const p of PEDS) {
        if (p === t.last || p.st === 'down' || p.friend || (p.hold && !p.foe)) continue;
        const dx = p.x - t.x,
          dz = p.z - t.z;
        if (dx * dx + dz * dz > 0.3 || t.y < p.y + 0.1 || t.y > p.y + 1.95) continue;
        const l = hyp(t.vx, t.vz) || 1;
        hitPed(p, I.dmg * Math.min(1.25, sp / 11) * tune.damage_dealt, t.vx / l, t.vz / l, 2 + I.m * 0.5, 'player');
        SND.punch(1);
        shake(0.3);
        t.last = p;
        t.vx *= -0.18;
        t.vz *= -0.18;
        if (I.brk) {
          smashItem(t);
          return;
        }
        break;
      }
    let hitV = null;
    if (sp > 1)
      vehiclesNear(t.x, t.z, 7, v => {
        if (hitV || t.y > v.y0 + v.S.h || t.y < v.y0 - 0.2) return;
        const [lx, lz] = inFrame(v, t.x, t.z);
        if (Math.abs(lx) < v.S.hw + r && Math.abs(lz) < v.S.hl + r) hitV = v;
      });
    if (hitV) {
      const v = hitV,
        l = sp || 1;
      if (sp > 3 && I.pow) {
        dent(v, t.x, t.y, t.z, t.vx / l, t.vz / l, (I.pow * sp) / 12, 'bat');
        v.hp = Math.max(0, v.hp - (I.pow * sp) / 14);
        if (v.hp <= 0) wreck(v);
        SND.crash(0.35);
        burst('spark', t.x, t.y, t.z, 6);
        if (v.driver && v.ai !== 'player') {
          SND.horn3D(v);
          addHeat(v.type === 'police' ? 1 : 0.18);
        }
      }
      t.x = px;
      t.z = pz;
      const [lx, lz] = inFrame(v, px, pz),
        side = Math.abs(lx) / v.S.hw > Math.abs(lz) / v.S.hl;
      const c = Math.cos(v.yaw),
        s = Math.sin(v.yaw);
      let a = t.vx * c - t.vz * s,
        b = t.vx * s + t.vz * c;
      if (side) a *= -0.3;
      else b *= -0.3;
      t.vx = a * c + b * s;
      t.vz = -a * s + b * c;
      if (I.brk === 1 && sp > 5) {
        smashItem(t);
        return;
      }
      break;
    }
    if (distSolid(t.x, t.z, r) && !solidsNear(t.x, t.z, r).every(i => t.y > SOLID.h[i])) {
      t.x = px;
      t.z = pz;
      if (sp > 6 && I.brk) {
        smashItem(t);
        return;
      }
      if (sp > 2) SND.thud(0.5 * sat(sp / 8));
      t.vx *= -0.32;
      t.vz *= -0.32;
      break;
    }
  }
  const g = groundAt(t.x, t.z, t.y + 0.2),
    low = I.two || I.w || t.k === 'cash' ? 0 : t.k === 'bottle' ? 0.036 : t.k === 'brick' ? 0.034 : t.k === 'coco' ? 0.1 : 0;
  if (g < -1) {
    if (t.y < SEA_Y) {
      burst('splash', t.x, SEA_Y, t.z, 10);
      SND.splash(0.4);
      const q = ITEMS.list.indexOf(t);
      ITEMS.list.splice(q, 1);
    }
    return;
  }
  if (t.y <= g + low) {
    t.y = g + low;
    const hard = -t.vy;
    if (I.brk === 1 && hard > 6.5) {
      smashItem(t);
      return;
    }
    if (hard > 1.6) {
      SND.thud(0.35 * sat(hard / 8));
      t.vy = hard * (I.roll ? 0.42 : 0.22);
    } else t.vy = 0;
    const f = Math.exp(-(I.roll ? 1.2 : 6) * dt * (hard > 1.6 ? 6 : 1));
    t.vx *= f;
    t.vz *= f;
    t.w *= f;
    if (sp < 0.25 && t.vy === 0) {
      t.fly = false;
      t.by = 0;
      t.vx = t.vz = t.w = 0;
      t.spin = 0;
    }
  }
  t.spin = (t.spin || 0) + t.w * dt;
}
const _im = new THREE.Matrix4(),
  _iq = new THREE.Quaternion(),
  _iq2 = new THREE.Quaternion(),
  _ip = new V3(),
  _is = new V3(1, 1, 1),
  _AX = new V3(1, 0, 0),
  _AY = new V3(0, 1, 0);
function drawItems(dt) {
  if (!ITEMS.ring) return;
  const M = ITEMS.m;
  for (const k in M) M[k].count = 0;
  let rn = 0;
  const pulse = 0.5 + 0.5 * Math.sin(GU.uTime.value * 4);
  for (const t of ITEMS.list) {
    const m = M[t.k],
      d = hyp(t.x - camera.position.x, t.z - camera.position.z);
    if (d > 75 || m.count >= 47) continue;
    _iq.setFromAxisAngle(_AY, t.yaw);
    _iq2.setFromAxisAngle(_AX, (t.tilt || 0) + (t.spin || 0));
    _iq.multiply(_iq2);
    _ip.set(
      t.x,
      t.y +
        (t.tilt && !t.fly
          ? 0.02 + (t.k === 'bottle' ? 0.016 : 0)
          : t.k === 'brick' || t.k === 'coco'
            ? t.fly
              ? 0
              : t.k === 'brick'
                ? 0.034
                : 0.1
            : 0),
      t.z,
    );
    _im.compose(_ip, _iq, _is);
    m.setMatrixAt(m.count++, _im);
    if (!t.fly && !PL.on && rn < 11 && hyp(t.x - PL.x, t.z - PL.z) < 11) {
      const r = (IT[t.k].w ? 0.34 : IT[t.k].two ? 0.42 : 0.24) * (1 + 0.1 * pulse);
      _im.makeScale(r, 1, r).setPosition(t.x, t.y + 0.012, t.z);
      ITEMS.ring.setMatrixAt(rn++, _im);
    }
  }
  if (PL.item && ITEMS.hm && !PL.on) {
    const m = M[PL.item];
    m.setMatrixAt(m.count++, ITEMS.hm);
  }
  for (const k in M) {
    M[k].visible = M[k].count > 0;
    if (M[k].count) M[k].instanceMatrix.needsUpdate = true;
  }
  ITEMS.ring.count = rn;
  ITEMS.ring.visible = rn > 0;
  ITEMS.ring.material.opacity = 0.35 + 0.35 * pulse;
  if (rn) ITEMS.ring.instanceMatrix.needsUpdate = true;
}
/* ---------- in the hands ---------- */
let heroNow = false;
ITEMS.hm = null;
{
  const pa = propAt;
  propAt = function (k, x, y, z, q, a, b, s) {
    if (heroNow && k === 'bat' && PL.item) {
      _iq.set(q[0], q[1], q[2], q[3]);
      _ip.set(x, y, z);
      ITEMS.hm = (ITEMS.hm || new THREE.Matrix4()).compose(_ip, _iq, _is);
      ITEMS.hold = [x, y, z];
      return;
    }
    pa(k, x, y, z, q, a, b, s);
  };
  const ca = carry;
  carry = function (c, d) {
    heroNow = c === PL.person;
    ca(c, d);
    if (heroNow && PL.item && !IT[PL.item].w) {
      const I = IT[PL.item],
        nf = NBn === NB,
        R = (nf ? 46 : 13) * 3,
        L = (nf ? 31 : 9) * 3,
        fx = Math.sin(c.yaw),
        fz = Math.cos(c.yaw);
      if (I.two)
        _ip.set((WP[R] + WP[L]) / 2 + fx * 0.02, (WP[R + 1] + WP[L + 1]) / 2 - I.h * 0.42, (WP[R + 2] + WP[L + 2]) / 2 + fz * 0.02);
      else _ip.set(WP[R] + fx * 0.015, WP[R + 1] - (PL.item === 'bottle' ? 0.02 : 0.035), WP[R + 2] + fz * 0.015);
      _iq.setFromAxisAngle(_AY, c.yaw);
      if (PL.item === 'bottle' && c.st !== 'throw') {
        _iq2.setFromAxisAngle(_AX, 0.35);
        _iq.multiply(_iq2);
      }
      ITEMS.hm = (ITEMS.hm || new THREE.Matrix4()).compose(_ip, _iq, _is);
      ITEMS.hold = [_ip.x, _ip.y, _ip.z];
    }
    heroNow = false;
  };
  const pp = procPost;
  procPost = function (c) {
    pp(c);
    if (c !== PL.person) return;
    if (PL.pickT > 0) {
      const k = Math.sin(sat(PL.pickT / 0.42) * PI);
      reach(c, 'R', -0.12, lerp(1.0, 0.42, k), 0.42, -0.6, -0.4, -0.4, k);
      return;
    }
    if (c.st === 'throw') {
      const t = c.at,
        two = PL.act && PL.act.two,
        k = sat(t / 0.24),
        r = sat((t - 0.24) / 0.22),
        a = k * (1 - r);
      if (two) {
        for (const [l, s] of [
          ['L', 1],
          ['R', -1],
        ])
          reach(c, l, s * 0.2, lerp(1.1, 1.98, a) - 0.5 * r * (1 - r), lerp(0.4, -0.02, a) + 0.5 * Math.sin(r * PI), s * 0.8, -0.2, 0.2);
      } else
        reach(
          c,
          'R',
          -0.3 + 0.22 * r,
          lerp(1.1, 1.86, a) + 0.35 * Math.sin(r * PI),
          lerp(0.2, -0.34, a) + 0.85 * Math.sin(r * PI * 0.8),
          -0.8,
          0.1,
          -0.5,
        );
      return;
    }
    if (PL.item && IT[PL.item].two && c.st !== 'down' && c.st !== 'jump') {
      const I = IT[PL.item],
        w = I.w2,
        y = 1.06 + 0.015 * Math.sin(c.t * 2);
      reach(c, 'L', w, y, 0.4, 0.8, -0.7, -0.2);
      reach(c, 'R', -w, y, 0.4, -0.8, -0.7, -0.2);
    }
  };
  const pr = procPre;
  procPre = function (c) {
    pr(c);
    if (c === PL.person && PL.pickT > 0) {
      const k = Math.sin(sat(PL.pickT / 0.42) * PI);
      c.dip = -0.3 * k;
      bendF(0.75 * k);
    }
  };
}
/* ---------- the player's side of it ---------- */
{
  const at = attack;
  attack = function () {
    if (
      PL.item &&
      !PL.on &&
      GAME.on &&
      !GAME.paused &&
      !UI.mapOpen &&
      !(GAME.lock > 0) &&
      !PL.dead &&
      !PL.sea &&
      PL.person.st !== 'down' &&
      !IT[PL.item].w
    ) {
      if (PL.act) return;
      PL.act = { k: 'throw', t: 0, dur: 0.52, hit: 0.25, done: false, rng: 0, arc: 0, two: !!IT[PL.item].two };
      PL.person.st = 'throw';
      PL.person.at = 0;
      PL.yaw = CAM.yaw;
      return;
    }
    at();
    if (PL.act && PL.act.k === 'swing' && PL.item) {
      const I = IT[PL.item];
      PL.act.dmg = I.dmg;
      PL.act.rng = I.rng;
      PL.act.power = I.pow;
    }
  };
  const st = strike;
  strike = function (a) {
    if (a.k === 'throw') {
      throwItem();
      return;
    }
    const n = PEDS.filter(p => p.st === 'down').length,
      h = GAME.hitstop;
    st(a);
    if (PL.item === 'plank' && GAME.hitstop > h && --PL.itemLife <= 0) {
      PL.item = null;
      PL.weapon = 'fist';
      UI.weapon();
      burst('hit', PL.x + Math.sin(PL.yaw), PL.y + 1.2, PL.z + Math.cos(PL.yaw), 6);
      SND.thud(1);
      UI.toast('The plank snapped');
    }
  };
  const fa = findAction;
  findAction = function () {
    fa();
    if (GAME.act || PL.on || PL.dead || PL.sea || GAME.lock > 0) return;
    const t = nearestItem();
    if (t)
      GAME.act = {
        txt:
          (t.k === 'vada' ? 'Eat: ' : t.k === 'water' ? 'Drink: ' : 'Pick up: ') +
          IT[t.k].n +
          (t.k === 'cash' && t.amt ? '  ₹' + t.amt : ''),
        fn: () => take(t),
      };
  };
  const ok = onKey;
  onKey = function (c) {
    if (!GAME.paused && !UI.mapOpen && !PL.on) {
      if (c === 'KeyG') {
        dropItem();
        return;
      }
      if (c === 'KeyQ' && (PL.item || PL.stow)) {
        if (PL.item && !IT[PL.item].w) {
          UI.toast('Put it down first  {drop}');
          return;
        }
        if (PL.item) {
          PL.stow = PL.item;
          PL.stowLife = PL.itemLife;
          PL.item = null;
          PL.weapon = PL.hasBat ? 'bat' : 'fist';
        } else if (PL.weapon === 'bat') PL.weapon = 'fist';
        else {
          PL.item = PL.stow;
          PL.itemLife = PL.stowLife;
          PL.stow = null;
          PL.weapon = 'bat';
        }
        UI.weapon();
        return;
      }
    }
    ok(c);
  };
  const ev = enterVehicle;
  enterVehicle = function (v) {
    if (PL.item && !IT[PL.item].w) letGo();
    ev(v);
  };
  UI.weapon = function () {
    this.el.weap.textContent = PL.item ? IT[PL.item].n : PL.weapon === 'bat' ? 'Cricket bat' : 'Fists';
  };
  const fd = onFoeDown;
  onFoeDown = function (p) {
    fd(p);
    newItem('cash', p.x + (rng() - 0.5) * 0.8, p.y + 0.3, p.z + (rng() - 0.5) * 0.8, rng() * TAU, {
      amt: 40 + Math.floor(rng() * 9) * 20,
      fly: true,
      vy: 1.5,
      vx: (rng() - 0.5) * 1.5,
      vz: (rng() - 0.5) * 1.5,
    });
    if (p.weapon)
      newItem(p.weapon === 'lathi' ? 'lathi2' : 'rod', p.x, p.y + 0.8, p.z, rng() * TAU, {
        fly: true,
        vx: (rng() - 0.5) * 2,
        vy: 1,
        vz: (rng() - 0.5) * 2,
        w: 3,
      });
  };
}
let stockT = 0;
function updateItems(dt) {
  PL.pickT = Math.max(0, (PL.pickT || 0) - dt);
  if (PL.item && (PL.dead || PL.sea || PL.person.st === 'down')) letGo();
  if (PL.item && IT[PL.item].w && PL.weapon !== 'bat') {
    PL.item = null;
    UI.weapon();
  }
  if ((stockT -= dt) < 0) {
    stockT = 0.7;
    stockItems(PL.x, PL.z);
  }
  for (let i = ITEMS.list.length - 1; i >= 0; i--) {
    const t = ITEMS.list[i];
    if (t && t.fly) flyItem(t, dt);
  }
  if (ITEMS.list.length > 260) ITEMS.list.splice(0, ITEMS.list.findIndex(t => !t.cell) >= 0 ? 1 : 0);
}
