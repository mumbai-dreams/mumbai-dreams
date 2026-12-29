/* ============================================================
   16k  AT WORK FOR SURYA: the crane that lifts iron from the yard to the fourteenth floor, the lorry with its turning drum, the lift outside the frame,
        women with pans on their heads, a welder high up in the evening; in the glass hall people who listen; before the last house people who do not. And
        the house at the end of Marine Drive with its guards and clerks. Everything rests when you are far away (plots, frames, numbers: 09h, 09i, 09j)
   ============================================================ */
const SCL = {
  t: 0,
  men: null,
  hall: null,
  folk: null,
  lane: null,
  hq: null,
  bed: null,
  gk: 0,
  dr: 0,
  hy: 0,
  hw: 0,
  weld: null,
  wt: 3,
  wi: 0,
  ph: 0,
  pt: 0,
  said: 0,
  gl: null,
  cage: null,
  stop: 0,
  noise: 0,
};
const scWork = () => {
    const h = hourNow();
    return h > 8 && h < 18.6 && WX.rain < 0.55;
  },
  scHallOpen = () => {
    const h = hourNow();
    return h > 9.7 && h < 20.2;
  };
/* a person at a place of the plot. st: what he does, hold: what his hands do */
function scMan(L, P, x, z, y, a, role, st, hold) {
  const q = P.w(x, z),
    p = extra(q[0], q[1], a + P.yaw, { role, st: st === 'sit' ? 'sit' : 'idle', stay: 1 });
  p.y = y + CURB;
  p.st = st;
  p.st0 = st;
  if (hold) p.ho = hold;
  L.push(p);
  return p;
}
function scGo(p, x, z, v, dt) {
  const dx = x - p.x,
    dz = z - p.z,
    d = hyp(dx, dz);
  if (d < 0.25) {
    p.sp = 0;
    return true;
  }
  p.sp = v;
  p.st = 'walk';
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 7, dt);
  const s = Math.min(d, v * dt);
  p.x += (dx / d) * s;
  p.z += (dz / d) * s;
  return false;
}
function scOff(k) {
  for (const p of SCL[k] || []) {
    p.keep = p.hold = false;
    p.gone = 1;
  }
  SCL[k] = null;
}
/* the ways of the women who carry: from the heaps to the frame and back; of the clerks: from the road to the hall */
const SCROUND = [
    [-17.2, -32.4],
    [1.6, -33.4],
    [10.6, -46.8],
    [23.5, -47.2],
    [31.5, -47.2],
  ],
  SCCLERK = [
    [-7.5, 32],
    [-3, 18],
    [1, 4.5],
  ];
