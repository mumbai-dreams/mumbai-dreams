/* ============================================================
   19b  WHAT A CHECK CAN READ AND DRIVE: window.game, stepping without drawing, the line-up of every figure
   ============================================================ */
const RUN = { draw: true, cash: null, n: 0 };
const FIG = { on: false, tags: [] };
window.game = {
  get ready() {
    return !!window.READY;
  },
  get scene() {
    return FIG.on ? 'figures' : !GAME.on ? 'title' : UI.mapOpen ? 'map' : GAME.paused ? 'pause' : 'play';
  },
  get state() {
    const v = PL.on;
    return {
      t: +GAME.t.toFixed(2),
      beat: GAME.mission === 0 ? (PL.on ? (GAME.t > 60 ? 'test' : 'try') : 'show') : 'free',
      score: PL.money,
      mission: GAME.mission,
      title: (GAME.active && GAME.active.title) || '',
      goal: (UI.ot || '').replace(/[{}]/g, ''),
      x: +PL.x.toFixed(1),
      z: +PL.z.toFixed(1),
      speed: +(v ? v.v : PL.sp).toFixed(2),
      vehicle: v ? v.type : '',
      hp: +PL.hp.toFixed(1),
      stars: WANTED.stars,
      turfs: TURF.filter(t => t.own).length,
      fares: GAME.stats.fares,
      traffic: VEHS.length,
      people: PEDS.length,
      margin: +Math.max(0, Math.min(PL.hp, v ? v.hp : 100) / 100).toFixed(3),
    };
  },
  press(code) {
    if (GAME.on) onKey(code);
    else if (code === 'Enter' || code === 'Space') startGame(false);
  },
  hold(code, on) {
    KEY[code] = !!on;
  },
  get events() {
    return EVENTS;
  },
  step(n = 1, draw = true) {
    for (let i = 0; i < n; i++) {
      RUN.draw = draw && i === n - 1;
      frame(STEP);
    }
    if (!n && draw) {
      RUN.draw = true;
      drawOnly();
    }
    RUN.draw = true;
  },
};
/* money coming in is the reward beat of the loop */
function watchCash() {
  if (RUN.cash === null || !GAME.on) {
    RUN.cash = PL.money;
    return;
  }
  if (PL.money > RUN.cash) loopEv('reward');
  RUN.cash = PL.money;
}
function drawOnly() {
  const fx = ATTRACT.on ? camera.position.x : PL.x,
    fz = ATTRACT.on ? camera.position.z : PL.z;
  if (FIG.on) figCamera();
  renderFrame(fx, fz);
}
/* Enter or Space on the title starts the shift, whichever thing has the focus */
addEventListener('keydown', e => {
  if (GAME.on || !window.READY || FIG.on || e.repeat || (e.code !== 'Enter' && e.code !== 'Space')) return;
  const a = document.activeElement;
  if (a && a !== document.body && a.id !== 'start' && a.tagName === 'BUTTON') return;
  e.preventDefault();
  startGame(false);
});

