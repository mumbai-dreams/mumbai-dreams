/* ============================================================
   18  GAME: police, crews and turf, fares, race, story
   ============================================================ */
const GAME = {
  on: false,
  paused: false,
  lock: 0,
  t: 0,
  sens: 1,
  hitstop: 0,
  fade: null,
  co: null,
  wait: null,
  mission: 0,
  active: null,
  done: false,
  god: false,
  stats: { fares: 0, turfs: 0 },
};
/* ---------- glowing ground markers ---------- */
const MARK = { pool: [], list: [] };
function buildMarkers() {
  const g = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true);
  g.translate(0, 0.5, 0);
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: { uC: { value: new C3() }, uNear: { value: 1 }, uTime: GU.uTime },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        vertexShader:
          'varying float vH; varying float vA; void main(){ vH=position.y; vA=atan(position.x,position.z); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:
          'uniform vec3 uC; uniform float uTime,uNear; varying float vH; varying float vA; void main(){ float h_=clamp(1.-vH,0.,1.); float a=h_*h_*.62+(1.-smoothstep(.0,.06,abs(vH-fract(uTime*.35))))*.30*h_; a*=.8+.2*sin(vA*12.+uTime*2.); gl_FragColor=vec4(uC*a*uNear,1.); }',
      }),
    );
    m.visible = false;
    m.frustumCulled = false;
    m.renderOrder = 80;
    m.layers.set(LAYER_DYN);
    scene.add(m);
    MARK.pool.push(m);
  }
}
/* marker: {x,z,r,col,icon,label,far} kept in MARK.list while needed */
const marker = (x, z, o = {}) => {
    const m = Object.assign({ x, z, r: 2.6, col: [1.5, 0.95, 0.12], icon: 'M', y: null }, o);
    MARK.list.push(m);
    return m;
  },
  unmark = m => {
    const i = MARK.list.indexOf(m);
    if (i >= 0) MARK.list.splice(i, 1);
    if (UI.routeFor === m) UI.setRoute(null);
  };
function updateMarkers() {
  let k = 0;
  for (const m of MARK.list) {
    if (m.hide) continue;
    const d = hyp(m.x - PL.x, m.z - PL.z);
    if (d > 260 || k >= MARK.pool.length) continue;
    const q = MARK.pool[k++];
    q.visible = true;
    const y = m.y ?? m.gy ?? (m.gy = Math.max(0, groundAt(m.x, m.z, 30)));
    q.position.set(m.x, y + 0.02, m.z);
    const s = m.r * (1 + 0.05 * Math.sin(GU.uTime.value * 3));
    q.scale.set(s, (d < m.r * 1.6 ? 0.9 : 1.7) + d * 0.05, s);
    q.material.uniforms.uC.value.setRGB(...m.col);
    q.material.uniforms.uNear.value = d < m.r * 1.6 ? 0.45 : 1;
  }
  for (; k < MARK.pool.length; k++) MARK.pool[k].visible = false;
}
/* point on the road next to a place, on the correct side for left-hand traffic */
function roadSpot(x, z, r = 220, cls = 5) {
  const q = nearestEdge(x, z, r, e => e.cls < cls && e.len > 18) || nearestEdge(x, z, 600, e => e.cls < 5);
  if (!q) return { x, z, yaw: 0 };
  const s = clamp(q.s, 8, Math.max(8, q.e.len - 8)),
    o = laneAt(q.e, 1, s, laneOff(q.e, nLanes(q.e) - 1), {});
  return { x: o.x, z: o.z, yaw: Math.atan2(o.dx, o.dz), e: q.e, s };
}

