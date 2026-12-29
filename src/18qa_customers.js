/* ============================================================
   18qa  CUSTOMERS. People off the pavement come in, look along the shelves, take something down, stand at the counter till it is their turn,
         pay, get their bag and go out again; in a tea shop they sit down with a glass. Nobody shares a place, nobody stands in the way for long
   ============================================================ */
const CUST = { max: [4, 8, 14, 22], n: 0, t: 0, ad: 0, take: 0 };
/* how many a shop of four paces draws at its best hour, and who comes: w more women, m more men, a anybody */
const DRAW = {
  kirana: '2.6a',
  general: '2.2a',
  tea: '3.4m',
  vada: '3m',
  veg: '3a',
  irani: '3a',
  coffee: '2.6a',
  malvani: '2.6a',
  juice: '2.4a',
  sweets: '2.4a',
  bakery: '2a',
  dairy: '1.6a',
  paan: '2m',
  medical: '2.2a',
  garments: '2.6w',
  saree: '2.6w',
  cloth: '2w',
  bangles: '2.4w',
  jewel: '1.8w',
  shoes: '2a',
  bags: '1.6a',
  mobile: '2.2m',
  electric: '1.4m',
  hardware: '1.6m',
  auto: '1.4m',
  books: '1.8a',
  stationery: '1.8a',
  gift: '1.6w',
  toys: '1.6a',
  utensils: '1.8w',
  fruit: '2.4a',
  flowers: '1.8w',
  salon: '2m',
  masala: '1.8w',
  dryfruit: '1.4a',
  gym: '1.6m',
};
const WHOBUYS = {
  a: 'man uncle saree suit student studentF kurta modern hijab burqa aaji ajoba office officeF',
  w: 'saree suit saree modern hijab burqa studentF aaji officeF saree suit uncle man',
  m: 'man uncle man student kurta labour office ajoba man uncle sardar rider',
};
const NOENTRY = new Set([
  'porter',
  'coolie',
  'hathgadi',
  'sweeper',
  'traffic',
  'chaiwala',
  'dabbawala',
  'veg',
  'koli',
  'flowers',
  'sadhu',
  'jogger',
  'balloon',
  'police',
  'guard',
  'goon',
  'cook',
  'shine',
  'news',
  'vegseller',
]);
/* ---------- one thing off the shelf: its triangles leave the shelf, its points go where the hand goes. No extra drawing ---------- */
const itemSend = (s, q, pos) => {
  if (pos) {
    s.at[0][0].addUpdateRange(q.v0 * 3, (q.v1 - q.v0) * 3);
    s.at[0][0].needsUpdate = true;
  } else {
    s.ix.addUpdateRange(q.i0, q.i1 - q.i0);
    s.ix.needsUpdate = true;
  }
};
function itemTake(r, q) {
  if (q.gone || !r.slot) return false;
  const b = r.slot.b;
  if (!q.pb) {
    q.ib = b.i.slice(q.i0, q.i1);
    q.pb = b.p.slice(q.v0 * 3, q.v1 * 3);
  }
  q.gone = 1;
  return true;
}
function itemAt(r, q, u, y, v, yaw, tilt = 0, f = 0) {
  if (!r.slot || !q.pb) return;
  const P = r.slot.b.p,
    B = q.pb,
    a = yaw - (q.y0 || 0),
    c = Math.cos(a),
    s = Math.sin(a),
    n = (q.v1 - q.v0) * 3,
    o = q.v0 * 3,
    cy = q.hang ? 0.4 : 0,
    cf = Math.cos(f),
    sf = Math.sin(f),
    ct = Math.cos(tilt),
    st = Math.sin(tilt);
  for (let i = 0; i < n; i += 3) {
    const x = B[i] - q.x,
      z = B[i + 2] - q.z;
    let X = x * c + z * s,
      Y = B[i + 1] - q.y - cy,
      Z = z * c - x * s;
    if (tilt) {
      /* leaning towards or away from whoever holds it */ const l = X * cf - Z * sf,
        h = X * sf + Z * cf,
        k = Y * st + h * ct;
      Y = Y * ct - h * st;
      X = l * cf + k * sf;
      Z = k * cf - l * sf;
    }
    P[o + i] = u + X;
    P[o + i + 1] = y + Y;
    P[o + i + 2] = v + Z;
  }
  itemSend(r.slot, q, 1);
}
function itemHide(r, q) {
  if (!r.slot) return;
  q.gone = 1;
  const b = r.slot.b;
  if (!q.ib) {
    q.ib = b.i.slice(q.i0, q.i1);
    q.pb = b.p.slice(q.v0 * 3, q.v1 * 3);
  }
  b.i.fill(q.v0, q.i0, q.i1);
  q.hid = 1;
  itemSend(r.slot, q);
}
function itemBack(r, q) {
  if (!r.slot || !q.pb) return;
  const b = r.slot.b;
  b.p.set(q.pb, q.v0 * 3);
  itemSend(r.slot, q, 1);
  if (q.hid) {
    b.i.set(q.ib, q.i0);
    q.hid = 0;
    itemSend(r.slot, q);
  }
  q.gone = 0;
  q.who = null;
}
/* what has been sold or taken today stays gone until the shelves are filled the next morning, however often the shop is built again */
const SOLD = new Map(),
  dayNo = () => (typeof SHOPMEM !== 'undefined' ? SHOPMEM.day : 0);
