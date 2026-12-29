/* ============================================================
   12c  DAMAGE: dents, scraped paint, broken glass and lamps, loose and lost parts, steam, smoke, fire and the burnt shell
        hurtVehicle(v, x, y, z, nx, nz, power, src)   a blow, from collisions, bat or fist
        vehicleWear(v, dt)                            every frame for vehicles near the player
        mendVehicle(v)                                good as new
        The metal bends in the vertex shader (VDMG in 04b): each damaged vehicle owns one row of a small float texture
        texel 0..15 eight blows [x y z reach][force xyz, depth] | 16 lamps out, burnt, soot, lost parts | 17 18 bumpers 19 bonnet 20 boot 21 22 doors 24 roof sign [angle, hinge] | 23 panes, two bits each | 25..28 where a screen cracked [xyz, pane]
   ============================================================ */
const DM = { d: null, tex: null, free: [], own: new Map(), dirty: false, meta: {}, part: {}, bits: [], im: null, junk: [], t: 0, hm: 0 };
const DMN = 8,
  PANES = 48,
  STIFF = {
    taxi: 1,
    auto: 1.25,
    bus: 0.55,
    hatch: 1.08,
    sedan: 1,
    suv: 0.85,
    police: 0.82,
    tempo: 0.9,
    bike: 0.8,
    scooter: 0.9,
    truck: 0.55,
    tanker: 0.5,
    trike: 1.2,
    delivery: 0.8,
    ambulance: 0.85,
    luxe: 0.92,
    handcart: 1,
  };
/* the hand-over between blows and looks: front / rear / left / right crush before a part gives way, in metres */
const GIVE = { bumpHang: 0.085, bumpDrop: 0.24, bonnet: 0.1, boot: 0.11, door: 0.1, plate: 0.11, mirror: 0.55, wheel: 0.55 };
function dmInit() {
  DM.d = new Float32Array(DMG_W * DMG_ROWS * 4);
  const t = (DM.tex = new THREE.DataTexture(DM.d, DMG_W, DMG_ROWS, THREE.RGBAFormat, THREE.FloatType));
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  DMGT.value = t;
  for (let i = DMG_ROWS - 1; i > 0; i--) DM.free.push(i);
  /* drawn once out of sight, so their shaders are built while loading and not in the middle of the first crash */ DM.warm = 5;
  dmChip([0, -400, 0], [0, 0, 0], [0.5, 0.6, 0.57], 0.01, 0.9);
  DM.bits[0].life = 1;
  DM.bits[0].on = true;
  dmBits();
  dmFlame(0, -400, 0, 0.1, 1);
}
/* bits of glass, lamp and paint: one instanced draw, only when some are lying about */
const BITS = 420;
function dmBits() {
  if (DM.im) return DM.im;
  const g = new THREE.BoxGeometry(1, 1, 1),
    m = patch(std({ roughness: 0.16, envMapIntensity: 1.3 }), 'shard', { rough: 'roughnessFactor=vColor.g>.32?.10:.45;' });
  PROBE.mats.push(m);
  if (PROBE.out) m.envMap = PROBE.out.texture;
  const im = (DM.im = new THREE.InstancedMesh(g, m, BITS));
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(BITS * 3), 3);
  im.instanceColor.setUsage(THREE.DynamicDrawUsage);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.frustumCulled = false;
  im.castShadow = false;
  im.receiveShadow = true;
  im.count = 0;
  im.layers.set(LAYER_DYN);
  scene.add(im);
  return im;
}
/* what a type is made of: points on its skin to land blows on, its panes and its lamps. Read once from the near model */
function dmMeta(type) {
  let M = DM.meta[type];
  if (M) return M;
  const T = VR.types[type],
    g = T.near.body.m.geometry,
    p = g.attributes.position.array,
    s = g.attributes.aSrf.array,
    t = g.attributes.aTex.array,
    n = p.length / 3,
    sk = [],
    hull = [];
  for (let i = 0; i < n; i++) if (s[i * 4 + 3] >= 120 || (t[i * 4 + 3] & 15) !== 0) hull.push(i);
  /* about fifteen hundred points: the buses have few corners, there every one counts */ for (
    let q = 0, st = clamp((hull.length / 1500) | 0, 1, 5);
    q < hull.length;
    q += st
  ) {
    const i = hull[q] * 3;
    sk.push(p[i], p[i + 1], p[i + 2]);
  }
  for (const w of (VEH[type] && VEH[type].with) || []) {
    /* body or tank on the chassis, luggage on the roof, can be hit as well. Seats inside cannot */ if (w.inside) continue;
    const q = VR.types[w.p || w].near.body.m.geometry.attributes.position.array,
      [ox, oy, oz] = w.p ? w.at : [0, 0, 0];
    for (let i = 0; i < q.length; i += 24) sk.push(q[i] + ox, q[i + 1] + oy, q[i + 2] + oz);
  }
  M = DM.meta[type] = { skin: Float32Array.from(sk), panes: [], box: g.boundingBox || (g.computeBoundingBox(), g.boundingBox) };
  const G = T.near.glass && T.near.glass.m.geometry;
  if (G) {
    const gp = G.attributes.position.array,
      gt = G.attributes.aTex.array,
      gn = G.attributes.normal.array,
      ix = G.index.array,
      P = {};
    for (let i = 0; i < gp.length / 3; i++) {
      if ((gt[i * 4 + 1] & 7) !== 5) continue;
      const k = gt[i * 4 + 2];
      if (!k || k > PANES) continue;
      const o = P[k] || (P[k] = { k, pts: [], n: [0, 0, 0], a: 0 });
      o.pts.push(gp[i * 3], gp[i * 3 + 1], gp[i * 3 + 2]);
      for (let c = 0; c < 3; c++) o.n[c] += gn[i * 4 + c];
    }
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i],
        o = P[gt[a * 4 + 2]];
      if (!o || (gt[a * 4 + 1] & 7) !== 5) continue;
      const b = ix[i + 1] * 3,
        c = ix[i + 2] * 3,
        A = a * 3,
        ux = gp[b] - gp[A],
        uy = gp[b + 1] - gp[A + 1],
        uz = gp[b + 2] - gp[A + 2],
        vx = gp[c] - gp[A],
        vy = gp[c + 1] - gp[A + 1],
        vz = gp[c + 2] - gp[A + 2];
      o.a += 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    }
    for (const o of Object.values(P)) {
      const l = Math.hypot(...o.n) || 1;
      o.n = o.n.map(v => v / l);
      /* a windscreen is laminated: it holds together */ o.lam = o.n[2] > 0.3;
      M.panes.push(o);
    }
  }
  return M;
}
function dmOf(v) {
  if (v.dm) return v.dm;
  if (!DM.free.length) dmSweep(true);
  const row = DM.free.pop() || 0;
  const m = (v.dm = {
    row,
    n: 0,
    hit: [],
    pane: new Uint8Array(PANES),
    lamp: 0,
    gone: 0,
    burn: 0,
    soot: 0,
    fire: 0,
    ang: new Float32Array(8),
    want: new Float32Array(8),
    vel: new Float32Array(8),
    job: 0,
    piv: [],
    ck: [],
    caps: 0,
    front: 0,
    rear: 0,
    left: 0,
    right: 0,
    pitch: 0,
    roll: 0,
    last: -9,
    lp: 0,
    sm: 0,
    hang: 0,
  });
  if (row) DM.own.set(row, v);
  return m;
}
/* rows of vehicles that have left the city go back in the pool */
function dmSweep(hard) {
  for (const [row, v] of DM.own)
    if (!v.junk && !VEHS.includes(v) && v !== PL.on) {
      DM.own.delete(row);
      DM.free.push(row);
      v.dm = null;
    }
  if (hard && !DM.free.length) {
    let b = -1,
      bv = null;
    for (const [, v] of DM.own) {
      const d = v.junk ? 1e9 : hyp(v.x - PL.x, v.z - PL.z);
      if (v !== PL.on && d > b) {
        b = d;
        bv = v;
      }
    }
    if (bv) {
      bv.junk ? dmDropJunk(bv) : mendVehicle(bv);
    }
  }
}
/* write one vehicle's row */
function dmWrite(v) {
  const m = v.dm;
  if (!m || !m.row) return;
  const D = DM.d,
    o = m.row * DMG_W * 4;
  D.fill(0, o, o + DMG_W * 4);
  for (let i = 0; i < m.n; i++) {
    const h = m.hit[i],
      k = o + i * 8;
    D[k] = h.x;
    D[k + 1] = h.y;
    D[k + 2] = h.z;
    D[k + 3] = h.wide ? -h.r : h.r;
    D[k + 4] = h.dx;
    D[k + 5] = h.dy;
    D[k + 6] = h.dz;
    D[k + 7] = h.d;
  }
  D[o + 64] = m.lamp;
  D[o + 65] = m.burn;
  D[o + 66] = m.soot;
  D[o + 67] = m.gone;
  for (let i = 0; i < 8; i++) {
    const p = m.piv[i],
      k = i < 6 ? o + 68 + i * 4 : i < 7 ? o + 96 : o + 116;
    if (p) {
      D[k] = m.ang[i];
      D[k + 1] = p[0];
      D[k + 2] = p[1];
      D[k + 3] = p[2];
    }
  }
  for (let i = 0; i < PANES; i++) if (m.pane[i]) D[o + 92 + ((i / 12) | 0)] += m.pane[i] * Math.pow(4, i % 12);
  m.ck.forEach((q, i) => D.set(q, o + 100 + i * 4));
  DM.dirty = true;
}
/* the same bend as the shader, for wheels and for spawning things where the metal now is */
function dmBend(m, x, y, z, o) {
  o[0] = o[1] = o[2] = 0;
  for (let i = 0; i < m.n; i++) {
    const h = m.hit[i],
      qx = x - h.x,
      qy = y - h.y,
      qz = z - h.z,
      al = qx * h.dx + qy * h.dy + qz * h.dz,
      la = Math.hypot(qx - h.dx * al, qy - h.dy * al, qz - h.dz * al),
      L = 1 - smooth(h.r * (h.wide ? 0.6 : 0.18), h.r, la);
    if (L <= 0) continue;
    const k = L * (al < 0 ? 1 : Math.max(0, 1 - al / Math.max(h.d * 2.1, 0.16))) * h.d;
    o[0] += h.dx * k;
    o[1] += h.dy * k;
    o[2] += h.dz * k;
  }
  return o;
}
const _bd = [0, 0, 0],
  dmWorld = (v, x, y, z) => {
    const c = Math.cos(v.yaw),
      s = Math.sin(v.yaw);
    return [v.x + x * c + z * s, v.y + y, v.z - x * s + z * c];
  };
