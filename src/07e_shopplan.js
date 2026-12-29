/* ============================================================
   07e  THE CITY'S SHOPS, PLANNED: every bay of every shop wall gets a trade, a name and a state before the walls are built.
        Shops are dealt out along each side of each block in walking order, so that no trade comes twice within eight doors,
        except in the lanes that are known for one thing
   ============================================================ */
const PLAN = { n: 0, start: new Map(), t: null, nm: null, fl: null, cur: null, b: null, enc: false, open: null, openT: null };
const PSHUT = 1,
  PJOIN = 2,
  PWIDE = 4; /* shutter down for good · second half of a double shop · first half of one */
/* lanes known for something: x, z, radius, share of the shops there, trades (a word twice = twice as many) */
const MARKETS = [
  [700, -1720, 85, 0.6, 'jewel'],
  [880, -1650, 95, 0.55, 'saree cloth cloth'],
  [850, -1480, 80, 0.5, 'electric electric tv'],
  [1010, -1560, 80, 0.5, 'stationery toys gift'],
  [1130, -1700, 90, 0.52, 'hardware hardware auto'],
  [1380, -1980, 130, 0.48, 'masala dryfruit kirana'],
  [1010, -1330, 90, 0.45, 'fruit dryfruit flowers bags'],
  [500, -1860, 95, 0.48, 'utensils bangles flowers'],
  [540, -1560, 80, 0.4, 'cloth garments saree'],
  [420, -1010, 85, 0.42, 'sports sports photo music'],
  [240, -1160, 110, 0.42, 'medical attar optical dental'],
  [-180, -1820, 130, 0.32, 'malvani sweets books saree'],
  [100, -2380, 90, 0.38, 'auto press music'],
  [900, -2110, 130, 0.38, 'shoes sweets attar bags'],
  [760, -2430, 90, 0.42, 'furniture tv watch music'],
  [690, 250, 120, 0.38, 'books bank copy press'],
  [450, 1710, 190, 0.34, 'gift shoes bags garments optical'],
  [1510, -1050, 150, 0.32, 'naval auto travel lodge'],
  [-1050, -2420, 150, 0.34, 'auto music jewel'],
].map(m => [m[0], m[1], m[2], m[3], m[4].split(' ').map(k => TRI[k])]);
/* how much more or less common a trade is by neighbourhood, and on a main road against a lane */
const ZMOD = {
    [ZN.fort]: 'bank2 copy2.5 books2 travel2 coffee2 press1.6 stationery1.5 kirana.4 fruit.5 utensils.3 bangles.3 cloth.5 auto.4 masala.4',
    [ZN.colaba]: 'gift2 garments1.5 coffee1.6 travel1.5 kirana.7 auto.3 masala.6 cycle.6 salon1.2',
    [ZN.church]: 'bank1.7 coffee1.6 travel1.6 optical1.4 copy1.5 kirana.5 utensils.3 auto.3',
    [ZN.bazaar]: 'saree1.3 cloth1.3 utensils1.3 bangles1.3 attar1.3',
    [ZN.opera]: 'jewel1.5 clinic1.3 music1.6 auto1.4',
  },
  RMOD = [
    'medical1.5 saree1.5 garments1.5 jewel1.4 bank1.6 tv1.4 veg1.3 travel1.3 laundry.5 cycle.5 keys.7 dairy.7 fruit.7 tea.8',
    'kirana1.3 tea1.2 laundry1.5 tailor1.3 dairy1.3 cycle1.4 keys1.2 fruit1.3 bank.5 jewel.7 saree.8 travel.8',
  ];
