/* ============================================================
   18qb  TAKING THINGS IN HAND. Look at something on a shelf and it comes forward a little; E takes it down, the right mouse button brings it up to
         the eyes and turns it, G puts it back, E at the counter pays for everything at once. Whoever walks out without paying had better
         hope that nobody was looking: the shopkeeper calls after him, he can still pay, give it back or say sorry, and a debt is remembered
   ============================================================ */
const HANDS = {
    L: [],
    r: null,
    aim: null,
    off: 0,
    t: 0,
    a: 0,
    act: null,
    look: 0,
    yaw: 0,
    tilt: 0.1,
    due: null,
    el: null,
    txt: '',
    max: 5,
    hand: { L: [0, 0, 0], R: [0, 0, 0], l: 0, r: 0 },
  },
  SHOPMEM = { m: {}, home: {}, day: 0, h: -1 };
/* ---------- names, and a word about each kind ---------- */
const PDN = {
  jar: 'Jar of boiled sweets',
  gbt: 'Goti soda',
  wat: 'Bottle of water',
  can: 'Can of soda',
  sh2: 'Pair of shoes',
  cha: 'Pair of chappals',
  han: 'Steel pot',
  lot: 'Lota',
  bow: 'Set of bowls',
  pla: 'Steel plates',
  sta: 'Spice stand',
  gls: 'Steel glass',
  coo: 'Pressure cooker',
  kad: 'Kadhai',
  buc: 'Bucket',
  tif: 'Tiffin box',
  ket: 'Tea kettle',
  fla: 'Vacuum flask',
  rad: 'Transistor radio',
  spk: 'Loudspeaker',
  fan: 'Table fan',
  mix: 'Mixer grinder',
  irn: 'Electric iron',
  tvs: 'Television',
  phn: 'Phone',
  wtc: 'Wrist watch',
  spc: 'Pair of spectacles',
  ban: 'Glass bangles',
  nec: 'Necklace',
  rng: 'Tray of rings',
  brc: 'Bracelet',
  att: 'Attar',
  atb: 'Large attar',
  orb: 'Ball',
  cup: 'Winner’s cup',
  ted: 'Teddy bear',
  car: 'Toy car',
  tyr: 'Tyre',
  gfr: 'Framed picture',
  can2: 'Jar of dry fruit',
  cof: 'Coffee powder',
  flw: 'Loose flowers',
  bol: 'Bolt of cloth',
  sui: 'Suit length',
  fol: 'Folded shirt',
  sar: 'Sari',
  tow: 'Towel',
  nbk: 'Notebook',
  mag: 'Magazine',
  syr: 'Cough syrup',
  csb: 'Bottle of oil',
  shirt: 'Shirt off the rail',
  kurti: 'Kurti off the rail',
  bag: 'Family pack',
};
const PDW = {
  bis: 'Dips well. Falls in the tea after four seconds.',
  chp: 'Half chips, half fresh Mumbai air.',
  sop: 'Smells like somebody’s favourite aunt.',
  box: 'The free spoon is not inside. It never is.',
  pch: 'Ground this week, the label promises.',
  tnl: 'Opens with a tin opener or with prayer.',
  tnb: 'For a family, or for one bad day.',
  btl: 'Shake it only if you dislike your shirt.',
  big: 'One and a half litres of courage.',
  gbt: 'The marble goes down with a pop.',
  jar: 'One for each year. No, one only.',
  chc: 'Survives anything except April.',
  lof: 'Still warm in the middle.',
  med: 'Read the leaflet. Then you will be really ill.',
  syr: 'Tastes the way cough sounds.',
  cos: 'Ten years younger by Friday.',
  csb: 'Grandmother swears by it. At it, too.',
  bks: 'Somebody has written “good” on page nine.',
  bkc: 'The hero turns up late, like everybody.',
  mag: 'Horoscope on the last page. All signs: be careful.',
  nbk: 'Two hundred pages without a single mistake.',
  ele: 'Guarantee card inside. Guarantee outside.',
  elb: 'Nine watts, one new moth.',
  toy: 'Batteries not included. They are never included.',
  sho: 'Eight and a half, wide, squeaks for a week.',
  pnt: 'Two coats, and patience in between.',
  bol: 'Feel the fall of it.',
  sui: 'For one wedding and many excuses.',
  fol: 'Fifteen pins and one cardboard collar.',
  sar: 'Five and a half metres of opinion.',
  tow: 'Dries the second time you wash it.',
  shirt: 'Button missing, spare button present.',
  kurti: 'The mirror is honest, the shopkeeper is kind.',
  sh2: 'Walk to the door and back. Not further!',
  cha: 'They bite for three days, then they love you.',
  han: 'Knock on it. Hear that?',
  coo: 'Three whistles for rice, four for dal, five for the neighbours.',
  rad: 'Finds a song wherever you turn it.',
  phn: 'Ten thousand photos of your own thumb.',
  wtc: 'Right at least twice a day.',
  spc: 'Suddenly the prices are very clear.',
  ban: 'A dozen, and two for the road.',
  nec: 'Heavier than it looks. So is the bill.',
  att: 'One drop. One!',
  ted: 'Listens better than most people.',
  cup: 'Space for a name. Any name.',
  orb: 'Neighbours’ windows not included.',
  gfr: 'Straighten it once and it never forgives you.',
  can2: 'Almonds on top, cashews in the depths.',
};
const goodName = q => {
    const c = q.c || {},
      n = c.cell && PNAME[c.cell.id];
    return n && !PDN[q.p] ? n : PDN[q.p] || (GOODX[q.g] ? GOODX[q.g][0] : 'Thing');
  },
  goodPrice = (r, q) => r.price(q.c && q.c.price ? q.c : { price: 40 });
