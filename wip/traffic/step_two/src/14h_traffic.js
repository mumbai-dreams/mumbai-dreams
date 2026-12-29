/* ============================================================
   14h  TRAFFIC: who is on the road, when and where; drivers who look ahead, keep their distance, squeeze through,
        stop at the lights, give way, change lanes, go round a cow and get themselves out of a jam.
        Keeps the lane fields everybody else uses (v.e v.d v.k v.s v.nx v.off v.tOff v.fac v.stuck v.honk, v.hold_ = seconds to stand still)
        and replaces gridVehicles, vehiclesNear, nextLane, pickType, spawnTraffic and laneAI from 14_sim.js
   ============================================================ */
const TR = {
  ease: 1,
  sir: [],
  sirN: 0,
  extra: [],
  t: 0,
  n: 0,
  pace: 1,
  dens: 1,
  hour: 12,
  tick: 0,
  cnt: new Uint16Array(MAP.edges.length * 2),
  tail: new Float32Array(MAP.edges.length * 2).fill(1e9),
  tailV: new Float32Array(MAP.edges.length * 2),
  q: new Uint16Array(MAP.edges.length * 2),
  used: [],
  closed: new Set(),
  road: [],
  roadN: 0,
  towed: 0,
  ghosts: 0,
  grip: 1,
  big: new Uint16Array(MAP.edges.length * 2),
  nart: {},
  nres: {},
  shut: new Map(),
  onStop: null,
  slots: null,
  near: [],
  streets: [],
  seenE: new Set(),
  nx: 1e9,
  nz: 1e9,
  last: 0,
};
const dirId = (e, d) => e.i * 2 + (d > 0 ? 0 : 1);
/* ---------- everybody by position. Rebuilt every step without leaving anything for the garbage collector ---------- */
const VG = {
    H: new Int32Array(2048).fill(-1) /* so that a look before the first count finds nobody */,
    N: new Int32Array(1024),
    L: [],
    n: 0,
  },
  vgKey = (i, j) => (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) & 2047;
gridVehicles = function () {
  const H = VG.H,
    L = VG.L,
    n = VEHS.length;
  if (VG.N.length < n) VG.N = new Int32Array(n * 2);
  const N = VG.N;
  H.fill(-1);
  for (const de of TR.used) {
    TR.cnt[de] = 0;
    TR.big[de] = 0;
    TR.q[de] = 0;
    TR.tail[de] = 1e9;
  }
  TR.used.length = 0;
  for (const r of RING.list) r.m = 0;
  for (let q = 0; q < n; q++) {
    const v = VEHS[q],
      i = (v.gi = Math.floor(v.x / VCS)),
      j = (v.gj = Math.floor(v.z / VCS)),
      k = vgKey(i, j);
    L[q] = v;
    N[q] = H[k];
    H[k] = q;
    if (v.ai === 'lane' && v.e) {
      const de = v.e.i * 2 + (v.d > 0 ? 0 : 1);
      if (TR.cnt[de]++ === 0) TR.used.push(de);
      if (v.S.hw > 0.5) TR.big[de]++;
      if (RING.of[de]) RING.list[RING.of[de] - 1].m += (v.S.hl * 2 + 1.2) * (v.S.hw > 0.5 ? 1 : 0.4);
      if (v.e.len - v.s < 46 && v.bk < 0) TR.q[de]++;
      const b = v.s - v.S.hl;
      if (b < TR.tail[de]) {
        TR.tail[de] = b;
        TR.tailV[de] = v.v;
      }
    }
  }
  VG.n = n;
  L.length = n;
  TR.sirN = 0;
  for (let q = 0; q < n; q++) if (L[q].siren > 0) TR.sir[TR.sirN++] = L[q];
  const t = GU.uTime.value,
    dt = t - TR.last;
  TR.last = t;
  if (dt > 0) trafficTick(Math.min(dt, 0.1));
};
vehiclesNear = function (x, z, r, fn) {
  const a = Math.floor((x - r) / VCS),
    b = Math.floor((x + r) / VCS),
    c = Math.floor((z - r) / VCS),
    d = Math.floor((z + r) / VCS),
    H = VG.H,
    N = VG.N,
    L = VG.L;
  for (let i = a; i <= b; i++)
    for (let j = c; j <= d; j++)
      for (let q = H[vgKey(i, j)]; q >= 0; q = N[q]) {
        const v = L[q];
        if (v && v.gi === i && v.gj === j) fn(v);
      }
};

/* road works, a stall in the way, a procession: blockRoad() puts something on the road that everybody steers round, closeStreet() takes a street (edge number) out of all routes until it is opened again */
const blockRoad = (x, z, r = 1, hl = r) => {
    const o = { x, z, r, hl };
    TR.extra.push(o);
    return o;
  },
  freeRoad = o => {
    const i = TR.extra.indexOf(o);
    if (i >= 0) TR.extra.splice(i, 1);
  },
  closeStreet = (i, shut = true) => {
    shut ? TR.closed.add(i) : TR.closed.delete(i);
  };

/* ---------- junctions: which have lights, who may go ---------- */
const SIG = { J: [], at: new Map(), node: new Map(), zeb: [], m: null };
/* nodes that lie within a few steps of each other are one crossing to a driver */
function findJunctions() {
  const N = MAP.nx.length,
    E = MAP.edges,
    W = [3, 2.2, 1.4, 0.5, 0.1, 0.6, 0],
    up = new Int32Array(N).map((_, i) => i),
    top = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    };
  for (const e of E) if (e.len < 26 && e.cls < 4) up[top(e.a)] = top(e.b);
  const C = new Map(),
    o = {};
  for (const e of E)
    for (const d of e.two ? [1, -1] : [1]) {
      const n = d > 0 ? e.b : e.a,
        c = top(n);
      if (c === top(d > 0 ? e.a : e.b) || e.cls > 3 || e.len < 27) continue;
      edgeAt(e, d > 0 ? e.len : 0, o);
      let k = C.get(c);
      if (!k) C.set(c, (k = { c, A: [], x: 0, z: 0, w: 0 }));
      k.A.push({ e, d, h: Math.atan2(o.dx * d, o.dz * d), x: o.x, z: o.z });
      k.x += o.x;
      k.z += o.z;
      k.w += W[e.cls];
    }
  const fold = a => {
      a = Math.abs(wrapA(a));
      return Math.min(a, PI - a);
    },
    L = [];
  for (const k of C.values()) {
    const n = k.A.length;
    if (n < 3) continue;
    k.x /= n;
    k.z /= n;
    let sp = 0;
    for (const a of k.A) for (const b of k.A) sp = Math.max(sp, fold(a.h - b.h));
    if (
      sp < 0.6 ||
      k.w < 5 ||
      k.A.filter(a => a.e.cls < 2).length < 2 ||
      k.A.some(a => hyp(a.x - k.x, a.z - k.z) > 50 /* the one at Churchgate is 88 metres across */)
    )
      continue;
    L.push(k);
  }
  L.sort((a, b) => b.w - a.w);
  for (const k of L) {
    if (SIG.J.some(q => hyp(q.x - k.x, q.z - k.z) < 44)) continue;
    /* one side after the other, as at every big crossing in the city: nobody meets anybody in the middle. Streets that come from the same side go together, and at a small crossing so do the two that face each other */
    const small_ = k.A.every(a => a.e.cls > 1 && hyp(a.x - k.x, a.z - k.z) < 11),
      F = [];
    for (const a of k.A.slice().sort((a, b) => a.e.cls - b.e.cls || b.e.len - a.e.len)) {
      const with_ = F.find(f =>
        f.every(b => {
          const d = Math.abs(wrapA(a.h - b.h));
          return d < 0.75 || (small_ && d > 2.7);
        }),
      );
      with_ ? with_.push(a) : F.push([a]);
    }
    if (F.length < 2) continue;
    while (F.length > 4) {
      const l = F.pop();
      F[F.length - 1].push(...l);
    }
    F.forEach((f, i) => f.forEach(a => (a.ph = i)));
    /* slip roads and lanes that end here get their turn together with the side they come from */ const M = [];
    for (const e of E)
      if (e.len < 27 || e.cls > 3)
        for (const d of e.two ? [1, -1] : [1]) {
          const n = d > 0 ? e.b : e.a;
          if (e.cls > 5 || e.len < 9 || top(n) !== k.c || (top(d > 0 ? e.a : e.b) === k.c && e.len < 26)) continue;
          edgeAt(e, d > 0 ? e.len : 0, o);
          const h = Math.atan2(o.dx * d, o.dz * d);
          let b = k.A[0],
            bd = 9;
          for (const a of k.A) {
            const q = Math.abs(wrapA(a.h - h));
            if (q < bd) {
              bd = q;
              b = a;
            }
          }
          M.push({ e, d, h, x: o.x, z: o.z, ph: b.ph, minor: true });
        }
    k.A.push(...M);
    const g = F.map(f =>
        clamp(4.5 + 2.1 * Math.max(...f.map(a => nLanes(a.e))) + (f.some(a => a.e.cls < 1) ? 2.5 : 0) + (F.length < 3 ? 4 : 0), 7.5, 17),
      ),
      J = {
        i: SIG.J.length,
        x: k.x,
        z: k.z,
        w: k.w,
        A: k.A,
        g,
        on: SIG.J.length % F.length,
        t: hash(SIG.J.length * 97 + 3) * 9,
        am: false,
        ck: 0,
        dem: g.map(() => 1),
        cop: false,
        sir: 0,
        sph: 0,
      };
    SIG.J.push(J);
    for (const a of k.A) {
      a.J = J;
      a.de = dirId(a.e, a.d);
      a.back = a.e.len > 45 ? 13.9 : Math.max(5.5, a.e.len * 0.24);
      /* bumper just behind the line */ SIG.at.set(a.de, a);
    }
    CL.sig.set(k.c, 1e6 + J.i);
  }
  /* a driver sees nodes a few steps apart as one crossing and goes through it in one go */ const small = new Int32Array(N).map(
      (_, i) => i,
    ),
    low = i => {
      while (small[i] !== i) i = small[i] = small[small[i]];
      return i;
    };
  CL.of = new Int32Array(N);
  for (const e of E) if (e.len < 15 && e.cls < 4) small[low(e.a)] = low(e.b);
  for (let i = 0; i < N; i++) CL.of[i] = CL.sig.get(top(i)) ?? low(i);
  for (const e of E) {
    const a = CL.of[e.a],
      b = CL.of[e.b];
    if (a === b && e.a !== e.b && e.len < (a >= 1e6 ? 45 : 15)) CL.inn[e.i] = 1;
    else for (const c of [a, b]) CL.ext.set(c, (CL.ext.get(c) || 0) + 1);
  }
}
/* a few streets of the map run over a pavement or through a house: nobody drives there */
function closeWrong() {
  const o = {};
  let n = 0;
  for (const e of MAP.edges) {
    if ((e.cls > 4 && e.cls !== 5) || e.len < 8) continue;
    let bad = 0,
      all = 0;
    for (let s = 3; s < e.len - 3; s += 5) {
      edgeAt(e, s, o);
      all++;
      if (blockAt(o.x, o.z) >= 0) bad++;
    }
    if (all && bad / all > 0.2) {
      TR.closed.add(e.i);
      n++;
    }
  }
  return n;
}
const CL = { sig: new Map(), of: null, inn: new Uint8Array(MAP.edges.length), ext: new Map() };
/* Roundabouts: small rings of short one-way streets that run clockwise. Whoever goes round goes first, and nobody drives in while there is no room to spare: a ring that is full stands still for ever.
   of: number of the ring by street and direction, 0 for none; list: { room, m }: metres of lane, and metres taken by vehicles */
const RING = { of: new Uint8Array(MAP.edges.length * 2), list: [] };
function findRings() {
  const o = {},
    street = q => !CL.inn[q.e.i];
  for (const e of MAP.edges) {
    if (e.two || e.cls > 3 || CL.inn[e.i] || e.len < 12 || e.len > 60 || RING.of[dirId(e, 1)] || RING.list.length > 250) continue;
    /* the shortest way from its end back to its beginning */ const D = new Map([[e.b, 0]]),
      from = new Map(),
      Q = [[0, e.b]];
    while (Q.length && !from.has(e.a)) {
      let k = 0;
      for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[k][0]) k = i;
      const [g, n] = Q.splice(k, 1)[0];
      if (g > D.get(n)) continue;
      for (const q of OUT[n]) {
        const t = g + q.e.len,
          m = q.d > 0 ? q.e.b : q.e.a;
        if ((street(q) && (q.e.two || q.e.len > 75)) || t + e.len > 300 || (D.has(m) && D.get(m) <= t)) continue;
        D.set(m, t);
        from.set(m, [n, q]);
        Q.push([t, m]);
      }
    }
    if (!from.has(e.a)) continue;
    const C = [{ e, d: 1 }];
    for (let n = e.a; n !== e.b; n = from.get(n)[0]) C.splice(1, 0, from.get(n)[1]);
    /* round, not a long loop about a divider, and clockwise */ const P = [],
      S = C.filter(street);
    for (const q of C)
      for (let s = 0; s < q.e.len; s += 4) {
        laneAt(q.e, q.d, s, 0, o);
        P.push(o.x, o.z);
      }
    let A = 0,
      L = 0;
    for (let i = 0; i < P.length; i += 2) {
      const j = (i + 2) % P.length;
      A += P[i] * P[j + 1] - P[j] * P[i + 1];
      L += hy2(P[j] - P[i], P[j + 1] - P[i + 1]);
    }
    if (S.length < 3 || A < 0.06 * L * L) continue;
    RING.list.push({ room: S.reduce((a, q) => a + q.e.len * nLanes(q.e), 0), m: 0 });
    for (const q of S) RING.of[dirId(q.e, q.d)] = RING.list.length;
  }
}
/* 0 red, 1 amber, 2 green; between one and five in the morning they only blink amber */
const SAMB = 3,
  SGAP = 4.6;
const sigBlink = () => TR.hour > 1 && TR.hour < 5;
function sigState(J, ph) {
  return sigBlink() ? 3 : J.on !== ph ? 0 : J.am ? (J.t < SAMB ? 1 : 0) : 2;
}
/* the lights watch the road: a side stays green while somebody comes, but not for ever if others wait, and an empty side is passed over. And they are kind to you: the side you drive up to gets its turn soon and keeps it until you are through */
let sigMine = null,
  sigT = 0,
  sigStill = 0;
function sigYou(dt) {
  if ((sigT -= dt) > 0) return;
  sigT = 0.4;
  sigMine = null;
  /* an ambulance on a call: its side gets green, so that those in front of it can clear the way */ for (let i = 0; i < TR.sirN; i++) {
    const q = TR.sir[i],
      a = q.ctl;
    if (q.ai === 'lane' && a && q.bk < 0 && q.e.len - q.s < 95 && (a.J.sir < TR.t || a.J.sph === a.ph)) {
      a.J.sir = TR.t + 1.2;
      a.J.sph = a.ph;
    }
  }
  const c = PL.on;
  if (!c || c.S.craft) return;
  /* whoever only stands there has no claim */ sigStill = Math.abs(c.v) < 0.6 ? sigStill + 0.4 : 0;
  if (sigStill > 18) return;
  const q = nearestEdge(c.x, c.z, 14, e => e.cls < 6);
  if (!q) return;
  const o = edgeAt(q.e, q.s, _gc),
    al = Math.sin(c.yaw) * o.dx + Math.cos(c.yaw) * o.dz;
  if (Math.abs(al) < 0.4) return;
  let e = q.e,
    d = al > 0 ? 1 : -1,
    g = d > 0 ? e.len - q.s : q.s;
  for (let i = 0; i < 4 && g < 105; i++) {
    const a = SIG.at.get(dirId(e, d));
    if (a) {
      sigMine = a;
      return;
    }
    /* no light at the end of this one: straight on to the next */ laneAt(e, d, e.len, 0, _ga);
    const hx = _ga.dx,
      hz = _ga.dz;
    let n = null,
      b = 0.3;
    for (const w of OUT[d > 0 ? e.b : e.a]) {
      if (w.e === e) continue;
      laneAt(w.e, w.d, 0, 0, _gb);
      const k = _gb.dx * hx + _gb.dz * hz;
      if (k > b) {
        b = k;
        n = w;
      }
    }
    if (!n) return;
    e = n.e;
    d = n.d;
    g += e.len;
  }
}
function sigStep(dt) {
  sigYou(dt);
  for (const J of SIG.J) {
    J.t += dt;
    const me = sigMine && sigMine.J === J ? sigMine.ph : J.sir > TR.t ? J.sph : -1;
    if (J.am) {
      if (J.t < SGAP) continue;
      J.am = false;
      J.t = 0;
      if (me >= 0 && J.on !== me) {
        J.on = me;
        continue;
      }
      for (let i = 1; i <= J.g.length; i++) {
        const p = (J.on + i) % J.g.length;
        if (J.dem[p] || i === J.g.length) {
          J.on = p;
          break;
        }
      }
      continue;
    }
    if (me >= 0 && J.on !== me && J.t > 3.4) {
      J.am = true;
      J.t = 0;
      continue;
    }
    if (J.t < 4.5 || (J.ck -= dt) > 0) continue;
    J.ck = 0.4;
    let own = 0,
      oth = 0;
    J.dem.fill(0);
    for (const a of J.A) {
      const q = TR.q[a.de];
      J.dem[a.ph] += q;
      if (a.ph === J.on) own += q;
      else oth += q;
    }
    if (me === J.on && J.t < J.g[J.on] + 14) continue;
    if (!oth && J.t < 14 + (J.i % 5)) continue;
    if (!oth) J.dem.fill(1);
    if (own && J.t < J.g[J.on] + (own > oth ? 6 : 0)) continue;
    J.am = true;
    J.t = 0;
  }
}
/* seconds until this side turns green again, at a guess (0 if it is green) */
function sigRed(J, ph) {
  if (sigBlink() || (J.on === ph && !J.am)) return 0;
  let t = J.am ? SGAP - J.t : Math.max(1, J.g[J.on] - J.t) + SGAP;
  for (let i = 1; i < J.g.length; i++) {
    const p = (J.on + i) % J.g.length;
    if (p === ph) break;
    if (J.dem[p]) t += J.g[p] + SGAP;
  }
  return t;
}

/* ---------- how much of a street really is his: the kerb often stands closer than the map says, and where two carriageways run side by side each keeps to its own half ---------- */
const hy2 = (a, b) => Math.sqrt(a * a + b * b),
  LG = new Array(MAP.edges.length);
let esGrid = null,
  esL = null,
  pvGrid = null,
  rdGrid = null;
/* once the street plan stands (11d, 11e): measure those streets again that got something in their way */
function roadThings() {
  if (TR.rasta || typeof RASTA === 'undefined' || !RASTA.done) return;
  TR.rasta = true;
  rdGrid = new Grid(16);
  const again = new Set();
  RASTA.list.forEach((p, i) => {
    if (!(p.y < CURB * 0.5)) return;
    rdGrid.addBox(p.x, p.z, p.x, p.z, i);
    const q = nearestEdge(p.x, p.z, 14, e => e.cls !== 5);
    if (q) again.add(q.e.i);
  });
  for (const i of again) LG[i] = undefined;
  CURVES.clear();
  TR.works = again.size;
}
function edgeSamples() {
  esGrid = new Grid(16);
  esL = [];
  const o = {};
  for (const e of MAP.edges) {
    if (e.cls === 5) continue;
    const n = Math.max(1, Math.ceil(e.len / 5));
    for (let i = 0; i <= n; i++) {
      edgeAt(e, (e.len * i) / n, o);
      esGrid.addBox(o.x, o.z, o.x, o.z, esL.push({ e, x: o.x, z: o.z, dx: o.dx, dz: o.dz }) - 1);
    }
  }
  pvGrid = new Grid(16);
  PARKED.forEach((p, i) => pvGrid.addBox(p.x, p.z, p.x, p.z, i));
}
/* two streets that meet end to end go on, they don't lie beside each other */
function goesOn(e, f) {
  let r = false;
  for (const [n, d] of [
    [e.a, 1],
    [e.b, -1],
  ])
    for (const [m, q] of [
      [f.a, 1],
      [f.b, -1],
    ])
      if (n === m) {
        edgeAt(e, d > 0 ? 0 : e.len, _ga);
        edgeAt(f, q > 0 ? 0 : f.len, _gb);
        if ((_ga.dx * _gb.dx + _ga.dz * _gb.dz) * d * q > 0.2) return false;
        r = true;
      }
  return r;
}
const _ga = {},
  _gb = {},
  _gc = {},
  _w = { l: 0, r: 0 };
