/* ============================================================
   13e  BODIES: everyone is solid. Goods on the step, stalls, carts, benches, animals and parked bikes keep their place,
        walkers step round each other and round you, a shove has a weight, and feet and hands find the ground and the walls
   ============================================================ */
const bodyOf = c =>
  c.body ||
  (c.body = {
    vx: 0,
    vz: 0,
    av: 0,
    avT: 0,
    tw: 0,
    twT: 0,
    cd: 0,
    slow: 0,
    ins0: undefined,
    ov: null,
    pst: null,
    fk: 0,
    rel: 0,
    w: 0,
    V: null,
    last: null,
    ft: null,
    fm: 0,
    wall: null,
  });
/* ---------- what is solid for a person: the city's own solids, plus small things no vehicle needs to know about ----------
   Ids run on in SOLID; the small ones are only listed here, so cars, the camera and thrown things behave as before */
const FINEC = 4,
  FINE = new Map(),
  FINEX = new Map(),
  SKIPS = new Set(),
  fKey = (i, j) => (i + 8192) * 16384 + j + 8192;
SOLID.b = []; /* b = underside, for a roof you can walk below */
const eachFine = (x0, z0, x1, z1, fn) => {
  for (let i = Math.floor(x0 / FINEC); i <= Math.floor(x1 / FINEC); i++)
    for (let j = Math.floor(z0 / FINEC); j <= Math.floor(z1 / FINEC); j++) fn(fKey(i, j));
};
function fineAt(x, z) {
  const i = Math.floor(x / FINEC),
    j = Math.floor(z / FINEC),
    k = fKey(i, j);
  let l = FINE.get(k);
  if (l) return l;
  const e = FINEX.get(k);
  l = e ? e.slice() : [];
  const X = (i + 0.5) * FINEC,
    Z = (j + 0.5) * FINEC,
    R = FINEC * 0.7072 + 0.7,
    cs = bGrid.cs,
    seen = new Set(l),
    h = [_hit.x, _hit.z, _hit.d];
  for (let a = Math.floor((X - R) / cs); a <= Math.floor((X + R) / cs); a++)
    for (let b = Math.floor((Z - R) / cs); b <= Math.floor((Z + R) / cs); b++) {
      const c = bGrid.cell(a, b);
      if (c)
        for (const q of c)
          if (!seen.has(q) && !SKIPS.has(q)) {
            seen.add(q);
            if (circleSolid(X, Z, R, q)) l.push(q);
          }
    }
  [_hit.x, _hit.z, _hit.d] = h;
  if (FINE.size > 26000) FINE.clear();
  FINE.set(k, l);
  return l;
}
const fineForget = (x, z, r) => {
  if (FINE.size) r > 60 ? FINE.clear() : eachFine(x - r, z - r, x + r, z + r, k => FINE.delete(k));
};
{
  const as = addSolid;
  addSolid = function (x, z, hw, hd, yaw, h) {
    const i = as(x, z, hw, hd, yaw, h);
    fineForget(x, z, hyp(hw, hd) + 5);
    return i;
  };
  const ap = addPost;
  addPost = function (x, z, r, h) {
    const i = ap(x, z, r, h);
    fineForget(x, z, r + 5);
    return i;
  };
}
function bodySolid(x, z, hw, hd, yaw, h, b = 0, r = 0) {
  const S = SOLID,
    i = S.x.length,
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  S.x.push(x);
  S.z.push(z);
  S.hw.push(hw);
  S.hd.push(hd);
  S.c.push(r ? 1 : c);
  S.s.push(r ? 0 : s);
  S.h.push(h);
  S.r.push(r);
  if (b) S.b[i] = b;
  const e = hyp(hw, hd) + 0.75;
  eachFine(x - e, z - e, x + e, z + e, k => {
    let l = FINEX.get(k);
    if (!l) FINEX.set(k, (l = []));
    l.push(i);
    FINE.delete(k);
  });
  return i;
}
const blocksAt = (i, y) => y <= SOLID.h[i] - 0.12 && y + 1.65 > (SOLID.b[i] || 0);
/* push a body out of everything solid; true when it touched something. Same answer as before for everybody who already asked */
pushOut = function (p, r) {
  let h = false;
  for (const i of fineAt(p.x, p.z))
    if (blocksAt(i, p.y) && circleSolid(p.x, p.z, r, i)) {
      p.x += _hit.x * _hit.d;
      p.z += _hit.z * _hit.d;
      h = true;
    }
  return h;
};
const bodyHit = (x, z, r, y = CURB) => {
  for (const i of fineAt(x, z)) if (blocksAt(i, y) && circleSolid(x, z, r, i)) return true;
  return false;
};
/* ---------- goods on the step: noted while the shop fronts are being built, so they always agree with the picture ---------- */
const GOODSAT = new Set();
function noteGoods(g, x0, z0, x1, z1, top) {
  if (g.m || x1 - x0 < 0.1 || x1 - x0 > 2.6 || z1 - z0 > 2) return;
  const lx = (x0 + x1) / 2,
    lz = (z0 + z1) / 2,
    x = g.ox + lx * g.cs + lz * g.sn,
    z = g.oz - lx * g.sn + lz * g.cs,
    k = Math.round(x * 8) + ',' + Math.round(z * 8);
  if (GOODSAT.has(k)) return;
  GOODSAT.add(k);
  bodySolid(x, z, (x1 - x0) / 2, (z1 - z0) / 2, Math.atan2(g.sn, g.cs), g.oy + top);
}
const protoBox = P => {
  if (P.bb) return P.bb;
  const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (let i = 0; i < P.n * 3; i += 3)
    for (let a = 0; a < 3; a++) {
      const v = P.p[i + a];
      if (v < b[a]) b[a] = v;
      if (v > b[a + 3]) b[a + 3] = v;
    }
  return (P.bb = b);
};
{
  const sf = shopFront;
  shopFront = function (g, S, b, R, z, awn) {
    const L = [g.F, g].filter(Boolean);
    for (const f of L) {
      const bx = f.box,
        la = f.lathe,
        st = f.stamp;
      f.box = function (x0, y0, z0, x1, y1, z1, s) {
        if (y0 < 0.08 && y1 > 0.14 && y1 < 1.35) noteGoods(this, x0, z0, x1, z1, y1);
        return bx.call(this, x0, y0, z0, x1, y1, z1, s);
      };
      f.lathe = function (cx, cz, P, ...r) {
        if (P[0][1] < 0.08) {
          let R0 = 0,
            t = 0;
          for (const p of P) {
            R0 = Math.max(R0, p[0]);
            t = Math.max(t, p[1]);
          }
          if (t > 0.14 && t < 1.35 && R0 < 1) noteGoods(this, cx - R0 * 0.9, cz - R0 * 0.9, cx + R0 * 0.9, cz + R0 * 0.9, t);
        }
        return la.call(this, cx, cz, P, ...r);
      };
      if (st)
        f.stamp = function (P, x, y, z, yaw = 0, k = 1, ...r) {
          const B = protoBox(P);
          if (y + B[1] * k < 0.08 && y + B[4] * k > 0.14 && y + B[4] * k < 1.35) {
            this.push();
            this.sub(x, 0, z, yaw);
            noteGoods(this, B[0] * k, B[2] * k, B[3] * k, B[5] * k, y + B[4] * k);
            this.pop();
          }
          return st.call(this, P, x, y, z, yaw, k, ...r);
        };
    }
    try {
      return sf(g, S, b, R, z, awn);
    } finally {
      for (const f of L) {
        delete f.box;
        delete f.lathe;
        delete f.stamp;
      }
    }
  };
}
/* stalls, benches, stops and post boxes were one fat round post each. For a body they get their real outline, roof and all */
/* 13c poses most people on the graphics card: whoever is in one of the poses made here, or is being pushed about, has to be posed on the processor */
HOOK.load.push(async () => {
  if (typeof ONCPU === 'undefined') return;
  for (const k in POSES) ONCPU.add(k);
  const dp = drawPerson;
  drawPerson = function (c, l) {
    const b = c.body,
      s = c.st;
    if (
      !b ||
      ONCPU.has(s) ||
      !(b.ov || b.rel > 0 || Math.abs(b.tw) > 0.03) ||
      Math.abs(c.x - camera.position.x) + Math.abs(c.z - camera.position.z) > 26
    )
      return dp(c, l);
    ONCPU.add(s);
    try {
      return dp(c, l);
    } finally {
      ONCPU.delete(s);
    }
  };
});
HOOK.load.push(async () => {
  const post = (x, z, r) => {
      for (const q of bGrid.at(x, z) || []) if (Math.abs(SOLID.r[q] - r) < 0.01 && hyp(SOLID.x[q] - x, SOLID.z[q] - z) < 0.02) SKIPS.add(q);
    },
    at =
      (x, z, yaw, Y = CURB - 0.02) =>
      (lx, lz, hw, hd, h, b, r) =>
        bodySolid(
          x + lx * Math.cos(yaw) + lz * Math.sin(yaw),
          z - lx * Math.sin(yaw) + lz * Math.cos(yaw),
          hw,
          hd,
          yaw,
          Y + h,
          b ? Y + b : 0,
          r || 0,
        );
  for (const t of TAPRIS) {
    post(t.x, t.z, 1.25);
    const s = at(t.x, t.z, t.yaw);
    s(0, -0.05, 1.16, 0.53, 0.91);
    s(0, -0.44, 1.08, 0.13, 2.3);
    s(0, 0.12, 1.45, 0.92, 2.42, 2.12);
    s(-0.4, 1.18, 0.6, 0.18, 0.43);
    s(0.75, 1.2, 0.17, 0.17, 0.42, 0, 0.17);
  }
  const P = MAP.props;
  for (let i = 0; i < P.n; i++) {
    const x = P.x[i],
      z = P.z[i],
      k = P.t[i];
    if (k !== 6 && k !== 7 && k !== 9) continue;
    const s = at(x, z, P.yaw[i]);
    if (k === 9) {
      post(x, z, 0.7);
      s(0, 0, 0.9, 0.25, 0.5);
    } else if (k === 7) {
      post(x, z, 0.28);
      s(0, 0, 0.25, 0.25, 1.48, 0, 0.25);
    } else {
      post(x, z, 1.6);
      s(0, -0.43, 1.72, 0.2, 0.52);
      s(0, -0.56, 1.5, 0.04, 2.2, 0.78);
      for (const q of [-2, 2]) s(q, -0.5, 0.07, 0.07, 2.7, 0, 0.07);
      s(0, 0, 2.4, 0.9, 2.72, 2.56);
    }
  }
  /* barricades, carts and bins can be knocked over; until then they stand in the way */ const B = {
    barr: [1.02, 0.1, 1.24],
    cart: [0.96, 0.62, 0.98],
    bin: [0.62, 0.31, 1.03],
  };
  for (const o of PROPS) {
    const q = B[o.kind];
    if (q) o.sid = bodySolid(o.x, o.z, q[0], q[1], o.yaw, o.y + q[2]);
  }
});
{
  const kn = knock;
  knock = function (o, vx, vz) {
    if (o.sid !== undefined) SOLID.h[o.sid] = -9;
    kn(o, vx, vz);
  };
}
/* ---------- tops of vehicles: a height map per type, read once from the far mesh, so you stand on the bonnet and not in the air above it ---------- */
const HTOP = {},
  HC = 0.12;
