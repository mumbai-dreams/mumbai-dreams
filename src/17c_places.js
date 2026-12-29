/* ============================================================
   17c  THE CITY AROUND YOU. What is really near decides what you hear: roads and how busy they are at this hour, open shops and
        their trades, people, the sea wall, sand or quay, trees, tea stalls, road works, trains, the walls that throw it all back.
        Beds are loops that run only while they can be heard; single sounds come from real places at the right time of day.
        NEARBY_SND holds the figures of the moment (for tests and for others): road, busy, crowd, market, sea, green, wet, cover, seal
   ============================================================ */
WORKS.push(function (T, make) {
  const { TAU, F, rng, bq, ding, puff, wash, cut, wob, loop, hit, pan2 } = T;
  /* a treadle machine in a tailor's shop: runs of stitches with thinking between them */
  make.sewing = () => {
    const r = 24000,
      S = 9,
      n = r * S,
      x = [F(n), F(n)],
      R = rng(801);
    for (const [t0, len, v] of [
      [0.2, 2.6, 13],
      [3.5, 1.1, 9],
      [5.2, 3.0, 14.5],
    ])
      for (let t = t0; t < t0 + len; t += 1 / (v * Math.min(1, 0.35 + (t - t0) * 1.6))) {
        const a = R.r(0.6, 1);
        for (let c = 0; c < 2; c++) {
          ding(x[c], t * r, 420, 0.02, a * 0.6, r);
          ding(x[c], t * r, 1650 * R.r(0.98, 1.02), 0.014, a * 0.5, r);
          puff(x[c], t * r, 3, a * 0.5, 0.5, r, R);
          puff(x[c], (t + 0.022) * r, 2, a * 0.3, 0.62, r, R);
        }
      }
    return loop(r, x);
  };
  /* a breeze going through a tree: thousands of leaves touching, in slow waves */
  make.rustle = () => {
    const r = 24000,
      n = 1 << 18,
      x = wash(
        n,
        r,
        [
          [250, -26],
          [500, -17],
          [1000, -8],
          [2000, -2],
          [4000, 0],
          [8000, -6],
        ],
        811,
        2,
        0.2,
      ),
      g = wob(n, 6, 812),
      h = wob(n, 6, 813),
      f = wob(n, 60, 814);
    for (let i = 0; i < n; i++) {
      x[0][i] *= Math.max(0.06, 0.45 + 0.5 * g(i) + 0.16 * f(i));
      x[1][i] *= Math.max(0.06, 0.45 + 0.5 * h(i) + 0.16 * f(i));
    }
    return loop(r, x);
  };
  /* a small treadle printing press: roller, clack, sigh */
  make.press = () => {
    const r = 24000,
      S = 1.36 * 5,
      n = Math.round(r * S),
      x = [F(n), F(n)],
      R = rng(805);
    for (let i = 0; i < 5; i++) {
      const t = i * 1.36 + 0.05;
      for (let c = 0; c < 2; c++) {
        puff(x[c], t * r, 130, 0.22, 0.35, r, R, true, 120);
        for (const [q, f, d, a] of [
          [0.52, 118, 0.1, 1],
          [0.52, 610, 0.05, 0.6],
          [0.52, 1900, 0.03, 0.35],
          [0.98, 170, 0.08, 0.7],
          [0.98, 830, 0.04, 0.45],
          [1.12, 2400, 0.03, 0.25],
        ])
          ding(x[c], (t + q) * r, f * R.r(0.99, 1.01), d, a * 0.5, r);
        puff(x[c], (t + 0.52) * r, 7, 0.35, 0.35, r, R);
        puff(x[c], (t + 0.98) * r, 5, 0.28, 0.45, r, R);
      }
    }
    return loop(r, x);
  };
});

