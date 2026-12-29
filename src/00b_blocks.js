/* ============================================================
   00b  GAPS IN THE DIVIDERS where streets cross, and "WHICH BLOCK IS THIS POINT IN?" asked thousands of times a frame by wheels, feet and cameras.
        Same answer as blockAt() in 00_core.js, but each outline is filed in bands four metres deep,
        so only the handful of edges at the point's own height are looked at instead of all of them
   ============================================================ */
/* The dividers of the big roads run on through the crossings, so that everybody who turned right drove over a kerb. Wherever a street or a link between two carriageways crosses one
   (70 places), a gap as wide as that street is cut into it, before anything is built from the outlines; lamps, trees and boxes that stood in the gap go as well */
{
  const o = {},
    M = MAP.medians,
    R0 = M.length,
    cuts = new Map();
  for (const e of MAP.edges) {
    if (e.cls >= 5) continue;
    let k0 = -1,
      s0 = 0;
    const n = Math.ceil(e.len / 0.5);
    for (let i = 0; i <= n + 1; i++) {
      const s = Math.min(i * 0.5, e.len);
      let k = -1;
      if (i <= n) {
        edgeAt(e, s, o);
        k = blockAt(o.x, o.z);
        if (k < medOff) k = -1;
      }
      if (k === k0) continue;
      if (k0 >= 0) {
        edgeAt(e, (s0 + s) / 2, o);
        const m = k0 - medOff;
        if (!cuts.has(m)) cuts.set(m, []);
        cuts.get(m).push([o.x, o.z, o.dx, o.dz, Math.min(e.hw, 6) + 0.5, (s - s0) / 2 + 5]);
      }
      k0 = k;
      s0 = s;
    }
  }
  /* the parts of a ring outside a band w to either side of a line through (x, z), as rings of their own */
  const cut = (r, [x, z, dx, dz, w, T]) => {
    const n = r.length / 2,
      P = [],
      ut = (X, Z) => [(X - x) * dz - (Z - z) * dx, (X - x) * dx + (Z - z) * dz],
      in_ = (X, Z) => {
        const [u, t] = ut(X, Z);
        return Math.abs(u) < w && Math.abs(t) < T;
      };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        ax = r[i * 2],
        az = r[i * 2 + 1],
        bx = r[j * 2],
        bz = r[j * 2 + 1],
        [ua, ta] = ut(ax, az),
        [ub, tb] = ut(bx, bz),
        C = [0, 1];
      for (const [a, b, L] of [
        [ua, ub, w],
        [ua, ub, -w],
        [ta, tb, T],
        [ta, tb, -T],
      ]) {
        const q = (L - a) / (b - a);
        if (q > 1e-6 && q < 1 - 1e-6) C.push(q);
      }
      C.sort((a, b) => a - b);
      for (let k = 0; k < C.length - 1; k++) {
        const q = (C[k] + C[k + 1]) / 2;
        P.push([lerp(ax, bx, C[k]), lerp(az, bz, C[k]), in_(lerp(ax, bx, q), lerp(az, bz, q)) ? 1 : 0]);
      }
    }
    if (!P.some(p => p[2])) return [r];
    const out = [],
      N = P.length,
      st = P.findIndex((p, i) => !p[2] && P[(i + N - 1) % N][2]);
    if (st < 0) return [];
    let c = null;
    for (let q = 0; q <= N; q++) {
      const p = P[(st + q) % N];
      if (q < N && !p[2]) (c = c || []).push(p[0], p[1]);
      else if (c) {
        c.push(p[0], p[1]);
        out.push(c);
        c = null;
      }
    }
    return out
      .filter(c => {
        let b = [1e9, 1e9, -1e9, -1e9];
        for (let i = 0; i < c.length; i += 2)
          b = [Math.min(b[0], c[i]), Math.min(b[1], c[i + 1]), Math.max(b[2], c[i]), Math.max(b[3], c[i + 1])];
        return c.length >= 6 && Math.hypot(b[2] - b[0], b[3] - b[1]) > 3;
      })
      .map(c => Float32Array.from(c));
  };
  const box = r => {
    const b = [1e9, 1e9, -1e9, -1e9];
    for (let k = 0; k < r.length; k += 2) {
      b[0] = Math.min(b[0], r[k]);
      b[2] = Math.max(b[2], r[k]);
      b[1] = Math.min(b[1], r[k + 1]);
      b[3] = Math.max(b[3], r[k + 1]);
    }
    return b;
  };
  for (const [m, L] of cuts) {
    let R = [M[m]];
    for (const c of L) R = R.flatMap(r => cut(r, c));
    if (!R.length) R = [Float32Array.from([-9e3, -9e3, -9e3 + 0.1, -9e3, -9e3, -9e3 + 0.1])];
    M[m] = R[0];
    medBox[m] = box(R[0]);
    for (let i = 1; i < R.length; i++) {
      const b = box(R[i]);
      M.push(R[i]);
      medBox.push(b);
      blockGrid.addBox(b[0], b[1], b[2], b[3], medOff + M.length - 1);
    }
  }
  /* what stood in a gap */ const all = [...cuts.values()].flat(),
    gapAt = (x, z) =>
      all.some(([X, Z, dx, dz, w]) => Math.abs((x - X) * dz - (z - Z) * dx) < w - 0.2 && Math.abs((x - X) * dx + (z - Z) * dz) < 2.2);
  MAP.gaps = { n: all.length, rings: M.length - R0, gone: {} };
  for (const k of ['lamps', 'trees', 'props']) {
    const A = MAP[k],
      n = A && A.x ? A.x.length : 0;
    if (!n) continue;
    const keep = [];
    for (let i = 0; i < n; i++) if (!gapAt(A.x[i], A.z[i])) keep.push(i);
    if (keep.length === n) continue;
    MAP.gaps.gone[k] = n - keep.length;
    for (const f in A) {
      const v = A[f];
      if (v && v.length === n) A[f] = v.constructor.from(keep, i => v[i]);
    }
    if (A.n === n) A.n = keep.length;
  }
}
{
  const BD = 4,
    file = r => {
      const n = r.length;
      let z0 = 1e9;
      for (let i = 1; i < n; i += 2) if (r[i] < z0) z0 = r[i];
      const B = [];
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const a = r[i + 1],
          b = r[j + 1];
        if (a === b) continue;
        for (let k = Math.floor((Math.min(a, b) - z0) / BD), e = Math.floor((Math.max(a, b) - z0) / BD); k <= e; k++)
          (B[k] || (B[k] = [])).push(r[i], a, r[j], b);
      }
      return { z0, B: B.map(l => l && Float32Array.from(l)) };
    };
  const F = new Array(MAP.blocks.length + MAP.medians.length),
    slow = blockAt;
  blockAt = function (x, z) {
    const l = blockGrid.at(x, z);
    if (!l) return -1;
    for (let q = 0; q < l.length; q++) {
      const i = l[q],
        b = i < medOff ? blockBox[i] : medBox[i - medOff];
      if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
      const f = F[i] || (F[i] = file(i < medOff ? MAP.blocks[i] : MAP.medians[i - medOff])),
        e = f.B[Math.floor((z - f.z0) / BD)];
      if (!e) continue;
      let c = false;
      for (let k = 0; k < e.length; k += 4) {
        const zi = e[k + 1],
          zj = e[k + 3];
        if (zi > z !== zj > z && x < ((e[k + 2] - e[k]) * (z - zi)) / (zj - zi) + e[k]) c = !c;
      }
      if (c) return i;
    }
    return -1;
  };
  blockAt.slow = slow;
}
