/* ============================================================
   10dz  THE STAIRCASE DOOR: one bay of a chawl near Girgaon belongs to no shop. Its door leads to the stairs, the stairs to the gallery, the gallery to Arjun's room (18t).
        Here the house is found and holes are left for real walls. This file stands before the shop fronts (10e), so that nobody hangs a board there
   ============================================================ */
/* houses with a home in them: where the front is, which bay is the door, which storey is lived in, how much of its front is ours */
const HMS = {
  list: [
    {
      k: 'chawl',
      at: [-382.1, -1875.0],
      st: 3,
      bay: 1,
      n: 3,
      fl: 1,
      cut: [
        [-1.9583, 1.9583, 0, 1],
        [-99, 99, 1, 2],
      ],
    },
    { k: 'flat', at: [-71.1, -352.8], st: 0, bay: -1, fl: 4, cut: [[-8.5, -2.1, 4, 5]] },
  ],
  b: null,
  by: null,
};
/* the building behind a front: looked up by place, not by number */
function homeFind() {
  if (HMS.by) return HMS.by;
  HMS.by = new Map();
  for (const h of HMS.list) {
    let bd = 1.5,
      best = null;
    for (let i = 0; i < MAP.nb; i++) {
      if (Math.abs(MAP.bx[i] - h.at[0]) > 30 || Math.abs(MAP.bz[i] - h.at[1]) > 30) continue;
      const b = bInfo(i),
        x = b.x + (Math.sin(b.yaw) * b.d) / 2,
        z = b.z + (Math.cos(b.yaw) * b.d) / 2,
        d = hyp(x - h.at[0], z - h.at[1]);
      if (d < bd && b.st === h.st) {
        bd = d;
        best = b;
      }
    }
    if (!best) {
      console.warn('home: no house for ' + h.k);
      continue;
    }
    const b = best;
    Object.assign(h, {
      b,
      i: b.i,
      yaw: b.yaw,
      c: Math.cos(b.yaw),
      s: Math.sin(b.yaw),
      x: b.x + (Math.sin(b.yaw) * b.d) / 2,
      z: b.z + (Math.cos(b.yaw) * b.d) / 2,
      Y: k => yOf(b, k),
    });
    HMS.by.set(b.i, h);
  }
  return HMS.by;
}
const homeLoc = (h, x, z) => {
    const a = x - h.x,
      b = z - h.z;
    return [a * h.c - b * h.s, a * h.s + b * h.c];
  },
  homeAt = (h, u, v) => [h.x + u * h.c + v * h.s, h.z - u * h.s + v * h.c];
