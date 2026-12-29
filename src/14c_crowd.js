/* ============================================================
   14c  CROWD: how full each street is and what people do there. Every block's pavement is cut into 8 m pieces; a piece knows its
   character (bazaar, station, offices, sea front...), how many people belong on it at this hour, and which walking tracks are free
   ============================================================ */
/* ---------- everybody by position, rebuilt by the first person who thinks in each step (see pedAI), so nobody has to look through the whole list ---------- */
const PG = { cs: 2.4, H: new Int32Array(8192), N: new Int32Array(1024), L: [], n: 0, t: -1 },
  ROADP = []; /* ROADP: whoever stands where cars drive */
const pgk = (i, j) => (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) & 8191;
function gridPeople() {
  PG.t = GAME.t;
  const H = PG.H,
    L = PG.L,
    cs = PG.cs;
  H.fill(-1);
  ROADP.length = 0;
  if (PG.N.length < PEDS.length) PG.N = new Int32Array(PEDS.length * 2);
  const N = PG.N;
  for (let n = 0; n < PEDS.length; n++) {
    const p = PEDS[n],
      k = pgk(Math.floor(p.x / cs), Math.floor(p.z / cs));
    L[n] = p;
    N[n] = H[k];
    H[k] = n;
    if (p.st !== 'sit' && (p.cross || !p.onWalk)) ROADP.push(p);
  }
  PG.n = PEDS.length;
}
function addPed(p) {
  PEDS.push(p);
  const n = PG.n;
  if (n >= PG.N.length) {
    const N = new Int32Array(n * 2);
    N.set(PG.N);
    PG.N = N;
  }
  const k = pgk(Math.floor(p.x / PG.cs), Math.floor(p.z / PG.cs));
  PG.L[n] = p;
  PG.N[n] = PG.H[k];
  PG.H[k] = n;
  PG.n++;
  return p;
}
/* f(q, dx, dz, squared distance) for everyone within r */
function around(x, z, r, f) {
  const cs = PG.cs,
    r2 = r * r;
  for (let i = Math.floor((x - r) / cs); i <= Math.floor((x + r) / cs); i++)
    for (let j = Math.floor((z - r) / cs); j <= Math.floor((z + r) / cs); j++)
      for (let n = PG.H[pgk(i, j)]; n >= 0; n = PG.N[n]) {
        const q = PG.L[n];
        if (Math.floor(q.x / cs) !== i || Math.floor(q.z / cs) !== j) continue;
        const dx = q.x - x,
          dz = q.z - z,
          d = dx * dx + dz * dz;
        if (d < r2) f(q, dx, dz, d);
      }
}
const crowded = (x, z, r) => {
  let h = false;
  around(x, z, r, () => {
    h = true;
  });
  return h;
};

/* ---------- pavement as tracks: track k runs TR0 + k * TRS metres inside the kerb, so 0..3 are on the road's edge ---------- */
const TRK = 18,
  TR0 = -1.45,
  TRS = 0.45,
  CHL = 8,
  WALK0 = 4,
  trk = k => TR0 + k * TRS,
  mod = (a, n) => ((a % n) + n) % n,
  _tp = {},
  _tq = {};
let pkFine = null;
const parkedNear = (x, z) => {
  if (!pkFine) {
    pkFine = new Grid(8);
    PARKED.forEach((p, i) => {
      const S = VEH[p.type],
        r = S.hl + 0.4;
      pkFine.addBox(p.x - r, p.z - r, p.x + r, p.z + r, i);
    });
  }
  return pkFine.at(x, z);
}; /* the vehicle table is filled while loading */
/* a wall, tree, stall, barrier or parked car in the way */
function solidAt(x, z, r) {
  const S = SOLID,
    cs = bGrid.cs;
  for (let i = Math.floor((x - r) / cs); i <= Math.floor((x + r) / cs); i++)
    for (let j = Math.floor((z - r) / cs); j <= Math.floor((z + r) / cs); j++) {
      const l = bGrid.cell(i, j);
      if (l)
        for (const k of l) {
          const R = (S.r[k] || S.hw[k] + S.hd[k]) + r;
          if (Math.abs(x - S.x[k]) < R && Math.abs(z - S.z[k]) < R && circleSolid(x, z, r, k)) return true;
        }
    }
  return false;
}
function blockedAt(x, z, r) {
  if (solidAt(x, z, r)) return true;
  let l = propGrid.at(x, z);
  if (l)
    for (const i of l) {
      const o = PROPS[i];
      if (hyp(o.x - x, o.z - z) < o.r + r) return true;
    }
  l = parkedNear(x, z);
  if (l)
    for (const i of l) {
      const p = PARKED[i];
      if (p.taken) continue;
      const S = VEH[p.type],
        c = Math.cos(p.yaw),
        s = Math.sin(p.yaw),
        dx = x - p.x,
        dz = z - p.z;
      if (Math.abs(dx * c - dz * s) < S.hw + r && Math.abs(dx * s + dz * c) < S.hl + r) return true;
    }
  return false;
}
const PAVE = new Map();
function pave(b) {
  let w = PAVE.get(b);
  if (w) return w;
  const L = ringInfo(b).L,
    n = Math.max(3, Math.round(L)),
    nc = Math.max(1, Math.round(L / CHL)),
    c = new Float32Array(nc * 2);
  for (let i = 0; i < nc; i++) {
    ringAt(b, ((i + 0.5) * L) / nc, 1.2, _tp);
    c[i * 2] = _tp.x;
    c[i * 2 + 1] = _tp.z;
  }
  w = {
    b,
    L,
    n,
    nc,
    c,
    f: new Uint32Array(n),
    e: new Uint8Array(n),
    k: new Uint8Array(n),
    o: new Uint32Array(n),
    cor: new Uint8Array(n),
    ch: [],
    prom: MAP.blocks[b].length > 6 && blockIsProm(MAP.blocks[b]),
  };
  /* near a corner the inner tracks can leave the block */ const r = ringInfo(b);
  for (let q = 0; q < r.n; q++) {
    const a = (q + r.n - 1) % r.n,
      c2 = (q + 1) % r.n,
      ax = r.p[q * 2] - r.p[a * 2],
      az = r.p[q * 2 + 1] - r.p[a * 2 + 1],
      bx = r.p[c2 * 2] - r.p[q * 2],
      bz = r.p[c2 * 2 + 1] - r.p[q * 2 + 1],
      d = (ax * bx + az * bz) / ((hyp(ax, az) || 1) * (hyp(bx, bz) || 1));
    if (d < 0.9) for (let e = -7; e <= 7; e++) w.cor[mod(Math.floor((r.s[q] / L) * n) + e, n)] = 1;
  }
  PAVE.set(b, w);
  return w;
}
const metre = (w, t) => Math.floor((mod(t, w.L) / w.L) * w.n) % w.n;
/* which tracks are free at one metre of kerb: found out once, when somebody first needs it. f: on the pavement, e: along the road's edge */
function freeBits(w, i) {
  if (w.k[i] & 1) return w.f[i];
  w.k[i] |= 1;
  let m = 0;
  const t = ((i + 0.5) * w.L) / w.n,
    top = w.prom ? TRK : 14;
  for (let k = WALK0; k < top; k++) {
    ringAt(w.b, t, trk(k), _tq);
    const x = _tq.x,
      z = _tq.z;
    if (w.cor[i] && blockAt(x, z) !== w.b) continue;
    if (blockedAt(x, z, 0.25)) {
      if (k > 7 && solidAt(x, z, 0.05)) break;
      continue;
    }
    m |= 1 << k;
  }
  return (w.f[i] = m);
}
function edgeBits(w, i) {
  if (w.k[i] & 2) return w.e[i];
  w.k[i] |= 2;
  let m = 0;
  const t = ((i + 0.5) * w.L) / w.n;
  for (let k = 0; k < WALK0; k++) {
    ringAt(w.b, t, trk(k), _tq);
    if (blockAt(_tq.x, _tq.z) < 0 && LAND(_tq.x, _tq.z) && !blockedAt(_tq.x, _tq.z, 0.25)) m |= 1 << k;
  }
  return (w.e[i] = m);
}
const bitsAt = (w, i, edge) => (freeBits(w, i) | (edge ? edgeBits(w, i) : 0)) & ~w.o[i];
const nBits = v => {
  let n = 0;
  while (v) {
    v &= v - 1;
    n++;
  }
  return n;
};

/* ---------- the character of a street: people per 10 m on the move and standing; share of that at golden hour, dusk and night; which mix of kinds; lowest track in use; chance of a seller ---------- */
/* the day of a street, as a share of its fullest: [hour, share] ... The clock is the game's own if it has one, else the three fixed moods */
const hourNow = () => (typeof DAY !== 'undefined' && DAY && Number.isFinite(DAY.h) ? DAY.h : ([18.4, 19.4, 22.2][todIndex] ?? 18.4)),
  lateNow = () => {
    const h = hourNow();
    return h > 21.3 || h < 5.5;
  };
