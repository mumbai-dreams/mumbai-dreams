/* ============================================================
   13cc  LOOSE THINGS: open shirt, hem, hair, chain, later plait, sari end and bag. Each is a joint of its own in the bone table (rows 60 to 67, agreed with 13b): its parent, turned about a hinge.
         Its free end is one point with weight that hangs, swings, is blown about and cannot go into the body. Nothing swings: the joint equals its parent, and the mesh sits as it was modelled
   ============================================================ */
/* row -> [hinge x, y, z and length in the resting pose (metres), parent joint, way it can lift freely x y z, pull back to its modelled place, damping, wind, furthest swing in radians, how far inwards, fastest turn in radians a second].
   HUM.loose (13b), if it is there, brings the hinges and lengths that belong to the mesh */
const LOOSEJ = {
  60: [0.086, 1.405, 0.072, 0.48, 3, 0.25, 0, 1, 26, 3.4, 1, 0.5, 0.05, 8],
  61: [-0.086, 1.405, 0.072, 0.48, 3, -0.25, 0, 1, 26, 3.4, 1, 0.5, 0.05, 8],
  62: [0, 1.345, -0.128, 0.44, 3, 0, 0, -1, 30, 3.8, 1, 0.42, 0.04, 8],
  63: [0, 1.655, -0.085, 0.16, 5, 0, 0.15, -1, 95, 8, 0.45, 0.6, 0.06, 6],
  64: [0.004, 1.772, 0.092, 0.09, 5, 0, 0.1, 1, 160, 10, 0.4, 0.5, 0.1, 6],
  65: [0, 1.478, 0.034, 0.13, 3, 0, 0, 1, 14, 3.2, 0.15, 0.7, 0.04, 8],
};
const LOOSEN = [60, 61, 62, 63, 64, 65],
  _lsA = [0, 0, 0],
  _lsB = [0, 0, 0];
const looseOf = c =>
  c.ls || (c.ls = { n: -9, p: new Float64Array(18), v: new Float64Array(18), d: new Float64Array(18), u: new Float64Array(18) });
