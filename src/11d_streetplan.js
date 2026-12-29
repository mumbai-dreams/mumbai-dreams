/* ============================================================
   11d  THE STREET PLAN: who sells what where. Every stall, barrow and mat has a reason to stand there: the trade fits the quarter and the
        width of the pavement, a way to walk stays free, corners, crossings, doors, bus stops and trees are left alone, and nothing of the
        same trade and colours stands within sight. The plan is made once while loading and is the same every time; the street cells draw it.
        RASTA.list: { k, i, x, z, y, yaw, hw, hd, at: seller [x, z, yaw], T: tints, bd: board }  RASTA.spots(o): where customers can stand
   ============================================================ */
const RASTA = {
  list: [],
  by: new Map(),
  road: new Grid(16),
  hot: [],
  swap: null,
  done: false,
  ms: 0,
  /* others who plan before the stalls (11e), and what lies flat in the road by cell */ first: [],
  flat: new Map(),
};
/* trades by quarter: how many tries of a hundred metres of kerb find a customer, then the weights. m0..m8 are hawkers' mats, see mk('mat') in 10e */
const STALL_TRADES = {
  bazaar: [
    2.7,
    {
      tap: 1.6,
      paan: 1.6,
      vada: 2,
      juice: 1.2,
      sand: 0.8,
      pani: 1,
      barrow: 2.4,
      m0: 1.6,
      m1: 1.3,
      m2: 1,
      m5: 1.1,
      m6: 0.9,
      m7: 0.8,
      m8: 0.7,
    },
  ],
  back: [1.6, { tap: 1.5, paan: 1, vada: 1.2, barrow: 1.4, m0: 1.6, juice: 0.5 }],
  fort: [1.7, { tap: 1.6, paan: 1.1, vada: 1.7, juice: 1.3, sand: 2, pani: 0.4, m3: 2, m4: 1.2, m6: 0.3, m8: 0.5, barrow: 0.4 }],
  ballard: [1.1, { tap: 2, paan: 1, vada: 1.6, sand: 1, juice: 0.6, barrow: 0.9 }],
  dock: [1.0, { tap: 2, paan: 1.2, vada: 1.5, barrow: 2.2 }],
  church: [1.6, { tap: 1.4, paan: 0.9, vada: 1.7, sand: 1.9, juice: 1.1, m3: 1, m4: 1, pani: 0.5, corn: 0.3 }],
  nariman: [1.0, { tap: 1.4, sand: 1.8, vada: 1.2, juice: 1, paan: 0.6, corn: 0.4 }],
  marine: [0.8, { corn: 2, pani: 1.4, tap: 0.7, sand: 0.4 }],
  colaba: [1.9, { tap: 1.2, paan: 1, vada: 1.1, juice: 1.1, sand: 0.8, m1: 2, m2: 1.7, m4: 1.1, m6: 2.2, m7: 1, m8: 0.7, pani: 0.6 }],
  opera: [1.8, { pani: 1.9, juice: 1, tap: 1.2, paan: 1.2, vada: 1.2, m0: 0.8, m5: 0.7, corn: 0.5 }],
  malabar: [0.5, { tap: 1.3, paan: 1, corn: 0.5, vada: 0.7, juice: 0.6 }],
  cuffe: [0.6, { tap: 1.3, vada: 1, paan: 0.8, juice: 0.8, sand: 0.6 }],
};
/* places everybody knows for one thing: x, z, radius, tries, weights */
const FAMOUS = [
  [690, 270, 120, 5, { m3: 5, sand: 1, juice: 1, tap: 1 }],
  [-1450, -2230, 260, 7, { pani: 4, corn: 2, juice: 1, sand: 0.5 }],
  [1040, -480, 130, 4.5, { vada: 2.4, sand: 1.6, juice: 1.3, tap: 1.6, m4: 1.4, m8: 1 }],
  [258, 150, 130, 4, { vada: 2, sand: 2.4, juice: 1.4, tap: 1.4, m3: 1, m4: 1 }],
  [1020, -1300, 140, 4.5, { m0: 4, barrow: 2.4, tap: 1, paan: 1, m5: 1.4 }],
  [850, 1330, 150, 3.4, { m6: 2, m7: 1.6, corn: 1.4, pani: 1, juice: 1, tap: 1 }],
];
const PAINTS3 = ['#2a63a8', '#a8281c', '#0f6a4a', '#c78a1c', '#5a2a6a', '#0c7a86', '#c2571e', '#7a8a2a', '#31506e', '#8a3a4a'].map(srgb);
/* roof and second colour of an umbrella, or cloth */
const ROOFS3 = [
  ['#c8352a', '#f0e8d8'],
  ['#2a63a8', '#e8c23a'],
  ['#1f7a5c', '#f0e4c0'],
  ['#e0861e', '#7a1f3a'],
  ['#2f6fae', '#c8352a'],
  ['#e8c23a', '#c23a2a'],
  ['#6a2a7a', '#f0c84a'],
  ['#3a8a9a', '#f2efe4'],
  ['#b8372c', '#1f4a7a'],
  ['#5a7a2a', '#e8dcb0'],
].map(p => p.map(srgb));
/* mats: cloth under the goods, and the goods' own colours, muted */
const SHEETS3 = ['#7a6a4a', '#2a5a8a', '#8a2f2a', '#c8c0ae', '#3a6a4a', '#5a3a5a', '#b08a3a'].map(srgb);

