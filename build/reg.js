/* full regression with the simulated player: every mission, a fare, a whole race lap, every vehicle, running and jumping, police, save and continue, day times */
module.exports = async ({ ev, shot, p }) => {
  const A = require('./auto.js');
  await ev(A);
  const R = [];
  const ok = async (n, v, d = '') => {
    const fx = await ev(() =>
      JSON.stringify([+finalPass.uniforms.uFade.value.toFixed(2), !!GAME.fade, GAME.paused, PL.dead, +EYE.a.toFixed(2)]),
    );
    R.push([n, !!v, d]);
    console.log((v ? 'PASS' : 'FAIL') + '  ' + n + '  ' + d + (process.env.FX ? '   ' + fx : ''));
  };
  const only = (process.env.ONLY || '').split(',').filter(Boolean),
    want = n => !only.length || only.includes(n),
    J = async () => Object.assign(JSON.parse(await ev(() => info())), { why: await ev(() => (window.WHYS || []).slice(-3)) });
  const heal = () =>
    ev(() => {
      if (PL.on) PL.on.hp = Math.max(PL.on.hp, 70);
      PL.hp = Math.max(PL.hp, 70);
      WANTED.heat = 0;
    });
  const drive = async (n, cond) => {
    let last = '',
      same = 0;
    for (let i = 0; i < n; i++) {
      await heal();
      const r = await ev(() => {
        const m = (FARE.st ? FARE.m : null) || MARK.list.find(q => q.icon === 'M' && !q.hide);
        if (m && PL.on && (!AUTO || AUTO.x !== m.x || AUTO.z !== m.z)) AUTO = { x: m.x, z: m.z, top: 15 };
        if (!m) AUTO = null;
        const x = PL.x,
          z = PL.z;
        step(4);
        /* stuck in a jam: do what a player does, use another street */ if (
          PL.on &&
          AUTO &&
          hyp(PL.x - x, PL.z - z) < 1.5 &&
          hyp(AUTO.x - PL.x, AUTO.z - PL.z) > 12
        ) {
          window.JAM = (window.JAM || 0) + 1;
          if (JAM > 2) {
            const v = PL.on,
              s = roadSpot(v.x + (rng() - 0.5) * 60, v.z + (rng() - 0.5) * 60, 70, 3);
            v.x = s.x;
            v.z = s.z;
            v.yaw = s.yaw;
            v.vx = v.vz = v.v = 0;
            AUTO.r = null;
            JAM = 0;
          }
        } else window.JAM = 0;
        return info();
      });
      const j = JSON.parse(r);
      if (cond(j)) return j;
      if (j.obj !== last) {
        last = j.obj;
      }
    }
    return null;
  };
  await ev(() => {
    startGame(false);
    step(1);
  });
  if (want('m1')) {
    await ev(() => {
      const t = GAME.taxi;
      enterVehicle(t);
      t.ai = 'player';
      step(1);
    });
    const r = await drive(130, j => j.mis === 1);
    await ok(
      'Mission 1 Bohni, driven from Marine Drive to Churchgate to the Gateway',
      r && r.rs > 340,
      r ? 'money ₹' + r.rs : 'did not finish: ' + JSON.stringify(await J()),
    );
  } else
    await ev(() => {
      failMission('test');
      UI.skip();
      UI.skip();
      GAME.mission = 1;
      missionMarker();
      step(1);
    });
  await ev(() => {
    window.WHYS = [];
    if (!window.WHY_ON) {
      window.WHY_ON = 1;
      const f = failMission;
      failMission = function (w) {
        if (w !== 'x' && w !== 'test')
          WHYS.push(
            String(w) +
              ' @' +
              (GAME.t | 0) +
              ' s, at ' +
              (PL.x | 0) +
              ',' +
              (PL.z | 0) +
              ' ' +
              (PL.on ? PL.on.type : 'on foot') +
              ', stars ' +
              WANTED.stars,
          );
        return f.apply(this, arguments);
      };
    }
  });
  const go = async k =>
    ev(k => {
      if (PL.on) exitVehicle(true);
      AUTO = null;
      if (GAME.active) failMission('x');
      GAME.mission = k;
      missionMarker();
      const m = STORY[k].mk;
      tp(m.x, m.z, 0);
      step(1.4);
      let n = 0;
      while (!GAME.active && n++ < 8) {
        interact();
        step(0.4);
      }
      return !!GAME.active;
    }, k);
  if (want('m2')) {
    await go(1);
    await ev(() => {
      step(9);
      FIGHT = true;
    });
    let r = null;
    for (let i = 0; i < 30 && !r; i++) {
      await ev(() => {
        PL.hp = Math.max(PL.hp, 60);
        step(2);
      });
      const j = await J();
      if (j.mis === 2) r = j;
    }
    await ev(() => {
      FIGHT = false;
    });
    await ok('Mission 2 Hafta, three crew men beaten, bat unlocked', r && (await ev(() => PL.hasBat)), r ? '' : JSON.stringify(await J()));
  }
  if (want('m3')) {
    await go(2);
    await ev(() => {
      step(6);
      const s = roadSpot(PL.x, PL.z, 120, 4);
      getcar('taxi', s.x, s.z, s.yaw);
      step(0.5);
    });
    const r = await drive(120, j => j.mis === 3 || !j.act);
    await ok('Mission 3 Dabba Express, four tiffins on the clock', r && r.mis === 3, r ? r.ban : JSON.stringify(await J()));
  }
  if (want('m4')) {
    await go(3);
    await ev(() => {
      step(6);
      PL.hasBat = true;
      PL.weapon = 'bat';
      FIGHT = true;
    });
    let r = null;
    for (let i = 0; i < 70 && !r; i++) {
      await ev(() => {
        PL.hp = 100;
        step(2);
      });
      const j = await J();
      if (j.mis === 4) r = j;
    }
    await ev(() => {
      FIGHT = false;
    });
    await ok(
      'Mission 4 Adda, corner taken from the Causeway Boys',
      r && (await ev(() => TURF[0].own)),
      r ? 'turfs ' + (await ev(() => TURF.filter(t => t.own).length)) : JSON.stringify(await J()),
    );
  }
  if (want('m5')) {
    await go(4);
    await ev(() => {
      step(2);
      const s = roadSpot(PL.x, PL.z, 120, 3);
      getcar('sedan', s.x, s.z, s.yaw);
      step(4);
    });
    let r = null;
    for (let i = 0; i < 300 && !r; i++) {
      await ev(() => {
        const v = VEHS.find(v => v.ai === 'rocky');
        if (v && PL.on) {
          if (!TRAIL || TRAIL.v !== v) TRAIL = { v, p: [[v.x, v.z]], i: 0 };
          if (hyp(v.x - PL.x, v.z - PL.z) > 55) {
            const q = PL.on,
              P = TRAIL.p,
              k = P[Math.max(0, P.length - 6)];
            q.x = k[0];
            q.z = k[1];
            q.yaw = Math.atan2(v.x - k[0], v.z - k[1]);
            q.vx = v.vx;
            q.vz = v.vz;
          }
        } else {
          TRAIL = null;
          if (PEDS.some(p => p.foe && p.st !== 'down')) {
            if (PL.on) {
              PL.on.vx = PL.on.vz = PL.on.v = 0;
              exitVehicle(true);
            }
            FIGHT = true;
          }
        }
        PL.hp = 100;
        if (PL.on) PL.on.hp = 100;
        WANTED.heat = 0;
        step(2);
      });
      const j = await J();
      if (j.mis === 5) r = j;
    }
    await ev(() => {
      TRAIL = null;
      FIGHT = false;
    });
    await ok("Mission 5 Queen's Necklace, Rocky caught", r, r ? r.ban : JSON.stringify(await J()));
  }
  if (want('m6')) {
    let r = null;
    await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      GAME.mission = 99;
      missionMarker();
      TURF.forEach((t, i) => (t.own = i !== 4));
      GAME.stats.turfs = 5;
      GAME.done = false;
      PL.hasBat = true;
      PL.weapon = 'bat';
      const t = TURF[4];
      tp(t.ax + 5, t.az + 5, 0);
      step(1.5);
      let n = 0;
      while (!GAME.war && n++ < 8) {
        interact();
        step(0.4);
      }
      if (!GAME.war) startWar(t);
      FIGHT = true;
    });
    for (let i = 0; i < 90 && !r; i++) {
      await ev(() => {
        PL.hp = 100;
        WANTED.heat = 0;
        step(2);
      });
      const q = await ev(() => [GAME.done, TURF.filter(t => t.own).length, !!GAME.war]);
      if (q[0]) r = q;
      else if (!q[2])
        await ev(() => {
          startWar(TURF[4]);
        });
    }
    await ev(() => {
      FIGHT = false;
    });
    await ok('Ending: the sixth corner is won and the city celebrates', r && r[1] === 6, JSON.stringify(r || (await J())));
    await ev(() => {
      step(3);
    });
  }
  if (want('raid')) {
    let r = null;
    await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      GAME.mission = 99;
      missionMarker();
      const t = TURF[0];
      t.own = true;
      PL.hasBat = true;
      PL.weapon = 'bat';
      window.CASH0 = PL.money;
      tp(t.ax + 3, t.az + 3, 0);
      step(1);
      startWar(t, true);
      FIGHT = true;
    });
    for (let i = 0; i < 60 && !r; i++) {
      await ev(() => {
        PL.hp = 100;
        WANTED.heat = 0;
        step(2);
      });
      if (!(await ev(() => !!GAME.war))) r = await ev(() => [TURF[0].own, PL.money - CASH0]);
    }
    await ev(() => {
      FIGHT = false;
      step(2);
    });
    await ok('A crew comes back for its corner and is beaten off', r && r[0] && r[1] >= 300, JSON.stringify(r));
  }
  if (want('fare')) {
    await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      GAME.mission = 99;
      missionMarker();
      const s = roadSpot(-90, -300, 80, 1);
      getcar('taxi', s.x, s.z, s.yaw);
      step(3);
    });
    const f0 = await ev(() => GAME.stats.fares);
    const r = (await drive(150, j => false === true)) || null;
    const f1 = await ev(() => GAME.stats.fares);
    await ok('Taxi fares picked up and paid', f1 > f0, 'fares ' + (f1 - f0) + ', money ₹' + (await ev(() => PL.money)));
    await ev(() => {
      AUTO = null;
      if (PL.on) exitVehicle(true);
      step(0.5);
    });
  }
  if (want('race')) {
    const r = await ev(() => {
      if (FARE.st) cancelFare('');
      const s = RACE.m;
      getcar('sedan', s.x, s.z, 0);
      step(0.5);
      interact();
      step(1);
      return RACE.on + ' ' + RACE.cp.length + ' ' + UI.ot;
    });
    await ok('Necklace Night Race starts', /^true/.test(r), r);
    await ev(() => {
      if (RACE.on) {
        RACE.t = RACE.limit + 1;
        step(1);
      }
    });
    await ok('Race ends when the clock runs out', !(await ev(() => RACE.on)));
  }
  if (want('lap')) {
    const r = await ev(() => {
      if (PL.on) exitVehicle(true);
      if (FARE.st) cancelFare('');
      if (GAME.active) failMission('x');
      GAME.mission = 99;
      missionMarker();
      CONFIG.crash_damage.value = 0;
      CONFIG.mission_time.value = 2;
      /* the simulated driver is no racer: double time */ const s = RACE.m;
      getcar('sedan', s.x, s.z, 0);
      step(0.5);
      interact();
      step(1);
      window.LAPJ = 0;
      return RACE.on;
    });
    let q = [0, 0, true];
    for (let i = 0; i < 460 && q[2]; i++) {
      await heal();
      q = await ev(() => {
        const c = RACE.cp[RACE.i];
        if (c && (!AUTO || AUTO.x !== c[0] || AUTO.z !== c[1])) AUTO = { x: c[0], z: c[1], top: RACE.i > 28 ? 14 : 24, nostop: 1 };
        const x = PL.x,
          z = PL.z;
        step(2);
        if (RACE.on && PL.on && hyp(PL.x - x, PL.z - z) < 1.2) {
          window.JAM = (window.JAM || 0) + 1;
          if (JAM > 3) {
            const v = PL.on,
              s = roadSpot(v.x + (rng() - 0.5) * 60, v.z + (rng() - 0.5) * 60, 70, 3);
            v.x = s.x;
            v.z = s.z;
            v.yaw = s.yaw;
            v.vx = v.vz = v.v = 0;
            AUTO.r = null;
            JAM = 0;
            LAPJ++;
          }
        } else window.JAM = 0;
        return [RACE.i, Math.round(RACE.t), RACE.on];
      });
    }
    await ev(() => {
      AUTO = null;
      CONFIG.crash_damage.value = 1;
      CONFIG.mission_time.value = 1;
    });
    await ok(
      'Night race: a whole lap over the Sea Link can be won',
      r && q[0] >= (await ev(() => RACE.cp.length)) && (await ev(() => !!RACE.best)),
      'checkpoints ' +
        q[0] +
        ' of ' +
        (await ev(() => RACE.cp.length)) +
        ' in ' +
        q[1] +
        ' s, moved out of a jam ' +
        (await ev(() => LAPJ)) +
        ' times',
    );
  }
  if (want('cars')) {
    const r = await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      GAME.mission = 99;
      const out = [];
      for (const t of Object.keys(VEH).filter(t => !VEH[t].push)) {
        const s = roadSpot(-92, -620, 120, 1);
        for (let i = VEHS.length - 1; i >= 0; i--) if (hyp(VEHS[i].x - s.x, VEHS[i].z - s.z) < 140) VEHS.splice(i, 1);
        const v = newVeh(t, s.x, s.z, s.yaw);
        v.y0 = v.y = groundAt(s.x, s.z, 30);
        VEHS.push(v);
        tp(s.x + Math.cos(s.yaw) * (v.S.hw + 0.8), s.z - Math.sin(s.yaw) * (v.S.hw + 0.8), 0);
        step(0.2);
        game.press('KeyF');
        for (let i = 0; i < 60 && !PL.on; i++) step(0.1);
        const inn = !!PL.on;
        game.hold('KeyW', 1);
        let top = 0;
        for (let i = 0; i < 16; i++) {
          step(0.25);
          if (PL.on) top = Math.max(top, PL.on.v);
        }
        game.hold('KeyW', 0);
        game.hold('KeyS', 1);
        for (let i = 0; i < 40 && PL.on && PL.on.v > 0.6; i++) step(0.1);
        game.hold('KeyS', 0);
        step(0.2);
        game.press('KeyF');
        step(1);
        out.push([t, inn, +top.toFixed(1), !PL.on]);
      }
      return out;
    });
    await ok(
      'Every vehicle: get in with F, drive, stop, get out',
      r.length >= 9 && r.every(q => q[1] && q[2] > 4 && q[3]),
      r.map(q => q[0] + ' ' + Math.round(q[2] * 3.6) + ' km/h' + (q[1] && q[3] ? '' : ' STUCK')).join(', '),
    );
  }
  if (want('foot')) {
    const r = await ev(() => {
      if (PL.on) exitVehicle(true);
      if (GAME.active) failMission('x');
      GAME.mission = 99;
      tp(...sidewalkNear(-118, -520, 200));
      step(3.5);
      const y = PL.y;
      game.press('Space');
      let h = 0;
      for (let i = 0; i < 24; i++) {
        step(1 / 30);
        h = Math.max(h, PL.y - y);
      }
      step(0.5);
      for (let i = PEDS.length - 1; i >= 0; i--) if (hyp(PEDS[i].x - PL.x, PEDS[i].z - PL.z) < 45) PEDS.splice(i, 1);
      {
        const e = nearestEdge(PL.x, PL.z, 60),
          o = edgeAt(e.e, e.s, {});
        PL.yaw = Math.atan2(o.dx, o.dz);
      }
      CAM.yaw = PL.yaw;
      game.hold('KeyW', 1);
      game.hold('ShiftLeft', 1);
      let run = 0;
      for (let i = 0; i < 10; i++) {
        const x = PL.x,
          z = PL.z;
        step(0.25);
        run = Math.max(run, hyp(PL.x - x, PL.z - z) / 0.25);
      }
      game.hold('KeyW', 0);
      game.hold('ShiftLeft', 0);
      step(0.5);
      return [h, run, GAME.lock, PL.st];
    });
    await ok('On foot: jump and run', r[0] > 0.6 && r[1] > 3, 'jump ' + r[0].toFixed(2) + ' m, run ' + r[1].toFixed(1) + ' m/s');
    const c = await ev(() => {
      const t = TAPRIS[0];
      tp(t.x + 1.6, t.z, 0);
      PL.hp = 40;
      PL.money = 100;
      step(0.4);
      game.press('KeyE');
      step(1);
      return [PL.hp, PL.money, TAPRIS.length];
    });
    await ok('Chai at a stall costs 10 rupees and restores health', c[0] >= 79 && c[1] === 90, JSON.stringify(c));
  }
  if (want('police')) {
    const r = await ev(() => {
      if (PL.on) exitVehicle(true);
      const s = roadSpot(700, 1300, 120, 3);
      getcar('hatch', s.x, s.z, s.yaw);
      WANTED.cool = 0;
      WANTED.heat = 2.95;
      step(9);
      return [WANTED.stars, WANTED.units.length];
    });
    await ok('Police respond with jeeps', r[0] >= 2 && r[1] > 0, JSON.stringify(r));
    await ev(() => {
      PL.on.vx = PL.on.vz = PL.on.v = 0;
      exitVehicle(true);
      step(2);
    });
    await ev(() => {
      PL.money = 900;
    });
    let m = await ev(() => PL.money),
      b = false;
    for (let i = 0; i < 30 && !b; i++) {
      await ev(() => {
        PL.hp = 100;
        WANTED.heat = Math.max(WANTED.heat, 2.2);
        step(2);
      });
      b = (await ev(() => PL.money)) < m;
    }
    await ok('Standing still gets you arrested and fined', b);
    await ev(() => {
      WANTED.heat = 0;
      step(4);
    });
  }
  if (want('save')) {
    const r = await ev(() => {
      GAME.mission = 3;
      PL.money = 1234;
      TURF[1].own = true;
      saveGame();
      const s = loadGame();
      return [s && s.m, s && s.money, s && s.own[1]];
    });
    await ok('Progress is saved and read back', r[0] === 3 && r[1] === 1234 && r[2] === 1, JSON.stringify(r));
  }
  if (want('sea')) {
    /* over the wall into the sea: swim out and back, out over the stones and up on the promenade, without anybody's help */ const r =
      await ev(() => {
        if (PL.on) exitVehicle(true);
        if (GAME.active) failMission('x');
        GAME.mission = 99;
        PL.hp = PL.st = 100;
        const s = SEAWALL.filter(s => s.z > -400 && s.z < 0)[5];
        let q = 1;
        if (LAND(s.x + Math.sin(s.yaw) * 24, s.z + Math.cos(s.yaw) * 24)) q = -1;
        const nx = Math.sin(s.yaw) * q,
          nz = Math.cos(s.yaw) * q;
        PL.x = s.x + nx * 24;
        PL.z = s.z + nz * 24;
        PL.y = 0.5;
        PL.air = true;
        let sw = false,
          fade = false;
        for (let i = 0; i < 30; i++) {
          step(0.1);
          if (PL.sea > 0) sw = true;
        }
        let far = 0,
          lx = PL.x,
          lz = PL.z;
        const x0 = lx,
          z0 = lz,
          tick = () => {
            if (PL.sea > 0) far += hyp(PL.x - lx, PL.z - lz);
            lx = PL.x;
            lz = PL.z;
            fade = fade || !!GAME.fade;
          };
        KEY.KeyW = true;
        for (let i = 0; i < 600 && hyp(PL.x - x0, PL.z - z0) < 34 && PL.sea > 0; i++) {
          CAM.yaw = Math.atan2(nx, nz);
          step(0.1);
          tick();
        }
        let n = 0,
          w = null,
          on = 0;
        for (; n < 600 && on < 8; n++) {
          if (PL.sea > 0 && !(PL.swim && PL.swim.out)) {
            const o = wayOut(PL.x, PL.z);
            CAM.yaw = Math.atan2(o[1] - PL.x, o[2] - PL.z);
          } else {
            w = null;
            let b = 1e9;
            for (const k of SEAWALL) {
              const d = hyp(k.x - PL.x, k.z - PL.z);
              if (d < b) {
                b = d;
                w = k;
              }
            }
            CAM.yaw = Math.atan2(-Math.sin(w.yaw) * q, -Math.cos(w.yaw) * q);
            if (n % 6 === 0) game.press('Space');
          }
          step(0.1);
          tick();
          on = PL.sea === 0 && PL.y > 0.1 && blockAt(PL.x, PL.z) >= 0 ? on + 1 : 0;
        }
        KEY.KeyW = false;
        step(0.5);
        return [sw, +far.toFixed(1), PL.sea, +PL.y.toFixed(2), fade, PL.hp | 0, +(n / 10).toFixed(1), blockAt(PL.x, PL.z) >= 0];
      });
    await ok(
      'In the sea: swim 60 m and climb out again',
      r[0] && r[1] >= 59 && !r[2] && r[3] > 0.1 && !r[4] && r[5] > 60 && r[7],
      JSON.stringify(r),
    );
    const t = await ev(() => {
      const s = SEAWALL.filter(s => s.z > -400 && s.z < 0)[5];
      let q = 1;
      if (LAND(s.x + Math.sin(s.yaw) * 24, s.z + Math.cos(s.yaw) * 24)) q = -1;
      PL.x = s.x + Math.sin(s.yaw) * q * 420;
      PL.z = s.z + Math.cos(s.yaw) * q * 420;
      PL.y = -2;
      PL.air = true;
      PL.st = 14;
      PL.hp = 16;
      KEY.KeyW = KEY.ShiftLeft = true;
      let i = 0,
        sw = 0;
      for (; i < 900 && !GAME.fade; i++) {
        step(0.1);
        if (PL.sea > 0) sw += 0.1;
      }
      KEY.KeyW = KEY.ShiftLeft = false;
      const f = !!GAME.fade;
      step(4);
      return [f, +sw.toFixed(1), PL.sea, +PL.y.toFixed(2), PL.hp | 0, GAME.lock];
    });
    await ok(
      'Exhausted in the sea: a boat brings you back',
      t[0] && t[1] > 8 && !t[2] && t[3] > -0.5 && t[4] >= 30 && !(t[5] > 0),
      JSON.stringify(t),
    );
  }
  if (want('pad')) {
    const r = await ev(() => {
      const b = new Array(18).fill(0);
      window.FAKEPAD = {
        id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',
        mapping: 'standard',
        buttons: b.map(v => ({ value: v, pressed: !!v })),
        axes: [0, -1, 0, 0],
      };
      const x = PL.x,
        z = PL.z;
      step(2);
      const d = hyp(PL.x - x, PL.z - z);
      window.FAKEPAD.axes = [0, 0, 0, 0];
      step(0.3);
      return [PAD.on, +d.toFixed(1)];
    });
    await ok('A PlayStation controller drives the player', r[0] && r[1] > 2, JSON.stringify(r));
    await ev(() => {
      window.FAKEPAD = null;
      step(0.3);
    });
    await ok('Unplugging the controller pauses the game', await ev(() => GAME.paused));
    await ev(() => {
      if (GAME.paused) pauseGame(false);
      step(0.3);
    });
  }
  if (want('tod') && !/sim\.js$/.test(process.argv[1] || '')) {
    for (const i of [0, 1, 2]) {
      const r = await ev(i => {
        setTOD(i);
        frame(1 / 60);
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 36;
        const x = c.getContext('2d');
        x.drawImage(document.getElementById('c'), 0, 0, 64, 36);
        const p = x.getImageData(0, 0, 64, 36).data;
        let s = 0,
          v = 0;
        for (let k = 0; k < p.length; k += 4) s += p[k] + p[k + 1] + p[k + 2];
        return Math.round(s / (64 * 36 * 3));
      }, i);
      await ok('Time of day ' + ['golden hour', 'blue hour', 'night'][i] + ' draws a picture', r > 3 && r < 245, 'mean ' + r);
    }
  }
  const f = R.filter(r => !r[1]).length;
  console.log('SUMMARY ' + (R.length - f) + ' of ' + R.length + ' passed');
  require('fs').writeFileSync(__dirname + '/reg.json', JSON.stringify(R));
};
