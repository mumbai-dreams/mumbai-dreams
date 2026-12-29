/* ============================================================
   18p  WALKING IN. Where a real room stands open, the wall of the building lets people through its doorway and the room's own walls, counter
        and shelves take over. Indoors the camera comes closer, the rain stays outside, and the shopkeeper stands behind his counter
   ============================================================ */
/* m: who is asking. 1 = somebody who may come in, -1 = the crowd planning its way along the pavement, 0 = anybody else (whoever is inside already is inside, the rest stays out) */
const WALK = { now: null, k: 0, holes: new Map(), cam: false, met: new Map(), m: 0, cut: new Uint8Array(1 << 18) };
/* one mistake in a shop must not stop the city: say it once in the console and carry on */
const roomOops = (k, e) => {
  ROOM.stat.err = (ROOM.stat.err || 0) + 1;
  if (!WALK['e_' + k]) {
    WALK['e_' + k] = 1;
    console.warn('rooms, ' + k, e.message, (e.stack || '').split('\n')[1]);
  }
};
/* a room one can pass into at this moment */
const roomOpen = r => r.ready && r.o > 0.55 && !(r.fr.sh > 0.35);
/* ---------- collision: which of the city's boxes this room cuts into, and which of them stands for it ---------- */
function roomHoles(r) {
  const S = SOLID,
    [cx, cz] = roomToWorld(r, 0, -r.d / 2),
    hw = r.w / 2 + 0.06,
    t = ROOM.wall;
  r.hw = hw;
  r.hs = [];
  r.mainS = -1;
  let big = 0;
  for (const i of [...solidsNear(cx, cz, Math.max(hw, r.d / 2) + 0.3)]) {
    if (S.r[i] || S.h[i] < 2) continue;
    if (!obbObb(cx, cz, r.c, r.s, hw - 0.05, r.d / 2 - 0.05, S.x[i], S.z[i], S.c[i], S.s[i], S.hw[i], S.hd[i])) continue;
    r.hs.push(i);
    const a = S.hw[i] * S.hd[i],
      dx = cx - S.x[i],
      dz = cz - S.z[i],
      inside = Math.abs(dx * S.c[i] - dz * S.s[i]) <= S.hw[i] && Math.abs(dx * S.s[i] + dz * S.c[i]) <= S.hd[i];
    if (inside && a > big) {
      big = a;
      r.mainS = i;
    }
  }
  if (r.mainS < 0 && r.hs.length) r.mainS = r.hs[0];
  for (const i of r.hs) {
    let L = WALK.holes.get(i);
    if (!L) {
      WALK.holes.set(i, (L = []));
      WALK.cut[i] = 1;
    }
    L.push(r);
  }
  r.bx = [[-hw, -t, -r.ox, 0, 9], [r.ox, -t, hw, 0, 9], ...r.solids];
  roomNav(r);
}
function roomFill(r) {
  for (const i of r.hs || []) {
    const L = WALK.holes.get(i);
    if (!L) continue;
    const k = L.indexOf(r);
    if (k >= 0) L.splice(k, 1);
    if (!L.length) {
      WALK.holes.delete(i);
      WALK.cut[i] = 0;
    }
  }
  r.hs = null;
}
/* the floor in squares of ten centimetres: where a person fits, reached from the street. Every other square knows the nearest good one, so nobody can be wedged in or end up behind the counter */
function roomNav(r) {
  const C = 0.1,
    W = r.w / 2,
    V = 0.4,
    nx = Math.ceil(r.w / C),
    nz = Math.ceil((r.d + V) / C),
    n = nx * nz,
    ok = new Uint8Array(n),
    near = new Int32Array(n).fill(-1),
    q = new Int32Array(n),
    P = 0.23,
    tall = r.bx;
  let a = 0,
    b = 0;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const u = -W + (i + 0.5) * C,
        v = V - (j + 0.5) * C;
      if (v < 0 && (Math.abs(u) > W - P || v < -r.d + P)) continue;
      let f = 1;
      for (const s of tall) {
        const x = u < s[0] ? s[0] - u : u > s[2] ? u - s[2] : 0,
          z = v < s[1] ? s[1] - v : v > s[3] ? v - s[3] : 0;
        if (x * x + z * z < P * P) {
          f = 0;
          break;
        }
      }
      ok[j * nx + i] = f;
    }
  const D = r.door || (r.door = roomDoor(r.id) || [-r.ox, r.ox]);
  /* only where the pavement can be reached */ for (let j = 0; j * C < V + 0.02; j++)
    for (let i = 0; i < nx; i++) {
      const u = -W + (i + 0.5) * C;
      if (u < D[0] || u > D[1]) ok[j * nx + i] = 0;
    }
  for (let i = 0; i < nx; i++)
    if (ok[i]) {
      near[i] = i;
      q[b++] = i;
    }
  while (a < b) {
    const k = q[a++],
      i = k % nx;
    for (const m of [i ? k - 1 : -1, i < nx - 1 ? k + 1 : -1, k - nx, k + nx])
      if (m >= 0 && m < n && ok[m] && near[m] < 0) {
        near[m] = m;
        q[b++] = m;
      }
  }
  r.floor = b * C * C;
  for (let k = 0; k < n; k++) ok[k] = near[k] === k ? 1 : 0;
  while ((a < n && a < b) || (b < n && a < b)) {
    const k = q[a++],
      i = k % nx;
    for (const m of [i ? k - 1 : -1, i < nx - 1 ? k + 1 : -1, k - nx, k + nx])
      if (m >= 0 && m < n && near[m] < 0) {
        near[m] = near[k];
        q[b++] = m;
      }
  }
  /* the rest, outwards from the good squares */ a = 0;
  b = 0;
  for (let k = 0; k < n; k++) if (near[k] >= 0) q[b++] = k;
  while (a < b) {
    const k = q[a++],
      i = k % nx;
    for (const m of [i ? k - 1 : -1, i < nx - 1 ? k + 1 : -1, k - nx, k + nx])
      if (m >= 0 && m < n && near[m] < 0) {
        near[m] = near[k];
        q[b++] = m;
      }
  }
  r.nav = { C, W, V, nx, nz, ok, near };
}
/* where the house next door leaves only half a doorway, the stools and crates behind it do not count: one squeezes past them */
{
  const rn = roomNav;
  roomNav = function (r) {
    rn(r);
    const l = (RX[r.k] || RX.general).lay;
    if (r.floor > 0.9 || l === layStall || l === layHeap) return;
    const L = r.bx.filter(b => b[4] > 0.95 || b[3] < -1.3);
    if (L.length < r.bx.length) {
      r.bx = L;
      r.solids = r.solids.filter(b => L.includes(b));
      rn(r);
    }
  };
}
/* the shortest way over the free squares, corners cut where nothing stands between */
const RPATH = { par: new Int32Array(0), q: null };
function roomPath(r, u0, v0, u1, v1) {
  const { C, W, V, nx, nz, ok, near } = r.nav,
    n = nx * nz,
    cell = (u, v) => clamp(Math.floor((V - v) / C), 0, nz - 1) * nx + clamp(Math.floor((u + W) / C), 0, nx - 1),
    at = (u, v) => {
      const k = cell(u, v);
      return ok[k] ? k : near[k];
    },
    a = at(u0, v0),
    b = at(u1, v1);
  if (a < 0 || b < 0) return null;
  if (RPATH.par.length < n) {
    RPATH.par = new Int32Array(n);
    RPATH.q = new Int32Array(n);
  }
  const { par, q } = RPATH;
  par.fill(-1, 0, n);
  let h = 0,
    t = 0;
  par[b] = b;
  q[t++] = b;
  while (h < t && par[a] < 0) {
    const k = q[h++],
      i = k % nx,
      L = i > 0 && ok[k - 1],
      R = i < nx - 1 && ok[k + 1],
      U = k >= nx && ok[k - nx],
      D = k < n - nx && ok[k + nx],
      go = m => {
        if (ok[m] && par[m] < 0) {
          par[m] = k;
          q[t++] = m;
        }
      };
    if (U) go(k - nx);
    if (D) go(k + nx);
    if (L) go(k - 1);
    if (R) go(k + 1);
    if (U && L) go(k - nx - 1);
    if (U && R) go(k - nx + 1);
    if (D && L) go(k + nx - 1);
    if (D && R) go(k + nx + 1);
  }
  if (par[a] < 0) return null;
  const P = [];
  for (let k = a; ; k = par[k]) {
    P.push([-W + ((k % nx) + 0.5) * C, V - (Math.floor(k / nx) + 0.5) * C]);
    if (k === b) break;
  }
  const see = (p, s) => {
    const m = Math.ceil(hyp(s[0] - p[0], s[1] - p[1]) / 0.05);
    for (let i = 1; i < m; i++) if (!ok[cell(lerp(p[0], s[0], i / m), lerp(p[1], s[1], i / m))]) return false;
    return true;
  };
  const O = [];
  let i = 0;
  while (i < P.length - 1) {
    let j = i + 1;
    while (j + 1 < P.length && see(P[i], P[j + 1])) j++;
    O.push(P[j]);
    i = j;
  }
  return O.length ? O : [P[0]];
}
/* push a circle out of everything in the room. The camera only minds walls and what stands higher than a head */
function roomPush(q, u0, v0, r) {
  const cam = WALK.cam,
    W = q.w / 2,
    sm = !cam && r < 0.2;
  /* a hand, an elbow, something thrown: only the walls count */ let u = u0,
    v = v0;
  if (cam) r = Math.min(r, 0.17);
  else if (!sm) r = Math.min(r, 0.215);
  /* indoors one goes sideways where it is narrow; a little less than the map of free squares (roomNav, 23 cm), so that a way found there can be walked */ for (
    let k = 0;
    k < 4;
    k++
  ) {
    const a = u,
      b = v;
    for (let i = 0, n = sm ? 2 : q.bx.length; i < n; i++) {
      const s = q.bx[i];
      if (cam && s[4] < 1.85) continue;
      const x = clamp(u, s[0], s[2]),
        z = clamp(v, s[1], s[3]),
        nx = u - x,
        nz = v - z,
        d2 = nx * nx + nz * nz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-9) {
        const d = Math.sqrt(d2),
          p = (r - d) / d;
        u += nx * p;
        v += nz * p;
      } else {
        const l = u - s[0] + r,
          R = s[2] - u + r,
          f = v - s[1] + r,
          g = s[3] - v + r,
          m = Math.min(l, R, f, g);
        if (m === l) u -= l;
        else if (m === R) u += R;
        else if (m === f) v -= f;
        else v += g;
      }
    }
    if (v < 0) {
      u = clamp(u, -W + r, W - r);
      if (v < -q.d + r) v = -q.d + r;
    }
    if (Math.abs(u - a) + Math.abs(v - b) < 1e-4) break;
  }
  const N = q.nav;
  if (N && !cam && !sm && v < N.V) {
    const i = Math.floor((u + N.W) / N.C),
      j = Math.floor((N.V - v) / N.C);
    if (i >= 0 && j >= 0 && i < N.nx && j < N.nz) {
      const k = j * N.nx + i;
      if (!N.ok[k]) {
        const m = N.near[k];
        if (m >= 0) {
          /* held near the good floor, not thrown on to it: one slides along its edge */ const x = -N.W + ((m % N.nx) + 0.5) * N.C,
            z = N.V - (Math.floor(m / N.nx) + 0.5) * N.C,
            e = Math.hypot(u - x, v - z);
          if (e > 0.13) {
            u = x + ((u - x) / e) * 0.13;
            v = z + ((v - z) / e) * 0.13;
          }
        }
      }
    }
  }
  const du = u - u0,
    dv = v - v0,
    d = Math.sqrt(du * du + dv * dv);
  if (d < 1e-4) return false;
  _hit.x = (du * q.c + dv * q.s) / d;
  _hit.z = (-du * q.s + dv * q.c) / d;
  _hit.d = d;
  return true;
}
{
  const cs = circleSolid;
  circleSolid = function (x, z, r, i) {
    if (WALK.cut[i] === 1 && WALK.m >= 0 && r < 0.56)
      for (const q of WALK.holes.get(i)) {
        const a = x - q.x,
          b = z - q.z,
          v = a * q.s + b * q.c;
        if (v >= r || v < -q.d - 0.4 || (v > -0.02 && !WALK.m && q !== WALK.now)) continue;
        const u = a * q.c - b * q.s;
        if (Math.abs(u) >= q.hw || !roomOpen(q)) continue;
        return q.mainS === i ? roomPush(q, u, v, r) : false;
      }
    return cs(x, z, r, i);
  };
}
/* the crowd's own sums (free strips of pavement, a wall to lean on, a place before a counter) go by the closed wall; the player and the shop's own people may pass */
{
  const as = (m, f) =>
    function (...a) {
      if (!WALK.holes.size) return f.apply(this, a);
      const o = WALK.m;
      WALK.m = m;
      try {
        return f.apply(this, a);
      } finally {
        WALK.m = o;
      }
    };
  if (typeof solidAt === 'function') solidAt = as(-1, solidAt);
  if (typeof blockedAt === 'function') blockedAt = as(-1, blockedAt);
  if (typeof wallAt === 'function') wallAt = as(-1, wallAt);
  /* nobody keeps a shop that is shut */ const pk = populateKeepers,
    sp = function* () {
      const F = new Map();
      for (const f of FRONTS.L) F.set(f.kid, f);
      for (const a of Map.prototype.values.call(KEEP))
        yield a.filter(e => {
          const f = F.get(e[3]);
          return !f || (bayOpen(f.clock) && !f.lock);
        });
    };
  populateKeepers = as(-1, function (...a) {
    KEEP.values = sp;
    try {
      pk(...a);
    } finally {
      delete KEEP.values;
    }
  });
  /* two people in a doorway: customers may be pushed through it, a shopkeeper stays on his side of the counter */ if (
    typeof wallPush === 'function'
  ) {
    const wp = wallPush;
    wallPush = function (i) {
      const p = BP.p[i];
      if (!p || !WALK.holes.size || (!p.shopper && !p.rk)) return wp(i);
      if (p.rk && p.kid !== undefined) return false;
      const o = WALK.m;
      WALK.m = 1;
      try {
        return wp(i);
      } finally {
        WALK.m = o;
      }
    };
  }
  const po = pushOut;
  pushOut = function (p, r) {
    if ((p !== PL && !p.shopper) || !WALK.holes.size) return po(p, r);
    const o = WALK.m;
    WALK.m = 1;
    try {
      return po(p, r);
    } finally {
      WALK.m = o;
    }
  };
}
/* ---------- which room the player is in ---------- */
function roomWhere() {
  let n = null;
  if (!PL.on && !PL.dead && !PL.sea)
    for (const r of ROOM.L.values()) {
      r.in = 0;
      if (!r.ready || n) continue;
      const [u, v] = worldToRoom(r, PL.x, PL.z);
      if (Math.abs(u) < r.w / 2 + 0.05 && v < -0.02 && v > -r.d - 0.3 && Math.abs(PL.y - r.y) < 1.3) {
        n = r;
        r.in = 1;
      }
    }
  else for (const r of ROOM.L.values()) r.in = 0;
  for (const f of FRONTS.L) if (f.hold && !(n && n.fr === f)) f.hold = 0;
  if (n) n.fr.hold = 1;
  for (const r of ROOM.L.values()) if ((r.folk && r.folk.length) || r.busy) r.fr.hold = 1;
  const o = WALK.now;
  WALK.now = n;
  if (n !== o) {
    if (n) roomEnter(n);
    else if (o) SND.step(0.4);
  }
}
/* a small brass bell, and a word of welcome that suits the hour */
const GREET = {
  m: ['Good morning! First customer brings the luck.', 'Suprabhat! Come, come.', 'Aaiye, morning stock just came.'],
  d: ['Aaiye, aaiye! Come inside, it is cooler.', 'Yes boss, tell me.', 'Namaskar! Look around, take your time.'],
  e: ['Good evening! Come in, bhau.', 'Aaiye! Evening rush is over, now I can talk.', 'Namaskar, namaskar. What today?'],
  n: ['Quick, quick, I close soon.', 'Late night! Something urgent?', 'Come. Lights are on only for you.'],
};
function roomEnter(r) {
  SND.step(0.5);
  if (SND.doorbell) SND.doorbell();
  const k = roomKeeper(r);
  if (!k) return;
  const t = GAME.t || 0,
    was = WALK.met.get(r.id);
  WALK.met.set(r.id, t);
  if (was !== undefined && t - was < 40) return;
  const h = clockH(),
    L = GREET[h < 5 ? 'n' : h < 11.5 ? 'm' : h < 17 ? 'd' : h < 21.5 ? 'e' : 'n'],
    s = roomShop(r);
  if (!s || (GAME.active && GAME.lock > 0)) return;
  UI.say(bzWho(s), was !== undefined ? AGAIN[Math.floor(rng() * AGAIN.length)] : L[Math.floor(rng() * L.length)], 2.6);
}
SND.doorbell = () => {
  if (SND.clank) {
    SND.clank(0.16);
    setTimeout(() => SND.clank(0.1), 130);
  }
};
/* ---------- the shop's own record (18c) and its keeper ---------- */
function roomShop(r) {
  if (r.rec !== undefined) return r.rec;
  for (const f of BZ.face.values()) if (f.s0 !== undefined && r.id >= f.s0 && r.id < f.s0 + f.n) return (r.rec = bzShop(f, r.id - f.s0));
  return (r.rec = null);
}
const roomKeeper = r => {
  const s = roomShop(r);
  return s ? bzKeeper(s) : null;
};
/* the spot where a keeper stands belongs to KEEP (10): ours moves it behind the counter, and gives a shop without one a person */
function roomStaff(r) {
  const s = roomShop(r);
  if (!s || !r.keep.length) return;
  const put = (e, q) => {
    const [x, z] = roomToWorld(r, q[0], q[1]);
    e[0] = x;
    e[1] = z;
    e[2] = wrapA(q[2] + r.yaw);
  };
  r.kids = [];
  let own = false;
  for (const L of KEEP.values())
    for (const e of L)
      for (let j = 0; j < r.bays.length; j++)
        if (e[3] === s.id + j) {
          const q = r.keep[Math.min(j, r.keep.length - 1)];
          if (j && r.keep.length < 2) continue;
          r.kids.push([e, e.slice()]);
          put(e, q);
          if (!j) own = true;
        }
  const N = [];
  if (!own) {
    const e = [0, 0, 0, s.id];
    put(e, r.keep[0]);
    N.push(e);
    r.kids.push([e, null]);
  }
  /* a second pair of hands, where the trade needs one */ if (r.help && r.keep.length > 1 && r.bays.length < 2) {
    const e = [0, 0, 0, s.id + 8e8];
    put(e, r.keep[1]);
    N.push(e);
    r.kids.push([e, null]);
  }
  if (N.length) KEEP.set('room' + r.id, N);
  /* somebody is in the shop when it opens before you, also when the street has all the shopkeepers it wants */ for (const [e] of r.kids) {
    let h = null;
    for (const p of PEDS) if (p.kid === e[3] && !p.gone) h = p;
    if (!h) h = keeperAt(e);
    if (h.mode === 'keep') {
      h.x = e[0];
      h.z = e[1];
      h.ky = h.yaw = e[2];
    }
  }
}
function keeperAt(s) {
  const R = RNG(s[3]),
    p = newPerson(R, 'keeper', s[0], CURB, s[1], s[2]);
  p.mode = 'keep';
  p.st = 'idle';
  p.dir = 1;
  p.ins = 1.3;
  p.wsp = 1.15;
  p.ky = s[2];
  p.kid = s[3];
  p.hot = KEEPER;
  p.hp = 30;
  p.tm = R.r(2, 9);
  p.onWalk = true;
  if (typeof addPed === 'function') addPed(p);
  else PEDS.push(p);
  return p;
}
function roomUnstaff(r) {
  for (const [e, o] of r.kids || []) {
    if (o) {
      e[0] = o[0];
      e[1] = o[1];
      e[2] = o[2];
    }
    for (const p of PEDS)
      if (p.kid === e[3]) {
        if (o && bayOpen(r.fr.clock) && !r.fr.lock) {
          p.x = o[0];
          p.z = o[1];
          p.ky = p.yaw = o[2];
        } else p.gone = true; /* nobody waits before a shop that is shut */
      }
  }
  KEEP.delete('room' + r.id);
  r.kids = null;
}
ROOMHOOK.ready.push(r => {
  roomHoles(r);
  roomStaff(r);
});
ROOMHOOK.off.push(r => {
  roomFill(r);
  roomUnstaff(r);
  if (WALK.now === r) WALK.now = null;
});
/* ---------- E at the counter ---------- */
const byDesk = (r, u, v, lim = 0.9) => {
    const c = r.ctr;
    if (c) {
      const s = Math.abs(Math.sin(c.yaw)) > 0.7,
        a = s ? c.d : c.w,
        b = s ? c.w : c.d,
        dx = Math.max(0, Math.abs(u - c.x) - a / 2),
        dz = Math.max(0, Math.abs(v - c.z) - b / 2);
      if (dx * dx + dz * dz < lim) return true;
    }
    return r.keep.some(q => hyp(u - q[0], v - q[1]) < 1.6) || r.que.some(q => hyp(u - q[0], v - q[1]) < 0.7);
  },
  atCounter = r => byDesk(r, ...worldToRoom(r, PL.x, PL.z));
{
  const at = bzAt;
  bzAt = function (x, z, r) {
    const q = WALK.now;
    if (q && x === PL.x && z === PL.z) return atCounter(q) ? roomShop(q) : null;
    return at(x, z, r);
  };
}
/* ---------- indoors: a closer camera under the ceiling ---------- */
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    const r = WALK.now,
      k = (WALK.k = damp(WALK.k, r && !PL.on ? 1 : 0, 6, dt));
    if (k < 0.01 || !r) {
      const o = WALK.m;
      WALK.m = -1;
      const z = CAM.zoom;
      CAM.zoom = z * lerp(1, 0.6, k);
      try {
        uc(dt);
      } finally {
        WALK.m = o;
        CAM.zoom = z;
      }
      return;
    }
    const z = CAM.zoom;
    CAM.zoom = z * lerp(1, 0.6, k);
    WALK.cam = true;
    WALK.m = 1;
    try {
      uc(dt);
    } finally {
      WALK.cam = false;
      WALK.m = 0;
      CAM.zoom = z;
    }
    if (!r || (typeof PANEL !== 'undefined' && PANEL.on)) return;
    const [u, v] = worldToRoom(r, camera.position.x, camera.position.z);
    if (v < 0 && Math.abs(u) < r.hw) camera.position.y = clamp(camera.position.y, r.y + 0.3, r.y + (v > -ROOM.wall ? r.yt : r.h) - 0.16);
    camera.fov = CAM.fov + 9 * k;
    camera.updateProjectionMatrix();
  };
}
/* ---------- rain falls on the street, not on the biscuits: streaks inside an open room are dropped ---------- */
const DRY = { a: Array.from({ length: 8 }, () => new THREE.Vector4()), b: Array.from({ length: 8 }, () => new THREE.Vector4()) };
{
  const br = buildRain;
  buildRain = function () {
    br();
    const m = FX.rain && FX.rain.material,
      a = 'vec3 d=normalize(vel)';
    if (!m || !m.vertexShader || !m.vertexShader.includes(a)) {
      console.warn('18p: rain has changed, it will fall indoors');
      return;
    }
    m.uniforms.uDryA = { value: DRY.a };
    m.uniforms.uDryB = { value: DRY.b };
    m.vertexShader = m.vertexShader
      .replace('void main(){', 'uniform vec4 uDryA[8],uDryB[8]; void main(){')
      .replace(
        a,
        'for(int i=0;i<8;i++){ vec4 b=uDryB[i]; if(b.w<.5) continue; vec4 a=uDryA[i]; vec2 q=p.xz-a.xy; float u=q.x*a.z-q.y*a.w,v=q.x*a.w+q.y*a.z; if(abs(u)<b.x&&v<.12&&v>-b.y&&p.y<b.z) p.y=-90.; } ' +
          a,
      );
  };
}
/* newer sound (17c) knows rooms: how closed they are, their fan, their echo. Until then only the rain is held back */ if (SND.rain) {
  const f = SND.rain;
  SND.rain = v => f(v * (SND.room ? 1 : lerp(1, 0.32, WALK.k)));
}
let sealed = 0;
HOOK.sim.push(() => {
  const k = (Math.round(WALK.k * 20) / 20) * (WALK.now ? 0.62 : 0.5);
  if (SND.room && Math.abs(k - sealed) > 0.02) {
    sealed = k < 0.03 ? 0 : k;
    SND.room(sealed, WALK.now && WALK.now.k === 'bank' ? 'cold' : 'room');
  }
});
let dryT = 0;
HOOK.sim.push(dt => {
  roomWhere();
  if ((dryT -= dt) > 0) return;
  dryT = 0.25;
  const L = [...ROOM.L.values()]
    .filter(r => r.ready && r.o > 0.3)
    .sort((a, b) => hyp(a.x - PL.x, a.z - PL.z) - hyp(b.x - PL.x, b.z - PL.z));
  for (let i = 0; i < 8; i++) {
    const r = L[i];
    if (r) {
      DRY.a[i].set(r.x, r.z, r.c, r.s);
      DRY.b[i].set(r.w / 2 + 0.06, r.d + 0.5, r.y + r.h, 1);
    } else DRY.b[i].w = 0;
  }
});
/* ---------- buying at the counter: he steps up to it from where he is, and the camera stays inside with him ---------- */
{
  const cc = clearCam;
  clearCam = function (...a) {
    if (!WALK.now) return cc(...a);
    WALK.cam = true;
    WALK.m = 1;
    try {
      return cc(...a);
    } finally {
      WALK.cam = false;
      WALK.m = 0;
    }
  };
  const so = shopOpen;
  shopOpen = function (s) {
    const r = WALK.now;
    if (!r || roomShop(r) !== s) return so(s);
    const old = s.side;
    s.side = undefined;
    so(s);
    if (!PANEL.on || !PANEL.o) {
      s.side = old;
      return;
    }
    const o = PANEL.o,
      P = LIFE.pose,
      cl = o.close;
    o.close = () => {
      s.side = old;
      if (cl) cl();
    };
    if (P && P.to && r.que.length) {
      let b = null,
        bd = 1e9;
      const [u, v] = worldToRoom(r, PL.x, PL.z);
      for (const q of r.que) {
        const d = hyp(q[0] - u, q[1] - v);
        if (d < bd) {
          bd = d;
          b = q;
        }
      }
      const [x, z] = roomToWorld(r, b[0], b[1]);
      P.to = [x, PL.y, z, o.turn ? r.yaw + 0.15 : wrapA(b[2] + r.yaw)];
    }
  };
}
