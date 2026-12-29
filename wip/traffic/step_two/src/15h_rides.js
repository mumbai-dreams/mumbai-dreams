/* ============================================================
   15h  RIDING ALONG: buses that pull up at stops, a place inside them, taxis and autos that take you to the mark on your map
        PL.ride = { v, kind: 'bus' | 'cab', x, y, z, yaw: where he is in the vehicle's own frame, sit, ... }
   ============================================================ */
PL.ride = null;
const BUSN = { stops: [], by: new Map(), set: null, t: 0 };
/* ---------- stops: the shelters of the real map, and a pole with a board every few hundred metres on the main roads ---------- */
function busStops() {
  const add = (e, d, s, x, z, pole) => {
      const id = BUSN.stops.length,
        q = { id, e, d, s, x, z, pole };
      BUSN.stops.push(q);
      const k = e.i * 2 + (d > 0 ? 1 : 0);
      let l = BUSN.by.get(k);
      if (!l) BUSN.by.set(k, (l = []));
      l.push(q);
      l.sort((a, b) => a.s - b.s);
    },
    P = MAP.props,
    o = {},
    far = (x, z, r) => !BUSN.stops.some(q => hyp(q.x - x, q.z - z) < r);
  for (let i = 0; i < P.n; i++)
    if (P.t[i] === 6) {
      const q = nearestEdge(P.x[i], P.z[i], 30, e => e.cls < 4 && e.len > 26);
      if (!q || q.d > q.e.hw + 7) continue;
      edgeAt(q.e, q.s, o);
      const l = (P.x[i] - o.x) * o.dz - (P.z[i] - o.z) * o.dx,
        d = l > 0 ? 1 : -1;
      if (d < 0 && !q.e.two) continue;
      add(q.e, d, clamp(d > 0 ? q.s : q.e.len - q.s, 8, q.e.len - 8), P.x[i], P.z[i], false);
    }
  const g = new GB(300),
    S = new SB();
  g.at(0, 0, 0, 0);
  g.mat(K.metal, 0x9aa1a4, 0.45, 0.5);
  g.tube(
    [
      [0, 0, 0],
      [0, 2.62, 0],
    ],
    0.028,
    8,
  );
  g.lathe(
    0,
    0,
    [
      [0.13, 0],
      [0.13, 0.03],
      [0.04, 0.06],
    ],
    10,
  );
  g.mat(K.metal, 0xb3241c, 0.4);
  g.box(-0.3, 2.02, -0.014, 0.3, 2.36, 0.014);
  g.push();
  g.mtx(new M4().makeRotationX(PI / 2).setPosition(0, 2.56, -0.014));
  g.lathe(
    0,
    0,
    [
      [0.001, 0],
      [0.2, 0],
      [0.2, 0.028],
      [0.001, 0.028],
    ],
    22,
  );
  g.mtx(null);
  g.pop();
  g.mat(K.metal, 0xf2efe6, 0.45);
  g.box(-0.27, 1.4, -0.01, 0.27, 1.98, 0.01);
  g.mat(K.metal, 0xf2efe6, 0.4);
  for (const z of [-0.0165, 0.0165]) g.box(-0.12, 2.535, z - 0.001, 0.12, 2.585, z + 0.001);
  g.mat(K.metal, 0x2a2622, 0.6);
  for (let i = 0; i < 6; i++)
    for (const s of [-1, 1]) g.box(-0.23, 1.45 + i * 0.085, s * 0.0105, 0.1 + ((i * 37) % 5) * 0.03, 1.485 + i * 0.085, s * 0.0115);
  for (const s of [1, -1]) S.add(0, 2.19, s * 0.016, s, 0, 0.285, 0.078, SIGN.sp.route, 0.35);
  BUSN.set = new Scatter(
    [
      { geo: g.geo(), mat: MAT.kit },
      { geo: S.geo(), mat: MAT.sign, cast: false },
    ],
    40,
    0,
    150,
  );
  for (const e of MAP.edges) {
    if (e.cls > 1 || e.len < 74 || e.quay) continue;
    for (const d of e.two ? [1, -1] : [1]) {
      const n = Math.max(1, Math.round(e.len / 300));
      for (let i = 0; i < n; i++) {
        const s = clamp(((i + 0.5) / n) * e.len + (hash(e.i * 7 + i * 3 + (d > 0 ? 1 : 0)) - 0.5) * 30, 28, e.len - 24);
        edgeAt(e, d > 0 ? s : e.len - s, o);
        const dx = o.dx * d,
          dz = o.dz * d;
        for (const u of [0.75, 1.2, 1.7]) {
          const x = o.x + dz * (e.hw + u),
            z = o.z - dx * (e.hw + u),
            b = blockAt(x, z);
          if (b < 0 || b >= medOff || distSolid(x, z, 0.35) || !far(x, z, 170)) continue;
          BUSN.set.add(x, CURB - 0.01, z, Math.atan2(dx, dz));
          addPost(x, z, 0.07, 2.7);
          add(e, d, s, x, z, true);
          break;
        }
      }
    }
  }
}
HOOK.load.push(async () => busStops());
{
  const us = updateScatter;
  updateScatter = function (x, z, f) {
    us(x, z, f);
    if (BUSN.set) BUSN.set.update(x, z, f);
  };
}
/* buses are few; keep two or three about on the main roads near you */ {
  const pt = pickType;
  pickType = function (cls) {
    const t = pt(cls);
    if (cls > 1 || t === 'bus') return t;
    let n = 0;
    for (const v of VEHS) if (v.type === 'bus' && !v.gone) n++;
    return n < 3 && rng() < 0.3 ? 'bus' : t;
  };
}
/* ---------- the bus at a stop: indicator, kerb, seven seconds, away ---------- */
const nextStop = (v, m) => {
  const l = v.e && !v.S.far && BUSN.by.get(v.e.i * 2 + (v.d > 0 ? 1 : 0));
  if (l)
    for (const q of l) {
      const a = q.s + 1.6 - v.s;
      if (a > -0.8 && a < m && q.id !== v.stopped) return [q, a];
    }
  return null;
};
{
  const la = laneAI;
  laneAI = function (v, dt) {
    if (v.type === 'bus' && v.ai === 'lane' && v.at) {
      v.at.t -= dt;
      v.turn = v.at.t > 1.4 ? 1 : 2;
      if (v.at.t < 0 && !(v.hold_ > 0.2) && !(PL.mo && PL.mo.v === v && PL.mo.k !== 'getout') && !PEDS.some(p => p.inV === v)) {
        v.stopped = v.at.id;
        v.at = null;
        v.turn = 0;
      } else {
        v.hold_ = Math.max(v.hold_ || 0, 0.12);
        la(v, dt);
        return;
      }
    }
    if (v.type === 'bus' && v.ai === 'lane' && !(v.hold_ > 0)) {
      const n = nextStop(v, 60);
      if (n) {
        const [q, a] = n;
        v.k = nLanes(v.e) - 1;
        if (a < 34) v.turn = 1;
        la(v, dt);
        const lim = Math.sqrt(2 * 1.9 * Math.max(0, a - 0.25));
        if (v.v > lim) v.v = Math.max(lim, v.v - 5 * dt);
        if (a < 0.7 || (v.v < 0.35 && a < 3.2)) {
          v.at = { id: q.id, q, t: 7.5 };
          v.v = 0;
          busArrives(v, q);
        }
        return;
      }
    }
    if (v.hail) {
      const H = v.hail,
        l = vLoc(v, PL.x, PL.z),
        f = l[1];
      H.t -= dt;
      if (H.t < 0 || f < -3 || Math.abs(l[0]) > 16 || PL.on || !isFree(v)) v.hail = null;
      else {
        v.k = nLanes(v.e) - 1;
        v.turn = 1;
        la(v, dt);
        const lim = Math.sqrt(2 * 2.8 * Math.max(0, f - 0.8));
        if (v.v > lim) v.v = Math.max(lim, v.v - 7 * dt);
        if (f < 1.6 && v.v < 0.8) {
          v.v = 0;
          v.hold_ = 9;
          v.hail = null;
        }
        return;
      }
    }
    if (v.goal) {
      cabAI(v, dt, la);
      return;
    }
    la(v, dt);
  };
}
/* F with no vehicle in reach: an arm goes up, and the next free taxi or auto coming your way pulls over */
function hailCab() {
  if (PL.y > 1.2 || PL.sea || GAME.war) return false;
  let B = null,
    b = 48;
  for (const v of VEHS) {
    if (!isFree(v) || v.hail || v.hold_ > 0 || v.at) continue;
    const [l, f] = vLoc(v, PL.x, PL.z);
    if (f < 5 + (v.v * v.v) / 7 || f > b || Math.abs(l) > 15) continue;
    b = f;
    B = v;
  }
  if (!B) return false;
  B.hail = { t: 12 };
  putOv(PL.person, 'hail', 1.5, 1, 1);
  SND.shout(PL.person);
  UI.toast('{act} ride along   {enter} take the wheel');
  return true;
}
/* one or two get down, and whoever waits by the pole gets on */
function busArrives(v, q) {
  if (!seenAt(v.x, v.z, 60)) return;
  const n = 1 + (rng() < 0.5 ? 1 : 0);
  let d = 0.9;
  for (const p of PEDS)
    if (p.waits === q.id && p.st !== 'down' && !p.brain) {
      p.brain = busBrain;
      p.bv = v;
      p.bt = -d;
      d += 1.0;
      p.keep = true;
    }
  for (let i = 0; i < n; i++) {
    const R = RNG(rng() * 1e9),
      p = newPerson(R, 0, v.x, v.y0, v.z, v.yaw);
    p.o.umb = null;
    Object.assign(p, {
      hp: 30,
      mode: 'flee',
      tm: 1.4,
      wsp: 1.2,
      dir: 1,
      ins: 1.4,
      onWalk: true,
      wait_: i * 1.15 + 0.4,
      bv: v,
      brain: alightBrain,
    });
    p.fx = Math.cos(v.yaw);
    p.fz = -Math.sin(v.yaw);
    PEDS.push(p);
    alightBrain(p, 0);
  }
}
function alightBrain(p, dt) {
  const v = p.bv;
  if (!v || v.gone) {
    p.gone = true;
    return;
  }
  p.wait_ -= dt;
  const B = busAt(v),
    c = vPt(v, 0.42, B.zi + p.wait_ * (B.z > -1 ? -0.4 : 0.4));
  p.x = c[0];
  p.z = c[1];
  p.y = v.y0 + B.fl;
  p.yaw = v.yaw + 1.2;
  p.st = 'idle';
  p.sp = 0;
  p.inV = v;
  if (p.wait_ > 0) return;
  p.brain = null;
  npcGet(p, v, 'rear', 1, -1, { rate: 1.1 });
}
function busBrain(p, dt) {
  const v = p.bv;
  p.bt += dt;
  if (!v || v.gone || !v.at || p.bt > 9) {
    p.brain = null;
    p.keep = false;
    p.bv = null;
    return;
  }
  if (p.bt < 0) return;
  const q = vPt(v, v.S.hw + 0.44, busAt(v).z),
    dx = q[0] - p.x,
    dz = q[1] - p.z,
    l = hyp(dx, dz);
  if (l < 0.22) {
    npcGet(p, v, 'rear', 1, 1, {
      done: p => {
        p.gone = true;
        p.keep = false;
      },
    });
    p.body.G.brain0 = null;
    return;
  }
  p.st = 'walk';
  p.sp = damp(p.sp || 0, Math.min(2.2, l * 4 + 0.4), 6, dt);
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
  p.x += (dx / l) * p.sp * dt;
  p.z += (dz / l) * p.sp * dt;
  p.y = damp(p.y, groundAt(p.x, p.z, p.y + 0.3), 14, dt);
}
/* a few people wait by the stops around you */
function stopFolk(dt) {
  if ((BUSN.t -= dt) > 0) return;
  BUSN.t = 1.1;
  let n = 0;
  for (const p of PEDS) if (p.waits !== undefined) n++;
  if (n > [2, 4, 6, 8][Q.level]) return;
  for (const q of BUSN.stops) {
    const dx = q.x - PL.x,
      dz = q.z - PL.z,
      d = hyp(dx, dz);
    if (d > 100 || d < 26 || (d < 70 && (dx * camF.x + dz * camF.z) / d > 0.2) || PEDS.some(p => p.waits === q.id)) continue;
    const o = edgeAt(q.e, q.d > 0 ? q.s : q.e.len - q.s, {}),
      fx = o.dx * q.d,
      fz = o.dz * q.d;
    for (let i = 0; i < 1 + (rng() < 0.6 ? 1 : 0); i++) {
      const x = q.x - fx * (0.8 + i * 0.85) + fz * 0.25,
        z = q.z - fz * (0.8 + i * 0.85) - fx * 0.25;
      if (blockAt(x, z) < 0 || bodyHit(x, z, 0.3)) continue;
      const p = newPerson(RNG(rng() * 1e9), 0, x, CURB, z, Math.atan2(-fz, fx) + (rng() - 0.5) * 0.9 + (rng() < 0.5 ? 0.5 : 0));
      Object.assign(p, {
        waits: q.id,
        mode: 'stand',
        st: 'idle',
        hp: 30,
        tm: 90 + rng() * 60,
        onWalk: true,
        wsp: 1.2,
        dir: 1,
        ins: 1.4,
        b: Math.max(0, blockAt(x, z)),
        rt: 0,
      });
      p.rt = ringNearest(p.b, x, z);
      PEDS.push(p);
    }
    return;
  }
}
HOOK.sim.push(stopFolk);
/* ============================================================
   YOU AS A PASSENGER
   ============================================================ */
