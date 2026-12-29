/* ============================================================
   18j  THE GARAGE: repairs, a new coat of paint, better parts, fittings that suit a Mumbai car, second-hand vehicles, and room for your own. All of it happens at Rathod Motors,
        his father's workshop (the house: 09f, the room: 18w). Two lean-tos of corrugated sheet in Kalbadevi and Colaba belong to other people: a quick repair, a coat of paint, a car for rent
   ============================================================ */
/* list: the vehicles he owns. A record outlives the vehicle in the street: r.v is the one outside at the moment, if any.
   own: Arjun's first taxi, which is always his */
const GARAGE = {
  list: [],
  own: { id: 0, t: 'taxi', c: null, up: {}, fit: {}, hp: 100, boot: {} },
  id: 1,
  men: [],
  built: 0,
  pv: null,
  back: null,
  rent: null,
};
/* own: the bench is his, the hands are his, he only pays for the parts. spots: where a vehicle can stand [u, v, yaw of the house], the first free one counts; long ones wait at the kerb */
const GPLACE = [
  {
    n: 'Dinkar’s Auto Works',
    sub: 'Kalbadevi',
    dev: 'दिनकर ऑटो वर्क्स',
    who: 'Dinkar',
    x: 575.2,
    z: -1668.6,
    yaw: 0.231,
    spot: [4.35, 1.571],
  },
  { n: 'Anton’s Garage', sub: 'Colaba Causeway', dev: 'अँटनचं गॅरेज', who: 'Anton', x: 607.4, z: 1468.3, yaw: 1.05, spot: [8.2, 0] },
  {
    n: 'Rathod Motors',
    sub: 'Dhobi Talao',
    dev: 'राठोड मोटर्स',
    own: 1,
    x: rtW(0.8, 0.8)[0],
    z: rtW(0.8, 0.8)[1],
    yaw: RTH.yaw,
    spot: [5.3, 1.571],
    spots: [
      [2.75, -4.7, 0],
      [-1.25, -3.1, 0],
      [2.75, 1.75, 0],
      [-1.25, 1.75, 0],
    ],
  },
];
/* second-hand: [name, price, standing needed, how much the boot takes, a word about it] */
const LOT = {
  bike: ['Commuter motorcycle', 3200, 0, 4, 'Starts with one kick. Sometimes two. Never three before noon.'],
  scooter: ['Family scooter', 2800, 0, 8, 'Has carried four people and a gas cylinder. Not by you, please.'],
  auto: ['Auto-rickshaw', 5200, 0, 12, 'Three wheels, no regrets.'],
  taxi: ['Another kaali-peeli', 7500, 1, 18, 'Same age as yours, better behaved.'],
  hatch: ['Family hatchback', 9000, 1, 18, 'One owner, a retired bank officer who only drove it to the temple.'],
  tempo: ['Goods tempo', 8200, 1, 60, 'Carries a wedding, or everything after one.'],
  sedan: ['Big sedan', 16500, 3, 22, 'The previous owner became a minister. Or stopped being one.'],
  suv: ['Jeep', 22000, 3, 30, 'Potholes see it coming and close themselves.'],
  truck: ['Goods truck', 26000, 3, 90, 'Horn OK please. Very OK.'],
  luxe: [
    'Mayura saloon',
    48000,
    5,
    26,
    'Leather, silence, and a clock that costs more than your taxi. Rustom washes his hands before he touches it.',
  ],
  delivery: ['Delivery bike', 3600, 0, 10, 'Comes with the bag. The smell of biryani is free.'],
  ambulance: ['Retired ambulance', 14500, 3, 60, 'She has seen everything. Please do not use the siren to buy milk.'],
  cycle: ['Bicycle', 900, 0, 2, 'No petrol, no papers, no excuses.'],
  trike: ['Goods three-wheeler', 6400, 0, 34, 'Turns round inside a tea stall. Please do not try.'],
  mini: ['Mini goods carrier', 11500, 1, 46, 'Small lorry, large promises.'],
  ttvan: ['Tempo Traveller', 21000, 2, 40, 'Sixteen seats, thirty-one relatives.'],
  tanker: ['Water tanker', 30000, 3, 20, 'In April the whole building waves at you.'],
  bus: ['Double-decker bus', 60000, 5, 90, 'Please do not ask how Rustom got it. He also does not know.'],
};
const RENTAL = { bike: 120, auto: 180, hatch: 320, sedan: 480 },
  RENT_T = 720;
/* respray colours, then how the coat shines */
const SPRAY = [
  ['Kaali black', '#0b0b0e'],
  ['Double-decker red', '#a5161c'],
  ['Sea-link blue', '#1f4f9a'],
  ['Monsoon green', '#1f5a3c'],
  ['Alphonso mango', '#e39a1c'],
  ['Pearl white', '#ecebe4'],
  ['Steel grey', '#6d7378'],
  ['Gulkand pink', '#c9487a'],
  ['Turmeric', '#d9a514'],
  ['Midnight', '#141a33'],
  ['Copper pot', '#8c4a22'],
  ['Lagoon', '#1c8a8a'],
  ['Kokum', '#5a1830'],
  ['Wedding gold', '#c9962e', 5],
];
const COATS = [
  ['Gloss', 1, 0],
  ['Metallic', 2, 150],
  ['Matte', 3, 100],
];
/* better parts. Each step: what it adds, and what it costs */
const PARTS = {
  eng: {
    n: 'Engine',
    pic: 'piston',
    p: [900, 1900, 3600],
    d: 'More pull and a higher top speed. Also more opinions from the exhaust.',
    s: ['Rebored and cleaned', 'Bigger carburettor', 'Rustom’s secret'],
  },
  brk: {
    n: 'Brakes',
    pic: 'disc',
    p: [500, 1100, 2100],
    d: 'Stops sooner. Passengers will thank you, loudly.',
    s: ['New shoes', 'Discs in front', 'Discs all round'],
  },
  tyr: {
    n: 'Tyres',
    pic: 'it_tyre',
    p: [450, 1200],
    d: 'More grip in corners, and much more in the rain.',
    s: ['New rubber', 'Soft rubber'],
  },
  sus: {
    n: 'Springs',
    pic: 'spring',
    p: [400, 950],
    d: 'Less rolling and rocking. The gods on the dashboard sit still at last.',
    s: ['Stiffer springs', 'Low and stiff'],
  },
  arm: {
    n: 'Body',
    pic: 'plate',
    p: [700, 1600, 2900],
    d: 'Every knock does less harm. A little heavier.',
    s: ['Welded seams', 'Steel ribs', 'Truck plates'],
  },
};
const HORNS = [
  ['The old horn', null, 0, 'horn'],
  ['Bus trumpet', 'bus', 220, 'horn'],
  ['Rickshaw giggle', 'auto', 120, 'horn'],
  ['Sedan ladder', 'car', 260, 'horn'],
  ['Scooter tweet', 'bike', 90, 'horn'],
  ['Taxi classic', 'taxi', 150, 'horn'],
];
/* fittings: [name, price, picture, a word, which vehicles can't have it] */
const FITS = {
  carrier: [
    'Roof carrier',
    480,
    'carrier',
    'With a tin trunk that nobody has opened since Pune.',
    ['bike', 'scooter', 'auto', 'bus', 'truck', 'tempo'],
  ],
  garland: ['Marigold garland', 60, 'flowers', 'Fresh every week, on the house. For the radiator, not for you.', []],
  charm: ['Lemon and seven chillies', 15, 'charm', 'Against the evil eye, traffic police and Mondays.', []],
  lights: ['Festival lights', 350, 'fairy', 'Forty bulbs round the roof. The whole signal will hum along.', ['bike', 'scooter']],
  horn: ['Brass bulb horn', 160, 'horn', 'Only for show. The show is excellent.', ['bus', 'truck']],
  spoiler: ['Boot wing', 620, 'wing', 'Adds nothing except happiness.', ['bike', 'scooter', 'auto', 'bus', 'truck', 'tempo', 'suv']],
  kite: ['Kite on the aerial', 40, 'kitep', 'Last January’s champion. Undefeated, slightly torn.', ['bus', 'truck']],
  rimS: ['Steel moon caps', 380, 'rims', 'You can shave in them.', ['bike', 'scooter', 'auto', 'bus']],
  rimG: ['Gold star rims', 900, 'rimg', 'Five points, no shame.', ['bike', 'scooter', 'auto', 'bus']],
};
/* ---------- figures ---------- */
/* a vehicle with better parts gets its own copy of the handling numbers */
/* the springs-and-tyres model keeps its own table (HX): there the better parts make a private copy as well */
const HXRAW = [
    'm',
    'ld',
    'fw',
    'hc',
    'gv',
    'top',
    'a',
    'fd',
    'tq',
    'mu',
    'mx',
    'pf',
    'pr',
    'br',
    'bf',
    'bl',
    'abs',
    'lock',
    'sr',
    'hz',
    'zh',
    'rg',
    'fr',
    'zr',
    'pg',
    'fp',
    'zp',
    'rf',
    'iz',
    'sh',
    'esc',
    'lean',
  ],
  hxBase = t =>
    typeof HX !== 'undefined' ? HX[t] || (VEH[t] && HANDLE[t] ? hxOf({ type: t, S: VEH[t], H: HANDLE[t] }) && HX[t] : null) : null;
function hxTuned(t, u) {
  const b = hxBase(t);
  if (!b) return null;
  const X = {};
  for (const k of HXRAW) if (b[k] !== undefined) X[k] = b[k];
  const e = u.eng || 0,
    q = u.brk || 0,
    g = u.tyr || 0,
    s = u.sus || 0,
    a = u.arm || 0;
  X.a *= 1 + 0.13 * e - 0.02 * a;
  X.top *= 1 + 0.07 * e;
  X.gv = X.gv.map(v => v * (1 + 0.07 * e));
  X.br *= 1 + 0.11 * q;
  X.bl *= 1 - 0.2 * q;
  X.mu *= 1 + 0.07 * g;
  X.mx *= 1 + 0.06 * g;
  X.rg *= 1 - 0.22 * s;
  X.pg *= 1 - 0.2 * s;
  X.hz *= 1 + 0.1 * s;
  X.m *= 1 + 0.05 * a;
  return X;
}
function tuneUp(v) {
  const kt = v.S && HANDLE[v.S.key] ? v.S.key : v.type,
    u = v.up || {},
    h = HANDLE[kt];
  if (!h) return;
  if (v.S && !v.S.craft && hxBase(kt)) {
    const any = ['eng', 'brk', 'tyr', 'sus', 'arm'].some(k => u[k]);
    v.X = any ? hxReady(hxTuned(kt, u), v.S) : kt !== v.type ? hxOf({ type: kt, S: v.S, H: h }) : undefined;
  }
  const e = u.eng || 0,
    b = u.brk || 0,
    t = u.tyr || 0,
    s = u.sus || 0,
    a = u.arm || 0;
  v.H =
    e + b + t + s + a
      ? Object.assign({}, h, {
          a: h.a * (1 + 0.13 * e - 0.02 * a),
          vmax: h.vmax * (1 + 0.07 * e),
          br: h.br * (1 + 0.15 * b),
          grip: h.grip * (1 + 0.1 * t),
          K: h.K * (1 + 0.25 * s),
          C: h.C * (1 + 0.22 * s),
          rl: h.rl * (1 - 0.25 * s),
          pt: h.pt * (1 - 0.2 * s),
          mass: h.mass * (1 + 0.05 * a),
        })
      : h;
}
const STATN = ['Speed', 'Pull', 'Brakes', 'Grip', 'Body'];
function carStats(type, up) {
  const X = hxTuned(type, up);
  if (X)
    return [
      X.top / 44,
      X.a / 13,
      X.br / 14.5,
      X.mu / 1.28,
      (0.35 + 0.15 * (up.arm || 0)) * (X.m > 5000 ? 1.4 : X.m > 1400 ? 1.15 : X.m < 300 ? 0.5 : 1),
    ].map(sat);
  const v = { type, up };
  tuneUp(v);
  const h = v.H || HANDLE[type];
  return [
    h.vmax / 52,
    h.a / 11,
    h.br / 20,
    h.grip / 11,
    (0.35 + 0.15 * (up.arm || 0)) *
      (type === 'bus' ? 1.2 : type === 'suv' || type === 'truck' ? 1.1 : type === 'bike' || type === 'scooter' ? 0.5 : 1),
  ].map(sat);
}
{
  const st = struck;
  struck = function (v, x, z, nx, nz, p, src) {
    st(v, x, z, nx, nz, p * (1 - 0.15 * ((v.up && v.up.arm) || 0)), src);
  };
  const ho = SND.hornOn;
  SND.hornOn = (on, v) => ho(on, v && v.up && v.up.horn ? { H: { eng: v.up.horn } } : v);
}
/* any colour on any body: a paint value of two and more means "new coat" (two = gloss, four = metallic, six = matte). On taxis, rickshaws
   and buses, whose paint is part of the model, the big dark and strong panels are painted over while pale and yellow trim stays */
{
  const mk = makeVehicleMaterials;
  makeVehicleMaterials = function () {
    mk();
    const f = MAT.veh.onBeforeCompile,
      A = 'vCol*mix(vec3(1.),pnt,step(.9,vSrf.w))';
    MAT.veh.onBeforeCompile = s => {
      f(s);
      let t = s.fragmentShader;
      if (!t.includes(A)) return;
      const i = t.indexOf(A),
        j = t.indexOf(';', i),
        fin = /float rgh=/.test(t) && /cc=isP/.test(t);
      t =
        t.slice(0, i) +
        'coat_(vCol,pnt,vSrf.w)' +
        t.slice(i + A.length, j + 1) +
        (fin ? ' if(pnt.r>3.5&&vSrf.w>.5){ if(pnt.r<5.5){ mtl=.62; rgh=.30; } else { rgh=.66; cc=0.; } }' : '') +
        t.slice(j + 1);
      s.fragmentShader = t.replace(
        'void main() {',
        'vec3 coat_(vec3 c,vec3 p,float w){ if(p.r<1.5) return c*mix(vec3(1.),p,step(.9,w)); if(w<.5) return c; p-=2.*floor(p.r*.5+.001); float hi=max(c.r,max(c.g,c.b)); return w>.9?c*p:hi<.42||c.r>.3&&c.g<.12||c.b>.25&&c.r<.12||c.g>.09&&c.r<.05?p:c; }\nvoid main() {',
      );
    };
  };
}
const coatOf = (hex, k) => srgb(hex).map(v => Math.min(0.995, v) + 2 * k),
  coatK = c => (c && c[0] >= 2 ? Math.floor(c[0] / 2 + 0.001) : 0);