function vehMap(type) {
  let M = HTOP[type];
  if (M) return M;
  const S = VEH[type],
    nx = Math.ceil((S.hw * 2) / HC),
    nz = Math.ceil((S.hl * 2) / HC),
    h = new Float32Array(nx * nz),
    T = VR.types[type];
  M = HTOP[type] = { nx, nz, h, hw: S.hw, hl: S.hl };
  for (const L of [T.far.body, T.far.glass]) {
    if (!L) continue;
    const g = L.m.geometry,
      p = g.attributes.position.array,
      ix = g.index.array,
      X = i => (p[i * 3] + S.hw) / HC - 0.5,
      Z = i => (p[i * 3 + 2] + S.hl) / HC - 0.5,
      Y = i => p[i * 3 + 1];
    for (let t = 0; t < ix.length; t += 3) {
      const a = ix[t],
        b = ix[t + 1],
        c = ix[t + 2],
        ax = X(a),
        az = Z(a),
        bx = X(b),
        bz = Z(b),
        cx = X(c),
        cz = Z(c),
        ya = Y(a),
        yb = Y(b),
        yc = Y(c),
        D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      for (const [u, w, y] of [
        [ax, az, ya],
        [bx, bz, yb],
        [cx, cz, yc],
      ]) {
        const i = Math.round(u),
          j = Math.round(w);
        if (i >= 0 && j >= 0 && i < nx && j < nz && y > h[j * nx + i]) h[j * nx + i] = y;
      }
      if (Math.abs(D) < 1e-6) continue;
      const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
        i1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx, cx))),
        j0 = Math.max(0, Math.ceil(Math.min(az, bz, cz))),
        j1 = Math.min(nz - 1, Math.floor(Math.max(az, bz, cz)));
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const u = ((bz - cz) * (i - cx) + (cx - bx) * (j - cz)) / D,
            w = ((cz - az) * (i - cx) + (ax - cx) * (j - cz)) / D;
          if (u < 0 || w < 0 || u + w > 1) continue;
          const y = u * ya + w * yb + (1 - u - w) * yc;
          if (y > h[j * nx + i]) h[j * nx + i] = y;
        }
    }
  }
  return M;
}
/* height of the skin above the road at a point of the vehicle; a little inside the edge, where a foot can stand */
function vehTop(v, lx, lz) {
  const M = vehMap(v.type),
    i = clamp(Math.floor((clamp(lx, -M.hw + 0.1, M.hw - 0.1) + M.hw) / HC), 0, M.nx - 1),
    j = clamp(Math.floor((clamp(lz, -M.hl + 0.1, M.hl - 0.1) + M.hl) / HC), 0, M.nz - 1);
  return M.h[j * M.nx + i];
}
/* the highest thing under a point that feet at height y can stand on (a step of up/ is allowed) */
const FLOOR = { v: null };
function floorAt(x, z, y, up = 0.38) {
  let g = groundAt(x, z, y);
  FLOOR.v = null;
  for (const i of fineAt(x, z)) {
    const h = SOLID.h[i];
    if (h < 60 && h > g && h <= y + up && circleSolid(x, z, 0.1, i)) g = h;
  }
  vehiclesNear(x, z, 6, v => {
    if (Math.abs(v.x - x) + Math.abs(v.z - z) > 8 || v.y0 > y + 1) return;
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      dx = x - v.x,
      dz = z - v.z,
      lx = dx * c - dz * s,
      lz = dx * s + dz * c;
    if (Math.abs(lx) > v.S.hw + 0.06 || Math.abs(lz) > v.S.hl + 0.06) return;
    const h = v.y0 + vehTop(v, lx, lz);
    if (h > g && h <= y + up) {
      g = h;
      FLOOR.v = v;
    }
  });
  return g;
}
/* ---------- the crowd: one small hash grid a step, plain numbers only, so 250 people cost a quarter of a millisecond ---------- */
const BPN = 640,
  BC = 0.7,
  BR_ = 0.27,
  HEROR = 0.29,
  BP = {
    p: new Array(BPN),
    x: new Float64Array(BPN),
    z: new Float64Array(BPN),
    y: new Float32Array(BPN),
    w: new Float32Array(BPN),
    s: new Float32Array(BPN),
    ci: new Int32Array(BPN),
    cj: new Int32Array(BPN),
    next: new Int16Array(BPN),
    mv: new Uint8Array(BPN),
    head: new Int16Array(4096),
    n: 0,
    t: 0,
    down: [],
    say: 0,
    bumps: 0,
    ms: 0,
  };
const bHash = (i, j) => ((Math.imul(i, 92837111) ^ Math.imul(j, 689287499)) >>> 7) & 4095,
  SETTLED = p => p.st === 'sit' || (p.hold && !p.foe) || !!p.fixed;
/* how easily somebody is moved: not at all when seated or in a scripted scene, a little behind a counter, freely when walking */
const giveOf = p =>
  SETTLED(p) || p.inV
    ? 0
    : p.mode === 'keep' || p.fix || p.cart
      ? 0.3
      : (p.mode === 'stand' || p.mode === 'stay' || p.mode === 'kerb') && !p.brain
        ? 0.5
        : 1;
const isF = p => p.o && p.o.k === 'f',
  _rw = {};