/* ---------- a blow ---------- */
/* which model a vehicle wears: a 'bus' may be the single-decker */ const vbody = v =>
    v.S && v.S.key && VR.types[v.S.key] ? v.S.key : v.type,
  TAILB = { tempo: 1, truck: 1, mini: 1, trike: 1 },
  /* where the engine sits, and steam comes from: 'front', 'back', or 'none' in an electric one */ engAt = v =>
    v.S.eng || (v.type === 'auto' || v.type === 'bus' ? 'back' : 'front');
function hurtVehicle(v, x, y, z, nx, nz, power, src = 'crash') {
  if (DMB.mute || !v || !v.S || !(power > 0) || !VR.types[v.type] || !isFinite(x + y + z + nx + nz)) return 0;
  const S = v.S,
    soft = STIFF[v.type] || 1,
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    bike = !!S.two,
    now = GU.uTime.value;
  if (src === 'crash' && power < 0.9) return 0;
  let m = v.dm;
  if (m && src === 'crash' && now - m.last < 0.1 && power < m.lp * 1.3) return 0;
  m = dmOf(v);
  m.last = now;
  m.lp = power;
  if (v.stand && power > 3) v.stand = 0;
  /* into the vehicle's own axes */ const rx = x - v.x,
    rz = z - v.z;
  let lx = clamp(rx * c - rz * s, -S.hw, S.hw),
    ly = clamp(y - (v.y0 ?? v.y), 0.18, S.h),
    lz = clamp(rx * s + rz * c, -S.hl, S.hl),
    dx = nx * c - nz * s,
    dz = nx * s + nz * c,
    dy = 0;
  const nl = hyp(dx, dz);
  if (nl < 0.05) {
    /* dropped, or something dropped on it */ dx = dz = 0;
    dy = ly > S.h * 0.5 ? -1 : 1;
  } else {
    dx /= nl;
    dz /= nl;
  }
  const M = dmMeta(vbody(v)),
    K = M.skin;
  if (src === 'body') m.bx = lx;
  if (src === 'glass') {
    /* head height, and on the side the person came from */ dmScreen(
      v,
      M,
      Math.abs(lx) < 0.05 && m.bx ? m.bx * 0.85 : lx,
      S.h > 2.1 ? Math.min(ly, 1.75) : ly,
      power,
    );
    dmWrite(v);
    return 0;
  }
  /* land on the skin: walk in along the force until something is there */ {
    const ox = lx - dx * 0.6,
      oy = ly - dy * 0.6,
      oz = lz - dz * 0.6;
    let b = 1e9,
      bi = -1;
    for (let i = 0; i < K.length; i += 3) {
      const qx = K[i] - ox,
        qy = K[i + 1] - oy,
        qz = K[i + 2] - oz,
        al = qx * dx + qy * dy + qz * dz;
      if (al < 0) continue;
      const pe = qx * qx + qy * qy + qz * qz - al * al,
        w = pe * 5 + al * 0.8;
      if (w < b) {
        b = w;
        bi = i;
      }
    }
    if (bi >= 0) {
      lx = K[bi];
      ly = K[bi + 1];
      lz = K[bi + 2];
    }
  }
  /* how deep, how wide */ let d,
    r,
    cap,
    wide = false;
  const long = Math.abs(dz) > 0.7;
  if (src === 'bat') {
    d = power * 0.0115 * Math.min(1.25, soft + 0.15);
    r = 0.25;
    cap = 0.12;
  } else if (src === 'fist') {
    d = power * 0.007 * soft;
    r = 0.13;
    cap = 0.03;
  } else if (src === 'body') {
    d = Math.max(0.006, (power - 1.5) * 0.012) * soft;
    r = 0.36;
    cap = 0.075;
  } else if (src === 'fall') {
    d = Math.max(0, power - 1.5) * 0.014 * soft;
    r = 0.75;
    cap = 0.2;
    wide = true;
  } else {
    d = Math.max(0.004, (power - 1.0) * 0.0205) * soft;
    const off = Math.abs(lx) / S.hw;
    r = long ? S.hw * lerp(1.55, 1.0, sat(off * 1.4)) + d * 0.4 : 0.45 + d * 1.6;
    cap = (long ? 0.5 : 0.26) * (v.type === 'bus' || v.type === 'truck' ? 0.8 : 1);
    wide = true;
  }
  if (bike) {
    d *= 0.5;
    r = Math.min(r, 0.34);
    cap = Math.min(cap, 0.13);
  }
  /* near an older dent: deepen that one */ let h = null,
    bq = 1e9;
  for (const q of m.hit) {
    const e = hyp(q.x - lx, q.y - ly, q.z - lz);
    if (q.dx * dx + q.dy * dy + q.dz * dz > 0.55 && e < (q.r + r) * (src === 'crash' ? 0.42 : 0.34) && e < bq) {
      bq = e;
      h = q;
    }
  }
  const d0 = h ? h.d : 0;
  if (h) {
    const k = (d / (d + h.d + 1e-4)) * 0.5;
    h.x += (lx - h.x) * k;
    h.y += (ly - h.y) * k;
    h.z += (lz - h.z) * k;
    h.r = Math.max(h.r, lerp(h.r, r, 0.5));
    h.d = Math.max(h.d, Math.min(Math.max(cap, h.d), Math.sqrt(h.d * h.d + d * d * 1.4)));
    h.wide = h.wide || wide;
  } else {
    h = { x: lx, y: ly, z: lz, dx, dy, dz, d: Math.min(cap, d), r, wide };
    if (m.n < DMN) {
      m.hit.push(h);
      m.n++;
    } else {
      /* full: the shallowest dent makes room */ let q = 0;
      for (let i = 1; i < m.n; i++) if (m.hit[i].d < m.hit[q].d) q = i;
      if (m.hit[q].d < h.d) m.hit[q] = h;
      else h = m.hit[q];
    }
  }
  const add = h.d - d0;
  if (dz < -0.7 * 1) m.front = Math.max(m.front, h.d);
  if (dz > 0.7) m.rear = Math.max(m.rear, h.d);
  if (dx < -0.7) m.left = Math.max(m.left, h.d);
  if (dx > 0.7) m.right = Math.max(m.right, h.d);
  if (long || Math.abs(dz) > 0.4) {
    if (dz < 0) m.front = Math.max(m.front, h.d * Math.abs(dz));
    else m.rear = Math.max(m.rear, h.d * Math.abs(dz));
  }
  dmLamps(v, lx, ly, lz, r, h.d, power, src);
  dmGlass(v, M, lx, ly, lz, r, power, src);
  if (src !== 'fist') dmParts(v, lx, ly, lz, dx, dz, h.d, power, src);
  /* the crushed corner sits lower */ if (!bike && src === 'crash') {
    const F = m.front,
      B = m.rear;
    m.pitch = clamp(F * 0.11 - B * 0.11, -0.05, 0.05);
    m.roll = clamp(m.roll + (lx > 0.2 ? -1 : lx < -0.2 ? 1 : 0) * add * 0.17, -0.06, 0.06);
  }
  /* chips of paint and lens */ if (src !== 'fist' && src !== 'body' && add > 0.004) {
    const w = dmWorld(v, lx, ly, lz),
      n = Math.min(14, (2 + power * 0.8) | 0),
      pc =
        v.type === 'taxi' || v.type === 'auto'
          ? [0.02, 0.02, 0.022]
          : v.paint && v.paint[0] > 1.5
            ? v.paint.map(q => q % 2)
            : v.paint || WHITE;
    for (let i = 0; i < n; i++)
      dmChip(
        w,
        [-nx * power * 0.16 + v.vx * 0.4, 1 + power * 0.1, -nz * power * 0.16 + v.vz * 0.4],
        i % 3 ? pc : [0.3, 0.3, 0.31],
        0.006 + 0.016 * fxr(),
        0.1 + 0.5 * fxr(),
      );
    if (power > 4) burst('spark', w[0], w[1], w[2], Math.min(16, power | 0));
  }
  if (src === 'body' && dz < -0.7 && power > 4.2 && !bike && (S.hinge || {})[3]) {
    const w = dmWorld(v, lx, 0, S.hl * 0.66);
    hurtVehicle(v, w[0], v.y0 + S.h, w[2], 0, 0, power, 'body');
  }
  if (
    !bike &&
    src === 'crash' &&
    add > 0.06 &&
    engAt(v) !== 'none' &&
    (engAt(v) === 'back' ? m.rear > 0.12 && dz > 0.4 : m.front > 0.12 && dz < -0.4)
  ) {
    m.boil = Math.max(m.boil || 0, 3 + h.d * 14);
    m.st = 0;
  }
  /* a two-wheeler with nobody on it goes over */ if (bike && src !== 'fist' && power > 3.8 && !v.driver && !m.fall) {
    m.fall = Math.abs(dx) > 0.25 ? -Math.sign(dx) : fxr() < 0.5 ? 1 : -1;
    m.fv = 0.3;
    v.stand = 0;
  }
  dmWrite(v);
  return h.d;
}
/* a person against the bodywork. 15i's ragCar() reports every touch of hip, chest or head; what it asks for is a wall-hard blow, so that is held back and each part gives once and softly instead: nose, bonnet, roof or side,
   and the windscreen stars where the head meets it. (lx, ly, lz) in the vehicle's own axes, sp = its speed */