/* what a thing is good for once it is paid. b: into the bag, d: drunk on the spot, w: worn, everything else goes home to the kholi */
const USE = {
  bis: 'b biscuit',
  chp: 'b chips',
  jar: 'b chikki',
  chc: 'b chikki',
  can2: 'b dryfruit',
  tnl: 'b tinfruit',
  pch: 'b mirchi',
  btl: 'd soda',
  big: 'd soda',
  can: 'd soda',
  wat: 'd soda',
  gbt: 'd sodab',
  lof: 'b toast',
  med: 'b tablets',
  syr: 'b tablets',
  bks: 'b novel',
  bkc: 'b novel',
  bkl: 'b novel',
  gfr: 'b frame',
  ted: 'b teddy',
  ban: 'b bangles',
  nec: 'b goldset',
  rng: 'b goldset',
  brc: 'b goldset',
  att: 'b perfumeg',
  atb: 'b perfumeg',
  sar: 'b saree',
  shirt: 'w',
  kurti: 'b kurti',
  flw: 'b flowers',
};
if (typeof BAGIT !== 'undefined' && !BAGIT.kurti) BAGIT.kurti = { n: 'Cotton kurti', w: 'dupatta', g: 420 };
/* everything that has just been paid (or carried off) finds its place; false if the bag cannot take it */
function goodsIn(L) {
  let need = 0;
  const by = {};
  for (const h of L) {
    const u = (USE[h.q.p] || 'h').split(' ');
    if (u[0] === 'b') {
      need++;
      by[u[1]] = (by[u[1]] || 0) + 1;
    }
  }
  if (need > bagRoom()) return false;
  for (const k in by) if ((LIFE.bag[k] || 0) + by[k] > 9) return false;
  for (const h of L) {
    const [k, id] = (USE[h.q.p] || 'h').split(' ');
    if (k === 'b') bagAdd(id);
    else if (k === 'd') {
      if (!LIFE.eat && !PL.on && !PANEL.on) {
        const g = GOODX[id];
        eatNow(g[2], true);
        feed(g[3].hp || 5, g[3].st || 60);
      } else feed(5, 60);
    } else if (k === 'w') {
      const t = canTop('linen') ? 'linen' : canTop('half') ? 'half' : 'shirt';
      lookSet({ top: t, shirt: (h.q.c.t1 || [0.9, 0.9, 0.9]).map(v => +(v * v).toFixed(4)) });
      LIFE.own.w_rail = 1;
    } else {
      const q = h.q.p + (h.q.v ? ':' + h.q.v : '');
      SHOPMEM.home[q] = (SHOPMEM.home[q] || 0) + 1;
    }
  }
  return true;
}
const sumOf = L => L.reduce((a, h) => a + h.p, 0),
  listText = L => {
    const N = L.map(h => h.n.replace(/ \d.*$/, ''));
    return N.length > 2 ? N.slice(0, 2).join(', ') + ' and ' + (N.length - 2) + ' more' : N.join(' and ');
  },
  thingsN = n => (n === 1 ? 'one thing' : ['no', 'one', 'two', 'three', 'four', 'five', 'six'][n] + ' things');
