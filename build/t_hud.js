/* the whole interface in the whole game, one load: way-finding, every screen, shops on the map, the police's own drawing on it, the cost of a frame.
   node build/simx.js build/t_hud.js     (parts: PART=way,screens,shops,cost) */
const B = require('path').dirname(require('fs').existsSync(__dirname + '/t_way.js') ? __filename : __dirname + '/../build/x');
module.exports = async api => {
  const { ev } = api,
    P = (process.env.PART || 'shops,cost,way,screens').split(',');
  await ev(require(B + '/auto.js'));
  let pass = 0,
    fail = 0;
  const ok = (n, v, d = '') => {
      v ? pass++ : fail++;
      console.log((v ? 'PASS  ' : 'FAIL  ') + n + (d !== '' ? '   ' + d : ''));
    },
    j = JSON.stringify;
  if (P.includes('shops')) {
    const r = await ev(() => {
      const o = {};
      if (!GAME.on) {
        startGame(false);
        step(0.5);
        UI.skip();
        UI.skip();
      }
      if (GAME.active) failMission('x');
      GAME.mission = 3;
      missionMarker();
      tp(...sidewalkNear(690, 285, 200));
      step(1);
      let t = performance.now();
      UI.map(true);
      o.open = Math.round(performance.now() - t);
      o.plan = typeof PLAN !== 'undefined' ? PLAN.n : 0;
      const n = {};
      for (const p of [...POI.fix, ...POI.shops]) n[p.k] = (n[p.k] || 0) + 1;
      o.n = n;
      POI.off.delete('shop');
      const L = POI.shops.map(p => [hyp(p.x - PL.x, p.z - PL.z), p]).sort((a, b) => a[0] - b[0]);
      o.near = L.slice(0, 8).map(q => [q[1].k, poiName(q[1]), Math.round(q[0])]);
      const V = UI.mapv,
        c = UI.el.mapc,
        W = c.clientWidth,
        H = c.clientHeight;
      let hit = 0,
        tried = 0,
        off = 0,
        named = 0;
      for (const [d, p] of L.slice(0, 60)) {
        V.x = V.tx = p.x;
        V.z = V.tz = p.z;
        V.k = V.tk = 4 * uiScale;
        UI.mapDirty = true;
        UI.drawMap(0.05);
        const q = (UI.mapSeen || []).find(s => s.src === p);
        if (!q) continue;
        tried++;
        if (UI.way) UI.dropWay();
        UI.mapMark(q.X - W / 2, q.Y - H / 2);
        if (UI.way && hyp(UI.way.x - p.x, UI.way.z - p.z) < 1) hit++;
        if (UI.way && UI.way.label && UI.way.label !== 'Waypoint') named++;
        if (UI.route && UI.route.pts) {
          const R = UI.route.pts;
          off = Math.max(off, hyp(R[R.length - 2] - p.x, R[R.length - 1] - p.z));
        }
      }
      o.pick = [tried, hit, named, +off.toFixed(1)];
      if (UI.way) UI.dropWay();
      t = performance.now();
      for (let i = 0; i < 20; i++) {
        UI.mapDirty = true;
        V.x = V.tx = 690 + i;
        UI.drawMap(0.02);
      }
      o.draw = +((performance.now() - t) / 20).toFixed(1);
      UI.map(false);
      POI.off.add('shop');
      return o;
    });
    ok(
      'Shops on the map: known by trade and name, a click sets the mark at the door',
      r.n.food > 5 && r.pick[0] > 10 && r.pick[1] === r.pick[0] && r.pick[2] === r.pick[0],
      j(r),
    );
  }
  if (P.includes('cost')) {
    const r = await ev(() => {
      if (!GAME.on) {
        startGame(false);
        step(0.5);
        UI.skip();
        UI.skip();
      }
      if (GAME.active) failMission('x');
      const o = {},
        s = roadSpot(292, 130, 200, 4);
      if (UI.way) UI.dropWay();
      getcar('taxi', s.x, s.z, s.yaw);
      UI.setWay(879, 1408);
      step(1);
      const T = {},
        wrap = (O, k) => {
          const f = O[k];
          T[k] = [0, 0, 0];
          O[k] = function (...a) {
            const t = performance.now.call(performance);
            const q = process ? process.hrtime.bigint() : 0n,
              r = f.apply(this, a),
              d = process ? Number(process.hrtime.bigint() - q) / 1e6 : 0;
            T[k][0] += d;
            T[k][1]++;
            T[k][2] = Math.max(T[k][2], d);
            return r;
          };
          return () => {
            O[k] = f;
          };
        };
      const un = [wrap(UI, 'tick'), wrap(UI, 'drawMini'), wrap(UI, 'guide'), wrap(UI, 'reroute'), wrap(COACH, 'step'), wrap(SV, 'track')];
      for (let i = 0; i < 300; i++) frame(1 / 60);
      un.forEach(f => f());
      for (const k in T) o[k] = [+(T[k][0] / 300).toFixed(3), +T[k][2].toFixed(2), T[k][1]];
      UI.dropWay();
      exitVehicle(true);
      step(0.5);
      return o;
    });
    ok(
      'Cost of the interface per frame, milliseconds here (mean per frame, worst single call, calls in 300 frames), without the drawing itself',
      r.tick[0] < 3,
      j(r),
    );
  }
  console.log(`HUD ${pass} passed, ${fail} failed`);
  if (fail) process.exitCode = 1;
  if (P.includes('way')) await require(B + '/t_way.js')(api);
  if (P.includes('screens')) await require(B + '/t_screens.js')(api);
};