function scWorkers() {
  const L = (SCL.men = []),
    P = SCW.B,
    T = SCT,
    m = (...a) => scMan(L, P, ...a),
    n = [3, 4, 5, 6][Q.level];
  for (let i = 0; i < n; i++) {
    const k = (i / n) * (SCROUND.length - 1) * 2,
      j = Math.floor(k) % (SCROUND.length - 1),
      q = SCROUND[j],
      p = m(q[0], q[1], 0.03, 0, 'builderF', 'walk');
    p.leg = j + 1;
    p.dir = i & 1 ? 1 : -1;
    if (p.dir < 0) p.leg = j;
  }
  /* tying iron on the raft, reading the plan, pointing at the crane, a break on sacks, on the floors above */ m(
    -26,
    -56,
    0.55,
    1.2,
    'builder',
    'squat',
    'fry',
  );
  m(-23.6, -60.6, 0.55, -2.4, 'builder', 'squat', 'serve');
  m(-6.4, -47.6, 0.03, -2.4, 'builder', 'idle', 'paper');
  m(-5.1, -48.5, 0.03, -2.0, 'office', 'listen');
  m(-19.2, -44.6, 0.03, -2.6, 'builder', 'guide');
  m(20.6, -28.8, 0.03, -0.3, 'builder', 'squat');
  m(22.0, -28.4, 0.03, -0.9, 'builder', 'talk');
  if (Q.level) {
    m(T.x - 11, T.z + 9.5, T.fh * 5, 0.3, 'builder', 'squat', 'serve');
    m(T.x + 6, T.z + 10.4, T.fh * 8, 0.1, 'builder', 'idle', 'hips');
    m(T.x - 3, T.z + 9.2, T.top, -0.5, 'builder', 'squat', 'fry');
    m(T.x + 9, T.z + 3, T.top, 2, 'builder', 'idle');
    m(T.x - 9, T.z + 5, T.top, -1.2, 'builder', 'guide');
  }
  m(11.2, -3.4, 0.03, 0.1, 'guard', 'idle').guard = 1;
}
function scVisitors() {
  const L = (SCL.hall = []),
    P = SCW.B,
    y = SCX.y,
    T = SCTAB,
    m = (...a) => scMan(L, P, ...a);
  const r = m(47.8, -5.2, y, 0, 'officeF', 'idle');
  r.host = 1;
  m(T.x - 1.4, T.z + T.hd + 0.62, y, PI, 'uncle', 'listen');
  m(T.x - 0.5, T.z + T.hd + 0.7, y, PI + 0.2, 'saree', 'idle');
  const g = m(T.x + 1.3, T.z - T.hd - 0.6, y, -0.2, 'suit', 'talk');
  g.host = 2;
  if (Q.level) {
    m(29.2, -14.9, y, PI, 'student', 'idle');
    m(33.4, -14.8, y, PI, 'kurta', 'idle', 'back');
    m(25.8, -5.3, y, 0.1, 'chaiwala', 'idle');
    const S = SCP.seats || [];
    for (const i of [1, 2, 9, 12])
      if (S[i]) {
        const p = m(S[i][0], S[i][1], y - 0.02, PI, ['ajoba', 'aaji', 'man', 'saree'][[1, 2, 9, 12].indexOf(i)], 'sit');
        p.y = y + CURB - 0.03;
      }
  }
}
/* those who have not signed, those who have, and one who only reads */
function scNeighbours() {
  const L = (SCL.folk = []),
    P = SCW.B,
    m = (...a) => scMan(L, P, ...a);
  m(-12.8, 1.15, 0, PI - 0.1, 'man', 'idle', 'back').side = 0;
  m(-7.0, 0.7, 0, 1.2, 'aaji', 'talk').side = -1;
  m(-5.8, 1.05, 0, -1.9, 'uncle', 'listen').side = -1;
  m(-15.6, 1.1, 0, PI + 0.3, 'saree', 'idle').side = 1;
}
/* behind the blue fence of Chandan Lane (09k): men at the drill while there is work, before breakfast and before supper somebody who used to live there, and at night, when the guard of the day has gone home, another one on his chair */
const scNight = () => {
  const h = hourNow();
  return h > 20.2 || h < 7.8;
};
const scTenantHour = () => {
  const h = hourNow();
  return (h > 6.8 && h < 10.2) || (h > 16.4 && h < 20.4);
};
function scLaneFolk() {
  const L = (SCL.lane = []),
    P = CHANDAN,
    m = (...a) => scMan(L, P, ...a),
    A = SCC.at;
  if (scNight()) {
    const p = m(A.watch[0], A.watch[1] + 0.02, 0, 0, 'guard', 'sit');
    p.y = CURB - 0.05;
    p.watch = 1;
  }
  if (scTenantHour() && WX.rain < 0.5) m(A.tenant[0], A.tenant[1], 0, PI, 'ajoba', 'idle', 'back').tenant = 1;
  if (scWork()) {
    m(26.6, -41.0, 0.03, 0.3 + PI, 'builder', 'guide');
    m(30.6, -40.4, 0.03, PI + 0.25, 'builder', 'idle', 'hips');
    m(24.4, -39.2, 0.03, 2.4, 'office', 'idle', 'paper');
    if (Q.level) {
      m(-25.2, -18.6, 0.03, -PI / 2, 'builder', 'idle', 'hips');
      m(-7.0, -49.8, 0.03, 0.4, 'builder', 'squat', 'serve');
      m(29.2, -10.6, 0.03, 0.2, 'officeF', 'idle');
    }
  }
}
function scClerks() {
  const L = (SCL.hq = []),
    P = SCW.H,
    y = SCQ.plinth,
    m = (...a) => scMan(L, P, ...a);
  for (const s of [-1, 1]) {
    const p = m(SCQ.x - 3 + s * 3.9, SCQ.z + 15.2, y, 0, 'guard', 'idle');
    p.guard = 1;
  }
  const Z = SCQ.z + 3.2;
  for (const x of [-2.3, 2.3]) {
    const p = m(SCQ.x + x, Z + 2.0, y, 0, x < 0 ? 'officeF' : 'office', 'idle');
    p.host = 3;
  }
  for (let i = 0; i < [2, 3, 4, 5][Q.level]; i++) {
    const p = m(SCCLERK[0][0], SCCLERK[0][1] + i * 2, 0, PI, i & 1 ? 'officeF' : 'suit', 'walk');
    p.leg = 1;
    p.dir = 1;
    p.wait = i * 7;
  }
  if (Q.level) {
    m(SCQ.x - 12.4, SCQ.z + 7.4, y, 2.7, 'suit', 'talk');
    m(SCQ.x - 11.0, SCQ.z + 7.9, y, -2.4, 'modern', 'listen');
    m(40, 9.4, 0, 0.1, 'tourist', 'photo');
    m(-21, 21, 0.03, 0, 'office', 'idle');
  }
}

