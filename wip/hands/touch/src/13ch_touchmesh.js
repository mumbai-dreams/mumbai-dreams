/* SURFACES for hands: the drawn triangles of a thing (the inside of a vehicle, a wagon, a table) sorted into small cells, so that TOUCH knows to the millimetre where a hand meets them.
     TOUCH.surface(name, positions, index)   a mesh in its own frame, in metres (three numbers a corner). Its cells are made bit by bit when somebody first comes near
     TOUCH.place(name, frame)                it stands somewhere: frame = { x, y, z, yaw, pitch, roll }, read anew in every picture, so it may move. Gives a handle for TOUCH.lift(handle)
   Vehicles need nothing of that: whoever sits in one is asked against the inside of its own body */
{
  const SURF = {},
    PLACED = [],
    CELL = 0.06,
    BIT = 2600 /* triangles sorted in one picture */,
    OUT = [9, 0, 0, 0, 0],
    q3 = [0, 0, 0];
  const make = (name, pos, idx) => {
    const lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < pos.length; i++) {
      const a = i % 3,
        v = pos[i];
      if (v < lo[a]) lo[a] = v;
      if (v > hi[a]) hi[a] = v;
    }
    const cs = Math.max(CELL, Math.cbrt(((hi[0] - lo[0]) * (hi[1] - lo[1]) * (hi[2] - lo[2])) / 160000)),
      n = lo.map((v, a) => Math.max(1, Math.ceil((hi[a] - v) / cs + 1e-6)));
    return (SURF[name] = {
      name,
      pos,
      idx,
      lo,
      hi,
      cs,
      n,
      nt: idx.length / 3,
      start: new Int32Array(n[0] * n[1] * n[2] + 1),
      list: null,
      fill: null,
      seen: null,
      tick: 0,
      at: 0,
      pass: 0,
      ready: false,
    });
  };
  /* the cells a triangle lies in: its box, and of that only the cells its plane goes through */
  const cells = (S, t, fn) => {
    const { pos, idx, lo, cs, n } = S,
      a = idx[t * 3] * 3,
      b = idx[t * 3 + 1] * 3,
      c = idx[t * 3 + 2] * 3,
      r = [0, 0, 0, 0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const u = pos[a + k],
        v = pos[b + k],
        w = pos[c + k];
      r[k] = Math.max(0, Math.floor((Math.min(u, v, w) - lo[k]) / cs));
      r[k + 3] = Math.min(n[k] - 1, Math.floor((Math.max(u, v, w) - lo[k]) / cs));
    }
    const ax = pos[b] - pos[a],
      ay = pos[b + 1] - pos[a + 1],
      az = pos[b + 2] - pos[a + 2],
      bx = pos[c] - pos[a],
      by = pos[c + 1] - pos[a + 1],
      bz = pos[c + 2] - pos[a + 2],
      nx = ay * bz - az * by,
      ny = az * bx - ax * bz,
      nz = ax * by - ay * bx,
      e = (Math.abs(nx) + Math.abs(ny) + Math.abs(nz)) * cs * 0.501;
    for (let k = r[2]; k <= r[5]; k++)
      for (let j = r[1]; j <= r[4]; j++)
        for (let i = r[0]; i <= r[3]; i++) {
          const x = lo[0] + (i + 0.5) * cs - pos[a],
            y = lo[1] + (j + 0.5) * cs - pos[a + 1],
            z = lo[2] + (k + 0.5) * cs - pos[a + 2];
          if (Math.abs(x * nx + y * ny + z * nz) <= e) fn((k * n[1] + j) * n[0] + i);
        }
  };
  const sortOn = S => {
    const end = Math.min(S.nt, S.at + BIT);
    if (S.pass === 0) {
      for (; S.at < end; S.at++) cells(S, S.at, i => S.start[i + 1]++);
      if (S.at < S.nt) return;
      for (let i = 1; i < S.start.length; i++) S.start[i] += S.start[i - 1];
      S.list = new Int32Array(S.start[S.start.length - 1]);
      S.fill = S.start.slice();
      S.at = 0;
      S.pass = 1;
      return;
    }
    for (; S.at < end; S.at++) cells(S, S.at, i => (S.list[S.fill[i]++] = S.at));
    if (S.at < S.nt) return;
    S.fill = null;
    S.seen = new Int32Array(S.nt);
    S.ready = true;
  };
  /* nearest place of the surface to a point, looked for as far as r: OUT = distance (below zero behind the front of the triangle), normal */
  const nearest = (S, x, y, z, r) => {
    OUT[0] = 9;
    const { pos, idx, lo, cs, n, start, list, seen } = S,
      T = ++S.tick;
    let best = r * r,
      side = 0;
    const i0 = Math.max(0, Math.floor((x - r - lo[0]) / cs)),
      i1 = Math.min(n[0] - 1, Math.floor((x + r - lo[0]) / cs)),
      j0 = Math.max(0, Math.floor((y - r - lo[1]) / cs)),
      j1 = Math.min(n[1] - 1, Math.floor((y + r - lo[1]) / cs)),
      k0 = Math.max(0, Math.floor((z - r - lo[2]) / cs)),
      k1 = Math.min(n[2] - 1, Math.floor((z + r - lo[2]) / cs));
    for (let k = k0; k <= k1; k++)
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const o = (k * n[1] + j) * n[0] + i;
          for (let e = start[o]; e < start[o + 1]; e++) {
            const t = list[e];
            if (seen[t] === T) continue;
            seen[t] = T;
            const a = idx[t * 3] * 3,
              b = idx[t * 3 + 1] * 3,
              c = idx[t * 3 + 2] * 3,
              ax = pos[a],
              ay = pos[a + 1],
              az = pos[a + 2],
              ux = pos[b] - ax,
              uy = pos[b + 1] - ay,
              uz = pos[b + 2] - az,
              vx = pos[c] - ax,
              vy = pos[c + 1] - ay,
              vz = pos[c + 2] - az,
              nx = uy * vz - uz * vy,
              ny = uz * vx - ux * vz,
              nz = ux * vy - uy * vx,
              m = nx * nx + ny * ny + nz * nz;
            if (m < 1e-16) continue;
            const wx = x - ax,
              wy = y - ay,
              wz = z - az,
              h = wx * nx + wy * ny + wz * nz;
            if (h * h > best * m) continue;
            /* corner coordinates of the foot of the point in the plane */
            const cxx = uy * wz - uz * wy,
              cxy = uz * wx - ux * wz,
              cxz = ux * wy - uy * wx,
              dxx = wy * vz - wz * vy,
              dxy = wz * vx - wx * vz,
              dxz = wx * vy - wy * vx;
            let f = (dxx * nx + dxy * ny + dxz * nz) / m,
              g = (cxx * nx + cxy * ny + cxz * nz) / m;
            if (f < 0 || g < 0 || f + g > 1) {
              /* outside: the nearest place on the three edges */
              const uu = ux * ux + uy * uy + uz * uz,
                vv = vx * vx + vy * vy + vz * vz,
                uv = ux * vx + uy * vy + uz * vz,
                wu = wx * ux + wy * uy + wz * uz,
                wv = wx * vx + wy * vy + wz * vz;
              let bd = 1e9,
                bf = 0,
                bg = 0;
              const tryIt = (p, q) => {
                const ex = wx - ux * p - vx * q,
                  ey = wy - uy * p - vy * q,
                  ez = wz - uz * p - vz * q,
                  d = ex * ex + ey * ey + ez * ez;
                if (d < bd) {
                  bd = d;
                  bf = p;
                  bg = q;
                }
              };
              tryIt(clamp(wu / uu, 0, 1), 0);
              tryIt(0, clamp(wv / vv, 0, 1));
              const s = clamp((wv - wu + uu - uv) / (uu + vv - 2 * uv || 1), 0, 1);
              tryIt(1 - s, s);
              f = bf;
              g = bg;
            }
            const px = wx - ux * f - vx * g,
              py = wy - uy * f - vy * g,
              pz = wz - uz * f - vz * g,
              d = px * px + py * py + pz * pz,
              l = Math.sqrt(d),
              /* how squarely the triangle looks at the point: of two that share the nearest edge the squarer one says which side it is */ sq =
                h / Math.sqrt(m);
            if (d < best - 1e-9 || (d < best + 1e-9 && Math.abs(sq) > Math.abs(side))) {
              best = Math.min(best, d);
              side = sq;
              const s = sq < 0 ? -1 : 1;
              OUT[0] = l * s;
              if (l > 1e-6) {
                OUT[1] = (px / l) * s;
                OUT[2] = (py / l) * s;
                OUT[3] = (pz / l) * s;
              } else {
                const e2 = 1 / Math.sqrt(m);
                OUT[1] = nx * e2;
                OUT[2] = ny * e2;
                OUT[3] = nz * e2;
              }
            }
          }
        }
  };
  /* from a point to another, beginning at the fraction w0: the first triangle in between; OUT = how far (0 to 1, 9 = nothing), its normal towards the start, 1 = it was met from its front */
  const between = (S, ax, ay, az, bx, by, bz, w0) => {
    OUT[0] = 9;
    const { pos, idx, lo, cs, n, start, list, seen } = S,
      T = ++S.tick,
      dx = bx - ax,
      dy = by - ay,
      dz = bz - az,
      steps = Math.ceil(Math.hypot(dx, dy, dz) / (cs * 0.34));
    let last = -1;
    for (let q = 0; q <= steps; q++) {
      const k = q / steps,
        i = Math.floor((ax + dx * k - lo[0]) / cs),
        j = Math.floor((ay + dy * k - lo[1]) / cs),
        e = Math.floor((az + dz * k - lo[2]) / cs);
      if (i < 0 || j < 0 || e < 0 || i >= n[0] || j >= n[1] || e >= n[2]) continue;
      const o = (e * n[1] + j) * n[0] + i;
      if (o === last) continue;
      last = o;
      for (let c0 = start[o]; c0 < start[o + 1]; c0++) {
        const t = list[c0];
        if (seen[t] === T) continue;
        seen[t] = T;
        const a = idx[t * 3] * 3,
          b = idx[t * 3 + 1] * 3,
          c = idx[t * 3 + 2] * 3,
          ux = pos[b] - pos[a],
          uy = pos[b + 1] - pos[a + 1],
          uz = pos[b + 2] - pos[a + 2],
          vx = pos[c] - pos[a],
          vy = pos[c + 1] - pos[a + 1],
          vz = pos[c + 2] - pos[a + 2],
          hx = dy * vz - dz * vy,
          hy = dz * vx - dx * vz,
          hz = dx * vy - dy * vx,
          det = ux * hx + uy * hy + uz * hz;
        if (Math.abs(det) < 1e-12) continue;
        const f = 1 / det,
          sx = ax - pos[a],
          sy = ay - pos[a + 1],
          sz = az - pos[a + 2],
          u = f * (sx * hx + sy * hy + sz * hz);
        if (u < 0 || u > 1) continue;
        const wx = sy * uz - sz * uy,
          wy = sz * ux - sx * uz,
          wz = sx * uy - sy * ux,
          v = f * (dx * wx + dy * wy + dz * wz);
        if (v < 0 || u + v > 1) continue;
        const w = f * (vx * wx + vy * wy + vz * wz);
        if (w <= w0 || w > 1 || w >= OUT[0]) continue;
        let nx = uy * vz - uz * vy,
          ny = uz * vx - ux * vz,
          nz = ux * vy - uy * vx;
        const back = nx * dx + ny * dy + nz * dz > 0,
          m = (back ? -1 : 1) / (Math.hypot(nx, ny, nz) || 1);
        nx *= m;
        ny *= m;
        nz *= m;
        OUT[0] = w;
        OUT[1] = nx;
        OUT[2] = ny;
        OUT[3] = nz;
        OUT[4] = back ? 0 : 1;
      }
      if (OUT[0] < k) break;
    }
  };
  /* ---------- a surface that stands somewhere ---------- */
  const eul = new THREE.Euler(0, 0, 0, 'YXZ'),
    qua = new THREE.Quaternion();
  class Place {
    constructor(S, frame) {
      this.S = S;
      this.f = frame;
      this.q = [0, 0, 0, 1];
      this.i = [0, 0, 0, 1];
      this.fn = -1;
      /* where a hand came through it from: a plane in the world, and until which picture it counts */ this.p = [0, 0, 0, 0, 0, 0, 0];
    }
    turn() {
      if (this.fn === FN) return;
      this.fn = FN;
      const f = this.f;
      eul.set(f.pitch || 0, f.yaw || 0, f.roll || 0);
      qua.setFromEuler(eul);
      this.q[0] = qua.x;
      this.q[1] = qua.y;
      this.q[2] = qua.z;
      this.q[3] = qua.w;
      this.i[0] = -qua.x;
      this.i[1] = -qua.y;
      this.i[2] = -qua.z;
      this.i[3] = qua.w;
    }
    /* distance of a point (searched as far as r), normal in the world */
    ask(x, y, z, r, out) {
      this.turn();
      const f = this.f,
        S = this.S;
      out[0] = 9;
      if (!S.ready) {
        if (this.sorted !== FN) {
          this.sorted = FN;
          sortOn(S);
        }
        return;
      }
      qv(q3, 0, this.i, 0, x - f.x, y - f.y, z - f.z);
      nearest(S, q3[0], q3[1], q3[2], r);
      if (OUT[0] < 9) {
        const d = OUT[0];
        qv(q3, 0, this.q, 0, OUT[1], OUT[2], OUT[3]);
        out[0] = d;
        out[1] = q3[0];
        out[2] = q3[1];
        out[3] = q3[2];
      }
      const p = this.p;
      if (p[6] === FN) {
        const h = (x - p[0]) * p[3] + (y - p[1]) * p[4] + (z - p[2]) * p[5];
        if (h < 0 && h < out[0] && (x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2 - h * h < 0.04) {
          out[0] = h;
          out[1] = p[3];
          out[2] = p[4];
          out[3] = p[5];
        }
      }
    }
    /* does the arm go through it? shoulder, elbow, wrist, middle of the hand, finger ends, one after the other. The first front that is met is the side the hand belongs to; an elbow that dips in and comes out again does not count */
    through(L) {
      this.turn();
      const f = this.f,
        S = this.S,
        p = this.p;
      p[6] = -1;
      if (!S.ready) return;
      let ax = 0,
        ay = 0,
        az = 0,
        from = -1;
      for (let k = 0; k < L.length; k += 3) {
        qv(q3, 0, this.i, 0, L[k] - f.x, L[k + 1] - f.y, L[k + 2] - f.z);
        const bx = q3[0],
          by = q3[1],
          bz = q3[2];
        for (let w = 0.0005, n = 0; k && n < 6; n++) {
          between(S, ax, ay, az, bx, by, bz, w);
          w = OUT[0];
          if (w > 1) break;
          if (OUT[4] && from < 0) {
            qv(q3, 0, this.q, 0, OUT[1], OUT[2], OUT[3]);
            p[3] = q3[0];
            p[4] = q3[1];
            p[5] = q3[2];
            for (let e = 0; e < 3; e++) p[e] = L[k - 3 + e] + (L[k + e] - L[k - 3 + e]) * w;
            from = k;
          } else if (!OUT[4] && from === 3) from = -1;
          w += 0.0005;
        }
        if (from > 3) break;
        ax = bx;
        ay = by;
        az = bz;
      }
      if (from > 0) p[6] = FN;
    }
  }
  /* the inside of a vehicle for whoever sits in it; not while a door stands open or somebody is climbing in or out, for the doors turn on the picture card only */
  const cabin = c => {
    const v = c.inV || c.seatIn;
    if (!v || !v.S || (v.dA && (v.dA[0] > 0.01 || v.dA[1] > 0.01))) return null;
    const k = v.S.key || v.type,
      T = VR.types[k];
    if (!T || !T.near) return null;
    if (!SURF['car ' + k]) {
      const g = T.near.body.m.geometry;
      make('car ' + k, g.attributes.position.array, g.index.array);
    }
    if (!v.tCab || v.tCab.S !== SURF['car ' + k]) {
      v.tCab = new Place(SURF['car ' + k], v);
      v.tCab.kind = 'vehicle';
    }
    return v.tCab;
  };
  /* who drives sits in it as well */
  {
    const dd = drawDriver;
    drawDriver = function (v, q) {
      if (v.hd) v.hd.seatIn = v;
      return dd(v, q);
    };
  }
  TOUCH.surface = (name, pos, idx) => {
    make(name, pos, idx);
    return name;
  };
  TOUCH.place = (name, frame) => {
    const p = new Place(SURF[name], frame);
    PLACED.push(p);
    return p;
  };
  TOUCH.lift = p => {
    const i = PLACED.indexOf(p);
    if (i >= 0) PLACED.splice(i, 1);
  };
  /* 13ch_touch.js asks this for every near person: which surfaces are in reach */
  TOUCH.surfaces.find = (c, x, y, z, r, out) => {
    const k = cabin(c);
    if (k) out.push(k);
    for (const p of PLACED) {
      const S = p.S,
        f = p.f;
      p.turn();
      qv(q3, 0, p.i, 0, x - f.x, y + 1 - f.y, z - f.z);
      if (
        q3[0] > S.lo[0] - r &&
        q3[0] < S.hi[0] + r &&
        q3[1] > S.lo[1] - 1.2 &&
        q3[1] < S.hi[1] + 1.2 &&
        q3[2] > S.lo[2] - r &&
        q3[2] < S.hi[2] + r
      )
        out.push(p);
    }
  };
}