/* ---------- which thing on the shelf he is looking at ---------- */
function handsAim(r) {
  const e = camera.matrixWorld.elements,
    dx = -e[8],
    dy = -e[9],
    dz = -e[10],
    [cu, cv] = worldToRoom(r, camera.position.x, camera.position.z),
    cy = camera.position.y - r.y,
    du = dx * r.c - dz * r.s,
    dv = dx * r.s + dz * r.c,
    [pu, pv] = worldToRoom(r, PL.x, PL.z),
    c = r.ctr;
  let b = null,
    bs = 0.16;
  for (const q of r.items) {
    if (q.gone || q.own || (!q.hang && Math.max(q.w, q.h, q.d) > 0.5)) continue;
    const ax = q.x - pu,
      az = q.z - pv,
      h2 = ax * ax + az * az;
    if (h2 > 1.55 || q.y > 2.05) continue;
    const x = q.x - cu,
      y = q.y - cy,
      z = q.z - cv,
      t = x * du + y * dy + z * dv;
    if (t < 0.15) continue;
    const X = x - du * t,
      Y = y - dy * t,
      Z = z - dv * t,
      d = Math.sqrt(X * X + Y * Y + Z * Z) - Math.min(0.1, 0.35 * Math.max(q.w, q.h)) + h2 * 0.015;
    if (d < bs) {
      bs = d;
      b = q;
    }
  }
  /* not through the glass of a counter */ if (
    b &&
    c &&
    Math.abs(b.x - c.x) < c.w / 2 + 0.03 &&
    Math.abs(b.z - c.z) < c.d / 2 + 0.03 &&
    b.y < c.h &&
    Math.abs(Math.sin(c.yaw)) < 0.5
  )
    b = null;
  return b;
}
function aimSet(r, q) {
  const o = HANDS.aim;
  if (o === q) return;
  if (o && HANDS.off > 0 && !o.gone && o.pb) itemBack(HANDS.r || r, o);
  HANDS.aim = q;
  HANDS.off = 0;
}
/* does this thing stand on the counter or behind it? */
function byCounter(r, q) {
  const c = r.ctr;
  if (!c) return false;
  const s = Math.abs(Math.sin(c.yaw)) > 0.7,
    a = s ? c.d : c.w,
    b = s ? c.w : c.d;
  return (Math.abs(q.x - c.x) < a / 2 + 0.22 && Math.abs(q.z - c.z) < b / 2 + 0.22) || r.keep.some(k => hyp(q.x - k[0], q.z - k[1]) < 0.75);
}
/* ---------- taking, putting back ---------- */
function handsTake(r, q) {
  if (HANDS.act || q.gone || !itemTake(r, q)) return;
  if (HANDS.L.length) {
    const o = HANDS.L[HANDS.L.length - 1];
    itemHide(r, o.q);
  }
  HANDS.r = r;
  q.who = PL;
  HANDS.L.push({ q, n: goodName(q), p: goodPrice(r, q) });
  HANDS.act = { k: 'take', t: 0, q, d: 0.55 };
  HANDS.aim = null;
  HANDS.off = 0;
  HANDS.yaw = 0;
  HANDS.tilt = 0.1;
  SND.step(0.3);
  if (HANDS.L.length === 1 && !HANDS.told) {
    HANDS.told = 1;
    UI.toast('Pay at the counter. {block} looks closer, {alt} puts it back');
  }
}
function handsBack(quiet) {
  const h = HANDS.L[HANDS.L.length - 1],
    r = HANDS.r;
  if (!h || HANDS.act) return;
  HANDS.act = { k: 'back', t: 0, q: h.q, d: 0.5 };
  if (!quiet) SND.step(0.25);
}
function handsDrop() {
  /* everything returns to its shelf, whatever happened */ const r = HANDS.r;
  if (r && r.slot && !r.gone) for (const h of HANDS.L) itemBack(r, h.q);
  HANDS.L.length = 0;
  HANDS.act = null;
  HANDS.r = null;
  HANDS.look = 0;
}
/* ---------- paying: one deal for everything in his hands, or none ---------- */
const PLSALE = {
  get x() {
    return PL.x;
  },
  get z() {
    return PL.z;
  },
  get id() {
    return -1;
  },
  buy: { k: 'pay', t: 9 },
};
function handsPay(r, L, from) {
  const s = roomShop(r),
    sum = sumOf(L),
    n = L.length;
  if (!s || !n) return false;
  const q = deal(s.name + ': ' + listText(L), sum, () => (goodsIn(L) ? true : false));
  if (!q.ok) {
    SND.jingle('fail');
    UI.say(
      bzWho(s),
      q.why === 'money'
        ? NOMONEY[Math.floor(rng() * NOMONEY.length)]
        : q.why === 'no'
          ? 'Your bag is full, bhau. Eat something first, or leave something here.'
          : 'One moment. My pen has stopped.',
      2.8,
    );
    return false;
  }
  LIFE.spent += sum;
  r.took = (r.took || 0) + sum;
  for (const h of L) {
    soldAdd(r, h.q);
    if (!r.gone) itemHide(r, h.q);
    h.q.who = null;
  }
  SND.jingle('money');
  if (SND.till) SND.till();
  if (SND.bag) SND.bag(0.8);
  if (!r.front && !r.gone && r.ctr) {
    PLSALE.buy.t = 3.5;
    r.front = PLSALE;
    const k = r.kept || PL;
    r.deal = [(PL.x + k.x) / 2, r.y + r.ctr.h + 0.12, (PL.z + k.z) / 2];
    if (!HANDS.act && WALK.now === r) HANDS.act = { k: 'pay', t: 0, d: 1.5, q: null };
  }
  const TX = [
    'Come again, haan?',
    'Bag? You have your own. Very good.',
    'Correct change! It is a festival day.',
    'Counted, wrapped, blessed.',
  ];
  UI.say(
    bzWho(s),
    n > 2 ? thingsN(n)[0].toUpperCase() + thingsN(n).slice(1) + ', ₹' + sum + '. ' + TX[0] : TX[Math.floor(rng() * TX.length)],
    2.4,
  );
  if (from) from.length = 0;
  HANDS.L = HANDS.L.filter(h => !L.includes(h));
  return true;
}
/* ---------- out of the door with something that is not his ---------- */
const CALLOUT = [
    'Boss! Paisa? Money?',
    'Arre arre arre! You forgot something. My money!',
    'Bhau, that is not a sample.',
    'Hello! The counter is on this side!',
  ],
  THIEF = ['Chor! Chor! Stop, stop!', 'Pakdo! The one in the printed shirt!', 'Somebody call the police!'];