const RHYTHM = {
  bazaar: '0 .06 5 .06 7 .25 9 .60 11 .95 14 .85 16.5 1 20 .95 21.5 .55 22.5 .38 24 .06',
  station: '0 .14 4 .08 6 .40 8 1 10.5 .95 13 .65 16 .75 17.5 1 20 .90 22 .42 24 .14',
  office: '0 .03 6 .05 8 .55 9.5 1 11 .70 13 .95 15 .70 17.5 1 18.8 .90 20 .45 22 .13 24 .03',
  causeway: '0 .12 5 .05 8 .20 11 .75 14 .85 17 1 20.5 1 22 .52 24 .12',
  promenade: '0 .30 3 .08 5.5 .35 6.5 .70 8.5 .45 11 .22 15 .28 17 .85 18.4 1 20.5 1 22.2 .55 24 .30',
  tourist: '0 .08 5 .05 6.5 .25 9 .60 11 .90 14 .80 17 1 19.5 .95 22 .42 24 .08',
  market: '0 .05 6 .15 8 .50 11 .90 14 .65 17.5 1 20 .95 22 .36 24 .05',
  dock: '0 .08 5 .20 7 .80 10 1 13 .80 16 1 18.4 .75 20 .35 22 .15 24 .08',
  home: '0 .06 5 .10 6.5 .45 8.5 .95 11 .60 14 .45 17 .85 19 1 21 .60 22.2 .30 24 .06',
};
for (const k in RHYTHM) {
  const q = RHYTHM[k].split(' ').map(Number),
    L = [];
  for (let i = 0; i < q.length; i += 2) L.push([q[i], q[i + 1]]);
  RHYTHM[k] = L;
}
RHYTHM.quiet = RHYTHM.home;
const share = k => {
  const L = RHYTHM[k] || RHYTHM.home,
    h = hourNow();
  let i = 0;
  while (i < L.length - 2 && L[i + 1][0] <= h) i++;
  const [a, u] = L[i],
    [b, v] = L[i + 1];
  return lerp(u, v, sat((h - a) / (b - a)));
};
const PAVELIFE = {
  bazaar: {
    walk: 4.4,
    still: 2.3,
    mix: 'bazaar',
    lo: 2,
    sell: 0.3,
    wares: ['veg', 'flowers', 'vada', 'veg', 'fish', 'shine', 'coconut', 'corn', 'paan', 'panipuri', 'cane'],
  },
  station: {
    walk: 2.7,
    still: 0.9,
    mix: 'station',
    lo: 3,
    sell: 0.3,
    wares: ['vada', 'news', 'shine', 'flowers', 'coconut', 'news', 'cane', 'panipuri'],
  },
  office: { walk: 1.7, still: 0.5, mix: 'office', lo: 4, sell: 0.14, wares: ['vada', 'news', 'shine', 'coconut', 'cane', 'paan'] },
  causeway: {
    walk: 2.8,
    still: 1.2,
    mix: 'causeway',
    lo: 3,
    sell: 0.24,
    wares: ['flowers', 'coconut', 'vada', 'news', 'corn', 'bhel', 'panipuri', 'paan', 'gola'],
  },
  promenade: {
    walk: 1.25,
    still: 0.45,
    mix: 'promenade',
    lo: 4,
    sell: 0.15,
    wares: ['corn', 'bhel', 'peanut', 'balloon', 'coconut', 'gola', 'panipuri'],
  },
  tourist: {
    walk: 1.7,
    still: 0.7,
    mix: 'tourist',
    lo: 4,
    sell: 0.16,
    wares: ['balloon', 'peanut', 'corn', 'bhel', 'coconut', 'gola', 'panipuri'],
  },
  market: {
    walk: 1.7,
    still: 0.8,
    mix: 'home',
    lo: 3,
    sell: 0.18,
    wares: ['veg', 'flowers', 'vada', 'coconut', 'news', 'panipuri', 'paan', 'cane'],
  },
  dock: { walk: 1.2, still: 0.5, mix: 'dock', lo: 3, sell: 0.05, wares: ['vada', 'coconut', 'cane'] },
  home: { walk: 0.95, still: 0.4, mix: 'home', lo: 4, sell: 0.07, wares: ['veg', 'flowers', 'vada', 'coconut', 'panipuri', 'gola'] },
  quiet: { walk: 0.6, still: 0.2, mix: 'home', lo: 4, sell: 0.02, wares: ['coconut'] },
};
let bldGrid = null;
function buildingNear(x, z) {
  if (!bldGrid) {
    bldGrid = new Grid(24);
    for (let i = 0; i < MAP.nb; i++) {
      const f = MAP.bd[i] / 2;
      bldGrid.addBox(
        MAP.bx[i] + Math.sin(MAP.bYaw[i]) * f,
        MAP.bz[i] + Math.cos(MAP.bYaw[i]) * f,
        MAP.bx[i] + Math.sin(MAP.bYaw[i]) * f,
        MAP.bz[i] + Math.cos(MAP.bYaw[i]) * f,
        i,
      );
    }
  }
  let b = 1e9,
    r = -1;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const l = bldGrid.at(x + i * 24, z + j * 24);
      if (l)
        for (const k of l) {
          const c = Math.cos(MAP.bYaw[k]),
            s = Math.sin(MAP.bYaw[k]),
            dx = x - MAP.bx[k],
            dz = z - MAP.bz[k],
            ex = Math.max(0, Math.abs(dx * c - dz * s) - MAP.bw[k] / 2),
            ez = Math.max(0, Math.abs(dx * s + dz * c) - MAP.bd[k] / 2),
            d = hyp(ex, ez);
          if (d < b) {
            b = d;
            r = k;
          }
        }
    }
  return b < 14 ? r : -1;
}
function piece(w, c) {
  let q = w.ch[c];
  if (q) return q;
  const x = w.c[c * 2],
    z = w.c[c * 2 + 1];
  ringAt(w.b, ((c + 0.5) * w.L) / w.nc, 3.5, _tp);
  const i = buildingNear(_tp.x, _tp.z),
    zn = i < 0 ? -1 : MAP.bzn[i],
    shop = i >= 0 && !!(MAP.bg[i] & 32),
    h = hash(w.b * 131 + c * 17),
    cg = LMK.churchgate;
  let k = w.prom
    ? 'promenade'
    : hyp(x - 1062, z + 516) < 150 || (cg && hyp(x - cg.x, z - cg.z) < 105)
      ? 'station'
      : hyp(x - 1009, z - 1438) < 185
        ? 'tourist'
        : zn === ZN.bazaar
          ? 'bazaar'
          : zn === ZN.colaba && shop
            ? 'causeway'
            : zn === ZN.church || zn === ZN.nariman || zn === ZN.fort || zn === ZN.ballard
              ? 'office'
              : zn === ZN.dock
                ? 'dock'
                : zn === ZN.malabar
                  ? 'quiet'
                  : zn < 0
                    ? 'quiet'
                    : shop
                      ? 'market'
                      : 'home';
  const f = PAVELIFE[k],
    n = w.n / w.nc,
    m0 = Math.floor(c * n);
  let free = 0,
    hi = WALK0;
  for (let j = 1; j < n; j += 2) {
    const v = freeBits(w, (m0 + j) % w.n) >> WALK0;
    free += nBits(v);
    let t = 31 - Math.clz32(v | 1) + WALK0;
    hi += t;
  }
  const cnt = Math.max(1, Math.floor(n / 2));
  free /= cnt;
  hi = clamp(Math.round((hi - WALK0) / cnt), WALK0, TRK - 1);
  q = w.ch[c] = {
    w,
    c,
    x,
    z,
    k,
    f,
    shop,
    free,
    hi,
    lo: f.lo,
    d: 0,
    n: 0,
    m: 0,
    on: 0,
    made: 0,
    gone: 0,
    sell: h < f.sell && free > 4.5 ? f.wares[Math.floor(hash(w.b * 7 + c * 3) * f.wares.length)] : null,
    wid: clamp(free / 6.5, free < 0.5 ? 0.1 : k === 'bazaar' ? 0.55 : 0.25, w.prom ? 1.5 : 1.15) * (k === 'bazaar' && !shop ? 0.75 : 1),
  };
  if (q.lo < WALK0) {
    const e = nearestEdge(x, z, 16, e => e.cls < 5);
    if (!e || e.e.cls < 2) q.lo = WALK0;
  }
  return q; /* only narrow streets let people spill on to the road */
}
const pieceAt = (w, t) => piece(w, Math.min(w.nc - 1, Math.floor((mod(t, w.L) / w.L) * w.nc)));

/* ---------- people of the crowd ---------- */
const CROWD = { list: [], x: 1e9, z: 1e9, tick: 0, np: 0, occ: [], goods: [], scenes: null, t: 0 },
  UMBS = hexes('14151a 14151a 1d2438 14151a 8a1f2a 2a5a4a 3a3f6a c89a2a');
