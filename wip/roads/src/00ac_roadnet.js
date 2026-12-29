/* STREET PLAN: puts the corrections of 00ab_roaddata.js onto the imported map before any other file reads it, so everybody sees one plan.
   For others: ROADNET.changed (numbers of the streets with a new shape), polesAt(street) (where its cable poles stand), ROADNET.on */
/* The letters of ROADFIX. All lengths in 1/8 m unless told otherwise.
     n0, e0   junctions and streets of the map these corrections belong to; another map is left alone
     N, V     new junctions; junctions that moved
     E        streets, new or with a new shape: [number, from, to, class + 8 if two-way, name, half width in 1/10 m, points between]
     B        pavements: [number, old outline to start from, kind, outline]. An outline is told in threes: copy c points of the old one from point k (backwards if c < 0), then these new points. s: their unit is 1/s m
     K        dropped kerbs: [pavement, x and z in 1/32 m, direction onto the pavement in 1/1000 rad, width in 1/10 m]
     Q        places a turning bus brushes past, in 1/4 m: kept clear of street things, see 11f_roadkit.js
     Z        zebras: [x, z, direction of the traffic in 1/1000 rad, to its left end and to its right end in 1/10 m, 1 if there are lights, street]. Both lengths 0: none here, it would lie across another
     M        all dividers: a number is an old one, a list is a new one told in steps
     H        houses that stood on a street: they keep their number and shrink to nothing inside a neighbour
     L, T, P  street lamps, trees and street things with a new place
     C        the same outlines for the ground beside the railway, see 00bb_roadcut.js */
const ROADNET = {
  on: false,
  n0: MAP.nx.length,
  e0: MAP.edges.length,
  changed: new Set(),
  ring(src, o, q = 8) {
    /* an outline told by copies and new points */ const r = [];
    for (let i = 0; i < o.length; i += 3) {
      const k = o[i],
        c = o[i + 1],
        n = src.length / 2;
      for (let j = 0; j < Math.abs(c); j++) {
        const a = ((((k + (c < 0 ? -j : j)) % n) + n) % n) * 2;
        r.push(src[a], src[a + 1]);
      }
      for (const v of o[i + 2]) r.push(v / q);
    }
    return r;
  },
};
if (ROADFIX.n0 === MAP.nx.length && ROADFIX.e0 === MAP.edges.length) {
  const P = ROADFIX,
    M = MAP,
    S = 8;
  {
    const a = P.n0,
      nx = new Float32Array(a + P.N.length),
      nz = new Float32Array(nx.length);
    nx.set(M.nx);
    nz.set(M.nz);
    P.N.forEach((p, i) => {
      nx[a + i] = p[0] / S;
      nz[a + i] = p[1] / S;
    });
    for (const [n, x, z] of P.V) {
      nx[n] = x / S;
      nz[n] = z / S;
    }
    M.nx = nx;
    M.nz = nz;
  }
  for (const [i, a, b, k, name, hw, q] of P.E) {
    const n = q.length / 2 + 2,
      p = new Float32Array(n * 2),
      s = new Float32Array(n);
    p[0] = M.nx[a];
    p[1] = M.nz[a];
    for (let j = 0; j < q.length; j++) p[2 + j] = q[j] / S;
    p[n * 2 - 2] = M.nx[b];
    p[n * 2 - 1] = M.nz[b];
    for (let j = 1; j < n; j++) s[j] = s[j - 1] + hyp(p[j * 2] - p[j * 2 - 2], p[j * 2 + 1] - p[j * 2 - 1]);
    M.edges[i] = { i, a, b, cls: k & 7, two: (k >> 3) & 1, name, p, s, len: s[n - 1], hw: hw / 10 };
    ROADNET.changed.add(i);
  }
  {
    const old = M.blocks.slice();
    for (const [i, k, t, o] of P.B) {
      M.blocks[i] = Float32Array.from(ROADNET.ring(old[k], o, P.s || 8));
      M.btype[i] = t;
    }
  }
  {
    const old = M.medians;
    M.medians = P.M.map(m => {
      if (typeof m === 'number') return old[m];
      const r = new Float32Array(m.length);
      r[0] = m[0] / S;
      r[1] = m[1] / S;
      for (let i = 2; i < m.length; i++) r[i] = r[i - 2] + m[i] / S;
      return r;
    });
  }
  /* the lookups of 00_core.js once more, over the new outlines */
  blockGrid.m.clear();
  blockBox.length = medBox.length = 0;
  const file = (r, B, id) => {
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (let k = 0; k < r.length; k += 2) {
      a = Math.min(a, r[k]);
      c = Math.max(c, r[k]);
      b = Math.min(b, r[k + 1]);
      d = Math.max(d, r[k + 1]);
    }
    B.push([a, b, c, d]);
    blockGrid.addBox(a, b, c, d, id);
  };
  M.blocks.forEach((r, i) => file(r, blockBox, i));
  M.medians.forEach((r, i) => file(r, medBox, medOff + i));
  for (const [i, h] of P.H) {
    M.bx[i] = M.bx[h];
    M.bz[i] = M.bz[h];
    M.bw[i] = M.bd[i] = 0.25;
    M.bf[i] = 1;
    M.bg[i] = 0;
  }
  ROADNET.gone = new Set(P.H.map(h => h[0]));
  const put = (o, L) => {
    for (const [i, x, z, y] of L) {
      o.x[i] = x / S;
      o.z[i] = z / S;
      if (y !== undefined) o.yaw[i] = y / 100;
    }
  };
  put(M.lamps, P.L);
  put(M.trees, P.T);
  put(M.props, P.P);
  ROADNET.on = true;
}
/* where the cable poles of a street stand: [x, z, side] just behind the kerb, on the other side or a few metres on if there is no pavement, null if nowhere */
const POLES_ = new Map();
function polesAt(e) {
  let L = POLES_.get(e.i);
  if (L) return L;
  POLES_.set(e.i, (L = []));
  if (e.cls < 2 || e.cls === 5 || e.len < 26) return L;
  const R = RNG(e.i * 97 + 5),
    n = Math.floor(e.len / 25),
    sd = R.b(0.5) ? 1 : -1,
    a = {},
    ok = (x, z) => {
      const b = blockAt(x, z);
      return b >= 0 && b < medOff && MAP.btype[b] !== 1;
    };
  const at = (s, d) => {
    edgeAt(e, s, a);
    for (let w = Math.max(1.5, e.hw - 1.2); w < e.hw + 4.6; w += 0.2)
      if (ok(a.x + a.dz * w * d, a.z - a.dx * w * d)) {
        const x = a.x + a.dz * (w + 0.3) * d,
          z = a.z - a.dx * (w + 0.3) * d;
        return ok(x, z) && ok(x + a.dx * 0.3, z + a.dz * 0.3) && ok(x - a.dx * 0.3, z - a.dz * 0.3) ? [x, z, d] : null;
      }
    return null;
  };
  for (let k = 0; k <= n; k++) {
    const s = 5 + (k * (e.len - 10)) / Math.max(1, n);
    let q = null;
    for (const [d, t] of [
      [sd, 0],
      [sd, 5],
      [sd, -5],
      [-sd, 0],
      [-sd, 5],
      [-sd, -5],
      [sd, 9],
      [sd, -9],
    ])
      if (!q && s + t > 3 && s + t < e.len - 3) q = at(s + t, d);
    L.push(q);
  }
  return L;
}
/* Saved games. Streets one has seen are kept by number: old numbers still mean the same streets, new ones were not seen yet. Shops one owns are kept by the number of their bay, which holds for one plan
   only, so the trade is saved with them (one shop of each trade is for sale). BIZ0: the bay numbers of the plan before */