function laneGeo(e) {
  let g = LG[e.i];
  if (g) return g;
  if (!esGrid) edgeSamples();
  const n = clamp(Math.ceil(e.len / 7), 1, 64),
    L = new Float32Array(n + 1),
    R = new Float32Array(n + 1),
    o = _gc,
    hw = e.hw,
    near = new Map(),
    pad = Math.min(1.6, e.len * 0.2);
  for (let i = 0; i <= n; i++) {
    edgeAt(e, clamp((e.len * i) / n, pad, e.len - pad), o);
    const lim = [hw, hw],
      block = [1e9, 1e9];
    if (e.cls !== 6) {
      for (let k = 0; k < 2; k++) {
        const ux = k ? -o.dz : o.dz,
          uz = k ? o.dx : -o.dx;
        let w = 1;
        while (w < hw && blockAt(o.x + ux * w, o.z + uz * w) < 0) w += 0.4;
        if (w < hw) {
          w -= 0.4;
          for (let q = 0; q < 4 && blockAt(o.x + ux * (w + 0.1), o.z + uz * (w + 0.1)) < 0; q++) w += 0.1;
          block[k] = w;
          lim[k] = w - 0.12;
        }
      }
      const ci = Math.floor(o.x / 16),
        cj = Math.floor(o.z / 16);
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++) {
          const l = esGrid.cell(ci + a, cj + b);
          if (l)
            for (const q of l) {
              const f = esL[q];
              if (f.e === e) continue;
              const ex = f.x - o.x,
                ez = f.z - o.z,
                al = ex * o.dx + ez * o.dz;
              if (al > 2.8 || al < -2.8) continue;
              const la = ex * o.dz - ez * o.dx,
                D = Math.abs(la),
                k = la > 0 ? 0 : 1;
              if (D < 0.25 || D > hw + f.e.hw - 0.15 || D > block[k] || Math.abs(o.dx * f.dx + o.dz * f.dz) < 0.86 || (e.len < 14 && D < 2))
                continue;
              let c = near.get(f.e.i);
              if (c === undefined) near.set(f.e.i, (c = goesOn(e, f.e)));
              if (c) continue;
              if (D > hw && blockAt(o.x + (f.x - o.x) * 0.5, o.z + (f.z - o.z) * 0.5) >= 0) continue;
              lim[k] = Math.min(lim[k], (D * hw) / (hw + f.e.hw));
            }
          const pl = pvGrid.cell(ci + a, cj + b);
          if (pl)
            for (const q of pl) {
              const p = PARKED[q],
                T = VEH[p.type] || VEH.hatch,
                ex = p.x - o.x,
                ez = p.z - o.z,
                al = Math.abs(ex * o.dx + ez * o.dz),
                la = ex * o.dz - ez * o.dx,
                D = Math.abs(la);
              if (D > hw + 0.8 || D < 1.6) continue;
              const c = Math.abs(Math.sin(p.yaw) * o.dx + Math.cos(p.yaw) * o.dz),
                s = Math.sqrt(Math.max(0, 1 - c * c));
              if (al > c * T.hl + s * T.hw + 3.6) continue;
              const k = la > 0 ? 0 : 1;
              lim[k] = Math.min(lim[k], Math.max(1.2, D - s * T.hl - c * T.hw - 0.12));
            }
          if (rdGrid) {
            const rl = rdGrid.cell(ci + a, cj + b);
            if (rl)
              for (const q of rl) {
                const p = RASTA.list[q],
                  ex = p.x - o.x,
                  ez = p.z - o.z,
                  al = Math.abs(ex * o.dx + ez * o.dz),
                  la = ex * o.dz - ez * o.dx,
                  D = Math.abs(la),
                  c = Math.abs(Math.sin(p.yaw) * o.dx + Math.cos(p.yaw) * o.dz),
                  s = Math.sqrt(Math.max(0, 1 - c * c));
                if (D > hw + 1 || al > c * p.hd + s * p.hw + 4.2) continue;
                const k = la > 0 ? 0 : 1,
                  f = D - c * p.hw - s * p.hd - 0.22;
                if (f > 1.1) lim[k] = Math.min(lim[k], f);
              }
          }
        }
    }
    L[i] = Math.max(0.8, lim[0]);
    R[i] = Math.max(0.8, lim[1]);
  }
  /* it narrows gently: nobody jumps sideways */ const st = (e.len / n) * 0.15;
  for (const A of [L, R]) {
    for (let i = 1; i <= n; i++) A[i] = Math.min(A[i], A[i - 1] + st);
    for (let i = n - 1; i >= 0; i--) A[i] = Math.min(A[i], A[i + 1] + st);
  }
  let ml = 0,
    mr = 0,
    c = 0,
    flat = true;
  for (let i = 0; i <= n; i++) {
    if (Math.abs(L[i] - L[0]) > 0.15 || Math.abs(R[i] - R[0]) > 0.15) flat = false;
    if (n > 3 && (i < n * 0.15 || i > n * 0.85)) continue;
    ml += L[i];
    mr += R[i];
    c++;
  }
  ml /= c;
  mr /= c;
  const N = nLanes(e),
    one = Math.max(1, Math.min(N, Math.round((ml + mr) / 2.9 - 0.22)));
  return (LG[e.i] = { n, L, R, k: n / e.len, flat, nl: e.cls === 6 ? [2, 2] : e.two ? [ml > 5 ? N : 1, mr > 5 ? N : 1] : [one, one] });
}
/* a two-way lane where two cars cannot pass each other: whoever wants in looks first whether somebody comes the other way */
const narrowAt = e => {
  const g = LG[e.i] || laneGeo(e);
  if (g.nar === undefined) {
    g.nar = false;
    if (e.two && e.len < 260) {
      let n = 0;
      for (let i = 0; i <= g.n; i++) if (g.L[i] + g.R[i] < 4.1) n++;
      g.nar = n > 0;
    }
  }
  return g.nar;
};
/* room to the left and to the right of the middle line, seen in the direction of travel */
function widthAt(e, d, s) {
  const g = LG[e.i] || laneGeo(e),
    u = clamp((d > 0 ? s : e.len - s) * g.k, 0, g.n - 1e-4),
    i = u | 0,
    t = u - i,
    l = g.L[i] + (g.L[i + 1] - g.L[i]) * t,
    r = g.R[i] + (g.R[i + 1] - g.R[i]) * t;
  if (d > 0) {
    _w.l = l;
    _w.r = r;
  } else {
    _w.l = r;
    _w.r = l;
  }
  return _w;
}
const lanesOf = (e, d) => (LG[e.i] || laneGeo(e)).nl[d > 0 ? 0 : 1];
function laneX(e, d, k, s) {
  const w = widthAt(e, d, s),
    n = lanesOf(e, d);
  if (e.two) return e.cls === 6 ? (k ? 6 : 2.5) : n > 1 ? ((k + 0.5) * w.l) / n : Math.min(w.l * 0.5, 2.15);
  return -w.r + ((Math.min(k, n - 1) + 0.5) * (w.l + w.r)) / n;
}
/* how far left and right he may be with this vehicle: not over the kerb, and on a two-way street not over the middle */
const _b = { lo: 0, hi: 0 };
function boundsAt(v, s, tight) {
  const e = v.e,
    w = widthAt(e, v.d, s),
    m = v.S.hw + (tight ? 0.12 : 0.24);
  _b.hi = w.l - m;
  _b.lo = e.two ? Math.min(_b.hi, v.S.hw * 0.3 + 0.12) : -w.r + m;
  if (_b.lo > _b.hi) _b.lo = _b.hi = (_b.lo + _b.hi) / 2;
  return _b;
}
/* the lane drifts sideways with the street: by how much, q metres on */
const drift = (v, s, q) => (LG[v.e.i].flat ? 0 : laneX(v.e, v.d, v.k, s + q) - laneX(v.e, v.d, v.k, s));

/* the way through a crossing: along the lane to a point short of the corner, round a smooth curve, on to the lane beyond. Worked out once per corner */
/* where to stop: far enough back that nobody crossing has to drive round his bumper */
const stopBack = new Float32Array(MAP.edges.length * 2);
let endsAt = null;
function stopLine(e, d) {
  const de = dirId(e, d);
  if (stopBack[de]) return stopBack[de];
  if (!endsAt) {
    endsAt = new Map();
    for (const f of MAP.edges)
      if (f.cls !== 5 || f.len > 12)
        for (const n of f.a === f.b ? [f.a] : [f.a, f.b]) {
          const c = CL.of[n];
          let l = endsAt.get(c);
          if (!l) endsAt.set(c, (l = []));
          l.push([f, n]);
        }
  }
  const nd = d > 0 ? e.b : e.a,
    o = {},
    L = [];
  laneAt(e, d, e.len, 0, o);
  const mx = o.dx,
    mz = o.dz;
  for (const [f, n] of endsAt.get(CL.of[nd]) || []) {
    if (f === e || CL.inn[f.i]) continue;
    edgeAt(f, n === f.a ? 0 : f.len, _ga);
    const q = n === f.a ? 1 : -1,
      fx = _ga.dx * q,
      fz = _ga.dz * q,
      c = mx * fx + mz * fz;
    if (c > 0.82) continue;
    if (c < -0.9) {
      /* two streets that run together: the smaller one waits where there is still room side by side */ if (
        (f.two || n === f.b) &&
        (f.cls < e.cls || (f.cls === e.cls && f.i < e.i))
      )
        L.push(_ga.x, _ga.z, fx, fz, 3.4 - (e.two ? 0 : 0.2));
      continue;
    }
    L.push(_ga.x, _ga.z, fx, fz, f.hw);
  }
  const top = Math.min(18, e.len * 0.55);
  let b = Math.min(e.two && L.length ? 5.6 : 3.6, top);
  for (; b < top; b += 0.8) {
    const w = widthAt(e, d, e.len - b);
    laneAt(e, d, e.len - b, 0, o);
    let ok = true;
    for (const side of [w.l - 0.3, e.two ? 0.2 : 0.3 - w.r]) {
      const x = o.x + o.dz * side,
        z = o.z - o.dx * side;
      for (let i = 0; i < L.length && ok; i += 5) {
        const ex = x - L[i],
          ez = z - L[i + 1],
          al = ex * L[i + 2] + ez * L[i + 3],
          la = Math.abs(ex * L[i + 3] - ez * L[i + 2]);
        if ((al > -1 && la < L[i + 4] + 0.2) || (al <= -1 && hy2(ex, ez) < Math.min(3, L[i + 4]))) ok = false;
      }
    }
    if (ok) break;
  }
  return (stopBack[de] = Math.max(b, 0.1));
}
/* which lane of the next street he comes out on. Turning, two lanes may go side by side and keep their order: counted from the left for a left turn, from the right for a right turn */
let landK = 0;
function landOn(v, e, d, o1, n, ts) {
  const n1 = lanesOf(e, d),
    n2 = lanesOf(n.e, n.d),
    at = Math.min(8, n.e.len * 0.5),
    fl = driverOf(v).filt,
    near = (E, D, N, s, o) => {
      let b = 1e9,
        r = 0;
      for (let k = 0; k < N; k++) {
        const g = Math.abs(laneX(E, D, k, s) - o);
        if (g < b) {
          b = g;
          r = k;
        }
      }
      return r;
    };
  let k2 = 0;
  if (ts) {
    const k = near(e, d, n1, e.len, o1);
    k2 = clamp(ts === 1 ? n2 - n1 + k : k, 0, n2 - 1);
  } else k2 = near(n.e, n.d, n2, at, o1);
  let o2 = laneX(n.e, n.d, k2, at);
  if (fl && ts !== 2) o2 += clamp(o1 - o2, -0.9, 0.9) * 0.7;
  const w = widthAt(n.e, n.d, at),
    lo = n.e.two ? v.S.hw * 0.4 : -w.r + v.S.hw + 0.15;
  landK = k2;
  return clamp(o2, lo, Math.max(lo, w.l - v.S.hw - 0.15));
}
const turnOf = (e, d, n) => {
  laneAt(e, d, e.len, 0, _ga);
  laneAt(n.e, n.d, 0, 0, _gb);
  return _ga.dx * _gb.dx + _ga.dz * _gb.dz < 0.84 ? (_ga.dx * _gb.dz - _ga.dz * _gb.dx < 0 ? 1 : 2) : 0;
};
const _ra = {},
  _rb = {},
  BEND = { bus: 12, truck: 12, tempo: 8, bike: 6, scooter: 5.5, auto: 5.2, cycle: 4, handcart: 4 };
/* the bend a vehicle of this wheelbase and lock drives without effort */
const bendR = v => {
  const K = v.Kd || driverOf(v);
  return K.br || (K.br = clamp(3 + (1.15 * K.L) / Math.tan(K.lock), 4.4, 13));
};
/* the arms of a curve as part of the way between its ends: as long as an arc of a circle has them, so that no spot is tighter than it must be */
const arcArm = dot => {
  const a = Math.acos(clamp(dot, -1, 1));
  return a < 0.5 ? 0.35 : clamp((0.667 * Math.tan(a / 4)) / Math.sin(a / 2), 0.35, 0.67);
};
/* the radius of a curve where it is tightest */
function curveR(c) {
  const ax = c.x1 - c.x0,
    az = c.z1 - c.z0,
    bx = c.x2 - c.x1,
    bz = c.z2 - c.z1,
    dx = c.x3 - c.x2,
    dz = c.z3 - c.z2;
  let m = 1e-4;
  for (let u = 0.1; u < 1; u += 0.2) {
    const q = 1 - u,
      x = q * q * ax + 2 * q * u * bx + u * u * dx,
      z = q * q * az + 2 * q * u * bz + u * u * dz,
      l = Math.sqrt(x * x + z * z) + 1e-6;
    m = Math.max(m, Math.abs(x * (q * (bz - az) + u * (dz - bz)) - z * (q * (bx - ax) + u * (dx - bx))) / (l * l * l));
  }
  return 1.5 / m;
}
/* the smallest circle his wheels can turn */
const lockR = v => {
  const K = v.Kd || driverOf(v);
  return K.L / Math.tan(K.lock);
};
/* do his corners stay on the road all the way round? Counts those that would stand on the pavement. A long curve is looked at every 2.5 m, or a small island slips through */
function curbCost(c, S, u0 = 0.06, u1 = 0.97) {
  const m = 0.1 + Math.max(0, S.hl - 2) * 0.05,
    w = S.hw + m,
    h = S.hl - 0.1,
    n = Math.max(S.hl > 3 ? 9 : 7, Math.ceil(hy2(c.x3 - c.x0, c.z3 - c.z0) / 2.5));
  let bad = 0;
  for (let i = 0; i <= n; i++) {
    const u = lerp(u0, u1, i / n),
      q = 1 - u,
      dx = q * q * (c.x1 - c.x0) + 2 * q * u * (c.x2 - c.x1) + u * u * (c.x3 - c.x2),
      dz = q * q * (c.z1 - c.z0) + 2 * q * u * (c.z2 - c.z1) + u * u * (c.z3 - c.z2),
      l = hy2(dx, dz) || 1,
      sx = dx / l,
      cz = dz / l;
    bezAt(c, u, _cbq);
    const x = _cbq.x,
      z = _cbq.z;
    if (blockAt(x + cz * w + sx * h, z - sx * w + cz * h) >= 0) bad++;
    if (blockAt(x - cz * w + sx * h, z + sx * w + cz * h) >= 0) bad++;
    if (blockAt(x + cz * w - sx * h, z - sx * w - cz * h) >= 0) bad++;
    if (blockAt(x - cz * w - sx * h, z + sx * w - cz * h) >= 0) bad++;
  }
  return bad;
}
const _cbq = {},
  CURVES = new Map(),
  SHIFTS = [
    [0.5, 0, 1],
    [0, 0.7, 1],
    [0.5, 0.7, 1],
    [0, 0, 0.75],
    [0.6, 0.7, 0.75],
    [1, 1.2, 1],
    [1, 1.2, 0.72],
    [0, 0, 1.3],
    [0.6, 1.4, 1.2],
    [1.6, 1.4, 1],
    [1.6, 2.2, 0.8],
    [2.4, 2.4, 1],
    [2.4, 3.2, 0.8],
  ];
function layCurve(v, c, e, n, o1, o2, R, far) {
  laneAt(e, v.d, e.len, o1, _ra);
  laneAt(n.e, n.d, 0, o2, _rb);
  const ax = _ra.x,
    az = _ra.z,
    ux = _ra.dx,
    uz = _ra.dz,
    bx = _rb.x,
    bz = _rb.z,
    wx = _rb.dx,
    wz = _rb.dz,
    dot = ux * wx + uz * wz,
    cr = ux * wz - uz * wx;
  let a = 0,
    b = 0,
    t,
    h = 0.667;
  if (Math.abs(cr) > 0.13 && dot > -0.985) {
    a = ((bx - ax) * wz - (bz - az) * wx) / cr;
    b = ((bx - ax) * uz - (bz - az) * ux) / cr;
    const th = Math.acos(clamp(dot, -0.95, 1));
    t = clamp(R * Math.tan(th / 2), 1.6, 13);
    h = clamp((1.36 * Math.tan(th / 4)) / Math.tan(th / 2), 0.3, 0.667);
  }
  /* the corner may lie beyond the end of his street, across a wide crossing: far metres at most */
  let fits = t !== undefined && a >= -Math.min(15, e.len * 0.6) && a <= far && b >= -far && b <= Math.min(15, n.e.len * 0.6);
  if (fits) {
    t = Math.min(t, Math.max(1.2, e.len * 0.75 + a), Math.max(1.2, n.e.len * 0.75 - b));
    fits = a - t <= 13 && b + t >= -15;
  }
  if (!fits) {
    /* nearly straight, or a loop: a plain S between the two lanes */ a = b = 0;
    t = dot > 0 ? Math.min(6.5, e.len * 0.3, n.e.len * 0.3) : 0;
    h = 0;
  }
  c.s0 = e.len + a - t;
  c.s1 = b + t;
  const x0 = (c.x0 = ax + ux * (a - t)),
    z0 = (c.z0 = az + uz * (a - t)),
    x3 = (c.x3 = bx + wx * (b + t)),
    z3 = (c.z3 = bz + wz * (b + t)),
    D = hy2(x3 - x0, z3 - z0),
    /* a hairpin without room for a half circle swings out in a loop */ g = h
      ? t * h
      : Math.max(2, D * (dot < -0.5 && D < 2.2 * R ? 1.25 : arcArm(dot)));
  c.x1 = x0 + ux * g;
  c.z1 = z0 + uz * g;
  c.x2 = x3 - wx * g;
  c.z2 = z3 - wz * g;
  c.L = Math.max(0.5, (hy2(x3 - x0, z3 - z0) + hy2(c.x1 - x0, c.z1 - z0) + hy2(c.x2 - c.x1, c.z2 - c.z1) + hy2(x3 - c.x2, z3 - c.z2)) / 2);
  c.ux = ux;
  c.uz = uz;
  c.wx = wx;
  c.wz = wz;
  c.ax = ax;
  c.az = az;
  c.bx = bx;
  c.bz = bz;
  c.dot = dot;
  c.o1 = o1;
  c.o2 = o2;
  /* an S is short where it is tight */ c.R = h ? c.L / Math.max(0.2, Math.acos(clamp(dot, -0.98, 0.98))) : Math.min(99, curveR(c) * 1.6);
}
function planCurve(v, far = 15) {
  const e = v.e,
    n = v.nx,
    c = v.cv || (v.cv = {});
  c.e = e;
  c.d = v.d;
  c.n = n;
  c.ok = false;
  c.across = false;
  v.cu = -1;
  if (!n) return;
  const S = v.S,
    fl = driverOf(v).filt,
    now = clamp(v.s, 0, e.len),
    bd = boundsAt(v, e.len, fl),
    lo = bd.lo,
    hi = bd.hi,
    o1 = clamp(v.tOff + (LG[e.i] ? drift(v, now, e.len - now) : 0), lo, hi),
    o2 = landOn(v, e, v.d, o1, n, v.ts),
    R = bendR(v);
  c.k2 = landK;
  c.o0 = o1;
  layCurve(v, c, e, n, o1, o2, R, far);
  c.ok = true;
  /* the same corner for the same size of vehicle has the same answer */ const key =
    ((dirId(e, v.d) * 16384 + dirId(n.e, n.d)) * 12 + Math.min(11, Math.round(S.hl * 2))) * 40 + clamp(Math.round(o1 * 1.5) + 20, 0, 39);
  let k = CURVES.get(key);
  if (k === undefined) {
    k = -1;
    let b = curbCost(c, S);
    if (b) {
      const w = widthAt(n.e, n.d, Math.min(8, n.e.len * 0.5)),
        big = S.hl > 2.7,
        l2 = n.e.two ? (big ? -1.6 : S.hw * 0.3) : -w.r + S.hw + 0.12,
        h2 = w.l - S.hw - 0.12,
        l1 = big && e.two ? lo - 1.6 : lo,
        sg = v.ts === 2 ? 1 : -1;
      for (let i = 0; i < SHIFTS.length * 2 && b; i++) {
        const q = SHIFTS[i % SHIFTS.length],
          g = i < SHIFTS.length ? sg : -sg,
          p1 = clamp(o1 + g * q[0], l1, Math.max(l1, hi)),
          p2 = clamp(o2 + g * q[1], l2, Math.max(l2, h2));
        if (i >= SHIFTS.length && v.ts) break;
        layCurve(v, c, e, n, p1, p2, R * q[2], far);
        const x = curbCost(c, S);
        if (x < b) {
          b = x;
          k = i;
        }
      }
    }
    CURVES.set(key, k);
    layCurve(v, c, e, n, o1, o2, R, far);
    c.ok = true;
  }
  if (k >= 0) {
    const w = widthAt(n.e, n.d, Math.min(8, n.e.len * 0.5)),
      big = S.hl > 2.7,
      l2 = n.e.two ? (big ? -1.6 : S.hw * 0.3) : -w.r + S.hw + 0.12,
      h2 = w.l - S.hw - 0.12,
      l1 = big && e.two ? lo - 1.6 : lo,
      sg = (v.ts === 2 ? 1 : -1) * (k < SHIFTS.length ? 1 : -1),
      q = SHIFTS[k % SHIFTS.length];
    layCurve(v, c, e, n, clamp(o1 + sg * q[0], l1, Math.max(l1, hi)), clamp(o2 + sg * q[1], l2, Math.max(l2, h2)), R * q[2], far);
  }
}
/* a crossing of several nodes: one sweeping line from his lane to the street he leaves by, if nothing built stands in it */
const ACR = [
  [0, 0, 1],
  [0, 0, 1.25],
  [0.5, 0.7, 1],
  [0.5, 0.7, 1.25],
  [1.1, 1.4, 1.1],
  [0, 0, 0.75],
];
/* a small crossing of several nodes: links shorter than a car leave no room for one curve after the other (he would run ahead of his own place on the way and swerve),
   and a sweep from line to line can be tighter than his wheels turn (he would circle round its end). One corner, begun and ended further out, leads him from his street into the one he leaves by */
