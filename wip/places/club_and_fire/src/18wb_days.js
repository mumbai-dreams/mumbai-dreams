/* ============================================================
   18wb  DAYS IN THE FLAT (18wa): what grows there from one day to the next.
         He cooks with his mother: seven dishes, each one learned with the hands. After the last there is one Sunday with everybody at the table, and somebody sits in the empty chair.
         Over the bed in the main room hang photographs, one of every mission, taken from the game as it was really played. The calendar is crossed off by the day of the story.
   For others: DAYS.memory(id, title) hangs up the picture that is on the screen now; DAYS.has(id); DAYS.known() = how many dishes he can cook; DAYS.sun 2 = the Sunday has been
   ============================================================ */
const DAYS = { c: {}, L: [], sun: 0, day: 0, h: -1, meal: '', tif: -1, run: null, look: '', cal: 0, t: 0, near: 0 };
const dayMeal = () => DAYS.day + (DAY.h < 16 ? 'a' : 'b'),
  dayHome = id => {
    const q = FPEO.find(a => a.id === id);
    return q && q.p && q.now && !q.path && !flIn(q.now.k) ? q.p : null;
  };
DAYS.known = () => DISH.filter(d => DAYS.c[d.k]).length;

/* ---------- what has to be in the bag: three more things for the grocer's shelf ---------- */
WARE.dal = g => {
  /* a cloth bag, rolled open: yellow lentils up to the brim */ g.mat(K.cotton, 0xe6dcc2, 0.95);
  g.lathe(
    0,
    0,
    [
      [0.001, 0],
      [0.062, 0.002],
      [0.074, 0.03],
      [0.076, 0.1],
      [0.07, 0.135],
      [0.078, 0.142],
      [0.076, 0.155],
      [0.064, 0.15],
      [0.062, 0.128],
    ],
    18,
  );
  g.mat(K.plain, 0xe0a52e, 0.6);
  g.disc(0, 0.132, 0, 0.064, 16);
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4,
      r = 0.058 * Math.sqrt((i + 0.5) / 34);
    g.mat(K.plain, i % 3 ? 0xe6b03a : 0xd2921f, 0.55);
    g.ball(Math.sin(a) * r, 0.1335, Math.cos(a) * r, 0.0052, 0.0036, 5, 3);
  }
};
WARE.dabba = g => {
  /* a round steel box, open: rice, vegetables, a folded bhakri, one green chilli */ const P = K.plain;
  g.mat(K.metal, 0xc8ccd0, 0.24, 0.95);
  g.lathe(
    0,
    0,
    [
      [0.001, 0.004],
      [0.074, 0.004],
      [0.08, 0.012],
      [0.08, 0.05],
      [0.083, 0.052],
      [0.083, 0.054],
      [0.077, 0.054],
      [0.076, 0.014],
      [0.001, 0.012],
    ],
    24,
  );
  g.mat(P, 0xf4f0e2, 0.85);
  g.dome(-0.03, 0.014, 0.02, 0.036, 0.03, 14, 4);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      r = 0.026 * Math.sqrt((i + 0.5) / 13);
    g.mat(P, [0xc9862a, 0xb8641e, 0x6a8a34][i % 3], 0.6);
    g.dome(0.036 + Math.sin(a) * r, 0.016 + (i % 4) * 0.003, 0.016 + Math.cos(a) * r, 0.011, 0.01, 6, 2);
  }
  g.mat(P, 0xd8c08a, 0.9);
  g.bx(-0.004, 0.016, -0.044, 0.078, 0.008, 0.036);
  g.bx(-0.002, 0.025, -0.043, 0.074, 0.007, 0.034);
  g.mat(P, 0x3f8a3a, 0.4);
  g.tube(
    [
      [-0.046, 0.044, -0.008],
      [-0.02, 0.05, -0.012],
      [0.006, 0.046, -0.008],
    ],
    0.0035,
    6,
    0.0012,
  );
};
Object.assign(GOODX, {
  dal: ['Tur dal, one kilo', 90, 'dal', bag_('dal'), 'Picked clean by my aunt. She finds stones in everything.'],
  atta: ['Bag of flour', 60, 'atta', bag_('atta'), 'Ground this week. The mill is louder than the temple.'],
  poha: ['Flattened rice', 45, 'poha', bag_('poha'), 'Breakfast for people who are already late.'],
});
Object.assign(BAGIT, {
  dal: { n: 'Tur dal', w: 'dal', home: 1 },
  atta: { n: 'Bag of flour', w: 'atta', home: 1 },
  poha: { n: 'Flattened rice', w: 'poha', home: 1 },
  dabba: { n: 'Tiffin from home', w: 'dabba', eat: [70, 100] },
});
EATS.dabba = { w: 'dish', n: 6, hot: 1, left: 'cup' /* his own box: nothing for the bin, nobody runs after it */ };
for (const i of [2, 18]) if (typeof STOCKX !== 'undefined' && STOCKX[i]) STOCKX[i].splice(2, 0, 'dal', 'atta', 'poha');

/* ---------- the dishes, in the order she teaches them ----------
   k, name, on her card, what it needs, picture, then the work: [where, words of the prompt, how: a number above 0 = hold so many seconds, below 0 = press so often, 0 = press when she says now,
   what is said meanwhile: [who, words, who, words]], and what is said at the end */