function soldAdd(r, q) {
  let s = SOLD.get(r.id);
  if (!s || s.d !== dayNo() || s.lv !== Q.level) SOLD.set(r.id, (s = { d: dayNo(), lv: Q.level, s: new Set() }));
  s.s.add(r.items.indexOf(q));
}
ROOMHOOK.ready.push(r => {
  const s = SOLD.get(r.id);
  if (s && (s.d !== dayNo() || s.lv !== Q.level)) SOLD.delete(r.id);
  else if (s) for (const i of s.s) if (r.items[i]) itemHide(r, r.items[i]);
});
/* ---------- places: one person each ---------- */
function roomSpots(r) {
  const N = r.nav,
    /* before a stall one stands on the step */ v1 =
      (RX[r.k] || RX.general).lay === layStall || (RX[r.k] || RX.general).lay === layHeap ? 0.38 : -0.15,
    fit = q => {
      const i = clamp(Math.floor((q[0] + N.W) / N.C), 0, N.nx - 1),
        j = clamp(Math.floor((N.V - q[1]) / N.C), 0, N.nz - 1),
        k = j * N.nx + i,
        m = N.ok[k] ? k : N.near[k];
      if (m < 0) return null;
      const u = -N.W + ((m % N.nx) + 0.5) * N.C,
        v = N.V - (Math.floor(m / N.nx) + 0.5) * N.C;
      return hyp(u - q[0], v - q[1]) < 0.8 && v < v1 ? { u, v, yaw: q[2], p: null } : null;
    };
  r.pl = { brow: r.brow.map(fit).filter(Boolean), que: r.que.map(fit).filter(Boolean), seat: [] };
  /* a small or awkward room: the free square at the counter that is nearest to where one should stand */ if (!r.pl.que.length) {
    const q0 = r.que[0] || (r.ctr ? [r.ctr.x, r.ctr.z + 0.8, PI] : [0, -0.5, PI]);
    let b = 1e9,
      s = null;
    for (let k = 0; k < N.nx * N.nz; k++) {
      if (!N.ok[k]) continue;
      const u = -N.W + ((k % N.nx) + 0.5) * N.C,
        v = N.V - (Math.floor(k / N.nx) + 0.5) * N.C,
        d = hyp(u - q0[0], v - q0[1]) + (v > v1 ? 0.6 + v : 0);
      const e = byDesk(r, u, v, 0.4) ? d : d + 2;
      if (v < 0.32 && e < b && byDesk(r, u, v)) {
        b = e;
        s = { u, v, yaw: q0[2], p: null };
      }
    }
    if (s) r.pl.que.push(s);
  }
  const lay = (RX[r.k] || RX.general).lay,
    eat = (r.pl.eat = lay === layEat);
  /* a table to eat at, a chair to wait on, the barber's chair */ if (eat || lay === layDesk || lay === laySalon)
    for (const s of r.seats) {
      const f = fit([s[0], s[2], s[3]]);
      if (f) r.pl.seat.push({ u: f.u, v: f.v, yaw: s[3], su: s[0], sv: s[2], sy: s[1], p: null });
    }
  r.folk = [];
  const d = DRAW[r.k] || '1.4a';
  r.pull = parseFloat(d) * (0.7 + hash(r.sd + 21) * 0.6) * (r.bays.length > 1 ? 1.4 : 1);
  r.who = WHOBUYS[d.slice(-1)] || WHOBUYS.a;
  /* one place at the counter is always the player's */ r.cap = Math.min(
    r.pl.seat.length
      ? Math.max(1, r.pl.seat.length - 1)
      : r.pl.brow.length + r.pl.que.length > 1
        ? Math.max(1, r.pl.brow.length + r.pl.que.length - 2)
        : 0,
    v1 > 0 ? 2 : Math.max(r.floor > 1.8 ? 1 : 0, Math.floor(r.floor / 2.1)),
    6,
  );
}
const spotFor = (r, k, p) => {
  const A = r.pl.all || (r.pl.all = [...r.pl.brow, ...r.pl.que, ...r.pl.seat]),
    L = r.pl[k].filter(
      s =>
        !s.p &&
        !A.some(o => o.p && o.p !== p && hyp(o.u - s.u, o.v - s.v) < 0.56) &&
        !(WALK.now === r && k !== 'que' && hyp(...roomToWorld(r, s.u, s.v).map((c, i) => c - (i ? PL.z : PL.x))) < 0.8),
    );
  if (!L.length || (k === 'que' && r.pl.que.length > 1 && r.pl.que.filter(s => s.p).length >= r.pl.que.length - 1)) return null;
  const s = k === 'que' ? L[0] : L[Math.floor(rng() * L.length)];
  s.p = p;
  return s;
};
const spotLeave = p => {
  const C = p.buy;
  if (C && C.s) {
    if (C.s.p === p) C.s.p = null;
    C.s = null;
  }
};
/* ---------- somebody becomes a customer, and stops being one ---------- */
function custMake(p, r, k) {
  p.buy = { r, k, t: 0, n: 1 + Math.floor(rng() * 2.4), s: null, path: null, i: 0, item: null, bt: 0, ph: p.o.phone || 0 };
  p.shopper = true;
  p.mode = 'shop';
  p.cr = 0;
  p.sc = r;
  p.lead = p.grp = p.go = p.piece = p.act = p.ho = null;
  p.cross = false;
  if (p.ub !== undefined) p.ub = null;
  if (p.o.umb) p.o.umb = null;
  p.o.phone = 0;
  p.wear = null;
  if (p.o.hold && !['bagR', 'bagL', 'bookL', 'cane', 'strap'].includes(p.o.hold) && typeof bare === 'function') bare(p);
  r.folk.push(p);
  return p;
}
function custFree(p, flee) {
  const C = p.buy,
    r = C.r;
  spotLeave(p);
  if (C.item) {
    if (C.paid) itemHide(r, C.item);
    else itemBack(r, C.item);
    C.item = null;
  }
  const i = r.folk.indexOf(p);
  if (i >= 0) r.folk.splice(i, 1);
  if (r.front === p) r.front = null;
  p.buy = null;
  p.shopper = false;
  p.sc = null;
  p.hand = null;
  p.sh = '';
  p.cr = 1;
  p.o.phone = C.ph;
  p.wear = null;
  if (flee) {
    p.mode = 'flee';
    p.fx = r.s;
    p.fz = r.c;
    p.tm = 5;
    p.st = 'walk';
    return;
  }
  p.mode = 'walk';
  p.st = 'walk';
  p.tk = undefined;
  p.w = null;
  p.fled = 0;
  p.tm = 6 + rng() * 12;
  const b = blockAt(p.x, p.z);
  if (b >= 0) p.b = b;
  p.dir = rng() < 0.5 ? 1 : -1;
  p.y = CURB;
}
/* where one goes in and out: the free part of the opening, a shoulder's width from its edges */ const doorIn = (r, m) => {
  const D = r.door || [-r.ox, r.ox],
    c = (D[0] + D[1]) / 2;
  return [Math.min(D[0] + m, c), Math.max(D[1] - m, c)];
};
const doorMid = r => {
  const D = r.door || [-r.ox, r.ox];
  if (!r.pil) return (D[0] + D[1]) / 2;
  /* a double shop has a pillar in the middle: the side the counter is on, if one gets in there */ const L = [-1, 1]
      .map(k => (k < 0 ? [D[0], Math.min(D[1], -r.pil)] : [Math.max(D[0], r.pil), D[1]]))
      .filter(q => q[1] - q[0] > 0.7),
    q0 = r.que && r.que[0] ? r.que[0][0] : 0;
  L.sort((a, b) => Math.abs((a[0] + a[1]) / 2 - q0) - Math.abs((b[0] + b[1]) / 2 - q0));
  return L.length ? (L[0][0] + L[0][1]) / 2 : (D[0] + D[1]) / 2;
};
/* ---------- walking inside: a way over the free squares, corners cut where one can see ---------- */
function custTo(p, r, u1, v1) {
  const [u, v] = worldToRoom(r, p.x, p.z);
  p.buy.path = roomPath(r, u, Math.min(v, r.nav.V - 0.02), u1, v1) || [[u1, v1]];
  p.buy.i = 0;
}
function custMove(p, r, x, z, sp, dt) {
  const C = p.buy,
    dx = x - p.x,
    dz = z - p.z,
    d = hyp(dx, dz) || 1e-4,
    nx = dx / d,
    nz = dz / d;
  let want = Math.min(sp, d * 2.4 + 0.22),
    stop = false;
  const look = (q, w) => {
    const ex = q.x - p.x,
      ez = q.z - p.z,
      e = hyp(ex, ez);
    if (e < w && e > 0.01 && (ex * nx + ez * nz) / e > 0.55) stop = true;
  };
  if (!(C.pass > 0)) {
    for (const q of r.folk) if (q !== p && Math.abs(q.y - p.y) < 1) look(q, 0.62);
    if (!PL.on) look(PL, 0.72);
  } else C.pass -= dt;
  if (stop) {
    want = 0;
    if ((C.bt += dt) > 1.1 + (p.id % 5) * 0.3) {
      C.bt = 0;
      C.pass = 1.3;
    }
  } else C.bt = Math.max(0, C.bt - dt);
  p.sp = damp(p.sp || 0, want, 7, dt);
  p.st = p.sp > 0.1 ? 'walk' : 'idle';
  if (!stop) p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 8, dt);
  const m = Math.min(d, p.sp * dt);
  p.x += nx * m;
  p.z += nz * m;
  return d - m;
}
const custWay = (p, r, sp, dt) => {
  const C = p.buy;
  for (;;) {
    const q = C.path[C.i];
    if (!q) {
      C.path = null;
      p.sp = 0;
      return true;
    }
    const [x, z] = roomToWorld(r, q[0], q[1]),
      last = C.i === C.path.length - 1,
      d = custMove(p, r, x, z, sp, dt);
    if (d < (last ? 0.05 : 0.16)) {
      C.i++;
      if (last) {
        C.path = null;
        p.sp = 0;
        return true;
      }
    }
    return false;
  }
};
/* where the right hand holds what he has taken down */
const custHold = (p, r, q, h) => {
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw),
    x = -0.13,
    z = 0.31,
    y = 1.13;
  h.R[0] = p.x + x * c + z * s;
  h.R[1] = p.y + y;
  h.R[2] = p.z - x * s + z * c;
  if (r.slot && hyp(camera.position.x - p.x, camera.position.z - p.z) < 11) {
    const [u, v] = worldToRoom(r, p.x + (x + 0.03) * c + (z + 0.07) * s, p.z - (x + 0.03) * s + (z + 0.07) * c);
    if (q.hid) {
      r.slot.b.i.set(q.ib, q.i0);
      q.hid = 0;
      itemSend(r.slot, q);
    }
    itemAt(r, q, u, p.y - r.y + y + Math.min(0.1, q.h * 0.35), v, p.yaw - r.yaw);
  } else if (!q.hid) itemHide(r, q);
};
const custOut = p => {
  const C = p.buy;
  spotLeave(p);
  C.k = 'out';
  C.t = 0;
  if (p.mode === 'sit') {
    p.mode = 'shop';
    p.sh = '';
    p.st = 'idle';
    if (C.gl) {
      p.o.g = p.o.g.filter(g => g !== C.gl);
      p.wear = null;
      C.gl = null;
    }
    p.x = C.sx;
    p.z = C.sz;
  }
  custTo(p, C.r, clamp(worldToRoom(C.r, p.x, p.z)[0], ...doorIn(C.r, 0.45)), 0.32);
};
/* what next: look at something else, go to the counter, or leave with nothing */
function custNext(p) {
  const C = p.buy,
    r = C.r;
  spotLeave(p);
  C.t = 0;
  const go = (k, s) => {
    C.k = k;
    C.s = s;
    custTo(p, r, s.u, s.v);
    return true;
  };
  let s;
  if (r.pl.seat.length) {
    if (!C.ate && (s = spotFor(r, 'seat', p))) return go('seat', s);
    if (C.ate && (s = spotFor(r, 'que', p))) return go('queue', s);
    if (!C.ate && !C.wait) {
      C.wait = 1;
      if ((s = spotFor(r, 'que', p))) return go('queue', s);
    }
    return custOut(p);
  }
  if (C.n-- > 0 && (s = spotFor(r, 'brow', p))) return go('browse', s);
  if ((C.item || rng() < 0.8) && (s = spotFor(r, 'que', p))) return go('queue', s);
  if (C.item && !C.late) {
    C.late = 1;
    C.n = 1;
    if ((s = spotFor(r, 'brow', p))) return go('browse', s);
  }
  custOut(p);
}
/* reach: something on the shelf within an arm's length of where he stands */
const nearGoods = (r, u, v, yaw) => {
  const L = [],
    s = Math.sin(yaw),
    c = Math.cos(yaw);
  for (const q of r.items) {
    if (q.gone || q.own || q.y < 0.55 || q.y > 1.85) continue;
    const x = q.x - u,
      z = q.z - v,
      d = x * x + z * z;
    if (d < 1.15 && d > 0.04 && x * s + z * c > 0.25 && (q.y > 0.9 || d < 0.8)) L.push(q);
  }
  return L.length ? L[Math.floor(rng() * L.length)] : null;
};
function custStep(p, dt) {
  const C = p.buy,
    r = C.r,
    H = p.hand || (p.hand = { L: [0, 0, 0], R: [0, 0, 0], l: 0, r: 0 });
  if (r.gone || !r.ready) {
    p.gone = 1;
    const i = r.folk ? r.folk.indexOf(p) : -1;
    if (i >= 0) r.folk.splice(i, 1);
    p.buy = null;
    p.shopper = false;
    return;
  }
  const [u, v] = worldToRoom(r, p.x, p.z);
  p.onWalk = true;
  p.y = damp(p.y, p.mode === 'sit' ? r.y - 0.01 + (C.s ? C.s.sy : 0) : v < 0.1 ? r.y : CURB, 12, dt);
  let l = 0,
    q = 0;
  C.t += dt;
  if (p.mode === 'flee' || C.k === 'run') {
    /* something happened: out, all of them */ if (C.k !== 'run') {
      if (p.sh) {
        p.sh = '';
        if (C.sx !== undefined) {
          p.x = C.sx;
          p.z = C.sz;
        }
      }
      C.k = 'run';
      p.mode = 'shop';
      spotLeave(p);
      if (C.item) {
        itemBack(r, C.item);
        C.item = null;
      }
      custTo(p, r, doorMid(r), 0.32);
      C.pass = 9;
    }
    H.l = H.r = 0;
    if (!C.path || custWay(p, r, 3.4, dt)) custFree(p, true);
    return;
  }
  if (C.path && hyp(p.x - C.lx, p.z - C.lz) > 0.9) {
    const e = C.path[C.path.length - 1];
    if (v > 6 || v < -r.d - 1) {
      custFree(p);
      return;
    }
    custTo(p, r, e[0], e[1]);
  }
  C.lx = p.x;
  C.lz = p.z;
  switch (C.k) {
    case 'come': {
      const [x, z] = roomToWorld(r, C.du, 0.62);
      if (custMove(p, r, x, z, p.wsp || 1.1, dt) < 0.15) custNext(p);
      else if (C.t > 14) {
        custFree(p);
        return;
      }
      break;
    }
    case 'out':
      if (C.path) custWay(p, r, 0.95, dt);
      else {
        const [x, z] = roomToWorld(r, clamp(u, ...doorIn(r, 0.3)), 1.5);
        if (custMove(p, r, x, z, 1.05, dt) < 0.2 || C.t > 25) {
          custFree(p);
          return;
        }
      }
      break;
    case 'browse':
      if (C.path) {
        if (custWay(p, r, 0.85, dt)) {
          C.t = 0;
          C.look = 4 + rng() * 8;
          C.g = null;
        }
        break;
      }
      {
        p.sp = 0;
        p.st = 'idle';
        let yw = C.s.yaw + r.yaw;
        const T = C.t;
        if (C.g === null && T > 0.8) {
          C.g = nearGoods(r, u, v, C.s.yaw) || 0;
          C.gt = T;
        }
        if (C.g) {
          const G = C.g,
            e = T - C.gt,
            k = smooth(0, 0.7, e) * (1 - smooth(1.5, 2.2, e));
          yw = Math.atan2(G.x - u, G.z - v) + r.yaw;
          roomPt(r, G.x, G.y - 0.02, G.z, _rmP);
          custOwn(p, H.R, -0.13, 1.08, 0.28);
          for (let i = 0; i < 3; i++) H.R[i] += (_rmP[i] - H.R[i]) * k;
          q = e < 2.4 ? 0.95 : 0;
          if (e > 0.95 && !C.item && !C.tk) {
            C.tk = 1;
            if (rng() < 0.75 && !G.gone && CUST.take < 6 && itemTake(r, G)) {
              G.y0 = 0;
              C.item = G;
              CUST.take++;
            }
          }
          if (e > 3 && !C.item) {
            C.g = null;
            C.tk = 0;
            if (C.look - T < 3) C.g = 0;
          }
        }
        p.yaw = dampA(p.yaw, yw, 5, dt);
        if (T > C.look) custNext(p);
      }
      break;
    case 'queue':
      if (C.path) {
        if (custWay(p, r, 0.8, dt)) C.t = 0;
        break;
      }
      p.sp = 0;
      p.st = 'idle';
      p.yaw = dampA(p.yaw, C.s.yaw + r.yaw, 5, dt);
      /* his turn */ if (!r.front && r.staffed && !(typeof PANEL !== 'undefined' && PANEL.on && PANEL.o && PANEL.o.shop === r.rec)) {
        r.front = p;
        r.here = false;
        C.k = 'pay';
        C.t = 0;
        C.pt = 0;
      } else if (C.t > 45) custOut(p);
      break;
    case 'pay': {
      if (C.t > 1 && !r.here) C.t = 1;
      const T = C.t,
        c = r.ctr,
        k = r.kept;
      if (r.front !== p || !c || (C.pt += dt) > 30) {
        if (r.front === p) r.front = null;
        custOut(p);
        break;
      }
      p.sp = 0;
      p.yaw = dampA(p.yaw, k ? Math.atan2(k.x - p.x, k.z - p.z) : C.s.yaw + r.yaw, 5, dt);
      p.st = T < 3.2 && T % 2.4 > 1.2 ? 'talk' : 'listen';
      /* the thing on the counter, the money across it, the bag back */ const m = r.deal || (r.deal = [0, 0, 0]);
      if (k) {
        m[0] = (p.x + k.x) / 2;
        m[1] = r.y + c.h + 0.1;
        m[2] = (p.z + k.z) / 2;
      }
      if (T < 1 && C.item) {
        H.R[0] = m[0];
        H.R[1] = m[1];
        H.R[2] = m[2];
        q = 0.9;
        const a = worldToRoom(r, m[0], m[2]);
        if (T > 0.55) {
          itemAt(r, C.item, a[0], c.h + C.item.h * 0.5 + 0.004, a[1], 0);
          C.put = 1;
        }
      } else if ((T > 3.6 && T < 5.2) || (T > 6.6 && T < 7.8)) {
        H.R[0] = m[0];
        H.R[1] = m[1] + 0.06;
        H.R[2] = m[2];
        q = 0.95;
      }
      if (T > 6.7 && !C.paid) {
        C.paid = 1;
        {
          const m = C.item ? r.price(C.item.c && C.item.c.price ? C.item.c : { price: 40 }) : !r.pl.brow.length ? 20 + (p.id % 5) * 12 : 0;
          r.took = (r.took || 0) + m;
          if (m && typeof bizSale === 'function') bizSale(r, m);
        }
        if (C.item) {
          itemHide(r, C.item);
          soldAdd(r, C.item);
          CUST.take--;
        }
        if (!p.o.hold && !r.pl.seat.length) {
          p.o.g.push(['shopbag', srgb(['#d8d4c8', '#c23a2a', '#2f6a8a', '#d8a83a', '#3f7a4a'][p.id % 5]), null, 0, true]);
          p.o.hold = 'bagR';
          p.wear = null;
        }
        if (d2p(p) < 60) SND.till ? SND.till(0.4) : SND.clank(0.05);
      }
      if (T > 8.2) {
        C.item = null;
        r.front = null;
        custOut(p);
      }
      break;
    }
    case 'seat':
      if (C.path) {
        if (custWay(p, r, 0.8, dt)) {
          C.t = 0;
          C.sx = p.x;
          C.sz = p.z;
        }
        break;
      }
      if (p.mode !== 'sit') {
        p.mode = 'sit';
        p.st = 'sit';
        p.sp = 0;
        if (r.pl.eat && rng() < 0.75 && !p.o.hold) {
          C.gl = ['glass', null, null, 0, true];
          p.o.g.push(C.gl);
          p.wear = null;
          p.sh = 'sipS';
        }
        C.eat = 25 + rng() * 45;
      }
      {
        const [x, z] = roomToWorld(r, C.s.su, C.s.sv);
        p.x = damp(p.x, x, 6, dt);
        p.z = damp(p.z, z, 6, dt);
        p.yaw = dampA(p.yaw, C.s.yaw + r.yaw, 7, dt);
        C.lx = p.x;
        C.lz = p.z;
        if (C.t > C.eat) {
          C.ate = 1;
          p.x = C.sx;
          p.z = C.sz;
          p.mode = 'shop';
          p.sh = '';
          p.st = 'idle';
          if (C.gl) {
            p.o.g = p.o.g.filter(g => g !== C.gl);
            p.wear = null;
            C.gl = null;
          }
          custNext(p);
        }
      }
      break;
  }
  if (!p.buy) return;
  if (C.item && !C.put && !C.paid && (C.k !== 'browse' || C.t - C.gt > 1.05)) {
    custHold(p, r, C.item, H);
    q = 0.95;
    if (H.r < 0.5) H.r = 0.5;
  }
  /* the player wants to pass: half a step to the free side */ if (p.mode === 'shop' && !C.path && WALK.now === r && !(C.k === 'pay')) {
    const dx = PL.x - p.x,
      dz = PL.z - p.z,
      d = hyp(dx, dz);
    if (d < 0.62 && (PL.sp || 0) > 0.4) {
      if ((C.sq = (C.sq || 0) + dt) > 0.7) {
        C.sq = 0;
        custNext(p);
      }
    } else C.sq = 0;
  }
  H.l = damp(H.l, l, 6, dt);
  H.r = damp(H.r, q, 7, dt);
}
const custOwn = (p, o, x, y, z) => {
    const c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    o[0] = p.x + x * c + z * s;
    o[1] = p.y + y;
    o[2] = p.z - x * s + z * c;
  },
  d2p = p => {
    const x = p.x - PL.x,
      z = p.z - PL.z;
    return x * x + z * z;
  };
{
  const pa = pedAI;
  pedAI = function (p, dt) {
    if (p.buy && !p.hold) {
      if (p.st === 'down' || p.st === 'hit') {
        pa(p, dt);
        return;
      }
      try {
        custStep(p, dt);
      } catch (e) {
        roomOops('customer', e);
        p.gone = 1;
        p.shopper = false;
        if (p.buy.s && p.buy.s.p === p) p.buy.s.p = null;
        if (p.buy.r.front === p) p.buy.r.front = null;
        p.buy = null;
      }
      return;
    }
    pa(p, dt);
  };
}
/* the crowd's own wish to look at a shop may lead through the door */
if (typeof toShop === 'function') {
  const ts = toShop;
  toShop = function (p, q) {
    const r = custDoor(p, 6.5);
    if (r && rng() < 0.6) {
      custCome(p, r);
      return;
    }
    ts(p, q);
  };
}
/* is it still business hours? The shutter itself waits for the last customer (18p) */ const roomTrades = r =>
    bayOpen(r.fr.clock) && !r.fr.lock,
  custOpen = r => r.ready && r.o >= 1 && r.pl && !(r.fr.sh > 0) && roomTrades(r) && !r.robbed,
  custWant = r =>
    Math.min(r.cap, r.pull * (typeof share === 'function' ? share('bazaar') : 0.8) * (1 - 0.35 * WX.rain * (r.pl.seat.length ? -0.4 : 1)));