const modsOf = s => {
  const o = {};
  for (const q of (s || '').split(' ')) {
    const m = /^([a-z]+)([\d.]+)$/.exec(q);
    if (m) o[TRI[m[1]]] = +m[2];
  }
  return o;
};
/* how likely a trade takes two bays */
const WIDE = {
  saree: 0.3,
  veg: 0.28,
  furniture: 0.45,
  garments: 0.22,
  sweets: 0.22,
  bank: 0.45,
  gym: 0.55,
  lodge: 0.3,
  tv: 0.25,
  irani: 0.5,
  coffee: 0.3,
  malvani: 0.22,
  cloth: 0.2,
  utensils: 0.15,
  auto: 0.22,
  hardware: 0.14,
  general: 0.1,
  medical: 0.1,
  bakery: 0.14,
  jewel: 0.16,
  sports: 0.2,
  toys: 0.15,
  shoes: 0.14,
};
function planShops() {
  const F = [],
    N = MAP.nb;
  let n = 0;
  const T0 = performance.now(),
    TM = (PLAN.tm = []),
    bays = l => Math.max(1, Math.round(l / 3.5));
  for (let i = 0; i < N; i++) {
    const fg = MAP.bg[i];
    if (!(fg & BF.SHOP)) continue;
    const c = Math.cos(MAP.bYaw[i]),
      q = Math.sin(MAP.bYaw[i]),
      X = MAP.bx[i],
      Z = MAP.bz[i],
      hw = MAP.bw[i] / 2,
      hd = MAP.bd[i] / 2,
      sd = Math.floor(hash(i * 7 + 3) * 65535),
      sb = { sd },
      mar = !!(fg & 128) && MAP.bs[i] === 0;
    for (let f = 0; f < 4; f++) {
      /* the ground floor is a plain rectangle: front, right, back, left */ if (
        f &&
        (mar || !(f === 1 ? fg & BF.RR : f === 3 ? fg & BF.RL : FRONT.back && FRONT.back[i]) || !shopSide(sb, f))
      )
        continue;
      const l = (f & 1 ? hd : hw) * 2;
      if (l < 0.02) continue;
      const nx = f === 1 ? 1 : f === 3 ? -1 : 0,
        nz = f === 0 ? 1 : f === 2 ? -1 : 0,
        ux = nz,
        uz = -nx,
        k = bays(l),
        lx = nx * hw,
        lz = nz * hd;
      PLAN.start.set(i * 4 + f, n);
      F.push({
        i,
        f,
        s: n,
        k,
        x: X + lx * c + lz * q,
        z: Z - lx * q + lz * c,
        dx: ((ux * c + uz * q) * l) / k,
        dz: ((-ux * q + uz * c) * l) / k,
        nx: nx * c + nz * q,
        nz: -nx * q + nz * c,
        zn: MAP.bzn[i],
        o: 0,
        t: 0,
        b: -1,
      });
      n += k;
    }
  }
  {
    /* the houses with shops, for whoever asks what stands where */ const g = (PLAN.hg = new Grid(24));
    PLAN.rooms = new Map();
    for (let i = 0; i < N; i++)
      if (MAP.bg[i] & BF.SHOP) {
        const c = Math.abs(Math.cos(MAP.bYaw[i])),
          q = Math.abs(Math.sin(MAP.bYaw[i])),
          w = MAP.bw[i] / 2,
          d = MAP.bd[i] / 2,
          ex = w * c + d * q,
          ez = w * q + d * c;
        g.addBox(MAP.bx[i] - ex, MAP.bz[i] - ez, MAP.bx[i] + ex, MAP.bz[i] + ez, i);
      }
  }
  TM.push(performance.now() - T0);
  PLAN.n = n;
  PLAN.t = new Uint8Array(n);
  PLAN.nm = new Uint16Array(n);
  PLAN.fl = new Uint8Array(n);
  PLAN.x = new Float32Array(n);
  PLAN.z = new Float32Array(n);
  /* walking order: block by block (neighbouring blocks after each other), round the kerb */
  const spread = v => {
    v = (v | (v << 8)) & 0x00ff00ff;
    v = (v | (v << 4)) & 0x0f0f0f0f;
    v = (v | (v << 2)) & 0x33333333;
    return (v | (v << 1)) & 0x55555555;
  };
  for (const q of F) {
    let b = blockAt(q.x + q.nx * 1.2, q.z + q.nz * 1.2);
    if (b < 0) b = blockAt(q.x - q.nx, q.z - q.nz);
    if (b >= medOff) b = -1;
    q.b = b;
    const c = b >= 0 ? blockBox[b] : null,
      cx = c ? (c[0] + c[2]) / 2 : q.x,
      cz = c ? (c[1] + c[3]) / 2 : q.z;
    q.o = spread(Math.floor((cx + 4000) / 90)) | (spread(Math.floor((cz + 4000) / 90)) << 1);
    if (b >= 0) {
      const t = (q.t = ringNearest(b, q.x + q.nx * 2, q.z + q.nz * 2));
      ringAt(b, t, 0, _pr0);
      q.d = _pr0.dx * q.dx + _pr0.dz * q.dz >= 0 ? 1 : -1;
    } else {
      q.t = q.x;
      q.d = 1;
    }
    q.main = 1;
    const l = edgeGrid.at(q.x + q.nx * 6, q.z + q.nz * 6);
    if (l)
      for (const j of l)
        if (MAP.edges[j].cls <= 2) {
          const e = MAP.edges[j].p;
          for (let m = 0; m < e.length && q.main; m += 2) if (Math.abs(e[m] - q.x) + Math.abs(e[m + 1] - q.z) < 34) q.main = 0;
        }
  }
  TM.push(performance.now() - T0);
  F.sort((a, b) => a.o - b.o || a.b - b.b || a.t - b.t);
  const cnt = new Uint32Array(TRADES.length),
    nt = TRADES.length,
    R = RNG(20261),
    WC = new Map(),
    rec = new Int32Array(nt);
  let seq = 100,
    lastB = -2;
  const weights = q => {
    const k = q.zn * 2 + q.main;
    let w = WC.get(k);
    if (!w) {
      const z = modsOf(ZMOD[q.zn]),
        r = modsOf(RMOD[q.main]);
      w = Array.from(TRADES, t => t.w * (z[t.i] || 1) * (r[t.i] || 1));
      w.sum = w.reduce((a, b) => a + b, 0);
      WC.set(k, w);
    }
    return w;
  };
  for (const q of F) {
    if (q.b !== lastB) {
      seq += 20;
      lastB = q.b;
    }
    const w = weights(q),
      L = [],
      ids = Array.from({ length: q.k }, (_, i) => (q.d > 0 ? i : q.k - 1 - i));
    let skip = false;
    for (let j = 0; j < q.k; j++) {
      const k = ids[j],
        id = q.s + k,
        u = k + 0.5 - q.k / 2;
      PLAN.x[id] = q.x + q.dx * u;
      PLAN.z[id] = q.z + q.dz * u;
      seq++;
      if (skip) {
        skip = false;
        continue;
      }
      let t = -1;
      for (const m of MARKETS)
        if (hyp(PLAN.x[id] - m[0], PLAN.z[id] - m[1]) < m[2] && R.b(m[3])) {
          t = R.p(m[4]);
          break;
        }
      if (t < 0) {
        for (let e = 0; e < 40; e++) {
          /* throw, and throw again if that trade was here a moment ago */ let r = R() * w.sum,
            i = 0;
          while (i < nt - 1 && (r -= w[i]) > 0) i++;
          if (seq - rec[i] > 8) {
            t = i;
            break;
          }
        }
        if (t < 0) t = 0;
      }
      rec[t] = seq;
      const nm = cnt[t]++;
      PLAN.t[id] = t;
      PLAN.nm[id] = nm;
      const p = WIDE[TRADES[t].k] || 0.03,
        k2 = ids[j + 1];
      if (k2 !== undefined && R.b(p)) {
        /* a double shop: the lower bay number leads */ const a = Math.min(k, k2),
          o = Math.max(k, k2);
        PLAN.t[q.s + a] = PLAN.t[q.s + o] = t;
        PLAN.nm[q.s + a] = PLAN.nm[q.s + o] = nm;
        PLAN.fl[q.s + a] = PWIDE;
        PLAN.fl[q.s + o] = PJOIN;
        skip = true;
      } else if (R.b(0.085)) PLAN.fl[id] = PSHUT;
    }
  }
  PLAN.faces = F.length;
  PLAN.ms = performance.now() - T0;
}
const _pr0 = {};
/* one bay: i building, f face, k bay. The record is made when somebody asks */
const bayId = (i, f, k) => {
  const s = PLAN.start.get(i * 4 + f);
  return s === undefined ? -1 : s + k;
};
function bayOf(id) {
  if (id < 0 || id >= PLAN.n) return null;
  const fl = PLAN.fl[id],
    o = fl & PJOIN ? id - 1 : id,
    t = PLAN.t[o],
    sd = Math.floor(hash(o * 7 + 11) * 1e8);
  return { id: o, t, k: TRADES[t].k, sd, shut: !!(fl & PSHUT), wide: !!(fl & (PWIDE | PJOIN)), half: fl & PJOIN ? 1 : 0, nm: PLAN.nm[o] };
}
const bayName = q => q.q || (q.q = shopName(q.t, q.nm, q.sd));
/* the painted shelves for far away: the nearest of the sixteen painted cells */
function bayCell(id) {
  const q = PLAN.fl[id] & PJOIN ? id - 1 : id,
    h = hash(q * 13 + 5);
  if (PLAN.fl[id] & PSHUT) return [4, 9, 14][Math.floor(h * 3)];
  const L = TRADES[PLAN.t[q]].kk,
    A = [0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15];
  return L.length ? L[Math.floor(h * L.length)] : A[Math.floor(h * A.length)];
}
/* ---------- the walls: each bay carries its number in the colour channel it does not use, so a bay can be told apart in the shader ---------- */
{
  const bc = buildCityBase;
  buildCityBase = function (p) {
    planShops();
    return bc(p);
  };
  const mb = massBuilding;
  massBuilding = function (F, b) {
    PLAN.b = b;
    try {
      mb(F, b);
    } finally {
      PLAN.b = null;
    }
  };
  const bb = baseBuilding;
  baseBuilding = function (F, b) {
    PLAN.b = b;
    try {
      bb(F, b);
    } finally {
      PLAN.b = null;
    }
  };
  const bay = (sd, tint) => {
    const b = PLAN.b;
    if (!b || !PLAN.n) return null;
    const d = sd - b.sd,
      id = bayId(b.i, Math.floor(d / 101), Math.round((d % 101) / 5));
    if (id < 0 || id >= PLAN.n) return null;
    const kk = bayCell(id);
    return [kk & 3, 3 - (kk >> 2), PLAN.enc ? [((id & 255) + 0.5) / 255, ((id >> 8) + 0.5) / 255, 1] : tint];
  };
  const wn = FB.prototype.wallN;
  FB.prototype.wallN = function (A, B, n0, n1, y0, y1, u0, u1, v0, v1, lay, kind, tint, sd, lit) {
    if (lay === FL.shop && kind === 1) {
      const q = bay(sd, tint);
      if (q) {
        u0 = q[0];
        u1 = u0 + 1;
        v0 = q[1];
        v1 = v0 + 1;
        tint = q[2];
      }
    }
    const H = y0 < 4.6 && y1 - y0 > 0.5 ? wallHoles(A[0], A[1], B[0], B[1], y0) : null;
    if (!H) return wn.call(this, A, B, n0, n1, y0, y1, u0, u1, v0, v1, lay, kind, tint, sd, lit);
    const at = (P, Q, t) => [lerp(P[0], Q[0], t), lerp(P[1], Q[1], t)],
      V = y => lerp(v0, v1, (y - y0) / (y1 - y0 || 1));
    for (const [a, b, c, d] of wallRest(H, y0, y1))
      wn.call(
        this,
        at(A, B, a),
        at(A, B, b),
        at(n0, n1, a),
        at(n0, n1, b),
        c,
        d,
        lerp(u0, u1, a),
        lerp(u0, u1, b),
        V(c),
        V(d),
        lay,
        kind,
        tint,
        sd,
        lit,
      );
  };
  const wl = FB.prototype.wall;
  FB.prototype.wall = function (x0, z0, x1, z1, y0, y1, u0, u1, v0, v1, lay, kind, tint, sd, lit) {
    if (lay === FL.shop && kind === 1) {
      const q = bay(sd, tint);
      if (q) {
        u0 = q[0];
        u1 = u0 + 1;
        v0 = q[1];
        v1 = v0 + 1;
        tint = q[2];
      }
    }
    const H = y0 < 4.6 && y1 - y0 > 0.5 ? wallHoles(x0, z0, x1, z1, y0) : null;
    if (!H) return wl.call(this, x0, z0, x1, z1, y0, y1, u0, u1, v0, v1, lay, kind, tint, sd, lit);
    const V = y => lerp(v0, v1, (y - y0) / (y1 - y0 || 1));
    for (const [a, b, c, d] of wallRest(H, y0, y1))
      wl.call(
        this,
        lerp(x0, x1, a),
        lerp(z0, z1, a),
        lerp(x0, x1, b),
        lerp(z0, z1, b),
        c,
        d,
        lerp(u0, u1, a),
        lerp(u0, u1, b),
        V(c),
        V(d),
        lay,
        kind,
        tint,
        sd,
        lit,
      );
  };
}
/* ---------- no house stands in another's shop. The plots of the real map overlap a little, or meet at an angle, so that a neighbour's wall would run through a room one can
   walk into: that piece is left out when the wall is built, up to the ceiling. Nobody can miss it, it lies inside a closed house. No cost while playing ---------- */