/* walkers follow the ring of their block: a side step has to move the line they walk on, or it is taken back at once */
function shift(p, dx, dz) {
  p.x += dx;
  p.z += dz;
  if (p.tk !== undefined || p.ins === undefined || p.mode !== 'walk' || p.brain || p.cross || p.b === undefined || p.rt === undefined)
    return;
  const b = bodyOf(p);
  if (b.ins0 === undefined) b.ins0 = p.ins;
  const d = p.dir || 1,
    fx = Math.sin(p.yaw) * d,
    fz = Math.cos(p.yaw) * d;
  p.ins = clamp(p.ins + dx * fz - dz * fx, 0.3, 4.2);
  p.rt += dx * fx + dz * fz;
}
/* a house that leaves no pavement at all: turn round, like anybody would */
function turnBack(p) {
  const b = bodyOf(p);
  if (GAME.t < (b.tb || 0) || b.ins0 === undefined) return;
  b.tb = GAME.t + 1.2;
  p.dir = -(p.dir || 1);
  p.rt += p.dir * 0.35;
  b.av = b.avT = 0;
}
function rejoinRing(p) {
  const b = blockAt(p.x, p.z);
  if (b >= 0 && b < medOff) {
    p.b = b;
    p.rt = ringNearest(b, p.x, p.z);
    ringAt(b, p.rt, 0, _rw);
    p.ins = clamp((p.x - _rw.x) * _rw.dz - (p.z - _rw.z) * _rw.dx, 0.4, 4);
    p.dir = p.dir || 1;
    p.wsp = p.wsp || 1.2;
    p.cross = false;
    p.onWalk = true;
  } else if (p.mode === 'walk' && !p.cross) {
    p.mode = 'flee';
    p.fx = Math.sin(p.yaw);
    p.fz = Math.cos(p.yaw);
    p.tm = 0.8;
  }
}
/* everybody within r of a point, by number */
function nearBodies(x, z, r, fn) {
  const H = BP.head,
    N = BP.next,
    X = BP.x,
    Z = BP.z,
    r2 = r * r,
    a1 = Math.floor((x + r) / BC),
    b0 = Math.floor((z - r) / BC),
    b1 = Math.floor((z + r) / BC);
  for (let a = Math.floor((x - r) / BC); a <= a1; a++)
    for (let b = b0; b <= b1; b++)
      for (let j = H[bHash(a, b)]; j >= 0; j = N[j]) {
        if (BP.ci[j] !== a || BP.cj[j] !== b) continue;
        const dx = X[j] - x,
          dz = Z[j] - z,
          d2 = dx * dx + dz * dz;
        if (d2 < r2) fn(j, dx, dz, Math.sqrt(d2));
      }
}
/* a round thing that does not move: whoever stands in it is put beside it */
function stillAt(x, z, r) {
  const H = BP.head,
    N = BP.next,
    X = BP.x,
    Z = BP.z,
    W = BP.w,
    a1 = Math.floor((x + r) / BC),
    b1 = Math.floor((z + r) / BC);
  for (let a = Math.floor((x - r) / BC); a <= a1; a++)
    for (let b = Math.floor((z - r) / BC); b <= b1; b++)
      for (let j = H[bHash(a, b)]; j >= 0; j = N[j]) {
        if (W[j] === 0) continue;
        const dx = X[j] - x,
          dz = Z[j] - z,
          d2 = dx * dx + dz * dz;
        if (d2 >= r * r) continue;
        const d = Math.sqrt(d2) || 1e-3,
          k = (r - d) / d;
        X[j] += dx * k;
        Z[j] += dz * k;
        BP.mv[j] |= 1;
      }
}
function wallPush(i) {
  let h = false;
  if (BP.p[i].shopper && typeof WALK !== 'undefined') return false;
  const L = fineAt(BP.x[i], BP.z[i]),
    y = BP.y[i];
  for (let q = 0; q < L.length; q++) {
    const o = L[q];
    if (blocksAt(o, y) && circleSolid(BP.x[i], BP.z[i], 0.25, o)) {
      BP.x[i] += _hit.x * _hit.d;
      BP.z[i] += _hit.z * _hit.d;
      h = true;
    }
  }
  if (h) BP.mv[i] = 3;
  return h;
}
function bodyStep(dt) {
  if (!HUM.ready || (GAME.fade && GAME.fade.t > 1.4 && GAME.fade.t < 1.7)) return;
  const T = BP.prof ? BP.prof() : 0,
    px = PL.x,
    pz = PL.z,
    P = BP.p,
    X = BP.x,
    Z = BP.z,
    Y = BP.y,
    W = BP.w,
    S = BP.s,
    CI = BP.ci,
    CJ = BP.cj,
    N = BP.next,
    M = BP.mv,
    H = BP.head;
  H.fill(-1);
  let n = 0;
  BP.t++;
  BP.down.length = 0;
  for (let i = 0, L = PEDS.length; i < L && n < BPN; i++) {
    const p = PEDS[i],
      x = p.x,
      z = p.z,
      dx = x - px,
      dz = z - pz;
    if (!(dx * dx + dz * dz < 3300)) {
      if (!(Math.abs(x) < 1e6)) soundOne(p);
      continue;
    }
    if (p.gone && !p.keep) continue;
    if (p.st === 'down' || p.st === 'floor') {
      BP.down.push(p);
      continue;
    }
    const a = Math.floor(x / BC),
      b = Math.floor(z / BC),
      k = bHash(a, b);
    P[n] = p;
    X[n] = x;
    Z[n] = z;
    Y[n] = p.y;
    W[n] = giveOf(p);
    S[n] = p.sp || 0;
    CI[n] = a;
    CJ[n] = b;
    M[n] = 0;
    N[n] = H[k];
    H[k] = n++;
  }
  BP.n = n;
  const R2 = 4 * BR_ * BR_;
  /* first the shoves still under way, then: nobody inside anybody else, nobody in a wall, and once more where a wall pushed somebody back into the crowd */
  for (let i = 0; i < n; i++) {
    const b = P[i].body;
    if (!b) continue;
    if (b.vx || b.vz) {
      X[i] += b.vx * dt;
      Z[i] += b.vz * dt;
      const f = Math.exp(-7 * dt);
      b.vx *= f;
      b.vz *= f;
      if (Math.abs(b.vx) + Math.abs(b.vz) < 0.03) b.vx = b.vz = 0;
      M[i] = 1;
    }
    if (b.ov && (b.ov.t += dt) > b.ov.d) b.ov = null;
  }
  const slot = BP.t & 3;
  for (let it = 0; it < 4; it++) {
    let any = 0;
    for (let i = 0; i < n; i++) {
      const a = CI[i],
        b = CJ[i],
        wi = W[i];
      for (let q = 0; q < 5; q++) {
        let j;
        if (q === 0) j = N[i];
        else {
          const u = q === 2 ? a - 1 : q === 3 ? a : a + 1,
            v = q === 1 ? b : b + 1;
          j = H[bHash(u, v)];
          if (j < 0) continue;
        }
        for (; j >= 0; j = N[j]) {
          const dx = X[j] - X[i],
            dz = Z[j] - Z[i],
            d2 = dx * dx + dz * dz;
          if (d2 >= R2 || i === j) continue;
          const wj = W[j],
            s = wi + wj;
          if (s === 0 || Math.abs(Y[j] - Y[i]) > 1.2) continue;
          const d = Math.sqrt(d2),
            o = (2 * BR_ + 0.004 - d) / s;
          let nx, nz;
          if (d > 1e-3) {
            nx = dx / d;
            nz = dz / d;
          } else {
            nx = i & 1 ? 0.8 : -0.8;
            nz = 0.6;
          }
          X[i] -= nx * o * wi;
          Z[i] -= nz * o * wi;
          X[j] += nx * o * wj;
          Z[j] += nz * o * wj;
          M[i] |= 1;
          M[j] |= 1;
          any = 1;
        }
      }
    }
    let wall = 0;
    for (let i = 0; i < n; i++) if (W[i] && (M[i] & 1 || (it === 0 && S[i] > 0.3 && (i & 1) === (slot & 1))) && wallPush(i)) wall = 1;
    if (!any && !wall) break;
  }
  /* animals stay where they lie; vehicles, parked bikes among them */ if (ANM.ready) {
    animalBodies(ANM.list, px, pz);
    animalBodies(ANM.fixed, px, pz);
  }
  for (let q = 0; q < VEHS.length; q++) {
    const v = VEHS[q],
      vx = v.x - px,
      vz = v.z - pz;
    if (vx * vx + vz * vz > 2900) continue;
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      hw = v.S.hw + BR_ - 0.05,
      hl = v.S.hl + BR_ - 0.05,
      ex = Math.abs(hw * c) + Math.abs(hl * s),
      ez = Math.abs(hw * s) + Math.abs(hl * c),
      a1 = Math.floor((v.x + ex) / BC),
      b0 = Math.floor((v.z - ez) / BC),
      b1 = Math.floor((v.z + ez) / BC);
    for (let a = Math.floor((v.x - ex) / BC); a <= a1; a++)
      for (let b = b0; b <= b1; b++)
        for (let j = H[bHash(a, b)]; j >= 0; j = N[j]) {
          if (W[j] === 0) continue;
          const dx = X[j] - v.x,
            dz = Z[j] - v.z,
            lx = dx * c - dz * s,
            lz = dx * s + dz * c,
            ox = hw - Math.abs(lx),
            oz = hl - Math.abs(lz);
          if (ox <= 0 || oz <= 0 || Math.abs(Y[j] - v.y0) > 1) continue;
          const ux = ox < oz ? (lx < 0 ? -ox : ox) : 0,
            uz = ox < oz ? 0 : lz < 0 ? -oz : oz;
          X[j] += ux * c + uz * s;
          Z[j] += -ux * s + uz * c;
          M[j] |= 1;
        }
  }
  /* write back */ for (let i = 0; i < n; i++) {
    const p = P[i],
      b = p.body,
      walk = S[i] > 0.3;
    if (M[i]) {
      shift(p, X[i] - p.x, Z[i] - p.z);
      if (M[i] & 2 && walk && p.ins < 0.32 && p.mode === 'walk' && !p.brain && !p.cross) turnBack(p);
    }
    if (walk && p.mode === 'walk' && !p.brain && !p.cross) steer(p, i, (i & 3) === slot, dt);
    else if (b && (b.tw || b.twT)) {
      b.twT = damp(b.twT, 0, 5, dt);
      b.tw = damp(b.tw, b.twT, 8, dt);
      if (Math.abs(b.tw) + Math.abs(b.twT) < 0.004) b.tw = b.twT = 0;
    }
    if (p.mode === 'keep' && W[i]) {
      const q = bodyOf(p),
        hx = q.hx ?? (q.hx = p.x),
        hz = q.hz ?? (q.hz = p.z),
        l = hyp(hx - p.x, hz - p.z);
      if (l > 0.06 && GAME.t > q.cd + 2) {
        const k = Math.min(l, 0.7 * dt) / l;
        p.x += (hx - p.x) * k;
        p.z += (hz - p.z) * k;
      }
    }
  }
  heroBodies(dt);
  soundYou();
  if (BP.prof) {
    BP.ms += BP.prof() - T;
    BP.steps = (BP.steps || 0) + 1;
  }
}
function animalBodies(L, px, pz) {
  for (let i = 0; i < L.length; i++) {
    const a = L[i],
      ax = a.x - px,
      az = a.z - pz;
    if (ax * ax + az * az > 2500 || a.k === 'cow') continue;
    const g = a.k === 'goat',
      l = g ? 0.3 : 0.24,
      s = Math.sin(a.yaw) * l,
      c = Math.cos(a.yaw) * l,
      r = BR_ + (g ? 0.2 : 0.15);
    stillAt(a.x - s, a.z - c, r);
    stillAt(a.x + s, a.z + c, r);
    if (ax * ax + az * az < 2 && !PL.on && !PL.ride && Math.abs(PL.y - a.y) < 0.35)
      for (const o of [-1, 1]) {
        const dx = -ax - s * o,
          dz = -az - c * o,
          d = hyp(dx, dz),
          R = r + 0.02;
        if (d < R) {
          const k = (R - d) / (d || 1e-3);
          PL.x += dx * k;
          PL.z += dz * k;
        }
      }
  }
}
/* a position that is no number any more must never reach you, the camera or the crowd */
const SOUND = { x: 0, y: 0, z: 0 };
function soundYou() {
  if (Number.isFinite(PL.x + PL.y + PL.z + PL.yaw)) {
    SOUND.x = PL.x;
    SOUND.y = PL.y;
    SOUND.z = PL.z;
    return;
  }
  PL.x = SOUND.x;
  PL.y = SOUND.y;
  PL.z = SOUND.z;
  PL.vx = PL.vz = PL.vy = 0;
  if (!Number.isFinite(PL.yaw)) PL.yaw = 0;
  PL.yv = null;
  syncPerson();
}
function soundOne(p) {
  if (p.foe || p.friend || p.hold || p.keep) {
    p.x = PL.x + 6;
    p.z = PL.z;
    p.y = PL.y;
    p.vx = p.vz = 0;
    if (!Number.isFinite(p.yaw)) p.yaw = 0;
  } else p.gone = true;
}
/* a walker looks two metres ahead: round the person, the cow or the crate in his way, shoulder first when it is tight. Looks every fourth step, moves every step */
function steer(p, me, look, dt) {
  const b = p.body || bodyOf(p),
    hx = Math.sin(p.yaw),
    hz = Math.cos(p.yaw),
    lx = hz,
    lz = -hx;
  if (b.ins0 === undefined && p.ins !== undefined) b.ins0 = p.ins;
  if (look) {
    let av = 0,
      tw = 0,
      slow = 0;
    const sp = p.sp,
      H = BP.head,
      N = BP.next,
      X = BP.x,
      Z = BP.z,
      x0 = p.x,
      z0 = p.z,
      cx = x0 + hx * 1.15,
      cz = z0 + hz * 1.15,
      a1 = Math.floor((cx + 1.6) / BC),
      b0 = Math.floor((cz - 1.6) / BC),
      b1 = Math.floor((cz + 1.6) / BC),
      hero = !PL.on && !PL.ride && !PL.dead && Math.abs(PL.y - p.y) < 1.2 && Math.abs(PL.x - x0) + Math.abs(PL.z - z0) < 4;
    for (let a = Math.floor((cx - 1.6) / BC); a <= a1; a++)
      for (let c = b0; c <= b1; c++)
        for (let j = H[bHash(a, c)]; j >= 0; j = N[j]) {
          if (j === me) continue;
          const dx = X[j] - x0,
            dz = Z[j] - z0,
            f = dx * hx + dz * hz;
          if (f < -0.5 || f > 2.8) continue;
          const l = dx * lx + dz * lz,
            al = l < 0 ? -l : l;
          if (al > 0.9 || BP.ci[j] !== a || BP.cj[j] !== c || Math.abs(BP.y[j] - p.y) > 1.2) continue;
          const s = BP.s[j];
          if (al < 0.72 && f < 0.8 && s > 0.1) {
            const k = (l > 0 ? 0.55 : -0.55) * (1 - al / 0.72);
            if (Math.abs(k) > Math.abs(tw)) tw = k;
          }
          if (f < 0.05) continue;
          let cl = sp;
          if (s > 0.1) {
            const q = BP.p[j];
            cl -= (Math.sin(q.yaw) * hx + Math.cos(q.yaw) * hz) * s;
          }
          if (cl < 0.12) continue;
          const tt = f / cl;
          if (tt > 2.3) continue;
          av += (l > 0.05 ? -1 : 1) * (1 - al / 0.9) * (1 - tt / 2.5) * 2.6;
          if (f < 0.72 && al < 0.36) slow = 0.75;
        }
    if (hero || BP.down.length)
      for (let k = hero ? -1 : 0; k < BP.down.length; k++) {
        const q = k < 0 ? PL : BP.down[k],
          dx = q.x - x0,
          dz = q.z - z0;
        if (dx * dx + dz * dz > 8) continue;
        const f = dx * hx + dz * hz,
          l = dx * lx + dz * lz,
          al = Math.abs(l);
        if (al > 0.9 || f < -0.4 || f > 2.8) continue;
        if (k < 0 && al < 0.75 && f < 0.8) tw = (l > 0 ? 0.55 : -0.55) * (1 - al / 0.75);
        const cl = sp - (k < 0 ? PL.vx * hx + PL.vz * hz : 0);
        if (f < 0.05 || cl < 0.12 || f / cl > 2.3) continue;
        av += (l > 0.05 ? -1 : 1) * (1 - al / 0.9) * (1 - f / cl / 2.5) * 2.8;
        if (f < 0.8 && al < 0.4) slow = 0.8;
      }
    if (p.tk !== undefined) {
      /* the crowd of 14c finds its own way round: from here it only gets the shoulder */ b.avT = b.av = 0;
      b.twT = tw;
      b.slow = 0;
      b.tw = damp(b.tw, tw, 8, dt);
      return;
    }
    /* something that will not move */ if (bodyHit(x0 + hx * 0.85, z0 + hz * 0.85, 0.26, p.y)) {
      const s = b.av >= 0 ? 1 : -1,
        free = q =>
          !bodyHit(x0 + lx * q * 0.62 + hx * 0.7, z0 + lz * q * 0.62 + hz * 0.7, 0.25, p.y) &&
          !bodyHit(x0 + lx * q * 0.5, z0 + lz * q * 0.5, 0.22, p.y);
      av = free(s) ? s * 1.7 : free(-s) ? -s * 1.7 : 0;
      if (!av) {
        slow = 1;
        b.jam = (b.jam || 0) + dt * 4;
        if (b.jam > 0.5) {
          b.jam = 0;
          turnBack(p);
        }
      }
    } else b.jam = 0;
    if (av && bodyHit(x0 + lx * Math.sign(av) * 0.42, z0 + lz * Math.sign(av) * 0.42, 0.22, p.y)) av *= -0.6;
    b.avT = clamp(av, -1.7, 1.7);
    b.twT = tw;
    b.slow = slow;
  }
  if (!b.avT && !b.av && !b.twT && !b.tw && !b.slow) {
    if (b.ins0 !== undefined && p.ins !== b.ins0) {
      const d = b.ins0 - p.ins,
        m = 0.32 * dt;
      p.ins += d > m ? m : d < -m ? -m : d;
    }
    return;
  }
  b.av = damp(b.av, b.avT, 7, dt);
  b.tw = damp(b.tw, b.twT, 8, dt);
  if (Math.abs(b.av) + Math.abs(b.avT) < 0.01) b.av = b.avT = 0;
  if (Math.abs(b.tw) + Math.abs(b.twT) < 0.004) b.tw = b.twT = 0;
  const k = b.slow > 0.05 ? -p.sp * b.slow * dt : 0,
    d = b.av * dt;
  if (k || d) shift(p, lx * d + hx * k, lz * d + hz * k);
}
/* everybody can walk: people made on the spot sometimes come without a pace, a side or a direction */
{
  const pa = pedAI;
  pedAI = function (p, dt) {
    if (p.mode === 'walk' && typeof CROWD === 'undefined' && !(p.wsp > 0 && p.ins > 0 && p.dir)) {
      p.wsp = p.wsp || 1.25;
      p.ins = p.ins || 1.3;
      p.dir = p.dir || (rng() < 0.5 ? 1 : -1);
    }
    pa(p, dt);
  };
}
/* ---------- you and the others ---------- */
const BUMPM = [
    'Arre, dekh ke chalo!',
    'Dhakka mat do, bhau!',
    'Kya jaldi hai?',
    'Aankhein hain ki batan?',
    'Baju ho, boss!',
    'Oye! Footpath tumhare baap ka hai kya?',
  ],
  BUMPF = ['Zara sambhal ke!', 'Door raho!', 'Arre, dikhta nahi kya?', 'Kya kar rahe ho, bhaiya?'];
