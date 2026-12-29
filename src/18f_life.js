/* ============================================================
   18f  ARJUN'S OWN LIFE: what he wears, carries and owns, what he has just eaten, and how long it helps
   ============================================================ */
const LOOK0 = {
    top: 'shirt',
    head: 'cap',
    shirt: null,
    pant: null,
    beard: 0,
    age: 0,
    eyes: null,
    wrist: null,
    kada: 0,
    shoes: null,
    pr: null,
    sb: null,
    sc: null,
    gfx: null,
    pp: null,
    pb: null,
    low: null,
    lc: null,
    lb: null,
    over: null,
    oc: null,
    capc: null,
    hair: null,
    shave: 0,
    skin: null,
    fat: 0,
    topi: 0,
  },
  LIFE = {
    own: {},
    bag: {},
    look: Object.assign({}, LOOK0),
    mods: [],
    stories: {},
    spent: 0,
    meals: 0,
    gifts: {},
    torch: false,
    eat: null,
    pose: null,
    seen: {},
    tips: 0,
  };
/* ---------- things that make a difference for a while: pay, speed, fists, police memory ---------- */
const MODV = { run: 'run_speed', pay: 'fare_pay', hit: 'damage_dealt', hurt: 'damage_taken', forget: 'police_forget', jump: 'jump_speed' },
  MODB = {};
const MODN = {
  run: 'Quick feet',
  pay: 'Happy passengers',
  hit: 'Strong arms',
  hurt: 'Thick skin',
  jump: 'Springy knees',
  forget: 'Friends in the paper',
  st: 'Endless breath',
};
function addMod(k, by, sec, n) {
  const q = LIFE.mods.find(m => m.k === k && m.n === n);
  if (q) {
    q.t = Math.max(q.t, sec);
    q.by = by;
  } else LIFE.mods.push({ k, by, t: sec, n: n || MODN[k] });
  modTick(0);
}
const modOf = k => {
  let v = 1;
  for (const m of LIFE.mods) if (m.k === k) v *= m.by;
  if (k === 'run' && LIFE.look.shoes && SHOES[LIFE.look.shoes]) v *= SHOES[LIFE.look.shoes].k;
  return v;
};
function modTick(dt) {
  for (let i = LIFE.mods.length - 1; i >= 0; i--) {
    const m = LIFE.mods[i];
    if ((m.t -= dt) <= 0) {
      LIFE.mods.splice(i, 1);
      if (dt) UI.toast(m.n + ' has worn off');
    }
  }
  for (const k in MODV) {
    const c = CONFIG[MODV[k]];
    if (MODB[k] === undefined) MODB[k] = c.value;
    const v = modOf(k);
    c.value = MODB[k] * v;
  }
  if (LIFE.mods.some(m => m.k === 'st')) PL.st = Math.max(PL.st, 60);
}
let modT = 0;
HOOK.sim.push(dt => {
  modT += dt;
  if (modT > 0.5) {
    modTick(modT);
    modT = 0;
  }
});
/* ---------- how he looks. Two generations of people: whole bodies to choose from, or heads, bodies and garments to combine ---------- */
const LOOKNEW = () => !!HUM.parts;
/* top: [body in the old set, body part in the new set] */
const TOPX = {
  shirt: ['raghu', 'b_hero'],
  half: ['youth', 'b_a11'],
  pocket: ['cap', 'b_wood'],
  linen: ['mouche', 'b_a14'],
  kurta: ['kurta', 'b_a15'],
  tee: [null, 'b_a09'],
  formal: [null, 'b_biz'],
};
const HEADS = { cap: ['raghu', 'h_hero'], khaki: ['cap', 'h_wood'], bare: ['mouche', 'h_poln'] };
const canTop = k => (LOOKNEW() ? !!HUM.parts[TOPX[k][1]] : !!(TOPX[k][0] && HUM.by[TOPX[k][0]])),
  canHead = k => (LOOKNEW() ? !!HUM.parts[HEADS[k][1]] : !!HUM.by[HEADS[k][0]]);
