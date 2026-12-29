/* M11 in pictures, from the real game:
     m11_clap     the clap in the morning                    m11_road     a road with a film on it                  m11_lamp     good shoulders
     m11_slate    take one, seen through the film camera     m11_cross    before the cross, from the car            m11_stalls   two stalls, one of foam
     m11_foam     through it                                 m11_ice      behind the camera lorry: the ice          m11_goats    the goats
     m11_bus      nobody has ordered a bus                   m11_mouth    the lane they have built                  m11_back     the lane from behind
     m11_door     a man with his lunch                       m11_names    fourteen letterboxes                      m11_sign     white on blue
     m11_number   what is written behind it                  m11_last     the last take, from the car               m11_stop     a hand's breadth
     m11_wall     through the wall                           m11_light    the hole in it, afterwards                m11_home     the lane on the bench
     m11_wipe     she wipes it with her sari                  m11_hang     the sign over the garage
   W=2000 H=1096 QL=1 build/run_s.sh s_m11.js m11_clap m11_road ...
   V=foam,wall picks some of them, LANG_=hi or mr another language */
const ALL = 'clap road lamp slate cross stalls foam ice goats bus mouth back door names sign number last stop wall light home wipe hang'.split(' ');
module.exports = async ({ ev, shot }) => {
  await ev(require('./auto.js')); const V = (process.env.V || ALL.join()).split(','), want = k => V.includes(k), nap = ms => new Promise(r => setTimeout(r, ms));
  const name = k => 'm11_' + k;
  await ev(l => {
    window.NOPROLOGUE = 1; window.PLAYSCENES = 0; SET.lang = l; if (SUBS.paint) SUBS.paint(); for (const id of ['toast', 'ban', 'next', 'hint']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    startGame(false); step(1);
    window.mCalm = () => { CINE.abort(); CINE.strike(); if (GAME.active) failMission('x'); MIS.again = null; MIS.from = 0; AUTO = null; CAMP.run = null; if (typeof PANEL !== 'undefined' && PANEL.on) closePanel(); if (PL.on) exitVehicle(true); WANTED.heat = 0; UI.skip(); step(.4); };
    /* the light on faces and in rooms follows the camera a little later than the picture */
    window.mLight = () => { if (typeof probeStep === 'function') probeStep(camera.position.x, camera.position.y, camera.position.z, true); };
    window.mRoom = async () => { for (let i = 0; i < 400 && !RG.ready; i++) { step(.1); await new Promise(r => setTimeout(r, 5)); } step(.6); return !!RG.ready; };
    /* a mission of the campaign, played on from checkpoint k */
    window.mPlay = (id, k, x) => { mCalm(); const i = campAt(id); JOBS.done.clear(); for (let q = 0; q < i; q++) JOBS.done.add(STORY[q].title); GAME.mission = i; MIS.from = k; MIS.at = [PL.x, PL.z, false]; CAMP.mark = { i, m: null, x: x || {} }; startMission(i); };
    /* steps until f says so, s seconds at most */
    window.mUntil = (f, s) => { let n = 0; while (n++ < s * 30 && !f()) step(1 / 30, 1 / 30); return n < s * 30; };
  }, process.env.LANG_ || 'en');
  const take = async (k, what) => { await nap(350); await ev(() => { step(1 / 30); mLight(); }); await shot(name(k)); console.log(name(k), what); };
  /* a scene, stopped when it has run t seconds. The seconds belong to the cameras as they are today; whoever films a scene anew finds new ones in CINE.log */
  const film = async (k, f, t, o) => {
    if (!want(k)) return; const r = await ev(([f, t, o]) => { mCalm(); const c = SCN[f].again ? SCN[f].again() : {}; Object.assign(c, o || {}); step(.5); window.PLAYSCENES = 1; CINE.cuts = 0; CINE.play(f, c); let g = 0; while (CINE.solo && g++ < 6000) { step(1 / 30, 1 / 30); if (CINE.solo && CINE.solo.t >= t && CINE.fade < .02) break; } window.PLAYSCENES = 0; return CINE.solo ? (CINE.shot && CINE.shot.name) + ', ' + CINE.solo.t.toFixed(1) + ' s' : 'THE SCENE WAS OVER'; }, [f, t, o]);
    await take(k, f + ': ' + r); await ev(() => mCalm());
  };
  /* a part of the day, played on from checkpoint k until the objective says so */
  const part = async (k, x, re, s = 25) => ev(([k, x, re, s]) => { mPlay('M11', k, x); return mUntil(() => new RegExp(re).test(UI.ot || '') && !GAME.fade && !MIS.view, s) ? UI.ot : 'NOT THERE: ' + UI.ot; }, [k, x || null, re, s]);
  /* Rani at a place of the avenue with so and so many kilometres an hour, the camera behind her */
  const drive = (l, a, t, kmh, s = .1) => ev(([l, a, t, kmh, s]) => { const v = M11.car(l, a, t), q = kmh / 3.6; v.vx = Math.sin(v.yaw) * q; v.vz = Math.cos(v.yaw) * q; v.v = q; CAM.yaw = v.yaw; CAM.snap = true; for (let i = 0; i < s * 30; i++) step(1 / 30, 1 / 30); return [v.x | 0, v.z | 0, m11Kmh(v)].join(' '); }, [l, a, t, kmh, s]);
  const lensAt = k => ev(k => { const q = M11LOOK.find(o => o[0] === k), P = ([a, h, b]) => atH(M11.set(a, b), CURB + h); placePlayer(...M11.set(...q[1]), 0); MIS.view = () => [P(q[2]), P(q[3]), q[4]]; for (let i = 0; i < 12; i++) step(1 / 30, 1 / 30); }, k);

  await film('clap', 'M11_open', .7); await film('road', 'M11_set', 1.2); await film('lamp', 'M11_set', 14.6);
  if (want('slate')) { await ev(() => { mPlay('M11', 2); mUntil(() => MIS.view && M11.clapper, 25); for (let i = 0; i < 40; i++) step(1 / 30, 1 / 30); }); await take('slate', 'through the film camera'); }
  if (want('cross')) { const r = await part(2, null, 'Faster than'); await drive(0, 188, 0, 52, .5); await take('cross', r); }
  if (want('stalls')) { const r = await part(3, null, 'stall of foam'); await drive(-4.2, 352, 0, 30, .3); await take('stalls', r); }
  if (want('foam')) { const r = await part(3, null, 'stall of foam'); await ev(() => { const w = M11.c.stalls.find(q => q.foam), v = M11.car(w.l, 382); v.vx = Math.sin(v.yaw) * 15; v.vz = Math.cos(v.yaw) * 15; v.v = 15; CAM.snap = true; let n = 0; while (n++ < 90 && !w.gone) step(1 / 30, 1 / 30); for (let i = 0; i < 8; i++) step(1 / 30, 1 / 30); }); await take('foam', r); }
  /* take three: he follows by himself, 8 metres behind */
  const follow = async (k, a, l0) => { if (!want(k)) return; const r = await part(4, null, 'Follow the camera'); const s = await ev(([a, l0]) => { const c = M11.c, v = PL.on; let n = 0; while (n++ < 3000 && c.run && c.run.a > a) { const A = c.run.a + c.lorry.S.hl + 8 + v.S.hl, l = M11.line(c, A) + l0, [x, z] = M11.at(l, A), [x1, z1] = M11.at(M11.line(c, A - 2) + l0, A - 2); Object.assign(v, { x, z, yaw: Math.atan2(x1 - x, z1 - z), v: c.run.sp, vx: 0, vz: 0 }); PL.x = x; PL.z = z; CAM.yaw = v.yaw; CAM.snap = true; step(1 / 30, 1 / 30); } return 'lorry at ' + (c.run && c.run.a | 0); }, [a, l0]); await take(k, r + ', ' + s); };
  await follow('ice', 338, 0); await follow('goats', 268, 0); await follow('bus', 112, 0);
  if (want('mouth')) { const r = await part(5, { saw: [] }, 'Go and look'); await ev(() => { placePlayer(...M11.set(.4, -7.5), m11Y(PI / 2)); CAM.yaw = m11Y(PI / 2); CAM.pitch = -.02; CAM.snap = true; for (let i = 0; i < 20; i++) step(1 / 30, 1 / 30); }); await take('mouth', r); }
  for (const [k, n] of [['back', 'wall'], ['door', 'door'], ['names', 'names']]) if (want(k)) { const r = await part(5, { saw: [] }, 'Go and look'); await lensAt(n); await take(k, r); await ev(() => { MIS.view = null; }); }
  await film('sign', 'M11_sign', 1.4); await film('number', 'M11_sign', 36);
  if (want('last')) { const r = await part(6, null, 'Into the lane'); await drive(-6.5, 24.5, Math.PI / 2, 22, .3); await take('last', r); }
  await film('stop', 'M11_wall', 1.6, { wall: 'stopped' });
  if (want('wall')) { const r = await part(6, null, 'Into the lane'); await ev(() => { const v = M11.car(8 + 24, 24.5, PI / 2); v.vx = Math.sin(v.yaw) * 15; v.vz = Math.cos(v.yaw) * 15; v.v = 15; CAM.snap = true; let n = 0; while (n++ < 90 && M11.wall) step(1 / 30, 1 / 30); for (let i = 0; i < 7; i++) step(1 / 30, 1 / 30); }); await take('wall', r); }
  await film('light', 'M11_wall', 1.3, { wall: 'through' });
  await film('home', 'M11_home', 1.6); await film('wipe', 'M11_home', 14.7);
  if (want('hang')) { await ev(() => { mCalm(); CANON.won('M11', 300, false); M11.show(0); M11.sign = 'home'; setHour(17.2); placePlayer(...GRJ.w(0.4, 6.4), GRJ.yaw + PI); CAM.yaw = GRJ.yaw + PI; CAM.pitch = .1; CAM.snap = true; for (let i = 0; i < 30; i++) step(1 / 30, 1 / 30); }); await take('hang', 'the sign over the garage, day'); }
};
