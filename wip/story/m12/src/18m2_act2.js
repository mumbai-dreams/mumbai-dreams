/* ============================================================
   18m2  ACT TWO, MISSIONS ELEVEN TO FIFTEEN: what they share. The missions themselves: 18m2a (M11) to 18m2e (M15).
         ACT2.frame(x, z, yaw)          metres to the left and ahead of a place, and back        ACT2.street(ax, az, bx, bz)   a street of the map as such a frame
         ACT2.mesh(n, build)            scenery that is only there while a mission needs it      ACT2.poster(w, h, px, py, draw)   a lettered board
         ACT2.sheet, ACT2.plate         boards from the common card of letters (ACT2.cell)       ACT2.fly(kind, x, y, z, vx, vy, vz)   planks, cartons, vegetables that really fly
         ACT2.empty(streets, inside)    a street without traffic, null opens it again            ACT2.weekend(1)               hardly anybody where the offices are
         ACT2.stage(o)                  the garage on an ordinary day                            ACT2.aboard(actor, vehicle, x, y, z)   somebody standing on a lorry
         pose 'grip'                    both hands on one thing: actor.g('grip', { L: () => ({ P, f, n }), R: ... })
   ============================================================ */
const ACT2 = {};

/* a place with a frame of its own: at(l, a) = l metres to the left and a metres ahead on the map, of(x, z) = the way back */
ACT2.frame = (x, z, yaw) => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return {
    x,
    z,
    yaw,
    at: (l, a) => [x + l * c + a * s, z - l * s + a * c],
    of: (X, Z) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c],
  };
};

/* a street of the map, found by where it begins and ends: its edge e, its length, and a frame that begins there and looks along it */
ACT2.street = (ax, az, bx, bz) => {
  let r = null,
    best = 80;
  for (const e of MAP.edges) {
    const p = e.p,
      n = p.length,
      k = Math.min(
        hyp(p[0] - ax, p[1] - az) + hyp(p[n - 2] - bx, p[n - 1] - bz),
        hyp(p[0] - bx, p[1] - bz) + hyp(p[n - 2] - ax, p[n - 1] - az),
      );
    if (k < best) {
      best = k;
      r = e;
    }
  }
  if (!r) {
    console.warn('act 2: no street at', ax, az);
    return { e: null, len: 100, hw: 3.9, F: ACT2.frame(ax, az, Math.atan2(bx - ax, bz - az)) };
  }
  const p = r.p,
    n = p.length,
    same = hyp(p[0] - ax, p[1] - az) < hyp(p[n - 2] - ax, p[n - 1] - az),
    [x0, z0, x1, z1] = same ? [p[0], p[1], p[n - 2], p[n - 1]] : [p[n - 2], p[n - 1], p[0], p[1]];
  return { e: r, len: r.len, hw: r.hw, F: ACT2.frame(x0, z0, Math.atan2(x1 - x0, z1 - z0)) };
};

