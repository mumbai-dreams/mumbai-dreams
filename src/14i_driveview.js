/* ============================================================
   14i  WHAT DRIVING LOOKS LIKE: wheels on their own springs, spinning and locking one by one,
        skid marks, tyre smoke, spray and bow waves, exhaust; and the cameras: chase, bonnet, driver's seat
   ============================================================ */
/* ---------- wheels: 12_vehicles puts them down in a row, this moves each one to where its spring and the road have it ---------- */
const poseLive = v => v.D && v.D.seen !== undefined && GU.uTime.value - v.D.seen < 0.25;
vrDraw = (old =>
  function (v) {
    if (v.S.craft || !VR.wheels[v.S.wheel]) return old(v);
    const live = poseLive(v),
      S = v.S,
      p0 = v.pitch;
    if (!live && !v.stand) v.pitch = p0 + (v.pitch0 || 0);
    const A = VR.wheels[S.wheel + '+'],
      B = VR.wheels[S.wheel],
      a0 = A ? A.n : 0,
      b0 = B.n,
      sh = VR.cont,
      s0 = sh.n;
    old(v);
    v.pitch = p0;
    if (S.two && sh.n > s0) {
      /* a motorcycle's shadow is a narrow streak that slides out from under it as it leans */ const M = sh.m.instanceMatrix.array,
        o = s0 * 16,
        k = clamp(Math.sin(v.roll || 0), -1, 1) * -0.42;
      M[o] *= 0.42;
      M[o + 2] *= 0.42;
      M[o + 8] *= 0.84;
      M[o + 9] *= 0.84;
      M[o + 10] *= 0.84;
      M[o + 12] += Math.cos(v.yaw) * k;
      M[o + 14] -= Math.sin(v.yaw) * k;
    }
    if (!live) return;
    const W = A && A.n > a0 ? A : B,
      k0 = W === B ? b0 : a0,
      n = Math.min(W.n - k0, hxOf(v).nw),
      D = v.D,
      M = W.m.instanceMatrix.array,
      X = hxOf(v),
      lean = S.two ? 0 : (D.r_ - (D.gr || 0)) * (S.three ? 1 : 0.45),
      fx = Math.sin(v.yaw),
      fz = Math.cos(v.yaw);
    for (let i = 0; i < n; i++) {
      const o = (k0 + i) * 16,
        a = D.sp[i] - (v.spin || 0);
      if (a) {
        const c = Math.cos(a),
          s = Math.sin(a);
        for (let k = 0; k < 3; k++) {
          const y = M[o + 4 + k],
            z = M[o + 8 + k];
          M[o + 4 + k] = y * c + z * s;
          M[o + 8 + k] = z * c - y * s;
        }
      }
      if (S.two) {
        const up = D.hy[i] - (v.y + -Math.sin(v.pitch) * X.W[i][1]);
        M[o + 13] += clamp(up, -X.droop, 0.07);
        continue;
      }
      M[o + 13] = D.hy[i] + S.wr;
      if (Math.abs(lean) > 0.015) {
        const c = Math.cos(lean),
          s = Math.sin(lean);
        for (let k = 0; k < 12; k += 4) {
          const x = M[o + k],
            y = M[o + k + 1],
            z = M[o + k + 2],
            d = (fx * x + fz * z) * (1 - c);
          /* turn about the way it is heading */ M[o + k] = x * c - fz * y * s + fx * d;
          M[o + k + 1] = y * c + (fz * x - fx * z) * s;
          M[o + k + 2] = z * c + fx * y * s + fz * d;
        }
      }
    }
  })(vrDraw);

