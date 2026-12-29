/* ============================================================
   10l  OPENING AND CLOSING ROOMS. Which bays get a real room, how deep it can be without running into its neighbour round the corner, and
        the slices in which it is built
   ============================================================ */
/* how deep the shop behind a bay may be; 0 = there is no room for one. A corner belongs to the front (faces 0 and 2) */
/* the trades whose rooms are finished; null = all */
ROOM.only = null;
const RDEEP = new Map();
function faceOf(id) {
  if (id < 0 || id >= PLAN.n) return null;
  if (!PLAN.fst) {
    const L = [...PLAN.start.entries()].sort((a, b) => a[1] - b[1]);
    PLAN.fst = Uint32Array.from(L, q => q[1]);
    PLAN.fky = Uint32Array.from(L, q => q[0]);
  }
  let lo = 0,
    hi = PLAN.fst.length;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (PLAN.fst[m] <= id) lo = m;
    else hi = m;
  }
  const s = PLAN.fst[lo],
    key = PLAN.fky[lo],
    i = key >> 2,
    f = key & 3,
    w = f & 1 ? MAP.bd[i] : MAP.bw[i],
    n = Math.max(1, Math.round(w / 3.5));
  return { i, f, s, n, w, bw: w / n, k: id - s };
}
function roomDepth(id) {
  let d = RDEEP.get(id);
  if (d !== undefined) return d;
  RDEEP.set(id, 0);
  const q = faceOf(id),
    b = bayOf(id),
    o = RX[b.k] || RX.general,
    { i, f, n, bw, s } = q,
    has = g => PLAN.start.has(i * 4 + g),
    /* a kitchen behind its hatch needs a metre more */ want = (o.D || 4.2) * (0.88 + hash(b.sd + 3) * 0.34) + (o.hatch ? 1 : 0),
    L = f & 1 ? MAP.bw[i] : MAP.bd[i],
    arc = f === 0 && MAP.bg[i] & BF.ARC ? 2.6 : 0;
  if (bw < 3 && !b.wide && (b.k === 'lodge' || b.k === 'salon' || b.k === 'gym')) return 0;
  d = Math.min(want, has(f ^ 2) ? L / 2 - 0.2 : L - 0.5);
  d = Math.min(d, L - arc - 0.5);
  const k0 = b.id - s,
    k1 = k0 + (b.wide ? 1 : 0);
  /* the wall that begins where this one ends, and the one that ends where it begins */ for (const [g, e0, atStart] of [
    [(f + 1) & 3, (n - 1 - k1) * bw, true],
    [(f + 3) & 3, k0 * bw, false],
  ]) {
    if (!has(g)) continue;
    const w2 = f & 1 ? MAP.bw[i] : MAP.bd[i],
      m = Math.max(1, Math.round(w2 / 3.5)),
      bw2 = w2 / m,
      s2 = PLAN.start.get(i * 4 + g);
    if (!(f & 1)) {
      if (e0 < 0.1) d = Math.min(d, bw2 - 0.15);
    } else {
      if (e0 < 0.1) {
        d = 0;
        break;
      }
      for (let j = 0; j < m && j * bw2 < d; j++) {
        const dj = roomDepth(s2 + (atStart ? j : m - 1 - j));
        if (dj > e0 - 0.1) {
          d = Math.min(d, j * bw2 - 0.15);
          break;
        }
      }
    }
  }
  const lo = o.hatch ? 3.45 : 2.45;
  if (d >= lo) d = roomClear(b.id, d, lo);
  if (d < lo) d = 0;
  if (b.id !== id) {
    RDEEP.set(id, d);
    return d;
  }
  RDEEP.set(id, d);
  if (b.wide) RDEEP.set(b.id + 1, d);
  return d;
}
/* two houses of the map may overlap: then the one that comes first keeps its shop, and the other's ends where that begins */
function roomClear(id, d, lo) {
  const q = faceOf(id),
    i = q.i,
    G = PLAN.hg;
  if (!G) return d;
  const X = MAP.bx[i],
    Z = MAP.bz[i],
    hw = MAP.bw[i] / 2,
    hd = MAP.bd[i] / 2,
    c0 = Math.cos(MAP.bYaw[i]),
    s0 = Math.sin(MAP.bYaw[i]),
    ex = Math.abs(hw * c0) + Math.abs(hd * s0),
    ez = Math.abs(hw * s0) + Math.abs(hd * c0),
    cs = G.cs;
  let yaw, c, s, x, z, w;
  for (let a = Math.floor((X - ex) / cs); a <= Math.floor((X + ex) / cs); a++)
    for (let e = Math.floor((Z - ez) / cs); e <= Math.floor((Z + ez) / cs); e++) {
      const l = G.cell(a, e);
      if (l)
        for (const j of l) {
          if (
            j >= i ||
            !obbObb(
              X,
              Z,
              c0,
              s0,
              hw - 0.03,
              hd - 0.03,
              MAP.bx[j],
              MAP.bz[j],
              Math.cos(MAP.bYaw[j]),
              Math.sin(MAP.bYaw[j]),
              MAP.bw[j] / 2 - 0.03,
              MAP.bd[j] / 2 - 0.03,
            )
          )
            continue;
          if (yaw === undefined) {
            yaw = MAP.bYaw[i] + [0, PI / 2, PI, -PI / 2][q.f];
            c = Math.cos(yaw);
            s = Math.sin(yaw);
            const wd = PLAN.fl[id] & PWIDE,
              u = wd ? q.bw / 2 : 0;
            x = PLAN.x[id] + u * c;
            z = PLAN.z[id] - u * s;
            w = (wd ? q.bw : q.bw / 2) - 0.06;
          }
          for (const r of houseRooms(j))
            while (
              d >= lo &&
              obbObb(x - (s * d) / 2, z - (c * d) / 2, c, s, w, d / 2, r.x - (r.s * r.d) / 2, r.z - (r.c * r.d) / 2, r.c, r.s, r.w, r.d / 2)
            )
              d -= 0.15;
          if (d < lo) return 0;
        }
    }
  return d;
}
/* the part of the opening that can be reached from the pavement: another house, a pillar or a tree may stand before the rest. [from, to] in room measure, null = nobody gets in, so there is no room */
const RDOOR = new Map();
function roomDoor(id) {
  let D = RDOOR.get(id);
  if (D !== undefined) return D;
  const r = roomBox(id);
  if (!r) return null;
  let a = null,
    b = 0;
  D = null;
  const S = [...solidsNear(r.x + r.s * 0.7, r.z + r.c * 0.7, r.ox + 1.2)].filter(i => SOLID.h[i] >= 1.6);
  for (let u = -r.ox + 0.34; u <= r.ox - 0.33; u += 0.1) {
    let ok = true;
    for (const v of [0.36, 0.75, 1.15]) {
      const x = r.x + u * r.c + v * r.s,
        z = r.z - u * r.s + v * r.c;
      if (S.some(i => circleSolid(x, z, 0.27, i))) {
        ok = false;
        break;
      }
    }
    if (ok) {
      if (a === null) a = u;
      b = u;
      if (!D || b - a > D[1] - D[0]) D = [a, b];
    } else a = null;
  }
  if (D) D = [D[0] < -r.ox + 0.5 ? -r.ox : D[0] - 0.3, D[1] > r.ox - 0.5 ? r.ox : D[1] + 0.3];
  RDOOR.set(id, D);
  return D;
}
/* the plain numbers of a room */
function roomPlan(fr) {
  const q = fr.q,
    dd = roomDepth(q.id),
    d = dd - ((RX[q.k] || {}).hatch ? 1 : 0);
  if (!dd) return null;
  const wd = q.wide,
    bw = fr.w,
    c = Math.cos(fr.yaw),
    s = Math.sin(fr.yaw),
    u = wd ? bw / 2 : 0,
    W = (wd ? bw : bw / 2) - 0.06,
    ox = wd ? bw * 0.948 : bw * 0.448,
    yt = fr.top * 0.828 - (CURB - YB) - 0.012,
    k = 0.9 + fr.clock.h(8) * 0.24;
  const r = {
    id: q.id,
    fr,
    q,
    k: q.k,
    t: q.t,
    sd: q.sd % 1000003,
    yaw: fr.yaw,
    x: fr.x - 0.02 * s + u * c,
    y: CURB + 0.012,
    z: fr.z - 0.02 * c - u * s,
    w: W * 2,
    h: yt + 0.06,
    d: d - 0.1,
    ox,
    yt,
    pil: wd ? bw * 0.052 : 0,
    bays: wd ? [q.id, q.id + 1] : [q.id],
    o: 0,
    on: 0,
    price: t => (typeof priceAt === 'function' ? priceAt(t.price, k) : Math.round(t.price * k)),
  };
  r.c = c;
  r.s = s;
  return r;
}
/* room measure <-> the world */
const roomToWorld = (r, x, z) => [r.x + x * r.c + z * r.s, r.z - x * r.s + z * r.c],
  worldToRoom = (r, x, z) => {
    const a = x - r.x,
      b = z - r.z;
    return [a * r.c - b * r.s, a * r.s + b * r.c];
  };
