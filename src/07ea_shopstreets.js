/* ============================================================
   07ea  WHICH HOUSES HAVE SHOPS. Where every ground floor is a shop, every street looks the same and nobody finds his way. Here each kind of street gets its own
         share of shops, in groups with a reason (a corner, a station, the mouth of a lane, a market), and the houses with shops get a door to their stairs.
         All other houses keep the ground floors of 07b and 10a (door, window, gate, bare wall), drawn and built in 10ea. Also here: the places one remembers a street by
   ============================================================ */
/* the old market quarters, wall to wall shops: Zaveri lanes, Kalbadevi, Bhuleshwar, Crawford Market, the metal and paper lanes, the spice lanes of Masjid. x, z, radius */
const BAZAARS = [
  [700, -1720, 130],
  [880, -1650, 140],
  [850, -1480, 125],
  [1010, -1560, 125],
  [1130, -1700, 125],
  [1380, -1980, 130],
  [1010, -1330, 135],
  [500, -1860, 135],
  [540, -1560, 125],
  [620, -1640, 110],
  [760, -1840, 110],
  [820, -2080, 110],
];
/* streets that live from their shops */
const BUSYST = { 'Colaba Causeway': 0.66, 'D N Road': 0.66, 'J S S Road': 0.64 };
/* the share of the ground floor that is shops, by kind of street */
const SSHARE = [
  ['bazaar', 0.86],
  ['market street', 0.52],
  ['busy street', 0.65],
  ['main road', 0.355],
  ['fort lane', 0.25],
  ['lane', 0.06],
  ['quiet road', 0.11],
  ['quiet lane', 0.05],
  ['smaller road', 0.22],
];
const BIZZ = [ZN.fort, ZN.ballard, ZN.church, ZN.nariman],
  POSHZ = [ZN.marine, ZN.malabar, ZN.cuffe, ZN.colaba],
  CALMZ = [ZN.marine, ZN.malabar, ZN.cuffe, ZN.ballard, ZN.nariman];