const HERO0 = { shirt: HERO.shirt.slice(), pant: HERO.pant.slice(), skin: HERO.skin.slice() };
/* a new shirt does not keep the old one's checks: what a thing leaves unsaid is plain */
const lookFull = o => {
  const q = Object.assign({}, o);
  if (('top' in o || 'shirt' in o) && !('pr' in o)) q.pr = q.sb = q.sc = q.gfx = null;
  if ('pant' in o && !('pp' in o)) {
    q.pp = q.pb = null;
    q.low = null;
  }
  if ('head' in o && !('capc' in o)) q.capc = null;
  if ('beard' in o && !('shave' in o)) q.shave = o.beard === 2 ? 0 : 1;
  return q;
};
function lookApply(t) {
  /* t: something tried on, not yet bought */
  const L = Object.assign({}, LIFE.look, t ? lookFull(t) : {});
  HERO.shirt = L.shirt || HERO0.shirt;
  HERO.pant = L.pant || HERO0.pant;
  if (PL.on) PL.on.driver = HERO.shirt;
  if (LOOKNEW() && CUT.C) {
    HERO.skin = L.skin || HERO0.skin;
    HERO.fat = L.fat || 0;
    HERO.beard = L.beard || 0;
    HERO.age = Math.min(0.99, L.age || 0) + HERO.beard;
    HERO.ty = 'raghu';
    cutApply(L);
  } else if (LOOKNEW()) {
    HERO.ty = 'raghu';
    HERO.body = L.top !== 'shirt' && canTop(L.top) ? TOPX[L.top][1] : undefined;
    HERO.head = L.head !== 'cap' && canHead(L.head) ? HEADS[L.head][1] : undefined;
    /* beard and grey travel in one number */ HERO.beard = L.beard || 0;
    HERO.age = Math.min(0.99, L.age || 0) + HERO.beard;
    HERO.g = L.hat && HUM.parts[L.hat] ? [[L.hat, L.hatc || WHITE]] : HERO.g0 || [];
    if (PL.person) PL.person.wear = PL.person.wo = null;
    if (PL.on && PL.on.hd) PL.on.hd.wear = PL.on.hd.wo = null;
  } else {
    let ty = canTop(L.top) ? TOPX[L.top][0] : 'raghu';
    if (L.top === 'shirt' || L.top === 'half') {
      if (L.head === 'khaki') ty = 'cap';
      if (L.head === 'bare') ty = 'mouche';
    }
    HERO.ty = ty;
  }
  WORN.eyes = L.eyes;
  WORN.wrist = L.wrist;
  WORN.kada = L.kada;
  WORN.topi = L.topi;
  if (!CUT.C) heroPaint(L);
}
const lookSet = o => {
  Object.assign(LIFE.look, lookFull(o));
  lookApply();
};
/* ---------- real things fixed to his bones: glasses on the nose, a watch on the wrist. Modelled in the pose the body was built in, then moved with the bone ---------- */
const WORN = { eyes: null, wrist: null, kada: 0, topi: 0, m: {} };
const SHOES = {
  canvas: { n: 'Canvas shoes', k: 1.05 },
  runner: { n: 'Running shoes', k: 1.1 },
  leathers: { n: 'Leather shoes', k: 1.02 },
  kolhapuri: { n: 'Kolhapuri chappals', k: 1.03 },
  hawai: { n: 'Rubber slippers', k: 0.98 },
};
const _bnm = new M4(),
  _am = new M4(),
  _bv = new V3(),
  _bv2 = new V3(),
  _bv3 = new V3();