/* ---------- rubber on the road: one long strip buffer, the oldest marks are painted over ---------- */
const SKID = { N: 1600, i: 0, m: null, p: null, c: null, lo: 1e9, hi: -1 };
function skidBuild() {
  const N = SKID.N,
    g = new THREE.BufferGeometry(),
    ix = new Uint16Array(N * 6);
  for (let i = 0; i < N; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
  SKID.p = new THREE.BufferAttribute(new Float32Array(N * 12), 3);
  SKID.c = new THREE.BufferAttribute(new Uint8Array(N * 16), 4, true);
  SKID.p.setUsage(THREE.DynamicDrawUsage);
  SKID.c.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', SKID.p);
  g.setAttribute('color', SKID.c);
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  const m = (SKID.m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -8,
      toneMapped: false,
    }),
  ));
  m.frustumCulled = false;
  m.renderOrder = 13;
  m.layers.set(LAYER_FX);
  m.visible = false;
  scene.add(m);
}
function skidMark(v, D, i, k) {
  const X = hxOf(v),
    q = X.W[i],
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    x = v.x + q[0] * c + q[1] * s,
    z = v.z - q[0] * s + q[1] * c,
    t = GU.uTime.value,
    L = D.mk || (D.mk = []),
    o = L[i];
  if (!o || t - o.t > 0.2) {
    L[i] = { x, z, t, a: k, px: 0, pz: 0 };
    return;
  }
  const dx = x - o.x,
    dz = z - o.z,
    l = Math.hypot(dx, dz);
  if (l < 0.14) {
    o.t = t;
    return;
  }
  if (l > 3) {
    L[i] = null;
    return;
  }
  const w =
      ((VR.wheels[v.S.wheel] && { bus: 0.13, bike: 0.034, auto: 0.045 }[v.S.wheel]) || 0.068) *
      (1 + 0.25 * sat(Math.abs(D.wheelSide || 0))),
    nx = (-dz / l) * w,
    nz = (dx / l) * w,
    P = SKID.p.array,
    C = SKID.c.array,
    j = SKID.i,
    y = D.wy[i] + 0.013,
    e = j * 12,
    f = j * 16;
  const ox = o.px || nx,
    oz = o.pz || nz;
  P[e] = o.x + ox;
  P[e + 1] = y;
  P[e + 2] = o.z + oz;
  P[e + 3] = o.x - ox;
  P[e + 4] = y;
  P[e + 5] = o.z - oz;
  P[e + 6] = x + nx;
  P[e + 7] = y;
  P[e + 8] = z + nz;
  P[e + 9] = x - nx;
  P[e + 10] = y;
  P[e + 11] = z - nz;
  for (let u = 0; u < 4; u++) {
    C[f + u * 4] = C[f + u * 4 + 1] = 5;
    C[f + u * 4 + 2] = 6;
    C[f + u * 4 + 3] = 255 * (u < 2 ? o.a : k);
  }
  o.x = x;
  o.z = z;
  o.t = t;
  o.a = k;
  o.px = nx;
  o.pz = nz;
  SKID.lo = Math.min(SKID.lo, j);
  SKID.hi = Math.max(SKID.hi, j);
  SKID.i = (j + 1) % SKID.N;
  SKID.m.visible = true;
}
function skidCommit() {
  if (SKID.hi < 0) return;
  for (const [A, k] of [
    [SKID.p, 12],
    [SKID.c, 16],
  ]) {
    A.clearUpdateRanges();
    A.addUpdateRange(SKID.lo * k, (SKID.hi - SKID.lo + 1) * k);
    A.needsUpdate = true;
  }
  SKID.lo = 1e9;
  SKID.hi = -1;
}
/* one soft puff with its own look, on the shared particle list */
const puff = (x, y, z, o) => {
  if (FX.P.length > 440) return;
  const r = o.r || 0;
  FX.P.push({
    x: x + (fxr() - 0.5) * r,
    y,
    z: z + (fxr() - 0.5) * r,
    vx: o.vx || 0,
    vy: o.vy || 0,
    vz: o.vz || 0,
    t: 0,
    life: o.life,
    sz: o.sz,
    gr: o.gr,
    a: o.a,
    g: o.g || 0,
    c: o.c,
    drag: o.drag || 0,
  });
};
/* everything the wheels and the pipe throw about, for vehicles that run on full physics */
const PIPE = {
  bus: [-0.9, 0.45, 1.6],
  truck: [-0.8, 0.6, 1.5],
  tempo: [-0.5, 0.35, 1.1],
  auto: [-0.35, 0.28, 1.2],
  trike: [-0.35, 0.28, 1.2],
  taxi: [-0.4, 0.24, 0.7],
  bike: [-0.18, 0.36, 0.3],
  scooter: [-0.16, 0.34, 0.35],
};
function driveFX(v, dt) {
  const D = v.D,
    X = hxOf(v),
    S = v.S,
    sy = Math.sin(v.yaw),
    cy = Math.cos(v.yaw),
    sp = Math.hypot(v.vx, v.vz),
    wet = GU.uWet.value,
    dry = 1 - sat((wet - 0.45) * 3),
    W = X.W,
    far = Math.hypot(v.x - camera.position.x, v.z - camera.position.z);
  if (far > 90) return;
  for (let i = 0; i < X.nw; i++) {
    const k = D.sk[i],
      q = W[i],
      x = v.x + q[0] * cy + q[1] * sy,
      z = v.z - q[0] * sy + q[1] * cy,
      y = D.wy[i],
      road = D.k[i] < 2 || D.k[i] === 4;
    if (k > 0.1 && road && !(D.fl > 0.02)) skidMark(v, D, i, (0.16 + 0.42 * dry) * k);
    if (k > 0.3 && road && dry > 0.2 && fxr() < dt * 34 * k)
      puff(x, y + 0.1, z, {
        r: 0.2,
        vx: v.vx * 0.25 + (fxr() - 0.5) * 0.8,
        vy: 0.5 + fxr() * 0.5,
        vz: v.vz * 0.25 + (fxr() - 0.5) * 0.8,
        life: 0.8 + fxr() * 0.8,
        sz: 0.16,
        gr: 1.35,
        a: 0.17 * k * dry,
        g: -0.1,
        c: 0.8,
        drag: 1.2,
      });
    if (D.k[i] > 1 && D.k[i] < 4 && sp > 4 && wet < 0.5 && fxr() < dt * sp * 0.9)
      puff(x, y + 0.1, z, {
        r: 0.2,
        vx: v.vx * 0.2,
        vy: 0.6 + fxr() * 0.6,
        vz: v.vz * 0.2,
        life: 1.1,
        sz: 0.16,
        gr: 1.1,
        a: 0.13,
        g: 0.4,
        c: 0.52,
        drag: 0.8,
      });
    /* standing water is thrown out sideways, higher the faster you hit it */ const w = Math.max(
      D.pu[i] * 0.55,
      D.fl > 0.03 ? sat(D.fl * 6) : 0,
    );
    if (w > 0.15 && sp > 3) {
      const sd = q[0] ? Math.sign(q[0]) : fxr() < 0.5 ? 1 : -1,
        n = dt * sp * (i < X.nf ? 3.2 : 1.6) * w,
        up = Math.min(4.2, 0.7 + sp * 0.17);
      let m = Math.floor(n + fxr());
      while (m-- > 0) {
        const o = 1.1 + sp * 0.13 * (0.4 + fxr()),
          b = -0.05 - fxr() * 0.25;
        puff(x + cy * sd * 0.12, y + 0.06, z - sy * sd * 0.12, {
          r: 0.12,
          vx: cy * sd * o + v.vx * (0.55 + b),
          vy: up * (0.45 + fxr() * 0.7),
          vz: -sy * sd * o + v.vz * (0.55 + b),
          life: 0.45 + fxr() * 0.4,
          sz: 0.09,
          gr: 1.25,
          a: 0.26 * Math.min(1, w * 1.4),
          g: 9.8,
          c: 0.92,
        });
      }
    }
  }
  /* the pipe */ const P = PIPE[v.type];
  if (P && v.driver && !(D.stall > 0) && fxr() < dt * (1.6 + D.thr * 9) * P[2]) {
    const c = v.type === 'bus' || v.type === 'truck' ? 0.16 : 0.34;
    puff(v.x + P[0] * cy - S.hl * sy, v.y0 + P[1], v.z - P[0] * sy - S.hl * cy, {
      r: 0.05,
      vx: v.vx * 0.5 - sy * 0.8,
      vy: 0.35 + fxr() * 0.3,
      vz: v.vz * 0.5 - cy * 0.8,
      life: 0.9 + fxr() * 0.6,
      sz: 0.05,
      gr: 0.55,
      a: (0.03 + 0.08 * D.thr) * P[2] * 0.8,
      g: -0.2,
      c,
      drag: 1.4,
    });
  }
  if (D.stall > 0 && (D.crank || 0) > 0 && fxr() < dt * 9)
    puff(v.x + sy * S.hl * 0.7, v.y0 + 0.9, v.z + cy * S.hl * 0.7, {
      r: 0.3,
      vy: 0.7,
      life: 1.4,
      sz: 0.12,
      gr: 0.5,
      a: 0.16,
      g: -0.15,
      c: 1.0,
    });
}

