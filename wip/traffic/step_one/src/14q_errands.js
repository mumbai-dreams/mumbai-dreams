/* ============================================================
   14q  ERRANDS: nobody drives about for nothing. A taxi looks for a fare and then takes him somewhere, a bus runs its line, a lorry goes from the docks to the markets,
        a rider has parcels to drop, a car drives home. Each picks the street at every corner that brings him nearer to his place, by the time it takes on the
        network as it may be driven (one-way streets, closed streets, jams). There he stops, parks or sets out again
        v.job = { k, h: the place, T: seconds to it from the end of every street and direction (dirId), txt }.
       A car of the story may carry v.job = 1 instead: it has no errand and is left alone
   ============================================================ */
/* name, x, z, what it is: station, market, office, home, leisure, dock, hospital */
const PLACES_ = [
  ['CSMT', 1010, -440, 's'],
  ['Churchgate', 258, 150, 's'],
  ['Flora Fountain', 690, 285, 'o'],
  ['Horniman Circle', 1172, 350, 'o'],
  ['Ballard Estate', 1480, -120, 'd'],
  ['Crawford Market', 1036, -1308, 'm'],
  ['Mohammed Ali Road', 560, -1500, 'm'],
  ['Kalbadevi', 300, -1150, 'm'],
  ['Girgaon', -160, -1800, 'h'],
  ['Chowpatty', -1450, -2230, 'l'],
  ['Marine Drive', -100, -420, 'l'],
  ['Regal Circle', 790, 1010, 'l'],
  ['Colaba Causeway', 850, 1330, 'm'],
  ['Cuffe Parade', 300, 1700, 'h'],
  ['Nariman Point', -60, 900, 'o'],
  ['Malabar Hill', -2640, -2080, 'h'],
  ['the hospital by CSMT', 1010, -700, 'c'],
  ['the hospital on Marine Lines', 356, -640, 'c'],
  ['the eastern docks', 1560, -1500, 'd'],
  ['Byculla', 700, -2700, 'h'],
  ['Lalbaug', 1500, -3000, 'm'],
];
/* which kind of place each kind of vehicle goes to, one letter drawn at random */
const GOES = {
  taxi: 'sssmlloohc',
  auto: 'smmhl',
  bus: 'ssolhm',
  truck: 'dddmm',
  tanker: 'dhm',
  tempo: 'mmdmh',
  delivery: 'hhomo',
  scooter: 'homls',
  bike: 'ohmls',
  hatch: 'hhools',
  sedan: 'hools',
  suv: 'hhlos',
  luxe: 'hlo',
  ambulance: 'c',
};
const ERR = { hubs: null, C: null, P: null, IN: null, ways: 0, H: [], V: [], t: 1, stops: 0, done: 0, n: 0, ver: 0, shut: NaN };
/* what the choice at a corner makes rarer by a factor (CHOICE, 14h) costs on the map the seconds that weigh as much there */
const errSec = f => -CHOICE.slack * Math.log(f),
  /* seconds for a street, with the corner at its end; lanes and the gaps in dividers count more, nobody should take them as a short cut */
  errCost = e => (e.len / LSP[e.cls] + 2.5) * (e.cls === 4 ? 3 : e.cls === 5 ? 2 : 1);
