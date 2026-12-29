/* ============================================================
   18q  THE PERSON BEHIND THE COUNTER. While nobody needs him he arranges the shelf, does his sums at the till, wipes the counter or pours
        tea; when you step up he turns to you and rests his hands on the counter. In trouble he ducks behind it
   ============================================================ */
const FOLK = { jobs: { shelf: [6, 11], till: [4, 8], wipe: [4, 7], rest: [3, 7], pour: [6, 10], fold: [6, 10] } };
const folkRoom = p => {
  if (p.rk === undefined) {
    p.rk = null;
    for (const r of ROOM.L.values())
      if (r.ready && r.kids && r.kids.some(k => k[0][3] === p.kid)) {
        p.rk = r;
        break;
      }
  }
  return p.rk;
};
ROOMHOOK.ready.push(() => {
  for (const p of PEDS) if (p.kid !== undefined) p.rk = undefined;
});
ROOMHOOK.ready.push(r => {
  if (r.tea && r.tea.f) itemHide(r, r.tea.f);
});
ROOMHOOK.off.unshift(r => {
  for (const p of PEDS)
    if (p.rk === r) {
      p.rk = undefined;
      p.kp = null;
      p.hand = null;
    }
});
/* which of his own spots he works from, and what there is to do there */
function folkPick(p, r, K) {
  const R = rng,
    [u, v] = worldToRoom(r, p.x, p.z),
    helper = p.kid !== r.fr.kid && r.keep.length > 1 ? 1 : 0,
    spot = helper ? r.keep[1] : r.stove ? r.keep[0] : r.keep[Math.floor(R() * r.keep.length)],
    L = ['rest', 'shelf', 'shelf', 'wipe'];
  if (r.till && !helper) L.push('till', 'till');
  let k = helper && r.stove ? 'pour' : L[Math.floor(R() * L.length)];
  if (r.foldAt && R() < 0.4) k = 'fold';
  K.k = k;
  const [a, b] = FOLK.jobs[k];
  K.t = a + R() * (b - a);
  K.n = 0;
  K.spot = spot;
  K.a = null;
  if (k === 'shelf') {
    const C = r.items.filter(
      q =>
        !q.gone &&
        !q.hang &&
        hyp(q.x - spot[0], q.z - spot[1]) < 1.0 &&
        hyp(q.x - spot[0], q.z - spot[1]) > 0.25 &&
        q.y > 0.75 &&
        q.y < 1.9 &&
        (!r.ctr ||
          (Math.abs(q.x - r.ctr.x) > r.ctr.w * 0.5 + 0.02 && Math.abs(q.z - r.ctr.z) > 0) ||
          Math.abs(q.z - r.ctr.z) > r.ctr.d * 0.5 + 0.1),
    );
    if (C.length) {
      K.goods = Array.from({ length: 4 }, () => C[Math.floor(R() * C.length)]);
      const q = K.goods[0];
      K.yaw = Math.atan2(q.x - spot[0], q.z - spot[1]);
    } else K.k = 'rest';
  }
  if (K.k === 'till') K.yaw = Math.atan2(r.till[0] - spot[0], r.till[2] - spot[1]);
  else if (K.k === 'pour') K.yaw = spot[2];
  else if (K.k === 'fold') K.yaw = Math.atan2(r.foldAt[0] - spot[0], r.foldAt[2] - spot[1]);
  else if (K.k !== 'shelf') K.yaw = spot[2] + (R() - 0.5) * 0.5;
}
/* the kettle back on the fire */ function teaDown(r) {
  const E = r.tea;
  if (!E || !E.on || !r.slot) return;
  E.on = 0;
  E.run = false;
  itemBack(r, E.k);
  itemHide(r, E.f);
}
const _rmP = [0, 0, 0],
  roomPt = (r, x, y, z, o) => {
    o[0] = r.x + x * r.c + z * r.s;
    o[1] = r.y + y;
    o[2] = r.z - x * r.s + z * r.c;
    return o;
  };