/* ---------- cameras ---------- */
/* view: 0 behind, 1 far behind, 2 close, 3 bonnet, 4 driver's seat. CAM.mode keeps 0..2 for whatever else reads it */
const VCAM = {
  view: 0,
  car: null,
  w: 0,
  sx: 0,
  sy: 0,
  sz: 0,
  ox: 0,
  oy: 0,
  oz: 0,
  rv: 0,
  y: 0,
  rough: 0,
  eye: new V3(),
  q: new THREE.Quaternion(),
  e: new THREE.Euler(),
  names: ['Camera: behind', 'Camera: far behind', 'Camera: close', 'Camera: bonnet', "Camera: driver's seat"],
};
/* where the two inside cameras sit, in the vehicle's own frame (x left, y up, z ahead): [bonnet], [eye] */
const VIEWAT = {
  taxi: [
    [0, 1.06, 0.62],
    [-0.31, 1.175, -0.1],
  ],
  auto: [
    [0, 1.36, 0.56],
    [0, 1.36, -0.06],
  ],
  bus: [
    [-0.2, 2.55, 4.9],
    [-0.62, 1.72, 3.66],
  ],
  hatch: [
    [0, 1.12, 0.66],
    [-0.33, 1.175, -0.04],
  ],
  sedan: [
    [0, 1.08, 0.78],
    [-0.35, 1.155, -0.04],
  ],
  suv: [
    [0, 1.3, 0.84],
    [-0.37, 1.355, -0.08],
  ],
  police: [
    [0, 1.34, 0.82],
    [-0.37, 1.36, -0.08],
  ],
  tempo: [
    [-0.1, 1.52, 1.78],
    [-0.33, 1.42, 0.98],
  ],
  bike: [
    [0, 1.22, 0.2],
    [0, 1.52, -0.1],
  ],
};
const viewAt = v =>
  VIEWAT[v.type] ||
  (VIEWAT[v.type] = [
    [0, v.S.h * 0.72, v.S.hl * 0.32],
    [v.S.drv ? v.S.drv[0] : 0, (v.S.drv ? v.S.drv[1] : 0.6) + 0.64, (v.S.drv ? v.S.drv[2] : 0) + 0.08],
  ]);
