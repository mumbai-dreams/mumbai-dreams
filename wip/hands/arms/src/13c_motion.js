/* ============================================================
   13c  MOTION: mocap clips blended per person, inverse kinematics for hands and feet, ragdolls for falls
   ============================================================ */
const WQ = new Float64Array(NB * 4),
  WP = new Float64Array(NB * 3),
  ADJ = new Array(NB).fill(null),
  RQ = [0, 0, 0, 1],
  RP = [0, 0, 0];
let RS = 1,
  SK = null,
  NBn = NB;
const LARM = [8, 9],
  RARM = [12, 13],
  LLEG = [15, 16, 17],
  RLEG = [19, 20, 21],
  LFIN = [],
  RFIN = [];
for (let i = 25; i < 40; i++) LFIN.push(i);
for (let i = 40; i < 55; i++) RFIN.push(i);
function qm(o, k, a, i, b, j) {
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
function qv(o, k, q, i, x, y, z) {
  const a = q[i],
    b = q[i + 1],
    c = q[i + 2],
    w = q[i + 3],
    tx = 2 * (b * z - c * y),
    ty = 2 * (c * x - a * z),
    tz = 2 * (a * y - b * x);
  o[k] = x + w * tx + b * tz - c * ty;
  o[k + 1] = y + w * ty + c * tx - a * tz;
  o[k + 2] = z + w * tz + a * ty - b * tx;
}
function qnl(o, k, a, i, b, j, t) {
  const s = a[i] * b[j] + a[i + 1] * b[j + 1] + a[i + 2] * b[j + 2] + a[i + 3] * b[j + 3] < 0 ? -t : t,
    r = 1 - t;
  let x = a[i] * r + b[j] * s,
    y = a[i + 1] * r + b[j + 1] * s,
    z = a[i + 2] * r + b[j + 2] * s,
    w = a[i + 3] * r + b[j + 3] * s;
  const l = 1 / Math.sqrt(x * x + y * y + z * z + w * w || 1);
  o[k] = x * l;
  o[k + 1] = y * l;
  o[k + 2] = z * l;
  o[k + 3] = w * l;
}
const _qa = [0, 0, 0, 1],
  _qb = [0, 0, 0, 1],
  _va = [0, 0, 0],
  _vb = [0, 0, 0],
  _vc = [0, 0, 0];
const qAx = (o, x, y, z, a) => {
  const s = Math.sin(a / 2);
  o[0] = x * s;
  o[1] = y * s;
  o[2] = z * s;
  o[3] = Math.cos(a / 2);
  return o;
};
/* ---------- choosing a clip ---------- */
const CLP = n => HUM.clip[n];
function loco(c) {
  const s = Math.abs(c.sp) * (1 + (((c.var || 0) % 7) - 3) * 0.055),
    f = c.o.k === 'f';
  if (f) return CLP(s < 0.95 ? 'fstroll' : s < 1.35 ? 'fwalk1' : s < 2.1 ? 'fwalk2' : 'frun');
  return CLP(
    s < 0.85
      ? 'stroll'
      : s < 1.2
        ? c.var % 5 === 0
          ? 'cool'
          : 'walk1'
        : s < 1.42
          ? 'walk2'
          : s < 2.15
            ? 'brisk'
            : s < 4.7
              ? 'jog'
              : 'sprint',
  );
}
const SEATH = new Set([
  'xleg',
  'garland',
  'shine',
  'serve',
  'fry',
]); /* poses the hands and legs define; one quiet clip underneath is enough */
const IDM = ['idle1', 'idle2', 'wait', 'look', 'idle1'],
  IDF = ['fidle1', 'fwait', 'flook', 'idle3', 'idle4', 'fidle1', 'hair'],
  TKM = ['talk1', 'talk2', 'talk1', 'talk4'],
  TKF = ['ftalk1', 'ftalk2', 'talk4', 'ftalk1'],
  LSM = ['listen', 'listen', 'idle1', 'listen', 'laugh', 'wait'],
  LSF = ['flisten', 'flisten', 'idle3', 'chuckle', 'flisten'],
  STM_ = ['sit1', 'sit2', 'sitT', 'sit1'],
  STF = ['fsit', 'sitL', 'fsit', 'sitT'];
function baseClip(c) {
  const f = c.o.k === 'f',
    o = c.o;
  switch (c.st) {
    case 'talk':
      return CLP(c.foe ? 'talk3' : (f ? TKF : TKM)[(c.var + (c.iv || 0)) % 4]);
    case 'listen':
      return CLP(f ? LSF[(c.var + (c.iv || 0)) % 5] : LSM[(c.var + (c.iv || 0)) % 6]);
    case 'sit':
      return CLP(c.clip || (f ? STF[c.var % 4] : STM_[c.var % 4]));
    case 'squat':
      return CLP(c.clip || 'squat0');
    case 'guide':
      return CLP('guide');
    case 'docs':
      return CLP('docs');
    case 'drive':
    case 'ride':
      return CLP('sit1');
    case 'photo':
      return CLP(f ? 'fphoto' : 'photo');
    case 'wave':
    case 'pose':
      return CLP(f ? 'fwave' : 'wave');
    case 'drink':
      return CLP(f ? 'fdrink' : 'drink');
    case 'dance':
      return CLP(f ? 'fdance' : 'dance');
    case 'cheer':
      return CLP('cheer');
    case 'cower':
      return CLP('crouch');
    case 'guard':
    case 'batidle':
    case 'punchR':
    case 'punchL':
    case 'kick':
    case 'swing':
    case 'hit':
      return Math.abs(c.sp) > 0.5 ? loco(c) : CLP('angry');
    case 'jump':
      return CLP('jog');
    case 'down':
      return CLP((c.up || 0) < 0.42 ? 'crouch' : c.foe ? 'angry' : 'idle1');
  }
  if (Math.abs(c.sp) > 0.12) return loco(c);
  if (SEATH.has(c.ho || o.hold)) return CLP(f ? 'fidle1' : 'idle1');
  if (o.umb && !c.noUmb) return CLP(f ? 'fumb' : 'umb');
  if (o.phone) return CLP(c.var % 3 === 0 ? (f ? 'fcall' : 'call') : f ? 'ftext' : 'text');
  return CLP(f ? IDF[(c.var + (c.iv || 0)) % 7] : IDM[(c.var + (c.iv || 0)) % 5]);
}
function sample(cl, t, q, rp, n0, n1) {
  /* bones n0..n1 at time t (seconds) */ const u = cl.l ? ((t % cl.d) + cl.d) % cl.d : Math.min(t, cl.d - 1e-3),
    x = (u / cl.d) * (cl.f - 1),
    i = Math.min(cl.f - 2, Math.floor(x)),
    k = x - i,
    a = i * 88,
    b = a + 88,
    Q = cl.q;
  for (let j = n0; j < n1; j++) qnl(q, j * 4, Q, a + j * 4, Q, b + j * 4, k);
  if (rp) {
    const r = cl.r,
      m = i * 3;
    rp[0] = lerp(r[m], r[m + 3], k);
    rp[1] = lerp(r[m + 1], r[m + 4], k);
    rp[2] = lerp(r[m + 2], r[m + 5], k);
  }
}
/* the same on a smooth curve through four pictures of the clip: with straight lines between pictures every limb changes its speed thirty times a second. u = place in the clip, 0..1 */
function sampleC(cl, u, q, rp, n0, n1) {
  const F = cl.f - 1;
  let x = cl.l ? (u - Math.floor(u)) * F : clamp(u, 0, 1) * F,
    i = Math.min(F - 1, Math.floor(x));
  const k = x - i,
    k2 = k * k,
    k3 = k2 * k,
    w0 = -0.5 * k3 + k2 - 0.5 * k,
    w1 = 1.5 * k3 - 2.5 * k2 + 1,
    w2 = -1.5 * k3 + 2 * k2 + 0.5 * k,
    w3 = 0.5 * k3 - 0.5 * k2,
    h = cl.l ? (i ? i - 1 : F - 1) : Math.max(0, i - 1),
    m = i + 2 > F ? (cl.l ? 1 : F) : i + 2,
    A = h * 88,
    B = i * 88,
    C = B + 88,
    D = m * 88,
    Q = cl.q;
  for (let j = n0; j < n1; j++) {
    const e = j * 4,
      b = B + e,
      a = A + e,
      c = C + e,
      d = D + e,
      x1 = Q[b],
      y1 = Q[b + 1],
      z1 = Q[b + 2],
      s1 = Q[b + 3],
      ga = x1 * Q[a] + y1 * Q[a + 1] + z1 * Q[a + 2] + s1 * Q[a + 3] < 0 ? -w0 : w0,
      gc = x1 * Q[c] + y1 * Q[c + 1] + z1 * Q[c + 2] + s1 * Q[c + 3] < 0 ? -w2 : w2,
      gd = x1 * Q[d] + y1 * Q[d + 1] + z1 * Q[d + 2] + s1 * Q[d + 3] < 0 ? -w3 : w3;
    const X = x1 * w1 + Q[a] * ga + Q[c] * gc + Q[d] * gd,
      Y = y1 * w1 + Q[a + 1] * ga + Q[c + 1] * gc + Q[d + 1] * gd,
      Z = z1 * w1 + Q[a + 2] * ga + Q[c + 2] * gc + Q[d + 2] * gd,
      W = s1 * w1 + Q[a + 3] * ga + Q[c + 3] * gc + Q[d + 3] * gd,
      l = 1 / Math.sqrt(X * X + Y * Y + Z * Z + W * W || 1);
    q[e] = X * l;
    q[e + 1] = Y * l;
    q[e + 2] = Z * l;
    q[e + 3] = W * l;
  }
  if (rp) {
    const r = cl.r;
    for (let e = 0; e < 3; e++) rp[e] = r[h * 3 + e] * w0 + r[i * 3 + e] * w1 + r[(i + 1) * 3 + e] * w2 + r[m * 3 + e] * w3;
  }
}
const ov_ = new Float32Array(NB * 4);
function overlay(c, cl, bones, fing, w) {
  for (const b of bones) {
    sample(cl, c.ht, ov_, null, b, b + 1);
    qnl(c.q, b * 4, c.q, b * 4, ov_, b * 4, w);
  }
  if (NBn === NB) for (const b of fing) qnl(c.q, b * 4, c.q, b * 4, cl.g, (b - 25) * 4, w);
}
/* pose storage is borrowed only by people posed on the processor, and handed back when they leave */
const QPOOL = [];
let FN = 0;
function lendPose(c) {
  if (c.q) return;
  const b = QPOOL.pop() || [new Float32Array(NB * 4), new Float32Array(NB * 4), [0, 0.9, 0], [0, 0.9, 0], new Float32Array(138)];
  c.q = b[0];
  c.q0 = b[1];
  c.rp = b[2];
  c.rp0 = b[3];
  c.io = b[4];
  c.ia = 0;
  c.cut = 0;
  c.qn = -9;
}
function freePose(c) {
  if (!c.q) return;
  if (QPOOL.length < 400) QPOOL.push([c.q, c.q0, c.rp, c.rp0, c.io]);
  c.q = c.q0 = c.rp = c.rp0 = c.io = null;
  c.ia = 0;
  c.qn = -9;
}
/* ---------- from one movement into the next: no cross-fade. The new movement starts at once; the distance to it, place and speed of every joint, is carried over and dies away
   (a critically damped spring, half gone after hl seconds). c.q = what was drawn last, c.q0 = the time before. MOQ = the new movement now, MOB = the same one step earlier ---------- */
const MOQ = new Float32Array(NB * 4),
  MOB = new Float32Array(NB * 4),
  MOR = [0, 0.9, 0],
  MORB = [0, 0.9, 0],
  _mrv = [0, 0, 0];
/* turning from b to a (a * b^-1) as a vector: axis times angle */
function rotVec(o, A, i, B, j) {
  const bx = -B[j],
    by = -B[j + 1],
    bz = -B[j + 2],
    bw = B[j + 3],
    ax = A[i],
    ay = A[i + 1],
    az = A[i + 2],
    aw = A[i + 3];
  let x = aw * bx + ax * bw + ay * bz - az * by,
    y = aw * by - ax * bz + ay * bw + az * bx,
    z = aw * bz + ax * by - ay * bx + az * bw,
    w = aw * bw - ax * bx - ay * by - az * bz;
  if (w < 0) {
    x = -x;
    y = -y;
    z = -z;
    w = -w;
  }
  const s = Math.sqrt(x * x + y * y + z * z),
    k = s < 1e-6 ? 2 : (2 * Math.atan2(s, w)) / s;
  o[0] = x * k;
  o[1] = y * k;
  o[2] = z * k;
  return o;
}
function carryCut(c, dt) {
  /* MOQ, MOB are filled: note place and speed of what is left over */
  const I = c.io,
    d = 1 / Math.max(dt, 1 / 240),
    lim = 14;
  for (let j = 0; j < 22; j++) {
    const i = j * 4,
      k = j * 3;
    rotVec(_mrv, c.q, i, MOB, i);
    I[k] = _mrv[0];
    I[k + 1] = _mrv[1];
    I[k + 2] = _mrv[2];
    rotVec(_mrv, c.q, i, c.q0, i);
    let a = _mrv[0],
      b = _mrv[1],
      e = _mrv[2];
    rotVec(_mrv, MOQ, i, MOB, i);
    a = (a - _mrv[0]) * d;
    b = (b - _mrv[1]) * d;
    e = (e - _mrv[2]) * d;
    const l = Math.sqrt(a * a + b * b + e * e),
      g = l > lim ? lim / l : 1;
    I[66 + k] = a * g;
    I[67 + k] = b * g;
    I[68 + k] = e * g;
  }
  for (let e = 0; e < 3; e++) {
    I[132 + e] = c.rp[e] - MORB[e];
    I[135 + e] = clamp((c.rp[e] - c.rp0[e] - MOR[e] + MORB[e]) * d, -2, 2);
  }
  c.ia = 1e-6;
}
function carryOn(c, dt, hl) {
  /* MOQ -> c.q, with what is left of the last change on top */
  const q0 = c.q0,
    q = c.q;
  c.q0 = q;
  c.q = q0;
  const r0 = c.rp0;
  c.rp0 = c.rp;
  c.rp = r0;
  const O = c.q,
    R = c.rp;
  if (!(c.ia > 0)) {
    for (let i = 0; i < 88; i++) O[i] = MOQ[i];
    R[0] = MOR[0];
    R[1] = MOR[1];
    R[2] = MOR[2];
    return;
  }
  const I = c.io,
    y = 1.3863 / hl,
    e = Math.exp(-y * dt);
  c.ia += dt;
  for (let k = 0; k < 66; k++) {
    const x = I[k],
      v = I[66 + k],
      j = v + x * y;
    I[k] = e * (x + j * dt);
    I[66 + k] = e * (v - j * y * dt);
  }
  for (let k = 132; k < 135; k++) {
    const x = I[k],
      v = I[k + 3],
      j = v + x * y;
    I[k] = e * (x + j * dt);
    I[k + 3] = e * (v - j * y * dt);
  }
  for (let j = 0; j < 22; j++) {
    const i = j * 4,
      k = j * 3,
      a = I[k],
      b = I[k + 1],
      g = I[k + 2],
      n = Math.sqrt(a * a + b * b + g * g),
      s = n < 1e-5 ? 0.5 : Math.sin(n / 2) / n,
      x = a * s,
      yy = b * s,
      z = g * s,
      w = Math.cos(n / 2),
      X = MOQ[i],
      Y = MOQ[i + 1],
      Z = MOQ[i + 2],
      W = MOQ[i + 3];
    O[i] = w * X + x * W + yy * Z - z * Y;
    O[i + 1] = w * Y - x * Z + yy * W + z * X;
    O[i + 2] = w * Z + x * Y - yy * X + z * W;
    O[i + 3] = w * W - x * X - yy * Y - z * Z;
  }
  for (let k = 0; k < 3; k++) R[k] = MOR[k] + I[132 + k];
  if (c.ia > hl * 9) c.ia = 0;
}
const FAST = { hit: 0.09, punchR: 0.09, punchL: 0.09, kick: 0.09, swing: 0.09, down: 0.4 };
/* advance time and pick the clip; called once a frame for everyone in view */
function animate(c, dt) {
  c.t += dt;
  c.at = (c.at || 0) + dt;
  if (!HUM.ready) return;
  if (c.st === 'down' && c.up === undefined) {
    ragStep(c, dt);
    return;
  }
  if (c.rd) snapRag(c);
  const cl = baseClip(c);
  if (cl !== c.cl) {
    if (c.cl) {
      c.b0 = c.q && c.qn >= FN - 2;
      if (c.b0) c.cut = 1;
      c.fr = c.lr;
      c.bl = 0;
    }
    if (!cl.v) c.ct = c.st === 'wave' || c.st === 'pose' ? 0 : c.ct;
    c.cl = cl;
  }
  if (cl.v) {
    const r = clamp((Math.abs(c.sp) / cl.v / (c.o.size || 1) / (c.o.step || 1)) * (c.cad || 1), 0.5, 1.9) * (c.sp < 0 ? -1 : 1);
    c.srt = r;
    c.ph = (c.ph + ((dt * r) / cl.d) * (c.mn && c.mn.limp ? limpOf(c, c.ph) : 1) + 1) % 1;
    c.ct = c.ph * cl.d;
  } else c.ct += dt;
  if (c.bl < 1) c.bl = Math.min(1, c.bl + dt / (FAST[c.st] || 0.24));
  /* eyes and head follow the player a little when close */ const dx = PL.x - c.x,
    dz = PL.z - c.z,
    d2 = dx * dx + dz * dz;
  if (c === PL.person) {
    let hy = 0;
    if (!PL.on) {
      const a = wrapA(CAM.yaw - c.yaw);
      if (Math.abs(a) < 2) hy = clamp(a, -0.75, 0.75) * 0.7;
    }
    c.hv = damp(c.hv, hy, 4, dt);
  } else if (d2 < 40 || c.hv) {
    let hy = 0;
    if (GAME.on && d2 < 30 && !c.o.phone && c.st !== 'sit' && !c.o.nolook) {
      const a = wrapA(Math.atan2(dx, dz) - c.yaw - (c.dyaw || 0));
      if (Math.abs(a) < 1.35) hy = clamp(a, -0.85, 0.85) * 0.8;
    }
    c.hv = damp(c.hv, hy, 4, dt);
    if (Math.abs(c.hv) < 0.004) c.hv = 0;
  }
}
/* where in its loop a clip stands, 0..1 */
const clipU = c => {
  const l = c.cl;
  return l.v ? c.ph : l.l ? (((c.ct % l.d) + l.d) % l.d) / l.d : Math.min(1, c.ct / l.d);
};
/* the clip, the blend from the last one, and what the hands are doing, as joint rotations */
function poseQ(c, sk, h) {
  const cl = c.cl,
    dt = Math.min(FDT, 0.05),
    new_ = !(c.qn >= FN - 2),
    G = c.gait;
  c.hu = clipU(c);
  c.ht = c.hu * cl.d;
  let hl = (FAST[c.st] || 0.24) * 0.42,
    g = cl.g;
  if (G && G.src) {
    hl = gaitPose(c, G, dt);
    g = G.g;
  } else {
    if (POSEFINE) sampleC(cl, c.ct / cl.d, MOQ, MOR, 0, 22);
    else sample(cl, c.ct, MOQ, MOR, 0, 22);
    if (c.o.step && cl.v) for (const b of [14, 18]) /* short steps in a long skirt */ qnl(MOQ, b * 4, sk.rq, b * 4, MOQ, b * 4, c.o.step);
    const old = c.cut && !new_,
      b4 = (dt * (cl.v ? c.srt || 1 : 1)) / cl.d;
    if (old) sampleC(cl, c.ct / cl.d - b4, MOB, MORB, 0, 22);
    if (hasManner(c)) {
      if (NBn === NB) g = handsOf(c, sk) || g;
      const m = mannerOf(c),
        z = c.o.size || 1,
        p = cl.v ? c.ph - (cl.ev ? cl.ev[0] : 0) : 0;
      mannerTick(c, m, dt, !!cl.v);
      manner(c, sk, m, MOQ, MOR, cl, p, z);
      if (old) manner(c, sk, m, MOB, MORB, cl, p - b4, z);
    } /* 13cd */
  }
  if (new_) c.ia = 0;
  else if (c.cut) carryCut(c, dt);
  c.cut = 0;
  carryOn(c, dt, hl);
  if (NBn === NB) {
    const q = c.q,
      o = c.q0,
      k = new_ ? 1 : 1 - Math.exp(-11 * dt);
    q.set(sk.rq.subarray(88, 100), 88);
    /* fingers take a little longer */ for (let i = 25; i < NB; i++) qnl(q, i * 4, o, i * 4, g, (i - 25) * 4, k);
  }
  if (h && h.q) h.q(c);
  if (NBn === NB && (c.weapon || (h && (h.fr || h.fl)))) {
    /* closed hands (13e_body): 1 = round a handle, 2 = round something thin, .5 = half closed */ if (!GRIPR) makeFists();
    if (c.weapon || (h && h.fr)) curl(c, RFIN, h && h.fr > 1 ? FISTR : GRIPR, Math.min(1, (h && h.fr) || 1));
    if (h && h.fl) curl(c, LFIN, h.fl > 1 ? FISTL : GRIPL, Math.min(1, h.fl));
  }
  c.qn = FN;
}
/* ---------- the same for what is laid over the clips (a raised arm, a phone at the ear, a hand on a door, a low walk): when such a thing begins or ends, back, head and arms go on from
   where they were drawn last. key names what he is doing: a new key = something has begun or ended. Called last of all, so that elbows don't jump ---------- */
let POSEFINE = true; /* the person being posed is you, in a scene, or nearer than six metres: smooth curves and nothing that jumps. Everybody else goes without */
const _cpL = new Float64Array(88),
  _cpR = [0, 0, 0, 1],
  _cpT = [0, 0, 0, 1],
  carrySet = () => ({
    n: -9,
    key: null,
    on: 0,
    dt: 0.016,
    q: new Float64Array(88),
    w: new Float64Array(88),
    r: new Float64Array(88),
    o: new Float64Array(132),
  }),
  JERKJ = [7, 8, 9, 11, 12, 13];
/* turnings of joints a..b-1 against their parents, as they stand in WQ now */
function partLocal(L, a, b) {
  for (let j = a; j < b; j++) {
    const p = SK.par[j] * 4,
      i = j * 4,
      ax = -WQ[p],
      ay = -WQ[p + 1],
      az = -WQ[p + 2],
      aw = WQ[p + 3],
      bx = WQ[i],
      by = WQ[i + 1],
      bz = WQ[i + 2],
      bw = WQ[i + 3];
    L[i] = aw * bx + ax * bw + ay * bz - az * by;
    L[i + 1] = aw * by - ax * bz + ay * bw + az * bx;
    L[i + 2] = aw * bz + ax * by - ay * bx + az * bw;
    L[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
  }
}
/* watch: also without a new key, when an elbow flips over from one picture to the next (faster than 27 radians a second; the fastest blow has 17) */
function carryPart(S, key, a, b, watch) {
  const dt = Math.min(FDT, 0.05),
    live = S.n === FN - 1 && dt > 0,
    L = _cpL,
    O = S.o;
  if (live && key === S.key && !(S.on > 0) && !watch) return;
  partLocal(L, a, b);
  let begun = live && key !== S.key;
  if (watch) {
    if (live && !begun) {
      const c = Math.cos(Math.max(0.4, 27 * dt) / 2);
      for (const j of JERKJ)
        if (j >= a && j < b) {
          const i = j * 4,
            r = S.r;
          if (Math.abs(L[i] * r[i] + L[i + 1] * r[i + 1] + L[i + 2] * r[i + 2] + L[i + 3] * r[i + 3]) < c) {
            begun = true;
            S.jerks = (S.jerks || 0) + 1;
            break;
          }
        }
    }
    for (let i = a * 4; i < b * 4; i++) S.r[i] = L[i];
  }
  if (begun) {
    S.on = 0.4;
    for (let j = a; j < b; j++) {
      const i = j * 4,
        k = j * 6;
      rotVec(_mrv, S.q, i, L, i);
      for (let e = 0; e < 3; e++) O[k + e] = _mrv[e];
      rotVec(_mrv, S.q, i, S.w, i);
      const v = Math.hypot(_mrv[0], _mrv[1], _mrv[2]) / S.dt,
        f = (v > 9 ? 9 / v : 1) / S.dt;
      for (let e = 0; e < 3; e++) O[k + 3 + e] = _mrv[e] * f;
    }
  } else if (!live) S.on = 0;
  S.key = key;
  if (!(S.on > 0)) return;
  S.on -= dt;
  const y = 24,
    x = Math.exp(-y * dt);
  for (let j = a; j < b; j++) {
    const i = j * 4,
      k = j * 6,
      p = SK.par[j],
      P = p * 4,
      m = j * 3;
    for (let e = 0; e < 3; e++) {
      const u = O[k + e],
        v = O[k + 3 + e] + u * y;
      O[k + e] = x * (u + v * dt);
      O[k + 3 + e] = x * (O[k + 3 + e] - v * y * dt);
    }
    const r = Math.hypot(O[k], O[k + 1], O[k + 2]);
    if (r > 1e-4) {
      qAx(_cpR, O[k] / r, O[k + 1] / r, O[k + 2] / r, r);
      for (let e = 0; e < 4; e++) _cpT[e] = L[i + e];
      qm(L, i, _cpR, 0, _cpT, 0);
    }
    qm(WQ, i, WQ, P, L, i);
    qv(WP, m, WQ, P, SK.lt[m] * RS, SK.lt[m + 1] * RS, SK.lt[m + 2] * RS);
    WP[m] += WP[p * 3];
    WP[m + 1] += WP[p * 3 + 1];
    WP[m + 2] += WP[p * 3 + 2];
  }
}
/* what is really drawn, for the next time */
function partKeep(S, a, b) {
  const t = S.w;
  S.w = S.q;
  S.q = t;
  partLocal(t, a, b);
  if (FDT > 0) S.dt = Math.min(FDT, 0.05);
  S.n = FN;
}
const doing = (c, hn) => (c.st === 'walk' || c.st === 'idle' ? '' : c.st) + hn + (c === PL.person && PL.mo ? PL.mo.k : '');
function carryTop(c, key) {
  const S = c.cpT || (c.cpT = carrySet());
  carryPart(S, key, 1, 14, c === PL.person || !!c.cine);
  if (S.on > 0) {
    const n = NBn === NB ? NB : 25;
    for (let i = 22; i < n && i < NBn; i++) fkBone(i, c.q);
    /* a hand that holds on to something is not carried away from it */ if (c.arm && ARM.on) ARM.after(c);
  }
  partKeep(S, 1, 14);
}
/* knees: feet stand where they have to (feet, 13e); how the knee between hip and foot points is free, and there it may flip over from one picture to the next. It gets a speed limit: a turn about the line from hip to ankle, nothing else moves */
function kneeKeep(c) {
  const S = c.kk || (c.kk = { n: -9, f: [NaN, NaN], hr: 0, ho: 0, hv: 0, cy: 0 }),
    dt = Math.min(FDT, 0.05),
    live = S.n === FN - 1 && dt > 0,
    y = c.yaw + (c.dyaw || 0),
    fx = Math.sin(y),
    fz = Math.cos(y);
  S.n = FN;
  for (const k of [0, 1]) {
    const u = k ? 18 : 14,
      H = u * 3,
      K = H + 3,
      A = H + 6;
    let ax = WP[A] - WP[H],
      ay = WP[A + 1] - WP[H + 1],
      az = WP[A + 2] - WP[H + 2];
    const l = 1 / (Math.sqrt(ax * ax + ay * ay + az * az) || 1);
    ax *= l;
    ay *= l;
    az *= l;
    /* the body's "ahead", square to that line, and the way to the side of it */ const d = fx * ax + fz * az;
    let rx = fx - ax * d,
      ry = -ay * d,
      rz = fz - az * d;
    const rl = Math.sqrt(rx * rx + ry * ry + rz * rz);
    if (rl < 0.2) {
      S.f[k] = NaN;
      continue;
    }
    rx /= rl;
    ry /= rl;
    rz /= rl;
    const sx = ay * rz - az * ry,
      sy = az * rx - ax * rz,
      sz = ax * ry - ay * rx,
      px = WP[K] - WP[H],
      py = WP[K + 1] - WP[H + 1],
      pz = WP[K + 2] - WP[H + 2],
      a = px * rx + py * ry + pz * rz,
      b = px * sx + py * sy + pz * sz;
    if (a * a + b * b < 2e-4) continue;
    const f = Math.atan2(b, a),
      f0 = S.f[k];
    S.f[k] = f;
    if (!live || f0 !== f0) continue;
    const e = wrapA(f - f0),
      m = 9 * dt;
    if (Math.abs(e) <= m) continue;
    const g = f0 + Math.sign(e) * Math.max(m, Math.abs(e) * (1 - Math.exp(-14 * dt)));
    S.f[k] = wrapA(g);
    qAx(_cpR, ax, ay, az, wrapA(g - f));
    qv(WP, K, _cpR, 0, px, py, pz);
    WP[K] += WP[H];
    WP[K + 1] += WP[H + 1];
    WP[K + 2] += WP[H + 2];
    for (const i of [u, u + 1]) {
      for (let q = 0; q < 4; q++) _cpT[q] = WQ[i * 4 + q];
      qm(WQ, i * 4, _cpR, 0, _cpT, 0);
    }
  }
}
/* hips: whoever crouches, sits down or gets up from one picture to the next (a new posture) sinks and rises instead. More than 5 cm in one picture is carried over and dies away in a quarter of a second; the legs follow, the feet stay */
function hipsKeep(c, b, m) {
  const S = c.kk,
    dt = Math.min(FDT, 0.05),
    live = S && S.n === FN - 1 && dt > 0,
    h = WP[1] - c.y;
  if (!S) return;
  /* in the air the spring under the hips (feet) rides along, or they stay behind when he takes off */ if (
    live &&
    !m &&
    b.hy !== undefined
  ) {
    const u = c.y - S.cy;
    b.hy += u;
    b.gm += u;
  }
  S.cy = c.y;
  if (!live) {
    S.ho = S.hv = 0;
    S.hr = h;
    return;
  }
  const d = h - S.hr;
  S.hr = h;
  if (Math.abs(d) > Math.max(0.05, 3 * dt)) S.ho = clamp(S.ho - d, -0.6, 0.6);
  if (Math.abs(S.ho) + Math.abs(S.hv) < 0.002) {
    S.ho = S.hv = 0;
    return;
  }
  const y = 13,
    v = S.hv + S.ho * y,
    x = Math.exp(-y * dt);
  S.ho = x * (S.ho + v * dt);
  S.hv = x * (S.hv - v * y * dt);
  for (let i = 0; i < NBn; i++) WP[i * 3 + 1] += S.ho;
  b.sink = (b.sink || 0) - S.ho; /* the feet don't rise with him */
}
HOOK.load.push(async () => {
  if (typeof feet !== 'function') return;
  const ft = feet;
  feet = function (c, b, m) {
    if (!POSEFINE) return ft(c, b, m);
    hipsKeep(c, b, m);
    ft(c, b, m);
    kneeKeep(c);
  };
});
/* ---------- forward kinematics ---------- */
/* a body leaning as a whole, from the feet: [to its left, forward] in radians, for people in something that sways */
function tilted(q, t) {
  const x = t[1] / 2,
    z = -t[0] / 2,
    s = q[1],
    c = q[3];
  q[0] = c * x + s * z;
  q[2] = c * z - s * x;
  const l = 1 / Math.sqrt(q[0] * q[0] + s * s + q[2] * q[2] + c * c);
  q[0] *= l;
  q[1] *= l;
  q[2] *= l;
  q[3] *= l;
  return q;
}
/* somebody who stands or sits in something that moves gives way late and swings back, everybody at his own beat. turn = where he looks against the vehicle's nose; lat, lon = its acceleration to the left and forward, m/s2 */
function swayOf(p, turn, lat, lon, dt) {
  const t = GU.uTime.value,
    k = p.st === 'sit' ? 0.25 : 1,
    a = Math.sin(turn),
    b = Math.cos(turn);
  p.sl = damp(
    p.sl,
    clamp(lat * 0.045 + Math.sin(t * 1.9 + p.id) * 0.014 + Math.sin(t * 5.3 + p.id * 2.1) * 0.006, -0.16, 0.16) * k,
    3.2,
    dt,
  );
  p.sf = damp(p.sf, clamp(-lon * 0.055, -0.18, 0.18) * k, 3.2, dt);
  const T = p.tl || (p.tl = [0, 0]);
  T[0] = -(p.sl * b + p.sf * a);
  T[1] = p.sf * b - p.sl * a;
}
const _tq4 = [0, 0, 0, 1];
function setRoot(c) {
  const s = c.o.size || 1;
  RS = s;
  if (c.rootQ) {
    RQ[0] = c.rootQ.x;
    RQ[1] = c.rootQ.y;
    RQ[2] = c.rootQ.z;
    RQ[3] = c.rootQ.w;
  } else {
    qAx(RQ, 0, 1, 0, c.yaw + (c.dyaw || 0));
    if (c.tl) tilted(RQ, c.tl);
  }
  RP[0] = c.x;
  RP[1] = c.y;
  RP[2] = c.z;
}
const toW = (o, x, y, z) => {
  qv(o, 0, RQ, 0, x * RS, y * RS, z * RS);
  o[0] += RP[0];
  o[1] += RP[1];
  o[2] += RP[2];
  return o;
};
const adj = (b, x, y, z, a) => {
  if (!a) return;
  qv(_va, 0, RQ, 0, x, y, z);
  const q = qAx([0, 0, 0, 1], _va[0], _va[1], _va[2], a);
  if (ADJ[b]) {
    const r = [0, 0, 0, 1];
    qm(r, 0, q, 0, ADJ[b], 0);
    ADJ[b] = r;
  } else ADJ[b] = q;
};
const twist = a => {
    adj(1, 0, 1, 0, a * 0.3);
    adj(2, 0, 1, 0, a * 0.35);
    adj(3, 0, 1, 0, a * 0.35);
  },
  bendF = a => {
    adj(1, 1, 0, 0, a * 0.35);
    adj(2, 1, 0, 0, a * 0.35);
    adj(3, 1, 0, 0, a * 0.3);
  };
function fkBone(i, q) {
  const p = SK.par[i],
    L = SK.lt;
  if (p < 0) return;
  const k = i * 3,
    m = p * 4;
  qm(WQ, i * 4, WQ, m, q, i * 4);
  if (ADJ[i]) {
    qm(_qa, 0, ADJ[i], 0, WQ, i * 4);
    WQ[i * 4] = _qa[0];
    WQ[i * 4 + 1] = _qa[1];
    WQ[i * 4 + 2] = _qa[2];
    WQ[i * 4 + 3] = _qa[3];
  }
  qv(WP, k, WQ, m, L[k] * RS, L[k + 1] * RS, L[k + 2] * RS);
  WP[k] += WP[p * 3];
  WP[k + 1] += WP[p * 3 + 1];
  WP[k + 2] += WP[p * 3 + 2];
}
function fk(c) {
  const q = c.q,
    r = c.rp;
  qm(WQ, 0, RQ, 0, q, 0);
  if (ADJ[0]) {
    qm(_qa, 0, ADJ[0], 0, WQ, 0);
    WQ.set(_qa, 0);
  }
  toW(_vb, r[0], r[1] + (c.dip || 0), r[2]);
  WP[0] = _vb[0];
  WP[1] = _vb[1];
  WP[2] = _vb[2];
  for (let i = 1; i < NBn; i++) fkBone(i, q);
}
/* swing bone i so its child points at a world position */
function aim(i, ch, x, y, z, w = 1) {
  const a = i * 3,
    b = ch * 3;
  let ax = WP[b] - WP[a],
    ay = WP[b + 1] - WP[a + 1],
    az = WP[b + 2] - WP[a + 2],
    bx = x - WP[a],
    by = y - WP[a + 1],
    bz = z - WP[a + 2];
  const la = Math.sqrt(ax * ax + ay * ay + az * az) || 1,
    lb = Math.sqrt(bx * bx + by * by + bz * bz) || 1;
  ax /= la;
  ay /= la;
  az /= la;
  bx /= lb;
  by /= lb;
  bz /= lb;
  let cx = ay * bz - az * by,
    cy = az * bx - ax * bz,
    cz = ax * by - ay * bx,
    d = ax * bx + ay * by + az * bz;
  if (d < -0.9995) {
    cx = 1;
    cy = 0;
    cz = 0;
    d = 0;
  }
  let qw = 1 + d;
  const l = Math.sqrt(cx * cx + cy * cy + cz * cz + qw * qw);
  _qb[0] = (cx / l) * w;
  _qb[1] = (cy / l) * w;
  _qb[2] = (cz / l) * w;
  _qb[3] = 1 + (qw / l - 1) * w;
  const n = Math.hypot(..._qb);
  for (let k = 0; k < 4; k++) _qb[k] /= n;
  qm(_qa, 0, _qb, 0, WQ, i * 4);
  WQ[i * 4] = _qa[0];
  WQ[i * 4 + 1] = _qa[1];
  WQ[i * 4 + 2] = _qa[2];
  WQ[i * 4 + 3] = _qa[3];
}
const redo = (c, L) => {
  for (const i of L) if (i < NBn) fkBone(i, c.q);
};
const LIMB = {
  L: [7, 8, 9, LARM.concat(LFIN), [9].concat(LFIN)],
  R: [11, 12, 13, RARM.concat(RFIN), [13].concat(RFIN)],
  l: [14, 15, 16, LLEG, [16, 17]],
  r: [18, 19, 20, RLEG, [20, 21]],
};
/* two-bone reach: target and bend direction in the person's own space (x left, y up, z ahead) */
function reach(c, limb, tx, ty, tz, px, py, pz, w = 1, world) {
  const [u, l, e, d1, d2] = LIMB[limb];
  if (world) {
    _vb[0] = tx;
    _vb[1] = ty;
    _vb[2] = tz;
  } else toW(_vb, tx, ty, tz);
  /* the collar bone goes along with an arm that reaches (13cf) */ if (u < 14 && ARM.on) ARM.collar(c, u === 7, _vb[0], _vb[1], _vb[2], w);
  const Tx = _vb[0],
    Ty = _vb[1],
    Tz = _vb[2];
  qv(_vc, 0, RQ, 0, px, py, pz);
  const S = u * 3,
    sx = WP[S],
    sy = WP[S + 1],
    sz = WP[S + 2],
    L1 = Math.hypot(WP[l * 3] - sx, WP[l * 3 + 1] - sy, WP[l * 3 + 2] - sz),
    L2 = Math.hypot(WP[e * 3] - WP[l * 3], WP[e * 3 + 1] - WP[l * 3 + 1], WP[e * 3 + 2] - WP[l * 3 + 2]);
  let dx = Tx - sx,
    dy = Ty - sy,
    dz = Tz - sz;
  const D0 = Math.hypot(dx, dy, dz) || 1e-4,
    D = clamp(D0, Math.abs(L1 - L2) + 0.02, (L1 + L2) * 0.997);
  dx /= D0;
  dy /= D0;
  dz /= D0;
  const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D),
    h = Math.sqrt(Math.max(0, L1 * L1 - a * a)),
    k = _vc[0] * dx + _vc[1] * dy + _vc[2] * dz;
  let ex = _vc[0] - dx * k,
    ey = _vc[1] - dy * k,
    ez = _vc[2] - dz * k;
  const n = Math.hypot(ex, ey, ez) || 1;
  aim(u, l, sx + dx * a + (ex / n) * h, sy + dy * a + (ey / n) * h, sz + dz * a + (ez / n) * h, w);
  redo(c, d1);
  aim(l, e, sx + dx * D, sy + dy * D, sz + dz * D, w);
  redo(c, d2);
}
/* ---------- poses that motion capture does not cover ---------- */
const bump = (t, d) => Math.sin(sat(t / d) * PI),
  GL = [0.13, 1.42, 0.4],
  GR = [-0.13, 1.36, 0.26];
/* crews and police draw the arm back first (c.pre seconds, while c.at is below zero), so a blow can be seen coming */
const cock = (c, t) => (c.pre && t < 0.05 ? smooth(-c.pre, -c.pre * 0.4, t) * (1 - smooth(-0.04, 0.05, t)) : 0);
const swingW = (c, t) => {
  const k = c.pre ? (t < 0 ? 0.36 * sat((t + c.pre) / (c.pre * 0.7)) : 0.36 + 0.64 * sat(t / 0.28)) : sat(t / 0.44);
  return k < 0.36 ? smooth(0, 0.36, k) : (1 - smooth(0.36, 0.62, k) * 2) * (1 - smooth(0.78, 1, k));
};
function procPre(c) {
  const t = c.at,
    m = Math.abs(c.sp) > 0.5;
  c.dip = 0;
  switch (c.st) {
    case 'guard':
      if (!m) c.dip = -0.06;
      twist(-0.38);
      bendF(0.16);
      break;
    case 'punchR': {
      const k = bump(t, 0.3),
        w = cock(c, t);
      c.dip = -0.06 - 0.03 * w;
      twist(-0.38 - 0.42 * w + 1.05 * k);
      bendF(0.16 - 0.1 * w + 0.14 * k);
      break;
    }
    case 'punchL': {
      const k = bump(t, 0.28),
        w = cock(c, t);
      c.dip = -0.06 - 0.03 * w;
      twist(-0.38 + 0.62 * w - 0.28 * k);
      bendF(0.16 - 0.1 * w + 0.1 * k);
      break;
    }
    case 'kick': {
      const k = bump(t, 0.44);
      c.dip = -0.03;
      twist(-0.38 + 0.5 * k);
      bendF(0.1 - 0.42 * k);
      break;
    }
    case 'swing': {
      const w = swingW(c, t);
      c.dip = -0.07;
      twist(-0.95 * Math.max(0, w) + 0.85 * Math.max(0, -w));
      bendF(0.18);
      break;
    }
    case 'hit': {
      const k = 1 - sat(t / 0.36);
      bendF(-0.42 * k);
      twist((c.id % 2 ? 0.4 : -0.4) * k);
      adj(5, 1, 0, 0, -0.5 * k);
      break;
    }
    case 'jump':
      bendF(0.12);
      break;
    case 'swim':
      adj(0, 1, 0, 0, 1.05);
      adj(5, 1, 0, 0, -0.75);
      c.dip = -0.45;
      break;
  }
  if (c.st !== 'down') {
    /* blink every few seconds; the jaw moves while someone speaks */ const t = c.t + (c.id || 0) * 1.73,
      p = 2.6 + ((c.id || 0) % 7) * 0.45,
      b = t % p,
      k =
        window.BLINK ??
        (b < 0.17 ? Math.sin((b / 0.17) * PI) : c.id % 3 === 0 && b > 0.3 && b < 0.44 ? Math.sin(((b - 0.3) / 0.14) * PI) : 0);
    c.blk = k;
    const j =
      window.JAW ??
      (c.st === 'talk'
        ? Math.max(0, 0.5 * Math.sin(t * 13.1) + 0.35 * Math.sin(t * 21.7 + 1) + 0.25 * Math.sin(t * 7.3)) *
          (Math.sin(t * 1.9) > -0.35 ? 1 : 0)
        : 0);
    if (j > 0.02) adj(22, 1, 0, 0, 0.075 * j);
  }
  if (c.lean) bendF(c.lean);
  if (c.hv && c.st !== 'swim') {
    adj(4, 0, 1, 0, c.hv * 0.4);
    adj(5, 0, 1, 0, c.hv * 0.6);
  }
  if (c.gait) gaitPre(c);
  if (c.ges) gesPre(c);
  /* the back helps an arm that could not reach (13cf) */ if (c.arm && ARM.on) ARM.pre(c, Math.min(FDT, 0.05));
}
function procPost(c) {
  const t = c.at,
    m = Math.abs(c.sp) > 0.5,
    o = c.o,
    stance = () => {
      if (m) return;
      reach(c, 'l', 0.13, 0.105, 0.2, 0.15, 0, 1);
      reach(c, 'r', -0.17, 0.105, -0.22, -0.35, 0, 1);
    },
    hands = () => {
      reach(c, 'L', GL[0], GL[1], GL[2], 0.6, -1, 0);
      reach(c, 'R', GR[0], GR[1], GR[2], -0.6, -1, 0);
    };
  switch (c.st) {
    case 'guard':
      stance();
      hands();
      break;
    case 'punchR': {
      const k = bump(t, 0.3),
        w = cock(c, t);
      stance();
      reach(c, 'L', 0.12, 1.44, 0.3, 0.6, -1, 0);
      reach(
        c,
        'R',
        lerp(GR[0], 0.03, k) - 0.2 * w,
        lerp(GR[1], 1.46, k) + 0.12 * w,
        lerp(GR[2], 0.84, k) - 0.3 * w,
        -0.8 + 0.2 * w,
        -0.7 + 0.5 * w,
        -w,
      );
      break;
    }
    case 'punchL': {
      const k = bump(t, 0.28),
        w = cock(c, t);
      stance();
      reach(c, 'R', GR[0], GR[1], GR[2], -0.6, -1, 0);
      reach(
        c,
        'L',
        lerp(GL[0], -0.02, k) + 0.2 * w,
        lerp(GL[1], 1.48, k) + 0.08 * w,
        lerp(GL[2], 0.88, k) - 0.38 * w,
        0.8 - 0.2 * w,
        -0.7 + 0.5 * w,
        -w,
      );
      break;
    }
    case 'kick': {
      const k = bump(t, 0.44);
      reach(c, 'l', 0.1, 0.105, 0.1, 0.15, 0, 1);
      hands();
      reach(c, 'r', lerp(-0.17, 0.02, k), lerp(0.105, 1.02, k), lerp(-0.22, 0.92, k), 0, 0.4, 1);
      break;
    }
    case 'swing': {
      const w = swingW(c, t),
        a = Math.max(0, w),
        b = Math.max(0, -w);
      stance();
      reach(c, 'R', -0.2 - 0.36 * a + 0.62 * b, 1.18 + 0.48 * a - 0.06 * b, 0.36 - 0.62 * a + 0.3 * b, -0.8, -0.5, -0.3);
      reach(c, 'L', 0.16 - 0.3 * a + 0.2 * b, 1.14 + 0.28 * a, 0.38 - 0.2 * a + 0.04 * b, 0.7, -0.8, 0);
      break;
    }
    case 'batidle':
      stance();
      reach(c, 'R', -0.24, 1.08, 0.26, -0.7, -0.7, -0.4);
      break;
    case 'cower': {
      const h = 15,
        y = (WP[h + 1] - RP[1]) / RS;
      reach(c, 'L', 0.11, y + 0.16, 0.12, 0.9, 0.1, 0.4);
      reach(c, 'R', -0.11, y + 0.15, 0.12, -0.9, 0.1, 0.4);
      break;
    }
    case 'jump':
      reach(c, 'L', 0.42, 1.25, 0.18, 0.6, -0.4, -0.5);
      reach(c, 'R', -0.42, 1.2, 0.1, -0.6, -0.4, -0.5);
      reach(c, 'l', 0.1, 0.34, 0.22, 0.1, 0.2, 1);
      reach(c, 'r', -0.1, 0.2, -0.24, -0.1, 0.2, 1);
      break;
    case 'swim': {
      const a = c.t * 4.6;
      reach(c, 'L', 0.22, 0.55 + 0.28 * Math.sin(a), 0.95 + 0.3 * Math.cos(a), 1, 0.3, 0);
      reach(c, 'R', -0.22, 0.55 - 0.28 * Math.sin(a), 0.95 - 0.3 * Math.cos(a), -1, 0.3, 0);
      break;
    }
    case 'drive':
    case 'ride': {
      const W = c.wheel;
      if (W) {
        const s = Math.sin(W.a || 0),
          k = Math.cos(W.a || 0);
        reach(c, 'L', W.x + W.r * k, W.y + W.r * 0.55 * s, W.z - W.r * 0.35 * s, 0.7, -1, -0.1);
        reach(c, 'R', W.x - W.r * k, W.y - W.r * 0.55 * s, W.z + W.r * 0.35 * s, -0.7, -1, -0.1);
        reach(c, 'l', W.fx, W.fy, W.fz, 0.15, 1, 0.5);
        reach(c, 'r', -W.fx, W.fy, W.fz + (W.rf || 0), -0.15, 1, 0.5);
      }
      break;
    }
    default:
      if (o.ball) reach(c, 'R', -0.25, 1.22 + 0.02 * Math.sin(c.t * 1.3), 0.3, -0.6, -1, -0.2);
      else if (o.prop === 'lathi' || c.weapon === 'lathi') {
        if (!m) reach(c, 'R', -0.3, 0.98, 0.16, -0.6, -0.6, -0.5);
      } else if (c.weapon === 'bat' && !m) reach(c, 'R', -0.27, 0.92, 0.14, -0.6, -0.6, -0.5);
  }
  if (c.gait) gaitPost(c);
  if (c.ges) gesPost(c);
}
/* ---------- ragdoll: fifteen points and the bones between them ---------- */
const RB = [0, 3, 5, 7, 8, 9, 11, 12, 13, 14, 15, 16, 18, 19, 20],
  RL = [
    [0, 1],
    [1, 3],
    [1, 6],
    [3, 6],
    [0, 9],
    [0, 12],
    [9, 12],
    [3, 9],
    [6, 12],
    [3, 12],
    [6, 9],
    [1, 9],
    [1, 12],
    [2, 1],
    [2, 3],
    [2, 6],
    [3, 4],
    [4, 5],
    [6, 7],
    [7, 8],
    [9, 10],
    [10, 11],
    [12, 13],
    [13, 14],
  ],
  RMN = [
    [3, 5, 0.62],
    [6, 8, 0.62],
    [9, 11, 0.6],
    [12, 14, 0.6],
    [2, 0, 0.86],
    [4, 1, 0.9],
    [7, 1, 0.9],
  ],
  RR = [0.12, 0.13, 0.11, 0.1, 0.05, 0.05, 0.1, 0.05, 0.05, 0.1, 0.07, 0.06, 0.1, 0.07, 0.06];
function ragStart(c) {
  const T = HUM.by[c.o.ty],
    fresh = c.q && c.qn >= FN - 2;
  lendPose(c);
  SK = HUM.sk[T.s];
  NBn = NB;
  if (!fresh) {
    if (!c.cl) c.cl = CLP('idle1');
    const b = c.bl;
    c.bl = 1;
    poseQ(c, SK, null);
    c.bl = b;
  }
  NBn = 22;
  ADJ.fill(null);
  setRoot(c);
  fk(c);
  const P = new Float32Array(45),
    O = new Float32Array(45),
    vx = c.vx || 0,
    vz = c.vz || 0,
    l = hyp(vx, vz);
  for (let i = 0; i < 15; i++) {
    const b = RB[i] * 3,
      h = (WP[b + 1] - c.y) / 1.7;
    for (let k = 0; k < 3; k++) P[i * 3 + k] = WP[b + k];
    const s = 0.35 + 1.25 * h,
      j = () => (fxr() - 0.5) * 0.8;
    O[i * 3] = P[i * 3] - (vx * s + j()) / 90;
    O[i * 3 + 1] = P[i * 3 + 1] - (Math.min(3.4, l * 0.28) + j() * 0.5) / 90;
    O[i * 3 + 2] = P[i * 3 + 2] - (vz * s + j()) / 90;
  }
  const len = RL.map(([a, b]) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2])),
    mn = RMN.map(([a, b, k]) => {
      const R = SK.rest,
        A = RB[a] * 12,
        B = RB[b] * 12;
      return k * RS * Math.hypot(R[A + 3] - R[B + 3], R[A + 7] - R[B + 7], R[A + 11] - R[B + 11]);
    });
  c.rd = { P, O, len, mn, t: 0, acc: 0, g: groundAt(P[0], P[2], c.y + 0.4) };
}
function ragStep(c, dt) {
  if (!c.rd) ragStart(c);
  const r = c.rd,
    P = r.P,
    O = r.O;
  if (c.up !== undefined) return;
  r.t += dt;
  if (r.t > 4.5) return;
  r.acc = Math.min(0.05, r.acc + dt);
  const G = r.g < -1 ? -99 : r.g;
  while (r.acc >= 1 / 90) {
    r.acc -= 1 / 90;
    for (let i = 0; i < 15; i++) {
      const k = i * 3;
      for (let a = 0; a < 3; a++) {
        const v = (P[k + a] - O[k + a]) * 0.992;
        O[k + a] = P[k + a];
        P[k + a] += v - (a === 1 ? 9.8 / 8100 : 0);
      }
    }
    for (let it = 0; it < 7; it++) {
      for (let q = 0; q < RL.length; q++) {
        const a = RL[q][0] * 3,
          b = RL[q][1] * 3;
        let x = P[b] - P[a],
          y = P[b + 1] - P[a + 1],
          z = P[b + 2] - P[a + 2];
        const d = Math.sqrt(x * x + y * y + z * z) || 1e-4,
          e = ((d - r.len[q]) / d) * 0.5;
        x *= e;
        y *= e;
        z *= e;
        P[a] += x;
        P[a + 1] += y;
        P[a + 2] += z;
        P[b] -= x;
        P[b + 1] -= y;
        P[b + 2] -= z;
      }
      for (let q = 0; q < RMN.length; q++) {
        const a = RMN[q][0] * 3,
          b = RMN[q][1] * 3;
        let x = P[b] - P[a],
          y = P[b + 1] - P[a + 1],
          z = P[b + 2] - P[a + 2];
        const d = Math.sqrt(x * x + y * y + z * z) || 1e-4;
        if (d >= r.mn[q]) continue;
        const e = ((d - r.mn[q]) / d) * 0.5;
        x *= e;
        y *= e;
        z *= e;
        P[a] += x;
        P[a + 1] += y;
        P[a + 2] += z;
        P[b] -= x;
        P[b + 1] -= y;
        P[b + 2] -= z;
      }
      for (let i = 0; i < 15; i++) {
        const k = i * 3,
          f = G + RR[i] * RS;
        if (P[k + 1] < f) {
          P[k + 1] = f;
          O[k] += (P[k] - O[k]) * 0.22;
          O[k + 2] += (P[k + 2] - O[k + 2]) * 0.22;
          if (O[k + 1] < f - 0.02) O[k + 1] = f - 0.004;
        }
      }
    }
  }
  if (c === PL.person) {
    PL.x = P[0];
    PL.z = P[2];
  } else {
    c.x = P[0];
    c.z = P[2];
  }
}
const frm = (o, P, l, r, a, b) => {
  /* columns: left, up, ahead */ let lx = P[l] - P[r],
    ly = P[l + 1] - P[r + 1],
    lz = P[l + 2] - P[r + 2],
    ux = P[b] - P[a],
    uy = P[b + 1] - P[a + 1],
    uz = P[b + 2] - P[a + 2];
  const u = Math.hypot(ux, uy, uz) || 1;
  ux /= u;
  uy /= u;
  uz /= u;
  const d = lx * ux + ly * uy + lz * uz;
  lx -= ux * d;
  ly -= uy * d;
  lz -= uz * d;
  const n = Math.hypot(lx, ly, lz) || 1;
  lx /= n;
  ly /= n;
  lz /= n;
  const fx = ly * uz - lz * uy,
    fy = lz * ux - lx * uz,
    fz = lx * uy - ly * ux;
  qFromM(o, 0, [lx, ux, fx, ly, uy, fy, lz, uz, fz]);
  return o;
};
const _fA = [0, 0, 0, 1],
  _fB = [0, 0, 0, 1],
  _fR = [0, 0, 0, 1],
  _dP = [0, 0, 0, 1],
  _dC = [0, 0, 0, 1],
  cj = q => [-q[0], -q[1], -q[2], q[3]];
