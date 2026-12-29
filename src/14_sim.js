/* ============================================================
   14  SIMULATION: ground, collisions, driving, traffic, walkers
   ============================================================ */
/* ----- land mask from the real coastline ----- */
const LAND = (() => {
  const cell = 8,
    W = Math.ceil(LM.w / cell),
    H = Math.ceil(LM.h / cell),
    c = cv(W, H),
    g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff';
  g.beginPath();
  const r = MAP.land;
  for (let i = 0; i < r.length; i += 2) g.lineTo((r[i] - LM.x0) / cell, (r[i + 1] - LM.z0) / cell);
  g.fill();
  const d = g.getImageData(0, 0, W, H).data,
    m = new Uint8Array(W * H);
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3];
  return (x, z) => {
    const i = Math.floor((x - LM.x0) / cell),
      j = Math.floor((z - LM.z0) / cell);
    if (i < 0 || j < 0 || i >= W || j >= H) return false;
    const v = m[j * W + i];
    return v > 250 ? true : v < 5 ? false : inRing(r, x, z);
  };
})();
const brGrid = new Grid(40);
function indexBridge() {
  BR.P.forEach((p, i) => brGrid.addBox(p.x - 14, p.z - 14, p.x + 14, p.z + 14, i));
}
const _br = { on: false, y: 0, lat: 0, s: 0, dx: 0, dz: 1, slope: 0 };
function bridgeAt(x, z) {
  _br.on = false;
  const l = brGrid.at(x, z);
  if (!l) return _br;
  let b = 1e9;
  for (const i of l) {
    if (i >= BR.P.length - 1) continue;
    const p = BR.P[i],
      q = BR.P[i + 1],
      ex = q.x - p.x,
      ez = q.z - p.z,
      L = hyp(ex, ez),
      t = clamp(((x - p.x) * ex + (z - p.z) * ez) / (L * L), 0, 1),
      px = p.x + ex * t,
      pz = p.z + ez * t,
      d = hyp(x - px, z - pz);
    if (d < b) {
      b = d;
      _br.s = p.s + L * t;
      _br.y = lerp(p.y, q.y, t);
      _br.dx = ex / L;
      _br.dz = ez / L;
      _br.lat = (x - px) * _br.dz - (z - pz) * _br.dx;
      _br.slope = (q.y - p.y) / L;
    }
  }
  _br.on = b < 9.9;
  return _br;
}
function groundAt(x, z, y = 0) {
  const b = bridgeAt(x, z);
  if (b.on && b.y > 0.25 && y > b.y - 2.6) return b.y;
  const k = blockAt(x, z);
  if (k >= 0) return k >= medOff ? 0.32 : CURB;
  if (LAND(x, z)) return 0;
  for (const r of MAP.beach) if (inRing(r, x, z)) return 0.06;
  if (b.on) return b.y;
  const q = nearestEdge(x, z, 14, e => e.quay);
  if (q && q.d < q.e.hw + 1.5) return 0;
  return SEA_Y - 1.2;
}

/* ----- collision primitives ----- */
const _hit = { x: 0, z: 0, d: 0 };
function circleSolid(x, z, r, i) {
  /* push-out normal + depth */ const S = SOLID,
    dx = x - S.x[i],
    dz = z - S.z[i];
  if (S.r[i]) {
    const d = hyp(dx, dz),
      R = r + S.r[i];
    if (d >= R) return false;
    const l = d || 1e-4;
    _hit.x = dx / l;
    _hit.z = dz / l;
    _hit.d = R - d;
    return true;
  }
  const c = S.c[i],
    s = S.s[i],
    lx = dx * c - dz * s,
    lz = dx * s + dz * c,
    hw = S.hw[i],
    hd = S.hd[i],
    qx = clamp(lx, -hw, hw),
    qz = clamp(lz, -hd, hd);
  let nx = lx - qx,
    nz = lz - qz;
  const d2 = nx * nx + nz * nz;
  if (d2 > r * r) return false;
  if (d2 > 1e-8) {
    const d = Math.sqrt(d2);
    nx /= d;
    nz /= d;
    _hit.d = r - d;
  } else {
    const px = hw - Math.abs(lx),
      pz = hd - Math.abs(lz);
    if (px < pz) {
      nx = Math.sign(lx) || 1;
      nz = 0;
      _hit.d = px + r;
    } else {
      nx = 0;
      nz = Math.sign(lz) || 1;
      _hit.d = pz + r;
    }
  }
  _hit.x = nx * c + nz * s;
  _hit.z = -nx * s + nz * c;
  return true;
}
/* two oriented boxes: returns push for A away from B */
function obbObb(ax, az, ac, as, ahw, ahl, bx, bz, bc, bs, bhw, bhl) {
  const dx = ax - bx,
    dz = az - bz;
  let best = 1e9;
  const test = (nx, nz) => {
    const pa = Math.abs(nx * ac - nz * as) * ahw + Math.abs(nx * as + nz * ac) * ahl,
      pb = Math.abs(nx * bc - nz * bs) * bhw + Math.abs(nx * bs + nz * bc) * bhl,
      d = dx * nx + dz * nz,
      o = pa + pb - Math.abs(d);
    if (o <= 0) return false;
    if (o < best) {
      best = o;
      const s = d < 0 ? -1 : 1;
      _hit.x = nx * s;
      _hit.z = nz * s;
      _hit.d = o;
    }
    return true;
  };
  return test(ac, -as) && test(as, ac) && test(bc, -bs) && test(bs, bc);
}
const _near = [];
function solidsNear(x, z, r) {
  _near.length = 0;
  const c = bGrid.cs;
  for (let i = Math.floor((x - r) / c); i <= Math.floor((x + r) / c); i++)
    for (let j = Math.floor((z - r) / c); j <= Math.floor((z + r) / c); j++) {
      const l = bGrid.cell(i, j);
      if (l) for (const k of l) if (!_near.includes(k)) _near.push(k);
    }
  return _near;
}

