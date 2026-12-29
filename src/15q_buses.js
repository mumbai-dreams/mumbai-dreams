/* ============================================================
   15q  BUSES: which kind runs where and when, who sits in it, doors that open at the stop, the voice of the new ones, the way upstairs.
        Every one of them is v.type 'bus' and wears a body of its own: v.S = VEH[kind] with S.bus, S.doors, S.eng, S.far, S.sp (see vehSpecs in 12_vehicles.js).
        kinds: bus (old double-decker) bus1 (single-decker) edd (electric double-decker) emidi (electric midi) stbus (state bus) slbus (sleeper coach) scbus (school) tour (open top) apbus (airport)
   ============================================================ */
/* the old double-decker's floor and doors, also the single-decker's: whoever asks busAt(v) gets the numbers for the bus in front of him */
const BUS0 = { z: -3.9, zi: -3.56, za: -2.95, zf: 4.0, fl: 0.62, sy: 1.11, rows: [2.0, 1.1, 0.2, -0.7, -1.6, -2.5] },
  busAt = v => (v && v.S && v.S.bus) || BUS0;
/* ---------- who runs where: state buses and sleeper coaches near the terminus and at night, school buses before and after lessons, the open one along the sea ---------- */
function busKind(x, z) {
  const h = TR.hour,
    near = (k, r) => (LMK[k] ? sat(1.25 - hyp(LMK[k].x - x, LMK[k].z - z) / r) : 0),
    nm = mixE ? mixName(mixE) : '',
    night = h < 5 || h >= 22 ? 1 : h >= 19.5 ? 0.5 : 0,
    day = h >= 5 ? 1 : 0,
    st = Math.max(near('csmt', 900), near('crawford', 700)),
    W = {
      bus: 20 * day,
      bus1: 24 * day,
      edd: 17 * day,
      emidi: 12 * day * (nm === 'main' ? 0.6 : 1.2),
      stbus: 5 + 13 * st + 6 * night,
      slbus: 0.8 + night * (7 + 9 * st),
      scbus: (h > 6.3 && h < 9.3) || (h > 12 && h < 15.7) ? 13 : 0,
      tour: h > 9.5 && h < 22.5 ? 14 * near('gateway', 650) + (nm === 'sea' ? (h > 16 ? 15 : 5) : 0) : 0,
      apbus: 2.5 + 2 * night,
    };
  /* not three of the same behind each other */ for (const v of VEHS)
    if (v.type === 'bus' && !v.gone && v.S && W[v.S.key] && hyp(v.x - x, v.z - z) < 260) W[v.S.key] *= 0.45;
  let n = 0;
  for (const k in W) if (VR.types[k]) n += W[k];
  let r = rng() * n;
  for (const k in W) if (VR.types[k] && (r -= W[k]) <= 0) return k;
  return 'bus';
}
/* put the body of a kind on a fresh bus */
function busWear(v, k, o) {
  const S = VEH[k];
  if (!S || !S.key) return v;
  v.S = S;
  if (k === 'bus' || k === 'bus1') return v;
  v.H = HANDLE[k] || v.H;
  const as = { type: k, S, H: v.H };
  if (HX[k]) v.X = hxOf(as);
  /* its own card for the traffic: length, width, bend, patience */ if (typeof driverOf === 'function' && DRIVER[k]) v.Kd = driverOf(as);
  if (!(o && o.paint) && PAINTS[k]) v.paint = srgb(PAINTS[k][(v.id * 5) % PAINTS[k].length]);
  if (k === 'stbus') v.liv = v.id & 1;
  /* to Pune or to Nashik */ if (typeof MOTORX !== 'undefined' && MOTORX[k]) v._mx = Object.assign({}, MOTORX[k]);
  return v;
}
{
  const pl = putOnLane;
  putOnLane = function (...a) {
    const v = pl(...a);
    if (v.type === 'bus' && v.S.sp) v.fac *= v.S.sp;
    return v;
  };
}
/* the eye of whoever drives sits where that bus has its driver */
{
  const was = VIEWAT.bus;
  let k0 = null;
  HOOK.sim.push(() => {
    const v = PL.on || (PL.ride && PL.ride.v),
      k = v && v.type === 'bus' ? v.S.key : null;
    if (k !== k0) {
      k0 = k;
      VIEWAT.bus = VIEWAT[k] || was;
    }
  });
}
/* smoke from the pipe: more from the old state bus, none from the electric ones */
{
  const P = {
    stbus: [-0.86, 0.5, 1.9],
    scbus: [-0.86, 0.46, 1.2],
    slbus: [-0.9, 0.42, 0.9],
    apbus: [-0.9, 0.42, 0.7],
    tour: [-0.8, 0.46, 1.3],
    edd: null,
    emidi: null,
  };
  driveFX = (old =>
    function (v, dt) {
      const k = v.type === 'bus' && v.S ? v.S.key : '';
      if (!(k in P)) return old(v, dt);
      const was = PIPE.bus;
      PIPE.bus = P[k];
      try {
        old(v, dt);
      } finally {
        PIPE.bus = was;
      }
    })(driveFX);
}
/* ---------- doors: open at the stop, for whoever gets in or out, and shut again with a sigh ---------- */
function busDoors(v, dt) {
  const D = v.S.doors;
  if (!D) return;
  const me = (PL.mo && PL.mo.v === v) || (PL.ride && PL.ride.v === v && (PL.ride.leaving || PL.ride.t < 1.6)),
    want = (v.at && v.at.t > 0.9) || me || (PEDS.some(p => (p.inV === v || p.bv === v) && !p.gone) && Math.abs(v.v) < 1) || v.open ? 1 : 0;
  let k = v.dk || 0;
  if (k === want) {
    if (!k) return;
  } else {
    if (!k || k === 1) {
      if (hyp(v.x - PL.x, v.z - PL.z) < 45 && SND.door) SND.door(v);
    }
    k = toward(k, want, dt * 0.95);
  }
  v.dk = k;
  const m = dmOf(v),
    H = v.S.hinge,
    e = k * k * (3 - 2 * k);
  if (!m.row) return;
  for (const [slot, part, a] of D) {
    if (!H[part]) continue;
    m.piv[slot] = H[part];
    m.ang[slot] = m.want[slot] = a * e;
    m.vel[slot] = 0;
  }
  dmWrite(v);
}
HOOK.sim.push(dt => {
  for (const v of VEHS) if (v.type === 'bus' && v.S.doors && (v.dk || hyp(v.x - PL.x, v.z - PL.z) < 80)) busDoors(v, dt);
});
/* ---------- the floor under somebody inside: a step up to the last rows, the stairs, the upper deck ---------- */
function busFloor(v, R) {
  const B = busAt(v),
    U = B.up;
  if (
    U &&
    R.x < U.stair[2] &&
    R.z > Math.min(U.stair[0], U.stair[1]) - 0.12 &&
    R.z < Math.max(U.stair[0], U.stair[1]) + 0.12 &&
    (R.lv || R.up)
  ) {
    const f = sat((R.z - U.stair[0]) / (U.stair[1] - U.stair[0]));
    if (R.up && f > 0.96) R.lv = 1;
    if (R.down && f < 0.04) R.lv = 0;
    return lerp(B.fl, U.fl, f);
  }
  return R.lv ? U.fl : B.step && R.z < B.step[0] ? B.step[1] : B.fl;
}
ridePlace = (old =>
  function (R) {
    if (R.kind === 'bus' && R.v.S.bus && !R.sit && !(R.go && R.go.sit)) R.y = busFloor(R.v, R);
    old(R);
  })(ridePlace);