/* where wires() sets its poles, so that nothing else stands there */
function polesOf(e, f) {
  if (e.cls < 2 || e.cls === 5 || e.len < 26) return;
  const R = RNG((e.i ?? MAP.edges.indexOf(e)) * 97 + 5),
    n = Math.floor(e.len / 25),
    sd = R.b(0.5) ? 1 : -1,
    a = {};
  for (let k = 0; k <= n; k++) {
    edgeAt(e, 5 + (k * (e.len - 10)) / Math.max(1, n), a);
    f(a.x + a.dz * (e.hw + 0.35) * sd, a.z - a.dx * (e.hw + 0.35) * sd);
  }
}

/* ---------- the hours of the street: from, until, and what kinds of cell that touches (one bit each) ---------- */
const ALWAYS3 = new Set(['barrow', 'shrine', 'toilet', 'dump', 'dig', 'fill', 'pillar']),
  HOURS3 = [
    [8, 22],
    [5, 24.2],
    [7, 23.7],
    [13, 23.7],
  ],
  hourKind = o => (o.k === 'mat' ? 0 : o.k === 'tap' ? 1 : o.k === 'pani' || o.k === 'corn' ? 3 : 2);
RASTA.open = (o, late = 0) => {
  if (ALWAYS3.has(o.k)) return true;
  const h = DAY.h,
    H = HOURS3[hourKind(o)];
  return (h >= H[0] && h + late < H[1]) || h + 24 + late < H[1];
};
/* which kinds are open in this street cell just now; when it changes the cell is built again as soon as nobody is looking (10c_stream.js) */
RASTA.shops = () => DAY.h >= 8.4 && DAY.h < 22.5; /* the goods in front of the shops */
RASTA.state = (i, j) => {
  const L = RASTA.by.get(i + ',' + j),
    S0 = RASTA.shops() ? 16 : 0;
  if (!L) return S0;
  let has = L.has;
  if (has === undefined) {
    has = 0;
    for (const id of L) {
      const o = RASTA.list[id];
      if (!ALWAYS3.has(o.k)) has |= 1 << hourKind(o);
    }
    L.has = has;
  }
  let s = S0;
  for (let k = 0; k < 4; k++)
    if ((has >> k) & 1) {
      const h = DAY.h,
        H = HOURS3[k];
      if ((h >= H[0] && h < H[1]) || h + 24 < H[1]) s |= 1 << k;
    }
  return s;
};
STREAM.near.state = RASTA.state;

/* the shops have to be known before the street is planned (which doors stay free); 07e asks again later and finds them done */
{
  const f = planShops;
  planShops = function () {
    if (!PLAN.n) f();
  };
}
/* the shop bay behind a point of a house wall: its number, or -1 when there is only wall, a gate or a shutter that never opens. i = house, (x, z) = a point just outside it */
function bayBehind(i, x, z) {
  const c = Math.cos(MAP.bYaw[i]),
    s = Math.sin(MAP.bYaw[i]),
    dx = x - MAP.bx[i],
    dz = z - MAP.bz[i],
    lx = dx * c - dz * s,
    lz = dx * s + dz * c,
    a = Math.abs(lx) - MAP.bw[i] / 2,
    b = Math.abs(lz) - MAP.bd[i] / 2,
    f = a > b ? (lx > 0 ? 1 : 3) : lz > 0 ? 0 : 2,
    st = PLAN.start.get(i * 4 + f);
  if (st === undefined) return -1;
  const l = f & 1 ? MAP.bd[i] : MAP.bw[i],
    n = Math.max(1, Math.round(l / 3.5)),
    u = f === 0 ? lx : f === 2 ? -lx : f === 1 ? -lz : lz,
    id = st + clamp(Math.floor((u / l + 0.5) * n), 0, n - 1);
  return PLAN.fl[id] & PSHUT ? -1 : id;
}
/* ---------- what other parts of the game need free: put(x, z, r) ----------
   doors of stations and the metro, bus stops, garages, the clinic, ramps, places where jobs, crews and missions wait, cricket pitches */
