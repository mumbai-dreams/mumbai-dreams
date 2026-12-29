/* ============================================================
   14m  PEOPLE OF THE RAILWAY: who waits, who gets in and out, who rides, who works here; the voice from the loudspeaker; what the track does to the careless
        On a platform people live in line coordinates (s, o) like everything else there; in a coach they live in the coach's own frame and travel with it
   ============================================================ */
const RF = {
  S: null,
  P: [],
  pool: [],
  riders: 0,
  slot: new Map(),
  fix: [],
  fixS: null,
  t: 0,
  R: RNG(8128),
  said: new Map(),
  warn: 0,
  ticket: null,
  max: [26, 54, 88, 130],
  ride: [36, 90, 170, 280],
};
/* hands on the straps, on the post in the doorway, on the edge of a rack */
HOLD.grip = { fr: 1, p: c => Rh(c, -0.17, 1.8 + 0.012 * sn(c, 2.6), 0.1, -1, -0.35, 0.1) };
HOLD.gripL = { fl: 1, p: c => Lh(c, 0.17, 1.8 + 0.012 * sn(c, 2.6), 0.1, 1, -0.35, 0.1) };
HOLD.post = {
  fr: 1,
  p: c => {
    Rh(c, -0.3, 1.42, 0.16, -1, -0.6, -0.3);
    hangArm(c, 1);
  },
};
/* ---------- the way out of every platform, as points [s, o] ending on the pavement ---------- */
function wayOutOf(S, P) {
  const L = S.L,
    m = s => (P.l(s) + P.r(s)) / 2,
    W = [];
  if (S.kind === 'cut') {
    const f = S.flights.find(q => q[3] === P),
      c = (f[0] + f[1]) / 2,
      b = S.conc[1],
      E = L.E(b);
    W.push([b + 12.6, c], [b + 9.9, c], [b - 1.0, c]);
    if (S.id === 'ML') W.push([1221.4, E - 4], [1221.4, E + 3.4]);
    else W.push([1052, 4.0], [1042, 4.4], [1037.4, 4.4]);
  } else if (S.id === 'CG') {
    const g = m(30) < 0 ? -1 : 1;
    W.push([23.4, m(27)], [18, g * 17.6], [18, g * 24.6]);
  } else if (S.id === 'CS') {
    const e = m(8) > 4;
    W.push([1.8, m(5)], e ? [-16, 29] : [-13, -28], e ? [-16, 37.4] : [-13, -37.4]);
  } else {
    const F = S.flights,
      c = i => (F[i][0] + F[i][1]) / 2,
      i = S.plat.indexOf(P),
      f = S.fob,
      E = L.E(f),
      w = L.L(f);
    if (i === 0) W.push([f - 7, w + 3.2], [f - 7, w - 4.4]);
    else {
      if (i === 1)
        W.push([f - 15.9, c(1)], [f - 13.8, c(1)], [f, c(1)], [f, c(2)], [f + 13.8, c(2)], [f + 15.9, c(2)], [f + 15.9, E - 3.3]);
      W.push([f - 3.4, E - 3.3], [f - 3.75, E - 1.4], [f - 3.75, E + 4.8]);
    }
  }
  return W;
}
for (const S of STN) for (const P of S.plat) P.out = wayOutOf(S, P);
/* the edges people wait at: { S, P, sd: -1 track on the left hand (smaller o), pf, tk } */
const PEDGE = [];
for (const S of STN)
  for (const P of S.plat) {
    if (P.eL && P.nl) PEDGE.push({ S, P, sd: -1, pf: P.nl });
    if (P.eR && P.nr) PEDGE.push({ S, P, sd: 1, pf: P.nr });
  }
for (let i = PEDGE.length - 1; i >= 0; i--) {
  const e = PEDGE[i];
  if (!Object.values(SVC).some(v => v.k === e.S.k && (e.S.kind !== 'term' ? true : v.pf.includes(e.pf)))) PEDGE.splice(i, 1);
} /* sidings have no passengers */
const edgeO = (e, s) => (e.sd < 0 ? e.P.l(s) : e.P.r(s)),
  trackOf = e => {
    if (e.tp === undefined) {
      const S = e.S,
        n = Object.keys(S.tracks).find(t => S.tracks[t] === e.pf),
        m = (S.s0 + S.s1) / 2;
      e.tp = null;
      for (const k in SVC)
        if (SVC[k].k === S.k && !e.tp)
          for (const D of [SVC[k].up, SVC[k].dn])
            for (const q in D)
              if (!e.tp && Math.abs(D[q].P.f(m) - S.L.T[n](m)) < 0.3) {
                e.tp = D[q].P;
                e.tx = e.tp.d(S.stop);
              }
    }
    return e.tp;
  },
  /* where door i of coach c stands: metres along the very track, which in a curve is longer or shorter than the line's own s */
  doorS = (e, c, i) => {
    const m = e.S.fm,
      d = (c + 0.5) * m.COLEN + m.DOORZ[i],
      P = trackOf(e);
    return P ? P.s(e.tx + d) : e.S.stop + d;
  };