/* ---------- the crane: down, hook on, up, turn, down again. With rain or wind and at night it swings free, as they all do ---------- */
const SCJOB = [
  [-1.115, 0.985, 56.1],
  [1.41, 0.3, 9.6],
];
function scCraneStep(dt) {
  const K_ = SCK,
    S = SCL,
    near = (v, to, r) => (Math.abs(to - v) <= r * dt ? to : v + Math.sign(to - v) * r * dt);
  let { a, u, d } = K_;
  if (!scWork()) {
    a = damp(a, 2.35 + 0.16 * Math.sin(GU.uTime.value * 0.05) + 0.05 * Math.sin(GU.uTime.value * 0.13), 0.12, dt);
    u = near(u, 0.25, 0.02);
    d = near(d, 6, 0.8);
    scCraneSet(a, u, d);
    return;
  }
  const [ta, tu, td] = SCJOB[(S.ph >> 1) & 1],
    up = S.ph & 1;
  if (S.pt > 0) {
    S.pt -= dt;
  } else if (!up) {
    /* over the place: turn first, then let down */ const da = ta - a;
    if (Math.abs(da) > 0.004 || Math.abs(tu - u) > 0.004) {
      S.v = damp(S.v || 0, clamp(da * 0.6, -0.066, 0.066), 0.8, dt);
      a += Math.abs(da) < 0.02 ? da * Math.min(1, dt) : S.v * dt;
      u = near(u, tu, 0.022);
      d = near(d, 5, 1.1);
    } else {
      d = near(d, td, 1.25);
      if (Math.abs(d - td) < 0.01) {
        S.ph++;
        S.pt = 7;
        S.v = 0;
      }
    }
  } else {
    d = near(d, 5, 1.25);
    if (d < 5.01) {
      S.ph = (S.ph + 1) & 3;
      S.pt = 0.5;
    }
  }
  scCraneSet(a, u, d);
}
/* the cage of the lift outside the frame, sliding gate of the lorries */
function scCageGeo() {
  const g = new GB(700);
  g.mat(K.paint, 0x2f6f9f, 0.5, 0.2);
  for (const x of [-0.75, 0.7]) for (const z of [-0.62, 0.57]) g.box(x, 0, z, x + 0.05, 2.1, z + 0.05, 'td');
  g.box(-0.75, 2.1, -0.62, 0.75, 2.16, 0.62);
  scZinc(g, 0.7);
  g.box(-0.75, -0.05, -0.62, 0.75, 0, 0.62);
  for (let i = 0; i < 9; i++) for (const x of [-0.74, 0.72]) g.box(x, 0.1 + i * 0.13, -0.6, x + 0.015, 0.13 + i * 0.13, 0.6);
  g.mat(K.ceramic, 0xffedc8, 0.35, 0, 0.85);
  g.ball(0, 2.05, 0, 0.08, 0.08, 7, 4, null, -0.98);
  return g.geo();
}
function scLeafGeo() {
  const g = new GB(900);
  scBlue(g);
  for (const y of [0.12, 1.1, 2.24]) g.box(-4.4, y, -0.03, 4.4, y + 0.08, 0.03);
  for (let i = 0; i <= 8; i++) g.box(-4.4 + i * 1.1 - 0.03, 0.12, -0.03, -4.4 + i * 1.1 + 0.03, 2.32, 0.03, 'd');
  g.mat(K.plain, [0.07, 0.27, 0.56], 0.42, 0.15);
  g.box(-4.36, 0.2, -0.012, 4.36, 2.24, 0.012);
  g.push();
  g.sub(0, 0.75, 0.035);
  scCrest(g, 0.95, 0);
  g.pop();
  g.push();
  g.sub(0, 0.75, -0.035, PI);
  scCrest(g, 0.95, 0);
  g.pop();
  g.mat(K.rubber, 0x1c1c1e, 0.8);
  for (const x of [-3.9, 3.9])
    g.lathe(
      x,
      0,
      [
        [0.05, 0.0],
        [0.09, 0.03],
        [0.09, 0.09],
        [0.05, 0.12],
      ],
      10,
    );
  return g.geo();
}
const _sl = new THREE.Matrix4(),
  sc_so = new THREE.Matrix4(),
  scPlace = (m, x, y, z, a, P = SCW.B) => {
    const q = P.w(x, z);
    m.matrix.copy(_sl.makeTranslation(q[0], y + CURB, q[1])).multiply(sc_so.makeRotationY(a + P.yaw));
    m.matrixWorldNeedsUpdate = true;
  };