function boneM(b) {
  const o = _bnm.elements,
    x = WQ[b * 4],
    y = WQ[b * 4 + 1],
    z = WQ[b * 4 + 2],
    w = WQ[b * 4 + 3],
    s = RS;
  o[0] = (1 - 2 * (y * y + z * z)) * s;
  o[1] = 2 * (x * y + z * w) * s;
  o[2] = 2 * (x * z - y * w) * s;
  o[3] = 0;
  o[4] = 2 * (x * y - z * w) * s;
  o[5] = (1 - 2 * (x * x + z * z)) * s;
  o[6] = 2 * (y * z + x * w) * s;
  o[7] = 0;
  o[8] = 2 * (x * z + y * w) * s;
  o[9] = 2 * (y * z - x * w) * s;
  o[10] = (1 - 2 * (x * x + y * y)) * s;
  o[11] = 0;
  o[12] = WP[b * 3];
  o[13] = WP[b * 3 + 1];
  o[14] = WP[b * 3 + 2];
  o[15] = 1;
  const q = HUM.sk.m.ib,
    k = b * 12,
    e = _am.elements;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) e[c * 4 + r] = q[k + r * 4 + c];
  e[3] = e[7] = e[11] = 0;
  e[15] = 1;
  return _bnm.multiply(_am);
}
/* a frame whose y axis runs along (dx,dy,dz) at point p, its z axis as near to n as it can be */
const alongM = (p, d, n, s = [1, 1, 1]) => {
  const y = new V3(...d).normalize(),
    z = new V3(...n).addScaledVector(y, -new V3(...n).dot(y)).normalize(),
    x = new V3().crossVectors(y, z);
  return new M4()
    .makeBasis(x, y, z)
    .setPosition(...p)
    .scale(new V3(...s));
};
const FARM = {
    L: [
      [0.4161, 1.2299, -0.0192],
      [0.1715, -0.1843, 0.1001],
    ],
    R: [
      [-0.4161, 1.2299, -0.0192],
      [-0.1715, -0.1843, 0.1001],
    ],
  },
  onArm = (s, k) => FARM[s][0].map((v, i) => v + FARM[s][1][i] * k);
