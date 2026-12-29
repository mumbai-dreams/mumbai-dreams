/* ============================================================
   18c  EVERY SHOP IN THE CITY: which bay of which wall you stand in front of, what its board says,
        whether it is open, who keeps it. Filled in while the shop fronts are being built, so it always
        agrees with the picture; only a small look-up runs near the player
   ============================================================ */
/* one record per wall of shops: { x, z, c, s, yaw, w, n, bw, sd, top, r: board of every bay } */
const BZ = { face: new Map(), grid: new Map(), rec: null, now: null, t: 0, met: {}, owe: {}, shut: null, sx: 1e9, sz: 1e9, sh: -1, CS: 20 };
{
  const ss = SIGN.shop;
  SIGN.shop = i => {
    if (BZ.rec) BZ.rec.push(i);
    return ss(i);
  };
  const sf = shopFront;
  shopFront = function (g, S, b, R, z, awn) {
    BZ.rec = [];
    try {
      sf(g, S, b, R, z, awn);
    } finally {
      const r = BZ.rec;
      BZ.rec = null;
      bzFace(b, z, r);
    }
  };
}
function bzFace(b, z0, r) {
  const key = b.sd + ':' + (b.x | 0) + ':' + (b.z | 0),
    n = Math.max(1, Math.round(b.w / 3.5));
  if (BZ.face.has(key) || r.length < n) return;
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    f = { key, x: b.x + z0 * s, z: b.z + z0 * c, c, s, yaw: b.yaw, w: b.w, n, bw: b.w / n, sd: b.sd, top: b.gh, r: r.slice(0, n) };
  BZ.face.set(key, f);
  const seen = new Set();
  for (let u = -f.w / 2; ; u += 6) {
    const v = Math.min(u, f.w / 2),
      k = bzKey(f.x + v * c, f.z - v * s);
    if (!seen.has(k)) {
      seen.add(k);
      let a = BZ.grid.get(k);
      if (!a) BZ.grid.set(k, (a = []));
      a.push(f);
    }
    if (v >= f.w / 2) break;
  }
}
const bzKey = (x, z) => (Math.floor(x / BZ.CS) + 512) * 1024 + Math.floor(z / BZ.CS) + 512;
/* the shop you stand in front of: nearest wall within r metres, on its street side */
function bzAt(x, z, r = 1.75) {
  let best = null,
    bd = r;
  const ci = Math.floor(x / BZ.CS),
    cj = Math.floor(z / BZ.CS);
  for (let i = ci - 1; i <= ci + 1; i++)
    for (let j = cj - 1; j <= cj + 1; j++) {
      const l = BZ.grid.get((i + 512) * 1024 + j + 512);
      if (l)
        for (const f of l) {
          const dx = x - f.x,
            dz = z - f.z,
            u = dx * f.c - dz * f.s,
            v = dx * f.s + dz * f.c;
          if (v < -0.4 || v >= bd || Math.abs(u) > f.w / 2 + 0.15) continue;
          bd = v;
          best = [f, clamp(Math.floor((u + f.w / 2) / f.bw), 0, f.n - 1)];
        }
    }
  return best && bzShop(best[0], best[1]);
}
/* everything about one shop follows from the seed of its wall and the number of its bay */
function bzShop(f, k) {
  const q = f.shops || (f.shops = []);
  if (q[k]) return q[k];
  const cc = shopCell(f.sd, k),
    kk = (cc & 3) + (3 - (cc >> 2)) * 4,
    u = -f.w / 2 + (k + 0.5) * f.bw,
    id = f.sd * 31 + k,
    h = n => hash(f.sd * 7 + k * 131 + n * 977 + 5),
    bd = f.r[k];
  return (q[k] = {
    f,
    k,
    id,
    kk,
    board: bd,
    name: SHOPS[bd][0],
    dev: SHOPS[bd][1],
    sub: SHOPS[bd][2],
    x: f.x + u * f.c,
    z: f.z - u * f.s,
    yaw: f.yaw,
    bw: f.bw,
    top: f.top,
    painted: kk % 5 === 4,
    h,
  });
}
/* a point in front of a shop: u metres along, v metres out */
const bzP = (s, u, v) => [s.x + u * s.f.c + v * s.f.s, s.z - u * s.f.s + v * s.f.c];
/* ---------- the clock: newer copies have a real one, this one has three times of day ---------- */
const clockH = () => (typeof DAY !== 'undefined' && DAY && Number.isFinite(DAY.h) ? DAY.h : ([18.4, 19.4, 22.2][todIndex] ?? 18.4));
/* one way to write an hour, everywhere the same as beside the small map: 09:00, 21:10 */
const hhmm = h => {
  const m = (Math.floor((((h + 24) % 24) * 60 + 0.01) / 5) * 5) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
/* opening hours by trade: food runs late, a chemist never shuts, tailors and saris go home for dinner */
const LATE = new Set([0, 1, 4, 6, 10, 13, 16, 23, 31]),
  EARLY = new Set([5, 9, 11, 15, 20, 24, 25, 27, 28, 29]);
function bzHours(s) {
  if (s.hrs) return s.hrs;
  const b = s.board,
    r = s.h(1);
  return (s.hrs =
    b === 3 || b === 13
      ? [0, 24]
      : LATE.has(b)
        ? [6 + Math.floor(r * 3), 24.5 + Math.floor(r * 3) * 0.5]
        : EARLY.has(b)
          ? [10 + Math.floor(r * 3) * 0.5, 20.5 + Math.floor(s.h(2) * 4) * 0.5]
          : [8 + Math.floor(r * 4) * 0.5, 22 + Math.floor(s.h(2) * 4) * 0.5]);
}
const inHours = (h, a, b) => b - a >= 24 || (h >= a && h < b) || (h + 24 >= a && h + 24 < b);
const bzOpen = s => !s.painted && inHours(clockH(), ...bzHours(s));
const WHYSHUT = [
  'The owner has gone to his village. He never says when he will be back.',
  'Shutter jammed since the last monsoon.',
  'Closed for stock-taking. It has been a very long stock-taking.',
  'Two brothers, one shop, one court case.',
  'Gone for tea. That was in March.',
  'To let. Ask the paan shop.',
];
function bzShutLine(s) {
  const [a, b] = bzHours(s);
  return s.painted ? WHYSHUT[Math.floor(s.h(3) * WHYSHUT.length)] : 'Closed. Open ' + hhmm(a) + ' to ' + hhmm(b) + '.';
}
/* ---------- the person behind the counter ---------- */
const KNAMES = [
  'Shetty',
  'Patil',
  'Shah',
  'D’Souza',
  'Khan',
  'Irani',
  'Gupta',
  'Jadhav',
  'Mehta',
  'Pillai',
  'Ansari',
  'Kulkarni',
  'Fernandes',
  'Yadav',
  'Naik',
  'Contractor',
  'Sawant',
  'Qureshi',
  'Rane',
  'Joshi',
];
const bzKeeper = s => PEDS.find(p => p.kid === s.id && p.st !== 'down');
const bzWho = s =>
  s.who ||
  (s.who =
    KNAMES[Math.floor(s.h(4) * KNAMES.length)] + ' ' + (keeperF(s) ? 'tai' : ['bhai', 'seth', 'saab', 'uncle'][Math.floor(s.h(5) * 4)]));
const keeperF = s => {
  const p = bzKeeper(s);
  return !!(p && p.o && p.o.k === 'f');
};
/* ---------- steel shutters come down when the hour says so: real corrugated sheets, only near the player ---------- */
function bzShutters() {
  const g = new GB(900);
  g.mat(K.corrugated, 0xc9cfd2, 0.55);
  for (let i = 0; i < 1; i++) g.quad([-0.5, 0.02, 0], [0.5, 0.02, 0], [0.5, 1, 0], [-0.5, 1, 0]);
  g.mat(K.metal, 0x5a5f62, 0.5, 0.5);
  g.box(-0.5, 0, -0.004, 0.5, 0.035, 0.02);
  g.box(-0.505, 0, -0.01, -0.485, 1, 0.015);
  g.box(0.485, 0, -0.01, 0.505, 1, 0.015);
  g.box(-0.06, 0.012, 0.02, 0.06, 0.024, 0.045);
  const m = new THREE.InstancedMesh(g.geo(), MAT.kit, 90);
  m.instanceColor = null;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.receiveShadow = true;
  m.count = 0;
  m.visible = false;
  scene.add(m);
  BZ.shut = m;
}
function bzRollDown(force) {
  /* the walls within sight, checked when you have walked a bit or an hour has turned */
  const h = Math.floor(clockH() * 2),
    px = PL.x,
    pz = PL.z,
    nf = BZ.face.size;
  if (!force && h === BZ.sh && nf === BZ.sn && hyp(px - BZ.sx, pz - BZ.sz) < 14) return;
  BZ.sh = h;
  BZ.sn = nf;
  BZ.sx = px;
  BZ.sz = pz;
  let n = 0;
  const m = BZ.shut,
    seen = new Set(),
    R = 4,
    ci = Math.floor(px / BZ.CS),
    cj = Math.floor(pz / BZ.CS),
    L = [];
  for (let i = ci - R; i <= ci + R; i++)
    for (let j = cj - R; j <= cj + R; j++)
      for (const f of BZ.grid.get((i + 512) * 1024 + j + 512) || []) {
        if (seen.has(f)) continue;
        seen.add(f);
        for (let k = 0; k < f.n; k++) {
          const s = bzShop(f, k);
          if (!s.painted && !bzOpen(s)) L.push([hyp(s.x - px, s.z - pz), s]);
        }
      }
  L.sort((a, b) => a[0] - b[0]);
  for (const [, s] of L) {
    if (n >= 90) break;
    _e1.set(0, s.yaw, 0, 'YXZ');
    const p = bzP(s, 0, 0.035);
    _wm.compose(_v1.set(p[0], CURB - 0.05 + s.top * 0.02, p[1]), _q2.setFromEuler(_e1), _sc.set(s.bw * 0.9, s.top * 0.8, 1));
    m.setMatrixAt(n++, _wm);
  }
  m.count = n;
  m.visible = n > 0;
  m.instanceMatrix.needsUpdate = true;
}
HOOK.load.push(async () => {
  bzShutters();
});
/* ---------- the prompt ---------- */
let bzT = 0;
HOOK.sim.push(dt => {
  if ((bzT -= dt) > 0) return;
  bzT = 0.12;
  BZ.now = PL.on || PL.dead || PL.sea || Math.abs(PL.y - CURB) > 0.6 ? null : bzAt(PL.x, PL.z);
  if ((BZ.slow = (BZ.slow || 0) + 1) % 6 === 0) bzRollDown();
});
/* a shop comes before whatever lies on its step, but after missions, tea and people */
{
  const fa = findAction;
  findAction = function () {
    fa();
    BZ.alt = null;
    /* a person with something to say goes before the shop behind them */ if (!GAME.act && !PANEL.on)
      for (const h of HOOK.act)
        if (h.first) {
          const a = h();
          if (a) {
            GAME.act = a;
            return;
          }
        }
    const s = BZ.now;
    if (!s || PANEL.on || PL.on || PL.dead || PL.sea || GAME.act || GAME.lock > 0 || GAME.war || PL.fightT > 0) return;
    const it = PL.item ? null : nearestItem(1.5),
      open = bzOpen(s);
    if (it && !open) return;
    GAME.act = open
      ? { txt: s.name, fn: () => shopOpen(s), shop: s }
      : {
          txt: s.name + '  ·  closed',
          fn: () => {
            SND.thud(0.3);
            UI.toast(bzShutLine(s));
          },
          shop: s,
        };
    if (it) BZ.alt = { txt: 'Pick up: ' + IT[it.k].n, fn: () => take(it) };
    else if (open && !PL.item && STEPGOODS[s.kk] && !BZ.owe[s.id])
      BZ.alt = { txt: 'Pinch a ' + IT[STEPGOODS[s.kk]].n.toLowerCase(), fn: () => bzPinch(s) };
  };
}
/* helping yourself from the step: he shouts, people look, and the police hear of it */
const STEPGOODS = { 0: 'bottle', 2: 'crate', 8: 'crate', 13: 'coco', 11: 'bottle', 5: 'carton', 6: 'carton', 7: 'carton' },
  HIS = new Set(['crate', 'coco', 'bottle', 'can', 'carton', 'stool']);
function bzPinch(s) {
  const k = STEPGOODS[s.kk];
  if (!k || PL.item || BZ.owe[s.id]) return false;
  take(newItem(k, PL.x + Math.sin(PL.yaw) * 0.3, PL.y, PL.z + Math.cos(PL.yaw) * 0.3));
  return true;
}
function bzCaught(s, k) {
  BZ.owe[s.id] = { k, p: { crate: 180, coco: 40, bottle: 15, can: 220, carton: 30, stool: 90 }[k] || 40, t: GAME.t };
  addHeat(0.32);
  const p = bzKeeper(s);
  if (p) {
    SND.shout(p);
    p.st = 'talk';
  }
  UI.say(
    bzWho(s),
    ['Arre! That is not a free sample!', 'Oi, taxi-wala! Paisa kaun dega?', 'Chor! Black cap, big shoulders, no shame!'][
      Math.floor(rng() * 3)
    ],
    2.8,
  );
  scare(PL.x, PL.z, 5);
}
{
  const tk = take;
  take = function (t) {
    const n = ITEMS.list.length,
      k = t.k,
      own = t.by === 0 || t.mine;
    tk(t);
    if (ITEMS.list.length === n || own || t.by || !HIS.has(k)) return;
    const s = bzAt(PL.x, PL.z, 2.6);
    if (s && bzOpen(s)) bzCaught(s, k);
  };
}
HOOK.key.push(c => {
  if (c !== 'KeyG' || !BZ.alt || PL.item || PANEL.on) return false;
  BZ.alt.fn();
  BZ.alt = null;
  return true;
});