const CUTW = { n: 0, ms: 0 };
/* the part of a line that runs through a rectangle: |x| < w, z0 < z < z1. [from, to] as shares of its length */
function lineIn(ax, az, bx, bz, w, z0, z1) {
  let a = 0,
    b = 1;
  const dx = bx - ax,
    dz = bz - az;
  for (let k = 0; k < 4; k++) {
    const p = k === 0 ? -dx : k === 1 ? dx : k === 2 ? -dz : dz,
      q = k === 0 ? ax + w : k === 1 ? w - ax : k === 2 ? az - z0 : z1 - az;
    if (Math.abs(p) < 1e-9) {
      if (q < 0) return null;
      continue;
    }
    const t = q / p;
    if (p < 0) {
      if (t > a) a = t;
    } else if (t < b) b = t;
    if (a >= b) return null;
  }
  return [a, b];
}
/* the room behind a bay as a box: middle of the opening, half width, whole depth, ceiling */
function roomBox(id) {
  const d = roomDepth(id);
  if (!d) return null;
  const q = faceOf(id),
    yaw = MAP.bYaw[q.i] + [0, PI / 2, PI, -PI / 2][q.f],
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    wd = PLAN.fl[id] & PWIDE,
    u = wd ? q.bw / 2 : 0,
    st = MAP.bs[q.i],
    gh = GHT[st] + (st === 0 && MAP.bg[q.i] & 128 ? 0.5 : 0);
  return {
    id,
    i: q.i,
    x: PLAN.x[id] + u * c,
    z: PLAN.z[id] - u * s,
    c,
    s,
    w: (wd ? q.bw : q.bw / 2) - 0.06,
    ox: wd ? q.bw * 0.948 : q.bw * 0.448,
    d,
    top: YB + gh * 0.828 + 0.06,
  };
}
/* every room a house can have */
function houseRooms(i) {
  let L = PLAN.rooms.get(i);
  if (L) return L;
  PLAN.rooms.set(i, (L = []));
  for (let f = 0; f < 4; f++) {
    const s = PLAN.start.get(i * 4 + f);
    if (s === undefined) continue;
    for (let k = 0, n = faceOf(s).n; k < n; k++)
      if (!(PLAN.fl[s + k] & (PJOIN | PSHUT))) {
        const r = roomBox(s + k);
        if (r) L.push(r);
      }
  }
  return L;
}
/* the shares of a wall that run through somebody's shop: [from, to, how high], in order, none overlapping */
function wallHoles(x0, z0, x1, z1, y0) {
  const G = PLAN.hg;
  if (!G) return null;
  const cs = G.cs,
    me = PLAN.b ? PLAN.b.i : -1,
    L = hyp(x1 - x0, z1 - z0);
  if (L < 0.04) return null;
  let H = null;
  for (let i = Math.floor(Math.min(x0, x1) / cs); i <= Math.floor(Math.max(x0, x1) / cs); i++)
    for (let j = Math.floor(Math.min(z0, z1) / cs); j <= Math.floor(Math.max(z0, z1) / cs); j++) {
      const l = G.cell(i, j);
      if (l)
        for (const q of l) {
          if (q === me) continue;
          const X = MAP.bx[q],
            Z = MAP.bz[q],
            hw = MAP.bw[q] / 2,
            hd = MAP.bd[q] / 2,
            R = hw + hd;
          if (Math.min(x0, x1) - X > R || X - Math.max(x0, x1) > R || Math.min(z0, z1) - Z > R || Z - Math.max(z0, z1) > R) continue;
          const c = Math.cos(MAP.bYaw[q]),
            s = Math.sin(MAP.bYaw[q]),
            g = lineIn(
              (x0 - X) * c - (z0 - Z) * s,
              (x0 - X) * s + (z0 - Z) * c,
              (x1 - X) * c - (z1 - Z) * s,
              (x1 - X) * s + (z1 - Z) * c,
              hw - 0.04,
              -hd + 0.04,
              hd - 0.004,
            );
          if (!g || (g[1] - g[0]) * L < 0.04) continue;
          for (const r of houseRooms(q)) {
            if (r.top < y0 + 0.05) continue;
            const a0 = x0 - r.x,
              b0 = z0 - r.z,
              a1 = x1 - r.x,
              b1 = z1 - r.z,
              h = lineIn(
                a0 * r.c - b0 * r.s,
                a0 * r.s + b0 * r.c,
                a1 * r.c - b1 * r.s,
                a1 * r.s + b1 * r.c,
                r.w + 0.02,
                -r.d - 0.02,
                -0.004,
              );
            if (h && (h[1] - h[0]) * L > 0.02) (H = H || []).push([h[0], h[1], r.top + 0.02]);
          }
        }
    }
  if (!H) return null;
  CUTW.n++;
  H.sort((a, b) => a[0] - b[0]);
  const O = [H[0]];
  for (const h of H.slice(1)) {
    const o = O[O.length - 1];
    if (h[0] <= o[1] + 1e-4) {
      o[1] = Math.max(o[1], h[1]);
      o[2] = Math.max(o[2], h[2]);
    } else O.push(h);
  }
  return O;
}
/* what is left of the wall: pieces [from, to, y from, y to] */
function wallRest(H, y0, y1) {
  const O = [];
  let a = 0;
  for (const [b, c, y] of H) {
    if (b - a > 0.0015) O.push([a, b, y0, y1]);
    if (y1 - y > 0.02) O.push([b, c, Math.max(y0, y), y1]);
    a = c;
  }
  if (1 - a > 0.0015) O.push([a, 1, y0, y1]);
  return O;
}
/* ---------- the facade shader learns to read that number: a small table says how far each bay has opened into a real room (0 painted .. 255 gone) ---------- */
{
  const mm = makeMaterials;
  makeMaterials = function () {
    PLAN.open = new Uint8Array(65536);
    const t = (PLAN.openT = new THREE.DataTexture(PLAN.open, 256, 256, THREE.RedFormat, THREE.UnsignedByteType));
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    mm();
    const V = [
        [
          'vTn=aTint;',
          'vTn=aTint; vOp=0.; if(aLay.y>.002&&aLay.y<.006){ vec2 id_=floor(aTint.rg*255.+.5); vTn.rgb=vec3(1.); vOp=texelFetch(uOpen,ivec2(id_),0).r; }',
        ],
        ['attribute vec4 aTint;', 'attribute vec4 aTint; uniform highp sampler2D uOpen; varying float vOp;'],
      ],
      P = [
        ['varying vec4 vTn;', 'varying vec4 vTn; varying float vOp;'],
        [
          'vec3 V_=vWPos-cameraPosition,T_=Tw0(vGN);',
          'if(vOp>.001&&uReflOn>.5&&fract(vF.x)>.052&&fract(vF.x)<.948&&fract(vF.y)<.828){ float n_=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(vOp>.996||n_<vOp) discard; } vec3 V_=vWPos-cameraPosition,T_=Tw0(vGN);',
        ],
      ];
    const f = MAT.fac.onBeforeCompile,
      go = (s, L) => {
        let ok = true;
        for (const [a, b] of L) {
          if (!s.includes(a)) ok = false;
          s = s.replace(a, b);
        }
        return [s, ok];
      };
    /* try it on a blank first: walls built with numbers need a shader that reads them */ const d = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    };
    try {
      f(d);
      PLAN.enc = go(d.vertexShader, V)[1] && go(d.fragmentShader, P)[1];
    } catch (e) {
      PLAN.enc = false;
    }
    if (!PLAN.enc) {
      console.warn('07e: facade shader has changed, shops stay painted');
      return;
    }
    MAT.fac.onBeforeCompile = s => {
      f(s);
      s.uniforms.uOpen = { value: PLAN.openT };
      s.vertexShader = go(s.vertexShader, V)[0];
      s.fragmentShader = go(s.fragmentShader, P)[0];
    };
    MAT.fac.customProgramCacheKey = () => 'fac-bays';
  };
}