const WFIT = {
  eyes: [
    5,
    () =>
      new M4()
        .makeRotationX(0.05)
        .setPosition(0, 1.69, 0.131)
        .scale(new V3(1.2, 1.1, 1.02)),
  ],
  wrist: [8, () => alongM(onArm('L', 0.87), FARM.L[1], [0.5, 0.8, 0.2], [1.02, 1.05, 1.02]).multiply(new M4().makeRotationX(PI / 2))],
  kada: [12, () => alongM(onArm('R', 0.86), FARM.R[1], [0, 1, 0], [0.95, 1, 0.95])],
  topi: [
    5,
    () =>
      new M4()
        .makeRotationY(-PI / 2)
        .setPosition(0, 1.752, 0.012)
        .scale(new V3(0.8, 1, 1.42)),
  ],
};
function wornMesh(slot, geo) {
  let m = WORN.m[slot];
  if (!m) {
    m = WORN.m[slot] = new THREE.Mesh(geo, MAT.kit);
    m.matrixAutoUpdate = false;
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.layers.set(LAYER_DYN);
    m.userData.fit = WFIT[slot][1]();
    scene.add(m);
  }
  if (m.geometry !== geo) m.geometry = geo;
  return m;
}
function wearAll() {
  const put_ = (slot, geo) => {
    const m = wornMesh(slot, geo);
    m.matrix.copy(boneM(WFIT[slot][0])).multiply(m.userData.fit);
    m.matrixWorldNeedsUpdate = true;
    m.visible = true;
  };
  if (WORN.eyes) put_('eyes', wareGeo(WORN.eyes));
  if (WORN.wrist) put_('wrist', wareGeo(WORN.wrist));
  if (WORN.kada) put_('kada', wareGeo('kada'));
  if (WORN.topi) put_('topi', wareGeo('topi'));
}
{
  const dp = drawPerson;
  drawPerson = function (c, lod) {
    dp(c, lod);
    if (c.o === HERO && HUM.ready) {
      wearAll();
      if (LIFE.eat) eatDraw(c);
    }
  };
  const pb = pplBegin;
  pplBegin = function () {
    pb();
    for (const k in WORN.m) WORN.m[k].visible = false;
  };
}
/* ---------- standing still for a menu, a chair or a mirror ---------- */
{
  const pf = playerFoot;
  playerFoot = function (dt) {
    if (!PANEL.on && !LIFE.pose) {
      pf(dt);
      return;
    }
    const p = PL.person;
    if (p.st === 'down' || PL.sea > 0 || PL.air || PL.dead) {
      pf(dt);
      return;
    }
    PL.vx = PL.vz = PL.sp = 0;
    PL.act = null;
    PL.st = Math.min(100, PL.st + dt * 12);
    p.st = LIFE.pose ? LIFE.pose.st : 'idle';
    p.weapon = null;
    /* nothing left over from the last step: no half stride, no lean, no height the feet were still catching up with */ PL.ssp = 0;
    PL.yv = null;
    PL.hip = PL.ln = PL.lp = 0;
    if (LIFE.pose && LIFE.pose.p) {
      [PL.x, PL.y, PL.z, PL.yaw] = LIFE.pose.p;
    }
    syncPerson();
  };
}
/* ---------- the bag on his shoulder ---------- */
const BAGIT = {
  biscuit: { n: 'Glucose biscuits', w: 'biscuit', eat: [18, 60] },
  farsan: { n: 'Farsan mix', w: 'farsan', eat: [25, 40] },
  chips: { n: 'Banana chips', w: 'chips', eat: [20, 40] },
  chikki: { n: 'Peanut chikki', w: 'chikki', eat: [15, 100] },
  nankhatai: { n: 'Nankhatai', w: 'nankhatai', eat: [22, 50] },
  khari: { n: 'Khari biscuits', w: 'khari', eat: [15, 40] },
  toast: { n: 'Rusk toast', w: 'toast', eat: [18, 30] },
  ration: { n: 'Ship’s biscuits', w: 'ration', eat: [35, 40] },
  tinfruit: { n: 'Tinned pineapple', w: 'tinfruit', eat: [35, 60] },
  balm: { n: 'Pain balm', w: 'balm', heal: 45 },
  tablets: { n: 'Headache tablets', w: 'tablets', heal: 30 },
  bandage: { n: 'Bandage and iodine', w: 'bandage', heal: 100 },
  sweetbox: { n: 'Kaju katli box', w: 'sweetbox', calm: 2, g: 320 },
  pedha: { n: 'Pedha box', w: 'pedha', calm: 1, g: 180 },
  barfi: { n: 'Barfi box', w: 'barfi', calm: 1, g: 240 },
  dryfruit: { n: 'Dry fruit box', w: 'dryfruit', calm: 1, g: 420 },
  mirchi: { n: 'Mirchi powder', w: 'mirchi', hot: 1 },
  saree: { n: 'Cotton sari', w: 'saree', g: 650 },
  nauvari: { n: 'Nauvari sari', w: 'nauvari', g: 1400 },
  paithani: { n: 'Silk Paithani', w: 'paithani', g: 4200 },
  shawl: { n: 'Wool shawl', w: 'shawl', g: 480 },
  dupatta: { n: 'Block-print dupatta', w: 'dupatta', g: 260 },
  bangles: { n: 'Glass bangles', w: 'bangles', g: 60 },
  lac: { n: 'Lac bangles', w: 'lac', g: 180 },
  goldset: { n: 'Gold-plated set', w: 'goldset', g: 750 },
  nath: { n: 'Maharashtrian nath', w: 'nath', g: 240 },
  bindi: { n: 'Bindi packet', w: 'bindi', g: 20 },
  flowers: { n: 'Marigold garland', w: 'flowers', g: 40 },
  card: { n: 'Greeting card', w: 'card', g: 30 },
  frame: { n: 'Photo frame', w: 'frame', g: 180 },
  gateway: { n: 'Brass Gateway', w: 'gateway', g: 300 },
  teddy: { n: 'Teddy bear', w: 'teddy', g: 250 },
  goda: { n: 'Goda masala', w: 'goda', g: 80 },
  kesar: { n: 'Kashmiri saffron', w: 'kesar', g: 450 },
  plum: { n: 'Plum cake', w: 'cake', g: 120 },
  perfumeg: { n: 'Attar', w: 'perfume', g: 350 },
  novel: { n: 'Old detective novel', w: 'book3', g: 90 },
};
/* how much fits: nine of a kind, and as many things as his standing (and his bag) allows */
const bagCount = () => Object.values(LIFE.bag).reduce((a, b) => a + b, 0),
  bagRoom = () => (rankI() > 0 ? 45 : 30) - bagCount(),
  bagAdd = (k, n = 1) => {
    if (n > bagRoom() || (LIFE.bag[k] || 0) + n > 9) return false;
    LIFE.bag[k] = (LIFE.bag[k] || 0) + n;
    return true;
  },
  bagTake = k => {
    if (!(LIFE.bag[k] > 0)) return false;
    if (--LIFE.bag[k] <= 0) delete LIFE.bag[k];
    return true;
  };