function grumble(p, odds = 0.4) {
  p.body.mad = GAME.t;
  faceOn(p, 'angry', 2.4, 0.8);
  if (rng() > odds) return;
  SND.shout(p);
  if (UI.talking || GAME.co || GAME.war || GAME.t < BP.say) return;
  BP.say = GAME.t + 8;
  const L = isF(p) ? BUMPF : BUMPM;
  UI.say('Passer-by', L[Math.floor(rng() * L.length)], 2);
}
/* the people file has faces from its second stage on; without it nothing happens */
const faceOn = (p, name, secs, k = 1) => {
  if (typeof setFace === 'function' && p) setFace(p, name, secs, k);
};
/* k: nudge | stagger | brace. a = which side it came from, in the person's own frame (+ left) */
const putOv = (p, k, d, a, s = 1) => {
  bodyOf(p).ov = { k, t: 0, d, a, s };
};
/* a man who has been hit by a runner: two or three steps to catch himself, a look, sometimes a word */
function staggerBrain(p, dt) {
  const b = bodyOf(p);
  b.stT -= dt;
  p.x += (p.vx || 0) * dt;
  p.z += (p.vz || 0) * dt;
  const f = Math.exp(-4.2 * dt);
  p.vx *= f;
  p.vz *= f;
  pushOut(p, 0.27);
  const g = groundAt(p.x, p.z, p.y);
  if (g > -1) p.y = damp(p.y, g, 14, dt);
  p.sp = -hyp(p.vx, p.vz) * 0.8;
  if (b.stT > b.stD - 0.45) {
    p.st = 'reel';
    return;
  }
  p.sp = 0;
  p.st = b.stS || 'idle';
  p.yaw = dampA(p.yaw, Math.atan2(PL.x - p.x, PL.z - p.z), 6, dt);
  if (b.stT < 0) {
    p.brain = null;
    p.st = 'idle';
    if (p.mode === 'walk') rejoinRing(p);
  }
}
function reel(p, vx, vz, d, after) {
  faceOn(p, 'surprised', 0.9);
  if (p.brain && p.brain !== staggerBrain) {
    p.stun = Math.max(p.stun || 0, d * 0.6);
    p.vx = vx;
    p.vz = vz;
    p.st = 'reel';
    p.at = 0;
    return;
  }
  const b = bodyOf(p);
  b.stT = b.stD = d + 0.45;
  b.stS = after;
  p.brain = staggerBrain;
  p.vx = vx;
  p.vz = vz;
  p.st = 'reel';
  p.at = 0;
  p.cross = false;
  const a = wrapA(Math.atan2(-vx, -vz) - p.yaw);
  b.rd = a;
}
function topple(p, vx, vz, ko) {
  faceOn(p, 'pain', Math.min(6, (ko || 2) + 1.5));
  p.st = 'down';
  p.at = 0;
  p.up = undefined;
  p.ko = ko;
  p.sp = 0;
  p.vx = vx;
  p.vz = vz;
  p.cross = false;
  if (p.brain === staggerBrain) p.brain = null;
  if (p.o && p.o.umb) p.o.umb = null;
}
function bumpInto(p, v, nx, nz) {
  const b = bodyOf(p);
  if (GAME.t < b.cd || v < 1.1 || (SETTLED(p) && v < 4)) return;
  b.cd = GAME.t + 0.8;
  BP.bumps++;
  const F = p.foe || p.cop || p.friend,
    me = PL.person,
    side = Math.sign(Math.cos(PL.yaw) * nx - Math.sin(PL.yaw) * nz) || 1,
    on = Math.abs(wrapA(Math.atan2(nx, nz) - Math.atan2(PL.vx, PL.vz))) < 0.5,
    a = wrapA(Math.atan2(-nx, -nz) - p.yaw);
  if (v < 4.1) {
    /* a nudge: he gives way half a step and turns */ const k = Math.min(1, v / 3.3);
    if (!F) {
      b.vx += nx * v * 0.55;
      b.vz += nz * v * 0.55;
      putOv(p, 'nudge', 0.55, Math.sign(a) || 1, k);
      if (p.mode !== 'walk' && p.mode !== 'keep' && !p.brain && !p.hold) p.yaw = p.yaw + clamp(a, -0.6, 0.6);
      grumble(p, 0.35);
    }
    putOv(me, 'nudge', 0.4, side, k * 0.7);
    PL.vx *= 0.78;
    PL.vz *= 0.78;
    SND.step(0.5);
    return;
  }
  if (v < 5.25 || (F && v < 5.6)) {
    /* both lose their footing for a moment */ if (!SETTLED(p)) reel(p, nx * v * 0.55, nz * v * 0.55, 0.55, 'talk');
    grumble(p, 0.7);
    PL.stum = 0.42;
    putOv(me, 'stagger', 0.5, side, 0.7);
    PL.vx *= 0.5;
    PL.vz *= 0.5;
    SND.thud(0.55);
    shake(0.22);
    return;
  }
  /* flat out: somebody goes down */ const big = !isF(p) && (p.o.size || 1) > 0.95,
    hard = on && (F && p.st !== 'walk' ? rng() < 0.4 : big && rng() < 0.22);
  SND.thud(0.9);
  SND.punch(0.4);
  shake(0.4);
  if (SETTLED(p)) {
    PL.stum = 0.6;
    putOv(me, 'stagger', 0.6, side, 1);
    PL.vx *= 0.2;
    PL.vz *= 0.2;
    return;
  }
  if (hard) {
    reel(p, nx * 2.6, nz * 2.6, 0.6, 'talk');
    grumble(p, 1);
    if (typeof heroFall === 'function') heroFall(-nx * 1.6 + PL.vx * 0.25, -nz * 1.6 + PL.vz * 0.25, 2);
    return;
  }
  if (F) reel(p, nx * v * 0.7, nz * v * 0.7, 0.5);
  else {
    const s = SND.shout;
    s(p);
    topple(p, nx * v * 0.62 + PL.vx * 0.15, nz * v * 0.62 + PL.vz * 0.15, 0.9 + rng() * 0.8);
    b.bumped = 1;
    if (rng() < 0.3) scare(p.x, p.z, 5);
  }
  PL.stum = 0.5;
  putOv(me, 'stagger', 0.6, side, on ? 1 : 0.6);
  PL.vx *= on ? 0.42 : 0.7;
  PL.vz *= on ? 0.42 : 0.7;
}
function heroBodies(dt) {
  const me = PL.person,
    b = bodyOf(me);
  b.twT = damp(b.twT, 0, 6, dt);
  if (b.ov && (b.ov.t += dt) > b.ov.d) b.ov = null;
  if (PL.on || PL.ride || PL.sea || PL.dead || me.st === 'down' || PL.ghost > 0) {
    b.tw = damp(b.tw, 0, 8, dt);
    return;
  }
  const W = BP.w,
    P = BP.p,
    R = HEROR + BR_,
    hx = Math.sin(PL.yaw),
    hz = Math.cos(PL.yaw),
    sp = hyp(PL.vx, PL.vz);
  let moved = false,
    tw = 0;
  nearBodies(PL.x, PL.z, 1.1, j => {
    const p = P[j];
    if (Math.abs(p.y - PL.y) > 1.15) return;
    let dx = p.x - PL.x,
      dz = p.z - PL.z,
      d = hyp(dx, dz);
    if (d > 0.95) return;
    const l = dx * hz - dz * hx;
    if (d > 0.3 && sp > 0.8 && Math.abs(l) < 0.85 && Math.abs(dx * hx + dz * hz) < 0.8) {
      const k = Math.sign(l) * 0.5 * (1 - Math.abs(l) / 0.85);
      if (Math.abs(k) > Math.abs(tw)) tw = k;
    }
    if (d >= R || p === PL.held) return;
    const nx = d > 1e-3 ? dx / d : hx,
      nz = d > 1e-3 ? dz / d : hz,
      o = R - d,
      w = W[j],
      me_ = w === 0 ? 1 : sp > 0.5 ? (0.35 / Math.max(0.35, w)) * 0.8 : 0.15;
    PL.x -= nx * o * me_;
    PL.z -= nz * o * me_;
    if (me_ < 1) {
      shift(p, nx * o * (1 - me_), nz * o * (1 - me_));
      const x = p.x,
        z = p.z;
      if (pushOut(p, 0.25)) {
        /* he has his back to the wall: you stop, not he */ dx = p.x - PL.x;
        dz = p.z - PL.z;
        d = hyp(dx, dz) || 1e-3;
        if (d < R) {
          PL.x -= (dx / d) * (R - d);
          PL.z -= (dz / d) * (R - d);
        }
      }
    }
    moved = true;
    const qs = p.sp || 0,
      cl = (PL.vx - Math.sin(p.yaw) * qs) * nx + (PL.vz - Math.cos(p.yaw) * qs) * nz;
    if (sp > 0.9 && !(PL.act && PL.act.name === 'charge')) bumpInto(p, Math.min(cl, sp + 1), nx, nz);
    const vn = PL.vx * nx + PL.vz * nz;
    if (vn > 0) {
      const k = w === 0 ? 1 : 0.35;
      PL.vx -= nx * vn * k;
      PL.vz -= nz * vn * k;
    }
  });
  lieNear();
  if (LIE.L.length && !PL.air && !PL.mo && sp > 1.2 && lieAt(PL.x, PL.z, PL.y, 0.2)) {
    const k = Math.exp(-3.2 * dt);
    PL.vx *= k;
    PL.vz *= k;
  }
  b.twT = Math.abs(tw) > Math.abs(b.twT) ? tw : b.twT;
  b.tw = damp(b.tw, b.twT, 9, dt);
  /* crates and stools slide when you walk into them */ if (typeof ITEMS !== 'undefined')
    for (const t of ITEMS.list) {
      const I = IT[t.k];
      if (!I.two || t.fly || Math.abs(t.y - PL.y) > 0.5) continue;
      const dx = t.x - PL.x,
        dz = t.z - PL.z;
      if (Math.abs(dx) > 0.7 || Math.abs(dz) > 0.7) continue;
      const d = hyp(dx, dz) || 1e-3,
        r = 0.24 + (I.w2 || 0.2);
      if (d >= r) continue;
      const o = r - d,
        k = clamp(0.75 - (I.m || 1) * 0.04, 0.2, 0.7),
        q = { x: t.x + (dx / d) * o * k, z: t.z + (dz / d) * o * k, y: t.y };
      if (!bodyHit(q.x, q.z, 0.18, q.y + 0.05)) {
        t.x = q.x;
        t.z = q.z;
        PL.x -= (dx / d) * o * (1 - k);
        PL.z -= (dz / d) * o * (1 - k);
        if (sp > 1 && rng() < dt * 6) SND.step(0.8);
      } else {
        PL.x -= (dx / d) * o;
        PL.z -= (dz / d) * o;
      }
      moved = true;
    }
  if (moved) {
    pushOut(PL, 0.3);
    syncPerson();
  }
}
HOOK.sim.push(bodyStep);
/* ============================================================
   KEY POSES: moves no motion capture covers. A pose is a few numbers in the person's own space (x left, y up, z ahead, metres);
   a move is a list of [time, pose] with smooth curves between, a hard stop where a blow lands
   ============================================================ */