/* who goes about with whom */
const PARTY = {};
for (const s of 'student:student,studentF,student,studentF studentF:studentF,student,studentF office:office,officeF,office officeF:officeF,office saree:uncle,saree,suit,man suit:suit,man,studentF modern:modern,student,modern aaji:ajoba,aaji ajoba:aaji,ajoba tourist:tourist burqa:kurta,burqa hijab:hijab,burqa,suit uncle:saree,uncle,uncle man:man,man,suit kurta:kurta,burqa sardar:suit,sardar walker:walker labour:labour builder:builder,builderF'.split(
  ' ',
)) {
  const [k, v] = s.split(':');
  PARTY[k] = v.split(',');
}
/* g = [ , role, number, card] from REGULAR.pick (14s_regulars.js): somebody who belongs to this place, always the same */
function regular(R, role, x, z, yaw, g) {
  if (!g) return person(R, role, x, CURB, z, yaw);
  const p = person(RNG(g[2]), g[1], x, CURB, z, yaw);
  p.ms = g[2];
  if (g[3]) {
    p.reg = g[3];
    g[3].p = p;
  }
  return p;
}
function person(R, role, x, y, z, yaw) {
  const p = newPerson(R, role, x, y, z, yaw),
    o = p.o;
  p.cr = 1;
  p.hp = 30;
  p.dl = 0;
  p.nth = 1;
  p.wsp = (o.pace ? R.r(o.pace[0], o.pace[1]) : R.r(0.95, 1.45)) * R.r(0.9, 1.12);
  p.cad = R.r(0.93, 1.08);
  p.wb = R() * 50;
  if (WX.rain > 0.3 && R.b(0.24)) coatOn(p, R);
  if (!o.coat && !o.hold && !o.ball && !o.prop && !o.run && R.b(0.66)) p.ub = R.p(UMBS);
  if (p.ub && WX.rain > 0.15) o.umb = p.ub;
  if (FEST.lit) festDress(p, R);
  return p;
}
/* umbrellas go up and down with the rain, not all at once */
const brolly = p => {
  if (p.o.coat && p.mind) p.mind.shedT = GAME.t + 9;
  /* whoever wears a raincoat needs no roof (14g_notice) */ if (!p.ub) {
    /* no umbrella: some have a raincoat in the bag and slip into it where nobody looks */ if (
      WX.rain > 0.3 ? !p.o.coat && p.id % 10 < 4 : p.o.coat && WX.rain < 0.05
    ) {
      const d = hyp(p.x - camera.position.x, p.z - camera.position.z);
      if (goneFrom(p.x, p.z, d)) {
        if (p.o.coat) coatOff(p);
        else coatOn(p, RNG(p.id));
      }
    }
    return;
  }
  const w = WX.rain > 0.1 + (p.id % 7) * 0.02;
  if (w !== !!p.o.umb) {
    p.o.umb = w ? p.ub : null;
    p.wear = null;
  }
};
/* stand on this block's pavement: find the track under the feet */
function enterPave(p, dir) {
  const w = (p.w = pave(p.b)),
    t = ringNearest(p.b, p.x, p.z);
  ringAt(p.b, t, 0, _tp);
  const ins = (p.x - _tp.x) * _tp.dz - (p.z - _tp.z) * _tp.dx,
    q = pieceAt(w, t),
    R = rng;
  p.dir = dir || p.dir || (R() < 0.5 ? 1 : -1);
  p.insn = clamp(ins, TR0, trk(TRK - 1));
  p.lo = q.lo;
  p.hi = Math.max(q.hi, WALK0 + 1);
  p.tk = clamp(Math.round((ins - TR0) / TRS), 0, TRK - 1);
  p.tk0 = wish(p, q);
  p.rt = t + p.dir * 1.0;
  p.jit = (rng() - 0.5) * 0.3;
  p.av = p.bad = 0;
  p.dl = 0;
  p.nth = 1;
  p.onWalk = true;
  p.edge = false;
}
/* keep to the left, as on the road; one in five does not */
const wish = (p, q) => {
  const n = q.hi - q.lo + 1,
    h = rng(),
    a = rng() < 0.8 ? (p.dir > 0 ? 0.5 + h * 0.5 : h * 0.5) : h;
  return clamp(q.lo + Math.floor(a * n), q.lo, q.hi);
};
const _wa = {};
/* a walker made by another file may know neither its block nor its lane: look for the pavement it stands on, or walk to the nearest */
function settleIn(p) {
  if (!(p.x === p.x && p.z === p.z)) {
    p.gone = 1;
    p.keep = false;
    p.x = p.z = 9e5;
    return false;
  }
  if (p.b >= 0 && p.b < medOff && p.fled !== 1 && p.w) return true;
  const b = blockAt(p.x, p.z);
  if (b >= 0 && b < medOff) {
    p.b = b;
    return true;
  }
  const [x, z] = sidewalkNear(p.x, p.z, 60),
    q = blockAt(x, z);
  if (q < 0 || q >= medOff) {
    p.gone = 1;
    return false;
  }
  p.cross = true;
  p.onWalk = false;
  p.cx = x;
  p.cz = z;
  p.cb = q;
  p.b = q;
  p.csp = p.csp || 1.5;
  return false;
}
function walkAI(p, dt) {
  if (p.tk === undefined && !settleIn(p)) return;
  p.wsp = p.wsp || 1.2;
  p.tm = p.tm || 6;
  p.nth = p.nth || 1;
  p.dl = (p.dl || 0) + dt;
  if (p.nth > 1 && (FN + p.id) % p.nth) return;
  dt = Math.min(p.dl, 0.25);
  p.dl = 0;
  const cx = camera.position.x - p.x,
    cz = camera.position.z - p.z,
    d2 = cx * cx + cz * cz,
    near = d2 < 2500;
  p.nth = d2 < 1600 ? 1 : d2 < 5000 ? 2 : 4;
  if (!p.w || p.w.b !== p.b || p.tk === undefined) enterPave(p);
  const w = p.w;
  brolly(p);
  p.st = 'walk';
  let l = p.lead,
    want = p.wsp;
  if (!p.cart && p.role !== 'sweeper') {
    const q = pieceAt(w, p.rt);
    p.lo = q.lo;
    p.hi = Math.max(q.hi, WALK0 + 1);
    if (p.tk0 > p.hi) p.tk0 = p.hi;
    if (p.tk0 < p.lo) p.tk0 = p.lo;
  }
  if (l && (l.gone || l.mode === 'flee' || l.st === 'down')) l = p.lead = null;
  if (l && (l.mode !== 'walk' || l.cross || l.b !== p.b)) {
    /* the others have stopped or are across the road: wait near them */ if (
      (l.b !== p.b && !l.cross) ||
      l.mode === 'stay' ||
      (p.lw = (p.lw || 0) + dt) > 7
    ) {
      p.lead = null;
      p.lw = 0;
      p.tm = 1 + rng() * 3;
      p.dir = rng() < 0.5 ? 1 : -1;
      p.tk = undefined;
    } else {
      p.sp = damp(p.sp, 0, 5, dt);
      p.yaw = dampA(p.yaw, Math.atan2(l.x - p.x, l.z - p.z), 3, dt);
      return;
    }
  }
  if (!l && !p.o.umb && !p.o.run && WX.rain > 0.2 && !p.cart) want *= 1.3;
  const fx = Math.sin(p.yaw),
    fz = Math.cos(p.yaw);
  /* the next three metres: change track before a tree, a stall or a knot of people */
  const i = metre(w, p.rt),
    s = p.dir > 0 ? 1 : w.n - 1,
    i1 = (i + s) % w.n,
    i2 = (i1 + s) % w.n,
    ed = p.lo < WALK0 || p.tk < WALK0;
  let bits = bitsAt(w, i, ed) & bitsAt(w, i1, ed) & bitsAt(w, i2, ed);
  if (!ed && !bits) bits = bitsAt(w, i, 1) & bitsAt(w, i1, 1) & bitsAt(w, i2, 1);
  if (l) {
    p.dir = l.dir;
    const k = clamp(Math.round((l.insn + p.side * 0.62 - TR0) / TRS), 0, TRK - 1),
      abreast = (bits >> k) & 1 && k >= p.lo;
    p.back = damp(p.back, abreast ? p.bk : p.bk + 0.85, 2, dt);
    p.tk = abreast ? k : l.tk;
    p.rt = l.rt - l.dir * p.back;
  } else if (!((bits >> p.tk) & 1)) {
    let b = -1,
      bs = 1e9;
    for (let k = 0; k <= p.hi; k++)
      if ((bits >> k) & 1) {
        const c = Math.abs(k - p.tk) + 0.3 * Math.abs(k - p.tk0) + (k < p.lo ? 3 + (p.lo - k) * 2 : 0);
        if (c < bs) {
          bs = c;
          b = k;
        }
      }
    if (b < 0) {
      want *= 0.35;
      if ((p.bad += dt) > 1.6) {
        p.dir *= -1;
        p.bad = 0;
        p.rt += p.dir * 2;
      }
    } else {
      p.tk = b;
      p.bad = 0;
      p.av = 0.5;
    }
  } else if (p.tk !== p.tk0 && p.av <= 0) {
    const k = p.tk + Math.sign(p.tk0 - p.tk);
    if ((bits >> k) & 1) p.tk = k;
    p.av = 0.4;
  }
  p.av -= dt;
  if (near) {
    /* give way to people, and to the player */ let hit = 1.9,
      hs = 0,
      hl = 0,
      hq = null;
    const cs = PG.cs,
      ax = p.x + fx * 0.8,
      az = p.z + fz * 0.8,
      look = (q, ex, ez, qs) => {
        const f = ex * fx + ez * fz,
          a = ex * fz - ez * fx;
        if (f > -0.15 && f < hit && Math.abs(a) < 0.5) {
          hit = f;
          hs = qs;
          hl = a;
          hq = q;
        }
        const e = ex * ex + ez * ez;
        if (e < 0.17 && e > 1e-6) {
          const r = Math.sqrt(e),
            u = ((0.41 - r) / r) * 0.5;
          p.x -= ex * u;
          p.z -= ez * u;
        }
      };
    for (let a = Math.floor((ax - 1.25) / cs); a <= Math.floor((ax + 1.25) / cs); a++)
      for (let b = Math.floor((az - 1.25) / cs); b <= Math.floor((az + 1.25) / cs); b++)
        for (let n = PG.H[pgk(a, b)]; n >= 0; n = PG.N[n]) {
          const q = PG.L[n];
          if (q === p || q === l || (q.lead && (q.lead === p || q.lead === l))) continue;
          look(q, q.x - p.x, q.z - p.z, q.sp * (Math.sin(q.yaw) * fx + Math.cos(q.yaw) * fz));
        }
    if (!PL.on && d2 < 900) look(PL, PL.x - p.x, PL.z - p.z, 0);
    if (p.pass > 0) {
      p.pass -= dt;
      want = Math.min(want, 0.75);
    } else if (hq && hs < want - 0.12) {
      if (p.av <= 0 && !l) {
        const o = hl > 0.05 ? -p.dir : hl < -0.05 ? p.dir : p.id & 1 ? p.dir : -p.dir;
        for (const u of [o, -o]) {
          const k = p.tk + u;
          if (k >= p.lo && k <= p.hi && (bits >> k) & 1) {
            p.tk = k;
            p.av = 1.1;
            break;
          }
        }
      }
      want = Math.min(want, Math.max(0, hs + (hit - 0.6) * 1.7));
      if (p.sp < 0.25 && want < 0.25) {
        if ((p.stall = (p.stall || 0) + dt) > 0.7 + (p.id % 5) * 0.22) {
          p.stall = 0;
          p.pass = 1.5;
          p.sq = (hl > 0 ? -1 : 1) * p.dir * 0.3;
        }
      } else p.stall = 0;
    }
    if (p.insn < 0.1 && !p.cart) {
      let g = false;
      vehiclesNear(p.x, p.z, 8, v => {
        if (g || hyp(v.vx, v.vz) < 1.4) return;
        const ex = p.x - v.x,
          ez = p.z - v.z,
          sy = Math.sin(v.yaw),
          cy = Math.cos(v.yaw),
          f = ex * sy + ez * cy,
          a = ex * cy - ez * sy;
        if (f > -v.S.hl && f < v.S.hl + 7 && Math.abs(a) < v.S.hw + 0.38) g = true;
      });
      if (g) {
        /* a car is coming: up on the kerb, or stand still */ let k = WALK0;
        while (k <= p.hi && !((bits >> k) & 1)) k++;
        if (k <= p.hi) {
          p.tk = k;
          p.av = 2.5;
        }
        want *= 0.5;
      }
    }
  }
  if (l) {
    want = Math.min(l.wsp * 1.6, Math.max(0, l.sp + ((l.rt - p.rt) * l.dir - p.back) * 0.8));
  }
  {
    const g = GU.uTime.value + (p.wb || 0),
      sway = p.cart ? 0 : l ? 0.05 * Math.sin(g * 0.7) : 0.13 * Math.sin(g * 0.31) + 0.09 * Math.sin(g * 0.83 + 2);
    p.insn += clamp(trk(p.tk) + (l ? 0 : p.jit) + sway + (p.pass > 0 ? p.sq : 0) - p.insn, -dt * 0.85, dt * 0.85);
  }
  ringAt(p.b, p.rt, p.insn, _wa);
  const ex = _wa.x - p.x,
    ez = _wa.z - p.z,
    e = hyp(ex, ez) || 1e-4;
  if (l) want = clamp(l.sp + (e - 1.0) * 1.3, 0, Math.max(l.sp, l.wsp) * 1.7);
  p.sp = damp(p.sp, want, 5, dt);
  const m = Math.min(p.sp * dt, e);
  if (e > 0.06) {
    p.yaw = dampA(p.yaw, Math.atan2(ex, ez), p.cart ? 2.4 : 7, dt);
    p.x += (ex / e) * m;
    p.z += (ez / e) * m;
  }
  if (!l) p.rt += p.dir * clamp(1.05 - e + m, 0, p.sp * dt * 1.7);
  if (near && ((FN + p.id) & 3) === 0) offWall(p, 0.2);
  p.edge = p.insn < 0.02;
  p.onWalk = !p.edge;
  p.y = damp(p.y, p.edge ? 0 : CURB, 12, dt);
  if (e > 9) {
    p.tk = undefined;
    return;
  }
  if (!l && (p.tm -= dt) < 0) decide(p);
}
/* what to do next: cross over, look at a shop, stop for a moment, turn back */
function decide(p) {
  const r = rng(),
    q = pieceAt(p.w, p.rt);
  p.tm = 8 + rng() * 20;
  if (p.cart || p.role === 'sweeper' || p.homing) return;
  p.tk0 = wish(p, q);
  if (r < 0.34) startCross(p);
  else if (r < (q.shop ? 0.6 : 0.38) && !p.o.run) toShop(p, q);
  else if (r < 0.66 && !p.o.run && !p.o.hold) {
    const g = [p];
    for (const o of PEDS) if (o.lead === p) g.push(o);
    if (g.length < 2) linger(p, 5 + rng() * 9);
  } else if (r < 0.7) {
    p.dir *= -1;
    p.rt += p.dir * 2;
  }
}
function linger(p, t) {
  p.mode = 'stay';
  p.st = 'idle';
  p.sp = 0;
  p.tm = t;
  p.ky = p.yaw + (rng() - 0.5) * 1.6;
  p.hx = p.x;
  p.hz = p.z;
  p.grp = null;
}
/* to the counter: the innermost track that is free, facing in */
function toShop(p, q) {
  const w = p.w,
    i = metre(w, p.rt + p.dir),
    v = bitsAt(w, i);
  let k = 31 - Math.clz32(v | 1);
  if (k < WALK0 + 1 || k < q.hi - 2) return;
  const t = p.rt + p.dir;
  ringAt(p.b, t, trk(k), _tp);
  if (crowded(_tp.x, _tp.z, 0.7)) return;
  const c = [p];
  for (const o of PEDS) if (o.lead === p) c.push(o);
  const life = 9 + rng() * 16,
    G = { n: c.length, who: 0, t: 3 };
  c.forEach((o, j) => {
    ringAt(p.b, t + (j ? j * 0.7 * (j & 1 ? 1 : -1) : 0), trk(k) - (j > 2 ? 0.6 : 0), _tq);
    if (blockedAt(_tq.x, _tq.z, 0.22)) {
      ringAt(p.b, t, trk(k) - 0.7 * j, _tq);
    }
    o.mode = 'stay';
    o.go = [_tq.x, _tq.z];
    o.hx = _tq.x;
    o.hz = _tq.z;
    o.ky = Math.atan2(_tq.dz, -_tq.dx) + (rng() - 0.5) * 0.5;
    o.tm = life;
    o.grp = c.length > 1 ? G : null;
    o.gi = j;
    o.lead = j ? p : null;
    if (!o.o.hold && !o.o.umb && rng() < 0.4) o.ho = o.o.k === 'f' ? 'fold' : 'back';
  });
}