function keepFree(put) {
  const line = (x, z, dx, dz, a, b, r) => {
      for (let t = a; t <= b + 0.01; t += Math.min(1.5, r * 1.3)) put(x + dx * t, z + dz * t, r);
    },
    spot = (x, z, r, m = 260) => {
      const q = sidewalkNear(x, z, m);
      put(q[0], q[1], r);
    };
  if (typeof STN !== 'undefined')
    for (const S of STN)
      for (const P of S.plat) {
        const W = P.out;
        if (!W) continue;
        const n = W.length,
          a = S.L.at(W[n - 1][0], W[n - 1][1], {}),
          b = S.L.at(W[Math.max(0, n - 2)][0], W[Math.max(0, n - 2)][1], {}),
          l = hyp(a.x - b.x, a.z - b.z) || 1;
        put(a.x, a.z, 4.2);
        line(a.x, a.z, (a.x - b.x) / l, (a.z - b.z) / l, 0, 4, 2.6);
      }
  if (typeof MSTN !== 'undefined')
    for (const S of MSTN) {
      const B = S.E.pit;
      for (let t = -5; t < MRUN(B.D) + 1; t += 1.6)
        for (const w of [-1.7, 0, 1.7]) {
          const q = mW(S, ...bankPt(B, t, w));
          put(q[0], q[1], 1.9);
        }
    }
  if (typeof GPLACE !== 'undefined')
    for (const G of GPLACE) {
      const c = Math.cos(G.yaw),
        s = Math.sin(G.yaw);
      for (const u of [-3.6, 0, 3.6]) for (const v of [1, 4.4]) put(G.x + u * c + v * s, G.z - u * s + v * c, 2.7);
      for (const v of [G.spot[0], G.spot[0] + 3]) put(G.x + v * s, G.z + v * c, 3.4);
    }
  if (typeof SETS !== 'undefined')
    for (const D of SETS.L)
      for (const u of [-4, 0, 4]) for (const v of [-6, -2, 2, 6]) put(D.x + u * D.c + v * D.s, D.z - u * D.s + v * D.c, 2.9);
  if (typeof RAMPS !== 'undefined') for (const r of RAMPS) line(r[0], r[1], Math.sin(r[2]), Math.cos(r[2]), -20, 30, 2.8);
  if (typeof PITCH !== 'undefined') for (const p of PITCH) put(p[0], p[1], 13);
  if (typeof GIGS !== 'undefined') for (const J of GIGS) spot(J.x, J.z, 2.4, 160);
  if (typeof TURF !== 'undefined') for (const t of TURF) spot(t.a[0], t.a[1], 6, 300);
  /* the bus halts beside these: the pole or shelter and the kerb behind it, where people get on */
  {
    const o = {};
    for (const e of MAP.edges) {
      if (e.cls > 1 || e.len < 74 || e.quay) continue;
      for (const d of e.two ? [1, -1] : [1]) {
        const n = Math.max(1, Math.round(e.len / 300));
        for (let i = 0; i < n; i++) {
          const s = clamp(((i + 0.5) / n) * e.len + (hash(e.i * 7 + i * 3 + (d > 0 ? 1 : 0)) - 0.5) * 30, 28, e.len - 24);
          for (const u of [1.5, 0, -2, -4]) {
            edgeAt(e, d > 0 ? s + u : e.len - s - u, o);
            put(o.x + o.dz * d * (e.hw + 0.8), o.z - o.dx * d * (e.hw + 0.8), 1.15);
          }
        }
      }
    }
    const P = MAP.props;
    for (let i = 0; i < P.n; i++)
      if (P.t[i] === 6)
        for (const u of [-2.4, 0, 2.4])
          put(P.x[i] + Math.cos(P.yaw[i]) * u + Math.sin(P.yaw[i]) * 1.2, P.z[i] - Math.sin(P.yaw[i]) * u + Math.cos(P.yaw[i]) * 1.2, 1.9);
  }
  /* the crossings that 14m_lights.js paints before every light, and the paving where its posts stand: 9 to 18 m before the end of each street that leads there. The junctions are worked out once, here or in 14h, whoever comes first;
     the exact line is not asked for here, because it depends on how long the parked vehicles are, and that is known only later */
  if (typeof SIG !== 'undefined' && typeof findJunctions === 'function') {
    if (!SIG.J.length) {
      const f = findJunctions,
        i = HOOK.load.indexOf(f);
      f();
      if (i >= 0) HOOK.load[i] = () => {};
    }
    const o = {};
    for (const J of SIG.J)
      for (const a of J.A) {
        const e = a.e,
          d = a.d;
        if (e.cls > 4 || e.len < 20) continue;
        for (const t of [10, 13.2, 16.4]) {
          if (t > e.len * 0.55) break;
          edgeAt(e, d > 0 ? e.len - t : t, o);
          for (const q of [e.hw + 1, e.hw + 2.9, -e.hw - 1, -e.hw - 2.9]) put(o.x + o.dz * q, o.z - o.dx * q, 1.9);
        }
      }
  }
  /* the street doors of the houses Arjun can live in (10dz, 18t) */
  if (typeof homeFind === 'function')
    for (const h of homeFind().values())
      for (const v of [1.1, 3.1]) {
        const q = homeAt(h, h.k === 'chawl' ? -1.04 : 0, v);
        put(q[0], q[1], 2.1);
      }
  /* barricades and carts set down by hand in 11_scatter.js, the story's own corners */
  for (let i = 0; i < 9; i++) put(890, 1322 + i * 14.5, 1.5);
  for (let i = 0; i < 6; i++) put(1048, -478 - i * 14, 1.5);
  for (const [x, z, r] of [
    [925, 1318, 1.5],
    [940, 1300, 1.5],
    [915, 1440, 1.5],
    [898, 1350, 7],
    [905, 1333, 7],
    [922, 1389, 6],
    [-91, -178, 9],
    [1043, -440, 5],
  ])
    put(x, z, r);
}
function planStreet() {
  if (RASTA.done) return;
  RASTA.done = true;
  const t0 = performance.now();
  if (!THELA) THELA = Object.assign(stalls(), civics());
  planShops();
  const N = MAP.nb,
    CS = new Float32Array(N),
    SN = new Float32Array(N),
    hg = new Grid(20),
    zg = new Map(),
    occ = new Map(),
    R = RNG(20261),
    znName = Object.keys(ZN);
  for (let i = 0; i < N; i++) {
    const c = (CS[i] = Math.cos(MAP.bYaw[i])),
      s = (SN[i] = Math.sin(MAP.bYaw[i])),
      hw = MAP.bw[i] / 2 + 0.4,
      hd = MAP.bd[i] / 2 + 0.4,
      ex = Math.abs(hw * c) + Math.abs(hd * s),
      ez = Math.abs(hw * s) + Math.abs(hd * c);
    hg.addBox(MAP.bx[i] - ex, MAP.bz[i] - ez, MAP.bx[i] + ex, MAP.bz[i] + ez, i);
    zg.set((Math.floor(MAP.bx[i] / 60) + 512) * 1024 + Math.floor(MAP.bz[i] / 60) + 512, znName[MAP.bzn[i]]);
  }
  const zoneAt = (x, z) => {
    const a = Math.floor(x / 60) + 512,
      b = Math.floor(z / 60) + 512;
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1],
    ]) {
      const v = zg.get((a + i) * 1024 + b + j);
      if (v) return v;
    }
    return null;
  };
  /* the house at a point, or -1 */
  const house = (x, z, pad = 0) => {
    const l = hg.at(x, z);
    if (l)
      for (const i of l) {
        const dx = x - MAP.bx[i],
          dz = z - MAP.bz[i];
        if (Math.abs(dx * CS[i] - dz * SN[i]) < MAP.bw[i] / 2 + pad && Math.abs(dx * SN[i] + dz * CS[i]) < MAP.bd[i] / 2 + pad) return i;
      }
    return -1;
  };
  RASTA.house = house;
  RASTA.zoneAt = zoneAt; /* others ask too (10i) */
  /* what stands there already, as discs in a grid of three metres */
  const key = (x, z) => (Math.floor(x / 3) + 2048) * 8192 + Math.floor(z / 3) + 4096,
    put = (x, z, r) => {
      for (let i = Math.floor((x - r) / 3); i <= Math.floor((x + r) / 3); i++)
        for (let j = Math.floor((z - r) / 3); j <= Math.floor((z + r) / 3); j++) {
          const k = (i + 2048) * 8192 + j + 4096;
          let a = occ.get(k);
          if (!a) occ.set(k, (a = []));
          a.push(x, z, r);
        }
    },
    clear = (x, z, r) => {
      for (let i = Math.floor((x - r) / 3); i <= Math.floor((x + r) / 3); i++)
        for (let j = Math.floor((z - r) / 3); j <= Math.floor((z + r) / 3); j++) {
          const a = occ.get((i + 2048) * 8192 + j + 4096);
          if (a)
            for (let k = 0; k < a.length; k += 3) {
              const dx = a[k] - x,
                dz = a[k + 1] - z,
                q = a[k + 2] + r;
              if (dx * dx + dz * dz < q * q) return false;
            }
        }
      return !railed(x, z, r);
    };
  /* tracks, station halls and their steps */ const _rq = { L: null, s: 0, o: 0 },
    railed = (x, z, r) => {
      if (typeof railAt !== 'function' || !RAIL.near.at(x, z)) return false;
      const q = railAt(x, z, r + 1.2, _rq);
      return (!!q.L && !q.L.covered(q.s)) || inHall(x, z, r + 1.6);
    };
  /* what must stay free, apart from what merely stands there: also the map's own stalls keep out of it */ const kept = new Grid(8),
    KEPT = [],
    hold = (x, z, r) => {
      put(x, z, r);
      kept.addBox(x - r - 1, z - r - 1, x + r + 1, z + r + 1, KEPT.push([x, z, r]) - 1);
    },
    held = (x, z, r) => {
      const l = kept.at(x, z);
      if (l)
        for (const i of l) {
          const k = KEPT[i];
          if (hyp(k[0] - x, k[1] - z) < k[2] + r) return true;
        }
      return railed(x, z, r);
    };
  const along = (x, z, yaw, hw, hd, f) => {
      const n = Math.max(1, Math.ceil(hw / hd)),
        r = hd * 1.1;
      for (let i = 0; i < n; i++) {
        const u = n > 1 ? lerp(-hw + hd, hw - hd, i / (n - 1)) : 0;
        if (f(x + Math.cos(yaw) * u, z - Math.sin(yaw) * u, r) === false) return false;
      }
      return true;
    },
    putBox = (x, z, yaw, hw, hd) =>
      along(x, z, yaw, hw, hd, (a, b, r) => {
        put(a, b, r);
      });
  /* trunks and poles: nothing of mine is built around one */ const posts = new Grid(8),
    POST = [],
    post = (x, z, r) => {
      put(x, z, r);
      posts.addBox(x - 2.2, z - 2.2, x + 2.2, z + 2.2, POST.push([x, z]) - 1);
    },
    postIn = (x, z, yaw, hw, hd) => {
      const l = posts.at(x, z),
        c = Math.cos(yaw),
        s = Math.sin(yaw);
      return (
        !!l &&
        l.some(i => {
          const dx = POST[i][0] - x,
            dz = POST[i][1] - z;
          return Math.abs(dx * c - dz * s) < hw + 0.32 && Math.abs(dx * s + dz * c) < hd + 0.32;
        })
      );
    };
  {
    const T = MAP.trees;
    for (let i = 0; i < T.n; i++) post(T.x[i], T.z[i], T.t[i] === 1 ? 2.3 : 0.55);
    const L = MAP.lamps;
    for (let i = 0; i < L.n; i++) post(L.x[i], L.z[i], 0.3);
    const P = MAP.props,
      rr = [1.5, 1.3, 2, 2, 1.4, 1.8, 2.8, 0.5, 1.3, 1, 3, 0.8];
    for (let i = 0; i < P.n; i++) put(P.x[i], P.z[i], rr[P.t[i]] || 0.8);
    for (const p of PARKED)
      for (const u of p.type === 'truck' || p.type === 'tanker' || p.type === 'bus' ? [-3.4, -1.7, 0, 1.7, 3.4] : [-1.3, 0, 1.3])
        put(p.x + Math.sin(p.yaw) * u, p.z + Math.cos(p.yaw) * u, 1.45);
    for (const e of MAP.edges) polesOf(e, (x, z) => post(x, z, 0.3));
  }
  /* crossings and what lies behind them, landmarks' doors, the places missions need */
  {
    const deg = new Map();
    for (const e of MAP.edges) {
      deg.set(e.a, (deg.get(e.a) || 0) + 1);
      deg.set(e.b, (deg.get(e.b) || 0) + 1);
    }
    const a = {};
    for (const e of MAP.edges)
      if (e.cls <= 1 && e.len > 34 && deg.get(e.b) > 2) {
        edgeAt(e, e.len - 10.5, a);
        for (const s of [-1, 1]) for (const d of [1.2, 3.4]) hold(a.x + a.dz * (e.hw + d) * s, a.z - a.dx * (e.hw + d) * s, 2.7);
      }
    for (const k in LMK) {
      const L = LMK[k];
      if (L && L.r && L.r < 90)
        for (let q = 0; q < 8; q++) put(L.x + Math.cos((q / 8) * TAU) * L.r * 0.7, L.z + Math.sin((q / 8) * TAU) * L.r * 0.7, 2);
    }
    keepFree(hold);
  }

  /* ---------- what is where, so that neighbours differ ---------- */
  const seen = new Map(),
    sk = (x, z) => (Math.floor(x / 45) + 256) * 512 + Math.floor(z / 45) + 256,
    near = (x, z, r, f) => {
      const a = Math.floor(x / 45) + 256,
        b = Math.floor(z / 45) + 256;
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++) {
          const l = seen.get((a + i) * 512 + b + j);
          if (l) for (const o of l) if ((o.x - x) ** 2 + (o.z - z) ** 2 < r * r && f(o)) return o;
        }
      return null;
    };
  const add = (k, i, x, z, yaw, y, o = {}) => {
    const P = THELA[k][i],
      mat = k === 'mat',
      q = Object.assign({ k, i, x, z, y, yaw, hw: P.hw, hd: P.hd, at: P.at, sd: R.i(1, 1e9) }, o);
    let c1 = 0,
      c2 = 0;
    for (let t = 0; t < 7; t++) {
      c1 = R.i(0, PAINTS3.length - 1);
      c2 = R.i(0, ROOFS3.length - 1);
      if (!near(x, z, 60, e => (e.c1 === c1 && e.k !== 'mat') || e.c2 === c2)) break;
    }
    q.c1 = c1;
    q.c2 = c2;
    q.T = o.T
      ? o.T
      : mat
        ? i === 1
          ? [R.p(LINEN.shirt), R.p(SHEETS3), R.p(LINEN.print)].map(v => (v.map ? v : srgb(v)))
          : [R.p(i === 2 ? SHOE : BRIGHT), R.p(SHEETS3), R.p(i === 2 ? SHOE : BRIGHT)]
        : [PAINTS3[c1], ROOFS3[c2][0], ROOFS3[c2][1]];
    if (P.bd && P.bd.length) {
      const L = P.bd.slice().sort(() => R() - 0.5);
      q.bd = L.find(b => !near(x, z, 85, e => e.bd === b)) ?? L[0];
    }
    const n = RASTA.list.push(q) - 1,
      ck = Math.floor(x / 72) + ',' + Math.floor(z / 72);
    let a = RASTA.by.get(ck);
    if (!a) RASTA.by.set(ck, (a = []));
    a.push(n);
    const s = sk(x, z);
    let b = seen.get(s);
    if (!b) seen.set(s, (b = []));
    b.push(q);
    putBox(x, z, yaw, P.hw + 0.25, P.hd + 0.2);
    if (P.bulbs || P.lamp) EXTRA_LIGHTS.push([x + Math.sin(yaw) * 0.4, z + Math.cos(yaw) * 0.4, P.lamp ? 0.45 : 0.85, 8.5, 1]);
    if (P.steam || P.fire || k === 'vada')
      RASTA.hot.push({ x, z, yaw, k, o: q, s: P.steam || (P.fire ? [P.fire[0], P.fire[1] + 0.1, 0] : [P.hw - 0.67, 1.25, -0.04]) });
    if (k === 'tap') TAPRIS.push({ x, z, yaw, st: P.steam, o: q });
    if (y < CURB) RASTA.road.addBox(x - 1.6, z - 1.6, x + 1.6, z + 1.6, n);
    return q;
  };
  for (const f of RASTA.first) f({ R, clear, put, putBox, along, house, near, add, zoneAt, held, railed });
  /* ---------- the stalls the map already knows: every third chai stall and half the fruit carts change their build ---------- */
  {
    const P = MAP.props,
      sw = (RASTA.swap = new Uint8Array(P.n)),
      put2 = (k, v, x, z, yaw) => {
        /* moved a little towards the street where a wall is too close behind */ const q = THELA[k][v],
          s = Math.sin(yaw),
          c = Math.cos(yaw),
          b = q.hd + 0.85;
        let d = 0;
        for (; d < 0.95; d += 0.15)
          if (![-1, 0, 1].some(u => house(x + u * q.hw * c + (d - b) * s, z - u * q.hw * s + (d - b) * c) >= 0)) break;
        if (d < 0.95 && blockAt(x + (d + q.hd) * s, z + (d + q.hd) * c) >= 0 && !postIn(x + d * s, z + d * c, yaw, q.hw, q.hd))
          add(k, v, x + d * s, z + d * c, yaw, CURB - 0.02);
      };
    for (let i = 0; i < P.n; i++) {
      const t = P.t[i];
      if (t !== 0 && t !== 8) continue;
      const x = P.x[i],
        z = P.z[i],
        yaw = P.yaw[i],
        h = hash(i * 7 + 5);
      if (hyp(x - 898, z - 1350) < 60) continue;
      if (held(x, z, 0.5)) {
        sw[i] = 1;
        continue;
      }
      if (t === 0 ? h < 0.36 && !near(x, z, 40, e => e.k === 'tap') && house(x, z) < 0 : 0) continue;
      if (house(x, z) >= 0) {
        continue;
      }
      if (t === 0) {
        const L = [0, 1, 2].filter(v => !near(x, z, 60, e => e.k === 'tap' && e.i === v));
        if (h > 0.62 && L.length) {
          sw[i] = 1;
          put2('tap', L[Math.floor(h * 97) % L.length], x, z, yaw);
        }
      } else if (h > 0.42) {
        const L = [
          ['vada', 2],
          ['pani', 2],
          ['sand', 1],
          ['corn', 1],
          ['tap', 1],
        ].filter(v => !near(x, z, 45, e => e.k === v[0]));
        if (L.length) {
          const v = L[Math.floor(h * 131) % L.length];
          sw[i] = 1;
          put2(v[0], v[1], x, z, yaw);
        }
      }
    }
  }
  /* ---------- along every kerb ---------- */
  const pick = W => {
      let t = 0;
      for (const k in W) t += W[k];
      t *= R();
      for (const k in W) if ((t -= W[k]) < 0) return k;
      return 'tap';
    },
    p = {},
    q = {},
    _n = {};
  let tried = 0;
  for (let b = 0; b < MAP.blocks.length; b++) {
    if (MAP.btype[b] === 1) continue;
    const r = ringInfo(b);
    if (r.L < 40) continue;
    const prom = blockIsProm(r.p);
    for (let t = R.r(4, 14); t < r.L - 4;) {
      ringAt(b, t, 0, p);
      let zn = zoneAt(p.x, p.z),
        T = zn && STALL_TRADES[zn];
      for (const F of FAMOUS) if (hyp(p.x - F[0], p.z - F[1]) < F[2]) T = [F[3], F[4]];
      if (prom) T = STALL_TRADES.marine;
      if (!T) {
        t += 24;
        continue;
      }
      const step = (R.r(0.55, 1.45) * 100) / (T[0] * 1.7);
      t += step;
      ringAt(b, t, 0, p);
      tried++;
      /* straight kerb with a street along it, away from the corner */ ringAt(b, t - 5, 0, q);
      ringAt(b, t + 5, 0, _n);
      if (q.dx * _n.dx + q.dz * _n.dz < 0.95) continue;
      const ix = p.dz,
        iz = -p.dx,
        e = nearestEdge(p.x - ix * 2, p.z - iz * 2, 13, a => a.cls < 6);
      if (!e || e.e.quay || e.d > e.e.hw + 1.2 || Math.min(e.s, e.e.len - e.s) < 9) continue;
      if (bridgeAt(p.x, p.z).on) continue;
      /* how deep is the pavement here, to left and right as well */ let dep = 9;
      for (const o of [-1.1, 0, 1.1]) {
        let d = 0.5;
        for (; d < 9; d += 0.35) if (house(p.x + p.dx * o + ix * d, p.z + p.dz * o + iz * d) >= 0) break;
        dep = Math.min(dep, d);
      }
      if (dep < 1.8) continue;
      let k = null,
        v = 0,
        mat = 0,
        P = null;
      for (let c = 0; c < 5; c++) {
        k = pick(T[1]);
        mat = k[0] === 'm' && k.length === 2;
        if (mat) {
          v = +k[1];
          k = 'mat';
        } else v = R.i(0, THELA[k].length - 1);
        P = THELA[k][v];
        if (!near(p.x, p.z, mat ? 34 : T[0] > 3 ? 22 : 42, o => o.k === k && (o.i === v || !mat))) break;
        k = null;
      }
      if (!k) continue;
      if (P.wall) {
        v = R.b(0.5) ? 0 : 2;
        P = THELA[k][v];
      }
      const way = zn === 'bazaar' || zn === 'back' ? 1.0 : 1.5,
        body = P.hd;
      let ins,
        yaw = Math.atan2(ix, iz),
        y = CURB - 0.02,
        o = {};
      if (k === 'barrow') {
        /* the handcarts of the traffic (14l) stand about too */ if (
          PARKED.some(c => c.type === 'handcart' && Math.abs(c.x - p.x) + Math.abs(c.z - p.z) < 45)
        )
          continue;
        const side = R.b(0.5) ? 1 : -1;
        if (dep > 1.45 + way) ins = 0.78;
        else if (e.e.cls >= 3 && !e.e.two && e.e.hw > 3.2) {
          ins = -0.74;
          y = 0;
        } else continue;
        if (side < 0) yaw += PI;
      } else if (mat) {
        ins = body + (dep > 2 * body + way + 0.75 ? 0.75 : 0.14);
        if (dep < ins + body + way * 0.85) continue;
        if (ins < 0.8) o.at = [P.hw + 0.34, 0.05, 0.4];
      } else if (P.inside) {
        ins = body + 0.16;
        if (dep < ins + body + way + 0.1) continue;
      } else {
        ins = body + (dep > 2 * body + way + 0.85 ? 0.72 : 0.1);
        if (dep < ins + 0.42 + way) {
          if (e.e.cls >= 3 && !e.e.two && e.e.hw > 3.2 && dep >= 1.8) {
            ins = -(body + 0.06);
            y = 0;
          } else continue;
        }
        if (ins < body + 0.4) o.at = [-(P.hw + 0.32), 0.05, 0.5];
      }
      if (prom) ins = R.r(1.3, 2.4);
      const x = p.x + ix * ins,
        z = p.z + iz * ins;
      if (y > 0.1 ? blockAt(x, z) !== b : blockAt(x, z) >= 0 || !LAND(x, z)) continue;
      if (!along(x, z, yaw, P.hw + 0.15, P.hd + 0.1, (a, c, r2) => clear(a, c, r2) && house(a, c, 0.3) < 0)) continue;
      if (distSolid(x, z, P.hw)) continue;
      if (
        !mat &&
        ins > 0 &&
        [-1, 0, 1].some(u => house(p.x + p.dx * u * P.hw + ix * (ins + body + 0.8), p.z + p.dz * u * P.hw + iz * (ins + body + 0.8)) >= 0)
      )
        continue;
      add(k, v, x, z, yaw, y, o);
      t += P.hw * 2;
    }
  }
  /* ---------- paan cupboards on blank stretches of wall: bays without a door or a window ---------- */
  for (let i = 0; i < N; i++) {
    if (MAP.bg[i] & (BF.SHOP | BF.ARC | BF.MAR) || MAP.bs[i] > 4 || hash(i * 31 + 7) > 0.1) continue;
    const bb = bInfo(i),
      W = frameOf(bb);
    for (const e of planOf(bb).T[0].E) {
      if (!e.road || e.l < 7) continue;
      const nb = Math.max(1, Math.round(e.n)),
        bw = e.l / nb,
        u0 = Math.round(e.u),
        A = W.P(e.a),
        B = W.P(e.b),
        n = W.N(e.na);
      for (let j = 0; j < nb; j++)
        if (((u0 + j) & 3) === 3 && bw > 2.3) {
          const u = (j + 0.5) / nb,
            x = lerp(A[0], B[0], u) + n[0] * 0.38,
            z = lerp(A[1], B[1], u) + n[1] * 0.38,
            yaw = Math.atan2(n[0], n[1]),
            P = THELA.paan[1];
          if (
            blockAt(x + n[0], z + n[1]) < 0 ||
            !clear(x, z, 0.75) ||
            near(x, z, 45, o => o.k === 'paan') ||
            house(x + n[0] * 1.6, z + n[1] * 1.6) >= 0
          )
            break;
          add('paan', 1, x, z, yaw, CURB - 0.02);
          break;
        }
    }
  }
  RASTA.ms = performance.now() - t0;
}
/* the lamps of the stalls shine on the ground, so the plan has to be there before that light is baked */
{
  const f = bakeLampMap;
  bakeLampMap = function () {
    planStreet();
    return f();
  };
  const g = buildGround;
  buildGround = function () {
    planStreet();
    return g();
  };
}
/* solid things: called from buildScatter */
function solidStreet() {
  planStreet();
  for (const o of RASTA.list) {
    const mat = o.k === 'mat',
      P = THELA[o.k][o.i];
    if (P.so) {
      const c = Math.cos(o.yaw),
        s = Math.sin(o.yaw);
      for (const q of P.so) addSolid(o.x + q[0] * c + q[1] * s, o.z - q[0] * s + q[1] * c, q[2], q[3], o.yaw, q[4]);
      continue;
    }
    o.si = SOLID.x.length;
    addSolid(o.x, o.z, o.hw, o.hd, o.yaw, P.hh || (mat ? 0.42 : o.k === 'barrow' ? 1.1 : 2.2));
  }
}
/* where people can stand to buy: a loose half circle in front, in world coordinates [x, z, yaw] */
RASTA.spots = o =>
  [
    [0, 0.62],
    [-0.8, 0.48],
    [0.8, 0.48],
    [-0.4, 1.12],
    [0.45, 1.16],
  ].map(([u, v]) => {
    const c = Math.cos(o.yaw),
      s = Math.sin(o.yaw),
      x = u * Math.min(1, o.hw),
      z = o.hd + v;
    return [o.x + x * c + z * s, o.z - x * s + z * c, o.yaw + PI + u * 0.35];
  });
