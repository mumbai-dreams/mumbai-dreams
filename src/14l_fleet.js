/* ============================================================
   14l  FLEET: scooters, delivery bikes, ambulances, luxury cars, lorries, water tankers and handcarts join the street.
        How they drive and who drives them (tables of 14g, 14h and 14i), where they stand at the kerb, what they carry, how their people sit.
        The shapes are in veh/fleet.py, the specs in 12_vehicles.js
   ============================================================ */
/* the old table still names engines, masses and seats at the wheel */
{
  const H = HANDLE,
    as = (k, like, o) => {
      H[k] = Object.assign({}, H[like], o);
      PLATES[k] = PLATES[k] || PLATES[like];
    };
  as('scooter', 'bike', { a: 5.4, vmax: 25, st: 0.66, mass: 0.26, br: 9 });
  as('delivery', 'bike', { a: 7.0, vmax: 30, mass: 0.36 });
  as('ambulance', 'suv', { a: 6.0, vmax: 36, mass: 2.1 });
  as('luxe', 'sedan', { a: 8.4, vmax: 47, mass: 1.9 });
  as('truck', 'tempo', { a: 2.4, vmax: 21, mass: 6.5, K: 22, C: 2.4, eng: 'bus' });
  as('tanker', 'truck', { a: 2.1, vmax: 19, mass: 8 });
  as('handcart', 'auto', { a: 1.2, vmax: 1.6, mass: 0.22, rl: 0.004, pt: 0.004, eng: 'none' });
  as('trike', 'auto', { a: 3.6, vmax: 14.5, mass: 0.72, br: 8 });
  as('mini', 'tempo', { a: 4.4, vmax: 22, mass: 1.25, br: 10 });
  as('cycle', 'bike', { a: 1.9, vmax: 8, mass: 0.11, br: 5, eng: 'none' });
  as('pbike', 'bike', { a: 8.6, vmax: 38, mass: 0.4 });
  H.bus1 = H.bus;
  PLATES.bus1 = PLATES.bus;
  as('stbus', 'bus', { a: 2.4, vmax: 24 });
  as('scbus', 'bus', { a: 2.6, vmax: 20, mass: 5 });
  as('edd', 'bus', { a: 3.0, vmax: 21 });
  as('emidi', 'bus', { a: 3.4, vmax: 21, st: 0.6, mass: 4.5 });
  as('slbus', 'bus', { a: 2.4, vmax: 29 });
  as('apbus', 'bus', { a: 2.5, vmax: 29 });
  as('tour', 'bus', { a: 2.1, vmax: 15 });
  as('ttvan', 'tempo', { a: 4.6, vmax: 31, mass: 2.3 });
}
/* tyres, springs and engines */
{
  const as = (k, like, o) => {
    if (!HX[k]) HX[k] = Object.assign({}, HX[like], o);
  };
  as('delivery', 'bike', { m: 245, hc: 0.7, a: 8.3, top: 27.5 });
  as('luxe', 'sedan', { m: 1950, top: 39, a: 9.6, hz: 1.25, zh: 0.42, rg: 0.066, fr: 1.5, sh: 0.12, bl: 0.04 });
  as('tanker', 'truck', { m: 13500, ld: 0.3, hc: 1.65, a: 2.8, top: 17, rg: 0.125 });
  as('handcart', 'trike', { m: 260, gv: [1.2, 1.7, 2.2], top: 1.7, a: 1.1, br: 2.6, hz: 2.4, zh: 0.5, rg: 0.02, pg: 0.01 });
  as('mini', 'tempo', { m: 1250, a: 5.4, top: 20.5 });
  as('pbike', 'bike', { m: 265, a: 10.2, top: 33 });
  as('cycle', 'bike', { m: 96, hc: 0.95, a: 2.5, top: 6.8, gv: [2.6, 4.4, 6.9], br: 4.6, pg: 0.012, sh: 0.02 });
  HX.bus1 = HX.bus;
  as('stbus', 'bus', { m: 9400, hc: 1.35, a: 3.2, top: 20, gv: [4.8, 8.6, 13.6, 19, 26], rg: 0.15 });
  as('scbus', 'bus', { m: 6600, hc: 1.25, a: 3.5, top: 16.5, lock: 0.66 });
  as('edd', 'bus', { m: 13800, hc: 1.6, a: 3.9, top: 17.5, gv: [11, 23], tq: 0.3, rg: 0.115 });
  as('emidi', 'bus', { m: 6800, hc: 1.15, a: 4.4, top: 17.5, gv: [11, 23], tq: 0.3, lock: 0.7, sr: 2.8 });
  as('slbus', 'bus', { m: 13200, hc: 1.5, a: 3.0, top: 24, gv: [5.4, 9.4, 14.6, 20, 28], rg: 0.1 });
  as('apbus', 'bus', { m: 12400, hc: 1.35, a: 3.2, top: 24, gv: [5.4, 9.4, 14.6, 20, 28], rg: 0.095 });
  as('tour', 'bus', { m: 8300, hc: 1.4, a: 2.8, top: 12.5 });
  as('ttvan', 'tempo', { m: 2700, ld: 0.4, hc: 0.82, a: 5.6, top: 27, gv: [8, 14, 21, 28, 36], mu: 0.95, rg: 0.11 });
}
/* temper, and the share each has in the streets it belongs to */
{
  const as = (k, like, o) => {
    if (!DRIVER[k]) DRIVER[k] = Object.assign({}, DRIVER[like], o);
  };
  as('delivery', 'bike', { sp: 1.17, g0: 0.6, T: 0.36, hon: 1.1 });
  as('luxe', 'sedan', { sp: 1.06, g0: 2.2, T: 0.9, mg: 0.44, lat: 0.95, hon: 0.35 });
  as('tanker', 'truck', { sp: 0.7 });
  as('mini', 'tempo', { sp: 0.92, g0: 1.2, T: 0.65, mg: 0.26, lat: 1.2, cls: 4 });
  as('pbike', 'bike', { sp: 1.02, g0: 0.9, T: 0.5, hon: 0.15 });
  as('ttvan', 'tempo', { sp: 1.02, g0: 1.5, T: 0.75, mg: 0.3, lat: 1.15, cls: 4 });
  DRIVER.bus1 = DRIVER.bus;
  /* patience and pace of each kind of bus */ as('stbus', 'bus', { g0: 2.0, T: 1.0, hon: 1.0 });
  as('scbus', 'bus', { g0: 2.2, T: 1.2, hon: 0.3, b: 1.9 });
  as('edd', 'bus', { T: 1.0, hon: 0.2 });
  as('emidi', 'bus', { g0: 1.5, T: 0.8, lat: 0.95, hon: 0.3 });
  as('slbus', 'bus', { g0: 1.8, T: 0.9, hon: 0.9 });
  as('apbus', 'bus', { g0: 2.0, T: 1.0, hon: 0.4 });
  as('tour', 'bus', { g0: 2.2, T: 1.2, hon: 0.3 });
  /* a laden handcart: 3 to 4 km/h */ if (DRIVER.handcart) DRIVER.handcart.sp = 0.115;
  for (const [m, o] of Object.entries({
    main: { delivery: 4, luxe: 2, ambulance: 0.8, tanker: 1.2, mini: 4, pbike: 0.5, ttvan: 3 },
    sea: { delivery: 3, luxe: 6, ambulance: 0.6, mini: 0.8, cycle: 1, pbike: 0.5, ttvan: 3 },
    bazaar: { delivery: 4, tanker: 0.8, ambulance: 0.3, mini: 6 },
    office: { delivery: 4, luxe: 4, ambulance: 0.8, tanker: 0.8, mini: 2.5, cycle: 1.5, pbike: 0.5, ttvan: 2 },
    dock: { tanker: 3, delivery: 1, mini: 8, cycle: 2 },
    hill: { delivery: 3, luxe: 9, tanker: 1.2, mini: 1, cycle: 0.6, ttvan: 1.5 },
    home: { delivery: 5, luxe: 1.5, ambulance: 0.8, tanker: 1.6, mini: 4, cycle: 4, ttvan: 2 },
  }))
    for (const k in o) if (STREETMIX[m] && STREETMIX[m][k] === undefined) STREETMIX[m][k] = o[k];
}
Object.assign(BEND, {
  stbus: 12.6,
  scbus: 10.6,
  edd: 12.2,
  emidi: 9.6,
  slbus: 13.4,
  apbus: 13.4,
  tour: 12,
  mini: 6.6,
  ttvan: 7.6,
  pbike: 6,
  bus1: 12,
  delivery: 6,
  luxe: 7.2,
  ambulance: 8,
  tanker: 12,
});
Object.assign(PIPE, {
  delivery: [-0.18, 0.36, 0.3],
  luxe: [-0.58, 0.3, 0.35],
  ambulance: [-0.5, 0.3, 0.7],
  tanker: [-0.8, 0.6, 1.5],
  mini: [-0.44, 0.35, 1.0],
  ttvan: [-0.5, 0.3, 0.8],
  pbike: [-0.18, 0.36, 0.3],
});
/* the view over the bonnet and from the driver's seat */
Object.assign(VIEWAT, {
  scooter: [
    [0, 1.17, 0.24],
    [0, 1.44, -0.03],
  ],
  delivery: VIEWAT.bike,
  luxe: [
    [0, 1.15, 0.84],
    [-0.37, 1.18, 0.02],
  ],
  ambulance: [
    [0, 1.5, 1.98],
    [-0.42, 1.47, 1.09],
  ],
  truck: [
    [0, 2.05, 3.18],
    [-0.54, 1.83, 2.03],
  ],
  tanker: [
    [0, 2.05, 3.18],
    [-0.54, 1.83, 2.03],
  ],
  trike: [
    [0, 1.3, 0.98],
    [0, 1.36, 0.46],
  ],
  mini: [
    [0, 1.42, 1.5],
    [-0.33, 1.33, 0.77],
  ],
  cycle: [
    [0, 1.12, 0.2],
    [0, 1.6, -0.12],
  ],
  pbike: VIEWAT.bike,
  bus1: VIEWAT.bus,
  stbus: [
    [0, 1.78, 5.32],
    [-0.62, 2.1, 4.01],
  ],
  scbus: [
    [0, 1.62, 4.42],
    [-0.62, 2.02, 3.0],
  ],
  edd: [
    [0, 1.3, 5.1],
    [-0.58, 1.62, 3.57],
  ],
  emidi: [
    [0, 1.22, 3.9],
    [-0.5, 1.62, 2.3],
  ],
  slbus: [
    [0, 1.52, 5.95],
    [-0.6, 2.28, 4.21],
  ],
  apbus: [
    [0, 1.52, 5.95],
    [-0.6, 2.28, 4.21],
  ],
  tour: [
    [0, 1.55, 4.9],
    [-0.62, 1.72, 3.63],
  ],
  ttvan: [
    [0, 1.42, 1.85],
    [-0.4, 1.5, 1.04],
  ],
});
/* types that share a model share the steering wheel that 14j lifts out of it */
HOOK.load.push(() => {
  for (const k in VEH) if (VEH[k].like && CABIN.sw[VEH[k].like]) CABIN.sw[k] = CABIN.sw[VEH[k].like];
  /* and only now, with the wheel gone from it, is the lorry copied for its other painters */ for (const n of [1, 2]) {
    vrLivery('truck', n);
    vrLivery('+gbody', n);
  }
  vrLivery('stbus', 1, { st_board: 'st_board2' });
});
/* half of the two-wheelers left at the kerb are scooters, a few wait for the next order */
PARKED.forEach((p, i) => {
  const h = hash(i * 7 + 3),
    t = p.type;
  if (t === 'bike' && h < 0.5) p.type = 'scooter';
  else if (t === 'bike' && h < 0.56) p.type = 'delivery';
  else if (t === 'bike' && h < 0.66) p.type = 'cycle';
  else if (t === 'hatch' && h < 0.1) p.type = 'mini';
  else if (t === 'suv' && h < 0.08) p.type = 'ttvan';
  else if (t === 'auto' && h < 0.16) p.type = 'trike';
  else if (t === 'sedan' && h < 0.14) p.type = 'luxe';
  if (p.type !== t) p.paint = srgb(PAINTS[p.type][i % PAINTS[p.type].length]);
});
/* goods wait at the kerb: handcarts in the market lanes, now and then a lorry or a tanker on a wider street */
{
  const o = {};
  for (const e of MAP.edges) {
    if (e.cls < 2 || e.cls > 4 || e.len < 46) continue;
    const R = RNG(e.i * 5179 + 17),
      lane = e.cls > 2;
    if (!R.b(lane ? 0.16 : 0.1)) continue;
    const s = R.r(16, e.len - 16),
      t = lane ? 'handcart' : R.b(0.4) ? 'tanker' : 'truck',
      sd = e.two && R.b(0.5) ? -1 : 1,
      S = lane ? 0.6 : 1.22;
    if (!lane && e.hw < 4.2) continue;
    edgeAt(e, s, o);
    const k = (e.hw - S - 0.12) * sd,
      x = o.x + o.dz * k,
      z = o.z - o.dx * k;
    if (blockAt(x, z) >= 0 || !LAND(x, z) || distSolid(x, z, S + 0.3) || PARKED.some(p => Math.abs(p.x - x) + Math.abs(p.z - z) < 7))
      continue;
    const i = PARKED.length;
    PARKED.push({
      i,
      type: t,
      x,
      z,
      yaw: Math.atan2(o.dx * sd, o.dz * sd) + (lane ? R.r(-0.05, 0.05) : 0),
      paint: t === 'truck' ? undefined : srgb(PAINTS[t][i % PAINTS[t].length]),
    });
    pkGrid.addBox(x, z, x, z, i);
  }
}
/* freight: which of VEH[type].carry lies on it, -1 for none. The bag has the colour of its company, and so has the rider's shirt */
const LORRYCOL = [
    ['#d8661a', '#b3261c', '#e0a21c', '#e2d3a8'],
    ['#1d4f8f', '#1f7a72', '#2a6fb0', '#17406e'],
    ['#e3b02c', '#e9e2cc', '#2f7d3a', '#c9551f'],
  ].map(l => l.map(srgb)),
  BAGCOL = [
    ['#d8401c', '#e2571f'],
    ['#17806a', '#1f8f78'],
  ].map(q => q.map(srgb)),
  TARPCOL = ['#2f4a3a', '#25436b', '#5c4a2c', '#7a3320', '#2b2f33'].map(srgb);
{
  const nv = newVeh;
  newVeh = function (type, x, z, yaw, o) {
    const kind = type !== 'bus' && VEH[type] && (VEH[type].bus || type === 'bus1') ? type : null,
      v = nv(kind ? 'bus' : type, x, z, yaw, o);
    /* all buses stay a 'bus' for everybody else; the body, the seats, the way they drive are another's. 15q_buses.js knows who runs where and when */ if (
      kind ||
      (type === 'bus' && v.ai === 'lane')
    )
      busWear(v, kind || busKind(x, z), o);
    const S = v.S;
    if (!S) return v;
    if (S.carry) {
      v.freight = v.id % S.carry.length;
      if (type === 'delivery') {
        v.freightC = BAGCOL[v.freight][0];
        if (v.driver) v.driver = BAGCOL[v.freight][1];
      }
    }
    /* one lorry in three goes back empty, one in three without a tarpaulin; three painters share the town's lorries */ if (
      type === 'truck'
    ) {
      v.freight = (v.id % 3) - 1;
      v.freightC = v.freight ? undefined : TARPCOL[(v.id * 7) % TARPCOL.length];
      v.liv = ((v.id * 5) >> 1) % 3;
      if (!(o && o.paint)) v.paint = LORRYCOL[v.liv][(v.id * 3) % LORRYCOL[v.liv].length];
    }
    if (type === 'mini' || type === 'trike') v.freight = (((v.id * 7) % 5) % 3) - 1;
    if (type === 'cycle') {
      v.freight = (v.id * 7) % 5 < 2 ? v.id % 2 : -1;
      v.lights = 0;
    }
    if (type === 'pbike') v.lights = 1;
    if (type === 'handcart') {
      v.lights = 0;
      v.noEnter = true;
      /* wood and rope: it bends and spills, but there is nothing to burn */ v.hp = 1e6;
    }
    if (S.two && v.ai === 'parked' && type !== 'bike') v.roll = v.stand = -0.16;
    /* every second one is on a call, lights turning */ if (type === 'ambulance' && v.ai === 'lane' && v.id & 1) v.siren = 1;
    /* so much white glows when it is whiter than this */ if (type === 'ambulance' && v.paint && v.paint[0] < 1.5)
      v.paint = Array.from(v.paint, q => Math.min(q, 0.74));
    return v;
  };
}
/* while a vehicle that wears another body is drawn, that body stands in for its type, so the cockpit, the wheels and the seat code all see the right one */
{
  const dr = vrDraw;
  vrDraw = function (v) {
    const t = v.type,
      k = v.S && v.S.key && VR.types[v.S.key] ? v.S.key : t,
      q = v.liv && VR.types[k + '@' + v.liv];
    if (k === t && !q) return dr(v);
    const a = VR.types[t],
      b = VEH[t],
      w = CABIN.sw[t];
    VR.types[t] = q || VR.types[k];
    if (k !== t && VEH[k]) {
      VEH[t] = VEH[k];
      CABIN.sw[t] = CABIN.sw[k];
    }
    try {
      dr(v);
    } finally {
      VR.types[t] = a;
      VEH[t] = b;
      if (w) CABIN.sw[t] = w;
      else delete CABIN.sw[t];
    }
  };
}
/* the height map that people stand, climb and fall on (13e): a lorry's body, a tank and whatever lies on top belong to it */
{
  const vm = vehMap,
    vt = vehTop,
    G = {},
    piece = (type, k) => {
      const id = type + k;
      if (!G[id]) {
        VEH._ = VEH[type];
        VR.types._ = VR.types[k];
        G[id] = vm('_');
        delete HTOP._;
        delete VEH._;
        delete VR.types._;
      }
      return G[id];
    };
  vehMap = function (type) {
    if (HTOP[type]) return HTOP[type];
    const M = vm(type);
    for (const k of VEH[type].with || []) {
      if (k.inside) continue;
      const q = piece(type, k.p || k).h,
        /* a name is a string, and strings have an at() of their own */ y = k.p ? k.at[1] : 0,
        dj = k.p ? Math.round(k.at[2] / HC) * M.nx : 0;
      for (let i = 0; i < q.length; i++) {
        const j = i + dj;
        if (q[i] > 0 && j >= 0 && j < M.h.length && q[i] + y > M.h[j]) M.h[j] = q[i] + y;
      }
    }
    return M;
  };
  vehTop = function (v, lx, lz) {
    const h = vt(v.S.key && v.S.key !== v.type && VEH[v.S.key] ? { type: v.S.key } : v, lx, lz),
      S = v.S,
      k = S.carry && !S.two && v.freight >= 0 && S.carry[v.freight];
    if (!k) return h;
    const M = piece(v.type, k),
      i = clamp(Math.floor((lx + M.hw) / HC), 0, M.nx - 1),
      j = clamp(Math.floor((lz + M.hl) / HC), 0, M.nz - 1);
    return Math.max(h, M.h[j * M.nx + i]);
  };
}
/* a handcart sets out at walking pace */
{
  const st = spawnTraffic;
  spawnTraffic = function (...a) {
    const n = VEHS.length,
      r = st(...a),
      v = VEHS[n];
    if (r && v && v.S.push) {
      const k = 1 / (v.v || 1);
      v.vx *= k;
      v.vz *= k;
      v.v = 1;
      v.lights = 0;
    }
    return r;
  };
}
/* on a scooter you sit upright, feet side by side on the floor: [x, hip, z, bars x y z, half grip width, foot x y z], as seatOf() in 13c counts them */
{
  const so = seatOf;
  seatOf = function (v) {
    const t = v.type,
      k = (t === 'bus' && v.S && v.S.key) || t;
    /* remembered by kind, not by type: each bus has its own driver's place */ if (k !== t) {
      if (!SEATS[k]) {
        const was = SEATS[t];
        delete SEATS[t];
        SEATS[k] = so(v);
        if (was) SEATS[t] = was;
        else delete SEATS[t];
      }
      return SEATS[k];
    }
    if (SEATS[t] || t !== 'scooter') return so(v);
    const s = so(v);
    s[7] = 0.105;
    s[9] = 0.4;
    return s;
  };
}
{
  const an = animate;
  animate = function (c, dt) {
    if (c.st === 'ride' && c.upright !== undefined) c.lean = c.upright;
    return an(c, dt);
  };
  const dd = drawDriver;
  drawDriver = function (v, q) {
    if (v.hd) v.hd.upright = v.S.upright;
    dd(v, q);
  };
}
/* bicycles: the feet go round with the cranks (12 turns those), heavier riders push slower. Who rides what: tiffin men, milkmen, everybody; on the police motorcycle a constable in a white helmet */
{
  const po = procPost;
  procPost = function (c) {
    po(c);
    const v = c.dv;
    if (!v || !v.S || !v.S.cycle || c.st !== 'ride') return;
    const k = c.o.size || 1,
      K = v.S.crank,
      a = (v.spin || 0) * K[3],
      y0 = v.S.drv[1] + 0.06 - 0.58 * k,
      z0 = v.S.drv[2];
    for (const e of [1, -1]) {
      const q = a + (e > 0 ? 0 : PI);
      reach(
        c,
        e > 0 ? 'l' : 'r',
        (e * 0.112) / k,
        (K[1] + 0.17 * Math.cos(q) + 0.08 - y0) / k,
        (K[2] + 0.17 * Math.sin(q) - 0.045 - z0) / k,
        0.15 * e,
        1,
        0.6,
      );
    }
  };
}
{
  const dd = drawDriver;
  drawDriver = function (v, q) {
    if (!v.hd && (v.type === 'cycle' || v.type === 'pbike')) {
      const R = RNG(v.id * 7919 + 3),
        cop = v.type === 'pbike',
        dab = v.type === 'cycle' && v.freight === 1,
        c = (v.hd = newPerson(R, cop ? 'police' : dab ? 'dabbawala' : 'cabbie', 0, 0, 0, 0));
      c.o.umb = c.o.bag = c.o.prop = c.o.hold = c.o.hs = null;
      c.o.phone = 0;
      if (cop) c.o.g = [['helmetB', srgb('#e9ebea')]];
      else if (!dab) {
        c.o.g = null;
        c.o.shirt = v.driver;
      }
      c.st = 'ride';
      c.rootQ = new THREE.Quaternion();
    }
    dd(v, q);
  };
}
/* a handcart has neither engine nor horn; whoever asks for them gets silence (and the man says what he thinks) */
HOOK.load.push(() => {
  /* SOUND keeps one row per type (17g_motors.js): the new types borrow a neighbour's engine, doors and horn */ const MX =
    typeof MOTORX !== 'undefined' ? MOTORX : null;
  if (MX)
    for (const [k, like, o] of [
      ['delivery', 'bike', { lv: 0.5 }],
      ['pbike', 'bike', { fam: 'bullet', lv: 0.62 }],
      ['mini', 'tempo', { lv: 0.52, old: 0.5, rate: 1.14 }],
      ['luxe', 'sedan', { lv: 0.24, rate: 0.92 }],
      ['tanker', 'truck', {}],
      ['stbus', 'bus', { lv: 1, old: 0.9, rate: 0.93 }],
      ['scbus', 'bus', { lv: 0.8, old: 0.5, rate: 1.1 }],
      ['slbus', 'bus', { lv: 0.85, old: 0.1, rate: 0.9, horn: 'tempo' }],
      ['apbus', 'bus', { lv: 0.7, old: 0, rate: 0.94 }],
      ['tour', 'bus', { lv: 0.75, old: 0.8, rate: 1.06 }],
      ['ttvan', 'suv', { lv: 0.5, old: 0.2, rate: 0.94 }],
      /* electric: until there is a sound of its own ('elec'), the belt of a scooter, slow and far away */ [
        'edd',
        'scooter',
        { lv: 0.06, rate: 0.55, door: 'bus', horn: 'bus', tyre: 1.3, air: 1 },
      ],
      ['emidi', 'scooter', { lv: 0.05, rate: 0.62, door: 'bus', horn: 'bus', tyre: 1.1, air: 1 }],
    ])
      if (!MX[k] && MX[like]) MX[k] = Object.assign({}, MX[like], o);
  /* what the garage does not fit to a motorcycle, rickshaw, tempo or lorry it does not fit to their relatives either */ if (
    typeof FITS !== 'undefined'
  )
    for (const k in FITS)
      for (const [a, b] of [
        ['delivery', 'bike'],
        ['pbike', 'bike'],
        ['cycle', 'bike'],
        ['trike', 'auto'],
        ['mini', 'tempo'],
        ['tanker', 'truck'],
        ['ambulance', 'truck'],
        ['ttvan', 'tempo'],
      ])
        if (FITS[k][4].includes(b) && !FITS[k][4].includes(a)) FITS[k][4].push(a);
  const mute = v => v && v.H && v.H.eng === 'none',
    h3 = SND.horn3D,
    ho = SND.hornOn,
    en = SND.engine,
    /* a bicycle bell: SOUND's own, or two quick strokes on whatever rings */ ring = v => {
      if (MX && MX.cycle) {
        v.hnT = 0;
        h3(v);
        return;
      }
      const d = hyp(v.x - camera.position.x, v.z - camera.position.z),
        k = 0.34 * sat(1 - d / 26);
      if (k < 0.02 || !SND.clank) return;
      SND.clank(k);
      setTimeout(() => SND.clank(k * 0.8), 105);
    };
  let was = false;
  SND.horn3D = v => {
    if (mute(v) && !(MX && MX[v.type])) {
      if (v.S.cycle) ring(v);
      else if (v.hd && SND.shout) SND.shout(v.hd);
    } else h3(v);
  };
  if (ho)
    SND.hornOn = (on, v) => {
      if (on && !was && v && v.S && v.S.cycle) ring(v);
      was = !!on;
      ho(on && !mute(v), v);
    };
  SND.engine = v => en(mute(v) ? null : v);
});
/* ---------- the handcart: a man leans into the crossbar and walks as fast as the wheels turn ---------- */
{
  const dd = drawDriver;
  drawDriver = function (v, q) {
    if (v.S.pose !== 'pull') return dd(v, q);
    let c = v.hd;
    if (!c) {
      c = v.hd = newPerson(RNG(v.id * 7919 + 3), 'cabbie', 0, 0, 0, 0);
      c.o.umb = c.o.bag = c.o.prop = null;
      c.o.phone = 0;
      c.o.shirt = v.driver;
      c.pull = v;
    }
    const d = v.S.drv,
      s = Math.sin(v.yaw),
      k = Math.cos(v.yaw);
    c.x = v.x + s * d[2];
    c.z = v.z + k * d[2];
    c.y = v.y0;
    c.yaw = v.yaw;
    c.sp = Math.abs(v.v) < 0.12 ? 0 : v.v;
    c.st = c.sp ? 'walk' : 'idle';
    animate(c, FDT);
    drawPerson(c, 0);
  };
  const pr = procPre;
  procPre = function (c) {
    pr(c);
    if (c.pull) {
      bendF(c.sp ? 0.34 : 0.1);
      adj(5, 1, 0, 0, c.sp ? -0.24 : 0);
    }
  };
  const po = procPost;
  procPost = function (c) {
    po(c);
    if (!c.pull) return;
    const S = c.pull.S,
      k = c.o.size || 1,
      y = S.whl[1] / k,
      z = (S.whl[2] - S.drv[2]) / k;
    for (const [n, e] of [
      ['L', 1],
      ['R', -1],
    ])
      reach(c, n, e * 0.25, y, z, 0.6 * e, -1, -0.3);
  };
}
