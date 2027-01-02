/* ============================================================
   14r  FESTIVALS: a calendar of the game's own days, and what the city does on them. Ganeshotsav with pandals and the last procession to the sea, Navratri with
        garba, Diwali with lamps, rangoli and fireworks, Holi with colour, the evenings of Eid with lights. Nothing here closes a street
   festPick('auto' | 'off' | 'ganesh' | 'navratri' | 'diwali' | 'holi' | 'eid')   from the settings page, a mission or a test
   FEST.k = what is on today ('' = nothing), FEST.lit = it is the hour for it
   ============================================================ */
const FDEF = {
  ganesh: {
    n: 'Ganeshotsav',
    d: 'गणेशोत्सव',
    say: 'Pandals in Girgaon, Khetwadi, Fort and Colaba. The last procession goes to Chowpatty.',
    best: 18.2,
    on: h => h > 7 && h < 23.6,
  },
  navratri: { n: 'Navratri', d: 'नवरात्री', say: 'Garba on the open grounds after dark.', best: 20.1, on: h => h > 18.7 || h < 0.8 },
  diwali: {
    n: 'Diwali',
    d: 'दिवाळी',
    say: 'Lamps at every door. Marine Drive has the best view of the sky.',
    best: 19.3,
    on: h => h > 17.7 || h < 1,
  },
  holi: { n: 'Holi', d: 'होळी', say: 'Colours until the afternoon. Nobody goes home clean.', best: 10.2, on: h => h > 8 && h < 15.2 },
  eid: { n: 'Eid', d: 'ईद', say: 'Lights and sweets around Masjid Bunder and Pydhonie.', best: 19.7, on: h => h > 17.7 || h < 1 },
};
/* fourteen game days, over and over; the first evening is an ordinary one */
const FESTCAL = ['', 'ganesh', 'ganesh', '', 'navratri', 'navratri', '', 'diwali', 'diwali', '', 'holi', '', 'eid', ''];
const FEST = {
  old: [],
  later: [],
  veil: false,
  soft: false,
  pick: 'auto',
  day: 0,
  h: null,
  k: '',
  lit: false,
  set: {},
  live: [],
  sc: [],
  solid: [],
  hub: [],
  co: null,
  t: 0,
  clock: 0,
  T: 1.16 /* one round of the drums: ten of them fit exactly into the men's quiet clip of 11.6 s, see beatClip */,
  play: true,
  band: [],
  march: null,
  sky: null,
  crack: [],
  ring: [],
  n: 0,
};
const festToday = () => (FEST.pick === 'off' ? '' : FEST.pick !== 'auto' ? FEST.pick : FESTCAL[FEST.day % FESTCAL.length]);

/* ---------- where: open ground beside a street, looking at it. hw = half the width it needs, z0..z1 = behind and in front ---------- */
function openSpot(cx, cz, hw, z0, z1, R = 300, o_ = {}) {
  let best = null,
    bs = 1e9;
  const o = {};
  for (let r = 0; r < R; r += 9) {
    if (best && r > bs + 40) break;
    const n = Math.max(1, Math.round((r * TAU) / 14));
    for (let i = 0; i < n; i++) {
      const x = cx + Math.cos((i / n) * TAU) * r,
        z = cz + Math.sin((i / n) * TAU) * r,
        b = blockAt(x, z);
      if (b < 0 || b >= medOff || MAP.btype[b] === 1 || FEST.hub.some(q => hyp(q.x - x, q.z - z) < (o_.apart || 30))) continue;
      const e = nearestEdge(x, z, 30, q => q.cls < 6);
      if (!e) continue;
      edgeAt(e.e, e.s, o);
      const dx = o.x - x,
        dz = o.z - z,
        l = hyp(dx, dz);
      if (l < e.e.hw + z1 - 1.2 || l > e.e.hw + z1 + (o_.deep || 4) || MAP.infill.some(r => inRing(r, x, z))) continue;
      const yaw = Math.atan2(dx, dz),
        c = Math.cos(yaw),
        s = Math.sin(yaw);
      let ok = true;
      for (let u = -hw; u <= hw && ok; u += 0.9)
        for (let v = z0; v <= z1 && ok; v += 0.9) {
          const X = x + c * u + s * v,
            Z = z - s * u + c * v;
          if (blockAt(X, Z) !== b || blockedAt(X, Z, 0.35)) ok = false;
        }
      if (!ok) continue;
      const sc = r + Math.abs(l - e.e.hw - z1) * 2;
      if (sc < bs) {
        bs = sc;
        best = { x, z, yaw, b, e: e.e };
      }
    }
  }
  return best;
}
/* ---------- decorations: each kind is one instanced set, fine near you and plain further off ---------- */
/* big models come in parts (FGEO[n].co), so that no single frame has to wait for them */ function* festGeo(n, lo) {
  const g = new GB(lo ? 3000 : 9000);
  g.lo = lo;
  if (FGEO[n].co) yield* FGEO[n].co(g);
  else FGEO[n](g);
  yield;
  return g.geo();
}
function* festSet(n, max, rn, rf, o = {}) {
  {
    const k = [0.55, 0.75, 1, 1.15][Q.level];
    rf = Math.max(rn + 8, rf * k);
    max = Math.round(max * (k < 1 ? k : 1));
  }
  let S = FEST.set[n];
  if (!S) {
    const G = [];
    for (const lo of [0, 1]) {
      G.push(yield* festGeo(n, lo));
      yield;
    }
    const mk = (lo, a, b, m) => new Scatter([{ geo: G[lo], mat: MAT.kit, cast: !!o.cast && !lo }], m, a, b);
    S = FEST.set[n] = {
      a: mk(0, 0, rn, o.near || Math.min(max, 60)),
      b: mk(1, rn, rf, max),
      n: 0,
      add(...q) {
        if (FEST.veil && !unseenAt(q[0], q[2], 150)) {
          FEST.later.push([this, q]);
          return;
        }
        this.a.add(...q);
        this.b.add(...q);
        this.n++;
      },
    };
  } else
    for (const q of [S.a, S.b]) {
      FEST.old = FEST.old.filter(o => o !== S);
      q.g = new Grid(40);
      q.mats.n = 0;
      q.n = 0;
      q.dirty = true;
      S.n = 0;
    }
  FEST.live.push(S);
  return S;
}
/* what is known about a pavement is found out again */ const festPave = q => {
  const b = blockAt(q.x, q.z),
    w = b >= 0 && PAVE.get(b);
  if (w) w.k.fill(0);
};
/* when the calendar turns, nothing appears or vanishes before the player's eyes: new things wait in FEST.later until nobody looks their way, old ones leave in the same manner */
const festHide = S => {
  for (const q of [S.a, S.b])
    for (const p of q.parts) {
      p.visible = false;
      p.count = 0;
    }
};
function festVeil() {
  const L = FEST.later,
    hit = new Set();
  for (let i = L.length - 1, n = 0; i >= 0 && n < 120; i--) {
    const [S, q] = L[i];
    if (!unseenAt(q[0], q[2], 150)) continue;
    S.a.add(...q);
    S.b.add(...q);
    S.n++;
    hit.add(S);
    L[i] = L[L.length - 1];
    L.pop();
    n++;
  }
  for (const S of hit) S.a.dirty = S.b.dirty = true;
  FEST.old = FEST.old.filter(S => {
    const A = S.a.mats.a,
      B = S.b.mats.a;
    let left = 0,
      ch = false;
    for (let i = 0; i < S.a.n; i++) {
      const o = i * 16;
      if (!A[o] && !A[o + 2] && !A[o + 5]) continue;
      if (unseenAt(A[o + 12], A[o + 14], 150)) {
        A.fill(0, o, o + 12);
        B.fill(0, o, o + 12);
        ch = true;
      } else left++;
    }
    if (ch) S.a.dirty = S.b.dirty = true;
    if (!left) festHide(S);
    return left > 0;
  });
}
function festClear(soft) {
  if (soft) FEST.old.push(...FEST.live);
  else {
    FEST.live.forEach(festHide);
    FEST.old.forEach(festHide);
    FEST.old.length = 0;
  }
  FEST.later.length = 0;
  FEST.live.length = 0;
  for (const i of FEST.solid) SOLID.x[i] = SOLID.z[i] = 1e7;
  FEST.solid.length = 0;
  for (const q of FEST.hub) festPave(q);
  if (CROWD.scenes) CROWD.scenes = CROWD.scenes.filter(s => !s.fest);
  for (const p of PEDS)
    if (p.sc && p.sc.fest) {
      p.sc = null;
      p.fix = 0;
      p.ho = p.act = null;
      p.tm = rng() * 7;
      if (p.brain && p.brain.fest) p.brain = null;
    }
  CROWD.goods = CROWD.goods.filter(g => !g.fest);
  FEST.hub.length = FEST.crack.length = FEST.ring.length = 0;
  if (FEST.banner && !soft) FEST.banner.count = 0;
  marchEnd();
}
{
  const f = updateScatter;
  updateScatter = function (x, z, force) {
    f(x, z, force);
    for (const L of [FEST.live, FEST.old])
      for (const S of L) {
        S.a.update(x, z, force);
        S.b.update(x, z, force);
      }
  };
}
/* house fronts round a place: fn(i, x, z on the wall at half width u, yaw, building info) */
function* festFronts(cx, cz, R, fn) {
  let k = 0;
  for (let i = 0; i < MAP.nb; i++) {
    if (Math.abs(MAP.bx[i] - cx) > R || Math.abs(MAP.bz[i] - cz) > R || hyp(MAP.bx[i] - cx, MAP.bz[i] - cz) > R) continue;
    const b = bInfo(i),
      s = Math.sin(b.yaw),
      c = Math.cos(b.yaw),
      at = (u, v) => [b.x + c * u + s * (b.d / 2 + v), b.z - s * u + c * (b.d / 2 + v)];
    fn(i, b, at);
    if ((++k & 63) === 0) yield;
  }
}
/* ropes across the lanes: from wall to wall where the houses stand close */
function* festAcross(S, cx, cz, R, step, y = 6.1) {
  const o = {};
  for (const e of MAP.edges) {
    if (e.cls > 4 || e.cls < 2 || e.quay || e.len < 16) continue;
    edgeAt(e, e.len / 2, o);
    if (hyp(o.x - cx, o.z - cz) > R) continue;
    for (let s = 7; s < e.len - 6; s += step) {
      edgeAt(e, s, o);
      const side = d => {
          for (let q = e.hw; q < 11; q += 0.5) {
            const x = o.x + o.dz * d * q,
              z = o.z - o.dx * d * q;
            if (distSolid(x, z, 0.25)) return q;
          }
          return 0;
        },
        a = side(1),
        b = side(-1);
      if (!a || !b) continue;
      const m = (a - b) / 2,
        w = a + b;
      S.add(o.x + o.dz * m, y + hash(e.i * 9 + s) * 0.6, o.z - o.dx * m, Math.atan2(o.dx, o.dz), w / 8, 0, 0, 1);
    }
    yield;
  }
}

