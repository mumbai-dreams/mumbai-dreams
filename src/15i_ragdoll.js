/* ============================================================
   15i  FALLING BODIES: eleven solid parts (hips, chest, head, arms, forearms, thighs, shins) with the weight and thickness of the real ones, held together by
        joints that go as far as a living person's and no further: knees and elbows one way, hips, shoulders, back and neck inside a cone. They start in exactly
        the pose the person was drawn in and with its movement, keep some tension for a moment and catch themselves with their hands, and lie still at the end.
        c.rd = { P, O: fifteen points and where they were 1/90 s ago (0 hips, 1 chest, 2 head, 3-5 left arm, 6-8 right arm, 9-11 left leg, 12-14 right leg), B: the parts }
        ragPush(r, x, y, z, i): a push in metres a second, i = only that point's part.   Replaces the point-and-stick figure of 13c
   ============================================================ */
let RGH = 1 / 480;
const RGN = 11,
  RGB_ = [0, 3, 5, 7, 8, 11, 12, 14, 15, 18, 19],
  RGP = [0, 1, 2, 1, 4, 4, 1, 6, 6, 0, 8, 8, 0, 10, 10] /* which part carries point 0..14 */,
  RGT = [0, 1, 2, 3, 4, 6, 7, 9, 10, 12, 13];
/* joints: parent, child */ const RGJ = [
  [0, 1],
  [1, 2],
  [1, 3],
  [3, 4],
  [1, 5],
  [5, 6],
  [0, 7],
  [7, 8],
  [0, 9],
  [9, 10],
];
/* limits in radians. back and neck: bent forward, back, to a side, turned. hip: thigh forward, back, outward, inward, turned */
const RGL = {
  back: [1.15, 0.42, 0.5, 0.62],
  neck: [0.8, 0.72, 0.62, 0.95],
  hip: [2.05, 0.34, 0.8, 0.4, 0.62],
  arm: 2.1,
  armT: 1.45,
  elbow: [-0.38, 2.1],
  fore: 1.25,
  knee: [-0.1, 2.35],
  shin: 0.18,
};
/* what a body is made of, once per skeleton, in the space of its resting pose and in metres for size 1 */
function ragRig(sk) {
  if (sk.rig) return sk.rig;
  const R = sk.rest,
    f = sk.k === 'f',
    J = i => [R[i * 12 + 3], R[i * 12 + 7], R[i * 12 + 11]],
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    add = (a, x, y, z) => [a[0] + x, a[1] + y, a[2] + z],
    nm = a => {
      const l = Math.hypot(...a) || 1;
      return a.map(v => v / l);
    },
    sub = (a, b) => a.map((v, i) => v - b[i]),
    cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const by = f ? -0.022 : 0.01,
    back = mix(J(2), J(3), 0.5),
    hand = s => add(J(s ? 13 : 9), (s ? -1 : 1) * 0.045, -0.092, 0.038),
    C = [
      add(J(0), 0, 0.035, by),
      [0, f ? 1.345 : 1.385, f ? -0.045 : -0.008],
      f ? [0, 1.612, -0.04] : [0, 1.682, 0.032],
      mix(J(7), J(8), 0.5),
      mix(J(8), J(9), 0.66),
      mix(J(11), J(12), 0.5),
      mix(J(12), J(13), 0.66),
      mix(J(14), J(15), 0.44),
      mix(J(15), J(16), 0.52),
      mix(J(18), J(19), 0.44),
      mix(J(19), J(20), 0.52),
    ];
  /* share of the weight, thickness, length */ const M = [0.225, 0.27, 0.08, 0.031, 0.027, 0.031, 0.027, 0.1, 0.063, 0.1, 0.063],
    T = [0.13, 0.13, 0.1, 0.05, 0.042, 0.05, 0.042, 0.078, 0.056, 0.078, 0.056],
    L = [0.28, 0.3, 0.2, 0.29, 0.36, 0.29, 0.36, 0.42, 0.46, 0.42, 0.46],
    U = [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
      nm(sub(J(8), J(7))),
      nm(sub(J(9), J(8))),
      nm(sub(J(12), J(11))),
      nm(sub(J(13), J(12))),
      nm(sub(J(15), J(14))),
      nm(sub(J(16), J(15))),
      nm(sub(J(19), J(18))),
      nm(sub(J(20), J(19))),
    ];
  const at = [back, J(4), J(7), J(8), J(11), J(12), J(14), J(15), J(18), J(19)],
    ra = [],
    rb = [];
  RGJ.forEach(([a, b], k) => {
    ra.push(...sub(at[k], C[a]));
    rb.push(...sub(at[k], C[b]));
  });
  /* balls that touch the world: part, middle, radius, point it belongs to */ const w = f ? 0.9 : 1,
    S = [
      [0, [0.055 * w, J(0)[1] + 0.005, by], 0.128 * w, 0],
      [0, [-0.055 * w, J(0)[1] + 0.005, by], 0.128 * w, 0],
      [0, [0, f ? 1.115 : 1.12, by], 0.122 * w, 0],
      [1, [0.085 * w, f ? 1.36 : 1.405, C[1][2]], 0.114 * w, 1],
      [1, [-0.085 * w, f ? 1.36 : 1.405, C[1][2]], 0.114 * w, 1],
      [2, C[2], 0.102 * (f ? 0.96 : 1), 2],
      [3, J(8), 0.046 * w, 4],
      [4, hand(0), 0.04, 5],
      [5, J(12), 0.046 * w, 7],
      [6, hand(1), 0.04, 8],
      [7, J(15), 0.06 * w, 10],
      [8, add(J(16), 0.004, -0.026, -0.05), 0.044, 11],
      [8, add(J(16), 0.03, -0.146, 0.046), 0.034, 11],
      [9, J(19), 0.06 * w, 13],
      [10, add(J(20), -0.004, -0.026, -0.05), 0.044, 14],
      [10, add(J(20), -0.03, -0.146, 0.046), 0.034, 14],
    ];
  /* arms and knees against the trunk: part of the trunk, half width, height and depth of its middle, radius | ball */ const Q = [
      [1, 0.075 * w, f ? 1.36 : 1.4, C[1][2], 0.112 * w],
      [0, 0.055 * w, f ? 1.1 : 1.1, by, 0.118 * w],
      [0, 0.06 * w, J(0)[1], by, 0.125 * w],
    ],
    QP = [];
  for (const [t, bs] of [
    [0, [7, 9, 10, 13]],
    [1, [6, 7, 8, 9]],
    [2, [7, 9]],
  ])
    for (const b of bs) QP.push([t, b]);
  const hinge = (a, b, c) => nm(cr(sub(J(b), J(a)), sub(J(c), J(b))));
  return (sk.rig = {
    C,
    M,
    T,
    L,
    U,
    ra,
    rb,
    S,
    Q: Q.map(q => [q[0], q[1], q[2] - C[q[0]][1], q[3] - C[q[0]][2], q[4]]),
    QP,
    eL: hinge(7, 8, 9),
    eR: hinge(11, 12, 13),
    J,
    by: Array.from({ length: 15 }, (_, i) => S.map((q, k) => (q[3] === i ? k : -1)).filter(k => k >= 0)),
  });
}
/* a part may be asked for its own weight against being turned about (x, y, z): what that turning does to it comes back in _rgW */
const _rgW = new Float64Array(3),
  _rgA = new Float64Array(3),
  _rgB = new Float64Array(3),
  _rgC = new Float64Array(3),
  _rgQ = new Float64Array(4),
  _rgT = new Float64Array(4);