/* everything planned for one street cell */
function* streetThings(g, f, S, ci, cj) {
  {
    const L = RASTA.flat.get(ci + ',' + cj);
    if (L) {
      let n = 0;
      for (const [k, i, x, z, yaw, w, sy] of L) {
        if (f.lite && k !== 'drain') continue;
        if (k === 'hole') {
          holeBowl(f, x, z, w);
          if (++n % 6 === 0) yield 0;
          continue;
        }
        f.at(x, 0, z, yaw);
        f.stamp(THELA[k][i], 0, 0, 0, 0, w || 1, undefined, sy ? { sy } : undefined);
        if (++n % 6 === 0) yield 0;
      }
    }
  }
  const L = RASTA.by.get(ci + ',' + cj);
  if (!L) return;
  let n = 0;
  for (const id of L) {
    const o = RASTA.list[id],
      P0 = THELA[o.k][o.i],
      P = RASTA.open(o) ? P0 : P0.shut,
      G = o.k === 'mat' ? f : g,
      c = Math.cos(o.yaw),
      s = Math.sin(o.yaw);
    if (o.si !== undefined) {
      if (o.sh === undefined) o.sh = SOLID.h[o.si];
      SOLID.h[o.si] = P ? o.sh : -9;
    }
    if (!P) continue;
    /* packed up and gone home */ G.at(o.x, o.y, o.z, o.yaw);
    G.stamp(P, 0, 0, 0, 0, 1, o.T);
    if (P.sg)
      for (const q of P.sg) {
        const w = o.yaw + (q[4] || 0),
          n = q[7] !== undefined;
        S.add(
          o.x + q[0] * c + q[2] * s,
          o.y + q[1],
          o.z - q[0] * s + q[2] * c,
          Math.cos(w),
          -Math.sin(w),
          q[3],
          n ? q[6] : (q[3] * 96) / 512,
          n ? (q[8] ? SIGN.bill((q[7] + id) % 10) : SIGN.note(q[7])) : SIGN.stall(o.bd ?? P0.bd[0]),
          q[5],
        );
      }
    if (++n % 3 === 0) yield 0;
  }
}
/* smoke and steam over pans and coals near the player */
if (typeof updateSteam === 'function') {
  let t = 0;
  const f = updateSteam;
  updateSteam = function (dt, x, z) {
    f(dt, x, z);
    if ((t -= dt) > 0) return;
    t = 0.27;
    for (const h of RASTA.hot) {
      if (Math.abs(h.x - x) > 22 || Math.abs(h.z - z) > 22 || h.k === 'tap' || !RASTA.open(h.o)) continue;
      const c = Math.cos(h.yaw),
        s = Math.sin(h.yaw);
      burst('steam', h.x + h.s[0] * c + h.s[2] * s, CURB + h.s[1], h.z - h.s[0] * s + h.s[2] * c, 1);
    }
  };
}