function bodyOn(v, r, i, lx, ly, lz, sp) {
  const S = v.S,
    q = r.mk && r.mk.v === v ? r.mk : (r.mk = { v }),
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    M = dmMeta(vbody(v)),
    hit = (dx, dz, y, p, src) =>
      hurtVehicle(v, v.x + lx * c + lz * s, (v.y0 ?? v.y) + y, v.z - lx * s + lz * c, dx * c + dz * s, -dx * s + dz * c, p, src);
  /* on the glass: a star where the head meets it, nothing else */ for (const P of M.panes) {
    if (!P.lam) continue;
    if (!P.bx) {
      const b = (P.bx = [9, -9, 9, -9]);
      for (let j = 0; j < P.pts.length; j += 3) {
        b[0] = Math.min(b[0], P.pts[j]);
        b[1] = Math.max(b[1], P.pts[j]);
        b[2] = Math.min(b[2], P.pts[j + 1]);
        b[3] = Math.max(b[3], P.pts[j + 1]);
      }
    }
    const b = P.bx;
    if (lx < b[0] - 0.1 || lx > b[1] + 0.1 || ly < b[2] - 0.1 || ly > b[3] + 0.12) continue;
    let W = 0,
      z = 0;
    for (let j = 0; j < P.pts.length; j += 3) {
      const w = 1 / (1e-4 + (P.pts[j] - lx) ** 2 + (P.pts[j + 1] - ly) ** 2) ** 2;
      W += w;
      z += w * P.pts[j + 2];
    }
    z /= W;
    if (lz < z - 0.35 || lz > z + 0.5) continue;
    if (!q.g && i && sp > 8) {
      q.g = 1;
      hit(0, -1, ly, 3 + sp * 0.25, 'glass');
    }
    if (S.hl - lz > 0.45 || i) return;
  }
  const top = vehTop(v, lx, lz),
    roof = S.h - top < (S.h > 2 ? 0.5 : 0.26);
  if (S.hl - Math.abs(lz) < 0.45) {
    if (q.n) return;
    q.n = 1;
    const p = 1.5 + sp * 0.3;
    if (p > 4.2) q.b = 1;
    hit(0, -Math.sign(lz), clamp(ly, 0.45, 0.95), p, 'body');
  } else if (ly > top - 0.3) {
    const k = roof ? 'r' : 'b';
    if (q[k]) return;
    q[k] = 1;
    hit(0, 0, S.h, 1.5 + sp * 0.22, 'body');
  } else if (!q.s && sp > 6) {
    q.s = 1;
    hit(-Math.sign(lx), 0, clamp(ly, 0.45, 0.95), 1.5 + sp * 0.12, 'body');
  }
}
const DMB = { mute: 0 };
if (typeof ragCar === 'function') {
  const rc = ragCar;
  ragCar = function (r, i, v, back) {
    if (i > 2 || !v.S || v.S.two || v.S.push) return rc(r, i, v, back);
    const n = r.hits || 0,
      P = r.P,
      k = i * 3,
      vx = v.vx || 0,
      vz = v.vz || 0,
      sp = hyp(vx, vz),
      c = Math.cos(v.yaw),
      s = Math.sin(v.yaw),
      X = P[k] - (v.x - vx * back),
      Z = P[k + 2] - (v.z - vz * back),
      ly = P[k + 1] - (v.y0 ?? v.y);
    DMB.mute = 1;
    try {
      rc(r, i, v, back);
    } finally {
      DMB.mute = 0;
    }
    if ((r.hits || 0) > n && sp > 3.5) bodyOn(v, r, i, X * c - Z * s, ly, X * s + Z * c, sp);
  };
}
/* the back of a vehicle opened for loading: the lorry's, tempo's, mini's or three-wheeler's tailboard falls level, the ambulance's two doors swing wide, a car's boot lid goes up. on: 1 open, 0 shut. Gives the place behind it, [x, z], or null if there is nothing to open */
function openBack(v, on = 1) {
  const S = v && v.S,
    H = S && S.hinge;
  if (!H || v.junk || S.bus || !(H[15] || H[4])) return null;
  const m = dmOf(v),
    k = H[15] ? 7 : 3;
  if (!m.row || (m.gone >> (k === 7 ? 15 : 4)) & 1) return null;
  const p = H[k === 7 ? 15 : 4];
  m.piv[k] = p;
  m.jobK = k;
  /* hung at the bottom edge: a tailboard. Hung higher up: a lid */ m.job = on ? (k === 7 ? -1.95 : TAILB[v.type] ? -1.54 : 1.05) : 0;
  if (on && SND.door) SND.door();
  dmWrite(v);
  const w = dmWorld(v, 0, 0, -S.hl - (k === 7 ? 0.7 : 0.9));
  return [w[0], w[2]];
}
const backOpen = v => !!(v && v.dm && v.dm.job);
/* two vehicles met: a was pushed by (nx, nz) as crash() leaves it in _hit. Finds the overlap and hurts both */
function hurtBetween(a, b, power, nx = _hit.x, nz = _hit.z) {
  let X = 0,
    Z = 0,
    n = 0;
  const inside = (p, q) => {
    const c = Math.cos(p.yaw),
      s = Math.sin(p.yaw),
      C = Math.cos(q.yaw),
      Q = Math.sin(q.yaw);
    for (const i of [-1, 0, 1])
      for (const j of [-1, 0, 1]) {
        if (!i && !j) continue;
        const wx = p.x + i * p.S.hw * c + j * p.S.hl * s,
          wz = p.z - i * p.S.hw * s + j * p.S.hl * c,
          dx = wx - q.x,
          dz = wz - q.z,
          lx = dx * C - dz * Q,
          lz = dx * Q + dz * C;
        if (Math.abs(lx) < q.S.hw + 0.12 && Math.abs(lz) < q.S.hl + 0.12) {
          X += wx;
          Z += wz;
          n++;
        }
      }
  };
  inside(a, b);
  inside(b, a);
  if (!n) {
    X = (a.x + b.x) / 2;
    Z = (a.z + b.z) / 2;
    n = 1;
  }
  const y = Math.max(a.y0, b.y0) + 0.62,
    ma = a.H ? a.H.mass : 1,
    mb = b.H ? b.H.mass : 1,
    k = 2 / (ma + mb);
  hurtVehicle(a, X / n, y, Z / n, nx, nz, power * Math.min(1, 0.35 + mb * k * 0.5));
  hurtVehicle(b, X / n, y, Z / n, -nx, -nz, power * Math.min(1, 0.35 + ma * k * 0.5));
}
/* against a wall or a post: the contact is the part of the hull that faces it. (nx, nz) is the way out, as hitSolids() leaves it in _hit */
function hurtAgainst(v, nx, nz, power, y = 0.62) {
  const S = v.S,
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw),
    ax = -(nx * c - nz * s),
    az = -(nx * s + nz * c),
    q = u => (Math.abs(u) < 0.22 ? u * 1.6 : Math.sign(u) * Math.min(1, 0.35 + Math.abs(u)));
  const lx = q(ax) * S.hw * (Math.abs(az) > 0.97 ? 0.25 : 1),
    lz = q(az) * S.hl,
    w = dmWorld(v, lx, 0, lz);
  return hurtVehicle(v, w[0], v.y0 + y, w[2], nx, nz, power, 'crash');
}
/* ---------- lamps ---------- */
const lampBit = (x, z) => (z < 0 ? 2 : 0) + (x < 0 ? 1 : 0);
function dmLamps(v, x, y, z, r, d, power, src) {
  const m = v.dm,
    S = v.S,
    near = src === 'crash' ? Math.min(0.62, r * 0.75) : 0.26;
  if (d < 0.035 && src !== 'bat') return;
  for (const L of [S.head, S.tail])
    for (const h of L) {
      const e = Math.hypot(h[0] - x, (h[1] - y) * 0.6, h[2] - z);
      if (e > near + (src === 'crash' ? d : 0)) continue;
      const bits = Math.abs(h[0]) < 0.05 ? [lampBit(1, h[2]), lampBit(-1, h[2])] : [lampBit(h[0], h[2])];
      for (const b of bits) {
        if ((m.lamp >> b) & 1) continue;
        m.lamp |= 1 << b;
        const w = dmWorld(v, ...h);
        for (let i = 0; i < 9; i++)
          dmChip(
            w,
            [(fxr() - 0.5) * 2 + v.vx * 0.3, 0.6 + fxr() * 1.6, (fxr() - 0.5) * 2 + v.vz * 0.3],
            h[2] > 0 ? (i % 4 ? [0.62, 0.68, 0.68] : [0.55, 0.2, 0.02]) : [0.45, 0.02, 0.015],
            0.006 + 0.014 * fxr(),
            0.25,
          );
      }
    }
  if (S.sign && !((m.lamp >> 4) & 1) && y > S.h * 0.85 && src !== 'fist') m.lamp |= 16;
}
const lampsOut = v => !!(v.dm && ((v.dm.lamp & 3) === 3 || v.dm.burn > 0.02)),
  lampOff = (v, x, z) => {
    const l = v.dm.lamp;
    return v.dm.burn > 0.02 || (Math.abs(x) < 0.05 ? (l >> lampBit(1, z)) & 1 && (l >> lampBit(-1, z)) & 1 : (l >> lampBit(x, z)) & 1);
  };