const PN = {},
  PVN = (() => {
    let n = 0;
    for (const k of 'dip px pz ry rx rz tw bd sb hp hy hk gl gr wL wR wl wr lf rf la ra ww qa dr'.split(' ')) PN[k] = n++;
    for (const k of 'L Lp R Rp l lp r rp W Q'.split(' ')) {
      PN[k] = n;
      n += 3;
    }
    return n;
  })();
/* fists up, left foot forward */
const GUARD = {
  dip: -0.075,
  px: 0,
  pz: 0,
  ry: -0.34,
  rx: 0.02,
  rz: 0,
  tw: -0.2,
  bd: 0.17,
  sb: 0,
  hp: 0.1,
  hy: 0,
  hk: 0.9,
  gl: 1,
  gr: 1,
  wL: 1,
  wR: 1,
  wl: 1,
  wr: 1,
  lf: 0,
  rf: 0.2,
  la: 0.05,
  ra: -0.65,
  ww: 0,
  L: [0.11, 1.42, 0.38],
  Lp: [0.55, -1, 0],
  R: [-0.12, 1.37, 0.25],
  Rp: [-0.55, -1, 0],
  l: [0.12, 0.102, 0.24],
  lp: [0.12, 0, 1],
  r: [-0.16, 0.125, -0.24],
  rp: [-0.5, 0, 1],
  W: [0, 1, 0.3],
};
const poseVec = o => {
  const v = new Float32Array(PVN);
  for (const k in o) {
    const i = PN[k];
    if (Array.isArray(o[k])) {
      v[i] = o[k][0];
      v[i + 1] = o[k][1];
      v[i + 2] = o[k][2];
    } else v[i] = o[k];
  }
  return v;
};
/* keys: [t, changes, 'x' = the blow lands here | 'h' = held]. What a key does not mention stays as in the key before; {$: 1} starts again from the base pose */
function mkMove(keys, o = {}) {
  const base = Object.assign({}, GUARD, o.base);
  let cur = base;
  const M = Object.assign({ T: [], K: [], I: [], O: [] }, o),
    n = keys.length;
  M.base = base;
  for (const [t, q] of keys) {
    cur = Object.assign({}, q && q.$ ? base : cur, q);
    M.T.push(t);
    M.K.push(poseVec(cur));
  }
  M.d = M.d || M.T[n - 1];
  for (let i = 0; i < n; i++) {
    const a = new Float32Array(PVN),
      b = new Float32Array(PVN),
      f = keys[i][2];
    for (let k = 0; k < PVN; k++) {
      const p = i ? (M.K[i][k] - M.K[i - 1][k]) / (M.T[i] - M.T[i - 1]) : 0,
        q = i < n - 1 ? (M.K[i + 1][k] - M.K[i][k]) / (M.T[i + 1] - M.T[i]) : 0;
      if (f === 'x') {
        a[k] = p * 1.35;
        b[k] = p * 0.1;
      } else if (f === 'h' || !i || i === n - 1) a[k] = b[k] = 0;
      else {
        /* no overshoot past a turning point */ const m = p * q <= 0 ? 0 : (2 * p * q) / (p + q);
        a[k] = b[k] = m;
      }
    }
    M.I.push(a);
    M.O.push(b);
  }
  return M;
}
function moveAt(M, t, V) {
  const T = M.T,
    n = T.length;
  if (t <= T[0]) {
    V.set(M.K[0]);
    return V;
  }
  if (t >= T[n - 1]) {
    V.set(M.K[n - 1]);
    return V;
  }
  let i = 1;
  while (T[i] < t) i++;
  const h = T[i] - T[i - 1],
    s = (t - T[i - 1]) / h,
    q = s * s,
    c = q * s,
    a = 2 * c - 3 * q + 1,
    b = (c - 2 * q + s) * h,
    d = 3 * q - 2 * c,
    e = (c - q) * h,
    A = M.K[i - 1],
    B = M.K[i],
    O = M.O[i - 1],
    I = M.I[i];
  for (let k = 0; k < PVN; k++) V[k] = a * A[k] + b * O[k] + d * B[k] + e * I[k];
  return V;
}
/* swap left and right */
const MIRS = ['px', 'ry', 'rz', 'tw', 'sb', 'hy'];
function mirrorPose(V) {
  for (const k of MIRS) V[PN[k]] *= -1;
  const sw = (a, b, n = 1) => {
    for (let i = 0; i < n; i++) {
      const t = V[PN[a] + i];
      V[PN[a] + i] = V[PN[b] + i];
      V[PN[b] + i] = t;
    }
  };
  sw('gl', 'gr');
  sw('wL', 'wR');
  sw('wl', 'wr');
  sw('lf', 'rf');
  sw('la', 'ra');
  V[PN.la] *= -1;
  V[PN.ra] *= -1;
  for (const [a, b] of [
    ['L', 'R'],
    ['Lp', 'Rp'],
    ['l', 'r'],
    ['lp', 'rp'],
  ]) {
    sw(a, b, 3);
    V[PN[a]] *= -1;
    V[PN[b]] *= -1;
  }
  V[PN.W] *= -1;
  return V;
}
/* state name -> how it is posed: { v(c, b, V): fills V, clip: what plays underneath, bl: seconds to flow in, feet: 2 step | 0 free } */
const POSES = {};
/* pushed off balance: arms out, body thrown away from where the push came from, small steps to catch up */
{
  const M = mkMove([
    [
      0,
      {
        dip: -0.05,
        ry: 0,
        tw: 0,
        bd: 0.1,
        hk: 0.5,
        gl: 0,
        gr: 0,
        la: 0.15,
        ra: -0.15,
        L: [0.34, 1.12, 0.2],
        R: [-0.34, 1.12, 0.2],
        l: [0.13, 0.102, 0.08],
        r: [-0.13, 0.102, -0.08],
        rf: 0,
      },
    ],
    [
      0.14,
      { dip: -0.13, bd: -0.26, hp: -0.2, L: [0.62, 1.4, 0.2], R: [-0.5, 1.1, 0.38], l: [0.17, 0.102, 0.16], r: [-0.17, 0.102, -0.18] },
    ],
    [0.34, { dip: -0.15, bd: 0.1, hp: 0, L: [0.5, 1.0, 0.32], R: [-0.58, 1.28, 0.1] }],
    [0.62, { dip: -0.05, bd: 0.06, L: [0.26, 0.98, 0.14], R: [-0.26, 0.98, 0.14], l: [0.12, 0.102, 0.06], r: [-0.12, 0.102, -0.06] }],
  ]);
  POSES.reel = {
    feet: 2,
    bl: 0.07,
    clip: 'idle1',
    v(c, b, V) {
      moveAt(M, c.at, V);
      const a = b.rd || 0,
        k = Math.cos(a),
        s = Math.sin(a),
        t = smooth(0, 0.12, c.at) * (1 - smooth(0.2, 0.6, c.at));
      V[PN.bd] = lerp(V[PN.bd] * 0.4, V[PN.bd], Math.max(0, k)) + (k < 0 ? 0.42 * -k * t : 0);
      V[PN.sb] = -s * 0.36 * t;
      V[PN.tw] = s * 0.35 * t;
    },
  };
}
{
  const bc = baseClip;
  baseClip = function (c) {
    const P = POSES[c.st];
    if (!P) return bc(c);
    const k = typeof P.clip === 'function' ? P.clip(c) : P.clip;
    return typeof k === 'string' ? CLP(k) : k || CLP('angry');
  };
}
const _tv = new Float32Array(PVN);
/* which pose, how strongly, blended from wherever the body was */
function poseNow(c, b) {
  const P = POSES[c.st];
  if (P) {
    if (b.pst !== c.st || c.at < b.pat - 0.02) {
      b.from = b.from || new Float32Array(PVN);
      if (b.last) b.from.set(b.last);
      b.fk = b.last ? 0 : 9;
      b.pst = c.st;
      b.V = b.V || new Float32Array(PVN);
    }
    b.pat = c.at;
    b.fk += FDT;
    P.v(c, b, b.V);
    const k = smooth(0, P.bl || 0.1, b.fk);
    if (k < 1) {
      const F = b.from,
        V = b.V;
      for (const i of [PN.Lp, PN.Rp, PN.lp, PN.rp, PN.W]) for (let q = 0; q < 3; q++) F[i + q] = V[i + q];
      for (const i of ['wL', 'wR', 'wl', 'wr', 'gl', 'gr', 'hk', 'ww']) F[PN[i]] = V[PN[i]];
      for (let i = 0; i < PVN; i++) V[i] = F[i] + (V[i] - F[i]) * k;
    }
    b.w = 1;
    b.rel = P.rel || 0.18;
    b.r0 = b.rel;
    return;
  }
  if (b.pst) b.pst = null;
  if (b.rel > 0 && c.st !== 'down') {
    b.rel -= FDT;
    b.w = smooth(0, b.r0, Math.max(0, b.rel));
  } else b.w = 0;
}
let FISTL = null,
  FISTR = null,
  GRIPR = null,
  GRIPL =
    null; /* the umbrella clip holds its handle in the left hand: that grip, closed further, is a fist; the right hand is its mirror image */