const DISH = [
  {
    k: 'dal',
    n: 'Dal, his way',
    dev: 'त्यांच्या आवडीची आमटी',
    need: ['dal'],
    pic: 'thali',
    w: [
      ['sink', 'Wash the lentils', -5, ['Aai', 'Two cups, he used to say. I always put three.']],
      ['cut', 'Crush the garlic', -6, ['Aai', 'Harder. Now it sounds like him.']],
      ['pot', 'Stir, slowly', 3.4, ['Arjun', 'How did you know when it was done?', 'Aai', 'I heard him on the stairs.']],
      ['pot', 'Mustard seeds: press when she says now', 0],
    ],
    end: [['Aai', 'It is enough for five again. My hand does not know three.']],
  },
  {
    k: 'pohe',
    n: 'Kanda pohe',
    dev: 'कांदे पोहे',
    need: ['poha', 'sabzi'],
    pic: 'poha',
    w: [
      ['sink', 'Rinse the pohe', -4, ['Aai', 'Once, twice, out. It is breakfast, not laundry.']],
      ['cut', 'Cut the onions', -7, ['Arjun', 'It is the onion.', 'Aai', 'Of course it is.']],
      ['pot', 'Mustard seeds: press when she says now', 0],
      ['pot', 'Turn it over, gently', 2.6, ['Aai', 'Your sister takes too much lime, and then she says it is too much lime.']],
    ],
    end: [['Kavya', 'Who cut these? A mechanic?']],
  },
  {
    k: 'bhakri',
    n: 'Bhakri',
    dev: 'भाकरी',
    need: ['atta'],
    pic: 'atta',
    w: [
      ['cut', 'Knead the flour', -7, ['Aai', 'Hot water, and no mercy.']],
      ['cut', 'Pat it round', -9, ['Arjun', 'It is not round.', 'Aai', 'It is Goa. People pay to go there. Go on.']],
      ['pot', 'Turn it with your fingers: press when she says now', 0, ['Aai', 'Quick. Fire is nobody’s cousin.']],
      [
        'pot',
        'Hold it over the flame',
        2.4,
        ['Arjun', 'There I bought bread in plastic.', 'Aai', 'I know. I could hear it in your voice.'],
      ],
    ],
    end: [['Aai', 'The burnt one was always his. Eat it while it is hot.']],
  },
  {
    k: 'bhaji',
    n: 'Vegetables in goda masala',
    dev: 'गोडा मसाल्याची भाजी',
    need: ['sabzi', 'goda'],
    pic: 'goda',
    w: [
      ['sink', 'Wash the vegetables', -5, ['Aai', 'Look under the leaves. The city gets in everywhere.']],
      ['cut', 'Cut them small', -8, ['Aai', 'Smaller. Gas costs more than patience.']],
      ['pot', 'Put the masala in', -1, ['Aai', 'My mother told nobody what is in it. Me she told on a bus.']],
      ['pot', 'Stir, do not talk', 3, ['Arjun', 'And what is in it?', 'Aai', 'I will tell you on a bus.']],
    ],
    end: [['Aai', 'That is more than he ever cooked. He could make tea, and he was proud of it.']],
  },
  {
    k: 'bharit',
    n: 'Roasted aubergine',
    dev: 'वांग्याचं भरीत',
    need: ['sabzi', 'mirchi'],
    pic: 'misal',
    w: [
      ['pot', 'Turn it on the flame', 3.4, ['Aai', 'Let it burn. What is inside does not mind.']],
      ['cut', 'Take off the skin', -5, ['Arjun', 'It is hot.', 'Aai', 'You mend engines.']],
      ['cut', 'Mash it', -7, ['Aai', 'That is not the aubergine you are hitting. Good. Harder.']],
      ['pot', 'Mustard seeds: press when she says now', 0],
    ],
    end: [
      ['Arjun', 'And if they close the garage?'],
      ['Aai', 'Then I will still need somebody who cuts onions.'],
    ],
  },
  {
    k: 'kheer',
    n: 'Kheer with saffron',
    dev: 'केशर घातलेली खीर',
    need: ['kesar'],
    pic: 'kesar',
    w: [
      ['pot', 'Stir the milk, do not stop', 4, ['Aai', 'Look away once and it climbs out. Milk is like your sister.']],
      ['cut', 'Rub the saffron', -4, ['Aai', 'Saffron? Did you sell Rani?', 'Arjun', 'No, Aai.']],
      ['pot', 'Stir again', 2.8, ['Aai', 'I made this the day you left. Nobody ate it, that day.']],
    ],
    end: [['Aai', 'Taste. ... No. Do not say anything. I saw it.']],
  },
  {
    k: 'puran',
    n: 'Puran poli',
    dev: 'पुरणपोळी',
    need: ['dal', 'atta'],
    pic: 'dosa',
    w: [
      ['pot', 'Cook the lentils soft', 3, ['Aai', 'This takes the whole morning. Nobody makes it by accident.']],
      ['cut', 'Grind it smooth', -8],
      ['cut', 'Roll it thin', -8, ['Arjun', 'Mine has a hole.', 'Aai', 'His always had one. For the steam, he said.']],
      ['pot', 'Turn it over: press when she says now', 0],
    ],
    end: [
      ['Aai', 'On our wedding day he ate nine, and said he was not hungry.'],
      ['Aai', 'Sunday. Tell Rustom. Tell Imran. Tell Sunanda to bring her own glasses.'],
    ],
  },
];
/* where he stands for it, where she stands meanwhile, and from where one looks on (measures of the flat) */
{
  const R = (x, z, a) => [x + FLT.u, z, a, undefined, 1];
  Object.assign(RSPOT, { cookpot: R(0.62, -6.26, PI), cookcut: R(1.48, -6.28, PI), cooksink: R(2.7, -6.28, PI) });
}
const COOKAT = {
  pot: ['cookpot', 'help', 'stir', [[1.62, 1.58, -5.42], [0.55, 0.98, -6.85], 46]],
  cut: ['cookcut', 'stove', 'stir', [[2.22, 1.5, -5.55], [1.3, 0.92, -6.8], 46]],
  sink: ['cooksink', 'stove', 'stir', [[1.98, 1.52, -5.45], [2.62, 0.94, -6.85], 48]],
};
const COOKLATE = ['Too late. Black. Throw it, again.', 'It is awake now. Too awake. Again.'],
  COOKEARLY = ['Not yet.', 'Wait. It talks first.'];
/* somebody of the family goes to a place on foot when he looks on */
const dayTo = (id, k) => {
  const q = FPEO.find(a => a.id === id);
  if (q) {
    q.off = false;
    q.at = k;
  }
};
const daySay = (w, t, s = 3.4, mood = 'friendly') => {
  UI.say(w, t, s);
  const q = FPEO.find(a => a.n === w);
  if (q && q.p) {
    q.p.tm = s;
    talkFace(q.p, t, s, mood);
  }
};
const daySound = (n, g = 0.3) => {
  if (SND.shot) {
    const p = homePt(HOMEL[0], 0.6, 1, -6.9);
    try {
      SND.shot(n, { x: p[0], y: p[1], z: p[2], ref: 2, max: 20, g });
    } catch (e) {
      void e;
    }
  }
};
const wait_ = s => {
  let t = 0;
  return dt => (t += dt) > (window.TESTING ? 0.1 : s);
};
/* one piece of the work. Who walks away finds the prompt again where he left off */
function* cookStep([at, txt, how, say]) {
  const [spot, her, pose, cam] = COOKAT[at],
    c = q => [q[0] + FLT.u, q[1] + RTH.y1 + 0.012, q[2]],
    o = { spot, txt, pose, cam: [c(cam[0]), c(cam[1]), cam[2]] };
  let ok = 0,
    first = 1,
    q = 0;
  dayTo('savita', her);
  if (how < 0)
    Object.assign(o, {
      taps: -how,
      tap() {
        SND.clank && SND.clank(0.1 + rng() * 0.08);
      },
    });
  else if (how > 0)
    Object.assign(o, {
      secs: how,
      step(k, dt, h) {
        if (h && (q -= dt) < 0) {
          q = 0.18;
          const p = homePt(HOMEL[0], 0.51, 1.12, -6.91);
          burst('steam', p[0], p[1], p[2], 1);
          if (rng() < 0.2) SND.clank && SND.clank(0.05);
        }
      },
    });
  else {
    /* the seeds: nothing, nothing, and then all at once */ let t = 0,
      due = 1.6 + rng() * 1.6,
      now = 0,
      was = 1;
    Object.assign(o, {
      secs: 1e6,
      show: 1,
      step(k, dt, h) {
        const W = RG.work;
        t += dt;
        const press = h && !was;
        was = h;
        if (!now && t > due) {
          now = t;
          daySay('Aai', 'Now.', 1.2);
          daySound('sizzle', 0.4);
          const p = homePt(HOMEL[0], 0.51, 1.14, -6.91);
          burst('steam', p[0], p[1], p[2], 6);
        }
        if (press && now) W.k = 1;
        else if (press) {
          daySay('Aai', pickL(COOKEARLY), 1.4);
          due = t + 1.1 + rng() * 1.3;
        } else if (now && t > now + 1.25) {
          daySay('Aai', pickL(COOKLATE), 2);
          now = 0;
          due = t + 2.2 + rng() * 1.2;
        }
      },
    });
  }
  while (!ok) {
    if (!first) {
      let go = 0;
      const u = (RATHOD.use[spot] = {
          txt,
          fn: () => {
            go = 1;
          },
          own: 1,
        }),
        near = RSPOT[spot][3];
      RSPOT[spot][3] = 0.8;
      yield () => go;
      RSPOT[spot][3] = near;
      if (RATHOD.use[spot] === u) delete RATHOD.use[spot];
    }
    const W = RATHOD.work(
      Object.assign({}, o, {
        done: () => {
          ok = 1;
        },
      }),
    );
    if (!W) return;
    if (first && say) {
      let i = 0,
        t = 0.7;
      const s0 = W.step;
      W.step = (k, dt, h) => {
        if (i < say.length && (t -= dt) < 0) {
          daySay(say[i], say[i + 1], 3);
          i += 2;
          t = 2.5;
        }
        if (s0) s0(k, dt, h);
      };
      W.wait = 0.5;
    }
    first = 0;
    yield () => !RG.work;
  }
}
function* cookRun(D) {
  const h = HOMEL[0],
    new_ = !DAYS.c[D.k];
  HOME.gas = 1;
  for (const s of D.w) {
    yield* cookStep(s);
    yield wait_(0.35);
  }
  /* done: it counts once a meal, whatever one presses */ const m = dayMeal(),
    fresh = DAYS.meal !== m;
  DAYS.meal = m;
  DAYS.c[D.k] = (DAYS.c[D.k] || 0) + 1;
  HOME.ate = HOME.day;
  HOME.gas = 0;
  if (fresh && typeof CANON !== 'undefined') CANON.add('savita', new_ ? 4 : 1, 'cooked together');
  daySound('steel1', 0.35);
  dayTo('savita', 'bed');
  if (dayHome('kavya')) dayTo('kavya', 'eatK');
  yield wait_(0.8);
  HSIT.table(h);
  eatNow('thali');
  feed(100, 100);
  LIFE.food = 100;
  if (typeof addMod === 'function') addMod('st', 1, 300, 'Home cooking');
  yield wait_(1.4);
  for (const [w, t] of D.end) {
    const who = w === 'Kavya' && !FPEO[1].p ? 'Aai' : w;
    daySay(who, who === w ? t : 'Cover it. She will eat it cold and say it is hot.', 3.8);
    yield wait_(3.9);
  }
  if (new_) {
    UI.toast(tr('Learned by hand') + ': ' + tr(D.n) + '  ·  ' + DAYS.known() + ' / ' + DISH.length);
    dayTable();
    if (DAYS.known() === DISH.length && !DAYS.sun) DAYS.sun = 1;
  }
  DAYS.wait = DAYS.day;
  saveSoon();
}
/* a dish she has shown him he can cook alone: it joins the list at the stove (18t) */
function dayTable() {
  for (let i = HCOOK.length - 1; i >= 0; i--) if (HCOOK[i].dish) HCOOK.splice(i, 1);
  for (const d of DISH)
    if (DAYS.c[d.k])
      HCOOK.push({
        k: d.k === 'puran' || d.k === 'bhakri' ? 'dosa' : d.k === 'pohe' || d.k === 'bharit' ? 'misal' : 'thali',
        dish: d.k,
        n: d.n,
        p: 22,
        s: 'As she showed him',
        t: 8,
        hp: 70,
        st: 100,
        f: 90,
      });
}
function cookWith(D) {
  closePanel();
  for (const k of D.need) if (!bagTake(k)) return;
  DAYS.run = { g: cookRun(D), w: null, D };
}
/* stops for good when he goes out, falls or a mission wants him. What was in the pot is not lost: she finishes it herself */
function cookEnd() {
  const R = DAYS.run;
  DAYS.run = null;
  if (R && R.sun) {
    GAME.lock = 0;
    HOME.view = null;
    LIFE.pose = null;
  }
  for (const k of ['cookpot', 'cookcut', 'cooksink']) {
    delete RATHOD.use[k];
    RSPOT[k][3] = undefined;
  }
  if (RG.work) workEnd(false);
  HOME.gas = 0;
  for (const q of FPEO) q.at = undefined;
  return R;
}
function cookPanel() {
  const n = DAYS.known();
  homePanel({
    title: 'What are we cooking?',
    dev: 'आज काय करायचं?',
    verb: 'Cook',
    cam: () => ({ p: homePt(HOMEL[0], 2.0, 1.6, -5.2), l: homePt(HOMEL[0], 0.75, 1.0, -6.8), f: 48 }),
    foot: 'Any grocer has lentils, flour and pohe. The vegetables sit on the pavement.',
    rows: () =>
      DISH.map((D, i) => {
        if (i > n) return null;
        const no = () => {
          const L = D.need.filter(k => !(LIFE.bag[k] > 0));
          return L.length ? tr('Still to buy') + ': ' + L.map(k => tr(BAGIT[k].n)).join(', ') : '';
        };
        return homeRow(D.n, no() || (DAYS.c[D.k] ? 'He knows this one' : 'She shows him how'), D.pic, () => {
          const q = no();
          if (q) return q;
          cookWith(D);
        });
      }).filter(Boolean),
  });
}
const cookOk = () =>
  !DAYS.run &&
  DAYS.meal !== dayMeal() &&
  FPEO[0].now &&
  FPEO[0].now.k === 'stove' &&
  !FPEO[0].path &&
  !FPEO[0].at &&
  !(GAME.active && GAME.active.run) &&
  !SIDE.on;