/* ----- handling ----- */
const HANDLE = {
  taxi: { a: 5.0, vmax: 28, st: 0.6, grip: 5.2, mass: 1.0, K: 52, C: 5.2, rl: 0.02, pt: 0.012, br: 11, eng: 'taxi' },
  auto: { a: 4.4, vmax: 17, st: 0.86, grip: 6.4, mass: 0.45, K: 78, C: 5.0, rl: 0.034, pt: 0.016, br: 9, eng: 'auto' },
  bus: { a: 2.5, vmax: 19.5, st: 0.56, grip: 7.0, mass: 6, K: 17, C: 1.9, rl: 0.04, pt: 0.02, br: 7, eng: 'bus' },
  hatch: { a: 6.6, vmax: 37, st: 0.6, grip: 6.4, mass: 0.95, K: 95, C: 11, rl: 0.013, pt: 0.01, br: 13, eng: 'car' },
  sedan: { a: 6.8, vmax: 41, st: 0.57, grip: 6.4, mass: 1.15, K: 85, C: 10, rl: 0.013, pt: 0.01, br: 13, eng: 'car' },
  suv: { a: 6.6, vmax: 39, st: 0.56, grip: 5.8, mass: 1.6, K: 60, C: 7, rl: 0.021, pt: 0.013, br: 12, eng: 'car' },
  police: { a: 7.6, vmax: 42, st: 0.58, grip: 6.6, mass: 1.7, K: 70, C: 9, rl: 0.017, pt: 0.012, br: 13, eng: 'car' },
  tempo: { a: 3.6, vmax: 23, st: 0.6, grip: 5.6, mass: 1.6, K: 40, C: 4, rl: 0.024, pt: 0.015, br: 9, eng: 'auto' },
  bike: { a: 7.8, vmax: 33, st: 0.62, grip: 8.5, mass: 0.3, K: 90, C: 10, rl: 0, pt: 0.01, br: 11, eng: 'bike' },
};
const VEHS = [];
let _vid = 1;
function newVeh(type, x, z, yaw, o = {}) {
  const R = rng;
  return Object.assign(
    {
      id: _vid++,
      type,
      S: VEH[type],
      H: HANDLE[type],
      x,
      z,
      y: 0,
      y0: 0,
      yaw,
      vx: 0,
      vz: 0,
      v: 0,
      w: 0,
      steer: 0,
      spin: R() * 6,
      pitch: 0,
      roll: 0,
      pv: 0,
      rv: 0,
      vy: 0,
      pitch0: 0,
      brake: 0,
      lights: 1,
      turn: 0,
      sign: 1,
      paint: srgb(PAINTS[type][Math.floor(R() * PAINTS[type].length)]),
      driver: null,
      ai: 'parked',
      hp: 100,
      off: 0,
      stuck: 0,
      honk: 0,
      smoke: 0,
    },
    o,
  );
}
/* player / pursuit driving: arcade bicycle model with tyre slip and sprung body */
function driveVeh(v, thr, brk, steerIn, hb, dt) {
  const H = v.H,
    S = v.S,
    sy = Math.sin(v.yaw),
    cy = Math.cos(v.yaw);
  let f = v.vx * sy + v.vz * cy,
    l = v.vx * cy - v.vz * sy;
  const sp = Math.abs(f),
    wb = S.wb[0] - S.wb[1],
    wet = 1 - 0.16 * GU.uWet.value - 0.1 * GU.uRain.value,
    dmg = lerp(0.55, 1, sat(v.hp / 60));
  const me = v === PL.on,
    tA = me ? tune.engine_power : 1,
    tV = me ? tune.top_speed : 1;
  let ax = 0;
  if (thr > 0) ax += thr * H.a * tA * dmg * (f < -0.5 ? 1.7 : Math.max(0, 1 - Math.pow(Math.max(0, f) / (H.vmax * tV), 1.6)));
  if (brk > 0) {
    if (f > 0.6) ax -= brk * H.br * wet;
    else ax -= brk * H.a * 0.62 * Math.max(0, 1 + f / (H.vmax * 0.3));
  }
  ax -= f * 0.028 + Math.sign(f) * Math.min(sp * 2, 0.35) + f * sp * 0.0009;
  if (hb) ax -= Math.sign(f) * Math.min(sp * 4, 5.5);
  v.brake = (brk > 0.05 && f > 0.3) || hb ? 1 : 0;
  const sm = (H.st * (me ? tune.steering : 1)) / (1 + sp * sp * (v.type === 'auto' ? 0.0042 : 0.0034) + sp * 0.022);
  v.steer = damp(v.steer, steerIn * sm, v.type === 'bus' ? 3.2 : v.type === 'auto' || v.type === 'bike' ? 11 : 7.5, dt);
  let yr = (f * Math.tan(v.steer)) / wb;
  const lim = ((v.type === 'bus' ? 5.2 : 9.2) * wet) / Math.max(sp, 2);
  yr = clamp(yr, -lim, lim);
  if (hb && sp > 4) yr *= 1.55;
  v.w = damp(v.w, yr, v.type === 'bus' ? 5 : 12, dt);
  f += ax * dt;
  v.yaw += v.w * dt;
  const g = (hb ? 1.5 : H.grip * (me ? tune.tyre_grip : 1) * wet) * (sp > 18 ? 0.82 : 1);
  const ns = Math.sin(v.yaw),
    nc = Math.cos(v.yaw);
  /* keep world velocity, bleed sideways part */ const wx = sy * f + cy * l,
    wz = cy * f - sy * l;
  let nf = wx * ns + wz * nc,
    nl = wx * nc - wz * ns;
  const l0 = nl;
  nl *= Math.exp(-g * dt);
  nf += Math.sign(nf) * Math.abs(l0 - nl) * 0.18;
  v.vx = ns * nf + nc * nl;
  v.vz = nc * nf - ns * nl;
  v.v = nf;
  v.slip = Math.abs(nl);
  bodyMotion(v, ax, v.w * nf, dt);
  v.x += v.vx * dt;
  v.z += v.vz * dt;
  v.spin += (nf / S.wr) * dt;
}
function bodyMotion(v, ax, ay, dt) {
  const H = v.H;
  let tp = clamp(-ax * H.pt * tune.body_roll, -0.12, 0.12),
    tr = clamp(ay * H.rl * tune.body_roll, -0.26, 0.26);
  if (v.type === 'bike') tr = -Math.atan2(ay, 9.8) * 0.95;
  else if (v.type === 'auto') tr += Math.sin(GU.uTime.value * 23 + v.id) * 0.0045 * Math.min(1, Math.abs(v.v) / 5);
  else if (v.type === 'bus') tr += Math.sin(GU.uTime.value * 1.7 + v.id) * 0.006 * Math.min(1, Math.abs(v.v) / 6);
  v.pv += ((tp - v.pitch) * H.K - v.pv * H.C) * dt;
  v.rv += ((tr - v.roll) * H.K - v.rv * H.C) * dt;
  v.pitch += v.pv * dt;
  v.roll += v.rv * dt;
}
/* ride height, kerbs and slopes */
function settle(v, dt) {
  const S = v.S,
    sy = Math.sin(v.yaw),
    cy = Math.cos(v.yaw),
    gf = groundAt(v.x + sy * S.wb[0], v.z + cy * S.wb[0], v.y0 + 0.6),
    gr = groundAt(v.x + sy * S.wb[1], v.z + cy * S.wb[1], v.y0 + 0.6);
  const g = (gf + gr) / 2,
    tp = -Math.atan2(gf - gr, S.wb[0] - S.wb[1]);
  if (g < v.y0 - 0.02) {
    v.vy -= 16 * dt;
    v.y0 = Math.max(g, v.y0 + v.vy * dt);
    if (v.y0 === g) {
      if (v.vy < -3) v.rv += (rng() - 0.5) * 0.8;
      v.vy = 0;
    }
  } else {
    const d = g - v.y0;
    if (d > 0.05) {
      v.pv -= 0.5;
      v.v *= 0.992;
    }
    v.y0 = damp(v.y0, g, 22, dt);
    v.vy = 0;
  }
  v.pitch0 = damp(v.pitch0, tp, 12, dt);
  v.y = v.y0;
  return g;
}
/* resolve a moving vehicle against walls, posts and kerbside furniture; returns impact speed */
function hitSolids(v) {
  const S = v.S,
    r = hyp(S.hw, S.hl),
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw);
  let imp = 0;
  for (const i of solidsNear(v.x, v.z, r)) {
    if (v.y0 > SOLID.h[i] - 0.15) continue;
    let ok = false;
    if (SOLID.r[i]) {
      /* post against box */ const dx = SOLID.x[i] - v.x,
        dz = SOLID.z[i] - v.z,
        lx = dx * c - dz * s,
        lz = dx * s + dz * c,
        qx = clamp(lx, -S.hw, S.hw),
        qz = clamp(lz, -S.hl, S.hl),
        nx = lx - qx,
        nz = lz - qz,
        d = hyp(nx, nz),
        R = SOLID.r[i];
      if (d < R) {
        let ux = nx / (d || 1),
          uz = nz / (d || 1);
        if (d < 1e-4) {
          ux = 0;
          uz = Math.sign(lz) || 1;
        }
        _hit.x = -(ux * c + uz * s);
        _hit.z = -(-ux * s + uz * c);
        _hit.d = R - d;
        ok = true;
      }
    } else {
      if (hyp(SOLID.x[i] - v.x, SOLID.z[i] - v.z) > r + hyp(SOLID.hw[i], SOLID.hd[i])) continue;
      ok = obbObb(v.x, v.z, c, s, S.hw, S.hl, SOLID.x[i], SOLID.z[i], SOLID.c[i], SOLID.s[i], SOLID.hw[i], SOLID.hd[i]);
    }
    if (!ok) continue;
    v.x += _hit.x * _hit.d;
    v.z += _hit.z * _hit.d;
    const vn = v.vx * _hit.x + v.vz * _hit.z;
    if (vn < 0) {
      const e = 0.22;
      v.vx -= (1 + e) * vn * _hit.x;
      v.vz -= (1 + e) * vn * _hit.z;
      const tx = -_hit.z,
        tz = _hit.x,
        vt = v.vx * tx + v.vz * tz;
      v.vx -= tx * vt * 0.1;
      v.vz -= tz * vt * 0.1;
      imp = Math.max(imp, -vn);
      /* glance along the wall */ const fx = Math.sin(v.yaw),
        fz = Math.cos(v.yaw),
        al = fx * tx + fz * tz;
      v.yaw += clamp(-vn * 0.012, 0, 0.08) * Math.sign(al) * (fx * _hit.z - fz * _hit.x > 0 ? 1 : -1) * Math.abs(al);
    }
  }
  return imp;
}
/* bridge parapets keep you on the deck */
function hitBridge(v, r) {
  const b = bridgeAt(v.x, v.z);
  if (!b.on || b.y < 1.2 || v.y0 < b.y - 2.6) return 0;
  const lim = 9.2 - r;
  if (Math.abs(b.lat) > lim) {
    const o = (Math.abs(b.lat) - lim) * Math.sign(b.lat),
      nx = -b.dz * Math.sign(b.lat),
      nz = b.dx * Math.sign(b.lat);
    v.x -= b.dz * o;
    v.z += b.dx * o;
    const vn = v.vx * nx + v.vz * nz;
    if (vn < 0) {
      v.vx -= 1.2 * vn * nx;
      v.vz -= 1.2 * vn * nz;
      return -vn;
    }
  }
  return 0;
}

