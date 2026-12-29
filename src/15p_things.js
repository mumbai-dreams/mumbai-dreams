/* ============================================================
   15p  WHAT PEOPLE LEAVE IN THE WORLD: stalls and handcarts are solid and can be knocked over, and whoever runs or falls lets go of his load
   ============================================================ */
/* footprints in the seller's own frame, z towards the customer: [x, z, half width, half depth, height] */
const FOOTP = {
  flowbed: [
    [0, 0.64, 0.8, 0.34, 0.24],
    [0, -0.42, 0.76, 0.06, 1.3],
  ],
  shoebox: [
    [0, 0.42, 0.2, 0.13, 0.32],
    [0, 1.12, 0.17, 0.14, 0.34],
  ],
  newsbed: [[0, 0.77, 0.95, 0.45, 0.18]],
  vegbed: [[0, 0.76, 0.95, 0.44, 0.22]],
  fishbed: [
    [0, 0.63, 0.62, 0.3, 0.28],
    [0.86, 0.55, 0.22, 0.22, 0.16],
  ],
  cornfire: [
    [0, 0.48, 0.23, 0.23, 0.36],
    [0.52, 0.5, 0.22, 0.22, 0.36],
  ],
  bhelstand: [[0, 0.52, 0.32, 0.32, 1.0]],
  vadastall: [
    [0, 0.66, 0.9, 0.36, 1.0],
    [-0.87, 1.08, 0.04, 0.04, 2.1],
    [0.87, 1.08, 0.04, 0.04, 2.1],
  ],
  cococart: [[0, 0.81, 0.93, 0.47, 1.2]],
  panistall: [[0, 0.63, 0.55, 0.31, 1.2]],
  paanstall: [[0, 0.59, 0.58, 0.28, 0.95]],
  golacart: [[0, 0.67, 0.73, 0.32, 1.0]],
  canestall: [
    [0.04, 0.62, 0.42, 0.28, 1.2],
    [-0.66, 0.56, 0.17, 0.17, 1.4],
    [-0.64, 0.02, 0.22, 0.22, 0.3],
  ],
  handcart: [
    [0, -1.88, 0.58, 1.2, 1.6],
    [-0.47, -0.25, 0.05, 0.5, 0.8],
    [0.47, -0.25, 0.05, 0.5, 0.8],
  ],
};
const _fg = { x: 0, z: 0 };
/* a round body against one box of a stall: moves p out, true if they touched */
function boxPush(p, r, gx, gz, c, s, b, y) {
  if (p.y > y + b[4] - 0.1) return false;
  const dx = p.x - gx,
    dz = p.z - gz,
    lx = dx * c - dz * s - b[0],
    lz = dx * s + dz * c - b[1];
  const qx = clamp(lx, -b[2], b[2]),
    qz = clamp(lz, -b[3], b[3]);
  let nx = lx - qx,
    nz = lz - qz,
    d = nx * nx + nz * nz,
    o;
  if (d >= r * r) return false;
  if (d > 1e-8) {
    d = Math.sqrt(d);
    nx /= d;
    nz /= d;
    o = r - d;
  } else {
    const ex = b[2] - Math.abs(lx),
      ez = b[3] - Math.abs(lz);
    if (ex < ez) {
      nx = Math.sign(lx) || 1;
      nz = 0;
      o = ex + r;
    } else {
      nx = 0;
      nz = Math.sign(lz) || 1;
      o = ez + r;
    }
  }
  p.x += (nx * c + nz * s) * o;
  p.z += (-nx * s + nz * c) * o;
  return true;
}
/* every stall and moving cart near a point: f(part name, x, y, z, yaw, stall or null, cart man or null) */
function stallsNear(x, z, r, f) {
  for (const g of CROWD.goods) if (Math.abs(g.x - x) < r && Math.abs(g.z - z) < r && FOOTP[g.P]) f(g.P, g.x, g.y, g.z, g.yaw, g, null);
  for (const p of CARTS) if (Math.abs(p.x - x) < r + 2 && Math.abs(p.z - z) < r + 2) f('handcart', p.x, p.y, p.z, p.yaw, null, p);
}
const CARTS = []; /* men with carts, collected each step */
{
  const f = pushOut;
  pushOut = function (p, r) {
    let h = f(p, r);
    if (p.fix || p.cart || !(CROWD.goods.length + CARTS.length)) return h;
    stallsNear(p.x, p.z, 2.4, (P, x, y, z, yaw) => {
      const c = Math.cos(yaw),
        s = Math.sin(yaw);
      for (const b of FOOTP[P]) if (boxPush(p, r, x, z, c, s, b, y)) h = true;
    });
    return h;
  };
}

/* ---------- things that fall, roll over and lie there ---------- */
const FALLEN = [],
  REST = {},
  CLANGS = new Set(['crate', 'tins', 'kettleL', 'rack', 'pan', 'gascylG', 'wcan', 'kaman']);