const TINY = 5;
function planShort(v, n, ts, gap, need) {
  const c = v.cv,
    to = v.nx,
    was = v.ts,
    rt = v.rt || [];
  for (let l = to, i = 0; l && l !== n; l = rt[i++]) if (l.e.len < TINY) need = true;
  if (!need) return false;
  v.ts = ts;
  v.nx = n;
  planCurve(v, 15 + gap);
  v.nx = to;
  if (gap > 20 && curbCost(c, v.S)) {
    /* a wide crossing and something stands in the one corner: from street to street, then */ v.ts = was;
    return false;
  }
  c.across = true;
  v.tv = c.dot > 0.94 ? 99 : lerp(v.S.hl > 3 ? 3 : 4, 11, sat((c.dot + 0.4) / 1.3));
  if (c.R < 40) v.tv = Math.min(v.tv, clamp(Math.sqrt(2.5 * c.R * TR.grip) * (v.S.hl > 3 ? 0.8 : 1), 1.8, 11));
  return true;
}
function planAcross(v, n) {
  const e = v.e,
    c = v.cv || (v.cv = {}),
    S = v.S,
    fl = driverOf(v).filt;
  c.ok = false;
  v.cu = -1;
  laneAt(e, v.d, e.len, 0, _ga);
  laneAt(n.e, n.d, 0, 0, _gb);
  const gap = hy2(_gb.x - _ga.x, _gb.z - _ga.z),
    dot0 = _ga.dx * _gb.dx + _ga.dz * _gb.dz,
    cr = _ga.dx * _gb.dz - _ga.dz * _gb.dx,
    ts = dot0 < 0.84 ? (cr < 0 ? 1 : 2) : 0;
  if (gap < 4) return planShort(v, n, ts, gap, true);
  const bd = boundsAt(v, e.len, fl),
    oa = clamp(v.tOff + (LG[e.i] ? drift(v, clamp(v.s, 0, e.len), e.len - clamp(v.s, 0, e.len)) : 0), bd.lo, bd.hi),
    ob = landOn(v, e, v.d, oa, n, ts),
    k2 = landK,
    s0 = e.len - Math.min(1.5, e.len * 0.1),
    s1 = Math.min(3, n.e.len * 0.2),
    W2 = widthAt(n.e, n.d, Math.min(8, n.e.len * 0.5)),
    l2 = n.e.two ? S.hw * 0.3 : -W2.r + S.hw + 0.12,
    h2 = W2.l - S.hw - 0.12;
  let o1 = oa,
    o2 = ob,
    x0,
    z0,
    x3,
    z3,
    ux,
    uz,
    wx,
    wz,
    D,
    dot,
    g,
    tight = false,
    ok_ = false;
  for (let q = 0; q < 6 && !ok_; q++) {
    const V_ = ACR[q],
      sg = ts === 2 ? 1 : -1;
    o1 = clamp(oa + sg * V_[0], bd.lo, Math.max(bd.lo, bd.hi));
    o2 = clamp(ob + sg * V_[1], l2, Math.max(l2, h2));
    laneAt(e, v.d, s0, o1, _ra);
    laneAt(n.e, n.d, s1, o2, _rb);
    x0 = _ra.x;
    z0 = _ra.z;
    x3 = _rb.x;
    z3 = _rb.z;
    ux = _ra.dx;
    uz = _ra.dz;
    wx = _rb.dx;
    wz = _rb.dz;
    D = hy2(x3 - x0, z3 - z0);
    dot = ux * wx + uz * wz;
    g = D * arcArm(dot) * V_[2];
    c.x0 = x0;
    c.z0 = z0;
    c.x1 = x0 + ux * g;
    c.z1 = z0 + uz * g;
    c.x2 = x3 - wx * g;
    c.z2 = z3 - wz * g;
    c.x3 = x3;
    c.z3 = z3;
    ok_ = !curbCost(c, S);
    if (ok_ && curveR(c) < lockR(v) * 1.15) {
      /* tighter than his wheels can turn */ tight = true;
      ok_ = false;
    }
  }
  if (!ok_) return planShort(v, n, ts, gap, tight);
  c.o0 = oa;
  let L = 0,
    px = x0,
    pz = z0;
  const m = 10;
  for (let i = 1; i <= m; i++) {
    bezAt(c, i / m, _ga);
    const dx = _ga.x - px,
      dz = _ga.z - pz,
      l = hy2(dx, dz) || 1e-6;
    L += l;
    if (i < m)
      for (const q of [-1, 1])
        if (blockAt(_ga.x + (dz / l) * q * (S.hw + 0.15), _ga.z - (dx / l) * q * (S.hw + 0.15)) >= 0) return planShort(v, n, ts, gap);
    px = _ga.x;
    pz = _ga.z;
  }
  c.L = Math.max(0.5, L);
  c.s0 = s0;
  c.s1 = s1;
  c.o1 = o1;
  c.o2 = o2;
  c.k2 = k2;
  c.ux = ux;
  c.uz = uz;
  c.wx = wx;
  c.wz = wz;
  c.dot = dot;
  c.e = e;
  c.d = v.d;
  c.n = n;
  c.across = true;
  c.ok = true;
  v.ts = ts;
  v.tv = dot > 0.94 ? 99 : lerp(S.hl > 3 ? 3 : 4, 11, sat((dot + 0.4) / 1.3));
  /* a short sweep is a tight one, however many nodes it passes */ c.R = curveR(c);
  if (c.R < 40) v.tv = Math.min(v.tv, Math.max(1.8, Math.sqrt(4 * c.R * TR.grip) * (S.hl > 3 ? 0.8 : 1)));
  return true;
}
const bezAt = (c, u, o) => {
  const m = 1 - u,
    a = m * m * m,
    b = 3 * m * m * u,
    d = 3 * m * u * u,
    e = u * u * u;
  o.x = a * c.x0 + b * c.x1 + d * c.x2 + e * c.x3;
  o.z = a * c.z0 + b * c.z1 + d * c.z2 + e * c.z3;
  return o;
};
/* the point q metres further along his way */
function wayAt(v, q, o) {
  const c = v.cv;
  if (!c.ok) return laneAt(v.e, v.d, v.s + q, v.aOff, o);
  let r;
  if (v.cu >= 0) r = v.cu * c.L + q;
  else {
    const a = c.s0 - v.s;
    if (q < a) {
      const s = v.s + q,
        over = s - v.e.len;
      laneAt(v.e, v.d, s, lerp(v.aOff + drift(v, v.s, q), c.o1, sat(1 - (a - q) / 14)), o);
      if (over > 0) {
        o.x += o.dx * over;
        o.z += o.dz * over;
      }
      return o;
    }
    r = q - a;
  }
  if (r < c.L) {
    const u = r / c.L;
    bezAt(c, u, o);
    if (v.bo) {
      const m = 1 - u,
        x = m * m * (c.x1 - c.x0) + 2 * m * u * (c.x2 - c.x1) + u * u * (c.x3 - c.x2),
        z = m * m * (c.z1 - c.z0) + 2 * m * u * (c.z2 - c.z1) + u * u * (c.z3 - c.z2),
        l = hy2(x, z) || 1;
      o.x += (z / l) * v.bo;
      o.z -= (x / l) * v.bo;
    }
    return o;
  }
  const s = c.s1 + r - c.L;
  laneAt(c.n.e, c.n.d, s, c.o2, o);
  if (s < 0) {
    o.x += o.dx * s;
    o.z += o.dz * s;
  }
  return o;
}
/* crossings: a driver books his whole way across, from the stop line to the street he leaves by, and gives it back on the far side: nobody comes to a stand in the middle. First come, first served, but nobody holds it for ever while others wait, and the bigger road is let go sooner */
const WGAP = 2.3;
function wayThrough(v) {
  const P = [],
    put_ = (x, z) => P.push(x, z),
    c = v.cv;
  let e = v.e,
    d = v.d,
    o = c.o1,
    n = v.nx,
    i = 0;
  laneAt(e, d, Math.max(v.s, Math.min(v.stopS, e.len)), o, _ga);
  put_(_ga.x, _ga.z);
  if (c.across || !v.rt || !v.rt.length) {
    const m = Math.max(3, Math.ceil(c.L / 3));
    for (i = 0; i <= m; i++) {
      bezAt(c, i / m, _ga);
      if (i || (_ga.x - P[0]) * c.ux + (_ga.z - P[1]) * c.uz > 0.5) put_(_ga.x, _ga.z);
    }
    e = c.n.e;
    d = c.n.d;
    laneAt(e, d, Math.min(c.s1 + 6, e.len), c.o2, _ga);
    put_(_ga.x, _ga.z);
    o = c.o2;
  } else {
    for (;;) {
      const ts = turnOf(e, d, n),
        o2 = landOn(v, e, d, o, n, ts);
      laneAt(e, d, e.len, o, _ga);
      laneAt(n.e, n.d, 0, o2, _gb);
      put_((_ga.x + _gb.x) / 2, (_ga.z + _gb.z) / 2);
      e = n.e;
      d = n.d;
      o = o2;
      if (!CL.inn[e.i] || !v.rt || !v.rt[i]) break;
      n = v.rt[i++];
    }
    laneAt(e, d, Math.min(8, e.len * 0.6), o, _ga);
    put_(_ga.x, _ga.z);
  }
  const X = [],
    Z = [];
  for (let j = 0; j < P.length - 2; j += 2) {
    const dx = P[j + 2] - P[j],
      dz = P[j + 3] - P[j + 1],
      l = hy2(dx, dz),
      m = Math.max(1, Math.round(l / 2.2));
    for (let q = 0; q < m; q++) {
      X.push(P[j] + (dx * q) / m);
      Z.push(P[j + 1] + (dz * q) / m);
    }
  }
  X.push(P[P.length - 2]);
  Z.push(P[P.length - 1]);
  return { X, Z, ex: e, xd: d, xo: o };
}
/* does my way cross what is left of his? Joining behind him is fine */
function waysClash(p, q) {
  const v = q.v,
    same = p.e === q.e && p.d === q.d,
    need = v.S.hw + p.v.S.hw + 0.3;
  /* one behind the other in the same lane: no question */ if (same && Math.abs(p.o - q.o) < need) return false;
  let j0 = q.at;
  for (let b = 1e9, j = q.at; j < q.X.length; j++) {
    const d = (q.X[j] - v.x) ** 2 + (q.Z[j] - v.z) ** 2;
    if (d < b) {
      b = d;
      j0 = j;
    } else if (d > b + 40) break;
  }
  q.at = j0;
  const j1 = Math.max(0, j0 - Math.ceil(v.S.hl / 2.2)),
    G = (same ? need : WGAP + (v.S.hw + p.v.S.hw - 1.7) * 0.8) ** 2,
    n = p.X.length,
    m = q.X.length;
  for (let i = same ? 1 : 0; i < n; i++)
    for (let j = j1; j < m; j++) {
      const dx = p.X[i] - q.X[j],
        dz = p.Z[i] - q.Z[j];
      if (dx * dx + dz * dz > G) continue;
      const i2 = Math.min(i + 1, n - 1),
        k = Math.min(j + 1, m - 1),
        ax = p.X[i2] - p.X[i2 - 1],
        az = p.Z[i2] - p.Z[i2 - 1],
        bx = q.X[k] - q.X[k - 1],
        bz = q.Z[k] - q.Z[k - 1],
        c = (ax * bx + az * bz) / (hy2(ax, az) * hy2(bx, bz) || 1);
      return !(c > 0.75 && j - j0 < i - (same ? 1 : 2));
    }
  return false;
}
/* does somebody stand in his way across, who is not about to leave? His own box is moved along the whole way. Whoever waits at another line with his nose too far out is asked to back up a little */
let wbQ = null;
function wayBlocked(v, w) {
  wbQ = null;
  const X = w.X,
    Z = w.Z,
    S = v.S,
    /* a bus swings out further than the line of its middle shows */ hw = S.hw + 0.1 + Math.max(0, S.hl - 2.7) * 0.16,
    n = X.length;
  for (let i = 1; i < n && !wbQ; i++) {
    const j = Math.min(i + 1, n - 1),
      k = j - 1,
      dx = X[j] - X[k],
      dz = Z[j] - Z[k],
      l = hy2(dx, dz) || 1,
      s = dx / l,
      c = dz / l,
      x = X[i],
      z = Z[i];
    vehiclesNear(x, z, S.hl + 6.5, q => {
      if (
        wbQ ||
        q === v ||
        q.gone ||
        q === PL.on ||
        Math.abs(q.v || 0) > 0.5 ||
        (q.ai === 'lane' && (q.bk >= 0 || (q.e === v.e && q.d === v.d) || (q.e === w.ex && q.d === w.xd))) ||
        Math.abs((q.y0 || 0) - v.y0) > 2.6
      )
        return;
      if (obbObb(x, z, c, s, hw, S.hl * 0.8, q.x, q.z, Math.cos(q.yaw), Math.sin(q.yaw), q.S.hw, q.S.hl)) wbQ = q;
    });
  }
  return wbQ;
}
/* how far may his bumper go before it stands in the way of somebody who has a booking? Below zero: it does already */
function drvClear_(v) {
  const B = SIG.node.get(v.jn);
  if (!B || !B.on.length) return 1e9;
  const s = Math.sin(v.yaw),
    c = Math.cos(v.yaw),
    S = v.S;
  let a = 1e9;
  for (const r of B.on) {
    const q = r.v,
      T = q.S;
    if (q === v || (r.e === v.e && r.d === v.d)) continue;
    for (let j = Math.max(0, r.at - 1); j < r.X.length; j++) {
      const ex = r.X[j] - v.x,
        ez = r.Z[j] - v.z,
        f = ex * s + ez * c;
      if (f < -S.hl || f > 14) continue;
      const l = Math.abs(ex * c - ez * s),
        k = Math.min(j + 1, r.X.length - 1),
        tx = r.X[k] - r.X[k - 1] || 0,
        tz = r.Z[k] - r.Z[k - 1] || 0,
        tl = hy2(tx, tz) || 1,
        al = Math.abs(tx * s + tz * c) / tl,
        ac = Math.sqrt(Math.max(0, 1 - al * al));
      if (l > S.hw + T.hw * al + 1.1 * ac + 0.25) continue;
      a = Math.min(a, f - S.hl - T.hw * ac - 1.1 * al - 0.35);
    }
  }
  return a;
}
function unbook(v) {
  const B = SIG.node.get(v.bj);
  if (B) for (let i = B.on.length - 1; i >= 0; i--) if (B.on[i].v === v) B.on.splice(i, 1);
  v.bk = -1;
}
function bookWay(v, key) {
  let B = SIG.node.get(key);
  if (!B) SIG.node.set(key, (B = { on: [], wait: [] }));
  const L = B.on,
    Wt = B.wait,
    now = TR.t;
  if (!v.cv.ok) return true;
  for (let i = L.length - 1; i >= 0; i--) {
    const r = L[i],
      q = r.v;
    if (q === v && r.e === v.e) {
      r.t = now;
      return true;
    }
    if (
      q === v ||
      q.gone ||
      now - q.lt > 0.6 /* taken off the road out of sight */ ||
      q.ai !== 'lane' ||
      (q.v < 0.5 &&
        q.e === r.e &&
        q.s < q.stopS + 1 &&
        q.cu * q.cv.L < 1.2 &&
        now - r.t > 4) /* whoever stands in the middle of it keeps his place, however long it lasts */ ||
      (q.e !== r.e && !CL.inn[q.e.i] && (q.e !== r.ex || q.s > q.S.hl + 1.5)) ||
      (q.e === r.ex && q.d === r.xd && q.s > q.S.hl + 1.5)
    ) {
      if (q.bk >= 0 && q.e === r.e && q.s < q.stopS + 1 && q.cu * q.cv.L < 1.2) q.bk = -1;
      /* booked but never set off: he may ask again. Whoever has begun his turn goes through with it */ L.splice(i, 1);
    }
  }
  for (let i = Wt.length - 1; i >= 0; i--) {
    const r = Wt[i];
    if (r.v === v || r.v.gone || now - r.v.lt > 0.6 || r.v.ai !== 'lane' || r.v.e !== r.e || now - r.seen > 1.6) {
      if (r.v === v && r.e === v.e) v.w0 = r.t0;
      Wt.splice(i, 1);
    }
  }
  if (v.wy !== v.nx || v.wys < v.s - 6) {
    v.way = wayThrough(v);
    v.wy = v.nx;
    v.wys = v.s;
  }
  const w = v.way,
    me = { v, e: v.e, d: v.d, t: now, t0: v.w0 < 0 ? now : v.w0, seen: now, X: w.X, Z: w.Z, ex: w.ex, xd: w.xd, o: v.cv.o1, at: 0 },
    de = dirId(w.ex, w.xd);
  let ok = true,
    /* he stands in the way of somebody who is inside already: then he goes first, or neither of them ever does */ plug = false,
    room = TR.tail[de];
  for (const r of L) {
    if (r.ex === me.ex && r.xd === me.xd) room -= r.v.S.hl * 2 + 0.9;
    if (r.v.v < 0.3 && (r.v.lead === v || r.v.nb === v || r.v.yq === v)) plug = true;
    else if (ok && waysClash(me, r)) ok = false;
  }
  if (ok && room < v.S.hl * 2 + 0.6 && TR.tailV[de] < 1.6) {
    ok = false;
    /* the way out is full: after a while he thinks of another */ v.full = (v.full || 0) + (v.sEv || 0.1);
    if (v.full > 5 && !v.keep && !v.goal) {
      v.full = 0;
      const o = nextAny(v, v.e, v.d);
      if (o && o.e !== v.nx.e) {
        v.nx = o;
        v.rt = null;
        return false;
      }
    }
  }
  /* into a roundabout only with room to spare, there and in the whole ring */ const ring = RING.of[de],
    mine_ = RING.of[dirId(v.e, v.d)];
  if (ok && ring && ring !== mine_ && !(v.siren > 0)) {
    const G = RING.list[ring - 1];
    if ((room < v.S.hl * 2 + 5 && TR.tailV[de] < 3) || G.m + v.S.hl * 2 > G.room * 0.6) ok = false;
  }
  if (ok && w.ex.two && v.S.hw > 0.5 && narrowAt(w.ex) && !(v.siren > 0)) {
    /* the lane beyond has room for one direction at a time */ const op = dirId(w.ex, -w.xd),
      mine = TR.big[de],
      theirs = TR.big[op] + (TR.nres[op] > now ? 1 : 0);
    if (theirs > 0 && now - me.t0 < 30) {
      ok = false;
      v.full = (v.full || 0) + (v.sEv || 0.1);
      if (v.full > 6 && !v.keep && !v.goal) {
        v.full = 0;
        const o = nextAny(v, v.e, v.d);
        if (o && o.e !== v.nx.e) {
          v.nx = o;
          v.rt = null;
          return false;
        }
      }
    } else if (mine > 0 && now - (TR.nart[w.ex.i] || 0) > 14 && Wt.some(r => r.ex === w.ex && r.xd === -w.xd && r.v !== v)) ok = false;
    else if (!mine) TR.nart[w.ex.i] = now;
  }
  if (ok && !(v.siren > 0) && !plug)
    for (const r of Wt) {
      if (r.v.lead === v || r.v.nb === v) continue;
      const his = RING.of[dirId(r.e, r.d)],
        /* he goes round and I want in */ first = his && his !== mine_;
      if (
        r.v.siren > 0
          ? waysClash(me, r) /* an ambulance goes first */
          : !(v.ctl && r.v.ctl && !sigState(r.v.ctl.J, r.v.ctl.ph)) /* who has red has no claim */ &&
            (first ||
              (r.t0 < me.t0 - 0.1 &&
                now - r.t0 >
                  (v.ctl && !r.v.ctl
                    ? 24
                    : mine_ && !his
                      ? 25
                      : /* streams take turns by the handful, not one by one */ r.e === me.e
                        ? 11
                        : r.e.cls < me.e.cls
                          ? 1.5
                          : r.e.cls > me.e.cls
                            ? 9
                            : 6))) &&
            TR.tail[dirId(r.ex, r.xd)] > 6 &&
            waysClash(me, r)
      ) {
        ok = false;
        break;
      }
    }
  if (ok && !(v.siren > 0) && now - me.t0 < 45) {
    const q = wayBlocked(v, w);
    if (q && !(q.ai !== 'lane' && now - me.t0 > 8)) {
      ok = false;
      if (q.ai === 'lane' && !q.man && q.line && !(q.back_ > now)) {
        q.back_ = now + 3;
        q.line = false;
        if (q.state === 'Waiting') {
          vState(q, 'Obstructed');
          q.stT = now - 0.3;
        }
      }
    }
  }
  if (ok) {
    if (w.ex.two && v.S.hw > 0.5 && narrowAt(w.ex)) TR.nres[de] = now + 5;
    L.push(me);
    v.bk = now;
    v.bj = key;
    v.w0 = -1;
    v.full = 0;
    return true;
  }
  Wt.push(me);
  return false;
}
/* what comes after this lane: straight on and big roads first, never into a closed street, seldom into a jammed one */
/* The rules of the choice at a corner, in seconds: how much longer a way somebody takes rather than do this. The maps of the errands (14q) are made with the same rules by the same function, so that a map
   never leads anybody again and again to a corner where he then does not turn. slack: a way that takes so much longer is taken a third as often; small: a street too small for him; dead: a dead end;
   pin: a hairpin; back: turning round over the gap in a divider, or anywhere across a crossing. The last two for cars and for long vehicles: no bus turns round in ten or twenty metres */