/* ----- lane graph from the real one-way system ----- */
const OUT = Array.from({ length: MAP.nx.length }, () => []),
  DEG = new Uint8Array(MAP.nx.length);
MAP.edges.forEach(e => {
  OUT[e.a].push({ e, d: 1 });
  if (e.two) OUT[e.b].push({ e, d: -1 });
  DEG[e.a]++;
  DEG[e.b]++;
});
const nLanes = e => (e.cls === 6 ? 2 : e.two ? (e.cls === 0 ? 2 : 1) : [3, 2, 2, 1, 1, 1][e.cls]);
const laneOff = (e, k) => {
  const n = nLanes(e);
  if (e.two) return e.cls === 6 ? (k ? 6.0 : 2.5) : n > 1 ? ((k + 0.5) * e.hw) / n : Math.min(e.hw * 0.5, 2.15);
  return -e.hw + ((k + 0.5) * 2 * e.hw) / n;
};
const _la1 = {};
function laneAt(e, d, s, off, o) {
  edgeAt(e, d > 0 ? s : e.len - s, o);
  if (d < 0) {
    o.dx = -o.dx;
    o.dz = -o.dz;
  }
  o.x += o.dz * off;
  o.z -= o.dx * off;
  return o;
}
const LSP = [13.5, 10.5, 8.5, 5.6, 3.6, 7.5, 15];
function nearestEdge(x, z, maxR = 90, test) {
  let b = 1e9,
    be = null,
    bs = 0;
  const c = edgeGrid.cs,
    n = Math.ceil(maxR / c),
    ci = Math.floor(x / c),
    cj = Math.floor(z / c),
    seen = new Set();
  for (let i = ci - n; i <= ci + n; i++)
    for (let j = cj - n; j <= cj + n; j++) {
      const l = edgeGrid.cell(i, j);
      if (l) for (const k of l) seen.add(k);
    }
  for (const k of seen) {
    const e = MAP.edges[k];
    if (test && !test(e)) continue;
    const p = e.p;
    for (let q = 0; q < p.length - 2; q += 2) {
      const ex = p[q + 2] - p[q],
        ez = p[q + 3] - p[q + 1],
        L2 = ex * ex + ez * ez + 1e-9,
        t = sat(((x - p[q]) * ex + (z - p[q + 1]) * ez) / L2),
        d = hyp(p[q] + ex * t - x, p[q + 1] + ez * t - z);
      if (d < b) {
        b = d;
        be = e;
        bs = e.s[q / 2] + Math.sqrt(L2) * t;
      }
    }
  }
  return be ? { e: be, s: bs, d: b } : null;
}
/* pick what comes after this lane; prefers going straight and staying on big roads */
function nextLane(e, d, R = rng) {
  const n = d > 0 ? e.b : e.a,
    o = {};
  edgeAt(e, d > 0 ? e.len : 0, o);
  const dx = o.dx * d,
    dz = o.dz * d;
  let tot = 0;
  const c = [];
  for (const q of OUT[n]) {
    if (q.e === e && OUT[n].length > 1) continue;
    edgeAt(q.e, q.d > 0 ? 0 : q.e.len, o);
    const dot = dx * o.dx * q.d + dz * o.dz * q.d;
    if (q.e.name && MAP.names[q.e.name] === 'x') continue;
    const w = Math.max(0.03, 0.35 + dot) * [3.2, 2.6, 1.6, 0.55, 0.12, 1.1, 0.75][q.e.cls];
    c.push([w, q]);
    tot += w;
  }
  if (!c.length) return e.two ? { e, d: -d } : null;
  let r = R() * tot;
  for (const [w, q] of c) {
    r -= w;
    if (r <= 0) return q;
  }
  return c[c.length - 1][1];
}

/* ----- traffic ----- */
const vGrid = new Map(),
  VCS = 14;
