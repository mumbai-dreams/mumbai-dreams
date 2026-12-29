/* ============================================================
   15k  THE CAMERA ON FOOT: over the shoulder, in front of walls, small in narrow lanes and rooms.
        The boom is a ball pushed out from his head; whatever stops the ball stops the camera, at once. It goes out again slowly.
        He looks exactly where the mouse points, whatever the boom does. V changes the shoulder; a wall at that shoulder does it too
        Vehicles, boats, swimming, the parachute, scenes and the phone keep their own cameras
   ============================================================ */
const FCAM = {
  side: 1,
  want: 1,
  sh: 0.42,
  L: 3.5,
  out: 0,
  px: 0,
  py: 0,
  pz: 0,
  eye: 1.56,
  nar: 0,
  n: 0,
  yaw0: 0,
  fk: 0,
  cor: 0,
  block: 0,
  free: 0,
  still: 0,
  on: false,
  hide: false,
  V: [],
  lead: 0,
};
/* is a ball of radius r at this spot inside something a camera must not enter? Posts, stools and people are let through */
function ballIn(x, y, z, r) {
  const l = fineAt(x, z),
    S = SOLID;
  for (let q = 0; q < l.length; q++) {
    const i = l[q];
    if (
      !(S.hw[i] > 0.55 || S.hd[i] > 0.55 || S.r[i] > 0.55) ||
      y - r * 0.5 > S.h[i] ||
      y + r < (S.b[i] || -9) ||
      S.h[i] - (S.b[i] || 0) < 1.1
    )
      continue;
    if (circleSolid(x, z, r, i)) return true;
  }
  for (const v of FCAM.V) {
    const dx = x - v.x,
      dz = z - v.z,
      c = Math.cos(v.yaw),
      s = Math.sin(v.yaw);
    if (Math.abs(dx * c - dz * s) < v.S.hw + r && Math.abs(dx * s + dz * c) < v.S.hl + r && y < v.y0 + v.S.h * 0.96 + r && y > v.y0)
      return true;
  }
  return false;
}
/* how far the ball gets */
function ballRun(x, y, z, dx, dy, dz, D, r) {
  const n = Math.max(1, Math.ceil(D / 0.26));
  let ok = 0;
  for (let i = 1; i <= n; i++) {
    const q = (D * i) / n;
    if (ballIn(x + dx * q, y + dy * q, z + dz * q, r)) {
      let a = ok,
        b = q;
      for (let k = 0; k < 4; k++) {
        const m = (a + b) / 2;
        if (ballIn(x + dx * m, y + dy * m, z + dz * m, r)) b = m;
        else a = m;
      }
      return a;
    }
    ok = q;
  }
  return D;
}
function footCam(dt) {
  const F = FCAM,
    sens = 0.0022 * (GAME.sens || 1),
    fresh = !F.on || CAM.snap,
    p = PL.person,
    room = typeof WALK !== 'undefined' && WALK.now ? 1 : 0;
  if (Math.abs(MOUSE.dx) + Math.abs(MOUSE.dy) > 0.5) F.still = 0;
  else F.still += dt;
  CAM.yaw = wrapA(CAM.yaw - MOUSE.dx * sens);
  CAM.pitch = clamp(CAM.pitch - MOUSE.dy * sens, -1.08, 0.62);
  MOUSE.dx = MOUSE.dy = 0;
  MOUSE.t += dt;
  CAM.base = undefined;
  CAM.off = 0;
  /* the view looks after itself when nobody steers it (FCAM.auto = 0 switches that off): it swings round behind him while he walks, comes back to a level look, and
     when he stands with his back to a wall it goes round to the open side instead of sitting in his neck */
  const calm = !PL.block && !PL.held && !(PL.fightT > 0) && !IN.back && !(typeof AIM !== 'undefined' && AIM.z > 0.02);
  if (F.auto !== 0 && calm && F.still > (PAD.on ? 0.9 : 1.3)) {
    const go = smooth(PAD.on ? 0.9 : 1.3, PAD.on ? 1.3 : 2.1, F.still);
    if (PL.sp > 1.2) {
      const d = wrapA(Math.atan2(PL.vx, PL.vz) - CAM.yaw);
      if (Math.abs(d) < 2.3) CAM.yaw = wrapA(CAM.yaw + clamp(d, -1, 1) * Math.min(1, PL.sp / 4.5) * (PAD.on ? 1.15 : 0.95) * go * dt);
      const e = -0.13 - CAM.pitch;
      if (Math.abs(e) > 0.1) CAM.pitch += clamp(e, -0.5, 0.5) * 0.9 * go * dt;
      F.turn = 0;
    } else if (PL.sp < 0.3 && F.L < 1.25 && !room) {
      if (!F.turn && (F.look = (F.look || 0) - dt) <= 0) {
        F.look = 0.5;
        let b = F.L + 0.8,
          t = 0;
        for (const a of [0.6, -0.6, 1.15, -1.15, 1.7, -1.7, 2.3, -2.3]) {
          const y0 = CAM.yaw + a,
            q = ballRun(PL.x, F.py + F.eye, PL.z, -Math.sin(y0), 0.1, -Math.cos(y0), 3.4, 0.22) - Math.abs(a) * 0.35;
          if (q > b) {
            b = q;
            t = a;
          }
        }
        if (t) {
          F.turn = t;
        }
      }
      if (F.turn) {
        const s = clamp(F.turn * 3, -1.25, 1.25) * go * dt;
        CAM.yaw = wrapA(CAM.yaw + s);
        F.turn = Math.abs(F.turn) <= Math.abs(s) + 0.02 ? 0 : F.turn - s;
      }
    } else F.turn = 0;
  } else F.turn = 0;
  const foe = PL.fightT > 0 && !PL.held ? fightFoe(6.5) : null,
    fd = foe ? hyp(foe.x - PL.x, foe.z - PL.z) : 9;
  F.fk = damp(F.fk || 0, foe ? 1 : 0, 3, dt);
  /* in a fight the view swings a little to the side by itself, so that his back does not hide the other man; the mouse always wins */ if (
    foe &&
    fd < 4.6 &&
    F.still > 0.25 &&
    !IN.back
  ) {
    const a = Math.atan2(foe.x - PL.x, foe.z - PL.z),
      d = wrapA(a + F.side * (fd < 2.4 ? 0.42 : 0.28) - CAM.yaw);
    if (Math.abs(d) < 1.25) CAM.yaw = wrapA(CAM.yaw + clamp(d * 3, -1, 1) * 1.35 * dt * smooth(0.25, 0.7, F.still));
  }
  /* where the head is. The height follows softly, so steps and kerbs don't jolt the picture */ const mo = PL.mo && PL.mo.k,
    down = p.st === 'down' || p.st === 'roll',
    eye = down ? 0.82 : PL.low ? 1.14 : mo === 'climb' ? 1.66 : 1.56,
    hy = PL.yv ?? PL.y;
  F.eye = damp(F.eye, eye, 7, dt);
  if (fresh || hyp(F.px - PL.x, F.pz - PL.z) > 2.5 || Math.abs(F.py - hy) > 6) {
    F.px = PL.x;
    F.pz = PL.z;
    F.py = hy;
  }
  F.px = damp(F.px, PL.x, 19, dt);
  F.pz = damp(F.pz, PL.z, 19, dt);
  F.py = damp(F.py, hy, PL.air ? 13 : 10, dt);
  if (Math.abs(F.py - hy) > 0.9) F.py = hy + clamp(F.py - hy, -0.9, 0.9);
  const L = F.V,
    own = (PL.mo && PL.mo.v) || null;
  const yaw = CAM.yaw + (IN.back ? PI : 0),
    s = Math.sin(yaw),
    c = Math.cos(yaw),
    y = F.py + F.eye;
  L.length = 0;
  /* the vehicle he is climbing into, or stands in, does not count as a wall */ vehiclesNear(PL.x, PL.z, 9, v => {
    if (v.S.h <= 1.3 || v === own) return;
    const l = vLoc(v, PL.x, PL.z);
    if (Math.abs(l[0]) < v.S.hw + 0.1 && Math.abs(l[1]) < v.S.hl + 0.1 && y < v.y0 + v.S.h + 0.1) return;
    L.push(v);
  });
  /* a few times a second: how much room is there at both shoulders? */ if ((F.n = (F.n + 1) % 4) === 0 || fresh) {
    const a = ballRun(F.px, y, F.pz, -c, 0, s, 1.7, 0.16),
      b = ballRun(F.px, y, F.pz, c, 0, -s, 1.7, 0.16),
      k = F.side > 0 ? a : b,
      o = F.side > 0 ? b : a,
      h = dt * 4;
    F.roomR = a;
    F.roomL = b;
    F.nar = damp(F.nar, 1 - sat((a + b - 1.5) / 1.5), 5, h);
    const aim = typeof AIM !== 'undefined' && AIM.z > 0.02;
    if (aim) {
      F.side = 1;
      F.block = 0;
    } else if (k < 0.34 && o > k + 0.25) {
      if ((F.block += h) > 0.16) {
        F.side = -F.side;
        F.block = 0;
        F.free = 0;
      }
    } else F.block = 0;
    if (F.side !== F.want && !aim) {
      const w = F.want > 0 ? a : b;
      if (w > 0.8) {
        if ((F.free += h) > 1.3) {
          F.side = F.want;
          F.free = 0;
        }
      } else F.free = 0;
    }
  }
  const tight = Math.max(F.nar, room * 0.8),
    shy = lerp(foe ? 0.6 : PL.held ? 0.5 : lerp(0.44, 0.22, tight), 0.56, sat((1.25 - F.L) / 0.5)),
    wantSh = F.side * (F.cor > 0 ? 0.02 : shy),
    lim = F.side > 0 ? (F.roomR ?? 1) : (F.roomL ?? 1);
  F.sh = damp(F.sh, Math.sign(wantSh) * Math.min(Math.abs(wantSh), Math.max(0, lim - 0.06)), 8, dt);
  /* in a fight both of you belong in the picture */ let mx = 0,
    mz = 0;
  if (foe) {
    mx = clamp((foe.x - PL.x) * 0.22, -0.5, 0.5);
    mz = clamp((foe.z - PL.z) * 0.22, -0.5, 0.5);
  }
  F.mx = damp(F.mx || 0, mx, 4, dt);
  F.mz = damp(F.mz || 0, mz, 4, dt);
  let tx = F.px + F.mx - c * F.sh,
    tz = F.pz + F.mz + s * F.sh;
  const ty = y + tight * 0.08;
  if (ballIn(tx, ty, tz, 0.14)) {
    tx = PL.x;
    tz = PL.z;
  }
  const far =
      (foe ? 3.7 : PL.held ? 3.0 : mo === 'climb' ? 4.1 : down ? 3.9 : PL.low ? 3.0 : 3.5) *
      tune.camera_distance *
      CAM.zoom *
      [1, 1.4, 0.75][CAM.mode] *
      lerp(1, 0.74, F.nar * (1 - room)),
    cp = Math.cos(CAM.pitch),
    sp = Math.sin(CAM.pitch),
    dx = -s * cp,
    dz = -c * cp,
    dy = -sp;
  if (fresh) {
    F.L = CAM.snap ? far : clamp(hyp(camera.position.x - tx, camera.position.z - tz), 0.8, 9);
    F.out = 0;
  }
  let free = ballRun(tx, ty, tz, dx, dy, dz, Math.max(far, F.L), 0.22);
  /* two feelers beside the boom notice a corner before it is in the picture */ if (free > 1.2)
    for (const w of [-0.3, 0.3]) {
      const a = Math.sin(yaw + w),
        b = Math.cos(yaw + w),
        q = ballRun(tx, ty, tz, -a * cp, dy, -b * cp, Math.min(free, far), 0.14);
      if (q < far) free = Math.min(free, lerp(free, Math.max(q, 0.9), 0.45));
    }
  /* the next fifth of a second along his walk and the turn of the view: what will stop the ball then draws it in from now on, step by step */ const turn =
    fresh ? 0 : wrapA(yaw - F.yaw0);
  F.yaw0 = yaw;
  let pull = 0;
  if (Math.abs(turn) > 0.004 || PL.sp > 0.6)
    for (const k of [2, 4, 7, 11]) {
      const x = tx + PL.vx * dt * k,
        z = tz + PL.vz * dt * k,
        a = yaw + turn * k;
      if (ballIn(x, ty, z, 0.14)) break;
      const q = Math.max(0.5, ballRun(x, ty, z, -Math.sin(a) * cp, dy, -Math.cos(a) * cp, far, 0.22));
      if (q < F.L) pull = Math.max(pull, (F.L - q) / k);
    }
  if (pull > 0.002) {
    F.L -= pull;
    F.out = Math.max(F.out, 0.16);
  }
  const go = Math.min(far, free);
  if (F.L > go) {
    F.L = F.L > free ? free : damp(F.L, go, 5, dt);
    if (free < far) F.out = 0.22;
  } else if (F.out > 0) F.out -= dt;
  else F.L = damp(F.L, go, 3.4, dt);
  F.L = Math.max(0.03, Math.min(F.L, free));
  let X = tx + dx * F.L,
    Z = tz + dz * F.L,
    Y = ty + dy * F.L + F.fk * 0.4 * Math.min(1, F.L / 3);
  const fl = Math.max(groundAt(X, Z, Y), SEA_Y + 0.7) + 0.3;
  if (Y < fl) Y = fl;
  if (Math.abs(dy) > 0.02 && F.L < 0.8) Y = Math.min(Y, ty + 0.35);
  /* a corner between him and the eye: the shoulder goes in */ F.cor = Math.max(0, (F.cor || 0) - dt);
  if (free < far - 0.05 || lim < 1.6) {
    const hx = X - PL.x,
      hy_ = Y - y,
      hz = Z - PL.z,
      d = Math.sqrt(hx * hx + hy_ * hy_ + hz * hz);
    if (d > 0.3 && ballRun(PL.x, y, PL.z, hx / d, hy_ / d, hz / d, d, 0.05) < d - 0.03) F.cor = 0.35;
  }
  F.hide = !own && (X - PL.x) ** 2 + (Z - PL.z) ** 2 + (Y - y) ** 2 < 0.2;
  F.on = true;
  CAM.snap = false;
  CAM.p.set(X, Y, Z);
  CAM.v.set(0, 0, 0);
  CAM.look.set(tx, ty, tz);
  CAM.dist = F.L;
  CAM.sh = F.sh;
  /* shaking, the nudge of a blow, a wider view when he runs or the lane is narrow */ CAM.shake = Math.max(0, CAM.shake - dt * 2.6);
  const q = CAM.shake * CAM.shake * 0.16,
    t = GU.uTime.value * 40,
    N = NUDGE,
    nk = typeof SET !== 'undefined' ? (SET.shake ?? 1) : 1;
  const px = X + Math.sin(t * 1.1) * q + N.x * nk,
    py = Y + Math.sin(t * 1.7) * q,
    pz = Z + Math.cos(t * 1.3) * q + N.z * nk;
  camera.position.set(px, py, pz);
  /* look where the mouse points, not at him: then nothing swings when the boom gets shorter. When the ground lifts the camera it still looks at his head */ const lift =
    Y - (ty + dy * F.L);
  camera.lookAt(
    px - dx * 4 + Math.sin(t) * q * 0.5,
    py - dy * 4 - (lift * 4) / Math.max(0.8, F.L),
    pz - dz * 4 + Math.cos(t * 0.9) * q * 0.5,
  );
  if (Math.abs(N.r) * nk > 1e-4) camera.rotateZ(N.r * nk);
  CAM.fov = damp(CAM.fov, 58 + (PL.sp > 5 ? 5 : 0) + tight * 5 + (F.L < 1.4 ? (1.4 - F.L) * 6 : 0), 3.2, dt);
  const f = CAM.fov + N.f * nk;
  if (Math.abs(camera.fov - f) > 0.02) {
    camera.fov = f;
    camera.updateProjectionMatrix();
  }
  const k = Math.exp(-11 * dt);
  N.x *= k;
  N.z *= k;
  N.f *= k;
  N.r *= k;
}
{
  const uc = updateCamera;
  updateCamera = function (dt) {
    if (PL.on || PL.ride || PL.sea > 0 || PL.chute || !GAME.on) {
      FCAM.on = FCAM.hide = false;
      return uc(dt);
    }
    footCam(dt);
  };
}
/* so close that his head would fill the picture: he is not drawn */
HOOK.load.push(async () => {
  const dp = drawPerson;
  drawPerson = function (c, l) {
    if (FCAM.hide && c === PL.person && !PL.on && !(typeof PANEL !== 'undefined' && PANEL.on) && !(typeof CINE !== 'undefined' && CINE.on))
      return;
    return dp(c, l);
  };
});
HOOK.key.push(c => {
  if (c !== 'KeyV' || PL.on || PL.ride) return false;
  FCAM.want = FCAM.side = -FCAM.side;
  return true;
});
Object.assign(BIND, { side: ['V', null] });
CTRL.more.push(['Other shoulder', 'side']);