/* who is about: a mixture that follows the clock */
function railRole(R, h, cls) {
  const day = h > 9.6 && h < 12.6,
    rushy = rush(h) === 1;
  if (cls === 'L') return R.p(['officeF', 'officeF', 'saree', 'suit', 'studentF', 'modern', 'hijab', 'suit']);
  if (cls === 'F') return R.p(['office', 'office', 'officeF', 'suit', 'uncle', 'office']);
  const k = R();
  if (day && k < 0.1) return 'dabbawala';
  if (rushy)
    return R.p([
      'office',
      'office',
      'officeF',
      'man',
      'man',
      'student',
      'studentF',
      'saree',
      'suit',
      'uncle',
      'kurta',
      'burqa',
      'sardar',
      'labour',
    ]);
  return R.p([
    'man',
    'man',
    'student',
    'studentF',
    'saree',
    'suit',
    'uncle',
    'kurta',
    'ajoba',
    'aaji',
    'modern',
    'office',
    'labour',
    'hijab',
    'sardar',
    'koli',
  ]);
}
const LOADED = new Set(['crate', 'head1', 'case2', 'tray', 'garland', 'staff']);
function folk(R, role, x, y, z, yaw) {
  const p = newPerson(R, role, x, y, z, yaw);
  p.keep = true;
  p.onWalk = true;
  p.mode = 'stay';
  p.st = 'idle';
  p.hp = 30;
  p.dir = 1;
  p.ins = 1.3;
  p.wsp = 1.2;
  p.b = 0;
  p.tm = 1e9;
  p.fix = 1;
  p.noUmb = 1;
  return p;
}
/* ---------- places in a coach: seats, then the doorways, the space behind them, the aisle. [x, z, yaw, kind 0 seat 1 door 2 lobby 3 aisle] ---------- */
const CSPOT = [];
{
  for (const [z, d] of BENCH)
    for (const s of [-1, 1]) for (const x of [SEATX[2], SEATX[0], SEATX[1]]) CSPOT.push([s * x, z + d * 0.2, d > 0 ? 0 : PI, 0]);
  for (const z of DOORZ) for (const s of [-1, 1]) for (const d of [-1, 1]) CSPOT.push([s * 1.24, z + d * 0.4, s * (PI / 2 - d * 0.35), 1]);
  for (const z of DOORZ)
    for (const x of [-0.78, -0.26, 0.26, 0.78]) for (const d of [-1, 1]) CSPOT.push([x, z + d * 0.3, hash(x * 9 + z * 3 + d) * TAU, 2]);
  for (let i = 0; i < 30; i++) {
    const z = -9.3 + i * 0.62;
    if (DOORZ.some(q => Math.abs(q - z) < DW + 0.1)) continue;
    CSPOT.push([i & 1 ? 0.2 : -0.2, z, ((i & 1 ? 1 : -1) * PI) / 2 + (hash(i) - 0.5) * 0.5, 3]);
  }
}
/* a seated body rests .46 below what it sits on */
const spotY = (k, fm) => (k === 0 ? fm.FY + fm.seatH - 0.46 : fm.FY + 0.004);
const coachWorld = (F, x, y, z, p, yaw) => {
  p.x = F[0] * x + F[4] * y + F[8] * z + F[12];
  p.y = F[1] * x + F[5] * y + F[9] * z + F[13];
  p.z = F[2] * x + F[6] * y + F[10] * z + F[14];
  p.yaw = Math.atan2(F[8], F[10]) + yaw;
  return p;
};
/* ---------- riders: made when a coach comes near, dropped when it is gone ---------- */
function coachFolk(u, c, n) {
  const { CSPOT, RAKE, RCLS } = u.S.fm,
    all = u.folk || (u.folk = []);
  let L = all[c];
  if (!L) {
    const R = RNG(u.id * 131 + c * 17 + 5);
    L = all[c] = { p: [], R, order: null, used: new Set(), t0: TT.t };
    const t = RAKE[c],
      ok = CSPOT.map((q, i) => i).filter(i => !(t === 'C' && CSPOT[i][1] > 7.9)),
      ld = u.st && u.st.st === 2 ? u.ld : u.lu,
      w = [0, 1.0 - ld * 0.5, 0.7, 0.9 - ld * 0.2];
    L.order = ok
      .map(i => [w[CSPOT[i][3]] + R() * (0.25 + 0.5 * ld), i])
      .sort((a, b) => a[0] - b[0])
      .map(q => q[1]);
  }
  /* one or two a frame, so that nobody notices the work */ let k = 0;
  const q = u.st,
    still = q && q.v < 0.3 && u.fr[c].d < 30 && TT.t - L.t0 > 1.5;
  while (!still && L.p.length < n && k < (TT.t - L.t0 < 1.5 ? 6 : 2) && RF.riders < RF.ride[Q.level]) {
    const i = L.order.find(i => !L.used.has(i));
    if (i === undefined) break;
    L.used.add(i);
    L.p.push(rider(L.R, RCLS[c], i, null, u.S.fm));
    RF.riders++;
    k++;
  }
  return L;
}
function rider(R, cls, i, p, fm = FML) {
  const q = fm.CSPOT[i],
    h = ttHour(TT.t);
  if (!p) {
    let g = 0;
    do p = folk(R, railRole(R, h, cls), 0, 0, 0, 0);
    while (g++ < 6 && LOADED.has(p.o.hold));
  }
  p.sp = 0;
  p.lx = q[0] + (R() - 0.5) * 0.06;
  p.lz = q[1] + (R() - 0.5) * 0.08;
  p.ly = q[2] + (R() - 0.5) * (q[3] ? 0.5 : 0.12);
  p.spot = i;
  p.fm = fm;
  riderPose(p, R);
  return p;
}
function riderPose(p, R) {
  const k = (p.fm || FML).CSPOT[p.spot][3];
  p.sp = 0;
  p.ho = null;
  if (k === 0) {
    p.st = p.act = 'sit';
  } else {
    p.st = 'idle';
    p.act = null;
    if (!p.o.phone && !p.o.hold) p.ho = k === 1 ? 'post' : R() < 0.55 ? 'grip' : R() < 0.4 ? 'gripL' : R() < 0.5 ? 'fold' : null;
  }
}
function dropFolk(u) {
  if (!u.folk) return;
  for (const L of u.folk)
    if (L) {
      for (const p of L.p) {
        freePose(p);
        RF.riders--;
      }
    }
  u.folk = null;
}
/* draw them, and let those on the move walk to their places */
function drawRiders(dt) {
  if (!HUM.ready || !TRNS.m) return;
  const q = Q.level,
    near = [18, 30, 44, 60][q];
  for (const u of TT.list) {
    if (!u.on || !u.shown) {
      if (u.folk) dropFolk(u);
      continue;
    }
    const fm = u.S.fm,
      { NCO, RCLS, RAKE, CSPOT, FY } = fm,
      st = u.st,
      load = st.st === 2 || st.st === 1 ? (st.st === 1 ? clamp((TT.t - u.A - 30) / 80, 0.05, 1) * u.ld : u.ld) : u.lu,
      lead = trainEnd(u, st);
    let any = false;
    for (let c = 0; c < NCO; c++) {
      const F = u.fr && u.fr[c];
      if (!F || !(F.d < 130)) {
        const L = u.folk && u.folk[c];
        if (L) {
          for (const p of L.p) {
            freePose(p);
            RF.riders--;
          }
          u.folk[c] = null;
        }
        continue;
      }
      any = true;
      if (!F.seen) continue;
      const cl = RCLS[c],
        full = (cl === 'F' ? 34 : cl === 'D' ? 14 : 58) * load,
        n = Math.round(F.d < near ? Math.min(full, 52) : F.d < near * 2 ? Math.min(full * 0.5, 22) : Math.min(full * 0.22, 9)),
        L = coachFolk(u, c, st.st === 1 && TT.t - u.A < 60 ? 0 : n),
        M = F.d < near ? 1e9 : F.d < near * 2 ? 26 : 10;
      let m = 0;
      for (let i = L.p.length - 1; i >= 0; i--) {
        const p = L.p[i];
        if (++m > M && !p.go) continue;
        if (p.go) goInside(u, c, L, p, dt, i);
        if (p.outside) continue;
        coachWorld(F, p.lx, spotY(p.go ? 3 : CSPOT[p.spot][3], fm), p.lz, p, p.ly);
        p.gy = p.y;
        animate(p, dt);
        drawPerson(p, F.d > 42 ? 1 : 0);
      }
      /* the motorman */ if (c === lead && RAKE[c] === 'C' && F.d < 60 && fm === FML) {
        const D = u.drv || (u.drv = folk(RNG(u.id * 7 + 1), 'office', 0, 0, 0, 0));
        if (!D.set) {
          D.set = 1;
          D.o.g = [];
          D.o.bag = null;
          D.o.phone = 0;
          D.o.hs = null;
          D.o.shirt = srgb('#e8e6de');
          D.st = D.act = 'sit';
        }
        coachWorld(F, -0.46, FY + 0.5 - 0.46, 8.64, D, 0);
        D.gy = D.y;
        animate(D, dt);
        drawPerson(D, 0);
      }
    }
    if (!any && u.folk) dropFolk(u);
  }
}
/* walking inside: along the aisle, then to the place; or to a door and out */
function goInside(u, c, L, p, dt, n) {
  const { CSPOT, DOORZ } = u.S.fm,
    g = p.go;
  let tx, tz;
  if (g.k === 'out' && g.i === 2 && u.S.k === 'M' && metroDoors(u) < 0.85) {
    p.sp = 0;
    p.st = 'idle';
    return;
  }
  if (g.k === 'out') {
    if (g.t > 0) {
      g.t -= dt;
      return;
    }
    if (p.act === 'sit') {
      p.act = null;
      p.st = 'idle';
    }
    if (g.i === 0) {
      tx = 0;
      tz = Math.abs(p.lz - g.z) < 0.9 ? g.z : p.lz;
      if (Math.abs(p.lx) < 0.14) g.i = 1;
    }
    if (g.i === 1) {
      tx = 0;
      tz = g.z;
      if (Math.abs(p.lz - tz) < 0.16) g.i = 2;
    }
    if (g.i === 2) {
      tx = g.x * 1.0;
      tz = g.z;
      if (Math.abs(p.lx - tx) < 0.12) {
        leaveCoach(u, c, L, p, n);
        return;
      }
    }
  } else if (g.k === 'in') {
    const q = CSPOT[p.spot];
    if (g.i === 0) {
      tx = 0;
      tz = p.lz;
      if (Math.abs(p.lx) < 0.12) g.i = 1;
    }
    if (g.i === 1) {
      tx = 0;
      tz = q[1];
      if (Math.abs(p.lz - tz) < 0.08) g.i = 2;
    }
    if (g.i === 2) {
      tx = q[0];
      tz = q[1];
      if (hyp(p.lx - tx, p.lz - tz) < 0.07) {
        p.lx = tx;
        p.lz = tz;
        p.ly = q[2];
        p.go = null;
        riderPose(p, L.R);
        return;
      }
    }
  } else return;
  const dx = tx - p.lx,
    dz = tz - p.lz,
    d = hyp(dx, dz) || 1,
    v = Math.min(1.05, d * 3 + 0.2);
  p.lx += (dx / d) * Math.min(d, v * dt);
  p.lz += (dz / d) * Math.min(d, v * dt);
  p.sp = v;
  p.st = 'walk';
  p.act = null;
  p.ho = null;
  p.ly = dampA(p.ly, Math.atan2(dx, dz), 9, dt);
}
/* from the coach's list into the street's: across the gap and away */
function leaveCoach(u, c, L, p, n) {
  const g = p.go,
    e = g.e;
  L.p.splice(L.p.indexOf(p), 1);
  L.used.delete(p.spot);
  RF.riders--;
  {
    const c = callNow(e);
    if (!c || c.d - TT.t < u.S.fm.late) {
      if (c || u.st.v > 0.2) {
        p.go = null;
        L.p.push(p);
        L.used.add(p.spot);
        RF.riders++;
        p.go = { k: 'in', i: 0 };
        return;
      }
      freePose(p);
      return;
    }
  }
  p.go = null;
  p.L = e.S.L;
  p.S = e.S;
  railAt(p.x, p.z, 20, _fq);
  if (!_fq.L) {
    freePose(p);
    return;
  }
  p.s = _fq.s;
  p.o_ = _fq.o;
  p.px = p.x;
  p.pz = p.z;
  const R = RF.R;
  p.rf = {
    e,
    st: 'off',
    c,
    t: 0,
    path: [
      [g.s + (R() - 0.5) * 0.3, edgeO(e, g.s) - e.sd * 0.5],
      [g.s + (R() - 0.5) * 2.4, edgeO(e, g.s) - e.sd * (1.5 + R() * 0.7)],
    ].concat(outPath(e.P, g.s, R, e.sd)),
    n: 0,
  };
  p.brain = folkBrain;
  p.y = e.S.y + (e.S.k === 'M' ? 0 : FY - 0.92);
  RF.P.push(p);
  addPed(p);
}
/* who gets off here: nearest to a door first */
function sendOut(u, c, L, e, part) {
  const { DOORZ } = u.S.fm,
    F = u.fr[c],
    fl = F.flip,
    A = L.p
      .filter(p => !p.go && !p.fresh)
      .map(p => {
        let b = 0;
        for (let i = 1; i < 4; i++) if (Math.abs(DOORZ[i] - p.lz) < Math.abs(DOORZ[b] - p.lz)) b = i;
        return [Math.abs(p.lz - DOORZ[b]) + Math.abs(p.lx - e.sd * fl) * 0.4, p, b];
      })
      .sort((a, b) => a[0] - b[0]),
    n = Math.round(A.length * part),
    q = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const [, p, b] = A[i],
      z = DOORZ[b];
    p.go = { k: 'out', i: 0, t: 0.2 + q[b]++ * 0.75 + RF.R() * 0.3, z, x: e.sd * fl, e, s: doorS(e, c, fl > 0 ? b : 3 - b) };
  }
  return n;
}
/* ---------- on the platform ---------- */
const SLOTK = [
  [-1.0, 0.98],
  [1.0, 0.98],
  [-1.62, 1.12],
  [1.62, 1.12],
  [-1.15, 1.62],
  [1.15, 1.62],
  [0, 2.02],
  [-1.75, 1.85],
  [1.75, 1.85],
  [0.55, 2.35],
]; /* metres along the door from its middle, metres behind the edge */
function placeOn(p) {
  p.L.at(p.s, p.o_, _so);
  p.x = p.px = _so.x;
  p.z = p.pz = _so.z;
}
/* never past the edge, whoever pushes: true when he had to be held back */
function inEdge(p, P, m) {
  if (!P || !(p.s > P.a && p.s < P.b) || Math.abs(p.y - p.S.y) > 0.5) return false;
  const l = P.l(p.s),
    h = P.r(p.s),
    o = p.o_;
  if (o < l - 0.6 || o > h + 0.6) return false;
  p.o_ = clamp(o, l + (P.eL ? m : 0.2), h - (P.eR ? m : 0.2));
  return p.o_ !== o;
}
/* somebody has been pushed: carry the shove over into line coordinates, and never past the edge */
function resync(p) {
  const ex = p.x - p.px,
    ez = p.z - p.pz;
  if (Math.abs(ex) + Math.abs(ez) < 0.004) return;
  p.L.at(p.s, p.o_, _so);
  p.s += ex * _so.dx + ez * _so.dz;
  p.o_ += ez * _so.dx - ex * _so.dz;
  const r = p.rf;
  if (r.e && r.st !== 'board' && r.st !== 'off') inEdge(p, r.e.P, 0.42);
  placeOn(p);
}
function addWaiter(e, h, start) {
  /* start: standing there already; otherwise he comes in from the street */
  const S = e.S,
    { NCO, COLEN, RCLS, deep } = S.fm,
    R = RF.R,
    q = RF.q;
  let best = null;
  for (let t = 0; t < 14 && !best; t++) {
    const s0 = q.s + (R() + R() - 1) * 62,
      c = Math.floor((s0 - S.stop) / COLEN),
      i = Math.floor(R() * 4);
    if (c < 0 || c >= NCO) continue;
    const sd = doorS(e, c, i);
    if (sd > e.P.b - 2 || sd < e.P.a + (S.kind === 'cut' ? 13.5 : 1.5)) continue;
    for (let k = 0; k < SLOTK.length; k++) {
      const key = e.S.id + e.pf + '|' + c + '.' + i + '.' + k;
      if (RF.slot.has(key) || (k > 3 && R() < 0.5)) continue;
      const w = e.P.r(sd) - e.P.l(sd);
      if (SLOTK[k][1] > Math.min(deep, e.P.eL && e.P.eR ? w / 2 - 1.35 : w - 1.9)) continue;
      best = { key, c, i, k, sd };
      break;
    }
  }
  if (!best) return null;
  const cls = RCLS[best.c],
    role = railRole(R, h, cls),
    s = best.sd + SLOTK[best.k][0] + (R() - 0.5) * 0.16,
    o = edgeO(e, s) - e.sd * (SLOTK[best.k][1] + (R() - 0.5) * 0.1);
  const p = folk(R, role, 0, S.y, 0, 0);
  p.L = S.L;
  p.S = S;
  p.rf = { e, st: 'wait', key: best.key, c: best.c, i: best.i, s, o, t: R() * 5, all: R() < 0.84 };
  RF.slot.set(best.key, p);
  p.brain = folkBrain;
  if (start) {
    p.s = s;
    p.o_ = o;
    faceTrack(p, true);
  } else {
    const W = e.P.in || e.P.out,
      f = W.length - 1;
    p.s = W[f][0];
    p.o_ = W[f][1];
    p.rf.st = 'come';
    p.rf.path = inPath(e, s, o);
    p.rf.n = 0;
  }
  placeOn(p);
  p.y = groundAt(p.x, p.z, start ? S.y + 0.3 : (S.top ?? CURB) + 0.4);
  RF.P.push(p);
  addPed(p);
  return p;
}
const lineYaw = (L, s) => {
  L.at(s, 0, _so);
  return Math.atan2(_so.dx, _so.dz);
};
function faceTrack(p, now) {
  const e = p.rf.e,
    y = lineYaw(p.L, p.s) - (e.sd * PI) / 2 + (hash(p.id * 3.7) - 0.5) * 0.7;
  p.ky = y;
  if (now) p.yaw = y;
}
/* somebody gets off: first inside the door, then across the platform and out */
function addLeaver(e, c, i, wait) {
  const S = e.S,
    R = RF.R,
    sd = doorS(e, c, i),
    p = folk(R, railRole(R, ttHour(TT.t), RCLS[c]), 0, S.y, 0, 0);
  p.L = S.L;
  p.S = S;
  p.s = sd + (R() - 0.5) * 0.5;
  p.o_ = edgeO(e, sd) + e.sd * 1.0;
  p.rf = {
    e,
    st: 'off',
    c,
    i,
    t: wait,
    path: [
      [sd + (R() - 0.5) * 0.3, edgeO(e, sd) - e.sd * 0.5],
      [sd + (R() - 0.5) * 2.4, edgeO(e, sd) - e.sd * (1.5 + R() * 0.7)],
    ].concat(outPath(e.P, sd, R, e.sd)),
    n: 0,
  };
  p.brain = folkBrain;
  placeOn(p);
  p.y = S.y + (FY - 0.92);
  p.yaw = lineYaw(p.L, p.s) + (e.sd * PI) / 2;
  RF.P.push(p);
  addPed(p);
  return p;
}
/* along the platform on the free lane beside the furniture: sd = which side of it */
const laneAtS = (P, q, sd) => {
  if (P.lane) return sd * P.lane;
  const m = (P.l(q) + P.r(q)) / 2,
    w = P.r(q) - P.l(q);
  return P.eL && P.eR
    ? m +
        sd *
          (P.S.fob && q > P.S.fob - 17 && q < P.S.fob + 3.4 ? 2.35 /* past the foot of the bridge stairs */ : Math.min(1.5, w / 2 - 1.15))
    : P.eR
      ? P.r(q) - 1.5
      : P.l(q) + 1.5;
};
function lanePts(P, a, b, sd, j) {
  const o = [[a, laneAtS(P, a, sd) + j]],
    d = Math.sign(b - a) || 1;
  for (let q = a + d * 4; d > 0 ? q < b - 1 : q > b + 1; q += d * 12) o.push([q, laneAtS(P, q, sd) + j, 1]);
  return o;
}
/* in from the street to a place behind the line, and out again */
const jitW = (w, R) => (w[3] ? w : [w[0] + (R() - 0.5) * 0.3, w[1] + (R() - 0.5) * 0.5, w[2] || 0]);
function inPath(e, s, o) {
  if (e.P.wayIn) return e.P.wayIn(e, s, o, RF.R);
  const W = e.P.out,
    f = W.length - 1,
    j = (RF.R() - 0.5) * 0.22;
  return W.slice(0, f)
    .reverse()
    .map(w => [w[0] + (RF.R() - 0.5) * 0.3, w[1] + (RF.R() - 0.5) * 0.5])
    .concat(lanePts(e.P, W[0][0], s, e.sd, j), [
      [s, laneAtS(e.P, s, e.sd) + j],
      [s, o],
    ]);
}
function outPath(P, s, R, sd = 1) {
  if (P.wayOut) return P.wayOut(s, R, sd);
  const W = P.out,
    j = (R() - 0.5) * 0.22;
  return lanePts(P, s, W[0][0], sd, j).concat(W.map(w => [w[0] + (R() - 0.5) * 0.3, w[1] + (R() - 0.5) * 0.5]));
}
function dropMan(p, i) {
  if (p.rf.key) RF.slot.delete(p.rf.key);
  p.gone = 1;
  const k = PEDS.indexOf(p);
  if (k >= 0) PEDS.splice(k, 1);
  freePose(p);
  RF.P.splice(i ?? RF.P.indexOf(p), 1);
}
function release(p) {
  /* back into the street and the city's own hands */ const b = blockAt(p.x, p.z);
  p.brain = null;
  p.keep = false;
  p.fix = 0;
  p.noUmb = 0;
  p.b = Math.max(0, b);
  if (b >= 0 && b < medOff) {
    p.mode = 'walk';
    p.st = 'walk';
    p.tm = 9;
    enterPave(p);
  } else {
    p.mode = 'flee';
    p.tm = 1.2;
    const s = sidewalkNear(p.x, p.z, 60);
    p.fx = s ? s[0] - p.x : 1;
    p.fz = s ? s[1] - p.z : 0;
  }
}
const _fq = { L: null, s: 0, o: 0 },
  FG = { t: -1, H: Array.from({ length: 256 }, () => []) };