/* ---------- setting the city up for one of them, a little each frame ---------- */
const FPLACE = {
  ganesh: [
    ['Khetwadi', 100, -2380],
    ['Girgaon', -200, -1850],
    ['Kalbadevi', 560, -1650],
    ['Charni Road', -640, -1800],
    ['Fort', 880, 120],
    ['Colaba', 560, 1760],
    ['Dhobi Talao', 420, -1000],
  ],
  navratri: [
    ['Oval Maidan', 420, 560],
    ['Charni Road', -640, -1800],
    ['Marine Lines', 0, -860],
    ['Khetwadi', 100, -2380],
  ],
  eid: [
    ['Masjid Bunder', 1400, -2050],
    ['Pydhonie', 820, -2080],
  ],
  holi: [
    ['Girgaon', -200, -1850],
    ['Khetwadi', 100, -2380],
    ['Kalbadevi', 560, -1650],
    ['Colaba', 560, 1760],
    ['Opera House', -1050, -2420],
    ['Fort', 880, 120],
    ['Dhobi Talao', 420, -1000],
  ],
  diwali: [
    ['Marine Drive', -110, -420],
    ['Girgaon', -200, -1850],
    ['Kalbadevi', 560, -1650],
    ['Khetwadi', 100, -2380],
    ['Colaba', 560, 1760],
    ['Fort', 880, 120],
    ['Dhobi Talao', 420, -1000],
    ['Opera House', -1050, -2420],
  ],
};
const scene_ = (k, x, z, yaw, o) => {
  const s = Object.assign({ k, x, z, yaw, n: 0, made: 0, fest: 1 }, o);
  FEST.sc.push(s);
  return s;
};
function* festBuild(k) {
  FEST.sc = [];
  const P = FPLACE[k];
  if (k === 'ganesh') {
    const M = yield* festSet('mandap', 8, 55, 190, { cast: true, near: 2 });
    yield;
    const T = yield* festSet('toran', 260, 26, 70),
      A = yield* festSet('across', 200, 40, 120),
      L = yield* festSet('ladi0', 420, 34, 120);
    yield;
    for (const [n, x, z] of P) {
      const q = openSpot(x, z, 3.0, -2.2, 5.4);
      yield;
      if (!q) continue;
      q.n = n;
      FEST.hub.push(q);
      const s = Math.sin(q.yaw),
        c = Math.cos(q.yaw);
      M.add(q.x, CURB, q.z, q.yaw);
      FEST.solid.push(addSolid(q.x + s * -0.55, q.z + c * -0.55, 2.4, 1.28, q.yaw, 1e3));
      for (const u of [-2.4, 2.4]) FEST.solid.push(addPost(q.x + c * u + s * 1.35, q.z - s * u + c * 1.35, 0.1, 4));
      scene_('f_aarti', q.x, q.z, q.yaw);
      scene_('f_band', q.x, q.z, q.yaw);
    }
    for (const q of FEST.hub) {
      yield* festAcross(A, q.x, q.z, 125, 11);
      yield* festFronts(q.x, q.z, 105, (i, b, at) => {
        const h = hash(i * 31 + 7);
        if (b.fg & 32 && h < 0.55 && b.w > 3) {
          const [x, z] = at(0, 0.16);
          T.add(x, CURB + 2.55, z, b.yaw, Math.min(1.25, (b.w - 0.4) / 2.4));
        }
        if (h > 0.72 && b.fl > 1)
          for (let u = -b.w / 2 + 0.8; u < b.w / 2 - 0.5; u += 1.25) {
            const [x, z] = at(u, 0.22);
            L.add(x, Math.min(b.H - 0.2, b.gh + b.fh * 1.9), z, b.yaw);
          }
      });
    }
    festBanner('गणपती बाप्पा मोरया', '#8a1020', '#ffd34a', FEST.hub);
  } else if (k === 'diwali') {
    const D = yield* festSet('diya', 420, 24, 62, { near: 90 }),
      K_ = [yield* festSet('kand0', 220, 34, 130), yield* festSet('kand1', 220, 34, 130), yield* festSet('kand2', 220, 34, 130)],
      L = [yield* festSet('ladi0', 800, 34, 125), yield* festSet('ladi1', 700, 34, 125)],
      R = [yield* festSet('rang0', 90, 26, 60), yield* festSet('rang1', 90, 26, 60), yield* festSet('rang2', 90, 26, 60)],
      T = yield* festSet('toran', 260, 26, 70);
    yield;
    for (let v = 3; v < 9; v++) R.push(yield* festSet('rang' + v, 40, 26, 60));
    FEST.rang = [];
    for (let i = 0, q = 0; i < MAP.nb; i++) {
      const zn = MAP.bzn[i];
      if (zn === ZN.dock || zn === ZN.ballard) continue;
      const b = bInfo(i),
        h = hash(i * 31 + 7),
        g = hash(i * 17 + 3),
        office = zn === ZN.nariman || (zn === ZN.fort && b.fl > 4),
        s = Math.sin(b.yaw),
        c = Math.cos(b.yaw),
        at = (u, v) => [b.x + c * u + s * (b.d / 2 + v), b.z - s * u + c * (b.d / 2 + v)];
      if (h < (office ? 0.3 : 0.42) && b.fl > 1)
        for (let u = -b.w / 2 + 0.8; u < b.w / 2 - 0.5; u += 1.25) {
          const [x, z] = at(u, 0.22);
          L[g < 0.55 ? 0 : 1].add(x, Math.min(b.H - 0.2, b.gh + b.fh * (1.9 + (i & 1))), z, b.yaw);
        }
      if (!office && g < 0.62 && b.w > 4.4) {
        const [x, z] = at((hash(i * 5) - 0.5) * Math.max(0, b.w - 4), 0.75);
        K_[i % 3].add(x, b.gh + CURB + 0.05, z, b.yaw, 0.95);
      }
      if (!office && h > 0.3 && b.w > 3)
        for (let u = -b.w / 2 + 1.1; u < b.w / 2 - 0.9; u += 2.1) {
          const [x, z] = at(u, 0.17);
          D.add(x, blockAt(x, z) >= 0 ? CURB + 0.004 : 0.004, z, b.yaw);
        }
      if (b.fg & 32 && h > 0.5 && b.w > 3) {
        const [x, z] = at(0, 0.16);
        T.add(x, CURB + 2.55, z, b.yaw, Math.min(1.25, (b.w - 0.4) / 2.4));
      }
      if (!office && h > 0.6 && !(b.fg & 64)) {
        const [x, z] = at((g - 0.5) * b.w * 0.4, 1.05),
          bl = blockAt(x, z);
        if (bl >= 0 && bl < medOff && !distSolid(x, z, 0.55)) {
          R[i % R.length].add(x, CURB + 0.003, z, b.yaw + g, 0.82 + 0.25 * g);
          FEST.rang.push([x, z, bl]);
        }
      }
      if ((++q & 255) === 0) yield;
    }
    for (const [n, x, z] of P) {
      for (let j = 0; j < 3; j++) {
        const q = n === 'Marine Drive' ? null : openSpot(x + (j - 1) * 70, z + (j & 1) * 60, 1.8, -1.2, 3.2, 160, { apart: 45 });
        yield;
        if (q) {
          q.n = n;
          FEST.hub.push(q);
          scene_('f_crack', q.x, q.z, q.yaw);
        }
      }
    }
    /* on the sea front, on the wide walk itself */ for (const [x, z] of [
      [-110, -180],
      [-116, -420],
      [-150, -700],
      [-330, 250],
    ]) {
      const q = sidewalkNear(x, z, 60),
        e = nearestEdge(q[0], q[1], 40, e => e.cls < 2);
      if (e) {
        const o = edgeAt(e.e, e.s, {});
        FEST.hub.push({ x: q[0], z: q[1], n: 'Marine Drive' });
        scene_('f_crack', q[0], q[1], Math.atan2(q[0] - o.x, q[1] - o.z), { sea: 1 });
      }
    }
  } else if (k === 'eid') {
    const A = yield* festSet('chand', 90, 45, 150),
      B = yield* festSet('across', 200, 40, 120),
      L = yield* festSet('ladi2', 520, 34, 130);
    yield;
    for (const [n, x, z] of P) {
      yield* festAcross(A, x, z, 210, 21, 6.0);
      yield* festAcross(B, x, z, 210, 21, 6.6);
      yield* festFronts(x, z, 210, (i, b, at) => {
        if (hash(i * 31 + 7) < 0.5 && b.fl > 1)
          for (let u = -b.w / 2 + 0.8; u < b.w / 2 - 0.5; u += 1.25) {
            const [X, Z] = at(u, 0.22);
            L.add(X, Math.min(b.H - 0.2, b.gh + b.fh * 1.9), Z, b.yaw);
          }
      });
      for (let j = 0; j < 4; j++) {
        const q = openSpot(x + [0, 90, -90, 30][j], z + [0, 40, -30, -110][j], 1.8, -1.2, 3.0, 170, { apart: 40 });
        yield;
        if (q) {
          q.n = n;
          FEST.hub.push(q);
          scene_('f_eid', q.x, q.z, q.yaw);
        }
      }
    }
  } else if (k === 'navratri') {
    const G = yield* festSet('garbo', 8, 40, 150, { cast: true }),
      B = yield* festSet('across', 200, 40, 120),
      L = yield* festSet('ladi1', 420, 34, 120);
    yield;
    for (const [n, x, z] of P) {
      const q = openSpot(x, z, 7.6, -7.6, 7.6, 330, { deep: 14 });
      yield;
      if (!q) continue;
      q.n = n;
      FEST.hub.push(q);
      G.add(q.x, CURB, q.z, q.yaw);
      FEST.solid.push(addSolid(q.x, q.z, 0.6, 0.58, q.yaw, 1.4));
      /* eight ropes of bulbs from a ring of poles to the middle */ for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2,
          r = 4.1;
        B.add(q.x + Math.sin(a) * r, 5.2, q.z + Math.cos(a) * r, a - PI / 2, 1.0);
      }
      scene_('f_garba', q.x, q.z, q.yaw);
      yield* festFronts(q.x, q.z, 90, (i, b, at) => {
        if (hash(i * 31 + 7) < 0.4 && b.fl > 1)
          for (let u = -b.w / 2 + 0.8; u < b.w / 2 - 0.5; u += 1.25) {
            const [X, Z] = at(u, 0.22);
            L.add(X, Math.min(b.H - 0.2, b.gh + b.fh * 1.9), Z, b.yaw);
          }
      });
    }
  } else if (k === 'holi') {
    const B = yield* festSet('across', 200, 40, 120);
    yield;
    for (const [n, x, z] of P) {
      yield* festAcross(B, x, z, 110, 16);
      for (let j = 0; j < 4; j++) {
        const q = openSpot(x + [0, 80, -80, 20][j], z + [0, 50, -40, -100][j], 2.6, -2.2, 3.6, 170, { apart: 36 });
        yield;
        if (q) {
          q.n = n;
          FEST.hub.push(q);
          scene_('f_holi', q.x, q.z, q.yaw, { stall: !j });
        }
      }
    }
  }
  yield;
  if (!CROWD.scenes) buildScenes();
  for (const s of FEST.sc) if (FEST.pick !== 'auto') s.now = 1;
  CROWD.scenes.push(...FEST.sc);
  FEST.n++;
  for (const q of FEST.hub) festPave(q);
}
/* a cloth with words over every pandal, painted once */
function festBanner(txt, bg, fg, H) {
  if (typeof document === 'undefined' || !document.createElement) return;
  const c = cv(1024, 160),
    g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 160);
  g.strokeStyle = fg;
  g.lineWidth = 7;
  g.strokeRect(14, 14, 996, 132);
  g.lineWidth = 2;
  g.strokeRect(26, 26, 972, 108);
  g.fillStyle = fg;
  g.font = '700 92px "Baloo 2"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(txt, 512, 88);
  for (const x of [70, 954])
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.ellipse(x + Math.cos((i / 8) * TAU) * 17, 80 + Math.sin((i / 8) * TAU) * 17, 9, 5, (i / 8) * TAU, 0, TAU);
      g.fill();
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  let m = FEST.banner;
  if (!m) {
    const g = new THREE.PlaneGeometry(4.3, 0.67, 14, 1),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 2.6) + 0.02 * Math.sin(p.getX(i) * 7));
    g.computeVertexNormals();
    m = FEST.banner = new THREE.InstancedMesh(
      g,
      new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, emissive: 0xffffff }),
      12,
    );
    m.frustumCulled = false;
    scene.add(m);
  }
  if (m.material.map) m.material.map.dispose();
  m.material.map = m.material.emissiveMap = t;
  m.material.needsUpdate = true;
  m.count = 0;
  for (const q of H) {
    if (m.count >= 12) break;
    _eu.set(0, q.yaw, 0);
    m.setMatrixAt(
      m.count++,
      _m4.compose(
        _ps.set(q.x + Math.sin(q.yaw) * 1.52, CURB + 4.92, q.z + Math.cos(q.yaw) * 1.52),
        _qt.setFromEuler(_eu),
        _sc.set(1, 1, 1),
      ),
    );
  }
  m.instanceMatrix.needsUpdate = true;
}