/* walk along a row of places inside the bus, then do something */
function busWalk(R, L, end) {
  const P = L.map(q => ({ x: q[0], z: q[1] })),
    nx = i => {
      if (i >= P.length) {
        R.go = null;
        end && end();
        return;
      }
      const a = P[i],
        b = P[i + 1] || a,
        p = i ? P[i - 1] : R;
      R.go = { x: a.x, z: a.z, yaw: Math.atan2(b === a ? a.x - p.x : b.x - a.x, b === a ? a.z - p.z : b.z - a.z), then: () => nx(i + 1) };
    };
  nx(0);
}
/* two decks: he goes up, that is why one takes this bus. Down again before he gets off */
rideStart = (old =>
  function (v, kind, s) {
    old(v, kind, s);
    const R = PL.ride,
      U = kind === 'bus' && busAt(v).up;
    if (!U || !R) return;
    R.up = 1;
    busWalk(R, [[0.06, busAt(v).za], ...U.way], () => {
      R.lv = 1;
      R.up = 0;
      UI.hint('{enter} get off   {act} sit down or stand up   {cam} look out');
      const a = PL.ride === R && !R.leaving && !R.down && rideAct();
      if (a) a.fn();
    });
  })(rideStart);
rideOff = (old =>
  function (paid) {
    const R = PL.ride;
    if (!R || R.kind !== 'bus' || !(R.lv || R.up) || R.leaving || R.down) {
      if (!(R && R.down)) old(paid);
      return;
    }
    const v = R.v,
      U = busAt(v).up,
      B = busAt(v);
    R.down = 1;
    R.sit = false;
    R.go = null;
    if (Math.abs(v.v) < 4) v.hold_ = Math.max(v.hold_ || 0, 7);
    busWalk(R, [[0.06, R.z], [0.06, U.way[U.way.length - 1][1]], ...U.way.slice(0, -1).reverse(), [0.1, B.za]], () => {
      R.lv = R.up = R.down = 0;
      old(paid);
    });
  })(rideOff);