/* does he see it? His eyes, whom he is serving, how much is being carried */
function keeperSees(r, n) {
  const k = r.kept;
  if (!k || k.st === 'down' || (k.kp && k.kp.k === 'cower')) return 0;
  const a = Math.abs(wrapA(Math.atan2(PL.x - k.x, PL.z - k.z) - k.yaw)),
    w = a < 1.0 ? 0.97 : a < 1.75 ? 0.8 : 0.25;
  return Math.min(1, w * (r.front && r.front !== PLSALE ? 0.65 : 1) + (n - 1) * 0.08);
}
function leaveUnpaid(r) {
  const s = roomShop(r),
    L = HANDS.L.slice(),
    n = L.length;
  HANDS.act = null;
  HANDS.look = 0;
  for (const h of L) if (!h.q.hid) itemHide(r, h.q);
  HANDS.L.length = 0;
  HANDS.r = null;
  const sum = sumOf(L);
  if (!s) return;
  if (rng() < keeperSees(r, n)) {
    HANDS.due = { r, s, L, sum, n, t: 9 };
    const k = r.kept;
    if (k) SND.shout(k);
    UI.say(bzWho(s), CALLOUT[Math.floor(rng() * CALLOUT.length)], 3);
  } else {
    /* nobody noticed. The empty place on the shelf will be noticed tomorrow */ if (!goodsIn(L)) {
      for (const h of L) SHOPMEM.home[h.q.p] = (SHOPMEM.home[h.q.p] || 0) + 1;
    }
    for (const h of L) {
      soldAdd(r, h.q);
      h.q.who = null;
    }
    memOf(s.id).miss = n;
    memOf(s.id).d = SHOPMEM.day;
    UI.toast('You are outside with ' + thingsN(n) + ' you did not pay for');
    saveSoon();
  }
}
const memOf = id => SHOPMEM.m[id] || (SHOPMEM.m[id] = { d: SHOPMEM.day, miss: 0, stole: 0, robbed: 0 });
function dueEnd(how) {
  const D = HANDS.due;
  if (!D) return;
  const { r, s, L, sum, n } = D;
  if (D.till) {
    if (how !== 'till') {
      HANDS.due = null;
      return;
    }
    if (!deal('Given back to ' + s.name, sum).ok) return;
    HANDS.due = null;
    delete BZ.owe[s.id];
    memOf(s.id).shut = -1;
    memOf(s.id).robbed = 0;
    WANTED.heat = Math.max(0, WANTED.heat - 1);
    CAREER.p += 5;
    UI.say(bzWho(s), 'You bring it back? ...Sit. Drink some water. We will both forget this.', 3.6);
    saveSoon();
    return;
  }
  if (how === 'pay') {
    if (!handsPay(r, L)) return;
    UI.say(bzWho(s), 'See? Everybody forgets sometimes. Go, go.', 2.6);
    HANDS.due = null;
    return;
  }
  HANDS.due = null;
  if (how === 'back') {
    if (!r.gone && r.slot) for (const h of L) itemBack(r, h.q);
    UI.say(
      bzWho(s),
      ['Fine. We say nothing more about it.', 'Next time, first the money, then the walk.', 'My heart is weak, bhau. Do not do this.'][
        Math.floor(rng() * 3)
      ],
      2.8,
    );
    return;
  }
  /* he runs with it: shouting, heat, a debt that this shop and the police remember */ for (const h of L) {
    soldAdd(r, h.q);
    h.q.who = null;
  }
  if (!goodsIn(L)) for (const h of L) SHOPMEM.home[h.q.p] = (SHOPMEM.home[h.q.p] || 0) + 1;
  const m = memOf(s.id);
  m.stole = (m.stole || 0) + n;
  m.d = SHOPMEM.day;
  const o = BZ.owe[s.id];
  BZ.owe[s.id] = { k: 'unpaid', p: sum + (o ? o.p : 0), t: GAME.t };
  addHeat(Math.min(0.95, 0.3 + sum / 2600));
  if (typeof respect === 'function' && CAREER.p > 2) CAREER.p -= 2;
  const k = r.kept;
  if (k) {
    SND.shout(k);
    if (k.kp) {
      k.kp.k = 'rest';
      k.kp.t = 4;
    }
  }
  UI.say(bzWho(s), THIEF[Math.floor(rng() * THIEF.length)], 3);
  for (const p of PEDS)
    if (p.mode === 'walk' && !p.brain && hyp(p.x - PL.x, p.z - PL.z) < 9 && rng() < 0.5 && typeof linger === 'function' && p.cr) {
      linger(p, 4 + rng() * 4);
      p.ky = Math.atan2(PL.x - p.x, PL.z - p.z);
      p.st = 'talk';
    }
  UI.toast('Owed to ' + s.name + ': ₹' + BZ.owe[s.id].p);
  saveSoon();
}
/* the panel (18g) names a debt by its thing */ HOOK.load.push(async () => {
  Object.defineProperty(IT, 'unpaid', { value: { n: 'Things you walked off with' }, enumerable: false });
});
if (typeof WARE !== 'undefined' && !WARE.it_unpaid)
  WARE.it_unpaid = g => {
    g.mat(K.plain, 0xc89a62, 0.85);
    g.box(-0.075, 0, -0.045, 0.075, 0.17, 0.045);
    g.mat(K.plain, 0xb98a54, 0.85);
    g.box(-0.077, 0.15, -0.047, 0.077, 0.175, 0.047);
    g.mat(K.plain, 0xf4ecd8, 0.8);
    g.box(-0.03, 0.05, 0.0455, 0.03, 0.1, 0.046, 'f');
  };
/* ---------- the drawer. A shouting match in words, with a bad conscience and a long memory: he may give in, he may take the broom. One can stop at any point,
   bring the money back on the spot, or pay it off later; the shop stays shut for the rest of the day and is itself again the next morning ---------- */
