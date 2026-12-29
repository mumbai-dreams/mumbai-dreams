/* ============================================================
   14q  HAWKERS AND THE TIDE: sellers who go from window to window while the light is red and are back on the kerb before it changes;
        office people who stream out of the big stations in the morning and back into them in the evening
   ============================================================ */
HOLD.sellA = {
  fr: 1,
  fl: 1,
  p: c => {
    Rh(c, -0.2, 1.06 + 0.015 * sn(c, 2.1), 0.3, -0.8, -0.9, -0.2);
    hangArm(c, 1);
  },
};
HOLD.sellB = {
  fr: 1,
  fl: 1,
  p: c => {
    const s = 0.5 - 0.5 * Math.cos(wv(c, 2.6) * TAU);
    Rh(c, lerp(-0.19, -0.1, s), lerp(1.16, 1.25, s), lerp(0.38, 0.5, s), -0.8, -0.8, -0.2);
    hangArm(c, 1);
  },
};
HOLD.sellC = {
  fr: 1,
  fl: 1,
  p: c => {
    Rh(c, -0.2, 1.05 + 0.015 * sn(c, 2.1), 0.3, -0.8, -0.9, -0.2);
    Lh(c, 0.215, 1.1, 0.25, 0.9, -0.8, -0.2);
  },
};
HOLD.sellD = {
  fr: 1,
  fl: 1,
  p: c => {
    const s = 0.5 - 0.5 * Math.cos(wv(c, 2.6) * TAU);
    Rh(c, lerp(-0.19, -0.1, s), lerp(1.16, 1.25, s), lerp(0.38, 0.5, s), -0.8, -0.8, -0.2);
    Lh(c, 0.215, 1.12, 0.27, 0.9, -0.8, -0.2);
  },
};
HOLD.sellP = {
  fr: 1,
  p: c => {
    Rh(c, -0.215, 1.1, 0.22, -0.8, -0.9, -0.2);
  },
};
HOLD.sellT = {
  fr: 1,
  fl: 1,
  p: c => {
    const s = 0.03 * sn(c, 2.6);
    Rh(c, -0.255, 1.08 + s, 0.33, -0.8, -0.6, -0.5);
    Lh(c, 0.255, 1.08 + s, 0.33, 0.8, -0.6, -0.5);
  },
};
/* one bite after the other: from the leaf bowl to the mouth */
HOLD.eatP = {
  fr: 1,
  fl: 1,
  pre: c => {
    const s = bump(wv(c, 5) * 5 - 2.6, 1.3);
    adj(5, 1, 0, 0, 0.1 - 0.2 * s);
  },
  p: c => {
    const s = bump(wv(c, 5) * 5 - 2.6, 1.3);
    Rh(c, lerp(-0.06, -0.045, s), lerp(1.16, 1.525, s), lerp(0.3, 0.165, s), -0.9, -0.8, 0);
    Lh(c, 0.11, 1.12, 0.27, 0.9, -0.8, -0.1);
  },
};
for (const k of ['sellA', 'sellB', 'sellC', 'sellD', 'sellP', 'sellT', 'eatP']) SEATH.add(k); /* one quiet clip under them all */
/* what they sell: bulk on the arm, one piece in the hand, how it is held on the way and at the window */
const HGOODS = {
  roses: {
    role: 'flowers',
    g: ['rosesH', 'rose1'],
    w: 'sellC',
    a: 'sellD',
    n: 'a red rose',
    rs: 20,
    f: 1,
    say: ['Rose for madam, saheb? Twenty rupees. Peace at home, one full day.', 'Fresh rose! It was still sleeping an hour ago.'],
  },
  gajra: {
    role: 'flowers',
    g: ['gajraH', 'gajra1'],
    w: 'sellC',
    a: 'sellD',
    n: 'a jasmine gajra',
    rs: 15,
    f: 1,
    say: ['Gajra! Hang it on the mirror, the whole taxi will smell of a wedding.', 'Fresh jasmine, fifteen rupees only!'],
  },
  pinw: {
    role: 'balloon',
    g: ['pinwH'],
    w: 'sellP',
    a: 'sellP',
    n: 'a pinwheel',
    rs: 25,
    say: ['Pinwheel, saheb! Runs on wind, no petrol, no permit.', 'One for the dashboard? When it turns, you are moving.'],
  },
  tissue: {
    role: 'vendor',
    g: ['tissueH'],
    w: 'tray',
    a: 'sellT',
    n: 'a box of tissues',
    rs: 40,
    say: ['Tissue box, boss! In this heat you need two.', 'Forty rupees, a hundred sheets, no crying.'],
  },
  books: {
    role: 'news',
    g: ['booksH'],
    w: 'tray',
    a: 'sellT',
    n: 'a paperback',
    rs: 90,
    say: ['New book, saheb! At this signal you can finish one chapter.', 'Best-seller! The ending is very good. I will not tell.'],
  },
  water: {
    role: 'vendor',
    g: ['waterH', 'water1'],
    w: 'sellA',
    a: 'sellB',
    n: 'a cold bottle of water',
    rs: 20,
    max: 0.15,
    say: ['Thanda paani! Twenty rupees!', 'Cold water, boss? The signal is long.'],
  },
  shade: {
    role: 'vendor',
    g: ['shadeH'],
    w: 'sellA',
    a: 'sellB',
    n: 'a sun shade',
    rs: 120,
    day: 1,
    max: 0.1,
    say: ['Sun shade! Your steering will thank you.'],
  },
  umbs: {
    role: 'vendor',
    g: ['umbsH', 'umb1'],
    w: 'sellA',
    a: 'sellB',
    n: 'an umbrella',
    rs: 150,
    min: 0.12,
    say: ['Chhatri, saheb? The sky is asking for it.', 'Umbrella! Opens every time, closes sometimes.'],
  },
};
ROLE.hawker = R => {
  const o = R.b(0.26) ? ROLE.suit(R) : R.b(0.3) ? ROLE.labour(R) : ROLE.man(R);
  o.g = o.g.filter(q => !q[4] && q[0] !== 'pack');
  o.hold = o.hs = null;
  o.phone = 0;
  o.bag = null;
  o.pace = [1.35, 1.6];
  return o;
};
const HAWK = { list: [], t: 0, win: null, C: 0.4 };
/* a street's own measure: s metres towards the light, o metres to the left of the middle */
const hawkAt = (a, s, o, r) => laneAt(a.e, a.d, clamp(s, 0, a.e.len), o, r),
  _hk = {},
  _hl = {};