const cockpit = v => VCAM.view === 4 && v === PL.on && !GAME.paused;
HOOK.key.push(c => {
  if (c !== 'KeyC' || !PL.on || PL.on.S.craft) return false;
  VCAM.view = (VCAM.view + 1) % 5;
  CAM.mode = Math.min(2, VCAM.view);
  if (VCAM.view > 2) CAM.mode = 0;
  UI.toast(VCAM.names[VCAM.view]);
  return true;
});
updateCamera = (old =>
  function (dt) {
    const v = PL.on;
    if (!v || v.S.craft) {
      VCAM.car = null;
      return old(dt);
    }
    carCamera(v, dt);
  })(updateCamera);
function carCamera(v, dt) {
  const C = VCAM,
    S = v.S,
    D = dynOf(v),
    sens = 0.0022 * (GAME.sens || 1),
    mdx = MOUSE.dx * sens,
    mdy = MOUSE.dy * sens,
    sp = Math.hypot(v.vx, v.vz),
    inside = C.view > 2;
  MOUSE.dx = MOUSE.dy = 0;
  MOUSE.t += dt;
  CAM.pitch = clamp(CAM.pitch - mdy, -1.05, 0.55);
  CAM.off = wrapA(CAM.off - mdx);
  if (MOUSE.t > 1.3) {
    const k = sat((sp - 1.5) / 5);
    CAM.off *= Math.exp(-2.4 * dt * k);
    CAM.pitch = damp(CAM.pitch, inside ? (S.two ? -0.12 : S.three ? -0.05 : -0.04) : -0.115 - S.h * 0.012, 1.6 * sat(sp / 6), dt);
  }
  /* behind the way it is moving as much as the way it points, so a slide is seen from outside, and turned a little into the bend */ const back =
    v.v < -2.2;
  C.rv = clamp(C.rv + (back ? dt : -dt) * 2.4, 0, 1);
  const slip = sp > 3 && v.v > 0 ? clamp(wrapA(Math.atan2(v.vx, v.vz) - v.yaw), -1, 1) * 0.5 * sat((sp - 3) / 6) : 0,
    lead = clamp((v.w || 0) * 0.22, -0.22, 0.22) * sat(sp / 9) * (v.v < 0 ? 0 : 1),
    want = v.yaw + slip + lead + (C.rv > 0.55 ? PI : 0),
    fresh = C.car !== v;
  let n = Math.max(1, Math.ceil(dt * 90));
  const h = dt / n;
  if (CAM.base === undefined || CAM.snap) {
    CAM.base = want;
    C.w = 0;
  }
  const om = (2.9 + sp * 0.13) * 1.25;
  for (let i = 0; i < n; i++) {
    C.w += (om * om * wrapA(want - CAM.base) - 2 * om * C.w) * h;
    CAM.base += C.w * h;
  }
  CAM.base = wrapA(CAM.base);
  CAM.yaw = wrapA(CAM.base + CAM.off + (IN.back ? PI : 0));
  /* road under the camera: a tremble that grows with speed and rough ground, a nudge from a pothole, never enough to blur the view */ const stir =
    Math.abs(D.Yv) * 0.5 + Math.abs(v.rv) * 0.3 + (D.k[0] > 1 && D.k[0] < 4 ? 0.22 * sat(sp / 9) : 0);
  C.rough = damp(C.rough, Math.min(0.6, stir), stir > C.rough ? 12 : 3, dt);
  CAM.shake = Math.max(0, CAM.shake - dt * 2.6, D.jolt > 0.55 ? D.jolt * 0.22 : 0);
  const t = GU.uTime.value,
    hit = CAM.shake * CAM.shake * 0.22,
    trem = 0.0009 * sat(sp / 34) * (sp / 34) + 0.0052 * C.rough * sat(sp / 7),
    shx = Math.sin(t * 44) * hit + Math.sin(t * 57.3) * trem,
    shy = Math.sin(t * 68) * hit + Math.sin(t * 71.7 + 1) * trem * 1.4,
    shz = Math.cos(t * 52) * hit;
  if (inside) return insideCamera(v, D, dt, sp, shx, shy, shz);
  const far = [1, 1.35, 0.8][C.view],
    dist = (S.hl * 1.55 + 2.75 + S.h * 0.35) * CAM.zoom * tune.camera_distance * far + sp * 0.045,
    hgt = S.h * 0.72 + 0.55,
    ax = clamp(D.ax, -9, 9),
    al = clamp(D.ay, -9, 9);
  /* weight you can see: it drops back as you pull away, closes up as you brake, swings a hand's breadth wide in a bend */ C.sx = damp(
    C.sx,
    -ax * 0.04,
    4.2,
    dt,
  );
  C.sz = damp(C.sz, -al * 0.022, 4.2, dt);
  C.y = fresh || CAM.snap ? v.y : damp(C.y, v.y, 10, dt);
  if (Math.abs(C.y - v.y) > 0.8) C.y = v.y - 0.8 * Math.sign(v.y - C.y);
  const fx = Math.sin(v.yaw),
    fz = Math.cos(v.yaw),
    tx = v.x + fx * 0,
    tz = v.z + fz * 0,
    ty = C.y + hgt;
  if (fresh && !CAM.snap) {
    /* getting in: start from where the walking camera was looking */ C.ox = CAM.look.x - tx;
    C.oy = CAM.look.y - ty;
    C.oz = CAM.look.z - tz;
    if (Math.hypot(C.ox, C.oz) > 8) C.ox = C.oy = C.oz = 0;
  }
  if (CAM.snap) C.ox = C.oy = C.oz = 0;
  const kO = Math.exp(-5.5 * dt);
  C.ox *= kO;
  C.oy *= kO;
  C.oz *= kO;
  C.car = v;
  const qx = tx + C.ox,
    qy = ty + C.oy,
    qz = tz + C.oz;
  const cp = Math.cos(CAM.pitch),
    sn = Math.sin(CAM.pitch),
    dx = -Math.sin(CAM.yaw) * cp,
    dz = -Math.cos(CAM.yaw) * cp,
    dy = -sn;
  let L = dist - C.sx;
  const L0 = L;
  for (let i = 1; i <= 9; i++) {
    const q = (L0 * i) / 9,
      x = qx + dx * q,
      z = qz + dz * q,
      y = qy + dy * q;
    let bad = false;
    for (const k of solidsNear(x, z, 0.35))
      if (y < SOLID.h[k] && (SOLID.hw[k] > 0.8 || SOLID.hd[k] > 0.8) && circleSolid(x, z, 0.3, k)) {
        bad = true;
        break;
      }
    if (bad) {
      L = Math.max(1.1, (L0 * (i - 1)) / 9);
      break;
    }
  }
  if (CAM.snap) CAM.dist = L;
  else CAM.dist = L < CAM.dist - 0.02 ? damp(CAM.dist, L, L < L0 - 0.01 ? 22 : 6, dt) : damp(CAM.dist, L, 3.5, dt);
  const sideX = Math.cos(v.yaw) * C.sz,
    sideZ = -Math.sin(v.yaw) * C.sz,
    gx = qx + dx * CAM.dist + sideX,
    gz = qz + dz * CAM.dist + sideZ;
  let gy = qy + dy * CAM.dist;
  const fl = Math.max(groundAt(gx, gz, gy), SEA_Y + 0.7) + 0.32;
  if (gy < fl) gy = fl;
  /* looking past the roof, further up the road the faster you go */ const up = IN.back || C.rv > 0.5 ? 0 : sat(sp / 32),
    lx = qx - (dx / cp) * up * 3.4,
    lz = qz - (dz / cp) * up * 3.4,
    ly = qy + 0.1 + up * 0.12;
  CAM.p.set(gx, gy, gz);
  CAM.v.set(0, 0, 0);
  CAM.look.set(lx, ly, lz);
  CAM.snap = false;
  camera.position.set(gx + shx, gy + shy, gz + shz);
  camera.lookAt(lx + shx * 0.6, ly, lz + shz * 0.6);
  setFov(57 + 17 * Math.pow(sat(sp / 38), 1.1) + clamp(ax, 0, 7) * 0.35, dt);
}
function setFov(f, dt) {
  CAM.fov = damp(CAM.fov, f, 3, dt);
  if (Math.abs(camera.fov - CAM.fov) > 0.02) {
    camera.fov = CAM.fov;
    camera.updateProjectionMatrix();
  }
}
/* the bonnet camera is bolted to the car; in the seat your neck takes up some of what the springs do and your eyes go into the bend first */
function insideCamera(v, D, dt, sp, shx, shy, shz) {
  const C = VCAM,
    seat = C.view === 4,
    two = v.S.two,
    d0 = viewAt(v)[seat ? 1 : 0],
    H = seat && C.head && C.head.v === v ? C.head : null,
    /* eyes: a hand's breadth above and ahead of the base of the skull */ at = H
      ? [
          clamp(H.x, d0[0] - 0.14, d0[0] + 0.14),
          clamp(
            H.y + 0.105,
            d0[1] - 0.16,
            d0[1] +
              (two || v.S.h > 2.5
                ? 0.16
                : v.S.three
                  ? 0
                  : 0.03) /* under a low roof never higher than the windscreen allows, however straight he sits */,
          ),
          clamp(H.z + (two ? 0.16 : 0.13), d0[2] - 0.1, d0[2] + 0.34),
        ]
      : d0,
    kP = two ? 0.5 : seat ? 0.55 : 0.8,
    kR = two ? 0.55 : seat ? 0.6 : 0.85,
    first = C.car !== v || CAM.snap;
  C.sx = damp(C.sx, clamp(D.ax, -10, 10) * (seat ? -0.0045 : 0), 6, dt);
  C.sz = damp(C.sz, clamp(D.ay, -10, 10) * (seat ? -0.005 : 0), 6, dt);
  const turn = seat ? clamp(v.steer * 0.55 + (v.w || 0) * 0.1, -0.34, 0.34) * sat(sp / 5) : 0;
  C.sy = damp(C.sy, turn, 5, dt);
  if (first) {
    C.sx = C.sz = C.sy = 0;
  }
  C.car = v;
  CAM.snap = false;
  C.q.setFromEuler(C.e.set(v.pitch, v.yaw, v.roll, 'YXZ'));
  C.eye.set(at[0] + C.sz, at[1] + shy, at[2] + C.sx + shz).applyQuaternion(C.q);
  camera.position.set(v.x + C.eye.x, v.y + C.eye.y, v.z + C.eye.z);
  const look = CAM.off + C.sy + (IN.back ? PI : 0);
  CAM.yaw = wrapA(v.yaw + look);
  camera.quaternion.setFromEuler(
    C.e.set(CAM.pitch + 0.03 - v.pitch * kP + shx * 0.4, v.yaw + PI + look, -v.roll * kR * Math.cos(look), 'YXZ'),
  );
  CAM.base = v.yaw;
  C.w = 0;
  CAM.p.copy(camera.position);
  CAM.v.set(0, 0, 0);
  CAM.look.set(v.x + Math.sin(CAM.yaw) * 6, v.y + 1.3, v.z + Math.cos(CAM.yaw) * 6);
  CAM.dist = 3;
  setFov((seat ? 66 : 62) + 12 * sat(sp / 38), first ? 9 : dt);
}
/* in the driver's seat your own head would fill the picture: fold it into the neck, and remember where it was so the camera can look out of it */
const _hq = new THREE.Quaternion(),
  _hv = new V3();