const vkey = (x, z) => (Math.floor(x / VCS) + 4096) * 8192 + Math.floor(z / VCS) + 4096;
function gridVehicles() {
  vGrid.clear();
  for (const v of VEHS) {
    const k = vkey(v.x, v.z);
    let a = vGrid.get(k);
    if (!a) vGrid.set(k, (a = []));
    a.push(v);
  }
}
function vehiclesNear(x, z, r, fn) {
  const a = Math.floor((x - r) / VCS),
    b = Math.floor((x + r) / VCS),
    c = Math.floor((z - r) / VCS),
    d = Math.floor((z + r) / VCS);
  for (let i = a; i <= b; i++)
    for (let j = c; j <= d; j++) {
      const l = vGrid.get((i + 4096) * 8192 + j + 4096);
      if (l) for (const v of l) fn(v);
    }
}
const MIX = [
  ['taxi', 30],
  ['hatch', 15],
  ['sedan', 7],
  ['suv', 8],
  ['auto', 13],
  ['bike', 19],
  ['tempo', 4],
  ['bus', 4],
];
function pickType(cls) {
  let r = rng() * 100;
  for (const [k, w] of MIX) {
    r -= w;
    if (r <= 0) return (k === 'bus' && cls > 1) || (k === 'tempo' && cls > 3) ? 'taxi' : k;
  }
  return 'taxi';
}
const TRAFFIC = { want: 0, t: 0 };
function spawnTraffic(px, pz, minD, maxD, camF) {
  /* try one random spot on a real lane */
  const a = rng() * TAU,
    r = lerp(minD, maxD, Math.sqrt(rng())),
    x = px + Math.sin(a) * r,
    z = pz + Math.cos(a) * r;
  const b = bridgeAt(x, z);
  let q;
  if (b.on && rng() < 0.8) q = { e: BR.e, s: b.s, d: 0 };
  else q = nearestEdge(x, z, 40, e => e.cls < 5);
  if (!q || q.d > 34) return false;
  const e = q.e;
  if (rng() > [1, 1, 0.85, 0.42, 0.12, 0.3, 1][e.cls]) return false;
  const s0 = q.s;
  if (e.len < 14) return false;
  const d = e.two && rng() < 0.5 ? -1 : 1,
    k = Math.floor(rng() * nLanes(e)),
    s = d > 0 ? s0 : e.len - s0,
    o = laneAt(e, d, s, laneOff(e, k), {}),
    D = hyp(o.x - px, o.z - pz);
  if (D < minD * 0.9) return false;
  if (camF && D < 130) {
    const f = ((o.x - px) * camF.x + (o.z - pz) * camF.z) / D;
    if (f > 0.2) return false;
  }
  let ok = true;
  vehiclesNear(o.x, o.z, 11, v => {
    if (hyp(v.x - o.x, v.z - o.z) < 5 + v.S.hl) ok = false;
  });
  if (!ok) return false;
  const type = pickType(e.cls),
    v = newVeh(type, o.x, o.z, Math.atan2(o.dx, o.dz), {
      ai: 'lane',
      driver: srgb(['#d9d2c4', '#a88a55', '#8aa3b8', '#c9a26a', '#e8e4da', '#6b7f8a'][Math.floor(rng() * 6)]),
    });
  v.e = e;
  v.d = d;
  v.k = k;
  v.s = s;
  v.off = laneOff(e, k);
  v.tOff = v.off;
  v.fac = rng() * 0.4 + 0.82;
  v.v = LSP[e.cls] * v.fac * 0.8;
  v.nx = nextLane(e, d);
  v.y0 = v.y = e.cls === 6 ? bridgeY(d > 0 ? s : e.len - s) : 0;
  v.sign = type === 'taxi' ? (rng() < 0.6 ? 1 : 0.12) : 1;
  VEHS.push(v);
  return true;
}
const _c1 = {},
  _c2 = {};
