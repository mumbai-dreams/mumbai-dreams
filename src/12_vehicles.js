/* ============================================================
   12  VEHICLES: specs, signs and the instanced renderer (no real badges)
   local axes: +z forward, +y up, +x = left-hand side of the vehicle
   ============================================================ */
class VGB extends GB {
  paint(col = 0xffffff, rough = 0.27, metal = 0) {
    return this.mat(0, col, rough, metal, 1);
  }
  raw(col, rough = 0.5, metal = 0) {
    return this.mat(0, col, rough, metal, 0);
  }
  light(id, col) {
    this.mat(id, col, 0.3, 0, 0);
    return this;
  }
  /* loft through rounded-box sections: [{z,w,b,t,rs,rb,cr,tu}] */
  loft(st, m = 5) {
    const rings = st.map(s => {
      const { z, w, b, t } = s,
        rs = s.rs ?? 0.12,
        rb = s.rb ?? 0.08,
        cr = s.cr ?? 0.02,
        tu = s.tu ?? 1,
        P = [];
      P.push([0, b]);
      for (let i = 0; i <= 3; i++) {
        const a = ((i / 3) * PI) / 2;
        P.push([w - rb + Math.sin(a) * rb, b + rb - Math.cos(a) * rb]);
      }
      const y0 = b + rb,
        y1 = t - rs;
      for (let i = 1; i < m; i++) {
        const k = i / m;
        P.push([w * lerp(1, tu, k * k) + (s.bu || 0) * Math.sin(k * PI), lerp(y0, y1, k)]);
      }
      for (let i = 0; i <= 4; i++) {
        const a = ((i / 4) * PI) / 2;
        P.push([w * tu - rs + Math.cos(a) * rs, t - rs + Math.sin(a) * rs]);
      }
      P.push([(w * tu - rs) * 0.5, t + cr * 0.75]);
      P.push([0, t + cr]);
      const Q = P.slice();
      for (let i = P.length - 2; i > 0; i--) Q.push([-P[i][0], P[i][1]]);
      return Q.map(p => [p[0], p[1], z]);
    });
    this.skin(rings, true);
    const cap = (R, d) => {
      const c = [0, 0, 0];
      R.forEach(p => {
        c[0] += p[0] / R.length;
        c[1] += p[1] / R.length;
        c[2] += p[2] / R.length;
      });
      const i = this.v;
      this.vert(c[0], c[1], c[2], 0, 0, d, 0, 0);
      for (const p of R) this.vert(p[0], p[1], p[2], 0, 0, d, 0, 0);
      for (let k = 0; k < R.length; k++) {
        const a = i + 1 + k,
          b = i + 1 + ((k + 1) % R.length);
        d > 0 ? this.tri(i, b, a) : this.tri(i, a, b);
      }
    };
    cap(rings[0], -1);
    cap(rings[rings.length - 1], 1);
    return this;
  }
  /* smooth skin over a grid of rings */
  skin(rings, closed, filter) {
    const n = rings.length,
      m = rings[0].length,
      base = this.v,
      ctr = rings.map(r => {
        let x = 0,
          y = 0,
          z = 0;
        for (const p of r) {
          x += p[0];
          y += p[1];
          z += p[2];
        }
        return [x / m, y / m, z / m];
      });
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = rings[Math.max(0, i - 1)][j],
          b = rings[Math.min(n - 1, i + 1)][j],
          c = rings[i][closed ? (j + m - 1) % m : Math.max(0, j - 1)],
          d = rings[i][closed ? (j + 1) % m : Math.min(m - 1, j + 1)],
          ux = b[0] - a[0],
          uy = b[1] - a[1],
          uz = b[2] - a[2],
          vx = d[0] - c[0],
          vy = d[1] - c[1],
          vz = d[2] - c[2];
        let nx = vy * uz - vz * uy,
          ny = vz * ux - vx * uz,
          nz = vx * uy - vy * ux;
        const p = rings[i][j],
          q = ctr[i],
          l = Math.hypot(nx, ny, nz) || 1,
          s = nx * (p[0] - q[0]) + ny * (p[1] - q[1]) + nz * (p[2] - ctr[n >> 1][2]) * 0.2 < 0 ? -1 / l : 1 / l;
        this.vert(p[0], p[1], p[2], nx * s, ny * s, nz * s, 0, 0);
      }
    /* orientation test on the first real face */ const P = rings,
      test = (i, j, k) => {
        const a = P[i][j],
          b = P[i][k],
          c = P[i + 1][k],
          ux = b[0] - a[0],
          uy = b[1] - a[1],
          uz = b[2] - a[2],
          vx = c[0] - a[0],
          vy = c[1] - a[1],
          vz = c[2] - a[2],
          nx = uy * vz - uz * vy,
          ny = uz * vx - ux * vz,
          nz = ux * vy - uy * vx,
          q = ctr[i];
        return nx * (a[0] - q[0]) + ny * (a[1] - q[1]) + nz * (a[2] - q[2]);
      };
    let sg = 0;
    for (let j = 0; j < m; j++) sg += test(n >> 1 < n - 1 ? n >> 1 : 0, j, (j + 1) % m);
    const fl = sg < 0;
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < (closed ? m : m - 1); j++) {
        const k = (j + 1) % m;
        if (filter && !filter(i, j)) continue;
        const a = base + i * m + j,
          b = base + i * m + k,
          c = base + (i + 1) * m + k,
          d = base + (i + 1) * m + j;
        if (fl) {
          this.tri(a, c, b);
          this.tri(a, d, c);
        } else {
          this.tri(a, b, c);
          this.tri(a, c, d);
        }
      }
    return this;
  }
  /* cylinder with its axis along x */
  axle(x0, x1, y, z, r, seg = 12, r1 = r) {
    const M = new M4().makeRotationZ(-PI / 2).setPosition(0, y, z);
    this.push();
    this.mtx(M);
    this.lathe(
      0,
      0,
      x0 < x1
        ? [
            [0.001, x0],
            [r, x0],
            [r1, x1],
            [0.001, x1],
          ]
        : [
            [0.001, x1],
            [r1, x1],
            [r, x0],
            [0.001, x0],
          ],
      seg,
    );
    this.pop();
    return this;
  }
  /* disc-like lamp facing +-z */
  lens(x, y, z, r, dir, depth = 0.04, seg = 12) {
    this.push();
    this.mtx(new M4().makeRotationX((dir * PI) / 2).setPosition(x, y, z));
    this.lathe(
      0,
      0,
      [
        [r, -depth],
        [r, 0],
        [r * 0.8, r * 0.28],
        [r * 0.4, r * 0.4],
        [0.001, r * 0.43],
      ],
      seg,
    );
    this.pop();
    return this;
  }
  torusArc(x, y, z, R, r, a0, a1, seg = 10) {
    const P = [];
    for (let i = 0; i <= seg; i++) {
      const a = a0 + ((a1 - a0) * i) / seg;
      P.push([x, y + Math.sin(a) * R, z + Math.cos(a) * R]);
    }
    return this.tube(P, r, 5);
  }
}
/* seated driver */
function driverGeo(pose) {
  const g = new VGB(900),
    sk = 0x9a6a47,
    shirt = () => g.paint(0xffffff, 0.85),
    skin = () => g.raw(sk, 0.6);
  if (pose === 'car') {
    shirt();
    g.lathe(
      0,
      0,
      [
        [0.13, 0],
        [0.19, 0.1],
        [0.21, 0.34],
        [0.17, 0.48],
        [0.07, 0.54],
      ],
      10,
      0,
      TAU,
      true,
      0.7,
    );
    for (const s of [-1, 1])
      g.tube(
        [
          [s * 0.2, 0.42, 0.02],
          [s * 0.26, 0.24, 0.16],
          [s * 0.17, 0.27, 0.4],
        ],
        0.052,
        6,
        0.036,
      );
    skin();
    for (const s of [-1, 1]) g.dome(s * 0.16, 0.25, 0.42, 0.042, 0.06, 6, 3);
    g.lathe(
      0,
      0.02,
      [
        [0.05, 0.5],
        [0.05, 0.58],
        [0.072, 0.605],
        [0.085, 0.68],
        [0.08, 0.75],
        [0.02, 0.8],
      ],
      12,
    );
    g.raw(0x120d0b, 0.7);
    g.lathe(
      0,
      0,
      [
        [0.088, 0.67],
        [0.094, 0.73],
        [0.075, 0.8],
        [0.01, 0.825],
      ],
      12,
    );
  } else if (pose === 'bike') {
    /* leaning forward, feet on pegs */ shirt();
    g.push();
    g.mtx(new M4().makeRotationX(0.22).setPosition(0, 0.78, -0.22));
    g.lathe(
      0,
      0,
      [
        [0.13, 0],
        [0.18, 0.08],
        [0.2, 0.36],
        [0.16, 0.5],
        [0.06, 0.56],
      ],
      10,
      0,
      TAU,
      true,
      0.72,
    );
    g.raw(0x1c1d1f, 0.25);
    g.lathe(
      0,
      0.06,
      [
        [0.07, 0.54],
        [0.112, 0.575],
        [0.128, 0.66],
        [0.118, 0.74],
        [0.07, 0.8],
        [0.001, 0.815],
      ],
      14,
    );
    g.raw(0x05080a, 0.06);
    g.lathe(
      0,
      0.062,
      [
        [0.129, 0.625],
        [0.133, 0.665],
        [0.124, 0.725],
      ],
      10,
      -1.05,
      1.05,
    );
    g.mtx(null);
    g.pop();
    shirt();
    for (const s of [-1, 1])
      g.tube(
        [
          [s * 0.19, 1.22, -0.08],
          [s * 0.27, 1.03, 0.13],
          [s * 0.25, 0.99, 0.4],
        ],
        0.05,
        6,
        0.036,
      );
    g.raw(0x26303d, 0.85);
    for (const s of [-1, 1])
      g.tube(
        [
          [s * 0.1, 0.82, -0.2],
          [s * 0.17, 0.74, 0.18],
          [s * 0.15, 0.38, 0.08],
        ],
        0.078,
        6,
        0.05,
      );
    g.raw(0x14110f, 0.5);
    for (const s of [-1, 1]) g.box(s * 0.15 - 0.045, 0.28, 0.02, s * 0.15 + 0.045, 0.38, 0.26);
  }
  return g.geo();
}
const VEH = {}; /* type -> spec: physics sizes, seats, lamps and signs. The shapes come from 12a (modelled in Blender, see veh/). */
function vehSpecs() {
  const PL_ = SIGN.sp,
    D = VMOD.items,
    mk = (k, o) => {
      const m = D[k],
        S = new SB();
      VEH[k] = Object.assign(
        {
          S,
          head: m.head ? [m.head, [-m.head[0], m.head[1], m.head[2]]] : null,
          tail: m.tail ? [m.tail, [-m.tail[0], m.tail[1], m.tail[2]]] : null,
          drv: m.drv,
          whl: m.wheelS,
          hinge: m.hinge || {},
          pose: 'car',
        },
        o,
      );
      return S;
    };
  const plates = (S, k, uv) => {
    for (const p of D[k].S) S.add(p[0], p[1], p[2], p[3], 0, p[4], p[5], uv, p[3] > 0 ? 0.1 : 0.24);
  };
  let S = mk('taxi', {
    name: 'Kaali-Peeli Taxi',
    hw: 0.76,
    hl: 2.02,
    h: 1.5,
    wb: [1.18, -1.16],
    tr: 0.64,
    wr: 0.295,
    wheel: 'chrome',
    sign: [0, 1.53, 0.16],
  });
  plates(S, 'taxi', PL_.plateY(0));
  S.add(0, 1.528, 0.2035, 1, 0, 0.165, 0.058, PL_.taxi, 2.2);
  S.add(0, 1.528, 0.1115, -1, 0, 0.165, 0.058, PL_.taxi, 2.2);
  S = mk('auto', {
    name: 'Auto-Rickshaw',
    hw: 0.68,
    hl: 1.36,
    h: 1.7,
    wb: [1.0, -0.86],
    tr: 0.57,
    wr: 0.205,
    wheel: 'auto',
    three: true,
    drv: [0, 0.7, -0.12],
    whl: [0, 1.012, 0.4, 0.28, 0.37],
    head: [[0, 0.665, 1.05]],
    tail: [
      [0.52, 0.7, -1.4],
      [-0.52, 0.7, -1.4],
    ],
  });
  S.add(0, 0.42, -1.3545, -1, 0, 0.17, 0.066, PL_.plateY(2), 0.2);
  S.add(0, 0.4, 1.2745, 1, 0, 0.105, 0.038, PL_.plateY(2), 0.1);
  S = mk('bus', {
    name: 'Double-Decker Bus',
    hw: 1.27,
    hl: 4.8,
    h: 4.4,
    wb: [2.75, -2.75],
    tr: 1.04,
    wr: 0.5,
    wheel: 'bus',
    drv: [-0.62, 1.04, 3.6],
    whl: [-0.62, 1.48, 4.12, 0.24, 0.62],
    head: [
      [0.86, 0.88, 4.82],
      [-0.86, 0.88, 4.82],
    ],
    tail: [
      [1.02, 0.98, -4.8],
      [-1.02, 0.98, -4.8],
    ],
  });
  {
    const L = 4.75,
      W = 1.24;
    S.add(0, 2.75, L + 0.056, 1, 0, 0.9, 0.215, PL_.route, 1.5);
    S.add(0, 2.72, -L - 0.056, -1, 0, 0.6, 0.15, PL_.route, 1.5);
    for (const s of [-1, 1]) {
      S.add(s * (W + 0.008), 2.745, 0.4, 0, -s, 2.2, 0.22, PL_.side, 0.12);
    }
    S.add(0, 0.5, L + 0.0785, 1, 0, 0.27, 0.07, PL_.plateY(4), 0.1);
    S.add(0, 0.62, -L - 0.0925, -1, 0, 0.26, 0.078, PL_.plateY(4), 0.2);
  }
  const W = (k, name, o, pn) => {
    const S = mk(k, Object.assign({ name, wheel: 'alloy' }, o));
    plates(S, k, PL_.plateW(pn));
    return S;
  };
  W('hatch', 'City Hatchback', { hw: 0.82, hl: 1.86, h: 1.5, wb: [1.16, -1.2], tr: 0.7, wr: 0.29 }, 0);
  W('sedan', 'Family Sedan', { hw: 0.86, hl: 2.17, h: 1.45, wb: [1.34, -1.28], tr: 0.74, wr: 0.3 }, 1);
  W('suv', 'Compact SUV', { hw: 0.92, hl: 2.2, h: 1.78, wb: [1.36, -1.36], tr: 0.8, wr: 0.36 }, 2);
  S = W('police', 'Police Jeep', { hw: 0.9, hl: 2.22, h: 1.8, wb: [1.32, -1.34], tr: 0.78, wr: 0.37, wheel: 'steel' }, 5);
  for (const s of [-1, 1]) S.add(s * D.police.side, 0.88, -0.55, 0, -s, 0.55, 0.092, AT(0, 1430, 512, 84), 0.15);
  S = mk('tempo', {
    name: 'Goods Tempo',
    hw: 0.86,
    hl: 2.28,
    h: 1.85,
    wb: [1.28, -1.45],
    tr: 0.66,
    wr: 0.3,
    wheel: 'steel',
    drv: [-0.34, 0.76, 0.92],
    whl: [-0.32, 1.1, 1.4, 0.17, 0.5],
    head: [
      [0.53, 0.76, 1.98],
      [-0.53, 0.76, 1.98],
    ],
    tail: [
      [0.7, 0.6, -2.3],
      [-0.7, 0.6, -2.3],
    ],
  });
  S.add(0, 0.795, -2.2675, -1, 0, 0.6, 0.046, PL_.horn, 0.2);
  S.add(0, 0.95, -2.2785, -1, 0, 0.22, 0.068, PL_.plateY(1), 0.2);
  S.add(0, 0.47, 2.048, 1, 0, 0.21, 0.055, PL_.plateY(1), 0.1);
  S = mk('bike', {
    name: 'Commuter Motorcycle',
    hw: 0.36,
    hl: 1.0,
    h: 1.2,
    wb: [0.68, -0.62],
    tr: 0,
    wr: 0.3,
    wheel: 'bike',
    two: true,
    drv: [0, 0.885, -0.24],
    pose: 'bike',
    whl: [0, 1.02, 0.325, 0.31, 0.3],
    head: [[0, 0.895, 0.62]],
    tail: [[0, 0.795, -0.98]],
  });
  S.add(0, 0.62, -0.967, -1, 0, 0.1, 0.05, PL_.plateW(6), 0.2);
  /* seat: how a rider sits, for seatOf() in 13c (hip, grips and feet). carry: things on the rack or the bed, models whose name starts with a plus */
  S = mk('scooter', {
    name: 'Family Scooter',
    hw: 0.35,
    hl: 0.95,
    h: 1.2,
    wb: [0.66, -0.6],
    tr: 0,
    wr: 0.235,
    wheel: 'auto',
    two: true,
    pose: 'bike',
    upright: 0.03,
    head: [D.scooter.head],
    tail: [D.scooter.tail],
  });
  plates(S, 'scooter', PL_.plateW(6));
  const drvOf = k => ({
    drv: D[k].drv,
    whl: D[k].wheelS,
    head: [D[k].head, [-D[k].head[0], D[k].head[1], D[k].head[2]]],
    tail: [D[k].tail, [-D[k].tail[0], D[k].tail[1], D[k].tail[2]]],
  });
  S = mk(
    'ambulance',
    Object.assign(
      { name: 'Ambulance', hw: 0.97, hl: 2.64, h: 2.62, wb: [1.78, -1.38], tr: 0.8, wr: 0.35, wheel: 'steel', beacon: [0.37, 2.6, 1.02] },
      drvOf('ambulance'),
    ),
  );
  plates(S, 'ambulance', PL_.plateW(4));
  S = W('luxe', 'Mayura Saloon', { hw: 0.94, hl: 2.5, h: 1.51, wb: [1.6, -1.5], tr: 0.8, wr: 0.345, wheel: 'lux' }, 7);
  /* lorry: cab and chassis, twin wheels behind; body or tank are models of their own (with), so is what lies on top (carry) */
  S = mk(
    'truck',
    Object.assign(
      {
        name: 'Goods Lorry',
        hw: 1.18,
        hl: 3.7,
        h: 2.9,
        wb: [2.7, -1.75],
        tr: 1.03,
        wr: 0.5,
        wheel: 'bus',
        wheels: [
          [1.02, 2.7, 1],
          [-1.02, 2.7, 1],
          [1.04, -1.75, 0],
          [-1.04, -1.75, 0],
          [0.74, -1.75, 0],
          [-0.74, -1.75, 0],
        ],
        with: ['+gbody'],
        carry: ['+tarp'],
      },
      drvOf('truck'),
    ),
  );
  plates(S, 'truck', PL_.plateY(3));
  VEH.tanker = Object.assign({}, VEH.truck, { name: 'Water Tanker', like: 'truck', with: ['+tank'], carry: null, S: null });
  /* the handcart has one axle and no engine: a man walks between the shafts */ mk(
    'handcart',
    Object.assign(
      {
        name: 'Handcart',
        hw: 0.58,
        hl: 1.58,
        h: 1.45,
        wb: [0.8, -0.8],
        tr: 0.54,
        wr: 0.42,
        wheel: 'cart',
        wheels: [
          [0.54, -0.33, 0],
          [-0.54, -0.33, 0],
        ],
        push: true,
        carry: ['+sacks', '+bales'],
      },
      drvOf('handcart'),
      { pose: 'pull' },
    ),
  );
  /* round three: goods three-wheeler (a closed cab, so it opens doors like a car), bicycle, mini carrier, single-decker bus, police motorcycle */
  mk(
    'trike',
    Object.assign(
      {
        name: 'Goods Three-Wheeler',
        hw: 0.73,
        hl: 1.55,
        h: 1.72,
        wb: [1.02, -0.92],
        tr: 0.57,
        wr: 0.205,
        wheel: 'auto',
        wheels: [
          [0, 1.02, 1],
          [0.57, -0.92, 0],
          [-0.57, -0.92, 0],
        ],
        carry: ['+gas', '+veg'],
      },
      drvOf('trike'),
      { whl: [0, 0.925, 0.62, 0.27, 0.4], head: [D.trike.head] },
    ),
  );
  plates(VEH.trike.S, 'trike', PL_.plateY(2));
  mk('cycle', {
    name: 'Bicycle',
    hw: 0.3,
    hl: 0.98,
    h: 1.1,
    wb: [0.62, -0.5],
    tr: 0,
    wr: 0.345,
    wheel: 'cycle',
    two: true,
    cycle: true,
    pose: 'bike',
    upright: 0.1,
    crank: ['+crank', 0.285, -0.05, 0.41],
    leg: '+cstand',
    carry: ['+milk', '+dabba'],
    head: [D.cycle.head],
    tail: [D.cycle.tail],
  });
  mk(
    'mini',
    Object.assign(
      {
        name: 'Mini Goods Carrier',
        hw: 0.77,
        hl: 1.91,
        h: 1.76,
        wb: [1.22, -1.08],
        tr: 0.605,
        wr: 0.27,
        wheel: 'steel',
        carry: ['+jars', '+cartons'],
      },
      drvOf('mini'),
    ),
  );
  plates(VEH.mini.S, 'mini', PL_.plateY(2));
  /* the single-decker drives, stops and takes passengers as a 'bus' (newVeh in 14l swaps the body), with the double-decker's floor, doors and seats */ mk(
    'bus1',
    Object.assign({ name: 'City Bus', hw: 1.27, hl: 4.8, h: 3.05, wb: [2.75, -2.75], tr: 1.04, wr: 0.5, wheel: 'bus' }, drvOf('bus1'), {
      whl: [-0.62, 1.48, 4.12, 0.24, 0.62],
    }),
  );
  D.bus1.S.forEach((p, i) =>
    VEH.bus1.S.add(p[0], p[1], p[2], p[3], 0, p[4], p[5], i < 2 ? PL_.route : PL_.plateY(3), i < 2 ? 1.5 : p[3] > 0 ? 0.1 : 0.24),
  );
  /* the buses of veh/buses.py. In the traffic each of them is a 'bus' that wears another body (14l_fleet.js), which one where and when is in 15q_buses.js.
     bus: z door for passengers, zi the place inside it, za where the aisle begins, zf the driver's way in, fl floor, sy hip of whoever sits, rows of seats, up the same for an upper deck.  doors: [slot in 12c, loose part, how far it turns; a hundredth is a metre of sliding].
     eng: where steam comes from.  far: long-distance, stops at no city stop.  with: [piece, place, scale, colour], inside: seen from near only */
  {
    const seats = (c, fl, L, sx = 1, sz = 1) => L.map(z => ({ p: '+bseat', at: [0, fl, z], s: [sx, 1, sz], c: srgb(c), inside: 1 })),
      rows = (L, sz = 1) => L.flatMap(z => [z, z - 0.86 * sz]),
      twin = (a, b, t) => [
        [t, a, 1],
        [-t, a, 1],
        [t + 0.02, b, 0],
        [-t - 0.02, b, 0],
        [t - 0.26, b, 0],
        [0.26 - t, b, 0],
      ],
      F = [
        [4, 12, 1.45],
        [5, 13, -1.45],
      ];
    const bus = (k, name, o) => {
      if (!D[k]) return;
      mk(k, Object.assign({ name, wheel: 'bus', wr: 0.5, tr: 1.04, eng: 'back' }, drvOf(k), o));
      for (const p of D[k].S)
        VEH[k].S.add(
          p[0],
          p[1],
          p[2],
          p[3],
          p[7] || 0,
          p[4],
          p[5],
          p[6] === 'r' ? PL_.route : p[6] === 's' ? PL_.side : PL_.plateY(k === 'scbus' ? 5 : 3),
          p[6] === 'r' ? 1.5 : p[6] === 's' ? 0.12 : p[3] > 0 ? 0.1 : 0.24,
        );
    };
    {
      const L = [2.72, 0.75, -1.22, -3.19];
      bus('stbus', 'State Bus', {
        hw: 1.27,
        hl: 5.22,
        h: 3.3,
        wb: [3.0, -2.55],
        wheels: twin(3.0, -2.55, 1.05),
        eng: 'front',
        far: true,
        sp: 1.06,
        doors: F,
        with: [...seats('#2f6b4f', 1.02, L, 1, 1.145), { p: '+srack', at: [0, 2.98, -0.65] }],
        bus: { z: 4.07, zi: 3.95, za: 3.15, zf: 4.07, fl: 1.02, sy: 1.51, rows: rows(L, 1.145) },
      });
    }
    {
      const L = [2.02, 0.42, -1.18, -2.78];
      bus('scbus', 'School Bus', {
        hw: 1.27,
        hl: 4.3,
        h: 2.98,
        wb: [2.35, -2.05],
        wr: 0.45,
        wheels: twin(2.35, -2.05, 1.05),
        eng: 'front',
        far: true,
        sp: 0.84,
        doors: F,
        with: seats('#1f5f9a', 0.94, L, 1, 0.93),
        bus: { z: 3.1, zi: 3.0, za: 2.32, zf: 3.1, fl: 0.94, sy: 1.43, rows: rows(L, 0.93), crew: 'aunty' },
      });
    }
    {
      const L = [-1.2, -2.92],
        U = [3.98, 0.92, -0.8, -2.52];
      bus('edd', 'Electric Double-Decker', {
        hw: 1.3,
        hl: 5.02,
        h: 4.22,
        wb: [2.62, -2.62],
        wr: 0.48,
        tr: 1.07,
        eng: 'none',
        city: true,
        voice: true,
        doors: [
          [4, 12, -0.0047],
          [5, 13, 0.0047],
          [7, 15, 0.0058],
        ],
        with: [...seats('#39474f', 0.7, L), ...seats('#39474f', 2.13, U)],
        bus: {
          z: 0.02,
          zi: 0.02,
          za: -0.62,
          zf: 3.75,
          fl: 0.4,
          sy: 1.19,
          rows: rows(L),
          step: [-0.98, 0.7],
          up: {
            fl: 2.13,
            sy: 2.62,
            rows: rows(U),
            way: [
              [0.06, 0.72],
              [-0.7, 1.22],
              [-0.7, 2.92],
              [0.02, 3.02],
            ],
            stair: [1.28, 2.9, -0.3],
          },
        },
      });
    }
    {
      const L = [-0.72, -2.36];
      bus('emidi', 'Electric Midi Bus', {
        hw: 1.13,
        hl: 3.8,
        h: 2.98,
        wb: [1.86, -2.06],
        wr: 0.41,
        tr: 0.9,
        eng: 'none',
        city: true,
        voice: true,
        sp: 1.04,
        doors: [
          [4, 12, -0.0037],
          [5, 13, 0.0037],
          [7, 15, 0.0053],
        ],
        with: seats('#1c7f7a', 0.7, L, 0.865, 0.92),
        bus: { z: 0.17, zi: 0.17, za: -0.3, zf: 2.73, fl: 0.4, sy: 1.19, rows: rows(L, 0.92), sx: 0.865, step: [-0.52, 0.7] },
      });
    }
    bus('slbus', 'Sleeper Coach', {
      hw: 1.31,
      hl: 5.8,
      h: 3.64,
      wb: [3.3, -2.9],
      wheels: twin(3.3, -2.9, 1.08),
      far: true,
      sp: 1.12,
      doors: [[4, 12, -1.45]],
      bus: { z: 4.4, zi: 4.3, za: 4.05, zf: 4.4, fl: 1.3, sy: 1.79, rows: [], n: 0, crew: null },
    });
    {
      const L = [3.1, 1.38, -0.34, -2.06, -3.78];
      bus('apbus', 'Airport Coach', {
        hw: 1.31,
        hl: 5.8,
        h: 3.42,
        wb: [3.3, -2.9],
        wheels: twin(3.3, -2.9, 1.08),
        far: true,
        sp: 1.08,
        doors: [[4, 12, -1.45]],
        with: seats('#5a2430', 1.3, L),
        bus: { z: 4.4, zi: 4.3, za: 3.72, zf: 4.4, fl: 1.3, sy: 1.79, rows: rows(L) },
      });
    }
    {
      const L = [2.3, 0.58, -1.14],
        U = [3.88, 2.16, 0.44, -1.28];
      bus('tour', 'Open-Top Bus', {
        hw: 1.28,
        hl: 4.82,
        h: 3.45,
        wb: [2.75, -2.75],
        wheels: twin(2.75, -2.75, 1.05),
        eng: 'front',
        city: true,
        sp: 0.74,
        doors: F,
        with: [...seats('#1f4f7c', 0.62, L), ...seats('#e2672a', 2.46, U)],
        bus: {
          z: -3.9,
          zi: -3.56,
          za: -2.95,
          zf: 4.0,
          fl: 0.62,
          sy: 1.11,
          rows: rows(L),
          up: {
            fl: 2.46,
            sy: 2.95,
            rows: rows(U),
            way: [
              [0.12, -4.4],
              [-0.72, -4.58],
              [-0.72, -3.02],
              [0.02, -2.72],
            ],
            stair: [-4.62, -3.02, -0.3],
          },
        },
      });
    }
    if (D.ttvan) {
      mk(
        'ttvan',
        Object.assign(
          {
            name: 'Tempo Traveller',
            hw: 0.99,
            hl: 3.0,
            h: 2.62,
            wb: [1.92, -1.72],
            wr: 0.35,
            tr: 0.8,
            wheel: 'steel',
            with: seats('#8a6a4a', 0.68, [0.02, -1.62], 0.72, 0.95),
          },
          drvOf('ttvan'),
        ),
      );
      for (const p of D.ttvan.S) VEH.ttvan.S.add(p[0], p[1], p[2], p[3], 0, p[4], p[5], PL_.plateY(1), p[3] > 0 ? 0.1 : 0.24);
    }
  }
  VEH.pbike = Object.assign({}, VEH.bike, {
    name: 'Police Motorcycle',
    like: 'bike',
    hw: 0.42,
    with: ['+pkit'],
    beacon: [0.205, 0.925, 0.54],
    S: null,
  });
  /* the lorry's tailboard hangs on its lower edge */ VEH.truck.hinge = Object.assign({}, VEH.truck.hinge, { 4: [0, 1.185, -3.62] });
  VEH.truck.carry = ['+tarp', '+gload'];
  /* the same motorbike with an insulated bag behind the rider */ VEH.delivery = Object.assign({}, VEH.bike, {
    name: 'Delivery Bike',
    like: 'bike',
    carry: ['+bagA', '+bagB'],
    S: null,
  });
}
/* ---------- instanced renderer for every vehicle ---------- */
const PAINTS = {
  taxi: ['#ffffff'],
  auto: ['#ffffff'],
  bus: ['#ffffff'],
  police: ['#f4f6f8'],
  hatch: ['#e9eaec', '#c9cccf', '#a71d1a', '#1c4f8f', '#7b8085', '#e2e0d6', '#2c3033', '#c4622a'],
  sedan: ['#eceded', '#9ea3a7', '#1a1c1f', '#5a1a1c', '#c7bfae', '#24405f'],
  suv: ['#f1f1ef', '#17191b', '#7a7f84', '#5b3a28', '#8c1d1b', '#d6d2c8'],
  tempo: ['#e8d9a8', '#dfe4e8', '#c9772c', '#7fa3a6'],
  bike: ['#151515', '#a01c18', '#1d3f86', '#3a3d40', '#6d1a1a', '#12121a'],
  delivery: ['#151515', '#3a3d40', '#a01c18', '#1d3f86'],
  ambulance: ['#dde0df'],
  truck: ['#d8661a', '#e0a21c', '#1f5f9a', '#2c7a4a', '#b3261c', '#e2d3a8'],
  tanker: ['#1f6fa8', '#24806a', '#3b5f9c', '#8a949a'],
  handcart: ['#ffffff'],
  cycle: ['#ffffff'],
  bus1: ['#ffffff'],
  stbus: ['#ffffff'],
  scbus: ['#f2b10e'],
  edd: ['#ffffff'],
  emidi: ['#ffffff'],
  tour: ['#ffffff'],
  slbus: ['#e9e7df', '#7a1626', '#143a78', '#d2a94e', '#0f5a54', '#e9e7df'],
  apbus: ['#eceeed'],
  ttvan: ['#e9e7e0', '#dfe2e3', '#c9b98e', '#7c1a26', '#1f4f7c'],
  pbike: ['#e2e4e4'],
  trike: ['#2c6a8c', '#d9a514', '#2f7a46', '#c9cdce', '#b3421c'],
  mini: ['#e4e5e2', '#dfe1de', '#c9b98e', '#27508c', '#b8281e', '#5c6a70'],
  luxe: ['#0b0c0e', '#0f1420', '#c9ccd0', '#f0f0ec', '#3a0f14', '#23262a'],
  scooter: ['#e7e8ea', '#8f1f1c', '#2c4f7c', '#6f757a', '#17181a', '#b8a78a', '#3f6f63', '#5b2f45'],
};
const VR = { types: {}, wheels: {}, drivers: {}, q: [] };
function instGeo(geo, max) {
  const g = geo;
  const st = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
  st.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aState', st);
  return st;
}
function buildVehicleRenderer() {
  vehSpecs();
  dmInit();
  const mk = (VR.mk = (geo, mat, max, o = {}) => {
    const st =
      mat === MAT.veh || mat === MAT.vglass
        ? instGeo(geo, max)
        : mat === MAT.vsign
          ? new THREE.InstancedBufferAttribute(new Float32Array(max), 1)
          : null;
    if (mat === MAT.vsign) {
      st.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('aPl', st);
    }
    const m = new THREE.InstancedMesh(geo, mat, max);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.count = 0;
    m.frustumCulled = false;
    m.castShadow = !!o.cast;
    m.receiveShadow = mat !== MAT.vglass;
    if (o.color) {
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
      m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    if (o.order) m.renderOrder = o.order;
    if (o.dent) m.customDepthMaterial = MAT.vdepth;
    m.layers.set(LAYER_DYN);
    scene.add(m);
    return { m, st };
  });
  PROBE.mats.push(MAT.veh, MAT.vglass);
  for (const [k, v] of [
    ...Object.entries(VEH),
    ...Object.keys(VMOD.items)
      .filter(k => k[0] === '+')
      .map(k => [k, {}]),
  ]) {
    v.key = k;
    if (v.like) {
      VR.types[k] = VR.types[v.like];
      continue;
    }
    const max =
        {
          taxi: 60,
          bus: 12,
          police: 14,
          tempo: 14,
          bike: 90,
          scooter: 60,
          ambulance: 8,
          luxe: 16,
          truck: 20,
          handcart: 14,
          trike: 18,
          cycle: 40,
          mini: 26,
          bus1: 10,
          stbus: 8,
          scbus: 6,
          edd: 8,
          emidi: 8,
          slbus: 8,
          apbus: 6,
          tour: 5,
          ttvan: 16,
          '+bseat': 70,
        }[k] || (k[0] === '+' ? 24 : 34),
      near = Math.min(max, k === '+bseat' ? 48 : k[0] === '+' ? 10 : 26),
      L = VMOD.items[k].lod;
    const lod = (i, n) => ({
      max: n,
      n: 0,
      body: mk(vmGeo(L[i][0]), MAT.veh, n, { cast: true, color: true, dent: true }),
      glass: L[i][1] ? mk(vmGeo(L[i][1]), MAT.vglass, n, { order: 30 }) : null,
    });
    VR.types[k] = { max, near: lod(0, near), far: lod(1, max), sign: v.S && v.S.v ? mk(v.S.geo(), MAT.vsign, max) : null, n: 0 };
    v.S = null;
  }
  VR.all = [...new Set(Object.values(VR.types))];
  for (const [k, r, w, max] of [
    ['chrome', 0.295, 0.15, 260],
    ['alloy', 0.3, 0.19, 420],
    ['steel', 0.33, 0.2, 130],
    ['auto', 0.205, 0.1, 260],
    ['bus', 0.5, 0.26, 170],
    ['bike', 0.3, 0.085, 190],
    ['lux', 0.345, 0.235, 50],
    ['cart', 0.42, 0.055, 28],
    ['cycle', 0.345, 0.036, 90],
  ]) {
    if (!VMOD.wheels[k]) continue;
    const L = VMOD.wheels[k].lod;
    VR.wheels[k] = { max, r, n: 0, ...mk(vmGeo(L[1][0]), MAT.veh, max, { cast: k !== 'bike' }) };
    VR.wheels[k + '+'] = { max: 90, r, n: 0, ...mk(vmGeo(L[0][0]), MAT.veh, 90, { cast: true }) };
  }
  for (const p of ['car', 'bike'])
    VR.drivers[p] = { max: 170, n: 0, ...mk(driverGeo(p), MAT.veh, 170, { color: true, cast: p === 'bike' }) };
  /* soft contact shadow + headlight pool on the wet road */
  const q = new THREE.PlaneGeometry(1, 1);
  q.rotateX(-PI / 2);
  const sh = radialTex([
    [0, 'rgba(0,0,0,.95)'],
    [0.45, 'rgba(0,0,0,.72)'],
    [0.75, 'rgba(0,0,0,.22)'],
    [1, 'rgba(0,0,0,0)'],
  ]);
  VR.blob = {
    max: 360,
    n: 0,
    m: new THREE.InstancedMesh(
      q,
      new THREE.MeshBasicMaterial({
        map: sh,
        color: 0x000000,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -8,
        toneMapped: false,
      }),
      360,
    ),
  };
  {
    const N = 128,
      d = new Uint8Array(N * N * 4);
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const u = Math.abs(((i + 0.5) / N) * 2 - 1),
          w = Math.abs(((j + 0.5) / N) * 2 - 1),
          a = Math.min(1, Math.hypot(Math.max(0, u - 0.52) / 0.48, Math.max(0, w - 0.74) / 0.26));
        d[(j * N + i) * 4 + 3] = 255 * 0.93 * Math.pow(1 - a, 1.9);
      }
    const t = new THREE.DataTexture(d, N, N);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    VR.cont = {
      max: 150,
      n: 0,
      m: new THREE.InstancedMesh(
        q,
        new THREE.MeshBasicMaterial({
          map: t,
          color: 0x000000,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -8,
          toneMapped: false,
        }),
        150,
      ),
    };
  }
  const bt = (() => {
    const c = cv(128, 256),
      g = c.getContext('2d'),
      d = g.createImageData(128, 256);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 128; x++) {
        const v = 1 - y / 255,
          u = (x / 127 - 0.5) * 2,
          sp = 0.3 + v * 0.7,
          a =
            Math.exp((-(u * u) / (sp * sp)) * 3.2) * Math.pow(Math.max(0, 1 - v), 1.7) * smooth(0, 0.22, v) * smooth(1, 0.55, Math.abs(u)),
          i = (y * 128 + x) * 4;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * a;
        d.data[i + 3] = 255;
      }
    g.putImageData(d, 0, 0);
    return new THREE.CanvasTexture(c);
  })();
  const q2 = new THREE.PlaneGeometry(1, 1);
  q2.rotateX(-PI / 2);
  q2.rotateY(PI);
  q2.translate(0, 0, 0.5);
  VR.beam = {
    max: 120,
    n: 0,
    m: new THREE.InstancedMesh(
      q2,
      new THREE.MeshBasicMaterial({
        map: bt,
        color: new C3(0.4, 0.31, 0.19),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -10,
        toneMapped: false,
      }),
      120,
    ),
  };
  for (const b of [VR.blob, VR.cont, VR.beam]) {
    b.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    b.m.frustumCulled = false;
    b.m.layers.set(LAYER_FX);
    b.m.count = 0;
    b.m.renderOrder = b === VR.beam ? 16 : 14;
    scene.add(b.m);
  }
  VR.glow = new Glows(900, { dynamic: true, min: 0.0012, soft: 1 });
  {
    /* the glow picture is white out to its rim and only its alpha fades, so from close by a lamp showed a flat disc: near ones use the alpha */ const m =
        VR.glow.mat,
      a = 'float a=texture2D(uMap,vU).r;';
    if (m.fragmentShader.includes(a))
      m.fragmentShader = m.fragmentShader.replace(a, 'vec4 t_=texture2D(uMap,vU); float a=mix(t_.a,t_.r,min(1.,vK*2.2));');
  }
  VR.glow.mesh.layers.enable(LAYER_DYN);
  VR.glow.mesh.layers.disable(0);
  scene.add(VR.glow.mesh);
}
const _vm = new M4(),
  _wm = new M4(),
  _q1 = new THREE.Quaternion(),
  _q2 = new THREE.Quaternion(),
  _q3 = new THREE.Quaternion(),
  _e1 = new THREE.Euler(),
  _v1 = new V3(),
  _v2 = new V3(1, 1, 1),
  _cl = new C3();