/* where he can sit: [rows, hip height] */
const rideSeats = R => {
  const B = busAt(R.v),
    U = R.lv && B.up;
  if (!U) return [B.rows, B.sy];
  /* upstairs everybody wants the first row */ const f = U.rows.filter(z => !busTaken(R.v, 0.62, z));
  return [f.length ? [Math.max(...f)] : U.rows, U.sy];
};
/* ---------- through your own eyes: C while you ride, best from the upper deck ---------- */
const BUSEYE = { on: 0, a: 0, p: 0, b: 0, e: new THREE.Euler(), q: new THREE.Quaternion(), v: new V3() };
HOOK.key.push(c => {
  const R = PL.ride;
  if (c !== 'KeyC' || !R || R.kind !== 'bus') return false;
  BUSEYE.on ^= 1;
  BUSEYE.a = BUSEYE.p = 0;
  BUSEYE.b = R.v.yaw + (R.sit ? 0 : R.yaw);
  UI.toast(BUSEYE.on ? 'Camera: your own eyes' : 'Camera: outside');
  return true;
});
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    const R = PL.ride,
      on = BUSEYE.on && R && R.kind === 'bus',
      mx = MOUSE.dx,
      my = MOUSE.dy;
    uc(dt);
    if (!on || PL.ride !== R) return;
    const E = BUSEYE,
      v = R.v,
      k = 0.0022 * (GAME.sens || 1),
      sit = R.sit || (R.go && R.go.sit);
    E.a = clamp(wrapA(E.a - mx * k), -2.5, 2.5);
    E.p = clamp(E.p - my * k, -1.1, 0.9);
    E.b = dampA(E.b, v.yaw + (sit ? 0 : R.yaw), sit ? 14 : 4, dt);
    E.q.setFromEuler(E.e.set(v.pitch || 0, v.yaw, v.roll || 0, 'YXZ'));
    E.v.set(R.x, R.y + (sit ? PELV * (HERO.size || 1) + 0.64 : 1.58), R.z + 0.07).applyQuaternion(E.q);
    camera.position.set(v.x + E.v.x, v.y + E.v.y, v.z + E.v.z);
    camera.quaternion.setFromEuler(E.e.set(E.p - (v.pitch || 0) * 0.5, E.b + PI + E.a, -(v.roll || 0) * 0.6 * Math.cos(E.a), 'YXZ'));
    CAM.yaw = wrapA(E.b + E.a);
    CAM.p.copy(camera.position);
    CAM.fov = 68;
    if (Math.abs(camera.fov - 68) > 0.02) {
      camera.fov = 68;
      camera.updateProjectionMatrix();
    }
    FCAM.hide = true;
  };
}
/* ---------- the others inside ---------- */
busFolk = (old =>
  function (v) {
    if (v.pax || !v.S.bus) return old(v);
    const B = v.S.bus,
      R = RNG(v.id * 3571 + 9),
      L = (v.pax = []),
      sx = B.sx || 1,
      spots = [];
    for (const [rows, sy, k] of [
      [B.rows, B.sy, B.up ? 0.5 : 1],
      [B.up ? B.up.rows : [], B.up ? B.up.sy : 0, 1],
    ])
      for (const z of rows) for (const x of [-0.95, -0.6, 0.6, 0.95]) if (R() < k) spots.push([x * sx, z, sy]);
    const n = B.n === 0 || B.crew === 'aunty' ? 0 : Math.min([3, 6, 9, 13][Q.level], 3 + R.i(0, 10), spots.length);
    for (let i = 0; i < n; i++) {
      const [x, z, y] = spots.splice(R.i(0, spots.length - 1), 1)[0],
        c = newPerson(R, 0, 0, 0, 0, 0);
      c.o.umb = c.o.bag = null;
      Object.assign(c, { lx: x, lz: z + 0.1, seat: true, st: 'busseat', lyaw: 0, ly: y - PELV * (c.o.size || 1) });
      L.push(c);
    }
    if (B.crew === null) return L;
    let c = newPerson(R, 'cabbie', 0, 0, 0, 0);
    if (B.crew === 'aunty') {
      for (let i = 0; i < 14 && c.o.k !== 'f'; i++) c = newPerson(R, 0, 0, 0, 0, 0);
    } else {
      c.o.shirt = c.o.pant = KHAKI;
      c.cond = true;
    }
    c.o.umb = c.o.bag = null;
    c.o.phone = 0;
    c.lx = B.crew === 'aunty' ? 0.3 : -0.06;
    c.lz = B.crew === 'aunty' ? B.za + 0.1 : clamp(-1.9, Math.min(...B.rows), 1.5);
    c.lyaw = B.crew === 'aunty' ? 1.2 : PI;
    c.st = 'strap';
    c.ly = busFloor(v, { x: c.lx, z: c.lz });
    L.push(c);
    return L;
  })(busFolk);
{
  const dd = drawDriver;
  drawDriver = function (v, q) {
    if (v.type === 'bus' && v.S.bus && v.pax) for (const c of v.pax) if (c.cond) c.ly = busFloor(v, { x: c.lx, z: c.lz });
    dd(v, q);
  };
}
/* ---------- the new ones say the next stop. Named after the street the pole stands in ---------- */
{
  const nameOf = q => {
    const n = MAP.names[q.e.name] || '';
    return n && n.length > 2 ? n : 'City Centre';
  };
  let said = null;
  HOOK.sim.push(() => {
    const R = PL.ride,
      v = R && R.kind === 'bus' ? R.v : null;
    if (!v || !v.S.voice || !v.e || v.at) return;
    const n = nextStop(v, 75);
    if (!n || said === n[0].id) return;
    said = n[0].id;
    const s = nameOf(n[0]),
      T = `Next stop, ${s}.`;
    if (SND.announce) SND.announce(`पुढील थांबा, ${s}.`, `अगला स्टॉप, ${s}.`, T, 1, { bus: 1 });
    else UI.toast(T);
  });
}
/* ---------- a few wait at the kerb: at the terminus, by the old market, at the Gateway, on Marine Drive ---------- */
{
  const put = (k, x, z, R) => {
    const S = VEH[k];
    if (!S || !VR.types[k]) return;
    for (const cls of [2, 4]) {
      const q = nearestEdge(x, z, R, e => e.cls < cls && e.len > 34 && !e.quay);
      if (!q || q.e.hw < 4.4) continue;
      for (const ds of [0, 16, -16, 30, -30]) {
        const s = q.s + ds;
        if (s < S.hl + 9 || s > q.e.len - S.hl - 9) continue;
        const k2 = q.e.hw - S.hw - 0.16,
          c = edgeAt(q.e, s, {}),
          X = c.x + c.dz * k2,
          Z = c.z - c.dx * k2;
        if (blockAt(X, Z) >= 0 || !LAND(X, Z) || distSolid(X, Z, S.hw + 0.3) || PARKED.some(p => hyp(p.x - X, p.z - Z) < 5 + S.hl))
          continue;
        const i = PARKED.length;
        PARKED.push({
          i,
          type: k,
          x: X,
          z: Z,
          yaw: Math.atan2(c.dx, c.dz),
          paint: PAINTS[k].length > 1 ? srgb(PAINTS[k][i % PAINTS[k].length]) : undefined,
        });
        pkGrid.addBox(X, Z, X, Z, i);
        return;
      }
    }
  };
  HOOK.load.push(() => {
    const L = LMK;
    for (const [k, m, dx, dz] of [
      ['stbus', 'csmt', -60, 60],
      ['stbus', 'csmt', 90, -90],
      ['slbus', 'csmt', -110, -120],
      ['slbus', 'crawford', 60, 80],
      ['stbus', 'crawford', -70, -60],
      ['tour', 'gateway', -60, -40],
      ['apbus', 'taj', -70, 40],
      ['scbus', 'museum', 60, 70],
      ['scbus', 'churchgate', 90, 130],
      ['emidi', 'churchgate', -40, -60],
      ['edd', 'museum', -70, 60],
      ['ttvan', 'gateway', -110, 20],
    ])
      if (L[m])
        try {
          put(k, L[m].x + dx, L[m].z + dz, 160);
        } catch (e) {
          console.warn('parked bus', k, e.message);
        }
  });
}
