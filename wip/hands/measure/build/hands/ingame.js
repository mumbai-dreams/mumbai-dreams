/* ingame.js: runs inside the loaded game (bench.js). Makes people of every size, puts them into any interaction of the game and steps them, one person at a time.
   HQ.play(entry, body) prepares, HQ.step(dt) goes on by one picture; afterwards HQ.P, HQ.Q (places and turnings of the 55 joints in the world), HQ.s (size), HQ.sk ('m' | 'f'),
   HQ.held (things in the hands: name and matrix) and HQ.goal (where each hand was sent) belong to that picture. Entries are made by list.js */
globalThis.HQ = (() => {
  /* read a second time: start again from the game's own functions */
  const G0 = (globalThis.__hq0 = globalThis.__hq0 || { reach, show: CINE.show, drawPerson, baseClip, carry, foodMesh });
  reach = G0.reach; CINE.show = G0.show; drawPerson = G0.drawPerson; baseClip = G0.baseClip; carry = G0.carry; foodMesh = G0.foodMesh;
  const H = { c: null, dt: 1 / 60, t: 0, n: 0, P: new Float64Array(NB * 3), Q: new Float64Array(NB * 4), root: new Float64Array(7), s: 1, sk: 'm', held: [], goal: { L: null, R: null }, geo: new Map(), err: null, before: [], draw: null, dist: 2.6, tag: '' };
  /* sizes: small, normal, tall, heavy (as heavy as the wardrobe of 13d and 13i makes them), for men and women; the hero as he is */
  H.bodies = {
    'm-normal': { k: 'm', ty: 'office', size: 1, fat: 0.1 },
    'f-normal': { k: 'f', ty: 'kurti', size: 0.95, fat: 0.1 },
    'm-small': { k: 'm', ty: 'office', size: 0.88, fat: -0.2 },
    'm-tall': { k: 'm', ty: 'office', size: 1.12, fat: 0 },
    'm-heavy': { k: 'm', ty: 'uncle', size: 1, fat: 1.5 },
    'f-small': { k: 'f', ty: 'kurti', size: 0.88, fat: -0.2 },
    'f-tall': { k: 'f', ty: 'kurti', size: 1.12, fat: 0 },
    'f-heavy': { k: 'f', ty: 'kurti', size: 0.95, fat: 1 },
    hero: { hero: 1, k: 'm', ty: 'raghu', size: 1, fat: 0 },
  };
  /* faces and skin of people seen from close up need lamps and pictures; no joint depends on them */
  if (typeof NEARP !== 'undefined') NEARP.live = NEARP.on = false;
  H.parts = b => HUM.by[H.bodies[b].ty].parts.map(p => p.n);

  /* ---------- what hands are told and what they hold is noted ---------- */
  {
    const f = reach;
    reach = function (c, limb, x, y, z, px, py, pz, w = 1, world) {
      if (c === H.c && (limb === 'L' || limb === 'R') && w > 0.02) {
        const o = [x, y, z];
        if (!world) toW(o, x, y, z);
        const u = limb === 'L' ? 7 : 11, S = u * 3, a = SK.lt, len = (i => Math.hypot(a[i], a[i + 1], a[i + 2]) * RS), arm = len((u + 1) * 3) + len((u + 2) * 3);
        H.goal[limb] = { x: o[0], y: o[1], z: o[2], w, far: Math.hypot(o[0] - WP[S], o[1] - WP[S + 1], o[2] - WP[S + 2]) - arm };
      }
      return f(c, limb, x, y, z, px, py, pz, w, world);
    };
    const g = CINE.show;
    CINE.show = function (k, x, y, z, q, s = 1) {
      if (H.on) { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)); H.held.push({ n: 'film:' + k, m: Float64Array.from(m.elements) }); }
    };
    H.show0 = g;
  }
  /* the skeleton is copied the moment this person has been drawn */
  {
    const f = drawPerson;
    drawPerson = function (c, l) {
      f(c, l);
      if (c !== H.c || !H.on) return;
      H.P.set(WP); H.Q.set(WQ); H.s = RS; H.sk = SK.k; H.nb = NBn;
      H.root.set([RP[0], RP[1], RP[2], RQ[0], RQ[1], RQ[2], RQ[3]]);
      H.got = 1;
      /* things worn or carried that hang on a hand, on both, on the head */
      for (const w of c.wear || []) {
        const n = w.P.n.replace(/@.$/, ''), t = TH[n];
        if (!t || (w.when && w.when !== holdOf(c))) continue;
        const at = typeof t.at === 'number' ? t.at : null;
        if (at === null) { if (/^phoneC/.test(n)) { const b = t.at.b, m = new THREE.Matrix4(), q = new THREE.Quaternion(WQ[b * 4], WQ[b * 4 + 1], WQ[b * 4 + 2], WQ[b * 4 + 3]), i = b * 12, B = SK.ib; m.compose(new THREE.Vector3(WP[b * 3], WP[b * 3 + 1], WP[b * 3 + 2]), q, new THREE.Vector3(RS, RS, RS)); m.multiply(new THREE.Matrix4().set(B[i], B[i + 1], B[i + 2], B[i + 3], B[i + 4], B[i + 5], B[i + 6], B[i + 7], B[i + 8], B[i + 9], B[i + 10], B[i + 11], 0, 0, 0, 1)); H.held.push({ n: 'thing:' + n + '@' + SK.k, m: Float64Array.from(m.elements) }); } continue; }
        if (at < 22 || at > 25) continue;
        const k = (at - 22) * 4, S = SOCK, C = Math.cos(S[k + 3]) * RS, q = Math.sin(S[k + 3]) * RS;
        H.held.push({ n: 'thing:' + n, m: Float64Array.from([C, 0, -q, 0, 0, RS, 0, 0, q, 0, C, 0, S[k], S[k + 1], S[k + 2], 1]) });
      }
    };
  }
  /* weapons and things lying about go through ITEMS.m: here a table that only takes notes */
  ITEMS.m = new Proxy({}, { get: (t, k) => (typeof k !== 'string' ? undefined : t[k] || (t[k] = { get count() { return 0; }, set count(v) {}, instanceMatrix: {}, material: {}, setMatrixAt(i, m) { if (H.on) H.held.push({ n: 'item:' + k, m: Float64Array.from(m.elements) }); } })), ownKeys: () => [] });
  if (!ITEMS.ring) ITEMS.ring = { setMatrixAt() {}, count: 0, visible: false, material: {}, instanceMatrix: {} };
  /* points and triangles of a thing by its name */
  H.mesh = name => {
    if (H.geo.has(name)) return H.geo.get(name);
    const i = name.indexOf(':'), kind = name.slice(0, i), k = name.slice(i + 1);
    let r = null;
    try {
      if (kind === 'thing') { const [n, s] = k.split('@'), t = TH[n], g = new PGB(600), o = s ? t.at[s] : [0, 0, 0]; g.at(o[0], o[1], o[2], 0); t.f(g, s || '*'); r = { p: g.p.a.slice(0, g.v * 3), ix: g.ix.out() }; }
      else if (kind === 'film') { const P = CINE.prop[k]; if (P && P.g) { const g = new GB(1500); P.g(g); const q = g.geo(); r = { p: q.attributes.position.array, ix: q.index.array, c: g.c && g.c.a && Float32Array.from(g.c.a.slice(0, g.v * 3)) }; } else if (P && P.im) { const m = P.im(), q = m.geometry; r = { p: q.attributes.position.array, ix: q.index && q.index.array }; } }
      else if (kind === 'item') { const f = ITEMGEO[k]; if (f) { const g = new GB(1500); f(g); const q = g.geo(); r = { p: q.attributes.position.array, ix: q.index.array }; } }
      else if (kind === 'gym') { const g = new GB(1600); EX.GEO[k](g); const q = g.geo(); r = { p: q.attributes.position.array, ix: q.index.array }; }
      else if (kind === 'rim' || kind === 'bar' || kind === 'cross') {
        /* what the hands of a driver, a rider, a carter are on, from the numbers of the vehicle: the rim of the wheel, two grips, the crossbar. In the vehicle's own frame */
        const own = globalThis.__wheels && __wheels[k]; if (own && own.p && own.p.length) { r = { p: Float32Array.from(own.p), ix: Uint32Array.from(own.ix) }; H.geo.set(name, r); return r; }
        const S = VEH[k], [x, y, z, rr] = S.whl, g = new GB(800), T = CABIN.sw[k] ? CABIN.sw[k].tau : S.three ? 1.25 : 0.5, P = []; g.mat(K.plain, 0x222222, 0.5);
        if (kind === 'rim') { for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU; P.push([x + rr * Math.cos(a), y + rr * Math.sin(a) * Math.cos(T), z + rr * Math.sin(a) * Math.sin(T)]); } g.tube(P, 0.0135, 8); }
        else if (kind === 'bar') for (const s of [1, -1]) g.tube([[x + s * (rr - 0.05), y, z], [x + s * (rr + 0.07), y, z]], 0.016, 10);
        else g.tube([[x - 0.42, y, z], [x + 0.42, y, z]], 0.02, 10);
        const q = g.geo(); r = { p: q.attributes.position.array, ix: q.index.array };
      }
      else if (kind === 'food') { const q = H.food.get(k); if (q) r = { p: q.attributes.position.array, ix: q.index && q.index.array }; }
      if (r && r.p.length && !(r.p instanceof Float32Array)) { const s = r.p instanceof Int16Array ? 1 / 32767 : 1; r.p = Float32Array.from(r.p, v => v * s); }
    } catch (e) { r = { bad: String(e.message).slice(0, 120) }; }
    H.geo.set(name, r);
    return r;
  };
  if (globalThis.__wheels) for (const k in __wheels) if (__wheels[k].tau && !CABIN.sw[k]) CABIN.sw[k] = { tau: __wheels[k].tau, c: __wheels[k].c, r: __wheels[k].r, n: 0, m: { instanceMatrix: { count: 0 } }, st: {} };
  H.food = new Map();
  /* whoever waits does small things now and then (13cb); they are entries of their own and must not run into others */
  if (typeof STANDS !== 'undefined') { STANDS.pause = [900, 999]; STANDS.more = []; }

  /* ---------- a person on an empty floor ---------- */
  const clean = () => {
    CINE.all.clear(); CINE.on = false; CINE.S = null; CINE.shot = null; PEDS.length = 0; VEHS.length = 0; HUM.budget = 1e9;
    Object.assign(PL, { on: null, mo: null, act: null, item: null, ride: null, weapon: 'fist', dead: false, x: 60, z: 60, y: 0, yaw: 0, sp: 0, vx: 0, vz: 0, vy: 0, air: false, sea: 0, low: false, block: false, pickT: 0, ssp: null, yv: null, hip: 0, ln: 0, lp: 0, fightT: 0, hurt: 0 });
    LIFE.eat = null; LIFE.pose = null; if (typeof EVT !== 'undefined') EVT.push = null; if (typeof PCAM !== 'undefined') PCAM.on = PCAM.self = false;
    if (typeof WPN !== 'undefined') WPN.hold.length = 0;
    H.frame = null; GAME.on = true; GAME.lock = 0; GAME.active = null; H.before = []; H.draw = null; H.held = []; H.goal = { L: null, R: null }; H.err = null; H.t = 0; H.n = 0; H.tag = '';
    BP.n = 0;
  };
  /* the same numbers for everybody: which of the clips he takes, how he blinks */
  function person(b, seed = 11) {
    const B = H.bodies[b];
    let c;
    if (B.hero) {
      c = PL.person = newPerson(RNG(5), 'cabbie', 0, 0, 0, 0);
      c.id = 0; c.o = HERO; c.var = 0;
      Object.assign(PL, { x: 0, z: 0, y: 0, yaw: 0 });
    } else {
      c = newPerson(RNG(seed), B.k === 'f' ? 'suit' : 'man', 0, 0, 0, 0);
      c.o = { ty: B.ty, ty0: B.ty, k: B.k, skin: TONE[0], shirt: SHIRT[0], pant: PANT[0], size: B.size, fat: B.fat, face: 8355711, age: 0, beard: 0, g: [], umb: null, phone: 0 };
      c.id = 7; c.var = 35; c.role = 'man'; /* 35: idle1, walk2, sit1 for him, fidle1, fwalk1, sitT for her */
    }
    c.x = c.y = c.z = c.yaw = 0; c.st = 'idle'; c.sp = 0; c.keep = c.hold = true; c.noUmb = 1;
    return c;
  }
  H.person = person;
  function look(d) {
    camera.position.set(0.4, 1.5, d); camera.lookAt(0, 1.2, 0); camera.updateMatrixWorld(true); camF.x = 0; camF.z = -1; HUM.cr = 99;
  }
  H.make = b => {
    /* the same chances and the same clocks for every run, whatever ran before */
    rng = stream(7); fxr = stream(7 ^ 0x5bd1e995); GU.uTime.value = 100; GAME.t = 100;
    clean();
    const c = (H.c = person(b)); H.body = b; H.me = c === PL.person;
    look(H.dist);
    bodyOf(c);
    return c;
  };
  /* one picture */
  H.step = dt => {
    const c = H.c;
    H.dt = dt; H.t += dt; H.n++;
    GU.uTime.value += dt; GAME.t += dt; FDT = dt;
    if (typeof GAIT !== 'undefined') GAIT.tick++;
    for (const f of H.before) f(dt);
    H.held = []; H.goal.L = H.goal.R = null; H.got = 0; H.on = 1;
    pplBegin(); HUM.cr = 99; HUM.budget = 1e9;
    if (H.me) { c.x = PL.x; c.y = PL.y; c.z = PL.z; c.yaw = PL.yaw; }
    if (H.draw) H.draw(dt); else { animate(c, dt); drawPerson(c, H.lod || 0); }
    for (const f of ARMD) f(dt);
    if (H.me && PL.item && ITEMS.hm) H.held.push({ n: 'item:' + PL.item, m: Float64Array.from(ITEMS.hm.elements) });
    if (H.after) H.after(dt);
    H.on = 0; CINE.n++;
    /* feet that find the floor belong to people of the street, the hero and actors, not to drivers and riders */ if (H.c && !H.entry.seated) { BP.n = 1; BP.p[0] = H.c; bodyDraw(); }
    return H.got;
  };
  const ARMD = HOOK.draw.filter(f => f.name === 'ARMDRAW2');

  /* ---------- how every kind of entry is started, kept up and ended ---------- */
  const K_ = (H.kinds = {}), sit = c => { c.st = 'sit'; };
  const put = (c, L) => { if (L && L.length) { c.o = Object.assign({}, c.o, { g: (c.o.g || []).concat(L.map(n => [n, null, null, 0, true])) }); c.wear = null; } };
  const go = (c, sp) => { c.st = 'walk'; c.sp = sp; H.before.push(dt => { c.sp = H.walk; c.st = H.walk ? 'walk' : 'idle'; const o = H.me ? PL : c; o.x += Math.sin(c.yaw) * c.sp * dt; o.z += Math.cos(c.yaw) * c.sp * dt; if (H.me) PL.sp = c.sp; camera.position.x = 0.4 + o.x; camera.position.z = o.z + H.dist; camera.updateMatrixWorld(true); }); H.walk = sp; };
  /* a recorded movement by itself */
  { const f = baseClip; baseClip = c => (c === H.c && c.qa && CLP(c.qa)) || f(c); }
  K_.clip = { on(c, e) { c.qa = e.name; const l = CLP(e.name); if (l.v) go(c, l.v); }, off(c) { c.qa = null; H.walk = 0; c.st = 'idle'; } };
  /* things and tasks of the street: person.ho */
  /* what somebody owns brings its own clip (13d dress, 13c baseClip) */
  const OWNS = { umb: c => { c.o = Object.assign({}, c.o, { umb: SHIRT[3] }); c.noUmb = 0; }, text: c => { c.o = Object.assign({}, c.o, { phone: 1 }); }, call: c => { c.o = Object.assign({}, c.o, { phone: 1 }); c.var = 105; }, ball: c => { c.o = Object.assign({}, c.o, { ball: 1 }); }, lathi: c => { c.o = Object.assign({}, c.o, { prop: 'lathi' }); } };
  K_.hold = { set(c, e) { if (!OWNS[e.name]) put(c, e.name === 'photo' ? [] : e.things); if (e.how === 'sit') sit(c); if (e.how === 'squat') { c.st = 'squat'; } if (e.how === 'walk') go(c, c.o.k === 'f' ? 1.25 : 1.5); }, on(c, e) { if (OWNS[e.name]) { OWNS[e.name](c); c.wear = null; } else if (e.name === 'photo') { c.o = Object.assign({}, c.o, { phone: 1 }); c.wear = null; c.st = 'photo'; } else if (e.how === 'sit') c.sh = e.name; else c.ho = e.name; }, off(c, e) { c.ho = null; c.sh = null; if (e.name === 'photo') c.st = 'idle'; if (OWNS[e.name]) { c.o = Object.assign({}, c.o, { umb: null, phone: 0, ball: null, prop: null }); c.wear = null; } } };
  /* films: an actor with a gesture or with a thing */
  const actor = (c, e) => {
    const a = (H.a = new Actor('any', c)); a.noRest = 1; a.look = null; a.still = 1;
    CINE.on = true; CINE.S = { t: 0, focus: null, to: null, A: {}, own: [], ended: false, later() {}, name: 'test' };
    H.before.push(dt => { CINE.S.t += dt; a.step(dt); });
    if (e.how === 'sit') { a.sit(0, 0, 0, 0.46 * a.size); a.anim = e.clip || 'sit1'; }
    return a;
  };
  const other = (x, z, yaw, size = 1) => ({ x, y: 0, z, yaw, size, o: { size }, b: { x, y: 0, z, yaw }, eye: () => [x, 1.6 * size, z] });
  const OPT = {
    point: () => ({ at: [0.8, 1.3, 3] }), work: () => ({ at: () => [-0.12, 1.08, 0.36] }),
    meet: c => ({ P: () => [0, 1.12 * (c.o.size || 1), 0.5], up: true }), touch: (c, e) => ({ P: () => [(e.side === 'L' ? 0.22 : -0.22) * RS, 1.32 * RS, 0.46 * RS], n: () => [0, 0, 1], f: () => [0, 1, 0.05] }),
    leanto: () => ({ a: 0.2, f: 1 }), pat: () => ({ y: 0 }), hug: c => ({ at: other(0.088, 0.29, PI, 1) }), breast: () => ({}), hips: () => ({}), down: () => ({ y: 1.0 }), wash: () => null, wipe: () => ({ v: null }),
  };
  K_.pose = {
    set(c, e) { const a = actor(c, e); a.sip = e.sip ? 0.6 : 3; },
    on(c, e) { const a = H.a; if (e.thing) a.hold(e.side || 'R', e.thing, e.name); else { const o = OPT[e.name] ? OPT[e.name](c, e) : {}; if (!o) throw new Error('needs a vehicle'); a.g(e.name, Object.assign({ side: e.side || 'R', d: e.d }, o)); } },
    off(c, e) { const a = H.a; if (e.thing) a.hold(e.side || 'R', null); else a.drop(e.name); },
  };
  /* small habits, and the gestures of the street */
  K_.habit = { on(c, e) { MOVE.gesture(c, e.name, e.d ? { d: e.d } : {}); }, off() {} };
  K_.street = { on(c, e) { c.mg = { k: e.name, t: 0, d: e.d, x: e.name === 'shake' ? 0 : c.x + 0.8, z: e.name === 'shake' ? 0 : c.z + 3, b: 0, e: GAME.t + e.d + 0.4 }; }, off() {} };
  /* exercises: one repetition in 2.4 seconds */
  K_.gym = { on(c, e) { c.st = 'gym'; c.ex = { k: e.name, u: 0, m: 0, w: 0, h: 0, f: 0 }; H.gt = 0; }, keep(c, e, dt) { const x = c.ex; H.gt += dt; x.f = Math.min(1, x.f + dt * 2.5); x.u += dt / 2.4; if (x.u >= 1) { x.u -= 1; x.m = 1 - x.m; } }, off(c) { const x = c.ex; H.before.push(dt => { if (c.st !== 'gym') return; x.f = Math.max(0, x.f - dt * 2.5); if (!x.f) { c.st = 'idle'; c.ex = null; } }); } };
  { const f = carry; carry = function (c, d) { f(c, d); if (c === H.c && c.st === 'gym' && c.ex) EX.props(c, (k, m) => H.held.push({ n: 'gym:' + k, m: Float64Array.from(m.elements) })); }; }
  /* key poses (13e): a state of the person with its own clock */
  K_.move = { set(c, e) { if (e.fight) { c.foe = true; c.st = 'guard'; } }, on(c, e) { c.st = e.name; c.at = 0; if (e.vt) c.vt = 0; }, keep(c, e, dt) { if (e.vt) c.vt = (c.vt || 0) + dt; if (e.sp) c.sp = e.sp; if (H.me && e.act) PL.act = e.act; }, off(c, e) { c.st = e.fight ? 'guard' : 'idle'; c.sp = 0; c.at = 0; } };
  /* states of 13c, of the police and of the crews */
  K_.state = { set(c, e) { if (e.near) Object.assign(PL, { x: 0, z: e.near, y: 0, yaw: 0 }); if (e.weapon) c.weapon = e.weapon; if (e.set) Object.assign(c, e.set); }, on(c, e) { c.st = e.st; c.at = e.pre ? -e.pre : 0; if (e.pre) c.pre = e.pre; if (e.on) Object.assign(c, e.on); }, off(c, e) { c.st = 'idle'; if (e.on) for (const k in e.on) c[k] = undefined; } };
  /* weapons in the machine of 19gb, as the crews hold them */
  K_.arm = {
    set(c, e) { const bag = { ammo: {}, mag: {} }; bag.ammo[e.name] = 40; bag.mag[e.name] = 8; const g = (c.arm = gunNew(c, bag)); g.gun = e.st === 'Equipping' ? null : e.name; g.held = true; c.armK = 0; c.armP = 0; c.armY = 0; c.foe = true; },
    on(c, e) { const g = c.arm; g.gun = e.name; g.st = e.st; g.t = 0; g.T = e.T; g.u = 0; g.n = 1; g.loads = 0; },
    keep(c, e, dt) { const g = c.arm; g.t += dt; g.u = Math.min(1, g.t / g.T); if (e.st === 'Aiming' || e.st === 'Firing') c.armK = Math.min(1, c.armK + dt * 5); else c.armK = e.k || 0; if (e.st === 'Firing') g.kick = Math.max(0, 1 - g.t * 5); if (e.st === 'Equipping') g.held = g.u > 0.4; if (e.st === 'Unequipping') g.held = g.u < 0.6; },
    off(c, e) { const g = c.arm; if (e.st === 'Unequipping') g.gun = null; g.st = 'Idle'; g.held = true; g.kick = 0; g.u = 0; H.armOut = c.armK; H.before.push(dt => { c.armK = Math.max(0, c.armK - dt * 5); }); },
  };
  /* at the wheel, on a saddle, behind the driver */
  K_.ride = {
    set(c, e) {
      const v = (H.v = newVeh(e.type, 0, 0, 0, { ai: 'parked', keep: true })); v.id = 40; if (e.key && VEH[e.key]) v.S = VEH[e.key]; v.driver = SHIRT[2]; v.D = { g: 1, brk: 0, thr: 0.3 }; VEHS.push(v);
      const o = c.o; H.me = false; H.c = null;
      H.draw = dt => {
        _e1.set(v.pitch, v.yaw, v.roll, 'YXZ'); _q1.setFromEuler(_e1); _vm.compose(_v1.set(v.x, v.y, v.z), _q1, _v2);
        if (e.seat === 'back') v.rider = o;
        drawDriver(v, _q1);
        H.frame = Float64Array.from(_vm.elements);
        if (!e.seat) {
          const k = e.key || e.type, W = globalThis.__wheels && __wheels[k]; let m = H.frame;
          /* a steering wheel turns in its own slope, as 14j_cabin draws it */
          if (W && W.p && W.tau) { const c = Math.cos(W.tau), s = Math.sin(W.tau), a = wheelTurn(v), ca = Math.cos(a), sa = Math.sin(a); m = Float64Array.from(new THREE.Matrix4().copy(_vm).multiply(new THREE.Matrix4().set(ca, -sa, 0, W.c[0], c * sa, c * ca, -s, W.c[1], s * sa, s * ca, c, W.c[2], 0, 0, 0, 1)).elements); }
          H.held.push({ n: (v.S.pose === 'bike' || v.S.three ? 'bar:' : v.S.pose === 'pull' ? 'cross:' : 'rim:') + k, m });
        }
        const who = e.seat === 'back' ? v.rd : e.seat === 'pax' ? (v.pax || []).find(p => p.seat) : e.seat === 'cond' ? (v.pax || []).find(p => p.cond) : v.hd;
        if (who && H.c !== who) { if (who.o !== o) { who.o = Object.assign({}, o); who.wear = null; } H.c = who; H.got = 0; }
      };
    },
    on() { H.rt = 0; },
    keep(c, e, dt) { const v = H.v; H.rt += dt; const t = H.rt; v.steer = e.act === 'steer' ? 0.55 * Math.sin(t * 1.6) : 0; if (e.act === 'back') v.v = -1.2; if (e.act === 'gear' && (t % 1.6) < dt) { v.D.g = v.D.g === 2 ? 1 : 2; } if (e.act === 'horn') v.honk = t % 1.4 < 0.7 ? 2 : 0; if (e.act === 'bump') { v.roll = 0.05 * Math.sin(t * 7); v.pitch = 0.04 * Math.sin(t * 5); v.y = 0.03 * Math.sin(t * 11); } if (v.S.cycle) v.spin += dt * 3; if (e.act === 'pull') v.v = 1; },
    off() { const v = H.v; v.steer = 0; v.v = 0; v.honk = 0; v.roll = v.pitch = v.y = 0; },
  };
  /* what the hero does with things from the street and with food */
  K_.item = { set(c, e) { PL.item = e.name; if (IT[e.name].w) { PL.weapon = 'bat'; c.weapon = 'bat'; } H.before.push(() => {}); }, on(c, e) { if (e.act === 'throw') { c.st = 'throw'; c.at = 0; PL.act = { k: 'throw', t: 0, dur: 0.52, two: !!IT[e.name].two }; } else if (e.act) { c.st = e.act; c.at = 0; } else if (e.pick) PL.pickT = 0.42; }, keep(c, e, dt) { if (PL.pickT > 0) PL.pickT -= dt; }, off(c) { c.st = 'idle'; PL.act = null; PL.pickT = 0; } };
  K_.food = {
    set(c, e) { if (!H.fm) { H.fm = 1; const f = foodMesh; foodMesh = function (slot, geo) { const m = { matrix: new THREE.Matrix4(), visible: true }; if (H.on) { const k = slot + ':' + H.entry.name; if (H.food.get(k) !== geo) { H.food.set(k, geo); H.geo.delete('food:' + k); } H.later.push(() => H.held.push({ n: 'food:' + k, m: Float64Array.from(m.matrix.elements) })); } return m; }; } },
    on(c, e) { eatStart_(e.name); }, keep(c, e, dt) { if (LIFE.eat) LIFE.eat.t += dt; }, off() { LIFE.eat = null; },
  };
  const eatStart_ = k => { const E = eatWay(k), w = E.w || 'bite'; LIFE.eat = { k, E, w, n: E.n, t: 0, d: 0.45 + E.n * BEAT[w], drink: w === 'sip' || w === 'straw' ? 1 : 0, s: 0, u: 0, x: 0, z: 0, v: null, st: 0 }; };
  H.later = [];

  /* a run: half a second as before, then the interaction, then the way back */
  H.play = (e, b) => {
    H.entry = e; H.make(b);
    const c = H.c, k = K_[e.kind];
    H.ph = 0; H.t0 = e.lead ?? 0.5; H.t1 = H.t0 + e.d; H.t2 = H.t1 + (e.tail ?? 0.7);
    if (k.set) k.set(c, e);
    return H;
  };
  H.next = dt => {
    const e = H.entry, k = K_[e.kind], c = H.c;
    H.later.length = 0;
    if (H.ph === 0 && H.t + dt >= H.t0) { H.ph = 1; k.on(c, e); }
    if (H.ph === 1) { if (k.keep) k.keep(H.c, e, dt); if (H.t + dt >= H.t1) { H.ph = 2; k.off(H.c, e); } }
    const r = H.step(dt);
    for (const f of H.later) f();
    return H.t >= H.t2 ? -1 : r;
  };
  return H;
})();