function laneAI(v, dt) {
  const S = v.S;
  let e = v.e;
  /* path point some way ahead, rolling into the next street */ const look = 3.4 + Math.abs(v.v) * 0.55 + S.hl * 0.7;
  let s = v.s + look,
    ce = e,
    cd = v.d,
    off = v.tOff;
  if (s > e.len && v.nx) {
    s -= e.len;
    ce = v.nx.e;
    cd = v.nx.d;
    const n = nLanes(ce);
    off = laneOff(ce, Math.min(v.k, n - 1));
    s = Math.min(s, ce.len);
  }
  laneAt(ce, cd, s, off, _c1);
  const dx = _c1.x - v.x,
    dz = _c1.z - v.z,
    ty = Math.atan2(dx, dz),
    da = wrapA(ty - v.yaw);
  /* speed: road class, corners ahead, things in front */ let want =
    LSP[e.cls] * v.fac * (v.type === 'bus' ? 0.78 : v.type === 'auto' || v.type === 'tempo' ? 0.82 : v.type === 'bike' ? 1.08 : 1);
  if (v.nx) {
    const rem = e.len - v.s;
    laneAt(v.nx.e, v.nx.d, 0, 0, _c2);
    laneAt(e, v.d, e.len, 0, _c1);
    const dot = _c1.dx * _c2.dx + _c1.dz * _c2.dz,
      tv = dot > 0.9 ? 99 : lerp(3.1, 9, sat((dot + 0.2) / 1.1));
    want = Math.min(want, Math.sqrt(tv * tv + 2 * 2.6 * Math.max(0, rem - 4)));
    v.turn = rem < 26 && dot < 0.82 ? (_c1.dx * _c2.dz - _c1.dz * _c2.dx < 0 ? 1 : 2) : 0;
  }
  want *= 1 - Math.min(0.6, Math.abs(da) * 0.7);
  const fx = Math.sin(v.yaw),
    fz = Math.cos(v.yaw),
    ahead_ = 7 + v.v * 1.5 + S.hl;
  let gap = 1e9,
    gv = 0,
    blk = null,
    freeL = true,
    freeR = true;
  const wid = v.type === 'bike' ? 0.28 : 0.42;
  vehiclesNear(v.x + fx * ahead_ * 0.5, v.z + fz * ahead_ * 0.5, ahead_ * 0.5 + 6, q => {
    if (q === v) return;
    const ex = q.x - v.x,
      ez = q.z - v.z,
      f = ex * fx + ez * fz;
    if (f < -2 || f > ahead_ + q.S.hl) return;
    const l = ex * fz - ez * fx,
      dy = Math.abs(wrapA(q.yaw - v.yaw)),
      hw2 = S.hw + (dy > 0.6 && dy < 2.5 ? q.S.hl * 0.75 : q.S.hw) + wid;
    if (Math.abs(q.y0 - v.y0) > 3) return;
    if (Math.abs(l) < hw2 && f > 0) {
      const g = f - S.hl - (dy > 0.6 && dy < 2.5 ? q.S.hw : q.S.hl);
      /* let traffic coming the other way slide past */ if (dy > 2.4 && Math.abs(l) > hw2 * 0.55) return;
      if (g < gap) {
        gap = g;
        gv = q.v * Math.cos(dy);
        blk = q;
      }
    }
    if (f < 11 && f > -3) {
      if (l > 0 && l < hw2 + 2.2) freeL = false;
      if (l < 0 && l > -hw2 - 2.2) freeR = false;
    }
  });
  if (PL.on === null && !PL.dead) {
    const ex = PL.x - v.x,
      ez = PL.z - v.z,
      f = ex * fx + ez * fz,
      l = ex * fz - ez * fx;
    if (f > 0 && f < ahead_ && Math.abs(l) < S.hw + 0.75 && Math.abs(PL.y - v.y0) < 2) {
      const g = f - S.hl - 0.4;
      if (g < gap) {
        gap = g;
        gv = 0;
        blk = PL;
      }
    }
  }
  for (const p of ROADP) {
    const ex = p.x - v.x,
      ez = p.z - v.z;
    if (Math.abs(ex) + Math.abs(ez) > ahead_ * 1.4 + 3) continue;
    const f = ex * fx + ez * fz,
      l = ex * fz - ez * fx,
      tail = p.cart ? 3.1 * Math.max(0, Math.sin(p.yaw) * fx + Math.cos(p.yaw) * fz) : 0;
    /* those keeping to the edge need a hand's breadth; a handcart is as long as a car */ if (
      f > 0 &&
      f - tail < ahead_ &&
      Math.abs(l) < S.hw + (p.cart ? 0.72 : p.edge ? 0.1 : 0.6)
    ) {
      const g = f - S.hl - 0.5 - tail;
      if (g < gap) {
        gap = g;
        gv = 0;
        blk = p;
      }
    }
  }
  if (gap < 1e8) want = Math.min(want, gap < 1.6 ? 0 : Math.sqrt(Math.max(0, gv * Math.abs(gv)) + 2 * 3.6 * Math.max(0, gap - 1.8)));
  /* impatient, like everybody else: honk, nose around, then squeeze through */ if (v.v < 0.8 && gap < 5) {
    v.stuck += dt;
    if (v.stuck > 1.1 && v.honk <= 0 && rng() < dt * 0.8) {
      v.honk = 1.6 + rng() * 3;
      SND.horn3D(v);
    }
  } else v.stuck = Math.max(0, v.stuck - dt * 2);
  v.honk -= dt;
  const base = laneOff(e, Math.min(v.k, nLanes(e) - 1));
  let to = base;
  if (v.type === 'bike') to += Math.sin(GU.uTime.value * 0.55 + v.id * 2.1) * Math.min(1.1, e.hw * 0.16);
  if (blk && gap < 9 && (v.stuck > 0.5 || blk.ai === 'parked' || blk.v < 1.2 || v.type === 'bike' || v.type === 'auto')) {
    const lim = e.two ? [-e.hw * 0.35, e.hw - S.hw] : [-e.hw + S.hw, e.hw - S.hw],
      sh = S.hw + (blk.S ? blk.S.hw : 0.4) + 0.55,
      lb = blk.S ? (blk.x - v.x) * fz - (blk.z - v.z) * fx : 0;
    const R1 = clamp(v.off + lb - sh, lim[0], lim[1]),
      L1 = clamp(v.off + lb + sh, lim[0], lim[1]);
    to = freeR && !freeL ? R1 : freeL && !freeR ? L1 : Math.abs(R1 - v.off) < Math.abs(L1 - v.off) ? R1 : L1;
  }
  v.tOff = damp(v.tOff, to, v.type === 'bike' ? 2.6 : 1.5, dt);
  if (v.stuck > 5) {
    want = Math.max(want, 1.7);
    if (v.stuck > 8) v.stuck = 0;
  }
  const ac = want > v.v ? Math.min(v.H.a * 0.52, (want - v.v) * 2) : Math.max(-9, (want - v.v) * 3.6);
  v.v = Math.max(0, v.v + ac * dt);
  v.brake = ac < -1.2 || v.v < 0.2 ? 1 : 0;
  /* steer like a real vehicle */ const wb = S.wb[0] - S.wb[1],
    st = clamp(Math.atan2(2 * wb * Math.sin(da), hyp(dx, dz)), -v.H.st, v.H.st);
  v.steer = damp(v.steer, st, 9, dt);
  const w = (v.v * Math.tan(v.steer)) / wb;
  v.yaw += w * dt;
  if (Math.abs(da) > 2.2 && v.v < 1.5) v.yaw += Math.sign(da) * dt * 0.9;
  const nx = Math.sin(v.yaw),
    nz = Math.cos(v.yaw);
  v.x += nx * v.v * dt;
  v.z += nz * v.v * dt;
  v.vx = nx * v.v;
  v.vz = nz * v.v;
  v.spin += (v.v / S.wr) * dt;
  bodyMotion(v, ac, w * v.v, dt);
  laneAt(e, v.d, clamp(v.s, 0, e.len), 0, _c2);
  const ex = v.x - _c2.x,
    ez = v.z - _c2.z;
  v.s += clamp(ex * _c2.dx + ez * _c2.dz, -2, 3);
  v.off = ex * _c2.dz - ez * _c2.dx;
  if (v.s >= e.len - 0.05) {
    if (!v.nx) {
      v.gone = 1;
      return;
    }
    v.s -= e.len;
    v.s = Math.max(0, v.s);
    v.e = v.nx.e;
    v.d = v.nx.d;
    v.k = Math.min(Math.floor(rng() * nLanes(v.e)), nLanes(v.e) - 1);
    laneAt(v.e, v.d, 0, 0, _c2);
    v.off = (v.x - _c2.x) * _c2.dz - (v.z - _c2.z) * _c2.dx;
    v.tOff = v.off;
    v.nx = nextLane(v.e, v.d);
  }
  if (v.e.cls === 6) {
    const sb = v.d > 0 ? v.s : v.e.len - v.s;
    v.y0 = bridgeY(clamp(sb, 0, BR.L));
    v.pitch0 = -Math.atan((bridgeY(sb + 2) - bridgeY(sb - 2)) / 4) * v.d;
  } else {
    v.y0 = damp(v.y0, 0, 8, dt);
    v.pitch0 = damp(v.pitch0, 0, 6, dt);
  }
  v.y = v.y0;
}
/* knocked about: slides on its own momentum, then rejoins its lane */
function dynAI(v, dt) {
  v.dt = (v.dt || 0) + dt;
  const f = Math.exp(-(1.5 + 2.2) * dt);
  const sy = Math.sin(v.yaw),
    cy = Math.cos(v.yaw);
  let a = v.vx * sy + v.vz * cy,
    l = v.vx * cy - v.vz * sy;
  a *= Math.exp(-1.0 * dt);
  l *= f;
  v.vx = sy * a + cy * l;
  v.vz = cy * a - sy * l;
  v.w *= Math.exp(-2.8 * dt);
  v.yaw += v.w * dt;
  v.x += v.vx * dt;
  v.z += v.vz * dt;
  v.v = a;
  v.spin += (a / v.S.wr) * dt;
  v.brake = 1;
  bodyMotion(v, 0, l * 2, dt);
  hitSolids(v);
  settle(v, dt);
  if (hyp(v.vx, v.vz) < 0.5 && v.dt > 1.3) {
    v.dt = 0;
    if (v.e && v.driver && v.hp > 8) {
      const q = nearestEdge(v.x, v.z, 40, e => e.cls < 6);
      if (v.e.cls === 6) {
        v.ai = 'lane';
      } else if (q && q.d < 12) {
        v.e = q.e;
        const o = edgeAt(q.e, q.s, {}),
          al = Math.sin(v.yaw) * o.dx + Math.cos(v.yaw) * o.dz;
        v.d = q.e.two ? (al >= 0 ? 1 : -1) : 1;
        v.s = v.d > 0 ? q.s : q.e.len - q.s;
        v.k = 0;
        v.nx = nextLane(v.e, v.d);
        v.off = v.tOff = laneOff(v.e, 0);
        v.ai = 'lane';
        v.v = 0;
        v.stuck = 0;
      } else v.ai = 'parked';
    } else v.ai = 'parked';
  }
}
/* momentum exchange between two vehicles, returns closing speed */
function crash(a, b) {
  const ma = a.H.mass,
    mb = b.H.mass;
  if (Math.abs(a.y0 - b.y0) > 2.4) return 0;
  if (hyp(a.x - b.x, a.z - b.z) > hyp(a.S.hw, a.S.hl) + hyp(b.S.hw, b.S.hl)) return 0;
  if (!obbObb(a.x, a.z, Math.cos(a.yaw), Math.sin(a.yaw), a.S.hw, a.S.hl, b.x, b.z, Math.cos(b.yaw), Math.sin(b.yaw), b.S.hw, b.S.hl))
    return 0;
  const nx = _hit.x,
    nz = _hit.z,
    d = _hit.d,
    k = mb / (ma + mb);
  a.x += nx * d * k;
  a.z += nz * d * k;
  b.x -= nx * d * (1 - k);
  b.z -= nz * d * (1 - k);
  const rv = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  if (rv >= 0) return 0;
  const j = (-1.28 * rv) / (1 / ma + 1 / mb);
  a.vx += (j * nx) / ma;
  a.vz += (j * nz) / ma;
  b.vx -= (j * nx) / mb;
  b.vz -= (j * nz) / mb;
  /* spin from the off-centre part */ const cx = (a.x + b.x) / 2,
    cz = (a.z + b.z) / 2,
    tq = ((cx - b.x) * -nz + (cz - b.z) * nx) * -j;
  b.w = clamp((b.w || 0) + (tq * 0.22) / (mb * b.S.hl), -4.5, 4.5);
  if (b.ai !== 'player') {
    if (b.ai !== 'chase' && b.ai !== 'rocky' && -rv > 1.0) {
      b.ai = 'dyn';
      b.dt = 0;
    }
    b.rv += clamp(-rv * 0.1, -1.2, 1.2) * (rng() < 0.5 ? 1 : -1);
  }
  a.pv += clamp(-rv * 0.06, 0, 0.7);
  return -rv;
}

