/* a short tour of the merged game: V=street,talk,heli,boat,hold,film,road  one picture each */
module.exports = async ({ ev, shot, p }) => {
  const A = require('./auto.js');
  await ev(A);
  const V = (process.env.V || 'street,talk,heli,boat').split(',');
  await ev(() => {
    startGame(false);
    step(1);
    failMission('x');
    GAME.mission = 99;
    UI.skip();
    UI.skip();
    UI.bT = 0.01;
    UI.hT = 0.01;
    UI.tt = 0.01;
    WX.auto = false;
    WX.target = WX.rain = 0;
    document.querySelectorAll('#ban,#hint').forEach(e => (e.style.opacity = 0));
    const u = updateCamera;
    updateCamera = d => {
      u(d);
      window.CAMX && CAMX();
    };
    window.look = (c, t, f) => {
      window.CAMX = c
        ? () => {
            camera.fov = f || 55;
            camera.updateProjectionMatrix();
            camera.position.set(...c);
            camera.lookAt(...t);
            camera.updateMatrixWorld();
          }
        : null;
    };
  });
  const S = {
    street: () => {
      setHour(16.6);
      tp(...sidewalkNear(620, -1010, 200));
      step(6);
      CAM.snap = true;
      step(0.3);
    },
    noon: () => {
      setHour(12.2);
      tp(...sidewalkNear(1000, -1650, 200));
      step(6);
      CAM.snap = true;
      step(0.3);
    },
    marine: () => {
      setHour(17.6);
      tp(-104, -260, 0.4);
      step(6);
    },
    csmt: () => {
      setHour(18.2);
      tp(...sidewalkNear(1010, -700, 200));
      step(8);
      const n = PEDS.filter(p => hyp(p.x - PL.x, p.z - PL.z) < 60).length;
      look([PL.x + 6, 3.4, PL.z + 8], [PL.x - 14, 1.2, PL.z - 22], 58);
      step(0.1);
      return n + ' people within 60 m';
    },
    bazaar: () => {
      setHour(17.3);
      tp(...sidewalkNear(1050, -1830, 200));
      step(8);
      const e = nearestEdge(PL.x, PL.z, 60),
        o = edgeAt(e.e, e.s, {});
      look([o.x - o.dx * 4, 3.1, o.z - o.dz * 4], [o.x + o.dx * 22, 1.0, o.z + o.dz * 22], 56);
      step(0.1);
      return PEDS.filter(p => hyp(p.x - PL.x, p.z - PL.z) < 60).length + ' people within 60 m';
    },
    gate: () => {
      setHour(17);
      tp(...sidewalkNear(1010, 1330, 300));
      step(8);
      return PEDS.filter(p => hyp(p.x - PL.x, p.z - PL.z) < 60).length;
    },
    talk: () => {
      setHour(17);
      tp(...sidewalkNear(620, -1010, 200));
      step(5);
      let b = null,
        d = 1e9;
      for (const q of PEDS) {
        const e = hyp(q.x - PL.x, q.z - PL.z);
        if (q.mode === 'walk' && !q.foe && e < d && TALK.can(q)) {
          d = e;
          b = q;
        }
      }
      if (!b) return 'nobody';
      PL.x = b.x + Math.sin(b.yaw) * 1.3;
      PL.z = b.z + Math.cos(b.yaw) * 1.3;
      PL.yaw = b.yaw + Math.PI;
      step(0.2);
      TALK.start(b);
      step(2.5);
      return b.o.ty;
    },
    heli: () => {
      const h = newHeli('police', PL.x + 30, 60, PL.z - 60, 1);
      tp(-104, -260, 0.4);
      h.x = -60;
      h.z = -330;
      h.y = h.y0 = 32;
      step(0.2);
      look([-90, 34, -290], [-60, 33, -330], 50);
      step(0.5);
      return h.type || h.k;
    },
    boat: () => {
      look(null);
      const b = VEHS.find(v => /boat|launch/.test(v.type || ''));
      return VEHS.filter(v => v.S && v.S.boat).length + ' ' + (typeof BOATS !== 'undefined' ? Object.keys(BOATS) : '');
    },
  };
  for (const k of V) {
    console.log(k, await ev(f => (0, eval)('(' + f + ')()'), S[k].toString()));
    await shot('look_' + k);
  }
};