/* ---------- police ---------- */
const WANTED = { heat: 0, stars: 0, cool: 0, units: [], arrest: 0, spawnT: 0 };
function addHeat(x) {
  if (!GAME.on || GAME.noHeat) return;
  const a = Math.floor(WANTED.heat);
  WANTED.heat = Math.min(5.4, WANTED.heat + x * tune.police_heat);
  WANTED.cool = 0;
  const b = Math.min(5, Math.floor(WANTED.heat));
  if (b > a) {
    UI.stars(b, true);
    if (a === 0) UI.toast('Police are looking for you');
  }
}
function clearCops() {
  for (const v of WANTED.units) {
    v.keep = false;
    v.gone = true;
  }
  WANTED.units.length = 0;
  for (const p of PEDS)
    if (p.cop && p.brain) {
      p.gone = true;
      p.keep = false;
    }
  WANTED.stars = 0;
  UI.stars(0);
}
function pathDrive(v, dt, tx, tz, top, near) {
  /* steer an AI vehicle with full physics */ const da = wrapA(Math.atan2(tx - v.x, tz - v.z) - v.yaw),
    sp = Math.abs(v.v);
  v.revT = (v.revT || 0) - dt;
  if (sp < 1.1 && !near) v.stuckT = (v.stuckT || 0) + dt;
  else v.stuckT = Math.max(0, (v.stuckT || 0) - dt * 2);
  if (v.stuckT > 1.3) {
    v.stuckT = 0;
    v.revT = 1.25;
  }
  let thr = 1,
    brk = 0,
    st = clamp(da * 2.0, -1, 1);
  const lim = lerp(top, 6.5, sat((Math.abs(da) - 0.12) / 0.9));
  if (sp > lim) {
    thr = 0;
    brk = sat((sp - lim) / 5);
  }
  if (v.revT > 0) {
    thr = 0;
    brk = 1;
    st = -Math.sign(da || 1);
  }
  if (near) {
    thr = 0;
    brk = sp > 0.6 ? 1 : 0;
  }
  driveVeh(v, thr, brk, st, false, dt);
  const i = hitSolids(v);
  hitBridge(v, v.S.hw);
  settle(v, dt);
  vehiclesNear(v.x, v.z, 12, q => {
    if (q !== v && q !== PL.on) {
      const c = crash(v, q);
      if (c > 3) SND.crash(sat(c / 16) * pos2(v));
    }
  });
  return i;
}
const pos2 = v => sat(1 - hyp(v.x - PL.x, v.z - PL.z) / 90);
function followRoute(v, dt, tx, tz, top) {
  v.rT = (v.rT || 0) - dt;
  if (!v.route || v.rT < 0) {
    v.route = findRoute(v.x, v.z, tx, tz, v.ai === 'chase');
    v.rT = 2.4 + rng();
    v.ri = 0;
  }
  const P = v.route && v.route.pts;
  if (!P) return pathDrive(v, dt, tx, tz, top);
  while (v.ri < P.length - 2 && hyp(P[v.ri] - v.x, P[v.ri + 1] - v.z) < 7 + Math.abs(v.v) * 0.45) v.ri += 2;
  return pathDrive(v, dt, P[v.ri], P[v.ri + 1], top);
}
/* a jeep jammed in traffic far away comes in from another street, but never where you can see it appear */
function rejoin(v, d, dt) {
  v.lag = d > 45 && Math.abs(v.v) < 2.5 ? (v.lag || 0) + dt : Math.max(0, (v.lag || 0) - dt);
  if (v.lag < 2.4) return;
  v.lag = 1;
  for (let i = 0; i < 12; i++) {
    const a = rng() * TAU,
      r = 58 + rng() * 60,
      q = nearestEdge(PL.x + Math.sin(a) * r, PL.z + Math.cos(a) * r, 30, e => e.cls < 5 && e.len > 16);
    if (!q) continue;
    const o = edgeAt(q.e, q.s, {}),
      ex = o.x - camera.position.x,
      ez = o.z - camera.position.z,
      l = hyp(ex, ez) || 1;
    if (hyp(o.x - PL.x, o.z - PL.z) < 48 || (l < 120 && (ex * camF.x + ez * camF.z) / l > 0.3)) continue;
    let ok = true;
    vehiclesNear(o.x, o.z, 9, w => {
      if (w !== v) ok = false;
    });
    if (!ok) continue;
    const to = Math.atan2(PL.x - o.x, PL.z - o.z),
      y = Math.atan2(o.dx, o.dz);
    v.x = o.x;
    v.z = o.z;
    v.yaw = Math.abs(wrapA(to - y)) < PI / 2 ? y : wrapA(y + PI);
    v.vx = v.vz = v.v = v.w = 0;
    v.y0 = v.y = groundAt(o.x, o.z, 30);
    v.route = null;
    v.lag = 0;
    return;
  }
}
function chaseAI(v, dt) {
  const d = hyp(PL.x - v.x, PL.z - v.z),
    slow = !PL.on || Math.abs(PL.on.v) < 2.5;
  v.siren = 1;
  if (v.deployed) {
    v.vx *= 0.9;
    v.vz *= 0.9;
    v.v = 0;
    settle(v, dt);
    v.brake = 1;
    if (d > (v.dd || 34) || (PL.on && Math.abs(PL.on.v) > 7)) {
      v.deployed = false;
      v.bd = 1e9;
      for (const p of v.crew || []) {
        if (p.st !== 'down') p.gone = d > 30;
      }
      v.crew = null;
    }
    return;
  }
  /* a jeep that cannot get closer, at the edge of a square say, lets its men out to run the rest */ if (d > 60 || d < (v.bd ?? 1e9) - 1) {
    v.bd = d;
    v.bt = 0;
  } else v.bt = (v.bt || 0) + dt;
  const near = d < 13 || (d < 46 && v.bt > 3),
    same = bridgeAt(PL.x, PL.z).on === bridgeAt(v.x, v.z).on;
  if (slow && near && same && Math.abs(v.v) < 3) {
    v.deployed = true;
    v.dd = Math.max(34, d + 12);
    v.crew = [];
    for (const s of [-1, 1]) {
      const c = Math.cos(v.yaw),
        q = Math.sin(v.yaw),
        x = v.x + c * s * (v.S.hw + 0.6),
        z = v.z - q * s * (v.S.hw + 0.6),
        p = newPerson(RNG(rng() * 1e9), 'police', x, groundAt(x, z, v.y0 + 0.5), z, v.yaw);
      Object.assign(p, { cop: true, hp: 70, brain: copBrain, weapon: 'lathi', keep: true, cd: 0.6 });
      PEDS.push(p);
      v.crew.push(p);
    }
    SND.door();
    return;
  }
  if (d < 38 && same) {
    const lead = PL.on ? Math.min(1.1, d / 26) : 0;
    pathDrive(v, dt, PL.x + (PL.on ? PL.on.vx : 0) * lead, PL.z + (PL.on ? PL.on.vz : 0) * lead, slow ? 9 + d * 0.4 : 34, slow && d < 9.5);
  } else {
    rejoin(v, d, dt);
    followRoute(v, dt, PL.x, PL.z, 25 + WANTED.stars * 1.5);
  }
}
/* every blow against the player is telegraphed: the arm goes back for about a quarter of a second, then the hit lands. Hitting someone first breaks it off (hitPed) */
function startBlow(p, k) {
  const w = k === 'swing';
  p.st = k;
  p.pre = w ? 0.3 : 0.25;
  p.at = -p.pre;
  p.wind = p.pre + (w ? 0.11 : 0.15);
}
function blowStep(p, dt) {
  const a = p.wind;
  p.wind -= dt;
  if (a > 0.13 && p.wind <= 0.13) SND.whoosh(0.5);
}
function copBrain(p, dt) {
  if (p.st === 'down') {
    if (p.at > 7) ((p.gone = true), (p.keep = false));
    pedAI(p, dt);
    return;
  }
  if (p.stun > 0) {
    p.stun -= dt;
    p.x += (p.vx || 0) * dt;
    p.z += (p.vz || 0) * dt;
    return;
  }
  const dx = PL.x - p.x,
    dz = PL.z - p.z,
    d = hyp(dx, dz);
  if (WANTED.stars < 1 || d > 60) {
    p.keep = false;
    p.brain = null;
    p.mode = 'flee';
    p.fx = -dx;
    p.fz = -dz;
    p.tm = 3;
    return;
  }
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 9, dt);
  p.cd -= dt;
  if (p.rec > 0) {
    p.rec -= dt;
    return;
  }
  if (p.wind > 0) {
    blowStep(p, dt);
    if (p.wind <= 0) {
      p.rec = 0.18;
      if (d < 1.9 && !PL.on) {
        hurtPlayer(7, (dx / d) * 2, (dz / d) * 2);
        SND.punch(0.6);
      }
    }
    return;
  }
  if (d > 1.45 + (PL.on ? 1.0 : 0)) {
    p.st = 'walk';
    p.sp = damp(p.sp, 5.3, 6, dt);
    p.x += (dx / d) * p.sp * dt;
    p.z += (dz / d) * p.sp * dt;
    pushOut(p, 0.32);
    p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y)), 14, dt);
  } else {
    p.sp = 0;
    p.st = 'batidle';
    const still = PL.on ? Math.abs(PL.on.v) < 1.6 : PL.sp < 1.2 && !PL.act;
    if (still) {
      WANTED.arrest += dt * 0.75;
      if (WANTED.arrest > 1.5) busted();
    } else if (p.cd < 0 && !PL.on) {
      p.cd = 1.2 + rng() * 0.6;
      startBlow(p, 'swing');
    }
  }
}
function updatePolice(dt) {
  const s = Math.min(5, Math.floor(WANTED.heat));
  if (s !== WANTED.stars) {
    WANTED.stars = s;
    UI.stars(s);
    if (!s) {
      for (const v of WANTED.units) {
        v.keep = false;
        v.siren = 0;
        const q = nearestEdge(v.x, v.z, 60, e => e.cls < 5);
        if (q) {
          v.e = q.e;
          v.d = 1;
          v.s = q.s;
          v.k = 0;
          v.nx = nextLane(q.e, 1);
          v.off = v.tOff = laneOff(q.e, 0);
          v.ai = 'lane';
          v.fac = 0.9;
          v.v = Math.max(0, v.v);
        } else v.gone = true;
      }
      WANTED.units.length = 0;
    }
  }
  WANTED.arrest = Math.max(0, WANTED.arrest - dt * 0.4);
  if (!s) {
    WANTED.heat = Math.max(0, WANTED.heat - dt * 0.02);
    SND.siren(0);
    return;
  }
  let near = 1e9;
  WANTED.units = WANTED.units.filter(v => !v.gone && VEHS.includes(v));
  for (const v of WANTED.units) near = Math.min(near, hyp(v.x - PL.x, v.z - PL.z));
  if (near > 85) {
    WANTED.cool += dt;
    if (WANTED.cool > 7) {
      WANTED.heat -= dt * 0.16 * tune.police_forget;
    }
  } else WANTED.cool = 0;
  UI.cool(WANTED.cool > 7);
  SND.siren(sat(1.1 - near / 130), near < 25);
  WANTED.spawnT -= dt;
  const want = Math.min([0, 1, 2, 3, 4, 5][s], 3 + Q.level);
  if (WANTED.units.length < want && WANTED.spawnT < 0) {
    WANTED.spawnT = 3.2;
    for (let i = 0; i < 12; i++) {
      const a = rng() * TAU,
        r = 105 + rng() * 90,
        q = nearestEdge(PL.x + Math.sin(a) * r, PL.z + Math.cos(a) * r, 40, e => e.cls < 4 && e.len > 20);
      if (!q) continue;
      const o = edgeAt(q.e, q.s, {});
      if (hyp(o.x - PL.x, o.z - PL.z) < 85) continue;
      const v = newVeh('police', o.x, o.z, Math.atan2(o.dx, o.dz), {
        ai: 'chase',
        keep: true,
        driver: KHAKI,
        siren: 1,
        paint: srgb('#f4f6f8'),
      });
      VEHS.push(v);
      WANTED.units.push(v);
      break;
    }
  }
  for (let i = WANTED.units.length - 1; i >= 0; i--)
    if (hyp(WANTED.units[i].x - PL.x, WANTED.units[i].z - PL.z) > 330) {
      WANTED.units[i].gone = true;
      WANTED.units[i].keep = false;
    }
}