/* who the presents go to, and what comes back */
const FRIENDS = {
  sunanda: {
    n: 'Sunanda Tai',
    d: 'She runs the drivers’ union',
    r: [
      'Arjun! For me? The office has gone completely quiet.',
      'You are spending too much. Do it again.',
      'I have told every stand about this. Your fares will notice.',
    ],
    do: v => addMod('pay', 1.2, Math.min(1800, 180 + v * 0.8), 'Tai’s good word'),
  },
  meera: {
    n: 'Meera',
    d: 'Reporter with a long memory',
    r: [
      'A bribe? For a reporter? ...I love it.',
      'Page three will be kind to taxi drivers this week.',
      'You did not have to. But the police column can wait.',
    ],
    do: v => {
      addMod('forget', 2, Math.min(1800, 180 + v * 0.8), 'Kind headlines');
      WANTED.heat = Math.max(0, WANTED.heat - 0.5);
    },
  },
  kaka: {
    n: 'Kaka',
    d: 'Tea stall, garage, opinions',
    r: [
      'Beta, your mother raised you well.',
      'Come by the garage. The next bill is on me, partly.',
      'I am not crying, it is the onion bhaji.',
    ],
    do: v => {
      LIFE.own.coupon = Math.min(3, (LIFE.own.coupon || 0) + 1 + (v > 500 ? 1 : 0));
    },
  },
};
function giveTo(k, f) {
  const b = BAGIT[k],
    F = FRIENDS[f];
  if (!b || !bagTake(k)) return '';
  F.do(b.g || 50);
  LIFE.gifts[f] = (LIFE.gifts[f] || 0) + (b.g || 50);
  saveSoon();
  return F.r[Math.floor(rng() * F.r.length)];
}
/* a box of sweets passed round: people stop running, a star drops */
function passSweets(k) {
  const v = BAGIT[k].calm;
  if (WANTED.stars > 2) return 'Too late for sweets. They want you, not kaju katli.';
  if (!bagTake(k)) return '';
  let n = 0;
  for (const p of PEDS) {
    if (p.foe || p.st === 'down' || hyp(p.x - PL.x, p.z - PL.z) > 24) continue;
    if (p.mode === 'flee') {
      p.tm = 0;
      n++;
    }
  }
  WANTED.heat = Math.max(0, WANTED.heat - v);
  burst('steam', PL.x, PL.y + 1.4, PL.z, 3);
  SND.jingle('money');
  return v > 1 ? 'Even the constable takes two. All is forgiven.' : 'One each, no pushing. The street calms down.';
}
/* a handful of chilli powder: everybody hostile within three metres is busy with their eyes */
function throwMirchi() {
  if (!bagTake('mirchi')) return '';
  let n = 0;
  const fx = Math.sin(PL.yaw),
    fz = Math.cos(PL.yaw);
  for (let i = 0; i < 6; i++) burst('hit', PL.x + fx * (0.8 + i * 0.3), PL.y + 1.5, PL.z + fz * (0.8 + i * 0.3), 4);
  SND.whoosh(1);
  for (const p of PEDS)
    if ((p.foe || p.cop) && p.st !== 'down' && hyp(p.x - PL.x, p.z - PL.z) < 4) {
      p.stun = 4.5;
      p.st = 'cower';
      p.wind = 0;
      p.at = 0;
      n++;
      SND.shout(p);
    }
  return n ? n + (n > 1 ? ' of them are' : ' of them is') + ' crying like a wedding guest.' : 'You sneeze. Nobody else was close enough.';
}
function useBag(k) {
  const b = BAGIT[k];
  if (b.home) return 'Raw? Take them home. The stove is up the stairs.';
  if (b.eat) {
    if (!bagTake(k)) return '';
    closePanel();
    feed(b.eat[0], b.eat[1]);
    eatNow(b.w);
    return '';
  }
  if (b.heal) {
    if (PL.hp > 97) return 'Nothing hurts. Keep it.';
    if (!bagTake(k)) return '';
    const f = LIFE.food;
    feed(b.heal, 0);
    LIFE.food = f;
    return b.n + ' used.';
  }
  if (b.hot) {
    if (PL.on) return 'Not inside a vehicle!';
    closePanel();
    UI.toast(throwMirchi());
    return '';
  }
  return '';
}
function feed(hp, st) {
  const a = PL.hp;
  PL.hp = Math.min(100, PL.hp + hp);
  PL.st = Math.min(100, PL.st + st);
  LIFE.food = Math.min(100, (LIFE.food ?? 80) + hp * 0.8 + st * 0.12);
  if (hp) UI.toast(hp >= 95 ? 'Health full' : 'Health up' + (st > 40 ? ', stamina too' : ''));
  else if (st) UI.toast('Stamina up');
  return PL.hp - a;
}
function openBag() {
  const rows = () => {
    const L = Object.keys(LIFE.bag)
      .filter(k => BAGIT[k] && LIFE.bag[k] > 0)
      .map(k => {
        const b = BAGIT[k];
        return {
          n: b.n + (LIFE.bag[k] > 1 ? '  ×' + LIFE.bag[k] : ''),
          pic: b.w,
          s: b.eat
            ? 'Eat: health +' + b.eat[0] + ', stamina +' + b.eat[1]
            : b.heal
              ? 'Use: health +' + b.heal
              : b.hot
                ? 'Throw: stops crew members for a few seconds'
                : b.calm
                  ? 'Pass round, or send as a present'
                  : b.home
                    ? 'For the pot at home'
                    : 'A present',
          d: b.g ? 'Presents: Sunanda Tai brings better fares, Meera kinder police news, Kaka a cheaper garage bill.' : '',
          buy: () => (b.g ? (openGift(k), undefined) : useBag(k)),
        };
      });
    return L.length ? L : [{ n: 'Empty', s: 'Shops all over the city will happily fill it.', pic: 'paper', d: '', show: false }];
  };
  openPanel({
    title: 'Arjun’s shoulder bag',
    dev: 'झोळी',
    rows,
    verb: 'Use',
    back: 'Close',
    cam: PL.on ? () => camCar(PL.on, 0.9, 5.2) : camHero(2.6, 1.05),
    light: 0.6,
  });
}
function openGift(k) {
  const b = BAGIT[k];
  const rows = Object.entries(FRIENDS).map(([f, F]) => ({
    n: 'Send to ' + F.n,
    s: F.d,
    pic: b.w,
    buy: () => {
      const r = giveTo(k, f);
      openBag();
      panelSay(F.n, r);
      return undefined;
    },
  }));
  if (b.calm)
    rows.unshift({
      n: 'Pass the box round here',
      s: 'People calm down, ' + (b.calm > 1 ? 'two stars drop' : 'one star drops'),
      pic: b.w,
      buy: () => {
        const r = passSweets(k);
        closePanel();
        UI.toast(r);
      },
    });
  openPanel({
    title: b.n,
    dev: 'भेट',
    rows,
    verb: 'Send',
    back: 'Back',
    up: openBag,
    cam: PL.on ? () => camCar(PL.on, 0.9, 5.2) : camHero(2.6, 1.05),
    light: 0.6,
  });
}
const camCar = (v, a = 0.8, d = 5.6) => camAt(v.x, v.y0 + v.S.h * 0.52, v.z, v.yaw + a, d + v.S.hl * 0.7, 0.16, 0.3, 40);
/* ---------- keys: I = bag, L on foot = torch, N on foot = radio ---------- */
HOOK.key.push(c => {
  if (GAME.lock > 0 || PL.dead || PL.sea) return false;
  if (c === 'KeyI') {
    openBag();
    return true;
  }
  if (c === 'KeyL' && !PL.on && LIFE.own.torch) {
    LIFE.torch = !LIFE.torch;
    SND.ui(1);
    UI.toast(LIFE.torch ? 'Torch on' : 'Torch off');
    return true;
  }
  return false;
});
{
  const rt = SND.radioTick;
  SND.radioTick = inCar => rt(inCar || (LIFE.own.radio && !PL.on));
}
CTRL.foot.push(['Shoulder bag', 'bag']);
BIND.bag = ['I', 12, null];
/* ---------- a watch on the wrist puts the time on the screen; the umbrella opens by itself ---------- */
{
  const c = document.createElement('div');
  c.id = 'wtime';
  c.style.cssText = 'padding:0;font:600 17px/1.2 "Khand",sans-serif;color:#cfe6d6;letter-spacing:.03em';
  const w = document.getElementById('clock') ? null /* the screen has a clock already */ : document.querySelector('#navi .sh');
  if (w) w.appendChild(c);
  let last = '';
  HOOK.draw.push(() => {
    const h = clockH(),
      t = LIFE.look.wrist && GAME.on ? hhmm(h) : '';
    if (t !== last) {
      last = t;
      c.textContent = t;
    }
  });
}
HOOK.sim.push(() => {
  const u = LIFE.own.umb,
    on = u && WX.rain > 0.18 && !PL.on && !PL.item && PL.weapon !== 'bat' && !(PL.fightT > 0) && !LIFE.eat && !PANEL.on && !LIFE.pose;
  const v = on ? u : null;
  if (HERO.umb !== v) HERO.umb = v;
  if (on && PL.st < 100 && PL.sp < 1) PL.st = Math.min(100, PL.st + 0.05);
});
/* ---------- kept between visits ---------- */
HOOK.save.life = {
  get: () => ({
    own: LIFE.own,
    bag: LIFE.bag,
    look: LIFE.look,
    st: LIFE.stories,
    sp: LIFE.spent,
    me: LIFE.meals,
    gi: LIFE.gifts,
    met: BZ.met,
    seen: LIFE.seen,
    fo: Math.round(LIFE.food ?? 80),
    tr: LIFE.trash || 0,
    bi: LIFE.bin || 0,
    br: LIFE.binR || 0,
    fa: LIFE.fav || {},
  }),
  set: v => {
    v = v || {};
    /* put everything back exactly as it was: nothing bought after that save may stay behind */ LIFE.own = Object.assign({}, v.own);
    LIFE.bag = Object.assign({}, v.bag);
    LIFE.look = Object.assign({}, LOOK0, v.look);
    LIFE.stories = v.st || {};
    LIFE.spent = v.sp || 0;
    LIFE.meals = v.me || 0;
    LIFE.gifts = v.gi || {};
    BZ.met = v.met || {};
    LIFE.seen = v.seen || {};
    LIFE.food = v.fo ?? 80;
    LIFE.trash = v.tr || 0;
    LIFE.bin = v.bi || 0;
    LIFE.binR = v.br || 0;
    LIFE.fav = v.fa || {};
    LIFE.mods.length = 0;
    LIFE.eat = null;
    modTick(0);
    lookApply();
  },
};
KHATA.keep.push({
  get: () => JSON.stringify([LIFE.own, LIFE.bag, LIFE.look]),
  set: s => {
    [LIFE.own, LIFE.bag, LIFE.look] = JSON.parse(s);
  },
});
