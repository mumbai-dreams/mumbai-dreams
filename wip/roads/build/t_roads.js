/* t_roads.js : what stands and lies on the road, in the running game; one line per check (heavy.sh 800 node build/lite.js build/t_roads.js) */
module.exports = async ({ ev }) => {
  await ev(require('./auto.js'));
  const R = [], ok = (n, v, d = '') => { R.push(!!v); console.log((v ? 'PASS' : 'FAIL') + '  ' + n + '  ' + (typeof d === 'string' ? d : JSON.stringify(d))); };
  await ev(() => { startGame(false); step(1); failMission('x'); GAME.mission = 99; UI.skip(); UI.skip(); WX.auto = false; WX.target = WX.rain = 0; step(1); });
  let r = await ev(() => ({ signs: ROADKIT.signs.length, boards: ROADKIT.boards.length, humps: ROADKIT.humps.length, slabs: ROADKIT.ramps.filter(q => !q.off).length, n: ROADKIT.n, writing: !!ROADKIT.mesh && ROADKIT.mesh.geometry.attributes.position.count }));
  ok('signs, boards, humps and dropped kerbs are planned', r.signs > 1000 && r.boards > 300 && r.humps > 150 && r.slabs > 400 && r.writing > 3000, r);
  /* the places a player knows: enough time for the street cells, the wheel tracks and the walking network */
  for (const [n, x, z] of [['start', 330, 640], ['Regal', 790, 1010], ['CSMT', 1010, -440], ['Kalbadevi', 560, -1500], ['Marine Drive', -100, -420]]) {
    r = await ev(a => { tp(...sidewalkNear(a[0], a[1], 200)); step(5); let c = 0, bad = 0; const near = []; scene.traverse(o => { const g = o.geometry, p = g && g.attributes && g.attributes.position; if (!p || !o.visible) return; const A = p.array; if (A && A.length < 3e6) { if (Number.isNaN(A[0]) || Number.isNaN(A[A.length - 1])) bad++; c++; } }); return { meshes: c, broken: bad, tracks: ROADWEAR.mesh ? ROADWEAR.n : 0, zebras: RPAINT.zeb.length, walk: WALKNET.ready, vehicles: VEHS.length, moving: VEHS.filter(v => v.v > 1).length, people: PEDS.length }; }, [x, z]);
    ok(n + ': the streets are built, tracks lie on them, traffic drives', r.broken === 0 && r.tracks > 0 && r.moving > 3, r);
  }
  /* the plan's zebras: every dropped kerb at the end of one */
  r = await ev(() => { const E = []; for (const q of RPAINT.zeb) for (const k of [q.l, -q.r]) E.push([q.x + q.dz * k, q.z - q.dx * k]); let n = 0; const L = ROADKIT.ramps.filter(q => !q.off), far = []; for (const q of L) { const d = Math.min(...E.map(e => hyp(e[0] - q.x, e[1] - q.z))); if (d < 1.45) n++; else far.push([Math.round(q.x), Math.round(q.z), +d.toFixed(1)]); } return { zebras: RPAINT.zeb.length, slabs: L.length, atAZebra: n, far: far.slice(0, 6) }; });
  ok('every dropped kerb lies at the end of a zebra', r.zebras > 340 && r.atAZebra > r.slabs - 4, r);
  /* the player walks from the road over a dropped kerb onto the pavement */
  r = await ev(() => { const q = ROADKIT.ramps.filter(k => !k.off).sort((a, b) => hyp(a.x - 450, a.z - 560) - hyp(b.x - 450, b.z - 560))[0], H = []; let top = 0; for (let t = -.5; t < 1.9; t += .1) { const y = groundAt(q.x + q.ux * t, q.z + q.uz * t, .3); if (H.length) top = Math.max(top, y - H[H.length - 1]); H.push(+y.toFixed(3)); } return { x: Math.round(q.x), z: Math.round(q.z), H, highestStep: +top.toFixed(3) }; });
  ok('a dropped kerb is a slope and no step', r.highestStep < .05 && Math.abs(r.H[0]) < .03 && r.H[r.H.length - 1] > .14, r);
  /* a taxi alone on a street with a hump: he brakes for it, and it lifts him */
  r = await ev(() => { let best = null; for (const q of ROADKIT.humps) { const e = MAP.edges[q.e], s = q.s; if (s < 50 || e.len - s < 25 || SIG.at.has(dirId(e, 1))) continue; best = q; break; } if (!best) return null; const e = MAP.edges[best.e], o = {}; tp(...sidewalkNear(best.x, best.z, 60)); step(1); for (const v of VEHS) if (hyp(v.x - best.x, v.z - best.z) < 90) v.gone = 1; step(.1); const v = newVeh('taxi', 0, 0, 0, { ai: 'lane' }), s = best.s - 45, off = laneX(e, 1, 0, s); laneAt(e, 1, s, off, o); Object.assign(v, { x: o.x, z: o.z, yaw: Math.atan2(o.dx, o.dz), e, d: 1, s, k: 0, off, tOff: off, aOff: off, v: 8, keep: true }); VEHS.push(v); let slow = 99, high = 0, fast = 0; for (let i = 0; i < 400 && v.e === e && v.s < best.s + 14; i++) { step(1 / 30); const d = best.s - v.s; if (Math.abs(d) < 3) { slow = Math.min(slow, v.v); high = Math.max(high, v.y0 || 0); } else if (d > 20) fast = Math.max(fast, v.v); } const y = groundAt(best.x, best.z, .3); v.keep = false; v.gone = 1; return { kind: best.k ? 'asphalt' : 'rubber', before: +fast.toFixed(1), over: +slow.toFixed(1), lifted: +high.toFixed(3), hump: +y.toFixed(3), past: +(v.s - best.s).toFixed(1) }; });
  ok('a driver brakes for a hump and rolls over it', r && r.over < 5 && r.past > 5 && r.hump > .03, r);
  r = await ev(() => { let got = null; WALKNET.ask(PL.x, PL.z, PL.x + 180, PL.z + 120, w => { got = w || 'none'; }); step(3); return { ready: WALKNET.ready, len: got && got.len ? Math.round(got.len) : got, points: got && got.pts ? got.pts.length : 0 }; });
  ok('the walking network answers', r.ready && r.points > 1, r);
  console.log(R.filter(Boolean).length + ' of ' + R.length + ' passed');
};