/* ---------- crews and turf ---------- */
const TURF = [
  { crew: 'Causeway Boys', dev: 'कॉजवे बॉईज', area: 'Colaba', col: '#1fa6a0', x: 420, z: 1650, a: [505, 1700] },
  { crew: 'Point Syndicate', dev: 'पॉइंट सिंडिकेट', area: 'Nariman Point', col: '#8a5bd6', x: -120, z: 800, a: [-120, 905] },
  { crew: 'Fort Fixers', dev: 'फोर्ट फिक्सर्स', area: 'Fort', col: '#6bb03a', x: 860, z: -60, a: [830, 90] },
  { crew: 'Dockyard Kings', dev: 'डॉकयार्ड किंग्स', area: 'Ballard Estate', col: '#e0632a', x: 1480, z: -170, a: [1480, -200] },
  { crew: 'Bandstand Crew', dev: 'बॅन्डस्टॅन्ड क्रू', area: 'Girgaon', col: '#d23550', x: -300, z: -1700, a: [-330, -1690] },
  { crew: 'Hilltop Club', dev: 'हिलटॉप क्लब', area: 'Malabar Hill', col: '#3f7de0', x: -2450, z: -2000, a: [-2420, -2010] },
];
const UNION = '#f5b400';
TURF.forEach((t, i) => {
  t.i = i;
  t.rgb = srgb(t.col);
  t.own = false;
  t.men = [];
});
function setupTurf() {
  for (const t of TURF) {
    const [x, z, y] = sidewalkNear(t.a[0], t.a[1], 300);
    t.ax = x;
    t.az = z;
    t.yaw = y;
    t.m = marker(x, z, {
      r: 2.4,
      icon: 'T',
      turf: t,
      col: t.own ? [1.4, 0.95, 0.1] : t.rgb.map(v => v * 1.7 + 0.06),
      label: t.crew + ' adda',
    });
  }
}
const turfAt = (x, z) => {
  let b = 1e9,
    r = null;
  for (const t of TURF) {
    const d = hyp(x - t.x, z - t.z);
    if (d < b) {
      b = d;
      r = t;
    }
  }
  return b < 1150 ? r : null;
};
const crewColor = t => (t.own ? UNION : t.col);
function makeFoe(t, x, z, o = {}) {
  const R = RNG(rng() * 1e9),
    p = newPerson(R, 'goon', x, Math.max(0, groundAt(x, z, 0.6)), z, R() * TAU);
  Object.assign(p.o, {
    shirt: t.rgb.map(v => Math.min(1, v * R.r(0.8, 1.15) + 0.02)),
    pant: R.p(PANT),
    long: false,
    mous: R.b(0.5),
    size: R.r(0.98, 1.07),
    k: 'm',
  });
  Object.assign(p, {
    foe: true,
    turf: t,
    hp: o.hp || 42,
    brain: foeBrain,
    keep: true,
    cd: R.r(0.4, 1.6),
    weapon: R.b(o.arm ?? 0.3) ? 'bat' : null,
    mad: !!o.mad,
    home: [x, z],
    side: R.b(0.5) ? 1 : -1,
    hold: false,
  });
  PEDS.push(p);
  return p;
}
function makeFriend(x, z) {
  const R = RNG(rng() * 1e9),
    p = newPerson(R, 'cabbie', x, Math.max(0, groundAt(x, z, 0.6)), z, 0);
  Object.assign(p.o, {
    shirt: srgb('#b8965a'),
    pant: R.p(PANT),
    long: false,
    k: 'm',
    mous: R.b(0.6),
    scarf: [srgb(R.p(['#2c5f8a', '#3f7a52', '#b3271f'])), srgb('#d9cfbd')],
  });
  Object.assign(p, { friend: true, hp: 130, brain: friendBrain, keep: true, cd: 1, weapon: R.b(0.4) ? 'lathi' : null, side: 1 });
  PEDS.push(p);
  return p;
}
function fighterMove(p, tx, tz, ring, sp, dt) {
  let dx = tx - p.x,
    dz = tz - p.z;
  const d = hyp(dx, dz) || 1e-3;
  dx /= d;
  dz /= d;
  let mx = 0,
    mz = 0;
  if (d > ring + 0.25) {
    mx = dx;
    mz = dz;
  } else if (d < ring - 0.35) {
    mx = -dx * 0.6;
    mz = -dz * 0.6;
  }
  if (ring > 1.7 && d < ring + 1.4) {
    mx += dz * p.side * 0.55;
    mz -= dx * p.side * 0.55;
  }
  for (const q of PEDS) {
    if (q === p || q.st === 'down' || !(q.foe || q.friend)) continue;
    const ex = p.x - q.x,
      ez = p.z - q.z,
      e = hyp(ex, ez);
    if (e < 1.05 && e > 0.01) {
      mx += (ex / e) * (1.05 - e) * 2.4;
      mz += (ez / e) * (1.05 - e) * 2.4;
    }
  }
  const m = hyp(mx, mz);
  p.sp = damp(p.sp, m > 0.1 ? sp * Math.min(1, m) : 0, 8, dt);
  if (m > 0.1) {
    p.x += (mx / m) * p.sp * dt;
    p.z += (mz / m) * p.sp * dt;
  }
  if (pushOut(p, 0.32)) p.side *= rng() < 0.05 ? -1 : 1;
  p.y = damp(p.y, Math.max(-0.2, groundAt(p.x, p.z, p.y)), 14, dt);
  p.yaw = dampA(p.yaw, Math.atan2(dx, dz), 10, dt);
  return d;
}
const clearLine = (x0, z0, x1, z1) => {
  const d = hyp(x1 - x0, z1 - z0),
    n = Math.ceil(d / 0.7);
  for (let i = 1; i < n; i++) if (distSolid(lerp(x0, x1, i / n), lerp(z0, z1, i / n), 0.3)) return false;
  return true;
};
/* a fighter who cannot find a way round the block comes in from the next corner, out of sight, so no fight is left hanging */
function unstick(p, d, dt) {
  if (p.px === undefined || hyp(p.x - p.px, p.z - p.pz) > 1.2 || d < 4.5) {
    p.px = p.x;
    p.pz = p.z;
    p.lostT = 0;
    return;
  }
  p.lostT += dt;
  if (p.lostT < 3.2) return;
  p.lostT = 0;
  for (let i = 0; i < 40; i++) {
    const a = rng() * TAU,
      r = 9 + rng() * 9,
      x = PL.x + Math.sin(a) * r,
      z = PL.z + Math.cos(a) * r;
    if (distSolid(x, z, 0.5) || groundAt(x, z, 0.5) < 0 || !LAND(x, z) || !clearLine(x, z, PL.x, PL.z)) continue;
    const ex = x - camera.position.x,
      ez = z - camera.position.z,
      l = hyp(ex, ez) || 1;
    if (i < 28 && (ex * camF.x + ez * camF.z) / l > 0.45) continue;
    p.x = x;
    p.z = z;
    p.y = Math.max(0, groundAt(x, z, 0.5));
    p.px = undefined;
    return;
  }
}
function foeBrain(p, dt) {
  if (p.st === 'down') {
    pedAI(p, dt);
    if (p.gone) p.keep = false;
    return;
  }
  if (p.stun > 0) {
    p.stun -= dt;
    p.x += (p.vx || 0) * dt;
    p.z += (p.vz || 0) * dt;
    const f = Math.exp(-6 * dt);
    p.vx *= f;
    p.vz *= f;
    pushOut(p, 0.32);
    return;
  }
  let tx = PL.x,
    tz = PL.z,
    tgt = PL,
    d = hyp(tx - p.x, tz - p.z);
  for (const q of PEDS)
    if (q.friend && q.st !== 'down') {
      const e = hyp(q.x - p.x, q.z - p.z);
      if (e < d * 0.75) {
        d = e;
        tgt = q;
        tx = q.x;
        tz = q.z;
      }
    }
  if (!p.mad) {
    p.sp = 0;
    p.st = p.id % 3 ? 'talk' : 'idle';
    if (!PL.on && d < 6.5 && CANON.corners() > 1 && !PL.dead) {
      p.mad = true;
      for (const q of PEDS) if (q.foe && q.turf === p.turf && hyp(q.x - p.x, q.z - p.z) < 16) q.mad = true;
      SND.shout(p);
    }
    return;
  }
  if (PL.on && tgt === PL) {
    if (d > 40) {
      p.mad = !!GAME.war;
      return;
    }
    fighterMove(p, tx, tz, 3.4, 3.6, dt);
    p.st = p.sp > 0.5 ? 'walk' : 'guard';
    return;
  }
  PL.fightT = Math.max(PL.fightT, d < 9 ? 2.5 : 0);
  p.cd -= dt;
  if (p.rec > 0) {
    p.rec -= dt;
    return;
  }
  if (p.wind > 0) {
    blowStep(p, dt);
    if (p.wind <= 0) {
      p.rec = 0.18;
      const e = hyp(tgt.x - p.x, tgt.z - p.z);
      if (e < (p.weapon ? 2.1 : 1.65)) {
        const dm = p.weapon ? 11 : 7;
        if (tgt === PL) {
          hurtPlayer(dm, ((PL.x - p.x) / e) * 2, ((PL.z - p.z) / e) * 2);
          SND.punch(0.7);
        } else {
          tgt.hp -= dm;
          tgt.st = tgt.hp <= 0 ? 'down' : 'hit';
          tgt.at = 0;
          tgt.stun = 0.3;
          if (tgt.hp <= 0) tgt.ko = 14;
        }
      }
    }
    return;
  }
  const token = GAME.tok === p.id || GAME.tok2 === p.id,
    ring = token ? 1.2 : 2.7;
  if (!token) {
    const free = id => !PEDS.some(q => q.id === id && q.foe && q.st !== 'down' && q.mad);
    if (free(GAME.tok)) GAME.tok = p.id;
    else if (free(GAME.tok2)) GAME.tok2 = p.id;
  }
  d = fighterMove(p, tx, tz, ring, d > 8 ? 5.2 : 3.4, dt);
  if (tgt === PL) unstick(p, d, dt);
  p.st = p.sp > 0.6 ? 'walk' : p.weapon ? 'batidle' : 'guard';
  if (token && d < 1.7 && p.cd < 0) {
    p.cd = 1.0 + rng() * 1.1;
    startBlow(p, p.weapon ? 'swing' : rng() < 0.5 ? 'punchR' : 'punchL');
    if (rng() < 0.22) SND.shout(p);
    if (rng() < 0.5) {
      GAME.tok = GAME.tok === p.id ? 0 : GAME.tok;
      GAME.tok2 = GAME.tok2 === p.id ? 0 : GAME.tok2;
    }
  }
}
function friendBrain(p, dt) {
  if (p.st === 'down') {
    p.up !== undefined || p.at > (p.ko || 6)
      ? ((p.hp = 90), (p.ko = 6), pedAI(p, dt), (p.mode = 'walk'), p.st === 'walk' && (p.st = 'idle'))
      : 0;
    return;
  }
  if (p.stun > 0) {
    p.stun -= dt;
    return;
  }
  let f = null,
    b = 16;
  for (const q of PEDS)
    if (q.foe && q.st !== 'down' && q.mad) {
      const d = hyp(q.x - p.x, q.z - p.z);
      if (d < b) {
        b = d;
        f = q;
      }
    }
  p.cd -= dt;
  if (p.wind > 0) {
    p.wind -= dt;
    if (p.wind <= 0 && p.tg && p.tg.st !== 'down' && hyp(p.tg.x - p.x, p.tg.z - p.z) < 2) {
      const e = hyp(p.tg.x - p.x, p.tg.z - p.z) || 1;
      hitPed(p.tg, p.weapon ? 14 : 9, (p.tg.x - p.x) / e, (p.tg.z - p.z) / e, 1.6, 'friend');
      SND.punch(0.4);
    }
    return;
  }
  if (f) {
    const d = fighterMove(p, f.x, f.z, 1.2, 4.2, dt);
    p.st = p.sp > 0.5 ? 'walk' : 'guard';
    if (d < 1.6 && p.cd < 0) {
      p.cd = 1.1 + rng();
      p.st = p.weapon ? 'swing' : 'punchR';
      p.at = 0;
      p.wind = 0.2;
      p.tg = f;
    }
  } else if (!PL.on) {
    const d = hyp(PL.x - p.x, PL.z - p.z);
    if (d > 3.4) fighterMove(p, PL.x, PL.z, 2.4, d > 9 ? 5.6 : 3.2, dt);
    else p.sp = damp(p.sp, 0, 8, dt);
    p.st = p.sp > 0.4 ? 'walk' : 'idle';
    if (d > 70) ((p.gone = true), (p.keep = false));
  } else {
    p.sp = 0;
    p.st = 'idle';
    if (hyp(PL.x - p.x, PL.z - p.z) > 80) ((p.gone = true), (p.keep = false));
  }
}
function onFoeDown(p) {
  GAME.foesDown = (GAME.foesDown || 0) + 1;
  PL.money += 15;
}
function spawnRing(t, x, z, n, o) {
  const out = [];
  for (let i = 0; i < n * 6 && out.length < n; i++) {
    const a = rng() * TAU,
      r = 11 + rng() * 9,
      X = x + Math.sin(a) * r,
      Z = z + Math.cos(a) * r;
    if (distSolid(X, Z, 0.4) || groundAt(X, Z, 0.5) < 0 || !LAND(X, Z) || (i < n * 4 && !clearLine(X, Z, x, z))) continue;
    out.push(makeFoe(t, X, Z, o));
  }
  return out;
}
/* a fight for one neighbourhood: three waves, stay inside the ring */
function startWar(t, defend) {
  if (GAME.war) return;
  GAME.war = { t, wave: 0, foes: [], left: 0, defend, out: 0, max: defend ? 1 : 3 };
  for (const p of PEDS)
    if (p.foe && p.turf === t) {
      p.mad = true;
      GAME.war.foes.push(p);
    }
  UI.banner(defend ? 'हल्ला!' : 'राडा!', defend ? t.crew + ' want ' + t.area + ' back' : 'Fight the ' + t.crew + ' for ' + t.area);
  SND.jingle('start');
  if ((!defend && TURF.some(q => q.own)) || (GAME.active && GAME.active.allies))
    for (let i = 0; i < 2; i++) {
      const [x, z] = sidewalkNear(PL.x + (i ? 6 : -6), PL.z + 5, 40);
      makeFriend(x + i, z);
    }
}
function updateWar(dt) {
  const w = GAME.war;
  if (!w) return;
  w.foes = w.foes.filter(p => p.st !== 'down' && PEDS.includes(p));
  const d = hyp(PL.x - w.t.ax, PL.z - w.t.az);
  if (d > 62) {
    w.out += dt;
    UI.obj('Get back to the fight  ·  ' + Math.ceil(12 - w.out) + 's');
    if (w.out > 12) return endWar(false);
  } else {
    w.out = Math.max(0, w.out - dt);
    UI.obj(
      (w.defend ? 'Defend ' : 'Wave ' + Math.max(1, w.wave) + ' of ' + w.max + '  ·  ') +
        (w.defend ? w.t.area + '  ·  ' : '') +
        w.foes.length +
        ' left',
    );
  }
  if (!w.foes.length) {
    w.pause = (w.pause || 0) + dt;
    if (w.pause > 1.1) {
      w.pause = 0;
      if (w.wave >= w.max) return endWar(true);
      w.wave++;
      const n = (w.defend ? 5 : [3, 4, 5][w.wave - 1]) + (Q.level > 0 ? 0 : -1);
      w.foes = spawnRing(w.t, w.t.ax, w.t.az, n, { mad: true, arm: 0.2 + w.wave * 0.13, hp: 34 + w.wave * 7 });
      if (w.wave > 1) UI.toast('Wave ' + w.wave);
    }
  }
}
function endWar(win) {
  const w = GAME.war;
  if (!w) return;
  GAME.war = null;
  UI.obj('');
  const t = w.t;
  for (const p of PEDS) {
    if (p.foe && p.turf === t && p.st !== 'down') {
      p.brain = null;
      p.foe = false;
      p.keep = false;
      p.mode = 'flee';
      p.fx = p.x - PL.x;
      p.fz = p.z - PL.z;
      p.tm = 9;
    }
    if (p.friend) p.life = 25;
  }
  if (win) {
    const first = !t.own;
    t.own = true;
    t.m.col = [1.4, 0.95, 0.1];
    UI.paintTurf();
    PL.money += w.defend ? 300 : 900;
    PL.hp = Math.min(100, PL.hp + 35);
    UI.banner(
      w.defend ? 'वाचवलं!' : 'आपला एरिया!',
      t.area + (w.defend ? ' holds' : ' joins the taxi union') + '  ·  +₹' + (w.defend ? 300 : 900),
    );
    SND.jingle('win');
    t.men.forEach(p => {
      p.gone = true;
    });
    t.men = [];
    if (first) GAME.stats.turfs = TURF.filter(q => q.own).length;
    saveGame();
    if (GAME.stats.turfs === 6 && !GAME.done) finale();
  } else {
    if (w.defend) {
      t.own = false;
      t.m.col = t.rgb.map(v => v * 1.7 + 0.06);
      UI.paintTurf();
      UI.banner('गमावलं', t.crew + ' take back ' + t.area);
    } else UI.toast(t.crew + ' hold on to ' + t.area);
    SND.jingle('fail');
  }
  GAME.warResult = win;
}
let raidT = 260,
  payT = 60;
