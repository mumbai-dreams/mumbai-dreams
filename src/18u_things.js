/* ============================================================
   18u  THINGS ONE CAN USE in the street: sit on the sea wall, on benches and under the bus shelter, post a letter home and get an answer,
        stand on the old weighing machine that also knows the future. One prompt each, one press, and a step ends it
   ============================================================ */
const USEX = { seat: [], post: [], scale: [], t: 0, near: null, m: null, mail: 0, n: 0, sun: -1, was: -1 };
const AAI = [
  'Your letter came. The postman read it first, he says you are eating well.',
  'Do not send money. Send a photograph where you smile.',
  'It rained through the roof exactly where your bed used to be. The goat is offended.',
  'A taxi is not a tractor, drive slowly. And once in a while drive to Satara.',
  'I read your letter to the whole lane. Now everybody wants to visit Mumbai for one week.',
  'You wrote that the sea is free. What is the use, can one drink it?',
  'The mangoes are ready. I have sent twelve. If nine arrive, forgive the bus.',
  'Sulabha’s daughter is a teacher now. I only mention it.',
  'Wear the sweater. I know there is no winter there. Wear it for me.',
  'We have painted the door blue. Like yours, you said. Is it the same blue?',
];
const FORT = [
  'You will go far today, mostly in second gear.',
  'Somebody is thinking of you. It may be the owner of the taxi.',
  'Money comes on a Tuesday and leaves with you on Wednesday.',
  'Avoid short cuts. They are not.',
  'A stranger will ask the way. Send them the long one, the road by the sea.',
  'Your lucky number is on somebody else’s bus.',
  'Be careful with bananas.',
  'You are heavier than you think and lighter than you were.',
  'What you have lost is under the seat.',
  'Great love, small change.',
];
const uPt = (q, a, b) => {
    const c = Math.cos(q[2]),
      s = Math.sin(q[2]);
    return [q[0] + a * c + b * s, q[1] - a * s + b * c];
  },
  uLoc = (q, x, z) => {
    const c = Math.cos(q[2]),
      s = Math.sin(q[2]),
      a = x - q[0],
      b = z - q[1];
    return [a * c - b * s, a * s + b * c];
  };