/* ---------- hands: drums, cymbals, claps, folded palms, the plate, a sparkler, a handful of colour ---------- */
const beatT = c => (c.cl.v ? c.cl.d / 2 : FEST.T); /* on the march two rounds to a double step */
{
  const hit = (c, T, L) => {
      /* how high the stick is: down at each beat in L (parts of the round), slowly up, quickly down */ const u = wv(c, T);
      let d = 1,
        e = 1;
      for (const q of L) {
        d = Math.min(d, (((q - u) % 1) + 1) % 1);
        e = Math.min(e, (((u - q) % 1) + 1) % 1);
      }
      return Math.sin(PI * Math.pow(e / (e + d || 1), 1.5));
    },
    palms = (c, s) => {
      /* flat against each other at the clap, opening on the way out */ turnHand(c, false, -0.25 * s, 0.62, 0.8, 1, 0.1, 0.35 * s);
      turnHand(c, true, 0.25 * s, 0.62, 0.8, -1, 0.1, 0.35 * s);
    },
    beat = (c, a = 0.035, T = beatT(c) / 2) => {
      c.dip += -a * Math.abs(Math.sin(wv(c, T) * PI));
    };
  Object.assign(HOLD, {
    dholP: {
      fps: 15,
      fr: 1,
      fl: 1,
      pre: c => {
        beat(c, 0.025);
        bendF(-0.05);
        twist(0.1 * Math.sin(wv(c, beatT(c)) * TAU));
      },
      p: c => {
        const r = hit(c, beatT(c), [0, 0.375, 0.75]),
          l = hit(c, beatT(c), [0.25, 0.625, 0.875]);
        Rh(c, -0.385 - 0.1 * r, 1.12 + 0.2 * r, 0.24, -0.9, -0.2, -0.6);
        Lh(c, 0.395 + 0.04 * l, 1.09 + 0.1 * l, 0.24, 0.9, -0.2, -0.6);
      },
    },
    tashaP: {
      fps: 21,
      fr: 1,
      fl: 1,
      pre: c => {
        beat(c, 0.02);
        adj(5, 1, 0, 0, 0.1);
      },
      p: c => {
        const r = hit(c, beatT(c) / 4, [0]),
          l = hit(c, beatT(c) / 4, [0.5]);
        Rh(c, -0.13, 1.1 + 0.13 * r, 0.235, -0.9, -0.4, -0.4);
        Lh(c, 0.13, 1.1 + 0.13 * l, 0.235, 0.9, -0.4, -0.4);
      },
    },
    zanjP: {
      fps: 15,
      fr: 1,
      fl: 1,
      pre: c => {
        beat(c, 0.03);
      },
      p: c => {
        const s = hit(c, beatT(c) / 2, [0]);
        Rh(c, -0.045 - 0.2 * s, 1.2 + 0.1 * s, 0.34, -0.9, -0.6, -0.2);
        Lh(c, 0.045 + 0.2 * s, 1.2 + 0.1 * s, 0.34, 0.9, -0.6, -0.2);
      },
    },
    flagP: {
      fr: 1,
      fl: 1,
      p: c => {
        Rh(c, -0.075, 1.34, 0.25, -0.9, -0.6, -0.2);
        onPole(c, -0.3);
      },
    },
    namas: {
      pre: c => {
        adj(4, 1, 0, 0, 0.1);
        adj(5, 1, 0, 0, 0.14);
      },
      p: c => {
        Rh(c, -0.021, 1.225, 0.185, -1, -0.55, -0.1);
        Lh(c, 0.021, 1.225, 0.185, 1, -0.55, -0.1);
        turnHand(c, false, 0.04, 1, 0.22, 1, 0, 0);
        turnHand(c, true, -0.04, 1, 0.22, -1, 0, 0);
      },
    },
    clapF: {
      fps: 15,
      pre: c => beat(c, 0.02),
      p: c => {
        const s = hit(c, beatT(c) / 2, [0]);
        Rh(c, -0.026 - 0.13 * s, 1.18 + 0.03 * s, 0.27, -0.9, -0.6, -0.2);
        Lh(c, 0.026 + 0.13 * s, 1.18 + 0.03 * s, 0.27, 0.9, -0.6, -0.2);
        palms(c, s);
      },
    },
    aartiP: {
      fr: 1,
      fl: 1,
      p: c => {
        const a = wv(c, 3) * TAU,
          x = 0.1 * Math.sin(a),
          y = 0.09 * Math.cos(a);
        Rh(c, -0.13 + x, 1.2 + y, 0.36, -0.9, -0.8, -0.2);
        Lh(c, 0.13 + x, 1.2 + y, 0.36, 0.9, -0.8, -0.2);
      },
    },
    /* arms up, hips going */ nach: {
      fps: 10,
      pre: c => {
        const u = wv(c, beatT(c)) * TAU;
        beat(c, 0.06);
        adj(0, 0, 0, 1, 0.07 * Math.sin(u));
        twist(0.24 * Math.sin(u));
      },
      p: c => {
        const u = wv(c, beatT(c)) * TAU,
          a = Math.sin(u),
          b = Math.sin(u * 2) * 0.05;
        Rh(c, -0.3 - 0.05 * a, 1.72 + 0.16 * a + b, 0.16, -1, -0.2, -0.2);
        Lh(c, 0.3 - 0.05 * a, 1.72 - 0.16 * a + b, 0.16, 1, -0.2, -0.2);
      },
    },
    nach2: {
      fps: 10,
      fr: 1,
      pre: c => {
        const u = wv(c, beatT(c)) * TAU;
        beat(c, 0.05);
        twist(-0.18 * Math.sin(u));
      },
      p: c => {
        const u = wv(c, beatT(c) / 2) * TAU;
        Rh(c, -0.24, 1.8 + 0.1 * Math.sin(u), 0.2 + 0.05 * Math.cos(u), -1, -0.2, -0.1);
        Lh(c, 0.3, 1.05 + 0.06 * Math.sin(u), 0.16, 1, -0.3, -0.6);
      },
    },
    sparkP: {
      fps: 12,
      fr: 1,
      p: c => {
        const u = wv(c, 1.6) * TAU;
        Rh(c, -0.32 + 0.15 * Math.sin(u), 1.28 + 0.15 * Math.cos(u), 0.46, -0.8, -0.7, -0.3);
      },
    },
    throwP: {
      fps: 12,
      fl: 1,
      pre: c => {
        const s = bump(wv(c, 3.4) * 3.4 - 1.2, 0.9);
        twist(0.45 * s - 0.15);
      },
      p: c => {
        const u = wv(c, 3.4) * 3.4,
          up = smooth(0.5, 1.0, u) * (1 - smooth(1.12, 1.32, u)),
          out = smooth(1.12, 1.3, u) * (1 - smooth(1.7, 2.5, u));
        Rh(
          c,
          lerp(lerp(-0.22, -0.34, up), -0.12, out),
          lerp(lerp(1.02, 1.62, up), 1.42, out),
          lerp(lerp(0.2, -0.16, up), 0.56, out),
          -0.9,
          -0.4,
          -0.4,
        );
        Lh(c, 0.2, 1.06, 0.28, 0.9, -0.8, -0.2);
      },
    },
    pichP: {
      fr: 1,
      fl: 1,
      p: c => {
        const s = bump(wv(c, 3) * 3 - 1.2, 0.8);
        Rh(c, -0.13, 1.13, 0.1 + 0.11 * s, -0.9, -0.5, -0.5);
        onPole(c, 0.075, 0.9, -0.7, -0.2, 0, 0.335);
      },
    },
    garbaP: {
      fps: 15,
      pre: c => {
        const u = wv(c, beatT(c)) * TAU;
        beat(c, 0.045);
        twist(0.38 * Math.sin(u));
      },
      p: c => {
        const u = wv(c, beatT(c)),
          s = hit(c, beatT(c), [0]),
          lo = 0.5 - 0.5 * Math.cos(u * TAU);
        Rh(c, -0.026 - 0.21 * s, lerp(1.02, 1.4, lo) + 0.05 * s, 0.29, -0.9, -0.5, -0.2);
        Lh(c, 0.026 + 0.21 * s, lerp(1.02, 1.4, lo) + 0.05 * s, 0.29, 0.9, -0.5, -0.2);
        palms(c, s);
      },
    },
    garbaD: {
      fps: 15,
      fr: 1,
      fl: 1,
      pre: c => {
        const u = wv(c, beatT(c)) * TAU;
        beat(c, 0.045);
        twist(0.34 * Math.sin(u));
      },
      p: c => {
        const s = hit(c, beatT(c) / 2, [0]);
        Rh(c, -0.13 - 0.14 * s, 1.3 + 0.2 * s, 0.34, -0.9, -0.4, -0.2);
        Lh(c, 0.13 + 0.14 * s, 1.3 + 0.2 * s, 0.34, 0.9, -0.4, -0.2);
      },
    },
    gale: {
      pre: c => bendF(0.1),
      p: c => {
        Rh(c, -0.1, 1.16, 0.4, -0.9, -0.4, 0.1);
        Lh(c, 0.15, 1.38, 0.38, 0.9, -0.4, 0.1);
      },
    },
  });
  for (const k of [
    'dholP',
    'tashaP',
    'zanjP',
    'flagP',
    'namas',
    'clapF',
    'aartiP',
    'nach',
    'nach2',
    'sparkP',
    'throwP',
    'pichP',
    'garbaP',
    'garbaD',
    'gale',
  ])
    SEATH.add(k);
}
/* how far somebody is through a movement that lasts about T seconds, 0..1, the same as his hands see it */
const phaseOf = (p, T) => {
    const l = p.cl;
    if (!l || !l.d) return 0;
    const u = (l.v ? p.ph : (((p.ct % l.d) + l.d) % l.d) / l.d) * Math.max(1, Math.round(l.d / T));
    return u - Math.floor(u);
  },
  beatClip = p => (p.o.k === 'f' ? 13 / 11 / FEST.T : 1);

/* ---------- who comes: dressed for the day ---------- */
const FSAFF = vivid('e8761a dc6a14 f0871e'),
  FKUM = hexes('f4efe2 efe8d6 f0e4c8 e9dfe6'),
  FBRIGHT = 'c8206a d8461e 1f8a5a 6a2ab0 e0a018 1f6ab0 b01e2e 0f8a8a 8a2252 b8651e 35603a 7a1f30'.split(' ').map(h => {
    /* festive, but dyed cloth and not paint */ const a = washed(h),
      b = srgb('#' + h);
    return a.map((v, i) => (v * 0.72 + b[i] * 0.28) * 0.92);
  });