/* where people come out of the ground or off a train */
const EXITS_ = [
  [258, 150],
  [1062, -470],
  [0, -900],
  [-640, -1800],
  [1400, -2050],
  [213, 56],
  [758, 334],
  [985, -557],
];
const noise2_ = (x, z, c, s) => {
  x /= c;
  z /= c;
  const i = Math.floor(x),
    j = Math.floor(z),
    u = x - i,
    v = z - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v),
    h = (p, q) => hash(p * 127.1 + q * 311.7 + s);
  return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b);
};
function shopStreets() {
  const N = MAP.nb,
    t0 = performance.now(),
    J = new Grid(60),
    P = [],
    deg = new Uint8Array(MAP.nx.length),
    big = new Uint8Array(MAP.nx.length),
    sk = (PLAN.sk = new Uint8Array(N)),
    door = (PLAN.door = new Uint8Array(N)),
    pull = (PLAN.pull = new Float32Array(N));
  for (const e of MAP.edges)
    if (e.cls < 6)
      for (const n of [e.a, e.b]) {
        deg[n]++;
        if (e.cls <= 2) big[n]++;
      }
  for (let n = 0; n < deg.length; n++)
    if (deg[n] > 2 && big[n]) {
      J.addBox(MAP.nx[n], MAP.nz[n], MAP.nx[n], MAP.nz[n], P.length);
      P.push([MAP.nx[n], MAP.nz[n], big[n] > 2 ? 1 : 0.62]);
    }
  const junction = (x, z) => {
    let b = 0;
    const i = Math.floor(x / 60),
      j = Math.floor(z / 60);
    for (let a = -1; a < 2; a++)
      for (let c = -1; c < 2; c++)
        for (const k of J.cell(i + a, j + c) || []) {
          const q = P[k],
            d = ((q[0] - x) ** 2 + (q[1] - z) ** 2) / 1100;
          if (d < 5) b = Math.max(b, q[2] * Math.exp(-d));
        }
    return b;
  };
  const inside = (L, x, z) => L.some(c => (c[0] - x) ** 2 + (c[1] - z) ** 2 < c[2] * c[2]),
    other = MARKETS.map(m => [m[0], m[1], m[2] * 0.9]);
  /* what kind of street is this? Numbers of SSHARE */
  const kind = (zn, x, z, q) => {
    if (inside(BAZAARS, x, z)) return 0;
    if (inside(other, x, z)) return 1;
    const c = q ? q.e.cls : 9;
    if (q && BUSYST[MAP.names[q.e.name]]) return 2;
    const main = c <= 2;
    if (CALMZ.includes(zn) || zn === ZN.dock || zn === ZN.back) return main ? 6 : 7;
    return c < 2 ? 3 : zn === ZN.fort ? (main ? 3 : 4) : main ? 8 : 5;
  };
  /* a house somebody lives in (10dz) keeps its shops on both sides of the staircase door */ let homes = new Map();
  try {
    if (typeof homeFind === 'function') homes = homeFind();
  } catch (e) {
    console.warn('07ea: homes ' + e.message);
  }
  const S = SSHARE.map(() => ({ all: 0, H: [] })),
    bays = l => Math.max(1, Math.round(l / 3.5));
  for (let i = 0; i < N; i++) {
    const fg = MAP.bg[i],
      st = MAP.bs[i],
      had = fg & BF.SHOP,
      mar = fg & BF.MAR && st === 0;
    if (mar || st > 5 || (!had && st > 4) || MAP.bw[i] < 2.6) {
      MAP.bg[i] &= ~BF.SHOP;
      continue;
    }
    const yaw = MAP.bYaw[i],
      s = Math.sin(yaw),
      c = Math.cos(yaw),
      hw = MAP.bw[i] / 2,
      hd = MAP.bd[i] / 2,
      zn = MAP.bzn[i],
      sb = { sd: Math.floor(hash(i * 7 + 3) * 65535) },
      F = [
        [0, s, c, hd, hw],
        [1, c, -s, hw, hd],
        [2, -s, -c, hd, hw],
        [3, -c, s, hw, hd],
      ];
    let k = 7,
      cap = 0,
      all = 0,
      corner = 0,
      X = 0,
      Z = 0;
    const road = f => !f || !!(f === 1 ? fg & BF.RR : f === 3 ? fg & BF.RL : FRONT.back && FRONT.back[i]),
      shop = f => road(f) && (!f || shopSide(sb, f));
    for (const [f, nx, nz, o, half] of F) {
      if (!road(f)) continue;
      /* how many of its bays can be shops one walks into: deep enough, and round a corner the first one belongs to the shop at the front */ const L =
          o * 2,
        deep = Math.min(shop(f ^ 2) ? L / 2 - 0.2 : L - 0.5, L - 0.5 - (!f && fg & BF.ARC ? 2.6 : 0)) > 2.6;
      const x = MAP.bx[i] + nx * o,
        z = MAP.bz[i] + nz * o,
        n = bays(half * 2),
        q = nearestEdge(x + nx * 4, z + nz * 4, 26, e => e.cls < 6),
        kk = kind(zn, x, z, q);
      all += n;
      if (shop(f)) {
        if (deep) cap += f & 1 ? n - 1 : n;
        if (f && f !== 2) corner = 1;
      }
      if (!f) {
        X = x;
        Z = z;
        k = kk;
      } else if (SSHARE[kk][1] > SSHARE[k][1]) k = kk;
    }
    const b = junction(X, Z);
    let e = 0;
    for (const q of EXITS_) e = Math.max(e, Math.exp(-((q[0] - X) ** 2 + (q[1] - Z) ** 2) / 11000));
    sk[i] = k;
    pull[i] =
      noise2_(X, Z, 74, 5) * 1.05 +
      noise2_(X, Z, 31, 9) * 0.3 +
      corner * 0.42 +
      b * 0.75 +
      e * 0.8 +
      (fg & BF.ARC ? 0.6 : 0) +
      hash(i * 17 + 5) * 0.22 +
      (homes.has(i) ? 99 : 0);
    S[k].all += all;
    if (cap > 0 || homes.has(i)) S[k].H.push([i, cap]);
    else MAP.bg[i] &= ~BF.SHOP;
  }
  /* the strongest places first, until the street has its share. A house with shops keeps one door for itself */
  let n = 0;
  PLAN.shares = S.map((q, k) => {
    const want = q.all * SSHARE[k][1];
    let got = 0;
    q.H.sort((a, b) => pull[b[0]] - pull[a[0]]);
    for (const [i, cap] of q.H) {
      if (got >= want) {
        MAP.bg[i] &= ~BF.SHOP;
        continue;
      }
      MAP.bg[i] |= BF.SHOP;
      const m = bays(MAP.bw[i]),
        h = hash(i * 53 + 9),
        h2 = hash(i * 29 + 4),
        has = MAP.bf[i] > 1 && (k < 1 ? m > 4 || (m > 3 && h < 0.6) || (m === 3 && h < 0.2) : m > 2 || (m === 2 && h < 0.5)),
        rr = MAP.bg[i] & BF.RR,
        rl = MAP.bg[i] & BF.RL;
      const home = homes.get(i);
      if (home) {
        if (home.bay >= 0) door[i] = home.bay + 1;
      } else if (has) door[i] = 1 + (m > 4 && h2 < 0.5 ? m >> 1 : rr && !rl ? 0 : rl && !rr ? m - 1 : h2 < 0.5 ? 0 : m - 1);
      got += cap - (has ? 1 : 0);
      n++;
    }
    return [SSHARE[k][0], q.all, got];
  });
  PLAN.withShops = n;
  PLAN.streetMs = performance.now() - t0;
}
/* ---------- the ground floor without a shop. The painted sheet (layer "ground") has four kinds side by side: 0 door, 1 window, 2 gate, 3 bare wall, each in four make-ups one below the other ---------- */
const HROW = {
  biz: [
    [0.25, 0.12, 0.53, 0.1],
    [0.25, 0.1, 0.52, 0.13],
    [0.4, 0.3, 0.2, 0.1],
    [0.3, 0.2, 0.3, 0.2],
  ],
  posh: [
    [0.35, 0.57, 0.08, 0],
    [0.58, 0.24, 0.05, 0.13],
    [0.1, 0.05, 0.45, 0.4],
    [0.12, 0.16, 0.42, 0.3],
  ],
  port: [
    [0.3, 0.1, 0.3, 0.3],
    [0.3, 0.1, 0.3, 0.3],
    [0.15, 0.75, 0.05, 0.05],
    [0.35, 0.3, 0.15, 0.2],
  ],
  old: [
    [0.34, 0.28, 0.06, 0.32],
    [0.42, 0.34, 0.04, 0.2],
    [0.36, 0.38, 0.16, 0.1],
    [0.42, 0.22, 0.2, 0.16],
  ],
};
function houseRow(b, f, j, c) {
  /* a school has no godown in it, and an office door */ const mk = b.i !== undefined && PLAN.markAt && PLAN.markAt.get(b.i);
  if (mk && !mk.shop && !f && c !== 1) return c === 0 ? (mk.k === 'hall' || mk.k === 'club' ? 0 : 2) : c === 2 ? 0 : 1;
  const W = HROW[BIZZ.includes(b.zn) ? 'biz' : POSHZ.includes(b.zn) ? 'posh' : b.zn === ZN.dock ? 'port' : 'old'][c];
  /* the windows of one front are all of one make */ let h = hash(b.sd * 0.73 + f * 19.7 + (c === 1 ? 0 : j * 7.3) + c * 3.1),
    r = 0;
  while (r < 3 && (h -= W[r]) >= 0) r++;
  return r;
}
/* a bay in a row of shops that is none: flag 'shut' for everybody who looks for shops, and in the upper bits what it is */
const PUSE = (c, r) => PSHUT | ((c + 1) << 3) | (r << 6),
  useOf = id => {
    const v = (PLAN.fl[id] >> 3) & 7;
    return v ? [v - 1, PLAN.fl[id] >> 6] : null;
  };