function folkGrid() {
  FG.t = TT.t;
  for (const l of FG.H) l.length = 0;
  for (const p of RF.P) if (p.s === p.s) FG.H[((p.s / 1.4 + 4096) | 0) & 255].push(p);
}
/* one step along a path. true when the end is reached */
function stride(p, dt, v) {
  const r = p.rf,
    W = r.path[r.n];
  if (!W) return true;
  let ds = W[0] - p.s,
    do_ = W[1] - p.o_;
  const d = hyp(ds, do_);
  if (W[3]) return onEsc(p, r, W, ds, do_, d, dt);
  if (d < (r.n === r.path.length - 1 ? 0.1 : W[2] ? 0.6 : 0.38)) {
    r.n++;
    return r.n >= r.path.length;
  }
  ds /= d;
  do_ /= d;
  const S = p.S;
  /* keep off each other: whoever is ahead is passed on the free side */ let ax = 0,
    ao = 0,
    slow = 1;
  if (FG.t !== TT.t) folkGrid();
  const gi = (p.s / 1.4 + 4096) | 0;
  for (let gk = -1; gk < 2; gk++)
    for (const q of FG.H[(gi + gk) & 255]) {
      if (q === p || q.S !== S) continue;
      const x = q.s - p.s,
        y = q.o_ - p.o_;
      if (x > 1.3 || x < -1.3 || y > 1.3 || y < -1.3) continue;
      const e = x * x + y * y;
      if (e > 1.6 || e < 1e-6) continue;
      const l = Math.sqrt(e),
        f = (x * ds + y * do_) / l;
      if (l < 0.52) {
        ax -= (x / l) * (0.52 - l) * 5;
        ao -= (y / l) * (0.52 - l) * 5;
      }
      if (f > 0.5) {
        const sd = x * do_ - y * ds > 0 ? 1 : -1;
        ax += do_ * -sd * 0.5 * (1.26 - l);
        ao += -ds * -sd * 0.5 * (1.26 - l);
        if (l < 0.75 && q.sp < v * 0.7) slow = Math.min(slow, 0.45 + l * 0.5);
      }
    }
  {
    const x = PL.x - p.x,
      z = PL.z - p.z,
      l = hyp(x, z);
    if (l < 0.8 && !PL.on && Math.abs(PL.y - p.y) < 1) slow *= 0.5;
  }
  if (r.side > 0) {
    r.side -= dt;
    const t = ds;
    ds = -do_ * r.sd * 0.9 + ds * 0.3;
    do_ = t * r.sd * 0.9 + do_ * 0.3;
  }
  v *= slow;
  p.sp = damp(p.sp, v, 6, dt);
  const m = p.sp * dt;
  p.s += (ds + ax) * m;
  p.o_ += (do_ + ao) * m;
  _fq.L = p.L;
  _fq.s = p.s;
  _fq.o = p.o_;
  placeOn(p);
  if (!r.gap && railPush(p, 0.2, _fq)) {
    p.s = _fq.s;
    p.o_ = _fq.o;
  }
  if (!r.gap && inEdge(p, r.e.P, 0.3)) placeOn(p);
  {
    /* no headway for a second: step aside, then try again */ r.ht = (r.ht || 0) + dt;
    if (r.ht > 1.1) {
      if (r.hs !== undefined && hyp(p.s - r.hs, p.o_ - r.ho) < 0.3) {
        r.sd = r.sd > 0 ? -1 : 1;
        r.side = 0.55 + RF.R() * 0.5;
        if (W[2] && RF.R() < 0.5 && r.n < r.path.length - 1) r.n++;
      }
      r.hs = p.s;
      r.ho = p.o_;
      r.ht = 0;
    }
  }
  p.yaw = dampA(p.yaw, Math.atan2(_so.dx * ds - _so.dz * do_, _so.dz * ds + _so.dx * do_), 8, dt);
  p.st = 'walk';
  p.act = null;
  const g = groundAt(p.x, p.z, p.y);
  p.y = Math.abs(g - p.y) < 0.9 ? damp(p.y, g, 14, dt) : p.y;
  return false;
}
/* carried by an escalator to the point W: stands still, one step behind whoever went before */
function onEsc(p, r, W, ds, do_, d, dt) {
  if (d < 0.12) {
    r.n++;
    return r.n >= r.path.length;
  }
  const m = Math.min(d, ESCV * dt);
  p.s += (ds / d) * m;
  p.o_ += (do_ / d) * m;
  placeOn(p);
  p.sp = 0;
  p.st = 'idle';
  p.act = null;
  const g = groundAt(p.x, p.z, p.y + 0.1);
  if (Math.abs(g - p.y) < 1) p.y = damp(p.y, g, 20, dt);
  p.yaw = dampA(p.yaw, Math.atan2(_so.dx * ds - _so.dz * do_, _so.dz * ds + _so.dx * do_), 7, dt);
  return false;
}
/* the call of a train that is standing at this edge now */
const callNow = e => {
  const T = TT.t;
  if (e.now && e.now.t === T) return e.now.c;
  let r = null;
  for (const u of TT.list) {
    const c = callAt(u, e.S, e.pf);
    if (c && c.stop && T > c.a - 0.1 && T < c.d) {
      r = c;
      break;
    }
  }
  e.now = { t: T, c: r };
  return r;
};
function folkBrain(p, dt) {
  const r = p.rf,
    R = RF.R;
  if (p.st === 'reel') {
    /* shoved: catches himself */ p.x += (p.vx || 0) * dt;
    p.z += (p.vz || 0) * dt;
    const f = Math.exp(-4.2 * dt);
    p.vx *= f;
    p.vz *= f;
    resync(p);
    if ((p.at = (p.at || 0) + dt) > 0.8) {
      p.st = 'idle';
      p.vx = p.vz = 0;
    }
    return;
  }
  if (p.st !== 'down' && p.st !== 'hit') resync(p);
  if (p.st === 'down' || p.st === 'hit') {
    pedAI(p, dt);
    railAt(p.x, p.z, 40, _fq);
    if (_fq.L) {
      p.s = _fq.s;
      p.o_ = _fq.o;
      p.px = p.x;
      p.pz = p.z;
    }
    return;
  }
  if (p.mode === 'flee' && r.st !== 'run') {
    /* frightened: out by the nearest way */ if (r.key) {
      RF.slot.delete(r.key);
      r.key = null;
    }
    r.st = 'run';
    r.path = outPath(r.e.P, p.s, R, r.e.sd);
    r.n = 0;
  }
  if (p.hold) return;
  r.t -= dt;
  switch (r.st) {
    case 'come':
      if (stride(p, dt, p.o.pace ? lerp(p.o.pace[0], p.o.pace[1], 0.5) : 1.25)) {
        r.st = 'wait';
        p.sp = 0;
        p.st = 'idle';
        faceTrack(p);
        r.t = 4 + R() * 9;
      }
      return;
    case 'wait': {
      p.sp = damp(p.sp, 0, 8, dt);
      if (p.sp < 0.1) {
        p.sp = 0;
        if (p.st === 'walk') p.st = 'idle';
      }
      p.yaw = dampA(p.yaw, p.ky, 3, dt);
      const c = r.all || r.miss ? callNow(r.e) : null;
      if (c && c.d - TT.t > 7.5 && TT.t - c.a > p.S.fm.wait + (r.k0 || 0)) {
        const u = c.u;
        r.st = 'board';
        r.u = u;
        r.d = c.d;
        const sd = doorS(r.e, r.c, r.i);
        r.path = [
          [sd + (p.s < sd ? -0.62 : 0.62), edgeO(r.e, sd) - r.e.sd * 0.55],
          [sd + (R() - 0.5) * 0.3, edgeO(r.e, sd) + r.e.sd * 0.1],
          [sd, edgeO(r.e, sd) + r.e.sd * (0.62 + p.S.fm.gap)],
        ];
        r.n = 0;
        r.gap = 0;
        return;
      }
      if (r.t < 0) {
        r.t = 5 + R() * 12;
        r.k0 = 0.5 + R() * 7 + (r.slotk || 0) * 0.4;
        const nx = nextTrains(p.S, r.e.pf, 1)[0],
          look = nx && nx.a - TT.t < 40 && nx.a > TT.t;
        if (look) {
          /* everybody looks down the line */ const up = nx.up || p.S.kind === 'term' ? 1 : -1;
          p.ky = lineYaw(p.L, p.s) + (up > 0 ? 0 : PI) - r.e.sd * 0.45;
        } else faceTrack(p);
      }
      return;
    }
    case 'board': {
      const c = callNow(r.e);
      if (((!c || c.u !== r.u) && !(r.n > 0 && TT.t < r.d + 0.9)) || (r.n === 0 && p.S.k === 'M' && r.d - TT.t < 5.2)) {
        /* missed it: back behind the line */ r.st = 'come';
        r.path = [[r.s, r.o]];
        r.n = 0;
        return;
      }
      r.gap = r.n > 0;
      if (stride(p, dt, 1.35)) {
        enterCoach(p);
      }
      return;
    }
    case 'off':
      if (r.t > 0) {
        p.sp = 0;
        p.st = 'idle';
        return;
      }
      r.gap = r.n < 1;
      if (stride(p, dt, 1.4)) release1(p);
      return;
    case 'run':
      if (stride(p, dt, 3.6)) release1(p);
      return;
    case 'fix':
      fixtureStep(p, dt);
      return;
  }
}
function release1(p) {
  const i = RF.P.indexOf(p);
  if (i >= 0) RF.P.splice(i, 1);
  if (p.rf.key) RF.slot.delete(p.rf.key);
  if (p.S.k === 'M') {
    const k = PEDS.indexOf(p);
    if (k >= 0) PEDS.splice(k, 1);
    p.gone = 1;
    freePose(p);
    return;
  }
  release(p);
}
/* over the threshold: out of the street's list, into the coach's */
function enterCoach(p) {
  const r = p.rf,
    u = r.u,
    c = r.c,
    i = RF.P.indexOf(p);
  if (i >= 0) RF.P.splice(i, 1);
  const k = PEDS.indexOf(p);
  if (k >= 0) PEDS.splice(k, 1);
  if (r.key) RF.slot.delete(r.key);
  const L = u.folk && u.folk[c];
  if (!L) {
    freePose(p);
    return;
  }
  const id = L.order.find(i => !L.used.has(i));
  if (id === undefined || !u.fr) {
    freePose(p);
    return;
  }
  L.used.add(id);
  p.fm = u.S.fm;
  const F = u.fr[c],
    dx = p.x - F[12],
    dz = p.z - F[14];
  p.lx = dx * F[0] + dz * F[2];
  p.lz = dx * F[8] + dz * F[10];
  p.ly = p.yaw - Math.atan2(F[8], F[10]);
  p.spot = id;
  p.go = { k: 'in', i: 0 };
  p.fresh = 1;
  p.brain = null;
  p.rf = null;
  L.p.push(p);
  RF.riders++;
}
/* ---------- those who work here: tea man, paper man, clerk, sweeper, constable, porters ---------- */
function fixtures(S) {
  const F = [],
    L = S.L,
    add = (role, s, o, turn, x, z, y, st, ho) => F.push({ role, s: s, o: o, turn, x, z, y, st, ho });
  for (const q of S.items.concat(S.hall)) {
    if (q.t === 'kiosk') {
      add('chaiwala', q.s, q.o, q.turn, -0.35, -0.12, q.y, 'idle', 'serve');
      if (hash(q.s) < 0.6) add('cook', q.s, q.o, q.turn, 0.75, -0.1, q.y, 'idle', 'fry');
    }
    if (q.t === 'news') add('uncle', q.s, q.o, q.turn, -1.42, 0.05, q.y, 'idle', 'fold');
    if (q.t === 'booth') add('guard', q.s, q.o, q.turn, 0.0, 0.15, q.y, 'idle', null);
    if (q.t === 'tickets')
      for (const i of [1, 2, 4]) add(i & 1 ? 'officeF' : 'office', q.s, q.o, q.turn, -3.7 + i * 1.48, -0.62, q.y + 0.02, 'sit', null);
  }
  const P = S.plat[S.plat.length > 1 ? 1 : 0],
    m = s => (P.l(s) + P.r(s)) / 2;
  add('police', P.a + 34, m(P.a + 34) + 1.2, 0, 0, 0, S.y, 'idle', null);
  add('sweeper', P.a + 60, m(P.a + 60) - 1.3, 0, 0, 0, S.y, 'walk', null);
  if (S.id === 'CS') for (let i = 0; i < 3; i++) add('coolie', -9 + i * 1.1, -6 + i * 0.8, PI * 0.8, 0, 0, S.y, 'idle', null);
  return F;
}
function fixtureStep(p, dt) {
  const f = p.rf.f;
  if (f.role === 'sweeper') {
    p.sp = 0.45;
    p.st = 'walk';
    const L = p.L,
      P = p.S.plat[p.S.plat.length > 1 ? 1 : 0];
    p.rf.d = p.rf.d || 1;
    p.s += p.sp * dt * p.rf.d;
    if (p.s > P.b - 12) p.rf.d = -1;
    if (p.s < P.a + 16) p.rf.d = 1;
    p.o_ = (P.l(p.s) + P.r(p.s)) / 2 - Math.min(1.4, (P.r(p.s) - P.l(p.s)) / 2 - 1);
    placeOn(p);
    p.yaw = dampA(p.yaw, Math.atan2(_so.dx * p.rf.d, _so.dz * p.rf.d), 4, dt);
    return;
  }
  p.sp = 0;
  if (f.st === 'sit') return;
  const d = hyp(PL.x - p.x, PL.z - p.z);
  p.yaw = dampA(p.yaw, d < 3 && !PL.on && f.role !== 'cook' ? Math.atan2(PL.x - p.x, PL.z - p.z) : p.ky, 3, dt);
  if (f.ho) p.ho = d < 3 && f.role !== 'cook' ? null : f.ho;
}
function staffStep() {
  const S = RF.S;
  if (RF.fixS !== S) {
    for (const p of RF.fix.slice()) dropMan(p);
    RF.fix = [];
    RF.fixS = S;
    if (S) S.staff = S.staff || fixtures(S);
  }
  if (!S) return;
  const h = ttHour(TT.t),
    shut = h > 23.6 || h < 4.6;
  S.staff.forEach((f, i) => {
    const g = Math.cos(f.turn),
      n = Math.sin(f.turn),
      at = S.L.at(f.s, f.o, _so),
      base = Math.atan2(-at.dx, -at.dz) + f.turn,
      x = at.x + f.x * Math.cos(base) + f.z * Math.sin(base),
      z = at.z - f.x * Math.sin(base) + f.z * Math.cos(base),
      d = hyp(x - PL.x, z - PL.z);
    let p = f.man && RF.P.includes(f.man) ? f.man : (f.man = null);
    if (p && (d > 95 || shut)) {
      dropMan(p);
      RF.fix.splice(RF.fix.indexOf(p), 1);
      f.man = null;
    } else if (!p && d < 80 && !shut && Q.level + 1 > i / 6) {
      p = f.man = folk(RNG(S.s0 * 13 + i * 7 + 3), f.role, x, f.y, z, base);
      p.L = S.L;
      p.S = S;
      p.s = f.s;
      p.o_ = f.o;
      p.px = p.x;
      p.pz = p.z;
      p.fixed = 1;
      p.rf = { st: 'fix', f, e: PEDGE.find(e => e.S === S) };
      p.brain = folkBrain;
      p.ky = base;
      if (f.role === 'cook' || f.role === 'chaiwala') {
        p.o.hold = null;
        p.o.g = (p.o.g || []).filter(q => !['rack', 'kettleL'].includes(q[0]));
      }
      if (f.st === 'sit') {
        p.st = p.act = 'sit';
        p.y = f.y + 0.5 - 0.46;
      }
      if (f.ho) p.ho = f.ho;
      RF.P.push(p);
      addPed(p);
      RF.fix.push(p);
    }
  });
}
/* ---------- how many wait, and the coming and going when a train stands at the platform ---------- */
function folkStep(dt) {
  if ((RF.t -= dt) > 0) return;
  RF.t = 0.4;
  const q = RF.q || (RF.q = { L: null, s: 0, o: 0 });
  railAt(PL.x, PL.z, 60, q);
  let S = null;
  if (q.L) for (const s of RAIL.ug ? MSTN : STN) if (s.L === q.L && q.s > s.s0 - 90 && q.s < s.s1 + 70) S = s;
  if (S !== RF.S) {
    for (let i = RF.P.length - 1; i >= 0; i--) {
      const p = RF.P[i];
      if (p.S !== S) dropMan(p, i);
    }
    RF.S = S;
    RF.new = 1;
  }
  staffStep();
  if (!S) return;
  const { NCO, COLEN } = S.fm,
    h = ttHour(TT.t),
    R = RF.R,
    dens = rush(h) === 1 ? 1 : rush(h) ? 0.55 : h > 22 || h < 0.9 ? 0.28 : h < 4.2 ? 0.02 : 0.3,
    first = RF.new;
  RF.new = 0;
  const ps = clamp(q.s, S.s0, S.s1);
  q.s = ps;
  for (let i = RF.P.length - 1; i >= 0; i--) {
    const p = RF.P[i],
      d = hyp(p.x - PL.x, p.z - PL.z);
    if (p.rf.st !== 'fix' && (d > 108 || p.gone)) dropMan(p, i);
  }
  const E = PEDGE.filter(e => e.S === S),
    max = (RF.max[Q.level] * (tune.crowd ?? 1) * dens) / E.length;
  for (const e of E) {
    let n = 0;
    for (const p of RF.P) if (p.rf.e === e && p.rf.key) n++;
    const want = Math.round(max * (e.pf & 1 ? 1.1 : 0.9));
    if (first) for (let t = 0; t < 60 && n < want; t++) n += addWaiter(e, h, true) ? 1 : 0;
    else if (n < want && R() < 0.75) {
      /* new ones come down the stairs, or are simply there where nobody looks */ const p = addWaiter(e, h, true);
      if (p) {
        const dx = p.x - camera.position.x,
          dz = p.z - camera.position.z,
          d = hyp(dx, dz),
          seen = d < 85 && (dx * camF.x + dz * camF.z) / d > 0.3;
        if (seen) {
          const W = e.P.in || e.P.out,
            f = W.length - 1,
            r = p.rf;
          r.path = inPath(e, r.s, r.o);
          r.n = 0;
          r.st = 'come';
          const a = p.L.at(W[f][0], W[f][1], _so),
            dd = hyp(a.x - camera.position.x, a.z - camera.position.z);
          if (dd < 24 && (a.x - camera.position.x) * camF.x + (a.z - camera.position.z) * camF.z > 0) {
            dropMan(p);
            continue;
          }
          p.s = W[f][0];
          p.o_ = W[f][1];
          placeOn(p);
          p.y = groundAt(p.x, p.z, (S.top ?? CURB) + 0.5);
        }
      }
    }
    /* a train has just come to rest: those who get off */ const c = callNow(e);
    if (c && e.last !== c.u.id + ':' + c.up + S.id) {
      e.last = c.u.id + ':' + c.up + S.id;
      if (!first && TT.t - c.a < 6) {
        const ld = S.kind === 'term' || c.up ? c.u.lu : c.u.ld,
          per = ld * (S.kind === 'term' ? 5.2 : 1.7) * (tune.crowd ?? 1) * [0.4, 0.7, 1, 1.3][Q.level];
        let m = 0;
        const done = new Set();
        for (let k = 0; k < NCO; k++)
          for (let i = 0; i < 4; i++) {
            const sd = doorS(e, k, i);
            if (Math.abs(sd - ps) > 46 || sd > e.P.b - 1 || sd < e.P.a + 1) continue;
            const Lk = c.u.folk && c.u.folk[k];
            if (Lk && Lk.p.length) {
              if (!done.has(k) && S.kind !== 'term') {
                done.add(k);
                m += sendOut(c.u, k, Lk, e, 0.22 + 0.12 * R());
              }
              continue;
            }
            if (S.kind === 'term' && i > 1) continue;
            const a = per * (0.5 + R());
            for (let j = 0; j < a && m < RF.max[Q.level] * 0.9; j++, m++) addLeaver(e, k, i, 0.3 + j * 0.85 + R() * 0.5);
          }
      }
    }
  }
  /* the terminus: everybody out, in waves, as many as the platform can take */ if (S.kind === 'term')
    for (const e of E) {
      const c = callNow(e);
      if (!c || TT.t - c.a > 75) continue;
      for (let k = 0; k < NCO; k++) {
        const L = c.u.folk && c.u.folk[k];
        if (!L || Math.abs(S.stop + (k + 0.5) * COLEN - ps) > 60) continue;
        let n = 0;
        for (const p of L.p) if (!p.go && !p.fresh) n++;
        if (!n || RF.P.length > RF.max[Q.level] * 1.9) continue;
        sendOut(c.u, k, L, e, Math.min(1, 9 / n));
      }
    }
  announceStep(S);
}
/* ---------- the voice: chime, then Marathi, Hindi, English. The sound helper's SND.announce speaks and shows it; without it the words appear on the screen ---------- */
const NUMM = ['', 'एक', 'दोन', 'तीन', 'चार', 'पाच', 'सहा'],
  NUMH = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह'];
