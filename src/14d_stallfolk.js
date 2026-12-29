/* ============================================================
   14d  WHO STANDS AT THE STALLS: every stall and mat of the street plan (11d) has its seller, in the clothes and with the hands of the trade, and
        customers in front as long as the hour and the rain allow. They are part of the crowd (14c_crowd.js), which counts them and walks round them:
        some are there already, others are passers-by who stop, buy and walk on. The crowd's own sellers do not open next to one of the same trade.
   ============================================================ */
const STALLFOLK = {
  /* the trade: [clothes, what the hands do, customers fewest and most, what the talk calls them]. The hours are in the street plan */
  vada: ['vadapav', 'fry', 1, 4, 'vadapav'],
  pani: ['bhel', 'serve', 1, 4, 'bhel'],
  sand: ['cook', 'serve', 0, 3, 'cook'],
  juice: ['bhel', 'serve', 0, 3, 'vendor'],
  corn: ['corn', 'fan', 0, 2, 'corn'],
  paan: ['uncle', 'serve', 0, 2, 'vendor'],
  tap: ['chaiwala', 'serve', 1, 4, 'chaiwala'],
  mat0: ['vegseller', 'xleg', 0, 2, 'vegseller'],
  mat1: ['man', 'hawk', 0, 2, 'vendor'],
  mat2: ['labour', 'xleg', 0, 2, 'vendor'],
  mat3: ['uncle', 'xleg', 0, 2, 'vendor'],
  mat4: ['man', 'fold', 0, 1, 'vendor'],
  mat5: ['vegseller', 'xleg', 0, 2, 'vendor'],
  mat6: ['vegseller', 'xleg', 0, 2, 'vendor'],
  mat7: ['man', 'offer', 0, 1, 'vendor'],
  mat8: ['uncle', 'hawk', 0, 1, 'vendor'],
  toilet: ['guard', 'fold', 0, 0, 'guard'],
  fill: ['labour', 'hips', 0, 3, 'labour'],
};
const STREETSELL = {
  L: [],
  x: 1e9,
  z: 1e9,
  n: 0,
  /* they come and go beyond 74 m or behind one's back, like everybody else */ R: [82, 84, 88, 96],
  cap: [18, 36, 64, 100],
};
const stallKey = o => (o.k === 'mat' ? 'mat' + o.i : o.k),
  stallOpen = o => o.k !== 'barrow' && RASTA.open(o, 0.25); /* the seller leaves a little before the stall is covered */