const STANDX = {
  loud: [
    'Do not shout. The gods are sleeping upstairs.',
    'My mother shouts better than you, and she is eighty.',
    'P-please. There is only change in it.',
  ],
  slam: ['That counter is older than your taxi!', 'Careful, the glass! The glass!', 'All right! All right. Not the glass.'],
};
function standOff(s, r) {
  const k = bzKeeper(s),
    who = bzWho(s),
    S = { nerve: 0.45 + s.h(31) * 0.5 - Math.min(0.25, rankI() * 0.04), n: 0 };
  for (const p of ((r && r.folk) || []).slice()) p.mode = 'flee';
  const turn = w => {
    S.n++;
    S.nerve -= w === 'slam' ? 0.3 : 0.2;
    if (w === 'slam') SND.thud(0.7);
    if (k) {
      k.st = 'talk';
      k.tm = 3;
      SND.shout(k);
    }
    if (S.nerve <= 0 || S.n >= 3) {
      HANDS.stand = [s, r, S.nerve <= 0 ? 1 : 0];
      return '';
    }
    return STANDX[w][Math.min(2, S.n - (S.nerve > 0.3 ? 1 : 0))];
  };
  openPanel({
    board: s.board,
    title: s.name,
    who,
    line: 'What? What did you say to me?',
    biz: 1,
    shop: s,
    verb: 'Do it',
    back: 'Walk out',
    rows: () => [
      {
        n: 'Raise your voice',
        s: 'A face behind the counter goes pale',
        pic: 'receipts',
        show: false,
        d: 'Everybody in the lane can hear this.',
        buy: () => turn('loud'),
      },
      {
        n: 'Bang on the counter',
        s: 'Louder, and worse',
        pic: 'receipts',
        show: false,
        d: 'Your beard, your cab and probably your aunt are known here.',
        buy: () => turn('slam'),
      },
      {
        n: 'Say it was a joke, and send for tea',
        s: 'Nobody will laugh, but the tea will be drunk',
        p: 20,
        pic: 'chai',
        show: false,
        d: 'The best way out of a bad idea.',
        book: 'Tea for ' + who,
        buy: () => {
          closePanel();
          UI.say(who, 'Very funny. My heart stopped twice.', 2.6);
        },
      },
    ],
    close: () => {
      LIFE.pose = null;
      if (k) k.st = 'idle';
    },
    cam: () => shopCam(s, k, false),
  });
}
function standEnd(s, r, won) {
  closePanel();
  const m = memOf(s.id),
    k = bzKeeper(s),
    sum = won ? Math.round((90 + s.h(33) * 260 + Math.min(500, ((r && r.took) || 0) * 0.5)) / 10) * 10 : 0;
  m.robbed = 1;
  m.d = m.shut = SHOPMEM.day;
  if (CAREER.p > 0) CAREER.p = Math.max(0, CAREER.p - 8);
  if (won) {
    earn('From the drawer of ' + s.name, sum);
    BZ.owe[s.id] = { k: 'unpaid', p: Math.round(sum * 1.5) + (BZ.owe[s.id] ? BZ.owe[s.id].p : 0), t: GAME.t };
    HANDS.due = { r, s, L: [], sum, n: 1, t: 12, till: 1 };
    addHeat(1.25);
    UI.say(bzWho(s), 'Take it. Take it and go. God is watching, and so is everybody else.', 3.4);
  } else {
    PL.hp = Math.max(8, PL.hp - 12);
    PL.person.st = 'hit';
    PL.person.at = 0;
    shake(0.5);
    SND.thud(0.9);
    addHeat(0.8);
    UI.say(bzWho(s), 'OUT! Out with you! I have a broom and forty years of anger!', 3.2);
    if (r) {
      const q = roomToWorld(r, doorMid(r), 1.1);
      LIFE.pose = null;
      PL.x = q[0];
      PL.z = q[1];
    }
  }
  if (k && k.kp && won) {
    k.kp.k = 'cower';
    k.kp.t = 7;
  }
  saveSoon();
}
/* shut for the rest of the day after such a scene, whichever way one comes back */
let shutT = 0;
HOOK.sim.push(dt => {
  const Q = HANDS.stand;
  if (Q) {
    HANDS.stand = null;
    standEnd(...Q);
  }
  if ((shutT -= dt) > 0) return;
  shutT = 0.7;
  for (const f of FRONTS.L) {
    const m = SHOPMEM.m[f.kid],
      w = m && m.shut === SHOPMEM.day && !(HANDS.due && HANDS.due.till && HANDS.due.r && HANDS.due.r.fr === f) ? 1 : 0;
    if (w || f.lk) {
      f.lock = f.lk = w;
    }
  }
});
{
  const op = openPanel;
  openPanel = function (o) {
    const s = o.shop;
    if (
      s &&
      !o.biz &&
      s.bay !== undefined &&
      !BZ.owe[s.id] &&
      !(typeof bizOwn === 'function' && bizOwn(s.bay)) &&
      WALK.now &&
      roomShop(WALK.now) === s
    ) {
      const q = o.rows,
        r = WALK.now;
      o.rows = () => [
        ...listOf({ rows: q }),
        {
          n: 'Demand the money in the drawer',
          s: 'There will be shouting, and people will remember',
          pic: 'receipts',
          show: false,
          d: 'A bad idea. The police come, the shop closes, and your name in the union suffers.',
          buy: () => {
            closePanel();
            standOff(s, r);
          },
        },
      ];
    }
    op(o);
  };
}
/* ---------- a place at a table: sit down, order, eat, get up ---------- */
const seatNear = r => {
  if (!r.pl || !r.pl.eat) return null;
  const [u, v] = worldToRoom(r, PL.x, PL.z);
  let b = null,
    bd = 0.95;
  for (const s of r.pl.seat) {
    const d = hyp(s.su - u, s.sv - v);
    if (!s.p && d < bd) {
      bd = d;
      b = s;
    }
  }
  return b;
};
function tableSit(r, s) {
  s.p = PL;
  HANDS.seat = { r, s, b: [PL.x, PL.y, PL.z], t: 0 };
  const [x, z] = roomToWorld(r, s.su, s.sv);
  LIFE.pose = { st: 'sit', p: [x, r.y + (s.sy || 0) - 0.01, z, wrapA(s.yaw + r.yaw)] };
  SND.step(0.4);
  tableOrder(r);
}
function tableUp() {
  const q = HANDS.seat;
  if (!q) return;
  HANDS.seat = null;
  if (q.s.p === PL) q.s.p = null;
  if (LIFE.pose && LIFE.pose.st === 'sit') LIFE.pose = null;
  [PL.x, PL.y, PL.z] = q.b;
  if (PL.person.st === 'sit') PL.person.st = 'idle';
  SND.step(0.4);
}
function tableOrder(r) {
  const s = roomShop(r);
  if (!s || !roomKeeper(r)) return;
  openPanel({
    board: s.board,
    title: s.name,
    who: bzWho(s),
    line: ['Sit, sit. What will you have?', 'Table is clean. Nearly clean. Order?', 'Hot things first, or cold things first?'][
      Math.floor(rng() * 3)
    ],
    shop: s,
    biz: 1,
    verb: 'Order',
    back: 'Later',
    rows: () => stockOf(s).map(([id, p]) => goodRow(id, p)),
    cam: () => camAt(PL.x, PL.y + 0.95, PL.z, PL.yaw + 0.55, 2.1, 0.16, 0.3, 42),
  });
}
/* ---------- what E and G mean in a shop ---------- */
{
  const fa = findAction;
  findAction = function () {
    fa();
    handsAct();
  };
}
function handsAct() {
  const D = HANDS.due;
  if (D && D.till && !PL.dead && !PL.on) {
    if (hyp(D.r.x - PL.x, D.r.z - PL.z) < 6) GAME.act = { txt: 'Give the ₹' + D.sum + ' back', fn: () => dueEnd('till'), shop: D.s };
    return;
  }
  if (D && !PL.dead && !PL.on) {
    const [u, v] = worldToRoom(D.r, PL.x, PL.z);
    if (hyp(u, v) < 5.5) {
      GAME.act = { txt: 'Pay the ₹' + D.sum + ' to ' + bzWho(D.s), fn: () => dueEnd('pay'), shop: D.s };
      BZ.alt = { txt: 'Give ' + (D.n > 1 ? 'them' : 'it') + ' back and say sorry', fn: () => dueEnd('back') };
      return;
    }
  }
  const Z = HANDS.seat;
  if (Z && !PANEL.on) {
    GAME.act = { txt: 'Order something', fn: () => tableOrder(Z.r), shop: roomShop(Z.r) };
    BZ.alt = { txt: 'Get up', fn: tableUp };
    return;
  }
  const r = WALK.now;
  if (!r || PL.on || PL.dead || PL.item || PANEL.on || LIFE.pose || GAME.lock > 0 || HANDS.act || (GAME.act && !GAME.act.shop)) return;
  const s = roomShop(r),
    n = HANDS.L.length,
    at = atCounter(r);
  if (!s) return;
  if (n) BZ.alt = { txt: n > 1 ? 'Put the ' + HANDS.L[n - 1].n.toLowerCase() + ' back' : 'Put it back', fn: () => handsBack() };
  if (n && at) {
    const c = sumOf(HANDS.L);
    GAME.act = { txt: 'Pay ₹' + c + ' for ' + (n > 1 ? thingsN(n) : HANDS.L[0].n), fn: () => handsPay(r, HANDS.L.slice()), shop: s };
    if (!HANDS.aim) return;
  }
  /* near the counter with something in his hand E pays, unless he looks at another thing on a shelf */ const q = HANDS.aim;
  if (q && !BZ.owe[s.id] && !(n && at && (n >= HANDS.max || byCounter(r, q)))) {
    if (n >= HANDS.max) {
      GAME.act = { txt: 'Your hands are full. Pay at the counter', fn: () => SND.ui(0), shop: s };
      return;
    }
    GAME.act = { txt: goodName(q) + '  ·  ₹' + goodPrice(r, q), fn: () => handsTake(r, q), shop: s };
    return;
  }
  if (!n && !at) {
    const e = seatNear(r);
    if (e) GAME.act = { txt: 'Sit down', fn: () => tableSit(r, e), shop: s };
  }
}
/* ---------- every moment indoors ---------- */
HOOK.sim.push(dt => {
  const M = SHOPMEM,
    h = clockH();
  if (M.h >= 0 && h < M.h - 6) shopMorning();
  M.h = h;
  const D = HANDS.due;
  if (D) {
    D.t -= dt;
    const d = hyp(D.r.x - PL.x, D.r.z - PL.z);
    if (PL.dead) {
      HANDS.due = null;
      if (!D.r.gone) for (const q of D.L) itemBack(D.r, q.q);
    } else if ((D.t < 0 && d > 3.5) || d > 13 || PL.on) dueEnd('run');
    else if (D.t < 0) D.t = 2;
  }
  const Z = HANDS.seat;
  if (Z) {
    if (PL.dead || PL.on || Z.r.gone || !LIFE.pose || LIFE.pose.st !== 'sit') {
      HANDS.seat = null;
      if (Z.s.p === PL) Z.s.p = null;
      if (LIFE.pose && LIFE.pose.st === 'sit') LIFE.pose = null;
    } else if (!PANEL.on && !LIFE.eat && Math.abs(IN.mx) + Math.abs(IN.my) > 0.3) {
      if ((Z.t += dt) > 0.25) tableUp();
    } else Z.t = 0;
  }
  if (PLSALE.buy.t < 9) {
    PLSALE.buy.t += dt * 1.6;
    if (PLSALE.buy.t >= 8) {
      PLSALE.buy.t = 9;
      for (const r of ROOM.L.values()) if (r.front === PLSALE) r.front = null;
    }
  }
  let r = WALK.now;
  const H = HANDS;
  if (H.r && (H.r.gone || PL.dead || PL.on)) {
    if (PL.on && !H.r.gone && H.L.length) leaveUnpaid(H.r);
    else handsDrop();
  }
  if (H.r && !r && H.L.length) {
    const [, v] = worldToRoom(H.r, PL.x, PL.z);
    if (v > 0.25) {
      leaveUnpaid(H.r);
      return;
    }
    r = H.r;
  }
  if (!r) {
    if (H.aim) aimSet(H.r || r, null);
    H.act = null;
    H.hand.l = H.hand.r = 0;
    if (PL.person.hand) PL.person.hand = null;
    return;
  }
  const free = !PL.item && !PANEL.on && !LIFE.pose && !LIFE.eat && PL.person.st !== 'down' && PL.sp < 2.2;
  /* the thing he looks at slides forward a finger's width */ if ((H.t -= dt) < 0) {
    H.t = 0.1;
    const q = free && !H.act && !(H.look > 0.1) ? handsAim(r) : null;
    H.r2 = r;
    if (q !== H.aim) {
      const o = H.aim;
      if (o && H.off > 0 && !o.gone && o.pb) itemBack(r, o);
      H.aim = q;
      H.off = 0;
    }
  }
  const q = H.aim;
  if (q && !q.gone && H.off < 1) {
    H.off = Math.min(1, H.off + dt * 7);
    if (!q.pb) {
      itemTake(r, q);
      q.gone = 0;
    }
    const [u, v] = worldToRoom(r, PL.x, PL.z),
      a = u - q.x,
      b = v - q.z,
      l = Math.hypot(a, b) || 1,
      k = 0.035 * smooth(0, 1, H.off);
    itemAt(r, q, q.x + (a / l) * k, q.y + k * 0.25, q.z + (b / l) * k, 0);
  }
  /* the hand */ const c = Math.cos(PL.yaw),
    s = Math.sin(PL.yaw),
    A = H.act,
    top = H.L[H.L.length - 1],
    P = PL.person,
    G = H.hand;
  let w = 0;
  H.look = damp(H.look, top && !A && free && H.want ? 1 : 0, 7, dt);
  const own = (o, x, y, z) => {
    o[0] = PL.x + x * c + z * s;
    o[1] = PL.y + y;
    o[2] = PL.z - x * s + z * c;
  };
  const kL = H.look;
  own(G.R, lerp(-0.15, -0.05, kL), lerp(1.12, 1.44, kL), lerp(0.31, 0.4, kL));
  if (A && A.k === 'pay') {
    /* money across the counter */ A.t += dt;
    const u = Math.min(1, A.t / A.d),
      k = smooth(0, 0.3, u) * (1 - smooth(0.7, 1, u)),
      m = r.deal;
    if (m) for (let i = 0; i < 3; i++) G.R[i] = lerp(G.R[i], m[i], k);
    w = 1;
    if (u >= 1) {
      H.act = null;
      if (!H.L.length) H.r = null;
    }
  } else if (A) {
    A.t += dt;
    const u = Math.min(1, A.t / A.d),
      S = roomPt(r, A.q.x, A.q.y - 0.02, A.q.z, _rmP),
      k = A.k === 'take' ? (u < 0.45 ? smooth(0, 0.45, u) : 1 - smooth(0.5, 1, u)) : u < 0.6 ? smooth(0, 0.6, u) : 1 - smooth(0.65, 1, u),
      got = A.k === 'take' ? u > 0.45 : u < 0.6;
    for (let i = 0; i < 3; i++) G.R[i] = lerp(G.R[i], S[i], k);
    w = 1;
    if (got) handShow(r, A.q, G, k);
    if (A.k === 'back' && u >= 0.6 && A.q.gone) {
      itemBack(r, A.q);
      H.L.pop();
      const n = H.L[H.L.length - 1];
      if (n) {
        r.slot.b.i.set(n.q.ib, n.q.i0);
        n.q.hid = 0;
        itemSend(r.slot, n.q);
      }
    }
    if (u >= 1) {
      H.act = null;
      if (!H.L.length) H.r = null;
    }
    PL.yaw = dampA(PL.yaw, Math.atan2(S[0] - PL.x, S[2] - PL.z), PL.sp < 0.4 ? 8 : 0, dt);
  } else if (top) {
    w = 1;
    handShow(r, top.q, G, 0);
  }
  G.r = damp(G.r, w, 10, dt);
  G.l = 0;
  P.hand = G.r > 0.02 && !P.weapon && !LIFE.eat ? G : null;
});
/* the thing sits in the palm; held up to the eyes it turns with the mouse */
function handShow(r, q, G, k) {
  const y = q.hang ? -0.02 : Math.min(0.1, q.h * 0.38),
    f = 1 - k,
    s = Math.sin(PL.yaw),
    c = Math.cos(PL.yaw),
    x = 0.045 * f,
    z = 0.05 * f,
    [u, v] = worldToRoom(r, G.R[0] + x * c + z * s, G.R[2] - x * s + z * c);
  q.y0 = 0;
  itemAt(r, q, u, G.R[1] - r.y + y, v, lerp(0, wrapA(PL.yaw - r.yaw + PI) + HANDS.yaw, f), HANDS.tilt * HANDS.look * f, PL.yaw - r.yaw);
}
{
  const ri = readInput;
  readInput = function (dt) {
    ri(dt);
    HANDS.want = !!IN.block;
    if (HANDS.look > 0.3 && WALK.now) {
      HANDS.yaw += (MOUSE.dx || 0) * 0.009 + (PAD.on ? PAD.rx * 3 * dt : 0);
      HANDS.tilt = clamp(HANDS.tilt + (MOUSE.dy || 0) * 0.006 + (PAD.on ? PAD.ry * 2 * dt : 0), -1.2, 1.2);
      MOUSE.dx = MOUSE.dy = 0;
    }
    if (HANDS.L.length && WALK.now) {
      IN.block = false;
      IN.run = false;
    }
  };
  const at = attack;
  attack = function () {
    if (WALK.now && (HANDS.L.length || HANDS.act)) return;
    at();
  };
  /* closer, over the right shoulder, on what he holds */ const uc = updateCamera,
    p = new V3(),
    l = new V3();
  updateCamera = function (dt) {
    uc(dt);
    const k = HANDS.look;
    if (k < 0.01 || !WALK.now || PANEL.on) return;
    const s = Math.sin(PL.yaw),
      c = Math.cos(PL.yaw),
      G = HANDS.hand.R;
    p.set(PL.x - 0.24 * c - 0.04 * s, PL.y + 1.63, PL.z + 0.24 * s - 0.04 * c);
    l.set(G[0], G[1] + 0.06, G[2]);
    const e = smooth(0, 1, k);
    camera.position.lerp(p, e);
    _v1.setFromMatrixColumn(camera.matrixWorld, 2).multiplyScalar(-1.2).add(camera.position);
    _v1.lerp(l, e);
    camera.lookAt(_v1);
    camera.fov = lerp(camera.fov, 40, e);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
}
/* one quiet line under the crosshair: what it is, what it costs, what one thinks of it */
{
  const d = document.createElement('div');
  d.className = 'sh';
  d.style.cssText =
    'left:50%;bottom:17%;transform:translateX(-50%);text-align:center;color:#f6ecd2;font-size:16px;line-height:1.35;opacity:0;transition:opacity .2s;pointer-events:none;max-width:460px';
  d.innerHTML = '<b style="font-size:21px;color:#ffd84a"></b><br><span></span>';
  const hud = document.getElementById('hud');
  if (hud) hud.appendChild(d);
  HANDS.el = d;
  HOOK.draw.push(() => {
    const h = HANDS.L[HANDS.L.length - 1],
      on = GAME.on && h && HANDS.look > 0.5 && !PANEL.on,
      t = on ? h.n + '|₹' + h.p + (PDW[h.q.p] ? '  ·  ' + PDW[h.q.p] : '') : '';
    if (t === HANDS.txt) return;
    HANDS.txt = t;
    d.style.opacity = on ? 1 : 0;
    if (on) {
      const i = t.indexOf('|');
      d.children[0].textContent = t.slice(0, i);
      d.children[2].textContent = t.slice(i + 1);
    }
  });
}
/* ---------- a new morning: shelves full again, and what the shopkeeper found out overnight ---------- */
function shopMorning() {
  SHOPMEM.day++;
  SOLD.clear();
  for (const r of ROOM.L.values())
    if (r.items && r.slot && r.ready)
      for (const q of r.items) if (q.gone && !q.who && !(r.folk || []).some(p => p.buy && p.buy.item === q)) itemBack(r, q);
  for (const id in SHOPMEM.m) {
    const m = SHOPMEM.m[id];
    m.shut = -1;
    if (SHOPMEM.day - m.d > 6 && !BZ.owe[id]) delete SHOPMEM.m[id];
  }
}
{
  const re = roomEnter;
  roomEnter = function (r) {
    const s = roomShop(r),
      m = s && SHOPMEM.m[s.id];
    if (m && m.miss && SHOPMEM.day > m.d && roomKeeper(r)) {
      const n = m.miss;
      m.miss = 0;
      SND.step(0.5);
      SND.doorbell();
      WALK.met.set(r.id, GAME.t);
      UI.say(bzWho(s), 'Yesterday ' + thingsN(n) + ' left my shelf without passing the counter. You did not see anybody, no?', 4.2);
      return;
    }
    re(r);
  };
}
/* what single shops remember goes by the number of the door: when the city has been planned anew since the game was saved, those numbers mean other shops, and the old bills are forgotten */
HOOK.save.rooms = {
  get: () => ({ v: 1, g: PLAN.sig, d: SHOPMEM.day, m: SHOPMEM.m, home: SHOPMEM.home, owe: BZ.owe }),
  set: v => {
    v = v || {};
    handsDrop();
    HANDS.due = null;
    const same = v.g === PLAN.sig;
    SHOPMEM.day = v.d || 0;
    SHOPMEM.m = (same && v.m) || {};
    SHOPMEM.home = v.home || {};
    BZ.owe = (same && v.owe) || {};
  },
};
if (typeof KHATA !== 'undefined')
  KHATA.keep.push({
    get: () => JSON.stringify(SHOPMEM.home),
    set: s => {
      SHOPMEM.home = JSON.parse(s);
    },
  });