/* ---------- glass: 1 crazed, 2 knocked out but for a jagged rim, 3 gone ---------- */
function dmGlass(v, M, x, y, z, r, power, src) {
  const m = v.dm;
  if (src === 'fist') return;
  for (const P of M.panes) {
    const k = P.k - 1;
    if (m.pane[k] > 2) continue;
    let e = 1e9;
    for (let i = 0; i < P.pts.length; i += 3) {
      const q = Math.hypot(P.pts[i] - x, P.pts[i + 1] - y, P.pts[i + 2] - z);
      if (q < e) e = q;
    }
    let to = m.pane[k];
    if (src === 'bat') {
      if (e < 0.2) to = m.pane[k] ? (P.lam && m.pane[k] < 2 && fxr() < 0.5 ? 1 : 2) : 1;
    } else {
      const w = power * (1 - e / (r + 1.05)) * (STIFF[v.type] || 1);
      if (w > (P.lam ? 6.2 : 5.0)) to = Math.max(to, 1);
      if (w > (P.lam ? 13.5 : 8.2)) to = Math.max(to, P.lam ? 2 : fxr() < 0.5 ? 3 : 2);
    }
    if (to > m.pane[k]) dmPane(v, P, to, x, y, z, power, e);
  }
}
/* the laminated screen in line with the blow: a star, a second star, and only then does it cave in */
function dmScreen(v, M, x, y, power) {
  const m = v.dm;
  let B = null,
    b = 0.45,
    z = 0;
  for (const P of M.panes) {
    if (!P.lam || P.n[2] < 0.2) continue;
    for (let i = 0; i < P.pts.length; i += 3) {
      const q = Math.hypot(P.pts[i] - x, P.pts[i + 1] - y);
      if (q < b) {
        b = q;
        B = P;
      }
    }
  }
  if (!B) return;
  let x0 = 9,
    x1 = -9,
    y0 = 9,
    y1 = -9;
  for (let i = 0; i < B.pts.length; i += 3) {
    x0 = Math.min(x0, B.pts[i]);
    x1 = Math.max(x1, B.pts[i]);
    y0 = Math.min(y0, B.pts[i + 1]);
    y1 = Math.max(y1, B.pts[i + 1]);
  }
  x = clamp(x, x0 + 0.12, x1 - 0.12);
  y = clamp(y, y0 + 0.08, y1 - 0.08);
  /* how deep the pane lies there */ let W = 0;
  for (let i = 0; i < B.pts.length; i += 3) {
    const w = 1 / (1e-4 + (B.pts[i] - x) ** 2 + (B.pts[i + 1] - y) ** 2) ** 2;
    W += w;
    z += w * B.pts[i + 2];
  }
  z /= W;
  const was = m.pane[B.k - 1];
  if (was > 1) return;
  if (was && power > 8.5) dmPane(v, B, 2, x, y, z, power, -1);
  else if (!was) dmPane(v, B, 1, x, y, z, power, -1);
  else if (m.ck.length < 4) {
    m.ck.push([x, y, z, B.k]);
    SND.glass ? SND.glass(0.4) : SND.clank && SND.clank(0.7);
  }
}
function dmPane(v, P, to, x, y, z, power, e = 9) {
  const m = v.dm,
    k = P.k - 1,
    was = m.pane[k];
  m.pane[k] = to;
  if (P.lam && !was && m.ck.length < 4) {
    /* cracks start where it was struck, or from the weakest spot when the frame twists */ let i = 0;
    if (e < 0) {
      m.ck.push([x, y, z, P.k]);
      i = -1;
    } else if (e < 0.3) {
      let b = 9;
      for (let j = 0; j < P.pts.length; j += 3) {
        const q = Math.hypot(P.pts[j] - x, P.pts[j + 1] - y, P.pts[j + 2] - z);
        if (q < b) {
          b = q;
          i = j;
        }
      }
    } else i = Math.floor((fxr() * P.pts.length) / 3) * 3;
    if (i >= 0) m.ck.push([P.pts[i], P.pts[i + 1], P.pts[i + 2], P.k]);
  }
  const n = Math.min(46, Math.round(to > 1 ? P.a * (P.lam ? 40 : 95) : 5)),
    c = P.pts.length / 3;
  for (let i = 0; i < n; i++) {
    const a = Math.floor(fxr() * c) * 3,
      b = Math.floor(fxr() * c) * 3,
      t = fxr(),
      w = dmWorld(v, lerp(P.pts[a], P.pts[b], t), lerp(P.pts[a + 1], P.pts[b + 1], t), lerp(P.pts[a + 2], P.pts[b + 2], t)),
      cy = Math.cos(v.yaw),
      sy = Math.sin(v.yaw),
      o = (fxr() < 0.7 ? 1 : -1) * (0.5 + fxr() * 1.6),
      gx = P.n[0] * cy + P.n[2] * sy,
      gz = -P.n[0] * sy + P.n[2] * cy;
    dmChip(
      w,
      [gx * o + v.vx * 0.55 + (fxr() - 0.5), 0.3 + fxr() * 1.8, gz * o + v.vz * 0.55 + (fxr() - 0.5)],
      [0.5, 0.6, 0.57],
      0.007 + 0.011 * fxr(),
      0.9,
    );
  }
  if (to > was) SND.glass ? SND.glass(sat(P.a * 2 + 0.2)) : SND.clank && SND.clank(0.9);
}
/* ---------- things that come loose ---------- */
/* hinge slots: 0 front bumper, 1 rear bumper, 2 bonnet, 3 boot, 4 left door, 5 right door */
function dmParts(v, x, y, z, dx, dz, d, power, src) {
  const m = v.dm,
    S = v.S,
    H = S.hinge || {},
    off = p => (m.gone >> p) & 1,
    side = x < 0 ? -1 : 1,
    bump = (slot, part, crush) => {
      const h = H[part];
      if (off(part) || !h || crush < GIVE.bumpHang) return;
      if (crush > GIVE.bumpDrop || (m.want[slot] && power > 6)) {
        dmLose(v, part, power);
        const pl = part + 7;
        if (v.type !== 'bus' && !off(pl) && (v.type === 'taxi' || fxr() < 0.5)) dmLose(v, pl, power * 0.6);
      } else if (!m.want[slot]) {
        m.piv[slot] = [-side * h[0], h[1], h[2]];
        m.want[slot] = -side * (0.09 + crush * 0.9 + fxr() * 0.05);
        m.hang = 0;
      }
    };
  if (dz < -0.45) {
    bump(0, 1, m.front);
    if (H[3] && m.front > GIVE.bonnet) {
      m.piv[2] = H[3];
      m.want[2] = -clamp(0.1 + (m.front - GIVE.bonnet) * 1.65, 0.1, 0.62);
    }
    if (m.front > GIVE.plate && !off(8) && fxr() < 0.55) dmLose(v, 8, power);
  }
  if (dz > 0.45) {
    bump(1, 2, m.rear);
    if (H[4] && m.rear > GIVE.boot) {
      m.piv[3] = H[4];
      m.want[3] = clamp(0.05 + (m.rear - GIVE.boot) * 1.4, 0.05, 0.4) * (TAILB[v.type] ? -2.2 : 1);
    }
    if (m.rear > GIVE.plate && !off(9) && fxr() < 0.55) dmLose(v, 9, power);
  }
  for (const [sl, part, sg, cr] of [
    [4, 12, -1, m.left],
    [5, 13, 1, m.right],
  ]) {
    const h = H[part];
    if (!h || S.doors) continue;
    const k = Math.max(cr, m.front > 0.2 && Math.sign(h[0]) === side ? m.front * 0.6 : 0);
    if (k > GIVE.door) {
      m.piv[sl] = h;
      m.want[sl] = sg * clamp(0.03 + k * 0.42, 0.03, 0.16);
    }
  }
  /* mirrors, roof sign, hub caps */ for (const [p, sg] of [
    [5, 1],
    [6, -1],
  ])
    if (!off(p) && src !== 'fist') {
      const q = dmPartBox(vbody(v), p);
      if (!q) continue;
      const e = Math.hypot(q.c[0] - x, q.c[1] - y, q.c[2] - z);
      if (
        (src === 'bat' && e < 0.34) ||
        (src === 'crash' && ((dx * sg < -0.5 && e < GIVE.mirror + power * 0.03 && power > 3) || (power > 11 && fxr() < 0.4)))
      )
        dmLose(v, p, power);
    }
  {
    const q = !off(7) && dmPartBox(vbody(v), 7);
    if (q && ((src === 'crash' && power > 6.5) || (src === 'bat' && y > S.h * 0.86)) && !m.want[6]) {
      m.piv[6] = [q.c[0], q.c[1] - q.h[1], q.c[2]];
      m.want[6] = (x < 0 ? -1 : 1) * (v.type === 'taxi' ? 0.16 + fxr() * 0.2 : 0.05 + fxr() * 0.05);
    }
  }
  if (
    !off(7) &&
    dmPartBox(vbody(v), 7) &&
    ((src === 'crash' && power > 12.5 && fxr() < 0.7) ||
      (src === 'bat' && y > S.h * 0.86 && Math.abs(m.ang[6]) > 0.02) ||
      (src === 'fall' && power > 7))
  ) {
    dmLose(v, 7, power);
    m.lamp |= 16;
  }
  /* the bag on the rack flies off */ if (
    S.carry &&
    v.freight !== -1 &&
    (S.two || S.push) &&
    src === 'crash' &&
    power > (S.two ? 5.2 : 3.4)
  ) {
    dmLose(v, 0, power * 1.4, 0, S.carry[v.freight || 0]);
    m.load = v.freight || 0;
    v.freight = -1;
  }
  if (!S.two)
    dmWheelAt(S).forEach((w, i) => {
      if ((m.caps >> i) & 1) return;
      const e = Math.hypot(w[0] - x, w[1] - z);
      if (src === 'crash' && ((e < GIVE.wheel && power > 4) || (power > 9 && fxr() < 0.22))) {
        m.caps |= 1 << i;
        dmLose(v, 11, power, i);
      }
    });
}
const dmWheelAt = S =>
  S.wheels
    ? S.wheels
    : S.three
      ? [
          [0, S.wb[0]],
          [S.tr, S.wb[1]],
          [-S.tr, S.wb[1]],
        ]
      : [
          [S.tr, S.wb[0]],
          [-S.tr, S.wb[0]],
          [S.tr, S.wb[1]],
          [-S.tr, S.wb[1]],
        ];