const festMan = R => {
  const o = ROLE.kurta(R);
  o.shirt = R.p(FKUM);
  o.pant = DHOTI[0];
  o.hs = null;
  o.g = o.g.filter(q => q[0] !== 'bandi');
  return o;
};
Object.assign(ROLE, {
  dholi: R => {
    const o = festMan(R);
    o.shirt = R.b(0.7) ? FKUM[0] : R.p(FSAFF);
    if (o.head !== 'h_a15') o.g.push(['turban', R.p(FSAFF)]);
    o.g.push(['tilak']);
    o.g = o.g.filter(q => q[0] !== 'tilak');
    return o;
  },
  bhakt: R => {
    const o = R.b(0.45) ? (R.b(0.5) ? ROLE.saree(R) : ROLE.suit(R)) : R.b(0.5) ? festMan(R) : ROLE.man(R);
    o.g = o.g.filter(q => !q[4]);
    o.hold = o.hs = null;
    o.phone = 0;
    if (o.k === 'f') {
      o.shirt = o.ty === 'saree' ? o.shirt : R.p(FBRIGHT);
    }
    return o;
  },
  garbaF: R => {
    const o = ROLE.suit(R),
      a = R.p(FBRIGHT),
      b = R.p(FBRIGHT);
    o.shirt = a;
    o.pant = R.b(0.45) ? R.p(DHOTI) : deep(R.b(0.5) ? a : b);
    o.g = o.g.filter(q => !q[4] && q[0] !== 'stole' && q[0] !== 'dupatta');
    o.g.push(['dupatta', b, a, R.p(PRINTS)]);
    o.bag = null;
    o.phone = 0;
    o.hold = o.hs = null;
    return o;
  },
  garbaM: R => {
    const o = festMan(R);
    o.shirt = R.b(0.35) ? R.p(FKUM) : R.p(FBRIGHT);
    o.pant = R.p(DHOTI);
    if (R.b(0.4) && o.head !== 'h_a15') o.g.push(['turban', R.p(FBRIGHT)]);
    return o;
  },
  rangwala: R => {
    const o = R.b(0.35) ? ROLE.suit(R) : R.b(0.6) ? festMan(R) : ROLE.man(R);
    o.shirt = R.p(FKUM);
    if (o.k === 'f') o.pant = DHOTI[0];
    o.g = o.g.filter(q => !q[4]);
    o.hold = o.hs = null;
    o.phone = 0;
    o.bag = null;
    return o;
  },
  eidM: R => {
    const o = festMan(R);
    o.head = R.b(0.7) ? 'h_a15' : o.head;
    return o;
  },
  eidF: R => {
    const o = R.b(0.4) ? ROLE.hijab(R) : R.b(0.5) ? ROLE.burqa(R) : ROLE.suit(R);
    o.g = o.g.filter(q => !q[4]);
    o.hold = null;
    o.phone = 0;
    return o;
  },
});
/* one of the cast, with his hands and his things */
const fcast = (R, s, role, x, z, yaw, ho, things = []) => {
  const p = castIn(R, s, role, x, z, yaw);
  if (!p) return null;
  p.ub = null;
  p.o.umb = null;
  for (const n of things) p.o.g.push([n, null, null, 0, true]);
  if (things.length) p.o.hold = null;
  p.ho = ho || null;
  if (/^nach/.test(ho || '') && !things.length && R.b(0.5)) {
    p.act = 'dance';
    p.ho = null;
    return p;
  }
  if (/dhol|tasha|zanj|nach|clapF|garba/.test(ho || '')) {
    FEST.band.push(p);
    p.beat = ho;
  }
  return p;
};
const fstall = (R, s, P, role, x, z, yaw) => {
  const p = fcast(R, s, role, x, z, yaw, 'serve');
  if (!p) return 0;
  const [X, Z] = local(s, x, z),
    w = pave(p.b),
    t = ringNearest(p.b, X, Z);
  p.goods = {
    P,
    x: X,
    z: Z,
    yaw: s.yaw + yaw,
    y: CURB,
    big: [packC([0.62, 0.06, 0.1]), packC([0.9, 0.62, 0.12])],
    w,
    i: metre(w, t),
    m: 0,
    fest: 1,
    man: p,
  };
  CROWD.goods.push(p.goods);
  return 1;
};
Object.assign(SCENE, {
  /* before the idol: the man with the plate, people with folded hands, two volunteers, the sweets */
  f_aarti(s, R, f) {
    const h = hourNow(),
      eve = h > 18 && h < 22.5,
      full = (eve ? 1 : 0.55) * Math.min(1.2, 0.55 + f * 0.6);
    let c = 0;
    if (fcast(R, s, 'dholi', 1.15, 2.05, PI + 0.35, eve ? 'aartiP' : 'namas', eve ? ['aarti'] : [])) c++;
    const n = Math.round(17 * full);
    for (let i = 0; i < n; i++) {
      const row = (i / 6) | 0,
        u = ((i % 6) - 2.5) * 0.78 + (row & 1) * 0.36 + R.r(-0.09, 0.09),
        v = 2.55 + row * 0.82 + R.r(-0.08, 0.08);
      if (Math.abs(u) < 0.5 && !row) continue;
      if (fcast(R, s, 'bhakt', u, v, PI - u * 0.1, R.b(0.62) ? 'namas' : eve && R.b(0.7) ? 'clapF' : null)) c++;
    }
    for (const u of [-3.0, 3.0]) if (fcast(R, s, 'guard', u, 1.7, u > 0 ? -0.4 : 0.4, 'back')) c++;
    c += fstall(R, s, 'modakstall', 'cook', 4.1, 0.4, 0);
    return c;
  },
  /* drums beside it, in the evening */
  f_band(s, R, f) {
    const h = hourNow();
    if (h < 16.5 || h > 22.6 || (FEST.march && FEST.march.home === s)) return 1;
    let c = 0;
    const n = [4, 6, 8, 10][Q.level],
      free = L =>
        L.filter(q => {
          const [x, z] = local(s, q[0], q[1]);
          return blockAt(x, z) >= 0 && !blockedAt(x, z, 0.3);
        });
    /* a half circle on the side where there is room, else two lines beside the people */ const arc = d => {
        const L = [];
        for (let i = 0; i < n; i++) {
          const a = -1.2 + (i * 2.4) / (n - 1);
          L.push([d * (5.2 + Math.cos(a) * 1.5), 3.0 + Math.sin(a) * 2.3, -d * (PI / 2 + a * 0.5)]);
        }
        return free(L);
      },
      rows = () => {
        const L = [];
        for (let i = 0; i < n; i++) L.push([(i & 1 ? 1 : -1) * 3.25, 1.75 + (i >> 1) * 0.98, (i & 1 ? -1 : 1) * (PI / 2 + 0.25)]);
        return free(L);
      };
    let L = arc(-1),
      d = -1;
    const B = arc(1);
    if (B.length > L.length) {
      L = B;
      d = 1;
    }
    if (L.length < n * 0.7) {
      const Q_ = rows();
      if (Q_.length > L.length) {
        L = Q_;
        d = 0;
      }
    }
    L.forEach(([x, z, y], i) => {
      const t = i % 4 === 3;
      if (fcast(R, s, 'dholi', x, z, y, t ? 'tashaP' : 'dholP', t ? ['tasha', 'tashaR', 'tashaL'] : ['dhol', 'dholR', 'dholL'])) c++;
    });
    if (fcast(R, s, 'dholi', d * 4.6, d ? 3.0 : 5.0, d ? (-d * PI) / 2 : PI, 'zanjP', ['zanjR', 'zanjL'])) c++;
    if (d)
      for (let i = 0; i < 4; i++)
        if (fcast(R, s, 'bhakt', d * 3.7 + R.r(-0.3, 0.3), 1.9 + i * 0.85, (d * PI) / 2 + R.r(-0.5, 0.5), R.b(0.5) ? 'nach' : 'nach2')) c++;
    s.src = 'dhol';
    return c;
  },
  /* Diwali on the pavement: a fountain of sparks on the ground, sparklers, those who watch */
  f_crack(s, R, f) {
    const h = hourNow();
    if (h < 18.2 || h > 23.4 || WX.rain > 0.25) return 0;
    let c = 0;
    const n = 5 + Math.round(3 * f);
    for (let i = 0; i < n; i++) {
      const a = -1.5 + (i * 3.0) / (n - 1),
        r = 2.3 + R.r(-0.2, 0.4),
        sp = i % 3 === 1;
      const p = fcast(
        R,
        s,
        R.p(['bhakt', 'saree', 'suit', 'man', 'uncle', 'modern', 'aaji']),
        Math.sin(a) * r,
        0.3 - Math.cos(a) * r * 0.8,
        -a * 0.9,
        sp ? 'sparkP' : R.b(0.4) ? 'clapF' : null,
        sp ? ['sparkS'] : [],
      );
      if (p) {
        c++;
        if (!sp && p.o.hold) {
          p.o.g = p.o.g.filter(g => !g[4]);
          p.o.hold = null;
        }
      }
    }
    FEST.crack.push({ s, t: 2 + rng() * 5, k: 0 });
    return c;
  },
  /* Holi: a knot of friends, a table with colours */
  f_holi(s, R, f) {
    if (!FDEF.holi.on(hourNow())) return 0;
    let c = 0;
    const n = 6 + Math.round(3 * f);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + R.r(-0.2, 0.2),
        r = 1.55 + R.r(-0.15, 0.35),
        pic = i % 5 === 2,
        p = fcast(
          R,
          s,
          'rangwala',
          Math.sin(a) * r,
          0.6 + Math.cos(a) * r,
          a + PI + R.r(-0.3, 0.3),
          i % 4 === 3 ? 'nach' : pic ? 'pichP' : 'throwP',
          i % 4 === 3 ? [] : pic ? ['pich'] : ['gulalP'],
        );
      if (p) {
        c++;
        p.rang = 1;
        if (typeof armDye === 'function') for (let q = 0; q < 2; q++) armDye(p, R.p(HUES), 0.3 + 0.14 * R());
      }
    }
    if (s.stall) c += fstall(R, s, 'rangstall', 'man', 3.6, -0.9, 0);
    return c;
  },
  /* Eid: friends who greet each other, families in their new clothes, sweets */
  f_eid(s, R, f) {
    const h = hourNow();
    if (h > 1 && h < 17.7) return 0;
    let c = 0;
    for (let i = 0; i < 2; i++) {
      const x = -2.6 + i * 1.7,
        z = 1.2 + i * 0.8,
        a = R() * TAU,
        d = 0.235;
      for (const q of [0, 1])
        if (fcast(R, s, 'eidM', x + Math.sin(a) * d * (q ? 1 : -1), z + Math.cos(a) * d * (q ? 1 : -1), a + (q ? PI : 0), 'gale')) c++;
    }
    const G = { n: 4, who: 0, t: 2 };
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU,
        p = fcast(R, s, i & 1 ? 'eidF' : 'eidM', 1.0 + Math.sin(a) * 0.62, 2.3 + Math.cos(a) * 0.62, a + PI);
      if (p) {
        p.grp = G;
        p.gi = i;
        c++;
      }
    }
    c += fstall(R, s, 'modakstall', 'eidM', 2.2, -0.7, 0);
    for (let i = 0; i < 2; i++) if (fcast(R, s, 'eidM', 1.8 + i * 0.7, 0.9, PI)) c++;
    return c;
  },
  /* two rings round the lamp, turning against each other */
  f_garba(s, R, f) {
    const h = hourNow();
    if (h > 0.9 && h < 18.7) return 0;
    let c = 0;
    const lv = [0.5, 0.7, 1, 1.2][Q.level];
    for (const [r, n, d] of [
      [2.7, Math.round(11 * lv), 1],
      [4.6, Math.round(18 * lv), -1],
    ])
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          st = d < 0 && i % 3,
          p = fcast(
            R,
            s,
            R.b(d > 0 ? 0.85 : 0.5) ? 'garbaF' : 'garbaM',
            Math.sin(a) * r,
            Math.cos(a) * r,
            a + (d * PI) / 2,
            st ? 'garbaD' : 'garbaP',
            st ? ['danR', 'danL'] : [],
          );
        if (p) {
          p.ring = { s, r, a, d };
          p.brain = ringBrain;
          p.keep = false;
          c++;
        }
      }
    for (let i = 0; i < 6; i++) {
      const a = R() * TAU;
      if (fcast(R, s, 'bhakt', Math.sin(a) * 6.6, Math.cos(a) * 6.6, a + PI, R.b(0.5) ? 'clapF' : null)) c++;
    }
    s.src = 'garba';
    return c;
  },
});
/* one step on, a clap, half a step back: the ring as a whole keeps turning */
function ringBrain(p, dt) {
  const g = p.ring;
  if (!g || p.st === 'down' || p.mode === 'flee' || p.stun > 0) {
    if (p.stun > 0) p.stun -= dt;
    p.ring = null;
    p.brain = null;
    p.ho = null;
    pedAI(p, dt);
    return;
  }
  const u = FEST.clock / FEST.T,
    w = g.d * (0.34 + 0.3 * Math.sin(u * TAU)) * (FEST.play ? 1 : 0),
    R = g.r + 0.22 * Math.sin(u * PI);
  g.a += ((w * dt) / g.r) * 1.9;
  const x = g.s.x + Math.sin(g.a + g.s.yaw) * R,
    z = g.s.z + Math.cos(g.a + g.s.yaw) * R;
  p.x = damp(p.x, x, 6, dt);
  p.z = damp(p.z, z, 6, dt);
  p.hx = p.x;
  p.hz = p.z;
  p.sp = 0;
  p.st = 'idle';
  p.yaw = dampA(p.yaw, g.a + g.s.yaw + g.d * (PI / 2 + 0.75 * Math.sin(u * PI)), 6, dt);
}
ringBrain.fest = 1;