/* ---------- fittings: real pieces that sit on the real skin of each vehicle ---------- */
{
  const P = K.plain,
    M = K.metal;
  Object.assign(WARE, {
    piston: g => {
      g.mat(M, 0xc9cdd0, 0.25, 0.9);
      g.lathe(
        0,
        0,
        [
          [0.001, 0.11],
          [0.04, 0.11],
          [0.04, 0.165],
          [0.038, 0.167],
          [0.038, 0.172],
          [0.04, 0.174],
          [0.04, 0.2],
          [0.001, 0.203],
        ],
        20,
      );
      g.mat(M, 0x8a8f92, 0.4, 0.8);
      g.box(-0.012, 0.02, -0.007, 0.012, 0.13, 0.007);
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 0.012, -0.012));
      g.lathe(
        0,
        0,
        [
          [0.014, 0],
          [0.026, 0],
          [0.026, 0.024],
          [0.014, 0.024],
        ],
        16,
      );
      g.mtx(null);
      g.pop();
    },
    disc: g => {
      g.push();
      g.mtx(new M4().makeRotationX(PI / 2 - 0.25).setPosition(0, 0.13, 0));
      g.mat(M, 0xb4b8ba, 0.22, 0.95);
      g.lathe(
        0,
        0,
        [
          [0.05, 0],
          [0.13, 0],
          [0.13, 0.012],
          [0.05, 0.012],
        ],
        28,
      );
      g.mat(M, 0x4a4d50, 0.5, 0.7);
      g.lathe(
        0,
        0,
        [
          [0.001, -0.004],
          [0.052, -0.004],
          [0.052, 0.022],
          [0.001, 0.022],
        ],
        18,
      );
      g.mat(P, 0xb3261e, 0.4);
      g.bx(0.1, -0.012, 0, 0.07, 0.036, 0.1);
      g.mtx(null);
      g.pop();
    },
    keyring: g => {
      g.mat(M, 0xc9cdd0, 0.25, 0.9);
      const L = [];
      for (let i = 0; i <= 24; i++) {
        const q = (i / 24) * TAU;
        L.push([Math.sin(q) * 0.03, 0.17 + Math.cos(q) * 0.03, 0]);
      }
      g.tube(L, 0.0028, 5);
      for (const [a, c] of [
        [-0.35, 0xc9a24a],
        [0.3, 0xb9bec2],
      ]) {
        g.push();
        g.mtx(new M4().makeRotationZ(a).setPosition(Math.sin(a) * 0.02, 0.145, a * 0.01));
        g.mat(M, c, 0.3, 0.85);
        g.lathe(
          0,
          0,
          [
            [0.01, -0.018],
            [0.018, -0.016],
            [0.018, -0.012],
            [0.01, -0.01],
          ],
          14,
        );
        g.box(-0.017, -0.036, -0.0016, 0.017, -0.004, 0.0016);
        g.box(-0.006, -0.125, -0.0014, 0.006, -0.034, 0.0014);
        for (let i = 0; i < 4; i++) g.box(0.006, -0.118 + i * 0.016, -0.0013, 0.012 + (i % 2) * 0.004, -0.11 + i * 0.016, 0.0013);
        g.mtx(null);
        g.pop();
      }
      g.mat(P, 0xf5b400, 0.4);
      g.box(-0.022, 0.02, 0.01, 0.022, 0.075, 0.018);
      g.mat(P, 0x141414, 0.4);
      g.box(-0.022, 0.02, 0.0101, 0.022, 0.045, 0.0182);
    },
    spring: g => {
      g.mat(P, 0xc8281c, 0.35);
      const L = [];
      for (let i = 0; i <= 90; i++) {
        const a = (i / 90) * TAU * 6;
        L.push([Math.cos(a) * 0.045, 0.02 + (i / 90) * 0.2, Math.sin(a) * 0.045]);
      }
      g.tube(L, 0.0075, 6);
      g.mat(M, 0x3a3d40, 0.5, 0.6);
      g.cyl(0, 0, 0, 0.055, 0.014, 0.055, 16);
      g.cyl(0, 0.226, 0, 0.055, 0.24, 0.055, 16);
      g.cyl(0, 0.014, 0, 0.014, 0.226, 0.014, 10);
    },
    plate: g => {
      g.mat(M, 0x8f9598, 0.45, 0.8);
      g.box(-0.15, 0, -0.004, 0.15, 0.2, 0.004);
      g.mat(M, 0x5a5e61, 0.5, 0.7);
      for (const x of [-0.13, -0.045, 0.045, 0.13])
        for (const y of [0.02, 0.18]) {
          g.push();
          g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, y, 0.004));
          g.dome(0, 0, 0, 0.008, 0.005, 8, 3);
          g.mtx(null);
          g.pop();
        }
      g.box(-0.15, 0.092, 0.004, 0.15, 0.108, 0.012);
    },
    charm: g => lemonChilli(g, 0, 0.3, 0),
    carrier: g => {
      g.push();
      carrierOn(g, [-0.3, 0.3, -0.24, 0.24], () => 0, true);
      g.pop();
    },
    fairy: g => {
      g.mat(P, 0x1c2a1c, 0.6);
      const A = [];
      for (let i = 0; i <= 24; i++) A.push([(i / 24 - 0.5) * 0.5, 0.14 + 0.05 * Math.cos((i / 24) * TAU * 2), 0]);
      g.tube(A, 0.0025, 4);
      for (let i = 0; i <= 24; i += 2) {
        g.mat(P, BULBS[(i / 2) % 5], 0.25, 0, 1);
        g.dome(A[i][0], A[i][1] - 0.03, 0, 0.01, 0.024, 7, 3);
      }
    },
    wing: g => {
      wingOn(g, 0, 0.02, 0, 0.42);
    },
    kitep: g => {
      g.push();
      g.mtx(new M4().makeRotationZ(0.2));
      kiteOn(g, 0, 0.16, 0, 0.15);
      g.mtx(null);
      g.pop();
    },
    rims: g => {
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2 - 0.3).setPosition(0, 0.13, 0));
      rimCap(g, 0.13, 0);
      g.mtx(null);
      g.pop();
    },
    rimg: g => {
      g.push();
      g.mtx(new M4().makeRotationZ(PI / 2 - 0.3).setPosition(0, 0.13, 0));
      rimCap(g, 0.13, 1);
      g.mtx(null);
      g.pop();
    },
  });
}
const BULBS = [0xff4a2a, 0xffc21a, 0x3ad06a, 0x3a8aff, 0xff5fc0];
/* three small shapes used twice: in the picture and on the car */
function lemonChilli(g, x, y, z) {
  g.mat(K.plain, 0x1a1a1a, 0.8);
  g.tube(
    [
      [x, y, z],
      [x, y - 0.16, z],
    ],
    0.0014,
    3,
  );
  g.mat(K.plain, 0xf0d02a, 0.45);
  g.lathe(
    x,
    z,
    [
      [0.001, y - 0.035],
      [0.01, y - 0.037],
      [0.018, y - 0.052],
      [0.018, y - 0.062],
      [0.01, y - 0.077],
      [0.001, y - 0.08],
    ],
    10,
  );
  for (let i = 0; i < 7; i++) {
    const s = i % 2 ? 1 : -1,
      h = y - 0.088 - i * 0.009;
    g.mat(K.plain, i === 6 ? 0x1a1512 : 0x3f8a2a, 0.35);
    g.tube(
      [
        [x, h, z],
        [x + s * 0.018, h - 0.006, z + 0.006],
        [x + s * 0.04, h - 0.022, z + 0.008],
      ],
      0.0052,
      5,
      0.0012,
    );
  }
}
function carrierOn(g, R, top, small, rack) {
  const [x0, x1, z0, z1] = R,
    k = small ? 0.45 : 1,
    r = 0.011 * k,
    H = rack || Math.max(top(x0, z0), top(x1, z0), top(x0, z1), top(x1, z1), top(0, (z0 + z1) / 2)) + 0.07 * k;
  g.mat(K.metal, 0x2a2c2e, 0.5, 0.6);
  if (!rack) {
    for (const y of [H, H + 0.1 * k])
      g.tube(
        [
          [x0, y, z0],
          [x1, y, z0],
          [x1, y, z1],
          [x0, y, z1],
          [x0, y, z0],
        ],
        r,
        6,
      );
    for (let i = 0; i <= 5; i++) {
      const z = lerp(z0, z1, i / 5);
      g.tube(
        [
          [x0, H, z],
          [x1, H, z],
        ],
        r * 0.8,
        5,
      );
    }
    for (const x of [x0, x1])
      for (const i of [0, 0.5, 1]) {
        const z = lerp(z0, z1, i);
        g.tube(
          [
            [x, top(x, z) - 0.004, z],
            [x, H + 0.1 * k, z],
          ],
          r,
          5,
        );
      }
  }
  /* the tin trunk, a rolled mattress, rope over both */ const y = H + r;
  g.mat(K.metal, 0x2f5a48, 0.45, 0.4);
  const w = (x1 - x0) * 0.62,
    cz = lerp(z0, z1, 0.42);
  g.box(x0 + 0.05 * k, y, cz - 0.2 * k, x0 + 0.05 * k + w, y + 0.26 * k, cz + 0.2 * k);
  g.mat(K.metal, 0xb9a24a, 0.4, 0.8);
  for (const q of [0.2, 0.8])
    g.box(x0 + 0.05 * k + w * q - 0.012 * k, y, cz - 0.205 * k, x0 + 0.05 * k + w * q + 0.012 * k, y + 0.265 * k, cz + 0.205 * k);
  g.mat(K.plain, 0xb0603a, 0.9);
  g.push();
  g.mtx(new M4().makeRotationZ(PI / 2).setPosition(x1 - 0.04 * k, y + 0.13 * k, lerp(z0, z1, 0.84)));
  g.lathe(
    0,
    0,
    [
      [0.001, 0],
      [0.12 * k, 0],
      [0.12 * k, (x1 - x0) * 0.9],
      [0.001, (x1 - x0) * 0.9],
    ],
    14,
  );
  g.mtx(null);
  g.pop();
  g.mat(K.plain, 0xd8c090, 0.9);
  g.tube(
    [
      [x0, H, cz - 0.1 * k],
      [x0 + 0.05 * k, y + 0.275 * k, cz],
      [x0 + 0.05 * k + w, y + 0.275 * k, cz + 0.05 * k],
      [x1, H, cz + 0.1 * k],
    ],
    0.007 * k,
    5,
  );
}
function wingOn(g, x, y, z, w) {
  g.mat(K.plain, 0x141416, 0.3);
  const q = [
    [-0.085, 0],
    [0.085, 0.012],
    [0.08, 0.03],
    [-0.09, 0.04],
  ];
  for (let i = 0; i < 4; i++) {
    const a = q[i],
      b = q[(i + 1) % 4];
    g.quad(
      [x + w, y + 0.13 + a[1], z - a[0]],
      [x - w, y + 0.13 + a[1], z - a[0]],
      [x - w, y + 0.13 + b[1], z - b[0]],
      [x + w, y + 0.13 + b[1], z - b[0]],
    );
  }
  for (const s of [-1, 1]) {
    g.box(x + s * w - 0.008, y + 0.06, z - 0.1, x + s * w + 0.008, y + 0.19, z + 0.1);
    g.box(x + s * w * 0.6 - 0.01, y - 0.02, z - 0.05, x + s * w * 0.6 + 0.01, y + 0.14, z + 0.04);
  }
}
function kiteOn(g, x, y, z, s) {
  for (const f of [1, -1]) {
    const q = [
      [0, -s],
      [s * 0.82, 0.06 * s],
      [0, s],
      [-s * 0.82, 0.06 * s],
    ];
    g.mat(K.plain, 0xd8272a, 0.7);
    const t = i => [x + q[i][0], y + q[i][1], z + f * 0.001];
    if (f > 0) g.quad(t(0), t(1), t(2), t(3));
    else g.quad(t(3), t(2), t(1), t(0));
  }
  g.mat(K.plain, 0xf2d64a, 0.7);
  for (const f of [0.002, -0.002]) {
    const a = [x - s * 0.3, y - s * 0.55, z + f],
      b = [x + s * 0.3, y - s * 0.55, z + f],
      c = [x + s * 0.3, y + s * 0.6, z + f],
      d = [x - s * 0.3, y + s * 0.6, z + f];
    if (f > 0) g.quad(a, b, c, d);
    else g.quad(b, a, d, c);
  }
  g.mat(K.wood, 0xb08a50, 0.7);
  g.tube(
    [
      [x, y - s, z + 0.004],
      [x, y + s, z + 0.004],
    ],
    0.0025,
    4,
  );
  g.tube(
    [
      [x - s * 0.8, y, z + 0.004],
      [x, y + s * 0.2, z + 0.006],
      [x + s * 0.8, y, z + 0.004],
    ],
    0.0022,
    4,
  );
  g.mat(K.plain, 0xd8272a, 0.7);
  g.tube(
    [
      [x, y - s, z],
      [x + 0.02, y - s * 1.3, z + 0.01],
      [x - 0.015, y - s * 1.6, z],
    ],
    0.004,
    4,
  );
}
function rimCap(g, r, star) {
  if (!star) {
    g.mat(K.metal, 0xd4d8da, 0.12, 0.95);
    g.lathe(
      0,
      0,
      [
        [r, 0],
        [r * 0.96, 0.014],
        [r * 0.78, 0.024],
        [r * 0.4, 0.04],
        [0.001, 0.046],
      ],
      28,
    );
    g.mat(K.metal, 0x3a3d40, 0.4, 0.7);
    g.lathe(
      0,
      0,
      [
        [r * 0.3, 0.0425],
        [r * 0.16, 0.0475],
        [r * 0.15, 0.046],
      ],
      18,
    );
    return;
  }
  g.mat(K.metal, 0xc9962e, 0.22, 0.9);
  g.lathe(
    0,
    0,
    [
      [r * 1.0, 0],
      [r * 0.98, 0.018],
      [r * 0.86, 0.02],
      [r * 0.85, 0.004],
    ],
    28,
  );
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU,
      c = Math.cos(a),
      s = Math.sin(a),
      q = (u, w, y) => [u * c - w * s, y, u * s + w * c];
    g.quad(
      q(0.02, (0.045 * r) / 0.13, 0.034),
      q(r * 0.92, (0.022 * r) / 0.13, 0.016),
      q(r * 0.92, (-0.022 * r) / 0.13, 0.016),
      q(0.02, (-0.045 * r) / 0.13, 0.034),
    );
    g.quad(
      q(0.02, (-0.045 * r) / 0.13, 0.034),
      q(r * 0.92, (-0.022 * r) / 0.13, 0.016),
      q(r * 0.92, (-0.022 * r) / 0.13, 0.002),
      q(0.02, (-0.045 * r) / 0.13, 0.01),
    );
    g.quad(
      q(0.02, (0.045 * r) / 0.13, 0.01),
      q(r * 0.92, (0.022 * r) / 0.13, 0.002),
      q(r * 0.92, (0.022 * r) / 0.13, 0.016),
      q(0.02, (0.045 * r) / 0.13, 0.034),
    );
  }
  g.dome(0, 0.03, 0, r * 0.2, 0.016, 14, 4);
}
/* the skin itself: how high the vehicle is over (x, z), and how far forward or back or out it reaches at a height */
const SKIN = {};
function skinOf(type) {
  if (SKIN[type]) return SKIN[type];
  const T = VR.types[type],
    N = T.near || T,
    G = [N.body, N.glass]
      .filter(Boolean)
      .map(b => b.m.geometry)
      .map(g => [g.attributes.position.array, g.index.array]);
  /* a line along one axis against every triangle; keeps the farthest hit in direction s */ const ray = (A, a, b, s) => {
    const B = (A + 1) % 3,
      C = (A + 2) % 3;
    let best = null;
    for (const [p, ix] of G)
      for (let i = 0; i < ix.length; i += 3) {
        const u = ix[i] * 3,
          v = ix[i + 1] * 3,
          w = ix[i + 2] * 3,
          x0 = p[u + B] - a,
          y0 = p[u + C] - b,
          x1 = p[v + B] - a,
          y1 = p[v + C] - b,
          x2 = p[w + B] - a,
          y2 = p[w + C] - b,
          c0 = x1 * y2 - x2 * y1,
          c1 = x2 * y0 - x0 * y2,
          c2 = x0 * y1 - x1 * y0;
        if ((c0 < 0 || c1 < 0 || c2 < 0) && (c0 > 0 || c1 > 0 || c2 > 0)) continue;
        const d = c0 + c1 + c2;
        if (Math.abs(d) < 1e-12) continue;
        const h = (p[u + A] * c0 + p[v + A] * c1 + p[w + A] * c2) / d;
        if (best === null || h * s > best * s) best = h;
      }
    return best;
  };
  const S = VEH[type],
    hit = (x, z) => ray(1, z, x, 1),
    top = (x, z) => hit(x, z) ?? S.h,
    front = (x, y) => ray(2, x, y, 1) ?? S.hl,
    back = (x, y) => ray(2, x, y, -1) ?? -S.hl,
    side = (y, z, s) => ray(0, y, z, s) ?? s * S.hw;
  /* the flat part of the roof, read beside the middle so that a taxi's lamp doesn't count */ const Q = [];
  let hi = 0;
  for (let z = -S.hl + 0.05; z < S.hl; z += 0.06) {
    const y = hit(0.3, z);
    if (y === null || y > S.h + 0.3) continue;
    Q.push([z, y]);
    hi = Math.max(hi, y);
  }
  const F = Q.filter(q => q[1] > hi - 0.055),
    z0 = F.length ? F[0][0] : -0.3,
    z1 = F.length ? F[F.length - 1][0] : 0.3;
  let hw = 0.3;
  for (let x = 0.3; x < S.hw; x += 0.03) {
    const y = hit(x, (z0 + z1) / 2);
    if (y === null || y < hi - 0.085) break;
    hw = x;
  }
  /* the old taxi carries a chrome rack: the roof is under it */ if (type === 'taxi')
    return (SKIN[type] = {
      top: (x, z) => (Math.abs(x) < 0.6 && z > -1 && z < 0.5 ? Math.min(top(x, z), 1.465) : top(x, z)),
      front,
      back,
      side,
      z0: -0.9,
      z1: 0.4,
      hw: 0.53,
      hi: 1.55,
      rack: hi + 0.012,
    });
  return (SKIN[type] = { top, front, back, side, z0, z1, hw, hi });
}
const FITGEO = {};
function fitGeo(type, fit) {
  const on = Object.keys(fit)
      .filter(k => fit[k] === 1 && FITS[k] && !FITS[k][4].includes(type) && !k.startsWith('rim'))
      .sort(),
    key = type + ':' + on.join();
  if (key in FITGEO) return FITGEO[key];
  if (!on.length) return (FITGEO[key] = null);
  const g = new GB(4000),
    s = skinOf(type),
    S = VEH[type],
    P = K.plain,
    M = K.metal,
    lamp = (S.head && S.head[0]) || [0.5, 0.7, S.hl];
  if (fit.carrier === 1 && on.includes('carrier')) {
    const z1 = S.sign ? Math.min(s.z1 - 0.06, S.sign[2] - 0.16) : s.z1 - 0.1;
    if (s.rack) carrierOn(g, [-0.4, 0.4, -0.78, 0.02], s.top, false, s.rack);
    else carrierOn(g, [-s.hw + 0.06, s.hw - 0.06, s.z0 + 0.06, z1], s.top);
  }
  if (on.includes('lights')) {
    const w = s.hw - 0.01,
      L = [];
    for (const [a, b, c, d] of [
      [-w, s.z1, w, s.z1],
      [w, s.z1, w, s.z0],
      [w, s.z0, -w, s.z0],
      [-w, s.z0, -w, s.z1],
    ]) {
      const n = Math.max(2, Math.round(hyp(c - a, d - b) / 0.1));
      for (let i = 0; i < n; i++) {
        const x = lerp(a, c, i / n),
          z = lerp(b, d, i / n);
        L.push([x, s.top(x, z) + 0.012 + 0.01 * (i % 2), z]);
      }
    }
    L.push(L[0]);
    g.mat(P, 0x18301c, 0.6);
    g.tube(L, 0.004, 4);
    L.forEach((p, i) => {
      g.mat(P, BULBS[i % 5], 0.25, 0, 1);
      g.dome(p[0], p[1], p[2], 0.016, 0.03, 7, 3);
    });
  }
  if (on.includes('garland')) {
    /* across the grille, or round the one lamp */ const two = S.two || S.three,
      w = Math.min(0.52, Math.abs(lamp[0]) || 0.4),
      y0 = lamp[1] + 0.13,
      n = two ? 15 : 34,
      r = two ? 0.024 : 0.03;
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1,
        a = (i / (n + 1)) * TAU,
        x = two ? Math.sin(a) * 0.125 : u * w,
        y = two ? lamp[1] + Math.cos(a) * 0.125 : y0 - (1 - u * u) * 0.24,
        z = two ? lamp[2] + 0.03 : s.front(x, y) + 0.028;
      g.mat(P, i % 6 === 5 ? 0xe8e0c8 : i % 2 ? 0xf08a12 : 0xf2b41a, 0.85);
      g.dome(x, y, z, r, r, 7, 3);
      g.lathe(
        x,
        z,
        [
          [0.001, y - r],
          [r * 0.8, y - r * 0.6],
          [r, y],
        ],
        7,
      );
    }
  }
  if (on.includes('charm')) {
    const y = S.two ? 0.62 : lamp[1] - 0.1,
      x = S.two || S.three ? 0.06 : 0;
    lemonChilli(g, x, y, s.front(x, y - 0.06) + 0.03);
  }
  if (on.includes('horn')) {
    /* on the driver's side, where an elbow can reach it */ const two = S.two,
      y = two ? S.whl[1] - 0.02 : S.three ? 1.02 : lamp[1] + 0.24,
      z = two ? S.whl[2] + 0.05 : S.three ? 0.55 : 0.62,
      x = two ? -0.16 : s.side(y, z, -1) - 0.035;
    g.mat(M, 0xc9962e, 0.22, 0.9);
    g.push();
    g.mtx(new M4().makeRotationX(PI / 2).setPosition(x, y, z));
    g.lathe(
      0,
      0,
      [
        [0.012, -0.1],
        [0.014, 0.02],
        [0.024, 0.07],
        [0.052, 0.115],
        [0.056, 0.118],
        [0.048, 0.112],
        [0.001, 0.06],
      ],
      16,
    );
    g.mat(P, 0x141414, 0.7);
    g.lathe(
      0,
      0,
      [
        [0.001, -0.2],
        [0.022, -0.195],
        [0.034, -0.165],
        [0.03, -0.13],
        [0.012, -0.1],
      ],
      12,
    );
    g.mtx(null);
    g.pop();
    g.mat(M, 0x2a2c2e, 0.5, 0.6);
    g.tube(
      [
        [x, y - 0.012, z],
        [x + (two ? 0.08 : 0.05), y - 0.03, z],
      ],
      0.006,
      5,
    );
  }
  if (on.includes('spoiler')) {
    const z = s.back(0.3, lamp[1] + 0.15) + 0.22,
      y = Math.max(s.top(0.35, z), s.top(-0.35, z));
    wingOn(g, 0, y, z, Math.min(S.hw - 0.14, 0.62));
  }
  if (on.includes('kite')) {
    const two = S.two || S.three,
      x = two ? 0.2 : -S.hw + 0.1,
      z = two ? -S.hl + 0.3 : S.hl * 0.42,
      y = s.top(x, z),
      Y = Math.max(s.hi, S.two ? 1.1 : 0) + 0.62;
    g.mat(M, 0x2a2c2e, 0.4, 0.7);
    g.tube(
      [
        [x, y - 0.02, z],
        [x, lerp(y, Y, 0.5), z - 0.04],
        [x, Y, z - 0.1],
      ],
      0.005,
      5,
      0.002,
    );
    kiteOn(g, x, Y - 0.02, z - 0.115, 0.17);
  }
  return (FITGEO[key] = g.geo());
}
/* once a frame: fittings follow their vehicle, rims turn with the wheels */
const RIMS = { m: [null, null] };
function rimMesh(i) {
  if (RIMS.m[i]) return RIMS.m[i];
  const g = new GB(800);
  g.push();
  g.mtx(new M4().makeRotationZ(-PI / 2));
  rimCap(g, 1, i);
  g.mtx(null);
  g.pop();
  const m = new THREE.InstancedMesh(g.geo(), MAT.kit, 32);
  m.frustumCulled = false;
  m.castShadow = false;
  m.receiveShadow = true;
  m.layers.set(LAYER_DYN);
  m.count = 0;
  scene.add(m);
  return (RIMS.m[i] = m);
}
function fitDraw() {
  const n = [0, 0];
  for (const r of [GARAGE.own, ...GARAGE.list]) {
    const v = r.v,
      f = v && v.fit;
    let show = !!f && !v.gone && !v.blown && VEHS.includes(v);
    if (show && hyp(v.x - camera.position.x, v.z - camera.position.z) > 130) show = false;
    const geo = show ? fitGeo(v.type, f) : null;
    if (!geo) {
      if (r.m) r.m.visible = false;
    } else {
      if (!r.m) {
        Object.defineProperty(r, 'm', { value: new THREE.Mesh(geo, MAT.kit), enumerable: false, configurable: true });
        r.m.matrixAutoUpdate = false;
        r.m.frustumCulled = false;
        r.m.castShadow = r.m.receiveShadow = true;
        r.m.layers.set(LAYER_DYN);
        scene.add(r.m);
      }
      if (r.m.geometry !== geo) r.m.geometry = geo;
      r.m.visible = true;
    }
    if (!show) continue;
    const d = v.dm;
    _e1.set((v.pitch || 0) + ((d && d.pitch) || 0), v.yaw, (v.roll || 0) + ((d && d.roll) || 0), 'YXZ');
    _q1.setFromEuler(_e1);
    _vm.compose(_v1.set(v.x, v.y, v.z), _q1, _sc.set(1, 1, 1));
    if (geo) {
      r.m.matrix.copy(_vm);
      r.m.matrixWorldNeedsUpdate = true;
    }
    const S = v.S,
      k = f.rimG === 1 ? 1 : f.rimS === 1 ? 0 : -1;
    if (k < 0 || S.two || S.three || S.hl > 3.4) continue;
    const m = rimMesh(k),
      cy = Math.cos(v.yaw),
      sy = Math.sin(v.yaw);
    for (const [wx, wz, st] of [
      [S.tr, S.wb[0], 1],
      [-S.tr, S.wb[0], 1],
      [S.tr, S.wb[1], 0],
      [-S.tr, S.wb[1], 0],
    ]) {
      if (n[k] > 31) break;
      const o = wx > 0 ? 1 : -1,
        W = VR.wheels[S.wheel],
        ow = (((W && W.w) || 0.16) * 0.5 * S.wr) / 0.3 + 0.004,
        x = wx + o * ow;
      _e1.set((v.spin || 0) * o, v.yaw + (st ? v.steer || 0 : 0) + (o < 0 ? PI : 0), 0, 'YXZ');
      _q2.setFromEuler(_e1);
      _wm.compose(
        _v1.set(v.x + x * cy + wz * sy, (v.y0 ?? v.y) + S.wr - Math.sin(v.pitch0 || 0) * wz, v.z - x * sy + wz * cy),
        _q2,
        _sc.set(S.wr * 0.66, S.wr * 0.66, S.wr * 0.66),
      );
      m.instanceMatrix.array.set(_wm.elements, n[k]++ * 16);
    }
  }
  RIMS.m.forEach((m, i) => {
    if (!m) return;
    m.count = n[i];
    m.visible = n[i] > 0;
    if (n[i]) m.instanceMatrix.needsUpdate = true;
  });
}
HOOK.draw.push(fitDraw);
/* ---------- records and the vehicles they stand for ---------- */
const recOf = v => (!v || v.rec === undefined ? null : v.rec === 0 ? GARAGE.own : GARAGE.list.find(r => r.id === v.rec) || null),
  slots = () => (rankI() >= 3 ? 8 : 6),
  plain = n => n.replace(/^Kaali-Peeli /, ''),
  fair = p => Math.max(5, Math.round((p * (rankI() >= 2 ? 0.9 : 1)) / 5) * 5),
  /* at his own bench he only pays for the parts */ cut = p => fair(p * (GARAGE.at && GARAGE.at.own ? 0.7 : 1)),
  rWho = () => (GARAGE.at && !GARAGE.at.own ? GARAGE.at.who : RATHOD.man && RATHOD.man('rustom') ? 'Rustom' : 'Arjun');
