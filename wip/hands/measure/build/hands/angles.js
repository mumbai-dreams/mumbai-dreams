/* angles.js: the joints of arms and hands as an anatomist reads them, from a solved skeleton (places and turnings of 55 joints in the world).
   read(sk, dir, P, Q, s, side, out) fills: bend (+ towards the palm), side (+ towards the thumb), roll (+ palm up, 0 = thumb up with a bent elbow), elbow, hinge (how far the bend of the elbow
   lies off the crease of the mesh), back (upper arm behind the trunk), across (over the chest), spin (turn of the upper arm), stretch (mm), and fifteen finger joints. Degrees */
const { turn, back, unit, dot, cross, sub, HAND, FORE, UPPER, F0 } = require('./shapes.js');
const D = 180 / Math.PI, clamp1 = v => Math.max(-1, Math.min(1, v));

/* what a human joint can do, in degrees. General anatomy (ranges of healthy adults, rounded); the second number is what somebody keeps for longer than a moment without discomfort: half of it at the wrist */
const LIMITS = {
  bend: [75, 37], stretch: [65, 32], thumbwards: [20, 10], littlewards: [30, 15],       /* wrist: flexion, extension, radial and ulnar deviation */
  roll: [80, 65],                                                                        /* forearm each way from the middle (pronation, supination) */
  elbowMax: [145, 140], hinge: [35, 25],                                                 /* elbow 0 to 145; it is a hinge: it cannot bend sideways */
  back: [60, 45], across: [50, 45], spinIn: [95, 80], spinOut: [95, 80],                 /* shoulder: upper arm behind the body, over the chest, turned in and out */
  fingerBase: [-20, 90], fingerMiddle: [0, 110], fingerEnd: [0, 75], fingerSide: [25, 25],
  thumbBase: [55, 55], thumbMiddle: [-10, 60], thumbEnd: [-15, 85],
  stretchMm: [1, 1],                                                                     /* no bone is longer than in the resting pose */
  /* degrees a second: everyday movements, and blows and throws */
  speed: { shoulder: [700, 1600], elbow: [900, 2400], roll: [900, 2200], wrist: [900, 1800], finger: [1400, 2400] },
};

/* resting directions of one skeleton, worked out once: in the frame of each joint */
function prepare(sk, dir) {
  const rest = sk.rest, J = i => [rest[i * 12 + 3], rest[i * 12 + 7], rest[i * 12 + 11]];
  const into = (j, v) => { const b = j * 12; return [rest[b] * v[0] + rest[b + 4] * v[1] + rest[b + 8] * v[2], rest[b + 1] * v[0] + rest[b + 5] * v[1] + rest[b + 9] * v[2], rest[b + 2] * v[0] + rest[b + 6] * v[1] + rest[b + 10] * v[2]]; };
  const S = [];
  for (const s of [0, 1]) {
    const d = dir[s], f0 = F0[s], h = HAND[s], o = { X: into(h, d.X), N: into(h, d.N), T: into(h, d.T), f: [] };
    const len = (a, b) => Math.hypot(...sub(J(b), J(a)));
    o.len = [len(UPPER[s], FORE[s]), len(FORE[s], h)];
    /* the crease of the elbow lies on the side the forearm bends to: in the resting pose ahead of the arm. The hinge runs across, square to the arm */
    const u = unit(sub(J(h), J(UPPER[s]))), ahead = [0, 0, 1], k = dot(ahead, u), front = unit(sub(ahead, u.map(v => v * k)));
    o.front = into(UPPER[s], front);
    o.f0 = [];
    for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) {
      const b = f0 + f * 3 + j, a = J(b);
      let dirB = j < 2 ? unit(sub(J(b + 1), a)) : unit(sub(a, J(b - 1)));
      const m = unit(sub(J(f0 + f * 3), J(h))), k = dot(m, d.N), M = unit([m[0] - d.N[0] * k, m[1] - d.N[1] * k, m[2] - d.N[2] * k]), lat = cross(d.N, M), sg = dot(lat, d.T) < 0 ? -1 : 1;
      /* m: the finger's own bone in the palm, laid flat; lat: across it, towards the thumb; side0: how the resting finger stands against it */
      o.f.push({ b, d: into(b, dirB), n: into(b, d.N), m: into(h, M), lat: into(h, lat.map(v => v * sg)), dh: into(h, dirB), side0: Math.asin(clamp1(dot(dirB, lat) * sg)) * D });
    }
    /* the wrist of the resting pose is straight: what the bones say there is the zero */
    const A = unit(sub(J(h), J(FORE[s])));
    o.bend0 = Math.atan2(-dot(A, d.N), dot(A, d.X)) * D; o.side0 = Math.asin(-dot(A, d.T)) * D;
    S.push(o);
  }
  return S;
}
const v3 = () => [0, 0, 0], a_ = v3(), X = v3(), N = v3(), T = v3(), u = v3(), w1 = v3(), w2 = v3(), w3 = v3();
const at = (P, i, j, o) => { o[0] = P[i * 3] - P[j * 3]; o[1] = P[i * 3 + 1] - P[j * 3 + 1]; o[2] = P[i * 3 + 2] - P[j * 3 + 2]; const l = Math.hypot(o[0], o[1], o[2]) || 1e-9; o[0] /= l; o[1] /= l; o[2] /= l; return l; };