const isFree = v => (v.type === 'taxi' || v.type === 'auto') && v.driver && v.ai === 'lane' && !v.rider && !v.noEnter && v.hp > 15;
function rideStart(v, kind, s) {
  PL.ride = {
    v,
    kind,
    s,
    t: 0,
    keep: v.keep,
    paid: false,
    sit: kind === 'cab',
    x: 0.42,
    y: busAt(v).fl,
    z: busAt(v).zi,
    yaw: 0.4,
    swing: 0,
    seat: kind === 'cab' ? cabSeat(v, s) : 'rear',
  };
  v.keep = true;
  PL.ghost = 9;
  SND.engine(v);
  CAM.base = CAM.yaw;
  CAM.off = 0;
  MOUSE.t = 0;
  const R = PL.ride;
  if (kind === 'cab') {
    const q = seatPt(v, R.seat);
    R.x = q.x;
    R.z = q.z;
    R.y = q.y - PELV * (HERO.size || 1);
    R.yaw = 0;
    v.rider = null;
    R.askT = 0.8;
    /* first sit down, then the question */ ridePlace(R);
    PL.person.st = 'ridesit';
  } else {
    R.go = { x: 0.06, z: busAt(v).za, yaw: 0 };
    ridePlace(R);
    PL.person.st = 'stoop';
    UI.hint('{enter} get off   {act} sit down or stand up');
  }
  v.hold_ = Math.min(v.hold_ || 0, 0.4);
}
const cabSeat = (v, s) => (v.type === 'auto' ? (s > 0 ? 'rl' : 'rr') : 'fl');
function boardCab(v) {
  const seat = v.type === 'auto' ? 'rl' : 'fl',
    D = pickDoor(v, seat),
    s = D ? D.s : 1;
  goTo(v, v.type === 'auto' && s < 0 ? 'rr' : seat, () => rideStart(v, 'cab', s));
}
/* the driver wants to know where to */
function askWhere() {
  const R = PL.ride,
    w = UI.way;
  if (w) {
    cabTo(w.x, w.z);
    return;
  }
  R.ask = true;
  UI.say('Driver', ['Kahan jaana hai, saab?', 'Bolo boss, kidhar chalein?', 'Kidhar? Meter se chalega.'][Math.floor(rng() * 3)], 3.2);
  UI.map(true);
  UI.toast('Click where you want to go, then close the map');
}
function cabTo(x, z) {
  const R = PL.ride,
    v = R.v,
    q = nearestEdge(x, z, 400, e => e.cls < 5 && e.len > 14);
  if (!q) return;
  const o = edgeAt(q.e, q.s, {}),
    l = (x - o.x) * o.dz - (z - o.z) * o.dx,
    d = q.e.two ? (l >= 0 ? 1 : -1) : 1;
  R.ask = false;
  v.goal = { e: q.e, d, s: clamp(d > 0 ? q.s : q.e.len - q.s, 9, Math.max(9, q.e.len - 7)), x: o.x, z: o.z, plan: null };
  v.hold_ = 0;
  if (!cabPlan(v)) {
    UI.say('Driver', 'No road goes there, saab. Show me another place.', 3);
    v.goal = null;
    R.ask = true;
    return;
  }
  R.len = v.goal.len;
  R.pay = Math.round((28 + R.len * 0.03) * tune.fare_pay);
  UI.say('Driver', 'Theek hai. Baitho.', 2);
  UI.hint('{act} skip the ride   {enter} get off');
}
/* shortest way over the lanes, one-way signs respected: which lane comes after which */
function cabPlan(v) {
  const G = v.goal,
    n0 = v.d > 0 ? v.e.b : v.e.a,
    N = MAP.nx.length,
    C = new Float64Array(N).fill(1e9),
    P = new Array(N),
    H = [[0, n0]];
  if (v.e === G.e && v.d === G.d && G.s > v.s + 4) {
    G.plan = [];
    G.len = G.s - v.s;
    return true;
  }
  C[n0] = 0;
  const t = G.d > 0 ? G.e.a : G.e.b;
  while (H.length) {
    let b = 0;
    for (let i = 1; i < H.length; i++) if (H[i][0] < H[b][0]) b = i;
    const [c, n] = H.splice(b, 1)[0];
    if (c > C[n]) continue;
    if (n === t && !(c === 0 && v.e === G.e && v.d !== G.d)) break;
    for (const q of OUT[n]) {
      if ((q.e.name && MAP.names[q.e.name] === 'x') || (n === n0 && q.e === v.e && OUT[n].length > 1)) continue;
      const m = q.d > 0 ? q.e.b : q.e.a,
        /* round a closed street, if there is a way round */ k =
          c + q.e.len * [1, 1, 1.05, 1.35, 1.9, 1.05, 1.1][q.e.cls] * (TR.closed.has(q.e.i) ? 9 : 1);
      if (k < C[m]) {
        C[m] = k;
        P[m] = [n, q];
        H.push([k, m]);
      }
    }
  }
  if (C[t] > 1e8) return false;
  const L = [{ e: G.e, d: G.d }];
  let n = t,
    len = v.e.len - v.s + G.s;
  for (let i = 0; n !== n0 && i < N; i++) {
    const [a, q] = P[n];
    L.push(q);
    len += q.e.len;
    n = a;
  }
  L.reverse();
  G.plan = L;
  G.len = len;
  return true;
}
function cabAI(v, dt, la) {
  const G = v.goal;
  if (!G.plan && !cabPlan(v)) {
    v.goal = null;
    return;
  }
  if (G.plan.length) v.nx = G.plan[0];
  const e0 = v.e,
    d0 = v.d,
    end = v.e === G.e && v.d === G.d && !G.plan.length,
    rem = end ? G.s - v.s : 1e9;
  if (rem < 40) {
    v.k = nLanes(v.e) - 1;
    v.turn = 1;
  }
  v.fac = Math.max(v.fac, 1.12);
  la(v, dt);
  if (v.e !== e0 || v.d !== d0) {
    /* a crossing taken in one sweep uses up several streets of the route at once */ const i = G.plan.findIndex(
      q => q.e === v.e && q.d === v.d,
    );
    if (i >= 0) G.plan.splice(0, i + 1);
    else G.plan = null;
    if (G.plan && G.plan.length) v.nx = G.plan[0];
  }
  if (rem < 60) {
    const lim = Math.sqrt(2 * 2.6 * Math.max(0, rem - 0.3));
    if (v.v > lim) v.v = Math.max(lim, v.v - 7 * dt);
    if (rem < 0.8 || (rem < 4 && v.v < 0.3)) {
      v.v = 0;
      v.hold_ = 2;
      G.there = true;
    }
  }
}
function cabThere(R) {
  const v = R.v,
    pay = Math.min(PL.money, R.pay || 30);
  v.goal = null;
  v.fac = 0.95;
  if (!R.paid) {
    R.paid = true;
    PL.money -= pay;
    SND.jingle('money');
    UI.toast('Meter ₹' + pay);
    if (pay < (R.pay || 0)) UI.say('Driver', 'That is all? Next time you walk, boss.', 2.6);
  }
  if (UI.way && hyp(UI.way.x - v.x, UI.way.z - v.z) < 60) UI.setWay(UI.way.x, UI.way.z);
  v.hold_ = 4;
  rideOff(true);
}
function cabSkip() {
  const R = PL.ride,
    v = R.v,
    G = v.goal;
  if (!G || R.skip) return;
  R.skip = true;
  fadeTo(
    () => {
      if (PL.ride !== R || !v.goal) return;
      const o = laneAt(G.e, G.d, G.s - 0.5, laneOff(G.e, nLanes(G.e) - 1), {});
      Object.assign(v, {
        e: G.e,
        d: G.d,
        s: G.s - 0.5,
        k: nLanes(G.e) - 1,
        x: o.x,
        z: o.z,
        yaw: Math.atan2(o.dx, o.dz),
        v: 0,
        vx: 0,
        vz: 0,
        y0: 0,
        y: 0,
        off: laneOff(G.e, nLanes(G.e) - 1),
        nx: nextLane(G.e, G.d),
      });
      v.tOff = v.off;
      G.plan = [];
      for (let i = VEHS.length - 1; i >= 0; i--) {
        const q = VEHS[i];
        if (q !== v && !q.keep && hyp(q.x - v.x, q.z - v.z) < 12) {
          if (q.park) q.park.live = false;
          VEHS.splice(i, 1);
        }
      }
      ridePlace(R);
      populateReset();
      CAM.snap = true;
      CAM.base = v.yaw;
      CAM.off = 0;
    },
    'A little later',
    'The meter kept running',
  );
}
/* where he is, carried by the vehicle, tilting with it */
const _rq = new THREE.Quaternion(),
  _re = new THREE.Euler(),
  _rv = new V3(),
  _rq2 = new THREE.Quaternion();