function updateTurf(dt) {
  for (const t of TURF) {
    const d = hyp(PL.x - t.ax, PL.z - t.az);
    t.m.hide = CANON.corners() < 3;
    if (!t.own && d < 120 && !t.men.length && !GAME.war && CANON.corners() > 0) {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 1;
        t.men.push(makeFoe(t, t.ax + Math.sin(a) * 1.6, t.az + Math.cos(a) * 1.6, { arm: 0.4 }));
        t.men[i].yaw = a + PI;
      }
    }
    if (d > 150 && t.men.length && !GAME.war) {
      t.men.forEach(p => {
        p.gone = true;
        p.keep = false;
      });
      t.men = [];
    }
  }
  const n = TURF.filter(t => t.own).length;
  if (n) {
    payT -= dt;
    if (payT < 0) {
      payT = 60;
      PL.money += n * 40;
      UI.toast('Union dues: +₹' + n * 40);
    }
    if (n < 6 && !GAME.war && !GAME.active && !GAME.raid) {
      raidT -= dt;
      if (raidT < 0) {
        raidT = 240 + rng() * 180;
        const c = TURF.filter(t => t.own);
        const t = c[Math.floor(rng() * c.length)];
        GAME.raid = { t, left: 110 };
        UI.banner('हल्ला!', t.crew + ' are moving on ' + t.area);
        SND.jingle('fail');
        UI.setRoute(t.m);
      }
    }
  }
  if (GAME.raid) {
    const r = GAME.raid;
    r.left -= dt;
    const d = hyp(PL.x - r.t.ax, PL.z - r.t.az);
    if (d < 26) {
      GAME.raid = null;
      startWar(r.t, true);
    } else {
      UI.obj('Defend ' + r.t.area + '  ·  ' + Math.ceil(r.left) + 's');
      if (r.left < 0) {
        GAME.raid = null;
        UI.obj('');
        r.t.own = false;
        r.t.m.col = r.t.rgb.map(v => v * 1.7 + 0.06);
        UI.paintTurf();
        GAME.stats.turfs = TURF.filter(q => q.own).length;
        UI.banner('गमावलं', r.t.crew + ' take back ' + r.t.area);
        saveGame();
      }
    }
  }
  for (const p of PEDS)
    if (p.life !== undefined) {
      p.life -= dt;
      if (p.life < 0) {
        p.gone = true;
        p.keep = false;
      }
    }
}