/* ---------- standing about: talk goes round the circle, the head follows whoever speaks ---------- */
function stayAI(p, dt) {
  p.dl += dt;
  const px = PL.x - p.x,
    pz = PL.z - p.z,
    dp = px * px + pz * pz;
  if (!p.go && dp > 36 && (FN + p.id) % 5) return;
  dt = Math.min(p.dl, 0.25);
  p.dl = 0;
  brolly(p);
  if (p.go) {
    const ex = p.go[0] - p.x,
      ez = p.go[1] - p.z,
      e = hyp(ex, ez);
    if (e < 0.12) {
      p.go = null;
      p.sp = 0;
    } else {
      p.st = 'walk';
      p.sp = damp(p.sp, Math.min(p.wsp, 0.5 + e), 5, dt);
      p.yaw = dampA(p.yaw, Math.atan2(ex, ez), 7, dt);
      const m = Math.min(e, p.sp * dt);
      p.x += (ex / e) * m;
      p.z += (ez / e) * m;
      apart(p, 0.42);
      p.y = damp(p.y, CURB, 12, dt);
      if ((p.gt = (p.gt || 0) + dt) > 9) {
        p.go = null;
        p.gt = 0;
        p.hx = p.x;
        p.hz = p.z;
      }
      return;
    }
  }
  p.sp = 0;
  p.gt = 0;
  const G = p.grp;
  let yaw = p.ky;
  if (G) {
    G.t -= dt / G.n;
    if (G.t < 0) {
      G.t = 2.2 + rng() * 5;
      G.who = Math.floor(rng() * G.n);
    }
    if (p.act) p.st = p.act;
    else p.st = G.who === p.gi ? 'talk' : (p.id + G.who) % 3 ? 'listen' : 'idle';
  } else p.st = p.act || 'idle';
  if (!p.fix && !PL.on && dp < 0.3) {
    /* somebody squeezes past: half a step aside, then back */ const r = Math.sqrt(dp) || 0.01,
      u = (0.55 - r) / r;
    p.x -= px * u;
    p.z -= pz * u;
  } else if (p.hx !== undefined && (p.x !== p.hx || p.z !== p.hz)) {
    p.x = damp(p.x, p.hx, 2, dt);
    p.z = damp(p.z, p.hz, 2, dt);
    if (Math.abs(p.x - p.hx) + Math.abs(p.z - p.hz) < 0.01) {
      p.x = p.hx;
      p.z = p.hz;
    }
  }
  p.yaw = dampA(p.yaw, yaw, 4, dt);
  if (!p.fix && (p.tm -= dt) < 0) leave(p);
}
/* the group breaks up and walks on together */
function leave(p) {
  const L = p.grp ? PEDS.filter(q => q.grp === p.grp && q.mode === 'stay') : [p];
  const a = L.find(q => !q.lead) || L[0],
    dir = rng() < 0.5 ? 1 : -1;
  L.forEach((q, i) => {
    q.mode = 'walk';
    q.st = 'walk';
    q.ho = q.act = q.go = q.grp = null;
    q.piece = null;
    q.lead = null;
    q.tm = 6 + rng() * 18;
    if (blockAt(q.x, q.z) !== q.b) q.b = Math.max(0, blockAt(q.x, q.z));
    enterPave(q, dir);
    if (q !== a && i < 5) follow(q, a, i || 1);
  });
}
function follow(q, a, i) {
  q.lead = a;
  q.side = (i & 1 ? 1 : -1) * Math.ceil(i / 2);
  q.bk = i > 2 ? 0.9 : 0.06 * i;
  q.back = q.bk;
  q.dir = a.dir;
  q.tk0 = a.tk0;
}

