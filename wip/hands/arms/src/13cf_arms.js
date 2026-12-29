/* ============================================================
   13cf  ARMS: a hand that is told where to be asks the whole arm for the most comfortable way, and gives way itself before a joint breaks.
         ARM.put(person, left, T, k)   brings a hand to a point of the world: the collar bone helps, the elbow swings to where wrist, forearm and shoulder have it easiest
         ARM.lock, ARM.free            a hand stays on a point of the world, a vehicle, a person or the other hand while everything moves
         ARM.tidy(person, dt)          the last step for every near person, whatever moved his arms before: the elbow a true hinge, the roll shared along the forearm, nothing beyond its limits
         ARM.read(person)              the same angles, only measured.  ARM.LIM = all limits in one table
         Angles come from anatomy and from 48,000 pictures of captured people. Every bone runs along its x, the elbow bends about -z, the palm looks along y of the hand
   ============================================================ */
const ARM = (() => {
  const DG = Math.PI / 180;
  /* degrees. easy = as far as people go without noticing, the other number = where the joint ends */
  const LIM = {
    collar: { up: 38, ahead: 36, back: 30 },
    /* turn of the upper arm about itself, counted from the arm hanging easily before the body */ shoulder: { mid: 45, easy: 48, far: 92 },
    elbow: { min: 3, max: 145 },
    /* palm down or up, counted from "thumb up" */ roll: { mid: 15, easyDown: 60, easyUp: 50, down: 80, up: 80 },
    wrist: { bend: 60, stretch: 64, thumb: 20, little: 30, easyBend: 28, easyStretch: 36, easyThumb: 11, easyLittle: 18 },
    /* a hand that is pressed against something (the other palm, a wall, a table) is bent back by it, further than its own muscles can */ press:
      { stretch: 78, easyStretch: 66, thumb: 28, easyThumb: 22 },
    /* how much of the roll the forearm takes; the hand joint has the rest */ share: 0.5,
    /* fastest turn of a joint, radians a second. The fastest blow has 17 */ speed: { arm: 24, hand: 30 },
  };
  let easy = null; /* limits for the short way, made when first needed */
  const LS = {},
    LO = {},
    LW = {},
    LE = {},
    LP = {}; /* the same in radians */
  function set() {
    easy = null;
    for (const [o, k] of [
      [LS, 'shoulder'],
      [LO, 'roll'],
      [LW, 'wrist'],
      [LE, 'elbow'],
      [LP, 'press'],
    ])
      for (const q in LIM[k]) o[q] = LIM[k][q] * DG;
  }
  set();
  const LF = Object.assign({}, LW) /* the wrist's limits for a free hand; LW = the ones that hold for the hand in work */,
    pressed = on => {
      flat = on;
      for (const k in LP) LW[k] = on ? LP[k] : LF[k];
    };
  /* where a relaxed upper arm points in the space of the chest (outwards, up, ahead) and two directions square to it from which its turn is counted */
  const D0 = [0.4468, -0.7447, 0.4958],
    E1 = [-0.7429, 0, 0.6694],
    E2 = [-0.4985, -0.6674, -0.5532];
  const CNT = { looks: 0, settled: 0, tidied: 0 };
  const JL = [6, 7, 8, 9],
    JR = [10, 11, 12, 13],
    _a = [0, 0, 0],
    _b = [0, 0, 0],
    _q = [0, 0, 0, 1],
    _p = [0, 0, 0, 1],
    QN = new Float64Array(12); /* new turns of upper arm, forearm, hand */
  /* the arm being worked on */
  let sd = 1 /* 1 left, -1 right */,
    L1 = 0.28,
    L2 = 0.27,
    hh = 0 /* how far the elbow stands off the straight way */,
    ca = 0,
    cb = 0,
    dead = false /* count only what is no longer easy */,
    flat = false; /* this hand is pressed against something */
  const S = [0, 0, 0] /* shoulder */,
    W = [0, 0, 0] /* wrist */,
    G = [0, 0, 0] /* the way from one to the other */,
    U = [0, 0, 0],
    V = [0, 0, 0] /* the circle the elbow may lie on */,
    C = new Float64Array(9) /* the chest: its left, up, ahead */,
    M = [0, 0, 0] /* its middle */,
    H = new Float64Array(
      9,
    ); /* the hand: way of the fingers, way the palm looks, side of the little finger (left) or of the thumb (right) */
  let wx = 0,
    wy = 0,
    wz = 0,
    ww = 0 /* a wish for the elbow, and its weight */,
    ox = 0,
    oy = 0,
    oz = 0,
    ow = 0 /* where the elbow was a moment ago */,
    wl = null; /* a wall beside him: x, y, z out of it, distance */
  /* what the last look at an elbow found: angles in radians, strain, elbow, hinge */
  const A = {
    bend: 0,
    side: 0,
    roll: 0,
    turn: 0,
    strain: 0,
    cost: 0,
    ro: 0,
    ex: 0,
    ey: 0,
    ez: 0,
    gx: 0,
    gy: 0,
    gz: 0,
    ax: 0,
    ay: 0,
    az: 0,
    fx: 0,
    fy: 0,
    fz: 0,
    nx: 0,
    ny: 0,
    nz: 0,
  };

  /* ---------- small tools ---------- */
  /* turn made of the three axes of a frame, into o at k */
  function qOf(o, k, ax, ay, az, bx, by, bz, cx, cy, cz) {
    const t = ax + by + cz;
    let x, y, z, w;
    if (t > 0) {
      w = t + 1;
      x = bz - cy;
      y = cx - az;
      z = ay - bx;
    } else if (ax > by && ax > cz) {
      w = bz - cy;
      x = 1 + ax - by - cz;
      y = bx + ay;
      z = cx + az;
    } else if (by > cz) {
      w = cx - az;
      x = bx + ay;
      y = 1 + by - ax - cz;
      z = cy + bz;
    } else {
      w = ay - bx;
      x = cx + az;
      y = cy + bz;
      z = 1 + cz - ax - by;
    }
    const l = 1 / Math.sqrt(x * x + y * y + z * z + w * w);
    o[k] = x * l;
    o[k + 1] = y * l;
    o[k + 2] = z * l;
    o[k + 3] = w * l;
  }
  const inv = q => {
    q[0] = -q[0];
    q[1] = -q[1];
    q[2] = -q[2];
    return q;
  };
  /* axes of the hand from its turn q at i */
  function handAxes(q, i) {
    for (let e = 0; e < 3; e++) {
      qv(_a, 0, q, i, e === 0 ? 1 : 0, e === 1 ? 1 : 0, e === 2 ? 1 : 0);
      H[e * 3] = _a[0];
      H[e * 3 + 1] = _a[1];
      H[e * 3 + 2] = _a[2];
    }
  }
  function chest() {
    const r = SK.rest;
    for (let e = 0; e < 3; e++) {
      const i = 36 + e * 4;
      qv(_a, 0, WQ, 12, r[i], r[i + 1], r[i + 2]);
      C[e * 3] = _a[0];
      C[e * 3 + 1] = _a[1];
      C[e * 3 + 2] = _a[2];
    }
    M[0] = WP[9];
    M[1] = WP[10];
    M[2] = WP[11];
  }
  /* shoulder, elbow, wrist and hand of one side as they are now */
  function load(l) {
    const J = l ? JL : JR,
      u = J[1] * 3,
      f = J[2] * 3,
      h = J[3] * 3,
      T = SK.lt;
    sd = l ? 1 : -1;
    L1 = Math.abs(T[f]) * RS;
    L2 = Math.abs(T[h]) * RS;
    for (let e = 0; e < 3; e++) {
      S[e] = WP[u + e];
      W[e] = WP[h + e];
    }
    handAxes(WQ, J[3] * 4);
    return J;
  }
  /* the circle on which the elbow may lie for this shoulder and wrist. A wrist that is too far is taken as far as the arm goes; gives back what is missing in metres */
  function circle() {
    let x = W[0] - S[0],
      y = W[1] - S[1],
      z = W[2] - S[2],
      d = Math.sqrt(x * x + y * y + z * z) || 1e-6,
      miss = 0;
    G[0] = x / d;
    G[1] = y / d;
    G[2] = z / d;
    const q = L1 * L1 + L2 * L2,
      max = Math.sqrt(q + 2 * L1 * L2 * Math.cos(LE.min)),
      min = Math.sqrt(q + 2 * L1 * L2 * Math.cos(LE.max)),
      n = d > max ? max : d < min ? min : d;
    if (n !== d) {
      miss = Math.abs(d - n);
      d = n;
      for (let e = 0; e < 3; e++) W[e] = S[e] + G[e] * d;
    }
    ca = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
    cb = d - ca;
    hh = Math.sqrt(Math.max(1e-10, L1 * L1 - ca * ca));
    /* first axis: "down" of the chest as near as may be; when he reaches straight down or up, "behind" */
    const up = G[0] * C[3] + G[1] * C[4] + G[2] * C[5],
      c = Math.abs(up) > 0.93 ? 6 : 3;
    const k = G[0] * C[c] + G[1] * C[c + 1] + G[2] * C[c + 2];
    let l = 0;
    for (let e = 0; e < 3; e++) {
      U[e] = G[e] * k - C[c + e];
      l += U[e] * U[e];
    }
    l = 1 / (Math.sqrt(l) || 1);
    U[0] *= l;
    U[1] *= l;
    U[2] *= l;
    V[0] = G[1] * U[2] - G[2] * U[1];
    V[1] = G[2] * U[0] - G[0] * U[2];
    V[2] = G[0] * U[1] - G[1] * U[0];
    return miss;
  }
  /* angle on that circle of an elbow at x, y, z; a straight arm is asked how its hinge lies */
  function angleOf(x, y, z, ju) {
    x -= S[0] + G[0] * ca;
    y -= S[1] + G[1] * ca;
    z -= S[2] + G[2] * ca;
    if (x * x + y * y + z * z < 1e-4 && ju) {
      qv(_a, 0, WQ, ju * 4, 0, 0, -1);
      x = G[1] * _a[2] - G[2] * _a[1];
      y = G[2] * _a[0] - G[0] * _a[2];
      z = G[0] * _a[1] - G[1] * _a[0];
    }
    return Math.atan2(x * V[0] + y * V[1] + z * V[2], x * U[0] + y * U[1] + z * U[2]);
  }
  /* strain of one joint: none in the middle, growing, steep behind its end */
  function strain(a, mid, lo, hi, from, to) {
    let t = a > mid ? (a - mid) / (hi - mid) : (mid - a) / (mid - lo);
    if (dead) t = t > 1 ? t - 1 : 0;
    const o = a > to ? a - to : a < from ? from - a : 0;
    return t * t + o * (6 + o * 60);
  }
  /* the whole arm with its elbow at the angle f: what every joint has to do for it, and how hard that is */
  function look(f) {
    CNT.looks++;
    const cf = Math.cos(f),
      sf = Math.sin(f),
      ex = U[0] * cf + V[0] * sf,
      ey = U[1] * cf + V[1] * sf,
      ez = U[2] * cf + V[2] * sf;
    /* hinge of the elbow (bending = turning about it), upper arm, forearm, and the forearm's own middle and third axis */
    const nx = ey * G[2] - ez * G[1],
      ny = ez * G[0] - ex * G[2],
      nz = ex * G[1] - ey * G[0],
      ax = (G[0] * ca + ex * hh) / L1,
      ay = (G[1] * ca + ey * hh) / L1,
      az = (G[2] * ca + ez * hh) / L1,
      fx = (G[0] * cb - ex * hh) / L2,
      fy = (G[1] * cb - ey * hh) / L2,
      fz = (G[2] * cb - ez * hh) / L2,
      mx = nx * sd,
      my = ny * sd,
      mz = nz * sd,
      tx = fy * mz - fz * my,
      ty = fz * mx - fx * mz,
      tz = fx * my - fy * mx;
    /* the hand against the forearm: first the roll, the rest is bend and side */
    const a0 = H[0] * mx + H[1] * my + H[2] * mz,
      b0 = H[0] * tx + H[1] * ty + H[2] * tz,
      r00 = H[0] * fx + H[1] * fy + H[2] * fz,
      r11 = H[3] * mx + H[4] * my + H[5] * mz,
      r21 = H[3] * tx + H[4] * ty + H[5] * tz,
      r12 = H[6] * mx + H[7] * my + H[8] * mz,
      r22 = H[6] * tx + H[7] * ty + H[8] * tz;
    let ro = 2 * Math.atan2(r21 - r12, 1 + r00 + r11 + r22);
    if (ro > Math.PI) ro -= TAU;
    else if (ro < -Math.PI) ro += TAU;
    const cr = Math.cos(ro),
      sr = Math.sin(ro),
      a = cr * a0 + sr * b0,
      b = cr * b0 - sr * a0,
      m = Math.sqrt(a * a + b * b),
      g = m > 1e-9 ? Math.atan2(m, r00) / m : 1;
    A.ro = ro;
    A.roll = ro * sd;
    A.bend = g * a;
    A.side = -g * b * sd;
    /* the upper arm about itself, in the space of the chest (right arms mirrored) */
    const X = (ax * C[0] + ay * C[1] + az * C[2]) * sd,
      Y = ax * C[3] + ay * C[4] + az * C[5],
      Z = ax * C[6] + ay * C[7] + az * C[8],
      hx = (mx * C[0] + my * C[1] + mz * C[2]) * sd,
      hy = mx * C[3] + my * C[4] + mz * C[5],
      hz = mx * C[6] + my * C[7] + mz * C[8],
      kx = Y * D0[2] - Z * D0[1],
      ky = Z * D0[0] - X * D0[2],
      kz = X * D0[1] - Y * D0[0],
      q = 1 / Math.max(0.12, 1 + X * D0[0] + Y * D0[1] + Z * D0[2]),
      ix = ky * hz - kz * hy,
      iy = kz * hx - kx * hz,
      iz = kx * hy - ky * hx,
      bx = hx + ix + (ky * iz - kz * iy) * q,
      by = hy + iy + (kz * ix - kx * iz) * q,
      bz = hz + iz + (kx * iy - ky * ix) * q;
    A.turn = Math.atan2(bx * E2[0] + by * E2[1] + bz * E2[2], bx * E1[0] + by * E1[1] + bz * E1[2]);
    let cost =
      strain(A.bend, -0.12, -LW.easyStretch, LW.easyBend, -LW.stretch, LW.bend) * 1.1 +
      strain(A.side, -0.05, -LW.easyLittle, LW.easyThumb, -LW.little, LW.thumb) +
      strain(A.roll, LO.mid, -LO.easyUp, LO.easyDown, -LO.up, LO.down) * 0.8 +
      strain(A.turn, LS.mid, LS.mid - LS.easy, LS.mid + LS.easy, LS.mid - LS.far, LS.mid + LS.far) * 0.7;
    /* the elbow: not in the ribs, rather low, near the wish of whoever asked and near its last place */
    const gx = S[0] + ax * L1,
      gy = S[1] + ay * L1,
      gz = S[2] + az * L1,
      jx = gx - M[0],
      jy = gy - M[1],
      jz = gz - M[2],
      rx = (jx * C[0] + jy * C[1] + jz * C[2]) / (0.215 * RS),
      rz = (jx * C[6] + jy * C[7] + jz * C[8]) / (0.165 * RS),
      t = rx * rx + rz * rz;
    /* captured arms may lie close to the body, that is how people stand */ const rib = dead ? 0.7 : 1;
    if (t < rib) cost += (rib - t) * 5;
    if (wl) {
      const d = gx * wl[0] + gy * wl[1] + gz * wl[2] + wl[3] - 0.055 * RS;
      if (d < 0) cost -= d * (30 - d * 300);
    }
    A.strain = cost;
    if (!dead) cost += 0.22 * (ex * C[3] + ey * C[4] + ez * C[5]);
    if (ww) cost += ww * (1 - ex * wx - ey * wy - ez * wz);
    if (ow) cost += ow * ((gx - ox) ** 2 + (gy - oy) ** 2 + (gz - oz) ** 2);
    A.ex = ex;
    A.ey = ey;
    A.ez = ez;
    A.gx = gx;
    A.gy = gy;
    A.gz = gz;
    A.ax = ax;
    A.ay = ay;
    A.az = az;
    A.fx = fx;
    A.fy = fy;
    A.fz = fz;
    A.nx = nx;
    A.ny = ny;
    A.nz = nz;
    return (A.cost = cost);
  }
  /* the easiest place for the elbow. wide: look all round, else only near f */
  function search(f, wide) {
    let best = f,
      c = look(f),
      step = 0.5;
    if (wide) {
      for (let i = 1; i < 12; i++) {
        const v = look(f + (i * TAU) / 12);
        if (v < c) {
          c = v;
          best = f + (i * TAU) / 12;
        }
      }
      step = 0.26;
    }
    for (; step > 0.025; step *= 0.5) {
      const a = look(best + step);
      if (a < c) {
        c = a;
        best += step;
        continue;
      }
      const b = look(best - step);
      if (b < c) {
        c = b;
        best -= step;
      }
    }
    /* the lowest point of a curve through three looks: no steps from picture to picture */
    const a = look(best - 0.04),
      b = look(best + 0.04),
      q = a - 2 * c + b;
    if (q > 1e-9) best += clamp((0.02 * (a - b)) / q, -0.04, 0.04);
    look(best);
    return best;
  }
  /* the upper arm turned about itself further than a shoulder can: the elbow swings just so far that it can. The arm has been looked at with f; gives back the new angle */
  function inside(f) {
    const o = () => Math.abs(wrapA(A.turn - LS.mid)) - LS.far;
    if (o() <= 0) return f;
    let bad = 0,
      good = 0;
    for (const w of [0.12, 0.3, 0.55, 0.9, 1.4, 2.1, 3]) {
      look(f + w);
      if (o() <= 0) {
        good = w;
        break;
      }
      look(f - w);
      if (o() <= 0) {
        good = -w;
        break;
      }
      bad = w;
    }
    if (!good) {
      look(f);
      return f;
    }
    bad *= Math.sign(good);
    for (let i = 0; i < 5; i++) {
      const m = (bad + good) / 2;
      look(f + m);
      if (o() <= 0) good = m;
      else bad = m;
    }
    look(f + good);
    return f + good;
  }
  /* a joint nears its end softly: up to "easy" as asked, then less and less */
  const soft = (x, easy, far) => (x <= easy ? x : easy + (far - easy) * (1 - Math.exp((easy - x) / (far - easy))));
  const both = (x, eLo, lo, eHi, hi) => (x > 0 ? soft(x, eHi, hi) : -soft(-x, eLo, lo));
  /* the axes of a hand that is bent by b, turned to the side by s and rolled by r against the forearm last looked at */
  function handFor(b, s, r) {
    A.bend = b;
    A.side = s;
    A.roll = r;
    A.ro = r * sd;
    /* fingers and palm in the forearm's space, then into the world */
    const o = Math.sqrt(b * b + s * s),
      y = o > 1e-6 ? (s * sd) / o : 0,
      z = o > 1e-6 ? b / o : 0,
      co = Math.cos(o),
      si = Math.sin(o),
      c = Math.cos(A.ro),
      n = Math.sin(A.ro),
      F1 = z * si,
      F2 = -y * si,
      Nx = -z * si,
      N1 = co + y * y * (1 - co),
      N2 = y * z * (1 - co),
      Fy = c * F1 - n * F2,
      Fz = n * F1 + c * F2,
      Ny = c * N1 - n * N2,
      Nz = n * N1 + c * N2,
      mx = A.nx * sd,
      my = A.ny * sd,
      mz = A.nz * sd,
      tx = A.fy * mz - A.fz * my,
      ty = A.fz * mx - A.fx * mz,
      tz = A.fx * my - A.fy * mx;
    H[0] = co * A.fx + Fy * mx + Fz * tx;
    H[1] = co * A.fy + Fy * my + Fz * ty;
    H[2] = co * A.fz + Fy * mz + Fz * tz;
    H[3] = Nx * A.fx + Ny * mx + Nz * tx;
    H[4] = Nx * A.fy + Ny * my + Nz * ty;
    H[5] = Nx * A.fz + Ny * mz + Nz * tz;
    H[6] = H[1] * H[5] - H[2] * H[4];
    H[7] = H[2] * H[3] - H[0] * H[5];
    H[8] = H[0] * H[4] - H[1] * H[3];
  }
  /* the hand gives way: the turn it was asked for, as far as wrist and forearm can do it. Gives back by how much it had to turn (radians) */
  function giveWay() {
    let b = both(A.bend, LW.easyStretch, LW.stretch, LW.easyBend, LW.bend),
      s = both(A.side, LW.easyLittle, LW.little, LW.easyThumb, LW.thumb);
    const r = both(A.roll, LO.easyUp, LO.up, LO.easyDown, LO.down),
      e = (b / (b > 0 ? LW.bend : LW.stretch)) ** 2 + (s / (s > 0 ? LW.thumb : LW.little)) ** 2;
    /* bent far, it can hardly go to the side as well */
    if (e > 1) {
      if (flat)
        s =
          Math.sign(s) *
          (s > 0 ? LW.thumb : LW.little) *
          Math.sqrt(
            Math.max(0, 1 - (b / (b > 0 ? LW.bend : LW.stretch)) ** 2),
          ); /* pressed palms stay flat on each other: only the side gives */
      else {
        const k = 1 / Math.sqrt(e);
        b *= k;
        s *= k;
      }
    }
    const d = Math.abs(b - A.bend) + Math.abs(s - A.side) + Math.abs(r - A.roll);
    if (d > 1e-4) handFor(b, s, r);
    return d;
  }
  /* point `at` of the hand (its own frame, metres) in the world, for a wrist at W and the axes H */
  const palmAt = (o, at) => {
    for (let e = 0; e < 3; e++) o[e] = W[e] + (H[e] * at[0] + H[3 + e] * at[1] + H[6 + e] * at[2]) * RS;
    return o;
  };
  const wristFor = (P, at) => {
    for (let e = 0; e < 3; e++) W[e] = P[e] - (H[e] * at[0] + H[3 + e] * at[1] + H[6 + e] * at[2]) * RS;
  };
  /* forearm, hand and fingers go where the turns in WQ put them */
  function chain(c, J, fingers) {
    for (const j of [J[2], J[3]]) {
      const i = j * 3,
        p = SK.par[j];
      qv(WP, i, WQ, p * 4, SK.lt[i] * RS, SK.lt[i + 1] * RS, SK.lt[i + 2] * RS);
      WP[i] += WP[p * 3];
      WP[i + 1] += WP[p * 3 + 1];
      WP[i + 2] += WP[p * 3 + 2];
    }
    if (fingers && NBn === NB) for (const i of J === JL ? LFIN : RFIN) fkBone(i, c.q);
  }
  /* the arm between the pose underneath (Q.was) and the last one it was given (Q.got) */
  function mix(c, J, Q, k) {
    const o = [0, 0, 0, 1];
    for (let i = 0; i < 3; i++) {
      qnl(o, 0, Q.was, i * 4, Q.got, i * 4, k);
      qm(WQ, J[i + 1] * 4, WQ, J[i] * 4, o, 0);
    }
    chain(c, J, true);
  }
  /* the solved arm goes into the skeleton, k = how much of it. moved: the hand is not where it was */
  function store(c, J, k, moved, Q) {
    const [jc, ju, jf, jh] = J,
      y = A.ro * LIM.share,
      cs = Math.cos(y),
      sn = Math.sin(y);
    /* x along the bone, z against the hinge, y = z cross x */
    const px = A.ay * A.nz - A.az * A.ny,
      py = A.az * A.nx - A.ax * A.nz,
      pz = A.ax * A.ny - A.ay * A.nx,
      gx = A.fy * A.nz - A.fz * A.ny,
      gy = A.fz * A.nx - A.fx * A.nz,
      gz = A.fx * A.ny - A.fy * A.nx;
    qOf(QN, 0, A.ax, A.ay, A.az, px, py, pz, -A.nx, -A.ny, -A.nz);
    qOf(
      QN,
      4,
      A.fx,
      A.fy,
      A.fz,
      gx * cs - A.nx * sn,
      gy * cs - A.ny * sn,
      gz * cs - A.nz * sn,
      -gx * sn - A.nx * cs,
      -gy * sn - A.ny * cs,
      -gz * sn - A.nz * cs,
    );
    qOf(QN, 8, H[0], H[1], H[2], H[3], H[4], H[5], H[6], H[7], H[8]);
    if (k < 0.999) {
      /* part of the way: every joint against its parent */
      let a = jc;
      const L = [];
      for (let i = 0; i < 3; i++) {
        const j = J[i + 1];
        for (let e = 0; e < 4; e++) _q[e] = WQ[a * 4 + e];
        inv(_q);
        const o = [0, 0, 0, 1],
          n = [0, 0, 0, 1];
        qm(o, 0, _q, 0, WQ, j * 4);
        if (i) {
          for (let e = 0; e < 4; e++) _q[e] = QN[(i - 1) * 4 + e];
          inv(_q);
        }
        qm(n, 0, _q, 0, QN, i * 4);
        if (Q) {
          Q.was = Q.was || new Float64Array(12);
          Q.got = Q.got || new Float64Array(12);
          for (let e = 0; e < 4; e++) {
            Q.was[i * 4 + e] = o[e];
            Q.got[i * 4 + e] = n[e];
          }
        }
        qnl(o, 0, o, 0, n, 0, k);
        L.push(o);
        a = j;
      }
      for (let i = 0; i < 3; i++) qm(WQ, J[i + 1] * 4, WQ, J[i] * 4, L[i], 0);
      moved = true;
    } else
      for (let e = 0; e < 4; e++) {
        WQ[ju * 4 + e] = QN[e];
        WQ[jf * 4 + e] = QN[4 + e];
        WQ[jh * 4 + e] = QN[8 + e];
      }
    chain(c, J, moved);
  }
  /* ---------- one person's arms: locks, the elbow's last place, how far he leans ---------- */
  const newSide = () => ({ n: -9, m: -9, e: [0, 0, 0], sum: 0, swing: 0, lock: null, miss: 0, bend: 0, side: 0, roll: 0, elbow: 0 }),
    stateOf = c => c.arm || (c.arm = { L: newSide(), R: newSide(), lf: 0, ls: 0, need: [0, 0], cap: 0, nn: -9 }),
    sumOf = J =>
      WP[J[3] * 3] +
      WP[J[3] * 3 + 1] * 3 +
      WP[J[3] * 3 + 2] * 7 +
      WQ[J[3] * 4] * 11 +
      WQ[J[3] * 4 + 1] * 13 +
      WQ[J[2] * 4] * 17 +
      WQ[J[1] * 4] * 19;
  function keep(c, l, J, miss) {
    const Q = l ? stateOf(c).L : stateOf(c).R;
    Q.sum = sumOf(J);
    Q.m = FN;
    Q.miss = miss;
    Q.bend = A.bend;
    Q.side = A.side;
    Q.roll = A.roll;
    /* the elbow in the space of the chest */ const x = WP[J[2] * 3] - M[0],
      y = WP[J[2] * 3 + 1] - M[1],
      z = WP[J[2] * 3 + 2] - M[2];
    for (let e = 0; e < 3; e++) Q.e[e] = x * C[e * 3] + y * C[e * 3 + 1] + z * C[e * 3 + 2];
    Q.n = FN;
    return Q;
  }
  /* the collar bone goes with the arm: up when the hand goes up, ahead when it reaches far ahead or across, back when it goes behind. Never less than the pose already has */
  function collar(c, l, x, y, z, k, cap = 0.2) {
    const J = l ? JL : JR,
      jc = J[0],
      ju = J[1],
      s = l ? 1 : -1,
      Q = stateOf(c);
    chest();
    const a = ju * 3,
      b = jc * 3,
      R = (Math.abs(SK.lt[J[2] * 3]) + Math.abs(SK.lt[J[3] * 3])) * RS;
    let X = x - WP[a],
      Y = y - WP[a + 1],
      Z = z - WP[a + 2];
    const d = Math.sqrt(X * X + Y * Y + Z * Z) || 1e-6,
      far = d / R,
      gx = ((X * C[0] + Y * C[1] + Z * C[2]) * s) / d,
      gy = (X * C[3] + Y * C[4] + Z * C[5]) / d,
      gz = (X * C[6] + Y * C[7] + Z * C[8]) / d;
    /* too far for the arm alone: the back shall help (ARM.pre, next time) */
    if (Q.nn !== FN) {
      Q.nn = FN;
      Q.need[0] = -0.3;
      Q.need[1] = Q.cap = 0;
    }
    /* how much nearer the shoulder comes for every radian he leans ahead, and to the side; where that is little (straight up, behind) leaning is no use */
    const more = (d - R * 0.985) * k,
      ga =
        0.5 * RS * (gz * Math.cos(Q.lf) - gy * Math.sin(Q.lf)) * (1 - smooth(0, 0.4, gy)) /* nobody bends down for what hangs above him */,
      gs = 0.5 * RS * gx;
    Q.cap = Math.max(Q.cap, cap);
    if (ga > 0.16) Q.need[0] = Math.max(Q.need[0], more / ga);
    if (gs > 0.24 && more > 0) Q.need[1] = (more / gs) * s * 0.6;
    if (k < 0.02) return;
    X = WP[a] - WP[b];
    Y = WP[a + 1] - WP[b + 1];
    Z = WP[a + 2] - WP[b + 2];
    const cx = (X * C[0] + Y * C[1] + Z * C[2]) * s,
      cy = X * C[3] + Y * C[4] + Z * C[5],
      cz = X * C[6] + Y * C[7] + Z * C[8],
      up = Math.atan2(cy, Math.hypot(cx, cz)),
      ah = Math.atan2(cz, cx),
      out = sat((far - 0.6) / 0.4),
      wUp = (-17 + 14 * (gy + 1) + 9 * Math.max(0, gy) + 7 * sat((far - 0.98) / 0.12) * Math.max(0, gy + 0.3)) * DG,
      wAh =
        (3 + 13 * Math.max(0, gz) * out + 11 * Math.max(0, -gx) + 11 * sat((far - 0.97) / 0.12) * Math.max(0, gz) - 17 * Math.max(0, -gz)) *
        DG,
      du = clamp(wUp - up, 0, 0.5) * k,
      dv = (gz < -0.2 ? clamp(wAh - ah, -0.4, 0) : clamp(wAh - ah, 0, 0.45)) * k;
    if (du < 0.004 && Math.abs(dv) < 0.004) return;
    /* about the chest's "ahead" (up) and "up" (ahead) */
    qAx(_q, C[6], C[7], C[8], du * s);
    qAx(_p, C[3], C[4], C[5], -dv * s);
    const q = [0, 0, 0, 1],
      n = [0, 0, 0, 1];
    qm(q, 0, _p, 0, _q, 0);
    qm(n, 0, q, 0, WQ, jc * 4);
    for (let e = 0; e < 4; e++) WQ[jc * 4 + e] = n[e];
    const mx = WP[a],
      my = WP[a + 1],
      mz = WP[a + 2];
    qv(WP, a, WQ, jc * 4, SK.lt[a] * RS, SK.lt[a + 1] * RS, SK.lt[a + 2] * RS);
    WP[a] += WP[b];
    WP[a + 1] += WP[b + 1];
    WP[a + 2] += WP[b + 2];
    /* the arm goes along as it is */
    const ex = WP[a] - mx,
      ey = WP[a + 1] - my,
      ez = WP[a + 2] - mz,
      go = i => {
        WP[i * 3] += ex;
        WP[i * 3 + 1] += ey;
        WP[i * 3 + 2] += ez;
      };
    go(J[2]);
    go(J[3]);
    if (NBn === NB) for (const i of l ? LFIN : RFIN) go(i);
  }
  /* ---------- bringing a hand somewhere ----------
     T.P point of the world, and which point of the hand shall lie there: T.at (frame of the hand joint), or T.spot (metres to the fingers, to the thumb, out of the palm); the hollow of the hand if both are left out
     How the hand is turned: T.f, T.n way of the fingers and of the palm, or T.q, or only one line of it:
       T.on lies along T.axis (world); on = a direction of the hand, again [to the fingers, to the thumb, out of the palm]. The turn about that line is free and goes where the arm has it easiest.
       T.tips = [from, to, best, price]: the thing may lean in the hand by so many degrees; on is then a function of the angle (radians), price is for one degree squared (0.002 cheap, 0.006 dear)
     T.free: 0 all of the turn counts · 'roll' the hand may go round T.axis (across the palm if left out) starting from f and n · 'point' only the point counts
     T.near how dear it is to leave f (0.06; 1 = about as bad as a joint at the end of its easy way), T.most how far at most (radians) · T.fresh looks for the best place anew (after a cut)
     T.pole a wish for the elbow (his own left, up, ahead; 'now' = as it is), T.wish its weight · T.wall = [x, y, z, d] a wall the elbow keeps off (x, y, z out of it) · T.lean how far the back may help, radians (0.4)
     T.in = sixteen numbers: P, f, n, axis, q and wall are given in the space of something that moves, as it stands in this picture
     A second call for the same hand in the same picture takes over from the first: k of the one goes down while that of the other goes up, and the arm does not sink in between */
  const RT = { miss: 0, bend: 0, side: 0, roll: 0, elbow: 0, lean: 0, tip: 0, round: 0, strain: 0 },
    PW = [0, 0, 0],
    H0 = new Float64Array(9);
  const unit = v => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    },
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    square = (f, n) => {
      const d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
      return unit([n[0] - f[0] * d, n[1] - f[1] * d, n[2] - f[2] * d]);
    };
  /* to the fingers, to the thumb, out of the palm: in the frame of the hand joint, once per skeleton */
  function dirs(l) {
    const k = l ? 'hdL' : 'hdR';
    if (SK[k]) return SK[k];
    const at = i => {
        const j = ((l ? 25 : 40) + i) * 3;
        return [SK.lt[j], SK.lt[j + 1], SK.lt[j + 2]];
      },
      a = at(3),
      z = at(12),
      F = unit(at(6)),
      R = square(F, [a[0] - z[0], a[1] - z[1], a[2] - z[2]]);
    return (SK[k] = [F, R, l ? cross(F, R) : cross(R, F)]);
  }
  const own = (l, v) => {
      const D = dirs(l);
      return [0, 1, 2].map(e => D[0][e] * v[0] + D[1][e] * v[1] + D[2][e] * v[2]);
    },
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* given in the space of something that moves: into the world of this picture */
  function inWorld(T) {
    const F = T.in,
      o = Object.assign({}, T),
      by = v => [
        F[0] * v[0] + F[4] * v[1] + F[8] * v[2],
        F[1] * v[0] + F[5] * v[1] + F[9] * v[2],
        F[2] * v[0] + F[6] * v[1] + F[10] * v[2],
      ],
      P = by(T.P);
    o.in = null;
    o.P = [P[0] + F[12], P[1] + F[13], P[2] + F[14]];
    for (const e of ['f', 'n', 'axis']) if (T[e]) o[e] = by(T[e]);
    if (T.q) {
      const q = [0, 0, 0, 1];
      qOf(q, 0, F[0], F[1], F[2], F[4], F[5], F[6], F[8], F[9], F[10]);
      o.q = [0, 0, 0, 1];
      qm(o.q, 0, q, 0, T.q, 0);
    }
    if (T.wall) {
      const w = by(T.wall);
      o.wall = [w[0], w[1], w[2], T.wall[3] - w[0] * F[12] - w[1] * F[13] - w[2] * F[14]];
    }
    return o;
  }
  /* hand axes from the way of the fingers f and of the palm n in the world: fingers = towards the middle knuckle, palm = towards the hollow of the hand */
  function frame(f, n, l) {
    const m = (l ? 31 : 46) * 3,
      k = l ? 'afL' : 'afR';
    let B = SK[k];
    if (!B) {
      const F = unit([SK.lt[m], SK.lt[m + 1], SK.lt[m + 2]]),
        N = square(F, hollow(l));
      B = SK[k] = [F, N, cross(F, N)];
    }
    const F = unit(f),
      N = square(F, n),
      Z = cross(F, N);
    for (let j = 0; j < 3; j++) for (let e = 0; e < 3; e++) H[j * 3 + e] = F[e] * B[0][j] + N[e] * B[1][j] + Z[e] * B[2][j];
  }
  /* wish for the elbow, square to the way from shoulder to wrist */
  function wishNow() {
    if (!ww) return;
    const d = PW[0] * G[0] + PW[1] * G[1] + PW[2] * G[2];
    wx = PW[0] - G[0] * d;
    wy = PW[1] - G[1] * d;
    wz = PW[2] - G[2] * d;
    const n = Math.sqrt(wx * wx + wy * wy + wz * wz) || 1;
    wx /= n;
    wy /= n;
    wz /= n;
  }
  /* what a hand remembers from picture to picture: where the elbow was, how it lay round the thing. One memory for every pose (T.mem, or API.who set by whoever plays poses): while one takes over
     from the other they do not pull at each other */
  function memOf(Q, T) {
    const w = T.mem || API.who;
    if (!w) return Q;
    if (T.mem) {
      if (!w.e) Object.assign(w, { e: [0, 0, 0], m: -9, put: -9, rm: -9 });
      return w;
    }
    if (!Q.by) Q.by = new Map();
    let R = Q.by.get(w);
    if (!R) Q.by.set(w, (R = { e: [0, 0, 0], m: -9, put: -9, rm: -9 }));
    return R;
  }
  /* the elbow of a moment ago holds the new one back a little: no popping between two ways that are equally easy */
  function memory(Q, w) {
    ow = 0;
    if (Q.m < FN - 2) return;
    ow = w;
    ox = M[0] + Q.e[0] * C[0] + Q.e[1] * C[3] + Q.e[2] * C[6];
    oy = M[1] + Q.e[0] * C[1] + Q.e[1] * C[4] + Q.e[2] * C[7];
    oz = M[2] + Q.e[0] * C[2] + Q.e[1] * C[5] + Q.e[2] * C[8];
  }
  /* the place asked for is too near or too far for this wrist: the hand turns about the thing it touches until the arm can do it (at most 40 degrees); the contact stays */
  function bendIn(P, at) {
    let x = W[0] - S[0],
      y = W[1] - S[1],
      z = W[2] - S[2];
    const d = Math.sqrt(x * x + y * y + z * z),
      q = L1 * L1 + L2 * L2,
      max = Math.sqrt(q + 2 * L1 * L2 * Math.cos(LE.min)) * 0.999,
      min = Math.sqrt(q + 2 * L1 * L2 * Math.cos(LE.max)) * 1.001,
      n = d > max ? max : d < min ? min : 0;
    if (!n) return;
    const r = Math.sqrt(at[0] * at[0] + at[1] * at[1] + at[2] * at[2]) * RS,
      ax = S[0] - P[0],
      ay = S[1] - P[1],
      az = S[2] - P[2],
      D = Math.sqrt(ax * ax + ay * ay + az * az);
    if (r < 0.01 || D < 1e-3) return;
    /* all wrists that touch P and that the arm can reach lie on a circle: the nearest one */
    const a = clamp((D * D + r * r - n * n) / (2 * D), -r, r),
      h = Math.sqrt(Math.max(0, r * r - a * a)),
      cx = (ax / D) * a,
      cy = (ay / D) * a,
      cz = (az / D) * a,
      wx_ = W[0] - P[0],
      wy_ = W[1] - P[1],
      wz_ = W[2] - P[2],
      k = (wx_ * ax + wy_ * ay + wz_ * az) / D;
    x = wx_ - (ax / D) * k;
    y = wy_ - (ay / D) * k;
    z = wz_ - (az / D) * k;
    const l = Math.sqrt(x * x + y * y + z * z) || 1;
    x = cx + (x / l) * h;
    y = cy + (y / l) * h;
    z = cz + (z / l) * h;
    /* the smallest turn that brings the wrist there */
    let ux = wy_ * z - wz_ * y,
      uy = wz_ * x - wx_ * z,
      uz = wx_ * y - wy_ * x;
    const m = Math.sqrt(ux * ux + uy * uy + uz * uz);
    if (m < 1e-9) return;
    const g = Math.min(0.7, Math.atan2(m, wx_ * x + wy_ * y + wz_ * z)),
      c = Math.cos(g),
      s = Math.sin(g);
    ux /= m;
    uy /= m;
    uz /= m;
    for (let j = 0; j < 9; j += 3) {
      const X = H[j],
        Y = H[j + 1],
        Z = H[j + 2],
        e = (X * ux + Y * uy + Z * uz) * (1 - c);
      H[j] = X * c + (uy * Z - uz * Y) * s + ux * e;
      H[j + 1] = Y * c + (uz * X - ux * Z) * s + uy * e;
      H[j + 2] = Z * c + (ux * Y - uy * X) * s + uz * e;
    }
    wristFor(P, at);
  }
  /* one line of the hand lies on one line of the world, the turn about it is free, and the thing may lean a little: where has the arm it easiest?
     The first time everywhere is looked at. From then on both angles glide downhill, slowly enough that nobody sees a jump */
  const RW = [0, 0, 0],
    RV = [0, 0, 0],
    DT = () => clamp(FDT, 0.004, 0.05);
  function roam(l, Q, P, at, T, e0) {
    const X = unit(T.axis || [H[6], H[7], H[8]]),
      D = dirs(l),
      tips = T.tips,
      lo = tips ? tips[0] * DG : 0,
      hi = tips ? tips[1] * DG : 0,
      mid = tips ? tips[2] * DG : 0,
      dear = tips ? (tips[3] * 0.3) / (DG * DG) : 0,
      line = e0 ? () => e0 : typeof T.on === 'function' ? g => unit(own(l, T.on(g))) : ((e0 = unit(own(l, T.on))), () => e0),
      known = Q.rm >= FN - 2 && !T.fresh,
      most = T.most || 9,
      near = T.f ? (T.near === undefined ? 0.06 : T.near) : 0;
    let e1 = line(mid);
    /* the free turn is told by where the fingers go; if they lie along the line themselves, by the thumb */
    const b = Math.abs(dot(e1, D[0])) < 0.9 ? D[0] : D[1];
    let e2, e3, w0, w1;
    const base = () => {
      e2 = square(e1, b);
      e3 = cross(e1, e2);
    };
    base();
    if (T.f) w0 = [0, 1, 2].map(e => H[e] * e2[0] + H[3 + e] * e2[1] + H[6 + e] * e2[2]);
    else {
      if (known && Q.way) qv(_a, 0, RQ, 0, Q.way[0], Q.way[1], Q.way[2]);
      else qv(_a, 0, RQ, 0, -0.5 * sd, 0.3, 0.7);
      w0 = _a.slice();
    }
    if (Math.abs(dot(unit(w0), X)) > 0.98) {
      qv(_a, 0, RQ, 0, 0, 0.7, 0.7);
      w0 = _a.slice();
    }
    w0 = square(X, w0);
    w1 = cross(X, w0);
    let g0 = T.f && known ? Q.round : 0,
      t0 = known ? clamp(Q.tip, lo, hi) : mid,
      f0 = 0,
      tl = mid;
    const lay = (g, t) => {
        if (tips && t !== tl) {
          e1 = line((tl = t));
          base();
        }
        const c = Math.cos(g),
          n = Math.sin(g);
        for (let e = 0; e < 3; e++) {
          RW[e] = w0[e] * c + w1[e] * n;
          RV[e] = w1[e] * c - w0[e] * n;
        }
        for (let j = 0; j < 3; j++) for (let e = 0; e < 3; e++) H[j * 3 + e] = X[e] * e1[j] + RW[e] * e2[j] + RV[e] * e3[j];
        wristFor(P, at);
        const m = circle();
        wishNow();
        return m * 60 + near * (1 - c) + dear * (t - mid) * (t - mid);
      },
      ask = (g, t, f) => {
        const m = lay(g, t);
        if (f === undefined) f0 = search(0, true);
        else look(f);
        return m + A.cost;
      };
    if (!known) {
      let best = 1e9,
        bg = 0,
        bt = mid,
        bf = 0;
      const n = tips ? 4 : 0,
        N = most < 3 ? 3 : 6;
      for (let i = 0; i <= n; i++) {
        const t = n ? lerp(lo, hi, i / n) : mid;
        for (let j = -N; j < (most < 3 ? N + 1 : N); j++) {
          const g = (j / N) * Math.min(most, Math.PI),
            v = ask(g, t);
          if (v < best) {
            best = v;
            bg = g;
            bt = t;
            bf = f0;
          }
        }
      }
      for (let h = 0.26; h > 0.02; h *= 0.5) {
        for (const [dg, dt] of [
          [h, 0],
          [-h, 0],
          [0, h * 0.4],
          [0, -h * 0.4],
        ]) {
          if (dt && !tips) continue;
          const g = clamp(bg + dg, -most, most),
            t = clamp(bt + dt, lo, hi);
          let v = lay(g, t);
          const f = search(bf, false);
          v += A.cost;
          if (v < best - 1e-6) {
            best = v;
            bg = g;
            bt = t;
            bf = f;
            break;
          }
        }
      }
      g0 = bg;
      t0 = bt;
    } else {
      /* downhill from where they are: three looks give slope and hollow */
      const dt = DT(),
        go = (x, a, b, f, hs, v) => {
          const y = clamp(x, a + hs, Math.max(a + hs, b - hs)),
            c0 = f(y - hs),
            c1 = f(y),
            c2 = f(y + hs),
            s = (c2 - c0) / (2 * hs),
            r = (c2 - 2 * c1 + c0) / (hs * hs),
            d = (r > 1e-4 ? -s / r : -Math.sign(s) * 9) * (1 - Math.exp(-11 * dt));
          return clamp(y + (Math.abs(d) < 3e-4 ? 0 : d), Math.max(a, x - v * dt), Math.min(b, x + v * dt));
        };
      g0 = clamp(g0, -most, most);
      lay(g0, t0);
      const f = ow ? search(angleOf(ox, oy, oz), false) : search(0, true);
      g0 = go(g0, -most - 1, most + 1, g => ask(g, t0, f), 0.05, 1.5);
      g0 = clamp(g0, -most, most);
      if (tips) t0 = go(t0, lo, hi, t => ask(g0, t, f), Math.min(0.035, (hi - lo) / 4), 1.0);
    }
    lay(g0, t0);
    Q.round = wrapA(g0);
    Q.tip = t0;
    Q.rm = FN;
    /* where that is, in his own space */ for (let e = 0; e < 4; e++) _q[e] = RQ[e];
    inv(_q);
    qv(_a, 0, _q, 0, RW[0], RW[1], RW[2]);
    Q.way = _a.slice();
  }
  function put(c, l, T, k = 1) {
    if (k < 0.004) return RT;
    if (!GRIPR) makeFists();
    if (T.in && T.in.length === 16) T = inWorld(T);
    const P = T.P,
      at = T.spot ? own(l, T.spot) : T.at || hollow(l),
      Z = stateOf(c),
      Q = l ? Z.L : Z.R;
    /* the pose before this one is going: it holds the arm until this one has it */
    if (Q.put === FN && Q.k < 0.999 && k < 0.999 && Q.s1 === sumOf(l ? JL : JR)) mix(c, l ? JL : JR, Q, Math.min(1, Q.k / (1 - k)));
    collar(c, l, P[0], P[1], P[2], (T.collar === undefined ? 1 : T.collar) * k, T.lean === undefined ? 0.4 : T.lean);
    const J = load(l),
      R = memOf(Q, T),
      known = R.put >= FN - 2 && !T.fresh;
    if (T.q) handAxes(T.q, 0);
    else if (T.f && T.n) frame(T.f, T.n, l);
    ww = 0;
    if (T.pole) {
      /* 'now' = as the arm lies at the moment */
      if (T.pole === 'now') for (let e = 0; e < 3; e++) PW[e] = WP[J[2] * 3 + e] - S[e];
      else qv(PW, 0, RQ, 0, T.pole[0], T.pole[1], T.pole[2]);
      ww = T.wish === undefined ? 0.8 : T.wish;
    }
    wl = Q.wall = T.wall || null;
    Q.wf = FN;
    memory(R, 3);
    dead = false;
    let miss = 0,
      f = 0;
    if (T.free === 'point' && !T.q && !T.f && !T.on) {
      /* only the point counts: the hand goes on in line with the forearm, the palm as it falls */
      for (let i = 0; i < 4; i++) {
        wristFor(P, at);
        miss = circle();
        wishNow();
        f = search(i ? f : 0, !i);
        handFor(-0.12, -0.03, LO.mid);
      }
    } else {
      if (T.on) roam(l, R, P, at, T);
      else if (T.free === 'roll') {
        const a = unit(T.axis || [H[6], H[7], H[8]]);
        roam(l, R, P, at, T, [dot([H[0], H[1], H[2]], a), dot([H[3], H[4], H[5]], a), dot([H[6], H[7], H[8]], a)]);
      }
      wristFor(P, at);
      bendIn(P, at);
      miss = circle();
      wishNow();
      if (ow && known) {
        const was = angleOf(ox, oy, oz, J[1]);
        f = search(was, false);
        if (A.strain > 1.2) {
          const old = A.cost,
            g = f;
          f = search(0, true);
          if (A.cost > old - 0.4) f = g;
        }
        /* and even then it swings over, it does not jump */ const v = 9 * DT();
        look((f = was + clamp(wrapA(f - was), -v, v)));
      } else f = search(0, true);
      for (let i = 0; i < 4 && giveWay() > 0.003; i++) {
        wristFor(P, at);
        bendIn(P, at);
        miss = circle();
        wishNow();
        look(f);
      }
      /* what is left over goes to the contact, not to the wrist: the point lies where it was wanted */
      if (giveWay() > 0) {
        wristFor(P, at);
        miss = circle();
        look(f);
      }
    }
    ww = ow = 0;
    wl = null;
    store(c, J, k, true, Q);
    keep(c, l, J, miss);
    palmAt(_b, at);
    RT.miss = k > 0.999 ? Math.hypot(_b[0] - P[0], _b[1] - P[1], _b[2] - P[2]) : miss;
    RT.bend = A.bend;
    RT.side = A.side;
    RT.roll = A.roll;
    RT.strain = A.strain;
    RT.elbow = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - (ca + cb) ** 2) / (2 * L1 * L2), -1, 1));
    RT.lean = Z.lf;
    RT.tip = R.rm === FN ? R.tip : 0;
    RT.round = R.rm === FN ? R.round : 0;
    Q.miss = RT.miss;
    Q.elbow = RT.elbow;
    if (R !== Q) {
      for (let e = 0; e < 3; e++) R.e[e] = Q.e[e];
      R.m = FN;
    }
    R.put = Q.put = FN;
    Q.k = k;
    Q.s1 = sumOf(J);
    /* only part of the way there: laid straight once more at the end (tidy) */ if (k < 0.999) Q.sum = NaN;
    return RT;
  }
  /* ---------- the last step for everybody ---------- */
  /* an arm that films, holds, gestures or captures have left somewhere: hand and shoulder stay where they are, the bones between them are laid as an arm has them, the elbow swings away
     if the wrist would break, and what is still too much the hand gives back, turning about its own hollow */
  function settle(c, l, T, dt, again) {
    const J = load(l),
      Z = stateOf(c),
      Q = l ? Z.L : Z.R,
      ex = WP[J[2] * 3],
      ey = WP[J[2] * 3 + 1],
      ez = WP[J[2] * 3 + 2],
      at = hollow(l);
    let moved = false;
    /* the hand is inside something (13ch): it goes the shortest way out, turned as it is */
    if (T && T.mm > 0.5) {
      W[0] += T.x;
      W[1] += T.y;
      W[2] += T.z;
      moved = true;
    }
    circle();
    const f0 = angleOf(ex, ey, ez, J[1]);
    let f = f0;
    ww = ow = 0;
    dead = true;
    wl = Q.wf === FN ? Q.wall : null;
    if (T && T.fore && T.fore.mm > 1) {
      /* the forearm is: the elbow goes aside */
      const g = 1 / Math.max(0.3, 1 - T.fore.k);
      f = angleOf(ex + T.fore.x * g, ey + T.fore.y * g, ez + T.fore.z * g, J[1]);
    }
    look(f);
    if (again || A.strain > 1e-3 || Math.abs(Q.swing) > 1e-3) {
      /* the elbow as it is now is the wish */
      if (!again && A.strain > 1e-3) {
        ww = 0.5;
        wx = A.ex;
        wy = A.ey;
        wz = A.ez;
        /* looked for from where it was found last time: no hopping between two hollows */
        f = search(f0 + (Q.n >= FN - 2 && dt !== undefined ? Q.swing : 0), false);
      }
      /* the way it is swung aside grows and goes at a human pace, whatever the pose underneath does */
      if (!again) f = f0 + pace(Q, 'swing', wrapA(f - f0), dt);
      if (API.trace) API.trace(l, f0, f, hh);
      look(f);
      f = inside(f);
      look(f);
      palmAt(_b, at);
      const x = _b[0],
        y = _b[1],
        z = _b[2];
      for (let i = 0; i < 2 && giveWay() > 0.003; i++) {
        moved = true;
        _b[0] = x;
        _b[1] = y;
        _b[2] = z;
        wristFor(_b, at);
        circle();
        look(f);
      }
      if (moved) giveWay();
    }
    ww = ow = 0;
    wl = null;
    dead = false;
    store(c, J, 1, moved);
    keep(c, l, J, 0);
  }
  /* do both palms lie against each other? */
  function palms() {
    const a = hollow(true),
      b = hollow(false);
    qv(_a, 0, WQ, 36, a[0] * RS, a[1] * RS, a[2] * RS);
    qv(_b, 0, WQ, 52, b[0] * RS, b[1] * RS, b[2] * RS);
    const d = Math.hypot(_a[0] + WP[27] - _b[0] - WP[39], _a[1] + WP[28] - _b[1] - WP[40], _a[2] + WP[29] - _b[2] - WP[41]);
    if (d > 0.09) return false;
    qv(_a, 0, WQ, 36, 0, 1, 0);
    qv(_b, 0, WQ, 52, 0, 1, 0);
    return _a[0] * _b[0] + _a[1] * _b[1] + _a[2] * _b[2] < -0.6;
  }
  /* once more after a carry-over: only the hinge and the very ends of the joints, no looking for an easier way (that has been done) */
  function ends(c, l) {
    const J = load(l),
      ex = WP[J[2] * 3],
      ey = WP[J[2] * 3 + 1],
      ez = WP[J[2] * 3 + 2];
    circle();
    ww = ow = 0;
    dead = true;
    const f = angleOf(ex, ey, ez, J[1]);
    look(f);
    inside(f);
    const b = clamp(A.bend, -LW.stretch, LW.bend),
      s = clamp(A.side, -LW.little, LW.thumb),
      r = clamp(A.roll, -LO.up, LO.down),
      moved = Math.abs(b - A.bend) + Math.abs(s - A.side) + Math.abs(r - A.roll) > 1e-4;
    if (moved) handFor(b, s, r);
    dead = false;
    store(c, J, 1, moved);
    (l ? c.arm.L : c.arm.R).sum = sumOf(J);
  }
  /* a correction goes on from where it was: at most 9 radians a second, and softly */
  function pace(Q, k, x, dt) {
    const v = Q[k];
    if (Q.n < FN - 2 || dt === undefined) return (Q[k] = x);
    if (!(dt > 0)) return v;
    const d = (x - v) * (1 - Math.exp(-26 * dt)),
      m = 9 * dt;
    return (Q[k] = v + clamp(d, -m, m));
  }
  /* on: switch for comparing (ARM.on = 0: as it was before) */
  const API = { LIM, set, on: 1, who: null, put, collar, /* for measuring */ count: CNT };
  /* most arms come straight from a capture: elbow a clean hinge, hand in its easy range. Then only the roll has to be shared along the forearm, and that goes without a single angle.
     Gives back false when the arm needs more than that */
  function quick(l) {
    if (LIM.share !== 0.5) return false;
    if (!easy)
      easy = {
        el: -Math.sin(LE.max / 2),
        up: -Math.sin(LO.easyUp / 2),
        down: Math.sin(LO.easyDown / 2),
        bend: Math.sin(LW.easyBend) * 0.94,
        stretch: -Math.sin(LW.easyStretch) * 0.94,
        thumb: Math.sin(LW.easyThumb),
        little: -Math.sin(LW.easyLittle),
      };
    const s = l ? 1 : -1,
      u = l ? 28 : 44,
      f = u + 4,
      h = u + 8,
      a = WQ[u],
      b = WQ[u + 1],
      c = WQ[u + 2],
      d = WQ[u + 3],
      e = WQ[f],
      g = WQ[f + 1],
      i = WQ[f + 2],
      j = WQ[f + 3];
    /* forearm against upper arm: a turn about z and nothing else, bent the right way */
    let x = d * e - a * j - b * i + c * g,
      y = d * g + a * i - b * j - c * e;
    if (x * x + y * y > 1e-5) return false;
    let z = d * i - a * g + b * e - c * j,
      w = d * j + a * e + b * g + c * i;
    if (w < 0) z = -z;
    if (z > -0.026 || z < easy.el) return false;
    /* hand against forearm, counted from "thumb up" */
    const k = WQ[h],
      m = WQ[h + 1],
      n = WQ[h + 2],
      o = WQ[h + 3],
      X = j * k - e * o - g * n + i * m,
      Y = j * m + e * n - g * o - i * k,
      Zz = j * n - e * m + g * k - i * o,
      Ww = j * o + e * k + g * m + i * n;
    x = (X + s * Ww) * Math.SQRT1_2;
    y = (Y - s * Zz) * Math.SQRT1_2;
    z = (Zz + s * Y) * Math.SQRT1_2;
    w = (Ww - s * X) * Math.SQRT1_2;
    if (w < 0) {
      x = -x;
      y = -y;
      z = -z;
      w = -w;
    }
    const q = Math.sqrt(x * x + w * w);
    if (q < 0.8) return false;
    const sn = x / q,
      cs = w / q;
    if (sn * s < easy.up || sn * s > easy.down) return false;
    /* what is left beside the roll: bend and side */
    const cr = cs * cs - sn * sn,
      sr = 2 * sn * cs,
      p = 2 * (x * y + w * z),
      r = 2 * (x * z - w * y),
      be = cr * p + sr * r,
      si = -(cr * r - sr * p) * s;
    if (be > easy.bend || be < easy.stretch || si > easy.thumb || si < easy.little) return false;
    /* half of the roll into the forearm: a turn about its own length */
    const c2 = Math.sqrt((1 + cs) / 2),
      s2 = sn / (2 * c2);
    WQ[f] = e * c2 + j * s2;
    WQ[f + 1] = g * c2 + i * s2;
    WQ[f + 2] = i * c2 - g * s2;
    WQ[f + 3] = j * c2 - e * s2;
    return true;
  }
  API.tidy = function (c, dt) {
    if (!API.on || (c.rd && c.st === 'down')) return;
    const Z = stateOf(c),
      near = POSEFINE && typeof TOUCH !== 'undefined' && !!TOUCH.depth;
    let seen = false,
      P = false;
    CNT.tidied++;
    if (Z.L.lock) hold(c, true, Z.L, dt);
    if (Z.R.lock) hold(c, false, Z.R, dt);
    for (let i = 0; i < 2; i++) {
      const l = i === 0,
        J = l ? JL : JR,
        Q = l ? Z.L : Z.R,
        T = near ? TOUCH.depth(c, l) : null,
        in_ = !!T && (T.mm > 0.5 || (!!T.fore && T.fore.mm > 1));
      if (!in_) {
        /* nothing has moved it since it was solved */ if (Q.n === FN && Q.sum === sumOf(J)) continue;
        if (Math.abs(Q.swing) < 1e-3 && quick(l)) {
          Q.n = FN;
          Q.swing = 0;
          Q.sum = sumOf(J);
          continue;
        }
      }
      if (!seen) {
        chest();
        P = palms();
        seen = true;
      }
      pressed(P || Q.press === FN);
      const deep = in_ && T.mm > 0.5;
      settle(c, l, T, c.o === BKQ.o ? undefined : dt);
      /* a hand that has given way may have turned a finger back in: one more look, and out once more */
      if (deep) {
        const e = TOUCH.depth(c, l);
        if (e.mm > 3) settle(c, l, e, 0, true);
      }
      CNT.settled++;
    }
    if (seen) pressed(false);
    if (near && TOUCH.keep) TOUCH.keep(c);
  };
  /* this hand is pressed against something in this picture */ API.press = (c, l) => {
    const Z = stateOf(c);
    (l ? Z.L : Z.R).press = FN;
  };
  /* before the skeleton is worked out: the back helps an arm that could not reach last time. Called from procPre (13c) */
  API.pre = function (c, dt) {
    const Z = c.arm;
    if (!Z || (Z.nn < FN - 1 && Z.lf < 0.004 && Math.abs(Z.ls) < 0.004)) return;
    const on = Z.nn >= FN - 1,
      f = on ? clamp(Z.lf + Z.need[0], 0, Z.cap) : 0,
      s = on ? clamp(Z.need[1] ? Z.ls + Z.need[1] : Z.ls * 0.7, -Z.cap / 2, Z.cap / 2) : 0,
      q = 1 - Math.exp(-(on ? 9 : 5) * dt);
    Z.lf += (f - Z.lf) * q;
    Z.ls += (s - Z.ls) * q;
    if (Z.lf > 0.004) bendF(Z.lf);
    if (Math.abs(Z.ls) > 0.004) {
      adj(1, 0, 0, 1, -Z.ls * 0.35);
      adj(2, 0, 0, 1, -Z.ls * 0.35);
      adj(3, 0, 0, 1, -Z.ls * 0.3);
    }
  };
  /* ---------- a hand that stays ----------
     to: nothing = a point of the world · 'hand' = the other hand · a vehicle · a person (with joint: a joint of the skeleton) · or a function that gives back [x, y, z, turn x, y, z, w] of anything that moves, or its sixteen numbers */
  const FR = [0, 0, 0, 0, 0, 0, 1];
  function placeOf(c, l, K) {
    const t = K.to;
    FR[0] = FR[1] = FR[2] = FR[3] = FR[4] = FR[5] = 0;
    FR[6] = 1;
    if (!t) return true;
    if (typeof t === 'function') {
      const r = t();
      if (!r) return false;
      if (r.length === 16) {
        qOf(FR, 3, r[0], r[1], r[2], r[4], r[5], r[6], r[8], r[9], r[10]);
        for (let e = 0; e < 3; e++) FR[e] = r[12 + e];
        return true;
      }
      for (let e = 0; e < 7; e++) FR[e] = r[e] === undefined ? (e === 6 ? 1 : 0) : r[e];
      return true;
    }
    if (t === 'hand') {
      const j = l ? 13 : 9;
      for (let e = 0; e < 3; e++) FR[e] = WP[j * 3 + e];
      for (let e = 0; e < 4; e++) FR[3 + e] = WQ[j * 4 + e];
      return true;
    }
    if (t.S && t.yaw !== undefined && t.o === undefined) {
      /* a vehicle: its place, its heading and how it pitches and rolls */
      if (t.gone) return false;
      const q = t.q || t.quat;
      FR[0] = t.x;
      FR[1] = t.y0 === undefined ? t.y : t.y0;
      FR[2] = t.z;
      if (q && q.w !== undefined) {
        FR[3] = q.x;
        FR[4] = q.y;
        FR[5] = q.z;
        FR[6] = q.w;
      } else {
        FR[4] = Math.sin(t.yaw / 2);
        FR[6] = Math.cos(t.yaw / 2);
      }
      return true;
    }
    if (t.o) {
      const b = t.body && t.body.sk,
        j = K.joint;
      if (t.gone || t.st === 'down') return false;
      if (j !== undefined && b && t.body.skn >= FN - 2) {
        for (let e = 0; e < 3; e++) FR[e] = b[j * 3 + e];
        for (let e = 0; e < 4; e++) FR[3 + e] = b[66 + j * 4 + e];
        return true;
      }
      FR[0] = t.x;
      FR[1] = t.y;
      FR[2] = t.z;
      FR[4] = Math.sin(t.yaw / 2);
      FR[6] = Math.cos(t.yaw / 2);
      return true;
    }
    return false;
  }
  /* the hand is on it from now on. T as in put, in the world of this moment; T.in = seconds until it is there (0.18), T.slide = metres a second it may slide along T.axis */
  API.lock = function (c, l, to, T) {
    const Z = stateOf(c),
      Q = l ? Z.L : Z.R,
      K = {
        to: to || null,
        joint: T.joint,
        T: Object.assign({}, T),
        t: 0,
        in: T.in === undefined ? 0.18 : T.in,
        out: 0,
        end: 0,
        bad: 0,
        new: true,
        id: T.keep || ++API.ids,
      };
    Q.lock = K;
    if (to !== 'hand' && placeOf(c, l, K)) take(K);
    return K.id;
  };
  /* the point and the turn in the space of the thing */
  function take(K) {
    const T = K.T,
      q = [-FR[3], -FR[4], -FR[5], FR[6]],
      inTo = v => {
        const o = [0, 0, 0];
        qv(o, 0, q, 0, v[0], v[1], v[2]);
        return o;
      };
    K.P = inTo([T.P[0] - FR[0], T.P[1] - FR[1], T.P[2] - FR[2]]);
    for (const e of ['f', 'n', 'axis']) if (T[e]) K[e] = inTo(T[e]);
    if (T.q) {
      K.q = [0, 0, 0, 1];
      qm(K.q, 0, q, 0, T.q, 0);
    }
    K.last = FR.slice();
    K.new = false;
  }
  API.ids = 0;
  API.free = function (c, l, sec = 0.25) {
    const K = c.arm && (l ? c.arm.L : c.arm.R).lock;
    if (!K || K.end) return;
    K.end = Math.max(0.01, sec);
    K.out = 0;
  };
  API.locked = (c, l) => {
    const K = c.arm && (l ? c.arm.L : c.arm.R).lock;
    return !!K && !K.end;
  };
  function hold(c, l, Q, dt) {
    const K = Q.lock,
      T = K.T;
    if (!placeOf(c, l, K)) {
      if (K.new) return void (Q.lock = null);
      API.free(c, l, 0.2);
      /* what it held on to is gone: let go from the last place */ for (let e = 0; e < 7; e++) FR[e] = K.last[e];
    }
    if (K.new) take(K);
    K.last = FR.slice();
    const out = v => {
      const o = [0, 0, 0];
      qv(o, 0, FR, 3, v[0], v[1], v[2]);
      return o;
    };
    const P = out(K.P);
    T.P = [P[0] + FR[0], P[1] + FR[1], P[2] + FR[2]];
    for (const e of ['f', 'n', 'axis']) if (K[e]) T[e] = out(K[e]);
    if (K.q) {
      const o = [0, 0, 0, 1];
      qm(o, 0, FR, 3, K.q, 0);
      T.q = o;
    }
    K.t += dt;
    let k = K.in > 0 ? smooth(0, 1, K.t / K.in) : 1;
    if (K.end) {
      K.out += dt;
      k *= 1 - smooth(0, 1, K.out / K.end);
      if (K.out >= K.end) {
        Q.lock = null;
        return;
      }
    }
    K.now = k * (T.k === undefined ? 1 : T.k);
    const r = put(c, l, T, K.now);
    /* no longer to be reached: it lets go by itself, never a stretched arm */
    const m = T.slack || 0.03;
    K.bad = r.miss > m && K.t > K.in + 0.45 /* the back needs a moment to help */ ? K.bad + dt * (r.miss > m * 3 ? 4 : 1) : 0;
    if (K.bad > 0.15 && !K.end) API.free(c, l, 0.25);
  }
  API.after = function (c) {
    for (const l of [true, false]) {
      const Q = l ? c.arm.L : c.arm.R,
        K = Q.lock;
      chest();
      if (K && K.last && Q.n === FN) put(c, l, K.T, K.now);
      else ends(c, l);
    }
  };
  /* ---------- only measuring ----------
     degrees and millimetres of both arms as they stand in the skeleton: bend (+ towards the palm), side (+ towards the thumb), roll (+ palm down), elbow, off (how far the elbow leaves its hinge),
     wrist (roll that the hand joint itself carries), turn of the upper arm, collar up and ahead, long (bones longer than they are), over = the largest excess over LIM and which joint it is */
  API.read = function (c) {
    chest();
    const out = {},
      g = v => v / DG;
    for (const l of [true, false]) {
      const J = load(l),
        [jc, ju, jf, jh] = J,
        E = [WP[jf * 3], WP[jf * 3 + 1], WP[jf * 3 + 2]],
        len = (a, b) => Math.hypot(WP[a * 3] - WP[b * 3], WP[a * 3 + 1] - WP[b * 3 + 1], WP[a * 3 + 2] - WP[b * 3 + 2]),
        long = Math.max(Math.abs(len(ju, jf) - L1), Math.abs(len(jf, jh) - L2));
      const w0 = W.slice();
      circle();
      for (let e = 0; e < 3; e++) W[e] = w0[e];
      dead = false;
      ww = ow = 0;
      look(angleOf(E[0], E[1], E[2], ju));
      const r = {
        bend: g(A.bend),
        side: g(A.side),
        roll: g(A.roll),
        turn: g(A.turn),
        elbow: g(Math.acos(clamp(A.ax * A.fx + A.ay * A.fy + A.az * A.fz, -1, 1))),
        long: long * 1000,
      };
      /* the hinge as it is drawn */ qv(_a, 0, WQ, ju * 4, 0, 0, 1);
      r.off = g(Math.asin(clamp(Math.abs(_a[0] * A.fx + _a[1] * A.fy + _a[2] * A.fz), 0, 1)));
      /* the part of the roll that the hand joint carries: the same against the forearm's joint as it is drawn */ qv(
        _a,
        0,
        WQ,
        jf * 4,
        0,
        0,
        -sd,
      );
      const t1 = A.fy * _a[2] - A.fz * _a[1],
        t2 = A.fz * _a[0] - A.fx * _a[2],
        t3 = A.fx * _a[1] - A.fy * _a[0],
        dot = (i, x, y, z) => H[i] * x + H[i + 1] * y + H[i + 2] * z;
      let t =
        2 *
        Math.atan2(
          dot(3, t1, t2, t3) - dot(6, _a[0], _a[1], _a[2]),
          1 + dot(0, A.fx, A.fy, A.fz) + dot(3, _a[0], _a[1], _a[2]) + dot(6, t1, t2, t3),
        );
      if (t > Math.PI) t -= TAU;
      if (t < -Math.PI) t += TAU;
      r.wrist = g(t) * sd;
      const X = WP[ju * 3] - WP[jc * 3],
        Y = WP[ju * 3 + 1] - WP[jc * 3 + 1],
        Z = WP[ju * 3 + 2] - WP[jc * 3 + 2],
        cx = (X * C[0] + Y * C[1] + Z * C[2]) * sd,
        cy = X * C[3] + Y * C[4] + Z * C[5],
        cz = X * C[6] + Y * C[7] + Z * C[8];
      r.collarUp = g(Math.atan2(cy, Math.hypot(cx, cz)));
      r.collarAhead = g(Math.atan2(cz, cx));
      const L = palms() || (c.arm && (l ? c.arm.L : c.arm.R).press === FN) ? Object.assign({}, LIM.wrist, LIM.press) : LIM.wrist,
        o = LIM.roll,
        T = [
          ['bend', r.bend > 0 ? r.bend - L.bend : -r.bend - L.stretch],
          ['side', r.side > 0 ? r.side - L.thumb : -r.side - L.little],
          ['roll', r.roll > 0 ? r.roll - o.down : -r.roll - o.up],
          ['shoulder', Math.abs(((((r.turn - LIM.shoulder.mid + 180) % 360) + 360) % 360) - 180) - LIM.shoulder.far],
          ['elbow', r.elbow - LIM.elbow.max],
          ['hinge', r.off - 3],
        ];
      T.sort((a, b) => b[1] - a[1]);
      r.over = Math.max(0, T[0][1]);
      r.what = T[0][1] > 0 ? T[0][0] : '';
      out[l ? 'L' : 'R'] = r;
    }
    return out;
  };
  return API;
})();