/* the network as it is driven: what each street costs, and from which streets one can turn into it. Nobody turns round on the spot except in a dead end, hardly anybody takes a hairpin */
function errNet() {
  const E = MAP.edges,
    n = E.length * 2,
    o = {},
    dir = new Float32Array(n * 4);
  ERR.C = new Float32Array(n).fill(1e9);
  ERR.P = Array.from({ length: n }, () => []);
  ERR.IN = Array.from({ length: OUT.length }, () => []);
  for (const e of E) {
    if (e.name && MAP.names[e.name] === 'x') continue;
    for (const d of e.two ? [1, -1] : [1]) {
      const q = dirId(e, d);
      ERR.ways++;
      ERR.C[q] = errCost(e) + (DEG[d > 0 ? e.b : e.a] < 2 ? errSec(CHOICE.deadEnd) : 0);
      ERR.IN[d > 0 ? e.b : e.a].push(q);
      edgeAt(e, d > 0 ? 0 : e.len, o);
      dir[q * 4] = o.dx * d;
      dir[q * 4 + 1] = o.dz * d;
      edgeAt(e, d > 0 ? e.len : 0, o);
      dir[q * 4 + 2] = o.dx * d;
      dir[q * 4 + 3] = o.dz * d;
    }
  }
  for (let k = 0; k < OUT.length; k++)
    for (const w of OUT[k]) {
      const q = dirId(w.e, w.d);
      if (ERR.C[q] > 5e8) continue;
      for (const p of ERR.IN[k]) {
        if (p >> 1 === q >> 1 && OUT[k].length > 1) continue;
        const dot = dir[p * 4 + 2] * dir[q * 4] + dir[p * 4 + 3] * dir[q * 4 + 1];
        ERR.P[q].push(p, dot < -0.55 ? errSec(CHOICE.hairpin) : 0);
      }
    }
}
/* the same streets closed as the last time? If not, all maps are out of date */
function errShut() {
  let k = TR.closed.size;
  for (const i of TR.closed) k = (k + Math.imul(i + 1, 0x9e3779b1)) | 0;
  if (k === ERR.shut) return;
  ERR.shut = k;
  ERR.ver++;
}
function errHubs() {
  errNet();
  errShut();
  ERR.hubs = PLACES_.map(([n, x, z, k]) => ({ n, k, x, z, F: {} })).filter(h => errMap(h, 9));
  /* those for buses and lorries as well, while the game is loading */ for (const h of ERR.hubs)
    for (const k of [DRIVER.bus.cls, DRIVER.truck.cls]) errMap(h, k);
}
/* the map to a place for those who keep to streets of class top and better, F[top]. It ends at the nearest corner, on a street that suits them, which the rest of the town can reach: some pockets have a way out but none in */
function errMap(h, top) {
  const no = new Set(),
    make = node => errFill({ top, node, x: MAP.nx[node], z: MAP.nz[node], ver: 0, T: new Float32Array(ERR.C.length) });
  for (let i = 0; i < 9; i++) {
    const q = nearestEdge(h.x, h.z, 420, e => e.cls < 4 && !tooSmall(e, top) && !TR.closed.has(e.i) && !no.has(e.i));
    if (!q) break;
    no.add(q.e.i);
    for (const node of [q.e.b, q.e.a]) {
      const f = make(node);
      let r = 0;
      for (let j = 0; j < f.T.length; j++) if (f.T[j] < 5e8) r++;
      if (r > ERR.ways / 2) return (h.F[top] = f);
    }
  }
  /* no big street near: he goes where the others go */ return top > 8 ? null : (h.F[top] = make(h.F[9].node));
}
/* the map as the streets are open now. It stays the same list when they change, so everybody on the way there has the new times at once */
function errField(h, top = 9) {
  const f = h.F[top] || errMap(h, top);
  return f.ver === ERR.ver ? f : errFill(f);
}
/* seconds to a place, outward from it against the direction of travel */
function errFill(f) {
  const E = MAP.edges,
    T = f.T.fill(1e9),
    small = errSec(CHOICE.small),
    H = ERR.H,
    V = ERR.V,
    put = (t, q) => {
      let i = n++;
      while (i) {
        const p = (i - 1) >> 1;
        if (H[p] <= t) break;
        H[i] = H[p];
        V[i] = V[p];
        i = p;
      }
      H[i] = t;
      V[i] = q;
    };
  let n = 0;
  f.ver = ERR.ver;
  for (const q of ERR.IN[f.node]) {
    T[q] = 0;
    put(0, q);
  }
  while (n) {
    const t = H[0],
      q = V[0],
      lt = H[--n],
      lq = V[n];
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= n) break;
      if (c + 1 < n && H[c + 1] < H[c]) c++;
      if (H[c] >= lt) break;
      H[i] = H[c];
      V[i] = V[c];
      i = c;
    }
    H[i] = lt;
    V[i] = lq;
    if (t > T[q] + 0.01 /* stored with fewer digits */) continue;
    const e = E[q >> 1];
    if (TR.closed.has(e.i)) continue;
    const c = t + ERR.C[q] + (tooSmall(e, f.top) ? small : 0),
      P = ERR.P[q];
    for (let j = 0; j < P.length; j += 2) {
      const p = P[j],
        x = c + P[j + 1];
      if (x < T[p] - 1e-3) {
        T[p] = x;
        put(x, p);
      }
    }
  }
  return f;
}
/* a new errand. Of a few places that suit him he takes one that lies more or less ahead, so nobody has to turn on the spot */
function errand(v) {
  const g = GOES[v.type];
  if (!g || !v.e) return;
  const q = dirId(v.e, v.d),
    top = topOf_(v),
    old = v.job && v.job.h;
  let best = null,
    bs = 1e9;
  for (let i = 0; i < 5; i++) {
    const k = g[Math.floor(rng() * g.length)],
      L = ERR.hubs.filter(h => h.k === k && h !== old);
    if (!L.length) continue;
    const h = L[Math.floor(rng() * L.length)],
      f = errField(h, top),
      t = f.T[q];
    if (t > 5e8 || t < 22) continue;
    /* how much longer it takes than as the crow flies */ const s = t - hyp(f.x - v.x, f.z - v.z) / 9 + rng() * 9;
    if (s < bs) {
      bs = s;
      best = h;
    }
  }
  if (!best) {
    v.job = null;
    return;
  }
  ERR.n++;
  const t = v.type,
    cab = t === 'taxi' || t === 'auto',
    drop = t === 'delivery' || (t === 'scooter' && rng() < 0.3) || ((t === 'tempo' || t === 'truck') && rng() < 0.6);
  v.job = {
    k: cab ? 'cab' : t === 'bus' ? 'line' : drop ? 'drop' : 'trip',
    h: best,
    T: errField(best, top).T,
    from: old,
    t: drop ? 14 + rng() * 60 : 1e9,
    st: 0,
    txt: cab
      ? v.fare
        ? 'fare to ' + best.n
        : 'looking for a fare towards ' + best.n
      : t === 'bus'
        ? 'line to ' + best.n
        : drop
          ? (S_BIG(v) ? 'goods' : 'parcels') + ' for ' + best.n
          : 'to ' + best.n,
  };
}
const S_BIG = v => v.S.hl > 2;
/* a stop at the kerb on the way: a parcel, a sack, a crate. Not where it would shut the street, not close to a corner */
function errStop(v) {
  const J = v.job,
    e = v.e;
  if (v.stopE || v.hold_ > 0 || v.cu >= 0 || v.bk >= 0 || CL.inn[e.i] || e.cls > 3 || e.len - v.s < 46 || v.s < 6 || v.v < 2) return false;
  const s = v.s + 16 + v.v * 1.6,
    w = widthAt(e, v.d, s),
    big = S_BIG(v);
  if (big && lanesOf(e, v.d) < 2 && !(e.two && w.l > 4.6)) return false;
  if (e.len - s < 22) return false;
  v.stopE = e;
  v.stopAt = s;
  v.stopOff = w.l - v.S.hw - 0.14;
  J.st = 1;
  J.w = 0;
  ERR.stops++;
  return true;
}
function errTick(dt) {
  if ((ERR.t -= dt) > 0) return;
  ERR.t = 0.5;
  if (!ERR.hubs) errHubs();
  errShut();
  let fields = 0;
  for (const v of VEHS) {
    if (v.ai !== 'lane' || v.goal || v.script || v.cop || v.act_) continue;
    const J = v.job;
    if (!J) {
      if (GOES[v.type] && fields++ < 6) errand(v);
      continue;
    }
    /* a car of the story has its own business */ if (!J.T) continue;
    const top = topOf_(v),
      f = J.h.F[top];
    /* streets were closed or opened: a few maps at a time */ if (f.ver !== ERR.ver && fields++ < 3) errFill(f);
    const q = dirId(v.e, v.d),
      d = J.T[q];
    if (J.st === 1) {
      J.w += 0.5;
      if (v.stopE !== v.e || J.w > 22 || !v.stopE) {
        v.stopE = null;
        v.stopAt = 0;
        J.st = 0;
        J.t = 20 + rng() * 40;
        continue;
      }
      if (v.v < 0.2 && Math.abs(v.stopAt - v.s) < 1.8) {
        v.hold_ = S_BIG(v) ? 9 + rng() * 12 : 5 + rng() * 7;
        v.stopE = null;
        v.stopAt = 0;
        J.st = 0;
        J.t = 35 + rng() * 90;
        ERR.done++;
        v.ind = 1;
        v.indT = 1.2;
      }
      continue;
    }
    if (J.k === 'drop' && (J.t -= 0.5) < 0 && farFrom(v) < 190 && !yourJob()) {
      if (!errStop(v)) J.t = 2;
      continue;
    }
    /* there, or as good as there: the bus goes back the way it came, everybody else has something new to do */ if (
      d < 14 ||
      d > 5e8 ||
      hyp(f.x - v.x, f.z - v.z) < 45
    ) {
      ERR.done++;
      if (J.k === 'line' && J.from && errField(J.from, top).T[q] < 5e8) {
        const h = J.from;
        v.job = { k: 'line', h, T: errField(h, top).T, from: J.h, t: 1e9, st: 0, txt: 'line to ' + h.n };
      } else errand(v);
    } else if (J.k === 'cab' && !!v.fare !== (J.txt[0] === 'f'))
      J.txt = v.fare ? 'fare to ' + J.h.n : 'looking for a fare towards ' + J.h.n;
  }
}
HOOK.load.push(errHubs);
HOOK.sim.push(errTick);