/* ---------- crossing: collect at the kerb, wait for a gap, go together ---------- */
function startCross(p) {
  ringAt(p.b, p.rt, 0, _wa);
  const ox = -_wa.dz,
    oz = _wa.dx,
    x0 = _wa.x,
    z0 = _wa.z;
  let K = 0,
    nb = -1;
  for (let k = 3; k < 30; k += 0.8) {
    const b = blockAt(x0 + ox * k, z0 + oz * k);
    if (b >= 0 && b < medOff && b !== p.b) {
      if (MAP.btype[b] !== 1) {
        K = k;
        nb = b;
      }
      break;
    }
  }
  if (nb < 0) return;
  for (let k = 0.4; k < K + 0.8; k += 0.7)
    if (blockedAt(x0 + ox * k, z0 + oz * k, 0.3)) {
      p.tm = 1.2;
      return;
    }
  const L = [p],
    heads = new Set();
  for (const q of PEDS)
    if (q.lead) {
      heads.add(q.lead);
      if (q.lead === p) L.push(q);
    }
  around(p.x, p.z, 6, q => {
    if (
      L.length < 9 &&
      !heads.has(q) &&
      !L.includes(q) &&
      q.mode === 'walk' &&
      q.cr &&
      !q.lead &&
      !q.cross &&
      q.b === p.b &&
      !q.cart &&
      !q.o.run &&
      !q.homing &&
      q.role !== 'sweeper' &&
      q.tk !== undefined &&
      rng() < 0.5
    ) {
      L.push(q);
    }
  });
  const G = { go: 0, t: 0, n: L.length, x: x0, z: z0, ox, oz, K };
  let sl = 0;
  const tx = _wa.dx,
    tz = _wa.dz;
  L.forEach((q, i) => {
    let x = x0,
      z = z0,
      v = 0.32;
    for (let a = 0; a < 7; a++, sl++) {
      const u = (sl ? Math.ceil(sl / 2) * (sl & 1 ? 1 : -1) : 0) * 0.62;
      v = 0.3 + (sl > 4 ? 0.62 : 0) + rng() * 0.14;
      x = x0 + tx * u;
      z = z0 + tz * u;
      if (!blockedAt(x - ox * v, z - oz * v, 0.24) && !crowded(x - ox * v, z - oz * v, 0.4)) break;
    }
    sl++;
    q.mode = 'kerb';
    q.kg = G;
    q.kx = x - ox * v;
    q.kz = z - oz * v;
    q.cx = x + ox * (K + 1.1);
    q.cz = z + oz * (K + 1.1);
    q.cb = nb;
    q.csp = Math.max(1.35, q.wsp * 1.2);
    q.kt = 0;
  });
}
/* is anything about to drive through the gap? */
function gapOK(G) {
  const T = G.K / 1.6 + 0.6;
  let ok = true;
  const mx = G.x + (G.ox * G.K) / 2,
    mz = G.z + (G.oz * G.K) / 2;
  vehiclesNear(mx, mz, 34, v => {
    if (!ok) return;
    const dx = v.x - mx,
      dz = v.z - mz,
      along = dx * -G.oz + dz * G.ox,
      over = dx * G.ox + dz * G.oz,
      sp = hyp(v.vx, v.vz);
    if (Math.abs(over) > G.K / 2 + 1.5) return;
    if (sp < 0.8) return;
    /* standing: people go round it */ const va = v.vx * -G.oz + v.vz * G.ox;
    if (along * va < 0) {
      const t = (Math.abs(along) - v.S.hl) / Math.abs(va);
      if (t < (G.t > 11 ? 1.1 : G.t > 5 ? T * 0.45 : T * 0.8)) ok = false;
    } else if (Math.abs(along) < v.S.hl + 0.6) ok = false;
  });
  return ok;
}
function kerbAI(p, dt) {
  const G = p.kg;
  p.kt += dt;
  const ex = p.kx - p.x,
    ez = p.kz - p.z,
    e = hyp(ex, ez);
  if (e > 0.15 && p.kt < 8 && !(p.kt > 2 && e < 0.6)) {
    p.st = 'walk';
    p.sp = damp(p.sp, Math.min(p.wsp, 0.35 + e), 5, dt);
    p.yaw = dampA(p.yaw, Math.atan2(ex, ez), 7, dt);
    const m = Math.min(e, p.sp * dt);
    p.x += (ex / e) * m;
    p.z += (ez / e) * m;
  } else {
    p.st = 'idle';
    p.sp = 0;
    p.yaw = dampA(p.yaw, Math.atan2(G.ox, G.oz) + Math.sin(p.id) * 0.5 * (G.go ? 0 : 1), 4, dt);
  }
  apart(p);
  if (!G.go) {
    G.t += dt / G.n;
    if (G.t > 1.2 && (G.ck = (G.ck || 0) - dt) < 0) {
      G.ck = 0.3;
      if (gapOK(G)) G.go = 1;
      else if (G.t > 18) {
        p.mode = 'walk';
        p.kg = null;
        p.tm = 5;
        p.tk = undefined;
        return;
      }
    }
  } else if ((p.kt2 = (p.kt2 || 0) + dt) > (p.id % 5) * 0.12) {
    p.kt2 = 0;
    p.kg = null;
    p.mode = 'walk';
    p.cross = true;
    p.onWalk = false;
    p.edge = false;
  }
}
/* nor half in a wall after cutting a corner */
function offWall(p, r) {
  const S = SOLID,
    l = bGrid.at(p.x, p.z);
  if (l)
    for (const k of l) {
      const R = (S.r[k] || S.hw[k] + S.hd[k]) + r;
      if (p.y > S.h[k] - 0.12 || Math.abs(p.x - S.x[k]) > R || Math.abs(p.z - S.z[k]) > R) continue;
      if (circleSolid(p.x, p.z, r, k)) {
        p.x += _hit.x * _hit.d;
        p.z += _hit.z * _hit.d;
      }
    }
}
/* never inside one another */
function apart(p, r = 0.46) {
  around(p.x, p.z, r, (q, ex, ez, e) => {
    if (q === p || e < 1e-6 || q.st === 'sit') return;
    const d = Math.sqrt(e),
      u = ((r - d) / d) * 0.5;
    p.x -= ex * u;
    p.z -= ez * u;
  });
}
/* round a standing car rather than through it */
function pushVeh(p, r) {
  vehiclesNear(p.x, p.z, 5, v => {
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      dx = p.x - v.x,
      dz = p.z - v.z,
      lx = dx * c - dz * s,
      lz = dx * s + dz * c,
      a = v.S.hw + r - Math.abs(lx),
      b = v.S.hl + r - Math.abs(lz);
    if (a <= 0 || b <= 0) return;
    const u = a < b ? a * (Math.sign(lx) || 1) : 0,
      w = a < b ? 0 : b * (Math.sign(lz) || 1);
    p.x += u * c + w * s;
    p.z += -u * s + w * c;
  });
}
function crossAI(p, dt) {
  const dx = p.cx - p.x,
    dz = p.cz - p.z,
    d = hyp(dx, dz) || 1e-3,
    ux = dx / d,
    uz = dz / d;
  let want = p.csp || 1.8;
  p.st = 'walk';
  vehiclesNear(p.x + ux * 1.5, p.z + uz * 1.5, 11, v => {
    const sp = hyp(v.vx, v.vz);
    if (sp < 2.2) return;
    const vx = v.vx / sp,
      vz = v.vz / sp,
      ex = p.x - v.x,
      ez = p.z - v.z,
      f = ex * vx + ez * vz,
      a = ex * vz - ez * vx,
      side = ux * vz - uz * vx;
    if (f < v.S.hl * 0.4 || f > v.S.hl + sp * 1.1) return;
    if (Math.abs(a) > v.S.hw + 0.35 && Math.abs(a) < v.S.hw + 2.4 && a * side < 0) want = 0; /* about to step in front of it */
    else if (Math.abs(a) <= v.S.hw + 0.35) want = 3.0;
  });
  p.sp = damp(p.sp, want, 7, dt);
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 8, dt);
  p.x += ux * p.sp * dt;
  p.z += uz * p.sp * dt;
  apart(p, 0.46);
  pushVeh(p, 0.3);
  const k = blockAt(p.x, p.z);
  p.y = damp(p.y, k >= 0 ? (k >= medOff ? 0.32 : CURB) : 0, 14, dt);
  p.ct2 = (p.ct2 || 0) + dt;
  if (d < 0.5 || p.ct2 > 30) {
    p.ct2 = 0;
    p.cross = false;
    p.onWalk = true;
    if (k >= 0 && k < medOff) p.b = k;
    else p.b = p.cb;
    p.tk = undefined;
    if (!p.lead) {
      p.dir = rng() < 0.5 ? 1 : -1;
      p.tm = 10 + rng() * 20;
    }
  }
}