/* a place for one room on the graphics card, used again and again */
function roomSlot() {
  const NV = ROOM.NV[Q.level];
  for (let s; (s = ROOM.free.pop());) {
    if (s.NV === NV) return s;
    /* made for another picture quality */ scene.remove(s.m);
    s.g.dispose();
  }
  const b = new RoomBuf(NV, Math.round(NV * 3.4)),
    g = new THREE.InstancedBufferGeometry(),
    A = (n, a, k, norm) => {
      const t = new THREE.BufferAttribute(a, k, norm);
      t.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(n, t);
      return t;
    };
  const at = [
      [A('position', b.p, 3), 3],
      [A('normal', b.n, 4, true), 4],
      [A('uv', b.u, 2), 2],
      [A('aCol', b.c, 4, true), 4],
      [A('aSrf', b.s, 4, true), 4],
      [A('aLit', b.l, 4, true), 4],
    ],
    ix = new THREE.BufferAttribute(b.i, 1);
  ix.setUsage(THREE.DynamicDrawUsage);
  g.setIndex(ix);
  g.instanceCount = 1;
  const I = {};
  for (const k of ['iA', 'iB', 'iC', 'iD', 'iE', 'iF']) {
    const t = (I[k] = new THREE.InstancedBufferAttribute(new Float32Array(4), 4));
    g.setAttribute(k, t);
  }
  const m = new THREE.Mesh(g, MAT.room || MAT.kit);
  m.layers.set(LAYER_NOREF);
  m.castShadow = m.receiveShadow = false;
  m.matrixAutoUpdate = false;
  m.visible = false;
  m.frustumCulled = false;
  scene.add(m);
  return { NV, b, g, at, ix, I, m, uv: 0, ui: 0 };
}
/* send what is new since last time */
function slotSend(s) {
  const b = s.b;
  if (b.nv > s.uv) {
    for (const [a, k] of s.at) {
      a.addUpdateRange(s.uv * k, (b.nv - s.uv) * k);
      a.needsUpdate = true;
    }
    s.uv = b.nv;
  }
  if (b.ni > s.ui) {
    s.ix.addUpdateRange(s.ui, b.ni - s.ui);
    s.ix.needsUpdate = true;
    s.ui = b.ni;
  }
}
function* roomJob(r) {
  RM.lv = Q.level;
  const s = (r.slot = roomSlot()),
    b = s.b;
  b.reset();
  s.uv = s.ui = 0;
  for (const [a] of s.at) a.clearUpdateRanges();
  s.ix.clearUpdateRanges();
  s.g.setDrawRange(0, 0);
  const m = s.m;
  m.matrix.makeRotationY(r.yaw).setPosition(r.x, r.y, r.z);
  m.matrixWorld.copy(m.matrix);
  m.matrixWorldNeedsUpdate = false;
  m.frustumCulled = false;
  m.visible = true;
  let n = 0;
  for (const _ of furnish(r, b)) {
    if (b.nv - s.uv > 5000) slotSend(s);
    yield;
  }
  slotSend(s);
  if (GT.tex) for (const c of b.want) if (gtPaint(c)) yield;
  const I = s.I,
    L = r.lamps,
    set = (k, a) => {
      I[k].array.set(a);
      I[k].needsUpdate = true;
    };
  set('iA', [r.w, r.h, r.d, (r.sd % 997) / 997]);
  set('iB', L[0] || [0, 0, 0, 0]);
  set('iC', L[1] || [0, 0, 0, 0]);
  set('iD', [...r.lc, r.li]);
  set('iE', [r.ox, r.yt, r.hor ?? roomHorizon(r), r.bare ? 0 : 1]);
  const F = r.fans;
  set('iF', [F[0] ? F[0][0] : 0, F[0] ? F[0][1] : 0, F[1] ? F[1][0] : 0, F[1] ? F[1][1] : 0]);
  s.g.boundingSphere = new THREE.Sphere(new V3(0, r.h / 2, -r.d / 2), Math.hypot(r.w, r.h, r.d) / 2 + 0.6);
  m.frustumCulled = true;
  s.g.setDrawRange(0, b.ni);
  r.ready = 1;
}
/* how high the houses across the street stand, seen from the shop: the tangent of the angle the sun must climb over */
function roomHorizon(r) {
  let best = 0.15;
  for (let v = 6; v < 60; v += 3) {
    const x = r.x + r.s * v,
      z = r.z + r.c * v;
    for (const i of solidsNear(x, z, 0.5))
      if (i < MAP.nb + 9999 && SOLID.h[i] > 100 && circleSolid(x, z, 0.4, i)) {
        const h = SOLID.hw[i] > 2.5 && SOLID.hd[i] > 2.5 ? 13 : 0;
        best = Math.max(best, h / v);
      }
    if (best > 0.2) break;
  }
  return (r.hor = best);
}
/* which shops deserve a room now */
function roomPick(px, pz) {
  const lv = Q.level,
    R = ROOM.R[lv],
    N = Math.min(ROOM.N[lv], ROOM.max || 99),
    fx = -Math.sin(CAM.yaw || 0) * 0,
    L = [];
  const cx = camera.matrixWorld.elements,
    dx = -cx[8],
    dz = -cx[10],
    dl = hyp(dx, dz) || 1;
  for (const f of FRONTS.L) {
    if (f.q.half || f.q.shut || (ROOM.only && !ROOM.only.has(f.q.k))) continue;
    const d = hyp(f.x - px, f.z - pz);
    if (d > R + 12) continue;
    const cur = ROOM.L.get(f.q.id);
    if (!cur && d > R) continue;
    const open = (bayOpen(f.clock) && !f.lock && !f.wait) || (f.sh !== undefined && f.sh < 1);
    if (!open && !(cur && cur.in)) continue;
    if (!roomDepth(f.q.id) || !roomDoor(f.q.id)) continue;
    const a = ((f.x - px) * dx + (f.z - pz) * dz) / (dl * (d || 1));
    L.push([d + (d > 7 && a < 0.2 ? 12 : 0) - (cur ? 5 : 0) - (cur && cur.in ? 99 : 0), f]);
  }
  L.sort((a, b) => a[0] - b[0]);
  const want = new Map();
  for (const [, f] of L.slice(0, N)) want.set(f.q.id, f);
  ROOM.want = [];
  for (const [id, f] of want) if (!ROOM.L.has(id)) ROOM.want.push(f);
  for (const r of ROOM.L.values()) {
    r.keepIt = want.has(r.id);
    if (r.keepIt) r.fr = want.get(r.id);
  }
}
function roomDrop(r) {
  ROOM.L.delete(r.id);
  for (const i of r.bays) PLAN.open[i] = 0;
  PLAN.openT.needsUpdate = true;
  const s = r.slot;
  if (s) {
    s.m.visible = false;
    s.g.setDrawRange(0, 0);
    ROOM.free.push(s);
    r.slot = null;
  }
  r.gone = true;
  ROOM.dirty = 1;
  if (ROOM.off) for (const f of ROOM.off) f(r);
  if (ROOM.job && ROOM.job.r === r) ROOM.job = null;
}
const ROOMHOOK = { ready: [], off: [] };
ROOM.off = ROOMHOOK.off;
/* all: finish everything within reach now (after a jump, for a picture or a test) */
function roomStep(dt, px, pz, all) {
  if (!ROOM.on || (!PLAN.enc && MAT.room) || !PLAN.n) return;
  if (--ROOM.t < 0 || all || ROOM.look) {
    ROOM.t = 14;
    ROOM.look = false;
    roomPick(px, pz);
  }
  const t0 = performance.now(),
    lim = all ? 1e9 : ROOM.ms * (PL.on || ATTRACT.on ? 1 : 1.6);
  /* on foot the shops may be ready a little sooner */ let first = true;
  while (first || performance.now() - t0 < lim) {
    first = false;
    if (!ROOM.job) {
      let f = ROOM.want.shift();
      while (f && (ROOM.L.has(f.q.id) || !FRONTS.L.has(f))) f = ROOM.want.shift();
      if (!f) break;
      if (ROOM.L.size >= ROOM.N[Q.level] + 2) {
        let w = null;
        for (const r of ROOM.L.values()) if (!r.keepIt && !r.in && (!w || hyp(r.x - px, r.z - pz) > hyp(w.x - px, w.z - pz))) w = r;
        if (!w) break;
        roomDrop(w);
      }
      const r = roomPlan(f);
      if (!r) continue;
      ROOM.L.set(r.id, r);
      ROOM.job = { r, it: roomJob(r), t: 0, n: 0 };
    }
    const J = ROOM.job,
      a = performance.now();
    let d;
    try {
      d = J.it.next().done;
    } catch (e) {
      console.warn('room', J.r.k, J.r.id, e.message, (e.stack || '').split('\n')[1]);
      J.r.bad = 1;
      d = true;
      ROOM.stat.err = (ROOM.stat.err || 0) + 1;
    }
    const u = performance.now() - a;
    J.t += u;
    J.n++;
    ROOM.stat.worst = Math.max(ROOM.stat.worst, u);
    if (d) {
      ROOM.job = null;
      const r = J.r;
      ROOM.stat.built++;
      ROOM.stat.ms += J.t;
      if (r.bad) {
        for (const i of r.bays) RDEEP.set(i, 0);
        roomDrop(r);
        continue;
      }
      ROOM.dirty = 1;
      for (const f of ROOMHOOK.ready) f(r);
    }
  }
  if (ROOM.job && ROOM.job.r.slot) slotSend(ROOM.job.r.slot);
  let ch = false;
  for (const r of ROOM.L.values()) {
    if (!r.ready) continue;
    const w = r.keepIt || r.in ? 1 : 0;
    if (r.o !== w) {
      r.o = all ? w : w > r.o ? Math.min(1, r.o + dt / 0.45) : Math.max(0, r.o - dt / 0.35);
      const v = Math.round(r.o * 255);
      for (const i of r.bays) PLAN.open[i] = v;
      ch = true;
      if (r.o === 0 && !w) {
        roomDrop(r);
        continue;
      }
    }
    /* what cannot be seen through a closed shutter is not drawn */ const m = r.slot.m;
    m.visible = r.o > 0 && !(r.fr.sh === 1 && !r.in);
  }
  if (ch) PLAN.openT.needsUpdate = true;
  if (ROOM.dirty) {
    ROOM.dirty = 0;
    panePack();
  }
}
/* every pane of glass in every open room */
function panePack() {
  const m = ROOM.pane;
  if (!m) return;
  const A = m.geometry.attributes;
  let n = 0;
  for (const r of ROOM.L.values()) {
    if (!r.ready) continue;
    for (const p of r.panes) {
      if (n >= 420) break;
      const [x, z] = roomToWorld(r, p[0], p[2]);
      A.iP.setXYZW(n, x, r.y + p[1], z, (r.sd % 97) / 97);
      A.iQ.setXYZW(n, p[3], p[4], r.yaw + p[5], p[6]);
      A.iR.setX(n, hash(r.sd + n));
      n++;
    }
  }
  for (const k of ['iP', 'iQ', 'iR']) {
    A[k].needsUpdate = true;
  }
  m.geometry.instanceCount = n;
  m.visible = n > 0;
}
HOOK.load.push(async () => {
  RM.lv = Q.level;
  gtTexture();
  if (GT.tex) makeRoomMat();
  const g = new THREE.InstancedBufferGeometry(),
    p = new THREE.PlaneGeometry(2, 2);
  g.setAttribute('position', p.attributes.position);
  g.setIndex(p.index);
  for (const [k, n] of [
    ['iP', 4],
    ['iQ', 4],
    ['iR', 1],
  ])
    g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(420 * n), n));
  g.instanceCount = 0;
  const m = (ROOM.pane = new THREE.Mesh(g, MAT.pane || MAT.kit));
  m.frustumCulled = false;
  m.layers.set(LAYER_NOREF);
  m.matrixAutoUpdate = false;
  m.visible = false;
  m.renderOrder = 3;
  scene.add(m);
  /* one empty room stands in the scene from the start, so that its graphics program is made behind the poster (19x) and not at the first shop */ const w =
    roomSlot();
  w.g.setDrawRange(0, 0);
  ROOM.free.push(w);
});
/* while the title is on the screen: models and prints are made ready, one a frame */
let rwK = null,
  rwP = 0;
function roomWarm() {
  if (!rwK) rwK = Object.keys(GP);
  const k = rwK.pop();
  if (k) {
    skProto(k);
    return;
  }
  if (GT.tex && signFonts.ok) while (rwP < GT.L.length) if (gtPaint(GT.L[rwP++])) return;
}
HOOK.draw.push(dt => {
  const a = ATTRACT.on;
  if (a && !CHEAP) roomWarm();
  roomLight();
  roomStep(dt, a ? camera.position.x : PL.x, a ? camera.position.z : PL.z);
});