/* parked vehicles come from the placed list; they wake up when you get near */
const PARKED = [];
{
  const P = MAP.props,
    R = RNG(63);
  for (let i = 0; i < P.n; i++) {
    const t = P.t[i],
      x = P.x[i],
      z = P.z[i],
      yaw = P.yaw[i];
    if (t === 2) PARKED.push({ type: 'taxi', x, z, yaw });
    else if (t === 3) PARKED.push({ type: R.p(['hatch', 'hatch', 'sedan', 'suv']), x, z, yaw });
    else if (t === 5) PARKED.push({ type: 'auto', x, z, yaw });
    else if (t === 4)
      for (let k = 0; k < 3; k++)
        PARKED.push({
          type: 'bike',
          x: x + Math.cos(yaw) * (k - 1) * 0.95,
          z: z - Math.sin(yaw) * (k - 1) * 0.95,
          yaw: yaw + R.r(-0.12, 0.12),
          up: 1,
        });
  }
}
PARKED.forEach((p, i) => {
  p.i = i;
  p.paint = srgb(PAINTS[p.type][i % PAINTS[p.type].length]);
});
const pkGrid = new Grid(40);
PARKED.forEach((p, i) => pkGrid.addBox(p.x, p.z, p.x, p.z, i));
function streamParked(px, pz) {
  const R = 150;
  for (let i = Math.floor((px - R) / 40); i <= Math.floor((px + R) / 40); i++)
    for (let j = Math.floor((pz - R) / 40); j <= Math.floor((pz + R) / 40); j++) {
      const l = pkGrid.cell(i, j);
      if (!l) continue;
      for (const k of l) {
        const p = PARKED[k];
        if (p.live || p.taken || hyp(p.x - px, p.z - pz) > R) continue;
        const v = newVeh(p.type, p.x, p.z, p.yaw, { ai: 'parked', lights: 0, sign: 0, paint: p.paint, spin: 0 });
        v.y0 = v.y = groundAt(p.x, p.z);
        v.park = p;
        p.live = true;
        if (p.type === 'bike') v.roll = v.stand = -0.16;
        VEHS.push(v);
      }
    }
}

/* ----- walkers ----- */
const PEDS = [],
  RINGLEN = new Map();