function ridePlace(R) {
  const v = R.v,
    p = PL.person;
  _re.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ');
  _rq.setFromEuler(_re);
  _rv.set(R.x, R.y, R.z).applyQuaternion(_rq);
  PL.x = v.x + _rv.x;
  PL.y = v.y + _rv.y;
  PL.z = v.z + _rv.z;
  PL.yaw = wrapA(v.yaw + R.yaw);
  PL.vx = v.vx || 0;
  PL.vz = v.vz || 0;
  PL.yv = null;
  PL.air = false;
  PL.topY = PL.y;
  PL.deck = null;
  p.rootQ = (p.rootQ || new THREE.Quaternion()).copy(_rq).multiply(_rq2.setFromAxisAngle(_AY, R.yaw));
}
function rideStep(dt) {
  const R = PL.ride,
    v = R.v,
    p = PL.person,
    b = bodyOf(p);
  PL.inv = Math.max(0, PL.inv - dt);
  PL.st = Math.min(100, PL.st + dt * 14);
  PL.block = false;
  PL.act = null;
  PL.sp = 0;
  PL.hip = PL.ln = PL.lp = 0;
  PL.ssp = 0;
  b.fm = 0;
  b.near = 1;
  b.wall = null;
  if (v.gone || !VEHS.includes(v) || v.blown || v.hp <= 0 || (v.ai === 'dyn' && hyp(v.vx, v.vz) > 6)) {
    const bad = v.ai === 'dyn';
    if (!bad || (R.kind === 'cab' && v.hp <= 0) || v.gone || v.blown) {
      endRide();
      return;
    }
  }
  R.t += dt;
  if (R.kind === 'bus') {
    /* down the aisle, a hand on the rail */ const g = R.go;
    let walk = 0;
    if (g) {
      const dx = g.x - R.x,
        dz = g.z - R.z,
        l = hyp(dx, dz);
      if (l < 0.04) {
        R.x = g.x;
        R.z = g.z;
        R.yaw = dampA(R.yaw, g.yaw, 9, dt);
        if (g.sit) R.y = damp(R.y, g.y, 9, dt);
        if (Math.abs(wrapA(R.yaw - g.yaw)) < 0.08 && (!g.sit || Math.abs(R.y - g.y) < 0.03)) {
          R.go = null;
          R.sit = !!g.sit;
          if (g.sit) R.y = g.y;
          g.then && g.then();
          if (PL.ride !== R) return;
        }
      } else {
        walk = Math.min(1.5, 0.4 + l * 3);
        R.x += (dx / l) * Math.min(l, walk * dt);
        R.z += (dz / l) * Math.min(l, walk * dt);
        R.yaw = dampA(R.yaw, Math.atan2(dx, dz), 9, dt);
      }
    }
    ridePlace(R);
    PL.ssp = walk;
    p.st = walk > 0.1 ? 'stoop' : R.sit || (g && g.sit) ? 'busseat' : 'strap';
    b.fm = walk > 0.1 ? 1 : R.sit ? 0 : 2;
    if (!R.paid && R.t > 2.6) {
      R.paid = true;
      const f = Math.min(10, PL.money);
      PL.money -= f;
      UI.say(
        'Conductor',
        ['Kidhar jaana hai? Dus rupaye, chhutta do.', 'Ticket, ticket! Kidhar jaana hai?', 'Aage chalo, aage! Kidhar jaana hai?'][
          Math.floor(rng() * 3)
        ],
        3,
      );
      UI.toast(f ? 'Bus ticket ₹' + f : 'No money: the conductor looks the other way');
      SND.jingle('blip');
    }
  } else {
    ridePlace(R);
    p.st = 'ridesit';
    if (R.askT > 0) {
      v.hold_ = Math.max(v.hold_ || 0, 0.5);
      if ((R.askT -= dt) <= 0) askWhere();
    } else if (R.ask && !UI.mapOpen) {
      if (UI.way) cabTo(UI.way.x, UI.way.z);
      else {
        v.hold_ = 0.5;
        if ((R.nag = (R.nag || 6) - dt) < 0) {
          R.nag = 9;
          UI.toast('{act} show him the map   {enter} get out');
        }
      }
    }
    if (v.goal && v.goal.there) {
      cabThere(R);
      return;
    }
    if (v.goal) UI.obj('Taxi to your mark  ·  ' + Math.round(hyp(v.goal.x - v.x, v.goal.z - v.z)) + ' m');
  }
  SND.engTick && SND.engTick(v, v.brake ? 0 : 0.5, dt);
  if (R.stop) {
    v.hold_ = 0.5;
    if (v.v < 0.5) rideOut();
  }
  syncPerson();
}
/* E while riding */
function rideAct() {
  const R = PL.ride;
  if (!R || R.go || R.stop) return null;
  if (R.kind === 'cab')
    return R.v.goal
      ? { txt: 'Skip the ride', fn: cabSkip }
      : R.ask
        ? {
            txt: 'Show him the map',
            fn: () => {
              UI.map(true);
            },
          }
        : null;
  return R.sit
    ? {
        txt: 'Stand up',
        fn: () => {
          R.sit = false;
          R.y = busAt(R.v).fl;
          R.go = { x: 0.06, z: R.z + 0.28, yaw: 0 };
        },
      }
    : {
        txt: 'Sit down',
        fn: () => {
          const [L, sy] = rideSeats(R),
            z = L.filter(z => !busTaken(R.v, 0.62, z)).sort((a, b) => Math.abs(a - R.z) - Math.abs(b - R.z))[0] ?? L[0] ?? -1.6;
          R.go = {
            x: 0.06,
            z: z + 0.34,
            yaw: PI / 2,
            then: () => {
              R.go = { x: 0.6, z: z + 0.1, yaw: 0, sit: true, y: sy - PELV * (HERO.size || 1) };
            },
          };
        },
      };
}
HOOK.sim.push(() => {
  if (PL.ride) GAME.act = rideAct();
  else if (PL.mo) GAME.act = null;
});
/* F while riding: a cab stops for you; a bus can be left at the stop or, if you must, from the platform while it rolls */
function rideOff(paid) {
  const R = PL.ride,
    v = R.v,
    sp = Math.abs(v.v);
  if (R.kind === 'cab') {
    if (R.stop && sp > 1.5) {
      const s = R.s;
      endRide(true);
      leap(v, s);
      return;
    }
    R.stop = true;
    if (!paid && v.goal && !R.paid) {
      R.paid = true;
      const f = Math.min(PL.money, Math.round((28 + (R.len - hyp(v.goal.x - v.x, v.goal.z - v.z)) * 0.02) * tune.fare_pay));
      PL.money -= Math.max(0, f);
      UI.toast('Meter ₹' + Math.max(0, f));
    }
    v.goal = null;
    if (sp > 0.5) UI.toast('Rok do, bhau');
    return;
  }
  if (R.leaving) {
    if (sp > 1.2) {
      endRide(true);
      leap(v, 1);
    }
    return;
  }
  R.leaving = true;
  const out = () => {
    if (Math.abs(v.v) < 3.2) rideOut();
    else {
      endRide(true);
      leap(v, 1);
    }
  };
  R.sit = false;
  R.y = busAt(v).fl;
  if (v.v < 4) v.hold_ = 1.2;
  R.go = {
    x: 0.06,
    z: R.z,
    yaw: PI,
    then: () => {
      R.go = { x: 0.42, z: busAt(v).zi, yaw: 1.2, then: out };
    },
  };
  if (Math.abs(R.z - busAt(v).zi) < 0.96) R.go = { x: 0.42, z: busAt(v).zi, yaw: 1.2, then: out };
}
function rideOut() {
  const R = PL.ride,
    v = R.v,
    seat = R.seat;
  v.hold_ = Math.max(v.hold_ || 0, 2.2);
  endRide(true);
  getDown(v, seat);
  UI.obj('');
}
function leap(v, s) {
  const sp = hyp(v.vx, v.vz),
    X = v.vx * 0.8 + Math.cos(v.yaw) * s * 2.2,
    Z = v.vz * 0.8 - Math.sin(v.yaw) * s * 2.2,
    q = vPt(v, s * (v.S.hw + 0.5), v.type === 'bus' ? busAt(v).z : v.S.drv[2]);
  PL.x = q[0];
  PL.z = q[1];
  PL.y = groundAt(q[0], q[1], v.y0 + 0.5) + 0.3;
  PL.topY = PL.y;
  if (sp < 13) {
    rollMo(Math.atan2(X, Z), clamp(hyp(X, Z) * 0.8, 3.4, 8.5), 0.72);
    if (sp > 6) hurtPlayer((sp - 6) * 1.5, 0, 0, false);
  } else heroFall(X, Z, (sp - 6) * 2);
}
function endRide(quiet) {
  const R = PL.ride;
  if (!R) return;
  const v = R.v,
    p = PL.person;
  PL.ride = null;
  p.rootQ = null;
  p.st = 'idle';
  PL.ghost = 0;
  PL.ssp = null;
  v.keep = R.keep;
  v.goal = null;
  SND.engine(null);
  CAM.yaw = (CAM.base ?? CAM.yaw) + CAM.off;
  UI.obj('');
  if (quiet) return;
  const q = vPt(v, R.s * (v.S.hw + 0.7) || v.S.hw + 0.7, 0);
  PL.x = q[0];
  PL.z = q[1];
  PL.y = Math.max(0, groundAt(q[0], q[1], v.y0 + 0.5));
  PL.vx = PL.vz = 0;
  pushOut(PL, 0.3);
  syncPerson();
}
/* the camera goes with the vehicle, and yours is the look round */
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    const R = PL.ride;
    if (!R) return uc(dt);
    const st = PL.person.st_,
      k = MOUSE.t;
    PL.on = R.v;
    if (MOUSE.t > 1.3 && R.kind === 'bus') MOUSE.t = 1.2;
    try {
      uc(dt);
    } finally {
      PL.on = null;
      if (R.kind === 'bus') MOUSE.t = k;
    }
    void st;
  };
}
/* E: the bus or the cab in front of you */
HOOK.act.push(() => {
  if (PL.on || PL.ride || PL.mo || PL.air || PL.person.st === 'down' || GAME.war) return null;
  let B = null,
    bd = 3.1;
  vehiclesNear(PL.x, PL.z, 8, v => {
    if (Math.abs(v.v) > 3.4 || Math.abs(v.y0 - PL.y) > 1.2) return;
    if (v.type === 'bus' && v.driver && v.ai === 'lane' && !v.S.far) {
      const q = vPt(v, v.S.hw + 0.4, busAt(v).z),
        d = hyp(q[0] - PL.x, q[1] - PL.z);
      if (d < Math.min(bd, 2.4)) {
        bd = d;
        B = v;
      }
    } else if (isFree(v)) {
      const [x, z] = vLoc(v, PL.x, PL.z),
        d = hyp(Math.max(0, Math.abs(x) - v.S.hw), Math.max(0, Math.abs(z) - v.S.hl));
      if (d < Math.min(bd, 1.7)) {
        bd = d;
        B = v;
      }
    }
  });
  if (!B) return null;
  const v = B;
  if (v.type === 'bus')
    return {
      txt: 'Get on the bus  ·  ₹10',
      fn: () => {
        v.hold_ = 3;
        goTo(v, 'rear', () => rideStart(v, 'bus', 1));
      },
    };
  return {
    txt: v.type === 'auto' ? 'Take the auto' : 'Take the taxi',
    fn: () => {
      v.hold_ = 4;
      boardCab(v);
    },
  };
});
/* ---------- the people in a bus near you: a conductor in khaki and a few passengers ---------- */
const BUSSEAT = [];
for (const z of [2.0, 1.1, 0.2, -0.7, -1.6, -2.5]) for (const x of [-0.62, 0.62, -0.95, 0.95]) BUSSEAT.push([x, z]);
const busTaken = (v, x, z) => (v.pax || []).some(q => q.seat && Math.abs(q.lx - x) < 0.2 && Math.abs(q.lz - z) < 0.2);
function busFolk(v) {
  if (v.pax) return v.pax;
  const R = RNG(v.id * 3571 + 9),
    n = Math.min([2, 5, 8, 12][Q.level], 2 + R.i(1, 9)),
    L = (v.pax = []),
    used = new Set();
  for (let i = 0; i < n; i++) {
    const k = R.i(0, BUSSEAT.length - 1);
    if (used.has(k)) continue;
    used.add(k);
    const [x, z] = BUSSEAT[k],
      c = newPerson(R, 0, 0, 0, 0, 0);
    c.o.umb = c.o.bag = null;
    c.lx = x;
    c.lz = z + 0.1;
    c.seat = true;
    c.st = 'busseat';
    c.lyaw = 0;
    c.ly = 1.11 - PELV * (c.o.size || 1);
    L.push(c);
  }
  const c = newPerson(R, 'cabbie', 0, 0, 0, 0);
  c.o.shirt = c.o.pant = KHAKI;
  c.o.umb = c.o.bag = null;
  c.o.phone = 0;
  c.cond = true;
  c.lx = -0.06;
  c.lz = -1.9;
  c.ly = 0.62;
  c.lyaw = PI;
  c.st = 'strap';
  L.push(c);
  return L;
}
{
  const dd = drawDriver;
  drawDriver = function (v, q) {
    dd(v, q);
    if (v.type !== 'bus') return;
    const d = hyp(v.x - camera.position.x, v.z - camera.position.z);
    if (d > [16, 24, 32, 44][Q.level]) return;
    for (const c of busFolk(v)) {
      if (c.cond && PL.ride && PL.ride.v === v) {
        /* he comes along for the fare */ const R = PL.ride,
          t = R.paid || R.lv ? clamp(-1.9, busAt(v).rows[busAt(v).rows.length - 1] - 0.3, 1.5) : clamp(R.z + 0.75, -2.7, 1.5);
        c.lz = toward(c.lz, t, 1.2 * FDT);
        c.sp = Math.abs(c.lz - t) > 0.02 ? 1.2 : 0;
        c.st = c.sp ? 'stoop' : 'strap';
        c.lyaw = dampA(c.lyaw, c.sp ? (t < c.lz ? PI : 0) : Math.atan2(R.x - c.lx, R.z - c.lz), 7, FDT);
      }
      (c.rootQ = c.rootQ || new THREE.Quaternion()).copy(q).multiply(_rq2.setFromAxisAngle(_AY, c.lyaw));
      _dp.set(c.lx, c.ly, c.lz).applyMatrix4(_vm);
      c.x = _dp.x;
      c.y = _dp.y;
      c.z = _dp.z;
      c.yaw = v.yaw + c.lyaw;
      if (!c.sp) c.sp = 0;
      animate(c, FDT);
      drawPerson(c, 1);
    }
  };
}
{
  /* standing under a low ceiling with one hand on the rail; the knees take up the bumps */
  const M = mkMove(
    [
      [
        0,
        {
          dip: -0.075,
          bd: 0.16,
          hp: 0.12,
          hk: 0.55,
          la: 0.22,
          ra: -0.22,
          L: [0.26, 0.92, 0.1],
          R: [-0.3, 1.52, 0.2],
          l: [0.17, 0.102, 0.06],
          r: [-0.17, 0.102, -0.08],
          gr: 0,
        },
      ],
    ],
    { base: Object.assign({}, GETB, { wR: 1, wl: 1, wr: 1, Rp: [-1, -0.7, -0.3], lp: [0.25, 0, 1], rp: [-0.25, 0, 1] }) },
  );
  POSES.strap = {
    feet: 2,
    bl: 0.25,
    rel: 0.2,
    clip: c => (c.o.k === 'f' ? 'fidle1' : 'idle1'),
    v(c, b, V) {
      moveAt(M, 0, V);
      const t = c.t;
      V[PN.dip] -= 0.012 * Math.sin(t * 5.3 + c.id);
      V[PN.sb] = 0.035 * Math.sin(t * 1.9 + c.id);
      V[PN.bd] += 0.02 * Math.sin(t * 2.7);
    },
    post(c) {
      if (NBn === NB && GRIPR) {
        curl(c, RFIN, GRIPR, 0.9);
        for (const i of RFIN) fkBone(i, c.q);
      }
    },
  };
  POSES.stoop = {
    feet: 1,
    bl: 0.2,
    clip: c => loco(c),
    v(c, b, V) {
      moveAt(M, 0, V);
      V[PN.dip] = 0;
      V[PN.bd] = 0.24;
      V[PN.wR] = V[PN.wl] = V[PN.wr] = 0;
    },
    pre(c, b) {
      sinkBy(c, b, 0.06);
    },
  };
  const S = mkMove([[0, { bd: 0.02, l: [0.13, 0.1, 0.42], r: [-0.13, 0.1, 0.44] }]], {
    base: Object.assign({}, GETB, { wl: 1, wr: 1, lp: [0.12, 0.6, 1], rp: [-0.12, 0.6, 1] }),
  });
  POSES.busseat = {
    feet: 0,
    bl: 0.3,
    clip: c => (c.o.k === 'f' ? 'fsit' : c.var % 2 ? 'sit1' : 'sit2'),
    v(c, b, V) {
      moveAt(S, 0, V);
    },
  };
  const T = mkMove([[0, { bd: -0.05, l: [0.12, 0.24, 0.56], r: [-0.12, 0.24, 0.58] }]], {
    base: Object.assign({}, GETB, { wl: 1, wr: 1, lp: [0.12, 0.6, 1], rp: [-0.12, 0.6, 1] }),
  });
  POSES.ridesit = {
    feet: 0,
    bl: 0.2,
    clip: 'sit1',
    v(c, b, V) {
      moveAt(T, 0, V);
    },
  };
}