/* ---------- one Sunday ---------- */
const SUNGUEST = [
  ['rustom', 'Rustom', [3.18, -2.62, -PI / 2, 'sit', 0.47, 'b']],
  ['tai', 'Sunanda Tai', [1.52, -1.02, 2.57, 'sit', 0.62, 'mid']],
  ['imran', 'Imran', [1.5, -3.62, 0.5, 'idle', 0, 'k1']],
];
function sunGuests() {
  for (const [id, n, S] of SUNGUEST) {
    const k = 'sun_' + id;
    FAMSPOT[k] = S;
    if (!FPEO.some(q => q.id === id))
      FPEO.push({ id, n, sd: 300 + id.length, day: [[0, null]], guest: 1, o: () => outfit(RNG(300 + id.length), 0) });
    RATHOD.family(id, k);
  }
}
const daySeat = v => homeSit(HOMEL[0], 2.42, -0.92, PI - 0.42, 0.4, v, [2.05, -1.72, 1.4, -2.6]);
FAMSPOT.sun_savita = [2.3, -3.62, 0.04, 'idle', 0, 'k1'];
function* sunRun() {
  const h = HOMEL[0];
  let ok = 0;
  GAME.lock = 1;
  mirFade(() => {
    if (DAY.h < 12.6 || DAY.h > 14.5) setHour(13);
    RATHOD.family('savita', 'sun_savita');
    RATHOD.family('kavya', 'eatK');
    sunGuests();
    homePlace(h, 1.95, -1.75, 2.4, -0.9);
    LIFE.pose = { st: 'idle', p: [PL.x, PL.y, PL.z, PL.yaw] };
    HOME.view = { p: homePt(h, -0.62, 1.62, -3.3), l: homePt(h, 2.35, 0.92, -1.75), f: 62, free: 1 };
    ok = 1;
  });
  yield () => ok;
  yield wait_(1.2);
  for (const [w, t, z] of [
    ['Rustom', 'Who made the bhakri?', 2.4],
    ['Aai', 'He did.', 1.8],
    ['Rustom', 'Then I will eat it out of respect. And the second one out of fear.', 4.2],
    ['Sunanda Tai', 'Twenty years I give this lane its tea. Today somebody gives me a plate.', 4.4],
    ['Kavya', 'We are one chair short.', 2.6],
    ['Aai', 'We are not. ... Arjun. It is a chair. Sit.', 4.2],
  ]) {
    daySay(w, t, z);
    yield wait_(z + 0.3);
  }
  /* he sits down in it */ LIFE.pose = null;
  daySeat(null);
  HOME.view = { p: homePt(h, 0.1, 1.5, -3.05), l: homePt(h, 2.42, 0.92, -0.98), f: 46, free: 1 };
  SND.step(0.4);
  yield wait_(2.2);
  daySay('Arjun', 'It still creaks.', 2.4);
  yield wait_(2.8);
  daySay('Aai', 'Let it. ... Who wants the burnt one?', 3.6);
  DAYS.sun = 2;
  yield wait_(1.4);
  DAYS.memory('sunday', 'Sunday');
  feed(100, 100);
  LIFE.food = 100;
  HOME.ate = HOME.day;
  DAYS.meal = dayMeal();
  if (typeof CANON !== 'undefined' && CANON.once('quiet kitchen'))
    for (const [k, n] of [
      ['savita', 10],
      ['kavya', 6],
    ])
      CANON.add(k, n, 'the Sunday table');
  yield wait_(3.4);
  GAME.lock = 0;
  HOME.view = null;
  CAM.snap = true;
  for (const q of FPEO) q.at = undefined;
  UI.banner('रविवार', 'The Quiet Kitchen: told to the end');
  saveSoon();
}
{
  const f = RACT.baba;
  RACT.baba = () =>
    DAYS.sun < 2
      ? f()
      : flFree()
        ? {
            txt: 'Sit in his chair',
            fn: () => {
              daySeat([[0.55, 1.45, -2.95], [2.42, 0.92, -0.95], 48]);
              if (DAYS.sat !== DAYS.day) {
                DAYS.sat = DAYS.day;
                rOnce(
                  'sat' + (DAYS.day % 3),
                  [
                    'From here one sees the door. Of course.',
                    'He could hear the workshop from here. So can I.',
                    'It is only a chair. It is not only a chair.',
                  ][DAYS.day % 3],
                );
              }
            },
          }
        : null;
}
/* somebody sits there: the newspaper of that day lies on the bed from now on */
function dayPaper(h) {
  const r = h.rm,
    on = DAYS.sun > 1 || !!(DAYS.run && DAYS.run.sun);
  if (!r.rg || !r.rg.news || (DAYS.rg === r.rg && DAYS.nw === on)) return;
  DAYS.rg = r.rg;
  DAYS.nw = on;
  homeMove(r, 'news', on ? (x, y, z) => [x + 0.9, y + 0.096, z - 2.1] : (x, y, z) => [x, y, z]);
}
/* and she packs him a box in the morning */
{
  const f = RACT.table;
  RACT.table = () =>
    DAYS.sun > 1 && DAYS.tif !== DAYS.day && DAY.h > 6 && DAY.h < 11.5 && FPEO[0].p && flFree()
      ? {
          txt: 'Take the tiffin',
          fn: () => {
            if (!bagAdd('dabba')) {
              UI.toast('Bag full. Nine of a kind, thirty things in all');
              return;
            }
            DAYS.tif = DAYS.day;
            SND.clank && SND.clank(0.1);
            daySay(
              'Aai',
              pickL([
                'Bring the box back. Not like last time.',
                'The lower one leaks. Hold it straight.',
                'Eat before four. After four it is dinner.',
              ]),
              3,
            );
            saveSoon();
          },
        }
      : f();
}
{
  const f = famAct,
    g = () => {
      if (DAYS.run) return null;
      const a = f();
      if (!a) return null;
      const s = FPEO[0],
        p = s.p,
        near = p && hyp(p.x - PL.x, p.z - PL.z) < 1.75;
      /* who has just been spoken to leaves the key to what he stands before */ if (GAME.t - DAYS.near < 7) {
        const b = rathodSpot();
        if (b) return b;
      }
      if (near && a.txt === 'Talk to Aai' && !RATHOD.use.savita) {
        if (cookOk()) return { txt: 'Cook with Aai', fn: cookPanel };
        if (DAYS.sun === 1 && DAYS.day > (DAYS.wait ?? -1) && DAY.h > 10.5 && DAY.h < 15 && !DAYS.run && !(GAME.active && GAME.active.run))
          return {
            txt: 'Everybody is coming: sit down with them',
            fn: () => {
              DAYS.run = { g: sunRun(), w: null, sun: 1 };
            },
          };
      }
      return {
        txt: a.txt,
        fn: () => {
          DAYS.near = GAME.t;
          a.fn();
        },
      };
    };
  g.first = true;
  const i = HOOK.act.indexOf(famAct);
  if (i >= 0) HOOK.act[i] = g;
}