/* a stall of this trade nearer than r? */
RASTA.near = (key, x, z, r) => {
  const a = Math.floor(x / 72),
    b = Math.floor(z / 72);
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const l = RASTA.by.get(a + i + ',' + (b + j));
      if (l)
        for (const n of l) {
          const o = RASTA.list[n];
          if (stallKey(o) === key && hyp(o.x - x, o.z - z) < r) return o;
        }
    }
  return null;
};
/* where a customer can stand now, or null */
function stallSpot(o) {
  for (const s of RASTA.spots(o)) {
    const b = blockAt(s[0], s[1]);
    if (b < 0 || b >= medOff || MAP.btype[b] === 1 || blockedAt(s[0], s[1], 0.2) || crowded(s[0], s[1], 0.42)) continue;
    if (STREETSELL.taken && STREETSELL.taken.some(t => hyp(t[0] - s[0], t[1] - s[1]) < 0.4)) continue;
    s.b = b;
    return s;
  }
  return null;
}
const handsFree = p => {
  if (p.o.hold && p.o.hold !== 'bagR' && p.o.hold !== 'bagL') {
    p.o.g = p.o.g.filter(g => !g[4]);
    p.o.hold = null;
  }
  p.o.phone = 0;
  p.wear = null;
  return p;
};
function stallFolk(px, pz, first) {
  const S = STREETSELL,
    lv = Q.level,
    R1 = S.R[lv],
    cap = Math.round(S.cap[lv] * tune.crowd),
    R = RNG(rng() * 1e9),
    rain = WX.rain;
  if (first || hyp(px - S.x, pz - S.z) > 6) {
    S.x = px;
    S.z = pz;
    S.L.length = 0;
    const a = Math.floor(px / 72),
      b = Math.floor(pz / 72),
      n = Math.ceil(R1 / 72);
    for (let i = -n; i <= n; i++)
      for (let j = -n; j <= n; j++)
        for (const id of RASTA.by.get(a + i + ',' + (b + j)) || []) {
          const o = RASTA.list[id];
          if (o.at && hyp(o.x - px, o.z - pz) < R1 + 6) S.L.push(o);
        }
    S.L.sort((a, b) => hyp(a.x - px, a.z - pz) - hyp(b.x - px, b.z - pz));
  }
  S.taken = [];
  let n = 0;
  for (const o of S.L) {
    o.buy = 0;
    o.on = false;
  }
  for (const p of PEDS) {
    const o = p.stl;
    if (!o) continue;
    if (p.mode === 'stay' && !p.gone) {
      n++;
      if (p === o.p) o.on = true;
      else {
        o.buy++;
        if (p.go) S.taken.push(p.go);
      }
    } else p.stl = null;
  }
  /* full: those behind us go home first, so that the stalls ahead have somebody */ if (n > cap * 0.85 && !first)
    for (let i = S.L.length - 1; i >= 0 && n > cap * 0.8; i--) {
      const o = S.L[i],
        d = hyp(o.x - px, o.z - pz);
      if (d < 34 || (o.x - camera.position.x) * camF.x + (o.z - camera.position.z) * camF.z > 0) continue;
      for (const p of PEDS)
        if (p.stl === o && p.mode === 'stay' && !p.gone) {
          p.gone = 1;
          n--;
        }
      o.p = null;
      o.buy = 0;
    }
  const busy = clamp(share('bazaar') * 1.15, 0.15, 1) * (1 - 0.55 * rain);
  let left = first ? 1e9 : 5;
  for (const o of S.L) {
    const F = STALLFOLK[stallKey(o)],
      d = hyp(o.x - px, o.z - pz),
      open = stallOpen(o);
    if (o.p && !o.on) {
      /* run away, or left behind by a jump to another place */ if (o.p.stl !== o && !first) o.away = GAME.t + 40;
      o.p = null;
    }
    const out = first || goneFrom(o.x, o.z, d);
    if (!open) {
      if (o.p && out) {
        o.p.gone = 1;
        o.p = null;
      }
      continue;
    }
    if (n >= cap || left <= 0 || d > R1) break;
    if (!o.p) {
      if (!out || o.away > GAME.t) continue;
      const c = Math.cos(o.yaw),
        s = Math.sin(o.yaw),
        x = o.x + o.at[0] * c + o.at[1] * s,
        z = o.z - o.at[0] * s + o.at[1] * c,
        b = blockAt(x, z);
      if (crowded(x, z, 0.38)) continue;
      const p = handsFree(person(RNG(o.sd), F[0], x, b >= 0 ? CURB : 0, z, o.yaw + o.at[2]));
      p.o.hold = F[1];
      p.o.hs = null;
      if (F[1] === 'fry' && !p.o.g.some(g => g[0] === 'ladle')) p.o.g.push(['ladle', null, null, 0, true]);
      if (F[1] === 'fan') p.o.g.push(['fanR', null, null, 0, true]);
      p.role = p.o.role = F[4];
      p.b = Math.max(0, b);
      p.mode = 'stay';
      p.st = 'idle';
      p.ky = p.yaw;
      p.hx = x;
      p.hz = z;
      p.tm = 1e9;
      p.fix = 1;
      p.ub = null;
      p.o.umb = null;
      p.onWalk = true;
      p.dir = 1;
      p.stl = o;
      o.p = addPed(p);
      n++;
      left--;
    }
  }
  /* customers who are there already */ for (const o of S.L) {
    if (!o.p || n >= cap * 0.9 || left <= 0) continue;
    const F = STALLFOLK[stallKey(o)],
      d = hyp(o.x - px, o.z - pz);
    if (d > R1 || !(first || goneFrom(o.x, o.z, d))) continue;
    const want = Math.floor(lerp(F[2], F[3], hash(o.sd + Math.floor(GAME.t / 90) * 7)) * busy + hash(o.sd * 3 + 1));
    while (o.buy < want && n < cap * 0.9 && left > 0) {
      const s = stallSpot(o);
      if (!s) break;
      const q = pieceAt(pave(s.b), ringNearest(s.b, s[0], s[1])),
        p = handsFree(stand(R, q, drawMix(R, q.f.mix), s[0], s[1], s[2], R.r(14, 60)));
      p.stl = o;
      if (o.k === 'tap') {
        p.o.g.push(['glass', null, null, 0, true]);
        p.ho = 'glass';
        p.ub = null;
        p.o.umb = null;
      } else if (R.b(0.3)) p.act = 'talk';
      S.taken.push([s[0], s[1]]);
      o.buy++;
      n++;
      left--;
    }
  }
  S.n = n;
}
/* somebody passing by stops to buy: straight to a free place at the counter, if nothing is in between */
function toStall(p) {
  const S = STREETSELL;
  if (p.lead || p.cart || p.o.run || p.b === undefined) return false;
  let o = null,
    e = 8;
  for (const q of S.L) {
    if (!q.p || q.buy >= STALLFOLK[stallKey(q)][3]) continue;
    const d = hyp(q.x - p.x, q.z - p.z);
    if (d < e) {
      e = d;
      o = q;
    }
  }
  if (!o) return false;
  const s = stallSpot(o);
  if (!s || s.b !== p.b) return false;
  for (let i = 1; i < 6; i++) if (blockedAt(lerp(p.x, s[0], i / 6), lerp(p.z, s[1], i / 6), 0.22)) return false;
  for (const q of PEDS) if (q.lead === p) return false;
  p.mode = 'stay';
  p.go = [s[0], s[1]];
  p.hx = s[0];
  p.hz = s[1];
  p.ky = s[2];
  p.tm = 12 + rng() * 26;
  p.grp = null;
  p.stl = o;
  o.buy++;
  return true;
}
{
  const f = decide;
  decide = function (p) {
    if (rng() < 0.45 && p.role !== 'sweeper' && toStall(p)) return;
    f(p);
  };
}
{
  const f = crowd;
  crowd = function (px, pz, first) {
    f(px, pz, first);
    stallFolk(px, pz, first);
  };
}
/* the plan's own tea stalls have their people from here, so the crowd leaves those out */
{
  const f = buildScenes;
  buildScenes = function () {
    f();
    const mine = new Set(RASTA.list.filter(o => o.k === 'tap').map(o => o.x + ',' + o.z));
    CROWD.scenes = CROWD.scenes.filter(s => s.k !== 'tapri' || !mine.has(s.x + ',' + s.z));
  };
}
/* the crowd's sellers: not next to a stall of the same trade; something else from the same quarter instead */
{
  const SAME = { vada: 'vada', corn: 'corn', bhel: 'pani', veg: 'mat0' },
    f = seller;
  seller = function (q, R) {
    const free = k => !SAME[k] || !RASTA.near(SAME[k], q.x, q.z, 45);
    if (!free(q.sell)) {
      const L = q.f.wares.filter(free);
      if (!L.length) {
        q.sell = null;
        return 0;
      }
      q.sell = L[Math.floor(hash(q.c * 13 + q.w.b) * L.length)];
    }
    return f(q, R);
  };
}
/* what stands in the road is something to drive round, like a cow (14h_traffic.js) */
{
  const f = trafficTick;
  let L = [],
    X = 1e9,
    Z = 1e9;
  trafficTick = function (dt) {
    f(dt);
    const x = camera.position.x,
      z = camera.position.z;
    if (hyp(x - X, z - Z) > 40) {
      X = x;
      Z = z;
      L = RASTA.list.filter(o => o.y < CURB * 0.5 && Math.abs(o.x - x) + Math.abs(o.z - z) < 330);
    }
    for (const q of L) {
      const o = TR.road[TR.roadN] || (TR.road[TR.roadN] = { x: 0, z: 0, r: 0, hl: 0 });
      TR.roadN++;
      o.x = q.x;
      o.z = q.z;
      o.r = q.hd + 0.1;
      o.hl = q.hw;
    }
  };
}