/* number plate and wear hang on the vehicle's number; owned ones get their own, above any the street will ever use */
const newVid = () => {
  let i = 0;
  for (let k = 0; k < 60; k++) {
    i = 500000 + Math.floor(rng() * 400000);
    if (hash(i * 31 + 7) < 0.45 && !GARAGE.list.some(r => r.vid === i)) break;
  }
  return i;
};
function dressVeh(v, r) {
  v.rec = r.id;
  Object.defineProperty(r, 'v', { value: v, writable: true, enumerable: false, configurable: true });
  if (r.id) {
    v.id = r.vid;
    v.hp = Math.max(8, r.hp);
  }
  if (r.c) v.paint = r.c.slice();
  else if (r.id === 0) v.paint = [1, 1, 1];
  v.up = r.up;
  v.fit = r.fit;
  v.look = (r.lk | 0) & 15;
  v.rim = r.rm || undefined;
  v.keep = true;
  tuneUp(v);
  return v;
}
/* where a vehicle comes to stand; beside it when somebody's own car is there already */
const spotOf = (P, len = 2.1) => {
  if (P.spots && len < 2.7)
    for (const [u, v, a] of P.spots) {
      if (v < 0 && (RATHOD.sh[u < 0.75 ? 0 : 1].k < 0.9 || (u > 1 && RATHOD.st.rani < 2))) continue;
      const [x, z] = rtW(u, v);
      let ok = true;
      vehiclesNear(x, z, 3.6, q => {
        if (!q.gone && (q === PL.on || q.keep) && q !== GARAGE.pv) ok = false;
      });
      if (ok) return [x, z, P.yaw + a];
    }
  const s = Math.sin(P.yaw),
    c = Math.cos(P.yaw),
    side = P.spot[1] ? 5.4 : 3.1;
  let first = null;
  for (const [o, f] of [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [1, 1],
    [-1, 1],
    [2, 0],
    [-2, 0],
  ]) {
    const l = o * side,
      d = P.spot[0] + f * (P.spot[1] ? 0 : 5.6),
      q = [P.x + s * d + c * l, P.z + c * d - s * l, P.yaw + P.spot[1]];
    first = first || q;
    let ok =
      !distSolid(q[0], q[1], 0.9) &&
      !distSolid(q[0] + Math.sin(q[2]) * len, q[1] + Math.cos(q[2]) * len, 0.7) &&
      !distSolid(q[0] - Math.sin(q[2]) * len, q[1] - Math.cos(q[2]) * len, 0.7);
    vehiclesNear(q[0], q[1], 3.4, v => {
      if (v === PL.on || (v.keep && v !== GARAGE.pv)) ok = false;
    });
    if (ok) return q;
  }
  return first;
};
const garageNew = (t, vid, paint) => ({
  id: GARAGE.id++,
  t,
  n: plain(VEH[t].name),
  vid: vid || newVid(),
  c: paint ? paint.slice() : null,
  up: {},
  fit: {},
  hp: 100,
  boot: {},
});
/* take one out. Whatever copy of it is still in the street goes first, so there is never a second one */
function garageOut(r, P) {
  if (PL.on && PL.on === r.v) return r.v;
  if (r.v && !r.v.gone) {
    r.v.gone = true;
    r.v.keep = false;
  }
  const s = spotOf(P, VEH[r.t].hl);
  vehiclesNear(s[0], s[1], 4.6, q => {
    if (q !== PL.on && !q.keep) {
      q.gone = true;
      q.keep = false;
    }
  });
  const v = newVeh(r.t, s[0], s[1], s[2], { ai: 'mine', lights: 0.4, sign: r.t === 'taxi' ? 1 : 0 });
  v.y0 = v.y = groundAt(s[0], s[1], 30);
  dressVeh(v, r);
  VEHS.push(v);
  if (r.id === 0) GAME.taxi = v;
  r.wreck = false;
  return v;
}
function garageIn(v) {
  const r = recOf(v);
  if (!r) return;
  if (PL.on === v) exitVehicle(true);
  r.hp = Math.round(v.hp);
  v.gone = true;
  v.keep = false;
  r.v = null;
}
/* the phone: Bunty brings it to you */
function garageSend(r) {
  if (r.v && r.v === PL.on) return;
  if (!r.id && RATHOD.st.rani < 2) {
    UI.toast('Rani does not run yet');
    return;
  }
  if (r.v && !r.v.gone) {
    r.v.gone = true;
    r.v.keep = false;
  }
  const v = bringCar(r.t, r.c, null);
  dressVeh(v, r);
}
const valueOf = r => {
  const l = LOT[r.t],
    up = Object.entries(r.up).reduce((a, [k, n]) => a + (PARTS[k] ? PARTS[k].p.slice(0, n).reduce((x, y) => x + y, 0) : 0), 0);
  return Math.round((((l ? l[1] * 0.5 : 0) + up * 0.35) * (0.4 + (0.6 * (r.wreck ? 0 : r.hp)) / 100)) / 10) * 10;
};
let gT = 0;
HOOK.sim.push(dt => {
  const G = GARAGE;
  if (G.work) {
    G.work.t -= dt;
    if ((G.work.n -= dt) < 0) {
      G.work.n = 0.24;
      const v = G.work.v,
        a = rng() * TAU,
        x = v.x + Math.sin(a) * v.S.hw,
        z = v.z + Math.cos(a) * v.S.hl * 0.8;
      burst('spark', x, v.y0 + 0.5 + rng() * 0.5, z, 5);
      if (SND.clank) SND.clank(0.35);
      else SND.thud(0.25);
    }
    if (G.work.t <= 0) G.work = null;
  }
  if (G.rent) {
    const q = G.rent,
      v = q.v;
    if (!VEHS.includes(v) || v.gone) G.rent = null;
    else if ((q.t -= dt) < 60 && !q.told) {
      q.told = 1;
      UI.toast('One minute left on the rented ' + plain(v.S.name).toLowerCase());
    } else if (q.t <= 0 && v !== PL.on) {
      G.rent = null;
      v.keep = false;
      v.ai = 'parked';
      v.left = 0;
      UI.toast('Time is up. Bunty takes the ' + plain(v.S.name).toLowerCase() + ' back');
    }
  }
  if ((gT -= dt) > 0) return;
  gT = 0.4;
  if (GAME.taxi && GAME.taxi.rec !== 0) dressVeh(GAME.taxi, G.own);
  for (const r of G.list) {
    const v = r.v;
    if (!v) continue;
    if (v.gone || !VEHS.includes(v)) {
      r.v = null;
      continue;
    }
    r.hp = Math.round(v.hp);
    if (v.wrecked || v.blown || v.dead) {
      r.hp = 0;
      r.wreck = true;
    }
  }
  GPLACE.forEach((P, i) => {
    if (P.own) return;
    /* has its own house and its own people */ const d = hyp(P.x - PL.x, P.z - PL.z);
    if (d < 320 && !P.done) {
      P.done = true;
      garageShed(P);
    }
    const near = d < 95;
    if (near && !P.men) {
      P.men = [
        [-1.35, 1.25, 0.35, 'uncle', 'mouche'],
        [1.9, 2.05, -0.5, 'youth', 'youth'],
      ].map(([x, z, a, ty, old], j) => {
        const c = Math.cos(P.yaw),
          s = Math.sin(P.yaw),
          X = P.x + x * c + z * s,
          Z = P.z - x * s + z * c,
          p = newPerson(RNG(991 + i * 7 + j), 0, X, CURB, Z, P.yaw + a);
        if (HUM.by[ty] || HUM.by[old]) {
          p.o.ty = HUM.by[ty] ? ty : old;
          p.o.k = 'm';
        }
        p.o.shirt = srgb(j ? '#3a5a78' : '#c9b48a');
        p.o.pant = srgb('#33363c');
        p.o.g = [];
        p.o.umb = p.o.bag = p.o.prop = p.o.hold = p.o.hs = null;
        p.o.phone = 0;
        p.mode = 'keep';
        p.st = 'idle';
        p.hold = p.keep = true;
        p.hp = 60;
        p.kaka = j;
        p.name = j ? 'Bala' : P.who;
        p.brain = menBrain;
        p.home = [X, Z, P.yaw + a];
        PEDS.push(p);
        return p;
      });
    } else if (P.men && d > 130) {
      for (const p of P.men) {
        p.gone = true;
        p.keep = false;
      }
      P.men = null;
    }
  });
});
/* the mechanic and his helper: they work, they look up when you come, and they never start a fight */
function menBrain(p, dt) {
  if (p.st === 'down') return;
  const d = hyp(PL.x - p.x, PL.z - p.z),
    h = p.home;
  p.sp = 0;
  if (p.st === 'hit') {
    if ((p.bt = (p.bt || 1) - dt) < 0) {
      p.bt = 1;
      p.st = 'idle';
    }
    return;
  }
  const see = d < 6;
  p.yaw = dampA(p.yaw, see ? Math.atan2(PL.x - p.x, PL.z - p.z) : h[2], 4, dt);
  p.st = see && (PANEL.on || Math.sin(GAME.t * 0.7 + p.kaka * 2) > 0.2) ? 'talk' : 'idle';
  if (hyp(p.x - h[0], p.z - h[1]) > 0.05) {
    p.x = damp(p.x, h[0], 2, dt);
    p.z = damp(p.z, h[1], 2, dt);
  }
}
/* ---------- police and paint ---------- */
function copsWatch() {
  if (!(WANTED.stars > 0)) return false;
  const see = q => {
    const d = hyp(q.x - PL.x, q.z - PL.z);
    if (d > 75) return false;
    for (let i = 1.5; i < d; i += 1.6) {
      const k = i / d,
        X = lerp(PL.x, q.x, k),
        Z = lerp(PL.z, q.z, k);
      for (const j of solidsNear(X, Z, 0.2)) if (SOLID.h[j] > 2.5 && circleSolid(X, Z, 0.05, j)) return false;
    }
    return true;
  };
  return WANTED.units.some(see) || PEDS.some(p => p.cop && p.brain && p.st !== 'down' && see(p));
}
function shakeOff() {
  if (!(WANTED.heat > 0) && !(WANTED.stars > 0)) return false;
  if (typeof policeForget === 'function') policeForget('paint');
  WANTED.heat = 0;
  WANTED.cool = 0;
  clearCops();
  return true;
}
/* ---------- the counter: one panel, tabs for each kind of work, the vehicle itself in the picture ---------- */
const KAKA = {
    own: [
      'Come, dikra. Mind the oil. No, the other oil.',
      'What did you do to her this time?',
      'I heard you from two signals away. That is not a compliment.',
      'Tea first, then engine. The order is important.',
    ],
    quick: [
      'Quick job? We only do quick jobs.',
      'New sound, new colour, new life?',
      'I can fix it. I can fix anything. Mostly.',
      'Ten minutes. Bombay minutes.',
    ],
    alone: ['The bench is free. So am I.', 'What is she telling me today?', 'Baba’s spanner, my hands. Let us see.'],
  },
  DONE_ = [
    'There. Do not touch the wet part.',
    'Better than new. New was never this good.',
    'Drive her round the block. If she comes back, you pay. You paid already? Good.',
    'My best work this week. It is Monday.',
  ];