function ringInfo(b) {
  let r = RINGLEN.get(b);
  if (!r) {
    const p = MAP.blocks[b],
      n = p.length / 2,
      s = new Float32Array(n + 1);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      s[i + 1] = s[i] + hyp(p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]);
    }
    r = { p, n, s, L: s[n] };
    RINGLEN.set(b, r);
  }
  return r;
}
function ringAt(b, t, inset, o) {
  const r = ringInfo(b);
  t = ((t % r.L) + r.L) % r.L;
  let lo = 0,
    hi = r.n;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (r.s[m] <= t) lo = m;
    else hi = m;
  }
  const i = lo,
    j = (i + 1) % r.n,
    l = r.s[i + 1] - r.s[i] || 1e-6,
    k = (t - r.s[i]) / l,
    dx = (r.p[j * 2] - r.p[i * 2]) / l,
    dz = (r.p[j * 2 + 1] - r.p[i * 2 + 1]) / l;
  o.x = r.p[i * 2] + dx * l * k + dz * inset;
  o.z = r.p[i * 2 + 1] + dz * l * k - dx * inset;
  o.dx = dx;
  o.dz = dz;
  return o;
}
function ringNearest(b, x, z) {
  const r = ringInfo(b);
  let bd = 1e9,
    bt = 0;
  for (let i = 0; i < r.n; i++) {
    const j = (i + 1) % r.n,
      ax = r.p[i * 2],
      az = r.p[i * 2 + 1],
      ex = r.p[j * 2] - ax,
      ez = r.p[j * 2 + 1] - az,
      t = sat(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez + 1e-9)),
      d = hyp(ax + ex * t - x, az + ez * t - z);
    if (d < bd) {
      bd = d;
      bt = r.s[i] + hyp(ex, ez) * t;
    }
  }
  return bt;
}
const _ro = {};
function spawnPed(px, pz, minD, maxD) {
  const L = CROWD.list.filter(q => q.d > minD && q.d < maxD);
  return !!L.length && party(L[Math.floor(rng() * L.length)], RNG(rng() * 1e9)) > 0;
}
function distSolid(x, z, r) {
  for (const i of solidsNear(x, z, r)) if (circleSolid(x, z, r, i)) return true;
  return false;
}
function spawnSitter(px, pz, minD) {
  const c = SEAWALL.filter(s => {
    const d = hyp(s.x - px, s.z - pz);
    return d > minD && d < 125;
  });
  if (!c.length) return 0;
  const s = c[Math.floor(rng() * c.length)],
    R = RNG(rng() * 1e9),
    n = R.b(0.66) ? (R.b(0.8) ? 2 : 3) : 1,
    o = R.r(-0.42, 0.42) * s.l,
    sea = R.b(0.6),
    role = drawMix(R, 'promenade'),
    P = PARTY[role] || [role];
  let m = 0;
  for (let i = 0; i < n; i++) {
    const u = o + i * 0.62,
      x = s.x + Math.cos(s.yaw) * u + Math.sin(s.yaw) * (sea ? 0.38 : -0.38),
      z = s.z - Math.sin(s.yaw) * u + Math.cos(s.yaw) * (sea ? 0.38 : -0.38);
    if (crowded(x, z, 0.58)) continue;
    const p = newPerson(R, i ? R.p(P) : role, x, CURB + 0.24, z, s.yaw + (sea ? 0 : PI));
    p.st = 'sit';
    p.mode = 'sit';
    p.hp = 30;
    p.onWalk = true;
    if (p.o.hold) {
      p.o.g = p.o.g.filter(g => !g[4]);
      p.o.hold = null;
    }
    const left = (i === 0) === sea;
    if (n > 1) {
      p.sh = R.p(left ? ['chatL', 'hearL', 'hearL'] : ['chatR', 'hearR', 'hearR']);
      p.dyaw = left ? 0.16 : -0.16;
    } else if (R.b(0.4)) {
      p.o.g.push(['glass', null, null, 0, true]);
      p.sh = 'sipS';
    }
    addPed(p);
    m++;
  }
  return m;
}
const _pr = {};
function pedAI(p, dt) {
  if (PG.t !== GAME.t) gridPeople();
  if (p.hold) return; /* scripted people */
  if (p.mode === 'keep') {
    p.sp = 0;
    p.y = CURB;
    p.tm -= dt;
    const d = hyp(PL.x - p.x, PL.z - p.z);
    p.yaw = dampA(p.yaw, d < 3.2 && !PL.on ? Math.atan2(PL.x - p.x, PL.z - p.z) : p.ky, 3, dt);
    if (d < 3.2 && !PL.on) p.st = 'talk';
    else if (p.tm < 0) {
      p.tm = 5 + rng() * 9;
      p.st = ['idle', 'idle', 'talk', 'listen'][(rng() * 4) | 0];
    }
    return;
  }
  if (p.st === 'down') {
    if (p.vx || p.vz) {
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      const f = Math.exp(-4 * dt);
      p.vx *= f;
      p.vz *= f;
      pushOut(p, 0.3);
    }
    if (p.up !== undefined) {
      p.up += dt;
      if (p.up > 0.9) {
        p.up = undefined;
        p.st = 'walk';
        p.mode = 'flee';
        p.fx = p.x - PL.x;
        p.fz = p.z - PL.z;
        p.tm = 7;
      }
    } else if (p.at > (p.ko || 3.5)) {
      if (p.foe) {
        p.gone = p.at > 9;
      } else p.up = 0;
    }
    return;
  }
  if (p.mode === 'stay') {
    stayAI(p, dt);
    return;
  }
  if (p.mode === 'flee') {
    if (p.hot === KEEPER) p.hot = null;
    if (!p.fled) dropOut(p);
    const l = hyp(p.fx, p.fz) || 1;
    p.sp = damp(p.sp, 5.0, 5, dt);
    p.st = 'walk';
    const ty = Math.atan2(p.fx / l, p.fz / l) + Math.sin(p.t * 2) * 0.2;
    p.yaw = dampA(p.yaw, ty, 8, dt);
    p.x += Math.sin(p.yaw) * p.sp * dt;
    p.z += Math.cos(p.yaw) * p.sp * dt;
    if (pushOut(p, 0.32)) {
      p.fx = Math.sin(p.yaw + 1.2);
      p.fz = Math.cos(p.yaw + 1.2);
    }
    const g = groundAt(p.x, p.z, p.y);
    if (g < -1) {
      p.fx = -p.fx;
      p.fz = -p.fz;
      p.x -= Math.sin(p.yaw) * 0.6;
      p.z -= Math.cos(p.yaw) * 0.6;
    } else p.y = damp(p.y, g, 14, dt);
    p.onWalk = g > 0.1;
    p.cross = false;
    p.tm -= dt;
    if (p.tm < 0) {
      const b = blockAt(p.x, p.z);
      if (b >= 0 && b < medOff) {
        p.b = b;
        p.rt = ringNearest(b, p.x, p.z);
        p.mode = 'walk';
        p.fled = 0;
        p.tk = undefined;
      } else p.tm = 1.5;
    }
    return;
  }
  if (p.hot && (p.mode === 'stand' || p.mode === 'roam')) {
    hotAI(p, dt);
    return;
  }
  if (p.mode === 'sit' || p.mode === 'stand') {
    p.sp = 0;
    if (p.mode === 'stand') {
      p.tm -= dt;
      if (p.tm < 0) {
        p.mode = 'walk';
        p.st = 'walk';
      }
    }
    return;
  }
  if (p.cross) {
    crossAI(p, dt);
    return;
  }
  if (p.mode === 'kerb') {
    kerbAI(p, dt);
    return;
  }
  walkAI(p, dt);
}
function pushOut(p, r) {
  let h = false;
  for (const i of solidsNear(p.x, p.z, r + 0.1)) {
    if (p.y > SOLID.h[i] - 0.12) continue;
    if (circleSolid(p.x, p.z, r, i)) {
      p.x += _hit.x * _hit.d;
      p.z += _hit.z * _hit.d;
      h = true;
    }
  }
  return h;
}
const LIMITS = { veh: [26, 42, 58, 72], ped: [70, 140, 230, 360], sit: [10, 22, 40, 70] };
const KEEPER = { r: 0 };
let keepT = 0;
function populateKeepers(px, pz, first) {
  if ((keepT -= 0.22) > 0 && !first) return;
  keepT = 0.9;
  const want = [4, 8, 16, 26][Q.level],
    C = [];
  for (const a of KEEP.values())
    for (const s of a) {
      const d = hyp(s[0] - px, s[1] - pz);
      if (d < 52) C.push([d, s]);
    }
  C.sort((a, b) => a[0] - b[0]);
  let n = 0;
  for (const p of PEDS) if (p.hot === KEEPER) n++;
  for (const [d, s] of C.slice(0, want)) {
    if (n >= want) break;
    if ((!first && d < 14 && n > 0) || PEDS.some(p => p.kid === s[3] || hyp(p.x - s[0], p.z - s[1]) < 0.6)) continue;
    const R = RNG(s[3]),
      p = newPerson(R, 'keeper', s[0], CURB, s[1], s[2]);
    p.mode = 'keep';
    p.st = 'idle';
    p.dir = 1;
    p.ins = 1.3;
    p.wsp = 1.15;
    p.ky = s[2];
    p.kid = s[3];
    p.hot = KEEPER;
    p.hp = 30;
    p.tm = R.r(2, 9);
    p.onWalk = true;
    addPed(p);
    n++;
    /* and somebody haggling with him */ if (rng() < 0.55 * share('bazaar')) {
      const m = R.b(0.4) ? 2 : 1,
        G = { n: m, who: 0, t: 2 };
      for (let i = 0; i < m; i++) {
        const f = R.r(1.0, 1.25),
          u = m > 1 ? (i - 0.5) * 0.66 : 0,
          x = s[0] + Math.sin(s[2]) * f + Math.cos(s[2]) * u,
          z = s[1] + Math.cos(s[2]) * f - Math.sin(s[2]) * u,
          b = blockAt(x, z);
        if (b < 0 || b >= medOff || distSolid(x, z, 0.22) || crowded(x, z, 0.45)) continue;
        const q = stand(
          R,
          pieceAt(pave(b), ringNearest(b, x, z)),
          R.p(['saree', 'suit', 'uncle', 'man', 'aaji', 'burqa', 'kurta']),
          x,
          z,
          s[2] + PI + u * 0.5,
          R.r(14, 50),
        );
        q.grp = G;
        q.gi = i;
        if (q.o.hold && q.o.hold !== 'bagR' && q.o.hold !== 'bagL') {
          q.o.g = q.o.g.filter(g => !g[4]);
          q.o.hold = null;
        }
      }
    }
  }
}
function populate(px, pz, dt, camF, first) {
  const lv = Q.level;
  let nv = 0;
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const v = VEHS[i];
    if (v === PL.on || v.keep) continue;
    const d = hyp(v.x - px, v.z - pz);
    if (v.gone || d > (v.ai === 'parked' ? 185 : 265)) {
      if (v.park) {
        v.park.live = false;
        if (hyp(v.x - v.park.x, v.z - v.park.z) > 3) v.park.taken = 1;
      }
      VEHS.splice(i, 1);
      continue;
    }
    if (v.ai === 'lane' || v.ai === 'dyn') nv++;
  }
  const want = Math.round(LIMITS.veh[lv] * tune.traffic);
  if (first) {
    for (let i = 0; i < 900 && nv < want; i++) {
      gridVehicles();
      if (spawnTraffic(px, pz, 16, 235)) nv++;
    }
  } else for (let i = 0; i < 5 && nv < want; i++) if (spawnTraffic(px, pz, 95, 240, camF)) nv++;
  streamParked(px, pz);
  let ns = 0;
  for (let i = PEDS.length - 1; i >= 0; i--) {
    const p = PEDS[i];
    if (p.keep) continue;
    if (p.gone || hyp(p.x - px, p.z - pz) > 122) {
      p.gone = p.gone || 1;
      freePose(p);
      PEDS.splice(i, 1);
      continue;
    }
    if (p.mode === 'sit') ns++;
  }
  gridPeople();
  populateHot(px, pz, first);
  populateKeepers(px, pz, first);
  crowd(px, pz, first);
  const want_ = Math.round(LIMITS.sit[lv] * tune.crowd * share('promenade') * (1 - 0.85 * WX.rain));
  if (first) for (let i = 0; i < 90 && ns < want_; i++) ns += spawnSitter(px, pz, 5) || 0;
  else if (ns < want_ && rng() < 0.5) spawnSitter(px, pz, 60);
}
/* ----- GPS: shortest legal route on the street graph ----- */
/* any: ignore one-way signs, as police jeeps do */
const OUTA = MAP.edges.reduce((L, e) => {
  (L[e.a] = L[e.a] || []).push({ e, d: 1 });
  (L[e.b] = L[e.b] || []).push({ e, d: -1 });
  return L;
}, []);
function findRoute(x0, z0, x1, z1, any) {
  const A = bridgeAt(x0, z0).on ? { e: BR.e, s: _br.s } : nearestEdge(x0, z0, 200),
    B = bridgeAt(x1, z1).on ? { e: BR.e, s: _br.s } : nearestEdge(x1, z1, 200);
  if (!A || !B) return null;
  const N = MAP.nx.length,
    G = new Float32Array(N).fill(1e9),
    P = new Int32Array(N).fill(-1),
    PE = new Array(N),
    H = [],
    hN = i => hyp(MAP.nx[i] - x1, MAP.nz[i] - z1),
    push = (n, f) => {
      let i = H.length;
      H.push([f, n]);
      while (i) {
        const p = (i - 1) >> 1;
        if (H[p][0] <= H[i][0]) break;
        const t = H[p];
        H[p] = H[i];
        H[i] = t;
        i = p;
      }
    },
    pop = () => {
      const r = H[0],
        l = H.pop();
      if (H.length) {
        H[0] = l;
        let i = 0;
        for (;;) {
          let a = i * 2 + 1;
          if (a >= H.length) break;
          if (a + 1 < H.length && H[a + 1][0] < H[a][0]) a++;
          if (H[a][0] >= H[i][0]) break;
          const t = H[a];
          H[a] = H[i];
          H[i] = t;
          i = a;
        }
      }
      return r;
    };
  const st = (n, c) => {
    if (c < G[n]) {
      G[n] = c;
      push(n, c + hN(n));
    }
  };
  st(A.e.b, A.e.len - A.s);
  st(A.e.a, A.s + (A.e.two || any ? 0 : 60));
  const OU = any ? OUTA : OUT;
  const gA = B.s,
    gB = B.e.len - B.s;
  let best = 1e9,
    bn = -1;
  while (H.length) {
    const [f, n] = pop();
    if (f > best) break;
    if (n === B.e.a && G[n] + gA < best) {
      best = G[n] + gA;
      bn = n;
    }
    if (n === B.e.b && G[n] + gB + (B.e.two || any ? 0 : 60) < best) {
      best = G[n] + gB + (B.e.two || any ? 0 : 60);
      bn = n;
    }
    for (const q of OU[n]) {
      const m = q.d > 0 ? q.e.b : q.e.a,
        c = G[n] + q.e.len * [1, 1, 1.05, 1.35, 1.8, 1.05, 1][q.e.cls];
      if (c < G[m]) {
        G[m] = c;
        P[m] = n;
        PE[m] = q;
        push(m, c + hN(m));
      }
    }
  }
  if (bn < 0) return null;
  const seq = [];
  for (let n = bn; P[n] >= 0; n = P[n]) seq.push(PE[n]);
  seq.reverse();
  const pts = [];
  const seg = (e, s0, s1) => {
    const n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 9)),
      d = s1 >= s0 ? 1 : -1;
    for (let i = 0; i <= n; i++) {
      const t = lerp(s0, s1, i / n),
        o =
          /* the Sea Link has a wall down its middle: keep to the left-hand carriageway */ e.cls === 6
            ? laneAt(e, d, d > 0 ? t : e.len - t, 4.2, {})
            : edgeAt(e, t, {});
      pts.push(o.x, o.z);
    }
  };
  let first = P[bn] < 0 && !seq.length ? bn : null;
  if (!seq.length) {
    seg(A.e, A.s, bn === A.e.b ? A.e.len : 0);
  } else {
    const q = seq[0],
      n0 = q.d > 0 ? q.e.a : q.e.b;
    seg(A.e, A.s, n0 === A.e.b ? A.e.len : 0);
    for (const q2 of seq) seg(q2.e, q2.d > 0 ? 0 : q2.e.len, q2.d > 0 ? q2.e.len : 0);
  }
  seg(B.e, bn === B.e.a ? 0 : B.e.len, B.s);
  if (A.e === B.e && Math.abs(A.s - B.s) < best) {
    pts.length = 0;
    seg(A.e, A.s, B.s);
  }
  let len = 0;
  for (let i = 2; i < pts.length; i += 2) len += hyp(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
  return { pts, len };
}
