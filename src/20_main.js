/* ============================================================
   20  BOOT + MAIN LOOP
   ============================================================ */
const PRESET = [
  { msaa: 0, reflect: 0.34, shadow: 1024, ao: 0 },
  { msaa: 4, reflect: 0.5, shadow: 2048, ao: 0 },
  { msaa: 4, reflect: 0.66, shadow: 4096, ao: 1 },
  { msaa: 8, reflect: 1, shadow: 8192, ao: 1 },
];
function setQuality(l, live) {
  Q.level = l;
  Object.assign(Q, PRESET[l]);
  Q.scale = 1;
  if (live) {
    sunLight.shadow.mapSize.set(Q.shadow, Q.shadow);
    if (sunLight.shadow.map) {
      sunLight.shadow.map.dispose();
      sunLight.shadow.map = null;
    }
    resize(true);
    setTOD(todIndex);
    proSetup();
  }
  document.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.q === l)));
  try {
    localStorage.setItem('kaali-peeli.q', l);
  } catch (e) {}
}
const nextFrame = () => new Promise(r => setTimeout(r, 0));
const TIPS = [
  'Hold Shift, or tap W twice, to sprint.',
  'Press E beside anyone waving at the kerb to give them a ride.',
  'The yellow line on the map leads to your next mission.',
  'A cutting chai costs ten rupees and cures almost everything.',
  'Pick up a rod, a brick or a coconut with E. Click to use it.',
  'Six crews hold six corners of the city. Take them all.',
  'Rain makes the road slippery. Brake early.',
  'Sprinting tires you out. Water and vada pav help.',
  'Press Esc for the list of missions, and to replay any of them.',
  'The sun sets over the Sea Link. Marine Drive has the best view.',
];
async function boot() {
  UI.init();
  let tip = Math.floor(Math.random() * TIPS.length),
    tipM = '';
  const st = (p, m) => {
    UI.el.bar.style.width = p + '%';
    UI.el.lmsg.textContent = m;
    if (m !== tipM) {
      tipM = m;
      warmMark(m);
      if (p < 8 || (p > 36 && p < 40) || (p > 66 && p < 70) || (p > 90 && p < 94)) {
        const e = $('ltip');
        if (e) e.textContent = TIPS[tip++ % TIPS.length];
      }
    }
  };
  let q = 2;
  try {
    const s = localStorage.getItem('kaali-peeli.q');
    if (s !== null) q = clamp(+s, 0, 3);
  } catch (e) {}
  loadSettings();
  if (window.FORCEQ !== undefined) q = window.FORCEQ;
  if (CHEAP) q = 0;
  Q.level = q;
  Object.assign(Q, PRESET[q]);
  const step = async (p, m, f) => {
    st(p, m);
    await nextFrame();
    const r = f();
    await nextFrame();
    return r;
  };
  await Promise.all(
    ['400 40px "Yatra One"', '700 40px "Baloo 2"', '500 40px "Baloo 2"', '700 40px "Khand"'].map(f =>
      document.fonts.load(f, 'Aअ').catch(() => {}),
    ),
  );
  try {
    initEngine($('c'));
  } catch (e) {
    throw new Error('WebGL 2 is not available in this browser. Turn on hardware acceleration and reload.');
  }
  if (!renderer.capabilities.isWebGL2) throw new Error('This game needs WebGL 2.');
  await assetsIn(k => st(1 + 5 * k, 'Bringing in the city'));
  await step(6, 'Laying wet asphalt', () => {
    KITRAW = makeKit(512);
    GU.uKitA.value = KITRAW.a;
    GU.uKitN.value = KITRAW.n;
    const A = makeAsphalt(Q.level ? 1024 : 512);
    GU.uAspA.value = A.a;
    GU.uAspN.value = A.n;
  });
  await step(20, 'Painting facades', () => {
    const t0 = performance.now(),
      F = makeFacades([512, 1024, 1536, 2048][Q.level]);
    window.FACT = performance.now() - t0;
    GU.uFacA.value = F.a;
    GU.uFacN.value = F.n;
    F.raw = null;
  });
  await step(38, 'Hanging shop signs', () => {
    TEX.sign = makeSigns();
    TEX.leaf = makeLeaves();
    GU.uNoise.value = makeNoise();
    GU.uWaterN.value = makeWaterN();
    TEX.glow = radialTex([
      [0, '#fff'],
      [0.12, 'rgba(255,255,255,.75)'],
      [0.35, 'rgba(255,255,255,.26)'],
      [0.7, 'rgba(255,255,255,.06)'],
      [1, 'rgba(0,0,0,0)'],
    ]);
    TEX.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    TEX.black.needsUpdate = true;
    GU.uReflect.value = TEX.black;
    makeMaterials();
  });
  await step(48, 'Raising the Gateway, the Taj and CSMT', () => {
    scene.add(makeSky());
    scene.add(makeSea());
    buildLandmarks();
    indexBridge();
  });
  await step(58, 'Switching on 6,500 street lamps', () => {
    streetFrontage();
    dressPlazas();
    GU.uLamp.value = bakeLampMap();
    buildGround();
    buildLawns();
    buildPaint();
  });
  await step(68, 'Filling the streets of South Bombay', () => {
    buildCityBase();
    buildMarine();
    indexDetail();
    indexMid();
  });
  await step(78, 'Planting banyans, stacking tetrapods', () => {
    buildScatter();
    buildPlazaDressing();
    const g = buildLampGlows();
    addLandmarkGlows(g);
    g.commit();
    scene.add(g.mesh);
  });
  await step(86, 'Warming up taxis and rickshaws', async () => {
    await loadVehicles();
    buildVehicleRenderer();
    await loadAnimals();
    placeCattle();
    proSetup();
    buildPeopleParts(210);
    buildFX();
    buildMarkers();
    buildItems();
    for (const f of HOOK.load) await f();
  });
  st(88, 'Waking up the city');
  await nextFrame();
  await loadHumans(k => st(88 + k * 4, 'Waking up the city'));
  await step(92, 'Drawing the map', () => {
    buildMapCanvas();
    setupTurf();
    setupRace();
    resize(true);
    setTOD(0);
  });
  await step(96, 'Opening the chai stalls', () => {
    PL.person = newPerson(RNG(5), 'cabbie', 0, 0, 0, 0);
    PL.person.id = 0;
    PL.person.o = HERO;
    const s = roadSpot(-86, -150, 60, 1);
    GAME.taxi = newVeh('taxi', -92.5, -178, 0.05, { ai: 'mine', keep: true, sign: 1, lights: 0.5 });
    placeTaxiStart();
    VEHS.push(GAME.taxi);
    PL.x = GAME.taxi.x - 7;
    PL.z = GAME.taxi.z + 5;
    PL.y = CURB;
    PL.yaw = 1.4;
    syncPerson();
    populateReset();
    ATTRACT.t = 0;
  });
  await warmUp(k => st(96 + 3.8 * k, 'Switching on the lights'));
  st(100, 'Ready');
  WARM.end = performance.now();
  /* long enough to see a poster change */ if (!window.TESTING && performance.now() < 5400)
    await new Promise(r => setTimeout(r, 5400 - performance.now()));
  if (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches) $('coarse').hidden = false;
  if (loadGame()) UI.el.cont.hidden = false;
  UI.el.load.classList.remove('on');
  UI.el.title.classList.add('on');
  addEventListener('resize', () => resize());
  bindMouse($('c'));
  bindUI();
  last = performance.now();
  window.READY = true;
  const sc = PARAMS.get('scene');
  if (sc === 'figures') showFigures();
  else if (sc === 'play') startGame(false);
  if (!MANUAL) requestAnimationFrame(loop);
  else {
    RUN.draw = true;
    frame(STEP);
  }
  releaseLoad();
}
function placeTaxiStart() {
  const t = GAME.taxi,
    q = nearestEdge(-88, -190, 60, e => e.cls === 0 && MAP.names[e.name] === 'Marine Drive' && seaSide(e.p[0], e.p[1]));
  if (q) {
    const o = laneAt(q.e, 1, q.s, q.e.hw - 1.15, {});
    t.x = o.x;
    t.z = o.z;
    t.yaw = Math.atan2(o.dx, o.dz);
  }
}
/* ---------- settings shared by the title and pause screens ---------- */
const SET = { hud: 0, icons: 'auto', rumble: 1, invert: 0, blood: 1 };
let uiScale = 1;
function layoutUI() {
  uiScale = clamp(Math.min(innerWidth / 1280, innerHeight / 720), 0.7, 4) * [1, 1.22][SET.hud];
  document.documentElement.style.setProperty('--ui', uiScale.toFixed(3));
  document.documentElement.style.setProperty('--safe', [1, 3.4][SET.hud] + 'vmin');
}
function loadSettings() {
  try {
    Object.assign(SET, JSON.parse(localStorage.getItem('kaali-peeli.set')) || {});
  } catch (e) {}
  PAD.rumble = !!SET.rumble;
  PAD.invert = !!SET.invert;
  PAD.icons = SET.icons;
  layoutUI();
  addEventListener('resize', layoutUI);
}
function syncSettings() {
  const v = {
    hud: SET.hud,
    icons: SET.icons,
    rumble: SET.rumble,
    invert: SET.invert,
    blood: SET.blood,
    tod: todIndex,
    rain: WX.target > 0.3 ? 1 : 0,
  };
  document.querySelectorAll('[data-s]').forEach(b => {
    const [k, x] = b.dataset.s.split(':');
    b.setAttribute('aria-pressed', String(String(v[k]) === x));
  });
}
function bindSettings() {
  document.querySelectorAll('[data-s]').forEach(b =>
    b.addEventListener('click', () => {
      const [k, x] = b.dataset.s.split(':');
      if (k === 'tod') setTOD(+x);
      else if (k === 'rain') {
        WX.auto = false;
        WX.target = +x;
      } else {
        SET[k] = k === 'icons' ? x : +x;
        if (k === 'hud') layoutUI();
        if (k === 'icons') setIcons(x);
        if (k === 'rumble') {
          PAD.rumble = !!SET.rumble;
          rumble(0.6, 0.6, 160);
        }
        if (k === 'invert') PAD.invert = !!SET.invert;
        try {
          localStorage.setItem('kaali-peeli.set', JSON.stringify(SET));
        } catch (e) {}
      }
      syncSettings();
    }),
  );
  document.querySelectorAll('[data-full]').forEach(b => {
    b.hidden = !document.fullscreenEnabled;
    b.addEventListener('click', () => {
      document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
    });
  });
  paintControls();
  syncSettings();
  const wake = () => {
    if (GAME.on) SND.init();
  };
  addEventListener('pointerdown', wake);
  addEventListener('keydown', wake);
}
/* slow camera moves behind the title */
const ATTRACT = {
  t: 0,
  on: true,
  shots: [
    [
      [-124, 2.0, -120],
      [-112, 2.6, -330],
      [-60, 7, -420],
      [-90, 6, -560],
    ],
    [
      [930, 2.4, 1404],
      [968, 4.0, 1384],
      [1010, 11, 1438],
      [1006, 9, 1438],
    ],
    [
      [-240, 26, 250],
      [-330, 34, -60],
      [-1500, 40, 700],
      [-1300, 38, 500],
    ],
    [
      [1000, 2.0, -470],
      [1012, 3.2, -520],
      [1098, 24, -520],
      [1098, 22, -520],
    ],
  ],
};
function attractCam(dt) {
  ATTRACT.t += dt;
  const n = ATTRACT.shots.length,
    d = 13,
    k = Math.floor(ATTRACT.t / d) % n,
    u = (ATTRACT.t % d) / d,
    s = ATTRACT.shots[k],
    e = u;
  if (k !== ATTRACT.k) {
    ATTRACT.k = k;
    ATTRACT.need = 1;
  }
  camera.position.set(lerp(s[0][0], s[1][0], e), lerp(s[0][1], s[1][1], e), lerp(s[0][2], s[1][2], e));
  camera.lookAt(lerp(s[2][0], s[3][0], e), lerp(s[2][1], s[3][1], e), lerp(s[2][2], s[3][2], e));
  const u2 = finalPass.uniforms.uFade;
  u2.value = Math.max(1 - smooth(0, 0.06, u), smooth(0.95, 1, u));
  if (Math.abs(camera.fov - 50) > 0.1) {
    camera.fov = 50;
    camera.updateProjectionMatrix();
  }
  CAM.yaw = Math.atan2(lerp(s[2][0], s[3][0], e) - camera.position.x, lerp(s[2][2], s[3][2], e) - camera.position.z);
}
function startGame(cont) {
  SND.init();
  if (!window.TESTING) {
    DAY.run = true;
    setHour(17.6);
  }
  const s = cont && loadGame();
  if (s) {
    applySave(s);
    UI.paintTurf();
    TURF.forEach(t => {
      if (t.own) t.m.col = [1.4, 0.95, 0.1];
    });
  }
  finalPass.uniforms.uFade.value = 0;
  ATTRACT.on = false;
  GAME.on = true;
  GAME.paused = false;
  UI.el.title.classList.remove('on');
  UI.el.hud.classList.add('on');
  const t = GAME.taxi;
  CAM.snap = true;
  const c = Math.cos(t.yaw),
    q = Math.sin(t.yaw);
  PL.x = t.x + c * 4.2 - q * 5;
  PL.z = t.z - q * 4.2 - c * 5;
  PL.y = CURB;
  PL.yaw = t.yaw - 0.4;
  CAM.yaw = t.yaw - 0.32;
  CAM.pitch = -0.09;
  syncPerson();
  populateReset();
  UI.weapon();
  lockMouse();
  $('c').focus();
  if (GAME.mission === 0) {
    startMission(0);
    UI.hint('{move} jog   {run} sprint   {jump} jump   {hit} hit   {act} pick up   {enter} drive   {map} map');
  } else missionMarker();
}
function pauseGame(b) {
  if (!GAME.on) return;
  GAME.paused = b;
  document.body.classList.toggle('over', b);
  UI.el.pause.classList.toggle('on', b);
  SND.suspend(b);
  if (b) {
    document.exitPointerLock && document.exitPointerLock();
    paintControls();
    syncSettings();
    if (PAD.on) selectEl($('resume'));
  } else {
    selectEl(null);
    lockMouse();
  }
  last = performance.now();
}
function lockMouse() {
  if (PAD.on || MOUSE.free) return;
  try {
    const p = $('c').requestPointerLock();
    p &&
      p.catch &&
      p.catch(() => {
        MOUSE.free = true;
      });
  } catch (e) {
    MOUSE.free = true;
  }
}
function bindUI() {
  const on = (id, f) => $(id).addEventListener('click', f);
  on('start', () => startGame(false));
  on('cont', () => startGame(true));
  on('resume', () => pauseGame(false));
  on('home', () => {
    pauseGame(false);
    if (GAME.active && GAME.active.run) failMission('Back to the taxi');
    fadeTo(
      () => {
        const t = ensureTaxi();
        if (PL.on) exitVehicle(true);
        const [x, z, y] = sidewalkNear(t.x, t.z, 80);
        placePlayer(x, z, y);
      },
      'Kaali-Peeli',
      'Back at your taxi',
    );
  });
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => setQuality(+b.dataset.q, true)));
  $('vol').addEventListener('input', e => SND.vol(+e.target.value));
  $('sens').addEventListener('input', e => (GAME.sens = +e.target.value));
  setQualityButtons();
  bindSettings();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && GAME.on && !GAME.paused) pauseGame(true);
  });
  $('c').addEventListener('webglcontextlost', e => {
    e.preventDefault();
    graphicsLost();
  });
}
function setQualityButtons() {
  document.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.q === Q.level)));
}
function showError(m) {
  UI.el.err.textContent = m;
  UI.el.err.classList.add('on');
}
let last = 0,
  popT = 0,
  audT = 0,
  crowT = 6,
  fpsT = 0,
  fpsN = 0,
  slow = 0;