/* ---------- photographs. Each is a small picture of this very game: the last good moment of a mission's last scene, or, if it had none, Arjun as a passer-by would have taken him ---------- */
const MEMO = { W: 240, H: 180, img: new Map(), cand: null, last: null, due: null, key: 'photo.', l: 5, cols: 8, cw: 200, ch: 188 };
DAYS.has = id => DAYS.L.some(q => q.id === id);
const memBox = () => (typeof BOX !== 'undefined' ? BOX : null),
  memKey = h => (memBox() ? BOX.base : 'mumbai-dreams.') + MEMO.key + h;
/* cut 4 to 3 out of what is on the screen, round (cx 0..1); the black bars of a film stay out of it */
function memCut(c, cx = 0.5, film) {
  const o = cv(MEMO.W * 2, MEMO.H * 2),
    g = o.getContext('2d'),
    H = film ? Math.min(c.height, c.width / 2.42) : c.height,
    h = H * (film ? 0.97 : 0.86),
    w = Math.min(c.width, (h * MEMO.W) / MEMO.H),
    x = clamp(cx * c.width - w / 2, 0, c.width - w),
    y = (c.height - h) / 2;
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, x, y, w, h, 0, 0, o.width, o.height);
  return o;
}
const memOnce = id => {
  const T = 'abcdefghijkmnpqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 9; i++) s += T[Math.floor(Math.random() * T.length)];
  return id.toLowerCase().replace(/[^a-z0-9]/g, '') + s;
};
function memKeep(id, o, title) {
  if (DAYS.has(id) || DAYS.L.length >= 48) return false;
  const h = memOnce(id),
    s = cv(MEMO.W, MEMO.H),
    g = s.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(o, 0, 0, MEMO.W, MEMO.H);
  let u = '';
  try {
    u = s.toDataURL('image/jpeg', 0.82);
  } catch (e) {
    return false;
  }
  DAYS.L.push({ id, h, d: typeof CANON !== 'undefined' ? CANON.day() : 1, n: title || undefined });
  MEMO.img.set(h, s);
  const B = memBox();
  if (B && typeof u === 'string' && u.length > 800) B.put(memKey(h), u);
  MEMO.fresh = MEMO.tell = 1;
  saveSoon();
  return true;
}
DAYS.memory = (id, title) => {
  MEMO.due = { id, title, now: 1 };
};
/* where a passer-by would stand: in front of him, a little to the side, nothing between them */
function memEye() {
  const v = PL.on,
    x = v ? v.x : PL.x,
    z = v ? v.z : PL.z,
    y = PL.y,
    a0 = v ? v.yaw : (PL.person.yaw ?? PL.yaw),
    D = v ? 6.2 : 3.1;
  for (const a of [0.55, -0.55, 0.95, -0.95, 0.15, 1.5, -1.5, 2.3, -2.3]) {
    const s = Math.sin(a0 + a),
      c = Math.cos(a0 + a);
    let ok = true;
    for (let d = 0.5; d <= D + 0.3 && ok; d += 0.35) if (distSolid(x + s * d, z + c * d, 0.16)) ok = false;
    if (ok) return { p: [x + s * D, y + (v ? 1.5 : 1.52), z + c * D], l: [x, y + (v ? 0.85 : 1.22), z], f: v ? 38 : 34 };
  }
  return null;
}
/* called after each picture the game has drawn. again(): the same picture once more */
function memLook(again) {
  const c = renderer.domElement;
  if (!c || !c.width) return;
  const s = CINE.shot,
    m = GAME.active;
  if (MEMO.want) {
    MEMO.want = 0;
    MEMO.last = s;
    let x = 0.5;
    if (s && s.a && s.a.p) {
      _v1.set(s.a.p.x, (s.a.p.y || 0) + 1.5, s.a.p.z).project(camera);
      if (_v1.z < 1) x = clamp(_v1.x * 0.5 + 0.5, 0.2, 0.8);
    }
    MEMO.cand = { id: m && m.id, o: memCut(c, x, true) };
  }
  const D = MEMO.due;
  if (!D) return;
  MEMO.due = null;
  if (D.now) {
    memKeep(D.id, memCut(c, 0.5, CINE.on), D.title);
    return;
  }
  /* the camera walks round him for one picture nobody sees, and stands where it stood before the screen is shown */ const E = memEye(),
    P = camera.position.clone(),
    Q = camera.quaternion.clone(),
    f = camera.fov,
    put = () => {
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      again();
    };
  let o = null;
  try {
    if (E) {
      camera.position.set(...E.p);
      camera.lookAt(...E.l);
      camera.fov = E.f;
      put();
    }
    o = memCut(c, 0.5, false);
  } finally {
    if (E) {
      camera.position.copy(P);
      camera.quaternion.copy(Q);
      camera.fov = f;
      put();
    }
  }
  if (o) memKeep(D.id, o, D.title);
}
{
  const rf = renderFrame;
  renderFrame = function (a, b) {
    rf(a, b);
    if (MEMO.want || MEMO.due)
      try {
        memLook(() => rf(a, b));
      } catch (e) {
        MEMO.want = 0;
        MEMO.due = null;
        console.warn('photograph', e.message);
      }
  };
}
/* which moment: in a scene of the mission somebody has been in focus for a second and a half. When the mission is won, the last of these moments stays */
function memTick() {
  const m = GAME.active,
    s = CINE.solo && !CINE.reel ? CINE.shot : null;
  if (m && m.id && s && s !== MEMO.last && s.a && (s.t || 0) > 1.5 && !(CINE.fade > 0.02)) MEMO.want = 1;
  if (typeof CAMP === 'undefined' || CINE.on || GAME.fade) return;
  for (const q of CAMP.L)
    if (CANON.did(q.id) > 0 && !DAYS.has(q.id)) {
      if (m && m.id === q.id) return;
      if (MEMO.cand && MEMO.cand.id === q.id) {
        memKeep(q.id, MEMO.cand.o);
        MEMO.cand = null;
      } else if (MEMO.won === q.id && !MEMO.due) {
        MEMO.due = { id: q.id };
        MEMO.won = null;
      }
    }
}
HOOK.load.push(() => {
  const f = UI.banner;
  UI.banner = function (a, b) {
    const m = GAME.active;
    if (a === 'Mission passed' && m && m.id) MEMO.won = m.id;
    f.call(this, a, b);
  };
});
/* the prints on the sheet of papers (18w): white border, his mother's handwriting below */
RPT.N = 6;
const memTitle = q => {
  const m = typeof CAMP !== 'undefined' && CAMP.L.find(a => a.id === q.id),
    t = m ? m.title : q.n || q.id,
    l = uiLang(),
    a = tr(t);
  return l !== 'en' && a === t && m && m.dev ? m.dev : a;
};
function memPaint(g) {
  DAYS.L.forEach((q, i) => {
    const x = (i % MEMO.cols) * MEMO.cw,
      y = Math.floor(i / MEMO.cols) * MEMO.ch,
      R = RNG(i * 71 + 5),
      w = MEMO.cw,
      h = MEMO.ch,
      im = MEMO.img.get(q.h);
    g.fillStyle = ['#f3eddd', '#efe7d4', '#f5f1e4'][i % 3];
    g.fillRect(x + 1, y + 1, w - 2, h - 2);
    if (im) {
      g.imageSmoothingQuality = 'high';
      g.drawImage(im, x + 9, y + 9, w - 18, (w - 18) * 0.75);
      g.fillStyle = 'rgba(196,150,86,.10)';
    } else g.fillStyle = '#8a8272';
    g.fillRect(x + 9, y + 9, w - 18, (w - 18) * 0.75);
    const t = memTitle(q);
    if (/[\u0900-\u097f]/.test(t)) {
      const F = k => (HANDLETTERS.ok ? `400 ${k}px "Kalam","Baloo 2"` : `500 ${k}px "Baloo 2"`);
      let k = 21;
      g.save();
      g.fillStyle = '#26345c';
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.font = F(k);
      while (g.measureText(t).width > w - 22 && k > 11) g.font = F(--k);
      g.fillText(t, x + w / 2, y + h - 13);
      g.restore();
    } else {
      const k = Math.min(17, (17 * (w - 26)) / Math.max(1, handW(t, 17)));
      handLine(g, t, x + (w - handW(t, k)) / 2, y + h - 12, k, '#26345c', R);
    }
  });
}
/* where the i-th one hangs: the first ones over the pale square where a picture hung for thirty years, the others round them. [z along the east wall, height, tilt] */
const MEMAT = (() => {
  const L = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) L.push([-1.83 + (c - 4.5) * 0.15 + (r & 1 ? 0.02 : -0.02), 1.36 + r * 0.142]);
  const R = RNG(46);
  return L.map(q => [q, hyp((q[0] + 2.14) * 0.8, q[1] - 1.76) + R() * 0.02])
    .sort((a, b) => a[1] - b[1])
    .map(([q]) => [q[0] + R.r(-0.008, 0.008), q[1] + R.r(-0.007, 0.007), R.r(-0.045, 0.045)]);
})();
{
  const f = flatPapers;
  flatPapers = function (F, r) {
    f(F, r);
    const g = F.g,
      W = FLT.w / 2;
    F.fr(W, 0, -FLT.d / 2, -PI / 2);
    DAYS.L.forEach((q, i) => {
      if (!MEMAT[i]) return;
      const [z, y, a] = MEMAT[i],
        X = z + FLT.d / 2,
        C = Math.cos(a),
        S = Math.sin(a),
        w = 0.0665,
        h = 0.0625,
        c = rpCell(MEMO.l, (i % MEMO.cols) * MEMO.cw, Math.floor(i / MEMO.cols) * MEMO.ch, MEMO.cw, MEMO.ch),
        p = (u, v, o) => [X + u * C - v * S, y + u * S + v * C, 0.004 + (i % 3) * 0.0004 + o];
      g.lay = 64 + c.l;
      g.col = [0, 0, 0];
      g.ro = 0.34;
      g.me = g.em = 0;
      g.us = 1;
      g.fl = 0;
      g.cl = c;
      g.face(p(-w, -h, 0.006), p(w, -h, 0.004), p(w, h, 0), p(-w, h, 0));
      g.mat(K.plastic, [0xc23a2a, 0x2f6aa8, 0xe0b23a, 0x3f8a4a][i % 4], 0.35);
      const q0 = p(0, h - 0.006, 0.005);
      g.ball(q0[0], q0[1], q0[2], 0.0042, 0.0036, 6, 4);
    });
    F.done();
  };
}
{
  const f = flMore;
  flMore = function* (h) {
    MEMO.fresh = 0;
    yield* f(h);
    if (RPT.tex && h.rm.mk && (MEMO.tex !== RPT.tex || MEMO.sig !== memSig())) {
      MEMO.tex = RPT.tex;
      MEMO.sig = memSig();
      rpSend(MEMO.l, memPaint);
    }
  };
}
const memSig = () => DAYS.L.map(q => q.h + (MEMO.img.has(q.h) ? 1 : 0)).join() + uiLang() + HANDLETTERS.ok;
/* hang the new ones up: nobody at home, or he looks at them from the panel */
function* memAgain() {
  const h = HOMEL[0],
    r = h.rm;
  if (!h.open || !r.mk || !RPT.tex) return;
  FLG.p = yield* paperMesh(FLG.p, r, 5200, 'family papers', f => flatPapers(f, r));
  MEMO.sig = memSig();
  rpSend(MEMO.l, memPaint);
}
/* one looks at them one by one */
RSPOT.memo = [2.46 + FLT.u, -1.72, PI / 2, 0.5, 1];
RACT.memo = () => (DAYS.L.length && flFree() ? { txt: 'Look at the photographs', fn: memPanel } : null);
const memDate = d => (d > 20 ? d - 20 + ' ' + tr('July') : 10 + d + ' ' + tr('June'));
function memPanel() {
  const h = HOMEL[0];
  if (MEMO.fresh) {
    MEMO.fresh = 0;
    for (const _ of memAgain());
  }
  let at = DAYS.L.length - 1;
  const cam = () => {
    const q = MEMAT[at] || MEMAT[0],
      z = clamp(PANEL.zoom || 1, 0.7, 2.4);
    /* the list stands on the right: the print keeps to the left of it */ return {
      p: homePt(h, FLT.w / 2 - 0.56 * z, q[1] + 0.02, q[0] + 0.07),
      l: homePt(h, FLT.w / 2, q[1], q[0] + 0.105),
      f: 34,
    };
  };
  homePanel({
    title: 'Photographs',
    dev: 'फोटो',
    verb: 'Look',
    cam,
    light: 0.15,
    foot: 'Aai hangs them. That wall was hungry, she says.',
    look: r => {
      if (r && r.i !== undefined) at = r.i;
    },
    rows: () => DAYS.L.map((q, i) => homeRow(memTitle(q), memDate(q.d || 1), 'frame', () => false, { i })).reverse(),
  });
}

