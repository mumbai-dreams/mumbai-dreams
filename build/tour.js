/* pictures of what is new, taken in the released page itself (called by final.js when TOUR=1). The game runs by itself, the camera is put where it is needed */
module.exports = async (p, S) => {
  const nap = ms => p.waitForTimeout(ms),
    shot = async n => {
      try {
        await p.screenshot({ path: S + n + '.png', timeout: 240000 });
        console.log('tour', n);
      } catch (e) {
        console.log('tour', n, 'no picture', String(e.message).slice(0, 80));
      }
    },
    ev = (f, a) =>
      p.evaluate(f, a).catch(e => {
        console.log('tour error', String(e.message).slice(0, 300));
      });
  await ev(() => {
    UI.skip && UI.skip();
    UI.skip && UI.skip();
    if (GAME.active) failMission('x');
    GAME.mission = 2;
    missionMarker();
    {
      const u = updateCamera;
      updateCamera = dt => {
        u(dt);
        window.CAMFIX && CAMFIX();
      };
    }
    window.go_ = (x, z) => {
      if (PL.on) exitVehicle(true);
      PL.x = x;
      PL.z = z;
      PL.y = groundAt(x, z, 40);
      PL.vx = PL.vz = 0;
      syncPerson && syncPerson();
    };
    window.look_ = (a, b, f) => {
      window.CAMFIX = () => {
        camera.fov = f || 50;
        camera.updateProjectionMatrix();
        camera.position.set(...a);
        camera.lookAt(...b);
        camera.updateMatrixWorld();
      };
    };
  });
  await nap(2500);
  await ev(() => {
    UI.map(true);
  });
  await nap(1500);
  await shot('tr_map');
  await ev(() => {
    UI.mapToggle('food');
  });
  await nap(2500);
  await shot('tr_mapfood');
  await ev(() => {
    UI.mapToggle('food');
    UI.map(false);
  });
  await ev(() => {
    openSettings('gfx');
  });
  await nap(3000);
  await shot('tr_set');
  await ev(() => {
    openSettings('cam');
  });
  await nap(2000);
  await shot('tr_set2');
  await ev(() => {
    SCR.close();
    pauseGame(false);
  });
  for (const [n, at, a, b, f, h] of [
    ['tr_tower', [-1907, -2262], [-1734, 12, -2158], [-1957, 80, -2278], 60],
    ['tr_gate', [-1907, -2262], [-1907, 1.7, -2264], [-1948, 13, -2275], 62],
  ]) {
    await ev(
      ([at, a, b, f]) => {
        go_(...at);
        look_(a, b, f);
      },
      [at, a, b, f],
    );
    await nap(9000);
    await shot(n);
  }
  await ev(() => {
    const Q = roadSpot(-92, -620, 120, 1),
      C = Math.cos(Q.yaw),
      S = Math.sin(Q.yaw),
      at = (x, z) => [Q.x + x * C + z * S, Q.z - x * S + z * C];
    window.CAMFIX = null;
    go_(...at(-7, -6));
    window.AT_ = at;
    window.Q_ = Q;
  });
  await nap(4000);
  await ev(() => {
    const at = AT_,
      Q = Q_;
    for (let k = VEHS.length - 1; k >= 0; k--) if (hyp(VEHS[k].x - Q.x, VEHS[k].z - Q.z) < 90 && VEHS[k] !== GAME.taxi) VEHS.splice(k, 1);
    ['edd', 'stbus', 'emidi', 'slbus', 'scbus'].forEach((t, k) => {
      const q = at([-1.9, 1.9, -1.9, 1.9, -1.9][k], [6, 14, 21, 30, 36][k]),
        v = newVeh(t, q[0], q[1], Q.yaw + PI + (k % 2 ? PI : 0), { ai: 'parked', keep: true, lights: 1, driver: srgb('#d9d2c4') });
      v.y0 = v.y = groundAt(q[0], q[1], 1);
      VEHS.push(v);
    });
    const c = at(5.6, -5.5),
      t = at(-0.6, 13);
    look_([c[0], 2.3, c[1]], [t[0], 1.7, t[1]], 54);
  });
  await nap(3500);
  await shot('tr_buses');
  await ev(() => {
    window.CAMFIX = null;
    const L = [];
    for (let i = 0; i < PLAN.n && L.length < 400; i += 97) {
      if (PLAN.fl[i] & 3) continue;
      const d = hyp(PLAN.x[i] - 300, PLAN.z[i] + 1500);
      if (d < 160) L.push([d, i]);
    }
    L.sort((a, b) => a[0] - b[0]);
    const i = L.length ? L[0][1] : 0;
    go_(PLAN.x[i], PLAN.z[i]);
  });
  await nap(9000);
  await shot('tr_bazaar');
};