const camF = { x: 0, z: 1 };
function simulate(dt) {
  GAME.t += dt;
  gridVehicles();
  if (GAME.on) {
    if (PL.on) playerDrive(dt);
    else playerFoot(dt);
  }
  for (let i = 0; i < VEHS.length; i++) {
    const v = VEHS[i];
    if (v === PL.on) continue;
    if (v.ai === 'lane') laneAI(v, dt);
    else if (v.ai === 'dyn') dynAI(v, dt);
    else if (v.ai === 'chase') chaseAI(v, dt);
    else if (v.ai === 'rocky') rockyAI(v, dt);
    else {
      if (hyp(v.vx, v.vz) > 0.05) {
        v.dt = 0;
        v.vx *= Math.exp(-2.5 * dt);
        v.vz *= Math.exp(-2.5 * dt);
        v.x += v.vx * dt;
        v.z += v.vz * dt;
        v.v = v.vx * Math.sin(v.yaw) + v.vz * Math.cos(v.yaw);
        hitSolids(v);
        settle(v, dt);
      }
      bodyMotion(v, 0, 0, dt);
      if (v.stand) v.roll = v.stand;
    }
  }
  for (const p of PEDS) p.brain ? p.brain(p, dt) : pedAI(p, dt);
  if (GAME.on) {
    updatePolice(dt);
    updateWar(dt);
    updateTurf(dt);
    updateFare(dt);
    updateRace(dt);
    stepStory(dt);
    findAction();
    if (!GAME.act && !PL.dead && !(GAME.lock > 0))
      for (const f of HOOK.act) {
        const a = f();
        if (a) {
          GAME.act = a;
          break;
        }
      }
    updateItems(dt);
    updateWear(dt);
    for (const f of HOOK.sim) f(dt);
  }
  updateDyn(dt);
}
function drawWorld(dt) {
  const cx = camera.position.x,
    cz = camera.position.z;
  camera.getWorldDirection(_v1);
  camF.x = _v1.x;
  camF.z = _v1.z;
  const vis = (x, z, r, far) => {
    const dx = x - cx,
      dz = z - cz,
      d = hyp(dx, dz);
    return d < far && (d < 24 || (dx * camF.x + dz * camF.z) / d > -0.05 - r / d);
  };
  FDT = dt;
  pplBegin();
  vrBegin();
  for (const v of VEHS) if (vis(v.x, v.z, v.S.hl, 300)) vrDraw(v);
  vrEndWheels = 0;
  for (const p of PEDS) {
    if (!vis(p.x, p.z, 1, 125)) {
      p.t += dt;
      continue;
    }
    animate(p, dt);
    drawPerson(p, hyp(p.x - cx, p.z - cz) > 42 ? 1 : 0);
  }
  if (GAME.on && !PL.on) {
    animate(PL.person, dt);
    drawPerson(PL.person, 0);
  }
  animalsDraw(dt, vis);
  vrEnd();
  pplEnd();
  drawItems(dt);
  for (const f of HOOK.draw) f(dt);
}
let vrEndWheels = 0;
function loop(t) {
  if (window.STOP) return;
  requestAnimationFrame(loop);
  let dt = (t - last) / 1000;
  last = t;
  if (dt <= 0) return;
  const raw = dt;
  dt = Math.min(dt, 0.1);
  frame(dt, raw);
}
function frame(dt, raw = dt) {
  pollPad(dt);
  if (GAME.on && (GAME.paused || UI.mapOpen)) {
    if (UI.mapOpen) UI.tick(dt);
    return;
  }
  if (GAME.hitstop > 0) {
    GAME.hitstop -= dt;
    dt *= 0.12;
  }
  GU.uTime.value += dt;
  readInput(dt);
  if (GAME.on) {
    const n = Math.max(1, Math.ceil(dt / 0.034));
    for (let i = 0; i < n; i++) simulate(dt / n);
    updateCamera(dt);
    tickFade(dt);
    updateShow(dt);
  } else {
    simulate(dt);
    if (FIG.on) figCamera();
    else attractCam(dt);
  }
  const px = ATTRACT.on ? camera.position.x : PL.x,
    pz = ATTRACT.on ? camera.position.z : PL.z;
  if (ATTRACT.need) {
    ATTRACT.need = 0;
    for (let i = VEHS.length - 1; i >= 0; i--)
      if (!VEHS[i].keep) {
        if (VEHS[i].park) VEHS[i].park.live = false;
        VEHS.splice(i, 1);
      }
    for (let i = PEDS.length - 1; i >= 0; i--) if (!PEDS[i].keep) PEDS.splice(i, 1);
    populate(px, pz, 0, null, true);
    for (let i = 0; i < 16; i++) streamDetail(px, pz, 2);
    streamMid(px, pz, 60);
    updateScatter(px, pz, true);
  }
  popT -= dt;
  if (popT < 0) {
    popT = 0.22;
    populate(px, pz, dt, camF);
  }
  animalsStep(dt, px, pz);
  streamDetail(px, pz);
  streamMid(px, pz);
  updateScatter(px, pz);
  cullCity(camera.position.x, camera.position.z);
  drawWorld(dt);
  updateMarkers();
  updateWeather(dt);
  updateWaves(dt, px, pz);
  updateSteam(dt, px, pz);
  updateFX(dt);
  updateBirds(dt, px, pz);
  updateBoats();
  updateTrains(dt, px, pz);
  /* sound */ if (GAME.on) {
    const v = PL.on;
    if (v) SND.engTick(v, IN.thr, dt);
    SND.hornOn(IN.horn && !PL.dead, v);
    SND.hornTick();
    SND.radioTick(!!v);
    if (!v) SND.skid(0);
    audT -= dt;
    if (audT < 0) {
      audT = 0.25;
      const sea = sat(1 - Math.min(distToDrive(px, pz) + (px < -90 && pz > -2000 ? 0 : 20), hyp(px - 1030, pz - 1430)) / 170);
      SND.beds(sea, 0.1 + 0.1 * sat((VEHS.length - 20) / 60), v ? sat(Math.abs(v.v) / 34) : 0);
    }
    crowT -= dt;
    if (crowT < 0) {
      crowT = 7 + rng() * 16;
      if (WX.rain < 0.5) SND.crow();
    }
    UI.tick(dt);
  }
  const u = finalPass.uniforms;
  u.uHurt.value = PL.hurt * 0.75 + (PL.hp < 25 && GAME.on ? 0.18 + 0.1 * Math.sin(GU.uTime.value * 5) : 0);
  u.uSpeed.value = PL.on ? sat((Math.abs(PL.on.v) - 17) / 24) : 0;
  const fx = ATTRACT.on ? camera.position.x + camF.x * 45 : PL.x + camF.x * 38,
    fz = ATTRACT.on ? camera.position.z + camF.z * 45 : PL.z + camF.z * 38;
  watchCash();
  if (RUN.draw) {
    eyeStep(dt);
    renderFrame(fx, fz);
  }
  autoQuality(raw);
}
/* hold a playable frame rate: trim resolution first, then drop a preset */
function autoQuality(dt) {
  if (window.TESTING || CHEAP || MANUAL || document.hidden || dt > 0.5) return;
  fpsT += dt;
  fpsN++;
  if (fpsT < 1.6) return;
  const f = fpsN / fpsT;
  UI.fps = f;
  fpsT = fpsN = 0;
  if (f < 36) {
    slow++;
    if (Q.scale > 0.62) {
      Q.scale = Math.max(0.6, Q.scale - (f < 24 ? 0.16 : 0.08));
      resize();
    } else if (slow > 3 && Q.level > 0 && f < 30) {
      slow = 0;
      const s = Q.level - 1;
      setQuality(s, true);
    }
  } else {
    slow = 0;
    if (f > 57 && Q.scale < 1) {
      Q.scale = Math.min(1, Q.scale + 0.04);
      resize();
    }
  }
}
boot().catch(e => {
  console.error(e);
  showError(e.message || String(e));
});