/* ---------- the last evening: to the sea with drums. A column on the left side of the road, everybody has his place in it ---------- */
const MARCHV = 1.086 / (2 * 1.16); /* the slow walk covers 1.086 m in a double step */
function marchStart() {
  const A = FEST.hub.find(q => q.n === 'Girgaon') || FEST.hub[0];
  if (!A || FEST.march) return;
  const R = findRoute(A.x, A.z, -1330, -2270);
  if (!R || R.pts.length < 8) return;
  const P = R.pts,
    S = [0],
    W = [];
  for (let i = 2; i < P.length; i += 2) S.push(S[S.length - 1] + hyp(P[i] - P[i - 2], P[i + 1] - P[i - 1]));
  for (let i = 0; i < P.length; i += 6) {
    const e = nearestEdge(P[i], P[i + 1], 14);
    W.push(e ? e.e.hw : 5);
  }
  const plan = marchPlan();
  FEST.march = {
    P,
    S,
    W,
    plan,
    L: S[S.length - 1],
    s: plan.end + 3,
    men: [],
    on: false,
    stop: 0,
    t: 12,
    home: CROWD.scenes && CROWD.scenes.find(s => s.k === 'f_band' && s.x === A.x),
    hold: 0,
    K: null,
  };
  marchLane(FEST.march);
  if (!FEST.rath && !FEST.co)
    FEST.co = (function* () {
      const m = new THREE.Mesh(yield* festGeo('rath', 0), MAT.kit);
      m.castShadow = m.receiveShadow = true;
      m.visible = false;
      FEST.rath = m;
      scene.add(m);
    })();
}
function marchEnd() {
  const M = FEST.march;
  if (!M) return;
  for (const p of M.men) {
    p.brain = null;
    p.keep = false;
    p.ho = null;
    p.mode = 'walk';
    p.tk = undefined;
    p.march = null;
    p.onWalk = true;
    p.tm = 6;
  }
  FEST.march = null;
  if (FEST.rath) FEST.rath.visible = false;
}
/* you have been moved somewhere else: everybody near is made anew */ {
  const f = populate;
  populate = function (px, pz, dt, cF, first) {
    if (first) {
      FEST.band.length = 0;
      const M = FEST.march;
      if (M) {
        for (const p of M.men) p.gone = 1;
        M.men.length = 0;
        M.on = false;
      }
    }
    f(px, pz, dt, cF, first);
  };
}
/* how far left of the middle the column can keep without touching parked cars, posts or stalls: one number every three metres, evened out */
const MLS = 3;
function marchLane(M) {
  const n = Math.ceil(M.L / MLS) + 1,
    A = new Float32Array(n),
    B = new Float32Array(n),
    a = {},
    b = {};
  for (let i = 0; i < n; i++) {
    marchRaw(M, i * MLS - 1.5, a);
    const x = a.x,
      z = a.z;
    marchRaw(M, i * MLS + 1.5, b);
    const dx = b.x - x,
      dz = b.z - z,
      l = hyp(dx, dz) || 1,
      mx = (x + b.x) / 2,
      mz = (z + b.z) / 2,
      top = Math.max(0, a.w - 2.05);
    let k = top;
    for (; k > -0.8; k -= 0.4) if (!blockedAt(mx + (dz / l) * k, mz - (dx / l) * k, 1.45)) break;
    A[i] = k > -0.8 ? k : Math.min(top, 0.4);
  }
  for (let i = 0; i < n; i++) {
    let m = 9;
    for (let q = -2; q <= 2; q++) m = Math.min(m, A[clamp(i + q, 0, n - 1)]);
    B[i] = m;
  }
  for (let i = 0; i < n; i++) {
    let t = 0;
    for (let q = -2; q <= 2; q++) t += B[clamp(i + q, 0, n - 1)];
    A[i] = t / 5;
  }
  M.K = A;
}
const laneK = (M, s) => {
  const u = clamp(s / MLS, 0, M.K.length - 1.001),
    i = u | 0;
  return lerp(M.K[i], M.K[i + 1], u - i);
};
/* the point s metres along the way and o metres to the left of its line; corners are rounded by looking a little to both sides */
const _ma = {},
  marchRaw = (M, s, o) => {
    const S = M.S,
      n = S.length;
    s = clamp(s, 0, M.L - 0.01);
    let a = 0,
      b = n - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      S[m] <= s ? (a = m) : (b = m);
    }
    const t = (s - S[a]) / (S[b] - S[a] || 1),
      P = M.P,
      dx = P[b * 2] - P[a * 2],
      dz = P[b * 2 + 1] - P[a * 2 + 1];
    o.x = P[a * 2] + dx * t;
    o.z = P[a * 2 + 1] + dz * t;
    o.w = M.W[Math.min(M.W.length - 1, (a / 3) | 0)];
    return o;
  };
function marchAt(M, s, lat, o) {
  marchRaw(M, s - 3.5, _ma);
  const x0 = _ma.x,
    z0 = _ma.z;
  marchRaw(M, s + 3.5, _ma);
  const dx = _ma.x - x0,
    dz = _ma.z - z0,
    l = hyp(dx, dz) || 1;
  marchRaw(M, s, _ma);
  o.dx = dx / l;
  o.dz = dz / l;
  const k = laneK(M, s) + lat;
  o.x = (_ma.x * 2 + x0 + dx / 2) / 3 + o.dz * k;
  o.z = (_ma.z * 2 + z0 + dz / 2) / 3 - o.dx * k;
  return o;
}
/* [metres behind the head, metres to the left, role, hands, things] */
function marchPlan() {
  const L = [
      [0, -0.9, 'dholi', 'flagP', ['bhagwa']],
      [0, 0.9, 'dholi', 'flagP', ['bhagwa']],
    ],
    k = [0.5, 0.75, 1, 1.2][Q.level],
    rows = Math.max(2, Math.round(5 * k));
  let d = 2.6;
  for (let i = 0; i < rows; i++, d += 1.55) for (const u of [-1.25, 0, 1.25]) L.push([d, u, 'dholi', 'dholP', ['dhol', 'dholR', 'dholL']]);
  for (const u of [-1.25, 0, 1.25]) L.push([d, u, 'dholi', 'tashaP', ['tasha', 'tashaR', 'tashaL']]);
  d += 1.4;
  for (const u of [-0.8, 0.8]) L.push([d, u, 'dholi', 'zanjP', ['zanjR', 'zanjL']]);
  d += 1.9;
  const nd = Math.round(9 * k);
  for (let i = 0; i < nd; i++)
    L.push([
      d + ((i / 3) | 0) * 1.1 + (i & 1) * 0.25,
      ((i % 3) - 1) * 1.15 + ((i / 3) & 1) * 0.3,
      'bhakt',
      i % 3 === 1 ? 'nach2' : i % 5 === 4 ? 'throwP' : 'nach',
      i % 3 !== 1 && i % 5 === 4 ? ['gulalP'] : [],
    ]);
  d += Math.ceil(nd / 3) * 1.1 + 2.9;
  L.rath = d;
  for (const u of [-0.55, 0.55]) L.push([d + 2.55, u, 'dholi', 'push', []]);
  const nb = Math.round(12 * k);
  for (let i = 0; i < nb; i++)
    L.push([
      d + 3.9 + ((i / 3) | 0) * 1.0,
      ((i % 3) - 1) * 1.05 + (((i * 7) % 5) - 2) * 0.06,
      'bhakt',
      i % 4 === 0 ? 'clapF' : i % 4 === 2 ? 'namas' : null,
      [],
    ]);
  L.end = d + 4 + nb / 3;
  return L;
}
/* outside the picture (or too far to make out) */ const unseenAt = (x, z, far = 95) => {
  const dx = x - camera.position.x,
    dz = z - camera.position.z,
    a = dx * camF.x + dz * camF.z;
  return hyp(dx, dz) > far || Math.abs(dx * camF.z - dz * camF.x) > a * (HUM.fx || 1) + 3;
};
function marchBrain(p, dt) {
  const m = p.march,
    M = FEST.march;
  if (!M || !m || p.st === 'down' || p.mode === 'flee') {
    if (p.mode === 'flee' || !M || !m) {
      p.march = null;
      p.brain = null;
      p.keep = false;
      p.ho = null;
    }
    pedAI(p, dt);
    return;
  }
  if (p.stun > 0) {
    p.stun -= dt;
    return;
  }
  marchAt(M, M.s - m.d, m.u, _ma2);
  let ex = _ma2.x - p.x,
    ez = _ma2.z - p.z,
    e = hyp(ex, ez);
  const go = M.stop <= 0,
    far = e;
  /* left behind (a car stood in between): along the road after the others, not straight at his place, and if that does not help either, more to one side */
  if (e > 2.4) {
    const G = M.s - m.d;
    if (m.s === undefined) m.s = G - e;
    m.s = clamp(m.s, G - e - 6, G);
    for (let n = 0; n < 8 && m.s < G; n++) {
      marchAt(M, m.s, m.u + (m.q || 0), _mb);
      if (hyp(_mb.x - p.x, _mb.z - p.z) > 1.7) break;
      m.s += 0.6;
    }
    if ((m.t = (m.t || 0) + dt) > 2) {
      m.t = 0;
      const g = m.g || 1e9;
      m.q = g - e < 0.5 ? ((m.q || 0) > 0 ? -1 : 1) * (1.2 + rng() * 1.6) : (m.q || 0) * 0.5;
      m.g = e;
    }
    marchAt(M, m.s, m.u + (m.q || 0), _mb);
    ex = _mb.x - p.x;
    ez = _mb.z - p.z;
    if (e > 9 && unseenAt(p.x, p.z) && unseenAt(_ma2.x, _ma2.z)) {
      p.x = _ma2.x;
      p.z = _ma2.z;
      ex = ez = 0;
      m.s = undefined;
    }
    e = hyp(ex, ez);
  } else m.s = m.t = m.g = undefined;
  const v = Math.min(far > 2.4 ? 2.6 : 1.9, Math.max(e, far * 0.7) * 1.6);
  p.sp = damp(p.sp, e < 0.12 && !go ? 0 : v, 5, dt);
  const q = Math.min(e, p.sp * dt);
  if (e > 0.01) {
    p.x += (ex / e) * q;
    p.z += (ez / e) * q;
  }
  apart(p, 0.4);
  pushVeh(p, 0.24);
  p.st = p.sp > 0.16 ? 'walk' : 'idle';
  const y = Math.atan2(_ma2.dx, _ma2.dz) + (m.ho === 'nach' || m.ho === 'nach2' ? Math.sin(FEST.clock * 0.7 + p.id) * (go ? 0.5 : 2.4) : 0);
  p.yaw = dampA(p.yaw, far > 1.5 ? Math.atan2(ex, ez) : y, 5, dt);
  p.y = damp(p.y, groundAt(p.x, p.z, p.y + 0.3), 14, dt);
  p.onWalk = blockAt(p.x, p.z) >= 0;
  p.ho = FEST.play || !p.beat ? m.ho : null;
  p.hx = p.x;
  p.hz = p.z;
}
marchBrain.fest = 1;
const _ma2 = {},
  _mb = {};