/* cut one loose part out of the near model: same vertices, its own list of triangles */
function dmPartBox(type, part) {
  const key = type + part;
  if (DM.part[key] !== undefined) return DM.part[key];
  const S = VEH[type],
    src = part === 11 ? (VR.wheels[S.wheel + '+'] || VR.wheels[S.wheel]).m.geometry : VR.types[type].near.body.m.geometry,
    t = src.attributes.aTex.array,
    ix = src.index.array,
    p = src.attributes.position.array,
    I = [];
  let a = [1e9, 1e9, 1e9],
    b = [-1e9, -1e9, -1e9];
  for (let i = 0; i < ix.length; i += 3)
    if ((t[ix[i] * 4 + 3] & 15) === part && (part !== 11 || p[ix[i] * 3] > 0))
      for (let k = 0; k < 3; k++) {
        const q = ix[i + k];
        I.push(q);
        for (let c = 0; c < 3; c++) {
          a[c] = Math.min(a[c], p[q * 3 + c]);
          b[c] = Math.max(b[c], p[q * 3 + c]);
        }
      }
  if (!I.length) return (DM.part[key] = null);
  return (DM.part[key] = {
    src,
    I: new src.index.array.constructor(I),
    c: a.map((v, i) => (v + b[i]) / 2),
    h: a.map((v, i) => Math.max(0.012, (b[i] - v) / 2)),
  });
}
/* the lettering of a lost plate or roof sign: its own few corners cut from the board mesh */
function dmBoard(type, part) {
  const key = 'b' + type + part;
  if (DM.part[key] !== undefined) return DM.part[key];
  const T = VR.types[type].sign;
  if (!T) return (DM.part[key] = null);
  const g = T.m.geometry,
    u = g.attributes.uv.array,
    p = g.attributes.position.array,
    I = [];
  for (let q = 0; q < u.length / 8; q++) {
    let U = 0,
      W = 0;
    for (let k = 0; k < 4; k++) {
      U += u[(q * 4 + k) * 2] / 4;
      W += (1 - u[(q * 4 + k) * 2 + 1]) / 4;
    }
    const X = U * 16,
      Y = W / AT(0, 0, 0, 64)[3],
      z = p[q * 12 + 2],
      w = X > 8 && Y > 16 && Y < 18 ? (z > 0 ? 8 : 9) : U > 0.74 && U < 0.88 && Y > 22 && Y < 23.1 ? 7 : 0;
    if (w === part) I.push(q);
  }
  if (!I.length) return (DM.part[key] = null);
  const pick = (n, k) => {
      const a = g.attributes[n].array,
        o = new Float32Array(I.length * 4 * k);
      I.forEach((q, i) => o.set(a.subarray(q * 4 * k, q * 4 * k + 4 * k), i * 4 * k));
      return o;
    },
    ix = [];
  I.forEach((_, i) => ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3));
  return (DM.part[key] = { p: pick('position', 3), n: pick('normal', 3), u: pick('uv', 2), g: pick('aGlow', 1).fill(0.05), ix });
}
const SHARED = ['position', 'normal', 'aCol', 'aSrf', 'aTex', 'aTuv'];
/* a part leaves the vehicle and becomes a thing of its own */
function dmLose(v, part, power, wheel, load) {
  /* load: the whole of what it carries comes off as one piece */
  const m = v.dm;
  if (part !== 11) {
    if ((m.gone >> part) & 1) return;
    m.gone |= 1 << part;
  }
  const q = dmPartBox(load || vbody(v), part);
  if (!q) return;
  if (DM.junk.length > 17) dmDropJunk(DM.junk[0]);
  const W = part === 11 ? dmWheelAt(v.S)[wheel] : null,
    lc = W ? [W[0] + Math.sign(W[0] || 1) * q.c[0], v.S.wr + q.c[1], W[1] + q.c[2]] : q.c,
    w = dmWorld(v, ...lc),
    out = [Math.sin(v.yaw) * Math.sign(lc[2]), Math.cos(v.yaw) * Math.sign(lc[2])],
    sd = Math.sign(lc[0]) * (part === 5 || part === 6 || part === 11 ? 1 : 0.3),
    k = 0.25 + power * 0.07;
  const g = new THREE.BufferGeometry();
  for (const n of SHARED) g.setAttribute(n, q.src.attributes[n]);
  g.setIndex(new THREE.BufferAttribute(q.I, 1));
  g.boundingSphere = new THREE.Sphere(new V3(...q.c), 3);
  const st = new THREE.InstancedBufferAttribute(new Float32Array(4), 4);
  g.setAttribute('aState', st);
  const im = new THREE.InstancedMesh(g, MAT.veh, 1);
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array((load ? v.freightC : v.paint) || WHITE), 3);
  im.frustumCulled = false;
  im.castShadow = true;
  im.receiveShadow = true;
  im.customDepthMaterial = MAT.vdepth;
  im.layers.set(LAYER_DYN);
  scene.add(im);
  let bd = null;
  const Q = part === 7 || part === 8 || part === 9 ? dmBoard(vbody(v), part) : null;
  if (Q) {
    const b = new THREE.BufferGeometry(),
      at = (n, a, k) => b.setAttribute(n, new THREE.BufferAttribute(a, k));
    at('position', Q.p, 3);
    at('normal', Q.n, 3);
    at('uv', Q.u, 2);
    at('aGlow', Q.g, 1);
    b.setIndex(Q.ix);
    const P = PLATES[v.type] || PLATES.tempo;
    b.setAttribute('aPl', new THREE.InstancedBufferAttribute(new Float32Array([P[0] + ((v.id || 0) % P[1])]), 1));
    bd = new THREE.InstancedMesh(b, MAT.vsign, 1);
    bd.frustumCulled = false;
    bd.receiveShadow = true;
    bd.layers.set(LAYER_DYN);
    scene.add(bd);
  }
  const J = {
    bd,
    junk: 1,
    im,
    st,
    type: v.type,
    x: w[0],
    y: w[1],
    z: w[2],
    vx: v.vx * 0.6 + out[0] * k * 0.5 + Math.cos(v.yaw) * sd * k,
    vy: 0.8 + power * 0.1 + fxr(),
    vz: v.vz * 0.6 + out[1] * k * 0.5 - Math.sin(v.yaw) * sd * k,
    q: new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), v.yaw + (W && W[0] < 0 ? PI : 0)),
    w: new V3((fxr() - 0.5) * 7, (fxr() - 0.5) * 5, (fxr() - 0.5) * 7),
    c: q.c,
    h: q.h,
    t: 0,
    life: 45,
    rest: 0,
    lf: lifeOf(v),
    roll: part === 11,
  };
  /* it keeps the dents it left with */ if (part !== 11 && DM.free.length) {
    J.dm = {
      row: DM.free.pop(),
      n: m.n,
      hit: m.hit.map(h => Object.assign({}, h)),
      pane: m.pane,
      lamp: 31,
      gone: 0,
      burn: m.burn,
      soot: m.soot,
      ang: [],
      piv: [],
      ck: [],
    };
    DM.own.set(J.dm.row, J);
    dmWrite(J);
  }
  DM.junk.push(J);
}
function dmDropJunk(J) {
  const i = DM.junk.indexOf(J);
  if (i >= 0) DM.junk.splice(i, 1);
  scene.remove(J.im);
  /* the vertices belong to the vehicle's own model: let go of them before clearing away */ for (const n of SHARED)
    J.im.geometry.deleteAttribute(n);
  J.im.geometry.dispose();
  J.im.dispose();
  if (J.bd) {
    scene.remove(J.bd);
    J.bd.geometry.dispose();
    J.bd.dispose();
  }
  if (J.dm) {
    DM.own.delete(J.dm.row);
    DM.free.push(J.dm.row);
    J.dm = null;
  }
}
/* ---------- loose bits: a cube with a speed ---------- */
function dmChip(w, vel, col, size, flat) {
  const B = DM.bits;
  let b;
  if (B.length < BITS) B.push((b = {}));
  else {
    DM.hm = (DM.hm + 1) % BITS;
    b = B[DM.hm];
  }
  b.x = w[0];
  b.y = w[1];
  b.z = w[2];
  b.vx = vel[0] + (fxr() - 0.5) * 0.8;
  b.vy = vel[1];
  b.vz = vel[2] + (fxr() - 0.5) * 0.8;
  b.s = size;
  b.f = flat;
  b.c = col;
  b.t = 0;
  b.life = 16 + fxr() * 14;
  b.a = fxr() * TAU;
  b.b = fxr() * TAU;
  b.w = (fxr() - 0.5) * 26;
  b.on = false;
  b.g = null;
}
const _jm = new M4(),
  _jq = new THREE.Quaternion(),
  _jv = new V3(),
  _jp = new V3(),
  _j1 = new V3(1, 1, 1),
  _js = new V3();
