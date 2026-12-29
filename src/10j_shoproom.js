/* ============================================================
   10j  REAL ROOMS. The nearest open shops of the street are rooms you can look into and walk into: floor, walls, lamps, a turning fan, and the
        goods of their trade, every piece a thing of its own. A room is furnished a little every frame while you come nearer; when it is
        ready the painted shop in front of it dissolves. The same shop always looks the same
   ============================================================ */
const ROOM = {
  L: new Map(),
  free: [],
  job: null,
  want: [],
  t: 0,
  R: [26, 36, 46, 56],
  N: [5, 9, 16, 24],
  NV: [30000, 44000, 90000, 120000],
  ms: 1.1,
  on: true,
  pane: null,
  dirty: 0,
  max: 0,
  wall: 0.22,
  stat: { built: 0, ms: 0, worst: 0 },
};
/* ---------- layouts: how a kind of shop is arranged. Each is a list of steps, so that no frame has to do much ---------- */
/* the ladder of boards for a wall h high */
const boards_ = (h, n, lo = 0.1, th = 0.34) => Array.from({ length: n }, (_, i) => lo + (i * (h - lo)) / n),
  WD = [
    [K.wood, 0x8a5a34, 0.55],
    [K.wood, 0x6a3f22, 0.5],
    [K.wood, 0xb98a58, 0.6],
    [K.plain, 0xe8e4da, 0.35],
    [K.plain, 0x8fa8a0, 0.45],
    [K.metal, 0x9aa3a8, 0.45, 0.5],
  ];