/* ---------- the calendar: a cross for every day that is over ---------- */
{
  const f = fpPaint;
  fpPaint = function (g) {
    f(g);
    const [x0, y0, w, h] = FPC.cal,
      D = 10 + (typeof CANON !== 'undefined' ? CANON.day() : 1),
      k = w / 300;
    g.save();
    g.strokeStyle = 'rgba(58,66,120,.72)';
    g.lineWidth = 2.6 * k;
    g.lineCap = 'round';
    for (let d = 11; d < D && d < 30; d++) {
      const R = RNG(d * 13),
        x = x0 + (28 + ((d - 1) % 7) * 41) * k,
        y = y0 + (154 + Math.floor((d - 1) / 7) * 52) * k,
        r = 13 * k;
      g.beginPath();
      g.moveTo(x - r + R.r(-2, 2), y - r + R.r(-2, 2));
      g.lineTo(x + r + R.r(-2, 2), y + r + R.r(-2, 2));
      g.moveTo(x + r + R.r(-2, 2), y - r + R.r(-2, 2));
      g.lineTo(x - r + R.r(-2, 2), y + r + R.r(-2, 2));
      g.stroke();
    }
    g.restore();
    void h;
  };
}

/* ---------- they notice what he wears ---------- */
const DAYLOOK = {
  kavya: [
    'That shirt enters the room before you do.',
    'Who dressed you? Did they apologise?',
    'Better. Now stand like somebody who paid for it.',
  ],
  savita: [
    'Button it. This is a house, not a film poster.',
    'Your father had one like that. He wore it until it gave up.',
    'Now you look like somebody who telephones his mother.',
  ],
};
const lookNow = () => {
  const o = LIFE.look || {};
  return [o.top, o.shirt, o.pant, o.beard, o.hair, o.head].map(q => JSON.stringify(q)).join();
};
function dayWear() {
  const s = lookNow();
  if (DAYS.look === s) return;
  const was = DAYS.look;
  DAYS.look = s;
  if (!was || PANEL.on || UI.talking) {
    if (was) DAYS.look = was;
    return;
  }
  let b = null,
    bd = 6;
  for (const id of ['kavya', 'savita']) {
    const p = dayHome(id);
    if (!p) continue;
    const d = hyp(p.x - PL.x, p.z - PL.z);
    if (d < bd) {
      bd = d;
      b = id;
    }
  }
  if (!b) return;
  const L = DAYLOOK[b],
    i = (DAYS.lk = ((DAYS.lk ?? -1) + 1) % L.length);
  daySay(b === 'savita' ? 'Aai' : 'Kavya', L[i], 3.6);
}