/* how worn a kind of vehicle gets: [youngest, oldest]. A cab has worked twenty monsoons, a family car is washed on Sundays */
const VWORN = {
  taxi: [0.35, 0.95],
  auto: [0.4, 1],
  bus: [0.45, 0.85],
  tempo: [0.6, 1],
  bike: [0.15, 0.85],
  hatch: [0.04, 0.55],
  sedan: [0.02, 0.45],
  suv: [0.02, 0.45],
  police: [0.15, 0.4],
  scooter: [0.1, 0.75],
  delivery: [0.3, 0.95],
  truck: [0.65, 1],
  tanker: [0.6, 1],
  trike: [0.6, 1],
  ambulance: [0.1, 0.45],
  luxe: [0, 0.18],
  handcart: [0.7, 1],
  cycle: [0.45, 1],
  mini: [0.35, 0.95],
  pbike: [0.05, 0.25],
  stbus: [0.8, 1],
  scbus: [0.35, 0.7],
  edd: [0, 0.16],
  emidi: [0.02, 0.25],
  slbus: [0.2, 0.6],
  apbus: [0.05, 0.3],
  tour: [0.2, 0.5],
  ttvan: [0.15, 0.65],
};
const lifeOf = v => {
  const w = VWORN[v.S && v.S.key] || VWORN[v.type] || [0.2, 0.6],
    a = lerp(w[0], w[1], hash(v.id * 31 + 7)),
    hurt = v.hp < 100 ? (100 - v.hp) * 0.003 : 0;
  return 8 * (Math.floor(hash(v.id * 17 + 3) * 255) + 256 * Math.round(Math.min(1, a + hurt) * 255));
};
/* a second and third painter for the lorry: the same mesh, only its hand-painted pieces look at other places of the sheets. n = 1, 2; type: 'truck' or the body '+gbody' */
const LORRYART = {
  horn_big: 'horn',
  truck_panel: 'panel',
  sunrise: 'sun',
  lotus: 'lotus',
  peacock: 'peacock',
  truck_name: 'name',
  truck_door: 'door',
  truck_crown: 'crown',
};
function vrLivery(type, n, art) {
  /* art: { painted piece: the piece that takes its place }; without it the lorry's painters */
  const T = VR.types[type],
    at = VMOD.at,
    ti = k => VMOD.tex.indexOf(k),
    M = [];
  if (!T || VR.types[type + '@' + n]) return;
  for (const k in art || LORRYART) {
    const a = at[k],
      b = at[art ? art[k] : 't' + n + '_' + LORRYART[k]];
    if (!a || !b) return;
    M.push([ti(a[0]), a[1], 1024 - a[2] - a[4], a[3], a[4], ti(b[0]), b[1], 1024 - b[2] - b[4], b[3], b[4]]);
  }
  const re = g => {
    const G = new THREE.BufferGeometry(),
      t = g.attributes.aTex.array.slice(),
      u = g.attributes.aTuv.array.slice(),
      ix = g.index.array,
      done = new Uint8Array(u.length / 2);
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i],
        K = t[a * 4 + 1],
        pic = (K & 7) === 3;
      /* a decal, or a whole picture */ if (done[a] || ((K & 7) !== 2 && !pic)) continue;
      const cx = (u[a * 2] + u[ix[i + 1] * 2] + u[ix[i + 2] * 2]) / 3,
        cy = (u[a * 2 + 1] + u[ix[i + 1] * 2 + 1] + u[ix[i + 2] * 2 + 1]) / 3,
        m = M.find(q => q[0] === (pic ? t[a * 4] : K >> 3) && cx >= q[1] && cx <= q[1] + q[3] && cy >= q[2] && cy <= q[2] + q[4]);
      if (!m) continue;
      for (let j = 0; j < 3; j++) {
        const k = ix[i + j];
        if (done[k]) continue;
        done[k] = 1;
        u[k * 2] = m[6] + ((u[k * 2] - m[1]) * m[8]) / m[3];
        u[k * 2 + 1] = m[7] + ((u[k * 2 + 1] - m[2]) * m[9]) / m[4];
        if (pic) t[k * 4] = m[5];
        else t[k * 4 + 1] = (t[k * 4 + 1] & 7) + 8 * m[5];
      }
    }
    for (const k in g.attributes) {
      const A = g.attributes[k];
      if (A.isInstancedBufferAttribute) continue;
      G.setAttribute(
        k,
        k === 'aTex'
          ? new THREE.BufferAttribute(t, A.itemSize, A.normalized)
          : k === 'aTuv'
            ? new THREE.BufferAttribute(u, A.itemSize, A.normalized)
            : A,
      );
    }
    G.setIndex(g.index);
    G.boundingSphere = g.boundingSphere;
    return G;
  };
  const own = g => {
      const G = new THREE.BufferGeometry();
      for (const k in g.attributes) if (!g.attributes[k].isInstancedBufferAttribute) G.setAttribute(k, g.attributes[k]);
      if (g.index) G.setIndex(g.index);
      G.boundingSphere = g.boundingSphere;
      return G;
    },
    lod = L => {
      const max = Math.max(4, L.max >> 1);
      return {
        max,
        n: 0,
        body: VR.mk(re(L.body.m.geometry), MAT.veh, max, { cast: true, color: true, dent: true }),
        glass: L.glass ? VR.mk(own(L.glass.m.geometry), MAT.vglass, max, { order: 30 }) : null,
      };
    };
  const P = (VR.types[type + '@' + n] = {
    max: T.max,
    near: lod(T.near),
    far: lod(T.far),
    sign: T.sign ? VR.mk(own(T.sign.m.geometry), MAT.vsign, T.max) : null,
    n: 0,
  });
  VR.all.push(P);
}
/* what a garage can change on any vehicle. lookVehicle(v, { finish: 'matt', stripe: 'twin', rim: 'lux', paint: '#a01c18' }); save v.look and v.rim (small numbers and a word) with the vehicle */
const LOOKS = {
  finish: ['gloss', 'matt', 'metallic', 'pearl'],
  stripe: ['none', 'twin', 'side', 'chequer'],
  rim: { '': 'As built', steel: 'Pressed steel', alloy: 'Five spokes', lux: 'Twenty slim spokes', chrome: 'Chrome caps' },
};
function lookVehicle(v, o) {
  const at = (l, n, d) => {
      const i = l.indexOf(n);
      return n === undefined || i < 0 ? d : i;
    },
    k = v.look || 0;
  v.look = at(LOOKS.finish, o.finish, k & 3) + 4 * at(LOOKS.stripe, o.stripe, k >> 2);
  if (o.rim !== undefined) v.rim = o.rim;
  if (o.paint) v.paint = typeof o.paint === 'string' ? srgb(o.paint) : o.paint;
  return v;
}
function vrBegin() {
  for (const t of VR.all) t.n = t.near.n = t.far.n = 0;
  for (const t of Object.values(VR.wheels)) t.n = 0;
  for (const t of Object.values(VR.drivers)) t.n = 0;
  VR.blob.n = VR.cont.n = VR.beam.n = 0;
  VR.glow.clear();
}
/* v: {type,x,y,z,yaw,pitch,roll,steer,spin,paint,driver,brake,lights,turn,siren,sign} */
function vrDraw(v) {
  const S = v.S || VEH[v.type],
    T0 = (v.liv && VR.types[S.key + '@' + v.liv]) || VR.types[S.key] || VR.types[v.type];
  if (T0.n >= T0.max) return;
  const dC = hyp(v.x - camera.position.x, v.z - camera.position.z),
    dm = v.dm,
    hi = dC < [16, 24, 36, 60][Q.level] * (S.hl > 3 ? 1.5 : 1) && T0.near.n < T0.near.max,
    T = hi ? T0.near : T0.far,
    i = T.n++,
    iS = T0.n++;
  _e1.set((v.pitch || 0) + (dm ? dm.pitch : 0), v.yaw, (v.roll || 0) + (dm ? dm.roll : 0), 'YXZ');
  _q1.setFromEuler(_e1);
  _vm.compose(_v1.set(v.x, v.y, v.z), _q1, _v2);
  const B = T.body;
  B.m.instanceMatrix.array.set(_vm.elements, i * 16);
  const c = v.paint || WHITE;
  B.m.instanceColor.setXYZ(i, c[0], c[1], c[2]);
  const lf = lifeOf(v),
    row = dm ? dm.row : 0,
    tn = (v.siren ? 3 : v.turn || 0) + lf,
    sg = Math.min(1, v.sign ?? 1) + 2 * row;
  B.st.setXYZW(i, Math.min(1, v.brake || 0) + 2 * ((v.look || 0) + (v.v < -0.25 ? 16 : 0)), v.lights ?? 1, tn, sg);
  if (T.glass) {
    T.glass.m.instanceMatrix.array.set(_vm.elements, i * 16);
    T.glass.st.setXYZW(i, 0, 0, tn, sg);
  }
  if (T0.sign) {
    T0.sign.m.instanceMatrix.array.set(_vm.elements, iS * 16);
    const p = PLATES[v.type] || PLATES.tempo;
    T0.sign.st.setX(iS, p[0] + ((v.id || 0) % p[1]) + 256 * row);
  }
  /* what stands on it and what it carries: drawn in the same place, bent by the same knocks */ const put = (A, p) => {
    if (!A || A.n >= A.max) return;
    const L = hi && A.near.n < A.near.max ? A.near : A.far,
      j = L.n++;
    A.n++;
    L.body.m.instanceMatrix.array.set(_vm.elements, j * 16);
    L.body.m.instanceColor.setXYZ(j, p[0], p[1], p[2]);
    L.body.st.setXYZW(j, 0, v.lights ?? 1, tn, sg);
    if (L.glass) {
      L.glass.m.instanceMatrix.array.set(_vm.elements, j * 16);
      L.glass.st.setXYZW(j, 0, 0, tn, sg);
    }
  };
  if (S.with)
    for (const k of S.with) {
      if (typeof k === 'string') {
        put((v.liv && VR.types[k + '@' + v.liv]) || VR.types[k], c);
        continue;
      }
      const A = VR.types[k.p];
      if (!A || A.n >= A.max || (k.inside && dC > 60)) continue;
      /* seats and things on the roof: their own place in the vehicle, no knocks */ const L = hi && A.near.n < A.near.max ? A.near : A.far,
        j = L.n;
      if (j >= L.max) continue;
      L.n++;
      A.n++;
      _wm.makeTranslation(k.at[0], k.at[1], k.at[2]);
      if (k.s) _wm.scale(_sc.set(k.s[0], k.s[1], k.s[2]));
      _wm.premultiply(_vm);
      const u = k.c || WHITE;
      L.body.m.instanceMatrix.array.set(_wm.elements, j * 16);
      L.body.m.instanceColor.setXYZ(j, u[0], u[1], u[2]);
      L.body.st.setXYZW(j, 0, v.lights ?? 1, tn, 0);
    }
  if (S.leg && hi && !v.driver) put(VR.types[S.leg], WHITE);
  if (S.crank && hi) {
    const [k, y, z, g] = S.crank,
      A = VR.types[k],
      L = A && A.near;
    if (L && L.n < L.max) {
      const a = (v.spin || 0) * g,
        j = L.n++;
      A.n++;
      _wm.makeRotationX(a).setPosition(0, y, z).premultiply(_vm);
      L.body.m.instanceMatrix.array.set(_wm.elements, j * 16);
      L.body.m.instanceColor.setXYZ(j, 1, 1, 1);
      L.body.st.setXYZW(j, 0, 0, tn, 0);
    }
  }
  if (S.carry && v.freight !== -1) put(VR.types[S.carry[v.freight ?? (v.freight = (v.id || 0) % S.carry.length)]], v.freightC || WHITE);
  /* wheels stay on the ground while the body leans */ const wk = v.rim && !S.two && !S.three && VR.wheels[v.rim] ? v.rim : S.wheel,
    W = hi && VR.wheels[wk + '+'].n < 86 ? VR.wheels[wk + '+'] : VR.wheels[wk],
    k = S.wr / W.r,
    cy = Math.cos(v.yaw),
    sy = Math.sin(v.yaw),
    wp =
      S.wheels ||
      (S.three
        ? [
            [0, S.wb[0], 1],
            [S.tr, S.wb[1], 0],
            [-S.tr, S.wb[1], 0],
          ]
        : S.two
          ? [
              [0, S.wb[0], 1],
              [0, S.wb[1], 0],
            ]
          : [
              [S.tr, S.wb[0], 1],
              [-S.tr, S.wb[0], 1],
              [S.tr, S.wb[1], 0],
              [-S.tr, S.wb[1], 0],
            ]);
  let wi = -1;
  for (const w of wp) {
    wi++;
    if (W.n >= W.max) break;
    let st = w[2] ? v.steer || 0 : 0,
      ox = 0,
      oz = 0,
      cam = 0;
    if (dm && dm.n) {
      dmBend(dm, w[0], S.wr, w[1], _bd);
      ox = clamp(_bd[0] * 0.55, -0.1, 0.1);
      oz = clamp(_bd[2] * 0.55, -0.14, 0.14);
      cam = clamp(-_bd[0] * 1.3 + (w[0] < 0 ? 1 : -1) * Math.abs(_bd[2]) * 0.5, -0.24, 0.24);
      st += clamp(_bd[2] * (w[0] < 0 ? 1 : -1) * 0.8, -0.3, 0.3);
    }
    if (S.two) {
      _e1.set(v.spin || 0, st, 0, 'YXZ');
      _q2.setFromEuler(_e1);
      _wm.compose(_v1.set(w[0] + ox, S.wr, w[1] + oz), _q2, _sc.set(k, k, k));
      _wm.premultiply(_vm);
    } else {
      const wx = w[0] + ox,
        wz = w[1] + oz;
      if (cam) {
        /* leaning wheel: spin first, then camber, then the way it points */ _q2.setFromAxisAngle(_v1.set(1, 0, 0), v.spin || 0);
        _q3.setFromAxisAngle(_v1.set(0, 0, 1), cam);
        _q2.premultiply(_q3);
        _q3.setFromAxisAngle(_v1.set(0, 1, 0), v.yaw + st);
        _q2.premultiply(_q3);
      } else {
        _e1.set(v.spin || 0, v.yaw + st, 0, 'YXZ');
        _q2.setFromEuler(_e1);
      }
      _wm.compose(
        _v1.set(
          v.x + wx * cy + wz * sy,
          v.y0 !== undefined ? v.y0 + S.wr + (v.pitch0 ? -Math.sin(v.pitch0) * w[1] : 0) : v.y + S.wr,
          v.z - wx * sy + wz * cy,
        ),
        _q2,
        _sc.set(k, k, k),
      );
    }
    const j = W.n++;
    W.m.instanceMatrix.array.set(_wm.elements, j * 16);
    W.st.setXYZW(j, dm && (dm.caps >> wi) & 1 ? 1 : 0, -1, lf, -2 * row);
  }
  if (v.driver && HUM.ready && hyp(v.x - camera.position.x, v.z - camera.position.z) < [24, 40, 60, 90][Q.level]) drawDriver(v, _q1);
  else if (v.driver) {
    const D = VR.drivers[S.pose];
    if (D && D.n < D.max) {
      const j = D.n++;
      _wm.makeTranslation(S.drv[0], S.drv[1], S.drv[2]).premultiply(_vm);
      D.m.instanceMatrix.array.set(_wm.elements, j * 16);
      D.m.instanceColor.setXYZ(j, v.driver[0], v.driver[1], v.driver[2]);
      D.st.setXYZW(j, 0, 0, 0, 0);
    }
  }
  const y0 = v.y0 !== undefined ? v.y0 : v.y,
    bl = VR.cont;
  if (!S.push && bl.n < bl.max && v.y - y0 < 2) {
    _e1.set(-(v.pitch0 || 0), v.yaw, 0, 'YXZ');
    _wm.compose(
      _v1.set(v.x, y0 + 0.025, v.z),
      _q2.setFromEuler(_e1),
      S.two ? _sc.set(0.95, 1, 2.35) : _sc.set(S.hw * 2 + 1.05, 1, S.hl * 2 + 1.1),
    );
    bl.m.instanceMatrix.array.set(_wm.elements, bl.n++ * 16);
  }
  if ((v.lights ?? 1) > 0.1 && !S.push && !(dm && dm.burn > 0.02)) {
    const bm = VR.beam,
      d = hyp(v.x - camera.position.x, v.z - camera.position.z);
    if (bm.n < bm.max && d < 130 && !(dm && lampsOut(v))) {
      _e1.set(-(v.pitch0 || 0), v.yaw, 0, 'YXZ');
      _wm.compose(
        _v1.set(v.x + sy * S.hl * 0.9, y0 + 0.03, v.z + cy * S.hl * 0.9),
        _q2.setFromEuler(_e1),
        _sc.set(S.two ? 3.4 : 5.4, 1, S.two ? 9 : 14),
      );
      bm.m.instanceMatrix.array.set(_wm.elements, bm.n++ * 16);
    }
    const dx = camera.position.x - v.x,
      dz = camera.position.z - v.z,
      dl = hyp(dx, dz) || 1,
      f = (dx * sy + dz * cy) / dl,
      G = VR.glow;
    if (f > 0.05)
      for (const h of S.head) {
        if (dm && lampOff(v, h[0], 1)) continue;
        _v1.set(...h).applyMatrix4(_vm);
        const nr = 0.3 + 0.7 * smooth(8, 55, dl),
          k2 = Math.pow(f, 1.5) * (TODCUR.flare ?? 1) * nr;
        G.add(_v1.x, _v1.y, _v1.z, (S.two ? 0.5 : 0.62) * (0.55 + 0.45 * nr), 0.62 * k2, 0.54 * k2, 0.4 * k2);
      }
    else if (f < -0.05) {
      const b = (0.5 + 1.6 * (v.brake || 0)) * (0.25 + 0.75 * smooth(8, 55, dl));
      for (const h of S.tail) {
        if (dm && lampOff(v, h[0], -1)) continue;
        _v1.set(...h).applyMatrix4(_vm);
        G.add(_v1.x, _v1.y, _v1.z, 0.3, 0.8 * b * -f, 0.035 * b * -f, 0.015 * b * -f);
      }
    }
    if (S.sign && (v.sign ?? 1) > 0.1 && !(dm && (dm.lamp >> 4) & 1)) {
      _v1.set(...S.sign).applyMatrix4(_vm);
      G.add(_v1.x, _v1.y, _v1.z, 0.42, 0.42, 0.2, 0.03);
    }
    if (v.siren && !(dm && (dm.lamp >> 4) & 1)) {
      /* in step with the lenses in the shader: red on the left, then blue on the right. Close by the lens and its bloom do most of it */ const on =
          (GU.uTime.value * 3.2) % 1 >= 0.5,
        b = S.beacon || [0.3, 1.95, 0],
        nr = 0.35 + 0.65 * smooth(8, 50, dl);
      _v1.set(on ? b[0] : -b[0], b[1], b[2]).applyMatrix4(_vm);
      G.add(_v1.x, _v1.y, _v1.z, 1.15 - 0.3 * nr, on ? 1.3 * nr : 0.05, 0.06, on ? 0.05 : 1.7 * nr);
    }
  }
}
function vrEnd() {
  const fin = (P, n) => {
    P.m.count = n;
    P.m.visible = n > 0;
    P.m.instanceMatrix.clearUpdateRanges();
    P.m.instanceMatrix.addUpdateRange(0, n * 16);
    P.m.instanceMatrix.needsUpdate = true;
    if (P.m.instanceColor) P.m.instanceColor.needsUpdate = true;
    if (P.st) P.st.needsUpdate = true;
  };
  for (const t of VR.all) {
    for (const l of [t.near, t.far]) {
      fin(l.body, l.n);
      l.glass && fin(l.glass, l.n);
    }
    t.sign && fin(t.sign, t.n);
  }
  for (const w of Object.values(VR.wheels)) fin(w, w.n);
  for (const w of Object.values(VR.drivers)) fin(w, w.n);
  fin(VR.blob, VR.blob.n);
  fin(VR.cont, VR.cont.n);
  fin(VR.beam, VR.beam.n);
  VR.glow.commit();
  dmTick();
}