/* B = bone table, a = first number of this person's row. Called right after rowOut (13c) */
function looseRows(c, B, a) {
  if (NJ < 66 || !c) return;
  {
    const T = HUM.by[c.o.ty];
    if (!T || !T.hero) {
      /* nobody else wears anything that swings yet: the rows follow chest and head */ for (let j = 60; j < NJ; j++) {
        const p = a + (j === 63 || j === 64 ? 5 : 3) * 12;
        B.copyWithin(a + j * 12, p, p + 12);
      }
      return;
    }
  }
  const S = looseOf(c),
    fresh = S.n !== FN - 1,
    dt = Math.min(FDT, 0.05),
    T = GU.uTime.value,
    own = HUM.loose && HUM.loose[SK.k];
  S.n = FN;
  /* wind: a breeze that comes and goes, more in rain */ const br =
      (0.6 + 0.5 * Math.sin(T * 0.9 + c.x * 0.05) + 0.35 * Math.sin(T * 2.3 + c.z * 0.08)) *
      (typeof WX !== 'undefined' ? 1.1 + 2.6 * (WX.wind || 0) : 1.6),
    wx = br * 0.9,
    wz = br * 0.35;
  for (let q = 0; q < LOOSEN.length; q++) {
    const j = LOOSEN[q],
      J = LOOSEJ[j],
      H = (own && own[j]) || J,
      L = H[3] * RS,
      m = a + J[4] * 12,
      k = q * 3,
      r0 = B[m],
      r1 = B[m + 1],
      r2 = B[m + 2],
      r4 = B[m + 4],
      r5 = B[m + 5],
      r6 = B[m + 6],
      r8 = B[m + 8],
      r9 = B[m + 9],
      r10 = B[m + 10],
      hx = r0 * H[0] + r1 * H[1] + r2 * H[2] + B[m + 3],
      hy = r4 * H[0] + r5 * H[1] + r6 * H[2] + B[m + 7],
      hz = r8 * H[0] + r9 * H[1] + r10 * H[2] + B[m + 11];
    /* the modelled place of the free end: straight below the hinge in the resting pose */ const nx = -r1 / RS,
      ny = -r5 / RS,
      nz = -r9 / RS;
    const P = S.p,
      V = S.v;
    let x = P[k],
      y = P[k + 1],
      z = P[k + 2];
    if (fresh || Math.abs(x - hx) + Math.abs(y - hy) + Math.abs(z - hz) > 3) {
      x = hx + nx * L;
      y = hy + ny * L;
      z = hz + nz * L;
      V[k] = V[k + 1] = V[k + 2] = 0;
      S.u[k] = nx;
      S.u[k + 1] = ny;
      S.u[k + 2] = nz;
    } else {
      const n = dt > 0.02 ? 3 : 2,
        h = dt / n,
        dg = J[9] * J[10];
      let vx = V[k],
        vy = V[k + 1],
        vz = V[k + 2];
      const x0 = x,
        y0 = y,
        z0 = z;
      for (let s = 0; s < n; s++) {
        /* hinge moves on evenly within the frame */ const e = (s + 1) / n,
          X = S.d[k] + (hx - S.d[k]) * e,
          Y = S.d[k + 1] + (hy - S.d[k + 1]) * e,
          Z = S.d[k + 2] + (hz - S.d[k + 2]) * e;
        vx += ((X + nx * L - x) * J[8] + (wx - vx) * dg) * h;
        vy += ((Y + ny * L - y) * J[8] - 9.8 * 0.55 - vy * dg * 0.8) * h;
        vz += ((Z + nz * L - z) * J[8] + (wz - vz) * dg) * h;
        let px = x + vx * h - X,
          py = y + vy * h - Y,
          pz = z + vz * h - Z,
          l = 1 / (Math.sqrt(px * px + py * py + pz * pz) || 1);
        px *= l;
        py *= l;
        pz *= l;
        /* no whipping: it turns at most so fast */ {
          const U = S.u,
            ax = px - U[k],
            ay = py - U[k + 1],
            az = pz - U[k + 2],
            g = Math.sqrt(ax * ax + ay * ay + az * az),
            m = J[13] * h;
          if (g > m) {
            px = U[k] + (ax * m) / g;
            py = U[k + 1] + (ay * m) / g;
            pz = U[k + 2] + (az * m) / g;
            l = 1 / (Math.sqrt(px * px + py * py + pz * pz) || 1);
            px *= l;
            py *= l;
            pz *= l;
          }
        }
        /* in the resting space: not into the body, not too far out */ let ux = (r0 * px + r4 * py + r8 * pz) / RS,
          uy = (r1 * px + r5 * py + r9 * pz) / RS,
          uz = (r2 * px + r6 * py + r10 * pz) / RS;
        const ox = J[5],
          oy = J[6],
          oz = J[7],
          ol = 1 / Math.hypot(ox, oy, oz),
          out = (ux * ox + uy * oy + uz * oz) * ol,
          lim = -J[12];
        if (out < lim) {
          const g = lim - out;
          ux += ox * ol * g;
          uy += oy * ol * g;
          uz += oz * ol * g;
        }
        const c1 = Math.cos(J[11]);
        if (-uy < c1) {
          const s1 = Math.sin(J[11]) / (Math.hypot(ux, uz) || 1);
          ux *= s1;
          uz *= s1;
          uy = -c1;
        }
        l = 1 / (Math.hypot(ux, uy, uz) || 1);
        ux *= l;
        uy *= l;
        uz *= l;
        px = (r0 * ux + r1 * uy + r2 * uz) / RS;
        py = (r4 * ux + r5 * uy + r6 * uz) / RS;
        pz = (r8 * ux + r9 * uy + r10 * uz) / RS;
        S.u[k] = px;
        S.u[k + 1] = py;
        S.u[k + 2] = pz;
        const xn = X + px * L,
          yn = Y + py * L,
          zn = Z + pz * L;
        vx = (xn - x) / h;
        vy = (yn - y) / h;
        vz = (zn - z) / h;
        const sp = Math.hypot(vx, vy, vz);
        if (sp > 14) {
          vx *= 14 / sp;
          vy *= 14 / sp;
          vz *= 14 / sp;
        }
        x = xn;
        y = yn;
        z = zn;
      }
      V[k] = vx;
      V[k + 1] = vy;
      V[k + 2] = vz;
    }
    P[k] = x;
    P[k + 1] = y;
    P[k + 2] = z;
    S.d[k] = hx;
    S.d[k + 1] = hy;
    S.d[k + 2] = hz;
    /* turning from "straight down" to where the end is now, in the resting space, about the hinge */ let px = (x - hx) / L,
      py = (y - hy) / L,
      pz = (z - hz) / L,
      ux = (r0 * px + r4 * py + r8 * pz) / RS,
      uy = (r1 * px + r5 * py + r9 * pz) / RS,
      uz = (r2 * px + r6 * py + r10 * pz) / RS,
      l = 1 / (Math.hypot(ux, uy, uz) || 1);
    ux *= l;
    uy *= l;
    uz *= l;
    /* from (0,-1,0) to u: axis (0,-1,0) x u = (-uz, 0, ux), cosine -uy */ const C = clamp(-uy, -1, 1),
      g = 1 / (1 + Math.max(C, -0.99)),
      ax = -uz,
      az = ux,
      m00 = C + ax * ax * g,
      m02 = ax * az * g,
      m01 = -az,
      m10 = az,
      m11 = C,
      m12 = -ax,
      m20 = az * ax * g,
      m21 = ax,
      m22 = C + az * az * g;
    const tx = H[0] - (m00 * H[0] + m01 * H[1] + m02 * H[2]),
      ty = H[1] - (m10 * H[0] + m11 * H[1] + m12 * H[2]),
      tz = H[2] - (m20 * H[0] + m21 * H[1] + m22 * H[2]),
      o = a + j * 12;
    for (let e = 0; e < 3; e++) {
      const s = m + e * 4,
        A = B[s],
        D = B[s + 1],
        E = B[s + 2];
      B[o + e * 4] = A * m00 + D * m10 + E * m20;
      B[o + e * 4 + 1] = A * m01 + D * m11 + E * m21;
      B[o + e * 4 + 2] = A * m02 + D * m12 + E * m22;
      B[o + e * 4 + 3] = A * tx + D * ty + E * tz + B[s + 3];
    }
  }
  for (let j = 66; j < NJ; j++) B.copyWithin(a + j * 12, a + 36, a + 48);
}