const CHOICE = { slack: 7, small: 27, dead: 16, pin: [39, 900], back: [20, 900] },
  /* long vehicles keep to big streets: 1 a bus, 2 a lorry, 9 he goes anywhere */
  topOf_ = v => (v.S.hl > 2.7 ? Math.min(2, driverOf(v).cls) : 9),
  /* too small for him: lanes, and the short gap in a divider. The few metres of a side street that belong to a crossing do not count */
  tooSmall = (e, top) => top < 9 && e.cls < 6 && (e.cls === 5 ? e.len < 12 : e.cls > top && !CL.inn[e.i]),
  /* a link inside a crossing or over a divider: whoever drives into it already knows where he leaves it, and remembers from which direction he came. After LINKMAX of them in a row he has forgotten:
     then it is a street in short pieces and no crossing. The map (errNet) and the driver (v.in_) count in the same way */
  shortLink = e => CL.inn[e.i] > 0 || e.len <= 20,
  LINKMAX = 4,
  /* what it costs him to go on into q. dot: cosine of the turn, back: of the turn all the way across the crossing, 1 if there was no crossing */
  turnCost = (dot, back, q, top) =>
    (dot < -0.55 ? CHOICE.pin[top < 9 ? 1 : 0] : 0) +
    (back < (top < 9 ? -0.6 : -0.35) ? CHOICE.back[top < 9 ? 1 : 0] : 0) +
    (tooSmall(q.e, top) ? CHOICE.small : 0) +
    (DEG[q.d > 0 ? q.e.b : q.e.a] < 2 ? CHOICE.dead : 0);
/* v's errand and his smallest class of street, while somebody asks for him */ let nlJob = null,
  nlTop = 9;
/* k: how many short links he has behind him, the present one included; hx, hz: the direction in which he came to the first of them */
const nextFor = (v, e, d, k = 0, hx, hz) => {
    nlJob = v.job && v.job.T ? v.job : null;
    nlTop = topOf_(v);
    const r = nextLane(e, d, rng, k, hx, hz);
    nlJob = null;
    nlTop = 9;
    return r;
  },
  /* any street that suits him, wherever his errand leads */
  nextAny = (v, e, d) => {
    nlTop = topOf_(v);
    const r = nextLane(e, d);
    nlTop = 9;
    return r;
  };
nextLane = function (e, d, R = rng, k = 0, hx, hz) {
  const n = d > 0 ? e.b : e.a,
    L = OUT[n],
    J = nlJob,
    top = nlTop,
    c = [];
  edgeAt(e, d > 0 ? e.len : 0, _ra);
  const dx = _ra.dx * d,
    dz = _ra.dz * d,
    ix = k ? hx : dx,
    iz = k ? hz : dz;
  let tot = 0,
    best = null,
    bw = -1,
    m = 1e9;
  for (const q of L) {
    if ((q.e === e && L.length > 1) || (q.e.name && MAP.names[q.e.name] === 'x') || TR.closed.has(q.e.i)) continue;
    edgeAt(q.e, q.d > 0 ? 0 : q.e.len, _rb);
    const x = _rb.dx * q.d,
      z = _rb.dz * q.d,
      dot = dx * x + dz * z,
      cost = turnCost(dot, k && !shortLink(q.e) ? ix * x + iz * z : 1, q, top),
      t = J ? cost + errWay(J.T, q, ix, iz, top, k) : 0;
    if (t < m) m = t;
    c.push({ q, dot, cost, t });
  }
  if (!c.length) return e.two ? { e, d: -d } : null;
  for (const o of c) {
    const q = o.q,
      full = (TR.cnt[dirId(q.e, q.d)] * 7) / (q.e.len * nLanes(q.e) + 8);
    o.w =
      (J && m < 5e8
        ? /* the way that brings him nearer; a little longer is all right, more so if that one is full */ Math.exp(
            (m - o.t) / CHOICE.slack,
          ) * (q.e.cls === 4 ? 0.5 : 1)
        : /* no errand: straight on and big streets first */ Math.exp(-o.cost / CHOICE.slack) *
          Math.max(0.03, 0.35 + o.dot) *
          [3.2, 2.6, 1.6, 0.55, 0.12, 1.1, 0.75][q.e.cls]) *
      (TR.shut.size && TR.shut.has(q.e.i) ? 0.02 : 1) *
      (full > 0.5 ? Math.max(0.06, 1.6 - full * 1.3) : 1);
    tot += o.w;
    if (o.w > bw) {
      bw = o.w;
      best = q;
    }
  }
  let r = R() * tot;
  for (const o of c) {
    r -= o.w;
    if (r <= 0) return o.q;
  }
  return best;
};

/* ---------- who drives ---------- */
/* sp speed against the street's, g0 standstill gap, T seconds of distance kept, mg side clearance, lat how fast it slips sideways, filt squeezes between lanes, hon temper of the horn, b braking, top class of street it fits */
const DRIVER = {
  taxi: { sp: 1.0, g0: 1.4, T: 0.62, mg: 0.28, lat: 1.35, filt: 0, hon: 1.0, b: 3.4, cls: 4 },
  hatch: { sp: 1.0, g0: 1.6, T: 0.75, mg: 0.32, lat: 1.2, filt: 0, hon: 0.7, b: 3.4, cls: 4 },
  sedan: { sp: 1.02, g0: 1.8, T: 0.8, mg: 0.36, lat: 1.1, filt: 0, hon: 0.6, b: 3.4, cls: 4 },
  suv: { sp: 1.05, g0: 1.6, T: 0.7, mg: 0.34, lat: 1.15, filt: 0, hon: 0.9, b: 3.4, cls: 3 },
  auto: { sp: 0.86, g0: 0.9, T: 0.5, mg: 0.2, lat: 1.7, filt: 1, hon: 1.2, b: 3.2, cls: 5 },
  bike: { sp: 1.08, g0: 0.7, T: 0.42, mg: 0.16, lat: 2.3, filt: 1, hon: 0.8, b: 3.8, cls: 5 },
  scooter: { sp: 0.98, g0: 0.7, T: 0.45, mg: 0.16, lat: 2.1, filt: 1, hon: 0.7, b: 3.4, cls: 5 },
  tempo: { sp: 0.84, g0: 1.5, T: 0.8, mg: 0.3, lat: 1.0, filt: 0, hon: 0.9, b: 2.8, cls: 3 },
  trike: { sp: 0.74, g0: 1.0, T: 0.6, mg: 0.22, lat: 1.4, filt: 1, hon: 1.0, b: 2.8, cls: 5 },
  bus: { sp: 0.8, g0: 1.8, T: 0.9, mg: 0.3, lat: 0.75, filt: 0, hon: 0.7, b: 2.2, cls: 1 },
  truck: { sp: 0.74, g0: 2.0, T: 1.0, mg: 0.32, lat: 0.7, filt: 0, hon: 0.8, b: 2.0, cls: 2 },
  police: { sp: 1.05, g0: 1.6, T: 0.7, mg: 0.3, lat: 1.2, filt: 0, hon: 0.2, b: 3.6, cls: 4 },
  ambulance: { sp: 1.35, g0: 1.2, T: 0.5, mg: 0.26, lat: 1.8, filt: 0, hon: 0, b: 3.6, cls: 4 },
  cycle: { sp: 0.42, g0: 0.6, T: 0.5, mg: 0.14, lat: 1.6, filt: 1, hon: 0, b: 2.6, cls: 5 },
  handcart: { sp: 0.16, g0: 0.8, T: 0.6, mg: 0.22, lat: 0.7, filt: 0, hon: 0, b: 1.6, cls: 5 },
};
/* one card per type with everything the driving needs, and every vehicle with the same fields in the same order from birth: the engine reads both several times faster than objects that grew differently */
const TCARD = {};
function driverOf(v) {
  if (v.Kd) return v.Kd;
  let K = TCARD[v.type];
  if (!K) {
    const D = DRIVER[v.type] || (v.S.hl > 3.2 ? DRIVER.truck : DRIVER.hatch),
      X = hxOf(v),
      S = v.S;
    K = TCARD[v.type] = {
      type: v.type,
      sp: D.sp,
      g0: D.g0,
      T: D.T,
      mg: D.mg,
      lat: D.lat,
      filt: D.filt,
      hon: D.hon,
      b: D.b,
      cls: D.cls,
      hw: S.hw,
      hl: S.hl,
      tr: S.tr || 0,
      wr: S.wr || 0.3,
      two: !!S.two,
      a: X.a * 0.42,
      L: X.L || 2.4,
      lock: X.lock || 0.6,
      slow: v.type === 'cycle' || v.type === 'handcart',
      bend: BEND[v.type] || 6.8,
    };
  }
  return (v.Kd = K);
}
class VehObj {
  constructor() {
    this.id = 0;
    this.type = '';
    this.ai = 'parked';
    this.state = 'Parked';
    this.why = '';
    this.red = this.line = false;
    this.stopE =
      this.S =
      this.H =
      this.Kd =
      this.X =
      this.D =
      this.e =
      this.nx =
      this.cv =
      this.P =
      this.lead =
      this.nb =
      this.yq =
      this.rt =
      this.way =
      this.wy =
      this.ctl =
      this.nqL =
      this.nL =
      this.tX =
      this.man =
      this.job =
      this.pe =
      this.pn =
      this.paint =
      this.driver =
        null;
    this.park = this.keep = this.gone = this.stand = this.goal = this.script = undefined;
    /* a fraction first, so that these are kept as plain numbers */ this.x =
      this.y =
      this.z =
      this.y0 =
      this.yaw =
      this.vx =
      this.vy =
      this.vz =
      this.v =
      this.w =
      this.steer =
      this.spin =
      this.pitch =
      this.roll =
      this.pv =
      this.rv =
      this.pitch0 =
      this.brake =
      this.lights =
      this.turn =
      this.sign =
      this.hp =
      this.off =
      this.stuck =
      this.honk =
      this.smoke =
      this.d =
      this.k =
      this.s =
      this.aOff =
      this.tOff =
      this.fac =
      this.load =
      this.nerve =
      this.gi =
      this.gj =
      this.cu =
      this.cm =
      this.ix =
      this.iz =
      this.in_ =
      this.bk =
      this.want =
      this.lT =
      this.rT =
      this.rev =
      this.revT =
      this.bt =
      this.bo =
      this.oMax =
      this.oMin =
      this.lt =
      this.odo =
      this.sT =
      this.sEv =
      this.sT0 =
      this.pd =
      this.ts =
      this.tv =
      this.jn =
      this.w0 =
      this.stopS =
      this.want0 =
      this.dst =
      this.Pn =
      this.Po =
      this.hx =
      this.hz =
      this.tx =
      this.tz =
      this.nq =
      this.tT =
      this.gap =
      this.gv =
      this.ac =
      this.dx_ =
      this.dz_ =
      this.ind =
      this.indT =
      this.creep =
      this.pT =
      this.gh =
      this.wys =
      this.bj =
      this.full =
      this.rw =
      this.hitP =
      this.hold_ =
      this.siren =
      this.shr =
      this.shk =
      this.tt =
      this.mr =
      this.fit =
      this.aside =
      this.stopAt =
      this.stopOff =
      this.fare =
      this.flash =
      this.rage =
      this.haz =
      this.stT =
      this.tries =
      this.back_ =
      this.brk =
      this.wn =
      this.ob0 =
      this.obx =
      this.obz =
      this.shove =
        0.5;
    this.x =
      this.y =
      this.z =
      this.y0 =
      this.yaw =
      this.vx =
      this.vy =
      this.vz =
      this.v =
      this.w =
      this.steer =
      this.spin =
      this.pitch =
      this.roll =
      this.pv =
      this.rv =
      this.pitch0 =
      this.brake =
      this.lights =
      this.turn =
      this.sign =
      this.hp =
      this.off =
      this.stuck =
      this.honk =
      this.smoke =
      this.d =
      this.k =
      this.s =
      this.aOff =
      this.tOff =
      this.fac =
      this.load =
      this.nerve =
      this.gi =
      this.gj =
      this.cu =
      this.cm =
      this.ix =
      this.iz =
      this.in_ =
      this.bk =
      this.want =
      this.lT =
      this.rT =
      this.rev =
      this.revT =
      this.bt =
      this.bo =
      this.oMax =
      this.oMin =
      this.lt =
      this.odo =
      this.sT =
      this.sEv =
      this.sT0 =
      this.pd =
      this.ts =
      this.tv =
      this.jn =
      this.w0 =
      this.stopS =
      this.want0 =
      this.dst =
      this.Pn =
      this.Po =
      this.hx =
      this.hz =
      this.tx =
      this.tz =
      this.nq =
      this.tT =
      this.gap =
      this.gv =
      this.ac =
      this.dx_ =
      this.dz_ =
      this.ind =
      this.indT =
      this.creep =
      this.pT =
      this.gh =
      this.wys =
      this.bj =
      this.full =
      this.rw =
      this.hitP =
      this.hold_ =
      this.siren =
      this.shr =
      this.shk =
      this.tt =
      this.mr =
      this.aside =
      this.stopAt =
      this.stopOff =
      this.fare =
      this.flash =
      this.rage =
      this.haz =
      this.stT =
      this.tries =
      this.back_ =
      this.brk =
      this.wn =
      this.ob0 =
      this.obx =
      this.obz =
      this.shove =
        0;
    this.fit = -1;
    this.want = this.bk = this.w0 = this.nerve = this.jn = -1;
    this.fac = 0.9;
  }
}
newVeh = (old =>
  function (type, x, z, yaw, o) {
    const a = old(type, x, z, yaw, o),
      v = new VehObj();
    for (const k in a) v[k] = a[k];
    if (v.ai !== 'parked') v.state = 'Driving';
    if (v.S) {
      hxOf(v);
      driverOf(v);
    }
    return v;
  })(newVeh);
/* shares by the character of a street; types whose model does not exist (yet) are skipped */
const STREETMIX = {
  main: { taxi: 27, hatch: 15, sedan: 9, suv: 10, auto: 7, bike: 17, scooter: 8, tempo: 4, truck: 2, bus: 4 },
  sea: { taxi: 25, hatch: 18, sedan: 15, suv: 15, auto: 2, bike: 14, scooter: 6, tempo: 1, bus: 4 },
  bazaar: { taxi: 16, hatch: 7, sedan: 2, suv: 3, auto: 14, bike: 24, scooter: 14, tempo: 7, trike: 6, handcart: 6, cycle: 7, bus: 1 },
  office: { taxi: 32, hatch: 15, sedan: 12, suv: 9, auto: 2, bike: 17, scooter: 7, tempo: 3, truck: 1, bus: 4 },
  dock: { taxi: 14, hatch: 9, sedan: 4, suv: 5, auto: 6, bike: 17, scooter: 6, tempo: 16, truck: 14, trike: 5, bus: 3 },
  hill: { taxi: 18, hatch: 18, sedan: 21, suv: 20, bike: 13, scooter: 7, tempo: 2, bus: 1 },
  home: { taxi: 24, hatch: 17, sedan: 8, suv: 9, auto: 9, bike: 19, scooter: 9, tempo: 4, cycle: 2, bus: 2 },
};
const ZMIX = ['sea', 'office', 'office', 'home', 'home', 'office', 'office', 'bazaar', 'home', 'hill', 'dock', 'home'];
/* the district of a street: the zone most of the buildings along it belong to */
const edgeZone = new Int8Array(MAP.edges.length).fill(-1);
let zoneGrid = null;
function zoneOf(e) {
  let z = edgeZone[e.i];
  if (z >= 0) return z;
  if (!zoneGrid) {
    zoneGrid = new Grid(80);
    for (let i = 0; i < MAP.nb; i++) zoneGrid.addBox(MAP.bx[i], MAP.bz[i], MAP.bx[i], MAP.bz[i], MAP.bzn[i]);
  }
  const o = edgeAt(e, e.len / 2, {}),
    C = new Uint16Array(16);
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const l = zoneGrid.at(o.x + i * 60, o.z + j * 60);
      if (l) for (const k of l) C[k]++;
    }
  z = 4;
  let b = 0;
  for (let k = 0; k < 12; k++)
    if (C[k] > b) {
      b = C[k];
      z = k;
    }
  return (edgeZone[e.i] = z);
}
const mixName = e => {
  const z = zoneOf(e);
  return MAP.names[e.name] === 'Marine Drive'
    ? 'sea'
    : z === ZN.bazaar || (z === ZN.opera && e.cls > 2)
      ? 'bazaar'
      : e.cls < 1 && z !== ZN.marine
        ? 'main'
        : ZMIX[z] || 'home';
};
/* how full the roads are through the day: two rushes, a thin hour at three in the morning */
const FLOW = [
  [0, 0.34],
  [1.5, 0.2],
  [3, 0.13],
  [4.8, 0.18],
  [6, 0.42],
  [7.5, 0.82],
  [9, 1.12],
  [10.5, 1.02],
  [13, 0.86],
  [15.5, 0.9],
  [17.2, 1.06],
  [18.5, 1.18],
  [20, 1.02],
  [21.5, 0.8],
  [22.7, 0.56],
  [24, 0.34],
];
const flowAt = h => {
  let i = 0;
  while (i < FLOW.length - 2 && FLOW[i + 1][0] <= h) i++;
  const [a, x] = FLOW[i],
    [b, y] = FLOW[i + 1];
  return lerp(x, y, sat((h - a) / (b - a)));
};
/* vehicles per 100 m of lane at a flow of 1, by class of road and district */
const LANED = [3.4, 3.2, 2.7, 1.9, 0.7, 0, 1.5],
  ZFLOW = [1.05, 1.05, 0.95, 0.8, 0.95, 1.0, 0.8, 1.1, 1.0, 0.6, 0.75, 0.8];
const wantOn = e => ((LANED[e.cls] * lanesOf(e, 1) * e.len) / 100) * (e.cls === 6 ? 1 : ZFLOW[zoneOf(e)]) * TR.dens;
let mixE = null;
const liveOf = {},
  LIVECAP = { ambulance: 1, handcart: 7 }; /* rare or slow types stay longer than the others and would pile up */