/* ---------- scenery ---------- */
/* one mesh of kit geometry, built when it is asked for the first time. The tiny test bench has no materials and gets null */
ACT2.mesh = (n, build, o = {}) => {
  if (typeof MAT === 'undefined' || !MAT.kit || window.NANO) return null;
  const g = new GB(n);
  g.at(0, 0, 0, 0);
  build(g);
  const m = new THREE.Mesh(g.geo(), MAT.kit);
  m.castShadow = o.shadow !== false;
  m.receiveShadow = true;
  m.visible = false;
  if (!o.still) m.layers.set(LAYER_DYN);
  scene.add(m);
  return m;
};
/* one card of 1024 x 1024 for everything that is lettered: [x, y, w, h]. Painted once, and again when the letters have arrived */
ACT2.cell = {
  sign: [0, 0, 640, 352],
  back: [0, 352, 640, 352],
  names: [640, 0, 384, 512],
  film: [0, 704, 512, 320],
  slate: [512, 704, 256, 192],
  side: [768, 704, 256, 192],
  rust: [512, 896, 256, 128],
};
ACT2.paint = [];
HOOK.load.push(() => {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d'),
    draw = () => {
      for (const f of ACT2.paint)
        try {
          f(g);
        } catch (e) {
          console.warn('act 2 letters', e.message);
        }
    };
  if (!g || window.NANO) return;
  draw();
  const t = (ACT2.tex = new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  ACT2.redraw = () => {
    draw();
    t.needsUpdate = true;
  };
  /* enamel shines, paper and paint do not */
  ACT2.enamel = patch(std({ map: t, roughness: 0.32 }), 'setboard', {});
  ACT2.matt = patch(std({ map: t, roughness: 0.88, side: THREE.DoubleSide }), 'setboard', {});
  if (typeof signFonts !== 'undefined' && signFonts.p)
    signFonts.p.then(() => {
      draw();
      t.needsUpdate = true;
    });
});
/* a flat lettered board */
ACT2.sheet = (k, w, h, mat) => {
  if (!ACT2.tex) return null;
  const g = new THREE.PlaneGeometry(w, h),
    [x, y, a, b] = ACT2.cell[k],
    u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, (x + 1.5 + u.getX(i) * (a - 3)) / 1024, 1 - (y + 1.5 + (1 - u.getY(i)) * (b - 3)) / 1024);
  const m = new THREE.Mesh(g, mat || ACT2.matt);
  m.visible = false;
  m.castShadow = m.receiveShadow = true;
  m.layers.set(LAYER_DYN);
  scene.add(m);
  return m;
};
/* a board with a picture of its own: w x h metres, px x py points, draw(g, px, py). Painted when it is asked for, and once more when the letters have arrived. o.clear = the ground stays clear, o.glow = it shines by itself */
ACT2.poster = (w, h, px, py, draw, o = {}) => {
  if (typeof MAT === 'undefined' || !MAT.kit || window.NANO) return null;
  const c = document.createElement('canvas');
  c.width = px;
  c.height = py;
  const g = c.getContext('2d');
  if (!g) return null;
  const t = new THREE.CanvasTexture(c),
    paint = () => {
      g.clearRect(0, 0, px, py);
      try {
        draw(g, px, py);
      } catch (e) {
        console.warn('act 2 board', e.message);
      }
      t.needsUpdate = true;
    };
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  paint();
  if (typeof signFonts !== 'undefined' && signFonts.p && !signFonts.ok) signFonts.p.then(paint);
  const m = new THREE.Mesh(
    o.geo || new THREE.PlaneGeometry(w, h),
    std({
      map: t,
      roughness: o.rough ?? 0.85,
      side: o.one ? THREE.FrontSide : THREE.DoubleSide,
      transparent: !!o.clear,
      depthWrite: !o.clear,
    }),
  );
  m.visible = false;
  m.castShadow = !o.clear;
  m.receiveShadow = true;
  m.layers.set(LAYER_DYN);
  m.paint = paint;
  scene.add(m);
  return m;
};
/* a plate with a front and a back. bend = how far its ends have been bent back, in metres */
ACT2.plate = (w, h, front, back, bend = 0) => {
  if (!ACT2.tex) return null;
  const g = new THREE.BoxGeometry(w, h, 0.007, 14, 1, 1),
    u = g.attributes.uv,
    p = g.attributes.position,
    side = ['rust', 'rust', 'rust', 'rust', front, back],
    done = new Uint8Array(p.count);
  g.groups.forEach((q, f) => {
    const [x, y, a, b] = ACT2.cell[side[q.materialIndex ?? f]];
    for (let k = q.start; k < q.start + q.count; k++) {
      const i = g.index.getX(k);
      if (done[i]) continue;
      done[i] = 1;
      u.setXY(i, (x + 2 + u.getX(i) * (a - 4)) / 1024, 1 - (y + 2 + (1 - u.getY(i)) * (b - 4)) / 1024);
    }
  });
  if (bend) {
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / (w / 2);
      p.setZ(i, p.getZ(i) - bend * x * x * (x > 0 ? 1 : 0.55) + 0.012 * Math.sin(x * 9 + p.getY(i) * 14));
    }
    g.computeVertexNormals();
  }
  g.clearGroups();
  const m = new THREE.Mesh(g, ACT2.enamel);
  m.visible = false;
  m.castShadow = m.receiveShadow = true;
  m.layers.set(LAYER_DYN);
  scene.add(m);
  return m;
};