/* ---------- filling the pavement ---------- */
function party(q, R, x0) {
  const w = q.w,
    n = w.n / w.nc,
    i = Math.floor((q.c + R()) * n) % w.n,
    v = bitsAt(w, i, q.lo < WALK0);
  let dir = 1,
    k = -1;
  for (let a = 0; a < 7; a++) {
    const c = q.lo + Math.floor(R() * (q.hi - q.lo + 1));
    if ((v >> c) & 1) {
      k = c;
      break;
    }
  }
  if (k < 0) return 0;
  const t = ((i + 0.5) * w.L) / w.n;
  ringAt(w.b, t, trk(k), _tp);
  if (crowded(_tp.x, _tp.z, 0.55)) return 0;
  dir = tideDir(R, _tp.x, _tp.z, _tp.dx, _tp.dz);
  const X = _tp.x,
    Z = _tp.z,
    yaw = Math.atan2(_tp.dx * dir, _tp.dz * dir);
  const hr = hourNow(),
    am = hr > 5 && hr < 9.5,
    role =
      q.k === 'promenade' && !lateNow() && R.b(am ? 0.3 : 0.09) && WX.rain < 0.2
        ? R.p(['jogger', 'jogger', 'joggerF'])
        : drawMix(R, q.f.mix),
    P = PARTY[role],
    m = P && R.b(0.52) ? (R.b(0.68) ? 2 : R.b(0.7) ? 3 : 4) : 1;
  let a = null,
    c = 0;
  const L = [];
  for (let j = 0; j < m; j++) {
    const ins = trk(k) + (j ? (j & 1 ? 1 : -1) * Math.ceil(j / 2) * 0.62 : 0);
    let x = X,
      z = Z;
    if (j) {
      ringAt(w.b, t - dir * (j > 2 ? 0.9 : 0.06 * j), ins, _tp);
      x = _tp.x;
      z = _tp.z;
      if (blockedAt(x, z, 0.22) || crowded(x, z, 0.42)) {
        ringAt(w.b, t - dir * 0.85 * j, trk(k), _tp);
        x = _tp.x;
        z = _tp.z;
        if (blockedAt(x, z, 0.22)) continue;
      }
    }
    const p = person(R, j ? R.p(P) : role, x, k < WALK0 ? 0 : CURB, z, yaw);
    p.b = w.b;
    p.mode = 'walk';
    p.st = 'walk';
    p.tm = R.r(4, 26);
    p.dir = dir;
    enterPave(p, dir);
    p.sp = p.wsp;
    if (a) {
      follow(p, a, j);
    } else {
      a = p;
      p.tk0 = Math.max(p.tk0, q.lo);
    }
    addPed(p);
    L.push(p);
    c++;
  }
  for (const o of L) a.wsp = Math.min(a.wsp, o.wsp);
  return c;
}
/* a wall to lean on or look at: how far in it is at this metre, or -1 */
function wallAt(b, t, r) {
  for (let s = 1.2; s < 6; s += 0.1) {
    ringAt(b, t, s, _tq);
    if (distSolid(_tq.x, _tq.z, r)) return s - 0.1;
  }
  return -1;
}
const stand = (R, q, role, x, z, yaw, tm, own) => {
  const p = regular(
    R,
    role,
    x,
    z,
    yaw,
    typeof REGULAR === 'undefined' ? null : own ? REGULAR.pick(R, role, 'seller', q.x, q.z) : REGULAR.pick(R, role, null, x, z),
  );
  p.b = q.w.b;
  p.mode = 'stay';
  p.st = 'idle';
  p.ky = yaw;
  p.hx = x;
  p.hz = z;
  p.tm = tm;
  p.piece = q;
  p.onWalk = true;
  p.dir = 1;
  return addPed(p);
};
/* two to five in a circle, a pair at a shop, someone against a wall, someone on the phone */
function still(q, R) {
  const w = q.w,
    n = w.n / w.nc,
    i = Math.floor((q.c + R()) * n) % w.n,
    t = ((i + 0.5) * w.L) / w.n,
    v = bitsAt(w, i) & bitsAt(w, (i + 1) % w.n) & bitsAt(w, (i + w.n - 1) % w.n),
    life = R.r(18, 80),
    r = R(),
    S = [];
  const put = (x, z, yaw, role) => {
    if (blockedAt(x, z, 0.2) || crowded(x, z, 0.45)) return null;
    const p = stand(R, q, role || drawMix(R, q.f.mix), x, z, yaw, life);
    if (p.o.hold && !['bagR', 'bagL', 'bookL', 'cane'].includes(p.o.hold)) {
      p.o.g = p.o.g.filter(g => !g[4]);
      p.o.hold = null;
    }
    S.push(p);
    return p;
  };
  if (r < 0.46) {
    const c = 2 + (R.b(0.5) ? 1 : 0) + (R.b(0.25) ? 1 : 0) + (R.b(0.12) ? 1 : 0),
      need = c > 2 ? 3 : 2,
      ks = [];
    for (let k = WALK0; k + need - 1 <= q.hi; k++) if (((v >> k) & ((1 << need) - 1)) === (1 << need) - 1) ks.push(k);
    if (!ks.length || q.free < need + 1.5) return 0;
    const k = R.b(0.6) ? ks[ks.length - 1] : ks[0],
      rr = [0, 0, 0.46, 0.56, 0.66, 0.78][c],
      a0 = R() * TAU;
    ringAt(w.b, t, trk(k) + ((need - 1) * TRS) / 2, _tp);
    const cx = _tp.x,
      cz = _tp.z,
      G = { n: c, who: 0, t: R.r(1, 5) },
      role = drawMix(R, q.f.mix),
      P = PARTY[role] || [role];
    for (let j = 0; j < c; j++) {
      const a = a0 + (j / c) * TAU + R.r(-0.15, 0.15),
        p = put(cx + Math.sin(a) * rr, cz + Math.cos(a) * rr, a + PI, j ? R.p(P) : role);
      if (p) {
        p.grp = G;
        p.gi = j;
        if (j && R.b(0.2) && !p.o.hold) p.ho = p.o.k === 'f' ? 'fold' : R.p(['hips', 'fold', 'back']);
      }
    }
  } else if (r < 0.72 && q.shop) {
    const s = wallAt(w.b, t, 0.22);
    if (s < 1.6) return 0;
    const c = R.b(0.55) ? 2 : 1,
      G = { n: c, who: 0, t: 2 };
    for (let j = 0; j < c; j++) {
      ringAt(w.b, t + j * 0.62, s - R.r(0.3, 0.55), _tp);
      const p = put(_tp.x, _tp.z, Math.atan2(_tp.dz, -_tp.dx) + (j ? -1 : 1) * (c > 1 ? 0.4 : 0));
      if (p) {
        p.grp = c > 1 ? G : null;
        p.gi = j;
        if (!p.o.hold && R.b(0.4)) p.ho = p.o.k === 'f' ? 'fold' : 'back';
      }
    }
  } else if (r < 0.84) {
    const s = wallAt(w.b, t, 0.17);
    if (s < 1.2) return 0;
    ringAt(w.b, t, s, _tp);
    const p = put(_tp.x, _tp.z, Math.atan2(-_tp.dz, _tp.dx), R.p(['man', 'labour', 'student', 'man', 'kurta', 'uncle']));
    if (p) {
      if (R.b(0.4)) {
        p.o.phone = 1;
        p.var = 1 + (p.var % 2);
      } else p.ho = 'lean';
    }
  } else {
    let k = q.hi;
    while (k > WALK0 && !((v >> k) & 1)) k--;
    if (!((v >> k) & 1)) return 0;
    ringAt(w.b, t, trk(k), _tp);
    const p = put(_tp.x, _tp.z, R() * TAU);
    if (p && !p.o.hold) p.o.phone = 1;
  }
  return S.length;
}
/* sellers: who, what is laid out, the pose, customers standing in front (how many, how far) */
const WARES = {
  flowers: { role: 'flowers', g: 'flowbed', cu: [0, 2], z: 1.45 },
  shine: { role: 'shine', g: 'shoebox', cu: [0, 1], z: 1.0 },
  news: { role: 'news', g: 'newsbed', cu: [0, 2], z: 1.62 },
  veg: { role: 'vegseller', g: 'vegbed', cu: [0, 3], z: 1.62 },
  fish: { role: 'fishseller', g: 'fishbed', cu: [0, 2], z: 1.4 },
  corn: { role: 'corn', g: 'cornfire', st: 'squat', cu: [0, 2], z: 1.15 },
  bhel: { role: 'bhel', g: 'bhelstand', cu: [0, 3], z: 1.45 },
  vada: { role: 'vadapav', g: 'vadastall', cu: [1, 4], z: 1.55, big: 1, eat: 0.75, food: 'vadap' },
  coconut: { role: 'coconut', g: 'cococart', cu: [0, 3], z: 1.75, big: 1 },
  panipuri: { role: 'panipuri', g: 'panistall', cu: [2, 4], z: 1.34, eat: 0.8, roof: 1 },
  paan: { role: 'paan', g: 'paanstall', cu: [0, 2], z: 1.32, roof: 1 },
  gola: { role: 'gola', g: 'golacart', cu: [1, 3], z: 1.42, big: 1, eat: 0.7, food: 'golaI', roof: 1 },
  cane: { role: 'cane', g: 'canestall', cu: [1, 3], z: 1.34, big: 1, glass: 0.6, food: 'juice', roof: 1 },
  peanut: { role: 'peanut', cu: [0, 1], z: 0.95 },
  balloon: { role: 'balloon', cu: [0, 1], z: 1.0 },
};
function seller(q, R) {
  /* the street plan (11d) has stalls of its own: not two of one trade side by side */ const twin =
    typeof RASTA !== 'undefined' && RASTA.near && { panipuri: 'pani', paan: 'paan', cane: 'juice' }[q.sell];
  if (twin && RASTA.near(twin, q.x, q.z, 55)) {
    q.sell = null;
    return 0;
  }
  const S = WARES[q.sell],
    w = q.w,
    n = w.n / w.nc,
    big = !!S.big,
    dep = S.g ? (big ? 4 : 3) : 1;
  for (let a = 0; a < 5; a++) {
    const i = Math.floor((q.c + 0.2 + 0.6 * hash(w.b * 3 + q.c * 11 + a * 5)) * n) % w.n,
      t = ((i + 0.5) * w.L) / w.n,
      v = freeBits(w, i) & freeBits(w, (i + 1) % w.n) & freeBits(w, (i + w.n - 1) % w.n),
      need = (1 << (dep + 1)) - 1;
    let k = WALK0,
      inw = 1;
    if (!q.shop && !w.prom && hash(w.b * 23 + q.c * 7 + 1) < 0.5) {
      /* back to the wall; the same side every day */ inw = -1;
      k = q.hi - dep;
    } else if (w.prom) k = clamp(WALK0 + 1 + Math.floor(hash(q.c * 5) * 3), WALK0, q.hi - dep);
    if (k < WALK0 || ((v >> k) & need) !== need) continue;
    ringAt(w.b, t, inw > 0 ? trk(k) : trk(k + dep) + 0.05, _tp);
    const yaw = inw > 0 ? Math.atan2(_tp.dz, -_tp.dx) : Math.atan2(-_tp.dz, _tp.dx),
      x = _tp.x,
      z = _tp.z,
      s = Math.sin(yaw),
      c = Math.cos(yaw),
      L = 1e9;
    if (crowded(x, z, 0.8)) continue;
    const p = stand(R, q, S.role, x, z, yaw, L, 1);
    p.fix = 1;
    p.act = S.st || null;
    p.ub = null;
    p.o.umb = null;
    if (S.g) {
      p.goods = {
        P: S.g,
        x,
        z,
        yaw,
        y: CURB,
        big:
          S.roof || ((S.g === 'flowbed' || S.g === 'vegbed' || S.g === 'newsbed') && hash(q.c + w.b) < 0.45)
            ? [packC(R.p(TEE)), packC(R.p(DHOTI))]
            : null,
        w,
        i,
        m: (inw > 0 ? need : need) << k,
      };
      p.goods.man = p;
      p.goods.kit = { g: (p.o.g || []).slice(), hold: p.o.hold, act: p.act, ho: p.ho };
      CROWD.goods.push(p.goods);
      w.o[i] |= p.goods.m;
    }
    const m = Math.round(lerp(S.cu[0], S.cu[1], R()));
    let cc = 1;
    for (let j = 0; j < m; j++) {
      const u = (j - (m - 1) / 2) * 0.62 + R.r(-0.08, 0.08),
        zz = S.z + R.r(0, 0.25),
        X = x + c * u + s * zz,
        Z = z - s * u + c * zz;
      if (blockedAt(X, Z, 0.22) || crowded(X, Z, 0.45) || blockAt(X, Z) !== w.b) continue;
      const o = stand(R, q, drawMix(R, q.f.mix), X, Z, yaw + PI + u * 0.25, R.r(10, 45));
      if (o.o.hold) {
        o.o.g = o.o.g.filter(g => !g[4]);
        o.o.hold = null;
      }
      if (S.eat && R.b(S.eat)) {
        o.o.g.push([S.food || 'dona', null, null, 0, true]);
        o.ho = S.food ? 'eatV' : 'eatP';
        o.o.bag = o.o.k === 'f' ? o.o.bag : null;
        o.o.phone = 0;
      } else if (S.glass && R.b(S.glass)) {
        o.o.g.push([S.food || 'glass', null, null, 0, true]);
        o.ho = 'glass';
      } else if (R.b(0.3)) o.act = 'talk';
      cc++;
    }
    return cc;
  }
  q.sell = null;
  return 0;
}