pickType = function (cls) {
  const M = STREETMIX[mixE ? mixName(mixE) : 'main'],
    fits = k =>
      VEH[k] &&
      DRIVER[k].cls >= cls &&
      !(k === 'bus' && cls > 1) &&
      !(k === 'truck' && TR.hour > 8 && TR.hour < 20.5 && cls > 0 && !(mixE && zoneOf(mixE) === ZN.dock)) &&
      (liveOf[k] || 0) < Math.min(LIVECAP[k] || 1e9, VR.types[k] ? VR.types[k].max * 0.82 : 1e9);
  let tot = 0;
  for (const k in M) if (fits(k)) tot += M[k];
  let r = rng() * tot;
  for (const k in M) if (fits(k) && (r -= M[k]) <= 0) return k;
  return 'taxi';
};
const TINT_D = ['#d9d2c4', '#a88a55', '#8aa3b8', '#c9a26a', '#e8e4da', '#6b7f8a', '#b9604a', '#3f5a6b', '#e2c65a'].map(srgb);
function putOnLane(type, e, d, k, s) {
  const off = laneX(e, d, k, s),
    o = laneAt(e, d, s, off, _ra),
    v = newVeh(type, o.x, o.z, Math.atan2(o.dx, o.dz), { ai: 'lane', driver: TINT_D[Math.floor(rng() * TINT_D.length)] });
  v.e = e;
  v.d = d;
  v.k = k;
  v.s = s;
  v.off = v.tOff = v.aOff = off;
  v.fac = 0.84 + rng() * 0.38;
  v.v = LSP[e.cls] * v.fac * 0.7;
  v.vx = o.dx * v.v;
  v.vz = o.dz * v.v;
  v.nx = nextAny(v, e, d);
  v.y0 = v.y = e.cls === 6 ? bridgeY(d > 0 ? s : e.len - s) : 0;
  v.sign = type === 'taxi' ? (rng() < 0.55 ? 1 : 0.12) : 1;
  v.load = type === 'truck' || type === 'tempo' || type === 'trike' ? rng() : rng() * 0.6;
  v.nerve = rng();
  v.lights = 1;
  return v;
}
/* one attempt: a place on a lane that wants more vehicles, out of the player's sight unless he has only just arrived */
function nearLanes(px, pz, now) {
  if (!TR.slots) {
    TR.slots = new Grid(60);
    TR.slotL = [];
    const o = {};
    for (const e of MAP.edges) {
      if (e.cls === 5 || e.len < 16) continue;
      for (let s = 6; s < e.len - 4; s += 12) {
        edgeAt(e, s, o);
        TR.slots.addBox(o.x, o.z, o.x, o.z, TR.slotL.push([e, s, o.x, o.z]) - 1);
      }
    }
  }
  if (now || hyp(px - TR.nx, pz - TR.nz) > 25) {
    TR.nx = px;
    TR.nz = pz;
    TR.near.length = 0;
    TR.streets.length = 0;
    const R = 262,
      seen = TR.seenE;
    seen.clear();
    for (let i = Math.floor((px - R) / 60); i <= Math.floor((px + R) / 60); i++)
      for (let j = Math.floor((pz - R) / 60); j <= Math.floor((pz + R) / 60); j++) {
        const l = TR.slots.cell(i, j);
        if (l)
          for (const q of l) {
            const [e, , x, z] = TR.slotL[q];
            if (hyp(x - px, z - pz) > R) continue;
            TR.near.push(q);
            if (!seen.has(e.i)) {
              seen.add(e.i);
              TR.streets.push(e);
            }
          }
      }
  }
}
/* room for a vehicle of this size: nobody and nothing inside its box, m metres to spare ahead and behind, no wheel on a pavement, no wall, lamp or person there */
function clearSpot(S, x, z, yaw, m, kerb) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  let ok = true;
  vehiclesNear(x, z, S.hl + 9 + m, q => {
    if (ok && !q.gone && obbObb(x, z, c, s, S.hw + 0.25, S.hl + m, q.x, q.z, Math.cos(q.yaw), Math.sin(q.yaw), q.S.hw, q.S.hl)) ok = false;
  });
  /* those set down in this very step are not in the grid yet */ for (let i = Math.max(0, VEHS.length - 45); ok && i < VEHS.length; i++) {
    const q = VEHS[i];
    if (
      Math.abs(q.x - x) < 16 &&
      Math.abs(q.z - z) < 16 &&
      obbObb(x, z, c, s, S.hw + 0.25, S.hl + m, q.x, q.z, Math.cos(q.yaw), Math.sin(q.yaw), q.S.hw, q.S.hl)
    )
      ok = false;
  }
  if (!ok) return false;
  for (let i = 0; i < TR.roadN; i++) {
    const o = TR.road[i],
      X = o.x - x,
      Z = o.z - z;
    if (Math.abs(X * s + Z * c) < S.hl + o.r + 0.6 && Math.abs(X * c - Z * s) < S.hw + o.r + 0.3) return false;
  }
  if (kerb) {
    for (const [a, b] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
      [0, 0],
    ]) {
      const w = (S.hw - 0.05) * a,
        h = (S.hl - 0.1) * b;
      if (blockAt(x + c * w + s * h, z - s * w + c * h) >= 0) return false;
    }
    if (typeof circleSolid === 'function')
      for (const t of [-0.6, 0, 0.6]) {
        const X = x + s * S.hl * t,
          Z = z + c * S.hl * t;
        for (const k of solidsNear(X, Z, S.hw)) if (circleSolid(X, Z, S.hw * 0.9, k)) return false;
      }
  }
  return true;
}
/* parked cars come and go with your distance as well: not on top of somebody who happens to wait there */
if (typeof streamParked === 'function')
  streamParked = (old =>
    function (px, pz) {
      const n = VEHS.length;
      old(px, pz);
      for (let i = VEHS.length - 1; i >= n; i--) {
        const v = VEHS[i];
        if (v.ai !== 'parked') continue;
        const c = Math.cos(v.yaw),
          s = Math.sin(v.yaw);
        let bad = false;
        for (let j = 0; j < VEHS.length && !bad; j++) {
          const q = VEHS[j];
          if (q === v || q.gone || Math.abs(q.x - v.x) > 13 || Math.abs(q.z - v.z) > 13) continue;
          if (obbObb(v.x, v.z, c, s, v.S.hw + 0.1, v.S.hl + 0.15, q.x, q.z, Math.cos(q.yaw), Math.sin(q.yaw), q.S.hw, q.S.hl)) bad = true;
        }
        if (bad) {
          if (v.park) v.park.live = false;
          VEHS.splice(i, 1);
        }
      }
    })(streamParked);
spawnTraffic = function (px, pz, minD, maxD, view) {
  nearLanes(px, pz);
  if (!TR.near.length) return false;
  const [e, s0, x, z] = TR.slotL[TR.near[Math.floor(rng() * TR.near.length)]],
    D = hyp(x - px, z - pz);
  if (D < minD || D > maxD || TR.closed.has(e.i)) return false;
  const d = e.two && rng() < 0.5 ? -1 : 1,
    de = dirId(e, d);
  if (DEG[d > 0 ? e.b : e.a] < 2 && rng() < 0.92) return false;
  /* hardly anybody drives into a blind alley */ if (TR.cnt[de] >= wantOn(e) * (0.6 + 0.8 * rng())) return false;
  if (view && D < 235) {
    const f =
      ((x - camera.position.x) * camF.x + (z - camera.position.z) * camF.z) / (hyp(x - camera.position.x, z - camera.position.z) || 1);
    if (f > 0.25 && (D < 130 || TR.seen(x, z))) return false;
  }
  const s = d > 0 ? s0 : e.len - s0,
    k = Math.floor(rng() * lanesOf(e, d)),
    o = laneAt(e, d, s, laneX(e, d, k, s), _ra);
  mixE = e;
  const type = pickType(e.cls);
  mixE = null;
  /* no bus and no lorry begins in a street that it can leave only by turning round */ if (
    VEH[type].hl > 2.7 &&
    errTrap(de, Math.min(2, (DRIVER[type] || DRIVER.truck).cls))
  )
    return false;
  if (!clearSpot(VEH[type], o.x, o.z, Math.atan2(o.dx, o.dz), 1.4, e.cls < 5)) return false;
  const v = putOnLane(type, e, d, k, s);
  VEHS.push(v);
  liveOf[type] = (liveOf[type] || 0) + 1;
  TR.cnt[de]++;
  TR.used.push(de);
  return true;
};
/* is a point far down the street hidden by a building? */
TR.seen = (x, z) => {
  const cx = camera.position.x,
    cz = camera.position.z,
    d = hyp(x - cx, z - cz),
    n = Math.ceil(d / 14);
  for (let i = 1; i < n; i++) {
    const X = lerp(cx, x, i / n),
      Z = lerp(cz, z, i / n);
    for (const k of solidsNear(X, Z, 0.5))
      if (SOLID.h[k] > 6 && (SOLID.hw[k] > 2 || SOLID.hd[k] > 2) && circleSolid(X, Z, 0.1, k)) return false;
  }
  return true;
};

/* ---------- a driver looks: a few times a second, more often the nearer he is to you ---------- */
/* his own way ahead as a short chain of points, the first at his tail: everything round him is measured along it, so he sees round the bend */
const PX = new Float64Array(12),
  PZ = new Float64Array(12),
  PS = new Float64Array(12),
  UX = new Float64Array(12),
  UZ = new Float64Array(12),
  UL = new Float64Array(12),
  STEPS = [3, 6, 9.5, 13.5, 18, 24, 31],
  _pw = {};
let WN_ = 0;
function wayPoint(v, q) {
  wayAt(v, q, _pw);
  const dx = _pw.x - PX[WN_ - 1],
    dz = _pw.z - PZ[WN_ - 1],
    l = Math.sqrt(dx * dx + dz * dz);
  if (l < 0.4) return;
  UX[WN_ - 1] = dx / l;
  UZ[WN_ - 1] = dz / l;
  UL[WN_ - 1] = l;
  PX[WN_] = _pw.x;
  PZ[WN_] = _pw.z;
  PS[WN_] = PS[WN_ - 1] + l;
  WN_++;
}
function myWay(v, A, fx, fz) {
  const hl = v.S.hl,
    c = v.cv;
  PX[0] = v.x - fx * hl;
  PZ[0] = v.z - fz * hl;
  PS[0] = -hl;
  UX[0] = fx;
  UZ[0] = fz;
  UL[0] = hl;
  PX[1] = v.x;
  PZ[1] = v.z;
  PS[1] = 0;
  WN_ = 2;
  const bend = c && c.ok && (v.cu >= 0 || c.s0 - v.s < A);
  if (bend) {
    for (let i = 0; i < 7 && STEPS[i] < A + 3; i++) wayPoint(v, STEPS[i]);
  } else {
    wayPoint(v, A * 0.45);
    wayPoint(v, A);
  }
  if (WN_ < 3) {
    UX[1] = fx;
    UZ[1] = fz;
    UL[1] = A;
    PX[2] = v.x + fx * A;
    PZ[2] = v.z + fz * A;
    PS[2] = A;
    WN_ = 3;
  }
  /* others look it up to see who crosses whose way */ const P = v.P || (v.P = new Float32Array(20));
  v.Pn = Math.min(10, WN_);
  for (let i = 0; i < v.Pn; i++) {
    P[i * 2] = PX[i];
    P[i * 2 + 1] = PZ[i];
  }
  v.Po = v.odo;
  const h = 6 + v.v * 0.5;
  let i = 1;
  while (i < WN_ - 2 && PS[i + 1] < h) i++;
  const t = h - PS[i];
  v.hx = PX[i] + UX[i] * t;
  v.hz = PZ[i] + UZ[i] * t;
  return bend;
}
/* where a point lies along and beside my way */
let atF = 0,
  atL = 0,
  atI = 0;
function alongWay(x, z) {
  let bd = 1e9;
  const n = WN_ - 1;
  for (let i = 0; i < n; i++) {
    const ax = x - PX[i],
      az = z - PZ[i],
      L = UL[i],
      t = ax * UX[i] + az * UZ[i],
      l = ax * UZ[i] - az * UX[i],
      o = t < 0 ? (i ? t : 0) : t > L && i < n - 1 ? t - L : 0,
      dd = l * l + o * o;
    if (dd < bd) {
      bd = dd;
      atI = i;
      atF = PS[i] + (o ? (t < 0 ? 0 : L) : t);
      atL = o ? (l < 0 ? -1 : 1) * Math.sqrt(dd) : l;
    }
  }
}
const _swL = { q: null, x: 0, z: 0, f: 0, l: 0, lf: 0, hl: 0, w: 0, v: 0, on: false, g: 0, sn: 0, soft: false };
const NEAR_ = [],
  NBMAX = 16; /* so many at most are close enough to touch: a dozen round a bus in a queue */
let nbN = 0,
  nbV = null,
  nbA = 0,
  nbFine = false;
const nbSlot = () =>
  NEAR_[nbN] || (NEAR_[nbN] = { q: null, x: 0, z: 0, f: 0, l: 0, lf: 0, hl: 0, w: 0, v: 0, on: false, g: 0, sn: 0, soft: false, mv: 0 });
function nbSee(q) {
  const v = nbV;
  if (q === v || q.gone) return;
  const ex = q.x - v.x,
    ez = q.z - v.z,
    R = nbA + q.S.hl;
  if (ex * ex + ez * ez > R * R || Math.abs((q.y0 || 0) - (v.y0 || 0)) > 2.6) return;
  {
    const r = v.S.hl + q.S.hl + 2.6 + (v.v + Math.abs(q.v || 0)) * 0.2;
    if (ex * ex + ez * ez < r * r && v.nC < NBMAX) v.nL[v.nC++] = q;
  }
  alongWay(q.x, q.z);
  const f = atF,
    l = atL;
  if (f < -9 || f > R || l > 9 || l < -9) return;
  const ux = UX[atI],
    uz = UZ[atI],
    qs = Math.sin(q.yaw),
    qc = Math.cos(q.yaw),
    c = qs * ux + qc * uz,
    s = Math.abs(qs * uz - qc * ux),
    a = Math.abs(c),
    o = nbSlot();
  nbN++;
  o.q = q;
  o.f = f;
  o.l = l;
  o.hl = a * q.S.hl + s * q.S.hw;
  o.w = s * q.S.hl * 0.92 + a * q.S.hw + (q.wrecked ? 0.4 : 0);
  o.v = (q.vx || 0) * ux + (q.vz || 0) * uz;
  o.on = c < -0.5;
  o.sn = s;
  o.g = f - v.S.hl - o.hl;
  o.soft = false;
  o.lf = l;
  if (nbFine && q.ai === 'lane' && q.Pn > 0 && c > 0.3 && f > -7 && f < 16) {
    alongWay(q.hx, q.hz);
    o.lf = atL;
  }
}
function nbThing(x, z, r, hl, soft, px, pz) {
  const v = nbV,
    ex = x - v.x,
    ez = z - v.z,
    d2 = ex * ex + ez * ez;
  if (d2 > nbA * nbA) return;
  if (nbFine && !soft && v.tC < 6 && d2 < (v.S.hl + r + 3.2) ** 2) {
    const T = v.tX,
      i = v.tC++ * 3;
    T[i] = x;
    T[i + 1] = z;
    T[i + 2] = Math.min(r, 0.8);
  }
  alongWay(x, z);
  if (atF < -3 || atL > 8 || atL < -8) return;
  const o = nbSlot();
  nbN++;
  o.q = null;
  o.x = x;
  o.z = z;
  o.f = atF;
  o.l = o.lf = atL;
  o.hl = hl;
  o.w = r;
  o.v = 0;
  o.on = false;
  o.sn = 0;
  o.g = atF - v.S.hl - hl;
  o.soft = !!soft;
  o.mv = px || pz ? 1 : 0;
  /* somebody crosses: where will he be when I get there? If his way leads over mine before that, he counts as standing in the middle of it */ if (
    (px || pz) &&
    o.g > 0
  ) {
    const t = Math.min(3.2, o.g / Math.max(v.v, 2.5) + 0.5),
      l2 = atL + (px * UZ[atI] - pz * UX[atI]) * t,
      w = v.S.hw + r + 0.35;
    if (Math.abs(atL) > w && (Math.abs(l2) < w || atL * l2 < 0)) o.l = o.lf = clamp(l2, -w * 0.5, w * 0.5);
    else if (Math.abs(atL) <= w && Math.abs(l2) > w + 0.3 && o.g > 7) {
      /* he will have gone */ o.l = o.lf = l2;
    }
  }
}
/* two ways that cross: who gets there first goes first; big roads and those going straight on have a small advantage. Both drivers come to the same answer. Returns how far I may still go */
const _Q = new Float32Array(4),
  CLSP = [1.1, 0.8, 0.4, 0.1, 0, 0, 1.1],
  crossPrio = v =>
    v.ai !== 'lane' ? 0.9 : (v.bk >= 0 ? 2.4 : 0) - (v.revT > TR.t ? 2 : 0) + CLSP[v.e.cls] - (v.ts ? 0.35 : 0) + (v.S.hl > 4 ? 0.3 : 0);