function ragFk(c) {
  const P = c.rd.P,
    R = SK.rest,
    rp = new Float32Array(45);
  for (let i = 0; i < 15; i++) {
    rp[i * 3] = R[RB[i] * 12 + 3];
    rp[i * 3 + 1] = R[RB[i] * 12 + 7];
    rp[i * 3 + 2] = R[RB[i] * 12 + 11];
  }
  frm(_fA, P, 27, 36, 0, 3);
  frm(_fR, rp, 27, 36, 0, 3);
  qm(_dP, 0, _fA, 0, cj(_fR), 0);
  frm(_fB, P, 9, 18, 0, 3);
  frm(_fR, rp, 9, 18, 0, 3);
  qm(_dC, 0, _fB, 0, cj(_fR), 0);
  const rw = i => {
      const m = R.subarray(i * 12, i * 12 + 12),
        o = [0, 0, 0, 1];
      qFromM(o, 0, [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
      return o;
    },
    tmp = [0, 0, 0, 1],
    set = (i, d) => {
      const p = SK.par[i];
      qm(WQ, i * 4, d, 0, rw(i), 0);
      if (p >= 0) {
        const k = i * 3;
        qv(WP, k, WQ, p * 4, SK.lt[k] * RS, SK.lt[k + 1] * RS, SK.lt[k + 2] * RS);
        WP[k] += WP[p * 3];
        WP[k + 1] += WP[p * 3 + 1];
        WP[k + 2] += WP[p * 3 + 2];
      }
    };
  WP[0] = P[0];
  WP[1] = P[1];
  WP[2] = P[2];
  set(0, _dP);
  qnl(tmp, 0, _dP, 0, _dC, 0, 0.33);
  set(1, tmp);
  qnl(tmp, 0, _dP, 0, _dC, 0, 0.66);
  set(2, tmp);
  set(3, _dC);
  set(4, _dC);
  set(5, _dC);
  aim(4, 5, P[6], P[7], P[8], 0.8);
  const q0 = SK.rq,
    loc = i => {
      const p = SK.par[i];
      qm(WQ, i * 4, WQ, p * 4, q0, i * 4);
      const k = i * 3;
      qv(WP, k, WQ, p * 4, SK.lt[k] * RS, SK.lt[k + 1] * RS, SK.lt[k + 2] * RS);
      WP[k] += WP[p * 3];
      WP[k + 1] += WP[p * 3 + 1];
      WP[k + 2] += WP[p * 3 + 2];
    };
  loc(5);
  const limb = (d, a, b, e, t1, t2, rest) => {
    for (const i of d) loc(i);
    aim(a, b, P[t1 * 3], P[t1 * 3 + 1], P[t1 * 3 + 2]);
    for (const i of rest) loc(i);
    aim(b, e, P[t2 * 3], P[t2 * 3 + 1], P[t2 * 3 + 2]);
    for (const i of rest.slice(1)) loc(i);
  };
  limb([6, 7, 8, 9], 7, 8, 9, 4, 5, [8, 9].concat(LFIN));
  limb([10, 11, 12, 13], 11, 12, 13, 7, 8, [12, 13].concat(RFIN));
  set(14, _dP);
  limb([15, 16, 17], 14, 15, 16, 10, 11, [15, 16, 17]);
  set(18, _dP);
  limb([19, 20, 21], 18, 19, 20, 13, 14, [19, 20, 21]);
  for (let i = 22; i < 25; i++) loc(i);
}
function snapRag(c) {
  /* the fall becomes the starting pose for getting up */ const T = HUM.by[c.o.ty];
  SK = HUM.sk[T.s];
  NBn = NB;
  lendPose(c);
  setRoot(c);
  ragFk(c);
  for (let i = 1; i < NB; i++) {
    const p = SK.par[i];
    qm(c.q, i * 4, cj([WQ[p * 4], WQ[p * 4 + 1], WQ[p * 4 + 2], WQ[p * 4 + 3]]), 0, WQ, i * 4);
  }
  qm(c.q, 0, cj(RQ), 0, WQ, 0);
  qv(_va, 0, cj(RQ), 0, WP[0] - RP[0], WP[1] - RP[1], WP[2] - RP[2]);
  c.rp[0] = _va[0] / RS;
  c.rp[1] = _va[1] / RS;
  c.rp[2] = _va[2] / RS;
  c.rd = null;
  c.q0.set(c.q);
  c.rp0[0] = c.rp[0];
  c.rp0[1] = c.rp[1];
  c.rp0[2] = c.rp[2];
  c.bl = 0;
  c.b0 = true;
  c.cut = 1;
  c.qn = FN;
  c.fr = 0;
  c.cl = null;
}
/* ---------- grips and seats: five extra joints that things hang from, kept upright so a full tray stays level ---------- */
const SOCK = new Float32Array(5 * 4),
  GRP = [0, 0, 0]; /* x, y, z, yaw for each, in the space the skeleton was solved in */
const palm = (h, o, k) => {
  const m = (h + 1 === 14 ? 46 : 31) * 3;
  qv(GRP, 0, WQ, h * 4, SK.lt[m] * 0.92 * RS, SK.lt[m + 1] * 0.92 * RS, SK.lt[m + 2] * 0.92 * RS);
  o[k] = GRP[0] + WP[h * 3];
  o[k + 1] = GRP[1] + WP[h * 3 + 1];
  o[k + 2] = GRP[2] + WP[h * 3 + 2];
};
/* a closed hand holds things in its hollow, not on the palm: the middle between the knuckles and the finger ends, a little towards the wrist, worked out once per skeleton in the hand's own frame */
function hollow(l) {
  const k = l ? 'hoL' : 'hoR';
  if (SK[k]) return SK[k];
  if (!GRIPR) makeFists();
  const G = l ? GRIPL : GRIPR,
    F = l ? 25 : 40,
    o = [0, 0, 0];
  let bx = 0,
    by = 0,
    bz = 0;
  for (let f = 1; f < 5; f++) {
    const q = [0, 0, 0, 1],
      p = [0, 0, 0],
      v = [0, 0, 0];
    for (let j = 0; j < 3; j++) {
      const b = F + f * 3 + j;
      qv(v, 0, q, 0, SK.lt[b * 3], SK.lt[b * 3 + 1], SK.lt[b * 3 + 2]);
      for (let a = 0; a < 3; a++) {
        p[a] += v[a];
        if (j !== 1) o[a] += p[a] / 8;
      }
      if (!j) {
        bx += p[0] / 4;
        by += p[1] / 4;
        bz += p[2] / 4;
      }
      const r = [0, 0, 0, 1];
      qm(r, 0, q, 0, G, (f * 3 + j) * 4);
      for (let a = 0; a < 4; a++) q[a] = r[a];
    }
  }
  const n = 0.013 / Math.hypot(bx, by, bz);
  o[0] -= bx * n;
  o[1] -= by * n;
  o[2] -= bz * n;
  return (SK[k] = o);
}
const inFist = (h, o, k, l) => {
  const p = hollow(l);
  qv(GRP, 0, WQ, h * 4, p[0] * RS, p[1] * RS, p[2] * RS);
  for (let i = 0; i < 3; i++) o[k + i] = GRP[i] + WP[h * 3 + i];
};
function sockets(yaw, r, l) {
  const S = SOCK;
  palm(13, S, 0);
  palm(9, S, 4);
  S[3] = S[7] = S[15] = S[19] = yaw;
  for (let i = 0; i < 3; i++) S[8 + i] = (S[i] + S[4 + i]) / 2;
  S[11] = Math.atan2(-(S[6] - S[2]), S[4] - S[0]);
  if (!isFinite(S[11]) || hyp(S[4] - S[0], S[6] - S[2]) < 0.05) S[11] = yaw;
  const t = (SK.k === 'f' ? 0.213 : 0.222) * RS;
  qv(GRP, 0, WQ, 20, SK.up[0] * t, SK.up[1] * t, SK.up[2] * t);
  S[12] = WP[15] + GRP[0];
  S[13] = WP[16] + GRP[1];
  S[14] = WP[17] + GRP[2];
  S[16] = RP[0];
  S[17] = RP[1];
  S[18] = RP[2];
  if (r) inFist(13, S, 0, false);
  if (l) inFist(9, S, 4, true);
}
const umbL = (h, cl) => h.fl >= 1 || h === HOLD.umb || (cl && (cl.n === 'umb' || cl.n === 'fumb'));
/* the solved skeleton as three rows per joint */
function rowOut(B, base, n) {
  const ib = SK.ib,
    s = RS;
  for (let i = 0; i < n; i++) {
    const x = WQ[i * 4],
      y = WQ[i * 4 + 1],
      z = WQ[i * 4 + 2],
      w = WQ[i * 4 + 3],
      m0 = (1 - 2 * (y * y + z * z)) * s,
      m1 = 2 * (x * y - z * w) * s,
      m2 = 2 * (x * z + y * w) * s,
      m3 = 2 * (x * y + z * w) * s,
      m4 = (1 - 2 * (x * x + z * z)) * s,
      m5 = 2 * (y * z - x * w) * s,
      m6 = 2 * (x * z - y * w) * s,
      m7 = 2 * (y * z + x * w) * s,
      m8 = (1 - 2 * (x * x + y * y)) * s,
      k = i * 12,
      a = base + (i < 22 ? i : i + 5) * 12;
    for (let q = 0; q < 4; q++) {
      const u = ib[k + q],
        v = ib[k + 4 + q],
        t = ib[k + 8 + q];
      B[a + q] = m0 * u + m1 * v + m2 * t;
      B[a + 4 + q] = m3 * u + m4 * v + m5 * t;
      B[a + 8 + q] = m6 * u + m7 * v + m8 * t;
    }
    B[a + 3] += WP[i * 3];
    B[a + 7] += WP[i * 3 + 1];
    B[a + 11] += WP[i * 3 + 2];
  }
  for (let i = 0; i < 5; i++) {
    const a = base + (22 + i) * 12,
      c = Math.cos(SOCK[i * 4 + 3]) * s,
      q = Math.sin(SOCK[i * 4 + 3]) * s;
    B[a] = c;
    B[a + 1] = 0;
    B[a + 2] = q;
    B[a + 3] = SOCK[i * 4];
    B[a + 4] = 0;
    B[a + 5] = s;
    B[a + 6] = 0;
    B[a + 7] = SOCK[i * 4 + 1];
    B[a + 8] = -q;
    B[a + 9] = 0;
    B[a + 10] = c;
    B[a + 11] = SOCK[i * 4 + 2];
  }
}
/* ---------- baked poses: a clip with the hands doing one thing, worked out once, then read by the graphics card ---------- */
const BKQ = { o: { size: 1, k: 'm' }, x: 0, y: 0, z: 0, yaw: 0, st: 'bake', t: 0, at: 0, sp: 0, bl: 1, hv: 0, ct: 0, ph: 0 },
  BKR = new Float32Array(NX * 12);
function getMove(sk, cl, hn, step) {
  const key = sk.k + hn + (step || '');
  let m = (cl.mv || (cl.mv = {}))[key];
  if (m) return m;
  const h = HOLD[hn],
    n = Math.max(2, Math.round(cl.d * (cl.v ? 24 : h.fps || 6)) + 1),
    R = Math.ceil(n / BKW);
  if (HUM.bk + R > BKH) {
    HUM.full = 1;
    return null;
  }
  if (HUM.budget <= 0) return null;
  HUM.budget -= n;
  m = cl.mv[key] = { row: HUM.bk * BKW, n, cl, gen: HUM.gen };
  const U = new Uint16Array(R * BKW * NX * 12),
    H16 = THREE.DataUtils.toHalfFloat,
    c = BKQ,
    sv = [SK, NBn, RS];
  lendPose(c);
  c.cl = cl;
  c.o.k = sk.k;
  c.o.step = step;
  SK = sk;
  NBn = 22;
  for (let f = 0; f < n; f++) {
    c.ph = f / (n - 1);
    c.ct = Math.min(c.ph * cl.d, cl.d - 1e-3);
    c.ph = Math.min(c.ph, 0.9999);
    ADJ.fill(null);
    setRoot(c);
    c.dip = 0;
    poseQ(c, sk, h);
    if (h.pre) h.pre(c);
    fk(c);
    if (h.p) h.p(c);
    if (ARM.on) ARM.tidy(c, 0);
    sockets(0, h.fr >= 1, umbL(h, cl));
    rowOut(BKR, 0, 22);
    const o = f * NX * 12;
    for (let i = 0; i < NX * 12; i++) U[o + i] = H16(BKR[i]);
  }
  putRows(HUM.kt, 0, HUM.bk, BKW * NX * 3, R, U);
  HUM.bk += R;
  HUM.bn++;
  [SK, NBn, RS] = sv;
  return m;
}
/* ---------- faces. Five movements, -1..1: mouth corners, brows, inner brows (up = worry, down = anger), mouth open, eyelids down.
   setFace(person, 'friendly', seconds, strength) from any file, also for the player; afterwards the face goes back to what the moment asks ---------- */
const FACES = {
  neutral: [0, 0, 0, 0, 0],
  friendly: [0.85, 0.22, 0, 0.1, 0.14],
  laugh: [1, 0.35, 0, 0.55, 0.45],
  surprised: [0, 1, 0.15, 0.72, -0.45],
  worried: [-0.5, 0.3, 0.95, 0.06, 0],
  afraid: [-0.6, 0.85, 1, 0.45, -0.5],
  tired: [-0.22, -0.12, 0.22, 0, 0.9],
  angry: [-0.55, -0.35, -1, 0.04, 0.28],
  sad: [-0.75, 0.08, 0.9, 0, 0.4],
  pain: [-0.8, -0.25, 0.8, 0.4, 0.85],
  squint: [-0.1, -0.3, -0.25, 0, 0.55],
  sly: [0.45, -0.1, -0.35, 0, 0.3],
  curious: [0.05, 0.45, 0.22, 0.1, -0.18],
};
function setFace(p, name, secs = 4, k = 1) {
  if (!p) return;
  p.fcT = FACES[name] || FACES.neutral;
  p.fcK = k;
  p.fcE = GU.uTime.value + secs;
}
/* what somebody is doing or feeling (14f, 14g, 19j) shows in his face */
const FACEACT = { call: 'worried', help: 'worried', leave: 'worried', back: 'worried', scold: 'angry', watch: 'curious', shed: 'squint' },
  FACEGES = { clap: 'friendly', wag: 'angry', stop: 'angry', no: 'angry', bang: 'angry', ears: 'afraid', duck: 'afraid', face: 'tired' };
function mindFace(c) {
  const m = c.mind;
  if (!m) return null;
  if (typeof TALK !== 'undefined' && TALK.on && TALK.p === c) {
    if (m.fear > 0.55) return FACES.afraid;
    if (m.mood < -0.3) return FACES.angry;
    if (m.mood > 0.12) return FACES.friendly;
  }
  const q = (c.mg && FACEGES[c.mg.k]) || (m.act && FACEACT[m.act.k]);
  return q ? FACES[q] : null;
}
/* what a face does when nobody has asked for anything: each has a resting look of its own, heavier late at night */
function restFace(c) {
  const s = c.st;
  if (s === 'hit' || s === 'down') return FACES.pain;
  if (s === 'cower' || c.mode === 'flee') return FACES.afraid;
  if (s === 'pose' || s === 'wave') return FACES.friendly;
  if (c.cl && (c.cl.n === 'laugh' || c.cl.n === 'chuckle')) return FACES.laugh;
  if (c.foe && c.mad) return FACES.angry;
  const f = mindFace(c);
  if (f) return f;
  let b = c.fcB;
  if (!b) {
    const h = hash(c.id * 13),
      g = hash(c.id * 29);
    b = c.fcB = [(h - 0.38) * 0.5, (g - 0.5) * 0.3, (hash(c.id * 7) - 0.5) * 0.35, 0, hash(c.id * 3) * 0.22];
  }
  return b;
}
function packFace(c) {
  const now = GU.uTime.value,
    T = c.fcT && now < c.fcE ? c.fcT : ((c.fcT = null), restFace(c)),
    k = c.fcT ? c.fcK : 1,
    V = c.fcV || (c.fcV = [0, 0, 0, 0, 0]),
    f = 1 - Math.exp(-FDT * 7),
    wet = WX_() && !(c.o.umb && !c.noUmb) ? 0.4 : 0,
    late = c.mode === 'walk' && !c.fcT && lateNow() ? 0.25 : 0;
  let v = 0;
  for (let i = 4; i >= 0; i--) {
    let t = T[i] * k;
    if (i === 4) t = Math.max(t, wet) + late;
    V[i] += (t - V[i]) * f;
    const n = Math.round(clamp(V[i], -1, 1) * 7);
    v = v * 16 + (n < 0 ? n + 16 : n);
  }
  return v;
}
const WX_ = () => typeof WX !== 'undefined' && WX.rain > 0.35;
/* ---------- one person into this frame's lists ---------- */
const HL0 = [7, 11, 17, 28],
  HL1 = [18, 27, 42, 66],
  HL2 = [36, 52, 78, 120],
  HCP = [6, 8, 11, 16],
  CPN = [6, 10, 15, 26] /* at most so many posed on the processor */,
  ONCPU = new Set(['guard', 'batidle', 'punchR', 'punchL', 'kick', 'swing', 'hit', 'jump', 'swim', 'drive', 'ride', 'cower', 'down']);
const LETGO = new Set(['down', 'cower', 'hit']);
function whoRow(x, y, z, s, qx, qy, qz, qw, a, b, k, mode, o) {
  /* mode: bit 0 baked pose, bit 1 woman, above that the face */ const n = HUM.n++,
    W = HUM.wa,
    i = n * 24,
    sh = o ? o.shirt : WHITE,
    p = o ? o.pant || sh : WHITE,
    sn = o ? o.skin || TONE[0] : WHITE;
  W[i] = x;
  W[i + 1] = y;
  W[i + 2] = z;
  W[i + 3] = s;
  W[i + 4] = qx;
  W[i + 5] = qy;
  W[i + 6] = qz;
  W[i + 7] = qw;
  W[i + 8] = a;
  W[i + 9] = b;
  W[i + 10] = k;
  W[i + 11] = mode;
  W[i + 12] = sh[0];
  W[i + 13] = sh[1];
  W[i + 14] = sh[2];
  W[i + 15] = (o && o.fat) || 0;
  W[i + 16] = p[0];
  W[i + 17] = p[1];
  W[i + 18] = p[2];
  W[i + 19] = (o && o.age) || 0;
  W[i + 20] = sn[0];
  W[i + 21] = sn[1];
  W[i + 22] = sn[2];
  W[i + 23] = o && o.face !== undefined ? o.face : 8355711;
  return n + HUM.rb;
}
function drawPerson(c, lod) {
  if (!HUM.ready || HUM.n >= HUM.top) return;
  const o = c.o,
    T = HUM.by[o.ty] || HUM.types[1],
    hero = T.hero,
    cam = camera.position,
    dx = c.x - cam.x,
    dz = c.z - cam.z,
    d = Math.sqrt(dx * dx + dz * dz + (c.y + 1 - cam.y) ** 2),
    q = Q.level,
    sk = HUM.sk[T.s],
    female = T.s === 'f' ? 2 : 0;
  /* out of the picture but close: still there for its shadow, in a cheap form */ const seen =
    hero || c.rootQ || Math.abs(dx * camF.z - dz * camF.x) < (dx * camF.x + dz * camF.z) * HUM.fx + 2.4;
  let lv = hero ? 0 : d < HL0[q] ? 0 : d < HL1[q] ? 1 : d < HL2[q] ? 2 : 3;
  if (!seen) {
    if (d > 24) return;
    if (lv < 2) lv = 2;
  }
  const must = hero || c.rd || c.weapon || c.rootQ || ONCPU.has(c.st),
    hn = must && c.st !== 'walk' && c.st !== 'idle' ? '' : holdOf(c),
    h = HOLD[hn];
  const face = lv === 0 && seen && d < 15 ? packFace(c) * 4 : 0;
  let row,
    mode,
    mv = null,
    wx = c.x,
    wz = c.z;
  if (c.mv && c.mv.gen !== HUM.gen) {
    c.mv = null;
    c.bl = 1;
    c.fr = 0;
  }
  if (!must && !(seen && d < HUM.cr && HUM.rows < CPUMAX - 24 && ++HUM.cn)) {
    mv = c.mv && c.mv.cl === c.cl && c.mvh === hn ? c.mv : getMove(sk, c.cl, hn, o.step);
    if (mv) {
      c.mv = mv;
      c.mvh = hn;
    } else
      mv =
        getMove(sk, c.cl, '', 0) ||
        c.mv ||
        getMove(sk, CLP(Math.abs(c.sp) > 0.12 ? (sk.k === 'f' ? 'fwalk1' : 'walk1') : sk.k === 'f' ? 'fidle1' : 'idle1'), '', 0);
  }
  if (!mv) {
    if (HUM.rows >= CPUMAX) return;
    lendPose(c);
    SK = sk;
    NBn = lv === 0 ? NB : 22;
    POSEFINE = hero || d < 6 || !!c.cine;
    setRoot(c);
    ADJ.fill(null);
    if (c.st === 'down' && c.rd) {
      NBn = NB;
      ragFk(c);
      if (lv) NBn = 22;
    } else {
      c.dip = 0;
      poseQ(c, sk, h);
      procPre(c);
      if (h.pre) h.pre(c);
      fk(c);
      procPost(c);
      if (h.p) h.p(c);
      /* nothing beyond what an arm can do, whatever has moved it (13cf); then no jumps */ if (ARM.on) ARM.tidy(c, Math.min(FDT, 0.05));
      if (POSEFINE) carryTop(c, doing(c, hn));
      if (c.blk > 0.02 && lv === 0) {
        const y = c.blk * 0.0125 * RS,
          u = [0, 0, 0];
        qv(u, 0, RQ, 0, 0, -y, y * 0.25);
        for (const b of [23, 24]) {
          WP[b * 3] += u[0];
          WP[b * 3 + 1] += u[1];
          WP[b * 3 + 2] += u[2];
        }
      }
    }
    sockets(c.yaw + (c.dyaw || 0), h.fr >= 1 || c.weapon, umbL(h, c.cl));
    const r = HUM.rows++,
      B = HUM.ba,
      base = r * NJ * 12;
    rowOut(B, base, NBn);
    if (NBn < NB)
      for (let i = 27; i < 60; i++) {
        const p = i < 30 ? 5 : i < 45 ? 9 : 13;
        B.copyWithin(base + i * 12, base + p * 12, base + p * 12 + 12);
      }
    if (NJ > 60) looseRows(c, B, base);
    /* 13cc */ wx = WP[0];
    wz = WP[2];
    row = whoRow(c.x, c.y, c.z, 1, 0, 0, 0, 1, r, r, 0, female + face, o);
    carry(c, d);
  } else {
    const x = clipU(c) * (mv.n - 1),
      i = Math.min(mv.n - 2, Math.floor(x));
    let k = x - i,
      a = mv.row + i,
      b = a + 1;
    const near = k > 0.5 ? b : a;
    if (c.bl < 1 && c.fr) {
      a = c.fr;
      b = near;
      k = smooth(0, 1, c.bl);
    }
    c.lr = near;
    const y = (c.yaw + (c.dyaw || 0)) / 2,
      T4 = _tq4;
    T4[0] = 0;
    T4[1] = Math.sin(y);
    T4[2] = 0;
    T4[3] = Math.cos(y);
    const tl = c.tl || (c.cl.v && hasManner(c) ? farTilt(c) : null);
    if (tl) tilted(T4, tl);
    row = whoRow(c.x, c.y, c.z, o.size || 1, T4[0], T4[1], T4[2], T4[3], a, b, k, female + 1 + face, o);
  }
  const W = c.wear && c.wo === o ? c.wear : dress(c, T),
    off = LETGO.has(c.st);
  /* who runs has already dropped what he could not hold (15p) */ for (let i = 0; i < W.length; i++) {
    const w = W[i];
    if ((w.far && d > w.far) || (off && w.loose) || (w.when && w.when !== hn && w.when + 'S' !== hn) || (w.wp && c.weapon)) continue;
    emitPart(w.P, lv, row + w.fab, w.a, w.b);
  }
  const bl = VR.blob;
  if (d < 45 && bl.n < bl.max && !c.rootQ) {
    _wm.makeScale(0.8, 1, 0.8).setPosition(wx, (c.gy !== undefined ? c.gy : c.y) + 0.02, wz);
    bl.m.instanceMatrix.array.set(_wm.elements, bl.n++ * 16);
  }
}
/* a loose thing standing in the world: the ground joint of the resting pose is the identity */
function thingAt(P, x, y, z, qx, qy, qz, qw, s = 1, a = 16777215, b = 16777215) {
  if (!P || HUM.n >= HUM.top) return;
  const cam = camera.position,
    d = hyp(x - cam.x, y - cam.y, z - cam.z),
    q = Q.level;
  if (P.small && d > P.small) return;
  emitPart(P, d < HL0[q] ? 0 : d < HL1[q] ? 1 : 2, whoRow(x, y, z, s, qx, qy, qz, qw, 0, 0, 0, 1, null), a, b);
}
const alongY = (dx, dy, dz) => {
  const l = Math.hypot(dx, dy, dz) || 1;
  dx /= l;
  dy /= l;
  dz /= l;
  const w = 1 + dy;
  if (w < 1e-4) return [1, 0, 0, 0];
  const n = Math.hypot(dz, dx, w);
  return [dz / n, 0, -dx / n, w / n];
};
/* bat and stick turn with the blow */
function weaponAt(c) {
  if (c.st === 'down' || c.st === 'cower') return;
  const w = c.weapon === 'bat' ? 'bat' : 'lathi',
    S = SOCK,
    fx = Math.sin(c.yaw),
    fz = Math.cos(c.yaw);
  let x = WP[39] - WP[36],
    y = WP[40] - WP[37],
    z = WP[41] - WP[38];
  const l = Math.hypot(x, y, z) || 1;
  x /= l;
  y /= l;
  z /= l;
  const f = c.st === 'swing' || c.st === 'punchR',
    q = f
      ? alongY(x + fx * 0.3, y + 0.25, z + fz * 0.3)
      : w === 'bat'
        ? alongY(fx * 0.55 + x * 0.2, c.st === 'batidle' || c.st === 'guard' ? 0.9 : -0.75, fz * 0.55 + z * 0.2)
        : alongY(fx * 0.25, -1, fz * 0.25);
  propAt(w, S[0], S[1] - 0.02, S[2], q);
}
/* two names other files wrap (19c_pickup): propAt puts a loose thing into the world, q = quaternion, a and b = colours; carry runs for everyone posed on the processor while the solved skeleton is still in WP */
function propAt(k, x, y, z, q, a, b, s = 1) {
  thingAt(HUM.parts[k], x, y, z, q[0], q[1], q[2], q[3], s, a ? packC(a) : 16777215, b ? packC(b) : a ? packC(a) : 16777215);
}
function carry(c, d) {
  if (c.weapon || c.lathi) weaponAt(c);
}
/* ---------- drivers and riders, sitting in the vehicle's own frame ---------- */
/* seat, wheel and pedal positions come from the vehicle model itself: [x, hip y, z, wheel x, wheel y, wheel z, grip radius, foot x, foot y, foot z] measured from the seated root */
const SEATS = {},
  PELV = 0.58;
function seatOf(v) {
  let s = SEATS[v.type];
  if (s) return s;
  const d = v.S.drv,
    w = v.S.whl,
    bike = v.S.pose === 'bike',
    hy = d[1] + (bike ? 0.06 : 0.05),
    ry = hy - PELV,
    au = v.type === 'auto';
  s = SEATS[v.type] = [
    0,
    hy,
    0,
    w[0] - d[0],
    w[1] - ry + (bike || au ? 0.045 : 0.02),
    w[2] - d[2] - (bike || au ? 0.075 : 0.05),
    w[3],
    bike ? 0.165 : au ? 0.13 : 0.11,
    (w[4] ?? 0.3) + (bike ? 0.085 : 0.1) - ry,
    bike ? 0.3 : au ? 0.52 : Math.min(0.8, w[2] - d[2] + 0.28),
  ];
  return s;
}
let FDT = 1 / 60;
const _dq = new THREE.Quaternion(),
  _dp = new V3();
function drawDriver(v, q) {
  let c = v.hd;
  const me = v === PL.on;
  if (!c) {
    const bk = v.type === 'bike',
      dl = bk && v.id % 4 === 0;
    c = v.hd = newPerson(RNG(v.id * 7919 + 3), v.type === 'police' ? 'police' : dl ? 'rider' : 'cabbie', 0, 0, 0, 0);
    c.o.umb = c.o.bag = c.o.prop = c.o.hold = c.o.hs = null;
    c.o.phone = 0;
    if (!dl) {
      c.o.g = bk && v.id % 5 < 3 ? [['helmetB', TEE[v.id % TEE.length]]] : null;
      c.o.shirt = v.driver;
    }
    c.st = v.S.pose === 'bike' ? 'ride' : 'drive';
    c.rootQ = new THREE.Quaternion();
  }
  if (me && c.o !== HERO) {
    c.mine = c.o;
    c.o = HERO;
  } else if (!me && c.mine) {
    c.o = c.mine;
    c.mine = null;
  }
  const S = seatOf(v),
    k = c.o.size || 1;
  c.rootQ.copy(q);
  _dp.set(v.S.drv[0] + S[0], S[1] - 0.58 * k, v.S.drv[2] + S[2]).applyMatrix4(_vm);
  c.x = _dp.x;
  c.y = _dp.y;
  c.z = _dp.z;
  c.yaw = v.yaw;
  c.lean = v.S.pose === 'bike' ? 0.22 : -0.06;
  const W = (c.wheel = c.wheel || {});
  W.x = S[3];
  W.y = S[4];
  W.z = S[5];
  W.r = S[6];
  W.a = (v.steer || 0) * (v.S.pose === 'bike' ? 0.4 : -2.6);
  W.fx = S[7];
  W.fy = S[8];
  W.fz = S[9];
  W.rf = 0;
  animate(c, FDT);
  drawPerson(c, 0);
}
