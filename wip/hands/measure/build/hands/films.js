/* films.js: plays the films of the game without a picture, 30 steps a second, and measures arms, hands and things of everybody in them.
   heavy.sh 450 node --expose-internals --max-old-space-size=420 build/hands/films.js [src=src] [only=M01,M02_open] [out=FILMS.tsv]
   The table is the one of measure.js (film:NAME/actor), behind it: the value while the lens saw that hand (empty: only outside the picture), the name of the shot and the second of the film. Houses, rooms and streets are not there: a hand on a table or a door is measured against its target only */
const fs = require('fs'), path = require('path'), MS = require('./measure.js'), SH = require('./shapes.js');
const RATE = 30;

/* inside the game: one step of everything a film needs */
const STAGE = `
  window.FQ = { goal: new Map(), held: new Map(), seen: null, S: null };
  { const f = reach; reach = function (c, limb, x, y, z, px, py, pz, w = 1, world) { if (c.cine && (limb === 'L' || limb === 'R') && w > 0.02) { const o = [x, y, z]; if (!world) toW(o, x, y, z); const u = limb === 'L' ? 7 : 11, a = SK.lt, len = i => Math.hypot(a[i], a[i + 1], a[i + 2]) * RS; let G = FQ.goal.get(c); if (!G) FQ.goal.set(c, (G = { L: null, R: null })); G[limb] = { x: o[0], y: o[1], z: o[2], w, far: Math.hypot(o[0] - WP[u * 3], o[1] - WP[u * 3 + 1], o[2] - WP[u * 3 + 2]) - len((u + 1) * 3) - len((u + 2) * 3) }; } return f(c, limb, x, y, z, px, py, pz, w, world); }; }
  { let who = null, side = 'R'; const f = placeProp, g = CINE.show;
    placeProp = function (a, s, h, c) { who = c; side = s; f(a, s, h, c); who = null; };
    CINE.show = function (k, x, y, z, q, s = 1) { if (who) { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)); let L = FQ.held.get(who); if (!L) FQ.held.set(who, (L = [])); L.push({ n: 'film:' + k, side, m: Float64Array.from(m.elements) }); } }; }
  { const f = drawPerson; drawPerson = function (c, l) { const r = HUM.rows; f(c, l); if (c.cine && HUM.rows > r && NBn === NB && FQ.seen) FQ.seen(c, SK, RS); }; }
  if (typeof PROLOGUE !== 'undefined') PROLOGUE.tail = null;
  for (const k of ['start', 'hide', 'title', 'ask', 'asking', 'ring']) if (typeof CARD !== 'undefined') CARD[k] = () => {};
  populateReset = () => {}; if (typeof armsOff === 'function') armsOff = () => {}; window.PLAYSCENES = 1; camera.aspect = 16 / 9;
  FQ.sim = HOOK.sim.filter(f => /CINE/.test(String(f))); FQ.draw = HOOK.draw.filter(f => /CINE\\.(fade|n)/.test(String(f)) || f === bodyDraw);
  FQ.start = n => {
    if (FQ.S && !FQ.S.ended) try { CINE.solo = null; FQ.S.finish(true); } catch (e) {}
    for (const a of [...CINE.all]) try { a.leave(); } catch (e) {}
    PEDS.length = 0; VEHS.length = 0; if (typeof SUBS !== 'undefined') SUBS.li = 0; CINE.all.clear(); CINE.solo = CINE.S = CINE.shot = null; CINE.on = false; GAME.on = true; GAME.lock = 0; GAME.active = null; GAME.fade = 0;
    rng = stream(7); fxr = stream(9); GU.uTime.value = 100; GAME.t = 100; Object.assign(PL, { on: null, x: 0, z: 0, y: 0, yaw: 0, sp: 0, item: null, act: null, ride: null, dead: false }); PL.person.st = 'idle'; PL.person.cine = null;
    const S = (FQ.S = new Film(n, SCN[n].again ? SCN[n].again() : {})); S.ph = 0; CINE.solo = S; CINE.fade = 1; CINE.want = 1; return S;
  };
  FQ.step = dt => {
    GU.uTime.value += dt; GAME.t += dt; FDT = dt; if (typeof GAIT !== 'undefined') GAIT.tick++;
    for (const p of [...PEDS]) if (p.brain) p.brain(p, dt);
    if (!PL.on && PL.person.cine) PL.person.cine.step(dt);
    for (const f of FQ.sim) f(dt);
    if (typeof SUBS !== 'undefined' && SUBS.tick && SUBS.cur) SUBS.cur.t += dt;
    if (CINE.camera) CINE.camera(dt);
    camera.updateMatrixWorld(true); camera.updateProjectionMatrix(); camera.getWorldDirection(_v1); camF.x = _v1.x; camF.z = _v1.z;
    FQ.goal.clear(); FQ.held.clear();
    pplBegin(); HUM.cr = 99; HUM.budget = 1e9;
    for (const v of VEHS) if (v.hd || v.driver) { _e1.set(v.pitch, v.yaw, v.roll, 'YXZ'); _q1.setFromEuler(_e1); _vm.compose(_v1.set(v.x, v.y, v.z), _q1, _v2.set(1, 1, 1)); }
    for (const p of PEDS) { animate(p, dt); drawPerson(p, 0); }
    if (!PL.on && !CINE.hide) { animate(PL.person, dt); drawPerson(PL.person, 0); }
    for (const f of FQ.draw) f(dt);
  };`;

