/* ============================================================
   13ca  HOW A MAN GETS ABOUT: walk, jog, run and sprint are one movement at any speed; he sets off with a push from the back foot, stops with two braking steps,
         turns back over a planted foot, and his feet, hips, chest and head do not turn all at once.
         GAIT = the clips and numbers (build/pack/motion.txt, made by people/mo_pack.py; Microsoft Rocketbox, MIT).  c.gait = one person's state (newGait), drawn by gaitPose
         OWNF = what your own feet are doing: k = stand | go | loco | brake | halt | pivot.  Without the package everything runs as before
   ============================================================ */
const GAIT = { ready: false, tick: 0, raw: null, N: {}, style: { roll: 1, twist: 1 } },
  OWNF = {
    k: 'stand',
    n: -9,
    f: 0,
    fr: 30,
    cl: null,
    m: 0,
    t: 0,
    y0: 0,
    dy: 0,
    f0: 0,
    fe: 0,
    vs: 1,
    a: 0,
    ph: null,
    walk: false,
    dx: 0,
    dz: 1,
  };
HOOK.load.push(async () => {
  try {
    if (typeof asset === 'function' && asset.has('motion')) {
      const b = await assetBytes('motion');
      GAIT.raw = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
  } catch (e) {
    console.warn('motion package', e);
  }
});
HOOK.sim.push(() => {
  GAIT.tick++;
});
{
  const pb = prebake;
  prebake = function () {
    if (GAIT.raw)
      try {
        takeMotion(GAIT.raw);
        GAIT.raw = null;
        /* worked out now, or the first stop would cost a picture */ for (const C of GAIT.N.m) landZ(C, 0);
        for (const k of STANDS.base) {
          quietOf(CLP(k));
          crossOf(CLP(k));
        }
      } catch (e) {
        console.warn('motion package', e);
      }
    pb();
  };
}
function takeMotion(buf) {
  const n = new DataView(buf).getUint32(0, true),
    H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))),
    o = 4 + n,
    sum = (at, f, c) => {
      const d = new Int16Array(buf, o + at, f * c),
        r = new Int16Array(f * c);
      for (let e = 0; e < c; e++) {
        let v = 0;
        for (let i = 0; i < f; i++) {
          v = ((v + d[e * f + i]) << 16) >> 16;
          r[i * c + e] = v;
        }
      }
      return r;
    };
  for (const [k, c] of Object.entries(H)) {
    const a = sum(c.q, c.f, 88),
      q = new Float32Array(c.f * 88),
      p = sum(c.r, c.f, 3),
      g = new Int16Array(buf, o + c.g, 120),
      fg = new Float32Array(120);
    for (let i = 0; i < a.length; i += 4) for (let e = 0; e < 4; e++) q[i + ((e + 3) % 4)] = a[i + e] / 32767;
    for (let i = 0; i < 120; i += 4) for (let e = 0; e < 4; e++) fg[i + ((e + 3) % 4)] = g[i + e] / 32767;
    const C = (HUM.clip[k] = { n: k, f: c.f, d: c.d, v: c.v, l: c.l, q, r: Float32Array.from(p, v => v / 10000), g: fg });
    if (c.ev) C.ev = c.ev;
    if (c.t !== undefined) {
      C.t = Float32Array.from(new Int16Array(buf, o + c.t, c.f), v => v / 10000);
      C.c = new Uint8Array(buf, o + c.c, c.f).slice();
    }
  }
  for (const k of ['runGo', 'walkGo', 'runEnd', 'walkEnd']) HUM.clip[k + 'M'] = mirrorClip(HUM.clip[k], HUM.sk.m);
  const L = (...a) =>
    a.map(k => {
      const C = HUM.clip[k],
        e = C.ev,
        h = (e[2] - e[0] + 1) % 1;
      C.len = C.v * C.d;
      C.half = h;
      C.stL = Math.min((0.5 * ((e[1] - e[0] + 1) % 1)) / h, 0.49 + (0.5 * Math.max(0, ((e[1] - e[0] + 1) % 1) - h)) / (1 - h));
      C.stR = Math.min((0.5 * ((e[3] - e[2] + 1) % 1)) / (1 - h), 0.49 + (0.5 * Math.max(0, ((e[3] - e[2] + 1) % 1) - 1 + h)) / h);
      meanPose(C);
      return C;
    });
  GAIT.N.m = L('walk2', 'wfast', 'rslow', 'run', 'sprint');
  for (const k in H) if (HUM.clip[k].v) meanPose(HUM.clip[k]);
  GAIT.ready = true;
}
/* left and right changed over. Every joint's turning out of the resting pose is reflected and given to its opposite number */
const OPPJ = [0, 1, 2, 3, 4, 5, 10, 11, 12, 13, 6, 7, 8, 9, 18, 19, 20, 21, 14, 15, 16, 17];
function mirrorClip(C, sk) {
  const R = [];
  for (let i = 0; i < 22; i++) {
    const m = sk.rest.subarray(i * 12, i * 12 + 12),
      o = [0, 0, 0, 1];
    qFromM(o, 0, [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
    R.push(o);
  }
  const q = new Float32Array(C.q.length),
    W = new Float64Array(88),
    M = new Float64Array(88),
    t = [0, 0, 0, 1],
    inv = a => [-a[0], -a[1], -a[2], a[3]];
  for (let f = 0; f < C.f; f++) {
    const b = f * 88;
    for (let i = 0; i < 22; i++) {
      const p = sk.par[i];
      if (p < 0) for (let e = 0; e < 4; e++) W[e] = C.q[b + e];
      else qm(W, i * 4, W, p * 4, C.q, b + i * 4);
      qm(t, 0, W, i * 4, inv(R[i]), 0);
      t[1] = -t[1];
      t[2] = -t[2];
      qm(M, OPPJ[i] * 4, t, 0, R[OPPJ[i]], 0);
    }
    for (let i = 0; i < 22; i++) {
      const p = sk.par[i];
      if (p < 0) for (let e = 0; e < 4; e++) q[b + e] = M[e];
      else qm(q, b + i * 4, inv([M[p * 4], M[p * 4 + 1], M[p * 4 + 2], M[p * 4 + 3]]), 0, M, i * 4);
      if (f) {
        let s = 0;
        for (let e = 0; e < 4; e++) s += q[b + i * 4 + e] * q[b - 88 + i * 4 + e];
        if (s < 0) for (let e = 0; e < 4; e++) q[b + i * 4 + e] *= -1;
      }
    }
  }
  const r = C.r.slice();
  for (let i = 0; i < r.length; i += 3) r[i] = -r[i];
  const g = new Float32Array(120);
  for (let i = 0; i < 30; i++) for (let e = 0; e < 4; e++) g[((i + 15) % 30) * 4 + e] = C.g[i * 4 + e] * (e < 2 ? -1 : 1);
  return Object.assign({}, C, { n: C.n + 'M', q, r, g, c: C.c && C.c.map(v => ((v & 1) << 1) | (v >> 1)), mv: null });
}
function meanPose(C) {
  const m = (C.mq = new Float32Array(88));
  for (let j = 0; j < 22; j++) {
    for (let f = 0; f < C.f - 1; f++) {
      let s = 0;
      for (let e = 0; e < 4; e++) s += C.q[f * 88 + j * 4 + e] * C.q[j * 4 + e];
      for (let e = 0; e < 4; e++) m[j * 4 + e] += C.q[f * 88 + j * 4 + e] * (s < 0 ? -1 : 1);
    }
    let l = 0;
    for (let e = 0; e < 4; e++) l += m[j * 4 + e] ** 2;
    l = Math.sqrt(l);
    for (let e = 0; e < 4; e++) m[j * 4 + e] /= l;
  }
}
/* ---------- one person's state ---------- */
const newGait = () => ({
  src: 0,
  id: null,
  base: null,
  cl: null,
  f: 0,
  fr: 30,
  ph: 0,
  pr: 0,
  s: 0,
  x: 0,
  z: 0,
  n: -9,
  on: [1, 1],
  left: [0, 0],
  stf: 1,
  amp: 1,
  g: new Float32Array(120),
  i: 0,
  w: 0,
  ft: [{ d: 0 }, { d: 0 }],
  tw: 0,
  tv: 0,
  rl: 0,
  br: 0,
  hy: 0,
  hp: 0,
  bx: 0,
  pc: { n: 'gait', f: 2, d: 1, v: 1, l: 1, q: null, r: null, g: null, con: [new Uint8Array(32), new Uint8Array(32)], way: null, mv: null },
});
/* which two clips make this speed, and how much of the second. Length and time of a step both lie between theirs, so the mixture covers exactly s metres a second */
function gaitMix(G, s) {
  const N = GAIT.N.m,
    n = N.length;
  let i = 0;
  while (i < n - 2 && s > N[i + 1].v) i++;
  const A = N[i],
    B = N[i + 1];
  let w = 0;
  if (s > A.v) w = clamp((s * A.d - A.len) / (B.len - A.len - s * (B.d - A.d)), 0, 1);
  G.i = i;
  G.w = w;
  const L = lerp(A.len, B.len, w);
  G.stf = s < N[0].v ? Math.sqrt(Math.max(s, 0.15) / N[0].v) : s > N[n - 1].v ? 1 + (s / N[n - 1].v - 1) * 0.6 : 1;
  G.len = L * G.stf;
  G.st0 = lerp(A.stL, B.stL, w);
  G.st1 = lerp(A.stR, B.stR, w);
}
/* phase 0 = left foot down, .5 = right foot down, in every clip */
const phU = (C, p) => (p < 0.5 ? C.ev[0] + p * 2 * C.half : C.ev[2] + (p - 0.5) * 2 * (1 - C.half)),
  MOT = new Float32Array(NB * 4),
  MOTR = [0, 0.9, 0],
  frac1 = v => v - Math.floor(v);
function walkAt(G, p, q, r) {
  const N = GAIT.N.m,
    A = N[G.i],
    B = N[G.i + 1],
    w = G.w;
  p = frac1(p);
  sampleC(A, phU(A, p), q, r, 0, 22);
  if (w > 0.001) {
    sampleC(B, phU(B, p), MOT, MOTR, 0, 22);
    for (let j = 0; j < 22; j++) qnl(q, j * 4, q, j * 4, MOT, j * 4, w);
    for (let e = 0; e < 3; e++) r[e] = lerp(r[e], MOTR[e], w);
  }
  /* small steps: arms and back swing less too */ if (G.amp < 0.995)
    for (let j = 1; j < 14; j++) qnl(q, j * 4, A.mq, j * 4, q, j * 4, G.amp);
  /* the weight goes over the foot that carries it */ const sw =
    lerp(0.02, 0.007, sat((G.s - 1.2) / 2.2)) * (G.s < 1 ? 0.5 + 0.5 * G.s : 1);
  r[0] += sw * Math.cos((p - lerp(0.27, 0.16, sat((G.s - 1.4) / 1.4))) * TAU);
  r[2] *= G.stf;
}
/* how far ahead of the hips a foot comes down in this clip (metres; the ball of the foot): feet (13e) looks for the ground there, a step ahead */
const landZ = (C, k) => {
  const L =
    C.lz ||
    (C.lz = [0, 1].map(q => {
      const j = Math.round(frac1(C.ev[q * 2]) * 32) & 31;
      return wayOf(C, HUM.sk.m, 0).z[q][j];
    }));
  return L[k];
};
/* once a frame, after the game has said what he is doing: which source draws him, and how far it has come */
{
  const an = animate;
  animate = function (c, dt) {
    const G = c.gait || (c === PL.person && GAIT.ready ? (c.gait = newGait()) : null);
    if (!G) return an(c, dt);
    if (c.cl === G.pc) c.cl = G.base;
    an(c, dt);
    if (HUM.ready && GAIT.ready) gaitTick(c, G, dt);
  };
}
const GAITST = new Set(['walk', 'idle', 'tired', 'batidle', 'drink']);
function gaitTick(c, G, dt) {
  const base = c.cl;
  G.base = base;
  if (!base || dt <= 0) {
    G.src = 0;
    return;
  }
  const w0 = Math.abs(c.sp),
    fresh = G.n >= FN - 2;
  let v = fresh ? hyp(c.x - G.x, c.z - G.z) / dt : w0;
  if (c.aboard || v > w0 * 1.7 + 1.2) v = w0;
  /* carried along by a train, or put somewhere else */ G.x = c.x;
  G.z = c.z;
  G.n = FN;
  G.s = fresh ? damp(G.s, v, 18, dt) : v;
  const H = c === PL.person && OWNF.n >= GAIT.tick - 1 && !c.rootQ && GAITST.has(c.st) ? OWNF : null;
  let src = 0,
    id = base;
  if (c.rootQ || c.inV || c.st === 'down') {
    G.src = 0;
    G.id = null;
    return;
  }
  if (H && H.cl && (H.k === 'go' || H.k === 'halt' || H.k === 'pivot')) {
    src = 1;
    id = H.cl;
    G.cl = H.cl;
    G.f = H.f;
    G.fr = H.fr;
    const b = H.cl.c[clamp(Math.round(H.f), 0, H.cl.f - 1)];
    G.on[0] = b & 1;
    G.on[1] = b >> 1;
    for (const k of [0, 1]) {
      let i = Math.round(H.f);
      while (i < H.cl.f - 1 && !((H.cl.c[i] >> k) & 1)) i++;
      G.left[k] = (i - H.f) / H.fr;
    }
    G.amp = 1;
    G.stf =
      H.k === 'halt'
        ? lerp(clamp(H.vs * (H.walk ? 1 : lerp(1, 0.62, sat((H.f - 15) / 9))), 0.45, 1), 1, smooth(H.walk ? 24 : 18, H.walk ? 36 : 28, H.f))
        : 1;
    const g = H.cl.g;
    for (let i = 0; i < 120; i++) G.g[i] = g[i];
    G.pr = 1.3;
  } else if (base.v && !(H && H.k === 'stand' && G.s < 0.7 && !c.weapon)) {
    /* walking, in step with the ground that is really covered */ src = 2;
    id = G;
    if (G.src !== 2 || !fresh) {
      if (H && H.ph !== null) G.ph = H.ph;
      else if (G.src !== 1) {
        const l = c.body && c.body.last,
          L = l && l[PN.l + 2] < l[PN.r + 2];
        G.ph = L ? 0.6 : 0.1;
      }
    }
    if (H) H.ph = null;
    const s = Math.max(G.s, 0.12),
      back = c.sp < 0 ? -1 : 1;
    gaitMix(G, s / (c.o.size || 1));
    if (H && H.up > 0.02) {
      const f = 1 - 0.27 * H.up;
      G.stf *= f;
      G.len *= f;
    }
    G.amp = s < 1.35 ? 0.45 + 0.55 * sat(s / 1.35) : 1;
    G.pr = s / (G.len * (c.o.size || 1));
    G.ph = frac1(G.ph + back * G.pr * dt);
    const p = G.ph,
      q = frac1(p - 0.5);
    G.on[0] = p < G.st0 ? 1 : 0;
    G.on[1] = q < G.st1 ? 1 : 0;
    G.left[0] = (1 - p) / G.pr;
    G.left[1] = (1 - q) / G.pr;
    const A = GAIT.N.m[G.i].g,
      B = GAIT.N.m[G.i + 1].g;
    for (let i = 0; i < 120; i += 4) qnl(G.g, i, A, i, B, i, G.w);
  }
  if (!src && typeof standsPlain === 'function' && (base.v ? !!HUM.clip.st6 : standsPlain(c, base))) {
    /* the last hand's breadth of the way counts as standing */ id = standTick(c, G, dt);
    src = 3;
    G.pr = 0;
  }
  if (G.id !== id) {
    c.cut = 1;
    G.id = id;
  } else if (src) c.cut = 0;
  G.src = src;
  if (!src) return;
  if (src === 3) {
    for (let i = 0; i < 120; i++) G.g[i] = G.cl.g[i];
    return;
  }
  /* the feet of 13e ask the clip when each foot carries weight: here it says how things stand at this moment */ const P = G.pc;
  P.v = Math.max(0.3, G.s);
  for (const k of [0, 1]) P.con[k].fill(G.on[k]);
  if (typeof wayOf === 'function') {
    const W =
        P.way ||
        (P.way = (() => {
          const f = () => [new Float32Array(32), new Float32Array(32)],
            w = { on: P.con, to: f(), bk: f(), off: [16, 16], x: f(), z: f(), lift: new Float32Array(32), v: 1 };
          return new Proxy({}, { get: () => w });
        })()),
      w = W.m;
    for (const k of [0, 1]) {
      const t = G.on[k] ? 0 : G.left[k] * G.pr * 32;
      w.to[k].fill(t);
      w.bk[k].fill(8);
      w.off[k] = src === 1 ? 12 : 32 * (1 - (k ? G.st1 : G.st0));
      w.x[k].fill(k ? -0.07 : 0.07);
      w.z[k].fill(src === 2 ? lerp(landZ(GAIT.N.m[G.i], k), landZ(GAIT.N.m[G.i + 1], k), G.w) * G.stf : G.s * 0.16);
    }
    w.v = P.v;
    if (c.body) {
      c.body.stf = 1;
      c.body.rate = G.pr;
    }
  }
  c.cl = P;
  c.ph = frac1(G.ph);
}
/* the pose of this moment into MOQ and MOR (13c); when the source has just changed also the one a step earlier. Gives back how long what is left of the old movement takes to halve */
function gaitPose(c, G, dt) {
  if (NBn === NB) restHands(c, G, dt);
  if (G.src === 1) {
    const C = G.cl,
      F = C.f - 1;
    sampleC(C, G.f / F, MOQ, MOR, 0, 22);
    if (c.cut) sampleC(C, (G.f - dt * G.fr) / F, MOB, MORB, 0, 22);
    return OWNF.k === 'go' ? 0.075 : 0.07;
  }
  if (G.src === 3) {
    const S = G.sd,
      C = G.cl;
    sampleC(C, S.t / C.d, MOQ, MOR, 0, 22);
    if (c.cut) {
      sampleC(C, (S.t - dt * S.r) / C.d, MOB, MORB, 0, 22);
      MORB[0] += S.sx;
      MORB[2] += S.sz;
    }
    MOR[0] += S.sx;
    MOR[2] += S.sz;
    return 0.17;
  }
  walkAt(G, G.ph, MOQ, MOR);
  if (c.cut) walkAt(G, G.ph - (c.sp < 0 ? -1 : 1) * G.pr * dt, MOB, MORB);
  return 0.1;
}
/* ============================================================
   YOUR OWN FEET: speed and direction, step by step of the simulation. Called by footMove (15e) whenever he simply walks, runs or stands; returns the push forward in m/s2
   ============================================================ */
const goV = (C, f) => {
  const V =
      C.sv ||
      (C.sv = Float32Array.from({ length: C.f }, (_, i) => {
        let s = 0,
          n = 0;
        for (let k = -2; k <= 2; k++) {
          const j = i + k;
          if (j < 0 || j > C.f - 2) continue;
          s += (C.t[j + 1] - C.t[j]) * 30;
          n++;
        }
        return s / (n || 1);
      })),
    x = clamp(f, 0, C.f - 1),
    i = Math.min(C.f - 2, Math.floor(x));
  return lerp(V[i], V[i + 1], x - i);
};
/* where in the stopping clip a step of the run is: q = how far (in parts of the cycle) from the coming down of the foot he will stop on, -.38 before to .15 after. Its first pictures hold the step before, so he can begin to stop at any moment */
const endF = (q, walk) =>
  walk ? (q < 0 ? 11.5 + q * 23 : 11.5 + q * 26) : q < -0.26 ? (q + 0.38) * 25 : q < 0 ? 3 + (q + 0.26) * 19.2 : 8 + q * 41;
function setOff(want, err) {
  /* the first step: the free foot goes first, on the side he turns to; else the one that stands further back */
  const S = OWNF,
    b = PL.person.body,
    l = b && b.last,
    e = Math.abs(err);
  S.k = 'go';
  S.walk = want < 2.2;
  S.m = e > 0.45 ? (err > 0 ? 1 : 0) : l && Math.abs(l[PN.l + 2] - l[PN.r + 2]) > 0.03 ? (l[PN.l + 2] < l[PN.r + 2] ? 1 : 0) : S.m ? 0 : 1;
  const n = S.walk ? 'walkGo' : 'runGo';
  S.cl = CLP(S.m ? n + 'M' : n);
  S.f = S.f0 = S.walk ? 5 : e > 1.2 ? 1.5 : 3;
  S.fe = S.walk ? 25 : 16.6;
  S.fc = S.walk ? 21.5 : 13;
  S.fr = S.walk ? 52 : (want > 4.5 ? 60 : 53) * (1 - 0.22 * sat((e - 0.6) / 2.4));
  S.vs = S.walk ? clamp(want / 2.2, 0.5, 1.1) : clamp(want / 3.1, 0.8, 1.12);
  S.y0 = PL.yaw;
  S.dy = err;
  S.t = 0;
}
function gaitStep(dt, w, want, has, ty, foe) {
  const S = OWNF,
    G = PL.person.gait;
  let sp = hyp(PL.vx, PL.vz),
    err = wrapA(ty - PL.yaw);
  const s0 = sp;
  PL.piv = null;
  if (S.n < GAIT.tick - 1 || !G) {
    S.k = sp > 0.6 ? 'loco' : 'stand';
    S.t = 0;
    S.ph = null;
    S.a = 0;
    PL.yr = PL.yr || 0;
  }
  S.n = GAIT.tick;
  S.t += dt;
  if (!G) return 0;
  /* on stairs he takes shorter steps and less speed. A kerb does not count */ if (GAIT.tick % 3 === 0) {
    const x = Math.sin(PL.yaw) * 0.45,
      z = Math.cos(PL.yaw) * 0.45,
      up =
        sp > 0.5 && !PL.air
          ? sat((Math.abs(floorAt(PL.x + x, PL.z + z, PL.y, 0.7) - floorAt(PL.x - x, PL.z - z, PL.y, 0.7)) / 0.9 - 0.22) / 0.2)
          : 0;
    S.up = up + ((S.up || 0) - up) * 0.6;
  }
  want *= 1 - 0.24 * (S.up || 0);
  const dir = (y, v) => {
      PL.vx = Math.sin(y) * v;
      PL.vz = Math.cos(y) * v;
    },
    turnTo = y => {
      const d = wrapA(y - PL.yaw);
      PL.yr = d / dt;
      PL.yaw = wrapA(y);
    };
  if (S.k === 'stand') {
    const f = Math.exp(-13 * dt);
    PL.vx *= f;
    PL.vz *= f;
    PL.yr = damp(PL.yr, 0, 20, dt);
    if (has && want > 0.25) setOff(want, err);
    else {
      if (foe && !has) PL.yaw = dampA(PL.yaw, Math.atan2(foe.x - PL.x, foe.z - PL.z), 9, dt);
      return 0;
    }
  }
  if (S.k === 'go') {
    const f1 = Math.min(S.fe, S.f + dt * S.fr),
      u0 = sat((S.f - S.f0) / (S.fc - S.f0));
    S.f = f1;
    const u = sat((S.f - S.f0) / (S.fc - S.f0));
    if (!has && u0 < 0.5) {
      /* thought better of it */ S.k = 'stand';
      S.cl = null;
      return 0;
    }
    if (has) {
      const d = wrapA(ty - S.y0 - S.dy);
      S.dy += clamp(d, -7 * dt, 7 * dt);
    }
    turnTo(S.y0 + S.dy * smooth(0, 1, u * 0.92 + 0.08));
    let v = ((goV(S.cl, Math.min(S.f, S.fc - 1)) * S.fr) / 30) * S.vs;
    if (S.f > S.fc - 1.5) v = s0 + clamp((want - s0) * 7, -9, 8) * dt;
    const a = Math.abs(S.dy) > 1.2 ? S.y0 + S.dy : PL.yaw;
    dir(a, v * (Math.abs(S.dy) > 1.6 ? smooth(0.15, 0.6, u) : 1));
    if (S.f >= S.fe) {
      S.k = has ? 'loco' : 'brake';
      S.ph = (S.m ? 0 : 0.5) + ((S.fe - S.fc) / S.fr) * (S.walk ? 0.85 : 1.27);
      S.cl = null;
      S.a = 4;
      S.t = 0;
    }
    return 0;
  }
  if (S.k === 'halt') {
    if (has && want > 0.5 && S.t > 0.05) {
      if (sp > 1.1 && Math.abs(err) < 1.9) {
        const L = S.f < (S.walk ? 24 : 17);
        S.k = 'loco';
        S.ph = (L ? 0.12 : 0.62) + (S.m ? 0.5 : 0);
        S.ph -= Math.floor(S.ph);
        S.cl = null;
        S.a = 2;
      } else if (S.f > (S.walk ? 30 : 22) || sp < 0.5) {
        setOff(want, err);
        return 0;
      }
    }
    if (S.k === 'halt') {
      const f1 = Math.min(S.cl.f - 1, S.f + dt * S.fr);
      /* the last of the way is shorter than in the clip */ const v =
        ((Math.max(0, goV(S.cl, S.f)) * S.fr) / 30) * S.vs * (S.walk ? 1 : lerp(1, 0.62, sat((S.f - 15) / 9)));
      S.f = f1;
      PL.yr = damp(PL.yr, 0, 12, dt);
      PL.yaw = wrapA(PL.yaw + PL.yr * dt);
      dir(S.y0, v);
      if (S.f >= (S.walk ? 40 : 30)) {
        S.k = 'stand';
        S.cl = null;
      }
      return ((v - s0) / dt) * 0.35;
    }
  }
  if (S.k === 'pivot') {
    /* turning back at speed: down on one foot, the body turns over it, and off again */
    if (S.p === 0) {
      sp = Math.max(1.5, sp - 13 * dt);
      dir(S.y1, sp);
      PL.yr = damp(PL.yr, 0, 14, dt);
      if ((G.on[S.lf] && G.src === 2) || S.t > 0.2) {
        S.p = 1;
        S.cl = CLP(S.lf ? 'runEndM' : 'runEnd');
        S.f = 8;
        S.fr = 48;
        S.y0 = PL.yaw;
      }
      return -13;
    }
    if (!has) {
      S.k = 'halt';
      S.y0 = S.y1;
      S.vs = 0.8;
      S.walk = false;
      S.m = S.lf;
      return 0;
    }
    if (S.p === 1) {
      S.f += dt * S.fr;
      sp = Math.max(0.25, sp - 17 * dt);
      dir(S.y1, sp);
      S.sg = S.sg || Math.sign(err) || 1;
      const k = sat((S.f - 8.5) / 5);
      turnTo(S.y0 + S.sg * 0.55 * k * k);
      if (S.f >= 13.5) {
        const d = wrapA(ty - PL.yaw),
          e = Math.sign(d) !== S.sg && Math.abs(d) > 2 ? d + S.sg * TAU : d;
        S.p = 2;
        S.m = S.lf ? 1 : 0;
        S.k = 'go';
        S.walk = false;
        S.cl = CLP(S.m ? 'runGoM' : 'runGo');
        S.f = S.f0 = 5.5;
        S.fe = 16.6;
        S.fc = 13;
        S.fr = 34;
        S.vs = clamp(want / 2.6, 0.9, 1.5);
        S.y0 = PL.yaw;
        S.dy = e;
      }
      return -10;
    }
  }
  /* on the move */
  if (!has) {
    /* he wants to stop: brake at once, and with the next foot that comes down the real stopping step begins */
    if (S.k !== 'brake') {
      S.k = 'brake';
      S.t = 0;
    }
    if (sp < 3.8 && G.src === 2 && sp > 0.35) {
      const q0 = G.ph > 0.62 ? G.ph - 1 : G.ph,
        q1 = frac1(G.ph - 0.5) > 0.62 ? frac1(G.ph - 0.5) - 1 : frac1(G.ph - 0.5),
        lf = q0 >= -0.38 && q0 <= 0.15 ? 0 : 1,
        q = clamp(lf ? q1 : q0, -0.38, 0.15);
      S.walk = sp < 1.9;
      S.m = lf;
      S.k = 'halt';
      S.t = 0;
      S.cl = CLP((S.walk ? 'walkEnd' : 'runEnd') + (lf ? 'M' : ''));
      S.f = Math.max(0, endF(q, S.walk));
      const v = Math.max(0.5, goV(S.cl, S.f));
      S.fr = 30 * clamp((sp / v) * 1.2, S.walk ? 1.25 : 1.5, S.walk ? 1.8 : 1.8);
      S.vs = clamp(sp / ((v * S.fr) / 30), 0.4, 1.3);
      S.y0 = sp > 0.3 ? Math.atan2(PL.vx, PL.vz) : PL.yaw;
      return -6;
    }
    if (sp < 0.35) {
      S.k = 'stand';
      return 0;
    }
    const a = sp > 3.6 ? 9.5 : 3.2;
    sp = Math.max(0, sp - a * dt);
    const l = s0 || 1;
    PL.vx *= sp / l;
    PL.vz *= sp / l;
    PL.yr = damp(PL.yr, 0, 10, dt);
    PL.yaw = wrapA(PL.yaw + PL.yr * dt);
    S.a = -a;
    return -a;
  }
  S.k = 'loco';
  S.cl = null;
  if (Math.abs(err) > 2.05 && sp > 2.5 && !(PL.skid > 0)) {
    S.k = 'pivot';
    S.p = 0;
    S.t = 0;
    S.y1 = Math.atan2(PL.vx, PL.vz);
    const l = G.left[0] < G.left[1] ? 0 : 1;
    /* over the left foot he turns to the right */ S.sg = Math.abs(err) > 2.7 ? (l ? 1 : -1) : Math.sign(err);
    S.lf = S.sg < 0 ? 0 : 1;
    if (S.lf !== l && Math.abs(G.left[0] - G.left[1]) > 0.12 && G.left[S.lf] > 0.22) S.lf = l;
    return -10;
  }
  const al = Math.abs(err),
    wet = GU.uWet.value * (PL.y < 0.1 ? 1 : 0.55),
    top = lerp(8.6, 3.9, sat((sp - 1.2) / 4.6));
  /* a sharp bend costs speed */ const tgt = want * (1 - 0.52 * smooth(0.45, 1.7, al));
  PL.yr = damp(PL.yr, clamp(err * 8.5, -top, top), 15, dt);
  PL.yaw = wrapA(PL.yaw + (Math.abs(PL.yr * dt) > al ? err : PL.yr * dt));
  const acc = clamp((tgt - sp) * 6.5, -9, lerp(8.5, 5.2, sat(sp / 5)));
  S.a = damp(S.a, acc, 13, dt);
  const ns = Math.max(0, sp + S.a * dt);
  let gr = lerp(15, 9.5, sat(sp / 6));
  if (PL.skid > 0) gr = 1.6;
  const f = 1 - Math.exp(-gr * dt);
  PL.vx += (Math.sin(PL.yaw) * ns - PL.vx) * f;
  PL.vz += (Math.cos(PL.yaw) * ns - PL.vz) * f;
  {
    const n = hyp(PL.vx, PL.vz) || 1,
      q = lerp(ns, n, 0.25) / n;
    PL.vx *= q;
    PL.vz *= q;
  }
  gaitSlip(dt, sp, wet);
  return S.a;
}
/* wet asphalt and a sharp corner at full tilt */
function gaitSlip(dt, sp, wet) {
  PL.slipCd = (PL.slipCd || 0) - dt;
  if (sp > 4.9 && Math.abs(PL.yr) > 2.0 && wet > 0.3) PL.slip += ((Math.abs(PL.yr) * sp) / 11 - 0.75) * wet * dt * 1.9;
  else PL.slip = Math.max(0, PL.slip - dt * 1.2);
  if (PL.slip > 1 && PL.slipCd < 0) {
    PL.slip = 0;
    PL.slipCd = 6;
    if (rng() < 0.3) {
      heroFall(PL.vx * 0.9, PL.vz * 0.9, 2);
      return;
    }
    PL.skid = 0.5;
    PL.stum = 0.5;
    putOv(PL.person, 'stagger', 0.65, Math.sign(PL.yr), 1);
    SND.step(1);
    burst('drip', PL.x, PL.y + 0.05, PL.z, 8);
  }
}
/* he leans into the bend, forward when he gains speed and back when he brakes. The clips for setting off and stopping lean by themselves */
function gaitLean(dt, ax, off, wall = 1) {
  /* wall: less of it beside a wall */ const S = OWNF,
    sp = PL.sp,
    own = S.k === 'go' || S.k === 'halt',
    ln = off || PL.air ? 0 : clamp(-PL.yr * sp * 0.0155, -0.235, 0.235) * wall * (own ? 0.5 : 1),
    lp = off || PL.air ? 0 : own ? 0 : clamp(ax * (ax < 0 ? 0.013 : 0.0125), -0.16, 0.11) + (sp > 4.6 ? 0.025 : 0);
  PL.ln = damp(PL.ln, ln, 9, dt);
  PL.lp = damp(PL.lp, lp > 0 ? lp * wall : lp, 8, dt);
}
/* ============================================================
   WHAT THE CLIPS DON'T KNOW: chest and head go ahead of the hips into a bend, shoulders roll with the step, breath, and a foot on the ground keeps its direction while the body turns over it
   ============================================================ */
function gaitPre(c) {
  const G = c.gait;
  if (!G || c.st === 'down' || c.st === 'swim' || c.rootQ) return;
  const dt = Math.min(FDT, 0.05),
    me = c === PL.person,
    T = GAIT.style,
    s = G.s,
    yr = me ? PL.yr : 0;
  G.tw = damp(G.tw, clamp(yr * 0.075, -0.34, 0.34) * sat(s / 1.5), 9, dt);
  if (Math.abs(G.tw) > 0.002) {
    twist(G.tw);
  }
  if (G.src === 2) {
    /* shoulders: the one on the side of the swinging leg comes forward and dips */ const a = Math.cos((G.ph - 0.02) * TAU),
      k = T.roll * lerp(0.6, 1, sat(s / 2)) * G.amp;
    adj(3, 0, 1, 0, -a * 0.045 * k * T.twist);
    adj(6, 0, 0, 1, -a * 0.035 * k);
    adj(10, 0, 0, 1, -a * 0.035 * k);
    adj(6, 0, 1, 0, -a * 0.05 * k);
    adj(10, 0, 1, 0, -a * 0.05 * k);
  }
  /* breath: quick and deep after a sprint */ if (me) {
    const tired = sat(1 - PL.st / 70);
    G.br = (G.br + dt * lerp(0.24, 0.85, tired)) % 1;
    const b = Math.sin(G.br * TAU) * lerp(0.01, 0.034, tired) * (s > 2 ? 0.4 : 1);
    adj(2, 1, 0, 0, -b * 0.6);
    adj(3, 1, 0, 0, -b);
    adj(6, 0, 0, 1, b * 1.1);
    adj(10, 0, 0, 1, -b * 1.1);
    adj(5, 1, 0, 0, b * 1.2);
  }
  /* chin level: the head takes back most of the leaning */ if (me) {
    const lp = PL.lp || 0,
      ln = PL.ln || 0;
    adj(4, 1, 0, 0, -lp * 0.35);
    adj(5, 1, 0, 0, -lp * 0.45);
    adj(4, 0, 0, 1, -ln * 0.3);
    adj(5, 0, 0, 1, -ln * 0.4);
  }
}
/* ---------- hands: never flat, never spread. A hanging hand is a third of the way to a fist, the little finger further than the first one, the thumb beside it; running closes it. Both hands differ and never quite rest ----------
   k = how far closed (0 open, 1 fist). FISTL, FISTR of 13e are the closed hand */
const CURLJ = [0.3, 0.35, 0.4, 0.62, 0.72, 0.6, 0.82, 0.92, 0.74, 0.98, 1.02, 0.84, 1.12, 1.1, 0.92],
  HANDCL = { stand: 0.13, walk: 0.17, jog: 0.42, sprint: 0.82, go: 0.34, end: 0.24 };
function restHands(c, G, dt) {
  if (!FISTR || !FISTL) return;
  const s = G.s,
    want =
      G.src === 1
        ? OWNF.k === 'go'
          ? HANDCL.go
          : HANDCL.end
        : G.src === 2
          ? s < 2.2
            ? HANDCL.walk
            : lerp(HANDCL.jog, HANDCL.sprint, sat((s - 3.4) / 2.2))
          : HANDCL.stand,
    t = c.t,
    R = SK.rq,
    o = G.g;
  G.hk = G.hk === undefined ? want : damp(G.hk, want, 7, dt);
  for (const l of [1, 0]) {
    const F = l ? FISTL : FISTR,
      b = l ? 0 : 15,
      own = l ? 0.03 : -0.02;
    for (let i = 0; i < 15; i++) {
      const f = (i / 3) | 0,
        k = clamp(
          (G.hk + own + 0.035 * Math.sin(t * (0.55 + f * 0.11) + f * 1.9 + l * 2.3) + 0.02 * Math.sin(t * 1.7 + f + l)) * CURLJ[i],
          0,
          1,
        );
      qnl(o, (b + i) * 4, R, (25 + b + i) * 4, F, i * 4, k);
    }
  }
}
const _mgq = [0, 0, 0, 1],
  _mgt = [0, 0, 0, 1];
function turnBone(i, x, y, z, a) {
  qAx(_mgq, x, y, z, a);
  qm(_mgt, 0, _mgq, 0, WQ, i * 4);
  WQ[i * 4] = _mgt[0];
  WQ[i * 4 + 1] = _mgt[1];
  WQ[i * 4 + 2] = _mgt[2];
  WQ[i * 4 + 3] = _mgt[3];
}
function gaitPost(c) {
  const G = c.gait,
    b = c.body;
  if (!G || !b || !b.near || c.st === 'down' || c.rootQ) return;
  const dt = Math.min(FDT, 0.05);
  if (G.src === 1) b.fm = 1; /* setting off and stopping: the clip's own steps, however slow he is */
  else if (G.src === 3) {
    b.fm = 2;
    standFeet(c, G, b, dt);
  }
  for (const k of [0, 1]) {
    const F = G.ft[k],
      u = k ? 18 : 14,
      e = u + 2,
      A = e * 3,
      H = u * 3;
    /* small steps: the foot stays nearer to the hips than in the clip */ if ((G.src === 2 || G.src === 1) && G.stf !== 1) {
      const fx = Math.sin(c.yaw + (c.dyaw || 0)),
        fz = Math.cos(c.yaw + (c.dyaw || 0)),
        d = (WP[A] - WP[0]) * fx + (WP[A + 2] - WP[2]) * fz,
        l = d * (G.stf - 1),
        gy = c.y + 0.102 * RS,
        up = Math.max(0, WP[A + 1] - gy) * (Math.min(1, G.stf * 1.15) - 1);
      legTo(c, k, WP[A] + fx * l, WP[A + 1] + up, WP[A + 2] + fz * l);
    }
    /* a foot on the ground keeps the direction it was set down in while the body turns over it (feet() in 13e): the knee goes half way with it */ const f =
        b.ft && b.ft[k],
      y = (f && f.dy) || 0;
    F.d = damp(F.d, y * 0.5, 22, dt);
    if (Math.abs(F.d) > 0.004) {
      const x = WP[A] - WP[H],
        yy = WP[A + 1] - WP[H + 1],
        z = WP[A + 2] - WP[H + 2],
        l = Math.hypot(x, yy, z) || 1;
      turnBone(u, x / l, yy / l, z / l, -F.d);
      fkBone(u + 1, c.q);
      const q0 = WQ[e * 4],
        q1 = WQ[e * 4 + 1],
        q2 = WQ[e * 4 + 2],
        q3 = WQ[e * 4 + 3];
      fkBone(e, c.q);
      WQ[e * 4] = q0;
      WQ[e * 4 + 1] = q1;
      WQ[e * 4 + 2] = q2;
      WQ[e * 4 + 3] = q3;
      if (e + 1 < NBn) fkBone(e + 1, c.q);
    }
  }
}