/* ---------- taxi fares ---------- */
const FARE = { st: 0, t: 4 };
const DROPS = () => [
  ['Gateway of India', 905, 1385],
  ['CSMT', 1046, -470],
  ['Churchgate station', 258, 175],
  ['Marine Drive', -110, -200],
  ['Chowpatty', -1500, -2290],
  ['Regal Circle', 790, 1040],
  ['Flora Fountain', 690, 285],
  ['Nariman Point', -350, 700],
  ['Horniman Circle', 1062, 250],
  ['Crawford Market', 985, -1310],
  ['Walkeshwar', -2850, -1430],
  ['Malabar Hill', -2300, -2000],
  ['Opera House', -1150, -2330],
  ['Kalbadevi', 470, -1500],
  ['Ballard Pier', 1650, -120],
  ['Colaba Market', 300, 1870],
  ['Cuffe Parade', -80, 1980],
  ['Lehar Stadium', 24, -212],
  ['Megh Mahal', -1913, -2262],
];
const isCab = v => v && (v.type === 'taxi' || v.type === 'auto');
function updateFare(dt) {
  const v = PL.on;
  if (!isCab(v) || GAME.active || GAME.war || GAME.raid) {
    if (FARE.st && !(GAME.war || GAME.raid)) {
      if (!isCab(v)) {
        FARE.out = (FARE.out || 0) + dt;
        if (FARE.out > 20) cancelFare(FARE.st === 2 ? 'Your passenger gave up and left' : '');
      }
    }
    return;
  }
  FARE.out = 0;
  if (FARE.st === 0) {
    FARE.t -= dt;
    if (FARE.t > 0) return;
    for (let i = 0; i < 14; i++) {
      const a = v.yaw + (rng() - 0.5) * 2.2,
        r = 70 + rng() * 170,
        s = roadSpot(v.x + Math.sin(a) * r, v.z + Math.cos(a) * r, 60, 4);
      const x = s.x + Math.cos(s.yaw) * 3.6,
        z = s.z - Math.sin(s.yaw) * 3.6;
      let p = null;
      for (const o of [2.4, 3.2, 4.2, 5.2]) {
        const X = s.x + Math.cos(s.yaw) * o,
          Z = s.z - Math.sin(s.yaw) * o;
        if (blockAt(X, Z) >= 0 && !distSolid(X, Z, 0.35)) {
          p = [X, Z];
          break;
        }
      }
      if (!p || hyp(p[0] - v.x, p[1] - v.z) < 45) continue;
      const q = newPerson(RNG(rng() * 1e9), 0, p[0], CURB, p[1], s.yaw + PI / 2 + PI);
      q.st = 'wave';
      q.hold = true;
      q.keep = true;
      q.o.umb = null;
      q.o.phone = 0;
      q.yaw = Math.atan2(s.x - p[0], s.z - p[1]);
      PEDS.push(q);
      FARE.p = q;
      FARE.st = 1;
      FARE.m = marker(s.x, s.z, { r: 3.4, icon: '₹', col: [0.25, 1.3, 0.5], label: 'Passenger' });
      FARE.t = 70;
      UI.toast('Someone is hailing a ride  ·  green marker');
      break;
    }
    if (!FARE.st) FARE.t = 3;
    return;
  }
  const m = FARE.m,
    d = hyp(v.x - m.x, v.z - m.z);
  if (FARE.st === 1) {
    FARE.t -= dt;
    if (d > 330 || FARE.t < 0) {
      cancelFare('');
      return;
    }
    if (d < 7 && Math.abs(v.v) < 1.4) {
      FARE.p.gone = true;
      FARE.p.keep = false;
      unmark(m);
      const c = DROPS()
          .map(q => [q, hyp(q[1] - v.x, q[2] - v.z)])
          .filter(q => q[1] > 480 && q[1] < 2900),
        pick = c[Math.floor(rng() * c.length)][0],
        s = roadSpot(pick[1], pick[2], 260, 4),
        r = findRoute(v.x, v.z, s.x, s.z),
        len = r ? r.len : 1200;
      Object.assign(FARE, {
        st: 2,
        to: pick[0],
        len,
        par: len / 8.6 + 14,
        el: 0,
        bumps: 0,
        m: marker(s.x, s.z, { r: 4, icon: '₹', col: [0.25, 1.3, 0.5], label: pick[0] }),
      });
      UI.setRoute(FARE.m);
      SND.door();
      UI.say('Passenger', FARELINE[Math.floor(rng() * FARELINE.length)].replace('%', pick[0]), 4.2);
    }
  } else {
    FARE.el += dt;
    const left = FARE.par - FARE.el;
    UI.obj(FARE.to + '  ·  ' + Math.round(d) + ' m  ·  ' + (left > 0 ? 'tip ' + Math.ceil(left) + 's' : 'running late'));
    if (d < 8 && Math.abs(v.v) < 1.4) {
      const base = Math.round((28 + FARE.len * 0.034) * tune.fare_pay),
        tip = Math.max(0, Math.round(((left > 0 ? 20 + left * 1.1 : 0) - FARE.bumps * 12) * tune.fare_pay));
      PL.money += base + tip;
      GAME.stats.fares++;
      SND.jingle('money');
      UI.banner('₹' + (base + tip), 'Meter ₹' + base + (tip ? '  ·  tip ₹' + tip : ''));
      UI.obj('');
      unmark(m);
      const c = Math.cos(v.yaw),
        s = Math.sin(v.yaw),
        q = newPerson(RNG(rng() * 1e9), 0, v.x + c * 2, groundAt(v.x + c * 2, v.z - s * 2, 0.5), v.z - s * 2, v.yaw);
      q.mode = 'flee';
      q.fx = c;
      q.fz = -s;
      q.tm = 1.2;
      q.hp = 30;
      PEDS.push(q);
      FARE.st = 0;
      FARE.t = 6;
      saveGame();
    }
  }
}
const FARELINE = [
  '% , please. Jaldi, my train is leaving.',
  '% chalo. And no shortcuts through the flooding.',
  'Take me to %. Meter se, haan?',
  '%, boss. I am already late.',
  'Take the sea side to %, the view is worth it.',
  '%. If you make it in time there is a tip.',
];
function cancelFare(msg) {
  if (FARE.p && FARE.st === 1) {
    FARE.p.hold = false;
    FARE.p.keep = false;
    FARE.p.mode = 'walk';
    FARE.p.st = 'walk';
    const b = blockAt(FARE.p.x, FARE.p.z);
    if (b >= 0 && b < medOff) {
      FARE.p.b = b;
      FARE.p.rt = ringNearest(b, FARE.p.x, FARE.p.z);
      FARE.p.ins = 1.4;
      FARE.p.dir = 1;
      FARE.p.wsp = 1.2;
      FARE.p.tm = 9;
    } else FARE.p.gone = true;
  }
  FARE.m && unmark(FARE.m);
  FARE.st = 0;
  FARE.t = 9;
  UI.obj('');
  if (msg) UI.toast(msg);
}