const kakaSay = () => DONE_[Math.floor(rng() * DONE_.length)],
  workOn = (v, t = 1.1) => {
    GARAGE.work = { v, t, n: 0 };
  },
  tryOn = (v, o) => {
    const b = GARAGE.back;
    v.paint = (o && o.paint) || b.paint;
    v.up = (o && o.up) || b.up;
    v.fit = (o && o.fit) || b.fit;
    v.look = o && o.look !== undefined ? o.look : b.look || 0;
    v.rim = (o && o.rim !== undefined ? o.rim : b.rim) || undefined;
  };
function garageOpen(P, tab) {
  const G = GARAGE,
    v = PL.on,
    i = GPLACE.indexOf(P);
  if (GAME.fade || (PANEL.on && !PANEL.o.garage)) return;
  if (P.own && !RATHOD.st.power) {
    UI.toast('No current, no work. The main switch comes first');
    SND.jingle('fail');
    return;
  }
  if (v && copsWatch()) {
    UI.toast('Not while the police are looking. Lose them first.');
    SND.jingle('fail');
    return;
  }
  if (v && (v.S.hl > 6 || v.type === 'police')) {
    UI.toast(v.type === 'police' ? 'Nobody here will even look at that one' : 'That will not fit');
    return;
  }
  G.at = P;
  if (v) {
    v.vx = v.vz = v.v = 0;
    v.up = v.up || {};
    G.back = { paint: v.paint, up: v.up, fit: v.fit, look: v.look || 0, rim: v.rim || '' };
  } else G.back = null;
  const busy = !!GAME.active,
    T = [];
  if (v)
    T.push(
      { n: 'Mend', rows: () => rowsMend(v) },
      ...(v.S.cycle || (P.own && !RATHOD.st.comp) ? [] : [{ n: 'Paint', rows: () => rowsPaint(v) }]),
      ...(P.own
        ? [
            { n: 'Parts', rows: () => rowsParts(v) },
            ...(v.S.cycle ? [] : [{ n: 'Horn', rows: () => rowsHorn(v) }]),
            { n: 'Extras', rows: () => rowsFits(v) },
          ]
        : []),
    );
  if (!busy && P.own) T.push({ n: 'Mine', rows: rowsMine });
  if (!busy && !v) T.push(...(P.own ? [{ n: 'Second-hand', rows: rowsLot }] : [{ n: 'Rent', rows: rowsRent }]));
  if (!T.length) {
    UI.toast('Finish the job first, then we talk engines');
    return;
  }
  const man = P.own && typeof RATHOD.man === 'function' && RATHOD.man('rustom'),
    says = KAKA[!P.own ? 'quick' : man ? 'own' : 'alone'];
  openPanel({
    garage: 1,
    title: P.n + ', ' + P.sub,
    dev: P.dev,
    who: P.own ? (man ? 'Rustom' : 'Arjun') : P.who,
    line: says[Math.floor(rng() * says.length)],
    tabs: T,
    tab: tab
      ? Math.max(
          0,
          T.findIndex(t => t.n === tab),
        )
      : 0,
    verb: 'Do it',
    turn: 1,
    noItem: 1,
    foot: P.own ? 'His own hands: only the parts cost money.' : 'Everything is fixed here except the price.',
    cam: garageCam,
    bars: garageBars,
    look: garageLook,
    close: garageClose,
  });
}
function garageClose() {
  const G = GARAGE,
    v = PL.on;
  if (G.back && v) {
    const r = recOf(v);
    v.paint = G.back.paint;
    v.up = G.back.up;
    v.fit = G.back.fit;
    v.look = G.back.look || 0;
    v.rim = G.back.rim || undefined;
    tuneUp(v);
    if (r) {
      r.up = v.up;
      r.fit = v.fit;
      r.lk = v.look;
      r.rm = v.rim || '';
    }
  }
  if (G.pv) {
    G.pv.gone = true;
    G.pv.keep = false;
    G.pv = null;
  }
  SND.hornOn(false);
  G.back = null;
}
/* looking at a row shows it on the vehicle; nothing is his until it is paid */
function garageLook(r) {
  const G = GARAGE,
    v = PL.on;
  if (v && G.back) tryOn(v, r && r.trial);
  if (G.pv && !(r && r.lot)) {
    G.pv.gone = true;
    G.pv.keep = false;
    G.pv = null;
  }
  if (r && r.lot && !v) {
    const s = spotOf(G.at);
    if (G.pv) {
      G.pv.gone = true;
      G.pv.keep = false;
    }
    vehiclesNear(s[0], s[1], 4.6, q => {
      if (!q.keep) q.gone = true;
    });
    const q = (G.pv = newVeh(r.lot, s[0], s[1], s[2], { ai: 'parked', keep: true, noEnter: true, lights: 0.4, id: r.vid }));
    if (r.rec) {
      q.paint = (r.rec.c || q.paint).slice();
      q.fit = r.rec.fit;
    } else if (r.paint) q.paint = r.paint;
    else r.paint = q.paint;
    q.y0 = q.y = groundAt(s[0], s[1], 30);
    VEHS.push(q);
  }
}
const garageCam = () => {
  const G = GARAGE,
    r = PANEL.L && PANEL.L[PANEL.i],
    v = PL.on || G.pv;
  if (v) {
    const S = v.S,
      f = r && r.see,
      c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      at = (x, y, z, a, d, el) => camAt(v.x + x * c + z * s, v.y0 + y, v.z - x * s + z * c, v.yaw + a, d, el, 0.3, 40);
    return f === 'front'
      ? at(0, 0.75, S.hl * 0.9, 0.35, 2.6, 0.1)
      : f === 'back'
        ? at(0, 1.0, -S.hl * 0.8, PI - 0.5, 3.0, 0.16)
        : f === 'roof'
          ? at(0, S.h, 0, 0.8, 3.6, 0.3)
          : f === 'wheel'
            ? at(S.tr, 0.35, S.wb[0], PI / 2 - 0.35, 1.9, 0.06)
            : camCar(v, 0.75, 4.4);
  }
  const P = G.at,
    s = Math.sin(P.yaw),
    c = Math.cos(P.yaw);
  if (P.own) {
    const q = (u, y, v) => {
      const [x, z] = rtW(u, v);
      return [x, CURB + y, z];
    };
    return { p: q(5.6, 1.75, -1.6), l: q(-0.6, 0.9, -5.2), f: 58 };
  }
  return camAt(P.x + s * 1.6, CURB + 1.45, P.z + c * 1.6, P.yaw + 0.3, 5.6, 0.06, 0.3, 46);
};
const garageBars = r => {
  const v = PL.on,
    t = v ? v.type : r && r.lot;
  if (!t || !HANDLE[t] || !r || !(r.next || r.lot || r.stats)) return null;
  const up = v ? GARAGE.back.up || {} : r.rec ? r.rec.up : {},
    a = carStats(t, up),
    b = r.next ? carStats(t, Object.assign({}, up, { [r.next]: (up[r.next] || 0) + 1 })) : a;
  return STATN.map((n, i) => [n, a[i], b[i]]);
};
/* ---- mending ---- */
function rowsMend(v) {
  const G = GARAGE,
    r = recOf(v),
    full = repairPrice(v),
    half = LIFE.own.coupon > 0,
    fine = v.hp > 97 && !v.dm && !v.wrecked,
    nm = plain(v.S.name),
    L = [
      {
        n: fine ? 'Nothing to mend' : 'Full repair',
        s: fine
          ? 'She purrs. Leave her alone.'
          : 'Dents, glass, lamps, engine. ' + (half ? 'Half price with Rustom’s coupon' : 'She is at ' + Math.round(v.hp) + ' per cent'),
        pic: 'it_rod',
        stats: 1,
        p: fine ? 0 : cut(half ? full * 0.5 : full),
        book: 'Repair: ' + nm,
        d: 'Straight, painted over, and running. In that order.',
        has: () => (fine ? 'FINE' : false),
        buy: () => {
          if (half) LIFE.own.coupon--;
          mendCar(v);
          workOn(v);
          return kakaSay();
        },
      },
    ];
  L.push({
    n: 'Wash and polish',
    s: 'Better tips for ten minutes',
    pic: 'soap',
    p: cut(40),
    d: 'With two buckets, one cloth and a song.',
    has: () => (LIFE.mods.some(m => m.n === 'A shining car') ? 'SHINING' : false),
    buy: () => {
      addMod('pay', 1.12, 600, 'A shining car');
      return 'Now you can see your face in the bonnet. Sorry about that.';
    },
  });
  if (!r && LOT[v.type] && !G.rent) {
    const p = fair(LOT[v.type][1] * 0.6),
      full_ = G.list.length >= slots();
    L.push({
      n: 'Settle with the owner',
      s: 'Papers in your name, and she is yours',
      pic: 'cards',
      p,
      book: 'Bought: ' + nm,
      d: 'Rustom finds the owner, you pay a fair price, everybody drinks tea. After that you can keep her here and fit better parts.',
      off: () =>
        full_
          ? 'No room: ' + slots() + ' vehicles is the limit'
          : LOT[v.type][2] > rankI()
            ? 'For drivers of standing “' + RANKS[LOT[v.type][2]].n + '”'
            : '',
      buy: () => {
        const q = garageNew(v.type, 0, v.paint);
        q.hp = Math.round(v.hp);
        q.up = v.up || {};
        G.list.push(q);
        /* paid for: nobody looks for it any more */ if (typeof GAADI !== 'undefined' && GAADI.over && v.gd) {
          GAADI.over(v, 'done');
          v.gd = null;
        }
        dressVeh(v, q);
        G.back = { paint: v.paint, up: v.up, fit: v.fit, look: v.look || 0, rim: v.rim || '' };
        WANTED.heat = Math.max(0, WANTED.heat - 0.5);
        return 'Shake hands. Done. She is yours.';
      },
    });
  }
  if (r)
    L.push({
      n: 'Leave her here',
      s: r.id ? 'She waits for you in the garage' : 'Your first taxi. She sulks when alone.',
      pic: 'umbrella',
      p: null,
      d: 'Take her out again whenever you like, here or with a phone call.',
      off: () => (GAME.active ? 'You are in the middle of a job' : ''),
      buy: () => {
        closePanel();
        fadeTo(
          () => {
            const P = G.at;
            exitVehicle(true);
            garageIn(v);
            if (!r.id) GAME.taxi = null;
            const s = Math.sin(P.yaw),
              c = Math.cos(P.yaw);
            if (P.own) {
              const [x, z] = rtW(6.6, -4.1);
              placePlayer(x, z, P.yaw + 2.4);
            } else placePlayer(P.x + s * 3.6 + c * 0.6, P.z + c * 3.6 - s * 0.6, P.yaw);
          },
          'आराम',
          nm + ' is in the garage',
        );
      },
    });
  return L;
}
/* ---- paint ---- */
function rowsPaint(v) {
  const G = GARAGE,
    r = recOf(v),
    k = G.coat || 0,
    C = COATS[k],
    base = v.S.two ? 160 : v.S.hl > 3 ? 1400 : 380,
    hot = WANTED.stars > 0,
    own = v.type === 'taxi' || v.type === 'auto' || v.type === 'bus',
    L = [];
  L.push({
    n: 'Finish: ' + C[0],
    s: 'Press to change how it shines',
    pic: 'polish',
    p: null,
    d:
      C[0] === 'Matte'
        ? 'Swallows the light, and every fingerprint.'
        : C[0] === 'Metallic'
          ? 'Small glitter, big ideas.'
          : 'Like wet paint, for ever.',
    buy: () => {
      G.coat = (k + 1) % COATS.length;
    },
  });
  for (const [n, hex, rank] of SPRAY) {
    const c = coatOf(hex, C[1]);
    L.push({
      n,
      s: hot ? 'And the police look for another car' : C[0] + ' coat',
      sw: hex,
      p: cut(base + C[2]),
      book: 'Respray: ' + plain(v.S.name),
      trial: { paint: c },
      d: hot ? 'If no patrol sees you here, they will be looking for the old colour.' : '',
      off: () => (rank && rankI() < rank ? 'Only for a legend of the meter' : ''),
      has: () => (same3(G.back.paint, c) ? 'ON HER' : false),
      buy: () => {
        G.back.paint = c;
        v.paint = c;
        if (r) r.c = c.slice();
        workOn(v, 0.8);
        const q = shakeOff();
        return q ? 'And nobody saw. They are looking for a different car.' : kakaSay();
      },
    });
  }
  if (coatK(G.back.paint))
    L.push({
      n: 'Back to the old colours',
      s: own ? 'As the transport office likes it' : 'The way she left the factory',
      sw: own ? 'linear-gradient(#ffd23c 45%,#111 45%)' : '#cfcfcf',
      p: cut(base * 0.5),
      book: 'Respray: ' + plain(v.S.name),
      trial: { paint: [1, 1, 1] },
      buy: () => {
        const c = own ? [1, 1, 1] : srgb(PAINTS[v.type][0]);
        G.back.paint = v.paint = c;
        if (r) r.c = own ? null : c.slice();
        workOn(v, 0.8);
        shakeOff();
        return 'Tradition. I like it.';
      },
    });
  /* pearl lacquer and painted bands (drawn by 12_vehicles.js). Taxis, rickshaws and buses take them only over a new coat */
  if (!v.S.two && !v.S.three && (!own || coatK(G.back.paint))) {
    const lk = G.back.look || 0,
      put = k => {
        G.back.look = v.look = k;
        if (r) r.lk = k;
        workOn(v, 0.6);
        return kakaSay();
      };
    L.push({
      n: (lk & 3) === 3 ? 'Take the pearl off' : 'Pearl lacquer',
      s: 'Two colours, and she decides which',
      pic: 'polish',
      p: (lk & 3) === 3 ? cut(60) : cut(base * 0.9),
      book: 'Pearl lacquer: ' + plain(v.S.name),
      trial: { look: (lk & 12) | ((lk & 3) === 3 ? 0 : 3) },
      d: 'Over the colour she has. Best at sunset.',
      buy: () => put((lk & 12) | ((lk & 3) === 3 ? 0 : 3)),
    });
    for (const [i, n, s, p] of [
      [1, 'Twin stripes', 'Over bonnet and roof, all the way to Pune', 0.8],
      [2, 'Side band', 'She looks longer, you look faster', 0.6],
      [3, 'Chequered band', 'Like a cab, only without the meter', 0.8],
      [0, 'No stripes', 'Plain and honest', 0.2],
    ])
      L.push({
        n,
        s,
        pic: 'polish',
        p: cut(base * p),
        see: i === 1 ? 'front' : null,
        book: 'Stripes: ' + plain(v.S.name),
        trial: { look: (lk & 3) + 4 * i },
        has: () => (lk >> 2 === i ? 'ON HER' : false),
        buy: () => put((lk & 3) + 4 * i),
      });
  }
  return L;
}
/* ---- parts, horn, fittings ---- */
const MINEONLY = 'Only for a vehicle that is yours. Settle with the owner first.';
function rowsParts(v) {
  const r = recOf(v);
  return Object.entries(PARTS)
    .filter(([k]) => !(v.S.two && k === 'arm') && !(v.S.cycle && k === 'eng'))
    .map(([k, q]) => {
      const l = (r && r.up[k]) || 0,
        M = q.p.length;
      return {
        n: q.n + (l < M ? ': ' + q.s[l].toLowerCase() : ''),
        s: 'Step ' + l + ' of ' + M,
        pic: q.pic,
        d: q.d,
        p: l < M ? cut(q.p[l] * (v.S.two ? 0.6 : 1)) : 0,
        next: l < M ? k : null,
        stats: 1,
        see: k === 'tyr' || k === 'brk' ? 'wheel' : k === 'eng' ? 'front' : null,
        book: q.n + ' for the ' + plain(v.S.name).toLowerCase(),
        off: () => (r ? '' : MINEONLY),
        has: () => (l >= M ? 'BEST' : false),
        buy: () => {
          r.up[k] = l + 1;
          v.up = GARAGE.back.up = r.up;
          tuneUp(v);
          workOn(v);
          return kakaSay();
        },
      };
    });
}
function rowsHorn(v) {
  const r = recOf(v),
    cur = (GARAGE.back.up || {}).horn || null;
  return HORNS.filter(h => h[1] !== v.H.eng).map(([n, e, p, pic]) => ({
    n,
    s: e ? 'Makes people jump differently' : 'Free, and you know the tune',
    pic,
    p: p ? cut(p) : 0,
    d: 'Listen first. The whole street already is.',
    book: 'Horn tune',
    has: () => (cur === e ? 'FITTED' : false),
    look: () => {
      SND.hornOn(true, { H: { eng: e || v.H.eng } });
      setTimeout(() => SND.hornOn(false), 480);
    },
    buy: () => {
      const up = r ? r.up : Object.assign({}, v.up);
      if (e) up.horn = e;
      else delete up.horn;
      v.up = GARAGE.back.up = up;
      return 'Horn OK. Please.';
    },
  }));
}
const SEEF = {
  carrier: 'roof',
  lights: 'roof',
  garland: 'front',
  charm: 'front',
  horn: 'front',
  spoiler: 'back',
  kite: null,
  rimS: 'wheel',
  rimG: 'wheel',
};
/* whole wheels, not caps: VR.wheels in 12_vehicles.js */
const WHEELSETS = [
  ['', 'The wheels she came with', 80, 'Honest steel.'],
  ['alloy', 'Five-spoke wheels', 1400, 'Cast, not pressed. You can hear the difference. No, you cannot.'],
  ['lux', 'Twenty slim spokes', 2200, 'Takes Bunty an hour to clean. Each.'],
  ['chrome', 'Chrome caps', 700, 'You can shave in these, too.'],
];
function rowsWheels(v) {
  const G = GARAGE,
    r = recOf(v),
    S = v.S;
  if (S.two || S.three || S.hl > 3.2) return [];
  return WHEELSETS.filter(q => !q[0] || (VR.wheels[q[0]] && q[0] !== S.wheel)).map(([k, n, p, d]) => ({
    n,
    s: k ? 'Four wheels, fitted' : 'Back to how she was',
    pic: 'rims',
    d,
    p: cut(p),
    see: 'wheel',
    book: n,
    trial: { rim: k },
    off: () => (r ? '' : MINEONLY),
    has: () => ((G.back.rim || '') === k ? 'FITTED' : false),
    buy: () => {
      G.back.rim = k;
      v.rim = k || undefined;
      r.rm = k;
      if (r.fit.rimS === 1) r.fit.rimS = 2;
      if (r.fit.rimG === 1) r.fit.rimG = 2;
      workOn(v, 0.6);
      return kakaSay();
    },
  }));
}
function rowsFits(v) {
  const r = recOf(v);
  return rowsWheels(v).concat(
    Object.entries(FITS)
      .filter(([, q]) => !q[4].includes(v.type))
      .map(([k, q]) => {
        const f = r ? r.fit : {},
          s = f[k];
        const alone = k.startsWith('rim') ? { rimS: s === undefined ? undefined : 2, rimG: 2 } : null,
          put = () => {
            if (k === 'rimS' && f.rimG) f.rimG = 2;
            if (k === 'rimG' && f.rimS) f.rimS = 2;
            f[k] = 1;
            v.fit = GARAGE.back.fit = f;
          };
        return {
          n: k === 'carrier' && v.type === 'taxi' ? 'Luggage on the rack' : q[0],
          s: s === 1 ? 'Press to take it off' : s ? 'In your box, press to fit it' : q[3],
          pic: q[2],
          d: q[3],
          p: cut(q[1]),
          see: SEEF[k],
          book: q[0],
          trial:
            s === 1
              ? null
              : {
                  fit: Object.assign({}, f, k === 'rimS' && f.rimG ? { rimG: 2 } : k === 'rimG' && f.rimS ? { rimS: 2 } : null, { [k]: 1 }),
                },
          off: () => (r ? '' : MINEONLY),
          has: () => (s === 1 ? 'FITTED' : s ? 'YOURS' : false),
          on: () => {
            if (s === 1) {
              f[k] = 2;
              v.fit = GARAGE.back.fit = f;
              panelSay(rWho(), 'Off it comes. It stays in the box.');
            } else {
              put();
              panelSay(rWho(), 'On again. Now make up your mind.');
            }
            SND.step(0.5);
          },
          buy: () => {
            put();
            workOn(v, 0.6);
            return kakaSay();
          },
        };
      }),
  );
}
/* ---- his own vehicles ---- */
const whereIs = r =>
  r.v && r.v === PL.on
    ? 'You are sitting in it'
    : r.wreck
      ? 'Wrecked. Rustom can tow her home'
      : r.v && !r.v.gone
        ? 'Parked ' + Math.round(hyp(r.v.x - PL.x, r.v.z - PL.z)) + ' m from here'
        : 'In the garage, ' + r.hp + ' per cent';