function announce(mr, hi, en) {
  if (SND.announce) {
    SND.announce(mr, hi, en, true);
    return;
  }
  let e = document.getElementById('railpa');
  if (!e) {
    const s = document.createElement('style');
    s.textContent =
      '#railpa{position:fixed;left:50%;top:92px;transform:translateX(-50%);max-width:640px;padding:9px 18px 10px;background:#14110ddd;border-left:4px solid #ffb21a;color:#fff3d6;text-align:left;opacity:0;transition:opacity .4s;pointer-events:none;z-index:6;font:600 16px/1.35 "Baloo 2",sans-serif}#railpa.on{opacity:1}#railpa b{display:block;font:700 13px/1.2 "Khand",sans-serif;letter-spacing:.08em;color:#ffb21a}#railpa i{font:600 16px/1.3 "Khand",sans-serif;font-style:normal;color:#cfc4a8}';
    document.head.appendChild(s);
    e = document.createElement('div');
    e.id = 'railpa';
    document.body.appendChild(e);
  }
  e.innerHTML = '<b>स्थानक घोषणा</b>' + mr + '<br>' + hi + '<br><i>' + en + '</i>';
  e.classList.add('on');
  RF.pa = 9;
}
function announceStep(S) {
  if (TT.t < (RF.mute || 0)) return;
  let b = null;
  for (const e of PEDGE)
    if (e.S === S)
      for (const c of nextTrains(S, e.pf, 1)) {
        const w = (S.kind === 'term' ? c.d : c.a) - TT.t,
          k = c.u.id + S.id + e.pf;
        if (w < (S.kind === 'term' ? 45 : 26) && w > 9 && !RF.said.has(k) && (!b || w < b.w)) b = { w, c, e, k };
      }
  if (!b) return;
  RF.said.set(b.k, 1);
  if (RF.said.size > 80) RF.said.clear();
  RF.mute = TT.t + 14;
  const n = b.e.pf,
    d = (S.k === 'M' ? MDEST : RDEST)[b.c.up && S.kind !== 'term' ? b.c.u.S.home : b.c.u.dest],
    f = b.c.u.S.mode === 'F';
  if (!b.c.stop)
    announce(
      `लक्ष द्या. फलाट क्रमांक ${NUMM[n]} वरून जलद गाडी जात आहे. कृपया मागे उभे राहा.`,
      `कृपया ध्यान दें. प्लेटफॉर्म नंबर ${NUMH[n]} से तेज़ गाड़ी गुज़र रही है. कृपया पीछे खड़े रहें.`,
      `Attention please. A fast train is passing platform ${n}. Please stand back.`,
    );
  else if (S.kind === 'term')
    announce(
      `फलाट क्रमांक ${NUMM[n]} वरील गाडी ${d[0]}ला जाणारी ${f ? 'जलद' : 'धीमी'} लोकल आहे.`,
      `प्लेटफॉर्म नंबर ${NUMH[n]} की गाड़ी ${d[1]} जाने वाली ${f ? 'तेज़' : 'धीमी'} लोकल है.`,
      `The train on platform ${n} is the ${f ? 'fast' : 'slow'} local to ${d[2]}.`,
    );
  else
    announce(
      `फलाट क्रमांक ${NUMM[n]} वर येणारी पुढील गाडी ${d[0]}ला जाणारी धीमी लोकल आहे.`,
      `प्लेटफॉर्म नंबर ${NUMH[n]} पर आने वाली अगली गाड़ी ${d[1]} जाने वाली धीमी लोकल है.`,
      `The next train arriving on platform ${n} is the slow local to ${d[2]}.`,
    );
}
/* ---------- the track is no place to walk: horn and warning, then the wind of the train throws you clear. A coach is solid ---------- */
const _rtq = { L: null, s: 0, o: 0 };
function trackStep(dt) {
  GAPX.x = 0;
  if (RF.pa > 0 && (RF.pa -= dt) <= 0) {
    const e = document.getElementById('railpa');
    e && e.classList.remove('on');
  }
  if (RAIL.ug || PL.on || PL.dead || PL.ride || !RAIL.near.at(PL.x, PL.z)) return;
  const q = railAt(PL.x, PL.z, 1, _rtq);
  if (!q.L) return;
  const L = q.L,
    y = L.y(q.s);
  if (PL.y > y + 4.2 || PL.y < y - 1.4) return;
  const down = PL.y < y + 0.55 && inTrack(L, q.s, q.o);
  RF.warn -= dt;
  RF.hit = Math.max(0, (RF.hit || 0) - dt);
  if (down && !RF.told) {
    RF.told = 1;
    UI.toast('The tracks are for trains. Get back to the platform');
  }
  if (!down) RF.told = 0;
  if (down && q.s > L.end + 10.5) {
    if (!RF.tun) {
      RF.tun = 1;
      UI.toast('Too dark, and the next train is due. Turn back');
    }
  } else RF.tun = 0;
  for (const u of TT.list) {
    if (!u.on || u.S.k !== L.k || u.dc > 700) continue;
    const st = u.st,
      P = st.P,
      a = P.s(st.x) - 0.4,
      b = P.s(st.x + RAKEL) + 0.4,
      off = q.o - P.f(clamp(q.s, a, b)),
      side = Math.abs(off);
    if (q.s > a && q.s < b) {
      if (side < BW + 0.32 && PL.y < y + 3.7 && !(st.v < 0.06 && typeof rideBoard === 'function' && rideBoard(u, st))) {
        if (PL.ride) return;
        const inFront = st.v > 1.2 && Math.min(Math.abs(q.s - a), Math.abs(q.s - b)) < 3.2 + st.v * 0.15 && side < BW + 0.1;
        const g = Math.sign(off) || 1;
        if (inFront && RF.hit <= 0 && PL.inv <= 0) {
          throwClear(L, q, g, st);
          return;
        }
        const w = BW + 0.33 - side;
        L.at(q.s, q.o, _so);
        PL.x += -_so.dz * g * w;
        PL.z += _so.dx * g * w;
      }
    } else if (down && side < 2.3 && st.v > 0.5) {
      const gap = st.dir < 0 ? q.s - b : a - q.s,
        ahead = st.dir > 0 ? q.s - b : a - q.s;
      if (ahead > 0 && ahead < st.v * 8 + 20 && RF.warn <= 0) {
        RF.warn = 3.2;
        if (SND.shot)
          SND.shot('train_horn', { x: PL.x + (st.dir > 0 ? -1 : 1) * 0, z: PL.z, ref: 40, max: 600, g: 0.8, bus: 'amb', cat: 'far' });
        else if (SND.horn3D) SND.horn3D({ x: PL.x, z: PL.z, H: { eng: 'bus' } });
        UI.toast('A train is coming. Off the track!');
      }
    }
  }
}
function throwClear(L, q, g, st) {
  RF.hit = 3;
  const w = g < 0 ? q.o - L.L(q.s) : L.E(q.s) - q.o;
  if (w < 1.4 && RF.R) g = -g;
  L.at(q.s, q.o, _so);
  const f = 7.5;
  PL.x += -_so.dz * g * 0.7;
  PL.z += _so.dx * g * 0.7;
  const vx = -_so.dz * g * f + _so.dx * st.dir * 2.5,
    vz = _so.dx * g * f + _so.dz * st.dir * 2.5;
  hurtPlayer(Math.max(0, Math.min(34, PL.hp - 9)) / Math.max(0.2, tune.damage_taken), vx, vz, true);
  PL.vx = vx;
  PL.vz = vz;
  PL.inv = 2.2;
  if (SND.thud) SND.thud(1.4);
  if (SND.whoosh) SND.whoosh(1.5);
  shake(1);
  UI.toast('Thrown clear, shaken and bruised. Never walk on the tracks');
}
/* people who fall down in a cutting land on its floor, not in the sea */
{
  const f = ragStep;
  ragStep = function (c, dt) {
    if (!c.rd) ragStart(c);
    const r = c.rd;
    if (!(r.g < -1) || !inCut(c.x, r.g, c.z)) return f(c, dt);
    const k = RUP,
      P = r.P,
      O = r.O;
    for (let i = 1; i < 45; i += 3) {
      P[i] += k;
      O[i] += k;
    }
    r.g += k;
    try {
      f(c, dt);
    } finally {
      r.g -= k;
      for (let i = 1; i < 45; i += 3) {
        P[i] -= k;
        O[i] -= k;
      }
    }
  };
}
/* ---------- things one can use ---------- */
const FORTUNE = [
  'Your train will come. It always does.',
  'Beware of a friend who never pays for tea.',
  'Money comes on the slow local and leaves on the fast one.',
  'You will win an argument about a window seat.',
  'A long journey, standing.',
  'Someone is saving you a place.',
  'Lucky number: platform four.',
  'Your heart is lighter than your luggage.',
  'Rain before evening. Carry the umbrella you keep forgetting.',
  'You will find what you lost at the bottom of the bag.',
  'Trust the third stranger.',
  'An old song will solve a new problem.',
];
const RUSE = [],
  railUse = (t, x, y, z, k) => RUSE.push({ t, x, y, z, k });
