/* ============================================================
   15d  IN THE WATER: floating, breaststroke, crawl, diving, holding your breath, and every way out again:
        shallows, low stages, tetrapods, iron ladders, boats, and a fishing boat when nothing else is left
   ============================================================ */
const SWM = { chest: 1.3, stand: 1.06, told: 0, mk: null, mkT: 0, drip: 0 };
const _sQ = new THREE.Quaternion(),
  _sQ2 = new THREE.Quaternion(),
  _sV = new V3();
/* smooth path through key positions [time 0..1, x, y, z] */
function keyPath(K, t, o) {
  let i = 0;
  while (i < K.length - 2 && K[i + 1][0] <= t) i++;
  const a = K[i],
    b = K[i + 1],
    p = K[i ? i - 1 : K.length - 2],
    n = K[i + 2 < K.length ? i + 2 : 1],
    u = sat((t - a[0]) / (b[0] - a[0])),
    u2 = u * u,
    u3 = u2 * u;
  for (let k = 1; k < 4; k++)
    o[k - 1] =
      0.5 * (2 * a[k] + (b[k] - p[k]) * u + (2 * p[k] - 5 * a[k] + 4 * b[k] - n[k]) * u2 + (3 * a[k] - p[k] - 3 * b[k] + n[k]) * u3);
  return o;
}
/* hands and feet in the swimmer's own frame: x left, y towards the head, z the way the belly faces */
const STROKE = {
  crawlA: [
    [0, 0.15, 1.98, 0.04],
    [0.13, 0.15, 1.93, 0.2],
    [0.28, 0.18, 1.58, 0.44],
    [0.42, 0.11, 1.14, 0.4],
    [0.54, 0.2, 0.84, 0.08],
    [0.66, 0.38, 0.98, -0.2],
    [0.8, 0.42, 1.42, -0.32],
    [0.92, 0.24, 1.84, -0.14],
    [1, 0.15, 1.98, 0.04],
  ],
  breastA: [
    [0, 0.07, 1.98, 0.06],
    [0.2, 0.07, 2.0, 0.06],
    [0.34, 0.46, 1.78, 0.14],
    [0.47, 0.42, 1.42, 0.32],
    [0.57, 0.15, 1.28, 0.36],
    [0.69, 0.08, 1.45, 0.24],
    [0.84, 0.07, 1.86, 0.1],
    [1, 0.07, 1.98, 0.06],
  ],
  /* the same at the surface, where the chest is higher than the hips: the hands glide forward under the water, not in the air */ breastS: [
    [0, 0.07, 1.9, 0.33],
    [0.2, 0.07, 1.92, 0.34],
    [0.34, 0.46, 1.72, 0.3],
    [0.47, 0.42, 1.42, 0.38],
    [0.57, 0.15, 1.29, 0.39],
    [0.69, 0.08, 1.46, 0.37],
    [0.84, 0.07, 1.8, 0.33],
    [1, 0.07, 1.9, 0.33],
  ],
  breastL: [
    [0, 0.06, 0.1, -0.02],
    [0.46, 0.06, 0.1, 0],
    [0.63, 0.2, 0.47, -0.26],
    [0.73, 0.42, 0.36, -0.2],
    [0.83, 0.45, 0.18, -0.06],
    [0.94, 0.1, 0.1, 0],
    [1, 0.06, 0.1, -0.02],
  ],
};
function swimIn(dry) {
  const s = (PL.swim = {
    y: Math.min(PL.y + SWM.chest, 3),
    vy: clamp(PL.vy || 0, -17, 0) * 0.75,
    tilt: 0.35,
    roll: 0,
    ph: 0,
    t: 0,
    out: null,
    push: 0,
    weak: 0,
    dive: 0,
    eyes: 0,
    hx: 0,
  });
  PL.chute = null;
  PL.act = null;
  PL.block = false;
  PL.air = false;
  PL.vy = 0;
  PL.breath = PL.breath ?? 1;
  PL.fallY = undefined;
  PL.person.sw = s;
  PL.trail = null;
  if (!SWM.told && !dry) {
    SWM.told = 1;
    UI.hint('{move} swim   {run} crawl   {dive} dive   {up} come up   {act} climb out');
  }
  return s;
}
function swimOut() {
  PL.swim = null;
  PL.under = false;
  PL.camY = undefined;
  PL.trail = null;
  const p = PL.person;
  p.rootQ = null;
  p.sw = null;
  p.gy = undefined;
  if (SWM.mk) {
    unmark(SWM.mk);
    SWM.mk = null;
  }
  SWM.drip = 9;
}
function swimStep(dt) {
  const s = PL.swim || swimIn();
  s.t += dt;
  PL.sea = Math.min(9, PL.sea + dt);
  PL.hurt = Math.max(0, PL.hurt - dt * 1.6);
  if (s.out) return climbStep(s, dt);
  const busy = GAME.lock > 0 || PL.dead || GAME.fade,
    pd = PAD.on && PAD.b,
    x0 = PL.x,
    z0 = PL.z;
  let mx = busy ? 0 : IN.mx,
    my = busy ? 0 : IN.my;
  const ml = Math.min(1, hyp(mx, my)),
    n = ml > 0.08 ? hyp(mx, my) : 1;
  mx /= n;
  my /= n;
  const c = Math.cos(CAM.yaw),
    q = Math.sin(CAM.yaw),
    wx = q * my - c * mx,
    wz = c * my + q * mx,
    go = ml > 0.1,
    up = !busy && (KEY.Space || (pd && pd[2] > 0.4)),
    dn = !busy && (KEY.ControlLeft || (pd && (pd[1] > 0.4 || pd[6] > 0.4))),
    w = seaY(PL.x, PL.z),
    bed = seaBed(PL.x, PL.z),
    rough = GU.uRain.value;
  /* strength: the crawl uses it, floating gives it back, a storm takes more */ const tired = PL.st < 1.5 || s.weak > 0,
    fast = go && IN.run && !tired;
  PL.st = clamp(PL.st + dt * (fast ? -5.6 : go ? (tired ? 0.5 : -0.22 - rough * 1.1) : tired ? 2.2 : 5 - rough * 2), 0, 100);
  if (PL.st < 1.5 && !(s.weak > 0)) {
    s.weak = 7;
    UI.toast('Your arms are done. Float to get your strength back, or head for the nearest way out');
  }
  s.weak = Math.max(0, s.weak - dt * (go ? 0.25 : 1));
  if ((s.weak > 0 && go) || PL.st < 0.5) s.drain = (s.drain || 0) + dt;
  else s.drain = Math.max(0, (s.drain || 0) - dt);
  if (s.drain > 6) PL.hp -= dt * (1.6 + rough);
  /* depth */ const top = w + (s.dive ? -0.12 : s.st === 'crawl' ? 0.03 : s.st === 'breast' ? 0 : -0.12);
  let sub = top - s.y;
  if (!s.dive && dn && sub > -0.25 && w - bed > 1.5) {
    s.dive = 1;
    s.vy = Math.min(s.vy, -1.7);
    SND.wade(0.8);
    burst('spray', PL.x, w, PL.z, 8, PL.vx * 0.3, PL.vz * 0.3);
  }
  if (s.dive && sub < 0.12 && s.vy > -0.1 && !dn) {
    s.dive = 0;
    if (PL.breath < 0.4) SND.gasp && SND.gasp();
    SND.wade(0.6);
    burst('spray', PL.x, w, PL.z, 7);
  }
  const under = s.y + 0.3 < seaY(PL.x, PL.z) - 0.04;
  s.eyes = under ? s.eyes + dt : 0;
  PL.under = (s.dive && s.eyes > 0.12) || s.eyes > 0.5;
  const want = ml * (s.dive ? (fast ? 2.3 : 1.45) : fast ? 2.75 : tired ? 0.85 : 1.55),
    pit = s.dive && my > 0 ? CAM.pitch : 0,
    surge = s.st === 'breast' ? 1 + 0.32 * Math.sin((s.ph - 0.62) * TAU) : 1,
    k = Math.cos(pit);
  PL.vx = damp(PL.vx, wx * want * surge * k, 2.6, dt);
  PL.vz = damp(PL.vz, wz * want * surge * k, 2.6, dt);
  if (s.dive)
    s.vy = damp(
      s.vy,
      (up ? 1.6 : 0) - (dn ? 1.6 : 0) + (go && my > 0 ? want * Math.sin(pit) : 0) + (!go && !up && !dn ? 0.16 : 0),
      2.4,
      dt,
    );
  else {
    s.vy += clamp(sub * 17, -9.8, 9) * dt;
    s.vy *= Math.exp(-(sub > -0.05 ? 4.4 : 0.1) * dt);
  }
  PL.x += PL.vx * dt;
  PL.z += PL.vz * dt;
  s.y += s.vy * dt;
  if (s.y < bed + 0.45) {
    s.y = bed + 0.45;
    s.vy = Math.max(0, s.vy);
  }
  if (s.dive && s.y > top + 0.02) s.y = top + 0.02;
  /* walls, piles, stones, hulls */ for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      X = PL.x + Math.sin(a) * 0.36,
      Z = PL.z + Math.cos(a) * 0.36;
    if (!hullBlock(X, Z, s.y)) continue;
    const d = Math.min(_ah.d, 0.1),
      vn = PL.vx * _ah.x + PL.vz * _ah.z;
    PL.x += _ah.x * d;
    PL.z += _ah.z * d;
    if (vn < 0) {
      PL.vx -= vn * _ah.x;
      PL.vz -= vn * _ah.z;
    }
  }
  for (const v of CRAFTS) {
    if (v.S.craft !== 'sea' || Math.abs(v.x - PL.x) + Math.abs(v.z - PL.z) > 14 || s.y < v.y - 0.95) continue;
    const [lx, lz] = inFrame(v, PL.x, PL.z),
      a = v.S.hw + 0.28 - Math.abs(lx),
      b = v.S.hl + 0.28 - Math.abs(lz);
    if (a <= 0 || b <= 0) continue;
    const C = Math.cos(v.yaw),
      S = Math.sin(v.yaw),
      e = a < b ? [Math.sign(lx || 1) * a, 0] : [0, Math.sign(lz || 1) * b];
    PL.x += e[0] * C + e[1] * S;
    PL.z += -e[0] * S + e[1] * C;
    const sp = hyp(v.ux, v.uz);
    if (sp > 4 && !(PL.inv > 0)) {
      PL.inv = 1;
      hurtPlayer((sp - 2) * 3, 0, 0, false);
      SND.thud(1);
    }
  }
  PL.sp = hyp(PL.x - x0, PL.z - z0) / Math.max(dt, 1e-4);
  /* breath */ if (under) {
    PL.breath = Math.max(0, PL.breath - dt / (fast ? 21 : 32));
    if (PL.breath <= 0) {
      PL.hp -= dt * 8;
      PL.hurt = Math.min(1, PL.hurt + dt * 2.2);
    }
    if (fxr() < dt * (PL.breath <= 0 ? 16 : 2.4)) bubbles((2 + fxr() * 4) | 0);
  } else PL.breath = Math.min(1, PL.breath + dt / 2.6);
  if (PL.hp < 2 && !GAME.god) {
    PL.hp = 2;
    rescue();
  }
  PL.regen = 0;
  /* the figure: which stroke, how far it lies over, where in the cycle */ const sp = Math.hypot(PL.sp, s.dive ? s.vy : 0),
    st = s.dive ? 'dive' : sp > 2.05 ? 'crawl' : sp > 0.5 ? 'breast' : 'float',
    e = s.dive ? Math.atan2(s.vy, Math.max(0.25, PL.sp)) : 0,
    tl =
      st === 'float'
        ? 0.2
        : st === 'crawl'
          ? 1.47
          : st === 'breast'
            ? 1.2 - 0.2 * bump(s.ph - 0.4, 0.34)
            : sp > 0.45
              ? PI / 2 - e * 0.85
              : 0.55;
  if (st !== s.st) {
    if (st === 'breast' && s.st === 'float') s.ph = 0.1;
    s.st = st;
  }
  s.sp = sp;
  s.fast = fast;
  s.tilt = damp(s.tilt, tl, st === 'breast' ? 5 : 3.2, dt);
  if (PL.sp > 0.3 && go) {
    const y0 = PL.yaw;
    PL.yaw = dampA(PL.yaw, Math.atan2(PL.vx, PL.vz), st === 'float' ? 3 : 5, dt);
    s.turn = damp(s.turn || 0, wrapA(PL.yaw - y0) / Math.max(dt, 1e-3), 4, dt);
  } else s.turn = damp(s.turn || 0, 0, 4, dt);
  const p0 = s.ph;
  s.ph += dt * (st === 'crawl' ? 0.3 + sp * 0.2 : st === 'breast' ? 0.3 + sp * 0.22 : st === 'dive' ? (fast ? 0.5 : 0.42 + sp * 0.1) : 0.5);
  s.cyc = Math.floor(s.ph);
  if (s.ph >= 1e6) s.ph -= 1e6;
  const f = s.ph - Math.floor(s.ph);
  s.roll = damp(s.roll, st === 'crawl' ? Math.sin(f * TAU + 0.5) * 0.52 : -(s.turn || 0) * 0.22, 9, dt);
  /* splashes where hands go in, foam from the feet */ if (!s.dive && sub < 0.4) {
    const Y = PL.yaw,
      sy = Math.sin(Y),
      cy = Math.cos(Y),
      hand = h => {
        const X = PL.x + sy * 0.62 + cy * 0.2 * h,
          Z = PL.z + cy * 0.62 - sy * 0.2 * h;
        for (let i = 0; i < 5; i++)
          sprayAt(
            X,
            w + 0.03,
            Z,
            PL.vx * 0.5 + (fxr() - 0.5) * 1.4,
            0.7 + fxr() * 1.1,
            PL.vz * 0.5 + (fxr() - 0.5) * 1.4,
            0.26,
            0.055,
            0.45,
          );
        SND.wade(0.35);
      };
    if (st === 'crawl') {
      if (Math.floor(p0 * 2) !== Math.floor(s.ph * 2)) hand(Math.floor(s.ph * 2) % 2 ? -1 : 1);
      if (fxr() < dt * 26)
        sprayAt(
          PL.x - sy * 1.15 + (fxr() - 0.5) * 0.25,
          w + 0.02,
          PL.z - cy * 1.15 + (fxr() - 0.5) * 0.25,
          -sy * 0.5 + (fxr() - 0.5),
          0.8 + fxr() * 1.1,
          -cy * 0.5 + (fxr() - 0.5),
          0.24,
          0.06,
          0.45,
        );
    } else if (st === 'breast' && Math.floor(p0 - 0.62) !== Math.floor(s.ph - 0.62)) SND.wade(0.22);
  }
  swimTrail(s, w, dt);
  PL.y = s.y - SWM.chest;
  PL.camY = SWM.chest + (s.dive ? 0.1 : 0.42);
  placeSwimmer(s);
  if (busy) return;
  /* ways out. Shallow enough to stand: */ const g = groundAt(PL.x, PL.z, w + 0.1);
  if (g > w - SWM.stand && g > SOLIDG && g < w + 0.3 && Math.abs(s.y - SWM.chest - g) < 0.6) {
    PL.sea = 0;
    PL.y = Math.max(g, s.y - SWM.chest);
    PL.vy = 0;
    swimOut();
    PL.person.st = 'idle';
    syncPerson();
    SND.wade(1);
    return;
  }
  /* a low edge straight ahead, a ladder at hand */ if (go && !s.dive) {
    let hit = false;
    for (const r of [0.52, 0.85]) {
      const X = PL.x + wx * r,
        Z = PL.z + wz * r,
        h = groundAt(X, Z, w + 0.6);
      if (h > w - 0.9 && h < w + 1.38) {
        hit = true;
        if ((s.push += dt) > 0.16) return climbOut('edge', X + wx * 0.42, Z + wz * 0.42, h, Math.atan2(wx, wz));
        break;
      }
    }
    if (!hit) {
      const L = ladderBy(PL.x, PL.z, 1.15);
      if (L && wx * L.nx + wz * L.nz < -0.25) {
        if ((s.push += dt) > 0.16) return climbOut('ladder', L.sx, L.sz, 0, Math.atan2(-L.nx, -L.nz), L);
      } else s.push = 0;
    }
  } else s.push = 0;
}
/* the body turns about the breast bone, which rides just under the surface */
function placeSwimmer(s) {
  const p = PL.person,
    k = p.o.size || 1;
  syncPerson();
  if (!p.rootQ) p.rootQ = new THREE.Quaternion();
  p.rootQ
    .setFromAxisAngle(_sV.set(0, 1, 0), PL.yaw)
    .multiply(_sQ.setFromAxisAngle(_sV.set(1, 0, 0), s.tilt))
    .multiply(_sQ2.setFromAxisAngle(_sV.set(0, 1, 0), s.roll));
  _sV.set(0, SWM.chest * k, 0).applyQuaternion(p.rootQ);
  p.x = PL.x - _sV.x;
  p.y = s.y - _sV.y;
  p.z = PL.z - _sV.z;
  p.st = s.st;
  p.sp = 0;
  p.sw = s;
  p.gy = -60;
  p.weapon = null;
}
/* foam behind a swimmer: the same ribbon the boats draw, thin and short-lived */
function swimTrail(s, w, dt) {
  const T = PL.trail || (PL.trail = []),
    sy = Math.sin(PL.yaw),
    cy = Math.cos(PL.yaw),
    x = PL.x - sy * 0.5,
    z = PL.z - cy * 0.5;
  for (const q of T) q.a += dt * 3.2;
  if (!T[0] || hyp(T[0].x - x, T[0].z - z) > 0.32)
    T.unshift({ x, z, s: sy, c: cy, a: 0, k: s.dive ? 0 : sat((PL.sp - 0.6) / 1.8) * 0.75, p: 0 });
  while (T.length > 34 || (T.length && T[T.length - 1].a > 12)) T.pop();
  s.wkx = x;
  s.wkz = z;
}
function bubbles(n) {
  const s = PL.swim;
  if (!s) return;
  const sy = Math.sin(PL.yaw),
    cy = Math.cos(PL.yaw),
    r = Math.sin(s.tilt) * 0.42;
  for (let i = 0; i < n; i++)
    if (FX.P.length < 480)
      FX.P.push({
        x: PL.x + sy * r + (fxr() - 0.5) * 0.12,
        y: s.y + Math.cos(s.tilt) * 0.3 + (fxr() - 0.5) * 0.08,
        z: PL.z + cy * r + (fxr() - 0.5) * 0.12,
        vx: PL.vx * 0.3 + (fxr() - 0.5) * 0.3,
        vy: 0.7 + fxr() * 0.5,
        vz: PL.vz * 0.3 + (fxr() - 0.5) * 0.3,
        t: 0,
        life: 0.7 + fxr() * 0.9,
        sz: 0.018 + fxr() * 0.03,
        gr: 0.02,
        a: 0.5,
        g: -0.6,
        c: 1.3,
      });
}
/* ---------- getting out ---------- */
function climbOut(k, x, z, y, yaw, L) {
  const s = PL.swim;
  if (!s || s.out) return;
  s.out = { k, t: 0, x0: PL.x, y0: s.y, z0: PL.z, x1: x, z1: z, y1: y, yaw, L, tl: s.tilt, up: 0 };
  s.push = 0;
  s.dive = 0;
  PL.under = false;
  PL.vx = PL.vz = 0;
  if (s.dry) {
    SND.step(0.6);
    return;
  }
  SND.wade(1);
  burst('spray', PL.x, SEA_Y, PL.z, 10);
  burst('drip', PL.x, SEA_Y + 0.4, PL.z, 4);
}
/* Space in front of a wall that is too high to step on: from the stones, the sand or a low stage up to the quay */
function scramble() {
  if (PL.on || PL.sea > 0 || PL.dead || PL.air || PL.y > 0.45 || PL.chute || GAME.lock > 0 || PL.person.st === 'down') return false;
  if (PL.y > -0.25 && shoreAt(PL.x, PL.z) < -50 && stonesAt(PL.x, PL.z, PL.y + 0.6) < -50) return false;
  /* only at the water's edge: walls in the city are another matter */ const m = hyp(IN.mx, IN.my) > 0.3,
    c = Math.cos(CAM.yaw),
    q = Math.sin(CAM.yaw),
    a = m ? Math.atan2(q * IN.my - c * IN.mx, c * IN.my + q * IN.mx) : PL.yaw,
    sx = Math.sin(a),
    sz = Math.cos(a),
    lo = PL.y + 0.8,
    hi = PL.y + 2.75;
  for (const r of [0.45, 0.8, 1.15, 1.5]) {
    const X = PL.x + sx * r,
      Z = PL.z + sz * r;
    let h = -99,
      d = 0.45;
    for (const i of solidsNear(X, Z, 0.1)) {
      const k = SOLID.h[i];
      if (k > h && k < 3 && circleSolid(X, Z, 0.05, i)) {
        h = k;
        d = Math.min(0.55, Math.min(SOLID.hw[i] || 0.5, SOLID.hd[i] || 0.5));
      }
    }
    const g = groundAt(X, Z, hi - 0.75);
    if (g > h) h = g;
    if (h < lo || h > hi) {
      if (h > hi) return false;
      continue;
    }
    if (solidUp(X + sx * d, Z + sz * d, 0.25, h + 0.4)) return false;
    const s = swimIn(true);
    s.dry = 1;
    s.y = PL.y + SWM.chest;
    s.tilt = 0;
    PL.sea = 0.01;
    climbOut('edge', X + sx * d, Z + sz * d, h, a);
    return true;
  }
  return false;
}
HOOK.key.push(c => c === 'Space' && scramble());
function climbStep(s, dt) {
  const o = s.out;
  o.t += dt;
  PL.yaw = dampA(PL.yaw, o.yaw, 10, dt);
  s.tilt = damp(s.tilt, 0, 9, dt);
  s.roll = damp(s.roll, 0, 9, dt);
  s.st = 'climb';
  PL.breath = Math.min(1, PL.breath + dt / 2.6);
  let done = false;
  if (o.k === 'edge') {
    const D = 0.95,
      u = sat(o.t / D),
      a = smooth(0, 0.66, u),
      b = smooth(0.3, 1, u);
    s.y = lerp(o.y0, o.y1 + SWM.chest, a);
    PL.x = lerp(o.x0, o.x1, b);
    PL.z = lerp(o.z0, o.z1, b);
    o.u = u;
    done = u >= 1;
  } else {
    const L = o.L,
      hx = L.x + L.nx * 0.74,
      hz = L.z + L.nz * 0.74,
      a = smooth(0, 0.35, o.t),
      lim = L.top + 0.1 + SWM.chest;
    if (o.t < 0.35) {
      PL.x = lerp(o.x0, hx, a);
      PL.z = lerp(o.z0, hz, a);
      s.y = damp(s.y, seaY(hx, hz) + 0.05, 6, dt);
    } else if (!o.v && s.y < lim) {
      const v = 1.35 * sat((o.t - 0.3) * 3);
      s.y += v * dt;
      o.up += v * dt;
      PL.x = hx;
      PL.z = hz;
      if (Math.floor(o.up / 0.6) !== o.n) {
        o.n = Math.floor(o.up / 0.6);
        SND.step(0.35);
      }
    } else {
      o.v = (o.v || 0) + dt / 0.62;
      const b = smooth(0, 1, o.v),
        g = groundAt(o.x1, o.z1, L.top + 0.5);
      PL.x = lerp(hx, o.x1, b);
      PL.z = lerp(hz, o.z1, b);
      s.y = lerp(lim, g + SWM.chest, smooth(0.45, 1, o.v));
      done = o.v >= 1;
    }
  }
  PL.y = s.y - SWM.chest;
  PL.camY = SWM.chest + 0.3;
  PL.sp = 0;
  placeSwimmer(s);
  if (!done) return;
  const dry = s.dry;
  PL.sea = 0;
  PL.y = o.k === 'edge' ? Math.max(o.y1, groundAt(PL.x, PL.z, o.y1 + 0.1)) : groundAt(PL.x, PL.z, PL.y + 0.5);
  PL.vy = 0;
  PL.air = false;
  swimOut();
  if (dry) SWM.drip = 0;
  PL.person.st = 'idle';
  syncPerson();
  if (!dry) burst('drip', PL.x, PL.y + 0.8, PL.z, 6);
}
function wayOut(x, z) {
  /* nearest place to leave the water: [distance, x, z] */ let b = 1e9,
    r = null;
  const t = (X, Z) => {
    const d = hyp(X - x, Z - z);
    if (d < b) {
      b = d;
      r = [X, Z];
    }
  };
  for (const L of COAST.lad) t(L.x + L.nx * 0.5, L.z + L.nz * 0.5);
  for (const m of MOOR) t(m.x, m.z);
  for (const S of SHORE.seg) {
    const ex = S[2] - S[0],
      ez = S[3] - S[1],
      q = sat(((x - S[0]) * ex + (z - S[1]) * ez) / (S[6] * S[6]));
    t(S[0] + ex * q + S[4] * 15, S[1] + ez * q + S[5] * 15);
  }
  const T = SC.tetHi,
    A = T.mats.a,
    c = T.g.cs;
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const l = T.g.at(x + i * c, z + j * c);
      if (l) for (const k of l) if (A[k * 16 + 13] < -1.6) t(A[k * 16 + 12], A[k * 16 + 14]);
    }
  return r && [b, r[0], r[1]];
}
/* when nothing else is left: a fishing boat. However far out, you come ashore on a pavement */
rescue = function () {
  if (GAME.fade) return;
  PL.sea = 2.7;
  const o = wayOut(PL.x, PL.z),
    [x, z, y] = sidewalkNear(o ? o[1] : PL.x, o ? o[2] : PL.z, 900);
  fadeTo(
    () => {
      swimOut();
      SWM.drip = 14;
      placePlayer(x, z, y);
      PL.hp = Math.max(PL.hp, 35);
      PL.st = Math.max(PL.st, 50);
      PL.breath = 1;
    },
    'सांभाळून!',
    'A fishing boat hauls you out',
  );
};
HOOK.act.push(() => {
  const s = PL.swim;
  if (!s || s.out || PL.on) return;
  if (!s.dive) {
    const L = ladderBy(PL.x, PL.z, 2.1);
    if (L) return { txt: 'Climb the ladder', fn: () => climbOut('ladder', L.sx, L.sz, 0, Math.atan2(-L.nx, -L.nz), L) };
  }
  if (s.t > 14 && !s.dive && SWM.far > 70) return { txt: 'Wave to a fishing boat for help', fn: rescue };
});
HOOK.sim.push(dt => {
  if (!(PL.sea > 0)) {
    if (PL.swim) swimOut();
    PL.breath = Math.min(1, (PL.breath ?? 1) + dt / 2.6);
    if (SWM.drip > 0 && !PL.on) {
      SWM.drip -= dt;
      if (rng() < dt * SWM.drip * 0.9) burst('drip', PL.x + (rng() - 0.5) * 0.3, PL.y + 0.1 + rng() * 0.8, PL.z + (rng() - 0.5) * 0.3, 1);
    }
    return;
  }
  if ((SWM.mkT -= dt) < 0) {
    SWM.mkT = 1;
    const o = wayOut(PL.x, PL.z);
    SWM.far = o ? o[0] : 1e9;
    if (o) {
      if (!SWM.mk) SWM.mk = marker(o[1], o[2], { icon: 'E', label: 'Way out of the water', r: 0.001, col: [0.2, 1, 0.6], flat: true });
      SWM.mk.x = o[1];
      SWM.mk.z = o[2];
    }
  }
});
/* ---------- arms and legs ---------- */
const _k3 = [0, 0, 0];
function swimPre(c) {
  const s = c.sw;
  if (!s) return;
  const f = s.ph - Math.floor(s.ph),
    toe =
      c.st === 'crawl' || (c.st === 'dive' && s.sp > 0.45)
        ? 1
        : c.st === 'breast'
          ? 1 - 0.9 * bump(f - 0.5, 0.36)
          : c.st === 'float'
            ? 0.3
            : 0;
  /* pointed toes, flexed for the push */ if (toe) {
    adj(16, 1, 0, 0, 0.95 * toe);
    adj(20, 1, 0, 0, 0.95 * toe);
  }
  switch (c.st) {
    case 'crawl': {
      const b = s.cyc % 2 ? 0 : bump(f - 0.5, 0.42);
      bendF(-0.1);
      adj(4, 1, 0, 0, -0.22);
      adj(5, 1, 0, 0, -0.34 + 0.25 * b);
      adj(5, 0, 1, 0, -s.roll * 0.6 - b * 1.0);
      break;
    }
    case 'breast': {
      const k = bump(f - 0.4, 0.36);
      bendF(-0.14 - 0.16 * k);
      adj(4, 1, 0, 0, -0.25);
      adj(5, 1, 0, 0, -0.42 - 0.12 * k);
      break;
    }
    case 'dive':
      bendF(s.sp > 0.45 ? -0.06 : 0.05);
      adj(5, 1, 0, 0, s.sp > 0.45 ? -0.45 : -0.15);
      break;
    case 'float':
      bendF(0.05 + 0.03 * Math.sin(s.t * 1.6));
      adj(5, 1, 0, 0, -0.16);
      break;
    case 'climb':
      bendF(s.out && s.out.k === 'edge' ? 0.35 * bump(s.out.u || 0, 1) : 0.06);
      adj(5, 1, 0, 0, -0.3);
      break;
  }
}
function swimPost(c) {
  const s = c.sw;
  if (!s) return;
  const f = s.ph - Math.floor(s.ph),
    t = s.t,
    frac = x => x - Math.floor(x),
    limb = (K, u, l, m, h) => {
      keyPath(STROKE[K], u, _k3);
      reach(c, l, _k3[0] * m, _k3[1], _k3[2], h[0] * m, h[1], h[2]);
    },
    kick = (r, a) => {
      for (const [l, m, o] of [
        ['l', 1, 0],
        ['r', -1, 0.5],
      ]) {
        const k = Math.sin((s.ph * r + o) * TAU);
        reach(c, l, 0.085 * m, 0.09 + 0.03 * Math.max(0, -k), 0.02 + a * k, 0, 0.1, 1);
      }
    };
  switch (c.st) {
    case 'crawl':
      for (const [l, m, o] of [
        ['L', 1, 0],
        ['R', -1, 0.5],
      ]) {
        const u = frac(f + o),
          r = smooth(0.5, 0.62, u) * (1 - smooth(0.9, 0.99, u));
        limb('crawlA', u, l, m, [lerp(1, 0.7, r), lerp(0.15, -0.1, r), lerp(-0.25, -1, r)]);
      }
      kick(3, 0.15);
      break;
    case 'breast':
      limb('breastS', f, 'L', 1, [1, -0.2, -0.1]);
      limb('breastS', f, 'R', -1, [1, -0.2, -0.1]);
      limb('breastL', f, 'l', 1, [0.75, -0.1, 0.7]);
      limb('breastL', f, 'r', -1, [0.75, -0.1, 0.7]);
      break;
    case 'dive':
      if (s.sp > 0.45 && !s.fast) {
        limb('breastA', f, 'L', 1, [1, -0.2, -0.1]);
        limb('breastA', f, 'R', -1, [1, -0.2, -0.1]);
        kick(1.6, 0.2);
      } else if (s.sp > 0.45) {
        reach(c, 'L', 0.06, 1.99, 0.05, 1, 0, -0.1);
        reach(c, 'R', -0.06, 1.97, 0.08, -1, 0, -0.1);
        kick(3.4, 0.24);
      } else tread(c, t);
      break;
    case 'float':
      tread(c, t);
      break;
    case 'climb': {
      const o = s.out;
      if (!o) break;
      if (o.k === 'edge') {
        const u = o.u || 0,
          sy = Math.sin(o.yaw),
          cy = Math.cos(o.yaw),
          ex = o.x1 - sy * 0.42,
          ez = o.z1 - cy * 0.42,
          r = 1 - smooth(0.72, 0.98, u);
        for (const [l, m] of [
          ['L', 1],
          ['R', -1],
        ])
          reach(
            c,
            l,
            ex + cy * 0.25 * m,
            o.y1 + 0.03,
            ez - sy * 0.25 * m,
            sy * -0.3 + cy * m * 0.8,
            0.3,
            cy * -0.3 - sy * m * 0.8,
            r,
            true,
          );
        const k = bump(u - 0.35, 0.6);
        reach(c, 'l', 0.13, 0.12 + 0.55 * k, 0.1 + 0.3 * k, 0.1, 0.2, 1);
        reach(c, 'r', -0.1, 0.1 + 0.1 * k, -0.05 - 0.2 * k, -0.1, 0.2, 1);
      } else {
        const v = o.v || 0,
          w = 1 - smooth(0.3, 0.9, v),
          h = q => {
            const g = frac(o.up / 0.6 + q);
            return g < 0.72 ? [lerp(1.86, 1.4, g / 0.72), 0.3] : [lerp(1.4, 1.86, (g - 0.72) / 0.28), 0.22];
          };
        for (const [l, m, q] of [
          ['L', 1, 0],
          ['R', -1, 0.5],
        ]) {
          const [y, z] = h(q);
          reach(c, l, 0.19 * m, y, z, 0.8 * m, -0.6, -0.3, w);
        }
        for (const [l, m, q] of [
          ['l', 1, 0.5],
          ['r', -1, 0],
        ]) {
          const [y, z] = h(q);
          reach(c, l, 0.11 * m, y - 1.36 + 0.06, z - 0.02, 0.3 * m, 0.2, 1, w);
        }
      }
      break;
    }
  }
}
function tread(c, t) {
  const a = t * 3.1,
    b = t * 4.3;
  for (const [l, m, o] of [
    ['L', 1, 0],
    ['R', -1, 0.9],
  ])
    reach(c, l, (0.44 + 0.15 * Math.sin(a + o)) * m, 1.2 + 0.05 * Math.sin(2 * a + o), 0.32 + 0.1 * Math.cos(a + o), 0.6 * m, -1, -0.3);
  for (const [l, m, o] of [
    ['l', 1, 0],
    ['r', -1, PI],
  ])
    reach(c, l, (0.17 + 0.06 * Math.cos(b + o)) * m, 0.25 + 0.11 * Math.sin(b + o), 0.14 + 0.16 * Math.cos(b + o), 0.45 * m, 0.2, 1);
}
/* ---------- the view below the surface ---------- */
const UW = { on: false, k: 0, sv: null, bed: null, dome: null, bx: 1e9, bz: 1e9 };
{
  const st = setTOD;
  setTOD = function (i) {
    const on = UW.on;
    if (on) deepOff();
    st(i);
    if (on) deepOn();
  };
}
function deepOn() {
  if (UW.on) return;
  UW.on = true;
  const g = GU;
  UW.sv = { A: g.uFogA.value.clone(), B: g.uFogB.value.clone(), D: g.uFogD.value, m: g.uReflOn.value };
  skyMesh.visible = false;
  if (!UW.dome) {
    UW.dome = new THREE.Mesh(
      new THREE.SphereGeometry(60, 20, 12),
      new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, toneMapped: false, fog: false }),
    );
    UW.dome.renderOrder = -999;
    UW.dome.frustumCulled = false;
    scene.add(UW.dome);
    buildBed();
  }
  UW.dome.visible = UW.bed.visible = true;
}
function deepOff() {
  if (!UW.on) return;
  UW.on = false;
  const g = GU,
    s = UW.sv;
  g.uFogA.value.copy(s.A);
  g.uFogB.value.copy(s.B);
  g.uFogD.value = s.D;
  skyMesh.visible = true;
  UW.dome.visible = UW.bed.visible = false;
}
/* silt over rock, only drawn while you are down there */
function buildBed() {
  const N = 61,
    g = new THREE.BufferGeometry(),
    I = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * N * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * N * 3), 3));
  g.setAttribute('aGr', new THREE.BufferAttribute(new Uint8Array(N * N * 4), 4, true));
  for (let j = 0; j < N - 1; j++)
    for (let i = 0; i < N - 1; i++) {
      const a = j * N + i;
      I.push(a, a + N, a + 1, a + 1, a + N, a + N + 1);
    }
  g.setIndex(I);
  const m = (UW.bed = new THREE.Mesh(g, MAT.ground));
  m.frustumCulled = false;
  m.receiveShadow = true;
  m.layers.set(LAYER_NOREF);
  m.renderOrder = 8;
  scene.add(m);
  UW.N = N;
}
function moveBed(x, z) {
  const S = 1.6,
    cx = Math.round(x / S / 3) * S * 3,
    cz = Math.round(z / S / 3) * S * 3;
  if (cx === UW.bx && cz === UW.bz) return;
  UW.bx = cx;
  UW.bz = cz;
  const N = UW.N,
    g = UW.bed.geometry,
    P = g.attributes.position.array,
    M = g.attributes.normal.array,
    G = g.attributes.aGr.array,
    h = (N - 1) / 2;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const k = j * N + i,
        X = cx + (i - h) * S,
        Z = cz + (j - h) * S;
      P[k * 3] = X;
      P[k * 3 + 1] = seaBed(X, Z);
      P[k * 3 + 2] = Z;
      /* one layer everywhere (its number may not change inside a triangle), only darker in hollows and with depth */ G[k * 4] = K.sand;
      G[k * 4 + 1] = (KIT_M[K.sand] / 8) * 255;
      G[k * 4 + 2] =
        (clamp(0.3 + 0.1 * Math.sin(X * 0.31 + Math.sin(Z * 0.23) * 2) * Math.sin(Z * 0.27) + (P[k * 3 + 1] + 7) * 0.05, 0.12, 0.8) * 255) /
        1.6;
    }
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const k = j * N + i,
        a = P[(j * N + Math.min(N - 1, i + 1)) * 3 + 1] - P[(j * N + Math.max(0, i - 1)) * 3 + 1],
        b = P[(Math.min(N - 1, j + 1) * N + i) * 3 + 1] - P[(Math.max(0, j - 1) * N + i) * 3 + 1],
        l = Math.hypot(a, 2 * S, b);
      M[k * 3] = -a / l;
      M[k * 3 + 1] = (2 * S) / l;
      M[k * 3 + 2] = -b / l;
    }
  for (const n of ['position', 'normal', 'aGr']) g.attributes[n].needsUpdate = true;
}
const _uwC = new C3();
/* called just before the picture is taken */
function underLens(dt, u) {
  const C = camera.position,
    w = seaY(C.x, C.z),
    below = C.y < w - 0.01 && groundAt(C.x, C.z, C.y) < -0.9 && GAME.on;
  if (below) {
    deepOn();
    const d = w - C.y,
      day = clamp(TODCUR.sunI * 0.3 + 0.1, 0.05, 1.1),
      k = day * Math.exp(-d * 0.12);
    _uwC.setRGB(0.022 * k + 0.001, 0.08 * k + 0.003, 0.074 * k + 0.004);
    GU.uFogA.value.copy(_uwC);
    GU.uFogB.value.copy(_uwC).multiplyScalar(1.35);
    GU.uFogD.value = 0.105 + 0.02 * GU.uRain.value;
    UW.dome.material.color.copy(_uwC);
    UW.dome.position.copy(C);
    moveBed(C.x, C.z);
    LENS.w = 1;
    u.uRainL.value = 0;
    u.uSpeed.value = 0;
  } else if (UW.on) {
    deepOff();
    LENS.w = 1;
    SND.wade(0.7);
  }
}