function marchStep(dt) {
  const M = FEST.march;
  if (!M) return;
  if ((M.t -= dt) < 0) {
    /* on for a while, then a halt to dance */ if (M.stop > 0) {
      M.stop = 0;
      M.t = 26 + rng() * 16;
    } else {
      M.stop = 1;
      M.t = 14 + rng() * 10;
    }
  }
  const plan = M.plan;
  if (!(M.stop > 0)) {
    /* somebody stands in front with his car: give him seven seconds */ let wait = false;
    if (M.on) {
      marchAt(M, M.s + 2.4, 0, _mb);
      vehiclesNear(_mb.x, _mb.z, 5, v => {
        const c = Math.cos(v.yaw),
          s = Math.sin(v.yaw),
          dx = _mb.x - v.x,
          dz = _mb.z - v.z;
        if (Math.abs(dx * c - dz * s) < v.S.hw + 1.5 && Math.abs(dx * s + dz * c) < v.S.hl + 1.8) wait = true;
      });
    }
    if (wait && M.hold < 7) M.hold += dt;
    else {
      M.s += MARCHV * dt;
      if (!wait) M.hold = Math.max(0, M.hold - dt * 2);
    }
  }
  if (M.s > M.L - 3) {
    /* the sea: here it ends for today, and those who came go home */ if (!M.done) {
      M.done = 1;
      M.t = 40;
      M.stop = 1;
    }
    if (M.t < 1) {
      marchEnd();
      FEST.marched = FEST.day;
    }
    return;
  }
  marchAt(M, M.s - plan.rath * 0.5, 0, _mb);
  M.x = _mb.x;
  M.z = _mb.z;
  const d = hyp(M.x - camera.position.x, M.z - camera.position.z);
  if (!M.on && d < 118) {
    M.on = true;
    const R = RNG(rng() * 1e9);
    for (const [q, u, role, ho, th] of plan) {
      if (M.s - q < 1) continue;
      marchAt(M, M.s - q, u, _mb);
      const p = person(R, role, _mb.x, groundAt(_mb.x, _mb.z, 1), _mb.z, Math.atan2(_mb.dx, _mb.dz));
      p.cr = 0;
      p.ub = null;
      p.o.umb = null;
      for (const n of th) p.o.g.push([n, null, null, 0, true]);
      if (th.length) p.o.hold = null;
      p.mode = 'stay';
      p.fix = 1;
      p.keep = true;
      p.onWalk = false;
      p.b = Math.max(0, blockAt(_mb.x, _mb.z));
      p.dir = 1;
      p.tm = 1e9;
      p.ho = ho;
      p.march = { d: q, u, ho };
      p.brain = marchBrain;
      if (/dhol|tasha|zanj|nach|clapF/.test(ho || '')) {
        p.beat = ho;
        FEST.band.push(p);
      }
      M.men.push(p);
      addPed(p);
    }
  } else if (M.on && d > 150) {
    M.on = false;
    for (const p of M.men) p.gone = 1;
    M.men.length = 0;
  }
  if (M.on && FEST.play && rng() < dt * 0.55 && typeof fxPuffs === 'function') {
    const L = M.men.filter(p => p.march && p.march.ho === 'throwP'),
      p = L[Math.floor(rng() * L.length)];
    if (p)
      fxPuffs(p.x + Math.sin(p.yaw) * 0.5, p.y + 1.9, p.z + Math.cos(p.yaw) * 0.5, 16, [0.95, 0.1, 0.32], {
        sp: 1.6,
        life: 2.2,
        sz: 0.22,
        gr: 0.7,
        a: 0.6,
        up: 1.1,
        drag: 2.2,
        g: 0.2,
        r: 0.2,
      });
  }
}

/* ---------- sound: made here from noise and a few tones, louder as you come closer ---------- */
const FSND = { n: null, i: 0, t: 0 };
const FBEAT = {
  dhol: { D: 'x..x..x.x..x..x.', d: '..x..x.x..x..x.x', t: 'xxxxxxxxxxxxxxxx', z: 'x...x...x...x...', n: 16, len: 2 },
  garba: { D: 'x.....x..x..', d: '..x.xx...xx.', c: 'x...........', s: 'x.....x.....', n: 12, len: 1 },
};
function festNote(C, t, k, g, pan) {
  if (g < 0.004) return;
  if (!FSND.n) {
    const b = (FSND.n = C.createBuffer(1, C.sampleRate, C.sampleRate)),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const p = C.createStereoPanner ? C.createStereoPanner() : C.createGain();
  if (p.pan) p.pan.value = pan;
  p.connect(TUNES.out);
  const env = (a, d) => {
      const e = C.createGain();
      e.gain.value = 0;
      /* shut until the beat, else it clicks */ e.gain.setValueAtTime(a, t);
      e.gain.exponentialRampToValueAtTime(0.0006, t + d);
      e.connect(p);
      return e;
    },
    tone = (ty, f0, f1, a, d) => {
      const o = C.createOscillator();
      o.type = ty;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.5);
      o.connect(env(a, d));
      o.start(t);
      o.stop(t + d + 0.02);
    },
    hiss = (ty, f, q, a, d) => {
      const s = C.createBufferSource(),
        b = C.createBiquadFilter();
      s.buffer = FSND.n;
      b.type = ty;
      b.frequency.value = f;
      b.Q.value = q;
      s.connect(b);
      b.connect(env(a, d));
      s.start(t, Math.random() * 0.8, d + 0.02);
    };
  if (k === 'D') {
    tone('sine', 165, 58, g * 0.95, 0.34);
    hiss('lowpass', 320, 0.7, g * 0.5, 0.07);
  } else if (k === 'd') {
    tone('triangle', 430, 290, g * 0.3, 0.09);
    hiss('bandpass', 1700, 1.1, g * 0.32, 0.05);
  } else if (k === 't') {
    /* thin sticks on a copper bowl: a crack, a short ring, air */ hiss('bandpass', 2900, 0.8, g * 1.45, 0.055);
    tone('triangle', 980, 760, g * 0.16, 0.045);
    hiss('highpass', 5200, 0.7, g * 0.42, 0.03);
  } else if (k === 'z') {
    hiss('highpass', 5200, 0.6, g * 0.16, 0.3);
    tone('square', 3150, 3140, g * 0.012, 0.22);
  } else if (k === 'c') {
    hiss('bandpass', 1350, 0.9, g * 1.0, 0.065);
    hiss('bandpass', 2600, 1.2, g * 0.45, 0.03);
  } else if (k === 's') {
    tone('triangle', 1900, 1750, g * 0.3, 0.05);
    hiss('bandpass', 3200, 1.4, g * 0.5, 0.028);
  }
}
function festSound() {
  const C = typeof TUNES !== 'undefined' && TUNES.C;
  if (!C || !FEST.lit || !FEST.play) {
    FSND.t = 0;
    return;
  }
  let b = 130,
    S = null,
    kind = '';
  const M = FEST.march,
    lk = (x, z, k) => {
      const d = hyp(x - camera.position.x, z - camera.position.z);
      if (d < b) {
        b = d;
        S = [x, z];
        kind = k;
      }
    };
  if (M && M.x !== undefined) lk(M.x, M.z, 'dhol');
  for (const s of CROWD.scenes || []) if (s.src && s.made && s.n > 2) lk(s.x, s.z, s.src);
  if (!S) {
    FSND.t = 0;
    return;
  }
  const B = FBEAT[kind],
    step = (FEST.T * B.len) / B.n,
    now = C.currentTime;
  /* the clock of the hands is the clock of the drums */ if (FSND.t < now) {
    const at = FEST.clock / step,
      i = Math.ceil(at + 0.2);
    FSND.i = i;
    FSND.t = now + (i - at) * step;
  }
  const g = Math.pow(1 - b / 130, 1.7) * 0.46,
    dx = S[0] - camera.position.x,
    dz = S[1] - camera.position.z,
    pan = clamp(-(dx * Math.cos(CAM.yaw) - dz * Math.sin(CAM.yaw)) / Math.max(7, b), -1, 1) * 0.7;
  while (FSND.t < now + 0.3) {
    const i = FSND.i % B.n;
    for (const k of ['D', 'd', 't', 'z', 'c', 's'])
      if (B[k] && B[k][i] === 'x') {
        const a = k === 't' ? (i % 4 === 0 ? 1 : 0.55) : 1;
        festNote(C, FSND.t + Math.random() * 0.008, k, g * a, pan);
        if (k === 'D' || k === 'd') festNote(C, FSND.t + 0.006 + Math.random() * 0.016, k, g * a * 0.55, pan * 0.5);
      }
    FSND.t += step;
    FSND.i++;
  }
}