/* the points of a thing at its coarsest, to find what touches the ground */
function restOf(n) {
  let r = REST[n];
  if (!r) {
    const g = new PGB(400),
      t = TH[n];
    for (g.dl = 2; g.dl >= 0 && !g.v; g.dl--) {
      g.at(0, 0, 0, 0);
      t.f(g, 'm');
      if (g.v) break;
    }
    let lo = 0,
      hi = 0,
      w = 0;
    const P = new Float32Array(g.v * 3);
    for (let i = 0; i < g.v * 3; i++) P[i] = g.p.a[i];
    for (let i = 0; i < g.v; i++) {
      lo = Math.min(lo, P[i * 3 + 1]);
      hi = Math.max(hi, P[i * 3 + 1]);
      w = Math.max(w, Math.abs(P[i * 3]), Math.abs(P[i * 3 + 2]));
    }
    r = REST[n] = { P, n: g.v, flat: w > (hi - lo) * 0.5 };
  }
  return r;
}
/* how far the lowest point lies below the origin when the thing has tipped over by o.ang towards o.dir */
function lowest(o) {
  const P = o.r.P,
    a = wrapA(o.dir - o.yaw),
    sx = Math.sin(a),
    sz = Math.cos(a),
    c = Math.cos(o.ang),
    s = Math.sin(o.ang);
  let m = 0;
  for (let i = 0; i < o.r.n; i++) {
    const y = P[i * 3 + 1] * c - (P[i * 3] * sx + P[i * 3 + 2] * sz) * s;
    if (y < m) m = y;
  }
  return m;
}
/* n = thing, tip = how far it tips over (radians) */
function letFall(n, x, y, z, yaw, vx, vy, vz, a = 16777215, b = a, tip) {
  const P = HUM.parts[n];
  if (!P || !TH[n]) return null;
  const g = groundAt(x, z, y);
  if (!(g > -1)) return null;
  /* over the water: gone */ if (FALLEN.length > 46) FALLEN.shift();
  const r = restOf(n),
    o = {
      P,
      n,
      x,
      y,
      z,
      yaw,
      vx,
      vy,
      vz,
      a,
      b,
      r,
      ang: 0,
      w: 1.5 + rng() * 3 + hyp(vx, vz) * 0.6,
      tip: tip ?? (r.flat ? rng() * 0.05 : PI / 2 - 0.06 + rng() * 0.12) /* flat things stay flat, tall ones end on their side */,
      dir: Math.atan2(vx, vz) + (rng() - 0.5),
      g,
      low: 0,
      t: 0,
      rest: 0,
    };
  FALLEN.push(o);
  return o;
}
function fallStep(dt) {
  for (let i = FALLEN.length - 1; i >= 0; i--) {
    const o = FALLEN[i];
    o.t += dt;
    if (o.rest) {
      if (o.t > 25) {
        const d = hyp(o.x - camera.position.x, o.z - camera.position.z);
        if (d > 110 || ((o.t > 100 || d > 45) && goneFrom(o.x, o.z, d))) FALLEN.splice(i, 1);
      }
      continue;
    }
    o.vy -= 9.8 * dt;
    o.x += o.vx * dt;
    o.z += o.vz * dt;
    o.y += o.vy * dt;
    const a0 = o.ang;
    o.ang = Math.min(o.tip, o.ang + o.w * dt);
    if (o.ang !== a0 || !o.low) o.low = lowest(o);
    const lie = o.g - o.low;
    if (!(o.y > lie)) {
      const v = -o.vy;
      o.y = lie;
      o.vy = v > 1.2 ? v * 0.24 : 0;
      if (v > 1.5 && !o.said) {
        o.said = 1;
        const d = hyp(o.x - PL.x, o.z - PL.z);
        if (d < 26) (CLANGS.has(o.n) ? SND.clank : SND.thud)(0.55 * (1 - d / 30));
      }
      const f = Math.exp(-5 * dt);
      o.vx *= f;
      o.vz *= f;
      if (o.ang >= o.tip && hyp(o.vx, o.vz) < 0.08 && o.vy === 0) o.rest = 1;
    }
    if (o.t > 9) {
      o.rest = 1;
      o.y = Math.min(o.y, lie);
    }
  }
}
/* turning about the level axis across the way it fell, then its own heading */
function drawFallen() {
  for (const o of FALLEN) {
    const d = hyp(o.x - camera.position.x, o.z - camera.position.z);
    if (d > 95) continue;
    const h = o.ang / 2,
      ax = Math.cos(o.dir),
      az = -Math.sin(o.dir),
      s = Math.sin(h),
      c = Math.cos(h),
      ys = Math.sin(o.yaw / 2),
      yc = Math.cos(o.yaw / 2);
    thingAt(o.P, o.x, o.y, o.z, ax * s * yc - az * s * ys, c * ys, az * s * yc + ax * s * ys, c * yc, 1, o.a, o.b);
  }
}
{
  const f = drawGoods;
  drawGoods = function () {
    f();
    if (HUM.ready) drawFallen();
  };
}
/* where a load hangs, in the bearer's own space */
const HANGS = { [RGRIP]: [-0.27, 0.92, 0.06], [LGRIP]: [0.27, 0.92, 0.06], [MIDG]: [0, 1.02, 0.28], [ONHEAD]: [0, 1.74, 0] };
const KEEPS = new Set(['shopbag', 'tote', 'books', 'case', 'tins', 'umb']); /* these stay in the hand of somebody who runs, mostly */
/* lets go of what is in the hands and on the head. all: also the bags (he has fallen) */
function spill(p, all) {
  const o = p.o;
  if (!HUM.ready || !p.wear || p.wo !== o) {
    if (o.hold && !p.fix) p.ho = null;
    return;
  }
  const s = Math.sin(p.yaw),
    c = Math.cos(p.yaw),
    gone = new Set(),
    near = hyp(p.x - camera.position.x, p.z - camera.position.z) < 80;
  for (const w of p.wear) {
    if (!w.loose || w.when) continue;
    const n = w.P.n.replace(/@[mf]$/, ''),
      t = TH[n];
    const h = t && (typeof t.at === 'number' ? HANGS[t.at] : t.at.drop);
    if (!h) continue;
    if (!all && KEEPS.has(n) && (p.id * 7 + n.length) % 10 < 7) continue;
    gone.add(n);
    if (!near) continue;
    const k = o.size || 1,
      v = p.sp || 0;
    letFall(
      t.falls || n,
      p.x + c * h[0] + s * h[2],
      p.y + h[1] * k,
      p.z - s * h[0] + c * h[2],
      p.yaw,
      s * v + (p.vx || 0) * 0.6 + (rng() - 0.5) * 1.4,
      0.4 + rng(),
      c * v + (p.vz || 0) * 0.6 + (rng() - 0.5) * 1.4,
      w.a,
      w.b,
    );
  }
  if (!gone.size) return;
  if (gone.has('umb')) {
    o.umb = null;
    p.ub = null;
  }
  if (o.g) o.g = o.g.filter(q => !gone.has(q[0]));
  o.hold = null;
  p.ho = null;
  p.wear = null;
}
{
  const f = dropOut;
  dropOut = function (p) {
    spill(p, false);
    f(p);
  };
  const g = ragStart;
  ragStart = function (c) {
    if (c !== PL.person && !c.foe && !c.cop) spill(c, true);
    g(c);
  };
  const t = topple;
  topple = function (p, a, b, c) {
    if (!p.foe && !p.cop) spill(p, true);
    t(p, a, b, c);
  };
}