const NEARBY_SND = {
  on: false,
  road: 0,
  busy: 0,
  crowd: 0,
  market: 0,
  sea: 0,
  green: 0,
  wet: 0,
  cover: '',
  seal: 0,
  room: 0,
  walls: 0,
  zone: 0,
  sun: 0,
  night: 0,
  far: [],
};
{
  const Z = ZN,
    S = SND,
    H = NEARBY_SND,
    BD = {},
    bed = (k, o) => (BD[k] = S.bed((o && o.is) || k, o)),
    IX = { coast: new Grid(60), tree: new Grid(30), bld: new Grid(48) };
  NEARBY_SND.beds = BD;
  bed('roar');
  bed('street');
  bed('street_wet');
  bed('crowd_market');
  bed('crowd_walk');
  bed('sea_rock');
  bed('sea_sand');
  bed('sea_quay');
  for (const k of [
    'rain_road',
    'rain_drops',
    'rain_tin',
    'rain_cloth',
    'rain_leaf',
    'gutter',
    'crickets',
    'frogs',
    'cicadas',
    'aircon',
    'mains',
    'stove',
    'sizzle',
    'ghungroo',
    'sewing',
    'press',
    'works',
    'train_roll',
    'rustle',
  ])
    bed(k);
  bed('rain_car', { near: 1 });
  bed('hood', { is: 'rain_cloth', near: 1 });
  bed('fan', { near: 1 });
  bed('cool', { is: 'aircon', near: 1 });
  /* ---------- what stands where, looked up once ---------- */
  HOOK.load.push(async () => {
    for (const w of SEAWALL) IX.coast.addBox(w.x, w.z, w.x, w.z, [w.x, w.z, 'sea_rock']);
    const L = MAP.land,
      nearSand = (x, z) =>
        MAP.beach.some(b => {
          for (let i = 0; i < b.length; i += 2) if (hyp(b[i] - x, b[i + 1] - z) < 34) return true;
          return false;
        });
    for (let i = 0; i < L.length; i += 2) {
      const j = (i + 2) % L.length,
        ax = L[i],
        az = L[i + 1],
        d = hyp(L[j] - ax, L[j + 1] - az),
        n = Math.max(1, Math.ceil(d / 18));
      for (let q = 0; q < n; q++) {
        const x = lerp(ax, L[j], q / n),
          z = lerp(az, L[j + 1], q / n);
        let rock = false;
        for (let a = -1; a < 2 && !rock; a++)
          for (let b = -1; b < 2 && !rock; b++) {
            const c = IX.coast.cell(Math.floor(x / 60) + a, Math.floor(z / 60) + b);
            if (c)
              for (const e of c)
                if (e[2] === 'sea_rock' && hyp(e[0] - x, e[1] - z) < 30) {
                  rock = true;
                  break;
                }
          }
        if (!rock && !nearSand(x, z)) IX.coast.addBox(x, z, x, z, [x, z, 'sea_quay']);
      }
    }
    /* the water line of the beach: that edge of the sand which has neither land nor sand beyond it */ for (const b of MAP.beach)
      for (let i = 0; i < b.length; i += 2) {
        const j = (i + 2) % b.length,
          dx = b[j] - b[i],
          dz = b[j + 1] - b[i + 1],
          L2 = hyp(dx, dz) || 1,
          n = Math.max(1, Math.ceil(L2 / 14));
        for (let q = 0; q < n; q++) {
          const x = b[i] + (dx * (q + 0.5)) / n,
            z = b[i + 1] + (dz * (q + 0.5)) / n;
          for (const s of [-1, 1]) {
            const X = x + (dz / L2) * 9 * s,
              W = z - (dx / L2) * 9 * s;
            if (!LAND(X, W) && !MAP.beach.some(r => inRing(r, X, W))) {
              IX.coast.addBox(x, z, x, z, [x, z, 'sea_sand']);
              break;
            }
          }
        }
      }
    const T = MAP.trees;
    for (let i = 0; i < T.n; i++) IX.tree.addBox(T.x[i], T.z[i], T.x[i], T.z[i], i);
    for (let i = 0; i < MAP.nb; i++) IX.bld.addBox(MAP.bx[i], MAP.bz[i], MAP.bx[i], MAP.bz[i], i);
  });
  const cells = (g, x, z, r, f) => {
    const c = g.cs;
    for (let i = Math.floor((x - r) / c); i <= Math.floor((x + r) / c); i++)
      for (let j = Math.floor((z - r) / c); j <= Math.floor((z + r) / c); j++) {
        const l = g.cell(i, j);
        if (l) for (const e of l) f(e);
      }
  };
  /* how loud the day is: morning and evening rush, a lazy afternoon, a city that never quite sleeps */
  const RUSH = [
      [0, 0.22],
      [1.5, 0.12],
      [4.2, 0.09],
      [6, 0.32],
      [7.5, 0.72],
      [9, 1],
      [11, 0.95],
      [13, 0.74],
      [15.5, 0.74],
      [17.5, 1],
      [20.5, 1],
      [22, 0.62],
      [23.2, 0.36],
      [24, 0.22],
    ],
    curve = (K, h) => {
      let i = 0;
      while (i < K.length - 2 && K[i + 1][0] <= h) i++;
      const [a, A] = K[i],
        [b, B] = K[i + 1];
      return A + (B - A) * sat((h - a) / (b - a));
    },
    hour = () => (typeof DAY !== 'undefined' ? DAY.h : 18),
    span = (h, a, b, s = 0.5) => {
      const u = a > b && h < b + s ? h + 24 : h,
        B = a > b ? b + 24 : b;
      return smooth(a - s, a + s, u) * (1 - smooth(B - s, B + s, u));
    };
  S.rush = () => curve(RUSH, hour());
  /* noise of the road net itself, from the map: main roads carry, lanes do not */ const RW = [1, 0.72, 0.42, 0.1, 0.04, 0.3, 1];
  function roadNoise(x, z) {
    let e2 = 0;
    const seen = new Set();
    cells(edgeGrid, x, z, 190, k => {
      if (seen.has(k)) return;
      seen.add(k);
      const e = MAP.edges[k],
        p = e.p,
        w = RW[e.cls];
      for (let i = 0; i < p.length - 2; i += 2) {
        const L = hyp(p[i + 2] - p[i], p[i + 3] - p[i + 1]),
          n = Math.max(1, Math.ceil(L / 24));
        for (let q = 0; q < n; q++) {
          const u = (q + 0.5) / n,
            dx = lerp(p[i], p[i + 2], u) - x,
            dz = lerp(p[i + 1], p[i + 3], u) - z;
          e2 += (w * L) / n / (dx * dx + dz * dz + 160);
        }
      }
    });
    return sat((Math.log10(e2 + 1e-4) + 1.25) / 1.35);
  }
  /* rain on what: share of tin, cloth and leaves by quarter */ const ROOF = {
    [Z.bazaar]: [0.8, 0.9, 0.1],
    [Z.opera]: [0.5, 0.55, 0.2],
    [Z.colaba]: [0.35, 0.55, 0.25],
    [Z.fort]: [0.2, 0.35, 0.15],
    [Z.ballard]: [0.2, 0.15, 0.3],
    [Z.church]: [0.1, 0.2, 0.35],
    [Z.marine]: [0.05, 0.12, 0.2],
    [Z.nariman]: [0.12, 0.1, 0.15],
    [Z.cuffe]: [0.12, 0.1, 0.3],
    [Z.malabar]: [0.15, 0.08, 0.8],
    [Z.dock]: [1, 0.15, 0.05],
    [Z.back]: [0.35, 0.2, 0.25],
  };
  /* arcade over the pavement, the deck of the bridge overhead */ function cover(x, z, y) {
    const b = bridgeAt(x, z);
    if (b.on && b.y > y + 3.2) return 'deck';
    let r = '';
    cells(IX.bld, x, z, 26, i => {
      if (r || !(MAP.bg[i] & BF.ARC)) return;
      const dx = x - MAP.bx[i],
        dz = z - MAP.bz[i],
        c = Math.cos(MAP.bYaw[i]),
        s = Math.sin(MAP.bYaw[i]),
        u = dx * c - dz * s,
        v = dx * s + dz * c - MAP.bd[i] / 2;
      if (Math.abs(u) < MAP.bw[i] / 2 && v > -0.3 && v < 2.5 && y < 3) r = 'arcade';
    });
    if (r) return r;
    for (const k of ['taj', 'csmt', 'churchgate']) {
      const m = LMK[k];
      if (m && hyp(m.x - x, m.z - z) < m.r * 0.8 && distSolid(x, z, 2.2) && y < 4) return 'arcade';
    }
    return '';
  }
  /* ---------- slow look round (4 times a second), slower look (once a second) ---------- */
  const near = { t: 0, s: 0, shop: {}, stall: null, end: null, runoff: 0, homes: [], trees: [], quad: 0 };
  H.near = near;
  function look1(px, pz, py) {
    H.road = roadNoise(px, pz);
    H.cover = PL.on && bridgeAt(px, pz).on && py > 3 ? '' : cover(px, pz, py);
    const q = [0, 0, 0, 0],
      zc = new Float32Array(12);
    near.homes.length = 0;
    cells(IX.bld, px, pz, 48, i => {
      const dx = MAP.bx[i] - px,
        dz = MAP.bz[i] - pz,
        d = hyp(dx, dz) - (MAP.bw[i] + MAP.bd[i]) / 4;
      if (d < 70) zc[MAP.bzn[i]] += 1 / (6 + Math.max(0, d));
      if (d < 20) q[(dx > 0 ? 1 : 0) + (dz > 0 ? 2 : 0)] = 1;
      if (d < 46 && MAP.bs[i] !== STY.ware) near.homes.push(i);
    });
    H.walls = (q[0] + q[1] + q[2] + q[3]) / 4;
    let b = 0;
    H.zone = 11;
    for (let i = 0; i < 12; i++)
      if (zc[i] > b) {
        b = zc[i];
        H.zone = i;
      }
    near.trees.length = 0;
    let g = 0;
    cells(IX.tree, px, pz, 45, i => {
      const d = hyp(MAP.trees.x[i] - px, MAP.trees.z[i] - pz);
      if (d < 60) near.trees.push(i);
      g += 1 / (1 + (d / 14) * (d / 14));
    });
    const bl = blockAt(px, pz),
      park = bl >= 0 && bl < medOff && PARKLAY[MAP.btype[bl]] ? 1 : 0;
    H.green = sat(g / 3.2 + park * 0.5);
    /* open shops and the trades that make a noise of their own */ near.shop = {};
    let open = 0;
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        for (const f of BZ.grid.get((Math.floor(px / BZ.CS) + i + 512) * 1024 + Math.floor(pz / BZ.CS) + j + 512) || [])
          for (let k = 0; k < f.n; k++) {
            const s = bzShop(f, k),
              d = hyp(s.x - px, s.z - pz);
            if (d > 34 || !bzOpen(s)) continue;
            open += 1 / (1 + d / 12) / 1.6;
            const o = near.shop[s.board];
            if (!o || d < o[2]) near.shop[s.board] = [s.x, s.z, d];
          }
    H.open = open;
    const best = (L, r) => {
      let m = null,
        b = r;
      for (const t of L) {
        const d = hyp(t.x - px, t.z - pz);
        if (d < b) {
          b = d;
          m = t;
        }
      }
      return m;
    };
    near.stall = best(TAPRIS, 22);
    near.end = best(ROADEND, 130);
    /* the sea, by what it breaks on */ const c = (near.sea = {});
    cells(IX.coast, px, pz, 300, e => {
      const d = hyp(e[0] - px, e[1] - pz),
        o = c[e[2]];
      if (!o) c[e[2]] = [e[0], e[1], d, 0];
      else if (d < o[2]) {
        o[0] = e[0];
        o[1] = e[1];
        o[2] = d;
      }
    });
    near.lamp = false;
  }
  const nearestTrain = () => {
    let b = 1e9,
      r = null;
    const o = {};
    for (const t of FX.trains)
      for (let c = 0; c <= t.n; c += 1.5) {
        FX.railAt(t.l, t.s - c * 20.6, o);
        const d = hyp(o.x - S.ear.x, o.z - S.ear.z);
        if (d < b) {
          b = d;
          r = [o.x, o.z, d, t.v];
        }
      }
    return r;
  };
  const at3 = (b, p, g, ref, max, lp = 20000, tau = 0.35, rate) => {
    if (!p) {
      b.set(0, b.pan || 0, b.lp || 20000, 0.4);
      return;
    }
    const h = S.hear(p[0] ?? p.x, p[1] ?? p.z, ref, max);
    b.set(g * h.g, h.pan, Math.min(lp, h.lp), tau, rate);
  };
  /* cars you sit in keep the street out, each in its own way */ const SHUT = {
    hatch: 0.66,
    sedan: 0.78,
    suv: 0.8,
    police: 0.34,
    taxi: 0.24,
    bus: 0.3,
    tempo: 0.34,
    truck: 0.34,
    ambulance: 0.6,
    train: 0.26,
    auto: 0,
    trike: 0.3,
    bike: 0,
    scooter: 0,
    delivery: 0,
    pbike: 0,
    cycle: 0,
    handcart: 0,
    luxe: 0.84,
    mini: 0.38,
    tanker: 0.34,
  };
  S.room = (k, kind = 'room') => {
    H.roomTo = sat(+k || 0);
    H.kind = kind;
  };
  H.roomTo = 0;
  function look4(dt, px, pz, py) {
    const h = hour(),
      rush = S.rush(),
      rain = S.rainK || 0,
      v = PL.on || (PL.ride && PL.ride.v) /* or as a passenger, also in a train */,
      E = S.ear,
      up = sat((py - 6) / 40);
    H.sun = span(h, 6.2, 18.6, 0.6) * (1 - rain);
    H.night = 1 - span(h, 5.9, 18.9, 0.5);
    H.wet = GU.uWet.value;
    near.runoff = rain > 0.1 ? damp(near.runoff, sat(rain * 1.2), 0.12, dt) : damp(near.runoff, 0, 0.035, dt);
    const inside = v && ((typeof VCAM !== 'undefined' && VCAM.view >= 3) || CAM.mode === 9),
      shut = v ? (SHUT[v.type] ?? 0.5) * (inside ? 1 : 0.5) : 0;
    H.room = damp(H.room, H.roomTo, 3.2, dt);
    H.seal = Math.max(H.room, shut);
    S.seal(H.seal);
    const under = H.cover ? 1 : 0,
      out = 1 - 0.5 * H.room;
    /* traffic: what drives near without a voice of its own, on top of what the map says about the road */ let tr = 0,
      n = 0;
    for (const q of VEHS) {
      if (q === v || q.snd || q.ai === 'parked' || q.ai === 'mine') continue;
      const d = hyp(q.x - E.x, q.z - E.z);
      if (d < 170) {
        tr += (0.35 + Math.abs(q.v) / 11) / (1 + (d / 26) * (d / 26));
        n++;
      }
    }
    H.busy = damp(H.busy, sat(Math.sqrt(tr) / 2.1) * 0.7 + H.road * rush * 0.5, 2, dt);
    const ST = H.busy * (1 - 0.5 * up) * (v ? 0.75 : 1);
    /* at the wheel your own engine covers part of it */ BD.street.set(1.05 * ST * (1 - 0.35 * H.wet), 0, 15000 * (1 - 0.6 * under), 0.8);
    BD.street_wet.set(0.8 * ST * smooth(0.45, 0.95, H.wet), 0, 18000, 0.8);
    BD.roar.set((0.06 + 0.5 * rush) * (0.55 + 0.45 * H.road) * (1 + 0.25 * up) * (1 - 0.3 * rain), 0, 20000, 1.5);
    /* people */ let c = 0,
      w = 0;
    for (const p of PEDS) {
      if (p.st === 'down') continue;
      const dx = p.x - E.x,
        dz = p.z - E.z,
        d2 = dx * dx + dz * dz;
      if (d2 > 2500) continue;
      const k = 1 / (1 + d2 / 90);
      c += k * (p.st === 'talk' || p.st === 'listen' ? 1.5 : 0.7);
      if (p.hot) w += k;
    }
    H.crowd = damp(H.crowd, sat(c / 9), 1.4, dt);
    H.market = damp(H.market, sat(H.open * 0.16) * (0.35 + 0.65 * H.crowd) * (0.3 + 0.7 * Math.min(1, rush * 1.1)), 1.2, dt);
    const hush = 1 - 0.45 * rain;
    BD.crowd_market.set(1.2 * H.market * hush, 0, 9000, 0.9);
    BD.crowd_walk.set(0.95 * Math.pow(H.crowd, 0.8) * (1 - 0.6 * H.market) * hush, 0, 9000, 0.9);
    /* sea: a long line of it, so it fades slowly; houses in between take the top off */ H.sea = 0;
    const storm = 1 + 0.5 * rain;
    for (const k of ['sea_rock', 'sea_sand', 'sea_quay']) {
      const e = near.sea && near.sea[k];
      if (!e) {
        BD[k].set(0);
        continue;
      }
      const d = Math.max(3, hyp(e[0] - E.x, e[1] - E.z, (E.y + 2) * 0.8));
      e[3] = d < 26 ? 0 : S.blocked(e[0], e[1]);
      const g = Math.sqrt(9 / Math.max(9, d)) * Math.pow(Math.max(0, 1 - d / 330), 1.4) * (1 - 0.55 * e[3]),
        hh = S.hear(e[0], e[1], 40, 1000);
      H.sea = Math.max(H.sea, g);
      BD[k].set(
        g * { sea_rock: 0.85, sea_sand: 0.72, sea_quay: 0.42 }[k] * storm,
        hh.pan * sat(d / 25) * 0.7,
        Math.max(700, 16000 * Math.exp(-d / 90) * (1 - 0.7 * e[3])),
        0.7,
      );
    }
    /* rain on everything there is */ const roof = ROOF[H.zone] || ROOF[11],
      open = 1 - 0.75 * under,
      r1 = Math.pow(rain, 0.8),
      hoodT = v && v.type === 'auto',
      hard = v && !hoodT && !(v.S && v.S.two);
    BD.rain_road.set(0.75 * r1 * (hard ? 0.6 : 1), 0, 17000 * (1 - 0.55 * under), 0.5);
    BD.rain_drops.set(0.55 * Math.pow(rain, 0.5) * open * (v ? 0.3 : 1) * (rain > 0.02 ? 1 : 0), 0, 20000, 0.5);
    const wall = sat(H.walls * 1.4);
    BD.rain_tin.set(0.5 * rain * roof[0] * wall, 0.15, 12000, 0.6);
    BD.rain_cloth.set(0.55 * rain * roof[1] * wall, -0.15, 12000, 0.6);
    BD.rain_leaf.set(0.55 * rain * Math.max(H.green, roof[2] * 0.6), 0, 16000, 0.6);
    BD.gutter.set(0.4 * near.runoff * wall * (0.4 + 0.6 * rain), 0.35, 9000, 0.8);
    BD.rain_car.set(hard ? 0.8 * r1 * (0.4 + 0.6 * (SHUT[v.type] ?? 0.5)) * (inside ? 1.2 : 0.55) : 0, 0, 20000, 0.4);
    BD.hood.set(hoodT ? 0.7 * r1 : 0, 0, 20000, 0.4);
    /* night and heat */ const quiet = 1 - 0.75 * ST;
    BD.crickets.set(0.34 * H.night * (0.18 + 0.82 * H.green) * quiet * (1 - 0.8 * rain), 0.2, 20000, 2);
    BD.frogs.set(
      0.42 * H.night * smooth(0.4, 0.8, H.wet) * (1 - smooth(0.25, 0.7, rain)) * sat(H.green * 1.2 + 0.12) * quiet,
      -0.3,
      9000,
      2.5,
    );
    {
      /* AIR's wind if it is there: WIND.g = how gusty */ const w =
        typeof WIND !== 'undefined' && Number.isFinite(WIND.g) ? sat(WIND.g) : 0.25 + 0.3 * sat(H.sea) + 0.3 * rain;
      H.gust = w;
      BD.rustle.set(0.22 * w * H.green * (1 - 0.5 * rain) * (v ? 0.4 : 1), 0.1, 20000, 2);
    }
    BD.cicadas.set(0.13 * span(h, 10.5, 16.5, 1) * H.green * (1 - H.wet) * quiet, 0.1, 20000, 2.5);
    /* window units over the pavement, tube lights at night */ const cool = [0.7, 0.6, 1, 0.9, 0.4, 0.7, 0.5, 0.25, 0.4, 0.6, 0.1, 0.4][
      H.zone
    ];
    BD.aircon.set(0.13 * cool * wall * (1 - 0.4 * ST) * (v ? 0.3 : 1), 0.5, 5000, 1.2);
    BD.mains.set(0.035 * H.night * wall * quiet * (v ? 0 : 1), -0.6, 5000, 1.5);
    BD.fan.set(H.kind === 'cold' ? 0 : 0.22 * H.room, 0, 20000, 0.5);
    BD.cool.set(H.kind === 'cold' ? 0.26 * H.room : 0, 0, 9000, 0.5);
    /* trades */ const day = span(h, 6, 23, 0.5),
      sh = near.shop,
      first = (...L) => {
        let m = null;
        for (const k of L) if (sh[k] && (!m || sh[k][2] < m[2])) m = sh[k];
        return m;
      };
    at3(BD.stove, day > 0.3 && near.stall, 0.62, 1.8, 20);
    at3(BD.sizzle, first(4, 23, 0), 0.42, 2.2, 18);
    at3(BD.ghungroo, first(16), 0.3 * span(h, 9, 22, 0.5), 3, 30);
    at3(BD.sewing, first(5), 0.36, 2.4, 18);
    at3(BD.press, first(24), 0.5, 3, 26);
    at3(BD.works, near.end && h > 9 && h < 18.2 && rain < 0.5 ? near.end : null, 0.8 * (S.calm ? 0.45 : 1), 11, 125, 9000);
    const t = nearestTrain();
    H.train = t;
    if (t && t[2] < 320 && t[3] > 0.3)
      at3(BD.train_roll, t, 1.05 * Math.pow(t[3] / 14, 0.8), 12, 320, 9000, 0.2, clamp(t[3] / 14, 0.25, 1.3));
    else at3(BD.train_roll, null);
    /* wind: the breeze by the water and on the bridge, and the wind of driving */ const br =
        (0.1 * sat(H.sea * 1.2) + 0.3 * up + 0.1 * rain) * (0.7 + 0.8 * (H.gust || 0.3)),
      dw = v ? Math.pow(S.driveWind || 0, 2) * (1 - 0.75 * shut) * (v.type === 'auto' || (v.S && v.S.two) ? 0.34 : 0.17) : 0;
    S.wind(br * 0.5 * (1 - 0.8 * H.room) + dw, 320 + 260 * up + (v ? 900 * (S.driveWind || 0) : 0));
    /* echo */ const tight =
      H.cover === 'arcade'
        ? ['arcade', 0.42]
        : H.cover === 'deck'
          ? ['deck', 0.46]
          : H.room > 0.5
            ? [H.kind === 'hall' ? 'hall' : 'room', H.kind === 'hall' ? 0.5 : 0.3]
            : inside && shut > 0.3
              ? ['car', 0.25]
              : ['street', 0.05 + 0.26 * H.walls * H.walls];
    S.space(tight[0], tight[1]);
  }
  /* ---------- single sounds, each by chance, from a place that has it ---------- */
  const hearPos = r => [S.ear.x + (fxr() * 2 - 1) * r, S.ear.z + (fxr() * 2 - 1) * r],
    inTree = () => {
      const L = near.trees;
      if (!L.length) return null;
      const i = L[(fxr() * L.length) | 0];
      return [MAP.trees.x[i], MAP.trees.z[i], 5 + fxr() * 5];
    },
    window_ = () => {
      const L = near.homes;
      if (!L.length) return null;
      const i = L[(fxr() * L.length) | 0],
        s = Math.sin(MAP.bYaw[i]),
        c = Math.cos(MAP.bYaw[i]),
        o = MAP.bd[i] / 2 + 0.5;
      return [MAP.bx[i] + s * o, MAP.bz[i] + c * o, 3 + fxr() * Math.min(14, MAP.bf[i] * 3)];
    },
    bird = (k, p, g, o) =>
      p && S.shot(k, Object.assign({ x: p[0], z: p[1], y: p[2] || 6, ref: 6, max: 130, g, bus: 'amb', cat: 'bird', pri: 0.7 }, o));
  /* where bells and schools are: the old temple quarters, the churches of Fort and Colaba, the market mosques. Heard over the roofs, never close */
  const TEMPLE = [
      [705, -1625, 'bell_temple'],
      [-1737, -2600, 'bell_temple2'],
      [-3240, -1140, 'bell_temple'],
      [330, 1720, 'bell_temple2'],
      [-420, -1880, 'bell_temple'],
    ],
    MOSQUE = [
      [790, -1548],
      [979, -2057],
      [330, 1960],
      [1420, -1900],
    ],
    CHURCH = [
      [916, 354],
      [421, 1360],
    ],
    SCHOOL = [
      [300, -900],
      [640, 900],
      [-2300, -1900],
      [-250, -1560],
      [120, 1620],
    ],
    PIGEON = [
      [962, 1388],
      [1010, -470],
      [560, 505],
      [-1420, -2170],
    ];
  H.places = { TEMPLE, MOSQUE, CHURCH, SCHOOL };
  const Q = [];
  H.queue = Q;
  const later = (s, f) => {
      if (Q.length < 90) Q.push([GAME.t + s, f]);
    },
    among = (L, R) => {
      let b = R,
        r = null;
      for (const p of L) {
        const d = hyp(p[0] - S.ear.x, p[1] - S.ear.z);
        if (d < b) {
          b = d;
          r = p;
        }
      }
      return r && [r[0], r[1], b, r[2]];
    };
  /* far over the roofs: soft, dull, with the street's echo, however near you stand */ const over = (k, p, g, R, o = {}) => {
    const d = Math.max(140, hyp(p[0] - S.ear.x, p[1] - S.ear.z)),
      h = S.hear(p[0], p[1], 40, 1e5);
    return S.shot(
      k,
      Object.assign(
        {
          g: g * Math.pow(140 / d, 0.8) * Math.max(0, 1 - d / R),
          pan: h.pan * 0.7,
          lp: Math.max(700, 3800 * Math.exp(-d / 700)),
          bus: 'amb',
          cat: 'far',
          pri: 2,
          at: 0,
        },
        o,
      ),
    );
  };
  const EV = [
    /* [times a second, what] */
    [
      'crow',
      () =>
        (0.05 + 0.17 * span(hour(), 5.4, 7.6, 0.5) + 0.09 * span(hour(), 17, 18.8, 0.4)) *
        (H.sun > 0.05 || (hour() > 5 && hour() < 19) ? 1 : 0) *
        (1 - rainK() * 0.95) *
        (0.5 + 0.5 * Math.max(H.green, H.walls)),
      () => {
        const p = inTree() || window_();
        if (!p) return;
        const k = 'crow' + ((fxr() * 4) | 0),
          n = 2 + ((fxr() * 4) | 0),
          r = 0.9 + fxr() * 0.2,
          dt = 0.42 + fxr() * 0.3;
        for (let i = 0; i < n; i++) later(i * dt, () => bird(k, p, 0.42 * (1 - i * 0.06), { rate: r * (1 - i * 0.012) }));
      },
    ],
    [
      'koel',
      () => 0.014 * span(hour(), 4.9, 9.5, 0.5) + 0.003 * H.sun,
      () => bird('koel', inTree(), 0.34, { ref: 9, max: 170, rate: 0.94 + fxr() * 0.12, pri: 1 }),
    ],
    [
      'sparrow',
      () => 0.18 * H.sun * (1 - rainK()) * Math.max(H.green, H.walls * 0.7),
      () => {
        const p = inTree() || window_();
        const n = 2 + ((fxr() * 6) | 0),
          k = 'sparrow' + ((fxr() * 3) | 0);
        for (let i = 0; i < n; i++) later(i * (0.16 + fxr() * 0.22), () => bird(k, p, 0.2, { rate: 0.92 + fxr() * 0.2, ref: 4, max: 60 }));
      },
    ],
    [
      'parakeet',
      () => 0.06 * (span(hour(), 6, 8, 0.4) + 1.6 * span(hour(), 17, 18.7, 0.3)) * H.green,
      () => {
        const a = fxr() * TAU,
          n = 4 + ((fxr() * 6) | 0);
        for (let i = 0; i < n; i++)
          later(i * (0.14 + fxr() * 0.2), () =>
            bird('parakeet' + ((fxr() * 3) | 0), [S.ear.x + Math.sin(a) * (30 - i * 7), S.ear.z + Math.cos(a) * (30 - i * 7), 16], 0.26, {
              rate: 0.92 + fxr() * 0.18,
            }),
          );
      },
    ],
    [
      'coo',
      () => {
        const p = among(PIGEON, 60);
        return H.sun * (p ? 0.22 : 0.025 * H.walls);
      },
      () => {
        const q = among(PIGEON, 60),
          p = q ? [q[0] + fxr() * 16 - 8, q[1] + fxr() * 16 - 8, 0.3] : window_();
        bird('coo' + ((fxr() * 3) | 0), p, 0.3, { ref: 3, max: 45, rate: 0.9 + fxr() * 0.2 });
      },
    ],
    [
      'kite',
      () => 0.01 * H.sun,
      () => {
        const p = hearPos(70);
        bird('kite', [p[0], p[1], 55], 0.4, { ref: 22, max: 240, rate: 0.92 + fxr() * 0.16 });
      },
    ],
    [
      'barbet',
      () => 0.0045 * H.sun * H.green,
      () => {
        const p = inTree(),
          n = 14 + ((fxr() * 14) | 0),
          d = 0.46 + fxr() * 0.1;
        for (let i = 0; i < n; i++) later(i * d, () => bird('barbet', p, 0.22, { ref: 8, max: 120 }));
      },
    ],
    [
      'gull',
      () => 0.03 * sat(H.sea * 1.3) * H.sun,
      () => {
        const p = hearPos(45);
        bird('gull', [p[0], p[1], 14], 0.28, { ref: 12, max: 160, rate: 0.9 + fxr() * 0.2 });
      },
    ],
    [
      'dogs',
      () => 0.006 + 0.022 * H.night,
      () => {
        /* somewhere streets away one starts, another answers */ const p = hearPos(150),
          k = 'bark' + ((fxr() * 4) | 0),
          n = 2 + ((fxr() * 5) | 0);
        if (H.night > 0.8 && fxr() < 0.15) {
          S.shot('howl', { x: p[0], z: p[1], ref: 26, max: 330, g: 0.3, rate: 0.9 + fxr() * 0.2, bus: 'amb', cat: 'far', lp: 1700 });
          return;
        }
        for (let i = 0; i < n; i++)
          later(i * (0.32 + fxr() * 0.25), () =>
            S.shot(k, { x: p[0], z: p[1], ref: 22, max: 330, g: 0.34, bus: 'amb', cat: 'far', lp: 1900, rate: 0.95 + fxr() * 0.08 }),
          );
      },
    ],
    ['horns', () => 0.42 * S.rush() * (0.35 + 0.65 * H.road) * (S.calm ? 0.2 : 1) * (1 - 0.3 * rainK()), () => S.farHorn && S.farHorn()],
    [
      'cooker',
      () => 0.022 * (span(hour(), 11, 13.6, 0.5) + span(hour(), 18.8, 21, 0.5)) * sat(near.homes.length / 8),
      () => {
        const p = window_(),
          n = 1 + ((fxr() * 3) | 0);
        for (let i = 0; i < n; i++)
          later(
            i * (7 + fxr() * 7),
            () =>
              p &&
              S.shot('cooker', {
                x: p[0],
                z: p[1],
                y: p[2],
                ref: 5,
                max: 85,
                g: 0.34,
                lp: 5200,
                bus: 'amb',
                cat: 'amb',
                rate: 0.92 + fxr() * 0.16,
              }),
          );
      },
    ],
    [
      'steel',
      () => 0.05 * (span(hour(), 6.5, 9, 0.5) + span(hour(), 12, 14, 0.5) + span(hour(), 19, 22, 0.5)) * sat(near.homes.length / 8),
      () => {
        const p = window_();
        p &&
          S.shot('steel' + ((fxr() * 4) | 0), {
            x: p[0],
            z: p[1],
            y: p[2],
            ref: 3.5,
            max: 55,
            g: 0.3,
            lp: 6000,
            bus: 'amb',
            cat: 'amb',
            rate: 0.85 + fxr() * 0.3,
          });
      },
    ],
    [
      'glass',
      () => (near.stall && hour() > 5.5 ? 0.28 : 0),
      () => {
        const t = near.stall;
        t &&
          S.shot('clink' + ((fxr() * 3) | 0), {
            x: t.x,
            z: t.z,
            ref: 2,
            max: 20,
            g: 0.34,
            bus: 'amb',
            cat: 'amb',
            rate: 0.9 + fxr() * 0.25,
          });
      },
    ],
    [
      'cyclebell',
      () => 0.035 * span(hour(), 6, 21, 0.5) * (H.road < 0.75 ? 1 : 0.3) * (H.market > 0.1 ? 1.6 : 0.6) * (1 - rainK()),
      () => {
        const p = hearPos(28);
        S.shot('bell_cycle', { x: p[0], z: p[1], ref: 4, max: 60, g: 0.3, bus: 'veh', cat: 'amb', rate: 0.92 + fxr() * 0.16 });
      },
    ],
    [
      'temple',
      () => {
        const p = among(TEMPLE, 420);
        return p ? 0.1 * (span(hour(), 5.5, 8, 0.4) + span(hour(), 18.4, 20.6, 0.3)) + 0.006 * H.sun : 0;
      },
      () => {
        const p = among(TEMPLE, 420);
        p && over(p[3], p, 0.3, 460, { rate: 0.98 + fxr() * 0.04 });
      },
    ],
    [
      'ship',
      () => (near.sea && near.sea.sea_quay && near.sea.sea_quay[2] < 260 ? 0.0035 : 0.0006),
      () => {
        const e = near.sea && (near.sea.sea_quay || near.sea.sea_rock);
        e &&
          S.shot('ship_horn', {
            x: e[0] + (e[0] - S.ear.x) * 3,
            z: e[1] + (e[1] - S.ear.z) * 3,
            ref: 130,
            max: 2200,
            g: 0.42,
            bus: 'amb',
            cat: 'far',
            lp: 700,
            see: 1,
            rate: 0.85 + fxr() * 0.3,
          });
      },
    ],
    [
      'trainhorn',
      () => (H.train && H.train[2] < 420 && H.train[3] > 3 ? 0.03 : 0),
      () => {
        const t = H.train;
        S.shot('train_horn', {
          x: t[0],
          z: t[1],
          ref: 26,
          max: 520,
          g: 0.5,
          bus: 'amb',
          cat: 'far',
          lp: 4200,
          see: 1,
          rate: 0.94 + (fxr() < 0.5 ? 0 : 0.12),
        });
      },
    ],
    [
      'drip',
      () => 2.4 * near.runoff * (1 - rainK()) * (H.walls + H.green * 0.6) * (PL.on || PL.ride ? 0 : 1),
      () => {
        const p = hearPos(5);
        S.shot('drip' + ((fxr() * 4) | 0), {
          x: p[0],
          z: p[1],
          ref: 1.6,
          max: 14,
          g: 0.16 + fxr() * 0.22,
          bus: 'amb',
          cat: 'water',
          rate: 0.8 + fxr() * 0.5,
          pri: 0.3,
          see: 1,
        });
      },
    ],
  ];
  const rainK = () => S.rainK || 0;
  /* by the clock, once a day each: [hour, what] */
  const strike = (L, k, R, n, gap, g) => {
      const p = among(L, R);
      if (p) for (let i = 0; i < n; i++) later(i * gap, () => over(k, p, g, R * 1.15));
    },
    CLOCK = [];
  for (let h = 7; h < 22; h++)
    CLOCK.push([
      h,
      () => {
        const m = LMK.rajabai;
        m && strike([[m.x, m.z]], 'bell_church', 620, ((h + 11) % 12) + 1, 2.7, 0.3);
      },
    ]);
  CLOCK.push(
    [7.03, () => strike(CHURCH, 'bell_church', 520, 7, 1.9, 0.24)],
    [18.55, () => strike(CHURCH, 'bell_church', 520, 9, 1.9, 0.24)],
  );
  /* five times a day, first from one mosque and a few breaths later from another */ for (const h of [4.93, 12.75, 17.15, 19.32, 20.68])
    CLOCK.push([
      h,
      () => {
        const L = MOSQUE.slice().sort((a, b) => hyp(a[0] - S.ear.x, a[1] - S.ear.z) - hyp(b[0] - S.ear.x, b[1] - S.ear.z));
        L.slice(0, 2).forEach((p, i) =>
          later(i * 7 + 0.1, () => over('far_call', p, 0.55 - 0.15 * i, 950, { rate: i ? 0.955 : 1, pri: 3 })),
        );
      },
    ]);
  /* lamps are lit: bells, then the conch */ for (const h of [6.95, 19.05])
    CLOCK.push([
      h,
      () => {
        const p = among(TEMPLE, 520);
        if (!p) return;
        for (let i = 0; i < 4; i++) later(i * 4.1, () => over('bell_hand', p, 0.22, 560));
        for (let i = 0; i < 9; i++) later(1 + i * 1.7, () => over(p[3], p, 0.26, 560));
        later(2.5, () => over('shankh', p, 0.3, 600));
        later(11, () => over('shankh', p, 0.3, 600));
      },
    ]);
  for (const h of [7.1, 10.5, 12.5, 17.5]) CLOCK.push([h, () => strike(SCHOOL, 'bell_school', 420, 1, 1, 0.34)]);
  let lastH = -1,
    t4 = 0,
    t1 = 0;
  H.clock = CLOCK;
  H.events = EV;
  HOOK.draw.push(dt => {
    if (!S.ok || !GAME.on || GAME.paused) return;
    S.listen();
    const px = PL.x,
      pz = PL.z,
      py = Math.max(PL.y, 0);
    if (!H.on) {
      H.on = true;
      for (const q of [look1]) q(px, pz, py);
      lastH = hour();
    }
    if ((t1 -= dt) < 0) {
      t1 = 1;
      look1(px, pz, py);
    }
    if ((t4 -= dt) < 0) {
      t4 += 0.25;
      if (t4 < 0) t4 = 0.25;
      look4(0.25, px, pz, py);
      const h = hour(),
        d = (((h - lastH) % 24) + 24) % 24;
      if (d > 0 && d < 0.5)
        for (const [c, f] of CLOCK) {
          const q = (((c - lastH) % 24) + 24) % 24;
          if (q > 0 && q <= d) f();
        }
      lastH = h;
    }
    for (let i = 0; i < EV.length; i++) if (fxr() < EV[i][1]() * dt) EV[i][2]();
    for (let i = Q.length - 1; i >= 0; i--)
      if (Q[i][0] <= GAME.t) {
        const f = Q[i][1];
        Q.splice(i, 1);
        f();
      }
    if (H.jump && hyp(H.jump[0] - px, H.jump[1] - pz) > 60) {
      t1 = t4 = 0;
      Q.length = 0;
    }
    H.jump = [px, pz];
  });
}