/* ---------- Diwali's sky: every rocket is one burst of points that the graphics card moves by itself ---------- */
class SkyFire {
  constructor(n = 14, m = 170) {
    this.n = n;
    this.m = m;
    this.i = 0;
    const g = new THREE.BufferGeometry(),
      N = n * m;
    this.v = new Float32Array(N * 3);
    this.o = new Float32Array(N * 4).fill(-99);
    this.c = new Float32Array(N * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.v, 3));
    g.setAttribute('aO', new THREE.BufferAttribute(this.o, 4));
    g.setAttribute('aC', new THREE.BufferAttribute(this.c, 3));
    this.g = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uH: { value: 540 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      vertexShader:
        'uniform float uT,uH; attribute vec4 aO; attribute vec3 aC; varying vec3 vC; void main(){ float t=uT-aO.w; float L=2.6; vec3 p=aO.xyz; float k=1.-exp(-t*1.9); p+=position*k/1.9; p.y-=t*t*1.6; float a=t<0.||t>L?0.:pow(1.-t/L,1.4); a*=.65+.35*sin(uT*31.+position.x*57.+position.z*31.)*smoothstep(.8,2.,t); vC=aC*a+vec3(1.,.95,.85)*a*exp(-t*9.)*2.; vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=a<=0.?0.:clamp(uH*.55/-q.z,1.6,7.); if(a<=0.) gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader:
        'varying vec3 vC; void main(){ vec2 d=gl_PointCoord*2.-1.; float r=dot(d,d); if(r>1.) discard; gl_FragColor=vec4(vC*(1.-r)*2.6,1.); }',
    });
    this.mesh = new THREE.Points(g, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 90;
    scene.add(this.mesh);
  }
  burst(x, y, z, c, r, kind) {
    const m = this.m,
      a = this.i * m;
    this.i = (this.i + 1) % this.n;
    for (let q = 0; q < m; q++) {
      const u = (q + 0.5) / m,
        e = Math.acos(1 - 2 * u),
        f = q * 2.39996,
        s = r * (kind === 1 ? 1 : kind === 2 ? (q % 3 ? 0.55 : 1) : 0.82 + 0.25 * hash(q * 7 + this.i)),
        i = a + q;
      this.v[i * 3] = Math.sin(e) * Math.cos(f) * s;
      this.v[i * 3 + 1] = Math.cos(e) * s;
      this.v[i * 3 + 2] = Math.sin(e) * Math.sin(f) * s;
      this.o[i * 4] = x;
      this.o[i * 4 + 1] = y;
      this.o[i * 4 + 2] = z;
      this.o[i * 4 + 3] = GU.uTime.value;
      const w = kind === 2 && q % 3 === 0 ? FCOL[(this.i + 2) % FCOL.length] : c;
      this.c[i * 3] = w[0];
      this.c[i * 3 + 1] = w[1];
      this.c[i * 3 + 2] = w[2];
    }
    for (const k of ['position', 'aO', 'aC']) {
      const A = this.g.attributes[k];
      A.addUpdateRange(a * A.itemSize, m * A.itemSize);
      A.needsUpdate = true;
    }
  }
  tick() {
    this.mat.uniforms.uT.value = GU.uTime.value;
    this.mat.uniforms.uH.value = typeof renderer !== 'undefined' && renderer.domElement ? renderer.domElement.height || 540 : 540;
    for (const k of ['position', 'aO', 'aC']) if (!this.g.attributes[k].needsUpdate) this.g.attributes[k].clearUpdateRanges();
  }
}
const FCOL = [
  [1.6, 0.55, 0.15],
  [1.5, 0.15, 0.25],
  [0.25, 1.3, 0.35],
  [0.35, 0.6, 1.8],
  [1.5, 1.2, 0.35],
  [1.4, 0.35, 1.3],
  [1.2, 1.2, 1.3],
];
function festSky(dt) {
  if (FEST.k !== 'diwali' || !FEST.lit || WX.rain > 0.3) return;
  const h = hourNow(),
    k = smooth(18.4, 19.6, h) * (h > 12 ? 1 - 0.7 * smooth(22.6, 24, h) : 0.15);
  if (k < 0.02) return;
  FEST.rk = (FEST.rk ?? 1) - dt * k;
  if (FEST.rk > 0) return;
  FEST.rk = 0.7 + rng() * 2.6;
  if (!FEST.sky && typeof scene !== 'undefined' && typeof THREE !== 'undefined' && scene) FEST.sky = new SkyFire();
  if (!FEST.sky) return;
  const a = rng() < 0.75 ? CAM.yaw + (rng() - 0.5) * 1.7 : rng() * TAU,
    d = 95 + rng() * 230,
    x = camera.position.x + Math.sin(a) * d,
    z = camera.position.z + Math.cos(a) * d,
    y = 46 + d * 0.22 + rng() * 34,
    c = FCOL[Math.floor(rng() * FCOL.length)],
    kind = Math.floor(rng() * 3);
  FEST.sky.burst(x, y, z, c, 15 + rng() * 11, kind);
  if (typeof ZAP !== 'undefined') {
    ZAP.bang(x, z, 0.55);
    if (rng() < 0.4) ZAP.crackle(x, z, 0.8);
  }
  if (typeof fxFlash === 'function' && d < 170)
    fxFlash(
      x,
      1,
      z,
      c.map(v => v * 0.5),
      0.35,
      0.35,
      26,
    );
}
/* on the ground: a pot that throws a fountain, a wheel that spins, between them a pause */
function festCrackers(dt) {
  if (typeof fxSparks !== 'function') return;
  for (let i = FEST.crack.length - 1; i >= 0; i--) {
    const c = FEST.crack[i],
      s = c.s;
    if (!s.made || (!s.n && c.k > 0)) {
      FEST.crack.splice(i, 1);
      continue;
    }
    const d = hyp(s.x - camera.position.x, s.z - camera.position.z);
    if (d > 85) continue;
    c.t -= dt;
    const X = s.x + Math.sin(s.yaw) * -0.1,
      Z = s.z + Math.cos(s.yaw) * -0.1;
    if (c.t > 0) {
      if (c.k === 1) {
        const u = Math.min(1, (7 - c.t) / 1.2) * Math.min(1, c.t / 1.0);
        c.f = (c.f || 0) + dt * 46 * u;
        while (c.f > 1) {
          c.f--;
          fxSparks(X, CURB + 0.12, Z, 1, [1.9, 1.35, 0.5], 1.0, { vy: 5.2 * u + rng() * 1.6, life: 1.05, sz: 0.075, g: 7.5, drag: 0.5 });
        }
        if (rng() < dt * 7) fxFlash(X, 0.5, Z, [1.4, 0.9, 0.35], 0.28 * u, 0.14, 4.5);
        if (rng() < dt * 4 && typeof ZAP !== 'undefined') ZAP.fuse(X, Z, 1.6);
      } else if (c.k === 2) {
        const a = GU.uTime.value * 17;
        for (const q of [0, PI])
          if (rng() < dt * 70)
            fxSparks(X + Math.sin(a + q) * 0.12, CURB + 0.05, Z + Math.cos(a + q) * 0.12, 1, [1.6, 1.2, 0.6], 0.4, {
              vx: Math.cos(a + q) * 3.4,
              vz: -Math.sin(a + q) * 3.4,
              vy: 0.5,
              life: 0.42,
              sz: 0.06,
              g: 4,
              drag: 2.2,
            });
        if (rng() < dt * 6) fxFlash(X, 0.3, Z, [1.3, 0.9, 0.4], 0.22, 0.12, 3.4);
      }
      continue;
    }
    c.k = c.k ? 0 : rng() < 0.65 ? 1 : 2;
    c.t = c.k ? 7 : 4 + rng() * 8;
  }
  /* sparklers in the hand */ if ((FEST.st = (FEST.st || 0) - dt) < 0) {
    FEST.st = 0.05;
    for (const p of FEST.spk || [])
      if (!p.gone && p.ho === 'sparkP' && p.sc) {
        const d = hyp(p.x - camera.position.x, p.z - camera.position.z);
        if (d > 40) continue;
        const u = phaseOf(p, 1.6) * TAU,
          sx = -0.34 + 0.15 * Math.sin(u),
          sy = 1.48 + 0.15 * Math.cos(u),
          sz = 0.62,
          k = p.o.size || 1,
          s = Math.sin(p.yaw),
          c = Math.cos(p.yaw);
        fxSparks(p.x + (c * sx + s * sz) * k, p.y + sy * k, p.z + (-s * sx + c * sz) * k, 2, [2.0, 1.7, 1.0], 1.7, {
          life: 0.2,
          sz: 0.045,
          g: 2,
          drag: 3,
        });
      }
  }
}
/* Holi: a handful at the right moment of the throw; now and then it is meant for you */
function festColours(dt) {
  if (typeof fxPuffs !== 'function') return;
  for (const p of FEST.rng || []) {
    if (p.gone || !p.sc || p.st === 'down' || p.mode === 'flee') continue;
    const pi = p.ho === 'pichP',
      u = phaseOf(p, pi ? 3 : 3.4),
      hitT = pi ? 0.42 : 0.37,
      was = p.rt_ ?? u;
    p.rt_ = u;
    if (!(was < hitT && u >= hitT) && p.ho !== 'nach') continue;
    if (p.ho === 'nach') {
      if (rng() > dt * 0.12) continue;
    }
    const d = hyp(p.x - camera.position.x, p.z - camera.position.z);
    if (d > 60) continue;
    let t = null,
      b = 2.9;
    for (const q of FEST.rng)
      if (q !== p && !q.gone && q.sc === p.sc) {
        const e = hyp(q.x - p.x, q.z - p.z) + rng() * 1.2;
        if (e < b) {
          b = e;
          t = q;
        }
      }
    const me = !PL.on && !PL.dead && hyp(PL.x - p.x, PL.z - p.z) < 3.6 && (FEST.mine || 0) < GAME.t && !GAME.active && rng() < 0.5;
    if (me) {
      t = PL.person;
      FEST.mine = GAME.t + 14;
    }
    if (!t) continue;
    const i = Math.floor(rng() * 4),
      c = HUES[i],
      a = Math.atan2(t.x - p.x, t.z - p.z),
      l = hyp(t.x - p.x, t.z - p.z),
      wet = p.ho === 'pichP';
    if (!me) {
      p.ky = a;
    } else p.yaw = a;
    fxPuffs(
      p.x + Math.sin(a) * 0.5,
      p.y + 1.45,
      p.z + Math.cos(a) * 0.5,
      wet ? 9 : 18,
      c.map(v => v * 1.15 + 0.02),
      {
        sp: 0.7,
        life: wet ? 0.8 : 1.7,
        sz: wet ? 0.08 : 0.16,
        gr: wet ? 0.4 : 0.8,
        a: wet ? 0.45 : 0.72,
        up: 0.5,
        drag: 1.9,
        g: wet ? 2.5 : 0.3,
        r: 0.12,
        vx: Math.sin(a) * Math.min(3.4, l * 1.7),
        vz: Math.cos(a) * Math.min(3.4, l * 1.7),
      },
    );
    if (typeof ZAP !== 'undefined') wet ? ZAP.spray(p.x, p.z, 0.6) : ZAP.poof(p.x, p.z, 0.5);
    if (me) {
      armDye(PL.person, c, wet ? 0.22 : 0.34);
      setFace(PL.person, 'surprised', 2);
      setFace(p, 'laugh', 4);
      UI.say(
        p.o.k === 'f' ? 'Woman with colours' : 'Man with colours',
        ['Bura na mano, Holi hai!', 'Now you look like everybody else!', 'Happy Holi, bhau!'][Math.floor(rng() * 3)],
        2.6,
      );
    } else {
      armDye(t, c, 0.16);
      setFace(t, rng() < 0.5 ? 'laugh' : 'surprised', 3);
      setFace(p, 'laugh', 3);
    }
    if (rng() < 0.3 && typeof fxDecal === 'function') fxDecal('h_splat' + i, t.x + (rng() - 0.5), t.z + (rng() - 0.5), 0.5 + rng() * 0.4);
  }
}