for (const S of STN)
  for (const q of S.items.concat(S.hall)) {
    const a = S.L.at(q.s, q.o, _so),
      b = Math.atan2(-a.dx, -a.dz) + q.turn,
      f = { kiosk: 1.9, weigh: 0.9, water: 0.7, news: 0.9, atvm: 0.7, tickets: 1.1 }[q.t];
    if (!f) continue;
    if (q.t === 'tickets') {
      for (let i = 0; i < 6; i++) {
        const x = -3.7 + i * 1.48;
        railUse('tickets', a.x + x * Math.cos(b) + f * Math.sin(b), q.y, a.z - x * Math.sin(b) + f * Math.cos(b), S);
      }
    } else railUse(q.t, a.x + f * Math.sin(b), q.y, a.z + f * Math.cos(b), S);
  }
const railPay = (n, f) => () => {
    if (PL.money < n) {
      UI.toast('Not enough money');
      return;
    }
    if (PL.busy > 0) return;
    PL.money -= n;
    f();
  },
  rTea = railPay(10, () => {
    PL.hp = Math.min(100, PL.hp + 40);
    PL.st = 100;
    PL.busy = 1.5;
    PL.person.at = 0;
    SND.jingle('blip');
    UI.toast('Garam chai: health up');
    burst('steam', PL.x, PL.y + 1.5, PL.z, 4);
  });