/* called from vrEnd(): move the junk, spring the hinges, send changed rows to the card */
function dmTick() {
  const t = GU.uTime.value,
    dt = Math.min(0.05, Math.max(0, t - DM.t));
  DM.t = t;
  dmFlameTick(dt);
  if (DM.bits.length || DM.im) {
    const im = dmBits(),
      A = im.instanceMatrix.array;
    let n = 0;
    for (let i = DM.bits.length - 1; i >= 0; i--) {
      const b = DM.bits[i];
      b.t += dt;
      if (b.t > b.life) {
        DM.bits[i] = DM.bits[DM.bits.length - 1];
        DM.bits.pop();
        continue;
      }
      if (!b.on) {
        b.vy -= 9.8 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        b.a += b.w * dt;
        b.b += b.w * 0.7 * dt;
        if (b.g === null) b.g = groundAt(b.x, b.z, b.y);
        if (b.y < b.g + b.s * 0.5) {
          b.y = b.g + b.s * 0.5;
          if (b.vy < -1.2) {
            b.vy *= -0.32;
            b.vx *= 0.55;
            b.vz *= 0.55;
            b.w *= 0.5;
            b.g = groundAt(b.x, b.z, b.y + 0.2);
          } else {
            b.on = true;
            b.a = b.f < 0.6 ? 0 : (Math.round(b.a / (PI / 2)) * PI) / 2;
          }
        }
      }
      const k = b.s * Math.min(1, (b.life - b.t) * 0.7),
        cx = Math.cos(b.a),
        sx = Math.sin(b.a),
        cy = Math.cos(b.b),
        sy = Math.sin(b.b),
        j = n++ * 16,
        kf = k * (b.f < 0.6 ? b.f * 0.5 : 0.8);
      A[j] = cy * k;
      A[j + 1] = 0;
      A[j + 2] = -sy * k;
      A[j + 3] = 0;
      A[j + 4] = sy * sx * kf;
      A[j + 5] = cx * kf;
      A[j + 6] = cy * sx * kf;
      A[j + 7] = 0;
      A[j + 8] = sy * cx * k;
      A[j + 9] = -sx * k;
      A[j + 10] = cy * cx * k;
      A[j + 11] = 0;
      A[j + 12] = b.x;
      A[j + 13] = b.y;
      A[j + 14] = b.z;
      A[j + 15] = 1;
      im.instanceColor.setXYZ(n - 1, b.c[0], b.c[1], b.c[2]);
    }
    im.count = n;
    im.visible = n > 0;
    im.instanceMatrix.needsUpdate = true;
    im.instanceColor.needsUpdate = true;
  }
  for (let i = DM.junk.length - 1; i >= 0; i--) {
    const J = DM.junk[i];
    J.t += dt;
    if (J.t > J.life || hyp(J.x - camera.position.x, J.z - camera.position.z) > 170) {
      dmDropJunk(J);
      continue;
    }
    if (J.rest < 0.5) dmFall(J, dt);
    _jv.set(-J.c[0], -J.c[1], -J.c[2]).applyQuaternion(J.q);
    _jm.compose(_jp.set(J.x + _jv.x, J.y + _jv.y, J.z + _jv.z), J.q, _j1);
    J.im.instanceMatrix.array.set(_jm.elements);
    J.im.instanceMatrix.needsUpdate = true;
    if (J.bd) {
      J.bd.instanceMatrix.array.set(_jm.elements);
      J.bd.instanceMatrix.needsUpdate = true;
    }
    J.st.setXYZW(0, 0, 0, J.lf, 2 * (J.dm ? J.dm.row : 0));
    J.st.needsUpdate = true;
  }
  /* hinges swing like something with weight on them */ for (const [, v] of DM.own) {
    const m = v.dm;
    if (!m || v.junk) continue;
    let ch = false;
    if (v.S.two) {
      if (v.driver) {
        m.fall = 0;
        m.roll = damp(m.roll, 0, 6, dt);
      } else if (m.fall) {
        m.fv += dt * 7 * (0.15 + Math.abs(m.roll));
        m.roll = clamp(m.roll + m.fall * m.fv * dt, -1.27, 1.27);
        if (Math.abs(m.roll) > 1.26 && !m.lie) {
          m.lie = 1;
          SND.clank && SND.clank(0.6);
        }
      }
    }
    for (let k = 0; k < 8; k++) {
      if (!m.piv[k]) continue;
      if (k === m.jobK && (m.job || Math.abs(m.ang[k] - m.want[k]) > 0.02)) {
        /* opened by hand: it swings at the pace of an arm, and a tailboard drops the last bit */ const to = m.job || m.want[k],
          d = to - m.ang[k],
          q = clamp(d, -dt * (1.1 + Math.abs(m.ang[k]) * 1.3), dt * (1.1 + Math.abs(m.ang[k]) * 1.3));
        if (Math.abs(d) > 0.002) {
          m.ang[k] += q;
          m.vel[k] = 0;
          ch = true;
          if (Math.abs(d - q) < 0.002) {
            SND.clank ? SND.clank(m.job ? 0.5 : 0.35) : SND.door();
            if (!m.job) m.jobK = -1;
          }
        }
        continue;
      }
      const sp = Math.abs(v.v || 0),
        fl =
          k === 2 && m.want[2]
            ? Math.sin(t * 17 + v.id) * 0.012 * sat(sp / 12) - 0.05 * sat((sp - 9) / 14)
            : k < 2
              ? Math.sin(t * 9 + v.id) * 0.02 * sat(sp / 8)
              : 0,
        e = m.want[k] + fl - m.ang[k];
      if (Math.abs(e) > 0.0015 || Math.abs(m.vel[k]) > 0.01) {
        m.vel[k] += (e * 90 - m.vel[k] * 7) * dt;
        m.ang[k] += m.vel[k] * dt;
        ch = true;
      }
    }
    if (ch) dmWrite(v);
  }
  if (DM.dirty) {
    DM.tex.needsUpdate = true;
    DM.dirty = false;
  }
}
/* a box that falls, bounces and settles on its flattest side */
function dmFall(J, dt) {
  J.vy -= 9.8 * dt;
  J.x += J.vx * dt;
  J.y += J.vy * dt;
  J.z += J.vz * dt;
  const wl = J.w.length();
  if (wl > 0.001) {
    _jq.setFromAxisAngle(_jv.copy(J.w).multiplyScalar(1 / wl), wl * dt);
    J.q.premultiply(_jq).normalize();
  }
  _jm.makeRotationFromQuaternion(J.q);
  const e = _jm.elements,
    H = J.h,
    reach = Math.abs(e[1]) * H[0] + Math.abs(e[5]) * H[1] + Math.abs(e[9]) * H[2],
    g = groundAt(J.x, J.z, J.y);
  if (J.y - reach < g) {
    J.y = g + reach;
    if (J.vy < -0.7) {
      SND.clank && J.vy < -1.6 && SND.clank(sat(-J.vy / 9) * 0.5);
      J.vy *= -0.3;
      J.vx *= 0.72;
      J.vz *= 0.72;
      J.w.multiplyScalar(0.62);
      J.w.x += (fxr() - 0.5) * 2;
      J.w.z += (fxr() - 0.5) * 2;
    } else {
      J.vy = 0;
      const f = Math.exp(-5 * dt);
      J.vx *= f;
      J.vz *= f;
      J.w.multiplyScalar(f);
    }
    /* tip over towards the thinnest way up */ const a = H[0] < H[1] ? (H[0] < H[2] ? 0 : 2) : H[1] < H[2] ? 1 : 2,
      ux = e[a * 4],
      uy = e[a * 4 + 1],
      uz = e[a * 4 + 2],
      s = uy < 0 ? -1 : 1;
    _jv.set(-uz * s, 0, ux * s);
    const l = _jv.length();
    if (l > 0.02) {
      _jq.setFromAxisAngle(_jv.multiplyScalar(1 / l), Math.min(Math.asin(Math.min(1, l)), dt * (3 + 6 * l)));
      J.q.premultiply(_jq).normalize();
    } else if (hyp(J.vx, J.vz) < 0.06 && Math.abs(J.vy) < 0.2) J.rest += dt;
  }
}
/* ---------- flames: torn tongues of fire, one instanced draw that is only there while something burns ---------- */
const FLM = { m: null, L: [], a: null, b: null, N: 130 };
function dmFlame(x, y, z, h, life, vx = 0, vz = 0) {
  if (!FLM.m) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const k of ['a', 'b']) {
      FLM[k] = new THREE.InstancedBufferAttribute(new Float32Array(FLM.N * 4), 4);
      FLM[k].setUsage(THREE.DynamicDrawUsage);
    }
    g.setAttribute('iP', FLM.a);
    g.setAttribute('iC', FLM.b);
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      uniforms: GU,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
      vertexShader:
        'attribute vec4 iP,iC; varying vec2 vU; varying vec4 vC; void main(){ vec3 r=normalize(vec3(viewMatrix[0][0]+1e-6,0.,viewMatrix[2][0])); vec3 p=iP.xyz+r*position.x*iP.w*.72+vec3(iC.w*position.y*.25,position.y*iP.w,0.); vU=vec2(position.x+.5,position.y); vC=iC; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader:
        'varying vec2 vU; varying vec4 vC; uniform sampler2D uNoise; uniform float uTime; void main(){ float s=vC.y*7.; vec4 n=texture2D(uNoise,vec2(vU.x*.22+s,vU.y*.20-uTime*.42+s*2.3)),k=texture2D(uNoise,vec2(vU.x*.55+s*1.7,vU.y*.42-uTime*.95)); float y=vU.y,x=vU.x-.5+(n.g-.5)*.62*y,w=mix(.40,.05,pow(clamp(y,0.,1.),.8))*(.55+.9*k.g); float f=(1.-smoothstep(w*.15,w,abs(x)))*smoothstep(0.,.10,y)*(1.-smoothstep(.25,1.02,y+(k.r-.5)*.9)); f*=smoothstep(0.,.18,vC.x)*(1.-smoothstep(.45,1.,vC.x)); vec3 c=mix(vec3(.95,.10,.006),vec3(1.9,.66,.07),smoothstep(.12,.62,f)); c=mix(c,vec3(2.2,1.45,.5),smoothstep(.72,1.,f)*(1.-y)); gl_FragColor=vec4(c*f*.50,1.); }',
    });
    FLM.m = new THREE.Mesh(g, m);
    FLM.m.frustumCulled = false;
    FLM.m.renderOrder = 92;
    FLM.m.layers.set(LAYER_DYN);
    scene.add(FLM.m);
  }
  if (FLM.L.length < FLM.N) FLM.L.push({ x, y, z, h, life, vx, vz, t: 0, s: fxr(), k: (fxr() - 0.5) * h });
}
function dmFlameTick(dt) {
  if (!FLM.m) return;
  let n = 0;
  for (let i = FLM.L.length - 1; i >= 0; i--) {
    const f = FLM.L[i];
    f.t += dt;
    if (f.t > f.life) {
      FLM.L[i] = FLM.L[FLM.L.length - 1];
      FLM.L.pop();
      continue;
    }
    f.y += dt * (0.35 + 0.5 * f.t);
    f.x += f.vx * dt;
    f.z += f.vz * dt;
    FLM.a.setXYZW(n, f.x, f.y, f.z, f.h * (0.7 + (0.5 * f.t) / f.life));
    FLM.b.setXYZW(n++, f.t / f.life, f.s, 0, f.k);
  }
  FLM.m.geometry.instanceCount = n;
  FLM.m.visible = n > 0;
  FLM.a.needsUpdate = FLM.b.needsUpdate = true;
}
/* ---------- engine: steam, smoke, fire ---------- */
const PUFF = (x, y, z, vx, vy, vz, life, sz, gr, a, c, g = -0.25) => {
  if (FX.P.length < 460) FX.P.push({ x, y, z, vx, vy, vz, life, sz, gr, a, c, g, t: 0 });
};
function vehicleWear(v, dt) {
  if (!v || !v.S || v.gone) return;
  const hp = v.hp ?? 100;
  if (hp >= 45 && !(v.dm && (v.dm.fire > 0 || v.dm.burn > 0 || v.dm.hang >= 0))) return;
  const m = dmOf(v),
    S = v.S,
    sp = Math.abs(v.v || 0);
  /* a bumper that hangs scrapes the road, then lets go */ for (let k = 0; k < 2; k++)
    if (m.want[k] && !((m.gone >> (k + 1)) & 1)) {
      if (sp > 4) {
        m.hang += dt;
        if (fxr() < dt * 9) {
          const h = m.piv[k],
            w = dmWorld(v, -h[0], 0.12, h[2]);
          burst('spark', w[0], v.y0 + 0.05, w[2], 1);
        }
        if (m.hang > 6 + (v.id % 5)) {
          dmLose(v, k + 1, 2);
          m.want[k] = 0;
          dmWrite(v);
        }
      }
    }
  if (hp >= 45 && !m.fire && !m.burn && !(m.boil > 0)) return;
  /* where the engine is: at the back in an auto and a bus */ const back = engAt(v) !== 'front',
    b = back ? -1 : 1,
    ey = v.type === 'bus' ? 1.1 : S.two ? 0.62 : v.type === 'auto' ? 0.72 : Math.min(1.0, S.h * 0.62),
    ez = S.two ? 0.1 : b * S.hl * (back ? 0.96 : 0.72),
    spot = (jx, jz) => {
      const w = dmWorld(v, (fxr() - 0.5) * S.hw * jx, ey, ez + (fxr() - 0.5) * jz);
      return w;
    },
    ix = (v.vx || 0) * 0.35,
    iz = (v.vz || 0) * 0.35;
  m.sm -= dt;
  m.boil = Math.max(0, (m.boil || 0) - dt);
  if (hp > 0 && !m.fire && m.burn <= 0) {
    if (hp >= 25) m.st = (m.st || 0) + dt;
    if (m.sm > 0) return;
    if (hp >= 25 && S.eng === 'none') {
      m.sm = 0.3;
      return;
    }
    if (hp >= 25) {
      /* a burst radiator: a cloud over the bonnet that slows as it rises, is gone two metres up and goes with the wind (the one that slants the rain). After half a minute the water is out and only a wisp is left */
      const k = Math.max(hp < 45 ? 1 - smooth(6, 25, m.st) : 0, sat(m.boil / 4) * 0.9),
        w = spot(lerp(0.35, 1.0, k), lerp(0.15, 0.5, k)),
        a = 0.55 + 0.6 * (WX.rain || 0),
        q = 0.5 + fxr() * 0.5;
      m.sm = lerp(0.34, 0.052, k);
      PUFF(
        w[0],
        w[1],
        w[2],
        ix + 1.6 * a * q + (fxr() - 0.5) * 0.45,
        lerp(0.6, 0.95, k) + fxr() * 0.42,
        iz + 0.7 * a * q + (fxr() - 0.5) * 0.45,
        1.15 + fxr() * 0.75,
        lerp(0.07, 0.15, k),
        lerp(0.34, 0.7, k),
        lerp(0.1, 0.32, k),
        1.35,
        0.42,
      );
    } else {
      m.sm = lerp(0.022, 0.05, hp / 25);
      const w = spot(1, 0.5),
        g = 0.02 + fxr() * 0.07;
      PUFF(w[0], w[1], w[2], ix + (fxr() - 0.5) * 0.6, 1.2 + fxr() * 1.1, iz + (fxr() - 0.5) * 0.6, 2.0 + fxr() * 1.3, 0.24, 1.05, 0.95, g);
      if (hp < 10 && fxr() < 0.35) dmFlame(w[0], w[1] - 0.12, w[2], 0.22 + fxr() * 0.25, 0.35 + fxr() * 0.3, ix, iz);
    }
    return;
  }
  /* it went up: a ball of fire, everything loose is thrown off, then the shell burns out */ if (v.blown && !m.boom) {
    m.boom = 1;
    m.fire = 11;
    m.burn = Math.max(m.burn, 0.55);
    m.after = 0;
    for (let i = 0; i < 34; i++) {
      const w = dmWorld(v, (fxr() - 0.5) * S.hw * 2.2, S.h * (0.25 + 0.6 * fxr()), (fxr() - 0.5) * S.hl * 1.6);
      dmFlame(w[0], w[1] - 0.5, w[2], 1.1 + fxr() * 1.6, 0.5 + fxr() * 0.7, (w[0] - v.x) * 1.4, (w[2] - v.z) * 1.4);
      if (i % 2)
        PUFF(
          w[0],
          w[1] + 0.8,
          w[2],
          (w[0] - v.x) * 1.1,
          2.4 + fxr() * 2,
          (w[2] - v.z) * 1.1,
          2.6 + fxr() * 1.6,
          0.7,
          2.0,
          0.95,
          0.014 + fxr() * 0.03,
          -0.2,
        );
    }
    for (const q of [3, 4, 1, 2, 7, 5, 6, 8, 9, 12]) if (!((m.gone >> q) & 1) && fxr() < 0.75) dmLose(v, q, 13 + fxr() * 8);
    m.want.fill(0);
    if (!S.two)
      for (let i = 0; i < 4; i++)
        if (!((m.caps >> i) & 1) && dmWheelAt(S)[i]) {
          m.caps |= 1 << i;
          dmLose(v, 11, 10, i);
        }
  }
  /* dead: it burns for a while, then only smoulders */ if (!m.fire && m.burn <= 0) {
    m.fire = 9;
    v.dead = true;
    v.noEnter = true;
    m.lamp |= 31;
    m.want[2] = m.want[2] || (S.hinge && S.hinge[3] ? ((m.piv[2] = S.hinge[3]), -0.22) : 0);
    SND.crash && SND.crash(0.5);
  }
  v.lights = 0;
  v.sign = 0;
  if (m.fire > 0) {
    m.fire = Math.max(0, m.fire - dt);
    const k = Math.min(1, m.fire / 2, m.boom ? 1 : (9 - m.fire) / 1.2 + 0.15);
    m.burn = Math.min(1, m.burn + dt / 7);
    m.soot = 1;
    if (m.burn > 0.12) for (const P of dmMeta(vbody(v)).panes) if (m.pane[P.k - 1] < 3) dmPane(v, P, 3, 0, 0, 0, 0);
    dmWrite(v);
    m.fl = (m.fl || 0) + dt * 62 * k;
    while (m.fl > 1) {
      m.fl--;
      const cab = fxr() < 0.42 && m.burn > 0.22,
        w = cab ? dmWorld(v, (fxr() - 0.5) * S.hw * 1.5, S.h * 0.52, (fxr() - 0.5) * S.hl * 0.9) : spot(1.6, 1.1);
      dmFlame(
        w[0],
        w[1] - 0.15 - fxr() * 0.2,
        w[2],
        (S.two ? 0.6 : 1) * (0.45 + fxr() * (0.55 + 0.6 * k)),
        0.45 + fxr() * 0.5,
        (fxr() - 0.5) * 0.3,
        (fxr() - 0.5) * 0.3,
      );
      if (fxr() < 0.06) burst('spark', w[0], w[1] + 0.4, w[2], 1);
    }
    if (m.sm <= 0) {
      m.sm = 0.042;
      const w = spot(1.2, 0.9),
        g = 0.012 + fxr() * 0.03;
      PUFF(
        w[0],
        w[1] + 0.7,
        w[2],
        (fxr() - 0.5) * 0.6 + 0.3,
        2.0 + fxr() * 1.2,
        (fxr() - 0.5) * 0.6 + 0.1,
        3.0 + fxr() * 1.6,
        0.5,
        1.4,
        0.95,
        g,
        -0.12,
      );
    }
    if (m.fire <= 0) m.after = 25;
    return;
  }
  if (m.after > 0) {
    m.after -= dt;
    if (m.sm <= 0) {
      m.sm = lerp(0.5, 0.12, m.after / 25);
      const w = spot(1.4, 1);
      PUFF(
        w[0],
        w[1],
        w[2],
        (fxr() - 0.5) * 0.3 + 0.15,
        0.7 + fxr() * 0.5,
        (fxr() - 0.5) * 0.3,
        2.6 + fxr(),
        0.22,
        0.9,
        (0.6 * m.after) / 25 + 0.08,
        0.09,
      );
    }
  }
}
function mendVehicle(v) {
  if (!v) return;
  const m = v.dm;
  if (m && m.row) {
    const o = m.row * DMG_W * 4;
    DM.d.fill(0, o, o + DMG_W * 4);
    DM.own.delete(m.row);
    DM.free.push(m.row);
    DM.dirty = true;
  }
  if (m && (m.fire > 0 || m.burn > 0)) {
    v.dead = false;
    v.noEnter = false;
  }
  if (m && m.load !== undefined) v.freight = m.load;
  v.dm = null;
}