function keepFolk(p, r, dt) {
  const K = p.kp || (p.kp = { k: 'rest', t: 1 + rng() * 3, n: 0, yaw: r.keep[0][2], spot: r.keep[0] });
  p.y = r.y + (r.keepY || 0);
  p.onWalk = true;
  const [u, v] = worldToRoom(r, p.x, p.z),
    d = hyp(PL.x - p.x, PL.z - p.z),
    me = p.kid === r.fr.kid,
    here = WALK.now === r,
    buy = typeof PANEL !== 'undefined' && PANEL.on && PANEL.o && PANEL.o.shop && PANEL.o.shop === r.rec,
    near = me && (buy || (!PL.on && !PL.dead && ((here && atCounter(r)) || (!here && d < 3.0))));
  if (K.k === 'shut' || (!roomTrades(r) && !(r.folk && r.folk.length) && !here && !buy)) {
    keepShut(p, r, K, u, v, me, dt);
    return;
  }
  if (K.k === 'open') {
    /* on his way in */ const q = K.way[K.i];
    K.n += dt;
    if (!q || K.n > 25) {
      K.k = 'rest';
      K.t = 0;
      p.x = K.n > 25 ? roomToWorld(r, ...r.keep[0])[0] : p.x;
      p.z = K.n > 25 ? roomToWorld(r, ...r.keep[0])[1] : p.z;
      return;
    }
    const du = q[0] - u,
      dv = q[1] - v,
      l = hyp(du, dv) || 1;
    p.st = 'walk';
    p.sp = damp(p.sp || 0, 1.0, 5, dt);
    p.yaw = dampA(p.yaw, Math.atan2(du, dv) + r.yaw, 7, dt);
    const m = Math.min(l, p.sp * dt),
      w = roomToWorld(r, u + (du / l) * m, v + (dv / l) * m);
    p.x = w[0];
    p.z = w[1];
    p.y = v > 0.05 ? CURB : r.y;
    if (p.hand) p.hand.l = p.hand.r = 0;
    if (l < 0.1) K.i++;
    return;
  }
  if (K.k === 'cower') {
    p.st = 'cower';
    p.sp = 0;
    p.hand = null;
    if ((K.t -= dt) < 0) {
      K.k = 'rest';
      K.t = 1;
      p.st = 'idle';
    }
    return;
  }
  /* somebody at the counter who wants to pay: he comes over, listens, takes the money, opens the till, hands the bag across */
  const cu = me && !buy && r.front && r.front.buy && r.front.buy.k === 'pay' ? r.front : null,
    T = cu ? cu.buy.t : 0;
  if (cu) {
    if (K.k !== 'sell') {
      K.k = 'sell';
      K.n = 0;
      const [a, b] = worldToRoom(r, cu.x, cu.z);
      K.spot = r.keep.reduce((m, q) => (hyp(q[0] - a, q[1] - b) < hyp(m[0] - a, m[1] - b) ? q : m), r.keep[0]);
      K.yaw = K.spot[2];
    }
    const at = hyp(K.spot[0] - u, K.spot[1] - v) < 0.07;
    r.here = at;
    if (at) {
      p.sp = 0;
      const till = r.till && T > 5.2 && T < 6.5;
      p.yaw = dampA(p.yaw, till ? Math.atan2(r.till[0] - u, r.till[2] - v) + r.yaw : Math.atan2(cu.x - p.x, cu.z - p.z), 6, dt);
      p.st = (T > 0.9 && T < 3.4 && T % 2.4 <= 1.2) || T > 6.8 ? 'talk' : 'idle';
    }
  }
  if (cu && r.here) K.n += dt;
  else if (near && !cu) {
    if (K.k !== 'serve') {
      K.k = 'serve';
      K.n = 0;
    }
    p.sp = 0;
    p.yaw = dampA(p.yaw, Math.atan2(PL.x - p.x, PL.z - p.z), 5, dt);
    K.n += dt;
    p.st = (p.tm > 0 && p.st === 'talk' && buy) || UI.talking ? 'talk' : 'idle';
    p.tm = Math.max(0, (p.tm || 0) - dt);
  } else {
    if (K.k === 'serve' || (K.k === 'sell' && !cu)) {
      K.t = 0;
      K.k = 'rest';
    }
    if (!cu && (K.t -= dt) < 0) folkPick(p, r, K);
    K.n += dt;
    const du = K.spot[0] - u,
      dv = K.spot[1] - v,
      l = hyp(du, dv);
    if (l > 0.06) {
      /* a step or two along the counter */ const s = Math.min(l, 0.75 * dt);
      const q = roomToWorld(r, u + (du / l) * s, v + (dv / l) * s);
      p.x = q[0];
      p.z = q[1];
      p.st = 'walk';
      p.sp = 0.75;
      p.yaw = dampA(p.yaw, Math.atan2(du, dv) + r.yaw, 7, dt);
      K.n = 0;
    } else {
      p.sp = 0;
      p.st = 'idle';
      p.yaw = dampA(p.yaw, K.yaw + r.yaw, 5, dt);
    }
  }
  /* the hands: [left x y z, right x y z] in the world, and how firmly they go there */
  const H = p.hand || (p.hand = { L: [0, 0, 0], R: [0, 0, 0], l: 0, r: 0 }),
    t = K.n,
    h = r.ctr ? r.ctr.h - (r.keepY || 0) : 0.95;
  let l = 0,
    q = 0;
  const own = (o, x, y, z) => {
    const c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    o[0] = p.x + x * c + z * s;
    o[1] = p.y + y;
    o[2] = p.z - x * s + z * c;
  };
  if (r.tea && r.tea.on && (K.k !== 'pour' || p.sp > 0.1) && (r.tea.who === p || !r.tea.who)) teaDown(r);
  if (r.tea && K.k === 'pour') r.tea.who = p;
  if (p.sp < 0.1)
    switch (K.k) {
      case 'serve':
        if (h < 1.15 && !buy) {
          own(H.L, 0.25, h + 0.03, 0.4);
          own(H.R, -0.25, h + 0.03, 0.4);
          l = q = p.st === 'talk' ? 0.0 : 0.9;
        }
        break;
      case 'sell': {
        const m = r.deal;
        if (T > 5.2 && T < 6.5 && r.till) {
          const W = r.till;
          roomPt(r, W[0], W[1] + 0.2 + Math.abs(Math.sin(t * 7.3)) * 0.025, W[2], H.R);
          q = 0.95;
        } else if (m && ((T > 3.8 && T < 5.1) || (T > 6.5 && T < 7.6))) {
          H.R[0] = m[0];
          H.R[1] = m[1] + 0.03;
          H.R[2] = m[2];
          q = 0.95;
        } else if (h < 1.15) {
          own(H.R, -0.25, h + 0.03, 0.4);
          q = p.st === 'talk' ? 0 : 0.85;
        }
        if (h < 1.15) {
          own(H.L, 0.25, h + 0.03, 0.4);
          l = 0.85;
        }
        break;
      }
      case 'till': {
        const T = r.till;
        roomPt(r, T[0], T[1] + 0.2 + Math.abs(Math.sin(t * 7.3)) * 0.025, T[2], H.R);
        H.R[0] += Math.sin(t * 5.1) * 0.05;
        q = 0.95;
        own(H.L, 0.22, h + 0.03, 0.38);
        l = 0.8;
        break;
      }
      case 'wipe':
        own(H.R, -0.12 + Math.sin(t * 2.6) * 0.26, h + 0.04, 0.44 + Math.cos(t * 5.2) * 0.05);
        q = 0.95;
        own(H.L, 0.26, h + 0.03, 0.38);
        l = 0.8;
        break;
      case 'shelf': {
        const g = K.goods[Math.floor(t / 2.4) % 4],
          c = (t / 2.4) % 1,
          k = c < 0.45 ? smooth(0, 0.45, c) : 1 - smooth(0.6, 1, c);
        roomPt(r, g.x, g.y - 0.02, g.z, _rmP);
        K.yaw = dampA(K.yaw, Math.atan2(g.x - u, g.z - v), 2, dt);
        own(H.R, -0.12, 1.08, 0.3);
        own(H.L, 0.12, 1.02, 0.28);
        for (let i = 0; i < 3; i++) H.R[i] += (_rmP[i] - H.R[i]) * k;
        q = 0.95;
        l = 0.9;
        break;
      }
      case 'pour': {
        const S = r.stove,
          E = r.tea;
        if (!E || !E.k) {
          own(H.R, -0.25, h + 0.03, 0.34);
          q = 0.8;
          break;
        }
        /* one hand stirs the pan, then takes the kettle and fills three glasses; the other rests on the edge of the counter */ const sg =
            E.sg,
          c = t % 10.5,
          A = sg > 0 ? H.R : H.L,
          B = sg > 0 ? H.L : H.R,
          up = smooth(4.7, 5.5, c) * (1 - smooth(8.7, 9.5, c)),
          gl = clamp((c - 5.5) / 1.05, 0, 2.99),
          i = Math.floor(gl),
          f = gl - i,
          tip = up * smooth(0, 0.22, f) * (1 - smooth(0.7, 0.92, f)) * (c > 5.5 && c < 8.65 ? 1 : 0),
          gx = E.x + sg * 0.36 + (1 - i) * 0.085 * sg * -1,
          st = smooth(4.1, 4.7, c) * (1 - smooth(9.5, 10.1, c));
        const hx = lerp(E.x, gx - sg * 0.078, up),
          hy = lerp(E.k.y, E.h + 0.42, up),
          hz = lerp(E.z - 0.03, E.z + 0.02, up),
          a = t * 2.4;
        roomPt(
          r,
          lerp(E.x - sg * 0.2 + Math.cos(a) * 0.028, hx, st),
          lerp(E.h + 0.46, hy + 0.012, st),
          lerp(E.z - 0.22 + Math.sin(a) * 0.028, hz, st),
          A,
        );
        own(B, sg > 0 ? 0.27 : -0.27, h - 0.06, 0.3);
        q = l = 0.95;
        if (sg > 0) l = 0.85;
        else q = 0.85;
        if (hyp(camera.position.x - p.x, camera.position.z - p.z) < 16) {
          if (up > 0.001) {
            if (!E.on) {
              itemTake(r, E.k);
              itemTake(r, E.f);
              E.on = 1;
            }
            itemAt(r, E.k, hx, hy, hz, 0, tip * 0.75, (sg * PI) / 2);
            const run = tip > 0.93;
            if (run !== E.run) {
              E.run = run;
              if (run) {
                r.slot.b.i.set(E.f.ib, E.f.i0);
                E.f.hid = 0;
                itemSend(r.slot, E.f);
                itemAt(r, E.f, gx, hy - 0.158, hz, 0);
              } else itemHide(r, E.f);
            }
          } else if (E.on) teaDown(r);
        } else if (E.on) teaDown(r);
        break;
      }
      case 'fold': {
        const F = r.foldAt,
          k = Math.sin(t * 1.7);
        roomPt(r, F[0] - 0.12 - 0.1 * Math.max(0, k), F[1] + 0.05 + 0.06 * Math.max(0, k), F[2], H.R);
        roomPt(r, F[0] + 0.12 + 0.1 * Math.max(0, -k), F[1] + 0.05 + 0.06 * Math.max(0, -k), F[2], H.L);
        q = l = 0.95;
        break;
      }
    }
  H.l = damp(H.l, l, 6, dt);
  H.r = damp(H.r, q, 6, dt);
  /* too far off for hands of his own: one of the crowd's ready poses */ const far =
    typeof HUM !== 'undefined' && hyp(camera.position.x - p.x, camera.position.z - p.z) > (HUM.cr || 8) + 0.8;
  p.ho = far && p.sp < 0.1 && q > 0.5 ? 'serve' : null;
  if (typeof bodyOf === 'function') {
    const b = bodyOf(p);
    b.hx = p.x;
    b.hz = p.z;
  }
}
/* shutting up shop: out past the flap, on to the pavement, the shutter down with both hands, and home with the crowd. The helper goes first */
function keepShut(p, r, K, u, v, me, dt) {
  const F = r.fr,
    H = p.hand || (p.hand = { L: [0, 0, 0], R: [0, 0, 0], l: 0, r: 0 });
  if (K.k !== 'shut') {
    K.k = 'shut';
    K.i = 0;
    K.e = 0;
    K.n = 0;
    const g = r.gate,
      c = r.ctr,
      P = (K.way = []);
    if (g && c && me) P.push(Math.abs(Math.sin(c.yaw)) > 0.7 ? [u, g[1]] : [g[0], v], [g[0], g[1]]);
    const l = P[P.length - 1] || [u, v],
      m = doorMid(r),
      W = roomPath(r, l[0], l[1], m, 0.3);
    if (W) P.push(...W);
    P.push([me ? m : m + 0.5, 0.78]);
    H.l = H.r = 0;
  }
  const q = K.way[K.i];
  K.n += dt;
  if (roomTrades(r) && F.sh < 0.05) {
    K.k = 'rest';
    K.t = 0;
    if (me) r.busy = 0;
    const s = roomToWorld(r, r.keep[0][0], r.keep[0][1]);
    if (K.i >= K.way.length) {
      p.x = s[0];
      p.z = s[1];
    }
    p.lean = 0;
    return;
  }
  if (q) {
    if (me) r.busy = 1;
    const du = q[0] - u,
      dv = q[1] - v,
      d = hyp(du, dv);
    p.st = 'walk';
    p.sp = damp(p.sp, 0.95, 5, dt);
    p.yaw = dampA(p.yaw, Math.atan2(du, dv) + r.yaw, 7, dt);
    const m = Math.min(d, p.sp * dt),
      [x, z] = roomToWorld(r, u + (du / (d || 1)) * m, v + (dv / (d || 1)) * m);
    p.x = x;
    p.z = z;
    p.y = v > 0 ? CURB : r.y;
    if (d < 0.12 || K.n > 30) K.i++;
    return;
  }
  if (!me) {
    keepHome(p, r);
    return;
  }
  p.sp = 0;
  p.y = CURB;
  p.st = 'idle';
  p.yaw = dampA(p.yaw, r.yaw + PI, 6, dt);
  if (Math.abs(wrapA(p.yaw - r.yaw - PI)) < 0.3 && (K.n > 26 || !PEDS.some(o => o !== p && o.kp && o.kp.k === 'shut' && o.rk === r)))
    r.busy = 0;
  const y = clamp((1 - (F.sh || 0)) * r.yt + 0.04, 0.3, 2.02),
    c = Math.cos(p.yaw),
    s = Math.sin(p.yaw);
  for (const [o, x] of [
    [H.L, 0.24],
    [H.R, -0.24],
  ]) {
    o[0] = p.x + x * c + 0.42 * s;
    o[1] = p.y + y;
    o[2] = p.z - x * s + 0.42 * c;
  }
  p.lean = sat((1.15 - y) * 0.95);
  H.l = H.r = damp(H.r, r.busy ? 0 : 0.97, 7, dt);
  if (F.sh >= 1 && (K.e += dt) > 1.7) keepHome(p, r);
}
/* and in the morning the other way round: he comes along the pavement, bends down, pushes the shutter up with both hands and goes in behind his counter. Only near the player, three at a time; every other shop just opens */
const OPENX = { t: 0, n: 0, h: -1 };
function openStep(dt) {
  if ((OPENX.t -= dt) > 0) return;
  OPENX.t = 0.5;
  const h = DAY.h,
    calm = OPENX.h >= 0 && Math.abs(h - OPENX.h) < 0.4;
  OPENX.h = h;
  let n = 0;
  const K = new Map();
  for (const p of PEDS) {
    if (p.opens) n++;
    if (p.kid !== undefined && p.mode === 'keep') K.set(p.kid, p);
  }
  OPENX.n = n;
  for (const f of FRONTS.L) {
    if (f.q.half || f.q.shut) continue;
    const o = bayOpen(f.clock) && !f.lock ? 1 : 0,
      was = f.wo;
    f.wo = o;
    /* a painted shop has closed: whoever kept it goes home */ if (!o && !f.wait && K.size) {
      const p = K.get(f.kid);
      if (p && !p.rk && !p.brain && !ROOM.L.has(f.q.id)) keepHome(p, {});
    }
    /* a shutter near the player waits for its keeper; if he cannot come it opens by itself */ if (!o) {
      f.wait = calm && f.sh >= 1 && !f.lock && !PL.dead && hyp(f.x - PL.x, f.z - PL.z) < 38 && roomFor(f.q.id) ? 1 : 0;
      continue;
    }
    if (f.wait && !f.op) {
      if (was === 0 && calm && n < 3 && openCome(f)) {
        n++;
        f.op = 1;
      } else f.wait = 0;
    }
  }
}
function openCome(f) {
  const c = Math.cos(f.yaw),
    s = Math.sin(f.yaw),
    D = roomDoor(f.q.id) || [0, 0],
    m = (D[0] + D[1]) / 2 + (f.q.wide ? f.w / 2 : 0),
    at = (u, v) => [f.x + u * c + v * s, f.z - u * s + v * c];
  let best = null;
  for (const q of rng() < 0.5 ? [1, -1] : [-1, 1])
    for (const l of [16, 12, 8]) {
      const [x, z] = at(m + q * l, 1.7),
        b = blockAt(x, z);
      if (best || b < 0 || b >= medOff || distSolid(x, z, 0.35)) continue;
      best = [x, z];
    }
  if (!best || PEDS.some(p => p.kid === f.kid && !p.gone)) return false;
  const p = keeperAt([best[0], best[1], 0, f.kid]);
  p.mode = 'open';
  p.opens = 1;
  const W = [at(m, 1.5), at(m, 0.68)];
  let i = 0,
    t = 0,
    e = 0,
    stuck = 0;
  p.st = 'walk';
  p.brain = (q, dt) => {
    t += dt;
    const H = q.hand || (q.hand = { L: [0, 0, 0], R: [0, 0, 0], l: 0, r: 0 }),
      quit = () => {
        f.wait = f.op = 0;
        q.brain = null;
        q.opens = 0;
        q.hand = null;
        q.lean = 0;
        q.gone = 1;
      };
    if (q.st === 'down' || !FRONTS.L.has(f) || t > 60) {
      quit();
      return;
    }
    q.onWalk = true;
    q.y = CURB;
    const g = W[i];
    if (g) {
      const dx = g[0] - q.x,
        dz = g[1] - q.z,
        l = hyp(dx, dz) || 1;
      q.sp = damp(q.sp || 0, 1.25, 4, dt);
      q.st = 'walk';
      q.yaw = dampA(q.yaw, Math.atan2(dx, dz), 6, dt);
      const k = Math.min(l, q.sp * dt),
        x0 = q.x,
        z0 = q.z;
      q.x += (dx / l) * k;
      q.z += (dz / l) * k;
      if (!i) pushOut(q, 0.26);
      if (hyp(q.x - x0, q.z - z0) < k * 0.4) {
        if ((stuck += dt) > 2.5) {
          i = 1;
          stuck = 0;
        }
      }
      if (l < 0.14) i++;
      if (i === 1 && l > 3 && stuck) stuck = 0;
      return;
    }
    q.sp = 0;
    q.st = 'idle';
    q.yaw = dampA(q.yaw, f.yaw + PI, 6, dt);
    e += dt;
    if (e > 0.8) f.wait = 0;
    const y = clamp((1 - (f.sh || 0)) * f.top * 0.8 + 0.06, 0.3, 2.0),
      up = f.sh > 0.02 || e < 1.2,
      C = Math.cos(q.yaw),
      S = Math.sin(q.yaw);
    for (const [o, x] of [
      [H.L, 0.24],
      [H.R, -0.24],
    ]) {
      o[0] = q.x + x * C + 0.42 * S;
      o[1] = q.y + y;
      o[2] = q.z - x * S + 0.42 * C;
    }
    q.lean = damp(q.lean || 0, up ? sat((1.15 - y) * 0.95) : 0, 8, dt);
    H.l = H.r = damp(H.r, up ? 0.97 : 0, 7, dt);
    if (!up) {
      const r = ROOM.L.get(f.q.id);
      if (r && r.ready && r.o > 0.6 && r.kids) {
        f.op = 0;
        q.brain = null;
        q.opens = 0;
        q.lean = 0;
        q.mode = 'keep';
        q.rk = undefined;
        q.kp = { k: 'open', i: 0, n: 0, t: 1, yaw: r.keep[0][2], spot: r.keep[0], way: openWay(r) };
      } else if (e > 14) quit();
    }
  };
  return true;
}
/* from the door to his place: up to the flap beside the counter, through it, and along behind */
const openWay = r => {
  const m = doorMid(r),
    g = r.gate,
    k = r.keep[0],
    T = g || k,
    P = [[m, 0.3], ...(roomPath(r, m, 0.3, T[0], T[1] + (g ? 0.55 : 0)) || [])];
  if (g && r.ctr) P.push([g[0], g[1]], Math.abs(Math.sin(r.ctr.yaw)) > 0.7 ? [k[0], g[1]] : [g[0], k[1]]);
  P.push([k[0], k[1]]);
  return P;
};
HOOK.sim.push(dt => {
  try {
    openStep(dt);
  } catch (e) {
    roomOops('opening', e);
  }
});
function keepHome(p, r) {
  if (r.kept === p) r.kept = null;
  r.busy = 0;
  p.kid = undefined;
  p.hot = p.kp = p.hand = p.ho = null;
  p.rk = null;
  p.lean = 0;
  p.fix = 0;
  p.mode = 'walk';
  p.st = 'walk';
  p.cr = 1;
  p.w = null;
  p.tk = undefined;
  p.fled = 0;
  p.dir = rng() < 0.5 ? 1 : -1;
  p.tm = 40 + rng() * 40;
  p.y = CURB;
  const b = blockAt(p.x, p.z);
  if (b >= 0) p.b = b;
}
{
  const pa = pedAI;
  pedAI = function (p, dt) {
    if (p.kid !== undefined && p.hot === KEEPER && p.st !== 'down' && !p.brain) {
      const r = folkRoom(p);
      if (r && r.ready) {
        if (p.mode === 'flee') {
          p.mode = 'keep';
          p.kp = { k: 'cower', t: 6 + rng() * 3, n: 0, yaw: r.keep[0][2], spot: r.keep[0] };
        }
        if (p.mode === 'keep' && p.st !== 'hit') {
          try {
            keepFolk(p, r, dt);
          } catch (e) {
            roomOops('keeper', e);
            p.kp = null;
            p.hand = null;
            pa(p, dt);
          }
          return;
        }
      }
    }
    pa(p, dt);
  };
  const pp = procPost;
  procPost = function (c) {
    pp(c);
    const H = c.hand;
    if (!H || c.st === 'down' || c.st === 'cower' || c.st === 'hit') return;
    if (H.l > 0.02) reach(c, 'L', H.L[0], H.L[1], H.L[2], 0.7, -1, -0.2, H.l, 1);
    if (H.r > 0.02) reach(c, 'R', H.R[0], H.R[1], H.R[2], -0.7, -1, -0.2, H.r, 1);
  };
}