function read(S, P, Q, s, side, out, fingers) {
  const o = S[side], h = HAND[side], f = FORE[side], up = UPPER[side], q = h * 4;
  const l2 = at(P, h, f, a_), l1 = at(P, f, up, u);
  out.stretch = Math.max(l1 - o.len[0] * s, l2 - o.len[1] * s) * 1000;
  turn(Q, q, ...o.X, X); turn(Q, q, ...o.N, N); turn(Q, q, ...o.T, T);
  out.bend = Math.atan2(-dot(a_, N), dot(a_, X)) * D - o.bend0;
  out.side = Math.asin(clamp1(-dot(a_, T))) * D - o.side0;
  const ce = clamp1(dot(u, a_));
  out.elbow = Math.acos(ce) * D;
  /* the hinge of the elbow: across the plane of upper arm and forearm; with a nearly straight arm only the bone knows */
  const hx = cross(u, a_), hl = Math.hypot(...hx);
  turn(Q, up * 4, ...o.front, w1);
  const bone = unit(cross(u, w1));
  let H = bone;
  if (out.elbow > 22) { H = [hx[0] / hl, hx[1] / hl, hx[2] / hl]; out.hinge = Math.acos(clamp1(dot(H, bone))) * D; } else out.hinge = 0;
  /* roll: the palm's direction with the bend of the wrist taken out, about the forearm, from "thumb up" */
  { const ax = cross(X, a_), c = dot(X, a_), k = 1 / (1 + Math.max(-0.99, c)), n = N, cr = cross(ax, n), d = dot(ax, n);
    w2[0] = n[0] * c + cr[0] + ax[0] * d * k; w2[1] = n[1] * c + cr[1] + ax[1] * d * k; w2[2] = n[2] * c + cr[2] + ax[2] * d * k;
    const z = side ? [-H[0], -H[1], -H[2]] : H, y = cross(a_, z), r = Math.atan2(dot(w2, y), dot(w2, z)) * D; out.roll = side ? r : -r; }
  /* shoulder, in the frame of the chest: out = away from the middle, up, ahead */
  { back(Q, 12, u[0], u[1], u[2], w3); const c = S.chest; const x = w3[0] * c[0] + w3[1] * c[3] + w3[2] * c[6], y = w3[0] * c[1] + w3[1] * c[4] + w3[2] * c[7], z = w3[0] * c[2] + w3[1] * c[5] + w3[2] * c[8], ou = side ? -x : x;
    out.back = z < 0 ? Math.asin(clamp1(-z)) * D : 0;
    out.across = ou < 0 ? Math.asin(clamp1(-ou)) * D : 0;
    out.raise = Math.acos(clamp1(-y)) * D;
    /* turn of the upper arm: how the hinge has gone round against an arm brought there on the shortest way from hanging */
    if (out.elbow > 25 && out.raise < 110) {
      back(Q, 12, H[0], H[1], H[2], w3); const hX = w3[0] * c[0] + w3[1] * c[3] + w3[2] * c[6], hY = w3[0] * c[1] + w3[1] * c[4] + w3[2] * c[7], hZ = w3[0] * c[2] + w3[1] * c[5] + w3[2] * c[8];
      const U = [x, y, z], ax = cross([0, -1, 0], U), co = -y, k = 1 / (1 + Math.max(-0.99, co)), n = [-1, 0, 0], cr = cross(ax, n), d = dot(ax, n), R = [n[0] * co + cr[0] + ax[0] * d * k, n[1] * co + cr[1] + ax[1] * d * k, n[2] * co + cr[2] + ax[2] * d * k];
      const g = Math.atan2(dot(cross(R, [hX, hY, hZ]), U), dot(R, [hX, hY, hZ])) * D; out.spin = side ? -g : g;
    } else out.spin = 0; }
  if (!fingers) return out;
  const F = out.f || (out.f = new Float64Array(20));
  for (let i = 0; i < 5; i++) {
    let p0 = null, n0 = null;
    for (let j = 0; j < 3; j++) {
      const c = o.f[i * 3 + j], d = [0, 0, 0], n = [0, 0, 0];
      turn(Q, c.b * 4, ...c.d, d); turn(Q, c.b * 4, ...c.n, n);
      if (!j) {
        if (i) { turn(Q, q, ...c.m, w1); turn(Q, q, ...c.lat, w2); F[i * 3] = Math.atan2(dot(d, N), dot(d, w1)) * D; F[15 + i] = Math.asin(clamp1(dot(d, w2))) * D - c.side0; }
        else { const r = [0, 0, 0]; turn(Q, q, ...c.dh, r); F[0] = Math.acos(clamp1(dot(d, r))) * D; F[15] = 0; }
      } else F[i * 3 + j] = Math.atan2(dot(d, n0), dot(d, p0)) * D;
      p0 = d; n0 = n;
    }
  }
  return out;
}
/* the chest's own directions (left, up, ahead) in the frame of joint 3 */
const withChest = (S, sk) => { const r = sk.rest, b = 36; S.chest = [r[b], r[b + 4], r[b + 8], r[b + 1], r[b + 5], r[b + 9], r[b + 2], r[b + 6], r[b + 10]]; return S; };
/* angle between two turnings in degrees */
const between = (A, i, B, j) => 2 * Math.acos(Math.min(1, Math.abs(A[i] * B[j] + A[i + 1] * B[j + 1] + A[i + 2] * B[j + 2] + A[i + 3] * B[j + 3]))) * D;
/* turning of joint i against its parent */
const local = (Q, i, p, o, k) => { const ax = -Q[p * 4], ay = -Q[p * 4 + 1], az = -Q[p * 4 + 2], aw = Q[p * 4 + 3], bx = Q[i * 4], by = Q[i * 4 + 1], bz = Q[i * 4 + 2], bw = Q[i * 4 + 3]; o[k] = aw * bx + ax * bw + ay * bz - az * by; o[k + 1] = aw * by - ax * bz + ay * bw + az * bx; o[k + 2] = aw * bz + ax * by - ay * bx + az * bw; o[k + 3] = aw * bw - ax * bx - ay * by - az * bz; };
module.exports = { LIMITS, prepare: (sk, dir) => withChest(prepare(sk, dir), sk), read, between, local };