function* roomShell(C, o) {
  const { r, g, R, W, H, D } = C,
    t = ROOM.wall,
    ox = r.ox,
    yt = r.yt,
    fl = R.p(
      o.fl || [
        ['til0', 0xb8a888],
        ['til1', 0xa89a84],
        ['til2', 0x9a8f80],
        [K.stone, 0x7f8a80],
        ['til3', 0xd8d0c0],
      ],
    ),
    wa = R.p(o.wa || [0xe9e2cc, 0xcfe0d0, 0xbfd6dc, 0xf0dcc0, 0xe8e6e0, 0xf2e2b0, 0xd8c8d8]),
    dado = o.dado ?? (R.b(0.55) ? R.r(0.9, 1.25) : 0),
    dc = o.dc || R.p([0x7a9a8a, 0x8a5a4a, 0x5a7a8a, 0xb89a6a, 0xf0f0ec, 0xe4e8ea]),
    tile = o.dt || R.b(0.5);
  r.wall = wa;
  if (o.hatch) r.hole = [-W * 0.55, W * 0.55, 1.02, 1.95];
  C.fr(0, 0, 0, 0);
  typeof fl[0] === 'string' ? g.tiled(fl[0], fl[1], fl[2]) : g.mat(fl[0], fl[1], fl[2] || 0.34);
  g.quad([-W, 0, 0], [W, 0, 0], [W, 0, -D], [-W, 0, -D]);
  const neat = o.neat || R.b(0.45);
  g.mat(neat ? K.plain : K.plaster, o.ce || 0xf0ede4, 0.8);
  g.quad([-W, H, -D], [W, H, -D], [W, H, 0], [-W, H, 0]);
  const wl = (y0, y1) => {
    g.quad([-W, y0, 0], [-W, y0, -D], [-W, y1, -D], [-W, y1, 0]);
    g.quad([W, y0, -D], [W, y0, 0], [W, y1, 0], [W, y1, -D]);
    const q = r.hole,
      P = (a, b, c, d) => {
        if (b - a > 0.001 && d - c > 0.001) g.quad([a, c, -D], [b, c, -D], [b, d, -D], [a, d, -D]);
      };
    if (!q) P(-W, W, y0, y1);
    else {
      const c = clamp(q[2], y0, y1),
        d = clamp(q[3], y0, y1);
      P(-W, W, y0, c);
      P(-W, W, d, y1);
      P(-W, q[0], c, d);
      P(q[1], W, c, d);
    }
  };
  g.mat(neat ? K.plain : K.plaster, wa, neat ? 0.62 : 0.75);
  wl(dado, H);
  if (dado) {
    tile ? g.tiled('wtl', dc) : g.mat(K.plain, dc, 0.45);
    wl(0, dado);
    g.mat(K.plain, shade_(dc, 0.6), 0.5);
    g.box(-W, dado - 0.012, -D, -W + 0.012, dado + 0.012, 0, 'l');
    g.box(W - 0.012, dado - 0.012, -D, W, dado + 0.012, 0, 'r');
    g.box(-W, dado - 0.012, -D, W, dado + 0.012, -D + 0.012, 'b');
  }
  /* the street wall from inside, and the thickness of the opening */ const cl = R.p([
    0xb8b0a4, 0x8a8478, 0x4a4a4c, 0xd8d0c0, 0x7a3a2c, 0x3f5a5a,
  ]);
  g.mat(K.plaster, wa, 0.75);
  for (const [a, b, y0, y1] of [
    [-W, -ox, 0, H],
    [ox, W, 0, H],
    [-ox, ox, yt, H],
  ])
    if (b - a > 0.01 && y1 - y0 > 0.01) g.quad([b, y0, -t], [a, y0, -t], [a, y1, -t], [b, y1, -t]);
  g.mat(K.stone, cl, 0.3);
  g.quad([-ox, 0, 0], [-ox, 0, -t], [-ox, yt, -t], [-ox, yt, 0]);
  g.quad([ox, 0, -t], [ox, 0, 0], [ox, yt, 0], [ox, yt, -t]);
  g.quad([-ox, yt, -t], [ox, yt, -t], [ox, yt, 0], [-ox, yt, 0]);
  g.box(-ox, -0.02, -t, ox, 0.012, 0.015, 'd');
  if (r.pil) {
    g.box(-r.pil, 0, -t - 0.1, r.pil, yt, -0.001, 'td');
    r.solids.push([-r.pil, -t - 0.1, r.pil, 0.02, 9]);
  }
  /* the rolled-up shutter in its box, its rails */ g.mat(K.corrugated, 0xa8adb0, 0.5);
  g.lay = K.corrugated;
  for (const s of r.pil ? [-1, 1] : [0]) {
    const a = s < 0 ? -ox : s > 0 ? r.pil : -ox,
      b = s < 0 ? -r.pil : ox;
    g.push();
    g.mtx(new M4().makeRotationZ(-PI / 2).setPosition(a, yt + 0.02, -t + 0.1));
    g.lathe(
      0,
      0,
      [
        [0.115, 0.01],
        [0.115, b - a - 0.01],
      ],
      10,
      0,
      TAU,
    );
    g.mtx(null);
    g.pop();
  }
  g.mat(K.metal, 0x7a8084, 0.45, 0.6);
  g.box(-ox, 0, -0.1, -ox + 0.03, yt, -0.04, 'd');
  g.box(ox - 0.03, 0, -0.1, ox, yt, -0.04, 'd');
  if (o.beam !== 0 && D > 3.4) {
    g.mat(neat ? K.plain : K.plaster, o.ce || 0xf0ede4, 0.8);
    g.box(-W, H - 0.16, -D * 0.5 - 0.11, W, H, -D * 0.5 + 0.11, 't');
  }
  C.done();
  yield;
  /* lamps */ const warm = o.lamp === 'bulb',
    pan = o.lamp === 'panel',
    L = r.lamps;
  for (const l of L) {
    if (!l) continue;
    const [x, y, z, h] = l,
      a = Math.abs(h);
    if (warm) {
      g.mat(K.plain, 0x17171a, 0.6);
      g.box(x - 0.003, y + 0.05, z - 0.003, x + 0.003, H, z + 0.003, 'td');
      g.lathe(
        x,
        z,
        [
          [0.022, y + 0.03],
          [0.02, y + 0.08],
          [0.006, y + 0.09],
        ],
        7,
      );
      g.mat(K.plain, 0xffd898, 0.3, 0, 1);
      g.lathe(
        x,
        z,
        [
          [0.001, y - 0.055],
          [0.024, y - 0.045],
          [0.034, y - 0.015],
          [0.026, y + 0.015],
          [0.02, y + 0.032],
        ],
        9,
      );
    } else if (pan) {
      g.mat(K.plain, 0xf4f4f0, 0.4);
      g.box(x - 0.3, H - 0.025, z - 0.3, x + 0.3, H, z + 0.3, 't');
      g.mat(K.plain, 0xf4faff, 0.3, 0, 0.85);
      g.quad(
        [x - 0.27, H - 0.026, z - 0.27],
        [x + 0.27, H - 0.026, z - 0.27],
        [x + 0.27, H - 0.026, z + 0.27],
        [x - 0.27, H - 0.026, z + 0.27],
      );
    } else {
      const X = h > 0 ? a : 0.024,
        Z = h > 0 ? 0.024 : a;
      g.mat(K.plain, 0xf0f0ea, 0.4);
      g.box(x - X, y + 0.02, z - Z, x + X, y + 0.075, z + Z);
      if (H - y > 0.2) {
        g.mat(K.metal, 0x9aa0a4, 0.4, 0.7);
        for (const s of [-0.7, 0.7]) {
          const u = h > 0 ? x + s * a : x,
            v = h > 0 ? z : z + s * a;
          g.box(u - 0.002, y + 0.07, v - 0.002, u + 0.002, H, v + 0.002, 'td');
        }
      }
      g.mat(K.plain, 0xeef7ff, 0.3, 0, 1);
      const e = 0.013;
      if (h > 0) {
        g.box(x - a + 0.03, y - e, z - e, x + a - 0.03, y + e, z + e);
      } else g.box(x - e, y - e, z - a + 0.03, x + e, y + e, z + a - 0.03);
      g.mat(K.plain, 0x2a2a2c, 0.5);
      for (const s of [-1, 1]) {
        const u = h > 0 ? x + s * (a - 0.02) : x,
          v = h > 0 ? z : z + s * (a - 0.02);
        g.box(u - 0.014, y - 0.016, v - 0.014, u + 0.014, y + 0.03, v + 0.014);
      }
    }
  }
  /* fans: the rod here, the blades turn by themselves */ const fc = R.p([
    ['#f0ece0', '#c8a04a'],
    ['#5a3a24', '#d8b45a'],
    ['#d8dcdc', '#8a9aa0'],
    ['#3a3a40', '#c8a04a'],
  ]);
  r.fans.forEach(([x, z], i) => {
    const y = H - 0.38;
    g.mat(K.plain, 0xe8e4da, 0.4);
    g.lathe(
      x,
      z,
      [
        [0.012, y + 0.05],
        [0.012, H - 0.07],
        [0.06, H - 0.02],
        [0.06, H],
      ],
      9,
    );
    C.b.shade(1, 1);
    C.put('cfan', x, y, z, { t1: tcol(fc[0]), t2: tcol(fc[1]), sp: 0, s: o.fs || 0.92 });
    const q = C.b.last;
    for (let k = q.v0; k < q.v1; k++) C.b.l[k * 4 + 3] = i + 1;
  });
  C.done();
  yield;
}
const shade_ = (h, k) => {
  const c = new C3(h);
  c.multiplyScalar(k);
  return c.getHex();
};
/* what hangs on the walls: calendar, the founder's picture, clock, papers, switches */
function* roomWalls(C, o) {
  const { r, R, W, H, D } = C,
    P = (o.pap || '').split(' ').filter(Boolean),
    side = r.flip ? 'L' : 'R',
    oth = r.flip ? 'R' : 'L',
    yb = r.top || 0;
  if (yb < H - 0.55 && o.pic !== 0) {
    const y = Math.max(yb + 0.3, H - 0.42);
    C.paper('B', 'pic' + R.p([2, 5, 2, 0]), W * R.r(-0.45, 0.1), y, 0.42, 0.32, { frame: R.p([0x5a2a14, 0x8a6a2a, 0x1c1410]), garl: 1 });
    C.clock('B', W * R.r(0.35, 0.7), y, R.r(0.26, 0.34), R.p(['#2a2a2e', '#c8281c', '#d8b45a', '#f0ece0']));
  } else C.clock(oth, C.run(oth, 0.55, 0.55)[0], Math.min(H - 0.35, 2.35), 0.3, '#2a2a2e');
  C.wires(oth, C.run(oth, 0.42, 0.42)[0]);
  yield;
  const f = r.freeWall || [],
    put = (s, a, id, y, w, h, q) => C.paper(s, id, C.run(s, a, a)[0], y, w, h, q);
  let i = 0;
  for (const [s, a, b] of f) {
    for (let x = a + 0.25; x < b - 0.15 && i < 6; x += R.r(0.5, 0.8)) {
      if (i === 0) put(s, x, 'cal' + R.i(0, 3), 1.75, 0.3, 0.5, { curl: 0.012 });
      else if (P.length) {
        const id = P[(i - 1) % P.length];
        id[0] === 's' && id[1] === 'g' ? put(s, x, id, R.r(1.6, 1.9), 0.42, 0.21) : put(s, x, id, R.r(1.55, 1.8), 0.42, 0.56, {});
      }
      i++;
    }
  }
  yield;
  /* over the shelves by the door: cartons on their top board, or posters nobody has taken down since */ for (const [
    s,
    a,
    b,
    y,
    d,
  ] of r.hi || []) {
    const L = P.filter(q => q[0] !== 's');
    if (o.loft || !L.length || R.b(0.35)) {
      C.wall(s);
      let [x, e] = C.run(s, a, b);
      while (x < e - 0.3) {
        const w = R.r(0.32, 0.5),
          h = Math.min(R.r(0.2, 0.34), H - y - 0.1);
        if (h < 0.12 || x + w > e) break;
        if (R.b(0.82)) {
          C.b.shade(0.75, 0.95, y, y + h);
          C.put('cart', x + w / 2, y, d / 2 + 0.02, {
            sx: w - 0.03,
            sy: h,
            sz: Math.min(0.36, d + 0.06),
            yaw: R.r(-0.07, 0.07),
            b: R.r(0.8, 1.05),
          });
        }
        x += w + (R.b(0.2) ? 0.1 : 0);
      }
    } else {
      const h = Math.min(0.62, H - y - 0.14);
      if (h > 0.3)
        for (let x = a + 0.3; x < b - 0.2; x += h * 0.75 + R.r(0.08, 0.4))
          C.paper(s, R.p(L), C.run(s, x, x)[0], y + 0.06 + h / 2, h * 0.75, h, { curl: R.r(0, 0.01) });
    }
    yield;
  }
  if (R.b(o.eye ?? 0.4)) {
    /* a camera that watches the till */ C.fr(0, 0, 0, 0);
    const g = C.g,
      x = W - 0.1,
      z = -ROOM.wall - 0.12;
    g.mat(K.plain, 0xf0f0ec, 0.3);
    g.box(x - 0.03, H - 0.12, z - 0.03, x + 0.03, H, z + 0.03);
    g.push();
    g.mtx(new M4().makeRotationFromEuler(new THREE.Euler(-0.35, PI + 0.6, 0, 'YXZ')).setPosition(x - 0.02, H - 0.15, z - 0.02));
    g.box(-0.035, -0.03, -0.1, 0.035, 0.035, 0.08);
    g.mat(K.plain, 0x101014, 0.08);
    g.disc(0, 0, 0, 0.001, 3);
    g.box(-0.022, -0.018, 0.08, 0.022, 0.024, 0.083, 'b');
    g.mtx(null);
    g.pop();
    g.mat(K.plain, 0xff2010, 0.4, 0, 1);
    g.bx(x - 0.02, H - 0.2, z - 0.06, 0.006, 0.006, 0.006);
    C.done();
  }
  if (R.b(0.35)) {
    C.wall(side);
    C.b.shade(1, 1);
    C.put('extg', C.run(side, 0.34, 0.34)[0], 0.95, 0.09);
  }
}
/* shelves on three sides, a counter, room for the customer. The commonest shop there is */
function* layStore(C, o) {
  const { r, R, W, H, D, b } = C,
    m = o.m || R.p(WD),
    fl = (r.flip = R.b(0.5)),
    top = Math.min(H - 0.55, o.sh || 2.25),
    n = o.n || (top > 2.1 ? 6 : 5),
    ys = boards_(top, n),
    dep = o.dep || 0.32,
    near = fl ? 'L' : 'R',
    far = fl ? 'R' : 'L',
    sg = fl ? -1 : 1,
    S = o.back,
    sideCtr = W > 1.75 && D > 3.6 && R.b(o.sc ?? 0.45);
  r.top = top + 0.02;
  r.freeWall = [];
  if (sideCtr) {
    /* the counter runs along one side, the keeper behind it; you walk in along the other */
    const cx = sg * (W - dep - 0.95),
      z0 = -0.75,
      z1 = -D + 1.05,
      len = z0 - z1;
    yield* C.shelf(near, ...C.run(near, 0.55, D - 0.05), ys, dep, S, { m, loft: o.loft, deep: o.deep });
    r.keep.push(
      [sg * (W - dep - 0.36), -1.5, fl ? PI / 2 : -PI / 2],
      [sg * (W - dep - 0.36), Math.max(z1 + 0.4, -2.6), fl ? PI / 2 : -PI / 2],
    );
    r.gate = [cx, z1 - 0.35];
    yield* C.shelf('B', fl ? -W + dep + 0.75 : -W, fl ? W : W - dep - 0.75, ys, dep, S, { m, loft: o.loft, deep: o.deep });
    yield* C.counter(cx, (z0 + z1) / 2, len, 0.5, fl ? PI / 2 : -PI / 2, o.ctr || 'glass', o.inn, {
      c: m[0] === K.metal ? undefined : m,
      h: o.ch,
      ads: o.ads,
    });
    C.onTop(
      r.ctr,
      o.top || [
        ['till', 0.75 * -sg * (fl ? -1 : 1), 0],
        ['scan', 0.5, 0.5],
      ],
    );
    {
      /* round the corner to the street: a short counter that shuts his side off from the pavement, and serves whoever does not want to come in */ const x1 =
          W - dep - 0.01,
        x0 = Math.abs(cx) + 0.26,
        main = r.ctr;
      if (x1 - x0 > 0.3) {
        yield* C.counter((sg * (x0 + x1)) / 2, -0.55, x1 - x0, 0.36, 0, o.ctr || 'glass', o.inn, {
          c: m[0] === K.metal ? undefined : m,
          h: o.ch,
          ads: o.ads,
        });
        const f = { x: (sg * (x0 + x1)) / 2, z: -0.55, w: x1 - x0, d: 0.36, yaw: 0, h: main.h };
        C.onTop(f, (o.top || []).some(q => q[0] === 'jars') ? [['jars', -0.6, 0]] : o.inn && o.inn[0] !== 'nec' ? [['box', 0, 0]] : []);
        r.ctr = main;
      }
    }
    C.flap(cx, (z1 - D + dep) / 2, 0.4, z1 + D - dep - 0.02, r.ctr.h, m[0] === K.metal ? undefined : m);
    yield;
    const nS = o.sacks && D > 4 ? 2 : 0;
    if (nS) sacks_(C, -sg * (W - 0.27), -0.62, 0, -0.46, o.sacks.slice(0, nS));
    const a = C.run(far, 0.5 + nS * 0.5, D - dep - 0.5);
    if (o.side && !o.peg && W > 1.6) {
      if (nS) r.freeWall.push([far, 0.4, 0.5 + nS * 0.5]);
      yield* C.shelf(far, ...a, boards_(1.75, 4), 0.26, o.side, { m });
      (r.hi = r.hi || []).push([far, 0.5 + nS * 0.5, D - dep - 0.5, 1.68, 0.26]);
      r.brow.push([-sg * (W - 0.75), -1.4, fl ? PI / 2 : -PI / 2], [-sg * (W - 0.75), -2.3, fl ? PI / 2 : -PI / 2]);
    } else r.freeWall.push([far, 0.5, D - 0.6]);
    for (let i = 0; i < 3; i++) r.que.push([cx - sg * 0.62, z0 - 0.45 - i * 0.72, fl ? -PI / 2 : PI / 2]);
    r.brow.push([-sg * W * 0.35, -D + dep + 0.75, PI]);
  } else {
    /* the counter lies across the shop */
    const cz = -clamp(D - 1.62 - dep, 1.05, R.r(1.45, 2.1)),
      gap = 0.62,
      w = W * 2 - gap - 0.02;
    yield* C.shelf('B', -W + 0.01, W - 0.01, ys, dep, S, { m, loft: o.loft, deep: o.deep });
    const q0 = -cz + 0.42,
      q1 = D - dep - 0.02;
    if (q1 - q0 > 0.45) for (const s of ['L', 'R']) if (R.b(0.8)) yield* C.shelf(s, ...C.run(s, q0, q1), ys, Math.min(dep, 0.28), S, { m });
    yield* C.counter((-sg * gap) / 2, cz, w, o.cd || 0.52, 0, o.ctr || 'glass', o.inn, {
      c: m[0] === K.metal ? undefined : m,
      h: o.ch,
      ads: o.ads,
    });
    C.onTop(
      r.ctr,
      o.top || [
        ['till', fl ? -0.8 : 0.8, 0],
        ['scan', 0, 0.4],
      ],
    );
    r.gate = [sg * (W - 0.31), cz];
    C.flap(sg * (W - 0.325), cz, 0.6, (o.cd || 0.52) - 0.04, r.ctr.h, m[0] === K.metal ? undefined : m);
    r.keep.push([-sg * W * 0.15, cz - 0.62, 0], [sg * W * 0.35, cz - 0.62, 0]);
    yield;
    let q0x = -sg * W * 0.15;
    const nS = o.sacks ? Math.min(o.sacks.length, Math.max(0, Math.floor((w - 1.15) / 0.46))) : 0;
    if (nS) {
      const x0 = -sg * (W - 0.27);
      sacks_(C, x0, cz + (o.cd || 0.52) / 2 + 0.27, sg * 0.46, 0, o.sacks.slice(0, nS));
      const a = x0 + sg * (nS * 0.46 - 0.2),
        b = sg * (W - 0.7);
      q0x = (a + b) / 2;
      r.keep[0][0] = q0x;
      r.keep[1][0] = -sg * W * 0.3;
      yield;
    }
    const fz = -cz - 0.55;
    for (const s of ['L', 'R']) {
      const [a, e] = [0.42, fz + 0.3];
      if (o.side && !(o.peg && s === near) && e - a > 0.55 && (W > 1.35 || s === far)) {
        yield* C.shelf(s, ...C.run(s, a, e), boards_(1.8, 5), 0.24, o.side, { m });
        (r.hi = r.hi || []).push([s, a, e, 1.8, 0.24]);
        r.brow.push([(s === 'L' ? -1 : 1) * (W - 0.75), -(a + e) / 2, s === 'L' ? -PI / 2 : PI / 2]);
      } else r.freeWall.push([s, a, e]);
    }
    for (let i = 0; i < 3; i++)
      r.que.push([
        clamp(q0x + (i % 2 ? 0.55 : 0) * (i > 1 ? -1 : 1) * (nS ? sg * 0.6 : 1), -W + 0.35, W - 0.35),
        cz + 0.66 + (i ? 0.25 + (nS ? 0.22 * i : 0) : 0),
        PI,
      ]);
    r.brow.push([sg * W * 0.4, cz + 0.72, PI]);
  }
}
/* the flap that closes the gap beside a counter: a board on hinges, a low door under it. Middle x, z; w along x, d along z */
Fit.prototype.flap = function (x, z, w, d, h, c) {
  this.fr(0, 0, 0, 0);
  const g = this.g,
    a = w > d;
  g.mat(...(c || [K.wood, 0x7a4a2a, 0.5]));
  g.box(x - w / 2, h - 0.035, z - d / 2, x + w / 2, h - 0.005, z + d / 2);
  if (a) g.box(x - w / 2 + 0.02, 0.1, z + d / 2 - 0.06, x + w / 2 - 0.02, h - 0.16, z + d / 2 - 0.035);
  else g.box(x - 0.012, 0.1, z - d / 2 + 0.02, x + 0.012, h - 0.16, z + d / 2 - 0.02);
  g.mat(K.metal, 0x9aa0a4, 0.35, 0.8);
  for (const s of [-0.3, 0.3])
    a
      ? g.box(x - w / 2 - 0.02, h - 0.004, z + s * d - 0.02, x - w / 2 + 0.05, h, z + s * d + 0.02)
      : g.box(x + s * w - 0.02, h - 0.004, z - d / 2 - 0.02, x + s * w + 0.02, h, z - d / 2 + 0.05);
  this.done();
  this.r.solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h]);
};
/* cloth: everything on the walls, a white mattress to spread it on */
function* layCloth(C, o) {
  const { r, R, W, H, D } = C,
    m = o.m || R.p([WD[0], WD[2], WD[3]]),
    top = Math.min(H - 0.5, 2.35),
    fl = (r.flip = R.b(0.5)),
    sg = fl ? -1 : 1,
    dep = 0.38,
    ys = boards_(top, 5, 0.42),
    S = o.back;
  r.top = top + 0.02;
  r.freeWall = [];
  yield* C.shelf('B', -W + 0.01, W - 0.01, ys, dep, S, { m, tag: 0, bay: 0.98 });
  const a0 = Math.min(1.3, D * 0.32);
  for (const s of ['L', 'R']) yield* C.shelf(s, ...C.run(s, a0, D - dep), ys, Math.min(dep, W * 0.24), S, { m, tag: 0, bay: 0.98 });
  /* the platform: customers sit on the edge, the seller spreads his stock on it */ const pz0 = -D + dep + 0.06,
    pz1 = -a0 - 0.45,
    g = C.g,
    pw = W * 0.74;
  C.fr(0, 0, 0, 0);
  g.mat(K.wood, 0x7a4a2a, 0.5);
  g.box(-pw, 0, pz0, pw, 0.3, pz1, 'd');
  g.mat(K.plain, 0xf4f1e8, 0.95);
  const T = [
    [0, 0.3],
    [0.02, 0.36],
    [0.5, 0.375],
    [0.98, 0.36],
    [1, 0.3],
  ];
  g.sheet(
    T.map(([u, y]) =>
      [0, 0.02, 0.5, 0.98, 1].map((v, i) => [
        lerp(-pw + 0.02, pw - 0.02, v),
        v === 0 || v === 1 ? 0.3 : y,
        lerp(pz1 - 0.02, pz0 + 0.02, u),
      ]),
    ),
  );
  C.done();
  C.solid(-pw, pz0, pw, pz1, 0.36);
  C.b.shade(0.8, 1, 0.3, 0.6);
  for (const x of [-0.5, 0.5]) {
    C.put('fold', x * pw, 0.37, pz0 + 0.18, { sx: 0.62, sy: 0.18, sz: 0.22, t1: tcol('#f4f1e8'), cell: GT.C.fab9 });
  }
  yield;
  /* three pieces lie open */ for (let i = 0; i < 3; i++) {
    const x = (i - 1) * pw * 0.62,
      z = lerp(pz0, pz1, 0.55),
      t = pdOf(R.p(o.open || S[0]), R.i(0, 90));
    C.b.shade(0.9, 1, 0.3, 0.6);
    C.fr(x, 0.376, z, R.r(-0.4, 0.4));
    const q = [
      [-0.42, 0.62],
      [-0.14, 0.6],
      [0.14, 0.58],
      [0.42, 0.64],
    ];
    g.cloth(0.6);
    g.col = [1, 1, 1];
    const sk = new SKB(60);
    sk.cloth(0.55);
    sk.sheet(
      [0, 0.33, 0.66, 1].map(v =>
        q.map(([X, l], k) => [
          X + Math.sin(v * 5 + k) * 0.015,
          0.006 + 0.008 * Math.abs(Math.sin(k * 2 + v * 4)),
          lerp(l * 0.5, -l * 0.5, v),
        ]),
      ),
      0,
      0,
      1,
      1,
      (a, c) => [c * 0.8, a * 1.1],
    );
    if (t.k === 'foldb') {
      sk.print(0.35);
      sk.fl = 5;
      sk.sheet(
        [
          [0.33, 0.012],
          [0.27, 0.014],
        ].map(([Z, y]) => [-0.42, -0.14, 0.14, 0.42].map(X => [X, y, Z])),
      );
    }
    const P = protoOf(sk);
    C.put(P, 0, 0, 0, { t1: t.t1, t2: tcol('#e2bb62'), cell: t.cell, cell2: GT.C.brd, bk: i * 3 });
  }
  r.keep.push([0, pz0 + 0.45, 0], [pw * 0.5, pz0 + 0.5, 0]);
  r.keepY = 0.37;
  yield;
  /* the best hang by the door */ if (o.show === 'drape') {
    for (const s of [-1, 1])
      for (let i = 0; i < Math.min(3, Math.floor((a0 - 0.35) / 0.28)); i++) {
        C.fr(s * (W - 0.16), H - 0.25, -0.42 - i * 0.3, (s * -PI) / 2);
        C.b.shade(0.8, 1, -2, 0);
        const c = R.p(cs_(CLOTHC));
        C.put('drape', 0, 0, 0, {
          sx: 0.26,
          sy: 1.12,
          sz: 1.2,
          t1: c,
          t2: tcol('#e2bb62'),
          cell: GT.C['fab' + R.p([0, 1, 4, 6, 7, 5])],
          cell2: GT.C.brd,
          bk: R.i(0, 7),
        });
      }
  } else if (o.show === 'form') {
    for (const s of [-1, 1]) {
      C.fr(s * (W - 0.32), 0, -0.62, -s * 0.5);
      C.b.shade(0.7, 1, 0, 1.6);
      C.put('form', 0, 0, 0, { t1: R.p(cs_(SHIRTC)), cell: GT.C.fab9 });
      C.solid(-0.2, -0.2, 0.2, 0.2, 1.5);
    }
  }
  const st = [-0.6, 0, 0.6];
  for (const u of st) C.stuff([['stool', u * W, pz1 + 0.3, { t1: R.p(cs_('c8281c 1c5cb0 2f8a5a f0ece0')) }]]);
  for (const u of st) r.que.push([u * W, pz1 + 0.62, PI]);
  r.brow.push([-sg * (W - 0.8), -a0 - 0.1, (-sg * PI) / 2], [sg * (W - 0.8), -0.7, (sg * PI) / 2]);
  yield* C.counter(sg * (W - 0.42), -0.72, 0.72, 0.42, ((-sg * PI) / 2) * 0, 'wood', null, { h: 0.95 });
  C.onTop(r.ctr, [
    ['till', 0.1, 0],
    ['scan', -0.75, 0.3],
  ]);
}
/* ready-made clothes: rails and stacks */
function* layWear(C, o) {
  const { r, R, W, H, D } = C,
    m = WD[3],
    top = Math.min(H - 0.5, 2.2),
    fl = (r.flip = R.b(0.5)),
    sg = fl ? -1 : 1,
    dep = 0.36;
  r.top = top + 0.02;
  r.freeWall = [];
  yield* C.shelf('B', -W + 0.01, W - 0.01, boards_(top, 5, 0.4), dep, o.back, { m, bay: 0.95 });
  const [a, e] = [0.5, D - dep - 0.35];
  for (const s of ['L', 'R']) {
    const [x0, x1] = C.run(s, a, e),
      q = s === nearS(fl);
    yield* C.rail(s, x0, x1, 1.32, 0.33, q ? o.r1[0] : o.r2[0], cs_(q ? o.r1[1] : o.r2[1]), { up: 0.001, legs: 0, pat: o.pat, price: 420 });
    yield;
    C.wall(s);
    const g = C.g;
    g.mat(K.metal, 0xb8bcc0, 0.3, 0.8);
    for (let x = x0 + 0.04; x < x1; x += (x1 - x0 - 0.08) / 2) {
      g.box(x - 0.012, 1.3, 0, x + 0.012, 1.32, 0.33);
      if (H > 2.75) g.box(x - 0.012, 2.3, 0, x + 0.012, 2.32, 0.33);
    }
    C.done();
    if (H > 2.75)
      yield* C.rail(s, x0, x1, 2.31, 0.33, q ? o.r2[0] : o.r1[0], cs_(q ? o.r2[1] : o.r1[1]), { up: 0.001, pat: o.pat, price: 560 });
    C.solid(x0, 0, x1, 0.58, 1.9);
    yield;
  }
  yield* C.counter(sg * W * 0.3, -D + dep + 1.02, W * 0.95, 0.46, 0, 'glass', o.inn || ['wtc', 'spc'], { c: [K.plain, 0xe8e4da, 0.3] });
  {
    const c = r.ctr;
    C.fr(c.x, 0, c.z, 0);
    C.b.shade(1, 1);
    C.put('fold', -c.w * 0.22, c.h + 0.002, -0.02, { sx: 0.34, sy: 0.045, sz: 0.28, t1: R.p(cs_(SHIRTC)), cell: GT.C.fab9 });
    r.foldAt = [c.x - c.w * 0.22, c.h + 0.05, c.z - 0.02];
  }
  C.onTop(r.ctr, [
    ['till', 0.7, 0],
    ['scan', -0.1, 0.4],
  ]);
  r.keep.push([sg * W * 0.3, -D + dep + 0.42, 0]);
  r.que.push([sg * W * 0.3, -D + dep + 1.66, PI], [sg * W * 0.3 - sg * 0.55, -D + dep + 1.95, PI]);
  r.brow.push([-(W - 0.95), -1.3, -PI / 2], [W - 0.95, -1.7, PI / 2], [-(W - 0.95), -2.3, -PI / 2]);
  /* folded shirts on a low table in the middle, two dummies looking out */ if (W > 2.3 && D > 4) {
    /* only where two people still pass on either side */ C.fr(-sg * 0.35, 0, -1.75, 0);
    C.b.shade(0.8, 1, 0, 0.8);
    C.put('tabl', 0, 0, 0, { sx: 0.95, sy: 0.74, sz: 0.55, t1: tcol('#e8e4da') });
    C.solid(-0.48, -0.28, 0.48, 0.28, 0.8);
    yield* C.fill(-0.44, 0.44, 0.735, 0.25, 0.26, 0.34, ['fol'], { a: 0.9, k: 0.1, tag: 0 });
    C.fr(-sg * 0.35, 0, -1.75, PI);
    yield* C.fill(-0.44, 0.44, 0.735, 0.25, 0.26, 0.34, ['fol'], { a: 0.9, k: 0.1, tag: 0 });
    C.done();
  }
  for (const s of [-1, 1])
    if (R.b(0.8)) {
      C.fr(s * (r.ox - 0.3), 0, -0.52, -s * 0.25);
      C.b.shade(0.7, 1, 0, 1.6);
      C.put('form', 0, 0, 0, { t1: R.p(cs_(SHIRTC)), cell: GT.C['fab' + R.p([9, 3, 2])] });
      C.solid(-0.2, -0.18, 0.2, 0.18, 1.5);
    }
  if (o.mir !== 0) C.mirror(nearS(!fl), C.run(nearS(!fl), 0.3, 0.3)[0], 1.15, 0.3, 1.5);
  yield;
}
const nearS = f => (f ? 'L' : 'R');
/* dishes that fill a table by themselves */ const BIGDISH = new Set(['thali', 'fishthali', 'dosa', 'poori']);
/* somewhere to eat */
function* layEat(C, o) {
  const { r, R, W, H, D, g } = C,
    fl = (r.flip = R.b(0.5)),
    sg = fl ? -1 : 1,
    near = nearS(fl),
    far = nearS(!fl);
  r.top = 0;
  r.freeWall = [[far, 0.5, D - 1.2]];
  if (W > 1.9) r.freeWall.push([near, 2.0, D - 1.2]);
  /* the owner sits by the door: a glass case with the day's snacks, the till, jars */ const cx = sg * (W - 0.98),
    cl = Math.min(1.1, D * 0.34);
  yield* C.counter(cx, -0.95, cl, 0.46, (-sg * PI) / 2, 'glass', o.case || ['jar'], { c: [K.wood, 0x6a3a1c, 0.4] });
  C.onTop(r.ctr, [
    ['till', -0.7, 0],
    ['bell', 0.1, 0.5],
    ['jars', 0.15, -0.2],
  ]);
  r.keep.push([sg * (W - 0.47), -1.0, (-sg * PI) / 2]);
  r.que.push([sg * (W - 1.7), -0.95, (sg * PI) / 2], [sg * (W - 1.78), -0.35, (sg * PI) / 2]);
  yield;
  yield* C.shelf(
    near,
    ...C.run(near, 0.42, 1.62),
    [1.22, 1.56, 1.9],
    0.19,
    o.snack || [
      ['jar', 'lof'],
      ['bis', 'chp'],
      ['box', 'bis'],
    ],
    { y0: 1.1, th: 0.32, m: WD[0] },
  );
  if (o.stove && W > 1.5) {
    /* the tea is made where the street can smell it */ const w = 1.12,
      x = -sg * (r.ox - w / 2 - 0.02),
      z = -0.46,
      keepC = r.ctr;
    yield* C.counter(x, z, w, 0.5, 0, 'stone', null, { h: 0.86, c: ['wtl', R.p([0xe8e4da, 0x4a8a9a, 0xc85a3c])] });
    r.ctr = keepC;
    C.fr(x, 0, z, 0);
    C.b.shade(1, 1);
    const h = 0.86;
    C.put('stove', -sg * 0.16, h, -0.03, { sx: 0.66, sz: 0.74 });
    const kt = C.put('kettle', 0, h + 0.2, -0.03, { s: 0.235, yaw: sg > 0 ? 0 : PI, t1: tcol('#c8ccd0') });
    C.put('kadhai', -sg * 0.32, h + 0.2, -0.03, { s: 0.235, t1: tcol('#b0b4b8') });
    C.g.mat(K.plain, 0xa86a3a, 0.15);
    C.g.disc(-sg * 0.32, h + 0.262, -0.03, 0.092, 12);
    C.g.mat(K.metal, 0xb8bcc0, 0.3, 0.85);
    C.g.tube(
      [
        [-sg * 0.27, h + 0.27, -0.05],
        [-sg * 0.22, h + 0.36, -0.14],
        [-sg * 0.2, h + 0.46, -0.22],
      ],
      0.006,
      5,
    );
    C.put('tray', sg * 0.36, h, 0.02, { sx: 0.3, sz: 0.36, sy: 1 });
    for (let i = 0; i < 9; i++)
      C.put('glas', sg * 0.36 + ((i % 3) - 1) * 0.085, h + 0.009, 0.02 + (((i / 3) | 0) - 1) * 0.1, {
        s: 0.058,
        sy: 0.085,
        t1: tcol('#e4ecec'),
      });
    const fl = C.put('flow', 0, h + 0.3, -0.03, { s: 1, sy: 0.16 });
    C.done();
    /* the kettle and the thin stream of tea are things of their own: 18q lifts one and shows the other */ const own = (a, y) =>
      a && { x, y, z: z - 0.03, v0: a.v0, v1: a.v1, i0: a.i0, i1: a.i1 };
    r.tea = { k: own(kt, h + 0.402), f: own(fl, h + 0.3), sg, x, z, h, on: 0 };
    r.keep.push([x + sg * 0.04, z - 0.49, 0]);
    r.stove = [x, h + 0.2, z - 0.03];
    r.help = 1;
    C.stuff([['gas', x + sg * 0.36, z - 0.42, { t1: tcol('#c8281c'), sol: 0.15 }]]);
    yield;
  }
  /* the kitchen hatch at the back */ C.wall('B');
  const x0 = -W * 0.55,
    x1 = W * 0.55;
  {
    /* you can see into the kitchen: a tiled wall, a shelf of pots, a lamp */ const zb = -0.95,
      y0 = 0.92,
      y1 = 2.25,
      q = (...p) => g.quad(...p);
    g.tiled('wtl', 0xe4e0d4);
    q([x0 - 0.3, y0, zb], [x1 + 0.3, y0, zb], [x1 + 0.3, y1, zb], [x0 - 0.3, y1, zb]);
    q([x0 - 0.3, y0, 0], [x0 - 0.3, y0, zb], [x0 - 0.3, y1, zb], [x0 - 0.3, y1, 0]);
    q([x1 + 0.3, y0, zb], [x1 + 0.3, y0, 0], [x1 + 0.3, y1, 0], [x1 + 0.3, y1, zb]);
    g.mat(K.plaster, 0xd8d0c0, 0.8);
    q([x0 - 0.3, y1, zb], [x1 + 0.3, y1, zb], [x1 + 0.3, y1, 0], [x0 - 0.3, y1, 0]);
    g.mat(K.stone, 0x5a5a58, 0.3);
    q([x0 - 0.3, y0, 0], [x1 + 0.3, y0, 0], [x1 + 0.3, y0, zb], [x0 - 0.3, y0, zb]);
    for (const y of [1.45, 1.78]) {
      g.mat(K.wood, 0x8a5a34, 0.5);
      g.box(x0 - 0.2, y - 0.025, zb, x1 + 0.2, y, zb + 0.24, 'b');
    }
    g.mat(K.plain, 0xfff0d0, 0.3, 0, 1);
    g.box(-0.3, 2.17, zb + 0.3, 0.3, 2.2, zb + 0.34);
    C.done();
    C.b.shade(0.75, 1, 0.9, 2.2, 0, 1, 0, 0.28);
    for (const y of [0.922, 1.452, 1.782])
      for (let x = x0 - 0.05, j = 0; x < x1 + 0.05; x += R.r(0.24, 0.4)) {
        if (j++ % 3 === 0) yield;
        const p = pdOf(R.p(['han', 'pla', 'lot', 'bow', 'coo', 'gls']), R.i(0, 60));
        if (y < 1 || p.h < 0.28) C.item(p, x, y, zb + (y < 1 ? R.r(0.2, 0.5) : 0.12), { own: 1 });
      }
    C.b.shade();
  }
  g.mat(K.wood, 0x7a4a2a, 0.5);
  g.box(x0 - 0.06, 0.96, 0, x1 + 0.06, 1.02, 0.3);
  g.box(x0 - 0.06, 1.95, 0, x1 + 0.06, 2.02, 0.05);
  g.box(x0 - 0.06, 1.02, 0, x0, 1.95, 0.05);
  g.box(x1, 1.02, 0, x1 + 0.06, 1.95, 0.05);
  C.done();
  C.solid(x0 - 0.06, 0, x1 + 0.06, 0.32, 1);
  C.b.shade(0.8, 1, 1, 1.4);
  for (let i = 0; i < 4; i++) {
    const p = pdOf(R.p(['pla', 'han', 'lot', 'bow', 'gls']), R.i(0, 40));
    C.item(p, lerp(x0 + 0.15, x1 - 0.15, i / 3), 1.022, 0.16, { own: 1 });
  }
  r.top = 2.05;
  yield;
  const tw = o.big ? 0.78 : 0.62,
    th = 0.74,
    mk = function* (x, z, yaw) {
      C.fr(x, 0, z, yaw);
      C.b.shade(0.6, 1, 0, 0.75, 0, 1, 0);
      C.put(o.marble ? 'tablm' : 'tabl', 0, 0, 0, { sx: tw, sy: th, sz: tw * 0.92, t1: tcol(o.tc || '#d8d2c0') });
      C.solid(-tw / 2, -tw / 2, tw / 2, tw / 2, 0.76);
      const ch = o.wood ? 'chairw' : o.bench ? null : 'chair',
        cc = tcol(o.cc || r.cc);
      for (const s of [-1, 1])
        if (ch) {
          const u = R.r(-0.05, 0.05),
            v = s * (tw * 0.46 + 0.3);
          C.put(ch, u, 0, v, { yaw: (s > 0 ? PI : 0) + R.r(-0.18, 0.18), t1: cc });
          r.seats.push([...C.at(u, 0, v), C.b.yaw + (s > 0 ? PI : 0)]);
          C.solid(u - 0.2, v - 0.2, u + 0.2, v + 0.2, 0.5);
        } else {
          C.put('bench', 0, 0, s * (tw * 0.46 + 0.24), { sx: tw * 1.1, t1: tcol('#8a5a34') });
          r.seats.push([...C.at(0, 0, s * (tw * 0.46 + 0.24)), C.b.yaw + (s > 0 ? PI : 0)]);
          C.solid(-tw * 0.55, s * (tw * 0.46 + 0.24) - 0.15, tw * 0.55, s * (tw * 0.46 + 0.24) + 0.15, 0.5);
        }
      yield;
      /* what stands on it: sauce, salt, a jug; before each place a plate, a glass, sometimes the morning paper */ C.b.shade(1, 1);
      const ty = th * 0.985,
        has = k => typeof WARE !== 'undefined' && WARE[k],
        food = (o.food || ['thali']).filter(has),
        glass = (x, z) => C.put('glas', x, ty, z, { s: 0.068, sy: 0.105, t1: tcol('#d0d4d8') });
      C.put('vial', 0.03, ty, -0.02, {
        sx: 0.055,
        sy: 0.17,
        sz: 0.055,
        t1: tcol(R.p(['#b81c14', '#2f7a34'])),
        t2: tcol('#f0ece0'),
        cell: GT.C.btl2,
      });
      C.put('vial', -0.05, ty, 0.01, { sx: 0.034, sy: 0.075, sz: 0.034, t1: tcol('#e8ecec'), t2: tcol('#b8bcc0') });
      let big = false;
      for (const s of [-1, 1]) {
        const u = R(),
          w = food.length ? R.p(food) : null;
        if (u < 0.62 && w && !big) {
          big = BIGDISH.has(w);
          C.put('w:' + w, R.r(-0.06, 0.06), ty + 0.002, s * (big ? 0.07 : 0.15), { yaw: s > 0 ? 0 : PI });
          if (big) {
            glass(tw * 0.36, s * 0.19);
            if (R.b(0.6)) glass(-tw * 0.36, -s * 0.16);
            break;
          }
        }
        if (u > 0.2) glass(s * tw * 0.3 + R.r(-0.03, 0.03), s * 0.12);
        else if (u < 0.08) C.put('flat', s * 0.12, ty, s * 0.13, { sx: 0.24, sy: 0.012, sz: 0.32, yaw: R.r(-0.5, 0.5), cell: GT.C.nbk1 });
      }
      if (R.b(0.35)) C.put('lota', -tw * 0.32, ty, R.r(-0.08, 0.08), { s: 0.12, t1: tcol('#d0d4d8') });
    };
  for (const q of W > 1.55 ? [-1, 1] : [-sg]) {
    let z = q === sg ? -0.95 - cl / 2 - 0.2 : o.stove && W > 1.5 ? -1.84 : -0.42;
    const end = -D + (q === sg ? 1.0 : 0.62),
      st = tw * 0.92 + 0.8;
    for (let i = 0; i < 4 && z - st + 0.06 > end; i++) {
      yield* mk(q * (W - tw * 0.5 - 0.06), z - st / 2, 0);
      z -= st + 0.04;
      yield;
    }
  }
  /* a menu as big as the wall allows, water, the wash basin */ if (o.menu) {
    const s = far,
      u = C.run(s, o.fr ? 1.75 : 1.15, o.fr ? 1.75 : 1.15)[0];
    /* not behind the fridge */ C.wall(s);
    g.mat(K.wood, 0x3a2414, 0.5);
    g.box(u - 0.42, 1.28, 0, u + 0.42, 2.42, 0.03, 'b');
    g.mat(K.plain, 0x1c2a24, 0.9);
    g.box(u - 0.39, 1.31, 0.03, u + 0.39, 2.39, 0.032, 'b');
    C.done();
    C.menu(s, u, 1.85, 0.74, 1.02, o.menu);
  }
  C.wall(near);
  {
    const u = C.run(near, D - 0.6, D - 0.6)[0];
    g.mat(K.plain, 0xf4f4f0, 0.15);
    g.box(u - 0.22, 0.72, 0, u + 0.22, 0.88, 0.36);
    g.box(u - 0.05, 0.15, 0, u + 0.05, 0.72, 0.14);
    g.mat(K.metal, 0xc8ccd0, 0.2, 0.9);
    g.tube(
      [
        [u, 0.88, 0.06],
        [u, 1.02, 0.06],
        [u, 1.04, 0.16],
        [u, 0.98, 0.18],
      ],
      0.012,
      5,
    );
    C.done();
    C.solid(u - 0.22, 0, u + 0.22, 0.36, 0.9);
  }
  C.mirror(near, C.run(near, D - 0.6, D - 0.6)[0], 1.45, 0.34, 0.44);
  yield;
  if (o.fr && W > 1.5) yield* C.fridge(-sg * (W - 0.36), -0.6, 0, undefined, {});
}
/* a stall: it faces the street, the work is done before your eyes */
function* layStall(C, o) {
  const { r, R, W, H, D, g } = C,
    fl = (r.flip = R.b(0.5)),
    sg = fl ? -1 : 1,
    near = nearS(fl),
    far = nearS(!fl),
    dep = 0.28,
    top = Math.min(H - 0.6, 2.05),
    m = o.m || R.p(WD);
  r.top = top;
  r.freeWall = [[near, 0.5, 1.6]];
  if (o.back) yield* C.shelf('B', -W + 0.01, W - 0.01, o.ys || boards_(top, 4, 0.95), dep, o.back, { m, tag: o.tag });
  const cz = -0.78,
    gap = 0.66;
  yield* C.counter((-sg * gap) / 2, cz, W * 2 - gap - 0.02, 0.62, 0, o.ctr || 'stone', o.inn, {
    top: o.st,
    c: o.cb || ['wtl', R.p([0xe8e4da, 0x4a8a9a, 0xc85a3c, 0xe0b040])],
  });
  r.gate = [sg * (W - 0.33), cz];
  const c = r.ctr,
    L = o.top || [];
  C.onTop(c, L);
  yield;
  r.keep.push([-sg * W * 0.22, cz - 0.64, 0], [-sg * W * 0.55, cz - 0.64, 0]);
  for (let i = 0; i < 3; i++) r.que.push([-sg * W * 0.22 + (i - 1) * 0.62, cz + 0.68 + (i !== 1 ? 0.1 : 0), PI]);
  if (o.cook) {
    C.fr(c.x, 0, c.z, 0);
    const h = c.h,
      x0 = -c.w / 2 + 0.42;
    C.b.shade(1, 1);
    C.put('stove', x0, h, -0.02, { sx: 0.74, sz: 0.9 });
    for (const [k, u, s] of o.cook) C.put(k, x0 + u, h + 0.21, -0.02, { s, t1: tcol(o.cookc || '#c8903c'), t2: tcol('#7a3a14') });
    C.stuff([['gas', c.x + x0, cz - 0.52, { t1: tcol('#c8281c'), sol: 0.15 }]]);
    yield;
  }
  if (o.tray) {
    C.fr(c.x, 0, c.z, 0);
    const h = c.h,
      w = c.w,
      x0 = o.cook ? -w / 2 + 0.95 : -w / 2 + 0.1,
      n = Math.max(1, Math.floor((w / 2 - x0 - 0.1) / 0.36));
    for (let i = 0; i < n; i++) {
      const t = o.tray[i % o.tray.length],
        x = x0 + 0.18 + i * 0.36;
      C.b.shade(1, 1);
      C.put('tray', x, h, 0.06, { sx: 0.33, sz: 0.42, sy: 1 });
      const one = t[0] === 'pav' || t[0] === 'pleaf' || t[0] === 'stin';
      if (one)
        for (let j = 0; j < (t[0] === 'pleaf' ? 4 : 1); j++)
          C.put(
            t[0],
            x + (t[0] === 'pleaf' ? ((j % 2) - 0.5) * 0.13 : 0),
            h + 0.009,
            0.06 + (t[0] === 'pleaf' ? ((j >> 1) - 0.5) * 0.15 : 0),
            { t1: t[2] ? R.p(cs_(t[2])) : undefined, yaw: R.r(-0.3, 0.3) },
          );
      else yield* C.pile(t[0], x, h + 0.008, 0.06, 0.28, 0.36, t[1], cs_(t[2]), { lay: t[3] || 2, t2: t[4] && tcol(t[4]) });
    }
    yield;
  }
  if (o.front) yield* o.front(C, o, sg);
}
/* fruit, vegetables, flowers: steps of boxes in the doorway */
function* layHeap(C, o) {
  const { r, R, W, H, D, g } = C,
    fl = (r.flip = R.b(0.5)),
    sg = fl ? -1 : 1,
    gap = 0.72,
    w = W * 2 - gap,
    cx = (-sg * gap) / 2,
    n = 4,
    d = 0.4;
  r.top = 0;
  r.freeWall = [
    ['L', 0.6, D - 0.4],
    ['R', 0.6, D - 0.4],
  ];
  r.gate = [sg * (W - 0.36), -1.0];
  C.fr(cx, 0, 0, 0);
  g.mat(K.wood, 0x8a6a44, 0.8);
  for (let i = 0; i < n; i++) {
    const z1 = -0.3 - i * d,
      y = 0.42 + i * 0.2;
    g.box(-w / 2, y - 0.03, z1 - d, w / 2, y, z1);
    g.box(-w / 2, y - 0.03, z1 - 0.02, w / 2, y + 0.05, z1 + 0.005);
    for (const x of [-w / 2 + 0.03, 0, w / 2 - 0.03]) g.box(x - 0.025, 0, z1 - d + 0.03, x + 0.025, y - 0.03, z1 - d + 0.08, 'td');
  }
  C.done();
  C.solid(-w / 2, -0.3 - n * d, w / 2, -0.28, 1.1);
  yield;
  /* a double shop has wider boxes with flatter heaps, or its fruit alone would fill the budget of the room */ const big = W > 2.4,
    m = Math.max(2, Math.floor(w / (big ? 0.6 : 0.46))),
    cw = w / m;
  let q = R.i(0, 20);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const z = -0.3 - i * d - d / 2,
        y = 0.42 + i * 0.2,
        x = -w / 2 + (j + 0.5) * cw,
        t = o.heap[q++ % o.heap.length],
        [k, rr, cl, c2, lay] = t;
      C.fr(cx, 0, 0, 0);
      C.b.shade(0.7, 1, y, y + 0.25);
      if (R.b(0.4)) {
        C.put('crate', x, y, z, { sx: cw - 0.04, sy: 0.1, sz: d - 0.05, t1: R.p(cs_('c8281c 1c5cb0 2f8a5a e8b01c')) });
      }
      if (k === 'leaf' || k === 'nana' || k === 'pine' || k === 'grape' || k === 'garl' || k === 'rose' || k === 'heap') {
        const u = k === 'heap' ? 1 : k === 'rose' ? 14 : k === 'nana' ? 5 : k === 'pine' ? 3 : 7;
        for (let a = 0; a < u; a++)
          C.put(
            k,
            x + (u > 1 ? R.r(-0.5, 0.5) * (cw - 0.16) : 0),
            y + (k === 'grape' ? 0.13 : k === 'rose' ? 0.02 : (a % 3) * 0.02),
            z + (u > 1 ? R.r(-0.4, 0.4) * (d - 0.14) : 0),
            {
              s: rr,
              yaw: R() * TAU,
              cell: k === 'heap' ? GT.C.ptl0 : undefined,
              t1: R.p(cs_(cl)),
              t2: c2 && tcol(c2),
              tilt: k === 'leaf' ? 1.1 : k === 'rose' ? 0.5 : 0,
            },
          );
      } else
        yield* C.pile(k, x, y + 0.012, z, cw - 0.07, d - 0.07, rr, cs_(cl), {
          lay: big ? Math.min(lay || 3, 2) : lay || 3,
          t2: c2 && tcol(c2),
        });
      C.tag(x, y + 0.1, z + d / 2 + 0.012, R.p([20, 30, 40, 60, 80, 120]), 1.9, R.p([0xfff6d8, 0xf4f4f0, 0xffe23c]));
      C.done();
      yield;
    }
  r.keep.push([cx, -0.3 - n * d - 0.42, 0], [cx + sg * 0.6, -0.3 - n * d - 0.5, 0]);
  for (const u of [-0.5, 0.1, 0.6]) r.que.push([cx + u * w * 0.5, 0.35, PI]);
  C.fr(cx - sg * (w / 2 - 0.22), 0, -0.3 - n * d - 0.3, 0);
  C.put('scale', 0, 0.98, 0);
  C.put('tabl', 0, 0, 0, { sx: 0.5, sy: 0.985, sz: 0.5, t1: tcol('#8a5a34') });
  r.ctr = r.ctr || { x: cx, z: -0.3 - n * d - 0.3, w: 0.6, d: 0.4, yaw: 0, h: 1 };
  yield;
  if (o.hang) {
    C.fr(0, 0, 0, 0);
    C.g.mat(K.wood, 0x8a6a44, 0.7);
    C.g.box(-W, H - 0.32, -0.55, W, H - 0.29, -0.52);
    C.done();
    C.b.shade(0.9, 1, H - 1, H);
    for (let x = -W + 0.15, j = 0; x < W - 0.1; x += R.r(0.16, 0.3)) {
      if (++j % 4 === 0) yield;
      C.put(o.hang[0], x, H - 0.33, -0.535, { s: o.hang[1], t1: R.p(cs_(o.hang[2])), t2: tcol(o.hang[3] || '#e8b03c'), yaw: R() * TAU });
    }
    yield;
  }
  yield* C.shelf('B', -W + 0.02, W - 0.02, boards_(1.7, 3, 0.3), 0.34, o.back || [['bag']], { m: WD[0], tag: 0, loft: 1 });
}
/* an office behind an open front: desks, waiting chairs, papers on the walls */
function* layDesk(C, o) {
  const { r, R, W, H, D, g } = C,
    fl = (r.flip = R.b(0.5)),
    sg = fl ? -1 : 1,
    near = nearS(fl),
    far = nearS(!fl);
  r.top = 0;
  r.freeWall = [
    [near, 0.5, D - 0.5],
    [far, 0.5, D - 0.5],
  ];
  const desk = (x, z, yaw, q = {}) => {
    C.fr(x, 0, z, yaw);
    C.b.shade(0.7, 1, 0, 0.75);
    g.mat(...(q.m || [K.wood, 0x8a5a34, 0.4]));
    g.box(-0.6, 0.72, -0.32, 0.6, 0.76, 0.32);
    g.box(-0.58, 0, -0.28, -0.2, 0.72, 0.28, 't');
    g.box(0.54, 0, -0.28, 0.58, 0.72, 0.28);
    g.box(-0.2, 0.2, -0.02, 0.54, 0.72, 0.0);
    C.done();
    C.solid(-0.62, -0.34, 0.62, 0.34, 0.78);
    C.b.shade(1, 1);
    if (q.pc !== 0) C.put('pc', 0.22, 0.76, -0.05, { yaw: PI + 0.15 });
    C.put('flat', -0.3, 0.76, 0.05, { sx: 0.22, sy: 0.03, sz: 0.3, yaw: 0.2, cell: GT.C.nbk1 });
    C.put('phn', -0.02, 0.76, 0.14, { yaw: PI, cell: GT.C.scr1 });
    C.b.shade(0.6, 1, 0, 0.8);
    C.put('chair', 0.05, 0, -0.62, { t1: tcol('#2a2a30'), yaw: 0 });
  };
  if (o.kind === 'bank') {
    const cz = -Math.max(1.9, D * 0.52),
      w = W * 2 - 0.75;
    yield* C.counter(-sg * 0.37, cz, w, 0.55, 0, 'lam', null, { h: 1.05, c: [K.wood, 0x6a3a1c, 0.4], band: 0xd8b45a });
    C.fr(-sg * 0.37, 0, cz, 0);
    g.mat(K.wood, 0x6a3a1c, 0.4);
    const n = Math.max(2, Math.round(w / 1.0));
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + (i * w) / n;
      g.box(x - 0.02, 1.05, -0.02, x + 0.02, 1.98, 0.02);
    }
    g.box(-w / 2, 1.98, -0.02, w / 2, 2.04, 0.02);
    g.box(-w / 2, 1.3, -0.01, w / 2, 1.33, 0.01);
    C.done();
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n;
      C.pane(x, 1.655, 0, w / n / 2 - 0.02, 0.32);
      C.b.shade(1, 1);
      C.put('pc', x + 0.1, 1.05, -0.16, { yaw: PI + 0.3, s: 0.8 });
      r.keep.push([-sg * 0.37 + x, cz - 0.66, 0]);
      r.que.push([-sg * 0.37 + x, cz + 0.66, PI]);
    }
    r.gate = [sg * (W - 0.37), cz];
    C.fr(sg * (W - 0.5), 0, -D + 0.5, -sg * 0.0);
    C.put('safe', 0, 0, 0, { sx: 0.72, sy: 1.25, sz: 0.62, t1: tcol('#4a5a4a') });
    C.solid(-0.36, -0.31, 0.36, 0.31, 1.3);
    yield;
    for (let i = 0; i < 2; i++) {
      C.fr(-sg * (W - 0.45), 0, -0.85 - i * 0.58, (sg * PI) / 2);
      C.b.shade(0.6, 1, 0, 0.8);
      C.put('chair', 0, 0, 0, { t1: tcol('#3a5a8a') });
      C.solid(-0.22, -0.22, 0.22, 0.22, 0.5);
      r.seats.push([...C.at(0, 0, 0), (sg * PI) / 2]);
    }
    yield* C.shelf('B', -W + 0.1, W - 1.1, boards_(1.9, 5), 0.34, [['bkl', 'nbk'], ['bks']], { m: WD[5], tag: 0 });
    return;
  }
  if (o.kind === 'pcs') {
    const n = Math.max(2, Math.floor((D - 1.5) / 0.82));
    for (const s of W > 1.6 ? [-1, 1] : [-sg])
      for (let i = 0; i < n; i++) {
        const x = s * (W - 0.3),
          z = -1.35 - i * 0.82;
        C.fr(x, 0, z, (-s * PI) / 2);
        g.mat(K.wood, 0xb98a58, 0.5);
        g.box(-0.38, 0.7, -0.28, 0.38, 0.73, 0.28);
        g.box(-0.39, 0, -0.28, -0.37, 1.28, 0.28);
        C.done();
        C.b.shade(1, 1);
        C.put('pc', 0, 0.73, -0.05, {});
        C.solid(-0.4, -0.3, 0.4, 0.3, 1.2);
        C.b.shade(0.6, 1, 0, 0.8);
        C.put('chair', 0, 0, 0.58, { yaw: PI + R.r(-0.3, 0.3), t1: tcol('#2a2a30') });
        r.seats.push([...C.at(0, 0, 0.58), (-s * PI) / 2 + PI]);
        if (i & 1) yield;
      }
    desk(sg * (W - 0.75), -0.72, 0);
    r.keep.push([sg * (W - 0.7), -1.18, 0]);
    r.que.push([sg * (W - 0.75), -0.15, PI], [0, -0.9, 0]);
    r.freeWall = [['B', 0, 0]];
    r.ctr = { x: sg * (W - 0.75), z: -0.72, w: 1.2, d: 0.64, yaw: 0, h: 0.76 };
    return;
  }
  const z = -Math.min(D - 1.35, o.dz || 2.3),
    dx = -sg * Math.min(0.25, W - 0.75);
  desk(dx, z, 0, o);
  r.ctr = { x: dx, z, w: 1.2, d: 0.64, yaw: 0, h: 0.76 };
  r.keep.push([dx + 0.05, z - 0.62, 0]);
  const close = z > -1.5;
  /* a room of two steps: one stands before the desk, no chairs there */ if (close)
    r.que.push([dx - 0.25, z + 0.7, PI], [dx + 0.45, z + 0.7, PI]);
  else r.que.push([dx - 0.3, z + 0.85, PI], [dx + 0.5, z + 1.0, PI]);
  yield;
  if (!close)
    for (const u of [-0.32, 0.34]) {
      C.fr(dx + u, 0, z + 0.68, PI + R.r(-0.15, 0.15));
      C.b.shade(0.6, 1, 0, 0.8);
      C.put('chair', 0, 0, 0, { t1: tcol(o.cc || '#c8281c') });
      r.seats.push([...C.at(0, 0, 0), PI]);
      C.solid(-0.2, -0.2, 0.2, 0.2, 0.5);
    }
  /* people wait along the wall */ if (o.wait !== 0) {
    C.fr(sg * (W - 0.34), 0, -1.05, (-sg * PI) / 2);
    C.b.shade(0.6, 1, 0, 0.8);
    if (o.sofa) {
      C.put('sofa', 0, 0, 0, { sx: 1.25, sy: 0.95, sz: 0.9, t1: tcol(o.sofa) });
      C.solid(-0.75, -0.34, 0.75, 0.34, 0.8);
      r.seats.push([...C.at(-0.3, 0, 0), (-sg * PI) / 2], [...C.at(0.35, 0, 0), (-sg * PI) / 2]);
    } else
      for (let i = 0; i < 3; i++) {
        C.put('chair', -0.5 + i * 0.5, 0, 0, { t1: tcol(o.cc || '#1c5cb0') });
        C.solid(-0.72 + i * 0.5, -0.22, -0.28 + i * 0.5, 0.22, 0.5);
        r.seats.push([...C.at(-0.5 + i * 0.5, 0, 0), (-sg * PI) / 2]);
      }
  }
  yield;
  if (o.shelf) {
    yield* C.shelf('B', -W + 0.05, W - 0.05, boards_(1.95, 5, 0.4), 0.32, o.shelf, { m: o.sm || WD[0], tag: 0 });
    r.top = 2.3;
  }
  if (o.ex) yield* o.ex(C, o, sg, z);
}
/* chairs before a mirror */
function* laySalon(C, o) {
  const { r, R, W, H, D, g } = C,
    fl = (r.flip = R.b(0.5)),
    sg = fl ? -1 : 1,
    near = nearS(fl),
    far = nearS(!fl),
    n = clamp(Math.floor((D - 1.1) / 1.25), 2, 4),
    a = 0.85,
    e = a + n * 1.25;
  r.top = 0;
  r.freeWall = [[far, 1.9, D - 0.3]];
  const [x0, x1] = C.run(near, a, e);
  C.wall(near);
  g.mat(K.plain, 0xf0ece4, 0.25);
  g.box(x0, 0.86, 0, x1, 0.9, 0.34);
  g.mat(K.wood, 0x5a3018, 0.4);
  g.box(x0, 0.55, 0, x1, 0.86, 0.28);
  for (let i = 0; i < n * 2; i++)
    g.box(x0 + 0.03 + (i * (x1 - x0)) / (n * 2), 0.6, 0.28, x0 - 0.03 + ((i + 1) * (x1 - x0)) / (n * 2), 0.82, 0.29, 'b');
  C.done();
  C.solid(x0, 0, x1, 0.36, 1);
  C.mirror(near, (x0 + x1) / 2, 1.58, x1 - x0 - 0.1, 1.1);
  yield;
  C.wall(near);
  C.b.shade(1, 1);
  yield* C.fill(x0 + 0.05, x1 - 0.05, 0.9, 0.2, 0.16, 0.3, ['csb', 'cos', 'csb'], { tag: 0, a: 1, k: 0, own: 1, gap: 0.35 });
  C.done();
  yield;
  for (let i = 0; i < n; i++) {
    const z = -(a + 0.62 + i * 1.25),
      x = sg * (W - 1.12);
    C.fr(x, 0, z, (sg * PI) / 2 + R.r(-0.25, 0.25));
    C.b.shade(0.6, 1, 0, 1);
    C.put('bchair', 0, 0, 0, { t1: tcol(o.cc || r.cc) });
    C.solid(-0.3, -0.32, 0.3, 0.36, 1);
    r.seats.push([...C.at(0, 0.12, 0), (sg * PI) / 2]);
    r.keep.push([x - sg * 0.55, z - 0.3, (sg * PI) / 2]);
    yield;
  }
  /* the queue sits under the film posters */ C.fr(-sg * (W - 0.24), 0, -1.15, (sg * PI) / 2);
  C.b.shade(0.6, 1, 0, 0.5);
  C.put('bench', 0, 0, 0, { sx: 1.35, sz: 1.2, t1: tcol('#8a5a34') });
  C.solid(-0.68, -0.18, 0.68, 0.18, 0.5);
  for (const u of [-0.4, 0.4]) r.seats.push([...C.at(u, 0, 0), (sg * PI) / 2]);
  C.put('cover', -0.1, 0.462, 0, { sx: 0.19, sy: 0.006, sz: 0.26, cell: GT.C.mag2 });
  r.que.push([-sg * 0.2, -0.7, (sg * PI) / 2]);
  r.brow.push([-sg * (W - 0.8), -2.2, (sg * PI) / 2]);
  r.ctr = { x: sg * (W - 0.3), z: -0.6, w: 0.5, d: 0.4, yaw: 0, h: 0.95 };
  if (R.b(0.6)) {
    C.wall('B');
    C.b.shade(1, 1);
    C.put('tv', -sg * W * 0.3, 2.0, 0.06, { s: 0.72, scr: R.i(0, 3) });
  }
  C.stuff([['bin', -sg * (W - 0.2), -D + 0.25, { s: 0.34, t1: tcol('#2f8a5a') }]]);
}
/* benches, irons, wheels, weights: work or sport done in the shop itself */
function* layWork(C, o) {
  const { r, R, W, H, D } = C;
  r.flip = R.b(0.5);
  r.top = 0;
  r.freeWall = [
    ['L', 0.5, D - 0.5],
    ['R', 0.5, D - 0.5],
  ];
  yield* o.work(C, r.flip ? -1 : 1, o);
  if (!r.keep.length) r.keep.push([0, -D + 1.0, 0]);
  if (!r.que.length) r.que.push([-0.3, -0.8, PI], [0.4, -0.9, PI]);
  r.ctr = r.ctr || { x: 0, z: -D + 0.6, w: 0.8, d: 0.5, yaw: 0, h: 0.9 };
}
/* a wall of hooks: what hangs there, row by row */
Fit.prototype.pegs = function* (s, x0, x1, y0, y1, rows, o = {}) {
  this.wall(s, 0.0);
  const { g, R, b } = this;
  if (o.board) {
    g.mat(K.wood, o.board, 0.7);
    g.box(x0, y0, 0, x1, y1, 0.018, 'b');
    this.done();
  }
  b.shade(0.95, 1);
  const h = (y1 - y0) / rows.length;
  let nv = b.nv;
  for (let k = 0; k < rows.length; k++) {
    const [id, step, cl, fam, z = 0.03, sc = 1] = rows[k],
      y = y1 - k * h - (o.dy ?? 0.05),
      C2 = cl ? cs_(cl) : null;
    let i = R.i(0, 30);
    for (let x = x0 + step / 2 + 0.02; x < x1 - step / 2; x += step) {
      const run = R.i(2, 4),
        c = fam ? GT.C[fam + (i++ % PFAM[fam])] : null,
        t = C2 ? R.p(C2) : null;
      for (let q = 0; q < run && x < x1 - step / 2; q++, x += q < run ? step : 0) {
        if (R.b(0.04)) continue;
        const a = this.put(id, x, y, z, {
          s: sc,
          cell: c || undefined,
          t1: t || undefined,
          t2: C2 ? R.p(C2) : undefined,
          roll: R.r(-0.05, 0.05),
          b: R.r(0.9, 1.05),
        });
        if (!a) return;
        if (o.good)
          this.r.items.push({
            p: id,
            v: i,
            g: o.good,
            ...this.boxAt(x, y - 0.06, z, step * 0.9, 0.16, 0.05),
            i0: a.i0,
            i1: a.i1,
            v0: a.v0,
            v1: a.v1,
            c: { id, k: id, good: o.good, price: o.price || 50, cell: c, t1: t, w: 1, h: 1, d: 1, unit: 1, s: sc },
          });
      }
      if (b.nv - nv > 700) {
        nv = b.nv;
        yield;
      }
    }
    yield;
  }
};
/* a chalk or printed list of what there is to eat, at the shop's own prices */
Fit.prototype.menu = function (s, u, y, w, h, k) {
  this.wall(s, 0.033);
  const g = this.g,
    L = (typeof MENUS !== 'undefined' && MENUS[k]) || [];
  const c = GT.C['mnu_' + k];
  if (!c) return;
  g.cell('mnu_' + k, 0.9);
  g.face([u - w / 2, y - h / 2, 0], [u + w / 2, y - h / 2, 0], [u + w / 2, y + h / 2, 0], [u - w / 2, y + h / 2, 0]);
  this.done();
};
/* a prototype made on the spot */
function protoOf(g) {
  const nv = g.v,
    ni = g.ix.n,
    c = new Uint8Array(nv * 4),
    a = g.c.a;
  for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) c[i * 4 + j] = clamp(Math.sqrt(a[i * 3 + j]) * 200, 0, 255);
  return {
    nv,
    ni,
    p: g.p.a.slice(0, nv * 3),
    n: g.nr.a.slice(0, nv * 4),
    u: g.uv.a.slice(0, nv * 2),
    c,
    s: g.s.a.slice(0, nv * 4),
    i: Uint16Array.from(g.ix.a.subarray(0, ni)),
  };
}
