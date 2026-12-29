/* ============================================================
   14s  REGULARS: people who belong to a place. A seller or shopkeeper is the same man on every visit, a junction has its constable for the morning and one for the evening, and every quarter
        has residents with a day of their own: tea in the morning, the bus to work, something to eat at noon, tea again, pani puri or a bench in the evening, paan at night. Nothing of this is stored: who somebody is
        follows from the place (p.ms, the number his character and his name are made of in 14f_minds.js). What he remembers of the player is found again by that number,
        after a walk round the block and after a saved game has been loaded.
          p.reg   a resident's card: { s number, role, home x z, day [{ k, from, to, at }] }        REGULAR.due(place, R)   who should be here now and is not about yet
   ============================================================ */
const REGULAR = { CS: 260, N: 36, cells: new Map(), P: null, back: 0 };
/* a number for a place: the same in every game, on every quality level */
const placeSeed = (x, z, n) => {
  const a = Math.imul(Math.round(x * 4), 73856093) ^ Math.imul(Math.round(z * 4), 19349663) ^ Math.imul(n + 1, 83492791);
  return Math.floor(hash(a) * 4294967295);
};
/* the day: what, from when until when, how many doors away from home he likes to go, what he takes if there is none */
const DAYPLAN = [
  ['tea', 6.4, 9.2, 0],
  ['bus', 8.4, 10.6, 0, 'tea'],
  ['eat', 12.3, 14.8, 1, 'tea'],
  ['tea', 15.4, 17.6, 1],
  ['bench', 18.0, 21.0, 0, 'snack'],
  ['paan', 20.2, 22.7, 0, 'tea'],
];
/* the stalls of the street plan (11d_streetplan.js) by what one goes there for */
const PLANKIND = { tap: 'tea', vada: 'eat', sand: 'eat', pani: 'snack', juice: 'snack', corn: 'snack', paan: 'paan' };
{
  const COUNTERS = ['tea', 'eat', 'snack', 'paan'],
    SCENEKIND = { tapri: 'tea', bus: 'bus', bench: 'bench' },
    G = REGULAR,
    key = (i, j) => i + ',' + j,
    cell = v => Math.floor(v / G.CS);
  /* tea stalls (the street plan's and the old ones), bus stops, benches, in squares of 260 m */
  function index() {
    const P = (G.P = new Map());
    G.cells.clear();
    const put = (k, x, z, o) => {
      const c = key(cell(x), cell(z));
      let l = P.get(c);
      if (!l) P.set(c, (l = { tea: [], bus: [], bench: [], eat: [], snack: [], paan: [] }));
      l[k].push((o.pl = { k, x, z, o, due: [] }));
    };
    /* the crowd's list also holds junctions and festival stages */ for (const s of CROWD.scenes)
      if (SCENEKIND[s.k]) put(SCENEKIND[s.k], s.x, s.z, s);
    if (typeof RASTA !== 'undefined' && RASTA.list) for (const o of RASTA.list) if (PLANKIND[o.k] && o.at) put(PLANKIND[o.k], o.x, o.z, o);
  }
  /* the n-th nearest place of a kind */
  const ND = new Float64Array(6),
    NP = new Array(6);
  function near(k, x, z, n, r) {
    let m = 0;
    const a = cell(x),
      b = cell(z);
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) {
        const l = G.P.get(key(a + i, b + j));
        if (l)
          for (const p of l[k]) {
            const d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
            if (d > r * r || (m > n && d >= ND[m - 1])) continue;
            let q = m > n ? n : m++;
            while (q > 0 && ND[q - 1] > d) {
              ND[q] = ND[q - 1];
              NP[q] = NP[q - 1];
              q--;
            }
            ND[q] = d;
            NP[q] = p;
          }
      }
    return m ? NP[Math.min(n, m - 1)] : null;
  }
  /* the people of a square, made when the player comes near */
  function settle(i, j) {
    const c = key(i, j);
    if (G.cells.has(c)) return;
    const L = [];
    G.cells.set(c, L);
    if (!G.P.has(c)) return;
    for (let n = 0; n < G.N; n++) {
      const s = placeSeed(i * G.CS, j * G.CS, 40 + n),
        R = RNG(s ^ 0x5bd1e995),
        x = (i + R()) * G.CS,
        z = (j + R()) * G.CS,
        r = { s, role: drawMix(R, 'home'), x, z, p: null, day: [] };
      if (r.role === 'rider' || r.role === 'veg') r.role = 'man';
      DAYPLAN.forEach(([k, a, b, m, k2]) => {
        const u = R(),
          n = m + Math.floor(R() * 2.4),
          t = R.r(-0.35, 0.35);
        if (u < 0.2) return;
        const o = near(k, x, z, n, 380) || (k2 && near(k2, x, z, n, 380));
        if (!o) return;
        const d = { k: o.k, from: a + t, to: b + t, at: o };
        r.day.push(d);
        o.due.push([r, d]);
      });
      if (r.day.length) L.push(r);
    }
  }
  const about = r => r.p && !r.p.gone && PEDS.includes(r.p);
  G.due = (pl, taken) => {
    if (!pl) return null;
    const h = hourNow();
    for (const [r, d] of pl.due) if (h > d.from && h < d.to && !about(r) && !(taken && taken.has(r))) return r;
    return null;
  };
  /* the squares within 780 m of the player are settled one at a time, the nearest first; all at once when he arrives somewhere */
  G.step = (px, pz, first) => {
    if (!CROWD.scenes) buildScenes();
    if (!G.P) index();
    const a = cell(px),
      b = cell(pz);
    for (let r = 0; r < 4; r++)
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j++)
          if (Math.max(Math.abs(i), Math.abs(j)) === r && !G.cells.has(key(a + i, b + j))) {
            settle(a + i, b + j);
            if (!first) return;
          }
  };
  /* the stall within reach of a spot at a counter */
  G.counter = (x, z) => {
    if (G.P)
      for (let i = cell(x - 2.9); i <= cell(x + 2.9); i++)
        for (let j = cell(z - 2.9); j <= cell(z + 2.9); j++) {
          const l = G.P.get(key(i, j));
          if (l)
            for (const k of COUNTERS)
              for (const p of l[k]) {
                const dx = x - p.x,
                  dz = z - p.z;
                if (Math.abs(dx) > 2.9 || Math.abs(dz) > 2.9) continue;
                const o = p.o;
                if (o.hd === undefined) return p;
                const c = Math.cos(o.yaw),
                  q = Math.sin(o.yaw),
                  f = dx * q + dz * c - o.hd;
                if (f > 0.2 && f < 1.4 && Math.abs(dx * c - dz * q) < 1.1) return p;
              }
        }
    return null;
  };
  /* a new person for a place: a resident who is due, the man whose place it is, or nobody in particular. Returns [random numbers, role, number, card] */
  G.pick = (R, role, o, x, z) => {
    if (role === 'chaiwala' || o === 'seller') return [null, role, placeSeed(x, z, 1), null];
    if (role === 'traffic') return [null, role, placeSeed(o.x, o.z, hourNow() < 14 ? 2 : 3), null];
    const r = G.due(o ? o.pl : G.counter(x, z));
    return r ? [null, r.role, r.s, r] : null;
  };
}
/* what he remembers comes back with him. Volatile things (a gesture, a glance, a chat) stay behind */
function recall(p) {
  if (typeof MINDS === 'undefined' || p.ms === undefined || p.mind) return;
  const K = MINDS.known,
    S = MINDS.saved;
  if (S && S.length) {
    for (const s of S.splice(0)) {
      if (!s || !s.m || s.m.s === undefined || !s.o || K.some(k => k.m.s === s.m.s)) continue;
      const m = MINDS.of({ ms: s.m.s, o: s.o, role: s.role, x: s.x, z: s.z, mode: s.mode, st: 'idle' });
      Object.assign(m, s.m);
      m.last = GAME.t - (s.ago || 0);
      K.push({ m, o: s.o, role: s.role, x: s.x, z: s.z, mode: s.mode });
    }
  }
  const k = K.find(k => k.m.s === p.ms);
  if (!k) return;
  Object.assign(k.m, {
    act: null,
    clip: null,
    clipT: 0,
    clipE: 0,
    kt: null,
    stuck: 0,
    lk: 0,
    lkE: 0,
    tw: 0,
    twT: 0,
    home0: null,
    shop: -1,
  });
  p.mind = k.m;
  k.o = p.o;
  k.x = p.x;
  k.z = p.z;
  REGULAR.back++;
}
{
  const f = crowd;
  crowd = function (px, pz, first) {
    REGULAR.step(px, pz, first);
    f(px, pz, first);
  };
}
{
  const f = addPed;
  addPed = function (p) {
    if (p.ms === undefined) {
      /* sellers of the street plan's stalls (14d_stallfolk.js) belong to their stall, keepers (18p_roomwalk.js) to their shop */ if (
        p.stl &&
        p.fix
      )
        p.ms = placeSeed(p.stl.x, p.stl.z, 1);
      else if (p.mode === 'keep' && Number.isFinite(p.kid)) p.ms = Math.floor(hash(p.kid ^ 0x2f3a91c7) * 4294967295);
    }
    recall(p);
    return f(p);
  };
}
