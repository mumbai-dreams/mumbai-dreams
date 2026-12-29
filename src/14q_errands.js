/* ============================================================
   14q  ERRANDS: nobody drives about for nothing. A taxi looks for a fare and then takes him somewhere, a bus runs its line, a lorry goes from the docks to the markets,
        a rider has parcels to drop, a car drives home. Each picks the street at every corner that brings him nearer to his place, by the time it takes on the
        network as it may be driven (one-way streets, closed streets, jams). There he stops, parks or sets out again
        v.job = { k, h: the place, D: seconds to it from every corner, txt }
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
const ERR = { hubs: null, inn: null, t: 1, stops: 0, done: 0, n: 0 };
function errHubs() {
  const N = MAP.nx.length;
  ERR.inn = Array.from({ length: N }, () => []);
  for (const e of MAP.edges) {
    const c = (e.len / LSP[e.cls] + 2.5) * (e.cls === 4 ? 3 : e.cls === 5 ? 2 : 1);
    ERR.inn[e.b].push(e.a, c, e.i);
    if (e.two) ERR.inn[e.a].push(e.b, c, e.i);
  }
  /* the nearest corner that the rest of the town can reach: some pockets have a way out but none in */ ERR.hubs = PLACES_.map(
    ([n, x, z, k]) => {
      const no = new Set();
      for (let i = 0; i < 9; i++) {
        const q = nearestEdge(x, z, 420, e => e.cls < 4 && !TR.closed.has(e.i) && !no.has(e.i));
        if (!q) return null;
        no.add(q.e.i);
        for (const node of [q.e.b, q.e.a]) {
          const h = { n, k, x, z, node, D: null },
            D = errField(h);
          let r = 0;
          for (let j = 0; j < D.length; j += 7) if (D[j] < 5e8) r++;
          if (r > D.length / 14) return h;
        }
      }
      return null;
    },
  ).filter(q => q);
}
/* seconds to a place from every corner: outward from the place against the direction of travel */
function errField(h) {
  if (h.D) return h.D;
  const N = MAP.nx.length,
    D = (h.D = new Float32Array(N).fill(1e9)),
    H = [],
    put = (d, n) => {
      let i = H.length;
      H.push([d, n]);
      while (i) {
        const p = (i - 1) >> 1;
        if (H[p][0] <= d) break;
        H[i] = H[p];
        i = p;
      }
      H[i] = [d, n];
    },
    pop = () => {
      const r = H[0],
        l = H.pop();
      if (H.length) {
        let i = 0;
        for (;;) {
          let c = i * 2 + 1;
          if (c >= H.length) break;
          if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++;
          if (H[c][0] >= l[0]) break;
          H[i] = H[c];
          i = c;
        }
        H[i] = l;
      }
      return r;
    };
  D[h.node] = 0;
  put(0, h.node);
  while (H.length) {
    const [d, n] = pop();
    if (d > D[n] + 0.01 /* stored with fewer digits */) continue;
    const I = ERR.inn[n];
    for (let i = 0; i < I.length; i += 3) {
      if (TR.closed.has(I[i + 2])) continue;
      const m = I[i],
        c = d + I[i + 1];
      if (c < D[m] - 1e-3) {
        D[m] = c;
        put(c, m);
      }
    }
  }
  return D;
}
/* a new errand. Of a few places that suit him he takes one that lies more or less ahead, so nobody has to turn on the spot */
function errand(v) {
  const g = GOES[v.type];
  if (!g || !v.e) return;
  const n = v.d > 0 ? v.e.b : v.e.a,
    m = v.d > 0 ? v.e.a : v.e.b,
    old = v.job && v.job.h;
  let best = null,
    bs = 1e9;
  for (let i = 0; i < 5; i++) {
    const k = g[Math.floor(rng() * g.length)],
      L = ERR.hubs.filter(h => h.k === k && h !== old);
    if (!L.length) continue;
    const h = L[Math.floor(rng() * L.length)],
      D = errField(h);
    if (D[n] > 5e8 || D[n] < 22) continue;
    const s = D[n] - D[m] + rng() * 9;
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
    D: best.D,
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
  let fields = 0;
  for (const v of VEHS) {
    if (v.ai !== 'lane' || v.goal || v.script || v.cop || v.act_) continue;
    const J = v.job;
    if (!J) {
      if (GOES[v.type] && fields++ < 6) errand(v);
      continue;
    }
    const n = v.d > 0 ? v.e.b : v.e.a,
      d = J.D[n];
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
    /* there: the bus goes back the way it came, everybody else has something new to do */ if (d < 14 || d > 5e8) {
      ERR.done++;
      if (J.k === 'line' && J.from && errField(J.from)[n] < 5e8) {
        const h = J.from;
        v.job = { k: 'line', h, D: h.D, from: J.h, t: 1e9, st: 0, txt: 'line to ' + h.n };
      } else errand(v);
    } else if (J.k === 'cab' && !!v.fare !== (J.txt[0] === 'f'))
      J.txt = v.fare ? 'fare to ' + J.h.n : 'looking for a fare towards ' + J.h.n;
  }
}
HOOK.sim.push(errTick);