/* ---- every kind of figure side by side, named: ?scene=figures ---- */
function showFigures() {
  FIG.on = true;
  ATTRACT.on = true;
  UI.el.title.classList.remove('on');
  document.body.classList.add('figures');
  PEDS.length = 0;
  VEHS.length = 0;
  ANM.list.length = 0;
  populate = populateHot = populateKeepers = () => {};
  animalsStep = () => {};
  const ox = 935,
    oz = 1352,
    yaw = 0.72,
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    at = (l, f) => [ox + c * l + s * f, oz - s * l + c * f];
  FIG.c = [ox, oz, yaw];
  const tag = (t, x, y, z, low) => {
    const e = document.createElement('div');
    e.className = 'figtag' + (low ? ' low' : '');
    e.textContent = t;
    document.body.appendChild(e);
    FIG.tags.push({ e, x, y, z });
  };
  const row = [
    ['Arjun (you)', null],
    ...TURF.map(t => [t.crew, t]),
    ['Constable', 'police'],
    ['Office worker', 'office'],
    ['Uncle', 'uncle'],
    ['Kurta', 'kurta'],
    ['College boy', 'youth'],
    ['Shopkeeper', 'shop'],
    ['Salwar kameez', 'salwar'],
    ['Kurti', 'kurti'],
    ['Burqa', 'burqa'],
    ['T-shirt', 'tee'],
  ];
  row.forEach(([name, k], i) => {
    const [x, z] = at((i - (row.length - 1) / 2) * 1.36 - 0.35, 0);
    let p;
    if (k && k.crew) {
      p = makeFoe(k, x, z, { arm: i % 2 });
      p.brain = null;
      p.st = p.weapon ? 'batidle' : 'guard';
    } else {
      p = newPerson(RNG(i * 31 + 7), k === 'police' ? 'police' : 0, x, CURB, z, 0);
      if (!k) p.o = Object.assign({}, HERO);
      else if (k !== 'police') {
        p.o.ty = k;
        p.o.k = HUM.by[k].s;
      }
      p.st = 'idle';
      PEDS.push(p);
    }
    p.o.umb = p.o.bag = null;
    p.o.phone = 0;
    if (p.o.prop !== 'lathi') p.o.prop = null;
    p.y = CURB;
    p.x = x;
    p.z = z;
    p.yaw = yaw + PI;
    p.hold = true;
    p.keep = true;
    tag(name, x, CURB - (i % 2 ? 0.06 : 0.34), z, true);
  });
  let l = -13.2;
  for (const [t, w] of [
    ['bike', 1.5],
    ['auto', 2.2],
    ['taxi', 2.6],
    ['hatch', 2.6],
    ['sedan', 2.7],
    ['suv', 2.8],
    ['police', 2.8],
    ['tempo', 2.7],
    ['bus', 3.6],
  ]) {
    const [x, z] = at(l + w / 2, 7.5 + VEH[t].hl),
      v = newVeh(t, x, z, yaw + PI);
    v.y0 = v.y = CURB;
    v.keep = true;
    v.lights = 0.3;
    VEHS.push(v);
    tag(VEH[t].name, x - s * VEH[t].hl, CURB + VEH[t].h + 0.5, z - c * VEH[t].hl);
    l += w + 0.45;
  }
  [
    ['dog', -3.0, 'Street dog'],
    ['goat', 0.2, 'Goat'],
    ['cow', 3.9, 'Cow'],
  ].forEach(([k, q, n]) => {
    const [x, z] = at(q, -7.2);
    ANM.fixed.push({
      k,
      x,
      z,
      y: CURB,
      yaw: yaw + PI + 0.9,
      st: 'idle',
      t: 1,
      sp: 0,
      sc: k === 'dog' ? 0.9 : 1,
      des: 0,
      tint: [1, 1, 1],
      snd: 1e9,
      fixed: true,
    });
    tag(n, x, CURB - (k === 'cow' ? 0.26 : 0.12), z, true);
  });
  PL.x = ox;
  PL.z = oz;
  PL.y = CURB;
  figCamera();
}
function figCamera() {
  const [x, z, y] = FIG.c,
    s = Math.sin(y),
    c = Math.cos(y),
    D = 16.6;
  camera.fov = 46;
  camera.updateProjectionMatrix();
  camera.position.set(x - s * D, 3.4, z - c * D);
  camera.lookAt(x + s * 4, 1.55, z + c * 4);
  camera.updateMatrixWorld();
  ATTRACT.need = 0;
  for (const t of FIG.tags) {
    _v1.set(t.x, t.y, t.z).project(camera);
    t.e.style.left = (_v1.x * 0.5 + 0.5) * 100 + '%';
    t.e.style.top = (-_v1.y * 0.5 + 0.5) * 100 + '%';
  }
}