drawDriver = (old =>
  function (v, q) {
    const r0 = HUM.rows;
    old(v, q);
    if (!cockpit(v) || HUM.rows <= r0) return;
    const B = HUM.ba,
      b = r0 * NJ * 12,
      H = VCAM.head;
    for (const i of [5, 22, 23, 24]) {
      const o = b + i * 12;
      for (let k = 0; k < 3; k++) {
        B[o + k * 4] = B[o + k * 4 + 1] = B[o + k * 4 + 2] = 0;
        B[o + k * 4 + 3] = WP[12 + k] - (k === 1 ? 0.05 : 0);
      }
    }
    _hv.set(WP[15] - v.x, WP[16] - v.y, WP[17] - v.z).applyQuaternion(_hq.copy(q).invert());
    if (!H || H.v !== v) VCAM.head = { v, x: _hv.x, y: _hv.y, z: _hv.z };
    else {
      const k = 1 - Math.exp(-9 * FDT);
      H.x += (_hv.x - H.x) * k;
      H.y += (_hv.y - H.y) * k;
      H.z += (_hv.z - H.z) * k;
    }
  })(drawDriver);

HOOK.load.push(() => {
  skidBuild();
  potholes();
  CTRL.more.forEach(r => {
    if (r[1] === 'cam') r[0] = 'Camera: outside, bonnet, driver’s seat';
  });
});
HOOK.draw.push(dt => {
  for (const v of VEHS) if (poseLive(v)) driveFX(v, dt);
  skidCommit();
});