/* every open shop can be walked into: where there is no space for a room behind the front (the first bay round a corner, houses that run into each other) or another house stands before it,
   the bay is a window, an office or a bare wall instead */
function fitShops() {
  if (typeof roomDepth !== 'function' || typeof faceOf !== 'function') return;
  const t0 = performance.now(),
    G = new Grid(24),
    C = new Float32Array(MAP.nb),
    S = new Float32Array(MAP.nb);
  for (let i = 0; i < MAP.nb; i++) {
    const hw = MAP.bw[i] / 2,
      hd = MAP.bd[i] / 2,
      c = (C[i] = Math.cos(MAP.bYaw[i])),
      s = (S[i] = Math.sin(MAP.bYaw[i])),
      ex = Math.abs(hw * c) + Math.abs(hd * s) + 0.3,
      ez = Math.abs(hw * s) + Math.abs(hd * c) + 0.3;
    G.addBox(MAP.bx[i] - ex, MAP.bz[i] - ez, MAP.bx[i] + ex, MAP.bz[i] + ez, i);
  }
  const house = (x, z, me) => {
    for (const j of G.at(x, z) || []) {
      if (j === me) continue;
      const a = x - MAP.bx[j],
        b = z - MAP.bz[j];
      if (Math.abs(a * C[j] - b * S[j]) < MAP.bw[j] / 2 + 0.27 && Math.abs(a * S[j] + b * C[j]) < MAP.bd[j] / 2 + 0.27) return true;
    }
    return false;
  };
  let n = 0,
    m = 0;
  for (let id = 0; id < PLAN.n; id++) {
    const fl = PLAN.fl[id];
    if (fl & (PSHUT | PJOIN)) continue;
    const q = faceOf(id),
      wd = fl & PWIDE,
      yaw = MAP.bYaw[q.i] + [0, PI / 2, PI, -PI / 2][q.f],
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      u0 = wd ? q.bw / 2 : 0,
      X = PLAN.x[id] + u0 * c,
      Z = PLAN.z[id] - u0 * s,
      ox = wd ? q.bw * 0.948 : q.bw * 0.448,
      free = u => ![0.36, 0.75, 1.15].some(v => house(X + u * c + v * s, Z - u * s + v * c, q.i));
    let ok = roomDepth(id) > 0;
    if (ok && !(free(-ox * 0.6) && free(ox * 0.6) && free(0))) {
      let run = 0,
        best = 0;
      for (let u = -ox + 0.34; u <= ox - 0.33; u += 0.15) {
        run = free(u) ? run + 1 : 0;
        best = Math.max(best, run);
      }
      ok = best > 3;
    }
    if (ok) {
      n++;
      continue;
    }
    const b = { sd: Math.floor(hash(q.i * 7 + 3) * 65535), zn: MAP.bzn[q.i] };
    /* in the bazaars it is one more shutter that stays down */ if (!PLAN.sk[q.i] && hash(id * 23 + 1) < 0.6) {
      PLAN.fl[id] |= PSHUT;
      if (wd) PLAN.fl[id] = PLAN.fl[id + 1] = PSHUT;
    } else
      for (const j of wd ? [0, 1] : [0]) {
        const k = q.k + j,
          kind = hash(id * 19 + j * 7 + 2) < 0.62 ? 1 : 3;
        PLAN.fl[id + j] = PUSE(kind, houseRow(b, q.f, k, kind));
      }
    m++;
    const mk = PLAN.markAt.get(q.i);
    if (mk && mk.id === id) {
      mk.id = -1;
      mk.off = 1;
      PLAN.markAt.delete(q.i);
    }
  }
  PLAN.marks = PLAN.marks.filter(k => !k.off);
  PLAN.shopsOpen = n;
  PLAN.noRoom = m;
  PLAN.fitMs = performance.now() - t0;
}
/* is there an open shop front within r metres of this place, or is it inside a shop? Nothing is parked there */
function shopClose(x, z, r) {
  if (!PLAN.n) return false;
  for (const h of (PLAN.hg && PLAN.hg.at(x, z)) || [])
    for (const q of houseRooms(h)) {
      const a = x - q.x,
        b = z - q.z,
        u = a * q.c - b * q.s,
        v = a * q.s + b * q.c;
      if (Math.abs(u) < q.w + 0.9 && v < 0.9 && v > -q.d - 0.9) return true;
    }
  if (!PLAN.fronts) {
    const g = (PLAN.fronts = new Grid(8));
    for (let i = 0; i < PLAN.n; i++) if (!(PLAN.fl[i] & PSHUT)) g.addBox(PLAN.x[i], PLAN.z[i], PLAN.x[i], PLAN.z[i], i);
  }
  for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++)
    for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++)
      for (const k of PLAN.fronts.cell(i, j) || []) if ((PLAN.x[k] - x) ** 2 + (PLAN.z[k] - z) ** 2 < r * r) return true;
  return false;
}
/* ---------- what one remembers a street by: about every hundred and fifty metres on the bigger roads a corner with a name ---------- */
const MARKSHOP = [
  'irani',
  'sweets',
  'bank',
  'veg',
  'furniture',
  'lodge',
  'tv',
  'garments',
  'photo',
  'music',
  'bakery',
  'books',
  'coffee',
  'gym',
  'saree',
  'medical',
];
/* houses that are something else: English, Devanagari, colour of the board, where rather */
const MARKHOUSE = {
  post: ['POST OFFICE', 'टपाल कार्यालय', '#a3241c'],
  school: ['MUNICIPAL SCHOOL', 'महानगरपालिका शाळा', '#1f4f8a'],
  library: ['FREE LIBRARY & READING ROOM', 'मोफत वाचनालय', '#2f5a3c'],
  dispensary: ['MUNICIPAL DISPENSARY', 'महानगरपालिका दवाखाना', '#1f7a5a'],
  hall: ['MARRIAGE HALL', 'मंगल कार्यालय', '#9a2a4a'],
  talkies: ['TALKIES', 'टॉकीज', '#8a1f1a'],
  press: ['DAILY PRESS', 'दैनिक मुद्रणालय', '#2a2a2e'],
  exchange: ['TELEPHONE EXCHANGE', 'दूरध्वनी केंद्र', '#3a4a5a'],
  music: ['SCHOOL OF MUSIC', 'संगीत विद्यालय', '#6a3a7a'],
  club: ['CARROM & CHESS CLUB', 'कॅरम व बुद्धिबळ मंडळ', '#7a5a1c'],
};
function streetMarks() {
  const L = [],
    C = [];
  for (let i = 0; i < MAP.nb; i++) {
    const k = PLAN.sk[i],
      m = Math.max(1, Math.round(MAP.bw[i] / 3.5));
    if (
      k === 5 ||
      k === 7 ||
      m < 2 ||
      MAP.bf[i] < 2 ||
      MAP.bf[i] > 9 ||
      MAP.bs[i] > 4 ||
      MAP.bg[i] & BF.ARC ||
      (MAP.bg[i] & BF.MAR && MAP.bs[i] === 0)
    )
      continue;
    const e =
      PLAN.pull[i] -
      noise2_(MAP.bx[i], MAP.bz[i], 74, 5) * 1.05 +
      Math.min(3, m) * 0.12 +
      (MAP.bg[i] & (BF.RR | BF.RL) ? 0.5 : 0) +
      hash(i * 71 + 3) * 0.3;
    C.push([e, i]);
  }
  C.sort((a, b) => b[0] - a[0]);
  const G = new Grid(130),
    near = (x, z, r, f) => {
      const n = Math.ceil(r / 130),
        i = Math.floor(x / 130),
        j = Math.floor(z / 130);
      for (let a = -n; a <= n; a++)
        for (let b = -n; b <= n; b++)
          for (const q of G.cell(i + a, j + b) || []) if ((L[q].x - x) ** 2 + (L[q].z - z) ** 2 < r * r && (!f || f(L[q]))) return true;
      return false;
    };
  const place = (x, z) => {
      let b = 1e9,
        p = PLACES[0];
      for (const q of PLACES) {
        const d = (q[0] - x) ** 2 + (q[1] - z) ** 2;
        if (d < b) {
          b = d;
          p = q;
        }
      }
      return p;
    },
    HK = Object.keys(MARKHOUSE);
  for (const [, i] of C) {
    if (L.length > 330) break;
    const yaw = MAP.bYaw[i],
      x = MAP.bx[i] + (Math.sin(yaw) * MAP.bd[i]) / 2,
      z = MAP.bz[i] + (Math.cos(yaw) * MAP.bd[i]) / 2;
    if (near(x, z, 118)) continue;
    const shop = !!(MAP.bg[i] & BF.SHOP),
      K = shop ? MARKSHOP : HK,
      o = Math.floor(hash(i * 13 + 8) * K.length);
    let k = null;
    for (let a = 0; a < K.length && !k; a++) {
      const q = K[(o + a) % K.length];
      if (!near(x, z, shop ? 330 : 420, m => m.k === q)) k = q;
    }
    if (!k) continue;
    const p = place(x, z);
    L.push({
      i,
      x,
      z,
      k,
      shop,
      id: -1,
      en: shop ? '' : p[2].toUpperCase() + ' ' + MARKHOUSE[k][0],
      dv: shop ? '' : p[3] + ' ' + MARKHOUSE[k][1],
      place: p,
    });
    G.addBox(x, z, x, z, L.length - 1);
  }
  PLAN.marks = L;
  PLAN.markAt = new Map(L.map(m => [m.i, m]));
  return L;
}