function hawkSO(a, x, z, s0) {
  let s = s0;
  for (let i = 0; i < 3; i++) {
    hawkAt(a, s, 0, _hl);
    s = clamp(s + (x - _hl.x) * _hl.dx + (z - _hl.z) * _hl.dz, 0, a.e.len);
  }
  hawkAt(a, s, 0, _hl);
  return [s, (x - _hl.x) * _hl.dz - (z - _hl.z) * _hl.dx];
}
/* who is standing at this light: vehicle, where, how big */
function lightQueue(a) {
  const L = [],
    stop = a.e.len - a.back;
  for (const v of VEHS) {
    if (v.gone || Math.abs(v.v || 0) > 0.5) continue;
    let s, o;
    if (v === PL.on) {
      if (Math.abs(v.x - PL.x) > 1) continue;
      hawkAt(a, stop, 0, _hk);
      if (hyp(v.x - _hk.x, v.z - _hk.z) > 60) continue;
      [s, o] = hawkSO(a, v.x, v.z, stop - 12);
      hawkAt(a, s, 0, _hk);
      if (Math.abs(o) > a.e.hw + 0.5 || Math.sin(v.yaw) * _hk.dx + Math.cos(v.yaw) * _hk.dz < 0.6) continue;
    } else if (v.e === a.e && v.d === a.d && v.ai === 'lane') {
      s = v.s;
      o = v.off;
    } else continue;
    if (s > stop + 4 || s < stop - 50) continue;
    L.push({ v, s, o, hw: v.S.hw, hl: v.S.hl });
  }
  return L;
}
/* the shortest way between the cars on a fine net of squares; null if there is none */
function hawkPath(a, Lq, s0, o0, s1, o1) {
  const C = HAWK.C,
    stop = a.e.len - a.back,
    sa = stop - 52,
    oa = -a.e.hw,
    W = Math.ceil(58 / C),
    H = Math.ceil((a.e.hw * 2 + 1.5) / C),
    n = W * H,
    B = HAWK.B && HAWK.B.length >= n ? HAWK.B : (HAWK.B = new Uint8Array(n)),
    F = HAWK.F && HAWK.F.length >= n ? HAWK.F : (HAWK.F = new Int32Array(n)),
    Qe = HAWK.Q && HAWK.Q.length >= n ? HAWK.Q : (HAWK.Q = new Int32Array(n)),
    ix = (s, o) => {
      const i = Math.floor((s - sa) / C),
        j = Math.floor((o - oa) / C);
      return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i;
    };
  B.fill(0, 0, n);
  F.fill(-1, 0, n);
  const r = 0.25;
  for (const q of Lq) {
    const i0 = Math.max(0, Math.ceil((q.s - q.hl - r - sa) / C - 0.5)),
      i1 = Math.min(W - 1, Math.floor((q.s + q.hl + r - sa) / C - 0.5)),
      j0 = Math.max(0, Math.ceil((q.o - q.hw - r - oa) / C - 0.5)),
      j1 = Math.min(H - 1, Math.floor((q.o + q.hw + r - oa) / C - 0.5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) B[j * W + i] = 1;
  }
  /* kerb side: posts, trees and stalls */ for (let j = Math.floor((a.e.hw - 0.3 - oa) / C); j < H; j++)
    for (let i = 0; i < W; i++) {
      hawkAt(a, sa + (i + 0.5) * C, oa + (j + 0.5) * C, _hl);
      if (blockedAt(_hl.x, _hl.z, 0.22)) B[j * W + i] = 1;
    }
  const A = ix(s0, o0),
    Z = ix(s1, o1);
  if (A < 0 || Z < 0) return null;
  B[A] = B[Z] = 0;
  let h = 0,
    t = 0;
  Qe[t++] = Z;
  F[Z] = Z;
  while (h < t) {
    const k = Qe[h++];
    if (k === A) break;
    const i = k % W,
      j = (k - i) / W;
    for (let q = 0; q < 8; q++) {
      const di = q < 4 ? [1, -1, 0, 0][q] : [1, 1, -1, -1][q - 4],
        dj = q < 4 ? [0, 0, 1, -1][q] : [1, -1, 1, -1][q - 4],
        x = i + di,
        y = j + dj;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const m = y * W + x;
      if (B[m] || F[m] >= 0 || (q > 3 && (B[j * W + x] || B[y * W + i]))) continue;
      F[m] = k;
      Qe[t++] = m;
    }
  }
  if (F[A] < 0) return null;
  const P = [];
  for (let k = A, g = 0; g < 900; g++) {
    const i = k % W,
      j = (k - i) / W;
    P.push([sa + (i + 0.5) * C, oa + (j + 0.5) * C]);
    if (k === Z) break;
    k = F[k];
  }
  P[P.length - 1] = [s1, o1];
  /* pull the string tight */ const free = (p, q) => {
      const d = hyp(q[0] - p[0], q[1] - p[1]),
        m = Math.ceil(d / (C * 0.5));
      for (let i = 1; i < m; i++) {
        const k = ix(lerp(p[0], q[0], i / m), lerp(p[1], q[1], i / m));
        if (k < 0 || B[k]) return false;
      }
      return true;
    },
    O = [P[0]];
  let c = 0;
  while (c < P.length - 1) {
    let b = c + 1;
    for (let k = P.length - 1; k > b; k--)
      if (free(P[c], P[k])) {
        b = k;
        break;
      }
    O.push(P[b]);
    c = b;
  }
  let len = 0;
  for (let i = 1; i < O.length; i++) len += hyp(O[i][0] - O[i - 1][0], O[i][1] - O[i - 1][1]);
  O.len = len;
  return O;
}
const HAWKNOT = new Set(['bus', 'truck', 'police', 'cycle', 'handcart', 'ambulance']);
/* the next window: yours first, else the nearest one he can reach in time */
function hawkTarget(p, h, Lq, left) {
  const a = h.a;
  let best = null,
    bs = 1e9;
  for (const q of Lq) {
    const v = q.v;
    if (HAWKNOT.has(v.type) || (!v.driver && v !== PL.on) || h.seen.has(v.id) || v.at) continue;
    const z = v.S.drv ? v.S.drv[2] + 0.22 : 0;
    for (const sd of [1, -1]) {
      const s = q.s + z,
        o = q.o + sd * (q.hw + 0.44);
      if (o > a.e.hw + 0.9 || o < -a.e.hw + 0.3) continue;
      if (Lq.some(u => u !== q && Math.abs(u.s - s) < u.hl + 0.28 && Math.abs(u.o - o) < u.hw + 0.28)) continue;
      const c = Math.abs(s - h.s) + Math.abs(o - h.o) * 1.6 - (v === PL.on ? 60 : 0) + (sd < 0 ? 2 : 0);
      if (c < bs) {
        bs = c;
        best = { v, s, o, sd };
      }
    }
  }
  if (!best) return null;
  const P = hawkPath(a, Lq, h.s, h.o, best.s, best.o);
  if (!P) {
    h.seen.add(best.v.id);
    return null;
  }
  const back = Math.abs(best.s - h.hs) + Math.abs(best.o - h.ho) + 2;
  if (P.len / 1.5 + 2.6 + back / 1.8 + 1.5 > left) return null;
  best.P = P;
  return best;
}
/* along the points of the way, in the street's measure; the push of cars and people is taken over */
function hawkWalk(p, h, dt, v) {
  const P = h.P,
    a = h.a;
  if (!P || h.i >= P.length) {
    p.sp = damp(p.sp, 0, 9, dt);
    if (p.sp < 0.05) {
      p.sp = 0;
      p.st = 'idle';
    }
    return true;
  }
  const t = P[h.i],
    ds = t[0] - h.s,
    do_ = t[1] - h.o,
    d = hyp(ds, do_),
    last = h.i === P.length - 1;
  if (d < (last ? 0.1 : 0.28)) {
    h.i++;
    return h.i >= P.length;
  }
  p.sp = damp(p.sp, last ? Math.min(v, 0.35 + d * 2) : v, 6, dt);
  const m = Math.min(d, p.sp * dt);
  h.s += (ds / d) * m;
  h.o += (do_ / d) * m;
  hawkAt(a, h.s, h.o, _hk);
  const x = (p.x = _hk.x),
    z = (p.z = _hk.z);
  apart(p, 0.4);
  pushVeh(p, 0.22);
  pushOut(p, 0.2);
  const ex = p.x - x,
    ez = p.z - z;
  if (ex || ez) {
    h.s += clamp(ex * _hk.dx + ez * _hk.dz, -0.1, 0.1);
    h.o += clamp(ex * _hk.dz - ez * _hk.dx, -0.1, 0.1);
    if ((h.jam += dt) > 2.5) {
      h.jam = 0;
      h.i = P.length;
      return true;
    }
  } else h.jam = 0;
  p.yaw = dampA(p.yaw, Math.atan2(_hk.dx * ds + _hk.dz * do_, _hk.dz * ds - _hk.dx * do_), 9, dt);
  p.st = 'walk';
  const g = groundAt(p.x, p.z, p.y + 0.3);
  if (g > -1) p.y = damp(p.y, g, 14, dt);
  p.onWalk = h.o > a.e.hw + 0.12;
  return false;
}
function hawkBrain(p, dt) {
  const h = p.hawk;
  if (p.st === 'down' || p.mode === 'flee' || p.cross) {
    pedAI(p, dt);
    if (p.cross || p.st === 'down') return;
    if (p.mode === 'flee' || p.fled) {
      hawkFree(p);
      return;
    }
    if (h.k === 'run') {
      h.k = 'home';
      [h.s, h.o] = hawkSO(h.a, p.x, p.z, h.hs);
      h.P = [[h.hs, h.ho]];
      h.i = 0;
      p.mode = 'stay';
    }
    return;
  }
  if (p.hold) return;
  if (p.stun > 0) {
    p.stun -= dt;
    return;
  }
  const a = h.a,
    G = HGOODS[h.g],
    st = sigState(a.J, a.ph),
    left = st === 0 ? sigRed(a.J, a.ph) : 0,
    near = Math.abs(p.x - camera.position.x) + Math.abs(p.z - camera.position.z) < 70;
  if (!near && (FN + p.id) % 3) {
    h.dt = (h.dt || 0) + dt;
    return;
  }
  if (h.dt) {
    dt = Math.min(dt + h.dt, 0.2);
    h.dt = 0;
  }
  h.t -= dt;
  switch (h.k) {
    case 'home': {
      const there = hawkWalk(p, h, dt, 1.4);
      p.ho = G.w;
      if (!there) return;
      hawkAt(a, h.s, 0, _hk);
      const d = hyp(PL.x - p.x, PL.z - p.z),
        y =
          !PL.on && d < 3
            ? Math.atan2(PL.x - p.x, PL.z - p.z)
            : Math.atan2(_hk.x - p.x, _hk.z - p.z) + 0.5 * Math.sin(p.id + GAME.t * 0.11);
      p.yaw = dampA(p.yaw, y, 3, dt);
      p.st = !PL.on && d < 2.4 ? 'talk' : 'idle';
      if (h.t > 0) return;
      h.t = 0.6;
      if (left < 9 || left > 90) {
        h.seen.clear();
        return;
      }
      const Lq = lightQueue(a);
      if (!Lq.length) return;
      const T = hawkTarget(p, h, Lq, left);
      if (T) {
        h.T = T;
        h.P = T.P;
        h.i = 0;
        h.jam = 0;
        h.k = 'go';
      }
      return;
    }
    case 'go': {
      const v = h.T.v,
        off = v.gone || Math.abs(v.v || 0) > 0.6;
      if (off || left < 3) {
        hawkHome(p, h, left);
        return;
      }
      p.ho = G.w;
      if (hawkWalk(p, h, dt, 1.5)) {
        h.k = 'sell';
        h.t = 2.4 + rng() * 2.2 + (v === PL.on ? 3.5 : 0);
        h.buy = v !== PL.on && rng() < 0.28;
        h.seen.add(v.id);
        if (v === PL.on) {
          HAWK.win = { p, v, t: 0 };
          UI.say(G.role === 'flowers' ? 'Flower seller' : 'Hawker', G.say[Math.floor(rng() * G.say.length)], 3.4);
        } else setFace(p, 'friendly', 4);
      }
      return;
    }
    case 'sell': {
      const v = h.T.v,
        go = v.gone || Math.abs(v.v || 0) > 0.5;
      p.sp = 0;
      p.st = 'idle';
      p.yaw = dampA(p.yaw, Math.atan2(v.x - p.x, v.z - p.z), 7, dt);
      p.ho = G.a;
      if (h.buy && h.t < 1.2) {
        h.buy = false;
        setFace(p, 'laugh', 3);
        h.sold = (h.sold || 0) + 1;
      }
      const back = (Math.abs(h.s - h.hs) + Math.abs(h.o - h.ho) + 2) / 1.8 + 1.2;
      if (go || h.t < 0 || left < back) {
        if (HAWK.win && HAWK.win.p === p) HAWK.win = null;
        if (!go && left > back + 6) {
          const T = hawkTarget(p, h, lightQueue(a), left);
          if (T) {
            h.T = T;
            h.P = T.P;
            h.i = 0;
            h.k = 'go';
            return;
          }
        }
        hawkHome(p, h, left);
      }
      return;
    }
    case 'back':
      p.ho = G.w;
      if (left < 0.5 && !p.onWalk) {
        hawkRun(p, h);
        return;
      }
      if (hawkWalk(p, h, dt, left < 6 ? 2.6 : 1.7)) {
        if (Math.abs(h.o - h.ho) + Math.abs(h.s - h.hs) > 1) {
          if (left > 0.5) hawkHome(p, h, left);
          else hawkRun(p, h);
          return;
        }
        h.k = 'home';
        h.t = 1;
      }
      return;
    default:
      h.k = 'home';
  }
}
function hawkHome(p, h, left) {
  if (HAWK.win && HAWK.win.p === p) HAWK.win = null;
  const P = left > 1 ? hawkPath(h.a, lightQueue(h.a), h.s, h.o, h.hs, h.ho) : null;
  if (!P) {
    hawkRun(p, h);
    return;
  }
  h.P = P;
  h.i = 0;
  h.jam = 0;
  h.k = 'back';
}
/* the light has changed too soon: across like everybody else, with an eye on the cars */
function hawkRun(p, h) {
  p.ho = HGOODS[h.g].w;
  if (p.onWalk) {
    h.k = 'home';
    [h.s, h.o] = hawkSO(h.a, p.x, p.z, h.hs);
    h.P = [[h.hs, h.ho]];
    h.i = 0;
    h.jam = 0;
    return;
  }
  hawkAt(h.a, h.s, h.ho, _hk);
  h.k = 'run';
  p.cross = true;
  p.cx = _hk.x;
  p.cz = _hk.z;
  p.cb = h.b;
  p.csp = 1.9;
  p.ct2 = 0;
}
/* frightened away or sent off: from now on somebody like the others */
function hawkFree(p) {
  const i = HAWK.list.indexOf(p);
  if (i >= 0) HAWK.list.splice(i, 1);
  if (HAWK.win && HAWK.win.p === p) HAWK.win = null;
  p.hawk = null;
  p.brain = null;
  p.keep = false;
  p.ho = null;
  p.cr = 1;
  p.tk = undefined;
  if (p.mode === 'stay') p.mode = 'walk';
}
function hawkMake(a, first) {
  const e = a.e,
    stop = e.len - a.back;
  for (let q = 0; q < 9; q++) {
    const s = stop - 1.5 - q * 1.6 - rng();
    if (s < 6) break;
    const o = e.hw + 0.75;
    hawkAt(a, s, o, _hk);
    const x = _hk.x,
      z = _hk.z,
      b = blockAt(x, z);
    if (b < 0 || b >= medOff || MAP.btype[b] === 1 || blockedAt(x, z, 0.3) || crowded(x, z, 0.6)) continue;
    const d = hyp(x - camera.position.x, z - camera.position.z);
    if (!first && !goneFrom(x, z, d)) return null;
    const rain = WX.rain,
      day = hourNow() > 9 && hourNow() < 17.5,
      L = Object.keys(HGOODS).filter(k => {
        const G = HGOODS[k];
        return (
          rain >= (G.min || 0) && rain <= (G.max ?? 1) && (!G.day || day) && !HAWK.list.some(u => u.hawk.g === k && u.hawk.a.J === a.J)
        );
      });
    if (!L.length) return null;
    const g = rain > 0.3 && rng() < 0.6 && L.includes('umbs') ? 'umbs' : L[Math.floor(rng() * L.length)],
      G = HGOODS[g],
      R = RNG(rng() * 1e9),
      p = person(R, 'hawker', x, CURB, z, 0);
    p.role = p.o.role = G.role;
    p.ub = null;
    p.o.umb = null;
    p.cr = 0;
    p.b = b;
    p.mode = 'stay';
    p.st = 'idle';
    p.keep = true;
    p.fix = 1;
    p.onWalk = true;
    p.tm = 1e9;
    p.dir = 1;
    if (rain > 0.3 && !p.o.coat) coatOn(p, R);
    for (const n of G.g) p.o.g.push([n, null, null, 0, true]);
    p.o.hold = G.w;
    p.ho = G.w;
    p.hawk = { a, g, k: 'home', s, o, hs: s, ho: o, b, t: 1 + rng() * 2, seen: new Set(), P: null, i: 0, jam: 0 };
    p.brain = hawkBrain;
    HAWK.list.push(p);
    return addPed(p);
  }
  return null;
}
/* once a second: which lights near you have their sellers */
HOOK.sim.push(dt => {
  for (const p of HAWK.list)
    if (!p.brain && p.hawk && p.st !== 'down' && p.mode !== 'flee') {
      p.brain = hawkBrain;
      p.mode = 'stay';
    }
  if (HAWK.win && (HAWK.win.v !== PL.on || HAWK.win.p.gone)) HAWK.win = null;
  if ((HAWK.t -= dt) > 0) return;
  HAWK.t = 1;
  const cx = camera.position.x,
    cz = camera.position.z,
    h = hourNow(),
    max = h > 7.5 && h < 23 ? [1, 2, 4, 6][Q.level] : 0;
  for (let i = HAWK.list.length - 1; i >= 0; i--) {
    const p = HAWK.list[i],
      d = hyp(p.x - cx, p.z - cz);
    if (p.gone || d > 165 || ((!max || HAWK.list.length > max) && d > 60 && goneFrom(p.x, p.z, d))) {
      p.gone = 1;
      HAWK.list.splice(i, 1);
    }
  }
  if (HAWK.list.length >= max) return;
  const near = [];
  for (const J of SIG.J) {
    const d = hyp(J.x - cx, J.z - cz);
    if (d < 145) near.push([d, J]);
  }
  near.sort((p, q) => p[0] - q[0]);
  for (const [, J] of near) {
    let n = 0;
    for (const p of HAWK.list) if (p.hawk.a.J === J) n++;
    if (n >= (hash(J.i * 13 + 5) < 0.2 ? 0 : J.w > 7 ? 2 : 1)) continue;
    const A = J.A.filter(a => a.e.len > 44 && a.e.cls < 3 && !HAWK.list.some(p => p.hawk.a === a));
    if (!A.length) continue;
    if (hawkMake(A[Math.floor(rng() * A.length)], HAWK.fresh) && (!HAWK.fresh || HAWK.list.length >= max)) break;
  }
  HAWK.fresh = false;
});
{
  const f = populate;
  populate = function (px, pz, dt, cF, first) {
    if (first) {
      for (const p of HAWK.list) p.gone = 1;
      HAWK.list.length = 0;
      HAWK.win = null;
      HAWK.fresh = true;
      HAWK.t = 0;
    }
    f(px, pz, dt, cF, first);
  };
}
/* at your window */
HOOK.act.push(() => {
  const W = HAWK.win;
  if (!W || !PL.on || W.v !== PL.on || GAME.war || (W.p.hawk.soldT || 0) > GAME.t) return null;
  const G = HGOODS[W.p.hawk.g];
  return {
    txt: 'Buy ' + G.n + '  ₹' + G.rs,
    fn: () => {
      const h = W.p.hawk;
      if ((h.soldT || 0) > GAME.t) return;
      if (PL.money < G.rs) {
        UI.say('Hawker', 'Next signal, boss. Next signal.', 2.4);
        setFace(W.p, 'tired', 3);
        h.t = 0.3;
        return;
      }
      h.soldT = GAME.t + 45;
      PL.money -= G.rs;
      SND.jingle('money');
      setFace(W.p, 'laugh', 5);
      h.t = Math.min(h.t, 1.4);
      if (h.g === 'water') {
        PL.hp = Math.min(100, PL.hp + 12);
        PL.st = 100;
      } else if (G.f && typeof respect === 'function' && !h.kind) {
        h.kind = 1;
        respect(1);
      }
      UI.say(
        G.role === 'flowers' ? 'Flower seller' : 'Hawker',
        ['Khush raho, saheb! Green light, go, go!', 'Boni ho gayi! Drive slowly.', 'Thank you, boss. May every signal be green for you.'][
          Math.floor(rng() * 3)
        ],
        2.8,
      );
    },
  };
});

/* ---------- the tide at the big stations. + towards the trains, - away from them ---------- */
const TIDE = { S: null, h: -9, k: 0 };
function tideAt(x, z) {
  if (!TIDE.S) {
    TIDE.S = [
      [1062, -516, 190],
      [LMK.churchgate ? LMK.churchgate.x : 258, LMK.churchgate ? LMK.churchgate.z : 120, 170],
    ];
  }
  const h = hourNow();
  if (h !== TIDE.h) {
    TIDE.h = h;
    TIDE.k = smooth(16.2, 17.6, h) * (1 - smooth(20.4, 21.8, h)) - smooth(7, 8.2, h) * (1 - smooth(10.8, 12, h));
  }
  if (Math.abs(TIDE.k) < 0.05) return null;
  for (const s of TIDE.S) {
    const d = hyp(s[0] - x, s[1] - z);
    if (d < s[2] && d > 14) {
      TIDE.x = s[0];
      TIDE.z = s[1];
      return TIDE;
    }
  }
  return null;
}
/* which way along the kerb: 1 or -1. tx, tz: where the kerb runs */
function tideDir(R, x, z, tx, tz) {
  const T = tideAt(x, z);
  if (!T) return R.b(0.5) ? 1 : -1;
  const s = tx * (T.x - x) + tz * (T.z - z) > 0 ? 1 : -1;
  return R.b(0.5 + 0.43 * T.k * s) ? 1 : -1;
}
/* whoever has reached the station in the evening has gone in, as soon as nobody looks */
let tideT = 0;
HOOK.sim.push(dt => {
  if ((tideT -= dt) > 0) return;
  tideT = 0.8;
  if (!(TIDE.k > 0.3)) return;
  for (const p of PEDS) {
    if (!p.cr || p.mode !== 'walk' || p.keep || p.cross) continue;
    const T = tideAt(p.x, p.z);
    if (T && hyp(T.x - p.x, T.z - p.z) < 46 && goneFrom(p.x, p.z, hyp(p.x - camera.position.x, p.z - camera.position.z)) && rng() < 0.4)
      p.gone = 1;
  }
});