/* ---------- things that fly: planks, cartons, vegetables made of foam. They fall, bounce once or twice, and stay where they lie until ACT2.sweep() ---------- */
ACT2.bits = { L: [], m: {} };
const ACT2BITS = {
  plank: [
    70,
    g => {
      g.mat(K.wood, 0xc39a62, 0.8);
      g.box(-0.62, -0.011, -0.075, 0.62, 0.011, 0.075);
    },
  ],
  chip: [
    60,
    g => {
      g.mat(K.plaster, 0x6f8fa0, 0.9);
      g.box(-0.2, -0.008, -0.16, 0.2, 0.008, 0.16);
    },
  ],
  carton: [
    26,
    g => {
      g.mat(K.carton, 0xb98d5c, 0.9);
      g.box(-0.27, -0.21, -0.21, 0.27, 0.21, 0.21);
      g.mat(K.plain, 0xd8c49a, 0.4);
      g.box(-0.275, 0.2, -0.03, 0.275, 0.213, 0.03);
    },
  ],
  tomato: [
    44,
    g => {
      g.mat(K.plain, 0xc2311d, 0.42);
      g.ball(0, 0, 0, 0.042, 0.036, 9, 6);
      g.mat(K.plain, 0x4c7a34, 0.7);
      g.ball(0, 0.034, 0, 0.014, 0.006, 5, 2);
    },
  ],
  onion: [
    30,
    g => {
      g.mat(K.plain, 0xa8596b, 0.5);
      g.ball(0, 0, 0, 0.038, 0.036, 8, 6);
    },
  ],
  greens: [
    30,
    g => {
      g.mat(K.plain, 0x4c8036, 0.6);
      g.ball(0, 0, 0, 0.05, 0.035, 7, 5);
    },
  ],
};
ACT2.bits.need = k => {
  const B = ACT2.bits;
  if (B.m[k] !== undefined) return B.m[k];
  if (typeof MAT === 'undefined' || !MAT.kit || window.NANO) return (B.m[k] = null);
  const [n, f] = ACT2BITS[k],
    g = new GB(400);
  g.at(0, 0, 0, 0);
  f(g);
  const m = (B.m[k] = new THREE.InstancedMesh(g.geo(), MAT.kit, n));
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.castShadow = m.receiveShadow = true;
  m.count = 0;
  m.visible = false;
  m.layers.set(LAYER_DYN);
  scene.add(m);
  return m;
};
/* r = its half height when it lies, s = size */
ACT2.fly = (k, x, y, z, vx, vy, vz, s = 1) => {
  const L = ACT2.bits.L,
    [n] = ACT2BITS[k];
  if (L.reduce((a, q) => a + (q.k === k), 0) >= n) return;
  L.push({
    k,
    x,
    y,
    z,
    vx,
    vy,
    vz,
    s,
    a: fxr() * TAU,
    b: fxr() * TAU,
    c: fxr() * TAU,
    wa: (fxr() - 0.5) * 11,
    wb: (fxr() - 0.5) * 13,
    r: { plank: 0.012, chip: 0.01, carton: 0.2, tomato: 0.036, onion: 0.034, greens: 0.03 }[k] * s,
    n: 0,
    still: 0,
  });
};
ACT2.sweep = () => {
  ACT2.bits.L.length = 0;
};
HOOK.sim.push(dt => {
  for (const q of ACT2.bits.L) {
    if (q.still > 0.5) continue;
    const g = Math.max(0, groundAt(q.x, q.z, q.y + 0.3)) + q.r;
    q.vy -= 9.8 * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.z += q.vz * dt;
    q.a += q.wa * dt;
    q.b += q.wb * dt;
    if (q.y > g) continue;
    q.y = g;
    q.vy = q.n++ < 3 && q.vy < -1 ? -q.vy * 0.32 : 0;
    q.vx *= 0.62;
    q.vz *= 0.62;
    q.wa *= 0.5;
    q.wb *= 0.4;
    /* flat things end up flat */
    if (q.k === 'plank' || q.k === 'chip' || q.k === 'carton') {
      q.a = damp(q.a, Math.round(q.a / PI) * PI, 14, dt);
      q.c = damp(q.c, Math.round(q.c / PI) * PI, 14, dt);
    }
    if (hyp(q.vx, q.vz) < 0.12 && Math.abs(q.vy) < 0.1) q.still += dt;
  }
});
{
  const M = new M4(),
    E = new THREE.Euler(),
    Q_ = new THREE.Quaternion(),
    P = new V3(),
    S_ = new V3();
  HOOK.draw.push(() => {
    const B = ACT2.bits,
      n = {};
    if (!B.L.length && !B.lit) return;
    B.lit = B.L.length > 0;
    for (const q of B.L) {
      const m = B.need(q.k);
      if (!m) continue;
      E.set(q.a, q.b, q.c, 'YXZ');
      M.compose(P.set(q.x, q.y, q.z), Q_.setFromEuler(E), S_.setScalar(q.s));
      m.setMatrixAt((n[q.k] = (n[q.k] || 0) + 1) - 1, M);
    }
    for (const k in B.m) {
      const m = B.m[k];
      if (!m) continue;
      m.count = n[k] || 0;
      m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = true;
    }
  });
}

/* ---------- a street that belongs to a mission: out of all routes, and whatever drives or stands there goes, as long as the player is not looking or the picture is dark.
   E = edges of the map, inside(x, z) = is this place part of it. ACT2.empty(null) opens it again ---------- */