function rowsMine() {
  const G = GARAGE,
    L = [G.own, ...G.list];
  return [
    ...L.map(r => ({
      n: r.id ? r.n : 'Rani, his father’s taxi',
      s: !r.id && RATHOD.st.rani < 2 ? 'She does not run yet' : whereIs(r),
      off: () => (!r.id && RATHOD.st.rani < 2 ? 'She has to be mended first' : ''),
      sw: r.c
        ? linHex(r.c.map(v => (coatK(r.c) ? v - 2 * coatK(r.c) : v)))
        : r.t === 'taxi'
          ? 'linear-gradient(#ffd23c 45%,#111 45%)'
          : r.t === 'auto'
            ? 'linear-gradient(#ffd23c 40%,#1f7a3f 40%)'
            : '#b8b8b8',
      p: null,
      lot: r.t,
      vid: r.vid,
      rec: r,
      stats: 1,
      d: Object.keys(r.up)
        .filter(k => PARTS[k])
        .map(k => PARTS[k].n + ' ' + r.up[k])
        .join(', '),
      buy: () => garageCar(r),
    })),
    {
      n: 'Room for ' + (slots() - G.list.length) + ' more',
      s: 'Of ' + slots() + ' places',
      pic: 'poster',
      p: null,
      off: () => (G.list.length ? '' : 'Buy one second-hand, or settle with an owner'),
      buy: () => false,
    },
  ];
}
/* what can be done with one of them */
function garageCar(r) {
  const G = GARAGE,
    P = G.at || GPLACE[0],
    here = r.v && !r.v.gone,
    tow = Math.max(150, cut((LOT[r.t] ? LOT[r.t][1] : 7000) * 0.06));
  const rows = () =>
    [
      r.wreck
        ? {
            n: 'Tow her home and mend her',
            s: 'She has looked better',
            pic: 'rope',
            p: tow,
            book: 'Tow and repair: ' + r.n,
            buy: () => {
              if (r.v) {
                r.v.gone = true;
                r.v.keep = false;
                r.v = null;
              }
              r.wreck = false;
              r.hp = 100;
              return 'I found most of her.';
            },
          }
        : {
            n: here ? 'Bring her here' : 'Take her out',
            s: here ? 'Bunty runs, Bunty drives' : 'She will be at the kerb',
            pic: 'keyring',
            p: null,
            off: () => (r.v && r.v === PL.on ? 'You are sitting in it' : ''),
            buy: () => {
              closePanel();
              fadeTo(
                () => {
                  const v = garageOut(r, P);
                  if (PL.on) return;
                  const c = Math.cos(v.yaw),
                    s = Math.sin(v.yaw),
                    x = v.x - c * (v.S.hw + 1),
                    z = v.z + s * (v.S.hw + 1);
                  if (!distSolid(x, z, 0.35)) placePlayer(x, z, v.yaw + PI / 2);
                },
                'चला',
                r.id ? r.n : 'Your taxi',
              );
            },
          },
      {
        n: 'Look in the boot',
        s: Object.values(r.boot).reduce((a, b) => a + b, 0) + ' things inside',
        pic: 'it_crate',
        p: null,
        buy: () => bootOpen(r, () => garageCar(r)),
      },
      r.id
        ? {
            n: 'Sell her',
            sure: 1,
            s: Object.keys(r.boot).length ? 'Empty the boot first' : 'Rustom knows somebody',
            pic: 'cards',
            p: -valueOf(r),
            book: 'Sold: ' + r.n,
            d: 'Half of what she cost. That is how it is with vehicles, and with most things.',
            off: () => (Object.keys(r.boot).length ? 'Empty the boot first' : r.v && r.v === PL.on ? 'Get out first' : ''),
            once: 'sold' + r.id + ':' + r.vid,
            buy: () => {
              if (r.v) {
                r.v.gone = true;
                r.v.keep = false;
              }
              if (r.m) scene.remove(r.m);
              G.list.splice(G.list.indexOf(r), 1);
              garageOpen(P, 'Mine');
              return 'A handshake and a tear.';
            },
          }
        : null,
    ].filter(Boolean);
  openPanel({
    garage: 1,
    title: r.id ? r.n : 'Rani',
    dev: 'गाडी',
    who: rWho(),
    line: r.wreck ? 'Oh. Oh no.' : here ? 'She is not here, you know. She is out.' : 'Under the blue sheet, second from the left.',
    rows,
    verb: 'Do it',
    back: 'Back',
    up: () => garageOpen(P, 'Mine'),
    turn: 1,
    noItem: 1,
    cam: garageCam,
    look: () => garageLook({ lot: r.t, vid: r.vid, rec: r }),
    bars: () => garageBars({ lot: r.t, rec: r }),
    close: garageClose,
  });
}
/* the boot: things go from the bag to the boot and back, one at a time, and are never in both */
const bootCount = r => Object.values(r.boot).reduce((a, b) => a + b, 0),
  bootSize = r => (LOT[r.t] || [0, 0, 0, 18])[3];
