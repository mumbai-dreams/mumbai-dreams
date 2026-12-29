/* t_lang.js : Hindi and Marathi everywhere. Opens every shop, the garage, the bag, the phone with all its pages, the clinic, the talks with every kind of person, and reads what is still English.
   LITE=1 node build/simx.js build/t_lang.js        ONLY=say,shop,garage,phone,theft,talk,voice,award,map,help,start,hand,news   ALL=1 lists everything that stays English */
module.exports = async ({ ev, p }) => {
  const only = (process.env.ONLY || '').split(',').filter(Boolean),
    want = k => !only.length || only.includes(k),
    out = [],
    put = (n, ok, t) => {
      out.push(ok);
      console.log((ok ? 'ok    ' : 'FAIL  ') + n + (t ? '  ' + t : ''));
    };
  await ev(() => {
    window.errs_ = [];
    const ce = console.error;
    console.error = (...a) => {
      errs_.push(a.join(' ').slice(0, 200));
      ce(...a);
    };
    /* everything still in Latin letters below an element; keys, numbers and the few names that stay are left out */
    window.latin = e => {
      const L = [];
      const go = n => {
        if (!n || ['kbd', 'svg', 'style', 'canvas'].includes(n.localName)) return;
        if (!n.children.length) {
          const t = String(n.textContent || '').trim();
          if (/[A-Za-z]{3}/.test(t.replace(MAGICW, '').replace(/PlayStation|Xbox|Enter|Chai-Fi|&nbsp;/g, ''))) L.push(t);
          return;
        }
        for (const c of n.children) go(c);
      };
      go(e);
      return L;
    };
    window.MAGICW = new RegExp('\\b(?:' + Object.keys(MAGIC).join('|') + ')\\b', 'g');
    window.setL = l => {
      SET.ui = l;
      SET.lang = l;
      SUBS.li = { en: 0, hi: 1, mr: 2 }[l];
    };
    GAME.on = true;
    PL.money = 50000;
    UI.talking = null;
    /* one moment of play first: the list of vehicles by place is made then */ step(0.2);
  });
  const both = async (f, a) => {
      const R = {};
      for (const l of ['hi', 'mr']) {
        await ev(l => setL(l), l);
        R[l] = await ev(f, a);
      }
      await ev(() => setL('en'));
      return R;
    },
    tell = (n, R, count) => {
      const m = [...new Set([...R.hi.miss, ...R.mr.miss])];
      put(
        n,
        m.length === 0,
        R.hi.n +
          ' read, ' +
          m.length +
          ' still English' +
          (m.length
            ? ': ' +
              m
                .slice(0, process.env.ALL ? 400 : 12)
                .map(s => '«' + s.slice(0, 120) + '»')
                .join(' ')
            : ''),
      );
    };
  if (want('say')) {
    const S = [
      'Health +25, stamina full',
      'Health +30, stamina +60',
      'Health +20',
      '+5% running speed',
      'That makes 3 in the bag.',
      'In your bag it goes.  (bag: I)',
      'You! First pay for the fruit crate.',
      'Pay for the whole coconut',
      'Sell: Old tyre',
      'Pick up: Glass bottle',
      'Closed. Open 10:30 am to 9 pm.',
      'Closed. Open 7 am to 12:30 am.',
      'That is ₹12,500. Sure? Press once more.',
      'For ₹6,000 it goes. Sure? Press once more.',
      'Shetty bhai:',
      'Patil tai:',
      'D’Souza uncle:',
      'Kaka:',
      'Pain balm used.',
      'Coffee legs has worn off',
      'Send to Sunanda Tai',
      'People calm down, two stars drop',
      'Glucose biscuits  ×3',
      '3 of them are crying like a wedding guest.',
      '1 of them is crying like a wedding guest.',
      'Eat: health +18, stamina +60',
      'Use: health +45',
      'TAXI DRIVER FREES COLABA',
      'POLICE SEEK MAN IN DARK CAP',
      'CABBIE CARRIES 14 PASSENGERS, STILL SMILES',
      'Story 2 of 5',
      'Your taxi is here',
      'Your family sedan is here',
      'Repair: Family Sedan',
      'Family Sedan repaired  ·  −₹120',
      'Bandaged and scolded  ·  −₹120',
      'One minute left on the rented city hatchback',
      'Time is up. Bunty takes the family sedan back',
      'Dents, glass, lamps, engine. She is at 64 per cent',
      'No room: 4 vehicles is the limit',
      'For drivers of standing “Known face”',
      'Taxi is in the garage',
      'Finish: Metallic',
      'Metallic coat',
      'Respray: Taxi',
      'Engine: rebored and cleaned',
      'Step 1 of 3',
      'Engine for the taxi',
      'Parked 42 m from here',
      'In the garage, 80 per cent',
      'Room for 3 more',
      'Of 4 places',
      'Tow and repair: Family scooter',
      '7 things inside',
      'Sold: Family scooter',
      'Big sedan: the boot',
      '18 things fit',
      'Boot takes 18',
      'Rent: City Hatchback',
      'Bought: Another kaali-peeli',
      'Engine 1, Tyres 2, Brakes 1',
      'Arre! That is MY motorcycle!',
      'Hello, police? My sedan. Yes. Again.',
      'Out. Of. My. scooter.',
      'Mr. Karnik',
      'Mrs. Rane (phone)',
      'Wrong hatchback. Same colour. Sorry, sorry.',
      'Where the city hatchback stood',
      'The goods tempo is on its way back to its owner',
      'Nobody is looking for this auto-rickshaw any more',
      'The deposit is gone, and so is the family scooter',
      'This family sedan. Is it yours? Think before you speak.',
      'The Causeway Boys have their compact SUV back. They pretend nothing happened',
      'For the dents: family sedan',
      'For the dents  ·  −₹45',
      'Forgiven, and a tip for the honesty  ·  +₹25',
      'Bhau! Whose commuter motorcycle is this?',
      'That is my family sedan. Fast, no?',
      'The deposit comes back with the sedan',
      'Deposit: city hatchback',
      'The deposit was nice. Now I want the motorcycle.',
      'Deposit back  ·  +₹80, less the dents',
      'The driver of this goods tempo',
      'The compact SUV is admitted  ·  +₹520  ·  it had seen better days',
      'Admit the family scooter',
      'Usually near Colaba',
      'You can hear the colour from two streets away. In good health it brings the full price.',
      'In 4 days, or when all three are here',
      'The violet one: somewhere about here',
      'The family sedan of Mr. Iyer',
      'My family sedan is gone. Somebody saw it near Fort. Bring it home and I will thank you properly.',
      'Brought home: family sedan',
      'Home again  ·  +₹260',
      'Find the city hatchback of Tony  ·  320 m',
      'Home to Tony  ·  220 m  ·  84% whole',
      'Get back in the city hatchback  ·  22s',
      'Take the violet one  ·  on the doctor’s list',
      'Take the Causeway Boys’ family sedan',
      'Take the Bandstand Crew’s compact SUV',
      'Take the commuter motorcycle',
      'Drive Family Sedan',
      'Fly Helicopter',
      '2:10  ·  deposit ₹220',
      '0:40  ·  bring it back!',
      'Forgotten in 1:35',
      'Put the family scooter back',
      'Give the family scooter back',
      'Settle it with him  ·  ₹130',
      'Stop: Bring her home',
      'Stolen cars found: 2',
      'Wall list: 1 of 3',
      'You were knocked out',
      'You were arrested',
      'The lender has his vehicle back: deposit ₹220 returned',
      'Somebody drove off with a driver’s own rickshaw today. A whole family eats from that meter. If you hear who it was, Raghu, tell him the stand is looking at him.',
      'डबा  ·  level 2',
      'The family scooter is finished, and so is the job',
      'You left the family scooter',
      'Tiffin 2 of 4  ·  120 m  ·  1:12  ·  get back in, 12s',
      'Parcel 1 of 3  ·  piping hot',
      '₹64, tip and all',
      '3 of 4 on time',
      'Tiffin round  ·  +₹340  ·  every one on time',
      'Work: Tiffin round',
      'Patient 1 of 2',
      'To the hospital  ·  patient 82 per cent',
      'Find the broken family sedan',
      'Bring her to Kaka  ·  88 per cent',
      '92 per cent in one piece',
      'Gateway of India  ·  holding on',
      '2nd of 4  ·  checkpoint 3 of 9',
      'first in 2:31',
      'Done 3 times',
      'Done 1 time',
      'Pushing  ·  40 per cent',
      '+₹90',
      'Which way to Chowpatty?',
      'I am looking for CSMT. Please. My shoes are melting.',
      'Straight north-east',
      'About 1.4 kilometres',
      'Brass tiffin 4 of 40',
      'Ten! The dabbawalas are talking about you.  +₹500',
      'Tiffins found: 10',
      'Ramp 3 of 12  ·  1.4 seconds in the air  ·  +₹150',
      '24 runs',
      '6  4  W  0  2  1  ·  your best  ·  +₹52',
      'Ball 3 of 6  ·  12 runs  ·  6 4 2',
      'Six balls. Press Left click or E as the ball reaches you',
      'Award 7 of 27',
      'Hafta. The place is on your map now. Go before the rain does.',
      'The city hatchback? On my way. I promise to look at the road.',
      'About 240 rupees. And stand still, he has only one eye for addresses.',
      '2 new',
      'No. 14, 7 pm, after it ₹1,240',
      '3 of 27  ·  closed after a magic word',
      'Say “VADAPAV”',
      '4 corners free of hafta',
      '1 corner free of hafta',
      '12 lost tiffins come home',
      'Driver hits 24 in six balls',
      'It was in the air for 21.4 metres. Air traffic control is not amused.',
      'One man, 4 vehicles',
      'Held by the Fort Fixers',
      '3 pictures',
      'Balance ₹1,240',
      '3 of 6',
      'Raghu, the stand voted: from today you are “Regular”. Kaka takes ten per cent off everything.',
      'Talk to the woman in the red sari',
      'Talk to the man in the dark green shirt',
      'Talk to the old lady',
      'Talk to the coconut seller',
      'Stop the call: talk to the man in the light blue shirt',
      'Woman in the purple salwar suit',
      'Praise the black kurta',
      'Praise the yellow sari',
      'Praise her work',
      'Tease her',
      'Ask him to move',
      'Warn her to leave',
      'Insult him',
      'Challenge him',
      'Threaten her',
      'Let him finish',
      'Buy a cutting chai',
      'Buy today’s paper',
      'Pay ₹12',
      'Cutting chai: health up',
      'Route on your map: the Gateway',
      'The Gateway',
      'Your friend',
      'In a hurry',
      'Accounts clerk  ·  likes you',
      'Runs a home  ·  warm-hearted',
      'Meter ₹120',
      'Bus ticket ₹10',
      'Get on the bus  ·  ₹10',
      'Taxi to your mark  ·  ₹140',
      'Calling the police  ·  12 m',
      '₹50 picked up',
      'Eat: Vada pav',
      'No steel balls left. Look for the boxes on the pavement',
      'Fight the Causeway Boys for Colaba',
      'Causeway Boys want Colaba back',
      'Get back to the fight  ·  8s',
      'Defend Colaba  ·  80s',
      'Wave 2 of 3  ·  4 left',
      'Colaba joins the taxi union  ·  +₹900',
      'Colaba holds  ·  +₹300',
      'Fort Fixers are moving on Fort',
      'Fort Fixers take back Fort',
      'Meter ₹82  ·  tip ₹14',
      'Checkpoint 4 of 30  ·  1:02',
      'Ram Rocky off the road  ·  80%  ·  40 m',
      'Tiffin 2 of 4 to CSMT  ·  1:20',
      'CSMT: delivered hot',
      'Start: Hafta',
      'Take on the Hilltop Club',
      'Climb aboard the speedboat',
      '12 m up',
      'Beta, that bat was my opening bat, 19…',
      'Residents of Lalbaug brought a cake. The p…',
      'Raghu! I was about to call. Listen.',
      'It was in the air for 20 metres. Air traff…',
    ];
    const R = await both(
      S => {
        const i = uiLang() === 'hi' ? 0 : 1,
          miss = S.filter(t => {
            const r = trL(t, i);
            return r === t || /[A-Za-z]{3}/.test(r.replace(/VADAPAV/g, ''));
          });
        return { n: S.length, miss };
      },
      S.filter(t => t !== '+₹90'),
    );
    tell('sentences put together by the game', R);
    if (process.env.SHOW) {
      const T = await ev(S => S.map(t => [t, trL(t, 0), trL(t, 1)]), S);
      for (const [a, b, c] of T) console.log('  ' + a + '\n      ' + b + '\n      ' + c);
    }
    const Q = await ev(() => {
      setL('mr');
      const a = SUBS.look('Hot, no? Blow on it.')[2],
        b = SUBS.look(['x', 'y', 'z'])[1];
      UI.say('Conductor', 'Ticket, ticket! Kidhar jaana hai?', 2);
      const w = UI.el.who.textContent,
        l = UI.el.line.textContent;
      UI.skip();
      setL('en');
      UI.say('Conductor', 'Ticket, ticket! Kidhar jaana hai?', 2);
      const w2 = UI.el.who.textContent,
        l2 = UI.el.line.textContent;
      UI.skip();
      return [a, b, w, l, w2, l2];
    });
    put(
      'spoken lines in the language of the subtitles',
      Q[0].includes('फुंकर') &&
        Q[1] === 'y' &&
        Q[2] === 'कंडक्टर' &&
        Q[3].includes('तिकीट') &&
        Q[4] === 'Conductor' &&
        Q[5].startsWith('Ticket'),
      JSON.stringify(Q.slice(2)),
    );
  }
  const panelRead = () => {
    /* every tab, every row picked, every answer of the shopkeeper that costs nothing */ const miss = [],
      P = PANEL;
    let n = 0;
    const rd = () => {
      trTree($('bz'));
      const L = latin($('bz'));
      n++;
      miss.push(...L);
    };
    if (!P.on) return { n, miss: ['the panel did not open'] };
    const T = P.o.tabs ? P.o.tabs.length : 1;
    for (let t = 0; t < T; t++) {
      if (T > 1) panelGoTab(t);
      rd();
      for (let i = 0; i < P.L.length; i++) {
        panelPick(i, true);
        rd();
      }
    }
    const o = P.o;
    for (const s of [o.verb, o.back, 'Turn', 'More']) if (s && tr(s) === s) miss.push(s);
    closePanel();
    return { n, miss };
  };
  await ev('window.panelRead=' + panelRead.toString());
  if (want('shop')) {
    const R = await both(() => {
      const miss = [];
      let n = 0;
      LIFE.own.torch = 0;
      for (let b = 0; b < STOCKX.length; b++) {
        if (!STOCKX[b]) continue;
        const s = {
          id: 'T' + b,
          board: b,
          name: 'Gupta Stores',
          dev: 'गुप्ता स्टोअर्स',
          x: PL.x,
          z: PL.z - 1.5,
          yaw: 0,
          f: { c: 1, s: 0 },
          h: k => hash(b * 7 + k),
          bw: 3,
          top: 3,
          stock: STOCKX[b].filter(usable).map(id => [id, 10]),
        };
        NAMED_[s.name] = s.dev;
        LIFE.pose = null;
        shopOpen(s);
        const r = panelRead();
        n += r.n;
        miss.push(...r.miss);
      }
      for (const L of [HELLO, AGAIN, GOSSIP, PRAISE, YUM, NOMONEY, WHYSHUT, ...Object.values(HELLOX)])
        for (const t of L) {
          n++;
          if (tr(t) === t) miss.push(t);
        }
      for (const id in GOODX) {
        const g = GOODX[id];
        for (const t of [g[0], g[4], g[3].s, g[3].m && g[3].m[3]])
          if (t) {
            n++;
            if (tr(t) === t) miss.push(t);
          }
      }
      for (const k in READ)
        for (const [h, t] of READ[k])
          for (const q of [h, t]) {
            n++;
            if (tr(q) === q) miss.push(q);
          }
      return { n, miss };
    });
    tell('every shop, every thing in it', R);
    const B = await both(() => {
      const miss = [];
      let n = 0;
      for (const k in BAGIT) LIFE.bag[k] = 1;
      openBag();
      let r = panelRead();
      n += r.n;
      miss.push(...r.miss);
      for (const k of ['paithani', 'sweetbox']) {
        openGift(k);
        r = panelRead();
        n += r.n;
        miss.push(...r.miss);
      }
      for (const f in FRIENDS) for (const t of FRIENDS[f].r) if (tr(t) === t) miss.push(t);
      LIFE.bag = {};
      openBag();
      r = panelRead();
      miss.push(...r.miss);
      openWardrobe('own');
      r = panelRead();
      n += r.n;
      miss.push(...r.miss);
      return { n, miss };
    });
    tell('bag, presents, wardrobe', B);
  }
  if (want('garage')) {
    const R = await both(() => {
      const miss = [];
      let n = 0;
      const add = r => {
        n += r.n;
        miss.push(...r.miss);
      };
      CAREER.p = 200;
      const G = GARAGE;
      G.list.length = 0;
      for (const t of ['hatch', 'bike']) {
        const r = garageNew(t, 0, null);
        G.list.push(r);
      }
      G.list[1].wreck = true;
      for (const P of GPLACE) {
        garageOpen(P);
        add(panelRead());
      }
      garageCar(G.list[0]);
      add(panelRead());
      garageCar(G.list[1]);
      add(panelRead());
      LIFE.bag = { biscuit: 2 };
      bootOpen(G.list[0]);
      add(panelRead());
      const v = newVeh('taxi', PL.x, PL.z, 0, { ai: 'mine' });
      VEHS.push(v);
      PL.on = v;
      GAME.taxi = v;
      v.hp = 60;
      for (let i = 0; i < 3; i++) {
        G.coat = i;
        garageOpen(GPLACE[0]);
        add(panelRead());
      }
      const w = newVeh('sedan', PL.x, PL.z, 0, { ai: 'parked' });
      VEHS.push(w);
      PL.on = w;
      garageOpen(GPLACE[1]);
      add(panelRead());
      PL.on = null;
      v.gone = w.gone = true;
      for (const L of [...Object.values(KAKA), DONE_]) for (const t of L) if (tr(t) === t) miss.push(t);
      G.list.length = 0;
      CAREER.p = 0;
      return { n, miss };
    });
    tell('garage with all its tabs', R);
  }
  if (want('phone')) {
    const R = await both(() => {
      const miss = [];
      let n = 0;
      const rd = () => {
        trTree($('ph'));
        miss.push(...latin($('ph')));
        n++;
      };
      PHONE.msg = MAIL.map(m => ({ who: m[2], txt: m[3], at: '7 pm', read: false }));
      CRIC.best = 20;
      RAMP.best = 20;
      GAME.mission = 2;
      WANTED.stars = 0;
      phoneOn();
      rd();
      for (const A of [
        appContacts,
        appMessages,
        appGallery,
        appFind,
        appJobs,
        appRadio,
        appBook,
        appStats,
        appAwards,
        appNews,
        appWords,
        appSettings,
      ]) {
        pApp(A);
        rd();
        pBack();
      }
      GAME.done = true;
      pApp(appWords);
      rd();
      pBack();
      GAME.done = false;
      for (const m of PHONE.msg.slice()) {
        pApp(appMessages);
        PHONE.i = PHONE.msg.indexOf(m);
        pGo();
        rd();
        pBack();
        pBack();
      }
      phoneOff();
      PHONE.msg = [];
      for (const [a, b] of NEWS) for (const t of [a, b]) if (tr(t) === t) miss.push(t);
      for (const o of [REPLY, AFTER]) for (const k in o) for (const t of o[k]) if (tr(t) === t) miss.push(t);
      for (const k in MAGIC) if (tr(MAGIC[k][0]) === MAGIC[k][0]) miss.push(MAGIC[k][0]);
      return { n, miss };
    });
    tell('phone, all pages, all messages, all news', R);
  }
  if (want('award')) {
    const R = await both(() => {
      const miss = [],
        T = [];
      for (const a of AWARDS) T.push(a[1], a[3]);
      for (const J of GIGS) T.push(J.n, J.d, J.giver && J.giver.n);
      for (const r of RANKS) T.push(r.n, r.u);
      for (const m of STORY) T.push(m.title);
      for (const t of T) if (t && tr(t) === t && !STORY.some(s => s.title === t)) miss.push(t);
      return { n: T.length, miss };
    });
    tell('awards, side jobs, standing', R);
  }
  if (want('theft')) {
    const R = await both(() => {
      const miss = [];
      let n = 0;
      const add = r => {
          n += r.n;
          miss.push(...r.miss);
        },
        G = GAADI;
      G.day = 1;
      if (!G.list) {
        for (let i = 0; i < 40; i++) if (!PARKED[i]) PARKED.push({ i, x: PL.x + i * 9, z: PL.z + 40, type: 'hatch' });
        G.list = { id: 1, day: 1, got: { 1: 1 }, s: [0, 1, 2], at: [0, 1, 2] };
      }
      const v = newVeh('hatch', PL.x + 2, PL.z, 0, { ai: 'parked' });
      VEHS.push(v);
      const g = G.gdOf(v) || (v.gd = { seed: 5, tem: 'run', val: 2, home: [v.x, v.z, 0], st: 'his' });
      for (const tem of ['run', 'ride', 'ring', 'shrug']) {
        g.tem = tem;
        const q = newPerson(RNG(3), 0, PL.x + 1, PL.y, PL.z, 0);
        G.askPanel(q, v, g);
        add(panelRead());
      }
      G.clinic();
      add(panelRead());
      PL.on = v;
      g.st = 'taken';
      G.clinic();
      add(panelRead());
      PL.on = null;
      v.ai = 'lane';
      v.driver = [0.5, 0.5, 0.5];
      G.wordWith(v);
      add(panelRead());
      v.gone = true;
      for (const t of G.TALES) for (const s of [t.n, t.s, ...t.L, t.yes.replace('%', 'sedan'), t.no]) if (tr(s) === s) miss.push(s);
      for (const q of G.SPEC) for (const s of [q.n, q.d]) if (tr(s) === s) miss.push(s);
      return { n, miss };
    });
    tell('owner, driver, clinic', R);
  }
  if (want('talk')) {
    const R = await both(() => {
      const miss = [];
      let n = 0;
      const roles = [
        'office',
        'student',
        'dabbawala',
        'chaiwala',
        'kolin',
        'sadhu',
        'sweeper',
        'traffic',
        'tourist',
        'guard',
        'coolie',
        'labour',
        'builder',
        'rider',
        'coconut',
        'corn',
        'bhel',
        'peanut',
        'veg',
        'balloon',
        'flowers',
        'shine',
        'news',
        'vada',
        'keeper',
        'jogger',
        'aaji',
        'ajoba',
        'cabbie',
        'man',
        'saree',
        'burqa',
      ];
      for (let i = 0; i < roles.length * 3; i++) {
        const q = newPerson(RNG(31 + i), 0, PL.x + 1, PL.y, PL.z, 0);
        q.role = roles[i % roles.length];
        q.st = 'idle';
        q.mode = 'stand';
        PEDS.push(q);
        const m = MINDS.of(q);
        m.knows = i > roles.length;
        m.kw = i > roles.length;
        m.kh = i > roles.length * 2;
        m.trust = [0.5, 0, -0.2, 0.25, -0.35][i % 5];
        m.refT = 0;
        m.tp = ['brave', 'timid', 'proud', 'kind', 'hurry', 'nosy'][i % 6];
        if (m.trust < -0.5) m.trust = 0;
        TALK.near = q;
        TALK.on = false;
        if (TALK.start(q) && TALK.on) {
          TALK.q.length = 0;
          TALK.cur = null;
          for (let g = 0; g < 6; g++) {
            TALK.page = g;
            TALK.turns = 0;
            TALK.offer();
            trTree($('tk'));
            miss.push(...latin($('tk')));
            n++;
          }
          TALK.end('stop');
        }
        for (const t of TALK.topics) {
          const s =
            t.t &&
            (() => {
              try {
                TALK.p = q;
                TALK.m = m;
                return t.id === 'buy' && !m.sells ? '' : t.t(m);
              } catch (e) {
                return '';
              }
            })();
          if (s && tr(s) === s) miss.push(s);
        }
        const s = 'Talk to ' + MINDS.title(q);
        if (tr(s) === s) miss.push(s);
        q.gone = true;
        PEDS.splice(PEDS.indexOf(q), 1);
      }
      TALK.near = null;
      return { n, miss };
    });
    tell('conversations: what you can say, to whom, how it stands', R);
  }
  if (want('voice')) {
    /* every line anybody can say, as a man and as a woman, in the subtitle of both languages: Mumbai English translated, Hindi and Marathi explained to the other one, nothing twice */
    const R = await both(() => {
      const miss = [];
      let n = 0;
      const G = WORDS.groups,
        i = SUBS.li,
        p = newPerson(RNG(3), 0, PL.x + 1, PL.y, PL.z, 0),
        x = 'x';
      PEDS.push(p);
      const m = MINDS.of(p),
        V = {
          crew: ['Causeway Boys', x, x],
          shirt: 'Teal',
          mplace: ['Fort', x, x],
          rplace: ['Colaba', x, x],
          street: ['Marine Drive', x, x],
          anitem: WORDS.ITEMD.rod,
          place: ['the Gateway', x, x],
          st1: ['Marine Drive', x, x],
          st2: ['D N Road', x, x],
          turn: ['left', x, x],
          min: 12,
          rs: 40,
          goods: 'a cutting chai',
        };
      TALK.m = m;
      for (const f of [0, 1]) {
        m.f = f;
        for (const g in G) {
          const keep = G[g];
          for (const r of keep) {
            const t = r.t,
              u = r.used;
            G[g] = [r];
            r.t = [];
            r.used = -1e9;
            const L = g === 'pair' ? WORDS.pair(p, p) : WORDS.line(p, g, V, /^[rs]_/.test(g));
            r.t = t;
            r.used = u;
            G[g] = keep;
            for (const b of L.b) {
              const [a, c] = WORDS.show(b, L.lang);
              n++;
              if (
                !a ||
                /[A-Za-z]{2}/.test(a) ||
                /[A-Za-z]{2}/.test(c) ||
                /[\[\]{}|]/.test(a + c) ||
                ((L.lang === SUBS.langs[i]) !== (b.d && !c) && b.d)
              )
                miss.push(g + ': ' + b.e + ' > ' + a + ' > ' + c);
            }
          }
        }
      }
      TALK.m = null;
      p.gone = true;
      PEDS.splice(PEDS.indexOf(p), 1);
      return { n, miss };
    });
    tell('every line people say', R);
    const Q = await ev(() => {
      const b = { d: 'हाँ भाई, बोलो।', e: 'Yes, brother, say it.' },
        r = [WORDS.show(b, 'hi')];
      setL('hi');
      r.push(WORDS.show(b, 'hi'));
      setL('mr');
      r.push(WORDS.show(b, 'hi'));
      setL('en');
      return r;
    });
    put(
      'in English the meaning stands below, in Hindi nothing, in Marathi the Marathi',
      Q[0][1] === 'Yes, brother, say it.' && Q[1][1] === '' && /[\u0900-\u097f]/.test(Q[2][1]),
      JSON.stringify(Q),
    );
  }
  if (want('hand')) {
    /* a parked car and something else to do beside it: both keys are named; none for a car in traffic, none in the driver's seat */
    const Q = await ev(() => {
      setL('en');
      SETDO.ui();
      const v = newVeh('hatch', PL.x + 1.9, PL.z, 0, { ai: 'parked' });
      VEHS.push(v);
      const fa = findAction;
      let on = 1;
      findAction = function () {
        fa();
        if (on) GAME.act = { txt: 'Talk to the newspaper man', fn: () => {} };
      };
      const see = () => {
          step(0.3);
          return [UI.at, $('act4').classList.contains('on'), $('act4').textContent];
        },
        o = [see()];
      setL('hi');
      SETDO.ui();
      o.push(see());
      setL('en');
      SETDO.ui();
      v.ai = 'dyn';
      v.driver = [0.5, 0.5, 0.5];
      o.push([UI.at, ((UI.at2 = null), frame(0.03), $('act4').classList.contains('on'))]);
      v.ai = 'parked';
      v.driver = null;
      on = 0;
      o.push(see());
      findAction = fa;
      v.gone = true;
      VEHS.splice(VEHS.indexOf(v), 1);
      return o;
    });
    put(
      'beside a parked car both keys are named',
      Q[0][0] === 'Talk to the newspaper man' &&
        Q[0][1] &&
        /Get in: \S/.test(Q[0][2]) &&
        /बैठें: /.test(Q[1][2]) &&
        !Q[2][1] &&
        /^Drive /.test(Q[3][0]) &&
        !Q[3][1],
      JSON.stringify(Q),
    );
  }
  if (want('news')) {
    /* police file, crews, trains, metro, shop rooms, the owner's ledger: sentences those files put together */
    const N = [
      'Wanted: disturbance, Colaba. You are on file',
      'Wanted: vehicle theft, Fort',
      'Out of sight  ·  they give up in 12 s',
      'Colaba chowky  ·  −₹300  ·  arrested 3 times',
      'You owe ₹1,240. Come back with the money',
      'Fines paid  ·  −₹300  ·  the file is closed',
      'Settle it here  ·  ₹200',
      'A man in a sky blue shirt. Which way?',
      'COLABA CHOWKY  ·  FILE 214 / 26',
      'white shirt',
      'navy trousers',
      'Remarks: Believes every day is Diwali. Arrested 3 times.',
      'Remarks: Polite when sitting. Quick when standing. Arrested once.',
      'LEVEL 2: DISTURBANCE',
      'and 3 more',
      'Pay ₹300 and close the file',
      'You have ₹120. Come back with the rest.',
      'Come along with me  (1 of 3)',
      'Your corner. Causeway Boys: almost friendly',
      'Colaba. Watching you',
      'Peace with the Fort Fixers. For now',
      'They want ₹340',
      '2 with you, waiting',
      'Marine Drive chowky  ·  fines ₹300',
      'Colaba, Fort',
      'Fast local to Andheri',
      'Slow local to Virar',
      'Metro to Cuffe Parade',
      'CSMT metro station',
      'Churchgate metro station',
      'Hutatma Chowk Metro',
      'Skip to Marine Lines',
      'Skip to Charni Road',
      'Next station: Masjid',
      'Out to Borivali and back on the next local',
      'Local ticket  ·  ₹5',
      'Weight and fortune  ·  ₹2',
      '66 kg.  Trust the third stranger.',
      'Pay the fine  ·  ₹50',
      'The next train arriving on platform 2 is the slow local to THANE.',
      'You are outside with two things you did not pay for',
      'Given back to Gupta Stores',
      'Owed to Gupta Stores: ₹120',
      'Pay the ₹120 to Shetty bhai',
      'Put the steel glass back',
      'Put the sedan back',
      'Pay ₹120 for Steel glass',
      'Pay ₹220 for three things',
      'Steel glass  ·  ₹60',
      'Prices: fair',
      'Stock 84 %',
      '₹90 a day each. Now: 1',
      'Hafta: paid to Causeway Boys',
      '₹40 a day, or some mornings a broken window',
      'Takes about ₹1,240 on an ordinary day',
      'For sale: Gupta Stores, ₹24,000. Ask at the counter',
      'Gupta Stores: takings',
      'Your 2 shops yesterday: sold ₹1,240, spent ₹300, in the drawers ₹940.',
      'Gupta Stores yesterday: sold ₹1,240, spent ₹300, in the drawers ₹940. Gupta Stores: The shelves are nearly empty.',
      'Yesterday two things left my shelf without passing the counter. You did not see anybody, no?',
      'In the drawer ₹940. Stock worth ₹1,240. Good name 54 of 100. Paid for the shop so far ₹24,000.',
      '3 days ago',
    ];
    const R = await both(N => {
      NAMED_['Gupta Stores'] = 'गुप्ता स्टोअर्स';
      const i = uiLang() === 'hi' ? 0 : 1;
      return { n: N.length, miss: N.filter(t => /[A-Za-z]{2}/.test(trL(t, i).replace(/CSMT/g, ''))) };
    }, N);
    tell('police, crews, trains, metro, shop rooms', R);
  }
  if (want('map')) {
    /* what stands beside the signs on the big map */
    const R = await both(() => {
      const miss = [];
      let n = 0;
      const L = [
        'Checkpoint',
        'Finish',
        'Ambulance',
        'Passenger',
        'Way out of the water',
        'Dent Clinic',
        'The thief',
        'Your taxi',
        'Your cab',
        'Helicopter',
        'Speedboat',
        'Nariman Point helipad',
        'Malabar helipad',
        'Rooftop helipad',
        'Police helipad',
        'Sandy',
        'Rocky',
        'Necklace Night Race',
        ...TURF.map(t => t.crew + ' adda'),
        ...STORY.map(m => m.title),
        ...GIGS.map(J => J.n),
      ];
      for (const t of L) {
        n++;
        if (markName(t) === t) miss.push(t);
      }
      const M = L.map((t, i) => marker(PL.x + (i % 9) * 34 - 136, PL.z + Math.floor(i / 9) * 34 - 70, { icon: 'J', label: t }));
      UI.map(true);
      UI.mapv.k = UI.mapv.tk = 1;
      UI.mapv.x = UI.mapv.tx = PL.x;
      UI.mapv.z = UI.mapv.tz = PL.z;
      UI.mapDirty = true;
      UI.drawMap(0.1);
      const S = (UI.mapSeen || []).filter(q => M.includes(q.m));
      for (const q of S) {
        n++;
        if (/[A-Za-z]{3}/.test(q.n)) miss.push('map: ' + q.n);
      }
      window.drawn_ = S.length;
      UI.map(false);
      M.forEach(unmark);
      return { n, miss };
    });
    tell('names on the big map (' + (await ev(() => drawn_)) + ' drawn)', R);
  }
  if (want('help')) {
    const R = await both(() => {
      const miss = [],
        o = JN.h;
      let n = 0;
      for (let i = 0; i < JN.H.length; i++) {
        JN.h = i;
        howPage();
        n++;
        if (tr(JN.H[i]) === JN.H[i]) miss.push(JN.H[i]);
        miss.push(...latin($('howto').querySelector('.bodyx')));
        if (!$('howto').querySelectorAll('.it').length) miss.push('empty page ' + JN.H[i]);
      }
      JN.h = JN.H.indexOf('Air and sea');
      howPage();
      window.air_ = $('howto').querySelectorAll('kbd').length;
      JN.h = o;
      return { n, miss };
    });
    tell('help pages (' + (await ev(() => air_)) + ' keys on the page about air and sea)', R);
  }
  if (want('start')) {
    /* the loading screen; its two lines have an English text for the game and another one on the screen */
    const R = await both(() => {
      const miss = [];
      let n = 0;
      const raw = Object.getOwnPropertyDescriptor(UI.el.lmsg.constructor.prototype, 'textContent');
      globalThis.Node = UI.el.lmsg.constructor;
      twoTexts(UI.el.lmsg);
      for (const t of [
        'Laying wet asphalt',
        'Painting facades',
        'Hanging shop signs',
        'Raising the Gateway, the Taj and CSMT',
        'Switching on 6,500 street lamps',
        'Filling the streets of South Bombay',
        'Planting banyans, stacking tetrapods',
        'Warming up taxis and rickshaws',
        'Waking up the city',
        'Drawing the map',
        'Opening the chai stalls',
        'Ready',
      ]) {
        n++;
        UI.el.lmsg.textContent = t;
        if (UI.el.lmsg.textContent !== t) miss.push('reads ' + UI.el.lmsg.textContent);
        if (raw.get.call(UI.el.lmsg) === t) miss.push(t);
      }
      for (const t of TIPS) {
        n++;
        const h = tipText(t).replace(/<[^>]*>[^<]*<\/(?:kbd|span|svg)>/g, '');
        if (/[A-Za-z]{2}/.test(h.replace(/<[^>]*>/g, ''))) miss.push(h);
      }
      delete globalThis.Node;
      delete UI.el.lmsg.textContent;
      return { n, miss };
    });
    tell('loading screen, lines and tips', R);
    const W = await ev(() => {
      setL('hi');
      const t = 'I will go now.',
        a = tr('...' + t),
        b = SUBS.look('...' + t);
      const e = document.createElement('button');
      e.textContent = 'Install on this computer';
      $('pmore').appendChild(e);
      trTree($('pmore'));
      const c = e.textContent;
      e.remove();
      setL('en');
      return [a, b[1], b[2], c];
    });
    put(
      'no marker of man and woman ever shows, and the button of the app is translated',
      W.every(t => /[\u0900-\u097f]/.test(t) && !/[[\]/]/.test(t)),
      JSON.stringify(W),
    );
    const K = await ev(() => {
      const a = tipText(TIPS[1]);
      bindKey('KeyE', 'KeyJ');
      const b = tipText(TIPS[1]);
      bindKey('KeyE', 'KeyE');
      const c = tipText(TIPS[1]);
      return [a.includes('<kbd>E</kbd>'), b.includes('<kbd>J</kbd>'), c.includes('<kbd>E</kbd>')];
    });
    put('the tips name the key in use', K.every(Boolean), JSON.stringify(K));
  }
  if (want('hand')) {
    /* what the pictures of the real city showed: the name of what he holds, distances, key caps, and everything that is written only once when the language changes */
    const R = await both(() => {
      const miss = [],
        bad = t => /[A-Za-z]{2}/.test(t),
        hand = () => {
          UI.wh = null;
          UI.weapon();
          n++;
          if (bad(UI.el.weap.textContent)) miss.push('in his hands: ' + UI.el.weap.textContent);
        };
      let n = 0;
      PL.item = null;
      for (const a in ARMS) {
        giveArm(a, 5);
        WPN.cur = a;
        hand();
        const c = tr(WPN.ammo[a] + ' ' + ARMS[a].unit);
        if (bad(c)) miss.push(c);
      }
      WPN.cur = null;
      hand();
      if (!UI.el.weap.classList.contains('bare')) miss.push('bare fists keep their name');
      for (const k in IT)
        if (!IT[k].arm && !IT[k].bribe && IT[k].n) {
          PL.item = k;
          hand();
          if (UI.el.weap.classList.contains('bare')) miss.push('no name for ' + k);
        }
      PL.item = null;
      UI.wh = null;
      UI.weapon();
      for (const t of [
        wayDist(12),
        wayDist(140),
        wayDist(2300),
        tr('177 m'),
        tr('2.4 km'),
        tr('Tiffin 1 of 3  ·  177 m  ·  1:10'),
        tr('Calling the police  ·  12 m'),
      ]) {
        n++;
        if (/\d k?m/.test(t)) miss.push(t);
      }
      for (const m of STORY) {
        n++;
        if (tr(m.title) === m.title) miss.push(m.title);
      }
      return { n, miss };
    });
    tell('in his hands, distances, names of missions', R);
    const Q = await ev(() => {
        setL('en');
        SETDO.ui();
        const v = newVeh('taxi', PL.x + 2, PL.z, 0, { ai: 'mine' });
        VEHS.push(v);
        enterVehicle(v);
        pauseGame(true);
        const o = [],
          see = () => [
            UI.el.vname.textContent,
            BIND.hit[0],
            BIND.run[0],
            latin($('paner')).join(' | ').slice(0, 200),
            $('paner').textContent.length,
          ];
        o.push(see());
        for (const l of ['hi', 'mr', 'en']) {
          setL(l);
          SETDO.ui();
          o.push(see());
        }
        openScreen('setm');
        const u = [UI.el.pause.classList.contains('under'), $('setm').classList.contains('under')];
        SCR.ask(
          { h: 'x', p: 'y', yes: 'a', no: 'b' },
          () => {},
          () => {},
        );
        u.push(UI.el.pause.classList.contains('under'), $('setm').classList.contains('under'));
        SCR.shut();
        u.push(UI.el.pause.classList.contains('under'));
        pauseGame(false);
        exitVehicle(true);
        v.gone = true;
        return [o, u];
      }),
      [o, u] = Q;
    put(
      'the language changes in the middle of a drive, in the pause menu',
      o[0][0] === o[3][0] &&
        /[A-Za-z]/.test(o[0][0]) &&
        [1, 2].every(
          i => /[\u0900-\u097f]/.test(o[i][0]) && /[\u0900-\u097f]/.test(o[i][1]) && o[i][2] === 'Shift' && o[i][3] === '' && o[i][4] > 100,
        ) &&
        o[3][1] === 'Left click',
      JSON.stringify(o),
    );
    put('a full page hides the one below, a question does not', JSON.stringify(u) === '[true,false,true,false,false]', JSON.stringify(u));
  }
  const E = await ev(() => errs_);
  put('no error in the game', E.length === 0, E.slice(0, 3).join(' | '));
  console.log(out.filter(Boolean).length + ' of ' + out.length);
  if (out.some(x => !x)) process.exitCode = 1;
};