ACT2.empty = (E, inside) => {
  if (ACT2.shutE) for (const e of ACT2.shutE) closeStreet(e.i, false);
  for (const q of ACT2.free || []) q.taken = 0;
  ACT2.shutE = E;
  ACT2.inside = E ? inside : null;
  ACT2.free = [];
  if (E) for (const e of E) closeStreet(e.i, true);
};
/* the line on the map does not lead through such a street, only into it */
{
  const f = findRoute;
  findRoute = function (x0, z0, x1, z1, any) {
    const S = ACT2.shutE;
    if (!S || !S.length || any) return f(x0, z0, x1, z1, any);
    const was = new Map();
    for (const e of S)
      for (const n of [e.a, e.b])
        if (!was.has(n)) {
          was.set(n, OUT[n]);
          OUT[n] = OUT[n].filter(q => !S.includes(q.e));
        }
    let r = null;
    try {
      r = f(x0, z0, x1, z1, any);
    } finally {
      for (const [n, L] of was) OUT[n] = L;
    }
    return r || f(x0, z0, x1, z1, any);
  };
}
ACT2.emptyNow = all => {
  const f = ACT2.inside;
  if (!f) return;
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const v = VEHS[i];
    if (v === PL.on || v.keep || v === GAME.taxi || v.ai === 'mine' || v.owned || v.mine || v.rec !== undefined || !f(v.x, v.z)) continue;
    if (!all && hyp(v.x - PL.x, v.z - PL.z) < 130 && !unseen(v.x, v.y0 || 0, v.z)) continue;
    if (v.park) {
      v.park.live = false;
      v.park.taken = 1;
      ACT2.free.push(v.park);
    }
    v.gone = 1;
    VEHS.splice(i, 1);
  }
};
HOOK.sim.push(dt => {
  if (!ACT2.inside || (ACT2.et = (ACT2.et || 0) - dt) > 0) return;
  ACT2.et = 0.4;
  ACT2.emptyNow(GAME.fade || CINE.on);
});
/* Saturday and Sunday: where the offices are, hardly anybody walks. 0 = a day like any other again */
ACT2.weekend = on => {
  if (typeof RHYTHM === 'undefined') return;
  if (on && !ACT2.week) {
    ACT2.week = RHYTHM.office;
    RHYTHM.office = ACT2.week.map(([h, s]) => [h, s * 0.05]);
  } else if (!on && ACT2.week) {
    RHYTHM.office = ACT2.week;
    ACT2.week = null;
  }
};
TIDYUP.push(() => {
  if (ACT2.shutE) ACT2.empty(null);
  ACT2.weekend(0);
  ACT2.sweep();
});

/* both hands on a thing at once: a.g('grip', { d: 99, L: () => ({ P, f, n }), R: () => ({ P, f, n }) }). P = the place in the world, f = the way of the fingers, n = what the palm looks at */
HOOK.load.push(() => {
  if (typeof CINE === 'undefined' || !CINE.pose) return;
  CINE.pose.grip = {
    d: 1e3,
    in: 0.4,
    out: 0.4,
    pre: (c, k, q) => {
      if (q.bend && typeof bendF === 'function') bendF(q.bend * k);
    },
    post: (c, k, q) => {
      if (typeof handAt !== 'function') return;
      for (const l of [true, false]) {
        const h = (l ? q.L : q.R) && (l ? q.L : q.R)();
        if (h) handAt(c, l, h.P, h.f, h.n, h.pole || [l ? 0.8 : -0.8, -0.7, -0.3], k, h.cu ?? 0.35, h.gap || 0);
      }
    },
  };
});

/* the garage on an ordinary day of act two: light, both shutters up, old Rustom in the scene and not beside it. o = what is different */
ACT2.stage = o => GRJ.set(Object.assign({ power: 1, comp: 1, rustom: 0, scoot: 0, farewell: 0, rec: 0, sh0: 1, sh1: 1 }, o));
/* somebody of the cast on the back of a lorry: x left, y up, z ahead of its middle, yaw against its own */
ACT2.aboard = (a, v, x, y, z, yaw = 0) => {
  a.bed = { v, x, y, z, yaw };
  a.path = null;
  a.seat = null;
  a.p.hold = a.p.keep = true;
  a.p.brain = (p, dt) => {
    const s = a.bed,
      w = s && s.v;
    if (!w || w.gone) return;
    const q = toWorld(w, s.x, s.z);
    p.x = q[0];
    p.z = q[1];
    p.y = (w.y ?? w.y0 ?? 0) + s.y;
    p.yaw = w.yaw + s.yaw;
    p.rootQ.setFromAxisAngle(YAX, p.yaw);
    p.st = 'idle';
    p.sp = 0;
    a.st = 'idle';
    a.v = 0;
    a.t += dt;
  };
  return a;
};
/* and down again */
ACT2.ashore = (a, x, z, yaw) => {
  a.bed = null;
  a.p.brain = CINE.on ? actBrain : idleBrain;
  a.p.y = Math.max(0, groundAt(x, z, 0.5));
  a.put(x, z, yaw);
  return a;
};