/* ---------- places with their own cast: bus stops, tea stalls, benches, junctions ---------- */
const local = (s, x, z) => [s.x + Math.cos(s.yaw) * x + Math.sin(s.yaw) * z, s.z - Math.sin(s.yaw) * x + Math.cos(s.yaw) * z];
const castIn = (R, s, role, x, z, yaw, o) => {
  const [X, Z] = local(s, x, z);
  if ((!(o && o.sit) && distSolid(X, Z, 0.15)) || crowded(X, Z, 0.4) || PEDS.some(q => q.sc === s && hyp(q.x - X, q.z - Z) < 0.42))
    return null;
  const p = regular(R, role, X, Z, s.yaw + yaw, typeof REGULAR === 'undefined' ? null : REGULAR.pick(R, role, s, X, Z));
  p.b = Math.max(0, blockAt(X, Z));
  p.mode = 'stay';
  p.st = 'idle';
  p.ky = p.yaw;
  p.hx = X;
  p.hz = Z;
  p.tm = 1e9;
  p.fix = 1;
  p.sc = s;
  p.onWalk = true;
  p.dir = 1;
  if (o && o.sit) {
    p.y = CURB + o.sit - 0.46;
    p.st = p.act = 'sit';
    p.sh = o.sh;
  }
  return addPed(p);
};
const bare = p => {
  if (p && p.o.hold) {
    p.o.g = p.o.g.filter(g => !g[4]);
    p.o.hold = null;
  }
  return p;
};
const SCENE = {
  /* a loose line along the kerb, three on the bench */
  bus(s, R, f) {
    const mix = 'station',
      n = Math.round(R.r(5, 11) * f);
    let c = 0;
    for (const x of [-1.1, -0.2, 0.8])
      if (R.b(0.75 * f)) {
        const p = bare(castIn(R, s, drawMix(R, mix), x, -0.3, 0, { sit: 0.52, sh: R.b(0.35) ? 'textS' : '' }));
        if (p) {
          p.ub = null;
          p.o.umb = null;
          p.o.phone = p.sh ? 1 : 0;
          c++;
        }
      }
    for (let i = 0; i < n; i++) {
      const p = castIn(
        R,
        s,
        drawMix(R, mix),
        1.9 - i * 0.56 + R.r(-0.08, 0.08),
        0.62 + (i > 7 ? 0.6 : 0) + R.r(-0.1, 0.1),
        R.b(0.7) ? PI / 2 + R.r(-0.3, 0.3) : R.r(-0.5, 0.5),
      );
      if (p) {
        c++;
        if (!p.o.hold && R.b(0.35)) p.o.phone = 1;
      }
    }
    return c;
  },
  /* cutting chai: the seller at the end of his counter, men with glasses around it */
  tapri(s, R, f) {
    let c = 0;
    const k = castIn(R, s, 'chaiwala', 1.42, 0.12, -PI / 2 + 0.25);
    if (k) {
      k.o.g = k.o.g.filter(g => !g[4]);
      k.o.hold = 'serve';
      k.ub = null;
      c++;
    }
    const n = Math.round(R.r(4, 8) * f),
      G = { n: 3, who: 0, t: 2 };
    for (let i = 0; i < n; i++) {
      const a = -1.0 + (i * 2.0) / Math.max(1, n - 1),
        r = R.r(1.55, 2.3),
        p = bare(
          castIn(
            R,
            s,
            R.p(['man', 'labour', 'uncle', 'office', 'man', 'kurta', 'rider', 'student', 'builder']),
            Math.sin(a) * r * 1.15 - 0.2,
            1.0 + Math.cos(a) * r * 0.75,
            a + PI + R.r(-0.4, 0.4),
          ),
        );
      if (!p) continue;
      p.o.g.push(['glass', null, null, 0, true]);
      p.ho = 'glass';
      p.grp = G;
      p.gi = i % 3;
      p.ub = null;
      p.o.umb = null;
      c++;
    }
    for (const x of [-0.75, -0.15])
      if (R.b(0.55 * f)) {
        const p = bare(castIn(R, s, R.p(['man', 'uncle', 'labour']), x, 1.18, 0, { sit: 0.43, sh: 'sipS' }));
        if (p) {
          p.o.g.push(['glass', null, null, 0, true]);
          p.ub = null;
          p.o.umb = null;
          c++;
        }
      }
    return c;
  },
  bench(s, R, f) {
    if (!R.b(0.75 * f)) return 1;
    const two = R.b(0.6),
      A = R.p([
        ['aaji', 'ajoba'],
        ['ajoba', 'aaji'],
        ['modern', 'student'],
        ['uncle', 'uncle'],
        ['saree', 'suit'],
      ]);
    let c = 0;
    for (const [i, x] of two
      ? [
          [0, -0.34],
          [1, 0.36],
        ]
      : [[0, 0.1]]) {
      const p = bare(
        castIn(R, s, A[i], x, 0.06, 0, { sit: 0.5, sh: two ? R.p(i ? ['chatR', 'hearR'] : ['chatL', 'hearL']) : R.b(0.4) ? 'textS' : '' }),
      );
      if (p) {
        p.ub = null;
        p.o.umb = null;
        p.o.phone = p.sh === 'textS' ? 1 : 0;
        c++;
      }
    }
    return c;
  },
  /* hand signals at a big junction */
  cop(s, R) {
    const p = castIn(R, s, 'traffic', 0, 0, 0);
    if (!p) return 0;
    p.ho = 'signal';
    p.ub = null;
    return 1;
  },
};
function buildScenes() {
  const L = (CROWD.scenes = []),
    P = MAP.props;
  for (let i = 0; i < P.n; i++) {
    const k = P.t[i] === 6 ? 'bus' : P.t[i] === 9 ? 'bench' : null;
    if (k) L.push({ k, x: P.x[i], z: P.z[i], yaw: P.yaw[i], n: 0, made: 0 });
  }
  for (const t of TAPRIS) L.push({ k: 'tapri', x: t.x, z: t.z, yaw: t.yaw, n: 0, made: 0 });
  /* the policeman stands on the corner nearest the middle of the junction, facing it */ const C = new Array(MAP.nx.length).fill(0);
  MAP.edges.forEach(e => {
    if (e.cls < 3) {
      C[e.a] += 3 - e.cls;
      C[e.b] += 3 - e.cls;
    }
  });
  for (let i = 0; i < C.length; i++) {
    if (DEG[i] < 3 || C[i] < 6) continue;
    const x = MAP.nx[i],
      z = MAP.nz[i];
    if (L.some(s => s.k === 'cop' && hyp(s.x - x, s.z - z) < 70)) continue;
    let f = null;
    for (let r = 5; r < 20 && !f; r += 0.5)
      for (let a = 0; a < 24; a++) {
        const X = x + Math.sin((a / 24) * TAU) * r,
          Z = z + Math.cos((a / 24) * TAU) * r,
          b = blockAt(X, Z);
        if (b >= 0 && b < medOff && MAP.btype[b] !== 1 && !distSolid(X, Z, 0.4)) {
          f = [X, Z, (a / 24) * TAU + PI];
          break;
        }
      }
    if (f) L.push({ k: 'cop', x: f[0], z: f[1], yaw: f[2], n: 0, made: 0 });
  }
}
const goneFrom = (x, z, d) => {
  const dx = x - camera.position.x,
    dz = z - camera.position.z;
  return d > 74 || (d > 13 && (dx * camF.x + dz * camF.z) / (d || 1) < 0.3);
}; /* far away, or outside the picture */