/* walls of these houses are cut where the real ones will stand */
{
  const mb = massBuilding;
  massBuilding = function (F, b) {
    const h = homeFind().get(b.i);
    HMS.b = h || null;
    try {
      mb(F, b);
    } finally {
      HMS.b = null;
    }
  };
  const bb = baseBuilding;
  baseBuilding = function (F, b) {
    const h = homeFind().get(b.i);
    HMS.b = h || null;
    try {
      bb(F, b);
    } finally {
      HMS.b = null;
    }
  };
  const split = (h, A, B, y0, y1, u0, u1, v0, v1, emit) => {
    const p = homeLoc(h, A[0], A[1]),
      q = homeLoc(h, B[0], B[1]);
    if (Math.abs(p[1]) > 0.08 || Math.abs(q[1]) > 0.08) return false;
    const rec = [[p[0], q[0], y0, y1]],
      out = [];
    let cut = false;
    while (rec.length) {
      const [a, b, c, d] = rec.pop();
      if (b - a < 0.01 || d - c < 0.01) continue;
      let hit = null;
      for (const [U0, U1, K0, K1] of h.cut) {
        const y2 = h.Y(K0),
          y3 = h.Y(K1);
        if (U0 < b - 0.005 && U1 > a + 0.005 && y2 < d - 0.005 && y3 > c + 0.005) {
          hit = [Math.max(a, U0), Math.min(b, U1), Math.max(c, y2), Math.min(d, y3)];
          break;
        }
      }
      if (!hit) {
        out.push([a, b, c, d]);
        continue;
      }
      cut = true;
      const [e, f, g, i] = hit;
      rec.push([a, e, c, d], [f, b, c, d], [e, f, c, g], [e, f, i, d]);
    }
    if (!cut) return false;
    const L = q[0] - p[0] || 1;
    for (const [a, b, c, d] of out) {
      const s = (a - p[0]) / L,
        t = (b - p[0]) / L;
      emit(
        [lerp(A[0], B[0], s), lerp(A[1], B[1], s)],
        [lerp(A[0], B[0], t), lerp(A[1], B[1], t)],
        c,
        d,
        lerp(u0, u1, s),
        lerp(u0, u1, t),
        lerp(v0, v1, (c - y0) / (y1 - y0)),
        lerp(v0, v1, (d - y0) / (y1 - y0)),
      );
    }
    return true;
  };
  const wn = FB.prototype.wallN;
  FB.prototype.wallN = function (A, B, n0, n1, y0, y1, u0, u1, v0, v1, ...r) {
    if (
      HMS.b &&
      split(HMS.b, A, B, y0, y1, u0, u1, v0, v1, (a, b, c, d, e, f, g, h) => wn.call(this, a, b, n0, n1, c, d, e, f, g, h, ...r))
    )
      return;
    return wn.call(this, A, B, n0, n1, y0, y1, u0, u1, v0, v1, ...r);
  };
  const wl = FB.prototype.wall;
  FB.prototype.wall = function (x0, z0, x1, z1, y0, y1, u0, u1, v0, v1, ...r) {
    if (
      HMS.b &&
      split(HMS.b, [x0, z0], [x1, z1], y0, y1, u0, u1, v0, v1, (a, b, c, d, e, f, g, h) =>
        wl.call(this, a[0], a[1], b[0], b[1], c, d, e, f, g, h, ...r),
      )
    )
      return;
    return wl.call(this, x0, z0, x1, z1, y0, y1, u0, u1, v0, v1, ...r);
  };
}
/* the house by the sea draws its own balconies (10): the one we live on is left out there and built again with a floor to stand on (18t) */
const homeCurve = curvedBalcony;
{
  const mb = marineBuilding;
  marineBuilding = function (g, F, S, b, lod) {
    const h = homeFind().get(b.i);
    if (!h || h.k !== 'flat' || b.sd % 4 !== 3) return mb(g, F, S, b, lod);
    const y = b.gh + (b.fl - 2) * b.fh,
      hw = b.w / 2,
      hd = b.d / 2,
      box = g.box;
    HMS.y = y;
    g.box = function (x0, y0, z0, x1, y1, z1, sk) {
      if (y0 > y - 0.2 && y1 < y + 1.1) {
        if (x1 < -1.9 && z1 > hd + 0.3) return this;
        if (x0 < -hw && x1 > hw && y0 > y) {
          box.call(this, x0, y0, z0, -8.5, y1, z1, sk);
          return box.call(this, -2.1, y0, z0, x1, y1, z1, sk);
        }
      }
      return box.call(this, x0, y0, z0, x1, y1, z1, sk);
    };
    try {
      return mb(g, F, S, b, lod);
    } finally {
      delete g.box;
      HMS.y = null;
    }
  };
  curvedBalcony = function (g, cx, y, ...r) {
    if (HMS.y !== null && HMS.y !== undefined && Math.abs(y - HMS.y) < 0.05 && cx < 0) return;
    return homeCurve(g, cx, y, ...r);
  };
}
/* the old builder of awnings, goods and boards is asked for one bay at a time (10e): ours gets nothing */
{
  const sf = shopFront;
  shopFront = function (g, S, b, ...r) {
    const h = homeFind().get(b.i);
    if (h && h.bay >= 0 && b.w < 5) {
      const [u, v] = homeLoc(h, b.x, b.z),
        w = h.b.w / h.n;
      if (Math.abs(u - (h.bay + 0.5 - h.n / 2) * w) < 0.3 && Math.abs(v + h.b.d / 2) < 0.3) return;
    }
    return sf(g, S, b, ...r);
  };
}
{
  const hb = hangBoards;
  hangBoards = function (g, b, k, ...r) {
    const h = homeFind().get(b.i);
    if (h && h.bay === k && Math.abs(wrapA(b.yaw - h.yaw)) < 0.1) return;
    return hb(g, b, k, ...r);
  };
}