async function main(A) {
  const B = await require('./bench.js')({ src: A.src || 'src', packs: ['motion', 'folk', 'film'], skip: A.skip }), ev = B.ev;
  B.ev(fs.readFileSync(path.join(__dirname, 'ingame.js'), 'utf8'), 'ingame.js');
  ev(STAGE, 'films.js');
  const names = ev(`Object.keys(SCN).filter(k => SCN[k] && SCN[k].run)`).filter(n => !A.only || A.only.split(',').some(o => n.startsWith(o)));
  const r = play(B, names, A.out || path.join(__dirname, 'FILMS.tsv'), s => console.log(s));
  return r;
}
function play(B, names, out, say) {
  const FQ = globalThis.FQ, HQ = globalThis.HQ, M = new MS.Meter(HQ, B), ev = B.ev, bodies = new Map(), rows = ['# film/actor\tbody\trate\tmeasure\tvalue\tlimit\tframe\tin the picture\tshot\tsecond'], WP = ev('WP'), WQ = ev('WQ');
  const bodyFor = (c, sk) => { const k = c.o.ty + '|' + (c.o.fat || 0); if (!bodies.has(k)) bodies.set(k, new SH.Body(M.M, sk, globalThis.HUMPARTS(c.o.ty), c.o.fat || 0)); return bodies.get(k); };
  ev(`window.HUMPARTS = ty => (HUM.by[ty] || HUM.types[1]).parts.map(p => p.n); window.CAMQ = camera;`);
  const take = (name, id, c, sk) => M.take({ id: `film:${name}/${id}`, kind: 'film', d: 99, hand: 'both' }, bodyFor(c, sk), RATE), list = [], bad = [];
  for (const name of names) {
    const T = new Map(), shots = [], secs = []; let n = 0, last = null, cut = false, err = '';
    FQ.seen = (c, sk, s) => {
      const id = (c.cine && c.cine.id) || 'someone'; let q = T.get(id);
      if (!q) T.set(id, (q = { H: { P: new Float64Array(165), Q: new Float64Array(220), ph: 1, t0: -9, t1: 1e9, frame: null, goal: null, held: [] }, T: take(name, id, c, sk), V: take(name, id, c, sk), n: 0, seen: 0 }));
      const H = q.H; H.P.set(WP); H.Q.set(WQ); H.s = s; H.t = n / RATE; H.got = 1; H.cut = cut; H.goal = FQ.goal.get(c) || { L: null, R: null }; H.held = FQ.held.get(c) || [];
      /* does the lens see the hand? In the picture and nearer than nine metres */
      H.see = null; q.T.frame(H, n);
      H.see = [27, 39].map(i => { const m = globalThis.CAMQ.matrixWorldInverse.elements, x = WP[i], y = WP[i + 1], z = WP[i + 2], cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cz = m[2] * x + m[6] * y + m[10] * z + m[14], p = globalThis.CAMQ.projectionMatrix.elements; return cz < -0.1 && cz > -9 && Math.abs((cx * p[0]) / cz) < 1.04 && Math.abs((cy * p[5]) / cz) < 1.04; });
      q.n++; if (H.see[0] || H.see[1]) q.seen++; q.V.frame(H, n);
    };
    try {
      const S = FQ.start(name); let still = 0, t0 = -1;
      for (; n < RATE * 240; n++) {
        const sh = ev('CINE.shot'); cut = sh !== last; last = sh; shots[n] = sh ? sh.name || '' : ''; secs[n] = S.t;
        FQ.step(1 / RATE); if (S.wait > 0) S.wait = Math.min(S.wait, 0.05); if (S.ended || !ev('CINE.solo')) break;
        /* a film that waits for an answer goes on by itself after a while */ still = S.t === t0 ? still + 1 : 0; t0 = S.t; if (still > RATE * 12) { err = 'waits for something at ' + S.t.toFixed(1); break; }
      }
    } catch (e) { err = B.where(e.stack || e).split('\n').slice(0, 3).join(' ').slice(0, 260); }
    let f = 0, g = 0;
    for (const [id, q] of T) {
      const R = q.T.end(), V = q.V.end();
      rows.push([`film:${name}/${id}`, 'film', RATE, 'played', q.n, 0, 0, q.seen, '', ''].join('\t'));
      for (const [m, r] of R) {
        if (!(r.v > r.l || (r.l > 0 && r.v > r.l * 0.5))) continue;
        const v = V.get(m), k = v && v.v > r.l ? v.n : r.n;
        if (r.v > r.l) { f++; if (v && v.v > r.l) g++; }
        rows.push([`film:${name}/${id}`, 'film', RATE, m, +r.v.toFixed(1), +(+r.l).toFixed(1), k, v && v.v > -1e8 ? +v.v.toFixed(1) : '', shots[k] || '', k >= 0 && secs[k] !== undefined ? secs[k].toFixed(1) : ''].join('\t'));
      }
    }
    list.push(name); if (err) bad.push(name + ': ' + err);
    say(`${name}: ${(n / RATE).toFixed(0)} s, ${[...T].map(([k, q]) => k + ' ' + Math.round((100 * q.seen) / (q.n || 1)) + '%').join(', ')}; ${f} faults, ${g} in the picture${err ? '; STOPPED ' + err : ''}`);
    fs.writeFileSync(out, rows.join('\n') + '\n');
  }
  return { list, bad };
}
module.exports = { STAGE, play };
if (require.main === module) { const A = Object.fromEntries(process.argv.slice(2).map(a => { const i = a.indexOf('='); return i < 0 ? [a, 1] : [a.slice(0, i), a.slice(i + 1)]; })); main(A).then(r => { console.log(`${r.list.length} films, ${r.bad.length} not to their end`); process.exit(0); }).catch(e => { console.log('FAIL', String(e.stack || e).slice(0, 1500)); process.exit(1); }); }
