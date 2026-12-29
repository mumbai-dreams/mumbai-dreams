/* ============================================================
   11b  PLACES PEOPLE GATHER: lamps, planters and benches on the Gateway plaza, and the crowds that fill each landmark
   ============================================================ */
/* extra lamp posts are appended to the city's lamp list before the light map is baked, so they pool light and glow like the rest */
function addLamps(list) {
  const L = MAP.lamps,
    n = L.n,
    m = list.length,
    grow = (a, k) => {
      const b = new a.constructor(n + m);
      b.set(a.subarray ? a.subarray(0, n) : a);
      list.forEach((q, i) => (b[n + i] = q[k]));
      return b;
    };
  MAP.lamps = { n: n + m, x: grow(L.x, 0), z: grow(L.z, 1), yaw: grow(L.yaw, 2), t: grow(L.t, 3) };
}
const GWY = 0.672,
  gwP = (across, back) => [
    1009 + Math.cos(GWY) * across - Math.sin(GWY) * back,
    1438 - Math.sin(GWY) * across - Math.cos(GWY) * back,
  ]; /* metres across / in front of the Gateway */
function dressPlazas() {
  const l = [];
  for (const b of [34, 60, 86, 112])
    for (const s of [-1, 1]) {
      const [x, z] = gwP(s * 17, b);
      if (inRing(PLAZA, x, z)) l.push([x, z, GWY + PI / 2, 2]);
    }
  for (let i = 0; i < 8; i++) l.push([887.5, 1318 + i * 20.5, 0, 2]);
  for (const [a, b] of [
    [-46, 40],
    [-44, 66],
    [44, 40],
    [42, 14],
    [-40, 12],
    [-44, 92],
  ]) {
    const [x, z] = gwP(a, b);
    if (inRing(PLAZA, x, z)) l.push([x, z, 0, 3]);
  }
  addLamps(l.filter(q => blockAt(q[0], q[1]) >= 0));
}
function buildPlazaDressing() {
  const g = new GB(9000),
    planter = (x, z, yaw, L) => {
      if (!inRing(PLAZA, x, z)) return;
      g.at(x, CURB, z, yaw);
      g.mat(K.stone, 0xe4d6bb, 0.5);
      g.box(-L / 2, 0, -0.75, L / 2, 0.46, 0.75, 'b');
      g.box(-L / 2 - 0.06, 0.46, -0.81, L / 2 + 0.06, 0.54, -0.55);
      g.box(-L / 2 - 0.06, 0.46, 0.55, L / 2 + 0.06, 0.54, 0.81);
      g.box(-L / 2 - 0.06, 0.46, -0.55, -L / 2 + 0.2, 0.54, 0.55);
      g.box(L / 2 - 0.2, 0.46, -0.55, L / 2 + 0.06, 0.54, 0.55);
      g.mat(K.grass, 0x8fae6a, 0.8);
      g.box(-L / 2 + 0.2, 0.4, -0.55, L / 2 - 0.2, 0.5, 0.55, 'b');
      const R = RNG(Math.round(x * 7 + z));
      for (let i = 0; i < L * 3.2; i++) {
        const u = R.r(-L / 2 + 0.35, L / 2 - 0.35),
          v = R.r(-0.36, 0.36),
          s = R.r(0.2, 0.36);
        {
          const b = g.v;
          g.mat(
            K.veg,
            [
              [0.55, 0.72, 0.45],
              [0.66, 0.82, 0.5],
              [0.46, 0.62, 0.38],
            ][i % 3],
            0.7,
          );
          g.ball(u, 0.5, v, s, s * 1.3, 8, 3, VEG.greens, -0.2, i);
          tuft(g, b, g.ox + u * g.cs + v * g.sn, g.oy + 0.5, g.oz - u * g.sn + v * g.cs, 0.2);
        }
        if (i % 3 === 0) {
          g.mat(K.flower, [0xe0457a, 0xf4c23a, 0xf4f0e6][((i % 9) / 3) | 0], 0.6);
          g.dome(u + 0.05, 0.47 + s * 1.22, v, 0.055, 0.05, 7, 3);
        }
      }
      addSolid(x, z, L / 2, 0.8, yaw, CURB + 0.5);
    };
  for (const b of [47, 73, 99])
    for (const s of [-1, 1]) {
      const [x, z] = gwP(s * 17, b);
      planter(x, z, GWY + PI / 2, 7.5);
    }
  /* low bollards that keep cars off the plaza */ for (let i = 0; i < 44; i++) {
    const z = 1306 + i * 3.9;
    if (!inRing(PLAZA, 886, z)) continue;
    g.at(885.6, CURB, z, 0);
    g.mat(K.metal, 0x26302f, 0.45, 0.3);
    g.lathe(
      0,
      0,
      [
        [0.13, 0],
        [0.13, 0.1],
        [0.085, 0.16],
        [0.08, 0.74],
        [0.12, 0.8],
        [0.09, 0.92],
        [0.01, 0.96],
      ],
      8,
    );
  }
  const m = new THREE.Mesh(g.geo(), MAT.kit);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
}
/* ---------- crowds: groups chatting, people taking photos, balloon sellers, strollers ---------- */
const HOT = [
  {
    x: 962,
    z: 1384,
    r: 66,
    n: [28, 56, 92, 140],
    mix: 'tourist',
    face: [1009, 1438],
    ball: 4,
    sell: ['peanut', 'balloon', 'peanut'],
    ok: (x, z) => inRing(PLAZA, x, z) && hyp(x - 1009, z - 1438) > 15,
  },
  { x: 1030, z: -486, r: 46, n: [14, 28, 46, 70], mix: 'station', face: [1090, -516], ball: 1 },
  { x: 258, z: 176, r: 30, n: [10, 20, 34, 52], mix: 'station', face: [258, 120] },
  { x: 690, z: 285, r: 34, n: [8, 16, 28, 40], mix: 'office', face: [690, 270] },
  { x: 1010, z: -1292, r: 36, n: [12, 24, 40, 60], mix: 'bazaar', face: [1018, -1311] },
  {
    x: -1440,
    z: -2215,
    r: 95,
    n: [22, 46, 80, 125],
    mix: 'promenade',
    face: [-1300, -1500],
    ball: 4,
    sell: ['peanut', 'balloon'],
    ok: (x, z) => {
      for (const r of MAP.beach) if (inRing(r, x, z)) return true;
      return false;
    },
  },
  {
    x: -98,
    z: -190,
    r: 60,
    n: [10, 20, 34, 48],
    mix: 'promenade',
    face: [-400, 200],
    ball: 1,
    ok: (x, z) => {
      const d = distToDrive(x, z),
        b = blockAt(x, z);
      return b >= 0 && b < medOff && seaSide(x, z) && d > 9 && d < 15.5;
    },
  },
];
const hotOK = (h, x, z) =>
  (h.ok
    ? h.ok(x, z)
    : (() => {
        const b = blockAt(x, z);
        return b >= 0 && b < medOff && MAP.btype[b] !== 1;
      })()) && !distSolid(x, z, 0.45);