function clashAhead(v, q, sn) {
  const both = v.bk >= 0 && q.bk >= 0 && v.bj === q.bj,
    his = both && (q.bk < v.bk || (q.bk === v.bk && q.id < v.id));
  if (both && !his) return 1e9;
  const S = v.S,
    T = q.S;
  let P = q.P,
    n = q.Pn || 0,
    a = -T.hl;
  if (q.ai === 'lane' && P && n > 1) a -= q.odo - q.Po;
  else {
    const sp = hy2(q.vx || 0, q.vz || 0);
    if (sp < 1.2) return 1e9;
    const ux = q.vx / sp,
      uz = q.vz / sp,
      r = sp * 2.2 + 2;
    P = _Q;
    n = 2;
    P[0] = q.x - ux * T.hl;
    P[1] = q.z - uz * T.hl;
    P[2] = q.x + ux * r;
    P[3] = q.z + uz * r;
  }
  for (let j = 0; j < n - 1; j++) {
    const x0 = P[j * 2],
      z0 = P[j * 2 + 1],
      dx = P[j * 2 + 2] - x0,
      dz = P[j * 2 + 3] - z0,
      L = Math.sqrt(dx * dx + dz * dz) || 1e-6;
    for (let i = 0; i < WN_ - 1; i++) {
      const rx = UX[i],
        rz = UZ[i],
        den = rx * dz - rz * dx;
      if (den < 1e-4 && den > -1e-4) continue;
      const wx = x0 - PX[i],
        wz = z0 - PZ[i],
        t = (wx * dz - wz * dx) / den;
      if (t < 0 || t > UL[i]) continue;
      const u = (wx * rz - wz * rx) / den;
      if (u < 0 || u > 1) continue;
      const sin = Math.abs(den) / L;
      if (sin < 0.28) return 1e9;
      const cs = Math.sqrt(Math.max(0, 1 - sin * sin)),
        sm = PS[i] + t,
        so = a + u * L,
        zm = S.hl + Math.min(5, (T.hw + S.hw * cs) / sin) + 0.3,
        zo = T.hl + Math.min(5, (S.hw + T.hw * cs) / sin) + 0.3,
        A = sm - zm,
        B = so - zo;
      if (so + zo < 0 || sm + zm < 0) return 1e9;
      const inM = A < 0.15,
        inO = B < 0.15;
      let yieldTo;
      if (q.rev > 0 || (q.nb === v && v.nb !== q)) return 1e9;
      if (his) {
        if ((inM && !inO) || (q.v < 0.3 && q.stuck > 2.5)) return 1e9;
        v.yq = q;
        return Math.max(0, A - 0.35);
      }
      if (inO !== inM) yieldTo = inO;
      else if (inM)
        yieldTo = v.revT > TR.t ? true : q.revT > TR.t ? false : ((q.bk < 0 ? 1e9 : q.bk) - (v.bk < 0 ? 1e9 : v.bk) || q.id - v.id) < 0;
      else {
        if (q.red || q.hold_ > 0 || (q.v < 0.3 && q.stuck > 1.2) || v.stuck > 6 + v.nerve * 3) return 1e9;
        let tm = A / Math.max(v.v, 2) + (v.v < 0.5 ? 0.5 : 0) - crossPrio(v),
          to = B / Math.max(q.v, 2) + (q.v < 0.5 ? 0.5 : 0) - crossPrio(q);
        if (Math.abs(tm - to) > 3.4) return 1e9;
        if (v.yq === q) to -= 0.5;
        if (q.yq === v) tm -= 0.5;
        yieldTo = Math.abs(tm - to) < 0.06 ? q.id < v.id : to < tm;
      }
      if (yieldTo) {
        v.yq = q;
        return Math.max(0, A - 0.35);
      }
      if (v.yq === q) v.yq = null;
      return 1e9;
    }
    a += L;
  }
  if (v.yq === q) v.yq = null;
  return 1e9;
}
/* the bend at the end of this street, worked out once per street */
function planTurn(v) {
  const e = v.e,
    n = v.nx;
  v.pe = e;
  v.pd = v.d;
  v.pn = n;
  v.ts = 0;
  v.tv = 99;
  v.ctl = null;
  v.jn = -1;
  v.w0 = -1;
  v.stopS = e.len - 3;
  if (!n) {
    v.tv = 2.6;
    (v.cv || (v.cv = {})).ok = false;
    v.cu = -1;
    return;
  }
  laneAt(e, v.d, e.len, 0, _ra);
  laneAt(n.e, n.d, 0, 0, _rb);
  const dot = _ra.dx * _rb.dx + _ra.dz * _rb.dz,
    cr = _ra.dx * _rb.dz - _ra.dz * _rb.dx,
    nl = lanesOf(e, v.d);
  v.tv = dot > 0.94 ? 99 : lerp(v.S.hl > 3 ? 2.7 : 3.5, 10, sat((dot + 0.15) / 1.09));
  if (dot < -0.9) v.tv = 1.9;
  v.ts = dot < 0.84 ? (cr < 0 ? 1 : 2) : 0;
  /* the way through is settled before he drives in: a passenger's route if there is one, else as the street signs lead. The route may still begin with streets he has just passed in one sweep: it counts from the next one on */ const hx =
      _ra.dx,
    hz = _ra.dz,
    route = v.goal && v.goal.plan,
    at = route ? route.findIndex(w => w.e === n.e && w.d === n.d) : -1,
    pl = at > 0 ? route.slice(at) : at === 0 ? route : null;
  if (!v.rt || pl) v.rt = pl ? pl.slice(1, 6) : [];
  if (pl) {
    let i = CL.inn[n.e.i] ? 0 : -1;
    while (i >= 0 && i < v.rt.length && CL.inn[v.rt[i].e.i]) i++;
    v.rt.length = Math.min(v.rt.length, i + 1);
  }
  let q = n,
    k = v.in_,
    ix = k ? v.ix : hx,
    iz = k ? v.iz : hz;
  k = shortLink(n.e) && k < LINKMAX ? k + 1 : 0;
  for (let i = 0; i < 5; i++) {
    let w = v.rt[i];
    if (!w) {
      if (!CL.inn[q.e.i] || !(w = nextFor(v, q.e, q.d, k, ix, iz))) break;
      v.rt.push(w);
    }
    if (!k) {
      edgeAt(q.e, q.d > 0 ? q.e.len : 0, _rb);
      ix = _rb.dx * q.d;
      iz = _rb.dz * q.d;
    }
    k = shortLink(w.e) && k < LINKMAX ? k + 1 : 0;
    q = w;
  }
  v.tt = 0;
  v.mr = 1;
  if (nl > 1) {
    /* into the right lane in good time */ laneAt(q.e, q.d, 0, 0, _rb);
    const dt = hx * _rb.dx + hz * _rb.dz,
      t = dt < 0.84 ? (hx * _rb.dz - hz * _rb.dx < 0 ? 1 : 2) : 0,
      more = lanesOf(q.e, q.d) > 1 ? 1 : 0;
    v.tt = t;
    v.mr = more;
    if (t === 1) v.k = Math.max(v.k, nl - 1 - more);
    else if (t === 2) v.k = Math.min(v.k, more);
  }
  const a = SIG.at.get(dirId(e, v.d)),
    nd = v.d > 0 ? e.b : e.a;
  if (a) {
    v.ctl = a;
    v.jn = 1e6 + a.J.i;
    v.stopS = e.len - (a.e.len > 45 ? Math.max(a.back, stopLine(e, v.d)) : stopLine(e, v.d));
  } else if (!CL.inn[e.i] && CL.ext.get(CL.of[nd]) > 2) {
    v.jn = CL.of[nd];
    v.stopS = e.len - stopLine(e, v.d);
  }
  if (!(q !== n && !CL.inn[e.i] && !CL.inn[q.e.i] && planAcross(v, q))) planCurve(v);
  if (n.e === e) {
    v.tv = 2;
    v.cv.ok = false;
  } else if (v.cv.ok && !v.cv.across && v.cv.R < 40)
    v.tv = Math.min(v.tv, clamp(Math.sqrt(2.5 * v.cv.R * TR.grip) * (v.S.hl > 3 ? 0.8 : 1), 1.8, 11));
}
/* caught in the wrong lane by the queue: then he goes where his lane goes */
function fitLane(v) {
  const e = v.e,
    nl = lanesOf(e, v.d);
  let kk = 0,
    b = 1e9;
  for (let k = 0; k < nl; k++) {
    const g = Math.abs(laneX(e, v.d, k, v.s) - v.off);
    if (g < b) {
      b = g;
      kk = k;
    }
  }
  const ok = () => !v.tt || (v.tt === 1 ? kk >= nl - 1 - v.mr : kk <= v.mr);
  for (let i = 0; i < 5 && !ok(); i++) {
    const o = nextAny(v, e, v.d);
    if (!o) break;
    v.nx = o;
    v.rt = null;
    planTurn(v);
  }
  if (ok()) v.k = kk;
}
const farFrom = v => hy2(v.x - camera.position.x, v.z - camera.position.z),
  /* how far sideways he can really be by then: at speed a car moves over slowly, and not through whoever is beside him */ reachTo = (
    v,
    g,
    to,
    rl,
    rr,
  ) => {
    const r = Math.max(0, g) * v.Kd.lat * (v.v > 2.4 ? 0.9 / v.v : 0.38);
    return clamp(to - v.off, -Math.min(r, Math.max(0, rr)), Math.min(r, Math.max(0, rl)));
  };
/* how far he could go if he moved over to `to`; −1: somebody is beside him there */
let frMg = 0;
function freeAt(v, to) {
  const S = v.S,
    sh = to - v.off;
  let D = 40,
    pen = 0;
  for (let i = 0; i < nbN; i++) {
    const o = NEAR_[i],
      need = S.hw + o.w + frMg;
    if (o.g < -o.hl * 2 - S.hl * 2) continue;
    if (o.f < o.hl + S.hl + 0.3 && !o.soft) {
      if (Math.abs(sh) > 0.15 && o.l > 0 === sh > 0 && Math.abs(o.l) - o.w - S.hw - frMg * 0.6 < Math.abs(sh)) return -1;
      if (o.g < 0 && o.f < 0) continue;
    }
    if (Math.abs(o.l - sh) >= need) continue;
    if (o.soft) {
      pen += 2.4;
      continue;
    }
    if (o.f > 0) D = Math.min(D, o.g + Math.max(0, o.v) * 1.6);
  }
  return D - pen;
}
function sense(v, cd) {
  const S = v.S,
    K = v.Kd,
    e = v.e,
    far = cd > RAIL_FROM;
  if (v.pe !== e || v.pd !== v.d || v.pn !== v.nx) {
    if (v.pe === e) v.rt = null;
    planTurn(v);
  } else if (v.cu < 0 && v.cv.ok && v.s < v.cv.s0 - 3 && Math.abs(v.tOff + drift(v, v.s, e.len - v.s) - v.cv.o0) > 0.4) {
    if (!(v.cv.across && planAcross(v, v.cv.n))) planCurve(v);
  }
  const sp = v.v,
    fx = Math.sin(v.yaw),
    fz = Math.cos(v.yaw),
    rem = e.len - v.s,
    impatient = v.stuck > 4 ? sat((v.stuck - 4) / 6) : 0,
    inBend = v.cu >= 0;
  nbV = v;
  nbA = 9 + sp * 1.7 + S.hl;
  nbN = 0;
  nbFine = !far;
  let want = LSP[e.cls] * v.fac * K.sp * TR.pace;
  if (K.slow) want = 9 * K.sp * v.fac;
  const fl = floodAt(v.x, v.z);
  if (fl > 0.05) want = Math.min(want, lerp(6, 2.2, sat((fl - 0.05) / 0.2)));
  if (v.tv < 99) want = Math.min(want, Math.sqrt(v.tv * v.tv + 2 * 2.5 * Math.max(0, rem - 3.5)));
  if (inBend && v.cv.dot < 0.94) want = Math.min(want, v.tv + 0.6);
  v.want0 = want;
  if (v.nx && v.nx.e === e && !far) {
    /* a dead end */ const q = rem - S.hl - 0.8;
    if (q < 1.2 && sp < 0.5 && !v.man) return backTurn(v);
  }
  /* ---- lights and crossings ---- */ if (v.bk < 0 && v.nx && TR.closed.has(v.nx.e.i)) {
    const o = nextFor(v, e, v.d, v.in_, v.ix, v.iz);
    if (o && o.e !== v.nx.e) {
      v.nx = o;
      v.rt = null;
      planTurn(v);
    }
  }
  v.dst = v.nx && v.nx.e === e && !far ? Math.max(0, rem - S.hl - 0.8) : 1e9;
  v.red = v.line = false;
  /* he waits where his turn begins if that is before the line, or he would stand across the oncoming lane; whoever is half round goes on */ const nose =
    v.cv.ok && v.bk < 0 ? (v.cu * v.cv.L > 1.5 ? -9 : Math.min(v.stopS - v.s - S.hl, v.cv.s0 + 0.6 - v.s)) : v.stopS - v.s - S.hl;
  if (v.bk >= 0 && v.ctl && v.cu < 0 && !(v.siren > 0) && sigState(v.ctl.J, v.ctl.ph) === 0) {
    const m = v.stopS - v.s - S.hl;
    if (m > 0.2 && m > ((sp * sp) / (2 * K.b * TR.grip)) * 0.8) unbook(v);
  }
  if (nose < 24 && nose > 2 && v.fit !== e.i && v.bk < 0 && v.jn >= 0 && !v.goal && v.nx) {
    v.fit = e.i;
    if (v.tt) fitLane(v);
  }
  const cr = K.filt ? 1.9 : 0;
  if (nose > -5 - cr && v.nx && v.bk < 0) {
    const brake = (sp * sp) / (2 * K.b * TR.grip) + sp * 0.25;
    let stop = false;
    if (v.ctl) {
      const st = sigState(v.ctl.J, v.ctl.ph);
      const left = v.siren > 0; /* on a call: carefully through */
      if (left && nose < 9) want = Math.min(want, 3.6);
      if (!left && (st === 0 || (st === 1 && nose > brake * 0.75)) && nose > -2.4 - cr) {
        stop = v.red = nose < 45;
        v.creep = stop ? cr : 0;
      } else if (st === 3 && nose < 12) want = Math.min(want, 4.2);
    }
    if (
      !stop &&
      v.jn >= 0 &&
      nose < (v.ctl ? 5 + sp * 1.4 : e.cls < 2 ? 8 + sp * 1.5 : e.cls < 3 ? 5 + sp : 3.5 + sp * 0.5) &&
      ((v.lead &&
        v.lead.ai === 'lane' &&
        v.lead.e === e &&
        v.lead.d === v.d &&
        v.lead.bk < 0 &&
        v.lead.s > v.s + 0.8 &&
        v.gap < nose + 2) /* those in front first */ ||
        !bookWay(v, v.jn))
    )
      stop = true;
    v.line = stop || v.red;
    if (v.line) {
      v.dst = Math.max(0, nose + (v.red ? v.creep || 0 : 0));
      if (!v.red && v.jn >= 0 && !far && nose < 9) {
        const a = drvClear_(v);
        if (a < nose) v.dst = Math.max(0, Math.min(v.dst, a));
        if (a < -0.2 && sp < 0.3 && !(v.back_ > TR.t)) v.back_ = TR.t + 2;
      }
    }
  }
  /* ---- everything round him ---- */ const bend = myWay(v, nbA, fx, fz);
  v.nC = v.tC = 0;
  if (!v.nL) {
    v.nL = new Array(NBMAX).fill(null);
    v.tX = new Float32Array(18);
  }
  vehiclesNear(v.x + fx * nbA * 0.32, v.z + fz * nbA * 0.32, nbA * 0.68 + 4 + S.hl * 0.5, nbSee);
  if (!far) {
    for (let i = 0; i < TR.roadN; i++) {
      const o = TR.road[i];
      nbThing(o.x, o.z, o.r, o.hl, false, o.vx || 0, o.vz || 0);
    }
    if (!PL.on && !PL.dead && Math.abs(PL.y - v.y0) < 2) nbThing(PL.x, PL.z, 0.42, 0.35, false, PL.vx || 0, PL.vz || 0);
  }
  if (cd < 90)
    for (const q of [4, 9.5]) {
      const l = phGrid.at(v.x + fx * (S.hl + q), v.z + fz * (S.hl + q));
      if (l)
        for (const i of l) {
          const p = POTHOLES[i];
          if (p.d > 0.04) nbThing(p.x, p.z, p.r * 0.8, p.r, true);
        }
    }
  const bd = boundsAt(v, clamp(v.s + 3 + sp * 0.5, 0, e.len), K.filt),
    low = bd.lo,
    top = bd.hi,
    hw = e.hw;
  let base = clamp(
    laneX(e, v.d, v.k, clamp(v.s + 2, 0, e.len)) + (K.filt ? Math.sin(v.id * 2.1 + TR.t * 0.11) * 0.8 : (v.nerve - 0.5) * 0.4),
    low,
    top,
  );
  if (rem < 24 && v.ts && lanesOf(e, v.d) < 2) base = v.ts === 1 ? top : e.two ? low : base;
  /* a siren behind: to the left and slowly; your horn behind: a little to the left, please */ let give = v.aside > TR.t ? 0.5 : 0,
    pass_ = true;
  for (let i = 0; i < TR.sirN && give < 1; i++) {
    const q = TR.sir[i],
      ex = q.x - v.x,
      ez = q.z - v.z,
      f = ex * fx + ez * fz;
    if (q !== v && f < 5 && f > -50 && Math.abs(ex * fz - ez * fx) < 10 && Math.cos(q.yaw - v.yaw) > 0.3) {
      give = 1;
      pass_ = e.two || top - low > q.S.hw * 2 + 0.4;
    }
  }
  if (v.shove > TR.t) {
    give = Math.max(give, 0.5);
    want = Math.max(want, 2.4);
  }
  if (!give && cd < 40 && PL.on && IN.horn && PL.on !== v) {
    const ex = PL.on.x - v.x,
      ez = PL.on.z - v.z,
      f = ex * fx + ez * fz;
    if (f < -2 && f > -18 && Math.abs(ex * fz - ez * fx) < 2.8 && Math.cos(PL.on.yaw - v.yaw) > 0.5) {
      v.aside = TR.t + 2.6;
      give = 0.5;
    }
  }
  if (v.stopE === e && v.stopAt > v.s - 3) {
    /* he wants to the kerb: a parking space, a fare */ const q = Math.max(0, v.stopAt - v.s);
    v.dst = Math.min(v.dst, q);
    if (q < 34) {
      base = Math.min(v.stopOff, hw - S.hw);
      v.ind = v.stopOff > v.off - 0.3 ? 1 : 2;
      v.indT = 0.6;
    }
    if (q < 1.5) v.line = true;
  }
  if (give && !inBend) {
    base = top;
    /* those at the kerb go slowly, those beside them go on until they find a gap; where nobody can pass everybody drives on */ if (
      give === 1 &&
      pass_ &&
      v.off > top - 1.1
    )
      want = Math.min(want, 3.4);
  }
  const mg = K.mg * (1 - 0.7 * impatient);
  frMg = mg;
  /* ---- the nearest thing in his way; who is beside him; who cuts in; who crosses ---- */ let gap = 1e9,
    gv = 0,
    lead = null,
    rl = 9,
    rr = 9;
  v.nq = 0;
  const still = inBend || (bend && v.ts && rem < 14),
    sgap = Math.min(0.16, mg);
  for (let i = 0; i < nbN; i++) {
    const o = NEAR_[i];
    if (o.soft) continue;
    const side = Math.abs(o.l) - o.w - S.hw;
    if (o.f > -(S.hl + o.hl + 0.4 + Math.max(0, o.v - sp) * 0.4) && o.g < 0.4 && side > -0.35) {
      if (o.l > 0) rl = Math.min(rl, side - sgap);
      else rr = Math.min(rr, side - sgap);
    }
  }
  for (let i = 0; i < nbN; i++) {
    const o = NEAR_[i],
      q = o.q;
    if (o.soft) continue;
    const need = S.hw + o.w + mg,
      al = Math.abs(o.l),
      side = al - o.w - S.hw;
    if (q && o.g < 3 && o.f > -S.hl * 0.5 && side < 0.8 && v.nq < 4) {
      (v.nqL || (v.nqL = [null, null, null, null]))[v.nq++] = q;
    }
    if (!far && q && (bend || o.sn > 0.35 || q.cu >= 0) && !(q.e === e && q.d === v.d && q.cu < 0 && !inBend) && o.f > -S.hl) {
      const d = clashAhead(v, q, o.sn);
      if (d < v.dst) v.dst = d;
      if (o.sn > 0.5 && al > need * 0.8 && o.g > 0) continue;
    }
    if (
      !far &&
      q &&
      q.ai === 'lane' &&
      (inBend || bend || q.cu >= 0 || Math.abs(o.lf - o.l) > 0.3) &&
      !o.on &&
      o.g < 12 &&
      o.f > -(S.hl + o.hl)
    ) {
      const w = meetAhead(v, q);
      if (w < want) {
        want = w;
        if (w === 0) v.dst = Math.min(v.dst, Math.max(0, mtD - 0.6));
      }
    }
    if (o.g < 2 + sp * 0.9 && o.g > -o.hl * 2 - S.hl * 2) {
      /* past somebody with little room: slowly */ const sg = Math.abs(o.l - (still ? 0 : reachTo(v, o.g, v.tOff, rl, rr))) - o.w - S.hw;
      if (sg > -0.05 && sg < 0.9) want = Math.min(want, Math.max(0, o.v) + 2.4 + 8 * Math.max(0, sg));
    }
    if (o.f < -0.6 || o.g < -o.hl * 2 - S.hl) continue;
    const m = still ? 0 : reachTo(v, o.g, v.tOff, rl, rr),
      hit = o.f >= 0.3 && o.g >= -o.hl - 1 && (Math.abs(o.l - m) < need || (o.g < 2.2 && al < need - mg * 0.7));
    if (!hit) {
      /* he is coming over into my way: whoever is behind makes room */ if (
        (o.f > 0.6 || (o.f > -0.6 && q && q.id < v.id)) &&
        o.g < 7 &&
        o.v > 0.5 &&
        Math.abs(o.lf) < need - 0.3 &&
        al > Math.abs(o.lf) + 0.15
      )
        want = Math.min(want, Math.max(0.6, o.g > 1 ? o.v + 0.3 : o.v * 0.6));
      continue;
    }
    if (o.on && q && (Math.abs(o.l - m) > need * 0.78 || v.stuck > 5)) continue;
    const g = o.on && o.v < -1 ? o.g * 0.5 : o.g;
    if (g < gap) {
      gap = g;
      gv = o.on ? Math.min(0, o.v) : o.v;
      lead = o;
    }
  }
  if (!far && nbN) {
    const D = sweepWay(v, 2.5 + sp * 0.5 + (sp * sp) / (2 * K.b * TR.grip), still ? 0 : v.tOff - v.off);
    if (D < gap) {
      const q = swQ.q,
        al_ = q ? (q.vx || 0) * fx + (q.vz || 0) * fz : 0,
        sd = q ? Math.abs((q.vx || 0) * fz - (q.vz || 0) * fx) : 0;
      /* somebody who crosses far ahead will be gone by then */ if (!(sd > 1.5 && D > 5)) {
        gap = D;
        gv = al_ < -0.5 ? Math.max(-3, al_) : al_;
        lead = swQ;
      }
    }
  }
  v.oMax = v.off + rl;
  v.oMin = v.off - rr;
  /* something that will not move stands in the bend: a wider or a tighter line round it */ if (
    inBend &&
    lead &&
    gap < 7 &&
    !(lead.q && lead.q.ai === 'lane') &&
    Math.abs(lead.v) < 0.5 &&
    v.cu < 0.8
  ) {
    let bs = 99;
    const b0 = v.bo || 0;
    for (const t of [lead.l + lead.w + S.hw + mg + 0.15, lead.l - lead.w - S.hw - mg - 0.15]) {
      const b = b0 + t;
      if (Math.abs(b) > 3.6 || t > rl || -t > rr || Math.abs(b) >= bs) continue;
      const i = Math.min(WN_ - 2, 2),
        X = PX[i] + UZ[i] * (t + Math.sign(t) * S.hw),
        Z = PZ[i] - UX[i] * (t + Math.sign(t) * S.hw);
      if (blockAt(X, Z) >= 0) continue;
      bs = Math.abs(b);
      v.bt = b;
    }
  }
  /* ---- which way round it? ---- */ let to = base;
  const slow = lead && gv < want * 0.6 && gap < 9 + sp * 1.5;
  v.tT = (v.tT || 0) - v.sEv;
  if (still) to = v.tOff;
  else if (far) to = Math.abs(base - v.off) > 0.4 && freeAt(v, base) < 6 + sp * 1.3 ? clamp(v.off, low, top) : base;
  else if ((slow && !(v.red && !K.filt)) || softAhead(S)) {
    let lo = low;
    if (
      e.two &&
      lead &&
      (lead.v < 1.5 || v.siren > 0) &&
      !v.red &&
      (v.stuck > 0.8 || v.siren > 0 || !lead.q || lead.q.ai !== 'lane') &&
      rem > (v.siren > 0 ? 44 : 16)
    ) {
      /* the wrong side of the road is free: borrow it */ let clear = true;
      const cr_ = v.siren > 0 ? 31 : 20;
      vehiclesNear(v.x + fx * cr_, v.z + fz * cr_, cr_ + 6, q => {
        if (
          q !== v &&
          Math.cos(q.yaw - v.yaw) < -0.3 &&
          (q.x - v.x) * fx + (q.z - v.z) * fz > 0 &&
          Math.abs((q.vx || 0) + (q.vz || 0)) > 0.5
        )
          clear = false;
      });
      if (clear) lo = -hw * 0.62;
    }
    const cost = t => Math.abs(t - v.off) * (K.filt ? 0.9 : 1.5) + Math.abs(t - base) * 0.25 + (t < low ? 5 : 0);
    let bs = freeAt(v, v.tOff) - cost(v.tOff) + (K.filt ? 0.9 : 2.2),
      bt = v.tOff;
    const tryIt = t => {
      if (t < lo - 0.01 || t > top + 0.01) return;
      const D = freeAt(v, t);
      if (D < 0) return;
      const s = D - cost(t);
      if (s > bs) {
        bs = s;
        bt = t;
      }
    };
    tryIt(base);
    if (lead) {
      tryIt(v.off + lead.l + lead.w + S.hw + mg + 0.12);
      tryIt(v.off + lead.l - lead.w - S.hw - mg - 0.12);
    }
    if (K.filt) for (let t = lo; t <= top; t += 0.6) tryIt(t);
    else for (let q = 0, n = lanesOf(e, v.d); q < n; q++) tryIt(laneX(e, v.d, q, v.s));
    to = bt;
  } else if (v.tT > 0) to = v.tOff;
  else if (Math.abs(base - v.off) > 0.4 && freeAt(v, base) < 6 + sp * 1.3)
    /* still passing somebody: back into his lane only when there is room */ to = clamp(v.off, Math.min(low, v.tOff), top);
  if (Math.abs(to - v.tOff) > 0.3) {
    v.tT = K.filt ? 0.5 : 1.6;
    if (Math.abs(to - v.off) > 1.2 && !K.filt) {
      v.ind = to > v.off ? 1 : 2;
      v.indT = 1.8;
    }
    v.tOff = to;
  } else if (v.tT <= 0) v.tOff = to;
  /* standing in a queue at a red light is not being stuck */ if (
    lead &&
    lead.q &&
    lead.q.ai === 'lane' &&
    sp < 1.5 &&
    Math.cos(lead.q.yaw - v.yaw) > 0.6
  ) {
    const q = lead.q;
    if (v.red || v.line) v.wn = 0;
    else if (q.wn < 36) {
      if (q.red && gap < 7) {
        v.red = true;
        v.wn = q.wn + 1;
      } else if (q.line && gap < 5) {
        v.line = true;
        v.wn = q.wn + 1;
      }
    }
  } else v.wn = 0;
  v.gap = gap;
  v.gv = gv;
  v.lead = lead ? lead.q || 1 : null;
  if (v.want0 > 5 && softHit(S)) want = Math.min(want, 4.6);
  v.want = want;
  if (sp > 3 && v.ob0 > 0 && Math.abs(v.x - v.obx) + Math.abs(v.z - v.obz) > 7) {
    v.tries = 0;
    v.ob0 = 0;
  }
  drvState_(v, lead, gap, gv, want, inBend);
  if (v.state === 'Obstructed') freeHim(v, lead, cd);
}
const softAhead = S => {
    for (let i = 0; i < nbN; i++) {
      const o = NEAR_[i];
      if (o.soft && o.f > 0 && Math.abs(o.l) < S.hw + o.w) return true;
    }
    return false;
  },
  softHit = S => {
    for (let i = 0; i < nbN; i++) {
      const o = NEAR_[i];
      if (o.soft && o.f > 0 && o.g < 4 && Math.abs(Math.abs(o.l) - S.tr) < o.w + 0.12) return true;
    }
    return false;
  };

