/* ============================================================
   13cb  STANDING: whoever waits is never a statue. The weight goes from one leg to the other, he looks about, and every 6 to 14 seconds he does some small thing, never the same twice running.
         The long clips are cut at the moments when he stands quietly; each piece runs from one such moment to a later one. c.gait.sd = the piece in hand (13ca draws it)
   ============================================================ */
const STANDS = {
  base: ['st6', 'st7', 'stw', 'st8', 'st5'],
  habit: [
    ['lk2', 3],
    ['lk3', 3],
    ['dust', 3],
    ['hairM', 2],
    ['face1', 1.5],
    ['neck', 2],
    ['face2', 1],
    ['shLeg', 1.2],
    ['shArm', 0.6],
    ['strch', 0.4],
  ],
  plain: new Set(['idle1', 'idle2', 'wait', 'look']),
  more: [] /* other files add [name, weight, may(c), do(c)]: things laid over the standing (13cc) */,
  pause: [6, 14],
};
/* back straight and chin up at this frame? Every joint of the back may be only a little off and the whole man still stands bowed, so chest and head are looked at as a whole */
function backUp(C, f) {
  const W = [0, 0, 0, 1],
    v = [0, 0, 0],
    up = (i, lim) => {
      const m = HUM.sk.m.rest,
        a = i * 12;
      qv(v, 0, W, 0, m[a + 4], m[a + 5], m[a + 6]);
      return v[1] > lim;
    };
  let ok = true;
  for (let e = 0; e < 4; e++) W[e] = C.q[f * 88 + e];
  for (let j = 1; j < 6; j++) {
    const t = W.slice();
    qm(W, 0, t, 0, C.q, f * 88 + j * 4);
    if (j === 3) ok = up(3, 0.975);
  }
  return ok && up(5, 0.955);
}
/* moments at which a clip is close to the resting stance and calm */
function calmOf(C) {
  if (C.calm) return C.calm;
  const L = [],
    fps = (C.f - 1) / C.d,
    step = Math.max(1, Math.round(fps * 0.4));
  for (let f = 0; f < C.f - 1; f += step) {
    let m = 0;
    for (let j = 0; j < 22; j++) {
      let s = 0;
      for (let e = 0; e < 4; e++) s += C.q[f * 88 + j * 4 + e] * C.q[j * 4 + e];
      const a = 2 * Math.acos(Math.min(1, Math.abs(s)));
      if (a > m) m = a;
    }
    if (m < 0.3 && backUp(C, f) && Math.abs(C.r[f * 3] - C.r[0]) < 0.035) L.push(f / fps);
  }
  if (!L.length || L[0] > 0) L.unshift(0);
  L.push(C.d);
  return (C.calm = L);
}
/* of those moments the ones after which his legs stay as they are for a good two seconds: whoever has just stopped does not shuffle at once */
function quietOf(C) {
  if (C.quiet) return C.quiet;
  const fps = (C.f - 1) / C.d,
    n = Math.round(2.4 * fps),
    Q = calmOf(C).filter(t => {
      const f0 = Math.round(t * fps);
      if (f0 + n >= C.f) return false;
      for (let f = f0; f <= f0 + n; f += 3) {
        if (Math.hypot(C.r[f * 3] - C.r[f0 * 3], C.r[f * 3 + 2] - C.r[f0 * 3 + 2]) > 0.03) return false;
        for (let j = 14; j < 22; j++) {
          let s = 0;
          for (let e = 0; e < 4; e++) s += C.q[f * 88 + j * 4 + e] * C.q[f0 * 88 + j * 4 + e];
          if (Math.abs(s) < 0.9982) return false;
        }
      }
      return true;
    });
  return (C.quiet = Q);
}
const pickW = (L, no) => {
  let t = 0;
  for (const q of L) if (!no.includes(q[0])) t += q[1];
  let r = fxr() * t;
  for (const q of L) {
    if (no.includes(q[0])) continue;
    r -= q[1];
    if (r <= 0) return q;
  }
  return L[0];
};
/* is this somebody who simply stands there? */
const standsPlain = (c, base) =>
  GAIT.ready && HUM.clip.st6 && !c.cine && !c.aboard && c.st === 'idle' && c.o.k !== 'f' && STANDS.plain.has(base.n);