/* ---------- the calendar's hand ---------- */
function festPick(v) {
  v = FDEF[v] || v === 'off' ? v : 'auto';
  const was = FEST.pick;
  FEST.pick = v;
  if (v !== was && FDEF[v] && typeof DAY !== 'undefined' && !FDEF[v].on(DAY.h)) setHour(FDEF[v].best);
  FEST.t = 0;
}
/* how much fuller the pavement is near one of its places */
const festCrowd = (x, z) => {
  if (!FEST.lit || !FEST.hub.length) return 1;
  let k = 1;
  for (const q of FEST.hub) {
    const d = Math.abs(q.x - x) + Math.abs(q.z - z);
    if (d < 150) k = Math.max(k, 1.45 - d / 400);
  }
  return k;
};
/* the pavement under each rangoli near you, in the crowd's own tracks */
const _fmk = [];
let fmkX = 1e9,
  fmkZ = 0,
  fmkN = -1;
function festMarks(px, pz) {
  if (FEST.k !== 'diwali' || !FEST.rang || FEST.co) return _none;
  if (fmkN === FEST.n && Math.abs(px - fmkX) + Math.abs(pz - fmkZ) < 12) return _fmk;
  fmkN = FEST.n;
  fmkX = px;
  fmkZ = pz;
  _fmk.length = 0;
  for (const [x, z, b] of FEST.rang) {
    if (Math.abs(x - px) + Math.abs(z - pz) > 85) continue;
    const w = pave(b),
      t = ringNearest(b, x, z);
    ringAt(b, t, 0, _tq);
    const k = ((x - _tq.x) * _tq.dz - (z - _tq.z) * _tq.dx - TR0) / TRS;
    let m = 0;
    for (let q = Math.max(0, Math.ceil(k - 1.9)); q <= Math.min(30, k + 1.9); q++) m |= 1 << q;
    _fmk.push({ w, i: metre(w, t), m });
  }
  return _fmk;
}
const _none = [];
/* whoever walks through the colour quarters at Holi has had his share already */
function festDress(p, R) {
  if (FEST.k !== 'holi' || !p.cr || typeof armDye !== 'function') return;
  if (!R.b(0.55) || festCrowd(p.x, p.z) <= 1) return;
  for (let i = R.b(0.5) ? 2 : 1; i > 0; i--) armDye(p, R.p(HUES), 0.22 + 0.22 * R());
}
HOOK.sim.push(dt => {
  if (GAME.mission === undefined) return;
  const h = hourNow();
  FEST.clock += dt;
  if (!(typeof CINE !== 'undefined' && CINE.on)) {
    /* a scene may borrow another hour */ if (FEST.h !== null && FEST.h > 22.4 && h < 1.6) {
      FEST.day++;
      FEST.soft = true;
    }
    FEST.h = h;
  }
  if ((FEST.t -= dt) <= 0) {
    FEST.t = 0.5;
    const k = festToday();
    if (k !== FEST.k) {
      festClear(FEST.soft);
      FEST.veil = FEST.soft;
      FEST.k = k;
      FEST.co = k ? festBuild(k) : null;
      FEST.told = false;
    }
    FEST.soft = false;
    if (FEST.later.length || FEST.old.length) festVeil();
    const lit = !!k && FDEF[k].on(h);
    if (lit !== FEST.lit) {
      FEST.lit = lit;
      if (CROWD.scenes)
        for (const s of CROWD.scenes)
          if (s.fest) {
            s.made = 0;
            for (const p of PEDS)
              if (p.sc === s && !lit) {
                p.sc = null;
                p.fix = 0;
                p.tm = rng() * 9;
                p.ho = null;
                if (p.brain && p.brain.fest) p.brain = null;
              }
          }
    }
    if (lit && !FEST.told && !GAME.active && GAME.on && !FEST.co) {
      FEST.told = true;
      UI.banner(FDEF[k].d, FDEF[k].n);
      UI.toast(FDEF[k].say);
    }
    if (
      k === 'ganesh' &&
      !FEST.co &&
      FEST.marched !== FEST.day &&
      (FEST.pick === 'ganesh' || FEST.day % FESTCAL.length === 2) &&
      h > 16.8 &&
      h < 23
    ) {
      if (!FEST.march) marchStart();
    } else if (FEST.march && (h > 23.4 || h < 5)) marchEnd();
    if ((FEST.rt = (FEST.rt || 0) - 0.5) < 0) {
      FEST.rt = 14;
      if (CROWD.scenes) for (const s of CROWD.scenes) if (s.fest && s.made && !s.n) s.made = 0;
    }
    FEST.band = FEST.band.filter(p => !p.gone && p.beat && (p.sc || p.march));
    FEST.spk = PEDS.filter(p => p.ho === 'sparkP');
    FEST.rng = PEDS.filter(p => p.rang && p.sc);
    if (!FEST.lit && !FEST.march) return;
  }
  if (!FEST.lit) return;
  /* drums for three quarters of a minute, then a breath */ const c = FEST.clock % 62,
    play = c < 47;
  if (play !== FEST.play) {
    FEST.play = play;
    for (const p of FEST.band) if (p.sc && !p.march) p.ho = play ? p.beat : null;
  }
  /* everybody strikes on the same beat */ for (const p of FEST.band) {
    p.ct = FEST.clock * beatClip(p);
    if (p.march) p.ph = (FEST.clock / (2 * FEST.T)) % 1;
  }
  marchStep(dt);
  festCrackers(dt);
  festColours(dt);
  festSky(dt);
  festSound();
});
HOOK.draw.push(dt => {
  if (FEST.co) {
    const t0 = performance.now();
    for (let g = 0; g < 400 && FEST.co; g++) {
      let r;
      try {
        r = FEST.co.next();
      } catch (e) {
        console.error('festival: ' + ((e && e.stack) || e));
        FEST.co = null;
        break;
      }
      if (r.done) FEST.co = null;
      if (performance.now() - t0 > 3.5) break;
    }
  }
  if (FEST.sky) FEST.sky.tick();
  const M = FEST.march,
    r = FEST.rath;
  if (r) {
    r.visible = !!(M && M.on);
    if (r.visible) {
      marchAt(M, M.s - M.plan.rath, 0, _mb);
      r.position.set(_mb.x, groundAt(_mb.x, _mb.z, 1) + 0.0, _mb.z);
      r.rotation.y = dampA(r.rotation.y, Math.atan2(_mb.dx, _mb.dz), 4, dt);
    }
  }
  if (FEST.banner) {
    FEST.banner.visible = FEST.old.length > 0 || (FEST.k === 'ganesh' && !FEST.later.length);
    FEST.banner.material.emissiveIntensity = 0.1 * GU.uGlow.value;
  }
});
/* the cart is solid while it is there */
{
  const f = pushOut;
  pushOut = function (p, r) {
    let h = f(p, r);
    const M = FEST.march,
      t = FEST.rath;
    if (
      M &&
      M.on &&
      t &&
      !p.march &&
      Math.abs(p.x - t.position.x) < 3 &&
      Math.abs(p.z - t.position.z) < 3 &&
      boxPush(p, r, t.position.x, t.position.z, Math.cos(t.rotation.y), Math.sin(t.rotation.y), [0, 0, 0.97, 1.95, 2.9], t.position.y)
    )
      h = true;
    return h;
  };
}
HOOK.save.fest = {
  get: () => ({ d: FEST.day, m: FEST.marched ?? -1 }),
  set: a => {
    FEST.day = a && a.d >= 0 ? Math.floor(a.d) % 1e6 : 0;
    FEST.marched = a && a.m;
    FEST.t = 0;
  },
};
/* a night's sleep passes midnight as well */ HOOK.load.push(async () => {
  if (typeof passTime !== 'function') return;
  const f = passTime;
  passTime = function (h) {
    const a = hourNow();
    f(h);
    if (a + h >= 24) {
      FEST.day += Math.floor((a + h) / 24);
      FEST.h = hourNow();
      FEST.t = 0;
    }
  };
});
/* a row on the settings page, beside the time of day */
HOOK.load.push(async () => {
  if (typeof WORDS_ !== 'undefined')
    Object.assign(WORDS_, {
      Festival: ['त्योहार', 'सण'],
      'By the calendar': ['कैलेंडर से', 'पंचांगानुसार'],
      Ganeshotsav: ['गणेशोत्सव', 'गणेशोत्सव'],
      Navratri: ['नवरात्रि', 'नवरात्री'],
      Diwali: ['दिवाली', 'दिवाळी'],
      Holi: ['होली', 'होळी'],
      Eid: ['ईद', 'ईद'],
      'Start one now, or let the days of the game bring them': [
        'अभी शुरू करें, या खेल के दिनों पर छोड़ दें',
        'आत्ताच सुरू करा, किंवा खेळातल्या दिवसांवर सोडा',
      ],
    });
  if (typeof SETP === 'undefined' || typeof segRow !== 'function') return;
  SETDO.fest = v => festPick(v || 'auto');
  SETP.drop.pic.push(
    segRow(
      'Festival',
      'fest',
      [
        ['auto', 'By the calendar'],
        ['ganesh', 'Ganeshotsav'],
        ['navratri', 'Navratri'],
        ['diwali', 'Diwali'],
        ['holi', 'Holi'],
        ['eid', 'Eid'],
        ['off', 'Off'],
      ],
      'auto',
      'Start one now, or let the days of the game bring them',
    ),
  );
  FEST.pick = FDEF[SET.fest] || SET.fest === 'off' ? SET.fest : 'auto';
});
/* at a pandal you can fold your hands; at the table with sweets there is one for everybody, once a day */
HOOK.act.push(() => {
  if (!FEST.lit || PL.on || PL.dead || PL.item || GAME.war || PL.fightT > 0) return null;
  for (const g of CROWD.goods)
    if (
      g.P === 'modakstall' &&
      FEST.sweet !== FEST.day + FEST.k &&
      hyp(g.x + Math.sin(g.yaw) * 1.3 - PL.x, g.z + Math.cos(g.yaw) * 1.3 - PL.z) < 1.3
    )
      return {
        txt: FEST.k === 'ganesh' ? 'Take a modak' : 'Take a sweet',
        fn: () => {
          if (FEST.sweet === FEST.day + FEST.k) return;
          FEST.sweet = FEST.day + FEST.k;
          PL.hp = Math.min(100, PL.hp + 15);
          PL.st = 100;
          SND.jingle('blip');
          setFace(PL.person, 'friendly', 4);
          if (g.man) setFace(g.man, 'friendly', 5);
          UI.say(
            FEST.k === 'ganesh' ? 'Volunteer' : 'Sweet seller',
            FEST.k === 'ganesh' ? 'Prasad. No money, bhau, this is from everybody. Bappa Morya!' : 'First one is a gift. Eid Mubarak!',
            3,
          );
        },
      };
  if (FEST.k === 'ganesh' && !(FEST.bow > 0))
    for (const q of FEST.hub) {
      const dx = PL.x - q.x,
        dz = PL.z - q.z,
        u = dx * Math.cos(q.yaw) - dz * Math.sin(q.yaw),
        v = dx * Math.sin(q.yaw) + dz * Math.cos(q.yaw);
      if (Math.abs(u) < 2.4 && v > 1.4 && v < 4.4)
        return {
          txt: 'Fold your hands',
          fn: () => {
            FEST.bow = 3.6;
            PL.yaw = q.yaw + PI;
            PL.person.ho = 'namas';
            setFace(PL.person, 'friendly', 4);
            if (FEST.bowed !== FEST.day) {
              FEST.bowed = FEST.day;
              if (typeof respect === 'function') respect(1);
            }
          },
        };
    }
  return null;
});
HOOK.sim.push(dt => {
  if (!(FEST.bow > 0)) return;
  FEST.bow -= dt;
  if (FEST.bow <= 0 || PL.on || PL.sp > 0.4) {
    FEST.bow = 0;
    if (PL.person.ho === 'namas') PL.person.ho = null;
  }
});
