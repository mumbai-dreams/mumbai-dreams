/* ============================================================
   19z  FAR PEOPLE COST LESS: put round everything else that hooks into people, once all files are loaded, so that whoever is skipped is skipped altogether
   ============================================================ */
HOOK.load.push(async () => {
  /* drawing: beyond 40 m only a third of them each frame (see farBegin in 13b) */
  const always = c => c === PL.person || c.rd || c.weapon || c.rootQ || c.st === 'down' || c.foe || c.cop || ONCPU.has(c.st),
    an = animate,
    dp = drawPerson;
  animate = function (c, dt) {
    if (!FARP.on || always(c)) {
      c.fg = 0;
      an(c, dt);
      return;
    }
    const dx = c.x - camera.position.x,
      dz = c.z - camera.position.z,
      d2 = dx * dx + dz * dz,
      lim = c.fg ? FARP.out : FARP.in;
    if (d2 < lim * lim) {
      c.fg = 0;
      an(c, dt + c.fd);
      c.fd = 0;
      return;
    }
    if (FARP.g[c.id % 3].dirty) {
      c.fg = 1;
      an(c, dt + c.fd);
      c.fd = 0;
    } else if (c.fg) {
      c.fd += dt;
      c.fs = FN;
    } else an(c, dt);
  };
  drawPerson = function (c, lod) {
    if (c.fs === FN) return;
    const G = c.fg ? FARP.g[c.id % 3] : null;
    if (!G || G.w >= FARN - 1) {
      dp(c, lod);
      return;
    }
    const a = HUM.wa,
      b = HUM.n,
      f = HUM.fr,
      x = HUM.fx,
      t = HUM.top,
      r0 = HUM.rows,
      w0 = G.w,
      n0 = G.n;
    HUM.wa = G.wa;
    HUM.n = G.w;
    HUM.fr = G;
    HUM.rb = G.base;
    HUM.top = FARN;
    HUM.fx = x * 1.25 + 0.1;
    dp(c, lod);
    G.w = HUM.n;
    HUM.wa = a;
    HUM.n = b;
    HUM.fr = f;
    HUM.rb = 0;
    HUM.top = t;
    HUM.fx = x;
    /* his pose is not in the store yet, so it was made for this frame only: he goes into this frame's own list */ if (HUM.rows !== r0) {
      G.w = w0;
      G.n = n0;
      HUM.rows = r0;
      c.fg = 0;
      dp(c, lod);
    }
  };
  /* thinking: beyond 45 m every third step, with the time that has passed since */
  const ai = pedAI;
  pedAI = function (p, dt) {
    if (PG.t !== GAME.t) gridPeople();
    if (p.st === 'down' || p.foe || p.cop || p.friend || p.hold) {
      ai(p, dt);
      return;
    }
    const d = Math.abs(p.x - camera.position.x) + Math.abs(p.z - camera.position.z);
    if (d < 58) {
      ai(p, dt + p.da);
      p.da = 0;
      return;
    }
    p.da += dt;
    if ((SIMN + p.id) % 3) return;
    const t = Math.min(p.da, 0.3);
    p.da = 0;
    ai(p, t);
  };
});
let SIMN = 0;
HOOK.sim.push(() => {
  SIMN++;
});

/* ---------- gestures get a wrist. 14f moves the arms; here the hand at the end is turned and its fingers are opened or closed ----------
   how many hands, fingers along x y z, palm facing x y z (for the right hand, the left one is its mirror image), which fingers stay closed */
{
  const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    noTh = ALL.slice(3),
    noIx = ALL.filter(i => i < 3 || i > 5),
    HANDS = {
      namaste: [2, 0.04, 1, 0.22, 1, 0, 0],
      clap: [2, 0, 0.62, 0.8, 1, 0.1, 0.1],
      calm: [2, 0, 0.35, 1, 0.1, -1, 0.35],
      shrug: [2, -0.55, 0.2, 0.8, 0, 1, 0.1],
      ears: [2, 0, 1, -0.15, 1, 0, 0],
      help: [2, 0.1, -0.35, 1, 0.2, 1, 0.35],
      stop: [1, 0, 1, 0.1, 0, -0.1, 1],
      give: [1, 0.1, 0.05, 1, 0.2, 1, 0],
      take: [1, 0.1, 0.05, 1, 0.2, 1, 0],
      hail: [1, 0, 1, 0, 0, 0, 1],
      heart: [1, 1, 0.25, -0.05, 0, 0, -1],
      face: [1, 0.75, 0.65, -0.1, 0, 0, -1],
      thumb: [1, 0.1, 0, 1, 1, 0, 0, noTh],
      up: [1, 0, 1, 0.05, 0, 0, 1, noIx],
      wag: [1, 0.1, 1, 0.2, 0.3, 0, 1, noIx],
      point: [0, 0, 0, 0, 0, 0, 0, noIx],
      bang: [0, 0, 0, 0, 0, 0, 0, ALL],
    };
  const po = procPost;
  procPost = function (c) {
    po(c);
    const g = c.mg,
      T = g && g.k ? HANDS[g.k] : null;
    if (!T || c.st === 'down') return;
    const w = smooth(0, 0.28, g.t) * (1 - smooth(g.d - 0.32, g.d, g.t));
    if (w < 0.02) return;
    if (!FISTR) makeFists();
    const a = g.k === 'point' ? wrapA(Math.atan2(g.x - c.x, g.z - c.z) - c.yaw - (c.dyaw || 0)) > 0.35 : false,
      busyR = g.b & 1,
      busyL = g.b & 2;
    for (const l of T[0] === 2 ? [false, true] : [busyR ? true : busyL ? false : a]) {
      if (l ? busyL : busyR) continue;
      const m = l ? -1 : 1;
      if (T[0]) turnHand(c, l, T[1] * m, T[2], T[3], T[4] * m, T[5], T[6], w);
      if (T[7] && NBn === NB) {
        const F = l ? LFIN : RFIN,
          S = l ? FISTL : FISTR;
        for (const i of ALL) {
          const b = F[i] * 4;
          if (T[7].includes(i)) qnl(c.q, b, c.q, b, S, i * 4, w);
          else qnl(c.q, b, c.q, b, SK.rq, b, w);
          fkBone(F[i], c.q);
        }
      }
    }
  };
}