HOOK.load.push(() => {
  const P = MAP.props,
    U = USEX;
  let n = 0;
  for (let i = 0; i < P.n; i++) {
    const q = [P.x[i], P.z[i], P.yaw[i], P.t[i]];
    if (q[3] === 9) U.seat.push(q);
    else if (q[3] === 7) U.post.push(q);
    else if (q[3] === 6) {
      U.seat.push(q);
      if (n++ % 3 === 0) {
        const [x, z] = uPt(q, 2.95, -0.45);
        if (blockAt(x, z) >= 0 && !distSolid(x, z, 0.3)) {
          U.scale.push([x, z, q[2]]);
          addPost(x, z, 0.24, 1.7);
        }
      }
    }
  }
});
/* a red cabinet with a round glass face, a ring of bulbs, a small platform, a slot for the coin */
function scaleMesh() {
  const g = new GB(5000);
  g.at(0, 0, 0, 0);
  g.mat(K.galv, 0xb8bcc0, 0.5, 0.6);
  g.box(-0.21, 0, -0.02, 0.21, 0.11, 0.42);
  g.mat(K.rubber, 0x1c1c1e, 0.8);
  g.box(-0.18, 0.11, 0.03, 0.18, 0.118, 0.39);
  g.mat(K.paint, 0xb3241c, 0.35, 0.1);
  g.box(-0.2, 0, -0.26, 0.2, 1.12, 0.0);
  g.box(-0.17, 1.12, -0.24, 0.17, 1.2, -0.02);
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 1.44, -0.13));
  g.lathe(
    0,
    0,
    [
      [0.001, -0.11],
      [0.27, -0.11],
      [0.29, -0.08],
      [0.29, 0.08],
      [0.25, 0.1],
    ],
    26,
  );
  g.mat(K.ceramic, 0xf4f0e2, 0.2);
  g.lathe(
    0,
    0,
    [
      [0.25, 0.095],
      [0.001, 0.096],
    ],
    26,
  );
  g.mat(K.plain, 0xffc84a, 0.3, 0, 1);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    g.ball(Math.sin(a) * 0.27, 0.105, Math.cos(a) * 0.27, 0.016, 0.016, 6, 4);
  }
  g.mtx(null);
  g.pop();
  g.mat(K.plain, 0x1a1a1c, 0.5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      r = 0.21;
    g.box(Math.sin(a) * r - 0.007, 1.44 + Math.cos(a) * r - 0.007, -0.032, Math.sin(a) * r + 0.007, 1.44 + Math.cos(a) * r + 0.007, -0.028);
  }
  g.mat(K.plain, 0xb3241c, 0.4);
  g.quad([-0.012, 1.43, -0.026], [0.012, 1.43, -0.026], [0.06, 1.6, -0.026], [0.05, 1.605, -0.026]);
  g.mat(K.brass, 0xc8a24a, 0.3, 0.9);
  g.box(0.08, 0.92, 0, 0.14, 1.0, 0.012);
  g.box(-0.14, 0.7, 0, 0.02, 0.8, 0.016);
  g.mat(K.plain, 0x101010, 0.8);
  g.box(0.104, 0.935, 0.012, 0.112, 0.985, 0.013);
  g.box(-0.12, 0.73, 0.016, 0, 0.765, 0.018);
  g.mat(K.plain, 0xe9b91c, 0.4);
  for (const y of [0.3, 0.36, 0.42]) g.box(-0.15, y, 0, 0.15, y + 0.02, 0.004, 'b');
  const m = new THREE.Mesh(g.geo(), MAT.kit);
  m.castShadow = m.receiveShadow = true;
  m.visible = false;
  scene.add(m);
  return m;
}
/* the nearest thing that is of use now; looked up four times a second */
function useLook() {
  const U = USEX;
  let b = null,
    bd = 1.5;
  const x = PL.x,
    z = PL.z,
    fx = Math.sin(PL.yaw),
    fz = Math.cos(PL.yaw),
    see = (X, Z, k, q, r, more) => {
      const a = X - x,
        c = Z - z,
        d = hyp(a, c);
      if (d > r || ((a * fx + c * fz) / (d || 1) < 0.2 && d > 0.5)) return;
      if (d < bd) {
        bd = d;
        b = Object.assign({ k, q, d }, more);
      }
    };
  for (const q of U.seat) {
    if (Math.abs(q[0] - x) + Math.abs(q[1] - z) > 5) continue;
    const [a] = uLoc(q, x, z),
      w = q[3] === 9 ? 0.46 : 1.2,
      u = q[3] === 9 ? (a < 0 ? -w : w) : clamp(a, -w, w),
      o = q[3] === 9 ? 0 : -0.43,
      p = uPt(q, u, o);
    if (!crowded(p[0], p[1], 0.42)) see(p[0], p[1], 'sit', q, 1.35, { p });
  }
  for (const s of SEAWALL) {
    if (Math.abs(s.x - x) + Math.abs(s.z - z) > s.l / 2 + 5) continue;
    const q = [s.x, s.z, s.yaw],
      [a, c] = uLoc(q, x, z);
    if (Math.abs(a) > s.l / 2 || c > -0.9) continue;
    const p = uPt(q, a, -0.45);
    if (!crowded(p[0], p[1], 0.5)) see(p[0], p[1], 'wall', q, 1.35, { p: uPt(q, a, 0.38) });
  }
  if (!U.mail) for (const q of U.post) see(q[0], q[1], 'post', q, 1.5);
  for (const q of U.scale) {
    see(q[0], q[1], 'scale', q, 1.5);
  }
  return b;
}
function streetSit(b) {
  const w = b.k === 'wall',
    q = b.q,
    U = USEX;
  const yaw = w ? q[2] : q[3] === 9 ? (uLoc(q, PL.x, PL.z)[1] < 0 ? q[2] + PI : q[2]) : q[2];
  HOME.seat = { at: [PL.x, PL.z, PL.y], t: 0, h: null, o: {} };
  LIFE.pose = { st: 'sit', p: [b.p[0], CURB + (w ? 0.24 : q[3] === 9 ? 0.02 : 0.01), b.p[1], wrapA(yaw)] };
  SND.step(0.3);
  if (!LIFE.seen.sit) {
    LIFE.seen.sit = 1;
    UI.toast('Move to get up');
  }
  if (w && DAY.h > 17.2 && DAY.h < 19.2 && U.sun !== Math.floor(GAME.t / 900)) {
    U.sun = Math.floor(GAME.t / 900);
    HOME.later = {
      t: 3,
      f: () =>
        UI.say(
          'Arjun',
          pickL([
            'Same sun every day. Nobody has ever asked for the money back.',
            'Four kilometres of wall, and always one free place.',
            'If the taxi had this view, I would never carry anybody.',
          ]),
          4,
        ),
    };
  }
}
function letterHome() {
  const q = deal('Letter home', 5, () => {
    USEX.mail = 140 + rng() * 160;
  });
  if (!q.ok) {
    UI.toast('Not enough money');
    return;
  }
  SND.thud(0.15);
  UI.toast('Posted. She will answer when the neighbour has read it to her');
  saveSoon();
}
function weighHim(b) {
  const q = deal('Weighing machine', 1, () => {});
  if (!q.ok) {
    UI.toast('It wants one rupee');
    return;
  }
  const p = uPt(b.q, 0, 0.21),
    at = [PL.x, PL.z, PL.y],
    U = USEX,
    L = LIFE.look || {};
  LIFE.pose = { st: 'idle', p: [p[0], CURB + 0.118, p[1], wrapA(b.q[2] + PI)] };
  SND.clank && SND.clank(0.2);
  HOME.later = {
    t: 2.2,
    f: () => {
      let i;
      do i = Math.floor(rng() * FORT.length);
      while (i === U.was);
      U.was = i;
      const kg = Math.round(63 + (L.fat || 0) * 16 + (LIFE.food ?? 80) / 25 + bagCount() * 0.25);
      SND.jingle('blip');
      UI.say('The ticket', kg + ' kilos. ' + FORT[i], 5);
      LIFE.pose = null;
      PL.x = at[0];
      PL.z = at[1];
      PL.y = at[2];
      PL.yv = null;
      syncPerson();
    },
  };
}
HOOK.act.push(() => {
  const b = USEX.near;
  if (
    !b ||
    PL.on ||
    PL.sea ||
    PL.air ||
    PL.item ||
    LIFE.pose ||
    LIFE.eat ||
    PANEL.on ||
    PL.y > 1.5 ||
    PL.fightT > 0 ||
    HOME.at ||
    HOME.later ||
    WANTED.stars > 0 ||
    (GAME.active && GAME.active.run)
  )
    return null;
  return b.k === 'sit'
    ? { txt: 'Sit down', fn: () => streetSit(b) }
    : b.k === 'wall'
      ? { txt: 'Sit on the wall', fn: () => streetSit(b) }
      : b.k === 'post'
        ? { txt: 'Post a letter to Aaji  ·  ₹5', fn: letterHome }
        : { txt: 'Weight and fortune  ·  ₹1', fn: () => weighHim(b) };
});
HOOK.sim.push(dt => {
  const U = USEX,
    H = HOME;
  if (H.seat) sitTick(dt);
  if (H.later && (H.later.t -= dt) < 0) {
    const f = H.later.f;
    H.later = null;
    f();
  }
  if ((U.t -= dt) > 0) return;
  U.t = 0.25;
  U.near = PL.on || PL.y > 1.5 || LIFE.pose ? null : useLook();
  /* one machine, drawn wherever the nearest one stands */ let q = null,
    d = 70;
  for (const s of U.scale) {
    const e = hyp(s[0] - PL.x, s[1] - PL.z);
    if (e < d) {
      d = e;
      q = s;
    }
  }
  if (q && !U.m) U.m = scaleMesh();
  if (U.m) {
    U.m.visible = !!q;
    if (q) {
      U.m.position.set(q[0], CURB, q[1]);
      U.m.rotation.y = q[2];
    }
  }
  if (U.mail > 0 && (U.mail -= 0.25) <= 0) {
    if (GAME.active || PANEL.on || H.nap) U.mail = 8;
    else {
      U.mail = 0;
      sendMail('Aaji', AAI[U.n % AAI.length]);
      U.n++;
      saveSoon();
    }
  }
});
HOOK.save.things = {
  get: () => ({ m: Math.round(USEX.mail), n: USEX.n }),
  set: v => {
    v = v || {};
    USEX.mail = +v.m || 0;
    USEX.n = v.n | 0;
    HOME.later = null;
  },
};
if (HOOK.reset)
  HOOK.reset.push(() => {
    HOME.later = null;
    USEX.near = null;
  });
