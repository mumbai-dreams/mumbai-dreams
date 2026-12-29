/* cost.js: what the movement of people costs the processor: a street with thirty people near the lens (walking with bags, umbrellas and telephones, selling, talking with their hands, sitting) and the hero.
   heavy.sh 420 node --expose-internals build/hands/cost.js src=src [people=30] [rounds=7] [seconds=6]
   heavy.sh 800 ... src=before,after     two versions of the game in two processes that take turns, so that both see the same machine
   Printed: median over the rounds, in milliseconds a picture and microseconds for a person and picture: everybody solved bone by bone, and as the game itself limits them (Q.level 2) */
const { fork } = require('child_process'), path = require('path');
const A = Object.fromEntries(process.argv.slice(2).map(a => { const i = a.indexOf('='); return i < 0 ? [a, 1] : [a.slice(0, i), a.slice(i + 1)]; }));
const N = +(A.people || 30), SEC = +(A.seconds || 6), ROUNDS = +(A.rounds || 7), mid = L => L.slice().sort((a, b) => a - b)[L.length >> 1];

/* the street, inside the game */
const STREET = (n, sec) => `window.STREET_ = (all) => {
  rng = stream(7); fxr = stream(9); GU.uTime.value = 100; GAME.t = 100; PEDS.length = 0; VEHS.length = 0; BP.n = 0; Object.assign(PL, { on: null, x: 0.6, z: 2.4, y: 0, yaw: 2.8, sp: 0, item: null, ride: null });
  camera.position.set(0, 1.6, 0); camera.lookAt(0, 1.2, 6); camera.updateMatrixWorld(true); HUM.cr = all ? 99 : 8; HUM.budget = 1e9;
  const has = Object.keys(ROLE).filter(k => { try { const o = roleOf(RNG(31), k); return o.hold && HOLD[o.hold]; } catch (e) { return false; } }), T = ['point', 'heart', 'shrug', 'namaste', 'give', 'up'], S = ['textS', 'sipS', 'chatL', 'chatR'];
  for (let i = 0; i < ${n}; i++) {
    const q = i % 6, a = ((i * 0.618) % 1 - 0.5) * 1.1, d = 2.4 + ((i * 0.382) % 1) * 6, x = Math.sin(a) * d, z = Math.cos(a) * d;
    const c = newPerson(RNG(40 + i * 7), q === 1 || q === 4 ? has[(i * 5) % has.length] : i % 2 ? 'man' : 'woman', x, 0, z, (i * 2.4) % 6.28);
    c.id = 100 + i; c.x0 = x; c.z0 = z;
    if (q === 0 || q === 3) { c.st = 'walk'; c.sp = 1.1 + (i % 5) * 0.12; if (i % 4 === 0) c.ho = ['bagR', 'text', 'umb', 'strap'][(i >> 2) % 4]; }
    if (q === 2) { c.tk = T[i % T.length]; }
    if (q === 5) { c.st = 'sit'; c.sh = S[i % S.length]; }
    PEDS.push(c);
  }
  PL.person = PL.person || newPerson(RNG(5), 'cabbie', 0, 0, 0, 0); Object.assign(PL.person, { x: PL.x, y: 0, z: PL.z, yaw: PL.yaw, st: 'idle' });
};
window.PICTURES = (frames, all) => {
  const dt = 1 / 60, D = HOOK.draw.filter((f, i) => { let k = ''; for (const j of __jobs) if (i < j[2]) { k = j[0]; break; } return /^13/.test(k) || f.name === 'ARMDRAW2'; }); let solved = 0;
  for (let k = 0; k < frames; k++) {
    GU.uTime.value += dt; GAME.t += dt; FDT = dt; if (typeof GAIT !== 'undefined') GAIT.tick++;
    pplBegin(); if (all) { HUM.cr = 99; HUM.budget = 1e9; }
    for (const p of PEDS) {
      if (p.st === 'walk') { p.x += Math.sin(p.yaw) * p.sp * dt; p.z += Math.cos(p.yaw) * p.sp * dt; if (hyp(p.x - p.x0, p.z - p.z0) > 1.6) p.yaw += dt * 2.5; }
      if (p.tk && !(p.mg && p.mg.e > GAME.t)) p.mg = { k: p.tk, t: 0, d: 2.6, x: 0, z: 0, b: 0, e: GAME.t + 3.4 };
      animate(p, dt); drawPerson(p, 0);
    }
    animate(PL.person, dt); drawPerson(PL.person, 0); solved += HUM.rows;
    pplEnd(); for (const f of D) f(dt);
  }
  return solved / frames;
};`;

async function child() {
  const B = await require('./bench.js')({ src: process.argv[3] }), ev = B.ev;
  ev(`if (typeof NEARP !== 'undefined') NEARP.live = NEARP.on = false;`);
  ev(STREET(+process.argv[4], +process.argv[5]), 'street.js');
  const F = Math.round(+process.argv[5] * 60);
  /* a fixed piece of arithmetic tells how fast the machine is just now */
  const speed = () => { const c = process.cpuUsage().user; let x = 0.3; for (let i = 0; i < 6e6; i++) x = Math.sin(x) + 1.0001; return [(process.cpuUsage().user - c) / 1000, x][0]; };
  process.on('message', m => { if (m === 'end') process.exit(0); try { ev(`STREET_(${m.all})`); const w = speed(), c = process.cpuUsage(), solved = ev(`PICTURES(${F}, ${m.all})`), e = process.cpuUsage(c); process.send({ ms: (e.user + e.system) / 1000 / F, solved, w }); } catch (er) { process.send({ err: B.where(er.stack).slice(0, 600) }); } });
  process.send({ ready: Math.round(process.memoryUsage().rss / 1048576) });
}
async function parent() {
  const src = String(A.src || 'src').split(','), P = [];
  const ask = (p, m) => new Promise(r => { p.once('message', r); if (m) p.send(m); });
  for (const s of src) { const p = fork(__filename, ['child', s, N, SEC], { execArgv: ['--expose-internals', '--max-old-space-size=330', '--max-semi-space-size=4'] }); P.push(p); const r = await ask(p); console.log(`${s}: ready, ${r.ready} MB`); }
  for (const all of [1, 0]) {
    const T = src.map(() => []), W = src.map(() => []), S = src.map(() => 0);
    for (let k = -2; k < ROUNDS; k++) for (let i = 0; i < P.length; i++) { const r = await ask(P[i], { all }); if (r.err) { console.log(src[i] + ' ERR ' + r.err); process.exit(1); } S[i] = r.solved; if (k >= 0) { T[i].push(r.ms); W[i].push(r.w); } }
    console.log(`\n${N} people and the hero, ${all ? 'everybody solved bone by bone' : 'as the game limits them'}, ${ROUNDS} rounds of ${SEC} s in turn`);
    src.forEach((s, i) => console.log(`${s}: ${mid(T[i]).toFixed(2)} ms a picture (${Math.min(...T[i]).toFixed(2)} to ${Math.max(...T[i]).toFixed(2)}), solved ${S[i].toFixed(1)} people, ${((mid(T[i]) * 1000) / S[i]).toFixed(0)} microseconds each; speed of the machine ${mid(W[i]).toFixed(0)} ms${i ? `; against the first ${(mid(T[i]) - mid(T[0]) >= 0 ? '+' : '') + (mid(T[i]) - mid(T[0])).toFixed(2)} ms` : ''}`));
  }
  for (const p of P) p.send('end');
}
(process.argv[2] === 'child' ? child() : parent()).catch(e => { console.log('FAIL', String(e.stack || e).slice(0, 1500)); process.exit(1); });