/* ---------- what you can do ---------- */
const SCSAY = {
  host: [
    'Welcome to Surya One. Tea is on the left, tomorrow is on the table.',
    'Four towers, one garden, water all day. Any question about the paper, please ask the paper.',
    'The old lane comes back as a courtyard. With a plaque.',
    'If you have house number nine on your mind: so do we.',
  ],
  no: [
    'My husband is in the wall photograph in there. How do you move a wall?',
    'They sent flowers first, then a surveyor. I kept the flowers.',
    'I read the paper twice. My name is spelled right, everything else is not.',
  ],
  yes: [
    'You have not carried water up four floors for thirty years. I signed.',
    'My daughter wants a door that closes. Is that greed?',
    'Let them build it. Only let them write down the date.',
  ],
  watch: [
    'Gate 2 is shut. Office from ten to six. After nine there is nobody here, that is what I am told to say.',
    'The lane? This is not a lane. This is plot four hundred and seventeen.',
    'They gave me a torch and a fence. The chair is mine, I brought it from home.',
  ],
  tenant: [
    'I come every evening and stand where my door was. In sixty years nobody asked me what I was doing here. Now they ask.',
    'Up there, the wall with the colours. Every colour was a family. We fought about the stairs, never about the colours.',
    'They have not taken the lane away. They have only put a fence before it, so that nobody misses it.',
  ],
  keys: ['Thirty-six keys on thirty-six nails, each with a room number. The doors are gone. Nobody wanted to throw the keys away.'],
  notice: ['Public notice. Plot 417, J S S Road: cleared for redevelopment. Tenants on record: none.'],
  door9: ['A green door with a nine on it. It still opens. There is only nothing left to close it on.'],
  plate: ['Meher Mansion, Chandan Lane, 1931. White letters on blue, still screwed to the last piece of wall.'],
  read: [
    'Water on every floor. A lift. A roof that does not leak. He has ticked every line.',
    'Paper first, they have painted. The paint is still wet at the bottom.',
  ],
  guard: [
    'Lorries on the left, dreams on the right. The hall is open till eight.',
    'Helmet if you go in. The bricks do not look down.',
    'Twelve days without an accident. It was eleven for a long time.',
  ],
  desk: [
    'Mr Suryavanshi is not in the house. He is never in the house and always in the building.',
    'Suggestions go in the box. Yes, that one. No, it does not open.',
    'Visitors are welcome in the hall. The lifts know who may go up.',
  ],
};
const scSpeak = (who, k) => {
  const L = SCSAY[k];
  UI.say(who, L[SCL.said++ % L.length]);
};
ACT1.push(() => {
  if (PL.on || PL.dead) return;
  let [x, z] = CHANDAN.l(PL.x, PL.z);
  if (x > -32 && x < 42 && z > -82 && z < 3.2 && PL.y < 3) {
    for (const p of SCL.lane || []) {
      if (p.gone || p.st === 'down' || !(p.watch || p.tenant) || hyp(p.x - PL.x, p.z - PL.z) > 1.9) continue;
      return p.watch
        ? { txt: 'Speak to the watchman', fn: () => scSpeak('Night watchman', 'watch') }
        : { txt: 'Stand with him', fn: () => scSpeak('Old tenant', 'tenant') };
    }
    for (const [n, r, txt, who] of [
      ['keys', 1.7, 'Look at the keys', 'The keys'],
      ['notice', 1.2, 'Read the notice', 'The notice'],
      ['plate', 1.15, 'Read the plate', 'The plate'],
      ['door9', 1.6, 'Look at the door', 'Room 9'],
    ]) {
      const q = SCC.at[n];
      if (hyp(x - q[0], z - q[1]) < r) return { txt, fn: () => scSpeak(who, n) };
    }
    return;
  }
  [x, z] = SCW.B.l(PL.x, PL.z);
  const y = PL.y - CURB;
  if (x > -58 && x < 58 && z > -116 && z < 8) {
    if (Math.abs(x - 24) < 1.8 && z > -78.4 && z < -74.2) {
      if (y < 1.5) return { txt: 'Workers’ lift: up to the top floor', fn: () => scRide(1) };
      if (y > 40) return { txt: 'Workers’ lift: down to the yard', fn: () => scRide(0) };
    }
    if (y > 40 && Math.abs(x - SCT.x) < 15 && Math.abs(z - SCT.z) < 12 && hyp(x - 24, z + 71.5) < 3.2)
      return { txt: 'Workers’ lift: down to the yard', fn: () => scRide(0) };
    if (y > 3) return;
    const who = (L, f) => {
      let b = 2.0,
        r = null;
      for (const p of L || []) {
        if (p.gone || p.st === 'down' || !f(p)) continue;
        const d = hyp(p.x - PL.x, p.z - PL.z);
        if (d < b) {
          b = d;
          r = p;
        }
      }
      return r;
    };
    let p = who(SCL.hall, q => q.host);
    if (p)
      return {
        txt: 'Ask about the plan',
        fn: () => {
          p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
          scSpeak('Surya Cityworks', 'host');
        },
      };
    p = who(SCL.folk, q => q.side !== undefined);
    if (p)
      return {
        txt: p.side ? 'Listen to the neighbours' : 'Read the boards',
        fn: () => {
          if (p.side) p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
          scSpeak(
            p.side < 0 ? 'House number nine' : p.side > 0 ? 'Neighbour' : 'The boards',
            p.side < 0 ? 'no' : p.side > 0 ? 'yes' : 'read',
          );
        },
      };
    p = who(SCL.men, q => q.guard);
    if (p)
      return {
        txt: 'Speak to the watchman',
        fn: () => {
          p.yaw = Math.atan2(PL.x - p.x, PL.z - p.z);
          scSpeak('Watchman', 'guard');
        },
      };
    if (scHallOpen() && Math.abs(x - SCTAB.x) < SCTAB.hw + 0.9 && Math.abs(z - SCTAB.z) < SCTAB.hd + 0.95 && z > SCTAB.z)
      return { txt: 'Look at the city of tomorrow', fn: scModelView };
    return;
  }
  [x, z] = SCW.H.l(PL.x, PL.z);
  if (Math.abs(x) < 60 && Math.abs(z) < 46)
    for (const p of SCL.hq || [])
      if (p.host === 3 && !p.gone && hyp(p.x - PL.x, p.z - PL.z) < 2.6)
        return { txt: 'Ask at the desk', fn: () => scSpeak('Front desk', 'desk') };
});
/* up on the frame: the best view of the station, the sea road and both sides of the argument */
function scRide(up) {
  const q = up ? SCW.B.w(24, -71.2) : SCW.B.w(24, -77.8);
  SCL.hw = 4;
  liftTo(q[0], q[1], (up ? SCT.top : 0.22) + CURB, SCW.B.yaw + (up ? 0 : PI));
  if (up && !LIFE.seen.surya) {
    LIFE.seen.surya = 1;
    UI.toast('From here the old roofs look like a map. Somebody has already coloured it in');
  }
}
/* a slow look round the model, as long as you stand still */
function scModelView() {
  const P = SCW.B,
    T = SCTAB;
  SCL.view = { t: 0 };
  UI.toast('Move to step back');
}
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    const V = SCL.view;
    if (!V) {
      uc(dt);
      return;
    }
    V.t += dt;
    if (PANEL.on || PL.on || PL.dead || (V.t > 0.4 && Math.abs(IN.mx) + Math.abs(IN.my) > 0.3) || V.t > 26) {
      SCL.view = null;
      CAM.snap = true;
      uc(dt);
      return;
    }
    const P = SCW.B,
      T = SCTAB,
      a = -0.75 + V.t * 0.055,
      r = lerp(3.1, 2.1, smooth(0, 14, V.t)),
      h = SCX.y + T.h + lerp(1.35, 0.62, smooth(0, 14, V.t)),
      q = P.w(T.x + Math.sin(a) * r * 1.25, T.z + Math.cos(a) * r * 0.72),
      c = P.w(T.x, T.z - 0.12);
    camera.position.set(q[0], h + CURB, q[1]);
    camera.lookAt(c[0], SCX.y + T.h + 0.3 + CURB, c[1]);
    if (Math.abs(camera.fov - 46) > 0.1) {
      camera.fov = CAM.fov = 46;
      camera.updateProjectionMatrix();
    }
    CAM.snap = true;
  };
}