/* ---------- a vehicle against a stall: slowly it is a wall, faster and it goes over ---------- */
function stallCrash(v) {
  const S = v.S,
    sp = hyp(v.vx, v.vz),
    c = Math.cos(v.yaw),
    s = Math.sin(v.yaw);
  stallsNear(v.x, v.z, S.hl + 3, (P, x, y, z, yaw, g, man) => {
    if (g && g.over) return;
    const gc = Math.cos(yaw),
      gs = Math.sin(yaw),
      b = FOOTP[P][0],
      bx = x + gc * b[0] + gs * b[1],
      bz = z - gs * b[0] + gc * b[1];
    if (Math.abs(v.y0 - y) > 1.2 || !obbObb(v.x, v.z, c, s, S.hw, S.hl, bx, bz, gc, gs, b[2], b[3])) return;
    const nx = _hit.x,
      nz = _hit.z,
      d = _hit.d;
    if (sp < 2.6) {
      v.x += nx * d;
      v.z += nz * d;
      const n = v.vx * nx + v.vz * nz;
      if (n < 0) {
        v.vx -= 1.1 * n * nx;
        v.vz -= 1.1 * n * nz;
      }
      return;
    }
    const m = P === 'cococart' || P === 'handcart' || P === 'vadastall' ? 0.82 : 0.94,
      who = man || (g && g.man);
    v.vx *= m;
    v.vz *= m;
    if (man) {
      dropOut(man);
      for (const q of CROWD.goods)
        if (hyp(q.x - x, q.z - z) < 2.6 && (q.P === 'handcart' || q.P === 'cwheel')) {
          q.over = 1;
          letFall(q.P, q.x, q.y + 0.05, q.z, q.yaw, v.vx * 0.5, 1.2, v.vz * 0.5, undefined, undefined, q.P === 'handcart' ? 0.9 : 1.5);
        }
    } else {
      g.over = 1;
      letFall(P, x, y + 0.05, z, yaw, v.vx * 0.55, 1 + sp * 0.12, v.vz * 0.55, undefined, undefined, 1.35);
      if (g.big) letFall('bigumb', x, y, z, yaw, v.vx * 0.4, 1.5, v.vz * 0.4, g.big[0], g.big[1], 1.5);
    }
    SND.crash(sat(sp / 16) * 0.7 + 0.1);
    if (v === PL.on) {
      shake(sat(sp / 18) * 0.7);
      addHeat(0.35);
      v.hp -= sp * 0.15 * tune.crash_damage;
    }
    burst('spark', bx, y + 0.6, bz, 8);
    if (who && who.mode !== 'flee' && who.st !== 'down') {
      who.mode = 'flee';
      who.fx = who.x - v.x;
      who.fz = who.z - v.z;
      who.tm = 9;
    }
    scare(x, z, 12);
  });
  for (let i = CROWD.goods.length - 1; i >= 0; i--) if (CROWD.goods[i].over) CROWD.goods.splice(i, 1);
}
HOOK.sim.push(dt => {
  CARTS.length = 0;
  for (const p of PEDS) if (p.cart && p.mode !== 'flee' && p.st !== 'down') CARTS.push(p);
  fallStep(dt);
  if (PL.on && PL.on.y0 < 3 && hyp(PL.on.vx, PL.on.vz) > 0.3 && (CROWD.goods.length || CARTS.length)) stallCrash(PL.on);
});
/* when it is quiet again a seller goes back to his wares: along the pavement, round the side of the stall and behind it; or he is simply there again when nobody looks */
let backT = 0;
HOOK.sim.push(dt => {
  if ((backT -= dt) > 0) return;
  backT = 0.6;
  const cx = camera.position.x,
    cz = camera.position.z;
  for (const g of CROWD.goods) {
    const p = g.man,
      k = g.kit;
    if (!k || g.over || !p || p.fix || p.gone || p.brain || p.st === 'down' || p.cross || p.mode === 'flee') continue;
    p.homing = true;
    if (p.mode === 'kerb') {
      if (p.kg && p.kg.go) continue;
      p.kg = null;
      p.mode = 'walk';
      p.tk = undefined;
    }
    const c = Math.cos(g.yaw),
      s = Math.sin(g.yaw),
      dx = p.x - g.x,
      dz = p.z - g.z,
      d = hyp(dx, dz),
      hid = goneFrom(g.x, g.z, hyp(g.x - cx, g.z - cz)) && goneFrom(p.x, p.z, hyp(p.x - cx, p.z - cz));
    if (!hid && d > 0.5) {
      p.lead = null;
      if (d < 6) {
        const lx = dx * c - dz * s,
          lz = dx * s + dz * c,
          w = FOOTP[g.P] ? FOOTP[g.P][0][2] + 0.45 : 1;
        let t = [0, 0];
        if (lz > 0.25) {
          const sd = lx < 0 ? -1 : 1,
            q = u => [g.x + c * u - s * 0.1, g.z - s * u - c * 0.1];
          t = Math.abs(lx) < w - 0.15 && lz > 0.25 ? [sd * w, Math.max(0.3, lz)] : [sd * w, -0.1];
          if (blockedAt(...q(sd * w), 0.2) && !blockedAt(...q(-sd * w), 0.2)) t[0] *= -1;
        }
        p.mode = 'stay';
        p.go = [g.x + c * t[0] + s * t[1], g.z - s * t[0] + c * t[1]];
        p.gt = 0;
        p.hx = p.go[0];
        p.hz = p.go[1];
        p.ky = g.yaw;
        p.tm = 4;
      } else if (p.b === g.w.b && p.w === g.w && p.tk !== undefined && p.mode === 'walk') {
        /* the shorter way round the block */ const L = g.w.L,
          t = ((g.i + 0.5) * L) / g.w.n;
        p.dir = mod(t - p.rt, L) < L / 2 ? 1 : -1;
        p.tm = 5;
        p.wsp = Math.max(p.wsp, 1.35);
      }
      continue;
    }
    if (hid) {
      p.x = g.x;
      p.z = g.z;
      p.y = CURB;
      p.yaw = g.yaw;
    }
    const o = p.o;
    o.g = k.g.slice();
    o.hold = k.hold;
    p.wear = null;
    p.act = k.act;
    p.ho = k.ho;
    p.go = null;
    p.mode = 'stay';
    p.st = k.act || 'idle';
    p.fix = 1;
    p.fled = 0;
    p.lead = p.kg = p.grp = null;
    p.onWalk = true;
    p.hx = g.x;
    p.hz = g.z;
    p.ky = g.yaw;
    p.tm = 1e9;
    p.b = g.w.b;
    p.sp = 0;
    p.occ = undefined;
    p.homing = false;
  }
});