function bootMove(r, k, out) {
  const A = out ? r.boot : LIFE.bag,
    B = out ? LIFE.bag : r.boot;
  if (!(A[k] > 0)) return 'That is gone.';
  if (out ? !bagAdd(k) : bootCount(r) >= bootSize(r)) return out ? 'No room in the bag.' : 'The boot is full.';
  if (!out) B[k] = (B[k] || 0) + 1;
  if (--A[k] <= 0) delete A[k];
  saveSoon();
  SND.step(0.4);
  return '';
}
function bootOpen(r, up) {
  const row = (k, n, out) => ({
      n: BAGIT[k].n + (n > 1 ? '  ×' + n : ''),
      pic: BAGIT[k].w,
      p: null,
      s: out ? 'Take one' : 'Put one in',
      buy: () => bootMove(r, k, out) || undefined,
    }),
    of_ = (o, out) => {
      const L = Object.keys(o)
        .filter(k => BAGIT[k] && o[k] > 0)
        .map(k => row(k, o[k], out));
      return L.length
        ? L
        : [{ n: 'Empty', s: out ? 'One spanner. Not yours.' : 'Nothing in the bag', pic: 'paper', p: null, buy: () => false }];
    };
  const v = r.v && !r.v.gone ? r.v : null;
  openPanel({
    garage: 1,
    title: (r.id ? r.n : 'Your taxi') + ': the boot',
    dev: 'डिकी',
    sub: bootSize(r) + ' things fit',
    tabs: [
      { n: 'In the boot', rows: () => of_(r.boot, true) },
      { n: 'In your bag', rows: () => of_(LIFE.bag, false) },
    ],
    verb: 'Move',
    back: 'Close',
    up,
    cam: v ? () => camCar(v, PI - 0.5, 3.6) : garageCam,
    light: 0.7,
  });
}
/* ---- second-hand and rent ---- */
const lotVid = {};
function rowsLot() {
  const G = GARAGE;
  return Object.entries(LOT)
    .filter(([t]) => VEH[t] && HANDLE[t])
    .map(([t, q]) => ({
      n: q[0],
      s: 'Boot takes ' + q[3],
      pic: 'cards',
      sw:
        t === 'taxi'
          ? 'linear-gradient(#ffd23c 45%,#111 45%)'
          : t === 'auto'
            ? 'linear-gradient(#ffd23c 40%,#1f7a3f 40%)'
            : linHex(srgb(PAINTS[t] ? PAINTS[t][0] : '#999999')),
      d: q[4],
      p: fair(q[1]),
      lot: t,
      vid: (lotVid[t] = lotVid[t] || newVid()),
      stats: 1,
      book: 'Bought: ' + q[0],
      off: () =>
        G.list.length >= slots()
          ? 'No room: ' + slots() + ' vehicles is the limit'
          : q[2] > rankI()
            ? 'For drivers of standing “' + RANKS[q[2]].n + '”'
            : '',
      buy() {
        const r = garageNew(t, lotVid[t], G.pv && G.pv.type === t ? G.pv.paint : null);
        if (!r.c && PAINTS[t] && t !== 'taxi' && t !== 'auto' && t !== 'bus') r.c = srgb(PAINTS[t][0]);
        lotVid[t] = 0;
        G.list.push(r);
        if (G.pv) {
          G.pv.gone = true;
          G.pv.keep = false;
          G.pv = null;
        }
        garageOut(r, G.at);
        return 'Here is the key. The other key is lost, do not lose this one.';
      },
    }));
}
function rowsRent() {
  const G = GARAGE;
  return Object.entries(RENTAL)
    .filter(([t]) => VEH[t])
    .map(([t, p]) => ({
      n: plain(VEH[t].name),
      s: 'Twelve minutes',
      sw: '#8fb0c8',
      p: cut(p),
      lot: t,
      vid: undefined,
      stats: 1,
      d: 'Leave it anywhere when you are done, Bunty has a nose for them.',
      book: 'Rent: ' + plain(VEH[t].name),
      off: () => (G.rent ? 'One at a time. Bring the first one back.' : ''),
      buy: () => {
        if (G.pv) {
          G.pv.gone = true;
          G.pv.keep = false;
          G.pv = null;
        }
        const s = spotOf(G.at),
          v = newVeh(t, s[0], s[1], s[2], { ai: 'mine', keep: true, lights: 0.4 });
        v.y0 = v.y = groundAt(s[0], s[1], 30);
        VEHS.push(v);
        G.rent = { v, t: RENT_T };
        return 'Twelve minutes. I count slowly, but I count.';
      },
    }));
}
/* ---------- prompts ---------- */
const garageNear = () => {
  for (const P of GPLACE) {
    if (P.own) {
      /* behind the wheel: in a bay or on the forecourt. On foot the bench is the place (18w) */ const v = PL.on;
      if (!v || !(RATHOD.near < 24)) continue;
      const [a, b] = rtL(v.x, v.z);
      if (a > -3.1 && a < 4.7 && b < 2.6 && b > -9 && RATHOD.sh[a < 0.75 ? 0 : 1].k > 0.5) return P;
      continue;
    }
    const dx = PL.x - P.x,
      dz = PL.z - P.z;
    if (Math.abs(dx) + Math.abs(dz) > 26) continue;
    const c = Math.cos(P.yaw),
      s = Math.sin(P.yaw),
      lx = dx * c - dz * s,
      lz = dx * s + dz * c;
    if (PL.on ? hyp(lx, lz - P.spot[0]) < 7.5 : Math.abs(lx) < 4.4 && lz > 0.2 && lz < 4.4) return P;
  }
  return null;
};
const garageAct = () => {
  const P = garageNear();
  if (!P || (PL.on && Math.abs(PL.on.v || 0) > 3.2)) return null;
  return { txt: P.own ? 'Mend, paint, parts' : P.n, fn: () => garageOpen(P) };
};
garageAct.first = true;
HOOK.act.push(garageAct);
HOOK.act.push(() => {
  if (PL.on || PL.item || PANEL.on) return null;
  for (const r of [GARAGE.own, ...GARAGE.list]) {
    const v = r.v;
    if (!v || v.gone || v.noEnter || Math.abs(v.v || 0) > 0.5 || Math.abs(v.x - PL.x) + Math.abs(v.z - PL.z) > 14) continue;
    const [lx, lz] = inFrame(v, PL.x, PL.z);
    if (Math.abs(lx) < v.S.hw + 0.1 && lz < -v.S.hl + 0.05 && lz > -v.S.hl - 0.95) return { txt: 'Open the boot', fn: () => bootOpen(r) };
  }
  return null;
});
/* ---------- kept between visits: records only, never the vehicles themselves ---------- */
const recSave = r => ({
  id: r.id,
  t: r.t,
  n: r.n,
  vid: r.vid,
  c: r.c && r.c.map(v => +v.toFixed(4)),
  up: r.up,
  fit: r.fit,
  hp: r.hp,
  boot: r.boot,
  wreck: r.wreck ? 1 : 0,
  lk: r.lk || 0,
  rm: r.rm || '',
});
const recsBack = s => {
  const G = GARAGE;
  for (const r of G.list) {
    if (r.v && r.v !== PL.on) {
      r.v.gone = true;
      r.v.keep = false;
    }
    if (r.m) scene.remove(r.m);
  }
  s = s || {};
  G.id = s.id || 1;
  const old = G.own.v;
  if (G.own.m) scene.remove(G.own.m);
  G.own = Object.assign({ id: 0, t: 'taxi', c: null, up: {}, fit: {}, hp: 100, boot: {} }, s.own);
  G.list = (s.list || [])
    .filter(r => VEH[r.t] && HANDLE[r.t])
    .map(r => Object.assign({ up: {}, fit: {}, boot: {}, hp: 100 }, r, { wreck: !!r.wreck }));
  if (old && !old.gone) dressVeh(old, G.own);
};
HOOK.save.garage = { get: () => ({ id: GARAGE.id, own: recSave(GARAGE.own), list: GARAGE.list.map(recSave) }), set: recsBack };
KHATA.keep.push({
  get: () => JSON.stringify({ id: GARAGE.id, own: recSave(GARAGE.own), list: GARAGE.list.map(recSave) }),
  set: s => recsBack(JSON.parse(s)),
});
/* ---------- the shed ---------- */
function garageShed(P) {
  const g = new GB(9000),
    S = new SB(),
    R = RNG((P.x * 7) | 0),
    W = 7.4,
    D = 2.7;
  g.at(P.x, CURB, P.z, P.yaw);
  /* roof of overlapping sheets on angle-iron posts */ g.mat(K.metal, 0x4a4742, 0.6, 0.4);
  for (const x of [-W / 2, -W / 6, W / 6, W / 2]) {
    g.bx(x, 0, D - 0.1, 0.07, 2.95, 0.07);
    g.box(x - 0.03, 2.95, 0.02, x + 0.03, 3.03, D);
  }
  g.box(-W / 2 - 0.1, 2.92, D - 0.14, W / 2 + 0.1, 3.0, D - 0.06);
  g.box(-W / 2 - 0.1, 3.42, 0.02, W / 2 + 0.1, 3.5, 0.1);
  for (let i = 0; i < 6; i++) {
    const x0 = -W / 2 - 0.15 + (i * (W + 0.3)) / 6,
      x1 = x0 + (W + 0.3) / 6 + 0.08,
      y = 0.008 * (i & 1);
    g.mat(K.corrugated, [0xffffff, 0xd8cfc4, 0xe8e4dc][i % 3], 0.55);
    g.quad([x0, 3.0 + y, D + 0.35], [x1, 3.0 + y, D + 0.35], [x1, 3.55 + y, 0], [x0, 3.55 + y, 0]);
    g.quad([x1, 2.985 + y, D + 0.35], [x0, 2.985 + y, D + 0.35], [x0, 3.535 + y, 0], [x1, 3.535 + y, 0]);
  }
  g.mat(K.plain, 0x1f57a0, 0.4);
  g.quad([-W / 2, 3.03, D + 0.3], [-W / 2 + 2.4, 3.03, D + 0.3], [-W / 2 + 2.4, 3.4, 0.8], [-W / 2, 3.4, 0.8]);
  /* back wall: oil-dark boards, a tool board with outlines, shelves of tins */ g.mat(K.wood, 0x8a7460, 0.8);
  g.box(-W / 2, 0, 0.02, W / 2, 2.75, 0.07);
  g.mat(K.plain, 0x2f5a78, 0.7);
  g.box(-2.6, 1.05, 0.07, -0.2, 2.25, 0.1);
  const T = (x, y, r, L, w) => {
    g.push();
    g.mtx(new M4().makeRotationZ(r).setPosition(x, y, 0.115));
    g.mat(K.metal, 0xb9bfc2, 0.32, 0.85);
    g.box(-w, 0, -0.008, w, L, 0.008);
    g.lathe(
      0,
      0,
      [
        [w * 2.1, -0.01],
        [w * 2.1, 0.01],
      ],
      6,
    );
    g.box(-w * 2, L - 0.02, -0.01, w * 2, L + 0.035, 0.01);
    g.mtx(null);
    g.pop();
  };
  for (let i = 0; i < 9; i++) T(-2.42 + i * 0.235, 1.35 + (i % 2) * 0.06, ((i % 3) - 1) * 0.06, 0.5 - i * 0.032, 0.017 - i * 0.0008);
  g.mat(K.plain, 0xb3261e, 0.5);
  for (let i = 0; i < 4; i++) g.box(-2.45 + i * 0.16, 1.15, 0.1, -2.43 + i * 0.16 + 0.02, 1.3, 0.13);
  g.mat(K.metal, 0x6a6e70, 0.5, 0.5);
  for (const y of [1.0, 1.5, 2.0]) {
    g.box(0.3, y, 0.07, 2.5, y + 0.03, 0.42);
    for (let x = 0.4; x < 2.4; x += R.r(0.16, 0.24)) {
      const h = R.r(0.12, 0.26),
        r = R.r(0.05, 0.08),
        c = R.p([0xb3261e, 0x1f57a0, 0xe0a52a, 0x2f7a4a, 0xd8d4c8, 0x2a2a2a]);
      g.mat(K.plain, c, 0.4);
      g.cyl(x, y + 0.03, 0.24, r, y + 0.03 + h, r, 10);
      g.mat(K.metal, 0x6a6e70, 0.5, 0.5);
    }
  }
  /* bench with a vice, engine on a stand, drum, tyres, jack, battery */ g.mat(K.wood, 0x7a5e44, 0.8);
  g.box(-3.45, 0.78, 0.12, -0.1, 0.86, 0.8);
  for (const x of [-3.35, -0.25]) for (const z of [0.2, 0.7]) g.bx(x, 0, z, 0.09, 0.78, 0.09);
  g.mat(K.metal, 0x2f5a78, 0.45, 0.4);
  g.box(-3.1, 0.86, 0.5, -2.8, 1.02, 0.78);
  g.box(-3.02, 1.02, 0.52, -2.88, 1.1, 0.92);
  g.tube(
    [
      [-2.95, 0.95, 0.92],
      [-2.95, 0.95, 1.08],
    ],
    0.015,
    6,
  );
  g.tube(
    [
      [-3.08, 0.95, 1.05],
      [-2.82, 0.95, 1.05],
    ],
    0.01,
    5,
  );
  g.mat(K.metal, 0x55585a, 0.5, 0.6);
  g.push();
  g.sub(1.2, 0, 1.2, 0.3);
  g.box(-0.32, 0.52, -0.24, 0.32, 0.98, 0.24);
  g.mat(K.metal, 0x8a8f92, 0.4, 0.7);
  g.box(-0.3, 0.98, -0.18, 0.3, 1.08, 0.18);
  for (let i = 0; i < 4; i++) {
    g.cyl(-0.22 + i * 0.147, 1.08, 0, 0.035, 1.16, 0.025, 8);
    g.mat(K.plain, 0x8a2f20, 0.7);
    g.tube(
      [
        [-0.22 + i * 0.147, 1.15, 0],
        [-0.18 + i * 0.1, 1.28, 0.1],
        [0.05, 1.24, 0.22],
      ],
      0.008,
      5,
    );
    g.mat(K.metal, 0x8a8f92, 0.4, 0.7);
  }
  g.lathe(
    0,
    0,
    [
      [0.001, 0],
      [0.001, 0.001],
    ],
    3,
  );
  g.mat(K.metal, 0xb3261e, 0.5, 0.3);
  for (const s of [-1, 1])
    g.tube(
      [
        [s * 0.34, 0, -0.34],
        [s * 0.28, 0.54, -0.1],
        [s * 0.28, 0.54, 0.1],
        [s * 0.34, 0, 0.34],
      ],
      0.025,
      6,
    );
  g.pop();
  for (const [x, z, c] of [
    [2.9, 0.5, 0x1f57a0],
    [3.35, 0.85, 0x9a2a22],
  ]) {
    g.mat(K.metal, c, 0.5, 0.3);
    g.lathe(
      x,
      z,
      [
        [0.29, 0],
        [0.29, 0.28],
        [0.302, 0.29],
        [0.29, 0.3],
        [0.29, 0.58],
        [0.302, 0.59],
        [0.29, 0.6],
        [0.29, 0.88],
        [0.27, 0.89],
        [0.001, 0.87],
      ],
      18,
    );
  }
  g.mat(K.plain, 0x18181a, 0.92);
  const tyre = (x, y, z, r) => {
    const Q = [];
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * TAU;
      Q.push([r * 0.74 + Math.cos(a) * r * 0.26, y + 0.1 + Math.sin(a) * 0.095]);
    }
    g.lathe(x, z, Q, 22);
  };
  for (let i = 0; i < 4; i++) tyre(2.35 + (i & 1) * 0.03, i * 0.19, 1.55, 0.32);
  for (let i = 0; i < 3; i++) tyre(-3.5, i * 0.19, 1.7, 0.3);
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2 - 0.22).setPosition(3.4, 0.33, 1.6));
  tyre(0, 0, 0, 0.33);
  g.mtx(null);
  g.pop();
  g.mat(K.metal, 0xb3261e, 0.45, 0.3);
  g.box(-1.6, 0.1, 1.7, -1.35, 0.24, 2.5);
  g.tube(
    [
      [-1.47, 0.2, 1.75],
      [-1.47, 0.9, 1.35],
    ],
    0.02,
    6,
  );
  for (const [a, b] of [
    [-1.62, 1.8],
    [-1.33, 1.8],
    [-1.62, 2.42],
    [-1.33, 2.42],
  ])
    g.lathe(
      a,
      b,
      [
        [0.001, 0.0],
        [0.06, 0.02],
        [0.06, 0.1],
        [0.001, 0.12],
      ],
      10,
    );
  g.mat(K.plain, 0x1c1c1e, 0.5);
  g.box(0.1, 0, 1.9, 0.4, 0.22, 2.1);
  g.mat(K.plain, 0xc8281c, 0.4);
  g.cyl(0.16, 0.22, 2.0, 0.02, 0.25, 0.02, 8);
  g.mat(K.plain, 0x1f57a0, 0.4);
  g.cyl(0.34, 0.22, 2.0, 0.02, 0.25, 0.02, 8);
  /* a tube light and two bulbs, an old calendar */ g.mat(K.plain, 0xe8f6ff, 0.3, 0, 0.9);
  g.box(-1.0, 2.8, 1.0, 1.0, 2.835, 1.04);
  g.mat(K.plain, 0xffd79a, 0.3, 0, 1);
  for (const x of [-2.9, 2.6]) g.dome(x, 2.48, 1.6, 0.055, 0.09, 8, 3);
  g.mat(K.plain, 0x1c1a19, 0.6);
  for (const x of [-2.9, 2.6]) g.box(x - 0.006, 2.57, 1.594, x + 0.006, 2.95, 1.606);
  g.mat(K.plain, 0xf0e2c0, 0.8);
  g.box(-0.02, 1.6, 0.07, 0.24, 2.1, 0.08);
  g.mat(K.plain, 0xc8462e, 0.7);
  g.box(0.0, 1.86, 0.08, 0.22, 2.08, 0.084);
  /* oil on the floor */ g.mat(K.plain, 0x15130f, 0.12);
  for (const [x, z, r] of [
    [0.4, 1.3, 0.55],
    [-1.5, 2.2, 0.35],
    [2.2, 2.3, 0.28],
  ])
    g.lathe(
      x,
      z,
      [
        [0.001, 0.006],
        [r, 0.004],
      ],
      14,
      0,
      TAU,
      true,
      0.7,
    );
  const m = new THREE.Mesh(g.geo(), MAT.kit);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  /* walls of the shed you can bump into */ const c = Math.cos(P.yaw),
    s = Math.sin(P.yaw),
    sol = (x, z, hw, hd, h) => addSolid(P.x + x * c + z * s, P.z - x * s + z * c, hw, hd, P.yaw, CURB + h);
  sol(-1.8, 0.45, 1.72, 0.4, 0.9);
  sol(3.1, 0.7, 0.55, 0.45, 0.9);
  sol(1.2, 1.2, 0.38, 0.3, 1.1);
  sol(2.35, 1.55, 0.33, 0.33, 0.78);
  sol(-3.5, 1.7, 0.31, 0.31, 0.58);
  for (const x of [-W / 2, W / 2]) sol(x, D - 0.1, 0.05, 0.05, 3);
  /* the board: painted here, because no other shop in the city has this name */ const cs = cv(1024, 192),
    q = cs.getContext('2d');
  q.fillStyle = '#14110d';
  q.fillRect(0, 0, 1024, 192);
  q.fillStyle = '#f5b400';
  q.fillRect(10, 10, 1004, 172);
  q.fillStyle = '#14110d';
  q.fillRect(18, 18, 988, 156);
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  q.fillStyle = '#ffd23c';
  q.font = '400 82px "Yatra One"';
  q.fillText(P.dev, 330, 82);
  q.font = '700 46px "Khand"';
  q.fillText(P.n.toUpperCase(), 330, 146);
  q.fillStyle = '#e8452e';
  q.beginPath();
  q.arc(830, 96, 62, 0, TAU);
  q.fill();
  q.fillStyle = '#fff3d6';
  q.font = '700 30px "Khand"';
  q.fillText('DENT · PAINT', 830, 78);
  q.fillText('ENGINE', 830, 112);
  for (let k = 0; k < 30; k++) {
    q.fillStyle = `rgba(70,46,24,${R.r(0.05, 0.2)})`;
    q.fillRect(R() * 1020, 0, R.r(2, 9), R.r(40, 192));
  }
  const t = new THREE.CanvasTexture(cs);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const b = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 0.86),
    patch(std({ map: t, roughness: 0.5 }), 'gsign', { emis: 'totalEmissiveRadiance+=diffuseColor.rgb*.38*uGlow;' }),
  );
  b.position.set(P.x + s * (D + 0.4), CURB + 3.42, P.z + c * (D + 0.4));
  b.rotation.y = P.yaw;
  scene.add(b);
  const bb = new THREE.Mesh(new THREE.BoxGeometry(4.68, 0.94, 0.05), std({ color: 0x2a2622, roughness: 0.8 }));
  bb.position.set(P.x + s * (D + 0.37), CURB + 3.42, P.z + c * (D + 0.37));
  bb.rotation.y = P.yaw;
  bb.castShadow = true;
  scene.add(bb);
}