/* ---------- once a step ---------- */
HOOK.sim.push(dt => {
  /* a day is over when the clock goes past midnight, awake or asleep */ if (GAME.on) {
    if (DAYS.h >= 0 && DAY.h < DAYS.h - 0.6 && DAYS.h > 16 && DAY.h < 12) DAYS.day++;
    DAYS.h = DAY.h;
  }
  const R = DAYS.run;
  if (R) {
    const away_ = PL.dead || (!R.sun && HOME.at === null) || (GAME.active && GAME.active.run) || PL.person.st === 'down';
    R.out = away_ ? (R.out || 0) + dt : 0;
    if (R.out > 6 || PL.dead) {
      cookEnd();
      GAME.lock = 0;
    } else if (!R.w || R.w(dt)) {
      const n = R.g.next();
      if (n.done) {
        DAYS.run = null;
        for (const q of FPEO) q.at = undefined;
      } else R.w = n.value;
    }
  }
  if ((DAYS.t -= dt) > 0) return;
  DAYS.t = 0.25;
  memTick();
  const h = HOMEL[0];
  if (HOME.at === 'room' && HOME.near === h) {
    dayWear();
    if (MEMO.tell && !UI.talking && !PANEL.on && !DAYS.run) {
      MEMO.tell = 0;
      UI.toast('Aai has hung up a new photograph');
    }
  } else DAYS.look = lookNow();
  if (h.open) dayPaper(h);
  const c = typeof CANON !== 'undefined' ? CANON.day() : 1;
  if (c !== DAYS.cal) {
    DAYS.cal = c;
    FLG.tex = null;
    if (RPT.tex && h.open) {
      rpSend(FPL, fpPaint);
      FLG.tex = RPT.tex;
    }
  }
  if (h.open && MEMO.sig !== undefined && MEMO.sig !== memSig()) MEMO.fresh = 1;
  if (MEMO.fresh && h.open && HOME.at !== 'room' && !h.job && !PANEL.on) {
    MEMO.fresh = 0;
    for (const _ of memAgain());
  }
});
/* ---------- kept in the save: what he can cook, the Sunday, which photographs. The pictures themselves lie beside the saves ---------- */
HOOK.save.days = {
  get: () => ({ c: DAYS.c, L: DAYS.L, sun: DAYS.sun, day: DAYS.day, meal: DAYS.meal, tif: DAYS.tif, wait: DAYS.wait }),
  set: s => {
    const o = s && typeof s === 'object' ? s : {};
    if (DAYS.run) cookEnd();
    DAYS.c = {};
    for (const d of DISH) if (o.c && o.c[d.k] > 0) DAYS.c[d.k] = Math.floor(o.c[d.k]);
    DAYS.L = Array.isArray(o.L) ? o.L.filter(q => q && typeof q.id === 'string' && typeof q.h === 'string').slice(0, 48) : [];
    DAYS.sun = clamp(Math.floor(o.sun) || 0, 0, 2);
    DAYS.day = Math.floor(o.day) || 0;
    DAYS.meal = o.meal || '';
    DAYS.tif = o.tif ?? -1;
    DAYS.wait = o.wait ?? -1;
    DAYS.h = -1;
    DAYS.look = '';
    dayTable();
    MEMO.cand = MEMO.due = MEMO.won = null;
    MEMO.fresh = 1;
    for (const q of DAYS.L)
      if (!MEMO.img.has(q.h)) {
        const B = memBox(),
          u = B && B.get(memKey(q.h));
        if (!u) continue;
        const im = new Image();
        im.onload = () => {
          MEMO.img.set(q.h, im);
          MEMO.fresh = 1;
        };
        im.src = u;
      }
  },
};
if (HOOK.reset) HOOK.reset.push(() => HOOK.save.days.set(null));
/* photographs that belong to no save any more are thrown away, once, when the game starts */
HOOK.load.push(() => {
  const B = memBox();
  if (!B) return;
  try {
    const pre = BOX.base + MEMO.key,
      K_ = [],
      T = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(pre)) K_.push(k);
      else if (k.startsWith(BOX.base) && !/\.p[a-z]$/.test(k)) T.push(k);
    }
    if (!K_.length) return;
    const S = T.map(k => localStorage.getItem(k) || '');
    for (const k of K_) {
      const h = k.slice(pre.length);
      if (!S.some(s => s.includes(h))) B.del(k);
    }
  } catch (e) {
    void e;
  }
});
HOOK.load.push(() => {
  if (typeof WORDS_ !== 'undefined')
    for (const l of DAYWORDS.split('\n')) {
      const [a, h, m] = l.split('|');
      if (h && m && !WORDS_[a]) WORDS_[a] = [h, m];
    }
});
/* in the phone and in the journal: what she teaches next, or that everybody is coming */
HOOK.load.push(() => {
  if (typeof JOBX !== 'undefined')
    JOBX.push(() => {
      const h = HOMEL[0],
        n = DAYS.known();
      if (DAYS.sun > 1 || DAYS.run || !h.door || !flOpen() || (typeof CANON !== 'undefined' && !(CANON.did('M01') > 0))) return null;
      return {
        t: 'The Quiet Kitchen',
        s: DAYS.sun ? tr('Everybody is coming to the table, towards noon') : tr(DISH[n].n) + '  ·  ' + n + ' / ' + DISH.length,
        ic: 'msg',
        go: () => {
          UI.setRoute({ x: h.door[0], z: h.door[1] });
          phoneOff();
        },
      };
    });
  if (typeof STATX !== 'undefined') STATX.push(() => (DAYS.known() ? ['Dishes learned', DAYS.known() + ' of ' + DISH.length] : null));
});
/* one line each: English|Hindi|Marathi */
const DAYWORDS = `Dal, his way|दाल, उनके तरीक़े की|त्यांच्या आवडीची आमटी
Kanda pohe|कांदा पोहा|कांदे पोहे
Bhakri|भाकरी|भाकरी
Vegetables in goda masala|गोडा मसाले की सब्ज़ी|गोडा मसाल्याची भाजी
Roasted aubergine|बैंगन का भरता|वांग्याचं भरीत
Kheer with saffron|केसर वाली खीर|केशर घातलेली खीर
Puran poli|पूरन पोली|पुरणपोळी
Tur dal, one kilo|तूर दाल, एक किलो|तूरडाळ, एक किलो
Tur dal|तूर दाल|तूरडाळ
Bag of flour|आटे की थैली|पिठाची पिशवी
Flattened rice|पोहा|पोहे
Tiffin from home|घर का टिफ़िन|घरचा डबा
Picked clean by my aunt. She finds stones in everything.|मेरी मौसी ने बीनकर साफ़ की है। वो हर चीज़ में कंकड़ ढूँढ लेती हैं।|माझ्या मावशीनं निवडलीये. ती सगळ्यात खडे शोधते.
Ground this week. The mill is louder than the temple.|इसी हफ़्ते पिसा है। चक्की मंदिर से भी ज़्यादा शोर करती है।|याच आठवड्यात दळलंय. गिरणी देवळापेक्षा जास्त आवाज करते.
Breakfast for people who are already late.|उन लोगों का नाश्ता, जिन्हें पहले से देर हो रही है।|आधीच उशीर झालेल्यांचा नाश्ता.
Cook with Aai|आई के साथ पकाओ|आईसोबत स्वयंपाक कर
What are we cooking?|क्या बनाएँ?|काय करायचं?
Any grocer has lentils, flour and pohe. The vegetables sit on the pavement.|दाल, आटा और पोहा किसी भी किराना दुकान में मिलेगा। सब्ज़ी फ़ुटपाथ पर बैठती है।|डाळ, पीठ आणि पोहे कुठल्याही किराणा दुकानात मिळतात. भाजी फुटपाथवर बसते.
Still to buy|अभी ख़रीदना है|अजून आणायचं आहे
He knows this one|यह उसे आती है|ही त्याला येते
She shows him how|वो सिखाएँगी|ती शिकवेल
As she showed him|जैसे उन्होंने सिखाया|तिनं दाखवलं तसं
Learned by hand|हाथ से सीखा|हातानं शिकला
Wash the lentils|दाल धोओ|डाळ धू
Crush the garlic|लहसुन कूटो|लसूण ठेच
Stir, slowly|चलाते रहो, धीरे-धीरे|हळूहळू ढवळ
Mustard seeds: press when she says now|राई: जब वो “अब” कहें, तब दबाओ|मोहरी: ती “आता” म्हणेल तेव्हा दाब
Rinse the pohe|पोहा धोओ|पोहे धू
Cut the onions|प्याज़ काटो|कांदा चिर
Turn it over, gently|हल्के हाथ से पलटो|हलक्या हातानं परत
Knead the flour|आटा गूँधो|पीठ मळ
Pat it round|थपथपाकर गोल करो|थापून गोल कर
Turn it with your fingers: press when she says now|उँगलियों से पलटो: जब वो “अब” कहें, तब दबाओ|बोटांनी उलट: ती “आता” म्हणेल तेव्हा दाब
Hold it over the flame|आँच पर सेंको|आचेवर भाज
Wash the vegetables|सब्ज़ी धोओ|भाजी धू
Cut them small|बारीक काटो|बारीक चिर
Put the masala in|मसाला डालो|मसाला घाल
Stir, do not talk|चलाओ, बोलो मत|ढवळ, बोलू नकोस
Turn it on the flame|आँच पर घुमाओ|आचेवर फिरव
Take off the skin|छिलका उतारो|साल काढ
Mash it|मसलो|कुस्कर
Stir the milk, do not stop|दूध चलाओ, रुको मत|दूध ढवळ, थांबू नकोस
Rub the saffron|केसर घिसो|केशर खल
Stir again|फिर से चलाओ|परत ढवळ
Cook the lentils soft|दाल गलाओ|डाळ शिजव
Grind it smooth|बारीक पीसो|बारीक वाट
Roll it thin|पतला बेलो|पातळ लाट
Turn it over: press when she says now|पलटो: जब वो “अब” कहें, तब दबाओ|उलट: ती “आता” म्हणेल तेव्हा दाब
Not yet.|अभी नहीं।|अजून नाही.
Wait. It talks first.|रुक। पहले वो बोलेगी।|थांब. आधी ती बोलते.
Now.|अब।|आता.
Too late. Black. Throw it, again.|देर हो गई। काला हो गया। फेंक, फिर से।|उशीर झाला. काळं झालं. टाक, परत.
It is awake now. Too awake. Again.|अब जाग गई। कुछ ज़्यादा ही। फिर से।|आता जागी झाली. जरा जास्तच. परत.
Two cups, he used to say. I always put three.|वो कहते थे, दो कटोरी। मैं हमेशा तीन डालती थी।|ते म्हणायचे, दोन वाट्या. मी नेहमी तीन घालायचे.
Harder. Now it sounds like him.|और ज़ोर से। अब उनके जैसी आवाज़ आई।|अजून जोरात. आता त्यांच्यासारखा आवाज आला.
How did you know when it was done?|पता कैसे चलता था कि बन गई?|झाली हे कसं कळायचं?
I heard him on the stairs.|सीढ़ियों पर उनके क़दम सुनाई देते थे।|जिन्यावर त्यांची पावलं ऐकू यायची.
It is enough for five again. My hand does not know three.|फिर पाँच लोगों जितनी बन गई। मेरे हाथ को तीन का अंदाज़ा नहीं।|परत पाच जणांची झाली. माझ्या हाताला तिघांचा अंदाज नाही.
Once, twice, out. It is breakfast, not laundry.|एक बार, दो बार, बस। नाश्ता है, धुलाई नहीं।|एकदा, दोनदा, बस. नाश्ता आहे, धुणं नाही.
It is the onion.|प्याज़ की वजह से है।|कांद्यामुळे आहे.
Of course it is.|हाँ, प्याज़ ही है।|हो, कांदाच आहे.
Your sister takes too much lime, and then she says it is too much lime.|तेरी बहन नींबू ज़्यादा डालती है, फिर कहती है नींबू ज़्यादा है।|तुझी बहीण लिंबू जास्त पिळते, आणि मग म्हणते लिंबू जास्त झालं.
Who cut these? A mechanic?|ये किसने काटे? किसी मैकेनिक ने?|हे कुणी चिरले? मेकॅनिकनं?
Cover it. She will eat it cold and say it is hot.|ढक दे। वो ठंडा खाएगी और कहेगी गरम है।|झाकून ठेव. ती गार खाईल आणि म्हणेल गरम आहे.
Hot water, and no mercy.|गरम पानी, और कोई रहम नहीं।|गरम पाणी, आणि दयामाया नाही.
It is not round.|गोल नहीं बनी।|गोल नाही झाली.
It is Goa. People pay to go there. Go on.|ये तो गोवा बन गया। लोग वहाँ पैसे देकर जाते हैं। चल, आगे।|हा तर गोवा झाला. लोक तिथे पैसे देऊन जातात. चल, पुढे.
Quick. Fire is nobody’s cousin.|जल्दी। आग किसी की सगी नहीं होती।|पटकन. आग कुणाची सगी नसते.
There I bought bread in plastic.|वहाँ मैं प्लास्टिक में बंद ब्रेड ख़रीदता था।|तिकडे मी प्लास्टिकमधला ब्रेड आणायचो.
I know. I could hear it in your voice.|पता है। आवाज़ से सुनाई देता था।|माहीत आहे. आवाजात ऐकू यायचं.
The burnt one was always his. Eat it while it is hot.|जली वाली हमेशा उनकी होती थी। गरम है, खा ले।|करपलेली नेहमी त्यांची असायची. गरम आहे तोवर खा.
Look under the leaves. The city gets in everywhere.|पत्तों के नीचे देख। ये शहर हर जगह घुस जाता है।|पानांच्या खाली बघ. हे शहर सगळीकडे शिरतं.
Smaller. Gas costs more than patience.|और बारीक। गैस सब्र से महँगी है।|अजून बारीक. गॅस संयमापेक्षा महाग आहे.
My mother told nobody what is in it. Me she told on a bus.|इसमें क्या है, मेरी माँ ने किसी को नहीं बताया। मुझे बताया, एक बस में।|यात काय आहे ते माझ्या आईनं कुणालाच सांगितलं नाही. मला सांगितलं, एका बसमध्ये.
And what is in it?|तो क्या है इसमें?|मग काय आहे यात?
I will tell you on a bus.|बस में बताऊँगी।|बसमध्ये सांगेन.
That is more than he ever cooked. He could make tea, and he was proud of it.|उन्होंने ज़िंदगी भर में इतना नहीं पकाया। चाय आती थी उन्हें, और उसी पर नाज़ था।|त्यांनी आयुष्यात एवढं केलं नाही. चहा यायचा त्यांना, आणि त्याचाच अभिमान.
Let it burn. What is inside does not mind.|जलने दे। अंदर वाले को फ़र्क़ नहीं पड़ता।|करपू दे. आतल्याला फरक पडत नाही.
It is hot.|गरम है।|गरम आहे.
You mend engines.|तू इंजन ठीक करता है।|तू इंजिनं दुरुस्त करतोस.
That is not the aubergine you are hitting. Good. Harder.|ये तू बैंगन को नहीं मार रहा। ठीक है। और ज़ोर से।|हे तू वांग्याला मारत नाहीयेस. चालेल. अजून जोरात.
And if they close the garage?|और अगर गैरेज बंद कर दिया तो?|आणि गॅरेज बंद केलं तर?
Then I will still need somebody who cuts onions.|तब भी प्याज़ काटने वाला तो चाहिए होगा।|तरी कांदे चिरायला कुणीतरी लागेलच.
Look away once and it climbs out. Milk is like your sister.|एक बार नज़र हटी कि बाहर आ जाता है। दूध तेरी बहन जैसा है।|एकदा नजर हटली की बाहेर येतं. दूध तुझ्या बहिणीसारखं आहे.
Saffron? Did you sell Rani?|केसर? रानी बेच दी क्या?|केशर? राणी विकलीस का?
No, Aai.|नहीं, आई।|नाही, आई.
I made this the day you left. Nobody ate it, that day.|जिस दिन तू गया, मैंने यही बनाई थी। उस दिन किसी ने नहीं खाई।|तू गेलास त्या दिवशी मी हीच केली होती. त्या दिवशी कुणी खाल्ली नाही.
Taste. ... No. Do not say anything. I saw it.|चख। ... नहीं, कुछ मत बोल। मैंने देख लिया।|चव बघ. ... नको, काही बोलू नकोस. मी बघितलं.
This takes the whole morning. Nobody makes it by accident.|इसमें पूरी सुबह जाती है। ये ग़लती से नहीं बनती।|यात अख्खी सकाळ जाते. ही चुकून होत नाही.
Mine has a hole.|मेरी में छेद हो गया।|माझीला भोक पडलं.
His always had one. For the steam, he said.|उनकी में हमेशा होता था। कहते थे, भाप के लिए है।|त्यांच्या पोळीला नेहमी असायचं. म्हणायचे, वाफेसाठी आहे.
On our wedding day he ate nine, and said he was not hungry.|शादी वाले दिन नौ खाईं, और बोले भूख नहीं है।|लग्नाच्या दिवशी नऊ खाल्ल्या, आणि म्हणाले भूक नाही.
Sunday. Tell Rustom. Tell Imran. Tell Sunanda to bring her own glasses.|इतवार को। रुस्तम को बोल। इमरान को बोल। सुनंदा को बोल, अपने गिलास ख़ुद लाए।|रविवारी. रुस्तमला सांग. इम्रानला सांग. सुनंदाला सांग, तिचे ग्लास तिनंच आणावेत.
Everybody is coming: sit down with them|सब आ रहे हैं: उनके साथ बैठो|सगळे येतायत: त्यांच्यासोबत बस
Who made the bhakri?|भाकरी किसने बनाई?|भाकरी कुणी केली?
He did.|इसने।|यानं.
Then I will eat it out of respect. And the second one out of fear.|तो एक इज़्ज़त में खाऊँगा। और दूसरी डर में।|मग एक आदरानं खातो. आणि दुसरी भीतीनं.
Twenty years I give this lane its tea. Today somebody gives me a plate.|बीस साल से इस गली को चाय देती हूँ। आज किसी ने मुझे थाली दी।|वीस वर्षं या गल्लीला चहा देतेय. आज कुणीतरी मला ताट दिलं.
We are one chair short.|एक कुर्सी कम है।|एक खुर्ची कमी पडतेय.
We are not. ... Arjun. It is a chair. Sit.|कम नहीं है। ... अर्जुन। कुर्सी ही तो है। बैठ।|कमी नाहीये. ... अर्जुन. खुर्चीच आहे ती. बस.
It still creaks.|अब भी चरमराती है।|अजूनही करकरते.
Let it. ... Who wants the burnt one?|चरमराने दे। ... जली वाली किसको चाहिए?|करकरू दे. ... करपलेली कुणाला हवी?
The Quiet Kitchen|ख़ामोश रसोई|शांत स्वयंपाकघर
Everybody is coming to the table, towards noon|दोपहर तक सब खाने पर आ रहे हैं|दुपारपर्यंत सगळे जेवायला येतायत
Dishes learned|सीखे हुए पकवान|शिकलेले पदार्थ
The Quiet Kitchen: told to the end|ख़ामोश रसोई: पूरी कहानी|शांत स्वयंपाकघर: पूर्ण गोष्ट
Sunday|इतवार|रविवार
Sit in his chair|उनकी कुर्सी पर बैठो|त्यांच्या खुर्चीत बस
From here one sees the door. Of course.|यहाँ से दरवाज़ा दिखता है। ज़ाहिर है।|इथून दार दिसतं. अर्थातच.
He could hear the workshop from here. So can I.|यहाँ से उन्हें गैरेज सुनाई देता था। मुझे भी देता है।|इथून त्यांना गॅरेज ऐकू यायचं. मलाही येतं.
It is only a chair. It is not only a chair.|बस एक कुर्सी है। बस एक कुर्सी नहीं है।|फक्त एक खुर्ची आहे. फक्त एक खुर्ची नाहीये.
Take the tiffin|टिफ़िन लो|डबा घे
Bring the box back. Not like last time.|डिब्बा वापस लाना। पिछली बार की तरह नहीं।|डबा परत आण. मागच्या वेळेसारखं नको.
The lower one leaks. Hold it straight.|नीचे वाला टपकता है। सीधा पकड़ना।|खालचा गळतो. सरळ धर.
Eat before four. After four it is dinner.|चार से पहले खा लेना। चार के बाद वो डिनर है।|चारच्या आत खा. चारनंतर ते रात्रीचं जेवण.
Look at the photographs|तस्वीरें देखो|फोटो बघ
Photographs|तस्वीरें|फोटो
Aai hangs them. That wall was hungry, she says.|आई टाँगती हैं। कहती हैं, वो दीवार भूखी थी।|आई लावते. म्हणते, ती भिंत उपाशी होती.
Aai has hung up a new photograph|आई ने एक नई तस्वीर टाँगी है|आईनं नवीन फोटो लावलाय
June|जून|जून
July|जुलाई|जुलै
That shirt enters the room before you do.|ये शर्ट तुझसे पहले कमरे में आ जाती है।|हा शर्ट तुझ्या आधी खोलीत येतो.
Who dressed you? Did they apologise?|तुझे कपड़े किसने पहनाए? माफ़ी माँगी उसने?|तुला कपडे कुणी घातले? माफी मागितली का त्यानं?
Better. Now stand like somebody who paid for it.|बेहतर। अब ऐसे खड़ा हो जैसे पैसे ख़ुद दिए हों।|बरं आहे. आता पैसे स्वतः दिल्यासारखा उभा राहा.
Button it. This is a house, not a film poster.|बटन लगा। ये घर है, फ़िल्म का पोस्टर नहीं।|बटणं लाव. हे घर आहे, सिनेमाचं पोस्टर नाही.
Your father had one like that. He wore it until it gave up.|तेरे बाबा के पास भी ऐसी ही थी। तब तक पहनी जब तक उसने हार नहीं मानी।|तुझ्या बाबांकडे अगदी असाच होता. त्यानं हार मानेपर्यंत घातला.
Now you look like somebody who telephones his mother.|अब तू ऐसा लगता है जो माँ को फ़ोन करता हो।|आता तू आईला फोन करणाऱ्यासारखा दिसतोस.`;