/* the same sums as qm and qv of 13c, but only ever for one kind of list: a function that sees every kind is several times slower */
function rgM(o, k, a, i, b, j) {
  const ax = a[i],
    ay = a[i + 1],
    az = a[i + 2],
    aw = a[i + 3],
    bx = b[j],
    by = b[j + 1],
    bz = b[j + 2],
    bw = b[j + 3];
  o[k] = aw * bx + ax * bw + ay * bz - az * by;
  o[k + 1] = aw * by - ax * bz + ay * bw + az * bx;
  o[k + 2] = aw * bz + ax * by - ay * bx + az * bw;
  o[k + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
function rgV(o, q, i, x, y, z) {
  const a = q[i],
    b = q[i + 1],
    c = q[i + 2],
    w = q[i + 3],
    tx = 2 * (b * z - c * y),
    ty = 2 * (c * x - a * z),
    tz = 2 * (a * y - b * x);
  o[0] = x + w * tx + b * tz - c * ty;
  o[1] = y + w * ty + c * tx - a * tz;
  o[2] = z + w * tz + a * ty - b * tx;
}
function ragInv(B, i, x, y, z) {
  const k = i * 3,
    a = B.u[k],
    b = B.u[k + 1],
    c = B.u[k + 2],
    t = B.iT[i],
    d = (B.iL[i] - t) * (a * x + b * y + c * z);
  _rgW[0] = t * x + d * a;
  _rgW[1] = t * y + d * b;
  _rgW[2] = t * z + d * c;
  return x * _rgW[0] + y * _rgW[1] + z * _rgW[2];
}
/* turn a part by the small rotation (x, y, z) */
function ragTurn(B, i, x, y, z) {
  const k = i * 4,
    Q = B.q,
    a = Q[k],
    b = Q[k + 1],
    c = Q[k + 2],
    w = Q[k + 3];
  let p = a + 0.5 * (x * w + y * c - z * b),
    q = b + 0.5 * (y * w + z * a - x * c),
    r = c + 0.5 * (z * w + x * b - y * a),
    s = w - 0.5 * (x * a + y * b + z * c);
  const l = 1 / Math.sqrt(p * p + q * q + r * r + s * s);
  p *= l;
  q *= l;
  r *= l;
  s *= l;
  Q[k] = p;
  Q[k + 1] = q;
  Q[k + 2] = r;
  Q[k + 3] = s;
  const m = i * 3,
    U = B.U,
    x0 = U[m],
    y0 = U[m + 1],
    z0 = U[m + 2],
    tx = 2 * (q * z0 - r * y0),
    ty = 2 * (r * x0 - p * z0),
    tz = 2 * (p * y0 - q * x0);
  B.u[m] = x0 + s * tx + q * tz - r * ty;
  B.u[m + 1] = y0 + s * ty + r * tx - p * tz;
  B.u[m + 2] = z0 + s * tz + p * ty - q * tx;
}
/* the two ends of a joint are brought together */
function ragJoint(B, k) {
  const a = RGJ[k][0],
    b = RGJ[k][1],
    m = k * 3,
    X = B.x;
  rgV(_rgA, B.q, a * 4, B.ra[m], B.ra[m + 1], B.ra[m + 2]);
  rgV(_rgB, B.q, b * 4, B.rb[m], B.rb[m + 1], B.rb[m + 2]);
  const A = a * 3,
    C = b * 3;
  let x = X[C] + _rgB[0] - X[A] - _rgA[0],
    y = X[C + 1] + _rgB[1] - X[A + 1] - _rgA[1],
    z = X[C + 2] + _rgB[2] - X[A + 2] - _rgA[2];
  const c = Math.sqrt(x * x + y * y + z * z);
  if (c < 1e-6) return;
  x /= c;
  y /= c;
  z /= c;
  const ax = _rgA[1] * z - _rgA[2] * y,
    ay = _rgA[2] * x - _rgA[0] * z,
    az = _rgA[0] * y - _rgA[1] * x,
    wa = ragInv(B, a, ax, ay, az),
    i0 = _rgW[0],
    i1 = _rgW[1],
    i2 = _rgW[2],
    bx = _rgB[1] * z - _rgB[2] * y,
    by = _rgB[2] * x - _rgB[0] * z,
    bz = _rgB[0] * y - _rgB[1] * x,
    wb = ragInv(B, b, bx, by, bz),
    l = c / (B.im[a] + B.im[b] + wa + wb),
    p = l * B.im[a],
    q = l * B.im[b];
  X[A] += x * p;
  X[A + 1] += y * p;
  X[A + 2] += z * p;
  X[C] -= x * q;
  X[C + 1] -= y * q;
  X[C + 2] -= z * q;
  ragTurn(B, b, -_rgW[0] * l, -_rgW[1] * l, -_rgW[2] * l);
  ragTurn(B, a, i0 * l, i1 * l, i2 * l);
}
/* turn b against a by g radians about the world's axis (x, y, z) */
function ragBend(B, a, b, x, y, z, g) {
  const m = 17 * RGH;
  g = g > m ? m : g < -m ? -m : g;
  const wa = ragInv(B, a, x, y, z),
    i0 = _rgW[0],
    i1 = _rgW[1],
    i2 = _rgW[2],
    wb = ragInv(B, b, x, y, z),
    l = g / (wa + wb);
  ragTurn(B, b, _rgW[0] * l, _rgW[1] * l, _rgW[2] * l);
  ragTurn(B, a, -i0 * l, -i1 * l, -i2 * l);
}
/* how b stands against a, in a's own axes */
const ragRel = (B, a, b, o) => {
  const Q = B.q,
    i = a * 4;
  _rgT[0] = -Q[i];
  _rgT[1] = -Q[i + 1];
  _rgT[2] = -Q[i + 2];
  _rgT[3] = Q[i + 3];
  rgM(o, 0, _rgT, 0, Q, b * 4);
  if (o[3] < 0) {
    o[0] = -o[0];
    o[1] = -o[1];
    o[2] = -o[2];
    o[3] = -o[3];
  }
  return o;
};
/* back, neck, hips: how far it leans (an oval cone, x = about the left-right axis, z = to a side) and how far it is turned about its own length */
function ragCone(B, a, b, xp, xn, zp, zn, t) {
  const o = ragRel(B, a, b, _rgQ),
    n = Math.sqrt(o[1] * o[1] + o[3] * o[3]) || 1e-9,
    ty = o[1] / n,
    tw = o[3] / n;
  let sx = o[0] * tw + o[2] * ty,
    sz = o[2] * tw - o[0] * ty;
  const s = Math.sqrt(sx * sx + sz * sz),
    g = 2 * Math.atan2(s, n),
    k = s > 1e-9 ? g / s : 2;
  sx *= k;
  sz *= k;
  const ex = sx / (sx > 0 ? xp : xn),
    ez = sz / (sz > 0 ? zp : zn),
    e = ex * ex + ez * ez;
  if (e > 1) {
    const over = g * (1 - 1 / Math.sqrt(e));
    rgV(_rgC, B.q, a * 4, sx / g, 0, sz / g);
    ragBend(B, a, b, _rgC[0], _rgC[1], _rgC[2], -over);
  }
  const h = 2 * Math.atan2(ty, tw),
    d = h > t ? h - t : h < -t ? h + t : 0;
  if (d) {
    rgV(_rgC, B.q, b * 4, 0, 1, 0);
    ragBend(B, a, b, _rgC[0], _rgC[1], _rgC[2], -d);
  }
  return e;
}
/* the arm in the shoulder: anywhere but straight behind the back */
function ragShoulder(B, b, s) {
  const m = b * 3;
  rgV(_rgC, B.q, 4, 0.52 * s, 0.06, 0.852);
  const x = B.u[m],
    y = B.u[m + 1],
    z = B.u[m + 2],
    d = x * _rgC[0] + y * _rgC[1] + z * _rgC[2],
    g = Math.acos(d > 1 ? 1 : d < -1 ? -1 : d) - RGL.arm;
  if (g > 0) {
    let ax = y * _rgC[2] - z * _rgC[1],
      ay = z * _rgC[0] - x * _rgC[2],
      az = x * _rgC[1] - y * _rgC[0];
    const l = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ragBend(B, 1, b, ax / l, ay / l, az / l, g);
  }
  /* turned about its own length: against the short way from the resting pose */ const o = ragRel(B, 1, b, _rgQ),
    U = B.U,
    t = 2 * Math.atan2(o[0] * U[m] + o[1] * U[m + 1] + o[2] * U[m + 2], o[3]),
    h = t > RGL.armT ? t - RGL.armT : t < -RGL.armT ? t + RGL.armT : 0;
  if (h) ragBend(B, 1, b, B.u[m], B.u[m + 1], B.u[m + 2], -h);
}
/* elbow and knee: the lower part swings about one axis of the upper one, and may turn a little about its own length */
function ragHinge(B, a, b, H, lo, hi, tw) {
  const m = b * 3,
    U = B.U;
  rgV(_rgA, B.q, a * 4, H[0], H[1], H[2]);
  const hx = _rgA[0],
    hy = _rgA[1],
    hz = _rgA[2],
    fx = B.u[m],
    fy = B.u[m + 1],
    fz = B.u[m + 2],
    e = fx * hx + fy * hy + fz * hz - (U[m] * H[0] + U[m + 1] * H[1] + U[m + 2] * H[2]);
  /* sideways: not at all */ if (Math.abs(e) > 0.004) {
    let x = fy * hz - fz * hy,
      y = fz * hx - fx * hz,
      z = fx * hy - fy * hx;
    const l = Math.sqrt(x * x + y * y + z * z) || 1;
    ragBend(B, a, b, x / l, y / l, z / l, -Math.asin(e > 1 ? 1 : e < -1 ? -1 : e));
  }
  rgV(_rgB, B.q, a * 4, U[m], U[m + 1], U[m + 2]);
  const gx = _rgB[0],
    gy = _rgB[1],
    gz = _rgB[2],
    u = B.u,
    x = gy * u[m + 2] - gz * u[m + 1],
    y = gz * u[m] - gx * u[m + 2],
    z = gx * u[m + 1] - gy * u[m],
    p = Math.atan2(x * hx + y * hy + z * hz, gx * u[m] + gy * u[m + 1] + gz * u[m + 2]),
    g = p < lo - 2.2 ? p + TAU : p,
    d = g < lo ? lo - g : g > hi ? hi - g : 0;
  if (d) ragBend(B, a, b, hx, hy, hz, d);
  /* its own axis carried by the lower part, seen along its length */ rgV(_rgC, B.q, b * 4, H[0], H[1], H[2]);
  const vx = u[m],
    vy = u[m + 1],
    vz = u[m + 2],
    c = _rgC[0] * hx + _rgC[1] * hy + _rgC[2] * hz,
    s = vx * (hy * _rgC[2] - hz * _rgC[1]) + vy * (hz * _rgC[0] - hx * _rgC[2]) + vz * (hx * _rgC[1] - hy * _rgC[0]),
    t = Math.atan2(s, c),
    o = t > tw ? t - tw : t < -tw ? t + tw : 0;
  if (o) ragBend(B, a, b, vx, vy, vz, -o);
  return g;
}
/* a muscle: draws b towards the stand T (in a's axes) by the share k of what is missing */
function ragPull(B, a, b, T, i, k) {
  const o = ragRel(B, a, b, _rgQ);
  let x, y, z, w;
  {
    const ax = T[i],
      ay = T[i + 1],
      az = T[i + 2],
      aw = T[i + 3],
      bx = -o[0],
      by = -o[1],
      bz = -o[2],
      bw = o[3];
    x = aw * bx + ax * bw + ay * bz - az * by;
    y = aw * by - ax * bz + ay * bw + az * bx;
    z = aw * bz + ax * by - ay * bx + az * bw;
    w = aw * bw - ax * bx - ay * by - az * bz;
  }
  if (w < 0) {
    x = -x;
    y = -y;
    z = -z;
    w = -w;
  }
  const s = Math.sqrt(x * x + y * y + z * z);
  if (s < 1e-4) return;
  const g = 2 * Math.atan2(s, w) * k;
  rgV(_rgC, B.q, a * 4, x / s, y / s, z / s);
  ragBend(B, a, b, _rgC[0], _rgC[1], _rgC[2], g);
}
/* middle of a ball in the world, left in _rgP */
const _rgP = new Float64Array(3),
  ragBall = (B, s) => {
    const i = B.sb[s],
      k = i * 3,
      m = s * 3;
    rgV(_rgP, B.q, i * 4, B.s[m], B.s[m + 1], B.s[m + 2]);
    _rgP[0] += B.x[k];
    _rgP[1] += B.x[k + 1];
    _rgP[2] += B.x[k + 2];
    return _rgP;
  };
/* a ball touches something: pushed out along (nx, ny, nz) by d, and held back by rubbing mu against a surface that moves with (sx, sy, sz). Never faster out than it came in */
function ragTouch(B, s, nx, ny, nz, d, mu, sx, sy, sz) {
  const i = B.sb[s],
    k = i * 3,
    X = B.x,
    P = B.px,
    r = B.sr[s],
    ox = _rgP[0] - X[k] - nx * r,
    oy = _rgP[1] - X[k + 1] - ny * r,
    oz = _rgP[2] - X[k + 2] - nz * r;
  /* how the touching point has moved in this step, against the surface */ const q = i * 4,
    Q = B.q,
    O = B.pq;
  _rgT[0] = -O[q];
  _rgT[1] = -O[q + 1];
  _rgT[2] = -O[q + 2];
  _rgT[3] = O[q + 3];
  rgM(_rgQ, 0, Q, q, _rgT, 0);
  const g = _rgQ[3] < 0 ? -2 : 2,
    wx = _rgQ[0] * g,
    wy = _rgQ[1] * g,
    wz = _rgQ[2] * g;
  let mx = X[k] - P[k] + wy * oz - wz * oy - sx * RGH,
    my = X[k + 1] - P[k + 1] + wz * ox - wx * oz - sy * RGH,
    mz = X[k + 2] - P[k + 2] + wx * oy - wy * ox - sz * RGH;
  const vn = mx * nx + my * ny + mz * nz,
    lim = Math.max(0, -vn) + (1.6 + 9 * Math.max(0, d - r)) * RGH;
  if (d > lim) d = lim;
  const ax = oy * nz - oz * ny,
    ay = oz * nx - ox * nz,
    az = ox * ny - oy * nx,
    w = B.im[i] + ragInv(B, i, ax, ay, az),
    l = d / w;
  X[k] += nx * l * B.im[i];
  X[k + 1] += ny * l * B.im[i];
  X[k + 2] += nz * l * B.im[i];
  let tx = _rgW[0] * l,
    ty = _rgW[1] * l,
    tz = _rgW[2] * l;
  mx -= nx * vn;
  my -= ny * vn;
  mz -= nz * vn;
  const t = Math.sqrt(mx * mx + my * my + mz * mz);
  if (t > 1e-7 && mu) {
    const ux = mx / t,
      uy = my / t,
      uz = mz / t,
      bx = oy * uz - oz * uy,
      by = oz * ux - ox * uz,
      bz = ox * uy - oy * ux,
      wt = B.im[i] + ragInv(B, i, bx, by, bz),
      f = Math.min(t / wt, mu * l);
    X[k] -= ux * f * B.im[i];
    X[k + 1] -= uy * f * B.im[i];
    X[k + 2] -= uz * f * B.im[i];
    tx -= _rgW[0] * f;
    ty -= _rgW[1] * f;
    tz -= _rgW[2] * f;
  }
  ragTurn(B, i, tx, ty, tz);
  return -vn / RGH;
}
/* ---------- the beginning: from the skeleton as it was last drawn, else from the clip he was in ---------- */
const RGPOOL = [],
  RGF = () => ({
    x: new Float64Array(33),
    q: new Float64Array(44),
    v: new Float64Array(33),
    w: new Float64Array(33),
    px: new Float64Array(33),
    pq: new Float64Array(44),
    u: new Float64Array(33),
    U: new Float64Array(33),
    im: new Float64Array(11),
    iT: new Float64Array(11),
    iL: new Float64Array(11),
    ra: new Float64Array(30),
    rb: new Float64Array(30),
    r0: new Float64Array(30),
    s: new Float64Array(48),
    sr: new Float64Array(16),
    sb: new Int8Array(16),
    g: new Float64Array(16),
    gx: new Float64Array(16),
    gz: new Float64Array(16),
    T: new Float64Array(40),
    T1: new Float64Array(40),
    k: new Float64Array(10),
    loc: new Float32Array(NB * 4),
    n: 0,
  });
const ragRest = sk =>
  sk.rw ||
  (sk.rw = (() => {
    const o = new Float32Array(NB * 4),
      q = [0, 0, 0, 1];
    for (let i = 0; i < NB; i++) {
      const m = sk.rest.subarray(i * 12, i * 12 + 12);
      qFromM(q, 0, [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
      o.set(q, i * 4);
    }
    return o;
  })());
ragStart = function (c) {
  const T = HUM.by[c.o.ty],
    b = c.body,
    sk = (SK = HUM.sk[T.s]),
    live = b && b.sk && b.skn >= FN - 2;
  RS = c.o.size || 1;
  lendPose(c);
  if (live) {
    WP.set(b.sk.subarray(0, 66));
    WQ.set(b.sk.subarray(66, 154));
    const dx = c.x - b.skx,
      dy = c.y - b.sky,
      dz = c.z - b.skz;
    for (let i = 0; i < 66; i += 3) {
      WP[i] += dx;
      WP[i + 1] += dy;
      WP[i + 2] += dz;
    }
  } else {
    const fresh = c.q && c.qn >= FN - 2;
    NBn = NB;
    if (!fresh) {
      if (!c.cl) c.cl = CLP('idle1');
      const k = c.bl;
      c.bl = 1;
      poseQ(c, sk, null);
      c.bl = k;
    }
    NBn = 22;
    ADJ.fill(null);
    setRoot(c);
    fk(c);
  }
  const G = ragRig(sk),
    W = ragRest(sk),
    B = RGPOOL.pop() || RGF(),
    s = RS,
    vx = c.vx || 0,
    vz = c.vz || 0,
    l = hyp(vx, vz),
    q = [0, 0, 0, 1],
    fat = Math.max(-0.1, c.o.fat || 0);
  B.rig = G;
  B.sk = sk;
  B.scale = s;
  B.n = G.S.length;
  for (let i = 0; i < RGN; i++) {
    const j = RGB_[i];
    qm(q, 0, WQ, j * 4, cj([W[j * 4], W[j * 4 + 1], W[j * 4 + 2], W[j * 4 + 3]]), 0);
    for (let a = 0; a < 4; a++) B.q[i * 4 + a] = q[a];
    for (let a = 0; a < 3; a++) B.U[i * 3 + a] = G.U[i][a];
    ragTurn(B, i, 0, 0, 0);
    const m = G.M[i],
      t = G.T[i] * s,
      L = G.L[i] * s,
      o = G.C[i],
      J = G.J(j);
    B.im[i] = 1 / m;
    B.iL[i] = 1 / (m * t * t * 0.62);
    B.iT[i] = 1 / ((m * (3 * t * t + L * L)) / 11);
    qv(_rgA, 0, B.q, i * 4, (o[0] - J[0]) * s, (o[1] - J[1]) * s, (o[2] - J[2]) * s);
    for (let a = 0; a < 3; a++) B.x[i * 3 + a] = WP[j * 3 + a] + _rgA[a];
  }
  /* where the ends of the joints really are at this moment (shoulder blades lifted, a bent back); they slide into place in the first quarter of a second */ for (
    let k = 0;
    k < 10;
    k++
  )
    for (let a = 0; a < 3; a++) {
      B.ra[k * 3 + a] = B.r0[k * 3 + a] = G.ra[k * 3 + a] * s;
      B.rb[k * 3 + a] = G.rb[k * 3 + a] * s;
    }
  for (let k = 0; k < 10; k++) {
    const [a, d] = RGJ[k];
    qv(_rgB, 0, B.q, d * 4, B.rb[k * 3], B.rb[k * 3 + 1], B.rb[k * 3 + 2]);
    for (let e = 0; e < 3; e++) _rgB[e] += B.x[d * 3 + e] - B.x[a * 3 + e];
    qv(_rgA, 0, cj([B.q[a * 4], B.q[a * 4 + 1], B.q[a * 4 + 2], B.q[a * 4 + 3]]), 0, _rgB[0], _rgB[1], _rgB[2]);
    for (let e = 0; e < 3; e++) B.ra[k * 3 + e] = _rgA[e];
    ragRel(B, a, d, _rgQ);
    for (let e = 0; e < 4; e++) B.T[k * 4 + e] = _rgQ[e];
  }
  G.S.forEach((e, i) => {
    const m = G.C[e[0]];
    B.sb[i] = e[0];
    B.sr[i] = (e[2] + (i < 3 ? 0.03 * fat : i < 5 ? 0.012 * fat : 0)) * s;
    for (let a = 0; a < 3; a++) B.s[i * 3 + a] = (e[1][a] - m[a]) * s;
    B.gx[i] = 1e9;
  });
  /* bones that are no parts of their own (hands, feet, fingers, shoulder blades) begin as they were */ for (let i = 1; i < 22; i++) {
    const p = sk.par[i];
    qm(q, 0, cj([WQ[p * 4], WQ[p * 4 + 1], WQ[p * 4 + 2], WQ[p * 4 + 3]]), 0, WQ, i * 4);
    B.loc.set(q, i * 4);
  }
  {
    const F = c.qn >= FN - 2 ? c.q : sk.rq;
    for (let i = 88; i < NB * 4; i++) B.loc[i] = F[i];
  }
  /* pushed at the chest and held by the soles: the head goes first */ const gy = groundAt(c.x, c.z, c.y + 0.3);
  const rot = (1.1 * l) / 1.7,
    ux = l > 0.01 ? vx / l : 0,
    uz = l > 0.01 ? vz / l : 0,
    j = () => fxr() - 0.5;
  B.w.fill(0);
  for (let i = 0; i < RGN; i++) {
    const h = Math.max(0, B.x[i * 3 + 1] - c.y) / 1.7,
      k = 0.35 + 1.1 * h;
    B.v[i * 3] = vx * k + j() * 0.24;
    B.v[i * 3 + 1] = Math.min(1.7, Math.max(0, l - 3) * 0.26) + j() * 0.1;
    B.v[i * 3 + 2] = vz * k + j() * 0.24;
    B.w[i * 3] = uz * rot + j() * 0.5;
    B.w[i * 3 + 1] = j() * 1.2;
    B.w[i * 3 + 2] = -ux * rot + j() * 0.5;
  }
  /* he was walking: the body keeps going */ if (!c.ro && Math.abs(c.sp) > 0.4 && l < 9)
    for (let i = 0; i < RGN; i++) {
      B.v[i * 3] += Math.sin(c.yaw) * c.sp * 0.55;
      B.v[i * 3 + 2] += Math.cos(c.yaw) * c.sp * 0.55;
    }
  const r = (c.rd = {
    P: new Float32Array(45),
    O: new Float32Array(45),
    len: null,
    mn: 0,
    t: 0,
    acc: 0,
    g: gy,
    B,
    live: !!live,
    dx: ux,
    dz: uz,
    l,
  });
  ragBrace(c, r);
  ragOut(r);
  r.len = RL.map(([a, b]) => Math.hypot(r.P[a * 3] - r.P[b * 3], r.P[a * 3 + 1] - r.P[b * 3 + 1], r.P[a * 3 + 2] - r.P[b * 3 + 2]));
  return r;
};
/* how he tries to catch himself: arms go to the side he falls to, the chin comes in, the knees give. From the resting pose, in degrees about left (x), up (y), ahead (z) */
const ragE = (x, y, z) => {
  const k = PI / 360,
    a = [Math.sin(x * k), 0, 0, Math.cos(x * k)],
    b = [0, Math.sin(y * k), 0, Math.cos(y * k)],
    c = [0, 0, Math.sin(z * k), Math.cos(z * k)],
    o = [0, 0, 0, 1],
    p = [0, 0, 0, 1];
  qm(o, 0, b, 0, a, 0);
  qm(p, 0, c, 0, o, 0);
  return p;
};
const BRACE = {
  front: [
    [8, 0, 0],
    [-34, 0, 0],
    [-62, 8, 14],
    [0, 0, 0, 34],
    [-62, -8, -14],
    [0, 0, 0, 34],
    [-22, 0, 4],
    [34, 0, 0],
    [-14, 0, -4],
    [46, 0, 0],
  ],
  back: [
    [22, 0, 0],
    [38, 0, 0],
    [34, 0, 22],
    [0, 0, 0, 26],
    [34, 0, -22],
    [0, 0, 0, 26],
    [-34, 0, 6],
    [40, 0, 0],
    [-22, 0, -6],
    [22, 0, 0],
  ],
  left: [
    [6, 0, 12],
    [4, 0, 24],
    [-26, 0, 52],
    [0, 0, 0, 30],
    [-44, 0, 8],
    [0, 0, 0, 58],
    [-34, 0, 4],
    [40, 0, 0],
    [-18, 0, -8],
    [26, 0, 0],
  ],
};
for (const k in BRACE) BRACE[k] = { d: BRACE[k] };
BRACE.right = {
  d: BRACE.left.d.map((_, k, A) => {
    const o = [0, 1, 4, 5, 2, 3, 8, 9, 6, 7][k],
      q = A[o];
    return q.length > 3 ? q : [q[0], -q[1], -q[2]];
  }),
};
function ragBrace(c, r) {
  const B = r.B,
    a = r.l > 0.4 ? wrapA(Math.atan2(r.dx, r.dz) - c.yaw) : c.id & 1 ? 0.4 : 2.7,
    k = Math.abs(a) < 0.8 ? 'front' : Math.abs(a) > 2.35 ? 'back' : a > 0 ? 'left' : 'right',
    D = BRACE[k],
    G = B.rig;
  r.way = k;
  if (!D.q || D.sk !== B.sk) {
    D.sk = B.sk;
    D.q = D.d.map((d, i) => {
      if (d.length > 3) {
        const h = i === 3 ? G.eL : G.eR,
          s = Math.sin((d[3] * PI) / 360);
        return [h[0] * s, h[1] * s, h[2] * s, Math.cos((d[3] * PI) / 360)];
      }
      return ragE(d[0], d[1], d[2]);
    });
  }
  D.q.forEach((q, i) => {
    for (let e = 0; e < 4; e++) B.T1[i * 4 + e] = q[e];
  });
}
/* the points other files look at */
function ragOut(r) {
  const B = r.B,
    G = B.rig,
    s = B.scale,
    P = r.P,
    O = r.O;
  for (let i = 0; i < 15; i++) {
    const b = RGP[i],
      J = G.J(RB[i]),
      C = G.C[b],
      k = i * 3,
      m = b * 3;
    qv(_rgA, 0, B.q, b * 4, (J[0] - C[0]) * s, (J[1] - C[1]) * s, (J[2] - C[2]) * s);
    for (let a = 0; a < 3; a++) P[k + a] = B.x[m + a] + _rgA[a];
    O[k] = P[k] - (B.v[m] + B.w[m + 1] * _rgA[2] - B.w[m + 2] * _rgA[1]) / 90;
    O[k + 1] = P[k + 1] - (B.v[m + 1] + B.w[m + 2] * _rgA[0] - B.w[m] * _rgA[2]) / 90;
    O[k + 2] = P[k + 2] - (B.v[m + 2] + B.w[m] * _rgA[1] - B.w[m + 1] * _rgA[0]) / 90;
  }
  B.py = P[1];
}
/* some files show a cutting or a station higher up for a moment by lifting the points: the parts follow */
function ragSync(r) {
  const B = r.B,
    d = r.P[1] - B.py;
  if (Math.abs(d) > 0.5) {
    for (let i = 0; i < RGN; i++) {
      B.x[i * 3 + 1] += d;
    }
    for (let i = 0; i < 16; i++) B.gx[i] = 1e9;
    B.py = r.P[1];
  }
}
/* a push for the whole body or for the part that carries point i */
function ragPush(r, x, y, z, i) {
  if (!r || !r.B) return;
  const B = r.B;
  for (let k = 0; k < RGN; k++) {
    if (i !== undefined && k !== RGP[i]) continue;
    B.v[k * 3] += x;
    B.v[k * 3 + 1] += y;
    B.v[k * 3 + 2] += z;
  }
  r.quiet = 0;
}
/* is this ground, or only the bed of the sea? */
const ragDry = (x, y, z, g) =>
  g > -1 ||
  y < -20 ||
  (typeof inCut === 'function' && !!inCut(x, g, z)) ||
  (typeof pitAt === 'function' && !!pitAt(x, z)) ||
  (typeof RLOW !== 'undefined' && RLOW > 0);
/* walls, kerbs of stalls, crates and shop furniture round him, as boxes [x, z, half width, half depth, cos, sin, top, underside, radius of a post] */
function ragBoxes(r) {
  const P = r.P,
    L = (r.L_ = r.L_ || []);
  if (r.lx !== undefined && Math.abs(P[0] - r.lx) + Math.abs(P[2] - r.lz) < 0.3 && r.t - r.lt < 1) return L;
  r.lx = P[0];
  r.lz = P[2];
  r.lt = r.t;
  L.length = 0;
  const S = SOLID,
    y = P[1],
    hole = typeof WALK !== 'undefined' && WALK.cut;
  for (const i of fineAt(P[0], P[2])) {
    const h = S.h[i],
      u = S.b[i] || -99;
    if ((h < y - 1.1 && h < r.g + 0.05) || u > y + 2) continue;
    const m = 1.55 + (S.r[i] || Math.hypot(S.hw[i], S.hd[i]));
    if (Math.abs(S.x[i] - P[0]) > m || Math.abs(S.z[i] - P[2]) > m) continue;
    if (hole && WALK.cut[i] === 1) {
      let open = false;
      for (const q of WALK.holes.get(i) || []) {
        const a = P[0] - q.x,
          b = P[2] - q.z,
          v = a * q.s + b * q.c,
          w = a * q.c - b * q.s;
        if (Math.abs(w) < q.hw + 0.8 && v < 1.2 && v > -q.d - 0.8 && roomOpen(q)) open = true;
      }
      if (open) continue;
    }
    L.push([S.x[i], S.z[i], S.hw[i], S.hd[i], S.c[i], S.s[i], h, u, S.r[i]]);
  }
  if (hole)
    for (const q of ROOM.L.values()) {
      if (!q.bx || !q.ready || hyp(q.x - P[0], q.z - P[2]) > q.d + q.w) continue;
      const at = (u, v) => [q.x + u * q.c + v * q.s, q.z - u * q.s + v * q.c],
        a = P[0] - q.x,
        b = P[2] - q.z,
        pu = a * q.c - b * q.s,
        pv = a * q.s + b * q.c;
      if (Math.abs(pu) > q.w / 2 + 1.2 || pv > 1.4 || pv < -q.d - 1) continue;
      for (const e of q.bx) {
        const cu = (e[0] + e[2]) / 2,
          cv = (e[1] + e[3]) / 2,
          hu = (e[2] - e[0]) / 2,
          hv = (e[3] - e[1]) / 2;
        if (Math.abs(cu - pu) > hu + 1.5 || Math.abs(cv - pv) > hv + 1.5) continue;
        const [x, z] = at(cu, cv);
        L.push([x, z, hu, hv, q.c, q.s, q.y + e[4], -99, 0]);
      }
      /* the room's side and back walls */ for (const [cu, cv, hu, hv] of [
        [-q.w / 2 - 0.5, -q.d / 2, 0.5, q.d / 2 + 0.5],
        [q.w / 2 + 0.5, -q.d / 2, 0.5, q.d / 2 + 0.5],
        [0, -q.d - 0.5, q.w / 2 + 0.5, 0.5],
      ]) {
        if (Math.abs(cu - pu) > hu + 1.5 || Math.abs(cv - pv) > hv + 1.5) continue;
        const [x, z] = at(cu, cv);
        L.push([x, z, hu, hv, q.c, q.s, q.y + 4, -99, 0]);
      }
    }
  return L;
}
/* one ball against one box: the shortest way out, over the top if that is nearer */
function ragBox(B, s, b, r) {
  const c = _rgP,
    R = B.sr[s],
    dx = c[0] - b[0],
    dz = c[2] - b[1];
  if (c[1] > b[6] + R || c[1] < b[7] - R) return;
  let nx, nz, d;
  if (b[8]) {
    const l = Math.sqrt(dx * dx + dz * dz) || 1e-4;
    if (l > b[8] + R) return;
    nx = dx / l;
    nz = dz / l;
    d = b[8] - l;
  } else {
    const lx = dx * b[4] - dz * b[5],
      lz = dx * b[5] + dz * b[4],
      ex = Math.abs(lx) - b[2],
      ez = Math.abs(lz) - b[3];
    if (ex > R || ez > R) return;
    if (ex > 0 && ez > 0) {
      const l = Math.hypot(ex, ez);
      if (l > R) return;
      const p = (ex / l) * Math.sign(lx),
        q = (ez / l) * Math.sign(lz);
      nx = p * b[4] + q * b[5];
      nz = -p * b[5] + q * b[4];
      d = -l;
    } else if (ex > ez) {
      const p = Math.sign(lx) || 1;
      nx = p * b[4];
      nz = -p * b[5];
      d = -ex;
    } else {
      const q = Math.sign(lz) || 1;
      nx = q * b[5];
      nz = q * b[4];
      d = -ez;
    }
  }
  const up = b[6] - c[1];
  if (up < d + 0.02 && up < R + 0.2) {
    if (up > -R) {
      if (up < 0 && d < 0) {
        /* round the edge */ const l = Math.hypot(up, d);
        if (l < R) ragTouch(B, s, (nx * -d) / l, -up / l, (nz * -d) / l, R - l, 0.5, 0, 0, 0);
      } else ragTouch(B, s, 0, 1, 0, up + R, 0.6, 0, 0, 0);
    }
    return;
  }
  const v = ragTouch(B, s, nx, 0, nz, d + R, 0.45, 0, 0, 0);
  if (s < 6 && v > (r.wallV || 0)) r.wallV = v;
}
/* ---------- one step ---------- */
const RGCAR = [0, 1, 2, 4, 5, 7, 8, 10, 11, 13, 14];
function ragSub(c, r, L, back) {
  const B = r.B,
    h = RGH,
    X = B.x,
    V = B.v,
    W = B.w,
    G = B.rig;
  if (r.up) {
    /* how high he may fly follows from the speed of the car */ let u = 0;
    for (let i = 0; i < RGN; i++) u += V[i * 3 + 1] / B.im[i];
    if (u > r.up) for (let i = 0; i < RGN; i++) V[i * 3 + 1] -= u - r.up;
  }
  for (let i = 0; i < RGN; i++) {
    const k = i * 3;
    V[k + 1] -= 9.8 * h;
    let v = Math.sqrt(V[k] * V[k] + V[k + 1] * V[k + 1] + V[k + 2] * V[k + 2]);
    if (v > r.vmax) {
      v = r.vmax / v;
      V[k] *= v;
      V[k + 1] *= v;
      V[k + 2] *= v;
    }
    v = Math.sqrt(W[k] * W[k] + W[k + 1] * W[k + 1] + W[k + 2] * W[k + 2]);
    const wm = i < 3 ? 11 : 17;
    if (v > wm) {
      v = wm / v;
      W[k] *= v;
      W[k + 1] *= v;
      W[k + 2] *= v;
    }
    for (let a = 0; a < 3; a++) {
      B.px[k + a] = X[k + a];
      X[k + a] += V[k + a] * h;
    }
    for (let a = 0; a < 4; a++) B.pq[i * 4 + a] = B.q[i * 4 + a];
    ragTurn(B, i, W[k] * h, W[k + 1] * h, W[k + 2] * h);
  }
  /* tension */ const kp = r.kp * h,
    kb = r.kb * h;
  if (kp > 1e-4) for (let k = 0; k < 10; k++) ragPull(B, RGJ[k][0], RGJ[k][1], B.T, k * 4, kp);
  if (kb > 1e-4) for (let k = 0; k < 10; k++) ragPull(B, RGJ[k][0], RGJ[k][1], B.T1, k * 4, kb * (k > 1 && k < 6 ? 1.5 : 0.55));
  for (let k = 0; k < 10; k++) ragJoint(B, k);
  const Q = RGL,
    odd = r.sub & 1;
  if (odd) {
    ragCone(B, 0, 1, Q.back[0], Q.back[1], Q.back[2], Q.back[2], Q.back[3]);
    ragCone(B, 1, 2, Q.neck[0], Q.neck[1], Q.neck[2], Q.neck[2], Q.neck[3]);
    ragCone(B, 0, 7, Q.hip[1], Q.hip[0], Q.hip[2], Q.hip[3], Q.hip[4]);
    ragCone(B, 0, 9, Q.hip[1], Q.hip[0], Q.hip[3], Q.hip[2], Q.hip[4]);
  } else {
    ragShoulder(B, 3, 1);
    ragShoulder(B, 5, -1);
    ragHinge(B, 3, 4, G.eL, Q.elbow[0], Q.elbow[1], Q.fore);
    ragHinge(B, 5, 6, G.eR, Q.elbow[0], Q.elbow[1], Q.fore);
    ragHinge(B, 7, 8, KNEEX, Q.knee[0], Q.knee[1], Q.shin);
    ragHinge(B, 9, 10, KNEEX, Q.knee[0], Q.knee[1], Q.shin);
  }
  /* the world */ let low = 0;
  for (let s = 0; s < B.n; s++) {
    ragBall(B, s);
    const R = B.sr[s];
    if (Math.abs(_rgP[0] - B.gx[s]) + Math.abs(_rgP[2] - B.gz[s]) > 0.12) {
      B.gx[s] = _rgP[0];
      B.gz[s] = _rgP[2];
      const g = groundAt(_rgP[0], _rgP[2], Math.max(_rgP[1], r.g) + 0.25);
      B.g[s] = ragDry(_rgP[0], _rgP[1], _rgP[2], g) ? g : -99;
    }
    const d = B.g[s] + R - _rgP[1];
    if (d > 0) {
      const v = ragTouch(B, s, 0, 1, 0, d, s === 11 || s === 12 || s === 14 || s === 15 ? 0.5 : 0.72, 0, 0, 0);
      low++;
      if (v > r.hard && s < 6) {
        r.hard = v;
        r.hardAt = s;
      }
    }
    if (r.L_.length)
      for (const b of r.L_) {
        ragBall(B, s);
        ragBox(B, s, b, r);
      }
  }
  r.low = low;
  if (L.length && odd) {
    for (const v of L) for (const i of RGCAR) ragCar(r, i, v, back);
  }
  /* his own arms and knees don't go through him, nor one leg through the other */ if (r.sub & 1) {
    for (const [t, s] of G.QP) {
      const q = G.Q[t],
        a = q[0],
        sc = B.scale;
      ragBall(B, s);
      const k = a * 3,
        m = a * 4;
      _rgT[0] = -B.q[m];
      _rgT[1] = -B.q[m + 1];
      _rgT[2] = -B.q[m + 2];
      _rgT[3] = B.q[m + 3];
      rgV(_rgA, _rgT, 0, _rgP[0] - X[k], _rgP[1] - X[k + 1], _rgP[2] - X[k + 2]);
      const hx = q[1] * sc;
      let x = _rgA[0] - clamp(_rgA[0], -hx, hx),
        y = _rgA[1] - q[2] * sc,
        z = _rgA[2] - q[3] * sc;
      const R = q[4] * sc + B.sr[s] * 0.8,
        d2 = x * x + y * y + z * z;
      if (d2 > R * R || d2 < 1e-6) continue;
      const d = Math.sqrt(d2),
        i = B.sb[s];
      rgV(_rgC, B.q, m, x / d, y / d, z / d);
      const o = Math.min(R - d, 0.006),
        wa = B.im[a],
        wb = B.im[i],
        l = o / (wa + wb);
      for (let e = 0; e < 3; e++) {
        X[k + e] -= _rgC[e] * l * wa;
        X[i * 3 + e] += _rgC[e] * l * wb;
      }
    }
    for (const [s, t, e] of [
      [10, 13, 0.02],
      [11, 14, 0.03],
    ]) {
      ragBall(B, s);
      const x = _rgP[0],
        y = _rgP[1],
        z = _rgP[2];
      ragBall(B, t);
      let dx = _rgP[0] - x,
        dy = _rgP[1] - y,
        dz = _rgP[2] - z;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4,
        R = B.sr[s] + B.sr[t] - e,
        i = B.sb[s] * 3,
        j = B.sb[t] * 3;
      if (d < R) {
        const o = Math.min(0.005, (R - d) / 2) / d;
        dx *= o;
        dy *= o;
        dz *= o;
        X[i] -= dx;
        X[i + 1] -= dy;
        X[i + 2] -= dz;
        X[j] += dx;
        X[j + 1] += dy;
        X[j + 2] += dz;
      }
    }
  }
  r.sub = (r.sub || 0) + 1;
  for (let k = 0; k < 10; k++) ragJoint(B, 9 - k);
  /* what really happened in this step is the speed for the next one */ for (let i = 0; i < RGN; i++) {
    const k = i * 3,
      m = i * 4;
    for (let a = 0; a < 3; a++) V[k + a] = (X[k + a] - B.px[k + a]) / h;
    _rgT[0] = -B.pq[m];
    _rgT[1] = -B.pq[m + 1];
    _rgT[2] = -B.pq[m + 2];
    _rgT[3] = B.pq[m + 3];
    rgM(_rgQ, 0, B.q, m, _rgT, 0);
    const g = (_rgQ[3] < 0 ? -2 : 2) / h;
    W[k] = _rgQ[0] * g;
    W[k + 1] = _rgQ[1] * g;
    W[k + 2] = _rgQ[2] * g;
  }
  /* joints are not oiled */ const f = Math.min(0.5, r.stiff * h);
  for (let k = 0; k < 10; k++) {
    const a = RGJ[k][0],
      b = RGJ[k][1],
      p = (B.iT[a] / (B.iT[a] + B.iT[b])) * f,
      q = f - p,
      i = a * 3,
      j = b * 3;
    for (let e = 0; e < 3; e++) {
      const d = W[j + e] - W[i + e];
      W[i + e] += d * p;
      W[j + e] -= d * q;
    }
  }
  const air = 1 - 0.12 * h,
    tw = 1 - (low ? 2.4 : 0.5) * h;
  for (let k = 0; k < 33; k++) {
    V[k] *= air;
    W[k] *= tw;
  }
  if (low > 3) {
    const g = 1 - Math.min(0.5, (r.t > 1.2 ? 5 : 1.5) * h);
    for (let k = 0; k < 33; k++) V[k] *= g;
  }
}
const KNEEX = [1, 0, 0],
  RGSHARE = { n: 0 };
HOOK.sim.push(() => {
  RGSHARE.n = 0;
});
ragStep = function (c, dt) {
  if (!c.rd) {
    ragStart(c);
    c.rd.big = !!c.ro;
  }
  const r = c.rd,
    me = c === PL.person;
  if (!r || c.up !== undefined) return;
  const B = r.B;
  ragSync(r);
  const P = r.P;
  r.t += dt;
  const A = (r.V = r.V || []);
  A.length = 0;
  vehiclesNear(P[0], P[2], 6, v => {
    if (Math.abs((v.y0 || 0) - P[1]) < 5 && hyp(v.x - P[0], v.z - P[2]) < v.S.hl + 2.4 && v !== c.inV) A.push(v);
  });
  const alive = A.some(v => hyp(v.vx || 0, v.vz || 0) > 0.5);
  if ((r.quiet > 0.45 && !alive) || (r.t > 16 && !alive)) return;
  /* far away nobody sees how he falls: he lies there at once, worked out with a few long steps */ const far =
    !me && Math.abs(P[0] - camera.position.x) + Math.abs(P[2] - camera.position.z) > 85;
  if (far && r.t > 2.5) {
    r.quiet = 1;
    return;
  }
  const ro = c.ro,
    awake = me || !ro || ro.awake;
  r.up = ro ? ro.up * 90 : 0;
  r.vmax = ro ? Math.max(7, ro.sp * 1.12 + 2.5) : Math.max(6.5, (r.l || 0) + 5);
  /* tension of the pose he was in, gone after a third of a second; then he reaches for the ground until he lies */ r.kp =
    34 * (1 - smooth(0.02, ro ? 0.1 : 0.3, r.t));
  r.lie = r.low > 3 ? (r.lie || 0) + dt : r.lie || 0;
  r.kb = awake ? 11 * smooth(0.06, 0.22, r.t) * (1 - smooth(0.05, 0.45, r.lie)) * (1 - smooth(1.2, 2, r.t)) : 0;
  r.stiff = 7 + 14 * smooth(0.5, 1.6, r.t);
  r.hard = 0;
  /* ends of the joints slide home */ const e = 1 - Math.exp(-9 * dt);
  for (let k = 0; k < 30; k++) B.ra[k] += (B.r0[k] - B.ra[k]) * e;
  if (r.t < 0.12 && !ro) {
    /* nobody falls like a plank: one knee gives way before the other */ const k = c.id & 1 ? 8 : 10;
    qv(_rgC, 0, B.q, (k - 1) * 4, 1, 0, 0);
    ragBend(B, k - 1, k, _rgC[0], _rgC[1], _rgC[2], 0.02);
  }
  r.acc = Math.min(0.055, r.acc + dt);
  ragBoxes(r);
  let n = 0;
  RGH = me || (RGSHARE.n++ < 5 && Math.abs(P[0] - camera.position.x) + Math.abs(P[2] - camera.position.z) < 34) ? 1 / 480 : 1 / 240;
  while (r.acc >= RGH && n < 27) {
    r.acc -= RGH;
    n++;
    ragSub(c, r, A, r.acc);
  }
  ragOut(r);
  B.py = P[1];
  let mv = 0;
  for (let i = 0; i < 33; i++) mv += Math.abs(B.v[i]) + Math.abs(B.w[i]) * 0.08;
  r.g = B.g[0] > -90 ? B.g[0] : r.g;
  r.mv = mv;
  r.quiet = mv < 1.5 && r.t > 0.8 && r.low > 3 ? (r.quiet || 0) + dt : 0;
  if (r.quiet > 0.45) {
    B.v.fill(0);
    B.w.fill(0);
  }
  if (r.hard > 4.2 && !r.slam && r.t > 0.1) {
    r.slam = 1;
    SND.thud(1);
    burst('hit', P[0], r.g + 0.1, P[2], 6);
    if (typeof bloodHit === 'function' && (ro || r.hard > 8)) bloodHit(P[0], r.g + 0.02, P[2], 0, 0, sat(r.hard / 14));
  }
  /* he does not ride along on the bonnet: after a moment he slides off to the nearer side */ if (
    r.touch &&
    r.hits !== r.h0 &&
    r.t > 0.9 &&
    !r.touch.S.two
  ) {
    const v = r.touch,
      cy = Math.cos(v.yaw),
      sy = Math.sin(v.yaw),
      dx = P[0] - v.x,
      dz = P[2] - v.z;
    if (Math.abs(dx * sy + dz * cy) < v.S.hl && P[1] - v.y0 > 0.5) {
      if (!r.sd) r.sd = dx * cy - dz * sy < 0 ? -1 : 1;
      const q = r.sd * Math.min(7, 2 + (r.t - 0.9) * 6) * dt;
      for (let i = 0; i < RGN; i++) {
        B.v[i * 3] += cy * q;
        B.v[i * 3 + 2] -= sy * q;
      }
    }
  }
  r.h0 = r.hits;
  /* nobody is ploughed along for a street's length: he comes off to the nearer side */ if (r.pf) {
    r.plough = (r.plough || 0) + dt;
    r.pf = 0;
  } else if (r.plough) r.plough = Math.max(0, r.plough - dt);
  if (r.plough > 0.22 && r.touch) {
    const v = r.touch,
      cy = Math.cos(v.yaw),
      sy = Math.sin(v.yaw);
    if (!r.sd) {
      let q = 0;
      for (let i = 0; i < 15; i++) q += (P[i * 3] - v.x) * cy - (P[i * 3 + 2] - v.z) * sy;
      r.sd = q < 0 ? -1 : 1;
    }
    const want = 2.9 * smooth(0.2, 0.6, r.plough);
    for (let i = 0; i < RGN; i++) {
      const k = i * 3,
        u = (B.v[k] * cy - B.v[k + 2] * sy) * r.sd;
      if (u < want) {
        B.v[k] += cy * r.sd * (want - u);
        B.v[k + 2] -= sy * r.sd * (want - u);
      }
    }
  }
  /* hurt but awake: a hand goes to the ribs, a knee is drawn up, he groans */ if (ro && ro.awake && r.t > 1.6 && c.at < (c.ko || 5)) {
    if ((r.gr = (r.gr ?? 0.3) - dt) < 0) {
      r.gr = 0.8 + fxr() * 1.4;
      r.quiet = 0;
      const j = [5, 8, 10, 13][Math.floor(fxr() * 4)],
        b = RGP[j],
        k = j * 3;
      B.v[b * 3] += (P[3] - P[k]) * 2.2;
      B.v[b * 3 + 1] += 0.5 + fxr() * 0.7;
      B.v[b * 3 + 2] += (P[5] - P[k + 2]) * 2.2;
      if (fxr() < 0.4) SND.shout(c);
    }
  }
  if (me) {
    PL.x = P[0];
    PL.z = P[2];
  } else {
    c.x = P[0];
    c.z = P[2];
  }
};
/* ---------- the parts become the skeleton that is drawn ---------- */
const _rgM = [0, 0, 0, 1],
  _rgL = [0, 0, 0, 1];
/* hands half open, feet hanging, in the bones' own turning; made once per skeleton */
function ragLoose(sk) {
  if (sk.loose) return sk.loose;
  if (!GRIPR) makeFists();
  const o = new Float32Array(sk.rq),
    W = ragRest(sk),
    q = [0, 0, 0, 1],
    set = (i, x, y, z, a) => {
      /* turn bone i about an axis of the resting pose */ const p = sk.par[i],
        t = qAx([0, 0, 0, 1], x, y, z, a),
        w = [0, 0, 0, 1],
        v = [0, 0, 0, 1];
      qm(w, 0, t, 0, W, i * 4);
      qm(v, 0, cj([W[p * 4], W[p * 4 + 1], W[p * 4 + 2], W[p * 4 + 3]]), 0, w, 0);
      o.set(v, i * 4);
    };
  for (const i of [16, 20]) set(i, 1, 0, 0, 0.62);
  for (let i = 0; i < 15; i++) {
    qnl(q, 0, sk.rq, (25 + i) * 4, GRIPL, i * 4, 0.45);
    o.set(q, (25 + i) * 4);
    qnl(q, 0, sk.rq, (40 + i) * 4, GRIPR, i * 4, 0.45);
    o.set(q, (40 + i) * 4);
  }
  return (sk.loose = o);
}
ragFk = function (c) {
  const r = c.rd,
    B = r.B,
    sk = B.sk,
    G = B.rig,
    W = ragRest(sk),
    s = B.scale,
    k = smooth(0, 0.3, r.t),
    loose = ragLoose(sk),
    Q = B.q;
  ragSync(r);
  const put = (i, q, j) => {
      qm(WQ, i * 4, q, j, W, i * 4);
    },
    from = (i, p, q, j) => {
      const a = G.J(i),
        b = G.J(p);
      qv(WP, i * 3, q, j, (a[0] - b[0]) * s, (a[1] - b[1]) * s, (a[2] - b[2]) * s);
      WP[i * 3] += WP[p * 3];
      WP[i * 3 + 1] += WP[p * 3 + 1];
      WP[i * 3 + 2] += WP[p * 3 + 2];
    },
    loc = (i, w) => {
      const p = sk.par[i];
      qnl(_rgL, 0, B.loc, i * 4, loose, i * 4, w);
      qm(WQ, i * 4, WQ, p * 4, _rgL, 0);
      const L = sk.lt,
        m = i * 3;
      qv(WP, m, WQ, p * 4, L[m] * s, L[m + 1] * s, L[m + 2] * s);
      WP[m] += WP[p * 3];
      WP[m + 1] += WP[p * 3 + 1];
      WP[m + 2] += WP[p * 3 + 2];
    };
  {
    const J = G.J(0),
      C = G.C[0];
    qv(WP, 0, Q, 0, (J[0] - C[0]) * s, (J[1] - C[1]) * s, (J[2] - C[2]) * s);
    WP[0] += B.x[0];
    WP[1] += B.x[1];
    WP[2] += B.x[2];
  }
  put(0, Q, 0);
  from(1, 0, Q, 0);
  put(1, Q, 0);
  from(2, 1, Q, 0);
  qnl(_rgM, 0, Q, 0, Q, 4, 0.5);
  put(2, _rgM, 0);
  from(3, 2, _rgM, 0);
  put(3, Q, 4);
  from(4, 3, Q, 4);
  put(4, Q, 4);
  from(5, 4, Q, 4);
  put(5, Q, 8);
  /* shoulder blades: as they were, then at rest */ for (const [a, u, l, h, pu, pl, F] of [
    [6, 7, 8, 9, 3, 4, LFIN],
    [10, 11, 12, 13, 5, 6, RFIN],
  ]) {
    loc(a, 0);
    if (k > 0) {
      put(a, Q, 4);
      qm(_rgL, 0, WQ, 16, B.loc, a * 4);
      qnl(WQ, a * 4, _rgL, 0, WQ, a * 4, k);
    }
    const L = sk.lt,
      m = u * 3;
    qv(WP, m, WQ, a * 4, L[m] * s, L[m + 1] * s, L[m + 2] * s);
    for (let e = 0; e < 3; e++) WP[m + e] += WP[a * 3 + e];
    put(u, Q, pu * 4);
    from(l, u, Q, pu * 4);
    put(l, Q, pl * 4);
    from(h, l, Q, pl * 4);
    {
      qm(_rgL, 0, WQ, l * 4, B.loc, h * 4);
      put(h, Q, pl * 4);
      qnl(WQ, h * 4, _rgL, 0, WQ, h * 4, k * 0.85);
    }
    for (const i of F) loc(i, k);
  }
  for (const [t, n, a, o, pt, ps] of [
    [14, 15, 16, 17, 7, 8],
    [18, 19, 20, 21, 9, 10],
  ]) {
    from(t, 1, Q, 0);
    put(t, Q, pt * 4);
    from(n, t, Q, pt * 4);
    put(n, Q, ps * 4);
    from(a, n, Q, ps * 4);
    qnl(_rgL, 0, B.loc, a * 4, loose, a * 4, k);
    qm(WQ, a * 4, WQ, n * 4, _rgL, 0);
    const L = sk.lt,
      m = o * 3;
    qv(WP, m, WQ, a * 4, L[m] * s, L[m + 1] * s, L[m + 2] * s);
    for (let e = 0; e < 3; e++) WP[m + e] += WP[a * 3 + e];
    qm(WQ, o * 4, WQ, a * 4, sk.rq, o * 4);
  }
  for (let i = 22; i < 25; i++) loc(i, k);
};
/* the parts go back into the drawer when he gets up */
const ragFree = r => {
  if (r && r.B && RGPOOL.length < 24) {
    RGPOOL.push(r.B);
    r.B = null;
  }
};
{
  const sr = snapRag;
  snapRag = function (c) {
    const r = c.rd;
    sr(c);
    ragFree(r);
  };
}
