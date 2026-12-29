/* ============================================================
   18i  VEHICLES THAT COME WHEN CALLED: they drive the real streets to you, stop at the kerb and do their job
   ============================================================ */
/* v.script = { x, z | to(): [x, z], top, near, then(v), t }. Runs in the slot of scripted cars, so bumps do not turn it into ordinary traffic */
{
  const ra = rockyAI;
  rockyAI = function (v, dt) {
    if (v.script) scriptDrive(v, dt);
    else ra(v, dt);
  };
}
function scriptDrive(v, dt) {
  const q = v.script;
  q.t = (q.t || 0) + dt;
  if (v.hp < 60) v.hp = 60;
  let x = q.x,
    z = q.z;
  if (q.to) [x, z] = q.to();
  const d = hyp(x - v.x, z - v.z),
    near = q.near || 5;
  if (q.done) {
    driveVeh(v, 0, Math.abs(v.v) > 0.3 ? 1 : 0, 0, true, dt);
    hitSolids(v);
    settle(v, dt);
    v.turn = q.hazard ? 1 + (((GU.uTime.value * 2) | 0) % 2) : 0;
    if (q.idle) q.idle(v, dt);
    return;
  }
  if (d > 45 && !q.noJump) rejoin(v, hyp(PL.x - v.x, PL.z - v.z), dt);
  if ((d < near && Math.abs(v.v) < 2.2) || (d < near * 2.2 && q.t > (q.max || 40))) {
    q.done = true;
    q.t = 0;
    if (q.then) q.then(v);
    return;
  }
  if (q.t > (q.max || 40) + 25) {
    /* nobody waits for ever */ v.x = x;
    v.z = z;
    v.vx = v.vz = v.v = 0;
    v.y0 = v.y = groundAt(x, z, 2);
  }
  if (d < 32) pathDrive(v, dt, x, z, Math.min(q.top || 15, 3.5 + d * 0.42), d < near);
  else followRoute(v, dt, x, z, q.top || 15);
}
/* a spot on a street some way off that you are not looking at */
function farSpot(x, z, r0 = 70, r1 = 150) {
  let best = null;
  for (let i = 0; i < 40; i++) {
    const a = rng() * TAU,
      r = lerp(r0, r1, rng()),
      q = nearestEdge(x + Math.sin(a) * r, z + Math.cos(a) * r, 40, e => e.cls < 5 && e.len > 18);
    if (!q) continue;
    const o = laneAt(q.e, 1, clamp(q.s, 4, q.e.len - 4), laneOff(q.e, 0), {}),
      ex = o.x - camera.position.x,
      ez = o.z - camera.position.z,
      l = hyp(ex, ez) || 1;
    let ok = true;
    vehiclesNear(o.x, o.z, 9, () => {
      ok = false;
    });
    if (!ok || bridgeAt(o.x, o.z).on) continue;
    best = { x: o.x, z: o.z, yaw: Math.atan2(o.dx, o.dz) };
    if ((ex * camF.x + ez * camF.z) / l < 0.2) return best;
  }
  return best || roadSpot(x + r0, z, 200);
}
function callVeh(type, o, script) {
  const at = o.at || farSpot(PL.x, PL.z),
    v = newVeh(type, at.x, at.z, at.yaw, Object.assign({ ai: 'rocky', keep: true, noEnter: true, driver: srgb('#c9c2b0'), lights: 1 }, o));
  delete v.at;
  v.y0 = v.y = groundAt(at.x, at.z, 30);
  v.script = script;
  VEHS.push(v);
  return v;
}
const kerbNear = (x, z) => {
  const s = roadSpot(x, z, 90, 5);
  return { x: s.x, z: s.z };
};
/* the driver gets out and walks away like anybody else */
function stepOut(v, o) {
  const c = Math.cos(v.yaw),
    s = Math.sin(v.yaw);
  let spot = null;
  for (const [lx, lz] of [
    [-1, 0],
    [1, 0],
    [0, -1],
  ]) {
    const x = v.x + lx * c * (v.S.hw + 0.7) + lz * s * (v.S.hl + 0.7),
      z = v.z - lx * s * (v.S.hw + 0.7) + lz * c * (v.S.hl + 0.7);
    if (!distSolid(x, z, 0.35)) {
      spot = [x, z];
      break;
    }
  }
  v.driver = null;
  if (!spot) return null;
  const p = newPerson(RNG(rng() * 1e9), 'cabbie', spot[0], groundAt(spot[0], spot[1], v.y0 + 0.3), spot[1], v.yaw);
  if (v.hd && v.hd.o !== HERO) p.o = v.hd.o;
  if (o) Object.assign(p.o, o);
  p.o.umb = null;
  p.hp = 30;
  strollOff(p);
  PEDS.push(p);
  SND.door();
  return p;
}
function strollOff(p) {
  p.hold = p.keep = false;
  p.brain = null;
  const b = blockAt(p.x, p.z);
  if (b >= 0 && b < medOff) {
    p.b = b;
    p.rt = ringNearest(b, p.x, p.z);
    p.ins = 1.4;
    p.dir = rng() < 0.5 ? 1 : -1;
    p.wsp = 1.25;
    p.mode = 'walk';
    p.st = 'walk';
    p.tm = 9;
  } else {
    p.mode = 'flee';
    p.fx = Math.cos(p.yaw);
    p.fz = -Math.sin(p.yaw);
    p.tm = 3;
  }
}
/* back into the stream of traffic */
function driveOff(v) {
  v.script = null;
  v.noEnter = false;
  v.keep = false;
  v.siren = 0;
  v.turn = 0;
  const q = nearestEdge(v.x, v.z, 60, e => e.cls < 5);
  if (!q) {
    v.gone = true;
    return;
  }
  const o = edgeAt(q.e, q.s, {}),
    al = Math.sin(v.yaw) * o.dx + Math.cos(v.yaw) * o.dz;
  v.e = q.e;
  v.d = q.e.two && al < 0 ? -1 : 1;
  v.s = v.d > 0 ? q.s : q.e.len - q.s;
  v.k = 0;
  v.nx = nextLane(v.e, v.d);
  v.off = v.tOff = laneOff(v.e, 0);
  v.fac = 0.95;
  v.v = Math.max(0, v.v || 0);
  v.ai = 'lane';
}
/* ---------- four people who answer the phone and come ---------- */
const SERV = { v: null, k: null };
const servBusy = () => SERV.v && VEHS.includes(SERV.v) && SERV.v.script && !SERV.v.gone;
function serve(k, type, o, script) {
  if (servBusy()) {
    SERV.v.gone = true;
    SERV.v.keep = false;
  }
  const s = kerbNear(PL.x, PL.z),
    v = callVeh(type, o, Object.assign({ x: s.x, z: s.z, near: 4.5 }, script));
  SERV.v = v;
  SERV.k = k;
  SERV.m = marker(v.x, v.z, { icon: o.icon || 'V', label: o.label || v.S.name, hide: true });
  SERV.m.follow = v;
  return v;
}
HOOK.sim.push(dt => {
  const m = SERV.m;
  if (!m) return;
  const v = SERV.v;
  if (!v || !VEHS.includes(v) || v === PL.on || !v.script) {
    unmark(m);
    SERV.m = null;
    return;
  }
  m.x = v.x;
  m.z = v.z;
  m.hide = false;
  m.gy = undefined;
});
/* your own taxi, or any car you own */
function bringCar(type, paint, extra) {
  let t = GAME.taxi;
  if (type === 'taxi' && t && VEHS.includes(t) && !t.gone && t !== PL.on) {
    t.gone = true;
    t.keep = false;
  }
  const v = serve(
    'mine',
    type,
    {
      paint,
      lights: 1,
      sign: type === 'taxi' ? 1 : 0,
      label: 'Your ' + VEH[type].name.replace(/^Kaali-Peeli /, '').toLowerCase(),
      icon: 'V',
    },
    {
      top: 17,
      then: w => {
        stepOut(w);
        w.script = null;
        w.ai = 'mine';
        w.noEnter = false;
        w.vx = w.vz = w.v = 0;
        w.lights = 0.5;
        UI.toast('Your ' + VEH[type].name.replace(/^Kaali-Peeli /, '').toLowerCase() + ' is here');
      },
    },
  );
  if (type === 'taxi') GAME.taxi = v;
  if (extra) Object.assign(v, extra);
  return v;
}
/* the ambulance: white, blue light, a man with a bag */
function callAmbulance() {
  return serve(
    'amb',
    VEH.ambulance ? 'ambulance' : 'suv',
    { paint: srgb('#f6f7f8'), siren: 1, label: 'Ambulance', icon: '+' },
    {
      top: 21,
      max: 30,
      then: w => {
        const p = stepOut(w, { shirt: srgb('#f2f4f4'), pant: srgb('#2a4a6a') });
        if (p) {
          p.keep = true;
          p.brain = medicBrain;
          p.van = w;
          p.bt = 0;
        } else healNow(w);
      },
    },
  );
}
function healNow(w) {
  const fee = Math.min(PL.money, 120);
  deal('Ambulance', fee);
  PL.hp = 100;
  PL.st = 100;
  UI.toast('Bandaged and scolded  ·  −₹' + fee);
  SND.jingle('money');
  setTimeout(() => {
    if (w && w.script) {
      w.driver = srgb('#f2f4f4');
      driveOff(w);
    }
  }, 1500);
}
function medicBrain(p, dt) {
  p.bt += dt;
  const dx = PL.x - p.x,
    dz = PL.z - p.z,
    d = hyp(dx, dz);
  if ((d < 1.7 && !PL.on) || p.bt > 14 || (PL.on && d < 3.4)) {
    p.sp = 0;
    p.st = 'talk';
    p.yaw = Math.atan2(dx, dz);
    p.wt = (p.wt || 0) + dt;
    if (p.wt > 1.4) {
      if (d < 14) healNow(p.van);
      else driveOff(p.van);
      p.brain = null;
      strollOff(p);
      p.gone = true;
    }
    return;
  }
  p.st = 'walk';
  p.sp = damp(p.sp, 3.2, 6, dt);
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
  p.x += (dx / d) * p.sp * dt;
  p.z += (dz / d) * p.sp * dt;
  pushOut(p, 0.3);
  p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y + 0.4)), 14, dt);
}
/* the mechanic from Rathod Motors comes on a motorcycle and mends whatever you drove last */
let lastRide = null;
HOOK.sim.push(() => {
  if (PL.on) lastRide = PL.on;
});
function callMechanic() {
  const v = PL.on || lastRide;
  if (!v || !VEHS.includes(v) || hyp(v.x - PL.x, v.z - PL.z) > 60) return false;
  const s = kerbNear(v.x, v.z);
  const w = serve(
    'mech',
    'bike',
    { paint: srgb('#1f3a6a'), label: 'The mechanic from Rathod Motors', icon: 'V' },
    {
      top: 19,
      then: b => {
        const p = stepOut(b, { shirt: srgb('#3a5a8a'), pant: srgb('#2a2c30') });
        if (!p) {
          mendNow(v);
          driveOff(b);
          return;
        }
        p.keep = true;
        p.bt = 0;
        p.brain = (q, dt) => {
          q.bt += dt;
          const k = nearestOn(v, q.x, q.z),
            dx = k[0] - q.x,
            dz = k[1] - q.z,
            d = hyp(dx, dz);
          if (d < 0.8 || q.bt > 12) {
            q.sp = 0;
            q.st = 'cower';
            q.yaw = Math.atan2(v.x - q.x, v.z - q.z);
            q.wt = (q.wt || 0) + dt;
            if (fxr() < dt * 5) {
              SND.clank(0.25);
              burst('spark', k[0], v.y0 + 0.6, k[1], 2);
            }
            if (q.wt > 4.2) {
              mendNow(v);
              q.brain = null;
              strollOff(q);
              b.driver = srgb('#3a5a8a');
              setTimeout(() => {
                q.gone = true;
                driveOff(b);
              }, 400);
            }
            return;
          }
          q.st = 'walk';
          q.sp = damp(q.sp, 2.4, 6, dt);
          q.yaw = dampA(q.yaw, Math.atan2(dx, dz), 9, dt);
          q.x += (dx / d) * q.sp * dt;
          q.z += (dz / d) * q.sp * dt;
          pushOut(q, 0.3);
          q.y = damp(q.y, Math.max(-0.2, groundAt(q.x, q.z, q.y + 0.4)), 14, dt);
        };
      },
    },
  );
  w.script.x = s.x;
  w.script.z = s.z;
  return true;
}
const repairPrice = v => Math.max(30, Math.round(((100 - v.hp) * 3.2) / 10) * 10 + (v.wrecked ? 260 : 0));
function mendCar(v) {
  if (typeof mendVehicle === 'function') mendVehicle(v);
  v.hp = 100;
  v.wrecked = false;
  v.blown = false;
  v.fireT = 0;
  v.noEnter = false;
  v.smash = 0;
  if (v.left !== undefined) v.left = undefined;
}
function mendNow(v) {
  const full = repairPrice(v),
    half = LIFE.own.coupon > 0,
    c = Math.min(half ? Math.round(full * 0.5) : full, PL.money);
  if (
    deal('Repair: ' + v.S.name.replace(/^Kaali-Peeli /, ''), c, () => {
      if (half) LIFE.own.coupon--;
      mendCar(v);
    }).ok
  ) {
    SND.jingle('money');
    UI.toast(v.S.name + ' repaired  ·  −₹' + c);
  }
}
/* a cab with somebody else at the wheel: pay, sit back, arrive */
function callCab() {
  return serve(
    'cab',
    'taxi',
    { label: 'Your cab', icon: 'V', sign: 1 },
    {
      top: 17,
      then: w => {
        w.script.wait = 45;
        UI.toast('Your cab is waiting');
        SND.horn3D(w);
        w.script.idle = (q, dt) => {
          if ((q.script.wait -= dt) < 0) {
            UI.toast('The cab got tired of waiting');
            driveOff(q);
          }
        };
      },
    },
  );
}
HOOK.act.push(() => {
  const v = SERV.v;
  if (SERV.k !== 'cab' || !v || !v.script || !v.script.done || PL.on) return null;
  const q = nearestOn(v, PL.x, PL.z);
  return hyp(q[0] - PL.x, q[1] - PL.z) < 1.6 ? { txt: 'Get in the cab', fn: () => cabMenu(v) } : null;
});
function cabMenu(v) {
  const L = DROPS()
    .map(([n, x, z]) => [n, x, z, hyp(x - PL.x, z - PL.z)])
    .filter(q => q[3] > 250)
    .sort((a, b) => a[3] - b[3]);
  if (UI.way) L.unshift(['Your waypoint', UI.way.x, UI.way.z, hyp(UI.way.x - PL.x, UI.way.z - PL.z)]);
  openPanel({
    title: 'Where to, colleague?',
    dev: 'टॅक्सी',
    who: 'Driver',
    line: 'You drive one of these yourself? Then you know: no short cuts.',
    verb: 'Go',
    noItem: 1,
    light: 0.7,
    cam: () => camCar(v, 1.0, 5),
    rows: L.slice(0, 14).map(([n, x, z, d]) => {
      const p = Math.round((28 + d * 1.3 * 0.034) / 5) * 5;
      return {
        n,
        s: Math.round(d / 100) / 10 + ' km',
        p,
        pic: 'it_carton',
        d: 'You will be there in a blink.',
        book: 'Cab ride',
        buy: () => {
          closePanel();
          fadeTo(
            () => {
              const [a, b, y] = sidewalkNear(x, z, 260);
              driveOff(v);
              v.gone = true;
              placePlayer(a, b, y);
              passTime(d / 9000);
            },
            'चला',
            n,
          );
        },
      };
    }),
  });
}