/* ---------- necklace night race: the whole bay as one lap ---------- */
const RACE = { on: false, best: 0 };
function setupRace() {
  const s = roadSpot(-300, 560, 80, 1);
  RACE.m = marker(s.x, s.z, { r: 3.6, icon: 'R', col: [1.2, 0.3, 1.3], label: 'Necklace Night Race' });
  const via = [
    [-1500, -2290],
    [-2300, -1850],
    [-3000, -1300],
    [-3273, -660],
    [-640, 940],
    [-330, 600],
  ];
  let x = s.x,
    z = s.z;
  const P = [];
  for (const [a, b] of via) {
    const r = findRoute(x, z, a, b);
    if (r) for (let i = 0; i < r.pts.length; i += 2) P.push([r.pts[i], r.pts[i + 1]]);
    x = a;
    z = b;
  }
  const C = [];
  let acc = 0;
  for (let i = 1; i < P.length; i++) {
    acc += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (acc > 330) {
      acc = 0;
      C.push(P[i]);
    }
  }
  C.push([s.x, s.z]);
  let L = 0;
  for (let i = 1; i < P.length; i++) L += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  RACE.cp = C;
  RACE.len = L; /* start with a little over a minute; every checkpoint buys more, so a slow start ends early instead of after a whole lap */
}
function updateRace(dt) {
  if (!RACE.on) {
    const near = PL.on && hyp(PL.x - RACE.m.x, PL.z - RACE.m.z) < 4.2 && !GAME.active && !GAME.war;
    RACE.near = near;
    RACE.m.hide = !!GAME.active;
    return;
  }
  RACE.t += dt;
  const c = RACE.cp[RACE.i],
    d = hyp(PL.x - c[0], PL.z - c[1]);
  UI.obj('Checkpoint ' + (RACE.i + 1) + ' of ' + RACE.cp.length + '  ·  ' + fmtT(RACE.limit - RACE.t));
  if (d < 13) {
    const c2 = RACE.cp[RACE.i + 1];
    if (c2)
      RACE.limit = Math.min(
        RACE.limit + (Math.max(300, hyp(c2[0] - c[0], c2[1] - c[1])) / 12.5 + 2) * tune.mission_time,
        RACE.t + 95 * tune.mission_time,
      );
    RACE.i++;
    SND.jingle('blip');
    unmark(RACE.mk);
    if (RACE.i >= RACE.cp.length) {
      RACE.on = false;
      GAME.active = null;
      const p = Math.round(900 + Math.max(0, RACE.limit - RACE.t) * 14);
      PL.money += p;
      if (!RACE.best || RACE.t < RACE.best) RACE.best = RACE.t;
      UI.obj('');
      UI.banner('जिंकलास!', fmtT(RACE.t) + ' round the bay  ·  +₹' + p);
      SND.jingle('win');
      saveGame();
      return;
    }
    raceMark();
  }
  if (RACE.t > RACE.limit || (!PL.on && (RACE.off = (RACE.off || 0) + dt) > 12)) {
    RACE.on = false;
    GAME.active = null;
    unmark(RACE.mk);
    UI.obj('');
    UI.banner('वेळ संपली', 'Too slow this time');
    SND.jingle('fail');
  }
  if (PL.on) RACE.off = 0;
}
function raceMark() {
  const c = RACE.cp[RACE.i];
  RACE.mk = marker(c[0], c[1], { r: 7, icon: 'R', col: [1.2, 0.3, 1.3], label: 'Checkpoint', y: bridgeAt(c[0], c[1]).on ? _br.y : 0 });
  UI.setRoute(RACE.mk);
}
function startRace() {
  RACE.on = true;
  RACE.t = 0;
  RACE.limit = 70 * tune.mission_time;
  RACE.i = 0;
  RACE.off = 0;
  GAME.active = { race: 1 };
  if (FARE.st) cancelFare('');
  UI.banner('Necklace Night Race', 'One lap of the bay. Every checkpoint buys time');
  SND.jingle('start');
  raceMark();
}
const fmtT = s => {
  s = Math.max(0, s);
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
};

/* ---------- story, written as little scripts ---------- */
const until = f => f,
  wait = s => {
    let t = s;
    return dt => (t -= dt) <= 0;
  };