/* ---------- and drives: every step ---------- */
const RAIL_FROM = 170; /* metres: beyond that a simplified path is enough */
const _da = {},
  _db = {};
/* nobody drives into anybody: every step is tried before it is taken. Would his box, a hand's breadth larger, be inside a vehicle or a person there? A step that leads out of a touch is always free */
const TOUCH_ = 0.07;
function poseHit(v, x, z, yaw, m, tol) {
  const S = v.S,
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    hw = S.hw + m,
    hl = S.hl + m;
  for (let i = 0; i < v.nC; i++) {
    const q = v.nL[i],
      T = q.S,
      dx = q.x - x,
      dz = q.z - z,
      r = hl + T.hl + 0.8;
    if (q.gone || dx * dx + dz * dz > r * r) continue;
    const qc = Math.cos(q.yaw),
      qs = Math.sin(q.yaw);
    if (!obbObb(x, z, c, s, hw, hl, q.x, q.z, qc, qs, T.hw, T.hl)) continue;
    const d = _hit.d;
    if (obbObb(v.x, v.z, Math.cos(v.yaw), Math.sin(v.yaw), hw, hl, q.x, q.z, qc, qs, T.hw, T.hl) && _hit.d >= d - tol) continue;
    return q;
  }
  for (let i = 0; i < v.tC; i++) {
    const T = v.tX,
      X = T[i * 3] - x,
      Z = T[i * 3 + 1] - z,
      r = T[i * 3 + 2],
      f = Math.max(0, Math.abs(X * s + Z * c) - hl),
      l = Math.max(0, Math.abs(X * c - Z * s) - hw);
    if (f * f + l * l > r * r) continue;
    const X0 = T[i * 3] - v.x,
      Z0 = T[i * 3 + 1] - v.z;
    if (X * X + Z * Z > X0 * X0 + Z0 * Z0) continue;
    return 1;
  }
  return null;
}
/* how far can his whole body follow the way before it would touch somebody? The first pose that does not fit, found in steps */
const SWP = [0.5, 1.1, 1.9, 3, 4.4, 6.2, 8.6, 11.8, 15.5, 20, 25];
let swQ = null;
function poseSee(v, x, z, yaw, m, tol) {
  const S = v.S,
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    hw = S.hw + m,
    hl = S.hl + m;
  for (let i = 0; i < nbN; i++) {
    const o = NEAR_[i],
      q = o.q;
    if (o.soft) continue;
    if (!q) {
      const X = o.x - x,
        Z = o.z - z,
        f = Math.max(0, Math.abs(X * s + Z * c) - hl),
        l = Math.max(0, Math.abs(X * c - Z * s) - hw);
      if (f * f + l * l > o.w * o.w) continue;
      const X0 = o.x - v.x,
        Z0 = o.z - v.z;
      if (X * X + Z * Z > X0 * X0 + Z0 * Z0) continue;
      return o;
    }
    const T = q.S,
      dx = q.x - x,
      dz = q.z - z,
      r = hl + T.hl + 0.8;
    if (dx * dx + dz * dz > r * r) continue;
    const qc = Math.cos(q.yaw),
      qs = Math.sin(q.yaw);
    if (!obbObb(x, z, c, s, hw, hl, q.x, q.z, qc, qs, T.hw, T.hl)) continue;
    const d = _hit.d;
    if (obbObb(v.x, v.z, Math.cos(v.yaw), Math.sin(v.yaw), hw, hl, q.x, q.z, qc, qs, T.hw, T.hl) && _hit.d >= d - tol) continue;
    return o;
  }
  return null;
}
let swSh = 0,
  swR = 0.3;