/* ---------- once every quarter second: keep every piece of pavement near the player as full as it should be ---------- */
function crowd(px, pz, first) {
  const C = CROWD,
    lv = Q.level,
    cap = Math.round(LIMITS.ped[lv] * tune.crowd),
    R = RNG(rng() * 1e9),
    rain = WX.rain;
  if (!C.scenes) buildScenes();
  C.tick++;
  gridPeople();
  if (first || hyp(px - C.x, pz - C.z) > 5) {
    /* what a jump (a train, a taxi ride, a respawn) leaves behind is free again */ for (const q of C.list)
      if (q.made && hyp(q.x - px, q.z - pz) > 104) q.made = 0;
    C.x = px;
    C.z = pz;
    C.list.length = 0;
    const seen = new Set(),
      cs = blockGrid.cs,
      RR = 114;
    for (let i = Math.floor((px - RR) / cs); i <= Math.floor((px + RR) / cs); i++)
      for (let j = Math.floor((pz - RR) / cs); j <= Math.floor((pz + RR) / cs); j++) {
        const l = blockGrid.cell(i, j);
        if (l) for (const b of l) if (b < medOff && MAP.btype[b] !== 1) seen.add(b);
      }
    for (const b of seen) {
      const w = pave(b);
      for (let c = 0; c < w.nc; c++) {
        const d = hyp(w.c[c * 2] - px, w.c[c * 2 + 1] - pz);
        if (d < RR) {
          const q = piece(w, c);
          q.d = d;
          C.list.push(q);
        }
      }
    }
    C.list.sort((a, b) => a.d - b.d);
    /* and on arrival only a stall with its seller counts as set up */ if (first) {
      const on = new Set(PEDS.filter(p => !p.gone)),
        has = new Set();
      for (const p of on) if (p.fix && p.piece) has.add(p.piece);
      for (const q of C.list) if (q.made && !has.has(q)) q.made = 0;
      for (let i = C.goods.length - 1; i >= 0; i--) if (!on.has(C.goods[i].man)) C.goods.splice(i, 1);
    }
  }
  for (const q of C.list) {
    q.n = q.m = 0;
    q.on = C.tick;
  }
  let np = 0;
  for (const s of C.scenes) s.n = 0;
  for (const p of PEDS) {
    if (!p.cr) continue;
    np++;
    if (p.sc) p.sc.n++;
    else if (p.piece) p.piece.m++;
    else if (p.w && p.mode !== 'flee' && !p.hot) {
      const q = pieceAt(p.w, p.rt || 0);
      q.n++;
    }
  }
  C.np = np;
  /* marks where people stand still, so that walkers plan round them */ for (const [w, i] of C.occ) w.o[i] = 0;
  C.occ.length = 0;
  for (const g of C.goods)
    for (let e = -1; e < 2; e++) {
      const i = (g.i + e + g.w.n) % g.w.n;
      g.w.o[i] |= g.m;
      C.occ.push([g.w, i]);
    }
  /* nobody steps on a rangoli */ for (const g of festMarks(px, pz))
    for (let e = -1; e < 2; e++) {
      const i = (g.i + e + g.w.n) % g.w.n;
      g.w.o[i] |= g.m;
      C.occ.push([g.w, i]);
    }
  for (const p of PEDS)
    if (p.mode === 'stay' && !p.go && p.piece) {
      const w = p.piece.w;
      if (p.occ === undefined || p.ox !== p.hx) {
        p.ox = p.hx;
        const t = ringNearest(w.b, p.hx, p.hz);
        ringAt(w.b, t, 0, _tp);
        const a = ((p.hx - _tp.x) * _tp.dz - (p.hz - _tp.z) * _tp.dx - TR0) / TRS;
        p.oi = metre(w, t);
        p.occ = (1 << clamp(Math.floor(a), 0, 30)) | (1 << clamp(Math.ceil(a), 0, 30));
      }
      w.o[p.oi] |= p.occ;
      C.occ.push([w, p.oi]);
    }
  const SH = {};
  for (const k in PAVELIFE) SH[k] = share(k);
  const open = hourNow() > 7 && hourNow() < 22.8,
    full = [0.4, 0.7, 1, 1.45][lv] * (CONFIG.crowd_density ? tune.crowd_density : 1);
  let A = 0,
    B = 0;
  for (const q of C.list) {
    const t = SH[q.k] * festCrowd(q.x, q.z),
      far = q.d < 46 ? 1 : lerp(1, 0.36, sat((q.d - 46) / 60));
    q.wW = full * q.f.walk * 0.8 * t * q.wid * (1 - 0.45 * rain) * far;
    q.wS = full * q.f.still * 0.8 * t * q.wid * (1 - 0.3 * rain) * far;
    if (q.d < 40) A += q.wW + q.wS;
    else B += q.wW + q.wS;
  }
  const over = cap * 0.97,
    kB = A + B > over ? Math.max(0.22, (over - A) / Math.max(1, B)) : 1,
    kA = A + B * kB > over ? Math.max(0.3, (over - B * kB) / Math.max(1, A)) : 1;
  C.k = [kA, kB];
  let WT = 0,
    NT = 0,
    WS = 0,
    NS = 0;
  for (const q of C.list) {
    const k = q.d < 40 ? kA : kB,
      h = hash(q.w.b * 41 + q.c * 23 + 7),
      g = hash(q.w.b * 19 + q.c * 37 + 3);
    WT += q.wW * k;
    WS += q.wS * k;
    NT += q.n;
    NS += q.m;
    q.tW = Math.floor(q.wW * k + h);
    q.tS = Math.floor(q.wS * k + g);
  }
  C.want = [WT, NT, WS, NS];
  let left = first ? 1e9 : 14;
  const busy = Math.max(0.12, SH.station);
  for (const s of C.scenes) {
    const d = hyp(s.x - px, s.z - pz);
    if (d > 122) {
      if (!s.n) s.made = 0;
      continue;
    }
    if (first && !s.n) s.made = 0;
    if (d < 112 && !s.made && (first || s.now || goneFrom(s.x, s.z, d)) && np < cap * 1.1) {
      s.made = 1;
      s.now = 0;
      if (s.k === 'cop' && !open) continue;
      const c = SCENE[s.k](s, R, busy * (1 - 0.3 * rain) * Math.min(1, 0.4 + lv * 0.3));
      s.full = c;
      np += c;
      left -= c;
    } /* a queue that has been scattered forms again when nobody looks */ else if (
      s.made &&
      s.full > 3 &&
      s.n < s.full * 0.5 &&
      C.tick % 24 === 0 &&
      goneFrom(s.x, s.z, d)
    )
      s.made = 0;
  }
  for (let pass = 0; pass < (first ? 4 : 1); pass++)
    for (const q of C.list) {
      if (left <= 0 || np >= cap) break;
      if (!first && !goneFrom(q.x, q.z, q.d)) continue;
      if (
        q.sell &&
        !q.made &&
        q.d < 100 &&
        open &&
        (!lateNow() || hash(q.c * 3 + q.w.b) < 0.5) &&
        !(rain > 0.5 && WARES[q.sell].g !== 'vadastall')
      ) {
        q.made = 1;
        const c = seller(q, R);
        np += c;
        left -= c;
      }
      if (NT < WT && q.n < q.tW) {
        const c = party(q, R);
        q.n += c;
        NT += c;
        np += c;
        left -= c;
      }
      if (NS < WS && q.m < q.tS) {
        const c = still(q, R);
        q.m += c;
        NS += c;
        np += c;
        left -= c;
      }
    }
  /* carts, sweepers: over and above the crowd, which has filled a busy street to the limit by now */ if ((!first && R.b(0.25)) || first)
    for (const q of C.list) {
      if (np >= cap + 9 || !(first || goneFrom(q.x, q.z, q.d)) || q.d < 14) continue;
      const cart = (q.k === 'bazaar' || q.k === 'dock' || q.k === 'market') && q.lo < WALK0,
        h = hash(q.w.b * 17 + q.c * 29 + 5);
      if (cart && h < 0.05 && !PEDS.some(p => p.cart && hyp(p.x - q.x, p.z - q.z) < 70)) {
        np += onEdge(q, R, 'hathgadi', 1, 1);
        if (!first) break;
      } else if (h > 0.985 && !PEDS.some(p => p.role === 'sweeper' && hyp(p.x - q.x, p.z - q.z) < 60)) {
        np += onEdge(q, R, 'sweeper', 3, 0);
        if (!first) break;
      }
    }
  /* room for the streets ahead: let go of those far behind; and when the hour turns, of those who have gone home */ const spare =
    NT + NS > (WT + WS) * 1.2 + 6;
  if (!first && (np > cap * 0.96 || spare)) {
    let n = np > cap * 0.96 ? 8 : 3;
    for (let i = PEDS.length - 1; i >= 0 && n > 0; i--) {
      const p = PEDS[i];
      if (!p.cr || p.keep || (p.fix && open) || p.hold || p.cross) continue;
      const d = hyp(p.x - px, p.z - pz);
      if (d > (spare ? 16 : 62) && goneFrom(p.x, p.z, d) && d < 1e4) {
        p.gone = 1;
        n--;
      }
    }
  }
  for (let i = C.goods.length - 1; i >= 0; i--) {
    const g = C.goods[i];
    if (hyp(g.x - px, g.z - pz) > 130) {
      C.goods.splice(i, 1);
    }
  }
  for (const q of C.list) if (q.made && q.d > 104 && !q.m) q.made = 0;
}
/* along the kerb on the road side: the handcart man, the sweeper */
function onEdge(q, R, role, k, cart) {
  const w = q.w,
    n = w.n / w.nc,
    i = Math.floor((q.c + 0.5) * n) % w.n;
  for (let j = -3; j < 4; j++) if (!((bitsAt(w, (i + j + w.n) % w.n, 1) >> k) & 1)) return 0;
  const dir = 1,
    t = ((i + 0.5) * w.L) / w.n;
  ringAt(w.b, t, trk(k), _tp);
  if (crowded(_tp.x, _tp.z, 1.2)) return 0;
  const p = person(R, role, _tp.x, 0, _tp.z, Math.atan2(_tp.dx * dir, _tp.dz * dir));
  p.b = w.b;
  p.mode = 'walk';
  p.st = 'walk';
  p.tm = 30;
  p.dir = dir;
  enterPave(p, dir);
  p.tk0 = p.tk = k;
  p.insn = trk(k);
  p.lo = Math.max(0, k - 1);
  p.hi = k + 1;
  p.jit = 0;
  p.cart = cart;
  if (cart) p.wsp = 0.78;
  addPed(p);
  return 1;
}

/* ---------- wares and carts, drawn with the people ---------- */
function drawGoods() {
  if (!HUM.ready) return;
  const cam = camera.position,
    P = HUM.parts,
    vis = (x, z) => {
      const dx = x - cam.x,
        dz = z - cam.z,
        d = hyp(dx, dz);
      return d < 9 || (d < 112 && Math.abs(dx * camF.z - dz * camF.x) < (dx * camF.x + dz * camF.z) * HUM.fx + 3);
    };
  for (const g of CROWD.goods) {
    if (!vis(g.x, g.z)) continue;
    const s = Math.sin(g.yaw / 2),
      c = Math.cos(g.yaw / 2);
    thingAt(P[g.P], g.x, g.y, g.z, 0, s, 0, c);
    if (g.big)
      thingAt(
        P.bigumb,
        g.x - Math.sin(g.yaw) * 0.55 + Math.cos(g.yaw) * 0.5,
        g.y,
        g.z - Math.cos(g.yaw) * 0.55 - Math.sin(g.yaw) * 0.5,
        0,
        s,
        0,
        c,
        1,
        g.big[0],
        g.big[1],
      );
  }
  for (const p of PEDS)
    if (p.cart && p.mode !== 'flee' && vis(p.x, p.z)) {
      const y = p.yaw,
        s = Math.sin(y / 2),
        c = Math.cos(y / 2),
        a = (p.roll_ = (p.roll_ || 0) + (p.sp * FDT) / 0.47) / 2,
        sa = Math.sin(a),
        ca = Math.cos(a);
      thingAt(P.handcart, p.x, p.y, p.z, 0, s, 0, c);
      for (const u of [-0.64, 0.64])
        thingAt(
          P.cwheel,
          p.x + Math.cos(y) * u - Math.sin(y) * 1.91,
          p.y + 0.47,
          p.z - Math.sin(y) * u - Math.cos(y) * 1.91,
          c * sa,
          s * ca,
          -s * sa,
          c * ca,
        );
    }
}
/* somebody runs for it: whatever they were part of goes on without them; a cart or a stall stays where it is */
function dropOut(p) {
  p.fled = 1;
  if (p.cart) {
    const y = p.yaw,
      G = CROWD.goods,
      w = p.w || pave(p.b),
      g = (P, u, v, h) =>
        G.push({ P, x: p.x + Math.cos(y) * u + Math.sin(y) * v, z: p.z - Math.sin(y) * u + Math.cos(y) * v, y: h, yaw: y, w, i: 0, m: 0 });
    g('handcart', 0, 0, p.y);
    g('cwheel', -0.64, -1.91, p.y + 0.47);
    g('cwheel', 0.64, -1.91, p.y + 0.47);
    p.cart = 0;
  }
  p.piece = p.sc = p.lead = p.kg = p.grp = p.act = p.ho = p.go = null;
  p.fix = 0;
  p.cross = false;
  p.tk = undefined;
  if (p.o.hold === 'lean') p.o.hold = null;
}