function* say(who, txt, s) {
  UI.say(who, txt, s);
  yield wait(s || Math.max(2.6, txt.length * 0.055));
}
const goto_ = function* (x, z, label, o = {}) {
  const m = marker(x, z, Object.assign({ label, icon: 'M' }, o));
  UI.setRoute(m);
  UI.obj(o.obj || label);
  yield () => {
    const d = hyp(PL.x - m.x, PL.z - m.z);
    return d < (o.r || 3) + (PL.on ? 3 : 0.6) && (!o.stop || !PL.on || Math.abs(PL.on.v) < 1.5) && (!o.veh || PL.on) && (!o.foot || !PL.on);
  };
  unmark(m);
  UI.obj('');
};
const STORY = [
  {
    title: 'Bohni',
    dev: 'बोहनी',
    at: () => (GAME.taxi ? [GAME.taxi.x, GAME.taxi.z] : [PL.x, PL.z]),
    auto: true,
    *run() {
      yield* say('Sunanda Tai', 'Arjun, shift is on. First fare of the evening, monsoon or no monsoon.', 4.4);
      const t = ensureTaxi();
      const m = marker(t.x, t.z, { icon: 'M', label: 'Your taxi', r: 2.8 });
      UI.obj('Get in your kaali-peeli  {enter}');
      UI.setRoute(m);
      yield () => PL.on === t || isCab(PL.on);
      unmark(m);
      yield* say('Sunanda Tai', 'Journalist madam is waiting outside Churchgate station. Follow the line on your map.', 4.6);
      const s = roadSpot(LMK.churchgate.x + 34, LMK.churchgate.z + 10, 140, 3);
      const [px, pz] = sidewalkNear(s.x, s.z, 60),
        meera = newPerson(RNG(9), 0, px, CURB, pz, 0);
      Object.assign(meera.o, {
        ty: 'kurti',
        k: 'f',
        shirt: srgb('#1f7a72'),
        tunic: srgb('#1f7a72'),
        pant: srgb('#e9e4d8'),
        umb: null,
        bag: srgb('#5a3a24'),
        phone: 0,
        size: 0.96,
      });
      meera.st = 'wave';
      meera.hold = meera.keep = true;
      meera.yaw = Math.atan2(s.x - px, s.z - pz);
      PEDS.push(meera);
      yield* goto_(s.x, s.z, 'Churchgate station', { veh: 1, stop: 1, r: 4, obj: 'Pick up Meera at Churchgate' });
      meera.gone = true;
      meera.keep = false;
      SND.door();
      yield* say('Meera', 'Gateway of India, please. And I am in no mood for the scenic route.', 4);
      const g = roadSpot(LMK.gateway.x - 130, LMK.gateway.z - 30, 200, 3),
        gm = goto_(g.x, g.z, 'Gateway of India', { veh: 1, stop: 1, r: 4.5, obj: 'Drive Meera to the Gateway' });
      let r = gm.next();
      const L = [
        ['Meera', 'Six crews are squeezing every cabbie and chaiwala south of Grant Road.', 4.6],
        ['Arjun', 'Hafta, madam. We all pay it. Like rain tax.', 3.8],
        ['Meera', 'Then somebody should stop paying. I will print the story if somebody does.', 4.8],
      ];
      let i = 0,
        q = 7;
      yield dt => {
        q -= dt;
        if (q < 0 && i < L.length) {
          UI.say(...L[i]);
          q = L[i][2] + 1.6;
          i++;
        }
        return r.value(dt);
      };
      gm.next();
      yield* say('Meera', 'Keep the change. And talk to Kaka at the tea stall, he has had visitors.', 4.6);
      return 220;
    },
  },
  {
    title: 'Hafta',
    dev: 'हप्ता',
    at: () => [898, 1354],
    *run() {
      const T = TURF[0];
      yield* say('Kaka', 'Arjun beta, those Causeway Boys are back. Fifty rupees a day, for my own kettle!', 4.8);
      const F = [
        [903, 1362],
        [901, 1366],
        [906, 1364],
      ].map(([x, z]) => makeFoe(T, x, z, { hp: 34, arm: 0 }));
      yield* say('Causeway Boy', 'Taxi-wala, this is between us and the chai. Drive on.', 3.6);
      F.forEach(p => (p.mad = true));
      UI.obj('Send them home  {hit} hit  {block} block');
      yield () => F.every(p => p.st === 'down' || p.gone);
      UI.obj('');
      SND.jingle('start');
      yield wait(0.8);
      PL.hasBat = true;
      PL.weapon = 'bat';
      UI.weapon();
      PL.hp = 100;
      PL.busy = 1.6;
      yield* say('Kaka', 'Shabaash! Take my old opening bat, and a cutting chai on the house.', 4.4);
      UI.toast('Cricket bat unlocked  {swap} to switch');
      yield* say('Sunanda Tai', 'You hit a Causeway Boy? The whole union is talking about it.', 4);
      return 300;
    },
  },
  {
    title: 'Dabba Express',
    dev: 'डबा एक्सप्रेस',
    at: () => [LMK.churchgate.x + 34, LMK.churchgate.z + 24],
    *run() {
      yield* say('Sunanda Tai', 'Dabbawalas are stuck, the trains are crawling. Four tiffins, four offices, before they go cold.', 5);
      const D = [
        [690, 285, 'Flora Fountain'],
        [1062, 250, 'Horniman Circle'],
        [1480, -120, 'Ballard Estate'],
        [1046, -470, 'CSMT'],
      ].map(d => {
        const s = roadSpot(d[0], d[1], 160, 4);
        return [s.x, s.z, d[2]];
      });
      let L = 0,
        x = PL.x,
        z = PL.z;
      for (const d of D) {
        const r = findRoute(x, z, d[0], d[1]);
        L += r ? r.len : 700;
        x = d[0];
        z = d[1];
      }
      let left = (L / 7.4 + 45) * tune.mission_time;
      for (let i = 0; i < 4; i++) {
        const g = goto_(D[i][0], D[i][1], D[i][2], { stop: 1, r: 4.5 });
        const r = g.next();
        let fail = false;
        yield dt => {
          left -= dt;
          UI.obj('Tiffin ' + (i + 1) + ' of 4 to ' + D[i][2] + '  ·  ' + fmtT(left));
          if (left < 0) {
            fail = true;
            return true;
          }
          return r.value(dt);
        };
        g.next();
        if (fail) return { fail: 'The food went cold' };
        SND.jingle('money');
        UI.toast(D[i][2] + ': delivered hot');
      }
      yield* say('Sunanda Tai', 'Not one drop of dal spilled. You are wasted on a taxi.', 3.6);
      return 600;
    },
  },
  {
    title: 'Adda',
    dev: 'अड्डा',
    at: () => {
      const t = TURF[0];
      return [t.ax + Math.cos(t.yaw) * 14, t.az - Math.sin(t.yaw) * 14];
    },
    allies: true,
    *run() {
      const T = TURF[0];
      if (!T.own) {
        yield* say('Sunanda Tai', 'Two of our boys are with you. Take that corner and Colaba stops paying hafta tonight.', 4.8);
        GAME.warResult = null;
        startWar(T);
        yield () => GAME.warResult !== null;
        if (!GAME.warResult) return { fail: 'The Causeway Boys held their corner' };
        yield wait(3);
      }
      yield* say('Sunanda Tai', 'Colaba is ours! Five crews left. Their addas are on your map.', 4.4);
      yield* say('Sunanda Tai', 'Every free neighbourhood pays the union. But they will try to take it back.', 4.4);
      return 500;
    },
  },
  {
    title: "Queen's Necklace",
    dev: 'क्वीन्स नेकलेस',
    at: () => {
      const s = roadSpot(1030, -440, 120, 3);
      return [s.x, s.z];
    },
    *run() {
      yield* say('Meera', 'Arjun! Rocky just left CSMT with every crew’s ledger. Black SUV. He is running for the Sea Link.', 5.2);
      if (!PL.on) {
        UI.obj('Get a vehicle');
        yield () => PL.on;
      }
      const s = roadSpot(PL.x - Math.sin(PL.yaw) * -46, PL.z + Math.cos(PL.yaw) * 46, 90, 3),
        v = newVeh('suv', s.x, s.z, s.yaw, {
          ai: 'rocky',
          keep: true,
          driver: srgb('#7a1420'),
          paint: srgb('#0c0c0e'),
          hp: 100,
          noEnter: true,
        });
      v.path = [
        [260, 190],
        [-120, 120],
        [-95, -430],
        [-700, -1700],
        [-1500, -2290],
        [-2300, -1850],
        [-3000, -1300],
        [-3273, -660],
        [-1900, 850],
        [-640, 940],
      ];
      v.pi = 0;
      VEHS.push(v);
      const m = marker(v.x, v.z, { icon: 'X', col: [1.8, 0.15, 0.1], label: 'Rocky', r: 2.2 });
      let far = 0,
        out = false;
      GAME.noHeat = true;
      yield dt => {
        m.x = v.x;
        m.z = v.z;
        m.gy = undefined;
        m.y = v.y0;
        const d = hyp(v.x - PL.x, v.z - PL.z);
        UI.obj('Ram Rocky off the road  ·  ' + Math.max(0, Math.round(v.hp)) + '%  ·  ' + Math.round(d) + ' m');
        far = d > 330 ? far + dt : 0;
        UI.setRoute(m, true);
        if (far > 9) {
          out = true;
          return true;
        }
        return v.hp <= 0 || v.fin;
      };
      unmark(m);
      UI.setRoute(null);
      if (out) {
        v.keep = false;
        GAME.noHeat = false;
        return { fail: 'Rocky got away' };
      }
      v.ai = 'dyn';
      v.driver = null;
      v.noEnter = false;
      const p = makeFoe(TURF[3], v.x + Math.cos(v.yaw) * 2, v.z - Math.sin(v.yaw) * 2, { hp: 130, arm: 1, mad: true });
      p.o.shirt = srgb('#7a1420');
      p.o.size = 1.12;
      p.weapon = 'bat';
      p.y = v.y0;
      UI.obj('Finish it on foot');
      yield* say('Rocky', 'All this for a tea stall?', 2.6);
      yield () => p.st === 'down';
      v.keep = false;
      GAME.noHeat = false;
      UI.obj('');
      yield* say('Arjun', 'It was a very good tea stall.', 3);
      yield* say('Meera', 'I have the ledger. Front page tomorrow. Now go and take the other addas.', 4.6);
      return 1500;
    },
  },
];
function ensureTaxi() {
  let t = GAME.taxi;
  if (!t || t.gone || !VEHS.includes(t) || t.hp < 20) {
    const s = roadSpot(PL.x, PL.z, 120, 5);
    t = GAME.taxi = newVeh('taxi', s.x, s.z, s.yaw, { ai: 'mine', keep: true, sign: 1, lights: 0.5 });
    VEHS.push(t);
  }
  return t;
}
function rockyAI(v, dt) {
  const w = v.path[v.pi];
  if (!w) {
    v.fin = true;
    return;
  }
  if (hyp(w[0] - v.x, w[1] - v.z) < 42) {
    v.pi++;
    v.route = null;
    return;
  }
  const d = hyp(PL.x - v.x, PL.z - v.z);
  if (v.rT < 0) v.rT = 1;
  v.rT = (v.rT || 0) + dt * 0.6;
  followRoute(v, dt, w[0], w[1], d > 130 ? 11 : d > 60 ? 15.5 : 19.5);
}
function startMission(i) {
  const m = STORY[i];
  if (!m || GAME.active) return;
  if (FARE.st) cancelFare('');
  GAME.active = m;
  m.mk && (m.mk.hide = true);
  GAME.co = m.run();
  GAME.wait = null;
  UI.banner(m.title, m.dev);
  SND.jingle('start');
  stepStory(0, true);
}
function stepStory(dt, kick) {
  const g = GAME.co;
  if (!g) return;
  if (!kick && GAME.wait && !GAME.wait(dt)) return;
  const r = g.next();
  if (r.done) {
    const v = r.value;
    GAME.co = GAME.wait = null;
    if (v && v.fail) failMission(v.fail);
    else {
      PL.money += typeof v === 'number' ? v : 0;
      UI.obj('');
      UI.banner('Mission passed', GAME.active.title + (v ? '  ·  +₹' + v : ''));
      SND.jingle('win');
      GAME.active = null;
      GAME.mission++;
      missionMarker();
      saveGame();
    }
  } else GAME.wait = r.value;
}
function failMission(why) {
  GAME.co = GAME.wait = null;
  GAME.active = null;
  GAME.noHeat = false;
  if (GAME.war) {
    GAME.war = null;
  }
  for (let i = MARK.list.length - 1; i >= 0; i--) if (MARK.list[i].icon === 'M' || MARK.list[i].icon === 'X') MARK.list.splice(i, 1);
  for (const p of PEDS)
    if (p.foe && p.keep && !TURF.some(t => t.men.includes(p))) {
      p.gone = true;
      p.keep = false;
    }
  for (const v of VEHS)
    if (v.ai === 'rocky') {
      v.keep = false;
      v.gone = true;
    }
  UI.obj('');
  UI.setRoute(null);
  UI.banner('Mission failed', why);
  SND.jingle('fail');
  missionMarker();
}
GAME.onFail = why => {
  if (GAME.active && GAME.active.run) failMission('You were ' + why);
  if (GAME.war) {
    GAME.war = null;
    UI.obj('');
  }
  if (RACE.on) {
    RACE.on = false;
    GAME.active = null;
    unmark(RACE.mk);
    UI.obj('');
  }
  if (FARE.st) cancelFare('');
};
GAME.onCrash = i => {
  if (FARE.st === 2 && i > 3) {
    FARE.bumps++;
    if (rng() < 0.4) UI.say('Passenger', ['Arre, dekh ke!', 'Slowly, slowly!', 'I have a family, bhau!'][Math.floor(rng() * 3)], 2);
  }
};
function missionMarker() {
  for (const m of STORY)
    if (m.mk) {
      unmark(m.mk);
      m.mk = null;
    }
  const m = STORY[GAME.mission];
  if (!m) {
    if (!GAME.done) UI.hint('Take back all six neighbourhoods. Crew addas are marked on the map  {map}');
    return;
  }
  const [x, z] = m.at(),
    s = sidewalkNear(x, z, 120);
  m.mk = marker(m.title === 'Hafta' ? x + 3 : s[0], m.title === 'Hafta' ? z : s[1], { icon: 'M', label: m.title, r: 2.6 });
  if (GAME.on) UI.setRoute(m.mk);
}
function finale() {
  GAME.done = true;
  GAME.show = 34;
  UI.banner('मुंबई आपली!', 'All six neighbourhoods stand with the taxi union');
  UI.say('Sunanda Tai', 'Six out of six, Arjun. Go and look at Marine Drive. The whole city is out.', 6);
  saveGame();
}
function updateShow(dt) {
  if (!GAME.show) return;
  GAME.show = Math.max(0, GAME.show - dt);
  GAME.fwT = (GAME.fwT || 0) - dt;
  if (GAME.fwT < 0) {
    GAME.fwT = 0.28 + rng() * 0.5;
    const b =
      PL.x < 400 ? [PL.x - 160 - rng() * 120, PL.z + (rng() - 0.5) * 220] : [PL.x + (rng() - 0.5) * 160, PL.z + (rng() - 0.5) * 160];
    const c = FWC[Math.floor(rng() * FWC.length)];
    burst('fw', b[0], 60 + rng() * 45, b[1], 42, c);
    setTimeout(() => SND.thud(0.7), 350);
  }
}
/* ---------- things you can do with E ---------- */
function interact() {
  if (GAME.lock > 0) return;
  const a = GAME.act;
  if (a) {
    a.fn();
    return;
  }
  if (UI.talking) UI.skip();
}
function findAction() {
  GAME.act = null;
  if (PL.dead || PL.sea) return;
  if (RACE.near) {
    GAME.act = { txt: 'Start the Necklace Night Race', fn: startRace };
    return;
  }
  if (PL.on) return;
  const m = STORY[GAME.mission];
  if (m && m.mk && !m.mk.hide && !GAME.active && hyp(m.mk.x - PL.x, m.mk.z - PL.z) < 3.4) {
    GAME.act = { txt: 'Start: ' + m.title, fn: () => startMission(GAME.mission) };
    return;
  }
  if (!GAME.war && !GAME.active && CANON.corners() >= 3)
    for (const t of TURF)
      if (!t.own && hyp(t.ax - PL.x, t.az - PL.z) < 9) {
        GAME.act = { txt: 'Take on the ' + t.crew, fn: () => startWar(t) };
        return;
      }
  for (const t of TAPRIS)
    if (hyp(t.x - PL.x, t.z - PL.z) < 2.9) {
      GAME.act = {
        txt: 'Cutting chai  ·  ₹10',
        fn: () => {
          if (PL.money < 10) {
            UI.toast('Not enough money');
            return;
          }
          if (PL.busy > 0) return;
          PL.money -= 10;
          PL.hp = Math.min(100, PL.hp + 40);
          PL.st = 100;
          PL.busy = 1.5;
          PL.person.at = 0;
          SND.jingle('blip');
          UI.toast('Garam chai: health up');
          burst('steam', PL.x, PL.y + 1.5, PL.z, 4);
        },
      };
      return;
    }
}
function onKey(c) {
  if (c === 'Escape' || c === 'KeyP') {
    if (UI.mapOpen) UI.map(false);
    else pauseGame(!GAME.paused);
    return;
  }
  if (GAME.paused) return;
  if (c === 'KeyM' || c === 'Tab') {
    UI.map(!UI.mapOpen);
    return;
  }
  if (UI.mapOpen) return;
  if (c === 'KeyF') {
    if (GAME.lock > 0 || PL.dead || PL.sea) return;
    if (PL.on) exitVehicle();
    else {
      const v = nearestVehicle(3.0);
      if (v) {
        if (v.ai === 'mine') v.ai = 'parked';
        enterVehicle(v);
      }
    }
  } else if (c === 'KeyE') interact();
  else if (c === 'Space') {
    if (!PL.on && !PL.air && !PL.sea && !PL.dead && PL.person.st !== 'down' && PL.st > 6 && GAME.lock <= 0) {
      PL.vy = tune.jump_speed;
      PL.y += 0.05;
      PL.air = true;
      PL.st -= 5;
      SND.step(0.5);
    }
  } else if (c === 'KeyQ') {
    if (PL.hasBat) {
      PL.weapon = PL.weapon === 'bat' ? 'fist' : 'bat';
      UI.weapon();
    } else UI.toast('You only have your fists for now');
  } else if (c === 'KeyT') {
    setTOD([1, 2, 3, 4, 0][todIndex]);
    UI.toast(TOD[todIndex].name);
  } else if (c === 'KeyR') {
    WX.auto = false;
    WX.target = WX.target > 0 ? 0 : 1;
    UI.toast(WX.target ? 'Let it rain' : 'Rain easing off');
  } else if (c === 'KeyC') {
    CAM.mode = (CAM.mode + 1) % 3;
  } else if (c === 'KeyN') UI.toast(SND.radio());
  else if (c === 'KeyL') {
    if (PL.on) PL.on.lights = PL.on.lights > 0.5 ? 0 : 1;
  }
}
/* ---------- saving (this browser only) ---------- */
const SAVE = 'kaali-peeli.v1';
function saveGame() {
  try {
    localStorage.setItem(
      SAVE,
      JSON.stringify({
        v: 1,
        money: PL.money,
        m: GAME.mission,
        bat: PL.hasBat,
        own: TURF.map(t => (t.own ? 1 : 0)),
        fares: GAME.stats.fares,
        best: RACE.best,
        done: GAME.done,
        tod: todIndex,
        x: Object.fromEntries(Object.entries(HOOK.save).map(([k, f]) => [k, f.get()])),
      }),
    );
  } catch (e) {}
}
function loadGame() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE));
    if (!s || s.v !== 1) return null;
    return s;
  } catch (e) {
    return null;
  }
}
function applySave(s) {
  PL.money = s.money;
  GAME.mission = s.m;
  PL.hasBat = !!s.bat;
  TURF.forEach((t, i) => (t.own = !!s.own[i]));
  GAME.stats.fares = s.fares || 0;
  GAME.stats.turfs = TURF.filter(t => t.own).length;
  RACE.best = s.best || 0;
  GAME.done = !!s.done;
  for (const k in HOOK.save) if (s.x && k in s.x) HOOK.save[k].set(s.x[k]);
}