function custDoor(p, far) {
  if (NOENTRY.has(p.role) || p.hold || p.brain || p.cart || p.keep || p.foe || p.cop || p.friend || CUST.n >= CUST.max[Q.level])
    return null;
  let b = null,
    bd = far;
  for (const r of ROOM.L.values()) {
    if (!custOpen(r) || r.folk.length >= Math.ceil(custWant(r))) continue;
    const d = hyp(r.x + r.s * 0.7 - p.x, r.z + r.c * 0.7 - p.z);
    if (d < bd && (p.x - r.x) * r.s + (p.z - r.z) * r.c > 0.3) {
      bd = d;
      b = r;
    }
  }
  return b;
}
function custCome(p, r) {
  for (const o of PEDS) if (o.lead === p) o.lead = null;
  custMake(p, r, 'come');
  const D = doorIn(r, 0.5);
  p.buy.du = clamp(doorMid(r) + (rng() - 0.5) * 0.8, ...D);
  if (r.pil && Math.abs(p.buy.du) < r.pil + 0.3) p.buy.du = Math.sign(doorMid(r)) * (r.pil + 0.3);
  CUST.n++;
}
/* a shop that comes into sight already has its people */
function custFill(r) {
  const n = Math.min(CUST.max[Q.level] - CUST.n, Math.floor(custWant(r) * (0.6 + rng() * 0.5) + rng() * 0.6));
  const W = r.who.split(' '),
    R = RNG(rng() * 1e9);
  for (let i = 0; i < n; i++) {
    const k = r.pl.seat.length ? 'seat' : rng() < 0.65 ? 'brow' : 'que',
      s = spotFor(r, k, 1);
    if (!s) continue;
    const [x, z] = roomToWorld(r, s.u, s.v),
      p = (typeof person === 'function' ? person : newPerson)(R, R.p(W), x, r.y, z, s.yaw + r.yaw);
    s.p = p;
    custMake(p, r, k === 'brow' ? 'browse' : k === 'que' ? 'queue' : 'seat');
    p.buy.s = s;
    p.buy.t = rng() * 4;
    p.buy.look = 5 + rng() * 9;
    p.buy.g = null;
    p.buy.sx = x;
    p.buy.sz = z;
    p.buy.lx = x;
    p.buy.lz = z;
    p.hp = 30;
    p.dir = 1;
    p.wsp = p.wsp || 1.15;
    p.b = Math.max(0, blockAt(...roomToWorld(r, 0, 1.2)));
    addPed(p);
    CUST.n++;
  }
}
ROOMHOOK.ready.push(r => {
  if (!r.keep.length) return;
  roomSpots(r);
  custFill(r);
});
ROOMHOOK.off.unshift(r => {
  for (const p of r.folk || []) {
    p.gone = 1;
    p.buy = null;
    p.shopper = false;
  }
  r.folk = null;
});
HOOK.sim.push(dt => {
  if ((CUST.t -= dt) > 0) return;
  CUST.t = 0.5;
  let n = 0,
    tk = 0;
  for (const r of ROOM.L.values()) {
    if (!r.folk) continue;
    for (let i = r.folk.length - 1; i >= 0; i--) {
      const p = r.folk[i];
      if (p.gone || p.buy === null) {
        if (r.front === p) r.front = null;
        r.folk.splice(i, 1);
        continue;
      }
      n++;
      if (p.buy.item && !p.buy.paid) tk++;
    }
    const k = roomKeeper(r);
    r.kept = k;
    r.staffed = !!(k && k.st !== 'down' && k.mode === 'keep' && !(k.kp && k.kp.k === 'cower'));
    /* closing time: whoever is not paying goes, and then the shutter comes down */ if (r.folk.length && !roomTrades(r))
      for (const p of r.folk) if (p.buy && p.buy.k !== 'out' && p.buy.k !== 'run' && p.buy.k !== 'pay') custOut(p);
  }
  CUST.n = n;
  CUST.take = tk;
  if ((CUST.ad -= 0.5) > 0) return;
  CUST.ad = 1.5 + rng() * 2.5;
  if (n >= CUST.max[Q.level]) return;
  const L = [];
  for (const p of PEDS)
    if (p.mode === 'walk' && p.cr && !p.lead && !p.cross && !p.edge && d2p(p) < 1500) {
      const r = custDoor(p, 5);
      if (r) L.push([p, r]);
    }
  if (L.length) {
    const [p, r] = L[Math.floor(rng() * L.length)];
    custCome(p, r);
  }
});
