/* t_handview.js: test of the debug picture (src/13ci_handview.js): costs nothing before it is switched on, reads the same angles as angles.js, draws lines, keeps faults with their pose, plays them again.
   node --expose-internals build/hands/t_handview.js [src=folder], or as a job of serve.js */
const fs = require('fs'), path = require('path');
async function test({ B, HQ, need, log }) {
  const ev = B.ev, out = [], ok = (n, v, t = '') => { out.push(!!v); log((v ? 'ok   ' : 'FAIL ') + n + (t !== '' ? ': ' + t : '')); };
  /* a fresh copy under a name of its own, so that the test can be repeated in a running game */
  B.run(fs.readFileSync(path.join(B.dir, '13ci_handview.js'), 'utf8').replace('const HANDVIEW =', 'globalThis.HV_TEST ='), '13ci_handview.js');
  HQ = globalThis.HQ;
  const L = need('list.js')(B), AN = need('angles.js'), MS = need('measure.js'), M = new MS.Meter(HQ, B);
  const n0 = ev('HOOK.draw.length'), k0 = ev('scene.children.length'); ev('window.R0 = reach; window.D0 = drawPerson; window.F0 = renderFrame; HV_TEST.on; HV_TEST.log.length');
  ok('off: nothing is hooked in', ev(`HV_TEST.on === false && scene.children.length === ${k0} && HOOK.draw.length === ${n0} && reach === R0 && drawPerson === D0`));
  /* the same movement with and without it: not one number may differ */
  const play = (id, b = 'm-normal') => { const e = L.find(q => q.id === id); HQ.play(e, b); const P = []; let r = 0; while (r >= 0) { r = HQ.next(1 / 60); if (HQ.got) P.push(HQ.P[27], HQ.P[28], HQ.P[39], HQ.P[40], HQ.Q[36], HQ.Q[52]); if (ev('HV_TEST.on')) ev('HOOK.draw[HOOK.draw.length - 1](0.016)'); } return P; };
  const a = play('pose:print+photo'); ev('HV_TEST.on = true'); const b = play('pose:print+photo');
  ok('switched on it moves nobody', a.length === b.length && a.every((v, i) => v === b[i]), a.length + ' numbers');
  ok('lines are drawn', ev('scene.children[scene.children.length - 1].geometry.drawRange.count') > 200, ev('scene.children[scene.children.length - 1].geometry.drawRange.count / 2') + ' lines' + (ev('HV_TEST.oops') ? ', ' + ev('HV_TEST.oops') : ''));
  ok('all numbers are numbers', ev(`(() => { const g = scene.children[scene.children.length - 1].geometry, a = g.attributes.position.array; for (let i = 0; i < g.drawRange.count * 3; i++) if (!(Math.abs(a[i]) < 1e4)) return false; return true; })()`));
  ok('a fault is kept', ev('HV_TEST.log.length') > 0, ev(`HV_TEST.log.slice(0, 3).map(e => e.faults.map(f => f.join(' ')).join(', ')).join(' | ')`));
  ok('it comes back as text', ev('JSON.parse(HV_TEST.save())[0].P.length') > 60); ok('it is played again', ev('!!HV_TEST.play(0)')); ev('HOOK.draw[HOOK.draw.length - 1](0.016); HV_TEST.play(-1)');
  /* its angles against those of the measurement */
  ev(`window.HV_READ = () => { const o = []; for (const l of [true, false]) o.push(HV_TEST.angles(l)); return o; };`);
  let worst = { bend: 0, side: 0, roll: 0, elbow: 0, hinge: 0 }, n = 0;
  if (ev('!!HV_TEST.angles')) for (const [id, bd] of [['hold:hips', 'm-normal'], ['pose:chin', 'f-normal'], ['move:f_jab', 'm-heavy'], ['hold:paper+paper', 'f-tall'], ['street:heart', 'm-small'], ['clip:wave', 'm-normal']]) {
    const e = L.find(q => q.id === id); if (!e) { log('no ' + id); continue; } const sk = ev(`HUM.sk.${HQ.bodies[bd].k}`), body = M.body(bd, sk), prep = AN.prepare(sk, body.dir); HQ.play(e, bd); let r = 0; while (r >= 0) { r = HQ.next(1 / 30); if (!HQ.got) continue; const q = ev("HV_READ()"); for (const s of [0, 1]) { const w = AN.read(prep, HQ.P, HQ.Q, HQ.s, s, {}, true); n++; for (const k in worst) { if (k === 'hinge' && w.elbow < 30) continue; let d = Math.abs(w[k] - q[s][k]); if (d > 180) d = 360 - d; if (d > worst[k]) worst[k] = d; } } }
  }
  ok('the same angles as the measurement', n > 500 && Object.values(worst).every(v => v < 1.5), n + ' arms, largest difference ' + Object.entries(worst).map(([k, v]) => k + ' ' + v.toFixed(2)).join(', '));
  /* what it costs while on */
  const cost = on => { ev('HV_TEST.on = ' + on); const e = L.find(q => q.id === 'hold:hips'); HQ.play(e, 'm-normal'); const c = process.cpuUsage().user; let r = 0, k = 0; while (r >= 0) { r = HQ.next(1 / 240); k++; if (on) ev('HOOK.draw[HOOK.draw.length - 1](0.004)'); } return (process.cpuUsage().user - c) / k; };
  cost(false); const off = cost(false), on = cost(true); log(`one person: ${off.toFixed(0)} microseconds a picture off, ${on.toFixed(0)} on`); ev('HV_TEST.on = false');
  log(out.every(Boolean) ? `ALL ${out.length} OK` : `${out.filter(v => !v).length} OF ${out.length} FAILED`);
  return out.every(Boolean) ? 'pass' : 'fail';
}
module.exports = test;
if (require.main === module)
  (async () => {
    const A = Object.fromEntries(process.argv.slice(2).map(a => { const i = a.indexOf('='); return i < 0 ? [a, 1] : [a.slice(0, i), a.slice(i + 1)]; }));
    const B = await require('./bench.js')({ src: A.src || 'src' }); B.ev(fs.readFileSync(path.join(__dirname, 'ingame.js'), 'utf8'), 'ingame.js');
    const r = await test({ B, HQ: globalThis.HQ, need: f => require('./' + f), log: (...a) => console.log(...a) }); process.exit(r === 'pass' ? 0 : 1);
  })().catch(e => { console.log('FAIL', String(e.stack || e).slice(0, 1500)); process.exit(1); });