function hotSpot(h, tries = 14) {
  for (let i = 0; i < tries; i++) {
    const a = rng() * TAU,
      r = Math.sqrt(rng()) * h.r,
      x = h.x + Math.sin(a) * r,
      z = h.z + Math.cos(a) * r;
    if (hotOK(h, x, z)) return [x, z];
  }
  return null;
}
function hotPerson(h, x, z, yaw, st, role, o) {
  if (distSolid(x, z, 0.3) || crowded(x, z, 0.48)) return null;
  const R = RNG(rng() * 1e9),
    p = newPerson(R, role || drawMix(R, h.mix || 'tourist'), x, groundAt(x, z, 0.5), z, yaw);
  Object.assign(p, {
    hot: h,
    st,
    mode: 'stand',
    hp: 30,
    tm: 1e9,
    onWalk: true,
    wsp: p.o.pace ? R.r(p.o.pace[0], p.o.pace[1]) * 0.92 : 1 + rng() * 0.5,
    b: Math.max(0, blockAt(x, z)),
    rt: 0,
    dir: 1,
    ins: 1.4,
    dl: 0,
    nth: 1,
  });
  if (o) Object.assign(p.o, o);
  if (!p.o.hold && !p.o.ball && R.b(0.6)) p.ub = R.p(UMBS);
  if (p.ub && WX.rain > 0.15) p.o.umb = p.ub;
  return addPed(p);
}
/* drop what is carried, for poses that need both hands */
const freeHands = p => {
  if (p && p.o.hold && !p.o.ball) {
    p.o.g = p.o.g.filter(g => !g[4]);
    p.o.hold = null;
  }
  return p;
};
function spawnGroup(h, px, pz, minD) {
  const s = hotSpot(h);
  if (!s) return 0;
  const [x, z] = s,
    d = hyp(x - px, z - pz);
  if (d < minD || d > 118 || (minD > 20 && !goneFrom(x, z, d))) return 0;
  const R = rng(),
    RR = RNG(rng() * 1e9),
    toF = h.face ? Math.atan2(h.face[0] - x, h.face[1] - z) : R * TAU,
    n0 = PEDS.length;
  if (h.ball && PEDS.filter(p => p.hot === h && p.fixed).length < h.ball) {
    const ro = RR.p(h.sell || ['balloon']),
      p = hotPerson(h, x, z, toF + PI + (rng() - 0.5), 'idle', ro);
    if (p) {
      p.fixed = 1;
      p.ub = null;
      p.o.umb = null;
      if (rng() < 0.6) freeHands(hotPerson(h, x + Math.sin(p.yaw) * 1.05, z + Math.cos(p.yaw) * 1.05, p.yaw + PI, 'talk'));
    }
  } else if (R < 0.24 && h.face) {
    /* photo: one person holds the phone up, the friends pose with the landmark behind them */ const k = 1 + ((rng() * 3) | 0),
      D = 2.6,
      a = freeHands(hotPerson(h, x, z, toF, 'photo', RR.p(['tourist', 'student', 'modern', 'man', 'studentF', 'suit'])));
    if (a) {
      a.o.phone = 1;
      a.ub = null;
      a.o.umb = null;
      const P = PARTY[a.role] || ['tourist'];
      for (let i = 0; i < k; i++) {
        const o = (i - (k - 1) / 2) * 0.62;
        freeHands(
          hotPerson(
            h,
            x + Math.sin(toF) * D + Math.cos(toF) * o,
            z + Math.cos(toF) * D - Math.sin(toF) * o,
            toF + PI + (rng() - 0.5) * 0.2,
            i % 2 ? 'idle' : 'pose',
            RR.p(P),
          ),
        );
      }
    }
  } else if (R < 0.6) {
    /* a circle of friends, or a family looking up at it all */ const k = 2 + ((rng() * 3.4) | 0),
      r0 = 0.4 + k * 0.085,
      a0 = rng() * TAU,
      ro = drawMix(RR, h.mix || 'tourist'),
      P = PARTY[ro] || [ro],
      G = { n: k, who: 0, t: 2 };
    for (let i = 0; i < k; i++) {
      const a = a0 + (i / k) * TAU,
        p = hotPerson(h, x + Math.sin(a) * r0, z + Math.cos(a) * r0, a + PI, 'idle', i ? RR.p(P) : ro);
      if (p) {
        p.grp = G;
        p.gi = i;
      }
    }
  } else {
    /* strolling, alone or two and three abreast */ const ro = drawMix(RR, h.mix || 'tourist'),
      p = hotPerson(h, x, z, rng() * TAU, 'walk', ro);
    if (p) {
      p.free = true;
      p.tm = 0;
      const P = PARTY[ro];
      if (P && rng() < 0.6)
        for (let i = 1; i < (rng() < 0.7 ? 2 : 3); i++) {
          const q = hotPerson(
            h,
            x + Math.cos(p.yaw) * 0.66 * (i & 1 ? 1 : -1),
            z - Math.sin(p.yaw) * 0.66 * (i & 1 ? 1 : -1),
            p.yaw,
            'walk',
            RR.p(P),
          );
          if (q) {
            q.lead = p;
            q.side = i & 1 ? 1 : -1;
            q.wsp = p.wsp = Math.min(p.wsp, q.wsp);
          }
        }
    }
  }
  return PEDS.length - n0;
}
function hotAI(p, dt) {
  p.dl = (p.dl || 0) + dt;
  const cx = camera.position.x - p.x,
    cz = camera.position.z - p.z,
    d2 = cx * cx + cz * cz;
  if ((FN + p.id) % (p.mode === 'stand' ? 4 : d2 < 2500 ? 1 : 3) !== 0) return;
  dt = Math.min(p.dl, 0.25);
  p.dl = 0;
  brolly(p);
  let l = p.lead;
  if (l && (l.gone || l.mode === 'flee' || l.st === 'down' || l.hot !== p.hot)) {
    l = p.lead = null;
    p.free = true;
    p.tm = 1;
  }
  const apart = () =>
    around(p.x, p.z, 0.62, (q, ex, ez, e) => {
      if (q === p || e < 1e-6) return;
      const r = Math.sqrt(e),
        k = ((0.6 - r) / r) * 0.5;
      if (k > 0) {
        p.x -= ex * k;
        p.z -= ez * k;
      }
    });
  if (l) {
    /* beside a friend */ const s = Math.sin(l.yaw),
      c = Math.cos(l.yaw),
      tx = l.x + c * 0.64 * p.side - s * 0.06,
      tz = l.z - s * 0.64 * p.side - c * 0.06,
      ex = tx - p.x,
      ez = tz - p.z,
      e = hyp(ex, ez),
      going = l.mode === 'roam';
    p.mode = going ? 'roam' : 'stand';
    p.st = going ? 'walk' : l.st === 'photo' ? 'idle' : (p.id + (GAME.t >> 2)) % 3 ? 'listen' : 'talk';
    p.sp = damp(p.sp, going ? clamp(l.sp + (e - 0.1) * 1.2, 0, l.wsp * 1.7) : e > 0.3 ? 0.8 : 0, 5, dt);
    if (e > 0.04 && p.sp > 0.02) {
      const f = Math.min(1, (p.sp * dt) / e + (going ? dt * 1.5 : 0));
      p.x += ex * f;
      p.z += ez * f;
      pushOut(p, 0.28);
    }
    p.yaw = dampA(p.yaw, going ? l.yaw : Math.atan2(l.x - p.x, l.z - p.z) * 1, 4, dt);
    apart();
    return;
  }
  if (p.mode === 'stand') {
    p.sp = 0;
    const G = p.grp;
    if (G) {
      G.t -= dt / G.n;
      if (G.t < 0) {
        G.t = 2 + rng() * 5;
        G.who = Math.floor(rng() * G.n);
      }
      p.st = G.who === p.gi ? 'talk' : (p.id + G.who) % 3 ? 'listen' : 'idle';
    }
    p.tm -= dt;
    if (p.tm < 0 && p.free) {
      const s = hotSpot(p.hot);
      if (s) {
        p.tx = s[0];
        p.tz = s[1];
        p.mode = 'roam';
        p.st = 'walk';
        p.rtm = 0;
      } else p.tm = 3;
    }
    return;
  }
  const dx = p.tx - p.x,
    dz = p.tz - p.z,
    d = hyp(dx, dz);
  let want = p.wsp,
    sd = 0;
  const fx = Math.sin(p.yaw),
    fz = Math.cos(p.yaw);
  around(p.x + fx * 0.9, p.z + fz * 0.9, 1.1, (q, ex, ez) => {
    if (q === p || q.lead === p) return;
    ex += fx * 0.9;
    ez += fz * 0.9;
    const f = ex * fx + ez * fz,
      a = ex * fz - ez * fx;
    if (f > 0.1 && Math.abs(a) < 0.5) {
      sd += a > 0 ? -1 : 1;
      if (f < 0.75) want *= 0.5;
    }
  });
  p.sp = damp(p.sp, want, 4, dt);
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz) - clamp(sd, -1, 1) * 0.7 * -1, 4, dt);
  p.x += Math.sin(p.yaw) * p.sp * dt;
  p.z += Math.cos(p.yaw) * p.sp * dt;
  pushOut(p, 0.32);
  p.rtm += dt;
  apart();
  if (!hotOK(p.hot, p.x, p.z)) {
    p.x -= Math.sin(p.yaw) * p.sp * dt * 1.5;
    p.z -= Math.cos(p.yaw) * p.sp * dt * 1.5;
    p.rtm += dt * 6;
  }
  if (d < 0.7 || p.rtm > 60) {
    p.mode = 'stand';
    p.tm = 3 + rng() * 11;
    const r = rng();
    if (p.hot.face && r < 0.5) {
      p.yaw = Math.atan2(p.hot.face[0] - p.x, p.hot.face[1] - p.z);
      p.st = r < 0.22 && !p.o.hold && !p.o.umb ? 'photo' : 'idle';
      if (p.st === 'photo') p.o.phone = 1;
    } else p.st = 'idle';
  }
}
function populateHot(px, pz, first) {
  for (const h of HOT) {
    if (hyp(h.x - px, h.z - pz) > h.r + 95) continue;
    let n = 0;
    for (const p of PEDS) if (p.hot === h) n++;
    const w = h.n[Q.level] * tune.crowd * share(h.mix || 'tourist') * (1 - 0.5 * WX.rain);
    for (let i = 0; i < (first ? 420 : 8) && n < w; i++) n += spawnGroup(h, px, pz, first ? 4 : 48);
  }
}