/* ---------- every step ---------- */
HOOK.sim.push(dt => {
  const S = SCL;
  if (!SCS.far.length) return;
  const P = SCW.B,
    dx = PL.x - P.x,
    dz = PL.z - P.z,
    d = hyp(dx - 38, dz + 26);
  if (d < 420) {
    if ((S.t -= dt) < 0) {
      S.t = 0.45;
      const w = scWork(),
        o = scHallOpen(),
        rest = GAME.war;
      if (w && !S.men && d < 130 && !rest) scWorkers();
      if (S.men && (!w || d > 175)) scOff('men');
      if (o && !S.hall && d < 90 && !rest) scVisitors();
      if (S.hall && (!o || d > 120)) scOff('hall');
      const h = hourNow(),
        day = h > 7 && h < 21.5 && WX.rain < 0.4;
      if (day && !S.folk && d < 95 && !rest) scNeighbours();
      if (S.folk && (!day || d > 125)) scOff('folk');
      /* sound: breaker, compressor, hammers, from the middle of the frame */ if (SND.ok && SND.bed && SND.hear) {
        if (!S.bed) S.bed = SND.bed('works');
        const q = P.w(6, -46),
          H = SND.hear(q[0], q[1], 24, 330, 6);
        S.bed.set(w ? H.g * 0.52 : 0, H.pan, Math.min(H.lp, 7000), 0.8, 0.96);
      }
    }
  }
  {
    const e = hyp(PL.x - CHANDAN.x, PL.z - CHANDAN.z);
    if (e < 200) {
      const k = (scWork() ? 1 : 0) + (scTenantHour() ? 2 : 0) + (scNight() ? 4 : 0);
      if (!S.lane && e < 92 && !GAME.war) {
        S.lk = k;
        scLaneFolk();
      }
      if (S.lane && (e > 120 || (S.lk !== k && e > 62))) scOff('lane');
    } else if (S.lane) scOff('lane');
  }
  if (S.men)
    for (const p of S.men) {
      if (p.st === 'down' || p.leg === undefined) continue;
      if (p.wait > 0) {
        p.wait -= dt;
        p.st = 'idle';
        p.sp = 0;
        continue;
      }
      const q = SCROUND[p.leg],
        w = P.w(q[0] + (p.dir < 0 ? 0.9 : 0), q[1] + (p.dir < 0 ? 0.7 : 0));
      if (scGo(p, w[0], w[1], p.dir < 0 ? 1.12 : 0.92, dt)) {
        const n = p.leg + p.dir;
        if (n < 0 || n >= SCROUND.length) {
          p.dir *= -1;
          p.wait = 3 + rng() * 5;
          p.leg += p.dir;
        } else p.leg = n;
      }
    }
  {
    const H = SCW.H,
      e = hyp(PL.x - H.x, PL.z - H.z),
      h = hourNow(),
      day = h > 8 && h < 20.5;
    if (e < 260) {
      if (day && !S.hq && e < 105 && !GAME.war) scClerks();
      if (S.hq && (!day || e > 140)) scOff('hq');
    }
    if (S.hq)
      for (const p of S.hq) {
        if (p.leg === undefined || p.st === 'down') continue;
        if (p.wait > 0) {
          p.wait -= dt;
          p.st = 'idle';
          p.sp = 0;
          continue;
        }
        const q = SCCLERK[p.leg],
          w = H.w(q[0], q[1]);
        if (scGo(p, w[0], w[1], 1.35, dt)) {
          const n = p.leg + p.dir;
          if (n < 0 || n >= SCCLERK.length) {
            p.dir *= -1;
            p.wait = 6 + rng() * 14;
            p.leg += p.dir;
          } else p.leg = n;
        }
        p.y = Math.max(CURB, groundAt(p.x, p.z, p.y + 0.5));
      }
  }
  /* the gate stands open while they work, for lorries and for anybody who dares */ {
    const near = d < 60,
      want = near && scWork() ? 1 : 0;
    if (want !== S.gw && near) {
      S.gw = want;
      const q = P.w(7.3, -0.6);
      SND.shot && SND.shot('gr_metal', { x: q[0], z: q[1], ref: 6, max: 70, g: 0.5, rate: 0.7 });
    }
    S.gk = damp(S.gk, want, 1.1, dt);
    if (SCS.gate !== undefined) SOLID.h[SCS.gate] = S.gk > 0.55 ? -9 : 2.5 + CURB;
  }
});
HOOK.draw.push(dt => {
  if (!SCS.far.length) return;
  const S = SCL,
    P = SCW.B,
    x = camera.position.x - P.x,
    z = camera.position.z - P.z,
    d = hyp(x - 38, z + 26);
  const part = (N, gen, d) => {
    const on = d < (N.on ? N.R1 : N.R0 + 20);
    if (!N.done && d < N.R0 + 50) {
      if (!N.gen) N.gen = gen();
      const t0 = performance.now();
      do {
        if (N.gen.next().done) {
          N.done = true;
          N.gen = null;
          break;
        }
      } while (performance.now() - t0 < 2.2);
    }
    if (on !== N.on) {
      N.on = on;
      for (const m of N.m) m.visible = on;
    }
    const s = d < 170 ? 1 : 0;
    if (s !== N.sh) {
      N.sh = s;
      for (const m of N.m) if (m.material === MAT.kit) m.castShadow = !!s;
    }
  };
  part(SCS, () => scSiteFine(scAdd), d);
  part(SCQ, () => scHqFine(scHqAdd), hyp(camera.position.x - SCW.H.x, camera.position.z - SCW.H.z));
  part(SCC, () => scLaneFine(scLaneAdd), hyp(camera.position.x - CHANDAN.x, camera.position.z - CHANDAN.z));
  if (d < 1500) {
    scCraneStep(Math.min(dt, 0.1));
  }
  if (SCC.far.length && (SCL.cn = (SCL.cn || 0) + 1) % 2 === 0) chandanCranes(GU.uTime.value);
  const near = d < 300;
  SCS.drum.visible = near;
  S.gl.visible = S.cage.visible = near;
  if (!near) return;
  S.dr += dt * (scWork() ? 1.15 : 0);
  {
    const [mx, mz, ma] = SCP.mixer,
      q = P.w(mx, mz),
      m = SCS.drum.matrix;
    m.copy(_sl.makeTranslation(q[0], 0.02 + CURB, q[1]))
      .multiply(sc_so.makeRotationY(ma + P.yaw))
      .multiply(_sl.makeTranslation(SCDR[0], SCDR[1], SCDR[2]))
      .multiply(sc_so.makeRotationX(SCDR[3]))
      .multiply(_sl.makeRotationY(S.dr));
    SCS.drum.matrixWorldNeedsUpdate = true;
  }
  /* lift: a stop on some floor, then the next */ if ((S.stop -= dt) < 0) {
    const y = S.hw > 0 ? ((S.hw -= dt), 0) : S.hy;
    if (Math.abs(S.cy - y) < 0.05) {
      S.stop = 4 + hash(GU.uTime.value) * 9;
      S.hy = scWork() ? Math.floor(hash(GU.uTime.value * 3.3) * 15) * SCT.fh + 0.22 : 0.22;
    } else S.cy += clamp(y - S.cy, -1, 1) * Math.min(1, (dt * 1.6) / Math.max(0.2, Math.abs(y - S.cy))) * Math.max(0.2, Math.abs(y - S.cy));
  }
  scPlace(S.cage, SCT.x - 6, S.cy, SCT.z - 14.55, 0);
  scPlace(S.gl, lerp(7.3, 16.35, smooth(0, 1, S.gk)), 0, -0.68, 0);
  /* welding: blue-white, never steady, on one floor after the other */ {
    const G = SCS.wg,
      h = hourNow(),
      on = h > 8 && h < 21.5 && WX.rain < 0.3;
    if ((S.wt -= dt) < 0) {
      S.wi = S.wi ? 0 : 1;
      S.wt = S.wi ? 1.5 + hash(GU.uTime.value) * 5 : 2 + hash(GU.uTime.value + 7) * 9;
      if (S.wi) {
        const f = 4 + Math.floor(hash(GU.uTime.value * 1.7) * 10),
          q = P.w(SCT.x - 12 + hash(f * 3.3) * 24, SCT.z + 12.2);
        G.pos.setXYZW(0, q[0], f * SCT.fh + 1 + CURB, q[1], 1.5);
        G.pos.needsUpdate = true;
      }
    }
    const k = on && S.wi ? 0.25 + 1.1 * Math.pow(hash(Math.floor(GU.uTime.value * 26)), 2) : 0;
    G.col.setXYZ(0, 1.5 * k, 1.9 * k, 2.9 * k);
    G.col.needsUpdate = true;
    G.mesh.visible = k > 0;
  }
});
HOOK.load.push(scPictures);
HOOK.load.push(() => {
  if (!SCS.far.length) return;
  const S = SCL,
    mk = (geo, n) => {
      const m = new THREE.Mesh(geo, MAT.kit);
      m.castShadow = m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      m.visible = false;
      m.userData.lm = 'surya ' + n;
      onceOnGPU(geo);
      scene.add(m);
      return m;
    };
  S.cage = mk(scCageGeo(), 'cage');
  S.gl = mk(scLeafGeo(), 'gate leaf');
  S.cy = 0.22;
  S.hy = 0.22;
  {
    const G = (SCS.wg = new Glows(1, { dynamic: true, min: 0.002 }));
    G.add(0, -50, 0, 1, 0, 0, 0);
    G.commit();
    G.mesh.visible = false;
    scene.add(G.mesh);
  }
  if (!SIGHTL.some(q => q[0] === 'suryaone'))
    SIGHTL.push(
      ['suryaone', 'Surya One, building site', 'सूर्या वन, बांधकाम'],
      ['suryahq', 'Surya Cityworks', 'सूर्या सिटीवर्क्स'],
      ['chandan', 'Chandan Lane, fenced off', 'चंदन गल्ली, बंद'],
    );
  if (typeof SIGHTS !== 'undefined') {
    const a = SCW.B.w(7, 3),
      b = SCW.H.w(-7, 38);
    SIGHTS.push(
      [
        'Surya One',
        Math.round(a[0]),
        Math.round(a[1]),
        'Fourteen floors up, one house still standing. Read both boards before you make up your mind.',
      ],
      [
        'Surya Cityworks',
        Math.round(b[0]),
        Math.round(b[1]),
        'Thirty-one floors, and every one of them has turned away a little from the one below.',
      ],
    );
  }
  if (typeof WORDS_ !== 'undefined')
    for (const l of `Welcome to Surya One. Tea is on the left, tomorrow is on the table.|सूर्या वन में आपका स्वागत है। चाय बाईं ओर, आने वाला कल मेज़ पर।|सूर्या वनमध्ये स्वागत. चहा डावीकडे, उद्याचा दिवस टेबलावर.
Four towers, one garden, water all day. Any question about the paper, please ask the paper.|चार टावर, एक बाग़, दिन भर पानी। काग़ज़ का सवाल हो तो काग़ज़ से पूछिए।|चार टॉवर, एक बाग, दिवसभर पाणी. कागदाबद्दल काही विचारायचं असेल तर कागदालाच विचारा.
The old lane comes back as a courtyard. With a plaque.|पुरानी गली आँगन बनकर लौटेगी। साथ में एक तख़्ती।|जुनी गल्ली अंगण होऊन परत येईल. सोबत एक पाटी.
If you have house number nine on your mind: so do we.|घर नंबर नौ के बारे में सोच रहे हैं? हम भी।|घर क्रमांक नऊ मनात आहे? आमच्याही.
My husband is in the wall photograph in there. How do you move a wall?|अंदर दीवार की तस्वीर में मेरे पति हैं। दीवार कैसे ले जाते हैं?|आत भिंतीवरच्या फोटोत माझा नवरा आहे. भिंत कशी हलवतात?
They sent flowers first, then a surveyor. I kept the flowers.|पहले फूल भेजे, फिर नापने वाला। फूल मैंने रख लिए।|आधी फुलं पाठवली, मग मोजणीदार. फुलं मी ठेवून घेतली.
I read the paper twice. My name is spelled right, everything else is not.|काग़ज़ दो बार पढ़ा। मेरा नाम सही लिखा है, बाक़ी कुछ नहीं।|कागद दोनदा वाचला. माझं नाव बरोबर आहे, बाकी काहीच नाही.
You have not carried water up four floors for thirty years. I signed.|तीस साल चार मंज़िल पानी चढ़ाया होता तो जानते। मैंने दस्तख़त कर दिए।|तीस वर्षं चार मजले पाणी वाहिलं असतंत तर कळलं असतं. मी सही केली.
My daughter wants a door that closes. Is that greed?|मेरी बेटी को एक बंद होने वाला दरवाज़ा चाहिए। यह लालच है?|माझ्या मुलीला बंद होणारं दार हवंय. हा हव्यास आहे का?
Let them build it. Only let them write down the date.|बनाने दो। बस तारीख़ लिखकर दें।|बांधू द्या. फक्त तारीख लिहून द्या.
Water on every floor. A lift. A roof that does not leak. He has ticked every line.|हर मंज़िल पर पानी। लिफ़्ट। ऐसी छत जो न टपके। उसने हर लाइन पर निशान लगाया है।|प्रत्येक मजल्यावर पाणी. लिफ्ट. न गळणारं छप्पर. त्याने प्रत्येक ओळीवर खूण केली आहे.
Paper first, they have painted. The paint is still wet at the bottom.|पहले काग़ज़, उन्होंने लिखा है। नीचे का रंग अभी गीला है।|आधी कागद, असं त्यांनी रंगवलंय. खालचा रंग अजून ओला आहे.
Lorries on the left, dreams on the right. The hall is open till eight.|ट्रक बाएँ, सपने दाएँ। हॉल आठ बजे तक खुला है।|ट्रक डावीकडे, स्वप्नं उजवीकडे. हॉल आठपर्यंत उघडा आहे.
Helmet if you go in. The bricks do not look down.|अंदर जाना हो तो हेलमेट। ईंटें नीचे देखकर नहीं गिरतीं।|आत जायचं तर हेल्मेट. विटा खाली बघून पडत नाहीत.
Twelve days without an accident. It was eleven for a long time.|बारह दिन से कोई हादसा नहीं। बहुत दिन तक ग्यारह ही लिखा था।|बारा दिवस अपघात नाही. बरेच दिवस अकराच लिहिलं होतं.
Mr Suryavanshi is not in the house. He is never in the house and always in the building.|सूर्यवंशी साहब अंदर नहीं हैं। वे अंदर कभी नहीं होते, और हर मंज़िल पर होते हैं।|सूर्यवंशी साहेब आत नाहीत. ते कधीच आत नसतात, आणि प्रत्येक मजल्यावर असतात.
Suggestions go in the box. Yes, that one. No, it does not open.|सुझाव इस डिब्बे में डालिए। हाँ, यही। नहीं, यह खुलता नहीं।|सूचना या पेटीत टाका. हो, हीच. नाही, ती उघडत नाही.
Visitors are welcome in the hall. The lifts know who may go up.|मेहमानों का हॉल में स्वागत है। ऊपर कौन जाएगा, यह लिफ़्ट जानती है।|पाहुण्यांचं हॉलमध्ये स्वागत आहे. वर कोण जाईल ते लिफ्टला माहीत आहे.
Workers’ lift: up to the top floor|मज़दूरों की लिफ़्ट: ऊपर आख़िरी मंज़िल तक|कामगारांची लिफ्ट: वर शेवटच्या मजल्यावर
Workers’ lift: down to the yard|मज़दूरों की लिफ़्ट: नीचे मैदान तक|कामगारांची लिफ्ट: खाली आवारात
From here the old roofs look like a map. Somebody has already coloured it in|यहाँ से पुरानी छतें नक़्शे जैसी लगती हैं। किसी ने उसमें रंग भी भर दिए हैं|इथून जुनी छपरं नकाशासारखी दिसतात. कोणीतरी त्यात रंगही भरलेत
Ask about the plan|योजना के बारे में पूछें|योजनेबद्दल विचारा
Listen to the neighbours|पड़ोसियों की सुनें|शेजाऱ्यांचं ऐका
Read the boards|तख़्तियाँ पढ़ें|पाट्या वाचा
Speak to the watchman|चौकीदार से बात करें|वॉचमनशी बोला
Look at the city of tomorrow|कल का शहर देखें|उद्याचं शहर बघा
Ask at the desk|काउंटर पर पूछें|काउंटरवर विचारा
Move to step back|पीछे हटने के लिए चलें|मागे येण्यासाठी चाला
House number nine|घर नंबर नौ|घर क्रमांक नऊ
Neighbour|पड़ोसन|शेजारीण
The boards|तख़्तियाँ|पाट्या
Watchman|चौकीदार|वॉचमन
Front desk|काउंटर|काउंटर
Gate 2 is shut. Office from ten to six. After nine there is nobody here, that is what I am told to say.|गेट 2 बंद है। ऑफ़िस दस से छह। नौ के बाद यहाँ कोई नहीं होता, मुझे यही कहने को कहा गया है।|गेट 2 बंद आहे. ऑफिस दहा ते सहा. नऊनंतर इथे कोणी नसतं, असंच सांगायला सांगितलंय.
The lane? This is not a lane. This is plot four hundred and seventeen.|गली? यह गली नहीं है। यह प्लॉट नंबर चार सौ सत्रह है।|गल्ली? ही गल्ली नाही. हा प्लॉट क्रमांक चारशे सतरा.
They gave me a torch and a fence. The chair is mine, I brought it from home.|इन्होंने टॉर्च दी और यह बाड़। कुर्सी मेरी है, घर से लाया हूँ।|यांनी टॉर्च दिला आणि हे कुंपण. खुर्ची माझी आहे, घरून आणलीये.
I come every evening and stand where my door was. In sixty years nobody asked me what I was doing here. Now they ask.|रोज़ शाम आता हूँ, वहीं खड़ा होता हूँ जहाँ मेरा दरवाज़ा था। साठ साल किसी ने नहीं पूछा कि यहाँ क्या कर रहे हो। अब पूछते हैं।|रोज संध्याकाळी येतो, जिथे माझं दार होतं तिथे उभा राहतो. साठ वर्षं कोणी विचारलं नाही इथे काय करताय. आता विचारतात.
Up there, the wall with the colours. Every colour was a family. We fought about the stairs, never about the colours.|ऊपर देखो, रंगों वाली दीवार। हर रंग एक परिवार था। झगड़ा सीढ़ी पर होता था, रंग पर कभी नहीं।|वर बघा, रंगांची भिंत. प्रत्येक रंग एक कुटुंब होतं. भांडणं जिन्यावरून व्हायची, रंगावरून कधीच नाही.
They have not taken the lane away. They have only put a fence before it, so that nobody misses it.|गली ले नहीं गए। बस आगे बाड़ लगा दी, ताकि किसी को कमी न खले।|गल्ली नेली नाही. फक्त पुढे कुंपण घातलं, म्हणजे कोणाला उणीव भासू नये.
Thirty-six keys on thirty-six nails, each with a room number. The doors are gone. Nobody wanted to throw the keys away.|छत्तीस कीलों पर छत्तीस चाबियाँ, हर एक पर कमरे का नंबर। दरवाज़े जा चुके। चाबियाँ फेंकने का मन किसी का नहीं हुआ।|छत्तीस खिळ्यांवर छत्तीस किल्ल्या, प्रत्येकीवर खोलीचा नंबर. दारं गेली. किल्ल्या टाकून द्यायला कोणाचं मन झालं नाही.
Public notice. Plot 417, J S S Road: cleared for redevelopment. Tenants on record: none.|सार्वजनिक सूचना। प्लॉट 417, जे एस एस रोड: पुनर्विकास के लिए ख़ाली। दर्ज किरायेदार: कोई नहीं।|जाहीर सूचना. प्लॉट 417, जे एस एस रोड: पुनर्विकासासाठी मोकळा. नोंदणीकृत भाडेकरू: कोणीही नाही.
A green door with a nine on it. It still opens. There is only nothing left to close it on.|हरा दरवाज़ा, ऊपर नौ लिखा है। खुलता अब भी है। बस बंद करने को कुछ बचा नहीं।|हिरवं दार, वर नऊ लिहिलंय. उघडतं अजूनही. फक्त बंद करायला काही उरलं नाही.
Meher Mansion, Chandan Lane, 1931. White letters on blue, still screwed to the last piece of wall.|मेहर मैंशन, चंदन गली, 1931। नीले पर सफ़ेद अक्षर, दीवार के आख़िरी टुकड़े पर अब भी कसे हुए।|मेहर मॅन्शन, चंदन गल्ली, 1931. निळ्यावर पांढरी अक्षरं, भिंतीच्या शेवटच्या तुकड्यावर अजून घट्ट.
Stand with him|उनके साथ खड़े हों|त्यांच्यासोबत उभे राहा
Look at the keys|चाबियाँ देखें|किल्ल्या पाहा
Read the notice|सूचना पढ़ें|सूचना वाचा
Read the plate|तख़्ती पढ़ें|पाटी वाचा
Look at the door|दरवाज़ा देखें|दार पाहा
Old tenant|पुराने किरायेदार|जुने भाडेकरू
Night watchman|रात का चौकीदार|रात्रीचा वॉचमन
The keys|चाबियाँ|किल्ल्या
The notice|सूचना|सूचना
The plate|तख़्ती|पाटी
Room 9|कमरा 9|खोली 9
Chandan Lane, fenced off|चंदन गली, बंद|चंदन गल्ली, बंद
Surya One, building site|सूर्या वन, निर्माण स्थल|सूर्या वन, बांधकाम
Surya Cityworks|सूर्या सिटीवर्क्स|सूर्या सिटीवर्क्स
Fourteen floors up, one house still standing. Read both boards before you make up your mind.|चौदह मंज़िलें खड़ी हैं, एक घर अब भी डटा है। मन बनाने से पहले दोनों तख़्तियाँ पढ़िए।|चौदा मजले उभे, एक घर अजून तसंच. मत बनवण्याआधी दोन्ही पाट्या वाचा.
Thirty-one floors, and every one of them has turned away a little from the one below.|इकतीस मंज़िलें, और हर एक ने नीचे वाली से थोड़ा मुँह मोड़ लिया है।|एकतीस मजले, आणि प्रत्येकाने खालच्यापासून थोडं तोंड फिरवलंय.`.split(
      '\n',
    )) {
      const q = l.split('|');
      WORDS_[q[0]] = [q[1], q[2]];
    }
});
