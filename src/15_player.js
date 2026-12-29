/* ============================================================
   15  PLAYER, INPUT, CAMERA, COMBAT
   ============================================================ */
const HERO = { ty: 'raghu', k: 'm', skin: srgb('#93603f'), shirt: srgb('#b39a63'), pant: srgb('#2f3540'), size: 0.985, umb: null };
const PL = {
  x: 0,
  y: CURB,
  z: 0,
  yaw: 0,
  vy: 0,
  sp: 0,
  vx: 0,
  vz: 0,
  on: null,
  hp: 100,
  st: 100,
  money: 340,
  weapon: 'fist',
  hasBat: false,
  act: null,
  dead: false,
  air: false,
  combo: 0,
  block: false,
  inv: 0,
  hurt: 0,
  busy: 0,
  person: null,
  lastHit: 0,
  sea: 0,
};
/* ----- input: keyboard + mouse, gamepad, touch all feed one structure ----- */
const KEY = {},
  IN = { mx: 0, my: 0, thr: 0, brk: 0, steer: 0, hb: false, run: false, block: false, horn: false, back: false },
  MOUSE = { dx: 0, dy: 0, t: 0, locked: false };
const GAMEKEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'ShiftLeft',
  'ShiftRight',
  'KeyF',
  'KeyH',
  'KeyE',
  'KeyQ',
  'KeyM',
  'KeyT',
  'KeyR',
  'KeyC',
  'KeyN',
  'KeyB',
  'KeyL',
  'KeyP',
  'Escape',
  'Tab',
  'KeyG',
  'KeyX',
  'KeyV',
  'KeyZ',
  'KeyJ',
  'KeyK',
  'KeyO',
  'KeyU',
  'KeyY',
  'KeyI',
  'ControlLeft',
  'Digit1',
  'Digit2',
  'Digit3',
  'Digit4',
  'Digit5',
  'Digit6',
  'Digit7',
  'Digit8',
  'Digit9',
]);
addEventListener('keydown', e => {
  if (!GAMEKEYS.has(e.code) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (GAME.on && e.code !== 'Escape') e.preventDefault();
  if (e.repeat) return;
  setDevice(false);
  if (e.code === 'KeyW' || e.code === 'ArrowUp') {
    const t = performance.now();
    KEY.dash = t - (KEY.wT || 0) < 300;
    KEY.wT = t;
  }
  KEY[e.code] = true;
  if (GAME.on) onKey(e.code);
});
addEventListener('keyup', e => {
  KEY[e.code] = false;
});
addEventListener('blur', () => {
  for (const k in KEY) KEY[k] = false;
  MOUSE.l = MOUSE.r = false;
});
function bindMouse(cv_) {
  cv_.addEventListener('mousedown', e => {
    setDevice(false);
    if (!GAME.on) return;
    if (!MOUSE.locked && document.pointerLockElement !== cv_) {
      try {
        const p = cv_.requestPointerLock && cv_.requestPointerLock();
        if (p && p.catch)
          p.catch(() => {
            MOUSE.free = true;
          });
      } catch (_) {
        MOUSE.free = true;
      }
      if (!MOUSE.free) {
        MOUSE.first = performance.now();
        return;
      }
    }
    if (e.button === 0) {
      MOUSE.l = true;
      attack();
    }
    if (e.button === 2) MOUSE.r = true;
    if (e.button === 1) {
      MOUSE.m = true;
      e.preventDefault();
    }
  });
  addEventListener('mouseup', e => {
    if (e.button === 0) MOUSE.l = false;
    if (e.button === 2) MOUSE.r = false;
    if (e.button === 1) MOUSE.m = false;
  });
  cv_.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('pointerlockchange', () => {
    MOUSE.locked = document.pointerLockElement === cv_;
    if (!MOUSE.locked && GAME.on && !GAME.paused && !UI.mapOpen && !MOUSE.free && !PAD.on) pauseGame(true);
  });
  addEventListener('mousemove', e => {
    if (PAD.on && hyp(e.movementX, e.movementY) > 6) setDevice(false);
    if (!GAME.on || GAME.paused || PAD.on) return;
    MOUSE.cx = e.clientX / innerWidth;
    if (MOUSE.locked || MOUSE.free) {
      MOUSE.dx += clamp(e.movementX, -160, 160);
      MOUSE.dy += clamp(e.movementY, -160, 160);
      if (e.movementX || e.movementY) MOUSE.t = 0;
    }
  });
  cv_.addEventListener(
    'wheel',
    e => {
      if (GAME.on) CAM.zoom = clamp(CAM.zoom + Math.sign(e.deltaY) * 0.08, 0.7, 1.8);
    },
    { passive: true },
  );
}
let padPrev = [];
function readInput(dt) {
  const k = c => (KEY[c] ? 1 : 0);
  IN.mx = Math.max(k('KeyD'), k('ArrowRight')) - Math.max(k('KeyA'), k('ArrowLeft'));
  IN.my = Math.max(k('KeyW'), k('ArrowUp')) - Math.max(k('KeyS'), k('ArrowDown'));
  if (KEY.dash && !k('KeyW') && !k('ArrowUp')) KEY.dash = false;
  IN.run = !!(KEY.ShiftLeft || KEY.ShiftRight || KEY.dash);
  IN.hb = !!KEY.Space;
  IN.horn = !!KEY.KeyH;
  IN.block = !!MOUSE.r;
  IN.back = !!(KEY.KeyB || MOUSE.m);
  IN.thr = Math.max(0, IN.my);
  IN.brk = Math.max(0, -IN.my);
  IN.steer = -IN.mx;
  padInput(dt);
  if (MOUSE.free && !MOUSE.locked && !PAD.on && GAME.on && MOUSE.cx !== undefined) {
    /* no pointer lock here: keep turning while the cursor rests at a screen edge */ const e =
      MOUSE.cx < 0.07 ? MOUSE.cx / 0.07 - 1 : MOUSE.cx > 0.93 ? (MOUSE.cx - 0.93) / 0.07 : 0;
    if (e) {
      MOUSE.dx += e * 780 * dt;
      MOUSE.t = 0;
    }
  }
  if (GAME.lock > 0) {
    IN.mx = IN.my = IN.thr = IN.steer = 0;
    IN.brk = PL.on ? 1 : 0;
    IN.run = IN.hb = false;
  }
}
/* ----- spring-damped chase camera with mouse orbit ----- */
const CAM = {
  yaw: 0,
  pitch: -0.1,
  off: 0,
  zoom: 1,
  mode: 0,
  p: new V3(),
  v: new V3(),
  look: new V3(),
  fov: 58,
  shake: 0,
  free: false,
  dist: 4,
};
function updateCamera(dt) {
  const sens = 0.0022 * (GAME.sens || 1),
    mdx = MOUSE.dx * sens,
    mdy = MOUSE.dy * sens;
  MOUSE.dx = MOUSE.dy = 0;
  MOUSE.t += dt;
  let tx,
    ty,
    tz,
    dist,
    hgt,
    fov = 58;
  const v = PL.on;
  CAM.pitch = clamp(CAM.pitch - mdy, -1.05, 0.55);
  if (v) {
    const sp = Math.abs(v.v),
      S = v.S;
    CAM.off = wrapA(CAM.off - mdx);
    if (MOUSE.t > 1.3) {
      CAM.off *= Math.exp(-2.4 * dt * sat((sp - 1.5) / 5));
      CAM.pitch = damp(CAM.pitch, -0.115 - S.h * 0.012, 1.6 * sat(sp / 6), dt);
    }
    const vy = v.yaw + (v.v < -2.5 ? PI : 0);
    CAM.base = dampA(CAM.base ?? vy, vy, 3.0 + sp * 0.16, dt);
    CAM.yaw = CAM.base + CAM.off + (IN.back ? PI : 0);
    dist = (S.hl * 1.55 + 2.75 + S.h * 0.35) * CAM.zoom * tune.camera_distance * [1, 1.35, 0.8][CAM.mode] + sp * 0.035;
    hgt = S.h * 0.72 + 0.55;
    tx = v.x;
    ty = v.y + hgt;
    tz = v.z;
    fov = 57 + 17 * sat(sp / 38);
  } else {
    CAM.yaw = wrapA(CAM.yaw - mdx);
    CAM.base = undefined;
    CAM.off = 0;
    const fight = PL.fightT > 0;
    dist = (fight ? 4.4 : 3.5) * tune.camera_distance * CAM.zoom * [1, 1.4, 0.75][CAM.mode];
    const c = Math.cos(CAM.yaw),
      s = Math.sin(CAM.yaw),
      sh = 0.42;
    CAM.sh = damp(CAM.sh ?? sh, distSolid(PL.x - c * (sh + 0.1), PL.z + s * (sh + 0.1), 0.3) ? 0 : sh, 9, dt);
    tx = PL.x - c * CAM.sh;
    ty = PL.y + 1.56 + (PL.st_ === 'down' ? -0.8 : 0);
    tz = PL.z + s * CAM.sh;
    fov = 58 + (PL.sp > 5 ? 5 : 0);
    if (IN.back) {
      CAM.yaw += PI;
    }
  }
  /* boom shortened by walls */ const cp = Math.cos(CAM.pitch),
    sp_ = Math.sin(CAM.pitch),
    dx = -Math.sin(CAM.yaw) * cp,
    dz = -Math.cos(CAM.yaw) * cp,
    dy = -sp_;
  let L = dist;
  for (let i = 1; i <= 9; i++) {
    const q = (dist * i) / 9,
      x = tx + dx * q,
      z = tz + dz * q,
      y = ty + dy * q;
    let bad = false;
    for (const k of solidsNear(x, z, 0.35))
      if (y < SOLID.h[k] && (SOLID.hw[k] > 0.8 || SOLID.hd[k] > 0.8) && circleSolid(x, z, 0.3, k)) {
        bad = true;
        break;
      }
    if (bad) {
      L = Math.max(0.7, (dist * (i - 1)) / 9);
      break;
    }
  }
  CAM.dist = L < CAM.dist ? damp(CAM.dist, L, 22, dt) : damp(CAM.dist, L, 3.5, dt);
  const gx = tx + dx * CAM.dist,
    gz = tz + dz * CAM.dist;
  let gy = ty + dy * CAM.dist;
  const fl = Math.max(groundAt(gx, gz, gy), SEA_Y + 0.7) + 0.32;
  if (gy < fl) gy = fl;
  if (IN.back && !v) CAM.yaw -= PI;
  if (CAM.snap) {
    CAM.p.set(gx, gy, gz);
    CAM.v.set(0, 0, 0);
    CAM.snap = false;
    CAM.look.set(tx, ty, tz);
  }
  /* critically damped spring on position: stiff on foot, looser in vehicles so weight shows */ const kf = v ? tune.camera_spring : 420,
    cf = 2 * Math.sqrt(kf) * (v ? 0.92 : 1),
    n = Math.ceil(dt / 0.008);
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    CAM.v.x += ((gx - CAM.p.x) * kf - CAM.v.x * cf) * h;
    CAM.v.y += ((gy - CAM.p.y) * kf - CAM.v.y * cf) * h;
    CAM.v.z += ((gz - CAM.p.z) * kf - CAM.v.z * cf) * h;
    if (v && i === 0) {
    }
    CAM.p.x += CAM.v.x * h;
    CAM.p.y += CAM.v.y * h;
    CAM.p.z += CAM.v.z * h;
  }
  if (v) {
    /* do not trail behind at speed: carry the vehicle's own motion */ CAM.p.x += v.vx * dt * 0.93;
    CAM.p.z += v.vz * dt * 0.93;
  }
  const lk = v ? 14 : 24;
  CAM.look.x = damp(CAM.look.x, tx, lk, dt) + (v ? v.vx * dt * 0.9 : 0);
  CAM.look.y = damp(CAM.look.y, ty + (v ? 0.1 : 0), lk, dt);
  CAM.look.z = damp(CAM.look.z, tz, lk, dt) + (v ? v.vz * dt * 0.9 : 0);
  if (hyp(CAM.look.x - tx, CAM.look.z - tz) > 6) CAM.look.set(tx, ty, tz);
  if (hyp(CAM.p.x - gx, CAM.p.z - gz) > 25) CAM.p.set(gx, gy, gz);
  CAM.shake = Math.max(0, CAM.shake - dt * 2.6);
  const q = CAM.shake * CAM.shake * 0.22,
    t = GU.uTime.value * 40;
  camera.position.set(CAM.p.x + Math.sin(t * 1.1) * q, CAM.p.y + Math.sin(t * 1.7) * q, CAM.p.z + Math.cos(t * 1.3) * q);
  camera.lookAt(CAM.look.x + Math.sin(t) * q * 0.6, CAM.look.y, CAM.look.z + Math.cos(t * 0.9) * q * 0.6);
  CAM.fov = damp(CAM.fov, fov, 3, dt);
  if (Math.abs(camera.fov - CAM.fov) > 0.02) {
    camera.fov = CAM.fov;
    camera.updateProjectionMatrix();
  }
}
/* ----- on foot ----- */
function playerFoot(dt) {
  const p = PL.person;
  PL.inv -= dt;
  PL.hurt = Math.max(0, PL.hurt - dt * 1.6);
  PL.fightT = Math.max(0, (PL.fightT || 0) - dt);
  if (PL.dead) {
    p.sp = 0;
    return;
  }
  if (p.st === 'down') {
    if (p.at > 1.3 && p.up === undefined) p.up = 0;
    if (p.up !== undefined) {
      p.up += dt * 1.3;
      if (p.up > 0.9) {
        p.up = undefined;
        p.st = 'idle';
      }
    }
    PL.x += PL.vx * dt;
    PL.z += PL.vz * dt;
    const f = Math.exp(-4 * dt);
    PL.vx *= f;
    PL.vz *= f;
    pushOut(PL, 0.32);
    PL.y = Math.max(groundAt(PL.x, PL.z, PL.y + 0.4), PL.y - 5 * dt);
    syncPerson();
    return;
  }
  let mx = IN.mx,
    my = IN.my;
  const ml = hyp(mx, my);
  if (ml > 1) {
    mx /= ml;
    my /= ml;
  }
  const c = Math.cos(CAM.yaw),
    s = Math.sin(CAM.yaw),
    wx = s * my - c * mx,
    wz = c * my + s * mx,
    act = PL.act;
  PL.block = IN.block && !act;
  const tired = PL.st < 4;
  let want = ml > 0.1 ? (IN.run && !tired ? tune.run_speed : tune.walk_speed) * Math.min(1, ml) : 0;
  if (PL.block) want = Math.min(want, 1.5);
  if (act) want *= 0.22;
  if (PL.item && IT[PL.item].two) want = Math.min(want, 2.6 + (IN.run ? 1.2 : 0));
  if (want > 0.5) {
    PL.jogT = (PL.jogT || 0) + dt;
    if (IN.run) PL.ranOnce = true;
    else if (PL.jogT > 14 && !PL.ranOnce && !PL.runTip) {
      PL.runTip = true;
      UI.toast('Hold {run} or tap W twice to sprint');
    }
  }
  if (IN.run && want > 4) PL.st = Math.max(0, PL.st - dt * 6.5);
  else PL.st = Math.min(100, PL.st + dt * 12);
  if (PL.sea > 0) {
    PL.sea += dt;
    PL.sp = 1.0;
    PL.x += wx * dt;
    PL.z += wz * dt;
    PL.y = damp(PL.y, SEA_Y - 0.2, 3, dt);
    p.st = 'swim';
    syncPerson();
    if (PL.sea > 2.6) rescue();
    return;
  }
  const ax = (wx / (ml > 0.1 ? hyp(wx, wz) || 1 : 1)) * want,
    az = (wz / (ml > 0.1 ? hyp(wx, wz) || 1 : 1)) * want,
    kk = PL.air ? 2.5 : 11;
  PL.vx = damp(PL.vx, ax, kk, dt);
  PL.vz = damp(PL.vz, az, kk, dt);
  PL.sp = hyp(PL.vx, PL.vz);
  if (ml > 0.1 && !act) PL.yaw = dampA(PL.yaw, Math.atan2(wx, wz), 12, dt);
  if (PL.block || (PL.fightT > 0 && act)) {
    const f = nearestFoe(4.5);
    if (f) PL.yaw = dampA(PL.yaw, Math.atan2(f.x - PL.x, f.z - PL.z), 16, dt);
  }
  PL.x += PL.vx * dt;
  PL.z += PL.vz * dt;
  for (let i = 0; i < 2; i++) pushOut(PL, 0.32);
  /* vehicles are solid */ vehiclesNear(PL.x, PL.z, 7, v => {
    if (PL.y > v.y0 + v.S.h * 0.8) return;
    const S = v.S,
      cc = Math.cos(v.yaw),
      ss = Math.sin(v.yaw),
      dx = PL.x - v.x,
      dz = PL.z - v.z,
      lx = dx * cc - dz * ss,
      lz = dx * ss + dz * cc,
      qx = clamp(lx, -S.hw, S.hw),
      qz = clamp(lz, -S.hl, S.hl);
    let nx = lx - qx,
      nz = lz - qz,
      d = hyp(nx, nz);
    if (d > 0.3) return;
    if (d < 1e-4) {
      if (S.hw - Math.abs(lx) < S.hl - Math.abs(lz)) {
        nx = Math.sign(lx) || 1;
        nz = 0;
        d = 0;
        const o = S.hw - Math.abs(lx) + 0.3;
        PL.x += nx * o * cc;
        PL.z += -nx * o * ss;
      } else {
        const o = (S.hl - Math.abs(lz) + 0.3) * (Math.sign(lz) || 1);
        PL.x += o * ss;
        PL.z += o * cc;
      }
    } else {
      const o = (0.3 - d) / d;
      PL.x += (nx * cc + nz * ss) * o;
      PL.z += (-nx * ss + nz * cc) * o;
    }
    /* run over */ const f = v.vx * dx + v.vz * dz,
      sp = hyp(v.vx, v.vz);
    if (sp > 4.2 && f > 0 && PL.inv <= 0) {
      hurtPlayer(sp * 2.6, v.vx, v.vz, true);
      PL.inv = 1.6;
      if (v.ai === 'lane') {
        v.v *= 0.3;
        SND.horn3D(v);
      }
    }
  });
  /* height: steps, parapet tops, jumping */ let g = groundAt(PL.x, PL.z, PL.y);
  for (const i of solidsNear(PL.x, PL.z, 0.3))
    if (SOLID.h[i] < 3 && PL.y > SOLID.h[i] - 0.3 && circleSolid(PL.x, PL.z, 0.1, i)) g = Math.max(g, SOLID.h[i]);
  if (g < -1) {
    let t = 1;
    if (PL.y < 0.1 && !PL.air) t = 0;
    if (PL.y < -1.2) {
      PL.sea = 0.01;
      SND.splash(1);
      burst('splash', PL.x, SEA_Y, PL.z, 26);
      PL.air = false;
      return;
    }
  }
  PL.vy -= 19 * dt;
  PL.y += PL.vy * dt;
  if (PL.y <= g) {
    if (PL.air && PL.vy < -4) SND.step(1);
    PL.y = PL.vy < -0.5 || PL.y < g - 0.4 ? g : damp(PL.y, g, 25, dt);
    if (PL.y < g - 0.001) PL.y = Math.max(PL.y, g - 0.1);
    PL.y = g;
    PL.vy = 0;
    PL.air = false;
  } else if (PL.y > g + 0.25) PL.air = true;
  /* actions */ if (act) {
    act.t += dt;
    p.at = act.t;
    if (!act.done && act.t > act.hit) {
      act.done = true;
      strike(act);
    }
    if (act.t > act.dur) {
      PL.act = null;
    }
  }
  if (!PL.act) {
    const armed = PL.weapon === 'bat';
    p.st = PL.air
      ? 'jump'
      : PL.block
        ? 'guard'
        : PL.busy > 0
          ? 'drink'
          : PL.fightT > 0 && PL.sp < 0.6
            ? armed
              ? 'batidle'
              : 'guard'
            : armed && PL.sp < 0.4
              ? 'batidle'
              : 'idle';
    if (PL.sp > 0.4 && p.st !== 'jump' && p.st !== 'guard') p.st = 'walk';
  }
  PL.busy -= dt;
  p.weapon = PL.weapon === 'bat' ? 'bat' : null;
  syncPerson();
  /* footsteps */ if (PL.sp > 0.6 && !PL.air) {
    PL.stepT = (PL.stepT || 0) - dt * PL.sp;
    if (PL.stepT < 0) {
      PL.stepT = PL.sp > 4.5 ? 1.55 : 0.85;
      SND.step(PL.sp > 4.5 ? 0.8 : 0.45);
      if (g < 0.1 && rng() < 0.5) burst('drip', PL.x, 0.05, PL.z, 3);
    }
  }
}
function syncPerson() {
  const p = PL.person;
  p.x = PL.x;
  p.y = PL.y;
  p.z = PL.z;
  p.yaw = PL.yaw;
  p.sp = PL.sp;
}
const MOVES = {
  punchR: { dur: 0.34, hit: 0.12, dmg: 11, rng: 1.45, arc: 0.95 },
  punchL: { dur: 0.34, hit: 0.12, dmg: 11, rng: 1.45, arc: 0.95 },
  kick: { dur: 0.5, hit: 0.19, dmg: 22, rng: 1.65, arc: 0.9, kb: 5 },
  swing: { dur: 0.5, hit: 0.2, dmg: 34, rng: 2.05, arc: 1.35, kb: 5.5 },
};
function attack() {
  if (!GAME.on || GAME.paused || PL.dead || UI.mapOpen || GAME.lock > 0) return;
  if (PL.on) return;
  const p = PL.person;
  if (p.st === 'down' || PL.sea) return;
  const a = PL.act;
  if (a && a.t < a.dur * 0.62) {
    a.queue = true;
    return;
  }
  PL.combo = performance.now() - PL.lastHit < 900 ? PL.combo + 1 : 0;
  PL.lastHit = performance.now();
  const k = PL.weapon === 'bat' ? 'swing' : ['punchR', 'punchL', 'kick'][PL.combo % 3];
  loopEv('act');
  PL.act = Object.assign({ k, t: 0, done: false }, MOVES[k]);
  p.st = k;
  p.at = 0;
  const f = nearestFoe(3.2) || nearestPed(1.8);
  if (f) PL.yaw = Math.atan2(f.x - PL.x, f.z - PL.z);
  else if (PL.sp < 0.5) PL.yaw = dampA(PL.yaw, CAM.yaw, 60, 0.05);
  SND.whoosh(k === 'swing' ? 1 : 0.6);
}
function nearestFoe(r) {
  let b = r,
    f = null;
  for (const p of PEDS)
    if ((p.foe || p.cop) && p.st !== 'down') {
      const d = hyp(p.x - PL.x, p.z - PL.z);
      if (d < b) {
        b = d;
        f = p;
      }
    }
  return f;
}
function nearestPed(r) {
  let b = r,
    f = null;
  for (const p of PEDS)
    if (p.st !== 'down' && !p.friend && !p.hold) {
      const d = hyp(p.x - PL.x, p.z - PL.z);
      if (d < b) {
        b = d;
        f = p;
      }
    }
  return f;
}
function strike(a) {
  let any = false;
  for (const p of PEDS) {
    if (p.st === 'down' || p.friend || p.hold) continue;
    const dx = p.x - PL.x,
      dz = p.z - PL.z,
      d = hyp(dx, dz);
    if (d > a.rng || Math.abs(wrapA(Math.atan2(dx, dz) - PL.yaw)) > a.arc || Math.abs(p.y - PL.y) > 1) continue;
    any = true;
    hitPed(p, a.dmg * tune.damage_dealt, dx / (d || 1), dz / (d || 1), a.kb || 2, 'player');
    if (a.k !== 'swing') break;
  }
  if (!any) {
    for (const o of PROPS)
      if (!(o.dyn && !o.dyn.rest) && hyp(o.x - PL.x, o.z - PL.z) < a.rng + 0.3) {
        knock(o, Math.sin(PL.yaw) * 3.5, Math.cos(PL.yaw) * 3.5);
        SND.thud(0.6);
        break;
      }
  }
  if (any) {
    SND.punch(a.k === 'swing' ? 1 : 0.7);
    shake(a.k === 'swing' ? 0.55 : 0.36);
    GAME.hitstop = tune.hit_pause;
    loopEv('result');
  }
}
function hitPed(p, dmg, nx, nz, kb, by) {
  if (p.guardT > 0 && by === 'player' && rng() < 0.5) dmg *= 0.3;
  p.wind = p.rec = 0;
  p.hp -= dmg;
  p.vx = nx * kb;
  p.vz = nz * kb;
  burst('hit', p.x, p.y + 1.25, p.z, 5);
  if (p.umbDrop !== 1 && p.o.umb) {
    p.o.umb = null;
    p.umbDrop = 1;
  }
  if (p.hp <= 0) {
    p.st = 'down';
    p.at = 0;
    p.up = undefined;
    p.ko = p.foe ? 99 : 5;
    p.sp = 0;
    p.y = groundAt(p.x, p.z, p.y);
    p.onWalk = p.y > 0.1;
    p.cross = false;
    if (!p.foe) p.hp = 30;
    if (p.foe) onFoeDown(p);
    SND.thud(0.8);
  } else {
    p.st = 'hit';
    p.at = 0;
    p.stun = 0.34;
    p.sp = 0;
  }
  if (p.foe) {
    p.mad = true;
    PL.fightT = 6;
  } else if (p.cop) {
    p.mad = true;
    addHeat(by === 'player' ? 1.1 : 0);
    PL.fightT = 6;
  } else if (by === 'player') {
    addHeat(0.55);
    if (p.st !== 'down') {
      p.mode = 'flee';
      p.fx = nx;
      p.fz = nz;
      p.tm = 8;
    }
    scare(p.x, p.z, 16);
    SND.shout(p);
  }
}
function scare(x, z, r) {
  for (const q of PEDS) {
    if (q.foe || q.cop || q.friend || q.hold || q.st === 'down') continue;
    const d = hyp(q.x - x, q.z - z);
    if (d < r && d > 0.1 && q.mode !== 'flee') {
      q.mode = 'flee';
      q.fx = q.x - x;
      q.fz = q.z - z;
      q.tm = 5 + rng() * 4;
      if (q.st === 'sit') q.y = CURB;
    }
  }
}
function hurtPlayer(d, vx, vz, knockd) {
  if (PL.dead || GAME.god) return;
  d *= tune.damage_taken;
  if (PL.block && !knockd) {
    d *= 0.18;
    SND.thud(0.4);
  }
  PL.hp -= d;
  PL.hurt = Math.min(1, PL.hurt + 0.35 + d * 0.012);
  shake(0.55);
  PL.regen = 0;
  if (PL.on) {
  } else if (knockd || PL.hp <= 0) {
    const p = PL.person,
      l = hyp(vx || 0, vz || 0) || 1,
      f = Math.min(9, l);
    p.st = 'down';
    p.at = 0;
    p.up = undefined;
    PL.act = null;
    PL.vx = ((vx || 0) / l) * f;
    PL.vz = ((vz || 0) / l) * f;
    PL.yaw = Math.atan2(-(vx || 0), -(vz || 0));
  } else if (!PL.block && !PL.act) {
    PL.person.st = 'hit';
    PL.person.at = 0;
  }
  if (PL.hp <= 0) knockOut();
}
/* ----- getting in and out ----- */
function nearestVehicle(r) {
  let b = r,
    f = null;
  for (const v of VEHS) {
    if (Math.abs(v.y0 - PL.y) > 2 || v.noEnter) continue;
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      dx = PL.x - v.x,
      dz = PL.z - v.z,
      lx = Math.abs(dx * c - dz * s) - v.S.hw,
      lz = Math.abs(dx * s + dz * c) - v.S.hl,
      d = hyp(Math.max(0, lx), Math.max(0, lz));
    if (d < b) {
      b = d;
      f = v;
    }
  }
  return f;
}
function enterVehicle(v) {
  if (v.driver && v.ai !== 'player') {
    /* polite shove: the driver steps out and stamps off */ const s = Math.sin(v.yaw),
      c = Math.cos(v.yaw),
      R = RNG(rng() * 1e9),
      p = newPerson(R, 0, v.x - c * (v.S.hw + 0.7), groundAt(v.x, v.z, v.y0 + 0.3), v.z + s * (v.S.hw + 0.7), v.yaw - PI / 2);
    p.o = v.hd && v.hd.o !== HERO ? v.hd.o : outfit(R, 'cabbie');
    p.o.shirt = v.driver;
    p.o.umb = null;
    p.mode = 'flee';
    p.fx = -c;
    p.fz = s;
    p.tm = 5;
    p.hp = 30;
    PEDS.push(p);
    SND.shout(p);
    if (v.ai !== 'mine') addHeat(PEDS.some(q => q.cop && hyp(q.x - PL.x, q.z - PL.z) < 40) ? 1 : 0.45);
  }
  v.ai = 'player';
  v.driver = HERO.shirt;
  v.lights = 1;
  v.sign = v.type === 'taxi' ? 1 : v.sign;
  if (v.park) {
    v.park.taken = 1;
    v.park = null;
  }
  v.stand = 0;
  v.w = 0;
  v.turn = 0;
  v.vx = v.vx || 0;
  v.vz = v.vz || 0;
  PL.on = v;
  loopEv('act');
  PL.act = null;
  PL.block = false;
  CAM.base = CAM.yaw;
  CAM.off = 0;
  MOUSE.t = 0;
  SND.door();
  SND.engine(v);
  UI.vehicle(v);
  GAME.onEnter && GAME.onEnter(v);
}
function exitVehicle(force) {
  const v = PL.on;
  if (!v) return;
  if (!force && Math.abs(v.v) > 7) {
    UI.toast('Slow down first');
    return;
  }
  const c = Math.cos(v.yaw),
    s = Math.sin(v.yaw);
  let done = false;
  for (const [ox, oz] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    const x = v.x + ox * c * (v.S.hw + 0.6) + s * oz * (v.S.hl + 0.6),
      z = v.z - ox * s * (v.S.hw + 0.6) + c * oz * (v.S.hl + 0.6);
    if (distSolid(x, z, 0.32)) continue;
    const g = groundAt(x, z, v.y0 + 0.5);
    if (g < -1) continue;
    PL.x = x;
    PL.z = z;
    PL.y = g;
    done = true;
    break;
  }
  if (!done) {
    PL.x = v.x;
    PL.z = v.z;
    PL.y = v.y0 + v.S.h;
  }
  PL.yaw = v.yaw;
  PL.vx = PL.vz = 0;
  PL.vy = 0;
  PL.on = null;
  v.ai = 'parked';
  v.driver = null;
  v.brake = 0;
  v.keepT = 60;
  CAM.yaw = CAM.base + CAM.off;
  PL.person.st = 'idle';
  PL.act = null;
  SND.door();
  SND.engine(null);
  UI.vehicle(null);
  v.lights = 0.6;
  GAME.onExit && GAME.onExit(v);
}
function playerDrive(dt) {
  const v = PL.on,
    sp0 = hyp(v.vx, v.vz);
  driveVeh(v, IN.thr, IN.brk, IN.steer, IN.hb, dt);
  let imp = Math.max(hitSolids(v), hitBridge(v, v.S.hw));
  const g = settle(v, dt);
  vehiclesNear(v.x, v.z, 13, q => {
    if (q === v || q.ai === 'player') return;
    const c = crash(v, q);
    if (c > 0 && q.ai === 'rocky') q.hp -= c * 0.8 + dt * 9;
    /* leaning on him counts too */ if (c > 0.4) {
      imp = Math.max(imp, c);
      if (c > 3 && q.driver) {
        q.honk = 0;
        SND.horn3D(q);
        if (q.type === 'police') addHeat(0.8);
        else addHeat(c * 0.012);
        q.hp -= c * 1.6;
      }
    }
  });
  for (const i of propGrid.at(v.x, v.z) || []) {
    const o = PROPS[i];
    if (o.dyn && !o.dyn.rest) continue;
    bumpProp(o, v);
  }
  const s2 = Math.sin(v.yaw),
    c2 = Math.cos(v.yaw);
  for (const i of propGrid.at(v.x + s2 * v.S.hl, v.z + c2 * v.S.hl) || []) {
    const o = PROPS[i];
    if (o.dyn && !o.dyn.rest) continue;
    bumpProp(o, v);
  }
  /* people jump clear, or get knocked flat */ const sp = hyp(v.vx, v.vz);
  if (sp > 1.5)
    for (const p of PEDS) {
      if (p.st === 'down' || (p.hold && !p.foe)) continue;
      const dx = p.x - v.x,
        dz = p.z - v.z;
      if (Math.abs(dx) + Math.abs(dz) > 26) continue;
      const lx = dx * c2 - dz * s2,
        lz = dx * s2 + dz * c2;
      if (Math.abs(lx) < v.S.hw + 0.28 && Math.abs(lz) < v.S.hl + 0.3 && Math.abs(p.y - v.y0) < 1.4) {
        if (sp > 3.2) {
          p.hp = p.foe ? p.hp - sp * 6 : 30;
          p.st = 'down';
          p.at = 0;
          p.up = undefined;
          p.ko = p.foe && p.hp <= 0 ? 99 : 4 + rng() * 2;
          p.vx = v.vx * 0.75 + (lx > 0 ? c2 : -c2) * 2;
          p.vz = v.vz * 0.75 - (lx > 0 ? s2 : -s2) * 2;
          p.y = groundAt(p.x, p.z, p.y);
          runOver(p, v, sp, lx, lz);
          SND.thud(1.3);
          shake(0.3 + sp * 0.03);
          if (p.foe) {
            if (p.hp <= 0) onFoeDown(p);
          } else {
            addHeat(p.cop ? 1.3 : 0.75);
            scare(p.x, p.z, 20);
            GAME.onHitPed && GAME.onHitPed();
          }
        } else {
          p.x += (lx > 0 ? c2 : -c2) * 0.12;
          p.z -= (lx > 0 ? s2 : -s2) * 0.12;
        }
      } else if (!p.foe && !p.cop && p.mode !== 'flee' && lz > 0 && lz < 4 + sp * 0.8 && Math.abs(lx) < v.S.hw + 1.1 && sp > 5) {
        p.mode = 'flee';
        p.fx = (lx > 0 ? c2 : -c2) + s2 * 0.2;
        p.fz = -(lx > 0 ? s2 : -s2) + c2 * 0.2;
        p.tm = 2.5;
        p.sp = 5.4;
        p.cross = false;
        if (p.st === 'sit') p.y = CURB;
        if (rng() < 0.3) SND.shout(p);
      }
    }
  if (imp > 1.4) {
    v.hp -= imp * imp * 0.1 * tune.crash_damage * (v.type === 'bus' ? 0.3 : v.S.two ? 1.6 : 1);
    shake(sat(imp / 13));
    SND.crash(sat(imp / 14));
    burst(
      'spark',
      v.x + s2 * v.S.hl * Math.sign(v.v || 1),
      v.y0 + 0.6,
      v.z + c2 * v.S.hl * Math.sign(v.v || 1),
      Math.min(22, (imp * 2) | 0),
    );
    if (imp > 8) hurtPlayer((imp - 7) * (v.type === 'bike' ? 4 : 1.6), 0, 0, false);
    if (v.type === 'bike' && imp > 8.5) {
      const vx = v.vx,
        vz = v.vz;
      exitVehicle(true);
      PL.y += 0.5;
      hurtPlayer(6, s2 * 7, c2 * 7, true);
      return;
    }
    GAME.onCrash && GAME.onCrash(imp);
  }
  if (v.hp < 0) v.hp = 0;
  /* water */ if (g < -1 && v.y0 < -1.0) {
    SND.splash(1.4);
    burst('splash', v.x, SEA_Y, v.z, 60);
    const q = v;
    exitVehicle(true);
    q.gone = 1;
    q.x = 9e5;
    PL.sea = 1.2;
    PL.y = SEA_Y;
    return;
  }
  if (v.x * v.x > 4e8) return;
  /* spray + tyre squeal */ const wet = GU.uWet.value;
  if (sp > 5 && v.y0 < 0.3 && rng() < sp * dt * 2.4 * wet)
    for (const q of [-1, 1])
      burst('spray', v.x - s2 * v.S.hl * 0.7 + c2 * v.S.tr * q, 0.12, v.z - c2 * v.S.hl * 0.7 - s2 * v.S.tr * q, 1, v.vx * 0.3, v.vz * 0.3);
  SND.skid(v.slip > 2.4 || (IN.hb && sp > 5) ? sat((v.slip || 0) / 7 + 0.15) : 0);
  PL.x = v.x;
  PL.y = v.y0;
  PL.z = v.z;
  PL.yaw = v.yaw;
  PL.sp = 0;
  PL.st = Math.min(100, PL.st + dt * 14);
  PL.hurt = Math.max(0, PL.hurt - dt * 1.6);
}
function bumpProp(o, v) {
  const c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    dx = o.x - v.x,
    dz = o.z - v.z,
    lx = dx * c - dz * s,
    lz = dx * s + dz * c;
  if (Math.abs(lx) > v.S.hw + o.r * 0.55 || Math.abs(lz) > v.S.hl + o.r * 0.45) return;
  const sp = hyp(v.vx, v.vz);
  if (sp < 0.8) return;
  knock(o, v.vx * 1.15 + (rng() - 0.5) * 2, v.vz * 1.15 + (rng() - 0.5) * 2);
  const k = 1 - (0.05 * o.m) / Math.max(0.3, v.H.mass);
  v.vx *= k;
  v.vz *= k;
  SND.clank(sat(sp / 14) * 0.9 + 0.1);
  shake(0.22);
  if (o.kind === 'barr') addHeat(0.12);
  burst('spark', o.x, 0.7, o.z, 5);
}
/* ----- recovering from the sea, a beating or the police ----- */
function fadeTo(fn, msg, sub) {
  GAME.lock = 3.2;
  UI.banner(msg, sub);
  const f = finalPass.uniforms.uFade,
    t0 = GU.uTime.value;
  GAME.fade = { t: 0, fn, done: false };
}
function tickFade(dt) {
  const q = GAME.fade;
  if (!q) return;
  q.t += dt;
  const u = finalPass.uniforms.uFade;
  u.value = q.t < 1.5 ? smooth(0.6, 1.5, q.t) : 1 - smooth(1.9, 2.9, q.t);
  if (q.t > 1.55 && !q.done) {
    q.done = true;
    q.fn();
    CAM.snap = true;
  }
  if (q.t > 3) {
    GAME.fade = null;
    u.value = 0;
    GAME.lock = 0;
  }
}
function placePlayer(x, z, yaw) {
  PL.on && exitVehicle(true);
  const g = groundAt(x, z, 0.5);
  PL.x = x;
  PL.z = z;
  PL.y = g;
  PL.yaw = yaw ?? PL.yaw;
  PL.vx = PL.vz = PL.vy = 0;
  PL.sea = 0;
  PL.dead = false;
  PL.act = null;
  PL.person.st = 'idle';
  PL.person.up = undefined;
  CAM.yaw = PL.yaw;
  CAM.pitch = -0.1;
  CAM.snap = true;
  pushOut(PL, 0.4);
  syncPerson();
  populateReset();
}
function sidewalkNear(x, z, r = 260) {
  const q = nearestEdge(x, z, r, e => e.cls < 5);
  if (!q) return [x, z, 0];
  const o = edgeAt(q.e, clamp(q.s, 6, Math.max(6, q.e.len - 6)), {});
  for (const s of [1, -1]) {
    const X = o.x + o.dz * (q.e.hw + 1.3) * s,
      Z = o.z - o.dx * (q.e.hw + 1.3) * s;
    if (blockAt(X, Z) >= 0 && !distSolid(X, Z, 0.35)) return [X, Z, Math.atan2(-o.dz * s, o.dx * s)];
  }
  return [o.x, o.z, Math.atan2(o.dx, o.dz)];
}
function rescue() {
  if (GAME.fade) return;
  PL.sea = 2.7;
  const [x, z, y] = sidewalkNear(PL.x, PL.z, 900);
  fadeTo(() => placePlayer(x, z, y), 'पाण्यात पडलास!', 'A fishing boat hauls you out');
}
function knockOut() {
  if (GAME.fade) return;
  PL.dead = true;
  PL.hp = 0;
  const fee = Math.min(PL.money, 250);
  GAME.onFail && GAME.onFail('knocked out');
  if (PL.on) {
    const v = PL.on;
    v.vx *= 0.3;
    v.vz *= 0.3;
  }
  fadeTo(
    () => {
      PL.money -= fee;
      const [x, z, y] = sidewalkNear(1010, -700);
      placePlayer(x, z, y);
      PL.hp = 100;
      PL.st = 100;
      WANTED.heat = 0;
      clearCops();
    },
    'बेहोश!',
    'Patched up at the hospital near CSMT  ·  −₹' + fee,
  );
}
function busted() {
  if (GAME.fade || PL.dead) return;
  PL.dead = true;
  const fee = Math.min(PL.money, 400);
  GAME.onFail && GAME.onFail('arrested');
  PL.on && (PL.on.vx = PL.on.vz = 0);
  fadeTo(
    () => {
      PL.money -= fee;
      const [x, z, y] = sidewalkNear(700, 1330);
      placePlayer(x, z, y);
      PL.hp = Math.max(PL.hp, 60);
      PL.weapon = 'fist';
      WANTED.heat = 0;
      clearCops();
    },
    'पकडलं!',
    'Fined at Colaba police station  ·  −₹' + fee,
  );
}
function populateReset() {
  const px = PL.x,
    pz = PL.z;
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const v = VEHS[i];
    if (v.keep) continue;
    if (hyp(v.x - px, v.z - pz) > 265) {
      if (v.park) v.park.live = false;
      VEHS.splice(i, 1);
    }
  }
  gridVehicles();
  populate(px, pz, 0, null, true);
  for (let q = 0; q < 14; q++) streamDetail(px, pz, 2);
  streamMid(px, pz, 60);
  updateScatter(px, pz, true);
}