HOOK.act.push(() => {
  if (RAIL.ug || PL.on || PL.ride || !RAIL.near.at(PL.x, PL.z)) return null;
  let b = 1.25,
    r = null;
  for (const q of RUSE) {
    if (Math.abs(q.y - PL.y) > 0.8) continue;
    const d = hyp(q.x - PL.x, q.z - PL.z);
    if (d < (q.t === 'kiosk' ? 1.7 : b) && d < b + 0.5) {
      b = Math.min(b, d);
      r = q;
    }
  }
  if (!r) return null;
  switch (r.t) {
    case 'kiosk':
      return { txt: 'Cutting chai  ·  ₹10', fn: rTea };
    case 'water':
      return {
        txt: 'Drink water',
        fn: () => {
          if (PL.busy > 0) return;
          PL.busy = 1.2;
          PL.person.at = 0;
          PL.st = 100;
          PL.hp = Math.min(100, PL.hp + 4);
          UI.toast('Cold water. Breath back');
        },
      };
    case 'weigh':
      return {
        txt: 'Weight and fortune  ·  ₹2',
        fn: railPay(2, () => {
          SND.jingle('blip');
          UI.toast(`${64 + Math.floor(rng() * 5)} kg.  ${FORTUNE[Math.floor(rng() * FORTUNE.length)]}`);
        }),
      };
    case 'news':
      return {
        txt: 'Read the paper  ·  ₹5',
        fn: railPay(5, () => {
          SND.jingle('blip');
          const h = ttHour(TT.t);
          UI.toast(
            [
              'Sagarvani: Mega block on Sunday. Carry a book, and a chair',
              'Sagarvani: Rain warning. Trains run late, tea runs on time',
              'Sagarvani: Lost tiffin finds its owner after nine years',
              'Sagarvani: Harbour line dreams of air conditioning',
            ][Math.floor(h) % 4],
          );
        }),
      };
    default: {
      const T = RF.ticket;
      if (T && TT.t - T.t < 1440)
        return { txt: 'You have a ticket for today', fn: () => UI.toast('One ticket is enough. Keep it for the checker') };
      return {
        txt: 'Local ticket  ·  ₹5',
        fn: railPay(5, () => {
          RF.ticket = { t: TT.t };
          SND.jingle('blip');
          UI.toast('Ticket bought: any station, today');
        }),
      };
    }
  }
});
HOOK.save.rail = {
  get: () => ({ k: RF.ticket ? Math.max(0, 1440 - (TT.t - RF.ticket.t)) : 0 }),
  set: v => {
    RF.ticket = v && v.k > 0 ? { t: TT.t - (1440 - v.k) } : null;
  },
};
/* ---------- lamps of the stations in the city's light map; houses keep off the hall of the terminus ---------- */
{
  const a = RAIL.L.C.at(-12, 0, {});
  LMK.csmthall = { x: a.x, z: a.z, r: 34 };
  const f = buildLandmarks;
  buildLandmarks = function () {
    f();
    for (const S of STN) {
      let i = 0;
      for (const q of S.items.concat(S.hall))
        if (q.t === 'tube' && (i++ & 1) === 0) {
          const p = S.L.at(q.s, q.o, _so);
          EXTRA_LIGHTS.push([p.x, p.z, 0.62, 8.5, 1]);
        }
    }
  };
}
/* ---------- joining the game's steps ---------- */
HOOK.sim.push(dt => {
  trackStep(dt);
  folkStep(dt);
});
{
  const f = pplEnd;
  pplEnd = function () {
    drawRiders(FDT);
    f();
  };
}
{
  const f = populateReset;
  populateReset = function () {
    for (let i = RF.P.length - 1; i >= 0; i--) dropMan(RF.P[i], i);
    RF.fix = [];
    RF.fixS = null;
    RF.S = null;
    RF.t = 0;
    f();
  };
}
/* the big map sends people to the real entrances */
HOOK.load.push(async () => {
  if (typeof poiFixed !== 'function') return;
  const f = poiFixed;
  poiFixed = function () {
    f();
    POI.fix = POI.fix.filter(p => p.k !== 'rail');
    for (const S of STN) {
      const W = S.plat[0].out,
        w = W[W.length - 1],
        a = S.L.at(w[0], w[1], {});
      POI.fix.push({
        k: 'rail',
        x: a.x,
        z: a.z,
        n: S.short || S.en.toLowerCase().replace(/(^| )[a-z]/g, m => m.toUpperCase()),
        dv: S.short ? 'छ. शि. म. टर्मिनस' : S.mr,
        big: 1,
      });
    }
  };
});