const swAt = (v, d) => {
  let i = 1;
  while (i < WN_ - 2 && PS[i + 1] < d) i++;
  const t = d - PS[i],
    m = swSh ? clamp(swSh, -swR * d, swR * d) : 0,
    ux = UX[i],
    uz = UZ[i];
  return poseSee(v, PX[i] + ux * t + uz * m, PZ[i] + uz * t - ux * m, Math.atan2(ux, uz), 0.1, 0.03);
};
function sweepWay(v, reach, sh) {
  swQ = null;
  swSh = sh;
  swR = Math.min(0.36, (v.Kd.lat * 0.75) / Math.max(1, v.v));
  let a = 0;
  for (let k = 0; k < 11 && a < reach; k++) {
    const q = swAt(v, SWP[k]);
    if (q) {
      swQ = q;
      const b = (a + SWP[k]) / 2;
      return swAt(v, b) ? a : b;
    }
    a = SWP[k];
  }
  return 1e9;
}
/* two who come together at a narrow angle, round the same bend or out of two lanes into one: where will both be in the next three seconds? Whoever has the later booking, or else whoever is behind, makes room. Returns the speed at which he may go on */
const FT = [0.35, 0.7, 1.1, 1.6, 2.2, 2.9];
let mtD = 1e9;
function meetAhead(v, q) {
  mtD = 1e9;
  const P = q.P,
    n = q.Pn || 0;
  if (!P || n < 2 || q.ai !== 'lane') return 1e9;
  const S = v.S,
    T = q.S,
    sv = Math.max(v.v, 1.6),
    sq = Math.max(0, q.v),
    s0 = T.hl + q.odo - q.Po;
  for (let k = 0; k < 6; k++) {
    const t = FT[k],
      dm = sv * t;
    if (dm > PS[WN_ - 1]) return 1e9;
    let i = 1;
    while (i < WN_ - 2 && PS[i + 1] < dm) i++;
    const tm = dm - PS[i],
      mx = PX[i] + UX[i] * tm,
      mz = PZ[i] + UZ[i] * tm;
    let r = s0 + sq * t,
      j = 0,
      dx = 0,
      dz = 0,
      L = 1;
    for (; j < n - 1; j++) {
      dx = P[j * 2 + 2] - P[j * 2];
      dz = P[j * 2 + 3] - P[j * 2 + 1];
      L = Math.sqrt(dx * dx + dz * dz) || 1e-6;
      if (r <= L || j === n - 2) break;
      r -= L;
    }
    dx /= L;
    dz /= L;
    const qx = P[j * 2] + dx * r,
      qz = P[j * 2 + 1] + dz * r,
      ex = qx - mx,
      ez = qz - mz,
      rr = S.hl + T.hl + 0.9;
    if (ex * ex + ez * ez > rr * rr) continue;
    if (!obbObb(mx, mz, UZ[i], UX[i], S.hw + 0.12, S.hl + 0.2, qx, qz, dz, dx, T.hw, T.hl)) continue;
    if (
      k === 0 &&
      obbObb(v.x, v.z, Math.cos(v.yaw), Math.sin(v.yaw), S.hw + 0.12, S.hl + 0.2, q.x, q.z, Math.cos(q.yaw), Math.sin(q.yaw), T.hw, T.hl)
    )
      return 1e9;
    /* who goes first? */ let he;
    if (v.bk >= 0 && q.bk >= 0 && v.bj === q.bj && v.e !== q.e) he = q.bk < v.bk || (q.bk === v.bk && q.id < v.id);
    else if (v.bk >= 0 !== q.bk >= 0 && v.e !== q.e) he = q.bk >= 0;
    else {
      const ux = Math.sin(v.yaw) + Math.sin(q.yaw),
        uz = Math.cos(v.yaw) + Math.cos(q.yaw),
        f = (q.x - v.x) * ux + (q.z - v.z) * uz + (T.hl - S.hl) * 1.2;
      he = Math.abs(f) < 0.3 ? q.id < v.id : f > 0;
    }
    if (!he) return 1e9;
    mtD = dm;
    return sq < 0.8 ? 0 : sq * (t > 2 ? 0.92 : t > 1.2 ? 0.78 : 0.5);
  }
  return 1e9;
}
/* (the old, simpler look at the front bumper, still used for vehicles far off) */
function noseIn(v, nx, nz) {
  const S = v.S,
    hx = v.x + nx * (S.hl + 0.14),
    hz = v.z + nz * (S.hl + 0.14),
    w = S.hw * 0.94;
  for (let i = 0; i < v.nq; i++) {
    const q = v.nqL[i];
    if (!q || q.gone) continue;
    const T = q.S,
      dx = hx - q.x,
      dz = hz - q.z,
      r = T.hl + S.hw + 0.3;
    if (dx * dx + dz * dz > r * r) continue;
    const s = Math.sin(q.yaw),
      c = Math.cos(q.yaw);
    for (let k = -1; k < 2; k++) {
      const px = dx + nz * w * k,
        pz = dz - nx * w * k;
      if (Math.abs(px * s + pz * c) < T.hl + 0.05 && Math.abs(px * c - pz * s) < T.hw + 0.05) return q;
    }
  }
  return null;
}
laneAI = function (v, dt) {
  /* a jeep back from a chase, or any vehicle that others put into the traffic, has no temper yet */ if (!(v.nerve >= 0)) {
    v.nerve = rng();
    v.stuck = v.stuck || 0;
    v.honk = v.honk || 0;
    v.fac = v.fac || 0.9;
    v.off = v.off || 0;
    if (!Number.isFinite(v.tOff)) v.tOff = v.off;
  }
  const S = v.S,
    K = v.Kd || driverOf(v),
    X = v.X || hxOf(v),
    cx = v.x - camera.position.x,
    cz = v.z - camera.position.z,
    cd = Math.sqrt(cx * cx + cz * cz);
  if (!(TR.t - v.lt < 0.4) || v.aOff === undefined) {
    /* new on the road, or somebody else had the wheel until now */ v.pe = null;
    v.cu = -1;
    v.tx = v.want = v.bk = -1;
    v.rt = null;
    v.aOff = v.off;
    v.bo = v.bt = v.rev = v.stuck = v.rT = 0;
    v.oMax = 99;
    v.oMin = -99;
    v.man = null;
    v.tries = 0;
    if (v.state === 'Parked') vState(v, 'Driving');
  }
  v.lt = TR.t;
  if (v.man) {
    if (cd > RAIL_FROM + 4) v.man = null;
    else {
      v.sT -= dt;
      if (v.sT <= 0) {
        v.sT = 0.12;
        sense(v, cd);
      }
      if (v.man) {
        manStep(v, dt);
        lampsHorn(v, K, dt, cd);
        deckHeight(v, dt);
        v.y = v.y0;
        if (cd < 65) {
          rideRoad(v, X, dt);
          bodyMotion(v, 0, 0, dt);
        }
        return;
      }
    }
  }
  v.sT -= dt;
  if (v.sT <= 0 || v.want < 0) {
    v.sEv = v.sT0 || 0.1;
    v.sT0 = v.sT = cd < 55 ? 0.085 : cd < 135 ? 0.13 : cd < RAIL_FROM ? 0.17 : 0.24;
    sense(v, cd);
  } else {
    v.gap -= (v.v - v.gv) * dt;
    v.dst -= v.v * dt;
  }
  /* ---- foot ---- */ let want = v.want,
    nd = 0;
  const v0_ = v.v;
  if (v.gap < 1e8) {
    /* a car's length and a bit at a crawl, half a second and more at speed; inside that he falls back to the other's pace */ const gv =
        v.gv,
      fix = v.lead === 1 || (v.lead && v.lead.ai !== 'lane'),
      g0 = fix ? K.g0 + (K.filt ? 0.4 : 1.2) : K.g0 * (v.stuck > 4 ? 0.45 : 1),
      hd = Math.max(gv, v.v * 0.5) * K.T * (1.35 - 0.35 * TR.grip),
      g = v.gap - g0,
      cl = v.v - Math.max(-3, gv);
    if (cl > 0) nd = (cl * cl) / (2 * Math.max(0.25, v.gap - 0.2));
    want = Math.min(
      want,
      g < hd
        ? gv > 1.2
          ? Math.max(0, gv + (g - hd) * 0.5)
          : g <= 0
            ? 0
            : Math.max(0, gv) * (g / Math.max(hd, 0.1)) + g * 0.25
        : Math.sqrt(Math.max(0, gv * Math.abs(gv)) + 2 * K.b * TR.grip * 0.85 * (g - hd)),
    );
  }
  if (v.dst < 1e8) {
    nd = Math.max(nd, (v.v * v.v) / (2 * Math.max(0.2, v.dst)));
    want = Math.min(want, v.dst < 0.25 ? 0 : Math.sqrt(2 * K.b * TR.grip * 0.8 * v.dst));
  }
  const held = v.hold_ > 0;
  if (held) {
    want = 0;
    v.hold_ -= dt;
  }
  /* waiting for his turn at a crossing is no jam either, nor is standing behind such a one */ const idle =
    v.v < 0.45 &&
    !held &&
    !v.red &&
    !v.line &&
    !(v.lead && (v.lead.red || (v.lead.line && v.gap < 6)) && Math.cos(v.lead.yaw - v.yaw) > 0.6);
  if (idle) v.stuck += dt;
  else v.stuck = v.v > 1.2 ? Math.max(0, v.stuck - dt * 2.5) : v.red ? Math.max(0, v.stuck - dt) : v.stuck;
  if (v.stuck > 9 && !held) {
    /* a jam that will not loosen: squeeze past, and if nobody can see, be somewhere else */ if (
      v.stuck > 15 &&
      ((cd > 38 && !inView(v)) || (cd > RAIL_FROM && (cd > 225 || !TR.seen(v.x, v.z)))) &&
      !v.keep
    ) {
      v.gone = 1;
      TR.towed++;
      return;
    }
  }
  let ac = want > v.v ? Math.min(K.a, (want - v.v) * 2.2) : Math.max(-Math.max(3.1, Math.min(8.5, nd * 1.25 + 0.6)), (want - v.v) * 3.8);
  if (v.v < 0.05 && want < 0.15) ac = 0;
  v.v = Math.max(0, v.v + ac * dt);
  v.ac = (v.ac || 0) + (ac - (v.ac || 0)) * Math.min(1, 9 * dt);
  v.brake = ac < -0.9 || (v.v < 0.25 && want < 0.3) ? 1 : 0;
  const c = v.cv;
  /* ---- hands ---- */ const lr = K.lat * dt * sat(0.2 + v.v / 3);
  let na = v.aOff + clamp(v.tOff - v.aOff, -lr, lr);
  if (na > v.oMax) na = Math.max(v.aOff - (v.aOff - lr * 0.5 > v.oMin ? lr * 0.5 : 0), Math.min(na, v.oMax));
  else if (na < v.oMin) na = Math.min(v.aOff + (v.aOff + lr * 0.5 < v.oMax ? lr * 0.5 : 0), Math.max(na, v.oMin));
  if (cd > RAIL_FROM && !v.keep) {
    /* far away he runs on rails, but not into anybody either */ const s0 = v.s,
      u0 = v.cu,
      a0 = v.aOff,
      o0 = v.odo,
      e0 = v.e,
      d0 = v.d;
    v.aOff = v.off = na;
    const st = v.v * dt;
    v.odo += st;
    v.nb = null;
    if (v.cu >= 0) v.cu += st / c.L;
    else {
      v.s += st;
      if (c && c.ok && v.s >= c.s0) v.cu = 0;
      else if (v.s >= v.e.len - 0.05 && !(c && c.ok)) {
        v.gone = 1;
        return;
      }
    }
    v.rT = (v.rT || 0) - dt;
    if (v.cu >= 1) {
      v.s = v.e.len;
      turnInto(v, c, true);
      v.rT = 0;
    }
    let X,
      Z,
      Y = v.yaw;
    if (v.rT <= 0) {
      v.rT = v.cu >= 0 ? 0.1 : 0.22;
      wayAt(v, 0, _da);
      wayAt(v, 1.2, _db);
      const dx = _db.x - _da.x,
        dz = _db.z - _da.z,
        l = Math.sqrt(dx * dx + dz * dz) || 1;
      X = _da.x;
      Z = _da.z;
      v.dx_ = dx / l;
      v.dz_ = dz / l;
      Y = Math.atan2(dx, dz);
      v.lT = 0;
    } else {
      X = v.x + v.dx_ * st;
      Z = v.z + v.dz_ * st;
    }
    if (v.nC && (st > 0 || Math.abs(X - v.x) + Math.abs(Z - v.z) > 0.01) && poseHit(v, X, Z, Y, TOUCH_, 1e-5)) {
      /* back to where he was, unless this step has taken him into the next street: there the old place in the bend means a different one */ if (
        v.e === e0 &&
        v.d === d0
      ) {
        v.s = s0;
        v.cu = u0;
        v.aOff = v.off = a0;
        v.odo = o0;
      }
      v.v = 0;
      v.rT = 0.1;
      v.vx = v.vz = 0;
    } else {
      v.x = X;
      v.z = Z;
      v.yaw = Y;
      v.vx = v.dx_ * v.v;
      v.vz = v.dz_ * v.v;
      v.spin += st / K.wr;
    }
    v.cm = v.cu >= 0 ? v.cu * v.cv.L : 0;
    v.w = v.steer = v.pitch = v.roll = 0;
    lampsHorn(v, K, dt, cd);
    deckHeight(v, dt);
    v.y = v.y0;
    return;
  }
  v.rT = 0;
  v.aOff = na;
  if (Math.abs(v.aOff - v.off) > 1.2) v.aOff = v.off + 1.2 * Math.sign(v.aOff - v.off);
  /* he looks a good way ahead on the straight and a short one in a bend; just before it, no further into it than in it, or he cuts the corner and never meets its beginning */
  const bend = v.cu >= 0,
    into = 1.25 + v.v * 0.22 + K.hl * 0.38,
    ahead_ = 2.6 + v.v * 0.52 + K.hl * 0.75,
    look = bend ? into : c && c.ok ? Math.min(ahead_, Math.max(0, c.s0 - v.s) + into) : ahead_;
  v.lT = (v.lT || 0) - dt;
  if (v.lT <= 0) {
    v.lT = cd < 70 ? 0 : 0.06;
    wayAt(v, look, _da);
    v.tx = _da.x;
    v.tz = _da.z;
  }
  let nx = Math.sin(v.yaw),
    nz = Math.cos(v.yaw);
  v.nb = null;
  let mv = v.v;
  if (v.rev > 0) {
    v.rev -= dt;
    mv = -0.8;
    v.v = 0;
    v.brake = 0;
  }
  const dx = v.tx - v.x,
    dz = v.tz - v.z,
    da = wrapA(Math.atan2(dx, dz) - v.yaw),
    wb = K.L,
    st = clamp(Math.atan2(2 * wb * Math.sin(da), Math.max(2, Math.sqrt(dx * dx + dz * dz))), -K.lock, K.lock);
  v.steer += (st - v.steer) * Math.min(1, (v.v < 2 ? 5 : 9) * dt);
  const w = (mv * Math.tan(v.steer)) / wb;
  let yw = v.yaw + w * dt;
  if ((da > 2 || da < -2) && v.v < 2.2) {
    /* turning round in a dead end */ yw += Math.sign(da) * dt * 0.8;
    v.v = Math.min(v.v, 1.6);
  }
  if (yw !== v.yaw) {
    nx = Math.sin(yw);
    nz = Math.cos(yw);
  }
  let xn = v.x + nx * mv * dt,
    zn = v.z + nz * mv * dt;
  if (mv > 0.9 && (v.nC || v.tC)) {
    let d = (mv * mv) / 15 + 0.06,
      q = poseHit(v, xn + nx * d, zn + nz * d, yw, TOUCH_ + 0.02, 1e-3);
    if (q && q !== 1) {
      const a = Math.max(0, (q.vx || 0) * nx + (q.vz || 0) * nz),
        c = Math.max(0, mv - a);
      if (a > 0.4) {
        d = (c * c) / 15 + 0.06;
        q = poseHit(v, xn + nx * d, zn + nz * d, yw, TOUCH_ + 0.02, 1e-3);
      }
    }
    if (q) {
      v.v = Math.min(v.v, Math.max(0, v0_ - 8.5 * dt));
      v.brake = 1;
    }
  }
  if ((v.nC || v.tC) && (mv || w)) {
    const q = poseHit(v, xn, zn, yw, TOUCH_, 1e-5);
    let sd_ = false;
    if (q && q !== 1 && mv > 0.4) {
      const ex = q.x - v.x,
        ez = q.z - v.z,
        C = Math.cos(v.yaw),
        Q = Math.sin(v.yaw),
        l = ex * C - ez * Q,
        y2 = v.yaw - Math.sign(l) * Math.min(0.9 * dt, 0.03);
      if (Math.abs(l) > (v.S.hw + q.S.hw) * 0.75) {
        const X = v.x + Math.sin(y2) * mv * dt,
          Z = v.z + Math.cos(y2) * mv * dt;
        if (!poseHit(v, X, Z, y2, TOUCH_ * 0.5, 1e-4)) {
          sd_ = true;
          yw = y2;
          xn = X;
          zn = Z;
          nx = Math.sin(y2);
          nz = Math.cos(y2);
          v.tOff = v.off - Math.sign(l) * 0.12;
          v.aOff = v.off;
          v.tT = 0.8;
        }
      }
    }
    if (q && !sd_) {
      if (TR.onStop) TR.onStop(v, q);
      if (q !== 1) v.nb = q;
      const a = q === 1 ? 0 : Math.max(0, (q.vx || 0) * nx + (q.vz || 0) * nz);
      v.v = Math.min(v.v, a);
      mv = 0;
      yw = v.yaw;
      xn = v.x;
      zn = v.z;
      if (v.rev > 0) v.rev = 0;
    }
  }
  v.yaw = yw;
  v.x = xn;
  v.z = zn;
  v.vx = nx * mv;
  v.vz = nz * mv;
  v.w = 0;
  v.spin += (mv / K.wr) * dt;
  v.odo += mv * dt;
  if (bend && v.bt) {
    v.bo = (v.bo || 0) + clamp(v.bt - (v.bo || 0), -lr, lr);
  }
  /* ---- where on the way is that ---- */ if (bend && c.ok) {
    /* on the bend: nearest point of the curve, one step at a time */ v.cu += (mv * dt) / c.L;
    /* measured on the last piece of the bend at most: beyond its end there is no direction, and a car that came round a hand's breadth early never left it */ const u =
      Math.min(v.cu, 0.96);
    bezAt(c, u, _db);
    bezAt(c, u + 0.04, _ra);
    const tx = _ra.x - _db.x,
      tz = _ra.z - _db.z,
      l2 = tx * tx + tz * tz + 1e-9;
    v.cu += clamp(u - v.cu + (((v.x - _db.x) * tx + (v.z - _db.z) * tz) / l2) * 0.04, -0.03, 0.06);
    if (v.cu < 0) v.cu = 0;
    v.s = lerp(Math.min(c.s0, v.e.len), v.e.len, sat(v.cu));
    v.off = c.o1;
    /* who has driven further than the bend is long and looks the right way, or has gone half round it once more, has missed its end: on into the next street all the same */ v.cm +=
      mv * dt;
    const past = v.cm - c.L;
    if (v.cu >= 1 || (past > 2 && nx * c.wx + nz * c.wz > 0.6) || past > c.L * 0.5 + 6) turnInto(v, c);
  } else {
    v.cm = 0;
    v.pT = (v.pT || 0) - dt;
    if (v.pT <= 0) {
      v.pT = cd < 90 ? 0 : 0.1;
      const s0 = clamp(v.s, 0, v.e.len);
      laneAt(v.e, v.d, s0, 0, _db);
      const ex = v.x - _db.x,
        ez = v.z - _db.z;
      v.s = s0 + clamp(ex * _db.dx + ez * _db.dz, -20, 14);
      v.off = ex * _db.dz - ez * _db.dx;
      if (v.s < s0 - 19 /* a bend may end up to 15 m short of the next street */) v.gone = 1;
    } else v.s += mv * dt;
    if (c && c.ok && (v.s >= c.s0 - 0.02 || (v.s > c.s0 - 4 && nx * c.ux + nz * c.uz < 0.7 && nx * c.wx + nz * c.wz > c.dot + 0.2)))
      v.cu = 0;
    else if (v.s >= v.e.len - 0.05 && !(c && c.ok)) {
      if (!v.nx) {
        v.gone = 1;
        return;
      }
      planTurn(v);
      if (!v.cv.ok) {
        v.gone = 1;
        return;
      }
      v.cu = 0;
    }
  }
  lampsHorn(v, K, dt, cd);
  deckHeight(v, dt);
  v.y = v.y0;
  if (cd < 65) {
    rideRoad(v, X, dt);
    bodyMotion(v, v.ac, w * v.v, dt);
  } else {
    v.pitch = 0;
    v.roll = K.two ? damp(v.roll, -Math.atan2(w * v.v, 9.8), 6, dt) : 0;
  }
};
function lampsHorn(v, K, dt, cd) {
  v.indT -= dt;
  if (v.flash > 0) {
    v.flash -= dt;
    v.lights = v.flash > 0 && v.flash % 0.36 < 0.18 ? 0 : 1;
  }
  v.turn = v.haz
    ? 1 + (fxr() < 0.5 ? 1 : 0) /* both sides: to the eye they blink together */
    : v.ts && (v.cu >= 0 || v.e.len - v.s < 30)
      ? v.ts
      : v.indT > 0
        ? v.ind
        : 0;
  v.honk -= dt;
  if (cd < 90) hornTemper(v, K, dt);
}
function deckHeight(v, dt) {
  if (v.e.cls === 6) {
    const sb = v.d > 0 ? v.s : v.e.len - v.s;
    v.y0 = bridgeY(clamp(sb, 0, BR.L));
    v.pitch0 = -Math.atan((bridgeY(sb + 2) - bridgeY(sb - 2)) / 4) * v.d;
  } else if (v.y0 || v.pitch0) {
    v.y0 = Math.abs(v.y0) < 0.002 ? 0 : damp(v.y0, 0, 8, dt);
    v.pitch0 = Math.abs(v.pitch0 || 0) < 1e-4 ? 0 : damp(v.pitch0, 0, 6, dt);
  }
}
/* where next? Somebody who is after you (v.rage, see 14o) takes the street that leads your way */
function onward(v) {
  if (!(v.rage > 0)) return nextFor(v, v.e, v.d, v.in_, v.ix, v.iz);
  let b = -9,
    r = null;
  const n = v.d > 0 ? v.e.b : v.e.a;
  for (const q of OUT[n]) {
    if ((q.e === v.e && OUT[n].length > 1) || TR.closed.has(q.e.i)) continue;
    laneAt(q.e, q.d, 0, 0, _ga);
    const dx = PL.x - _ga.x,
      dz = PL.z - _ga.z,
      k = (dx * _ga.dx + dz * _ga.dz) / (hy2(dx, dz) || 1);
    if (k > b) {
      b = k;
      r = q;
    }
  }
  return r || nextAny(v, v.e, v.d);
}
/* round the corner: the new street is his now */
function turnInto(v, c, rail) {
  const n = c.n;
  if (!v.in_) {
    v.ix = c.ux;
    v.iz = c.uz;
  }
  v.in_ = shortLink(n.e) && v.in_ < LINKMAX ? v.in_ + 1 : 0;
  v.e = n.e;
  v.d = n.d;
  v.s = c.s1;
  if (rail) v.off = c.o2;
  else {
    laneAt(v.e, v.d, clamp(v.s, 0, v.e.len), 0, _db);
    v.off = (v.x - _db.x) * _db.dz - (v.z - _db.z) * _db.dx;
    if (hy2(v.x - _db.x, v.z - _db.z) > 30) v.gone = 1;
  }
  v.aOff = clamp(v.off, -v.e.hw, v.e.hw);
  v.k = c.k2;
  v.tOff = laneX(v.e, v.d, v.k, clamp(v.s, 0, v.e.len));
  v.cu = -1;
  if (!CL.inn[v.e.i]) v.bk = -1;
  if (c.across) v.rt = null;
  v.nx = v.rt && v.rt.length ? v.rt.shift() : onward(v);
  if (!CL.inn[v.e.i] && !CL.inn[v.nx ? v.nx.e.i : 0]) v.rt = null;
  v.lT = 0;
  v.bo = v.bt = 0;
  v.sT = Math.min(v.sT, 0.03);
  v.oMax = 99;
  v.oMin = -99;
  planTurn(v);
}
const inView = v => {
  const dx = v.x - camera.position.x,
    dz = v.z - camera.position.z,
    d = hyp(dx, dz) || 1;
  return (dx * camF.x + dz * camF.z) / d > 0.35;
};
/* near you the wheels find every pothole too: a jolt through the springs is all it takes */
function rideRoad(v, X, dt) {
  if (v.v < 1 || v.e.cls === 6) return;
  const c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    W = X.W,
    i = (v.rw = ((v.rw || 0) + 1) % X.nw),
    q = W[i],
    d = dipAt(v.x + q[0] * c + q[1] * s, v.z - q[0] * s + q[1] * c),
    k = d * Math.min(v.v, 10) * dt * 34;
  if (d > 0) {
    v.pv += (q[1] > 0 ? 1 : -1) * k * 1.3;
    if (q[0]) v.rv -= Math.sign(q[0]) * k * 1.6;
    if (d > 0.03 && !v.hitP) {
      v.hitP = 1;
      if (farFrom(v) < 35 && SND.susp) SND.susp(v, d * 9);
    }
  } else if (i === 0) v.hitP = 0;
  v.rv += Math.sin(v.x * 1.7 + v.z * 1.3) * dt * 0.1 * Math.min(1, v.v / 8);
}
/* the horn has reasons: somebody in front who should be moving, somebody in the road, and now and then only to say "I am here" */
function hornTemper(v, K, dt) {
  if (v.honk > 0 || !K.hon || v.hold_ > 0) return;
  const L = v.lead;
  let p = 0;
  if (L && v.v < 0.8 && v.gap < 6 && !v.red) p = v.stuck > 1.1 ? 0.6 : v.line ? 0.09 : 0;
  else if (L === 1 && v.gap < 9 && v.v > 2) p = 2.2;
  else if (L && L.ai === 'lane' && v.v > 2.5 && v.want0 > v.v * 1.5 && v.gap < 8) p = 0.06;
  else if (v.v > 4 && Math.abs(v.tOff - v.off) > 0.7) p = 0.12;
  /* passing: here I come */ if (v.ctl && !v.red && v.v < 0.5 && v.gap < 4 && v.stuck > 0.5) p = Math.max(p, 1.2);
  if (p && rng() < p * K.hon * dt * (0.5 + v.nerve)) {
    v.honk = 2.2 + rng() * 4.5;
    SND.horn3D(v);
  }
}

/* ---------- once a second or so: the hour, the weather, how many ---------- */
function trafficTick(dt) {
  TR.t += dt;
  if (!TR.rasta) roadThings();
  sigStep(dt);
  TR.tick -= dt;
  const R = TR.road,
    ob = i => R[i] || (R[i] = { x: 0, z: 0, r: 0, hl: 0, vx: 0, vz: 0 });
  let n = 0;
  for (const p of PEDS)
    if (p.st !== 'sit' && (p.cross || !p.onWalk) && !p.inV && Math.abs(p.x - camera.position.x) + Math.abs(p.z - camera.position.z) < 280) {
      const o = ob(n++),
        w = p.st === 'walk' || p.st === 'run' ? Math.min(3, p.sp || 0) : 0;
      o.x = p.x;
      o.z = p.z;
      o.r = p.st === 'down' ? 0.7 : 0.36;
      o.hl = 0.4;
      o.vx = Math.sin(p.yaw) * w;
      o.vz = Math.cos(p.yaw) * w;
    }
  for (const a of ANM.fixed)
    if (a.road) {
      const o = ob(n++);
      o.x = a.x;
      o.z = a.z;
      o.r = 0.62;
      o.hl = 1.15;
      o.vx = o.vz = 0;
    }
  for (const a of TR.extra) {
    const o = ob(n++);
    o.x = a.x;
    o.z = a.z;
    o.r = a.r;
    o.hl = a.hl;
    o.vx = o.vz = 0;
  }
  /* a police roadblock: every barrier, and the spikes in the gap. Nobody but you would drive over those */ if (
    typeof LAWGEAR !== 'undefined' &&
    LAWGEAR.rb
  )
    for (const B of LAWGEAR.rb) {
      if (Math.abs(B.x - camera.position.x) + Math.abs(B.z - camera.position.z) > 330) continue;
      for (const b of B.bars)
        if (b.on && !b.dyn) {
          const o = ob(n++);
          o.x = b.x;
          o.z = b.z;
          o.r = 0.95;
          o.hl = 0.3;
          o.vx = o.vz = 0;
        }
      if (B.sp && B.sp.on)
        for (const u of [-0.95, 0.95]) {
          const o = ob(n++);
          o.x = B.sp.x + B.sp.c * u;
          o.z = B.sp.z - B.sp.s * u;
          o.r = 0.85;
          o.hl = 0.3;
          o.vx = o.vz = 0;
        }
    }
  TR.roadN = n;
  if (TR.tick <= 0) {
    TR.tick = 0.8;
    trafficWant();
  }
}
/* a job, a passenger or a race: the city makes a little room */ const yourJob = () =>
  !!(GAME.active || (typeof FARE !== 'undefined' && FARE.st === 2) || (typeof RACE !== 'undefined' && RACE.on));
/* dense, but it has to flow: when everything near you has come to a crawl, fewer drivers come this way, and some of those standing out of sight turn off elsewhere */
function trafficWant() {
  const lv = Q.level,
    rain = WX.rain;
  TR.hour = DAY.h;
  TR.pace = 1 - 0.16 * rain;
  {
    const w = GU.uWet ? sat(GU.uWet.value) : rain;
    TR.grip = 1 - 0.28 * Math.max(w, rain);
  }
  for (const [k, t] of TR.shut) if (t < TR.t) TR.shut.delete(k);
  TR.dens = flowAt(TR.hour) * [0.45, 0.72, 1, 1.22][lv] * (1 + 0.12 * rain);
  for (const k in liveOf) liveOf[k] = 0;
  let w = 0,
    n = 0,
    sum = 0;
  for (const v of VEHS) {
    liveOf[v.type] = (liveOf[v.type] || 0) + 1;
    if (v.ai === 'lane') {
      n++;
      sum += v.v;
    }
  }
  for (const e of TR.streets) w += wantOn(e) * (e.two ? 2 : 1);
  if (n > 20) {
    const q = sum / n;
    TR.ease = clamp(TR.ease + (q < 3.3 ? -0.012 : q > 4.2 ? 0.01 : 0), 0.66, 1);
  }
  const want = (LIMITS.veh[lv] = Math.max(
    6,
    Math.round(Math.min([48, 88, 150, 190][lv] * Math.min(1, flowAt(TR.hour)), w) * TR.ease * (yourJob() ? 0.45 : 1)),
  ));
  if (n > want * tune.traffic + 3)
    for (let i = 0; i < 12; i++) {
      const v = VEHS[Math.floor(rng() * VEHS.length)];
      if (v.ai === 'lane' && !v.keep && !v.goal && v.v < 1 && farFrom(v) > 110 && !inView(v)) {
        v.gone = 1;
        break;
      }
    }
}
populate = (old =>
  function (px, pz, dt, view, first) {
    nearLanes(px, pz, first);
    if (first) trafficWant();
    old(px, pz, dt, view, first);
    if (first) return;
    let n = 0;
    for (const v of VEHS) if (v.ai === 'lane' || v.ai === 'dyn') n++;
    const miss = LIMITS.veh[Q.level] * tune.traffic - n;
    for (let i = 0, t = Math.min(40, miss * 4); i < t; i++) spawnTraffic(px, pz, 95, 250, view);
  })(populate);
/* a cow stands or lies at the edge of the road, chews, and everybody drives round her */
function strayCows() {
  const R = RNG(4711),
    L = MAP.edges.filter(
      e =>
        ((e.cls === 2 || e.cls === 3) && e.len > 70 && !TR.closed.has(e.i) && [ZN.bazaar, ZN.opera].includes(zoneOf(e))) ||
        (e.cls === 2 && e.len > 90 && hash(e.i * 7) < 0.25),
    ),
    P = [];
  for (let t = 0; t < 900 && P.length < 18 && L.length; t++) {
    const e = L[Math.floor(R() * L.length)],
      s = e.len * R.r(0.35, 0.65),
      w = widthAt(e, 1, s),
      sd = R.b(0.5) ? 1 : -1,
      off = sd > 0 ? w.l - 0.95 : -(w.r - 0.95);
    if (w.l + w.r < 6.4 || Math.abs(off) < 1.4) continue;
    const o = laneAt(e, 1, s, off, {});
    if (blockAt(o.x, o.z) >= 0 || P.some(q => hy2(q.x - o.x, q.z - o.z) < 210) || distSolid(o.x, o.z, 1)) continue;
    const yaw = Math.atan2(o.dx, o.dz) + (R.b(0.5) ? PI : 0) + R.r(-0.35, 0.35);
    ANM.fixed.push({
      k: 'cow',
      x: o.x,
      z: o.z,
      y: 0,
      yaw,
      st: R.b(0.4) ? 'lie' : 'idle',
      t: R() * 9,
      sp: 0,
      sc: R.r(0.92, 1.02),
      des: R.b(0.6) ? R.r(0.75, 1) : R.r(0, 0.25),
      tint: R.p([
        [1.0, 0.95, 0.86],
        [0.74, 0.7, 0.66],
        [0.95, 0.82, 0.66],
        [0.9, 0.9, 0.9],
      ]),
      snd: 6 + R() * 30,
      fixed: true,
      road: 1,
    });
    addSolid(o.x, o.z, 0.34, 0.95, yaw, 1.3);
    P.push({ x: o.x, z: o.z });
  }
  return P;
}
if (typeof placeCattle === 'function')
  placeCattle = (old =>
    function () {
      old();
      strayCows();
    })(placeCattle);
HOOK.load.push(findJunctions, closeWrong, findRings);