ROADNET.BIZ0 = {
  12059: 'juice',
  13883: 'juice',
  18220: 'kirana',
  19563: 'irani',
  21999: 'irani',
  28651: 'vada',
  29450: 'stationery',
  29456: 'stationery',
  30534: 'paan',
  33688: 'garments',
  33752: 'garments',
  35355: 'medical',
  36875: 'tea',
  36905: 'tea',
  38121: 'paan',
  46937: 'sweets',
  48064: 'vada',
  49673: 'sweets',
};
HOOK.load.push(async () => {
  const m = HOOK.save.map,
    b = HOOK.save.biz;
  if (!ROADNET.on) return;
  if (m) {
    const set = m.set;
    m.set = v => {
      const n = MAP.edges.length;
      if (isObj(v) && typeof v.e === 'string' && v.n === ROADNET.e0 && n > v.n)
        try {
          v = Object.assign({}, v, {
            n,
            e: btoa(
              atob(v.e)
                .slice(0, Math.ceil(v.n / 8))
                .padEnd(Math.ceil(n / 8), '\0'),
            ),
          });
        } catch (e) {}
      return set(v);
    };
  }
  if (b && typeof bizList === 'function') {
    const get = b.get,
      set = b.set,
      by = k => bizList().find(q => q.k === k);
    b.get = () => {
      const v = get(),
        own = {};
      for (const id in v.own) {
        const q = bizList().find(q => q.id === +id);
        own[id] = q ? Object.assign({}, v.own[id], { tr: q.k }) : v.own[id];
      }
      return Object.assign({}, v, { own });
    };
    b.set = v => {
      if (isObj(v) && isObj(v.own)) {
        const own = {};
        for (const id in v.own) {
          const o = v.own[id],
            q = isObj(o) && by(o.tr || ROADNET.BIZ0[id]);
          own[q ? q.id : id] = o;
        }
        v = Object.assign({}, v, { own });
      }
      return set(v);
    };
  }
});