function makeFists() {
  const U = CLP('umb').g,
    R = HUM.sk.m.rq;
  FISTL = new Float32Array(60);
  FISTR = new Float32Array(60);
  GRIPR = new Float32Array(60);
  GRIPL = new Float32Array(60);
  for (let i = 0; i < 15; i++) {
    const r = R.subarray((25 + i) * 4, (25 + i) * 4 + 4),
      d = [0, 0, 0, 1];
    qm(d, 0, cj(r), 0, U, i * 4);
    if (d[3] < 0) for (let k = 0; k < 4; k++) d[k] *= -1;
    const a = 2 * Math.acos(Math.min(1, d[3])),
      s = Math.sin(a / 2) || 1,
      A = a * (i < 3 ? 1 : 1.42),
      q = [(d[0] / s) * Math.sin(A / 2), (d[1] / s) * Math.sin(A / 2), (d[2] / s) * Math.sin(A / 2), Math.cos(A / 2)],
      o = [0, 0, 0, 1];
    qm(o, 0, r, 0, q, 0);
    for (let k = 0; k < 4; k++) {
      FISTL[i * 4 + k] = o[k];
      GRIPL[i * 4 + k] = U[i * 4 + k];
      FISTR[i * 4 + k] = (k < 2 ? -1 : 1) * o[k];
      GRIPR[i * 4 + k] = (k < 2 ? -1 : 1) * U[i * 4 + k];
    }
  }
}
const curl = (c, F, G, w) => {
  for (let i = 0; i < 15; i++) qnl(c.q, F[i] * 4, c.q, F[i] * 4, G, i * 4, w);
};
function posePre(c, V, w) {
  const g = k => V[PN[k]] * w;
  c.dip = (c.dip || 0) + g('dip');
  c.rp[0] += g('px');
  c.rp[2] += g('pz');
  adj(0, 0, 1, 0, g('ry'));
  adj(0, 1, 0, 0, g('rx'));
  adj(0, 0, 0, 1, g('rz'));
  twist(g('tw'));
  bendF(g('bd'));
  const s = g('sb');
  if (s) {
    adj(1, 0, 0, 1, s * 0.35);
    adj(2, 0, 0, 1, s * 0.35);
    adj(3, 0, 0, 1, s * 0.3);
  }
  const y = g('hy') - (V[PN.ry] + V[PN.tw]) * V[PN.hk] * w,
    h = g('hp') - (V[PN.bd] + V[PN.rx]) * V[PN.hk] * w * 0.75;
  adj(4, 0, 1, 0, y * 0.45);
  adj(5, 0, 1, 0, y * 0.55);
  adj(4, 1, 0, 0, h * 0.4);
  adj(5, 1, 0, 0, h * 0.6);
  if (NBn === NB && FISTL) {
    const a = g('gl'),
      e = g('gr');
    if (a > 0.01) curl(c, LFIN, FISTL, a);
    if (e > 0.01) curl(c, RFIN, c.weapon ? GRIPR : FISTR, e);
  }
}
const flatFoot = (c, k, yaw, pitch) => {
  /* sole on the ground, whatever the shin does */ const f =
      SK.fq ||
      (SK.fq = [16, 20].map(i => {
        const m = SK.rest.subarray(i * 12, i * 12 + 12),
          o = [0, 0, 0, 1];
        qFromM(o, 0, [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
        return o;
      })),
    i = k ? 20 : 16,
    a = [0, 0, 0, 1],
    b = [0, 0, 0, 1],
    y = qAx([0, 0, 0, 1], 0, 1, 0, yaw),
    p = qAx([0, 0, 0, 1], 1, 0, 0, pitch);
  qm(a, 0, RQ, 0, y, 0);
  qm(b, 0, a, 0, p, 0);
  qm(a, 0, b, 0, f[k], 0);
  return a;
};
function posePost(c, V, w) {
  const g = (k, i = 0) => V[PN[k] + i];
  for (const [l, p, W] of [
    ['L', 'Lp', 'wL'],
    ['R', 'Rp', 'wR'],
    ['l', 'lp', 'wl'],
    ['r', 'rp', 'wr'],
  ]) {
    const u = g(W) * w;
    if (u < 0.01) continue;
    reach(c, l, g(l), g(l, 1), g(l, 2), g(p), g(p, 1), g(p, 2), u);
    if (l === 'l' || l === 'r') {
      const k = l === 'r' ? 1 : 0,
        i = k ? 20 : 16,
        q = flatFoot(c, k, g(k ? 'ra' : 'la') + V[PN.ry] * 0.35, g(k ? 'rf' : 'lf'));
      qnl(WQ, i * 4, WQ, i * 4, q, 0, u);
      if (i + 1 < NBn) fkBone(i + 1, c.q);
    } else straightWrist(c, l === 'L' ? 9 : 13, u * (l === 'L' ? g('gl') : g('gr')));
  }
}
/* a fist sits in line with the forearm */
function straightWrist(c, h, w) {
  if (w < 0.05) return;
  const q = [0, 0, 0, 1];
  qm(q, 0, WQ, (h - 1) * 4, SK.rq, h * 4);
  qnl(WQ, h * 4, WQ, h * 4, q, 0, w * 0.8);
  if (NBn === NB) for (const i of h === 9 ? LFIN : RFIN) fkBone(i, c.q);
}
/* ---------- overlays: a shoulder turned to pass, a nudge, a stagger. They sit on top of whatever the person is doing ---------- */
const sinkBy = (c, b, d) => {
  c.dip -= d;
  b.sink += d;
};
const ovK = o => {
  const t = o.t / o.d;
  return (t < 0.22 ? smooth(0, 0.22, t) : 1 - smooth(0.22, 1, t)) * o.s;
};
function ovPre(c, b) {
  if (b.tw) twist(b.tw * 0.8);
  const o = b.ov;
  if (!o) return;
  const k = ovK(o);
  if (o.k === 'nudge') {
    twist(-0.55 * o.a * k);
    adj(0, 0, 0, 1, 0.1 * o.a * k);
    bendF(0.07 * k);
    sinkBy(c, b, 0.02 * k);
  } else if (o.k === 'stagger') {
    twist(-0.45 * o.a * k);
    bendF(0.38 * k);
    adj(0, 0, 0, 1, 0.16 * o.a * k);
    sinkBy(c, b, 0.1 * k);
  } else if (o.k === 'land') {
    bendF(0.34 * k);
    sinkBy(c, b, 0.2 * k);
  }
}
function ovPost(c, b) {
  const o = b.ov;
  if (o && o.k === 'hail') {
    const k = smooth(0, 0.18, o.t / o.d) * (1 - smooth(0.78, 1, o.t / o.d));
    reach(c, 'R', -0.3 + 0.08 * Math.sin(o.t * 9), 1.98, 0.22, -1, -0.3, -0.2, k);
    return;
  }
  if (!o || o.k !== 'stagger') return;
  const k = ovK(o) * 0.85,
    s = Math.sin(o.t * 13) * 0.1;
  reach(c, 'L', 0.52, 1.16 + s, 0.3, 0.4, -0.8, -0.4, k);
  reach(c, 'R', -0.52, 1.16 - s, 0.22, -0.4, -0.8, -0.4, k);
}
/* ---------- feet: a foot that carries weight stays where it is, a standing body moves its feet by taking steps, and soles find kerbs and steps ---------- */
const mkFoot = () => ({ ox: 0, oz: 0, hx: 0, hz: 0, on: false, st: 0, sd: 0.2, sh: 0.06, sx: 0, sz: 0, g: 0, fy: 0 });
/* when does each foot carry weight in a walking clip: read from the clip itself */
function contactOf(cl, sk) {
  if (cl.con) return cl.con;
  const S = [SK, RS, NBn],
    n = 32,
    y = [[], []],
    z = [[], []],
    f = { q: new Float32Array(NB * 4), rp: [0, 0.9, 0], dip: 0 };
  SK = sk;
  RS = 1;
  NBn = 22;
  ADJ.fill(null);
  RQ[0] = RQ[1] = RQ[2] = 0;
  RQ[3] = 1;
  RP[0] = RP[1] = RP[2] = 0;
  for (let i = 0; i <= n; i++) {
    const t = Math.min(cl.d - 1e-3, (i / n) * cl.d);
    sample(cl, t, f.q, f.rp, 0, 22);
    fk(f);
    for (const k of [0, 1]) {
      const b = (k ? 21 : 17) * 3;
      y[k].push(WP[b + 1]);
      z[k].push(WP[b + 2] + cl.v * t);
    }
  }
  const h = cl.d / n;
  cl.con = [0, 1].map(k => {
    const lo = Math.min(...y[k]),
      o = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const v = (z[k][i + 1] - z[k][i]) / h;
      o[i] = Math.abs(v) < 0.3 * cl.v + 0.12 && y[k][i] < lo + 0.055 ? 1 : 0;
    }
    return o;
  });
  [SK, RS, NBn] = S;
  return cl.con;
}
function legTo(c, k, tx, ty, tz) {
  const u = k ? 18 : 14,
    l = u + 1,
    e = u + 2,
    U = u * 3,
    L = l * 3,
    E = e * 3,
    a0 = WQ[e * 4],
    a1 = WQ[e * 4 + 1],
    a2 = WQ[e * 4 + 2],
    a3 = WQ[e * 4 + 3],
    sx = WP[U],
    sy = WP[U + 1],
    sz = WP[U + 2],
    kx = WP[L],
    ky = WP[L + 1],
    kz = WP[L + 2],
    ex = WP[E],
    ey = WP[E + 1],
    ez = WP[E + 2],
    L1 = Math.hypot(kx - sx, ky - sy, kz - sz),
    L2 = Math.hypot(ex - kx, ey - ky, ez - kz);
  let dx = tx - sx,
    dy = ty - sy,
    dz = tz - sz;
  const D0 = Math.hypot(dx, dy, dz) || 1e-4,
    D = clamp(D0, Math.abs(L1 - L2) + 0.02, (L1 + L2) * 0.9985);
  dx /= D0;
  dy /= D0;
  dz /= D0;
  /* keep the knee where it was pointing */ let ax = ex - sx,
    ay = ey - sy,
    az = ez - sz;
  const la = Math.hypot(ax, ay, az) || 1;
  ax /= la;
  ay /= la;
  az /= la;
  let q = (kx - sx) * ax + (ky - sy) * ay + (kz - sz) * az,
    px = kx - sx - ax * q,
    py = ky - sy - ay * q,
    pz = kz - sz - az * q;
  qv(_vc, 0, RQ, 0, 0, 0, 1);
  const m = 0.03;
  px += _vc[0] * m;
  py += _vc[1] * m;
  pz += _vc[2] * m;
  q = px * dx + py * dy + pz * dz;
  px -= dx * q;
  py -= dy * q;
  pz -= dz * q;
  const n = Math.hypot(px, py, pz) || 1,
    a = (L1 * L1 - L2 * L2 + D * D) / (2 * D),
    h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  aim(u, l, sx + dx * a + (px / n) * h, sy + dy * a + (py / n) * h, sz + dz * a + (pz / n) * h);
  fkBone(l, c.q);
  fkBone(e, c.q);
  aim(l, e, sx + dx * D, sy + dy * D, sz + dz * D);
  fkBone(e, c.q);
  WQ[e * 4] = a0;
  WQ[e * 4 + 1] = a1;
  WQ[e * 4 + 2] = a2;
  WQ[e * 4 + 3] = a3;
  if (e + 1 < NBn) fkBone(e + 1, c.q);
}
/* somebody lies in his way: he lifts his feet over him instead of walking through. Height of the body at this spot above y, 0 = nobody */
const LIE = {
  L: [],
  S: [
    [0, 1],
    [1, 2],
    [0, 9],
    [9, 10],
    [10, 11],
    [0, 12],
    [12, 13],
    [13, 14],
    [3, 4],
    [4, 5],
    [6, 7],
    [7, 8],
  ],
};
function lieNear() {
  const L = LIE.L;
  L.length = 0;
  if (PL.on || PL.ride || PL.sea > 0) return;
  for (const p of PEDS)
    if (p.rd && p.up === undefined && p.rd.t > 0.35 && Math.abs(p.x - PL.x) < 2.2 && Math.abs(p.z - PL.z) < 2.2 && Math.abs(p.y - PL.y) < 1)
      L.push(p.rd.P);
}
function lieAt(x, z, y, r = 0.13) {
  let h = 0;
  for (const P of LIE.L)
    for (const [i, j] of LIE.S) {
      const a = i * 3,
        b = j * 3,
        ux = P[b] - P[a],
        uz = P[b + 2] - P[a + 2],
        l = ux * ux + uz * uz,
        t = l > 1e-6 ? clamp(((x - P[a]) * ux + (z - P[a + 2]) * uz) / l, 0, 1) : 0,
        dx = x - P[a] - ux * t,
        dz = z - P[a + 2] - uz * t;
      if (dx * dx + dz * dz < r * r) h = Math.max(h, lerp(P[a + 1], P[b + 1], t) + 0.07 - y);
    }
  return h > 0.5 ? 0 : h;
}
function feet(c, b, mode_, ground) {
  const dt = Math.min(0.05, FDT),
    F = b.ft || (b.ft = [mkFoot(), mkFoot()]);
  if (b.fx === undefined || hyp(c.x - b.fx, c.z - b.fz) > 1.1)
    for (const f of F) {
      f.on = false;
      f.ox = f.oz = f.st = 0;
    }
  b.fx = c.x;
  b.fz = c.z;
  const cl = c.cl,
    con = mode_ === 1 && cl && cl.v ? contactOf2(cl) : null,
    u = con ? Math.floor((((c.ph % 1) + 1) % 1) * 32) & 31 : 0;
  let lo = 0;
  const T = [],
    sink = b.sink || 0,
    over = c === PL.person && LIE.L.length > 0;
  for (let k = 0; k < 2; k++) {
    const f = F[k],
      o = F[1 - k],
      a = (k ? 20 : 16) * 3,
      bx = WP[a + 3],
      bz = WP[a + 5],
      mode = mode_ === 2 && ((b.free || 0) >> k) & 1 ? 0 : mode_;
    let ox = f.ox,
      oz = f.oz,
      up = 0;
    if (mode === 1) {
      f.st = 0;
      if (con && con[k][u]) {
        if (!f.on) {
          f.on = true;
          f.hx = bx + ox;
          f.hz = bz + oz;
          if (over && lieAt(f.hx, f.hz, c.y))
            /* not on his leg: a little further on, or before it */ for (const q of [0.16, -0.16]) {
              const X = f.hx + Math.sin(c.yaw) * q,
                Z = f.hz + Math.cos(c.yaw) * q;
              if (!lieAt(X, Z, c.y)) {
                f.hx = X;
                f.hz = Z;
                break;
              }
            }
        }
        ox = f.hx - bx;
        oz = f.hz - bz;
        const l = hyp(ox, oz),
          m = 0.17;
        if (l > m) {
          ox *= m / l;
          oz *= m / l;
          f.hx = bx + ox;
          f.hz = bz + oz;
        }
      } else {
        f.on = false;
        const q = Math.exp(-13 * dt);
        ox *= q;
        oz *= q;
      }
    } else if (mode === 2) {
      if (f.st > 0) {
        f.st += dt / f.sd;
        const s = Math.min(1, f.st),
          e = s * s * (3 - 2 * s);
        ox = lerp(f.sx, bx, e) - bx;
        oz = lerp(f.sz, bz, e) - bz;
        up = Math.sin(s * PI) * f.sh;
        if (s >= 1) {
          f.st = 0;
          f.on = true;
          f.hx = bx;
          f.hz = bz;
          ox = oz = 0;
        }
      } else {
        if (!f.on) {
          f.on = true;
          f.hx = bx + ox;
          f.hz = bz + oz;
        }
        ox = f.hx - bx;
        oz = f.hz - bz;
        const l = hyp(ox, oz);
        if (l > (b.thr || 0.1) && (!(o.st > 0) || o.st > 0.5 || l > 0.46)) {
          f.st = 1e-3;
          f.sd = clamp(0.25 - l * 0.24, 0.1, 0.25);
          f.sh = Math.min(0.13, 0.035 + l * 0.16);
          f.sx = f.hx;
          f.sz = f.hz;
        }
      }
    } else {
      f.on = false;
      f.st = 0;
      const q = Math.exp(-13 * dt);
      ox *= q;
      oz *= q;
    }
    f.ox = ox;
    f.oz = oz;
    let g = 0;
    if (ground && mode) {
      g = (c === PL.person ? floorAt(bx + ox, bz + oz, c.y, 0.3) : groundAt(bx + ox, bz + oz, c.y)) - c.y;
      if (g < -0.42 || g > 0.36) g = 0;
      if (over) g = Math.max(g, lieAt(bx + ox, bz + oz, c.y));
    }
    f.g = damp(f.g, g, 17, dt);
    if (Math.abs(f.g) < 0.001) f.g = 0;
    lo = Math.min(lo, f.g);
    T.push(WP[a] + ox, WP[a + 1] + f.g + up + sink, WP[a + 2] + oz);
  }
  if (lo) for (let i = 0; i < NBn; i++) WP[i * 3 + 1] += lo;
  for (let k = 0; k < 2; k++) {
    const f = F[k];
    if (Math.abs(f.ox) + Math.abs(f.oz) > 0.002 || f.g || lo || f.st || sink) legTo(c, k, T[k * 3], T[k * 3 + 1], T[k * 3 + 2]);
  }
}
const contactOf2 = cl => cl.con; /* filled before drawing starts: see bodyDraw */
/* ---------- no arm through a wall ---------- */
function wallArms(c, b) {
  const L = b.wall;
  if (!L || !L.length) return;
  const push = (x, y, z, r) => {
    let px = 0,
      pz = 0;
    for (const i of L) {
      if (y > SOLID.h[i] + 0.02 || y < (SOLID.b[i] || 0)) continue;
      if (circleSolid(x + px, z + pz, r, i)) {
        px += _hit.x * _hit.d;
        pz += _hit.z * _hit.d;
      }
    }
    return px || pz ? [px, pz] : null;
  };
  for (const [u, l, h, nm] of [
    [7, 8, 9, 'L'],
    [11, 12, 13, 'R'],
  ]) {
    const E = l * 3,
      H = h * 3,
      e = push(WP[E], WP[E + 1], WP[E + 2], 0.06);
    if (e) {
      aim(u, l, WP[E] + e[0], WP[E + 1], WP[E + 2] + e[1]);
      redo(c, nm === 'L' ? LARM.concat(LFIN) : RARM.concat(RFIN));
    }
    const w = push(WP[H], WP[H + 1], WP[H + 2], 0.11);
    if (w) {
      const x = WP[H] + w[0],
        y = WP[H + 1],
        z = WP[H + 2] + w[1];
      reach(c, nm, x, y, z, nm === 'L' ? 0.6 : -0.6, -1, -0.3, 1, true);
    }
  }
}
/* where the limbs are now, in the person's own space: the next move starts from here */
function capture(c, b) {
  const L = b.last || (b.last = new Float32Array(PVN)),
    q = [-RQ[0], -RQ[1], -RQ[2], RQ[3]],
    V = b.V,
    w = b.w || 0;
  for (const k of ['dip', 'px', 'pz', 'ry', 'rx', 'rz', 'tw', 'bd', 'sb', 'hp', 'hy']) L[PN[k]] = V ? V[PN[k]] * w : 0;
  for (const [i, k] of [
    [9, 'L'],
    [13, 'R'],
    [16, 'l'],
    [20, 'r'],
  ]) {
    qv(_va, 0, q, 0, WP[i * 3] - RP[0], WP[i * 3 + 1] - RP[1], WP[i * 3 + 2] - RP[2]);
    const o = PN[k];
    L[o] = _va[0] / RS;
    L[o + 1] = _va[1] / RS;
    L[o + 2] = _va[2] / RS;
  }
}
/* ---------- hung into the figure renderer ---------- */
/* ln, lp: lean to the right and forward from the soles; spin: turning over forwards about the middle of a tucked body */
{
  const sr = setRoot;
  setRoot = function (c) {
    sr(c);
    const b = c.body;
    if (!b || !(b.ln || b.lp || b.spin)) return;
    const q = [0, 0, 0, 1],
      a = [0, 0, 0, 1];
    if (b.spin) {
      const s = c.o.size || 1,
        h = 0.44 * s;
      qm(q, 0, RQ, 0, qAx([0, 0, 0, 1], 1, 0, 0, b.spin), 0);
      for (let i = 0; i < 4; i++) RQ[i] = q[i];
      qv(_va, 0, RQ, 0, 0, h, 0);
      RP[0] -= _va[0];
      RP[1] += h - _va[1] - (b.tuck || 0);
      RP[2] -= _va[2];
      return;
    }
    qm(a, 0, qAx([0, 0, 0, 1], 1, 0, 0, b.lp || 0), 0, qAx([0, 0, 0, 1], 0, 0, 1, b.ln || 0), 0);
    qm(q, 0, RQ, 0, a, 0);
    for (let i = 0; i < 4; i++) RQ[i] = q[i];
  };
}
{
  const pr = procPre;
  procPre = function (c) {
    const b = c.body,
      P = POSES[c.st];
    if (!b && !P) return pr(c);
    const B = b || bodyOf(c);
    B.sink = 0;
    B.free = 0;
    if (P && !B.V) B.V = new Float32Array(PVN);
    poseNow(c, B);
    if (P) {
      const s = c.st;
      c.st = P.face || '_';
      pr(c);
      c.st = s;
    } else pr(c);
    if (B.w > 0 && B.V) posePre(c, B.V, B.w);
    if (P && P.pre) P.pre(c, B, 1);
    ovPre(c, B);
    if (c.weapon && !P && NBn === NB && GRIPR) curl(c, RFIN, GRIPR, 1);
  };
  const po = procPost;
  procPost = function (c) {
    const b = c.body,
      P = POSES[c.st];
    if (!P) po(c);
    if (!b) return;
    if (b.w > 0 && b.V) posePost(c, b.V, b.w);
    if (P && P.post) P.post(c, b);
    ovPost(c, b);
    if (c.st === 'down') return;
    if (b.fm !== undefined && b.near) feet(c, b, b.fm, b.near > 1);
    if (b.wall) wallArms(c, b);
    if (b.near) capture(c, b);
  };
}
/* once a frame: who is near enough for feet and walls, and in which way they are standing */
const LOCOSET = new Set(['walk']);
function bodyDraw() {
  if (!HUM.ready || !GAME.on) return;
  if (!FISTL) {
    makeFists();
    for (const k of ['stroll', 'walk1', 'walk2', 'brisk', 'cool', 'jog', 'sprint']) contactOf(CLP(k), HUM.sk.m);
    for (const k of ['fstroll', 'fwalk1', 'fwalk2', 'frun']) contactOf(CLP(k), HUM.sk.f);
  }
  const cx = camera.position.x,
    cz = camera.position.z,
    wide = Q.level > 1 ? 13 : Q.level ? 9 : 5;
  for (let i = 0; i < BP.n; i++) {
    const p = BP.p[i],
      d = Math.abs(p.x - cx) + Math.abs(p.z - cz);
    if (d > wide) {
      if (p.body && p.body.near) {
        p.body.near = 0;
        p.body.ft = null;
        p.body.wall = null;
      }
      continue;
    }
    const b = bodyOf(p),
      P = POSES[p.st];
    b.near = d < wide * 0.7 ? 2 : 1;
    b.fm =
      p.st === 'sit' || p.st === 'swim' || p.st === 'cower'
        ? 0
        : P && P.feet !== undefined
          ? typeof P.feet === 'function'
            ? P.feet(p)
            : P.feet
          : Math.abs(p.sp) > 0.3
            ? 1
            : 2;
    b.thr = b.fm === 2 && p.st !== 'guard' ? 0.13 : 0.1;
  }
}
HOOK.draw.push(bodyDraw);