/* pictures in which one foot stands in front of the other, as if the legs were crossed: such stretches are left out */
function crossOf(C) {
  if (C.cross) return C.cross;
  const n = C.f,
    X = new Uint8Array(n),
    sv = [SK, RS, NBn, RQ.slice(), RP.slice(), ADJ.slice()],
    f = { q: new Float32Array(NB * 4), rp: [0, 0.9, 0], dip: 0 };
  SK = HUM.sk.m;
  RS = 1;
  NBn = 22;
  ADJ.fill(null);
  RQ[0] = RQ[1] = RQ[2] = 0;
  RQ[3] = 1;
  RP[0] = RP[1] = RP[2] = 0;
  for (let i = 0; i < n; i += 3) {
    for (let k = 0; k < 88; k++) f.q[k] = C.q[i * 88 + k];
    for (let k = 0; k < 3; k++) f.rp[k] = C.r[i * 3 + k];
    fk(f);
    const v = WP[51] - WP[63] < 0.06 ? 1 : 0;
    for (let k = i; k < Math.min(n, i + 3); k++) X[k] = v;
  }
  SK = sv[0];
  RS = sv[1];
  NBn = sv[2];
  for (let i = 0; i < 4; i++) RQ[i] = sv[3][i];
  for (let i = 0; i < 3; i++) RP[i] = sv[4][i];
  sv[5].forEach((v, i) => {
    ADJ[i] = v;
  });
  return (C.cross = X);
}
function standNew(c, S, quick) {
  const Q = quick ? STANDS.base.filter(k => quietOf(CLP(k)).length) : [],
    n = pickW(
      (Q.length ? Q : STANDS.base).map(k => [k, 1]),
      S.log.slice(-2),
    ),
    C = CLP(n[0]),
    L = calmOf(C),
    free = t => {
      const X = crossOf(C),
        k = (C.f - 1) / C.d;
      for (let i = Math.round(t * k); i < Math.min(C.f, (t + 3) * k); i++) if (X[i]) return false;
      return true;
    },
    max = (Q.length ? quietOf(C) : L.filter(t => t < C.d - 7)).filter(free),
    a = max[Math.floor(fxr() * max.length)] || 0,
    len = 8 + fxr() * 9,
    b = L.find(t => t > a + len) ?? C.d;
  S.cl = C;
  S.t = a;
  S.e = b;
  S.hab = null;
  S.log.push(n[0]);
  if (S.log.length > 8) S.log.shift();
}
function standTick(c, G, dt) {
  const S = G.sd || (G.sd = { cl: null, t: 0, e: 0, nx: 0, hab: null, log: [], r: 1, id: { n: 0 }, age: 0, sx: 0, sz: 0 });
  if (G.src !== 3) {
    /* just come to a halt */ S.cl = null;
    S.nx = 3.5 + fxr() * 5;
    S.age = S.sx = S.sz = 0;
  }
  S.t += dt * S.r;
  S.nx -= dt;
  S.age += dt;
  if (S.nx < 0 && !S.hab) {
    S.nx = lerp(...STANDS.pause, fxr());
    const L = STANDS.habit.concat(STANDS.more.filter(q => !q[2] || q[2](c))),
      q = pickW(L, S.log.slice(-5));
    S.log.push(q[0]);
    if (S.log.length > 8) S.log.shift();
    if (q[3]) q[3](c);
    else {
      const C = CLP(q[0]);
      if (C) {
        S.cl = C;
        S.t = 0;
        S.e = C.d - 0.05;
        S.hab = q[0];
        S.nx += C.d;
        S.id = { n: q[0] };
      }
    }
  }
  if (S.cl && !S.hab && crossOf(S.cl)[Math.min(S.cl.f - 1, Math.round(((S.t + 0.35) / S.cl.d) * (S.cl.f - 1)))]) S.e = S.t;
  if (!S.cl || S.t >= S.e) {
    standNew(c, S, !S.cl);
    S.id = { n: S.cl.n };
  }
  G.cl = S.cl;
  return S.id;
}
/* he stands on his feet where they came down: the hips go over them. Only when he next stirs does he set them as the clip has them. Legs far apart (somebody was in his way, say): one foot after the other steps up */
function standFeet(c, G, b, dt) {
  const S = G.sd,
    F = b.ft;
  if (!S || !F) return;
  const y = c.yaw + (c.dyaw || 0),
    hx = Math.sin(y),
    hz = Math.cos(y),
    s = c.o.size || 1,
    A = F[0],
    B = F[1];
  if (S.age < 1.1 && A.on && B.on && !(A.st > 0) && !(B.st > 0)) {
    const ax = A.hx - WP[51],
      az = A.hz - WP[53],
      bx = B.hx - WP[63],
      bz = B.hz - WP[65],
      mx = (ax + bx) / 2,
      mz = (az + bz) / 2,
      d = Math.hypot(ax - bx, az - bz) / 2;
    if (S.age < 0.7) {
      const k = d < 0.15 ? 1 : 0;
      A.px = mx + (ax - mx) * k;
      A.pz = mz + (az - mz) * k;
      B.px = mx + (bx - mx) * k;
      B.pz = mz + (bz - mz) * k;
    }
    const e = 1 - Math.exp(-7 * dt),
      l = Math.hypot((S.sx += ((mx * hz - mz * hx) / s) * e), (S.sz += ((mx * hx + mz * hz) / s) * e));
    if (l > 0.13) {
      S.sx *= 0.13 / l;
      S.sz *= 0.13 / l;
    }
  } else if (S.age > 2.5)
    for (const f of F)
      if (!(f.st > 0)) {
        const q = Math.exp(-0.8 * dt);
        f.px *= q;
        f.pz *= q;
      }
}
