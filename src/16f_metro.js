/* ============================================================
   16f  UNDER THE STREET: down the steps, through the gates, on to the platform, into the train and up again somewhere else. Sorted after 16e, whose ride it shares.
        The rooms lie fifty metres below their entrance. Half way down the last steps the player changes from the street's copy of the pit to the one below, which looks
        the same; from there on only the station, its people and its trains are drawn
   ============================================================ */
/* ---------- the pits in the pavement: a hole in the ground sheets, nothing planted on it, walls round it ---------- */
for (const S of MSTN) {
  const B = S.E.pit,
    T = MRUN(B.D),
    c = [
      [-2.46, -0.02],
      [2.46, -0.02],
      [2.46, T + 0.26],
      [-2.46, T + 0.26],
    ].map(([w, t]) => mW(S, ...bankPt(B, t, w))),
    m = mW(S, ...bankPt(B, T / 2 - 1, 0));
  S.pit = { ring: c, x: m[0], z: m[1] };
  S.top = MY.hall + B.D;
  LMK['metro' + S.id] = { x: m[0], z: m[1], r: 9 };
}
{
  const ring = S => {
      const o = [];
      for (const p of S.pit.ring) o.push(p[0], p[1]);
      return Float32Array.from(o);
    },
    has = (r, x, z) => inRing(r, x, z);
  for (const S of MSTN) {
    const b = MAP.blocks.find(r => has(r, S.pit.x, S.pit.z)),
      L = RAIL.gcut.get(MAP.land);
    if (b) {
      const q = RAIL.gcut.get(b) || [[b]];
      RAIL.gcut.set(
        b,
        q.map(p => (has(p[0], S.pit.x, S.pit.z) ? [...p, ring(S)] : p)),
      );
    }
    if (L) {
      const p = L.find(p => has(p[0], S.pit.x, S.pit.z));
      if (p) p.push(ring(S));
    }
  }
  const near = (x, z, m) =>
      MSTN.some(S => {
        const [X, Z] = mL(S, x, z),
          [t, w] = bankAt(S.E.pit, X, Z);
        return (
          (Math.abs(w) < 2.9 + m && t > -2.6 - m && t < MRUN(S.E.pit.D) + 0.8 + m) ||
          (Math.abs(hyp(...[X, Z].map((v, i) => v - bankPt(S.E.pit, -1, 0)[i]))) < 4 && Math.abs(w) < 4.4)
        );
      }),
    thin = (o, m) => {
      const K = [];
      for (let i = 0; i < o.n; i++) if (!near(o.x[i], o.z[i], m)) K.push(i);
      if (K.length < o.n) {
        for (const k in o)
          if (o[k] && o[k].length === o.n && typeof o[k] !== 'string') {
            const A = o[k];
            o[k] = A.constructor.from(K, i => A[i]);
          }
        o.n = K.length;
      }
    };
  thin(MAP.lamps, 0.2);
  thin(MAP.trees, 1.2);
  thin(MAP.props, 0.5);
}
/* the station whose pit (or the corridor below it) lies under this point: { S, t, w, in } */
const _pq = { S: null, t: 0, w: 0, X: 0, Z: 0, fl: false };
function pitAt(x, z) {
  for (const S of MSTN) {
    const dx = x - S.pit.x,
      dz = z - S.pit.z;
    if (dx * dx + dz * dz > 520) continue;
    const [X, Z] = mL(S, x, z),
      B = S.E.pit,
      [t, w] = bankAt(B, X, Z),
      T = MRUN(B.D);
    _pq.S = S;
    _pq.t = t;
    _pq.w = w;
    _pq.X = X;
    _pq.Z = Z;
    if (Math.abs(w) < 2.2 && t > 0 && t < T) {
      _pq.fl = true;
      return _pq;
    }
    _pq.fl = false;
    for (const r of S.E.rooms) if (X > r[0] - 0.1 && X < r[1] + 0.1 && Z > r[2] - 0.1 && Z < r[3] + 0.1) return _pq;
  }
  return null;
}
{
  const ga = groundAt;
  groundAt = function (x, z, y = 0) {
    if (RLOW || y < -20 || y > 30) return ga(x, z, y);
    const q = pitAt(x, z);
    if (!q || (!q.fl && y > -0.9)) return ga(x, z, y);
    return MY.up + (q.fl ? bankY(q.S.E.pit, q.t, q.w) : MY.hall);
  };
  const po = pushOut;
  pushOut = function (p, r) {
    if (RLOW || p.y < -20 || p.y > CURB - 0.4) return po(p, r);
    const q = pitAt(p.x, p.z);
    if (!q) return po(p, r);
    p.y -= MY.up;
    const h = railPush(p, r, metroAt(p.x, p.z, 0, _g2));
    p.y += MY.up;
    return h;
  };
  const sy = seaY;
  seaY = function (x, z) {
    return RAIL.ug || pitAt(x, z) ? -60 : sy(x, z);
  };
}
/* ---------- more things to bump into: columns, gates, counter, machines ---------- */
const MGP = Array.from({ length: 6 }, (_, i) => [-3.3 + i * 0.9, 0.31]).concat([[2.275, 0.485]]); /* gate passages: middle, half width */
for (const S of MSTN) {
  const H = MY.hall,
    P = MY.plat,
    W = (x, z, hx, hz, y, h, o) => mBlock(S, x - hx, x + hx, z - hz, z + hz, y, y + h, o);
  for (const x of [-4.6, 4.6]) for (const z of [-22.6, -7.2, 0.4, 8, 15.6]) W(x, z, 0.36, 0.36, H, 3);
  for (const z of [-40, -32.5, -25, 4, 30.5, 38]) W(0, z, 0.4, 0.4, P, 4);
  for (const x of GATES) W(x, MGZ, 0.13, 0.75, H, 1.0);
  W(-5.95, MGZ, 2.05, 0.06, H, 1.2);
  W(4.12, MGZ, 1.08, 0.06, H, 1.2);
  W(6.6, MGZ, 1.42, 1.3, H, 2.6);
  W(-5.3, MHZ[0] + 0.27, 1.8, 0.28, H, 2.2);
  W(5.6, -24.9, 1.95, 1.4, H, 2.7);
  for (const s of [-1, 1]) W(5.7, -18 + s * 0.6, 0.28, 0.1, H, 2.2);
  W(5.4, -15, 0.42, 1.35, H, 1.3);
  for (const z of [2.2, 5.2]) for (const s of [-1, 1]) W(s * 7.4, z, 0.34, 1.15, H, 0.8);
  for (const [x, z] of [
    [-6.9, 11.4],
    [6.9, 11.4],
    [-6.9, -4],
    [-2.4, 19.2],
    [2.4, 19.2],
  ])
    W(x, z, 0.34, 0.34, H, 1.4);
  for (const z of [-36.2, -28.8, 26.6, 34.2]) W(0, z, 1.15, 0.75, P, 0.8);
  W(-1, -1.45, 1.15, 0.4, P, 0.8);
  W(1.3, 9.45, 1.15, 0.4, P, 0.8);
  mFloor(S, -5.14, 5.14, -45, 45, P);
}
/* ---------- ways of the crowd ---------- */
{
  const lp = (S, L) =>
      L.map(([X, Z, f]) => {
        const [s, o] = mSO(S, X, Z);
        return f === 2 ? [s, o, 0, 1] : [s, o, f || 0];
      }),
    up = B => [-1, 1].find(e => escDir(B, e) < 0) * ESCX;
  /* from the steps of the platform to the street, X, Z; side = +-1 on which hand he goes round the opening */
  const climb = (B, w, R) => {
      const T = MRUN(B.D),
        q = (t, f) => {
          const p = bankPt(B, t, w);
          return [p[0], p[1], f];
        };
      return Math.abs(w) > 1 ? [q(T + 0.5), q(T - 0.75), q(0.7, 2), q(-0.5)] : [q(T + 0.5), q(T - 0.3, 1), q(T / 2, 1), q(0.2, 1), q(-0.6)];
    },
    dive = (B, w) => {
      const T = MRUN(B.D),
        q = (t, f) => {
          const p = bankPt(B, t, w);
          return [p[0], p[1], f];
        };
      return Math.abs(w) > 1 ? [q(-0.5), q(0.75), q(T - 0.8, 2), q(T + 0.6)] : [q(-0.5), q(0.3, 1), q(T / 2, 1), q(T - 0.3, 1), q(T + 0.6)];
    };
  const far = (B, R) => (R() < 0.72 ? up(B) : (R() - 0.5) * 0.9),
    near = (B, R) => (R() < 0.72 ? -up(B) : (R() - 0.5) * 0.9),
    jit = (R, k = 0.3) => (R() - 0.5) * k;
  for (const S of MSTN) {
    const E = S.E,
      Pt = E.pit,
      P = S.plat[0],
      hall = (B, side) =>
        B === MBANK[0]
          ? [
              [side * 3.3, -1.0],
              [side * 3.3, -10.2],
            ]
          : [
              [side * 3.3, 8.4],
              [side * 3.3, -10.2],
            ],
      room = (q, k) =>
        E.way.map(([x, z], i, A) => {
          const a = A[Math.max(0, i - 1)],
            b = A[Math.min(A.length - 1, i + 1)],
            dx = b[0] - a[0],
            dz = b[1] - a[1],
            l = hyp(dx, dz) || 1;
          return [x + (dz / l) * k, z - (dx / l) * k];
        });
    P.wayOut = (s, R, sd) => {
      const Z = S.r * (s - S.sc),
        X = -S.r * sd * P.lane,
        B = MBANK[Z < 4 ? 0 : 1],
        f = B.z + B.d * (MRUN(B.D) + 1.6),
        g = MGP[3 + Math.floor(R() * 4)],
        j = jit(R, 0.4),
        L = [];
      const d = Math.sign(f - Z) || 1;
      for (let z = Z + d * 3; (f - z) * d > 1.5; z += d * 9) L.push([X + j, z, 1]);
      L.push([X + j, f]);
      L.push(...climb(B, far(B, R)));
      L.push(
        ...hall(B, 1).map(([x, z]) => [x + j, z]),
        [g[0], MGZ + 1.3],
        [g[0], MGZ - 1.4],
        [4.2, -19.3 + j * 0.5],
        [8.6, -18.9 + j * 0.5],
        ...room(0, -0.8),
        ...climb(Pt, far(Pt, R)).slice(0, -1),
      );
      return lp(S, L);
    };
    P.wayIn = (e, s, o, R) => {
      const Z = S.r * (s - S.sc),
        X = -S.r * e.sd * P.lane,
        B = MBANK[Z < 4 ? 0 : 1],
        f = B.z + B.d * (MRUN(B.D) + 1.6),
        g = MGP[Math.floor(R() * 3)],
        j = jit(R, 0.4),
        L = [
          ...dive(Pt, near(Pt, R)).slice(1),
          ...room(0, 0.8).reverse(),
          [8.4, -17.7],
          [5.7, -18],
          [4.0, -17.6 + j],
          [g[0], MGZ - 1.4],
          [g[0], MGZ + 1.3],
          ...hall(B, -1)
            .reverse()
            .map(([x, z]) => [x + j, z]),
          ...dive(B, near(B, R)),
          [X + j, f],
        ];
      const d = Math.sign(Z - f) || 1;
      for (let z = f + d * 4; (Z - z) * d > 1.5; z += d * 9) L.push([X + j, z, 1]);
      const q = lp(S, L);
      q.push([s, e.sd * P.lane], [s, o]);
      return q;
    };
    P.in = P.out = [mSO(S, ...bankPt(Pt, 0.4, 0))];
    PEDGE.push({ S, P, sd: -1, pf: 1 }, { S, P, sd: 1, pf: 2 });
    /* who works here: X, Z, the way he looks, level, what he does */ const st = (role, X, Z, yaw, y, s = 'idle', ho = null) => {
      const [a, b] = mSO(S, X, Z),
        h = S.L.at(a, b, {}),
        base = Math.atan2(-h.dx, -h.dz);
      return { role, s: a, o: b, turn: wrapA(S.yaw + yaw - base), x: 0, z: 0, y, st: s, ho };
    };
    S.staff = [
      st('officeF', 6.6, MGZ - 0.75, PI, MY.hall, 'idle'),
      st('guard', 4.75, -16.7, PI / 2, MY.hall),
      st('police', 3.9, -19.9, 0.9, MY.hall),
      st('chaiwala', 5.2, -24.55, 0, MY.hall, 'idle', 'serve'),
      st('guard', 3.0, MGZ + 1.6, PI, MY.hall),
      st('guard', -1.7, 8.9, 2.4, MY.plat),
    ];
  }
}
/* ---------- going below and coming back ---------- */
const ADAPT = { e: null, k: 0 };
function ugShift(dy) {
  PL.y += dy;
  if (PL.topY !== undefined) PL.topY += dy;
  if (PL.yv != null) PL.yv += dy;
  if (PL.fallY !== undefined) PL.fallY += dy;
  PL.person.y += dy;
  if (PL.person.gy !== undefined) PL.person.gy += dy;
  CAM.p.y += dy;
  CAM.look.y += dy;
  camera.position.y += dy;
}
function setStation(S) {
  RAIL.ug = S;
  METRO.S = S;
  if (!METRO.ready) return;
  const i = MSTN.indexOf(S);
  MTX.row.value = i;
  MTX.acc.value.set(...srgb(S.col));
  for (const m of [...METRO.m.stn, ...METRO.m.ent.flat()]) {
    m.matrix.makeRotationY(S.yaw).setPosition(S.x, 0, S.z);
    m.matrixWorld.copy(m.matrix);
  }
  MTX.key = '';
}
/* nobody from the street comes along: walkers and parked cars go back into the city's hands, those of a mission wait upstairs, a chase loses you */
function clearStreet() {
  METRO.stash = PEDS.filter(p => p.keep && p !== PL.person && !p.rf);
  for (let i = PEDS.length - 1; i >= 0; i--)
    if (!PEDS[i].rf) {
      const p = PEDS[i];
      if (!p.keep && !p.gone) freePose(p);
      PEDS.splice(i, 1);
    }
  for (const v of WANTED.units) {
    v.gone = true;
    v.keep = false;
    for (const p of v.crew || []) p.gone = true;
  }
  WANTED.units.length = 0;
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const v = VEHS[i];
    if (v.keep && !v.gone) continue;
    if (v.park) v.park.live = false;
    VEHS.splice(i, 1);
  }
  gridVehicles();
}
function ugEnter(S) {
  setStation(S);
  ugShift(-MY.up);
  clearStreet();
  RF.t = 0;
  ADAPT.k = 0;
  camera.layers.set(LAYER_DYN);
  camera.layers.enable(LAYER_UG);
  if (!METRO.told) {
    METRO.told = 1;
    UI.hint('Tickets at the machines or at the gate   {act} use');
  }
  UI.toast((S.short || S.en.toLowerCase().replace(/(^| )[a-z]/g, m => m.toUpperCase())) + ' metro station');
  if (SND.room) SND.room(0.95);
}
function ugLeave(dy = MY.up) {
  if (!RAIL.ug) return;
  RAIL.ug = null;
  if (dy) ugShift(dy);
  METRO.S = null;
  camera.layers.mask = 1;
  for (const l of [LAYER_NOREF, LAYER_DYN, LAYER_FX]) camera.layers.enable(l);
  ADAPT.k = 1;
  for (const p of METRO.stash || []) if (!p.gone && !PEDS.includes(p)) PEDS.push(p);
  METRO.stash = null;
  RF.t = 0;
  if (SND.room) SND.room(0);
  if (GAME.on) populateReset();
}
{
  const pp = placePlayer;
  placePlayer = function (...a) {
    if (RAIL.ug) {
      if (PL.ride) rideDown();
      ugLeave(0);
    }
    return pp(...a);
  };
  const po = populate;
  populate = function (...a) {
    if (RAIL.ug) return;
    return po(...a);
  };
  const as = animalsStep;
  animalsStep = function (...a) {
    if (!RAIL.ug) as(...a);
  };
  const ad = animalsDraw;
  animalsDraw = function (...a) {
    if (!RAIL.ug) ad(...a);
  };
  const ps = probeStep;
  probeStep = function (...a) {
    if (!RAIL.ug) ps(...a);
  };
  const up = updatePolice;
  updatePolice = function (dt) {
    if (RAIL.ug) {
      WANTED.spawnT = 4;
      WANTED.arrest = 0;
      WANTED.cool = Math.max(WANTED.cool, 7.1);
    }
    up(dt);
  };
  const vd = vrDraw;
  vrDraw = function (v, ...a) {
    if (!RAIL.ug) vd(v, ...a);
  };
}
/* ---------- on foot down there ---------- */
const UGK = 400; /* the walking code is shown the rooms this much higher, far above any house */
{
  const pf = playerFoot,
    up = k => {
      PL.y += k;
      if (PL.topY !== undefined) PL.topY += k;
      if (PL.yv != null) PL.yv += k;
      if (PL.fallY !== undefined) PL.fallY += k;
      PL.person.y += k;
    };
  playerFoot = function (dt) {
    if (PL.on || PL.ride || PL.sea > 0 || PL.chute) return pf(dt);
    const u = PL.y < -20,
      q0 = !u && PL.y < CURB - 0.25 ? pitAt(PL.x, PL.z) : null;
    if (!u && !q0) return pf(dt);
    const k = u ? UGK : RUP,
      p = PL.person,
      rd = p.rd;
    RLOW = k;
    up(k);
    try {
      pf(dt);
    } finally {
      RLOW = 0;
      up(-k);
      if (p.rd && p.rd !== rd) {
        for (let i = 1; i < 45; i += 3) {
          p.rd.P[i] -= k;
          p.rd.O[i] -= k;
        }
        p.rd.g -= k;
      }
      syncPerson();
    }
    if (u) ugWalk(dt);
    else {
      const q = pitAt(PL.x, PL.z);
      if (q) {
        ride1(q.S.E.pit, q.t, q.w, dt, MY.up);
        if (PL.y < MY.hall + MY.up + 0.24 && METRO.ready && !GAME.fade) ugEnter(q.S);
      }
    }
  };
  const rs = ragStep;
  ragStep = function (c, dt) {
    if (!c.rd) ragStart(c);
    const r = c.rd,
      u = r.g < -20;
    if (!u && !(r.g < -1 && pitAt(c.x, c.z))) return rs(c, dt);
    const k = u ? UGK : RUP,
      P = r.P,
      O = r.O;
    for (let i = 1; i < 45; i += 3) {
      P[i] += k;
      O[i] += k;
    }
    r.g += k;
    try {
      rs(c, dt);
    } finally {
      r.g -= k;
      for (let i = 1; i < 45; i += 3) {
        P[i] -= k;
        O[i] -= k;
      }
    }
  };
}
/* an escalator carries whoever stands on it. off = how much higher this copy of the flight lies */
function ride1(B, t, w, dt, off = 0) {
  if (
    PL.air ||
    PL.person.st === 'down' ||
    Math.abs(Math.abs(w) - ESCX) > EW + 0.06 ||
    t < 0.7 ||
    t > MRUN(B.D) - 0.7 ||
    Math.abs(PL.y - off - bankY(B, t, w)) > 0.4
  )
    return;
  const S = pitAt(PL.x, PL.z),
    St = off ? S && S.S : METRO.S;
  if (!St) return;
  const d = escDir(B, w) * B.d * ESCV * dt,
    X = B.ax === 'z' ? 0 : d,
    Z = B.ax === 'z' ? d : 0;
  PL.x += X * St.cs + Z * St.sn;
  PL.z += -X * St.sn + Z * St.cs;
}
function ugWalk(dt) {
  const S = METRO.S;
  if (!S) return;
  let [X, Z] = mL(S, PL.x, PL.z);
  const pit = S.E.pit;
  for (const B of [...MBANK, pit]) {
    const [t, w] = bankAt(B, X, Z);
    ride1(B, t, w, dt);
    if (B === pit && Math.abs(w) < 2.2 && t > -0.2 && t < MRUN(B.D) && PL.y > MY.hall + 1.0 && !GAME.fade) {
      ugLeave();
      return;
    }
  }
  [X, Z] = mL(S, PL.x, PL.z);
  const set = (x, z) => {
    const p = mW(S, x, z);
    PL.x = p[0];
    PL.z = p[1];
  };
  /* the gates */ if (PL.y > MY.hall - 0.5) {
    const side = Z > MGZ ? 1 : -1,
      dz = Math.abs(Z - MGZ),
      i = MGP.findIndex(q => Math.abs(X - q[0]) < q[1]);
    if (METRO.side === undefined || dz > 1.0) METRO.side = side;
    if (i >= 0 && dz < 1.0) {
      const free = METRO.side > 0 || RF.mt;
      if (free) METRO.pass = i;
      else if (METRO.side < 0 && Z > MGZ - 0.42) {
        set(X, MGZ - 0.42);
        PL.vx = PL.vz = 0;
        if (!(METRO.nag > 0)) {
          METRO.nag = 6;
          UI.toast('The gate stays shut. Buy a ticket first');
          SND.jingle && SND.jingle('blip');
        }
      }
      if (free && side !== METRO.side && dz > 0.5) {
        METRO.side = side;
        if (side > 0) UI.toast('Ticket checked. Aarey JVLR: platform 1, Cuffe Parade: platform 2');
        else {
          RF.mt = 0;
          UI.toast('Thank you for travelling');
        }
      }
    } else METRO.pass = -1;
  }
  METRO.nag = (METRO.nag || 0) - dt;
  /* the doors in the glass wall: shut unless a train stands behind them with its own doors open */ if (
    PL.y < MY.plat + 1.4 &&
    Math.abs(X) > 4.2 &&
    Math.abs(Z) < 45
  ) {
    const sx = Math.sign(X),
      pf = -S.r * sx < 0 ? 1 : 2,
      e = PEDGE.find(e => e.S === S && e.pf === pf),
      j = MDOOR.findIndex(z => Math.abs(z - Z) < 0.9),
      c = callNow(e),
      k = c ? metroOpen(c.a, c.d) : 0;
    if (j < 0 || k < 0.8) {
      if (Math.abs(X) > 4.42) {
        set(sx * 4.42, Z);
      }
    } else if (Math.abs(X) > 4.94) {
      const u = c.u,
        st = u.st,
        P = st.P,
        q = metroAt(PL.x, PL.z, 0, _g3),
        n = clamp(Math.floor((q.s - P.s(st.x)) / 21), 0, 3),
        F = RIDEV.F || (RIDEV.F = new Float32Array(16));
      coachFrame(P, st.x, n, 0, F, FMM);
      const [x, z] = toCoach(F, PL.x, PL.z);
      railAt(PL.x, PL.z, 6, _g3);
      rideOn(u, n, x, z, F);
      return;
    }
  }
}
/* ---------- on board: which side the platform is, and through the open ends from coach to coach ---------- */
const metroSide = u => (u.st && u.st.st ? -1 : 1);
function metroNext(R) {
  const { HL, RAKE } = FMM,
    F = R.F;
  if (Math.abs(R.z) < HL + 0.06) return false;
  const c = R.c + Math.sign(R.z) * F.flip;
  if (c < 0 || c > 3 || (RAKE[R.c] === 'C' && R.z > 0)) return false;
  const st = R.st,
    X = F[0] * R.x + F[8] * R.z + F[12],
    Z = F[2] * R.x + F[10] * R.z + F[14],
    y0 = coachYaw(F);
  coachFrame(st.P, st.x, c, st.v, F, FMM);
  const [x, z] = toCoach(F, X, Z),
    y1 = coachYaw(F),
    d = wrapA(y1 - y0),
    cs = Math.cos(d),
    sn = Math.sin(d),
    vx = R.vx,
    vz = R.vz;
  R.c = c;
  R.x = x;
  R.z = z;
  R.vx = vx * cs - vz * sn;
  R.vz = vx * sn + vz * cs;
  R.yaw = wrapA(R.yaw - d);
  R.yf = y1;
  R.out = null;
  R.halt = undefined;
  return true;
}
{
  const rd = rideDown;
  rideDown = function (x, z, y) {
    const R = PL.ride,
      me = R && R.u && R.u.S.k === 'M';
    rd(x, z, y);
    if (me && x !== undefined) {
      const S = MSTN.find(S => Math.abs(metroAt(x, z, 0, _g3).s - S.sc) < 60);
      if (S && METRO.S !== S) setStation(S);
    }
  };
}
HOOK.sim.push(() => {
  const R = PL.ride;
  if (!RAIL.ug || !R || !R.rail || !R.st || !R.st.P) return;
  const s = R.st.P.s(R.st.x + 42);
  let b = 1e9,
    S = null;
  for (const q of MSTN) {
    const d = Math.abs(q.sc - s);
    if (d < b) {
      b = d;
      S = q;
    }
  }
  if (S !== METRO.S && b > 130) setStation(S);
});
/* ---------- the camera under ground: over the shoulder, shortened by walls, floors and ceilings ---------- */
function ugFree(X, Y, Z) {
  const S = METRO.S,
    m = 0.16,
    H = MY.hall,
    P = MY.plat;
  let ok = false;
  if (Math.abs(X) < MHX - m && Z > MHZ[0] + m && Z < MHZ[1] - m && Y > H + m && Y < MY.hc - m) ok = true;
  if (!ok && Math.abs(X) < MPSD - 0.22 && Math.abs(Z) < 44.8 && Y > P + m && Y < MY.pc - m) {
    ok = true;
    if (Math.abs(X) < 2.45)
      for (const B of MBANK) {
        const [t] = bankAt(B, X, Z);
        if (t > -0.1 && t < MRUN(B.D) - 0.6 && Y < bankY(B, t, 2) + 0.35) ok = false;
      }
  }
  if (!ok)
    for (const B of MBANK) {
      const [t, w] = bankAt(B, X, Z);
      if (Math.abs(w) < 2.05 && t > 0 && t < 7.5 && Y > bankY(B, t, 2) + 0.3 && Y < H + 0.3) {
        ok = true;
        break;
      }
    }
  if (!ok)
    for (const r of S.E.rooms)
      if (
        X > r[0] - (r[0] === 8 ? 0.6 : -m) &&
        X < r[1] - m &&
        Z > r[2] + m &&
        Z < r[3] + (r[3] < -10 && S.ent ? 0.3 : -m) &&
        Y > H + m &&
        Y < MY.cc - m
      ) {
        ok = true;
        break;
      }
  if (!ok) {
    const B = S.E.pit,
      [t, w] = bankAt(B, X, Z);
    ok =
      Math.abs(w) < 2.05 &&
      t > -0.2 &&
      t < MRUN(B.D) + 0.3 &&
      Y > bankY(B, t, 2) + 0.3 &&
      Y < (t > MRUN(B.D) - 0.4 ? MY.cc - m : B.y - 0.05);
  }
  if (ok) {
    const [s, o] = mSO(S, X, Z),
      L = RPH.M.b.get(Math.floor(s / RPH.cs));
    if (L)
      for (const b of L)
        if (b.y1 - b.y0 > 1.5 && Y > b.y0 && Y < b.y1 && s > b.a - 0.12 && s < b.b + 0.12 && o > b.l - 0.12 && o < b.r + 0.12) return false;
  }
  return ok;
}
const UGC = { d: 2.4 };
function ugCamera(dt) {
  const S = METRO.S,
    sens = 0.0022 * (GAME.sens || 1);
  CAM.yaw = wrapA(CAM.yaw - MOUSE.dx * sens);
  CAM.pitch = clamp(CAM.pitch - MOUSE.dy * sens, -1.1, 0.8);
  MOUSE.dx = MOUSE.dy = 0;
  MOUSE.t += dt;
  CAM.base = undefined;
  CAM.off = 0;
  const eye = CAM.mode === 2,
    yaw = CAM.yaw + (IN.back ? PI : 0),
    cp = Math.cos(CAM.pitch),
    dx = Math.sin(yaw) * cp,
    dz = Math.cos(yaw) * cp,
    dy = Math.sin(CAM.pitch),
    hy = (UGC.y = damp(UGC.y === undefined || Math.abs(UGC.y - PL.y) > 3 ? PL.y : UGC.y, PL.y, 16, dt)),
    h = hy + 1.56,
    [X0, Z0] = mL(S, PL.x, PL.z),
    lx = dx * S.cs - dz * S.sn,
    lz = dx * S.sn + dz * S.cs,
    rx = -lz * 0.34,
    rz = lx * 0.34;
  const D = eye ? 0 : 3.1 * CAM.zoom * tune.camera_distance * [1, 1.4, 1][CAM.mode];
  let l = 0;
  for (; l < D; l += 0.1) {
    const k = Math.min(1, l * 1.6);
    if (!ugFree(X0 + rx * k - lx * l, h - dy * l, Z0 + rz * k - lz * l)) break;
  }
  const L = Math.max(0, Math.min(D, l - 0.12));
  UGC.d = CAM.snap || L < UGC.d ? damp(CAM.snap ? L : UGC.d, L, 22, dt) : damp(UGC.d, L, 3.2, dt);
  const own = eye || UGC.d < 0.5,
    q = own ? 0 : UGC.d,
    k = Math.min(1, q * 1.6);
  RCAM.eye = own ? 1 : 0;
  UGC.own = own;
  const X = X0 + rx * k - lx * q + (own ? lx * 0.12 : 0),
    Z = Z0 + rz * k - lz * q + (own ? lz * 0.12 : 0),
    Y = own ? hy + 1.6 : h - dy * q,
    [x, z] = mW(S, X, Z),
    c = camera.position;
  const sh = CAM.shake ? (CAM.shake = Math.max(0, CAM.shake - dt * 2.6)) ** 2 * 0.1 : 0,
    tt = GU.uTime.value * 40;
  c.set(x + Math.sin(tt) * sh, Y + Math.sin(tt * 1.7) * sh, z);
  CAM.p.copy(c);
  CAM.v.set(0, 0, 0);
  CAM.dist = Math.max(1, q);
  CAM.look.set(c.x + dx * 4, c.y + dy * 4, c.z + dz * 4);
  camera.up.set(0, 1, 0);
  camera.lookAt(CAM.look.x, CAM.look.y, CAM.look.z);
  CAM.snap = false;
  CAM.fov = damp(CAM.fov, own ? 68 : 62, 4, dt);
  if (Math.abs(camera.fov - CAM.fov) > 0.02) {
    camera.fov = CAM.fov;
    camera.updateProjectionMatrix();
  }
}
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    if ((CINE && CINE.on) || (PL.ride && PL.ride.rail) || PL.on) return uc(dt);
    if (RAIL.ug && PL.y < -20) return ugCamera(dt);
    const q = PL.y < -0.45 && !PL.chute ? pitAt(PL.x, PL.z) : null;
    UGC.own = false;
    if (!q) return uc(dt);
    const k = RUP;
    RLOW = k;
    PL.y += k;
    if (PL.yv != null) PL.yv += k; /* the soft height the foot camera follows */
    CAM.p.y += k;
    CAM.look.y += k;
    try {
      uc(dt);
    } finally {
      RLOW = 0;
      PL.y -= k;
      if (PL.yv != null) PL.yv -= k;
      CAM.p.y -= k;
      CAM.look.y -= k;
    }
    const c = camera.position;
    c.y -= k;
    const g = groundAt(c.x, c.z, Math.max(c.y, -0.5)) + 0.3;
    if (c.y < g) {
      c.y = g;
      CAM.p.y = g;
    }
    camera.lookAt(CAM.look.x, CAM.look.y, CAM.look.z);
  };
  const dp = drawPerson;
  drawPerson = function (c, l) {
    if (RAIL.ug) {
      if (c === PL.person && UGC.own && !PL.ride) return;
      if (c !== PL.person && c.y > -20) return;
    }
    dp(c, l);
  };
}
/* ---------- the light down there. The eye needs a second to get used to it, both ways ---------- */
function metroEnv() {
  const s = new THREE.Scene(),
    B = (w, h, d, x, y, z, c, k = 1) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshBasicMaterial({ color: new C3(c).multiplyScalar(k), side: THREE.DoubleSide }),
      );
      m.position.set(x, y, z);
      s.add(m);
    };
  B(20, 0.2, 20, 0, 4, 0, 0x8c8a84, 0.75);
  for (const x of [-6, -2.6, 2.6, 6]) B(0.35, 0.1, 19, x, 3.85, 0, 0xffffff, 9);
  for (const a of [-10, 10]) {
    B(0.2, 8, 20, a, 0, 0, 0xd8d5cc, 0.62);
    B(20, 8, 0.2, 0, 0, a, 0xd8d5cc, 0.62);
  }
  B(20, 0.2, 20, 0, -1.6, 0, 0x8f8b84, 0.42);
  const r = pmrem.fromScene(s, 0.03, 0.1, 60);
  s.traverse(o => {
    if (o.geometry) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  return r.texture;
}
const UGL = { exp: 1.0, env: 0.95 },
  _uv = [new C3(), new C3(), new C3()];
{
  const rf = renderFrame;
  renderFrame = function (a, b) {
    const u = finalPass && finalPass.uniforms,
      X = u && u.toneMappingExposure,
      day = X ? X.value : 1;
    ADAPT.k = damp(ADAPT.k, 0, 1.6, Math.min(0.1, FDT || 0.016));
    if (!RAIL.ug) {
      if (ADAPT.k > 0.01 && X) {
        const e = lerp(day, Math.max(day, UGL.exp) * 1.3, ADAPT.k);
        X.value = renderer.toneMappingExposure = e;
        rf(a, b);
        X.value = renderer.toneMappingExposure = day;
      } else rf(a, b);
      return;
    }
    if (!METRO.env && !CHEAP) METRO.env = metroEnv();
    const g = GU,
      sv = [
        g.uFogD.value,
        g.uLampK.value,
        g.uWet.value,
        g.uGlow.value,
        sunLight.intensity,
        ambLight.intensity,
        scene.environment,
        scene.environmentIntensity,
        g.uBnc.value.clone(),
      ];
    _uv[0].copy(g.uFogA.value);
    _uv[1].copy(g.uFogB.value);
    _uv[2].copy(g.uFillC.value);
    const tun = PL.ride && PL.ride.st ? METRO.gl || 0 : 0;
    g.uFogD.value = 0.0016;
    g.uFogA.value.setRGB(0.05, 0.05, 0.055);
    g.uFogB.value.setRGB(0.05, 0.05, 0.055);
    g.uLampK.value = 0;
    g.uWet.value = 0;
    g.uGlow.value = 1;
    g.uFillC.value.setRGB(0.1, 0.1, 0.095);
    g.uBnc.value.setRGB(0, 0, 0);
    sunLight.intensity = 0;
    ambLight.intensity = 0.1;
    if (METRO.env) {
      scene.environment = METRO.env;
      scene.environmentIntensity = UGL.env * (1 - 0.25 * tun);
    }
    const e = lerp(
      UGL.exp,
      Math.min(day, UGL.exp) * 0.8,
      ADAPT.k < 0 ? 0 : 1 - (METRO.eye = damp(METRO.eye || 0, 1, 1.7, Math.min(0.1, FDT || 0.016))),
    );
    if (X) {
      X.value = renderer.toneMappingExposure = e;
      u.uRainL.value = 0;
      u.uSpeed.value = 0;
    }
    try {
      rf(a, b);
    } finally {
      [
        g.uFogD.value,
        g.uLampK.value,
        g.uWet.value,
        g.uGlow.value,
        sunLight.intensity,
        ambLight.intensity,
        scene.environment,
        scene.environmentIntensity,
      ] = sv;
      g.uBnc.value.copy(sv[8]);
      g.uFogA.value.copy(_uv[0]);
      g.uFogB.value.copy(_uv[1]);
      g.uFillC.value.copy(_uv[2]);
      if (X) X.value = renderer.toneMappingExposure = day;
    }
  };
}
/* ---------- drawing: the station, its moving parts, the tunnel round the train, the trains ---------- */
const _mta = [0, 0, 0, 0],
  _mtb = [0, 0, 0, 0],
  TUBES = [
    [6, MSTN[0].s0],
    [MSTN[0].s1, MSTN[1].s0],
    [MSTN[1].s1, MSTN[2].s0],
    [MSTN[2].s1, RAIL.M.len - 6],
  ].map(([a, b]) => {
    const n = Math.round((b - a) / 10);
    return [a, n, (b - a) / n];
  }); /* stretches between the stations: start, rings, length of a ring */
function drawMetro(dt) {
  if (!METRO.ready) return;
  const M = METRO.m,
    C = camera.position,
    ug = RAIL.ug;
  for (const I of [M.step, M.stepT, M.leaf, M.pane, M.flap, M.tube]) I.count = 0;
  for (const k of ['car', 'carP', 'far']) M[k].userData.n = 0;
  if (!ug) METRO.eye = 0;
  MSTN.forEach((S, i) => {
    const d = hyp(S.pit.x - C.x, S.pit.z - C.z),
      on = !ug && d < [150, 220, 300, 420][Q.level];
    for (const m of METRO.top[i]) m.visible = on;
    if (on && d < 46 && !M.stepT.count) {
      M.stepT.material = METRO.top[i][0].material;
      drawSteps(M.stepT, S, S.E.pit, MY.up);
    }
  });
  mEnd(M.stepT);
  const S = METRO.S,
    all = [M.step, M.leaf, M.pane, M.flap, M.tube];
  if (!ug || !S) {
    for (const m of [...M.stn, ...M.ent.flat(), ...all, M.car, M.carP, M.far]) m.visible = false;
    for (const u of TT.list) if (u.S.k === 'M') u.shown = false;
    return;
  }
  const q = metroAt(C.x, C.z, 0, _g3),
    cs = q.s,
    ds = cs - S.sc,
    here = Math.abs(ds) < 118;
  for (const m of M.stn) m.visible = here;
  M.ent.forEach((e, v) => {
    for (const m of e) m.visible = here && v === S.ent;
  });
  if (here) {
    for (const B of [...MBANK, S.E.pit]) drawSteps(M.step, S, B, 0);
    /* glass doors */ for (const pf of [1, 2]) {
      const e = PEDGE.find(e => e.S === S && e.pf === pf),
        c = callNow(e),
        k = c ? metroOpen(c.a, c.d) : 0,
        sx = pf === 1 ? S.r : -S.r;
      for (const z of MDOOR)
        for (const d of [-1, 1]) {
          const [x, zz] = mW(S, sx * 4.93, z + d * (0.475 + 0.9 * k));
          mPut(M.leaf, x, MY.plat, zz, S.yaw);
          mPut(M.pane, x, MY.plat, zz, S.yaw);
        }
    }
    /* flaps of the gates: open for whoever comes */ MGP.forEach(([x, w], i) => {
      let open = METRO.pass === i ? 1 : 0;
      if (!open)
        for (const p of RF.P) {
          if (Math.abs(p.y - MY.hall) > 0.5) continue;
          const [X, Z] = mL(S, p.x, p.z);
          if (Math.abs(X - x) < w && Math.abs(Z - MGZ) < 1.05) {
            open = 1;
            break;
          }
        }
      const k = (METRO.gate[i] = damp(METRO.gate[i], open, 9, dt));
      for (const s of [-1, 1]) {
        const [X, Z] = mW(S, x + s * (w + 0.02 + (w > 0.4 ? 0.02 : 0) + k * 0.26), MGZ);
        mPut(M.flap, X, MY.hall, Z, S.yaw + (s > 0 ? PI : 0), w / 0.31);
      }
    });
  }
  /* the tunnel: rings of ten metres on both tracks, as far as the lamps can be told apart */ const R = PL.ride ? 125 : 95;
  for (const [a, n, l] of TUBES) {
    const k0 = Math.max(0, Math.floor((cs - R - a) / l)),
      k1 = Math.min(n - 1, Math.floor((cs + R - a) / l));
    for (let k = k0; k <= k1; k++)
      for (const o of [-MTO, MTO]) {
        if (PL.ride && PL.ride.st && PL.ride.st.P && Math.sign(o) !== Math.sign(PL.ride.st.P.f(0))) continue;
        const p = RAIL.M.at(a + (k + 0.5) * l, o, _so);
        mPut(M.tube, p.x, 0, p.z, Math.atan2(p.dx, p.dz), 1, 1, l / 10.06);
      }
  }
  for (const I of all) mEnd(I);
  const put = (I, m, a, b) => {
      const U = I.userData;
      if (U.n >= U.max) return;
      const i = U.n++;
      I.instanceMatrix.array.set(m, i * 16);
      U.a.array.set(a, i * 4);
      U.b.array.set(b, i * 4);
    },
    A = _mta,
    B = _mtb;
  TRNS.near.length = 0;
  for (const u of TT.list) {
    if (u.S.k !== 'M') continue;
    const st = turnAt(u, TT.t, u.st || (u.st = {}));
    u.on = !!st;
    u.shown = false;
    if (!st) continue;
    const P = st.P,
      s0 = P.s(st.x),
      d0 = Math.max(0, s0 - cs, cs - s0 - 84);
    u.dc = d0;
    const v = st.v,
      acc = v - (u.v0 ?? v);
    u.v0 = v;
    u.acc = damp(u.acc || 0, dt > 0 ? clamp(acc / dt, -1.2, 1.2) : 0, 4, dt);
    if (d0 > 150) continue;
    u.shown = true;
    {
      const f = u.fx || (u.fx = { l: P, s: 0, n: 4, v: 0 });
      f.s = st.x + 84;
      f.v = v;
      TRNS.near.push(f);
    }
    if (!u.fr) u.fr = Array.from({ length: 4 }, () => new Float32Array(16));
    const lead = trainEnd(u, st),
      op = metroDoors(u),
      sd = metroSide(u),
      here2 = MSTN.some(S => s0 + 42 > S.sc - 60 && s0 + 42 < S.sc + 60);
    for (let c = 0; c < 4; c++) {
      const F = coachFrame(P, st.x, c, v, u.fr[c], FMM),
        d = hyp(F[12] - C.x, F[14] - C.z);
      F.d = d;
      const f = (F[12] - C.x) * camF.x + (F[14] - C.z) * camF.z;
      F.seen = f > -13;
      if (!F.seen && d > 26) continue;
      const cab = FMM.RAKE[c] === 'C',
        dark = clamp((Math.min(...MSTN.map(S => Math.abs(F.s - S.sc))) - 44) / 9, 0, 1);
      A[0] = cab ? CO.CAB : CO.TRL;
      A[1] = ((st.x * F.flip) / WR) % TAU;
      A[2] = op * sd * F.flip;
      A[3] = (cab ? (c === lead ? 1 : 2) : 0) + 8 * (st.dir < 0 ? 1 : 0);
      B[0] = 0;
      B[1] = clamp((-(u.acc || 0) / 9.8) * F.flip * 1.5, -0.2, 0.2);
      B[2] = sd * F.flip;
      B[3] = dark;
      if (d < 34) {
        put(M.car, F, A, B);
        if (F.seen) put(M.carP, F, A, B);
      } else put(M.far, F, A, B);
    }
    void here2;
    if (PL.ride && PL.ride.u === u) METRO.gl = clamp((Math.min(...MSTN.map(S => Math.abs(s0 + 42 - S.sc))) - 40) / 20, 0, 1);
  }
  for (const k of ['car', 'carP', 'far']) {
    const I = M[k],
      U = I.userData;
    I.count = U.n;
    I.visible = U.n > 0;
    if (U.n)
      for (const [a, w] of [
        [I.instanceMatrix, 16],
        [U.a, 4],
        [U.b, 4],
      ]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, U.n * w);
        a.needsUpdate = true;
      }
  }
  metroBoards(dt);
}
{
  const f = drawTrains;
  drawTrains = function (dt) {
    f(dt);
    drawMetro(dt);
  };
}
/* ---------- the lit boards: next train of each platform, clock, and inside the coach the next station ---------- */
function metroBoards(dt) {
  const g = MTX.g;
  if (!g || (MTX.w = (MTX.w || 0) - dt) > 0) return;
  MTX.w = 0.5;
  const S = METRO.S,
    l = Math.floor(TT.t / 3) % 3,
    h = ttHour(TT.t),
    clock = String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 12) * 5).padStart(2, '0'),
    rows = [1, 2].map(pf => {
      const c = nextTrains(S, pf, 1)[0];
      if (!c) return [MDEST[pf - 1][l], '-'];
      const w = c.a - TT.t;
      return [
        MDEST[pf - 1][l],
        w <= 0 ? ['फलाटावर', 'प्लेटफॉर्म पर', 'BOARDING'][l] : w < 20 ? ['येत आहे', 'आ रही है', 'ARRIVING'][l] : Math.ceil(w / 60) + ' min',
      ];
    }),
    R = PL.ride && PL.ride.u,
    n = R && R.S.k === 'M' && R.st ? trainNext(R) : null,
    nm = S => [S.mr, S.hi, S.short || S.en][l],
    run = n ? (n[1] ? '' : NEXTT[l] + ': ') + (n[0].id === 'MX' ? MDEST[1][l] : nm(n[0])) : METRO3[l < 2 ? 0 : 1],
    key = l + clock + rows + run + S.id;
  if (key === MTX.key) return;
  MTX.key = key;
  const F = (w, s, f) => `${w} ${s}px "${f}", "Nirmala UI", "Kohinoor Devanagari", sans-serif`,
    put = (t, x, y, w, s, c, al = 'left', f = l < 2 ? 'Baloo 2' : 'Khand') => {
      g.font = F(700, s, f);
      const m = g.measureText(t).width;
      if (m > w) g.font = F(700, (s * w) / m, f);
      g.fillStyle = c;
      g.textAlign = al;
      g.fillText(t, x, y);
    };
  g.fillStyle = '#050607';
  g.fillRect(0, 0, 1024, 512);
  g.textBaseline = 'middle';
  rows.forEach((r, i) => {
    const y = i * 70 + 36;
    g.fillStyle = '#e8eef0';
    g.fillRect(8, y - 28, 54, 54);
    put(String(i + 1), 35, y + 2, 50, 54, '#101416', 'center', 'Khand');
    put(r[0], 80, y + 2, 440, 54, '#7fe6ff');
    put(r[1], 800, y + 2, 270, 52, '#ffd86a', 'right');
  });
  put(clock, 1010, 72, 190, 84, '#ffffff', 'right', 'Khand');
  put(rows[0][0] + ' ' + rows[0][1], 14, 192, 490, 52, '#7fe6ff');
  put(rows[1][0] + ' ' + rows[1][1], 1010, 192, 490, 52, '#ffd86a', 'right');
  MDEST.forEach((d, i) => put(d[l], i * 512 + 256, 272, 490, 50, '#ffd23a', 'center'));
  put(run, 384, 354, 748, 68, '#ffd23a', 'center');
  MTX.led.value.needsUpdate = true;
}
/* ---------- things to do: a ticket, a coffee ---------- */
const metroPay = (n, f) => () => {
  if (PL.money < n) {
    UI.toast('Not enough money');
    return;
  }
  PL.money -= n;
  f();
};
HOOK.act.push(() => {
  if (!RAIL.ug || PL.on || PL.ride || GAME.fade || PL.y < MY.hall - 0.5) return null;
  const [X, Z] = mL(METRO.S, PL.x, PL.z),
    near = (x, z, r) => hyp(X - x, Z - z) < r,
    buy = {
      txt: 'Metro ticket  ·  ₹10',
      fn: metroPay(10, () => {
        RF.mt = 1;
        SND.jingle('blip');
        UI.toast('One journey, as far as you like. The gate opens for you');
      }),
    };
  if (near(5.6, -22.9, 1.9))
    return {
      txt: 'Filter coffee  ·  ₹15',
      fn: metroPay(15, () => {
        PL.hp = Math.min(100, PL.hp + 40);
        PL.st = 100;
        PL.busy = 1.5;
        PL.person.at = 0;
        SND.jingle('blip');
        UI.toast('Filter coffee: health up');
      }),
    };
  if (RF.mt || Z > MGZ) return null;
  if (
    [-6.6, -5.3, -4.0].some(x => near(x, -25.0, 1.0)) ||
    near(6.4, MGZ - 1.7, 1.2) ||
    (Math.abs(Z - MGZ + 0.8) < 0.9 && X > -4 && X < 2.9)
  )
    return buy;
  return null;
});
{
  const s = HOOK.save.rail;
  if (s) {
    const g0 = s.get,
      s0 = s.set;
    HOOK.save.rail = {
      get: () => Object.assign(g0() || {}, { mt: RF.mt ? 1 : 0 }),
      set: v => {
        s0(v);
        RF.mt = v && v.mt ? 1 : 0;
        if (RAIL.ug) ugLeave(0);
      },
    };
  }
}
/* walls round the pits for cars and walkers; then the rooms are built while the game loads */
HOOK.load.push(async () => {
  for (const S of MSTN) {
    const B = S.E.pit,
      T = MRUN(B.D),
      box = (t, w, ht, hw, h) => {
        const [x, z] = mW(S, ...bankPt(B, t, w)),
          [x2, z2] = mW(S, ...bankPt(B, t + 1, w));
        addSolid(x, z, hw, ht, Math.atan2(x2 - x, z2 - z), CURB + h);
      };
    for (const s of [-1, 1]) box(T / 2 + 0.1, s * 2.33, T / 2 + 0.15, 0.13, 1.2);
    box(T + 0.13, 0, 0.13, 2.46, 1.2);
    box(-1.0, S.ent ? 3.45 : 3.45, 0.2, 0.5, 3.7);
  }
  if (SND.beds) {
    const sb = SND.beds;
    SND.beds = (a, b, c) => (RAIL.ug ? sb(0, 0.012, 0) : sb(a, b, c));
  }
  await new Promise(r => setTimeout(r, 0));
  try {
    metroBuild();
  } catch (e) {
    /* the city must load in any case */ METRO.ready = false;
    console.error('metro', e);
  }
});
HOOK.load.push(async () => {
  if (typeof poiFixed !== 'function') return;
  const f = poiFixed;
  poiFixed = function () {
    f();
    for (const S of MSTN) {
      const [x, z] = mW(S, ...bankPt(S.E.pit, -2, 0));
      POI.fix.push({
        k: 'rail',
        x,
        z,
        n: (S.short || S.en.toLowerCase().replace(/(^| )[a-z]/g, m => m.toUpperCase())) + ' Metro',
        dv: (S.short ? 'छ. शि. म. ट.' : S.mr) + ' मेट्रो',
        big: 1,
      });
    }
  };
});
